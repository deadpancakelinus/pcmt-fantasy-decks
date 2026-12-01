// MVP VS rooms that stay together (setup/trumps-rooms.sql): two players in two browsers against an in-memory copy of
// the room functions. Checks the host's packs/rounds before the deal, card backs from each player's deck, the AUTHENTIC
// stamp, Back to room after a game (the other player keeps the results until they go back too) and dealing again.
//   python3 -m http.server 8767 --directory .      (repo root, in the background)
//   NODE_PATH=$(npm root -g) node trumps/rooms-test.js http://localhost:8767 <shotsDir>
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8767';
const SHOTS = process.argv[3] || 'shots';
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- the server: the room functions as setup/trumps-rooms.sql + trumps-4p.sql have them
let room = null;
const NAMES = { a: 'ann', b: 'bob' };
function err(msg) { const e = new Error(msg); e.pg = true; throw e; }
const fns = {
  trumps_create(u, p) { room = { code: 'ROOM1', region: p.p_region, state: p.p_state, version: 1, started: false, players: [u], names: [NAMES[u]], backs: {} }; return room.code; },
  trumps_join(u) { if (!room) err('No room with that code.'); if (!room.players.includes(u)) { if (room.started) err('That game has already started.'); room.players.push(u); room.names.push(NAMES[u]); room.version++; } return room; },
  trumps_back(u, p) { room.backs[u] = p.p_back; if (!room.started) room.version++; return null; },
  trumps_settings(u, p) {
    if (room.players[0] !== u) err('Only the host can change the room.'); if (room.started) err('The game has already started.');
    if (room.version !== p.p_version) err('The room changed just now. Try again.');
    room.region = p.p_region; room.state = Object.assign({}, room.state, { region: p.p_region, limit: p.p_limit, lobby: true });
    if (p.p_mode === 'classic') { delete room.state.mode; delete room.state.stats; } else if (p.p_mode) Object.assign(room.state, { mode: p.p_mode, stats: p.p_stats });
    return ++room.version;
  },
  trumps_start(u, p) { if (room.players[0] !== u) err('host only'); if (room.version !== p.p_version) err('Someone joined or left just now. Try again.'); room.state = p.p_state; room.started = true; return ++room.version; },
  trumps_move(u, p) { if (room.version !== p.p_version) err('The game moved on. Refreshing.'); room.state = p.p_state; return ++room.version; },
  trumps_reset(u) { if (room.started && room.state.over) { room.started = false; room.state = Object.assign({ region: room.region, limit: room.state.limit || 60, lobby: true }, room.state.mode ? { mode: room.state.mode, stats: room.state.stats } : {}); room.version++; } return room; },
  trumps_leave() { return null; },
  trumps_wins() { return []; },
  trumps_ladder() { return []; }
};
async function player(b, key, deck, width) {
  const ctx = await b.newContext({ viewport: { width: width, height: 900 } });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const tok = 'x.' + Buffer.from(JSON.stringify({ sub: key })).toString('base64').replace(/=+$/, '') + '.y';
  await pg.addInitScript(([t, d]) => {
    localStorage.setItem('pcmt-auth', JSON.stringify({ access_token: t, refresh_token: 'r', expires_at: Date.now() + 3600e3 }));
    localStorage.setItem('pcmt-deck', d); localStorage.setItem('pcmt-patch-seen', 'x'); localStorage.setItem('pcmt-trumps-region', 'nas4');
  }, [tok, deck]);
  await pg.route('https://wwrsavqipkxvdsxcemos.supabase.co/**', async r => {
    const u = r.request().url(), body = r.request().postDataJSON ? r.request().postDataJSON() : null;
    const json = (x, st) => r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.includes('site_pages')) return json([{ id: 'mvp-vs', launched: true }]);
    if (u.includes('/auth/v1/user')) return json({ id: key, user_metadata: { full_name: NAMES[key] } });
    const m = /\/rpc\/([a-z_]+)/.exec(u);
    if (m) { try { return json(fns[m[1]](key, body || {})); } catch (e) { return json({ message: e.message }, 400); } }
    if (u.includes('/trumps_rooms')) return json(room && room.players.includes(key) ? [JSON.parse(JSON.stringify(room))] : []);
    return json([]);
  });
  await pg.goto(BASE + '/mvp-vs.html');
  return { pg, errs };
}
// Play the room's game to the end: whoever's turn it is picks a stat; both click through the reveals.
async function playOut(P) {
  for (let i = 0; i < 400 && !(room.state && room.state.over); i++) {
    for (const p of P) {
      const s = await p.pg.$('[data-stat]:not([disabled])'); if (s) { await s.click().catch(() => {}); await sleep(150); }
      const n = await p.pg.$('[data-act="next"]:not([disabled])'); if (n) { await n.click().catch(() => {}); await sleep(150); }
    }
    await sleep(200);
  }
  for (let i = 0; i < 60; i++) {   // past the last reveal to the results, for every player
    let done = true;
    for (const p of P) {
      if (await p.pg.$('[data-act="back"]')) continue;
      done = false; const n = await p.pg.$('[data-act="next"]:not([disabled])'); if (n) await n.click().catch(() => {});
    }
    if (done) break; await sleep(400);
  }
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const b = await chromium.launch();
  const A = await player(b, 'a', 'S4-FNC', 1440), B = await player(b, 'b', 'COTTON', 390);
  await A.pg.waitForSelector('[data-act="create"]'); await A.pg.click('[data-act="create"]');
  await A.pg.waitForSelector('.tt-code');
  await B.pg.fill('#tt-code', 'ROOM1'); await B.pg.click('.tt-join button[type="submit"]');
  await B.pg.waitForSelector('.tt-seats'); await sleep(1800);
  check(room.backs.a === 'S4-FNC' && room.backs.b === 'COTTON', 'each player\'s deck is their card back: ' + JSON.stringify(room.backs));
  check(!!(await A.pg.$('[data-room-pack]')) && !!(await A.pg.$('#tt-room-rounds')), 'host sees the packs and rounds');
  check(!(await B.pg.$('[data-room-pack]')) && /the host picks these/.test(await B.pg.textContent('.tt-wait')), 'guest sees the settings but can\'t change them');
  // host adds EMEA S2 and sets 5 rounds
  await A.pg.click('[data-room-pack="emeas2"]'); await sleep(400);
  await A.pg.fill('#tt-room-rounds', '5'); await A.pg.press('#tt-room-rounds', 'Enter'); await A.pg.locator('#tt-room-rounds').blur().catch(() => {}); await sleep(500);
  check(room.region === 'nas4+emeas2' && room.state.limit === 5, 'host changed the room: ' + room.region + ', ' + room.state.limit + ' rounds');
  await sleep(1800);
  check(/NA S4 \+ EMEA S2 cards .* 5 rounds/.test(await B.pg.textContent('.tt-wait')), 'guest sees the new packs and rounds');
  await A.pg.click('[data-room-pack="emeas2"]'); await sleep(400); await A.pg.click('[data-room-pack="nas4"]'); await sleep(400);
  check(room.region === 'nas4', 'packs toggle off, and the last one stays: ' + room.region);
  // MVP VS Ultimate: the host picks the mode and stats; the guest sees them
  await A.pg.click('[data-mode-pick="ultimate"]'); await sleep(400);
  for (const k of ['hs', 'deaths', 'stamina']) { await A.pg.click(`[data-stat-pick="${k}"]`); await sleep(400); }
  check(room.state.mode === 'ultimate' && room.state.stats.join() === 'acs,kast,toxic,angus,splot,stamina', 'host set Ultimate: ' + (room.state.stats || []).join());
  await sleep(1800);
  check(/MVP VS Ultimate .*Toxic rating, Angus rating, Spontaneous Splot, Stamina/.test(await B.pg.textContent('.tt-wait')), 'guest sees Ultimate and its stats');
  check(!(await B.pg.$('[data-mode-pick]')), 'guest can\'t change the mode');
  await A.pg.screenshot({ path: SHOTS + '/room-host.png' }); await B.pg.screenshot({ path: SHOTS + '/room-guest.png' });
  await A.pg.click('[data-act="start"]'); await sleep(1800);
  // backs on the table: the host's own deck is the FNC S4 deck, the guest's is Cotton
  const backA = await A.pg.$eval('#tt-deck-0 .tt-back', e => e.style.background), backB = await A.pg.$eval('#tt-deck-1 .tt-back', e => e.style.background);
  check(/linear-gradient|radial-gradient/.test(backA) && backA !== backB, 'each seat shows its own deck back');
  check(/teams\/s4-na\/fnc/.test(await A.pg.$eval('#tt-deck-0 .tt-back img', e => e.getAttribute('src'))), 'host back has the FNC logo');
  // authentic: the host's FNC S4 cards
  const fncCard = await A.pg.evaluate(() => { const c = window.PCMT_TRUMPS.cards.nas4.find(x => x.team === 'FNC'); return c && c.id; });
  const stamp = await A.pg.evaluate(id => window.PCMT_TRUMPS.cardHTML(id, { deck: 'S4-FNC' }).includes('tt-auth'), fncCard);
  const noStamp = await A.pg.evaluate(id => window.PCMT_TRUMPS.cardHTML(id, { deck: 'S4-DEI' }).includes('tt-auth') || window.PCMT_TRUMPS.cardHTML(id, { deck: 'FNC' }).includes('tt-auth'), fncCard);
  check(stamp && !noStamp, 'AUTHENTIC only for the deck\'s own team and season');
  check(room.state.mode === 'ultimate' && room.state.stats.length === 6, 'the deal carries the mode and stats');
  await sleep(1500);
  const guestRows = await B.pg.$$eval('.tt-card:not(.tt-back) .tt-stat-l', a => a.map(x => x.textContent));
  check(guestRows.length === 6 && guestRows.some(t => /Splot/.test(t)) && guestRows.some(t => /Toxic/.test(t)) && !guestRows.some(t => /HS%/.test(t)), 'guest\'s card shows the 6 Ultimate stats: ' + guestRows.join(' | '));
  await playOut([A, B]);
  check(!!room.state.over, 'game finished (' + room.state.over.reason + ')');
  try { await A.pg.waitForSelector('[data-act="back"]', { timeout: 8000 }); } catch (e) { await A.pg.screenshot({ path: SHOTS + '/stuck-a.png' }); await B.pg.screenshot({ path: SHOTS + '/stuck-b.png' }); console.log(await A.pg.textContent('#tt-app')); throw e; } try { await B.pg.waitForSelector('[data-act="back"]', { timeout: 8000 }); } catch (e) { await B.pg.screenshot({ path: SHOTS + '/stuck-b.png' }); console.log(await B.pg.textContent('#tt-app')); throw e; }
  await A.pg.screenshot({ path: SHOTS + '/over-host.png' });
  // the guest goes back first; the host keeps the results on screen
  await B.pg.click('[data-act="back"]'); await B.pg.waitForSelector('.tt-wait', { timeout: 5000 });
  check(room.started === false, 'Back to room puts the room back to before the deal');
  await sleep(2000);
  check(!!(await A.pg.$('[data-act="back"]')) && !(await A.pg.$('.tt-wait')), 'the other player keeps their results until they go back');
  await A.pg.click('[data-act="back"]'); await A.pg.waitForSelector('[data-act="start"]', { timeout: 5000 });
  check(room.players.length === 2, 'both still in the room');
  check(room.state.mode === 'ultimate' && room.state.stats.length === 6, 'Back to room keeps Ultimate and its stats');
  await A.pg.click('[data-mode-pick="greed"]'); await sleep(500);
  check(room.state.mode === 'greed' && !(await A.pg.$('#tt-room-rounds')), 'host switched to GREED (no rounds box)');
  await A.pg.click('[data-act="start"]'); await sleep(2200);
  check(room.started && !room.state.over && room.state.round === 1, 'dealt again in the same room');
  check(room.state.mode === 'greed' && room.state.limit === 20, 'GREED deal with 2 players is 20 rounds (' + room.state.limit + ')');
  check(!!(await B.pg.$('.tt-tabletop')) && !(await B.pg.$('[data-act="back"]')), 'guest is in the new game');
  check(!A.errs.length && !B.errs.length, 'no page errors ' + A.errs.concat(B.errs).join('; '));
  await b.close();
  console.log(bad ? bad + ' failed' : 'All checks passed');
  process.exit(bad ? 1 : 0);
})();
