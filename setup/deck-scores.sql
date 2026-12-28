-- Deck scores worked out by the database (Dec 28 2026). Paste into the Supabase SQL editor after na-stages.sql. Safe to run
-- again. Needs the function "score-decks" (tools/scores/build.js builds it from the scoring in tools/league.js, so the site
-- and the database use the same rules). Staff only for now: the pages still score decks themselves.
--   deck_scores     each manager's total per board: NA has a board per stage, EMEA 'season', ALL 'season' (both decks) and
--                   ALL 'first' (BETA); weeks = points per gameweek, players = what each player earned them (IGL 1.5x in)
--   series_results  every series that's been played, with each player's fantasy points in it
-- score_decks() runs every 2 minutes and does nothing unless something changed (or 10 minutes have passed, for new results
-- and dates). It also keeps the fixed copy of a finished stage's decks, which used to wait for staff to open the backend.

create table if not exists public.deck_scores (
  region text not null, board text not null, user_id uuid not null, total numeric not null, weeks jsonb not null, players jsonb not null,
  squad text not null default '', igl text not null default '', updated_at timestamptz not null default now(), primary key (region, board, user_id));
create table if not exists public.series_results (
  series text primary key, region text not null, start timestamptz not null, a text not null, b text not null, winner text, url text not null default '',
  stage text, points jsonb not null, updated_at timestamptz not null default now());
create table if not exists public.score_state (
  id int primary key default 1 check (id = 1), seen bigint not null default -1, ok_at timestamptz, ran_at timestamptz, ms int, board text, note text not null default '');
insert into public.score_state (id) values (1) on conflict do nothing;
create sequence if not exists public.score_changes;

do $$ declare t text; begin
  foreach t in array array['deck_scores', 'series_results', 'score_state'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "staff read" on public.%I', t);
    execute format('create policy "staff read" on public.%I for select to authenticated using (public.is_freshbatch() or exists (select 1 from public.pcmt_admins a where a.user_id = auth.uid()))', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
revoke all on sequence public.score_changes from public, anon, authenticated;

-- Something the scores depend on changed. Only a counter goes up, so a deck save never waits for a scoring run or fails with it.
create or replace function public.score_changed() returns trigger
language plpgsql security definer set search_path = public as $$
begin perform nextval('public.score_changes'); return null; exception when others then return null; end $$;
revoke all on function public.score_changed() from public, anon, authenticated;
do $$ declare t text; begin
  foreach t in array array['deck_history', 'deck_players', 'deck_teams', 'player_subs', 'player_price_changes', 'multikills', 'clutches', 'site_settings', 'schedule_games'] loop
    execute format('drop trigger if exists score_changed on public.%I', t);
    execute format('create trigger score_changed after insert or update or delete on public.%I for each statement execute function public.score_changed()', t);
  end loop;
end $$;

-- A random key only the database knows (Vault). The function asks here whether a call really came from the database.
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'score_key') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'score_key', 'score_decks() calls the function score-decks with this');
  end if;
end $$;
create or replace function public.score_key_ok(p_key text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'score_key' and decrypted_secret = p_key);
$$;
revoke all on function public.score_key_ok(text) from public;
grant execute on function public.score_key_ok(text) to anon;

create or replace function public.score_decks(p_force boolean default false) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare st int; js text; pjs text; body text; v jsonb; seq bigint; s public.score_state; t0 timestamptz := clock_timestamp(); k text; n int; gone int; changed int; msg text;
begin
  if not pg_try_advisory_xact_lock(hashtext('score_decks')) then return 'already running'; end if;
  select last_value into seq from public.score_changes;
  select * into s from public.score_state where id = 1;
  if not p_force and s.seen = seq and s.ok_at > now() - interval '9 minutes' then return 'nothing changed'; end if;
  begin
    perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
    select status, content into st, js from extensions.http_get('https://fantasy.pcmt.gg/data.js?v=' || extract(epoch from now())::bigint);
    if st <> 200 then raise exception 'data.js not reachable (%)', st; end if;
    select status, content into st, pjs from extensions.http_get('https://fantasy.pcmt.gg/players.js?v=' || extract(epoch from now())::bigint);
    if st <> 200 then raise exception 'players.js not reachable (%)', st; end if;
    v := jsonb_build_object('now', floor(extract(epoch from clock_timestamp()) * 1000),
      'matches', public.vp_extract(js, 'PCMT_MATCHES'), 'results', public.vp_extract(js, 'PCMT_RESULTS'),
      'players', public.vp_extract(pjs, 'PCMT_SITE_PLAYERS'), 'siteTeams', public.vp_extract(pjs, 'PCMT_SITE_TEAMS'),
      'twin', public.vp_extract(pjs, 'PCMT_SITE_TWIN'), 'champs', public.vp_extract(pjs, 'PCMT_SITE_CHAMPS'),
      'decks', (select coalesce(jsonb_agg(jsonb_build_object('user_id', user_id, 'name', name, 'slots', slots, 'igl', igl, 'region', region, 'created_at', created_at) order by created_at, id), '[]') from public.deck_history),
      'late', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from public.pcmt_late_locks() x),
      'prices', (select coalesce(jsonb_agg(jsonb_build_object('player', player, 'price', price, 'changed_at', changed_at) order by changed_at, id), '[]') from public.player_price_changes),
      'subs', (select coalesce(jsonb_agg(jsonb_build_object('sub', sub, 'player', player, 'week', week) order by id), '[]') from public.player_subs),
      'deckTeams', (select coalesce(jsonb_agg(jsonb_build_object('code', code, 'region', region) order by code), '[]') from public.deck_teams),
      'deckPlayers', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'team', team, 'region', region, 'role', role, 'price', price, 'champ', champ) order by id), '[]') from public.deck_players),
      'multi', (select coalesce(jsonb_agg(jsonb_build_object('series', series, 'player', player, 'k4', k4, 'k5', k5) order by series, player), '[]') from public.multikills),
      'clutch', (select coalesce(jsonb_agg(jsonb_build_object('series', series, 'player', player, 'c2', c2, 'c3', c3, 'c4', c4, 'c5', c5) order by series, player), '[]') from public.clutches),
      'settings', (select coalesce(jsonb_agg(jsonb_build_object('key', key, 'value', value)), '[]') from public.site_settings where key = 'na_stages' or key like 'stage\_decks\_%'),
      'extraGames', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'region', region, 'start', start, 'a', a, 'b', b, 'bo', bo, 'removed', removed) order by start), '[]') from public.schedule_games));
    if jsonb_array_length(v -> 'results') = 0 or jsonb_array_length(v -> 'decks') = 0 then raise exception 'no results or no decks: scores left as they were'; end if;
    select status, content into st, body from extensions.http(('POST', 'https://wwrsavqipkxvdsxcemos.supabase.co/functions/v1/score-decks',
      array[extensions.http_header('x-score-key', (select decrypted_secret from vault.decrypted_secrets where name = 'score_key'))], 'application/json', v::text)::extensions.http_request);
    if st <> 200 then raise exception 'score-decks answered %: %', st, left(body, 200); end if;
    v := body::jsonb;
    if jsonb_array_length(coalesce(v -> 'scores', '[]')) = 0 then raise exception 'no scores came back: left as they were'; end if;

    insert into public.deck_scores as d (region, board, user_id, total, weeks, players, squad, igl)
      select x.region, x.board, x.user_id, x.total, x.weeks, x.players, x.squad, x.igl
        from jsonb_to_recordset(v -> 'scores') x(region text, board text, user_id uuid, total numeric, weeks jsonb, players jsonb, squad text, igl text)
      on conflict (region, board, user_id) do update set total = excluded.total, weeks = excluded.weeks, players = excluded.players, squad = excluded.squad, igl = excluded.igl, updated_at = now()
        where (d.total, d.weeks, d.players, d.squad, d.igl) is distinct from (excluded.total, excluded.weeks, excluded.players, excluded.squad, excluded.igl);
    get diagnostics changed = row_count;
    delete from public.deck_scores d where not exists (select 1 from jsonb_to_recordset(v -> 'scores') x(region text, board text, user_id uuid) where x.region = d.region and x.board = d.board and x.user_id = d.user_id);
    get diagnostics gone = row_count;
    insert into public.series_results as r (series, region, start, a, b, winner, url, stage, points)
      select x.series, x.region, x.start, x.a, x.b, x.winner, x.url, x.stage, x.points
        from jsonb_to_recordset(v -> 'series') x(series text, region text, start timestamptz, a text, b text, winner text, url text, stage text, points jsonb)
      on conflict (series) do update set region = excluded.region, start = excluded.start, a = excluded.a, b = excluded.b, winner = excluded.winner, url = excluded.url, stage = excluded.stage, points = excluded.points, updated_at = now()
        where (r.region, r.start, r.a, r.b, r.winner, r.url, r.stage, r.points) is distinct from (excluded.region, excluded.start, excluded.a, excluded.b, excluded.winner, excluded.url, excluded.stage, excluded.points);
    delete from public.series_results r where not exists (select 1 from jsonb_to_recordset(v -> 'series') x(series text) where x.series = r.series);
    for k in select jsonb_object_keys(coalesce(v -> 'kept', '{}')) loop
      insert into public.site_settings (key, value, updated_at) values ('stage_decks_' || k, (v -> 'kept' -> k)::text, now())
        on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at;
    end loop;
    n := jsonb_array_length(v -> 'scores');
    msg := format('%s scores, %s changed, %s removed', n, changed, gone);
    update public.score_state set seen = seq, ok_at = now(), ran_at = now(), ms = extract(epoch from clock_timestamp() - t0) * 1000, board = v ->> 'board', note = msg where id = 1;
    return msg;
  exception when others then   -- a failed run changes no scores and is tried again in 2 minutes
    msg := 'failed: ' || sqlerrm;
    update public.score_state set ran_at = now(), note = left(msg, 400) where id = 1;
    return msg;
  end;
end $$;
revoke all on function public.score_decks(boolean) from public, anon, authenticated;

do $$ begin perform cron.unschedule('pcmt-deck-scores'); exception when others then null; end $$;
select cron.schedule('pcmt-deck-scores', '*/2 * * * *', 'select public.score_decks()');
