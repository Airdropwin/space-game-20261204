import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const args = process.argv.slice(2); const index = args.indexOf('--port');
const raw = index < 0 ? 8080 : Number(args[index + 1]); const port = Number.isInteger(raw) && raw > 0 && raw < 65536 ? raw : 8080;
const mime = { 'html': 'text/html; charset=utf-8', 'js': 'text/javascript; charset=utf-8', 'css': 'text/css; charset=utf-8', 'json': 'application/json' };
createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost'); let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { response.writeHead(400).end('bad request'); return; }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = resolve(join(root, normalize(pathname)));
  if (file !== root && !file.startsWith(root + sep)) { response.writeHead(403).end('forbidden'); return; }
  let size; try { const stat = statSync(file); if (!stat.isFile()) throw new Error('not file'); size = stat.size; } catch { response.writeHead(404).end('not found'); return; }
  const extension = extname(file).slice(1); response.writeHead(200, { 'content-type': mime[extension] ?? 'application/octet-stream', 'content-length': size, 'cache-control': 'no-store' }); createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => process.stdout.write(`STARFALL SALVAGE ready at http://127.0.0.1:${port}\n`));
