try{
const c=A.c,H=(x,y)=>A.terrain?A.terrain.H(x,y):0,log=window.__LOG=[];D.stageN=0;g.toSpawn=0;g.pickSpawn=()=>null;for(const E of g.enemies)if(!E.dead)E.kill(P,false);sim(1);P.god=true;
const idx=(m)=>__DATA.enemies.findIndex(e=>e.model===m);P.pos.set(c[0]-300,0,c[1]-7000);P.pos.y=H(P.pos.x,P.pos.z)+92;sim(0.4);const Z0=P.pos.clone();const face=(p)=>{P.yaw=Math.atan2(-(p.x-P.pos.x),-(p.z-P.pos.z));P.pitch=Math.atan2(p.y-P.pos.y-55,Math.hypot(p.x-P.pos.x,p.z-P.pos.z));};
const spawn=(m,y,k=1,x=0)=>{const p=V(Z0.x+x,0,Z0.z+y);p.y=H(p.x,p.z)+100;const E=g.spawnEnemy(idx(m),p,false,-1,1,k,0,true);if(E){E.emerge=0;E.noLoot=true;}return E;};
const near=(E,r=430,up=60,front=0.5)=>{const a=E.pos,b=P.pos,d=b.clone().sub(a);d.y=0;d.normalize();const n=V(-d.z,0,d.x);return [a.x+n.x*r+d.x*r*front,a.y+up,a.z+n.z*r+d.z*r*front,a.x+d.x*30,a.y-10,a.z+d.z*30];};
const until=(E,st,max=16)=>{let t=0;while(t<max){sim(0.033,()=>face(E.pos));t+=0.033;if(E.stance&&E.stance.n===st)return +t.toFixed(2);}return -1;};
{const E=spawn('Rattler',1000);E.think0=1;sim(0.2);E.k.no=false;E.k.cd=0;log.push('rib '+until(E,'rib'));let q=0;for(const x of [0.06,0.15,0.26,0.36,0.44,0.50,0.60,0.78]){sim(x-q,()=>face(E.pos));q=x;await shot('rib '+x,near(E,135,14,0.5));}E.kin={};E.kill(P,false);sim(1);}
{const E=spawn('Candlehead',900);sim(0.2);E.k.cd=0;log.push('zeal '+until(E,'zeal'));let q=0;for(const x of [0.1,0.3,0.42,0.55,0.68,0.8,0.95,1.1]){sim(x-q,()=>face(E.pos));q=x;await shot('zeal '+x+' d '+Math.round(E.pos.distanceTo(P.pos)),near(E,150,16,0.55));}}
return log;
}catch(e){return ['TOP '+String(e&&e.stack||e).slice(0,600),...(window.__LOG||[])];}
