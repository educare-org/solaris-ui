"""Create outlined wordmark and lockup candidates from a local Geist Sans font.
Requires Python fonttools. No font binaries are distributed. Review the result visually.
Usage: python tools/outline_wordmark.py /path/to/Geist.ttf output-directory
"""
import argparse
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import math

def generate(font_path, out):
    font=TTFont(font_path)
    if 'fvar' in font:
        font=instantiateVariableFont(font, {'wght':500}, inplace=False)
    gs=font.getGlyphSet(); cmap=font.getBestCmap(); em=font['head'].unitsPerEm
    scale=58/em; tracking=-2; xpos=0; items=[]; bounds=[]
    for char in 'solaris':
        name=cmap[ord(char)]; glyph=gs[name]; b=BoundsPen(gs); glyph.draw(b)
        if b.bounds:
            x0,y0,x1,y1=b.bounds; bounds.append((xpos+x0*scale,-y1*scale,xpos+x1*scale,-y0*scale))
        pen=SVGPathPen(gs); glyph.draw(TransformPen(pen,(scale,0,0,-scale,xpos,0)))
        items.append(pen.getCommands()); xpos+=glyph.width*scale+tracking
    x0=min(b[0] for b in bounds); y0=min(b[1] for b in bounds); x1=max(b[2] for b in bounds); y1=max(b[3] for b in bounds)
    w=x1-x0; h=y1-y0
    paths=''.join(f'<path d="{p}"/>' for p in items)
    def word(x,y,col): return f'<g fill="{col}" transform="translate({x-x0:.4f} {y-y0:.4f})">{paths}</g>'
    s=39; a=math.radians(18); x=s*math.cos(a); y=s*math.sin(a)
    p1=f'M{60-x:.6f} {60-y:.6f} A39 39 0 0 1 {60+x:.6f} {60-y:.6f}'
    p2=f'M{60+x:.6f} {60+y:.6f} A39 39 0 0 1 {60-x:.6f} {60+y:.6f}'
    def symbol(col): return f'<g transform="rotate(-35 60 60)" fill="none" stroke="{col}" stroke-width="10" stroke-linecap="butt"><path d="{p1}"/><path d="{p2}"/></g><circle cx="60" cy="60" r="13.5" fill="{col}"/>'
    def save(name,body,width,height): (out/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.4f} {height:.4f}" role="img" aria-label="Solaris"><title>Solaris</title>{body}</svg>\n',encoding='utf-8')
    out.mkdir(parents=True,exist_ok=True)
    for suffix,col in [('', 'currentColor'),('-on-light','#171717'),('-on-dark','#F5F5F5')]:
        save('wordmark'+suffix+'.svg',word(4,4,col),w+8,h+8)
        # 90px symbol canvas; visible orbit diameter ~66px. 18px nominal gap to text.
        save('lockup-horizontal'+suffix+'.svg',f'<g transform="scale(.75)">{symbol(col)}</g>'+word(96,45-h/2,col),100+w,90)
        width=max(120,w+16); save('lockup-vertical'+suffix+'.svg',f'<g transform="translate({(width-120)/2:.4f} 0)">{symbol(col)}</g>'+word((width-w)/2,113,col),width,121+h)
    return w,h
if __name__=='__main__':
    p=argparse.ArgumentParser(); p.add_argument('font',type=Path); p.add_argument('output',type=Path); a=p.parse_args(); generate(a.font,a.output)
