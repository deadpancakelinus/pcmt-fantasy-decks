// MVP VS Ultimate checks: the stats a game plays, Spontaneous Splot, GREED (10 rounds per player, best average card
// wins) and the lobby's mode picker, with a full GREED game against the bot on desktop and phone (Supabase mocked).
//   python3 -m http.server 8767 --directory .      (repo root, in the background)
//   NODE_PATH=$(npm root -g) node trumps/ultimate-test.js http://localhost:8767 <shotsDir>
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8767';
const SHOTS = process.argv[3] || 'shots';
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };
const mock = r => r.fulfill({ status: 200, contentType: 'application/json', body: r.request().url().includes('site_pages') ? '[{"id":"mvp-vs","launched":true}]' : '[]' });

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const b = await chromium.launch();

  // 1) Engine
  {
    const pg = await b.newPage();
    await pg.route('https://wwrsavqipkxvdsxcemos.supabase.co/**', mock);
    await pg.goto(`${BASE}/mvp-vs.html`);
    const r = await pg.evaluate(() => {
      const T = window.PCMT_TRUMPS, out = {};
      const g = T.newGame('nas4', 7, 0, 60, 2, { mode: 'ultimate', stats: ['stamina', 'acs', 'splot', 'maps', 'kast'] });
      out.stats = g.stats.join();
      out.wrongStat = T.play(g, 'toxic').round === g.round;              // not one of the picked stats
      out.toxicPick = T.newGame('nas4', 7, 0, 60, 2, { mode: 'ultimate', stats: ['toxic', 'angus', 'acs', 'assists', 'hs'] }).stats.join();
      out.classic = T.statsOf(T.newGame('nas4', 7)).join();
      out.tooFew = T.newGame('nas4', 7, 0, 60, 2, { mode: 'ultimate', stats: ['acs', 'kast', 'hs', 'maps'] }).stats.join();   // fewer than 5: the starting 7
      out.tooMany = T.newGame('nas4', 7, 0, 60, 2, { mode: 'ultimate', stats: ['acs', 'kast', 'hs', 'deaths', 'toxic', 'angus', 'maps', 'splot'] }).stats.join();
      // Splot: 1 to 50, the same for a card in the same game, different across games
      const ids = T.cards.nas4.map(c => c.id), vals = [];
      for (let seed = 1; seed <= 300; seed++) ids.forEach(id => vals.push(T.splotOf(seed, id)));
      out.splotRange = Math.min(...vals) + '-' + Math.max(...vals);
      out.splotSame = T.splotOf(99, ids[0]) === T.splotOf(99, ids[0]);
      out.splotVaries = new Set(ids.map(id => T.splotOf(99, id))).size > 20;
      out.splotSpread = new Set(vals).size;
      // Splot decides a round by its number
      const s2 = T.newGame('nas4', 11, 0, 60, 2, { mode: 'ultimate', stats: ['acs', 'kast', 'hs', 'maps', 'splot'] });
      const a = s2.hands[0][0], c = s2.hands[1][0], va = T.splotOf(11, a), vc = T.splotOf(11, c);
      out.splotRound = T.play(s2, 'splot').last.winner === (va > vc ? 0 : va < vc ? 1 : -1);
      // GREED: 10 rounds per player; the best average card wins even with fewer cards
      let games = 0, fewer = 0, wrongWinner = 0, limits = {}, seconds = 0, bad2 = [];
      for (const n of [2, 3, 4]) for (let seed = 1; seed <= 400; seed++) {
        let s = T.newGame('nas4+emeas2', seed, undefined, 60, n, { mode: 'greed', stats: ['acs', 'angus', 'maps', 'splot', 'assists', 'stamina'] });
        limits[n] = s.limit;
        let guard = 0;
        while (!s.over && guard++ < 500) s = T.play(s, T.botPick(s, s.turn));
        if (!s.over) { bad2.push('never ended'); continue; }
        games++;
        if (s.over.reason !== 'greed') continue;
        const avg = s.hands.map(h => Math.round(T.deckStrength(s, h) * 10) / 10);
        const best = Math.max(...avg.filter((x, i) => s.hands[i].length));
        const w = s.over.winner;
        if (w >= 0 && avg[w] !== best) wrongWinner++;
        if (w >= 0 && s.hands.some((h, i) => i !== w && h.length > s.hands[w].length)) fewer++;
        if (s.over.second >= 0) { seconds++; if (n < 3) bad2.push('second in a 1v1'); }
        if (s.round - 1 > s.limit) bad2.push('ran past the limit');
      }
      Object.assign(out, { games, fewer, wrongWinner, limits, seconds, bad2: bad2.slice(0, 3) });
      return out;
    });
    check(r.stats === 'acs,kast,maps,splot,stamina', 'Ultimate plays the picked stats in card order (' + r.stats + ')');
    check(r.wrongStat, 'a stat not in the game does nothing');
    check(r.classic === 'acs,kast,hs,deaths,toxic', 'Classic keeps its five stats');
    check(r.tooFew === 'acs,kast,hs,deaths,toxic,angus,splot' && r.tooMany === r.tooFew, 'fewer than 5 or more than 7 picked falls back to the starting 7');
    check(r.toxicPick === 'acs,hs,toxic,angus,assists', 'Toxic and Angus rating can both be picked (' + r.toxicPick + ')');
    check(r.splotRange === '1-50' && r.splotSpread === 50, 'Spontaneous Splot covers 1 to 50 (' + r.splotRange + ')');
    check(r.splotSame && r.splotVaries, 'Splot is fixed per card per game and differs between cards');
    check(r.splotRound, 'a Splot round goes to the higher number');
    check(r.limits[2] === 20 && r.limits[3] === 30 && r.limits[4] === 40, 'GREED is 10 rounds per player (' + JSON.stringify(r.limits) + ')');
    check(r.wrongWinner === 0, 'GREED winner always has the best average (' + r.games + ' games)');
    check(r.fewer > 0, 'GREED can be won with fewer cards (' + r.fewer + ' games)');
    check(r.seconds > 0 && !r.bad2.length, 'GREED second place only with 3 or 4 players ' + r.bad2.join(' '));
    await pg.close();
  }

  // 2) Page: pick Ultimate stats, then GREED against the bot to the end
  for (const w of [1440, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } }), pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { localStorage.setItem('pcmt-patch-seen', 'x'); localStorage.removeItem('pcmt-trumps-mode'); localStorage.removeItem('pcmt-trumps-stats'); });
    await pg.route('https://wwrsavqipkxvdsxcemos.supabase.co/**', mock);
    await pg.goto(`${BASE}/mvp-vs.html`); await pg.waitForTimeout(800);
    await pg.click('[data-mode-pick="ultimate"]');
    const on0 = await pg.$$eval('[data-stat-pick][aria-pressed="true"]', a => a.map(x => x.getAttribute('data-stat-pick')));
    check(await pg.$$eval('[data-stat-pick]', a => a.length) === 10 && on0.join() === 'acs,kast,hs,deaths,toxic,angus,splot', w + 'px: 10 stats to pick from, starting with 7 (' + on0.join() + ')');
    await pg.click('[data-stat-pick="stamina"]', { force: true });   // at 7: can't add an 8th
    check((await pg.$$eval('[data-stat-pick][aria-pressed="true"]', a => a.length)) === 7, w + 'px: can\'t pick more than 7');
    for (const k of ['hs', 'deaths', 'toxic']) await pg.click(`[data-stat-pick="${k}"]`, { force: true });   // the third stays: 5 is the least
    const on = await pg.$$eval('[data-stat-pick][aria-pressed="true"]', a => a.map(x => x.getAttribute('data-stat-pick')));
    check(on.join() === 'acs,kast,toxic,angus,splot', w + 'px: can\'t go below 5 stats (' + on.join(',') + ')');
    const rows = await pg.$$eval('.tt-preview .tt-card:first-child .tt-stat-l', a => a.map(x => x.textContent));
    check(rows.length === 5 && /Angus/.test(rows.join()) && /Toxic/.test(rows.join()), w + 'px: the preview cards show the picked stats (' + rows.join(' | ') + ')');
    for (const k of ['stamina', 'assists', 'toxic']) await pg.click(`[data-stat-pick="${k}"]`);   // add Stamina and Assists (7), then trade Toxic away: 6
    await pg.screenshot({ path: `${SHOTS}/ult-lobby-${w}.png`, fullPage: true });
    await pg.click('[data-mode-pick="greed"]');
    const line = await pg.textContent('#tt-bot-line');
    check(/10 rounds per player \(20\)/.test(line) && !(await pg.$('#tt-rounds')), w + 'px: GREED shows 10 rounds per player, no rounds box');
    await pg.click('[data-act="bot"]'); await pg.waitForTimeout(1200);
    const cardRows = await pg.$$eval('.tt-card:not(.tt-back) .tt-stat', a => a.length);
    check(cardRows === 6, w + 'px: the dealt card shows the 6 picked stats (' + cardRows + ')');
    check(/GREED/.test(await pg.textContent('.tt-round')), w + 'px: the round shows GREED');
    await pg.screenshot({ path: `${SHOTS}/ult-pick-${w}.png` });
    let guard = 0, shotReveal = false;
    while (guard++ < 900) {
      if (await pg.$('.tt-over')) break;
      const stat = await pg.$('[data-stat]:not([disabled])');
      if (stat) { await stat.click(); await pg.waitForTimeout(400); if (!shotReveal) { await pg.waitForTimeout(700); await pg.screenshot({ path: `${SHOTS}/ult-reveal-${w}.png` }); shotReveal = true; } continue; }
      const next = await pg.$('[data-act="next"]:not([disabled])');
      if (next) { await next.click(); await pg.waitForTimeout(250); continue; }
      await pg.waitForTimeout(300);
    }
    const over = await pg.$('.tt-over');
    const text = over ? await over.textContent() : '';
    check(!!over && (/best average card wins/.test(text) || /Every card ended up/.test(text)), w + 'px: GREED game ends after 20 rounds: ' + text.replace(/\s+/g, ' ').slice(0, 140));
    await pg.screenshot({ path: `${SHOTS}/ult-over-${w}.png` });
    check(!errs.length, w + 'px: no page errors ' + errs.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' checks failed' : 'All checks passed');
  process.exit(bad ? 1 : 0);
})();
