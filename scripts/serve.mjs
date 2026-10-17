/**
 * Servidor estatico minimo para revisar el build (equivalente a un hosting estatico):
 *   node scripts/serve.mjs dist [puerto]
 * - URLs limpias (/proyectos -> proyectos/index.html)
 * - Rutas inexistentes -> 404.html con estado 404
 */
import { createServer } from 'node:http';
import { existsSync, statSync, createReadStream } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const dir = resolve(process.argv[2] || 'dist');
const port = Number(process.argv[3] || process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};

function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  let p = join(dir, clean);
  if (!p.startsWith(dir)) return null;
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (existsSync(p) && statSync(p).isFile()) return p;
  if (existsSync(p + '.html')) return p + '.html';
  return null;
}

createServer((req, res) => {
  let file = resolveFile(req.url || '/');
  let status = 200;
  if (!file) {
    file = join(dir, '404.html');
    status = 404;
  }
  if (!existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    return res.end('Not found');
  }
  const ext = extname(file);
  const immutable = /-[A-Z0-9]{8}\.(js|css)$/.test(file) || file.includes('/img/') || file.includes('/fonts/');
  res.writeHead(status, {
    'content-type': types[ext] || 'application/octet-stream',
    'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`  METODIKA · ${dir}\n  http://localhost:${port}`));
