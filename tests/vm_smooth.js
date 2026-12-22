// how smooth: per frame at 120/s, the biggest change of speed (view units per frame squared) of gun, hand; and the hand's pops
const g=__dmh,P=g.player,vm=g.vm,T=__THREE;window.__dmhHold=true;g.godMode=true;g.hud.helpT=-5;for(const E of g.enemies){E.dead=true;}
P.pos.set(-1500,114,0);const res=[];const W=[0,1,2,3,5,8,11,14,17,20,24,30,33,40];
const wp=(o)=>{const v=new T.Vector3();o.getWorldPosition(v);const c=new T.Vector3();vm.camera.getWorldPosition(c);return v.sub(c)};
const meas=(n,f)=>{let a=null,b=null,A=0,s2=0,q0=null,pop=0,ga=null,gb=null,GA=0;for(let k=0;k<n;k++){f(k);const s=vm.supCarry&&vm.supCarry.visible?vm.supCarry:vm.support;if(!s)continue;const p=wp(vm.support),gp=wp(vm.gun);vm.root.updateMatrixWorld(true);
 const h=vm.supCarry&&vm.supCarry.visible?vm.supCarry:vm.supHand;const q=h?h.getWorldQuaternion(new T.Quaternion()):null;if(q&&q0)pop=Math.max(pop,q.angleTo(q0));q0=q;
 if(a&&b){const ac=p.clone().sub(a).sub(a.clone().sub(b)).length();A=Math.max(A,ac);s2+=ac;const g2=gp.clone().sub(ga).sub(ga.clone().sub(gb)).length();GA=Math.max(GA,g2);}b=a;a=p;gb=ga;ga=gp;}return [A,s2/n,GA,pop*57.3].map(x=>+x.toFixed(2))};
const step=(dt)=>{g.dtOverride=dt;__sim(1)};
for(const i of W){P.giveWeapon(i);P.reloading=false;__sim(60);P.slot.ammo=0;P.slot.reserve=999;P.startReload();const n=Math.round(P.reloadDur*60)+20;res.push([g.data.weapons[i].name,vm.feel.reload||'mag',...meas(n,()=>__sim(1))]);P.reloading=false;__sim(30);}
console.error('SMOOTH\n'+res.map(r=>r.join(' ')).join('\n')+'\nMEAN '+[2,3,4,5].map(k=>(res.reduce((s,r)=>s+r[k],0)/res.length).toFixed(2)).join(' '));
const c=document.createElement('canvas');c.width=c.height=8;return c.toDataURL();
