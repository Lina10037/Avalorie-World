/* ============================================================
   CENÁRIOS DOS JOGOS FEITOS COM A PINTURA DA VILA
   Castelo, montanhas, casas, balaustrada e pedras vêm da ilustração
   original. Sem as imagens, valem os desenhos de scenes.js.
   ============================================================ */
const P_TINT = ['#ffb070', '#4a4aa8', '#1f7fb8', '#8a4ab0', '#c07040', '#1c4a9c', '#8a7ad0', '#ffc890'];
function pintar(g, i, a, y0, y1) { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = P_TINT[i]; g.fillRect(-10, y0, T + 20, y1 - y0); g.restore(); }
function horizonte(i, k) { // castelo e montanhas ao longe, com neblina na base
  const B = 402, up = 430; return layer(up, .05, k, g => {
    const im = i === SOL ? IMG.sol : IMG.noite, c = mk(PW, up), q = c.getContext('2d'), y = B - up; q.drawImage(im, 0, max(0, y), PW, B, 0, -min(0, y), PW, B); q.globalCompositeOperation = 'destination-out'; q.drawImage(IMG.ceu, 0, max(0, y), PW, B, 0, -min(0, y), PW, B);
    const off = [0, 0, -250, -120, -330, -420, 0, -200][i] || 0, put = X => { g.drawImage(c, X, -up); const e = mk(456, up), h = e.getContext('2d'); h.translate(456, 0); h.scale(-1, 1); h.drawImage(c, 0, 0, 456, up, 0, 0, 456, up); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'destination-in'; h.fillStyle = hgrad(h, 0, 150, 'rgba(0,0,0,0)', '#000'); h.fillRect(0, 0, 456, up); g.drawImage(e, X + PW - 150, -up, 606, up); };
    for (const X of [off, off + T]) put(X); pintar(g, i, i === SOL ? .1 : .2, -up, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = vgrad(g, -130, 0, rgba(SCN[i].abyss, 0), rgba(mix(SCN[i].abyss, P_TINT[i], .35), .92)); g.fillRect(0, -130, T, 130); g.globalCompositeOperation = 'source-over'; });
}
function casas(i, k, f, up = 452) { return layer(up, f, k, (g, b) => { for (let j = 0; j < 4; j++) { g.save(); g.translate(j * 450 + (j % 2 ? 450 : 0), 0); if (j % 2) g.scale(-1, 1); g.drawImage(IMG.casario, 0, 0, 335, 335, 0, -450, 451, 452); g.restore(); } pintar(g, i, .16, -up, 0); for (let j = 0; j < 6; j++) garland(g, b, j * 300, -250 + (j % 2) * 34, j * 300 + 300, -250 + ((j + 1) % 2) * 34, 40, 13, i ? FEST : WARM, 3.2); g.globalCompositeOperation = 'source-atop'; g.fillStyle = vgrad(g, -90, 0, rgba(SCN[i].abyss, 0), rgba(SCN[i].abyss, .7)); g.fillRect(0, -90, T, 90); g.globalCompositeOperation = 'source-over'; }); }
function balaustres(g, i, h = 150) { // trechos de grade de pedra, espelhados para emendar
  const w = T / 6, s = [66, 100, 266, 170], sh = h; for (let j = 0; j < 6; j++) { g.save(); g.translate(j * w + (j % 2 ? w : 0), 0); if (j % 2) g.scale(-1, 1); g.transform(1, .115, 0, 1, 0, 0); g.drawImage(IMG.balaustrada, ...s, 0, -sh - 16, w + .6, sh + 20); g.restore(); } pintar(g, i, .14, -h - 60, 40);
}
const comPintura = (i, n, fn) => { const old = LAYERS[i][n]; LAYERS[i][n] = k => IMG.noite.ok && IMG.casario.ok && IMG.balaustrada.ok && IMG.ceu.ok ? fn(k, old) : old(k); };
for (const i of [0, 1, 2, 3, 4, 5, VILA, SOL]) comPintura(i, 0, k => horizonte(i, k));
comPintura(VILA, 1, k => casas(VILA, k, .22)); comPintura(0, 1, k => casas(0, k, .2)); comPintura(1, 1, k => casas(1, k, .24));
comPintura(0, 2, k => layer(640, .5, k, (g, b) => { balaustres(g, 0); for (let i = 0; i < 5; i++) garland(g, b, i * 360, -560, i * 360 + 360, -560, 54, 14, WARM, 3.6); for (const x of [180, 780, 1380]) lamp(g, b, x, 300, '#2a2030', WARM[0]); }));
comPintura(2, 2, k => layer(560, .52, k, (g, b) => { balaustres(g, 2, 132); for (const x of [225, 825, 1425]) lamp(g, b, x, 290, '#1a2036', WARM[0]); for (const x of [-375, 225, 825, 1425]) garland(g, b, x, -296, x + 600, -296, 66, 24, WARM, 3.4); }));
comPintura(3, 1, k => layer(520, .24, k, (g, b) => { balaustres(g, 3, 170); gazebo(g, b, 450, 1.1); gazebo(g, b, 1350, .95); }));
comPintura(4, 1, k => layer(300, .22, k, g => { g.translate(0, -46); balaustres(g, 4, 110); }));
comPintura(4, 2, k => layer(660, .54, k, (g, b) => { for (const x of [180, 630, 1080, 1530]) lamp(g, b, x, 320, '#1a1530', '#ffb95a'); for (let i = -1; i < 4; i++) garland(g, b, 180 + i * 450, -330, 630 + i * 450, -330, 62, 20, ['#ffc25e', '#ffe2a0'], 3.6); }));
const _ceu0 = buildSky; buildSky = i => { // céu pintado, esticado e tingido com as cores de cada fase
  if (!IMG.noite.ok) return _ceu0(i); const s = SCN[i], w = 720, h = 720, c = mk(w, h), g = c.getContext('2d'), im = i === SOL ? IMG.sol : IMG.noite; g.imageSmoothingQuality = 'high'; g.drawImage(im, 300, 0, 330, 120, 0, 0, w, h * .55); g.save(); g.translate(0, h * 1.1); g.scale(1, -1); g.drawImage(im, 300, 0, 330, 120, 0, 0, w, h * .56); g.restore(); g.globalAlpha = i === SOL ? .5 : .62; g.fillStyle = vgrad(g, 0, h * .84, ...s.sky); g.fillRect(0, 0, w, h); g.globalAlpha = 1; return c; };
const _chao0 = buildGround; buildGround = (i, k) => { // calçamento de pedra da praça
  if (!IMG.noite.ok || ![0, 1, 4, VILA].includes(i)) return _chao0(i, k); k = clamp(k, .5, 1.7); const c = mk(GT * k, GH * k), g = c.getContext('2d'); g.scale(k, k); const im = IMG.noite, m = (sx, sy, sw, sh, y, h) => { for (let j = 0; j < 2; j++) { g.save(); g.translate(j ? GT : 0, y); if (j) g.scale(-1, 1); g.drawImage(im, sx, sy, sw, sh, 0, 0, GT / 2 + .5, h); g.restore(); } };
  m(400, 690, 280, 52, 0, 44); g.fillStyle = 'rgba(255,226,170,.55)'; g.fillRect(0, 0, GT, 2.4); for (let r = 0; r < 4; r++) { g.save(); g.filter = 'none'; m(560 + (r % 2) * 60, 694, 230, 50, 52 + r * 104, 105); g.restore(); } g.fillStyle = vgrad(g, 44, GH * .8, rgba(SCN[i].abyss, .5), rgba(SCN[i].abyss, .93)); g.fillRect(0, 44, GT, GH); g.fillStyle = vgrad(g, 44, 54, '#2a1a10', '#6a4a30'); g.fillRect(0, 44, GT, 10); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 54, GT, 7); return c; };
