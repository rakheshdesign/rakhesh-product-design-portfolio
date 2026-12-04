import fm
E=lambda pts,**k:dict(pts=pts,**k)
W=190; GAP=26; X0=129
cx=lambda i:X0+i*(W+GAP)
H=134
def N(i,row_y,id,kind,k,t,s,**kw): return dict(id=id,kind=kind,c=(cx(i),row_y),w=W,minh=H,k=k,t=t,s=s,**kw)
Y1=123; Y2=335; Y3=537; Y4=715
nodes=[
 N(0,Y1,'h1','plain','Default entry',['Review screen'],['Charges listed','Nothing selected','Continue is dim']),
 N(1,Y1,'h2','ok','Selected review',['Every charge','marked'],['Choice per charge','Continue turns','active']),
 N(2,Y1,'h3','ok','Acknowledge',['Confirm sheet'],['You own what','you marked','Confirm or close']),
 N(3,Y1,'h4','ok','Loading',['Submitting…'],['One calm status','line']),
 N(4,Y1,'h5','ok','Confirmation',['Purchases','verified'],['No further action','Done']),
 N(5,Y1,'h6','plain','Exit purchase',['Leave early'],['Nudge to finish','Exit']),
 N(0,Y2,'f1','plain','Default entry',['Review screen'],['Charges listed','Nothing selected','Continue is dim']),
 N(1,Y2,'f2','risk','High-risk review',['A charge marked','not mine'],['Strong, not','red-heavy','Continue']),
 N(2,Y2,'f3','risk','Acknowledge',['Review your','choices'],['Confirm sheet','Confirm or close']),
 N(3,Y2,'f4','risk','Loading',['Submitting…'],['One calm status','line']),
 N(4,Y2,'f5','risk','Fraud analysis',['Replace','your card'],['Action needed','Two plain steps','Begin replacement']),
 N(0,Y3,'f6','risk','Order review',['Confirm order','details'],['Address and method','Submit order']),
 N(1,Y3,'f7','risk','Replacement ordered',['Card is on','the way'],['Order summary','Continue']),
 N(2,Y3,'f8','risk','Account secured',['Stay protected'],['Scam-safety tips','Done']),
 N(3,Y3,'f9','plain','Merchant compromised',['Merchant reset','guidance'],['Apps · Subscriptions','· Wallets','Steps per merchant']),
 N(0,Y4,'f10','plain','Change shipping',['Select shipping','method'],['Optional detour']),
]
def hh(i,y): return [(cx(i)+W/2,y),(cx(i+1)-W/2,y)]
edges=[E(hh(i,Y1),dash=(i==4)) for i in range(5)]
edges+=[E(hh(i,Y2)) for i in range(4)]
edges+=[E([(cx(4),Y2+H/2),(cx(4),Y2+H/2+34),(cx(0),Y2+H/2+34),(cx(0),Y3-H/2)])]
edges+=[E(hh(0,Y3)),E(hh(1,Y3)),E(hh(2,Y3),dash=True)]
edges+=[E([(cx(0),Y3+H/2),(cx(0),Y4-H/2+0)],dash=True)]
legend=(cx(1)-W/2,[('Happy path','fm-ok'),('Fraud path','fm-risk'),('Optional or side screen','fm-plain')])
LEG_Y=Y4-8
svg,probs,bb=fm.build(nodes,edges,'0 0 1328 812','Information architecture flow: the all-mine happy path in five screens, and the not-mine high-risk path through card replacement, with optional exit and side screens',legend,LEG_Y)
svg=fm.lanes(svg,[(10,14,1308,192,'All mine · happy path'),(10,226,1308,572,'Not mine · high-risk path')])
if __name__=='__main__':
    print(probs); print({k:tuple(round(x) for x in v) for k,v in bb.items()})
