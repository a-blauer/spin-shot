const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.h(x,y)+z,c[1]+y),cam=(x,y,z,a,b,h)=>{const p=at(x,y,z),q=at(a,b,h);return[p.x,p.y,p.z,q.x,q.y,q.z]};const put=(x,y,yaw)=>{const p=at(x,y,91);P.pos.copy(p);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;};
for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=0;g.spawned=999;const log=[];
R.penOpen(0,false);R.breach(0,false);put(0,-2300,Math.PI);sim(0.4);await shot('his eyes: the wagon');await shot('wagon',cam(-700,-2300,420,200,-760,250));
const K=R.buds[1];R.set(K.T,0);sim(0.8);await shot('lock lit',cam(700,-1900,190,560,-1100,240));
R.set(K.T,1);for(const [t,v] of [[0.6,0],[0.5,0],[0.4,0],[0.3,1],[0.35,1],[0.4,1],[0.6,1],[0.8,0]]){sim(t);await shot('t '+R.wagT.toFixed(2),v?cam(-300,-2300,520,1500,-760,60):cam(-1200,-2700,430,500,-600,150));}
log.push(R.boars.L.filter(B=>B.st).map(B=>B.st+':'+R.loc(B.p).map(Math.round)).join(' '),'k '+R.k);sim(2);await shot('after, his eyes');
return log;
