-- 4Ks and 5Ks from Riot match data (HenrikDev), filled in automatically. Run after setup/riot-ids.sql. Safe to run again.
--
-- PCMT.gg has no kills per round, so the multikills table (setup/vp-setup.sql) is filled from Riot's own match data:
--   1. fb_multi_fetch() reads data.js from the site and takes every finished series from the Oct 19 2026 gameweek on
--      that hasn't been done yet (a series with 4Ks/5Ks typed in by staff is left alone).
--   2. It lists the custom games of a player in that series who has a puuid in riot_ids, keeps the ones that started
--      from 1 hour before the series to 6 hours after, and pairs them with the series' maps by map name, in order.
--   3. Each map's kill feed gives every player's kills per round: a round with exactly 4 kills is a 4K, 5 or more a 5K
--      (team kills don't count). Riot players are matched to the series' players by puuid (riot_ids), else by their
--      kills on that map (unique match only), so subs (~name in data.js) are covered too.
--   4. The raw numbers per map go in multikills_riot; the totals per series and player go in multikills (source riot).
--      A series where not every map was found is tried again later (up to 8 tries, then left for staff).
-- A scheduled job (pg_cron, 'pcmt-multikills') runs it every 15 minutes, at most 2 series a run. Each series is
-- about 4 HenrikDev calls, spaced 3 seconds apart (the Basic key allows 30 a minute).
-- fb_multi_fetch(1, '<start>|<a>|<b>') redoes one series (its riot rows are replaced; staff rows are never touched).
-- It also fills in riot_ids.puuid for a player who has a Riot ID but no puuid yet, when the name in a game matches.
-- The HenrikDev key stays in Supabase Vault as henrik_api_key.

alter table public.multikills add column if not exists source text not null default 'staff';

create table if not exists public.multikills_riot (
  series    text not null,
  match_id  text not null,
  map       text,
  puuid     text not null,
  riot_name text,
  player    text,           -- the data.js key it was matched to (null if it couldn't be matched)
  kills     int,
  k4        int not null default 0,
  k5        int not null default 0,
  primary key (series, match_id, puuid)
);
create table if not exists public.multikills_sync (
  series     text primary key,
  status     text not null,  -- done, partial, staff, failed
  maps       int,
  found      int,
  tries      int not null default 0,
  message    text,
  fetched_at timestamptz not null default now()
);
alter table public.multikills_riot enable row level security;
alter table public.multikills_sync enable row level security;
drop policy if exists "staff read multikills riot" on public.multikills_riot;
create policy "staff read multikills riot" on public.multikills_riot for select
  using (exists (select 1 from public.pcmt_admins a where a.user_id = auth.uid()) or public.is_freshbatch());
drop policy if exists "staff read multikills sync" on public.multikills_sync;
create policy "staff read multikills sync" on public.multikills_sync for select
  using (exists (select 1 from public.pcmt_admins a where a.user_id = auth.uid()) or public.is_freshbatch());

create or replace function public.fb_multi_get(p_key text, p_url text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare res extensions.http_response;
begin
  perform pg_sleep(3);
  res := extensions.http(('GET', p_url, array[extensions.http_header('Authorization', p_key)], null, null)::extensions.http_request);
  if res.status <> 200 then raise exception 'HenrikDev % for %', res.status, p_url; end if;
  return res.content::jsonb -> 'data';
end $$;

create or replace function public.fb_multi_fetch(p_max int default 2, p_series text default null) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  k text; st int; data_js text; results jsonb; r jsonb; skey text; region text; maps jsonb; nmaps int;
  anchor record; list jsonb; cand jsonb; used text[]; mi int; mp jsonb; mid text; md jsonb; found int;
  hp jsonb; pk text; pid text; taken text[]; done_n int := 0; out text := ''; t0 timestamptz; tries int;
begin
  select decrypted_secret into k from vault.decrypted_secrets where name = 'henrik_api_key';
  if k is null then return 'failed: henrik_api_key is not in Vault'; end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  select status, content into st, data_js from extensions.http_get('https://fantasy.pcmt.gg/data.js?v=' || extract(epoch from now())::bigint);
  if st <> 200 then return 'failed: data.js not reachable (' || st || ')'; end if;
  results := public.vp_extract(data_js, 'PCMT_RESULTS');

  for r in
    select x from jsonb_array_elements(results) x
    where public.vp_ts(x ->> 'start') >= timestamptz '2026-10-19 09:00:00+00'
      and jsonb_typeof(x -> 'maps') = 'array' and jsonb_array_length(x -> 'maps') > 0
    order by public.vp_ts(x ->> 'start') desc
  loop
    skey := (r ->> 'start') || '|' || (r ->> 'a') || '|' || (r ->> 'b');
    if p_series is not null and skey <> p_series then continue; end if;
    if p_series is null then
      if exists (select 1 from public.multikills_sync s where s.series = skey
                 and (s.status in ('done', 'staff') or s.tries >= 8 or s.fetched_at > now() - interval '30 minutes')) then continue; end if;
    end if;
    if exists (select 1 from public.multikills m where m.series = skey and m.source = 'staff') then
      insert into public.multikills_sync (series, status, message) values (skey, 'staff', 'typed in by staff')
        on conflict (series) do update set status = 'staff', message = 'typed in by staff', fetched_at = now();
      continue;
    end if;
    exit when done_n >= greatest(1, least(p_max, 5));
    done_n := done_n + 1;
    select coalesce(s.tries, 0) into tries from public.multikills_sync s where s.series = skey;
    tries := coalesce(tries, 0) + 1;
    region := case when upper(coalesce(r ->> 'region', 'NA')) = 'NA' then 'na' else 'eu' end;
    maps := r -> 'maps'; nmaps := jsonb_array_length(maps); t0 := public.vp_ts(r ->> 'start');
    begin
      -- custom games around the series, from up to 3 players in it who have a puuid
      cand := '[]'::jsonb;
      for anchor in
        select ri.puuid from public.riot_ids ri
        where ri.puuid is not null and (r -> 'stats') ? ri.player
        order by ri.player limit 3
      loop
        list := public.fb_multi_get(k, 'https://api.henrikdev.xyz/valorant/v1/by-puuid/stored-matches/' || region || '/' || anchor.puuid || '?mode=custom&size=20');
        select coalesce(jsonb_agg(m order by (m -> 'meta' ->> 'started_at')), '[]'::jsonb) into cand
          from jsonb_array_elements(coalesce(list, '[]'::jsonb)) m
          where (m -> 'meta' ->> 'started_at')::timestamptz between t0 - interval '1 hour' and t0 + interval '6 hours';
        exit when jsonb_array_length(cand) > 0;
      end loop;
      delete from public.multikills_riot where series = skey;
      found := 0; used := '{}';
      for mi in 0 .. nmaps - 1 loop
        mp := maps -> mi;
        select m -> 'meta' ->> 'id' into mid from jsonb_array_elements(cand) m
          where lower(m -> 'meta' -> 'map' ->> 'name') = lower(mp ->> 'map') and not ((m -> 'meta' ->> 'id') = any (used))
          order by (m -> 'meta' ->> 'started_at') limit 1;
        if mid is null then continue; end if;
        used := used || mid;
        md := public.fb_multi_get(k, 'https://api.henrikdev.xyz/valorant/v4/match/' || region || '/' || mid);
        taken := '{}';
        -- by puuid first, then by kills on this map (only when exactly one unmatched player has that many)
        for hp in select p from jsonb_array_elements(md -> 'players') p
                  order by (exists (select 1 from public.riot_ids ri where ri.puuid = p ->> 'puuid' and (mp -> 'k') ? ri.player)) desc
        loop
          select ri.player into pid from public.riot_ids ri where ri.puuid = hp ->> 'puuid' and (mp -> 'k') ? ri.player and not (ri.player = any (taken));
          if pid is null then
            select min(e.key) into pid from jsonb_each_text(mp -> 'k') e
              where e.value::int = (hp -> 'stats' ->> 'kills')::int and not (e.key = any (taken))
              having count(*) = 1;
          end if;
          if pid is not null then
            taken := taken || pid;
            -- learn the puuid of a player with a Riot ID but none yet, when the name in the game is theirs
            update public.riot_ids set puuid = hp ->> 'puuid', updated_at = now()
             where player = pid and puuid is null
               and lower(riot_name) = lower(hp ->> 'name') and lower(coalesce(riot_tag, '')) = lower(coalesce(hp ->> 'tag', ''))
               and not exists (select 1 from public.riot_ids x where x.puuid = hp ->> 'puuid');
          end if;
          insert into public.multikills_riot (series, match_id, map, puuid, riot_name, player, kills, k4, k5)
          select skey, mid, mp ->> 'map', hp ->> 'puuid', (hp ->> 'name') || '#' || (hp ->> 'tag'), pid, (hp -> 'stats' ->> 'kills')::int,
                 count(*) filter (where n = 4), count(*) filter (where n >= 5)
          from (select count(*) n from jsonb_array_elements(md -> 'kills') x
                where x -> 'killer' ->> 'puuid' = hp ->> 'puuid'
                  and coalesce(x -> 'killer' ->> 'team', '') <> coalesce(x -> 'victim' ->> 'team', '-')
                group by x ->> 'round') q;
          pid := null;
        end loop;
        -- a game with fewer than 6 of the series' players matched isn't this series
        if (select count(*) from public.multikills_riot where series = skey and match_id = mid and player is not null) < 6 then
          delete from public.multikills_riot where series = skey and match_id = mid;
        else
          found := found + 1;
        end if;
        mid := null;
      end loop;
      delete from public.multikills where series = skey and source = 'riot';
      insert into public.multikills (series, player, k4, k5, source, updated_at)
        select skey, player, sum(k4), sum(k5), 'riot', now() from public.multikills_riot
        where series = skey and player is not null group by player having sum(k4) + sum(k5) > 0;
      insert into public.multikills_sync (series, status, maps, found, tries, message, fetched_at)
        values (skey, case when found = nmaps then 'done' else 'partial' end, nmaps, found, tries,
                found || ' of ' || nmaps || ' maps found', now())
        on conflict (series) do update set status = excluded.status, maps = excluded.maps, found = excluded.found,
          tries = excluded.tries, message = excluded.message, fetched_at = now();
      out := out || skey || ': ' || found || '/' || nmaps || ' maps; ';
    exception when others then
      insert into public.multikills_sync (series, status, tries, message, fetched_at) values (skey, 'failed', tries, sqlerrm, now())
        on conflict (series) do update set status = 'failed', tries = excluded.tries, message = excluded.message, fetched_at = now();
      out := out || skey || ': failed (' || sqlerrm || '); ';
    end;
  end loop;
  return coalesce(nullif(out, ''), 'nothing to do');
end $$;

revoke all on function public.fb_multi_get(text, text) from public, anon, authenticated;
revoke all on function public.fb_multi_fetch(int, text) from public, anon, authenticated;

-- [supabase-only] scheduled job
select cron.schedule('pcmt-multikills', '4,19,34,49 * * * *', 'select public.fb_multi_fetch(2)');
