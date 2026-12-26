/* ============================================================
   MUNDO: estado, partículas, fogos, falas e geração contínua
   ============================================================ */
const GOAL = 25000;
const G = { state: 'boot', mode: 'vila', t: 0, score: 0, coins: 0, scene: VILA, from: VILA, mixT: 1, cx: 0, cy: 0, shake: 0, z: 1, slow: 0, stop: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0, plats: [], pick: [], ens: [], items: [], shots: [], waves: [], gaps: [], genX: 0, last: '', boss: null, fin: null, dron: null, banner: null };
const P = {};
// Quem está em cena: Luiz/Gabriella só no Jogo Principal; nos outros lugares, o personagem criado
const HW = () => G.mode === 'principal' ? save.hero : 'eu';
const HF = () => G.mode === 'principal' ? save.fit : myLook();
function resetPlayer(x) { Object.assign(P, { x, y: 0, vx: 0, vy: 0, face: 1, ground: true, coy: 0, buf: 0, air: 1, wind: 0, holding: false, hp: maxHp(), inv: 0, atk: 0, atkCd: 0, runPh: 0, walk: 0, sq: 0, sqv: 0, landT: 0, hurtT: 0, cheerT: 0, waveT: 0, shield: 0, coffee: 0, battery: 0, drop: 0, safeX: x, idleT: 0, pose: POSE.idle(0), S: { t: 0, hx: 0, hy: 0, vhx: 0, vhy: 0, skirt: 0, vsk: 0, cam: 0, vcam: 0 }, stepS: 0, trailT: 0, flash: 0 }); }
const maxHp = () => G.mode === 'principal' ? 4 + save.lv.heart : 5;

/* ---------- Partículas pintadas ---------- */
const parts = [];
function part(o) { if (parts.length > 420) parts.shift(); o.t = 0; o.life = o.life || .8; o.a = o.a || 0; o.va = o.va || 0; o.vx = o.vx || 0; o.vy = o.vy || 0; parts.push(o); return o; }
function confetti(x, y, n, sp = 320, up = 200) { for (let i = 0; i < n; i++) { const a = rand(TAU), v = sp * (.3 + rand()); part({ k: 'conf', x, y, vx: cos(a) * v, vy: sin(a) * v - up, g: 420, drag: 2.2, a: rand(TAU), va: rand(-9, 9), r: rand(3.4, 6.5), col: pick(CONF), life: rand(1.1, 2.1), ph: rand(TAU) }); } }
function sparks(x, y, n, col, sp = 240, r = 5) { for (let i = 0; i < n; i++) { const a = rand(TAU), v = sp * (.3 + rand()); part({ k: 'spark', x, y, vx: cos(a) * v, vy: sin(a) * v - 40, g: 260, drag: 2.6, r: rand(r * .5, r * 1.3), col, life: rand(.4, .9) }); } }
function dust(x, y, n, dir = 0, big = 1) { for (let i = 0; i < n; i++) part({ k: 'dust', x: x + rand(-8, 8), y: y - rand(4), vx: (dir ? dir * rand(20, 90) : rand(-130, 130)) * big, vy: -rand(8, 46) * big, drag: 3.4, r: rand(6, 13) * big, a: rand(TAU), col: mix(PLAT[G.scene][0], '#fff3dc', .5), life: rand(.35, .7) }); }
function ring(x, y, r, col, life = .5, flat = 1, w = 5) { part({ k: 'ring', x, y, r, col, life, flat, w }); }
function popup(x, y, txt, col = '#ffe39a', big = 0) { part({ k: 'pop', x, y, vy: -64, drag: 1.2, txt, col, big, life: big ? 1.5 : 1 }); }
function medal(x, y, r = 34) { part({ k: 'medal', x, y, vy: -46, drag: 1.4, r, life: 1.5 }); }
function updParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t >= p.life) { parts.splice(i, 1); continue; } const d = p.drag ? exp(-p.drag * dt) : 1; p.vx *= d; p.vy *= d; if (p.g) p.vy += p.g * dt; if (p.k === 'conf') { p.vy = min(p.vy, 90); p.x += sin(p.t * 5 + p.ph) * 36 * dt; } p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; }
}
function drawParts(g, layer) {
  for (const p of parts) {
    const u = p.t / p.life, txt = p.k === 'pop' || p.k === 'medal'; if ((layer === 1) !== txt) continue; if (p.x < G.cx - 200 || p.x > G.cx + V.w + 200) continue;
    switch (p.k) {
      case 'conf': { const w = abs(cos(p.t * 7 + p.ph)); g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = u > .75 ? (1 - u) * 4 : 1; g.fillStyle = w > .5 ? p.col : shade(p.col, -.25); g.beginPath(); g.moveTo(-p.r, -p.r * .55 * w); g.quadraticCurveTo(0, -p.r * .8 * w, p.r, -p.r * .5 * w); g.lineTo(p.r, p.r * .55 * w + .5); g.quadraticCurveTo(0, p.r * .3 * w, -p.r, p.r * .5 * w + .5); g.fill(); g.restore(); break; }
      case 'spark': glow(g, p.x, p.y, p.r * 3, p.col, (1 - u) * .8); g.globalAlpha = 1 - u; g.fillStyle = '#fffbe8'; circ(g, p.x, p.y, p.r * .42 * (1 - u * .6)); g.fill(); g.globalAlpha = 1; break;
      case 'dust': g.globalAlpha = (1 - u) * .42; g.fillStyle = p.col; ell(g, p.x, p.y, p.r * (1 + u * .9), p.r * (.6 + u * .4), p.a * .1); g.fill(); g.globalAlpha = 1; break;
      case 'gear': g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = min(1, (1 - u) * 3); g.fillStyle = p.col; starPath(g, 0, 0, p.r, p.r * .74, 8); g.fill(); circ(g, 0, 0, p.r * .34); g.fillStyle = '#26326b'; g.fill(); g.restore(); break;
      case 'ring': { const e = 1 - pow(1 - u, 3); g.globalAlpha = (1 - u) * .85; g.strokeStyle = p.col; g.lineWidth = p.w * (1 - u) + .6; ell(g, p.x, p.y, p.r * e, p.r * e * p.flat); g.stroke(); g.globalAlpha = 1; break; }
      case 'ember': glow(g, p.x, p.y, p.r * 3, '#ff9a4a', 1 - u); break;
      case 'note': g.save(); g.translate(p.x, p.y); g.rotate(sin(p.t * 5) * .2); g.globalAlpha = 1 - u; g.fillStyle = g.strokeStyle = p.col; g.lineWidth = 2.2; ell(g, 0, 0, p.r, p.r * .75, -.4); g.fill(); g.beginPath(); g.moveTo(p.r * .8, -1); g.lineTo(p.r * .8, -p.r * 3); g.quadraticCurveTo(p.r * 2, -p.r * 2.6, p.r * 1.9, -p.r * 1.5); g.stroke(); g.restore(); break;
      case 'pop': { const s = u < .15 ? lerp(.4, 1.15, u / .15) : 1; g.save(); g.translate(p.x, p.y); g.scale(s, s); g.globalAlpha = u > .65 ? (1 - u) / .35 : 1; g.font = `800 ${p.big ? 30 : 21}px Fraunces, Georgia, serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(11,22,51,.85)'; g.strokeText(p.txt, 0, 0); g.fillStyle = p.col; g.fillText(p.txt, 0, 0); g.restore(); break; }
      case 'medal': { const s = (u < .2 ? smooth(u / .2) * 1.15 : 1 + sin(p.t * 9) * .05), a = u > .7 ? (1 - u) / .3 : 1; g.save(); g.globalAlpha = a; glow(g, p.x, p.y, p.r * 3, '#f6c453', .7 * a); g.translate(p.x, p.y); g.scale(s, s); circ(g, 0, 0, p.r); g.fillStyle = vgrad(g, -p.r, p.r, '#1e3a8a', '#0b1633'); g.fill(); g.strokeStyle = '#f6c453'; g.lineWidth = 3.4; g.stroke(); circ(g, 0, 0, p.r - 5); g.strokeStyle = 'rgba(255,240,190,.5)'; g.lineWidth = 1.2; g.stroke(); drawLogo(g, 0, 1, p.r * .54); g.restore(); break; }
    }
  }
}

/* ---------- Fogos de artifício ----------
   Subida com rastro, explosão em camadas, estrelas com arrasto e gravidade,
   fagulhas que caem e som que chega atrasado, com eco. */
const FW = [];
const FWP = { crisantemo: { n: 60, life: 2.3, k: 2.7, g: 34, tr: .34 }, salgueiro: { n: 46, life: 3.6, k: 1.7, g: 62, tr: .8 }, aneis: { n: 44, life: 1.9, k: 3, g: 28, tr: .24 }, peonia: { n: 50, life: 1.8, k: 3.1, g: 40, tr: .22 }, palmeira: { n: 16, life: 2.7, k: 2, g: 58, tr: .62 }, leque: { n: 34, life: 2, k: 2.6, g: 44, tr: .36 } };
const FWN = { peony: 'peonia', willow: 'salgueiro', ring: 'aneis', fan: 'leque', double: 'crisantemo' };
function firework(x, y, sc = 1, o = {}) {
  const type = FWP[FWN[o.type] || o.type] ? FWN[o.type] || o.type : pick(['crisantemo', 'crisantemo', 'salgueiro', 'aneis', 'peonia', 'palmeira']), T0 = FWP[type], n = round(min(o.n || 99, T0.n) * (sc > .7 ? 1 : .66)), c = o.col || pick(FW_COLS), c2 = pick(FW_COLS), pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU * (type === 'crisantemo' ? 7.236 : 1) + rand(.1); let v; if (type === 'aneis') { const q = i % 2; pts.push([cos(a) * (q ? 1 : .6), sin(a) * (q ? 1 : .6) * (q ? .42 : 1), q]); continue; } if (type === 'leque') { const b = -PI / 2 + (i / n - .5) * 2; pts.push([cos(b) * rand(.7, 1), sin(b) * rand(.7, 1), i % 2]); continue; } v = type === 'crisantemo' ? (i % 3 ? sqrt(rand(.72, 1)) : rand(.38, .55)) : type === 'salgueiro' ? sqrt(rand(.12, 1)) * .96 : rand(.82, 1); pts.push([cos(a) * v, sin(a) * v, type === 'crisantemo' ? (i % 3 ? 0 : 1) : i % 4 ? 0 : 1]); }
  FW.push({ x, y, sc, type, c, c2, pts, T: T0, t: -(o.rise ?? .9), rise: o.rise ?? .9, y0: o.y0 ?? y + 380 * sc, x0: x + rand(-26, 26) * sc, life: T0.life, snd: o.snd || 0, late: 0 });
}
function updFW(dt) { for (let i = FW.length - 1; i >= 0; i--) { const f = FW[i], was = f.t; f.t += dt; if (was < 0 && f.t >= 0 && f.snd) { const d = .22 + (1.3 - min(1.3, f.sc)) * .55; f.late = d; } if (f.late && was < f.late && f.t >= f.late) { SF.boom(f.snd); SF.echo(f.snd, f.type === 'salgueiro' || f.type === 'crisantemo'); f.late = 0; } if (f.t > f.life) FW.splice(i, 1); } }
function fwPos(f, p, t) { const e = (1 - exp(-t * f.T.k)) * 168 * f.sc, q = f.T.g * f.sc * t * t * (1 - exp(-t * 1.1)); return [f.x + p[0] * e, f.y + p[1] * e + q]; }
function drawFW(g) {
  if (!FW.length) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const f of FW) {
    if (f.t < 0) { const u = clamp(1 + f.t / f.rise), at = q => { const e = 1 - pow(1 - q, 2.2); return [lerp(f.x0, f.x, e) + sin(q * 26) * 1.6 * f.sc, lerp(f.y0, f.y, e)]; }, h = at(u); if (u <= 0) continue; for (let k = 0; k < 6; k++) { const a = at(max(0, u - k * .035)), b = at(max(0, u - (k + 1) * .035)); g.strokeStyle = rgba(k < 2 ? '#fff3cf' : f.c, .7 * (1 - k / 6)); g.lineWidth = (3.2 - k * .4) * f.sc; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } glow(g, h[0], h[1], 15 * f.sc + 3, '#ffe9b0', .9); for (let k = 0; k < 4; k++) { const b = at(max(0, u - k * .05 - .03)); glow(g, b[0] + sin(k * 9 + f.t * 40) * 4 * f.sc, b[1] + k * 5, 4 * f.sc, '#ffc46a', .6); } continue; }
    const t = f.t, u = t / f.life, a = (u < .5 ? 1 : pow((1 - u) / .5, 1.4)), R = 168 * f.sc; if (t < .22) glow(g, f.x, f.y, R * 1.5, '#fff6dc', (1 - t / .22) * .85); glow(g, f.x, f.y, R * 1.7, f.c, (1 - u) * (1 - u) * .32);
    const seg = 4, tr = f.T.tr * (1 - u * .3); for (const col of [0, 1]) { const C = col ? f.c2 : f.c; for (let s = 0; s < seg; s++) { const ta = max(0, t - tr * s / seg), tb = max(0, t - tr * (s + 1) / seg); if (ta <= 0) break; g.strokeStyle = rgba(s ? C : mix(C, '#ffffff', .55), a * (1 - s / seg) * (s ? .62 : .95)); g.lineWidth = max(.5, (s ? 2.7 - s * .45 : 1.7) * f.sc * (1 - u * .35)); g.beginPath(); for (const p of f.pts) if (p[2] === col) { const A = fwPos(f, p, ta), B = fwPos(f, p, tb); g.moveTo(B[0], B[1]); g.lineTo(A[0], A[1]); } g.stroke(); } }
    g.fillStyle = rgba('#fffdf2', a); g.beginPath(); for (const p of f.pts) { const A = fwPos(f, p, t), r = 1.7 * f.sc * (1 - u * .45); g.moveTo(A[0] + r, A[1]); g.arc(A[0], A[1], r, 0, TAU); } g.fill();
    if (u > .34) for (let i = 0; i < f.pts.length; i += 2) { const p = f.pts[i], w = sin(t * 27 + i * 3.7), A = fwPos(f, p, t); if (w > .35) glow(g, A[0], A[1], 8 * f.sc * w, i % 4 ? '#fff0c2' : f.c, a); const d = (t - f.life * .34) * (.7 + (i % 5) * .12); if (i % 4 === 0) { const y = A[1] + 46 * d * d * f.sc + 10 * d; g.fillStyle = rgba('#ffd68a', a * .8 * abs(sin(t * 19 + i))); circ(g, A[0] + sin(i + t * 3) * 5 * d, y, 1.2 * f.sc); g.fill(); } }
  }
  g.restore();
}

/* ---------- Falas ---------- */
const LINES = { // cada um fala de si na primeira pessoa
  G: {
    start: ['Eu tô pronta! E você aí, vai me ajudar a chegar naquela ponte hoje?', 'Vem comigo! Tenho um encontro marcado na ponte do lago.'],
    scene: ['Nossa, que lugar lindo... eu senti que esse final de ano ia ser diferente.', 'Respira fundo e olha esse céu! Vou lembrar disso o ano inteiro.'],
    combo: ['Uau! Viu esse salto? Até eu me surpreendi com você!', 'Continua assim que eu já tô ouvindo a plateia!'],
    robot: ['Ih... olha aquele robô de chapéu achando que manda na minha festa!'], drone: ['Drone intrometido! Só dou entrevista depois da meia-noite.'], lantern: ['Que lanterninha agitada! Espera ela descer e vem comigo.'], cannon: ['Cuidado com a serpentina! Esse canhão nem ensaiou pra festa.'], clock: ['Calma, reloginho! Eu ainda tenho uns minutinhos.'], star: ['Aquela estrela tá elétrica... pula no tempo certo, tá?'],
    low: ['Ei, calma aí... eu ainda não posso desistir agora!'], special: ['Ai, tira uma foto desse momento pra gente guardar!'], boss: ['Esse relógio gigante quer parar a virada? Não com nós dois aqui!'], bossend: ['O tempo é nosso agora! Vem, falta pouquinho.'],
    final: ['Tá chegando... meu coração já disparou. Eu sei que tem alguém me esperando na ponte.'], idle: ['Oi? Ainda tá aí? Eu tô te esperando...'], back: ['Voltamos! Eu sabia que você não ia deixar por isso mesmo.'], super: ['Explosão da Virada! Essa é pra vocês!'], febre: ['Tô pegando fogo! Não para agora!']
  },
  L: {
    start: ['Ei, você mesmo! Já ajustei a câmera... só não me deixa cair, combinado?', 'Luz, câmera... corre! Vou precisar de você até a ponte.'],
    scene: ['Mudou tudo! Juro que ouvi fogos vindo ali de cima...', 'Esse enquadramento tá perfeito. Vou querer mil fotos daqui!'],
    combo: ['Quem joga assim merece um like! Eu tô voando!', 'Tá gravando? Diz que tá gravando! Eu não acredito nesse combo!'],
    robot: ['Robô de chapeuzinho? Vou dar um flash nessa lataria!'], drone: ['Drone paparazzi de novo? Relaxa que eu mostro quem tira a melhor foto!'], lantern: ['Lanterna pulando sozinha... isso eu não botei no roteiro.'], cannon: ['Canhão desregulado lá em cima! Sai da mira comigo.'], clock: ['Reloginho apressado vindo aí! Pula comigo!'], star: ['Essa estrela-fogo dá uma foto linda... mas de longe, né?'],
    low: ['Segura firme! Só mais um cuidado que eu recupero o fôlego!'], special: ['Essa vai direto pro vídeo especial de final de ano!'], boss: ['O relógio gigante! Eu sempre quis filmar um chefão assim!'], bossend: ['Corta! Valeu! Essa cena ficou épica. Bora pra ponte.'],
    final: ['Só mais uns passos... você sente também? A ponte do lago tá logo ali.'], idle: ['Psiu! Eu tô em posição. É só você dar o play.'], back: ['Tomada dois! Tô pronto de novo.'], super: ['Sorri que lá vem flash! Explosão da Virada!'], febre: ['Modo turbo! Segura que eu tô impossível!']
  }
};
const nick = () => save.user;
LINES.eu = { start: ['É agora! Faltam poucos passos para ver o abraço na ponte.'], combo: ['Isso! Que sequência linda!'], robot: ['Olha o robô de chapeuzinho!'], drone: ['Drone paparazzi! Cuidado com o flash.'], lantern: ['Lanterna pulando! Espera ela descer.'], cannon: ['Serpentina vindo de cima!'], clock: ['Reloginho apressado! Pula!'], star: ['Uma estrela-fogo... linda, mas quente.'], low: ['Só mais um cuidado. Dá para chegar!'], special: ['Esse momento vai ficar guardado.'], idle: ['Vamos? A ponte está logo ali.'], back: ['De novo! Agora vai.'], scene: ['Feliz 2027!'], final: ['Já dá para ver as luzes da ponte!'], boss: ['Um relógio gigante!'], bossend: ['O tempo é nosso!'], super: ['Explosão da Virada!'], febre: ['Que sequência!'] };
let talk = null, talkCd = 0, seen = {};
function say(key, prio = 0) { if (G.state !== 'play' || G.fin) return; if (!prio && (talk || talkCd > 0)) return; if (talk && talk.prio > prio) return; const L = LINES[HW()][key], i = seen['_' + key] || 0; seen['_' + key] = i + 1; talk = { txt: L[i % L.length], n: 0, t: 0, prio, hold: 2.6 }; talkCd = 11; }
function updTalk(dt) { talkCd -= dt; if (!talk) return; talk.t += dt; const n = floor(talk.t * 34); if (n > talk.n && talk.n < talk.txt.length) { talk.n = min(n, talk.txt.length); if (talk.n % 3 === 0 && talk.txt[talk.n - 1] !== ' ') SF.voice(HW()); } if (talk.n >= talk.txt.length) { talk.hold -= dt; if (talk.hold <= 0) talk = null; } }
let _wrapK = '', _wrapV = [];
function wrapText(g, txt, w) { const key = txt + w; if (key === _wrapK) return _wrapV; const out = []; let l = ''; for (const q of txt.split(' ')) { const n = l ? l + ' ' + q : q; if (g.measureText(n).width > w && l) { out.push(l); l = q; } else l = n; } out.push(l); _wrapK = key; return _wrapV = out; }
function drawTalk(g) {
  if (!talk) return; const u = min(1, talk.t * 5), k = canvas.width / V.cw, small = V.cw < 700 || V.ch < 500; g.save(); g.setTransform(k, 0, 0, k, 0, 0);
  const fs = small ? 13.5 : 16, lh = fs * 1.36; g.font = `600 ${fs}px "Plus Jakarta Sans", system-ui, sans-serif`; const W = min(small ? 250 : 330, V.cw - 40), L = wrapText(g, talk.txt, W - 32), h = L.length * lh + 24;
  let w = 0; for (const l of L) w = max(w, g.measureText(l).width); w += 32; const px = (P.x - G.cx) * V.s, py = (V.gy + P.y - G.cy - 178) * V.s; const x = clamp(px - w * .34, 12, V.cw - w - 12), y = clamp(py - h - 14, small ? 66 : 92, V.ch - h - 60);
  g.globalAlpha = smooth(u) * (talk.hold < .3 ? max(0, talk.hold / .3) : 1); g.translate(0, (1 - smooth(u)) * 10); const tx = clamp(px, x + 26, x + w - 26);
  const shape = o => { g.beginPath(); g.moveTo(x + 16, y - o); g.quadraticCurveTo(x + w / 2, y - 3 - o, x + w - 16, y + 1 - o); g.quadraticCurveTo(x + w + 1 + o, y, x + w + o, y + 16); g.lineTo(x + w - 1 + o, y + h - 16); g.quadraticCurveTo(x + w + o, y + h + 1, x + w - 17, y + h + o); g.lineTo(tx + 11, y + h + 1 + o); g.quadraticCurveTo(tx + 4, y + h + 9, tx - 2, y + h + 15 + o); g.quadraticCurveTo(tx - 2, y + h + 8, tx - 9, y + h + o); g.lineTo(x + 16, y + h + o); g.quadraticCurveTo(x - o, y + h, x - o, y + h - 15); g.lineTo(x + 1 - o, y + 16); g.quadraticCurveTo(x - o, y, x + 16, y - o); g.closePath(); };
  shape(3); g.fillStyle = 'rgba(8,14,40,.35)'; g.fill(); shape(0); g.fillStyle = 'rgba(255,250,236,.97)'; g.fill(); g.strokeStyle = '#e3ad45'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#1b2550'; g.textAlign = 'left'; let c = talk.n; L.forEach((l, i) => { if (c > 0) g.fillText(l.slice(0, c), x + 16, y + 12 + fs + i * lh); c -= l.length + 1; }); g.restore();
}

/* ---------- Geração contínua ---------- */
const nid = () => G.eid = (G.eid || 0) + 1, gone = id => G.gone && G.gone.has(id);
const addItem = o => { o.id = nid(); if (!gone(o.id)) G.items.push(o); }, addPick = o => { o.id = nid(); if (!gone(o.id)) G.pick.push(o); };
const addPlat = (x, y, w, o = {}) => { w = round(w / 20) * 20; const p = { x, y, w, y0: y, ...o }; G.plats.push(p); return p; };
const coin = (x, y, o) => { const c = { k: 'coin', x, y, ph: rand(TAU), ...o }; if (c.loose) G.pick.push(c); else addPick(c); };
function coinArc(x, y, w, h, n) { for (let i = 0; i < n; i++) { const t = i / (n - 1); coin(x + w * t, y - sin(t * PI) * h); } }
function coinLine(x, y, n, d = 40) { for (let i = 0; i < n; i++) coin(x + i * d, y); }
function enemy(k, x, y = 0, o = {}) { const e = { k, x, y, x0: x, y0: y, t: rand(9), hp: k === 'cannon' ? 2 : 1, dir: -1, vx: 0, vy: 0, st: 0, flash: 0, r: { robot: 30, drone: 27, lantern: 26, cannon: 32, clock: 26, star: 24 }[k], ...o }; if (!e.boss) e.id = nid(); if (e.boss || !gone(e.id)) G.ens.push(e); return e; }
const ROSTER = [['robot', 'robot', 'drone'], ['robot', 'drone', 'lantern', 'lantern'], ['drone', 'lantern', 'cannon', 'star', 'robot'], ['cannon', 'star', 'robot', 'lantern', 'clock'], ['clock', 'star', 'drone', 'cannon', 'clock', 'robot']];
function foe(x, only) { const s = genScene(), k = only || pick(ROSTER[s]); if (k === 'drone') return enemy(k, x, -rand(190, 240)); if (k === 'cannon') return enemy(k, x, -rand(330, 370)); if (k === 'star') return enemy(k, x, -120); return enemy(k, x, 0); }
const LEN = 11000; // comprimento da fase única do Especial
const genScene = () => COOP ? G.genS : G.mode === 'especial' ? min(4, 1 + floor(G.genX / LEN * 4)) : sceneFor(G.score);
const sceneFor = sc => { let s = 0; for (let i = 0; i < 5; i++) if (sc >= SCN[i].at) s = i; return s; };
function gap(w) { G.gaps.push({ a: G.genX, b: G.genX + w }); G.genX += w; }
const CH = {
  walk() { const x = G.genX; coinLine(x + 90, -46, 5); foe(x + 420); G.genX += 560; },
  duo() { const x = G.genX; foe(x + 220); foe(x + 430); addPlat(x + 230, -140, 180); coinArc(x + 230, -186, 180, 34, 5); G.genX += 620; },
  hop() { const w = rand(130, 180); coinArc(G.genX - 40, -90, w + 80, 90, 6); gap(w); if (chance(.6)) foe(G.genX + 230); G.genX += 340; },
  stairs() { const x = G.genX; addPlat(x + 80, -110, 150); addPlat(x + 280, -215, 150); addPlat(x + 480, -320, 180); coinLine(x + 110, -152, 3); coinLine(x + 310, -257, 3); coinLine(x + 510, -366, 4); if (chance(.5)) addPick({ k: 'totem', x: x + 570, y: -440, ph: 0 }); foe(x + 420); G.genX += 740; },
  bridge() { const w = 460, x = G.genX; addPlat(x + 40, -90, 140); addPlat(x + 250, -150, 140, { mv: 1, ph: rand(TAU) }); coinArc(x + 60, -150, 330, 80, 8); gap(w); G.genX += 260; },
  mover() { const x = G.genX; addPlat(x + 60, -130, 160, { mv: 1, ph: 0 }); addPlat(x + 330, -200, 160, { mv: 2, ph: 1.6 }); coinLine(x + 340, -250, 4); foe(x + 260, 'robot'); foe(x + 520); G.genX += 680; },
  rope() { const x = G.genX; addItem({ k: 'rope', x: x + 60, y: -96, w: 330, dip: 0, dipx: 0, vd: 0 }); coinArc(x + 90, -300, 270, 120, 9); addPick({ k: 'totem', x: x + 225, y: -500, ph: 0 }); G.genX += 560; },
  bell() { const x = G.genX; addPlat(x + 60, -120, 140); addItem({ k: 'bell', x: x + 320, y: -300, sw: 0, used: 0 }); coinArc(x + 210, -200, 220, 40, 6); foe(x + 460); G.genX += 600; },
  panel() { const x = G.genX; addItem({ k: 'panel', x: x + 180, y: 0, used: 0 }); foe(x + 440); foe(x + 640); foe(x + 540, 'drone'); G.genX += 800; },
  frame() { const x = G.genX; addItem({ k: 'frame', x: x + 300, y: 0, used: 0 }); coinArc(x + 180, -70, 240, 110, 7); G.genX += 560; },
  tower() { const x = G.genX; addPlat(x + 40, -120, 140); addPlat(x + 230, -230, 140); addPlat(x + 40, -345, 140); addPick({ k: chance(.5) ? 'heart' : 'totem', x: x + 110, y: -410, ph: 0 }); coinLine(x + 260, -276, 3); foe(x + 420); G.genX += 600; }
};
function spawnChunk() { if (!COOP) return chunk(); RND = G.rng; try { chunk(); } finally { RND = Math.random; } }
function chunk() {
  let c; const n = G.nChunk = (G.nChunk || 0) + 1;
  if (n === 1) c = 'walk'; else if (n === 2) c = 'stairs'; else { const pool = ['walk', 'duo', 'duo', 'hop', 'hop', 'stairs', 'bridge', 'mover', 'rope', 'bell', 'panel', 'frame', 'tower']; do c = pick(pool); while (c === G.last || (!COOP && G.boss && ['bridge', 'hop', 'panel', 'frame', 'tower', 'stairs'].includes(c)) || (['panel', 'frame', 'rope'].includes(c) && n - (G['n_' + c] || -9) < 6)); G['n_' + c] = n; }
  G.last = c; CH[c](); if (COOP ? n % 5 === 0 : P.hp <= 2 && n % 4 === 0) addPick({ k: 'heart', x: G.genX - 60, y: -110, ph: 0 }); if (n % 9 === 0) addPick({ k: 'gift', x: G.genX - 130, y: -150, ph: 0 });
}
function clearAhead(x, r) { const out = o => abs(o.x + (o.w || 0) / 2 - x) > r + (o.w || 0) / 2; G.plats = G.plats.filter(out); G.items = G.items.filter(out); G.ens = G.ens.filter(out); G.pick = G.pick.filter(out); G.gaps = G.gaps.filter(q => q.b < x - r || q.a > x + r); }
const inGap = x => { for (const q of G.gaps) if (x > q.a && x < q.b) return q; return null; };
