// Checks the Swiss board (pickem-formats.js, F.swiss): plays whole Swiss stages with random pairings and results and makes
// sure every game lands in the right pool, 8 teams go through and 8 go out, and round 6 has two or three games.
//   node tools/swiss-test.js
const F = require('../pickem-formats.js');
let bad = 0;
const check = (ok, msg) => { if (!ok) { bad++; console.log('FAIL ' + msg); } };
const T = 'ABCD'.split('').flatMap(g => [1, 2, 3, 4].map(i => g + i));
const swap = Math.random;
let seen = {};
for (let run = 0; run < 2000; run++) {
  const S = []; let n = 0, t = 0;
  const play = (round, a, b, w) => { const s = { n: ++n, round, a, b, start: new Date(1.8e12 + t++ * 36e5).toISOString(), score: w === a ? [2, 0] : [1, 2] }; S.push(s); return s; };
  for (const g of 'ABCD') { const [a, b, c, d] = [1, 2, 3, 4].map(i => g + i), G = 'Group ' + g; play(G, a, b, a); play(G, c, d, c); play(G, a, c, a); play(G, b, d, b); play(G, b, c, swap() < .5 ? b : c); }
  let games = 0;
  for (let r = 0; r < 6; r++) {
    const W = F.swiss(S), rd = W.rounds[r];
    const by = {}; T.forEach(c => { const k = W.record[c].join('-'); (by[k] = by[k] || []).push(c); });
    const mix = l => l.map(x => [swap(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const pairs = [], open = rd.pools.reduce((m, p) => m + p.empty.length, 0);
    if (r === 0) for (const k of ['1-0', '0-1']) { const one = by[k].filter(c => /[14]/.test(c[1])), two = mix(by[k].filter(c => /[23]/.test(c[1]))); one.forEach((c, i) => pairs.push([c, two[i], k])); }
    else if (r === 4) { const h = mix(by['3-2']), l = mix(by['2-3']); pairs.push([h[0], l[0], '3-2 vs 2-3'], [h[1], h[2], '3-2'], [h[3], h[4], '3-2'], [l[1], l[2], '2-3'], [l[3], l[4], '2-3']); }
    else rd.pools.forEach(p => { const l = mix(by[p.key] || []); check(l.length % 2 === 0, 'odd pool ' + p.key); for (let i = 0; i < l.length; i += 2) pairs.push([l[i], l[i + 1], p.key]); });
    check(pairs.length === open, `round ${r + 1}: ${pairs.length} games for ${open} open boxes`);
    // names a round differently each time: the board goes by records, not by what the round is called
    const made = mix(pairs).map(([a, b, k]) => [play(['Swiss Stage', 'Swiss round ' + (r + 1), 'Swiss'][run % 3], a, b, swap() < .5 ? a : b), k]);
    games += made.length;
    const after = F.swiss(S);
    made.forEach(([s, k]) => check(after.rounds[r].pools.find(p => p.key === k).games.includes(s), 'game in the wrong pool ' + k));
    check(after.rounds[r].pools.every(p => !p.empty.length), 'boxes left over in round ' + (r + 1));
  }
  const W = F.swiss(S); check(W.through.length === 8 && W.out.length === 8, 'through ' + W.through.length + ', out ' + W.out.length);
  seen[games] = (seen[games] || 0) + 1;
}
check(Object.keys(seen).join() === '38,39', 'games played: ' + JSON.stringify(seen));
// NA Season 4 as it stands
global.window = {}; const B = new Function(require('fs').readFileSync(__dirname + '/../pickems.js', 'utf8') + ';return PCMT_PICKEMS')().find(b => b.id === 'na-s4');
const W = F.swiss(B.series), n1 = Object.values(W.record).filter(r => r[0] + r[1] >= 1).length + W.rounds[0].pools[0].undecided.length * 2;
check(n1 === 16, 'NA Season 4: all 16 teams on the board (' + n1 + ')');
console.log(bad ? bad + ' failed' : 'all ok', JSON.stringify(seen)); process.exit(bad ? 1 : 0);
