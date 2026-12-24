import sys; sys.path.insert(0,'/tmp/w1')
from pre import film
film('/tmp/w4/rim.json',[
 "~window.__hold=null;R.watch=()=>{};g.carry=null;R.spawnAt=()=>null;for(const E of g.enemies)E.dead=E.remove=true;P.pos.copy(R.abs(0,-1600,795));R.fr=0.2;__sim(200,{});P.pos.copy(R.abs(0,-1600,795));g.godMode=true;const o=[];let E=null;for(let i=0;i<60&&!E;i++){g.spawnOne(R.abs(0,-900,760),true);const z=g.enemies.filter(e=>!e.dead).pop();if(z&&z.ai==='Walker')E=z;else if(z)z.dead=z.remove=true;}E.takeHit=()=>{};window.EE=E;const put=(x,y)=>{E.pos.copy(R.abs(x,y,702+E.half));E.vel.set(0,0,0);E.grounded=true;};for(const [x,y] of [[1193,-391],[-2050,-1600],[1620,-1200],[-1850,-575],[1360,-560]]){put(x,y);const l=[];for(let i=0;i<14;i++){__sim(15,{});const q=R.loc(E.pos);l.push([Math.round(q[0]),Math.round(q[1]),Math.round(E.pos.y-E.half)].join(','));P.pos.copy(R.abs(0,-1600,795));}o.push([E.name||E.ai,R.hops||0,l.join(' ')]);}return o;",
])
