// Servidor simples para testar no computador: npm start
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png' }, root = process.argv[2] || '.', port = +process.env.PORT || 8080;
createServer(async (q, r) => { try { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.split(/[\\/]/).some(s => s.startsWith('.'))) throw 0; const f = join(root, p.endsWith('/') ? p + 'index.html' : p); r.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream' }).end(await readFile(f)); } catch { r.writeHead(404).end('404'); } }).listen(port, '127.0.0.1', () => console.log(`Avalorie World em http://localhost:${port}`));
