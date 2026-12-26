import json, sys
PRE = r"""~window.ER=[];const oe=console.error;console.error=(...a)=>{ER.push(String(a[0]&&a[0].stack||a[0]).slice(0,200));};
const M=__meta.Meta;M.setUnlockAll(true);M.setCls('mage');M.clsLevel=()=>10;const V=__THREE.Vector3;
window.AIM=(B)=>{const P=g.player,e=P.eye(),t0=B.spotTo?B.spotTo(e):B.pos,q=t0.clone().lerp(B.pos,window.LP??0.35),dx=q.x-e.x,dy=q.y-e.y,dz=q.z-e.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);};
window.TB=(n,what)=>{D.setLevel(n);D.enter(1);const P=g.player;P.setClass('mage');g.godMode=true;S(30);let R=D.rule;const beh=!!D.raid||D.isRaid&&D.isRaid();
 if(!beh){R.spawnAt=()=>null;R.startPiece=()=>{};if(D.beats)D.beats.tick=()=>{};for(const E of g.enemies)E.remove=true;g.pickSpawn=()=>null;g.toSpawn=0;const c=D.A().c,ba=D.A().bossAt;const w=R.bot?(()=>{const k=R.k;R.k=9;let q=null;try{R.k=2;q=R.bot();}catch(e){}R.k=k;return q;})():null;const at=ba?new V(c[0]+ba[0],0,c[1]+ba[1]-1500):w;if(at){at.y=(D.A().terrain?D.A().terrain.H(at.x,at.z):0)+100;P.pos.copy(at);}S(4);try{D.spawnBoss();}catch(e){return [n,'spawn',String(e).slice(0,120)];}}
 for(let i=0;i<20;i++){S(60);if(g.boss&&!g.boss.emerging&&i>=(beh?9:6))break;}
 const B=g.boss;if(!B)return [n,'no boss'];const nm=(B.boss&&B.boss.name)||B.displayName();const out=[n,nm,Math.round(B.maxHealth)];
 // where to stand: 1500 from what of him is nearest
 const stand=()=>{const s=B.spotTo?B.spotTo(P.pos):B.pos,d=new V(P.pos.x-s.x,0,P.pos.z-s.z);if(d.length()<10)d.set(0,0,-1);d.setLength(1300);const p=new V(s.x+d.x,0,s.z+d.z);const T=D.A().terrain;p.y=(T?T.H(p.x,p.z):g.groundZ(p.x,p.z))+92;return p;};
 const hold=(T,f)=>{let hits=0;const p=stand();for(let i=0;i<T*60;i++){if(i%30===0)p.copy(stand());P.pos.x=p.x;P.pos.z=p.z;if(!P.spells.lift)P.pos.y=p.y;P.vel.set(0,0,0);if(B.dead||g.boss!==B)return -1;AIM(B);if(f)f(i);__sim(1,{});}return 0;};
 B.health=B.maxHealth;
 if(what.includes('d')){const x=B.maxHealth*0.004;const h0=B.health;B.applyBleed(x,true);hold(3.6);out.push('poison '+Math.round((h0-B.health)/x*100)+'%');}
 const sp=P.spellPower();P.spells.slots.forEach((k,i)=>{if(!what.includes(String(i+1)))return;for(const q in P.spells.cd||{})P.spells.cd[q]=0;B.health=B.maxHealth;const h0=B.health;hold(0.3);const ok=P.spells.cast(i);hold(i===3?7:i===2?6.5:3);out.push(k+(ok?'':'(no)')+' '+((h0-B.health)/sp).toFixed(1)+'sp');S(30);});
 return out.concat([B.raidImmune?'imm':'',B.armorK??'','fi',B.finalInv,'D',Math.round(P.pos.distanceTo(B.pos)),'near',B.near?Math.round(B.near(P.pos.clone())):null,'y',Math.round(B.pos.y)]);};"""
S = [PRE] + ["~return TB(%s,'%s')" % (n, sys.argv[3]) for n in sys.argv[2].split(',')] + ["~return ER.slice(0,6)"]
json.dump(S, open(sys.argv[1], 'w'))
