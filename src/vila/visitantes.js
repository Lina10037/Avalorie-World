/* ============================================================
   VISITANTES: personagens do jogo que passeiam pela vila
   Aparecem de vez em quando, um ou dois por sala. A agenda sai do
   relógio, então todos os aparelhos veem a mesma coisa, e ninguém
   está em duas salas: para mudar, a pessoa sai pelo portal e só
   depois chega na outra.
   ============================================================ */
const AG = { BL: 420e3 }; // blocos de 7 minutos em três trilhas desencontradas
function agenda(ms = wall()) { // quem está passeando agora: {q, r, de, ate, sem}
  const out = []; for (let k = 0; k < 3; k++) { const off = k * 150e3, b = floor((ms + off) / AG.BL), R = rng(b * 31 + k * 977 + 11), ini = b * AG.BL - off, x = R(), vem = x < (k ? .62 : .72); const q = ((b * 3 + k) % SIM.length + SIM.length) % SIM.length, a = ini + 8e3 + R() * 90e3, dur = 110e3 + R() * 170e3, muda = R() < .5, r1 = k === 2 ? 3 : 1 + floor(R() * 2), r2 = k === 2 ? 4 : 3 - r1, meio = a + dur * (.4 + R() * .2), vao = 9e3 + R() * 9e3, fim = min(a + dur + (muda ? vao : 0), ini + AG.BL - 4e3); if (!vem) continue;
    const S = muda ? [[r1, a, meio], [r2, meio + vao, fim]] : [[r1, a, fim]]; S.forEach(([r, de, ate], i) => { if (ms >= de && ms < ate) out.push({ q, u: SIM[q].u, r, de, ate, sem: b * 7 + k * 101 + i * 13 }); }); }
  return out;
}
const naSala = r => agenda().filter(a => a.r === r);
const PARADAS = [['trajes', [214, 646]], ['melhorias', [262, 626]], ['pet', [334, 612]], ['mural', [556, 580]], ['estatua', [676, 706]], ['efeitos', [340, 732]], ['palco', [880, 604]], ['palco', [930, 612]], ['consumiveis', [1050, 700]], ['pier', [1190, 566]], ['estrada', [744, 486]], ['castelo', [790, 306]], ['praca', [480, 660]], ['praca', [980, 660]], ['praca', [840, 712]]];
function criaVisita(a) {
  const s = SIM[a.q], R = rng(a.sem), id = '@' + a.u, b = { u: a.u, ag: a, R, x: POS.portal[0] + R() * 12 - 6, y: POS.portal[1] + 4, z: 0, vz: 0, face: 1, vx: 0, sp: 0, ph: 0, off: a.q * 2, wx: 0, wy: 0, wait: .6 + R() * 1.6, rota: [], S: { t: 0, hx: 0, hy: 0, skirt: 0, cam: 0 }, pose: POSE.idle(0), look: 'proprio', pet: a.q % 4 === 1 ? ['gato', 'cachorro', 'coelho'][a.q % 3] : '', alfa: 0, rit: .86 + R() * .24, oi: 0, sim: a.de };
  if (!HERO[id]) regChar(id, s.c, '#8c5ad8'); return b;
}
function passoVisita(b, dt, agora, rapido) { // mesmo passo em todos os aparelhos: 1/30 de segundo, sorteio com semente
  const R = b.R, falta = (b.ag.ate - agora) / 1000, s = esc(b.y, b.x); b.alfa = min(1, b.alfa + dt * 2.5); let ax = 0, ay = 0;
  if (falta < 48 && !b.indo && (b.conta = (b.conta || 0) - dt) <= 0) { b.conta = 1.5; const V = rotaAte(b.x, b.y, [POS.portal[0], POS.portal[1] - 4]); let m = 0, q = [b.x, b.y]; for (const p of V) { m += hypot(p[0] - q[0], (p[1] - q[1]) * 1.5) / (215 * esc(p[1], p[0])); q = p; } if (falta < m + 4) { b.indo = 1; b.rota = V; b.wait = 0; b.emo = 0; } }
  if (b.indo && !b.rota.length) { b.alfa = max(0, b.alfa - dt * 5); if (b.alfa <= 0) b.foi = 1; b.wait = 9; }
  if (b.wait > 0) { b.wait -= dt; if (b.wait <= 0 && !b.indo) { const p = PARADAS[floor(R() * PARADAS.length)], d = hypot(p[1][0] - b.x, p[1][1] - b.y); b.onde = p[0]; b.rota = d < 30 ? [] : rotaAte(b.x, b.y, [p[1][0] + R() * 16 - 8, p[1][1] + R() * 6 - 3]); if (!b.rota.length) b.wait = .5; b.pausa = R() < .22 ? 1 + R() * 2.5 : 0; } }
  else if (b.rota.length) { if (b.pausa > 0 && b.meio > .5 && b.rota.length > 2) { b.pausa -= dt; } else { b.meio = (b.meio || 0) + dt * .3; const [tx, ty] = b.rota[0], dx = tx - b.x, dy = ty - b.y, d = hypot(dx, dy * 1.4); if (d < (b.rota.length > 1 ? 6 : 5) || (b.preso = (b.preso || 0) + dt) > 5) { b.preso = 0; b.rota.shift(); if (!b.rota.length) { b.meio = 0; b.wait = b.indo ? 9 : 3 + R() * 11; b.acao = R(); } } else { const a = round(atan2(dy, dx) / (PI / 8)) * (PI / 8); ax = cos(a); ay = sin(a); } } } // anda em oito direções e um pouco torto, como no teclado
  const V0 = 300 * s * b.rit, k = 1 - exp(-dt * 8); b.wx = lerp(b.wx, ax * V0, k); b.wy = lerp(b.wy, ay * V0 * .66, k); if (abs(b.wx) + abs(b.wy) > 1.5) andar(b, b.wx * dt, b.wy * dt); if (b.rota.length > 2 && !b.air && R() < dt * .13) { b.air = 1; b.vz = 700; } if (b.air) { b.vz -= 2300 * dt; b.z += b.vz * dt; b.vy = -b.vz; if (b.z <= 0) { b.z = 0; b.air = 0; b.vy = 0; } }
  if (b.wait > 0 && b.acao !== undefined && !b.indo) { b.emo = b.onde === 'palco' && b.acao < .7 ? 1 : b.acao < .16 ? 2 : 0; } else if (!b.oi) b.emo = 0; if (!rapido) { if (b.oi > 0) { b.oi -= dt; b.emo = 2; if (b.oi <= 0) b.emo = 0; } corpo(b, abs(b.wx) > 3 ? b.wx : 0, abs(b.wy) > 3 ? b.wy : 0, dt); }
}
function visitas(dt) {
  const T = wall(), L = noShow() ? [] : naSala(Net.room); for (const a of L) { if (a.u === save.user || VL.bots.some(b => b.ag.sem === a.sem)) continue; const b = criaVisita(a); for (let i = 0; b.sim < T - 40 && i < 9000; i++) { b.sim += 1000 / 30; passoVisita(b, 1 / 30, b.sim, 1); } if (!b.foi) { VL.bots.push(b); hudDirty = true; } }
  for (const b of VL.bots) { if (!L.some(a => a.sem === b.ag.sem) && !b.indo) b.foi = b.foi || (b.ag.ate < T - 6000 || b.ag.r !== Net.room || noShow()); b.sim = max(b.sim, T - 400); while (b.sim < T) { b.sim += 1000 / 30; passoVisita(b, 1 / 30, b.sim); } if (P.waveT > 0 && !b.oi && b.wait > 0 && hypot(P.x - b.x, P.y - b.y) < 90) { b.oi = 1.6; b.face = P.x < b.x ? -1 : 1; } } const n = VL.bots.length; VL.bots = VL.bots.filter(b => !b.foi); if (n !== VL.bots.length) hudDirty = true;
}
