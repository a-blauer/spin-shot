// a real fight with the horde: what it looks like and what a step costs
const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.h(x,y)+z,c[1]+y);const put=(x,y,yaw)=>{const p=at(x,y,91);P.pos.copy(p);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;};
const log=[];put(0,-9000,Math.PI);P.god=true;let t0=performance.now();sim(6);log.push('6 s in '+Math.round(performance.now()-t0)+' ms');
const look=()=>{let b=null,bn=-1;for(let i=0;i<24;i++){const a=i/24*6.283;let n=0;for(const E of g.enemies){if(E.dead)continue;const dx=E.pos.x-P.pos.x,dz=E.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d>2600)continue;const q=Math.atan2(-dx,-dz)-a;if(Math.cos(q)>0.85)n+=1/(1+d/900);}if(n>bn){bn=n;b=a;}}P.yaw=b;};
for(let k=0;k<6;k++){look();P.updateCamera(0.016);await shot('t '+(6+k*4)+' alive '+g.enemies.filter(E=>!E.dead).length);const ct={};for(const E of g.enemies)if(!E.dead)ct[E.def.model]=(ct[E.def.model]||0)+1;log.push(JSON.stringify(ct));t0=performance.now();for(const E of g.enemies)if(!E.dead&&Math.random()<0.45&&E.pos.distanceTo(P.pos)<2200&&E.ai!=='Brute')E.kill(P,false);sim(4);log.push('4 s in '+Math.round(performance.now()-t0)+' ms, left '+(g.toSpawn-g.hordeK));}
return log;
