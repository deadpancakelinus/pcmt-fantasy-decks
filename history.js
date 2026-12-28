// History (history.html): leaderboards that are over. The Deck's boards come from league.js (PCMT_LEAGUE.savedBoards), and
// a Pick'ems bracket joins them once its last series has a score (pickem_standings, the same function the Pick'ems page uses).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var boards = [], on = null;
  function day(t, y) { return new Date(t).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: y ? 'numeric' : undefined }); }
  function span(b) { return day(b.from) + ' to ' + day(b.to, true); }

  function pickems(L) {
    var over = (window.PCMT_PICKEMS || []).filter(function (e) { return e.mode !== 'games' && (e.series || []).length && e.series.every(function (s) { return s.score; }); });
    return Promise.all(over.map(function (e) {
      return L.api('/rest/v1/rpc/pickem_standings', { method: 'POST', body: { p_event: e.id } }).then(function (rows) {
        var at = e.series.map(function (s) { return Date.parse(s.start); }).filter(Boolean).sort(function (a, b) { return a - b; }), rank = 0, last = null;
        rows = (rows || []).map(function (r) { return { id: '', manager: r.name, avatar: (window.PCMT_PICS || {})[r.user_id] || '', me: r.user_id === L.myId, total: r.points, picked: r.picked }; })
          .sort(function (a, b) { return b.total - a.total || a.picked - b.picked || String(a.manager).localeCompare(String(b.manager)); });
        rows.forEach(function (r, i) { if (r.total !== last) { rank = i + 1; last = r.total; } r.rank = rank; });
        return rows.length ? { id: 'pickems-' + e.id, name: e.name, sub: 'Pick’ems', from: at[0], to: at[at.length - 1], rule: 'One point per right pick', left: [], rows: rows, pick: true } : null;
      }, function () { return null; });
    })).then(function (l) { return l.filter(Boolean); });
  }

  function draw() {
    var b = boards.filter(function (x) { return x.id === on; })[0] || boards[0];
    if (!b) { $('hi-board').innerHTML = '<p class="hi-empty">No leaderboards have ended yet.</p>'; return; }
    on = b.id;
    $('hi-list').innerHTML = boards.map(function (x) {
      return '<li><button type="button" data-id="' + esc(x.id) + '" aria-pressed="' + (x.id === on) + '"><b>' + esc(x.name) + '</b><small>' + esc(x.sub + ' · ' + span(x)) + '</small></button></li>';
    }).join('');
    $('hi-board').innerHTML = '<div class="hi-title"><h2 id="hi-h">' + esc(b.name) + '</h2><p>' + esc(b.rule + ' · ' + b.rows.length + ' managers') + '</p></div>' +
      (b.left.length ? '<p class="hi-left">Still to play: ' + esc(b.left.map(function (m) { return m.a + ' vs ' + m.b + ' on ' + day(m.start); }).join(', ')) + '. Its points are added here after the game.</p>' : '') +
      '<div class="hi-wrap"><table class="hi-table"><thead><tr><th scope="col" class="r">#</th><th scope="col">Manager</th>' + (b.pick ? '' : '<th scope="col" class="x">Deck</th><th scope="col" class="x">IGL</th>') + '<th scope="col" class="n">' + (b.pick ? 'Right picks' : 'Points') + '</th></tr></thead><tbody>' +
      b.rows.map(function (r) {
        return '<tr class="' + (r.rank < 4 ? 'p' + r.rank : '') + (r.me ? ' me' : '') + '"' + (b.pick ? '' : ' data-pcmt-manager="' + esc(r.id) + '" data-pcmt-region="' + esc(b.region || 'NA') + '" data-pcmt-board="' + esc(b.id) + '" data-pcmt-where="' + esc(b.name) + '"') + '>' +
          '<td class="r">' + r.rank + '</td><td><span class="hi-who">' + (r.avatar ? '<img src="' + esc(r.avatar) + '" alt="" loading="lazy">' : '<i aria-hidden="true">' + esc(String(r.manager).charAt(0).toUpperCase()) + '</i>') +
          (b.pick ? esc(r.manager) : '<button type="button" class="pcmt-dk-open" title="See their deck">' + esc(r.manager) + '</button>') + '</span></td>' +
          (b.pick ? '' : '<td class="x soft">' + esc(r.squad) + '</td><td class="x">' + esc(r.igl) + '</td>') + '<td class="n">' + r.total + (b.pick ? ' of ' + r.picked : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function start() {
    var L = window.PCMT_LEAGUE, auth = window.PCMT_AUTH, ST = window.PCMT_STAGES;
    if (auth && auth.signedIn) $('bd-auth-label').textContent = auth.label;
    return pickems(L).then(function (p) {
      boards = L.savedBoards().concat(p).sort(function (a, b) { return b.to - a.to; });
      var now = ST.now(Date.now()), e = now && ST.end(now);
      $('hi-next').textContent = now ? 'Next: ' + now.name + (e ? ', when it ends ' + day(e) + '.' : ', when it ends.') : '';
      on = decodeURIComponent(location.hash.slice(1)) || null;
      $('hi-loading').hidden = true; $('hi').hidden = false; draw();
    });
  }
  $('hi-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]'); if (!b) return;
    on = b.getAttribute('data-id'); draw(); $('hi-list').querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    try { history.replaceState(null, '', '#' + encodeURIComponent(on)); } catch (x) {}
  });
  window.addEventListener('hashchange', function () { on = decodeURIComponent(location.hash.slice(1)) || on; draw(); });
  (window.PCMT_LEAGUE_READY || Promise.resolve()).then(start).catch(function (e) { console.warn(e); $('hi-loading').textContent = 'Couldn’t load the old leaderboards. Refresh to try again.'; });
})();
