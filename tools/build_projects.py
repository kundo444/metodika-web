"""Procesa las fotografias reales de los proyectos (Authogar y Oficinas).

Entrada: carpeta con proyecto1/ y proyecto2/ (con antes/ y despues/), tal como las envio el estudio.
Salida:  public/img/<id>-<ancho>.webp|avif  y entradas en src/data/imageManifest.ts

Uso:  python3 tools/build_projects.py <carpeta_con_p1_y_p2>
      (ver tools/README.md; las rutas de abajo son las del archivo original recibido)

Las fotos NO se retocan: solo se recortan las barras grises de las dos imagenes en formato "historia"
y se generan versiones responsivas. Nunca se agrandan por encima de su resolucion original.
"""
import os, re, sys, json
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'img') + os.sep
MANIFEST = os.path.join(ROOT, 'src', 'data', 'imageManifest.ts')
IN = sys.argv[1] if len(sys.argv) > 1 else '.'

P1 = os.path.join(IN, 'p1', 'proyecto1 bendu')
P2 = os.path.join(IN, 'p2', 'proyecto2 oficina')
W = 'WhatsApp Image 2026-10-16 at '

# id -> (archivo, recorte opcional (izq, arriba, der, abajo))
SRC = {
    # Proyecto 1 · Local comercial Authogar (despues)
    'authogar-d03': (f'{P1}/despues/{W}15.54.45.jpeg', None),
    'authogar-d09': (f'{P1}/despues/{W}15.54.47.jpeg', None),
    'authogar-d07': (f'{P1}/despues/{W}15.54.46.jpeg', None),
    'authogar-d11': (f'{P1}/despues/{W}15.55.22 (2).jpeg', None),
    'authogar-d10': (f'{P1}/despues/{W}15.55.22 (1).jpeg', None),
    'authogar-d08': (f'{P1}/despues/{W}15.54.47 (1).jpeg', None),
    'authogar-d13': (f'{P1}/despues/{W}15.55.23.jpeg', None),
    'authogar-d02': (f'{P1}/despues/{W}15.54.45 (1).jpeg', None),
    'authogar-d05': (f'{P1}/despues/{W}15.54.46 (2).jpeg', None),
    'authogar-d04': (f'{P1}/despues/{W}15.54.46 (1).jpeg', None),
    'authogar-d06': (f'{P1}/despues/{W}15.54.46 (3).jpeg', None),
    # Proyecto 1 (antes)
    'authogar-a02': (f'{P1}/antes/{W}15.56.01 (1).jpeg', None),
    'authogar-a04': (f'{P1}/antes/{W}15.56.01 (3).jpeg', None),
    # Proyecto 2 · Oficinas en antiguo deposito (despues)
    'oficinas-d08': (f'{P2}/despues/{W}16.16.21.jpeg', None),
    'oficinas-d04': (f'{P2}/despues/{W}16.12.47.jpeg', (0, 373, 720, 908)),  # sin barras grises
    'oficinas-d05': (f'{P2}/despues/{W}16.16.20 (1).jpeg', None),
    'oficinas-d01': (f'{P2}/despues/{W}16.12.46 (1).jpeg', None),
    'oficinas-d03': (f'{P2}/despues/{W}16.12.46.jpeg', None),
    'oficinas-d02': (f'{P2}/despues/{W}16.12.46 (2).jpeg', None),
    'oficinas-d06': (f'{P2}/despues/{W}16.16.20 (2).jpeg', None),
    'oficinas-d07': (f'{P2}/despues/{W}16.16.20.jpeg', None),
    # Proyecto 2 (antes)
    'oficinas-a04': (f'{P2}/antes/{W}16.12.45.jpeg', None),
    'oficinas-a01': (f'{P2}/antes/{W}16.12.43 (1).jpeg', None),
    'oficinas-a03': (f'{P2}/antes/{W}16.12.45 (1).jpeg', (0, 373, 720, 908)),  # sin barras grises
}
STEPS = [480, 768, 1080, 1440]
os.makedirs(OUT, exist_ok=True)

new = {}
for name, (path, box) in SRC.items():
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    if box:
        im = im.crop(box)
    w, h = im.size
    small = im.resize((8, 8), Image.BILINEAR)
    px = list(small.getdata())
    r, g, b = (sum(p[i] for p in px) // 64 for i in range(3))
    widths = [s for s in STEPS if s < w - 60] + [w]  # nunca por encima del original
    for tw in widths:
        th = round(h * tw / w)
        v = im.resize((tw, th), Image.LANCZOS) if tw != w else im
        v.save(f'{OUT}{name}-{tw}.webp', 'WEBP', quality=80, method=6)
        v.save(f'{OUT}{name}-{tw}.avif', 'AVIF', quality=58, speed=6)
    new[name] = dict(w=w, h=h, color='#%02x%02x%02x' % (r, g, b), widths=widths)
    print(name, w, h, widths, flush=True)

# --- manifiesto: se conservan las imagenes de marca/estudio y se reemplazan las de ejemplo ---
KEEP = {'wood-hero', 'wood-hero-p', 'estudio-desk'}
src = open(MANIFEST, encoding='utf-8').read()
pat = re.compile(r"'([\w-]+)': \{ w: (\d+), h: (\d+), color: '(#[0-9a-f]{6})', widths: \[([\d, ]+)\] \}")
entries = {}
for m in pat.finditer(src):
    entries[m.group(1)] = dict(w=int(m.group(2)), h=int(m.group(3)), color=m.group(4),
                               widths=[int(x) for x in m.group(5).split(',')])
removed = [k for k in entries if k not in KEEP and not k.startswith(('authogar-', 'oficinas-'))]
for k in removed:
    del entries[k]
    for f in os.listdir(OUT):
        if re.match(rf'^{re.escape(k)}-\d+\.(webp|avif)$', f):
            os.remove(OUT + f)
entries.update(new)
head = src.split('export const IMAGE_MANIFEST')[0]
body = ''.join(
    f"  '{k}': {{ w: {v['w']}, h: {v['h']}, color: '{v['color']}', widths: [{', '.join(map(str, v['widths']))}] }},\n"
    for k, v in entries.items()
)
open(MANIFEST, 'w', encoding='utf-8').write(head + 'export const IMAGE_MANIFEST: Record<string, ImageMeta> = {\n' + body + '};\n')
print('retiradas (ejemplos):', removed)

# --- imagen para redes (Open Graph 1200x630) a partir de la portada de cada proyecto ---
OG = {'local-authogar': ('authogar-d03', 0.56), 'oficinas-en-antiguo-deposito': ('oficinas-d08', 0.58)}
for slug, (iid, cy) in OG.items():
    path, box = SRC[iid]
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    w, h = im.size
    ch = round(w * 630 / 1200)
    top = max(0, min(h - ch, round(h * cy - ch / 2)))
    im.crop((0, top, w, top + ch)).resize((1200, 630), Image.LANCZOS).save(
        os.path.join(ROOT, 'public', f'og-{slug}.jpg'), 'JPEG', quality=86, optimize=True, progressive=True)
    print('og', slug)
