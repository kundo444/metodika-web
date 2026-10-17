"""Genera los assets de marca (logo, isotipo K, patrones) a partir de las
paginas vectoriales del Brand Book METODIKA (pdftocairo -svg). No reconstruye
nada con tipografias: usa los trazados originales del PDF."""
import re, json, os
SP='/tmp/claude-0/-home-claude/f31b30db-d1fe-5c78-a8a5-6278468fd8ba/scratchpad'
OUT='/home/claude/metodika'
parts=json.load(open(f'{SP}/gen/logo_parts.json'))
glyphs=parts['glyphs']

def r2(d, nd=2):
    return re.sub(r'-?\d+\.\d+', lambda m: ('%.*f'%(nd,float(m.group(0)))).rstrip('0').rstrip('.'), d)

X0,Y0=647.8,236.7
W,H=431.0,136.7
TERRA='#A55247'; BLACK='#1D1D1D'; GRAY='#D6D7D5'; DEEP='#86433A'

fg_paths=''.join(f'<path d="{r2(d)}"/>' for d in parts['letters'])
txt=''.join(f'<path transform="translate({x:.2f} {y:.2f})" d="{r2(glyphs[g])}"/>' for g,x,y in parts['texts'])
k_d=r2(parts['k'])
rules=''.join(f'<path d="M{a:.2f} {b:.2f}L{c:.2f} {d:.2f}"/>' for a,b,c,d in parts['rules'])

def logo_inner(fg,k,rule):
    return (f'<g transform="translate({-X0} {-Y0})">'
            f'<g fill="{fg}">{fg_paths}{txt}</g>'
            f'<path fill="{k}" d="{k_d}"/>'
            f'<g stroke="{rule}" stroke-width="1.973" fill="none">{rules}</g></g>')

def write(path, s):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    open(path,'w').write(s)

variants={
 'primary':(BLACK,TERRA,TERRA),          # negro/terracota sobre gris o blanco
 'on-dark':(GRAY,TERRA,TERRA),           # gris/terracota sobre negro
 'on-terracotta':(GRAY,GRAY,GRAY),       # gris sobre terracota
 'white':('#FFFFFF','#FFFFFF','#FFFFFF') # calado blanco sobre fotografia
}
for name,(fg,k,rule) in variants.items():
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="METODIKA Proyecto Arquitectos">'
         f'{logo_inner(fg,k,rule)}</svg>')
    write(f'{OUT}/public/brand/logo-{name}.svg', svg)

# markup parametrizable por CSS para el componente React
ts=f"""// GENERADO por tools/brand-extraction/gen_brand.py desde el Brand Book (trazados vectoriales originales).
// No editar a mano. Colores controlados por variables CSS: --lg-fg, --lg-k, --lg-rule.
export const LOGO_VIEWBOX = '0 0 {W} {H}';
export const LOGO_RATIO = {W/H:.5f};
export const LOGO_MARKUP =
  '<g transform="translate({-X0} {-Y0})">' +
  '<g class="lg-fg">{fg_paths}{txt}</g>' +
  '<path class="lg-k" d="{k_d}"/>' +
  '<g class="lg-rule" fill="none" stroke-width="1.973">{rules}</g></g>';
"""
write(f'{OUT}/src/brand/logoMarkup.ts', ts)

# isotipo K (p20, panel 1)
s=open(f'{SP}/svg/p20.svg').read().split('</defs>')[1]
m=[mm for mm in re.finditer(r'<path[^>]*fill="rgb\(63\.922119%, 32\.156372%, 27\.842712%\)"[^>]*? d="([^"]*)"',s)]
# el primer path terracota con bbox ~ (787,211)-(940,398)
kd=None
for mm in m:
    d=mm.group(1); n=[float(x) for x in re.findall(r'-?\d+\.?\d*',d)]
    xs=n[0::2]; ys=n[1::2]
    if 780<min(xs)<800 and 205<min(ys)<215 and max(xs)<945:
        kd=d; bx=(min(xs),min(ys),max(xs),max(ys)); break
assert kd, 'isotipo no encontrado'
kw,kh=bx[2]-bx[0],bx[3]-bx[1]
print('isotipo bbox',bx,kw,kh)
# normalizar a origen (0,0) trasladando los numeros del path
def shift(d,dx,dy):
    toks=re.findall(r'[MLCZ]|-?\d+\.?\d*',d); out=[]; i=0; cmd=None; idx=0
    for t in toks:
        if t in 'MLCZ': out.append(t); idx=0; continue
        v=float(t)-(dx if idx%2==0 else dy); idx+=1
        out.append('%.2f'%v)
    return ' '.join(out)
k0=shift(kd,bx[0],bx[1])
K_W,K_H=round(kw,2),round(kh,2)
ts2=f"""// GENERADO por tools/brand-extraction/gen_brand.py (isotipo K del Brand Book, pagina 20).
export const K_VIEWBOX = '0 0 {K_W} {K_H}';
export const K_RATIO = {kw/kh:.5f};
export const K_PATH = '{k0}';
"""
write(f'{OUT}/src/brand/kMark.ts', ts2)
for name,col in {'terracotta':TERRA,'gray':GRAY,'black':BLACK,'white':'#FFFFFF'}.items():
    write(f'{OUT}/public/brand/isotipo-{name}.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {K_W} {K_H}" width="{K_W}" height="{K_H}"><path fill="{col}" d="{k0}"/></svg>')
# favicon: K terracota (visible en pestanas claras y oscuras)
pad=14; fw=K_W+pad*2; fh=K_H+pad*2
write(f'{OUT}/public/favicon.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fw:.2f} {fh:.2f}"><path transform="translate({pad} {pad})" fill="{TERRA}" d="{k0}"/></svg>')

# patron reticulado K (par K + K espejada, gaps segun pagina 2 del manual)
gx,gy=K_W*0.1535,K_H*0.1212   # 18.8/120.9 y 17.9/147.8 del modulo original
TW=2*K_W+gx; TH=K_H+gy
tile=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {TW:.2f} {TH:.2f}" width="{TW:.2f}" height="{TH:.2f}">'
      f'<path fill="#000" d="{k0}"/><path fill="#000" transform="translate({2*K_W:.2f} 0) scale(-1 1)" d="{k0}"/></svg>')
write(f'{OUT}/public/brand/k-lattice.svg', tile)
print('lattice tile', TW, TH)

# composicion modular K (portada p.1): fondo terracota profundo + 3 poligonos
s1=open(f'{SP}/svg/p1.svg').read().split('</defs>')[1]
polys=[]
for mm in re.finditer(r'<path[^>]*fill="rgb\(63\.922119%, 32\.156372%, 27\.842712%\)"[^>]*? d="([^"]*)"',s1):
    d=mm.group(1); n=[float(x) for x in re.findall(r'-?\d+\.?\d*',d)]
    if max(n)-min(n)>300: polys.append(r2(d,1))
print('modular polys',len(polys))
mod=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">'
     f'<rect width="1920" height="1080" fill="{DEEP}"/>'+''.join(f'<path fill="{TERRA}" d="{d}"/>' for d in polys)+'</svg>')
write(f'{OUT}/public/brand/k-modular.svg', mod)
# solo formas (para mascara/recorte): poligonos claros
write(f'{OUT}/src/brand/modular.ts', "// GENERADO: formas del sistema modular K (portada del Brand Book).\nexport const MODULAR_VIEWBOX = '0 0 1920 1080';\nexport const MODULAR_PATHS = " + json.dumps(polys) + ";\n")

# --- version compacta (sin epigrafe ni bajada): uso en tamaños chicos (cabecera). Brand book p.12:
# "se utiliza la version sin el epigrafe ni la bajada" para tamaños minimos limite.
import re as _re
xs=[];ys=[]
for d in parts['letters']+[parts['k']]:
    n=[float(x) for x in _re.findall(r'-?\d+\.?\d*',d)]
    xs+=n[0::2]; ys+=n[1::2]
cx0,cy0,cx1,cy1=min(xs),min(ys),max(xs),max(ys)
print('compact bbox',cx0,cy0,cx1,cy1)
CW,CH=round(cx1-cx0,2),round(cy1-cy0,2)
cinner=(f'<g transform="translate({-cx0:.2f} {-cy0:.2f})"><g class="lg-fg">{fg_paths}</g><path class="lg-k" d="{k_d}"/></g>')
ts3=f"""// GENERADO (version compacta: sin epigrafe ni bajada, segun el brand book p.12)
export const LOGO_COMPACT_VIEWBOX = '0 0 {CW} {CH}';
export const LOGO_COMPACT_RATIO = {CW/CH:.5f};
export const LOGO_COMPACT_MARKUP = '{cinner}';
"""
write(f'{OUT}/src/brand/logoCompact.ts', ts3)
for name,(fg,k,rule) in variants.items():
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {CW} {CH}" width="{CW}" height="{CH}" role="img" aria-label="METODIKA">'
         f'<g transform="translate({-cx0:.2f} {-cy0:.2f})"><g fill="{fg}">{fg_paths}</g><path fill="{k}" d="{k_d}"/></g></svg>')
    write(f'{OUT}/public/brand/logo-compact-{name}.svg', svg)
