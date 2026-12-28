"""Site-only changes that connect the canvas pages to the league (accounts, saved decks, scoring).
The canvas itself stays a design file; these edits are applied while building the website."""
import json
import re


def sub1(s, old, new, where):
    assert s.count(old) == 1, (where, s.count(old), old[:80])
    return s.replace(old, new)


HEADER_LOGIN = re.compile(r'(<a href="Login\.dc\.html"[^>]*>.*?)Log in with Discord</a>', re.S)


def tpl(board, t):
    t, n = HEADER_LOGIN.subn(lambda m: m.group(1) + '{{auth.label}}</a>', t)
    assert n == (0 if board == 'Login.dc.html' else 1), (board, n)
    if board == 'Main.dc.html':
        t = sub1(t, 'font-size: 44px; line-height: 1">0</div>\n', 'font-size: 44px; line-height: 1">{{league.total}}</div>\n', board)
        t = sub1(t, 'font-size: 12px; color: #93a9aa">Rank —</span>', 'font-size: 12px; color: #93a9aa">{{league.rankLabel}}</span>', board)
    if board == 'Login.dc.html':
        t = sub1(t, '>[Discord username]</span>', '>{{auth.name}}</span>', board)
        t = sub1(t, 'font-size: 40px">?</div>', 'font-size: 40px">{{auth.initial}}</div>', board)
    return t


def logic(board, js):
    if board == 'Main.dc.html':
        # Teams and players edited or added on the backend (deck_teams / deck_players, loaded by league.js)
        s = js.index('var PCMT_TEAM_LIST = [')
        e = js.index('\n];', s) + 3
        js = js[:e] + r"""
(function () {   // teams edited or added on the backend (Teams tab)
  (window.PCMT_DECK_TEAMS || []).forEach(function (d) {
    // A code used again (FNC: NA Season 3's retired team and the Season 4 one): the edit is for the team of its season,
    // else the active one, never the retired one (which keeps its old players out of the store).
    var same = PCMT_TEAM_LIST.filter(function (x) { return x.code === d.code; });
    var t = same.filter(function (x) { return d.season ? x.season === d.season : !x.retired; })[0] || same.filter(function (x) { return !x.retired; })[0] || same[0];
    if (!t) { t = { code: d.code }; PCMT_TEAM_LIST.push(t); }
    t.name = d.name; t.color = d.color; t.retired = !!d.retired;
    if (d.region === 'EMEA') t.region = 'EMEA'; else delete t.region;
    if (d.season) t.season = d.season;
  });
})();""" + js[e:]
        s = js.index('var PCMT_PLAYERS = [')
        e = js.index('\n];', s) + 3
        js = js[:e] + r"""
(function () {   // players edited or added on the backend (Player prices tab); league.js applies the same rows to players.js
  (window.PCMT_DECK_PLAYERS || []).forEach(function (d) {
    var p = PCMT_PLAYERS.find(function (x) { return x.id === d.id; });
    if (!p) { p = { id: d.id }; PCMT_PLAYERS.push(p); }
    p.name = d.name; p.team = d.team; p.role = d.role; p.price = +d.price;
    if (d.region) p.regions = [d.region]; else delete p.regions;
  });
})();""" + "\n(function () { var P = window.PCMT_PRICES || {}; PCMT_PLAYERS.forEach(function (p) { if (P[p.id] != null) p.price = P[p.id]; }); })();  // prices edited on the backend" + js[e:]
        s = js.index('var PCMT_LOGOS = {')
        e = js.index('\n};', s) + 3
        js = js[:e] + "\n(window.PCMT_DECK_TEAMS || []).forEach(function (d) { if (d.logo) PCMT_LOGOS[d.code] = d.logo; });  // logos from the backend's Teams tab" + js[e:]
        js = sub1(js, 'var PCMT_AURA = { holderId: null, me: null };', 'var PCMT_AURA = window.PCMT_AURA_LIVE || { holderId: null, me: null };', board)
        s = js.index('function pcmtReadDeckRegion() {')
        e = js.index('function pcmtReadDeck() {')
        js = js[:s] + r'''// Which deck The Deck opens on: the one picked last on this device, else the deck locked in most recently (an
// older single deck counts for the region of its players), else NA. (Nov 17 2026: it used to open on NA for everyone,
// so a manager with only an EMEA deck saw an empty deck and no aura.)
function pcmtReadDeckRegion() {
  try { var v = window.localStorage.getItem('pcmt-deck-region'); if (v === 'NA' || v === 'EMEA') return v; } catch (e) {}
  var R = window.PCMT_MY_REMOTE_DECKS || {}, na = R.NA, eu = R.EMEA;
  if (na && eu && !na.legacy && !eu.legacy) return (eu.t || 0) > (na.t || 0) ? 'EMEA' : 'NA';
  if (eu && (!na || na.legacy)) {
    var ids = Object.keys(eu.slots || {}).map(function (k) { return eu.slots[k]; }), byId = {};
    PCMT_PLAYERS.forEach(function (p) { byId[p.id] = p; });
    var nEu = ids.filter(function (id) { return byId[id] && pcmtRegions(byId[id])[0] === 'EMEA'; }).length;
    if (!na || nEu >= ids.length - nEu) return 'EMEA';
  }
  if (!na && !eu) {
    try {
      var old = JSON.parse(window.localStorage.getItem('pcmt-mydeck') || 'null'), first = old && old.slots && Object.keys(old.slots).map(function (k) { return old.slots[k]; })[0];
      var fp = first && PCMT_PLAYERS.filter(function (p) { return p.id === first; })[0];
      if (fp && pcmtRegions(fp)[0] === 'EMEA') return 'EMEA';
    } catch (e) {}
  }
  return 'NA';
}
// Two decks (Nov 17 2026): an NA deck and an EMEA deck. Signed in, each comes from the league (that deck's last save; an
// older save with no region fills in, keeping only this region's players), unless this device has newer edits to it
// that aren't locked in yet. Each is kept on this device as pcmt-mydeck-NA / pcmt-mydeck-EMEA.
function pcmtReadMyDeck(region) {
  region = region || pcmtReadDeckRegion();
  var ok = {};   // NA Season 3 players (retired teams) are out of decks (Nov 12 2026); only this region's players
  PCMT_PLAYERS.forEach(function (p) { if (!pcmtRetired(p) && pcmtRegions(p)[0] === region) ok[p.id] = true; });
  function clean(v, saved) {
    var out = { slots: {}, igl: null, squadName: '', saved: !!saved };
    Object.keys(v.slots || {}).forEach(function (k) { if (ok[v.slots[k]]) out.slots[k] = v.slots[k]; });
    out.igl = ok[v.igl] ? v.igl : null;
    out.squadName = typeof (v.squadName != null ? v.squadName : v.name) === 'string' ? String(v.squadName != null ? v.squadName : v.name).slice(0, 32) : '';
    if (pcmtCensorName(out.squadName).bad) out.squadName = '';   // names that aren't allowed are cleared
    if (Object.keys(out.slots).length !== Object.keys(v.slots || {}).length) out.saved = false;   // an older mixed deck: rebuild and lock in
    return out;
  }
  var local = null;
  try { local = JSON.parse(window.localStorage.getItem('pcmt-mydeck-' + region) || 'null'); } catch (e) {}
  var remote = (window.PCMT_MY_REMOTE_DECKS || {})[region];
  if (remote && !(local && local.uid === remote.uid && !local.saved)) return clean(remote, true);
  if (local && typeof local === 'object') return clean(local, local.saved);
  if (!window.PCMT_ME_STATS) {   // logged out: the older single deck on this device, this region's players
    var old = null;
    try { old = JSON.parse(window.localStorage.getItem('pcmt-mydeck') || 'null'); } catch (e) {}
    if (old && typeof old === 'object') return clean(old, old.saved);
  }
  return { slots: {}, igl: null, squadName: '', saved: false };
}
function pcmtSaveMyDeck(s) {
  var rg = s.deckRegion === 'EMEA' ? 'EMEA' : 'NA';
  var uid = window.PCMT_ME_STATS ? window.PCMT_ME_STATS.id : null;
  var json = JSON.stringify({ slots: s.slots || {}, igl: s.igl || null, squadName: s.squadName || '', saved: !!s.saved, uid: uid });
  pcmtSaveMyDeck.last = pcmtSaveMyDeck.last || {};
  if (json !== pcmtSaveMyDeck.last[rg]) {
    pcmtSaveMyDeck.last[rg] = json;
    try { window.localStorage.setItem('pcmt-mydeck-' + rg, json); } catch (e) {}
  }
  if (window.PCMT_LEAGUE) window.PCMT_LEAGUE.onDeck(s);
}
''' + js[e:]
        js = sub1(js, "      save: function () {\n        if (weekLocked) return;\n",
                  "      save: function () {\n        if (weekLocked) return;\n        if (window.PCMT_LEAGUE && !window.PCMT_LEAGUE.canLockIn(self.state)) return;\n", board)
        js = sub1(js, '      statusText: statusText,\n', '      statusText: window.PCMT_LEAGUE ? window.PCMT_LEAGUE.statusNote(s.slots, statusText, weekLocked, s.deckRegion) : statusText,\n', board)
    if board == 'Customization.dc.html':
        s = js.index('var PCMT_PACK_PLAYERS = [')
        e = js.index('];', s) + 2
        js = js[:e] + "\n(function () { var P = window.PCMT_PRICES || {}; PCMT_PACK_PLAYERS.forEach(function (r) { if (P[r[0]] != null) r[4] = P[r[0]]; }); })();  // prices edited on the backend" + js[e:]
        js = sub1(js, 'var PCMT_WEEK_WINNERS = [];', 'var PCMT_WEEK_WINNERS = window.PCMT_WEEK_WINNERS_LIVE || [];', board)
        js = sub1(js, 'var PCMT_ME_ID = null;', 'var PCMT_ME_ID = window.PCMT_ME_STATS ? window.PCMT_ME_STATS.id : null;', board)
        js = sub1(js, 'var PCMT_ACTIVE_WEEKS = 0;', 'var PCMT_ACTIVE_WEEKS = window.PCMT_ME_STATS ? window.PCMT_ME_STATS.activeWeeks : 0;', board)
        js = sub1(js, 'var PCMT_CHAMPION_WIN = false;', 'var PCMT_CHAMPION_WIN = !!(window.PCMT_ME_STATS && window.PCMT_ME_STATS.championWin);', board)
        js = sub1(js, 'var PCMT_MISSED_WIN = false;', 'var PCMT_MISSED_WIN = !!(window.PCMT_ME_STATS && window.PCMT_ME_STATS.missedWin);', board)
        js = sub1(js, 'var PCMT_TEAM_POINTS = {};', 'var PCMT_TEAM_POINTS = window.PCMT_ME_STATS ? window.PCMT_ME_STATS.teamPoints : {};', board)
        js = sub1(js, 'var PCMT_BEST_WEEK = 0;', 'var PCMT_BEST_WEEK = window.PCMT_ME_STATS ? window.PCMT_ME_STATS.bestWeek : 0;', board)
        # Codes are checked by the server now; nothing about them is in the page.
        s = js.index('var PCMT_CODES = {')
        e = js.index('};', s) + 2
        js = js[:s] + 'var PCMT_CODES = {}; // codes live on the server (Supabase): redeemed with redeem_code()' + js[e:]
        js = sub1(js, '    var codeSet = {};\n', '    var codeSet = {};\n    (window.PCMT_SERVER_UNLOCKS || []).forEach(function (k) { codeSet[k] = true; });\n', board)
        s = js.index('  redeemCode() {')
        e = js.index('  equip(code) {')
        js = js[:s] + r'''  redeemCode() {
    var self = this;
    clearTimeout(this._msgT);
    var raw = String(this.state.codeInput || '').toUpperCase().replace(/\s+/g, '');
    if (!raw) return;
    if (!window.PCMT_LEAGUE || !window.PCMT_LEAGUE.signedIn) { this.flashMsg('Log in with Discord to redeem codes.', false); return; }
    this.flashMsg('Checking code…', true);
    window.PCMT_LEAGUE.redeem(raw).then(function (unlocks) {
      self.flashMsg('Code accepted. Unlocked: ' + unlocks.map(pcmtUnlockName).join(', ') + '.', true, { codeInput: '', codes: (self.state.codes || []).slice() });
    }, function (err) {
      self.flashMsg(err && err.message ? err.message : "That code isn't valid. Check it and try again.", false);
    });
  }
''' + js[e:]
    if board == 'Leaderboard.dc.html':
        js = sub1(js, 'var PCMT_STANDINGS = [];', 'var PCMT_STANDINGS = window.PCMT_STANDINGS || [];', board)
    if board == 'Login.dc.html':
        js = sub1(js, "    this.state = { signedIn: false };", "    this.state = { signedIn: !!(window.PCMT_AUTH && window.PCMT_AUTH.signedIn) };", board)
        js = sub1(js, "      signIn: function () { self.bufferFor('Connecting to Discord', 1600, function () { self.setState({ signedIn: true }); }); },",
                  "      signIn: function () { self.showLoader('Connecting to Discord'); window.PCMT_LEAGUE.signIn(); },", board)
        js = sub1(js, "      signOut: function () { self.bufferFor('Logging out of Discord', 1000, function () { self.setState({ signedIn: false }); }); }",
                  "      signOut: function () { self.showLoader('Logging out'); window.PCMT_LEAGUE.signOut(); }", board)
    return js


def players_js(main_logic):
    """players.js: the player list for scoring on every page.

    Written as JSON inside the JavaScript, so the server (Supabase) can read the same list when it pays out VP.
    """
    s = main_logic.index('var PCMT_PLAYERS = [')
    e = main_logic.index('];', s) + 2
    block = main_logic[s:e]
    rows = re.findall(r"\{ id: '([^']*)', name: '([^']*)', team: '([^']*)', role: '([^']*)', price: ([0-9.]+) \}", block)
    assert len(rows) == block.count('{ id:'), 'players.js: an entry in PCMT_PLAYERS is not in the expected shape'
    players = [{'id': i, 'name': n, 'team': t, 'role': r, 'price': float(pr)} for i, n, t, r, pr in rows]
    tw = re.search(r'var PCMT_TWIN = (\{[^}]*\});', main_logic).group(1)
    ch = re.search(r'var PCMT_CHAMPS = (\{[^}]*\});', main_logic).group(1)
    twin = dict(re.findall(r"'([^']+)':\s*'([^']+)'", tw))
    champs = {k: True for k in re.findall(r"'?([A-Za-z0-9_-]+)'?\s*:\s*true", ch)}
    rows_js = ',\n'.join('  ' + json.dumps(p, ensure_ascii=False) for p in players)
    # The Deck's teams (code, name, colour, region, season, retired, logo), for the backend's Teams tab.
    tl = main_logic[main_logic.index('var PCMT_TEAM_LIST = ['):]
    tl = tl[:tl.index('\n];')]
    lg = main_logic[main_logic.index('var PCMT_LOGOS = {'):]
    lg = dict(re.findall(r"'?([A-Za-z0-9]+)'?:\s*'([^']+)'", lg[:lg.index('\n};')]))
    teams = []
    for line in tl.split('\n'):
        m = re.match(r"\s*\{ code: '([^']+)', name: (?:'([^']*)'|\"([^\"]*)\"), color: '([^']+)'(.*)\}", line)
        if not m:
            continue
        rest = m.group(5)
        reg = re.search(r"region: '([A-Z]+)'", rest)
        sea = re.search(r"season: '([^']+)'", rest)
        teams.append({'code': m.group(1), 'name': m.group(2) if m.group(2) is not None else m.group(3), 'color': m.group(4),
                      'region': reg.group(1) if reg else 'NA', 'season': sea.group(1) if sea else None,
                      'retired': 'retired: true' in rest, 'logo': lg.get(m.group(1))})
    assert len(teams) == tl.count('{ code:'), 'players.js: a team in PCMT_TEAM_LIST is not in the expected shape'
    teams_js = ',\n'.join('  ' + json.dumps(t, ensure_ascii=False) for t in teams)
    return ('// Player list used for scoring (generated from The Deck). Kept as JSON so the server can read it too.\n'
            'var PCMT_SITE_PLAYERS = [\n' + rows_js + '\n];\n'
            'var PCMT_SITE_TEAMS = [\n' + teams_js + '\n];\n'
            'var PCMT_SITE_TWIN = ' + json.dumps(twin) + ';\n'
            'var PCMT_SITE_CHAMPS = ' + json.dumps(champs) + ';\n')
