-- MVP VS rooms that stay together (Nov 28 2026). Run after trumps-4p.sql. Safe to run again.
--
-- * Before the deal the host can change the room's card packs and its rounds (trumps_settings).
-- * After a game, "Back to room" puts the room back to before the deal with the same players (trumps_reset), so the
--   host can deal again; nobody has to make a new room.
-- * Leaving before the deal or after a game gives the seat up. If the host leaves, the next player becomes the host;
--   the last player leaving closes the room. (During a game leaving still does nothing: the game carries on.)
-- * Card backs: every player's card back is the deck they use on The Deck (trumps_back keeps it per player).
-- * Only rooms still in use count toward the 5 open rooms: making a room first removes your own finished games and
--   rooms only you are in that never started (left behind when the page was closed).

alter table public.trumps_rooms add column if not exists backs jsonb not null default '{}'::jsonb;

-- Making a room: your own rooms that are done with go first, so only rooms still in use count toward the 5.
create or replace function public.trumps_create(p_region text, p_state jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare c text; n int := 0; nm text;
begin
  if not public.trumps_can_play() then raise exception 'Log in with Discord to play online.'; end if;
  if p_region !~ '^(na|emea)(s[0-9]{1,2})?(\+(na|emea)s[0-9]{1,2}){0,15}$' then raise exception 'Unknown deck.'; end if;
  -- Tidy up: rooms untouched for a day are removed, and so are this player's own finished or empty rooms.
  delete from public.trumps_rooms where updated_at < now() - interval '1 day';
  delete from public.trumps_rooms
   where host = auth.uid()
     and ((started and jsonb_typeof(state -> 'over') = 'object') or (not started and cardinality(players) <= 1));
  if (select count(*) from public.trumps_rooms where host = auth.uid()) >= 5 then
    raise exception 'You already have 5 open rooms. Finish one first.';
  end if;
  loop
    c := (select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
            from generate_series(1, 5));
    exit when length(c) = 5 and not exists (select 1 from public.trumps_rooms where code = c);
    n := n + 1; if n > 20 then raise exception 'Could not make a room code, try again.'; end if;
  end loop;
  nm := coalesce((select coalesce(nullif(username, ''), name) from public.profiles where id = auth.uid()), 'Player 1');
  insert into public.trumps_rooms (code, region, host, host_name, state, players, names)
  values (c, p_region, auth.uid(), nm, p_state, array[auth.uid()], array[nm]);
  return c;
end $$;


-- The host changes the packs and/or the rounds before the deal. Returns the room's new version.
create or replace function public.trumps_settings(p_code text, p_version int, p_region text, p_limit int) returns int
language plpgsql security definer set search_path = public as $$
declare r public.trumps_rooms;
begin
  if not public.trumps_can_play() then raise exception 'Log in with Discord to play online.'; end if;
  select * into r from public.trumps_rooms where code = upper(trim(p_code)) for update;
  if not found then raise exception 'No room with that code.'; end if;
  if r.players[1] is distinct from auth.uid() then raise exception 'Only the host can change the room.'; end if;
  if r.started then raise exception 'The game has already started.'; end if;
  if r.version <> p_version then raise exception 'The room changed just now. Try again.'; end if;
  if p_region !~ '^(na|emea)(s[0-9]{1,2})?(\+(na|emea)s[0-9]{1,2}){0,15}$' then raise exception 'Unknown deck.'; end if;
  if p_limit is null or p_limit < 1 or p_limit > 999 then raise exception 'Rounds go from 1 to 999.'; end if;
  update public.trumps_rooms
     set region = p_region,
         state = coalesce(state, '{}'::jsonb) || jsonb_build_object('region', p_region, 'limit', p_limit, 'lobby', true),
         version = version + 1, updated_at = now()
   where code = r.code
  returning version into r.version;
  return r.version;
end $$;

-- Back to the room after a game: anyone in the room can do it once the game is over. Returns the room.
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
           state = jsonb_build_object('region', r.region, 'limit', coalesce((r.state ->> 'limit')::int, 60), 'lobby', true),
           version = version + 1, updated_at = now()
     where code = r.code
    returning * into r;
  end if;
  return r;   -- already back (someone else went first) or a new game already dealt: the room as it is
end $$;

-- Leaving: before the deal or after a game the seat is given up (the next player becomes the host if the host leaves;
-- the room closes when nobody is left). During a game it does nothing.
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
         -- after a game the room goes back to before the deal, so the players left can deal again
         started = false,
         state = case when started then jsonb_build_object('region', region, 'limit', coalesce((state ->> 'limit')::int, 60), 'lobby', true) else state end,
         version = version + 1, updated_at = now()
   where code = r.code
  returning * into r;
  update public.trumps_rooms set host = r.players[1], host_name = r.names[1], guest = r.players[2], guest_name = r.names[2]
   where code = r.code;
end $$;

-- A player's card back (a deck code from Customization, e.g. BLUE, S4-FNC). The room's version only moves before the
-- deal, so setting it never gets in the way of a move.
create or replace function public.trumps_back(p_code text, p_back text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_back is null or p_back !~ '^[A-Za-z0-9-]{1,24}$' then return; end if;
  update public.trumps_rooms
     set backs = backs || jsonb_build_object(auth.uid()::text, p_back),
         version = case when started then version else version + 1 end
   where code = upper(trim(p_code)) and auth.uid() = any (players)
     and backs ->> auth.uid()::text is distinct from p_back;
end $$;

revoke all on function public.trumps_settings(text, int, text, int), public.trumps_reset(text), public.trumps_leave(text),
  public.trumps_back(text, text) from public, anon;
grant execute on function public.trumps_settings(text, int, text, int), public.trumps_reset(text), public.trumps_leave(text),
  public.trumps_back(text, text) to authenticated;
