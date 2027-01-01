const c=A.c, at=(x,y,z)=>[c[0]+x, z, c[1]+y]; const F=448;
try { console.error('@@ lights '+(g.world.lights||[]).length+' rule '+(R&&R.constructor.name)+' ph '+g.phase); } catch(e) { console.error('@@ERR '+e.stack.slice(0,500)); }
const S=(l,x,y,z,ax,ay,az)=>shot(l,[...at(x,y,z),...at(ax,ay,az)]);
await S('start',0,-11160,170,0,-9000,420);
await S('stair',0,-9700,330,0,-4300,1400);
await S('front',-900,-7900,480,200,-4300,1500);
await S('door',0,-5300,F+160,0,-4000,F+420);
await S('back down',0,-4900,F+300,0,-10000,100);
await S('left side',1500,-8200,500,2600,-6000,400);
