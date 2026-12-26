/* ============================================================
   ÁUDIO — trilha generativa + efeitos (Web Audio API)
   ============================================================ */
const AU = { ctx: null, on: false, next: 0, step: 0, level: 0, mood: 'menu' };
function audioInit() {
  if (AU.ctx) { baseInit(); if (AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try {
    const a = AU.ctx = new AC(), comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5;
    AU.master = a.createGain(); AU.master.gain.value = settings.mute ? 0 : .85; AU.master.connect(comp); comp.connect(a.destination);
    AU.mus = a.createGain(); AU.mus.gain.value = .5; AU.mus.connect(AU.master); AU.sfx = a.createGain(); AU.sfx.gain.value = .62; AU.sfx.connect(AU.master);
    const len = a.sampleRate * 2.2, ir = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * pow(1 - i / len, 2.8); }
    AU.rev = a.createConvolver(); AU.rev.buffer = ir; const rg2 = a.createGain(); rg2.gain.value = .34; AU.rev.connect(rg2); rg2.connect(AU.master);
    const nb = AU.noise = a.createBuffer(1, a.sampleRate, a.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    AU.next = a.currentTime + .1; setInterval(musicTick, 60); if (a.state === 'suspended') a.resume().catch(() => {});
  } catch (e) { AU.ctx = null; }
}
const N = m => 440 * pow(2, (m - 69) / 12);
function tone(f, t, d, v, o = {}) {
  const a = AU.ctx; if (!a) return; const s = a.createOscillator(), g = a.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(max(20, o.to), t + (o.slide || d));
  const at = o.at || .006; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + max(d, at + .02));
  let last = g; if (o.lp) { const f2 = a.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; g.connect(f2); last = f2; } s.connect(g); last.connect(o.bus || AU.sfx); if (o.rev) { const r = a.createGain(); r.gain.value = o.rev; last.connect(r); r.connect(AU.rev); } s.start(t); s.stop(t + d + .06);
}
function hiss(t, d, v, f, o = {}) { const a = AU.ctx; if (!a) return; const s = a.createBufferSource(), g = a.createGain(), b = a.createBiquadFilter(); s.buffer = AU.noise; s.loop = true; b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); b.Q.value = o.q || .8; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.at || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(o.bus || AU.sfx); if (o.rev) { const r = a.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(AU.rev); } s.start(t, Math.random() * .6); s.stop(t + d + .05); }
function ep(m, t, d, v) { const f = N(m); tone(f, t, d, v, { bus: AU.mus, rev: .35, at: .008 }); tone(f * 2, t, d * .5, v * .28, { bus: AU.mus }); tone(f * 7, t, .12, v * .07, { bus: AU.mus }); }
function pad(ms, t, d, v) { for (const m of ms) for (const k of [-4, 4]) tone(N(m) * pow(2, k / 1200), t, d, v, { type: 'triangle', lp: 900, at: d * .35, bus: AU.mus, rev: .5 }); }

// Harmonia original: Ré maior
const PROG = {
  menu: [[50, [62, 66, 69, 73]], [47, [59, 62, 66, 69]], [43, [59, 62, 66, 67]], [45, [57, 61, 64, 71]]],
  play: [[50, [62, 66, 69, 73]], [45, [61, 64, 69, 71]], [47, [59, 62, 66, 73]], [43, [59, 62, 67, 69]], [50, [62, 66, 69, 76]], [42, [61, 66, 69, 73]], [43, [59, 62, 67, 71]], [45, [57, 62, 64, 69]]],
  late: [[43, [59, 62, 66, 69]], [45, [61, 64, 69, 71]], [47, [59, 62, 66, 73]], [50, [62, 66, 69, 74]], [40, [59, 62, 67, 71]], [45, [57, 61, 64, 69]], [50, [62, 66, 69, 73]], [50, [60, 66, 69, 74]]],
  vila: [[50, [62, 66, 69, 74]], [43, [59, 62, 67, 71]], [47, [59, 62, 66, 71]], [45, [61, 64, 69, 73]]],
  sol: [[43, [59, 62, 67, 74]], [50, [62, 66, 69, 74]], [40, [59, 64, 67, 71]], [45, [61, 64, 69, 76]]],
  show: [[50, [62, 66, 69, 74]], [45, [61, 64, 69, 73]], [47, [62, 66, 71, 74]], [43, [59, 62, 67, 71]]],
  end: [[43, [59, 62, 66, 71]], [45, [61, 64, 69, 73]], [42, [61, 66, 69, 73]], [47, [62, 66, 71, 73]], [40, [59, 62, 67, 71]], [45, [61, 64, 67, 73]], [50, [62, 66, 69, 74]], [50, [62, 66, 69, 78]]]
};
const MEL = [[78, 0, 6], [76, 6, 2], [74, 8, 8], [73, 16, 6], [76, 22, 2], [81, 24, 8], [78, 32, 6], [76, 38, 2], [73, 40, 4], [69, 44, 4], [71, 48, 10], [74, 58, 6], [79, 64, 6], [78, 70, 2], [76, 72, 8], [76, 80, 4], [78, 84, 4], [81, 88, 8], [78, 96, 12], [74, 108, 4], [78, 112, 16]];
function musicTick() {
  const a = AU.ctx; if (!a || a.state !== 'running') return; if (AU.next < a.currentTime - .5) AU.next = a.currentTime + .05;
  while (AU.next < a.currentTime + .22) { const L = AU.level, m = AU.mood, bpm = m === 'end' ? 74 : m === 'menu' ? 80 : m === 'vila' ? 88 : m === 'sol' ? 84 : m === 'show' ? 104 : m === 'race' ? 128 : m === 'pipa' ? 130 : m === 'pet' ? 76 : m === 'imp' ? 90 : 92 + L * 5, d = 60 / bpm / 4; musicStep(AU.step, AU.next, d, L, m); AU.next += d; AU.step++; }
}
// Batida do céu: percussão e assobio, tudo criado aqui, só instrumental
const ASSOB = [[76, 0, 2], [79, 3, 2], [81, 6, 3], [79, 10, 2], [76, 12, 3], [74, 16, 2], [76, 19, 2], [72, 22, 4], [69, 28, 3], [72, 32, 2], [74, 35, 2], [76, 38, 3], [81, 42, 2], [84, 44, 4], [83, 48, 2], [81, 51, 2], [79, 54, 3], [76, 58, 5]], BAIXO = [45, 45, 41, 43];
function batePipa(s, t, d) {
  const B = AU.mus, i = s % 16, bar = floor(s / 16), r = BAIXO[floor(bar / 2) % 4], vir = bar % 8 === 7; if ([0, 4, 7, 10].includes(i) || (vir && i > 11)) tone(150, t, .2, .5, { to: 44, bus: B }); if ([3, 6, 11, 14].includes(i)) { tone(i === 14 ? 330 : 250, t, .11, .26, { to: 130, type: 'triangle', bus: B }); hiss(t, .04, .08, 1500, { bus: B }); } if (i === 4 || i === 12) { hiss(t, .12, .2, 1800, { q: .6, bus: B, rev: .15 }); hiss(t + .012, .09, .12, 2400, { q: .7, bus: B }); } hiss(t, i % 4 === 2 ? .07 : .025, i % 2 ? .035 : .06, 8600, { type: 'highpass', bus: B }); if ([0, 3, 6, 10, 13].includes(i)) tone(N(r + (i === 10 ? 12 : i === 13 ? 7 : 0) - 12), t, d * 2.4, .3, { type: 'triangle', lp: 480, bus: B }); if ([2, 5, 8, 11, 14].includes(i)) for (const q of [0, 3 + (r === 41 || r === 43 ? 1 : 0), 7]) tone(N(r + 12 + q), t, d * 1.2, .045, { type: 'square', lp: 1500, bus: B });
  if (bar % 8 > 1) { const q = s % 64, oit = bar % 16 > 7 ? 0 : -12; for (const [m, at, len] of ASSOB) if (at === q) { tone(N(m + oit), t, d * len * 1.1, .13, { type: 'triangle', at: .02, rev: .3, bus: B }); tone(N(m + oit) * 1.004, t, d * len, .05, { at: .03, bus: B }); } } }
function musicStep(s, t, d, L, m) {
  if (m === 'pipa') return batePipa(s, t, d);
  if (AU.song || m === 'quieto') return; // tocando um MP3 de verdade
  const pr = PROG[m === 'pet' ? 'menu' : PROG[m] ? m : m === 'race' || m === 'imp' ? 'late' : L >= 3 ? 'late' : 'play'], i = s % 16, ch = pr[floor(s / 16) % pr.length], n = ch[1], B = AU.mus;
  if (i === 0) { pad(n, t, d * 17, m === 'end' ? .034 : .026); tone(N(ch[0] - 12), t, d * 12, .13, { bus: B, at: .02, lp: 500, type: 'triangle' }); }
  if (m === 'show') { if (i % 4 === 0) tone(135, t, .2, .28, { to: 46, bus: B }); if (i === 4 || i === 12) hiss(t, .14, .12, 1900, { q: .6, bus: B, rev: .25 }); if (i % 2 === 0) hiss(t, .03, .03, 9000, { type: 'highpass', bus: B }); if ([0, 3, 6, 10, 14].includes(i)) tone(N(ch[0]), t, d * 3, .13, { type: 'triangle', lp: 700, bus: B }); if ([0, 3, 6, 8, 11, 14].includes(i)) ep(n[(i * 3) % 4], t, d * 5, .07); const q = floor(s / 2) % 64, v = VOX[q]; if (i % 2 === 0 && v) { tone(N(v), t, d * 5, .1, { bus: B, at: .03, rev: .5, type: 'triangle' }); tone(N(v) * 1.004, t, d * 5, .05, { bus: B, at: .04, rev: .5 }); } return; }
  if (m === 'vila') { if ([0, 3, 6, 10, 13].includes(i)) ep(n[(i + floor(s / 16)) % 4], t, d * 5, .06); if (i === 0) tone(110, t, .22, .12, { to: 50, bus: B }); if (i % 4 === 2) hiss(t, .035, .02, 8800, { type: 'highpass', bus: B }); if (i === 8 && floor(s / 16) % 2) ep(n[2] + 12, t, d * 7, .035); return; }
  if (m === 'sol') { if (i % 2 === 0) ep(n[[0, 2, 1, 3, 2, 1, 3, 2][i / 2]], t, d * 6, .055); if (i === 0 || i === 10) tone(N(n[3] + 12), t, d * 8, .04, { bus: B, rev: .8, at: .08 }); return; }
  if (m === 'imp') { if (i === 0 || i === 7) tone(N(ch[0]), t, d * 4, .13, { type: 'triangle', lp: 420, bus: B }); if (i % 8 === 4) hiss(t, .05, .03, 5200, { bus: B }); if (i === 3 || i === 11) ep(n[(s >> 4) % 4], t, d * 4, .045); return; }
  if (m === 'race') L = 4;
  if (m === 'menu' || m === 'pet') { if ([0, 3, 6, 10, 12].includes(i)) ep(n[(i / 3 | 0) % 4], t, d * 7, .085); if (i === 8 && chance(.5)) ep(n[3] + 12, t, d * 8, .04); return; }
  if (m === 'end') { if (i % 2 === 0) ep(n[[0, 1, 2, 3, 2, 1, 2, 3][i / 2]] - (i % 4 ? 0 : 12), t, d * 5, .05); const q = s % 128; for (const [note, at, len] of MEL) if (at === q) { ep(note, t, d * len * 1.4, .13); if (s >= 128) tone(N(note + 12), t, d * len * 1.2, .035, { bus: B, rev: .6, at: .05 }); } return; }
  const pat = L < 1 ? [0, 6, 10] : L < 3 ? [0, 3, 6, 8, 11, 14] : [0, 2, 3, 6, 8, 10, 11, 14]; if (pat.includes(i)) ep(n[(i * 3 + floor(s / 16)) % 4], t, d * 5, .07);
  if (L >= 1) { if (i === 0 || i === 8) { tone(130, t, .2, .24, { to: 46, bus: B }); } if (i % 4 === 2) hiss(t, .05, .045, 8200, { type: 'highpass', bus: B }); if ([0, 6, 11].includes(i)) tone(N(ch[0]), t, d * 3, .11, { type: 'triangle', lp: 620, bus: B }); }
  if (L >= 2) { if (i === 4 || i === 12) hiss(t, .13, .09, 1900, { q: .6, bus: B, rev: .2 }); if (i % 2) hiss(t, .025, .018, 9500, { type: 'highpass', bus: B }); }
  if (L >= 3) { const bar = floor(s / 16) % 4, mel = [[0, 3, 0], [6, 2, 0], [8, 3, 12], [12, 1, 12]]; for (const [k, no, oc] of mel) if (k === i && (bar !== 3 || k < 8)) tone(N(n[no] + 12 + (oc ? 0 : 0)), t, d * 5, .042, { bus: B, rev: .5, at: .01, type: 'triangle' }); }
  if (L >= 4 && i % 8 === 0) tone(N(n[3] + 12), t, d * 8, .03, { bus: B, rev: .8, at: .2 });
}
// melodia do show (original), 64 colcheias
const VOX = [74, 0, 74, 76, 78, 0, 76, 74, 73, 0, 73, 74, 76, 0, 69, 0, 71, 0, 71, 73, 74, 0, 78, 76, 74, 0, 71, 0, 67, 0, 69, 0, 78, 0, 78, 79, 81, 0, 79, 78, 76, 0, 76, 78, 76, 73, 69, 0, 71, 73, 74, 0, 78, 0, 81, 0, 79, 0, 78, 76, 74, 0, 0, 0];
const SF = {
  engine(v, b) { const t = SF.t(), f = 52 + v * 92; tone(f, t, .13, .035 + b * .03, { type: 'sawtooth', lp: 380 + v * 500 + b * 500, at: .03 }); },
  meow() { const t = SF.t(); tone(620, t, .32, .12, { to: 420, type: 'triangle', at: .05, rev: .1 }); tone(940, t, .28, .04, { to: 640, at: .05 }); },
  bark() { const t = SF.t(); for (const k of [0, .17]) { tone(330, t + k, .11, .18, { to: 170, type: 'triangle' }); hiss(t + k, .07, .06, 900); } },
  chirp() { const t = SF.t(); for (const k of [0, .1, .2]) tone(2100, t + k, .07, .06, { to: 2900 }); },
  purr() { const t = SF.t(); for (let i = 0; i < 7; i++) tone(74, t + i * .055, .05, .1, { type: 'triangle' }); },
  t: () => AU.ctx ? AU.ctx.currentTime : 0,
  step() { hiss(SF.t(), .05, .05, rand(700, 1100), { q: 1.4 }); },
  jump() { const t = SF.t(); tone(260, t, .2, .15, { to: 620, slide: .14, type: 'triangle' }); hiss(t, .16, .06, 900, { to: 2600 }); },
  jump2() { const t = SF.t(); tone(420, t, .24, .13, { to: 980, slide: .16, type: 'triangle' }); hiss(t, .26, .09, 1500, { to: 4200 }); },
  land(v) { const t = SF.t(); tone(120, t, .13, .2 * v, { to: 55 }); hiss(t, .1, .08 * v, 500); },
  coin() { const t = SF.t(), b = AU.cn = (SF.t() - (AU.ct || 0) < .5 ? min((AU.cn || 0) + 1, 9) : 0); AU.ct = t; const m = [86, 88, 90, 93, 95, 98, 100, 102, 105, 107][b]; tone(N(m), t, .34, .1, { rev: .4 }); tone(N(m + 7), t + .05, .4, .07, { rev: .5 }); },
  wave() { const t = SF.t(); [69, 73, 76, 81].forEach((m, i) => tone(N(m), t + i * .03, .3, .09, { type: 'triangle', rev: .4 })); hiss(t, .32, .08, 700, { to: 4200, q: 2 }); },
  flash() { const t = SF.t(); hiss(t, .025, .3, 3200, { q: 2 }); hiss(t + .05, .02, .2, 2200, { q: 3 }); hiss(t + .02, .3, .13, 6000, { type: 'highpass', to: 2000 }); tone(1900, t + .02, .22, .05, { to: 300 }); },
  pop() { const t = SF.t(); tone(520, t, .12, .18, { to: 130, type: 'triangle' }); hiss(t, .2, .18, 1700, { rev: .3 }); [78, 81, 86].forEach((m, i) => tone(N(m), t + .03 + i * .04, .22, .06, { rev: .4 })); },
  hurt() { const t = SF.t(); tone(330, t, .3, .2, { to: 120, type: 'triangle' }); hiss(t, .15, .12, 600); },
  bell() { const t = SF.t(); [74, 78, 81, 86, 90].forEach((m, i) => { tone(N(m), t + i * .035, 1.5, .1, { rev: .8 }); tone(N(m) * 2.76, t + i * .035, .5, .025, { rev: .6 }); }); },
  boom(v = 1) { const t = SF.t(), l = rand(.8, 1.2); tone(95 * l, t, .5, .2 * v, { to: 34, rev: .6 }); hiss(t, .5, .13 * v, 850 * l, { to: 180, type: 'lowpass', rev: .7 }); if (chance(.5)) for (let i = 0; i < 7; i++) hiss(t + .22 + Math.random() * .5, .025, .05 * v, rand(3000, 7000), { q: 3, rev: .4 }); },
  echo(v = 1, crackle) { const t = SF.t(); if (!AU.ctx) return; hiss(t + .42, .7, .05 * v, 420, { to: 140, type: 'lowpass', rev: .9 }); hiss(t + .86, .8, .026 * v, 320, { to: 110, type: 'lowpass', rev: 1 }); if (crackle) for (let i = 0; i < 9; i++) hiss(t + .35 + Math.random() * .8, .02, .035 * v, 3500 + Math.random() * 4000, { q: 3, rev: .5 }); },
  whistle() { const t = SF.t(); tone(700, t, .5, .025, { to: 1700, rev: .5 }); },
  spring() { const t = SF.t(); tone(180, t, .3, .2, { to: 760, type: 'triangle' }); tone(362, t + .03, .28, .08, { to: 1300 }); },
  shutter() { const t = SF.t(); hiss(t, .03, .3, 2600, { q: 2 }); hiss(t + .1, .03, .25, 1800, { q: 2 }); [81, 85, 88, 93].forEach((m, i) => tone(N(m), t + .12 + i * .06, .8, .09, { rev: .7 })); },
  portal() { const t = SF.t(); [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => tone(N(m), t + i * .07, 1.6, .09, { type: 'triangle', rev: .8 })); hiss(t, 1.2, .1, 400, { to: 5000, rev: .5 }); },
  warn() { const t = SF.t(); tone(1250, t, .07, .07, { type: 'triangle' }); tone(1250, t + .11, .07, .07, { type: 'triangle' }); },
  ring() { const t = SF.t(); for (let i = 0; i < 7; i++) tone(i % 2 ? 1500 : 1800, t + i * .05, .05, .06, { type: 'triangle' }); },
  thump() { const t = SF.t(); tone(210, t, .2, .15, { to: 80, type: 'triangle' }); hiss(t, .2, .12, 1100); },
  ui() { const t = SF.t(); tone(N(81), t, .09, .07, { rev: .2 }); }, buy() { const t = SF.t(); [81, 86, 90, 93].forEach((m, i) => tone(N(m), t + i * .06, .5, .1, { rev: .5 })); }, no() { const t = SF.t(); tone(220, t, .16, .1, { type: 'triangle', to: 180 }); },
  item() { const t = SF.t(); [69, 76, 81, 88].forEach((m, i) => tone(N(m), t + i * .05, .5, .09, { type: 'triangle', rev: .5 })); },
  voice(who) { const t = SF.t(), b = 62 + round(((HERO[who] || HERO.L).voice - .85) * 21); tone(N(b + pick([0, 2, 4, 7, 9])), t, .075, .05, { type: 'triangle', lp: 2200, rev: .1 }); },
  over() { const t = SF.t(); [74, 71, 69, 66, 62].forEach((m, i) => tone(N(m), t + i * .16, .9, .1, { type: 'triangle', rev: .7 })); }
};
/* ---------- Música: Travessia de Avalorie no jogo, Janelas da Paz no show ---------- */
const BASE = { el: null, v: 0 };
const SONG = { el: null, url: '', an: null, buf: null, lines: [], low: 0, mid: 0, on: 0 };
function baseInit() { if (BASE.el || !CONFIG.MUSICA_BASE) return; const a = BASE.el = new Audio(CONFIG.MUSICA_BASE); a.loop = true; a.preload = 'auto'; a.volume = 0; a.muted = !!settings.mute; a.addEventListener('playing', () => { AU.song = true; }); a.addEventListener('error', () => { BASE.el = null; if (!SONG.on) AU.song = false; }); a.play().catch(() => {}); }
function musicMix(dt) { const a = BASE.el; if (!a) return; const to = SONG.on || AU.mood === 'pipa' || AU.mood === 'quieto' ? 0 : G.state === 'pause' || topScr() === 'pause' ? .2 : G.fin ? .62 : .46; BASE.v += (to - BASE.v) * (1 - exp(-dt * 1.6)); a.volume = clamp(BASE.v); if (SONG.on && BASE.v < .02 && !a.paused) a.pause(); if (!SONG.on && a.paused && AU.ctx && !document.hidden) a.play().catch(() => {}); }
// A letra vem de dentro do próprio MP3 (etiqueta ID3), nunca do código
function id3Lyrics(b) { try { const d = new DataView(b), u = new Uint8Array(b); if (u[0] !== 73 || u[1] !== 68) return []; const sy = p => (u[p] & 127) << 21 | (u[p + 1] & 127) << 14 | (u[p + 2] & 127) << 7 | u[p + 3] & 127, end = 10 + sy(6); let p = 10; while (p < end - 10 && u[p]) { const k = String.fromCharCode(u[p], u[p + 1], u[p + 2], u[p + 3]), n = u[3] === 4 ? sy(p + 4) : d.getUint32(p + 4); if (k === 'USLT') { const enc = u[p + 10], t = new TextDecoder(enc === 3 ? 'utf-8' : enc ? 'utf-16' : 'latin1').decode(u.subarray(p + 14, p + 10 + n)); return t.replace(/^[^\0]*\0+/, '').split('\n').map(l => l.replace(/[\u200b\ufeff]/g, '').trim()).filter(l => l && !/^[([]/.test(l)); } p += 10 + n; } } catch (e) { /* sem letra */ } return []; }
async function songLoad(src) { // endereço ou arquivo; guarda como blob para poder analisar o som
  try { const b = typeof src === 'string' ? await (async () => { const r = await fetch(src); if (!r.ok) throw 0; return r.blob(); })() : src; SONG.lines = id3Lyrics(await b.slice(0, 200000).arrayBuffer()); if (SONG.el) SONG.el.pause(); if (SONG.url.startsWith('blob:')) URL.revokeObjectURL(SONG.url); SONG.url = URL.createObjectURL(b); SONG.an = null; const abre = u => new Promise(ok => { const a = SONG.el = new Audio(u); a.preload = 'auto'; a.addEventListener('loadedmetadata', () => ok(1), { once: true }); a.addEventListener('error', () => ok(0), { once: true }); setTimeout(() => ok(1), 6000); }); if (!await abre(SONG.url) && !(typeof src === 'string' && await abre(src))) { SONG.el = null; return false; } const a = SONG.el; if (Number.isFinite(a.duration) && a.duration > 10) CLK.len = min(a.duration, 600); return true; } catch (e) { return false; }
}
function songPlay(at) { const a = SONG.el; SONG.on = 1; if (!a) { AU.song = false; return; } AU.song = true; a.muted = !!settings.mute; if (AU.ctx && !SONG.an) try { const s = AU.ctx.createMediaElementSource(a), n = AU.ctx.createAnalyser(); n.fftSize = 1024; n.smoothingTimeConstant = .5; s.connect(n); n.connect(AU.ctx.destination); SONG.an = n; SONG.buf = new Uint8Array(n.frequencyBinCount); } catch (e) { /* segue sem análise */ } try { a.currentTime = max(0, at); } catch (e) { /* ainda carregando */ } a.play().catch(() => {}); }
function songStop() { if (SONG.el) SONG.el.pause(); SONG.on = 0; AU.song = !!BASE.el; }
function songLevel(t) { // grave = batida, médio = voz
  if (SONG.an && SONG.el && !SONG.el.paused) { SONG.an.getByteFrequencyData(SONG.buf); const hz = AU.ctx.sampleRate / 1024, av = (a, b) => { let s = 0, n = 0; for (let i = floor(a / hz); i < b / hz; i++) { s += SONG.buf[i]; n++; } return s / n / 255; }; SONG.low = av(45, 160); const m = av(450, 2600); SONG.avg = lerp(SONG.avg || m, m, .012); SONG.mid = clamp((m - SONG.avg * .8) * 4.2); } else { SONG.low = .5 + .4 * sin(t * 10); SONG.mid = abs(sin(t * 6.3)) * abs(sin(t * 2.1)); } }
function setMute(m) { settings.mute = m ? 1 : 0; persistNow(); if (DESP.el) DESP.el.muted = !!m; if (AU.ctx) SONG.el && (SONG.el.muted = !!m), BASE.el && (BASE.el.muted = !!m), AU.master.gain.setTargetAtTime(m ? 0 : .85, AU.ctx.currentTime, .05); $$('[data-act=mute]').forEach(b => { b.classList.toggle('off', !!m); b.setAttribute('aria-label', m ? 'Ligar som' : 'Desligar som'); }); }
