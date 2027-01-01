const E=(x,y,z,ax,ay,az)=>[A.c[0]+x,z,A.c[1]+y,A.c[0]+ax,az,A.c[1]+ay],F=459;
g.godMode=true;P.god=true;R.cxTick=()=>{};R.playT=999;g.pickSpawn=()=>null;const out=[];
let me=[1700,-5000],yw=Math.PI;const hold=()=>{P.pos.set(A.c[0]+me[0],F+90,A.c[1]+me[1]);P.vel.set(0,0,0);P.health=P.maxHealth;P.yaw=yw;P.pitch=0;for(const q of g.enemies)q.dead=q.remove=true;};
await sim(0.6,hold);const go=(K,st)=>{const o=K.T.st;K.T.st=st;K.turned(st,o,true);};go(R.buds[0],0);await sim(0.3,hold);go(R.buds[0],1);
let t=0;for(const u of [1.2,2.6,3.6,4.6,6.0,7.4,9.0,11]){await sim(u-t,hold);t=u;const p=R.bar.map(b=>[Math.round(b.G.position.x-A.c[0]),Math.round(b.G.position.z-A.c[1]),Math.round(b.G.position.y),Math.round(b.v.z),b.rest]);out.push(u+' '+JSON.stringify(p));const y=p[0][1];me=[1700,Math.max(-10900,y-300)];await shot('roll '+u,E(-700,y-1500,p[0][2]+420,0,y,p[0][2]+40));}
return JSON.stringify(out);
