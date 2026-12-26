/* ============================================================
   JOGABILIDADE
   ============================================================ */
const IN = { l: 0, r: 0, jump: 0, down: 0, ax: 0, ay: 0 };
const press = { jump() { if (G.state === 'play') P.buf = .12; }, attack() { if (G.state === 'play') P.atkBuf = .15; }, item() { if (G.state === 'play' && G.mode === 'principal' && !G.fin && !P.down) useItem(); } };
const mult = () => (1 + min(4, floor(G.combo / 5)) * .15) * (G.febre > 0 ? 2 : 1);
/* ---------- Explosão da Virada e Febre ---------- */
function carga(n) { if (G.fin || !['principal', 'especial'].includes(G.mode)) return; const a = G.esp || 0; G.esp = min(100, a + n); if (a < 100 && G.esp >= 100) { SF.portal(); popup(P.x, P.y - 230, 'Explosão pronta!', '#ffe39a', 1); } }
function febre() { if (G.febre > 0) return; G.febre = 9; SF.portal(); banner('Febre da Virada!', 'Pontos em dobro por 9 segundos'); say('febre', 2); for (let i = 0; i < 14; i++) coin(P.x + rand(60, V.w * .8), -rand(420, 900), { vx: rand(-20, 20), vy: 0, loose: 1 }); skyShow(4, .3); }
function explosao() {
  if (G.state !== 'play' || G.fin || P.down || !['principal', 'especial'].includes(G.mode)) return; if ((G.esp || 0) < 100) { SF.no(); return; } G.esp = 0; G.slow = .55; G.shake = 14; P.inv = max(P.inv, 2.4); P.cheerT = 1.1; MISS.add('super'); say('super', 3); corte(); SF.boom(1.5); SF.whistle(); vib(80); const cy = P.y - 80;
  for (let i = 0; i < 4; i++) ring(P.x, cy, 260 + i * 190, ['#fff0c2', '#8fe3ff', '#ffb3c4', '#ffe39a'][i], .6 + i * .16); confetti(P.x, cy, 80, 640); sparks(P.x, cy, 34, '#ffe39a', 620, 8); for (let i = 0; i < 9; i++) firework(V.w * (i + .5) / 9, rand(V.gy * .14, V.gy * .55), rand(.7, 1.3), { rise: .1 + i * .07, snd: .4, y0: V.gy - 40 });
  setTimeout(() => { if (G.state !== 'play') return; let n = 0; for (const e of [...G.ens]) if (!e.dead && e.x > G.cx - 60 && e.x < G.cx + V.w + 80) { defeat(e); n++; } G.shots.length = 0; if (G.boss) { hitBoss(6); n++; } addScore(150 + n * 40, P.x, P.y - 200); for (let i = 0; i < 8; i++) coin(P.x + rand(-80, 280), -rand(300, 560), { vx: rand(-40, 60), vy: 0, loose: 1 }); G.shake = 16; }, 260);
}
function corte() { // o rosto de quem está jogando atravessa a tela
  const el = $('#corte'), g = el.firstElementChild.getContext('2d'), w = HW(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 520, 300); g.save(); g.beginPath(); g.moveTo(60, 20); g.lineTo(520, 0); g.lineTo(460, 280); g.lineTo(0, 300); g.closePath(); g.clip(); g.fillStyle = hgrad(g, 0, 520, '#1e3a8a', '#8a2a5c', '#f0a83c'); g.fillRect(0, 0, 520, 300); g.strokeStyle = 'rgba(255,248,231,.4)'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; g.lineWidth = 2 + (i % 4) * 3; g.beginPath(); g.moveTo(260 + cos(a) * 130, 150 + sin(a) * 90); g.lineTo(260 + cos(a) * 420, 150 + sin(a) * 420); g.stroke(); } drawFigure(g, w, HF(), 250, 560, 3.5, G.t, 'cheer', 'happy'); g.restore(); el.lastElementChild.textContent = w === 'eu' ? 'Explosão da Virada!' : HERO[w].name + '!'; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(corte.t); corte.t = setTimeout(() => el.classList.remove('on'), 1250);
}
function addScore(v, x, y, o = {}) { if (G.fin) return; const n = round(v * (o.raw ? 1 : mult())); let to = G.score + n; if (G.boss) to = max(G.score, min(to, 21400)); if (G.mode === 'principal') to = min(GOAL, to); gain(to - G.score); if (x !== undefined) popup(x, y, '+' + n, o.col, n >= 250); if (n >= 250 && x !== undefined) medal(x, y - 56); }
function gain(d) { G.score += d; if (COOP) COOP.own += d; }
function bumpCombo(n = 1) { const b = floor(G.combo / 5); G.combo += n; G.comboT = 3.4; G.maxCombo = max(G.maxCombo, G.combo); MISS.add('combo', G.combo, 1); carga(4 * n); if (floor((G.combo - n) / 15) < floor(G.combo / 15)) febre(); if (floor(G.combo / 5) > b) { popup(P.x, P.y - 190, `Combo ×${G.combo}`, '#8fe3ff', 1); if (G.combo === 10 || G.combo % 20 === 0) { medal(P.x, P.y - 250, 30); say('combo', 1); } } }
function getCoins(n) { MISS.add('moedas', n); carga(1); G.coins += n; save.coins += n; hudDirty = true; }
function useItem() {
  const k = save.sel; if (!save.cons[k] || k === 'ticket') { SF.no(); toast(k === 'ticket' ? 'O Ticket Revive é usado sozinho quando os corações acabam.' : 'Sem esse consumível. Compre na Loja!'); return; }
  save.cons[k]--; persist(); hudDirty = true; SF.item(); ring(P.x, P.y - 70, 120, '#8fe3ff', .6); sparks(P.x, P.y - 70, 14, '#8fe3ff');
  if (k === 'shield') { P.shield = 14; popup(P.x, P.y - 180, 'Escudo de Microfone!', '#8fe3ff'); } if (k === 'coffee') { P.coffee = 12; P.hp = min(maxHp(), P.hp + 1); popup(P.x, P.y - 180, 'Café do Editor!', '#ffd98a'); } if (k === 'battery') { P.battery = 16; popup(P.x, P.y - 180, 'Super Bateria!', '#9cf08a'); }
}
function hurt(dir, soft) {
  if (P.inv > 0 || P.down || G.fin || G.state !== 'play') return; if (P.shield > 0) { P.shield = max(0, P.shield - 7); P.inv = .7; ring(P.x, P.y - 70, 110, '#6fe8ff', .4); SF.thump(); popup(P.x, P.y - 170, 'Defendeu!', '#8fe3ff'); return; }
  P.hp--; P.inv = 1.6; P.hurtT = .45; P.vx = dir * 330; if (!soft) P.vy = -430; P.ground = false; G.combo = 0; G.shake = 9; G.stop = .06; SF.hurt(); vib(40); sparks(P.x, P.y - 70, 12, '#ff8f7a'); hudDirty = true;
  if (P.hp === 1) say('low', 2);
  if (P.hp <= 0) { if (COOP) { coopDown(); return; } if (G.mode === 'principal' && save.cons.ticket > 0) { save.cons.ticket--; persist(); P.hp = maxHp(); P.inv = 3; SF.portal(); popup(P.x, P.y - 200, 'Ticket Revive!', '#ffe39a', 1); medal(P.x, P.y - 260, 40); confetti(P.x, P.y - 80, 40); hudDirty = true; } else gameOver(); }
}
function defeat(e, x) {
  if (e.dead) return; e.dead = 1; coopSend({ e: 'k', id: e.id }); G.kills++; MISS.add('kills'); carga(7); G.stop = .04; G.shake = max(G.shake, 4); SF.pop(); bumpCombo(); const y = e.y - (e.k === 'robot' || e.k === 'clock' || e.k === 'lantern' ? 34 : 0), V0 = { robot: 60, drone: 75, lantern: 70, cannon: 95, clock: 85, star: 80 }[e.k];
  addScore(V0, e.x, y - 40); confetti(e.x, y, 22); sparks(e.x, y, 12, e.k === 'lantern' || e.k === 'star' ? '#ff9a4a' : '#ffd97a', 300); ring(e.x, y, 76, '#fff0c2', .35); if (e.k === 'robot' || e.k === 'drone' || e.k === 'clock') for (let i = 0; i < 5; i++) part({ k: 'gear', x: e.x, y, vx: rand(-220, 220), vy: rand(-420, -120), g: 900, r: rand(6, 11), va: rand(-9, 9), col: pick(['#f6c453', '#9fb4dc', '#ffe39a']), life: 1.2 });
  if (chance(.62)) for (let i = 0, n = 1 + floor(rand(3)); i < n; i++) coin(e.x, y, { vx: rand(-120, 160), vy: rand(-430, -260), loose: 1 });
}
function hitFoe(e, d) { if (e.dead) return; e.hp -= d; e.flash = .15; if (e.hp <= 0) defeat(e); else { SF.thump(); sparks(e.x, e.y, 7, '#fff0c2'); G.stop = .03; } }
function pow1() { return G.mode === 'principal' ? 1 + save.lv.power : 2; }
function attack() {
  P.atkCd = P.coffee > 0 ? .3 : .44; P.atk = .34; P.atkFx = 0;
}
function fireAttack() {
  const hx = P.x + P.face * 44, hy = P.y - 74, pw = pow1();
  if (HW() !== 'L') { SF.wave(); G.waves.push({ x: hx, y: hy, dir: P.face, v: 760, t: 0, life: .5 + pw * .07, dmg: pw, hit: new Set(), r0: 34 + pw * 5, own: 'G' }); if (G.mode === 'principal' && save.fxOn.neon) for (let i = 0; i < 3; i++) part({ k: 'note', x: hx + rand(40) * P.face, y: hy + rand(-30, 30), vx: P.face * rand(120, 300), vy: rand(-90, 10), r: 5, col: pick(['#ff7af0', '#4ff0ff', '#ffe39a']), life: .9 }); for (let i = 0; i < 6; i++) part({ k: 'conf', x: hx, y: hy, vx: P.face * rand(260, 620), vy: rand(-190, 60), g: 420, drag: 1.7, a: rand(TAU), va: rand(-9, 9), r: rand(3, 5.5), col: pick(CONF), life: 1.1, ph: rand(TAU) }); }
  else { SF.flash(); P.flash = .3; const R = 250 + pw * 38; G.waves.push({ x: hx, y: hy, dir: P.face, v: 0, t: 0, life: .3, dmg: pw, hit: new Set(), R, own: 'L' }); if (save.fxOn.rainbow) for (let i = 0; i < 4; i++) firework(hx + P.face * rand(80, R) - G.cx, V.gy - G.cy + hy + rand(-110, 60), rand(.18, .32), { rise: 0, n: 22, type: 'peony', col: pick(['#ff8f7a', '#ffd97a', '#6fd0ff', '#c9a2ff', '#7df0a0']) }); sparks(hx + P.face * 20, hy, 10, '#fff0c2', 420); }
}
const inWave = (w, x, y, r) => { if (w.own === 'G') return abs(x - w.x) < 34 + r && abs(y - w.y) < w.r0 + w.t * 130 + r; const dx = (x - w.x) * w.dir, dy = y - w.y; return dx > -46 - r && dx < w.R + r && abs(dy) < 44 + max(0, dx) * .52 + r; };

const shoes = () => save.lv.shoes || G.mode !== 'principal';
function updPlayer(dt) {
  const p = P, fin = G.fin; let mv = fin ? fin.mv : IN.r - IN.l, am = 1; if (!fin && !mv && abs(IN.ax) > .16) { mv = IN.ax > 0 ? 1 : -1; am = clamp(abs(IN.ax) * 1.25, .35, 1); } if (!fin && !mv && G.walk != null) { const d = G.walk - p.x; if (abs(d) < 14) G.walk = null; else mv = d > 0 ? 1 : -1; } if (mv && G.walk != null && (IN.r || IN.l || IN.ax)) G.walk = null; if (p.hurtT > 0 || p.down || G.lock) mv = 0;
  const top = (fin ? fin.sp : 335) * am * (p.coffee > 0 && !fin ? 1.28 : 1), acc = p.ground ? 2700 : 1900;
  p.vx = mv ? clamp(p.vx + mv * acc * dt, -top, top) : (abs(p.vx) < (p.ground ? 2600 : 700) * dt ? 0 : p.vx - Math.sign(p.vx) * (p.ground ? 2600 : 700) * dt); if (mv && p.vx * mv < 0) p.vx += mv * acc * .7 * dt; if (mv) { p.face = mv; p.idleT = 0; } else p.idleT += dt;
  for (const k of ['buf', 'coy', 'inv', 'atkCd', 'hurtT', 'cheerT', 'waveT', 'landT', 'shield', 'coffee', 'battery', 'drop', 'flash', 'atkBuf']) if (p[k] > 0) p[k] = max(0, p[k] - dt);
  if (p.ground) p.coy = .12;
  const held = IN.jump && !fin;
  if (p.wind > 0) { p.wind -= dt; if (p.wind <= 0) { p.vy = -(shoes() ? 905 : 850); p.ground = false; p.coy = 0; p.holding = true; p.air = 1; p.sq = .2; p.sqv = 3; SF.jump(); dust(p.x, p.y, 6); } }
  else if (p.buf > 0 && !fin && p.hurtT <= 0) { if (p.coy > 0) { p.buf = 0; p.wind = .042; p.sqv = -7; } else if (p.air > 0) { p.buf = 0; p.air--; p.vy = -(shoes() ? 880 : 690); p.holding = true; p.sqv = 4; SF.jump2(); ring(p.x, p.y + 2, 58, '#dff6ff', .45, .32, 6); ring(p.x, p.y + 10, 36, '#8fe3ff', .4, .32, 4); if (shoes()) sparks(p.x, p.y, 8, '#8fe3ff', 160); } }
  if (!held && p.holding && p.vy < 0) { p.vy *= .5; p.holding = false; } if (p.vy >= 0) p.holding = false;
  if (!p.ground) { let gr = 2550; if (p.vy < 0 && p.holding) gr *= .62; if (abs(p.vy) < 95) gr *= .52; else if (p.vy > 0) gr *= 1.22; p.vy = min(1050, p.vy + gr * dt); }
  const py = p.y; p.x += p.vx * dt; if (!fin) p.x = max(p.x, G.maxX - 900, 40); p.y += p.vy * dt;
  // apoio
  let sup = false; const land = y => { if (!p.ground && p.vy > 160) { const v = clamp(p.vy / 950); p.landT = .12 + v * .1; p.sqv = -5.5 * v; dust(p.x - 14, y, 3 + v * 4, -1); dust(p.x + 14, y, 3 + v * 4, 1); G.shake = max(G.shake, v * 3.2); SF.land(v); if (p.big) { p.big = 0; say('combo'); } } p.y = y; p.vy = 0; p.ground = true; p.air = 1; sup = true; };
  if (p.vy >= 0) {
    if (p.ground && p.on) { const q = p.on; if (G.plats.includes(q) && p.x > q.x - 12 && p.x < q.x + q.w + 12 && !p.drop) { p.x += q.dx || 0; p.y = q.y; sup = true; } else { p.on = null; p.ground = false; } }
    if (!sup) { p.on = null; if (!p.drop) for (const q of G.plats) if (p.x > q.x - 13 && p.x < q.x + q.w + 13 && py <= q.y + 9 && p.y >= q.y) { land(q.y); p.on = q; break; }
      if (!sup) for (const it of G.items) if (it.k === 'rope' && p.x > it.x && p.x < it.x + it.w && !p.drop) { const ry = ropeY(it, p.x); if (py <= ry + 10 && p.y >= ry) { it.dipx = p.x - it.x; it.vd = 620; p.y = ry; p.vy = -(IN.jump ? 1130 : 960); p.holding = false; p.air = 1; p.sqv = 5; SF.spring(); ring(p.x, ry, 60, '#ffe39a', .4, .3); sparks(p.x, ry, 8, '#ffd97a'); if (!it.c || G.t - it.c > .3) { it.c = G.t; it.n = (it.n || 0) + 1; if (it.n < 7) addScore(20, p.x, p.y - 150); } sup = true; } }
      if (!sup) { const gy = fin ? fin.deck(p.x) : 0, gp = !fin && inGap(p.x); if (!gp || (py <= 2 && p.x < gp.a + 9 && p.vx <= 0) || (py <= 2 && p.x > gp.b - 9)) { if (p.y >= gy && py <= gy + 34) land(gy); } if (p.y < gy - 1 || gp) { if (!sup) p.ground = false; } } }
  } else p.ground = false;
  if (fin && p.y > fin.deck(p.x) - 26 && p.vy >= 0) { p.y = fin.deck(p.x); p.ground = true; p.vy = 0; }
  if (p.ground && !p.on && !fin && !inGap(p.x - 50) && !inGap(p.x + 50)) p.safeX = p.x;
  if (p.y > 330) { P.inv = 0; const sh = p.shield; hurt(0, 1); if (G.state !== 'play') return; p.x = p.safeX; p.y = -240; p.vx = 0; p.vy = 0; p.hurtT = 0; p.inv = 2; if (sh) p.shield = max(0, sh - 7); ring(p.x, -170, 90, '#fff0c2', .5); }
  if (p.y < -400) p.big = 1;
  if (IN.down && p.ground && p.on && !fin) { p.drop = .2; p.on = null; p.ground = false; p.vy = 60; }
  // ataque
  if (G.mode !== 'vila' && !p.down && p.atkBuf > 0 && p.atkCd <= 0 && !fin) { p.atkBuf = 0; attack(); } if (p.atk > 0) { p.atk -= dt; if (!p.atkFx && p.atk < .27) { p.atkFx = 1; fireAttack(); } }
  // corrida
  const sp = abs(p.vx); if (p.ground && sp > 20) { const was = p.runPh; p.runPh += dt * (sp > 200 ? 5.2 + sp * .0275 : 3 + sp * .034); if (floor(was / PI) !== floor(p.runPh / PI)) { SF.step(); if (sp > 200) dust(p.x - p.face * 14, p.y, 2, -p.face, .8); } }
  if (G.mode === 'principal' && save.fxOn.trail && sp > 150 && !fin) { p.trailT -= dt; if (p.trailT <= 0) { p.trailT = .045; part({ k: 'conf', x: p.x - p.face * 16, y: p.y - rand(20, 100), vx: -p.face * rand(20, 90), vy: rand(-60, 20), g: 160, drag: 1, a: rand(TAU), va: rand(-9, 9), r: rand(3, 5.5), col: pick(CONF), life: .9, ph: rand(TAU) }); if (chance(.5)) sparks(p.x - p.face * 16, p.y - rand(30, 90), 1, '#ffd97a', 40); } }
  // squash & stretch por mola
  p.sqv += (-p.sq * 260 - p.sqv * 17) * dt; p.sq = clamp(p.sq + p.sqv * dt, -.26, .24);
  // molas do cabelo, saia e câmera
  const S = p.S, ax = -p.vx * p.face * .012, ay = -p.vy * .007; S.t = G.t; S.vira = 1; const spr = (k, v, to, st, da) => { S[v] += ((to - S[k]) * st - S[v] * da) * dt; S[k] += S[v] * dt; }; spr('hx', 'vhx', ax + sin(G.t * 2.1) * .7, 170, 10); spr('hy', 'vhy', clamp(ay, -7, 7), 190, 12); spr('skirt', 'vsk', clamp(sp * .022 + sin(p.runPh * 2) * sp * .006 - min(0, -p.vy) * .008, -4, 12), 120, 11); clothStep(S, p.vx, p.vy, p.face, dt); spr('cam', 'vcam', clamp(ax * 1.3 + ay * .8, -9, 9), 90, 6);
  // pose
  let tgt, k = 20; if (p.hurtT > 0) { tgt = POSE.hurt(G.t); k = 34; } else if (p.wind > 0) { tgt = POSE.squash(); k = 60; } else if (!p.ground) tgt = p.vy < -170 ? POSE.up() : p.vy < 150 ? POSE.apex() : POSE.fall(G.t); else if (p.landT > 0 && sp < 220) { tgt = POSE.land(); k = 30; } else if (sp > 200) { tgt = POSE.run(p.runPh); k = 32; } else if (sp > 15) tgt = POSE.walk(p.runPh); else if (p.cheerT > 0) tgt = POSE.cheer(G.t); else if (p.waveT > 0) tgt = POSE.wave(G.t); else { tgt = POSE.idle(G.t); k = 12; }
  if (p.atk > 0) { const a = p.atk > .27 ? POSE.wind() : POSE.hit(), n = (p.ground && sp < 60) ? 10 : 6; tgt = tgt.map((v, i) => i < n ? a[i] : v); k = 46; } else if (talk && talk.n < talk.txt.length && p.ground && sp < 20) tgt[4] += .5 + sin(G.t * 5) * .3, tgt[5] += .7;
  const f = 1 - exp(-k * dt); p.pose = p.pose.map((v, i) => v + (tgt[i] - v) * f);
}
const ropeY = (it, x) => { const u = (x - it.x) / it.w, d = it.dipx / it.w || .5; return it.y + sin(u * PI) * 22 + it.dip * (u < d ? u / d : (1 - u) / (1 - d)); };

/* ---------- Inimigos ---------- */
function updFoe(e, dt) {
  e.t += dt; e.flash = max(0, e.flash - dt); const dx = P.x - e.x, near = abs(dx) < 620; if (near && !seen[e.k] && e.x < G.cx + V.w - 60) { seen[e.k] = 1; say(e.k); }
  if (e.k === 'robot') { e.x += e.dir * 62 * dt; if (abs(e.x - e.x0) > 90 || inGap(e.x + e.dir * 40)) { e.dir = e.x > e.x0 ? -1 : 1; if (inGap(e.x + e.dir * 40)) e.dir *= -1; } }
  if (e.k === 'drone') { e.y = e.y0 + sin(e.t * 2.2) * 34; e.x += (e.st ? 0 : clamp(dx, -1, 1) * 44 * (abs(dx) < 480 ? 1 : 0)) * dt; e.cd = (e.cd ?? 1.2) - dt; if (!e.st && e.cd <= 0 && abs(dx) < 380 && e.x < G.cx + V.w - 20) { e.st = 1; e.ct = 0; SF.warn(); } if (e.st === 1) { e.ct += dt; if (e.ct < .55) { e.tx = P.x; e.ty = P.y - 60; } if (e.ct > .95) { e.st = 2; e.ct = 0; SF.flash(); if (hypot(P.x - e.tx, P.y - 60 - e.ty) < 66) hurt(Math.sign(dx) || 1); } } else if (e.st === 2) { e.ct += dt; if (e.ct > .25) { e.st = 0; e.cd = 2.4; } } }
  if (e.k === 'lantern') { if (e.y >= 0 && e.vy >= 0) { e.gr = (e.gr || 0) + dt; e.y = 0; if (e.gr > .32) { e.gr = 0; e.vy = -620; e.vx = near ? clamp(dx, -1, 1) * 95 : 0; if (inGap(e.x + e.vx * 1.1)) e.vx = 0; SF.t() && near && hypot(dx) < 420 && SF.step(); } } else { e.vy += 1150 * dt; e.y += e.vy * dt; e.x += e.vx * dt; if (chance(dt * 16)) part({ k: 'ember', x: e.x + rand(-9, 9), y: e.y - 20, vy: rand(-24, 14), vx: rand(-16, 16), r: rand(2.5, 5), life: .8 }); } }
  if (e.k === 'cannon') { e.a = atan2(P.y - 70 - e.y, dx); e.cd = (e.cd ?? 1.3) - dt; if (e.cd <= 0 && near && e.x < G.cx + V.w) { e.cd = 2.5; e.kick = 1; SF.thump(); G.shots.push({ x: e.x + cos(e.a) * 44, y: e.y + sin(e.a) * 44, vx: cos(e.a) * 175, vy: sin(e.a) * 175, r: 15, t: 0, col: pick(CONF) }); confetti(e.x + cos(e.a) * 40, e.y + sin(e.a) * 40, 5, 140, 20); } e.kick = max(0, (e.kick || 0) - dt * 4); }
  if (e.k === 'clock') { if (!e.st) { if (e.x < G.cx + V.w + (e.boss ? 400 : -30)) { e.st = 1; e.ct = 0; SF.ring(); } } else if (e.st === 1) { e.ct += dt; if (e.ct > .75) { e.st = 2; e.dir = dx > 0 ? 1 : -1; } } else { e.x += e.dir * 430 * dt; const q = inGap(e.x); e.y = q ? -sin(clamp((e.x - q.a) / (q.b - q.a)) * PI) * 90 : 0; if (chance(dt * 20)) dust(e.x - e.dir * 18, 0, 1, -e.dir); if (e.x < G.cx - 260) e.dead = 1; } }
  if (e.k === 'star') { e.y = -130 + sin(e.t * 2.5) * 104 + sin(e.t * 6.1) * 14; e.x += sin(e.t * 1.7) * 42 * dt; if (chance(dt * 22)) part({ k: 'ember', x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), vy: rand(-40, 20), vx: rand(-30, 30), r: rand(3, 6), life: .6 }); }
  if (e.dead) return; const cy = e.y - (e.k === 'robot' ? 36 : e.k === 'lantern' ? 32 : e.k === 'clock' ? 28 : 0), hy = clamp(cy, P.y - 118, P.y - 8);
  if (abs(P.x - e.x) < e.r + 11 && abs(hy - cy) < e.r - 3) { const stomp = P.vy > 120 && P.y < cy + 8 && e.k !== 'star'; if (stomp) { defeat(e); P.vy = IN.jump ? -820 : -560; P.holding = !!IN.jump; P.air = 1; P.sqv = 4; } else hurt(P.x < e.x ? -1 : 1); }
}
/* ---------- Chefe: Relógio Gigante ---------- */
function startBoss() { G.boss = { x: G.cx + V.w + 200, y: -300, hp: 16 + save.lv.power * 4, max: 16 + save.lv.power * 4, t: 0, st: 'in', ct: 0, flash: 0, n: 0, r: 82 }; say('boss', 3); banner('Relógio Gigante', 'Ele quer parar a virada!'); SF.ring(); G.shake = 10; $('#bossbar').classList.add('on'); }
function updBoss(dt) {
  const b = G.boss; b.t += dt; b.ct += dt; b.flash = max(0, b.flash - dt); const hx = min(P.x + (V.portrait ? 250 : 380), G.cx + V.w - 100), hy = -230 + sin(b.t * 1.6) * 34;
  if (b.st === 'in' || b.st === 'hover') { b.x = damp(b.x, hx, 2.6, dt); b.y = damp(b.y, hy, 3, dt); if (b.ct > (b.st === 'in' ? 2.2 : 2.1)) { b.ct = 0; const a = b.n++ % 3; b.st = ['aim', 'clocks', 'hands'][a]; if (a === 0) { SF.warn(); } } }
  else if (b.st === 'aim') { b.x += sin(b.t * 60) * 1.6; b.y = damp(b.y, -330, 5, dt); b.tx = b.ct < .5 ? P.x + P.vx * .25 : b.tx; b.x = damp(b.x, b.tx, 5, dt); if (b.ct > .95) { b.st = 'slam'; b.ct = 0; b.vy = 300; } }
  else if (b.st === 'slam') { b.vy += 3400 * dt; b.y += b.vy * dt; if (b.y > -b.r) { b.y = -b.r; b.st = 'rest'; b.ct = 0; G.shake = 14; SF.boom(1.4); dust(b.x - 60, 0, 10, -1, 1.7); dust(b.x + 60, 0, 10, 1, 1.7); ring(b.x, 0, 210, '#ffe39a', .5, .22, 9); if (P.ground && !P.on && abs(P.x - b.x) < 175) hurt(P.x < b.x ? -1 : 1); } }
  else if (b.st === 'rest') { if (b.ct > 1.5) { b.st = 'hover'; b.ct = 0; } }
  else if (b.st === 'clocks') { b.y = damp(b.y, -190, 3, dt); b.x = damp(b.x, hx, 3, dt); if (!b.f && b.ct > .3) { b.f = 1; for (let i = 0; i < 2; i++) enemy('clock', G.cx + V.w + 60 + i * 230, 0, { st: 1, ct: 0, boss: 1 }); SF.ring(); } if (b.ct > 1.7) { b.st = 'hover'; b.ct = 0; b.f = 0; } }
  else if (b.st === 'hands') { b.x = damp(b.x, hx, 3, dt); const n = floor(b.ct / .42); if (n !== b.fn && n < 4) { b.fn = n; const a = atan2(P.y - 60 - b.y, P.x - b.x) + (n % 2 ? .22 : -.12); G.shots.push({ x: b.x, y: b.y, vx: cos(a) * 250, vy: sin(a) * 250, r: 13, t: 0, col: '#f6c453', hand: 1 }); SF.thump(); } if (b.ct > 1.9) { b.st = 'hover'; b.ct = 0; b.fn = -1; } }
  if (hypot(P.x - b.x, P.y - 64 - b.y) < b.r + 26) { if (P.vy > 120 && P.y < b.y - 30) { hitBoss(2); P.vy = -800; P.air = 1; } else hurt(P.x < b.x ? -1 : 1); }
  $('#bossbar i').style.width = clamp(b.hp / b.max) * 100 + '%';
}
function hitBoss(d, far) { const b = G.boss; if (!b) return; if (!far) coopSend({ e: 'bh', d }); b.hp -= d; b.flash = .14; G.stop = .03; SF.thump(); sparks(b.x + rand(-40, 40), b.y + rand(-40, 40), 9, '#ffe39a', 320); if (!far) bumpCombo(); if (b.hp <= 0) { const { x, y } = b; G.boss = null; G.bossDone = 1; $('#bossbar').classList.remove('on'); G.slow = 1.1; G.shake = 16; SF.boom(1.6); SF.bell(); confetti(x, y, 90, 560); for (let i = 0; i < 12; i++) part({ k: 'gear', x, y, vx: rand(-420, 420), vy: rand(-720, -160), g: 900, r: rand(9, 20), va: rand(-9, 9), col: pick(['#f6c453', '#c98423', '#ffe39a']), life: 1.7 }); for (let i = 0; i < 16; i++) coin(x, y, { vx: rand(-300, 300), vy: rand(-720, -260), loose: 1 }); ring(x, y, 260, '#fff0c2', .7); if (!far) { gain(max(0, 20600 - G.score)); addScore(700, x, y - 80, { raw: 1 }); } P.hp = min(maxHp(), P.hp + 1); hudDirty = true; skyShow(6); say('bossend', 3); } }
function skyShow(n, snd = .5) { for (let i = 0; i < n; i++) setTimeout(() => { if (G.state === 'play') firework(rand(V.w * .1, V.w * .95), rand(V.gy * .12, V.gy * .5), rand(.7, 1.25), { snd }); }, i * 220); }

/* ---------- Drone assistente ---------- */
function updDrone(dt) {
  const on = G.mode === 'principal' && (save.lv.drone || P.battery > 0) && !G.fin; if (!on) { G.dron = null; return; } const d = G.dron || (G.dron = { x: P.x - 60, y: P.y - 220, cd: 1, t: 0, beam: 0 }); d.t += dt; d.x = damp(d.x, P.x - P.face * 66, 4.5, dt); d.y = damp(d.y, P.y - 176 + sin(d.t * 3) * 9, 4.5, dt); d.beam = max(0, d.beam - dt); d.cd -= dt * (P.battery > 0 ? 3.2 : 1);
  if (d.cd <= 0) { let b = null, bd = 430; for (const e of G.ens) { const q = hypot(e.x - d.x, e.y - 20 - d.y); if (!e.dead && q < bd && e.x > G.cx && e.x < G.cx + V.w) { b = e; bd = q; } } const bs = G.boss; if (!b && bs && hypot(bs.x - d.x, bs.y - d.y) < 560) b = bs; if (b) { d.cd = 2.3; d.beam = .22; d.bx = b.x; d.by = b.y - (b === bs ? 0 : 24); SF.flash(); if (b === bs) hitBoss(1); else hitFoe(b, 1); } }
}

/* ---------- Interações ---------- */
function useItemObj(it) {
  if (it.used) return; if (it.id && it.k !== 'portal') coopSend({ e: 'i', id: it.id });
  if (it.k === 'panel') { it.used = 1; SF.whistle(); G.shake = 6; addScore(250, it.x, -190); say('special', 1); P.cheerT = .9; for (const e of G.ens) if (e.x > G.cx - 40 && e.x < G.cx + V.w + 60) { defeat(e); } G.shots.length = 0; for (let i = 0; i < 8; i++) firework(clamp(it.x - G.cx + (i - 3.5) * 120, 40, V.w - 40), rand(V.gy * .14, V.gy * .46), rand(.75, 1.3), { rise: .6 + i * .16, y0: V.gy - 60, snd: .6 }); for (let i = 0; i < 16; i++) coin(it.x + rand(-90, 330), -rand(470, 800), { vx: rand(-30, 60), vy: rand(20), loose: 1 }); }
  if (it.k === 'bell') { it.used = 1; it.sw = 1; SF.bell(); bumpCombo(5); addScore(100, it.x, it.y - 40); for (let i = 0; i < 3; i++) ring(it.x, it.y + 40, 130 + i * 70, i % 2 ? '#8fe3ff' : '#ffe39a', .7 + i * .2); sparks(it.x, it.y + 40, 16, '#ffd97a', 320); }
  if (it.k === 'frame') { it.used = 1; G.slow = .85; SF.shutter(); addScore(300, it.x, -240); confetti(it.x, -130, 26); P.cheerT = .8; say('special', 1); G.snap = .12; }
  if (it.k === 'portal') { it.used = 1; SF.portal(); G.slow = .5; addScore(250, it.x, -330, { raw: 1 }); confetti(it.x, -200, 60, 480); for (let i = 0; i < 3; i++) ring(it.x, -170, 200 + i * 90, '#ffe39a', .8 + i * .2); setScene(it.to); banner(SCN[it.to].name, ['', 'As luzes da rua esperavam por você', 'O lago guarda o reflexo dos fogos', 'Cada arco acende um pedido', 'Falta pouco para a meia-noite'][it.to]); say(it.to === 4 ? 'final' : 'scene', 3); G.genS = max(G.genS || 0, it.to); P.hp = min(maxHp(), P.hp + 1); hudDirty = true; skyShow(5); G.check = it.to; persist(); }
}
function setScene(i) { if (i === G.scene) return; ensureScene(i, 1); G.from = G.scene; G.scene = i; G.mixT = 0; AU.level = min(i, 4); }
function updItems(dt) {
  for (const it of G.items) {
    if (it.k === 'rope') { it.vd += (-it.dip * 240 - it.vd * 7) * dt; it.dip += it.vd * dt; if (abs(it.dip) < .3 && abs(it.vd) < 5) it.dip = 0; }
    if (it.k === 'bell' && it.sw) it.sw = max(0, it.sw - dt * .3);
    if (it.used) continue; const dx = abs(P.x - it.x);
    if (it.k === 'panel' && dx < 34 && P.y > -90) useItemObj(it); if (it.k === 'bell' && dx < 40 && P.y - 130 < it.y + 60 && P.y > it.y) useItemObj(it); if (it.k === 'frame' && dx < 26 && P.y > -220) useItemObj(it); if (it.k === 'portal' && P.x > it.x - 10) useItemObj(it);
    for (const w of G.waves) if (it.k === 'bell' && inWave(w, it.x, it.y + 30, 24) || it.k === 'panel' && inWave(w, it.x, -60, 24)) useItemObj(it);
  }
}
function updPick(dt) {
  const mgn = save.lv.magnet && G.mode === 'principal', mag = mgn ? 210 : 62;
  for (let i = G.pick.length - 1; i >= 0; i--) { const c = G.pick[i]; c.ph += dt * 3.4; c.age = (c.age || 0) + dt; if (c.loose) { c.vy += 1300 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y > -22 && c.vy > 0 && !inGap(c.x)) { c.y = -22; c.vy *= -.42; c.vx *= .6; if (abs(c.vy) < 60) { c.vy = 0; c.loose = 0; } } if (c.y > 400) { G.pick.splice(i, 1); continue; } }
    const dx = P.x - c.x, dy = P.y - 62 - c.y, d = hypot(dx, dy); if ((c.k === 'coin' || mgn) && d < mag && (c.age > .3)) { const f = 760 * dt; c.x += dx / (d || 1) * f; c.y += dy / (d || 1) * f; c.loose = 0; }
    if (abs(dx) < (c.k === 'coin' ? 30 : 40) && c.y > P.y - 135 && c.y < P.y + 10 && c.age > .16 && !G.fin && !P.down) { G.pick.splice(i, 1); if (c.id) coopSend({ e: 'c', id: c.id });
      if (c.k === 'coin') { SF.coin(); getCoins(5); addScore(10); G.comboT = max(G.comboT, 1.6); sparks(c.x, c.y, 6, '#ffd97a', 170, 4); ring(c.x, c.y, 28, '#ffe39a', .3); }
      if (c.k === 'heart') { SF.item(); P.hp = min(maxHp(), P.hp + 1); popup(c.x, c.y - 30, '+1 coração', '#ff9d9d'); sparks(c.x, c.y, 14, '#ff8f7a'); hudDirty = true; }
      if (c.k === 'totem') { SF.bell(); addScore(250, c.x, c.y - 30); getCoins(25); bumpCombo(3); for (let j = 0; j < 12; j++) sparks(c.x, c.y, 2, j % 2 ? '#38bdf8' : '#ef4444', 380, 8); ring(c.x, c.y, 130, '#38bdf8', .6); ring(c.x, c.y, 90, '#ef4444', .6); }
      if (c.k === 'gift') { SF.item(); const k = pick(['shield', 'coffee', 'battery']); save.cons[k]++; save.sel = k; persist(); hudDirty = true; popup(c.x, c.y - 30, '+1 ' + ITEMS[k].name, '#9fe4ff'); confetti(c.x, c.y, 16); } } }
}

/* ---------- Passo do jogo ---------- */
function step(dt) {
  if (G.mode === 'vila') return stepVila(dt);
  G.t += dt; updTalk(dt); if (G.febre > 0 && !G.fin) { G.febre -= dt; if (chance(dt * 26)) part({ k: 'ember', x: P.x + rand(-22, 22), y: P.y - rand(5, 120), vy: rand(-110, -30), vx: -P.vx * .15, r: rand(3, 6), life: .7 }); if (chance(dt * 1.6)) firework(rand(V.w), rand(V.gy * .1, V.gy * .4), rand(.4, .8), { snd: 0 }); } if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  for (const q of G.plats) if (q.mv) { const t = G.t * 1.1 + q.ph, ox = q.x; if (q.mv === 1) q.y = q.y0 + sin(t) * 34; else { q.bx = q.bx ?? q.x; q.x = q.bx + sin(t) * 54; } q.dx = q.x - ox; }
  updPlayer(dt); if (G.state !== 'play') return;
  if (!G.fin) {
    if (P.x > G.maxX) { G.dist += P.x - G.maxX; G.maxX = P.x; while (G.dist > 60) { G.dist -= 60; addScore(3, undefined, 0, { raw: 1 }); } }
    while (G.genX < G.cx + V.w + 700) spawnChunk();
    const main = G.mode === 'principal', s = main ? sceneFor(G.score) : G.scene; if (s > G.scene && (!COOP || COOP.host) && !G.items.some(i => i.k === 'portal' && !i.used)) { const x = max(G.cx + V.w + 240, G.maxX + 420); if (COOP) { const q = max(x, COOP.peer.x + V.w + 300); placePortal(q, s); coopSend({ e: 'po', x: q, to: s }); } else { clearAhead(x, 230); G.items.push({ k: 'portal', x, y: 0, to: s, used: 0 }); G.genX = max(G.genX, x + 240); } }
    if (main && (!COOP || COOP.host) && G.score > 19600 && !G.boss && !G.bossDone && !G.items.some(i => i.k === 'portal' && !i.used && i.x > P.x)) { if (!COOP) G.gaps = G.gaps.filter(q => q.a < P.x + 60); startBoss(); coopSend({ e: 'bs' }); }
    if (G.boss) updBoss(dt); if (P.idleT > 14) { P.idleT = 0; P.waveT = 2.4; say('idle', 1); }
    if (main ? (G.score >= GOAL && P.ground && !P.down && (!COOP || COOP.host)) : (G.maxX > LEN && P.ground)) startFinale();
    if (COOP) coopStep(dt); if (G.state !== 'play') return;
  }
  for (const e of G.ens) updFoe(e, dt); G.ens = G.ens.filter(e => !e.dead && e.x > G.cx - 700);
  for (const w of G.waves) { w.t += dt; w.x += w.dir * w.v * dt; if (w.own === 'L' && w.t > .16) continue; for (const e of G.ens) if (!e.dead && !w.hit.has(e) && inWave(w, e.x, e.y - (['robot', 'lantern', 'clock'].includes(e.k) ? 32 : 0), e.r)) { w.hit.add(e); hitFoe(e, w.dmg); } for (const s of G.shots) if (!s.dead && inWave(w, s.x, s.y, s.r)) { s.dead = 1; sparks(s.x, s.y, 8, s.col); addScore(20, s.x, s.y); } const b = G.boss; if (b && !w.hit.has(b) && inWave(w, b.x, b.y, b.r)) { w.hit.add(b); hitBoss(w.dmg); } }
  G.waves = G.waves.filter(w => w.t < w.life);
  for (const s of G.shots) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > 20 || s.t > 7) s.dead = 1; if (!s.dead && abs(P.x - s.x) < s.r + 13 && s.y > P.y - 120 && s.y < P.y) { s.dead = 1; confetti(s.x, s.y, 10, 180); hurt(P.x < s.x ? -1 : 1); } } G.shots = G.shots.filter(s => !s.dead);
  updItems(dt); updPick(dt); updDrone(dt);
  if (G.fin) updFinale(dt);
  const back = G.cx - 1100; if (G.t - (G.cull || 0) > 1) { G.cull = G.t; G.plats = G.plats.filter(q => q.x + q.w > back); G.pick = G.pick.filter(q => q.x > back); G.items = G.items.filter(q => q.x + (q.w || 0) > back); G.gaps = G.gaps.filter(q => q.b > back); }
}

/* ---------- Final: a ponte do lago ---------- */
function startFinale(at) {
  const L = 440, esp = G.mode === 'especial', x0 = at ? at - L : max(G.cx + V.w, P.x, COOP ? COOP.peer.x : 0) + 560, BX = x0 + L; if (at) P.x = max(P.x, x0 - 900); P.down = 0; P.hurtT = 0;
  if (COOP && !at) { COOP.total = GOAL + (max(0, P.hp) + max(0, COOP.peer.hp)) * 150 + G.maxCombo * 10; coopSend({ e: 'fi', x: BX, tot: COOP.total }); }
  if (!esp) G.score = GOAL; for (const e of G.ens) { confetti(e.x, e.y - 20, 10); } G.ens = []; G.shots = []; G.boss = null; $('#bossbar').classList.remove('on'); talk = null; G.combo = 0; G.waves = [];
  G.gaps = G.gaps.filter(q => q.a < P.x); G.plats = G.plats.filter(q => q.x < G.cx + V.w); G.items = G.items.filter(q => q.x < G.cx + V.w && q.k !== 'portal'); G.pick = G.pick.filter(q => q.x < G.cx + V.w);
  P.on = null; for (const k of ['shield', 'coffee', 'battery', 'inv']) P[k] = 0;
  G.fin = { BX, L, x0, t: 0, st: 'go', ct: 0, mv: 1, sp: 335, hug: 0, back: 0, gs: min(G.scene, 4), esp, ofit: COOP ? COOP.peer.fit : HF(), other: null, fw: 0, title: 0, deck: x => { const u = (x - BX) / L; return abs(u) < 1 ? -96 * (1 - u * u) : 0; } };
  setScene(5); AU.mood = 'end'; AU.step = 0; P.runPh = 0; document.body.classList.add('cine'); persist();
}
function updFinale(dt) {
  const f = G.fin; f.t += dt; f.ct += dt; f.mv = 0;
  if (f.esp && f.st !== 'hug') return espFinale(f, dt);
  if (f.st === 'go') { const d = f.BX - 62 - P.x; f.sp = P.x > f.x0 - 120 ? 118 : 335; if (d > 4) f.mv = 1; else { f.st = 'look'; f.ct = 0; P.vx = 0; } }
  else if (f.st === 'look') { if (f.ct > 1.5 && !f.other) f.other = { x: min(f.BX + f.L + 40, G.cx + V.w + 60), ph: 0, S: { t: 0, hx: 0, hy: 0, skirt: 1, cam: 0, vira: 1 } }; if (f.other) { const o = f.other, tx = f.BX + 62; o.S.t = G.t; o.S.vira = 1; o.S.hx = sin(G.t * 2.2) * 1.4; o.S.cam = sin(o.ph) * 2; if (o.x > tx) { o.x -= 104 * dt; o.ph += dt * 6.5; if (o.x < f.BX + 210) P.waveT = .3; } else { f.st = 'near'; f.ct = 0; } } }
  else if (f.st === 'near') { if (f.ct > .8) { const o = f.other; if (P.x < f.BX - 25) { f.sp = 62; f.mv = 1; } else P.vx = 0; if (o.x > f.BX + 25) { o.x -= 62 * dt; o.ph += dt * 5; } if (P.x >= f.BX - 26 && o.x <= f.BX + 26) { f.st = 'hug'; f.ct = 0; SF.portal(); } } }
  else if (f.st === 'hug') { P.vx = 0; f.back = damp(f.back, 1, 3.4, dt); f.hug = damp(f.hug, f.ct > .5 ? 1 : 0, 2.3, dt); f.fw -= dt; if (f.fw <= 0 && f.ct > 1) { f.fw = rand(.28, .75); const n = chance(.22) ? 3 : 1; for (let i = 0; i < n; i++) firework(rand(V.w * .06, V.w * .94), rand(V.gy * .2, V.gy * .5), rand(.75, 1.3), { snd: rand(.35, .8), n: 64 }); }
    if (f.ct > 4.2 && !f.cap) { f.cap = 1; $('#endcap').classList.add('on'); } if (f.ct > 9 && !f.tit) { f.tit = 1; $('#endcap').classList.remove('on'); $('#endtitle').classList.add('on'); } if (f.ct > 13 && !f.btn) { f.btn = 1; showEnd(); } }
}
// Especial: o seu personagem chega à ponte e assiste ao abraço dos dois
function espFinale(f, dt) {
  const tx = f.BX - 178, walk = (o, to) => { const d = to - o.x; o.S.t = G.t; o.S.hx = sin(G.t * 2.2) * 1.4; o.S.cam = sin(o.ph) * 2; if (abs(d) < 3) { o.go = 0; return true; } o.go = 1; o.x += Math.sign(d) * min(abs(d), 108 * dt); o.ph += dt * 6.6; return false; }, mk2 = (who, x, face) => ({ who, x, face, ph: 0, go: 1, pose: POSE.walk(0), S: { t: 0, hx: 0, hy: 0, skirt: 1, cam: 0 } });
  if (f.st === 'go') { f.sp = P.x > f.x0 - 120 ? 118 : 335; if (P.x < tx) f.mv = 1; else { f.st = 'look'; f.ct = 0; P.vx = 0; } return; }
  if (f.ct > 1.2 && !f.A) { f.A = mk2('L', max(f.x0 - 40, G.cx - 60), 1); f.B = mk2('G', min(f.BX + f.L + 40, G.cx + V.w + 60), -1); }
  if (!f.A) return; if (f.A.x < P.x + 60 && f.A.x > P.x - 160) P.waveT = .3; const a = walk(f.A, f.BX - 26), b = walk(f.B, f.BX + 26); if (a && b) { f.st = 'hug'; f.ct = 0; SF.portal(); P.cheerT = 60; }
}
function banner(a, b) { const e = $('#banner'); e.querySelector('b').textContent = a; e.querySelector('span').textContent = b || ''; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function vib(n) { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { /* sem vibração */ } }
