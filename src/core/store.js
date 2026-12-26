/* ============================================================
   CONTA E PROGRESSO NESTE APARELHO
   Uma entrada por @usuario. Com o Supabase ligado, vira cache.
   ============================================================ */
const SAVE_KEY = 'avalorie_world_v1';
const START_COINS = 150;
const HANDLE = /^[a-z0-9][a-z0-9._]{1,16}[a-z0-9]$/;
const cleanHandle = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^@+/, '').replace(/\s+/g, '_').replace(/[^a-z0-9._]/g, '').slice(0, 18);
const SECRETS = ['boina', 'oculosd', 'cachecol', 'rua', 'moedas', 'emblema', 'reliquia', 'ovo'];
const MODES = { principal: 'Jogo Principal', especial: 'Especial de Final de Ano', dia_01_01: 'Voo do Primeiro Sol', corrida: 'Corrida de Avalorie', pet: 'Cantinho Pet', impostor: 'Quem é o Impostor?', corredeira: 'Corredeira de Avalorie', baile: 'Baile das Lanternas', pesca: 'Pescaria do Lago', fut: 'Fut Avalorie', ascensao: 'Ascensão da Gravidade', morro: 'Subida do Morro', pipas: 'Duelo de Pipas', sinuca: 'Sinuca de Avalorie', melodia: 'Salto da Melodia' };

const freshSave = () => ({
  user: '', accent: '#38bdf8', char: null, look: 'proprio',
  hero: 'G', coins: START_COINS, fit: 'classico', owned: { classico: 1 },
  lv: { heart: 0, power: 0, drone: 0, magnet: 0, shoes: 0 },
  fx: { trail: 0, rainbow: 0, neon: 0 }, fxOn: { trail: 0, rainbow: 0, neon: 0 },
  cons: { shield: 0, coffee: 0, battery: 0, ticket: 0 }, sel: 'shield',
  petItems: { racao: 0, sabonete: 0, bolinha: 0, caminha: 0, lacinho: 0, coleira: 0 },
  dia: { k: '', p: {}, c: [], s: 0, g: 0 }, vistos: {}, petUso: { roupa: '', truque: 0 }, peixes: {},
  amigo: { n: '', g: '' }, pipas: { sel: 'losango', linha: 'comum', ceu: 'tarde', tem: {} }, pesca: { v: 0, l: 0, i: 0 }, time: null, temp: null, taca: 0, mel: { m: 'teclas', t: 'piano' }, vt: 0, vit: {}, carro: { m: 0, p: 0, t: 0 },
  secrets: [], aurora: 0, showYear: 0, pets: {}, pet: '', best: {}, pending: {}
});
const freshSet = () => ({ mute: 0, ctl: 'auto', tap: 1 });
let save = freshSave(), settings = freshSet(), DB = { last: '', acc: {}, set: null };

function merge(base, raw) { for (const k in base) if (raw && raw[k] !== undefined && raw[k] !== null) base[k] = (typeof base[k] === 'object' && base[k] && !Array.isArray(base[k])) ? Object.assign(base[k], raw[k]) : raw[k]; return base; }
function readDB() { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d && d.acc) return { last: d.last || '', acc: d.acc, set: d.set || null }; } catch (e) { /* sem armazenamento: segue na memória */ } return DB; }
function writeDB() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(DB)); } catch (e) { /* idem */ } }
DB = readDB(); settings = merge(freshSet(), DB.set);
function useAccount(u) { DB = readDB(); save = merge(freshSave(), DB.acc[u]); save.user = u; DB.last = u; try { sessionStorage.setItem('avalorie_user', u); } catch (e) { /* idem */ } applyChar(); persistNow(); }
function lastAccount() { let u = ''; try { u = sessionStorage.getItem('avalorie_user') || ''; } catch (e) { /* idem */ } u = u || DB.last; return DB.acc[u] ? u : ''; }
let saveQ = 0;
function persist() { clearTimeout(saveQ); saveQ = setTimeout(persistNow, 250); }
function persistNow() { // relê antes de gravar: outra aba pode estar com outra conta
  clearTimeout(saveQ); const d = readDB(); DB = { last: save.user || d.last, acc: d.acc, set: settings }; if (save.user) { DB.acc[save.user] = save; Net.queueSave(); } writeDB();
}
function applyChar() { if (save.char) regChar('eu', save.char, save.accent); }
const myLook = () => lookOk(save.look) ? save.look : 'proprio';
const lookOk = l => l === 'proprio' || (l === 'equipe' && souAdm()) || (l === 'aurora' ? !!save.aurora : l === 'rua' ? save.secrets.includes('rua') : !!save.owned[l]);

function addCoins(n) { save.coins = max(0, save.coins + n); hudDirty = true; persist(); }
function record(mode, pts) { // recorde local + envio
  if (mode === 'principal') MISS.add('pontos', pts, 1);
  if (CLK.sim !== 'real') return false; // teste do ADM não vale recorde
  pts = floor(pts); const novo = pts > (save.best[mode] || 0); if (novo) save.best[mode] = pts; persistNow(); Net.submit(mode, pts); return novo;
}
function unlockAurora() { if (CLK.sim !== 'real' || save.aurora) return false; save.aurora = 1; persistNow(); return true; }
const globalPts = b => floor(Object.values(b || {}).reduce((a, v) => a + (v || 0), 0) / 10);
