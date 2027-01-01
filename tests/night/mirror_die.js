try{
const E_=(x,y,z,ax,ay,az)=>[A.c[0]+x,z,A.c[1]+y,A.c[0]+ax,az,A.c[1]+ay];
g.godMode=true;P.god=true;R.cxTick=()=>{};const out=[];R.mir.lazy=false;R.sow=()=>{};R.pen=[[],[]];
R.open(0,false);R.over(1,-1,false);R.comes=()=>null;for(const q of g.enemies)q.dead=q.remove=true;
const df=(m)=>g.data.enemies.findIndex(e=>e.folk&&e.model===m);const me=[0,-3600];
const hold=()=>{P.pos.set(A.c[0]+me[0],240,A.c[1]+me[1]);P.vel.set(0,0,0);P.health=P.maxHealth;P.yaw=Math.PI;P.pitch=0;};
await sim(1.5,hold);const L=[];
const mk=(m,x,y)=>{const q=g.spawnEnemy(df(m),V(A.c[0]+x,250,A.c[1]+y),false,-1,1,1,0,false);q.emerge=0;q.noLoot=true;q.affixes=0;q.innate=0;q.hereT=1;q.attackCd=99;q.puppet.yaw3=Math.PI;q.kinIn=true;q.think=()=>{};q.k={cd:99,t:-1,s:1,n:0,sp:0};const at=q.pos.clone();L.push([q,at]);return q;};
const freeze=()=>{hold();for(const [q,at] of L)if(!q.dead){q.pos.x=at.x;q.pos.z=at.z;q.vel.set(0,q.vel.y,0);q.attackCd=99;}};
['Belle','Beau','Footman','Duchess','Portrait'].forEach((m,i)=>mk(m,-420+i*210,-2900+(i===3?140:0)));
await sim(0.8,freeze);await shot('close in the ballroom',E_(-20,-3420,190,0,-2900,170));await shot('faces',E_(-330,-3120,210,-330,-2900,175));
const t0=L[0][0],t1=L[1][0];for(const q of [t0,t1,L[3][0]])q.takeHit(1e7,q.pos,V(0,0,1),false);
let T=0;for(const t of [0.08,0.25,0.5,0.8]){await sim(t-T,freeze);T=t;await shot('dead +'+t,E_(-20,-3420,190,0,-2900,170));}
return 'ok';
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
