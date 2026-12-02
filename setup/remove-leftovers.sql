-- Removes what's left of features the site no longer has (Dec 2 2026). Run once; safe to run again.
--   Comp tracking (removed Dec 1): riot_comp_games, riot_comp_status.
--   Collectible cards and packs (removed Nov 23): cards, card_packs, user_cards, pack_openings, and their functions.
--   Credits (removed Nov 23): vp_ledger and the functions that paid into it (vp_compute, vp_ingest, vp_sync).
-- Kept: vp_sync_log (the Pick'ems sync still logs there) and the other vp_ helpers (data.js reading, gameweeks,
-- deck checks), which the 4K/5K sync, Pick'ems and deck saves still use.
-- The older setup files for these (setup/vp-setup.sql, the card and comp files) would put them back: don't re-run them.

-- Pick'ems: keep syncing results and locking events; no more Credits for correct picks.
create or replace function public.pickem_ingest(p_js text, p_now timestamptz default now()) returns jsonb
language plpgsql security definer set search_path = public as $$
declare b jsonb; n int := 0;
begin
  for b in select * from jsonb_array_elements(public.vp_extract(p_js, 'PCMT_PICKEMS')) loop
    insert into public.pickem_state (event, data, synced_at) values (b ->> 'id', b, p_now)
      on conflict (event) do update set data = excluded.data, synced_at = excluded.synced_at;
    insert into public.pickem_events (id) values (b ->> 'id') on conflict do nothing;
    perform public.pickem_check_lock(b ->> 'id');
    n := n + 1;
  end loop;
  return jsonb_build_object('events', n);
end $$;

create or replace function public.pickem_sync() returns text
language plpgsql security definer set search_path = public, extensions as $$
declare st int; js text; res jsonb; msg text;
begin
  select status, content into st, js from extensions.http_get('https://fantasy.pcmt.gg/pickems.js?v=' || extract(epoch from now())::bigint::text);
  if st <> 200 then raise exception 'pickems.js not reachable (%)', st; end if;
  res := public.pickem_ingest(js, now());
  msg := format('pickems ok: %s event(s) synced', res ->> 'events');
  insert into public.vp_sync_log (ok, message) values (true, msg);
  delete from public.vp_sync_log where ran_at < now() - interval '30 days';
  return msg;
exception when others then
  insert into public.vp_sync_log (ok, message) values (false, 'pickems: ' || sqlerrm);
  return 'failed: ' || sqlerrm;
end $$;

-- Launching a page no longer opens card packs.
create or replace function public.fb_launch_page(p_page text) returns text
language plpgsql security definer set search_path = public as $$
declare pg public.site_pages;
begin
  if not public.is_freshbatch() then raise exception 'PCMT Team staff only.'; end if;
  select * into pg from public.site_pages where id = p_page for update;
  if not found then raise exception 'That page isn''t on the launch list.'; end if;
  if pg.launched then return pg.name || ' is already live.'; end if;
  update public.site_pages set launched = true, launched_at = now(), launched_by = auth.uid() where id = p_page;
  return pg.name || ' is live for everyone.';
end $$;

-- The backend Dashboard's numbers, without Credits, packs and cards (the Dashboard never showed them).
create or replace function public.fb_dashboard() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare out jsonb;
begin
  if not public.is_freshbatch() then raise exception 'Staff only.'; end if;
  select jsonb_build_object(
    'now', now(),
    'accounts', (select count(*) from auth.users),
    'accounts_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'accounts_today', (select count(*) from auth.users where created_at > date_trunc('day', now() at time zone 'America/New_York') at time zone 'America/New_York'),
    'signups', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'n', n) order by d), '[]'::jsonb) from (
        select to_char(g, 'YYYY-MM-DD') d, (select count(*) from auth.users u where (u.created_at at time zone 'America/New_York')::date = g::date) n
        from generate_series((now() at time zone 'America/New_York')::date - 13, (now() at time zone 'America/New_York')::date, interval '1 day') g) x),
    'managers', (select count(distinct user_id) from deck_history),
    'managers_na', (select count(distinct user_id) from deck_history where region = 'NA'),
    'managers_emea', (select count(distinct user_id) from deck_history where region = 'EMEA'),
    'managers_untagged', (select count(distinct user_id) from deck_history d where not exists (select 1 from deck_history e where e.user_id = d.user_id and e.region is not null)),
    'saves_7d', (select count(*) from deck_history where created_at > now() - interval '7 days'),
    'savers_7d', (select count(distinct user_id) from deck_history where created_at > now() - interval '7 days'),
    'saves_24h', (select count(*) from deck_history where created_at > now() - interval '24 hours'),
    'complaints', (select count(*) from complaints),
    'complaints_7d', (select count(*) from complaints where created_at > now() - interval '7 days'),
    'mvp_rooms_7d', (select count(*) from trumps_rooms where created_at > now() - interval '7 days'),
    'pickems', (select coalesce(jsonb_agg(jsonb_build_object('event', e.id, 'open', e.open, 'worth', e.credits_win,
        'pickers', (select count(distinct user_id) from pickem_picks p where p.event = e.id),
        'picks', (select count(*) from pickem_picks p where p.event = e.id),
        'split', (select coalesce(jsonb_object_agg(series::text, w), '{}'::jsonb) from (
            select series, jsonb_object_agg(winner, n) w from (select series, winner, count(*) n from pickem_picks p where p.event = e.id group by 1, 2) a group by series) b)
      ) order by e.id), '[]'::jsonb) from pickem_events e),
    'subs_open', (select count(*) from player_subs where week + interval '7 days' > now()),
    'last_sync', (select jsonb_build_object('at', ran_at, 'ok', ok, 'message', left(message, 200)) from vp_sync_log order by ran_at desc limit 1),
    'syncs_failed_24h', (select count(*) from vp_sync_log where not ok and ran_at > now() - interval '24 hours'),
    'pickems_synced', (select max(synced_at) from pickem_state),
    'views', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'n', n) order by d), '[]'::jsonb) from (
        select to_char(g, 'YYYY-MM-DD') d, (select coalesce(sum(views), 0) from page_views v where v.day = g::date) n
        from generate_series((now() at time zone 'America/New_York')::date - 13, (now() at time zone 'America/New_York')::date, interval '1 day') g) x),
    'views_by_page_7d', (select coalesce(jsonb_object_agg(page, n), '{}'::jsonb) from (
        select page, sum(views) n from page_views where day > (now() at time zone 'America/New_York')::date - 7 group by page) x)
  ) into out;
  return out;
end $$;

-- Functions that only served cards or Credits (any argument list)
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('buy_pack', 'fb_card_counts', 'fb_release_card', 'set_card_in_deck', 'vp_sync', 'vp_ingest', 'vp_compute')
  loop
    execute 'drop function ' || f;
  end loop;
end $$;
select cron.unschedule(jobid) from cron.job where jobname = 'pcmt-vp-payout';

drop table if exists public.user_cards, public.pack_openings, public.card_packs, public.cards, public.vp_ledger,
                     public.riot_comp_games, public.riot_comp_status;
