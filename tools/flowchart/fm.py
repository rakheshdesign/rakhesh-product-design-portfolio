import html, math
from PIL import ImageFont
import os, io
_HERE=os.path.dirname(os.path.abspath(__file__))
_INTER='/usr/share/fonts/opentype/inter/'
def _sg():
    # Space Grotesk Bold from the résumé fonts (woff2 needs the brotli package); falls back to Inter SemiBold.
    try:
        from fontTools.ttLib import TTFont
        f=TTFont(os.path.join(_HERE,'..','..','resume','fonts','sg','space-grotesk-latin-700-normal.woff2')); f.flavor=None
        b=io.BytesIO(); f.save(b); b.seek(0); return ImageFont.truetype(b,100)
    except Exception:
        return ImageFont.truetype(_INTER+'Inter-SemiBold.otf',100)
F={'t':_sg(),'s':ImageFont.truetype(_INTER+'Inter-Regular.otf',100),'c':ImageFont.truetype(_INTER+'Inter-SemiBold.otf',100)}
F['k']=F['c']
def tw(txt,kind,size): return F[kind].getlength(txt)*size/100
def esc(t): return html.escape(t,quote=False)
PROBLEMS=[]
SIZES={'t':15,'s':12.5,'c':12.5,'k':11.2}
def rpath(pts,r=12):
    d='M%s %s'%pts[0]
    for i in range(1,len(pts)-1):
        x0,y0=pts[i-1];x1,y1=pts[i];x2,y2=pts[i+1]
        l1=math.hypot(x1-x0,y1-y0);l2=math.hypot(x2-x1,y2-y1)
        rr=min(r,l1/2,l2/2)
        ax=x1+(x0-x1)/l1*rr; ay=y1+(y0-y1)/l1*rr
        bx=x1+(x2-x1)/l2*rr; by=y1+(y2-y1)/l2*rr
        d+=' L%.1f %.1f Q%s %s %.1f %.1f'%(ax,ay,x1,y1,bx,by)
    return d+' L%s %s'%pts[-1]
def text(x,y,lines,cls,lh,kind,maxw,anchor='start',name=''):
    o='<text x="%s" y="%s" class="%s" text-anchor="%s">'%(x,y,cls,anchor)
    for i,l in enumerate(lines):
        w=tw(l,kind,SIZES[kind])
        if w>maxw: PROBLEMS.append('%s: "%s" is %.0f wide, room %.0f'%(name,l,w,maxw))
        o+='<tspan x="%s" dy="%s">%s</tspan>'%(x,0 if i==0 else lh,esc(l))
    return o+'</text>'
THUMBH=72
def thumb(x,y,w,kind,tone=''):
    h=THUMBH; tc=' w' if tone else ''
    s='<rect x="%s" y="%s" width="%s" height="%s" rx="8" class="fm-th%s"/>'%(x,y,w,h,tc)
    yy=y+12
    for t,v in kind:
        if t=='bar': s+='<rect x="%s" y="%s" width="%.1f" height="6" rx="3" class="fm-bar"/>'%(x+10,yy,(w-20)*v); yy+=12
        elif t=='two':
            cw=(w-26)/2
            s+='<rect x="%s" y="%s" width="%.1f" height="18" rx="5" class="fm-bar a"/><rect x="%.1f" y="%s" width="%.1f" height="18" rx="5" class="fm-bar"/>'%(x+10,yy,cw,x+16+cw,yy,cw); yy+=26
        elif t=='step':
            s+='<circle cx="%s" cy="%s" r="4" class="fm-bar a"/><rect x="%s" y="%s" width="%.1f" height="6" rx="3" class="fm-bar"/>'%(x+16,yy+3,x+26,yy,(w-46)*0.8); yy+=12
        elif t=='drop': s+='<rect x="%s" y="%s" width="%s" height="24" rx="6" class="fm-bar a"/>'%(x+10,yy,w-20); yy+=30
        elif t=='card': s+='<rect x="%s" y="%s" width="%.1f" height="14" rx="4" class="fm-bar a"/>'%(x+10,yy,(w-26)/2); s+='<rect x="%.1f" y="%s" width="%.1f" height="14" rx="4" class="fm-bar"/>'%(x+16+(w-26)/2,yy,(w-26)/2); yy+=20
        elif t=='btn': s+='<rect x="%s" y="%s" width="36" height="9" rx="4.5" class="fm-btn%s"/>'%(x+w-46,y+h-15,tc)
    return s
def card_h(): return 12+THUMBH+22+16+18+14   # two-line titles
def build(nodes,edges,vb,label,legend=None,legend_y=None):
    PROBLEMS.clear()
    o='<svg class="rs-svg" viewBox="%s" role="img" aria-label="%s" xmlns="http://www.w3.org/2000/svg">'%(vb,esc(label))
    mk='fm%d'%(abs(hash(label))%1000)
    o+='<defs><marker id="%sa" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto"><path d="M2 2 10 6 2 10" fill="none" stroke="var(--ink3)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker><marker id="%sd" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6"><circle cx="5" cy="5" r="4" fill="var(--acc)"/></marker></defs>'%(mk,mk)
    for e in edges:
        dash=' stroke-dasharray="5 6"' if e.get('dash') else ''
        o+='<path d="%s" class="fm-ln"%s marker-start="url(#%sd)" marker-end="url(#%sa)"/>'%(rpath(e['pts'],e.get('r',10)),dash,mk,mk)
    bbox={}
    for n in nodes:
        k=n['kind']; cx,cy=n['c']; w=n.get('w',150); name=n['id']
        if k=='decision':
            dw,dh=n.get('w',170),n.get('h',118)
            o+='<path d="M%s %s L%s %s L%s %s L%s %s Z" class="fm-dec"/>'%(cx,cy-dh/2,cx+dw/2,cy,cx,cy+dh/2,cx-dw/2,cy)
            nt=len(n['t']); y0=cy+5-(nt-1)*8
            o+=text(cx,y0,n['t'],'fm-dt',16,'t',dw*0.52,'middle',name)
            bbox[name]=(cx-dw/2,cy-dh/2,dw,dh); continue
        if k=='screen':
            h=12+THUMBH+22+16*(len(n['t'])-1)+18+14; x,y=cx-w/2,cy-h/2
            o+='<g><rect x="%s" y="%s" width="%s" height="%s" rx="16" class="fm-card%s"/>'%(x,y,w,h,' cw' if n.get('tone') else '')
            o+=thumb(x+12,y+12,w-24,n['thumb'],n.get('tone',''))
            ty=y+12+THUMBH+22
            o+=text(x+12,ty,n['t'],'fm-ct',16,'t',w-24,'start',name)
            o+=text(x+12,ty+16*(len(n['t'])-1)+18,n['s'],'fm-cs',15,'s',w-24,'start',name)
            o+='</g>'; bbox[name]=(x,y,w,h); continue
        # pills: start / ok / risk
        cls={'start':'fm-start','ok':'fm-ok','risk':'fm-risk','warn':'fm-warn','plain':'fm-plain'}[k]
        nt,ns=len(n['t']),len(n['s'])
        kk=n.get('k'); ex=18 if kk else 0   # optional small kicker line above the title
        block=17*(nt-1)+(6+15*ns if ns else 0)
        h=max(n.get('minh',64),block+ex+14+34)
        x,y=cx-w/2,cy-h/2
        o+='<rect x="%s" y="%s" width="%s" height="%s" rx="%s" class="%s"/>'%(x,y,w,h,min(n.get('rx',26),h/2),cls)
        padl=34 if k=='start' else 20
        b1=cy-(block+ex+9)/2+12+ex   # cap-height approx 11
        if kk: o+=text(x+padl,b1-17,[kk.upper()],'fm-kk',0,'k',w-padl-14,'start',name)
        if k=='start': o+='<circle cx="%s" cy="%s" r="4.5" class="fm-sd"/>'%(x+19,b1-5)
        o+=text(x+padl,b1,n['t'],'fm-pt',17,'t',w-padl-14,'start',name)
        if ns: o+=text(x+padl,b1+17*(nt-1)+20,n['s'],'fm-ps',15,'s',w-padl-14,'start',name)
        bbox[name]=(x,y,w,h)
    for e in edges:
        lab=e.get('label')
        if lab:
            t,lx,ly=lab; wd=tw(t,'c',12.5)+26
            o+='<g><rect x="%.1f" y="%s" width="%.1f" height="26" rx="13" class="fm-chip"/><text x="%s" y="%s" class="fm-chipt" text-anchor="middle">%s</text></g>'%(lx-wd/2,ly-13,wd,lx,ly+4.5,esc(t))
    if legend:
        o+='<text x="%s" y="%s" class="fm-lg">LEGEND</text>'%(legend[0],legend_y+12)
        xs=legend[0]+78
        for t,cls in legend[1]:
            o+='<rect x="%s" y="%s" width="26" height="16" rx="5" class="%s"/><text x="%s" y="%s" class="fm-lg2">%s</text>'%(xs,legend_y,cls,xs+36,legend_y+12.5,t); xs+=36+tw(t,'s',12.5)+34
    o+='</svg>'
    return o,list(PROBLEMS),bbox
def lanes(svg,items):
    # soft background bands with a small label; inserted right after </defs> so nodes sit on top
    o=''
    for x,y,w,h,label in items:
        o+='<rect x="%s" y="%s" width="%s" height="%s" rx="20" class="fm-lane"/><text x="%s" y="%s" class="fm-ll">%s</text>'%(x,y,w,h,x+22,y+26,esc(label.upper()))
    return svg.replace('</defs>','</defs>'+o,1)
FMCSS='''
.rs-svg .fm-ln{fill:none;stroke:var(--ink3);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.rs-svg .fm-card{fill:var(--card);filter:drop-shadow(0 4px 10px rgba(16,19,24,.13))}
.rs-svg .fm-th{fill:var(--card2)}
.rs-svg .fm-th.w{fill:color-mix(in srgb,var(--warn) 14%,var(--card2))}
.rs-svg .fm-card.cw{fill:color-mix(in srgb,var(--warn) 12%,var(--card))}
.rs-svg .fm-btn.w{fill:var(--warn)}
.rs-svg .fm-bar{fill:var(--line)}
.rs-svg .fm-bar.a{fill:color-mix(in srgb,var(--acc) 30%,var(--card))}
.rs-svg .fm-btn{fill:var(--fill)}
.rs-svg .fm-ct{font:600 15px 'Space Grotesk',system-ui,sans-serif;fill:var(--ink)}
.rs-svg .fm-cs{font:400 12.5px Inter,system-ui,sans-serif;fill:var(--ink3)}
.rs-svg .fm-start{fill:color-mix(in srgb,var(--acc) 14%,var(--card));filter:drop-shadow(0 3px 8px rgba(16,19,24,.10))}
.rs-svg .fm-sd{fill:var(--acc)}
.rs-svg .fm-pt{font:600 15px 'Space Grotesk',system-ui,sans-serif;fill:var(--ink)}
.rs-svg .fm-ps{font:400 12.5px Inter,system-ui,sans-serif;fill:var(--ink2)}
.rs-svg .fm-dec{fill:color-mix(in srgb,var(--warn) 20%,var(--card));filter:drop-shadow(0 4px 10px rgba(16,19,24,.13))}
.rs-svg .fm-dt{font:600 15px 'Space Grotesk',system-ui,sans-serif;fill:var(--ink)}
.rs-svg .fm-ok{fill:color-mix(in srgb,var(--acc) 18%,var(--card));filter:drop-shadow(0 3px 8px rgba(16,19,24,.10))}
.rs-svg .fm-risk{fill:color-mix(in srgb,var(--bad) 14%,var(--card));filter:drop-shadow(0 3px 8px rgba(16,19,24,.10))}
.rs-svg .fm-warn{fill:color-mix(in srgb,var(--warn) 20%,var(--card));filter:drop-shadow(0 3px 8px rgba(16,19,24,.10))}
.rs-svg .fm-plain{fill:var(--card);filter:drop-shadow(0 3px 8px rgba(16,19,24,.12))}
.rs-svg .fm-kk{font:700 10.5px 'Space Grotesk',system-ui,sans-serif;letter-spacing:.07em;fill:var(--ink3)}
.rs-svg .fm-chip{fill:var(--card);filter:drop-shadow(0 2px 5px rgba(16,19,24,.15))}
.rs-svg .fm-chipt{font:600 12.5px Inter,system-ui,sans-serif;fill:var(--ink2)}
.rs-svg .fm-lane{fill:var(--card2)}
.rs-svg .fm-ll{font:700 11px 'Space Grotesk',system-ui,sans-serif;letter-spacing:.08em;fill:var(--ink3)}
.rs-svg .fm-lg{font:700 11px 'Space Grotesk',system-ui,sans-serif;letter-spacing:.08em;fill:var(--ink3)}
.rs-svg .fm-lg2{font:500 12.5px Inter,system-ui,sans-serif;fill:var(--ink2)}
.th[data-theme="dark"] .rs-svg .fm-card.cw{fill:color-mix(in srgb,var(--warn) 16%,var(--elev,var(--card2)))}
.th[data-theme="dark"] .rs-svg .fm-plain{fill:var(--elev,var(--card2))}
.th[data-theme="dark"] .rs-svg .fm-card,.th[data-theme="dark"] .rs-svg .fm-chip{fill:var(--elev,var(--card2))}
.th[data-theme="dark"] .rs-svg .fm-th{fill:var(--card)}
.th[data-theme="dark"] .rs-svg .fm-lane{fill:var(--card)}
'''
