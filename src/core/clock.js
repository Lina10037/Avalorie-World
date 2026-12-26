/* ============================================================
   RELÓGIO DA VIRADA — sempre no horário de Brasília (UTC-3)
   ============================================================ */
const CLK = { off: 0, sim: 'real', simT: 0, simAt: 0, part: null, len: 0 };
const BRT = -3 * 3600e3, DAY = 86400e3;
const showLen = () => (CLK.len || CONFIG.SHOW_SECONDS) * 1000;
const wall = () => CLK.sim === 'real' ? Date.now() + CLK.off + BRT : CLK.simT + (Date.now() - CLK.simAt);
const wallDate = () => new Date(wall()); // usar somente getUTC*
function virada() { // meia-noite de referência: a próxima em dezembro, a última no resto do ano
  const d = wallDate(), y = d.getUTCFullYear() + (d.getUTCMonth() === 11 ? 1 : 0); return { year: y, t: wall() - Date.UTC(y, 0, 1) };
}
function phase() { const v = virada(); return v.t < 0 ? 'antes' : v.t < showLen() ? 'show' : v.t < DAY ? 'dia1' : 'depois'; }
const participated = () => CLK.part !== null ? CLK.part : save.showYear === virada().year;
const clockText = () => { const d = wallDate(); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
function countdown(ms) { const s = max(0, ceil(ms / 1000)), d = floor(s / 86400), h = floor(s / 3600) % 24, m = floor(s / 60) % 60; return d ? `${d}d ${h}h ${m}min` : h ? `${h}h ${m}min` : m ? `${m}min ${s % 60}s` : `${s}s`; }
function access(mode) { // estado de cada cartão do portal
  const p = phase(), v = virada();
  if (mode === 'especial') {
    if (p === 'antes') return { ok: 0, tag: 'Abre às 00:00', why: `Participe do show da virada na praça. Faltam ${countdown(-v.t)}.` };
    if (p === 'show' && participated()) return { ok: 0, tag: 'Abre no fim da música', why: `Você já garantiu o seu lugar! Abre em ${countdown(showLen() - v.t)}.` };
    if (participated()) return { ok: 1, tag: 'Liberado' };
    if (p === 'show') return { ok: 0, tag: 'Show ao vivo', why: 'O show começou! Vá até o Palco da Virada para participar e liberar.' };
    return { ok: 0, tag: 'Perdido nesta virada', why: 'Este modo abre só para quem participou do show das 00:00.' };
  }
  if (mode === 'dia_01_01') {
    if (p === 'antes') return { ok: 0, tag: 'Só em 01/01', why: `Abre depois do show da virada. Faltam ${countdown(showLen() - v.t)}.` };
    if (p === 'show') return { ok: 0, tag: 'Depois do show', why: `Abre em ${countdown(showLen() - v.t)}.` };
    if (p === 'dia1') return { ok: 1, tag: `Fecha em ${countdown(DAY - v.t)}` };
    return { ok: 0, tag: 'Encerrado', why: 'Este modo ficou aberto somente em 01/01.' };
  }
  return { ok: 1, tag: 'Aberto' };
}
const SIMS = { real: 'Real', '2359': '23:59', show: '00:00 (Durante o Show)', ok: 'Pós-Show (Participou)', perdeu: 'Pós-Show (Perdeu)', d1: '01/01 Ativo', d2: '02/01 Encerrado', d3: '03/01 faltando 40 segundos' };
/* O Painel ADM (relógio, clima e ensaio) só abre para a conta marcada no banco. */
const souAdm = () => CONFIG.TESTE_LOCAL === true || (Net.on && Net.admin === true);
function setSim(k) {
  if (!souAdm()) k = 'real';
  const y = (() => { const d = new Date(Date.now() + CLK.off + BRT); return d.getUTCFullYear() + (d.getUTCMonth() === 11 ? 1 : 0); })(), Y = Date.UTC(y, 0, 1);
  CLK.sim = k; CLK.simAt = Date.now(); CLK.part = null;
  CLK.simT = { real: 0, '2359': Y - 60e3, show: Y + 1500, ok: Y + showLen() + 5e3, perdeu: Y + showLen() + 5e3, d1: Y + 10 * 3600e3, d2: Y + DAY + 9 * 3600e3, d3: fimMs() - 40e3 }[k];
  if (k === 'ok') CLK.part = true; if (k === 'perdeu') CLK.part = false;
}
