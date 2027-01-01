try{
const W0=(x,y,z)=>[A.c[0]+x,z,A.c[1]+y],S0=(n,a,b)=>shot(n,[...W0(...a),...W0(...b)]);
Object.defineProperty(g,'perfLv',{get:()=>4,set(){}});g.godMode=true;P.god=true;R.cxTick=()=>{};R.mir.lazy=true;const at=(x,y)=>()=>{P.pos.set(A.c[0]+x,Math.max(100,A.terrain.H(A.c[0]+x,A.c[1]+y)+95),A.c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;};
await sim(6,at(600,-9800));await S0('A garden',[600,-9800,190],[300,-7000,200]);R.cue('mx',[0,1]);await sim(4,at(600,-9800));await S0('B garden',[600,-9800,190],[300,-7000,200]);
R.cue('door',0);await sim(2,at(0,-3900));await S0('B ball',[0,-4300,290],[0,-1000,230]);R.cue('mx',[3,0]);await sim(2,at(0,-3900));await S0('A hall',[0,-4300,290],[0,-1000,230]);
R.cue('door',1);await sim(1,at(0,3600));await S0('A lake',[0,3500,260],[0,9000,200]);R.cue('mx',[7,1]);await sim(3,at(0,3600));await S0('B lake',[0,3500,260],[0,9000,200]);
return JSON.stringify([g.perfLv]);
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
