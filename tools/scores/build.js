// Builds the function that scores decks for the database: the scoring part of tools/league.js inside tools/scores/wrap.js.
//   node tools/scores/build.js <folder>   writes score.js and index.ts there (minified when esbuild is installed)
// Run it and deploy the function "score-decks" again whenever scoring in tools/league.js changes.
const fs = require('fs'), path = require('path'), out = process.argv[2];
const L = fs.readFileSync(path.join(__dirname, '../league.js'), 'utf8');
const cut = (from, to) => { const a = L.indexOf(from), b = L.indexOf(to, a); if (a < 0 || b < 0) throw new Error('not found in league.js: ' + (a < 0 ? from : to)); return L.slice(a, b); };
const drop = (s, from, to) => { const a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) throw new Error('not found: ' + from); return s.slice(0, a) + s.slice(b); };
const rules = [
  cut("  var PCMT_NAME_LEET", '  window.PCMT_CENSOR_NAME'),
  cut('  var BUDGET = 100', '  // ---------- defaults so pages'),
  drop(cut('  // Gameweeks (Oct 29 2026)', '  // ---------- Supabase over plain fetch'), '  // A big red window over the deck', '  function transfersBetween'),
  cut('  var MANAGERS = {}', '  // A manager\'s deck for the window on the leaderboard'),
  cut('  // Series key used by the multikills table', '  // Page views for the backend')
].join('\n');
const code = fs.readFileSync(path.join(__dirname, 'wrap.js'), 'utf8').replace('/* RULES */', () => rules);
fs.mkdirSync(out, { recursive: true });
let min = code; try { min = require('esbuild').transformSync(code, { minify: true, format: 'esm', charset: 'utf8' }).code; } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
fs.writeFileSync(path.join(out, 'score.js'), min);
fs.copyFileSync(path.join(__dirname, 'index.ts'), path.join(out, 'index.ts'));
console.log('score.js ' + min.length + ' characters');
