-- Pick'ems tab on the backend: staff change someone's picks.
-- Run once in the Supabase SQL editor. Safe to run again.
--
-- fb_pickem_user(user, event): every series in that bracket and that user's pick for each.
-- fb_pickem_set(user, event, series, winner): sets their pick (null clears it). Works after the bracket or the
--   series has locked, so a wrong or missing pick can be fixed; points come from the picks, so standings follow.
-- Every change is kept in pickem_edits.

create table if not exists public.pickem_edits (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  event text not null,
  series int not null,
  old_winner text,
  new_winner text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
alter table public.pickem_edits enable row level security;
drop policy if exists "staff read pickem edits" on public.pickem_edits;
create policy "staff read pickem edits" on public.pickem_edits for select using (public.is_freshbatch());

create or replace function public.fb_pickem_user(p_user uuid, p_event text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare st jsonb;
begin
  if not public.is_freshbatch() then raise exception 'Staff only.'; end if;
  select data into st from public.pickem_state where event = p_event;
  if st is null then raise exception 'That bracket hasn''t loaded on the server yet.'; end if;
  return jsonb_build_object(
    'series', public.pickem_resolve(st),
    'teams', (select jsonb_agg(distinct value) from jsonb_each_text(st -> 'seeds')),
    'picks', coalesce((select jsonb_object_agg(series::text, winner) from public.pickem_picks where user_id = p_user and event = p_event), '{}'::jsonb));
end $$;

create or replace function public.fb_pickem_set(p_user uuid, p_event text, p_series int, p_winner text) returns boolean
language plpgsql security definer set search_path = public as $$
declare st jsonb; s jsonb; old text;
begin
  if not public.is_freshbatch() then raise exception 'Staff only.'; end if;
  if not exists (select 1 from public.profiles where id = p_user) then raise exception 'That user doesn''t exist.'; end if;
  select data into st from public.pickem_state where event = p_event;
  if st is null then raise exception 'That bracket hasn''t loaded on the server yet.'; end if;
  select x into s from jsonb_array_elements(public.pickem_resolve(st)) x where (x ->> 'n')::int = p_series;
  if s is null then raise exception 'That series isn''t in the bracket.'; end if;
  p_winner := nullif(trim(coalesce(p_winner, '')), '');
  if p_winner is not null then
    if not exists (select 1 from jsonb_each_text(st -> 'seeds') where value = p_winner) then raise exception 'That team isn''t in this bracket.'; end if;
    if s ->> 'a' is not null and s ->> 'b' is not null and p_winner not in (s ->> 'a', s ->> 'b') then
      raise exception 'That team isn''t playing in this series.';
    end if;
  end if;
  select winner into old from public.pickem_picks where user_id = p_user and event = p_event and series = p_series;
  if old is not distinct from p_winner then return false; end if;
  if p_winner is null then
    delete from public.pickem_picks where user_id = p_user and event = p_event and series = p_series;
  else
    insert into public.pickem_picks (user_id, event, series, winner, win_maps, lose_maps, updated_at)
      values (p_user, p_event, p_series, p_winner, null, null, now())
      on conflict (user_id, event, series) do update set winner = excluded.winner, win_maps = null, lose_maps = null, updated_at = now();
  end if;
  insert into public.pickem_edits (user_id, event, series, old_winner, new_winner) values (p_user, p_event, p_series, old, p_winner);
  return true;
end $$;

revoke all on function public.fb_pickem_user(uuid, text), public.fb_pickem_set(uuid, text, int, text) from public, anon;
grant execute on function public.fb_pickem_user(uuid, text), public.fb_pickem_set(uuid, text, int, text) to authenticated;
