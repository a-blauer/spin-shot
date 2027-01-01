try{
const E=(x,y,z,ax,ay,az)=>[A.c[0]+x,z,A.c[1]+y,A.c[0]+ax,az,A.c[1]+ay];
g.godMode=true;P.god=true;R.cxTick=()=>{};const out=[];
await sim(1.0);P.pos.set(A.c[0]+1300,P.pos.y+20,A.c[1]-9900);await sim(0.3);
const q=R.mir.L[0];for(const s of [1,0])R.mir.take(q,s);R.look(null);await sim(0.2);
await shot('mirror from A',E(1350,-9900,150,1980,-9180,330));
await shot('mirror close',E(1650,-9560,150,1980,-9180,330));
out.push('ready',R.mir.ready,R.T.filter(t=>t.mirror!==undefined).length,g.enemies.length,g.spawned,g.toSpawn);
R.cue('mx',[0,1]);
const c=E(1350,-9900,150,1980,-9180,330);
for(const t of [0.02,0.1,0.16,0.2,0.3]){await sim(t);await shot('break +'+t,c);}
await sim(1.5);await shot('B from there',E(1350,-9900,150,0,-7000,300));
out.push('B',g.enemies.length,g.spawned,R.pen.map(p=>p.length),R.sd);
return JSON.stringify(out);
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
