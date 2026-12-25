/* ============================================================
   CENÁRIOS PINTADOS (gerados uma vez em canvas auxiliar)
   ============================================================ */
const T = 1800; // largura do ladrilho de cada camada
const SCN = [
  { name: 'Estúdio & Varanda das Luzes', at: 0, sky: ['#172a5e', '#4a5396', '#c98a86', '#ffc984'], stars: .25, water: 0, abyss: '#141d45', rim: '#ffdca0', amb: '#ffb877', ambA: .1, fw: 0, light: '#ffdf9e' },
  { name: 'Avenida Festiva da Virada', at: 4500, sky: ['#0b1633', '#1b2f70', '#40408c', '#8d5c94'], stars: .7, water: 0, abyss: '#0c1434', rim: '#ffd27a', amb: '#6a78d8', ambA: .1, fw: 0, light: '#f6c453' },
  { name: 'Orla & Mirante do Lago', at: 10000, sky: ['#07122e', '#10336b', '#1f6391', '#6fb0b8'], stars: 1, water: 122, abyss: '#07152f', rim: '#9fe4ff', amb: '#3aa0d8', ambA: .12, fw: .5, light: '#bfe9ff' },
  { name: 'Jardim dos Arcos Dourados', at: 16000, sky: ['#0d1238', '#2c2a72', '#64408c', '#c4788c'], stars: .8, water: 0, abyss: '#0d1a2c', rim: '#ffe09a', amb: '#8d63c8', ambA: .1, fw: 1, light: '#ffd97a' },
  { name: 'Alamedas da Meia-Noite', at: 21500, sky: ['#070d28', '#1a2458', '#5a3f66', '#d99a5a'], stars: 1, water: 112, abyss: '#0a1230', rim: '#ffcf80', amb: '#ffab4a', ambA: .14, fw: .8, light: '#ffc66b' },
  { name: 'A Ponte do Lago', at: 25000, sky: ['#050b24', '#0c1f52', '#1c3f86', '#4f74b4'], stars: 1.2, water: 70, abyss: '#050c22', rim: '#ffe3a6', amb: '#4d79d0', ambA: .08, fw: 0, light: '#ffe3a6' },
  { name: 'Vila do Reino de Avalorie', at: 0, sky: ['#0b1a48', '#27428f', '#8a6a9e', '#ffb98a'], stars: .8, water: 0, abyss: '#10204e', rim: '#ffd99a', amb: '#8a7ad0', ambA: .08, fw: 0, light: '#ffdf9e' },
  { name: 'Primeiro Sol de 2027', at: 0, sky: ['#2b4a9c', '#8a86c8', '#ffb59a', '#ffe9b0'], stars: .1, water: 128, abyss: '#3f6fae', rim: '#fff0c0', amb: '#ffb27a', ambA: .1, fw: 0, light: '#fff0c0' }
];
const VILA = 6, SOL = 7;

/* ---------- Peças de cenário ---------- */
function layer(up, f, k, draw, down = 0) {
  k = clamp(k, .5, 1.7); const c = mk(T * k, (up + down) * k), g = c.getContext('2d'), bulbs = [];
  g.scale(k, k); g.translate(0, up); draw(g, bulbs); grain(g, c.width, c.height);
  return { c, up, down, f, bulbs };
}
const wrap = (x, half, fn) => { fn(x); if (x + half > T) fn(x - T); if (x - half < 0) fn(x + T); };
function bulb(g, bulbs, x, y, r, col = '#ffd98a') {
  glow(g, x, y, r * 5, col, .5); circ(g, x, y, r); g.fillStyle = '#fff6da'; g.fill();
  if (x >= 0 && x < T) bulbs.push([x, y, r, col]);
}
function garland(g, bulbs, x1, y1, x2, y2, sag, n, cols, r = 3) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2;
  g.strokeStyle = 'rgba(12,14,40,.75)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke();
  for (let i = 1; i < n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; bulb(g, bulbs, a * x1 + b * mx + c * x2, a * y1 + b * my + c * y2 + r + 1, r, cols[i % cols.length]); }
}
const WARM = ['#ffd98a', '#ffc25e', '#fff0c2'], FEST = ['#ffd98a', '#ff8f7a', '#7fd6ff', '#fff0c2', '#c9a2ff'];
function ridge(g, R, base, amps, cols, strokes, op = .14) {
  const ph = amps.map(() => R() * TAU); g.beginPath(); g.moveTo(-5, 10);
  for (let x = -5; x <= T + 5; x += 9) { let y = base; amps.forEach((a, i) => y += a[0] * sin(a[1] * TAU * x / T + ph[i])); g.lineTo(x, y); }
  g.lineTo(T + 5, 10); g.closePath(); g.fillStyle = vgrad(g, base - 90, 0, ...cols); g.fill();
  brush(g, 0, base - 100, T, 110 - base, R, strokes, 260, op, 120, 14, -.25);
}
function building(g, R, x, w, h, cols, win, dens, bulbs) {
  g.fillStyle = vgrad(g, -h, 0, ...cols); const t = R(), j = () => (R() - .5) * 3;
  g.beginPath(); g.moveTo(x, 4); g.lineTo(x + j(), -h);
  if (t < .3) { g.lineTo(x + w * .5, -h - w * .35); g.lineTo(x + w + j(), -h); } else if (t < .55) { g.quadraticCurveTo(x + w / 2, -h - w * .5, x + w, -h); } else { g.lineTo(x + w * .2, -h - 2); g.lineTo(x + w * .2, -h - 16); g.lineTo(x + w * .75, -h - 16); g.lineTo(x + w * .75, -h); g.lineTo(x + w + j(), -h); }
  g.lineTo(x + w, 4); g.closePath(); g.fill();
  const cw = w / floor(w / 17), rh = 24;
  for (let yy = -h + 14; yy < -14; yy += rh) for (let xx = x + cw * .5; xx < x + w - 4; xx += cw) if (R() < dens) {
    const c = win[floor(R() * win.length)], a = .45 + R() * .55; g.fillStyle = rgba(c, a); rr(g, xx - 3.6, yy, 7.2, 12 + R() * 2, 3); g.fill(); if (R() < .16) glow(g, xx, yy + 6, 20, c, .5);
  }
}
function blobTree(g, R, x, base, s, cols, bulbs, lights) {
  g.save(); g.translate(x, base); g.scale(s, s); g.lineCap = 'round';
  g.strokeStyle = shade(cols[0], -.45); g.lineWidth = 13; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(-7, -50, 3, -96); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(-20, -82, -34, -108); g.moveTo(0, -70); g.quadraticCurveTo(18, -88, 34, -116); g.stroke();
  const B = []; for (let i = 0; i < 15; i++) { const a = R() * TAU, r = sqrt(R()); B.push([cos(a) * r * 66, -148 + sin(a) * r * 48, 24 + R() * 18]); }
  for (let p = 0; p < 3; p++) for (const b of B) { g.fillStyle = cols[p]; ell(g, b[0] + p * 5, b[1] - p * 8, b[2] * (1 - p * .26), b[2] * (.82 - p * .22), -.3); g.globalAlpha = p ? .72 : 1; g.fill(); }
  g.globalAlpha = 1; g.lineCap = 'round';
  for (let i = 0; i < 90; i++) { const b = B[floor(R() * B.length)], px = b[0] + (R() - .5) * b[2] * 1.8, py = b[1] + (R() - .5) * b[2] * 1.5; g.strokeStyle = rgba(cols[floor(R() * 3)], .5); g.lineWidth = 3 + R() * 4; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 7, py - 5); g.stroke(); }
  if (lights) for (let i = 0; i < lights; i++) { const b = B[floor(R() * B.length)], px = b[0] + (R() - .5) * b[2] * 1.6, py = b[1] + (R() - .5) * b[2]; glow(g, px, py, 13, '#ffd98a', .7); circ(g, px, py, 2.2); g.fillStyle = '#fff6da'; g.fill(); const wx = x + px * s; if (wx > 0 && wx < T) bulbs.push([wx, base + py * s, 2.2 * s, '#ffd98a']); }
  g.restore();
}
function palm(g, R, x, h, col) {
  g.strokeStyle = shade(col, -.2); g.lineCap = 'round'; g.lineWidth = 11; const b = (R() - .5) * 60; g.beginPath(); g.moveTo(x, 6); g.quadraticCurveTo(x + b * .1, -h * .6, x + b, -h); g.stroke();
  g.strokeStyle = 'rgba(160,210,240,.18)'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { const t = i / 12, y = -h * t; g.beginPath(); g.moveTo(x + b * t * t - 5, y); g.lineTo(x + b * t * t + 5, y - 3); g.stroke(); }
  for (let i = 0; i < 10; i++) { const a = -PI * (i / 9) + (R() - .5) * .2, L = 84 + R() * 26, ex = x + b + cos(a) * L, ey = -h + sin(a) * L * .45 + 34; g.strokeStyle = i % 2 ? col : shade(col, .14); g.lineWidth = 8; g.beginPath(); g.moveTo(x + b, -h); g.quadraticCurveTo(x + b + cos(a) * L * .55, -h + sin(a) * L * .7 - 14, ex, ey); g.stroke(); g.lineWidth = 2.4; for (let j = 3; j < 10; j++) { const t = j / 10, q = 1 - t, qx = q * q * (x + b) + 2 * q * t * (x + b + cos(a) * L * .55) + t * t * ex, qy = q * q * -h + 2 * q * t * (-h + sin(a) * L * .7 - 14) + t * t * ey; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + cos(a) * 7, qy + 17); g.stroke(); } }
}
function lamp(g, bulbs, x, h, col, lc = '#ffd98a', arms = 2) {
  g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, -h); g.stroke(); g.lineWidth = 14; g.beginPath(); g.moveTo(x, 2); g.lineTo(x, -16); g.stroke();
  g.strokeStyle = 'rgba(255,226,160,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 2.4, -14); g.lineTo(x + 2.4, -h); g.stroke();
  for (let i = 0; i < arms; i++) { const d = i ? -1 : 1; g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(x, -h); g.quadraticCurveTo(x + d * 8, -h - 30, x + d * 32, -h - 18); g.stroke(); glow(g, x + d * 32, -h - 4, 90, lc, .55); ell(g, x + d * 32, -h - 5, 9, 12); g.fillStyle = '#fff2cc'; g.fill(); if (x + d * 32 > 0 && x + d * 32 < T) bulbs.push([x + d * 32, -h - 5, 9, lc]); }
}
function lightArch(g, bulbs, cx, w, h, col, lc, n = 26) {
  for (const [k, lw] of [[1, 13], [.86, 6]]) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - w * k, 6); g.lineTo(cx - w * k, -h * .45); g.bezierCurveTo(cx - w * k, -h * 1.02 * k - 16, cx + w * k, -h * 1.02 * k - 16, cx + w * k, -h * .45); g.lineTo(cx + w * k, 6); g.stroke(); }
  g.strokeStyle = 'rgba(255,236,180,.4)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx - w - 3, 0); g.lineTo(cx - w - 3, -h * .45); g.bezierCurveTo(cx - w - 3, -h * 1.02 - 20, cx + w - 3, -h * 1.02 - 20, cx + w - 3, -h * .45); g.stroke();
  for (let i = 0; i <= n; i++) { const t = i / n; let x, y; if (t < .2) { x = cx - w; y = -h * .45 * t / .2; } else if (t > .8) { x = cx + w; y = -h * .45 * (1 - t) / .2; } else { const u = (t - .2) / .6, q = 1 - u, y0 = -h * .45, y1 = -h * 1.02 - 16; x = cx + w * (-q * q * q - 3 * q * q * u + 3 * q * u * u + u * u * u); y = q * q * q * y0 + 3 * q * q * u * y1 + 3 * q * u * u * y1 + u * u * u * y0; } bulb(g, bulbs, x, y, 3.4, lc[i % lc.length]); }
  sparkle(g, cx, -h * .88 - 34, 22, '#fff0c2', .95); glow(g, cx, -h * .88 - 34, 60, lc[0], .7);
}
function gazebo(g, bulbs, x, s) {
  g.save(); g.translate(x, 0); g.scale(s, s); const G = hgrad(g, -110, 110, '#8a5a24', '#f0c468', '#a86f2c'); g.fillStyle = G;
  rr(g, -118, -22, 236, 30, 6); g.fill(); g.fillStyle = 'rgba(30,20,60,.55)'; g.fillRect(-92, -150, 184, 128); glow(g, 0, -80, 130, '#ffcf80', .7);
  g.fillStyle = G; for (const c of [-98, -50, 38, 86]) { g.fillRect(c, -154, 12, 134); g.fillRect(c - 4, -158, 20, 8); g.fillRect(c - 4, -28, 20, 8); }
  g.fillStyle = vgrad(g, -250, -150, '#ffe2a0', '#c98a35', '#7d4d1e'); g.beginPath(); g.moveTo(-122, -154); g.quadraticCurveTo(-92, -196, -40, -214); g.quadraticCurveTo(0, -226, 0, -254); g.quadraticCurveTo(0, -226, 40, -214); g.quadraticCurveTo(92, -196, 122, -154); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,50,20,.5)'; g.lineWidth = 2; for (const c of [-60, -20, 20, 60]) { g.beginPath(); g.moveTo(c * .2, -222); g.quadraticCurveTo(c, -196, c * 1.35, -154); g.stroke(); }
  g.restore(); for (let i = -6; i <= 6; i++) bulb(g, bulbs, x + i * 19 * s, (-148 + abs(i % 2) * 7) * s, 2.8, '#ffd98a');
}

/* ---------- Camadas de cada cenário ---------- */
const LAYERS = [
  // 0 — Estúdio & Varanda
  [
    k => layer(420, .06, k, (g, b) => { const R = rng(11); ridge(g, R, -150, [[34, 2], [18, 5], [8, 9]], ['#8d6f9c', '#c98f8c'], ['#ffd9a0', '#6a5690', '#e0a090'], .14); for (let i = 0; i < 34; i++) { const x = i * 53 + R() * 20; building(g, R, x, 34 + R() * 30, 60 + R() * 110, ['#5a5590', '#8a6c94'], ['#ffe2a6', '#ffc97a'], .45, b); } brush(g, 0, -260, T, 260, R, ['#ffcf98', '#50508c'], 160, .1, 110, 12); }),
    k => layer(700, .22, k, (g, b) => {
      const R = rng(21); g.fillStyle = vgrad(g, -700, 0, '#14214f', '#26397c', '#1a2860'); g.fillRect(0, -700, T, 710);
      brush(g, 0, -700, T, 700, R, ['#33509c', '#101a42', '#5a5aa0'], 420, .16, 130, 18, -.5);
      const arch = c => { g.beginPath(); g.moveTo(c - 215, -44); g.lineTo(c - 215, -330); g.bezierCurveTo(c - 215, -560, c + 215, -560, c + 215, -330); g.lineTo(c + 215, -44); g.closePath(); };
      for (const c of [300, 900, 1500]) { g.save(); g.globalCompositeOperation = 'destination-out'; arch(c); g.fill(); g.restore(); arch(c); g.strokeStyle = '#b98a45'; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#ffe2a0'; g.lineWidth = 3; g.stroke();
        g.strokeStyle = 'rgba(20,30,74,.9)'; g.lineWidth = 7; g.beginPath(); g.moveTo(c - 72, -44); g.lineTo(c - 72, -478); g.moveTo(c + 72, -44); g.lineTo(c + 72, -478); g.moveTo(c - 214, -250); g.lineTo(c + 214, -250); g.stroke();
        for (const d of [-1, 1]) { g.fillStyle = hgrad(g, c + d * 220, c + d * 120, '#8c2233', '#c93a45', '#7a1c30'); g.beginPath(); g.moveTo(c + d * 222, -500); g.quadraticCurveTo(c + d * 96, -420, c + d * 150, -240); g.quadraticCurveTo(c + d * 196, -120, c + d * 176, -30); g.lineTo(c + d * 240, -30); g.lineTo(c + d * 240, -500); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,190,170,.25)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(c + d * (214 - i * 16), -480 + i * 20); g.quadraticCurveTo(c + d * (150 - i * 10), -330, c + d * (200 - i * 8), -40); g.stroke(); } bulb(g, b, c + d * 166, -236, 5, '#ffd98a'); }
        g.fillStyle = vgrad(g, -60, 0, '#d9a959', '#7c5230'); g.fillRect(c - 215, -56, 430, 12); for (let i = -10; i <= 10; i++) { g.fillStyle = '#c79a55'; rr(g, c + i * 20 - 3, -46, 6, 46, 3); g.fill(); } }
      for (const c of [0, 600, 1200, 1800]) { g.fillStyle = hgrad(g, c - 44, c + 44, '#1a2a64', '#3a55a8', '#1c2b66'); g.fillRect(c - 40, -700, 80, 704); g.fillStyle = '#d0a052'; g.fillRect(c - 50, -540, 100, 12); g.fillRect(c - 50, -26, 100, 14); if (c < T) { glow(g, c + (c ? 0 : 40), -360, 120, '#ffcf80', .4); } }
      for (const [x, y] of [[600, -360], [1200, -360]]) drawLogo(g, x, y, 25);
      for (let i = 0; i < 6; i++) garland(g, b, i * 300, -545 - (i % 2) * 14, i * 300 + 300, -545 - ((i + 1) % 2) * 14, 40, 13, WARM, 3.2);
    }),
    k => layer(640, .5, k, (g, b) => {
      const R = rng(31), D = '#0d1536';
      const cam = (x, s) => { g.save(); g.translate(x, 0); g.scale(s, s); g.strokeStyle = D; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(-34, 2); g.lineTo(0, -92); g.lineTo(34, 2); g.moveTo(0, -92); g.lineTo(3, 2); g.stroke(); g.fillStyle = vgrad(g, -140, -90, '#33457f', '#141d48'); rr(g, -44, -138, 70, 44, 8); g.fill(); rr(g, 24, -130, 26, 28, 5); g.fillStyle = '#0e1738'; g.fill(); ell(g, 50, -116, 6, 14); g.fillStyle = '#6fd0ff'; g.fill(); circ(g, -26, -148, 15); g.fillStyle = '#1b2654'; g.fill(); circ(g, 4, -148, 12); g.fill(); circ(g, -36, -128, 3); g.fillStyle = '#ff5b5b'; g.fill(); glow(g, -36, -128, 16, '#ef4444', .9); g.strokeStyle = 'rgba(255,220,160,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-38, -138); g.lineTo(20, -138); g.stroke(); g.restore(); };
      const soft = (x, h) => { g.strokeStyle = D; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 2); g.lineTo(x, -h); g.moveTo(x - 26, 2); g.lineTo(x, -46); g.lineTo(x + 26, 2); g.stroke(); g.save(); g.translate(x, -h); g.rotate(.18); glow(g, 0, 0, 130, '#ffe6b4', .5); g.fillStyle = '#fff3d6'; rr(g, -40, -30, 80, 60, 8); g.fill(); g.strokeStyle = D; g.lineWidth = 6; g.stroke(); g.restore(); };
      const mon = x => { g.fillStyle = D; g.fillRect(x - 4, -90, 8, 92); g.fillRect(x - 26, -6, 52, 8); g.fillStyle = '#1a2654'; rr(g, x - 58, -160, 116, 74, 8); g.fill(); g.fillStyle = vgrad(g, -154, -92, '#2f63c4', '#123066'); rr(g, x - 52, -154, 104, 62, 5); g.fill(); drawLogo(g, x, -123, 19); glow(g, x, -123, 90, '#38bdf8', .3); };
      cam(240, 1.05); mon(470); soft(760, 236); cam(1090, 1.2); soft(1330, 206); mon(1560); cam(1720, .9);
      g.strokeStyle = D; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -604); g.lineTo(T, -604); g.moveTo(0, -574); g.lineTo(T, -574); for (let x = 0; x < T; x += 40) { g.moveTo(x, -604); g.lineTo(x + 20, -574); g.lineTo(x + 40, -604); } g.stroke();
      for (const x of [150, 520, 880, 1240, 1610]) { g.save(); g.translate(x, -566); g.rotate((R() - .5) * .7); g.fillStyle = vgrad(g, 0, 60, '#2a3870', '#10183c'); g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.lineTo(23, 52); g.lineTo(-23, 52); g.closePath(); g.fill(); ell(g, 0, 52, 22, 7); g.fillStyle = '#fff1c6'; g.fill(); glow(g, 0, 56, 80, '#ffe0a0', .8); g.restore(); }
      for (let i = 0; i < 5; i++) garland(g, b, i * 360, -572, i * 360 + 360, -572, 54, 14, WARM, 3.6);
    })
  ],
  // 1 — Avenida Festiva
  [
    k => layer(460, .07, k, (g, b) => { const R = rng(41); for (let p = 0; p < 2; p++) for (let i = 0; i < 30; i++) { const w = 40 + R() * 36, x = i * 60 + R() * 20, h = (p ? 90 : 190) + R() * (p ? 120 : 190); if (x + w < T) building(g, R, x, w, h, p ? ['#232a66', '#3b3a80'] : ['#2f3a7c', '#5a4f94'], ['#ffd98a', '#ffb86a', '#9fd8ff'], p ? .42 : .28, b); } brush(g, 0, -460, T, 460, R, ['#6a5aa8', '#1a2258'], 260, .1, 120, 13, -1.2); }),
    k => layer(560, .24, k, (g, b) => {
      const R = rng(51), pal = [['#2d2f74', '#4c3c7c'], ['#283a7e', '#3d4a94'], ['#43306c', '#6b4278'], ['#1f3570', '#345290']]; let x = 0, i = 0;
      while (x < T - 60) { let w = 150 + R() * 90; if (T - x - w < 110) w = T - x; const h = 250 + R() * 170, c = pal[i++ % 4]; g.fillStyle = vgrad(g, -h, 0, ...c); g.fillRect(x, -h, w, h + 6); g.fillStyle = shade(c[1], .22); g.fillRect(x - 3, -h - 8, w + 6, 13); g.fillStyle = shade(c[0], -.3); g.fillRect(x + w - 7, -h, 7, h);
        const n = floor(w / 46), cw = w / n; for (let yy = -h + 26; yy < -120; yy += 62) for (let j = 0; j < n; j++) { const wx = x + cw * (j + .5), on = R() < .72, wc = pick0(R, ['#ffd98a', '#ffbf6e', '#ffe9b8']); if (on) glow(g, wx, yy + 20, 40, wc, .32); g.fillStyle = on ? vgrad(g, yy, yy + 40, '#fff2c8', wc) : '#1a2152'; g.beginPath(); g.moveTo(wx - 11, yy + 40); g.lineTo(wx - 11, yy + 10); g.quadraticCurveTo(wx, yy - 6, wx + 11, yy + 10); g.lineTo(wx + 11, yy + 40); g.closePath(); g.fill(); g.strokeStyle = 'rgba(14,18,54,.8)'; g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.moveTo(wx, yy + 2); g.lineTo(wx, yy + 40); g.moveTo(wx - 11, yy + 20); g.lineTo(wx + 11, yy + 20); g.lineWidth = 1.6; g.stroke(); if (R() < .4) { g.fillStyle = '#2e7a5a'; ell(g, wx, yy + 43, 15, 5); g.fill(); g.fillStyle = '#ff7a7a'; for (let q = 0; q < 4; q++) { circ(g, wx - 9 + q * 6, yy + 40, 2.2); g.fill(); } } }
        g.fillStyle = '#141b48'; g.fillRect(x + 12, -86, w - 24, 88); g.fillStyle = vgrad(g, -82, 0, '#ffe6ae', '#e8964a'); rr(g, x + 20, -78, w - 40, 60, 5); g.fill(); glow(g, x + w / 2, -48, w * .6, '#ffc36a', .4);
        const aw = ['#ef4444', '#f6c453', '#38bdf8', '#c9a2ff'][i % 4], m = 7; for (let j = 0; j < m; j++) { g.fillStyle = j % 2 ? '#fff3da' : aw; g.beginPath(); const a = x + 8 + (w - 16) * j / m, e = x + 8 + (w - 16) * (j + 1) / m; g.moveTo(a, -100); g.lineTo(e, -100); g.lineTo(e, -78); g.quadraticCurveTo((a + e) / 2, -66, a, -78); g.closePath(); g.fill(); } x += w; }
      brush(g, 0, -520, T, 520, R, ['#7a66b4', '#161c4c', '#5a72c0'], 340, .1, 90, 12, -1.3); for (let j = 0; j < 6; j++) garland(g, b, j * 300, -300 + (j % 2) * 40, (j + 1) * 300, -300 + ((j + 1) % 2) * 40, 46, 14, FEST, 3);
    }),
    k => layer(640, .52, k, (g, b) => { const D = '#171c4a'; lightArch(g, b, 330, 210, 480, D, WARM, 34); lightArch(g, b, 1230, 210, 480, D, WARM, 34); for (const x of [30, 660, 930, 1560]) lamp(g, b, x, 250, D); for (const [x1, x2] of [[30, 120], [540, 660], [660, 930], [930, 1020], [1440, 1560], [1560, 1830]]) garland(g, b, x1, -262, x2, -262, 34, max(4, round((x2 - x1) / 24)), FEST, 3.4); for (const x of [740, 850, 1660, 1740]) { g.fillStyle = '#26305f'; rr(g, x - 26, -34, 52, 38, 6); g.fill(); const R = rng(x); for (let i = 0; i < 26; i++) { g.fillStyle = pick0(R, ['#2f7d5c', '#215c4c', '#47a274']); ell(g, x + (R() - .5) * 60, -44 - R() * 34, 12, 8, R() * 3); g.fill(); } for (let i = 0; i < 8; i++) { g.fillStyle = pick0(R, ['#ff8f7a', '#ffd98a', '#fff']); circ(g, x + (R() - .5) * 56, -48 - R() * 26, 3.4); g.fill(); } } })
  ],
  // 2 — Orla & Mirante
  [
    k => layer(420, .06, k, (g, b) => { const R = rng(61); ridge(g, R, -96, [[52, 2], [26, 3], [9, 8]], ['#2d6a94', '#5b9db4'], ['#8fd0d8', '#22507c'], .13); g.fillStyle = vgrad(g, -270, 0, '#1d4f7c', '#3a7c9c'); g.beginPath(); g.moveTo(1120, 0); g.bezierCurveTo(1190, -30, 1200, -262, 1262, -262); g.bezierCurveTo(1330, -262, 1330, -60, 1450, 0); g.closePath(); g.fill(); ridge(g, R, -34, [[20, 3], [12, 5], [6, 11]], ['#17406c', '#1f5680'], ['#3f8aa8', '#10305a'], .15); for (let i = 0; i < 90; i++) { const x = R() * T, y = -4 - R() * 22; circ(g, x, y, 1.4 + R()); g.fillStyle = '#ffe2a0'; g.fill(); glow(g, x, y, 9, '#ffcf80', .5); } }),
    k => layer(300, .2, k, (g, b) => { const boat = (x, y, s, sail) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#0c1c40'; g.beginPath(); g.moveTo(-62, -14); g.quadraticCurveTo(0, -4, 66, -18); g.quadraticCurveTo(48, 12, 30, 12); g.lineTo(-38, 12); g.quadraticCurveTo(-56, 6, -62, -14); g.fill(); g.strokeStyle = '#f0c468'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-60, -11); g.quadraticCurveTo(0, -1, 64, -15); g.stroke(); g.strokeStyle = '#0c1c40'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -128); g.stroke(); if (sail) { g.fillStyle = vgrad(g, -122, -14, '#fff3d6', '#c9a6a0'); g.beginPath(); g.moveTo(5, -122); g.quadraticCurveTo(56, -60, 54, -22); g.lineTo(5, -18); g.closePath(); g.fill(); g.fillStyle = vgrad(g, -110, -14, '#ffd98a', '#c98a5a'); g.beginPath(); g.moveTo(-5, -108); g.quadraticCurveTo(-36, -50, -44, -22); g.lineTo(-5, -18); g.closePath(); g.fill(); } else { g.fillStyle = '#14285a'; rr(g, -34, -42, 52, 32, 5); g.fill(); g.fillStyle = '#ffdf9a'; for (const q of [-24, -8, 8]) { rr(g, q - 5, -34, 10, 11, 3); g.fill(); glow(g, q, -28, 20, '#ffcf80', .7); } } g.restore(); for (let i = -5; i <= 5; i++) if (i) bulb(g, b, x + i * 11 * s, y + (-128 + abs(i) * 21) * s, 2, '#ffd98a'); }; boat(260, -92, .8, 1); boat(720, -70, 1.05, 0); boat(1130, -100, .7, 1); boat(1520, -74, 1.1, 1); }),
    k => layer(560, .52, k, (g, b) => { const R = rng(71), D = '#0b1a3c'; g.fillStyle = D; g.strokeStyle = D; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -62); g.lineTo(T, -62); g.moveTo(0, -34); g.lineTo(T, -34); for (let x = 20; x < T; x += 60) { g.moveTo(x, 4); g.lineTo(x, -66); } g.stroke(); g.strokeStyle = 'rgba(159,228,255,.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -65); g.lineTo(T, -65); g.stroke(); palm(g, R, 140, 330, '#14395a'); palm(g, R, 250, 250, '#14395a'); palm(g, R, 1010, 350, '#14395a'); palm(g, R, 1700, 280, '#14395a'); for (const x of [470, 780, 1290, 1540]) lamp(g, b, x, 236, D, '#ffe3ad'); garland(g, b, 470, -248, 780, -248, 44, 14, WARM, 3.2); garland(g, b, 1290, -248, 1540, -248, 40, 12, WARM, 3.2); const rng2 = 620; g.strokeStyle = D; g.lineWidth = 7; g.beginPath(); g.moveTo(rng2 - 24, 2); g.lineTo(rng2, -60); g.lineTo(rng2 + 24, 2); g.stroke(); g.save(); g.translate(rng2, -72); g.rotate(-.3); g.fillStyle = vgrad(g, -12, 12, '#e0b45c', '#7c5122'); rr(g, -40, -10, 82, 20, 9); g.fill(); g.restore(); })
  ],
  // 3 — Jardim dos Arcos
  [
    k => layer(420, .07, k, (g, b) => { const R = rng(81); ridge(g, R, -150, [[40, 2], [18, 5]], ['#54407e', '#8a5a88'], ['#c88aa0', '#3a2f6c'], .13); ridge(g, R, -74, [[24, 3], [10, 7]], ['#2f3068', '#3f3a74'], ['#5f56a0', '#20224e'], .15); for (let i = 0; i < 46; i++) { const x = R() * T, y = -40 - R() * 50, s = 14 + R() * 24; g.fillStyle = pick0(R, ['#26305f', '#2f3a6c', '#1f2855']); ell(g, x, y, s, s * .8); g.fill(); } for (let i = 0; i < 70; i++) { const x = R() * T, y = -10 - R() * 70; glow(g, x, y, 10, '#ffcf80', .6); } }),
    k => layer(520, .24, k, (g, b) => { const R = rng(91), C = [['#1d3a5a', '#2a6068', '#4a9478'], ['#2a2f62', '#4a4488', '#8064ac'], ['#1d3f56', '#2f6e6a', '#79a86a']]; for (const x of [90, 330, 560, 1010, 1230, 1480, 1700]) { const s = 1.15 + R() * .7; wrap(x, 170, q => { const r2 = rng(x); blobTree(g, r2, q, 0, s, C[floor(x / 7) % 3], b, 16); }); } gazebo(g, b, 790, 1.05); g.fillStyle = '#16294a'; g.beginPath(); g.moveTo(0, 6); for (let x = 0; x <= T; x += 30) g.lineTo(x, -30 - abs(sin(x * PI / 90)) * 16); g.lineTo(T, 6); g.fill(); }),
    k => layer(660, .52, k, (g, b) => { const G = '#a8742f'; lightArch(g, b, 420, 250, 560, G, ['#ffe2a0', '#ffc25e'], 42); lightArch(g, b, 1320, 250, 560, G, ['#ffe2a0', '#ffc25e'], 42); const R = rng(101); gazebo(g, b, 870, .9); for (const x of [40, 700, 1050, 1640]) { for (let i = 0; i < 40; i++) { g.fillStyle = pick0(R, ['#123a4a', '#1c5a58', '#2f8068']); ell(g, x + (R() - .5) * 130, -10 - R() * 44, 16, 9, R() * 3); g.fill(); } for (let i = 0; i < 16; i++) { g.fillStyle = pick0(R, ['#ffd98a', '#ff9fb0', '#fff3da']); circ(g, x + (R() - .5) * 120, -20 - R() * 34, 4); g.fill(); } } garland(g, b, 670, -262, 870, -238, 26, 9, WARM, 3.4); garland(g, b, 870, -238, 1070, -262, 26, 9, WARM, 3.4); })
  ],
  // 4 — Alamedas da Meia-Noite
  [
    k => layer(480, .06, k, (g, b) => { const R = rng(111); ridge(g, R, -110, [[44, 2], [16, 5]], ['#4a3a62', '#8a5f60'], ['#d99a5a', '#33305c'], .14); for (const cx of [450, 1350]) { glow(g, cx, -236, 330, '#ffb95a', .55); g.font = '900 170px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#7c4a24'; g.lineWidth = 12; g.strokeText('2027', cx, -170); g.fillStyle = vgrad(g, -300, -170, '#fff3cf', '#ffc65e', '#d98a34'); g.fillText('2027', cx, -170); g.strokeStyle = '#33284e'; g.lineWidth = 6; for (const d of [-150, -50, 50, 150]) { g.beginPath(); g.moveTo(cx + d, -166); g.lineTo(cx + d, -40); g.stroke(); } } ridge(g, R, -44, [[22, 3], [9, 7]], ['#272752', '#3c3056'], ['#a86f4a', '#1a1d44'], .14); for (let i = 0; i < 60; i++) glow(g, R() * T, -6 - R() * 34, 11, '#ffcf80', .7); }),
    k => layer(420, .22, k, (g, b) => { const R = rng(121); for (const x of [60, 250, 620, 820, 1180, 1400, 1660]) { const s = .85 + R() * .35; wrap(x, 120, q => blobTree(g, rng(x), q, -58, s, ['#2a2348', '#5c3f52', '#b8744a'], b, 12)); } g.fillStyle = '#1a1c40'; g.beginPath(); g.moveTo(0, -46); for (let x = 0; x <= T; x += 20) g.lineTo(x, -58 + sin(x * TAU / 300) * 5); g.lineTo(T, -46); g.quadraticCurveTo(T / 2, -36, 0, -46); g.fill(); }),
    k => layer(660, .54, k, (g, b) => { const D = '#15153a'; for (const x of [180, 630, 1080, 1530]) lamp(g, b, x, 300, D, '#ffb95a'); for (let i = 0; i < 4; i++) garland(g, b, 180 + i * 450, -312, 630 + i * 450, -312, 62, 20, ['#ffc25e', '#ffe2a0'], 3.6); garland(g, b, -270, -312, 180, -312, 62, 20, ['#ffc25e', '#ffe2a0'], 3.6); for (const x of [400, 1300]) { g.save(); wrap(x, 250, q => blobTree(g, rng(x + 3), q, 0, 2.3, ['#241d42', '#523650', '#a8653e'], b, 26)); g.restore(); } g.fillStyle = D; for (const x of [830, 1760]) { rr(g, x - 56, -30, 112, 8, 4); g.fill(); rr(g, x - 56, -58, 112, 7, 4); g.fill(); rr(g, x - 56, -46, 112, 6, 3); g.fill(); g.fillRect(x - 44, -56, 7, 60); g.fillRect(x + 37, -56, 7, 60); } })
  ],
  // 5 — A Ponte do Lago
  [
    k => layer(460, .05, k, (g, b) => { const R = rng(131); ridge(g, R, -150, [[62, 2], [24, 3], [10, 7]], ['#24458a', '#3a62a4'], ['#6f98d0', '#1a3470'], .14); ridge(g, R, -84, [[36, 2], [16, 5]], ['#16306a', '#1f3f7c'], ['#3f68ac', '#0e2250'], .15); }),
    k => layer(300, .12, k, (g, b) => { const R = rng(141); ridge(g, R, -36, [[18, 3], [9, 5]], ['#0c1f4a', '#12295a'], ['#27498c', '#081536'], .16); for (let i = 0; i < 60; i++) { const x = R() * T, s = .22 + R() * .3; if (x > 60 && x < T - 60) blobTree(g, R, x, -26, s, ['#0a1a40', '#12295a', '#1f4078'], b, 0); } for (let i = 0; i < 36; i++) { const x = R() * T, y = -10 - R() * 20; glow(g, x, y, 11, '#ffcf80', .8); circ(g, x, y, 1.4); g.fillStyle = '#fff0c2'; g.fill(); } })
  ]
];
LAYERS.push(
  // 6 — Vila
  [
    k => layer(460, .06, k, (g, b) => { const R = rng(151); ridge(g, R, -170, [[46, 2], [20, 5], [8, 9]], ['#5a5ea6', '#a6799c'], ['#e0a090', '#3a4790'], .13); ridge(g, R, -92, [[26, 3], [10, 7]], ['#34428a', '#5a5a96'], ['#7a78b8', '#26336e'], .14); g.save(); g.translate(1240, -178); glow(g, 0, -60, 190, '#ffcf80', .4); g.fillStyle = vgrad(g, -170, 40, '#4a5aa8', '#6a6aa8'); for (const [x, w, h] of [[-86, 34, 92], [-46, 40, 128], [0, 46, 168], [50, 38, 118], [92, 32, 84]]) { g.beginPath(); g.moveTo(x - w / 2, 40); g.lineTo(x - w / 2, -h); g.lineTo(x, -h - w * 1.1); g.lineTo(x + w / 2, -h); g.lineTo(x + w / 2, 40); g.closePath(); g.fill(); for (let i = 0; i < 3; i++) { g.save(); g.fillStyle = '#ffe2a0'; rr(g, x - 4, -h + 14 + i * 26, 8, 13, 4); g.fill(); g.restore(); glow(g, x, -h + 20 + i * 26, 18, '#ffcf80', .5); } } g.restore(); }),
    k => layer(420, .22, k, (g, b) => { const R = rng(161); ridge(g, R, -70, [[20, 3], [8, 8]], ['#22366e', '#2a3f78'], ['#3f5a9c', '#182656'], .15); const cs = [['#3a4a92', '#4f5aa0'], ['#5a4486', '#745694'], ['#2f5484', '#3f6a96']]; for (let i = 0; i < 13; i++) { const x = 40 + i * 136 + R() * 30, w = 78 + R() * 34, h = 92 + R() * 70, y = -34 - R() * 22; g.save(); g.translate(x, y); g.fillStyle = vgrad(g, -h, 30, ...cs[i % 3]); g.fillRect(0, -h, w, h + 40); g.fillStyle = ['#7a3a4e', '#6a3f6e', '#8a4a44'][i % 3]; g.beginPath(); g.moveTo(-12, -h + 4); g.quadraticCurveTo(w * .3, -h - 18, w / 2, -h - 62); g.quadraticCurveTo(w * .7, -h - 18, w + 12, -h + 4); g.closePath(); g.fill(); for (let q = 0; q < 2; q++) for (let r = 0; r < 2; r++) if (R() < .85) { const X = w * (.28 + q * .44), Y = -h + 20 + r * 38; g.fillStyle = '#ffe2a0'; rr(g, X - 6, Y, 12, 18, 6); g.fill(); glow(g, X, Y + 9, 26, '#ffc36a', .45); } g.restore(); } for (const x of [120, 470, 880, 1330, 1690]) wrap(x, 100, q => blobTree(g, rng(x), q, -20, .9, ['#1c3560', '#2a5470', '#4a8a80'], b, 7)); }),
    k => layer(560, .5, k, (g, b) => { const D = '#17204e'; for (let i = 0; i < 4; i++) garland(g, b, i * 450, -430, i * 450 + 450, -430, 56, 20, FEST, 3.4); for (const x of [0, 450, 900, 1350, 1800]) { g.strokeStyle = D; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 6); g.lineTo(x, -434); g.stroke(); circ(g, x, -438, 7); g.fillStyle = PAL.gold; g.fill(); } const R = rng(171); for (let x = 60; x < T; x += 150) for (let i = 0; i < 16; i++) { g.fillStyle = pick0(R, ['#17404e', '#23685e', '#3a8a6c']); ell(g, x + (R() - .5) * 90, -8 - R() * 24, 14, 8, R() * 3); g.fill(); } })
  ],
  // 7 — Primeiro Sol
  [
    k => layer(420, .05, k, (g, b) => { const R = rng(181); glow(g, 900, -30, 420, '#fff0b0', 1); circ(g, 900, -26, 92); g.fillStyle = '#fff8dc'; g.fill(); glow(g, 900, -26, 210, '#fff6d0', .9); ridge(g, R, -52, [[26, 2], [14, 5], [6, 9]], ['#8a78b8', '#d99aa0'], ['#ffd0a0', '#6a64a8'], .13); }),
    k => layer(420, .2, k, (g, b) => { const R = rng(191); for (let i = 0; i < 16; i++) { const x = R() * T, y = -190 - R() * 210, s = .7 + R() * .8; for (let q = 0; q < 7; q++) { g.fillStyle = rgba(q % 2 ? '#fff6e6' : '#ffd9c0', .34); const X = x + (R() - .5) * 130 * s; for (const o of [0, -T, T]) { ell(g, X + o, y + (R() - .5) * 26 * s, 48 * s, 17 * s); g.fill(); } } } for (const x of [300, 760, 1250, 1640]) { g.fillStyle = '#4a5a9c'; g.beginPath(); g.moveTo(x - 40, -74); g.quadraticCurveTo(x, -66, x + 42, -76); g.lineTo(x + 26, -58); g.lineTo(x - 28, -58); g.fill(); g.fillStyle = '#fff3e0'; g.beginPath(); g.moveTo(x, -78); g.lineTo(x, -140); g.quadraticCurveTo(x + 34, -104, x + 30, -80); g.fill(); } }),
    k => layer(200, .5, k, (g, b) => { })
  ]
);
function pick0(R, a) { return a[floor(R() * a.length)]; }

function buildSky(i) {
  const s = SCN[i], w = 720, h = 720, c = mk(w, h), g = c.getContext('2d'), R = rng(i * 77 + 5);
  g.fillStyle = vgrad(g, 0, h * .84, ...s.sky); g.fillRect(0, 0, w, h);
  brush(g, 0, 0, w, h, R, [s.sky[1], s.sky[2], shade(s.sky[0], .2)], 240, .12, 260, 34, -.12);
  for (let j = 0; j < 9; j++) { // nuvens em aquarela
    const cx = R() * w, cy = h * (.2 + R() * .55), sc = 40 + R() * 90, col = mix(s.sky[3], '#fff6e0', R() * .4);
    for (let q = 0; q < 16; q++) { g.fillStyle = rgba(col, .035); ell(g, cx + (R() - .5) * sc * 4, cy + (R() - .5) * sc * .5, sc * (.4 + R() * .8), sc * .16 * (.5 + R()), -.06); g.fill(); }
  }
  grain(g, w, h); return c;
}
// Chão de cada cenário
const GT = 480, GH = 460;
function buildGround(i, k) {
  k = clamp(k, .5, 1.7); const c = mk(GT * k, GH * k), g = c.getContext('2d'), R = rng(i * 31 + 9); g.scale(k, k);
  const planks = (cols, h, line) => { g.fillStyle = vgrad(g, 0, h, ...cols); g.fillRect(0, 0, GT, h); for (let x = 0; x < GT; x += 48) { g.fillStyle = `rgba(${R() < .5 ? '255,230,180' : '40,20,20'},.1)`; g.fillRect(x, 0, 48, h); g.strokeStyle = line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 7, h); g.stroke(); } };
  const trim = (y, h) => { g.fillStyle = vgrad(g, y, y + h, '#ffe9ac', '#e0a640', '#8a5a22'); g.fillRect(0, y, GT, h); };
  if (i === 0) { g.fillStyle = vgrad(g, 30, GH, '#23377c', '#0f1a44'); g.fillRect(0, 30, GT, GH); for (let x = 0; x < GT; x += 40) { g.fillStyle = hgrad(g, x, x + 40, 'rgba(8,12,40,.55)', 'rgba(110,140,230,.22)', 'rgba(8,12,40,.5)'); g.fillRect(x, 46, 40, GH); } planks(['#d99a5c', '#a8683c'], 26, 'rgba(70,30,20,.5)'); trim(24, 16); }
  if (i === 1) { g.fillStyle = vgrad(g, 30, GH, '#363c80', '#121a48'); g.fillRect(0, 30, GT, GH); g.fillStyle = '#e9e0d2'; g.fillRect(0, 0, GT, 32); g.fillStyle = '#26315f'; for (let r = 0; r < 2; r++) { g.beginPath(); const y = 5 + r * 14; g.moveTo(0, y); for (let x = 0; x <= GT; x += 6) g.lineTo(x, y + 5 + sin(x * TAU / 96 + r * PI) * 5); for (let x = GT; x >= 0; x -= 6) g.lineTo(x, y + 11 + sin(x * TAU / 96 + r * PI) * 5); g.fill(); } trim(30, 9); for (let x = 0; x < GT; x += 160) { g.fillStyle = vgrad(g, 70, 230, '#0d1438', '#1a2356'); g.beginPath(); g.moveTo(x + 30, 240); g.lineTo(x + 30, 130); g.quadraticCurveTo(x + 80, 50, x + 130, 130); g.lineTo(x + 130, 240); g.fill(); g.strokeStyle = 'rgba(246,196,83,.55)'; g.lineWidth = 3; g.stroke(); glow(g, x + 80, 120, 60, '#ffc36a', .45); } }
  if (i === 2) { planks(['#c79a72', '#8a6048'], 24, 'rgba(30,20,40,.55)'); g.fillStyle = vgrad(g, 24, 44, '#5c4038', '#2c2434'); g.fillRect(0, 24, GT, 20); g.fillStyle = 'rgba(159,228,255,.4)'; g.fillRect(0, 0, GT, 2); for (const x of [60, 220, 380]) { g.fillStyle = hgrad(g, x, x + 26, '#2c2434', '#6a4c40', '#241c2e'); g.fillRect(x, 40, 26, GH); g.strokeStyle = '#33283a'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + 13, 100); g.lineTo(x + 70, 44); g.stroke(); } }
  if (i === 3) { g.fillStyle = vgrad(g, 20, GH, '#3a3454', '#171a3a'); g.fillRect(0, 16, GT, GH); for (let r = 0; r < 9; r++) for (let x = -(r % 2) * 40; x < GT; x += 80) { g.fillStyle = `rgba(${R() < .5 ? '150,120,170' : '20,16,46'},.2)`; rr(g, x + 3, 48 + r * 42, 74, 36, 9); g.fill(); } g.fillStyle = vgrad(g, 0, 34, '#7cc48a', '#2c7a68'); g.beginPath(); g.moveTo(0, 3); g.lineTo(GT, 3); g.lineTo(GT, 26); for (let x = GT; x >= 0; x -= 12) g.quadraticCurveTo(x - 3, 44 + (x * 7 % 13), x - 12, 26); g.fill(); g.lineCap = 'round'; for (let j = 0; j < 150; j++) { const x = R() * GT; g.strokeStyle = pick0(R, ['#a5e09a', '#4fa07c', '#dff0a8']); g.lineWidth = 2.4; g.globalAlpha = .7; g.beginPath(); g.moveTo(x, 12); g.lineTo(x + (R() - .5) * 8, R() * 5); g.stroke(); } g.globalAlpha = 1; for (let j = 0; j < 16; j++) { circ(g, R() * GT, 10 + R() * 12, 3); g.fillStyle = pick0(R, ['#ffd98a', '#ff9fb0', '#fff']); g.fill(); } }
  if (i === 4) { g.fillStyle = vgrad(g, 0, 26, '#8f7598', '#4f4270'); g.fillRect(0, 0, GT, 28); for (let x = 0; x < GT; x += 60) { g.strokeStyle = 'rgba(20,16,50,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 9, 26); g.stroke(); } trim(26, 9); g.fillStyle = vgrad(g, 35, 60, '#2c2754', '#17163a'); g.fillRect(0, 35, GT, 24); for (const x of [40, 280]) { g.fillStyle = hgrad(g, x, x + 60, '#17163a', '#443a6c', '#13122f'); g.fillRect(x, 58, 60, GH); } g.fillStyle = 'rgba(255,214,140,.55)'; g.fillRect(0, 0, GT, 2.4); }
  if (i === VILA) { g.fillStyle = vgrad(g, 30, GH, '#3f4a86', '#161f4c'); g.fillRect(0, 26, GT, GH); g.fillStyle = vgrad(g, 0, 34, '#d8c2ae', '#a08a94'); g.fillRect(0, 0, GT, 34); for (let r = 0; r < 3; r++) for (let x = -(r % 2) * 22; x < GT; x += 44) { g.fillStyle = `rgba(${R() < .5 ? '255,240,215' : '70,50,80'},.22)`; rr(g, x + 1.5, 1 + r * 11, 41, 9.4, 4); g.fill(); } trim(33, 8); for (let r = 0; r < 9; r++) for (let x = -(r % 2) * 40; x < GT; x += 80) { g.fillStyle = `rgba(${R() < .5 ? '130,140,200' : '12,18,54'},.2)`; rr(g, x + 3, 52 + r * 44, 74, 38, 9); g.fill(); } for (const x of [120, 360]) { g.fillStyle = '#1b2b70'; g.beginPath(); g.moveTo(x - 24, 41); g.lineTo(x + 24, 41); g.lineTo(x + 24, 104); g.lineTo(x, 88); g.lineTo(x - 24, 104); g.closePath(); g.fill(); g.strokeStyle = PAL.gold; g.lineWidth = 2.4; g.stroke(); drawLogo(g, x, 66, 12); } }
  brush(g, 0, 0, GT, 44, R, ['#fff0c8', '#0c1236', SCN[i].amb], 40, .1, 60, 6, 0); brush(g, 0, 44, GT, GH, R, [SCN[i].abyss, SCN[i].amb, '#0c1236'], 130, .09, 90, 20, i === 0 ? 1.55 : .1); grain(g, c.width, c.height); return c;
}
const PLAT = [['#d99a5c', '#23377c'], ['#e9e0d2', '#363c80'], ['#c79a72', '#4a3a48'], ['#8ccf92', '#3a3454'], ['#a58ab0', '#2c2754'], ['#c79a72', '#4a3a48'], ['#d8c2ae', '#34407c'], ['#fff3da', '#7a6ab0']];
const _plat = new Map();
function platSprite(i, w) {
  const key = i + '_' + w; let c = _plat.get(key); if (c) return c; const k = clamp(V.k, .6, 1.7), [a, b] = PLAT[i]; c = mk((w + 20) * k, 70 * k); const g = c.getContext('2d'); g.scale(k, k); g.translate(10, 8);
  g.fillStyle = vgrad(g, 10, 40, shade(b, .12), shade(b, -.35)); g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 8, 8); g.quadraticCurveTo(w - 12, 34, w * .7, 38); g.lineTo(w * .3, 38); g.quadraticCurveTo(12, 34, 8, 8); g.fill();
  g.fillStyle = vgrad(g, 0, 12, shade(a, .25), a); rr(g, 0, 0, w, 13, 6); g.fill(); g.fillStyle = vgrad(g, 11, 18, '#ffe9ac', '#b87a2c'); rr(g, 3, 11, w - 6, 6, 3); g.fill();
  brush(g, 0, 0, w, 40, rng(w), ['#fff2cc', '#141a44'], w / 5, .16, 34, 6); g.strokeStyle = 'rgba(255,248,224,.7)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(6, 1.6); g.lineTo(w - 6, 1.6); g.stroke();
  const n = max(3, round(w / 24)); for (let j = 0; j < n; j++) { const x = 14 + (w - 28) * j / (n - 1), y = 24 - abs(j / (n - 1) - .5) * 8; glow(g, x, y, 11, '#ffd98a', .7); circ(g, x, y, 2.4); g.fillStyle = '#fff6da'; g.fill(); }
  _plat.set(key, c); return c;
}

/* ---------- Montagem sob demanda ---------- */
const built = []; let bq = [];
function sceneJobs(i) { const b = built[i] || (built[i] = { layers: [], k: V.k }); const j = []; if (!b.sky) j.push(() => b.sky = buildSky(i)); LAYERS[i].forEach((fn, n) => { if (!b.layers[n]) j.push(() => b.layers[n] = fn(V.k)); }); if (i !== 5 && i !== SOL && !b.ground) j.push(() => b.ground = buildGround(i, V.k)); return j; }
function ensureScene(i, now) { const j = sceneJobs(i); if (now) j.forEach(f => f()); else if (!bq.length) bq = j; }
function dropScene(i) { const b = built[i]; if (b) { [b.sky, b.ground, ...b.layers.map(l => l && l.c)].forEach(c => { if (c) c.width = c.height = 1; }); built[i] = null; } for (const [k, c] of _plat) if (k[0] == i) { c.width = 1; _plat.delete(k); } }
function resetScenes() { bq = []; for (let i = 0; i < SCN.length; i++) dropScene(i); _plat.clear(); }

/* ---------- Desenho das camadas ---------- */
const STARS = (() => { const R = rng(99), a = []; for (let i = 0; i < 170; i++) a.push([R(), pow(R(), 1.3), .5 + R() * 1.5, R() * TAU, R() < .12]); return a; })();
function drawSky(g, i, a) { const b = built[i]; g.globalAlpha = a; g.drawImage(b.sky, 0, 0, V.w, V.gy / .84 * 1.02); if (V.h > V.gy / .84 * 1.02) { g.fillStyle = SCN[i].abyss; g.fillRect(0, V.gy / .84, V.w, V.h); } g.globalAlpha = 1; }
function drawStars(g, amt, t, dy) {
  g.fillStyle = '#fff6e0'; const H = V.gy * .8; for (const s of STARS) { const a = amt * (.35 + .65 * abs(sin(t * .7 + s[3]))) * (1 - s[1]); if (a < .06) continue; g.globalAlpha = min(1, a); if (s[4]) sparkle(g, s[0] * V.w, s[1] * H + dy, 5 * s[2], '#fff6e0', 1); else { circ(g, s[0] * V.w, s[1] * H + dy, s[2]); g.fill(); } } g.globalAlpha = 1;
}
function drawLayer(g, L, camx, camy, a, t, lift = 0) {
  if (!L) return; const y = V.gy - camy * (.25 + L.f * .75) - L.up - lift; let x = -((camx * L.f) % T); if (x > 0) x -= T; g.globalAlpha = a;
  for (let q = x; q < V.w; q += T) if (q + T > 0) {
    if (L.up === 700 && y > 0) g.drawImage(L.c, 0, 2, L.c.width, 1, q, -10, T + .6, y + 11);
    g.drawImage(L.c, q, y, T + .6, L.up + L.down);
    for (let j = 0; j < L.bulbs.length; j++) { const B = L.bulbs[j]; if ((j * 7) % 3) continue; const bx = q + B[0]; if (bx < -20 || bx > V.w + 20) continue; const s = sin(t * 2.4 + j * 1.7); if (s > .1) glow(g, bx, y + L.up + B[1], B[2] * 6, B[3], s * .55); }
  }
  g.globalAlpha = 1;
}
/* Água: reflete o que já foi pintado acima do horizonte, em faixas onduladas */
const refl = mk(8, 8), rg = refl.getContext('2d');
function drawWater(g, hy, a, t, tint, z = 1, zx = 0, zy = 0) {
  const k = V.k, W = canvas.width, py = (zy + (hy - zy) * z) * k, bot = canvas.height; if (py < 4 || py >= bot) return;
  const H = bot - py, ps = clamp(py / H, 1, 2.3), src = min(py, H * ps), q = .4; const rw = ceil(W * q), rh = ceil(src * q); if (refl.width !== rw || refl.height < rh || refl.height > rh * 1.6) { refl.width = rw; refl.height = rh; }
  rg.globalCompositeOperation = 'copy'; rg.drawImage(canvas, 0, py - src, W, src, 0, 0, rw, rh); rg.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = tint; g.fillRect(0, py, W, H);
  const sh = max(3, 4.6 * k * z), n = ceil(H / sh); g.globalAlpha = a * .86;
  for (let i = 0; i < n; i++) { const d = i * sh, u = d / H, sy = (src - (d + sh) * ps * .98) * q; if (sy < 0) break; const off = (sin(t * 1.7 + i * .55) * (1 + u * 9) + sin(t * .9 - i * .23) * (1 + u * 6)) * k; g.drawImage(refl, 0, sy, rw, max(1, sh * ps * q), off - W * .02, py + d, W * 1.04, sh + 1); }
  g.globalAlpha = a; g.fillStyle = vgrad(g, py, bot, rgba(tint, .1), rgba(tint, z > 1 ? .5 : .66)); g.fillRect(0, py, W, H);
  g.strokeStyle = 'rgba(255,240,205,.5)'; g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const u = ((i * 37) % 100) / 100, yy = py + (4 + u * u * 230) * k, xx = ((i * 211 + t * (8 + u * 20)) % (V.w + 160) - 80) * k, l = (10 + u * 46) * k; g.globalAlpha = a * (.12 + .3 * abs(sin(t * 1.3 + i * 2))); g.lineWidth = (1 + u * 2) * k; g.beginPath(); g.moveTo(xx - l, yy); g.quadraticCurveTo(xx, yy - 2.4 * k, xx + l, yy); g.stroke(); }
  g.restore();
}
