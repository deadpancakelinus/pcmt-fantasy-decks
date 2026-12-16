// Shared helpers for reading PCMT.gg's JSON API (https://pcmt.gg/api/...):
//   /api/matches.json                  every event: { id, name, region: 'na' | 'emea', showmatch, status, url }
//   /api/matches/<event>.json          every match of that event (finished ones include their stats)
//   /api/matches/<event>/<match>.json  one match
// A match: { id, team1, team2, score1, score2, completed, bestOf, date, stage, maps, combinedStats, mapDetails, ... }.
const { execFileSync } = require('child_process');
const vm = require('vm');

const BASE = 'https://pcmt.gg';

// Downloads JSON with curl (it goes through the machine's proxy settings; Node's own fetch doesn't). Retries a few times,
// since PCMT.gg sometimes drops a connection.
function getJson(path) {
  const url = /^https?:/.test(path) ? path : BASE + path;
  const txt = execFileSync('curl', ['-sS', '--fail', '--max-time', '30', '--retry', '4', '--retry-delay', '10', '--retry-all-errors', url], { encoding: 'utf8', maxBuffer: 1 << 28 });
  return JSON.parse(txt);
}

function loadPlayers(playersJsText) {
  const ctx = { window: {} };
  vm.runInNewContext(playersJsText.replace(/var (PCMT_SITE_\w+)/g, 'window.$1'), ctx);
  return ctx.window.PCMT_SITE_PLAYERS;
}

const regionOf = event => (/-emea$/.test(event) ? 'EMEA' : /-na$/.test(event) ? 'NA' : '');
const pageUrl = (event, id) => BASE + '/events/' + event + '/' + id;

// One finished match -> one PCMT_RESULTS entry (same format the site and the server score).
// stats: { <player id>: [K, D, A, FK, ACS, KAST %, ADR, rating] }, maps: [{ map, a, b, k: { <player id>: kills }, t: { <team code>: [player ids] },
// s: { <player id>: [assists, first bloods] } }] (s from Nov 27 2026, for the Deck Breakdown page).
// PCMT.gg names map to player ids on the same team (name or id, any case, the backend's name, or NAME_ALIASES); anyone else
// is kept as "~" + name.
// PCMT.gg names that differ from the site's (lowercase PCMT.gg name -> player id). Easier: give the player their PCMT.gg
// name on the backend (Player prices) when a sync log says "not in the store: ~<name>" for a rostered player (not a sub;
// subs go on the backend's Subs tab). Both work, and the next sync moves that player's earlier games over too.
const NAME_ALIASES = { tawngay: 'tawn-s4', sting: 'stingray-s4', teklo: 'teklo-s4', paul: 'paul-s4', 'k 9': 'k9',
  pieta: 'pietamoon-s4', karitodorito: 'dorito-s4', calloushades: 'hades-s4' };
// Does PCMT.gg name n (lowercase) belong to player q? Its name, its id, a name it has on the backend (q.aka, Player
// prices: tools/pcmt-sync.js reads deck_players) or NAME_ALIASES.
function matches(q, n) {
  return String(q.name).toLowerCase() === n || q.id === n || q.id === NAME_ALIASES[n] || (q.aka || []).indexOf(n) >= 0;
}
function toResult(M, event, players) {
  if (!M.completed) throw new Error('Series is not finished yet.');
  if (!M.combinedStats || M.combinedStats.length < 2 || M.combinedStats.some(t => !t.players || t.players.length < 5)) throw new Error('Stats are missing for a team.');
  const key = (name, team) => {
    const n = String(name).toLowerCase();
    const p = players.find(q => q.team === team && matches(q, n));
    return p ? p.id : '~' + n;
  };
  const r1 = x => Math.round(x * 10) / 10;
  const stats = {};
  M.combinedStats.forEach(t => t.players.forEach(p => {
    stats[key(p.Player, t.team)] = [p.K, p.D, p.A, p.FK, Math.round(p.ACS), Math.round(p.KAST * 100), r1(p.ADR), p['R1.0']];
  }));
  const maps = (M.mapDetails || []).map(md => {
    const k = {}, s = {}, tm = {};
    (md.stats || []).forEach(t => (t.players || []).forEach(p => {
      const id = key(p.Player, t.team); k[id] = p.K; s[id] = [p.A || 0, p.FK || 0]; (tm[t.team] = tm[t.team] || []).push(id);
    }));
    return { map: md.name, a: md.score1, b: md.score2, k, s, t: tm };
  });
  return { region: regionOf(event), start: M.date, a: M.team1, b: M.team2, winner: M.score1 > M.score2 ? M.team1 : M.team2,
           url: pageUrl(event, M.id), stats, maps };
}

module.exports = { BASE, getJson, loadPlayers, regionOf, pageUrl, toResult, NAME_ALIASES, matches };
