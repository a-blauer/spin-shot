const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.h(x,y)+z,c[1]+y),cam=(x,y,z,a,b,h)=>{const p=at(x,y,z),q=at(a,b,h);return[p.x,p.y,p.z,q.x,q.y,q.z]};const put=(x,y,yaw)=>{const p=at(x,y,91);P.pos.copy(p);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;};
for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=0;g.spawned=999;const log=[];
R.penOpen(0,false);R.breach(0,false);R.wagonGo(false);put(300,4300,-1.2);sim(0.4);R.cue('herd');sim(1);
const b=R.boars.nearest(P.pos);const q=R.loc(b.p);put(q[0]-150,q[1]-100,Math.PI);sim(0.1);R.boars.mount(P,b);sim(0.4);
const wp=[[-200,7700],[0,10600]];let wi=0;P.inputDir=()=>{const t=wp[wi],p=at(t[0],t[1]),dx=p.x-P.pos.x,dz=p.z-P.pos.z,l=Math.hypot(dx,dz)||1;return V(dx/l,0,dz/l)};let last=0;const face=()=>{const k=R.loc(P.pos),t=wp[wi];if(wi===0&&Math.hypot(k[0]-t[0],k[1]-t[1])<400)wi=1;if(R.rams!==last){last=R.rams;wi=0;}const v=R.boars.mine?R.boars.mine.yaw:0;P.yaw=v+Math.PI;};
sim(3,face);await shot('leading, his eyes '+R.loc(P.pos).map(Math.round));{const p=P.pos;await shot('leading, from above',[p.x-700,p.y+700,p.z-900,p.x,p.y,p.z]);}
let n=0,seen=0;while(!R.won&&n++<400){sim(0.1,face);if(R.rams>seen){seen=R.rams;log.push('ram '+seen+' at '+(n/10)+' hp '+(R.boars.mine?Math.round(R.boars.mine.hp):'off'));if(seen<3){sim(0.12,face);await shot('ram '+seen,cam(-700,8700,420,100,10300,420));}}if(n%40===0)log.push(R.loc(P.pos).map(Math.round)+' sp '+(R.boars.mine?Math.round(R.boars.mine.sp):'-')+' wi '+wi);}
sim(0.5,face);await shot('won '+R.won+' '+n/10,cam(-300,8900,300,0,10400,500));sim(1.5,face);await shot('through, his eyes');await shot('the hall',cam(0,9900,260,0,11500,500));
return log;
