const c=A.c, at=(x,y,z)=>[c[0]+x, z, c[1]+y]; const F=448;
const S=(l,x,y,z,ax,ay,az)=>shot(l,[...at(x,y,z),...at(ax,ay,az)]);
try { g.godMode=true; P.god=true; R.open(0,false); R.open(1,false); const go=(x,y)=>()=>{P.pos.set(c[0]+x,F+90,c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;};
for(const q of g.enemies)q.dead=q.remove=true; g.pickSpawn=()=>null; R.spawnAt=()=>null;
go(0,-3600)(); await sim(1.5,go(0,-3600));
await S('nave',0,-3700,F+170,0,600,F+520);
await S('nave up',0,-3200,F+170,0,300,F+2400);
await S('aisle',-2700,-3500,F+170,-2500,0,F+600);
await S('west inside',0,200,F+300,0,-4000,F+1500);
await S('wall',900,-900,F+250,-2150,-300,F+1500);
await S('screen',0,1500,F+200,0,3700,F+700);
} catch(e) { console.error('@@ERR '+e.stack.slice(0,500)); }
