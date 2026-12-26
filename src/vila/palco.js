/* ============================================================
   PALCO VIVO: dança, violão, dançarinos, plateia e efeitos
   Tudo segue a batida de Janelas da Paz (135 por minuto).
   Medidas em unidades do corpo (uma pessoa ≈ 150), chão em y = 0.
   ============================================================ */
const BPM = 135, BAT0 = .4;
const batida = t => (t - BAT0) * BPM / 60;                 // em que batida estamos
const pulso = (b, n = 1) => { const u = ((b / n) % 1 + 1) % 1; return exp(-u * 4.2); }; // 1 na batida e cai
const vai = b => sin(b * PI);                              // balanço de dois tempos
const mescla = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

/* ---------- Passos de dança ---------- [tronco, cabeça, bE ombro, cot., bD ombro, cot., pE quadril, joelho, pD quadril, joelho, salto] */
const DANCA = {
  balanco: b => { const s = vai(b / 2), k = pulso(b); return [s * .1, -s * .12, -.35 - s * .25, .9 + k * .3, .4 - s * .25, -.9 - k * .3, -.1 + s * .16, .12 + k * .2, .1 + s * .16, .12 + k * .2, k * 1.5]; },
  passo: b => { const s = vai(b / 2), k = abs(cos(b * PI / 2)); return [s * .14, -s * .1, -.7 - s * .6, .9, .7 - s * .6, -.9, -.22 + s * .34, .1 + (s > 0 ? s * .7 : 0), .22 + s * .34, .1 + (s < 0 ? -s * .7 : 0), k * 4]; },
  alto: b => { const s = vai(b / 2), k = pulso(b); return [s * .09, s * .1, -2.65 + s * .3, .25, 2.65 + s * .3, -.25, -.14, .1 + k * .3, .14, .1 + k * .3, (1 - k) * 5]; },
  palma: b => { const k = pulso(b, 1); return [sin(b * PI / 2) * .06, 0, -2.3 - (1 - k) * .3, .9 * k, 2.3 + (1 - k) * .3, -.9 * k, -.1, .1 + k * .24, .1, .1 + k * .24, (1 - k) * 3]; },
  aponta: b => { const q = floor(b / 4) % 2, k = pulso(b, 2); return q ? [.12, .1, -1.9 - k * .2, .1, .5, -1.3, -.22, .1, .3, .3, 0] : [-.12, -.1, -.5, 1.3, 1.9 + k * .2, -.1, -.3, .3, .22, .1, 0]; },
  gira: b => { const s = vai(b); return [s * .05, 0, -1.5, .2, 1.5, -.2, -.08, .2, .08, .2, abs(s) * 3]; },
  suave: b => { const s = vai(b / 4); return [s * .09, -s * .14, -.25 - s * .12, .4, .25 - s * .12, -.4, -.06 + s * .09, .08, .06 + s * .09, .08, 0]; }
};
const novoAtor = (who, x) => ({ who, x, face: 1, S: { t: 0, hx: 0, hy: 0, skirt: 0, cam: 0, vira: 0 }, pose: DANCA.suave(0), vx: 0 });
const PALCO = { G: novoAtor('G', 0), L: novoAtor('L', 96), D: [], fogo: [], neve: [], t: 0, gente: null, pronto: 0 };

/* O que cada um faz em cada trecho da música */
function roteiro(t) {
  const ref = REFRAO.some(r => t >= r[0] && t < r[1]), solo = (t > 58.4 && t < 68.8), ponte = t >= 111.8 && t < 133, fim = t >= 157, intro = t < 13.2, q = floor(batida(t) / 8);
  if (intro) return { G: t < 8 ? 'suave' : 'balanco', L: 'violao', D: '', xG: lerp(-150, 0, smooth(t / 9)), xL: 92 };
  if (ref) return { G: ['alto', 'passo', 'aponta', 'balanco'][q % 4], L: ['palma', 'passo', 'alto', 'aponta'][q % 4], D: ['passo', 'alto', 'palma', 'passo'][q % 4], xG: sin(t * .5) * 34, xL: 96 + sin(t * .5) * 26, mic: 1 };
  if (solo) return { G: 'gira', L: 'violao', D: 'palma', xG: sin(t * .8) * 50 - 10, xL: 92, solo: 1 };
  if (ponte) return { G: 'suave', L: t < 122 ? 'violao' : 'suave', D: '', xG: 16, xL: 92 - smooth((t - 120) / 4) * 36, luz: 1, junto: t > 124 };
  if (fim) return { G: t > 176 ? 'alto' : 'balanco', L: t > 168 ? 'alto' : 'violao', D: t > 170 ? 'palma' : '', xG: -6, xL: 84 };
  return { G: ['balanco', 'suave', 'aponta'][q % 3], L: 'violao', D: t > 68 ? 'balanco' : '', xG: sin(t * .42) * 26 - 8, xL: 94 };
}
const TROCA = [['lisa', 1]];
function montaPalco() { // dançarinos e plateia de faz de conta
  if (PALCO.pronto) return; PALCO.pronto = 1; const R = rng(2027), D = [[6, 1, 2, 13], [16, 0, 4, 12], [27, 0, 5, 24], [0, 1, 1, 13]];
  D.forEach(([h, m, sk, tl], i) => { regChar('_d' + i, { p: m ? 'm' : 'f', skin: sk, h, hc: i % 2 ? 0 : 1, x: 2, t: 23, acc: [] }, '#f6c453'); PALCO.D.push({ ...novoAtor('_d' + i, [-215, -132, 196, 284][i]), look: premId([26, 23, 23, 26][i]) }); });
  PALCO.povo = []; for (let i = 0; i < 26; i++) { const id = '_p' + i; regChar(id, { p: i % 2 ? 'm' : 'f', skin: floor(R() * 8), h: floor(R() * 48), hc: floor(R() * 7), x: [2, 0, 11, 2, 5, 14][i % 6], t: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 17, 20, 23, 24, 26, 27, 28, 29][floor(R() * 19)], acc: R() < .3 ? [['oculos', 'boinaazul', 'gorro', 'fones', 'presilha', 'cachecol'][floor(R() * 6)]] : [] }, '#38bdf8'); PALCO.povo.push(id); }
}
/* cada pessoa vira quatro quadros prontos: a plateia pode ser grande sem pesar */
const PG = { w: 150, h: 236, k: 1.5 }, GESTO = [b => DANCA.alto(b), b => DANCA.alto(b + 1), b => DANCA.palma(0), b => DANCA.palma(.8)];
function quadro(i, f, costas) { return guarda(['povo', i, f, costas].join(), () => { const c = mk(PG.w * PG.k, PG.h * PG.k), g = c.getContext('2d'); g.scale(PG.k, PG.k); g.translate(PG.w / 2, PG.h - 6); drawBody(g, PALCO.povo[i], 'proprio', GESTO[f](.5), { blink: 0, mood: costas ? '' : 'happy', look: 0 }, { t: i, hx: 0, vira: 0 }, { costas }); if (costas) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(12,16,52,.5)'; g.fillRect(-99, -240, 200, 250); } return mips(c); }); }
function pessoa(g, i, x, y, k, b, costas) { const n = PALCO.povo.length, q = i % n, f = (floor(b / 2 + i * .37) % 6 < 4 ? 0 : 2) + (floor(b + i * .5) % 2), c = quadro(q, f, costas), pulo = abs(sin((b + (i % 3) * .12) * PI / 2)) * 7 * k; g.save(); g.translate(x, y - pulo); if (i % 2) g.scale(-1, 1); const s = k / PG.k, m = c.mip, L = _escP * s < .62 && m[1] ? _escP * s < .3 && m[2] ? m[2] : m[1] : c; g.drawImage(L, -PG.w / 2 * k, -(PG.h - 6) * k, PG.w * k, PG.h * k); g.restore(); }
let _escP = 1;

/* ---------- Passo ---------- */
function palcoStep(t, dt, open) {
  montaPalco(); const R = PALCO.R = roteiro(t), b = PALCO.b = batida(t), voz = VOZ.some(v => t > v[0] && t < v[1]); PALCO.t = t;
  const anda = (a, x, nome, atraso = 0) => { const v0 = a.x; a.x = damp(a.x, x, 2.2, dt); a.vx = (a.x - v0) / max(dt, .001); const B = b - atraso, alvo = nome === 'violao' ? DANCA.suave(B * 1.6).map((v, i) => i === 10 ? pulso(B) * 1.2 : v) : (DANCA[nome] || DANCA.suave)(B); if (abs(a.vx) > 24) { const w = POSE.walk(b * PI); for (const i of [6, 7, 8, 9]) alvo[i] = lerp(alvo[i], w[i], .7); } a.pose = mescla(a.pose, alvo, 1 - exp(-dt * 13)); a.S.t = G.t; a.S.hx = damp(a.S.hx, -a.vx * .03 + sin(B * PI) * 2.6, 10, dt); a.S.vira = 0; a.nome = nome; a.giro = nome === 'gira' ? damp(a.giro || 0, 1, 5, dt) : damp(a.giro || 0, 0, 5, dt); clothStep(a.S, a.vx * 3 + cos(B * PI / 2) * 90 + (a.giro || 0) * sin(b * PI) * 260, -a.pose[10] * 20, 1, dt); };
  anda(PALCO.G, R.xG, R.G); anda(PALCO.L, R.xL, R.L, .06); PALCO.D.forEach((d, i) => { const bx = [-215, -132, 196, 284][i]; anda(d, bx + (R.D ? sin(b * PI / 4 + (i > 1 ? PI : 0)) * 12 : 0), R.D || 'suave', i * .03); d.vis = damp(d.vis || 0, R.D ? 1 : 0, 3, dt); });
  // faíscas frias, jatos e chuva dourada
  const ch = REFRAO.some(r => t >= r[0] && t < r[1]), novo = ch && !PALCO.ch; PALCO.ch = ch; PALCO.jato = max(0, (PALCO.jato || 0) - dt * .8); if (novo) { PALCO.jato = 1.6; PALCO.zoom = 1; } PALCO.zoom = max(0, (PALCO.zoom || 0) - dt * 2); PALCO.faisca = ch || R.solo || t > 176 ? 1 : max(0, (PALCO.faisca || 0) - dt * 2);
  if (PALCO.faisca > .1) for (let i = 0; i < 5; i++) for (const x of [-262, 312]) PALCO.fogo.push({ x: x + rand(-4, 4), y: -6, vx: rand(-46, 46), vy: -rand(230, 420) * (.8 + pulso(b) * .4), l: rand(.5, .95), t: 0 }); if ((ch || t > 157) && chance(dt * 40)) PALCO.neve.push({ x: rand(-330, 380), y: -330, v: rand(34, 70), p: rand(TAU), l: 7, r: rand(1, 2.4), c: pick(['#ffe39a', '#fff3cf', '#f6c453']) });
  for (const f of PALCO.fogo) { f.t += dt; f.vy += 620 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y > 0) { f.y = 0; f.vy *= -.35; } } PALCO.fogo = PALCO.fogo.filter(f => f.t < f.l).slice(-420); for (const f of PALCO.neve) { f.y += f.v * dt; f.x += sin(G.t * 2 + f.p) * 14 * dt; } PALCO.neve = PALCO.neve.filter(f => f.y < 0).slice(-200);
  PALCO.open = open; PALCO.voz = voz; PALCO.coro = ch || (t > 150 && t < 157) || t > 168 ? voz : 0;
}

/* ---------- Atores ---------- */
function violao(g, rot, a, b) { // desenhado sobre o tronco, no mesmo traço
  g.save(); const p = rot(-1, -15); g.translate(...p); g.rotate(-.42 + sin(b * PI / 2) * .03); g.lineJoin = 'round'; g.strokeStyle = '#3a1d10'; g.lineWidth = 2.200; g.fillStyle = '#4a2a1c'; rr(g, 8, -3, 42, 5.500, 1.500); g.fill(); g.stroke(); rr(g, 49, -4.500, 10, 8.500, 2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(12, -8); g.bezierCurveTo(6, -13, 0, -9, -4, -10); g.bezierCurveTo(-14, -19, -29, -12, -28, 0); g.bezierCurveTo(-29, 13, -13, 19, -4, 10); g.bezierCurveTo(0, 9, 7, 13, 12, 7); g.quadraticCurveTo(15, 0, 12, -8); g.closePath(); g.stroke(); g.fillStyle = hgrad(g, -28, 14, '#b5662c', '#e9a552', '#c67a34'); g.fill(); circ(g, -1, 0, 4.600); g.fillStyle = '#2a140c'; g.fill(); g.strokeStyle = '#f0c878'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#3a1d10'; g.fillRect(-19, -4, 2.600, 8); g.strokeStyle = 'rgba(255,244,214,.85)'; g.lineWidth = .5; for (let i = -1.500; i < 2; i++) { g.beginPath(); g.moveTo(-18, i * 1.200 + sin(b * 40 + i) * .25); g.lineTo(52, i * .9); g.stroke(); } g.restore();
}
function ator(g, a, b, t) {
  const G1 = a.who === 'G', L1 = a.who === 'L', R = PALCO.R, bl = (() => { const q = (G.t * .27 + (L1 ? .4 : 0)) % 1; return q > .965 ? sin((q - .965) / .035 * PI) : 0; })(), F = { blink: bl, mood: '', open: 0, look: 0 }, o = { vira: false, canta: 1 }; let fit = 'gala';
  if (G1) { F.open = PALCO.open; const mic = PALCO.voz && a.nome !== 'gira'; if (mic) { o.frente = 1; o.mic = 1; o.hb = [4 + sin(b * PI / 2) * .8, -37.500]; } }
  else if (L1) { F.open = PALCO.coro ? PALCO.open * .8 : 0; if (a.nome === 'violao') { const d = sin(b * PI * 2) * 3.4; o.hf = [-9 + d * .3, -15 + d]; o.df = 1; o.hb = [29 + sin(floor(b / 4) * 2.1) * 4, -27]; o.db = 1; o.frente = 1; o.meio = (q, rot) => violao(q, rot, a, b); } }
  else { fit = a.look; F.mood = 'happy'; o.canta = 0; } const s = a.giro > .05 && G1 ? lerp(1, cos(b * PI / 2) || .05, a.giro) : 1; g.save(); g.translate(a.x, 0); g.fillStyle = 'rgba(8,6,24,.4)'; ell(g, 0, 1, 30, 6); g.fill(); if (s !== 1) { if (s < 0) o.costas = 1; g.scale(max(.22, abs(s)), 1); } if (!G1 && !L1) g.globalAlpha *= clamp(a.vis || 0); drawBody(g, a.who, fit, a.pose, F, a.S, o); g.restore();
}

/* ---------- Cenário do palco ---------- (g em unidades do corpo) */
const CORES = [['#ffcf80', '#ff8f6a', '#ffe39a'], ['#7fd6ff', '#c9a2ff', '#ff9fd0'], ['#ffd97a', '#ff6a9a', '#8fe3ff'], ['#9ab8ff', '#ffe9c0', '#b7a8ff']];
const paleta = t => CORES[REFRAO.some(r => t >= r[0] && t < r[1]) ? 2 : t >= 111.8 && t < 133 ? 3 : t > 58 && t < 90 ? 1 : 0];
function cortina() { return guarda('cortina', () => { const c = mk(1100, 520), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const a = mk(128, 60); a.getContext('2d').drawImage(IMG.noite, 806, 424, 158, 96, 0, 0, 128, 60); g.drawImage(a, 0, 0, 1100, 520); const R = rng(4); for (const [x0, x1] of [[-10, 250], [850, 1110]]) for (let x = x0; x < x1; x += 26) { g.fillStyle = hgrad(g, x, x + 26, '#5c1420', '#b83240', '#7c1c2a'); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 27, 0); g.quadraticCurveTo(x + 27 + (x0 < 0 ? -1 : 1) * 10, 260, x + 27 + (x0 < 0 ? -16 : 6), 520); g.lineTo(x + (x0 < 0 ? -16 : 6), 520); g.quadraticCurveTo(x + (x0 < 0 ? -10 : 10), 260, x, 0); g.fill(); g.strokeStyle = 'rgba(48,8,16,.55)'; g.lineWidth = 2; g.stroke(); } for (let i = 0; i < 9; i++) { const x = i * 124 - 8; g.fillStyle = vgrad(g, 0, 78, '#c23a46', '#74182a'); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 62, 118, x + 126, 0); g.closePath(); g.fill(); g.strokeStyle = '#3c0a14'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#e3b04a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x + 62, 112, x + 126, 2); g.stroke(); } return c; }); }
function telao(g, t, b, C) { // arco de luz com o logo e ondas que dançam com o som
  g.save(); g.translate(26, -196); const lv = SONG.low || .4; for (let i = 0; i < 3; i++) { g.strokeStyle = rgba(C[i], .5 + pulso(b + i * .3) * .45); g.lineWidth = 5 - i; g.beginPath(); g.arc(0, 60, 118 + i * 13 + pulso(b) * 4, PI * 1.02, PI * 1.98); g.stroke(); } for (let i = 0; i < 26; i++) { const a = PI * (1.03 + i / 25 * .94), on = floor(b * 2 + i) % 3 === 0; glow(g, cos(a) * 112, 60 + sin(a) * 112, on ? 13 : 7, '#ffe6a8', on ? 1 : .5); circ(g, cos(a) * 112, 60 + sin(a) * 112, 2); g.fillStyle = '#fff6da'; g.fill(); } glow(g, 0, 6, 90, C[0], .3 + pulso(b) * .25); drawLogo(g, 0, 10, 31 + pulso(b, 2) * 3); for (let i = 0; i < 21; i++) { const h = 6 + abs(sin(i * .9 + t * 5) * sin(t * 2.3 + i * .37)) * 44 * (.35 + lv); g.fillStyle = rgba(C[i % 3], .55); rr(g, -103 + i * 10, 66 - h, 6, h, 2); g.fill(); } g.restore();
}
function feixes(g, t, b, C, forca) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = -290 + i * 78, a = sin(b * PI / 8 + i * .8) * .42 + sin(t * .37 + i) * .1, c = C[i % 3], al = (.13 + pulso(b + i * .11, 2) * .2) * forca; g.save(); g.translate(x, -336); g.rotate(a); g.fillStyle = vgrad(g, 0, 380, rgba(c, min(1, al * 2.2)), rgba(c, 0)); g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(42, 380); g.lineTo(-42, 380); g.fill(); g.restore(); glow(g, x, -334, 26, c, .8); } g.restore(); }
function laser(g, b, C, al) { if (al < .02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 1.200; for (const [x, d] of [[-300, 1], [350, -1]]) for (let i = 0; i < 9; i++) { const a = -.95 + i * .13 + sin(b * PI / 4) * .22; g.strokeStyle = rgba(C[(i + floor(b)) % 3], al); g.beginPath(); g.moveTo(x, -30); g.lineTo(x + d * cos(a) * 760, -30 + sin(a) * 760); g.stroke(); } g.restore(); }
function piso(g, t, b, C) { g.fillStyle = vgrad(g, -8, 96, '#8a5a38', '#4a2c26', '#241628'); g.fillRect(-700, 0, 1500, 260); g.strokeStyle = 'rgba(30,14,16,.5)'; g.lineWidth = 1.200; for (let i = -16; i < 20; i++) { g.beginPath(); g.moveTo(26 + i * 26, 0); g.lineTo(26 + i * 74, 200); g.stroke(); } g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = 26 + sin(b * PI / 8 + i * 1.7) * 190; g.save(); g.translate(x, 22); g.scale(1, .2); glow(g, 0, 0, 90, C[i % 3], .4 + pulso(b, 2) * .3); g.restore(); } g.restore(); for (let i = 0; i < 34; i++) { const on = (floor(b * 2) + i) % 4 === 0; glow(g, -480 + i * 30, 44, on ? 16 : 8, on ? '#fff3cf' : C[i % 3], on ? 1 : .6); } }
function nevoa(g, t, al) { g.save(); for (let i = 0; i < 12; i++) { const x = ((i * 97 + t * (8 + i % 4 * 5)) % 860) - 400, y = 8 + (i % 3) * 12; g.save(); g.translate(x, y); g.scale(1, .26); glow(g, 0, 0, 96 + (i % 4) * 22, '#c8d2ff', al * (.55 + .3 * sin(t * .7 + i))); g.restore(); } g.restore(); }
function efeitosFrente(g, t, b) {
  if (PALCO.jato > 0) for (const x of [-250, -150, 200, 300]) for (let i = 0; i < 9; i++) { const u = (t * 2.2 + i / 9) % 1, a = min(1, PALCO.jato); g.save(); g.translate(x + sin(i * 3 + t * 6) * 9 * u, -u * 230); glow(g, 0, 0, 16 + u * 46, '#eaf2ff', a * (1 - u) * .9); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const f of PALCO.fogo) { const a = 1 - f.t / f.l; g.strokeStyle = `rgba(255,${floor(190 + a * 60)},${floor(110 + a * 110)},${a})`; g.lineWidth = 1.500; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x - f.vx * .022, f.y - f.vy * .022); g.stroke(); } g.restore(); if (PALCO.faisca) for (const x of [-262, 312]) glow(g, x, -20, 70, '#ffd98a', .7 * PALCO.faisca); for (const f of PALCO.neve) { g.fillStyle = f.c; g.globalAlpha = .9; circ(g, f.x, f.y, f.r * abs(sin(G.t * 4 + f.p)) + .5); g.fill(); } g.globalAlpha = 1;
}
function cenaPalco(g, t, b, castelo, alto = 372) { const C = paleta(t), R = PALCO.R || roteiro(t), ch = PALCO.ch; if (!castelo) { const T0 = max(372, alto + 6); g.fillStyle = '#1a0d22'; g.fillRect(-900, -T0, 1900, T0 + 10); g.drawImage(cortina(), -450, -T0, 950, T0 + 30); g.fillStyle = 'rgba(16,8,36,.34)'; g.fillRect(-900, -T0, 1900, T0 + 10); } telao(g, t, b, C); feixes(g, t, b, C, R.luz ? .6 : 1); laser(g, b, C, ch ? .34 : t > 58.4 && t < 68.8 ? .26 : 0); piso(g, t, b, C); nevoa(g, t, R.luz ? .5 : .32);
  if (R.luz) for (let i = 0; i < 16; i++) { const u = (t * .06 + i / 16) % 1; g.save(); g.globalAlpha = sin(u * PI) * .9; g.drawImage(paperLantern(), -340 + (i * 151) % 720, 10 - u * 360, 26, 33); g.restore(); }
  for (const d of PALCO.D) if (d.vis > .03) { g.save(); g.translate(0, -7); g.scale(.95, .95); ator(g, d, b, t); g.restore(); } for (const a of [PALCO.L, PALCO.G]) { g.save(); g.translate(a.x, -60); g.scale(.5, 1); glow(g, 0, 0, 120, '#ffe9c0', .34); g.restore(); ator(g, a, b, t); } efeitosFrente(g, t, b);
}

/* ---------- Plateia ---------- */
function plateiaCostas(g, W, H, b, t, k0 = 1) { // em pixels de tela, na frente do palco
  montaPalco(); const u = clamp(W / 900, .5, 1.1) * k0; _escP = escala(g); for (let L = 0; L < 2; L++) { const k = (L ? 1.12 : .86) * u, d = 62 * k, n = ceil(W / d) + 2; for (let i = 0; i < n; i++) pessoa(g, i * 3 + L * 11, i * d - d * .6 + (L ? d * .5 : 0), H + (L ? 104 : 62) * k, k, b, true); if (!L) { g.fillStyle = vgrad(g, H * .7, H, 'rgba(12,12,44,0)', 'rgba(12,12,44,.5)'); g.fillRect(0, H * .7, W, H * .3); } }
  for (let i = 0; i < 16; i++) { const x = (i * 211 % 100) / 100 * W, y = H - (70 + (i * 37 % 50)) * u + vai(b / 2 + i * .1) * 8; g.save(); g.translate(x, y); g.rotate(vai(b / 2) * .4 + (i % 3 - 1) * .1); const c = ['#8fe3ff', '#ff9fd0', '#ffe39a'][i % 3]; glow(g, 0, -16 * u, 26 * u, c, .9); g.strokeStyle = c; g.lineWidth = 5 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -30 * u); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2 * u; g.stroke(); g.restore(); }
}
function plateiaFrente(g, W, H, b, t, zoom) { // câmera virada para o público
  montaPalco(); g.drawImage(IMG.noite, 20, 130, 560, 315, -W * .06, -H * .08, W * 1.12, H * .86); g.fillStyle = 'rgba(10,12,44,.32)'; g.fillRect(0, 0, W, H); const C = paleta(t); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { g.save(); g.translate(W * (i / 5), -20); g.rotate(sin(b * PI / 8 + i) * .4); g.fillStyle = vgrad(g, 0, H, rgba(C[i % 3], .3), rgba(C[i % 3], 0)); g.beginPath(); g.moveTo(-5, 0); g.lineTo(5, 0); g.lineTo(W * .1, H); g.lineTo(-W * .1, H); g.fill(); g.restore(); } g.restore();
  const u = clamp(H / 620, .55, 1.3) * zoom; _escP = escala(g); for (let L = 0; L < 5; L++) { const k = (.62 + L * .17) * u, d = 58 * k, n = ceil(W / d) + 2, y = H * (.62 + L * .115) + 20 * k; for (let i = 0; i < n; i++) pessoa(g, i * 5 + L * 7, i * d - d * .5 + (L % 2) * d * .5, y + 40 * k, k, b, false); if (L < 4) { g.fillStyle = 'rgba(14,14,52,.11)'; g.fillRect(0, 0, W, H); } if (L === 2 || L === 3) for (const [q, txt] of L === 2 ? [[.24, 'FELIZ 2027'], [.78, 'GABRIELLA ♥']] : [[.5, 'CANAL AVALORIE']]) { const x = W * q, yy = y - 128 * k + vai(b / 2) * 9, w = 128 * k, h = 38 * k; g.save(); g.translate(x, yy); g.rotate(vai(b / 2) * .05); rr(g, -w / 2, -h / 2, w, h, 5); g.fillStyle = '#fff8e7'; g.fill(); g.strokeStyle = '#1e3a8a'; g.lineWidth = 3 * k; g.stroke(); g.font = `800 ${15.500 * k}px "Plus Jakarta Sans", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = q === .5 ? '#ef4444' : '#1b2b70'; g.fillText(txt, 0, 1, w - 10); g.restore(); } }
  g.textBaseline = 'alphabetic'; for (let i = 0; i < 18; i++) { const x = (i * 137 % 100) / 100 * W, y = H * (.45 + (i * 53 % 40) / 100) + vai(b / 2 + i * .2) * 10; glow(g, x, y, 14, i % 2 ? '#fff6dc' : '#8fe3ff', .8); }
}
/* na praça: gente em volta do palco, vista pelas costas, enquanto o show acontece */
function plateiaPraca(L, b, g = ctx) { montaPalco(); for (let i = 0; i < 30; i++) { const f = floor(i / 10), x = 742 + (i % 10) * 27 + (f % 2) * 13 + ((i * 7) % 5) * 2, y = 612 + f * 19 + (i * 5 % 7); if (!pisavel(x, y) || abs(x - 968) < 26) continue; L.push({ y, f: () => { _escP = escala(g); const s = esc(y); g.fillStyle = 'rgba(12,10,28,.3)'; ell(g, x, y + 1, 24 * s, 5 * s); g.fill(); pessoa(g, i + 2, x, y, s * .96, b, true); } }); } }
