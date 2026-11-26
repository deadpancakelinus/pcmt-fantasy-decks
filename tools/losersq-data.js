// LosersQ season data: the current NA and EMEA seasons on PCMT.gg, their teams, groups, playoff bracket and players.
//
//   curl -sS https://pcmt.gg/stats -o /tmp/stats.html
//   node tools/losersq-data.js /tmp/stats.html            writes losersq-data.js (and losersq/maps.json)
//
// Run by the PCMT.gg sync, so LosersQ follows PCMT on its own: a new season, new teams or roster changes show up on the
// next run.
//   Season:   the latest NA and EMEA events on pcmt.gg/api/matches.json (not showmatches).
//   Teams:    the event page's "Participating Teams" (name and group); code, logo and colour from season-teams.js or
//             players.js (PCMT_SITE_TEAMS), or the code PCMT.gg uses in the event's matches.
//   Players:  the site's rosters (players.js): each current team's players, with their listed role. Their numbers are
//             this season's from pcmt.gg/stats, leaning on earlier seasons while they have few maps this season. Anyone
//             who played this season but isn't on a roster is in the pool as a sub.
//   Roles:    every map of this season and the last one (agent per player per map) -> each player's numbers per role.
//             Maps are kept in losersq/maps.json, so each run only downloads matches it hasn't seen.
//   Format:   groups as on PCMT.gg (a Bo3 round robin in each). Playoffs: the event's Pick'ems bracket when its seeds are
//             group places (A1 = winner of the first group); otherwise an 8-team double elimination from the groups.
// Writes the files only when something changed. Exits with an error, leaving them alone, if PCMT.gg looks wrong.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { execFileSync } = require('child_process');
const A = require('./pcmt-api.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'losersq-data.js');
const CACHE = path.join(ROOT, 'losersq', 'maps.json');
const statsPath = process.argv[2];
if (!statsPath) { console.error('usage: node tools/losersq-data.js <stats.html>'); process.exit(2); }

const ROLE_OF = {};
const AGENTS = {
  duelist: ['Jett', 'Reyna', 'Raze', 'Phoenix', 'Yoru', 'Neon', 'Iso', 'Waylay'],
  initiator: ['Sova', 'Breach', 'Skye', 'KAY/O', 'Fade', 'Gekko', 'Tejo'],
  controller: ['Brimstone', 'Viper', 'Omen', 'Astra', 'Harbor', 'Clove', 'Miks'],
  sentinel: ['Killjoy', 'Cypher', 'Sage', 'Chamber', 'Deadlock', 'Vyse', 'Veto']
};
Object.keys(AGENTS).forEach(role => AGENTS[role].forEach(a => { ROLE_OF[a.toLowerCase()] = role; }));
const AVG = { toxic: 0.93, acs: 195, kast: 70, dpr: 0.76, hs: 20 };   // a player with no numbers anywhere
const PAST_MAPS = 12;   // at most this many maps from earlier seasons lean on a player's numbers

const low = s => String(s || '').trim().toLowerCase();
const norm = s => low(s).replace(/[^a-z0-9]/g, '');   // names match ignoring case, spaces and symbols ("k 9" = "k9")
const unhtml = s => String(s).replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = s => unhtml(String(s).replace(/<[^>]*>/g, '')).trim();
const r2 = x => Math.round(x * 100) / 100;
const getText = p => execFileSync('curl', ['-sS', '--fail', '--max-time', '30', '--retry', '4', '--retry-delay', '10', '--retry-all-errors', A.BASE + encodeURI(p)], { encoding: 'utf8', maxBuffer: 1 << 28 });
function fail(msg) { console.error('losersq-data: ' + msg + '; not updating'); process.exit(1); }

function load(file, names) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/^var (\w+)/gm, 'window.$1'), ctx);
  return names.map(n => ctx.window[n]);
}
const [SITE_PLAYERS, SITE_TEAMS] = load('players.js', ['PCMT_SITE_PLAYERS', 'PCMT_SITE_TEAMS']);

// Players edited or added on the backend (deck_players), applied over players.js the way the site does (league.js
// applyDeckEdits), so LosersQ has the same rosters as The Deck. Read with the site's publishable key, like the site.
function sbRead(query) {
  if (process.env.PCMT_SB_FAKE) return JSON.parse(fs.readFileSync(process.env.PCMT_SB_FAKE, 'utf8'))[query.split('?')[0]] || [];   // tests
  const lg = fs.readFileSync(path.join(ROOT, 'tools', 'league.js'), 'utf8');
  const url = (lg.match(/var SB_URL = '([^']+)'/) || [])[1], key = (lg.match(/var SB_KEY = '([^']+)'/) || [])[1];
  if (!url || !key) throw new Error('no Supabase address in tools/league.js');
  return JSON.parse(execFileSync('curl', ['-sS', '--fail', '--max-time', '30', '-H', 'apikey: ' + key, '-H', 'Authorization: Bearer ' + key, url + '/rest/v1/' + query], { encoding: 'utf8' }));
}
try {
  const rows = sbRead('deck_players?select=id,name,team,region,role&order=id');
  (Array.isArray(rows) ? rows : []).forEach(d => {
    const row = { id: d.id, name: d.name, team: d.team, role: d.role };
    const p = SITE_PLAYERS.filter(x => x.id === d.id)[0];
    if (p) Object.assign(p, row); else SITE_PLAYERS.push(row);
  });
} catch (e) { console.warn('losersq-data: backend player edits skipped: ' + String(e.message || e).split('\n')[0]); }
const [SEASON_TEAMS] = load('season-teams.js', ['PCMT_SEASON_TEAMS']);
const [PICKEMS] = load('pickems.js', ['PCMT_PICKEMS']);

// ---------- pcmt.gg/stats: every season's row per player ----------
// Columns after the first four cells, as in tools/pcmt-stats.js: toxic, angus, acs, maps, rounds, k, d, a, kd, kda, kpr,
// dpr, apr, kast, adr, fk, fd, fkpr, fdpr, pm, hs, kmax.
const STATS = [];
for (const tr of fs.readFileSync(statsPath, 'utf8').match(/<tr class="group[\s\S]*?<\/tr>/g) || []) {
  const td = tr.match(/<td[\s\S]*?<\/td>/g) || [];
  if (td.length !== 26) continue;
  const n = td.slice(4).map(x => parseFloat(text(x).replace('%', '')));
  STATS.push({ name: text(td[1]), team: text(td[2]), season: text(td[3]), toxic: n[0], acs: n[2], maps: n[3], dpr: n[11], kast: n[13], hs: n[20] });
}
if (STATS.length < 100) fail('pcmt.gg/stats has only ' + STATS.length + ' player rows');

// ---------- maps: this season's and last season's, cached ----------
let cache = {};
try { cache = JSON.parse(fs.readFileSync(CACHE, 'utf8')); } catch (e) {}
const cacheBefore = JSON.stringify(cache);
function mapsOf(ev, matches) {   // [{ map, rounds, players: [[name, team, agent, R1.0, ACS, KAST %, D, HS %]] }]
  const out = [];
  matches.filter(m => m.completed).forEach(m => {
    const key = ev + '/' + m.id;
    if (!cache[key]) {
      let M;
      try { M = A.getJson('/api/matches/' + ev + '/' + m.id + '.json'); } catch (e) {
        // A finished match PCMT.gg has no page for (curl's HTTP error, exit 22) is remembered as empty, so it isn't asked for
        // every run.
        if (e.status === 22) cache[key] = [];
        else console.warn('losersq-data: skipped ' + key + ': ' + e.message.split('\n')[0]);
        return;
      }
      const maps = (M.mapDetails || []).map(md => {
        const rounds = (md.score1 || 0) + (md.score2 || 0);
        const players = [];
        (md.stats || []).forEach(t => (t.players || []).forEach(p => players.push([p.Player, t.team, p.Agent || '', r2(p['R1.0'] || 0), Math.round(p.ACS || 0), Math.round((p.KAST || 0) * 100), p.D || 0, Math.round((p['HS%'] || 0) * 100)])));
        return { map: md.name, rounds, players };
      }).filter(x => x.rounds && x.players.length);
      if (!maps.length) return;   // stats not up yet: try again next run
      cache[key] = maps;
    }
    cache[key].forEach(x => out.push(x));
  });
  return out;
}

// ---------- one region ----------
const events = A.getJson('/api/matches.json').filter(ev => !ev.showmatch && /^(na|emea)$/i.test(ev.region));
function season(region) {
  const list = events.filter(ev => ev.region.toUpperCase() === region).sort((a, b) => b.season - a.season);
  const cur = list[0], prev = list[1];
  if (!cur) fail('no ' + region + ' event on PCMT.gg');
  const matches = A.getJson(cur.url || '/api/matches/' + cur.id + '.json');
  const prevMatches = prev ? A.getJson(prev.url || '/api/matches/' + prev.id + '.json') : [];

  // Teams and groups from the event page.
  const html = getText('/events/' + cur.id);
  const part = html.slice(html.indexOf('Participating Teams'));
  const found = [];
  const re = /<a href="\/events\/[^"/]+\/teams\/[^"]+"[^>]*>([^<]+)<\/a>\s*<div[^>]*>\s*<img src="([^"]+)"[\s\S]*?<\/div>\s*<div[^>]*>([^<]*)<\/div>/g;
  let m;
  while ((m = re.exec(part))) found.push({ name: unhtml(m[1]).trim(), icon: unhtml(m[2]), group: unhtml(m[3]).trim() });
  if (found.length < 4) fail(cur.id + ': only ' + found.length + ' teams on the event page');

  const codeByName = {};
  matches.forEach(x => { codeByName[low(x.team1Name)] = x.team1; codeByName[low(x.team2Name)] = x.team2; });
  const evTeams = (SEASON_TEAMS.filter(e => e.event === cur.id)[0] || { teams: [] }).teams;
  const siteTeams = SITE_TEAMS.filter(t => t.region === region && !t.retired);
  const groupNames = [];
  const teams = found.map(f => {
    const st = evTeams.filter(t => low(t.name) === low(f.name))[0];
    const site = siteTeams.filter(t => low(t.name) === low(f.name))[0];
    const code = codeByName[low(f.name)] || (st && st.label) || (site && site.code);
    if (!code) fail(cur.id + ': no team code for ' + f.name);
    const g = /^Group\s+/i.test(f.group) ? f.group.replace(/^Group\s+/i, '') : (f.group || 'A');
    if (groupNames.indexOf(g) < 0) groupNames.push(g);
    return { code, name: f.name, color: (st && st.color) || (site && site.color) || '#ece8e1', logo: (st && st.logo) || (site && site.logo) || '', group: g };
  });
  const groups = groupNames.map((g, i) => ({ key: String.fromCharCode(65 + i), name: 'Group ' + g, teams: teams.filter(t => t.group === g).map(t => t.code) }));
  teams.forEach(t => { t.group = groups.filter(g => g.teams.indexOf(t.code) >= 0)[0].key; });
  const codes = teams.map(t => t.code);
  const groupBo = (matches.filter(x => /^Group/i.test(x.stage || ''))[0] || {}).bestOf || 3;

  // Playoffs: the event's Pick'ems bracket if it's seeded from group places, else the default.
  let bracket = null, bracketFrom = 'default';
  const pk = PICKEMS.filter(e => e.event === cur.id && e.series && e.series.length)[0];
  const seedOk = s => /^[A-Z]\d+$/.test(s) && groups.some(g => g.key === s.charAt(0) && +s.slice(1) <= g.teams.length);
  const ref = s => /^[WL]\d+$/.test(s) || seedOk(s);
  if (pk && pk.mode !== 'games' && pk.series.every(s => ref(s.a) && ref(s.b))) {
    bracket = pk.series.map(s => ({ n: s.n, round: s.round, a: s.a, b: s.b, bo: s.bo || 3 }));
    bracketFrom = 'pickems';
  } else if (groups.length >= 4) {   // top 2 of each of 4 groups
    const [a, b, c, d] = groups.map(g => g.key);
    bracket = [
      { n: 1, round: 'Upper quarterfinal', a: a + 1, b: b + 2 }, { n: 2, round: 'Upper quarterfinal', a: c + 1, b: d + 2 },
      { n: 3, round: 'Upper quarterfinal', a: b + 1, b: a + 2 }, { n: 4, round: 'Upper quarterfinal', a: d + 1, b: c + 2 },
      { n: 5, round: 'Upper semifinal', a: 'W1', b: 'W2' }, { n: 6, round: 'Upper semifinal', a: 'W3', b: 'W4' },
      { n: 7, round: 'Lower round 1', a: 'L1', b: 'L2' }, { n: 8, round: 'Lower round 1', a: 'L3', b: 'L4' },
      { n: 9, round: 'Lower round 2', a: 'W7', b: 'L6' }, { n: 10, round: 'Lower round 2', a: 'W8', b: 'L5' },
      { n: 11, round: 'Upper final', a: 'W5', b: 'W6' }, { n: 12, round: 'Lower semifinal', a: 'W9', b: 'W10' },
      { n: 13, round: 'Lower final', a: 'L11', b: 'W12', bo: 5 }, { n: 14, round: 'Grand final', a: 'W11', b: 'W13', bo: 5 }
    ].map(s => Object.assign({ bo: 3 }, s));
  } else {   // top 4 of each of 2 groups (NA Season 3's bracket)
    const [a, b] = [groups[0].key, (groups[1] || groups[0]).key];
    bracket = [
      { n: 1, round: 'Upper round 1', a: a + 2, b: b + 3 }, { n: 2, round: 'Upper round 1', a: b + 2, b: a + 3 },
      { n: 3, round: 'Upper semifinal', a: b + 1, b: 'W1' }, { n: 4, round: 'Upper semifinal', a: a + 1, b: 'W2' },
      { n: 5, round: 'Lower round 1', a: a + 4, b: 'L1' }, { n: 6, round: 'Lower round 1', a: b + 4, b: 'L2' },
      { n: 7, round: 'Lower round 2', a: 'L3', b: 'W6' }, { n: 8, round: 'Lower round 2', a: 'L4', b: 'W5' },
      { n: 9, round: 'Upper final', a: 'W3', b: 'W4' }, { n: 10, round: 'Lower semifinal', a: 'W7', b: 'W8' },
      { n: 11, round: 'Lower final', a: 'L9', b: 'W10', bo: 5 }, { n: 12, round: 'Grand final', a: 'W9', b: 'W11', bo: 5 }
    ].map(s => Object.assign({ bo: 3 }, s));
  }
  // Play order: a series only after the ones it waits on.
  const done = {}, order = [];
  let left = bracket.slice(), guard = 0;
  while (left.length && guard++ < 100) {
    left = left.filter(s => {
      const ok = [s.a, s.b].every(x => !/^[WL]\d+$/.test(x) || done[x.slice(1)]);
      if (ok) { order.push(s); done[s.n] = true; }
      return !ok;
    });
  }
  if (left.length) fail(cur.id + ': the playoff bracket refers to a series that never happens');
  bracket = order;

  // Maps and role numbers.
  const curMaps = mapsOf(cur.id, matches), prevMaps = prev ? mapsOf(prev.id, prevMatches) : [];
  const count = {};
  curMaps.forEach(x => { count[x.map] = (count[x.map] || 0) + 1000; });
  prevMaps.forEach(x => { count[x.map] = (count[x.map] || 0) + 1; });
  let pool = Object.keys(count).sort((x, y) => count[y] - count[x]).slice(0, 7);
  if (pool.length < 7) pool = pool.concat(['Lotus', 'Ascent', 'Haven', 'Split', 'Sunset', 'Pearl', 'Bind'].filter(x => pool.indexOf(x) < 0)).slice(0, 7);

  // Players: the site's rosters for these teams (this season's ids when a team has them, e.g. FNC's -s4 players).
  const suffix = new RegExp('-s' + cur.season + '$');
  const roster = [];
  codes.forEach(code => {
    let mine = SITE_PLAYERS.filter(p => p.team === code);
    if (region === 'NA' && mine.some(p => suffix.test(p.id))) mine = mine.filter(p => suffix.test(p.id));
    else if (region === 'EMEA') mine = mine.filter(p => !/-s\d+$/.test(p.id));
    mine.forEach(p => roster.push(p));
  });
  const seasonLabel = 'S' + cur.season + ' ' + region;
  const nameKey = p => [norm(p.name), norm(low(p.id).replace(/-(s\d+|emea)$/, ''))];
  const aliasTo = {};
  Object.keys(A.NAME_ALIASES).forEach(k => { aliasTo[A.NAME_ALIASES[k]] = k; });
  function keysOf(p) { const k = nameKey(p); if (aliasTo[p.id]) k.push(norm(aliasTo[p.id])); return k; }
  function statLine(keys, team) {
    const rows = STATS.filter(r => keys.indexOf(norm(r.name)) >= 0);
    const now = rows.filter(r => r.season === seasonLabel && (!team || r.team === team))[0] || rows.filter(r => r.season === seasonLabel)[0];
    const past = rows.filter(r => r.season !== seasonLabel && r.maps > 0);
    const pm = past.reduce((s, r) => s + r.maps, 0);
    const avg = f => pm ? past.reduce((s, r) => s + r[f] * r.maps, 0) / pm : AVG[f];
    const cm = now ? now.maps : 0, pw = Math.min(pm, PAST_MAPS);
    const mix = f => (cm || pw) ? ((now ? now[f] * cm : 0) + avg(f) * pw) / (cm + pw) : AVG[f];
    return { maps: cm, pastMaps: pm, sample: cm + pw, toxic: r2(mix('toxic')), acs: Math.round(mix('acs')), kast: Math.round(mix('kast')), dpr: r2(mix('dpr')), hs: Math.round(mix('hs')) };
  }
  const byKey = {}, players = [];
  roster.forEach(p => {
    const s = statLine(keysOf(p), p.team);
    const out = Object.assign({ id: p.id, name: p.name, team: p.team, role: low(p.role) || '' }, s);
    players.push(out);
    keysOf(p).forEach(k => { byKey[p.team + '|' + k] = out; byKey['*|' + k] = byKey['*|' + k] || out; });
  });
  // A name on PCMT.gg's maps that's a shortened (or longer) form of a rostered player's on that team, e.g. "Pieta" for
  // "pietamoon", counts as them when only one of the team's players fits.
  curMaps.forEach(x => x.players.forEach(r => {
    const k = norm(r[0]);
    if (k.length < 2 || byKey[r[1] + '|' + k]) return;
    const fits = players.filter(p => p.team === r[1] && keysOf(p).some(q => q.length >= 2 && (q.indexOf(k) === 0 || k.indexOf(q) === 0)));
    if (fits.length !== 1) return;
    byKey[r[1] + '|' + k] = fits[0];
    if (!fits[0].maps) Object.assign(fits[0], statLine(nameKey(fits[0]).concat([k]), r[1]));
  }));
  // Subs: played this season, not on a roster.
  const seen = {};
  curMaps.forEach(x => x.players.forEach(r => {
    const k = norm(r[0]);
    if (byKey[r[1] + '|' + k] || byKey['*|' + k] || seen[k]) return;
    seen[k] = true;
    const s = statLine([k]);
    const out = Object.assign({ id: 'sub-' + region.toLowerCase() + '-' + k, name: r[0], team: '', role: '', sub: true }, s);
    players.push(out); byKey['*|' + k] = out;
  }));
  // Role numbers per player from the maps (this season's team first, so a shared name on another team doesn't mix in).
  const tot = {};
  curMaps.concat(prevMaps).forEach(x => x.players.forEach(r => {
    const p = byKey[r[1] + '|' + norm(r[0])] || byKey['*|' + norm(r[0])], role = ROLE_OF[low(r[2])];
    if (!p || !role) return;
    const t = ((tot[p.id] = tot[p.id] || {})[role] = tot[p.id][role] || { maps: 0, rounds: 0, rt: 0, acs: 0, kast: 0, d: 0, agents: {} });
    t.maps++; t.rounds += x.rounds; t.rt += r[3] * x.rounds; t.acs += r[4] * x.rounds; t.kast += r[5] * x.rounds; t.d += r[6];
    t.agents[r[2]] = (t.agents[r[2]] || 0) + 1;
  }));
  const roles = {};
  Object.keys(tot).forEach(id => {
    roles[id] = {};
    Object.keys(tot[id]).forEach(role => {
      const t = tot[id][role];
      roles[id][role] = { maps: t.maps, toxic: r2(t.rt / t.rounds), acs: Math.round(t.acs / t.rounds), kast: Math.round(t.kast / t.rounds), dpr: r2(t.d / t.rounds),
        agents: Object.keys(t.agents).sort((a, b) => t.agents[b] - t.agents[a]) };
    });
  });
  // A sub's role: the one they played most this season.
  players.forEach(p => { if (!p.role && roles[p.id]) p.role = Object.keys(roles[p.id]).sort((a, b) => roles[p.id][b].maps - roles[p.id][a].maps)[0]; });
  if (players.filter(p => !p.sub).length < codes.length * 3) fail(cur.id + ': only ' + players.length + ' rostered players for ' + codes.length + ' teams');

  return {
    event: cur.id, title: cur.name, short: region + ' S' + cur.season, season: cur.season, region,
    teams: teams.map(t => ({ code: t.code, name: t.name, color: t.color, logo: t.logo, group: t.group })),
    groups, groupBo, bracket, bracketFrom, maps: pool,
    players: players.sort((a, b) => a.team.localeCompare(b.team) || a.name.localeCompare(b.name)), roles
  };
}

const data = { NA: season('NA'), EMEA: season('EMEA') };
const body = '// LosersQ seasons: the current NA and EMEA seasons on PCMT.gg (teams, groups, playoffs, players and their numbers).\n' +
  '// Written by tools/losersq-data.js in the PCMT.gg sync. Do not edit by hand.\n' +
  'var PCMT_LQ_DATA = ' + JSON.stringify(data) + ';\n';
let old = '';
try { old = fs.readFileSync(OUT, 'utf8'); } catch (e) {}
if (JSON.stringify(cache) !== cacheBefore) { fs.mkdirSync(path.dirname(CACHE), { recursive: true }); fs.writeFileSync(CACHE, JSON.stringify(cache) + '\n'); }
if (old === body) { console.log('no change'); process.exit(0); }
fs.writeFileSync(OUT, body);
['NA', 'EMEA'].forEach(r => {
  const d = data[r];
  console.log(r + ': ' + d.title + ', ' + d.teams.length + ' teams in ' + d.groups.length + ' groups, ' + d.players.filter(p => !p.sub).length + ' players + ' +
    d.players.filter(p => p.sub).length + ' subs, playoffs from ' + d.bracketFrom + ', maps ' + d.maps.join('/'));
});
