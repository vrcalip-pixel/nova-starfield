// The sky: one fixed canvas behind every page, and the site's single animation loop.
// Layers, back to front: a pre-rendered deep field (tileable), a pre-rendered spiral galaxy
// that rotates slowly, drifting stars that link to the pointer, and on the home page the four
// track constellations, which assemble as you scroll and then flip to ink on paper.
// Performance rules (CLAUDE.md): one loop, pre-rendered layers, device pixel ratio capped at 2.
import { $, $$, clamp, lerp, ease, reduce, ptr, pan, fx, view } from './state.js';
import { SHAPES, TRACKS, PERSONA } from '../data/site.js';
import { animAvatars } from './agent.js';
import { HF, hfTick } from './hands.js';

let cv, cx, W = 0, H = 0, D = 1; const S = [];
let GX = null, BK = null, bkW = 0, bkH = 0, rot = 0;
let drag = null, recentering = false, lastFar = false;
const SHOOT = [];
const PAPER = '244,230,218';
// Seeded random numbers, so the galaxy looks the same on every visit.
const rnd = ((s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(20261119);
const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 0.577;
function sprite(rgb, size = 128) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.35, `rgba(${rgb},.35)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, size, size); return c; }
const SP = { blue: sprite('90,130,255'), vio: sprite('150,110,255'), pink: sprite('255,95,150'), teal: sprite('80,220,200'), warm: sprite('255,200,140'), white: sprite('255,255,255'), mint: sprite('118,240,201'), black: sprite('0,0,0') };

function size() {
  D = Math.min(devicePixelRatio || 1, 2); W = cv.width = Math.round(innerWidth * D); H = cv.height = Math.round(innerHeight * D);
  if (!GX) GX = buildGalaxy(); if (!BK || bkW !== W || Math.abs(bkH - H) > 120 * D) { BK = buildBack(); bkW = W; bkH = H; }
  if (!S.length) {
    const n = innerWidth < 760 ? 90 : 190;
    for (let i = 0; i < n; i++) S.push({ x: Math.random(), y: Math.random(), z: Math.random(), vx: (Math.random() - 0.5) * 0.00012, vy: (Math.random() - 0.5) * 0.00012 });
    SHAPES.forEach((sh, t) => sh.pts.forEach((p, j) => S.push({ x: Math.random(), y: Math.random(), z: 1, vx: (Math.random() - 0.5) * 0.0001, vy: (Math.random() - 0.5) * 0.0001, t, j })));
  }
}

// The spiral galaxy, drawn once into its own canvas (about 65,000 particles on desktop, 30,000 on phones).
function buildGalaxy() {
  const mob = innerWidth < 760, N = mob ? 1100 : 1800, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), h = N / 2, R = h * 0.95;
  const at = (r, t) => [h + Math.cos(t) * r * R, h + Math.sin(t) * r * R];
  const blob = (sp, r, t, rad, a) => { const [px, py] = at(r, t); x.globalAlpha = a; x.drawImage(sp, px - rad, py - rad, 2 * rad, 2 * rad); };
  const dot = (r, t, col, a, sz) => { const [px, py] = at(r, t); x.globalAlpha = clamp(a); x.fillStyle = col; x.fillRect(px, py, sz, sz); };
  const arm = (r, off = 0) => Math.log(Math.max(r, 0.02) / 0.05) * 2.5 + (rnd() < 0.5 ? 0 : Math.PI) + off;
  const rr = () => Math.min(0.98, -Math.log(1 - rnd() * 0.96) * 0.24 + 0.03);
  x.globalCompositeOperation = 'lighter';
  blob(SP.vio, 0, 0, R, 0.10); blob(SP.blue, 0, 0, R * 0.7, 0.14); blob(SP.warm, 0, 0, R * 0.6, 0.3); blob(SP.white, 0, 0, R * 0.42, 0.1);
  for (let i = 0; i < 760; i++) { const r = rr(), k = rnd(); blob(k < 0.5 ? SP.blue : k < 0.75 ? SP.vio : k < 0.9 ? SP.teal : SP.warm, r, arm(r) + gauss() * 0.16, R * (0.03 + rnd() * 0.07), 0.04 + rnd() * 0.05); }
  const n = mob ? 30000 : 65000;
  for (let i = 0; i < n * 0.25; i++) { const r = rr(); dot(r, rnd() * 6.283, '#ffe9c8', 0.10 + rnd() * 0.25 * (1 - r), 0.6 + rnd() * 0.8); }
  for (let i = 0; i < n * 0.6; i++) { const r = rr(); dot(r + gauss() * 0.015, arm(r) + gauss() * 0.27 * (0.5 + r), rnd() < 0.7 ? '#cfdcff' : '#ffffff', (0.15 + rnd() * 0.5) * (1.05 - r), 0.6 + rnd()); }
  for (let i = 0; i < n * 0.15; i++) { dot(Math.abs(gauss()) * 0.07, rnd() * 6.283, '#ffdfae', 0.25 + rnd() * 0.4, 0.7 + rnd() * 0.9); }
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 230; i++) { const r = 0.2 + rnd() * 0.7; blob(SP.black, r, arm(r, -0.3) + gauss() * 0.07, R * (0.012 + rnd() * 0.03), 0.12 + rnd() * 0.22); }
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 150; i++) { const r = 0.15 + rnd() * 0.7; blob(SP.pink, r, arm(r, 0.05) + gauss() * 0.08, R * (0.006 + rnd() * 0.014), 0.35 + rnd() * 0.4); }
  for (let i = 0; i < 260; i++) { const r = rr(); blob(SP.white, r, arm(r) + gauss() * 0.2, R * (0.003 + rnd() * 0.006), 0.5 + rnd() * 0.5); }
  const g = x.createRadialGradient(h, h, 0, h, h, R * 0.34); g.addColorStop(0, 'rgba(255,246,226,1)'); g.addColorStop(0.18, 'rgba(255,222,170,.7)'); g.addColorStop(0.5, 'rgba(255,180,120,.16)'); g.addColorStop(1, 'rgba(255,160,110,0)'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, N, N);
  if ('filter' in x) { const t = document.createElement('canvas'); t.width = t.height = N; t.getContext('2d').drawImage(c, 0, 0); x.filter = `blur(${Math.round(N / 110)}px)`; x.globalAlpha = 0.6; x.drawImage(t, 0, 0); x.filter = 'none'; }
  x.globalAlpha = 1; return c;
}
// The deep-field background, drawn once and tiled so the sky can be dragged without an edge.
function buildBack() {
  const c = document.createElement('canvas'); c.width = W; c.height = Math.round(H * 1.25); const x = c.getContext('2d'); x.fillStyle = '#07060e'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter';
  const cols = [SP.blue, SP.vio, SP.teal, SP.warm];
  for (let i = 0; i < 12; i++) { const r = W * (0.2 + rnd() * 0.25), bx = rnd() * c.width, by = rnd() * c.height; x.globalAlpha = 0.03 + rnd() * 0.035; for (const ox of [-c.width, 0, c.width]) for (const oy of [-c.height, 0, c.height]) x.drawImage(cols[i % 4], bx + ox - r, by + oy - r, 2 * r, 2 * r); }
  const T = ['155,176,255', '170,191,255', '202,215,255', '248,247,255', '255,244,234', '255,210,161'], n = Math.round(c.width * c.height / (D * D) / 850);
  for (let i = 0; i < n; i++) { const sz = Math.pow(rnd(), 6) * 1.6 + 0.35; x.globalAlpha = 0.25 + rnd() * 0.65; x.fillStyle = `rgb(${T[Math.floor(rnd() * T.length)]})`; x.beginPath(); x.arc(rnd() * c.width, rnd() * c.height, sz * D, 0, 7); x.fill(); }
  for (let i = 0; i < 6; i++) { const px = (0.06 + rnd() * 0.88) * c.width, py = (0.06 + rnd() * 0.88) * c.height, r = (6 + rnd() * 11) * D; x.globalAlpha = 0.8; x.drawImage(SP.white, px - r, py - r, 2 * r, 2 * r); x.globalAlpha = 0.3; x.strokeStyle = '#dfe6ff'; x.lineWidth = D * 0.7; x.beginPath(); x.moveTo(px - r * 1.6, py); x.lineTo(px + r * 1.6, py); x.moveTo(px, py - r * 1.6); x.lineTo(px, py + r * 1.6); x.stroke(); }
  for (let i = 0; i < 7; i++) { x.save(); x.translate((0.05 + rnd() * 0.9) * c.width, (0.05 + rnd() * 0.9) * c.height); x.rotate(rnd() * 3); x.scale(1, 0.35); const r = (8 + rnd() * 14) * D; x.globalAlpha = 0.35; x.drawImage(SP.warm, -r, -r, 2 * r, 2 * r); x.restore(); }
  return c;
}

// Where constellation t sits at story position seg: [centre x, centre y, radius].
// A = on stage, K = parked small along the bottom, F = its place in the final chart.
function geo(t, seg) {
  const m = innerWidth < 760, mn = Math.min(W, H);
  const A = m ? [0.5 * W, 0.72 * H, mn * 0.24] : [0.72 * W, 0.56 * H, mn * 0.26];
  const K = m ? [W * (0.2 + 0.2 * t), 0.94 * H, mn * 0.04] : [W * (0.58 + 0.09 * t), 0.92 * H, mn * 0.045];
  const F = m ? [W * (t % 2 ? 0.74 : 0.26), H * (t < 2 ? 0.6 : 0.82), mn * 0.11] : [W * (t % 2 ? 0.86 : 0.62), H * (t < 2 ? 0.38 : 0.74), mn * 0.13];
  const d = ease(clamp((seg - (t + 0.82)) / 0.18)), f = ease(clamp((seg - 4) / 0.4));
  return [0, 1, 2].map((i) => lerp(lerp(A[i], K[i], d), F[i], f));
}

let lastStep = -2, lastLit = -1, lastBub = null, lastFlip = false;
// Forget what the loop last wrote into the page, so a freshly loaded page is filled in again.
export function resetSky() { lastStep = -2; lastLit = -1; lastBub = null; lastFlip = false; }

function frame() {
  requestAnimationFrame(frame); if (!W) return; animAvatars();
  fx.xp += (fx.xpT - fx.xp) * 0.025; const xp = fx.xp, xpT = fx.xpT;
  if (!drag) { if (recentering) { pan.x *= 0.88; pan.y *= 0.88; pan.vx = pan.vy = 0; if (Math.abs(pan.x) + Math.abs(pan.y) < 1) { pan.x = pan.y = 0; recentering = false; } } else { pan.x += pan.vx; pan.y += pan.vy; pan.vx *= 0.93; pan.vy *= 0.93; } }
  { const far = Math.hypot(pan.x, pan.y) > 60; if (far !== lastFar) { lastFar = far; $('#recenter').hidden = !far; } }
  if (HF.on) hfTick(performance.now());
  const px = ptr.x, py = ptr.y, moved = ptr.moved;
  const vh = innerHeight, story = $('#story'), home = view() === 'home' && !!story; let seg = -1, flip = 0, hold = 0, offY = 0;
  const prog = $('#prog');
  if (home) {
    const r = story.getBoundingClientRect(); seg = r.top > 0 ? -1 : clamp(-r.top / (r.height - vh)) * 5; offY = Math.min(0, r.bottom - vh) * D;
    const g = $('#guides').getBoundingClientRect(), out = clamp((vh * 1.6 - g.top) / (vh * 0.6)); hold = 1 - out; flip = Math.min(ease(clamp((seg - 4) / 0.35)), 1 - out);
    // html state
    const step = seg < 0 ? -1 : Math.min(4, Math.floor(seg));
    if (step !== lastStep) { lastStep = step; $$('.panel').forEach((p) => p.classList.toggle('on', +p.dataset.i === step)); $$('#idx button').forEach((b) => { const on = +b.dataset.i === step; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
    $('#idxfill').style.width = clamp(seg / 5) * 100 + '%';
    const fl = flip > 0.5; if (fl !== lastFlip) { lastFlip = fl; $('#stage').classList.toggle('flip', fl); $('#mission').style.color = fl ? 'var(--dark)' : 'var(--ink)'; }
    const mr = $('#mission').getBoundingClientRect(), mws = $$('.mw'), lit = reduce ? mws.length : Math.round(clamp((vh * 0.75 - mr.top) / (vh * 0.9)) * mws.length);
    if (lit !== lastLit) { lastLit = lit; mws.forEach((w, i) => w.classList.toggle('lit', i < lit)); }
    const gp = g.top > 0 ? 0 : clamp(-g.top / (g.height - vh)), act = gp < 0.5 ? 'nova' : 'atlas', fr = reduce ? 1 : act === 'nova' ? clamp(gp / 0.4) : clamp((gp - 0.5) / 0.4), ln = PERSONA[act].line, txt = ln.slice(0, Math.round(fr * ln.length));
    if (txt !== lastBub) {
      lastBub = txt; $('#bubble').textContent = txt; $('#fNova').classList.toggle('act', act === 'nova'); $('#fAtlas').classList.toggle('act', act === 'atlas');
      $('#gNova').dataset.force = act === 'nova' && fr > 0 && fr < 1 ? 'speaking' : 'idle'; $('#gAtlas').dataset.force = act === 'atlas' && fr > 0 && fr < 1 ? 'speaking' : 'idle';
    }
    const dh = document.documentElement.scrollHeight - vh; if (prog) prog.style.width = (dh > 0 ? scrollY / dh * 100 : 0) + '%';
  } else if (prog) prog.style.width = '0';
  // background: deep field, galaxy, then the paper flip
  const dhh = document.documentElement.scrollHeight - vh, sf = dhh > 0 ? scrollY / dhh : 0, par = moved ? [px / innerWidth - 0.5, py / vh - 0.5] : [0, 0], m = innerWidth < 760;
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#07060e'; cx.fillRect(0, 0, W, H);
  { const bw = BK.width, bh = BK.height, ox = ((pan.x * 0.6 * D - par[0] * 8 * D) % bw + bw) % bw, oy = ((pan.y * 0.6 * D - sf * H * 0.3 - par[1] * 5 * D) % bh + bh) % bh; for (const X of [ox - bw, ox]) for (const Y of [oy - bh, oy]) cx.drawImage(BK, X, Y); }
  let ga = 0.25, gs = 0.9, gsy = 0.42, gx = 0.82 * W, gy = 0.3 * H; const R0 = m ? W * 0.75 : Math.min(W * 0.38, H * 0.7);
  if (home) {
    const hp = ease(clamp(scrollY / $('#hero').offsetHeight)); ga = 1 - hp * 0.88; gs = 1 + hp * 1.4; gsy = lerp(0.42, 0.7, hp); gx = (m ? 0.5 : 0.66) * W; gy = ((m ? 0.27 : 0.46) - hp * 0.1) * H;
    const c = $('#cta').getBoundingClientRect(), ca = ease(clamp((vh - c.top) / (vh * 0.7)));
    if (ca > 0) { ga = lerp(ga, 0.95, ca); gs = lerp(gs, 1, ca); gsy = lerp(gsy, 0.42, ca); gx = lerp(gx, 0.5 * W, ca); gy = lerp(gy, (c.top + Math.min(240, vh * 0.28)) * D, ca); }
    ga *= 1 - flip; ga = Math.max(ga, 0.4 * xp * (1 - flip));
  }
  if (ga > 0.01) { cx.save(); cx.globalAlpha = ga; cx.globalCompositeOperation = 'lighter'; cx.translate(gx - par[0] * 14 * D + pan.x * D, gy - par[1] * 10 * D + pan.y * D); cx.rotate(-0.38); cx.scale(1, gsy); cx.rotate(rot); const r = R0 * gs * (1 + 0.06 * xp); cx.drawImage(GX, -r, -r, 2 * r, 2 * r); if (xp > 0.01) { cx.globalAlpha = Math.min(1, ga + 0.3) * 0.5 * xp; cx.drawImage(GX, -r, -r, 2 * r, 2 * r); } cx.restore(); }
  if (!reduce) rot += 0.0004 + 0.0005 * xp;
  if (xp > 0.01) {
    const t = performance.now() / 1000, rad = Math.max(W, H) * 0.6; cx.globalCompositeOperation = 'lighter';
    [SP.teal, SP.vio, SP.pink, SP.blue].forEach((sp, i) => { cx.globalAlpha = 0.13 * xp; const x = W * (0.5 + 0.42 * Math.cos(t * 0.07 + i * 2.1)), y = H * (0.5 + 0.36 * Math.sin(t * 0.09 + i * 1.7)); cx.drawImage(sp, x - rad, y - rad, 2 * rad, 2 * rad); });
    if (!reduce && xpT && Math.random() < 0.02 && SHOOT.length < 4) { const a = Math.PI * (0.62 + Math.random() * 0.2), v = (900 + Math.random() * 700) * D; SHOOT.push({ x: W * (0.25 + Math.random() * 0.85), y: -20 * D, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.7 + Math.random() * 0.5, len: (140 + Math.random() * 120) * D }); }
    for (let i = SHOOT.length - 1; i >= 0; i--) { const s = SHOOT[i]; s.life += 1 / 60; s.x += s.vx / 60; s.y += s.vy / 60; const k = Math.sin(Math.PI * clamp(s.life / s.max)), n = Math.hypot(s.vx, s.vy), tx = s.x - s.vx / n * s.len, ty = s.y - s.vy / n * s.len, g = cx.createLinearGradient(s.x, s.y, tx, ty); g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(0.3, `rgba(170,220,255,${k * 0.5})`); g.addColorStop(1, 'rgba(170,220,255,0)'); cx.globalAlpha = xp; cx.strokeStyle = g; cx.lineWidth = 2 * D; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(tx, ty); cx.stroke(); cx.globalAlpha = k * xp; cx.drawImage(SP.white, s.x - 8 * D, s.y - 8 * D, 16 * D, 16 * D); if (s.life > s.max) SHOOT.splice(i, 1); }
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
  }
  if (flip > 0) { cx.globalAlpha = flip; cx.fillStyle = `rgb(${PAPER})`; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
  const ink = flip > 0.5, sc = ink ? '30,22,50' : '236,233,246';
  if (flip > 0) {
    const gx = m ? 0.5 * W : 0.74 * W, gy = (m ? 0.71 * H : 0.56 * H) + offY, R = Math.min(W, H) * (m ? 0.42 : 0.46); cx.strokeStyle = `rgba(30,22,50,${0.13 * flip})`; cx.lineWidth = D;
    for (let i = 1; i <= 4; i++) { cx.beginPath(); cx.arc(gx, gy, R * i / 4, 0, 7); cx.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cx.beginPath(); cx.moveTo(gx + Math.cos(a) * R * 0.25, gy + Math.sin(a) * R * 0.25); cx.lineTo(gx + Math.cos(a) * R, gy + Math.sin(a) * R); cx.stroke(); }
  }
  const mx = px * D, my = py * D, near = [], G = home && seg >= 0 ? SHAPES.map((_, t) => geo(t, seg)) : null, P = [[], [], [], []];
  for (const s of S) {
    if (!reduce) { s.x += s.vx; s.y += s.vy; if (s.x < 0) s.x = 1; if (s.x > 1) s.x = 0; if (s.y < 0) s.y = 1; if (s.y > 1) s.y = 0; }
    let x = ((s.x * W + pan.x * 0.85 * D) % W + W) % W, y = ((s.y * H + pan.y * 0.85 * D) % H + H) % H, r = (0.6 + s.z * 1.5) * D, al = 0.3 + s.z * 0.6, col = s.z > 0.82 && !ink ? '118,240,201' : sc;
    if (s.t != null && G) {
      const a = ease(clamp((seg - s.t) / 0.45)) * hold, [gx, gy, gr] = G[s.t], p = SHAPES[s.t].pts[s.j];
      x = lerp(x, gx + p[0] * gr, a); y = lerp(y, gy + p[1] * gr + offY, a); r = lerp(r, 3.2 * D, a); al = lerp(al, 1, a); if (a > 0.3) { col = ink ? '30,22,50' : '118,240,201'; if (!ink) { cx.globalAlpha = 0.45 * a; cx.drawImage(SP.mint, x - r * 5, y - r * 5, r * 10, r * 10); cx.globalAlpha = 1; } } P[s.t][s.j] = [x, y, a];
    } else if (ink) al *= 0.45;
    s.px = x; s.py = y;
    if (moved) { const d = Math.hypot(x - mx, y - my); if (d < 190 * D) near.push([s, d]); }
    cx.fillStyle = `rgba(${col},${al})`; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
  }
  if (G) SHAPES.forEach((sh, t) => {
    const pts = P[t]; if (!pts[0] || pts[0][2] < 0.02) return; const a = pts[0][2], cur = Math.floor(seg) === t && seg < 4, prg = a * sh.e.length;
    cx.lineWidth = (cur || ink ? 1.4 : 1) * D; cx.strokeStyle = ink ? `rgba(30,22,50,${0.75 * a})` : cur ? `rgba(118,240,201,${0.85 * a})` : `rgba(255,198,163,${0.55 * a})`;
    sh.e.forEach(([i, j], k) => { const u = clamp(prg - k); if (u <= 0) return; const A = pts[i], B = pts[j]; cx.beginPath(); cx.moveTo(A[0], A[1]); cx.lineTo(lerp(A[0], B[0], u), lerp(A[1], B[1], u)); cx.stroke(); });
    const f = clamp((seg - 4.15) / 0.3) * hold; if (f > 0) { const [gx, gy, gr] = G[t]; cx.fillStyle = `rgba(30,22,50,${f})`; cx.font = `500 ${15 * D}px "Space Grotesk",sans-serif`; cx.textAlign = 'center'; cx.fillText(TRACKS[t], gx, gy + gr + 26 * D + offY); }
  });
  near.sort((a, b) => a[1] - b[1]).slice(0, 7).forEach(([s, d], i, arr) => {
    const a = 1 - d / (190 * D); cx.lineWidth = D; cx.strokeStyle = ink ? `rgba(30,22,50,${a * 0.5})` : `rgba(255,198,163,${a * 0.7})`; cx.beginPath(); cx.moveTo(mx, my); cx.lineTo(s.px, s.py); cx.stroke();
    if (i) { const p = arr[i - 1][0]; cx.strokeStyle = ink ? `rgba(30,22,50,${a * 0.3})` : `rgba(118,240,201,${a * 0.45})`; cx.beginPath(); cx.moveTo(p.px, p.py); cx.lineTo(s.px, s.py); cx.stroke(); }
  });
  if (near.length) { cx.fillStyle = ink ? '#1e1632' : '#ffc6a3'; cx.beginPath(); cx.arc(mx, my, 3.5 * D, 0, 7); cx.fill(); }
}

export const recenter = () => { recentering = true; };

// Starts the sky. Runs once; the canvas then stays in place between pages.
export function initSky() {
  cv = $('#cosmos'); cx = cv.getContext('2d');
  addEventListener('resize', size);
  // Drag the sky with the mouse (home page only, and never when the press starts on a control).
  // Touch: a sideways swipe on the hero or the closing galaxy grabs the sky (up-and-down still scrolls
  // the page; see `touch-action` in global.css). Keyboard: Shift + arrow keys, below.
  addEventListener('pointerdown', (e) => {
    if (view() !== 'home' || !e.target.closest) return;
    if (e.pointerType === 'mouse' ? e.button !== 0 : !e.target.closest('.hero,.cta')) return;
    if (e.target.closest('a,button,input,textarea,select,label,.agent,.drawer,.modal,header,.xbar')) return;
    drag = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false }; recentering = false;
  });
  addEventListener('pointermove', (e) => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = true;
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; document.body.classList.add('dragging'); getSelection()?.removeAllRanges(); }
      if (drag.moved) { pan.vx = e.clientX - (drag.lx ?? e.clientX); pan.vy = e.clientY - (drag.ly ?? e.clientY); drag.lx = e.clientX; drag.ly = e.clientY; pan.x = drag.px + dx; pan.y = drag.py + dy; }
    }
  });
  const endDrag = () => { drag = null; document.body.classList.remove('dragging'); };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  // Keyboard equivalent of dragging: Shift + arrow keys nudge the sky, with the same glide as a drag.
  addEventListener('keydown', (e) => {
    if (!e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || view() !== 'home') return;
    const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
    if (e.target.closest?.('input,textarea,select,[contenteditable],.agent,.drawer,.modal')) return;
    e.preventDefault(); recentering = false;
    if (reduce) { pan.x += d[0] * 60; pan.y += d[1] * 60; } else { pan.vx += d[0] * 9; pan.vy += d[1] * 9; }
  });
  size(); frame();
}
