// MVP VS after a round: who moves on by themselves, and how every stat is marked. Supabase mocked, online rooms.
//   python3 -m http.server 8767      (repo root, in the background)
//   NODE_PATH=$(npm root -g) node trumps/rounds-test.js http://localhost:8767 <shotsDir>
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8767', SHOTS = process.argv[3] || 'shots';
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };
const IDS = [1, 2, 3, 4].map(n => `${n}`.repeat(8) + '-1111-1111-1111-' + `${n}`.repeat(12));
(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const b = await chromium.launch();
  for (const [n, w, mode] of [[2, 1440, 'normal'], [4, 1440, 'normal'], [2, 390, 'ultimate']]) {
    const tag = `${n} players, ${w}px${mode === 'normal' ? '' : ', ' + mode}: `;
    const pg = await b.newPage({ viewport: { width: w, height: w > 500 ? 1000 : 844 } }), errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    const tok = 'x.' + Buffer.from(JSON.stringify({ sub: IDS[0] })).toString('base64').replace(/=+$/, '') + '.y';
    await pg.addInitScript(t => localStorage.setItem('pcmt-auth', JSON.stringify({ access_token: t, refresh_token: 'r', expires_at: Date.now() + 3600e3 })), tok);
    let room = null;
    await pg.route('https://wwrsavqipkxvdsxcemos.supabase.co/**', r => {
      const u = r.request().url(), body = r.request().postDataJSON ? r.request().postDataJSON() : null, json = x => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
      if (u.includes('site_pages')) return json([{ id: 'mvp-vs', launched: true }]);
      if (u.includes('/rpc/trumps_is_tester')) return json(true);
      if (u.includes('/rpc/trumps_create')) { room = { code: 'K7Q2M', region: body.p_region, host: IDS[0], players: IDS.slice(0, n), names: ['Linus', 'Ethan', 'Mia', 'Zed'].slice(0, n), started: false, state: body.p_state, version: 1 }; return json('K7Q2M'); }
      if (u.includes('/trumps_rooms')) return json(room ? [room] : []);
      return json([]);
    });
    await pg.goto(`${BASE}/mvp-vs.html`); await pg.click('[data-act="create"]'); await pg.waitForSelector('.tt-seats');
    // A table where seat `who` has the best ACS (or a tie for it), played by `turn`.
    let seed = 100;
    const deal = (who, turn, prev) => pg.evaluate(([who, turn, n, mode, seed, prev]) => {
      const T = window.PCMT_TRUMPS, deck = window.PCMT_TRUMPS_SEASONS[0].id;
      const c = T.cards[deck].slice().sort((x, y) => y.acs - x.acs), low = c.slice(5, 5 + n), s0 = T.newGame(deck, seed, 0, 60, n, mode === 'normal' ? undefined : { mode });
      const hands = low.map((x, i) => [x.id, c[20 + i].id, c[30 + i].id]);
      if (who === 'tie') { hands[0][0] = c[0].id; hands[1][0] = c[0].id; } else hands[who][0] = c[0].id;
      let s = Object.assign(s0, { hands, turn, round: prev ? 2 : 1, last: null, over: null });
      s = T.play(s, 'acs');
      const top = k => { const v = s.last.cards.map(id => T.cards[deck].find(x => x.id === id)).map(x => (k === 'splot' ? T.splotOf(s.seed, x.id) : x[k] || 0) * (T.ALL_STATS.find(y => y.k === k).low ? -1 : 1)); const m = Math.max(...v); return v.map(x => x < m ? 'lose' : v.filter(y => y === m).length > 1 ? 'tie' : 'win'); };
      return { s, want: Object.fromEntries(T.statsOf(s).map(k => [k, top(k)])) };
    }, [who, turn, n, mode, seed, prev]);
    const put = async (d) => { room.state = d.s; room.started = true; room.version++; await pg.waitForFunction(r => new RegExp('Round ' + r + '\\b').test((document.querySelector('.tt-round') || {}).textContent || '') && document.querySelector('[data-act="next"]'), d.s.last.round, { timeout: 6000 }); };
    const moved = async ms => { const t = Date.now(); try { await pg.waitForSelector('.tt-result.neutral', { timeout: ms }); return Date.now() - t; } catch (e) { return 0; } };

    let d = await deal(1, 0); await put(d); await pg.waitForTimeout(900);
    const got = await pg.evaluate(() => [...document.querySelectorAll('.tt-slot')].sort((a, b) => a.id < b.id ? -1 : 1).map(s => [...s.querySelectorAll('.tt-face .tt-stat')].map(e => (e.className.match(/would-(\w+)/) || e.className.match(/is-picked (\w+)/) || [])[1])));
    const keys = Object.keys(d.want), want = Array.from({ length: n }, (_, i) => keys.map(k => d.want[k][i]));
    check(JSON.stringify(got) === JSON.stringify(want), tag + `every stat on every card marked right (${keys.length} stats)` + (JSON.stringify(got) === JSON.stringify(want) ? '' : JSON.stringify([got, want])));
    await pg.screenshot({ path: `${SHOTS}/rounds-${n}p-${w}.png`, fullPage: w < 500 });
    const t = await moved(9000); check(t > 2500 && t < 6500, tag + `you lost: moves on by itself (${t} ms after the look)`);
    seed++; d = await deal(0, 1); await put(d); check(!(await moved(7000)), tag + 'you won: waits for you'); await pg.click('[data-act="next"]'); check(!!(await moved(6000)), tag + 'and goes on when you press it');
    seed++; d = await deal('tie', 0); await put(d); check(!(await moved(7000)), tag + 'a tie on your turn waits for you');
    seed++; d = await deal('tie', 1); await put(d); check(!!(await moved(9000)), tag + 'a tie on someone else\'s turn moves on');
    seed++; d = await deal(1, 1); await put(d); await pg.waitForTimeout(1500); const d2 = await deal(1, 1, true); await put(d2);
    check(true, tag + 'the winner playing on brings you along'); const t2 = await moved(9000); check(t2 > 3500, tag + `the new round gets its full time (${t2} ms)`);
    check(!errs.length, tag + 'no page errors ' + errs.join(' | '));
    await pg.close();
  }
  await b.close(); console.log(bad ? bad + ' failed' : 'All checks passed'); process.exit(bad ? 1 : 0);
})();
