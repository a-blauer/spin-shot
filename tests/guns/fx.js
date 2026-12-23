const g=__dmh,P=g.player,vm=g.vm;g.godMode=true;g.tip=()=>{};window.__sigAll=true;const V=g.villageRT;
const Q=window.__film,cw=560,ch=315,C=4;const o=document.createElement('canvas');o.width=cw*C;o.height=ch*Q.length;const x=o.getContext('2d');const src=g.renderer.domElement;
Q.forEach((q,r)=>{const [X,Z]=V.w(q.x||-3900,912);const place=()=>{P.pos.set(X,P.pos.y,Z);P.vel.set(0,0,0);P.yaw=Math.PI/2+(q.yaw||0);P.pitch=q.pitch==null?-0.03:q.pitch;};const gi=g.data.weapons.findIndex(w=>w.name===q.gun);const S=P.weapons[P.active];S.def=gi;S.tier=0;S.cores=[];S.mods=[];S.sg=null;S.bstLeft=0;P.refillAll();P.recompute();vm.setWeapon(gi,0,false);P.reloading=false;for(let k=0;k<70;k++){place();__sim(1);}
let f=0;q.t.forEach((T,c)=>{while(f<T){place();const fire=f<q.fire;__sim(1,fire?{fire:true,firePressed:f===0||q.semi&&f%q.semi===0?1:0}:{});f++;}g.render();x.drawImage(src,0,0,src.width,src.height,c*cw,r*ch,cw,ch);x.fillStyle='#fff';x.font='bold 15px sans-serif';x.fillText('frame '+T,c*cw+6,(r+1)*ch-7);});
x.fillStyle='#fd4';x.font='bold 19px sans-serif';x.fillText(q.gun,6,r*ch+22);});
return o.toDataURL('image/jpeg',.88);
