"""Recortes verticales (direccion de arte mobile) de las imagenes a pantalla completa.
Salida: public/img/<id>-p-<w>.webp|avif y entradas '<id>-p' en src/data/imageManifest.ts"""
import re, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
SP='/tmp/claude-0/-home-claude/f31b30db-d1fe-5c78-a8a5-6278468fd8ba/scratchpad/imgs/'
OUT='/home/claude/metodika/public/img/'
MAN='/home/claude/metodika/src/data/imageManifest.ts'
wood=Image.open(SP+'im-015-001.png').convert('RGB')
def jp(n): return Image.open(SP+n).convert('RGB')
# (id, imagen, caja horizontal-vertical del recorte original ya aplicado, foco x 0..1, relacion ancho/alto)
SRC=[
 ('wood-hero',wood,(0,250,4000,2500),0.56,0.62),
 ('wood-mid',wood,(0,1700,4000,3950),0.52,0.62),
 ('obra-site',jp('im-080-060.jp2'),None,0.40,0.62),
]
STEPS=[480,768,1080]
man=open(MAN).read()
lines=[]
for name,im,box,fx,ratio in SRC:
    c=im.crop(box) if box else im
    W,H=c.size
    cw=round(H*ratio)
    x0=max(0,min(W-cw,round(W*fx-cw/2)))
    p=c.crop((x0,0,x0+cw,H))
    small=p.resize((8,8),Image.BILINEAR); px=list(small.getdata())
    col='#%02x%02x%02x'%tuple(sum(q[i] for q in px)//64 for i in range(3))
    widths=[s for s in STEPS if s<=cw]
    if cw not in widths and cw-widths[-1]>150: widths.append(cw)
    for tw in widths:
        th=round(H*tw/cw)
        r=p.resize((tw,th),Image.LANCZOS) if tw!=cw else p
        r.save(f'{OUT}{name}-p-{tw}.webp','WEBP',quality=74,method=6)
        r.save(f'{OUT}{name}-p-{tw}.avif','AVIF',quality=48,speed=7)
    lines.append(f"  '{name}-p': {{ w: {cw}, h: {H}, color: '{col}', widths: {widths} }},")
    print(name,cw,H,widths)
man=re.sub(r"  '[a-z-]+-p': \{[^\n]*\n",'',man)
man=man.rstrip().rstrip('};').rstrip()
man+='\n'+'\n'.join(lines)+'\n};\n'
open(MAN,'w').write(man)
