/* ============================================================
   CLIMA: Tarde Dourada, Noite Estrelada e Chuva
   Segue o relógio, igual para todo mundo. O ADM pode forçar para testar.
   ============================================================ */
const CLIMAS = { auto: 'Automático', sol: 'Sol', noite: 'Noite', chuva: 'Chuva' };
const CL = { force: 'auto', w: { sol: 0, noite: 1, chuva: 0 }, rainT: 0, drops: [], splash: [], snd: null, rain: 0 };
const CICLO = [['noite', 420], ['sol', 330], ['noite', 300], ['chuva', 210], ['sol', 270], ['chuva', 150]], CTOT = CICLO.reduce((a, c) => a + c[1], 0);
function climaAlvo() {
  if (CL.force !== 'auto') return CL.force; const v = virada(); if (v.t > -3600e3 && v.t < 3 * 3600e3) return 'noite'; // a virada é sempre de céu aberto
  let t = (wall() / 1000) % CTOT; for (const [k, d] of CICLO) { if (t < d) return k; t -= d; } return 'noite';
}
function updClima(dt, on = 1) {
  const a = climaAlvo(), k = 1 - exp(-dt / (CL.force === 'auto' ? 6 : 1.6)); for (const q in CL.w) CL.w[q] += ((q === a ? 1 : 0) - CL.w[q]) * k; CL.rain = on ? smooth(clamp(CL.w.chuva * 1.5 - .35)) * (.62 + .38 * sin(G.t * .06)) : 0; VENTO = 8 + sin(G.t * .23) * 14 + CL.rain * 44; rainSound(CL.rain);
}
function rainSound(v) { const a = AU.ctx; if (!a || a.state !== 'running') return; if (!CL.snd) { if (v < .02) return; const s = a.createBufferSource(), f = a.createBiquadFilter(), f2 = a.createBiquadFilter(), g = a.createGain(); s.buffer = AU.noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 5200; f2.type = 'highpass'; f2.frequency.value = 480; g.gain.value = 0; s.connect(f); f.connect(f2); f2.connect(g); g.connect(AU.sfx); s.start(); CL.snd = g; } CL.snd.gain.setTargetAtTime(v * .085, a.currentTime, .6); }
/* gotas em três profundidades, em pixels de tela */
function drawRain(g, W, H, dt, floorY) {
  const v = CL.rain; if (v < .02) return; g.save(); g.lineCap = 'round'; for (let L = 0; L < 3; L++) { const n = floor([90, 60, 26][L] * v * clamp(W * H / 5e5, .5, 1.6)), sp = [620, 900, 1300][L], len = [9, 17, 30][L], sl = .1 + VENTO * .004; g.strokeStyle = `rgba(200,222,246,${[.2, .3, .3][L]})`; g.lineWidth = [.8, 1.2, 1.9][L]; g.beginPath(); for (let i = 0; i < n; i++) { const s1 = (i * 127.1 + L * 311.7) % 1000 / 1000, s2 = (i * 269.5 + L * 183.3) % 1000 / 1000, y = ((s2 * H + G.t * sp * (.85 + s1 * .3)) % (H + 60)) - 40, x = ((s1 * (W + 200) + i * 37 - y * sl) % (W + 200) + W + 200) % (W + 200) - 100; g.moveTo(x, y); g.lineTo(x - len * sl, y + len); } g.stroke(); }
  if (floorY) { if (CL.splash.length < 70 && chance(v)) for (let i = 0; i < 4; i++) CL.splash.push([rand(W), rand(floorY, H), 0]); g.lineWidth = 1; for (const s of CL.splash) { s[2] += dt * 3.4; const u = s[2]; g.strokeStyle = `rgba(215,232,250,${max(0, .5 * (1 - u))})`; const k = .5 + (s[1] - floorY) / (H - floorY); ell(g, s[0], s[1], 7 * u * k, 2.6 * u * k); g.stroke(); if (u < .5) { g.beginPath(); g.moveTo(s[0] - 3 * k, s[1] - 7 * u * k); g.lineTo(s[0] - 5 * k, s[1] - 10 * u * k); g.moveTo(s[0] + 3 * k, s[1] - 7 * u * k); g.lineTo(s[0] + 5 * k, s[1] - 10 * u * k); g.stroke(); } } CL.splash = CL.splash.filter(s => s[2] < 1); }
  g.fillStyle = `rgba(150,170,200,${v * .09})`; g.fillRect(0, 0, W, H); g.restore();
}
function drawSun(g, W, H, sx, sy) { // raios volumétricos e poeira dourada
  const v = CL.w.sol; if (v < .03) return; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = .25 + i * .3 + sin(G.t * .07 + i) * .06, w = .035 + (i % 3) * .022, L = W * 1.2, al = v * (.05 + .035 * sin(G.t * .4 + i * 2.1)); const q = g.createRadialGradient(sx, sy, 20, sx, sy, L); q.addColorStop(0, `rgba(255,226,160,${max(0, al * 1.25)})`); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + cos(a - w) * L, sy + sin(a - w) * L); g.lineTo(sx + cos(a + w) * L, sy + sin(a + w) * L); g.fill(); } g.restore(); glow(g, sx, sy, max(W, H) * .16, '#ffd98a', v * .3);
  for (let i = 0; i < 34; i++) { const s1 = (i * 127.1) % 1, s2 = (i * 74.7) % 1, x = ((s1 * W + G.t * (6 + (i % 5) * 3)) % (W + 30)) - 15, y = H * (.25 + .72 * ((s2 + sin(G.t * .13 + i) * .05 + 1) % 1)); glow(g, x, y, 3 + (i % 4) * 1.6, '#ffe6a8', v * (.35 + .35 * sin(G.t * 1.4 + i * 2))); }
}
