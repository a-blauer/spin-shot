const c=A.c,F=D.raid; let W=(x,y,z,a,b,h)=>[c[0]+x,z,c[1]+y,c[0]+a,h,c[1]+b]; const place=(x,y)=>{P.pos.set(c[0]+x,95,c[1]+y);P.vel.set(0,0,0);};
D.bossT=0.01; let me=[300,300]; const hold=()=>{place(...me);P.health=P.maxHealth;}; sim(7.4,hold); F.next=()=>{}; F.choose=()=>{F.goal=null;}; sim(0.4,hold); const out=[]; const h0=F.hurt; F.hurt=function(...a){const r=h0.apply(F,a);if(r)out.push('hit '+a[0]+' '+a[1]+' '+F.t.toFixed(1));return r;};
const E=F.bossE(); F.px=300;F.py=1500; sim(0.3,hold);
const go=async(k,L)=>{F.stop();F.cast(k,F.here());let T0=0;for(const [t,cam] of L){sim(t-T0,hold);T0=t;await shot(k.slice(2)+' '+t+' '+(F.mv.map(m=>m.k.slice(2)+m.t.toFixed(2)).join(',')||'done')+' s'+F.size.toFixed(2),W(...(typeof cam==='function'?cam():cam)));}sim(1,hold);};
E.health=E.maxHealth*0.66; F.act=2; F.told('act',2); const a=[-900,300,300,300,1500,330],b=[600,500,330,-2700,2775,620];
await go('m_shove',[[0.35,a],[0.8,a],[1.4,a],[2.5,b],[3.05,b],[3.3,b],[3.8,b],[4.12,b],[4.4,b],[4.9,b],[6.0,b]]);
E.health=E.maxHealth*0.33; F.act=3; F.px=-300;F.py=900; me=[600,100]; sim(0.3,hold); F.told('act',3); const e=[900,-300,260,-300,900,200],f=[300,-700,420,1500,2500,420];
await go('m_topple',[[0.4,e],[0.9,e],[1.5,e],[2.6,e],[3.0,f],[3.4,f],[3.9,f],[4.3,f],[4.6,f],[5.6,f],[7,f]]);
return out;
