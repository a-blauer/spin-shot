// key: wood  secs: 1.655
// bar 18. The Bomber gives the sign and walks away from it: the airship comes over and the bombs come after him. He does not look round
const B=L.BEAT,X=-50,Y=-3900,GR={con:1.12,sat:1.12,vig:0.42,hi:[1.08,1.01,0.90],lo:[0.93,0.98,1.08]};L.noGun();L.bare();
L.kit('bomber',['Homesteader']);const H=L.hero('bomber',null);H.do('walk');const V0=230;let y=Y;L.put(X-20,Y+1500,null,0);
const C=[];for(let i=0;i<84;i++){const E=L.foe([0,1,2,0,1,5,3][i%7],X+L.rnd(-620,620),Y+520+i*22+L.rnd(-30,30),{hp:0.01,yaw:Math.PI});if(E){E.baseSpeed*=0.5;C.push(E);}}
H.pose=(h,R_,sp)=>{const t=L.F.t,k=L.ease((t+0.25)/0.25)*(1-L.ease((t-0.95*B)/(0.18*B))),d=L.ease((t-0.95*B)/(0.18*B))*(1-L.ease((t-1.7*B)/(0.5*B))),w=Math.sin(h.t*8.6)*8;h.arms={L:[30,-44-w*0.3,6+w,0,-1,0.15,0,0.1,1],R:[L.lerp(30,20,k),-44+k*104-d*0,6-w*(1-k)+d*22+k*4,0,L.lerp(-1,1,k),0.15+d*0.5,0,0.1,1],pole:[1,-0.5,-0.6]};R_.head.rotation.x=0.06-0.12*k;const j=Math.exp(-((t*60)%12.4)*0.35)*(t>1.2*B?1:0);R_.head.rotation.x+=0.05*j;};
let c0=0;return {pre:0.7,speed:(t)=>t<2.6*B?1:L.lerp(1,0.45,L.ease((t-2.6*B)/(0.8*B))),frame(t,dt){y-=V0*dt;H.pos.copy(L.w3([X+40,y,L.G(X+40,y)]));H.yaw=Math.PI;P.pos.copy(L.w3([X-20,Y+1500,L.G(X-20,Y+1500)+91]));P.vel.set(0,0,0);L.face(180,0);if(!c0&&t>=-0.55){c0=1;L.cast(4);}
  for(const S of (P.spells&&P.spells.st&&P.spells.st.carpet&&P.spells.st.carpet.ships)||[])L.move(S.p,360,S.d.clone().multiplyScalar(1550));
  for(const E of C)if(!E.dead&&L.loc(E.pos)[1]<y+330)L.kill(E,E.pos.clone().add(L.V(0,-20,200)),1.5);
  const u=t/(4*B),cx=X-60+u*30,cy=y-L.lerp(330,270,u),cz=L.G(cx,cy)+L.lerp(58,70,u);L.cam(L.shake([cx,cy,cz],t,t>1.2*B?9:3,1.4),[X+40,y+40,L.G(X,y)+128],{fov:72,at:[0.24,0.0],focus:300,blur:0.55,max:11,roll:L.lerp(-3,3,u),shut:0.5,grade:GR});}};
