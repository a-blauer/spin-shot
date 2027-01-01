try{
const E=(x,y,z,ax,ay,az)=>[A.c[0]+x,z,A.c[1]+y,A.c[0]+ax,az,A.c[1]+ay],F=459;
g.godMode=true;P.god=true;R.cxTick=()=>{};const out=[];R.open(0,false);R.playT=999;g.pickSpawn=()=>null;R.spawnAt=()=>null;
const clear=()=>{for(const q of g.enemies)q.dead=q.remove=true;};clear();
const df=(m)=>g.data.enemies.findIndex(e=>e.folk&&e.model===m);let me=[-1500,-2500],vx=0,vy=0;
const hold=()=>{me[0]+=vx/60;me[1]+=vy/60;P.pos.set(A.c[0]+me[0],F+90,A.c[1]+me[1]);P.vel.set(vx,0,vy);P.health=P.maxHealth;P.yaw=-Math.PI/2;P.pitch=0;};
await sim(1.5,hold);
const mk=(m,x,y)=>{const q=g.spawnEnemy(df(m),V(A.c[0]+x,F+60,A.c[1]+y),false,-1,1,1,0,false);if(!q){out.push('no '+m);return null;}q.emerge=0;q.noLoot=true;q.affixes=0;q.innate=0;q.hereT=1;q.attackCd=3;q.kinIn=true;return q;};
clear();await sim(0.1,hold);const L=[];[['Waxling',-1750,-2420],['Waxling',-1830,-2600],['Rattler',-1800,-2300],['Rattler',-1900,-2500],['Waxling',-1980,-2380],['Candlehead',-1950,-2650],['Chorister',-1850,-2780],['Gargoyle',-1990,-2200],['Waxling',-2050,-2560]].forEach(([m,x,y])=>{const q=mk(m,x,y);if(q)L.push(q);});
await sim(0.35,hold);vx=760;
const stat=()=>out.push(L.map(q=>q.def.model.slice(0,4)+(q.dead?' dead':' '+Math.round(q.health/q.maxHealth*100))).join(', '));
await sim(0.9,hold);await shot('run 0.9',E(me[0]+360,-3050,F+190,me[0]-380,-2450,F+60));stat();
await sim(0.7,hold);await shot('run 1.6',E(me[0]+380,-3000,F+230,me[0]-420,-2480,F+50));stat();
await sim(0.6,hold);await shot('run 2.2 above',E(me[0]-500,-3300,F+900,me[0]-500,-2400,F+0));stat();
await shot('back',E(me[0]+40,me[1]-10,F+160,me[0]-700,-2450,F+60));
vx=0;await sim(0.5,hold);stat();await shot('end',E(me[0]-300,-3200,F+300,me[0]-700,-2400,F+50));
return JSON.stringify(out);
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
