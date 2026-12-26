/* ============================================================
   LAÇO PRINCIPAL E INÍCIO
   ============================================================ */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let last = 0, fr = 0, slowF = 0, meas = 0, lastPhase = '';
const MINI = { dia1: SOLG, race: RACE, pet: PETG, imp: IMP, aqua: AQUA, baile: BAILE, pesca: PESCA, fut: FUT, asc: ASC, morro: MORRO, pipas: PIPA, sinuca: SIN, fut5: F5, melodia: MELO };
function frame(now) {
  requestAnimationFrame(frame); const raw = last ? (now - last) / 1000 : 1 / 60; last = now; const dt = min(raw, .05); fr++; if (bq.length && fr % 4 === 0) bq.shift()(); tick(dt, raw);
}
function tick(dt, raw = dt) {
  if (DESP.on) { if (topScr() === 'acct') return; DESP.step(dt); G.dt = dt; DESP.draw(ctx); quality(raw); if (somAgua.g) somAgua(0); return; }
  updClima(dt, G.state !== 'pause' && !['imp', 'pet', 'baile', 'aqua', 'asc', 'morro', 'sinuca', 'melodia', 'fut5'].includes(G.mode)); if (somAgua.g && G.mode !== 'vila') somAgua(0); musicMix(dt); if (SHOW.on) SHOW.step(dt);
  const top = topScr(); if (top === 'acct' && fr % 2 === 0) prevAcct(); if (top === 'mainset' && fr % 3 === 0) drawCards(); if (top === 'coach' && fr % 3 === 0) coachTick(); TUTO.step(dt); if (VL.dlg) { dlgTick(dt); talkTick(dt); }
  if (G.state === 'pause') return;
  if (G.mixT < 1) { G.mixT = min(1, G.mixT + dt / (G.fin ? 4.5 : 3.4)); if (G.mixT >= 1 && G.from !== G.scene) { if (!G.fin) dropScene(G.from); G.from = G.scene; } }
  const M = MINI[G.mode]; if (G.state === 'mini' && M) { if (G.mode === 'pet' || !stack.length || VS.on || top === 'meetg' || top === 'result') { M.update(dt); } if (G.state !== 'mini') return; const g = ctx; g.setTransform(V.k, 0, 0, V.k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; M.draw(g); if (G.mode === 'pet') { hud(); if (fr % 4 === 0) drawPortrait(faceC, 'eu', myLook(), 128, idleFace(G.t, ''), G.t); } quality(raw); return; }
  if (G.state === 'play') {
    if (G.stop > 0) G.stop -= dt; else { let ts = 1; if (G.slow > 0) { G.slow -= dt; ts = COOP ? .8 : .32; } const d = dt * ts, n = ceil(d / .0112); if (IN.atk && G.mode !== 'vila') P.atkBuf = max(P.atkBuf || 0, .05); for (let i = 0; i < n && G.state === 'play'; i++) step(d / n); updParts(d); updFW(d); } if (G.state === 'mini') return;
    updCamera(dt); if (calm) G.shake = 0; const nx = G.scene + 1; if (!G.fin && G.mode === 'principal' && nx < 6 && !built[nx] && G.score > SCN[nx].at - 1500 && G.mixT >= 1) ensureScene(nx); if (!G.fin && G.mode === 'especial' && !built[5] && G.maxX > LEN * .75) ensureScene(5);
    const s = SCN[G.scene]; if (!G.fin && s.fw && chance(dt * s.fw * (G.mode === 'especial' ? 1.8 : 1))) firework(rand(V.w), rand(V.gy * .1, V.gy * .46), rand(.4, .85), { snd: chance(.6) ? .16 : 0, y0: V.gy * .8 }); quality(raw);
  } else { G.t += dt; updParts(dt); updFW(dt); }
  G.dt = dt; render(); if (G.snap > 0) { G.snap -= dt; if (G.snap <= 0) takeSnap(); }
  if (G.state === 'play') { hud(); if (fr % 4 === 0 && !G.fin) drawPortrait(faceC, HW(), HF(), 128, faceState(), G.t); if (G.fin && G.fin.tit && fr % 2 === 0) drawBigLogo($('#endlogo'), G.t); }
}
function quality(raw) { meas += raw; if (++slowF === 100) { const a = meas / 100; meas = slowF = 0; if (a > .027 && V.q > .55) { V.q = max(.55, V.q - .18); resize(); } } }
setInterval(() => { // coisas que mudam com o relógio
  DESP.vigia();
  const p = phase(); if (p !== lastPhase) { if (lastPhase && G.mode !== 'vila' && save.user) toast(p === 'show' ? 'O show da virada começou na vila!' : p === 'dia1' ? 'Feliz ano novo! Confira o Portal de Jogos.' : 'O modo de 01/01 foi encerrado.', 4600); if (p === 'depois' && G.mode === 'dia1' && G.state === 'mini') { toast('O modo de 01/01 foi encerrado.'); enterVila(); } lastPhase = p; }
  if (topScr() === 'portal' && (portalN = (portalN + 1) % 15) === 0) renderPortal(); if (DUO.wait && Date.now() - DUO.at > 120e3) { DUO.wait = 0; Net.cancelInvite(); $('#duom').textContent = 'O convite venceu sem resposta.'; drawMain(); }
}, 1000); let portalN = 0;
let rq; addEventListener('resize', () => { const k = V.k; resize(); clearTimeout(rq); rq = setTimeout(() => { bridgeC = null; IMP.map = null; if (abs(V.k / (built.k || k) - 1) > .3 && (!G.fin || G.fin.st === 'hug')) { const keep = G.fin ? [G.scene, G.fin.gs] : [G.scene, G.from]; resetScenes(); keep.forEach(i => ensureScene(i, 1)); built.k = V.k; } if (G.state === 'pause') { const s = G.state; G.state = G.was; const M = MINI[G.mode]; if (!M) render(); G.state = s; } }, 250); });

/* ---------- Início ---------- */
setCtl(); regChar('eu', newChar(), '#38bdf8'); resetPlayer(POS.portal[0]); P.y = POS.portal[1] + 16; $$('.cn').forEach(paintCoin); drawLogo($('#barlogo').getContext('2d'), 32, 32, 25); $$('.lg').forEach(c => drawLogo(c.getContext('2d'), c.width / 2, c.width / 2, c.width * .36)); for (const s of SCN.slice(1, 5)) { const b = document.createElement('b'); b.style.left = s.at / GOAL * 100 + '%'; $('#bar').append(b); } setMute(settings.mute);
(async () => {
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('900 60px Fraunces'), document.fonts.load('600 16px "Plus Jakarta Sans"')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : 0, acc = Net.init(), pics = loadImages(); await Promise.all([fonts, pics]); const a = await acc; built.k = V.k; buildVila(); G.state = 'menu'; G.mode = 'vila';
  if (Net.on && a) { Net.adopt(a); await afterLogin(); } else { const u = Net.want ? '' : lastAccount(); if (u) { useAccount(u); await afterLogin(); } else openAcct(); }
  $('#load').classList.add('off'); requestAnimationFrame(frame);
})();
