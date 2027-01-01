try{
const W0=(x,y,z)=>[A.c[0]+x,z,A.c[1]+y],S0=(n,a,b)=>shot(n,[...W0(...a),...W0(...b)]);
g.godMode=true;P.god=true;R.mir.lazy=false;R.cxTick=()=>{};g.pickSpawn=()=>null;for(const q of g.enemies)q.dead=q.remove=true;const at=(x,y)=>()=>{P.pos.set(A.c[0]+x,240,A.c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;};
const no=(q)=>{for(const E of g.enemies){E.affixes=0;E.innate=0;E.shield=E.shieldHp=0;E.elite=false;if(E.puppet)E.puppet.mods=[];if(E.dance)E.dance.end=1e9;}};
R.open(0,false);R.k=1;R.sow(1);R.sown=2;R.over(1,-1,false);await sim(4.2,()=>{at(0,-4380)();no();});
await S0('ball1',[-700,-3900,330],[300,-900,265]);await sim(0.8,()=>{at(0,-4380)();no();});await S0('ball2',[1000,-3750,320],[-700,-900,270]);
for(const E of g.enemies)E.dead=E.remove=true;R.pen=[[],[]];R.k=0;R.sow(0);at(1500,-10300)();await sim(3.5,()=>{at(1500,-10300)();no();});await S0('garden B',[700,-9650,190],[-500,-5200,330]);R.over(0,-1,false);await sim(1.2,at(1500,-10300));for(const E of g.enemies)E.dead=E.remove=true;await S0('garden A',[700,-9650,190],[-500,-5200,330]);
return 'ok';
}catch(e){return String(e&&e.stack||e).slice(0,900);}
