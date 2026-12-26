/* ============================================================
   PERSONAGENS — rigs 2D articulados
   Origem (0,0) = chão entre os pés. Virado para a direita.
   ============================================================ */
const HERO = {
  G: { name: 'Gabriella', full: 'Gabriella', skin: '#dfa079', skinD: '#a4603f', hair: '#38231b', hairL: '#8a5c3f', iris: '#5a2e18', lip: '#a83a48', voice: 1.5, col: '#ff8f7a', base: 'G', fem: 1, style: 'coque' },
  L: { name: 'Luiz Fernando', full: 'Luiz Fernando', skin: '#edb48d', skinD: '#b87852', hair: '#3f281d', hairL: '#90603f', iris: '#5b3a22', lip: '#b35a50', voice: .85, col: '#38bdf8', base: 'L', fem: 0, style: 'cachos', cam: 1 }
};
const FITS = {
  classico: { name: 'Clássico do Estúdio', G: { main: '#2f6bd0', dark: '#1b4193', shoe: '#2453ae' }, L: { main: '#4a80c4', dark: '#2a5494', pants: '#25365f', shoe: '#6d4326', strap: '#4a2c1c' } },
  gala: { name: 'Gala Virada 2027', G: { main: '#f8f3ec', dark: '#1d2f74', shoe: '#e9d9b4' }, L: { main: '#28449c', dark: '#16275f', pants: '#23242e', shoe: '#1a1a22', strap: '#16275f' } },
  cyber: { name: 'Cyber Neon do Canal', G: { main: '#1b2850', dark: '#0d1532', shoe: '#17244a' }, L: { main: '#1b2850', dark: '#0d1532', pants: '#131c3a', shoe: '#17244a', strap: '#0d1532' } },
  vip: { name: 'Dourado VIP 1M Subs', G: { main: '#f3bd3e', dark: '#a86a1c', shoe: '#f6d27a' }, L: { main: '#eab23a', dark: '#9c631c', pants: '#dda233', shoe: '#8a5a22', strap: '#7a4a1a' } },
  aurora: { name: 'Aurora 2027', G: { main: '#3f7fd6', dark: '#1a2a74', shoe: '#c9e8f4' }, L: { main: '#2a3f96', dark: '#121d58', pants: '#1a2560', shoe: '#101a4a', strap: '#1a2560' } },
  rua: { name: 'Conjunto Rua de Avalorie', garment: 'moletom', G: { main: '#2347b4', dark: '#13276c', pants: '#2c3350', shoe: '#f2efe6', strap: '#13276c' }, L: { main: '#2347b4', dark: '#13276c', pants: '#2c3350', shoe: '#f2efe6', strap: '#13276c' } },
  rubi: { name: 'Baile Rubi', G: { main: '#d8404e', dark: '#5c1424', shoe: '#ffd9a0' }, L: { main: '#b02c3c', dark: '#4a1420', pants: '#4a1420', shoe: '#2a1c1c', strap: '#4a1420' } },
  esmeralda: { name: 'Jardim Esmeralda', G: { main: '#4fbf8c', dark: '#14523e', shoe: '#f4e6b0' }, L: { main: '#2f8f68', dark: '#103c30', pants: '#103c30', shoe: '#2a1c1c', strap: '#103c30' } },
  sakura: { name: 'Festival das Flores', G: { main: '#f7bccb', dark: '#a8486c', shoe: '#fff3f6' }, L: { main: '#dc86a0', dark: '#6c2c48', pants: '#6c2c48', shoe: '#2a1c1c', strap: '#6c2c48' } },
  gelo: { name: 'Inverno do Lago', G: { main: '#dff2fb', dark: '#4a86b8', shoe: '#ffffff' }, L: { main: '#8fc0e0', dark: '#2c5880', pants: '#2c5880', shoe: '#2a1c1c', strap: '#2c5880' } },
  noturno: { name: 'Meia-Noite Estrelada', G: { main: '#5a4a9c', dark: '#1c1644', shoe: '#ffe39a' }, L: { main: '#40348c', dark: '#16123a', pants: '#16123a', shoe: '#2a1c1c', strap: '#16123a' } },
  tropical: { name: 'Verão no Píer', G: { main: '#ffb35c', dark: '#c84a3c', shoe: '#fff0c8' }, L: { main: '#f0924a', dark: '#8c3a34', pants: '#8c3a34', shoe: '#2a1c1c', strap: '#8c3a34' } },
  equipe: { name: 'Equipe Técnica', garment: 'moletom', G: { main: '#262b38', dark: '#12151d', pants: '#2c303c', shoe: '#1a1c24', strap: '#12151d' }, L: { main: '#262b38', dark: '#12151d', pants: '#2c303c', shoe: '#1a1c24', strap: '#12151d' } }
};
/* Personagens criados: o corpo e as cores dependem do perfil e da roupa vestida */
const garmentOf = (who, fit) => { const H = HERO[who]; if (fit === 'proprio') return H.garment || 'camisa'; return FITS[fit].garment || null; };
const bodyOf = (who, fit) => { const H = HERO[who], q = garmentOf(who, fit); return q ? (q === 'vestido' || q === 'saia' ? 'G' : 'L') : H.base; };
const fitC = (who, fit) => fit === 'proprio' ? HERO[who].own : FITS[fit][bodyOf(who, fit)];
const NEON = '#4ff0ff';
/* pose: [inclinação, cabeça, bF ombro, bF cotovelo, bT ombro, bT cotovelo, pF quadril, pF joelho, pT quadril, pT joelho, salto] */
const POSE = {
  idle: t => [.03 + sin(t * 2) * .012, sin(t * 1.1) * .035, -.16 + sin(t * 2) * .04, .32, .22 - sin(t * 2) * .04, .3, .1, .06, -.1, .05, 0],
  run: p => [.24, -.06, -sin(p) * 1.05 - .12, 1.35 - sin(p) * .25, sin(p) * 1.05 - .05, 1.35 + sin(p) * .25, .18 + sin(p) * .86, .24 + 1.35 * max(0, cos(p)), .18 - sin(p) * .86, .24 + 1.35 * max(0, -cos(p)), abs(sin(p)) * 7],
  walk: p => [.05, 0, -sin(p) * .45, .3, sin(p) * .45, .3, .02 + sin(p) * .42, .08 + .6 * max(0, cos(p)), .02 - sin(p) * .42, .08 + .6 * max(0, -cos(p)), 0],
  up: () => [.12, -.12, -1.05, -.35, 2.55, .3, 1.0, 1.35, -.35, .7, 0],
  apex: () => [.06, .02, -1.5, -.25, 1.9, .3, .75, 1.15, -.1, .95, 0],
  fall: t => [.02, .1, -2.05 + sin(t * 16) * .1, -.3, 2.1 + sin(t * 16) * .1, .3, .42, .5, -.35, .75, 0],
  land: () => [.34, -.18, -.75, .5, .85, .6, .95, 1.75, .35, 1.35, 0],
  squash: () => [.26, -.1, -1.05, .3, -.8, .3, .8, 1.5, .3, 1.2, 0],
  wind: () => [-.2, .05, -1.0, 1.5, .35, 1.9, .3, .35, -.4, .3, 0],
  hit: () => [.2, -.1, 1.45, .08, 1.35, .3, .55, .35, -.5, .15, 0],
  hurt: t => [-.36, .24, -1.5 + sin(t * 30) * .15, -.5, 1.75, .5, .62, .5, -.05, .4, 0],
  cheer: t => [-.04, sin(t * 6) * .06, -2.55 + sin(t * 10) * .22, -.25, 2.5 - sin(t * 10) * .22, .3, .14, .1, -.14, .1, max(0, sin(t * 9)) * 9],
  wave: t => [-.02, .06, -.2, .35, 2.45, .35 + sin(t * 9) * .4, .1, .06, -.1, .05, 0]
};
const pt = (x, y, a, l) => [x + sin(a) * l, y + cos(a) * l];

function cap(g, x1, y1, x2, y2, w1, w2) { const a = atan2(y2 - y1, x2 - x1); g.beginPath(); g.arc(x1, y1, w1, a + PI / 2, a - PI / 2); g.arc(x2, y2, w2, a - PI / 2, a + PI / 2); g.closePath(); }
// Membro de dois segmentos com contorno e luz pintada
function limb(g, A, B, C, w, c1, c2, o) {
  const ol = o || shade(c1, -.55); g.lineJoin = 'round'; g.strokeStyle = ol; g.lineWidth = 2.2;
  cap(g, ...A, ...B, w[0], w[1]); g.stroke(); cap(g, ...B, ...C, w[1], w[2]); g.stroke();
  g.fillStyle = c2; g.fill(); g.fillStyle = c1; cap(g, ...A, ...B, w[0], w[1]); g.fill();
  if (c1 === c2) { cap(g, ...B, ...C, w[1], w[2]); g.fill(); }
  g.lineCap = 'round'; g.globalAlpha *= .34; g.strokeStyle = shade(c1, .5); g.lineWidth = w[1] * .55; const d = w[1] * .36;
  g.beginPath(); g.moveTo(A[0] + d, A[1]); g.lineTo(B[0] + d, B[1]); g.stroke(); g.strokeStyle = shade(c2, .5); g.beginPath(); g.moveTo(B[0] + d, B[1]); g.lineTo(C[0] + d * .8, C[1]); g.stroke(); g.globalAlpha /= .34;
}
function curls(g, list, base, hi) { // cachos: massa escura + mechas em espiral
  g.fillStyle = shade(base, -.4); for (const c of list) { circ(g, c[0], c[1], c[2] + 1.2); g.fill(); }
  g.fillStyle = base; for (const c of list) { circ(g, c[0], c[1], c[2]); g.fill(); }
  g.lineCap = 'round'; for (let i = 0; i < list.length; i++) { const c = list[i], r = c[2]; g.strokeStyle = hi; g.lineWidth = r * .24; g.globalAlpha *= .75; g.beginPath(); g.arc(c[0], c[1], r * .62, -2.5 + i * .4, -.5 + i * .4); g.stroke(); g.globalAlpha *= .6; g.lineWidth = r * .17; g.beginPath(); g.arc(c[0] + r * .1, c[1] + r * .1, r * .28, -2 + i, .6 + i); g.stroke(); g.globalAlpha /= .45; }
}
function strand(g, x, y, sway, n, r, base, hi) { const L = []; for (let i = 0; i < n; i++) L.push([x + sway * i * i * .28 + (i % 2 ? 1.7 : -1.7), y + i * r * 1.42, r * (1 - i * .1)]); curls(g, L, base, hi); }

function drawCamera(g, x, y, a, s, gold) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); const b = gold ? '#e5ab37' : '#333a55';
  g.fillStyle = shade(b, -.5); rr(g, -13.4, -9.6, 27, 19.2, 4); g.fill(); g.fillStyle = vgrad(g, -9, 9, shade(b, .3), b, shade(b, -.3)); rr(g, -12, -8.4, 24.4, 16.8, 3.4); g.fill(); g.fillStyle = shade(b, .1); rr(g, -6, -12, 11, 5, 2); g.fill();
  circ(g, 2, .6, 7.4); g.fillStyle = '#10152e'; g.fill(); circ(g, 2, .6, 5.4); const f = g.createRadialGradient(0, -1.5, .4, 2, .6, 5.6); f.addColorStop(0, '#d8f6ff'); f.addColorStop(.4, '#3f9fe0'); f.addColorStop(1, '#142a66'); g.fillStyle = f; g.fill(); circ(g, .2, -1.4, 1.4); g.fillStyle = '#fff'; g.fill(); circ(g, -8.6, -4.6, 1.5); g.fillStyle = PAL.red; g.fill(); g.restore();
}
function drawMic(g, x, y, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#6d4a1c'; cap(g, 0, 8, 0, -8, 2.4, 3.6); g.fill(); g.fillStyle = '#e0ab3c'; cap(g, 0, 7, 0, -8, 1.6, 2.8); g.fill(); circ(g, 0, -13, 6.2); g.fillStyle = '#7a5520'; g.fill(); circ(g, 0, -13, 5.2); g.fillStyle = '#ffe08c'; g.fill(); g.strokeStyle = 'rgba(120,76,20,.6)'; g.lineWidth = .8; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(-5, -13 + i * 2.6); g.lineTo(5, -13 + i * 2.6); g.moveTo(i * 2.6, -18); g.lineTo(i * 2.6, -8); g.stroke(); } g.restore(); }

function shoe(g, who, fit, x, y, a, flat, c) {
  const dressy = bodyOf(who, fit) === 'G';
  g.save(); g.translate(x, y); g.rotate(a); const col = c.shoe, ol = shade(col, -.55); g.lineWidth = 1.8; g.strokeStyle = ol; g.fillStyle = col;
  if (dressy && fit !== 'cyber') { g.beginPath(); g.moveTo(-5, -4); g.quadraticCurveTo(-6, 5, -4.4, 8); g.lineTo(-2.2, 8); g.lineTo(-1.4, 3.6); g.quadraticCurveTo(5, 8.6, 14, 8); g.quadraticCurveTo(15.6, 5.6, 11, 3); g.quadraticCurveTo(5, .6, 4, -3); g.closePath(); g.stroke(); g.fill(); g.fillStyle = shade(col, .45); ell(g, 9.4, 5, 3, 1.1, .3); g.fill(); }
  else { const boot = fit === 'cyber' || fit === 'vip'; if (boot) { g.beginPath(); g.moveTo(-6.4, -13); g.lineTo(6.4, -13); g.lineTo(6, 2); g.lineTo(-6, 2); g.closePath(); g.stroke(); g.fill(); }
    g.beginPath(); g.moveTo(-6.6, -5); g.quadraticCurveTo(-8.4, 4, -6.6, 8); g.lineTo(14, 8); g.quadraticCurveTo(17, 4, 11, .6); g.quadraticCurveTo(6, -1, 5.6, -5); g.closePath(); g.stroke(); g.fill(); g.fillStyle = shade(col, -.45); rr(g, -7, 6, 22.4, 2.8, 1.4); g.fill(); g.fillStyle = shade(col, .4); ell(g, 9, 2.8, 3.6, 1.2, .3); g.fill();
    if (fit === 'cyber') { g.strokeStyle = NEON; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, 6); g.lineTo(14, 6); g.moveTo(-6, -11); g.lineTo(6, -11); g.moveTo(1, -10); g.lineTo(2, 0); g.stroke(); } }
  g.restore();
}

/* ---------- Rosto ---------- */
function drawFace(g, who, F) {
  const H = HERO[who], girl = H.fem, bl = max(F.blink, F.mood ? 0 : H.lid || 0), look = F.look || 0, ly = F.lookY || 0;
  const eyes = [[-1.5, .5, girl ? 4.5 : 4.1, girl ? 5.6 : 5], [11.6, .5, girl ? 3.7 : 3.4, girl ? 5.5 : 4.9]], surprise = F.mood === 'hurt' ? 1.16 : 1;
  for (const [x, y, a, b] of eyes) {
    const h = max(.5, b * (1 - bl)) * surprise;
    if (bl > .8) { g.strokeStyle = shade(H.hair, -.2); g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - a, y + 1); g.quadraticCurveTo(x, y + 3.2, x + a, y + 1); g.stroke(); continue; }
    ell(g, x, y, a, h); g.fillStyle = '#fffaf0'; g.fill(); g.save(); g.clip();
    const ix = x + 1 + look * 1.3, iy = y + .5 + ly; ell(g, ix, iy, a * .7, b * .74); g.fillStyle = H.iris; g.fill(); ell(g, ix, iy + 1.4, a * .5, b * .44); g.fillStyle = shade(H.iris, .28); g.fill(); ell(g, ix, iy, a * .36, b * .42); g.fillStyle = '#170d12'; g.fill(); circ(g, ix - 1.2, iy - 2, 1.35); g.fillStyle = '#fff'; g.fill(); circ(g, ix + 1.2, iy + 1.8, .7); g.fill(); g.fillStyle = 'rgba(40,20,40,.22)'; g.fillRect(x - a, y - h, a * 2, 2); g.restore();
    g.strokeStyle = '#1f1013'; g.lineCap = 'round'; g.lineWidth = girl ? 2 : 1.6; g.beginPath(); g.moveTo(x - a - .3, y - h * .35); g.quadraticCurveTo(x, y - h * 1.35, x + a + .3, y - h * .4); g.stroke();
    if (girl) { const d = x < 5 ? -1 : 1; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + d * a * .95, y - h * .45); g.lineTo(x + d * (a + 2.2), y - h * .8); g.moveTo(x + d * a * .6, y - h * .85); g.lineTo(x + d * (a + .6), y - h - 1.4); g.stroke(); }
  }
  const br = F.brow || 0, m = F.mood || H.exp || ''; g.strokeStyle = shade(H.hair, .06); g.lineCap = 'round'; g.lineWidth = girl ? 2 : 2.9; const by = -8.4 - br * 2.4, ang = m === 'fierce' ? 2 : m === 'hurt' || m === 'soft' || m === 'sad' ? -2.4 : -.9;
  g.beginPath(); g.moveTo(-6.5, by + 1 - ang * .4); g.quadraticCurveTo(-2, by - 2, 2.8, by + ang); g.stroke(); g.beginPath(); g.moveTo(8.6, by + ang); g.quadraticCurveTo(12, by - 2, 15.2, by + 1 - ang * .4); g.stroke();
  g.strokeStyle = H.skinD; g.lineWidth = 1.5; g.beginPath(); g.moveTo(7, 3); g.quadraticCurveTo(10, 7.4, 6.2, 7.8); g.stroke();
  g.fillStyle = 'rgba(240,90,80,.2)'; ell(g, -4, 9, 4.4, 2.6); g.fill(); ell(g, 14, 8.6, 2.8, 2.3); g.fill();
  if (H.det) { if (H.det.includes('sardas')) { g.fillStyle = rgba(H.skinD, .6); for (const [a, b] of [[-6, 7], [-3, 8.6], [-1, 6.6], [11, 7.6], [14, 6.6], [13, 9]]) { circ(g, a, b, .8); g.fill(); } } if (H.det.includes('cicatriz')) { g.strokeStyle = rgba(H.skinD, .9); g.lineWidth = 1.5; g.beginPath(); g.moveTo(13, -9); g.lineTo(16, 6); g.stroke(); } if (H.det.includes('corado')) { g.fillStyle = 'rgba(240,90,80,.3)'; ell(g, -4, 9, 5.4, 3); g.fill(); ell(g, 14, 8.6, 3.2, 2.7); g.fill(); } }
  // boca
  const o = F.open || 0, mx = 6, my = 12.2; g.lineWidth = 1.7; g.strokeStyle = shade(H.lip, -.35);
  if (m === 'hurt') { ell(g, mx, my + 1, 3, 4); g.fillStyle = '#5a1420'; g.fill(); g.stroke(); }
  else if (o > .12 || m === 'happy' || m === 'fierce') { const h = m === 'happy' ? 5.4 : m === 'fierce' ? 6 : 1.5 + o * 5.5, w = m === 'happy' ? 6 : 4.8, lips = () => { g.beginPath(); g.moveTo(mx - w, my - 1); g.quadraticCurveTo(mx, my + .4, mx + w, my - 1.4); g.quadraticCurveTo(mx + w * .7, my + h, mx, my + h); g.quadraticCurveTo(mx - w * .7, my + h, mx - w, my - 1); g.closePath(); }; lips(); g.fillStyle = '#5a1420'; g.fill(); g.save(); g.clip(); g.fillStyle = '#fffaf2'; g.fillRect(mx - w, my - 2, w * 2, 3.1); g.fillStyle = '#e8707a'; ell(g, mx, my + h, w * .6, 2.2); g.fill(); g.restore(); lips(); g.stroke(); }
  else if (m === 'sad') { g.beginPath(); g.moveTo(mx - 4.6, my + 2.4); g.quadraticCurveTo(mx, my - 1.8, mx + 4.6, my + 2); g.stroke(); }
  else if (m === 'serio') { g.beginPath(); g.moveTo(mx - 4.6, my + .6); g.lineTo(mx + 4.6, my + .2); g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 5.4, my - .6); g.quadraticCurveTo(mx, my + 4.2, mx + 5.2, my - 1.2); g.stroke(); if (girl) { g.strokeStyle = H.lip; g.lineWidth = 1.8; g.beginPath(); g.moveTo(mx - 2.6, my + 2.8); g.quadraticCurveTo(mx, my + 4.2, mx + 2.6, my + 2.4); g.stroke(); } }
}

/* ---------- Cabeça ---------- */
function drawHead(g, who, fit, F, S) {
  const H = HERO[who], hx = S.hx || 0, hy = S.hy || 0;
  if (H.style !== 'cachos' && H.style !== 'coque') hairBack(g, H, S); else if (H.style === 'coque') { // coque atrás/alto
    const bx = -5 + hx * .9, by = -31 + hy * .5; curls(g, [[bx - 9, by + 5, 7], [bx + 9, by + 5, 7], [bx - 11, by - 4, 7], [bx + 11, by - 4, 7], [bx - 6, by - 12, 7], [bx + 6, by - 12, 7], [bx, by - 15, 6], [bx, by - 2, 9.5], [bx + 1, by + 7, 7]], H.hair, H.hairL);
    strand(g, -14 + hx * .2, 2, hx * .35 - .2, 5, 3.6, H.hair, H.hairL);
  } else curls(g, [[-14, 4, 6], [-12, 10, 4.6]], H.hair, H.hairL);
  // pescoço vem do corpo; aqui o rosto
  const f = g.createRadialGradient(6, -4, 3, 2, 0, 25); f.addColorStop(0, shade(H.skin, .2)); f.addColorStop(.6, H.skin); f.addColorStop(1, shade(H.skin, -.16));
  g.beginPath(); if (H.fem) { g.moveTo(-15, -6); g.bezierCurveTo(-17, 9, -7, 18.6, 5, 19.4); g.bezierCurveTo(14, 18.4, 18.6, 8, 17.6, -5); g.bezierCurveTo(16, -22, -12, -23, -15, -6); } else { g.moveTo(-15, -6); g.bezierCurveTo(-16.5, 8, -9, 17, 1, 20.4); g.quadraticCurveTo(6, 21.6, 10, 19.6); g.bezierCurveTo(16.6, 14, 19, 6, 17.8, -5); g.bezierCurveTo(16, -22, -12, -23, -15, -6); }
  g.closePath(); g.lineWidth = 2; g.strokeStyle = shade(H.skinD, -.35); g.stroke(); g.fillStyle = f; g.fill();
  g.save(); g.clip(); g.strokeStyle = rgba(shade(H.skin, .45), .3); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, -10); g.quadraticCurveTo(18, 2, 13, 12); g.stroke(); g.fillStyle = rgba(H.skinD, .22); ell(g, -11, 9, 6, 12, .2); g.fill(); g.restore();
  drawFace(g, who, F);
  ell(g, -10.5, 3, 3.6, 5.2, -.15); g.fillStyle = H.skin; g.fill(); g.strokeStyle = shade(H.skinD, -.2); g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.arc(-10, 3, 2, -1.8, 1.2); g.lineWidth = 1; g.stroke();
  if (H.style !== 'cachos' && H.style !== 'coque') { hairFront(g, H, S); headFit(g, H, fit); } else if (H.style === 'coque') {
    // cabelo preso com linha cacheada
    g.beginPath(); g.moveTo(-16, 1); g.bezierCurveTo(-21, -20, -7, -27, 2, -26.4); g.bezierCurveTo(14, -26, 20.6, -16, 18.6, -4); g.bezierCurveTo(16, -12, 10, -15.4, 3, -15.6); g.bezierCurveTo(-5, -15.4, -10, -9, -11.6, -2); g.closePath(); g.strokeStyle = shade(H.hair, -.4); g.lineWidth = 2; g.stroke(); g.fillStyle = H.hair; g.fill();
    g.strokeStyle = rgba(H.hairL, .65); g.lineCap = 'round'; for (let i = 0; i < 7; i++) { g.lineWidth = 1.4; g.beginPath(); g.moveTo(-13 + i * 4.8, -7 - sin(i / 6 * PI) * 8); g.quadraticCurveTo(-10 + i * 3.4, -19, -5 + i * .8, -25); g.stroke(); }
    strand(g, -11.5 + hx * .1, -1, hx * .3, 5, 3, H.hair, H.hairL); strand(g, 17.6, -7, hx * .32 + .12, 5, 2.9, H.hair, H.hairL);
    circ(g, -10.6, 9.8, 1.9); g.fillStyle = fit === 'cyber' ? NEON : '#ffd97a'; g.fill();
    if (0) { starPath(g, 7, -26, 7.6); g.fillStyle = '#b87a2c'; g.lineWidth = 2.4; g.strokeStyle = '#8a5a22'; g.stroke(); g.fillStyle = '#ffe08c'; g.fill(); sparkle(g, 5.4, -28, 5, '#fff', .9); }
    if (fit === 'cyber') { g.strokeStyle = NEON; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-15 + hx * .5, -24); g.quadraticCurveTo(-4, -20, 8 + hx * .5, -25); g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#17244a'; g.beginPath(); g.arc(1, -4, 21.5, PI * 1.04, PI * 1.72); g.stroke(); g.lineWidth = 1.3; g.strokeStyle = NEON; g.stroke(); rr(g, -17, -6, 9.6, 16, 4.6); g.fillStyle = '#17244a'; g.fill(); g.lineWidth = 1.7; g.stroke(); }
    if (fit === 'vip') { g.fillStyle = '#f6c453'; g.strokeStyle = '#8a5a22'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-12, -20); g.lineTo(-10, -29); g.lineTo(-5, -24.6); g.lineTo(-1, -34); g.lineTo(4, -25.4); g.lineTo(9, -34.6); g.lineTo(12, -24.6); g.lineTo(18, -27); g.lineTo(18, -16); g.quadraticCurveTo(4, -24, -12, -20); g.closePath(); g.stroke(); g.fill(); for (const [x, y] of [[-1, -25.6], [9, -25], [4, -22.8]]) { circ(g, x, y, 1.6); g.fillStyle = '#fff'; g.fill(); } }
  } else {
    curls(g, [[-15 + hx * .1, -3, 5.4], [-15 + hx * .2, -11, 6.8], [-11 + hx * .3, -19, 7.6], [-3 + hx * .4, -24, 8], [6 + hx * .4, -25, 7.6], [14 + hx * .4, -20, 6.8], [18 + hx * .3, -13, 5], [-5 + hx * .2, -14, 6.4], [3 + hx * .3, -17, 6.6], [10.4 + hx * .35, -15.6, 5.8], [-11, -7, 4.6], [-12, 0, 3.4]], H.hair, H.hairL);
    if (fit === 'cyber') { rr(g, -6, -6, 25.6, 11.6, 5); g.fillStyle = 'rgba(16,40,84,.72)'; g.fill(); g.fillStyle = 'rgba(79,240,255,.32)'; g.fill(); g.strokeStyle = NEON; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.globalAlpha *= .8; g.beginPath(); g.moveTo(-1, -3); g.lineTo(7, -3.4); g.stroke(); g.globalAlpha /= .8; g.strokeStyle = '#17244a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -.6); g.lineTo(-12, .4); g.stroke(); }
  }
  if (H.acc) headAcc(g, H, S);
}

/* ---------- Corpo inteiro ----------
   P = pose; F = rosto; S = molas {hx,hy,skirt,cam}; o = {tool} */
function drawBody(g, who, fit, P, F, S, o = {}) {
  const H = HERO[who], c = fitC(who, fit), girl = bodyOf(who, fit) === 'G', gar = garmentOf(who, fit), slim = H.fem && !girl ? .86 : 1, TH = 31, SH = 31, neon = fit === 'cyber';
  let kF = pt(3, 0, P[6], TH), fF = pt(...kF, P[6] - P[7], SH), kB = pt(-3, 0, P[8], TH), fB = pt(...kB, P[8] - P[9], SH);
  const hipY = -max(fF[1], fB[1]) - 8 - P[10]; g.save(); g.translate(0, hipY); g.lineJoin = 'round';
  const footA = (k, f, other) => { const a = -(atan2(f[0] - k[0], f[1] - k[1])), ground = f[1] >= max(fF[1], fB[1]) - 6 && P[10] < 5; return ground ? a * .12 : a * .8 + .12; };
  const legc = girl ? [H.skin, neon ? c.shoe : H.skin] : [c.pants, fit === 'proprio' && H.extra === 'shorts' ? H.skin : c.pants], lw = girl ? [7.6, 5.6, 3.7] : [8.2 * slim, 6.7 * slim, 5.4 * slim], foot = (k, f) => shoe(g, who, fit, f[0], f[1] + 0, footA(k, f), 0, c);
  if (!girl && fit === 'aurora') coatTail(g, H, S, P, kF, kB);
  // capa VIP
  const capeC = !girl && fit === 'vip' ? '#2f55c4' : H.acc && H.acc.includes('capa') ? '#a8283a' : H.acc && H.acc.includes('caparoxa') ? '#6a4aa8' : '';
  if (capeC) { const f = clothOf(S, 34, 14).f; g.fillStyle = vgrad(g, -40, 40, shade(capeC, .12), shade(capeC, -.45)); g.strokeStyle = shade(capeC, -.65); g.lineWidth = 2; g.beginPath(); g.moveTo(8, -38); g.lineTo(-8, -38); for (let q = 1; q < 6; q++) g.lineTo(f[q][0] - q * 2.4, f[q][1]); g.quadraticCurveTo((f[5][0] + 6) / 2, max(f[5][1], 20) + 6, 8, 26); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = '#ffd97a'; g.lineWidth = 2; g.beginPath(); for (let q = 1; q < 6; q++) g.lineTo(f[q][0] - q * 2.4 + 2, f[q][1]); g.stroke(); }
  if (girl && fit === 'gala') { const cl = clothOf(S, 58, 21); g.strokeStyle = '#8d8794'; g.lineWidth = 1.6; ribbon(g, cl, '#efe9ea', 6, 15); g.strokeStyle = 'rgba(214,176,96,.8)'; g.lineWidth = 1.2; g.beginPath(); const f = cl.f; g.moveTo(f[3][0] - 4, f[3][1]); g.lineTo(f[5][0] - 5, f[5][1]); g.stroke(); }
  if (H.acc) { g.save(); g.rotate(P[0]); bodyBackAcc(g, H, S); g.restore(); }
  // braço de trás
  const sa = P[0], shB = [7 * cos(sa) + 34 * sin(sa), 7 * sin(sa) - 34 * cos(sa)], shF = [-5 * cos(sa) + 34 * sin(sa), -5 * sin(sa) - 34 * cos(sa)];
  const eB = pt(...shB, P[4], 21), hB = pt(...eB, P[4] + P[5], 19), eF = pt(...shF, P[2], 21), hF = pt(...eF, P[2] + P[3], 19);
  const slv = girl ? (neon ? [c.main, c.main] : [H.skin, H.skin]) : [c.main, fit === 'classico' || gar === 'camiseta' || gar === 'camisa' || gar === 'lisa' || (gar === 'macacao') ? H.skin : c.main], aw = girl ? [4.8, 3.9, 3] : [6.2 * slim, 5.1 * slim, 4 * slim];
  const arm = (s, e, h, dk) => { limb(g, s, e, h, aw, shade(slv[0], dk), shade(slv[1], dk)); circ(g, h[0], h[1], girl ? 3.9 : 4.6); g.strokeStyle = shade(H.skinD, -.35); g.lineWidth = 1.8; g.stroke(); g.fillStyle = shade(H.skin, dk); g.fill(); if (neon) { g.strokeStyle = NEON; g.lineWidth = 1.4; g.beginPath(); g.moveTo(s[0] + 2, s[1]); g.lineTo(e[0] + 2, e[1]); g.lineTo(h[0] + 1, h[1]); g.stroke(); } if (fit === 'vip' && !girl) { const q = [lerp(e[0], h[0], .72), lerp(e[1], h[1], .72)]; circ(g, q[0], q[1], 5); g.fillStyle = '#2348b0'; g.fill(); } if (girl && (fit === 'vip' || fit === 'gala')) { const q = [lerp(e[0], h[0], .8), lerp(e[1], h[1], .8)]; circ(g, q[0], q[1], 3.8); g.strokeStyle = '#ffe08c'; g.lineWidth = 1.8; g.stroke(); } };
  arm(shB, eB, hB, -.14);
  // perna de trás
  limb(g, [-3, 0], kB, fB, lw, shade(legc[0], -.16), shade(legc[1], -.16)); foot(kB, fB);
  const front = () => { limb(g, [3, 0], kF, fF, lw, legc[0], legc[1]); foot(kF, fF); if (neon && !girl) { g.strokeStyle = NEON; g.lineWidth = 1.5; g.beginPath(); g.moveTo(5, 2); g.lineTo(kF[0] + 2, kF[1]); g.lineTo(fF[0] + 2, fF[1] - 12); g.stroke(); rr(g, kF[0] - 4, kF[1] - 5, 9, 10, 3); g.stroke(); } };
  if (!(girl && (fit === 'vip' || fit === 'aurora' || fit === 'gala'))) front(); else if (fit === 'gala') front();
  if (!girl && fit === 'aurora') coatFront(g, H, S, P, kF, kB);
  // saia / vestido
  if (girl) {
    const long = fit === 'vip' || fit === 'aurora' || fit === 'gala', dy = long ? 47 : neon ? 19 : gar === 'curto' ? 20 : 24, hemW = fit === 'gala' ? 22 : long ? 19 : 17, cl = clothOf(S, dy + 13, hemW); S.legL = min(kF[0], kB[0], -4); S.legR = max(kF[0], kB[0], 4); const R1 = ROWS - 1, hl = cl.c[0][R1][0], hr = cl.c[COLS - 1][R1][0];
    const f = fit === 'aurora' ? auroraGrad(g, -14, dy) : fit === 'gala' ? hgrad(g, hl, hr, '#13225c', '#243f96', '#1a2f7c') : hgrad(g, hl, hr, c.dark, c.main, shade(c.main, .22), c.main); g.fillStyle = f; g.strokeStyle = shade(c.dark, -.4); g.lineWidth = 2; skirtPath(g, cl); g.stroke(); g.fill(); g.save(); g.clip(); g.lineCap = 'round';
    if (fit === 'gala') { const P2 = (i, j, k = 0) => lerp(cl.c[i][j][0], cl.c[min(COLS - 1, i + 1)][j][0], k), Y2 = (i, j) => cl.c[i][j][1]; g.fillStyle = vgrad(g, -13, dy, '#fffdf8', '#e6dfe4'); g.beginPath(); g.moveTo(P2(1, 0, .6), -13); g.quadraticCurveTo(P2(1, 2, .4), Y2(1, 2), P2(1, R1, .35), Y2(1, R1) + 6); g.lineTo(P2(3, R1, .1), Y2(3, R1) + 6); g.quadraticCurveTo(P2(2, 2, .9), Y2(3, 2), P2(2, 0, .8), -13); g.fill(); g.strokeStyle = '#d9b25c'; g.lineWidth = 1.6; g.stroke(); for (const d of [0, 1]) { const e = d ? COLS - 1 : 0, q = d ? 3 : 0, a = d ? -4 : 4; g.fillStyle = '#f4eff0'; g.beginPath(); g.moveTo(d ? 5 : -4, -13); g.lineTo(d ? 10 : -9, -13); g.lineTo(cl.c[e][2][0] - a, cl.c[e][2][1]); g.lineTo(cl.c[e][R1][0] - a, cl.c[e][R1][1] - 6); g.quadraticCurveTo(cl.c[e][2][0] + a * .8, cl.c[e][2][1] + 10, cl.c[e][2][0] + a * 1.5, cl.c[e][2][1] - 5); g.quadraticCurveTo(cl.c[q + (d ? 0 : 1)][1][0], cl.c[1][1][1], d ? 5 : -4, -13); g.fill(); g.strokeStyle = '#d9b25c'; g.lineWidth = 1.4; g.stroke(); } }
    else for (let i = 1; i < COLS - 1; i++) { g.strokeStyle = i % 2 ? rgba(shade(c.main, .5), .42) : rgba(c.dark, .5); g.lineWidth = 2.2; colLine(g, cl, i); g.stroke(); }
    if (long) for (let i = 0; i < 40; i++) { const u = (i * 37 % 100) / 100 * (COLS - 1.01), q = sqrt((i * 61 % 100) / 100) * (R1 - .01), a = floor(u), b = floor(q), A = cl.c[a], B = cl.c[a + 1], x = lerp(lerp(A[b][0], B[b][0], u - a), lerp(A[b + 1][0], B[b + 1][0], u - a), q - b), y = lerp(A[b][1], A[b + 1][1], q - b), al = .3 + .7 * abs(sin((S.t || 0) * 3 + i * 2.1)); g.globalAlpha *= al; g.fillStyle = fit === 'aurora' ? '#e6f8ff' : fit === 'gala' ? '#fffbe8' : i % 3 ? '#fff0b0' : '#fffbe8'; circ(g, x, y, fit === 'gala' ? .8 : 1.1 + (i % 3) * .4); g.fill(); g.globalAlpha /= al; }
    if (neon || gar === 'saia') { g.strokeStyle = neon ? NEON : shade(c.main, .4); g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < COLS; i++) g.lineTo(cl.c[i][R1][0], cl.c[i][R1][1] + 1); g.stroke(); }
    g.restore();
    if (long && fit !== 'gala') { g.save(); g.beginPath(); g.moveTo(5, 3); g.quadraticCurveTo(kF[0] - 3, kF[1] - 4, fF[0] - 9, 80); g.lineTo(max(hr, fF[0]) + 26, 80); g.lineTo(max(hr, kF[0]) + 12, 24); g.closePath(); g.clip(); front(); g.restore(); g.strokeStyle = fit === 'aurora' ? '#dff6ff' : '#fff0b0'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(5, 3); g.quadraticCurveTo(kF[0] - 3, kF[1] - 4, min(fF[0] - 9, hr - 2), dy); g.stroke(); }
  }
  // tronco
  g.save(); g.rotate(sa);
  g.fillStyle = H.skin; g.strokeStyle = shade(H.skinD, -.35); g.lineWidth = 2; g.beginPath(); g.moveTo(-3.6, -36); g.lineTo(-3, -49); g.lineTo(6.4, -49); g.lineTo(6.6, -36); g.closePath(); g.stroke(); g.fill(); g.fillStyle = rgba(H.skinD, .4); g.fillRect(-3, -46, 9, 5);
  if (girl) {
    g.beginPath(); g.moveTo(-9, -35); g.quadraticCurveTo(1, -42, 11, -35); g.lineTo(10, -28); g.lineTo(-8, -28); g.closePath(); g.stroke(); g.fillStyle = H.skin; g.fill();
    g.beginPath(); g.moveTo(-7.4, -11); g.quadraticCurveTo(-7.6, -18, -9.6, -27); g.quadraticCurveTo(-9.4, -33, -6.6, -38); g.lineTo(-4.2, -38); g.quadraticCurveTo(-2, -31, 2.6, -31); g.quadraticCurveTo(7, -31.4, 8, -38); g.lineTo(10, -37); g.quadraticCurveTo(13.4, -28, 12, -25); g.quadraticCurveTo(8, -18, 8.4, -11); g.closePath();
    const m = neon ? '#c5303f' : c.main; g.strokeStyle = shade(c.dark, -.4); g.stroke(); g.fillStyle = hgrad(g, -10, 13, shade(m, -.25), m, shade(m, .2)); g.fill();
    if (neon) { g.fillStyle = c.main; g.beginPath(); g.moveTo(-8, -10); g.lineTo(-10.4, -30); g.quadraticCurveTo(-9, -38, -3, -40); g.lineTo(-1.6, -11); g.closePath(); g.fill(); g.beginPath(); g.moveTo(9, -10); g.lineTo(13, -28); g.lineTo(9.6, -38); g.lineTo(7.8, -11); g.closePath(); g.fill(); g.strokeStyle = NEON; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-3, -40); g.lineTo(-1.6, -11); g.moveTo(9.6, -38); g.lineTo(7.8, -11); g.stroke(); g.save(); g.translate(3, -23); g.scale(7, 7); g.fillStyle = '#fff'; pathPlay(g); g.fill(); g.restore(); }
    else { g.fillStyle = shade(c.dark, .1); rr(g, -7.8, -14.6, 16.4, 3.8, 1.8); g.fill(); if (fit === 'gala') { g.fillStyle = '#1d2f74'; g.beginPath(); g.moveTo(-2, -36); g.quadraticCurveTo(2, -31, 7, -36); g.lineTo(3, -25); g.closePath(); g.fill(); g.strokeStyle = '#d9b25c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-5, -37); g.lineTo(3, -25); g.lineTo(9, -37); g.moveTo(3, -25); g.lineTo(-3, -15); g.stroke(); g.fillStyle = '#1d2f74'; rr(g, -8, -15.4, 17, 5.6, 1.6); g.fill(); g.fillStyle = '#d9b25c'; g.fillRect(-8, -15.6, 17, 1.3); brooch(g, -5.4, -31, 3.4); } else if (fit !== 'classico' && fit !== 'proprio' && !gar) for (let i = 0; i < 12; i++) { circ(g, -6 + (i * 5.3 % 16), -17 - (i * 7.1 % 13), 1); g.fillStyle = i % 2 ? '#fffbe8' : '#ffd36a'; g.fill(); } }
    g.strokeStyle = '#ffd97a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-4.6, -40); g.quadraticCurveTo(1 + (S.hx || 0) * .15, -33, 7.4, -40); g.stroke(); circ(g, 1.6 + (S.hx || 0) * .2, -35.6, 1.8); g.fillStyle = '#ffe9a8'; g.fill();
    if (fit === 'aurora') brooch(g, 6.4, -30, 4.6);
  } else {
    if (slim < 1) g.scale(.9, 1);
    g.beginPath(); g.moveTo(-9.6, 2); g.quadraticCurveTo(-10, -16, -12.4, -29); g.quadraticCurveTo(-12, -38, -5, -39.4); g.lineTo(7.6, -39.4); g.quadraticCurveTo(14, -37, 14.6, -28); g.quadraticCurveTo(11, -14, 11, 2); g.closePath();
    const m = neon ? '#c5303f' : c.main; g.strokeStyle = shade(c.dark, -.45); g.lineWidth = 2; g.stroke(); g.fillStyle = hgrad(g, -13, 15, shade(m, -.24), m, shade(m, .18)); g.fill(); g.save(); g.clip(); g.strokeStyle = rgba(c.dark, .5); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-8, -6); g.quadraticCurveTo(-3, -9, -6, -18); g.moveTo(9, -5); g.quadraticCurveTo(6, -10, 9, -17); g.stroke(); g.restore();
    if (gar && gar !== 'camisa') garment(g, gar, c, S, FITS[fit] || {});
    if (fit === 'aurora') coatChest(g, H, c);
    if (fit === 'classico' || gar === 'camisa') { g.strokeStyle = rgba(c.dark, .8); g.lineWidth = 1.2; g.beginPath(); g.moveTo(3.6, -38); g.lineTo(4, 0); g.stroke(); g.fillStyle = '#e8f0ff'; for (let i = 0; i < 4; i++) { circ(g, 3.8, -31 + i * 8, 1); g.fill(); } g.fillStyle = shade(c.main, .16); g.strokeStyle = c.dark; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-3.6, -42); g.lineTo(2.6, -37); g.lineTo(-3, -31.4); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(7.6, -42); g.lineTo(2.8, -37); g.lineTo(9.4, -31.6); g.closePath(); g.fill(); g.stroke(); }
    if (fit === 'gala') { g.fillStyle = '#141f4a'; g.beginPath(); g.moveTo(-3, -41); g.lineTo(8.4, -41); g.lineTo(5, -22); g.closePath(); g.fill(); g.fillStyle = '#ddcda4'; g.beginPath(); g.moveTo(-1, -32); g.lineTo(4, -25); g.lineTo(8.4, -32); g.lineTo(7, -8); g.lineTo(3, -3); g.lineTo(1, -8); g.closePath(); g.fill(); g.fillStyle = '#b8954a'; for (let q = 0; q < 3; q++) { circ(g, 4, -20 + q * 5, .9); g.fill(); } g.fillStyle = '#16275f'; g.beginPath(); g.moveTo(-4, -41); g.lineTo(-8, -31); g.lineTo(1.4, -14); g.lineTo(0, -30); g.closePath(); g.fill(); g.beginPath(); g.moveTo(8.6, -41); g.lineTo(12, -31); g.lineTo(6.6, -14); g.lineTo(8, -30); g.closePath(); g.fill(); g.strokeStyle = '#d8bd7c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-4, -41); g.lineTo(-8, -31); g.lineTo(1.6, -13); g.lineTo(-2, 5); g.moveTo(8.6, -41); g.lineTo(12, -31); g.lineTo(6.4, -13); g.lineTo(9, 5); g.stroke(); brooch(g, -5.6, -30, 3.6); }
    if (neon) { g.fillStyle = c.main; g.beginPath(); g.moveTo(-9.8, 1); g.lineTo(-12.4, -29); g.quadraticCurveTo(-12, -38, -5, -40); g.lineTo(-1.4, 1); g.closePath(); g.fill(); g.beginPath(); g.moveTo(11, 1); g.lineTo(14.6, -28); g.quadraticCurveTo(14, -37, 8, -40); g.lineTo(8, 1); g.closePath(); g.fill(); g.strokeStyle = NEON; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5, -40); g.lineTo(-1.4, 1); g.moveTo(8, -40); g.lineTo(8, 1); g.moveTo(-10, -14); g.lineTo(-3, -14); g.stroke(); g.save(); g.translate(3, -22); g.scale(8, 8); g.fillStyle = '#fff'; pathPlay(g); g.fill(); g.restore(); }
    if (fit === 'vip') { g.strokeStyle = '#fff0b0'; g.lineWidth = 1.8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-6, -31 + i * 6.4); g.quadraticCurveTo(3, -28 + i * 6.4, 11, -31 + i * 6.4); g.stroke(); } g.strokeStyle = '#2348b0'; g.lineWidth = 5; g.beginPath(); g.moveTo(-9, -36); g.lineTo(9, -3); g.stroke(); g.fillStyle = '#2348b0'; rr(g, -5, -43, 13, 5, 2); g.fill(); }
    if (gar !== 'moletom' && fit !== 'gala') { g.fillStyle = fit === 'vip' ? '#2348b0' : fit === 'aurora' ? '#f6c453' : '#2e1d1a'; rr(g, -10.4, -2.4, 22, 5.4, 2); g.fill(); g.fillStyle = '#ffd97a'; rr(g, 0, -2.4, 6, 5.2, 1.4); g.fill(); }
    if (H.cam && fit !== 'gala') { // alça da câmera
    g.strokeStyle = c.strap; g.lineWidth = 2.8; g.beginPath(); g.moveTo(8.4, -38); g.quadraticCurveTo(-1, -20, -10, -5); g.stroke();
    if (0) for (let i = 0; i < 6; i++) { const t = i / 5; circ(g, lerp(8, -9, t) - sin(t * PI) * 1.6, lerp(-36, -7, t) + 1, 1.6); g.fillStyle = '#ffe08c'; g.fill(); glow(g, lerp(8, -9, t), lerp(-35, -6, t), 7, '#ffd98a', .6 + .4 * sin((S.t || 0) * 6 + i)); }
    if (!o.tool) { const w = S.cam || 0; g.save(); g.translate(-10, -6); g.rotate(-w * .06 - sa); g.strokeStyle = c.strap; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-1, 0); g.lineTo(-4, 9); g.moveTo(1, 0); g.lineTo(5, 9); g.stroke(); drawCamera(g, 1, 14, 0, .86, fit === 'vip'); g.restore(); }
    }
    if (slim < 1) g.scale(1 / .9, 1);
  }
  if (H.acc) bodyAcc(g, H, S);
  // cabeça
  g.save(); g.translate(2, -57); g.rotate(P[1] - sa * .6); g.scale(.86, .86); drawHead(g, who, fit, F, S); g.restore();
  g.restore();
  if (!girl && fit === 'gala') { const x = max(kF[0], 3); g.fillStyle = hgrad(g, -13, 14, '#1b3180', '#2b4aa8', '#23408f'); g.strokeStyle = '#0f1a4a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-10.4, -4); g.quadraticCurveTo(-14, 6, -13, 15); g.lineTo(-1, 18); g.quadraticCurveTo(3, 8, 3.4, -4); g.closePath(); g.stroke(); g.fill(); g.beginPath(); g.moveTo(5, -4); g.quadraticCurveTo(6, 10, 4 + x * .3, 18); g.lineTo(13 + x * .16, 14); g.quadraticCurveTo(13.4, 4, 11.6, -4); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = '#d8bd7c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-12, 15); g.lineTo(-1, 17.4); g.quadraticCurveTo(3, 8, 3.4, -3); g.moveTo(5, -3); g.quadraticCurveTo(6, 10, 4 + x * .3, 17.4); g.lineTo(12 + x * .16, 13.6); g.stroke(); }
  // braço da frente
  if (o.tool && !H.cam) drawMic(g, hB[0] + 1, hB[1] - 6, .5); 
  arm(shF, eF, hF, 0); if (girl && fit === 'gala') for (const [a, b] of [[shB, eB], [shF, eF]]) { const x = lerp(a[0], b[0], .52), y = lerp(a[1], b[1], .52); g.save(); g.translate(x, y); g.rotate(atan2(b[1] - a[1], b[0] - a[0]) - PI / 2); g.fillStyle = '#f6f0ee'; g.strokeStyle = '#8d8794'; g.lineWidth = 1.5; rr(g, -7, -5, 14, 11, 5); g.stroke(); g.fill(); g.strokeStyle = 'rgba(150,140,160,.6)'; g.lineWidth = 1.1; for (let q = 0; q < 2; q++) { g.beginPath(); g.moveTo(-6, -2 + q * 4); g.quadraticCurveTo(0, 1 + q * 4, 6, -2 + q * 4); g.stroke(); } g.restore(); }
  if (H.acc && H.acc.includes('luvas')) for (const h of [hB, hF]) { circ(g, h[0], h[1], 4.8); g.fillStyle = '#6a4a34'; g.fill(); }
  if (H.acc && H.acc.includes('cajado') && !o.tool) { g.save(); g.translate(hB[0], hB[1]); g.rotate(.06); g.strokeStyle = '#4a2e18'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 48); g.lineTo(0, -46); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 2.2; g.stroke(); starPath(g, 0, -54, 9); g.fillStyle = PAL.gold; g.strokeStyle = '#8a5a22'; g.lineWidth = 1.5; g.fill(); g.stroke(); glow(g, 0, -54, 24, '#ffe39a', .6); g.restore(); }
  if (gar === 'armadura') { ell(g, shF[0], shF[1] - 1, 8.4, 6, -.2); g.fillStyle = shade(c.main, .2); g.strokeStyle = '#d9b25c'; g.lineWidth = 1.5; g.fill(); g.stroke(); }
  if (!girl && fit === 'vip') { ell(g, shF[0], shF[1] - 2, 8.6, 5, -.2); g.fillStyle = '#ffd97a'; g.fill(); g.strokeStyle = '#8a5a22'; g.lineWidth = 1.5; g.stroke(); for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(shF[0] + i * 3, shF[1] + 1); g.lineTo(shF[0] + i * 3.4, shF[1] + 7); g.stroke(); } }
  if (o.tool && H.cam) drawCamera(g, hF[0] + 7, hF[1] - 5, clamp(P[2] + P[3] - 1.7, -.6, .6), 1.06, fit === 'vip');
  g.restore();
  return hipY;
}

/* ---------- Luz de contorno: compõe o personagem em canvas próprio ---------- */
const hc = mk(8, 8), hg = hc.getContext('2d'), rc = mk(8, 8), rgx = rc.getContext('2d');
const HB = { x: 105, y: 206, w: 210, h: 224 };
function litSprite(g, x, y, sc, face, rim, amb, ambA, paint, sx = 1, sy = 1, rimDir = 1) {
  const k = clamp(V.k * sc, .5, 5), W = ceil(HB.w * k), H = ceil(HB.h * k);
  if (hc.width !== W || hc.height !== H) { hc.width = rc.width = W; hc.height = rc.height = H; }
  hg.setTransform(1, 0, 0, 1, 0, 0); hg.globalAlpha = 1; hg.globalCompositeOperation = 'source-over'; hg.clearRect(0, 0, W, H); hg.setTransform(k, 0, 0, k, HB.x * k, HB.y * k); paint(hg);
  hg.setTransform(1, 0, 0, 1, 0, 0); hg.globalCompositeOperation = 'source-atop'; hg.globalAlpha = 1; if (ambA) { hg.fillStyle = vgrad(hg, 0, H, rgba(amb, 0), rgba(amb, ambA * 1.7)); hg.fillRect(0, 0, W, H); }
  rgx.setTransform(1, 0, 0, 1, 0, 0); rgx.globalCompositeOperation = 'copy'; rgx.drawImage(hc, 0, 0); rgx.globalCompositeOperation = 'source-in'; rgx.fillStyle = rim; rgx.fillRect(0, 0, W, H); rgx.globalCompositeOperation = 'destination-out'; rgx.drawImage(hc, -2.1 * k * face * rimDir, 1.7 * k);
  hg.globalAlpha = .62; hg.drawImage(rc, 0, 0); hg.globalAlpha = 1; hg.globalCompositeOperation = 'source-over';
  g.save(); g.translate(x, y); g.scale(sc * face * sx, sc * sy); g.drawImage(hc, -HB.x, -HB.y, HB.w, HB.h); g.restore();
}

/* ---------- De costas (cena do abraço) ---------- */
function drawBack(g, who, fit, S, dir, hug) { // dir: lado do par (+1 = par à direita)
  const H = HERO[who], c = fitC(who, fit), girl = bodyOf(who, fit) === 'G', neon = fit === 'cyber', long = fit === 'vip' || fit === 'aurora' || fit === 'gala', t = S.t || 0, br = sin(t * 1.8) * .6, lean = dir * .07 * hug;
  g.save(); g.lineJoin = 'round'; const lc = girl ? H.skin : c.pants, lw = girl ? [7.4, 5.4, 3.8] : [8.2, 6.8, 5.6];
  const legs = () => { for (const d of [-1, 1]) { limb(g, [d * 5, -68], [d * 6, -39], [d * 6, -9], lw, lc, neon && girl ? c.shoe : lc); g.fillStyle = c.shoe; g.strokeStyle = shade(c.shoe, -.55); g.lineWidth = 1.8; g.beginPath(); g.moveTo(d * 6 - 5.4, -10); g.quadraticCurveTo(d * 6 - 7, 0, d * 6 - 4, 1); g.lineTo(d * 6 + 4, 1); g.quadraticCurveTo(d * 6 + 7, 0, d * 6 + 5.4, -10); g.closePath(); g.stroke(); g.fill(); if (neon) { g.strokeStyle = NEON; g.lineWidth = 1.5; g.beginPath(); g.moveTo(d * 6 - 5, -8); g.lineTo(d * 6 + 5, -8); g.stroke(); } } };
  legs(); g.translate(0, -66); g.rotate(lean); g.translate(0, br);
  // braço de fora
  const out = -dir, sl = girl && !neon ? [H.skin, H.skin] : [c.main, !girl && fit === 'classico' ? H.skin : c.main], aw = girl ? [4.8, 4, 3.1] : [6.2, 5.2, 4.1];
  const A = [out * 11, -34], B = [out * lerp(16, 15, hug), -14], C = [lerp(out * 17, dir * 2, hug), lerp(4, -13, hug)];
  if (hug > .5) { limb(g, A, B, C, aw, shade(sl[0], -.12), shade(sl[1], -.12)); }
  g.strokeStyle = shade(c.dark, -.45); g.lineWidth = 2;
  if (girl) {
    const dy = long ? 55 : neon ? 18 : 22, w = long ? 19 : 17, s = sin(t * 1.4) * 1.6; g.fillStyle = fit === 'aurora' ? auroraGrad(g, -14, dy) : hgrad(g, -w, w, c.dark, c.main, shade(c.main, .16), c.dark); g.beginPath(); g.moveTo(-8, -13); g.bezierCurveTo(-12, -4, -w, 6, -w + s, dy); g.quadraticCurveTo(-w / 2, dy + 5, 0, dy + 1); g.quadraticCurveTo(w / 2, dy + 5, w + s, dy); g.bezierCurveTo(w, 6, 12, -4, 8, -13); g.closePath(); g.stroke(); g.fill();
    g.save(); g.clip(); g.strokeStyle = rgba(c.dark, .5); for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * 3, -10); g.quadraticCurveTo(i * 5, 6, i * 8, dy + 2); g.stroke(); } if (fit !== 'classico' && !neon) for (let i = 0; i < 40; i++) { const a = .3 + .7 * abs(sin(t * 2.4 + i * 2)); g.globalAlpha *= a; circ(g, -w + (i * 37 % 100) / 100 * w * 2, -6 + sqrt((i * 61 % 100) / 100) * (dy + 4), 1.3); g.fillStyle = i % 3 ? (fit === 'aurora' ? '#dff6ff' : long ? '#fff0b0' : '#f6c453') : '#fffbe8'; g.fill(); g.globalAlpha /= a; } if (neon) { g.strokeStyle = NEON; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-w, dy - 1); g.quadraticCurveTo(0, dy + 3, w, dy - 1); g.stroke(); } g.restore();
    g.fillStyle = H.skin; g.strokeStyle = shade(H.skinD, -.35); g.beginPath(); g.moveTo(-10.6, -31); g.quadraticCurveTo(-9, -38, -3.6, -39.6); g.lineTo(-3.4, -47); g.lineTo(3.4, -47); g.lineTo(3.6, -39.6); g.quadraticCurveTo(9, -38, 10.6, -31); g.lineTo(9, -24); g.lineTo(-9, -24); g.closePath(); g.stroke(); g.fill();
    g.strokeStyle = shade(c.dark, -.4); g.fillStyle = hgrad(g, -10, 10, shade(c.main, -.2), c.main, shade(c.main, -.14)); g.beginPath(); g.moveTo(-8, -12); g.lineTo(-10.4, -27); if (neon) { g.lineTo(-11.4, -36); g.quadraticCurveTo(0, -42, 11.4, -36); g.lineTo(10.4, -27); } else g.quadraticCurveTo(0, -22, 10.4, -27); g.lineTo(8, -12); g.closePath(); g.stroke(); g.fill(); if (!neon) { g.lineWidth = 2.6; g.strokeStyle = c.main; g.beginPath(); g.moveTo(-8, -26); g.lineTo(-6, -38); g.moveTo(8, -26); g.lineTo(6, -38); g.stroke(); } else { g.save(); g.translate(0, -25); g.scale(8, 8); g.fillStyle = NEON; pathPlay(g); g.fill(); g.restore(); }
  } else {
    if (fit === 'aurora') { g.save(); g.fillStyle = auroraGrad(g, -20, 40); g.beginPath(); g.moveTo(-11, -4); g.quadraticCurveTo(-18, 18, -17, 36); g.quadraticCurveTo(0, 42, 17, 36); g.quadraticCurveTo(18, 18, 11, -4); g.closePath(); g.stroke(); g.fill(); g.restore(); }
    g.fillStyle = hgrad(g, -14, 14, shade(c.main, -.22), c.main, shade(c.main, -.16)); g.beginPath(); g.moveTo(-10.4, 3); g.quadraticCurveTo(-11, -14, -14, -29); g.quadraticCurveTo(-13, -38, -5, -40); g.lineTo(5, -40); g.quadraticCurveTo(13, -38, 14, -29); g.quadraticCurveTo(11, -14, 10.4, 3); g.closePath(); g.stroke(); g.fill();
    g.strokeStyle = rgba(c.dark, .45); g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, -34); g.quadraticCurveTo(1.5, -18, 0, -2); g.moveTo(-8, -8); g.quadraticCurveTo(-4, -12, -6, -20); g.stroke();
    if (fit === 'gala') { g.fillStyle = hgrad(g, -14, 14, '#1b3180', '#2b4aa8', '#1b3180'); g.strokeStyle = '#0f1a4a'; g.beginPath(); g.moveTo(-11, -4); g.lineTo(-13.6, 15); g.lineTo(-1, 16); g.lineTo(0, 4); g.lineTo(1, 16); g.lineTo(13.6, 15); g.lineTo(11, -4); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = '#d8bd7c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-13, 14); g.lineTo(-1, 15); g.moveTo(1, 15); g.lineTo(13, 14); g.stroke(); }
    if (0) { g.strokeStyle = c.strap; g.lineWidth = 2.8; g.beginPath(); g.moveTo(-7, -39); g.lineTo(0, -20); g.lineTo(7, -39); g.moveTo(0, -20); g.lineTo(0, 0); g.stroke(); }
    if (neon) { g.save(); g.translate(0, -23); g.scale(10, 10); g.fillStyle = NEON; pathPlay(g); g.fill(); g.restore(); g.strokeStyle = NEON; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-12, -32); g.lineTo(-9.6, 0); g.moveTo(12, -32); g.lineTo(9.6, 0); g.stroke(); }
    if (fit !== 'gala') { g.fillStyle = '#2e1d1a'; rr(g, -11, -2, 22, 5, 2); g.fill(); }
    if (fit === 'vip') { const s = sin(t * 1.4) * 2; g.fillStyle = hgrad(g, -20, 20, '#16296e', '#3b66d8', '#2348b0', '#16296e'); g.strokeStyle = '#0f1a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, -37); g.quadraticCurveTo(0, -34, 12, -37); g.bezierCurveTo(16, -14, 18, 14, 20 + s, 38); g.quadraticCurveTo(0, 45, -20 + s, 38); g.bezierCurveTo(-18, 14, -16, -14, -12, -37); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = '#ffd97a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(20 + s, 37); g.quadraticCurveTo(0, 44, -20 + s, 37); g.stroke(); for (const d of [-1, 1]) { ell(g, d * 12, -36, 8, 4.6, d * .25); g.fillStyle = '#ffd97a'; g.fill(); } }
    else if (H.cam && fit !== 'gala') { g.strokeStyle = c.strap; g.lineWidth = 2.8; g.beginPath(); g.moveTo(-dir * -8, -39); g.quadraticCurveTo(0, -22, -dir * 11, -4); g.stroke(); drawCamera(g, -dir * 12, 7, 0, .8, false); if (fit === 'gala') for (let i = 0; i < 6; i++) { const u = i / 5, x = lerp(dir * 8, -dir * 11, u), y = lerp(-37, -6, u); circ(g, x, y, 1.6); g.fillStyle = '#ffe08c'; g.fill(); glow(g, x, y, 7, '#ffd98a', .6 + .4 * sin(t * 5 + i)); } }
    g.fillStyle = H.skin; g.strokeStyle = shade(H.skinD, -.3); g.lineWidth = 1.8; g.beginPath(); g.moveTo(-4.6, -39); g.lineTo(-4, -48); g.lineTo(4, -48); g.lineTo(4.6, -39); g.closePath(); g.stroke(); g.fill();
  }
  if (hug <= .5) { limb(g, A, B, C, aw, sl[0], sl[1]); circ(g, C[0], C[1], 4); g.fillStyle = H.skin; g.fill(); }
  // cabeça de costas, levemente virada para o par
  g.save(); g.translate(0, -56); g.rotate(dir * .2 * hug); g.scale(.86, .86); const hx = sin(t * 1.3) * 1.2;
  g.beginPath(); g.ellipse(dir * 4 * hug, 2, 16.4, 18, 0, 0, TAU); g.fillStyle = H.skin; g.strokeStyle = shade(H.skinD, -.35); g.lineWidth = 2; g.stroke(); g.fill();
  if (hug > .3) { const d = dir; g.fillStyle = H.skin; g.beginPath(); g.moveTo(d * 17, -6); g.quadraticCurveTo(d * 24.4, 3, d * 20.4, 5); g.quadraticCurveTo(d * 20, 12, d * 13, 16); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = '#1f1013'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(d * 15.4, -.6); g.quadraticCurveTo(d * 17.6, 1.6, d * 19.6, -.4); g.stroke(); g.strokeStyle = H.lip; g.beginPath(); g.moveTo(d * 16, 9.6); g.quadraticCurveTo(d * 18, 11.4, d * 19.6, 8.4); g.stroke(); g.fillStyle = 'rgba(240,90,80,.3)'; ell(g, d * 14, 6, 3, 2); g.fill(); }
  if (girl) { g.beginPath(); g.ellipse(-dir * 1.5, -4, 18, 17.6, 0, 0, TAU); g.fillStyle = H.hair; g.strokeStyle = shade(H.hair, -.4); g.stroke(); g.fill(); g.beginPath(); g.ellipse(-dir * 2, 6, 12.6, 9, 0, 0, TAU); g.fill(); g.strokeStyle = rgba(H.hairL, .6); g.lineWidth = 1.5; for (let i = -4; i < 5; i++) { g.beginPath(); g.moveTo(i * 3.2 - dir * 2, 13 - abs(i)); g.quadraticCurveTo(i * 4, -6, i * 1.3, -20); g.stroke(); } curls(g, [[-9 + hx, -26, 7], [9 + hx, -26, 7], [-11 + hx, -35, 7], [11 + hx, -35, 7], [-6 + hx, -43, 7], [6 + hx, -43, 7], [hx, -46, 6], [hx, -33, 10], [hx - 4, -28, 6], [hx + 5, -29, 6]], H.hair, H.hairL); strand(g, -14, 6, hx * .1, 5, 3.4, H.hair, H.hairL); strand(g, 13, 6, hx * .1, 5, 3.4, H.hair, H.hairL); strand(g, -3, 11, hx * .12, 3, 3, H.hair, H.hairL);
    if (0) { starPath(g, dir * 9, -21, 7); g.fillStyle = '#ffe08c'; g.strokeStyle = '#8a5a22'; g.stroke(); g.fill(); } if (fit === 'cyber') { g.strokeStyle = NEON; g.lineWidth = 2.8; g.beginPath(); g.moveTo(-10, -22); g.quadraticCurveTo(0, -18, 10, -22); g.stroke(); } if (fit === 'vip') { g.fillStyle = '#f6c453'; g.beginPath(); g.moveTo(-15, -15); g.quadraticCurveTo(0, -24, 15, -15); g.lineTo(14, -19); g.quadraticCurveTo(0, -28, -14, -19); g.closePath(); g.fill(); } }
  else { curls(g, [[-14, 3, 5.6], [14, 3, 5.6], [-8, 9, 5.6], [0, 11, 5.8], [8, 9, 5.6], [-15, -6, 6.8], [15, -6, 6.8], [-13, -15, 7.4], [13, -15, 7.4], [-6, -22, 8], [6, -22, 8], [0, -25, 7], [-7, -2, 7.4], [7, -2, 7.4], [0, 2, 7], [-6, -11, 7.6], [6, -11, 7.6], [0, -16, 7]], H.hair, H.hairL); if (fit === 'cyber') { g.strokeStyle = NEON; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-17, -1); g.quadraticCurveTo(0, 6, 17, -1); g.stroke(); } }
  g.restore(); g.restore();
}
function hugArm(g, who, fit, x, dir) { // braço de dentro, por cima das costas do par
  const H = HERO[who], c = fitC(who, fit), girl = bodyOf(who, fit) === 'G', neon = fit === 'cyber', sl = girl && !neon ? [H.skin, H.skin] : [c.main, !girl && fit === 'classico' ? H.skin : c.main];
  const A = [x + dir * 9, girl ? -98 : -100], B = [x + dir * 30, girl ? -86 : -105], C = [x + dir * 50, girl ? -88 : -95]; limb(g, A, B, C, girl ? [4.8, 4, 3.2] : [6.2, 5.2, 4.2], sl[0], sl[1]); circ(g, C[0], C[1], girl ? 4 : 4.7); g.fillStyle = H.skin; g.strokeStyle = shade(H.skinD, -.35); g.lineWidth = 1.7; g.stroke(); g.fill(); g.lineCap = 'round'; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(C[0] + dir * 2, C[1] + i * 2.2); g.lineTo(C[0] + dir * 6.4, C[1] + i * 2.6 + 1); g.stroke(); }
}

/* Retrato e figuras estáticas para menus */
function idleFace(t, mood) { const b = (t * .31) % 1; return { blink: b > .965 ? sin((b - .965) / .035 * PI) : 0, look: sin(t * .5) * .6, mood, open: 0, brow: .2 }; }
function drawFigure(g, who, fit, x, y, s, t, pose = 'idle', mood = '') { g.save(); g.translate(x, y); g.scale(s, s); drawBody(g, who, fit, POSE[pose](t), idleFace(t, mood), { t, hx: sin(t * 1.7) * 1.3, hy: 0, skirt: sin(t * 1.3) * 1.5, cam: sin(t * 1.4) * 1.5 }, {}); g.restore(); }
function drawPortrait(g, who, fit, w, F, t) { g.clearRect(0, 0, w, w); g.save(); circ(g, w / 2, w / 2, w / 2); g.clip(); const H = HERO[who]; g.fillStyle = vgrad(g, 0, w, H.accent || (who === 'G' ? '#a8455e' : '#2d6fb8'), '#141f52'); g.fillRect(0, 0, w, w); g.translate(w * .47, w * .62); const s = w / 66; g.scale(s, s); g.fillStyle = H.skin; g.fillRect(-4, 12, 11, 14); const c = fitC(who, fit); ell(g, 1, 36, 21, 13); g.fillStyle = c.main; g.fill(); drawHead(g, who, fit, F, { hx: sin(t * 1.6), hy: 0 }); g.restore(); }
