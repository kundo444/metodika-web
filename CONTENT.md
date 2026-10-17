# Contenido: procedencia y pendientes

Todo texto o dato está en `src/data/`. Este documento dice **de dónde sale cada cosa** y **qué hay que validar o reemplazar**
antes de publicar. No se inventaron trayectoria, premios, clientes, integrantes ni testimonios.

## Datos reales (provistos por el estudio)
| Dato | Valor |
| --- | --- |
| Nombre | Proyecto METODIKA Arquitectos |
| Email | info@proyectometodika.com (abre el correo) |
| Dirección | Güemes 2476, Mar del Plata (enlace a Google Maps) |
| Instagram | @proyecto.metodika |
| LinkedIn | https://www.linkedin.com/in/proyecto-metodika-00671b386 |

## Textos tomados del Brand Book
- “Metodología clara, colaborativa y eficiente”, “el proceso es tan importante como el resultado”, “análisis, creatividad y
  diseño consciente” → bloque *Estudio* (parafraseados del discurso institucional del manual).
- Pilares **Lugar / Materia / Método**: síntesis editorial a partir del manual (a validar).

## Textos propuestos (a validar por el estudio)
- Titular del hero **“Arquitectura con método.”**: provisional, distinto del discurso institucional aprobado.
- Frase de presentación, descripciones de servicios, “Hablemos de tu próximo proyecto.” y bajadas.
- Categorías de servicios (Arquitectura, Diseño de interiores, Desarrollo de proyectos, Dirección de obra): **no están
  confirmadas**; se muestra el aviso “Categorías provisorias”.

## Proyectos reales (fotos enviadas por el estudio)
Los datos de ubicación, año y estado los **confirmó el estudio**: *Mar del Plata, Buenos Aires · 2025/26 · Terminado*.
Todo lo demás (nombres, descripciones, categorías) es una **propuesta editorial** a validar.

| Proyecto | Fotos usadas | Notas |
| --- | --- | --- |
| **Local comercial Authogar** (`local-authogar`) · Diseño de interiores | 11 del después, 2 del antes | Todas son fotografías, no renders. El “antes” es la obra gris (estructura sin terminar), no un uso anterior. |
| **Oficinas en antiguo depósito** (`oficinas-en-antiguo-deposito`) · Arquitectura | 8 del después, 2 del antes | El “antes” es el depósito original. Dos fotos tenían barras grises de formato “historia” y se recortaron (sin otro retoque). |

Criterios aplicados: no se inventó ubicación, año ni datos técnicos; no se modificó la arquitectura ni el carácter original de las
fotos (solo recorte y compresión); se descartaron las fotos duplicadas y las que mostraban personas; se priorizaron las más
nítidas y mejor encuadradas.

## Imágenes que siguen siendo de ejemplo (Brand Book)
| Uso | Origen |
| --- | --- |
| Hero (imagen principal del home) | fotografía de estructura de madera del manual |
| Estudio | fotografía de manos sobre un plano del manual |
**Reemplazar por fotografía real** del estudio/equipo y por una imagen propia para el hero (por ejemplo, una de las obras ya cargadas).

## Proyectos
Los dos proyectos de `src/data/projects.ts` están con `placeholder: false`: se indexan, tienen imagen para redes propia y entran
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

## Pendientes para publicar
- [ ] Dominio final (`--site=` / `SITE.url`).
- [ ] Foto del estudio/equipo y nueva imagen del hero (siguen siendo del Brand Book).
- [ ] Validar textos y categorías de servicios; confirmar o ajustar el titular del hero.
- [ ] Fuentes: subir Source Sans 3 y Orbitron como `woff2` propios si no se quiere depender de Google Fonts.
- [ ] Apagar los avisos de ejemplo (`SITE.showProvisionalNotices = false`) cuando ya no quede contenido provisorio.
