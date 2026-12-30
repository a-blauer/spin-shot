// key: caves  secs: 1.655
// bar 13. One bullet, all the way: out of the barrel, through five of them, one on every half beat, into the big one
const B=L.BEAT,X=-1950,Y=6850,GR={con:1.14,sat:1.16,vig:0.46,hi:[1.05,1.02,0.94],lo:[0.90,0.97,1.14]},Z=L.G(X,Y);L.noGun();L.bare();
const H=L.hero('sniper','Intervention');H.at(X,Y,null,0);L.put(X,Y-600);const HB=[1.0,1.5,2.0,2.5,3.0],DD=[560,1010,1480,1990,2540],LEN=3060,ZB=Z+128,M0=Y+70;
const dist=L.way([[0.40*B,0],[1.0*B,560],[1.5*B,1010],[2.0*B,1480],[2.5*B,1990],[3.0*B,2540],[3.42*B,LEN]]);
const VV=DD.map((d,i)=>L.foe([0,1,0,1,0][i],X+[6,-8,8,-6,4][i],M0+d+26,{hp:0.01,yaw:Math.PI}));
for(let i=0;i<54;i++){const s=i%2?1:-1;L.foe([0,1,2,5,0,1][i%6],X+s*(190+L.rnd(0,640)),M0+300+i*56,{yaw:Math.PI,hp:0.01});}
const BIG=L.foe(7,X,M0+LEN+70,{yaw:Math.PI,hp:0.01,size:1.3});let S=null,done=0;
return {pre:0.5,speed:(t)=>{if(t<0.40*B)return 1;if(t>3.42*B)return L.lerp(0.35,1.3,L.ease((t-3.42*B)/(0.2*B)));let k=0.05;for(const q of HB)if(t>=q*B)k=Math.max(k,0.75*Math.exp(-(t-q*B)*26));return k;},
 frame(t,dt){if(!S&&t>=0.40*B){const m=H.muzzle();S=L.slug(m,L.w3([X,M0+LEN+40,ZB-8]),{speed:0,size:2.0,len:210});H.kick=1;g.fx.flash(m,[1,0.75,0.35],46,0.02);g.fx.puff(m,[0.6,0.55,0.5],80,0.7,L.V(0,0,260));}
  if(S&&!done){const d=Math.max(0,dist(t)[0]);S.d=d;S.G.position.copy(S.from).addScaledVector(S.dir,d);VV.forEach((E,i)=>{if(E&&!E.film&&t>=HB[i]*B-0.004){E.film=1;const s=i%2?1:-1;L.kill(E,E.pos.clone().add(L.V(-s*190,-40,-110)),4.2);g.fx.sparks(S.G.position.clone(),L.V(0,0,-1),[1,0.7,0.3],10);}});if(t>=3.42*B){done=1;S.G.visible=false;const at=S.G.position.clone();L.kill(BIG,at.clone().add(L.V(0,-60,-200)),3);g.fx.explosion(at.clone().add(L.V(0,-20,60)),330,[1,0.55,0.2]);g.fx.fireBurst(at.clone().add(L.V(0,-100,60)),300);L.hitRound(at,560,3.4);L.bolt(0.55,[1.3,0.8,0.35]);}}
  if(!S||dist(t)[0]<20){const m=L.loc(H.muzzle());L.cam([m[0]+95,m[1]+60,m[2]+16],[m[0]-6,m[1]-60,m[2]+8],{fov:62,at:[0.18,0.0],focus:150,blur:1.4,max:18,shut:0.4,grade:GR});}
  else{const p=L.loc(S.G.position),u=L.clamp((t-0.42*B)/(3.0*B),0,1),a=L.way([[0,1.9],[0.12,1.0],[0.3,0.42],[1,0.30]])(u)[0],r=L.way([[0,110],[0.2,170],[1,215]])(u)[0],yc=Math.min(p[1]-Math.cos(a)*r,M0+LEN-430);if(!done)L.move(S.G.position,46,S.dir.clone().multiplyScalar(1000));const c=[p[0]+Math.sin(a)*r,yc,p[2]+46+u*16];L.clear2(c,[p[0],p[1]+30,p[2]],38,VV.concat([BIG]));L.cam(L.shake(c,t,done?18*Math.exp(-(t-3.42*B)*6):1.0),[p[0],p[1]+90,p[2]+4],{fov:L.lerp(70,86,u),at:[0.16,0.0],focus:r+40,blur:0.55,max:11,roll:L.lerp(8,-5,u),shut:0.5,grade:GR});}}};
