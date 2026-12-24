# a real fight: a player going round him; log of moves, where he is, what the player takes
import json; from mk import *
S=[PRE+"""D.bossT=-1;window.LOG=[];window.last='';window.hurt=0;window.far=0;const rd=P.receiveDamage.bind(P);P.receiveDamage=(d,...a)=>{if(d>0){hurt+=d;hits.push([+(g.time-t0).toFixed(1),B.act?B.act.n:'-',Math.round(d)]);}return true;};window.hits=[];window.t0=g.time;
window.FT=(sec,hp,role,R0=700)=>{const n0=LOG.length;hits.length=0;hurt=0;t0=g.time;for(let i=0;i<sec*30;i++){const t=g.time,a=t*0.45,rr=R0+360*Math.sin(t*.3),x=B.pos.x+Math.sin(a)*rr,z=B.pos.z+Math.cos(a)*rr,q=R.stand(new __THREE.Vector3(x,0,z));P.vel.set(0,0,0);const dx=q.x-P.pos.x,dz=q.z-P.pos.z,dl=Math.hypot(dx,dz)||1,st=Math.min(dl,560/30);P.pos.x+=dx/dl*st;P.pos.z+=dz/dl*st;P.vel.set(dx/dl*480,0,dz/dl*480);P.pos.y=A.terrain.H(P.pos.x,P.pos.z)+95;__sim(2,{});P.health=P.maxHealth;if(B.dead)break;const n=B.exposedT>0?'STUCK':B.act?B.act.n:'-';far=Math.max(far,R.inPool(B.pos.x,B.pos.z));if(n!==last){last=n;LOG.push([+(t-t0).toFixed(1),n]);}
 if(hp&&i%15===0){B._role=role;B.takeHit(B.maxHealth*hp/2,B.pos,B.pos.clone().sub(P.pos).normalize(),false);B._role=null;}}return LOG.slice(n0).map(q=>q.join(' ')).join(' | ')+' || took '+Math.round(hurt)+' of '+P.maxHealth+': '+hits.map(q=>q.join(' ')).join(', ');};""",
"~F(4);for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;",
"~return FT(45,0)","~return [B.health/B.maxHealth, FT(24,0.03,'Throat'), B.health/B.maxHealth,B.phase]",
"~return FT(40,0.0)","~return [FT(20,0.03,'Throat'),B.health/B.maxHealth, B.phase]","~return FT(40,0)","~return [far,g.rescues||0,g.enemies.length,R.K.act]"]
json.dump(S,open('seq.json','w'))
