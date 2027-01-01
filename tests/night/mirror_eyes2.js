try{
// a real fight from his eyes: the horde of the level as it comes, he walks about and looks at whoever is near
g.godMode=true;P.god=true;for(const q of g.enemies)q.dead=q.remove=true;g.toSpawn=900;D.stageN=900;g.spawned=g.aliveCount();g.hordeK=0;R.stK=undefined;R.fr=0;R.mir.lazy=true;
let a=0;const go=(x,y)=>()=>{P.health=P.maxHealth;const X=A.c[0]+x,Z=A.c[1]+y,dx=X-P.pos.x,dz=Z-P.pos.z,d=Math.hypot(dx,dz);if(d>80){P.pos.x+=dx/d*9;P.pos.z+=dz/d*9;}P.pos.y=Math.max(P.pos.y,A.terrain.H(P.pos.x,P.pos.z)+92);let b=null,bd=1e9;for(const E of g.enemies){if(E.dead||E.emerge>0.3)continue;const q=E.pos.distanceTo(P.pos);if(q<bd&&q>260){bd=q;b=E;}}if(b){const v=b.pos.clone().sub(P.pos),w=Math.atan2(-v.x,-v.z);let e=w-P.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));P.yaw+=e*0.10;P.pitch+=(Math.max(-0.1,Math.min(0.15,Math.atan2(v.y-40,Math.hypot(v.x,v.z))))-P.pitch)*0.1;}};
const eye=(n)=>{P.updateCamera(0.016);const c=g.camera.position,f=new __THREE.Vector3();g.camera.getWorldDirection(f);return shot(n,[c.x,c.y,c.z,c.x+f.x*500,c.y+f.y*500,c.z+f.z*500]);};
await sim(9,go(300,-8600));await eye('garden 9 s');await sim(8,go(-900,-7600));await eye('garden 17 s');
for(const E of [...g.enemies].slice(0,40))if(!E.dead)E.takeHit(1e7,E.pos,V(0,0,1),false);await sim(1,go(-900,-7600));R.cue('mx',[1,1]);await sim(5,go(-600,-8200));await eye('B garden 5 s');await sim(8,go(700,-8300));await eye('B garden 13 s');
for(const E of g.enemies)E.dead=E.remove=true;R.pen=[[],[]];R.cue('mx',[0,0]);await sim(0.5,go(0,-6000));R.cue('door',0);P.pos.set(A.c[0],260,A.c[1]-3900);await sim(9,go(0,-2900));await eye('hall 9 s');await sim(6,go(900,-2100));await eye('hall 15 s');
for(const E of [...g.enemies].slice(0,45))if(!E.dead)E.takeHit(1e7,E.pos,V(0,0,1),false);R.cue('mx',[3,1]);await sim(4,go(0,-3000));await eye('ball 4 s');await sim(9,go(-900,-2400));await eye('ball 13 s');
return JSON.stringify([g.enemies.length,g.killed]);
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
