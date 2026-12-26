/* ============================================================
   CONTROLES: PC (teclado + mouse) e Mobile (direcional + botões)
   ============================================================ */
function setCtl() { const t = settings.ctl === 'mobile' || (settings.ctl === 'auto' && hasTouch); isTouch = t; releaseAll(); resize(); }
const KEY = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump', KeyS: 'down', ArrowDown: 'down', KeyF: 'atk', Enter: 'atk', NumpadEnter: 'atk', KeyJ: 'atk', KeyE: 'use', ShiftLeft: 'item', ShiftRight: 'item', KeyQ: 'swap', KeyR: 'esp' }, held = new Set(), tch = { l: 0, r: 0, jump: 0, down: 0, atk: 0, item: 0 };
const sync = () => { for (const k in tch) IN[k] = [...held].some(c => KEY[c] === k) || tch[k] ? 1 : 0; IN.up = held.has('KeyW') || held.has('ArrowUp') ? 1 : 0; };
function releaseAll() { held.clear(); for (const k in tch) tch[k] = 0; IN.ax = IN.ay = 0; JOY.id = null; JOY.nub.style.transform = ''; sync(); $$('.tb').forEach(b => b.classList.remove('on')); }
const active = () => (G.state === 'play' || G.state === 'mini') && !stack.length;
addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.code !== 'Escape') return;
  if (DESP.on) { if (e.code === 'Escape' && DESP.re) ACT.dsai(); if (e.code === 'KeyM' && !e.repeat) ACT.mute(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (SHOW.on) SHOW.close(); else if (TK) closeTask(); else if (VL.dlg) closeDlg(); else if (active()) pause(); else if (stack.length && !['acct', 'over', 'result', 'meetg'].includes(topScr())) closeScr(); else if (topScr() === 'acct' && AC.edit) closeScr(); return; }
  if (e.code === 'KeyM' && !e.repeat) ACT.mute(); if (!active() || TK) return; const k = KEY[e.code]; if (!k) return; if (VL.dlg) { if (k === 'use' && !e.repeat) { e.preventDefault(); closeDlg(); } return; } e.preventDefault(); if (e.repeat || held.has(e.code)) return; held.add(e.code); sync(); audioInit();
  if (k === 'jump' && (G.mode !== 'vila' || e.code === 'Space')) press.jump(); if (k === 'atk') { press.attack(); if (G.state === 'mini') P.atkBuf = .15; } if (k === 'item') press.item(); if (k === 'esp') explosao(); if (k === 'swap' && G.mode === 'principal') swapItem(); if (k === 'use') { if (G.mode === 'vila') interact(); else if (G.mode === 'imp') IMP.act(); else if (G.mode === 'principal' || G.mode === 'especial') { P.cheerT = 1; } }
});
addEventListener('keyup', e => { if (held.delete(e.code)) sync(); });
addEventListener('blur', () => { releaseAll(); if (active() && !G.fin && G.mode !== 'vila' && !COOP && !VS.on && G.mode !== 'pet') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { persistNow(); Net.despede(); if (active() && !G.fin && G.mode !== 'vila' && !COOP && !VS.on) pause(); if (AU.ctx) AU.ctx.suspend().catch(() => {}); if (SONG.el) SONG.el.pause(); if (BASE.el) BASE.el.pause(); } else { if (AU.ctx) AU.ctx.resume().catch(() => {}); if (SONG.on && !SHOW.parado) songPlay(SHOW.now()); } });
addEventListener('pagehide', () => { persistNow(); Net.despede(); Net.post({ k: 'bye' }); });
function swapItem() { const L = ['shield', 'coffee', 'battery']; save.sel = L[(L.indexOf(save.sel) + 1) % 3]; SF.ui(); hudDirty = true; persist(); toast(ITEMS[save.sel].name + ` · ${save.cons[save.sel]}`, 1300); }

/* Direcional analógico: a velocidade acompanha a distância do polegar */
const JOY = { id: null, el: $('#joy'), nub: $('#joy i') };
function joyMove(e) { const b = JOY.el.getBoundingClientRect(), R = b.width / 2 - 14; let x = (e.clientX - b.left - b.width / 2) / R, y = (e.clientY - b.top - b.height / 2) / R; const l = hypot(x, y); if (l > 1) { x /= l; y /= l; } IN.ax = x; IN.ay = abs(y) < .14 ? 0 : y; tch.down = y > .78 && abs(x) < .5 ? 1 : 0; JOY.nub.style.transform = `translate(${x * R * .72}px,${y * R * .72}px)`; sync(); }
JOY.el.addEventListener('pointerdown', e => { e.preventDefault(); audioInit(); if (JOY.id !== null) return; JOY.id = e.pointerId; try { JOY.el.setPointerCapture(e.pointerId); } catch (_) { /* ok */ } joyMove(e); }); JOY.el.addEventListener('pointermove', e => { if (e.pointerId === JOY.id) joyMove(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) JOY.el.addEventListener(n, e => { if (e.pointerId !== JOY.id) return; JOY.id = null; IN.ax = IN.ay = 0; tch.down = 0; JOY.nub.style.transform = ''; sync(); });
function hold(el, k, fn) { const pid = new Set(); el.addEventListener('pointerdown', e => { e.preventDefault(); audioInit(); try { el.setPointerCapture(e.pointerId); } catch (_) { /* ok */ } pid.add(e.pointerId); el.classList.add('on'); if (k) { tch[k] = 1; sync(); } fn(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, e => { if (pid.delete(e.pointerId) && !pid.size) { el.classList.remove('on'); if (k) { tch[k] = 0; sync(); } } }); }
hold($('#tjump'), 'jump', press.jump); hold($('#tatk'), 'atk', () => { press.attack(); if (G.state === 'mini') P.atkBuf = .15; }); hold($('#tesp'), '', explosao); hold($('#item'), '', press.item); hold($('#tdri'), 'item', () => {}); hold($('#pfr'), 'l', () => {}); hold($('#pac'), 'r', () => {}); hold($('#swap'), '', swapItem);
$$('#fabas button').forEach(b => b.onclick = () => { SF.ui(); FTELA.aba(b.dataset.f); });
/* Tocar ou clicar no chão da vila para andar */
canvas.addEventListener('pointermove', e => { if (G.mode === 'pet' && PETG.jogo && !stack.length) PETG.tap(e.clientX); if (G.mode === 'sinuca' && e.buttons && SIN.toc && active()) SIN.aponta(e.clientX, e.clientY); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { SIN.toc = 0; SIN.larga(); });
canvas.addEventListener('pointerdown', e => { audioInit(); if (DESP.on || SHOW.on || !active() || VL.dlg) return; if (G.mode === 'pet') return PETG.tap(e.clientX); if (G.mode === 'sinuca') { SIN.toc = 1; return SIN.aponta(e.clientX, e.clientY, 1); } if (G.mode !== 'vila' || !settings.tap) return; vilaTap(e.clientX, e.clientY); });
for (const n of ['gesturestart', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(n, e => { if (!/INPUT|SELECT/.test(e.target.tagName)) e.preventDefault(); }, { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !(e.target.closest && e.target.closest('.screen,#petlist,#dbox'))) e.preventDefault(); }, { passive: false });
