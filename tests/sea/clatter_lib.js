const c=A.c, F=D.raid; const v=(l,x,y,z,ax,ay,az)=>shot(l,[c[0]+x,z,c[1]+y,c[0]+ax,az,c[1]+ay]);
let me=[0,-300]; const hold=()=>{P.pos.set(c[0]+me[0],95,c[1]+me[1]);P.vel.set(0,0,0);P.health=P.maxHealth;const dx=c[0]+F.px-P.pos.x,dz=c[1]+F.py-P.pos.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(150,Math.hypot(dx,dz));};
D.bossT=0.01; await sim(7.4,hold); F.next=()=>{}; F.choose=()=>{F.goal=null;}; const E0=F.bossE();
const act=(n)=>{ E0.health=E0.maxHealth*(n===1?0.95:n===2?0.62:0.25); F.act=n; F.dress(n); F.hour=F.hourW=n-1; if(n===3&&F.tower)F.tower.at='off'; };
// go(name, more numbers, times, where he stands, where you are, camera: null = your eyes, else [x,y,z,ax,ay,az])
const go=async(k,p,ts,kg,at,cam,lab='')=>{ F.stop(); F.mv.length=0; for(const m of F.marks)m.age=99; F.px=kg[0];F.py=kg[1];F.pa=Math.atan2(at[0]-kg[0],at[1]-kg[1]);F.vx=F.vy=0;F.pz=0;F.alt=0;F.sink=0; F.C.has=false; me=at; await sim(0.7,hold); F.cast(k,[...F.here(),...p]); let t=0; for(const T of ts){ await sim(T-t,hold); t=T; const q=typeof cam==='function'?cam():cam; if(q) await v(lab+k+' '+T,...q); else await shot(lab+k+' '+T); } };
