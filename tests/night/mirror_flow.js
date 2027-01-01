try{
g.godMode=true;P.god=true;const out=[];let me=[300,-8700];const hold=()=>{P.pos.set(A.c[0]+me[0],A.terrain.h(me[0],me[1])+92,A.c[1]+me[1]);P.vel.set(0,0,0);P.health=P.maxHealth;};
const log=(s)=>console.error('@@'+Math.round(R.t)+' '+s+' k'+R.k+' sd'+R.sd+' al'+g.aliveCount()+' sp'+g.spawned+'/'+g.toSpawn+' hk'+(g.hordeK||0)+' pen'+R.pen.map(p=>p.length)+' left'+R.budLeft()+(R.bare?' BARE':''));
g.toSpawn=900;D.stageN=900;g.spawned=g.aliveCount();g.hordeK=0;R.stK=undefined;R.fr=0;let crosses=0,last=0;const pics=[];
for(let i=0;i<2600&&!R.won;i++){await sim(0.25,hold);const L=g.enemies.filter(q=>!q.dead&&!(q.emerge>0));let n=0;for(const q of L){if(n++>=9)break;q.takeHit(1e9,q.pos,V(0,1,0),false);}
 if(i%90===0)log('');
 const K=R.budNow;if(K&&K.lit){log('LIT '+K.what+' '+JSON.stringify(R.panel()));if(pics.length<3){pics.push(1);}await sim(0.5,hold);R.broke(K.T,V(0,0,1));await sim(1.5,hold);log('after '+K.what);if(R.k===1)me=[300,-3000];if(R.k===2)me=[0,3600];hold();continue;}
 if(R.go&&R.mir.ready){if(crosses<4||crosses%8===0)log('CROSS '+JSON.stringify(R.panel())+' mark '+(R.mark()?R.mark().text:'-'));const q=R.mir.near(P.pos,R.place(P.pos));R.broke(R.T.find(t=>t.mirror===q.i),V(0,0,1));crosses++;}
}
log('END won='+R.won+' crosses '+crosses);
await sim(3,hold);await shot('fin 3',[A.c[0]+600,330,A.c[1]+3900,A.c[0]+0,60,A.c[1]+6600]);await sim(5,hold);await shot('fin 8',[A.c[0]-1200,230,A.c[1]+4700,A.c[0]+0,60,A.c[1]+6600]);await sim(7,hold);await shot('fin 15 bow',[A.c[0]-700,200,A.c[1]+5000,A.c[0]+200,60,A.c[1]+6300]);await sim(3.5,hold);await shot('fin 18.5',[A.c[0]-700,200,A.c[1]+5000,A.c[0]+200,160,A.c[1]+6300]);
log('cleared '+D.cleared);return 'ok';
}catch(e){return String(e&&e.stack||e).slice(0,1400);}
