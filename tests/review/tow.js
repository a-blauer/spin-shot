P.setClass('sniper');for(let i=0;i<4;i++)P.spells.drop(i);P.spells.add('grapple',0);P.pv={key:'1',form:'line',adds:new Set()};P.pitch=-0.03;
for(const E of g.enemies)E.remove=true;__sim(20,()=>({}));
const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),out=[];
for(const [d,k] of [[1100,0],[2000,0],[500,0],[1500,5]]){const at=new V(P.pos.x+fx*d,P.pos.y+40,P.pos.z+fz*d);const E=g.spawnEnemy((g.map.enemies||[0])[k]||0,at,false,-1,1,1,0,true);E.noDrops=true;E.attackDamage=0;E.emerge=0;E.maxHealth=E.health=9000;const bs=E.baseSpeed;__sim(10,()=>({}));P.pitch=-0.03;P.grappleCd=0;P.spells.cd.grapple=0;const r=P.spells.cast(0);const L=[];for(let i=0;i<14;i++){L.push(Math.round(Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z)));__sim(6,()=>({}));}out.push([E.name||'',Math.round(bs),r===undefined?'':String(r),!!P.towE,L.join(' '),Math.round(E.radius||0),Math.round(P.grappleCd*10)/10]);E.remove=true;P.towE=null;__sim(4,()=>({}));}
return out;
