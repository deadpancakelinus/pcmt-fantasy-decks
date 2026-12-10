-- PCMTle: the daily guess-the-player game on Home. Run after setup/vp-setup.sql (vp_extract). Safe to run again.
--
-- Every day (from 5:00 AM Eastern, New York time all year) there is one NA player and one EMEA player to guess, the
-- same for everyone. Six guesses each; every guess shows how close it is on team, most played role that season, ACS,
-- KAST and toxic rating. Only players who have played a map are in the lists.
--   * Regular days: the current season (NA S4, EMEA S2). On Thursdays, Throwback Thursday: past seasons only.
--   * Hints (players can hide them on the page): after 3 guesses their most played agent across every PCMT season (the
--     agents on each card in trumps-cards.js, read from PCMT.gg by the hourly site sync); after 5 a past team, their
--     team in the latest earlier season that isn't the team they're on now.
--   * Nobody comes up twice until every player in that list has (a cycle per list: NA, EMEA, Throwback NA, Throwback
--     EMEA). Throwback counts the person, not each season they played. A current player is only picked once they have
--     played a map (so they have an ACS); a sub on a past season isn't picked, though they can be guessed.
-- The answer never leaves the database: guesses are checked here and the answer is only shown once the game is over.
-- One game per region per day per account. pcmtle_sync() refreshes the player lists from the site's files hourly.

create table if not exists public.pcmtle_pool (
  pool       text not null,        -- NA, EMEA, NAtb, EMEAtb
  key        text not null,        -- current: players.js id; throwback: lower(name)|season
  person     text not null,        -- lower(name): one person across seasons
  name       text not null,
  team       text not null,
  team_name  text not null,
  color      text,
  season     int,
  roles      text[] not null default '{}',
  acs        int,
  kast       int,
  toxic      numeric,
  agent      text,
  agent_role text,
  past_team  text,
  maps       int not null default 0,
  answerable boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (pool, key)
);
alter table public.pcmtle_pool enable row level security;
drop policy if exists "anyone can read the pcmtle players" on public.pcmtle_pool;
create policy "anyone can read the pcmtle players" on public.pcmtle_pool for select using (true);
alter table public.pcmtle_pool add column if not exists agent text;
alter table public.pcmtle_pool add column if not exists agent_role text;
alter table public.pcmtle_pool add column if not exists kast int;
alter table public.pcmtle_pool add column if not exists toxic numeric;
alter table public.pcmtle_pool add column if not exists past_team text;

create table if not exists public.pcmtle_days (   -- the answers: no one reads this table directly
  day        date not null,
  region     text not null,        -- NA, EMEA
  pool       text not null,
  key        text not null,
  person     text not null,
  cycle      int not null,
  created_at timestamptz not null default now(),
  primary key (day, region)
);
alter table public.pcmtle_days enable row level security;

create table if not exists public.pcmtle_plays (
  user_id    uuid not null references auth.users (id) on delete cascade,
  day        date not null,
  region     text not null,
  pool       text not null,
  guesses    text[] not null default '{}',
  solved     boolean not null default false,
  done       boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, day, region)
);
alter table public.pcmtle_plays enable row level security;
drop policy if exists "read your own pcmtle games" on public.pcmtle_plays;
create policy "read your own pcmtle games" on public.pcmtle_plays for select using (user_id = auth.uid());

-- The puzzle day: a new one at 5:00 AM New York time (EST, or EDT in summer).
create or replace function public.pcmtle_day(p_at timestamptz default now()) returns date
language sql stable as $$ select ((p_at at time zone 'America/New_York') - interval '5 hours')::date $$;

-- The player lists, from the site's files (the hourly site sync keeps them up to date).
create or replace function public.pcmtle_build(p_cards_js text, p_players_js text) returns text
language plpgsql security definer set search_path = public as $$
declare seasons jsonb; cards jsonb; players jsonb; teams jsonb; s jsonb; reg text; cur jsonb := '{}'; n int := 0;
begin
  seasons := public.vp_extract(p_cards_js, 'PCMT_TRUMPS_SEASONS');
  cards := public.vp_extract(p_cards_js, 'PCMT_TRUMPS_CARDS');
  players := public.vp_extract(p_players_js, 'PCMT_SITE_PLAYERS');
  teams := public.vp_extract(p_players_js, 'PCMT_SITE_TEAMS');
  create temp table if not exists pcmtle_new (like public.pcmtle_pool including all) on commit drop;
  truncate pcmtle_new;
  -- current seasons: every player on an active team in the region, with this season's numbers once they've played
  for s in select x from jsonb_array_elements(seasons) x where (x ->> 'current')::boolean loop
    reg := case when s ->> 'region' = 'emea' then 'EMEA' else 'NA' end;
    insert into pcmtle_new (pool, key, person, name, team, team_name, color, season, roles, acs, kast, toxic, maps, answerable)
    select reg, p ->> 'id', lower(p ->> 'name'), p ->> 'name', t ->> 'code', t ->> 'name', coalesce(t ->> 'color', c ->> 'color'), (s ->> 'n')::int,
           coalesce(nullif((array(select r ->> 'role' from jsonb_array_elements(coalesce(c -> 'roles', '[]')) r))[1:1], '{}'),
                    string_to_array(lower(coalesce(c ->> 'role', p ->> 'role', '')), '/')),
           (c ->> 'acs')::int, (c ->> 'kast')::int, (c ->> 'toxic')::numeric, coalesce((c ->> 'maps')::int, 0), coalesce((c ->> 'maps')::int, 0) > 0 and c ->> 'acs' is not null
    from jsonb_array_elements(players) p
    join jsonb_array_elements(teams) t on t ->> 'code' = p ->> 'team' and not coalesce((t ->> 'retired')::boolean, false)
         and upper(coalesce(t ->> 'region', 'NA')) = reg
         -- a team code used again (FNC in NA S3 and S4): only that season's players (ids ending -s4)
         and (not exists (select 1 from jsonb_array_elements(teams) o where o ->> 'code' = t ->> 'code' and coalesce((o ->> 'retired')::boolean, false))
              or (p ->> 'id') ~ ('-' || lower(coalesce(t ->> 'season', '')) || '$'))
    join lateral (select x from jsonb_array_elements(cards -> (s ->> 'id')) x where x ->> 'deck' = p ->> 'id' limit 1) cc(c) on true
    where coalesce((c ->> 'maps')::int, 0) > 0
    on conflict do nothing;
    -- players added on the backend
    insert into pcmtle_new (pool, key, person, name, team, team_name, color, season, roles, acs, kast, toxic, maps, answerable)
    select reg, d.id, lower(d.name), d.name, d.team, coalesce(t ->> 'name', d.team), coalesce(t ->> 'color', c ->> 'color'), (s ->> 'n')::int,
           coalesce(nullif((array(select r ->> 'role' from jsonb_array_elements(coalesce(c -> 'roles', '[]')) r))[1:1], '{}'), string_to_array(lower(coalesce(d.role, '')), '/')),
           (c ->> 'acs')::int, (c ->> 'kast')::int, (c ->> 'toxic')::numeric, coalesce((c ->> 'maps')::int, 0), coalesce((c ->> 'maps')::int, 0) > 0 and c ->> 'acs' is not null
    from public.deck_players d
    left join lateral (select x from jsonb_array_elements(teams) x where x ->> 'code' = d.team and not coalesce((x ->> 'retired')::boolean, false) limit 1) tt(t) on true
    join lateral (select x from jsonb_array_elements(cards -> (s ->> 'id')) x where x ->> 'deck' = d.id limit 1) cc(c) on true
    where coalesce((c ->> 'maps')::int, 0) > 0 and upper(coalesce(d.region, t ->> 'region', 'NA')) = reg and d.name is not null and d.team is not null and t is not null
    on conflict do nothing;
  end loop;
  -- past seasons (Throwback Thursday): one entry per player per season
  for s in select x from jsonb_array_elements(seasons) x where not coalesce((x ->> 'current')::boolean, false) loop
    reg := case when s ->> 'region' = 'emea' then 'EMEA' else 'NA' end;
    insert into pcmtle_new (pool, key, person, name, team, team_name, color, season, roles, acs, kast, toxic, maps, answerable)
    select reg || 'tb', lower(c ->> 'name') || '|' || (s ->> 'n'), lower(c ->> 'name'), c ->> 'name',
           coalesce(nullif(c ->> 'team', ''), 'SUB'), coalesce(nullif(c ->> 'teamName', ''), 'Sub'), coalesce(c ->> 'color', '#93a9aa'), (s ->> 'n')::int,
           coalesce(nullif((array(select r ->> 'role' from jsonb_array_elements(coalesce(c -> 'roles', '[]')) r))[1:1], '{}'), array[lower(coalesce(c ->> 'role', ''))]),
           (c ->> 'acs')::int, (c ->> 'kast')::int, (c ->> 'toxic')::numeric, coalesce((c ->> 'maps')::int, 0),
           coalesce((c ->> 'maps')::int, 0) > 0 and c ->> 'acs' is not null and not coalesce((c ->> 'sub')::boolean, false) and coalesce(c ->> 'team', '') <> ''
    from jsonb_array_elements(cards -> (s ->> 'id')) c
    on conflict do nothing;
  end loop;
  -- most played agent ever: maps per agent over every season's card for that person (current players by their card)
  with a as (
    select lower(c ->> 'name') person, x ->> 'agent' agent, x ->> 'role' role, sum((x ->> 'maps')::int) maps
    from jsonb_each(cards) k(id, v), jsonb_array_elements(v) c, jsonb_array_elements(coalesce(c -> 'agents', '[]')) x
    group by 1, 2, 3),
  top as (select distinct on (person) person, agent, role from a order by person, maps desc, agent),
  deck as (select distinct on (c ->> 'deck') c ->> 'deck' id, lower(c ->> 'name') person
           from jsonb_each(cards) k(id, v), jsonb_array_elements(v) c where coalesce(c ->> 'deck', '') <> '')
  update pcmtle_new n set agent = t.agent, agent_role = t.role
  from top t
  where t.person = coalesce(case when n.pool in ('NA', 'EMEA') then (select person from deck where deck.id = n.key) end, n.person);
  -- an answer needs an agent to go on (regular days); once the cards carry agents
  -- a past team (hint after 5 misses): their team in the latest earlier season, not the team they're on now
  with ss as (select x ->> 'id' id, upper(x ->> 'region') reg, (x ->> 'n')::int n, o from jsonb_array_elements(seasons) with ordinality s(x, o)),
  cc as (select lower(c ->> 'name') person, ss.o, c ->> 'team' team, coalesce(nullif(c ->> 'teamName', ''), c ->> 'team') team_name, ss.reg, ss.n
         from jsonb_each(cards) k(id, v) join ss on ss.id = k.id, jsonb_array_elements(v) c
         where coalesce(c ->> 'team', '') not in ('', 'SUB') and not coalesce((c ->> 'sub')::boolean, false)),
  deck as (select distinct on (c ->> 'deck') c ->> 'deck' id, lower(c ->> 'name') person
           from jsonb_each(cards) k(id, v), jsonb_array_elements(v) c where coalesce(c ->> 'deck', '') <> '')
  update pcmtle_new n set past_team = (
    select cc.team_name || ' (' || cc.reg || ' S' || cc.n || ')' from cc, ss me
    where me.reg = regexp_replace(n.pool, 'tb$', '') and me.n = n.season and cc.o > me.o and cc.team <> n.team
      and cc.person = coalesce(case when n.pool in ('NA', 'EMEA') then (select person from deck where deck.id = n.key) end, n.person)
    order by cc.o limit 1);
  if exists (select 1 from pcmtle_new where agent is not null) then
    update pcmtle_new set answerable = false where pool in ('NA', 'EMEA') and agent is null;
  end if;
  select count(*) into n from pcmtle_new;
  if n < 20 then raise exception 'only % players read: not updating', n; end if;
  delete from public.pcmtle_pool p where not exists (select 1 from pcmtle_new x where x.pool = p.pool and x.key = p.key);
  insert into public.pcmtle_pool (pool, key, person, name, team, team_name, color, season, roles, acs, kast, toxic, agent, agent_role, past_team, maps, answerable, updated_at)
  select pool, key, person, name, team, team_name, color, season, roles, acs, kast, toxic, agent, agent_role, past_team, maps, answerable, now() from pcmtle_new
  on conflict (pool, key) do update set person = excluded.person, name = excluded.name, team = excluded.team, team_name = excluded.team_name,
    color = excluded.color, season = excluded.season, roles = excluded.roles, acs = excluded.acs, kast = excluded.kast, toxic = excluded.toxic, agent = excluded.agent, agent_role = excluded.agent_role, past_team = excluded.past_team, maps = excluded.maps,
    answerable = excluded.answerable, updated_at = now();
  return n || ' players';
end $$;

create or replace function public.pcmtle_sync() returns text
language plpgsql security definer set search_path = public, extensions as $$
declare st1 int; st2 int; cards_js text; players_js text; bust text := extract(epoch from now())::bigint::text;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  select status, content into st1, cards_js from extensions.http_get('https://fantasy.pcmt.gg/trumps-cards.js?v=' || bust);
  select status, content into st2, players_js from extensions.http_get('https://fantasy.pcmt.gg/players.js?v=' || bust);
  if st1 <> 200 or st2 <> 200 then return 'failed: site files not reachable (' || st1 || ', ' || st2 || ')'; end if;
  return public.pcmtle_build(cards_js, players_js);
exception when others then
  return 'failed: ' || sqlerrm;
end $$;

-- Today's answer for a region, picked the first time anyone asks for it that day.
create or replace function public.pcmtle_answer(p_region text, p_day date default public.pcmtle_day()) returns public.pcmtle_days
language plpgsql security definer set search_path = public as $$
declare d public.pcmtle_days; pl text; cyc int; pick_person text; pick_key text;
begin
  select * into d from public.pcmtle_days where day = p_day and region = p_region;
  if found then return d; end if;
  perform pg_advisory_xact_lock(hashtext('pcmtle:' || p_region));
  select * into d from public.pcmtle_days where day = p_day and region = p_region;
  if found then return d; end if;
  pl := p_region || case when extract(isodow from p_day) = 4 then 'tb' else '' end;   -- Thursdays: Throwback
  select coalesce(max(cycle), 1) into cyc from public.pcmtle_days where pool = pl;
  -- someone who hasn't come up yet this cycle
  select person into pick_person from (select distinct person from public.pcmtle_pool where pool = pl and answerable) a
   where not exists (select 1 from public.pcmtle_days x where x.pool = pl and x.cycle = cyc and x.person = a.person)
   order by random() limit 1;
  if pick_person is null then   -- everyone has: a new cycle
    cyc := cyc + 1;
    select person into pick_person from (select distinct person from public.pcmtle_pool where pool = pl and answerable) a
     where not exists (select 1 from public.pcmtle_days x where x.pool = pl and x.day = p_day - 1 and x.person = a.person)
     order by random() limit 1;
  end if;
  if pick_person is null then raise exception 'No players to pick from for %.', pl; end if;
  select key into pick_key from public.pcmtle_pool where pool = pl and person = pick_person and answerable order by random() limit 1;
  insert into public.pcmtle_days (day, region, pool, key, person, cycle) values (p_day, p_region, pl, pick_key, pick_person, cyc)
    returning * into d;
  return d;
end $$;

-- How close a guess is. match / close / '' for each clue, and which way the answer is for ACS and season.
create or replace function public.pcmtle_clue(p_pool text, p_guess text, p_answer text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'key', g.key, 'name', g.name, 'team', g.team, 'team_name', g.team_name, 'color', g.color, 'season', g.season, 'roles', to_jsonb(g.roles), 'acs', g.acs,
    'kast', g.kast, 'toxic', g.toxic,
    'agent', g.agent,
    'hit', g.key = a.key,
    'team_st', case when g.team = a.team and g.season is not distinct from a.season then 'match' else '' end,
    'roles_st', case when g.roles @> a.roles and a.roles @> g.roles then 'match' when g.roles && a.roles then 'close' else '' end,
    'agent_st', case when g.agent is null then '' when g.agent = a.agent then 'match' when g.agent_role = a.agent_role then 'close' else '' end,
    'acs_st', case when g.acs is null then '' when g.acs = a.acs then 'match' when abs(g.acs - a.acs) <= 20 then 'close' else '' end,
    'acs_dir', case when g.acs is null or g.acs = a.acs then 0 when a.acs > g.acs then 1 else -1 end,
    'kast_st', case when g.kast is null then '' when g.kast = a.kast then 'match' when abs(g.kast - a.kast) <= 5 then 'close' else '' end,
    'kast_dir', case when g.kast is null or g.kast = a.kast then 0 when a.kast > g.kast then 1 else -1 end,
    'toxic_st', case when g.toxic is null then '' when g.toxic = a.toxic then 'match' when abs(g.toxic - a.toxic) <= 0.1 then 'close' else '' end,
    'toxic_dir', case when g.toxic is null or g.toxic = a.toxic then 0 when a.toxic > g.toxic then 1 else -1 end,
    'season_st', case when g.season = a.season then 'match' when abs(g.season - a.season) = 1 then 'close' else '' end,
    'season_dir', case when g.season = a.season then 0 when a.season > g.season then 1 else -1 end)
  from public.pcmtle_pool g, public.pcmtle_pool a
  where g.pool = p_pool and g.key = p_guess and a.pool = p_pool and a.key = p_answer
$$;

-- Everything the game needs for one region today, with your guesses (signed in).
create or replace function public.pcmtle_state(p_region text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare dd date := public.pcmtle_day(); d public.pcmtle_days; pl public.pcmtle_plays; a public.pcmtle_pool; me uuid := auth.uid();
        num int; pos int; size int;
begin
  if p_region not in ('NA', 'EMEA') then raise exception 'Unknown region.'; end if;
  d := public.pcmtle_answer(p_region, dd);
  select * into a from public.pcmtle_pool where pool = d.pool and key = d.key;
  if me is not null then select * into pl from public.pcmtle_plays where user_id = me and day = dd and region = p_region; end if;
  select count(*) into num from public.pcmtle_days where region = p_region and day <= dd;
  select count(*) into pos from public.pcmtle_days where pool = d.pool and cycle = d.cycle and day <= dd;
  select count(distinct person) into size from public.pcmtle_pool where pool = d.pool and answerable;
  return jsonb_build_object(
    'region', p_region, 'day', dd, 'number', num, 'pool', d.pool, 'throwback', d.pool like '%tb',
    'cycle_pos', pos, 'cycle_size', size, 'next_at', ((dd + 1)::timestamp + interval '5 hours') at time zone 'America/New_York',
    'signed_in', me is not null, 'max', 6,
    'guesses', coalesce((select jsonb_agg(c order by i) from unnest(pl.guesses) with ordinality u(g, i), public.pcmtle_clue(d.pool, g, d.key) c where c is not null), '[]'::jsonb),
    'done', coalesce(pl.done, false), 'solved', coalesce(pl.solved, false),
    'hint_agent', case when coalesce(cardinality(pl.guesses), 0) >= 3 or coalesce(pl.done, false) then coalesce(a.agent, 'None on record') end,
    'hint_team', case when coalesce(cardinality(pl.guesses), 0) >= 5 or coalesce(pl.done, false) then coalesce(a.past_team, 'No past team') end,
    'answer', case when coalesce(pl.done, false) then jsonb_build_object('name', a.name, 'team', a.team, 'team_name', a.team_name, 'color', a.color,
                     'season', a.season, 'roles', to_jsonb(a.roles), 'acs', a.acs, 'kast', a.kast, 'toxic', a.toxic, 'agent', a.agent) end);
end $$;

-- A guess. One game per region per day; six guesses.
create or replace function public.pcmtle_guess(p_region text, p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare dd date := public.pcmtle_day(); d public.pcmtle_days; pl public.pcmtle_plays; me uuid := auth.uid(); hit boolean;
begin
  if me is null then raise exception 'Log in to play.'; end if;
  if p_region not in ('NA', 'EMEA') then raise exception 'Unknown region.'; end if;
  d := public.pcmtle_answer(p_region, dd);
  if not exists (select 1 from public.pcmtle_pool where pool = d.pool and key = p_key) then raise exception 'That player isn''t in today''s list.'; end if;
  insert into public.pcmtle_plays (user_id, day, region, pool) values (me, dd, p_region, d.pool) on conflict do nothing;
  select * into pl from public.pcmtle_plays where user_id = me and day = dd and region = p_region for update;
  if pl.done then raise exception 'You''ve already played today''s %.', p_region; end if;
  if p_key = any (pl.guesses) then raise exception 'You''ve already guessed them.'; end if;
  hit := p_key = d.key;
  update public.pcmtle_plays set guesses = guesses || p_key, solved = hit, done = hit or coalesce(array_length(guesses, 1), 0) + 1 >= 6, updated_at = now()
   where user_id = me and day = dd and region = p_region;
  return public.pcmtle_state(p_region);
end $$;

-- Your record for each region: played, won, current and best streak (days in a row solved), guesses per win.
create or replace function public.pcmtle_stats() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); out jsonb := '{}'; r text; dd date := public.pcmtle_day(); g record; run int; best int; cur int; prev date;
begin
  if me is null then return out; end if;
  foreach r in array array['NA', 'EMEA'] loop
    run := 0; best := 0; prev := null;
    for g in select day, solved from public.pcmtle_plays where user_id = me and region = r and done order by day loop
      if g.solved and prev = g.day - 1 then run := run + 1; elsif g.solved then run := 1; else run := 0; end if;
      prev := case when g.solved then g.day end;
      best := greatest(best, run);
    end loop;
    cur := case when prev is not null and prev >= dd - 1 then run else 0 end;
    out := out || jsonb_build_object(r, jsonb_build_object(
      'played', (select count(*) from public.pcmtle_plays where user_id = me and region = r and done),
      'won', (select count(*) from public.pcmtle_plays where user_id = me and region = r and solved),
      'streak', cur, 'best', best,
      'dist', (select jsonb_agg((select count(*) from public.pcmtle_plays where user_id = me and region = r and solved and array_length(guesses, 1) = n) order by n)
               from generate_series(1, 6) n)));
  end loop;
  return out;
end $$;

revoke all on function public.pcmtle_build(text, text), public.pcmtle_sync(), public.pcmtle_answer(text, date), public.pcmtle_clue(text, text, text)
  from public, anon, authenticated;
grant execute on function public.pcmtle_state(text), public.pcmtle_stats() to anon, authenticated;
grant execute on function public.pcmtle_guess(text, text) to authenticated;
revoke all on function public.pcmtle_guess(text, text) from public, anon;

-- [supabase-only] scheduled job: the player lists, hourly
select cron.schedule('pcmt-pcmtle', '23 * * * *', 'select public.pcmtle_sync()');
