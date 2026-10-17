/**
 * Build de produccion (sin Vite): esbuild + prerender estatico.
 *
 *   node scripts/build.mjs                       -> dist/ con HTML prerenderizado por ruta (URLs limpias)
 *   node scripts/build.mjs --hash --base=./      -> vista previa portable (hash routing, rutas relativas)
 *   node scripts/build.mjs --site=https://dominio.com   -> dominio final para canonical / sitemap
 */
import { build } from 'esbuild';

import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => {
  const a = args.find((x) => x.startsWith(`--${n}=`));
  return a ? a.slice(n.length + 3) : d;
};

const HASH = flag('hash');
let BASE = opt('base', '/');
if (!BASE.endsWith('/')) BASE += '/';
const SITE_URL = opt('site', process.env.SITE_URL || 'https://proyectometodika.com').replace(/\/$/, '');
const OUT = resolve(root, opt('out', 'dist'));
const TMP = resolve(root, '.build');

const define = {
  __ROUTER_MODE__: JSON.stringify(HASH ? 'hash' : 'history'),
  __BASE__: JSON.stringify(BASE),
  __SITE_URL__: JSON.stringify(SITE_URL),
  'process.env.NODE_ENV': '"production"',
};
const common = {
  bundle: true,
  define,
  jsx: 'automatic',
  legalComments: 'none',
  logLevel: 'warning',
  external: ['/fonts/*', '/brand/*', '/img/*'],
};

rmSync(OUT, { recursive: true, force: true });
rmSync(TMP, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });
cpSync(join(root, 'public'), OUT, { recursive: true });

/* 1) Cliente ------------------------------------------------------------- */
const client = await build({
  ...common,
  entryPoints: { app: join(root, 'src/main.tsx') },
  outdir: TMP + '/client',
  entryNames: '[name]-[hash]',
  format: HASH ? 'iife' : 'esm', // la vista previa portable usa script clasico (funciona tambien desde file://)
  platform: 'browser',
  target: ['chrome100', 'safari15', 'firefox100', 'edge100'],
  minify: true,
  sourcemap: false,
  metafile: true,
});
let jsName = '';
let cssName = '';
for (const f of readdirSync(TMP + '/client')) {
  const src = readFileSync(join(TMP, 'client', f));
  if (f.endsWith('.js')) {
    jsName = f;
    writeFileSync(join(OUT, f), src);
  } else if (f.endsWith('.css')) {
    cssName = f;
    let css = src.toString('utf8');
    if (BASE !== '/') css = css.replace(/url\((['"]?)\/(?!\/)/g, `url($1${BASE}`);
    writeFileSync(join(OUT, f), css);
  }
}
if (!jsName || !cssName) throw new Error('No se generaron app.js / app.css');

/* 2) Servidor (prerender) --------------------------------------------------- */
await build({
  ...common,
  entryPoints: [join(root, 'src/entry-server.tsx')],
  outfile: TMP + '/server.mjs',
  format: 'esm',
  platform: 'node',
  target: 'node18',
  packages: 'external',
  loader: { '.css': 'empty' },
});
const { render } = await import(pathToFileURL(TMP + '/server.mjs').href + '?t=' + Date.now());

/* Datos de proyectos y SEO desde el mismo codigo de la app */
await build({
  ...common,
  entryPoints: { data: join(root, 'src/build-data.ts') },
  outdir: TMP,
  outExtension: { '.js': '.mjs' },
  format: 'esm',
  platform: 'node',
  target: 'node18',
  packages: 'external',
});
const data = await import(pathToFileURL(TMP + '/data.mjs').href + '?t=' + Date.now());
const { routes, metaFor, organizationJsonLd, absoluteUrl, imageSrcSet, hasImage, PROJECT_LIST } = data;

/* 3) HTML ----------------------------------------------------------------------- */
const template = readFileSync(join(root, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function headFor(route) {
  const m = metaFor(route.match);
  const url = absoluteUrl(m.path);
  const img = SITE_URL + (m.image.startsWith('/') ? m.image : '/' + m.image);
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="${m.noindex ? 'noindex, follow' : 'index, follow'}" />`,
  ];
  if (!HASH) tags.push(`<link rel="canonical" href="${esc(url)}" />`);
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Proyecto METODIKA Arquitectos" />`,
    `<meta property="og:locale" content="es_AR" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
  );
  return tags.join('\n    ');
}

function preloadFor(route) {
  let id = null;
  if (route.match.name === 'home') id = 'wood-hero';
  if (route.match.name === 'project') id = PROJECT_LIST.find((p) => p.slug === route.match.params.slug)?.cover.image;
  if (!id) return '';
  const tag = (src, media, sizes) =>
    `<link rel="preload" as="image" type="image/avif" imagesrcset="${esc(src)}" imagesizes="${sizes}" media="${media}" fetchpriority="high" />`;
  // portadas de proyecto: la version -p rige hasta 860 px con los mismos sizes (ver Picture portraitUntil)
  const cut = route.match.name === 'project' ? 860 : 760;
  const pSizes = route.match.name === 'project' ? 'max(100vw, 178vh)' : '100vw';
  const out = [tag(imageSrcSet(id, 'avif', BASE), `(min-width: ${cut + 1}px)`, 'max(100vw, 178vh)')];
  if (hasImage(id + '-p')) out.push(tag(imageSrcSet(id + '-p', 'avif', BASE), `(max-width: ${cut}px)`, pSizes));
  return out.join('\n    ');
}

function page(route, html) {
  return template
    .replace('<!--@meta-->', headFor(route))
    .replace('<!--@preload-->', preloadFor(route))
    .replace('<!--@jsonld-->', route.match.name === 'home' && !HASH ? `<script type="application/ld+json">${JSON.stringify(organizationJsonLd())}</script>` : '')
    .replaceAll('<!--@base-->', BASE)
    .replace('<!--@css-->', cssName)
    .replace('<!--@js-->', jsName)
    .replace('<!--@app-->', html)
    .replace('<script type="module" src', HASH ? '<script defer src' : '<script type="module" src');
}

function write(rel, content) {
  const file = join(OUT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

if (HASH) {
  // Vista previa portable: un solo HTML, el cliente resuelve las rutas con el hash.
  write('index.html', page(routes[0], ''));
} else {
  for (const r of routes) {
    const html = render(r.path);
    const rel = r.path === '/' ? 'index.html' : r.match.name === 'notfound' ? '404.html' : join(r.path.replace(/^\//, ''), 'index.html');
    write(rel, page(r, html));
  }
}

/* 4) robots, sitemap, manifest ------------------------------------------------------ */
const indexable = routes.filter((r) => r.match.name !== 'notfound' && !metaFor(r.match).noindex);
const today = new Date().toISOString().slice(0, 10);
if (!HASH) {
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      indexable.map((r) => `  <url><loc>${absoluteUrl(r.path)}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
      `\n</urlset>\n`,
  );
}
write('robots.txt', `User-agent: *\nAllow: /\n${HASH ? '' : `\nSitemap: ${SITE_URL}/sitemap.xml\n`}`);
write(
  'site.webmanifest',
  JSON.stringify(
    {
      name: 'Proyecto METODIKA Arquitectos',
      short_name: 'METODIKA',
      lang: 'es-AR',
      start_url: BASE,
      scope: BASE,
      display: 'standalone',
      background_color: '#1d1d1d',
      theme_color: '#1d1d1d',
      icons: [
        { src: `${BASE}icon-192.png`, sizes: '192x192', type: 'image/png' },
        { src: `${BASE}icon-512.png`, sizes: '512x512', type: 'image/png' },
        { src: `${BASE}favicon.svg`, sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      ],
    },
    null,
    2,
  ),
);

rmSync(TMP, { recursive: true, force: true });

const size = (dir) => readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(join(dir, e.name)) : readFileSync(join(dir, e.name)).length), 0);
const kb = (n) => (n / 1024).toFixed(1) + ' kB';
console.log(`\n  METODIKA build OK (${HASH ? 'hash/preview' : 'history/prerender'}, base "${BASE}")`);
console.log(`  JS  ${jsName}  ${kb(readFileSync(join(OUT, jsName)).length)}`);
console.log(`  CSS ${cssName}  ${kb(readFileSync(join(OUT, cssName)).length)}`);
console.log(`  Total dist: ${(size(OUT) / 1048576).toFixed(1)} MB  ->  ${OUT}\n`);


