# the lettering: one Urdu word as a drawing, two small font files
import os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb
F='/opt/npmf/'; O='/home/claude/b2/f/'; os.makedirs(O,exist_ok=True)
def sub(src,out,text,pin=None):
    f=TTFont(src)
    if pin: f=instancer.instantiateVariableFont(f,pin); f.flavor=None; f.save('/tmp/_i.ttf'); f=TTFont('/tmp/_i.ttf')
    if 'gvar' in f: f['gvar'].variations={g:(f['gvar'].variations[g] if g in f['gvar'].variations else []) for g in f.getGlyphOrder()}
    o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; o.hinting=False; s=subset.Subsetter(o); s.populate(text=text); s.subset(f); f.flavor='woff2'; f.save(O+out); print(out,os.path.getsize(O+out))
LAT=''.join(map(chr,range(32,127)))+'\u00d7\u2190\u2191\u2192\u2193\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u2212\u2713\u221e\u00e9'
sub(F+'fontsource-variable-anek-latin-6.0.1/package/files/anek-latin-latin-wdth-normal.woff2','anek.woff2',LAT,{'wdth':88,'wght':(500,800)})
sub(F+'fontsource-shrikhand-6.0.0/package/files/shrikhand-latin-400-normal.woff2','shrikhand.woff2',LAT)
def word(t,src):
    p='/tmp/_n.ttf'; f=TTFont(src); f.flavor=None; f.save(p); fc=hb.Face(hb.Blob.from_file_path(p)); fo=hb.Font(fc); b=hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(fo,b,{}); gs=f.getGlyphSet(); n=f.getGlyphOrder(); x=0; y=0; out=[]
    for i,q in zip(b.glyph_infos,b.glyph_positions):
        g=n[i.codepoint]; s=SVGPathPen(gs,ntos=lambda v:str(round(v))); gs[g].draw(TransformPen(s,(1,0,0,-1,x+q.x_offset,-(y+q.y_offset)))); out.append((g,i.cluster,x+q.x_offset,y+q.y_offset,s.getCommands())); x+=q.x_advance; y+=q.y_advance
    return out,x,fc.upem
if __name__=='__main__':
    o,w,u=word('بو کاٹا',F+'fontsource-noto-nastaliq-urdu-6.0.0/package/files/noto-nastaliq-urdu-arabic-700-normal.woff2'); print('width',w,'em',u)
    for g in o: print(g[0],g[1],g[2],g[3],len(g[4]))
    open('/tmp/urdu.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -{u*1.6:.0f} {w+400} {u*3:.0f}">'+''.join(f'<path d="{g[4]}" fill="{"#e0115f" if i%2 else "#14204a"}"/>' for i,g in enumerate(o))+'</svg>')
    K='<g transform="translate(1752 226) rotate(24)"><path fill="var(--kt,#ffc21a)" d="M0-188C72-168 152-122 196-34L0 168-196-34C-152-122-72-168 0-188Z"/><path fill="var(--kt,#ffc21a)" d="M0 150l58 92H-58Z"/><path fill="none" stroke="var(--kl,#14204a)" stroke-width="11" d="M0-188V168M-190-36C-120-124 120-124 190-36"/></g>'
    body=''.join(f'<path d="{g[4]}"/>' for i,g in enumerate(o) if g[4] and g[0]!='glyph00011')
    sym=f'<symbol id="bk" viewBox="96 -1116 1890 1606"><g fill="currentColor">{body}</g><path fill="none" stroke="currentColor" stroke-width="15" stroke-linecap="round" d="M1748 214C1660 452 1392 372 1240 96"/>{K}</symbol>'
    open('/home/claude/asli/out/logo.txt','w').write(sym); print('logo',len(sym))
