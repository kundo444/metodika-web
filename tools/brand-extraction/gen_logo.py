import re, json, sys, os
SP='/tmp/claude-0/-home-claude/f31b30db-d1fe-5c78-a8a5-6278468fd8ba/scratchpad'
s=open(f'{SP}/svg/p14.svg').read()
defs, body = s.split('</defs>')
# glyph defs
glyphs={}
for m in re.finditer(r'<g id="(glyph-0-\d+)">\s*<path d="([^"]*)"\s*/>\s*</g>', defs):
    glyphs[m.group(1)]=m.group(2)
lines=body.strip().split('\n')
panel=lines[1:48]   # panel 1 content (after bg rect line 0)
letters=[];k=None;texts=[];rules=[]
i=0
cur=None
for l in panel:
    if l.startswith('<path') and 'stroke=' in l and 'fill="none"' in l:
        d=re.search(r' d="([^"]*)"',l).group(1)
        tr=re.search(r'matrix\(([^)]*)\)',l).group(1).split(',')
        tx,ty=float(tr[4]),float(tr[5])
        n=[float(x) for x in re.findall(r'-?\d+\.?\d*',d)]
        x1,y1,x2,y2=n[0]+tx,ty-n[1],n[2]+tx,ty-n[3]
        rules.append((round(x1,3),round(y1,3),round(x2,3),round(y2,3)))
    elif l.startswith('<path'):
        d=re.search(r' d="([^"]*)"',l).group(1)
        if 'rgb(63.922119%' in l: k=d
        else: letters.append(d)
    elif l.startswith('<use'):
        gid=re.search(r'href="#(glyph-0-\d+)"',l).group(1)
        x=float(re.search(r' x="([^"]*)"',l).group(1)); y=float(re.search(r' y="([^"]*)"',l).group(1))
        texts.append((gid,x,y))
print('letters',len(letters),'K',bool(k),'glyph uses',len(texts),'rules',rules)
def raw(fg='#000',kc='#a55247',rc='#a55247'):
    out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="500 200 700 200" width="1400" height="400"><g id="logo">']
    out.append(f'<g fill="{fg}">'+''.join(f'<path d="{d}"/>' for d in letters)+''.join(f'<path transform="translate({x} {y})" d="{glyphs[g]}"/>' for g,x,y in texts)+'</g>')
    out.append(f'<path fill="{kc}" d="{k}"/>')
    out.append(f'<g stroke="{rc}" stroke-width="1.973" fill="none">'+''.join(f'<path d="M{a} {b}L{c} {d}"/>' for a,b,c,d in rules)+'</g>')
    out.append('</g></svg>')
    return ''.join(out)
open(f'{SP}/gen/logo_raw.svg','w').write(raw())
json.dump({'letters':letters,'k':k,'texts':texts,'rules':rules,'glyphs':glyphs},open(f'{SP}/gen/logo_parts.json','w'))
