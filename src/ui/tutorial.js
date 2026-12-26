/* ============================================================
   TUTORIAL: Gabriella e Luiz Fernando mostram a vila e cada jogo
   ============================================================ */
const PASSOS = () => [
  ['G', `Oi, @${save.user}! Eu sou a Gabriella. Que bom que você veio passar a virada com a gente!`],
  ['L', 'E eu sou o Luiz Fernando! Fica comigo um minutinho que eu te mostro tudo.'],
  ['L', isTouch ? 'Primeiro, vamos andar. Arraste o direcional da esquerda, ou toque no chão para onde quer ir.' : 'Primeiro, vamos andar. Use W A S D, as setas, ou clique no chão para onde quer ir.', 'andar'],
  ['G', isTouch ? 'Isso! Agora pula comigo: toque na seta para cima, ali na direita.' : 'Isso! Agora pula comigo: aperte Espaço.', 'pular'],
  ['L', 'Boa! Agora vem até a estátua, no meio da praça. É só seguir a seta!', 'estatua'],
  ['G', 'O arco azul brilhando é o Portal de Jogos. É por ele que você entra em todos os jogos. Tem aventura, corredeira, baile, pescaria, corrida, pets e até um impostor.'],
  ['L', 'Jogando você ganha moedas. Nas barracas dá para comprar trajes, melhorias e comida para o seu pet.'],
  ['G', 'No botão Missões, lá em cima, tem um presente todo dia e três desafios novos. Não esquece de pegar!'],
  ['L', 'E dá para explorar! Suba a estrada até o castelo, pegue o barco no píer e procure dez lanternas perdidas por dia.'],
  ['L', 'E esta estátua somos nós! A placa dela abre o nosso canal no YouTube. Passa lá!'],
  ['G', 'Na noite de 31 de dezembro, à meia-noite, eu canto no Palco da Virada. Quero ver você na primeira fila!'],
  ['L', 'Fechou! Toma 100 moedas para começar bem. A vila é toda sua!', 'fim']
];
const TUTO = {
  on: 0, i: 0,
  start(de) { if (G.mode !== 'vila') return; this.on = 1; this.de = de; this.i = 0; this.L = PASSOS(); this.x0 = null; $('#tuto').classList.add('on'); document.body.classList.add('tut'); this.mostra(); },
  mostra() { const [q, t, a] = this.L[this.i]; this.q = q; this.t = t; this.n = 0; this.a = a; this.ok = 0; $('#tun').textContent = HERO[q].name; $('#tut').textContent = ''; $('#tuok').style.display = a && a !== 'fim' ? 'none' : ''; $('#tuok').textContent = a === 'fim' ? 'Vamos lá!' : 'Continuar'; this.x0 = [P.x, P.y]; $('#tuto').classList.toggle('esq', q === 'L'); },
  prox() { SF.ui(); if (this.n < this.t.length && !this.a) { this.n = this.t.length; return; } if (++this.i >= this.L.length) return this.fim(1); this.mostra(); },
  fim(ok) { if (!this.on) return; this.on = 0; $('#tuto').classList.remove('on'); document.body.classList.remove('tut'); const novo = !save.vistos.vila; save.vistos.vila = 1; if (novo && ok) { addCoins(100); SF.buy(); toast('Você ganhou 100 moedas!'); } persist(); },
  step(dt) {
    if (!this.on) return; if (G.mode !== 'vila' || SHOW.on) return this.fim(0); const n = min(this.t.length, this.n + dt * 40); if (floor(n) !== floor(this.n)) { $('#tut').textContent = this.t.slice(0, floor(n)); if (floor(n) % 3 === 0) SF.voice(this.q); } this.n = n;
    const F = idleFace(G.t, ''); F.open = n < this.t.length ? abs(sin(G.t * 17)) : 0; if (fr % 2 === 0) { const g = $('#tuf').getContext('2d'); if (IMG.gabi.ok) retrato(g, this.q, 200, F); else drawPortrait(g, this.q, 'gala', 200, F, G.t); }
    if (this.a === 'andar' && hypot(P.x - this.x0[0], P.y - this.x0[1]) > 46) this.feito(); if (this.a === 'pular' && !P.ground) this.feito(); if (this.a === 'estatua' && pd(POS.estatua, P.x, P.y) < 84) this.feito();
  },
  feito() { this.a = ''; SF.item(); festa(P.x, P.y - 60, 16); setTimeout(() => { if (!this.on) return; this.n = this.t.length; this.prox(); }, 350); },
  seta(g) { // mostra para onde ir
    if (!this.on || this.a !== 'estatua') return; { const dx = POS.estatua[0] - P.x, dy = POS.estatua[1] - P.y, a = atan2(dy, dx), r = 46 + sin(G.t * 6) * 5; g.save(); g.translate(P.x + cos(a) * r, P.y - 30 + sin(a) * r); g.rotate(a); g.beginPath(); g.moveTo(15, 0); g.lineTo(-9, -12); g.lineTo(-3, 0); g.lineTo(-9, 12); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#4a2c0c'; g.stroke(); g.fillStyle = PAL.gold; g.fill(); g.restore(); } const x = POS.estatua[0], y = POS.estatua[1] - 62 + sin(G.t * 5) * 7; g.save(); g.fillStyle = PAL.gold; g.strokeStyle = '#4a2c0c'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x - 18, y + 4); g.lineTo(x - 8, y + 4); g.lineTo(x - 8, y - 16); g.lineTo(x + 8, y - 16); g.lineTo(x + 8, y + 4); g.lineTo(x + 18, y + 4); g.closePath(); g.stroke(); g.fill(); g.restore(); glow(g, x, y, 44, '#ffe39a', .7);
  }
};
$('#tuok').onclick = () => TUTO.prox(); $('#tuskip').onclick = () => { SF.ui(); TUTO.fim(0); };

/* ---------- Antes de cada jogo, na primeira vez ---------- */
const COACH = {
  principal: ['L', 'Eu corro com você!', 'A Jornada da Virada', () => [isTouch ? 'Direcional para correr, seta para pular (toque de novo no ar para pulo duplo).' : 'A e D para correr, Espaço para pular (de novo no ar para pulo duplo).', isTouch ? 'A estrela ataca. Acerte vários seguidos para fazer combo.' : 'F ou Enter ataca. Acerte vários seguidos para fazer combo.', isTouch ? 'Quando o raio brilhar, toque nele: é a Explosão da Virada!' : 'Quando a barra de baixo encher, aperte R: é a Explosão da Virada!', 'Combo de 15 liga a Febre: pontos em dobro por alguns segundos.', 'Chegue a 25.000 pontos para atravessar a ponte.']],
  especial: ['G', 'Essa fase é o meu presente para você.', 'Especial de Final de Ano', () => ['É uma fase só, e o caminho é longo.', 'Chegue até a ponte. Tem alguém me esperando lá.']],
  corrida: ['L', 'Eu narro, você acelera!', 'Corrida de Avalorie', () => [isTouch ? 'Direcional para virar. Segure a seta para o turbo.' : 'A e D para virar. Segure Espaço para o turbo.', 'São sete rivais. Quanto melhor a sua posição, mais moedas.', 'Moedas enchem o turbo. As setas amarelas dão um empurrão.', 'Passe na rampa para voar por cima de tudo e ganhar bônus.']],
  dia_01_01: ['G', 'Vamos ver o primeiro sol do ano?', 'Voo do Primeiro Sol', () => [isTouch ? 'Use o direcional para levar o balão.' : 'Use as setas para levar o balão.', 'Pegue os desejos em sequência: cada um vale mais que o anterior.', 'A estrela dourada puxa os desejos e protege você por alguns segundos.', 'Fuja das nuvens de cara feia!']],
  pet: ['G', 'Eu te ajudo a cuidar do seu bichinho.', 'Cantinho Pet', () => ['A comida é comprada no Mercadinho com as suas moedas. Tem 14 tipos!', 'Cada pet tem uma comida preferida, que rende muito mais carinho.', 'Com carinho ele sobe de nível, aprende truques e dá prêmios.', 'Sem moedas? Jogue a Chuva de Petiscos.']],
  corredeira: ['L', 'Uma onda escapou da cachoeira. Corre comigo!', 'Corredeira de Avalorie', () => [isTouch ? 'Deslize para os lados para trocar de passarela, para cima para pular e para baixo para deslizar.' : 'A e D trocam de passarela, Espaço pula, S desliza.', 'Suba nos coretos pela rampa: em cima deles tem moedas.', 'Um tropeço chama a onda para perto. Dois seguidos e ela pega você.', 'Junte as letras de AVALORIE para multiplicar os pontos.']],
  baile: ['G', 'Dança comigo no ritmo da nossa música!', 'Baile das Lanternas', () => [isTouch ? 'São quatro colunas. Toque na coluna quando a lanterna chegar ao círculo.' : 'São quatro colunas: A, S, K e L, ou as setas.', 'Quanto mais no tempo, mais pontos.', 'Acertos seguidos acendem o castelo. Se a luz acabar, o baile para.']],
  pesca: ['G', 'Eu conheço esse lago desde pequena. Vem!', 'Pescaria do Lago', () => ['Lance quando a barra estiver cheia: longe ficam os peixes raros.', 'Espere a boia afundar e toque na hora.', 'Segure e solte para manter a faixa em cima do peixe até puxar.', 'São onze tipos para o álbum. O Aurora do Lago quase ninguém viu!']],
  fut: ['L', 'Eu nunca perdi na arena. Tá, perdi. Muito.', 'Fut Avalorie', () => [isTouch ? 'Direcional para correr e seta para pular ou cabecear.' : 'A e D para correr, Espaço para pular ou cabecear.', isTouch ? 'Segure a estrela para carregar o chute. Toque rápido dá um chapéu!' : 'Segure F para carregar o chute. Toque rápido dá um chapéu!', isTouch ? 'O botão com setas é o drible: passa pelo rival, mas gasta fôlego.' : 'Shift é o drible: passa pelo rival, mas gasta fôlego.', 'Para jogar com outra pessoa, as duas precisam estar na mesma vila.']],
  ascensao: ['G', 'Lá em cima eu me sinto flutuando de verdade!', 'Ascensão da Gravidade', () => [isTouch ? 'Direcional para os lados. A seta pula, e de novo no ar para o pulo duplo.' : 'A e D para os lados. Espaço pula, e de novo no ar para o pulo duplo.', 'Segure o pulo para subir mais.', 'A cada faixa a gravidade muda. Nas rajadas, espere o vento passar.', 'Saindo por um lado, você volta pelo outro. E fuja da névoa!']],
  morro: ['L', 'Eu dirijo assim: acelero e rezo!', 'Subida do Morro', () => [isTouch ? 'O pedal da direita acelera e o da esquerda freia.' : 'D acelera e A freia.', 'A gasolina não para de cair. Encha nos postos e pegue os galões.', 'Rápido demais na lombada, o jipe vira. Solte o pé!', 'No ar, os pedais giram o jipe. Mortal completo vale bônus.', 'No fim, use as moedas na oficina: motor, pneus e tanque.']],
  pipas: ['G', 'A minha pipa azul nunca foi cortada. Ainda!', 'Duelo de Pipas', () => [isTouch ? 'O direcional guia a pipa, junto com o vento.' : 'WASD guia a pipa, junto com o vento.', isTouch ? 'Quando as linhas cruzarem, toque na estrela no brilho dourado.' : 'Quando as linhas cruzarem, aperte F no brilho dourado.', isTouch ? 'O botão com setas esquiva do corte.' : 'Shift esquiva do corte.', 'Aqui o corte é mágico. Na vida real, cerol e linha cortante são proibidos e machucam muito.']],
  sinuca: ['L', 'Eu miro numa e acerto outra. É técnica.', 'Sinuca de Avalorie', () => ['Arraste na mesa para mirar. A linha mostra para onde a bola vai.', 'Puxe a barra de força para baixo e solte.', 'O ponto na bolinha branca dá efeito: em cima ela segue, embaixo ela volta.', 'Derrube as suas sete e, por último, a 8. Se a 8 cair antes, perde!']],
  impostor: ['L', 'Alguém aqui está atrapalhando a minha gravação...', 'Quem é o Impostor?', () => ['Faça as tarefas marcadas no estúdio.', 'Se vir algo estranho, chame a reunião da claquete e vote.', 'Se o impostor for você, disfarce bem!']]
};
function coach(m, segue) { // mostra só na primeira vez
  if (save.vistos[m] || !COACH[m]) return segue(); const [q, t, tit, L] = COACH[m]; $('#con').textContent = HERO[q].name; $('#cot').textContent = t; $('#cotit').textContent = tit; $('#col').replaceChildren(...L().map(x => { const e = document.createElement('li'); e.textContent = x; return e; })); coach.q = q; $('#cook').onclick = () => { audioInit(); SF.ui(); save.vistos[m] = 1; persist(); stack = stack.filter(s => s !== 'coach'); showTop(); segue(); }; openScr('coach');
}
function coachTick() { const F = idleFace(G.t, 'happy'); if (IMG.gabi.ok) retrato($('#cof').getContext('2d'), coach.q, 260, { ...F, mood: '', open: abs(sin(G.t * 3)) > .8 ? .3 : 0 }); else drawPortrait($('#cof').getContext('2d'), coach.q, 'gala', 260, F, G.t); }
