try{
const E=(x,y,z,ax,ay,az)=>[A.c[0]+x,z,A.c[1]+y,A.c[0]+ax,az,A.c[1]+ay];
g.godMode=true;P.god=true;R.cxTick=()=>{};const out=[];R.mir.lazy=false;
R.open(0,false);await sim(0.3);P.pos.set(A.c[0]+0,240,A.c[1]-4050);await sim(0.2);R.sow(1);R.sown=2;R.pen[1]=R.pen[1].filter(r=>r.ca>100||r.m==='Portrait');
R.over(1,-1,false);const hold=()=>{P.pos.set(A.c[0]+0,240,A.c[1]-4050);P.vel.set(0,0,0);P.health=P.maxHealth;};
await sim(3.5,hold);out.push(g.enemies.length,R.pen.map(p=>p.length));
await shot('ball 1',E(-250,-4150,230,120,-1500,330));await sim(0.6,hold);await shot('ball 2',E(-700,-3300,190,250,-1500,260));await sim(0.6,hold);await shot('ball 3',E(1200,-3100,420,-100,-1100,160));
const b=g.enemies.find(q=>!q.dead&&q.dance&&q.def.model==='Belle');if(b){const x=b.pos.x-A.c[0],y=b.pos.z-A.c[1];await shot('couple',E(x-330,y-330,260,x,y,240));}
return JSON.stringify(out);
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
