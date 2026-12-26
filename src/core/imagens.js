/* ============================================================
   IMAGENS DO PROJETO
   As originais ficam intactas em public/assets/. Em derivados/ estão
   a vila sem as pessoas, as versões de sol e chuva e os recortes.
   ============================================================ */
const IMG = {}, IMGS = { noite: 'vila-noite.jpg', sol: 'vila-sol.jpg', chuva: 'vila-chuva.jpg', ceu: 'ceu.webp', agua: 'agua.webp', cascata: 'cascata.webp', gabi: 'gabriella.webp', luiz: 'luiz.webp', rostos: 'rostos.webp', cabelos: 'cabelos.webp', roupas: 'roupas.webp', itens: 'itens.webp', casario: 'casario.webp', balaustrada: 'balaustrada.webp', fluxo: 'fluxo.webp' };
const loadImages = () => Promise.all(Object.entries(IMGS).map(([k, f]) => new Promise(ok => { const i = IMG[k] = new Image(); i.onload = () => { i.ok = 1; ok(); }; i.onerror = ok; i.src = 'public/assets/derivados/' + f; })));
const PW = 1344, PH = 756; // tamanho da pintura da vila
