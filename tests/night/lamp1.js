try{
const c=A.c,Tn=A.terrain,H=(x,y)=>Tn.h(x,y),log=[];D.stageN=400;g.toSpawn=400;g.spawned=200;g.pickSpawn=()=>null;g.spawnOne=()=>null;for(const E of g.enemies)if(!E.dead)E.remove=true;
const L=R.lamps.L[0],idx=(m)=>__DATA.enemies.findIndex(e=>e.model===m);
P.pos.set(c[0]+100,H(100,-10300)+92,c[1]-10300);sim(0.5);
const sp=(m,x,y)=>{const E=g.spawnEnemy(idx(m),V(c[0]+x,H(x,y)+20,c[1]+y),false,-1,1,1,0,true);if(E){E.emerge=0;E.noLoot=true;}return E;};
const face=(x,y,z)=>{const p=V(c[0]+x,H(x,y)+z,c[1]+y);P.yaw=Math.atan2(-(p.x-P.pos.x),-(p.z-P.pos.z));P.pitch=Math.atan2(p.y-P.pos.y-55,Math.hypot(p.x-P.pos.x,p.z-P.pos.z));};
const LX=L.x,LY=L.y;const inn=[];for(let i=0;i<7;i++){const a=i/7*6.28;inn.push(sp(['Rattler','Candlehead','Rattler','GraveGuard','Rattler','BoneHound','Rattler'][i],LX+Math.cos(a)*300,LY+Math.sin(a)*300));}
const out=[];for(let i=0;i<12;i++)out.push(sp(i%3?'Rattler':'Candlehead',LX-700+i*130,LY+1500+((i*67)%200)));
face(LX,LY,120);sim(0.2,()=>face(LX,LY,120));await shot('before');
R.lamps.light(0);sim(0.25,()=>face(LX,LY,120));await shot('lit .25');sim(0.5,()=>face(LX,LY,120));await shot('lit .75');
for(const E of inn)if(E&&!E.dead)E.takeHit(1e9,E.pos,V(0,0,1),false);sim(0.3,()=>face(LX,LY,120));await shot('dead .3');sim(0.6,()=>face(LX,LY,120));await shot('dead .9');sim(0.6,()=>face(LX,LY,120));await shot('dead 1.5');
log.push('raised '+R.lamps.up.L.map(A=>A.K.n+':'+A.st+':'+(A.B?1:0)).join(' '));
sim(0.8,()=>face(LX,LY+700,120));await shot('2.3');const C=()=>{const Q=R.lamps.up.L.filter(A=>A.st==='go');if(!Q.length)return null;const A=Q[0],e=A.p;return [e.x+360,e.y+230,e.z-420,e.x,e.y+90,e.z+120];};
for(let k=0;k<7;k++){sim(0.45);const q=C();if(q)await shot('fight '+k,q);log.push('t '+k+' alive '+g.enemies.filter(E=>!E.dead).length+' raised '+R.lamps.up.live+' kills '+(g.hordeK||0));}
let n=0;while(R.lamps.up.live&&n<40){sim(0.5);n++;}log.push('over after '+n*0.5+' alive '+g.enemies.filter(E=>!E.dead).length+' lamp '+L.st+' '+L.e.toFixed(1));await shot('end');
return log;
}catch(e){return ['TOP '+String(e&&e.stack||e).slice(0,900)];}
