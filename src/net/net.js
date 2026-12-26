/* ============================================================
   REDE: Supabase (contas, recordes, Realtime) com plano B local
   Sem Supabase, abas do mesmo navegador conversam por BroadcastChannel.
   ============================================================ */
const ROOM_MAX = 12;
const ERR = { USUARIO_EXISTE: 'Esse @ já tem dono. Escolha outro ou toque em Entrar.', SENHA_CURTA: 'A senha precisa ter pelo menos 6 caracteres.', DADOS_INVALIDOS: 'Confira o @ e tente de novo.', MUITAS_TENTATIVAS: 'Muitas tentativas. Espere 15 minutos e tente de novo.', USUARIO_NAO_ENCONTRADO: 'Não achei esse @. Confira com a pessoa.', CONVITE_PARA_SI: 'Você não pode convidar a si mesmo.', CONVITE_VENCIDO: 'Esse convite já venceu.', FILA_CHEIA: 'A fila está cheia. Volte daqui a pouco.', MUITO_RAPIDO: 'Calma! Espere alguns segundos.', SEM_VAGA: 'As vilas estão lotadas agora.' };
const netMsg = e => { const m = String(e && e.message || e); for (const k in ERR) if (m.includes(k)) return ERR[k]; if (/anonymous/i.test(m)) return 'As contas ainda não foram liberadas. Tente de novo daqui a pouco.'; return 'Não consegui falar com o servidor. Tente de novo.'; };
const num = (v, a, b, d = 0) => Number.isFinite(v) ? clamp(v, a, b) : d;

const Net = {
  want: !!(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY), on: false, sb: null, id: Math.random().toString(36).slice(2, 10),
  room: 0, count: 1, full: 0, peers: new Map(), npcQ: { G: [], L: [] }, ch: null, bc: null, lastSave: '', onInvite: null, onAnswer: null, p2ch: null, onP2: null, lq: {},

  /* ----- início e conta ----- */
  async init() {
    try { this.bc = new BroadcastChannel('avalorie-world'); this.bc.onmessage = e => this.local(e.data); } catch (e) { this.bc = null; }
    if (!this.want) return null;
    try {
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'; s.onload = ok; s.onerror = () => no(new Error('biblioteca')); document.head.append(s); setTimeout(() => no(new Error('tempo')), 12000); });
      this.sb = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { storageKey: 'avalorie_auth' }, realtime: { params: { eventsPerSecond: 20 } } });
      const s = await this.sb.auth.getSession(); if (!s.data.session) { const r = await this.sb.auth.signInAnonymously(); if (r.error) throw r.error; }
      this.sb.auth.onAuthStateChange((_, q) => { this.token = q ? q.access_token : ''; }); { const q = await this.sb.auth.getSession(); this.token = q.data.session ? q.data.session.access_token : ''; }
      this.on = true; const t0 = Date.now(); this.rpc('server_now').then(t => { if (t) CLK.off = new Date(t).getTime() - (t0 + Date.now()) / 2; }).catch(() => {});
      return await this.rpc('my_account');
    } catch (e) { this.on = false; this.err = e; return null; }
  },
  async rpc(fn, args) { const r = await this.sb.rpc(fn, args); if (r.error) throw r.error; return r.data; },
  adopt(a) { // conta do servidor manda; o cache local só completa
    const p = a.progress || {}; DB = readDB(); const d = merge(merge(freshSave(), DB.acc[a.username]), p); Object.assign(d, { user: a.username, accent: a.accent, char: a.character && a.character.p ? cleanChar(a.character) : null, look: a.look, coins: a.coins, aurora: a.aurora_2027 ? 1 : 0, secrets: (a.secrets || []).filter(s => SECRETS.includes(s)), showYear: a.show_year || 0, pets: a.pets || {} });
    const loc = DB.acc[a.username]; if (loc && loc.char && (loc.vt || 0) > (p.vt || 0)) { // este aparelho tem um visual mais novo que não chegou ao servidor
      d.char = cleanChar(loc.char); d.accent = loc.accent; d.look = loc.look; d.vt = loc.vt; d.owned = { ...d.owned, ...loc.owned }; this.atrasado = 1; } d.best = { ...a.scores }; for (const [m, v] of Object.entries((loc || {}).best || {})) d.best[m] = max(v, d.best[m] || 0); DB.acc[a.username] = d; writeDB(); this.admin = a.is_admin === true; useAccount(a.username); for (const [m, v] of Object.entries(save.pending)) this.submit(m, v); this.watch(); if (this.atrasado) { this.atrasado = 0; this.salvaJa(); }
  },
  async create(u, pass, accent, char) { const a = await this.rpc('create_account', { p_username: u, p_password: pass, p_accent: accent, p_gender: char.p, p_character: char }); this.adopt(a); },
  async login(u, pass) { const a = await this.rpc('login_account', { p_username: u, p_password: pass }); if (!a) return false; this.adopt(a); return true; },
  async logout() { this.leave(); this.admin = false; if (this.on) { try { await this.rpc('logout_account'); } catch (e) { /* segue */ } } },
  queueSave() { if (!this.on || !save.user) return; clearTimeout(this.sq); this.sq = setTimeout(() => this.push(), 2500); },
  pacote() { const s = save; return { accent: s.accent, gender: s.char ? s.char.p : 'n', character: s.char || {}, look: s.look, coins: s.coins, secrets: s.secrets, pets: s.pets, progress: { hero: s.hero, fit: s.fit, owned: s.owned, lv: s.lv, fx: s.fx, fxOn: s.fxOn, cons: s.cons, sel: s.sel, petItems: s.petItems, pet: s.pet, dia: s.dia, vistos: s.vistos, petUso: s.petUso, peixes: s.peixes, vt: s.vt, vit: s.vit, carro: s.carro, pipas: s.pipas, pesca: s.pesca, time: s.time, temp: s.temp, taca: s.taca, mel: s.mel } }; },
  async push() {
    if (!this.on || !save.user) return; const b = this.pacote(), j = JSON.stringify(b);
    if (j === this.lastSave) return; try { await this.rpc('save_account', { p: b }); this.lastSave = j; this.falhas = 0; } catch (e) { this.falhas = (this.falhas || 0) + 1; if (this.falhas < 6) { clearTimeout(this.sq); this.sq = setTimeout(() => this.push(), 5000 * this.falhas); } }
  },
  async salvaJa() { clearTimeout(this.sq); await this.push(); },
  despede() { // fechando o jogo: manda o que faltou sem esperar a resposta
    if (!this.on || !save.user) return; const j = JSON.stringify(this.pacote()); if (j === this.lastSave) return; const t = this.token; if (!t) return; try { fetch(CONFIG.SUPABASE_URL + '/rest/v1/rpc/save_account', { method: 'POST', keepalive: true, headers: { apikey: CONFIG.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ p: JSON.parse(j) }) }).catch(() => {}); } catch (e) { /* o aparelho guarda e envia na próxima entrada */ }
  },
  async submit(mode, pts) { if (!this.on || pts <= 0 || CLK.sim !== 'real') return; const u = save.user; save.pending[mode] = max(save.pending[mode] || 0, pts); for (let i = 0; i < 3; i++) { try { await this.rpc('submit_score', { p_mode: mode, p_points: floor(pts) }); if (save.user === u && save.pending[mode] <= pts) delete save.pending[mode]; persist(); return; } catch (e) { if (!/MUITO_RAPIDO/.test(e.message || '')) { if (/PONTOS|FECHADO|PARTICIPOU/.test(e.message || '')) { delete save.pending[mode]; persist(); } return; } await new Promise(r => setTimeout(r, 4500)); } } },
  async showSong() { if (!this.on) return null; try { const r = await this.sb.storage.from('show').download('Janelas_da_Paz.mp3'); return r.error ? null : r.data; } catch (e) { return null; } }, // cofre: o servidor só entrega para o ADM ou perto da meia-noite
  async sendSong(f) { const r = await this.sb.storage.from('show').upload('Janelas_da_Paz.mp3', f, { upsert: true, contentType: 'audio/mpeg' }); if (r.error) throw r.error; },
  async despAudio() { if (!this.on) return null; for (const n of ['Despedida.mp3', 'Despedida.wav']) { try { const r = await this.sb.storage.from('show').download(n); if (!r.error && r.data && r.data.size > 2000) return r.data; } catch (e) { /* tenta o outro formato */ } } return null; },
  async despMarcas() { if (!this.on) return null; try { const r = await this.sb.storage.from('show').download('Despedida.json'); return r.error ? null : JSON.parse(await r.data.text()); } catch (e) { return null; } },
  async sendDesp(blob, ext, marcas) { const S = this.sb.storage.from('show'), up = async (n, b, t) => { const r = await S.upload(n, b, { upsert: true, contentType: t }); if (r.error) throw r.error; }; if (blob) { await up('Despedida.' + ext, blob, ext === 'mp3' ? 'audio/mpeg' : 'audio/wav'); const outro = ext === 'mp3' ? 'wav' : 'mp3'; const v = await S.download('Despedida.' + outro).catch(() => ({ error: 1 })); if (!v.error && v.data && v.data.size > 2000) await up('Despedida.' + outro, new Blob(['0'], { type: outro === 'mp3' ? 'audio/mpeg' : 'audio/wav' }), outro === 'mp3' ? 'audio/mpeg' : 'audio/wav'); } await up('Despedida.json', new Blob([JSON.stringify(marcas)], { type: 'application/json' }), 'application/json'); },
  async joinShow() { if (CLK.sim !== 'real') { CLK.part = true; return; } save.showYear = virada().year; persistNow(); if (this.on && CLK.sim === 'real') { try { await this.rpc('join_show'); } catch (e) { /* o servidor confere o horário */ } } },

  /* ----- ranking ----- */
  localRank(mode) { const d = readDB(), out = SIM.map(s => ({ u: s.u, p: mode === 'global' ? globalPts(SIM_SCORES[s.u]) : SIM_SCORES[s.u][mode], c: s.c })); if (save.user) d.acc[save.user] = save; for (const [u, a] of Object.entries(d.acc)) { const p = mode === 'global' ? globalPts(a.best) : (a.best || {})[mode] || 0; if (p > 0 && !out.some(o => o.u === u)) out.push({ u, p, c: a.char, a: a.accent }); } return out.sort((a, b) => b.p - a.p); },
  async ranking(mode) {
    if (!this.on) return this.localRank(mode); let q = this.sb.from(mode === 'global' ? 'global_ranking' : 'mode_ranking').select('username,accent,character,points'); if (mode !== 'global') q = q.eq('mode', mode); const r = await q.order('points', { ascending: false }).limit(50); if (r.error) throw r.error; const L = r.data.map(x => ({ u: x.username, p: x.points, c: x.character, a: x.accent })), mine = mode === 'global' ? globalPts(save.best) : save.best[mode] || 0; const me = L.find(x => x.u === save.user); if (me) me.p = max(me.p, mine); else if (mine > 0) L.push({ u: save.user, p: mine, c: save.char, a: save.accent }); return L.sort((a, b) => b.p - a.p);
  },

  /* ----- vila: salas de 12 ----- */
  async join(avoid) {
    this.unroom(); this.peers.clear(); this.npcQ = { G: [], L: [] };
    if (this.on) {
      try { const r = await this.rpc('join_villa', { p_avoid: avoid || null }); this.room = r.room; this.count = r.count; const n = r.room; this.ch = this.sb.channel('vila:' + n, { config: { broadcast: { self: false } } }).on('broadcast', { event: 's' }, m => this.peer(m.payload)).on('broadcast', { event: 'x' }, m => this.peers.delete(m.payload && m.payload.i)).on('broadcast', { event: 'd' }, m => VS.chega(m.payload)).on('postgres_changes', { event: '*', schema: 'public', table: 'npc_queue' }, () => this.npcPull()); this.ch.subscribe(); this.pt = setInterval(async () => { try { const q = await this.rpc('ping_villa'); if (!q) return this.join(); this.count = q.count; hudDirty = true; } catch (e) { /* sem rede por um instante */ } this.npcPull(); }, 12000); hudDirty = true; return; } catch (e) { toast(netMsg(e)); }
    }
    this.post({ k: 'hi' }); await new Promise(r => setTimeout(r, 160)); let n = 1; while (n === avoid || this.occ(n) >= ROOM_MAX) n++; this.room = n; hudDirty = true;
  },
  occ(n) { const now = Date.now(); if (this.full && n === 1) return ROOM_MAX; let c = this.bots(n); for (const p of this.all.values()) if (p.r === n && now - p.at < 6000) c++; return c; }, // sem contar você
  all: new Map(), bots: n => naSala(n).length,
  size() { return this.on ? min(ROOM_MAX, max(this.count, this.peers.size + 1) + VL.bots.length) : min(ROOM_MAX, this.occ(this.room) + 1); },
  unroom() { if (this.ch) { try { this.ch.send({ type: 'broadcast', event: 'x', payload: { i: save.user } }); this.sb.removeChannel(this.ch); } catch (e) { /* ok */ } this.ch = null; } clearInterval(this.pt); this.post({ k: 'bye' }); this.room = 0; },
  leave() { this.unroom(); this.peers.clear(); if (this.on) this.rpc('leave_villa').catch(() => {}); },
  sendState(s) { s.i = save.user; if (this.ch) this.ch.send({ type: 'broadcast', event: 's', payload: s }); else if (!this.on) this.post({ k: 'st', r: this.room, s }); },
  peer(s) { // dados de outro aparelho: valida tudo
    if (!s || !HANDLE.test(s.i || '') || s.i === save.user) return; let p = this.peers.get(s.i); if (!p) { if (this.peers.size >= ROOM_MAX - 1) return; p = { u: s.i, x: num(s.x, 0, PW, 700), y: num(s.y, 280, PH, 700), z: num(s.z, 0, 300), S: { t: 0, hx: 0, hy: 0, skirt: 0, cam: 0 }, ph: 0, pose: POSE.idle(0), face: 1, vx: 0 }; this.peers.set(s.i, p); hudDirty = true; }
    p.tx = num(s.x, 0, PW, p.x); p.ty = num(s.y, 280, PH, p.y); p.tz = num(s.z, 0, 300); p.v = num(s.v, -600, 600); p.u2 = num(s.u, -600, 600); p.w = num(s.w, -1500, 1500); p.face = s.f < 0 ? -1 : 1; p.air = s.a ? 1 : 0; p.emo = num(s.e, 0, 3); p.at = Date.now(); p.pet = PETS[s.p] ? s.p : ''; p.barco = s.b ? 1 : 0; let l = FITS[s.l] ? s.l : 'proprio'; if (l === 'equipe' && !this.tecnico(s.i)) l = 'proprio'; const ac = /^#[0-9a-f]{6}$/.test(s.o) ? s.o : '#38bdf8', ck = JSON.stringify(s.c) + ac; if (ck !== p.ck && ck.length < 600) { p.ck = ck; regChar('@' + s.i, s.c, ac); } p.look = l; p.ac = ac;
  },
  tec: new Map(), tecnico(u) { // o uniforme da equipe técnica só aparece em quem o servidor confirma
    if (!this.on) return true; if (!this.tec.has(u)) { if (this.tec.size > 60) this.tec.clear(); this.tec.set(u, false); this.rpc('equipe_tecnica', { p_user: u }).then(r => this.tec.set(u, r === true)).catch(() => {}); } return this.tec.get(u);
  },
  prune() { const now = Date.now(); for (const [k, p] of this.peers) if (now - p.at > 7000) { this.peers.delete(k); hudDirty = true; } },

  /* ----- NPC: um por vez, com fila ----- */
  async npcPull() { if (!this.on || !this.room) return; for (const n of ['G', 'L']) try { this.npcQ[n] = await this.rpc('npc_state', { p_npc: n }); } catch (e) { /* tenta depois */ } },
  async npcTalk(n) { if (this.on) { this.npcQ[n] = await this.rpc('npc_talk', { p_npc: n }); return this.npcQ[n]; } this.lput(this.room, n, save.user); this.post({ k: 'nq', r: this.room, n, u: save.user }); return this.npcList(n); },
  npcLeave() { if (this.on) { for (const n of ['G', 'L']) this.npcQ[n] = this.npcQ[n].filter(u => u !== save.user); this.rpc('npc_leave').catch(() => {}); return; } this.ldel(save.user); this.post({ k: 'nx', u: save.user }); },
  npcList(n) { if (this.on) return this.npcQ[n]; const k = this.room + n, now = Date.now(); this.lq[k] = (this.lq[k] || []).filter(e => now - e.t < (e.ms || 25000)); return this.lq[k].map(e => e.u); },
  lput(r, n, u, ms) { const k = r + n; for (const q in this.lq) if (q !== k) this.lq[q] = this.lq[q].filter(e => e.u !== u); const L = this.lq[k] = this.lq[k] || [], e = L.find(q => q.u === u); if (e) e.t = Date.now(); else if (L.length < 5) L.push({ u, t: Date.now(), ms }); },
  ldel(u) { for (const q in this.lq) this.lq[q] = this.lq[q].filter(e => e.u !== u); },

  /* ----- dupla por @ ----- */
  watch() { if (!this.on || this.wq) return; this.wq = setInterval(() => this.pullP2(), 6000); this.sb.channel('p2-' + this.id).on('postgres_changes', { event: '*', schema: 'public', table: 'p2_invites' }, () => this.pullP2()).subscribe(); this.pullP2(); },
  async pullP2() { if (!save.user) return; try { for (const i of await this.rpc('my_p2')) { const k = i.id + i.status; if (this.done.has(k)) continue; this.done.add(k); if (!i.mine && i.status === 'pendente' && this.onInvite) this.onInvite({ id: i.id, from: i.from_user, hero: i.to_hero, seed: i.seed }); if (i.mine && i.id === this.sent && (i.status === 'aceito' || i.status === 'recusado') && this.onAnswer) this.onAnswer(i.status === 'aceito', { id: i.id, seed: i.seed, peer: i.to_user }); } } catch (e) { /* tenta depois */ } },
  done: new Set(), sent: '',
  async invite(to, hero) { if (this.on) { this.sent = await this.rpc('invite_p2', { p_to: to, p_hero: hero }); return; } if (to === save.user) throw new Error('CONVITE_PARA_SI'); const id = this.id + Date.now().toString(36); this.sent = id; this.sentI = { id, to, seed: floor(Math.random() * 1e9) }; this.post({ k: 'inv', id, from: save.user, to, hero: hero === 'G' ? 'L' : 'G', seed: this.sentI.seed }); },
  async answer(i, ok) { if (this.on) return this.rpc('answer_p2', { p_id: i.id, p_accept: ok }); this.post({ k: 'ans', id: i.id, ok }); },
  cancelInvite() { if (this.on && this.sent) this.rpc('cancel_p2', { p_id: this.sent }).catch(() => {}); this.post({ k: 'cx', id: this.sent }); this.sent = ''; },
  openP2(id, cb) { this.closeP2(); this.p2id = id; this.onP2 = cb; if (this.on) { this.p2ch = this.sb.channel('p2:' + id, { config: { broadcast: { self: false } } }).on('broadcast', { event: 'g' }, m => this.onP2 && this.onP2(m.payload)); this.p2ch.subscribe(); } },
  sendP2(d) { if (this.p2ch) this.p2ch.send({ type: 'broadcast', event: 'g', payload: d }); else if (this.p2id && !this.on) this.post({ k: 'p2', id: this.p2id, d }); },
  closeP2() { if (this.p2ch) this.sb.removeChannel(this.p2ch); this.p2ch = null; this.p2id = ''; this.onP2 = null; },
  async finishP2(id, total) { if (this.on) return this.rpc('finish_p2', { p_id: id, p_total: floor(total) }); return floor(total / 2); },

  /* ----- BroadcastChannel ----- */
  post(m) { if (this.bc) { m.f = this.id; m.fu = save.user; try { this.bc.postMessage(m); } catch (e) { /* ok */ } } },
  local(m) {
    if (!m || m.f === this.id || this.on) return; const me = save.user;
    if (m.k === 'st' && m.s) { this.all.set(m.f, { r: m.r, at: Date.now() }); if (m.r === this.room) this.peer(m.s); else this.peers.delete(m.s.i); hudDirty = true; }
    if (m.k === 'hi' && this.room) this.post({ k: 'here', r: this.room }); if (m.k === 'here') this.all.set(m.f, { r: m.r, at: Date.now() }); if (m.k === 'bye') { this.all.delete(m.f); this.peers.delete(m.fu); hudDirty = true; }
    if (m.k === 'vs' && m.r === this.room) VS.chega(m.d); if (m.k === 'nq' && (m.n === 'G' || m.n === 'L')) this.lput(m.r, m.n, m.u); if (m.k === 'nx') this.ldel(m.u);
    if (m.k === 'inv' && m.to === me && this.onInvite) this.onInvite({ id: m.id, from: m.from, hero: m.hero === 'G' ? 'G' : 'L', seed: m.seed }); if (m.k === 'cx' && this.onCancel) this.onCancel(m.id);
    if (m.k === 'ans' && m.id === this.sent && this.sentI && this.onAnswer) this.onAnswer(!!m.ok, { id: m.id, seed: this.sentI.seed, peer: this.sentI.to }); if (m.k === 'p2' && m.id === this.p2id && this.onP2) this.onP2(m.d);
  }
};
