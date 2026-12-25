'use strict';
/* ============================================================
   AVALORIE WORLD — núcleo gráfico
   ============================================================ */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const PI = Math.PI, TAU = PI * 2;
const { sin, cos, abs, min, max, floor, ceil, sqrt, atan2, hypot, pow, round, exp } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
let RND = Math.random; // trocado por um gerador com semente ao montar o mundo da dupla
const rand = (a = 1, b) => b === undefined ? RND() * a : a + RND() * (b - a);
const pick = a => a[floor(RND() * a.length)];
const chance = p => RND() < p;
const fmt = n => floor(n).toLocaleString('pt-BR');
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- Cores ---------- */
const PAL = { night: '#0b1633', royal: '#1e3a8a', cream: '#fff8e7', gold: '#f6c453', red: '#ef4444', cyan: '#38bdf8' };
const FW_COLS = ['#ffd97a', '#fff0c2', '#6fd0ff', '#ff8f7a', '#c9a2ff'];
const CONF = ['#f6c453', '#ef4444', '#38bdf8', '#fff8e7', '#c9a2ff', '#5bd6a0'];
const _hx = {};
function hex(c) { return _hx[c] || (_hx[c] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]); }
const _ra = new Map();
function rgba(c, a) { a = round(a * 50) / 50; const k = c + a; let v = _ra.get(k); if (!v) { const h = hex(c); v = `rgba(${h[0]},${h[1]},${h[2]},${a})`; _ra.set(k, v); } return v; }
function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + [0, 1, 2].map(i => round(lerp(A[i], B[i], t)).toString(16).padStart(2, '0')).join(''); }
const _sh = new Map();
function shade(c, t) { const k = c + t; let v = _sh.get(k); if (!v) { v = t < 0 ? mix(c, '#0a0f2a', -t) : mix(c, '#fff6de', t); _sh.set(k, v); } return v; }

/* ---------- Canvas e enquadramento ---------- */
const canvas = $('#game');
const ctx = canvas.getContext('2d', { alpha: false });
const hasTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let isTouch = hasTouch; // recalculado pelo modo de controle (Auto, PC, Mobile)
const V = { w: 1280, h: 720, s: 1, k: 1, q: 1, gy: 560, portrait: false, cw: 1280, ch: 720 };
function resize() {
  const cw = max(200, innerWidth), ch = max(200, innerHeight);
  V.cw = cw; V.ch = ch; V.portrait = ch > cw * 1.05;
  const dpr = min(window.devicePixelRatio || 1, 2) * V.q;
  V.s = V.portrait ? cw / clamp(cw * 1.15, 540, 900) : max(ch / (ch < 520 ? 580 : 700), cw / 1560);
  V.w = cw / V.s; V.h = ch / V.s; V.k = V.s * dpr;
  V.gy = V.portrait ? V.h * (isTouch ? .62 : .7) : V.h * (isTouch ? .76 : .8);
  canvas.width = round(cw * dpr); canvas.height = round(ch * dpr);
  document.body.classList.toggle('portrait', V.portrait);
  document.body.classList.toggle('touch', isTouch);
}

/* ---------- Ferramentas de pintura ---------- */
function mk(w, h) { const c = document.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); return c; }

// Marcas de pincel: só pintam por cima do que já existe (source-atop)
function brush(g, x, y, w, h, R, cols, n, op = .1, len = 70, th = 9, ang = 0) {
  g.save(); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const px = x + R() * w, py = y + R() * h, l = len * (.4 + R()), a = ang + (R() - .5) * .5;
    g.strokeStyle = rgba(cols[floor(R() * cols.length)], op * (.4 + R())); g.lineWidth = th * (.4 + R());
    g.beginPath(); g.moveTo(px - cos(a) * l / 2, py - sin(a) * l / 2);
    g.quadraticCurveTo(px + (R() - .5) * 10, py + (R() - .5) * 14, px + cos(a) * l / 2, py + sin(a) * l / 2); g.stroke();
  }
  g.restore();
}
// Grão de papel aquarela
const paper = (() => {
  const c = mk(256, 256), g = c.getContext('2d'), R = rng(7), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = R() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = R() * 16; }
  g.putImageData(d, 0, 0); return c;
})();
function grain(g, w, h) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(paper, 'repeat'); g.fillRect(0, 0, w, h); g.restore(); }

const _glow = {};
function glowSprite(col) {
  if (_glow[col]) return _glow[col];
  const c = mk(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, rgba(col, 1)); r.addColorStop(.18, rgba(col, .55)); r.addColorStop(.45, rgba(col, .18)); r.addColorStop(1, rgba(col, 0));
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return _glow[col] = c;
}
function glow(g, x, y, r, col, a = 1) {
  if (a <= .01) return; const pa = g.globalAlpha, pc = g.globalCompositeOperation;
  g.globalAlpha = pa * min(1, a); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2);
  g.globalAlpha = pa; g.globalCompositeOperation = pc;
}
function rr(g, x, y, w, h, r) { r = min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); }
function ell(g, x, y, a, b, rot = 0) { g.beginPath(); g.ellipse(x, y, max(0, a), max(0, b), rot, 0, TAU); }
function vgrad(g, y0, y1, ...st) { const r = g.createLinearGradient(0, y0, 0, y1); st.forEach((c, i) => r.addColorStop(i / (st.length - 1), c)); return r; }
function hgrad(g, x0, x1, ...st) { const r = g.createLinearGradient(x0, 0, x1, 0); st.forEach((c, i) => r.addColorStop(i / (st.length - 1), c)); return r; }
function starPath(g, x, y, r, r2 = r * .45, n = 5, rot = -PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r2 : r; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.closePath(); }
function sparkle(g, x, y, r, col, a = 1) { g.save(); g.globalAlpha *= a; g.fillStyle = col; g.beginPath(); for (let i = 0; i < 4; i++) { const t = i * PI / 2; g.lineTo(x + cos(t) * r, y + sin(t) * r); g.quadraticCurveTo(x, y, x + cos(t + PI / 2) * r, y + sin(t + PI / 2) * r); } g.fill(); g.restore(); }

/* ---------- LOGO DO CANAL (vetorial) — centrada, raio ~1 ---------- */
function pathA(g) { // letra A com base chanfrada e recorte triangular
  g.beginPath(); g.moveTo(-.25, -.92); g.lineTo(.25, -.92); g.lineTo(.96, .92); g.lineTo(.42, .92);
  g.lineTo(.30, .56); g.lineTo(-.30, .56); g.lineTo(-.42, .92); g.lineTo(-.96, .92); g.closePath();
}
function pathPlay(g, k = 1) { g.beginPath(); g.moveTo(-.26 * k + .06, -.24 * k + .22); g.lineTo(.5 * k + .06, .22 + .04 * k); g.lineTo(-.26 * k + .06, .36 * k + .22); g.closePath(); }
function drawLogo(g, x, y, r, o = {}) {
  g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'round';
  if (o.gold) { // gravada em moeda
    g.fillStyle = o.dark || '#a8691a'; g.translate(.03, .05); pathA(g); g.fill(); g.translate(-.03, -.05);
    g.fillStyle = o.light || '#ffe9a8'; pathA(g); g.fill();
    g.fillStyle = o.dark || '#a8691a'; g.lineWidth = .16; g.strokeStyle = g.fillStyle; pathPlay(g); g.stroke();
    g.fillStyle = '#fff6d6'; pathPlay(g, .92); g.fill();
  } else {
    pathA(g); g.lineWidth = .24; g.strokeStyle = PAL.cream; g.stroke();
    const f = g.createLinearGradient(-.6, -.9, .7, .9); f.addColorStop(0, '#2b48b8'); f.addColorStop(.5, '#1b2a86'); f.addColorStop(1, '#141c5e');
    g.fillStyle = f; g.fill();
    // pinceladas dentro da letra
    g.save(); pathA(g); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? 'rgba(120,160,255,.16)' : 'rgba(6,10,50,.2)'; g.lineWidth = .07; g.beginPath(); g.moveTo(-.9 + i * .2, .95); g.quadraticCurveTo(-.5 + i * .13, .1, -.24 + i * .06, -.95); g.stroke(); }
    if (o.shine !== undefined) { const p = lerp(-2, 2, o.shine), s = g.createLinearGradient(p - .35, 0, p + .35, .25); s.addColorStop(0, 'rgba(255,220,130,0)'); s.addColorStop(.5, 'rgba(255,232,170,.85)'); s.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = s; g.fillRect(-1, -1, 2, 2); }
    g.restore();
    g.beginPath(); g.moveTo(-.02, -.5); g.lineTo(.27, .2); g.lineTo(-.3, .5); g.closePath(); g.fillStyle = PAL.cream; g.fill();
    pathPlay(g, 1.12); g.lineWidth = .17; g.strokeStyle = PAL.cream; g.stroke();
    const p = g.createLinearGradient(-.2, -.1, .3, .6); p.addColorStop(0, '#ff7a6b'); p.addColorStop(.5, PAL.red); p.addColorStop(1, '#c0242c');
    g.fillStyle = p; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .04; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.16, .06); g.lineTo(.3, .2); g.stroke();
  }
  g.restore();
}

/* ---------- Moeda Avalorie ---------- */
let coinSpr;
function buildCoin() {
  const S = 128, c = mk(S, S), g = c.getContext('2d'); g.translate(S / 2, S / 2);
  let f = g.createRadialGradient(-18, -22, 6, 0, 0, 60); f.addColorStop(0, '#fff3c4'); f.addColorStop(.45, '#f6c453'); f.addColorStop(1, '#c98423');
  circ(g, 0, 0, 60); g.fillStyle = '#8a5214'; g.fill(); circ(g, 0, 0, 57); g.fillStyle = f; g.fill();
  circ(g, 0, 0, 47); g.strokeStyle = '#a8691a'; g.lineWidth = 4; g.stroke(); circ(g, 0, 1.5, 47); g.strokeStyle = 'rgba(255,244,200,.8)'; g.lineWidth = 1.6; g.stroke();
  brush(g, -60, -60, 120, 120, rng(3), ['#fff0b8', '#b8741c', '#ffdf8a'], 40, .16, 30, 6, -.7);
  drawLogo(g, 0, 0, 31, { gold: 1 });
  g.beginPath(); g.arc(0, 0, 53, PI * 1.05, PI * 1.55); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3.5; g.lineCap = 'round'; g.stroke();
  coinSpr = c;
}
buildCoin();
function drawCoin(g, x, y, r, t) {
  const c = cos(t), w = max(.08, abs(c)), e = r * .16 * sin(t);
  g.fillStyle = '#9a5f17'; ell(g, x + e, y, r * w, r); g.fill();
  if (abs(e) > .6) { g.fillStyle = '#c98423'; g.fillRect(min(x, x + e), y - r, abs(e), r * 2); }
  g.drawImage(coinSpr, x - r * w, y - r, r * 2 * w, r * 2);
  if (w > .85) { const s = (w - .85) / .15; sparkle(g, x - r * .4, y - r * .45, r * .55 * s, '#fffbe6', s * .9); }
}
