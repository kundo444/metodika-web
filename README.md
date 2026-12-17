# Proyecto METODIKA Arquitectos — sitio web

Sitio oficial de **Proyecto METODIKA Arquitectos** (Mar del Plata, Argentina).
React 19 + TypeScript, HTML prerenderizado por ruta, motor de movimiento propio (sin dependencias) y sistema visual
construido sobre la *Guía de Identidad Visual METODIKA* (Sept 2025).

> **Estado:** el sitio está completo y funcionando, con **siete proyectos reales** cargados: Local comercial Authogar y
> Proyecto Oficinas (Mar del Plata, 2025/26, terminados, con fotos de obra y *antes / después*), Konke (fotos) y Bob Milanga,
> JBG, G55 y Vestuarios Kimberley (renders; los dos últimos con planos en “Documentación”).
> Siguen siendo de ejemplo la imagen principal del hero y la del estudio (salen del Brand Book). Ver `CONTENT.md` para
> la procedencia de cada dato y lo que falta validar.

## Comandos

```bash
npm install            # react, react-dom, esbuild, typescript
npm run dev            # servidor de desarrollo con recarga (http://localhost:5173)
npm run build          # produccion -> dist/  (HTML prerenderizado, sitemap, robots, 404)
npm run preview        # sirve dist/ como lo haria un hosting estatico (http://localhost:4173)
npm run build:preview  # version portable (hash routing) para abrir/compartir sin servidor
npm run typecheck
```

Dominio final: `npm run build -- --site=https://tu-dominio.com` (o variable `SITE_URL`). Se usa en canonical,
Open Graph y `sitemap.xml`. También figura como valor por defecto en `src/data/site.ts`.

### Publicar
**Netlify** (configurado en `netlify.toml`): conectar el repositorio de GitHub; Netlify corre `npm run build` con la
dirección del sitio (`$URL`) y publica `dist/`. Cada `git push` a `main` actualiza la web.

`dist/` es 100 % estático: sirve en Netlify, Cloudflare Pages, Vercel, GitHub Pages o cualquier hosting con Apache/Nginx.
El hosting debe entregar `404.html` para rutas inexistentes (Netlify, Cloudflare Pages y GitHub Pages lo hacen solos).
Las URLs son limpias: `/proyectos`, `/proyectos/nombre-del-proyecto`.

## Cómo cargar contenido

| Qué | Dónde |
| --- | --- |
| Datos del estudio (mail, dirección, redes, dominio) | `src/data/site.ts` |
| Textos del home (hero, presentación, estudio, servicios, contacto) | `src/data/content.ts` |
| Proyectos | `src/data/projects.ts` |
| Fotografías | `public/img/` + `src/data/imageManifest.ts` (se genera, ver abajo) |

### Agregar un proyecto
1. Copiá un objeto de `PROJECTS` en `src/data/projects.ts` y cambiá `slug`, `number`, `title`, textos y `placeholder: false`.
2. Cargá `location`, `year`, `status` (o dejalos en `null`: la ficha omite ese dato).
3. `gallery` combina bloques, que siempre muestran la foto completa en su proporción (sin recortes):
   - `wide`: una foto grande; con `bleed: true` va a todo el ancho de la pantalla (solo para fotos de 2500 px o más).
   - `row`: dos o más fotos a la misma altura, cada una con el ancho que pide su proporción. `span: 'full' | 'wide' | 'narrow'`
     fija el ancho de la fila y `align: 'left' | 'right'` hacia qué lado se corre.
   - `solo`: una foto corrida a un lado (`side`), con una nota opcional al costado.
   Todas las fotos de la ficha (portada, galería y planos) se abren en el visor a pantalla completa, en ese orden.
4. `compare` (opcional) agrega la sección **Antes / Después**: una lista de pares `{ before, after, label?, slider? }`. Se
   muestran lado a lado; con `slider: true` se superponen con una línea para deslizar (usalo solo si las dos tomas están
   alineadas). Se oculta sola si no hay pares.
5. `drawings` (opcional) agrega la sección “Documentación” con planos (`wide: true` para láminas apaisadas a todo el ancho).
   `summary` y `description` también son opcionales: si el estudio no mandó texto, la ficha omite la descripción.
   `facts` suma datos a la ficha (p. ej. `['Superficie', '223,25 m²']`).
6. El orden de `PROJECTS` define la numeración y el índice editorial: el home muestra los primeros cuatro y `/proyectos`
   todos. La composición (qué foto va grande y de qué lado) sale sola de la proporción de cada portada.
7. `titleLines` (opcional) fija el corte de líneas del título en la ficha (p. ej. `['Local', 'comercial', 'Authogar']`);
   el tamaño de letra se ajusta solo según la cantidad de líneas.
La URL, la ficha, el sitemap, el SEO (incluida la imagen para redes `/og-<slug>.jpg`) y la navegación “siguiente proyecto” se
generan solos (en la ficha, “anterior” y “siguiente”). Los proyectos con `placeholder: true` llevan `noindex`, no entran al sitemap y muestran el aviso de ejemplo.

### Reemplazar o sumar fotografías
1. Dejá las fotos originales (JPG/PNG, el **máximo tamaño disponible**) y adaptá `tools/build_projects.py` (diccionario `SRC`:
   id → archivo y recorte opcional).
2. `python3 tools/build_projects.py <carpeta>` genera `public/img/<id>-<ancho>.webp|avif` (nunca por encima de la resolución
   original), reescribe `src/data/imageManifest.ts` y crea las imágenes para redes de cada proyecto. Las fotos no se retocan.
3. Para fotos a pantalla completa en mobile podés sumar un recorte vertical `<id>-p` (ver `tools/build_portrait.py`): se usa
   automáticamente en pantallas angostas (dirección de arte mobile).
4. Para sumar **una sola foto** sin reprocesar todo: `python tools/add_photo.py <id> <archivo>`. Con
   `python tools/add_photo.py <id>-p --copy-from <id-anterior>` se conserva en celular (hasta 860 px, prop
   `portraitUntil`) la foto que ya estaba, y la nueva se usa solo en escritorio. Así se cargó la portada horizontal de
   Authogar (`authogar-cover`, original en `tools/sources/`).
5. Los cinco proyectos de octubre de 2026 se procesan con `python tools/build_projects_2026.py` (originales en
   `tools/sources/proyectos-2026/`, que **no** se publican; lee también los PDF con PyMuPDF). Las fotos originales nunca
   van en `public/`: todo lo que está ahí se copia a `dist/`.
Nunca se deforman y reservan su relación de aspecto (sin saltos de layout). En las galerías y el visor se ven completas; el
recorte vertical `<id>-p` solo se usa en las fotos de fondo del home (hero y secciones), nunca en los proyectos.

> **Importante — resolución de las fotos cargadas:** las fotos recibidas llegaron comprimidas por WhatsApp (máximo
> 1280 px de lado largo, casi todas verticales). Se usan sin ampliarlas, por eso las portadas a pantalla completa se ven
> algo blandas en monitores grandes. Con los **originales de cámara/celular** (horizontales si es posible, 2500 px o más) el
> mismo código las toma automáticamente y la calidad sube sin tocar nada más.

### Ocultar los avisos “contenido de ejemplo”
`SITE.showProvisionalNotices = false` en `src/data/site.ts`.

## Identidad de marca (cómo se aplicó)

- **Colores**: `#A55247` terracota, `#1D1D1D` negro estructural, `#D6D7D5` gris metódico; blanco solo como neutro.
  Tokens en `src/styles/tokens.css`. El único tono adicional es un terracota profundo (`#86433A`) **muestreado de los
  propios patrones del Brand Book** para los fondos modulares. Se verificó contraste: el terracota no se usa como
  texto sobre negro ni sobre gris; sobre terracota el texto es blanco.
- **Tipografía**: Orbitron Medium para títulos y llamados (uso estratégico), Source Sans para texto, Open Sans como
  alternativa digital. Ver `public/fonts/README.md`.
- **Logo**: trazados vectoriales originales extraídos del PDF (`src/brand/*`, `public/brand/*`). Nunca se reconstruye
  con tipografía ni se deforma; se usan las variantes cromáticas oficiales (sobre claro, sobre negro, sobre terracota,
  blanco calado sobre foto) y la versión compacta (sin epígrafe/bajada) solo en tamaños chicos, como prevé el manual.
- **Isotipo K / patrones**: `KMark`, `KModular` (composición de la portada del manual) y `k-lattice.svg` (patrón del menú).
  Se regeneran con `tools/brand-extraction/`.

## Arquitectura

```
src/
  data/        contenido: site, textos, proyectos, manifiesto de imagenes (separado de la presentacion)
  brand/       logo, isotipo y patrones (generados desde el PDF)
  components/  Header, MobileMenu, Footer, Curtain (transicion), Cursor, Logo, Picture, Reveal…
  sections/    Hero, Intro, Featured (proyectos), Studio, Services, Contact
  pages/       Home, ProjectsPage, ProjectPage (plantilla reutilizable), NotFound
  router/      router propio (history o hash) con transicion de pagina y memoria de scroll
  motion/      engine.ts — motor de scroll/movimiento
  styles/      tokens, base, layout, motion, header, home, pages
scripts/       build (esbuild + prerender), serve, dev
tools/         generacion de imagenes, fuentes, logo y favicons (Python)
```

### Motor de movimiento (`src/motion/engine.ts`)
El scroll es **nativo** en pantallas táctiles. Con mouse o trackpad la rueda se suaviza levemente (`initSmoothWheel`, ~250 ms de
desaceleración); teclado, barra de desplazamiento y anclas no se tocan, y con *reducir movimiento* no se activa. Un único listener + un bucle `requestAnimationFrame`, lecturas
antes que escrituras, y lo que cambia en cada cuadro usa solo `transform` y `opacity` (el `clip-path` queda para revelados
puntuales en escritorio). Se activa por atributos `data-*`:

- `data-rv="up|fade|line|lines|words|img-up|img-left|img-right|img-down|img-center"` — revelado al entrar.
- `data-parallax="0.06"` — desplazamiento interno de la imagen, acotado a ±6 % de su alto.
- `data-story` — secuencia con pin: define `--in` (entrada) y `--p` (progreso 0..1); el CSS compone la escena.
- `data-exit` — define `--x` (cuánto salió el bloque por arriba).
- `data-theme-zone` — la cabecera cambia de color según el fondo que tiene debajo.

**Accesibilidad del movimiento**: con `prefers-reduced-motion` (o sin JavaScript, o si el JS tarda más de 5 s) todo el
contenido queda visible y estático; los estados ocultos existen solo bajo `html.js` y `@media (prefers-reduced-motion: no-preference)`.

> **GSAP / ScrollTrigger / Lenis**: el brief los proponía. En el entorno donde se construyó el sitio el registro de npm
> estaba bloqueado, así que el motor se escribió a mano con las mismas primitivas (máscaras, parallax, pin por `sticky`).
> Está aislado en `engine.ts` + `motion.css`: si querés GSAP, instalalo y reemplazá solo ese archivo manteniendo
> `initMotion`, `onScrollFrame` y `onZoneChange`.

### Router
Rutas: `/`, `/proyectos`, `/proyectos/:slug`, 404. Transición con cortina terracota (solo `clip-path`), foco al contenido
tras navegar, restauración de scroll con atrás/adelante, anclas (`/#contacto`). Sin transición si se prefiere menos movimiento.

## Rendimiento y SEO
- Imágenes AVIF + WebP con `srcset`, `sizes`, relación de aspecto reservada (CLS = 0), `loading="lazy"` salvo la imagen
  principal (`fetchpriority="high"` + `<link rel="preload">` por ruta).
- JS ≈ 256 kB (≈ 80 kB gzip, mayormente React), CSS ≈ 40 kB. Fuentes con `font-display: swap` y fallback propio.
- Título y descripción por página, Open Graph/Twitter, canonical, JSON-LD de la organización (solo datos reales), `sitemap.xml`,
  `robots.txt`, favicon (SVG + PNG), manifest y `og-image.jpg`.
- Accesibilidad: HTML semántico, enlace “saltar al contenido”, foco visible, menú móvil con trampa de foco, `Esc` y `inert`,
  etiquetas `aria-*`, contraste AA, enlaces externos anunciados.
- Imágenes para redes por proyecto (`/og-local-authogar.jpg`, `/og-oficinas-en-antiguo-deposito.jpg`), generadas desde la portada.

## Verificaciones realizadas
Build + prerender de 6 rutas (home, proyectos, 2 fichas, 404); capturas en desktop (1440×900, 1920×1080, 1024×768), tablet vertical (820×1180) y mobile
(390×844); navegación por menú y por cortina; atrás/adelante; sin errores de consola; sin scroll horizontal; imágenes sin
roturas; CLS 0; reduced-motion y sin JS (todo el contenido visible); orden de tabulación; enlaces (mail, Maps, Instagram,
LinkedIn); modo hash (`build:preview`) con navegación, atrás, enlace directo, ancla de contacto y 404; ambas fichas de proyecto
(secciones antes/después, galería, “siguiente proyecto”) en desktop y mobile. Un `404` en consola durante las pruebas es la
visita intencional a una ruta inexistente. Abrir `dist-preview` con doble clic (`file://`) puede bloquear la fuente por CORS del
navegador: servirlo con cualquier servidor estático. `npm run typecheck` requiere `@types/react` instalado (`npm install`).
