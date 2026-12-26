/* ============================================================
   MISSÕES DO DIA: três por dia, iguais para todos, e o presente diário
   ============================================================ */
const MISSOES = {
  kills: ['Derrote 15 inimigos no Jogo Principal', 15, 90], moedas: ['Junte 80 moedas no Jogo Principal', 80, 90], combo: ['Faça um combo de 12', 12, 110], pontos: ['Chegue a 8.000 pontos no Jogo Principal', 8000, 120], super: ['Solte 2 Explosões da Virada', 2, 110],
  corrida: ['Termine uma corrida', 1, 80], podio: ['Chegue entre os 3 primeiros na corrida', 1, 130], passa: ['Faça 12 ultrapassagens', 12, 100],
  comida: ['Alimente o seu pet 3 vezes', 3, 70], brinca: ['Brinque com o seu pet 2 vezes', 2, 70], petisco: ['Pegue 15 petiscos na Chuva de Petiscos', 15, 100], impostor: ['Jogue uma partida de Impostor', 1, 110], falas: ['Converse com a Gabriella e com o Luiz Fernando', 2, 60], canta: ['Cante no Palco da Virada', 1, 50], corredeira: ['Jogue a Corredeira de Avalorie', 1, 80], metros: ['Corra 600 metros na Corredeira', 600, 130], aquamoeda: ['Junte 60 moedas na Corredeira', 60, 100], salta: ['Dê 20 pulos na Corredeira', 20, 80], pesca: ['Faça uma pescaria', 1, 80], peixe: ['Pesque 4 peixes', 4, 100], baile: ['Chegue ao fim do Baile das Lanternas', 1, 100], ritmo: ['Acerte 40 lanternas perfeitas no Baile', 40, 120], lanternas: ['Ache 5 lanternas perdidas pelo mapa', 5, 100], bau: ['Ache o baú atrás da cachoeira', 1, 90],
  canal: ['Visite o Canal Avalorie pela estátua', 1, 60]
};
const PRESENTE = [40, 60, 80, 100, 130, 160, 250];
const MISS = {
  chave: () => wallDate().toISOString().slice(0, 10),
  dia() { // vira o dia no horário de Brasília
    const k = this.chave(), d = save.dia; if (d.k !== k) { const ontem = new Date(wall() - DAY).toISOString().slice(0, 10); save.dia = { k, p: {}, c: [], s: d.k === ontem && d.g ? (d.s % 7) + 1 : 1, g: 0, fg: 0, fl: 0 }; persist(); } return save.dia;
  },
  hoje() { const n = [...this.chave()].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7), R = rng(n), G1 = [['kills', 'moedas', 'combo', 'pontos', 'super'], ['corrida', 'podio', 'passa', 'impostor', 'corredeira', 'metros', 'aquamoeda', 'salta', 'baile', 'ritmo'], ['comida', 'brinca', 'petisco', 'falas', 'canta', 'canal', 'pesca', 'peixe', 'lanternas', 'bau']]; return G1.map(L => L[floor(R() * L.length)]); },
  add(k, n = 1, max1) { if (!save.user || CLK.sim !== 'real') return; const d = this.dia(); if (k === 'falaG' || k === 'falaL') { if (d[k === 'falaG' ? 'fg' : 'fl']) return; d[k === 'falaG' ? 'fg' : 'fl'] = 1; k = 'falas'; } if (!this.hoje().includes(k)) return; const [t, alvo] = MISSOES[k], a = d.p[k] || 0; if (a >= alvo) return; d.p[k] = min(alvo, max1 ? max(a, n) : a + n); if (d.p[k] >= alvo) { toast(`Missão cumprida: ${t}! Pegue a recompensa em Missões.`, 3600); SF.bell(); } this.selo(); persist(); },
  pronto() { const d = this.dia(); return (d.g ? 0 : 1) + this.hoje().filter(k => (d.p[k] || 0) >= MISSOES[k][1] && !d.c.includes(k)).length; },
  selo() { const n = this.pronto(), b = $('#missb'); b.textContent = n ? `Missões · ${n}` : 'Missões'; b.classList.toggle('tem', !!n); },
  ui() {
    const d = this.dia(), P0 = $('#presente'), L = $('#mlista'); P0.replaceChildren(...PRESENTE.map((v, i) => { const e = document.createElement('div'), feito = i + 1 < d.s || (i + 1 === d.s && d.g); e.className = 'dia' + (feito ? ' ok' : i + 1 === d.s ? ' hoje' : ''); e.innerHTML = `<small>Dia ${i + 1}</small><b>${feito ? '✓' : v}</b>`; return e; }));
    const pg = document.createElement('button'); pg.className = 'btn main'; pg.textContent = d.g ? 'Presente de hoje já é seu' : `Pegar o presente de hoje: ${PRESENTE[d.s - 1]} moedas`; pg.disabled = !!d.g; pg.onclick = () => { d.g = 1; addCoins(PRESENTE[d.s - 1]); SF.portal(); this.ui(); }; P0.append(pg);
    L.replaceChildren(...this.hoje().map(k => { const [t, alvo, pr] = MISSOES[k], a = d.p[k] || 0, ok = a >= alvo, c = d.c.includes(k), e = document.createElement('article'); e.className = 'mis' + (c ? ' ok' : ''); e.innerHTML = `<div><b></b><i><u style="width:${min(100, a / alvo * 100)}%"></u></i><small>${fmt(a)} de ${fmt(alvo)}</small></div>`; e.querySelector('b').textContent = t; const b = document.createElement('button'); b.className = 'btn ' + (ok && !c ? 'main' : 'soft'); b.textContent = c ? 'Recebido' : `${pr} moedas`; b.disabled = !ok || c; b.onclick = () => { d.c.push(k); addCoins(pr); SF.buy(); if (d.c.length === 3) { addCoins(200); toast('Três de três! Bônus de 200 moedas.', 3600); SF.portal(); } this.ui(); }; e.append(b); return e; }));
    $('#mhint').textContent = d.c.length === 3 ? 'Você fez tudo hoje! Amanhã tem mais.' : 'Complete as três e ganhe mais 200 moedas. As missões mudam à meia-noite.'; this.selo(); persist();
  }
};
