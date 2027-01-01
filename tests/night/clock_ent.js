try {
R.open(0,false); R.open(1,false); R.k=2; for (const E of g.enemies) E.dead=E.remove=true; g.toSpawn=g.spawned=0; g.pickSpawn=()=>null; const out=[]; R.cxTick=()=>{}; R.spawnAt=()=>null;
let me=[0,7500], at=()=>R.abs(0,9700,R.towerZ+420); const hold=()=>{ for(const E of g.enemies) if(!E.isBoss) E.dead=E.remove=true; const q=R.w(me[0],me[1],91); P.pos.copy(q); P.vel.set(0,0,0); P.health=P.maxHealth; const e=P.eye(), t=at(), dx=t.x-e.x, dz=t.z-e.z; P.yaw=Math.atan2(-dx,-dz); P.pitch=Math.atan2(t.y-e.y,Math.hypot(dx,dz)); };
const cam=(x,y,z,ax,ay,az)=>{const a=R.w(x,y,z),b=R.w(ax,ay,az);return [a.x,a.y,a.z,b.x,b.y,b.z];};
await sim(0.6,hold); D.bossT=2.6; let t=0; const go=async(x)=>{ await sim(x-t,hold); t=x; };
await go(4.55); await shot('4.55 lock', cam(300,8900,160,0,9640,260)); await go(4.9); await shot('4.9', cam(300,8900,160,0,9640,260));
const E=()=>R.foe; at=()=>{const e=E(); return e&&e.puppet.actor.last? e.puppet.actor.spot('chest'):R.abs(0,9400,R.towerZ+260);};
await go(5.35); await shot('5.35', cam(420,8800,160,0,9640,260)); await go(5.9); await shot('5.9', cam(620,8600,170,0,9250,260)); await go(6.5); await shot('6.5', cam(620,8200,170,0,8900,260)); await go(7.1); await shot('7.1 eyes'); await shot('7.1', cam(600,8000,120,0,8640,330)); await go(7.5); await shot('7.5', cam(600,8000,120,0,8640,330)); await go(7.9); await shot('7.9', cam(600,8000,120,0,8640,330)); await go(8.3); await shot('8.3 eyes'); await shot('8.3', cam(600,8000,120,0,8640,330)); await go(8.8); await shot('8.8 eyes');
const e=E(); out.push(e?[e.boss.name,e.enterT,e.bossTimer,e.act&&e.act.n,Math.round(e.health),e.hitR,e.hitH,e.half]:'none'); return out; } catch(e) { return String(e.stack).slice(0,900); }
