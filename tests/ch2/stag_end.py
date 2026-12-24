import json; from mk import *
import sys; sys.path.insert(0,'/tmp/w1'); from pre import film
P2=PRE.lstrip('~').replace('return o;','')
CAM="window.CB=(yw,d,h,ty=420,q=null)=>{const p=q||R.loc(R.sAt),a=R.sYaw+yw;C(p[0]+Math.sin(a)*d,p[1]+Math.cos(a)*d,(q?124:R.sAt.y)+h,p[0],p[1],(q?124:R.sAt.y)+ty);};"
S=["~"+P2+CAM+"F(1);await new Promise(r=>setTimeout(r,2500));F(4);B.health=1;B._role='Head';B.takeHit(1e9,B.pos,new __THREE.Vector3(0,0,1),false);B._role=null;F(0.1);window.TE=(t)=>{let k=0;while(R.sT<t&&k++<900)F(0.0334);};return [B.dead,R.sSt,R.sT];"]
for t in (0.5,1.0,2.6,3.2,4.4,5.4,6.6,7.9): S.append(f"TE({t});CB(0.8,1500,420,340)")
S.append("TE(9.4);CB(0.8,2600,300,900)"); S.append("TE(10.6);CB(0.8,2600,300,2200)"); S.append("TE(12);CB(0.8,2600,300,3800);")
film('/tmp/w6/ed.json',S)
