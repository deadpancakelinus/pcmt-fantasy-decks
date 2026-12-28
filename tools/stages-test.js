// Checks the NA deck stages in tools/league.js: transfer windows, transfer limits, which deck a game scores for, the
// scoring options and late group games. With the built-in group stage only, it also checks that every deck scores exactly
// what it scored before stages (against an older league.js, when you give one).
//   node tools/stages-test.js [older league.js]
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };
const ISO = t => new Date(t).toISOString().replace('.000', ''), D = 864e5, H = 36e5;
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function rules(file, results, extra) {
  const L = fs.readFileSync(file, 'utf8'), noop = () => {}, el = { appendChild: noop, addEventListener: noop, style: {}, querySelector: () => null };
  const ctx = { console, window: { addEventListener: noop }, document: { createElement: () => el, body: el, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, addEventListener: noop }, setTimeout: noop, setInterval: noop, clearInterval: noop, clearTimeout: noop, Intl };
  vm.createContext(ctx);
  ['players.js', 'data.js', 'champions.js'].forEach(f => { try { vm.runInContext(read(f).replace(/^var (PCMT_\w+)/gm, 'window.$1'), ctx); } catch (e) { console.log(f, e.message); } });
  ctx.window.PCMT_SITE_PLAYERS.forEach(p => { p.price = p.price * .7; });   // cheaper, so random decks fit the budget
  if (results) { ctx.window.PCMT_RESULTS = results; ctx.window.PCMT_MATCHES = []; }
  const a = L.indexOf('  var BUDGET = 100'), b = L.indexOf('  // ---------- defaults so pages'), c = L.indexOf('  // Gameweeks (Oct 29 2026)'), d = L.indexOf('  // ---------- Supabase over plain fetch');
  vm.runInContext('(function () {' + L.slice(a, b) + L.slice(c, d) + '\nwindow.api = { buildWeeks: buildWeeks, scoreManager: scoreManager, validDeck: validDeck, player: BY_ID, players: PLAYERS, seriesPoints: seriesPoints, region: playerRegion, apply: applySeason, ' + extra + ' }; })();', ctx);
  return Object.assign(ctx.window.api, { W: ctx.window });
}
const NEW = 'state: stageState, of: stageOf, saves: stageSaves, join: function (m) { Object.assign(JOINED, m); }';
const OLD = 'late: function (m) { Object.assign(LATE_LOCKS, m); }';
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const roleOf = p => { const r = String(p.role).split('/')[0]; return r === 'yoru' ? 'duelist' : r; };
function deck(A, R, rg, t) {
  for (let n = 0; n < 4000; n++) {
    const s = {}, used = {}, by = {}; let ok = true;
    for (const k of ['duelist-1', 'duelist-2', 'controller-1', 'controller-2', 'initiator-1', 'initiator-2', 'sentinel-1', 'sentinel-2', 'wild-1', 'wild-2', 'wild-3']) {
      const r = k.split('-')[0], pool = A.players.filter(p => !used[p.id] && (by[p.team] || 0) < 2 && (r === 'wild' || roleOf(p) === r) && A.region(p) === rg && (rg !== 'NA' || /-s4$/.test(p.id)));
      if (!pool.length) { ok = false; break; }
      const p = pool.sort((a, b) => a.price - b.price)[Math.floor(Math.pow(R(), 1.8) * pool.length)]; s[k] = p.id; used[p.id] = 1; by[p.team] = (by[p.team] || 0) + 1;
    }
    if (ok && A.validDeck(s, t)) return s;
  }
  throw new Error('no deck');
}

// ---- 1: nothing changes until a stage is added ----
const cur = rules(path.join(__dirname, 'league.js'), null, NEW), NOW = Date.parse('2026-12-28T00:00:00Z');
if (process.argv[2]) {
  const old = rules(process.argv[2], null, OLD), wO = old.buildWeeks(NOW), wN = cur.buildWeeks(NOW), R = rng(7);
  let diff = 0, pts = 0, n = 0, first = '';
  for (let u = 0; u < 300; u++) {
    const subs = [], uid = 'u' + u, late = u % 6 === 0 ? Date.parse('2026-11-23T00:00:00Z') + R() * 20 * D : 0;
    for (let i = 0, t = late || Date.parse('2026-10-20T00:00:00Z'); i < 1 + R() * 5; i++) {
      t += R() * 9 * D; const rg = R() < .75 ? 'NA' : 'EMEA', s = deck(cur, R, rg, t), ids = Object.values(s);
      subs.push({ t, slots: s, igl: ids[Math.floor(R() * 11)], name: 'd' + i, region: t < Date.parse('2026-11-17T19:00:00Z') ? null : rg });
    }
    if (late) { old.late({ [uid]: late + 5 * D }); cur.join({ [uid]: late }); }
    for (const rg of ['NA', 'EMEA']) {
      const strip = l => JSON.stringify(l.map(x => [x.week.key, x.pts, x.deck && x.deck.t, x.byTeam && Object.keys(x.byTeam).sort().filter(k => x.byTeam[k]).map(k => [k, x.byTeam[k]]), Object.keys(x.cards).sort().filter(k => x.cards[k]).map(k => [k, x.cards[k]]), x.champWin, x.missedWin]));
      const a = old.scoreManager(subs, wO, rg, uid), b = cur.scoreManager(subs, wN, rg, uid);
      n++; a.forEach(x => { pts += x.pts; });
      if (strip(a) !== strip(b)) { diff++; if (!first) first = uid + rg + '\n' + strip(a).slice(0, 600) + '\n' + strip(b).slice(0, 600); }
    }
  }
  check(diff === 0 && pts > 0, `with the group stage only, ${n} deck histories (${Math.round(pts)} points) score exactly as before` + (first ? ': ' + diff + ' differ\n' + first : ''));
}

// ---- 2: a made-up Swiss stage ----
const T = x => Date.parse(x), START = T('2026-12-30T03:00:00Z'), OPEN = T('2026-12-27T17:00:00Z'), LOCK = T('2027-01-11T04:59:00Z');
const st = (id, o) => Object.assign({ id, name: id + ' stage', start: null, end: null, open: null, lock: null, transfers: null, scoring: 'b2' }, o);
const GROUP = st('group', { start: '2026-11-18T03:00:00Z', lock: '2026-11-22T02:00:00Z', atLock: true, groupGames: true });
const swiss = o => st('swiss', Object.assign({ start: ISO(START), open: ISO(OPEN), lock: ISO(LOCK) }, o));
const R = rng(3), first = deck(cur, R, 'NA', T('2026-11-20T00:00:00Z')), firstIds = Object.values(first);
// swaps n players for others of the same role, keeping the deck valid; keep: ids that must stay
function swap(s, n, t, keep) {
  for (let tries = 0; tries < 9000; tries++) {
    const o = Object.assign({}, s), keys = Object.keys(o).filter(k => !(keep || []).includes(o[k])).sort(() => R() - .5).slice(0, n);
    keys.forEach(k => { const r = k.split('-')[0], had = Object.values(s).concat(Object.values(o)), pool = cur.players.filter(p => /-s4$/.test(p.id) && cur.region(p) === 'NA' && !had.includes(p.id) && (r === 'wild' || roleOf(p) === r)); o[k] = pool[Math.floor(R() * pool.length)].id; });
    if (Object.values(o).filter(x => !Object.values(s).includes(x)).length === n && cur.validDeck(o, t)) return o;
  }
  throw new Error('no swap');
}
// a series where each listed player gets kills k (nothing else scores the same way twice: points come from the site's own rules)
const game = (t, kills, url) => ({ region: 'NA', start: ISO(t), a: 'AAA', b: 'BBB', winner: 'AAA', url: url || 'https://pcmt.gg/events/s4-na/aaa-vs-bbb-s4-swiss-' + ISO(t).slice(0, 10), stats: Object.fromEntries(Object.entries(kills).map(([id, k]) => [id, [k, 0, 0, 0, 0, 0, 0, '']])), maps: [] });
const run = (stages, results, subs, now, uid) => {
  const A = rules(path.join(__dirname, 'league.js'), results, NEW); A.apply({ value: JSON.stringify({ stages }) });
  const l = A.scoreManager(subs, A.buildWeeks(now || LOCK + 60 * D), 'NA', uid);
  return { A, l, total: l.reduce((s, x) => s + x.pts, 0), stage: id => (l.stages.find(x => x.S.id === id) || {}).games || {} };
};
const X = firstIds[0], base = { t: T('2026-11-20T00:00:00Z'), slots: first, igl: null, name: '', region: 'NA' };
const list = (r, id, p) => (r.stage(id)[p] || []).map(g => g.t);

{ // which stage a game belongs to
  const A = run([GROUP, swiss()], [], []).A, id = (t, url) => { const s = A.of({ region: 'NA', start: ISO(t), url }); return s && s.id; };
  check(id(START) === 'swiss' && id(START - H) === 'group', 'a game counts for the stage running when it is played; the group stage stops when Swiss starts');
  check(id(T('2027-01-03T03:00:00Z'), 'https://pcmt.gg/events/s4-na/fnc-vs-wbg-s4-group-a-2027-01-03') === 'group', 'FNC vs WBG on Jan 2 counts for the group stage');
  check(A.of({ region: 'EMEA', start: ISO(START) }) === null, 'EMEA games are in no stage');
  const B = run([GROUP, swiss({ end: '2027-01-20T00:00:00Z' })], [], []).A;
  check(B.of({ region: 'NA', start: '2027-01-21T00:00:00Z' }) === null && A.of({ region: 'NA', start: '2027-03-01T00:00:00Z' }).id === 'swiss', 'an end date stops a stage; TBD keeps it running');
}
{ // locks
  const A = run([GROUP, swiss()], [], []).A, s = (t, j) => A.state(t, j);
  check(s(OPEN - H).locked && s(OPEN - H).until === OPEN, 'before the window: locked, and it says when decks open');
  check(!s(OPEN).locked && s(OPEN).lockAt === LOCK && !s(LOCK - 1).locked, 'decks are open for the whole window, also once Swiss has started');
  check(s(LOCK).locked && s(LOCK).until === null && s(LOCK).stage.id === 'swiss', 'they lock when it closes, until the stage ends (TBD: no date)');
  const J = LOCK + 2 * D; check(!s(J + H, J).locked && s(J + H, J).lockAt === J + 5 * D && s(J + 6 * D, J).locked, 'an account made after the lock gets 5 days');
  const Bf = OPEN + D; check(s(Bf + H, Bf).lockAt === LOCK, 'an account made during the window locks with everyone else');
  const C = run([GROUP, swiss({ end: '2027-01-20T00:00:00Z' })], [], []).A; check(C.state(T('2027-01-21T00:00:00Z')) === null, 'after the last stage ends, the weekly locks are back');
}
{ // games while decks are open score for the deck locked in when they start
  const s2 = swap(first, 1, OPEN + H), out = firstIds.find(i => !Object.values(s2).includes(i)), inn = Object.values(s2).find(i => !firstIds.includes(i));
  const g1 = START + H, g2 = START + 3 * D, sw = START + D;
  const res = [game(T('2026-12-01T03:00:00Z'), { [out]: 11, [inn]: 30 }, 'x-s4-group-a-1'), game(g1, { [out]: 10, [inn]: 40 }), game(g2, { [out]: 50, [inn]: 20 }), game(T('2027-01-03T03:00:00Z'), { [out]: 9, [inn]: 45 }, 'fnc-vs-wbg-s4-group-a-2027-01-03')];
  const r = run([GROUP, swiss()], res, [base, { t: sw, slots: s2, igl: null, name: '', region: 'NA' }]);
  check(JSON.stringify([list(r, 'swiss', out), list(r, 'swiss', inn)]) === JSON.stringify([[g1], [g2]]), 'a swapped-out player keeps the game played before the swap; the new one only scores after it');
  check(list(r, 'group', out).length === 2 && !list(r, 'group', inn).length, 'the group stage still scores the deck saved at its lock, the late group game included');
  const sp = k => run([GROUP], [game(START, { [X]: k })], []).A.seriesPoints(res[k]);
  const want = [res[0], res[3]].reduce((t, g) => t + r.A.seriesPoints(g)[out], 0) + r.A.seriesPoints(res[1])[out] + r.A.seriesPoints(res[2])[inn];
  check(Math.abs(r.total - want) <= 2, `the weeks add up: ${r.total} of ${want}`);
  const late = run([GROUP, swiss()], [game(LOCK + D, { [out]: 10, [inn]: 40 })], [base, { t: LOCK + H, slots: s2, igl: null, name: '', region: 'NA' }]);
  check(list(late, 'swiss', out).length === 1 && !list(late, 'swiss', inn).length, 'a save after the lock changes nothing');
}
{ // scoring options
  const ks = [10, 40, 20, 5, 30], res = ks.map((k, i) => game(START + H + i * 4 * D, { [X]: k }));
  const tot = (sc, igl) => { const r = run([GROUP, swiss({ scoring: sc })], res, [Object.assign({}, base, { igl: igl ? X : null })]); return r; };
  const p = (() => { const A = tot('b2').A; return res.map(g => A.seriesPoints(g)[X]).sort((a, b) => b - a); })(), sum = n => p.slice(0, n).reduce((a, b) => a + b, 0);
  [['b2', 2], ['b3', 3], ['b4', 4], ['w1', 5], ['w2', 5]].forEach(([k, n]) => check(tot(k).total === sum(n), `${k}: ${tot(k).total} points, their best ${n} of 5 games`));
  check(Math.abs(tot('b2', true).total - sum(2) * 1.5) <= 1.5, 'the IGL scores 1.5x');
  const A = tot('w2').A.W.PCMT_STAGES, b = A.block(START + 9 * D, 'NA');
  check(b.weeks === 2 && b.e - b.b === 14 * D && A.block(START, 'EMEA').weeks === 1, '2 gameweeks are shown together for NA only');
}
{ // transfers
  const a = swap(first, 2, OPEN + H), b = swap(a, 1, OPEN + 2 * H, firstIds), c = swap(b, 1, OPEN + 3 * H, firstIds);
  const S = (slots, t) => ({ t, slots, igl: null, name: '', region: 'NA' }), used = (n, subs) => { const A = run([GROUP, swiss({ transfers: n })], [], []).A, SW = A.W.PCMT_STAGES.list[1], v = A.saves(SW, subs); return [v.used, v.list.length]; };
  check(String(used(3, [base, S(a, OPEN + H), S(b, OPEN + 2 * H), S(c, OPEN + 3 * H)])) === '3,3', 'with 3 transfers, a 4th new player is refused and the deck before it stays');
  check(String(used(0, [base, S(a, OPEN + H)])) === '0,1' && String(used(null, [base, S(a, OPEN + H), S(b, OPEN + 2 * H)])) === '0,3', '0 transfers refuses any swap; unlimited refuses none');
  check(String(used(1, [S(first, OPEN + H), S(swap(first, 1, OPEN + 2 * H), OPEN + 2 * H)])) === '1,2', 'a first deck is free, then swaps count');
  check(String(used(0, [base, Object.assign(S(first, OPEN + H), { igl: X })])) === '0,2', 'moving the IGL tag is free');
}
{ // settings that can't be read
  const A = rules(path.join(__dirname, 'league.js'), [], NEW);
  [null, { value: 'x' }, { value: '{"stages":[{"id":"a"}]}' }].forEach(v => A.apply(v));
  check(A.W.PCMT_STAGES.list.length === 1 && A.W.PCMT_STAGES.list[0].id === 'group', 'unreadable settings leave the group stage in place');
}
console.log(bad ? bad + ' failed' : 'All stage checks passed'); process.exit(bad ? 1 : 0);
