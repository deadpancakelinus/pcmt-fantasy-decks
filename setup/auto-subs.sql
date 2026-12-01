-- Subs found automatically (Dec 2026). Run after setup/subs-setup.sql. Safe to run again.
--
-- Every 15 minutes fb_auto_subs() looks at finished series (from Nov 1 2026, in gameweeks not yet paid) where someone not
-- listed on a team played (data.js "~<name>"), and for each one:
--   1. Which team they played for: PCMT.gg's match data (/api/matches/<event>/<match>.json) lists every map's players by
--      team. Not one of the two teams in the series: left alone.
--   2. Not a sub at all: a listed player of that team who sat the series out is the same person under another PCMT.gg
--      name (same Riot account in the 4K/5K job's data, or one name starts with or holds the other: Pieta = pietamoon,
--      KaritoDorito = Dorito). Logged as same_player; nothing is added. A name PCMT.gg no longer has (renamed since) is
--      checked against both teams this way.
--   3. Clear sub: that team has exactly one such sub and exactly one listed player (this season's roster) who sat the
--      series out. Added to player_subs for the series' gameweek with source 'auto', like a staff entry. Staff can remove
--      it on the backend's Subs tab and it isn't added again (every name is checked once per series, in sub_checks).
--   4. Anything else (two players sat out, two subs, nobody sat out because they only subbed part of the series):
--      needs_pick, with the players who sat out as candidates. The Subs tab lists these for staff to pick in one click.
-- A sub staff already entered for that name and gameweek is left as it is (status staff). One entered with the name written
-- another way ("k9" for "k 9"), which the site can't match, is added again with the name exactly as in data.js.

alter table public.player_subs add column if not exists source text not null default 'staff';

create table if not exists public.sub_checks (
  series     text not null,                   -- start|a|b as in data.js
  sub        text not null,                   -- the PCMT.gg name, lower case (data.js key without the ~)
  team       text,                            -- the team they played for
  week       timestamptz,
  status     text not null,                   -- added, needs_pick, same_player, staff, not_found
  player     text,                            -- added: who they replaced; same_player: who they are
  candidates text[],                          -- needs_pick: listed players of that team who sat the series out
  checked_at timestamptz not null default now(),
  primary key (series, sub)
);
alter table public.sub_checks enable row level security;
drop policy if exists "staff read sub checks" on public.sub_checks;
create policy "staff read sub checks" on public.sub_checks for select
  using (exists (select 1 from public.pcmt_admins a where a.user_id = auth.uid()) or public.is_freshbatch());

-- Letters and numbers only, lower case (for comparing names).
create or replace function public.fb_name_key(t text) returns text language sql immutable as $$
  select regexp_replace(lower(coalesce(t, '')), '[^a-z0-9]', '', 'g')
$$;
-- The same name written two ways: equal, one starts with the other (4+ letters), or one holds the other (5+ letters).
create or replace function public.fb_same_name(a text, b text) returns boolean language sql immutable as $$
  select case when length(x) = 0 or length(y) = 0 then false
              when x = y then true
              when least(length(x), length(y)) >= 4 and (left(x, length(y)) = y or left(y, length(x)) = x) then true
              when least(length(x), length(y)) >= 5 and (strpos(x, y) > 0 or strpos(y, x) > 0) then true
              else false end
  from (select public.fb_name_key(a) x, public.fb_name_key(b) y) n
$$;

-- A team's listed players (this season's roster: the newest -s<N> ids, NA from Season 4, else those without one) who
-- didn't play in a series (stats = the series' data.js stats).
create or replace function public.fb_sat_out(p_players jsonb, p_stats jsonb, p_team text) returns text[]
language sql immutable as $$
  with s as (select max((regexp_match(x ->> 'id', '-s([0-9]+)$'))[1]::int) suff from jsonb_array_elements(p_players) x where x ->> 'team' = p_team)
  select coalesce(array_agg(x ->> 'id'), '{}') from jsonb_array_elements(p_players) x, s
  where x ->> 'team' = p_team and not p_stats ? (x ->> 'id')
    and (case when s.suff is null then x ->> 'id' !~ '-s[0-9]+$' else x ->> 'id' ~ ('-s' || s.suff || '$') end)
$$;
-- Which of those players a "~<name>" is under another PCMT.gg name: the same Riot account in the 4K/5K job's data for
-- that series, or the names match (fb_same_name). Null if none.
create or replace function public.fb_same_player(p_players jsonb, p_series text, p_name text, p_ids text[]) returns text
language sql stable security definer set search_path = public as $$
  select id from unnest(p_ids) id
  where exists (select 1 from public.multikills_riot mr join public.riot_ids ri on ri.puuid = mr.puuid
                where mr.series = p_series and mr.player = '~' || p_name and ri.player = id)
     or exists (select 1 from jsonb_array_elements(p_players) x where x ->> 'id' = id
                and (public.fb_same_name(p_name, x ->> 'name') or public.fb_same_name(p_name, regexp_replace(id, '-s[0-9]+$', ''))))
  limit 1
$$;

create or replace function public.fb_auto_subs(p_max int default 8) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  st int; data_js text; players_js text; results jsonb; players jsonb; r jsonb; skey text; wk timestamptz; ev text; slug text;
  res extensions.http_response; m jsonb; sides jsonb; k text; nm text; tm text; done_n int := 0; out text := '';
  missing text[]; same text; subs_on_team int; info jsonb; added int := 0; picks int := 0;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  select status, content into st, data_js from extensions.http_get('https://fantasy.pcmt.gg/data.js?v=' || extract(epoch from now())::bigint);
  if st <> 200 then return 'failed: data.js not reachable (' || st || ')'; end if;
  select status, content into st, players_js from extensions.http_get('https://fantasy.pcmt.gg/players.js?v=' || extract(epoch from now())::bigint);
  if st <> 200 then return 'failed: players.js not reachable (' || st || ')'; end if;
  results := public.vp_extract(data_js, 'PCMT_RESULTS');
  players := public.vp_extract(players_js, 'PCMT_SITE_PLAYERS');

  for r in
    select x from jsonb_array_elements(results) x
    where public.vp_ts(x ->> 'start') >= timestamptz '2026-11-01 00:00:00+00'
      and public.vp_week_end(public.vp_week_start(public.vp_ts(x ->> 'start'))) > now()
      and coalesce(x ->> 'url', '') ~ '/events/[^/]+/[^/?#]+'
      and exists (select 1 from jsonb_object_keys(coalesce(x -> 'stats', '{}'::jsonb)) j where left(j, 1) = '~')
    order by public.vp_ts(x ->> 'start')
  loop
    skey := (r ->> 'start') || '|' || (r ->> 'a') || '|' || (r ->> 'b');
    if not exists (select 1 from jsonb_object_keys(r -> 'stats') j
                   where left(j, 1) = '~' and not exists (select 1 from public.sub_checks c where c.series = skey and c.sub = substr(j, 2))) then
      continue;
    end if;
    exit when done_n >= greatest(1, least(p_max, 20));
    done_n := done_n + 1;
    wk := public.vp_week_start(public.vp_ts(r ->> 'start'));
    ev := (regexp_match(r ->> 'url', '/events/([^/]+)/([^/?#]+)'))[1];
    slug := (regexp_match(r ->> 'url', '/events/([^/]+)/([^/?#]+)'))[2];
    begin
      res := extensions.http_get('https://pcmt.gg/api/matches/' || ev || '/' || slug || '.json');
      if res.status <> 200 then out := out || skey || ': PCMT.gg ' || res.status || '; '; continue; end if;
      m := res.content::jsonb;
    exception when others then out := out || skey || ': ' || sqlerrm || '; '; continue;
    end;
    -- the team each name played for, by maps played
    select coalesce(jsonb_object_agg(n, t), '{}'::jsonb) into sides from (
      select distinct on (n) n, t from (
        select lower(p ->> 'Player') n, s ->> 'team' t, count(*) c
        from jsonb_array_elements(coalesce(m -> 'mapDetails', '[]'::jsonb)) md,
             jsonb_array_elements(coalesce(md -> 'stats', '[]'::jsonb)) s,
             jsonb_array_elements(coalesce(s -> 'players', '[]'::jsonb)) p
        group by 1, 2) q order by n, c desc) z;

    -- first pass: each new name's team and whether it's a listed player under another name
    info := '{}'::jsonb;
    for k in select j from jsonb_object_keys(r -> 'stats') j where left(j, 1) = '~' loop
      nm := substr(k, 2);
      if exists (select 1 from public.sub_checks c where c.series = skey and c.sub = nm) then continue; end if;
      tm := sides ->> nm;
      if tm is null or tm not in (r ->> 'a', r ->> 'b') then
        -- not in PCMT.gg's match data under this name (renamed since): still a listed player of either team?
        tm := null; same := null;
        select t, public.fb_same_player(players, skey, nm, public.fb_sat_out(players, r -> 'stats', t)) into tm, same
          from unnest(array[r ->> 'a', r ->> 'b']) t
          where public.fb_same_player(players, skey, nm, public.fb_sat_out(players, r -> 'stats', t)) is not null limit 1;
        if same is null then
          insert into public.sub_checks (series, sub, team, week, status) values (skey, nm, null, wk, 'not_found') on conflict do nothing;
          continue;
        end if;
        info := info || jsonb_build_object(nm, jsonb_build_object('team', tm, 'missing', '[]'::jsonb, 'same', same));
        same := null;
        continue;
      end if;
      missing := public.fb_sat_out(players, r -> 'stats', tm);
      same := public.fb_same_player(players, skey, nm, missing);
      info := info || jsonb_build_object(nm, jsonb_build_object('team', tm, 'missing', to_jsonb(missing), 'same', same));
      same := null;
    end loop;

    -- second pass: clear subs go in, the rest wait for staff
    for nm in select jsonb_object_keys(info) loop
      tm := info -> nm ->> 'team';
      if info -> nm ->> 'same' is not null then
        insert into public.sub_checks (series, sub, team, week, status, player) values (skey, nm, tm, wk, 'same_player', info -> nm ->> 'same') on conflict do nothing;
        continue;
      end if;
      if exists (select 1 from public.player_subs s where s.sub = nm and s.week = wk) then
        insert into public.sub_checks (series, sub, team, week, status, player)
          select skey, nm, tm, wk, 'staff', s.player from public.player_subs s where s.sub = nm and s.week = wk limit 1 on conflict do nothing;
        continue;
      end if;
      -- staff entered this sub with the name written another way ("k9" for "k 9"), which the site can't match: add it
      -- again with the name exactly as in data.js, for the same player
      if exists (select 1 from public.player_subs s where public.fb_name_key(s.sub) = public.fb_name_key(nm) and s.week = wk) then
        insert into public.player_subs (sub, player, week, source, created_by)
          select nm, s.player, wk, 'auto', null from public.player_subs s
          where public.fb_name_key(s.sub) = public.fb_name_key(nm) and s.week = wk limit 1 on conflict do nothing;
        insert into public.sub_checks (series, sub, team, week, status, player)
          select skey, nm, tm, wk, 'added', s.player from public.player_subs s
          where s.sub = nm and s.week = wk limit 1 on conflict do nothing;
        added := added + 1;
        continue;
      end if;
      select count(*) into subs_on_team from jsonb_each(info) e where e.value ->> 'team' = tm and e.value ->> 'same' is null;
      select coalesce(array_agg(x), '{}') into missing from jsonb_array_elements_text(info -> nm -> 'missing') x
        where not exists (select 1 from public.player_subs s where s.player = x and s.week = wk);   -- already covered by another sub
      if subs_on_team = 1 and cardinality(missing) = 1 then
        insert into public.player_subs (sub, player, week, source, created_by) values (nm, missing[1], wk, 'auto', null) on conflict do nothing;
        insert into public.sub_checks (series, sub, team, week, status, player) values (skey, nm, tm, wk, 'added', missing[1]) on conflict do nothing;
        added := added + 1;
      else
        insert into public.sub_checks (series, sub, team, week, status, candidates) values (skey, nm, tm, wk, 'needs_pick', missing) on conflict do nothing;
        picks := picks + 1;
      end if;
    end loop;
    out := out || skey || ' checked; ';
  end loop;
  return case when done_n = 0 then 'nothing to do' else added || ' added, ' || picks || ' need a pick. ' || out end;
end $$;

revoke all on function public.fb_auto_subs(int) from public, anon, authenticated;

-- [supabase-only] scheduled job
select cron.schedule('pcmt-auto-subs', '9,24,39,54 * * * *', 'select public.fb_auto_subs(8)');
