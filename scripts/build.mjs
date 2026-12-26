// Monta a pasta dist/ e grava a configuração pública a partir do .env ou do ambiente.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const env = { ...process.env };
if (existsSync('.env')) for (const l of (await readFile('.env', 'utf8')).split('\n')) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2'); }
const key = (env.SUPABASE_ANON_KEY || '').trim();
let role = ''; try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role; } catch { /* chave nova, sem JWT */ }
if (role === 'service_role' || key.startsWith('sb_secret_')) { console.error('PARE: essa é a chave secreta. Use a chave publishable ou anon.'); process.exit(1); }
await rm('dist', { recursive: true, force: true }); await mkdir('dist');
for (const p of ['index.html', 'src', 'styles', 'public']) if (existsSync(p)) await cp(p, `dist/${p}`, { recursive: true });
let c = await readFile('dist/src/config.js', 'utf8');
for (const [k, v] of [['SUPABASE_URL', env.SUPABASE_URL], ['SUPABASE_ANON_KEY', key], ['SHOW_MP3', env.SHOW_MP3]]) if (v) c = c.replace(new RegExp(`(${k}: )'[^']*'`), (_, a) => a + JSON.stringify(v.trim()));
if (+env.SHOW_SECONDS > 0) c = c.replace(/(SHOW_SECONDS: )\d+/, `$1${Math.round(+env.SHOW_SECONDS)}`);
await writeFile('dist/src/config.js', c);
console.log(`dist/ pronta. Supabase: ${env.SUPABASE_URL ? 'ligado' : 'conforme src/config.js'}.`);
