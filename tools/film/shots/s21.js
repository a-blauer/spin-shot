// key: market  secs: 1.655
// bar 21. High Noon under the station roof: the clocks run, stand at twelve, and it is over
const B=L.BEAT,X=-520,Y=-2880,AN=52/57.3,GR={con:1.13,sat:1.08,vig:0.44,hi:[1.0,1.0,0.98],lo:[0.93,0.96,1.12]};L.bare();
const F2=[Math.sin(AN),Math.cos(AN)],at=(f,s)=>[X+F2[0]*f+F2[1]*s,Y+F2[1]*f-F2[0]*s];
L.kit('gunslinger',['Saloon Six']);L.put(X,Y,null,Math.PI+AN);const C=[];
for(let i=0;i<38;i++){const row=Math.floor(i/9),s=((i%9)-4)*118+L.rnd(-28,28)+(row%2)*50,f=520+row*175+L.rnd(-35,35),p=at(f,s),E=L.foe([0,1,0,2,3,0,1][i%7],p[0],p[1],{yaw:Math.PI+AN,hp:0.6});if(E){E.baseSpeed*=0.32;E.f=f;E.s=s;C.push(E);}}
const p7=at(1120,60);const BG=L.foe(7,p7[0],p7[1],{yaw:Math.PI+AN,hp:0.6});if(BG){BG.baseSpeed*=0.3;C.push(BG);}let c0=0,n=0,nx=2.44*B;
return {pre:0.75,input(t){L.face(52+L.way([[-1,0],[2*B,2],[2.3*B,-7],[2.6*B,6],[2.9*B,-4],[3.2*B,3],[4*B,0]])(t)[0],L.way([[-1,-2],[2*B,0],[4*B,1]])(t)[0]);if(!c0&&t>=-0.24){c0=1;L.cast(4);}P.vel.x=P.vel.z=0;return {};},
 frame(t,dt){if(t>=nx&&t<3.9*B){nx+=B/6;const L_=C.filter(e=>!e.dead).sort((a,b)=>a.f-b.f),e=L_[(n*3)%Math.max(1,Math.min(6,L_.length))];if(e){const d=e.s>=0?1:-1;L.kill(e,e.pos.clone().sub(L.V(F2[0]*200+F2[1]*d*60,60,F2[1]*200-F2[0]*d*60)),4.2);g.fx.flash(e.pos.clone(),[1,0.8,0.35],90,0.06);for(const q of L_)if(q!==e&&q.pos.distanceTo(e.pos)<135)L.kill(q,e.pos,2.6);}n++;}
  L.eyes({fov:98,shut:0.5,grade:GR,flash:t>2.42*B&&t<2.42*B+0.05?0.35:0});}};
