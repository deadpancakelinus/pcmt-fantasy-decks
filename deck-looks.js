// The Deck's card-back looks, made from The Deck by tools/build.py: do not edit by hand. Needs season-teams.js first.
(function () {
  if (window.PCMT_DECK_LOOKS) return;
  var PCMT_TEAMS = {};
var PCMT_TEAM_LIST = [
  // NA Season 3 teams: retired Nov 11 2026. Kept so past results and decks still score; their players aren't in the store.
  { code: 'T1', name: 'Team 1', color: '#FF0000', retired: true },
  { code: 'TL', name: 'Team Dyslexia', color: '#1c9ad8', retired: true },
  { code: 'IHOP', name: 'I Hate Odin Party', color: '#3d95dc', retired: true },
  { code: 'FSG', name: 'Furry Squirrels Gaming', color: '#e8603c', retired: true },
  { code: 'FNC', name: 'cow paulo FaN Club', color: '#ff8a1f', retired: true },
  { code: 'SSG', name: 'Squirtle Squad Gaming', color: '#f2b01e', retired: true },
  { code: 'RRQ', name: 'Rage Re-Queuers', color: '#f5d90a', retired: true },
  { code: 'C9', name: 'Clown9', color: '#4dc3ef', retired: true },
  { code: 'SRB', name: 'Sunshine and Rainbows', color: '#58c47a', retired: true },
  { code: 'TS', name: 'Team Slugshow', color: '#9b6be8', retired: true },
  { code: 'EPY', name: 'Team Entropy', color: '#e6e6e6', retired: true },
  { code: 'DFM', name: 'Dementia Found Me', color: '#5a78ff', retired: true },
  { code: 'BAKA', name: 'Beautiful and Kinda Adorable', color: '#b98ad9', retired: true },
  { code: 'NAVI', name: 'No Actual Valorant Intelligence', color: '#FF6EB4', retired: true },
  { code: '100T', name: "100 Tony's", color: '#45dfe8', retired: true },
  { code: 'SPG', name: 'Spank Ptheory Gaming', color: '#ff7f66', retired: true },
  // NA Season 4 teams (codes and names from the Nov 16 2026 team sheet). The codes must match PCMT.gg's team codes for
  // its results to reach these players (tools/pcmt-api.js matches players by team code + name). FNC is also NA Season 3's
  // retired "cow paulo FaN Club": the entry further down wins for names and colours, and pcmtRetired() keeps the S4
  // players (ids ending -s4) in the store.
  { code: 'FNC', name: 'Freaks Need Caesparz', color: '#fd5800', season: 'S4' },
  { code: 'WBG', name: 'We Been Gaming', color: '#e01b1b', season: 'S4' },
  { code: 'GENG', name: 'Generally Goofy', color: '#c9a43a', season: 'S4' },
  { code: 'LOUD', name: 'Leading Ourselves Under Delusion', color: '#2fe02f', season: 'S4' },
  { code: 'EDM', name: 'Everybody Dance Meow', color: '#ff6eb4', season: 'S4' },
  { code: 'CR', name: 'CRazy zigzagoon', color: '#e0101a', season: 'S4' },
  { code: 'EDG', name: 'EggheaD Gaming', color: '#e8e8e8', season: 'S4' },
  { code: 'DEI', name: 'Doofenshmirtz Evil Inc.', color: '#8a9c3a', season: 'S4' },
  { code: 'PRX', name: 'Perfect RetaXe', color: '#f39ab8', season: 'S4' },
  { code: 'NBR', name: 'Namebrand Ramyeon', color: '#f51e0f', season: 'S4' },
  { code: 'DRX', name: 'Doing Rails of X', color: '#4a5cff', season: 'S4' },
  { code: 'SRG', name: 'Shaymins Really Good', color: '#ffd966', season: 'S4' },
  { code: 'BLG', name: 'Bartho Lomew Gaming', color: '#33cff3', season: 'S4' },
  { code: 'TANK', name: 'TANKERS', color: '#d80000', season: 'S4' },
  { code: 'XLG', name: 'Xtremely Lacking Gamesense', color: '#5da696', season: 'S4' },
  { code: 'NRG', name: 'Not Really Good', color: '#f63d0a', season: 'S4' },
  // EMEA Season 2 teams
  { code: 'FaZe', name: 'Fabulous and Zesty', color: '#f28bd8', region: 'EMEA' },
  { code: 'ATLC', name: 'ATLNTIC Esports', color: '#e04848', region: 'EMEA' },
  { code: 'SEAL', name: 'Stay Seally', color: '#8fd3e8', region: 'EMEA' },
  { code: 'HOT', name: 'Honestly Outrageous Temperatures', color: '#4f8ef7', region: 'EMEA' },
  { code: 'NIP', name: 'Name in Progress', color: '#c2478f', region: 'EMEA' },
  { code: 'LARP', name: 'Larpiatán', color: '#6f8fe0', region: 'EMEA' },
  { code: 'XTC', name: 'Xually Terribly Cursed', color: '#f0913a', region: 'EMEA' },
  { code: 'SOG', name: 'The SOG', color: '#b8814a', region: 'EMEA' },
  { code: 'NOOT', name: 'Penguin Patrol', color: '#3fb6a8', region: 'EMEA' },
  { code: 'NATS', name: 'Never Available To Scrim', color: '#ef8f8f', region: 'EMEA' }
];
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
})();
var PCMT_TEAM_NAMES = {};
PCMT_TEAM_LIST.forEach(function (t) { PCMT_TEAMS[t.code] = t.color; PCMT_TEAM_NAMES[t.code] = t.name; });
var PCMT_LOGOS = {
  T1: 'assets/ce2bf22e2df8751703c00f132b854650.png',
  NAVI: 'assets/f6b846609af48437299bc42d13d5dad0.png',
  TL: 'assets/18b0eb4cbe217fc77dda8f01e3ff4c16.png',
  RRQ: 'assets/2c8df8598d3c163942e4d347ee4d7e8e.png',
  SSG: 'assets/1e20352a30572a577222d14b6a2389ce.png',
  FSG: 'assets/ad1fa170a11534a10c9a953f0a092175.png',
  IHOP: 'assets/209d81a7df0d79fc71d99063600358ef.png',
  C9: 'assets/46ec4a1f510710db9670e64c202b0cee.png',
  TS: 'assets/beb0681ed7f4d195bc88376b306a1d3b.png',
  '100T': 'assets/2afecaefb84157c171a79e0bae8932b5.png',
  BAKA: 'assets/09e5595acee6eb70652c84027ef2e6d6.png',
  DFM: 'assets/a59455af931db22aaf5f61e2da9f3686.png',
  EPY: 'assets/2b237feaf70d67ef58a84efbab9a3e51.png',
  SRB: 'assets/24ce287349ef3d8ae3c603e22142a375.png',
  SPG: 'assets/fb1551434b59a200d90d2e9ed6a51e8b.png',
  FaZe: 'assets/9da6e0491a922186cad6bc5daf699626.png',
  ATLC: 'assets/086abe908c829ddcb51bee4b1db16b83.png',
  SEAL: 'assets/7f2055fcc7e78ae7d1510fe56608fd83.png',
  HOT: 'assets/e078dfeeea5c9d916197f71d8b7ea80a.jpg',
  NIP: 'assets/f953d56be563808b39dbb961891fae8e.png',
  LARP: 'assets/f06cf372e21c32dbf3754b8bd506e0b5.jpg',
  XTC: 'assets/570eadcaf88a4d369017946bff2b0356.png',
  SOG: 'assets/85e0857300495ee3133b6acf79e286c0.png',
  NOOT: 'assets/195da1efa2549707b6737764479c066c.png',
  NATS: 'assets/8ff9c895c338d07216b1110d3b73fd8e.png',
  // NA Season 4: the uniform team logos (Nov 16 2026). More can come from the backend's Teams tab.
  XLG: 'assets/91f981c237673a78c8eec4eb03b085c6.png',
  DEI: 'assets/7fe66dc5467f5b6217a0e10b4dc8a7b9.png',
  NBR: 'assets/27edb7501cd650e12be44be54b9d85b6.png',
  CR: 'assets/67018bbb36052ad295b759d99349ee25.png',
  TANK: 'assets/5f8ffbf391e6c3cb9c62a3f196ea8a0e.png',
  BLG: 'assets/0ec86b0372796e07d3e1d908b74087b2.png',
  EDM: 'assets/40ffd4b28537a0b9f85ea3ddc1b8648b.png',
  WBG: 'assets/922748265b1b5fd89b83855c910a508e.png',
  PRX: 'assets/79c87ed722ef3486b05a0ad9d25968fa.png'
};
(window.PCMT_DECK_TEAMS || []).forEach(function (d) { if (d.logo) PCMT_LOGOS[d.code] = d.logo; });  // logos from the backend's Teams tab
// Region logos (NA orange shield, EMEA lime X) and their two PCMT decks.
var PCMT_SMALL_LOGOS = { HOT: 1, LARP: 1 }; // photo logos: shown smaller so they sit inside the ring
var PCMT_REGION_LOGOS = { NA: 'assets/c265e976f8968e60e4a2bdd32542b499.png', EMEA: 'assets/3c7e7374dceead68d5c58818d0bcfe8a.png' };
var PCMT_REGION_DECKS = {
  NA: { color: '#ff6a1f', edge: '#5a2a10', logo: PCMT_REGION_LOGOS.NA },
  EMEA: { color: '#d5ff1d', edge: '#4a5a10', logo: PCMT_REGION_LOGOS.EMEA }
};

function pcmtRgba(hex, a) {
  var h = hex.replace('#', '');
  return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')';
}
// Card backs that are one whole picture (Dec 28 2026): no ring, logo, frame or lattice, just the picture. Free for everyone.
// Same table in the Customization board.
var PCMT_PHOTO_DECKS = {
  SWISS4: { name: 'Welcome to Swiss Stage', color: '#17b9ad', bg: 'url(assets/93f108b49c4262b139c75dbc8c1deb5a.jpg) center / cover no-repeat, #10181a' }
};
// Card-back backgrounds for the special decks (applied inline so they always win over the default lattice).
var PCMT_DECK_BG = {
  "COTTON": "linear-gradient(90deg,transparent 0 33%,#61cefa 33% 40%,#f5a9b8 40% 47%,#f8f8f8 47% 53%,#f5a9b8 53% 60%,#61cefa 60% 67%,transparent 67% 100%),radial-gradient(circle at 50% 50%,#1d4049 0%,#0f262b 100%)",
  "GALACTIC": "linear-gradient(90deg,transparent 0 58.5%,rgba(255,255,255,.07) 58.5% 62%,transparent 62% 100%),linear-gradient(90deg,transparent 0 33%,#fcef42 33% 41.5%,#fdfeff 41.5% 50%,#9240e6 50% 58.5%,#050506 58.5% 67%,transparent 67% 100%),radial-gradient(circle at 50% 50%,#173039 0%,#0b1d24 100%)",
  "MINT": "linear-gradient(90deg,transparent 0 33%,#3f217d 33.00% 37.86%,#5253d5 37.86% 42.71%,#7db1e5 42.71% 47.57%,#ffffff 47.57% 52.43%,#8be4b7 52.43% 57.29%,#12c9a4 57.29% 62.14%,#038366 62.14% 67.00%,transparent 67% 100%),radial-gradient(circle at 50% 50%,#1d3a42 0%,#0f242b 100%)",
  "PRIMARY": "linear-gradient(90deg,transparent 0 33%,#ff1b8d 33% 44.33%,#ffd900 44.33% 55.67%,#1bb3ff 55.67% 67%,transparent 67% 100%),radial-gradient(circle at 50% 50%,#173039 0%,#0b1d24 100%)",
  "RAINBOW": "linear-gradient(90deg,transparent 0 33%,#740b87 33.00% 38.67%,#044bff 38.67% 44.33%,#007d33 44.33% 50.00%,#ffef00 50.00% 55.67%,#ff9800 55.67% 61.33%,#e70200 61.33% 67.00%,transparent 67% 100%),radial-gradient(circle at 50% 50%,#173039 0%,#0b1d24 100%)",
  "SHERBET": "linear-gradient(90deg,transparent 0 33%,#d43200 33.00% 39.80%,#ffac63 39.80% 46.60%,#fff4ec 46.60% 53.40%,#d56ba9 53.40% 60.20%,#a71567 60.20% 67.00%,transparent 67% 100%),radial-gradient(circle at 50% 50%,#173039 0%,#0b1d24 100%)",
  "SUNSET": "linear-gradient(90deg,transparent 0 33%,#da137b 33% 46.6%,#9b5ba6 46.6% 53.4%,#1045c2 53.4% 67%,transparent 67% 100%),radial-gradient(circle at 50% 50%,#173039 0%,#0b1d24 100%)",
  "TWILIGHT": "linear-gradient(90deg,transparent 0 33%,rgba(255,255,255,.07) 33% 36.5%,transparent 36.5% 100%),linear-gradient(90deg,transparent 0 33%,#050506 33% 41.5%,#abacac 41.5% 50%,#ffffff 50% 58.5%,#7a0a7c 58.5% 67%,transparent 67% 100%),radial-gradient(circle at 50% 50%,#173039 0%,#0b1d24 100%)",
  "TROPHY": "linear-gradient(115deg,transparent 25%,rgba(255,246,214,.13) 42%,transparent 58%),radial-gradient(circle at 50% 50%,#172124 0 26%,rgba(11,16,17,0) 52%),repeating-linear-gradient(45deg,rgba(247,220,132,.32) 0 1px,transparent 1px 11px),repeating-linear-gradient(-45deg,rgba(247,220,132,.32) 0 1px,transparent 1px 11px),radial-gradient(circle at 50% 50%,#1a1d17 0%,#0a0b08 100%)"
  };
// The NA Season 3 FNC team deck (cow paulo FaN Club) shares its code with NA Season 4's FNC: the card back keeps the
// Season 3 colour and logo (Nov 17 2026, when the Season 3 team decks came back).
var PCMT_S3_DECK_LOOK = { FNC: { color: '#ff8a1f', logo: 'assets/8a102a19e71060bb2dacb6d6b5263457.png' } };
// NA Season 4 team decks (update): S4-<team> card backs from Customization.
var PCMT_S4_DECK_LOOK = {
  'S4-FNC': { label: 'FNC', color: '#fd5800', logo: '' },
  'S4-WBG': { label: 'WBG', color: '#e01b1b', logo: 'assets/922748265b1b5fd89b83855c910a508e.png' },
  'S4-GENG': { label: 'GENG', color: '#c9a43a', logo: '' },
  'S4-LOUD': { label: 'LOUD', color: '#2fe02f', logo: '' },
  'S4-EDM': { label: 'EDM', color: '#ff6eb4', logo: 'assets/40ffd4b28537a0b9f85ea3ddc1b8648b.png' },
  'S4-CR': { label: 'CR', color: '#8f0000', logo: 'assets/67018bbb36052ad295b759d99349ee25.png' },
  'S4-EDG': { label: 'EDG', color: '#e8e8e8', logo: '' },
  'S4-DEI': { label: 'DEI', color: '#8a9c3a', logo: 'assets/7fe66dc5467f5b6217a0e10b4dc8a7b9.png' },
  'S4-PRX': { label: 'PRX', color: '#f39ab8', logo: 'assets/79c87ed722ef3486b05a0ad9d25968fa.png' },
  'S4-NBR': { label: 'NBR', color: '#f51e0f', logo: 'assets/27edb7501cd650e12be44be54b9d85b6.png' },
  'S4-DRX': { label: 'DRX', color: '#4a5cff', logo: '' },
  'S4-SRG': { label: 'SRG', color: '#ffd966', logo: '' },
  'S4-BLG': { label: 'BLG', color: '#33cff3', logo: 'assets/0ec86b0372796e07d3e1d908b74087b2.png' },
  'S4-TANK': { label: 'TANK', color: '#d80000', logo: 'assets/5f8ffbf391e6c3cb9c62a3f196ea8a0e.png' },
  'S4-XLG': { label: 'XLG', color: '#006394', logo: 'assets/91f981c237673a78c8eec4eb03b085c6.png' },
  'S4-NRG': { label: 'NRG', color: '#f63d0a', logo: '' }
};
// Team card backs from PCMT.gg (Nov 22 2026): season-teams.js (tools/pcmt-teams.js in the PCMT.gg sync) gives NA Season 4's
// decks PCMT.gg's logos and adds every later season's team decks (S<season>-<team> for NA, S<season>E-<team> for EMEA).
// Same as PCMT_AUTO_SEASONS in the Customization board.
(function pcmtAutoLooks() {
  var seasons = (typeof window !== 'undefined' && window.PCMT_SEASON_TEAMS) || [];
  seasons.forEach(function (s) {
    (s.teams || []).forEach(function (t) {
      var l = PCMT_S4_DECK_LOOK[t.code];
      if (l) { if (t.logo) l.logo = t.logo; }
      else PCMT_S4_DECK_LOOK[t.code] = { label: t.label, color: t.color, logo: t.logo || '' };
    });
  });
})();
// The team a deck belongs to, for the AUTHENTIC stamp: a team deck's code is the team's code, except the Season 4
// (and later) team decks from Customization, which are S4-<team> (Nov 28 2026: those never got the stamp before).
function pcmtDeckTeam(code) {
  if (!code) return null;
  var l = PCMT_S4_DECK_LOOK[code];
  return l ? (l.label || String(code).replace(/^S[0-9]+-/, '')) : code;
}
function pcmtDeckTheme(code) {
  var photo = PCMT_PHOTO_DECKS[code];
  if (photo) return { color: photo.color, edge: pcmtRgba(photo.color, 0.45), ringClass: 'pcmt-ring-photo', bgClass: '', frame: 'transparent', frameSoft: 'transparent', glow: 'transparent', lattice: 'transparent',
    bg: photo.bg, plainBg: photo.bg, code: code, noLogo: false, logo: 'assets/3bf9d529cabff94109b561693539029f.png', imgSize: '100%', imgRadius: '50%' };
  var team = !!(code && (PCMT_TEAMS[code] || PCMT_S3_DECK_LOOK[code] || PCMT_S4_DECK_LOOK[code])), s3 = PCMT_S3_DECK_LOOK[code] || PCMT_S4_DECK_LOOK[code] || null;
  var blue = code === 'BLUE';
  var retro = code === 'RETRO';
  var cotton = code === 'COTTON';
  var galactic = code === 'GALACTIC';
  var mint = code === 'MINT';
  var primary = code === 'PRIMARY';
  var rainbow = code === 'RAINBOW';
  var trophy = code === 'TROPHY';
  var sherbet = code === 'SHERBET';
  var sunset = code === 'SUNSET';
  var twilight = code === 'TWILIGHT';
  var regionDeck = PCMT_REGION_DECKS[code] || null, classic = code === 'CLASSIC';   // PCMT Classic: the trophy logo in the ring (Dec 28 2026)
  var color = s3 ? s3.color : team ? PCMT_TEAMS[code] : (blue ? '#a5dcdd' : retro ? '#9869d7' : cotton ? '#f5a9b8' : galactic ? '#b37ff2' : mint ? '#8be4b7' : primary ? '#ffd900' : rainbow ? '#ff9800' : sherbet ? '#ffac63' : sunset ? '#ef5aa7' : twilight ? '#c47fc6' : trophy ? '#f7dc84' : classic ? '#8ecac3' : regionDeck ? regionDeck.color : '#d4af37');
  return {
    color: color,
    edge: team ? pcmtRgba(color, 0.35) : (blue ? '#1f3a3b' : retro ? '#2e2240' : cotton ? '#5bcefa' : galactic ? '#fcef42' : mint ? '#5253d5' : primary ? '#1bb3ff' : rainbow ? '#740b87' : sherbet ? '#a71567' : sunset ? '#1045c2' : twilight ? '#abacac' : trophy ? '#5a4a1e' : classic ? '#24474a' : regionDeck ? regionDeck.edge : '#3a3220'),
    ringClass: trophy ? 'pcmt-ring-trophy' : '',
    bgClass: cotton ? 'pcmt-bg-cotton' : galactic ? 'pcmt-bg-galactic' : mint ? 'pcmt-bg-mint' : primary ? 'pcmt-bg-primary' : rainbow ? 'pcmt-bg-rainbow' : sherbet ? 'pcmt-bg-sherbet' : sunset ? 'pcmt-bg-sunset' : twilight ? 'pcmt-bg-twilight' : trophy ? 'pcmt-bg-trophy' : '',
    frame: pcmtRgba(color, team ? 0.8 : 0.75),
    frameSoft: pcmtRgba(color, team ? 0.4 : 0.35),
    glow: pcmtRgba(color, team ? 0.3 : 0.25),
    bg: PCMT_DECK_BG[code] || 'radial-gradient(circle at 50% 50%, #172124 0 28%, rgba(11,16,17,0) 50%), repeating-linear-gradient(45deg, ' + pcmtRgba(color, team ? 0.24 : 0.22) + ' 0 1px, transparent 1px 11px), repeating-linear-gradient(-45deg, ' + pcmtRgba(color, team ? 0.24 : 0.22) + ' 0 1px, transparent 1px 11px), radial-gradient(circle at 50% 50%, #12191a 0%, #080b0c 100%)',
    lattice: pcmtRgba(color, team ? 0.24 : 0.22),
    plainBg: PCMT_DECK_BG[code] || 'radial-gradient(circle at 50% 50%, #12191a 0%, #080b0c 100%)',
    code: s3 && s3.label ? s3.label : code, noLogo: team && !(s3 ? s3.logo : PCMT_LOGOS[code]),
    logo: s3 ? s3.logo : team ? (PCMT_LOGOS[code] || '') : trophy ? 'assets/a8390c53c5aa10a347b6af0841aa6835.png' : (retro ? 'assets/87cba7684f074c59095952d5b1038f45.png' : classic ? 'assets/1303a04517aacc1685aec6a7134a4145.png' : regionDeck ? regionDeck.logo : 'assets/3bf9d529cabff94109b561693539029f.png'),
    imgSize: team ? ((s3 ? s3.logo : PCMT_LOGOS[code]) ? (PCMT_SMALL_LOGOS[code] ? '54%' : '70%') : '0') : code === 'EMEA' ? '66%' : '100%',
    imgRadius: (team || trophy || regionDeck) ? '0' : '50%'
  };
}
  var st = document.createElement('style'); st.textContent = ".pcmt-ring-photo{border-color:transparent !important;background:transparent !important;box-shadow:none !important}\n.pcmt-ring-photo>img{display:none !important}\n.pcmt-ring-trophy{position:relative;isolation:isolate;overflow:visible !important;padding:0 !important;background:radial-gradient(circle at 50% 45%,#2a2614 0%,#0a0b08 70%) !important}\n.pcmt-ring-trophy img{position:absolute;inset:0;z-index:2;width:100% !important;height:100% !important;transform:rotate(14deg) scale(1.3);border-radius:0 !important;object-fit:contain !important;filter:drop-shadow(0 6px 10px rgba(0,0,0,.65)) drop-shadow(0 0 14px rgba(247,220,132,.35))}";
  (document.head || document.documentElement).appendChild(st);
  window.PCMT_DECK_LOOKS = { theme: pcmtDeckTheme, teams: PCMT_TEAMS, s4: PCMT_S4_DECK_LOOK };
})();
