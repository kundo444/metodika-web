/**
 * Servidor de desarrollo (sin Vite): esbuild en modo watch + recarga automatica.
 *   node scripts/dev.mjs [puerto]
 * Sirve /public y el bundle en memoria de .dev/, con fallback a index.html (rutas limpias).
 */
import { context } from 'esbuild';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.argv[2] || 5173);
const OUT = join(root, '.dev');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const clients = new Set();
const notify = { name: 'notify', setup(b) { b.onEnd((r) => { if (!r.errors.length) { buildHtml(); clients.forEach((c) => c.write('data: reload\n\n')); } }); } };

function buildHtml() {
  const tpl = readFileSync(join(root, 'index.html'), 'utf8');
  const html = tpl
    .replace('<!--@meta-->', '<title>METODIKA · dev</title>')
    .replace('<!--@preload-->', '')
    .replace('<!--@jsonld-->', '')
    .replaceAll('<!--@base-->', '/')
    .replace('<!--@css-->', 'app.css')
    .replace('<!--@js-->', 'app.js')
    .replace('<!--@app-->', '')
    .replace('</body>', `<script>new EventSource('/__reload').onmessage=function(){location.reload()}</script></body>`);
  writeFileSync(join(OUT, 'index.html'), html);
}

const ctx = await context({
  entryPoints: { app: join(root, 'src/main.tsx') },
  outdir: OUT,
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  sourcemap: true,
  define: { __ROUTER_MODE__: '"history"', __BASE__: '"/"', __SITE_URL__: `"http://localhost:${port}"`, 'process.env.NODE_ENV': '"development"' },
  external: ['/fonts/*', '/brand/*', '/img/*'],
  logLevel: 'info',
  plugins: [notify],
});
buildHtml();
await ctx.watch();

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.map': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff': 'font/woff', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const find = (u) => {
  const clean = normalize(decodeURIComponent(u.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  for (const base of [OUT, join(root, 'public')]) {
    const p = join(base, clean);
    if (p.startsWith(base) && existsSync(p) && statSync(p).isFile()) return p;
  }
  return null;
};
createServer((req, res) => {
  if (req.url === '/__reload') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  const f = find(req.url || '/') || join(OUT, 'index.html');
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(f).pipe(res);
}).listen(port, () => console.log(`\n  METODIKA dev → http://localhost:${port}\n`));
