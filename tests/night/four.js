try{
const c=A.c,H=(x,y)=>A.terrain?A.terrain.H(x,y):0;D.stageN=0;g.toSpawn=0;g.pickSpawn=()=>null;for(const E of g.enemies)if(!E.dead)E.kill(P,false);sim(1);P.god=true;
const idx=(m)=>__DATA.enemies.findIndex(e=>e.model===m);P.pos.set(c[0]-300,0,c[1]-6900);P.pos.y=H(P.pos.x,P.pos.z)+92;sim(0.4);const Z0=P.pos.clone();const face=(p)=>{P.yaw=Math.atan2(-(p.x-P.pos.x),-(p.z-P.pos.z));P.pitch=0;};
const spawn=(m,y,k=1,x=0)=>{const p=V(Z0.x+x,0,Z0.z+y);p.y=H(p.x,p.z)+100;const E=g.spawnEnemy(idx(m),p,false,-1,1,k,0,true);if(E){E.emerge=0;E.noLoot=true;}return E;};
const near=(E,r=430,up=60,front=0.5)=>{const a=E.pos,b=P.pos,d=b.clone().sub(a);d.y=0;d.normalize();const n=V(-d.z,0,d.x);return [a.x-n.x*r+d.x*r*front,a.y+up,a.z-n.z*r+d.z*r*front,a.x+d.x*10,a.y-16,a.z+d.z*10];};
const E=spawn('Rattler',1150);sim(0.1,()=>face(E.pos));E.k.do=2;E.k.cd=0;let t=0;while(!(E.stance&&E.stance.n==='four')&&t<5){sim(0.033,()=>face(E.pos));t+=0.033;}let q=0;for(const x of [0.1,0.2,0.3,0.4,0.46,0.52,0.58,0.64,0.70,0.76,0.82,0.95]){sim(x-q,()=>face(E.pos));q=x;await shot('four '+x+' '+Math.round(E.pos.distanceTo(P.pos)),near(E,170,14,0.4));}
return [E.stance,E.k];
}catch(e){return ['TOP '+String(e&&e.stack||e).slice(0,600)];}
