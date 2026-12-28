-- NA deck stages (Dec 27 2026). Paste into the Supabase SQL editor after new-users.sql. Safe to run again.
-- The backend's Seasons tab saves the stages (dates, transfer window, transfers, scoring) in site_settings 'na_stages'.
-- The site works out the rest in tools/league.js (window.PCMT_STAGES). All it needs from here is which accounts were made
-- after a stage's decks locked: lock_at is 5 days after they signed up, and the site knows which stage that is for.

create or replace function public.pcmt_late_locks()
returns table (user_id uuid, lock_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
declare first_lock timestamptz;
begin
  begin
    select min((x ->> 'lock')::timestamptz) into first_lock
      from site_settings s, jsonb_array_elements(s.value::jsonb -> 'stages') x where s.key = 'na_stages';
  exception when others then first_lock := null;   -- settings that can't be read: the date below, like the site
  end;
  return query select u.id, u.created_at + interval '5 days' from auth.users u
    where u.created_at >= coalesce(first_lock, timestamptz '2026-11-22 02:00:00+00');
end $$;
revoke all on function public.pcmt_late_locks() from public;
grant execute on function public.pcmt_late_locks() to anon, authenticated;
