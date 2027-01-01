try{
g.godMode=true;P.god=true;const at=(x,y)=>{P.pos.set(A.c[0]+x,A.terrain.h(x,y)+92,A.c[1]+y);P.vel.set(0,0,0);};let me=[500,-9300],yaw=Math.PI,pit=0.02;const hold=()=>{at(...me);P.yaw=yaw;P.pitch=pit;P.health=P.maxHealth;};
g.toSpawn=900;D.stageN=900;g.spawned=g.aliveCount();g.hordeK=0;R.stK=undefined;
await sim(7,hold);await shot('A garden');const kill=(n)=>{for(const q of g.enemies){if(n--<=0)break;if(!q.dead)q.takeHit(1e9,q.pos,V(0,1,0),false);}};
for(let i=0;i<20;i++){await sim(0.3,hold);kill(5);}await sim(2.5,hold);
R.broke(R.T.find(t=>t.mirror===0),V(0,0,1));await sim(3.2,hold);await shot('B garden');await sim(2.5,hold);await shot('B garden 2');
R.open(0,false);me=[200,-3700];hold();await sim(0.2,hold);R.pen[1].forEach(r=>{if(!r.ca){r.x=(Math.random()-0.5)*3000;r.y=-2600+Math.random()*3000;}});await sim(4,hold);await shot('B hall');
R.broke(R.T.find(t=>t.mirror===3),V(0,0,1));R.mir.cool=0;R.broke(R.T.find(t=>t.mirror===3),V(0,0,1));await sim(6,hold);await shot('A hall');
R.open(1,false);me=[300,3500];hold();await sim(7,hold);await shot('A lake');R.mir.cool=0;for(let i=0;i<12;i++){await sim(0.3,hold);kill(5);}R.broke(R.T.find(t=>t.mirror===7),V(0,0,1));await sim(4,hold);await shot('B lake');
return 'ok '+g.enemies.length;
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
