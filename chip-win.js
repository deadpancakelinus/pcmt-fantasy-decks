/* ChipWin: one stack of betting chips dropping into place. No dependencies, transparent canvas.
   const fx = ChipWin(canvas, {color:['#e5383b','#fff'], mark:'', logos:[img, img]});
     mark: 1-2 letters instead of the diamond; logos: loaded images for the centres of the chips, taking turns
   fx.play({chips:7, sound:false, onDone:()=>{}});
   Optional: onTick(p) runs 0..1 as the stack builds, onPaid() fires when the last chip lands.
   Used by the Bets payout window on the Pick'ems page. */
function ChipWin(canvas, opt = {}) {
  const ctx = canvas.getContext('2d'), TAU = Math.PI * 2, TILT = .5, CT = Math.cos(TILT), ST = Math.sin(TILT);
    const SEG = 40, clamp = x => Math.max(0, Math.min(1, x));
  let W = 0, H = 0, R = 30, chips = [], paidAt = 0, end = 0, raf = 0, start = 0, cfg = {}, landed = 0, paid = false, audio;

  const sprite = ([base, spot], logo) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 256; g.translate(128, 128);
    const disc = (r, f) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = f; g.fill(); };
    disc(127, base);
    g.fillStyle = spot;
    for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(0, 0, 127, i*TAU/8 - .17, i*TAU/8 + .17); g.arc(0, 0, 94, i*TAU/8 + .17, i*TAU/8 - .17, true); g.fill(); }
    disc(88, '#0003'); disc(84, spot); disc(77, base);
    g.fillStyle = spot;
    if (logo) {   // a team logo in the centre, kept to its own shape inside the inner ring
      disc(77, spot);
      const w = logo.naturalWidth || logo.width || 1, h = logo.naturalHeight || logo.height || 1, k = 150 / Math.max(w, h);
      g.save(); g.beginPath(); g.arc(0, 0, 77, 0, TAU); g.clip();
      try { g.drawImage(logo, -w*k/2, -h*k/2, w*k, h*k); } catch (e) {}
      g.restore();
    }
    else if (opt.mark) { g.font = '800 84px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(opt.mark, 0, 6); }
    else { g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(12, -16, 38, 0); g.quadraticCurveTo(12, 16, 0, 50); g.quadraticCurveTo(-12, 16, -38, 0); g.quadraticCurveTo(-12, -16, 0, -50); g.fill(); }
    g.strokeStyle = '#ffffff66'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 124, 0, TAU); g.stroke();
    return c;
  };
  const shade = (hex, k) => { const n = parseInt(hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1), 16);
    return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(Math.min(255, v*k))).join() + ')'; };
  const color = opt.color || ['#e5383b','#fff'];
  const logos = (opt.logos || []).filter(Boolean);
  const skins = logos.length ? logos.map(l => ({face: sprite(color, l), c: color})) : [{face: sprite(color), c: color}];

  // Local vector -> spin about the chip's axis, tip by a about a horizontal axis at angle f, then camera tilt.
  const turn = (x, y, z, s, a, f) => {
    let cs = Math.cos(s), sn = Math.sin(s); [x, z] = [x*cs - z*sn, x*sn + z*cs];
    const kx = Math.cos(f), kz = Math.sin(f), ca = Math.cos(a), sa = Math.sin(a), d = (kx*x + kz*z)*(1 - ca);
    const X = x*ca - kz*y*sa + kx*d, Y = y*ca + (kz*x - kx*z)*sa, Z = z*ca + kx*y*sa + kz*d;
    return [X, Y*CT - Z*ST, Y*ST + Z*CT];
  };
  function chip(x, y, r, skin, s, a, f, alpha = 1, face = true) {
    const u = turn(1,0,0,s,a,f), v = turn(0,0,1,s,a,f), n = turn(0,1,0,s,a,f), t = r*.13, up = n[2] >= 0 ? 1 : -1;
    ctx.globalAlpha = alpha;
    const nx = n[0]*t, ny = -n[1]*t, P = [];
    for (let i = 0; i <= SEG; i++) { const q = i/SEG*TAU, c = Math.cos(q), d = Math.sin(q); P.push([c*u[0]+d*v[0], c*u[1]+d*v[1], c*u[2]+d*v[2]]); }
    for (let i = 0; i < SEG; i++) {
      const p = P[i], q = P[i+1]; if (p[2] + q[2] <= -.06) continue;
      const pos = ((i + .5)/SEG*8 + .5) % 1, hit = Math.abs(pos - .5) < .23;
      ctx.fillStyle = shade(skin.c[hit ? 1 : 0], .5 + .42*clamp(.5 - p[0]*.6 + p[1]*.3));
      ctx.beginPath();
      ctx.moveTo(x+p[0]*r+nx, y-p[1]*r+ny); ctx.lineTo(x+q[0]*r+nx, y-q[1]*r+ny);
      ctx.lineTo(x+q[0]*r-nx, y-q[1]*r-ny); ctx.lineTo(x+p[0]*r-nx, y-p[1]*r-ny); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = .6; ctx.stroke(); // hides hairline seams
    }
    if (!face) { // covered chips need only a plain top
      ctx.fillStyle = shade(skin.c[0], .45); ctx.beginPath(); ctx.ellipse(x, y+ny, r, r*ST, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; return;
    }
    ctx.save(); ctx.translate(x + nx*up, y + ny*up); ctx.transform(u[0]*r, -u[1]*r, v[0]*r, -v[1]*r, 0, 0);
    ctx.drawImage(skin.face, -1, -1, 2, 2);
    const lit = n[0]*up*-.35 + n[1]*up*.75 + n[2]*up*.56;
    ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU);
    ctx.fillStyle = lit > .8 ? `rgba(255,255,255,${(lit-.8)*1.1})` : `rgba(0,0,0,${clamp(.8-lit)*.4})`; ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  function size() {
    const b = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(b*d) || canvas.height !== Math.round(h*d)) { canvas.width = Math.round(b*d); canvas.height = Math.round(h*d); }
    ctx.setTransform(d, 0, 0, d, 0, 0); W = b; H = h; R = Math.min(W/5.2, H/7.2, 72);
  }
  function build(n) {
    const gap = n > 9 ? .13 : .16;
    chips = Array.from({length: n}, (_, i) => ({lvl: i, land: .6 + i*gap, s: Math.random()*TAU, f: Math.random()*TAU,
      jx: (Math.random() - .5)*.1, tip: (Math.random() < .5 ? -1 : 1)*(.5 + Math.random()*.4), skin: skins[i % skins.length]}));
    paidAt = chips[n - 1].land; end = paidAt + .5;
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const base = H*(opt.table || .86), fall = .42, sh = clamp((t - .6)/.2 + 1);
    ctx.fillStyle = '#00201f'; ctx.globalAlpha = .34*sh; ctx.beginPath(); ctx.ellipse(W/2 + R*.14, base + R*.16, R*1.12, R*.58, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    for (const c of chips) {
      const k = (t - c.land + fall)/fall; if (k <= 0) continue;
      const x = W/2 + c.jx*R, y = base - (c.lvl + .5)*R*.26*CT;
      if (k < 1) { chip(x, y - (1 - k*k)*(y - R*1.15), R, c.skin, c.s + (1 - k)*2, c.tip*(1 - k), c.f, clamp(k*3.5)); continue; }
      const o = t - c.land, b = o < .4 ? Math.exp(-o*11) : 0, next = chips[c.lvl + 1];
      chip(x, y - Math.abs(Math.sin(o*22))*b*R*.2, R, c.skin, c.s, Math.sin(o*30)*b*.14, c.f, 1, !(next && t >= next.land + .05));
    }
  }
  function click(pitch, vol) {
    if (!cfg.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
      const t = audio.currentTime;
      for (const [m, v, d] of [[1, 1, .05], [1.51, .6, .035], [2.43, .4, .025]]) {
        const o = audio.createOscillator(), g = audio.createGain(); o.type = 'triangle'; o.frequency.value = pitch*m;
        g.gain.setValueAtTime(vol*v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
      }
    } catch (e) {}
  }
  function step(t) {
    const n = chips.filter(c => c.land <= t).length;
    if (n > landed) { landed = n; click(1900 + Math.random()*700 + n*12, .09); }
    if (!paid) cfg.onTick && cfg.onTick(clamp((t - .5)/(paidAt - .5)));
    if (!paid && t >= paidAt) { paid = true; cfg.onPaid && cfg.onPaid(); }
    draw(t);
  }
  function loop(now) {
    const t = (now - start)/1000; step(Math.min(t, end));
    if (t < end) raf = requestAnimationFrame(loop); else { raf = 0; cfg.onDone && cfg.onDone(); }
  }
  const api = {
    play(o = {}) {
      cancelAnimationFrame(raf); cfg = o; landed = 0; paid = false; size(); build(o.chips || 7);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cfg = {...o, sound: false}; start = -1e9; loop(0); return; }
      start = performance.now(); raf = requestAnimationFrame(loop);
    },
    seek(t) { cancelAnimationFrame(raf); raf = 0; step(Math.min(t, end)); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    get duration() { return end; }
  };
  new ResizeObserver(() => { if (chips.length && canvas.clientWidth) { size(); if (!raf) draw(end); } }).observe(canvas);
  return api;
}
