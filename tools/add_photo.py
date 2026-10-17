"""Suma una fotografia suelta al sitio (sin rehacer todas las demas).

Uso:
  python tools/add_photo.py <id> <archivo>          genera public/img/<id>-<ancho>.webp|avif y lo anota en el manifiesto
  python tools/add_photo.py <id> --copy-from <id2>  duplica una imagen ya procesada con otro id (mismos archivos)

Mismos criterios que build_projects.py: no se retoca, nunca se agranda por encima del original.
El segundo modo sirve para la direccion de arte mobile: <id>-p conserva en celulares la foto que ya estaba.
"""
import os, re, shutil, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'img')
MANIFEST = os.path.join(ROOT, 'src', 'data', 'imageManifest.ts')
STEPS = [480, 768, 1080, 1440, 1920]
PAT = re.compile(r"  '([\w-]+)': \{ w: (\d+), h: (\d+), color: '(#[0-9a-f]{6})', widths: \[([\d, ]+)\] \},\n")


def read_manifest():
    src = open(MANIFEST, encoding='utf-8').read()
    return src, {m.group(1): m.group(0) for m in PAT.finditer(src)}


def write_entry(name, line):
    src, entries = read_manifest()
    if name in entries:
        src = src.replace(entries[name], line)
    else:
        head, _, tail = src.rpartition('};')  # cierre del objeto IMAGE_MANIFEST (el ultimo del archivo)
        src = head + line + '};' + tail
    open(MANIFEST, 'w', encoding='utf-8').write(src)


def entry(name, w, h, color, widths):
    return f"  '{name}': {{ w: {w}, h: {h}, color: '{color}', widths: [{', '.join(map(str, widths))}] }},\n"


name = sys.argv[1]
if sys.argv[2] == '--copy-from':
    base = sys.argv[3]
    _, entries = read_manifest()
    m = PAT.match(entries[base])
    for f in os.listdir(OUT):
        if re.match(rf'^{re.escape(base)}-\d+\.(webp|avif)$', f):
            shutil.copyfile(os.path.join(OUT, f), os.path.join(OUT, name + f[len(base):]))
    write_entry(name, entries[base].replace(f"'{base}'", f"'{name}'", 1))
    print(name, '<-', base)
else:
    im = ImageOps.exif_transpose(Image.open(sys.argv[2])).convert('RGB')
    w, h = im.size
    r, g, b = im.resize((1, 1), Image.BOX).getpixel((0, 0))  # color medio (fondo mientras carga)
    widths = [s for s in STEPS if s < w - 60] + [w]
    for tw in widths:
        v = im.resize((tw, round(h * tw / w)), Image.LANCZOS) if tw != w else im
        v.save(os.path.join(OUT, f'{name}-{tw}.webp'), 'WEBP', quality=80, method=6)
        v.save(os.path.join(OUT, f'{name}-{tw}.avif'), 'AVIF', quality=58, speed=6)
    write_entry(name, entry(name, w, h, '#%02x%02x%02x' % (r, g, b), widths))
    print(name, w, h, widths)
