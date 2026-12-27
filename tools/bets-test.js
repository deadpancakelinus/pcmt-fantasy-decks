// Checks the Bets rules (setup/bets.sql) in a throwaway Postgres database: wallets and top-ups, placing, changing and
// taking back bets, locks, the picks each market allows, pool payouts (by stake, house keeps a pool nobody won,
// unplayed maps refunded, MVP ties), voiding, and what bets_state shows.
//   node tools/bets-test.js <psql command, e.g. "psql -h /tmp/pg -p 5499 -U postgres">
const fs = require('fs'), { execFileSync } = require('child_process');
const PSQL = process.argv[2].split(' ');
const sql = (q, db = 'bttest') => execFileSync(PSQL[0], PSQL.slice(1).concat(['-d', db, '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1']), { input: q, encoding: 'utf8', maxBuffer: 1 << 28 });
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };
const fails = (q, re) => { try { sql(q); return false; } catch (e) { return re ? re.test(String(e.stderr || e.message)) : true; } };
const as = (uid, q) => `set role authenticated; set test.uid = '${uid}'; ${q}`;
const U = n => '00000000-0000-0000-0000-00000000000' + n;
const lit = s => "'" + String(s).replace(/'/g, "''") + "'";

sql('drop database if exists bttest;', 'postgres'); sql('create database bttest;', 'postgres');
sql(`create schema auth; create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;`);
sql(fs.readFileSync(__dirname + '/../setup/supabase-setup.sql', 'utf8'));
sql(`alter table public.profiles add column if not exists username text;`);
const vp = fs.readFileSync(__dirname + '/../setup/vp-setup.sql', 'utf8'); sql(vp.slice(0, vp.indexOf('-- [supabase-only]')));
sql(`create table if not exists public.deck_players (id text primary key, name text, team text, role text, region text);`);
const bt = fs.readFileSync(__dirname + '/../setup/bets.sql', 'utf8').split('-- [supabase-only]')[0]; sql(bt); sql(bt); // safe to run twice
sql(`insert into auth.users (id) select ('00000000-0000-0000-0000-00000000000' || n)::uuid from generate_series(1, 5) n;
insert into public.profiles (id, name) select ('00000000-0000-0000-0000-00000000000' || n)::uuid, 'p' || n from generate_series(1, 5) n;
grant usage on schema public to anon, authenticated; grant usage on schema auth to anon, authenticated;`);

// rosters from the real players.js
const rost = JSON.parse(sql(`select public.bet_rosters(${lit(fs.readFileSync(__dirname + '/../players.js', 'utf8'))});`).trim());
check(rost.FNC && rost.FNC.length >= 5 && rost.WBG && rost.WBG.length >= 5, 'rosters for current teams from players.js (FNC ' + (rost.FNC || []).length + ', WBG ' + (rost.WBG || []).length + ')');
check(!Object.keys(rost).some(c => (rost[c] || []).some(p => /^(crocman)$/.test(p.id))), 'retired teams\' old players aren\'t on a roster');
const A = rost.FNC.map(p => p.id), B = rost.WBG.map(p => p.id);
sql(`insert into public.bet_series (id, region, a, b, bo, start, rosters) values
 ('s1', 'NA', 'FNC', 'WBG', 3, now() + interval '1 day', ${lit(JSON.stringify({ FNC: rost.FNC, WBG: rost.WBG }))}),
 ('s2', 'NA', 'FNC', 'WBG', 3, now() - interval '1 hour', ${lit(JSON.stringify({ FNC: rost.FNC, WBG: rost.WBG }))}),
 ('s3', 'NA', 'FNC', 'WBG', 3, now() + interval '1 day', '{}');`);
const bet = (u, s, m, pick, stake) => sql(as(U(u), `select public.place_bet('${s}', '${m}', ${pick === null ? 'null' : lit(pick)}, ${stake === null ? 'null' : stake});`)).trim();
const bal = u => +sql(`select balance from public.chips_wallets where user_id = '${U(u)}';`).trim();

check(fails(`set role anon; select public.place_bet('s1', 'map1', 'FNC', 50);`), 'logged out can\'t bet');
const st0 = JSON.parse(sql(as(U(1), `select public.bets_state();`)).trim());
check(st0.balance === 1000 && st0.signed_in, 'a new wallet starts with 1,000 Chips');
check(bet(1, 's1', 'map1', 'FNC', 100) === '900', 'placing a bet takes the stake');
check(bet(1, 's1', 'map1', 'WBG', 200) === '800' && bal(1) === 800, 'changing a bet swaps the stake (one bet per market)');
check(bet(1, 's1', 'map1', null, 0) === '1000', 'taking a bet back refunds it');
check(fails(as(U(1), `select public.place_bet('s2', 'map1', 'FNC', 50);`), /locked/), 'no bets once the series has started');
sql(`update public.bet_series set start = now() + interval '9 minutes' where id = 's2';`);
check(fails(as(U(1), `select public.place_bet('s2', 'map1', 'FNC', 50);`), /locked/), 'bets lock 10 minutes before the start');
sql(`update public.bet_series set start = now() + interval '11 minutes' where id = 's2';`);
check(bet(1, 's2', 'map1', 'FNC', 10) === '990' && bet(1, 's2', 'map1', null, 0) === '1000', 'still open 11 minutes before');
sql(`update public.bet_series set start = now() - interval '1 hour' where id = 's2';`);
check(fails(as(U(1), `select public.place_bet('s1', 'map4', 'FNC', 50);`), /isn't a bet/), 'no map 4 in a Bo3');
check(fails(as(U(1), `select public.place_bet('s1', 'map1', 'TANK', 50);`), /pick isn't/), 'map picks are the two teams');
check(fails(as(U(1), `select public.place_bet('s1', 'score', 'FNC 3-0', 50);`), /pick isn't/), 'Bo3 scores are 2-0 / 2-1');
check(fails(as(U(1), `select public.place_bet('s1', 'mvp1:FNC', '${B[0]}', 50);`), /pick isn't/), 'MVP picks are that team\'s players');
check(fails(as(U(1), `select public.place_bet('s1', 'map1', 'FNC', 5);`), /10 to 500/) && fails(as(U(1), `select public.place_bet('s1', 'map1', 'FNC', 501);`), /10 to 500/), 'stakes are 10 to 500');
bet(2, 's1', 'map1', 'FNC', 500); bet(2, 's3', 'map1', 'FNC', 500);
check(fails(as(U(2), `select public.place_bet('s3', 'map2', 'FNC', 10);`), /only have 0/), 'can\'t bet more than you have');

// pools: map1 FNC 100 (u1) + FNC 300 (u3) vs WBG 600 (u4) -> FNC wins: pool 1000 split 1:3
sql(`delete from public.bets; update public.chips_wallets set balance = 1000; `);
bet(1, 's1', 'map1', 'FNC', 100); bet(3, 's1', 'map1', 'FNC', 300); bet(4, 's1', 'map1', 'WBG', 500); bet(5, 's1', 'map1', 'WBG', 100);
bet(1, 's1', 'score', 'FNC 2-1', 50); bet(3, 's1', 'score', 'FNC 2-0', 200); bet(4, 's1', 'score', 'WBG 2-1', 100);
bet(1, 's1', 'map3', 'FNC', 40); bet(4, 's1', 'map2', 'WBG', 60); bet(5, 's1', 'map2', 'WBG', 60);
bet(1, 's1', 'mvp1:FNC', A[0], 30); bet(3, 's1', 'mvp1:FNC', A[1], 70); bet(4, 's1', 'mvp1:FNC', A[2], 50);
bet(1, 's1', 'mvp1:WBG', B[0], 20); bet(5, 's1', 'mvp2:WBG', B[1], 25);
const st1 = JSON.parse(sql(as(U(1), `select public.bets_state();`)).trim()), s1 = st1.series.find(x => x.id === 's1');
check(s1.pools.map1.total === 1000 && s1.pools.map1.picks.FNC === 400 && s1.mine.map1.stake === 100 && s1.open, 'bets_state shows the pools and your bets');
const k1 = {}, t1 = { FNC: A.slice(0, 5), WBG: B.slice(0, 5) }; A.slice(0, 5).forEach((id, i) => k1[id] = [25, 25, 10, 8, 7][i]); B.slice(0, 5).forEach((id, i) => k1[id] = 12 + i);
const k2 = {}; A.slice(0, 5).forEach(id => k2[id] = 10); B.slice(0, 5).forEach((id, i) => k2[id] = 30 - i);   // map 2: FNC wins; B[0] tops WBG
const result = { a: 'FNC', b: 'WBG', winner: 'FNC', maps: [{ map: 'Ascent', a: 13, b: 9, k: k1, t: t1 }, { map: 'Bind', a: 13, b: 7, k: k2, t: t1 }] };
sql(`update public.bet_series set start = now() - interval '2 hours' where id = 's1'; select public.bet_settle('s1', ${lit(JSON.stringify(result))});`);
const pay = (u, m) => sql(`select status || ' ' || payout from public.bets where user_id = '${U(u)}' and series = 's1' and market = '${m}';`).trim();
check(pay(1, 'map1') === 'won 250' && pay(3, 'map1') === 'won 750' && pay(4, 'map1') === 'lost 0', 'map 1 pool (1,000) split by stake between the FNC pickers: 250 / 750');
check(pay(3, 'score') === 'won 350' && pay(1, 'score') === 'lost 0', 'series score FNC 2-0 takes the whole score pool (350)');
check(pay(1, 'map3') === 'refund 40', 'map 3 wasn\'t played: refunded');
check(pay(4, 'map2') === 'lost 0' && pay(5, 'map2') === 'lost 0', 'nobody picked the map 2 winner: the house keeps the pool');
check(pay(1, 'mvp1:FNC') === 'won 45' && pay(3, 'mvp1:FNC') === 'won 105' && pay(4, 'mvp1:FNC') === 'lost 0', 'an MVP tie: both tied players\' backers share the pool of 150 by stake (45 / 105)');
check(pay(1, 'mvp1:WBG') === 'lost 0', 'MVP is most kills on that team (B[4] had 16)');
check(pay(5, 'mvp2:WBG') === 'lost 0', 'MVP map 2 WBG: B[0] (30)');
check(sql(`select status from public.bet_series where id = 's1';`).trim() === 'settled', 'the series is settled');
const total = +sql(`select sum(balance) from public.chips_wallets;`).trim();
check(total === 5000 - 120 - 20 - 25, 'Chips only leave through pools nobody won: map 2 (120), MVP map 1 WBG (20), MVP map 2 WBG (25) (' + total + ')');
check(bal(1) === 1000 - 100 - 50 - 40 - 30 - 20 + 250 + 40 + 45, 'balances add up for one player (' + bal(1) + ')');
sql(`select public.bet_settle('s1', ${lit(JSON.stringify(result))});`);
check(bal(1) === 1000 - 100 - 50 - 40 - 30 - 20 + 250 + 40 + 45, 'settling twice pays once');

// payout window: u3 won on s1 (map 1 750 + score 350 + MVP 105), shown once
sql(`update public.chips_wallets set win_seen_at = now() - interval '1 day';`);
const w3 = JSON.parse(sql(as(U(3), `select public.bets_state();`)).trim()).win;
check(w3 && w3.series === 's1' && w3.a === 'FNC' && w3.b === 'WBG' && w3.payout === 750 + 350 + 105, 'the payout window shows the latest win and what it paid (' + JSON.stringify(w3) + ')');
check(JSON.parse(sql(as(U(4), `select public.bets_state();`)).trim()).win === null, 'no window for someone who didn\'t win');
sql(as(U(3), `select public.bets_win_seen();`));
check(JSON.parse(sql(as(U(3), `select public.bets_state();`)).trim()).win === null, 'once seen it doesn\'t show again');
const st3 = JSON.parse(sql(as(U(3), `select public.bets_state();`)).trim());
check(st3.last && st3.last.series === 's1' && st3.last.top[0].won === 1205 && st3.last.top[0].me, 'Most Chips: the last paid series, biggest winners first (' + JSON.stringify(st3.last.top.map(t => t.name + ' ' + t.won)) + ')');
check(st3.tracker.length === 1 && st3.tracker[0].staked === 570 && st3.tracker[0].net === 1205 - 570, 'the tracker has your result per series (' + JSON.stringify(st3.tracker) + ')');
check(st3.leaders[0].rank === 1 && st3.my_rank >= 1, 'the leaderboard has ranks and yours');
// void: s3 never played
bet(2, 's3', 'map1', 'WBG', 50);
sql(`select public.bet_void('s3');`);
check(sql(`select status || ' ' || payout from public.bets where series = 's3';`).trim() === 'refund 50' && sql(`select status from public.bet_series where id = 's3';`).trim() === 'void', 'a void series refunds every bet');
// weekly top-up
sql(`update public.chips_wallets set topped = current_date - 14 where user_id = '${U(2)}';`);
const before = bal(2); sql(as(U(2), `select public.bets_state();`));
check(bal(2) === before + 250, 'a new week adds 250 once');
sql(as(U(2), `select public.bets_state();`)); check(bal(2) === before + 250, 'only once a week');
check(fails(`set role authenticated; set test.uid = '${U(1)}'; select * from public.bets;`) || sql(as(U(1), `select count(*) from public.bets;`)).trim() === '0', 'players can\'t read the bets table directly');
check(fails(as(U(1), `select public.bet_settle('s2', '{}');`)), 'players can\'t settle');
const anon = JSON.parse(sql(`set role anon; select public.bets_state();`).trim());
check(anon.signed_in === false && anon.balance === null && anon.leaders.length > 0, 'logged out sees the series and leaderboard, no wallet');
// games added on the backend's Schedule tab, through the hourly job (a stand-in for the live site's files)
sql(`create schema if not exists extensions; create table public.fake_site (f text primary key, body text);
create or replace function extensions.http_get(u text) returns table (status int, content text) language sql as $$ select 200, body from public.fake_site where u like '%/' || f || '?%' $$;`);
sql(fs.readFileSync(__dirname + '/../setup/bets-hand-added.sql', 'utf8'));
const site = (m, r) => sql(`insert into public.fake_site values ('data.js', ${lit('var PCMT_MATCHES = ' + JSON.stringify(m) + ';\nvar PCMT_RESULTS = ' + JSON.stringify(r || []) + ';')}), ('players.js', ${lit(fs.readFileSync(__dirname + '/../players.js', 'utf8'))}) on conflict (f) do update set body = excluded.body; select public.bets_sync();`).trim();
const at = h => new Date(Date.now() + h * 36e5).toISOString(), hand = (extra, more) => Object.assign({ region: 'NA', start: at(24), a: 'FNC', b: 'WBG', bo: 3, extra }, more);
const has = id => +sql(`select count(*) from public.bet_series where id = '${id}' and status = 'open';`).trim();
site([hand(7), hand(8), hand(9), { region: 'NA', start: at(24), a: 'FNC', b: 'WBG', bo: 3 }]);
check(has('hand:7:FNC-WBG:3') && has('hand:8:FNC-WBG:3') && +sql(`select count(*) from public.bet_series where id like 'hand:%';`) === 3, 'hand-added games open for bets');
const b5 = bal(5) || 1000; [7, 8, 9].forEach(n => bet(5, `hand:${n}:FNC-WBG:3`, 'map1', 'FNC', 100));
check(bal(5) === b5 - 300, 'bets go on them like any other');
site([hand(7), hand(9, { a: 'FNC', b: 'TANK' })]);
check(bal(5) === b5 - 100 && !has('hand:8:FNC-WBG:3'), 'removed, or given another team: stakes come back');
check(has('hand:9:FNC-TANK:3'), 'the changed game opens as a new series');
const U7 = 'https://pcmt.gg/events/s4-na/fnc-vs-wbg';
site([hand(7, { url: U7 })]);
check(has(U7) && !has('hand:7:FNC-WBG:3') && sql(`select series from public.bets where user_id = '${U(5)}' and status = 'open';`).trim() === U7 && bal(5) === b5 - 100, 'PCMT.gg posts it: the bets carry over');
site([hand(7, { url: U7, start: at(-3) })]); sql(`update public.bet_series set start = now() - interval '3 hours' where id = '${U7}';`);
site([hand(7, { url: U7, start: at(-3) })], [Object.assign({}, result, { url: U7 })]);
check(sql(`select status from public.bet_series where id = '${U7}';`).trim() === 'settled' && !+sql(`select count(*) from public.bets where series = '${U7}' and status = 'open';`), 'and they settle from its result');
site([hand(12, { start: at(2) })]); bet(5, 'hand:12:FNC-WBG:3', 'map1', 'WBG', 50); const b12 = bal(5);
sql(`update public.bet_series set start = now() - interval '3 hours' where id = 'hand:12:FNC-WBG:3';`);
site([hand(12, { url: U7 + '-2', start: at(-3) })], [Object.assign({}, result, { url: U7 + '-2' })]);
check(sql(`select status from public.bet_series where id = '${U7}-2';`).trim() === 'settled' && bal(5) >= b12, 'posted only after it was played: still settles');
site([hand(13, { start: at(2) })]); bet(5, 'hand:13:FNC-WBG:3', 'map1', 'WBG', 50); const b13 = bal(5);
sql(`update public.bet_series set start = now() - interval '5 days' where id = 'hand:13:FNC-WBG:3';`); site([hand(13, { start: at(-120) })]);
check(bal(5) === b13 + 50, 'never posted: refunded 4 days after the start');
sql('drop database bttest;', 'postgres');
console.log(bad ? bad + ' failed' : 'all ok'); process.exit(bad ? 1 : 0);
