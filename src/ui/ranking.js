/* ============================================================
   MURAL DE RANKINGS
   ============================================================ */
let rankTab = 'global', rankReq = 0;
const RTABS = { global: 'Global', principal: 'Jogo Principal', especial: 'Especial Final de Ano', dia_01_01: '01/01', corrida: 'Corrida', pet: 'Pet', impostor: 'Impostor', corredeira: 'Corredeira', baile: 'Baile', pesca: 'Pescaria', fut: 'Fut', ascensao: 'Ascensão', morro: 'Morro', pipas: 'Pipas', sinuca: 'Sinuca', melodia: 'Melodia' };
async function renderRank() {
  $('#rtabs').replaceChildren(...Object.entries(RTABS).map(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === rankTab); b.onclick = () => { rankTab = k; SF.ui(); renderRank(); }; return b; }));
  const q = ++rankReq; let st = rankTab === 'global' ? 'O Global soma seus recordes em todos os jogos e divide por 10.' : 'Vale o seu melhor resultado.', L; if (Net.on) $('#rkst').textContent = 'Buscando o ranking...'; try { L = await Net.ranking(rankTab); } catch (e) { L = Net.localRank(rankTab); st = 'Sem conexão com o ranking online. Mostrando o deste aparelho.'; } if (q !== rankReq) return;
  const el = (t, v, c) => { const e = document.createElement(t); e.textContent = v; if (c) e.className = c; return e; }, face = r => { const id = 'rk_' + r.u; regChar(id, r.u === save.user ? save.char : r.c, r.a); const c = document.createElement('canvas'); c.width = c.height = 88; drawPortrait(c.getContext('2d'), id, 'proprio', 88, idleFace(1, ''), 1); return c; };
  $('.pod').replaceChildren(...[1, 0, 2].filter(i => L[i]).map(i => { const d = document.createElement('div'); if (L[i].u === save.user) d.className = 'me'; d.append(el('em', ['🥇', '🥈', '🥉'][i]), face(L[i]), el('b', '@' + L[i].u), el('strong', fmt(L[i].p))); return d; }));
  const li = (r, i) => { const e = document.createElement('li'), m = document.createElement('div'); if (r.u === save.user) e.className = 'me'; m.append(face(r), el('b', '@' + r.u)); e.append(el('i', i + 1), m, el('strong', fmt(r.p))); return e; }; $('.rk').replaceChildren(...L.slice(3, 10).map((r, i) => li(r, i + 3))); const me = L.findIndex(r => r.u === save.user); if (me >= 10) $('.rk').append(li(L[me], me)); $('#rkst').textContent = me < 0 ? st + ' Jogue para entrar na lista.' : st;
}
