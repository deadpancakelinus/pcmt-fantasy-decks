// MVP VS tiers: Iron 1 to Radiant, like Valorant's ranks. Only online games against other players count: a win is 2
// points and a clear second place in a game of 3 or 4 is 1 (setup/trumps-ultimate.sql). Every 6 points is the next tier
// (Iron 1 = 0-5 points, Iron 2 = 6-11, ... Immortal 3 = 138-143, Radiant = 144 and up).
// Used by MVP VS (trumps.js) and the leaderboards (league.js). Logos: assets/tiers/<tier>-<1|2|3>.webp, radiant.webp.
(function () {
  'use strict';
  var PER = 6, LIST = [];
  ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Immortal'].forEach(function (t) {
    for (var d = 1; d <= 3; d++) LIST.push({ name: t + ' ' + d, img: 'assets/tiers/' + t.toLowerCase() + '-' + d + '.webp' });
  });
  LIST.push({ name: 'Radiant', img: 'assets/tiers/radiant.webp' });
  function tierOf(wins) {
    wins = Math.max(0, Math.round((+wins || 0) * 2) / 2);
    var i = Math.min(LIST.length - 1, Math.floor(wins / PER)), next = LIST[i + 1];
    return { i: i, name: LIST[i].name, img: LIST[i].img, wins: wins, next: next ? next.name : '', left: next ? (i + 1) * PER - wins : 0 };
  }
  function fmt(n) { n = Math.round((+n || 0) * 2) / 2; return n % 1 ? n.toFixed(1) : String(n); }   // whole points (halves from before Dec 2026 show as .5)
  window.PCMT_TIERS = { list: LIST, perTier: PER, of: tierOf, fmt: fmt };
})();
