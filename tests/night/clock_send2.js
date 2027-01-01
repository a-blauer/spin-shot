try {
R.open(0,false); R.open(1,false); R.k=2; for (const E of g.enemies) E.dead=E.remove=true; g.toSpawn=g.spawned=0; g.pickSpawn=()=>null; const out=[]; R.cxTick=()=>{}; R.spawnAt=()=>null;
let me=[0,6600], mv=null, tm=0, free=false; const E=()=>R.foe; const at=()=>{const e=E(); return e&&e.puppet.actor.last? e.puppet.actor.spot('chest'):R.abs(0,9400,R.towerZ+260);};
const hold=()=>{ for(const X of g.enemies) if(!X.isBoss) X.dead=X.remove=true; if(mv){ me[0]+=mv[0]/60; me[1]+=mv[1]/60; } const q=R.w(me[0],me[1],91); P.pos.copy(q); P.vel.set(mv?mv[0]:0,0,mv?mv[1]:0); P.grounded=true; P.health=P.maxHealth; const e=P.eye(), t=at(), dx=t.x-e.x, dz=t.z-e.z; P.yaw=Math.atan2(-dx,-dz); P.pitch=Math.atan2(t.y-e.y,Math.hypot(dx,dz)); };
const cam=(x,y,z,ax,ay,az)=>{const a=R.w(x,y,z),b=R.w(ax,ay,az);return [a.x,a.y,a.z,b.x,b.y,b.z];};
await sim(0.3,hold); D.bossT=0.05; await sim(7.2,hold); const e=E(); if(!e) return 'no boss'; const Q=e.puppet.actor;
// a move: name, where he is and looks, where I am, how I move, at which times, from where it is seen ('e' my eyes, else [x y z] relative to the middle of both)
const play=async(n,him,my,go,ts,views,hp)=>{ if(hp!==undefined) e.health=e.maxHealth*hp; mv=null; me=my.slice(); e.bossAttack=-1; e.act=null; e.collides=true; const p=R.w(him[0],him[1]); e.pos.set(p.x,p.y+e.half,p.z); e.vel.set(0,0,0); Q.still(); e.puppet.yaw3=e.yaw=him[2]; await sim(0.25,()=>{hold(); e.bossTimer=1; e.bossAttack=-1;}); e.ownHist=[]; e.ownNext=n; e.bossTimer=0; mv=go; let t=0; for(const x of ts){ await sim(x-t,hold); t=x; for(const v of views){ if(v==='e') await shot(n+' '+x); else { const f=e.feet(), a=R.loc(f), b=me, m=[(a[0]+b[0])/2,(a[1]+b[1])/2]; await shot(n+' '+x+' '+(e.act?e.act.n:'-'), cam(m[0]+v[0],m[1]+v[1],v[2],m[0],m[1],v[3]||100)); } } } out.push([n,e.attackName&&e.bossAttack>=0?e.attackName():'-',e.act&&e.act.n,+e.bossT.toFixed(2)]); let k=0; while(e.bossAttack>=0&&k++<80) await sim(0.1,hold); };
await play('HdlPass',[1300,7300,-1.9],[-500,6500],[0,0],[1.0,1.18,1.32],[[-420,-700,240,190],[520,-760,300,200]],1);
await play('HdlHead',[700,7700,-2.5],[-500,6400],[300,0],[0.72,0.95,1.25],[[-260,-640,260,230],[700,-500,300,220]],1);
await play('HdlBowl',[500,7500,3.5],[-300,6400],[260,0],[1.25,2.0],[[-500,-500,230,120]],0.45);
await play('HdlHunt',[300,7600,3.3],[-200,6500],[200,0],[1.35,1.6,1.85],['e',[500,-900,420,160]]);
return out; } catch(e) { return String(e.stack).slice(0,900); }
