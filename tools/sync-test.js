// Checks the PCMT.gg sync (tools/pcmt-sync.js) on a throwaway copy of the site with a made-up PCMT.gg:
// Pick'ems game numbers are never reused, a dropped game gets its number back, and backend games go in while PCMT.gg is down.
//   node tools/sync-test.js
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-'));
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };
fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).forEach(f => fs.copyFileSync(path.join(ROOT, f), path.join(T, f)));
fs.cpSync(path.join(ROOT, 'tools'), path.join(T, 'tools'), { recursive: true });
// A stand-in for curl: answers from api/<name>.json, fails when there's no such file.
fs.mkdirSync(path.join(T, 'bin')); fs.mkdirSync(path.join(T, 'api'));
fs.writeFileSync(path.join(T, 'bin', 'curl'), '#!/bin/bash\nfor u; do :; done\nf="' + T + '/api/$(basename "$u")"\n[ -f "$f" ] && cat "$f" || { echo "curl: (22) 503" >&2; exit 22; }\n', { mode: 0o755 });
const read = (f, v) => { const s = fs.readFileSync(path.join(T, f), 'utf8'), h = 'var ' + v + ' = ', a = s.indexOf(h) + h.length; return JSON.parse(s.slice(a, s.indexOf('];', a) + 1)); };
const put = B => { const f = path.join(T, 'pickems.js'), s = fs.readFileSync(f, 'utf8'), h = 'var PCMT_PICKEMS = ', a = s.indexOf(h) + h.length; fs.writeFileSync(f, s.slice(0, a) + JSON.stringify([B], null, 2) + s.slice(s.indexOf('];', a) + 1)); };
const ev = () => read('pickems.js', 'PCMT_PICKEMS')[0];
const game = (a, b, date) => ({ id: (a + '-vs-' + b + '-' + date.slice(0, 10)).toLowerCase(), team1: a, team2: b, team1Name: a, team2Name: b, date, bestOf: 3, stage: 'Group', completed: false });
const api = list => { fs.writeFileSync(T + '/api/matches.json', JSON.stringify([{ id: 's4-na', name: 'NA', season: 4, region: 'na', status: 'live', matchCount: 9 }])); fs.writeFileSync(T + '/api/s4-na.json', JSON.stringify(list)); };
const off = () => fs.readdirSync(T + '/api').forEach(f => fs.unlinkSync(T + '/api/' + f));
const run = (rows, now) => {
  fs.writeFileSync(T + '/sb.json', JSON.stringify({ schedule_games: rows || [] })); fs.writeFileSync(T + '/out', '');
  const r = spawnSync('node', ['tools/pcmt-sync.js'], { cwd: T, encoding: 'utf8', env: Object.assign({}, process.env, { PATH: T + '/bin:' + process.env.PATH, PCMT_SB_FAKE: T + '/sb.json', PCMT_NOW: now || '2026-12-01T00:00:00Z', GITHUB_OUTPUT: T + '/out' }) });
  return { code: r.status, text: r.stdout + r.stderr, down: /down=1/.test(fs.readFileSync(T + '/out', 'utf8')) };
};
const n = (a, b) => (ev().series.find(s => (s.a === a && s.b === b) || (s.a === b && s.b === a)) || {}).n;
const staff = (id, a, b, start, more) => Object.assign({ id, region: 'NA', start, a, b, bo: 3, round: 'Group', pickem: true, removed: false }, more);

put({ id: 'na-s4', name: 'NA', region: 'NA', mode: 'games', event: 's4-na', season: 4, seeds: {}, teams: {}, series: [] });
api([game('GENG', 'XLG', '2026-12-03T21:00:00Z'), game('CR', 'EDG', '2026-12-04T02:00:00Z')]);
let r = run(); check(r.code === 0 && n('CR', 'EDG') === 2, 'games are numbered in order');
api([game('GENG', 'XLG', '2026-12-03T21:00:00Z')]); run();
check(!n('CR', 'EDG'), 'a game PCMT.gg drops is taken out');
const later = [game('GENG', 'XLG', '2026-12-03T21:00:00Z'), game('TANK', 'GENG', '2026-12-11T02:00:00Z')];
api(later); run(); check(n('TANK', 'GENG') === 3, 'its number is not given to the next game');
later.push(game('EDG', 'CR', '2026-12-14T01:00:00Z')); api(later); run();
check(n('EDG', 'CR') === 2, 'it gets its number back when it returns (teams the other way round)');
check(new Set(ev().series.map(s => s.n)).size === ev().series.length && !ev().dropped.length, 'no number is used twice');

const before = JSON.stringify(ev().series), champs = fs.readFileSync(T + '/champions.js', 'utf8'), ranks = fs.readFileSync(T + '/rankings.js', 'utf8');
off(); const row = staff(7, 'NRG', 'SRG', '2026-12-20T01:00:00Z');
r = run([row]); check(n('NRG', 'SRG') === 4 && read('data.js', 'PCMT_MATCHES').some(m => m.extra === 7), 'PCMT.gg down: a backend game goes into the schedule and Pick\'ems');
check(JSON.stringify(ev().series.slice(0, 3)) === before, 'PCMT.gg down: the other games stay as they were');
check(fs.readFileSync(T + '/champions.js', 'utf8') === champs && fs.readFileSync(T + '/rankings.js', 'utf8') === ranks, 'PCMT.gg down: champions and power rankings are left alone');
check(r.code === 1 && r.down, 'PCMT.gg down: the run is marked failed');
r = run([row]); check(ev().series.length === 4, 'running it again adds nothing twice');
api([]); r = run([row]); check(r.code === 1 && ev().series.length === 4, 'an empty answer from PCMT.gg takes nothing out');
fs.writeFileSync(T + '/api/s4-na.json', '<html>Down for maintenance</html>'); r = run([row]); check(r.code === 1 && ev().series.length === 4, 'a maintenance page takes nothing out');
later.push(game('SRG', 'NRG', '2026-12-20T02:00:00Z')); api(later); r = run([row]);
check(r.code === 0 && n('NRG', 'SRG') === 4 && ev().series.length === 4, 'PCMT.gg back: it takes the backend game over, same number');

const x = staff(8, 'FNC', 'WBG', '2026-12-22T01:00:00Z'); run([row, x]); check(n('FNC', 'WBG') === 5, 'a second backend game');
run([row, Object.assign({}, x, { removed: true })]); check(!n('FNC', 'WBG'), 'removed on the backend');
run([row, staff(9, 'LOUD', 'DRX', '2026-12-22T03:00:00Z')]); check(n('LOUD', 'DRX') === 6, 'its number is not reused either');
run([row, staff(9, 'LOUD', 'DRX', '2026-12-22T03:00:00Z'), staff(10, 'FNC', 'WBG', '2027-02-20T01:00:00Z')]); check(n('FNC', 'WBG') === 7, 'the same teams two months later is a new game');
// A game that moves to another day: PCMT.gg gives it a new address, and the old listing goes.
const listed = (a, b) => read('data.js', 'PCMT_MATCHES').filter(m => m.a === a && m.b === b).map(m => m.start.slice(0, 10)).join();
api([game('BLG', 'NRG', '2026-12-05T03:00:00Z')]); run(); check(listed('BLG', 'NRG') === '2026-12-05', 'a new game is listed');
api([game('BLG', 'NRG', '2026-12-06T03:00:00Z')]); run(); check(listed('BLG', 'NRG') === '2026-12-06', 'moved a day: listed once, on the new day');
api([game('BLG', 'NRG', '2026-12-06T03:00:00Z'), game('BLG', 'NRG', '2026-12-09T03:00:00Z')]); run(); check(listed('BLG', 'NRG') === '2026-12-06,2026-12-09', 'two real games between the same teams both stay');
fs.rmSync(T, { recursive: true, force: true });
console.log(bad ? bad + ' failed' : 'all ok'); process.exit(bad ? 1 : 0);
