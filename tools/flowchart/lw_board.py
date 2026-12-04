"""Hero board "The flow, at a glance" on the Localization Automation page, flow style B.
Run: python3 lw_board.py   (prints problems). The page embeds DESK and MOB."""
import fm
rp=fm.rpath
FLAGS={
 'US':'<path fill="#bd3d44" d="M0 0h640v480H0"/><path stroke="#fff" stroke-width="37" d="M0 55.3h640M0 129h640M0 203h640M0 277h640M0 351h640M0 425h640"/><path fill="#192f5d" d="M0 0h364.8v258.5H0"/>',
 'MX':'<rect width="213" height="480" fill="#006847"/><rect x="213" width="214" height="480" fill="#fff"/><rect x="427" width="213" height="480" fill="#ce1126"/><circle cx="320" cy="240" r="62" fill="#a37b45" opacity=".85"/>',
 'CA':'<path fill="#fff" d="M150.1 0h339.7v480H150z"/><path fill="#d52b1e" d="M-19.7 0h169.8v480H-19.7zm509.5 0h169.8v480H489.9zM201 232l-13.3 4.4 61.4 54c4.7 13.7-1.6 17.8-5.6 25l66.6-8.4-1.6 67 13.9-.3-3.1-66.6 66.7 8c-4.1-8.7-7.8-13.3-4-27.2l61.3-51-10.7-4c-8.8-6.8 3.8-32.6 5.6-48.9 0 0-35.7 12.3-38 5.8l-9.2-17.5-32.6 35.8c-3.5.9-5-.5-5.9-3.5l15-74.8-23.8 13.4q-3.2 1.3-5.2-2.2l-23-46-23.6 47.8q-2.8 2.5-5 .7L264 130.8l13.7 74.1c-1.1 3-3.7 3.8-6.7 2.2l-31.2-35.3c-4 6.5-6.8 17.1-12.2 19.5s-23.5-4.5-35.6-7c4.2 14.8 17 39.6 9 47.7"/>',
 'JP':'<rect width="640" height="480" fill="#fff"/><circle cx="320" cy="240" r="144" fill="#bc002d"/>',
}
def flag(code,x,y,cid,w=24):
    return '<svg x="%s" y="%s" width="%s" height="%s" viewBox="0 0 640 480" class="lw-flag"><g clip-path="url(#%s)">%s</g></svg>'%(x,y,w,round(w*.75,1),cid,FLAGS[code])
GLOBE='<g transform="translate(%s %s) scale(.85)"><circle cx="24" cy="24" r="16" fill="none" stroke="var(--ink3)" stroke-width="2.4"/><ellipse cx="24" cy="24" rx="7" ry="16" fill="none" stroke="var(--ink3)" stroke-width="2.4"/><path d="M8 24h32" stroke="var(--acc)" stroke-width="2.4" stroke-linecap="round"/></g>'
TOGGLE='<g transform="translate(%s %s) scale(.85)"><rect x="6" y="15" width="36" height="18" rx="9" fill="none" stroke="var(--ink3)" stroke-width="2.4"/><circle cx="33" cy="24" r="5.5" fill="var(--acc)"/></g>'
CURSOR='<g transform="translate(%s %s)"><path d="M0 0 L0 20 L5 15.5 L8.5 23 L12 21.5 L8.5 14 L15 14 Z" style="fill:var(--ink);stroke:var(--card)" stroke-width="1.6" stroke-linejoin="round"/></g>'
MK=[('EN','US','Review'),('ES · MX','MX','Revisar'),('FR · CA','CA','Vérifier'),('JA · JP','JP','確認する')]
TITLES=['Customize your plan','Personaliza tu plan','Personnalisez votre plan','プランをカスタマイズ']
def T(x,y,s,cls,anchor=None,extra=''):
    a=' text-anchor="%s"'%anchor if anchor else ''
    return '<text x="%s" y="%s"%s class="%s"%s>%s</text>'%(x,y,a,cls,extra,fm.esc(s))
def defs(p,cid):
    mk=lambda i,col:'<marker id="%s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M1.5 1.5 L8.5 5 L1.5 8.5" fill="none" style="stroke:var(%s)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker>'%(i,col)
    return '<defs>'+mk(p+'i','--ink3')+mk(p+'a','--acc')+'<clipPath id="%s"><rect width="640" height="480" rx="56"/></clipPath></defs>'%cid
def badge(cx,cy,n,label): return '<circle cx="%s" cy="%s" r="12" class="lw-bd"/>'%(cx,cy)+T(cx,cy+4.5,str(n),'lw-bn','middle')+T(cx+20,cy+5.5,label,'lw-tag')
def path(pts,p,green=False,r=12): return '<path d="%s" class="lw-p%s" marker-end="url(#%s)"/><circle cx="%s" cy="%s" r="4" class="lw-sd"/>'%(rp(pts,r),' a' if green else '',p+('a' if green else 'i'),pts[0][0],pts[0][1])
def pill(cx,cy,w,label): return '<g class="lw-pill"><rect x="%s" y="%s" width="%s" height="26" rx="13"/>%s</g>'%(cx-w/2,cy-13,w,T(cx,cy+4.5,label,'lw-pl','middle'))
def plan(x,y,w,h,pad):
    o='<rect x="%s" y="%s" width="%s" height="%s" rx="16" class="lw-n"/><path d="M%s %s H%s" class="lw-ln"/>'%(x,y,w,h,x,y+34,x+w)
    for k in range(3): o+='<circle cx="%s" cy="%s" r="4.5" class="lw-dot"/>'%(x+20+16*k,y+18)
    o+=T(x+76,y+22,'Plan It','lw-sm')
    ty=y+76
    for k,t in enumerate(TITLES): o+=T(x+pad,ty,t,'lw-ft lw-s',extra=' style="--k:%d"'%k)
    cy=y+h-18-36
    o+='<rect x="%s" y="%s" width="124" height="36" rx="18" class="lw-cta"/>'%(x+pad,cy)
    for k,(_,_,b) in enumerate(MK): o+=T(x+pad+62,cy+23,b,'lw-cb lw-s','middle',' style="--k:%d"'%k)
    return o
def src(x,y,w,h,icon,title,sub):
    cy=y+h/2
    return ('<rect x="%s" y="%s" width="%s" height="%s" rx="16" class="lw-n sw"/><rect x="%s" y="%s" width="52" height="52" rx="14" class="lw-ic"/>'%(x,y,w,h,x+14,cy-26)
        +icon%(x+14+5.6,cy-26+5.6)+T(x+78,cy-5,title,'lw-tt')+T(x+78,cy+17,sub,'lw-sm'))
def chips(x0,y0,cw,ch,gx,gy,cid,fy=12):
    o=''
    for k,(code,fc,word) in enumerate(MK):
        x=x0+(k%2)*(cw+gx); y=y0+(k//2)*(ch+gy)
        o+='<rect x="%s" y="%s" width="%s" height="%s" rx="12" class="lw-chip" style="--k:%d"/>'%(x,y,cw,ch,k)
        o+=flag(fc,x+12,y+fy,cid)+T(x+44,y+fy+14,code,'lw-cd')+T(x+12,y+ch-12,word,'lw-sm')
    return o
def desk():
    o='<svg class="lw-d" viewBox="0 0 1120 440" role="img" aria-label="Flow: many languages feed Applanga or Figma Variables, then one click reflects them in Figma" xmlns="http://www.w3.org/2000/svg">'+defs('lwd','lwfcd')
    o+=badge(52,34,1,'Many languages')+badge(442,34,2,'One source')+badge(812,34,3,'One click in Figma')
    o+='<rect x="40" y="84" width="290" height="246" rx="16" class="lw-n"/>'
    o+=chips(56,104,123,60,12,10,'lwfcd')
    o+='<rect x="56" y="244" width="258" height="40" rx="12" class="lw-more"/>'+T(185,269,'+ more markets','lw-sm','middle')+T(56,312,'Every market’s approved wording.','lw-sm')
    o+=path([(330,207),(380,207),(380,137),(426,137)],'lwd')+path([(330,207),(380,207),(380,277),(426,277)],'lwd')
    o+=pill(380,207,64,'feed in')
    o+=src(430,84,260,106,GLOBE,'Applanga','Global Strings plugin')+src(430,224,260,106,TOGGLE,'Figma Variables','One mode per market')+pill(560,207,52,'or')
    o+=path([(690,137),(745,137),(745,110),(796,110)],'lwd',True)+path([(690,277),(745,277),(745,110),(796,110)],'lwd',True)
    o+='<rect x="800" y="84" width="280" height="52" rx="26" class="lw-bt"/>'+T(940,115.5,'Apply market','lw-btt','middle')+'<rect x="800" y="84" width="280" height="52" rx="26" class="lw-ring"/>'+CURSOR%(1040,112)
    o+=path([(940,136),(940,172)],'lwd',True)
    o+=plan(800,176,280,154,22)
    for x,w,t,g in [(430,260,['Applanga or Variables,','your pick. Same result.'],''),(800,280,['Every screen updates.','No more pasting.'],' g')]:
        o+='<rect x="%s" y="362" width="%s" height="60" rx="16" class="lw-st%s"/>'%(x,w,g)+T(x+20,388,t[0],'lw-stt')+T(x+20,408,t[1],'lw-stt')
    return o+'</svg>'
def mob():
    o='<svg class="lw-m" viewBox="0 0 360 920" role="img" aria-label="Flow: many languages feed Applanga or Figma Variables, then one click reflects them in Figma" xmlns="http://www.w3.org/2000/svg">'+defs('lwm','lwfcm')
    o+=badge(32,26,1,'Many languages')
    o+='<rect x="20" y="48" width="320" height="214" rx="16" class="lw-n"/>'+chips(34,64,140,60,12,12,'lwfcm')
    o+='<rect x="34" y="208" width="292" height="38" rx="12" class="lw-more"/>'+T(180,232,'+ more markets','lw-sm','middle')
    o+=path([(180,262),(180,306)],'lwm')+pill(180,284,64,'feed in')
    o+=badge(32,336,2,'One source')
    o+=src(20,360,320,84,GLOBE,'Applanga','Global Strings plugin')+src(20,474,320,84,TOGGLE,'Figma Variables','One mode per market')+pill(180,459,52,'or')
    o+=path([(180,558),(180,602)],'lwm',True)
    o+=badge(32,632,3,'One click in Figma')
    o+='<rect x="20" y="660" width="320" height="50" rx="25" class="lw-bt"/>'+T(180,690.5,'Apply market','lw-btt','middle')+'<rect x="20" y="660" width="320" height="50" rx="25" class="lw-ring"/>'+CURSOR%(296,688)
    o+=path([(180,710),(180,744)],'lwm',True)
    o+=plan(20,750,320,150,20)
    return o+'</svg>'
DESK=desk(); MOB=mob()
if __name__=='__main__': print(len(DESK),len(MOB))
