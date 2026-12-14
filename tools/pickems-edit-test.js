// Checks the backend's Pick'ems editor (setup/pickems-edit.sql) in a throwaway Postgres database: staff only,
// works after locks, only teams in that series, clearing a pick, the change log, and standings following.
//   node tools/pickems-edit-test.js <psql command, e.g. "psql -h /tmp/pg -p 5499 -U postgres">
const fs = require('fs'), { execFileSync } = require('child_process');
const PSQL = process.argv[2].split(' ');
const sql = (q, db = 'pxtest') => execFileSync(PSQL[0], PSQL.slice(1).concat(['-d', db, '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1']), { input: q, encoding: 'utf8', maxBuffer: 1 << 28 });
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };
const fails = (q, re) => { try { sql(q); return false; } catch (e) { return re ? re.test(String(e.stderr || e.message)) : true; } };
const as = (uid, q) => `set role authenticated; set test.uid = '${uid}'; ${q}`;
const STAFF = '00000000-0000-0000-0000-0000000000f1', P1 = '00000000-0000-0000-0000-000000000001', P2 = '00000000-0000-0000-0000-000000000002';
const lit = s => "'" + s.replace(/'/g, "''") + "'";

sql('drop database if exists pxtest;', 'postgres'); sql('create database pxtest;', 'postgres');
sql(`create schema auth; create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;`);
sql(fs.readFileSync(__dirname + '/../setup/supabase-setup.sql', 'utf8'));
const vp = fs.readFileSync(__dirname + '/../setup/vp-setup.sql', 'utf8'); sql(vp.slice(0, vp.indexOf('-- [supabase-only]')));
sql(fs.readFileSync(__dirname + '/../setup/pickems-setup.sql', 'utf8').split('-- [supabase-only]')[0]);
const px = fs.readFileSync(__dirname + '/../setup/pickems-edit.sql', 'utf8'); sql(px); sql(px); // safe to run twice
sql(`insert into auth.users (id) values ('${STAFF}'), ('${P1}'), ('${P2}');
insert into public.profiles (id, name) values ('${STAFF}', 'staff'), ('${P1}', 'p1'), ('${P2}', 'p2') on conflict (id) do nothing;
insert into public.freshbatch_staff (user_id) values ('${STAFF}');
grant usage on schema public to anon, authenticated; grant usage on schema auth to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;`);
sql(`select public.pickem_ingest(${lit(fs.readFileSync(__dirname + '/../pickems.js', 'utf8'))});`);
const ev = sql(`select event from public.pickem_state order by event limit 1;`).trim();
const series = JSON.parse(sql(`select public.pickem_resolve(data) from public.pickem_state where event = '${ev}';`).trim());
const played = series.find(s => s.winner && s.a && s.b), other = played.winner === played.a ? played.b : played.a;
const set = (uid, n, team) => sql(as(uid, `select public.fb_pickem_set('${P1}', '${ev}', ${n}, ${team === null ? 'null' : lit(team)});`)).trim();
const get = uid => JSON.parse(sql(as(uid, `select public.fb_pickem_user('${P1}', '${ev}');`)).trim());

check(fails(as(P2, `select public.fb_pickem_user('${P1}', '${ev}');`), /Staff only/), 'a player can\'t read someone else\'s picks');
check(fails(as(P2, `select public.fb_pickem_set('${P1}', '${ev}', ${played.n}, '${played.winner}');`), /Staff only/), 'a player can\'t change picks');
check(fails(`set role anon; select public.fb_pickem_set('${P1}', '${ev}', ${played.n}, '${played.winner}');`), 'logged out can\'t change picks');
check(set(STAFF, played.n, other) === 't', 'staff can set a pick on a series that has been played (locked)');
check(get(STAFF).picks[played.n] === other, 'the pick shows up');
check(set(STAFF, played.n, other) === 'f', 'setting the same pick again changes nothing');
const pts = () => +sql(`select coalesce(sum(correct), 0) from public.pickem_standings('${ev}') where user_id = '${P1}';`).trim();
check(pts() === 0, 'a wrong pick scores nothing');
set(STAFF, played.n, played.winner);
check(pts() === 1, 'changing it to the winner counts straight away');
const third = JSON.parse(sql(`select jsonb_agg(distinct value) from public.pickem_state, jsonb_each_text(data -> 'seeds') where event = '${ev}';`).trim()).find(t => t !== played.a && t !== played.b);
check(fails(as(STAFF, `select public.fb_pickem_set('${P1}', '${ev}', ${played.n}, '${third}');`), /isn't playing in this series/), 'only a team in that series');
check(fails(as(STAFF, `select public.fb_pickem_set('${P1}', '${ev}', ${played.n}, 'NOPE');`), /isn't in this bracket/), 'only a team in the bracket');
check(fails(as(STAFF, `select public.fb_pickem_set('${P1}', '${ev}', 999, '${played.winner}');`), /isn't in the bracket/), 'only a series in the bracket');
check(set(STAFF, played.n, null) === 't' && !(played.n in get(STAFF).picks), 'clearing a pick removes it');
const log = sql(`select string_agg(coalesce(old_winner, '-') || '>' || coalesce(new_winner, '-'), ' ' order by id) from public.pickem_edits;`).trim();
check(log === `->${other} ${other}>${played.winner} ${played.winner}>-`, 'every change is logged (' + log + ')');
check(sql(`select count(distinct created_by) from public.pickem_edits where created_by = '${STAFF}';`).trim() === '1', 'the log says who made the change');
check(fails(as(P2, `select count(*) from public.pickem_edits;`)) || sql(as(P2, `select count(*) from public.pickem_edits;`)).trim() === '0', 'players can\'t read the log');
sql('drop database pxtest;', 'postgres');
console.log(bad ? bad + ' failed' : 'all ok'); process.exit(bad ? 1 : 0);
