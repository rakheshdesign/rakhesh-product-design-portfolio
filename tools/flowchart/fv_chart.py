import fm
T=[('bar',.9),('bar',.6),('two',0),('btn',0)]
nodes=[
 dict(id='e1',kind='start',c=(85,200),w=150,t=['In the request'],s=['Just before','submit']),
 dict(id='e2',kind='start',c=(85,420),w=150,t=['From an email'],s=['After submit,','when documents','are needed']),
 dict(id='land',kind='screen',c=(280,310),w=150,t=['We need','more info'],s=['One landing screen'],thumb=T),
 dict(id='dec',kind='decision',c=(485,310),w=170,h=118,t=['Connect or','upload?']),
 dict(id='conn',kind='screen',c=(735,200),w=150,t=['Sign in at','the bank'],s=['Secure widget'],thumb=[('bar',.8),('step',0),('step',0),('step',0),('btn',0)]),
 dict(id='upl',kind='screen',c=(735,420),w=150,t=['Drag and drop','PDFs'],s=['Own saved files'],thumb=[('bar',.8),('drop',0),('btn',0)]),
 dict(id='ok',kind='ok',c=(930,200),w=150,t=['Statements','pulled in'],s=['No human error']),
 dict(id='risk',kind='risk',c=(930,420),w=150,t=['Human error','risk'],s=['Rejection','or delay']),
 dict(id='fin',kind='screen',c=(1125,310),w=150,t=['Financial','statements'],s=['Upload only'],thumb=[('bar',.8),('drop',0),('btn',0)]),
 dict(id='rev',kind='screen',c=(1320,310),w=150,t=['Review','and submit'],s=['Review begins'],thumb=[('bar',.8),('bar',.55),('bar',.7),('btn',0)]),
]
E=lambda pts,**k:dict(pts=pts,**k)
edges=[
 E([(160,200),(182,200),(182,310),(205,310)]),
 E([(160,420),(182,420),(182,310),(205,310)]),
 E([(355,310),(400,310)]),
 E([(570,310),(615,310),(615,200),(660,200)],label=('Recommended',615,252)),
 E([(570,310),(615,310),(615,420),(660,420)],label=('Fallback',615,368)),
 E([(810,200),(855,200)]),
 E([(810,420),(855,420)]),
 E([(1005,200),(1027,200),(1027,310),(1050,310)]),
 E([(1005,420),(1027,420),(1027,310),(1050,310)]),
 E([(1200,310),(1245,310)]),
 E([(930,157),(930,104),(1320,104),(1320,233)],dash=True,r=12,label=('Bank statements only: skip',1125,104)),
]
legend=(10,[('Entry point','fm-start'),('Screen','fm-card'),('Decision','fm-dec'),('Good result','fm-ok'),('Risk','fm-risk')])
DX=44
def sh(x): return x+DX if x>=650 else x
for n in nodes: n['c']=(sh(n['c'][0]),n['c'][1])
for e in edges:
    e['pts']=[(sh(x),y) for x,y in e['pts']]
    if e.get('label'):
        t,lx,ly=e['label']; e['label']=(t,sh(lx) if lx>=650 else lx,ly)
# decision branch elbows sit mid-gap
for e in edges[3:5]:
    e['pts']=[(570,310),(627,310),(627,e['pts'][2][1]),(e['pts'][3][0],e['pts'][3][1])]
    t,lx,ly=e['label']; e['label']=(t,627,ly)
svg,probs,bb=fm.build(nodes,edges,'-5 66 1459 482','Whiteboard: user flow for the Financial Verification step. Two ways in lead to one landing screen. Customers choose Connect to Bank or Upload documents. Financial statements, when asked, are always uploaded. Then review and submit.',legend,516)
if __name__=='__main__':
    print(probs); print({k:tuple(round(x) for x in v) for k,v in bb.items()})
