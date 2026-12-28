// The site version at the bottom of every page ([data-pcmt-version]), set on the backend (Patch notes tab, Current version)
// and kept in Supabase site_settings (key 'version'). The last one seen is remembered so it shows straight away next time.
// league.js loads this on the built pages; the hand-written pages load it themselves.
// Patch notes window: when staff update the version with a "What's new" note (site_settings key 'version_note':
// { version, text, at, image }), every visitor gets it once in a window over whatever page they're on. Seen notes are kept in
// localStorage 'pcmt-patch-seen' (the note's `at`), so it shows once per browser. Not on the backend.
(function () {
  'use strict';
  if (window.PCMT_VERSION_JS) return;
  window.PCMT_VERSION_JS = true;
  var URL0 = 'https://wwrsavqipkxvdsxcemos.supabase.co', KEY = 'sb_publishable_e8v-uyAo4fnvwJCHUVA5FQ_LXR6yYM7';
  var v = null;
  try { v = localStorage.getItem('pcmt-version'); } catch (e) {}
  // The version is a link to the Patch Notes section on Home (Nov 27 2026: no longer the patch notes window).
  function apply() {
    var els = document.querySelectorAll('[data-pcmt-version]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], raw = el.textContent.trim(), m = raw.match(/Version \d+(?:\.\d+)*/), a = el.firstElementChild;
      // the page can redraw its own text next to the link: read only the first version, never both run together
      var t = v ? 'Version ' + v : m ? m[0] : raw;
      if (a && a.hasAttribute('data-pcmt-version-link') && a.textContent === t && el.childNodes.length === 1) continue;
      el.innerHTML = '';
      a = document.createElement('a');
      a.href = 'home.html#patch-notes'; a.setAttribute('data-pcmt-version-link', ''); a.title = 'Patch notes';
      a.textContent = t;
      el.appendChild(a);
    }
  }
  // Home draws its sections after the page loads, so the browser can't jump to #patch-notes by itself: scroll there once
  // the section exists (and again when the version link is clicked on Home itself).
  function toNotes() {
    if (location.hash !== '#patch-notes') return;
    var tries = 0;
    (function look() {
      var el = document.getElementById('patch-notes');
      if (el) { el.scrollIntoView({ block: 'start' }); return; }
      if (++tries < 60) setTimeout(look, 100);
    })();
  }
  toNotes();
  window.addEventListener('hashchange', toNotes);
  window.PCMT_SET_VERSION = function (x) {   // the backend calls this after saving, so its own page updates too
    v = String(x || '').trim() || v; try { localStorage.setItem('pcmt-version', v); } catch (e) {} apply();
  };
  // The built pages draw their footer after this runs, and can redraw it: put the version back whenever they do.
  if (window.MutationObserver) new MutationObserver(function () { apply(); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();

  // ---------- patch notes window ----------
  var onBackend = /(^|\/)backend\.html$/.test(location.pathname);
  function seen(at) { try { return localStorage.getItem('pcmt-patch-seen') === at; } catch (e) { return true; } }
  function markSeen(at) { try { localStorage.setItem('pcmt-patch-seen', at); } catch (e) {} }
  function patchWindow(note, preview) {
    if (!note || !String(note.text || '').trim()) return;
    if (!preview && (onBackend || window.PCMT_IN_WINDOW || !note.at || seen(note.at))) return;   // not inside The Deck's leaderboard window
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { patchWindow(note, preview); }); return; }
    if (document.getElementById('pcmt-patch')) return;
    var back = document.createElement('div'), prev = document.activeElement;
    back.id = 'pcmt-patch';
    back.style.cssText = 'position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,9,10,.72)';
    var box = document.createElement('div');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pcmt-patch-h');
    box.style.cssText = 'width:100%;max-width:560px;max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:14px;' +
      'padding:26px 26px 22px;border-radius:14px;border:1px solid #3a4f53;background:#111a1c;color:#eaf4f4;box-shadow:0 24px 70px rgba(0,0,0,.55);' +
      "font-family:'National Park',system-ui,sans-serif;line-height:1.55;font-size:15px";
    var k = document.createElement('p');
    k.style.cssText = 'margin:0;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#a5dcdd';
    k.textContent = 'fantasy.pcmt.gg has been updated';
    var h = document.createElement('h2');
    h.id = 'pcmt-patch-h';
    h.style.cssText = "margin:0;font-family:'Cabin Sketch',cursive;font-weight:700;font-size:32px;line-height:1.1";
    h.textContent = note.version ? 'Patch Notes ' + note.version : 'Patch Notes';
    // With an image (backend, Patch notes tab) the words are on the left and the image on the right; on a phone it's on top.
    var words = box, src = String(note.image || ''), ok0 = src.indexOf(URL0 + '/storage/v1/object/public/site-images/') === 0 || (preview && /^(blob|data):/.test(src));
    if (ok0) {
      if (!document.getElementById('pcmt-patch-css')) {
        var css = document.createElement('style'); css.id = 'pcmt-patch-css';
        css.textContent = '#pcmt-patch .pp-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px;align-items:center}#pcmt-patch .pp-words{display:flex;flex-direction:column;gap:14px;min-width:0}' +
          '#pcmt-patch .pp-img{display:block;justify-self:end;max-width:100%;max-height:calc(100vh - 170px);border-radius:10px}' +
          '@media (max-width:700px){#pcmt-patch .pp-two{grid-template-columns:minmax(0,1fr);gap:18px}#pcmt-patch .pp-img{order:-1;justify-self:center;max-height:38vh}}';
        document.head.appendChild(css);
      }
      var two = document.createElement('div'), img = document.createElement('img');
      two.className = 'pp-two'; words = document.createElement('div'); words.className = 'pp-words';
      img.className = 'pp-img'; img.alt = '';
      img.onerror = function () { img.remove(); two.className = ''; box.style.maxWidth = '560px'; };   // no picture: the plain window
      img.src = src; box.style.maxWidth = '960px';
      two.appendChild(words); two.appendChild(img); box.appendChild(two);
    }
    words.appendChild(k); words.appendChild(h);
    String(note.text).replace(/\r/g, '').split(/\n\s*\n/).forEach(function (para) {   // one paragraph per blank line
      if (!para.trim()) return;
      var p = document.createElement('p');
      p.style.cssText = 'margin:0;white-space:pre-line;overflow-wrap:anywhere';
      p.textContent = para.trim();
      words.appendChild(p);
    });
    var ok = document.createElement('button');
    ok.type = 'button'; ok.textContent = 'OK';
    ok.style.cssText = 'align-self:flex-end;min-height:48px;padding:0 28px;border-radius:10px;border:0;background:#a5dcdd;color:#000;font:inherit;font-weight:700;letter-spacing:.06em;cursor:pointer';
    box.appendChild(ok);
    back.appendChild(box);
    function close() {
      if (!preview) markSeen(note.at);
      back.remove(); document.removeEventListener('keydown', key, true);
      try { if (prev && prev.focus) prev.focus(); } catch (e) {}
    }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') { e.preventDefault(); ok.focus(); }   // the only control in the window
    }
    ok.addEventListener('click', close);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(back);
    if (!preview) markSeen(note.at);   // counts as seen once it's up, even if the page is closed without pressing OK
    setTimeout(function () { try { ok.focus({ preventScroll: true }); } catch (e) {} }, 0);
  }
  window.PCMT_SHOW_PATCH = function (note) { patchWindow(note, true); };   // the backend's Preview button

  fetch(URL0 + '/rest/v1/site_settings?select=key,value&key=in.(version,version_note)', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) {
      var by = {};
      (rows || []).forEach(function (r) { by[r.key] = r.value; });
      if (by.version) window.PCMT_SET_VERSION(by.version);
      var note = null;
      try { note = typeof by.version_note === 'string' ? JSON.parse(by.version_note) : by.version_note; } catch (e) {}
      // Wait for the page's own loading screen to finish before showing it.
      if (note) setTimeout(function () { patchWindow(note); }, 1600);
    })
    .catch(function () {});
})();
