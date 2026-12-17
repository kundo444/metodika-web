# Contenido: procedencia y pendientes

Todo texto o dato está en `src/data/`. Este documento dice **de dónde sale cada cosa** y **qué hay que validar o reemplazar**
antes de publicar. No se inventaron trayectoria, premios, clientes, integrantes ni testimonios.

## Datos reales (provistos por el estudio)
| Dato | Valor |
| --- | --- |
| Nombre | Proyecto METODIKA Arquitectos |
| Email | info@proyectometodika.com (abre el correo) |
| Dirección | Güemes 2476, Mar del Plata (enlace a Google Maps) |
| WhatsApp | +54 9 2236 84-4502 (https://wa.me/5492236844502) |
| Instagram | @proyecto.metodika |
| LinkedIn | https://www.linkedin.com/in/proyecto-metodika-00671b386 |

## Textos tomados del Brand Book
- “Metodología clara, colaborativa y eficiente”, “el proceso es tan importante como el resultado”, “análisis, creatividad y
  diseño consciente” → bloque *Estudio* (parafraseados del discurso institucional del manual).
- Pilares **Lugar / Materia / Método**: síntesis editorial a partir del manual (a validar).

## Textos propuestos (a validar por el estudio)
- Titular del hero **“Arquitectura con método.”**: provisional, distinto del discurso institucional aprobado.
- Frase de presentación, descripciones de servicios, “Hablemos de tu próximo proyecto.” y bajadas.
- Categorías de servicios (Arquitectura, Diseño de interiores, Desarrollo de proyectos, Dirección de obra): **aprobadas por
  el estudio** (octubre de 2026); se retiró el aviso “Categorías provisorias”.

## Proyectos reales (fotos enviadas por el estudio)
Los datos de ubicación, año y estado los **confirmó el estudio**: *Mar del Plata, Buenos Aires · 2025/26 · Terminado*.
Todo lo demás (nombres, descripciones, categorías) es una **propuesta editorial** a validar.

| Proyecto | Fotos usadas | Notas |
| --- | --- | --- |
| **Local comercial Authogar** (`local-authogar`) · Diseño de interiores | 11 del después, 2 del antes | Todas son fotografías, no renders. El “antes” es la obra gris (estructura sin terminar), no un uso anterior. |
| **Oficinas en antiguo depósito** (`oficinas-en-antiguo-deposito`) · Arquitectura | 8 del después, 2 del antes | El “antes” es el depósito original. Dos fotos tenían barras grises de formato “historia” y se recortaron (sin otro retoque). |

El proyecto 2 se llamaba “Oficinas en antiguo depósito”; por pedido del estudio el título pasó a **Proyecto Oficinas**. La URL
(`/proyectos/oficinas-en-antiguo-deposito`) y la imagen para redes no cambiaron, así que los enlaces existentes siguen funcionando.

### Proyectos sumados en octubre de 2026
Originales en `tools/sources/proyectos-2026/` (no se publican; las versiones web las genera `tools/build_projects_2026.py`).
Solo se cargó lo que figura en el material recibido; lo que falta no se muestra (ni dato ni descripción) hasta que el estudio lo mande.

| Proyecto | Material | Datos tomados del material | Falta |
| --- | --- | --- | --- |
| **Konke** (`konke`) | 10 fotografías (se usan 9) | Ubicación: Mar del Plata (figura en el logo de la pileta, “Konke Mar del Plata”). | Año, estado, alcance del trabajo del estudio, descripción. |
| **Bob Milanga** (`bob-milanga`) | Carpeta PDF de 58 páginas: renders, planos y memoria | Año 2026, reforma y ampliación, 223,25 m², Mar del Plata (Avellaneda 2553, no se publica la calle). Descripción a partir de la memoria y la inspiración conceptual. | Estado (¿en obra, terminado?). |
| **JBG** (`jbg`) | 6 renders | Ninguno. | Ubicación, año, estado, descripción. |
| **G55** (`g55`) | 7 renders | Ninguno. | Ubicación, año, estado, descripción. |
| **Vestuarios Kimberley** (`vestuarios-kimberley`) | Carpeta PDF de 8 páginas: renders, plano y memoria | Mar del Plata, 2026, anteproyecto. Descripción a partir de la memoria del PDF. | Nada esencial. |

- Las fichas de los cuatro proyectos con renders lo aclaran en el dato **Imágenes: Renders del proyecto**.
- Se descartó una foto de Konke que muestra un sector todavía en obra, y a la del bar se le recortó el borde derecho, donde
  había una persona sentada.
- **Categorías propuestas por nosotros (a validar):** Konke, Bob Milanga, JBG y Kimberley como *Diseño de interiores*; G55 como
  *Arquitectura*. En Konke no sabemos qué parte del trabajo es del estudio.
- Los renders de los PDF se rasterizaron a su resolución nativa (incluyen la marca de agua “metodika” que ya traían).

Criterios aplicados: no se inventó ubicación, año ni datos técnicos; no se modificó la arquitectura ni el carácter original de las
fotos (solo recorte y compresión); se descartaron las fotos duplicadas y las que mostraban personas; se priorizaron las más
nítidas y mejor encuadradas.

## Imágenes que siguen siendo de ejemplo (Brand Book)
| Uso | Origen |
| --- | --- |
| Hero (imagen principal del home) | fotografía de estructura de madera del manual |
| Estudio | fotografía de manos sobre un plano del manual (**aprobada por el estudio** en octubre de 2026; se retiró el aviso “Imagen de ejemplo”) |
Para el hero se puede usar una imagen propia (por ejemplo, una de las obras ya cargadas).

## Proyectos
Los siete proyectos de `src/data/projects.ts` están con `placeholder: false`: se indexan, tienen imagen para redes propia y entran
al sitemap. Mientras exista algún proyecto con `placeholder: true` se muestra el aviso “Proyectos de ejemplo”.

## A validar antes de publicar
- [ ] **Resolución**: las fotos llegaron comprimidas por WhatsApp (máx. 1280 px). Enviar los originales, idealmente horizontales,
  para que las portadas a pantalla completa se vean nítidas en monitores grandes.
- [ ] **Permiso del cliente / marcas de terceros**: confirmar que se puede publicar el nombre “Authogar” y las marcas visibles
  en el local (p. ej. Santa Ola) y las del proyecto de oficinas.
- [ ] **Nombres, descripciones y categorías** de los dos proyectos (propuestos por nosotros). Confirmar qué significa “bendu” en el
  nombre de la carpeta original del proyecto 1 por si es el nombre comercial correcto.
- [ ] **Fotos a reemplazar si hay mejores**: en Oficinas, una toma muestra el piso sin terminar y otra un cono de obra.
- [ ] Si hay planos, renders o fotos de proceso, se suman con `drawings` / `gallery` (ver README).
- [ ] **Proyectos de octubre 2026**: datos y textos de Konke, JBG y G55; estado de Bob Milanga; categorías de los cinco;
  permiso para publicar las marcas visibles (Konke, Bob Milanga, JBG, escudo del club Kimberley).

## Pendientes para publicar
- [ ] Dominio final (`--site=` / `SITE.url`).
- [x] Foto del estudio y categorías de servicios: aprobadas como están.
- [ ] Imagen del hero (sigue siendo del Brand Book); confirmar o ajustar el titular del hero.
- [ ] Fuentes: subir Source Sans 3 y Orbitron como `woff2` propios si no se quiere depender de Google Fonts.
- [ ] Apagar los avisos de ejemplo (`SITE.showProvisionalNotices = false`) cuando ya no quede contenido provisorio.
