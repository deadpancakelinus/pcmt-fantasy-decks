-- MVP VS Ultimate and points (Dec 2026). Run after trumps-rooms.sql and trumps-second.sql. Safe to run again.
--
-- Modes: a room's state can carry mode ('ultimate' or 'greed'; none = Classic) and stats (the Ultimate stats the host
-- picked). The host sets them with trumps_settings before the deal; Back to room and leaving keep them.
-- GREED ends after 10 rounds per player with the best average card winning, not the most cards, so for a GREED game the
-- move that ends it records the winner and second the game worked out (over.winner, over.second).
-- Points: a win is 2 points and a clear second in a game of 3 or 4 is 1 (a 1v1's second gets nothing). Every game
-- already recorded counts the same way, so nobody's standing changes: what was 1 win is 2 points, a half win is 1.
-- trumps_wins, trumps_ladder and fb_users keep their column names (wins, mvp_wins) but now hold points; tiers.js makes
-- every 6 points a tier.

alter table public.trumps_results add column if not exists mode text;

-- The host's settings before the deal: packs, rounds, mode and the Ultimate stats (at least 3).
drop function if exists public.trumps_settings(text, int, text, int);
create or replace function public.trumps_settings(p_code text, p_version int, p_region text, p_limit int,
  p_mode text default null, p_stats text[] default null) returns int
language plpgsql security definer set search_path = public as $$
declare r public.trumps_rooms; extra jsonb;
begin
  if not public.trumps_can_play() then raise exception 'Log in with Discord to play online.'; end if;
  select * into r from public.trumps_rooms where code = upper(trim(p_code)) for update;
  if not found then raise exception 'No room with that code.'; end if;
  if r.players[1] is distinct from auth.uid() then raise exception 'Only the host can change the room.'; end if;
  if r.started then raise exception 'The game has already started.'; end if;
  if r.version <> p_version then raise exception 'The room changed just now. Try again.'; end if;
  if p_region !~ '^(na|emea)(s[0-9]{1,2})?(\+(na|emea)s[0-9]{1,2}){0,15}$' then raise exception 'Unknown deck.'; end if;
  if p_limit is null or p_limit < 1 or p_limit > 999 then raise exception 'Rounds go from 1 to 999.'; end if;
  if p_mode is not null and p_mode not in ('classic', 'ultimate', 'greed') then raise exception 'Unknown mode.'; end if;
  if p_stats is not null and (cardinality(p_stats) < 3 or cardinality(p_stats) > 10 or exists (select 1 from unnest(p_stats) k
      where k not in ('acs', 'kast', 'hs', 'deaths', 'toxic', 'angus', 'maps', 'splot', 'assists', 'stamina'))) then
    raise exception 'Pick at least 3 of the Ultimate stats.';
  end if;
  extra := case when p_mode is null then '{}'::jsonb
                when p_mode = 'classic' then '{}'::jsonb
                else jsonb_build_object('mode', p_mode, 'stats', to_jsonb(coalesce(p_stats, array['acs','kast','hs','deaths','toxic','angus','maps','splot','assists','stamina']))) end;
  update public.trumps_rooms
     set region = p_region,
         state = (case when p_mode is null then coalesce(state, '{}'::jsonb) else coalesce(state, '{}'::jsonb) - 'mode' - 'stats' end)
                 || jsonb_build_object('region', p_region, 'limit', p_limit, 'lobby', true) || extra,
         version = version + 1, updated_at = now()
   where code = r.code
  returning version into r.version;
  return r.version;
end $$;

-- Back to room and leaving after a game keep the room's mode and stats.
create or replace function public.trumps_reset(p_code text) returns public.trumps_rooms
language plpgsql security definer set search_path = public as $$
declare r public.trumps_rooms;
begin
  if not public.trumps_can_play() then raise exception 'Log in with Discord to play online.'; end if;
  select * into r from public.trumps_rooms where code = upper(trim(p_code)) for update;
  if not found then raise exception 'That room has closed.'; end if;
  if not (auth.uid() = any (r.players)) then raise exception 'You are not in that room.'; end if;
  if r.started and jsonb_typeof(r.state -> 'over') = 'object' then
    update public.trumps_rooms
       set started = false,
           state = jsonb_build_object('region', r.region, 'limit', coalesce((r.state ->> 'limit')::int, 60), 'lobby', true)
                   || jsonb_strip_nulls(jsonb_build_object('mode', r.state -> 'mode', 'stats', r.state -> 'stats')),
           version = version + 1, updated_at = now()
     where code = r.code
    returning * into r;
  end if;
  return r;
end $$;

create or replace function public.trumps_leave(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r public.trumps_rooms; i int;
begin
  select * into r from public.trumps_rooms where code = upper(trim(p_code)) for update;
  if not found or not (auth.uid() = any (r.players)) then return; end if;
  if r.started and jsonb_typeof(r.state -> 'over') is distinct from 'object' then return; end if;
  if cardinality(r.players) <= 1 then delete from public.trumps_rooms where code = r.code; return; end if;
  i := array_position(r.players, auth.uid());
  update public.trumps_rooms
     set players = players[1:i - 1] || players[i + 1:], names = names[1:i - 1] || names[i + 1:],
         backs = backs - auth.uid()::text,
         started = false,
         state = case when started then jsonb_build_object('region', region, 'limit', coalesce((state ->> 'limit')::int, 60), 'lobby', true)
                   || jsonb_strip_nulls(jsonb_build_object('mode', state -> 'mode', 'stats', state -> 'stats')) else state end,
         version = version + 1, updated_at = now()
   where code = r.code
  returning * into r;
  update public.trumps_rooms set host = r.players[1], host_name = r.names[1], guest = r.players[2], guest_name = r.names[2]
   where code = r.code;
end $$;

-- The move that ends a game records the winner and, with 3 or 4 players, a clear second, and the mode.
-- Most cards (Classic and Ultimate, and any game won by holding every card): worked out here from the hands.
-- GREED at its round limit: the best average card, which the game worked out (over.winner and over.second).
create or replace function public.trumps_move(p_code text, p_version int, p_state jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare v int; r public.trumps_rooms; w int; n int; wc int; second int := -1; runner int; ties int := 0; k int; c int; sec uuid; g int;
  mode text := nullif(p_state ->> 'mode', '');
begin
  if not public.trumps_can_play() then raise exception 'Log in with Discord to play online.'; end if;
  update public.trumps_rooms
     set state = p_state, version = version + 1, updated_at = now()
   where code = upper(trim(p_code)) and version = p_version and started
     and auth.uid() = any (players)
  returning * into r;
  if r.code is null then raise exception 'The game moved on. Refreshing.'; end if;
  v := r.version;
  n := cardinality(r.players);
  if jsonb_typeof(p_state -> 'over') = 'object' and n >= 2 and jsonb_array_length(coalesce(p_state -> 'hands', '[]'::jsonb)) = n
     and (select count(distinct x) from unnest(r.players) x) = n then
    w := (p_state -> 'over' ->> 'winner')::int;
    if w >= 0 and w < n and jsonb_array_length(p_state -> 'hands' -> w) > 0 then
      if mode = 'greed' and p_state -> 'over' ->> 'reason' = 'greed' then
        g := coalesce((p_state -> 'over' ->> 'second')::int, -1);
        sec := case when n >= 3 and g >= 0 and g < n and g <> w and jsonb_array_length(p_state -> 'hands' -> g) > 0 then r.players[g + 1] end;
        runner := case when sec is not null then g else (case when w = 0 then 1 else 0 end) end;
        insert into public.trumps_results (code, seed, winner, loser, deck, rounds, players, second, mode)
        values (r.code, coalesce((p_state ->> 'seed')::bigint, 0), r.players[w + 1], r.players[runner + 1],
                r.region, coalesce((p_state ->> 'round')::int - 1, 0), r.players, sec, mode)
        on conflict (code, seed) do nothing;
      else
        wc := jsonb_array_length(p_state -> 'hands' -> w);
        for k in 0 .. n - 1 loop
          c := jsonb_array_length(p_state -> 'hands' -> k);
          if k <> w then
            if c >= wc then wc := -1; end if;
            if c > second then second := c; runner := k; ties := 1; elsif c = second then ties := ties + 1; end if;
          end if;
        end loop;
        if wc >= 0 then
          sec := case when n >= 3 and ties = 1 then r.players[runner + 1] end;
          insert into public.trumps_results (code, seed, winner, loser, deck, rounds, players, second, mode)
          values (r.code, coalesce((p_state ->> 'seed')::bigint, 0), r.players[w + 1], r.players[runner + 1],
                  r.region, coalesce((p_state ->> 'round')::int - 1, 0), r.players, sec, mode)
          on conflict (code, seed) do nothing;
        end if;
      end if;
    end if;
  end if;
  return v;
end $$;

-- Points: 2 for a win, 1 for a clear second.
drop function if exists public.trumps_wins(uuid[]);
create function public.trumps_wins(p_ids uuid[]) returns table (user_id uuid, wins numeric)
language sql stable security definer set search_path = public as $$
  select u, (select 2 * count(*) filter (where winner = u) + count(*) filter (where second = u)
               from public.trumps_results where winner = u or second = u)::numeric
  from unnest(p_ids) u;
$$;

drop function if exists public.trumps_ladder();
create function public.trumps_ladder() returns table (user_id uuid, name text, avatar_url text, picture_at timestamptz, wins numeric, games int)
language sql stable security definer set search_path = public as $$
  with g as (select unnest(r.players) as u, r.winner, r.second from public.trumps_results r)
  select g.u, coalesce(nullif(p.username, ''), p.name, 'Manager'), p.avatar_url, p.picture_at,
         (2 * count(*) filter (where g.u = g.winner) + count(*) filter (where g.u = g.second))::numeric, count(*)::int
  from g left join public.profiles p on p.id = g.u
  group by g.u, p.username, p.name, p.avatar_url, p.picture_at;
$$;
grant execute on function public.trumps_wins(uuid[]) to anon, authenticated;
grant execute on function public.trumps_ladder() to anon, authenticated;

drop function if exists public.fb_users();
create function public.fb_users()
returns table (
  id uuid, name text, username text, avatar_url text, picture_at timestamptz,
  joined timestamptz, last_seen timestamptz,
  deck_saves integer, last_save timestamptz, latest_deck text, latest_region text,
  pickem_picks integer, mvp_wins numeric, mvp_games integer, staff boolean
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_freshbatch() then raise exception 'staff only'; end if;
  return query
    select u.id, coalesce(p.name, ''), p.username, p.avatar_url, p.picture_at,
           u.created_at, u.last_sign_in_at,
           coalesce(d.n, 0)::integer, d.last_at, d.last_name, d.last_region,
           coalesce(k.n, 0)::integer, coalesce(m.wins, 0)::numeric, coalesce(m.games, 0)::integer,
           exists (select 1 from public.freshbatch_staff s where s.user_id = u.id)
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join lateral (
      select count(*) as n, max(h.created_at) as last_at,
             (array_agg(h.name order by h.created_at desc, h.id desc))[1] as last_name,
             (array_agg(h.region order by h.created_at desc, h.id desc))[1] as last_region
      from public.deck_history h where h.user_id = u.id
    ) d on true
    left join lateral (select count(*) as n from public.pickem_picks x where x.user_id = u.id) k on true
    left join lateral (select 2 * count(*) filter (where r.winner = u.id) + count(*) filter (where r.second = u.id) as wins, count(*) as games
                       from public.trumps_results r where u.id = any (r.players)) m on true
    order by u.created_at desc;
end;
$$;
revoke all on function public.fb_users() from public, anon;
grant execute on function public.fb_users() to authenticated;

revoke all on function public.trumps_settings(text, int, text, int, text, text[]) from public, anon;
grant execute on function public.trumps_settings(text, int, text, int, text, text[]) to authenticated;
