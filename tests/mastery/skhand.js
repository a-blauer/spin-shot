const g=__dmh,P=g.player,vm=g.vm;g.godMode=true;g.tip=()=>{};const V=g.villageRT,[X,Z]=V.w(-3900,912);
const Q=window.__film,cw=620,ch=349,C=3;const o=document.createElement('canvas');o.width=cw*C;o.height=ch*Math.ceil(Q.length/C);const x=o.getContext('2d');const src=g.renderer.domElement;
Q.forEach((q,r)=>{const place=()=>{P.pos.set(X,P.pos.y,Z);P.vel.set(0,0,0);P.yaw=Math.PI/2;P.pitch=-0.03;};const gi=g.data.weapons.findIndex(w=>w.name===q.gun);__meta.Meta.setGunSkin(q.gun,q.skin);const S=P.weapons[P.active];S.def=gi;S.tier=0;S.cores=[];S.mods=[];S.sg=null;P.refillAll();P.recompute();vm.weaponDef=-1;vm.setWeapon(gi,0,false);P.reloading=false;for(let k=0;k<(q.k||70);k++){place();__sim(1);}
if(q.rl){S.ammo=0;P.startReload();for(let k=0;k<q.rl;k++){place();__sim(1);}}
g.render();const c=r%C,y=Math.floor(r/C);x.drawImage(src,0,0,src.width,src.height,c*cw,y*ch,cw,ch);x.fillStyle='#fff';x.font='bold 18px sans-serif';x.fillText(q.gun+': '+(q.skin||'plain'),c*cw+8,y*ch+24);});
return o.toDataURL('image/jpeg',.9);
