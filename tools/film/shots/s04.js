// key: gate  secs: 1.655
// bar 4. The Gunslinger dives over them: time nearly stops, the lens goes round to his face; it all lets go on the last beat
const B=L.BEAT,X=-50,Y=1900,GR={con:1.14,sat:1.14,vig:0.42,hi:[1.09,1.0,0.86],lo:[0.93,0.96,1.12]},Z=L.G(X,Y);L.noGun();L.bare();L.sun(42,32);
L.put(X,Y-1500,null,Math.PI);const C=L.crowd(110,X,Y+330,1900,1900,[0,1,2,0,1],{yaw:Math.PI,gap:112});
const H=L.hero('gunslinger','Sidewinders');let tau=-0.05,n=0,next=0;const TT=1.06,HH=455;
const at=(q)=>{const u=L.clamp(q/TT,0,1);return [X,Y-60+q*900,Z+(q<0?0:4*HH*u*(1-u))];};
H.pose=(h,R,sp)=>{const k=L.ease(tau/0.28)*(1-L.ease((tau-0.84)/0.2)),e=L.ease((tau-0.9)/0.16);sp.rotation.x=1.12*k;sp.position.set(0,82-82*Math.cos(1.12*k),-82*Math.sin(1.12*k));sp.rotation.z=-0.22*k;R.head.rotation.x=-0.55*k;R.legL.rotation.x=0.46*k;R.legR.rotation.x=-0.36*k;R.legR.position.y=R.legYR+12*k;R.body.rotation.x=-0.14*k+0.3*e;};
return {pre:0.4,speed:(t)=>t<0.62*B?1.15:t<1.1*B?L.lerp(1.15,0.09,L.ease((t-0.62*B)/(0.48*B))):t<3.0*B?0.09:L.lerp(0.09,1.4,L.ease((t-3.0*B)/(0.35*B))),
 frame(t,dt){if(t>=0)tau+=dt;const p=at(Math.max(0,tau));H.at(p[0],p[1],p[2],0);H.do(tau<0.02?'run':tau>TT?'land':'air');H.pitch=0.62*L.ease(tau/0.2)*(1-L.ease((tau-0.84)/0.2));
  if(t>0.75*B&&t>=next&&tau<0.95){next=t+B/4;const E=C.filter(e=>!e.dead&&!e.film&&e.pos.z>H.pos.z+90&&e.pos.z<H.pos.z+800&&Math.abs(e.pos.x-H.pos.x)<330).sort((a,b)=>a.pos.distanceTo(H.pos)-b.pos.distanceTo(H.pos))[(n*2)%5];if(E){E.film=1;const m=H.muzzle();H.n++;H.kick=1;g.fx.flash(m,[1,0.75,0.35],13,0.011);g.fx.puff(m,[0.5,0.46,0.42],30,0.5,H.dir().multiplyScalar(170));L.slug(m,E,{speed:5600,size:1.7,len:260,up:40,push:2.2});n++;}}
  const a=L.way([[0,-0.95],[1*B,-1.35],[2*B,-1.95],[3.1*B,-2.62],[4*B,-2.85]])(t)[0],r=L.way([[0,520],[1.2*B,400],[3*B,350],[4*B,470]])(t)[0],zz=L.way([[0,170],[0.8*B,400],[2*B,560],[3*B,600],[4*B,420]])(t)[0];
  const c=[p[0]+Math.sin(a)*r,p[1]-Math.cos(a)*r,Z+zz];L.cam(c,[p[0],p[1],p[2]+80],{fov:80,at:[0.20,0.30],focus:r,blur:0.6,max:10,roll:L.lerp(-7,6,t/(4*B)),shut:0.5,grade:GR});}};
