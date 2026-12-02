-- Current ranks for the backend's Database sheet, from HenrikDev. Run after setup/riot-ids.sql. Safe to run again.
--
-- One light call per player (their rank, not their games): current rank, RR, the last RR change, peak rank and the act
-- it was reached in, and this act's wins and games. Each player with a puuid in riot_ids is checked once every 3 days:
-- fb_rank_fetch() takes up to 2 players whose rank is missing or 3 days old (oldest first), and a scheduled job runs it
-- once an hour. That's at most 2 HenrikDev calls an hour (about 45 a day), at a different minute from the 4K/5K sync.
-- Staff only. The HenrikDev key stays in Supabase Vault as henrik_api_key.

create table if not exists public.riot_ranks (
  player       text primary key,   -- players.js id, as in riot_ids
  puuid        text,
  tier_id      int,
  tier         text,
  rr           int,
  elo          int,
  last_change  int,
  peak_tier_id int,
  peak_tier    text,
  peak_season  text,               -- e.g. e11a4
  act_games    int,
  act_wins     int,
  ok           boolean not null default true,
  error        text,
  fetched_at   timestamptz not null default now()
);
alter table public.riot_ranks enable row level security;
drop policy if exists "staff read riot ranks" on public.riot_ranks;
create policy "staff read riot ranks" on public.riot_ranks for select
  using (exists (select 1 from public.pcmt_admins a where a.user_id = auth.uid()) or public.is_freshbatch());

create or replace function public.fb_rank_fetch(p_max int default 2, p_player text default null) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare k text; p record; d jsonb; cur jsonb; act jsonb; n int := 0; out text := '';
begin
  select decrypted_secret into k from vault.decrypted_secrets where name = 'henrik_api_key';
  if k is null then return 'failed: henrik_api_key is not in Vault'; end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  for p in
    select ri.player, ri.puuid, case when lower(coalesce(ri.region, 'na')) in ('eu', 'emea') then 'eu' else 'na' end region
    from public.riot_ids ri left join public.riot_ranks rk on rk.player = ri.player
    where ri.puuid is not null
      and (p_player is not null or rk.fetched_at is null or rk.fetched_at < now() - interval '3 days')
      and (p_player is null or ri.player = p_player)
    order by rk.fetched_at nulls first, ri.player
    limit greatest(1, least(p_max, 20))
  loop
    begin
      d := public.fb_multi_get(k, 'https://api.henrikdev.xyz/valorant/v3/by-puuid/mmr/' || p.region || '/pc/' || p.puuid);
      cur := d -> 'current';
      select o.x into act from jsonb_array_elements(coalesce(d -> 'seasonal', '[]'::jsonb)) with ordinality o(x, i) order by o.i desc limit 1;
      insert into public.riot_ranks (player, puuid, tier_id, tier, rr, elo, last_change, peak_tier_id, peak_tier, peak_season,
                                     act_games, act_wins, ok, error, fetched_at)
      values (p.player, p.puuid, (cur -> 'tier' ->> 'id')::int, cur -> 'tier' ->> 'name', (cur ->> 'rr')::int, (cur ->> 'elo')::int,
              (cur ->> 'last_change')::int, (d -> 'peak' -> 'tier' ->> 'id')::int, d -> 'peak' -> 'tier' ->> 'name',
              d -> 'peak' -> 'season' ->> 'short', (act ->> 'games')::int, (act ->> 'wins')::int, true, null, now())
      on conflict (player) do update set puuid = excluded.puuid, tier_id = excluded.tier_id, tier = excluded.tier, rr = excluded.rr,
        elo = excluded.elo, last_change = excluded.last_change, peak_tier_id = excluded.peak_tier_id, peak_tier = excluded.peak_tier,
        peak_season = excluded.peak_season, act_games = excluded.act_games, act_wins = excluded.act_wins, ok = true, error = null,
        fetched_at = now();
      n := n + 1;
    exception when others then
      -- a failed player keeps its last rank and goes to the back of the line
      insert into public.riot_ranks (player, puuid, ok, error, fetched_at) values (p.player, p.puuid, false, sqlerrm, now())
        on conflict (player) do update set ok = false, error = excluded.error, fetched_at = now();
      out := out || p.player || ': ' || sqlerrm || '; ';
    end;
  end loop;
  return n || ' ranks updated' || case when out <> '' then '; ' || out else '' end;
end $$;

revoke all on function public.fb_rank_fetch(int, text) from public, anon, authenticated;

-- [supabase-only] scheduled job
select cron.schedule('pcmt-ranks', '41 * * * *', 'select public.fb_rank_fetch(2)');
