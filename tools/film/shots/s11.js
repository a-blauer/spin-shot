// key: fling  folk: gob1,gob2,gob3,gobtiny,gobwolf  secs: 1.655
// bar 11. Out of the great catapult, over the roofs of Flingtown, down in the middle of them
const B=L.BEAT,GR={con:1.13,sat:1.12,vig:0.42,hi:[1.09,1.0,0.90],lo:[0.93,0.95,1.14]};L.noGun();L.bare();
const e=R.fl.E.find(q=>q.k.len>300&&q.y<-5000)||R.fl.E[5],H=L.hero('brawler',null);let cut=0,go=0;const TO=[250,-900],Z=L.G(...TO);
const C=[];for(let i=0;i<46;i++){const a=i*2.399,r=170+Math.sqrt(i/46)*620;const E=L.foe(['Basher','Nipper','Slicer','Nipper','Slinger','Basher'][i%6],TO[0]+Math.sin(a)*r,TO[1]+Math.cos(a)*r,{hp:0.01});if(E){E.baseSpeed*=0.12;C.push(E);}}
L.put(TO[0],TO[1]);const s0=R.fl.seat(e,56),fr=L.loc(s0),TF=2.86*B,TL=0.62*B;
const fly=(q)=>{const u=q/TF;return [L.lerp(fr[0],TO[0],u),L.lerp(fr[1],TO[1],u),L.lerp(fr[2],Z,u)+4*1250*u*(1-u)];};
H.pose=(h,R_,sp)=>{const t=L.F.t,a=t>TL?1:0,w=Math.sin(t*23)*3;if(t<TL){h.arms={L:[34,-30,18,0,-1,0.2,0,0,1],R:[34,-30,18,0,-1,0.2,0,0,1]};R_.legL.rotation.x=-0.9;R_.legR.rotation.x=-0.8;sp.rotation.x=-(e.an+17)/57.3*0.7;}
 else if(t<TL+TF){const u=(t-TL)/TF;h.arms={L:[52,14+w,2,0.9,0.3,0.1,0,0.2,1],R:[52,14-w,2,0.9,0.3,0.1,0,0.2,1],pole:[0.2,-1,-0.4]};sp.rotation.x=L.lerp(-0.35,1.05,L.ease(u));sp.rotation.z=0.22*Math.sin(t*6);R_.legL.rotation.x=0.45+0.25*Math.sin(t*17);R_.legR.rotation.x=0.10+0.25*Math.sin(t*17+2);R_.head.rotation.x=-0.45*L.ease(u);if(R_.cape)R_.cape.rotation.x=L.lerp(0.3,1.5,u)+0.2*Math.sin(t*27);}
 else{const k=Math.exp(-(t-TL-TF)*3);h.arms={L:[24,-52,30,0,-1,0.1,1,0,0.3],R:[50,8,-14,0.9,0.4,-0.2,0,0.2,1]};R_.body.position.y-=26*k;R_.body.rotation.x=0.62*k;R_.legL.rotation.x=-1.1*k;R_.legR.rotation.x=0.55*k;R_.head.rotation.x=0.1*k;if(R_.cape)R_.cape.rotation.x=1.3*k+0.2;}};
let boom=0;return {pre:0.3,frame(t,dt){if(!go&&t>=-0.05){go=1;R.fl.loose(e);g.fx.dust(L.w3([e.x,e.y-400,L.G(e.x,e.y)+40]),[0.78,0.56,0.44],300);}
  let p;if(t<TL){const q=R.fl.seat(e,Math.min(e.an,56));H.pos.copy(q).add(L.V(0,-18,0));if(e.an>=55.5){H.pos.copy(L.w3(fly(Math.max(0,(t-0.5*B)*0.4))));}H.yaw=0;H.do('stand');}
  else if(t<TL+TF){H.pos.copy(L.w3(fly(t-TL)));H.yaw=0;H.do('air');}else{H.pos.copy(L.w3([TO[0],TO[1],Z]));if(!boom){boom=1;R.fl.landed(H.pos.clone(),true);L.hitRound(H.pos,560,3.6);L.hitRound(H.pos,900,2.0,14);g.fx.quake(H.pos.clone(),420,[0.8,0.58,0.42]);}}
  p=L.loc(H.pos);const q=L.F;
  if(t<1.0*B){const cx=e.x+300,cy=e.y+1500,cz=L.G(e.x,e.y)+640;L.cam(L.shake([cx,cy,cz],t,5),[L.lerp(e.x,p[0],0.6),L.lerp(e.y,p[1],0.6),L.lerp(L.G(e.x,e.y)+520,p[2]+90,0.72)],{fov:80,at:[0.20,0.0],focus:1100,blur:0.25,max:6,roll:-5,shut:0.55,grade:GR});}
  else if(t<TL+TF-0.72*B){if(cut<1){cut=1;q.cut=true;}const u=(t-1.0*B)/(TL+TF-1.72*B),a=L.lerp(0.75,-0.55,L.ease(u)),r=L.lerp(330,300,u);const c=[p[0]+Math.sin(a)*r,p[1]+Math.cos(a)*r,p[2]+90+L.lerp(150,190,u)];L.cam(L.shake(c,t,3),[p[0],p[1],p[2]+88],{fov:86,at:[0.22,0.10],focus:r,blur:0.35,max:8,roll:L.lerp(-10,9,u),shut:0.6,grade:GR});}
  else{if(cut<2){cut=2;q.cut=true;}const cx=TO[0]-240,cy=TO[1]+600,cz=L.G(cx,cy)+44,c=[cx,cy,cz],u=L.clamp((t-TL-TF)/(0.5*B),0,1);L.clear2(c,[TO[0],TO[1],Z+90],70);L.cam(L.shake(c,t,boom?26*Math.exp(-(t-TL-TF)*7)+3:3),[L.lerp(p[0],TO[0],0.5),L.lerp(p[1],TO[1],0.3),L.lerp(p[2]+90,Z+110,0.35)],{fov:80,at:[0.20,0.0],focus:620,blur:0.6,max:11,roll:-4,shut:0.55,grade:GR});}}};
