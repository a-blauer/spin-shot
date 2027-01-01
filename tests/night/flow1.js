const log=[];try{
const c=A.c,Tn=A.terrain,H=(x,y)=>Tn.h(x,y);
const put=(x,y)=>{P.pos.set(c[0]+x,H(x,y)+92,c[1]+y);P.vel.set(0,0,0);if(P.safeAt)P.safeAt.copy(P.pos);};
const face=(x,y,z)=>{const p=V(c[0]+x,H(x,y)+z,c[1]+y);P.yaw=Math.atan2(-(p.x-P.pos.x),-(p.z-P.pos.z));P.pitch=Math.atan2(p.y-P.pos.y-55,Math.hypot(p.x-P.pos.x,p.z-P.pos.z));};
const mow=(s,each)=>{let t=0;while(t<s){sim(0.25,each);t+=0.25;let n=0;for(const E of g.enemies)if(!E.dead&&!(E.emerge>0)&&n<26){n++;E.takeHit(1e9,E.pos,V(0,0,1),Math.random()<0.5);}}};
const pan=()=>{const q=R.panel();return q?q.text+' | '+(q.prog||'')+' | '+(q.how||''):'-';};
delete g.pickSpawn;g.toSpawn=700;D.stageN=700;g.spawned=0;g.hordeK=0;R.stK=undefined;R.fr=0;
// part A
put(0,-9000);let n=0;while(!R.budLit&&n<260){mow(1);n++;if(n%40===0)log.push('  A '+n+' '+pan()+' alive '+g.enemies.filter(E=>!E.dead).length+' k '+g.hordeK+'/'+g.toSpawn+' sp '+g.spawned+' st '+(R.budNow&&R.budNow.T.st)+' on '+R.on);}log.push('A clear after '+n+' s kills '+g.hordeK+' of '+g.toSpawn+' panel '+pan()+' alive '+g.enemies.filter(E=>!E.dead).length);
put(-200,-5700);face(0,-4650,220);sim(1.2,()=>face(0,-4650,220));await shot('seal lit');const T=R.budLit&&R.budLit.T;R.hurt(T,5,V(0,0,1));sim(0.1);await shot('cracked');R.hurt(T,99,V(0,0,1));sim(0.12);await shot('burst');sim(0.5,()=>face(0,-4650,220));await shot('open .6');sim(1.2,()=>face(0,-4650,220));await shot('open 1.8');log.push('k '+R.k+' '+pan()+' mark '+JSON.stringify(R.mark()&&R.mark().text));
sim(2);put(0,-3900);face(0,-900,300);sim(0.5);n=0;while(!R.budLit&&n<400){mow(1);n++;}log.push('B clear after '+n+' s kills '+g.hordeK+' panel '+pan());
put(150,1900);face(0,2900,220);sim(1.2,()=>face(0,2900,220));await shot('hill seal');R.hurt(R.budLit.T,99,V(0,0,1));sim(2.2,()=>face(0,2900,220));await shot('hill open');
put(0,3500);face(2600,5200,500);sim(7,()=>{face(3000,5400,500);for(const E of g.enemies)if(!E.dead)E.takeHit(1e9,E.pos,V(0,0,1),true);});await shot('procession 7');log.push('pc '+R.pc.t.toFixed(1)+' B '+!!R.pc.B);{const q=R.step(8);if(q)await shot('crown near',[q.p.x-900,q.p.y+260,q.p.z-300,q.p.x,q.p.y+200,q.p.z]);}sim(9,()=>{for(const E of g.enemies)if(!E.dead)E.takeHit(1e9,E.pos,V(0,0,1),true);});{const q=R.step(8);if(q){await shot('crown 16',[q.p.x-700,q.p.y+220,q.p.z+500,q.p.x,q.p.y+220,q.p.z]);await shot('from the field',[c[0]+400,H(400,5600)+150,c[1]+5600,q.p.x,q.p.y+150,q.p.z]);}}
put(0,6500);n=0;while(!R.budLit&&n<500){mow(1);n++;if(n%60===0)log.push('  C '+n+' cx '+(R.cx?R.cx.t.toFixed(0):'-')+' '+pan()+' alive '+g.enemies.filter(E=>!E.dead).length+' k '+g.hordeK+'/'+g.toSpawn);}log.push('C clear after '+n+' panel '+pan());
put(-150,8900);face(0,9900,330);sim(1.2,()=>face(0,9900,330));await shot('great seal');if(R.budLit){R.hurt(R.budLit.T,99,V(0,0,1));sim(0.8,()=>face(0,9900,330));await shot('great .8');sim(2.5,()=>face(0,9900,330));await shot('great 3.3');}n=0;while(!D.cleared&&n<30){sim(1);n++;}log.push('cleared '+!!D.cleared+' after '+n+' won '+R.won);face(0,10240,150);sim(2);await shot('way home');
return log;
}catch(e){return [...log,'TOP '+String(e&&e.stack||e).slice(0,900)];}
