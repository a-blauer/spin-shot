window.__cw=window.__CW||760;window.__ch=window.__CH||500;const M=__meta.Meta;const g=__dmh,P=g.player,vm=g.vm;g.godMode=true;g.tip=()=>{};const h=document.getElementById('hud');if(h)h.style.visibility='hidden';const V=g.villageRT,[X,Z]=V.w(-3900,912);
for(const S of V.rng.slots){S.at.x-=90000;S.E&&(S.E.pos.x-=90000);}
const Q=window.__film,cw=window.__cw||300,ch=window.__ch||200,N=Math.max(...Q.map(q=>q.f.length));const o=document.createElement('canvas');o.width=cw*N;o.height=ch*Q.length;const x=o.getContext('2d');const src=g.renderer.domElement;let r=0;
const place=()=>{P.pos.set(X,P.pos.y,Z);P.vel.set(0,0,0);P.yaw=Math.PI/2;P.pitch=-0.05;};
for(const q of Q){if(q.look){Object.assign(M.d.look||(M.d.look={}),q.look);if(vm.dress)vm.dress();else if(vm.relook)vm.relook();}const gi=typeof q.gun==='number'?q.gun:g.data.weapons.findIndex(w=>w.name===q.gun);const S=P.weapons[P.active];S.def=gi;S.tier=0;S.cores=[];S.mods=[];S.sg=null;P.refillAll();P.recompute();vm.setWeapon(gi,0,false);P.reloading=false;for(let k=0;k<70;k++){place();__sim(1);}
P.slot.ammo=q.left||0;P.slot.reserve=999;P.startReload();const dur=P.reloadDur;let k0=0,i=0;
for(const f of q.f){const k=Math.round(f*dur*60);while(k0<k){place();__sim(1);k0++;}g.render();x.drawImage(src,src.width*.2,src.height*.22,src.width*.72,src.height*.78,i*cw,r*ch,cw,ch);x.fillStyle='#fff';x.font='11px sans-serif';x.fillText(f.toFixed(2),i*cw+4,r*ch+ch-5);i++;}
P.reloading=false;for(let k=0;k<20;k++){place();__sim(1);}x.fillStyle='#fc6';x.font='bold 14px sans-serif';x.fillText(g.data.weapons[gi].name+' '+dur.toFixed(2)+'s '+(vm.feel.reload||'mag'),5,r*ch+16);r++;}
return o.toDataURL('image/jpeg',.88);
