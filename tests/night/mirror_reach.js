try{
g.godMode=true;P.god=true;const out=[];const L=(q)=>[Math.round(q.x-A.c[0]),Math.round(q.z-A.c[1])];
const me=[300,-8700];const hold=()=>{P.pos.set(A.c[0]+me[0],A.terrain.h(me[0],me[1])+92,A.c[1]+me[1]);P.vel.set(0,0,0);P.health=P.maxHealth;};
for(let k=0;k<7;k++){await sim(5,hold);const ds=g.enemies.filter(q=>!q.dead).map(q=>[Math.hypot(q.pos.x-P.pos.x,q.pos.z-P.pos.z),q]).sort((a,b)=>a[0]-b[0]);const v=ds.map(([d,q])=>Math.hypot(q.vel.x,q.vel.z));out.push([k*5+5,ds.length,'near300:'+ds.filter(d=>d[0]<300).length,'<800:'+ds.filter(d=>d[0]<800).length,'med:'+Math.round(ds[ds.length>>1]?.[0]||0),'still:'+v.filter(x=>x<40).length]);
if(k===6)for(const [d,q] of ds.slice(0,60))if(Math.hypot(q.vel.x,q.vel.z)<40&&d>400)out.push([q.def.model,L(q.pos),Math.round(d),Math.round(q.pos.y-A.terrain.h(...L(q.pos))),q.stance?q.stance.n:'',q.heldT>g.time?'held':'',q.grounded?'':'air']);}
return JSON.stringify(out);
}catch(e){return String(e&&e.stack||e).slice(0,900);}
