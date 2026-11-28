-- MVP VS: second place gets half a win in 3 and 4 player games (Nov 28 2026). Run after trumps-4p.sql and
-- users-page.sql. Safe to run again.
--
-- The game's winner still gets 1. In a game of 3 or 4, the player with the second most cards gets 0.5, but only if
-- nobody else has as many (a tie for second gets nothing). A 1v1 is as before: second gets nothing. Tiers, the MVP VS
-- leaderboard, the tier logos on the other leaderboards and the backend's Users page all count the halves.
-- Games before this ran have no second place recorded.

alter table public.trumps_results add column if not exists second uuid references auth.users (id) on delete set null;

-- The move that ends a game records the winner and, with 3 or 4 players, a clear second.
create or replace function public.trumps_move(p_code text, p_version int, p_state jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare v int; r public.trumps_rooms; w int; n int; wc int; second int := -1; runner int; ties int := 0; k int; c int; sec uuid;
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
  if jsonb_typeof(p_state -> 'over') = 'object' and n >= 2 and jsonb_array_length(coalesce(p_state -> 'hands', '[]'::jsonb)) = n then
    w := (p_state -> 'over' ->> 'winner')::int;
    if w >= 0 and w < n then
      wc := jsonb_array_length(p_state -> 'hands' -> w);
      for k in 0 .. n - 1 loop
        c := jsonb_array_length(p_state -> 'hands' -> k);
        if k <> w then
          if c >= wc then wc := -1; end if;          -- someone else holds as many cards: no win
          if c > second then second := c; runner := k; ties := 1; elsif c = second then ties := ties + 1; end if;
        end if;
      end loop;
      if wc >= 0 and (select count(distinct x) from unnest(r.players) x) = n then
        sec := case when n >= 3 and ties = 1 then r.players[runner + 1] end;   -- a clear second, in games of 3 or 4
        insert into public.trumps_results (code, seed, winner, loser, deck, rounds, players, second)
        values (r.code, coalesce((p_state ->> 'seed')::bigint, 0), r.players[w + 1], r.players[runner + 1],
                r.region, coalesce((p_state ->> 'round')::int - 1, 0), r.players, sec)
        on conflict (code, seed) do nothing;
      end if;
    end if;
  end if;
  return v;
end $$;

-- Wins can now be halves (numeric).
drop function if exists public.trumps_wins(uuid[]);
create function public.trumps_wins(p_ids uuid[]) returns table (user_id uuid, wins numeric)
language sql stable security definer set search_path = public as $$
  select u, (select count(*) filter (where winner = u) + 0.5 * count(*) filter (where second = u)
               from public.trumps_results where winner = u or second = u)::numeric
  from unnest(p_ids) u;
$$;

drop function if exists public.trumps_ladder();
create function public.trumps_ladder() returns table (user_id uuid, name text, avatar_url text, picture_at timestamptz, wins numeric, games int)
language sql stable security definer set search_path = public as $$
  with g as (select unnest(r.players) as u, r.winner, r.second from public.trumps_results r)
  select g.u, coalesce(nullif(p.username, ''), p.name, 'Manager'), p.avatar_url, p.picture_at,
         (count(*) filter (where g.u = g.winner) + 0.5 * count(*) filter (where g.u = g.second))::numeric, count(*)::int
  from g left join public.profiles p on p.id = g.u
  group by g.u, p.username, p.name, p.avatar_url, p.picture_at;
$$;
grant execute on function public.trumps_wins(uuid[]) to anon, authenticated;
grant execute on function public.trumps_ladder() to anon, authenticated;

-- The backend's Users page: MVP VS wins as numeric too.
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
    left join lateral (select count(*) filter (where r.winner = u.id) + 0.5 * count(*) filter (where r.second = u.id) as wins, count(*) as games
                       from public.trumps_results r where u.id = any (r.players)) m on true
    order by u.created_at desc;
end;
$$;
revoke all on function public.fb_users() from public, anon;
grant execute on function public.fb_users() to authenticated;
