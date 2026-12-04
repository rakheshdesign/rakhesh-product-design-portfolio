import fm
E=lambda pts,**k:dict(pts=pts,**k)
nodes=[
 dict(id='e1',kind='start',c=(90,70),w=160,t=['Push','notification'],s=[],minh=60),
 dict(id='e2',kind='start',c=(90,170),w=160,t=['Inline banner'],s=[],minh=60),
 dict(id='e3',kind='start',c=(90,270),w=160,t=['Email'],s=[],minh=60),
 dict(id='e4',kind='start',c=(90,370),w=160,t=['SMS'],s=[],minh=60),
 dict(id='rv',kind='decision',c=(345,220),w=210,h=130,t=['Review screen','5 charges']),
 dict(id='ack',kind='ok',c=(670,220),w=150,t=['Acknowledge'],s=[]),
 dict(id='end',kind='screen',c=(910,220),w=150,t=['End screen'],s=['Social message'],thumb=[('bar',.8),('bar',.55),('btn',0)]),
 dict(id='sc1',kind='decision',c=(560,430),w=170,h=120,t=['Scenario']),
 dict(id='ap',kind='screen',c=(910,430),w=150,t=['Social message'],s=['Call us'],thumb=[('bar',.8),('bar',.55),('btn',0)]),
 dict(id='l3',kind='decision',c=(560,640),w=240,h=130,t=['Last 3 approved','charges']),
 dict(id='sc2',kind='decision',c=(910,640),w=170,h=120,t=['Scenario']),
 dict(id='hr',kind='warn',c=(1225,640),w=240,t=['1 Merchant reset guidance','2 Card replacement','3 Social message'],s=[]),
 dict(id='call',kind='warn',c=(560,781),w=240,t=['Call us','More verification needed'],s=[]),
 dict(id='soc',kind='screen',c=(910,817),w=150,t=['Social message'],s=[],thumb=[('bar',.8),('bar',.55),('btn',0)]),
]
edges=[
 E([(170,70),(205,70),(205,220),(240,220)]),
 E([(170,170),(205,170),(205,220),(240,220)]),
 E([(170,270),(205,270),(205,220),(240,220)]),
 E([(170,370),(205,370),(205,220),(240,220)]),
 E([(450,220),(595,220)],label=('All recognized',522,220)),
 E([(745,220),(835,220)]),
 E([(345,285),(345,430),(475,430)],label=('Not recognized',345,358)),
 E([(645,430),(835,430)],label=('Approved charges',740,430)),
 E([(560,490),(560,575)],label=('Not approved',560,532)),
 E([(680,640),(825,640)],label=('Recognized',752,640)),
 E([(995,640),(1105,640)],label=('High risk',1050,640)),
 E([(1225,681),(1225,748)],label=('Then card replacement',1225,716)),
 E([(560,705),(560,748)],label=('Not recognized',560,728)),
 E([(910,700),(910,748)],label=('All other',910,724)),
]
legend=(10,[('Entry point','fm-start'),('Screen','fm-card'),('Decision','fm-dec'),('Good result','fm-ok'),('Caution','fm-warn')])
svg,probs,bb=fm.build(nodes,edges,'-5 20 1365 930','User flow whiteboard: four entry points lead to the review screen, which branches into all recognized, not recognized, and high-risk paths',legend,915)
if __name__=='__main__':
    print(probs); print({k:tuple(round(x) for x in v) for k,v in bb.items()})
