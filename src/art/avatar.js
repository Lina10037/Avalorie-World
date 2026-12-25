/* ============================================================
   PERSONAGEM CRIADO: cabelos, roupas, acessórios e Aurora 2027
   ============================================================ */
const CH_OPT = {
  p: [['f', 'Feminino'], ['m', 'Masculino'], ['n', 'Neutro / alternativo']],
  skin: ['#f6d3b8', '#eab48c', '#d99b6c', '#c2814f', '#a5653c', '#87492b', '#67351f', '#4a2516'],
  hair: [['longo', 'Longo'], ['cachos', 'Cachos'], ['coque', 'Coque alto'], ['black', 'Black power'], ['trancas', 'Tranças'], ['rabo', 'Rabo de cavalo'], ['chanel', 'Chanel'], ['curto', 'Curto'], ['topete', 'Topete'], ['raspado', 'Raspado']],
  hc: ['#1c1214', '#3a211a', '#5e3521', '#8a5228', '#c08a3c', '#eccd7e', '#a8362c', '#d8d5de', '#e75fa6', '#5a7cf0', '#38b6a8', '#8c5ad8'],
  eye: ['#4a2a18', '#7a4b22', '#3f7a4a', '#3e78c8', '#6b7488', '#7b4fc0'],
  gar: [['vestido', 'Vestido'], ['camiseta', 'Camiseta do canal'], ['camisa', 'Camisa'], ['moletom', 'Moletom'], ['jaqueta', 'Jaqueta']],
  c1: ['#2f6bd0', '#ef4444', '#f6c453', '#38bdf8', '#fff3dc', '#262b45', '#8c5ad8', '#e75fa6', '#2f9e6e', '#f0803c'],
  c2: ['#25365f', '#262b45', '#6b4a34', '#e8e2d4', '#7a2f3c', '#2d5c4e'],
  acc: [['oculos', 'Óculos'], ['bone', 'Boné'], ['fones', 'Fones'], ['laco', 'Laço'], ['brinco', 'Brinco'], ['barba', 'Barba'], ['mochila', 'Mochila'], ['boina', 'Boina do Estúdio'], ['oculosd', 'Óculos de Diretor Dourado'], ['cachecol', 'Cachecol da Virada']]
};
const HIDDEN_ACC = ['boina', 'oculosd', 'cachecol'];
const newChar = (p = 'f') => ({ p, skin: 3, hair: p === 'm' ? 'curto' : p === 'n' ? 'chanel' : 'longo', hc: 1, eye: 0, gar: p === 'f' ? 'vestido' : p === 'n' ? 'moletom' : 'camiseta', c1: 0, c2: 0, acc: [] });
// Tudo que vem de outros aparelhos passa por aqui antes de ser desenhado
function cleanChar(c) {
  const d = newChar(), o = {}; c = c && typeof c === 'object' ? c : {};
  for (const k of ['p', 'hair', 'gar']) o[k] = CH_OPT[k].some(q => q[0] === c[k]) ? c[k] : d[k];
  for (const k of ['skin', 'hc', 'eye', 'c1', 'c2']) o[k] = Number.isInteger(c[k]) && CH_OPT[k][c[k]] ? c[k] : d[k];
  o.acc = Array.isArray(c.acc) ? CH_OPT.acc.map(a => a[0]).filter(a => c.acc.includes(a)) : []; return o;
}
function regChar(id, ch, accent) {
  const c = cleanChar(ch), skin = CH_OPT.skin[c.skin], hair = CH_OPT.hc[c.hc], m = CH_OPT.c1[c.c1], fem = c.p === 'f' ? 1 : 0;
  HERO[id] = { name: id, skin, skinD: mix(skin, '#4a1c10', .42), hair, hairL: mix(hair, '#ffe2b0', .3), iris: CH_OPT.eye[c.eye], lip: fem ? mix(skin, '#b0263c', .6) : mix(skin, '#7a2a2a', .45), voice: fem ? 1.4 : c.p === 'n' ? 1.15 : .9, base: fem ? 'G' : 'L', fem, style: c.hair, garment: c.gar, acc: c.acc, neutral: c.p === 'n', accent: accent || '#2d6fb8', col: accent || '#f6c453', own: { main: m, dark: mix(m, '#0c1236', .42), pants: CH_OPT.c2[c.c2], shoe: c.gar === 'vestido' ? mix(m, '#0c1236', .25) : '#f2efe6', strap: mix(m, '#0c1236', .5) } };
  return id;
}

/* ---------- Cabelos ---------- */
function hblob(g, H, path, lines) { path(); g.lineWidth = 2; g.strokeStyle = shade(H.hair, -.45); g.stroke(); g.fillStyle = H.hair; g.fill(); if (!lines) return; g.save(); path(); g.clip(); g.strokeStyle = rgba(H.hairL, .6); g.lineWidth = 1.5; g.lineCap = 'round'; lines(); g.restore(); }
function hairBack(g, H, S) {
  const x = S.hx || 0, st = H.style;
  if (st === 'longo') hblob(g, H, () => { g.beginPath(); g.moveTo(-15, -16); g.bezierCurveTo(-25, 0, -23 + x * .8, 24, -21 + x * 1.6, 40); g.quadraticCurveTo(-10 + x * 1.4, 45, -1 + x, 36); g.quadraticCurveTo(-4, 12, 4, -10); g.closePath(); }, () => { for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-14 + i * 3, -12); g.quadraticCurveTo(-19 + i * 4, 14, -18 + i * 5 + x * 1.4, 42); g.stroke(); } });
  if (st === 'rabo') { hblob(g, H, () => { g.beginPath(); g.moveTo(-11, -20); g.bezierCurveTo(-27, -28, -36 + x, -6, -31 + x * 1.8, 20); g.quadraticCurveTo(-23 + x * 1.4, 24, -20 + x, 8); g.quadraticCurveTo(-20, -8, -10, -12); g.closePath(); }, () => { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-12, -18 + i * 2); g.quadraticCurveTo(-28 + i * 3, -12, -28 + i * 3 + x * 1.5, 18); g.stroke(); } }); ell(g, -12, -16, 3.4, 5, .5); g.fillStyle = PAL.gold; g.fill(); }
  if (st === 'trancas') for (const [bx, k] of [[-15, 1], [-9, .8]]) { const L = []; for (let i = 0; i < 9; i++) L.push([bx + x * i * i * .03 + (i % 2 ? 1.6 : -1.6), 2 + i * 5, (4.6 - i * .22) * k + .4]); curls(g, L, H.hair, H.hairL); const e = L[8]; circ(g, e[0], e[1] + 4, 3); g.fillStyle = PAL.gold; g.fill(); }
  if (st === 'black') { const L = []; for (let i = 0; i < 13; i++) { const a = PI * .72 + i / 12 * PI * 1.42; L.push([cos(a) * 23 + x * .3, -9 + sin(a) * 22, 9]); } L.push([-6, -14, 14], [6, -18, 13]); curls(g, L, H.hair, H.hairL); }
  if (st === 'chanel') hblob(g, H, () => { g.beginPath(); g.moveTo(-14, -16); g.quadraticCurveTo(-24, 2, -20 + x * .3, 18); g.quadraticCurveTo(-10, 21, -5, 15); g.lineTo(0, -10); g.closePath(); });
}
function hairFront(g, H, S) {
  const x = S.hx || 0, st = H.style, cap = (dy = 0) => { g.beginPath(); g.moveTo(-16.4, 2); g.bezierCurveTo(-21, -20 + dy, -7, -27 + dy, 2, -26.4 + dy); g.bezierCurveTo(14, -26 + dy, 20.6, -16, 18.6, -5); };
  const strands = () => { for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-14 + i * 5, -5 - sin(i / 6 * PI) * 9); g.quadraticCurveTo(-10 + i * 3.4, -19, -4 + i * .8, -25); g.stroke(); } };
  if (st === 'raspado') { g.save(); g.globalAlpha *= .72; cap(3); g.bezierCurveTo(14, -14, 4, -17, -4, -14); g.quadraticCurveTo(-11, -9, -12, 1); g.closePath(); g.fillStyle = H.hair; g.fill(); g.restore(); return; }
  if (st === 'black') { curls(g, [[-14, -8, 6], [-12, -16, 7], [-4, -21, 7.4], [5, -21.6, 7.2], [13, -18, 6.6], [17.4, -11, 4.6], [0, -16.4, 5]], H.hair, H.hairL); return; }
  if (st === 'curto' || st === 'topete') { const up = st === 'topete' ? -9 : 0; hblob(g, H, () => { cap(up ? -4 : 0); g.quadraticCurveTo(17, -13, 13, -15); g.quadraticCurveTo(11, -11, 7, -15.4); g.quadraticCurveTo(4, -11.6, 0, -15.4); g.quadraticCurveTo(-4, -11, -7, -13); g.quadraticCurveTo(-11.6, -7, -11.6, 1); g.closePath(); }, strands); if (up) hblob(g, H, () => { g.beginPath(); g.moveTo(-9, -21); g.bezierCurveTo(-8, -37, 13, -40 + x * .3, 22, -28 + x * .4); g.quadraticCurveTo(17, -25, 18, -15); g.quadraticCurveTo(6, -20, -9, -21); g.closePath(); }, () => { for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-6 + i * 4, -20); g.quadraticCurveTo(i * 4, -33, 16, -29 + i * 2); g.stroke(); } }); return; }
  const part = st === 'longo' || st === 'chanel'; // franja lateral ou cabelo puxado
  hblob(g, H, () => { cap(); if (part) { g.quadraticCurveTo(19.4 + x * .2, 5, 17.6 + x * .3, st === 'chanel' ? 13 : 19); g.quadraticCurveTo(15.6, 4, 15, -5); g.quadraticCurveTo(8, -9, 3, -17); g.quadraticCurveTo(-5, -8, -11.6, -4); g.lineTo(-12.4, st === 'chanel' ? 12 : 16); g.quadraticCurveTo(-17, 10, -16.4, 2); } else { g.bezierCurveTo(16, -12, 10, -16, 3, -16); g.bezierCurveTo(-5, -15.4, -10, -9, -11.6, -2); } g.closePath(); }, strands);
  if (st === 'trancas') { g.strokeStyle = rgba(H.hairL, .8); g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { g.setLineDash([2.4, 2]); g.beginPath(); g.moveTo(-10 + i * 6, -9 - sin((i + 1) / 6 * PI) * 7); g.quadraticCurveTo(-7 + i * 4, -20, -5 + i, -25); g.stroke(); } g.setLineDash([]); }
}
function visorArt(g) { rr(g, -6, -6, 25.6, 11.6, 5); g.fillStyle = 'rgba(16,40,84,.72)'; g.fill(); g.fillStyle = 'rgba(79,240,255,.32)'; g.fill(); g.strokeStyle = NEON; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = '#17244a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -.6); g.lineTo(-12, .4); g.stroke(); }
function headFit(g, H, fit) {
  if (fit === 'cyber') visorArt(g);
  if (fit === 'gala' && H.fem) { starPath(g, 8, -24, 7); g.lineWidth = 2.2; g.strokeStyle = '#8a5a22'; g.stroke(); g.fillStyle = '#ffe08c'; g.fill(); }
  if ((fit === 'vip' || fit === 'aurora') && H.fem) { const a = fit === 'aurora'; g.fillStyle = a ? '#dff3ff' : '#f6c453'; g.strokeStyle = a ? '#5a7cc8' : '#8a5a22'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-10, -22); g.lineTo(-7, -30); g.lineTo(-2, -26); g.lineTo(4, -36); g.lineTo(10, -26); g.lineTo(16, -29); g.lineTo(17, -19); g.quadraticCurveTo(4, -27, -10, -22); g.closePath(); g.stroke(); g.fill(); circ(g, 4, -28, 1.8); g.fillStyle = a ? PAL.gold : '#fff'; g.fill(); }
}
function headAcc(g, H, S) {
  const A = H.acc, x = S.hx || 0;
  if (A.includes('barba')) { g.beginPath(); g.moveTo(-13, 4); g.quadraticCurveTo(-12, 19, 3, 23); g.quadraticCurveTo(15, 21, 17.4, 5); g.quadraticCurveTo(15, 9.6, 11, 8.6); g.quadraticCurveTo(6, 7.4, 1, 9); g.quadraticCurveTo(-6, 11, -13, 4); g.closePath(); g.fillStyle = rgba(H.hair, .94); g.fill(); g.strokeStyle = H.lip; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(2, 12.6); g.quadraticCurveTo(7, 15.6, 11, 12.2); g.stroke(); }
  const gl = (c, w, tint) => { g.strokeStyle = c; g.lineWidth = w; g.fillStyle = tint; for (const [ex, r] of [[-1.5, 6.6], [11.8, 5.6]]) { circ(g, ex, .6, r); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(5, 0); g.lineTo(6.4, 0); g.moveTo(-8, -.4); g.lineTo(-12.4, 0); g.stroke(); };
  if (A.includes('oculosd')) gl('#f6c453', 2.8, 'rgba(255,190,60,.28)'); else if (A.includes('oculos')) gl('#1c2446', 2, 'rgba(180,225,255,.18)');
  if (A.includes('brinco')) { circ(g, -10.6, 10.4, 2.2); g.fillStyle = PAL.gold; g.fill(); }
  if (A.includes('fones') && !A.includes('boina')) { g.strokeStyle = '#17244a'; g.lineWidth = 4.4; g.beginPath(); g.arc(1, -4, 23, PI * 1.02, PI * 1.76); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = PAL.cyan; g.stroke(); rr(g, -18, -5, 10.6, 17, 5); g.fillStyle = PAL.red; g.fill(); g.strokeStyle = '#17244a'; g.lineWidth = 2; g.stroke(); }
  if (A.includes('boina')) { ell(g, 0, -23, 23, 9.6, -.14); g.fillStyle = '#b8303c'; g.strokeStyle = '#5e1420'; g.lineWidth = 2.2; g.stroke(); g.fill(); ell(g, 1, -17, 18, 4, -.06); g.fillStyle = '#7d1f2c'; g.fill(); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-1, -31); g.lineTo(1, -36); g.stroke(); drawLogo(g, 10, -22, 4.4); }
  else if (A.includes('bone')) { g.beginPath(); g.moveTo(-17, -11); g.bezierCurveTo(-19, -31, 17, -34, 19, -12); g.closePath(); g.fillStyle = '#2347b4'; g.strokeStyle = '#0f1f5a'; g.lineWidth = 2.2; g.stroke(); g.fill(); g.beginPath(); g.moveTo(8, -13); g.quadraticCurveTo(28, -17, 32, -9); g.quadraticCurveTo(20, -9, 9, -9.6); g.closePath(); g.fillStyle = PAL.red; g.stroke(); g.fill(); drawLogo(g, 3, -20, 5.4); }
  else if (A.includes('laco')) { g.save(); g.translate(-8 + x * .1, -25); g.rotate(-.4); g.fillStyle = PAL.red; g.strokeStyle = '#7d1f2c'; g.lineWidth = 1.8; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * 8, -9, d * 13, -5); g.quadraticCurveTo(d * 14, 4, d * 11, 7); g.quadraticCurveTo(d * 5, 5, 0, 0); g.closePath(); g.stroke(); g.fill(); } circ(g, 0, 0, 3); g.fillStyle = '#ff7a6b'; g.fill(); g.restore(); }
}
function bodyAcc(g, H, S) {
  const A = H.acc, x = S.hx || 0;
  if (A.includes('mochila')) { g.fillStyle = '#ef8a3c'; g.strokeStyle = '#7a3a14'; g.lineWidth = 2; rr(g, -23, -36, 13, 29, 6); g.stroke(); g.fill(); g.strokeStyle = '#7a3a14'; g.lineWidth = 2.8; g.beginPath(); g.moveTo(-8, -38); g.quadraticCurveTo(-2, -26, -10, -14); g.stroke(); }
  if (A.includes('cachecol')) { g.fillStyle = PAL.red; g.strokeStyle = '#7d1f2c'; g.lineWidth = 2; const s = S.skirt || 0; g.beginPath(); g.moveTo(-5, -41); g.quadraticCurveTo(-18 - s, -34, -17 - s * 1.6, -14 + x); g.lineTo(-9 - s * 1.4, -13 + x); g.quadraticCurveTo(-9, -30, 2, -38); g.closePath(); g.stroke(); g.fill(); rr(g, -8, -47, 19, 9, 4.4); g.stroke(); g.fill(); g.strokeStyle = PAL.gold; g.lineWidth = 2; g.beginPath(); g.moveTo(-1, -46); g.lineTo(0, -39); g.moveTo(5, -46); g.lineTo(6, -39); g.moveTo(-16 - s * 1.5, -19 + x); g.lineTo(-9 - s * 1.3, -18 + x); g.stroke(); }
}

/* ---------- Roupas do tronco (camiseta, moletom, jaqueta) ---------- */
function garment(g, gar, c, S) {
  if (gar === 'camiseta' || gar === 'moletom') { g.save(); g.translate(2.6, -23); drawLogo(g, 0, 0, gar === 'moletom' ? 7 : 7.6); g.restore(); }
  if (gar === 'moletom') { g.fillStyle = shade(c.main, -.18); g.strokeStyle = c.dark; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-8, -40); g.quadraticCurveTo(1, -32, 11, -40); g.quadraticCurveTo(12, -46, 6, -45); g.lineTo(-5, -45); g.quadraticCurveTo(-11, -45, -8, -40); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-6, -11); g.lineTo(8, -11); g.lineTo(10, -2); g.lineTo(-8, -2); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = PAL.cream; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -37); g.lineTo(-1 + (S.hx || 0) * .2, -30); g.moveTo(4, -37); g.lineTo(5 + (S.hx || 0) * .2, -30); g.stroke(); }
  if (gar === 'jaqueta') { g.fillStyle = PAL.cream; g.beginPath(); g.moveTo(-3, -40); g.lineTo(8, -40); g.lineTo(8, 1); g.lineTo(-1, 1); g.closePath(); g.fill(); g.save(); g.translate(3, -22); g.scale(8, 8); g.fillStyle = PAL.red; pathPlay(g); g.fill(); g.restore(); g.strokeStyle = shade(c.main, .35); g.lineWidth = 1.8; g.beginPath(); g.moveTo(-4, -40); g.lineTo(-1, 1); g.moveTo(8.4, -40); g.lineTo(8.4, 1); g.stroke(); }
}

/* ---------- Aurora 2027 ---------- */
function auroraGrad(g, y0, y1) { return vgrad(g, y0, y1, '#1a2468', '#2c5cc0', '#54c4de', '#b49af0', '#ffdf9a'); }
function brooch(g, x, y, r) { circ(g, x, y, r); g.fillStyle = '#7a5218'; g.fill(); g.drawImage(coinSpr, x - r * .94, y - r * .94, r * 1.88, r * 1.88); glow(g, x, y, r * 3, '#ffe39a', .5); }
function coatTail(g, H, S, P, kF, kB) { const s = S.skirt || 0, dy = H.neutral ? 26 : 38; g.fillStyle = auroraGrad(g, -26, dy); g.strokeStyle = '#0f1a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, -16); g.quadraticCurveTo(-18 - s * .7, 8, -21 - s * 1.5, dy); g.quadraticCurveTo(-10 - s, dy + 5, min(kB[0], 0) + 2, dy - 2); g.lineTo(6, -10); g.closePath(); g.stroke(); g.fill(); }
function coatFront(g, H, S, P, kF, kB) { const s = S.skirt || 0, dy = H.neutral ? 27 : 33, x = max(kF[0], 4); g.fillStyle = auroraGrad(g, -24, dy); g.strokeStyle = '#0f1a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(H.neutral ? -9 : 3, -6); if (H.neutral) { g.quadraticCurveTo(-13 - s * .4, 8, -13 - s * .5, 15); g.lineTo(x + 11, dy); } else { g.quadraticCurveTo(x * .5 + 1, 10, x * .8, dy); g.quadraticCurveTo(x + 8, dy + 3, x + 12, dy - 6); } g.quadraticCurveTo(15, 6, 11, -8); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = 1.5; g.beginPath(); if (H.neutral) { g.moveTo(-13 - s * .5, 15); g.lineTo(x + 11, dy); } else { g.moveTo(3, -4); g.quadraticCurveTo(x * .5 + 1, 10, x * .8, dy); } g.stroke(); for (let i = 0; i < 9; i++) { const a = .3 + .7 * abs(sin((S.t || 0) * 3 + i * 2)); g.globalAlpha *= a; circ(g, 4 + (i * 37 % 10) * .9, 2 + i * 2.7, 1); g.fillStyle = '#eefaff'; g.fill(); g.globalAlpha /= a; } }
function coatChest(g, H, c) { g.fillStyle = '#fff8e7'; g.beginPath(); g.moveTo(-1, -40); g.lineTo(7, -40); g.lineTo(4, -20); g.closePath(); g.fill(); g.strokeStyle = '#8fd8ee'; g.lineWidth = 2.2; g.beginPath(); if (H.neutral) { g.moveTo(9, -39); g.lineTo(-9, -8); } else { g.moveTo(-2, -40); g.lineTo(4, -18); g.lineTo(8, -40); g.moveTo(4, -18); g.lineTo(4, 0); } g.stroke(); g.fillStyle = PAL.gold; for (let i = 0; i < 3; i++) { circ(g, 6.6, -14 + i * 5, 1.2); g.fill(); } brooch(g, -5.4, -30, 4.8); }

/* ---------- Jogadores simulados (os mesmos do seed do banco) ---------- */
const SIM = [
  ['rafa_mendes', 6420, { p: 'm', skin: 2, hair: 'topete', hc: 1, eye: 0, gar: 'jaqueta', c1: 5, c2: 0, acc: ['fones'] }],
  ['beatriz.lima', 5870, { p: 'f', skin: 4, hair: 'black', hc: 0, eye: 1, gar: 'vestido', c1: 2, c2: 0, acc: ['brinco'] }],
  ['thiago_caxias', 5310, { p: 'm', skin: 6, hair: 'raspado', hc: 0, eye: 0, gar: 'moletom', c1: 1, c2: 1, acc: ['barba'] }],
  ['camila_souza', 4760, { p: 'f', skin: 1, hair: 'longo', hc: 6, eye: 2, gar: 'camiseta', c1: 4, c2: 0, acc: ['oculos'] }],
  ['lucas_ferreira', 4180, { p: 'm', skin: 3, hair: 'curto', hc: 2, eye: 0, gar: 'camisa', c1: 8, c2: 3, acc: ['bone'] }],
  ['mariana_rocha', 3650, { p: 'f', skin: 5, hair: 'trancas', hc: 0, eye: 0, gar: 'moletom', c1: 6, c2: 1, acc: [] }],
  ['diego_alves', 3090, { p: 'n', skin: 2, hair: 'cachos', hc: 9, eye: 5, gar: 'jaqueta', c1: 7, c2: 1, acc: ['brinco'] }],
  ['ana_carolina', 2540, { p: 'f', skin: 0, hair: 'rabo', hc: 5, eye: 3, gar: 'vestido', c1: 3, c2: 0, acc: ['laco'] }],
  ['pedro_henrique', 1980, { p: 'm', skin: 4, hair: 'cachos', hc: 1, eye: 1, gar: 'camiseta', c1: 9, c2: 2, acc: ['mochila'] }],
  ['juliana_costa', 1410, { p: 'f', skin: 3, hair: 'chanel', hc: 8, eye: 4, gar: 'camisa', c1: 7, c2: 4, acc: [] }]
].map(([u, g, c]) => ({ u, g, c }));
const SIM_SCORES = {rafa_mendes: {principal: 29940, especial: 9470, dia_01_01: 6690, corrida: 8980, pet: 5590, impostor: 3530}, 'beatriz.lima': {principal: 27620, especial: 7180, dia_01_01: 6250, corrida: 8820, pet: 5110, impostor: 3720}, thiago_caxias: {principal: 26140, especial: 6550, dia_01_01: 6030, corrida: 7390, pet: 4050, impostor: 2940}, camila_souza: {principal: 20960, especial: 6280, dia_01_01: 5240, corrida: 8320, pet: 3990, impostor: 2810}, lucas_ferreira: {principal: 17430, especial: 5780, dia_01_01: 5610, corrida: 7660, pet: 2720, impostor: 2600}, mariana_rocha: {principal: 15490, especial: 4970, dia_01_01: 3910, corrida: 7130, pet: 2510, impostor: 2490}, diego_alves: {principal: 13930, especial: 3430, dia_01_01: 4120, corrida: 5260, pet: 2030, impostor: 2130}, ana_carolina: {principal: 11980, especial: 3060, dia_01_01: 3270, corrida: 3720, pet: 1880, impostor: 1490}, pedro_henrique: {principal: 9520, especial: 2750, dia_01_01: 2310, corrida: 2800, pet: 1450, impostor: 970}, juliana_costa: {principal: 6370, especial: 1660, dia_01_01: 1830, corrida: 2500, pet: 930, impostor: 810}};
SIM.forEach(s => regChar('@' + s.u, s.c, pick(['#2d6fb8', '#a8455e', '#8c5ad8', '#2f9e6e'])));
