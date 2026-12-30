// key: granny  folk: gob1,gob2,gob3,gobtiny,gobgran  secs: 1.655
// bar 12. They run. Behind them comes a gnome five times too big; one step on the first beat, one on the third, right at the lens
const B=L.BEAT,X=-50,Y=2900,GR={con:1.12,sat:1.13,vig:0.42,hi:[1.08,1.01,0.88],lo:[0.94,0.97,1.10]},Z=L.G(X,Y),K=5.4;L.noGun();L.bare();L.sun(150,38);
for(const k of R.buds)Object.defineProperty(k,'gone',{get:()=>true,set(){}}),k.G&&(k.G.visible=false);
const H=L.hero('engineer',null,{scale:K,slow:0.0001});const C=[];for(let i=0;i<44;i++){const E=L.foe(['Nipper','Basher','Slicer','Nipper','Slinger','Swiper'][i%6],X+L.rnd(-620,620),Y+130+i*17+L.rnd(-30,30),{hp:0.01,yaw:Math.PI});if(E){E.baseSpeed*=1.1;C.push(E);}}
L.put(X,Y-2600);const ST=[0.45*B,2.35*B],yy=L.way([[-1,Y+2050],[0.05*B,Y+1500],[0.45*B,Y+1290],[1.4*B,Y+980],[2.35*B,Y+640],[4*B,Y+560]]);let n=0;
H.pose=(h,R_,sp)=>{const t=L.F.t,s=t<ST[0]?-1+L.ease((t+0.45)/(ST[0]+0.45))*2:t<ST[1]?1-L.ease((t-ST[0]-0.1*B)/(ST[1]-ST[0]-0.1*B))*2:-1+0.75*L.ease((t-ST[1]-0.4*B)/(1.6*B));const lift=t<ST[0]?Math.max(0,Math.cos(Math.PI*L.ease((t+0.45)/(ST[0]+0.45))-Math.PI/2)):t<ST[1]?Math.sin(Math.PI*L.ease((t-ST[0]-0.1*B)/(ST[1]-ST[0]-0.1*B))):0,left=t<ST[0];
 R_.legL.rotation.x=-s*0.62;R_.legR.rotation.x=s*0.62;R_.legL.position.y=R_.legY+(left?lift*15:0);R_.legR.position.y=R_.legYR+(!left?lift*15:0);const lean=t>ST[1]+0.2*B?L.ease((t-ST[1]-0.2*B)/(0.8*B)):0;R_.body.rotation.x=0.10+0.42*lean;R_.body.rotation.z=(left?-1:1)*0.07*lift;R_.head.rotation.x=0.05-0.14*lean;R_.body.position.y=R_.hipY-4*Math.abs(s);
 h.arms={L:[40,-26+s*8,12+s*22,0.2,-0.6,0.8,0,0.6,0.6],R:[40,-26-s*8,12-s*22,0.2,-0.6,0.8,0,0.6,0.6],pole:[1,-0.3,-0.8]};if(lean>0)h.arms={L:[34,-30,16,-0.4,-0.2,0.9,0.2,0.9,0.3],R:[34,-30,16,-0.4,-0.2,0.9,0.2,0.9,0.3],pole:[1,0.1,-0.5]};};
return {pre:0.45,frame(t,dt){const y=yy(t)[0];H.at(X+60,y,L.G(X,y),Math.PI);H.do('stand');
  while(n<2&&t>=ST[n]){const f=L.w3([X+60+(n?95:-95),y-(n?170:150),L.G(X,y)+10]);g.fx.quake(f.clone(),520,[0.72,0.62,0.45]);g.fx.dust(f.clone(),[0.78,0.68,0.5],560);L.hitRound(f,430,3.4);L.F.jolt=t;n++;}
  const j=L.F.jolt!==undefined?Math.exp(-(t-L.F.jolt)*6.5):0,cx=X-150,cy=Y-60,cz=L.G(cx,cy)+34;L.part(cx,cy,85,300);const u=L.ease((t-2.45*B)/(1.1*B));
  L.cam(L.shake([cx,cy,cz],t*1.6,3+30*j),[X+L.lerp(40,60,u),L.lerp(Y+900,y,u),Z+L.lerp(210,690,u)],{fov:L.lerp(78,92,u),at:[0.20,L.lerp(-0.1,0.12,u)],focus:L.lerp(420,820,u),blur:0.55,max:11,roll:L.lerp(-3,5,u),shut:0.5,grade:GR});}};
