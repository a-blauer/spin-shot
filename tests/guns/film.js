const g=__dmh,P=g.player,vm=g.vm;g.godMode=true;g.tip=()=>{};const h=document.getElementById('hud');if(h)h.style.visibility='hidden';const V=g.villageRT,[X,Z]=V.w(-3900,912);
for(const S of V.rng.slots){S.at.x-=90000;S.E&&(S.E.pos.x-=90000);}
const Q=window.__film,cw=430,ch=285,C=6;const o=document.createElement('canvas');o.width=cw*C;o.height=ch*Q.reduce((a,q)=>a+Math.ceil(q.f.length/C),0);const x=o.getContext('2d');const src=g.renderer.domElement;let r=0;
const place=()=>{P.pos.set(X,P.pos.y,Z);P.vel.set(0,0,0);P.yaw=Math.PI/2;P.pitch=-0.05;};
for(const q of Q){const gi=g.data.weapons.findIndex(w=>w.name===q.gun);const S=P.weapons[P.active];S.def=gi;S.tier=0;S.cores=[];S.mods=[];S.sg=null;P.refillAll();P.recompute();vm.setWeapon(gi,0,false);P.reloading=false;for(let k=0;k<70;k++){place();__sim(1);}
let dur=0,k0=0;const idle=q.idle;if(!idle){P.slot.ammo=q.left||0;P.slot.reserve=999;P.startReload();dur=P.reloadDur;}
q.f.forEach((f,i)=>{if(idle){for(let k=0;k<f;k++){place();__sim(1,{aim:!!q.aim,fire:q.fire&&k<2,firePressed:q.fire&&k===0?1:0});}}else{const k=Math.round(f*dur*60);while(k0<k){place();__sim(1);k0++;}}g.render();const c=i%C,rr=r+Math.floor(i/C);x.drawImage(src,src.width*.16,src.height*.16,src.width*.8,src.height*.84,c*cw,rr*ch,cw,ch);x.fillStyle='#fff';x.font='bold 14px sans-serif';x.fillText(f.toFixed(2),c*cw+6,(rr+1)*ch-7);});
P.reloading=false;for(let k=0;k<20;k++){place();__sim(1);}x.fillStyle='#fd4';x.font='bold 19px sans-serif';x.fillText(q.gun+' '+dur.toFixed(2)+'s '+(vm.feel.reload||'mag'),6,r*ch+22);r+=Math.ceil(q.f.length/C);}
return o.toDataURL('image/jpeg',.88);
