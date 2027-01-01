try { R.cxTick=()=>{}; R.spawnAt=()=>null; g.pickSpawn=()=>null; for (const E of g.enemies) E.dead=E.remove=true;
const cam=(x,y,z,ax,ay,az)=>{const a=R.w(x,y,z),b=R.w(ax,ay,az);return [a.x,a.y,a.z,b.x,b.y,b.z];}; await sim(0.3,()=>{const q=R.w(0,-8000,91);P.pos.copy(q);});
await shot('street', cam(0,-9600,170,0,-6000,420)); await shot('left', cam(600,-8800,170,-2400,-7200,520)); await shot('right', cam(-600,-8800,170,2400,-7200,520)); await shot('back', cam(0,-5200,170,-1800,-8000,500)); await shot('back r', cam(0,-5200,170,1800,-8000,500)); await shot('high', cam(0,-10400,1100,0,-6000,300));
return 'ok'; } catch(e) { return String(e.stack).slice(0,600); }
