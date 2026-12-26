/* ============================================================
   MAPA ABERTO: estrada do castelo, lago de barco e outra margem
   e a água viva: correnteza, quedas, respingos, névoa e peixes
   ============================================================ */
const ESTRADA = [[712, 474], [747, 450], [743, 437], [722, 422], [708, 408], [720, 398], [750, 386], [777, 372], [779, 363], [766, 352], [744, 343], [720, 335], [714, 328], [735, 318], [760, 308], [781, 300], [801, 300], [786, 312], [764, 322], [755, 331], [765, 340], [792, 347], [817, 355], [823, 363], [812, 373], [786, 384], [758, 397], [750, 406], [757, 418], [774, 429], [790, 441], [776, 458], [772, 476], [736, 478]];
const MARGEM = [[1106, 460], [1150, 454], [1196, 459], [1225, 462], [1300, 465], [1340, 467], [1340, 477], [1258, 473], [1242, 470], [1178, 478], [1166, 474], [1150, 465]];
const LAGO = [[1022, 458], [1100, 456], [1112, 469], [1166, 482], [1200, 502], [1300, 494], [1338, 494], [1338, 552], [1288, 556], [1282, 538], [1236, 531], [1150, 545], [1122, 546], [1096, 528], [1048, 522], [1026, 492]];
const CAIS = [1150, 556], CAIS2 = [1186, 473];
const noLago = (x, y) => inPoly(LAGO, x, y);
const longe = (x, y) => x > 1100 && y < 500; // outra margem: tudo menor
/* Lanternas perdidas: dez por dia, iguais para todos */
const LANT = [[214, 640], [300, 640], [360, 690], [430, 620], [470, 735], [540, 735], [610, 740], [560, 570], [742, 490], [765, 425], [724, 408], [800, 366], [738, 331], [778, 306], [820, 735], [900, 625], [960, 700], [1030, 650], [1040, 590], [1130, 580], [1240, 545], [1130, 458], [1215, 463], [1320, 470], [1040, 478], [1090, 500], [1240, 512], [1320, 520], [1180, 512], [1060, 462]];
const lantHoje = () => { const k = MISS.chave(); if (lantHoje.k !== k) { lantHoje.k = k; const R = rng([...k].reduce((a, c) => a * 33 + c.charCodeAt(0) | 0, 5)), L = LANT.map((p, i) => [R(), i]).sort((a, b) => a[0] - b[0]); lantHoje.L = L.slice(0, 10).map(q => q[1]); } return lantHoje.L; };
const achadas = () => { const d = MISS.dia(); return d.l || (d.l = []); };
function lantStep() {
  if (!save.user || CLK.sim !== 'real') return; const L = achadas(); for (const i of lantHoje()) { if (L.includes(i)) continue; const [x, y] = LANT[i]; if (hypot(P.x - x, (P.y - y) * 1.6) < 24) { L.push(i); addCoins(10); MISS.add('lanternas'); SF.bell(); festa(x, y - 20, 14); toast(L.length === 10 ? 'Dez de dez! Bônus de 120 moedas.' : `Lanterna perdida: ${L.length} de 10. +10 moedas`, 1800); if (L.length === 10) { addCoins(120); SF.portal(); } } }
}
/* ---------- Barco ---------- */
const BARCO = { x: 1156, y: 536, f: 1, u: 0 };
const mexe = (o, x, y) => o.barco ? noLago(x, y) : pisavel(x, y);
function embarca(de) { P.barco = 1; P.wx = P.wy = 0; P.z = 0; P.ground = true; G.walk = null; G.lock = .4; setTimeout(() => { if (G.mode === 'vila' && !VL.dlg) G.lock = 0; }, 350); if (de) { P.x = 1190; P.y = 503; } else { P.x = BARCO.x; P.y = BARCO.y; } SF.wave(); respinga(P.x, P.y, 14); toast(isTouch ? 'Leve o barco com o direcional ou toque no lago.' : 'Leve o barco com W A S D, as setas ou clicando no lago.', 2800); }
function desembarca(p) { P.barco = 0; P.x = p[0]; P.y = p[1]; P.wx = P.wy = 0; G.walk = null; BARCO.x = p === CAIS ? 1156 : 1190; BARCO.y = p === CAIS ? 536 : 503; SF.land(.6); respinga(BARCO.x, BARCO.y, 8); }
function respinga(x, y, n, f = 1) { for (let i = 0; i < n; i++) part({ k: 'spark', x: x + rand(-9, 9) * f, y, vx: rand(-38, 38) * f, vy: rand(-95, -30) * f, g: 240, r: rand(.7, 1.8) * f, col: pick(['#e6f6ff', '#aee0ff']), life: .65 }); }
function poisMapa() {
  if (P.barco) return [{ p: [1156, 536], r: 54, t: 'Descer no píer', f: () => desembarca(CAIS) }, { p: [1190, 503], r: 40, t: 'Descer na outra margem', f: () => desembarca(CAIS2) }, { p: [1046, 462], r: 46, t: 'Entrar atrás da cachoeira', f: gruta }];
  const L = [{ p: [790, 304], r: 30, t: 'Entrar no Baile das Lanternas', f: () => enterMode('baile') }, { p: [722, 332], r: 24, t: 'Subir no aqueduto: Corredeira', f: () => enterMode('corredeira') }, { p: [1206, 556], r: 26, t: 'Pescar no lago', f: () => enterMode('pesca') }, { p: [1240, 465], r: 30, t: 'Bater na porta da casa', f: casaDoLago }];
  if (longe(BARCO.x, BARCO.y) && BARCO.y > 500 || BARCO.y < 510) L.push({ p: CAIS2, r: 26, t: 'Entrar no barco', f: () => embarca(1) }, { p: [1136, 572], r: 34, t: 'Chamar o barco', f: () => { BARCO.x = 1156; BARCO.y = 536; embarca(0); } }); else L.push({ p: [1136, 568], r: 40, t: 'Entrar no barco', f: () => embarca(0) }, { p: CAIS2, r: 26, t: 'Chamar o barco', f: () => embarca(1) });
  return L;
}
function gruta() { const d = MISS.dia(); respinga(P.x, P.y, 40, 1.3); SF.boom(.5); SF.wave(); if (CLK.sim !== 'real') return showDlg(null, 'Gruta da Cachoeira', 'O baú só abre no relógio real.'); if (d.bau) return showDlg(null, 'Gruta da Cachoeira', 'O baú de hoje já está vazio. A água traz outro amanhã.'); d.bau = 1; const n = 60 + floor(Math.random() * 9) * 10; addCoins(n); save.petItems.c_peixe = (save.petItems.c_peixe || 0) + 1; persist(); MISS.add('bau'); SF.portal(); festa(P.x, P.y - 40, 40); P.cheerT = 1.5; showDlg(null, 'Gruta da Cachoeira', `Tem um baú escondido atrás da água! Dentro havia ${n} moedas e um Peixe do lago para o seu pet.`); }
const CASA = ['Quem está aí? Ah, uma visita! Quase ninguém rema até aqui.', 'Dizem que o Peixe-Relógio só aparece para quem lança bem longe.', 'Ouviu o barulho? É a água do aqueduto. Tem gente que corre lá em cima!', 'Quando o baile começa no castelo, as lanternas acendem até deste lado.', 'Já passou por trás da cachoeira? Leva o barco até a espuma.', 'A Gabriella ensaia de tarde. Daqui dá para ouvir a voz dela no lago.'];
function casaDoLago() { const i = floor(wall() / DAY + wall() / 36e5) % CASA.length; showDlg(null, 'Casa do Lago', CASA[i]); }

/* ---------- Pintura de perto: castelo e lago com o dobro de detalhe ---------- */
function carregaPerto() { if (carregaPerto.ok) return; carregaPerto.ok = 1; for (const k of ['noite', 'sol', 'chuva']) { const i = IMG['p' + k] = new Image(); i.onload = () => { i.ok = 1; }; i.src = `public/assets/derivados/perto-${k}.webp`; } const b = IMG.barco = new Image(); b.onload = () => { b.ok = 1; }; b.src = 'public/assets/derivados/barco.webp'; }
function perto(g) { if (V.k < 1.5 || !IMG.pnoite || !IMG.pnoite.ok) return; const W = CL.w, s = IMG.psol.ok ? W.sol : 0, r = IMG.pchuva.ok ? W.chuva : 0, d = (k, a) => { g.globalAlpha = a; g.drawImage(IMG[k], 0, 0, 1568, 840, 560, 200, 784, 420); }, p0 = g.globalAlpha; if (s < .97 && r < .97) d('pnoite', 1); if (s > .02) d('psol', s > .97 ? 1 : s); if (r > .02) d('pchuva', r > .97 ? 1 : r); g.globalAlpha = p0; }

/* ---------- Cachoeiras ---------- */
const QUEDAS = [ // eixo da água, largura no alto e embaixo, força
  { p: [[929, 306], [936, 334], [949, 344], [960, 412]], a: 14, b: 26, n: 34 }, { p: [[993, 308], [1002, 344], [1019, 354], [1034, 446]], a: 9, b: 25, n: 46 }, { p: [[1074, 358], [1070, 398], [1067, 446]], a: 18, b: 22, n: 34 }, { p: [[667, 362], [663, 380], [657, 400]], a: 18, b: 22, n: 14 }
];
const eixo = (q, u) => { const n = q.p.length - 1, f = min(n - .001, u * n), i = floor(f), k = f - i; return [lerp(q.p[i][0], q.p[i + 1][0], k), lerp(q.p[i][1], q.p[i + 1][1], k)]; };
function drawQuedas(g, t) {
  const sol = CL.w.sol > .5, cor = sol ? '255,252,240' : '226,243,255', forte = 1 + CL.rain * .6; g.save(); g.lineCap = 'round';
  // fios de água descendo em velocidade crescente, com ondulação
  for (let w = 0; w < 3; w++) { g.strokeStyle = `rgba(${cor},${[.3, .16, .46][w]})`; g.lineWidth = [1.1, 2.1, .7][w]; g.beginPath(); for (const q of QUEDAS) for (let i = w; i < q.n * 1.5; i += 3) { const s1 = (i * .618) % 1, sp = .5 + (i * .37 % 1) * .35, u = (t * sp + s1 * 7.3) % 1, e = u * u * .55 + u * .45, a = eixo(q, e), b = eixo(q, min(1, e + .05 + u * .09)), L = (s1 * 2 - 1) * .46, wa = lerp(q.a, q.b, e), o = sin(t * 5 + i + e * 9) * .7; g.moveTo(a[0] + L * wa + o, a[1]); g.lineTo(b[0] + L * lerp(q.a, q.b, min(1, e + .1)) + o, b[1]); } g.stroke(); }
  // bolsões de espuma que despencam
  g.fillStyle = `rgba(${cor},.26)`; for (const q of QUEDAS) for (let i = 0; i < q.n / 4; i++) { const u = (t * (.52 + i % 3 * .07) + i * .29) % 1, e = u * u * .5 + u * .5, a = eixo(q, e), w = lerp(q.a, q.b, e); ell(g, a[0] + sin(i * 9) * w * .3, a[1], w * .13, 2.5 + e * 5); g.fill(); }
  // gotas que saltam das pedras e do pé da queda, em arco
  g.fillStyle = `rgba(${cor},.92)`; for (const q of QUEDAS) { const pe = q.p[q.p.length - 1], ped = q.p.length > 3 ? q.p[2] : q.p[0]; for (let i = 0; i < q.n * forte; i++) { const u = (t * (.85 + (i % 5) * .13) + i * .377) % 1, c = floor(t * (.85 + (i % 5) * .13) + i * .377), h = (i * 73 + c * 37) % 100 / 100, d = ((i * 41 + c * 59) % 100 / 50 - 1), base = i % 4 ? pe : ped, f = i % 4 ? 1 : .5, x = base[0] + d * q.b * (.3 + u * 1.15) * f, y = base[1] - (sin(u * PI) * (9 + h * 24) - u * 3) * f; g.globalAlpha = (1 - u * u) * .8; circ(g, x, y, (.5 + h * 1.1) * (1 - u * .4)); g.fill(); } }
  // jatos largos de vez em quando
  for (let k = 1; k < 3; k++) { const q = QUEDAS[k], pe = q.p[q.p.length - 1], T = 3.6, u = ((t + k * 1.7) % T) / T * 3; if (u < 1) { g.strokeStyle = `rgba(${cor},${.75 * (1 - u)})`; g.lineWidth = 1.5; for (let i = -4; i < 5; i++) { const a = i * .3, r = u * 34; g.globalAlpha = 1; g.beginPath(); g.moveTo(pe[0] + sin(a) * r * .8, pe[1] - cos(a) * r * .9 + u * u * 26); g.lineTo(pe[0] + sin(a) * r, pe[1] - cos(a) * r * 1.1 + u * u * 30); g.stroke(); } } }
  g.globalAlpha = 1; for (const [x, y, r] of [[962, 412, 34], [1035, 446, 46], [1068, 446, 42], [657, 398, 22]]) for (let i = 0; i < 5; i++) { const u = (t * .24 + i / 5) % 1; g.save(); g.translate(x + sin(i * 4 + t * .6) * 14 + (u - .3) * VENTO * .6, y - u * 30); g.scale(1, .5); glow(g, 0, 0, r * (.6 + u * 1.1), '#bcd8f4', .15 * sin(u * PI)); g.restore(); }
  if (sol) { g.save(); g.globalAlpha = .13 * CL.w.sol; g.lineWidth = 2.4; ['#ff8f8f', '#ffd27a', '#fff59a', '#9af0a8', '#8fd0ff', '#c9a2ff'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(1052, 470, 74 - i * 2.4, PI * 1.12, PI * 1.88); g.stroke(); }); g.restore(); } g.restore();
}
/* ---------- Correnteza do lago (dentro do recorte da água) ---------- */
function correnteza(g, t, w, h) { // g já em unidades do recorte: x de 0 a 336, y de 0 a 190
  const sol = CL.w.sol > .5; g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
  // a espuma nasce nas quedas e escorre para perto de quem olha
  for (let i = 0; i < 54; i++) { const v = .035 + (i % 7) * .006, u = (t * v + i * .618) % 1, k = i % 2, x0 = k ? 59 : 26, a = ((i * 47) % 100 / 50 - 1), y = 8 + u * u * 172, x = x0 + a * 16 + u * (a * 130 + 92) + sin(t * .9 + i * 1.7 + u * 6) * (3 + u * 7), l = 4 + u * 15; g.globalAlpha = sin(min(1, u * 1.15) * PI) * (.62 - u * .25); g.strokeStyle = sol ? '#fffdf0' : '#d4ecff'; g.lineWidth = .8 + u * 1.7; g.beginPath(); g.moveTo(x - l, y); g.bezierCurveTo(x - l * .4, y - 1.6 - u * 2, x + l * .3, y + 1.4 + u * 2, x + l, y - .4); g.stroke(); }
  // anéis no pé das quedas
  for (const [x, y] of [[27, 8], [59, 8]]) for (let i = 0; i < 4; i++) { const u = (t * .42 + i / 4) % 1; g.globalAlpha = (1 - u) * .75; g.strokeStyle = '#eef8ff'; g.lineWidth = 1.8 * (1 - u) + .4; ell(g, x, y + u * 9, 10 + u * 58, 2 + u * 13); g.stroke(); }
  // brilhos que correm na crista
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const c = floor(t * .8 + i * .37), u = (t * .8 + i * .37) % 1, x = (i * 71 + c * 43) % w, y = 14 + (i * 29 + c * 61) % 168; glow(g, x, y, (2.5 + y * .03) * sin(u * PI), sol ? '#fff2c0' : '#cfe8ff', .8); }
  vidaDoLago(g, t);
}
function vidaDoLago(g, t) { // lanterninhas e peixes, em unidades do recorte
  g.globalCompositeOperation = 'lighter';
  // lanterninhas flutuando
  for (let i = 0; i < 7; i++) { const u = (t * .008 + i / 7) % 1, x = 40 + u * 290, y = 46 + (i * 37 % 60) + sin(t * .9 + i * 2) * 2; glow(g, x, y + 5, 17, '#ffb95a', .5); glow(g, x, y - 2, 11, '#ffe0a0', .95); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#e8884a'; g.fillRect(x - 2.4, y - 5, 4.8, 6); g.fillStyle = '#ffe9b0'; g.fillRect(x - 1.4, y - 4, 2.8, 4); g.globalCompositeOperation = 'lighter'; }
  // um peixe salta de vez em quando
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const T = 6.4, c = floor(t / T), u = (t % T) / 1.1; if (u < 1.9) { const x = 80 + (c * 97) % 200, y = 60 + (c * 41) % 80, s = .07 + y * .0006; if (u < 1) { g.save(); g.translate(x + u * 26, y - sin(u * PI) * 24); g.rotate(-.9 + u * 1.9); g.scale(s, s); PESCA.peixe(g, ['truta', 'carpa', 'lua', 'dourado'][c % 4], t, 1); g.restore(); } for (const [d, xx] of [[u, x], [u - 1, x + 26]]) if (d > 0 && d < .9) { g.globalAlpha = 1 - d / .9; g.strokeStyle = '#eaf6ff'; g.lineWidth = 1; ell(g, xx, y, d * 20, d * 7); g.stroke(); } } g.globalAlpha = 1;
}
function luzesDoLago(g, t, noite) { // fogos e lampiões refletidos, por cima da água
  if (!IMG.agua.ok) return; const X = 1008, Y = 440, w = 336, h = 190, q = 2; waG.setTransform(q, 0, 0, q, 0, 0); waG.globalCompositeOperation = 'source-over'; waG.globalAlpha = 1; waG.clearRect(0, 0, w, h); for (const f of FW) if (f.t > 0 && f.x > 860) { const a = (1 - f.t / f.life) * .34; for (let k = 0; k < 9; k++) glow(waG, f.x - X + sin(t * 3 + k * 2) * 6, 22 + k * 15, 26 - k * 1.6, f.c, a * (1 - k / 10)); }
  for (const [lx, ly] of [[64, 74], [127, 92], [165, 34], [246, 42], [284, 42]]) for (let k = 0; k < 8; k++) { waG.save(); waG.translate(lx + sin(t * 2.6 + k * 1.9 + lx) * (1 + k * .7), ly + 8 + k * 7); waG.scale(1.5, .5); glow(waG, 0, 0, 10 - k * .8, '#ffbf62', (.12 + noite * .3) * (1 - k / 9) * (.7 + .3 * sin(t * 5 + k * 3))); waG.restore(); } vidaDoLago(waG, t);
  waG.globalAlpha = 1; waG.globalCompositeOperation = 'destination-in'; waG.drawImage(IMG.agua, X, Y, w, h, 0, 0, w, h); g.drawImage(waC, 0, 0, w * q, h * q, X, Y, w, h);
}
function drawBarco(g, x, y, f, v, t, quem) { // casco recortado da própria pintura
  const s = esc(y, x) * .36, b = sin(t * 1.9 + x * .02) * 1.1 * s * 3; if (!IMG.barco || !IMG.barco.ok) return; if (v > 8) { g.save(); g.strokeStyle = 'rgba(232,246,255,.75)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { const u = (t * 1.1 + i / 4) % 1; g.globalAlpha = (1 - u) * .8; g.beginPath(); g.ellipse(x - f * u * 34, y + 3, 26 * s * 3 * (.5 + u), 6 * s * 3 * (.5 + u), 0, 0, TAU); g.stroke(); } g.restore(); }
  g.save(); g.translate(x, y + b); g.rotate(sin(t * 1.4) * .025); g.scale(f * s, s); g.fillStyle = 'rgba(6,10,36,.35)'; ell(g, 0, 30, 270, 34); g.fill(); g.drawImage(IMG.barco, -287, -170); g.restore();
}
/* Barulho da água conforme a distância */
function somAgua(on) { const a = AU.ctx; if (!a || a.state !== 'running') return; if (!somAgua.g) { if (!on) return; const s = a.createBufferSource(), f = a.createBiquadFilter(), n = a.createGain(); s.buffer = AU.noise; s.loop = true; s.playbackRate.value = .62; f.type = 'lowpass'; f.frequency.value = 1500; n.gain.value = 0; s.connect(f); f.connect(n); n.connect(AU.sfx); s.start(); somAgua.g = n; } const d = hypot(P.x - 1050, (P.y - 450) * 1.3), v = on ? clamp(1 - d / 420) : 0; somAgua.g.gain.setTargetAtTime(v * v * .13, a.currentTime, .3); }
