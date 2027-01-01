try { const out=[]; let me=[200,-9900], tgt=null, mv=null; const look=(x,y,z)=>{const e=P.eye(),dx=x-e.x,dz=z-e.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(y-e.y,Math.hypot(dx,dz));};
const hold=()=>{ if(mv){me[0]+=mv[0]/60;me[1]+=mv[1]/60;} const q=R.w(me[0],me[1],91); P.pos.copy(q); P.vel.set(mv?mv[0]:0,0,mv?mv[1]:0); P.health=P.maxHealth; P.dead=false; if(tgt) look(tgt.x,tgt.y,tgt.z); };
const cam=(x,y,z,ax,ay,az)=>{const a=R.w(x,y,z),b=R.w(ax,ay,az);return [a.x,a.y,a.z,b.x,b.y,b.z];};
delete g.pickSpawn; g.toSpawn=700; D.stageN=700; g.spawned=0; g.hordeK=0; R.stK=undefined; R.fr=0;
tgt=R.w(900,-9560,230); me=[300,-10700]; mv=null; await sim(5,hold); mv=[40,330]; await sim(2.2,hold); mv=[420,60]; await sim(1.6,hold); mv=null; await sim(1.0,hold);
const B={}; for(const E of g.enemies) if(!E.dead) B[E.def.model]=(B[E.def.model]||0)+1; out.push(JSON.stringify(B),JSON.stringify(me));
await shot('a0', cam(me[0]-120,me[1]-420,200,900,-9560,260)); R.clocks.stop(0); await sim(0.6,hold);
await shot('a1', cam(me[0]-120,me[1]-420,200,900,-9560,260)); await shot('a2', cam(620,-10050,170,900,-9560,330)); await shot('a3', cam(1400,-10250,260,700,-9700,140)); await shot('a4', cam(300,-9300,230,900,-9700,120)); await shot('a5', cam(1500,-9300,300,700,-9900,100));
return out; } catch(e) { return String(e.stack).slice(0,900); }
