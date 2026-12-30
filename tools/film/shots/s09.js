// key: bowl  folk: gob1,gob2,gob3,gobtiny  secs: 1.655
// bar 9. Night in the goblins' pit: the Mage lifts her hands and the sky comes down all round her
const B=L.BEAT,X=450,Y=-1250,GR={con:1.14,sat:1.14,vig:0.44,hi:[1.02,1.02,1.06],lo:[0.92,0.96,1.16]},Z=L.G(X,Y);L.noGun();L.bare();
const H=L.hero('mage',null);H.at(X,Y,null,0.3);const C=[],K=['Basher','Nipper','Slicer','Basher','Slinger','Lump','Nipper','Boomer'];
for(let i=0;i<64;i++){const a=i*2.399,r=470+Math.sqrt(i/64)*640;const E=L.foe(K[i%8],X+Math.sin(a)*r,Y+Math.cos(a)*r,{hp:0.01});if(E){E.baseSpeed*=0.8;C.push(E);}}
L.put(X,Y,null,Math.PI);const D0=[1,-1];let n=0;
const T_=[0.5,0.75,1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0,3.25,3.5,3.75].map(q=>q*B);
H.pose=(h,R,sp)=>{const k=L.ease((t0+0.12)/0.30),w=Math.sin(t0*31)*0.6;h.arms={L:[34,-6+k*44+w,20-k*14,0.35,1,0.15,0,0.1,1],R:[34,-6+k*44-w,20-k*14,0.35,1,0.15,0,0.1,1],pole:[1,-0.4,-0.7]};R.head.rotation.x=0.22*(1-k)-0.30*k;R.body.rotation.x=-0.10*k;if(R.cape)R.cape.rotation.x=0.5+0.2*Math.sin(t0*17);};let t0=0;
return {pre:0.35,frame(t,dt){t0=t;P.pos.copy(L.w3([X,Y,Z+91]));P.vel.set(0,0,0);
  while(n<T_.length&&t>=T_[n]){const live=L.seen(480,1500,0.9),E=live[(n*5)%Math.max(1,Math.min(9,live.length))];if(E){const at=E.pos.clone();at.y=L.G(...L.loc(at).slice(0,2))+6;g.fx.shockStrike(at,300,[0.6,0.8,1]);g.fx.arc(at.clone().add(L.V(L.rnd(-260,260),1500,L.rnd(-260,260))),at,[0.75,0.88,1.0],1.8);g.fx.sparks(at,L.V(0,1,0),[0.7,0.85,1],16);L.hitRound(at,250,3.0);L.bolt(n%4===2?1.0:0.62);}n++;}
  const u=t/(4*B),a=L.way([[0,2.75],[1*B,3.35],[2.6*B,4.75],[4*B,6.0]])(t)[0],r=L.way([[0,240],[2*B,285],[4*B,330]])(t)[0],z=L.way([[0,54],[2*B,46],[4*B,120]])(t)[0];
  const c=[X-Math.sin(a)*r,Y-Math.cos(a)*r,Z+z];L.clear2(c,[X,Y,Z+90],120);L.cam(L.shake(c,t,4+4*(L.F.bolt||0)),[X,Y,Z+108],{fov:84,at:[0.24,-0.16],focus:r,blur:0.7,max:12,roll:L.lerp(-5,5,u),shut:0.5,grade:GR});}};
