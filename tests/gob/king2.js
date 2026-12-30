const c=A.c,F=D.raid; let W=(x,y,z,a,b,h)=>[c[0]+x,z,c[1]+y,c[0]+a,h,c[1]+b]; const place=(x,y)=>{P.pos.set(c[0]+x,95,c[1]+y);P.vel.set(0,0,0);};
D.bossT=0.01; let me=[300,900]; const hold=()=>{place(...me);P.health=P.maxHealth;}; sim(7.4,hold); F.next=()=>{}; F.choose=()=>{F.goal=null;}; sim(0.4,hold);
const ACT=__ACT, LIST=__LIST; const E=F.bossE(); if(ACT>1){ E.health=E.maxHealth*(ACT===2?0.55:0.25); F.act=ACT; F.told('act',ACT); F.crownOut=false; F.wear(F.home(),true); if(ACT===3){F.armed=false;F.mc.st='lie';F.mc.M.makeTranslation(0,-900,0);} F.hour=F.hourW=ACT-1; }
const out=[];
for(const [k,p,times,cam,mv] of LIST){ F.stop&&F.stop(); F.mv.length=0; F.px=0;F.py=1700;F.pa=Math.PI;F.vx=F.vy=0;F.pz=0;F.big=null; me=[200,700]; for(const m of F.marks)m.age=99; sim(0.8,hold); const hp0=P.health; F.cast(k,[...F.here(),...p]); let T0=0; let hit=0; const h0=F.hurt; F.hurt=function(...a){const r=h0.apply(F,a);if(r)out.push(k+' hit '+a[0]+' '+a[1]);return r;};
 for(const t of times){ const n=t-T0; sim(n,(q)=>{ if(mv){me[0]=200+mv[0]*(T0+q);me[1]=700+mv[1]*(T0+q);} hold();}); T0=t; await shot(k.slice(2)+' '+t+' '+(F.mv.map(m=>m.k.slice(2)+m.t.toFixed(2)).join(',')||'done'), W(...(cam||[-1250,420,430,0,1280,330]))); } sim(1.2,hold); F.hurt=h0; }
return out;
