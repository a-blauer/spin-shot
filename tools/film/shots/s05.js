// key: gate  secs: 3.31
// bars 5 and 6. His own eyes: he lands among them, both guns, down on his back under a big one, up and round, Fan the Hammer, a bomb
const B=L.BEAT,X=-50,Y=1250,GR={con:1.12,sat:1.14,vig:0.38,hi:[1.09,1.0,0.88],lo:[0.93,0.96,1.12]};L.bare();L.sun(42,32);
L.kit('gunslinger',['Sidewinders']);L.put(X,Y,null,Math.PI);P.pos.y+=250;P.vel.set(0,-500,0);
L.crowd(104,X,Y+520,1500,2500,[0,1,0,2,0,1],{yaw:Math.PI,gap:128});const BR=L.foe(7,X+20,Y+1250,{yaw:Math.PI,hp:3});BR.baseSpeed*=0.5;
let next=0,n=0;const W=L.way;
const yaw=W([[-0.3,0],[0.5*B,-12],[1*B,-8],[1.5*B,12],[2*B,9],[3*B,0],[3.8*B,-6],[4.4*B,60],[5.1*B,165],[5.6*B,181],[6.4*B,174],[7*B,184],[8*B,179]]),pit=W([[-0.3,-20],[0.3*B,-9],[1*B,-3],[2*B,-1],[2.7*B,8],[3.3*B,27],[3.9*B,12],[4.6*B,-12],[5.4*B,-6],[6.5*B,-2],[8*B,1]]);
const shots=[0.5,0.75,1.0,1.25,1.5,1.75,2.0,2.35,2.75,3.0,3.25,3.5,3.75,4.75,5.0,5.25].map(q=>q*B),fw=()=>L.V(-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch));let cast=0;
const seen=(d,c)=>{const f=fw(),e=P.eye();return L.near(60).filter(k=>{const v=k.pos.clone().sub(e),l=v.length();return l<d&&v.normalize().dot(f)>c;});};
return {pre:0.28,input(t){L.full();L.face(yaw(t)[0],pit(t)[0]);const o={fwd:t<4.1*B?1:t<5?-0.7:0,sprint:t<0.4};for(const q of shots)if(t>=q&&t<q+0.018){const l=(n++)%2;if(l){o.aim=true;o.aimPressed=1;}else{o.fire=true;o.firePressed=1;}for(const k of seen(1100,0.93).filter(k=>k!==BR||t>3.4*B).slice(0,2))L.kill(k,P.pos,1.7);}
  if(t>=2.2*B&&t<2.2*B+0.017)o.slide=1;if(t>=2.2*B&&t<3.9*B)o.slideHeld=true;if(t>=4.0*B&&t<4.0*B+0.017)o.jump=1;return o;},
 frame(t,dt){const p=L.loc(P.pos);if(t<4.2*B)L.part(X,p[1],105,420);if(!cast&&t>=5.45*B){cast=1;L.cast(1);}if(cast===1&&t>5.8*B&&t<7.4*B&&t>=next){next=t+0.05;for(const k of seen(1500,0.86).slice(0,2))L.kill(k,P.pos,2.4);}L.eyes({fov:100,shut:0.55,grade:GR,flash:Math.max(0,(t-7.6*B)/(0.4*B))*0.7});}};
