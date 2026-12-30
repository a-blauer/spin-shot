// key: kingsroad  secs: 1.655
// bar 1. Two beats between their boots, the castle and the horde ahead; two beats at their faces: heads down, and up on the last beat
const B=L.BEAT,X=-500,Y=-7900,GR={con:1.12,sat:1.14,vig:0.42,hi:[1.08,1.0,0.88],lo:[0.94,0.96,1.10]};L.noGun();
const H=L.squad(X,Y,{yaw:0,gap:112,who:['sniper','engineer','gunslinger','brawler','mage']});H.forEach(h=>{h.do('walk');h.pose=(q,R)=>{const k=L.ease((L.F.t-2.7*B)/(0.45*B));R.head.rotation.x+=0.42*(1-k)-0.05*k;q.pitch=-0.75*(1-k)+0.02*k;};});
L.crowd(48,X+40,Y+1350,1900,1000,[0,1,2],{yaw:Math.PI,gap:120});L.put(X,Y+300);let two=0;const V0=300;
return {pre:0.8,frame(t,dt){for(const h of H){h.pos.z+=V0*dt;L.ground(h);}const y=L.loc(H[2].pos)[1];P.pos.copy(L.w3([X,y,L.G(X,y)+91]));
 if(t<2*B){const u=t/(2*B),cx=X-52+u*10,cy=y-150-u*14,z=L.G(cx,cy)+15+u*7;L.cam([cx,cy,z],[X-22,y+400,L.G(X,y+400)+58+u*10],{fov:74,focus:170+u*500,blur:0.9,max:14,shut:0.55,grade:GR});}
 else{if(!two){two=1;L.F.cut=true;L.clear();L.sun(34,28);}const u=(t-2*B)/(2*B),cy=y+540-u*120,cx=X+70-u*20;L.cam([cx,cy,L.G(cx,cy)+66-u*4],[X-96,y,L.G(X,y)+103],{fov:44,focus:cy-y,blur:1.6,max:16,shut:0.5,roll:-1.5,grade:GR});}}};
