// key: fling  folk: gob1,gob2,gob3,gobtiny,gobwolf  body: B_Skarn  secs: 1.655
// bar 15. Under the wolf, on his back, both guns up; time crawls, and then it does not
const B=L.BEAT,X=40,Y=7000,GR={con:1.15,sat:1.14,vig:0.44,hi:[1.10,1.0,0.88],lo:[0.92,0.95,1.15]};L.noGun();L.bare();L.sun(-60,30);
const H=L.hero('gunslinger','Sidewinders');H.do('slide',0.3);let tau=0,n=0,nx=0;const V0=760,LT=0.62;L.put(X+2000,Y-3000);
const wy=(q)=>Y+262-q*1650,W=L.boss('Skarn and Grimtooth',X,wy(-0.1),(E,dt)=>{const q=tau-0.02,u=L.clamp(q/LT,0,1);L.stand(E,X-6,wy(q),u>0&&u<1?4*u*(1-u)*78:0,dt,Math.PI);E.act=q<LT?{n:'leap',t:L.clamp(q,0.02,LT)}:{n:'land',t:q-LT};});
H.pose=(h,R_,sp)=>{sp.rotation.x=-1.02;sp.rotation.z=0.10;sp.position.y=4;R_.legL.rotation.x=-0.62;R_.legR.rotation.x=0.10;R_.legR.position.y=R_.legYR+8;R_.head.rotation.x=0.42;R_.body.rotation.x=0.10;h.pitch=0.42;};
return {pre:0.5,speed:(t)=>t<0.35*B?1:t<0.75*B?L.lerp(1,0.10,L.ease((t-0.35*B)/(0.4*B))):t<3.05*B?0.10:L.lerp(0.10,1.25,L.ease((t-3.05*B)/(0.3*B))),
 frame(t,dt){if(t>=0)tau+=dt;else{const w=W&&W.puppet;if(w)w.yaw3=Math.PI;}const y=Y-V0*tau*(1-0.25*tau);H.pos.copy(L.w3([X+10,y,L.G(X,y)+6]));H.yaw=Math.PI;
  if(t>0.7*B&&t>=nx&&t<3.6*B){nx=t+B/4;const m=H.muzzle(),at=W.pos.clone().add(L.V(L.rnd(-50,50),L.rnd(-50,0),L.rnd(-150,120)));H.n++;H.kick=1;g.fx.flash(m,[1,0.75,0.35],14,0.012);g.fx.puff(m,[0.55,0.5,0.46],30,0.5,L.V(0,160,-60));L.slug(m,at,{speed:3800,size:1.5,len:150,hit:(q)=>{g.fx.sparks(q.to,L.V(0,-1,-0.3),[1,0.8,0.4],14);g.fx.flash(q.to,[1,0.7,0.3],30,0.02);}});n++;}
  if(t<0.5*B||t>3.0*B)g.fx.dust(H.pos.clone().add(L.V(L.rnd(-30,30),8,60)),[0.80,0.58,0.45],70);
  L.move(W.pos.clone(),420,W.vel);const u=t/(4*B),a=L.way([[0,-1.25],[1*B,-1.4],[3*B,-1.95],[4*B,-2.1]])(t)[0],r=L.way([[0,640],[1*B,570],[3*B,520],[4*B,660]])(t)[0],cx=X-Math.sin(a)*r,cy=y+60+Math.cos(a)*r;
  L.cam(L.shake([cx,cy,L.G(cx,cy)+L.lerp(56,44,u)],t,t>3.1*B?9:1.2),[X,y+30,L.G(X,y)+200],{fov:91,at:[0.20,0.0],focus:r,blur:0.6,max:11,roll:L.lerp(6,-7,u),shut:0.55,grade:GR});}};
