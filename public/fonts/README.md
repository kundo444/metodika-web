# Tipografías

Según la guía de marca: **Orbitron Medium** (títulos y llamados), **Source Sans** (texto) y **Open Sans** (alternativa digital).

- En producción, `index.html` carga Orbitron (500) y Source Sans 3 (400/600/700) desde Google Fonts (`display=swap`, sin bloquear el render).
- `metodika-display-medium.woff` es un subconjunto de Orbitron Medium tomado de las fuentes embebidas del propio Brand Book
  (incluye acentos y Ñ), renombrado “Metodika Display” (la licencia OFL reserva el nombre original). Es el respaldo si
  Google Fonts no responde y se precarga para evitar saltos.
- Para **autoalojar**: descargá `Orbitron-Medium.woff2` y `SourceSans3-{Regular,SemiBold,Bold}.woff2`, ponelos en esta
  carpeta, declará los `@font-face` en `src/styles/tokens.css` y quitá los `<link>` de Google Fonts en `index.html`.
