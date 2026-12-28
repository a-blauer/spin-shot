const D0=__DATA.weapons,out=[];g.godMode=true;for(const E of g.enemies)E.remove=true;const names=(window.__names||"Copperhead,Hornet's Nest,Back-Alley,Rustler,Chatterbox,Lawman AR,Lawman,Iron Mule,Thresher,Stampede,Thumper,Carpenter,House Edge,Saloon Six,Quarter Horse,Sawbuck,Intervention").split(',');
g.settings.shake=window.__sk??1;
for(const n of names){const i=D0.findIndex(w=>w.name===n);P.weapons.forEach(q=>{q.def=-1;q.mods=[];});P.weapons[0].def=i;P.active=0;P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);P.reloading=false;P.pitch=0;__sim(70,()=>({}));
 const y0=P.yaw;let prev=null,jr=0,jp=0,jf=0,jroll=0,n2=0,sp=0;const C=g.camera;const pts=[];
 for(let k=0;k<90;k++){__sim(1,()=>({fire:1,firePressed:k===0||!D0[i].auto?1:0}));P.weapons[0].ammo=Math.max(P.weapons[0].ammo,5);P.updateCamera(0.0001);const e=new __THREE.Euler().setFromQuaternion(C.quaternion,'YXZ');const c=[(e.x-P.pitch)*57.3,(e.y-P.yaw)*57.3,e.z*57.3,C.fov];
  if(prev&&k>15){jp+=Math.abs(c[0]-prev[0]);jr+=Math.abs(((c[1]-prev[1]+540)%360)-180);jroll+=Math.abs(c[2]-prev[2]);jf+=Math.abs(c[3]-prev[3]);n2++;}prev=c;}
 out.push([n,D0[i].rate,+(60*jp/n2).toFixed(1),+(60*jr/n2).toFixed(1),+(60*jroll/n2).toFixed(1),+(60*jf/n2).toFixed(1)]);__sim(60,()=>({}));}
return out;
