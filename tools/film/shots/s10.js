// key: web  secs: 1.655
// bar 10. Two lights in the dark, and then the engine: the Engineer stands on the rails with his guns on their arms and gets out of the way at the last moment
const B=L.BEAT,GR={con:1.14,sat:1.12,vig:0.42,hi:[1.07,1.0,0.90],lo:[0.92,0.96,1.14]},T0=2.05;L.bare();if(R.begin)R.begin();
let st=0;R.entrance=()=>{};R.lane=()=>{};R.pool=()=>{};R.cone=()=>{};const X0=0,Y0=-1750;L.kit('engineer',['Iron Mule']);L.put(X0,Y0,null,Math.PI);
const pre=6.0;let arms=0,nx=0;
return {pre,before(t){if(!st&&t>=-T0){st=1;R.ph=1;R.mv.length=0;R.then=null;R.cd=99;R.begin1('m_thru',0,[90]);}},
 input(t,dt){L.full();if(!arms&&t>-3.2){arms=1;L.skill();}if(arms===1&&t>-2.8){arms=2;L.cast(1);}
  const o={fire:t>-0.05&&t<1.95*B||t>2.9*B};if(Math.round(t*60)%5===0)o.firePressed=1;
  const E=g.enemies.find(e=>e.isBoss)||null,tr=L.w3([R.B.x,R.B.y,0]);let yaw,pit;
  if(t<2.25*B){yaw=0;pit=7;}else{const c=P.pos,k=Math.atan2(tr.x-c.x,tr.z-c.z)*57.3;yaw=k;pit=5;}
  const a=(yaw-(P.yaw-Math.PI)*57.29578+540)%360-180,f=1-Math.exp(-dt*(t<2.25*B?9:17));L.face((P.yaw-Math.PI)*57.29578+a*f,P.pitch*57.29578+(pit-P.pitch*57.29578)*f);
  if(t>=1.85*B&&t<1.85*B+0.017){o.dash=1;o.right=1;}else if(t>1.85*B&&t<2.6*B)o.right=1;
  if(t<-0.5){P.pos.copy(L.w3([X0,Y0,91]));P.vel.set(0,0,0);}return o;},
 frame(t){if(t>-1)L.F.cam=null;L.eyes({fov:100,shut:0.6,grade:GR});if(Math.abs(t)<0.01)L.log('train',R.B.x,R.B.y,R.ph,P.pos.toArray().map(Math.round));}};
