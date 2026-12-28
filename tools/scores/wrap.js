// The deck scoring run by the database (setup/deck-scores.sql). The rules are not written here: tools/scores/build.js puts
// the scoring part of tools/league.js where RULES is, so the site and the database always score with the same code.
// score(input) is worked out from input alone: nothing is read or saved from here.
export function score(input) {
  const window = { PCMT_SITE_PLAYERS: input.players || [], PCMT_SITE_TEAMS: input.siteTeams || [], PCMT_SITE_TWIN: input.twin || {}, PCMT_SITE_CHAMPS: input.champs || {},
    PCMT_MATCHES: input.matches || [], PCMT_RESULTS: input.results || [] };
  const now = input.now, Date = class extends globalThis.Date { static now() { return now; } };   // the whole run uses one moment
  const me = null;
  /* RULES */
  applyDeckEdits(input.deckTeams, input.deckPlayers);
  const settings = input.settings || [];
  applySeason(settings.filter((x) => x.key === 'na_stages')[0]);
  applyKept(settings.filter((x) => x.key !== 'na_stages'));
  (input.late || []).forEach((x) => { const t = Date.parse(x.lock_at); if (!isNaN(t)) JOINED[x.user_id] = t - NEW_USER_DAYS * 86400000; });
  applyExtraGames(input.extraGames);
  applySubs(input.subs);
  attachMulti(input.multi, input.clutch);
  PRICE_LOG = (input.prices || []).map((c) => ({ player: c.player, price: c.price == null ? null : +c.price, t: Date.parse(c.changed_at) }));
  PLAYERS.forEach((p) => { p.price = priceAt(p.id, Infinity); });
  WEEKS = buildWeeks(now); MANAGERS = {};
  (input.decks || []).forEach((d) => {
    (MANAGERS[d.user_id] = MANAGERS[d.user_id] || { name: '', avatar: '', subs: [], scored: {} }).subs
      .push({ slots: d.slots, igl: d.igl, name: d.name, region: d.region || null, t: Date.parse(d.created_at) });
  });
  const r1 = (n) => Math.round(n * 100) / 100, out = { board: boardStage(now).id, scores: [], series: [], kept: {} };
  const has = (subs, rg) => subs.some((x) => x.region ? x.region === rg : deckIds(x.slots).some((id) => BY_ID[id] && playerRegion(BY_ID[id]) === rg));
  const row = (region, board, uid, total, weeks, players, deck) => out.scores.push({ region, board, user_id: uid, total, weeks, players, squad: deck && deck.name || '', igl: deck && deck.igl || '' });
  Object.keys(MANAGERS).forEach((uid) => {
    const m = MANAGERS[uid];
    m.scored = { NA: scoreManager(m.subs, WEEKS, 'NA', uid), EMEA: scoreManager(m.subs, WEEKS, 'EMEA', uid) };
    // NA: one board per stage that has started. A week's points are rounded, then added up, like the leaderboard.
    if (has(m.subs, 'NA')) m.scored.NA.stages.forEach((x) => {
      if (now < x.S.start) return;
      const weeks = {}, players = {}, e = stageEnd(x.S), n = STAGE_N[x.S.scoring]; let total = 0;
      m.scored.NA.forEach((w) => { if (w.byStage[x.S.id] != null) { weeks[w.week.key] = Math.round(w.byStage[x.S.id]); total += weeks[w.week.key]; } });
      Object.keys(x.games).forEach((id) => { players[id] = r1(stageBestOf(x.games[id], n).pts); });
      row('NA', x.S.id, uid, total, weeks, players, x.at(e != null && now >= e ? e : now));
    });
    // EMEA: every gameweek. "all": both decks, every gameweek (unlocks and weekly winners).
    const sum = (rg, board, list) => {
      const weeks = {}, players = {}; let total = 0;
      list.forEach((w) => { weeks[w.week.key] = (weeks[w.week.key] || 0) + w.pts; total += w.pts; Object.keys(w.earned).forEach((id) => { players[id] = r1((players[id] || 0) + w.earned[id]); }); });
      row(rg, board, uid, total, weeks, players, list.length ? list[list.length - 1].deck : null);
    };
    if (has(m.subs, 'EMEA')) sum('EMEA', 'season', m.scored.EMEA);
    sum('ALL', 'season', m.scored.NA.concat(m.scored.EMEA));
  });
  // The board from before stages, when one deck scored in both regions.
  savedBoards(now).filter((b) => b.id === 'first').forEach((b) => b.rows.forEach((r) => {
    const f = MANAGERS[r.id].first, weeks = {}, players = {};
    f.forEach((w) => { weeks[w.week.key] = w.pts; Object.keys(w.earned).forEach((id) => { players[id] = r1((players[id] || 0) + w.earned[id]); }); });
    row('ALL', 'first', r.id, r.total, weeks, players, f[f.length - 1].deck);
  }));
  window.PCMT_RESULTS.forEach((r) => {
    const S = stageOf(r);
    out.series.push({ series: seriesKey(r), region: resultRegion(r), start: r.start, a: r.a, b: r.b, winner: r.winner || null, url: r.url || '', stage: S ? S.id : null, points: seriesPoints(r) });
  });
  // Stages that are over and have no fixed copy of their decks yet (what the backend keeps when it's opened).
  if (window.PCMT_RESULTS.length && Object.keys(MANAGERS).length) STAGES.forEach((S) => { const e = stageEnd(S); if (e != null && now >= e && !keptFor(S)) out.kept[S.id] = { at: now, decks: stageDecks(S) }; });
  return out;
}
