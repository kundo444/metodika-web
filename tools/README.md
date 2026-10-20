# tools/ — procedencia de los recursos

Scripts de Python usados **una vez** para extraer y procesar los recursos del Brand Book (PDF). Sirven como registro de
procedencia y para regenerar; contienen rutas de la sesión de trabajo original (carpetas `scratchpad/...`), así que
hay que ajustar las constantes `SP`/`OUT` al reutilizarlos.

- `brand-extraction/gen_brand.py`, `gen_logo.py` — vectores del logo (4 variantes + compacto), isotipo K, patrón modular y celosía.
- `brand-extraction/extract_fonts.py`, `build_display_font.py` — subconjunto de Orbitron embebido en el PDF → `metodika-display-medium.woff`.
- `build_projects.py` — **fotos reales de los proyectos** (Authogar y Oficinas): recorta solo las barras grises de dos imágenes,
  genera WebP/AVIF en varios anchos sin superar la resolución original, reescribe `src/data/imageManifest.ts` (conserva las imágenes
  de marca y retira las de ejemplo) y crea las imágenes Open Graph. Uso: `python3 tools/build_projects.py <carpeta con p1/ y p2/>`.
  Para sumar proyectos nuevos, agregar sus fotos al diccionario `SRC`.
- `build_projects_2026.py`: Konke, Bob Milanga, JBG, G55 y Vestuarios Kimberley desde `sources/proyectos-2026/` (fotos, renders
  y planos extraídos de los PDF), con ancho máximo de 2560 px. Escribe el manifiesto y las imágenes Open Graph. Requiere
  `pip install pillow pymupdf`.
- `build_images.py`, `build_portrait.py` — procesado de las imágenes de ejemplo del Brand Book (hero y estudio) y del recorte
  vertical `-p` para mobile. Registro histórico; `build_projects.py` es el flujo vigente para fotos de proyectos.
- `make_icons.py` — favicons, apple-touch-icon, iconos del manifest y `og-image.jpg` (Playwright + Pillow).
