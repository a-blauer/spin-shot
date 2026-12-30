const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.h(x,y)+z,c[1]+y),cam=(x,y,z,a,b,h)=>{const p=at(x,y,z),q=at(a,b,h);return[p.x,p.y,p.z,q.x,q.y,q.z]};const put=(x,y,yaw)=>{const p=at(x,y,91);P.pos.copy(p);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;};
for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=0;g.spawned=999;D.tickBeats=()=>{};const log=[];
sim(0.5);await shot('pen shut',cam(1500,-7700,170,2200,-7450,150));
await shot('stake wall',cam(300,-6900,200,0,-5750,200));
const K=R.buds[0];R.set(K.T,0);sim(1);await shot('lock lit',cam(1650,-7500,170,2080,-7450,170));
R.set(K.T,1);sim(0.35);await shot('open 0.35',cam(1300,-7800,200,2080,-7450,130));sim(1.2);await shot('open 1.5',cam(900,-7900,260,1700,-7100,80));sim(3);await shot('boars out',cam(-900,-7900,300,600,-6900,60));
log.push(R.boars.L.filter(B=>B.st).map(B=>B.st+':'+R.loc(B.p).map(Math.round)).join(' '));
const b=R.boars.nearest(P.pos.clone().copy(at(600,-6900)));const q=R.loc(b.p);put(q[0]-200,q[1]-100,Math.PI);sim(0.1);log.push('prompt '+(P.focus&&P.focus.prompt(P)));R.boars.mount(P,b);sim(0.6);await shot('mounted, his eyes');
P.inputDir=()=>{const p=at(0,-5600),dx=p.x-P.pos.x,dz=p.z-P.pos.z,l=Math.hypot(dx,dz);return V(dx/l,0,dz/l)};const face=()=>{P.yaw=Math.atan2(-(P.vel.x),-(P.vel.z));};
sim(0.7,face);await shot('gallop, his eyes');{const p=P.pos;await shot('gallop, from the side',[p.x+420,p.y+120,p.z+120,p.x,p.y-40,p.z]);}
for(let i=0;i<20&&R.k===0;i++)sim(0.1,face);log.push('k '+R.k+' leg '+R.leg+' sp '+Math.round(b.sp)+' hp '+Math.round(b.hp));await shot('through!');sim(0.25,face);await shot('through +.25',cam(900,-6700,300,0,-5700,200));sim(0.8,face);await shot('after',cam(0,-7000,260,0,-5700,120));
return log;
