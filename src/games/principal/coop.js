/* ============================================================
   DUPLA (P2) — só no Jogo Principal, em aparelhos diferentes
   As duas pessoas correm no mesmo mundo (mesma semente). Cada aparelho
   cuida do próprio personagem e avisa o outro do que pegou ou derrotou.
   ============================================================ */
let COOP = null;
const coopSend = d => { if (COOP && !COOP.sim) Net.sendP2(d); };
function startCoop(o) { // o: {id, seed, host, hero, peer, sim}
  save.hero = o.hero; persist(); G.mode = 'principal';
  COOP = { ...o, own: 0, theirs: 0, tick: 0, seen: performance.now(), peer: { u: o.peer, hero: o.hero === 'G' ? 'L' : 'G', x: 200, y: 0, tx: 200, ty: 0, vx: 0, vy: 0, face: 1, hp: 4, fit: 'classico', S: { t: 0, hx: 0, hy: 0, skirt: 0, cam: 0 }, ph: 0, pose: POSE.idle(0), atk: 0 }, total: 0 };
  Net.openP2(o.id, coopMsg); startRun(0); toast(`Dupla com @${o.peer}. Os pontos são somados e divididos no final.`, 4200);
}
function coopReset() { G.rng = rng(COOP.seed); G.gone = new Set(); G.genS = 0; }
function placePortal(x, to) { // os dois mundos recomeçam iguais a partir do portal
  clearAhead(x, 230); const q = x - 230, before = o => o.x < q; G.plats = G.plats.filter(before); G.items = G.items.filter(before); G.ens = G.ens.filter(before); G.pick = G.pick.filter(before); G.gaps = G.gaps.filter(o => o.b < q);
  G.items.push({ k: 'portal', x, y: 0, to, used: 0 }); G.genX = x + 240; G.rng = rng(COOP.seed + to * 1000); G.nChunk = 2; G.last = ''; for (const k in G) if (k.startsWith('n_')) delete G[k]; G.eid = to * 100000; G.genS = to;
}
function coopMsg(m) {
  if (!COOP || !m || typeof m !== 'object') return; const p = COOP.peer; COOP.seen = performance.now(); COOP.lost = 0;
  const far = (L, fx) => { const i = L.findIndex(o => o.id === m.id); if (i < 0) { if (Number.isInteger(m.id) && G.gone.size < 4000) G.gone.add(m.id); return; } fx(L[i], i); };
  switch (m.e) {
    case 's': p.tx = num(m.x, 0, 1e7, p.tx); p.ty = num(m.y, -2000, 500); p.vx = num(m.v, -700, 700); p.vy = num(m.w, -1500, 1500); p.face = m.f < 0 ? -1 : 1; p.air = m.a ? 1 : 0; p.hp = num(m.h, 0, 7); if (m.k && !p.atk) p.atk = .34; COOP.theirs = num(m.o, 0, GOAL); if (FITS[m.t]) p.fit = m.t; if (abs(p.tx - p.x) > 900) { p.x = p.tx; p.y = p.ty; } break;
    case 'k': far(G.ens, e => { e.dead = 1; confetti(e.x, e.y - 20, 12); }); break;
    case 'c': far(G.pick, (c, i) => G.pick.splice(i, 1)); break;
    case 'i': far(G.items, it => { it.used = 1; ring(it.x, -120, 120, '#ffe39a', .6); if (it.k === 'panel') skyShow(5); }); break;
    case 'po': if (!COOP.host && SCN[m.to] && m.to < 5) placePortal(num(m.x, 0, 1e7, P.x + 900), m.to); break;
    case 'bs': if (!G.boss && !G.bossDone) startBoss(); break;
    case 'bh': hitBoss(num(m.d, 0, 5), 1); break;
    case 'fi': if (!G.fin) { COOP.total = num(m.tot, GOAL, 40000, GOAL); startFinale(num(m.x, 0, 1e7, P.x + 1500)); } break;
    case 'ov': if (G.state !== 'over') gameOver(); break;
    case 'bye': COOP.left = 1; if (!G.fin && G.state === 'play') toast(`@${p.u} saiu. Você continua pela dupla.`); break;
  }
}
function coopDown() { P.hp = 0; P.down = 6; P.vx = 0; G.combo = 0; hudDirty = true; if (COOP.left || COOP.lost || COOP.peer.hp <= 0) { coopSend({ e: 'ov' }); gameOver(); return; } toast(`Você caiu! Volta ao lado de @${COOP.peer.u} em 6 segundos.`, 3600); }
function coopStep(dt) {
  const c = COOP, p = c.peer; if (c.sim) simPeer(dt); G.score = min(GOAL, max(G.score, c.own + c.theirs));
  if ((c.tick -= dt) <= 0) { c.tick = 1 / 12; coopSend({ e: 's', x: round(P.x), y: round(P.y), v: round(P.vx), w: round(P.vy), f: P.face, a: P.ground ? 0 : 1, h: max(0, P.hp), k: P.atk > .2 ? 1 : 0, o: c.own, t: save.fit }); }
  if (P.down > 0) { P.down -= dt; if (P.down <= 0) { P.down = 0; P.hp = 2; P.inv = 3; const q = inGap(p.x); P.x = q ? q.a - 60 : p.x; P.y = min(-160, p.y - 160); P.vy = 0; P.on = null; P.ground = false; G.maxX = max(G.maxX, P.x); hudDirty = true; SF.item(); ring(P.x, P.y, 90, '#8fe3ff', .5); } }
  if (!c.sim && !c.lost && performance.now() - c.seen > 9000) { c.lost = 1; toast(`Sem sinal de @${p.u}. Continue: a partida da dupla ainda vale.`, 4200); }
  animPeer(p, dt);
}
function animPeer(p, dt) { // usado na dupla e nos visitantes da vila
  if (p.tx !== undefined) { p.tx += p.vx * dt * .8; p.x = damp(p.x, p.tx, 11, dt); p.y = damp(p.y, p.ty, 14, dt); } const sp = p.sp !== undefined ? p.sp : abs(p.vx); clothStep(p.S, p.vx, p.vy || 0, p.face, dt); p.S.vira = p.sp === undefined ? 1 : damp(p.S.vira || 0, sp > 25 || p.air ? 1 : 0, 12, dt); p.S.t = G.t; if (p.atk > 0) p.atk = max(0, p.atk - dt); if (!p.air && sp > 15) p.ph += dt * (sp > 200 ? 5.2 + sp * .0275 : 3 + sp * .034);
  const tg = p.sit ? POSE.idle(G.t) : p.atk > 0 ? POSE.hit() : p.air ? (p.vy < -160 ? POSE.up() : p.vy < 160 ? POSE.apex() : POSE.fall(G.t)) : sp > 200 ? POSE.run(p.ph) : sp > 15 ? POSE.walk(p.ph) : p.emo ? (p.emo === 2 ? POSE.wave(G.t) : POSE.cheer(G.t)) : POSE.idle(G.t + (p.off || 0)), f = 1 - exp(-20 * dt); p.pose = p.pose.map((v, i) => v + (tg[i] - v) * f);
  p.S.hx = damp(p.S.hx, -p.vx * p.face * .012 + sin(G.t * 2 + (p.off || 0)), 8, dt); p.S.skirt = damp(p.S.skirt, sp * .02, 8, dt); p.S.cam = sin(p.ph) * 2;
}
function simPeer(dt) { // parceiro simulado, para testar sozinho
  const p = COOP.peer; p.tx = undefined; const to = P.x - 84, d = to - p.x; p.vx = abs(d) < 20 ? 0 : clamp(d * 4, -380, 380); p.x += p.vx * dt; if (p.vx) p.face = p.vx > 0 ? 1 : -1; const gp = inGap(p.x + p.face * 30); if (!p.air && (gp || (P.vy < -300 && chance(dt * 5)))) { p.air = 1; p.vy = -880; } if (p.air) { p.vy += 1900 * dt; p.y += p.vy * dt; if (p.y > 0 && !inGap(p.x)) { p.y = 0; p.air = 0; p.vy = 0; } if (p.y > 260) { p.y = -300; p.vy = 0; p.x = P.safeX; } } if (chance(dt * .8)) p.atk = .34; if (P.x > 400 && p.vx) COOP.theirs = min(GOAL - 400, COOP.theirs + dt * 42);
}
function nameTag(g, x, y, txt, col = '#fff8e7', sm = 0) { g.font = `700 ${sm ? 15 : 17}px "Plus Jakarta Sans", system-ui, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = 'rgba(11,22,51,.85)'; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); }
function drawPeer(g, S) {
  const p = COOP.peer; if (COOP.left) return; const sx = p.x - G.cx; if (sx < -40 || sx > V.w + 40) { const L = sx < 0, X = G.cx + (L ? 34 : V.w - 34), Y = -150; g.fillStyle = 'rgba(11,22,51,.75)'; circ(g, X, Y, 24); g.fill(); g.strokeStyle = PAL.gold; g.lineWidth = 2.6; g.stroke(); g.fillStyle = PAL.gold; g.beginPath(); const d = L ? -1 : 1; g.moveTo(X + d * 12, Y); g.lineTo(X - d * 6, Y - 10); g.lineTo(X - d * 6, Y + 10); g.fill(); nameTag(g, X - d * 10, Y + 44, '@' + p.u, '#ffe39a', 1); return; }
  g.globalAlpha = p.hp <= 0 ? .4 : 1; litSprite(g, p.x, p.y + 2, 1, p.face, S.rim, S.amb, S.ambA, q => drawBody(q, p.hero, p.fit, p.pose, idleFace(G.t, p.atk > 0 ? 'fierce' : ''), p.S, { tool: p.atk > 0 })); if (p.atk > 0 && p.atk < .28) glow(g, p.x + p.face * 90, p.y - 74, 110, '#ffe39a', p.atk * 2.4); g.globalAlpha = 1; nameTag(g, p.x, p.y - 176, '@' + p.u, '#ffe39a', 1);
}
