// Murmur flock: a murmuration drawn as a thin, twisting 3D sheet of birds.
// Real murmurations look dense where the sheet is seen edge-on; this does the same:
// each bird lives at a fixed spot (u, v) on a sheet that folds, twists and travels a slow loop.
// Every motion term is periodic in one loop, so time t in [0, 1) loops perfectly.
// Colour comes from heading: birds flying toward the "light" catch the accent, like iridescent plumage within the active accent family.

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createFlock(canvas, opts = {}) {
  const o = Object.assign({
    count: 3200, seed: 7, center: [0.64, 0.48], size: 0.42, period: 36, // seconds per loop
    colors: null, dprCap: 2, lineWidth: 1.2, trail: 5, light: -0.5, alpha: 1, hud: null, travel: [0.07, 0.05]
  }, opts);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(o.seed);
  const n = o.count;
  const U = new Float32Array(n), V = new Float32Array(n), Wd = new Float32Array(n), K = new Uint8Array(n), F = new Float32Array(n), D = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    // soft-edged elliptical cloud on the sheet
    let u, v; do { u = rand() * 2 - 1; v = rand() * 2 - 1; } while (u * u + v * v > 1 || rand() > 1.15 - (u * u + v * v));
    U[i] = u; V[i] = v; Wd[i] = (rand() * 2 - 1); K[i] = 1 + ((rand() * 3) | 0); F[i] = rand() * 6.2832; D[i] = rand();
  }
  const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), PX = new Float32Array(n), PY = new Float32Array(n);
  let W = 0, H = 0, dpr = 1, colors = o.colors || readColors();
  let phase = 0, hasPrev = false, frames = 0;

  function readColors() {
    const cs = getComputedStyle(document.documentElement), g = (k, d) => cs.getPropertyValue(k).trim() || d;
    return { mist: g('--mist', '#E6EBF3'), dim: g('--dim', '#93A0B6'), slate: g('--slate', '#4A5870'),
             accent: g('--accent', '#C9F25A'), accent2: g('--accent-2', '#7EE87A') };
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width || canvas.width); H = Math.max(1, r.height || canvas.height);
    dpr = Math.min(o.dprCap, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    hasPrev = false;
  }
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  function place(t, ox, oy, oz) {
    const p = TAU * t; // one loop
    const R = Math.min(W, H) * o.size * (W > H ? 1 : 1.15);
    const cx = W * (o.center[0] + o.travel[0] * sin(p)), cy = H * (o.center[1] + o.travel[1] * sin(2 * p));
    const by = 0.85 * sin(p) + 0.35 * sin(2 * p + 1), bx = 0.38 + 0.22 * sin(3 * p + 0.6); // global turn and tilt
    const cby = cos(by), sby = sin(by), cbx = cos(bx), sbx = sin(bx);
    for (let i = 0; i < n; i++) {
      const u = U[i], v = V[i], ji = 0.018 * sin(K[i] * p * 3 + F[i]);
      let x = u * 1.35 + 0.16 * sin(v * 2.4 + p) + ji;
      let y = v * 0.62 + 0.2 * sin(u * 2.1 + 2 * p) + 0.012 * Wd[i];
      let z = 0.5 * sin(u * 1.9 - p) * cos(v * 1.5 + 2 * p) + 0.05 * Wd[i] + ji;
      // twist the sheet along its length: edge-on bands become dense ribbons
      const a = 1.3 * sin(p + u * 1.7) + 0.6 * sin(2 * p - v);
      const ca = cos(a), sa = sin(a), y2 = y * ca - z * sa, z2 = y * sa + z * ca; y = y2; z = z2;
      // global rotation (yaw, then pitch)
      const x3 = x * cby + z * sby, z3 = -x * sby + z * cby;
      const y4 = y * cbx - z3 * sbx, z4 = y * sbx + z3 * cbx;
      const s = 3.4 / (3.4 - z4);
      ox[i] = cx + x3 * s * R; oy[i] = cy + y4 * s * R; oz[i] = z4;
    }
  }
  const paths = [];
  function render(t) {
    phase = ((t % 1) + 1) % 1;
    if (!hasPrev) { place(phase - 1 / (60 * o.period), PX, PY, Z); hasPrev = true; }
    else { PX.set(X); PY.set(Y); }
    place(phase, X, Y, Z);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const lx = cos(o.light), ly = sin(o.light), L = o.trail;
    for (let b = 0; b < 6; b++) paths[b] = new Path2D();
    for (let i = 0; i < n; i++) {
      let dx = X[i] - PX[i], dy = Y[i] - PY[i];
      const m = Math.hypot(dx, dy) || 1e-6; const len = Math.min(L * 2.2, Math.max(2.2, m * L));
      dx /= m; dy /= m;
      const sheen = dx * lx + dy * ly, z = Z[i];
      let b;
      if (sheen > 0.93 && D[i] > 0.2) b = 4; else if (sheen < -0.93 && D[i] > 0.5) b = 5;
      else b = z > 0.15 ? 0 : z > -0.25 ? 1 : 2;
      paths[b].moveTo(X[i] - dx * len, Y[i] - dy * len); paths[b].lineTo(X[i], Y[i]);
    }
    const st = [[colors.mist, 0.92], [colors.mist, 0.55], [colors.slate, 0.95], null, [colors.accent, 1], [colors.accent2, 0.9]];
    ctx.lineCap = 'round';
    const lw = o.lineWidth * Math.max(0.85, Math.min(W, H) / 900 + 0.4);
    for (const b of [2, 1, 0, 5, 4]) { ctx.globalAlpha = st[b][1] * o.alpha; ctx.strokeStyle = st[b][0]; ctx.lineWidth = b === 2 ? lw * 0.8 : lw; ctx.stroke(paths[b]); }
    ctx.globalAlpha = 1; frames++;
    if (o.hud) o.hud(frames, phase);
  }
  let raf = 0, running = false, last = 0, t = o.t0 ?? 0.08;
  function frame(ts) {
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
    t += dt / o.period; render(t); raf = requestAnimationFrame(frame);
  }
  resize();
  return {
    start() { if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    get running() { return running; },
    resize() { resize(); render(t); },
    render(tt) { t = tt; render(tt); },
    setColors(c) { colors = c || readColors(); if (!running) render(t); },
    get t() { return t; }
  };
}
