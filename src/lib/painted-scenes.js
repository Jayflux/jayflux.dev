/*
 * Painted Tokyo scenes: procedural Canvas 2D animation in the manner of
 * withsummon.com. Static layers are painted once per theme and cached; only
 * moving things are drawn per frame, quantised to 24 fps with held grain.
 *
 * Plain JS on purpose (allowJs): dense drawing code, no public types beyond
 * mountPaintedScene / setPaintedTheme, which painted-scenes.d.ts declares.
 */

const TAU = Math.PI * 2, FPS = 24;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = t => { t = clamp(t); return t * t * (3 - 2 * t); };
function rng(seed) { let s = (seed * 2654435761 >>> 0) ^ 0x9e3779b9; if (!s) s = 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const gauss = r => (r() + r() + r() + r() - 2) * 0.87;
function vnoise(seed) { const r = rng(seed), p = new Float32Array(512); for (let i = 0; i < 512; i++) p[i] = r();
  return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(p[i & 511], p[(i + 1) & 511], u); }; }
function fbm(n, x, o = 4) { let a = 0, amp = .5, f = 1, nm = 0; for (let i = 0; i < o; i++) { a += amp * n(x * f + i * 31.7); nm += amp; amp *= .5; f *= 2.03; } return a / nm; }
function hex(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function rgba(h, a = 1) { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; }
function mixc(h1, h2, t, a = 1) { const A = hex(h1), B = hex(h2); return `rgba(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))},${a})`; }

function pathPoly(c, p) { c.beginPath(); c.moveTo(p[0].x, p[0].y); for (let i = 1; i < p.length; i++) c.lineTo(p[i].x, p[i].y); c.closePath(); }
function deform(pts, r, depth, amt) { let p = pts;
  for (let d = 0; d < depth; d++) { const o = [];
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; o.push(a); const v = Math.min(a.v, b.v);
      if (v <= 0) { o.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: 0 }); continue; }
      const len = Math.hypot(b.x - a.x, b.y - a.y), m = gauss(r) * len * amt * v, ang = r() * TAU;
      o.push({ x: (a.x + b.x) / 2 + Math.cos(ang) * m, y: (a.y + b.y) / 2 + Math.sin(ang) * m, v }); }
    p = o; }
  return p; }
/* Watercolour wash: a solid deformed base plus many low-alpha deformed copies -> soft bleeding edges. */
function wash(c, pts, fill, o = {}) { const r = o.r || rng(o.seed || 1); const base = deform(pts, r, o.depth ?? 3, o.amt ?? .3);
  c.save(); c.fillStyle = fill;
  if (o.solid) { c.globalAlpha = o.solid; pathPoly(c, base); c.fill(); }
  c.globalAlpha = o.alpha ?? .08; const L = o.layers ?? 10;
  for (let i = 0; i < L; i++) { pathPoly(c, deform(base, r, o.depth2 ?? 2, o.amt2 ?? .22)); c.fill(); }
  c.restore(); }
function circlePts(x, y, rx, ry, n = 18, v = 1) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; p.push({ x: x + Math.cos(a) * rx, y: y + Math.sin(a) * ry, v }); } return p; }
function rectPts(x, y, w, h, v = 1) { return [{ x, y, v }, { x: x + w, y, v }, { x: x + w, y: y + h, v }, { x, y: y + h, v }]; }
function ridgePts(n, x0, x1, base, amp, scale, bottom, step = 8, extra) { const p = [];
  for (let x = x0; x <= x1 + .1; x += step) p.push({ x, y: base - amp * fbm(n, x / scale, 5) - (extra ? extra(x) : 0), v: 1 });
  p.push({ x: x1, y: bottom, v: 0 }, { x: x0, y: bottom, v: 0 }); return p; }
function soft(c, x, y, rx, ry, col, a) { if (rx <= 0) return; c.save(); c.translate(x, y); c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
/* Specks: stippled dots that read as painted glow / sky texture. */
function specks(c, r, x, y, rx, ry, n, col, a, size = 1.2) { c.save(); c.fillStyle = col;
  for (let i = 0; i < n; i++) { const ang = r() * TAU, d = Math.sqrt(r()); c.globalAlpha = a * (1 - d * .7) * (.4 + r() * .6);
    c.fillRect(x + Math.cos(ang) * rx * d, y + Math.sin(ang) * ry * d, size * (.5 + r()), size * (.5 + r())); }
  c.restore(); }
/* Brush stroke: polyline with tapering width and slight wobble. */
function brush(c, pts, w0, w1, col, a = 1, r) { c.save(); c.fillStyle = col; c.globalAlpha = a;
  for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
    const wa = lerp(w0, w1, t0) / 2, wb = lerp(w0, w1, t1) / 2, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const j = r ? (r() - .5) * .6 : 0;
    c.beginPath(); c.moveTo(A.x + nx * wa, A.y + ny * wa); c.lineTo(B.x + nx * (wb + j), B.y + ny * (wb + j)); c.lineTo(B.x - nx * wb, B.y - ny * wb); c.lineTo(A.x - nx * wa, A.y - ny * wa); c.fill();
    c.beginPath(); c.arc(B.x, B.y, wb, 0, TAU); c.fill(); }
  c.restore(); }
function bez(p0, p1, p2, p3, t) { const u = 1 - t; return { x: u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x, y: u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y }; }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/* Grain texture: low-frequency paper blotches + fine tooth, as black/white specks at low alpha. */
let GRAIN_CV = null;
const grainCanvas = () => GRAIN_CV || (GRAIN_CV = (() => { const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const id = c.createImageData(S, S), d = id.data, r = rng(99), G = 8, L = []; for (let i = 0; i < G * G; i++) L.push(r());
  const lat = (x, y) => L[((y % G + G) % G) * G + ((x % G + G) % G)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * G, v = y / S * G, i = Math.floor(u), j = Math.floor(v), fu = sstep(u - i), fv = sstep(v - j);
    const b = lerp(lerp(lat(i, j), lat(i + 1, j), fu), lerp(lat(i, j + 1), lat(i + 1, j + 1), fu), fv) - .5, f = r() - .5, val = b * 1.1 + f * .75, k = (y * S + x) * 4;
    d[k] = d[k + 1] = d[k + 2] = val > 0 ? 255 : 0; d[k + 3] = Math.min(255, Math.abs(val) * 115); }
  c.putImageData(id, 0, 0); return cv; })());
function grainify(c, amt) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = amt;
  c.fillStyle = c.createPattern(grainCanvas(), 'repeat'); c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }

/* Shared motifs ---------------------------------------------------------- */
function makeStars(r, n, W, H) { return Array.from({ length: n }, () => ({ x: r() * W, y: Math.pow(r(), 1.4) * H, s: .5 + Math.pow(r(), 3) * 1.8, b: .25 + r() * .7, ph: r() * TAU, sp: .6 + r() * 2.2 })); }
function drawStars(c, stars, t, col = '#fff6e8') { c.save(); c.fillStyle = col;
  for (const s of stars) { const a = s.b * (.55 + .45 * Math.sin(t * s.sp + s.ph)); c.globalAlpha = a; c.fillRect(s.x, s.y, s.s, s.s);
    if (s.s > 1.7) { c.globalAlpha = a * .35; c.fillRect(s.x - s.s * 1.5, s.y + s.s / 2 - .4, s.s * 4, .8); c.fillRect(s.x + s.s / 2 - .4, s.y - s.s * 1.5, .8, s.s * 4); } }
  c.restore(); }
function drawShooting(c, t, W, H, seed) { const period = 11, k = Math.floor(t / period), ph = (t - k * period) / .9; if (ph > 1) return;
  const r = rng(seed + k * 17), x0 = W * (.35 + r() * .55), y0 = H * (.04 + r() * .2), len = 160 + r() * 120, dx = -.86, dy = .5;
  const hx = x0 + dx * len * ph * 1.4, hy = y0 + dy * len * ph * 1.4, a = Math.sin(ph * Math.PI);
  const g = c.createLinearGradient(hx, hy, hx - dx * len * .7, hy - dy * len * .7); g.addColorStop(0, `rgba(255,246,232,${.85 * a})`); g.addColorStop(1, 'rgba(255,246,232,0)');
  c.save(); c.strokeStyle = g; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - dx * len * .7, hy - dy * len * .7); c.stroke(); c.restore(); }
function makeBirds(r, n, W, H) { return Array.from({ length: n }, (_, i) => ({ ox: r() * 120, oy: r() * 40, ph: r() * TAU, s: 4 + r() * 3, sp: 7 + r() * 2 })); }
function drawBirds(c, birds, t, W, y0, col) { const period = 46, u = (t % period) / period, fx = lerp(-150, W + 150, u), fy = y0 + Math.sin(u * TAU) * 20;
  c.save(); c.strokeStyle = col; c.lineWidth = 1.3; c.lineCap = 'round';
  for (const b of birds) { const x = fx + b.ox, y = fy + b.oy + Math.sin(t * .7 + b.ph) * 3, f = Math.sin(t * b.sp + b.ph);
    c.beginPath(); c.moveTo(x - b.s, y - f * b.s * .6); c.quadraticCurveTo(x - b.s * .4, y - b.s * .2, x, y); c.quadraticCurveTo(x + b.s * .4, y - b.s * .2, x + b.s, y - f * b.s * .6); c.stroke(); }
  c.restore(); }
function makePetals(r, n, W, H) { return Array.from({ length: n }, () => ({ x: r() * W, y: r() * H, s: 4 + r() * 4.5, vx: 14 + r() * 20, vy: 16 + r() * 20, ph: r() * TAU, spin: .8 + r() * 1.6, rot: r() * TAU, a: .6 + r() * .35 })); }
function updatePetals(ps, dt, t, W, H) { for (const p of ps) { p.x += (p.vx + Math.sin(t * .9 + p.ph) * 14) * dt; p.y += (p.vy + Math.cos(t * 1.3 + p.ph) * 7) * dt; p.rot += p.spin * dt * .5;
  if (p.y > H + 20 || p.x > W + 20) { if (Math.random() < .55) { p.x = -15; p.y = Math.random() * H * .7; } else { p.x = Math.random() * W * .8; p.y = -15; } } } }
function drawPetal(c, p, t, col, shade) { const flip = Math.cos(t * p.spin * 1.6 + p.ph); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(.25 + .75 * Math.abs(flip), 1);
  c.globalAlpha = p.a; c.fillStyle = flip > 0 ? col : shade; const s = p.s; c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(-s * .25, -s * .7, -s * .1, -s * .55);
  c.bezierCurveTo(-s * .9, -s * .3, -s * .5, s * .8, 0, s); c.bezierCurveTo(s * .5, s * .8, s * .9, -s * .3, s * .1, -s * .55); c.quadraticCurveTo(s * .25, -s * .7, 0, -s); c.fill(); c.restore(); }

function drawTorii(c, x, by, w, h, col, ink) { c.save(); c.fillStyle = col;
  const pw = w * .085; c.beginPath(); c.moveTo(x - w * .36 - pw / 2, by); c.lineTo(x - w * .31 - pw / 2, by - h * .84); c.lineTo(x - w * .31 + pw / 2, by - h * .84); c.lineTo(x - w * .36 + pw / 2, by); c.fill();
  c.beginPath(); c.moveTo(x + w * .36 - pw / 2, by); c.lineTo(x + w * .31 - pw / 2, by - h * .84); c.lineTo(x + w * .31 + pw / 2, by - h * .84); c.lineTo(x + w * .36 + pw / 2, by); c.fill();
  c.fillRect(x - w * .46, by - h * .64, w * .92, h * .075);
  c.fillRect(x - w * .035, by - h * .84, w * .07, h * .2);
  c.beginPath(); c.moveTo(x - w * .62, by - h * .99); c.quadraticCurveTo(x, by - h * .86, x + w * .62, by - h * .99); c.lineTo(x + w * .57, by - h * .88); c.quadraticCurveTo(x, by - h * .78, x - w * .57, by - h * .88); c.closePath(); c.fill();
  c.fillStyle = ink; c.beginPath(); c.moveTo(x - w * .62, by - h * .99); c.quadraticCurveTo(x, by - h * .86, x + w * .62, by - h * .99); c.lineTo(x + w * .61, by - h * 1.03); c.quadraticCurveTo(x, by - h * .91, x - w * .61, by - h * 1.03); c.closePath(); c.fill();
  c.restore(); }

/* Tokyo-Tower-like lattice. Day: red/white bands. Night: warm landmark light. */
function drawTower(c, x, base, h, night, lw = 1.1) {
  const hw = y => { const u = (base - y) / h; return h * .2 * Math.pow(Math.max(0, 1 - u / .9), 2.1) + h * .008; };
  const lv = [0, .1, .2, .3, .4, .47, .56, .64, .72, .79, .86].map(u => base - u * h);
  const lattice = col => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw;
    c.beginPath(); for (let y = base; y >= base - h * .86; y -= 2) c.lineTo(x - hw(y), y); c.stroke();
    c.beginPath(); for (let y = base; y >= base - h * .86; y -= 2) c.lineTo(x + hw(y), y); c.stroke();
    c.beginPath(); for (let i = 0; i < lv.length - 1; i++) { const a = lv[i], b = lv[i + 1]; c.moveTo(x - hw(a), a); c.lineTo(x + hw(b), b); c.moveTo(x + hw(a), a); c.lineTo(x - hw(b), b); c.moveTo(x - hw(a), a); c.lineTo(x + hw(a), a); } c.stroke();
    c.beginPath(); c.moveTo(x - hw(base) * .45, base); c.quadraticCurveTo(x, base - h * .2, x + hw(base) * .45, base); c.stroke();
    const d1 = base - h * .47, d2 = base - h * .79; c.fillRect(x - hw(d1) - 4, d1 - h * .035, hw(d1) * 2 + 8, h * .035); c.fillRect(x - hw(d2) - 2, d2 - h * .02, hw(d2) * 2 + 4, h * .02);
    c.beginPath(); c.moveTo(x - 1.2, base - h * .86); c.lineTo(x, base - h); c.lineTo(x + 1.2, base - h * .86); c.fill(); };
  c.save();
  if (night) { c.shadowColor = 'rgba(255,140,60,.9)'; c.shadowBlur = 8; lattice('#ff9a52'); c.shadowBlur = 0; lattice('#ffc287'); }
  else { lattice('#d8432e'); for (let b = 1; b < 9; b += 2) { const y0 = base - h * (b + 1) / 9.5, y1 = base - h * b / 9.5; c.save(); c.beginPath(); c.rect(x - h, y0, h * 2, y1 - y0); c.clip(); lattice('#f6f0ea'); c.restore(); } }
  c.restore(); }

/* Mount Fuji top edge: exponential slopes, notched crater. */
function fujiPts(cx, top, pl, sL, sR, base, k, n) { const p = [], nm = s => 1 - Math.exp(-s / k);
  for (let d = sL; d >= 0; d -= 7) p.push({ x: cx - pl - d, y: top + (base - top) * nm(d) / nm(sL) + (n(d * .05) - .5) * 5 * (d / sL), v: 1 });
  p.push({ x: cx - pl * .35, y: top + 4, v: 1 }, { x: cx + pl * .1, y: top + 6, v: 1 }, { x: cx + pl * .5, y: top + 2, v: 1 });
  for (let d = 0; d <= sR; d += 7) p.push({ x: cx + pl + d, y: top + (base - top) * nm(d) / nm(sR) + (n(99 + d * .05) - .5) * 5 * (d / sR), v: 1 });
  return p; }
function paintFuji(c, o) { const { cx, top, pl, sL, sR, base, k, P, seed, snowDepth } = o; const r = rng(seed), n = vnoise(seed);
  const pts = fujiPts(cx, top, pl, sL, sR, base, k, n), poly = [...pts, { x: cx + pl + sR, y: base + 400, v: 0 }, { x: cx - pl - sL, y: base + 400, v: 0 }];
  const g = c.createLinearGradient(0, top, 0, base + 60); g.addColorStop(0, P.fuji0); g.addColorStop(1, P.fuji1);
  wash(c, poly, g, { r, solid: .97, layers: 6, alpha: .05, amt: .12 });
  c.save(); pathPoly(c, poly); c.clip();
  { const sg = c.createLinearGradient(cx - 30, 0, cx + pl + sR * .6, 0); sg.addColorStop(0, rgba(P.fujiShade, 0)); sg.addColorStop(.35, rgba(P.fujiShade, .35)); sg.addColorStop(1, rgba(P.fujiShade, .6)); c.fillStyle = sg; c.fillRect(cx - 30, top - 20, pl + sR + 80, base - top + 420); }
  const ys = top + snowDepth, cap = pts.filter(p => p.y <= ys), xL = cap[0].x, xR = cap[cap.length - 1].x, jag = [];
  for (let x = xR; x >= xL; x -= (sL + sR) / 140) { const long = r() < .42, cen = 1 - Math.abs(x - cx) / ((xR - xL) / 2 + 1);
    jag.push({ x, y: ys + (long ? snowDepth * (.12 + r() * .42) * (.55 + cen * .6) : r() * snowDepth * .1), v: .7 }); }
  const snow = [...cap, ...jag]; wash(c, snow, P.snow, { r, solid: .96, layers: 5, alpha: .08, amt: .1 });
  c.save(); pathPoly(c, snow); c.clip(); wash(c, [{ x: cx + 2, y: top - 20, v: 0 }, { x: xR + 60, y: top - 20, v: 0 }, { x: xR + 60, y: ys + 200, v: 0 }, { x: cx + 26, y: ys + 200, v: .8 }], P.snowShade, { r, layers: 8, alpha: .09, amt: .2 }); c.restore();
  for (let i = 0; i < 16; i++) { const sx = cx + gauss(r) * pl * 2.5, ex = sx + (sx - cx) * (1.2 + r() * 1.2) + gauss(r) * 12, sy = top + 12 + r() * 20, ey = top + snowDepth * (1.2 + r() * .7);
    brush(c, [{ x: sx, y: sy }, { x: lerp(sx, ex, .5) + gauss(r) * 4, y: lerp(sy, ey, .5) }, { x: ex, y: ey }], 1.4, .3, P.gully, .14, r); }
  c.restore(); }

/* Sakura branch geometry (theme-agnostic) and painter. */
function growBranch(r, x, y, ang, len, w, depth, out) { const steps = 4; let cx = x, cy = y, a = ang;
  for (let s = 0; s < steps; s++) { a += gauss(r) * .2; const l = len / steps, nx = cx + Math.cos(a) * l, ny = cy + Math.sin(a) * l;
    out.segs.push({ pts: [{ x: cx, y: cy }, { x: (cx + nx) / 2 + gauss(r) * 2, y: (cy + ny) / 2 + gauss(r) * 2 }, { x: nx, y: ny }], w0: w * (1 - s / steps * .4), w1: w * (1 - (s + 1) / steps * .4) });
    if (depth <= 1 && r() < .75) for (let k = 0; k < 2 + r() * 3; k++) out.fl.push({ x: nx + gauss(r) * 12, y: ny + gauss(r) * 9, s: 5 + r() * 5, rot: r() * TAU, bud: r() < .22 });
    cx = nx; cy = ny;
    if (s === 1 && depth > 0 && r() < .65) growBranch(r, cx, cy, a + (r() < .5 ? -1 : 1) * (.55 + r() * .5), len * .5, w * .5, depth - 1, out); }
  if (depth > 0) { growBranch(r, cx, cy, a - .25 - r() * .35, len * .72, w * .62, depth - 1, out); growBranch(r, cx, cy, a + .25 + r() * .35, len * .62, w * .55, depth - 1, out); }
  else for (let k = 0; k < 4 + r() * 4; k++) out.fl.push({ x: cx + gauss(r) * 14, y: cy + gauss(r) * 11, s: 5 + r() * 6, rot: r() * TAU, bud: r() < .2 }); }
function paintBranch(c, B, P) { for (const s of B.segs) brush(c, s.pts, s.w0, s.w1, P.wood, 1);
  for (const s of B.segs) if (s.w0 > 3) brush(c, s.pts.map(p => ({ x: p.x, y: p.y - s.w0 * .22 })), s.w0 * .22, s.w1 * .15, P.woodHi, .45);
  for (const f of B.fl) { if (f.bud) { c.fillStyle = P.bud; c.beginPath(); c.ellipse(f.x, f.y, f.s * .35, f.s * .45, f.rot, 0, TAU); c.fill(); continue; }
    for (let k = 0; k < 5; k++) { const a = f.rot + k * TAU / 5, px = f.x + Math.cos(a) * f.s * .5, py = f.y + Math.sin(a) * f.s * .5;
      c.fillStyle = k % 2 ? P.blossom : P.blossomHi; c.beginPath(); c.ellipse(px, py, f.s * .52, f.s * .38, a, 0, TAU); c.fill(); }
    c.fillStyle = P.blossomCore; c.beginPath(); c.arc(f.x, f.y, f.s * .22, 0, TAU); c.fill(); } }

/* ---------------------------- Runner ---------------------------------- */
class Runner {
  constructor(cv, def) { this.cv = cv; this.ctx = cv.getContext('2d'); this.def = def; this.W = def.W; this.H = def.H; this.pad = def.pad || 0;
    this.state = def.init ? def.init(this) : {}; this.baked = {}; this.visible = true; this.lastFrame = -1; this.resize(); }
  resize() { const rect = this.cv.getBoundingClientRect(), w = Math.max(rect.width, rect.height * this.W / this.H) || 600; const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(320, Math.min(this.def.maxW || 1920, Math.round(w * dpr)));
    if (Math.abs(pw - this.cv.width) <= 8 && this.k) return false;
    this.k = pw / this.W; this.cv.width = pw; this.cv.height = Math.round(this.H * this.k); this.baked = {}; this.buf = null; this.lastFrame = -1; return true; }
  layer(draw, grain = .55) { const P = this.pad, k = this.k, cv = document.createElement('canvas');
    cv.width = Math.ceil((this.W + 2 * P) * k); cv.height = Math.ceil((this.H + 2 * P) * k);
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, P * k, P * k); draw(c); if (grain) grainify(c, grain * this.gs); return cv; }
  tile(w, h, draw, grain = .5) { const k = this.k, cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); draw(c); if (grain) grainify(c, grain * this.gs); return { cv, w, h }; }
  blit(c, cv, dx = 0, dy = 0) { const P = this.pad; c.drawImage(cv, -P + dx, -P + dy, this.W + 2 * P, this.H + 2 * P); }
  blitTile(c, t, y, off) { let x = -(((off % t.w) + t.w) % t.w) - 2; while (x < this.W + 2) { c.drawImage(t.cv, x, y, t.w, t.h); x += t.w; } }
  get(theme) { if (!this.baked[theme]) { this.gs = theme === 'day' ? .45 : .6; this.baked[theme] = this.def.bake(this, theme); } return this.baked[theme]; }
  render(t, mix) { const frame = Math.floor(t * FPS); if (frame === this.lastFrame && mix === this.lastMix) return;
    const dt = this.lastT == null ? 0 : clamp(t - this.lastT, 0, .2); this.lastT = t; this.lastFrame = frame; this.lastMix = mix;
    const tq = frame / FPS;
    // a frozen or late-starting clock still lands on the same particle state (deterministic warm-up)
    if (this.def.update && !this.warm) { this.warm = true; for (let f = 0; f < frame; f++) this.def.update(this, 1 / FPS, f / FPS); }
    else if (this.def.update) this.def.update(this, dt, tq);
    const c = this.ctx; c.setTransform(this.k, 0, 0, this.k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (mix <= 0.001) this.def.draw(this, c, this.get('night'), 'night', tq, 0);
    else if (mix >= .999) this.def.draw(this, c, this.get('day'), 'day', tq, 1);
    else { this.def.draw(this, c, this.get('night'), 'night', tq, mix);
      if (!this.buf) { this.buf = document.createElement('canvas'); this.buf.width = this.cv.width; this.buf.height = this.cv.height; }
      const b = this.buf.getContext('2d'); b.setTransform(this.k, 0, 0, this.k, 0, 0); b.globalAlpha = 1; this.def.draw(this, b, this.get('day'), 'day', tq, mix);
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = sstep(mix); c.drawImage(this.buf, 0, 0); c.globalAlpha = 1; }
    // held grain: shift the paper tooth every 3 frames
    const hold = Math.floor(frame / 3) % 4, offs = [[0, 0], [97, 41], [43, 131], [151, 89]][hold];
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = lerp(.15, .12, mix); c.fillStyle = c.createPattern(grainCanvas(), 'repeat');
    c.translate(-offs[0], -offs[1]); c.fillRect(offs[0], offs[1], this.cv.width, this.cv.height); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
}

/* =========================== Scene: HERO ============================== */
const HERO = { W: 1600, H: 900, pad: 30,
  pal: { night: { sky0: '#060b1a', sky1: '#131c3a', sky2: '#2c2b52', glow: '#9a5b78', glowHi: '#d98a95', streak: '#6b5a86', rangeFar: '#2b3058', rangeNear: '#1d2245',
      fuji0: '#40507e', fuji1: '#171d3a', fujiShade: '#0d1230', snow: '#e4e8f3', snowShade: '#8f9cc2', gully: '#c7cfe6', fog: '#a9a6cf', cityFar: '#23284a', cityFar2: '#2e3359', cityNear: '#131833',
      bridge: '#0d1129', hills: '#0d1328', hillsHi: '#1f2847', fore: '#05080f', torii: '#c23b2a', toriiInk: '#2a0c0a', wood: '#120c16', woodHi: '#3b2a3a', blossom: '#e9a3b6', blossomHi: '#f6c7d3', blossomCore: '#a84868', bud: '#c2577a', petal: '#f2b5c5', petalShade: '#c98399', vig: '#03050c' },
    day: { sky0: '#e6dbe9', sky1: '#f4dcd9', sky2: '#fbe8da', glow: '#ffdcc0', glowHi: '#fff3e2', streak: '#ffffff', rangeFar: '#cbc3dc', rangeNear: '#b6aecc',
      fuji0: '#8a90bb', fuji1: '#c7b8cd', fujiShade: '#6f73a0', snow: '#ffffff', snowShade: '#d3d9ec', gully: '#ffffff', fog: '#fff6f3', cityFar: '#b8b5cf', cityFar2: '#c9c4da', cityNear: '#9d9abd',
      bridge: '#7b7c9d', hills: '#d3a1b4', hillsHi: '#efc6d2', fore: '#9c6f86', torii: '#d8432e', toriiInk: '#3a1712', wood: '#5a3442', woodHi: '#8b5e6c', blossom: '#f4aec0', blossomHi: '#fde0e7', blossomCore: '#cf6a89', bud: '#d9728f', petal: '#f6b3c4', petalShade: '#e48ba3', vig: '#c98e9f' } },
  hillY(n, x) { return 792 - 46 * fbm(n, x / 210, 4) - 84 * Math.exp(-Math.pow((x - 1085) / 170, 2)); },
  init() { const r = rng(11), st = { stars: makeStars(r, 240, 1600, 560), birds: makeBirds(r, 6), petals: makePetals(r, 30, 1600, 900), far: [], near: [], wins: [] };
    let x = 30; while (x < 940) { const w = 16 + r() * 30, cl = (x > 140 && x < 350) || (x > 530 && x < 640), h = cl ? 70 + r() * 125 : 16 + r() * 52; st.far.push({ x, w, h, base: 656, cap: r() }); x += w + r() * 5; }
    x = -20; while (x < 1010) { const w = 26 + r() * 46, h = 14 + r() * 46; st.near.push({ x, w, h, base: 694, cap: r() }); x += w + r() * 3; }
    for (const [list, depth] of [[st.far, 0], [st.near, 1]]) for (const b of list) for (let yy = b.base - b.h + 6; yy < b.base - 6; yy += 8) for (let xx = b.x + 3; xx < b.x + b.w - 4; xx += 6)
      if (r() < (depth ? .2 : .28)) st.wins.push({ x: xx, y: yy, depth, ph: r() * 100, warm: r() < .82 });
    st.bL = { segs: [], fl: [] }; growBranch(rng(5), -40, 300, -.02, 235, 13, 3, st.bL);
    st.bR = { segs: [], fl: [] }; growBranch(rng(9), 1640, 150, Math.PI - .28, 225, 14, 3, st.bR);
    return st; },
  bake(S, th) { const N = th === 'night', P = this.pal[th], st = S.state, B = {};
    B.sky = S.layer(c => { const g = c.createLinearGradient(0, -30, 0, 760); g.addColorStop(0, P.sky0); g.addColorStop(.48, P.sky1); g.addColorStop(.74, P.sky2); g.addColorStop(.86, P.glow); g.addColorStop(1, P.glow);
      c.fillStyle = g; c.fillRect(-30, -30, 1660, 960); soft(c, 760, 640, 820, 190, P.glowHi, N ? .28 : .7);
      const r = rng(21); if (!N) soft(c, 640, 560, 90, 90, '#fffaf0', .9);
      specks(c, r, 800, 260, 900, 300, 2600, N ? '#7a86c4' : '#ffffff', N ? .07 : .12, 2);
      for (let i = 0; i < 11; i++) { const y = 470 + r() * 150, xx = r() * 1600, w = 160 + r() * 360, h = 5 + r() * 9; wash(c, circlePts(xx, y, w, h, 22), P.streak, { r, layers: 6, alpha: N ? .05 : .1, amt: .3 }); } }, .35);
    B.ranges = S.layer(c => { wash(c, ridgePts(vnoise(5), -30, 1630, 646, 60, 260, 940), P.rangeFar, { seed: 6, solid: .85, layers: 7, alpha: .05 }); });
    B.fuji = S.layer(c => paintFuji(c, { cx: 1110, top: 418, pl: 26, sL: 560, sR: 620, base: 700, k: 250, P, seed: 31, snowDepth: 86 }));
    B.rangeNear = S.layer(c => { wash(c, ridgePts(vnoise(8), -30, 1630, 690, 44, 150, 940), P.rangeNear, { seed: 9, solid: .9, layers: 7, alpha: .06 }); });
    B.fog1 = S.tile(2400, 170, c => { const r = rng(41); for (let i = 0; i < 26; i++) { const x = r() * 2400, y = 70 + gauss(r) * 18, rx = 120 + r() * 230, ry = 14 + r() * 22;
      for (const o of [-2400, 0, 2400]) soft(c, x + o, y, rx, ry, P.fog, N ? .2 : .55); } });
    B.cityFar = S.layer(c => { const r = rng(51);
      for (const b of st.far) { const g = c.createLinearGradient(0, b.base - b.h, 0, b.base); g.addColorStop(0, P.cityFar2); g.addColorStop(1, P.cityFar); c.fillStyle = g;
        c.fillRect(b.x, b.base - b.h, b.w, b.h + 40); if (b.cap > .78) c.fillRect(b.x + b.w * .2, b.base - b.h - 8, b.w * .6, 8); if (b.cap > .93) c.fillRect(b.x + b.w / 2 - .7, b.base - b.h - 26, 1.4, 20); }
      drawTower(c, 470, 662, 205, N); soft(c, 470, 610, 60, 110, N ? '#ff9a52' : '#ffffff', N ? .12 : .0); });
    B.cityNear = S.layer(c => { for (const b of st.near) { c.fillStyle = P.cityNear; c.fillRect(b.x, b.base - b.h, b.w, b.h + 60); if (b.cap > .8) c.fillRect(b.x + 4, b.base - b.h - 5, b.w - 8, 5); }
      const g = c.createLinearGradient(0, 640, 0, 720); g.addColorStop(0, rgba(P.fog, 0)); g.addColorStop(1, rgba(P.fog, N ? .3 : .6)); c.fillStyle = g; c.fillRect(-30, 640, 1100, 90); });
    B.fog2 = S.tile(2600, 220, c => { const r = rng(43); for (let i = 0; i < 30; i++) { const x = r() * 2600, y = 110 + gauss(r) * 30, rx = 140 + r() * 260, ry = 18 + r() * 30;
      for (const o of [-2600, 0, 2600]) soft(c, x + o, y, rx, ry, P.fog, N ? .22 : .6); } });
    B.bridge = S.layer(c => { c.fillStyle = P.bridge; c.fillRect(360, 737, 680, 6); c.fillRect(360, 733, 680, 1.4);
      for (let x = 380; x < 1040; x += 58) { c.beginPath(); c.moveTo(x - 3, 743); c.lineTo(x + 3, 743); c.lineTo(x + 4, 820); c.lineTo(x - 4, 820); c.fill(); }
      const g = c.createLinearGradient(0, 750, 0, 820); g.addColorStop(0, rgba(P.fog, 0)); g.addColorStop(1, rgba(P.fog, N ? .35 : .7)); c.fillStyle = g; c.fillRect(350, 745, 700, 80); });
    B.hills = S.layer(c => { const n = vnoise(61), self = this;
      const pts = []; for (let x = -30; x <= 1630; x += 7) pts.push({ x, y: self.hillY(n, x), v: 1 }); pts.push({ x: 1630, y: 960, v: 0 }, { x: -30, y: 960, v: 0 });
      wash(c, pts, P.hills, { seed: 62, solid: .97, layers: 6, alpha: .05, amt: .2 });
      const r = rng(63); for (let i = 0; i < 70; i++) { const x = r() * 1600, y = self.hillY(n, x) + 6 + r() * 40; wash(c, circlePts(x, y, 14 + r() * 26, 8 + r() * 12, 14), P.hillsHi, { r, layers: 3, alpha: N ? .08 : .14, amt: .3 }); }
      drawTorii(c, 1085, self.hillY(n, 1085) + 3, 54, 50, P.torii, P.toriiInk); });
    B.fore = S.layer(c => { const n = vnoise(71); wash(c, ridgePts(n, -30, 1630, 868, 70, 90, 960, 6, x => 40 * Math.exp(-Math.pow((x - 160) / 260, 2)) + 26 * Math.exp(-Math.pow((x - 1500) / 200, 2))), P.fore, { seed: 72, solid: 1, layers: 6, alpha: .06, amt: .25 }); });
    B.bL = S.layer(c => paintBranch(c, st.bL, P), .3); B.bR = S.layer(c => paintBranch(c, st.bR, P), .3);
    B.vig = S.layer(c => { const g = c.createRadialGradient(800, 420, 300, 800, 450, 1000); g.addColorStop(0, rgba(P.vig, 0)); g.addColorStop(1, rgba(P.vig, N ? .55 : .22)); c.fillStyle = g; c.fillRect(-30, -30, 1660, 960); }, 0);
    B.toriiY = this.hillY(vnoise(61), 1085) + 3;
    return B; },
  update(S, dt, t) { updatePetals(S.state.petals, dt, t, 1600, 900); },
  draw(S, c, B, th, t, mix) { const N = th === 'night', P = this.pal[th], st = S.state;
    S.blit(c, B.sky);
    if (N) { drawStars(c, st.stars, t); drawShooting(c, t, 1600, 500, 3); } else drawBirds(c, st.birds, t, 1600, 300, 'rgba(90,70,100,.55)');
    S.blit(c, B.ranges); S.blit(c, B.fuji);
    S.blitTile(c, B.fog1, 548, t * 7); S.blit(c, B.rangeNear);
    S.blit(c, B.cityFar);
    if (N) { c.save(); for (const w of st.wins) { if (w.depth) continue; const on = Math.sin(t * .35 + w.ph) > -.6; if (!on) continue;
        c.globalAlpha = .55 + .35 * Math.sin(t * 1.7 + w.ph * 3); c.fillStyle = w.warm ? '#ffcf8a' : '#cfe2ff'; c.fillRect(w.x, w.y, 2.2, 3); } c.restore();
      const blink = (Math.floor(t * 1.2) % 2) ? 1 : .15; soft(c, 470, 457, 10, 10, '#ff4d3a', .9 * blink); }
    S.blit(c, B.cityNear);
    if (N) { c.save(); for (const w of st.wins) { if (!w.depth) continue; if (Math.sin(t * .3 + w.ph) < -.5) continue; c.globalAlpha = .5 + .3 * Math.sin(t * 2.1 + w.ph); c.fillStyle = '#ffd59a'; c.fillRect(w.x, w.y, 2.6, 3.2); } c.restore(); }
    S.blitTile(c, B.fog2, 600, t * 12);
    S.blit(c, B.bridge);
    // Shinkansen
    const per = 15, u = (t % per) / per, hx = lerp(260, 1240, u); c.save(); c.beginPath(); c.rect(360, 700, 680, 40); c.clip();
    const len = 230, top = 727, bot = 736;
    c.fillStyle = N ? '#1c2238' : '#f7f4ef'; c.beginPath(); c.moveTo(hx - len, top + 1); c.lineTo(hx - 26, top); c.quadraticCurveTo(hx + 4, top + 2, hx + 10, bot); c.lineTo(hx - len, bot); c.closePath(); c.fill();
    if (N) { c.shadowColor = 'rgba(255,214,150,.9)'; c.shadowBlur = 6; c.fillStyle = '#ffe0a8'; for (let x = hx - len + 6; x < hx - 30; x += 7) c.fillRect(x, top + 2.6, 4, 2.2); c.shadowBlur = 0; soft(c, hx + 12, bot - 3, 40, 8, '#fff3d6', .5); }
    else { c.fillStyle = '#2b5ea8'; c.fillRect(hx - len, bot - 3, len - 6, 1.6); c.fillStyle = '#5d6b8a'; for (let x = hx - len + 6; x < hx - 30; x += 7) c.fillRect(x, top + 2.4, 3.6, 1.8); }
    c.restore();
    S.blit(c, B.hills);
    if (N) soft(c, 1085, B.toriiY - 22, 60, 30, '#ff7a4a', .16 + .06 * Math.sin(t * 2));
    S.blit(c, B.fore);
    // branches sway around their anchors (held on twos for a painted cadence)
    const th2 = Math.floor(t * 12) / 12;
    c.save(); c.translate(-40, 300); c.rotate(Math.sin(th2 * .7) * .012); c.translate(40, -300); S.blit(c, B.bL); c.restore();
    c.save(); c.translate(1640, 150); c.rotate(Math.sin(th2 * .6 + 1) * .011); c.translate(-1640, -150); S.blit(c, B.bR); c.restore();
    for (const p of st.petals) drawPetal(c, p, t, P.petal, P.petalShade);
    S.blit(c, B.vig); } };

/* =========================== Scene: FOOTER ============================= */
const FOOT = { W: 1600, H: 800, pad: 20,
  pal: { night: { sky0: '#050a18', sky1: '#121b3a', sky2: '#2a2c55', glow: '#7d5578', range: '#2a305a', fuji0: '#3c4a78', fuji1: '#20284d', fujiShade: '#12173a', snow: '#dfe4f1', snowShade: '#8c99c0', gully: '#c7cfe6',
      city: '#262c52', city2: '#343a66', cloudTop: '#9497c4', cloud: '#4a5080', cloudLow: '#2a2f58', via: '#1a1f3c', viaTop: '#4a5178', viaSide: '#10142c', pier: '#161a36', lamp: '#ffd59a', petal: '#f2b5c5', petalShade: '#c98399', vig: '#03050c' },
    day: { sky0: '#efe6ee', sky1: '#f7e2dc', sky2: '#fbe9dc', glow: '#ffd9c2', range: '#cdc4dc', fuji0: '#9096c0', fuji1: '#c6bdd6', fujiShade: '#7479a6', snow: '#ffffff', snowShade: '#d5dbec', gully: '#ffffff',
      city: '#b9b6d0', city2: '#ccc8dc', cloudTop: '#ffffff', cloud: '#f4e3e8', cloudLow: '#dcc6d6', via: '#c9c6d6', viaTop: '#f2efef', viaSide: '#a7a3bd', pier: '#b7b3c9', lamp: '#ffffff', petal: '#f6b3c4', petalShade: '#e48ba3', vig: '#d8a9b4' } },
  P0: { x: 700, y: 470 }, P1: { x: 520, y: 520 }, P2: { x: 700, y: 655 }, P3: { x: 1720, y: 700 },
  at(t) { const p = bez(this.P0, this.P1, this.P2, this.P3, t), q = bez(this.P0, this.P1, this.P2, this.P3, Math.min(1, t + .002)), p2 = bez(this.P0, this.P1, this.P2, this.P3, Math.max(0, t - .002));
    const dx = q.x - p2.x, dy = q.y - p2.y, L = Math.hypot(dx, dy) || 1, w = lerp(5, 58, Math.pow(t, 1.25));
    return { x: p.x, y: p.y, nx: -dy / L, ny: dx / L * .42, w, th: w * .3, ph: lerp(24, 260, Math.pow(t, 1.15)) }; },
  init() { const r = rng(12), st = { stars: makeStars(r, 170, 1600, 420), birds: makeBirds(r, 5), petals: makePetals(r, 22, 1600, 800), bld: [] };
    let x = -10; while (x < 1620) { const cen = Math.exp(-Math.pow((x - 900) / 420, 2)), w = 10 + r() * 22, h = 10 + r() * (20 + 60 * cen); st.bld.push({ x, w, h }); x += w + r() * 3; }
    st.lamps = []; for (let i = 1; i < 26; i++) st.lamps.push(Math.pow(i / 26, .8)); return st; },
  bake(S, th) { const N = th === 'night', P = this.pal[th], st = S.state, B = {};
    B.sky = S.layer(c => { const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, P.sky0); g.addColorStop(.6, P.sky1); g.addColorStop(.85, P.sky2); g.addColorStop(1, P.glow);
      c.fillStyle = g; c.fillRect(-20, -20, 1640, 840); soft(c, 900, 470, 900, 120, P.glow, N ? .35 : .7); specks(c, rng(3), 800, 220, 900, 260, 2000, N ? '#7a86c4' : '#ffffff', N ? .06 : .1, 2); }, .35);
    B.back = S.layer(c => { wash(c, ridgePts(vnoise(14), -20, 1620, 442, 34, 220, 820), P.range, { seed: 15, solid: .85, layers: 6, alpha: .05 });
      paintFuji(c, { cx: 520, top: 296, pl: 16, sL: 300, sR: 320, base: 450, k: 140, P, seed: 16, snowDepth: 52 });
      for (const b of st.bld) { const g = c.createLinearGradient(0, 452 - b.h, 0, 456); g.addColorStop(0, P.city2); g.addColorStop(1, P.city); c.fillStyle = g; c.fillRect(b.x, 452 - b.h, b.w, b.h + 10); }
      drawTower(c, 1010, 455, 150, N, .9); });
    const band = (seed, w, h, yb, rMin, rMax, n, top, body, low, a) => S.tile(w, h, c => { const r = rng(seed);
      const g = c.createLinearGradient(0, yb, 0, h); g.addColorStop(0, body); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, yb + rMax * .3, w, h);
      for (let i = 0; i < n; i++) { const x = r() * w, rr = lerp(rMin, rMax, Math.pow(r(), 1.5)), y = yb + gauss(r) * rr * .25;
        const gg = c.createLinearGradient(0, y - rr, 0, y + rr * .6); gg.addColorStop(0, top); gg.addColorStop(.55, body); gg.addColorStop(1, low);
        for (const o of [-w, 0, w]) if (x + o > -rr * 2 && x + o < w + rr * 2) { wash(c, circlePts(x + o, y, rr, rr * .42, 16), gg, { r, solid: a, layers: 4, alpha: .1, amt: .2 }); wash(c, circlePts(x + o - rr * .15, y - rr * .2, rr * .6, rr * .12, 12), top, { r, layers: 3, alpha: .12, amt: .3 }); } } });
    B.c0 = band(21, 2200, 130, 40, 24, 60, 70, P.cloudTop, P.cloud, P.cloudLow, .8);
    B.c1 = band(22, 2400, 200, 60, 40, 95, 60, P.cloudTop, P.cloud, P.cloudLow, .85);
    B.c2 = band(23, 2600, 260, 70, 60, 130, 50, P.cloudTop, P.cloud, P.cloudLow, .9);
    B.c3 = band(24, 2800, 300, 80, 90, 180, 40, P.cloudTop, P.cloud, P.cloudLow, .95);
    B.via = S.layer(c => { const n = 140, A = []; for (let i = 0; i <= n; i++) A.push(this.at(i / n));
      for (let i = 2; i < n; i += 5) { const a = A[i], pw = Math.max(1.5, a.w * .16); for (const s of a.w > 20 ? [-.28, .28] : [0]) {
        const x = a.x + a.nx * a.w * s, y = a.y + a.th; const g = c.createLinearGradient(0, y, 0, y + a.ph); g.addColorStop(0, P.pier); g.addColorStop(1, rgba(N ? '#2a2f58' : '#f4e3e8', 0));
        c.fillStyle = g; c.fillRect(x - pw / 2, y, pw, a.ph); } }
      c.fillStyle = P.viaSide; c.beginPath(); A.forEach((a, i) => { const x = a.x - a.nx * a.w / 2, y = a.y - a.ny * a.w / 2; i ? c.lineTo(x, y) : c.moveTo(x, y); });
      for (let i = n; i >= 0; i--) { const a = A[i]; c.lineTo(a.x - a.nx * a.w / 2, a.y - a.ny * a.w / 2 + a.th); } c.fill();
      c.fillStyle = P.viaTop; c.beginPath(); A.forEach((a, i) => { const x = a.x + a.nx * a.w / 2, y = a.y + a.ny * a.w / 2; i ? c.lineTo(x, y) : c.moveTo(x, y); });
      for (let i = n; i >= 0; i--) { const a = A[i]; c.lineTo(a.x - a.nx * a.w / 2, a.y - a.ny * a.w / 2); } c.fill();
      c.strokeStyle = P.via; for (const s of [.5, -.5, .12, -.12]) { c.lineWidth = s * s > .1 ? 1.4 : .7; c.beginPath(); A.forEach((a, i) => { const x = a.x + a.nx * a.w * s, y = a.y + a.ny * a.w * s; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
      for (const tl of st.lamps) for (const s of [.5, -.5]) { const a = this.at(tl), x = a.x + a.nx * a.w * s, y = a.y + a.ny * a.w * s, h = a.w * .75; c.lineWidth = Math.max(.6, a.w * .03); c.strokeStyle = P.via;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.lineTo(x - s * h * .25, y - h); c.stroke(); } }, .4);
    B.vig = S.layer(c => { const g = c.createRadialGradient(800, 380, 300, 800, 400, 950); g.addColorStop(0, rgba(P.vig, 0)); g.addColorStop(1, rgba(P.vig, N ? .55 : .2)); c.fillStyle = g; c.fillRect(-20, -20, 1640, 840); }, 0);
    return B; },
  update(S, dt, t) { updatePetals(S.state.petals, dt, t, 1600, 800); },
  draw(S, c, B, th, t) { const N = th === 'night', P = this.pal[th], st = S.state;
    S.blit(c, B.sky); if (N) { drawStars(c, st.stars, t); drawShooting(c, t + 5, 1600, 400, 8); } else drawBirds(c, st.birds, t + 20, 1600, 200, 'rgba(90,70,100,.5)');
    S.blit(c, B.back);
    if (N) { const blink = (Math.floor(t * 1.2) % 2) ? 1 : .15; soft(c, 1010, 305, 8, 8, '#ff4d3a', .9 * blink); }
    const slow = Math.floor(t * 6) / 6; // cloud banks repaint six times a second
    S.blitTile(c, B.c0, 430, slow * 5); S.blitTile(c, B.c1, 470, slow * 8 + 300); S.blitTile(c, B.c2, 540, slow * 12 + 700); S.blitTile(c, B.c3, 620, slow * 17 + 1100);
    S.blit(c, B.via);
    // train arriving from the city (far -> near)
    const per = 14, u = (t % per) / per * 1.35 - .15, len = .16; if (u > -len && u < 1.15) { c.save();
      const A = []; for (let k = 0; k <= 24; k++) { const tt = u - len + len * k / 24; if (tt < 0 || tt > 1) continue; A.push(this.at(tt)); }
      for (let k = 0; k < A.length - 1; k++) { const a = A[k], b = A[k + 1], ha = a.w * .34, hb = b.w * .34, oa = a.w * .08, ob = b.w * .08;
        c.fillStyle = N ? '#1c2240' : '#f9f7f3'; c.beginPath(); c.moveTo(a.x + a.nx * oa, a.y - ha); c.lineTo(b.x + b.nx * ob, b.y - hb); c.lineTo(b.x + b.nx * ob, b.y); c.lineTo(a.x + a.nx * oa, a.y); c.fill();
        if (N) { c.fillStyle = 'rgba(255,220,160,.9)'; c.fillRect(a.x - a.w * .03, a.y - ha * .68, Math.max(1, (b.x - a.x) * .6), Math.max(.8, ha * .22)); }
        else { c.fillStyle = '#2b5ea8'; c.fillRect(a.x, a.y - ha * .28, Math.max(1, b.x - a.x), Math.max(.6, ha * .1)); } }
      const h = A[A.length - 1]; if (h && N) soft(c, h.x + 6, h.y - h.w * .15, h.w * 1.6, h.w * .45, '#fff1d0', .5); c.restore(); }
    // lamps: a wave of light travels along the viaduct at night
    for (let i = 0; i < st.lamps.length; i++) { const a = this.at(st.lamps[i]); for (const s of [.5, -.5]) { const x = a.x + a.nx * a.w * s - s * a.w * .19, y = a.y + a.ny * a.w * s - a.w * .75;
      const on = .55 + .45 * Math.sin(t * 2.2 - i * .45); if (N) { soft(c, x, y, a.w * .5 + 3, a.w * .5 + 3, P.lamp, .35 * on); c.fillStyle = P.lamp; c.globalAlpha = .9; c.fillRect(x - .8, y - .6, 1.6, 1.4); c.globalAlpha = 1; }
      else { c.fillStyle = '#ffffff'; c.globalAlpha = .8; c.fillRect(x - .8, y - .6, 1.6, 1.4); c.globalAlpha = 1; } } }
    // mist wisps in front of the piers
    for (let i = 0; i < 9; i++) { const tt = .15 + i * .1, a = this.at(Math.min(1, tt)); soft(c, a.x + Math.sin(t * .25 + i) * 40, a.y + a.ph * .5, a.w * 3 + 40, a.w * .7 + 10, N ? '#5a6090' : '#fbf1f2', N ? .45 : .75); }
    for (const p of st.petals) drawPetal(c, p, t, P.petal, P.petalShade);
    S.blit(c, B.vig); } };

/* =========================== Plate 01: PAGODA =========================== */
const PAL_PLATE = { night: { bg0: '#0c1530', bg1: '#1b2a50', star: '#cdd6ff', cloud: '#3a4a78', cloudHi: '#6a7aa8', cloudLow: '#202c52', wood: '#8a6a58', woodDk: '#4f3a35', woodHi: '#c29a7f', roof: '#34405f', roofHi: '#5a6a92', roofDk: '#1d2540',
      shoji: '#f3e3c4', shojiLine: '#b89a78', tatami: '#efe2b8', tatamiLine: '#c9b98a', stone: '#7d86a0', stoneDk: '#4b536e', pink: '#f49ab3', teal: '#7fd6e3', red: '#d8432e', screen: '#fff8ec', ink: '#2a3352', vig: '#03050c', glow: '#ffe7c2' },
    day: { bg0: '#f3e4e2', bg1: '#e8d4dc', star: '#ffffff', cloud: '#f7eef0', cloudHi: '#ffffff', cloudLow: '#dccbd6', wood: '#a8826a', woodDk: '#6e5246', woodHi: '#d6b69c', roof: '#6f7aa0', roofHi: '#9ea7c6', roofDk: '#4c5679',
      shoji: '#fbf3e3', shojiLine: '#c9ad8c', tatami: '#f2e6bf', tatamiLine: '#d1c08f', stone: '#b9bccb', stoneDk: '#8c90a6', pink: '#e86f92', teal: '#2f9fb2', red: '#d8432e', screen: '#ffffff', ink: '#3a4566', vig: '#c9a0ad', glow: '#ffffff' } };
function swirlCloud(c, r, x, y, s, P) { const lumps = []; for (let i = 0; i < 6; i++) lumps.push({ x: x + (i - 2.5) * s * .5 + gauss(r) * s * .1, y: y - Math.sin(i / 5 * Math.PI) * s * .35 + gauss(r) * s * .05, r: s * (.35 + r() * .25) });
  for (const l of lumps) { const g = c.createLinearGradient(0, l.y - l.r, 0, l.y + l.r); g.addColorStop(0, P.cloudHi); g.addColorStop(.6, P.cloud); g.addColorStop(1, P.cloudLow);
    wash(c, circlePts(l.x, l.y, l.r, l.r * .8, 16), g, { r, solid: .92, layers: 3, alpha: .1, amt: .12 }); }
  c.save(); c.strokeStyle = P.cloudHi; c.globalAlpha = .55; c.lineWidth = 1.4; c.lineCap = 'round';
  for (const l of lumps) { c.beginPath(); c.arc(l.x, l.y, l.r * .55, Math.PI * .95, Math.PI * 2.1); c.stroke(); c.beginPath(); c.arc(l.x + l.r * .12, l.y + l.r * .05, l.r * .28, Math.PI * 1.1, Math.PI * 2.3); c.stroke(); }
  c.restore(); }
const PAGODA = { W: 1000, H: 562, pad: 14, maxW: 1400,
  pipes: [[{ x: 395, y: 368 }, { x: 395, y: 440 }, { x: 395, y: 462 }, { x: 330, y: 480 }], [{ x: 405, y: 368 }, { x: 405, y: 445 }, { x: 412, y: 470 }, { x: 340, y: 490 }],
    [{ x: 600, y: 360 }, { x: 600, y: 445 }, { x: 590, y: 470 }, { x: 665, y: 490 }], [{ x: 610, y: 360 }, { x: 610, y: 440 }, { x: 610, y: 462 }, { x: 672, y: 480 }],
    [{ x: 470, y: 205 }, { x: 470, y: 255 }, { x: 485, y: 300 }, { x: 485, y: 395 }], [{ x: 530, y: 205 }, { x: 530, y: 255 }, { x: 515, y: 300 }, { x: 515, y: 395 }]],
  screens: [{ x: 360, y: 318, w: 72, h: 50 }, { x: 452, y: 330, w: 96, h: 58 }, { x: 568, y: 312, w: 72, h: 48 }, { x: 430, y: 160, w: 62, h: 44 }, { x: 506, y: 166, w: 64, h: 42 }],
  fit(c) { c.translate(500, 574); c.scale(.82, .82); c.translate(-500, -574); },
  init() { const r = rng(13); return { stars: makeStars(r, 70, 1000, 250), petals: makePetals(r, 8, 1000, 562) }; },
  bake(S, th) { const N = th === 'night', P = PAL_PLATE[th], B = {}, self = this;
    B.bg = S.layer(c => { const g = c.createLinearGradient(0, 0, 0, 562); g.addColorStop(0, P.bg0); g.addColorStop(1, P.bg1); c.fillStyle = g; c.fillRect(-14, -14, 1028, 590);
      specks(c, rng(4), 500, 280, 560, 320, 1500, N ? '#6d7bb0' : '#ffffff', .07, 2); });
    B.cloudsBack = S.layer(c => { const r = rng(17); swirlCloud(c, r, 120, 230, 150, P); swirlCloud(c, r, 880, 190, 170, P); swirlCloud(c, r, 90, 420, 190, P); swirlCloud(c, r, 920, 380, 180, P); });
    B.pagoda = S.layer(c => { const r = rng(18); self.fit(c);
      const stoneStep = (x, y) => { for (let i = 0; i < 4; i++) { const w = 92 - i * 16, h = 20; c.fillStyle = i % 2 ? P.stone : P.stoneDk; c.fillRect(x - w / 2, y - h * (i + 1), w, h); c.fillStyle = P.stone; c.fillRect(x - w / 2, y - h * (i + 1), w, 2.5); } };
      stoneStep(335, 572); stoneStep(500, 580); stoneStep(668, 572);
      c.fillStyle = P.wood; for (const x of [335, 500, 668, 250, 750]) c.fillRect(x - 6, 445, 12, x === 250 || x === 750 ? 60 : 50);
      const roof = (cx, ry, hw, ew, ey, tip) => { c.beginPath(); c.moveTo(cx - hw, ry); c.lineTo(cx + hw, ry); c.quadraticCurveTo(cx + ew * .7, ey - 8, cx + ew, ey - tip); c.lineTo(cx + ew - 8, ey + 9);
        c.quadraticCurveTo(cx + ew * .6, ey + 4, cx + hw - 6, ey + 12); c.lineTo(cx - hw + 6, ey + 12); c.quadraticCurveTo(cx - ew * .6, ey + 4, cx - ew + 8, ey + 9); c.lineTo(cx - ew, ey - tip); c.quadraticCurveTo(cx - ew * .7, ey - 8, cx - hw, ry); c.closePath();
        const g = c.createLinearGradient(0, ry, 0, ey + 12); g.addColorStop(0, P.roofHi); g.addColorStop(1, P.roof); c.fillStyle = g; c.fill();
        c.save(); c.clip(); c.strokeStyle = P.roofDk; c.globalAlpha = .45; c.lineWidth = 1; for (let x = cx - ew; x < cx + ew; x += 9) { c.beginPath(); c.moveTo(cx + (x - cx) * .35, ry); c.lineTo(x, ey + 14); c.stroke(); } c.restore();
        c.fillStyle = P.roofDk; c.fillRect(cx - hw - 4, ry - 5, hw * 2 + 8, 6); c.fillStyle = P.woodDk; c.fillRect(cx - hw + 6, ey + 12, hw * 2 - 12, 7); };
      const tier = (cx, floorY, topY, hw, backHw, backY) => {
        c.fillStyle = P.shoji; c.fillRect(cx - backHw, topY + 8, backHw * 2, backY - topY - 8);
        c.strokeStyle = P.shojiLine; c.lineWidth = 1; for (let x = cx - backHw; x <= cx + backHw; x += 22) { c.beginPath(); c.moveTo(x, topY + 8); c.lineTo(x, backY); c.stroke(); }
        for (let y = topY + 20; y < backY; y += 16) { c.beginPath(); c.moveTo(cx - backHw, y); c.lineTo(cx + backHw, y); c.stroke(); }
        c.fillStyle = P.tatami; c.beginPath(); c.moveTo(cx - backHw, backY); c.lineTo(cx + backHw, backY); c.lineTo(cx + hw, floorY); c.lineTo(cx - hw, floorY); c.fill();
        c.strokeStyle = P.tatamiLine; for (let i = 1; i < 4; i++) { const y = lerp(backY, floorY, i / 4), w = lerp(backHw, hw, i / 4); c.beginPath(); c.moveTo(cx - w, y); c.lineTo(cx + w, y); c.stroke(); }
        for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + backHw * i / 3.5, backY); c.lineTo(cx + hw * i / 3.5, floorY); c.stroke(); }
        c.fillStyle = P.woodDk; c.fillRect(cx - hw - 70, floorY, hw * 2 + 140, 14); c.fillStyle = P.woodHi; c.fillRect(cx - hw - 70, floorY, hw * 2 + 140, 2.5);
        c.fillStyle = P.wood; for (const x of [cx - hw, cx + hw]) c.fillRect(x - 6, topY, 12, floorY - topY); for (const x of [cx - backHw, cx + backHw]) c.fillRect(x - 4, topY, 8, backY - topY);
        c.fillRect(cx - hw - 4, topY, hw * 2 + 8, 10);
        c.strokeStyle = P.woodHi; c.lineWidth = 2; for (const side of [-1, 1]) { const x0 = cx + side * (hw + 10), x1 = cx + side * (hw + 66); c.beginPath(); c.moveTo(x0, floorY - 22); c.lineTo(x1, floorY - 22); c.stroke();
          for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x += 11) { c.beginPath(); c.moveTo(x, floorY); c.lineTo(x, floorY - 22); c.stroke(); } } };
      tier(500, 432, 300, 205, 165, 392); roof(500, 255, 175, 310, 300, 20);
      tier(500, 252, 150, 150, 118, 222); roof(500, 112, 125, 245, 150, 18);
      tier(500, 112, 40, 105, 85, 90); roof(500, -2, 80, 180, 40, 14);
      c.fillStyle = P.woodDk; c.fillRect(496, -84, 8, 80); c.fillStyle = P.woodHi; for (let i = 0; i < 6; i++) c.fillRect(486 + i, -70 + i * 10, 28 - i * 2, 3); c.beginPath(); c.arc(500, -88, 6, 0, TAU); c.fill();
      c.fillStyle = P.red; c.beginPath(); c.moveTo(452, 446); c.quadraticCurveTo(500, 438, 548, 446); c.lineTo(544, 456); c.lineTo(528, 456); c.lineTo(522, 470); c.lineTo(478, 470); c.lineTo(472, 456); c.lineTo(456, 456); c.closePath(); c.fill();
      c.strokeStyle = P.ink; c.globalAlpha = .55; c.lineWidth = 1.1; for (const pts of self.pipes) for (const col of [P.pink]) { c.strokeStyle = col; c.globalAlpha = .45; c.lineWidth = 3; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); }
      self.pipes.forEach((pts, j) => { c.strokeStyle = j % 2 ? P.teal : P.pink; c.globalAlpha = .9; c.lineWidth = 1.6; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); }); c.globalAlpha = 1; }, .5);
    B.cloudsFront = S.tile(1600, 200, c => { const r = rng(19); for (let i = 0; i < 9; i++) { const x = i * 180 + r() * 60; for (const o of [-1600, 0, 1600]) swirlCloud(c, r, x + o, 120 + r() * 40, 120 + r() * 60, P); } }, .4);
    B.vig = S.layer(c => { const g = c.createRadialGradient(500, 280, 200, 500, 280, 640); g.addColorStop(0, rgba(P.vig, 0)); g.addColorStop(1, rgba(P.vig, N ? .5 : .2)); c.fillStyle = g; c.fillRect(-14, -14, 1028, 590); }, 0);
    return B; },
  update(S, dt, t) { updatePetals(S.state.petals, dt, t, 1000, 562); },
  draw(S, c, B, th, t) { const N = th === 'night', P = PAL_PLATE[th], st = S.state;
    S.blit(c, B.bg); if (N) drawStars(c, st.stars, t, P.star);
    const slow = Math.floor(t * 6) / 6; c.save(); c.translate(Math.sin(slow * .3) * 10, 0); S.blit(c, B.cloudsBack); c.restore();
    c.save(); this.fit(c); for (const s of this.screens) soft(c, s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, P.glow, N ? .28 + .06 * Math.sin(t * 2 + s.x) : .3); c.restore();
    S.blit(c, B.pagoda); c.save(); this.fit(c);
    // screens: soft glow + typed lines scrolling upward
    for (const [k, s] of this.screens.entries()) { c.save(); c.fillStyle = P.screen; c.shadowColor = N ? 'rgba(255,240,210,.9)' : 'rgba(255,255,255,.8)'; c.shadowBlur = N ? 14 : 6; rrect(c, s.x, s.y, s.w, s.h, 5); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = P.ink; c.globalAlpha = .35; c.lineWidth = 1; c.stroke(); c.clip();
      const r = rng(200 + k), scroll = (t * 10 + k * 7) % 9; for (let i = 0; i < 9; i++) { const y = s.y + 8 + i * 9 - scroll, w = (s.w - 16) * (.3 + r() * .65); c.globalAlpha = .55; c.fillStyle = i % 3 === 0 ? P.pink : (i % 3 === 1 ? P.teal : P.ink); c.fillRect(s.x + 8 + (i % 4 === 0 ? 0 : 6), y, w * (i === 8 ? clamp((t * 1.5 % 1) * 1.2) : 1), 2.6); }
      c.restore(); }
    // data pulses travel down each pipe
    this.pipes.forEach((pts, j) => { const segs = []; let L = 0; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y); segs.push(l); L += l; }
      for (let q = 0; q < 2; q++) { let d = ((t * 60 + j * 37 + q * L / 2) % L); let i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; } const f = d / segs[i], x = lerp(pts[i].x, pts[i + 1].x, f), y = lerp(pts[i].y, pts[i + 1].y, f);
        soft(c, x, y, 9, 9, j % 2 ? P.teal : P.pink, .9); c.fillStyle = '#ffffff'; c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); } }); c.restore();
    S.blitTile(c, B.cloudsFront, 420, slow * 9);
    for (const p of st.petals) drawPetal(c, p, t, '#f6b3c4', '#e48ba3');
    S.blit(c, B.vig); } };

/* =========================== Plate 02: VAULT ============================ */
const VAULT = { W: 1000, H: 562, pad: 0, maxW: 1400, VP: { x: 500, y: 300 }, WL: 402,
  pal: { night: { ceil: '#0f1530', stone: '#2c3657', stoneHi: '#4a567f', stoneDk: '#19203d', water: '#0e1630', waterHi: '#2a3a68', crystal: '#f4ead8', crystalGlow: '#fff2d6', pink: '#f49ab3', teal: '#7fd6e3', red: '#d8432e', mist: '#8890bb', vig: '#02040b' },
    day: { ceil: '#8f8ba6', stone: '#b6b1c4', stoneHi: '#d6d1de', stoneDk: '#8b879f', water: '#c9cde0', waterHi: '#eef0f7', crystal: '#fffaf0', crystalGlow: '#ffffff', pink: '#e86f92', teal: '#2f9fb2', red: '#d8432e', mist: '#ffffff', vig: '#a890a0' } },
  sc(k) { return 1 / (1 + k * .5); },
  P(x, y, k) { const s = this.sc(k); return { x: this.VP.x + (x - this.VP.x) * s, y: this.VP.y + (y - this.VP.y) * s, s }; },
  init() { return { petals: [] }; },
  bake(S, th) { const N = th === 'night', P = this.pal[th], B = {}, self = this;
    const upper = S.layer(c => { c.fillStyle = P.ceil; c.fillRect(0, 0, 1000, 562); soft(c, 500, 300, 260, 200, N ? '#6a74a8' : '#ffffff', N ? .5 : .6);
      for (let k = 9; k >= 0; k--) { const tone = 1 - clamp(k / 9); const col = mixc(P.stoneHi, P.stoneDk, tone * .85 + .1);
        const L = self.P(150, self.WL, k), R = self.P(850, self.WL, k), spring = self.P(500, 205, k).y, pw = 62 * L.s, rad = (R.x - L.x) / 2;
        c.fillStyle = col; c.beginPath(); c.rect(-10, -10, 1020, spring + 10 - (-10)); c.arc(500, spring, rad, Math.PI, 0, false); c.lineTo(1010, -10); c.fill('evenodd');
        // arch ring (keystone band)
        c.strokeStyle = mixc(P.stoneHi, P.stoneDk, tone * .45); c.lineWidth = 22 * L.s; c.beginPath(); c.arc(500, spring, rad - 11 * L.s, Math.PI, 0); c.stroke(); c.strokeStyle = rgba(N ? '#000000' : '#4a4660', .35); c.lineWidth = 2 * L.s; c.beginPath(); c.arc(500, spring, rad - 22 * L.s, Math.PI, 0); c.stroke();
        c.strokeStyle = rgba(N ? '#000000' : '#5a5670', .25); c.lineWidth = .8; for (let a = Math.PI; a <= TAU + .01; a += Math.PI / 12) { c.beginPath(); c.moveTo(500 + Math.cos(a) * (rad - 10 * L.s), spring + Math.sin(a) * (rad - 10 * L.s)); c.lineTo(500 + Math.cos(a) * rad, spring + Math.sin(a) * rad); c.stroke(); }
        // piers
        for (const x of [L.x, R.x - pw]) { const g = c.createLinearGradient(x, 0, x + pw, 0); g.addColorStop(0, mixc(P.stoneHi, P.stoneDk, tone)); g.addColorStop(1, mixc(P.stone, P.stoneDk, tone * .8 + .2)); c.fillStyle = g; c.fillRect(x, spring, pw, L.y - spring);
          c.fillStyle = mixc(P.stoneHi, P.stoneDk, tone * .7); c.fillRect(x - 4 * L.s, spring - 6 * L.s, pw + 8 * L.s, 8 * L.s); c.fillRect(x - 6 * L.s, L.y - 14 * L.s, pw + 12 * L.s, 14 * L.s);
          c.strokeStyle = rgba(N ? '#000000' : '#5a5670', .18); for (let y = spring + 14 * L.s; y < L.y; y += 16 * L.s) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + pw, y); c.stroke(); } } }
      // crystal pillars in front of the side arcades
      for (const k of [0, 1.4, 3]) for (const fx of [70, 930]) { const A = self.P(fx, self.WL, k), top = self.P(fx, 70, k).y, w = 80 * A.s;
        if (N) soft(c, A.x, (A.y + top) / 2, w * 1.8, (A.y - top) * .7, P.crystalGlow, .22);
        const g = c.createLinearGradient(A.x - w / 2, 0, A.x + w / 2, 0); g.addColorStop(0, P.crystal); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, mixc(P.crystal, '#b8b0a0', .35)); c.fillStyle = g; c.fillRect(A.x - w / 2, top, w, A.y - top);
        c.strokeStyle = rgba('#8c8270', .5); c.lineWidth = .9; for (let y = top + 18 * A.s; y < A.y; y += 26 * A.s) { c.beginPath(); c.moveTo(A.x - w / 2, y); c.lineTo(A.x + w / 2, y); c.stroke(); c.beginPath(); c.moveTo(A.x - w / 2, y + 4 * A.s); c.lineTo(A.x + w / 2, y + 4 * A.s); c.stroke(); }
        c.beginPath(); c.moveTo(A.x - w * .2, top); c.lineTo(A.x - w * .2, A.y); c.moveTo(A.x + w * .22, top); c.lineTo(A.x + w * .22, A.y); c.stroke();
        c.fillStyle = mixc(P.stoneHi, P.stoneDk, .4); c.fillRect(A.x - w * .65, A.y - 20 * A.s, w * 1.3, 20 * A.s); c.fillRect(A.x - w * .6, top - 14 * A.s, w * 1.2, 14 * A.s); }
      const T = self.P(500, self.WL, 3.2); drawTorii(c, 500, T.y, 190 * T.s, 175 * T.s, P.red, '#2a0c0a');
      c.fillStyle = 'rgba(0,0,0,.0)'; }, .5);
    B.upper = upper;
    // pre-flipped, darkened reflection of the architecture
    B.refl = document.createElement('canvas'); B.refl.width = upper.width; B.refl.height = upper.height; { const c = B.refl.getContext('2d'), k = S.k;
      c.setTransform(1, 0, 0, -1, 0, 2 * self.WL * k); c.drawImage(upper, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = rgba(P.water, N ? .55 : .45); c.fillRect(0, 0, B.refl.width, B.refl.height); }
    B.water = S.layer(c => { const g = c.createLinearGradient(0, self.WL, 0, 562); g.addColorStop(0, rgba(P.waterHi, .0)); g.addColorStop(1, rgba(P.water, .55)); c.fillStyle = g; c.fillRect(0, self.WL, 1000, 162);
      c.strokeStyle = rgba(P.waterHi, .35); c.lineWidth = .8; const r = rng(7); for (let i = 0; i < 70; i++) { const y = self.WL + 4 + Math.pow(r(), 1.4) * 160, x = r() * 1000, w = 10 + r() * 60 * (y - self.WL) / 80; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); } }, .4);
    B.vig = S.layer(c => { const g = c.createRadialGradient(500, 300, 180, 500, 300, 620); g.addColorStop(0, rgba(P.vig, 0)); g.addColorStop(1, rgba(P.vig, N ? .6 : .25)); c.fillStyle = g; c.fillRect(0, 0, 1000, 562); }, 0);
    return B; },
  streams() { const T = this.P(500, this.WL, 3.2), cy = T.y - 55, L = [];
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const off = (i - 1) * 7; L.push({ col: i === 1 ? 'teal' : 'pink', pts: [{ x: 500 + side * (40 + off), y: -10 }, { x: 500 + side * (40 + off), y: 120 }, { x: 500 + side * (14 + off * .5), y: 200 }, { x: 500 + side * (6 + off * .3), y: cy }] }); }
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const off = (i - 1) * 6; L.push({ col: i === 1 ? 'teal' : 'pink', pts: [{ x: 500 + side * 520, y: 290 + off }, { x: 500 + side * 330, y: 300 + off }, { x: 500 + side * 200, y: 340 + off }, { x: 500 + side * 40, y: cy + 8 + off * .4 }] }); }
    return L; },
  draw(S, c, B, th, t) { const N = th === 'night', P = this.pal[th], WL = this.WL, k = S.k;
    S.blit(c, B.upper);
    // rippled reflection, sliced in rows
    const rows = 60, H = 562 - WL; for (let i = 0; i < rows; i++) { const y = WL + i * H / rows, h = H / rows + .5, d = (y - WL) / H, off = Math.sin(t * 2.1 + i * .55) * (1 + d * 5);
      c.drawImage(B.refl, 0, y * k, B.refl.width, h * k, off, y, 1000, h); }
    S.blit(c, B.water);
    const T = this.P(500, WL, 3.2), cy = T.y - 55;
    // streams (and faint mirrored copies)
    const L = this.streams(); for (const mirror of [false, true]) { c.save(); if (mirror) { c.translate(0, 2 * WL); c.scale(1, -1); c.globalAlpha = .25; c.beginPath(); c.rect(0, WL, 1000, 562); c.clip(); }
      for (const s of L) { c.strokeStyle = P[s.col]; c.lineWidth = 1.6; c.globalAlpha = mirror ? .22 : .8; c.beginPath(); c.moveTo(s.pts[0].x, s.pts[0].y); c.bezierCurveTo(s.pts[1].x, s.pts[1].y, s.pts[2].x, s.pts[2].y, s.pts[3].x, s.pts[3].y); c.stroke();
        if (!mirror) for (let q = 0; q < 2; q++) { const u = ((t * .35 + q * .5 + s.pts[0].x * .001) % 1), p = bez(s.pts[0], s.pts[1], s.pts[2], s.pts[3], u); soft(c, p.x, p.y, 8, 8, P[s.col], .9 * Math.sin(u * Math.PI)); c.fillStyle = '#fff'; c.globalAlpha = .9; c.fillRect(p.x - 1, p.y - 1, 2, 2); c.globalAlpha = .8; } }
      c.restore(); }
    // gate core pulse
    const pulse = .5 + .5 * Math.sin(t * 2.4); soft(c, 500, cy + 4, 46 + pulse * 14, 46 + pulse * 14, P.pink, N ? .45 : .35); c.fillStyle = '#ffe9f0'; c.globalAlpha = .9; c.fillRect(493, cy - 3, 14, 14); c.globalAlpha = 1;
    c.strokeStyle = P.pink; c.lineWidth = 1.2; c.strokeRect(489, cy - 7, 22, 22);
    // ripples from the gate
    for (let q = 0; q < 4; q++) { const u = ((t / 3 + q / 4) % 1), rx = 30 + u * 300, a = (1 - u) * .7; c.strokeStyle = rgba(N ? '#c8d2ff' : '#5a6a96', a); c.lineWidth = 1.2; c.beginPath(); c.ellipse(500, T.y + 6, rx, rx * .13, 0, 0, TAU); c.stroke(); }
    // floor mist
    const slow = Math.floor(t * 6) / 6; for (let i = 0; i < 8; i++) { const x = ((i * 170 + slow * 14) % 1300) - 150; soft(c, x, WL - 6 + Math.sin(i) * 6, 160, 24, P.mist, N ? .18 : .4); }
    S.blit(c, B.vig); } };

/* =========================== Plate 03: DESK ============================= */
const DESK = { W: 1000, H: 562, pad: 0, maxW: 1400,
  pal: { night: { desk0: '#1d2a52', desk1: '#0f1834', paper: '#f4ede0', paperDk: '#d9cfbd', line: '#5aaabb', pink: '#e8768f', cream: '#f2ebdd', creamDk: '#c9bfae', creamSide: '#a99f8f', navy: '#2a3762', navyDk: '#18213f', navySide: '#121a33', pk: '#f2a3b4', pkDk: '#d27d91', pkSide: '#b8687b', legend: '#55617f', stamp: '#c8402d', shadow: 'rgba(0,0,0,.35)' },
    day: { desk0: '#e9dfd6', desk1: '#dccdc2', paper: '#fffaf2', paperDk: '#e6dccb', line: '#2f8fa3', pink: '#d9577a', cream: '#fbf6ec', creamDk: '#d9d0c0', creamSide: '#bdb3a2', navy: '#2a3762', navyDk: '#1c2648', navySide: '#141c38', pk: '#f4a9ba', pkDk: '#db8399', pkSide: '#c16f84', legend: '#7a8196', stamp: '#c8402d', shadow: 'rgba(60,40,40,.22)' } },
  a: { x: 40, y: -21.5 }, b: { x: 25, y: 27 }, O: { x: 34, y: 362 },
  init() { const r = rng(31), keys = [];
    const add = (i, j, w, kind) => keys.push({ i, j, w, kind, press: 0 });
    for (let j = 0; j < 5; j++) { let i = 0; const widths = j === 4 ? [1.5, 1.25, 6, 1.25, 1.5] : j === 0 ? [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6] : [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.4];
      widths.forEach((w, n) => { const mod = n === 0 || n === widths.length - 1 || (j === 4 && n !== 2); add(i, j, w, mod ? (j === 2 && n === widths.length - 1 ? 'pink' : 'navy') : 'cream'); i += w; }); }
    for (const [i, j] of [[13.2, -1.7], [14.2, -1.7], [15.2, -1.7], [13.5, -.6], [14.5, -.6], [15.5, -.6]]) add(i, j, 1, 'navy');
    for (const [i, j] of [[16.4, 1.6], [17.4, 1.6], [16.9, 2.65], [17.9, 2.65]]) add(i, j, 1, 'pink');
    return { keys, r, next: 0, petals: [{ x: 250, y: 530, s: 12, vx: 0, vy: 0, ph: 1, spin: .4, rot: 1.2, a: .95 }] }; },
  proj(i, j) { return { x: this.O.x + i * this.a.x + j * this.b.x, y: this.O.y + i * this.a.y + j * this.b.y }; },
  bake(S, th) { const P = this.pal[th], B = {}, self = this;
    B.desk = S.layer(c => { const g = c.createLinearGradient(0, 0, 1000, 562); g.addColorStop(0, P.desk0); g.addColorStop(1, P.desk1); c.fillStyle = g; c.fillRect(0, 0, 1000, 562);
      specks(c, rng(5), 500, 280, 600, 340, 2200, th === 'night' ? '#6d7bb0' : '#a08f84', .06, 2);
      const Q = (u, v) => self.paperPt(u, v); const sh = [Q(0, 0), Q(700, 0), Q(700, 560), Q(0, 560)];
      c.fillStyle = P.shadow; c.beginPath(); sh.forEach((p, i) => i ? c.lineTo(p.x + 10, p.y + 14) : c.moveTo(p.x + 10, p.y + 14)); c.fill();
      c.fillStyle = P.paperDk; c.beginPath(); [Q(-20, 30), Q(680, 30), Q(680, 590), Q(-20, 590)].forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.fill();
      c.fillStyle = P.paper; c.beginPath(); sh.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.fill();
      c.save(); self.paperSpace(c); c.strokeStyle = P.line; c.globalAlpha = .55; c.lineWidth = 1; c.strokeRect(30, 30, 640, 500); c.restore(); }, .5);
    return B; },
  paperPt(u, v) { const ax = .88, ay = -.47, bx = .55, by = .83; return { x: 380 + u * ax + v * bx, y: 70 + u * ay + v * by }; },
  paperSpace(c) { c.transform(.88, -.47, .55, .83, 380, 70); },
  drawKey(c, k, P) { const p = this.proj(k.i, k.j), w = k.w, a = this.a, b = this.b, g = .1, h = 15 - k.press * 9;
    const ox = p.x + a.x * g * .5 + b.x * g * .5, oy = p.y + a.y * g * .5 + b.y * g * .5 + k.press * 9, A = { x: a.x * (w - g), y: a.y * (w - g) }, Bv = { x: b.x * (1 - g), y: b.y * (1 - g) };
    const top = k.kind === 'navy' ? P.navy : k.kind === 'pink' ? P.pk : P.cream, dk = k.kind === 'navy' ? P.navyDk : k.kind === 'pink' ? P.pkDk : P.creamDk, side = k.kind === 'navy' ? P.navySide : k.kind === 'pink' ? P.pkSide : P.creamSide;
    const p0 = { x: ox, y: oy }, p1 = { x: ox + A.x, y: oy + A.y }, p2 = { x: ox + A.x + Bv.x, y: oy + A.y + Bv.y }, p3 = { x: ox + Bv.x, y: oy + Bv.y };
    c.fillStyle = side; c.beginPath(); c.moveTo(p3.x, p3.y); c.lineTo(p2.x, p2.y); c.lineTo(p2.x, p2.y + h); c.lineTo(p3.x, p3.y + h); c.fill();
    c.fillStyle = dk; c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.lineTo(p2.x, p2.y + h); c.lineTo(p1.x, p1.y + h); c.fill();
    const ins = .14, q = (u, v) => ({ x: ox + A.x * u + Bv.x * v, y: oy + A.y * u + Bv.y * v - 4 });
    c.fillStyle = dk; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.lineTo(p3.x, p3.y); c.fill();
    const t0 = q(ins / w, ins), t1 = q(1 - ins / w, ins), t2 = q(1 - ins / w, 1 - ins), t3 = q(ins / w, 1 - ins);
    c.fillStyle = top; c.beginPath(); c.moveTo(t0.x, t0.y); c.lineTo(t1.x, t1.y); c.lineTo(t2.x, t2.y); c.lineTo(t3.x, t3.y); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .8; c.beginPath(); c.moveTo(t3.x, t3.y); c.lineTo(t0.x, t0.y); c.lineTo(t1.x, t1.y); c.stroke(); },
  update(S, dt, t) { const st = S.state; for (const k of st.keys) k.press = Math.max(0, k.press - dt * 7);
    if (t >= st.next) { const typing = st.keys.filter(k => k.j >= 0 && k.j <= 3 && k.i < 13); const k = typing[Math.floor(st.r() * typing.length)]; k.press = 1;
      st.next = t + (st.r() < .12 ? .55 : .12 + st.r() * .12); } },
  draw(S, c, B, th, t) { const P = this.pal[th], st = S.state;
    S.blit(c, B.desk);
    // blueprint draws itself on a 12 s loop
    const cyc = (t % 12) / 9; c.save(); this.paperSpace(c); c.lineCap = 'round';
    const prims = [ { col: P.line, w: 1.1, d: c2 => { c2.arc(330, 330, 150, Math.PI, TAU); } }, { col: P.line, w: 1.1, d: c2 => { c2.arc(330, 330, 190, Math.PI, TAU); } }, { col: P.line, w: .9, d: c2 => { c2.arc(330, 330, 232, Math.PI, TAU); } },
      { col: P.pink, w: .9, d: c2 => { c2.moveTo(60, 330); c2.lineTo(640, 330); } }, { col: P.line, w: .8, d: c2 => { c2.moveTo(330, 330); c2.lineTo(330, 70); } },
      { col: P.line, w: .8, d: c2 => { c2.moveTo(330, 330); c2.lineTo(165, 120); } }, { col: P.line, w: .8, d: c2 => { c2.moveTo(330, 330); c2.lineTo(495, 120); } },
      { col: P.pink, w: .8, d: c2 => { c2.moveTo(90, 90); c2.lineTo(620, 90); } }, { col: P.pink, w: .8, d: c2 => { c2.moveTo(560, 60); c2.lineTo(560, 500); } },
      { col: P.line, w: .9, d: c2 => { c2.rect(80, 300, 40, 60); } }, { col: P.line, w: .9, d: c2 => { c2.rect(540, 300, 40, 60); } }, { col: P.line, w: .8, d: c2 => { c2.moveTo(140, 420); c2.lineTo(520, 420); c2.moveTo(140, 412); c2.lineTo(140, 428); c2.moveTo(520, 412); c2.lineTo(520, 428); } } ];
    prims.forEach((p, i) => { const s = clamp(cyc * prims.length - i); if (s <= 0) return; c.strokeStyle = p.col; c.lineWidth = p.w * 1.7; c.globalAlpha = 1; c.setLineDash([1000 * s, 1000]); c.beginPath(); p.d(c); c.stroke(); });
    c.setLineDash([]);
    if (cyc > 1.02) { const s = sstep((cyc - 1.02) * 6), sc = lerp(1.6, 1, s); c.save(); c.translate(80, 470); c.scale(sc, sc); c.globalAlpha = s * .9; c.strokeStyle = P.stamp; c.lineWidth = 2.4; c.strokeRect(-20, -20, 40, 40);
      c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.moveTo(-12, 0); c.lineTo(12, 0); c.stroke(); c.restore(); }
    c.restore();
    // keys, painter's order by screen y
    const ks = [...st.keys].sort((A, Bk) => this.proj(A.i, A.j).y - this.proj(Bk.i, Bk.j).y + (A.j - Bk.j) * .01);
    for (const k of ks) this.drawKey(c, k, P);
    const p = st.petals[0]; p.rot = 1.2 + Math.sin(t * .8) * .25; drawPetal(c, p, 0, '#f6b3c4', '#e48ba3'); } };

/* =========================== Plate 04: VIADUCT ========================== */
const VIA = { W: 1000, H: 562, pad: 0, maxW: 1400, HZ: 300,
  pal: { night: { sky0: '#070d22', sky1: '#1a2550', glow: '#5a4a78', city: '#1d2548', sea: '#0b1330', seaHi: '#2a3a6a', via: '#1a2142', viaTop: '#6470a0', tower: '#252e54', beam: '#fff1cf', pulse: '#7fd6e3', pulse2: '#f49ab3', lamp: '#ffcf8a', vig: '#02040b' },
    day: { sky0: '#efe4ec', sky1: '#f8e4dc', glow: '#ffdcc6', city: '#bdb8d2', sea: '#d8dceb', seaHi: '#f6f6fb', via: '#a9a5bf', viaTop: '#efebf0', tower: '#8b88a8', beam: '#ffffff', pulse: '#2f9fb2', pulse2: '#d9577a', lamp: '#ffffff', vig: '#b8a0ad' } },
  P0: { x: -40, y: 540 }, P1: { x: 300, y: 400 }, P2: { x: 560, y: 320 }, P3: { x: 780, y: 304 },
  at(t) { const p = bez(this.P0, this.P1, this.P2, this.P3, t), w = lerp(92, 8, Math.pow(t, .62)); return { x: p.x, y: p.y, w }; },
  init() { const r = rng(41); return { stars: makeStars(r, 90, 1000, 260) }; },
  bake(S, th) { const N = th === 'night', P = this.pal[th], B = {}, self = this;
    B.bg = S.layer(c => { const g = c.createLinearGradient(0, 0, 0, self.HZ); g.addColorStop(0, P.sky0); g.addColorStop(.8, P.sky1); g.addColorStop(1, P.glow); c.fillStyle = g; c.fillRect(0, 0, 1000, self.HZ + 2);
      specks(c, rng(6), 500, 150, 560, 180, 1200, N ? '#6d7bb0' : '#ffffff', .07, 2);
      paintFuji(c, { cx: 250, top: 196, pl: 10, sL: 220, sR: 240, base: 300, k: 100, P: { fuji0: N ? '#2c3866' : '#a3a6c8', fuji1: N ? '#1a2248' : '#cfc6da', fujiShade: N ? '#10163a' : '#8488b0', snow: N ? '#cfd6ea' : '#ffffff', snowShade: N ? '#7f8bb3' : '#d5dbec', gully: N ? '#c7cfe6' : '#ffffff' }, seed: 44, snowDepth: 30 });
      const r = rng(8); c.fillStyle = P.city; let x = 0; while (x < 1000) { const w = 8 + r() * 18, h = 6 + r() * 26 * Math.exp(-Math.pow((x - 300) / 300, 2)); c.fillRect(x, self.HZ - h, w, h + 1); x += w + r() * 2; }
      const s = c.createLinearGradient(0, self.HZ, 0, 562); s.addColorStop(0, P.seaHi); s.addColorStop(.25, P.sea); s.addColorStop(1, P.sea); c.fillStyle = s; c.fillRect(0, self.HZ, 1000, 262);
      c.strokeStyle = rgba(P.seaHi, .5); c.lineWidth = .8; for (let i = 0; i < 90; i++) { const y = self.HZ + 3 + Math.pow(r(), 1.6) * 260, xx = r() * 1000, w = 6 + (y - self.HZ) * .4 * r(); c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + w, y); c.stroke(); }
      // lighthouse / dispatch tower
      c.fillStyle = P.tower; c.beginPath(); c.moveTo(780, 306); c.lineTo(812, 306); c.lineTo(804, 168); c.lineTo(788, 168); c.fill(); c.fillRect(782, 156, 28, 12); c.fillRect(790, 140, 12, 16); c.fillStyle = '#d8432e'; c.fillRect(788, 200, 16, 6); c.fillRect(786, 240, 20, 6);
      const cl = rng(9); for (let i = 0; i < 16; i++) { const x = cl() * 1000, y = 286 + cl() * 14; soft(c, x, y, 80 + cl() * 120, 6 + cl() * 6, N ? '#4a5585' : '#ffffff', N ? .35 : .7); } }, .5);
    B.via = S.layer(c => { const n = 120, A = []; for (let i = 0; i <= n; i++) A.push(self.at(i / n));
      for (let i = 1; i < n; i += 5) { const a = A[i], g = c.createLinearGradient(0, a.y, 0, a.y + (562 - a.y) * .8); g.addColorStop(0, P.via); g.addColorStop(1, rgba(N ? '#0b1330' : '#d8dceb', 0)); c.fillStyle = g; c.fillRect(a.x - a.w * .09, a.y + a.w * .18, a.w * .18, (562 - a.y) * .8); }
      c.fillStyle = P.via; c.beginPath(); A.forEach((a, i) => i ? c.lineTo(a.x, a.y + a.w * .22) : c.moveTo(a.x, a.y + a.w * .22)); for (let i = n; i >= 0; i--) c.lineTo(A[i].x, A[i].y - a0(A[i])); c.fill();
      function a0(a) { return a.w * .1; }
      c.fillStyle = P.viaTop; c.beginPath(); A.forEach((a, i) => i ? c.lineTo(a.x, a.y - a.w * .1) : c.moveTo(a.x, a.y - a.w * .1)); for (let i = n; i >= 0; i--) c.lineTo(A[i].x + A[i].w * .02, A[i].y - A[i].w * .1 - Math.max(.8, A[i].w * .06)); c.fill();
      c.strokeStyle = P.via; c.lineWidth = 1; c.beginPath(); A.forEach((a, i) => i ? c.lineTo(a.x, a.y + a.w * .06) : c.moveTo(a.x, a.y + a.w * .06)); c.stroke(); }, .4);
    B.vig = S.layer(c => { const g = c.createRadialGradient(500, 280, 180, 500, 280, 640); g.addColorStop(0, rgba(P.vig, 0)); g.addColorStop(1, rgba(P.vig, N ? .55 : .2)); c.fillStyle = g; c.fillRect(0, 0, 1000, 562); }, 0);
    return B; },
  draw(S, c, B, th, t) { const N = th === 'night', P = this.pal[th];
    S.blit(c, B.bg); if (N) { drawStars(c, S.state.stars, t); const r = rng(77); c.save(); for (let i = 0; i < 70; i++) { const x = r() * 1000, y = 288 + r() * 12, ph = r() * 9; c.globalAlpha = .4 + .4 * Math.sin(t * 1.5 + ph); c.fillStyle = r() < .8 ? '#ffcf8a' : '#cfe2ff'; c.fillRect(x, y, 1.6, 1.6); } c.restore();
      c.fillStyle = '#ffd9a0'; for (let i = 0; i < 6; i++) { c.globalAlpha = (Math.sin(t * .7 + i * 2) > -.3) ? .8 : .15; c.fillRect(793, 178 + i * 18, 4, 5); } c.globalAlpha = 1; }
    // lighthouse beam sweeping
    const ang = t * .9; if (N) { c.save(); c.translate(796, 162); c.rotate(Math.sin(ang) * .9 + Math.PI); const g = c.createLinearGradient(0, 0, 420, 0); g.addColorStop(0, 'rgba(255,241,207,.55)'); g.addColorStop(1, 'rgba(255,241,207,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(420, -36); c.lineTo(420, 36); c.closePath(); c.fill(); c.restore(); }
    const cron = 4, k = Math.floor(t / cron), arrive = (t % cron) / cron;
    soft(c, 796, 162, 14 + (arrive < .15 ? 20 * (1 - arrive / .15) : 0), 14, P.beam, N ? .9 : .6);
    // reflection of the tower lamp on the sea
    c.fillStyle = rgba(N ? P.lamp : '#ffffff', N ? .35 : .5); for (let i = 0; i < 14; i++) { const y = 310 + i * 10, w = 6 + i * 2 + Math.sin(t * 3 + i) * 4; c.fillRect(796 - w / 2, y, w, 1.6); }
    S.blit(c, B.via);
    // signal lamps light as each courier passes
    const sig = [.1, .22, .34, .46, .58, .7, .82, .93];
    const couriers = [0, 1, 2].map(q => ((t / cron - q * .34) % 1 + 1) % 1);
    for (const sv of sig) { const a = this.at(sv); let lit = 0; for (const u of couriers) { const d = u - sv; if (d > 0 && d < .12) lit = Math.max(lit, 1 - d / .12); }
      c.fillStyle = P.via; c.fillRect(a.x - .6, a.y - a.w * .1 - a.w * .7, 1.2, a.w * .7); soft(c, a.x, a.y - a.w * .8, 4 + a.w * .3, 4 + a.w * .3, lit > 0 ? P.pulse2 : P.lamp, N ? .25 + .7 * lit : .3 + .6 * lit); }
    for (const [q, u] of couriers.entries()) { const e = sstep(u), a = this.at(e), b = this.at(Math.max(0, e - .04)); const col = q % 2 ? P.pulse2 : P.pulse;
      soft(c, a.x, a.y - a.w * .25, a.w * 1.4 + 6, a.w * .5 + 4, col, N ? .55 : .4); c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = Math.max(1.6, a.w * .22); c.beginPath(); c.moveTo(b.x, b.y - a.w * .22); c.lineTo(a.x, a.y - a.w * .22); c.stroke(); }
    S.blit(c, B.vig); } };


/* ----------------------------- Scheduler -------------------------------- */
const DEFS = { hero: HERO, footer: FOOT, pagoda: PAGODA, vault: VAULT, desk: DESK, viaduct: VIA };
const mounted = new Set();
let raf = 0, t0 = 0, mix = 0, mixFrom = 0, mixTo = 0, mixStart = 0, themeKnown = false;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const idle = cb => (typeof requestIdleCallback === 'function' ? requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 600));

function tick(now) {
  raf = 0;
  if (!mounted.size) return;
  const still = reducedMotion(), t = still ? 7 : (now - t0) / 1000;
  if (mix !== mixTo) { const u = still ? 1 : clamp((now - mixStart) / 1600); mix = lerp(mixFrom, mixTo, u); if (u >= 1) mix = mixTo; }
  for (const R of mounted) if (R.visible) {
    R.render(t, mix);
    if (!R.prebaked) { R.prebaked = true; idle(() => { if (mounted.has(R)) R.get(mixTo >= .5 ? 'night' : 'day'); }); }
  }
  raf = requestAnimationFrame(tick);
}
const start = () => { if (!raf) { if (!t0) t0 = performance.now(); raf = requestAnimationFrame(tick); } };

/** Switch every mounted scene to night (dark) or day (light). The first call snaps; later calls fade over 1.6 s. */
export function setPaintedTheme(dark) {
  // First call: trust the class the inline <head> script already set, so a saved
  // light theme does not fade in from night while React state catches up.
  if (!themeKnown) { themeKnown = true; mix = mixFrom = mixTo = document.documentElement.classList.contains('dark') ? 0 : 1; return; }
  const target = dark ? 0 : 1;
  if (target === mixTo) return;
  mixFrom = mix; mixTo = target; mixStart = performance.now(); start();
}

/** Paint and animate a scene into a canvas. Returns a cleanup function. */
export function mountPaintedScene(canvas, name) {
  const def = DEFS[name]; if (!def) throw new Error(`Unknown painted scene: ${name}`);
  const R = new Runner(canvas, def);
  R.visible = false;
  const io = new IntersectionObserver(es => { for (const e of es) R.visible = e.isIntersecting; if (R.visible) start(); }, { rootMargin: '30% 0px' });
  io.observe(canvas);
  let rz = 0; const ro = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (R.resize()) start(); }, 150); });
  ro.observe(canvas);
  mounted.add(R); start();
  return () => { mounted.delete(R); io.disconnect(); ro.disconnect(); clearTimeout(rz); R.baked = {}; R.buf = null; };
}
