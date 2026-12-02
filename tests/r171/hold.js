(async()=>{const T=window.__THREE,g=__dmh,K=window.__charKit,R=g.renderer;
const guns=window.__guns||['Copperhead','Lawman','Sawbuck','Iron Mule','Intervention','Dynamite Dan'];
const views=window.__views||[[0.9,0.25],[1.57,0.1],[-1.57,0.1],[2.6,0.2]];
const W=260,H=260,cv=document.createElement('canvas');cv.width=W*views.length;cv.height=H*guns.length;const cx=cv.getContext('2d');cx.fillStyle='#bdb5a6';cx.fillRect(0,0,cv.width,cv.height);
const old=[R.getSize(new T.Vector2()),R.getPixelRatio()];R.setPixelRatio(1);R.setSize(W,H,false);
for(let gi=0;gi<guns.length;gi++){const sc=new T.Scene();sc.background=new T.Color(0xbdb5a6);const ch=K.buildCharacter(__meta.Meta.look());sc.add(ch);
 const def=__DATA.weapons.findIndex(w=>w.name===guns[gi]);const m=g.vm.constructor.displayModel(g,def,0);K.fitHeld(ch,m);K.animateCharacter(ch,1,0);K.poseHeld(ch,0,0);
 for(let vi=0;vi<views.length;vi++){const [a,e]=views[vi];const cam=new T.PerspectiveCamera(40,1,1,5000);const r=window.__r||300;cam.position.set(Math.sin(a)*Math.cos(e)*r,90+Math.sin(e)*r,Math.cos(a)*Math.cos(e)*r);cam.lookAt(0,(window.__ly||80),(window.__lz||20));
  R.setClearColor(0xbdb5a6,1);R.autoClear=true;R.render(sc,cam);const img=new Image();img.src=R.domElement.toDataURL();await img.decode();cx.drawImage(img,vi*W,gi*H,W,H);}
 cx.fillStyle='#000';cx.font='16px sans-serif';cx.fillText(guns[gi],6,gi*H+18);}
R.setPixelRatio(old[1]);R.setSize(old[0].x,old[0].y,false);
const d=document.createElement('img');d.src=cv.toDataURL();d.style.cssText='position:fixed;left:0;top:0;z-index:99999;';document.body.appendChild(d);window.__dmhHold=true;return 'ok';})()
