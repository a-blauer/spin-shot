try { const out=[]; let me=[0,-9000], tgt=null; const near=()=>{let b=null,bd=1e9;for(const E of g.enemies){if(E.dead||E.remove||E.emerge>0)continue;const d=Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z);if(d<bd){bd=d;b=E;}}return b;};
const look=(x,y,z)=>{const e=P.eye(),dx=x-e.x,dz=z-e.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(y-e.y,Math.hypot(dx,dz));};
const hold=()=>{ const q=R.w(me[0],me[1],91); P.pos.copy(q); P.vel.set(0,0,0); P.health=P.maxHealth; P.dead=false; if(tgt) look(tgt.x,tgt.y,tgt.z); };
delete g.pickSpawn; g.toSpawn=700; D.stageN=700; g.spawned=0; g.hordeK=0; R.stK=undefined; R.fr=0;
const C0=R.w(900,-9560,230); tgt=C0; await sim(9,hold); await shot('street 9 s'); await sim(5,hold);
// where somebody comes out of a door
const B=[]; for(const E of g.enemies) B.push(E.def.model); out.push(JSON.stringify(B.reduce((a,b)=>(a[b]=(a[b]||0)+1,a),{})));
await shot('street 14 s'); R.clocks.stop(0); await sim(0.5,hold); await shot('stopped 0.5'); await sim(2.0,hold); await shot('stopped 2.5'); await sim(2.1,hold); await shot('stopped 4.6'); await sim(0.7,hold); await shot('goes on 5.3');
let c=0; for(let i=0;i<26&&c<3;i++){ await sim(0.5,hold); const E=g.enemies.find(E=>!E.dead&&E.flung&&E.flung.arc===0&&E.flung.t<0.5&&!E.seenD); if(E){ E.seenD=1; c++; const a=E.flung.a, b=E.flung.b, d=b.clone().sub(a).setY(0).normalize(); const p=b.clone().addScaledVector(d,420); p.y=b.y+60; await sim(0.35,hold); await shot('door '+E.def.model, [p.x+d.z*220,p.y,p.z-d.x*220,a.x,a.y+60,a.z]); } }
for(const m of ['Chanter','CenserMonk']){ for(let i=0;i<40;i++){ const E=g.enemies.find(E=>!E.dead&&E.def.model===m&&E.stance&&/cast|swing/.test(E.stance.n||E.stance.name||'')); if(E){ const d=P.pos.clone().sub(E.pos).setY(0).normalize(); await sim(0.3,hold); const p=E.pos.clone().addScaledVector(d,420); await shot(m+' at it',[p.x+d.z*160,p.y+70,p.z-d.x*160,E.pos.x,E.pos.y+20,E.pos.z]); break; } await sim(0.25,hold); } }
return out; } catch(e) { return String(e.stack).slice(0,900); }
