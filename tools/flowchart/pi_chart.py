import fm, sys
E=lambda pts,**k:dict(pts=pts,**k)
TH=[[('bar',.8),('card',0),('btn',0)],[('bar',.7),('bar',.5),('btn',0)],[('bar',.6),('bar',.85),('btn',0)],[('bar',.8),('two',0),('btn',0)],[('bar',.8),('bar',.55),('bar',.7),('btn',0)],[('step',0),('step',0),('btn',0)]]
T=[(['Statements'],['Plan It, one tap']),(['Plan It'],['Active plans, new']),(['Enter','amount'],['Within the limits']),(['Create','plan'],['Pick 3, 6 or 9']),(['Review &','confirm'],['Cost, legal terms']),(['Thank you'],['Choose AutoPay'])]
# ---- wide ----
nodes=[]; edges=[]
for i,((t,s),th) in enumerate(zip(T,TH)):
    nodes.append(dict(id='s%d'%i,kind='screen',c=(95+190*i,140),w=156,t=t,s=s,thumb=th))
    if i<5: edges.append(E([(95+190*i+78,140),(95+190*(i+1)-78,140)]))
nodes+= [dict(id='std',kind='warn',c=(570,305),w=178,t=['Standard term'],s=['Promo details set aside'],minh=64),
         dict(id='pro',kind='ok',c=(760,305),w=178,t=['Promo banner'],s=['6 months is the default']),
         dict(id='both',kind='ok',c=(950,305),w=178,t=['Both prices'],s=['Promo and without'])]
edges+=[E([(665,217),(665,252),(570,252),(570,273)],dash=True),
        E([(665,217),(665,252),(760,252),(760,273)],dash=True),
        E([(855,217),(855,252),(950,252),(950,273)],dash=True)]
legend=(10,[('Screen','fm-card'),('Promo','fm-ok'),('Standard term','fm-warn')])
svg,probs,bb=fm.build(nodes,edges,'-5 30 1150 360','Plan It flow in six screens: Statements, Plan It, Enter amount, Create plan, Review and confirm, Thank you. On Create plan, the promotional 6 months is the default and a banner says so; a standard 3 or 9 month term sets promo details aside. Review and confirm shows both prices.',legend,356)
# ---- tall ----
nm=[]; em=[]
for i,((t,s),th) in enumerate(zip(T,TH)):
    nm.append(dict(id='s%d'%i,kind='screen',c=(120,110+190*i),w=190,t=t,s=s,thumb=th))
    if i<5: em.append(E([(120,110+190*i+(12+72+22+16*(len(t)-1)+18+14)/2),(120,110+190*(i+1)-(12+72+22+16*(len(T[i+1][0])-1)+18+14)/2)]))
y4=110+190*3; y5=110+190*4
nm+= [dict(id='pro',kind='ok',c=(345,y4-52),w=170,t=['Promo banner'],s=['6 months is the default']),
      dict(id='std',kind='warn',c=(345,y4+52),w=170,t=['Standard term'],s=['Promo set aside']),
      dict(id='both',kind='ok',c=(345,y5),w=170,t=['Both prices'],s=['Promo and without'])]
em+=[E([(215,y4),(238,y4),(238,y4-52),(260,y4-52)],dash=True),E([(215,y4),(238,y4),(238,y4+52),(260,y4+52)],dash=True),E([(215,y5),(260,y5)],dash=True)]
legm=(10,[('Screen','fm-card'),('Promo','fm-ok'),('Standard','fm-warn')])
svgm,probm,bbm=fm.build(nm,em,'-5 30 450 1130','Plan It flow in six screens, top to bottom: Statements, Plan It, Enter amount, Create plan, Review and confirm, Thank you. Notes: promo banner with 6 months default, standard term sets promo aside, review shows both prices.',legm,1112)
if __name__=='__main__':
    print(probs,probm)
    open('/tmp/claude-0/qa/pi_wide.svg','w').write(svg); open('/tmp/claude-0/qa/pi_tall.svg','w').write(svgm)
