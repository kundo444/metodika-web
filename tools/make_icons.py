"""Genera favicon/PNG/og-image a partir de los vectores oficiales (public/brand) y una foto de ejemplo.
Requiere Playwright (Chromium) y Pillow. Uso: python3 -I tools/make_icons.py"""
import io, os
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PUB = os.path.join(ROOT, 'public')

def svg_png(page, svg_markup, w, h, bg=None):
    html = f'<html><body style="margin:0;background:{bg or "transparent"}">{svg_markup}</body></html>'
    page.set_viewport_size({'width': w, 'height': h})
    page.set_content(html)
    return page.screenshot(omit_background=bg is None, clip={'x': 0, 'y': 0, 'width': w, 'height': h})

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page()
    k_gray = open(os.path.join(PUB, 'brand/isotipo-gray.svg')).read()
    k_terra = open(os.path.join(PUB, 'brand/isotipo-terracotta.svg')).read()
    # iconos de app: K gris sobre negro estructural, con margen de seguridad
    def icon(size, pad):
        inner = int(size * (1 - 2 * pad))
        k = k_gray.replace('<svg ', f'<svg width="{inner}" height="{inner}" style="position:absolute;left:{(size-inner)//2}px;top:{(size-inner)//2}px" ', 1)
        return svg_png(page, f'<div style="position:relative;width:{size}px;height:{size}px;background:#1D1D1D">{k}</div>', size, size, '#1D1D1D')
    for name, size, pad in [('favicon-32.png', 32, 0.12), ('apple-touch-icon.png', 180, 0.22), ('icon-192.png', 192, 0.22), ('icon-512.png', 512, 0.22)]:
        open(os.path.join(PUB, name), 'wb').write(icon(size, pad)); print(name)
    # Open Graph 1200x630: foto + logo blanco (calado)
    photo = Image.open(os.path.join(PUB, 'img/wood-hero-1920.webp')).convert('RGB')
    W, H = 1200, 630
    ratio = max(W / photo.width, H / photo.height)
    ph = photo.resize((int(photo.width * ratio), int(photo.height * ratio)), Image.LANCZOS)
    ph = ph.crop(((ph.width - W) // 2, int((ph.height - H) * 0.45), (ph.width - W) // 2 + W, int((ph.height - H) * 0.45) + H))
    veil = Image.new('RGB', (W, H), (29, 29, 29)); ph = Image.blend(ph, veil, 0.42)
    logo = open(os.path.join(PUB, 'brand/logo-white.svg')).read().replace('width="431.0" height="136.7"', 'width="420" height="133"')
    png = svg_png(page, logo, 420, 133)
    lg = Image.open(io.BytesIO(png)).convert('RGBA')
    ph = ph.convert('RGBA'); ph.alpha_composite(lg, (72, H - 133 - 72))
    ph.convert('RGB').save(os.path.join(PUB, 'og-image.jpg'), quality=88, optimize=True); print('og-image.jpg')
    b.close()
