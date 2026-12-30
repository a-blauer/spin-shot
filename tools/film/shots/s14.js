// key: fling  folk: gob1,gob2,gob3,gobtiny,gobwolf  body: B_Skarn  secs: 1.655
// bar 14. The Gunslinger runs at the lens with the wolf behind him, looks round, shoots over his shoulder; and the wolf goes up
const B=L.BEAT,X=40,Y=8350,GR={con:1.14,sat:1.13,vig:0.42,hi:[1.09,1.0,0.90],lo:[0.93,0.95,1.14]};L.noGun();L.bare();
const H=L.hero('gunslinger','Sidewinders');H.do('run');const V0=880,yh=(t)=>Y-V0*t,LP=3.1*B,yw=(t)=>Y+L.way([[-0.6,1500],[0,1010],[1*B,820],[2*B,560],[3.1*B,430],[4*B,150]])(t)[0]-V0*t;let n=0,look=0;
L.put(X+2000,Y-3000);const W=L.boss('Skarn and Grimtooth',X-40,yw(-0.6),(E,dt)=>{const t=L.F.t,u=L.clamp((t-LP)/0.62,0,1);L.stand(E,X-50+30*Math.sin(t*3),yw(t),u>0&&u<1?4*u*(1-u)*330:0,dt,Math.PI);E.act=t>LP?{n:'leap',t:Math.min(0.62,t-LP)}:t>LP-0.16?{n:'crouch',t:0.45+t-LP+0.16}:{n:'gallop',t};});
H.pose=(h,R_,sp)=>{const k=L.ease((L.F.t-1.55*B)/(0.35*B))*(1-L.ease((L.F.t-3.0*B)/(0.3*B)));look=k;R_.body.rotation.y+=2.25*k;R_.head.rotation.y+=0.45*k;R_.body.rotation.x-=0.15*k;h.pitch=0.10*k-0.30*(1-k);};
return {pre:0.55,frame(t,dt){H.pos.copy(L.w3([X+90+20*Math.sin(t*4),yh(t),L.G(X,yh(t))]));H.yaw=Math.PI;
  const S=[1.95,2.2,2.45,2.7,2.95].map(q=>q*B);while(n<S.length&&t>=S[n]){const m=H.muzzle(),at=W.pos.clone().add(L.V(L.rnd(-40,40),L.rnd(20,90),-60));H.fire(at,{big:1.2});g.fx.sparks(at,L.V(0,0.4,-1),[1,0.8,0.4],8);n++;}
  if(W&&t>=0&&Math.round(t*60)%5===0)g.fx.dust(W.feet().add(L.V(L.rnd(-90,90),10,120)),[0.78,0.56,0.44],120);
  L.move(W.pos.clone(),420,W.vel);const y=yh(t),u=t/(4*B),cy=y-L.lerp(330,255,u),cx=X-30+u*40,cz=L.G(cx,cy)+L.lerp(66,42,u);
  L.cam(L.shake([cx,cy,cz],t,8+6*u,1.3),[X+60,y+60,L.G(X,y)+L.lerp(112,150,L.ease((t-2.8*B)/(1.2*B)))],{fov:82,at:[0.22,L.lerp(-0.04,-0.12,u)],focus:L.lerp(330,430,L.ease((t-2.6*B)/(0.6*B))),blur:0.6,max:11,roll:L.lerp(-4,5,u),shut:0.55,grade:GR});}};
