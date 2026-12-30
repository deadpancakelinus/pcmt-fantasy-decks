/* PCMT Fantasy Decks league layer: Discord sign-in (through Supabase), saved decks, scoring and the leaderboard.
 * Needs data.js (matches + results) and players.js (player list) loaded first.
 * Every page waits on window.PCMT_LEAGUE_READY before it draws (dc-lite.js), then reads the globals set here.
 */
(function () {
  'use strict';
  var SB_URL = 'https://wwrsavqipkxvdsxcemos.supabase.co';
  var SB_KEY = 'sb_publishable_e8v-uyAo4fnvwJCHUVA5FQ_LXR6yYM7';

  // ---------- pages waiting for launch (Oct 24 2026) ----------
  // MVP VS and LosersQ stay hidden until staff press Launch on backend.html (Pages tab), which marks them
  // launched in the site_pages table. Until then links to them are hidden for everyone (staff open them from the
  // backend), and anyone but staff and site admins who opens one is sent to Home. (mvp-vs.html has its own copy.)
  var LAUNCH_PAGES = { 'mvp-vs': ['mvp-vs'], losersq: ['losersq'], bets: [] };
  function launchId(path) {
    var f = String(path || '').split('/').pop().replace(/\.html$/, '') || 'index';
    for (var id in LAUNCH_PAGES) if (LAUNCH_PAGES[id].indexOf(f) >= 0) return id;
    return null;
  }
  (function () {
    var rules = [], d = document.documentElement;
    Object.keys(LAUNCH_PAGES).forEach(function (id) {
      LAUNCH_PAGES[id].forEach(function (f) { rules.push('html.pcmt-hide-' + id + ' a[href^="' + f + '.html"]:not([data-pcmt-keep])'); });
      rules.push('html.pcmt-hide-' + id + ':not(.pcmt-staff-view) [data-pcmt-launch="' + id + '"]');   // e.g. the MVP VS rules in the rule book
      d.classList.add('pcmt-hide-' + id);
    });
    var css = document.createElement('style');
    css.textContent = rules.join(',') + '{display:none!important}html.pcmt-gate body{visibility:hidden}';
    (document.head || d).appendChild(css);
    if (launchId(location.pathname)) d.classList.add('pcmt-gate');
  })();
  var pagesReq = null;   // the launch list, read once per page
  function launchList() {
    if (!pagesReq) pagesReq = fetch(SB_URL + '/rest/v1/site_pages?select=id,path,launched', { headers: { apikey: SB_KEY } })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return pagesReq;
  }
  function launchDecide() {
    return launchList().then(function (rows) {
      var d = document.documentElement, live = {};
      (rows || []).forEach(function (r) { if (r.launched) live[r.id] = true; });   // can't read it: everything stays hidden
      // Any other page staff took down on the backend (Pages tab): hidden from the menu, and closed to everyone but staff.
      var extra = [];
      (rows || []).forEach(function (r) {
        if (r.launched || LAUNCH_PAGES[r.id] || !r.path) return;
        var f = String(r.path).replace(/\.html$/, '');
        LAUNCH_PAGES[r.id] = [f];
        extra.push('html.pcmt-hide-' + r.id + ' a[href^="' + f + '.html"]:not([data-pcmt-keep])');
        d.classList.add('pcmt-hide-' + r.id);
      });
      if (extra.length) { var st = document.createElement('style'); st.textContent = extra.join(',') + '{display:none!important}'; (document.head || d).appendChild(st); }
      window.PCMT_LAUNCHED = live;
      Object.keys(LAUNCH_PAGES).forEach(function (id) { if (live[id]) d.classList.remove('pcmt-hide-' + id); });
      var here = launchId(location.pathname);
      if (!here || live[here] || window.PCMT_IS_ADMIN || window.PCMT_IS_STAFF) d.classList.remove('pcmt-gate');
      else location.replace('home.html');
    });
  }
  // Deck names: words that aren't allowed. Returns { bad, text } where text has each blocked word replaced by *.
  // Look-alike characters count (0=o, 1=i, 3=e, 4=a, 5=s, $=s, @=a ...), and spacing or dots between letters doesn't hide a word.
  // "ass", "pee" and short NSFW words (cum, sex, anal, dick, cock, rape ...) only count as whole words (or a few common compounds),
  // so class, pass, speed, assassin, document, sussex, canal, peacock, grape are fine. Oct 24 2026: penis and other NSFW words added.
  var PCMT_NAME_LEET = { '0': 'o', '1': 'i', '!': 'i', '|': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '8': 'b' };
  var PCMT_NAME_ANYWHERE = /f+u+c+k+|s+h+i+t+(?!ake)|p+o{2,}p+|p+i+s{2,}|f+a+g{2,}(?:o+t+)?|i+s+r+a+e+l+|p+e+n+i+s+|p+u+s{2,}y+|v+a+g+i+n+a+|d+i+l+d+o+|p+o+r+n+|b+l+o+w+j+o+b+|h+a+n+d+j+o+b+|j+i+z{2,}|c+u+n+t+(?!horpe)|w+h+o+r+e+|s+l+u+t+|n+i+g{2,}(?:e+r+|a+)|b+o{2,}b+|t+i+t{2,}(?:y+|i+e+s+)|t+i+t+s+|h+e+n+t+a+i+|m+a+s+t+u+r+b+a+t+|o+r+g+a+s+m+|b+i+t+c+h+|r+e+t+a+r+d+|n+s+f+w+|x{3,}|m+i+l+f+|n+i+p{2,}l+e+|t+e+s+t+i+c+l+e+|c+o+c+k+s+u+c+k+|c+u+m+s+h+o+t+|b+a+l{2,}s+a+c+k+|s+c+r+o+t+u+m+|c+l+i+t+o+r+i+s+/g;
  var PCMT_NAME_WORDS = [/^a+s{2,}(?:e?s|holes?|hats?|wipes?|clowns?|face)?$/, /^(?:dumb|bad|jack|smart|fat|kick|lame|big|half|hard|wise|dick|stupid)a+s{2,}(?:e?s)?$/, /^p+e{2,}(?:s|d|ing|pee)?$/,
  /^(?:c+o+c+k+s?|d+i+c+k+(?:s|h+e+a+d+s?)?|c+u+m+(?:s|m+i+n+g+)?|s+e+x+(?:y+|u+a+l+)?|a+n+a+l+|a+n+u+s+|h+o+r+n+y+|s+e+m+e+n+|r+a+p+e+(?:s|d)?|r+a+p+i+s+t+s?|n+u+d+e+s?|n+a+k+e+d+|b+o+n+e+r+s?|e+r+e+c+t+i+o+n+s?|t+h+o+t+s?|f+a+p+|h+o+e+s?|c+l+i+t+s?)$/];
  function pcmtCensorName(name) {
    name = String(name == null ? '' : name);
    var letters = '', at = [], spaced = '', hit = {};
    for (var i = 0; i < name.length; i++) {
      var c = name.charAt(i).toLowerCase();
      c = PCMT_NAME_LEET[c] || c;
      var isL = c >= 'a' && c <= 'z';
      if (isL) { letters += c; at.push(i); }
      spaced += isL ? c : ' ';
    }
    var m, k;
    PCMT_NAME_ANYWHERE.lastIndex = 0;
    while ((m = PCMT_NAME_ANYWHERE.exec(letters))) { for (k = 0; k < m[0].length; k++) hit[at[m.index + k]] = true; }
    var word = /[a-z]+/g;
    while ((m = word.exec(spaced))) {
      var w = m[0];
      if (PCMT_NAME_WORDS.some(function (re) { return re.test(w); })) for (k = 0; k < w.length; k++) hit[m.index + k] = true;
    }
    if (/^(?:a+s{2,}|p+e{2,})$/.test(letters)) at.forEach(function (i) { hit[i] = true; });   // "a s s", "p.e.e"
    var bad = Object.keys(hit).length > 0, text = '';
    for (i = 0; i < name.length; i++) text += hit[i] ? '*' : name.charAt(i);
    return { bad: bad, text: text };
  }
  window.PCMT_CENSOR_NAME = pcmtCensorName;
  var TOKEN_KEY = 'pcmt-auth';
  // Transfers are unlimited while the deck is unlocked (Oct 24 2026): change any players until the gameweek locks.
  var BUDGET = 100, TEAM_LIMIT = 2, TRANSFERS = Infinity, LOCK_LEAD_H = 6;
  var ROLES = ['duelist', 'controller', 'initiator', 'sentinel'];
  // Scoring (same as the Guide and setup/vp-setup.sql vp_series_points). toxic = places 1-3 by PCMT.gg's Toxic rating (RT).
  var SCORING = { kill: 1, per5MapKills: 1, assist: 0.5, firstBlood: 0.5, toxic: [3, 2, 1], topKast: 1, topAcs: 2, seriesScore: { '2-0': 2, '3-0': 3, '3-1': 1 }, mapWin: 1,
                  fourK: 1, fiveK: 3, flawless: 7, shutout: -5, zeroKillMap: -5, winBy4: 1, winBy10: 2, per50Adr: 1,
                  clutch: [1, 2, 6, 12] };   // clutch: 1v2, 1v3, 1v4, 1v5
  // 4Ks and 5Ks (entered on the backend) count from this gameweek on.
  var MULTI_FROM = Date.parse('2026-10-19T09:00:00Z');
  // Clutches (setup/clutches.sql, from Riot's match data) count for NA from Season 4 on.
  var CLUTCH_FROM = Date.parse('2026-11-18T00:00:00Z');
  // A series' clutches: { <player id>: [1v2s, 1v3s, 1v4s, 1v5s] }, or {} where they don't count.
  function clutchesOf(r) { return (r.clutch && String(r.region || 'NA').toUpperCase() === 'NA' && Date.parse(r.start) >= CLUTCH_FROM && r.clutch) || {}; }
  function clutchPts(c, S) { var t = 0; for (var i = 0; i < 4; i++) t += (+(c && c[i]) || 0) * S.clutch[i]; return t; }
  var DAY = 86400000;

  // ---------- defaults so pages always have something to read ----------
  window.PCMT_AUTH = { signedIn: false, name: '', initial: '?', label: 'Log in with Discord', href: 'login.html', avatar: '' };
  window.PCMT_LEAGUE_VALS = { total: '0', rank: '—', rankLabel: 'Rank —' };

  // ---------- small helpers ----------
  // Gameweeks (Oct 29 2026): Thursday 09:00 UTC (5:00 AM EDT) to the next Thursday. Before that they ran Monday to
  // Monday; the short week Mon Oct 26 - Thu Oct 29 bridges the two. Same as vp_week_start() in setup/vp-setup.sql.
  var THU_FROM = Date.parse('2026-10-29T09:00:00Z'), BRIDGE_FROM = Date.parse('2026-10-26T09:00:00Z');
  function weekStart(t) {
    if (t >= BRIDGE_FROM && t < THU_FROM) return BRIDGE_FROM;
    var local = new Date(t - 4 * 3600000);
    var dow = t >= THU_FROM ? (local.getUTCDay() + 3) % 7 : (local.getUTCDay() + 6) % 7;   // days since Thursday / Monday
    var b = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - dow, 9);
    if (b > t) b -= 7 * DAY;
    return b;
  }
  function weekEnd(b) { return weekStart(b + 7 * DAY); }
  // Calendar day in New York (days since 1970), for "Saturday or later" and "a Tuesday game".
  function etDay(t) {
    var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(t));
    var g = function (k) { return +p.filter(function (x) { return x.type === k; })[0].value; };
    return Math.round(Date.UTC(g('year'), g('month') - 1, g('day')) / DAY);
  }
  // When a gameweek's decks lock: Thursday morning (the week's start), unless its first game is on Saturday or later,
  // then 6 hours before that game. Weeks before the Thursday switch locked 6 hours before their first game.
  function weekLockAt(b, first) {
    if (b < THU_FROM) return first - LOCK_LEAD_H * 3600000;
    return etDay(first) - etDay(b) >= 2 ? first - LOCK_LEAD_H * 3600000 : b;
  }
  function weekKey(b) { return new Date(b).toISOString().slice(0, 10); }
  function role(p) { var r = String(p.role || '').split('/')[0]; return r === 'yoru' ? 'duelist' : r; }
  var PLAYERS = window.PCMT_SITE_PLAYERS || [];
  var BY_ID = {};
  PLAYERS.forEach(function (p) { BY_ID[p.id] = p; });
  // Prices: players.js has the starting price; price changes made on the PCMT Team backend (player_price_changes)
  // are loaded below. A deck's budget is checked with the prices from when it was saved (same as the VP payout).
  var BASE_PRICE = {}, PRICE_LOG = [];   // PRICE_LOG: [{ player, price (null = back to players.js), t }], oldest first
  PLAYERS.forEach(function (p) { BASE_PRICE[p.id] = p.price; });
  function priceAt(id, t) {
    var v = BASE_PRICE[id];
    for (var i = 0; i < PRICE_LOG.length && PRICE_LOG[i].t <= t; i++) if (PRICE_LOG[i].player === id) v = PRICE_LOG[i].price == null ? BASE_PRICE[id] : PRICE_LOG[i].price;
    return v;
  }
  var TWIN = window.PCMT_SITE_TWIN || {};
  var CHAMPS = window.PCMT_SITE_CHAMPS || {};
  var LOWEST = {};
  function findLowest() {
    var min = {};
    LOWEST = {};
    PLAYERS.forEach(function (p) { if (min[p.team] == null || p.price < min[p.team]) min[p.team] = p.price; });
    PLAYERS.forEach(function (p) { if (p.price === min[p.team]) LOWEST[p.id] = true; });
  }
  findLowest();
  // Players and teams edited or added on the backend (deck_players / deck_teams, setup/deck-edits-setup.sql): a row with
  // a players.js id changes that player's name, team, region, role and start price; any other id adds a player. Applied
  // to players.js's list in place (window.PCMT_SITE_PLAYERS), so every page and the scoring see the same players; the
  // server applies the same rows when it scores (deck_merge_players). The boards read window.PCMT_DECK_TEAMS and
  // window.PCMT_DECK_PLAYERS when they start (tools/wire.py).
  function applyDeckEdits(teams, rows) {
    window.PCMT_DECK_TEAMS = teams || [];
    window.PCMT_DECK_PLAYERS = rows || [];
    (rows || []).forEach(function (d) {
      var row = { id: d.id, name: d.name, team: d.team, role: d.role, price: +d.price };
      var p = BY_ID[d.id];
      if (p) { Object.assign(p, row); if (d.region) p.regions = [d.region]; else delete p.regions; }
      else { if (d.region) row.regions = [d.region]; PLAYERS.push(row); BY_ID[d.id] = row; }
      BASE_PRICE[d.id] = +d.price;
      // The PCMT champion trophy, set per player on the backend (Nov 17 2026); null leaves the site's own list.
      if (d.champ != null) { window.PCMT_CHAMP_EDITS = window.PCMT_CHAMP_EDITS || {}; window.PCMT_CHAMP_EDITS[d.id] = !!d.champ; if (d.champ) CHAMPS[d.id] = true; else delete CHAMPS[d.id]; }
    });
    if ((rows || []).length) findLowest();
  }

  // One series: { <player id>: points }. r.stats[id] = [K, D, A, FK, ACS, KAST, ADR, RT] (series totals),
  // r.maps = [{ map, a: rounds won by team a, b: rounds won by team b, k: { <player id>: kills on that map } }],
  // r.multi[id] = [4Ks, 5Ks], r.clutch[id] = [1v2s, 1v3s, 1v4s, 1v5s].
  function seriesPoints(r) {
    var out = {}, S = SCORING, st = r.stats || {}, ids = Object.keys(st), maps = r.maps || [];
    var num = function (x) { return +x || 0; }, has = function (x) { return x != null && x !== ''; };
    var mk = (Date.parse(r.start) >= MULTI_FROM && r.multi) || {};
    var top = function (i) { return Math.max.apply(null, ids.map(function (k) { return num(st[k][i]); })); };
    var topAcs = top(4), topKast = top(5);
    var rts = ids.filter(function (k) { return has(st[k][7]); }).map(function (k) { return +st[k][7]; });
    var won = { a: 0, b: 0 };
    maps.forEach(function (m) { if (num(m.a) > num(m.b)) won.a++; else if (num(m.b) > num(m.a)) won.b++; });
    var ws = r.winner === r.a ? 'a' : r.winner === r.b ? 'b' : null;   // series score bonus for the winners: 2-0, 3-0, 3-1
    var seriesBonus = ws ? S.seriesScore[won[ws] + '-' + won[ws === 'a' ? 'b' : 'a']] || 0 : 0;
    ids.forEach(function (k) {
      var x = st[k], p = BY_ID[k];
      if (!p) return; // not in the store
      var side = p.team === r.a ? 'a' : p.team === r.b ? 'b' : null;
      var pts = num(x[0]) * S.kill + num(x[2]) * S.assist + num(x[3]) * S.firstBlood;   // deaths don't score
      pts += Math.floor(num(x[6]) / 50) * S.per50Adr;
      if (has(x[7])) pts += S.toxic[rts.filter(function (v) { return v > +x[7]; }).length] || 0;   // ties share the place
      if (num(x[4]) === topAcs) pts += S.topAcs;   // ties: every tied player gets it
      if (num(x[5]) === topKast) pts += S.topKast;
      maps.forEach(function (m) {
        var mkills = m.k ? m.k[k] : null;
        if (has(mkills)) { pts += Math.floor(num(mkills) / 5) * S.per5MapKills; if (num(mkills) === 0) pts += S.zeroKillMap; }
        if (!side) return;
        var mine = num(m[side]), theirs = num(m[side === 'a' ? 'b' : 'a']), diff = mine - theirs;
        if (diff > 0) {
          pts += S.mapWin;
          if (theirs === 0) pts += S.flawless; else if (diff >= 10) pts += S.winBy10; else if (diff >= 4) pts += S.winBy4;
        } else if (diff < 0 && mine === 0) pts += S.shutout;
      });
      if (side && p.team === r.winner) pts += seriesBonus;
      var c = mk[k];
      if (c) pts += num(c[0]) * S.fourK + num(c[1]) * S.fiveK;
      pts += clutchPts(clutchesOf(r)[k], S);
      out[k] = Math.round(pts);   // whole points (Dec 5 2026)
    });
    return out;
  }

  // A deck counts only if it follows every rule.
  function deckIds(slots) { return Object.keys(slots || {}).map(function (k) { return slots[k]; }); }
  function validDeck(slots, t) {
    if (t == null) t = Date.now();
    if (!slots || typeof slots !== 'object') return false;
    var keys = Object.keys(slots), ids = deckIds(slots);
    if (ids.length !== ROLES.length * 2 + 3) return false;
    var seen = {}, cost = 0, teams = {};
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], id = slots[k], p = BY_ID[id];
      if (!p || seen[id] || (TWIN[id] && seen[TWIN[id]])) return false;
      seen[id] = true;
      var m = /^(duelist|controller|initiator|sentinel)-(1|2)$/.exec(k);
      if (m) { if (role(p) !== m[1]) return false; }
      else if (!/^wild-(1|2|3)$/.test(k)) return false;
      cost += priceAt(id, t);
      teams[p.team] = (teams[p.team] || 0) + 1;
      if (teams[p.team] > TEAM_LIMIT) return false;
    }
    return cost <= BUDGET + 1e-9;
  }
  // Why a deck can't be entered right now ('' = it can), in words for the player.
  // Patch 2.0 (Nov 17 2026): a deck is NA or EMEA, not both. New saves must stick to one region; decks saved before
  // keep scoring as they were (validDeck, which scoring uses, doesn't check this).
  var TEAM_REGION = null;
  function playerRegion(p) {
    if (p.regions && p.regions.length) return p.regions[0];
    if (!TEAM_REGION) {
      TEAM_REGION = {};
      (window.PCMT_SITE_TEAMS || []).forEach(function (t) { TEAM_REGION[t.code] = t.region || 'NA'; });
      (window.PCMT_DECK_TEAMS || []).forEach(function (t) { TEAM_REGION[t.code] = t.region || 'NA'; });
    }
    return TEAM_REGION[p.team] || 'NA';
  }
  function deckMixed(slots) {
    var seen = {};
    deckIds(slots).forEach(function (id) { if (BY_ID[id]) seen[playerRegion(BY_ID[id])] = true; });
    return Object.keys(seen).length > 1;
  }
  function canEnter(slots) { return validDeck(slots) && !deckMixed(slots); }
  function deckProblem(slots) {
    var ids = deckIds(slots), cost = 0, missing = false;
    if (deckMixed(slots)) return 'Your deck has NA and EMEA players. Decks are NA or EMEA only now (Patch Notes 2.0): swap players so they\'re all from one region, then lock it in again.';
    if (ids.length !== ROLES.length * 2 + 3) return 'Your deck needs all ' + (ROLES.length * 2 + 3) + ' players before it can be saved.';
    ids.forEach(function (id) { if (!BY_ID[id]) missing = true; else cost += priceAt(id, Date.now()); });
    if (missing) return 'A player in your deck isn\'t in the store any more. Swap them out, then lock in again.';
    if (cost > BUDGET + 1e-9) {
      var over = Math.round((cost - BUDGET) * 10) / 10;
      return 'Your deck is ' + over + ' over the ' + BUDGET + ' budget at today\'s prices (prices went up since you locked it in). It won\'t score points until it fits the budget: swap players, then lock it in again.';
    }
    return validDeck(slots) ? '' : 'Your deck breaks a rule (roles, or more than ' + TEAM_LIMIT + ' players from one team), so it can\'t be saved.';
  }
  var OVER_BUDGET_FROM = Date.parse('2026-11-13T01:10:00Z');
  function fitsBudget(slots, t) {
    var cost = 0;
    deckIds(slots).forEach(function (id) { if (BY_ID[id]) cost += priceAt(id, t); });
    return cost <= BUDGET + 1e-9;
  }
  function deckOverBudget(slots) {
    var ids = deckIds(slots), cost = 0;
    if (ids.length !== ROLES.length * 2 + 3) return false;
    ids.forEach(function (id) { if (BY_ID[id]) cost += priceAt(id, Date.now()); });
    return cost > BUDGET + 1e-9;
  }
  // A big red window over the deck while it's over budget (prices went up since it was locked in). "OK" hides it until
  // the next page load; it goes away for good once the deck fits the budget again. Kept on <body>, laid over the deck's
  // section, so The Deck's own re-renders never remove it.
  var obOn = false, obClosed = false, obEl = null, obTimer = null;
  function overBudgetWarn(on) {
    if (on === obOn) { if (on && !obEl && !obClosed) setTimeout(obPaint, 0); return; }
    obOn = on;
    if (!on) obClosed = false;
    obPaint();
  }
  function obPaint() {
    var h = document.getElementById('squad-h'), sec = h && h.closest('section');
    var show = obOn && !obClosed && sec;
    if (obOn && !obClosed && !sec) { setTimeout(obPaint, 200); return; }   // the deck isn't on the page yet
    if (!show) { if (obEl) { obEl.remove(); obEl = null; } clearInterval(obTimer); obTimer = null; return; }
    if (!obEl) {
      obEl = document.createElement('div');
      obEl.setAttribute('role', 'alertdialog');
      obEl.setAttribute('aria-label', 'Your deck needs relocking');
      obEl.style.cssText = 'position:absolute;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:22px;padding:min(140px,18vh) 28px 28px;box-sizing:border-box;' +
        'border-radius:14px;border:3px solid #ff5a5a;background:rgba(150,12,24,.94);box-shadow:0 0 0 1px rgba(0,0,0,.4),0 24px 60px rgba(150,12,24,.45);text-align:center;color:#fff';
      obEl.innerHTML = '<p style="margin:0;max-width:560px;font-family:\'Cabin Sketch\',cursive;font-weight:700;font-size:clamp(28px,5vw,46px);line-height:1.1">fantasy.pcmt.gg has been updated, please relock your deck ;)</p>' +
        '<button type="button" style="min-height:48px;padding:0 30px;border-radius:10px;border:2px solid #fff;background:#fff;color:#8a0c16;font-family:\'National Park\',system-ui,sans-serif;font-size:15px;font-weight:700;letter-spacing:.06em;cursor:pointer">OK</button>';
      obEl.querySelector('button').addEventListener('click', function () { obClosed = true; obPaint(); });
      document.body.appendChild(obEl);
      setTimeout(function () { try { obEl.querySelector('button').focus({ preventScroll: true }); } catch (e) {} }, 0);
    }
    var r = sec.getBoundingClientRect();
    obEl.style.left = (r.left + window.scrollX) + 'px'; obEl.style.top = (r.top + window.scrollY) + 'px';
    obEl.style.width = r.width + 'px'; obEl.style.height = Math.max(r.height, 260) + 'px';
    if (!obTimer) obTimer = setInterval(obPaint, 400);   // follows the deck as the page lays out
  }
  window.addEventListener('resize', function () { if (obEl) obPaint(); });
  // Patch 2.0: a deck with both NA and EMEA players gets this window (OK hides it until the next page load).
  var mxOn = false, mxClosed = false, mxEl = null;
  function mixedWarn(on) {
    if (on === mxOn && (!on || mxEl || mxClosed)) return;
    mxOn = on;
    if (!on || mxClosed) { if (mxEl) { mxEl.remove(); mxEl = null; } return; }
    if (mxEl || !document.body) return;
    mxEl = document.createElement('div');
    mxEl.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,9,10,.72)';
    var a = 'color:#a5dcdd;text-decoration:underline;text-underline-offset:3px';
    mxEl.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="mx-h" style="width:100%;max-width:560px;max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:16px;padding:26px 26px 22px;border-radius:14px;border:1px solid #3a4f53;background:#111a1c;color:#eaf4f4;box-shadow:0 24px 70px rgba(0,0,0,.55);font-family:\'National Park\',system-ui,sans-serif;line-height:1.55;font-size:15px">' +
      '<h2 id="mx-h" style="margin:0;font-family:\'Cabin Sketch\',cursive;font-weight:700;font-size:32px;line-height:1.1"><a href="home.html#patch-notes" style="color:#eaf4f4;text-decoration:underline;text-underline-offset:4px">Patch Notes 2.0</a></h2>' +
      '<p style="margin:0">Because of the scoring and schedule difference in the regions, users are now allowed either an NA deck or an EMEA deck, Not Both. We apologize for the inconvenience for the few that enjoy both the regions. If this is of genuine issue please use our <a href="home.html#comments" style="' + a + '">complaints box</a> to express your problems with this change.</p>' +
      '<p style="margin:0">The Season 4 NA scoring rules can be found in the <a href="guide.html" style="' + a + '">guide</a>.</p>' +
      '<button type="button" style="align-self:flex-end;min-height:48px;padding:0 28px;border-radius:10px;border:0;background:#a5dcdd;color:#000;font:inherit;font-weight:700;letter-spacing:.06em;cursor:pointer">OK</button></div>';
    mxEl.querySelector('button').addEventListener('click', function () { mxClosed = true; mxEl.remove(); mxEl = null; });
    mxEl.addEventListener('keydown', function (e) { if (e.key === 'Escape') { mxClosed = true; mxEl.remove(); mxEl = null; } });
    document.body.appendChild(mxEl);
    setTimeout(function () { try { mxEl.querySelector('button').focus(); } catch (e) {} }, 0);
  }
  // (Nov 17 2026: the one-time region switch window was replaced by two decks, NA and EMEA, the same day.)
  function transfersBetween(prevSlots, slots) {
    if (!prevSlots) return 0;
    var prev = {};
    deckIds(prevSlots).forEach(function (id) { prev[id] = true; });
    return deckIds(slots).filter(function (id) { return !prev[id]; }).length;
  }

  // ---------- gameweeks from the schedule and results ----------
  function buildWeeks(now) {
    var starts = [];
    (window.PCMT_MATCHES || []).concat(window.PCMT_RESULTS || []).forEach(function (m) { var t = Date.parse(m.start); if (!isNaN(t)) starts.push(t); });
    var weeks = {};
    starts.forEach(function (t) {
      var b = weekStart(t), w = weeks[b] || (weeks[b] = { b: b, e: weekEnd(b), key: weekKey(b), first: t, results: [] });
      if (t < w.first) w.first = t;
    });
    (window.PCMT_RESULTS || []).forEach(function (r) { var t = Date.parse(r.start); if (!isNaN(t)) weeks[weekStart(t)].results.push(r); });
    return Object.keys(weeks).map(function (k) { var w = weeks[k]; w.lockAt = weekLockAt(w.b, w.first); w.done = now >= w.e; w.locked = now >= w.lockAt; return w; })
      .sort(function (a, b) { return a.b - b.b; });
  }

  // ---------- NA deck stages (Dec 27 2026) ----------
  // Set on the backend's Seasons tab (site_settings 'na_stages', JSON { stages: [...] }); without it, the group stage below.
  // A stage: { id, name, start, end, open, lock, transfers, scoring, atLock, groupGames }
  //   start / end      games between these dates count (end null = TBD: it runs until a date is set or the next stage starts)
  //   open / lock      the transfer window: NA decks are open from open and lock at lock, whatever the weekly lock says
  //   transfers        how many players a deck can bring in during the window (null = unlimited)
  //   scoring          'b2' 'b3' 'b4': each player's best 2, 3 or 4 games. 'w1' 'w2': every game, added up per 1 or 2 gameweeks
  //   atLock           the group stage only: every game scores for the deck saved at the lock. Without it, a game scores for
  //                    the deck locked in when that game started, so a swap never picks up a game that was already played.
  //   groupGames       a group game (its PCMT.gg address says "-group-a-") belongs to this stage even after its end date
  // A game is a whole series. EMEA decks have no stages: every game counts, with the weekly locks.
  var NEW_USER_DAYS = 5;
  var STAGE_N = { b2: 2, b3: 3, b4: 4, w1: Infinity, w2: Infinity };
  var STAGES = [{ id: 'group', name: 'Group stage', start: Date.parse('2026-11-18T03:00:00Z'), end: null, open: null, lock: Date.parse('2026-11-22T02:00:00Z'),
                  transfers: null, scoring: 'b2', atLock: true, groupGames: true }];
  function applySeason(row) {
    var v = null, T = function (x) { var t = x ? Date.parse(x) : NaN; return isNaN(t) ? null : t; };
    try { v = row && row.value ? JSON.parse(row.value) : null; } catch (e) {}
    var list = ((v && v.stages) || []).map(function (x) {
      return { id: String(x.id || ''), name: String(x.name || 'Stage'), start: T(x.start), end: T(x.end), open: T(x.open), lock: T(x.lock),
               transfers: x.transfers == null || isNaN(+x.transfers) ? null : Math.max(0, Math.floor(+x.transfers)), scoring: STAGE_N[x.scoring] ? x.scoring : 'b2', atLock: !!x.atLock, groupGames: !!x.groupGames };
    }).filter(function (x) { return x.id && x.start && x.lock; }).sort(function (a, b) { return a.start - b.start; });
    if (list.length) STAGES = list;
    spCache = { n: -1, m: null };
  }
  // When a stage stops: its end date, or the next stage's start if that comes first (null = still running).
  function stageEnd(S) {
    var next = STAGES[STAGES.indexOf(S) + 1], a = S.end, b = next ? next.start : null;
    return a == null ? b : b == null ? a : Math.min(a, b);
  }
  // The stage a series belongs to, or null (EMEA, and NA games outside every stage).
  function stageOf(r) {
    var t = Date.parse(r.start), i;
    if (r.region !== 'NA' || isNaN(t)) return null;
    if (/-group-[a-z0-9]-/i.test(r.url || '')) for (i = STAGES.length - 1; i >= 0; i--) if (STAGES[i].groupGames && t >= STAGES[i].start) return STAGES[i];
    for (i = STAGES.length - 1; i >= 0; i--) { var S = STAGES[i], e = stageEnd(S); if (t >= S.start && (e == null || t < e)) return S; }
    return null;
  }
  // New users (Nov 22 2026): an account made after a stage's lock, while the stage runs, gets its own lock 5 days after
  // sign-up. JOINED comes from pcmt_late_locks() (setup/na-stages.sql); your own from your account.
  var JOINED = {};
  function stageLock(S, joined) {
    var e = stageEnd(S);
    return joined && joined >= S.lock && (e == null || joined < e) ? joined + NEW_USER_DAYS * 86400000 : S.lock;
  }
  // What an NA deck can do at time t: { locked, until, lockAt, stage }, or null when no stage applies (weekly locks).
  function stageState(t, joined) {
    var open = null, shut = null, until = null;
    STAGES.forEach(function (S, i) {
      var lk = stageLock(S, joined), e = stageEnd(S);
      if (e != null && t >= e) return;
      if (t < lk) { if (i === 0 || S.open == null || t >= S.open) open = S; else if (until == null || S.open < until) until = S.open; }
      else shut = S;
    });
    if (open) return { locked: false, until: null, lockAt: stageLock(open, joined), stage: open };
    if (!shut) return null;
    var end = stageEnd(shut);
    return { locked: true, until: until == null ? end : end == null ? until : Math.min(until, end), lockAt: stageLock(shut, joined), stage: shut };
  }
  // The stage whose games are being played at time t (null between stages).
  function stageNow(t) {
    for (var i = STAGES.length - 1; i >= 0; i--) { var e = stageEnd(STAGES[i]); if (t >= STAGES[i].start && (e == null || t < e)) return STAGES[i]; }
    return null;
  }
  // The gameweeks shown together: two while the stage counts every 2 gameweeks, else one. { b, e, weeks }
  function stageBlock(t, region) {
    var S = region === 'EMEA' ? null : stageNow(t), b = weekStart(t);
    if (!S || S.scoring !== 'w2') return { b: b, e: weekEnd(b), weeks: 1 };
    var from = weekStart(S.start), n = Math.floor((b - from) / (14 * DAY));
    return { b: from + n * 14 * DAY, e: from + (n + 1) * 14 * DAY, weeks: 2 };
  }
  // The stage the NA leaderboard is on: the latest one that has started. Everyone is at 0 when a stage starts; the board of
  // the stage before it is in History (Dec 27 2026).
  function boardStage(t) { for (var i = STAGES.length - 1; i > 0; i--) if (t >= STAGES[i].start) return STAGES[i]; return STAGES[0]; }
  // For sentences: "the Swiss stage", but "Stage 2" and "Playoffs" as they are.
  function stageLabel(S) { return /\bstage$/i.test(S.name) ? 'the ' + S.name.charAt(0).toUpperCase() + S.name.slice(1).toLowerCase() : S.name; }
  function stageRule(S) { var n = STAGE_N[S.scoring]; return n === Infinity ? 'Every game counts' + (S.scoring === 'w2' ? ', added up every 2 gameweeks' : '') : 'Each player scores their best ' + n + ' games'; }
  // For the pages (The Deck, Home, the leaderboard, Deck Breakdown and the backend).
  window.PCMT_STAGES = {
    get list() { return STAGES; }, of: function (r) { return stageOf(r); }, end: function (S) { return stageEnd(S); }, count: function (S) { return STAGE_N[S.scoring]; },
    state: function (t, joined) { return stageState(t, joined); }, now: function (t) { return stageNow(t); }, block: function (t, region) { return stageBlock(t, region); },
    board: function (t) { return boardStage(t); }, label: function (S) { return stageLabel(S); }, rule: function (S) { return stageRule(S); }, best: function (games, n) { return stageBestOf(games, n); }
  };
  // Games added on the backend's Schedule tab show straight away; the hourly sync then writes them into data.js (with
  // extra: <id>), and PCMT.gg takes them over once it posts them. A removed one with no result is hidden.
  function applyExtraGames(rows) {
    var M = window.PCMT_MATCHES = window.PCMT_MATCHES || [], R = window.PCMT_RESULTS || [];
    (rows || []).forEach(function (g) {
      var at = M.findIndex(function (m) { return m.extra === g.id; });
      if (g.removed) { if (at >= 0 && !M[at].url) M.splice(at, 1); return; }
      var t = Date.parse(g.start), near = function (m) { return ((m.a === g.a && m.b === g.b) || (m.a === g.b && m.b === g.a)) && Math.abs(Date.parse(m.start) - t) < 3 * 864e5; };
      if (at >= 0) { if (!M[at].url) Object.assign(M[at], { region: g.region, start: new Date(t).toISOString().replace('.000', ''), a: g.a, b: g.b, bo: g.bo }); return; }
      if (M.some(near) || R.some(near)) return;
      M.push({ region: g.region, start: new Date(t).toISOString().replace('.000', ''), a: g.a, b: g.b, bo: g.bo, hours: g.bo === 5 ? 4 : 3, extra: g.id });
    });
    M.sort(function (x, y) { return Date.parse(x.start) - Date.parse(y.start); });
    window.PCMT_SCHEDULE_ROWS = rows || [];
  }
  function inNaStage(r) { return !!stageOf(r); }
  // A list of games { t, pts, x } (x = the IGL's 1.5) cut to the n that score most.
  function stageBestOf(games, n) {
    var list = n === Infinity ? games : games.slice().sort(function (a, b) { return b.pts * (b.x || 1) - a.pts * (a.x || 1) || a.t - b.t; }).slice(0, n);
    var base = 0, pts = 0;
    list.forEach(function (g) { base += g.pts; pts += g.pts * (g.x || 1); });
    return { list: list, base: base, pts: pts };
  }
  var spCache = { n: -1, m: null };
  function seriesPointsOnce(r) {
    var res = window.PCMT_RESULTS || [];
    if (spCache.n !== res.length || !spCache.m) spCache = { n: res.length, m: new Map() };
    if (!spCache.m.has(r)) spCache.m.set(r, seriesPoints(r));
    return spCache.m.get(r);
  }
  // A manager's saves that count in a stage, oldest first, and the transfers they used in its window. The deck they had when
  // the window opened is free; after that each player brought in uses one, and a save that goes over the limit doesn't count.
  // Without a deck when the window opened, their first full deck is free.
  function stageSaves(S, subs, joined) {
    var lk = stageLock(S, joined), end = stageEnd(S), cap = end == null ? lk : Math.min(lk, end), used = 0, prev = null, out = [];
    subs.forEach(function (x) {
      if (x.t >= cap || !validDeck(x.slots, x.t)) return;
      if (S.transfers != null && S.open != null && x.t >= S.open && prev) {
        var n = transfersBetween(prev.slots, x.slots);
        if (used + n > S.transfers) return;
        used += n;
      }
      if (x.region) prev = x;   // (saves from before the two decks have no region: rebuilding from one is free)
      out.push(x);
    });
    return { list: out, used: used, last: prev, lock: lk, cap: cap };
  }
  // Decks kept from a finished stage (site_settings 'stage_decks_<stage id>', written by the backend once the stage is over):
  // { at, decks: { <manager id>: [{ from, t, slots, igl, name }] } }, from = the first game that deck counted for (0 = all),
  // slots null = nothing counted from there on. The stage is scored with these, so a player who changes team, role or price
  // later can't make a deck stop counting. The points themselves still come from the games, so corrected stats go in. A manager who has deleted their account is taken out of the copy by the backend.
  var KEPT = {};
  function applyKept(rows) {
    (rows || []).forEach(function (r) { try { var v = JSON.parse(r.value); if (v && v.decks) KEPT[String(r.key).replace(/^stage_decks_/, '')] = v; } catch (e) {} });
  }
  // A stage's copy, while it's good: made after the stage ended (a stage opened again counts from the saves again).
  function keptFor(S) { var c = KEPT[S.id], e = stageEnd(S); return c && e != null && Date.now() >= e && c.at >= e ? c : null; }
  // The copy to keep for a stage, from everyone's saves: { <manager id>: [...] } as above.
  function stageDecks(S) {
    var out = {}, times = (window.PCMT_RESULTS || []).filter(function (r) { return stageOf(r) === S; }).map(function (r) { return Date.parse(r.start); }).sort(function (a, b) { return a - b; });
    Object.keys(MANAGERS).forEach(function (uid) {
      var x = stageFor(S, MANAGERS[uid].subs.filter(function (y) { return !y.region || y.region === 'NA'; }), JOINED[uid], null), list = [], last = null;
      (S.atLock ? [0] : times).forEach(function (t) {
        var d = x.at(t);
        if (d === last) return;
        last = d; list.push(d ? { from: t, t: d.t, slots: d.slots, igl: d.igl, name: d.name } : { from: t, slots: null });
      });
      if (list.length) out[uid] = list;
    });
    return out;
  }
  // A manager's stage: at(t) = the deck a game starting at t scores for, and games = { <player id>: [{ t, r, pts, x }] }.
  function stageFor(S, subs, joined, uid) {
    var copy = uid && keptFor(S), kept = copy && (copy.decks[uid] || []), saves = kept ? null : stageSaves(S, subs, joined), games = {}, byGame = [];
    function at(t) {
      if (kept) { for (var k = kept.length - 1; k >= 0; k--) if (kept[k].from <= t) return kept[k].slots ? kept[k] : null; return null; }
      var by = S.atLock ? saves.cap : Math.min(t, saves.cap), d = null;
      for (var i = saves.list.length - 1; i >= 0 && !d; i--) if (saves.list[i].t < by) d = saves.list[i];
      return d && fitsBudget(d.slots, S.atLock ? saves.lock : Math.min(t, saves.lock)) ? d : null;   // over budget: it scores nothing
    }
    (window.PCMT_RESULTS || []).forEach(function (r) {
      if (stageOf(r) !== S) return;
      var t = Date.parse(r.start), d = at(t);
      if (!d) return;
      var sp = seriesPointsOnce(r), ids = deckIds(d.slots);
      byGame.push({ t: t, r: r, ids: ids });
      // A player can be in a kept deck twice (paul for panda, Dec 30 2026): each game then counts double, once per card.
      var times = {}; ids.forEach(function (id) { times[id] = (times[id] || 0) + 1; });
      Object.keys(times).forEach(function (id) { var c = times[id]; if (sp[id] != null) (games[id] || (games[id] = [])).push({ t: t, r: r, pts: sp[id] * c, x: id === d.igl ? (c + .5) / c : 1 }); });
    });
    return { S: S, at: at, games: games, byGame: byGame };
  }

  // For each manager: which deck counted each gameweek, and the points it scored. The deck that counts is the last valid
  // one saved before the week's lock (else the one from the week before). Entry: { week, deck, pts (IGL x1.5), byTeam,
  // cards: { <player id>: points } }.
  // Two decks (Nov 17 2026): with a region, only that region's saves (and older saves with no region, which count for
  // both) and that region's series are scored, and only NA has stages. Without one, every save and series.
  // Stage games: each gameweek a player adds what their stage total grew by, so the weeks add up to the stage total.
  function resultRegion(r) { return r.region === 'EMEA' ? 'EMEA' : 'NA'; }
  function scoreManager(subs, weeks, region, uid) {
    subs = subs.filter(function (x) { return !region || !x.region || x.region === region; }).sort(function (a, b) { return a.t - b.t; });
    var prev = null, out = [], joined = uid && JOINED[uid], stages = region === 'EMEA' ? [] : STAGES.map(function (S) { return stageFor(S, subs, joined, uid); });
    weeks.forEach(function (w) {
      if (!w.locked) return;
      var use = null;
      for (var i = subs.length - 1; i >= 0; i--) if (subs[i].t < w.lockAt && validDeck(subs[i].slots, subs[i].t)) { use = subs[i]; break; }
      if (!use) use = prev;
      if (use) prev = use;
      // From Nov 13 2026: a deck over the budget at the prices when the gameweek locks scores nothing that week (the red
      // "please relock your deck" window; the server does the same in vp_compute). Earlier gameweeks are unchanged.
      var regular = !!use && !(w.lockAt >= OVER_BUDGET_FROM && !fitsBudget(use.slots, w.lockAt));
      // The stages this gameweek touches: by date, or with a game of theirs in it (a late group game).
      var here = stages.filter(function (x) {
        var e = stageEnd(x.S);
        return (w.e > x.S.start && (e == null || w.b < e) && x.at(w.e)) || x.byGame.some(function (g) { return g.t >= w.b && g.t < w.e; });
      });
      if (!regular && !here.length) return;
      var pts = 0, byTeam = {}, cards = {}, earned = {}, byStage = {}, champWin = false, missedWin = false;
      function add(id, base, igl) {
        var p = BY_ID[id];
        pts += base * (id === igl ? 1.5 : 1);
        if (p) byTeam[p.team] = (byTeam[p.team] || 0) + base;
        cards[id] = (cards[id] || 0) + base;
        earned[id] = (earned[id] || 0) + base * (id === igl ? 1.5 : 1);
      }
      function flags(r, ids) {
        ids.forEach(function (id) {
          var p = BY_ID[id]; if (!p) return;
          if (p.team === r.winner && CHAMPS[id]) champWin = true;
          if (p.team === r.winner && LOWEST[id]) missedWin = true;
        });
      }
      if (regular) {
        var ids = deckIds(use.slots);
        w.results.forEach(function (r) {
          if (inNaStage(r) || (region && resultRegion(r) !== region)) return;
          var sp = seriesPoints(r);
          ids.forEach(function (id) { add(id, sp[id] || 0, use.igl); });
          flags(r, ids);
        });
      }
      here.forEach(function (x) {
        var n = STAGE_N[x.S.scoring], upTo = function (list, t) { return stageBestOf(list.filter(function (g) { return g.t < t; }), n); };
        Object.keys(x.games).forEach(function (id) {
          var a = upTo(x.games[id], w.b), z = upTo(x.games[id], w.e), p = BY_ID[id], d = z.base - a.base;
          pts += z.pts - a.pts;
          if (p && d) byTeam[p.team] = (byTeam[p.team] || 0) + d;
          cards[id] = (cards[id] || 0) + d;
          earned[id] = (earned[id] || 0) + z.pts - a.pts;
          byStage[x.S.id] = (byStage[x.S.id] || 0) + z.pts - a.pts;
        });
        x.byGame.forEach(function (g) { if (g.t >= w.b && g.t < w.e) flags(g.r, g.ids); });
      });
      // The deck shown for the week (leaderboard name and IGL): the latest stage's deck while one counts, since that's the
      // NA deck being scored (Nov 18 2026: it showed the deck locked in before that week's lock, often an older one).
      var top = here[here.length - 1], stage = top ? top.at(w.e) : null;
      out.push({ week: w, deck: stage || use, stageDeck: stage,
                 pts: Math.round(pts), byTeam: byTeam, cards: cards, earned: earned, byStage: byStage, champWin: champWin, missedWin: missedWin });
    });
    out.stages = stages;
    return out;
  }

  // One entry per gameweek from both decks' entries (NA and EMEA): cards, points and team points added together.
  function mergeScored(lists) {
    var by = {};
    lists.forEach(function (list) {
      (list || []).forEach(function (x) {
        var m = by[x.week.key];
        if (!m) { by[x.week.key] = { week: x.week, deck: x.deck, stageDeck: x.stageDeck, pts: x.pts, byTeam: Object.assign({}, x.byTeam), cards: Object.assign({}, x.cards), champWin: x.champWin, missedWin: x.missedWin }; return; }
        m.pts = Math.round(m.pts + x.pts);
        Object.keys(x.byTeam).forEach(function (t) { m.byTeam[t] = (m.byTeam[t] || 0) + x.byTeam[t]; });
        Object.keys(x.cards).forEach(function (id) { m.cards[id] = (m.cards[id] || 0) + x.cards[id]; });
        m.champWin = m.champWin || x.champWin; m.missedWin = m.missedWin || x.missedWin;
      });
    });
    return Object.keys(by).sort().map(function (k) { return by[k]; });
  }

  // ---------- Supabase over plain fetch ----------
  var session = null;
  function readSession() { try { return JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null'); } catch (e) { return null; } }
  function writeSession(s) { session = s; try { if (s) localStorage.setItem(TOKEN_KEY, JSON.stringify(s)); else localStorage.removeItem(TOKEN_KEY); } catch (e) {} }
  function headers(extra) {
    var h = { apikey: SB_KEY, 'Content-Type': 'application/json' };
    if (session && session.access_token) h.Authorization = 'Bearer ' + session.access_token;
    return Object.assign(h, extra || {});
  }
  // Lists: the API returns at most 1,000 rows per request, so read them in pages until a page comes back empty.
  // Each list needs a stable order (an order= in the path) so pages don't overlap.
  function apiAll(path) {
    var base = path.replace(/([?&])limit=\d+(&|$)/, '$1').replace(/[?&]$/, ''), sep = base.indexOf('?') >= 0 ? '&' : '?', out = [];
    function next(off, n) {
      return api(base + sep + 'limit=1000&offset=' + off).then(function (rows) {
        rows = Array.isArray(rows) ? rows : [];
        out = out.concat(rows);
        return rows.length && n < 200 ? next(off + rows.length, n + 1) : out;
      });
    }
    return next(0, 0);
  }
  function api(path, opts) {
    opts = opts || {};
    return fetch(SB_URL + path, { method: opts.method || 'GET', headers: headers(opts.headers), body: opts.body ? JSON.stringify(opts.body) : undefined, keepalive: !!opts.keepalive })
      .then(function (res) {
        return res.text().then(function (txt) {
          var data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
          if (!res.ok) {
            var msg = (data && (data.message || data.msg || data.error_description)) || ('Request failed (' + res.status + ')');
            if (!session && opts.method && opts.method !== 'GET' && (res.status === 401 || res.status === 403)) msg = 'Your login ran out. Log in again, then try once more.';
            var err = new Error(msg); err.status = res.status; throw err;
          }
          return data;
        });
      });
  }
  // Discord display name first, then the username; skip names with no letters or numbers (like "...").
  function pickName(md) {
    var c = [md.custom_claims && md.custom_claims.global_name, md.full_name, md.name, md.user_name, md.preferred_username];
    for (var i = 0; i < c.length; i++) {
      var n = String(c[i] || '').replace(/#0$/, '').trim();
      if (/[\p{L}\p{N}]/u.test(n)) return n.slice(0, 40);
    }
    return 'Manager';
  }
  function takeRedirectTokens() {
    var h = location.hash || '';
    if (h.indexOf('access_token=') < 0) {
      if (/error_description=/.test(h)) { var q0 = new URLSearchParams(h.slice(1)); window.PCMT_LOGIN_ERROR = q0.get('error_description'); history.replaceState(null, '', location.pathname + location.search); }
      return;
    }
    var q = new URLSearchParams(h.slice(1));
    writeSession({ access_token: q.get('access_token'), refresh_token: q.get('refresh_token'), expires_at: Date.now() + (+q.get('expires_in') || 3600) * 1000 });
    history.replaceState(null, '', location.pathname + location.search);
  }
  // Every open tab shares one login. A refresh gives a new refresh token and retires the old one, so a tab that has been
  // open a while takes the login another tab already refreshed instead of refreshing with the retired one (which fails
  // and used to log every tab out).
  function newerStored() {
    var s = readSession();
    return s && s.access_token && (!session || (s.refresh_token !== session.refresh_token && s.expires_at > session.expires_at)) ? s : null;
  }
  function refreshIfNeeded() {
    var s = newerStored(); if (s) session = s;
    if (!session) return Promise.resolve();
    if (session.expires_at - Date.now() > 120000) return Promise.resolve();
    var used = session.refresh_token;
    return fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: used }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && d.access_token) return writeSession({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000 });
        var now = readSession();
        if (now && now.access_token && now.refresh_token !== used) session = now; else writeSession(null);
      })
      .catch(function () {});
  }

  // ---------- toast ----------
  function toast(msg) {
    var el = document.getElementById('pcmt-toast');
    if (!el) {
      el = document.createElement('div'); el.id = 'pcmt-toast'; el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483600;max-width:min(560px,calc(100% - 32px));padding:14px 18px;border-radius:10px;background:#172124;border:1px solid #a5dcdd;color:#eaf4f4;font:500 14px/1.45 "National Park",system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.6);transition:opacity .3s;';
      document.body.appendChild(el);
    }
    el.textContent = msg; el.style.opacity = '1';
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.style.opacity = '0'; }, 5000);
  }

  // ---------- the league API used by the pages ----------
  var me = null, mySubs = [], myScored = [], myStages = null, lastSubmittedBy = {}, submitting = false, pendingBy = {}, retryBy = {}, pendingTimer = null, sendAgain = false;
  // ---------- saved leaderboards and other managers' decks (Dec 27 2026) ----------
  // Filled by load() on the pages that read every deck: { subs, name, avatar, scored: { NA, EMEA } } by manager.
  var MANAGERS = {}, WEEKS = [];
  // The backend changes stages without reloading the page: score everyone's NA deck again.
  function rescoreNA() { Object.keys(MANAGERS).forEach(function (uid) { MANAGERS[uid].scored.NA = scoreManager(MANAGERS[uid].subs, WEEKS, 'NA', uid); }); }
  function managerRow(uid) { var m = MANAGERS[uid]; return { id: uid, manager: m.name, avatar: m.avatar, me: !!me && uid === me.id }; }
  // The gameweek Season 4 started in. Fixed, so editing the stages can't move where the BETA board stops.
  var SEASON4_KEY = weekKey(weekStart(Date.parse('2026-11-18T03:00:00Z')));
  // Leaderboards that are over: each NA stage once it ends (its own points only) and the board from before stages, when
  // one deck scored in both regions. Worked out from the same saves and games as the live leaderboard, so nothing has to
  // be copied. { id, name, sub, from, to, left: games still to come, rows: [{ id, manager, avatar, squad, igl, total }] }
  function savedBoards(now) {
    var out = [], ids = Object.keys(MANAGERS);
    function finish(b) {
      b.rows = b.rows.filter(function (r) { return r.total > 0; }).sort(function (a, z) { return z.total - a.total || a.manager.localeCompare(z.manager); });
      var rank = 0, last = null;
      b.rows.forEach(function (r, i) { if (r.total !== last) { rank = i + 1; last = r.total; } r.rank = rank; });
      if (b.rows.length) out.push(b);
    }
    function row(uid, deck, total) {
      var p = deck && BY_ID[deck.igl];
      return Object.assign(managerRow(uid), { squad: deck && deck.name ? pcmtCensorName(deck.name).text : '—', igl: p ? p.name : '—', total: total });
    }
    STAGES.forEach(function (S) {
      var e = stageEnd(S);
      if (e == null || now < e) return;
      finish({ id: S.id, name: S.name, sub: 'NA decks', from: S.start, to: e, rule: stageRule(S), region: 'NA',
        left: (window.PCMT_MATCHES || []).filter(function (m) { return stageOf(Object.assign({}, m, { region: m.region || 'NA' })) === S && Date.parse(m.start) > now; }),
        rows: ids.map(function (uid) {
          var sc = MANAGERS[uid].scored.NA, x = (sc.stages || []).filter(function (y) { return y.S === S; })[0], total = 0;
          sc.forEach(function (w) { total += Math.round(w.byStage[S.id] || 0); });
          return row(uid, x && x.at(e), total);
        }) });
    });
    out.reverse();
    var key = SEASON4_KEY, old = WEEKS.filter(function (w) { return w.key < key && w.results.length; });
    if (old.length) finish({ id: 'first', name: 'BETA', sub: 'One deck for NA and EMEA', from: Date.parse(old[0].results.map(function (r) { return r.start; }).sort()[0]), to: old[old.length - 1].e, rule: 'Every game counts', region: null, left: [],
      rows: ids.map(function (uid) {
        var sc = MANAGERS[uid].first || (MANAGERS[uid].first = scoreManager(MANAGERS[uid].subs.filter(function (x) { return !x.region; }), old, null, uid)), total = 0;
        sc.forEach(function (w) { total += w.pts; });
        return row(uid, sc.length ? sc[sc.length - 1].deck : null, total);
      }) });
    return out;
  }
  // A manager's deck for the window on the leaderboard and in History. board: a saved board's id (the deck that board ended
  // with), or null for the live leaderboard: their newest saved deck, even before it starts scoring.
  // { manager, avatar, squad, note, total, players: [{ slot, id, name, team, logo, color, role, igl, pts }], gone: [...] }
  function managerDeck(uid, region, board, now) {
    var m = MANAGERS[uid]; if (!m) return null;
    var deck = null, earned = {}, total = 0, note = '';
    function add(sc, ok) { sc.forEach(function (w) { if (!ok(w)) return; total += w.pts; Object.keys(w.earned).forEach(function (id) { earned[id] = (earned[id] || 0) + w.earned[id]; }); }); }
    function fromStage(x) {
      Object.keys(x.games).forEach(function (id) { earned[id] = stageBestOf(x.games[id], STAGE_N[x.S.scoring]).pts; });
      m.scored.NA.forEach(function (w) { total += Math.round(w.byStage[x.S.id] || 0); });
    }
    if (board === 'first') {
      var f = m.first || []; add(f, function () { return true; }); deck = f.length ? f[f.length - 1].deck : null;
    } else if (board) {
      var x = (m.scored.NA.stages || []).filter(function (y) { return y.S.id === board; })[0]; if (!x) return null;
      deck = x.at(stageEnd(x.S) || now);
      fromStage(x);
    } else {
      var sc = m.scored[region];
      if (region === 'NA') {
        var S = boardStage(now), st = sc.stages.filter(function (y) { return y.S === S; })[0], t = S.start;
        (window.PCMT_MATCHES || []).concat(window.PCMT_RESULTS || []).forEach(function (r) { var a = Date.parse(r.start); if (a <= now && a > t && stageOf(Object.assign({}, r, { region: r.region || 'NA' })) === S) t = a; });
        deck = st.at(S.atLock ? now : t);
        fromStage(st);
      } else { add(sc, function () { return true; }); deck = sc.length ? sc[sc.length - 1].deck : null; }
      var newest = null;
      m.subs.forEach(function (y) { if (y.t <= now && (!y.region || y.region === region) && (!newest || y.t >= newest.t) && validDeck(y.slots, y.t)) newest = y; });
      if (newest && (!deck || newest.t > deck.t)) {
        var same = deck && deck.igl === newest.igl && deckIds(deck.slots).sort().join() === deckIds(newest.slots).sort().join();
        if (!same) note = 'This is their newest deck. It isn’t scoring yet' + (deck ? ', so the points here are from the deck before it.' : '.');
        deck = newest;
      }
    }
    if (!deck) return Object.assign(managerRow(uid), { squad: '', players: [], gone: [], total: total, note: 'No deck yet. It shows here once they lock one in.' });
    function player(id, slot) {
      var p = BY_ID[id] || { name: id, team: '' }, t = teamCard(p);
      return { slot: slot, id: id, name: p.name, team: p.team, logo: t.logo || '', color: t.color || '', role: String(p.role || '').split('/')[0], igl: id === deck.igl, pts: earned[id] || 0 };
    }
    var copies = {}; deckIds(deck.slots).forEach(function (id) { copies[id] = (copies[id] || 0) + 1; });
    var inDeck = {}, players = DECK_SLOTS.filter(function (k) { return deck.slots[k]; }).map(function (k) { inDeck[deck.slots[k]] = true; var c = player(deck.slots[k], k.split('-')[0]); c.pts /= copies[c.id]; return c; });
    return Object.assign(managerRow(uid), { squad: deck.name ? pcmtCensorName(deck.name).text : '', total: total, note: note, players: players,
      gone: Object.keys(earned).filter(function (id) { return !inDeck[id] && Math.abs(earned[id]) > .01; }).map(function (id) { return player(id, ''); }).sort(function (a, b) { return b.pts - a.pts; }) });
  }
  var DECK_SLOTS = ['duelist-1', 'duelist-2', 'controller-1', 'controller-2', 'initiator-1', 'initiator-2', 'sentinel-1', 'sentinel-2', 'wild-1', 'wild-2', 'wild-3'];
  var teamCards = null;
  function teamCard(p) {
    if (!teamCards) {
      teamCards = {};
      (window.PCMT_SITE_TEAMS || []).forEach(function (t) { var k = t.code; if (!teamCards[k] || !t.retired) teamCards[k] = { logo: t.logo, color: t.color, name: t.name }; });
      (window.PCMT_DECK_TEAMS || []).forEach(function (t) { var x = teamCards[t.code] || (teamCards[t.code] = {}); if (t.logo) x.logo = t.logo; if (t.color) x.color = t.color; });
      (window.PCMT_SEASON_TEAMS || []).forEach(function (s) { (s.teams || []).forEach(function (t) { var x = teamCards[t.label] || (teamCards[t.label] = {}); if (!x.logo && t.logo) x.logo = t.logo; }); });
    }
    return teamCards[p.team] || {};
  }

  var L = window.PCMT_LEAGUE = {
    get signedIn() { return !!me; },
    get myId() { return me ? me.id : null; },
    api: function (path, opts) { return refreshIfNeeded().then(function () { return api(path, opts); }); },
    apiAll: function (path) { return refreshIfNeeded().then(function () { return apiAll(path); }); },
    applySubs: function (rows, results) { return applySubs(rows, results); },   // backend.html, Subs tab
    // Deck Breakdown page: the scoring, the scoring event by event, and the NA stage
    seriesPoints: function (r) { return seriesPoints(r); },
    seriesBreakdown: function (r, id) { return seriesBreakdown(r, id); },
    get events() { return BD_EVENTS; },
    inNaStage: function (r) { return inNaStage(r); },
    player: function (id) { return BY_ID[id] || null; },
    get players() { return PLAYERS; },
    // backend.html, Patch notes tab: puts a picture (a Blob) in the public site-images bucket; gives back its address.
    uploadImage: function (name, blob) {
      return refreshIfNeeded().then(function () {
        return fetch(SB_URL + '/storage/v1/object/site-images/' + name, { method: 'POST', headers: Object.assign(headers(), { 'Content-Type': blob.type, 'cache-control': '31536000' }), body: blob });
      }).then(function (res) {
        if (!res.ok) return res.text().then(function (t) { var m = t; try { m = JSON.parse(t).message || t; } catch (e) {} throw new Error(m || ('upload failed (' + res.status + ')')); });
        return SB_URL + '/storage/v1/object/public/site-images/' + name;
      });
    },
    applyStages: function (row) { applySeason(row); rescoreNA(); },   // backend.html, Seasons tab
    applyKept: function (rows) { applyKept(rows); rescoreNA(); },
    // backend.html, Decks tab: a deck's price at time t, and why it breaks a rule ('' = it scores).
    priceAt: function (id, t) { return priceAt(id, t); },
    deckCost: function (slots, t) { var c = 0; deckIds(slots).forEach(function (id) { if (BY_ID[id]) c += priceAt(id, t); }); return c; },
    deckProblem: function (slots, t) {
      var keys = Object.keys(slots || {}), seen = {}, teams = {}, cost = 0;
      if (keys.length !== ROLES.length * 2 + 3) return 'The deck doesn\'t have ' + (ROLES.length * 2 + 3) + ' players.';
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i], id = slots[k], p = BY_ID[id];
        if (!p) return id + ' isn\'t a player on the site.';
        if (seen[id] || (TWIN[id] && seen[TWIN[id]])) return p.name + ' is in the deck twice.';
        seen[id] = true;
        var m = /^(duelist|controller|initiator|sentinel)-(1|2)$/.exec(k);
        if (m && role(p) !== m[1]) return p.name + ' isn\'t a ' + m[1] + '.';
        cost += priceAt(id, t);
        teams[p.team] = (teams[p.team] || 0) + 1;
        if (teams[p.team] > TEAM_LIMIT) return 'More than ' + TEAM_LIMIT + ' players from ' + p.team + '.';
      }
      return cost > BUDGET + 1e-9 ? 'Over budget: ' + (Math.round(cost * 10) / 10) + ' of ' + BUDGET + '.' : '';
    },
    budget: BUDGET,
    weekStart: function (t) { return weekStart(t); }, weekEnd: function (b) { return weekEnd(b); },
    // The next weekly (EMEA) deck lock after t: the coming gameweek's lock (backend dashboard).
    nextWeekLock: function (t) {
      var b = weekStart(t), all = (window.PCMT_MATCHES || []).concat(window.PCMT_RESULTS || []);
      for (var i = 0; i < 3; i++, b = weekEnd(b)) {
        var first = all.map(function (m) { return Date.parse(m.start); }).filter(function (x) { return x >= b && x < weekEnd(b); }).sort(function (x, y) { return x - y; })[0];
        var at = weekLockAt(b, first == null ? b : first);
        if (at > t) return at;
      }
      return null;
    },
    // Saves a Pick'ems pick (winner = team code, null clears it). The server checks the lock, the teams and the score.
    savePick: function (event, series, winner, win, lose) {
      if (!me) return Promise.reject(new Error('Log in with Discord to make picks.'));
      return refreshIfNeeded().then(function () {
        return api('/rest/v1/rpc/save_pick', { method: 'POST', body: { p_event: event, p_series: series, p_winner: winner, p_win: win == null ? null : win, p_lose: lose == null ? null : lose } });
      }).then(function () {
        var mine = window.PCMT_MY_PICKS[event] = window.PCMT_MY_PICKS[event] || {};
        if (winner) mine[series] = { winner: winner, win: win, lose: lose }; else delete mine[series];
      });
    },
    // Saves your whole Pick'ems bracket at once: picks = { <series n>: <team code> }. Replaces your earlier picks.
    saveBracket: function (event, picks) {
      if (!me) return Promise.reject(new Error('Log in with Discord to save your picks.'));
      return refreshIfNeeded().then(function () {
        return api('/rest/v1/rpc/save_bracket', { method: 'POST', body: { p_event: event, p_picks: picks } });
      }).then(function () {
        var mine = window.PCMT_MY_PICKS[event] = {};
        Object.keys(picks).forEach(function (n) { mine[n] = { winner: picks[n] }; });
      });
    },
    signIn: function (page) {
      var back = location.origin + location.pathname.replace(/[^/]*$/, '') + (typeof page === 'string' ? page : 'index.html');
      location.href = SB_URL + '/auth/v1/authorize?provider=discord&redirect_to=' + encodeURIComponent(back);
    },
    // Deletes your account and everything saved with it (server: delete_my_account), then logs you out on this device.
    deleteAccount: function () {
      if (!me) return Promise.reject(new Error('Log in with Discord first.'));
      return refreshIfNeeded().then(function () { return api('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {} }); }).then(function () {
        try { Object.keys(localStorage).forEach(function (k) { if (/^pcmt/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
        writeSession(null); me = null;
      });
    },
    signOut: function () {
      var done = function () { writeSession(null); location.href = 'index.html'; };
      if (!session) return done();
      fetch(SB_URL + '/auth/v1/logout', { method: 'POST', headers: headers() }).then(done, done);
    },
    // Deck from the current week's rules point of view: what you had when the last gameweek locked.
    lastLockedDeck: function () {
      var scored = myScored.filter(function (x) { return x.week.locked; });
      return scored.length ? scored[scored.length - 1].deck : null;
    },
    // Transfers for an NA deck while a stage's window limits them: { limit, used, cost, left }, or null (unlimited, EMEA, locked).
    // cost: what locking in these slots would use; left: what's left after that (below 0 = too many).
    transfers: function (slots, region) {
      var st = me && region !== 'EMEA' && stageState(Date.now(), me.joined), S = st && !st.locked && st.stage;
      if (!S || S.transfers == null) return null;
      var sv = stageSaves(S, mySubs.filter(function (x) { return !x.region || x.region === 'NA'; }), me.joined);
      var cost = sv.last && sv.last.t < sv.cap && Date.now() >= (S.open || 0) ? transfersBetween(sv.last.slots, slots) : 0;
      return { limit: S.transfers, used: sv.used, cost: cost, left: S.transfers - sv.used - cost };
    },
    // Your NA deck's games in a stage, by player: { <player id>: [{ t, r, pts, x }] } (null when you're not logged in).
    myStageGames: function (S) {
      var x = me && (myStages || []).filter(function (y) { return y.S === S; })[0];
      return x ? x.games : null;
    },
    get joined() { return me ? me.joined : null; },
    stageDecks: function (S) { return stageDecks(S); },   // backend.html, Seasons tab
    kept: function (S) { return keptFor(S); },
    stageGames: function (uid, id) { var m = MANAGERS[uid], x = m && (m.scored.NA.stages || []).filter(function (y) { return y.S.id === id; })[0]; return x ? x.games : {}; },
    managers: function () { return Object.keys(MANAGERS); },
    savedBoards: function () { return savedBoards(Date.now()); },
    managerDeck: function (uid, region, board) { return managerDeck(uid, region, board || null, Date.now()); },
    canLockIn: function (s) {
      if (!me) { toast('Log in with Discord to enter your deck in the league. Your deck is kept on this device until then.'); return true; }
      var t = L.transfers(s.slots || {}, s.deckRegion);
      if (t && t.left < 0) { toast('That deck needs ' + t.cost + ' transfer' + (t.cost === 1 ? '' : 's') + ' and you have ' + (t.left + t.cost) + ' left. Put some players back to lock it in.'); return false; }
      return true;
    },
    statusNote: function (slots, text, locked, region) {
      overBudgetWarn(!!me && !locked && deckOverBudget(slots));
      mixedWarn(!!me && deckMixed(slots));
      if (!me || locked) return text;
      if (deckMixed(slots)) return deckProblem(slots);
      // A full deck that can't be entered (usually over budget after a price rise): say so instead of "locked in".
      if (deckIds(slots).length === ROLES.length * 2 + 3) { var why = deckProblem(slots); if (why) return why; }
      var t = L.transfers(slots, region);
      if (!t || !deckIds(slots).length) return text;
      if (t.left < 0) return 'Too many transfers: this deck needs ' + t.cost + ' and you have ' + (t.left + t.cost) + ' left. Put some players back to lock it in.';
      return text + ' ' + (t.cost ? 'This deck uses ' + t.cost + ' transfer' + (t.cost === 1 ? '' : 's') + ', leaving ' + t.left + ' of ' + t.limit + '.' : t.left + ' of ' + t.limit + ' transfers left.');
    },
    // Called whenever The Deck saves; sends a locked-in deck to the league.
    // Waits until edits (like typing the deck name) settle, then always sends the latest version.
    // Two decks (Nov 17 2026): each save says which deck it is (s.deckRegion, NA or EMEA), and each deck waits on its own.
    onDeck: function (s) {
      if (!me || !s.saved) return;
      var rg = s.deckRegion === 'EMEA' ? 'EMEA' : 'NA';
      var d = { slots: s.slots || {}, igl: s.igl || null, name: s.squadName || '', region: rg };
      if (pcmtCensorName(d.name).bad) d.name = '';   // never send a name that isn't allowed (the server refuses it too)
      if (JSON.stringify(d) === lastSubmittedBy[rg] && !submitting) { delete pendingBy[rg]; return; }
      pendingBy[rg] = d; delete retryBy[rg];
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(function () { sendDeck(false); }, 700);
    },
    // Sends a comment or complaint from the Home page (up to 50 words; logged out is fine). Staff read them on backend.html.
    complain: function (text) {
      return refreshIfNeeded().then(function () { return api('/rest/v1/rpc/submit_complaint', { method: 'POST', body: { p_body: text } }); });
    },
    redeem: function (code) {
      if (!me) return Promise.reject(new Error('Log in with Discord to redeem codes.'));
      return api('/rest/v1/rpc/redeem_code', { method: 'POST', body: { p_code: code } }).then(function (u) {
        (u || []).forEach(function (k) { if (window.PCMT_SERVER_UNLOCKS.indexOf(k) < 0) window.PCMT_SERVER_UNLOCKS.push(k); });
        return u || [];
      });
    },
    toast: toast
  };
  window.PCMT_SERVER_UNLOCKS = [];
  // Usernames (update): the signed-in player's username, from the Account window, shows instead of their Discord name.
  // Profile pictures (update, setup/profile-pics.sql): <user id>.webp in the public "avatars" bucket; picture_at (when it
  // last changed) is in the link so a new picture never shows from a cache.
  function pictureUrl(uid, at) { var t = at ? Date.parse(at) : NaN; return uid && !isNaN(t) ? SB_URL + '/storage/v1/object/public/avatars/' + uid + '.webp?v=' + t : ''; }
  function useUsername(row) {
    if (!me) return;
    if (row && 'picture_at' in row) me.picture = pictureUrl(me.id, row.picture_at);
    me.username = row && row.username || '';
    me.usernameChangedAt = row && row.username_changed_at ? Date.parse(row.username_changed_at) : null;
    var shown = me.username || me.name;
    window.PCMT_AUTH = Object.assign({}, window.PCMT_AUTH, { name: shown, initial: shown.charAt(0).toUpperCase(), label: shown });
  }
  window.PCMT_ACCOUNT = { me: function () { return me; }, useUsername: useUsername,
    // Uploads a picture (a Blob, already cropped and shrunk) as the player's profile picture, or removes it (null).
    setPicture: function (blob) {
      if (!me) return Promise.reject(new Error('Log in first.'));
      var path = '/storage/v1/object/avatars/' + me.id + '.webp';
      return refreshIfNeeded().then(function () {   // after the refresh, so the request carries a fresh login
        return !blob ? fetch(SB_URL + '/storage/v1/object/avatars', { method: 'DELETE', headers: headers(), body: JSON.stringify({ prefixes: [me.id + '.webp'] }) })
          : fetch(SB_URL + path, { method: 'POST', headers: Object.assign(headers(), { 'Content-Type': blob.type || 'image/webp', 'x-upsert': 'true', 'cache-control': '3600' }), body: blob });
      }).then(function (res) {
        if (!res.ok) return res.text().then(function (t) { var m = t; try { m = JSON.parse(t).message || t; } catch (e) {} throw new Error(m || ('Upload failed (' + res.status + ')')); });
        return api('/rest/v1/profiles?id=eq.' + me.id, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { picture_at: blob ? new Date().toISOString() : null } });
      }).then(function (rows) { var row = Array.isArray(rows) ? rows[0] : null; if (row) useUsername(row); return me.picture || ''; });
    } };

  function sendDeck(leaving) {
    clearTimeout(pendingTimer);
    var rg = pendingBy.NA ? 'NA' : pendingBy.EMEA ? 'EMEA' : null, d = rg && pendingBy[rg];
    if (!d || !me) return;
    if (submitting) { sendAgain = true; return; }
    var json = JSON.stringify(d);
    delete pendingBy[rg];
    var more = function () { if (pendingBy.NA || pendingBy.EMEA) sendDeck(leaving); };
    if (json === lastSubmittedBy[rg]) { more(); return; }
    var tr = L.transfers(d.slots, rg);
    if (tr && tr.left < 0) { if (!leaving) toast('That deck uses more transfers than you have left, so it wasn\'t saved.'); more(); return; }
    if (!canEnter(d.slots)) { if (!leaving) toast(deckProblem(d.slots) || 'Your deck couldn\'t be saved. Check it follows every rule.'); more(); return; }   // never fail silently
    var prev = lastSubmittedBy[rg] ? JSON.parse(lastSubmittedBy[rg]) : null;
    var nameOnly = prev && JSON.stringify(prev.slots) === JSON.stringify(d.slots) && prev.igl === d.igl;
    submitting = true;
    api('/rest/v1/deck_history', { method: 'POST', keepalive: !!leaving, headers: { Prefer: 'return=minimal' }, body: { user_id: me.id, slots: d.slots, igl: d.igl, name: d.name, region: rg } })
      .then(function () { lastSubmittedBy[rg] = json; mySubs.push({ slots: d.slots, igl: d.igl, name: d.name, region: rg, t: Date.now() }); if (!leaving) toast(nameOnly ? rg + ' deck name saved.' : rg + ' deck entered in the league.'); return true; })
      .catch(function (e) { if (!pendingBy[rg]) retryBy[rg] = d; toast('Couldn\'t save your ' + rg + ' deck: ' + e.message); return false; })
      .then(function (ok) {
        submitting = false;
        var other = rg === 'NA' ? 'EMEA' : 'NA';
        if (sendAgain || pendingBy[rg] || pendingBy[other]) { sendAgain = false; sendDeck(leaving); }
      });
  }
  function retry() { ['NA', 'EMEA'].forEach(function (rg) { if (retryBy[rg] && !pendingBy[rg]) pendingBy[rg] = retryBy[rg]; delete retryBy[rg]; }); }   // a failed save tries again when the page closes
  window.addEventListener('pagehide', function () { retry(); sendDeck(true); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { retry(); sendDeck(true); } });

  // ---------- dates for messages ----------
  // The same scoring, event by event, for the Deck Breakdown page: one player in one series.
  // Returns { maps: [{ map, us, them, pts, rows: { <event>: count } }], game: { <event>: count }, pts, mapStats }, where
  // `game` counts every event for the whole series (the points add up to seriesPoints(r)[id]). Kills, assists and first
  // bloods are series totals in r.stats; the maps hold each map's kills (m.k) and, from Nov 27 2026, assists and first
  // bloods (m.s), so a map's own rows can show them. Toxic placing, top ACS/KAST, ADR, the series score bonus and
  // 4Ks/5Ks are only known for the whole series.
  var BD_EVENTS = [
    { key: 'kill', label: 'Kill', per: 'each', pts: function (S) { return S.kill; }, map: true },
    { key: 'per5', label: 'Every 5 kills on one map', per: 'map', pts: function (S) { return S.per5MapKills; }, map: true },
    { key: 'assist', label: 'Assist', per: 'each', pts: function (S) { return S.assist; }, map: true },
    { key: 'fb', label: 'First blood', per: 'each', pts: function (S) { return S.firstBlood; }, map: true },
    { key: 'toxic1', label: '#1 Toxic rating in the series', per: 'series', pts: function (S) { return S.toxic[0]; } },
    { key: 'toxic2', label: '#2 Toxic rating in the series', per: 'series', pts: function (S) { return S.toxic[1]; } },
    { key: 'toxic3', label: '#3 Toxic rating in the series', per: 'series', pts: function (S) { return S.toxic[2]; } },
    { key: 'topAcs', label: 'Top ACS in the series', per: 'series', pts: function (S) { return S.topAcs; } },
    { key: 'topKast', label: 'Top KAST in the series', per: 'series', pts: function (S) { return S.topKast; } },
    { key: 'adr', label: 'Every 50 ADR in the series', per: 'series', pts: function (S) { return S.per50Adr; } },
    { key: 'mapWin', label: 'Map win', per: 'map', pts: function (S) { return S.mapWin; }, map: true },
    { key: 'by4', label: 'Map won by 4–9 rounds', per: 'map', pts: function (S) { return S.winBy4; }, map: true },
    { key: 'by10', label: 'Map won by 10–12 rounds', per: 'map', pts: function (S) { return S.winBy10; }, map: true },
    { key: 'flawless', label: 'Map won 13-0', per: 'map', pts: function (S) { return S.flawless; }, map: true },
    { key: 'shutout', label: 'Map lost 0-13', per: 'map', pts: function (S) { return S.shutout; }, map: true },
    { key: 'zero', label: '0 kills on a map', per: 'map', pts: function (S) { return S.zeroKillMap; }, map: true },
    { key: 's20', label: 'Series won 2-0 (Bo3)', per: 'series', pts: function (S) { return S.seriesScore['2-0'] || 0; } },
    { key: 's30', label: 'Series won 3-0 (Bo5)', per: 'series', pts: function (S) { return S.seriesScore['3-0'] || 0; } },
    { key: 's31', label: 'Series won 3-1 (Bo5)', per: 'series', pts: function (S) { return S.seriesScore['3-1'] || 0; } },
    { key: 'k4', label: '4K', per: 'each', pts: function (S) { return S.fourK; } },
    { key: 'k5', label: '5K (ace)', per: 'each', pts: function (S) { return S.fiveK; } },
    { key: 'c2', label: 'Clutch 1v2', per: 'each', pts: function (S) { return S.clutch[0]; } },
    { key: 'c3', label: 'Clutch 1v3', per: 'each', pts: function (S) { return S.clutch[1]; } },
    { key: 'c4', label: 'Clutch 1v4', per: 'each', pts: function (S) { return S.clutch[2]; } },
    { key: 'c5', label: 'Clutch 1v5', per: 'each', pts: function (S) { return S.clutch[3]; } }
  ];
  function seriesBreakdown(r, id) {
    var S = SCORING, st = r.stats || {}, x = st[id], p = BY_ID[id], ids = Object.keys(st), maps = r.maps || [];
    if (!x || !p) return null;
    var num = function (v) { return +v || 0; }, has = function (v) { return v != null && v !== ''; };
    var mk = (Date.parse(r.start) >= MULTI_FROM && r.multi) || {};
    var top = function (i) { return Math.max.apply(null, ids.map(function (k) { return num(st[k][i]); })); };
    var rts = ids.filter(function (k) { return has(st[k][7]); }).map(function (k) { return +st[k][7]; });
    var side = p.team === r.a ? 'a' : p.team === r.b ? 'b' : null;
    var game = {}, add = function (o, k, n) { if (n) o[k] = (o[k] || 0) + n; };
    add(game, 'kill', num(x[0])); add(game, 'assist', num(x[2])); add(game, 'fb', num(x[3]));
    add(game, 'adr', Math.floor(num(x[6]) / 50));
    if (has(x[7])) { var place = rts.filter(function (v) { return v > +x[7]; }).length; if (place < 3) add(game, 'toxic' + (place + 1), 1); }
    if (num(x[4]) === top(4)) add(game, 'topAcs', 1);
    if (num(x[5]) === top(5)) add(game, 'topKast', 1);
    var won = { a: 0, b: 0 }, mapStats = maps.length > 0;
    var outMaps = maps.map(function (m) {
      var rows = {}, mk2 = m.k ? m.k[id] : null, ms = m.s ? m.s[id] : null;
      if (num(m.a) > num(m.b)) won.a++; else if (num(m.b) > num(m.a)) won.b++;
      if (has(mk2)) { add(rows, 'kill', num(mk2)); add(rows, 'per5', Math.floor(num(mk2) / 5)); if (num(mk2) === 0) add(rows, 'zero', 1); }
      if (ms) { add(rows, 'assist', num(ms[0])); add(rows, 'fb', num(ms[1])); } else mapStats = false;
      var us = side ? num(m[side]) : null, them = side ? num(m[side === 'a' ? 'b' : 'a']) : null;
      if (side) {
        var diff = us - them;
        if (diff > 0) { add(rows, 'mapWin', 1); if (them === 0) add(rows, 'flawless', 1); else if (diff >= 10) add(rows, 'by10', 1); else if (diff >= 4) add(rows, 'by4', 1); }
        else if (diff < 0 && us === 0) add(rows, 'shutout', 1);
      }
      ['per5', 'zero', 'mapWin', 'by4', 'by10', 'flawless', 'shutout'].forEach(function (k) { add(game, k, rows[k] || 0); });
      return { map: m.map, us: us, them: them, rows: rows };
    });
    var ws = r.winner === r.a ? 'a' : r.winner === r.b ? 'b' : null;
    if (ws && side && p.team === r.winner) {
      var sc = won[ws] + '-' + won[ws === 'a' ? 'b' : 'a'];
      if (S.seriesScore[sc]) add(game, sc === '2-0' ? 's20' : sc === '3-0' ? 's30' : 's31', 1);
    }
    var c = mk[id]; if (c) { add(game, 'k4', num(c[0])); add(game, 'k5', num(c[1])); }
    var cc = clutchesOf(r)[id]; if (cc) ['c2', 'c3', 'c4', 'c5'].forEach(function (k, i) { add(game, k, num(cc[i])); });
    var val = {}; BD_EVENTS.forEach(function (e) { val[e.key] = e.pts(S); });
    var sum = function (rows) { var t = 0; Object.keys(rows).forEach(function (k) { t += rows[k] * val[k]; }); return Math.round(t); };
    outMaps.forEach(function (m) { m.pts = sum(m.rows); });
    return { maps: outMaps, game: game, pts: sum(game), mapStats: mapStats, side: side, opp: side ? (side === 'a' ? r.b : r.a) : null, values: val };
  }

  function fmtWhen(t) {
    try { return new Date(t).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }); }
    catch (e) { return new Date(t).toUTCString(); }
  }
  window.PCMT_IS_STAFF = false; window.PCMT_MY_PICKS = {}; window.PCMT_PICKEM_EVENTS = {}; window.PCMT_PICKEM_STANDINGS = {};

  // Series key used by the multikills table: start|a|b, exactly as in data.js.
  function seriesKey(m) { return m.start + '|' + m.a + '|' + m.b; }
  // 4Ks/5Ks (multikills) and clutches (clutches) per series. Rows keyed to a sub (~name) move to the player the sub
  // stood in for (r.subs, from applySubs), like the sub's kills.
  function bySeries(rows, cols) {
    var by = {};
    (rows || []).forEach(function (x) {
      var v = cols.map(function (c) { return +x[c] || 0; });
      if (v.some(Boolean)) (by[x.series] = by[x.series] || {})[x.player] = v;
    });
    return by;
  }
  function forPlayers(r, rows) {
    var o = {};
    Object.keys(rows || {}).forEach(function (k) { o[k] = rows[k]; });
    Object.keys(r.subs || {}).forEach(function (id) { var k = '~' + r.subs[id]; if (o[k] && !o[id]) { o[id] = o[k]; delete o[k]; } });
    return o;
  }
  function attachMulti(rows, clutchRows) {
    var mk = bySeries(rows, ['k4', 'k5']), cl = bySeries(clutchRows, ['c2', 'c3', 'c4', 'c5']);
    (window.PCMT_RESULTS || []).forEach(function (r) { var k = seriesKey(r); r.multi = forPlayers(r, mk[k]); r.clutch = forPlayers(r, cl[k]); });
  }
  window.PCMT_SERIES_KEY = seriesKey;

  // Subs (backend.html, Subs tab; table player_subs, from Nov 1 2026): rows { sub, player, week } = "<sub> played for <player>"
  // in the gameweek starting <week>. In that gameweek's series where "~<sub>" played (someone not listed on that team), <player>
  // didn't, and <player>'s team is in it, the sub's stats and per-map kills move to <player>, so their card scores them.
  // A sub only lasts its own gameweek. r.subs = { <player>: <sub> }.
  // Same as vp_apply_subs() in setup/vp-setup.sql (the VP payout). Changes the results in place; returns the series it changed.
  var SUBS_FROM = Date.parse('2026-11-01T00:00:00Z');
  function applySubs(rows, results) {
    var changed = [];
    (results || window.PCMT_RESULTS || []).forEach(function (r) {
      if (!(Date.parse(r.start) >= SUBS_FROM)) return;
      (rows || []).forEach(function (row) {
        var k = '~' + String(row.sub || '').toLowerCase(), id = row.player, st = r.stats || {}, p = BY_ID[id];
        if (!p || !(k in st) || (id in st) || (p.team !== r.a && p.team !== r.b)) return;
        if (!row.week || weekStart(Date.parse(r.start)) !== Date.parse(row.week)) return;   // its own gameweek only
        st[id] = st[k]; delete st[k];
        (r.maps || []).forEach(function (m) {
          if (m.k && k in m.k) { m.k[id] = m.k[k]; delete m.k[k]; }
          if (m.s && k in m.s) { m.s[id] = m.s[k]; delete m.s[k]; }
        });
        (r.subs = r.subs || {})[id] = String(row.sub).toLowerCase();
        changed.push(r);
      });
    });
    return changed;
  }
  window.PCMT_SUBS = [];

  // Page views for the backend's dashboard (backend overhaul): one per page per browser session, no names or accounts
  // (pcmt_count_view in setup/backend-overhaul.sql). Fails quietly until that's been run.
  function countView() {
    var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '').toLowerCase() || 'index';
    if (!/^[a-z0-9-]{1,30}$/.test(page) || page === 'backend') return;
    try { if (sessionStorage.getItem('pcmt-viewed-' + page)) return; sessionStorage.setItem('pcmt-viewed-' + page, '1'); } catch (e) {}
    api('/rest/v1/rpc/pcmt_count_view', { method: 'POST', body: { p_page: page }, keepalive: true }).catch(function () {});
  }

  // ---------- load everything, then let the page draw ----------
  function load() {
    setTimeout(countView, 1500);
    launchList();
    takeRedirectTokens();
    session = readSession();
    var now = Date.now();
    return refreshIfNeeded().then(function () {
      var who = session ? api('/auth/v1/user').catch(function () { writeSession(null); return null; }) : Promise.resolve(null);
      return who;
    }).then(function (user) {
      if (user && user.id) {
        var md = user.user_metadata || {};
        var name = pickName(md);
        me = { id: user.id, name: name, avatar: md.avatar_url || '' };
        me.created = user.created_at;
        window.PCMT_AUTH = { signedIn: true, name: name, initial: name.charAt(0).toUpperCase(), label: name, href: 'login.html', avatar: me.avatar };
        api('/rest/v1/profiles', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { id: me.id, name: name, avatar_url: me.avatar, updated_at: new Date().toISOString() } }).catch(function () {});
      }
      // Every saved deck, names and 4Ks/5Ks are only needed where decks are scored (The Deck, the Leaderboard,
      // Customization's unlocks). Other pages skip them so they load fast and use less data.
      var tree = (document.getElementById('dc-tree') || {}).textContent || '';
      var needDecks = /"data-pcmt-root":"(Main|Leaderboard|Customization)"/.test(tree) || /(^|\/)(history|backend)(\.html)?$/.test(location.pathname);
      var decks = !needDecks ? Promise.resolve([]) : apiAll('/rest/v1/deck_history?select=user_id,name,slots,igl,region,created_at&order=created_at.asc,id.asc').catch(function () { return apiAll('/rest/v1/deck_history?select=user_id,name,slots,igl,created_at&order=created_at.asc,id.asc'); }).catch(function () { return []; });
      // Pick'ems needs the profiles too, for the pictures in its standings (Nov 26 2026).
      var onPickemsPage = /"data-pcmt-root":"Pickems"/.test(tree);
      var profiles = !needDecks && !onPickemsPage ? Promise.resolve([]) : apiAll('/rest/v1/profiles?select=id,name,username,avatar_url,picture_at&order=id')
        .catch(function () { return apiAll('/rest/v1/profiles?select=id,name,username,avatar_url&order=id'); })
        .catch(function () { return apiAll('/rest/v1/profiles?select=id,name&order=id'); }).catch(function () { return []; });
      var myProfile = me ? api('/rest/v1/profiles?select=username,username_changed_at,picture_at&id=eq.' + me.id)
        .catch(function () { return api('/rest/v1/profiles?select=username,username_changed_at&id=eq.' + me.id); }).catch(function () { return []; }) : Promise.resolve([]);
      var unlocks = me ? api('/rest/v1/user_unlocks?select=unlock').catch(function () { return []; }) : Promise.resolve([]);
      // 4Ks and 5Ks per series (public; empty until setup/vp-setup.sql has been run)
      var multi = !needDecks && !/(^|\/)deck-breakdown(\.html)?$/.test(location.pathname) ? Promise.resolve([]) : apiAll('/rest/v1/multikills?select=series,player,k4,k5&order=series,player').catch(function () { return []; });
      // Clutches per series (public; empty until setup/clutches.sql has been run)
      var clutch = !needDecks && !/(^|\/)deck-breakdown(\.html)?$/.test(location.pathname) ? Promise.resolve([]) : apiAll('/rest/v1/clutches?select=series,player,c2,c3,c4,c5&order=series,player').catch(function () { return []; });
      var prices = apiAll('/rest/v1/player_price_changes?select=player,price,changed_at&order=changed_at.asc,id.asc').catch(function () { return []; });
      var admin = me ? api('/rest/v1/pcmt_admins?select=user_id&user_id=eq.' + me.id).catch(function () { return []; }) : Promise.resolve([]);
      // Pick'ems page: who may see it while it's closed, your picks, the standings and each bracket's settings
      var onPickems = /"data-pcmt-root":"Pickems"/.test((document.getElementById('dc-tree') || {}).textContent || '');
      var staff = me ? api('/rest/v1/rpc/is_freshbatch', { method: 'POST', body: {} }).catch(function () { return false; }) : Promise.resolve(false);
      var picks = me && onPickems ? api('/rest/v1/pickem_picks?select=event,series,winner,win_maps,lose_maps&limit=1000').catch(function () { return []; }) : Promise.resolve([]);
      var pkEvents = onPickems ? api('/rest/v1/pickem_events?select=id,open,credits_win,credits_exact,lock_at').catch(function () { return api('/rest/v1/pickem_events?select=id,open,credits_win,credits_exact'); }).catch(function () { return []; }) : Promise.resolve([]);
      var pkBoard = onPickems ? Promise.all((window.PCMT_PICKEMS || []).map(function (b) {
        return api('/rest/v1/rpc/pickem_standings', { method: 'POST', body: { p_event: b.id } }).then(function (r) { return [b.id, r || []]; }, function () { return [b.id, []]; });
      })) : Promise.resolve([]);
      // Players taken out of The Deck's store on the backend
      var onMain = /"data-pcmt-root":"Main"/.test(tree);
      var removed = onMain ? apiAll('/rest/v1/store_removed_players?select=player&order=player').catch(function () { return []; }) : Promise.resolve([]);
      // Subs entered on the backend (public; empty until setup/subs-setup.sql has been run)
      var subs = apiAll('/rest/v1/player_subs?select=id,sub,player,week,created_at&order=id').catch(function () { return []; });
      // Home: the newest live patch note (backend.html, Patch notes tab); none falls back to the one on the Home board
      var onHome = /"data-pcmt-root":"Home"/.test(tree);
      var note = onHome ? api('/rest/v1/patch_notes?select=title,body,note_date,live_at&live=is.true&order=live_at.desc&limit=1').then(function (r) { return (r && r[0]) || null; }).catch(function () { return null; }) : Promise.resolve(null);
      // Pick'ems standings: the "NA niche" and "EMEA niche" views, everyone's Pick'ems for one region (setup/pickems-games-setup.sql)
      var niche = onPickems ? Promise.all(['NA', 'EMEA'].map(function (rg) {
        return api('/rest/v1/rpc/pickem_region_standings', { method: 'POST', body: { p_region: rg } }).then(function (r) { return [rg, r || []]; }, function () { return [rg, []]; });
      })) : Promise.resolve([]);
      // MVP VS tiers (setup/trumps-tiers.sql): online wins per player, for the tier logos by names on the Deck Leaderboard and
      // in the Pick'ems standings. Empty until that file has been run.
      var ladder = /"data-pcmt-root":"(Leaderboard|Pickems)"/.test(tree) ? api('/rest/v1/rpc/trumps_ladder', { method: 'POST', body: {} }).catch(function () { return []; }) : Promise.resolve([]);
      // Teams and players edited or added on the backend (empty until setup/deck-edits-setup.sql has been run)
      var dTeams = apiAll('/rest/v1/deck_teams?select=code,name,color,region,season,logo,retired&order=code').catch(function () { return []; });
      var dPlayers = apiAll('/rest/v1/deck_players?select=id,name,team,region,role,price,champ&order=id').catch(function () { return apiAll('/rest/v1/deck_players?select=id,name,team,region,role,price&order=id'); }).catch(function () { return []; });
      // Backend overhaul: Season settings (NA deck stages) and games added on the backend's Schedule tab.
      // the stages, and on the pages that score decks the copies kept from finished ones
      var season = api('/rest/v1/site_settings?select=key,value&or=(key.eq.na_stages' + (needDecks ? ',key.like.stage_decks_*' : '') + ')').catch(function () { return []; });
      var extraGames = apiAll('/rest/v1/schedule_games?select=id,region,start,a,b,bo,round,pickem,removed&order=start').catch(function () { return []; });
      // New users' own NA locks (setup/na-stages.sql)
      var late = !needDecks ? Promise.resolve([]) : api('/rest/v1/rpc/pcmt_late_locks', { method: 'POST', body: {} }).catch(function () { return []; });
      return Promise.all([decks, profiles, unlocks, null, multi, admin, null, null, null, prices, null, staff,   // (3, 6-8, 10: Credits and cards, removed Nov 23 2026)
        picks, pkEvents, pkBoard, removed, subs, note, niche, dTeams, dPlayers, myProfile, season, extraGames, late, ladder, clutch]);
    }).then(function (res) {
      applyDeckEdits(res[19], res[20]);
      useUsername((res[21] || [])[0]);
      applySeason((res[22] || []).filter(function (x) { return x.key === 'na_stages'; })[0]); applyKept((res[22] || []).filter(function (x) { return x.key !== 'na_stages'; }));
      (res[24] || []).forEach(function (x) { var t = Date.parse(x.lock_at); if (x.user_id && !isNaN(t)) JOINED[x.user_id] = t - NEW_USER_DAYS * 86400000; });   // lock_at = 5 days after they joined
      if (me) {
        me.joined = Date.parse(me.created) || null;
        if (me.joined) JOINED[me.id] = me.joined;
        var mySt = stageState(now, me.joined);   // after the Seasons tab's dates are in
        if (mySt && !mySt.locked && mySt.lockAt !== mySt.stage.lock) window.PCMT_MY_STAGE_LOCK = mySt.lockAt;   // a new user's own lock
      }
      applyExtraGames(res[23]);
      window.PCMT_SUBS = res[16] || [];
      window.PCMT_PATCH_NOTE = res[17] || null;
      // MVP VS: { <user id>: { wins, games } } for everyone with a counted online game (their tier logo shows by their name)
      window.PCMT_MVP = {};
      (res[25] || []).forEach(function (r) { window.PCMT_MVP[r.user_id] = { wins: r.wins, games: r.games }; });
      var pk = {};
      (res[1] || []).forEach(function (p) { pk[p.id] = pictureUrl(p.id, p.picture_at) || p.avatar_url || ''; });
      window.PCMT_NICHE = {};
      (res[18] || []).forEach(function (x) { window.PCMT_NICHE[x[0]] = x[1].map(function (r) { return { id: r.user_id, name: r.name, avatar: pk[r.user_id] || '', points: r.points, picked: r.picked, me: !!me && r.user_id === me.id }; }); });
      applySubs(window.PCMT_SUBS);
      attachMulti(res[4] || [], res[26] || []);
      PRICE_LOG = (res[9] || []).map(function (c) { return { player: c.player, price: c.price == null ? null : +c.price, t: Date.parse(c.changed_at) }; });
      // Today's prices everywhere on the site (The Deck, packs, budget): window.PCMT_PRICES = { <player id>: price }
      window.PCMT_PRICES = {};
      PLAYERS.forEach(function (p) { p.price = priceAt(p.id, Infinity); window.PCMT_PRICES[p.id] = p.price; });
      window.PCMT_BASE_PRICES = BASE_PRICE;
      window.PCMT_REMOVED_PLAYERS = {};
      (res[15] || []).forEach(function (r) { window.PCMT_REMOVED_PLAYERS[r.player] = true; });
      window.PCMT_IS_ADMIN = !!(res[5] && res[5].length);
      window.PCMT_IS_STAFF = res[11] === true;
      // staff and site admins see rule book sections for pages that aren't launched yet (to check them before launch)
      if (window.PCMT_IS_STAFF || window.PCMT_IS_ADMIN) document.documentElement.classList.add('pcmt-staff-view');
      window.PCMT_MY_PICKS = {};
      (res[12] || []).forEach(function (p) { (window.PCMT_MY_PICKS[p.event] = window.PCMT_MY_PICKS[p.event] || {})[p.series] = { winner: p.winner, win: p.win_maps, lose: p.lose_maps }; });
      window.PCMT_PICKEM_EVENTS = {};
      (res[13] || []).forEach(function (e) { window.PCMT_PICKEM_EVENTS[e.id] = e; });
      window.PCMT_PICKEM_STANDINGS = {};
      (res[14] || []).forEach(function (x) { window.PCMT_PICKEM_STANDINGS[x[0]] = x[1].map(function (r) { return { id: r.user_id, name: r.name, points: r.points, correct: r.correct, exact: r.exact, picked: r.picked, me: !!me && r.user_id === me.id }; }); });
      var decks = res[0] || [], profiles = res[1] || [], unlocks = res[2] || [];
      window.PCMT_SERVER_UNLOCKS = unlocks.map(function (u) { return u.unlock; });
      var names = {};
      profiles.forEach(function (p) { names[p.id] = p.username || p.name; });   // a username (Account window) shows instead of the Discord name
      // Profile pictures (update): the uploaded picture (Account window), else the Discord avatar, next to the name
      var pics = {};
      profiles.forEach(function (p) { pics[p.id] = pictureUrl(p.id, p.picture_at) || p.avatar_url || ''; });
      window.PCMT_PICS = pics;   // History's Pick'ems boards
      var subsBy = {};
      decks.forEach(function (d) { (subsBy[d.user_id] = subsBy[d.user_id] || []).push({ slots: d.slots, igl: d.igl, name: d.name, region: d.region || null, t: Date.parse(d.created_at) }); });
      var weeks = buildWeeks(now), curB = weekStart(now), curKey = weekKey(curB);
      // Two decks (Nov 17 2026): an NA deck and an EMEA deck, each scored on its own, with a leaderboard each.
      // A save with no region (from before) counts for a region when it has players from that region.
      function hasRegion(subs, rg) {
        return subs.some(function (x) { return x.region ? x.region === rg : deckIds(x.slots).some(function (id) { return BY_ID[id] && playerRegion(BY_ID[id]) === rg; }); });
      }
      function totalUpTo(row, key) { var s = 0; Object.keys(row.weeks).forEach(function (k) { if (k <= key) s += row.weeks[k]; }); return s; }
      WEEKS = weeks; MANAGERS = {};
      var REGIONS = ['NA', 'EMEA'], scoredBy = { NA: {}, EMEA: {} }, rowsBy = { NA: [], EMEA: [] }, all = {};
      Object.keys(subsBy).forEach(function (uid) {
        MANAGERS[uid] = { name: names[uid] || 'Manager', avatar: pics[uid] || '', subs: subsBy[uid], scored: {} };
        REGIONS.forEach(function (rg) {
          var sc = scoredBy[rg][uid] = MANAGERS[uid].scored[rg] = scoreManager(subsBy[uid], weeks, rg, uid);
          var w = {};
          sc.forEach(function (x) { w[x.week.key] = x.pts; });
          var own = subsBy[uid].filter(function (x) { return !x.region || x.region === rg; });
          var latest = sc.length ? sc[sc.length - 1].deck : own[own.length - 1];
          var iglP = latest && BY_ID[latest.igl];
          // The NA leaderboard holds one stage at a time and starts at 0 with each (finished ones are in History). Unlocks,
          // weekly winners and the Champion's Aura keep every week.
          var board = w;
          if (rg === 'NA') { var onS = boardStage(now).id; board = {}; sc.forEach(function (x) { if (x.byStage[onS] != null) board[x.week.key] = Math.round(x.byStage[onS]); }); }
          if (hasRegion(subsBy[uid], rg)) rowsBy[rg].push({ id: uid, manager: names[uid] || 'Manager', avatar: pics[uid] || '', squad: (latest && latest.name) ? pcmtCensorName(latest.name).text : '—', igl: iglP ? iglP.name : '—', weeks: board, me: !!me && uid === me.id });
          var a = all[uid] || (all[uid] = { id: uid, weeks: {} });
          Object.keys(w).forEach(function (k) { a.weeks[k] = (a.weeks[k] || 0) + w[k]; });
        });
      });
      window.PCMT_STANDINGS_BY_REGION = rowsBy;
      window.PCMT_STANDINGS = rowsBy.NA;
      var rows = Object.keys(all).map(function (k) { return all[k]; });   // both decks together (Champion's Aura, weekly winners)

      // Overall order (season total) for the Champion's Aura.
      var finished = weeks.filter(function (w) { return w.done; });
      var lastDone = finished.length ? finished[finished.length - 1] : null;
      var aura = { holderId: null, me: me ? me.id : null };
      if (lastDone) {
        var atEnd = rows.map(function (r) { return { id: r.id, t: totalUpTo(r, lastDone.key) }; }).sort(function (a, b) { return b.t - a.t; });
        if (atEnd.length && atEnd[0].t > 0) aura.holderId = atEnd[0].id;
      }
      window.PCMT_AURA_LIVE = aura;
      window.PCMT_WEEK_WINNERS_LIVE = finished.map(function (w) {
        var best = 0, who = [];
        rows.forEach(function (r) { var p = r.weeks[w.key] || 0; if (p > best) { best = p; who = [r.id]; } else if (p === best && p > 0) who.push(r.id); });
        return { week: w.key, winners: best > 0 ? who : [] };
      });
      if (me) {
        mySubs = subsBy[me.id] || [];
        myStages = (scoredBy.NA[me.id] || {}).stages || null;
        myScored = mergeScored(REGIONS.map(function (rg) { return scoredBy[rg][me.id]; }));
        // The Deck's total and rank: for the deck on show (NA or EMEA), on that region's leaderboard.
        window.PCMT_LEAGUE_VALS_BY_REGION = {};
        REGIONS.forEach(function (rg) {
          var ranked = rowsBy[rg].map(function (r) { return { id: r.id, total: totalUpTo(r, curKey) }; }).sort(function (a, b) { return b.total - a.total; });
          var mine = ranked.findIndex(function (x) { return x.id === me.id; });
          var myTotal = mine >= 0 ? ranked[mine].total : 0;
          var rank = mine >= 0 && myTotal ? 1 + ranked.filter(function (x) { return x.total > myTotal; }).length : null;
          window.PCMT_LEAGUE_VALS_BY_REGION[rg] = { total: String(Math.round(myTotal)), rank: rank ? '#' + rank : '—', rankLabel: rank ? rg + ' rank #' + rank + ' of ' + ranked.length : rg + ' rank —' };
        });
        window.PCMT_LEAGUE_VALS = window.PCMT_LEAGUE_VALS_BY_REGION.NA;
        var teamPts = {}, best = 0, champ = false, missed = false, active = 0;
        myScored.forEach(function (x) {
          Object.keys(x.byTeam).forEach(function (t) { teamPts[t] = (teamPts[t] || 0) + x.byTeam[t]; });
          if (x.week.done) { active++; best = Math.max(best, x.pts); }
          if (x.champWin) champ = true;
          if (x.missedWin) missed = true;
        });
        window.PCMT_ME_STATS = { teamPoints: teamPts, activeWeeks: active, bestWeek: best, championWin: champ, missedWin: missed, id: me.id };
        // The last save of each deck (an older save with no region stands in for both; The Deck keeps that region's players).
        window.PCMT_MY_REMOTE_DECKS = {};
        REGIONS.forEach(function (rg) {
          var own = mySubs.filter(function (x) { return x.region === rg; }), last = own[own.length - 1];
          if (!last) { var old = mySubs.filter(function (x) { return !x.region; }); last = old[old.length - 1]; if (last && !hasRegion([last], rg)) last = null; }
          if (!last) return;
          window.PCMT_MY_REMOTE_DECKS[rg] = { slots: last.slots, igl: last.igl, name: pcmtCensorName(last.name).bad ? '' : last.name, uid: me.id, region: rg, legacy: !last.region, t: last.t };
          if (last.region) lastSubmittedBy[rg] = JSON.stringify({ slots: last.slots || {}, igl: last.igl || null, name: last.name || '', region: rg });
        });
        var lastAny = mySubs[mySubs.length - 1];
        if (lastAny) window.PCMT_MY_REMOTE_DECK = { slots: lastAny.slots, igl: lastAny.igl, name: lastAny.name || '', uid: me.id };
      }
      if (window.PCMT_LOGIN_ERROR) setTimeout(function () { toast('Discord sign-in didn\'t finish: ' + window.PCMT_LOGIN_ERROR); }, 600);
    }).catch(function (e) { console.warn('league load failed', e); }).then(launchDecide).then(newUserHello);
  }
  // New users: a small window, once per account, while their own NA deck lock is still ahead.
  function newUserHello() {
    var at = window.PCMT_MY_STAGE_LOCK, key = me && ('pcmt-new-user-hi-' + me.id);
    if (!at || !key || Date.now() >= at || window.PCMT_IN_WINDOW) return;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch (e) {}
    if (!document.body) return;
    var el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,9,10,.6)';
    el.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="nu-h" style="width:100%;max-width:380px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:14px;padding:26px 24px 22px;border-radius:14px;border:1px solid #a5dcdd;background:#111a1c;color:#eaf4f4;box-shadow:0 24px 70px rgba(0,0,0,.55);font-family:\'National Park\',system-ui,sans-serif;text-align:center;line-height:1.4">' +
      '<h2 id="nu-h" style="margin:0;font-family:\'Cabin Sketch\',cursive;font-weight:700;font-size:30px;line-height:1.1">Hello New User!</h2>' +
      '<p style="margin:0;font-size:18px">Decks lock in 5 days! GLHF!</p>' +
      '<p style="margin:0;font-size:13px;color:#9fb3b4">Your NA deck locks ' + fmtWhen(at) + '.</p>' +
      '<button type="button" style="min-height:44px;padding:0 28px;border-radius:10px;border:0;background:#a5dcdd;color:#000;font:inherit;font-weight:700;letter-spacing:.06em;cursor:pointer">OK</button></div>';
    function close() { el.remove(); }
    el.querySelector('button').addEventListener('click', close);
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.body.appendChild(el);
    setTimeout(function () { try { el.querySelector('button').focus(); } catch (e) {} }, 0);
  }
  window.PCMT_LEAGUE_READY = load();
})();

/* Credits window: clicking "PCMT" in the footer's "A PCMT product" line opens a glass panel with the team. */
(function () {
  'use strict';
  var NAMES = ['Night', 'Ronnie', 'Toxic', 'Sting', 'Linus', 'Clutch', 'Mark', 'Oddlqt']
    .sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
  var css = document.createElement('style');
  css.textContent =
    'footer b.pcmt-credits-link{cursor:pointer;border-bottom:1px dotted #a5dcdd;transition:color .15s}' +
    'footer b.pcmt-credits-link:hover,footer b.pcmt-credits-link:focus-visible{color:#a5dcdd!important;outline:none}' +
    '.pcmt-cr-back{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;' +
    'background:rgba(6,10,12,.45);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .2s}' +
    '.pcmt-cr-back.on{opacity:1}' +
    '.pcmt-cr{position:relative;width:100%;max-width:420px;box-sizing:border-box;padding:30px 28px 26px;border-radius:20px;color:#eaf4f4;' +
    'background:linear-gradient(145deg,rgba(165,220,221,.16),rgba(255,255,255,.04) 45%,rgba(165,220,221,.07));' +
    'border:1px solid rgba(255,255,255,.18);box-shadow:0 24px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.22);' +
    '-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%);' +
    'transform:translateY(10px) scale(.98);transition:transform .2s;font-family:"National Park",system-ui,sans-serif}' +
    '.pcmt-cr-back.on .pcmt-cr{transform:none}' +
    '.pcmt-cr-k{margin:0 0 6px;font:12px "National Park",system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#a5dcdd}' +
    '.pcmt-cr h2{margin:0 0 20px;font:400 34px/1.05 "Cabin Sketch","National Park",sans-serif;color:#fff}' +
    '.pcmt-cr ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '.pcmt-cr li{padding:11px 14px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);font-size:16px;font-weight:600}' +
    '.pcmt-cr-f{margin:20px 0 0;font:11px "National Park",system-ui,sans-serif;color:#93a9aa;text-align:center}' +
    '.pcmt-cr-x{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.18);' +
    'background:rgba(255,255,255,.08);color:#eaf4f4;font-size:18px;line-height:1;cursor:pointer}' +
    '.pcmt-cr-x:hover,.pcmt-cr-x:focus-visible{background:rgba(165,220,221,.25);outline:none}' +
    '@media (prefers-reduced-motion:reduce){.pcmt-cr-back,.pcmt-cr{transition:none}}';
  (document.head || document.documentElement).appendChild(css);

  var open = null, back = null;
  function isLink(el) { return el && el.tagName === 'B' && el.closest && el.closest('footer') && el.textContent.trim() === 'PCMT'; }
  function mark() {
    var bs = document.querySelectorAll('footer b');
    for (var i = 0; i < bs.length; i++) if (isLink(bs[i]) && !bs[i].classList.contains('pcmt-credits-link')) {
      bs[i].classList.add('pcmt-credits-link'); bs[i].setAttribute('role', 'button'); bs[i].setAttribute('tabindex', '0');
      bs[i].setAttribute('aria-haspopup', 'dialog'); bs[i].title = 'Thank You!';
    }
  }
  function close() {
    if (!open) return;
    var el = open, from = back; open = null; back = null;
    el.classList.remove('on'); setTimeout(function () { el.remove(); }, 200);
    document.removeEventListener('keydown', onKey, true);
    if (from && from.focus) from.focus();
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); open.querySelector('.pcmt-cr-x').focus(); }
  }
  function show(from) {
    if (open) return;
    back = from;
    var wrap = document.createElement('div');
    wrap.className = 'pcmt-cr-back';
    wrap.innerHTML = '<div class="pcmt-cr" role="dialog" aria-modal="true" aria-labelledby="pcmt-cr-t">' +
      '<button type="button" class="pcmt-cr-x" aria-label="Close">&times;</button>' +
      '<h2 id="pcmt-cr-t">Thank You!</h2><ul></ul>' +
      '<p class="pcmt-cr-f">fantasy.pcmt.gg · Plat Chat Members Tourney</p></div>';
    var ul = wrap.querySelector('ul');
    NAMES.forEach(function (n) { var li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.closest('.pcmt-cr-x')) close(); });
    document.body.appendChild(wrap);
    open = wrap;
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(function () { wrap.classList.add('on'); wrap.querySelector('.pcmt-cr-x').focus(); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('b'); if (isLink(b)) { e.preventDefault(); show(b); } });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && isLink(e.target)) { e.preventDefault(); show(e.target); } });
  function watch() { mark(); new MutationObserver(mark).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
})();


/* Privacy notice window (footer link "Privacy notice", or #privacy in the address) and the Delete my account window
   (in the Account window). Both use the glass panel style of the Thank You window above. */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.textContent =
    '.pcmt-cr.pcmt-wide{max-width:640px;max-height:min(86vh,820px);overflow:auto;text-align:left}' +
    '.pcmt-pv h3{margin:22px 0 6px;font:600 13px/1.3 "National Park",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#a5dcdd}' +
    '.pcmt-pv p,.pcmt-pv li{margin:0 0 8px;font-size:15px;line-height:1.55;color:#d6e4e4}' +
    '.pcmt-cr .pcmt-pv ul,.pcmt-cr .pcmt-del ul{display:block;list-style:disc;margin:0 0 12px;padding-left:20px}' +
    '.pcmt-cr .pcmt-pv li,.pcmt-cr .pcmt-del li{padding:0;border:0;border-radius:0;background:none;font-weight:400;font-size:15px;line-height:1.55;margin:0 0 6px;color:#d6e4e4}' +
    '.pcmt-cr.pcmt-wide h2{font-size:30px;margin-bottom:16px;padding-right:44px}' +
    '.pcmt-pv .pcmt-pv-date{margin:-12px 0 4px;font:12px "National Park",system-ui,sans-serif;color:#93a9aa}' +
    '.pcmt-del p{margin:0 0 12px;font-size:15px;line-height:1.55;color:#d6e4e4}' +
    '.pcmt-del label{display:block;margin:4px 0 6px;font:12px "National Park",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#93a9aa}' +
    '.pcmt-del input{width:100%;box-sizing:border-box;height:46px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff;font:600 16px "National Park",system-ui,sans-serif;letter-spacing:.1em}' +
    '.pcmt-del input:focus{outline:none;border-color:#ff8a80;box-shadow:0 0 0 3px rgba(255,138,128,.3)}' +
    '.pcmt-del-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;margin-top:18px}' +
    '.pcmt-del-row button{min-height:46px;padding:0 20px;border-radius:10px;font:700 13px "National Park",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}' +
    '.pcmt-del-no{border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#eaf4f4}' +
    '.pcmt-del-yes{border:1px solid #ff8a80;background:#ff8a80;color:#1a0b0a}' +
    '.pcmt-del-yes:disabled{opacity:.4;cursor:not-allowed}' +
    '.pcmt-del-row button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.pcmt-del-msg{margin:12px 0 0;min-height:1.4em;font-size:14px;color:#ff8a80}' +
    '.pcmt-del-msg.ok{color:#8be4b7}' +
    '.pcmt-acct-me{display:flex;align-items:center;gap:14px;margin:0 0 18px}' +
    '.pcmt-acct-me img,.pcmt-acct-me .av{width:56px;height:56px;border-radius:50%;flex:none;object-fit:cover;background:#13292b;display:grid;place-items:center;font:700 22px "National Park",system-ui,sans-serif;color:#a5dcdd}' +
    '.pcmt-acct-me b{display:block;font:700 18px "National Park",system-ui,sans-serif;color:#fff}' +
    '.pcmt-acct-pic{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 20px}' +
    '.pcmt-acct-pic button,.pcmt-acct-pic .pcmt-acct-up{display:inline-flex;margin:0;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#eaf4f4;font:700 12px "National Park",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}' +
    '.pcmt-acct-pic .pcmt-acct-up:focus-within{outline:2px solid #a5dcdd;outline-offset:2px}' +
    '.pcmt-acct-pic [hidden]{display:none}' +
    '.pcmt-acct-pic input[type=file]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}' +
    '.pcmt-acct-me span{font-size:13px;color:#93a9aa}' +
    '.pcmt-acct input{letter-spacing:.02em}' +
    '.pcmt-acct input:focus{border-color:#a5dcdd;box-shadow:0 0 0 3px rgba(165,220,221,.3)}' +
    '.pcmt-acct .hint{margin:8px 0 0;font-size:13px;line-height:1.5;color:#93a9aa}' +
    '.pcmt-acct .pcmt-del-yes{border-color:#a5dcdd;background:#a5dcdd;color:#000}' +
    '.pcmt-acct-danger{margin-top:24px;padding-top:18px;border-top:1px solid rgba(255,138,128,.3)}' +
    '.pcmt-acct-danger h3{margin:0 0 6px;font:600 13px "National Park",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#ff8a80}' +
    '.pcmt-acct-danger p{margin:0 0 12px;font-size:14px}' +
    '.pcmt-acct-danger button{min-height:44px;padding:0 18px;border-radius:10px;border:1px solid #ff8a80;background:transparent;color:#ff8a80;font:600 13px "National Park",system-ui,sans-serif;letter-spacing:.06em;cursor:pointer}' +
    '.pcmt-acct-danger button:hover{background:rgba(255,138,128,.1)}' +
    '.pcmt-acct-danger button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    'html.pcmt-light .pcmt-acct-danger h3,html.pcmt-light .pcmt-acct-danger button{color:#b3261e;border-color:#b3261e}' +
    '.pcmt-acct-login{display:inline-flex;align-items:center;min-height:46px;padding:0 20px;border-radius:10px;background:#4752C4;color:#fff;font:700 13px "National Park",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}' +
    '.pcmt-set-row{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:16px 0;border-top:1px solid rgba(255,255,255,.12)}' +
    '.pcmt-set-name{display:block;font-size:17px;font-weight:700;color:#fff}' +
    '.pcmt-set-note{display:block;margin-top:4px;font-size:14px;line-height:1.45;color:#c4d4d4}' +
    '.pcmt-switch{flex:none;position:relative;width:56px;height:32px;padding:0;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);cursor:pointer;transition:background .2s,border-color .2s}' +
    '.pcmt-switch span{position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#eaf4f4;box-shadow:0 2px 6px rgba(0,0,0,.4);transition:transform .2s}' +
    '.pcmt-switch[aria-checked="true"]{background:#a5dcdd;border-color:#a5dcdd}' +
    '.pcmt-switch[aria-checked="true"] span{transform:translateX(24px);background:#0d1416}' +
    '.pcmt-switch:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
    '.pcmt-set-foot{margin:14px 0 0;padding-top:14px;border-top:1px solid rgba(255,255,255,.12);font:12px "National Park",system-ui,sans-serif;color:#93a9aa}' +
    '.pcmt-cr.pcmt-pr-win{max-width:780px}' +
    '.pcmt-pr-sub{margin:-10px 0 14px;font:12px "National Park",system-ui,sans-serif;color:#93a9aa}' +
    '.pcmt-pr-wrap{overflow-x:auto}' +
    '.pcmt-pr-t{width:100%;border-collapse:collapse;font-size:14px}' +
    '.pcmt-pr-t th{padding:0 8px 8px;text-align:right;font:600 11px "National Park",system-ui,sans-serif;color:#93a9aa;white-space:nowrap}' +
    '.pcmt-pr-t td{padding:9px 8px;border-top:1px solid rgba(255,255,255,.12);text-align:right;font-family:"National Park",system-ui,sans-serif;color:#c4d4d4;white-space:nowrap}' +
    '.pcmt-pr-t th:first-child,.pcmt-pr-t td.rk{text-align:left;padding-left:0}' +
    '.pcmt-pr-t td.rk{font:700 20px "Cabin Sketch","National Park",sans-serif;color:#fff;width:36px}' +
    '.pcmt-pr-t tbody tr:first-child td.rk{color:#f5d76e}' +
    '.pcmt-pr-t td.rk .mv{display:block;font:600 10px "National Park",system-ui,sans-serif;margin-top:2px}' +
    '.pcmt-pr-t .up{color:#8be4b7}.pcmt-pr-t .down{color:#ff8a80}.pcmt-pr-t .same{color:#5d7376}' +
    '.pcmt-pr-t .tm{text-align:left;white-space:normal;font-family:inherit;width:100%}' +
    '.pcmt-pr-t td.tm>span{display:flex;align-items:center;gap:10px}' +
    '.pcmt-pr-t td.tm img{width:30px;height:30px;flex:none;object-fit:contain}' +
    '.pcmt-pr-t td.tm b{font-size:15px;color:#fff}' +
    '.pcmt-pr-t td.tm em{margin-left:8px;padding:1px 6px;border-radius:4px;border:1px solid rgba(255,255,255,.2);font:600 10px "National Park",system-ui,sans-serif;font-style:normal;color:#93a9aa;vertical-align:2px}' +
    '.pcmt-pr-t td.tm small{display:block;font-size:12px;color:#93a9aa;line-height:1.3}' +
    '.pcmt-pr-t tr.out td{opacity:.55}' +
    '.pcmt-pr-t td.tm em.ch{border-color:#f5d76e;color:#f5d76e}' +
    '.pcmt-pr-t td.rt{color:#fff;font-weight:700;font-size:16px}' +
    '.pcmt-pr-t td.rt small{display:block;min-height:13px;font-size:10px;font-weight:600}' +
    '.pcmt-pr-t td.fm i{display:inline-block;width:17px;height:17px;margin-left:3px;border-radius:3px;font:700 10px/17px "National Park",system-ui,sans-serif;font-style:normal;text-align:center}' +
    '.pcmt-pr-t td.fm i.w{background:rgba(139,228,183,.18);color:#8be4b7}.pcmt-pr-t td.fm i.l{background:rgba(255,138,128,.15);color:#ff8a80}' +
    '.pcmt-pr .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
    '.pcmt-pr-note{margin:16px 0 0;font-size:13px;line-height:1.5;color:#93a9aa}' +
    '@media (max-width:560px){.pcmt-pr-t .hide-s{display:none}.pcmt-pr-t td.tm b{display:none}.pcmt-pr-t td.tm small{display:inline;font-size:14px;font-weight:700;color:#fff}.pcmt-pr-t td.tm em{order:2;margin-left:6px}.pcmt-pr-t td.tm>span>span{display:flex;align-items:center}.pcmt-pr-t td.tm img{width:24px;height:24px}.pcmt-pr-t th,.pcmt-pr-t td{padding-left:5px;padding-right:5px}}' +
    '@media (prefers-reduced-motion:reduce){.pcmt-switch,.pcmt-switch span{transition:none}}';
  (document.head || document.documentElement).appendChild(css);

  var open = null, back = null;
  function close() {
    if (!open) return;
    var el = open, from = back; open = null; back = null;
    el.classList.remove('on'); setTimeout(function () { el.remove(); }, 200);
    document.removeEventListener('keydown', onKey, true);
    if (from && from.focus) try { from.focus(); } catch (e) {}
  }
  function focusables() { return Array.prototype.filter.call(open.querySelectorAll('button,input,a[href],[tabindex="0"]'), function (x) { return !x.disabled; }); }
  function onKey(e) {
    if (!open) return;
    if (e.key === 'Escape' && !open.getAttribute('data-busy')) { e.preventDefault(); close(); }
    else if (e.key === 'Tab') {
      var f = focusables(); if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    }
  }
  function show(html, from, label, focusSel) {
    if (open) close();
    back = from || document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'pcmt-cr-back';
    wrap.innerHTML = '<div class="pcmt-cr pcmt-wide" role="dialog" aria-modal="true" aria-labelledby="' + label + '">' +
      '<button type="button" class="pcmt-cr-x" aria-label="Close">&times;</button>' + html + '</div>';
    wrap.addEventListener('click', function (e) {
      if (wrap.getAttribute('data-busy')) return;
      if (e.target === wrap || e.target.closest('.pcmt-cr-x') || e.target.closest('[data-close]')) close();
    });
    document.body.appendChild(wrap);
    open = wrap;
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(function () { wrap.classList.add('on'); (wrap.querySelector(focusSel || '.pcmt-cr-x') || wrap.querySelector('.pcmt-cr-x')).focus(); });
    return wrap;
  }

  var PRIVACY = '<div class="pcmt-pv"><h2 id="pcmt-pv-t">Privacy notice</h2><p class="pcmt-pv-date">Last updated November 19, 2026</p>' +
    '<p>fantasy.pcmt.gg is a free fan site for the Plat Chat Members Tourney, run by the PCMT Team. This is what we keep about you and why.</p>' +
    '<h3>What we keep</h3><ul>' +
    '<li><b>From Discord, when you log in:</b> your display name, avatar, username and Discord account ID. We use them to know it’s you and to show your name on the leaderboards.</li>' +
    '<li><b>Your email:</b> Discord sends it when you log in, but we throw it away straight away. It is never stored.</li>' +
    '<li><b>What you do on the site:</b> your decks and deck names (with when you saved them), Pick’ems picks, Credits, cards and codes you redeem.</li>' +
    '<li><b>Comments and complaints</b> you send from Home.</li>' +
    '<li><b>Login records:</b> our database provider keeps the time, IP address and browser of each login, to keep you signed in and stop abuse.</li>' +
    '<li><b>Page visits:</b> we count how many times each page is opened each day, with no names, accounts or devices attached, to see which pages get used.</li>' +
    '<li><b>On your device:</b> your browser remembers your login and some settings (favorites, opened packs, panels you collapsed). This is not used for tracking or ads.</li></ul>' +
    '<h3>Who can see it</h3><ul>' +
    '<li><b>Everyone:</b> your username if you picked one (else your Discord display name) and avatar, your saved decks and deck names, and your place in the standings.</li>' +
    '<li><b>Only you:</b> your Pick’ems picks before they score, your Credits and your cards.</li>' +
    '<li><b>PCMT Team staff:</b> comments and complaints, and the account details above when needed to run the site.</li>' +
    '<li>We never sell your information, show ads, or share it with anyone else.</li></ul>' +
    '<h3>Services we use</h3><p>Discord (login), Supabase (database), Cloudflare (hosting) and Google Fonts (lettering). Like any website, they can see your IP address when your browser contacts them.</p>' +
    '<h3>How long we keep it</h3><p>For as long as you have an account. Delete it any time with <b>Delete my account</b> in the Account window: your account, decks, picks, Credits, cards and comments are removed straight away. Login records are removed with the account.</p>' +
    '<h3>Your choices</h3><p>You can ask what we hold about you, ask us to fix it, or delete your account. Use the comments and complaints box on Home or message the PCMT Team on Discord.</p>' +
    '<h3>Age</h3><p>You need a Discord account to log in, so you must meet Discord’s minimum age (13 in most countries).</p>' +
    '<h3>Changes</h3><p>If this notice changes, the date at the top changes too.</p></div>';
  function showPrivacy(from) { show(PRIVACY, from, 'pcmt-pv-t'); }

  // EMEA power rankings (rankings.js, written hourly from PCMT.gg results by tools/pcmt-sync.js). Opened from the
  // Group A / Group B box on Pick'ems ([data-pcmt-power]). Knocked-out teams are worked out from pickems.js.
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function knockedOut(event) {
    var b = (window.PCMT_PICKEMS || []).filter(function (x) { return x.event === event; })[0], out = {};
    if (!b) return out;
    var won = {}, lost = {}, used = {};
    b.series.forEach(function (s) { [s.a, s.b].forEach(function (r) { used[r] = 1; }); });
    function team(r) { return /^W\d+$/.test(r) ? won[r.slice(1)] : /^L\d+$/.test(r) ? lost[r.slice(1)] : b.seeds[r]; }
    b.series.slice().sort(function (x, y) { return x.n - y.n; }).forEach(function (s) {
      var a = team(s.a), c = team(s.b);
      if (!a || !c || !s.score) return;
      var aw = s.score[0] > s.score[1];
      won[s.n] = aw ? a : c; lost[s.n] = aw ? c : a;
      if (!used['L' + s.n]) out[lost[s.n]] = 1;
      if (!used['W' + s.n]) out[won[s.n]] = 'champ';   // won the grand final
    });
    // Once the playoffs are over only the champions are marked (group-stage teams were never in the bracket either).
    var champ = Object.keys(out).filter(function (k) { return out[k] === 'champ'; })[0];
    if (champ) { out = {}; out[champ] = 'champ'; }
    return out;
  }
  var POWER_NAMES = { 's2-emea': ['EMEA', 'Season 2'], 's3-na': ['NA', 'Season 3'] };
  function showPower(from, event) {
    event = event || (from && from.getAttribute && from.getAttribute('data-pcmt-power')) || 's2-emea';
    var P = (window.PCMT_POWER || {})[event], nm = POWER_NAMES[event] || [event, ''];
    var logos = window.PCMT_PICKEM_TEAMS || {}, out = knockedOut(event);
    var body;
    if (!P || !P.teams || !P.teams.length) body = '<p class="pcmt-pr-note">The rankings aren’t available right now. Check back soon.</p>';
    else {
      var now = Date.now();
      var ago = function (iso) {
        if (!iso) return '—';
        var d = Math.floor((now - Date.parse(iso)) / 864e5);
        return d < 1 ? 'today' : d === 1 ? '1d ago' : d < 7 ? d + 'd ago' : d < 60 ? Math.floor(d / 7) + 'w ago' : Math.floor(d / 30) + 'mo ago';
      };
      var rows = P.teams.map(function (t) {
        var lg = logos[t.code] || {};
        var ch = t.change > 0 ? '<span class="up">+' + t.change + '</span>' : t.change < 0 ? '<span class="down">' + t.change + '</span>' : '';
        var mv = t.last == null || t.last === t.rank ? '' : t.last > t.rank ? '<span class="up" title="Up ' + (t.last - t.rank) + ' since last week">▲' + (t.last - t.rank) + '</span>'
          : '<span class="down" title="Down ' + (t.rank - t.last) + ' since last week">▼' + (t.rank - t.last) + '</span>';
        var st = t.streak ? '<span class="' + (/W$/.test(t.streak) ? 'up' : 'down') + '">' + esc(t.streak) + '</span>' : '—';
        return '<tr' + (out[t.code] === 1 ? ' class="out"' : '') + '><td class="rk">' + t.rank + '<span class="mv">' + mv + '</span></td>' +
          '<td class="tm"><span>' + (lg.logo ? '<img src="' + esc(lg.logo) + '" alt="">' : '') +
          '<span><b>' + esc(t.name) + '</b>' + (out[t.code] === 'champ' ? '<em class="ch">Champions</em>' : out[t.code] ? '<em>Out</em>' : '') + '<small>' + esc(t.code) + '</small></span></span></td>' +
          '<td class="rt">' + t.rating + '<small>' + ch + '</small></td><td>' + st + '</td><td>' + t.w + '–' + t.l + '</td><td class="hide-s">' + ago(t.lastPlayed) + '</td></tr>';
      }).join('');
      var upd = P.updated ? new Date(P.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
      body = '<p class="pcmt-pr-sub">' + nm[1] + (upd ? ' · through the games of ' + esc(upd) : '') + '</p>' +
        '<div class="pcmt-pr-wrap"><table class="pcmt-pr-t"><thead><tr><th>Rank</th><th class="tm">Team</th><th>Rating</th><th>Streak</th><th title="Series won–lost">Record</th>' +
        '<th class="hide-s">Last played</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>' +
        '<p class="pcmt-pr-note">Ranked like VLR.gg: an Elo rating from every ' + nm[0] + ' ' + nm[1] + ' series on PCMT.gg. Teams start at 1500; beating a higher-rated team earns more, playoff series and sweeps count more. Changes are over the last week of games. Updates every hour.</p>';
    }
    var w = show('<div class="pcmt-pr"><h2 id="pcmt-pr-t">' + nm[0] + ' Power Rankings</h2>' + body + '</div>', from, 'pcmt-pr-t');
    w.querySelector('.pcmt-cr').classList.add('pcmt-pr-win');
  }

  function showDelete(from) {
    var L = window.PCMT_LEAGUE;
    if (!L || !L.signedIn) { if (L && L.toast) L.toast('Log in with Discord to delete your account.'); return; }
    var name = (window.PCMT_AUTH && window.PCMT_AUTH.name) || 'your account';
    var w = show('<div class="pcmt-del"><h2 id="pcmt-del-t">Delete your account?</h2>' +
      '<p>This permanently deletes <b class="pcmt-del-name"></b> from fantasy.pcmt.gg:</p>' +
      '<ul><li>your decks and deck names, and your place on the leaderboards</li><li>your Pick’ems picks and standings</li>' +
      '<li>your Credits, cards and unlocks</li><li>your comments and complaints</li></ul>' +
      '<p><b>This can’t be undone.</b> If you log in with Discord again later, you start over with a new, empty account.</p>' +
      '<label for="pcmt-del-in">Type DELETE to confirm</label><input id="pcmt-del-in" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false">' +
      '<div class="pcmt-del-row"><button type="button" class="pcmt-del-no" data-close>Keep my account</button><button type="button" class="pcmt-del-yes" disabled>Delete my account</button></div>' +
      '<p class="pcmt-del-msg" role="status" aria-live="polite"></p></div>', from, 'pcmt-del-t', '.pcmt-del-no');
    w.querySelector('.pcmt-del-name').textContent = name;
    var inp = w.querySelector('#pcmt-del-in'), yes = w.querySelector('.pcmt-del-yes'), msg = w.querySelector('.pcmt-del-msg');
    inp.addEventListener('input', function () { yes.disabled = inp.value.trim().toUpperCase() !== 'DELETE'; });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !yes.disabled) yes.click(); });
    yes.addEventListener('click', function () {
      if (inp.value.trim().toUpperCase() !== 'DELETE') return;
      w.setAttribute('data-busy', '1'); yes.disabled = true; inp.disabled = true; w.querySelector('.pcmt-del-no').disabled = true;
      msg.className = 'pcmt-del-msg ok'; msg.textContent = 'Deleting…';
      L.deleteAccount().then(function () {
        msg.textContent = 'Your account has been deleted. Taking you to Home…';
        setTimeout(function () { location.href = 'home.html'; }, 1800);
      }, function (e) {
        w.removeAttribute('data-busy'); inp.disabled = false; w.querySelector('.pcmt-del-no').disabled = false;
        yes.disabled = inp.value.trim().toUpperCase() !== 'DELETE';
        msg.className = 'pcmt-del-msg'; msg.textContent = 'Couldn’t delete your account: ' + (e && e.message ? e.message : 'try again.');
      });
    });
  }

  // Settings: a window with per-device options (light mode), saved in this browser only.
  function showSettings(from) {
    var looks = window.PCMT_LOOKS || [];   // [{ id, name, note, on(), set(on) }] registered by the look blocks below
    var w = show('<div class="pcmt-set"><h2 id="pcmt-set-t">Settings</h2>' + looks.map(function (k) {
      return '<div class="pcmt-set-row"><div><span class="pcmt-set-name" id="pcmt-set-' + k.id + '-l">' + k.name + '</span></div>' +
        '<button type="button" class="pcmt-switch" data-look="' + k.id + '" role="switch" aria-labelledby="pcmt-set-' + k.id + '-l"><span></span></button></div>';
    }).join('') + '<p class="pcmt-set-foot">Saved on this device only.</p></div>', from, 'pcmt-set-t', '.pcmt-switch');
    function draw() { looks.forEach(function (k) { var b = w.querySelector('[data-look="' + k.id + '"]'); if (b) b.setAttribute('aria-checked', k.on() ? 'true' : 'false'); }); }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-look]'); if (!b) return;
      var pick = null; looks.forEach(function (k) { if (k.id === b.getAttribute('data-look')) pick = k; });
      if (!pick) return;
      var turnOn = !pick.on();
      // looks in the same group can't be on together: switching one on switches the others off
      if (turnOn && pick.group) looks.forEach(function (k) { if (k !== pick && k.group === pick.group && k.on()) k.set(false); });
      pick.set(turnOn);
      draw();
    });
    draw();
  }
  window.PCMT_SETTINGS = { show: showSettings };

  // Account window (update): the person button next to Settings. Pick a username that shows on the leaderboards instead
  // of your Discord name; it can change once every 30 days (the server checks too: setup/usernames.sql).
  var USERNAME_RE = /^[A-Za-z0-9_.-]{3,20}$/, DAY = 864e5;
  function escA(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function showAccount(from) {
    var A = window.PCMT_ACCOUNT, me = A && A.me && A.me();
    if (!me) {
      show('<div class="pcmt-del pcmt-acct"><h2 id="pcmt-acct-t">Account</h2><p>Log in with Discord to pick a username for the leaderboards.</p>' +
        '<div class="pcmt-del-row"><a class="pcmt-acct-login" href="login.html">Log in with Discord</a></div></div>', from, 'pcmt-acct-t', '.pcmt-acct-login');
      return;
    }
    var next = me.usernameChangedAt ? me.usernameChangedAt + 30 * DAY : 0, wait = next > Date.now();
    var when = wait ? new Date(next).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
    function avHtml() { var src = me.picture || me.avatar; return src ? '<img src="' + escA(src) + '" alt="">' : '<span class="av" aria-hidden="true">' + escA((me.username || me.name).charAt(0).toUpperCase()) + '</span>'; }
    var av = avHtml();
    var w = show('<div class="pcmt-del pcmt-acct"><h2 id="pcmt-acct-t">Account</h2>' +
      '<div class="pcmt-acct-me">' + av + '<div><b>' + escA(me.username || me.name) + '</b><span>Discord: ' + escA(me.name) + '</span></div></div>' +
      // Profile picture (update): shows next to the name on The Deck Leaderboard
      '<label for="pcmt-acct-file">Profile picture</label><div class="pcmt-acct-pic">' +
      '<label class="pcmt-acct-up">Upload picture<input id="pcmt-acct-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-acct-pic></label>' +
      '<button type="button" data-acct-pic-rm' + (me.picture ? '' : ' hidden') + '>Remove picture</button></div>' +
      '<label for="pcmt-acct-u">Username</label>' +
      '<input id="pcmt-acct-u" type="text" maxlength="20" autocomplete="off" spellcheck="false" value="' + escA(me.username) + '" placeholder="' + escA(me.name.replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 20)) + '"' + (wait ? ' disabled' : '') + ' aria-describedby="pcmt-acct-h">' +
      (wait ? '<p class="hint" id="pcmt-acct-h">You can change your username again on ' + when + '.</p>' : '') +
      '<p class="pcmt-del-msg" role="status" aria-live="polite"></p>' +
      '<div class="pcmt-del-row"><button type="button" class="pcmt-del-no" data-close>Close</button>' +
      (wait ? '' : '<button type="button" class="pcmt-del-yes" data-acct-save>Save username</button>') + '</div>' +
      // Delete account (moved here from Home, Nov 27 2026): opens the confirm window (type DELETE)
      '<section class="pcmt-acct-danger" aria-labelledby="pcmt-acct-dh"><h3 id="pcmt-acct-dh">Delete account</h3>' +
      '<p>Remove your account and everything saved with it. See the <a href="#privacy" data-pcmt-privacy>privacy notice</a> for what we keep.</p>' +
      '<button type="button" data-pcmt-delete>Delete account</button></section></div>', from, 'pcmt-acct-t', wait ? '.pcmt-del-no' : '#pcmt-acct-u');
    var input = w.querySelector('#pcmt-acct-u'), msg = w.querySelector('.pcmt-del-msg'), save = w.querySelector('[data-acct-save]');
    function say(t, ok) { msg.textContent = t; msg.classList.toggle('ok', !!ok); }
    // Profile picture: cropped to the middle square and shrunk to 256 x 256 here, then uploaded
    var picIn = w.querySelector('[data-acct-pic]'), picRm = w.querySelector('[data-acct-pic-rm]');
    function showPic() {
      var box = w.querySelector('.pcmt-acct-me'), old = box.querySelector('img,.av'), tmpl = document.createElement('div');
      tmpl.innerHTML = avHtml(); box.replaceChild(tmpl.firstChild, old); picRm.hidden = !me.picture;
    }
    function picBusy(on) { picIn.disabled = on; picRm.disabled = on; if (on) w.setAttribute('data-busy', '1'); else w.removeAttribute('data-busy'); }
    function shrink(file) {
      return new Promise(function (ok, no) {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var n = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas');
          c.width = c.height = 256;
          c.getContext('2d').drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, 0, 0, 256, 256);
          URL.revokeObjectURL(url);
          c.toBlob(function (b) { b ? ok(b) : no(new Error('That picture couldn\'t be read.')); }, 'image/webp', 0.85);
        };
        img.onerror = function () { URL.revokeObjectURL(url); no(new Error('That file isn\'t a picture this browser can open.')); };
        img.src = url;
      });
    }
    picIn.addEventListener('change', function () {
      var f = picIn.files && picIn.files[0]; picIn.value = '';
      if (!f) return;
      if (!/^image\//.test(f.type)) { say('Pick a picture (PNG, JPG, WebP or GIF).'); return; }
      if (f.size > 15 * 1024 * 1024) { say('That picture is too big. Pick one under 15 MB.'); return; }
      picBusy(true); say('Uploading…', true);
      shrink(f).then(function (b) { return A.setPicture(b); }).then(function () {
        showPic(); say('Saved. Your picture shows next to your name on the leaderboard.', true);
        if (window.PCMT_REDRAW) window.PCMT_REDRAW();
      }).catch(function (e) { say(String(e && e.message || e)); }).then(function () { picBusy(false); });
    });
    picRm.addEventListener('click', function () {
      picBusy(true); say('Removing…', true);
      A.setPicture(null).then(function () { showPic(); say('Removed. Your Discord avatar shows again.', true); if (window.PCMT_REDRAW) window.PCMT_REDRAW(); })
        .catch(function (e) { say(String(e && e.message || e)); }).then(function () { picBusy(false); });
    });
    if (!save) return;
    function go() {
      var v = input.value.trim();
      if (v === (me.username || '')) { say('That\'s already your username.'); return; }
      if (v && !USERNAME_RE.test(v)) { say('Use 3 to 20 letters, numbers, _ . or -, with no spaces.'); return; }
      if (v && window.PCMT_CENSOR_NAME && window.PCMT_CENSOR_NAME(v).bad) { say('That username isn\'t allowed. Pick another one.'); return; }
      save.disabled = true; w.setAttribute('data-busy', '1'); say('Saving…', true);
      window.PCMT_LEAGUE.api('/rest/v1/profiles?id=eq.' + me.id, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { username: v || null } }).then(function (rows) {
        var row = Array.isArray(rows) ? rows[0] : null;
        if (!row) throw new Error('Your account couldn\'t be found. Log in again and try once more.');
        A.useUsername(row);
        say(v ? 'Saved. You\'re ' + v + ' on the leaderboards now.' : 'Saved. Your Discord name shows on the leaderboards again.', true);
        w.querySelector('.pcmt-acct-me b').textContent = v || me.name;
        input.disabled = true; save.remove();
        if (window.PCMT_REDRAW) window.PCMT_REDRAW();
      }).catch(function (e) {
        var t = String(e && e.message || e);
        say(/23505|duplicate|unique/i.test(t) ? 'That username is taken. Pick another one.' : /23514|profiles_username_ok/.test(t) ? 'Use 3 to 20 letters, numbers, _ . or -, with no spaces.' : t.replace(/^.*?(That username|You can change)/, '$1'));
        save.disabled = false;
      }).then(function () { w.removeAttribute('data-busy'); });
    }
    save.addEventListener('click', go);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  }
  window.PCMT_ACCOUNT_UI = { show: showAccount };
  document.addEventListener('click', function (e) {
    var ac = e.target.closest && e.target.closest('[data-pcmt-account],a[href="#account"]');
    if (ac) { e.preventDefault(); showAccount(ac); return; }
    var st = e.target.closest && e.target.closest('[data-pcmt-settings],a[href="#settings"]');
    if (st) { e.preventDefault(); showSettings(st); return; }
    var a = e.target.closest && e.target.closest('[data-pcmt-privacy],a[href="#privacy"]');
    if (a) { e.preventDefault(); showPrivacy(a); return; }
    var pw = e.target.closest && e.target.closest('[data-pcmt-power]');
    if (pw) { e.preventDefault(); showPower(pw); return; }
    var d = e.target.closest && e.target.closest('[data-pcmt-delete]');
    if (d) { e.preventDefault(); showDelete(d); }
  });
  window.PCMT_PRIVACY = { show: showPrivacy, deleteAccount: showDelete };
  window.PCMT_POWER_UI = { show: showPower };
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-pcmt-power]') && !open) { e.preventDefault(); showPower(e.target.closest('[data-pcmt-power]')); }
  });
  function fromHash() { if (location.hash === '#account') setTimeout(function () { showAccount(null); }, 400); else if (location.hash === '#privacy') setTimeout(function () { showPrivacy(null); }, 400); else if (location.hash === '#settings') setTimeout(function () { showSettings(null); }, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromHash); else fromHash();
  window.addEventListener('hashchange', fromHash);
})();


/* Glass mode was removed (Nov 27 2026). Browsers that had it on drop the saved setting. */
try { localStorage.removeItem('pcmt-glass'); } catch (e) {}


/* Calmer look (Nov 27 2026): a quieter page bar on every built page (page titles keep the sketch font). Player cards, deck backs,
   auras and animations keep their own look. */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.textContent =
    // the page bar: normal case, no letter spacing; the current page is a soft tint instead of a solid block
    "nav[aria-label='Main'] a{text-transform:none!important;letter-spacing:0!important;font-size:14px!important;font-weight:500!important}" +
    "nav[aria-label='Main'] a:hover{background:rgba(165,220,221,.08)}" +
    "nav[aria-label='Main'] a[aria-current]{background:rgba(165,220,221,.14)!important;color:#a5dcdd!important;font-weight:600!important}" +
    "html.pcmt-light nav[aria-label='Main'] a[aria-current]{background:#dff1f1!important;color:#17767a!important}";
  (document.head || document.documentElement).appendChild(css);
})();


/* Light mode (Settings): html.pcmt-light swaps the dark palette for a light one. The pages keep their colours inline,
   so each dark colour the site uses is mapped to a light one below (backgrounds, text, borders). Card backs, team
   colours, logos and buttons keep their own colours.
   Saved per device ('pcmt-light'). A new inline colour added to the boards needs a line here to follow. */
(function () {
  'use strict';
  var KEY = 'pcmt-light', d = document.documentElement;
  function read() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  var P = 'html.pcmt-light ';
  var BG = { '#0f1d1e': '#e3f2f2', '#0d1416': '#eef3f3', '#111a1c': '#ffffff', '#172124': '#ffffff', '#080b0c': '#f3f7f7', '#13292b': '#dff1f1', '#111819': '#eef3f3', '#2a3a3e': '#d5e0e0' };
  var FG = { '#eaf4f4': '#142322', '#c4d4d4': '#3b5153', '#93a9aa': '#566d6f', '#a5dcdd': '#17767a', '#f5d76e': '#8a6a0a', '#ff8a80': '#c0392b',
             '#8be4b7': '#1e8a57', '#ef8f8f': '#c0392b', '#7f9597': '#677d7f', '#d6e4e4': '#2b3f40' };
  var BD = { '#2a3a3e': '#d5e0e0', '#3a4f53': '#b9caca', '#3a2a2a': '#e6c9c6' };
  var rules = [
    P.trim() + '{color-scheme:light}',
    P + 'body{background:#eef3f3!important}',
    P + 'a{color:#17767a}', P + 'a:hover{color:#0d4f52}',
    P + '*{scrollbar-color:#b9caca #eef3f3}',
    P + '.hm-panel,' + P + '.hm-tile{background:#ffffff!important;border-color:#d5e0e0!important;box-shadow:0 1px 2px rgba(20,35,34,.06),0 6px 18px rgba(20,35,34,.06)}',
    P + '.hm-cc textarea,' + P + 'input[type=text],' + P + 'input[type=search],' + P + 'select{background-color:#ffffff!important;color:#142322!important;border-color:#b9caca!important}',
    P + 'input::placeholder,' + P + 'textarea::placeholder{color:#7b9092!important}',
    P + 'table.grid,' + P + '.sheet{background:#ffffff!important}',
    // white role icons (duelist, initiator, sentinel, controller) turn dark
    P + 'img[src*="3911a104"],' + P + 'img[src*="8f7fb7ff"],' + P + 'img[src*="006daf34"],' + P + 'img[src*="783fdcc5"]{filter:invert(1) brightness(.35)}'
  ];
  Object.keys(BG).forEach(function (h) {
    // round elements (the logo circle on card backs) keep the card's own dark colour
    rules.push(P + '[style*="background: ' + h + '"]:not([style*="border-radius: 50%"]),' + P + '[style*="background:' + h + '"]:not([style*="border-radius:50%"]){background-color:' + BG[h] + '!important}');
  });
  // panels get a soft shadow so white-on-light still reads as a card
  rules.push(P + '[style*="background: #172124"][style*="border-radius: 12px"]{box-shadow:0 1px 2px rgba(20,35,34,.06),0 6px 18px rgba(20,35,34,.06)}');
  Object.keys(FG).forEach(function (h) {
    rules.push(P + '[style*=" color: ' + h + '"],' + P + '[style^="color: ' + h + '"],' + P + '[style*=";color:' + h + '"],' + P + '[style^="color:' + h + '"]{color:' + FG[h] + '!important}');
  });
  Object.keys(BD).forEach(function (h) {
    rules.push(P + '[style*="solid ' + h + '"],' + P + '[style*="dashed ' + h + '"]{border-color:' + BD[h] + '!important}');
  });
  var css = document.createElement('style');
  css.textContent = rules.join('');
  (document.head || d).appendChild(css);
  function apply(on) { d.classList.toggle('pcmt-light', !!on); }
  apply(read());
  // Text in a team's own colour (yellows, lime, near-white) can be too pale on white. While light mode is on, any inline
  // text colour with less than 3.5:1 contrast on a light background is darkened just enough (the original is kept in
  // data-pcmt-c and put back when light mode goes off). Text sitting on a dark or pictured background is left alone.
  function rgb(c) { var m = String(c).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; }
  function lum(v) { return [0, 1, 2].reduce(function (t, i) { var c = v[i] / 255; c = c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); return t + [0.2126, 0.7152, 0.0722][i] * c; }, 0); }
  function onDark(el) {
    for (var e = el; e && e !== document.body; e = e.parentElement) {
      var cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && !/^url\(/.test(cs.backgroundImage) ) return true;
      var b = rgb(cs.backgroundColor);
      if (b && b[3] > 0.5) return lum(b) < 0.35;
    }
    return false;
  }
  var seen = new WeakMap();
  function fix() {
    if (!d.classList.contains('pcmt-light')) return;
    var els = document.querySelectorAll('[style*="color"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.hasAttribute('data-pcmt-c') || !el.style.color) continue;
      var st = el.getAttribute('style'); if (seen.get(el) === st) continue;   // already checked with this style
      seen.set(el, st);
      var v = rgb(getComputedStyle(el).color); if (!v) continue;
      if ((1.05) / (lum(v) + 0.05) >= 3.5 || onDark(el)) continue;
      var k = 1;
      while (k > 0.2 && 1.05 / (lum([v[0] * k, v[1] * k, v[2] * k]) + 0.05) < 3.5) k -= 0.05;
      el.setAttribute('data-pcmt-c', el.style.color);
      el.style.setProperty('color', 'rgb(' + Math.round(v[0] * k) + ',' + Math.round(v[1] * k) + ',' + Math.round(v[2] * k) + ')', 'important');
    }
  }
  function unfix() {
    seen = new WeakMap();
    var els = document.querySelectorAll('[data-pcmt-c]');
    for (var i = 0; i < els.length; i++) { els[i].style.setProperty('color', els[i].getAttribute('data-pcmt-c')); els[i].removeAttribute('data-pcmt-c'); }
  }
  var queued = false;
  function soon() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; fix(); }); } }
  function watch() {
    new MutationObserver(function (list) {
      // a redraw that changes an element's colour drops its mark, so it's checked again
      list.forEach(function (m) { if (m.type === 'attributes' && m.target.hasAttribute && m.target.hasAttribute('data-pcmt-c') && m.target.style.getPropertyPriority('color') !== 'important') m.target.removeAttribute('data-pcmt-c'); });
      soon();
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style'] });
    soon();
  }
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
  var api = {
    on: function () { return d.classList.contains('pcmt-light'); },
    set: function (on) { apply(on); if (on) soon(); else unfix(); try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {} }
  };
  (window.PCMT_LOOKS = window.PCMT_LOOKS || []).unshift({ id: 'light', group: 'theme', name: 'Light mode', note: 'A bright, light look for the whole site.', on: api.on, set: api.set });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(e.newValue === '1'); });
})();

/* Pick'ems team rosters (Nov 10 2026): hovering (or focusing) a team in the bracket or the groups ([data-pcmt-team])
   opens a small window with that team's players and their ACS. In a bracket series that's been played
   ([data-pcmt-series] = its pcmt.gg url, looked up in series-stats.js from the hourly sync, or else PCMT_RESULTS in
   data.js) it's each player's ACS in that series, with their K/D/A small after the name;
   anywhere else, or before the series is played, it's their season ACS (PCMT.gg's stats page). The season numbers come from rosters.js,
   written from pcmt.gg/stats by tools/pcmt-rosters.js in the same hourly PCMT.gg sync that updates the Pick'ems
   bracket (pickems.js), for every season. The bracket says which season it is ([data-pcmt-season], e.g. "S3 NA"),
   so a new season with new teams works on its own. Role icons come from trumps-cards.js where a player has a card.
   The native title tooltip is moved aside while the window is open so the two don't stack. */
(function () {
  'use strict';
  if (!document.querySelector || !/pickems\.html$|\/pickems$/.test(location.pathname)) return;
  var ROLE_ICONS = { duelist: '3911a104cbddaf481d7a7bf070a2e696.png', initiator: '8f7fb7ffa93c48ba09a00fcd223c7f7c.png',
                     sentinel: '006daf34642009c6f6749139f80a613e.png', controller: '783fdcc50fe04d2622938ee185d4ed32.png' };
  var box = null, cur = null, loading = null;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function script(src) {
    return new Promise(function (res) {
      var s = document.createElement('script'); s.src = src; s.onload = s.onerror = function () { res(); };
      document.head.appendChild(s);
    });
  }
  function load() {
    if (!loading) loading = Promise.all([window.PCMT_ROSTERS ? 0 : script('rosters.js'), window.PCMT_SERIES_STATS ? 0 : script('series-stats.js'),
                                         window.PCMT_TRUMPS_CARDS ? 0 : script('trumps-cards.js')]);
    return loading;
  }
  function css() {
    if (document.getElementById('pcmt-roster-css')) return;
    var st = document.createElement('style'); st.id = 'pcmt-roster-css';
    st.textContent = '#pcmt-roster{position:fixed;z-index:9000;width:260px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:14px 16px;border-radius:12px;' +
      'background:#172124;border:1px solid #3a4f53;box-shadow:0 14px 34px rgba(0,0,0,.55);color:#eaf4f4;font-family:\'National Park\',system-ui,sans-serif;pointer-events:none;' +
      'opacity:0;transform:translateY(4px);transition:opacity .12s,transform .12s}' +
      '#pcmt-roster.on{opacity:1;transform:none}' +
      '#pcmt-roster .rh{display:flex;align-items:center;gap:10px;margin-bottom:10px}#pcmt-roster .rh img{width:30px;height:30px;object-fit:contain;flex:none}' +
      '#pcmt-roster .rh b{font-size:15px;line-height:1.2}#pcmt-roster .rh small{display:block;font-size:11px;color:#93a9aa;letter-spacing:.06em}' +
      '#pcmt-roster ol{list-style:none;margin:0;padding:0;border-top:1px solid #2a3a3e}' +
      '#pcmt-roster li{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #1d2a2c;font-size:14px}#pcmt-roster li:last-child{border-bottom:0}' +
      '#pcmt-roster li img{width:16px;height:16px;flex:none;opacity:.85}#pcmt-roster li i{width:16px;flex:none}' +
      '#pcmt-roster li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '#pcmt-roster li em{font-style:normal;font-weight:700;color:#a5dcdd;font-variant-numeric:tabular-nums}' +
      '#pcmt-roster .rk{display:flex;justify-content:space-between;font-size:10px;letter-spacing:.12em;color:#93a9aa;margin:0 0 4px}' +
      '#pcmt-roster .rf{margin:8px 0 0;font-size:12px;color:#93a9aa}#pcmt-roster li small.kda{font-size:11px;color:#93a9aa;margin-left:4px}' +
      'html.pcmt-light #pcmt-roster{background:#fff;border-color:#b9caca;color:#142322;box-shadow:0 14px 34px rgba(0,0,0,.18)}' +
      'html.pcmt-light #pcmt-roster li{border-color:#e3ecec}html.pcmt-light #pcmt-roster li em{color:#17767a}' +
      '@media (prefers-reduced-motion:reduce){#pcmt-roster{transition:none}}';
    document.head.appendChild(st);
  }
  // The season's roster for the team. A season PCMT.gg doesn't list yet uses the site's own roster for it (players.js,
  // no ACS yet) when the site has that team in that season, so a reused code (NA S4's FNC) never shows the old team;
  // otherwise it falls back to that team's latest season on PCMT.gg.
  function siteRoster(code, season) {
    var m = /^S(\d+)\s+(\w+)/.exec(season || ''); if (!m) return null;
    var T = window.PCMT_SITE_TEAMS || [], active = T.filter(function (t) { return t.code === code && !t.retired && String(t.season || '').replace(/^S/, '') === m[1]; })[0];
    if (!active) return null;
    var retiredToo = T.some(function (t) { return t.code === code && t.retired; });
    var list = (window.PCMT_SITE_PLAYERS || []).filter(function (p) { return p.team === code && (!retiredToo || /-s\d+$/.test(p.id)); })
      .map(function (p) { return { name: p.name, acs: null }; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    return list.length ? list : null;
  }
  // PCMT.gg's stats page files a player under their own team, so a sub's numbers show on their team, not the one they
  // played for, and players who haven't played yet aren't listed. A team the site has in that season therefore always
  // lists its own players: PCMT.gg's numbers for those who have played, a dash for the rest.
  function sameName(a, b) {
    a = String(a).toLowerCase().replace(/[^a-z0-9]/g, ''); b = String(b).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (a === b) return true;
    var s = a.length < b.length ? a : b, l = s === a ? b : a;
    return s.length >= 4 && (l.indexOf(s) === 0 || (s.length >= 5 && l.indexOf(s) >= 0));
  }
  function roster(code, season) {
    var R = window.PCMT_ROSTERS || {};
    var own = siteRoster(code, season), stats = season && R[season] && R[season][code];
    if (stats && own) {
      var used = {}, list = own.map(function (p) {
        var hit = stats.filter(function (x, i) { return !used[i] && sameName(x.name, p.name); })[0];
        if (!hit) return p;
        used[stats.indexOf(hit)] = true;
        return { name: hit.name, acs: hit.acs };
      });
      // A player PCMT.gg knows by another name (pants is paul there): one name left on each side is the same player.
      var left = stats.filter(function (x, i) { return !used[i]; }), blank = list.filter(function (p) { return p.acs == null; });
      if (left.length === 1 && blank.length === 1) { blank[0].acs = left[0].acs; }
      else left.forEach(function (x) { list.push({ name: x.name, acs: x.acs }); });
      return list.sort(function (a, b) { return (b.acs == null ? -1 : b.acs) - (a.acs == null ? -1 : a.acs) || a.name.localeCompare(b.name); });
    }
    if (stats) return stats;
    if (own) return own;
    var best = null;
    Object.keys(R).forEach(function (s) {
      if (!R[s][code]) return;
      var n = +(/^S(\d+)/.exec(s) || [0, 0])[1];
      if (!best || n > best.n) best = { n: n, list: R[s][code] };
    });
    return best ? best.list : [];
  }
  // This team's players in one played series: [{ name, acs, kills, deaths, assists }], best ACS first. data.js stats are keyed by
  // players.js id; a sub ("~name") goes to whichever team is short of five.
  function seriesRoster(code, url) {
    var ss = (window.PCMT_SERIES_STATS || {})[url];
    if (ss && ss.teams && ss.teams[code]) {
      return { opp: ss.a === code ? ss.b : ss.a, list: ss.teams[code].map(function (p) {
        return { name: p.name, acs: +p.acs || 0, kills: p.k, deaths: p.d, assists: p.a };
      }).sort(function (a, b) { return b.acs - a.acs || a.name.localeCompare(b.name); }) };
    }
    var res = (window.PCMT_RESULTS || []).filter(function (r) { return r.url && r.url === url; })[0];
    if (!res || !res.stats || (res.a !== code && res.b !== code)) return null;
    var P = {}, mine = [], subs = [], other = 0;
    (window.PCMT_SITE_PLAYERS || []).forEach(function (p) { P[p.id] = p; });
    Object.keys(res.stats).forEach(function (id) {
      var x = res.stats[id], p = P[id], row = { name: p ? p.name : id.replace(/^~/, ''), acs: +x[4] || 0, kills: +x[0] || 0, deaths: +x[1] || 0, assists: +x[2] || 0 };
      if (id.charAt(0) === '~' || !p) subs.push(row); else if (p.team === code) mine.push(row); else other++;
    });
    if (mine.length < 5 && other >= 5) mine = mine.concat(subs); else if (mine.length < 5 && other < 5 && subs.length) mine = mine.concat(subs.slice(0, 5 - mine.length));
    if (!mine.length) return null;
    var opp = res.a === code ? res.b : res.a;
    return { opp: opp, list: mine.sort(function (a, b) { return b.acs - a.acs || a.name.localeCompare(b.name); }) };
  }
  function roleOf(name) {
    var C = window.PCMT_TRUMPS_CARDS || {}, k = String(name).toLowerCase(), r = '';
    // The current seasons' decks first (PCMT_TRUMPS_SEASONS lists them first), then past seasons.
    var order = (window.PCMT_TRUMPS_SEASONS || []).map(function (x) { return x.id; });
    order.some(function (g) { return (C[g] || []).some(function (c) { if (String(c.name).toLowerCase() === k) { r = c.role; return true; } }); });
    return r;
  }
  function place(el) {
    var r = el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, vw = innerWidth, vh = innerHeight;
    var x = r.right + 10, y = r.top + r.height / 2 - h / 2;
    if (x + w > vw - 12) x = r.left - w - 10;
    if (x < 12) { x = Math.min(Math.max(12, r.left), vw - w - 12); y = r.bottom + 8; if (y + h > vh - 12) y = r.top - h - 8; }
    box.style.left = Math.round(x) + 'px'; box.style.top = Math.round(Math.max(12, Math.min(y, vh - h - 12))) + 'px';
  }
  function show(el) {
    var code = el.getAttribute('data-pcmt-team');
    if (!code) return;
    cur = el;
    if (el.title) { el.setAttribute('data-pcmt-title', el.title); el.removeAttribute('title'); }
    var sEl = el.closest('[data-pcmt-season]'), season = sEl ? sEl.getAttribute('data-pcmt-season') : '';
    var srEl = el.closest('[data-pcmt-series]'), url = srEl ? srEl.getAttribute('data-pcmt-series') : '';
    load().then(function () {
      if (cur !== el) return;
      var game = url ? seriesRoster(code, url) : null, list = game ? game.list : roster(code, season), img = el.querySelector('img');
      if (!box) { css(); box = document.createElement('div'); box.id = 'pcmt-roster'; box.setAttribute('role', 'tooltip'); document.body.appendChild(box); }
      var name = (el.getAttribute('data-pcmt-title') || code).replace(/ \([^)]*\)$/, '');
      box.innerHTML = '<div class="rh">' + (img ? '<img src="' + esc(img.getAttribute('src')) + '" alt="">' : '') +
        '<div><b>' + esc(name) + '</b><small>' + esc(code) + (game ? ' · vs ' + esc(game.opp) : season ? ' · ' + esc(season) : '') + '</small></div></div>' +
        (list.length ? '<p class="rk"><span>PLAYER</span><span>ACS</span></p><ol>' + list.map(function (p) {
          var role = roleOf(p.name);
          return '<li>' + (ROLE_ICONS[role] ? '<img src="assets/' + ROLE_ICONS[role] + '" alt="">' : '<i></i>') + '<span>' + esc(p.name) +
            (game ? ' <small class="kda">' + p.kills + '/' + p.deaths + '/' + p.assists + '</small>' : '') + '</span><em>' + (p.acs == null ? '\u2014' : Math.round(Number(p.acs) || 0)) + '</em></li>';
        }).join('') + '</ol>' + (list.some(function (p) { return p.acs == null; }) ? '<p class="rf">\u2014 hasn\'t played for them yet this season.</p>' : '') : '<p class="rf">No players for this team on PCMT.gg yet.</p>');
      el.setAttribute('aria-describedby', 'pcmt-roster');
      place(el);
      box.classList.add('on');
    });
  }
  function hide(el) {
    if (el && el !== cur) return;
    if (cur) {
      if (cur.hasAttribute('data-pcmt-title')) { cur.title = cur.getAttribute('data-pcmt-title'); cur.removeAttribute('data-pcmt-title'); }
      cur.removeAttribute('aria-describedby');
    }
    cur = null; pinned = false;
    if (box) box.classList.remove('on');
  }
  // Teams inside [data-pcmt-click] (the fanned results, Dec 2026) open the window on a click instead of on hover, so
  // moving across the hand only raises the cards; a second click, a click elsewhere, Esc or scrolling closes it.
  var pinned = false;
  function team(e) { return e.target && e.target.closest ? e.target.closest('[data-pcmt-team]') : null; }
  function onClick(el) { return !!(el && el.closest('[data-pcmt-click]')); }
  document.addEventListener('mouseover', function (e) {
    if (pinned) return;
    var el = team(e); if (onClick(el)) el = null;
    if (el && el !== cur) { hide(); show(el); } else if (!el && cur && !cur.contains(e.target)) hide();
  });
  document.addEventListener('focusin', function (e) { var el = team(e); if (el && el !== cur && !onClick(el)) { hide(); show(el); } });
  document.addEventListener('focusout', function (e) { var el = team(e); if (el && !(pinned && el === cur)) hide(el); });
  document.addEventListener('click', function (e) {
    var el = team(e);
    if (onClick(el)) { if (el === cur) { hide(); return; } hide(); show(el); pinned = true; return; }
    if (pinned && !(box && box.contains(e.target))) hide();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) hide(); });
  window.addEventListener('scroll', function () { if (cur) hide(); }, { passive: true });
  document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && cur) hide(); }, true);
})();

/* Site version in the footer: version.js (shared with the hand-written pages). */
(function () {
  if (window.PCMT_VERSION_JS || !document.createElement) return;
  var s = document.createElement('script'); s.src = 'version.js'; s.async = true;
  (document.head || document.documentElement).appendChild(s);
})();

/* The Deck Leaderboard as a window on The Deck (Nov 27 2026). The leaderboard page on its own forwards to
   The Deck with the window open (index.html#leaderboard), so links to it (PCMT.gg's included) keep working. Inside the
   window it's leaderboard.html?window=1, shown without its header and footer. The Leaderboard button on The Deck's
   Total points card opens the window (it's no longer in the page bar). */
(function () {
  if (!document.createElement) return;
  var file = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  var inWin = /[?&]window=1(&|$)/.test(location.search);
  if (file === 'leaderboard') {
    if (!inWin) { location.replace('./' + (location.search || '') + '#leaderboard'); return; }
    window.PCMT_IN_WINDOW = true;
    var st = document.createElement('style');
    st.textContent = '[data-pcmt-root="Leaderboard"]>header,[data-pcmt-root="Leaderboard"]>footer,[data-pcmt-root="Leaderboard"]>.pcmt-loading{display:none!important}' +
      '[data-pcmt-root="Leaderboard"]{min-height:0!important}[data-pcmt-root="Leaderboard"]>main{padding:26px 24px 30px!important}' +
      '[data-pcmt-root="Leaderboard"]>main>div:first-child{padding-right:58px}[data-pcmt-root="Leaderboard"] h1{font-size:46px!important}html,body{background:#0d1416}';
    (document.head || document.documentElement).appendChild(st);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { try { window.parent.postMessage({ pcmt: 'lb-close' }, location.origin); } catch (x) {} }
    });
    return;
  }
  if (file !== '' && file !== 'index') return;
  var css = document.createElement('style');
  css.textContent = '.pcmt-lb-back{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:24px;' +
    'background:rgba(6,10,12,.6);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .2s}' +
    '.pcmt-lb-back.on{opacity:1}' +
    '.pcmt-lb{position:relative;width:100%;max-width:1180px;height:min(88vh,900px);box-sizing:border-box;border-radius:16px;overflow:hidden;' +
    'background:#0d1416;border:1px solid #2a3a3e;box-shadow:0 24px 60px rgba(0,0,0,.55);transform:translateY(10px) scale(.98);transition:transform .2s}' +
    '.pcmt-lb-back.on .pcmt-lb{transform:none}' +
    '.pcmt-lb iframe{display:block;width:100%;height:100%;border:0;background:#0d1416}' +
    '.pcmt-lb-x{position:absolute;top:14px;right:14px;z-index:1;width:44px;height:44px;border-radius:50%;border:1px solid #3a4f53;' +
    'background:#172124;color:#eaf4f4;font-size:22px;line-height:1;cursor:pointer}' +
    '.pcmt-lb-x:hover,.pcmt-lb-x:focus-visible{background:#13292b;border-color:#a5dcdd;outline:none}' +
    '@media (max-width:640px){.pcmt-lb-back{padding:0}.pcmt-lb{height:100%;max-width:none;border-radius:0;border:0}}' +
    '@media (prefers-reduced-motion:reduce){.pcmt-lb-back,.pcmt-lb{transition:none}}';
  (document.head || document.documentElement).appendChild(css);
  var open = null, back = null, scrollY = '';
  function onKey(e) {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab' && document.activeElement === open.querySelector('.pcmt-lb-x')) { e.preventDefault(); open.querySelector('iframe').focus(); }
  }
  function show() {
    if (open) return;
    back = document.activeElement;
    try { window.sessionStorage.setItem('pcmt-nav', String(Date.now())); } catch (e) {}
    var wrap = document.createElement('div');
    wrap.className = 'pcmt-lb-back';
    wrap.innerHTML = '<div class="pcmt-lb" role="dialog" aria-modal="true" aria-label="The Deck Leaderboard">' +
      '<button type="button" class="pcmt-lb-x" aria-label="Close the leaderboard">&times;</button>' +
      '<iframe src="leaderboard.html?window=1" title="The Deck Leaderboard"></iframe></div>';
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.closest('.pcmt-lb-x')) close(); });
    document.body.appendChild(wrap);
    open = wrap;
    scrollY = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(function () { wrap.classList.add('on'); wrap.querySelector('.pcmt-lb-x').focus(); });
  }
  function close() {
    if (!open) return;
    var el = open; open = null;
    el.classList.remove('on'); setTimeout(function () { el.remove(); }, 200);
    document.documentElement.style.overflow = scrollY;
    document.removeEventListener('keydown', onKey, true);
    if (location.hash === '#leaderboard') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    if (back && back.focus && document.contains(back)) back.focus();
  }
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.pcmt === 'lb-close') close(); });
  function check() { if (location.hash === '#leaderboard') show(); }
  window.addEventListener('hashchange', check);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
  // the Leaderboard button (any #leaderboard link) on The Deck: open the window without reloading
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href$="#leaderboard"]') : null;
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    show();
  }, true);
  window.PCMT_LEADERBOARD_WINDOW = { open: show, close: close };
})();
/* A manager's deck as a window (Dec 27 2026): opened from a row on the leaderboard and from a saved board on History.
   Which deck it shows, and where its points come from: managerDeck() above. */
(function () {
  if (!document.createElement) return;
  var ICON = { duelist: 'assets/3911a104cbddaf481d7a7bf070a2e696.png', initiator: 'assets/8f7fb7ffa93c48ba09a00fcd223c7f7c.png',
    sentinel: 'assets/006daf34642009c6f6749139f80a613e.png', controller: 'assets/783fdcc50fe04d2622938ee185d4ed32.png' };
  var GROUPS = [['duelist', 'Duelists'], ['controller', 'Controllers'], ['initiator', 'Initiators'], ['sentinel', 'Sentinels'], ['wild', 'Wildcards']];
  var css = document.createElement('style');
  css.textContent = '.pcmt-dk-back{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(6,10,12,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .18s}' +
    '.pcmt-dk-back.on{opacity:1}' +
    '.pcmt-dk{position:relative;width:100%;max-width:1100px;max-height:100%;overflow:auto;box-sizing:border-box;padding:24px;border-radius:16px;border:1px solid #3a4f53;background:#111a1c;color:#eaf4f4;font:400 15px/1.45 "National Park",system-ui,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.55)}' +
    '.pcmt-dk-head{display:flex;align-items:center;gap:14px;padding-right:12px}' +
    '.pcmt-dk-pic{width:52px;height:52px;flex:none;border-radius:50%;object-fit:cover;background:#13292b;display:grid;place-items:center;font-weight:700;font-size:20px;color:#a5dcdd}' +
    '.pcmt-dk-who{flex:1 1 auto;min-width:0}.pcmt-dk-name{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px}.pcmt-dk h2{margin:0;min-width:0;font:700 34px/1.05 "Cabin Sketch",cursive;overflow-wrap:anywhere}.pcmt-dk-who p{margin:4px 0 0;color:#93a9aa;font-size:14px;overflow-wrap:anywhere}' +
    '.pcmt-dk-total{flex:none;text-align:right}.pcmt-dk-total b{display:block;font:700 40px/1 "Cabin Sketch",cursive;color:#a5dcdd}.pcmt-dk-total span{font-size:13px;color:#93a9aa}' +
    '.pcmt-dk-note{margin:14px 0 0;padding:10px 14px;border-radius:8px;background:#172124;color:#c4d4d4;font-size:14px}' +
    '.pcmt-dk-groups{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 16px;margin-top:18px}.pcmt-dk-g.wild{grid-column:1/-1}' +
    '.pcmt-dk-g h3,.pcmt-dk-gone h3{margin:0 0 8px;padding-bottom:6px;border-bottom:1px solid #2a3a3e;font-size:13px;font-weight:600;color:#c4d4d4}' +
    '.pcmt-dk-cards{display:grid;gap:10px}.pcmt-dk-g.wild .pcmt-dk-cards{grid-template-columns:repeat(3,minmax(0,1fr))}' +
    '.pcmt-dk-card{position:relative;display:grid;grid-template-columns:32px minmax(0,1fr) auto;align-items:center;gap:2px 9px;padding:13px 11px;border-radius:10px;border:1px solid #2a3a3e;background:#172124}' +
    '.pcmt-dk-card.igl{border-color:#f5d76e;box-shadow:0 0 16px rgba(245,215,110,.2)}' +
    '.pcmt-dk-card>img,.pcmt-dk-card>i{width:32px;height:32px;object-fit:contain}.pcmt-dk-card>div{min-width:0}.pcmt-dk-card b{display:block;height:24px;color:var(--c);font:700 21px/24px "Cabin Sketch",cursive;white-space:nowrap;overflow:hidden}' +
    '.pcmt-dk-card small{display:flex;flex-wrap:wrap;align-items:center;gap:5px;font-size:12px;color:#93a9aa}.pcmt-dk-card small img{width:13px;height:13px}.pcmt-dk-card strong{font:700 22px/1 "Cabin Sketch",cursive;color:#a5dcdd}' +
    '.pcmt-dk-igl{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;background:#f5d76e;color:#000;font-weight:700;font-size:13px;line-height:1.3;white-space:nowrap}' +
    '.pcmt-dk-gone{margin-top:20px}.pcmt-dk-gone ul{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0}.pcmt-dk-gone li{display:flex;gap:8px;padding:6px 12px;border-radius:8px;background:#172124;font-size:14px}.pcmt-dk-gone li b{color:#a5dcdd}' +
    '.pcmt-dk-x{position:sticky;float:right;top:0;margin:-8px -8px 0 0;z-index:1;width:44px;height:44px;border-radius:50%;border:1px solid #3a4f53;background:#172124;color:#eaf4f4;font-size:22px;line-height:1;cursor:pointer}' +
    '.pcmt-dk-x:hover,.pcmt-dk-x:focus-visible{background:#13292b;border-color:#a5dcdd;outline:none}' +
    '.pcmt-dk-open{min-height:32px;margin:-6px 0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;text-decoration:underline;text-decoration-color:rgba(165,220,221,.45);text-underline-offset:4px}' +
    '.pcmt-dk-open:hover{color:#a5dcdd;text-decoration-color:currentColor}.pcmt-dk-open:focus-visible{outline:2px solid #a5dcdd;outline-offset:3px;border-radius:4px}' +
    '[data-pcmt-manager]{cursor:pointer}[data-pcmt-manager]:hover>td,[data-pcmt-manager]:hover>th{background-color:rgba(165,220,221,.07)}' +
    '@media (max-width:1000px){.pcmt-dk-groups{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media (max-width:760px){.pcmt-dk-back{padding:0}.pcmt-dk{height:100%;border:0;border-radius:0;padding:18px 16px}.pcmt-dk-groups{grid-template-columns:repeat(2,minmax(0,1fr))}.pcmt-dk-head{gap:10px;padding-right:4px}.pcmt-dk-pic{width:40px;height:40px;font-size:17px}.pcmt-dk h2{font-size:24px}.pcmt-dk-total b{font-size:28px}.pcmt-dk-g.wild .pcmt-dk-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.pcmt-dk-card{grid-template-columns:26px minmax(0,1fr);padding:10px}.pcmt-dk-card>img,.pcmt-dk-card>i{width:26px;height:26px}.pcmt-dk-card b{font-size:18px}.pcmt-dk-card strong{grid-column:2}}' +
    '@media (prefers-reduced-motion:reduce){.pcmt-dk-back{transition:none}}';
  (document.head || document.documentElement).appendChild(css);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n) { n = Math.round((+n || 0) * 10) / 10; return n % 1 ? n.toFixed(1) : String(n); }
  var open = null, back = null, was = '';
  // A team's colour for its players' names, mixed with white until it reads on the card (4.5:1), so dark teams stay legible.
  function readable(hex) {
    var m = /^#([0-9a-f]{6})$/i.exec(String(hex || '').replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3')); if (!m) return '#eaf4f4';
    var c = [0, 2, 4].map(function (i) { return parseInt(m[1].substr(i, 2), 16); });
    function lum(x) { var v = x.map(function (n) { n /= 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
    var bg = lum([23, 33, 36]);
    for (var i = 0; i < 20 && (lum(c) + .05) / (bg + .05) < 4.5; i++) c = c.map(function (n) { return Math.round(n + (255 - n) * .08); });
    return 'rgb(' + c.join(',') + ')';
  }
  function card(p) {
    var col = readable(p.color);
    return '<div class="pcmt-dk-card' + (p.igl ? ' igl' : '') + '" style="--c:' + col + '">' + (p.logo ? '<img src="' + esc(p.logo) + '" alt="">' : '<i></i>') +
      '<div><b>' + esc(p.name) + '</b><small>' + (ICON[p.role] ? '<img src="' + ICON[p.role] + '" alt="">' : '') + esc(p.team) + '</small></div><strong>' + num(p.pts) + '</strong></div>';
  }
  function onKey(e) {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); open.querySelector('.pcmt-dk-x').focus(); }   // the close button is the only control
  }
  // Player names stay on one line: a name too long for its card gets smaller until it fits.
  function fitNames() {
    if (!open) return;
    [].forEach.call(open.querySelectorAll('.pcmt-dk-card b'), function (b) {
      b.style.fontSize = '';
      for (var n = parseFloat(getComputedStyle(b).fontSize); n > 10 && b.scrollWidth > b.clientWidth; ) b.style.fontSize = (n -= .5) + 'px';
    });
  }
  window.addEventListener('resize', fitNames);
  // where: the board's name, e.g. "NA leaderboard" or "Group stage"
  function show(uid, region, board, where) {
    var d = window.PCMT_LEAGUE && window.PCMT_LEAGUE.managerDeck && window.PCMT_LEAGUE.managerDeck(uid, region, board);
    if (!d || open) return;
    back = document.activeElement;
    var igl = d.players.filter(function (p) { return p.igl; })[0];
    var wrap = document.createElement('div'); wrap.className = 'pcmt-dk-back';
    wrap.innerHTML = '<div class="pcmt-dk" role="dialog" aria-modal="true" aria-labelledby="pcmt-dk-t"><button type="button" class="pcmt-dk-x" aria-label="Close this deck">&times;</button>' +
      '<div class="pcmt-dk-head">' + (d.avatar ? '<img class="pcmt-dk-pic" src="' + esc(d.avatar) + '" alt="">' : '<span class="pcmt-dk-pic" aria-hidden="true">' + esc(d.manager.charAt(0).toUpperCase()) + '</span>') +
      '<div class="pcmt-dk-who"><div class="pcmt-dk-name"><h2 id="pcmt-dk-t">' + esc(d.manager) + '</h2>' + (igl ? '<span class="pcmt-dk-igl" title="Scores 1.5x"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 18h18L19 7l-4.5 4L12 5l-2.5 6L5 7z"></path></svg>IGL · ' + esc(igl.name) + '</span>' : '') + '</div><p>' + esc([d.squad, where].filter(Boolean).join(' · ')) + '</p></div>' +
      '<div class="pcmt-dk-total"><b>' + num(d.total) + '</b><span>points</span></div></div>' + (d.note ? '<p class="pcmt-dk-note">' + esc(d.note) + '</p>' : '') +
      (d.players.length ? '<div class="pcmt-dk-groups">' + GROUPS.map(function (g) {
        var l = d.players.filter(function (p) { return p.slot === g[0]; });
        return l.length ? '<section class="pcmt-dk-g ' + g[0] + '"><h3>' + g[1] + '</h3><div class="pcmt-dk-cards">' + l.map(card).join('') + '</div></section>' : '';
      }).join('') + '</div>' : '') +
      (d.gone.length ? '<section class="pcmt-dk-gone"><h3>Earlier players who scored for this deck</h3><ul>' + d.gone.map(function (p) { return '<li>' + esc(p.name) + ' <b>' + num(p.pts) + '</b></li>'; }).join('') + '</ul></section>' : '') + '</div>';
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.closest('.pcmt-dk-x')) close(); });
    document.body.appendChild(wrap); open = wrap;
    fitNames(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames);   // again once the site's font is in
    was = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey, true);
    requestAnimationFrame(function () { wrap.classList.add('on'); wrap.querySelector('.pcmt-dk-x').focus(); });
  }
  function close() {
    if (!open) return;
    var el = open; open = null; el.classList.remove('on'); setTimeout(function () { el.remove(); }, 180);
    document.documentElement.style.overflow = was; window.removeEventListener('keydown', onKey, true);
    if (back && back.focus && document.contains(back)) back.focus();
  }
  // Any row with data-pcmt-manager (region|board|where in its other data attributes) opens that manager's deck.
  document.addEventListener('click', function (e) {
    var r = e.target && e.target.closest ? e.target.closest('[data-pcmt-manager]') : null;
    if (!r || !r.getAttribute('data-pcmt-manager')) return;
    show(r.getAttribute('data-pcmt-manager'), r.getAttribute('data-pcmt-region') || 'NA', r.getAttribute('data-pcmt-board') || null, r.getAttribute('data-pcmt-where') || '');
  });
  window.PCMT_DECK_WINDOW = { open: show, close: close };
})();
