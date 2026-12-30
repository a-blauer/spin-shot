const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.h(x,y)+z,c[1]+y);const put=(x,y,yaw)=>{const p=at(x,y,91);P.pos.copy(p);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;};
for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=0;g.spawned=999;const log=[];const seen={};
const d0=g.projectiles.detonate.bind(g.projectiles);g.projectiles.detonate=(q,p)=>{const k='det '+q.kind+' host '+q.hostile+' ghost '+q.ghost+' r '+q.radius+' splash '+q.splash+' col '+q.color.map(v=>v.toFixed(2));seen[k]=(seen[k]||0)+1;return d0(q,p);};
put(0,-6900,Math.PI);sim(3);let tries=0;while(!g.projectiles.list?.length&&tries++<200)sim(0.05);sim(0.4);await shot('a');sim(0.15);await shot('b');sim(0.15);await shot('c');sim(0.15);await shot('d');
return Object.entries(seen).map(q=>q.join(' x')).concat(g.enemies.filter(E=>!E.dead).map(E=>E.def.name+' '+(E.anchored?'anch':'')+' '+E.def.model+' kin '+!!E.kin));
