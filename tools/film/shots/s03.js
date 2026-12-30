// key: gate  secs: 1.655
// bar 3. The horde comes down from the castle and runs over the lens
const B=L.BEAT,X=-50,Y=2500,GR={con:1.12,sat:1.12,vig:0.42,hi:[1.08,1.0,0.88],lo:[0.94,0.96,1.10]};L.noGun();L.bare();
L.put(X,Y-900,null,Math.PI);const C=L.crowd(74,X,Y+640,2000,1700,[0,1,2,0,1,5,3],{yaw:Math.PI,gap:120});for(const E of C)E.baseSpeed*=1.3;
let y=Y;
return {pre:0.5,frame(t,dt){const v=300;y-=v*dt;P.pos.copy(L.w3([X,y-1500,L.G(X,y-1500)+91]));P.vel.set(0,0,0);const u=t/(4*B),z=L.G(X,y)+30+u*10,cx=X-20;L.part(cx,y,80,300);L.cam(L.shake([cx,y,z],t,6+u*9),L.shake([X+20,y+900,L.G(X,y+900)+165+u*30],t+3,14),{fov:80-u*8,focus:380,blur:0.8,max:14,roll:-3+u*6,shut:0.6,grade:GR});}};
