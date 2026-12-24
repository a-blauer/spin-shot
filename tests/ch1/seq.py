# a real fight: a player circling him; log of moves, damage taken by role, reach errors
import json; from mk import *
S=[PRE+"""window.LOG=[];window.last='';window.reach={};const Q=B.puppet.actor.Q;
window.FT=(sec,hp,role)=>{const n0=LOG.length;for(let i=0;i<sec*30;i++){const t=g.time,a=t*0.35,x=B.pos.x+Math.sin(a)*(620+420*Math.sin(t*.3)),z=B.pos.z+Math.cos(a)*(620+420*Math.sin(t*.3)),c=g.cellOf(x,z);if(g.navFree(c[0],c[1])){P.pos.x+=(x-P.pos.x)*0.06;P.pos.z+=(z-P.pos.z)*0.06;P.pos.y=A.terrain.H(P.pos.x,P.pos.z)+95;}P.vel.set(0,0,0);__sim(2,{});if(B.dead)break;const n=B.act?B.act.n:'-';if(n!==last){last=n;LOG.push([+(t).toFixed(1),n,B.phase]);}
 const ac=B.puppet.actor;ac.ready=false;ac.solve();for(const [r,k] of [['ArmFront','ky'],['ArmBack','dr']]){const S0=ac.R[r],q=k==='ky'?new __THREE.Vector3().setFromMatrixPosition(ac.M.kb).applyMatrix4(ac.M.tr.clone().invert()):new __THREE.Vector3().fromArray(ac.cur.dr);const d=q.distanceTo(S0);const key=n+'/'+k;if(d>104&&d>(reach[key]||0))reach[key]=Math.round(d);}
 if(hp&&i%15===0){B._role=role;B.takeHit(B.maxHealth*hp/2,B.pos,B.pos.clone().sub(P.pos).normalize(),false);B._role=null;}}return LOG.slice(n0).map(q=>q.join(' ')).join(' | ');};""",
"~F(4);for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;",
"~return FT(40,0)","~return [B.health/B.maxHealth, FT(26,0.03,'Heart'), B.health/B.maxHealth]","~return FT(30,0.0)","~return [FT(30,0.02,'Heart'),B.health/B.maxHealth, B.phase]","~return FT(40,0)","~return reach"]
json.dump(S,open('seq.json','w'))
