import fm
E=lambda pts,**k:dict(pts=pts,**k)
# ---- desktop (wide) ----
Tb=[('bar',.8),('bar',.55),('bar',.7)]
nodes=[
 dict(id='v',kind='screen',c=(200,150),w=200,t=['Verbiage'],s=['Wording per market'],thumb=[('bar',.85),('bar',.6),('bar',.75)]),
 dict(id='t',kind='screen',c=(480,150),w=200,t=['Real-user testing'],s=['With real market users'],thumb=[('bar',.8),('two',0),('btn',0)]),
 dict(id='a',kind='screen',c=(760,150),w=200,t=['Approval'],s=['Inside Applanga'],thumb=[('bar',.8),('step',0),('step',0),('btn',0)]),
 dict(id='r1',kind='screen',c=(520,400),w=200,t=['Figma Variables'],s=['Route 1 · Switch'],thumb=[('bar',.8),('drop',0)]),
 dict(id='r2',kind='screen',c=(1000,400),w=200,t=['Global Strings plugin'],s=['Route 2 · Sync'],thumb=[('bar',.8),('step',0),('btn',0)]),
 dict(id='out',kind='ok',c=(760,400),w=200,t=['Every screen','updates'],s=['Mode switch or one click']),
 dict(id='ad',kind='ok',c=(760,640),w=230,t=['Adopting the process'],s=['One shared way of working']),
 dict(id='gd',kind='start',c=(1110,640),w=250,t=['Guidelines'],s=['Product, Tech and Design']),
]
edges=[
 E([(300,150),(380,150)]),
 E([(580,150),(660,150)]),
 E([(760,219),(760,250),(520,250),(520,331)],label=('Either route',640,250)),
 E([(760,219),(760,250),(1000,250),(1000,331)]),
 E([(620,400),(660,400)]),
 E([(900,400),(860,400)]),
 E([(760,443),(760,605)]),
 E([(985,640),(875,640)]),
]
legend=(10,[('Step','fm-card'),('Team practice','fm-start'),('Outcome','fm-ok')])
svg,probs,bb=fm.build(nodes,edges,'-5 20 1285 780','Ecosystem workflow from wording to design. Content team: write the wording, test it with real market users, approve it in Applanga. Design: switch it with Figma Variables or sync it with the Global Strings plugin, so every screen updates. Product and Tech adopt the process with shared guidelines.',legend,755)
svg=fm.lanes(svg,[(10,40,1265,200,'Content team'),(10,270,1265,260,'Design'),(10,560,1265,170,'Product and Tech')])
# ---- mobile (tall) ----
nm=[
 dict(id='v',kind='screen',c=(180,125),w=220,t=['Verbiage'],s=['Wording per market'],thumb=[('bar',.85),('bar',.6),('bar',.75)]),
 dict(id='t',kind='screen',c=(180,299),w=220,t=['Real-user testing'],s=['With real market users'],thumb=[('bar',.8),('two',0),('btn',0)]),
 dict(id='a',kind='screen',c=(180,473),w=220,t=['Approval'],s=['Inside Applanga'],thumb=[('bar',.8),('step',0),('step',0),('btn',0)]),
 dict(id='r1',kind='screen',c=(95,701),w=150,t=['Figma','Variables'],s=['Route 1 · Switch'],thumb=[('bar',.8),('drop',0)]),
 dict(id='r2',kind='screen',c=(265,701),w=150,t=['Global Strings','plugin'],s=['Route 2 · Sync'],thumb=[('bar',.8),('step',0),('btn',0)]),
 dict(id='out',kind='ok',c=(180,880),w=240,t=['Every screen','updates'],s=['Mode switch or one click']),
 dict(id='ad',kind='ok',c=(180,1050),w=260,t=['Adopting the process'],s=['One shared way of working']),
 dict(id='gd',kind='start',c=(180,1170),w=260,t=['Guidelines'],s=['Product, Tech and Design']),
]
em=[
 E([(180,194),(180,230)]),
 E([(180,368),(180,404)]),
 E([(180,542),(180,604),(95,604),(95,636)],label=('Either route',180,604)),
 E([(180,604),(265,604),(265,636)]),
]
em=[E([(180,194),(180,230)]),E([(180,368),(180,404)])]
E2=[]
E2.append(E([(180,542),(180,604),(95,604),(95,624)]))
E2.append(E([(180,604),(265,604),(265,624)],label=('Either route',180,604)))
em+=E2
em+=[E([(95,778),(95,805),(180,805),(180,837)]),E([(265,778),(265,805),(180,805)]),E([(180,923),(180,1016)]),E([(180,1136),(180,1085)])]
svgm,probm,bbm=fm.build(nm,em,'0 0 360 1270','Ecosystem workflow from wording to design, vertical. Content team: verbiage, real-user testing, approval in Applanga. Design: Figma Variables or the Global Strings plugin, so every screen updates. Product and Tech adopt the process with guidelines.')
svgm=fm.lanes(svgm,[(10,12,340,570,'Content team'),(10,586,340,360,'Design'),(10,960,340,290,'Product and Tech')])
if __name__=='__main__':
    print(probs,probm); print({k:tuple(round(x) for x in v) for k,v in bb.items()}); print({k:tuple(round(x) for x in v) for k,v in bbm.items()})
