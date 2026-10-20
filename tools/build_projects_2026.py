"""Procesa las imagenes de los proyectos sumados en octubre de 2026 (Konke, Bob Milanga, JBG, G55, Vestuarios Kimberley).

Entrada: tools/sources/proyectos-2026/<carpeta tal como la envio el estudio> (originales, no se publican).
Salida:  public/img/<id>-<ancho>.webp|avif, entradas en src/data/imageManifest.ts y public/og-<slug>.jpg

Uso:  python tools/build_projects_2026.py      (requiere Pillow con AVIF y PyMuPDF: pip install pillow pymupdf)

Mismos criterios que build_projects.py: no se retoca, nunca se agranda por encima del original.
Ademas se limita el ancho a 2560 px: los renders llegan a 3358 px y ninguna vista del sitio necesita mas.
Bob Milanga y Kimberley llegaron como carpetas PDF: se rasteriza el area de cada render a su resolucion nativa
y las laminas de planos a 220 dpi (recortadas sin el rotulo).
"""
import os, re
import pymupdf
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, 'tools', 'sources', 'proyectos-2026')
OUT = os.path.join(ROOT, 'public', 'img')
MANIFEST = os.path.join(ROOT, 'src', 'data', 'imageManifest.ts')
STEPS = [480, 768, 1080, 1440, 1920]
MAX_W = 2560
PAT = re.compile(r"  '([\w-]+)': \{ w: (\d+), h: (\d+), color: '(#[0-9a-f]{6})', widths: \[([\d, ]+)\] \},\n")

JBG = 'Obra JBG/WhatsApp-Image-2026-10-20-at-2.08.47-PM'
G55 = 'Obra g55/WhatsApp Image 2026-10-20 at 2.08.4'
KON = 'Obra KONKE/WhatsApp Image 2026-10-20 at 2.08.'
BOB = 'Proyecto Bob Milanga/CARPETA METODIKA - PROYECTO BOB MILANGA.pdf'
KIM = 'Kimberley Vestuarios/Metodika - Kimberley - Vestuarios Basquet - Independencia - 19.10.2026.pdf'

# id -> (archivo, recorte opcional (izq, arriba, der, abajo))
PHOTOS = {
    # JBG (renders)
    'jbg-01': (f'{JBG}-_1_.webp', None),
    'jbg-02': (f'{JBG}-_2_.webp', None),
    'jbg-03': (f'{JBG}-_3_.webp', None),
    'jbg-04': (f'{JBG}-_4_.webp', None),
    'jbg-05': (f'{JBG}-_5_.webp', None),
    'jbg-06': (f'{JBG}.webp', None),
    # G55 (renders)
    'g55-01': (f'{G55}8 PM (1).webp', None),
    'g55-02': (f'{G55}8 PM (2).webp', None),
    'g55-03': (f'{G55}8 PM (3).webp', None),
    'g55-04': (f'{G55}8 PM (4).webp', None),
    'g55-05': (f'{G55}8 PM.webp', None),
    'g55-06': (f'{G55}9 PM (1).webp', None),
    'g55-07': (f'{G55}9 PM.webp', None),
    # Konke (fotografias). Se omite "2.08.50 PM (3)": muestra el sector todavia en obra.
    'konke-cover': (f'{KON}49 PM (1).jpeg', None),
    'konke-cover-p': (f'{KON}51 PM (1).jpeg', None),  # fachada: portada en celular
    'konke-02': (f'{KON}49 PM (2).jpeg', None),
    'konke-03': (f'{KON}49 PM.jpeg', None),
    'konke-04': (f'{KON}50 PM (1).jpeg', None),
    'konke-05': (f'{KON}50 PM (2).jpeg', (0, 0, 1100, 960)),  # sin la persona sentada en el borde derecho
    'konke-06': (f'{KON}50 PM.jpeg', None),
    'konke-08': (f'{KON}51 PM (2).jpeg', None),
    'konke-09': (f'{KON}51 PM.jpeg', None),
}

# id -> (pdf, pagina) : renders, se toma la imagen mas grande de la pagina con lo que tenga encima
RENDERS = {
    'bob-04': (BOB, 4),
    'bob-06': (BOB, 6),
    'bob-10': (BOB, 10),
    'bob-26': (BOB, 26),
    'bob-50': (BOB, 50),
    'bob-51': (BOB, 51),
    'bob-52': (BOB, 52),
    'bob-53': (BOB, 53),
    'bob-54': (BOB, 54),
    'bob-55': (BOB, 55),
    'bob-56': (BOB, 56),
    'kim-04': (KIM, 4),
    'kim-05': (KIM, 5),
    'kim-06': (KIM, 6),
    'kim-07': (KIM, 7),
    'kim-08': (KIM, 8),
}

# id -> (pdf, pagina) : laminas de planos, sin el rotulo gris inferior
DRAWINGS = {
    'kim-plano': (KIM, 3),
    'bob-plano': (BOB, 14),
    'bob-axo-salon': (BOB, 40),
    'bob-axo-ingreso': (BOB, 41),
}

# slug -> (id de la imagen, centro vertical del recorte 0..1)
OG = {
    'konke': ('konke-cover', 0.5),
    'bob-milanga': ('bob-10', 0.5),
    'jbg': ('jbg-01', 0.5),
    'g55': ('g55-04', 0.5),
    'vestuarios-kimberley': ('kim-08', 0.5),
}


def render_area(pdf, page):
    pg = pymupdf.open(os.path.join(SRC_DIR, pdf))[page - 1]
    best = None
    for x in pg.get_images(full=True):
        for r in pg.get_image_rects(x[0]):
            r = r & pg.rect
            if not r.is_empty and (best is None or r.get_area() > best[1].get_area()):
                best = (x, r)
    x, r = best
    zoom = x[2] / r.width
    pix = pg.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=r)
    return Image.frombytes('RGB', (pix.width, pix.height), pix.samples)


def render_sheet(pdf, page):
    pg = pymupdf.open(os.path.join(SRC_DIR, pdf))[page - 1]
    pix = pg.get_pixmap(dpi=220)
    im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
    g = im.convert('L')
    w, h = g.size
    # el rotulo es una franja gris claro a todo el ancho en el tercio inferior: se corta por encima
    cut = h
    for y in range(int(h * 0.6), h):
        row = g.crop((int(w * 0.3), y, int(w * 0.7), y + 1)).getextrema()
        if 225 <= row[0] and row[1] <= 248:
            cut = y
            break
    im = im.crop((0, 0, w, cut))
    box = ImageOps.invert(im.convert('L')).point(lambda v: 255 if v > 18 else 0).getbbox()
    pad = 40
    return im.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(w, box[2] + pad), min(cut, box[3] + pad)))


def read_manifest():
    src = open(MANIFEST, encoding='utf-8').read()
    return src, {m.group(1): m.group(0) for m in PAT.finditer(src)}


def write_entry(name, line):
    src, entries = read_manifest()
    if name in entries:
        src = src.replace(entries[name], line)
    else:
        head, _, tail = src.rpartition('};')
        src = head + line + '};' + tail
    open(MANIFEST, 'w', encoding='utf-8').write(src)


def save(name, im, quality=(80, 58)):
    w, h = im.size
    r, g, b = im.resize((1, 1), Image.BOX).getpixel((0, 0))
    top = min(w, MAX_W)
    widths = [s for s in STEPS if s < top - 60] + [top]
    for tw in widths:
        v = im.resize((tw, round(h * tw / w)), Image.LANCZOS) if tw != w else im
        v.save(os.path.join(OUT, f'{name}-{tw}.webp'), 'WEBP', quality=quality[0], method=6)
        v.save(os.path.join(OUT, f'{name}-{tw}.avif'), 'AVIF', quality=quality[1], speed=6)
    W, H = top, round(h * top / w)
    write_entry(name, f"  '{name}': {{ w: {W}, h: {H}, color: '#{r:02x}{g:02x}{b:02x}', widths: [{', '.join(map(str, widths))}] }},\n")
    print(name, W, H, widths, flush=True)


loaded = {}
for name, (path, box) in PHOTOS.items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC_DIR, path))).convert('RGB')
    loaded[name] = im.crop(box) if box else im
for name, (pdf, page) in RENDERS.items():
    loaded[name] = render_area(pdf, page)
for name, im in loaded.items():
    save(name, im)
for name, (pdf, page) in DRAWINGS.items():
    save(name, render_sheet(pdf, page), quality=(86, 66))  # lineas finas: algo mas de calidad

for slug, (iid, cy) in OG.items():
    im = loaded[iid]
    w, h = im.size
    ch = round(w * 630 / 1200)
    if ch > h:  # imagen mas alta que ancha en proporcion: se recorta a lo ancho
        cw = round(h * 1200 / 630)
        x0 = (w - cw) // 2
        im, w, ch = im.crop((x0, 0, x0 + cw, h)), cw, h
    t = max(0, min(h - ch, round(h * cy - ch / 2)))
    im.crop((0, t, w, t + ch)).resize((1200, 630), Image.LANCZOS).save(
        os.path.join(ROOT, 'public', f'og-{slug}.jpg'), 'JPEG', quality=86, optimize=True, progressive=True)
    print('og', slug)
