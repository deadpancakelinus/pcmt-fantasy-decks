// LosersQ engine checks: node losersq/test.js [seasons]
// For each region in losersq-data.js: format (round robin, bracket, placements), same seed = same season, roles, and how
// the real rosters do over many seasons.
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'losersq-data.js'), 'utf8') + ';this.DATA = PCMT_LQ_DATA;', ctx);
const LQ = require('../losersq.js');
const N = +(process.argv[2] || 1000);

// Round robin: every pair once, a bye for odd groups.
[4, 5, 8].forEach(n => {
  const codes = Array.from({ length: n }, (_, i) => 't' + i), rr = LQ.roundRobin(codes), seen = {};
  assert.strictEqual(rr.length, n % 2 ? n : n - 1);
  rr.forEach(w => { const t = new Set(); w.forEach(([x, y]) => { assert(!t.has(x) && !t.has(y)); t.add(x); t.add(y); const k = [x, y].sort().join(); assert(!seen[k], 'pair twice ' + k); seen[k] = 1; }); });
  assert.strictEqual(Object.keys(seen).length, n * (n - 1) / 2);
});
assert.strictEqual(LQ.ordinal(1) + LQ.ordinal(2) + LQ.ordinal(3) + LQ.ordinal(4) + LQ.ordinal(11) + LQ.ordinal(22), '1st2nd3rd4th11th22nd');

['NA', 'EMEA'].forEach(rg => {
  const D = LQ.seasonOf(ctx.DATA[rg]), pool = LQ.makePool(D.players, D.roles, D);
  const codes = Object.keys(D.teams), last = codes[codes.length - 1];
  console.log('--', D.title, codes.length + ' teams,', D.groups.length + ' groups,', D.bracket.length + ' playoff series, maps ' + D.maps.join('/'));
  assert.strictEqual(D.maps.length, 7);
  assert(D.groups.every(g => g.teams.every(c => D.teams[c])), 'every group team is a team');

  // Your team = a real roster in its own spot, no coach: the control case.
  const real = code => ({ mine: { name: code, players: pool.filter(p => p.team === code).sort((a, b) => b.maps - a.maps).slice(0, 5).map(p => p.id), coach: '' }, replace: code });

  // Same seed, same season; every team gets one place; playoff places hand out once each.
  const a = LQ.simSeason(pool, real(last), 12345, true, D), b = LQ.simSeason(pool, real(last), 12345, true, D);
  assert.strictEqual(JSON.stringify(a.place), JSON.stringify(b.place));
  assert.strictEqual(Object.keys(a.place).length, codes.length);
  const inPlayoffs = Object.values(a.place).filter(p => p.indexOf(' in ') < 0);
  assert.strictEqual(inPlayoffs.filter(p => p === '1st').length, 1); assert.strictEqual(inPlayoffs.filter(p => p === '2nd').length, 1);
  const seeded = Object.keys(a.seeds).length;
  assert.strictEqual(inPlayoffs.length, seeded, 'every seeded team gets a playoff place');
  assert.strictEqual(a.playoffs.length, D.bracket.length, 'every playoff series is played');
  assert.strictEqual(a.weeks.length, a.groupWeeks + new Set(D.bracket.map(x => x.round)).size);
  console.log('places', JSON.stringify(Object.values(a.place).reduce((o, p) => (o[p] = (o[p] || 0) + 1, o), {})));
  a.weeks.forEach(w => w.series.forEach(s => { const need = Math.ceil(s.bo / 2); assert(Math.max(...s.score) === need); s.maps.forEach(m => { assert(Math.max(m.a, m.b) >= 13 && Math.abs(m.a - m.b) >= 2); }); }));
  // Box scores add up: team kills = the other team's deaths.
  a.weeks[0].series[0].maps.forEach(m => { const k = m.sa.reduce((s, x) => s + x.k, 0), d = m.sb.reduce((s, x) => s + x.d, 0); assert.strictEqual(k, d); });
  // Drafted players leave their real team (subs or stand-ins take their spot).
  const [t1, t2] = codes;
  const draft = { mine: { name: 'x', players: pool.filter(p => p.team === t1).map(p => p.id).slice(0, 3).concat(pool.filter(p => p.team === t2).map(p => p.id).slice(0, 2)), coach: 'bestie' }, replace: last };
  const L = LQ.makeLeague(pool, draft, D);
  assert.strictEqual(L.teams[t1].players.length, 5); assert(L.teams[t1].lost >= 3 - Math.max(0, pool.filter(p => p.team === t1).length - 5));
  assert(!L.teams[t1].players.some(p => draft.mine.players.includes(p.id)));
  // Box scores look like Valorant.
  { let k = 0, n = 0, best = 0; const s = LQ.simSeason(pool, real(last), 99, true, D);
    Object.values(s.stats).forEach(x => { k += x.k; n += x.maps; if (x.maps >= 6) best = Math.max(best, x.acsSum / x.rounds); });
    console.log('kills per player-map', (k / n).toFixed(1), 'best ACS', best.toFixed(0));
    assert(k / n > 13 && k / n < 20); assert(best > 230 && best < 380); }
  // Roles: every player can play their listed role, other roles only with maps on them.
  pool.forEach(p => { assert(!p.mainRole || LQ.canPlay(p, p.mainRole), p.name + ' listed role'); Object.keys(p.roles).forEach(r => assert(p.roles[r].maps > 0 || r === p.mainRole)); });
  const multi = pool.find(p => Object.keys(p.roles).length > 1);
  if (multi) { const other = Object.keys(multi.roles).find(r => r !== multi.mainRole), q = LQ.onRole(multi, other); assert.strictEqual(q.role, other); assert.strictEqual(q.roleMaps, multi.roles[other].maps); }

  // Real rosters over N seasons: title and playoff odds per team.
  const title = {}, po = {}, r = LQ.rng(7);
  for (let i = 0; i < N; i++) {
    const s = LQ.simSeason(pool, real(last), (r() * 4294967296) >>> 0, false, D);
    for (const [c, p] of Object.entries(s.place)) { const k = c === 'YOU' ? last : c; if (p === '1st') title[k] = (title[k] || 0) + 1; if (p.indexOf(' in ') < 0) po[k] = (po[k] || 0) + 1; }
  }
  const lg = LQ.makeLeague(pool, real(last), D);
  codes.map(c => [c, lg.teams[c === last ? 'YOU' : c].str.total]).sort((x, y) => y[1] - x[1])
    .forEach(([c, t]) => console.log(c.padEnd(5), (t * 100).toFixed(1), 'title', ((title[c] || 0) / N * 100).toFixed(1).padStart(5) + '%', 'playoffs', ((po[c] || 0) / N * 100).toFixed(0).padStart(3) + '%'));
  const top = Object.keys(title).sort((x, y) => title[y] - title[x])[0];
  assert(title[top] / N < 0.5, 'too predictable');

  // A mixed team of five randoms: the Bestie should matter.
  const mixed = { mine: { name: 'mix', players: codes.slice(0, 5).map(c => pool.filter(p => p.team === c).sort((a, b) => b.maps - a.maps)[1].id), coach: '' }, replace: last };
  const m0 = LQ.project(pool, mixed, 400, 5, D), mixB = JSON.parse(JSON.stringify(mixed)); mixB.mine.coach = 'bestie';
  const m1 = LQ.project(pool, mixB, 400, 5, D);
  console.log('mixed no coach playoffs', (m0.playoffs / 4).toFixed(0) + '%', '| bestie', (m1.playoffs / 4).toFixed(0) + '%');
  assert(m1.playoffs >= m0.playoffs, 'bestie should help a mixed team');
});
console.log('ok');
