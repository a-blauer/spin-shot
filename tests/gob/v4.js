const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.h(x,y)+z,c[1]+y),cam=(x,y,z,a,b,h)=>{const p=at(x,y,z),q=at(a,b,h);return[p.x,p.y,p.z,q.x,q.y,q.z]};
for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=0;g.spawned=999;sim(0.3);
await shot('back to the tunnel',cam(0,-9900,170,0,-11900,250));await shot('tunnel 1',cam(200,-11150,170,-100,-12400,330));await shot('-3300 walls',cam(-2000,-7300,170,-3649,-6700,300));
await shot('right side',cam(600,-7600,170,3400,-6800,250));await shot('camp L',cam(0,-9900,170,2900,-8700,150));await shot('camp R',cam(0,-9900,170,-2900,-8700,150));
// the gate: a ram, and open
R.penOpen(0,false);R.breach(0,false);R.wagonGo(false);sim(0.2);R.herdGo(false);R.rammed(1);sim(0.25);await shot('ram 1',cam(-500,8900,250,100,10500,600));R.rammed(2);sim(0.25);await shot('ram 2',cam(-500,8900,250,100,10500,600));R.finish(true);sim(0.5);await shot('open 0.5',cam(-500,8900,250,100,10500,600));sim(1.2);await shot('open 1.7',cam(-500,8900,250,100,10500,600));await shot('in the hall',cam(0,10600,170,0,12400,260));await shot('from inside',cam(300,11500,170,-200,10300,300));
