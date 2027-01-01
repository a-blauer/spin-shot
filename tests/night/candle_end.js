try {
R.open(0,false); R.open(1,false); R.k=2; for(const K of R.buds){K.G.visible=false;} for (const E of g.enemies) E.dead=E.remove=true; g.toSpawn=g.spawned=0; g.pickSpawn=()=>null; const out=[]; R.cxTick=()=>{}; R.spawnAt=()=>null;
let me=[300,5000]; const E=()=>R.foe; const hold=()=>{ for(const X of g.enemies) if(!X.isBoss) X.dead=X.remove=true; const q=R.w(me[0],me[1],91); P.pos.copy(q); P.vel.set(0,0,0); P.grounded=true; P.health=P.maxHealth; P.yaw=Math.PI; P.pitch=0.1; };
const cam=(x,y,z,ax,ay,az)=>{const a=R.w(x,y,z),b=R.w(ax,ay,az);return [a.x,a.y,a.z,b.x,b.y,b.z];};
await sim(0.3,hold); D.bossT=0.05; await sim(5.4,hold); const e=E(); if(!e) return 'no boss'; const p=R.w(0,7000); e.bossAttack=-1; e.act=null; e.pos.set(p.x,p.y+e.half,p.z); e.puppet.yaw3=e.yaw=Math.PI; await sim(0.3,()=>{hold(); e.bossTimer=1; e.bossAttack=-1;});
e.health=1; e.takeHit(1e9,e.pos,V(0,0,1),false); await sim(0.05,hold); out.push('fin '+!!R.ves.fin+' dead '+e.dead); let t0=0.05; const C1=cam(-380,6420,300,0,7000,330), C2=cam(300,4700,330,0,8200,1000), C3=cam(-1300,5600,420,0,7600,900);
for (const [t,c,n] of LST) { await sim(t-t0,hold); t0=t; await shot(n+' '+t,eval(c)); }
out.push('t '+R.ves.fin.t.toFixed(2)+' dark '+R.dark.toFixed(2)+' hand '+!!R.ves.hand);
return JSON.stringify(out); } catch(e) { return String(e.stack).slice(0,900); }
