-- Season 4 Pick'ems: picks left under reused game numbers (Dec 27 2026). Run once; running it again changes nothing.
-- Numbers 11, 12 and 14 belonged to EDG vs CR, DEI vs EDM and BLG vs XLG before other games took them over, so the split
-- on those games showed four teams. Each old pick moves to its game's number now (16, 15, 18), unless the person already
-- picked that game again: then the newer pick stays and the old one goes. The old rows are kept in pickem_picks_old.
create table if not exists public.pickem_picks_old (like public.pickem_picks, kept_at timestamptz not null default now());
alter table public.pickem_picks_old enable row level security;   -- no policies: nobody reads it from the site
revoke all on public.pickem_picks_old from anon, authenticated;
do $$
declare v_all int; v_moved int; v_gone int; v_lost int;
begin
  create temp table before_pts on commit drop as select * from pickem_standings('na-s4');
  create temp table old_numbers (was int, a text, b text, now_n int) on commit drop;
  insert into old_numbers values (11, 'EDG', 'CR', 16), (12, 'DEI', 'EDM', 15), (14, 'BLG', 'XLG', 18);
  select count(*) into v_all from pickem_picks p join old_numbers o on p.event = 'na-s4' and p.series = o.was and p.winner in (o.a, o.b);
  if v_all = 0 then return; end if;
  if (select count(*) from old_numbers o join pickem_state st on st.event = 'na-s4',
        jsonb_array_elements(pickem_resolve(st.data)) x where (x ->> 'n')::int = o.now_n and x ->> 'a' in (o.a, o.b) and x ->> 'b' in (o.a, o.b)) <> 3 then
    raise exception 'the games are not where they should be; nothing changed';
  end if;
  insert into pickem_picks_old (user_id, event, series, winner, win_maps, lose_maps, updated_at)
    select p.user_id, p.event, p.series, p.winner, p.win_maps, p.lose_maps, p.updated_at
      from pickem_picks p join old_numbers o on p.event = 'na-s4' and p.series = o.was and p.winner in (o.a, o.b);
  delete from pickem_picks p using old_numbers o where p.event = 'na-s4' and p.series = o.was and p.winner in (o.a, o.b)
    and exists (select 1 from pickem_picks q where q.user_id = p.user_id and q.event = p.event and q.series = o.now_n);
  get diagnostics v_gone = row_count;
  update pickem_picks p set series = o.now_n from old_numbers o where p.event = 'na-s4' and p.series = o.was and p.winner in (o.a, o.b);
  get diagnostics v_moved = row_count;
  if v_moved <> 29 or v_gone <> 18 then raise exception 'expected 29 moved and 18 cleared, got % and %; nothing changed', v_moved, v_gone; end if;
  select count(*) into v_lost from before_pts b left join pickem_standings('na-s4') a using (user_id) where coalesce(a.correct, 0) < b.correct;
  if v_lost > 0 then raise exception '% people would lose points; nothing changed', v_lost; end if;
end $$;
