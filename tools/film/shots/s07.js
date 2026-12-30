// key: redroad  folk: gob1,gob2,gob3,gobtiny  secs: 1.655
// bar 7. The boars go through the goblins with the gnomes on their backs; the first one takes the lens along
const B=L.BEAT,X=0,Y=-9800,GR={con:1.12,sat:1.10,vig:0.40,hi:[1.08,1.0,0.88],lo:[0.95,0.96,1.10]},V0=1450;L.noGun();L.bare();L.sun(-28,30);
for(const q of R.boars.L)R.boars.gone(q);const PL=[[0,0,'brawler'],[-225,-190,'gunslinger'],[-420,-60,'engineer'],[90,-430,''],[-130,-560,''],[330,-560,''],[-420,-520,''],[-20,-820,''],[220,-900,''],[-300,-900,'']];
const Q=PL.map(([x,y,who])=>{const b=R.boars.put('team',X+x,Y+y,0,V0);b.x0=x;b.y0=y;if(who){b.h=L.hero(who,{brawler:'Sawbuck',gunslinger:'Sidewinders',engineer:'Iron Mule'}[who]);b.h.do('ride');}return b;});
const C=[];for(let i=0;i<58;i++){const ex=i%4===3?L.rnd(560,760):L.rnd(-430,50);const E=L.foe(["Nipper","Basher","Slicer","Nipper","Slinger"][i%5],X+ex,Y+520+i*52,{hp:0.01,yaw:0});if(E){E.baseSpeed=0;C.push(E);}}
L.put(X+2600,Y-900);let y=Y-V0*0.5,next=0;
return {pre:0.5,before(t,dt){y+=V0*dt;for(const b of Q){const w=Math.sin(t*2.3+b.x0)*26;const p=L.w3([X+b.x0+w,y+b.y0,0]);b.p.x=p.x;b.p.z=p.z;b.p.y=R.boars.gy(p.x,p.z);b.sp=V0;b.yaw=0.09*Math.cos(t*2.3+b.x0);}},
 frame(t,dt){for(const b of Q)if(b.h){b.h.pos.set(b.p.x,b.p.y+R.boars.bob(b)+106,b.p.z-10);b.h.yaw=b.yaw;} for(const b of Q)L.move(b.p.clone().add(L.V(0,90,0)),235,b.v);
  for(const E of C)if(!E.dead){const p=L.loc(E.pos);for(const b of Q){const q=L.loc(b.p);if(Math.abs(p[0]-q[0])<120&&p[1]-q[1]<150&&p[1]-q[1]>-90){L.kill(E,b.p.clone().add(L.V((q[0]-p[0])*0.5,-60,-140)),3.4);g.fx.dust(E.pos.clone(),[0.76,0.54,0.38],90);break;}}}
  if(t>=next&&t>0){next+=B/2;const h=Q[Math.round(t/(B/2))%3].h;h.pitch=0.02;h.fire(null,{big:h.name==='brawler'?1.6:1,pellets:h===Q[0].h?6:1,spread:120});}
  const u=t/(4*B),cy=y+L.lerp(430,40,L.ease(u)),cx=X+L.lerp(330,430,u),z=L.G(cx,cy)+L.lerp(80,165,u);L.cam(L.shake([cx,cy,z],t,7,1.2),[X+10,y-30,L.G(X,y)+165],{fov:80,at:[0.24,0.12],focus:Math.hypot(cx-X,cy-y),blur:0.8,max:13,roll:L.lerp(5,-4,u),shut:0.6,grade:GR});}};
