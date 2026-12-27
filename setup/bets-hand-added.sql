-- Bets on games added on the backend's Schedule tab, before PCMT.gg has them. Run once after bets.sql (which has the
-- same functions). Safe to run again.

-- A scheduled game's series id: its PCMT.gg page or, for a game added on the backend's Schedule tab, its number there
-- with its teams and best-of. Null: no bets on it.
create or replace function public.bet_series_id(m jsonb) returns text
language sql immutable as $$
  select case when coalesce(m ->> 'url', '') <> '' then m ->> 'url'
              when coalesce(m ->> 'extra', '') <> '' then 'hand:' || (m ->> 'extra') || ':' || (m ->> 'a') || '-' || (m ->> 'b') || ':' || coalesce(m ->> 'bo', '3') end
$$;

-- Lists, updates and settles series from the site's data.js and players.js.
create or replace function public.bets_sync() returns text
language plpgsql security definer set search_path = public, extensions as $$
declare st int; js text; pjs text; matches jsonb; results jsonb; rosters jsonb; m jsonb; r jsonb; s public.bet_series; added int := 0; settled int := 0; voided int := 0; sid text;
begin
  select status, content into st, js from extensions.http_get('https://fantasy.pcmt.gg/data.js?v=' || extract(epoch from now())::bigint::text);
  if st <> 200 then raise exception 'data.js not reachable (%)', st; end if;
  select status, content into st, pjs from extensions.http_get('https://fantasy.pcmt.gg/players.js?v=' || extract(epoch from now())::bigint::text);
  if st <> 200 then raise exception 'players.js not reachable (%)', st; end if;
  matches := public.vp_extract(js, 'PCMT_MATCHES'); results := public.vp_extract(js, 'PCMT_RESULTS'); rosters := public.bet_rosters(pjs);
  -- PCMT.gg posted a game staff had added by hand: its series, with its bets, moves to the PCMT.gg page's id
  for m in select x from jsonb_array_elements(matches) x where coalesce(x ->> 'url', '') <> '' and coalesce(x ->> 'extra', '') <> '' loop
    select * into s from public.bet_series where status = 'open' and id like 'hand:' || (m ->> 'extra') || ':%' and a = m ->> 'a' and b = m ->> 'b' limit 1;
    if not found or exists (select 1 from public.bet_series where id = m ->> 'url') then continue; end if;
    insert into public.bet_series (id, region, a, b, bo, start, rosters, status)
      values (m ->> 'url', s.region, s.a, s.b, coalesce((m ->> 'bo')::int, s.bo), (m ->> 'start')::timestamptz, s.rosters, 'open');
    update public.bets set series = m ->> 'url' where series = s.id;
    delete from public.bet_series where id = s.id;
  end loop;
  for m in select x from jsonb_array_elements(matches) x
           where (x ->> 'start')::timestamptz between now() and now() + interval '14 days' and public.bet_series_id(x) is not null loop
    insert into public.bet_series (id, region, a, b, bo, start, rosters)
      values (public.bet_series_id(m), upper(coalesce(m ->> 'region', 'NA')), m ->> 'a', m ->> 'b', coalesce((m ->> 'bo')::int, 3), (m ->> 'start')::timestamptz,
              jsonb_build_object(m ->> 'a', coalesce(rosters -> (m ->> 'a'), '[]'), m ->> 'b', coalesce(rosters -> (m ->> 'b'), '[]')))
      on conflict (id) do update set start = excluded.start, bo = excluded.bo, rosters = excluded.rosters
        where bet_series.status = 'open' and bet_series.start > now();
    if found then added := added + 1; end if;
  end loop;
  -- a hand-added game that was removed, or given other teams or another best-of: everyone gets their stake back
  for s in select * from public.bet_series b where status = 'open' and id like 'hand:%'
           and not exists (select 1 from jsonb_array_elements(matches) x where public.bet_series_id(x) = b.id) loop
    perform public.bet_void(s.id); voided := voided + 1;
  end loop;
  for s in select * from public.bet_series where status = 'open' and start <= now() loop
    select x into r from jsonb_array_elements(results) x where x ->> 'url' = s.id limit 1;
    if r is not null then perform public.bet_settle(s.id, r); settled := settled + 1;
    elsif s.start < now() - interval '4 days' then perform public.bet_void(s.id); voided := voided + 1; end if;
  end loop;
  return format('bets: %s listed or updated, %s settled, %s refunded', added, settled, voided);
end $$;

revoke all on function public.bets_sync() from public, anon, authenticated;
