/* ============================================================
   DUELOS NA SALA (Fut Avalorie e Duelo de Pipas)
   O convite só alcança quem está na mesma vila. O convite por @,
   com outra pessoa em qualquer lugar, é exclusivo do Jogo Principal.
   Quem convida calcula a partida; quem aceita manda os controles.
   ============================================================ */
const VSM = { fut: () => FUT, pipas: () => PIPA };
const VS = {
  on: 0, host: 1, u: '', id: '', modo: '', rin: {}, rt: 0, at: 0, st: null, nivel: 1, pend: null, q: 0,
  /* ----- tela de escolha ----- */
  tela(m) { this.modo = m; openScr('versus'); }, NIV: [['Tranquila', .55], ['Esperta', .78], ['Craque', 1]],
  ui() {
    const m = this.modo; $('#vst').textContent = MODES[m]; $('#vsn').replaceChildren(...this.NIV.map(([n], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-selected', this.nivel === i); b.onclick = () => { this.nivel = i; SF.ui(); this.ui(); }; return b; })); $('#vsv').textContent = `Suas vitórias: ${fmt((save.vit || {})[m] || 0)}`;
    const pv = !!VSM[m], L = pv ? [...Net.peers.values()].filter(p => Date.now() - p.at < 7000) : []; $('#vsp').style.display = pv ? '' : 'none'; $('#vsd').style.display = m === 'sinuca' ? '' : 'none'; $('#vspip').style.display = m === 'pipas' ? '' : 'none'; if (pv) $('#vsl').replaceChildren(...(L.length ? L.map(p => { const b = document.createElement('button'), c = document.createElement('canvas'), s = document.createElement('span'); b.type = 'button'; b.className = 'vsj'; c.width = c.height = 72; drawPortrait(c.getContext('2d'), '@' + p.u, 'proprio', 72, idleFace(1, ''), 1); s.textContent = this.pend && this.pend.u === p.u ? `Esperando @${p.u}...` : `Desafiar @${p.u}`; b.append(c, s); b.onclick = () => this.desafia(p.u); return b; }) : [Object.assign(document.createElement('p'), { className: 'hint', textContent: 'Ninguém mais nesta sala agora. Quando alguém entrar na vila, o nome aparece aqui.' })]));
  },
  /* ----- convite dentro da sala ----- */
  manda(d) { d.de = save.user; if (Net.ch) Net.ch.send({ type: 'broadcast', event: 'd', payload: d }); else if (!Net.on) Net.post({ k: 'vs', r: Net.room, d }); },
  desafia(u) { if (this.pend) return; const id = 'v' + Net.id + Date.now().toString(36); this.pend = { u, id, m: this.modo, t: Date.now() }; this.manda({ k: 'c', para: u, m: this.modo, id }); this.ui(); clearTimeout(this.q); this.q = setTimeout(() => { if (this.pend && this.pend.id === id) { this.pend = null; toast(`@${u} não respondeu.`); if (topScr() === 'versus') this.ui(); } }, 25000); },
  chega(d) {
    if (!d || d.para !== save.user || !HANDLE.test(d.de || '') || d.de === save.user || !/^v[a-z0-9]{6,40}$/.test(d.id || '')) return;
    if (d.k === 'c') { if (!VSM[d.m] || this.on || COOP || this.conv || G.mode !== 'vila' || SHOW.on || DESP.on || this.pend) return this.manda({ k: 'n', para: d.de, id: d.id }); this.conv = d; $('#dst2').textContent = `@${d.de} desafiou você`; $('#dsp2').textContent = `${MODES[d.m]}, um contra um, aqui na Vila #${Net.room}.`; if (HERO['@' + d.de]) drawPortrait($('#duelo canvas').getContext('2d'), '@' + d.de, 'proprio', 140, idleFace(1, ''), 1); $('#duelo').classList.add('on'); SF.bell(); clearTimeout(this.q2); this.q2 = setTimeout(() => this.responde(false), 22000); }
    if ((d.k === 'a' || d.k === 'n') && this.pend && this.pend.id === d.id && this.pend.u === d.de) { const p = this.pend; this.pend = null; clearTimeout(this.q); if (d.k === 'n') { toast(`@${d.de} não pode jogar agora.`); SF.no(); if (topScr() === 'versus') this.ui(); return; } this.comeca(p.m, p.id, d.de, 1); }
  },
  responde(ok) { const d = this.conv; this.conv = null; clearTimeout(this.q2); $('#duelo').classList.remove('on'); if (!d) return; this.manda({ k: ok ? 'a' : 'n', para: d.de, id: d.id }); if (ok) this.comeca(d.m, d.id, d.de, 0); },
  comeca(m, id, u, host) { if (G.mode === 'pet') PETG.close(); if (G.mode === 'baile') BAILE.solta(); leaveVila(); Object.assign(this, { on: 1, host, u, id, modo: m, rin: {}, st: null, at: performance.now() + 4000, rt: 0 }); const p = Net.peers.get(u); this.look = p ? p.look : 'proprio'; if (!HERO['@' + u]) regChar('@' + u, {}, '#38bdf8'); Net.openP2(id, d => this.pacote(d)); VSM[m]().open(); },
  pacote(d) { if (!d || typeof d !== 'object') return; this.at = performance.now(); if (d.x) return this.caiu(1); if (this.host && d.i) this.rin = { l: d.i.l ? 1 : 0, r: d.i.r ? 1 : 0, jump: d.i.j ? 1 : 0, atk: d.i.a ? 1 : 0, item: d.i.s ? 1 : 0, down: d.i.d ? 1 : 0, ax: num(d.i.x, -1, 1), ay: num(d.i.y, -1, 1), m: String(d.i.m || ''), n: String(d.i.n || '') }; if (!this.host && d.e) this.st = d.e; },
  pulso(dt, estado) { // chamado a cada quadro pela partida; true se o outro lado sumiu
    if (!this.on) return; if ((this.rt -= dt) <= 0) { this.rt = .05; if (this.host) Net.sendP2({ e: estado() }); else Net.sendP2({ i: { l: IN.l, r: IN.r, j: IN.jump, a: IN.atk, s: IN.item, d: IN.down, x: round(IN.ax * 100) / 100, y: round(IN.ay * 100) / 100, ...(this.extra || {}) } }); } if (performance.now() - this.at > 7000) this.caiu(0);
  },
  caiu(saiu) { if (!this.on) return; const u = this.u; this.fim(); toast(saiu ? `@${u} saiu da partida.` : `A conexão com @${u} caiu.`, 3600); VSM[this.modo]().abandono(); },
  fim(avisa) { if (!this.on) return; if (avisa) Net.sendP2({ x: 1 }); this.on = 0; setTimeout(() => { if (!this.on) Net.closeP2(); }, 300); },
  venceu(m) { save.vit = save.vit || {}; save.vit[m] = (save.vit[m] || 0) + 1; persist(); return save.vit[m]; }
};
/* controles de cada lado: 0 = quem está neste aparelho quando é o anfitrião */
const euIn = () => ({ l: IN.l, r: IN.r, jump: IN.jump, atk: IN.atk, item: IN.item, down: IN.down, ax: IN.ax, ay: IN.ay }), NADA = { l: 0, r: 0, jump: 0, atk: 0, item: 0, down: 0, ax: 0, ay: 0 };
const eixoX = i => clamp((i.r - i.l) || (abs(i.ax) > .14 ? i.ax : 0), -1, 1), eixoY = i => clamp((i.down - i.jump) || (abs(i.ay) > .14 ? i.ay : 0), -1, 1);
$('#dueloy').onclick = () => { audioInit(); VS.responde(true); }; $('#duelon').onclick = () => VS.responde(false);
