const g=__dmh,P=g.player,vm=g.vm;g.godMode=true;g.tip=()=>{};const h=document.getElementById('hud');const V=g.villageRT,[X,Z]=V.w(-3900,912);
const Q=window.__film,cw=430,ch=242,C=5;const o=document.createElement('canvas');o.width=cw*C;o.height=ch*Q.length;const x=o.getContext('2d');const src=g.renderer.domElement;
const place=()=>{P.pos.set(X,P.pos.y,Z);P.vel.set(0,0,0);P.yaw=Math.PI/2;P.pitch=-0.03;};
Q.forEach((q,r)=>{const gi=g.data.weapons.findIndex(w=>w.name===q.gun);const S=P.weapons[P.active];S.def=gi;S.tier=0;S.cores=[];S.mods=[];S.sg=null;P.refillAll();P.recompute();vm.setWeapon(gi,0,false);P.reloading=false;for(let k=0;k<70;k++){place();__sim(1);}
const shot=(c,t)=>{g.render();x.drawImage(src,0,0,src.width,src.height,c*cw,r*ch,cw,ch);x.fillStyle='#fff';x.font='bold 14px sans-serif';x.fillText(t,c*cw+6,(r+1)*ch-7);};
shot(0,'hip');place();__sim(1,{fire:true,firePressed:1});shot(1,'shot');for(let k=0;k<4;k++){place();__sim(1);}shot(2,'+4');P.reloading=false;P.slot.ammo=9;for(let k=0;k<40;k++){place();__sim(1,{aim:true});}shot(3,'aim');place();P.fireCd=0;P.fireConsumed=false;__sim(1,{aim:true,fire:true,firePressed:1});__sim(1,{aim:true});shot(4,'aim shot');P.reloading=false;
x.fillStyle='#fd4';x.font='bold 19px sans-serif';x.fillText(q.gun,6,r*ch+22);});
return o.toDataURL('image/jpeg',.88);
