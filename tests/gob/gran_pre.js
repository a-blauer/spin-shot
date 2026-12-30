// straight to the yard and Granny Gulp
const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.H(c[0]+x,c[1]+y)+z,c[1]+y),log=[],loc=()=>R.loc(P.pos).map(Math.round);const put=(x,y,yaw)=>{const p=at(x,y,91);P.pos.copy(p);P.vel.set(0,0,0);if(yaw!==undefined)P.yaw=yaw;P.pitch=0;};
const cam=(x,y,z,tx,ty,tz)=>{const a=at(x,y,z),b=at(tx,ty,tz);return [a.x,a.y,a.z,b.x,b.y,b.z]};await __loadBoss('B_Granny');let wp=null;P.inputDir=()=>{if(!wp)return V();const p=at(wp[0],wp[1]),dx=p.x-P.pos.x,dz=p.z-P.pos.z,l=Math.hypot(dx,dz)||1;return l<60?V():V(dx/l,0,dz/l);};
const face=(p)=>{P.yaw=Math.atan2(-(p.x-P.pos.x),-(p.z-P.pos.z));P.pitch=Math.atan2(p.y-P.pos.y-55,Math.hypot(p.x-P.pos.x,p.z-P.pos.z));};const note=(q)=>log.push(q+' at '+loc());
delete g.pickSpawn;g.toSpawn=D.stageN;g.spawned=g.killed=0;g.hordeK=0;let bad='';try{
for(const K of R.buds)Object.defineProperty(K,'gone',{get:()=>true,set(){}});R.open1(false);R.pulled('',false);R.over(false);R.hutGo(false);put(0,2300,Math.PI);sim(1);const skip=(k)=>{const n=Math.ceil(k*g.toSpawn);g.hordeK=n;g.spawned=Math.max(g.spawned,n);g.killed=Math.max(g.killed,n);};skip(0.99);
const cull=()=>{for(const E of g.enemies)if(!E.isBoss&&!E.dead)E.takeHit(1e9,P.pos,V(0,0,1),false);};let u=0;while(!g.boss&&u<90){cull();sim(0.1);u+=0.1;}note('boss after '+u.toFixed(1)+' '+(g.boss&&g.boss.boss.name));put(0,2300,Math.PI);
