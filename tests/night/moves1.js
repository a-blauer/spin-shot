// each of the seafolk doing what it does, seen from the side (level KEY only gives the ground)
window.__LIST=[['Rattler',700,'',[0.05,0.3]],['BoneHound',560,'pounce',[0.2,0.34,0.55,0.8]],['Headpitcher',900,'behead',[0.5,0.95,1.1,1.5,2.5]],['GraveGuard',500,'',[0.05,0.35]],['Candlehead',500,'',[0.1,0.35]],['Mourner',700,'wail',[0.3,0.9,1.25]],['Pallbearer',400,'slam',[0.5,0.95,1.15,1.6]],['Chanter',900,'cast',[0.5,0.95,1.9]],['CenserMonk',900,'swing',[0.3,0.9,1.3,2.5]],['Moneybones',700,'',[0.1]]];
try{
const c=A.c,H=(x,y)=>A.terrain?A.terrain.H(x,y):0,log=window.__LOG=[];D.stageN=0;g.toSpawn=0;g.pickSpawn=()=>null;for(const E of g.enemies)if(!E.dead)E.kill(P,false);sim(1.5);P.pos.set(c[0]+0,H(c[0]+0,c[1]-900)+92,c[1]-2600);P.pos.y=H(P.pos.x,P.pos.z)+92;sim(0.4);const Z0=P.pos.clone();
const DX=c[0]-Z0.x,DZ=c[1]-Z0.z,DL=Math.hypot(DX,DZ)||1;const put=(x,y)=>{P.pos.copy(Z0);P.vel.set(0,0,0);};const idx=(m)=>__DATA.enemies.findIndex(e=>e.model===m);
const spawn=(m,x,y,k=1)=>{const p=V(Z0.x+DX/DL*y,Z0.y+20,Z0.z+DZ/DL*y),E=g.spawnEnemy(idx(m),p,false,-1,1,k,0,true);if(E){E.emerge=0;E.noLoot=true;}return E;};
const clear=()=>{for(const E of g.enemies)if(!E.dead){E.kin={};E.kill(P,false);}for(const h of g.hazards.list)h.age=999;sim(1.2);};
const side=(E,k=1,up=260)=>{const a=E.pos,b=P.pos,m=a.clone().add(b).multiplyScalar(0.5),d=b.clone().sub(a);const l=Math.max(420,Math.hypot(d.x,d.z));const n=V(-d.z,0,d.x).normalize();return [m.x+n.x*l*0.95*k,m.y+up,m.z+n.z*l*0.95*k,m.x,m.y-20,m.z];};
const list=window.__LIST||[['Finling',1000,'throw',[0.2,0.44,0.6,0.9]],['Puffer',420,'puff',[0.3,0.7,0.9,1.02]],['Eel',900,'',[0.2,0.5,0.8,1.0]],['Jelly',500,'sting',[0.1,0.4]],['Harpooner',1200,'aim',[0.3,0.8,1.0,1.3]],['Angler',800,'gulp',[0.3,0.9,1.5,2.0,2.3]],['Sharkman',800,'saw',[0.3,0.46,0.55,1.2]],['Brinewitch',1100,'cast',[0.4,0.9,2.2,2.9]]];
const face=(p)=>{P.yaw=Math.atan2(-(p.x-P.pos.x),-(p.z-P.pos.z));P.pitch=Math.atan2(p.y-P.pos.y-55,Math.hypot(p.x-P.pos.x,p.z-P.pos.z));};
for(const [m,d,st,ts] of list){try{
 put(0,0);const E=spawn(m,0,d);if(!E){log.push(m+' did not spawn');continue;}let t=0,dmg=0;const rd=P.receiveDamage.bind(P);P.receiveDamage=(n,...a)=>{dmg+=n;return rd(n,...a);};const seen={};
 while(t<16){sim(0.05,()=>{face(E.pos);});t+=0.05;const n=E.stance?E.stance.n:'';if(n)seen[n]=1;if(st?n===st:(E.windup>0||E.windT>0))break;}
 log.push(m+' '+(st||'wind')+' after '+t.toFixed(1)+' s at '+Math.round(E.pos.distanceTo(P.pos))+' body '+E.puppet.creature+' r '+Math.round(E.radius)+' half '+Math.round(E.half)+' hp '+Math.round(E.maxHealth)+' dmg '+Math.round(E.attackDamage));
 let q=0;for(const x of ts){sim(x-q,()=>{face(E.pos);});q=x;await shot(m+' '+(st||'')+' '+x+' '+(E.stance?E.stance.n:''),side(E));}
 sim(4);for(const E2 of g.enemies)if(E2.stance)seen[E2.stance.n]=1;log.push('   damage taken '+Math.round(dmg)+' stances '+Object.keys(seen).join(' ')+' alive '+g.enemies.filter(E=>!E.dead).map(E=>E.def.model).join(','));P.receiveDamage=rd;clear();}catch(e){log.push(m+' ERR '+String(e&&e.stack||e).slice(0,400));clear();}}
return log;
}catch(e){return ['TOP '+String(e&&e.stack||e).slice(0,500),...(window.__LOG||[])];}
