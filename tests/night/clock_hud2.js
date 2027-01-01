try { const out=[]; R.open(0,false); R.open(1,false); R.k=2; for (const E of g.enemies) E.dead=E.remove=true; g.toSpawn=g.spawned=0; g.pickSpawn=()=>null; R.cxTick=()=>{}; R.spawnAt=()=>null;
let me=[0,6000]; const E=()=>R.foe; const at=()=>{const e=E(); return e&&e.puppet.actor.last? e.puppet.actor.spot('chest'):R.abs(0,9400,R.towerZ+260);};
const hold=()=>{ for(const X of g.enemies) if(!X.isBoss) X.dead=X.remove=true; const q=R.w(me[0],me[1],91); P.pos.copy(q); P.vel.set(0,0,0); P.grounded=true; P.health=P.maxHealth; const e=P.eye(), t=at(), dx=t.x-e.x, dz=t.z-e.z; P.yaw=Math.atan2(-dx,-dz); P.pitch=Math.atan2(t.y-e.y,Math.hypot(dx,dz)); };
await sim(0.3,hold); D.bossT=0.05; await sim(5.2,hold); await shot('entrance'); await sim(3.4,hold); const e=E(); if(!e) return 'no boss'; await shot('bar');
const c=R.clocks.L.map((q,i)=>[i,q]).filter(([i,q])=>R.clocks.ready(q.T))[0]; if(c) R.clocks.stop(c[0]); out.push(!!c); await sim(0.5,hold); await shot('clock, he stands'); await sim(1.3,hold); await shot('1.8'); await sim(1.0,hold); await shot('goes on 2.8');
e.health=e.maxHealth*0.49; await sim(0.6,hold); await shot('thrown off'); await sim(1.1,hold); await shot('thrown off 2'); await sim(4,hold); e.ownNext='HdlBowl'; e.bossTimer=0; await sim(1.9,hold); await shot('bowl'); await sim(2.4,hold); await shot('tip');
e.health=e.maxHealth*0.21; await sim(0.9,hold); await shot('head on'); await sim(3,hold); await shot('stage 3');
return out; } catch(e) { return String(e.stack).slice(0,900); }
