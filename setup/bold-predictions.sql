-- Bold Predictions: before the Swiss stage gets going, each player says which 8 teams make playoffs; the other 8 go out.
-- Run once in the Supabase SQL editor (after pickems-setup.sql). Safe to run again: a close date already set is kept.
--
-- To move the close date:
--   update public.bold_events set closes_at = '2027-01-09 23:59 America/New_York' where event = 'na-s4';

create table if not exists public.bold_events (
  event text primary key,            -- the pickems.js id
  closes_at timestamptz not null
);
create table if not exists public.bold_predictions (
  user_id uuid not null references auth.users (id) on delete cascade,
  event text not null references public.bold_events (event) on delete cascade,
  qualify text[] not null,           -- the 8 teams that make playoffs
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, event)
);
-- Read and written only through the functions below.
alter table public.bold_events enable row level security;
alter table public.bold_predictions enable row level security;
insert into public.bold_events (event, closes_at) values ('na-s4', '2027-01-09 23:59 America/New_York') on conflict (event) do nothing;

-- When it closes, the server's clock (for the countdown) and your own prediction. Null: no predictions for this event.
create or replace function public.bold_state(p_event text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('closes_at', e.closes_at, 'now', now(),
    'qualify', (select to_jsonb(p.qualify) from public.bold_predictions p where p.event = e.event and p.user_id = auth.uid()))
  from public.bold_events e where e.event = p_event
$$;

-- Saves your prediction: exactly 8 of the event's 16 teams. Can be changed until it closes.
create or replace function public.save_bold(p_event text, p_qualify text[]) returns boolean
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); closes timestamptz; teams text[]; picked text[];
begin
  if u is null then raise exception 'Log in with Discord to make your predictions.'; end if;
  select closes_at into closes from public.bold_events where event = p_event;
  if closes is null then raise exception 'There are no Bold Predictions for this season.'; end if;
  if now() >= closes then raise exception 'Bold Predictions are closed.'; end if;
  select array_agg(distinct value) into teams from public.pickem_state, jsonb_each_text(data -> 'seeds') where event = p_event;
  if teams is null then raise exception 'The teams haven''t loaded on the server yet. Try again in an hour.'; end if;
  select array_agg(distinct x order by x) into picked from unnest(p_qualify) x where x is not null;
  if coalesce(array_length(picked, 1), 0) <> 8 or array_length(p_qualify, 1) <> 8 then raise exception 'Pick exactly 8 teams to make playoffs.'; end if;
  if not picked <@ teams then raise exception 'One of those teams isn''t in this season.'; end if;
  insert into public.bold_predictions (user_id, event, qualify) values (u, p_event, picked)
    on conflict (user_id, event) do update set qualify = excluded.qualify, updated_at = now();
  return true;
end $$;

revoke all on function public.bold_state(text) from public;
revoke all on function public.save_bold(text, text[]) from public, anon;
grant execute on function public.bold_state(text) to anon, authenticated;
grant execute on function public.save_bold(text, text[]) to authenticated;
