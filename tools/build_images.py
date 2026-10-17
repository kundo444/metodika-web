"""Recorta y optimiza las fotografias extraidas del Brand Book.
Salida: public/img/<id>-<w>.webp|avif + src/data/imageManifest.ts"""
import json, os, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
SP='/tmp/claude-0/-home-claude/f31b30db-d1fe-5c78-a8a5-6278468fd8ba/scratchpad/imgs/'
OUT='/home/claude/metodika/public/img/'
os.makedirs(OUT,exist_ok=True)
wood=Image.open(SP+'im-015-001.png').convert('RGB')
house=Image.open(SP+'im-021-009.jp2').convert('RGB')
def jp(n): return Image.open(SP+n).convert('RGB')
SRC=[
 ('wood-hero',wood,(0,250,4000,2500)),
 ('wood-mid',wood,(0,1700,4000,3950)),
 ('wood-beams',wood,(1200,0,4000,1870)),
 ('wood-slats',wood,(0,3300,2700,6000)),
 ('wood-tall',wood,(1000,2200,3400,5200)),
 ('wood-wide',wood,(0,3500,4000,5200)),
 ('house-main',house,(0,170,1085,1080)),
 ('house-strip',house,(0,770,1920,1080)),
 ('obra-site',jp('im-080-060.jp2'),None),
 ('obra-scaffold',jp('im-077-057.jp2'),None),
 ('obra-hoarding',jp('im-030-019.jp2'),None),
 ('obra-cartel',jp('im-028-014.jp2'),None),
 ('estudio-desk',jp('im-004-000.jp2'),None),
]
STEPS=[480,768,1080,1440,1920,2560,3200]
only=set(sys.argv[1:])
manifest={}
for name,im,box in SRC:
    if only and name not in only: continue
    c=im.crop(box) if box else im
    w,h=c.size
    small=c.resize((8,8),Image.BILINEAR)
    px=list(small.getdata()); r=sum(p[0] for p in px)//64; g=sum(p[1] for p in px)//64; b=sum(p[2] for p in px)//64
    widths=[s for s in STEPS if s<=w]
    if w not in widths and w<=3300 and (not widths or w-widths[-1]>200): widths.append(w)
    for tw in widths:
        th=round(h*tw/w)
        r_im=c.resize((tw,th),Image.LANCZOS) if tw!=w else c
        r_im.save(f'{OUT}{name}-{tw}.webp','WEBP',quality=76,method=6)
        r_im.save(f'{OUT}{name}-{tw}.avif','AVIF',quality=50,speed=7)
    manifest[name]={'w':w,'h':h,'color':'#%02x%02x%02x'%(r,g,b),'widths':widths}
    print(name,w,h,widths,flush=True)
mpath='/tmp/claude-0/-home-claude/f31b30db-d1fe-5c78-a8a5-6278468fd8ba/scratchpad/gen/manifest_part_%s.json'%('_'.join(sorted(only)) or 'all')
json.dump(manifest,open(mpath,'w'))
