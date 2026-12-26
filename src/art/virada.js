/* ============================================================
   CABEÇA VIRADA E VISTA DE TRÁS
   A arte só tem o rosto de frente. Aqui ela é "enrolada" num cilindro
   e girada para onde o personagem anda; atrás entra a nuca, feita com
   a textura do próprio cabelo.
   ============================================================ */
const CALVO = [28, 29, 41, 42], PHI = { G: .46, L: .36, o: .56 };
function nucaTex(H, who) {
  if (who) return nucaArt(who); return guarda('ntx' + H.h + H.hair, () => {
    const c = mk(64, 64), g = c.getContext('2d'), s = cabeloArt(H.h, H.hair), d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; let mx = 79, my = 30, b = 0;
    for (let y = 14; y < 90; y += 6) for (let x = 40; x < 120; x += 6) { let n = 0; for (let j = 0; j < 20; j += 5) for (let i = -10; i < 11; i += 5) if (d[((y + j) * s.width + x + i) * 4 + 3] > 230) n++; if (n > b) { b = n; mx = x; my = y; } }
    g.fillStyle = H.hair; g.fillRect(0, 0, 64, 64); g.imageSmoothingQuality = 'high'; g.drawImage(s, mx - 9, my, 18, 16, 0, 0, 64, 64); g.strokeStyle = rgba(shade(H.hair, -.45), .4); g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(44 - i * 2, 0); g.quadraticCurveTo(20 - i * 5 + 14, 24, 6 + i * 8, 64); g.stroke(); } g.strokeStyle = rgba(shade(H.hair, .3), .4); g.beginPath(); g.moveTo(40, 2); g.quadraticCurveTo(14, 18, 10, 46); g.stroke(); return c;
  });
}
function gira(src, cx, half, phi, flip, topo) { // mesma folha, com o rosto girado phi para a direita
  const w = src.width, h = src.height, a = mk(w, h), ag = a.getContext('2d'); if (flip) { ag.translate(2 * cx, 0); ag.scale(-1, 1); } ag.drawImage(src, 0, 0);
  const A = ag.getImageData(0, 0, w, h), o = mk(w, h), og = o.getContext('2d'), O = og.createImageData(w, h), M = new Float32Array(w * 2);
  for (let k = 0; k < 2; k++) for (let x = 0; x < w; x++) { const n = (x - cx) / half; if (abs(n) > 1) { M[k * w + x] = -9; continue; } const t = Math.asin(n) - (k ? phi : phi * .35); M[k * w + x] = t < -PI / 2 ? -9 : cx + sin(t) * half; }
  for (let y = 0; y < h; y++) { const k = y < topo ? 0 : 1; for (let x = 0; x < w; x++) { const u = M[k * w + x]; if (u < 0) continue; const i = floor(u), f = u - i; if (i >= w - 1) continue; const p = (y * w + i) * 4, q = (y * w + x) * 4, a0 = A.data[p + 3] * (1 - f), a1 = A.data[p + 7] * f, s = a0 + a1; if (s < 2) continue; for (let j = 0; j < 3; j++) O.data[q + j] = (A.data[p + j] * a0 + A.data[p + 4 + j] * a1) / s; O.data[q + 3] = s; } }
  og.putImageData(O, 0, 0); return o;
}
function cranio(g, H, who, cx, cy, rx, ry, cor) { // parte de trás da cabeça
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, -.12, 0, TAU); g.lineWidth = 6; g.strokeStyle = ink(cor); g.stroke(); g.clip();
  if (cor === H.skin) { g.fillStyle = shade(cor, -.14); g.fillRect(cx - rx - 9, cy - ry - 9, rx * 2 + 18, ry * 2 + 18); }
  else { const T = nucaTex(H, who); if (who) g.drawImage(T, 20, 40, T.width - 40, T.height - 60, cx - rx - 4, cy - ry - 4, rx * 2 + 8, ry * 2 + 8); else g.drawImage(T, cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 2 + 4); g.fillStyle = vgrad(g, cy, cy + ry, 'rgba(24,12,16,0)', 'rgba(24,12,16,.4)'); g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); } g.restore();
}
const giraX = (x, cx, half, phi) => cx + half * sin(Math.asin(clamp((x - cx) / half, -1, 1)) + phi);
function viradaArt(H, who, i) {
  if (who) return guarda('vir' + who, () => { const Z = DUO_ART()[who + 'h'], c = mk(Z.c.width + 24, Z.c.height), g = c.getContext('2d'), L = who === 'L', cx = L ? 78 : 84, half = L ? 72 : 66, f = x => giraX(L ? 2 * cx - x : x, cx, half, PHI[who]); if (L) cranio(g, H, who, 58, 72, 46, 56, H.hair); else cranio(g, H, who, 64, 100, 44, 54, H.hair); g.drawImage(gira(Z.c, cx, half, PHI[who], L, L ? 0 : 58), 0, 0); c.eye = Z.eye.map(e => [f(e[0]), e[1], e[2] * .8, e[3]]); c.mo = [f(Z.mo[0]), Z.mo[1]]; c.chin = [L ? 92 : 104, Z.chin[1]]; return mips(c); });
  return guarda(['vic', i, H.skin, H.hair, H.h, H.iris, H.det, H.barba, H.fk].join(), () => { const S0 = cabecaArt(H, i), c = mk(HW_, HH_), g = c.getContext('2d'), nu = CALVO.includes(H.h), f = x => giraX(x, 126, 88, PHI.o); cranio(g, H, '', 109, 118, 50, 62, nu ? H.skin : H.hair); g.drawImage(gira(S0, 126, 88, PHI.o, 0, 34), 0, 0); const E = S0.olhos; c.eye = [[f(E[0]), E[1], 9, 8], [f(E[2]), E[3], 7, 8]]; c.mo = [f(E[4]), E[5]]; c.chin = [150, 203]; return mips(c); });
}
function costasArt(H) { return guarda(['cos', H.skin, H.hair, H.h].join(), () => { const c = mk(HW_, HH_), g = c.getContext('2d'), nu = CALVO.includes(H.h); g.fillStyle = H.skin; g.strokeStyle = ink(H.skin); g.lineWidth = 5; for (const s of [-1, 1]) { ell(g, 126 + s * 58, 136, 9, 15); g.stroke(); g.fill(); } cranio(g, H, '', 126, 124, 57, nu ? 72 : 68, nu ? H.skin : H.hair); const b = cabeloArt(H.h, H.hair); g.drawImage(b, 126 - 79 * 1.17, 203 - 137 * 1.25, b.width * 1.17, b.height * 1.25); return mips(c); }); }

/* desenha a cabeça virada; origem = queixo */
function cabecaVirada(g, H, who, F, bl) {
  const i = !who && F.mood && HUM[F.mood] !== undefined ? HUM[F.mood] : rostoDe(H), c = viradaArt(H, who, i), k = who ? DUO_ART()[who + 'h'].k : KF, q = c.chin; peca(g, c, -q[0] * k + 1, -q[1] * k, k); g.save(); g.scale(k, k); g.translate(1 / k - q[0], -q[1]); if (bl > .25) for (const e of c.eye) palpebra(g, ...e, H.skin); const op = F.mood === 'hurt' ? .8 : F.open || (who && (F.mood === 'happy' || F.mood === 'fierce') ? .55 : 0); if (op > .14 && (who || !F.mood)) boca(g, c.mo[0], c.mo[1] + (who ? 1 : 0), 10, op * 11, H.skin); g.restore();
}
function cabecaCostas(g, H, who) { if (who) { const c = nucaArt(who), Z = DUO_ART()[who + 'h']; peca(g, c, -c.width * Z.k / 2, -Z.chin[1] * Z.k, Z.k); } else peca(g, costasArt(H), -126 * KF, -203 * KF, KF); }

/* Cabeça do show: o shader mexe boca, olhos, cachos e respiração sobre a arte original */
function cantaCabeca(g, who, Z, k, F, S) {
  if (typeof boneco === 'undefined') return false; pupInit(); if (!PUP.gl) return false; const op = (F.open || 0) * 14, ox = who === 'G' ? 96 : 36, X = -Z.chin[0] * k, Y = -Z.chin[1] * k, P = who === 'G' ? [[86, -20], [260, -20], [252, 188], [222, 190], [213, 172], [204, 181 + op], [189, 187 + op], [173, 182 + op], [152, 166], [150, 190], [118, 190], [98, 150]] : [[26, -20], [196, -20], [186, 108], [161, 120], [156, 138], [142, 149 + op * .6], [124, 159 + op], [109, 162 + op], [93, 153 + op * .7], [80, 139], [72, 116], [34, 100]];
  g.save(); g.beginPath(); for (const p of P) g.lineTo(X + (p[0] - ox) * k, Y + p[1] * k); g.closePath(); g.clip(); V.k0 = _esc; const t = S.t || 0; boneco(g, who, X - ox * k, Y, k, { t, sway: 0, head: 0, open: op, larg: F.larg, blink: F.blink || 0, bun: (S.hx || 0) * 1.6 + sin(t * 2) * 1.5, sk: .4, br: 0 }); g.restore(); return true;
}
/* Ângulos de ombro e cotovelo para a mão chegar num ponto */
function alcanca(s, q, U, N, d) { const dx = q[0] - s[0], dy = q[1] - s[1], D = clamp(hypot(dx, dy), abs(U - N) + 1, U + N - .5), a = atan2(dx, dy), b = Math.acos(clamp((U * U + D * D - N * N) / (2 * U * D), -1, 1)), c = Math.acos(clamp((U * U + N * N - D * D) / (2 * U * N), -1, 1)); return [a - d * b, d * (PI - c)]; }
