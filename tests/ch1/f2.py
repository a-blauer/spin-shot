import json; from kbm import *
c=lambda a,d,h,ty: "CAM(%s,%s,%s,%s);"%(a,d,h,ty)
eye=lambda x,y,ty=2500: "{const q=R.at(%s,0,%s);const l=R.loc(q);L(l[0],l[1],95,...R.loc(R.head.getWorldPosition(new __THREE.Vector3())),%s);__sim(1,{},1/600);}"%(x,y,ty)
S=go([UP, "R.next=()=>{};ADV(1);"+eye(0,2300), eye(-900,1400), eye(1500,2300), eye(0,3000),
 "PL(100,2100);MV('m_spew',[R.B.a,1]);ADV(0.6);"+eye(100,2200,1900),"ADV(0.9);"+eye(100,2200,1500),"ADV(0.6);"+eye(100,2200,1500),"ADV(0.4);"+c(0.9,3600,1300,1300),
 "READY();R.tell('crew',2);ADV(1.25);"+c(2.4,4300,2600,3300),"ADV(0.6);"+c(2.4,4300,2600,3300),
 "R.tell('crew',1);ADV(2.2);"+c(2.4,4300,2600,3300),"R.cast('m_tear');ADV(2.6);"+c(0.5,4300,700,2600)])
json.dump(S,open('f2.json','w'))
