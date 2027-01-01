const W0=(x,y,z)=>[A.c[0]+x,z,A.c[1]+y],S0=(n,a,b)=>shot(n,[...W0(...a),...W0(...b)]);
g.godMode=true;P.god=true;R.mir.lazy=false;R.cxTick=()=>{};R.comes=()=>null;g.pickSpawn=()=>null;for(const q of g.enemies)q.dead=q.remove=true;const at=(x,y)=>()=>{P.pos.set(A.c[0]+x,240,A.c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;};
R.mir.take(R.mir.L[3],1);R.mir.take(R.mir.L[3],0);R.mir.take(R.mir.L[0],1);R.mir.take(R.mir.L[0],0);R.mir.o.done();R.open(0,false);
for(const M of R.mir.L)for(const l of g.world.lights){if(l.p.distanceTo(M.mid)>420||l.rad<700)continue;const f=l.ch%1;if(f>0.2&&f<0.3){l.c.setRGB(1,0.42,0.06);l.pow=1.15;}else if(f>0.4){l.c.setRGB(0.25,0.55,1);l.pow=0.9;}}
await sim(0.5,at(1900,-2900));await S0('A mirror',[2140,-2900,260],[2860,-2375,330]);
await sim(0.5,at(1700,-9500));await S0('A garden mirror',[1300,-9800,190],[1980,-9180,200]);
R.over(1,-1,false);await sim(1.5,at(1900,-2900));await S0('B mirror',[2140,-2900,260],[2860,-2375,330]);
await sim(0.5,at(1700,-9500));await S0('B garden mirror',[1300,-9800,190],[1980,-9180,200]);
