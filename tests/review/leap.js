window.__sigAll=true;const D0=__DATA.weapons,i=D0.findIndex(w=>w.name==='Dynamite Dan');g.godMode=false;P.god=false;for(const E of g.enemies)E.remove=true;
P.weapons.forEach(q=>q.def=-1);P.weapons[0].def=i;P.active=0;P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);__sim(60,()=>({}));
const out=[];
const go=(pitch,inp,n,extra)=>{P.pitch=pitch;P.vel.set(0,0,0);for(let k=0;k<90;k++)__sim(1,()=>({}));const x0=P.pos.x,y0=P.pos.y,z0=P.pos.z,h0=P.health;let top=0,t=0,land=-1,air=false;P.fireCd=0;
 for(let k=0;k<n;k++){__sim(1,()=>Object.assign({},inp,k===0?{fire:1,firePressed:1}:{},extra?extra(k):{}));top=Math.max(top,P.pos.y-y0);if(!P.grounded&&k>3)air=true;if(air&&P.grounded&&land<0){land=k;break;}}
 return {pitch,inp:JSON.stringify(inp),up:Math.round(top),far:Math.round(Math.hypot(P.pos.x-x0,P.pos.z-z0)),t:+(land/60).toFixed(2),lost:Math.round(h0-P.health),boom:g.projectiles.list.filter(p=>!p.done).length};};
out.push(go(-1.2,{},260));out.push(go(-1.2,{fwd:1},260));out.push(go(-0.9,{fwd:1},260));out.push(go(-0.6,{fwd:1},260));out.push(go(-1.2,{right:1},260));out.push(go(-1.2,{fwd:-1},260));out.push(go(0,{},200));
P.fireCd=0;out.push(Object.assign(go(-1.25,{fwd:1},400,(k)=>(k===45||k===90?{fire:1,firePressed:1}:k===52||k===97?{aimPressed:1,aim:1}:{})),{twice:1}));
return out;
