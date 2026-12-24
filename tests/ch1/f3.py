import json; from kbm import *
c=lambda a,d,h,ty: "CAM(%s,%s,%s,%s);"%(a,d,h,ty)
S=go([UP, "PL(300,2000);{const p=R.loc(P.pos).map(Math.round);R.mv=[];R.cast('m_fist',[1,p[0]+300,p[1],0.75]);ADV(0.62);R.cast('m_fist',[0,p[0]-300,p[1],0.75]);ADV(0.55);}"+c(0.6,4300,600,1600),"ADV(0.62);"+c(0.6,4300,600,1600),"ADV(0.12);"+c(0.6,4300,600,1600),"ADV(0.3);"+c(0.6,4300,600,1600),
 "READY();PL(200,1000);MV('m_stomp',[1,...R.loc(P.pos).map(Math.round),0.75]);ADV(1.1);"+c(0.6,3900,600,1600),"ADV(0.5);"+c(0.6,3900,600,1600),
 "READY();PL(200,1300);MV('m_bite',R.loc(P.pos).map(Math.round));ADV(0.6);"+c(1.0,3900,600,1600),"ADV(0.3);"+c(1.0,3900,600,1600),
 "READY();PL(200,1700);MV('m_sweep',[1]);ADV(1.45);"+c(0.3,4100,900,1400),
 "READY();R.go(6);ADV(2.4);"+c(0.5,4300,700,1500),"ADV(2.4);"+c(0.5,4300,700,1500),"ADV(3.6);"+c(0.5,4300,700,1500)])
json.dump(S,open('f3.json','w'))
