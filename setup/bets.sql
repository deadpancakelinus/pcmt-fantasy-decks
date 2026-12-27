-- Bets: pool betting on PCMT series with Chips (play money, no cash value).
-- Run once in the Supabase SQL editor (after vp-setup.sql). Safe to run again.
--
-- Every scheduled series (data.js PCMT_MATCHES, the next 14 days) gets these markets:
--   score        the series score, e.g. 'FNC 2-1' (Bo3: four picks; Bo5: six; Bo1: two)
--   map1..mapN   who wins that map (a team code)
--   mvp<N>:<team> that team's MVP on map N: the player with the most kills (a player id; a tie counts for everyone tied)
-- Each market is its own pool. When the series is over (data.js PCMT_RESULTS) the whole pool is shared by everyone who
-- picked right, in proportion to their stake (rounded down). Nobody right: the house keeps the pool. A map that wasn't
-- played, or a series that never happens (no result 4 days after its start), is refunded.
-- Bets open when a series is listed and lock 10 minutes before it starts. A bet can be changed or taken back until then.
-- Chips: 1,000 to start, +250 every Monday (Eastern, the first time you open the page that week). Stakes 10 to 500.
-- bets_sync() runs every hour (pg_cron 'pcmt-bets'): lists new series, updates rosters and start times, settles.

create table if not exists public.chips_wallets (
  user_id uuid primary key,
  balance int not null default 1000 check (balance >= 0),
  topped date,
  created_at timestamptz not null default now()
);
alter table public.chips_wallets add column if not exists win_seen_at timestamptz not null default now();
create table if not exists public.chips_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  delta int not null,
  reason text not null,
  ref text,
  created_at timestamptz not null default now()
);
create index if not exists chips_ledger_user on public.chips_ledger (user_id, id desc);
create table if not exists public.bet_series (
  id text primary key,             -- the PCMT.gg match page (hand:<id>... for a game added on the backend)
  region text not null,
  a text not null,
  b text not null,
  bo int not null default 3,
  start timestamptz not null,
  rosters jsonb not null default '{}',   -- { <team code>: [{ id, name, role }] }
  status text not null default 'open' check (status in ('open', 'settled', 'void')),
  result jsonb,
  settled_at timestamptz
);
create table if not exists public.bets (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  series text not null references public.bet_series (id) on delete cascade,
  market text not null,
  pick text not null,
  stake int not null check (stake between 10 and 500),
  status text not null default 'open' check (status in ('open', 'won', 'lost', 'refund')),
  payout int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, series, market)
);
create index if not exists bets_series on public.bets (series, market);
alter table public.chips_wallets enable row level security;
alter table public.chips_ledger enable row level security;
alter table public.bet_series enable row level security;
alter table public.bets enable row level security;
drop policy if exists "anyone reads bet series" on public.bet_series;
create policy "anyone reads bet series" on public.bet_series for select using (true);

-- The week a top-up belongs to: Monday (Eastern).
create or replace function public.chips_week(p_at timestamptz default now()) returns date
language sql stable as $$
  select (date_trunc('week', p_at at time zone 'America/New_York'))::date
$$;

-- The signed-in user's wallet, made on first use and topped up once a week. Returns the balance.
create or replace function public.chips_wallet(p_user uuid) returns int
language plpgsql security definer set search_path = public as $$
declare w public.chips_wallets; wk date := public.chips_week();
begin
  insert into public.chips_wallets (user_id, balance, topped) values (p_user, 1000, wk) on conflict do nothing;
  if found then insert into public.chips_ledger (user_id, delta, reason) values (p_user, 1000, 'start'); end if;
  select * into w from public.chips_wallets where user_id = p_user for update;
  if w.topped is null or w.topped < wk then
    update public.chips_wallets set balance = balance + 250, topped = wk where user_id = p_user returning * into w;
    insert into public.chips_ledger (user_id, delta, reason) values (p_user, 250, 'weekly');
  end if;
  return w.balance;
end $$;

-- The picks a market allows (null: not a market of this series).
create or replace function public.bet_picks(s public.bet_series, p_market text) returns text[]
language plpgsql stable set search_path = public as $$
declare need int := s.bo / 2 + 1; n int; t text; out text[] := '{}'; l int;
begin
  if p_market = 'score' then
    foreach t in array array[s.a, s.b] loop
      for l in 0 .. need - 1 loop out := out || (t || ' ' || need || '-' || l); end loop;
    end loop;
    return out;
  end if;
  if p_market ~ '^map[0-9]+$' then
    n := substr(p_market, 4)::int;
    if n between 1 and s.bo then return array[s.a, s.b]; end if;
    return null;
  end if;
  if p_market ~ '^mvp[0-9]+:' then
    n := substring(p_market from '^mvp([0-9]+):')::int; t := substring(p_market from ':(.*)$');
    if n between 1 and s.bo and t in (s.a, s.b) then
      return array(select x ->> 'id' from jsonb_array_elements(coalesce(s.rosters -> t, '[]')) x);
    end if;
  end if;
  return null;
end $$;

-- Place, change or take back a bet (p_stake null or 0 takes it back). Returns the new balance.
create or replace function public.place_bet(p_series text, p_market text, p_pick text, p_stake int) returns int
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); s public.bet_series; prev public.bets; bal int; ok text[];
begin
  if u is null then raise exception 'Log in with Discord to bet.'; end if;
  select * into s from public.bet_series where id = p_series;
  if not found then raise exception 'That series isn''t open for bets.'; end if;
  if s.status <> 'open' or now() >= s.start - interval '10 minutes' then raise exception 'Bets on this series are locked.'; end if;
  ok := public.bet_picks(s, p_market);
  if ok is null then raise exception 'That isn''t a bet on this series.'; end if;
  perform public.chips_wallet(u);
  select * into prev from public.bets where user_id = u and series = p_series and market = p_market for update;
  if coalesce(p_stake, 0) = 0 then
    if prev.id is not null then
      delete from public.bets where id = prev.id;
      update public.chips_wallets set balance = balance + prev.stake where user_id = u;
      insert into public.chips_ledger (user_id, delta, reason, ref) values (u, prev.stake, 'bet taken back', p_series || ' ' || p_market);
    end if;
    return (select balance from public.chips_wallets where user_id = u);
  end if;
  if not p_pick = any (ok) then raise exception 'That pick isn''t on this bet.'; end if;
  if p_stake < 10 or p_stake > 500 then raise exception 'Bets are 10 to 500 Chips.'; end if;
  select balance + coalesce(prev.stake, 0) into bal from public.chips_wallets where user_id = u for update;
  if bal < p_stake then raise exception 'You only have % Chips.', bal; end if;
  update public.chips_wallets set balance = bal - p_stake where user_id = u;
  if prev.id is null then
    insert into public.bets (user_id, series, market, pick, stake) values (u, p_series, p_market, p_pick, p_stake);
  else
    update public.bets set pick = p_pick, stake = p_stake, updated_at = now() where id = prev.id;
  end if;
  insert into public.chips_ledger (user_id, delta, reason, ref)
    values (u, coalesce(prev.stake, 0) - p_stake, case when prev.id is null then 'bet' else 'bet changed' end, p_series || ' ' || p_market);
  return bal - p_stake;
end $$;

-- Pays out one market: the winning picks (empty: void, everyone refunded; no correct bets: the house keeps it).
create or replace function public.bet_pay(p_series text, p_market text, p_winners text[]) returns void
language plpgsql security definer set search_path = public as $$
declare pool int; right_stake int; b public.bets; pay int;
begin
  select coalesce(sum(stake), 0) into pool from public.bets where series = p_series and market = p_market and status = 'open';
  if pool = 0 then return; end if;
  if p_winners is null or cardinality(p_winners) = 0 then
    for b in select * from public.bets where series = p_series and market = p_market and status = 'open' loop
      update public.bets set status = 'refund', payout = b.stake where id = b.id;
      update public.chips_wallets set balance = balance + b.stake where user_id = b.user_id;
      insert into public.chips_ledger (user_id, delta, reason, ref) values (b.user_id, b.stake, 'refund', p_series || ' ' || p_market);
    end loop;
    return;
  end if;
  select coalesce(sum(stake), 0) into right_stake from public.bets where series = p_series and market = p_market and status = 'open' and pick = any (p_winners);
  for b in select * from public.bets where series = p_series and market = p_market and status = 'open' loop
    if right_stake > 0 and b.pick = any (p_winners) then
      pay := floor(pool::numeric * b.stake / right_stake);
      update public.bets set status = 'won', payout = pay where id = b.id;
      update public.chips_wallets set balance = balance + pay where user_id = b.user_id;
      insert into public.chips_ledger (user_id, delta, reason, ref) values (b.user_id, pay, 'won', p_series || ' ' || p_market);
    else
      update public.bets set status = 'lost', payout = 0 where id = b.id;
    end if;
  end loop;
end $$;

-- Settles a series from its data.js result: { a, b, winner, maps: [{ a, b, k: { id: kills }, t: { code: [ids] } }] }.
create or replace function public.bet_settle(p_series text, r jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare s public.bet_series; m jsonb; i int := 0; wa int := 0; wb int := 0; mk text; w text; ids text[]; top int; t text;
begin
  select * into s from public.bet_series where id = p_series for update;
  if not found or s.status <> 'open' then return; end if;
  -- the result's a/b can be the other way round from the schedule: go by team codes
  for m in select x from jsonb_array_elements(coalesce(r -> 'maps', '[]')) x loop
    i := i + 1;
    w := case when (m ->> 'a')::int > (m ->> 'b')::int then r ->> 'a' else r ->> 'b' end;
    if w = s.a then wa := wa + 1; else wb := wb + 1; end if;
    perform public.bet_pay(p_series, 'map' || i, array[w]);
    foreach t in array array[s.a, s.b] loop
      -- the team's players on this map: the map's own list when it has one, else the roster
      ids := array(select jsonb_array_elements_text(coalesce(m -> 't' -> t, '[]')));
      if cardinality(ids) = 0 then
        ids := array(select x ->> 'id' from jsonb_array_elements(coalesce(s.rosters -> t, '[]')) x);
      end if;
      select max((v)::int) into top from jsonb_each_text(coalesce(m -> 'k', '{}')) e(k, v) where e.k = any (ids);
      perform public.bet_pay(p_series, 'mvp' || i || ':' || t,
        coalesce(array(select e.k from jsonb_each_text(coalesce(m -> 'k', '{}')) e(k, v) where e.k = any (ids) and (v)::int = top), '{}'));
    end loop;
  end loop;
  if i = 0 then   -- no map details: only the winner is known, so score and maps are refunded
    wa := 0; wb := 0;
  end if;
  if wa <> wb then
    perform public.bet_pay(p_series, 'score', array[case when wa > wb then s.a || ' ' || wa || '-' || wb else s.b || ' ' || wb || '-' || wa end]);
  end if;
  -- whatever is left (maps not played, a market with no answer) is refunded
  for mk in select distinct market from public.bets where series = p_series and status = 'open' loop
    perform public.bet_pay(p_series, mk, '{}');
  end loop;
  update public.bet_series set status = 'settled', result = r, settled_at = now() where id = p_series;
end $$;

-- Void a series: refund every bet.
create or replace function public.bet_void(p_series text) returns void
language plpgsql security definer set search_path = public as $$
declare mk text;
begin
  for mk in select distinct market from public.bets where series = p_series and status = 'open' loop
    perform public.bet_pay(p_series, mk, '{}');
  end loop;
  update public.bet_series set status = 'void', settled_at = now() where id = p_series and status = 'open';
end $$;

-- The current team rosters from players.js (+ the backend's player edits), keyed by team code.
create or replace function public.bet_rosters(p_players_js text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare players jsonb := public.vp_extract(p_players_js, 'PCMT_SITE_PLAYERS'); teams jsonb := public.vp_extract(p_players_js, 'PCMT_SITE_TEAMS'); out jsonb;
begin
  with active as (select t from jsonb_array_elements(teams) t where not coalesce((t ->> 'retired')::boolean, false)),
  ps as (
    select t ->> 'code' code, p ->> 'id' id, p ->> 'name' name, lower(coalesce(p ->> 'role', '')) role
    from jsonb_array_elements(players) p join active a on a.t ->> 'code' = p ->> 'team'
    where not exists (select 1 from jsonb_array_elements(teams) o where o ->> 'code' = a.t ->> 'code' and coalesce((o ->> 'retired')::boolean, false))
       or (p ->> 'id') ~ ('-' || lower(coalesce(a.t ->> 'season', '')) || '$')
    union
    select d.team, d.id, d.name, lower(coalesce(d.role, '')) from public.deck_players d
    where d.team is not null and d.name is not null and exists (select 1 from active a where a.t ->> 'code' = d.team)),
  one as (select distinct on (id) code, id, name, role from ps order by id)
  select coalesce(jsonb_object_agg(code, list), '{}') into out
  from (select code, jsonb_agg(jsonb_build_object('id', id, 'name', name, 'role', role) order by lower(name)) list from one group by code) x;
  return out;
end $$;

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

-- Everything the Bets page shows.
create or replace function public.bets_state() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); bal int;
begin
  if u is not null then bal := public.chips_wallet(u); end if;
  return jsonb_build_object(
    'signed_in', u is not null, 'balance', bal, 'min', 10, 'max', 500,
    -- the payout window: the most recent series paid out since the user last saw one (its teams and what they won on it)
    'win', (select jsonb_build_object('series', s.id, 'a', s.a, 'b', s.b, 'payout', sum(b.payout), 'at', s.settled_at)
            from public.bets b join public.bet_series s on s.id = b.series
            where b.user_id = u and b.status = 'won' and b.payout > 0
              and s.settled_at > (select win_seen_at from public.chips_wallets where user_id = u)
            group by s.id, s.a, s.b, s.settled_at order by s.settled_at desc limit 1),
    'series', coalesce((select jsonb_agg(jsonb_build_object(
        'id', s.id, 'region', s.region, 'a', s.a, 'b', s.b, 'bo', s.bo, 'start', s.start, 'status', s.status, 'rosters', s.rosters,
        'open', s.status = 'open' and now() < s.start - interval '10 minutes', 'lock_at', s.start - interval '10 minutes',
        'pools', coalesce((select jsonb_object_agg(market, jsonb_build_object('total', tot, 'picks', picks)) from (
            select market, sum(n) tot, jsonb_object_agg(pick, n) picks
            from (select market, pick, sum(stake) n from public.bets where series = s.id group by market, pick) q group by market) z), '{}'),
        'mine', coalesce((select jsonb_object_agg(market, jsonb_build_object('pick', pick, 'stake', stake, 'status', status, 'payout', payout))
                 from public.bets where series = s.id and user_id = u), '{}')
      ) order by s.start)
      from public.bet_series s
      where s.status = 'open' or s.settled_at > now() - interval '3 days'), '[]'),
    'history', coalesce((select jsonb_agg(h order by h ->> 'at' desc) from (
        select jsonb_build_object('series', b.series, 'a', s.a, 'b', s.b, 'start', s.start, 'market', b.market, 'pick', b.pick, 'stake', b.stake,
                                  'status', b.status, 'payout', b.payout, 'at', coalesce(s.settled_at, b.updated_at)) h
        from public.bets b join public.bet_series s on s.id = b.series where b.user_id = u and b.status <> 'open'
        order by coalesce(s.settled_at, b.updated_at) desc limit 40) hh), '[]'),
    -- the Bets leaderboard window: Chips held, top 50, and where you are
    'leaders', coalesce((select jsonb_agg(jsonb_build_object('rank', w.rk, 'name', coalesce(p.username, p.name, 'Manager'), 'avatar', p.avatar_url, 'balance', w.balance, 'me', w.user_id = u) order by w.rk)
        from (select user_id, balance, rank() over (order by balance desc) rk from public.chips_wallets order by balance desc limit 50) w left join public.profiles p on p.id = w.user_id), '[]'),
    'my_rank', (select rk from (select user_id, rank() over (order by balance desc) rk from public.chips_wallets) r where r.user_id = u),
    -- Most Chips: who won the most on the last series that paid out
    'last', (select jsonb_build_object('series', ls.id, 'a', ls.a, 'b', ls.b, 'at', ls.settled_at,
               'top', coalesce((select jsonb_agg(t order by (t ->> 'won')::int desc) from (
                  select jsonb_build_object('name', coalesce(p.username, p.name, 'Manager'), 'avatar', p.avatar_url, 'won', sum(b.payout) filter (where b.status = 'won'),
                                            'net', sum(b.payout) filter (where b.status in ('won', 'refund')) - sum(b.stake), 'me', b.user_id = u) t
                  from public.bets b left join public.profiles p on p.id = b.user_id
                  where b.series = ls.id group by b.user_id, p.username, p.name, p.avatar_url
                  having sum(b.payout) filter (where b.status = 'won') > 0
                  order by sum(b.payout) filter (where b.status = 'won') desc limit 10) x), '[]'))
             from public.bet_series ls
             where ls.status = 'settled' and exists (select 1 from public.bets b where b.series = ls.id and b.status = 'won' and b.payout > 0)
             order by ls.settled_at desc limit 1),
    -- the earnings tracker: your result on each series you bet on (oldest first, the last 40)
    'tracker', coalesce((select jsonb_agg(g order by g ->> 'at') from (
        select jsonb_build_object('series', s.id, 'a', s.a, 'b', s.b, 'at', s.settled_at, 'staked', sum(b.stake),
                                  'returned', sum(b.payout) filter (where b.status in ('won', 'refund')),
                                  'net', coalesce(sum(b.payout) filter (where b.status in ('won', 'refund')), 0) - sum(b.stake)) g
        from public.bets b join public.bet_series s on s.id = b.series
        where b.user_id = u and s.status in ('settled', 'void')
        group by s.id, s.a, s.b, s.settled_at order by s.settled_at desc limit 40) gg), '[]'));
end $$;

-- Bets sits under the brackets on the Pick'ems page and stays hidden until it's launched on the backend (Pages tab).
do $$ begin
  if to_regclass('public.site_pages') is not null then
    insert into public.site_pages (id, name, path, sort, launched) values ('bets', 'Bets', 'pickems.html', 5, false) on conflict (id) do nothing;
  end if;
end $$;

-- The payout window has been shown: older wins don't show again.
create or replace function public.bets_win_seen() returns void
language sql security definer set search_path = public as $$
  update public.chips_wallets set win_seen_at = now() where user_id = auth.uid()
$$;

revoke all on function public.chips_wallet(uuid), public.bet_pay(text, text, text[]), public.bet_settle(text, jsonb), public.bet_void(text),
  public.bet_rosters(text), public.bets_sync() from public, anon, authenticated;
revoke all on function public.place_bet(text, text, text, int), public.bets_win_seen() from public, anon;
grant execute on function public.place_bet(text, text, text, int) to authenticated;
grant execute on function public.bets_state() to anon, authenticated;
grant execute on function public.bets_win_seen() to authenticated;
-- [supabase-only]
select cron.schedule('pcmt-bets', '47 * * * *', 'select public.bets_sync()');
