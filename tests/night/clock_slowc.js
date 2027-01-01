try { const out=[]; R.cxTick=()=>{}; R.spawnAt=()=>null; g.pickSpawn=()=>null; for (const E of g.enemies) E.dead=E.remove=true;
const cam=(x,y,z,ax,ay,az)=>{const a=R.w(x,y,z),b=R.w(ax,ay,az);return [a.x,a.y,a.z,b.x,b.y,b.z];}; await sim(0.3,()=>{const q=R.w(0,-9000,91);P.pos.copy(q);});
for(const [x,y] of [[2750,-7000],[2250,-9000],[500,-10750],[-1500,-10250],[400,-4560],[0,-10000]]){ await shot('above '+x+','+y, cam(x,y-60,1500,x,y,0)); }
for(const [x,y] of [[2750,-7000],[2250,-9000],[500,-10750],[-1500,-10250],[400,-4560],[0,-10000]]){ const s=x>0?-1:1; await shot('eye '+x+','+y, cam(x+s*520,y-420,170,x,y,80)); }
return out; } catch(e) { return String(e.stack).slice(0,900); }
