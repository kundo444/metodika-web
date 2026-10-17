"""Ensambla 'Metodika Display' (Orbitron Medium, SIL OFL) a partir de los
subconjuntos embebidos en el Brand Book. Cubre A-Z, a-z, 0-9, ¡¿?!$%&+/=, Ñ ñ,
Á É Í Ó Ú y '.'. Es un RESPALDO: en produccion se carga Orbitron completo
desde Google Fonts. Para reemplazarlo, ver public/fonts/README.md."""
import copy
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph
SP='/tmp/claude-0/-home-claude/f31b30db-d1fe-5c78-a8a5-6278468fd8ba/scratchpad/fonts/'
base=TTFont(SP+'DQENAR_Orbitron-Regular_208.ttf')
s545=TTFont(SP+'DQENAR_Orbitron-Regular_545.ttf')
s793=TTFont(SP+'DQENAR_Orbitron-Regular_793.ttf')
g=base['glyf']
def has_outline(font,name):
    gl=font['glyf'][name]; return gl.numberOfContours!=0
# copiar glifos faltantes desde otros subconjuntos
for src in (s545,s793):
    for name in src.getGlyphOrder():
        if name in g.keys() and g[name].numberOfContours==0 and has_outline(src,name):
            g[name]=copy.deepcopy(src['glyf'][name])
# acentos compuestos: Á É Í Ó Ú sobre mayusculas (acento centrado sobre el avance)
acute=base['glyf']['acutecomb']
assert acute.numberOfContours!=0, 'acutecomb sin contorno'
tmpl=copy.deepcopy(s545['glyf']['Aacute'])
for cap,gn in (('A','Aacute'),('E','Eacute'),('I','Iacute'),('O','Oacute'),('U','Uacute')):
    adv=base['hmtx'][cap][0]
    comp=copy.deepcopy(tmpl)
    comp.components[0].glyphName=cap; comp.components[0].x=0; comp.components[0].y=0
    comp.components[1].glyphName='acutecomb'; comp.components[1].x=round(adv/2); comp.components[1].y=140
    g[gn]=comp
# cmap: solo codigos con contorno (+ espacio) para que el resto caiga al fallback
def drawn(name):
    gl=g[name]
    if gl.numberOfContours==0: return False
    return True
cmap=base['cmap']
for st in cmap.tables:
    st.cmap={c:n for c,n in st.cmap.items() if c==0x20 or (n in g.keys() and drawn(n))}
kept=sorted(base.getBestCmap())
print('codigos cubiertos:',''.join(chr(c) for c in kept if c>32))
# renombrar (OFL: no usar el Reserved Font Name 'Orbitron' en versiones modificadas)
for rec in base['name'].names:
    if rec.nameID in (1,16): rec.string='Metodika Display'
    elif rec.nameID in (2,17): rec.string='Medium'
    elif rec.nameID==4: rec.string='Metodika Display Medium'
    elif rec.nameID==6: rec.string='MetodikaDisplay-Medium'
    elif rec.nameID==3: rec.string='MetodikaDisplay-Medium;subset-from-Orbitron-OFL'
base['OS/2'].usWeightClass=500
if 'post' in base: base['post'].formatType=3.0
out='/home/claude/metodika/public/fonts/'
base.flavor='woff'
base.save(out+'metodika-display-medium.woff')
print('ok')
