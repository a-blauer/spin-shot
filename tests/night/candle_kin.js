try{
const E=(x,y,z,ax,ay,az)=>[A.c[0]+x,z,A.c[1]+y,A.c[0]+ax,az,A.c[1]+ay],F=459;
g.godMode=true;P.god=true;R.cxTick=()=>{};const out=[];R.open(0,false);R.playT=999;g.pickSpawn=()=>null;
const clear=()=>{for(const q of g.enemies)q.dead=q.remove=true;};clear();
const df=(m)=>g.data.enemies.findIndex(e=>e.folk&&e.model===m);let me=[200,-1400],yw=Math.PI;
const hold=()=>{P.pos.set(A.c[0]+me[0],F+90,A.c[1]+me[1]);P.vel.set(0,0,0);P.health=P.maxHealth;P.yaw=yw;P.pitch=0;};
await sim(1.5,hold);
const mk=(m,x,y)=>{const q=g.spawnEnemy(df(m),V(A.c[0]+x,F+60,A.c[1]+y),false,-1,1,1,0,false);if(!q){out.push('no '+m);return null;}q.emerge=0;q.noLoot=true;q.affixes=0;q.innate=0;q.shield=q.shieldHp=0;if(q.puppet)q.puppet.mods=[];q.hereT=1;q.attackCd=3;return q;};
// a gargoyle from its ledge
clear();await sim(0.1,hold);R.pend=null;const L=R.still.find(s=>s.on&&s.y>-3000&&s.y<0&&s.x>0);out.push('ledge '+JSON.stringify(L));const G=mk('Gargoyle',0,0);R.pend={...L,k:'ledge'};R.born(G);G.affixes=0;
await sim(0.3,hold);await shot('gar perch',E(900,L.y-900,F+700,L.x,L.y,L.z));
await sim(0.5,hold);out.push('perch '+(G.perch?G.perch.t:'-')+' '+(G.flung?'flung':''));
await sim(0.45,hold);out.push('fl '+(G.flung?G.flung.t+'/'+G.flung.T:'-')+' at '+G.pos.toArray().map(Math.round));const w=(p)=>[p.x-A.c[0],p.z-A.c[1]];let q=w(G.pos);await shot('gar glide',E(-500,-1900,F+200,q[0],q[1],G.pos.y));
await sim(0.5,hold);q=w(G.pos);out.push('fl '+(G.flung?G.flung.t+'/'+G.flung.T:'-'));await shot('gar land',E(-500,-1900,F+200,q[0]*0.5+100,-1400,G.pos.y));
clear();await sim(0.1,hold);
// a wax heap
me=[-1200,-2000];const h=[-2560,-3940+900+300];const W=[0,1].map(i=>mk('Waxling',h[0],h[1]));R.pend={k:'heap',x:h[0],y:h[1]};R.born(W[0]);W[0].emerge=1.0;W[0].emergeDur=1.5;R.pend={k:'heap',x:h[0]+120,y:h[1]-60};R.born(W[1]);
await sim(0.5,hold);await shot('wax rise 0.5',E(h[0]+420,h[1]-380,F+190,h[0],h[1],F+70));await sim(0.5,hold);await shot('wax rise 1.0',E(h[0]+420,h[1]-380,F+190,h[0],h[1],F+70));
clear();await sim(0.1,hold);me=[0,-3100];
const C=[mk('Chorister',-180,-2300),mk('Chorister',160,-2250)];for(const c of C){c.kinIn=true;c.k={cd:0.05,t:-1,n:0};c.myTurn=()=>true;}
await sim(0.75,hold);await shot('sing',E(-420,-2760,F+170,0,-2300,F+90));await sim(0.45,hold);await shot('notes',E(120,-3120,F+160,-20,-2300,F+110));
out.push(C.map(c=>c.k.t.toFixed(2)+' n'+c.k.n).join(' | '),'shots '+g.projectiles.list.length);
return JSON.stringify(out);
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
