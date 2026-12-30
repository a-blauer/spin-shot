const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.h(x,y)+z,c[1]+y),cam=(x,y,z,a,b,h)=>{const p=at(x,y,z),q=at(a,b,h);return[p.x,p.y,p.z,q.x,q.y,q.z]};const put=(x,y,yaw)=>{const p=at(x,y,91);P.pos.copy(p);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;};
g.toSpawn=0;g.spawned=999;const df=(m)=>g.data.enemies.findIndex(E=>E.folk&&E.model===m),sp=(m,x,y)=>{const E=g.spawnEnemy(df(m),at(x,y,100),false,-1,1,1,0,false);if(E){E.emerge=0;E.noLoot=true;}return E;};
const clear=()=>{for(const E of g.enemies)E.dead=E.remove=true;sim(0.1);};P.god=true;
// 1: the canyon, riders coming
put(200,-9800,Math.PI);for(const [m,x,y] of [['Lancer',500,-8300],['Lancer',-250,-8050],['Lancer',1000,-7800],['Basher',0,-8500],['Basher',800,-8650],['Basher',-600,-8450],['Nipper',300,-8800],['Nipper',-300,-8900],['Slinger',-900,-8200],['Lump',-1000,-7600],['Basher',1300,-8300]])sp(m,x,y);sim(1.1);
await shot('a',cam(200,-9800,150,150,-7000,330));await shot('b',cam(700,-10000,330,0,-7000,260));await shot('c',cam(-700,-9900,240,500,-7000,330));clear();
// 2: the yard
R.penOpen(0,false);R.breach(0,false);R.wagonGo(false);put(0,3300,Math.PI);for(const [m,x,y] of [['Lancer',600,4700],['Lancer',-500,4900],['Lancer',1200,5100],['Basher',0,4500],['Basher',900,4300],['Basher',-800,4500],['Nipper',300,4200],['Nipper',-300,4100],['Slinger',-1200,4700],['Lump',-1500,5300]])sp(m,x,y);sim(1.0);
await shot('d',cam(200,3000,380,0,7000,420));await shot('e',cam(-900,3100,300,600,7500,520));clear();
// 3: the bridge
put(0,-4300,Math.PI);for(const [m,x,y] of [['Lancer',400,-3000],['Lancer',-300,-2800],['Basher',0,-3300],['Basher',700,-3100],['Basher',-700,-3200],['Nipper',200,-3500],['Lump',600,-2300]])sp(m,x,y);sim(0.9);await shot('f',cam(900,-4600,420,-100,-1000,150));return 1;
