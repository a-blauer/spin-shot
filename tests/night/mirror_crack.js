try{
const W0=(x,y,z)=>[A.c[0]+x,z,A.c[1]+y];g.godMode=true;P.god=true;R.cxTick=()=>{};R.comes=()=>null;g.pickSpawn=()=>null;for(const q of g.enemies)q.dead=q.remove=true;R.mir.lazy=false;const q=R.mir.L[0];R.mir.take(q,1);R.mir.take(q,0);R.look(null);
const me=q.mid.clone().addScaledVector(q.n,560);const at=()=>{P.pos.set(me.x,A.terrain.H(me.x,me.z)+95,me.z);P.vel.set(0,0,0);P.health=P.maxHealth;const d=q.mid.clone().sub(P.camera?P.camera.position:P.pos);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=0.02;};
await sim(0.5,at);const e=q.mid.clone().addScaledVector(q.n,520),T=R.T.find(t=>t.mirror===0),cam=[e.x,e.y-60,e.z,q.mid.x,q.mid.y,q.mid.z];const log=[];
await shot('whole',cam);for(let k=0;k<3;k++){const h=q.mid.clone().add(V(-q.n.z*(30-50*k),40+60*k,q.n.x*(30-50*k)));R.took(T,1,q.n.clone().negate(),h,20);log.push([k,T.hp,R.sd,R.unit()]);await sim(0.1,at);await shot('hit '+(k+1),cam);}
await sim(0.15,at);await shot('over',cam);
// and it heals
await sim(9,at);const T1=R.T.find(t=>t.mirror===1),q1=R.mir.L[1];R.took(T1,1,q1.n.clone().negate(),q1.mid.clone(),20);await sim(3,at);log.push(['after 3 s',q1.cr]);R.took(T1,1,q1.n.clone().negate(),q1.mid.clone(),20);log.push(['hp',T1.hp,R.sd]);
R.flareTest=1;R.pen[1-R.sd]=Array.from({length:40},(_,i)=>({m:'Rattler',h:1,x:i*50-900,y:-8000,el:0,soul:null,ca:0}));const c0=window.__cnt={};const sp=g.projectiles.spawn.bind(g.projectiles);g.projectiles.spawn=(o)=>{c0[o.kind+' '+(o.who||'')]=(c0[o.kind+' '+(o.who||'')]||0)+1;return sp(o);};
let n=0;for(let i=0;i<14&&!n;i++){await sim(0.5,at);n=Object.keys(c0).length;}await shot('something comes out',cam);log.push(JSON.stringify(c0));await sim(12,at);log.push(JSON.stringify(c0));
return JSON.stringify(log);
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
