-- Clutches from Riot match data (HenrikDev), for The Deck. Run after setup/multikills-riot.sql. Safe to run again.
--
-- A clutch: the last player alive on the team that wins the round, from the moment it was them against 2 or more
-- (1v2 +1, 1v3 +2, 1v4 +6, 1v5 +12 on The Deck). Counted for NA from Season 4 (Nov 18 2026) on.
-- fb_multi_fetch() works them out from the same match data it reads for 4Ks and 5Ks and keeps them per series and
-- player in clutches. A series whose 4Ks/5Ks were typed in by staff is still fetched for its clutches (its 4Ks/5Ks are
-- left alone). multikills_sync.clutch_done marks a series whose clutches are in.

create table if not exists public.clutches (
  series     text not null,   -- start|a|b, as in data.js
  player     text not null,   -- the data.js key (a sub is ~name)
  c2         int not null default 0,
  c3         int not null default 0,
  c4         int not null default 0,
  c5         int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (series, player)
);
alter table public.clutches enable row level security;
drop policy if exists "anyone can read clutches" on public.clutches;
create policy "anyone can read clutches" on public.clutches for select using (true);

alter table public.multikills_riot add column if not exists c2 int not null default 0;
alter table public.multikills_riot add column if not exists c3 int not null default 0;
alter table public.multikills_riot add column if not exists c4 int not null default 0;
alter table public.multikills_riot add column if not exists c5 int not null default 0;
alter table public.multikills_sync add column if not exists clutch_done boolean not null default false;

create or replace function public.fb_multi_fetch(p_max int default 2, p_series text default null) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  k text; st int; data_js text; results jsonb; r jsonb; skey text; region text; maps jsonb; nmaps int;
  anchor record; list jsonb; cand jsonb; used text[]; mi int; mp jsonb; mid text; md jsonb; found int;
  hp jsonb; pk text; pid text; taken text[]; done_n int := 0; out text := ''; t0 timestamptz; tries int;
  nas4 boolean; staff_k boolean; rd jsonb; kx jsonb; w text; aw int; ao int; dead text[]; cl_u text; cl jsonb; cvs int;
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
    -- clutches count for NA from Season 4 on; those series are fetched for them even when staff typed the 4Ks/5Ks in
    nas4 := upper(coalesce(r ->> 'region', 'NA')) = 'NA' and public.vp_ts(r ->> 'start') >= timestamptz '2026-11-18 00:00:00+00';
    if p_series is null then
      if exists (select 1 from public.multikills_sync s where s.series = skey
                 and ((s.status in ('done', 'staff') and (s.clutch_done or not nas4)) or s.tries >= 8 or s.fetched_at > now() - interval '30 minutes')) then continue; end if;
    end if;
    staff_k := exists (select 1 from public.multikills m where m.series = skey and m.source = 'staff');
    if staff_k and not nas4 then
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
        -- Clutches (NA from S4): in each round, the first moment the round's winners are down to one player against 2 or
        -- more. That player gets a 1v<n> clutch even if they die before the round ends (a planted spike still going off),
        -- the same rounds Riot's own Clutch banner marks. 1v1s don't count. A revived player dying again is skipped.
        cl := '{}'::jsonb;
        if nas4 then
          for rd in select x from jsonb_array_elements(md -> 'rounds') x loop
            w := rd ->> 'winning_team';
            continue when w is null;
            select count(*) filter (where p ->> 'team_id' = w), count(*) filter (where p ->> 'team_id' <> w) into aw, ao
              from jsonb_array_elements(md -> 'players') p;
            dead := '{}'; cl_u := null;
            for kx in select x from jsonb_array_elements(md -> 'kills') x where (x ->> 'round')::int = (rd ->> 'id')::int
                      order by (x ->> 'time_in_round_in_ms')::int loop
              continue when (kx -> 'victim' ->> 'puuid') = any (dead);
              dead := dead || (kx -> 'victim' ->> 'puuid');
              if kx -> 'victim' ->> 'team' = w then aw := aw - 1; else ao := ao - 1; end if;
              exit when aw <= 0;
              if aw = 1 and ao >= 2 then
                select p ->> 'puuid' into cl_u from jsonb_array_elements(md -> 'players') p
                  where p ->> 'team_id' = w and not ((p ->> 'puuid') = any (dead)) limit 1;
                cvs := least(ao, 5);
                exit;
              end if;
            end loop;
            if cl_u is not null then
              if cl -> cl_u is null then cl := cl || jsonb_build_object(cl_u, '[0, 0, 0, 0]'::jsonb); end if;   -- [1v2, 1v3, 1v4, 1v5]
              cl := jsonb_set(cl, array[cl_u, (cvs - 2)::text],
                              to_jsonb(coalesce((cl -> cl_u ->> (cvs - 2))::int, 0) + 1), true);
            end if;
          end loop;
        end if;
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
          insert into public.multikills_riot (series, match_id, map, puuid, riot_name, player, kills, k4, k5, c2, c3, c4, c5)
          select skey, mid, mp ->> 'map', hp ->> 'puuid', (hp ->> 'name') || '#' || (hp ->> 'tag'), pid, (hp -> 'stats' ->> 'kills')::int,
                 count(*) filter (where n = 4), count(*) filter (where n >= 5),
                 coalesce((cl -> (hp ->> 'puuid') ->> 0)::int, 0), coalesce((cl -> (hp ->> 'puuid') ->> 1)::int, 0),
                 coalesce((cl -> (hp ->> 'puuid') ->> 2)::int, 0), coalesce((cl -> (hp ->> 'puuid') ->> 3)::int, 0)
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
      -- 4Ks/5Ks typed in by staff are never replaced
      if not staff_k then
        delete from public.multikills where series = skey and source = 'riot';
        insert into public.multikills (series, player, k4, k5, source, updated_at)
          select skey, player, sum(k4), sum(k5), 'riot', now() from public.multikills_riot
          where series = skey and player is not null group by player having sum(k4) + sum(k5) > 0;
      end if;
      if nas4 then
        delete from public.clutches where series = skey;
        insert into public.clutches (series, player, c2, c3, c4, c5, updated_at)
          select skey, player, sum(c2), sum(c3), sum(c4), sum(c5), now() from public.multikills_riot
          where series = skey and player is not null group by player having sum(c2 + c3 + c4 + c5) > 0;
      end if;
      insert into public.multikills_sync (series, status, maps, found, tries, message, clutch_done, fetched_at)
        values (skey, case when staff_k then 'staff' when found = nmaps then 'done' else 'partial' end, nmaps, found, tries,
                case when staff_k then 'typed in by staff; clutches from ' || found || ' of ' || nmaps || ' maps'
                     else found || ' of ' || nmaps || ' maps found' end,
                nas4 and found = nmaps, now())
        on conflict (series) do update set status = excluded.status, maps = excluded.maps, found = excluded.found,
          tries = excluded.tries, message = excluded.message, clutch_done = excluded.clutch_done, fetched_at = now();
      out := out || skey || ': ' || found || '/' || nmaps || ' maps; ';
    exception when others then
      insert into public.multikills_sync (series, status, tries, message, fetched_at) values (skey, 'failed', tries, sqlerrm, now())
        on conflict (series) do update set status = 'failed', tries = excluded.tries, message = excluded.message, fetched_at = now();
      out := out || skey || ': failed (' || sqlerrm || '); ';
    end;
  end loop;
  return coalesce(nullif(out, ''), 'nothing to do');
end $$;

revoke all on function public.fb_multi_fetch(int, text) from public, anon, authenticated;
