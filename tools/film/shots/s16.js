// key: garden  secs: 1.655
// bar 16. The Brawler rides the dragon in low over them and the fire goes ahead
const B=L.BEAT,X=-1500,Y=3300,GR={con:1.13,sat:1.13,vig:0.40,hi:[1.07,1.01,0.90],lo:[0.93,0.97,1.12]},W=R.whelp;L.noGun();L.bare();
W.hostTick=()=>{};W.clearView=()=>{};W.hatch(false);W.age=3;W.d.s=3;W.mode='film';W.egg&&(W.egg.visible=false);
const H=L.hero('brawler','Sawbuck',{scale:1.2});H.do('ride');const V0=1500,wy=(t)=>Y+V0*t,wx=(t)=>X+260*Math.sin(t*1.5+0.4),wh=L.way([[-1,560],[0,470],[1*B,390],[2.4*B,330],[4*B,430]]);
const C=[];for(let i=0;i<90;i++){const E=L.foe([0,1,2,0,1,5,3][i%7],X+L.rnd(-560,640),Y+900+i*30,{hp:0.01,yaw:Math.PI});if(E){E.baseSpeed*=0.9;C.push(E);}}
L.put(X+100,Y-1500);W.x=wx(-0.6);W.y=wy(-0.6);W.h=wh(-0.6)[0];W.yaw=0;
W.step=(dt)=>{const t=L.F.t,d=W.d,w=d.want,x=wx(t),y=wy(t),q=wx(t+0.03)-x;W.vh=(wh(t+0.02)[0]-wh(t)[0])/0.02;W.v=V0;W.x=x;W.y=y;W.h=wh(t)[0];const yaw=Math.atan2(q,V0*0.03);W.tr=(yaw-W.yaw)/Math.max(dt,0.001)*0.3;W.yaw=yaw;w.air=1;w.flap=t<1.2*B?0.9:0.35;w.glide=t<1.2*B?0.1:0.7;w.bank=L.clamp(-0.55*Math.cos(t*1.5+0.4)*0.8,-0.6,0.6);w.pitch=L.clamp(W.vh/1500,-0.4,0.4)-0.06;w.brow=1;w.frill=1;w.lid=0.03;
 if(W.br){const sw=Math.sin((t-0.7*B)*3.6)*420;W.br.goal.copy(L.w3([x+sw,y+980,L.G(x,y+980)+20]));}W.flame(dt);W.place();d.pose(dt);};
let br=0;
return {pre:0.6,frame(t,dt){if(!br&&t>=0.35*B){br=1;const g0=L.w3([wx(t),wy(t)+900,20]);W.br={t:0.2,dur:4,to:g0.clone(),goal:g0.clone(),guard:0};W.tick=0;W.fireT=0;}
  const s=W.d.seat(L.V(),10,-40);H.pos.copy(s).add(L.V(0,-56,0));H.yaw=W.yaw;H.o.still=1;
  if(br&&t>0.75*B){const to=W.br.to,m=W.mouth();for(const E of C){if(E.dead)continue;const d=Math.hypot(E.pos.x-to.x,E.pos.z-to.z);if(d<300||(Math.abs(E.pos.z-to.z)<260&&Math.abs(E.pos.x-to.x)<330)){E.burnT=3;L.kill(E,m,2.0);if(L.rnd(0,1)<0.4)g.fx.fireBurst(E.pos.clone().add(L.V(0,-80,0)),190);}}}
  const c=L.w3([W.x,W.y,W.h]);L.move(c.clone().add(L.V(0,260,0)),900,L.V(0,0,V0));const u=t/(4*B),cx=W.x-L.lerp(1750,1420,L.ease(u)),cy=W.y+L.lerp(1050,470,L.ease(u)),cz=L.G(cx,cy)+L.lerp(190,330,u);
  L.cam(L.shake([cx,cy,cz],t,6),[W.x,W.y+L.lerp(330,480,u),W.h*0.6+340],{fov:86,at:[0.20,0.02],focus:Math.hypot(cx-W.x,cy-W.y),blur:0.25,max:7,roll:L.lerp(6,-7,u),shut:0.55,grade:GR});}};
