const Q0=window.__film;window.HN=Q0.HN;window.HL=Q0.HL;window.HSK=Q0.HSK;window.HS=Q0.HS;const T=__THREE,K=__charKit,g=__dmh,D=__DATA;window.__dmhHold=true;const NAMES=window.HN||['Copperhead','Rustler','Lawman','Homesteader'];const LOOK=window.HL||{};
const VW=[[0,1.05,0],[-Math.PI*.3,1,.0],[-Math.PI/2,1,0],[Math.PI*.2,1,0]];const S=window.HS||300;
const R=g.renderer,cv=document.createElement('canvas');cv.width=S*VW.length;cv.height=S*NAMES.length;const x=cv.getContext('2d');
const rt=new T.WebGLRenderTarget(S*2,S*2,{samples:4});const buf=new Uint8Array(S*S*16);const tmp=document.createElement('canvas');tmp.width=tmp.height=S*2;const tx=tmp.getContext('2d');
const inf=[];
for(let r=0;r<NAMES.length;r++){const def=D.weapons.findIndex(w=>w.name===NAMES[r]);const sc=new T.Scene();sc.background=new T.Color(0x7fa6b8);const ch=K.buildCharacter(Object.assign({},window.DL||{},Array.isArray(LOOK)?LOOK[r]:LOOK));const cc=(K.compactCharacter||(q=>q))(ch);sc.add(cc);
 K.fitHeld(cc,g.vm.constructor.displayModel(g,def,0,null,false,false,(window.HSK||[])[r]||''));K.animateCharacter(cc,.3,0,{});K.poseHeld(cc,window.HK||0,window.HP||0);cc.updateMatrixWorld(true);
 for(let c=0;c<VW.length;c++){const cam=new T.PerspectiveCamera(22,1,10,4000);const a=VW[c][0],d=460;cam.position.set(Math.sin(a)*d,105+(c==1?50:10),Math.cos(a)*d);cam.lookAt(Math.sin(a+1.57)*0,82,c?14:0);cam.updateMatrixWorld();
  R.setRenderTarget(rt);R.setClearColor(0x7fa6b8,1);R.clear();R.render(sc,cam);R.readRenderTargetPixels(rt,0,0,S*2,S*2,buf);R.setRenderTarget(null);const im=tx.createImageData(S*2,S*2);for(let y=0;y<S*2;y++)im.data.set(buf.subarray((S*2-1-y)*S*8,(S*2-y)*S*8),y*S*8);tx.putImageData(im,0,0);x.drawImage(tmp,c*S,r*S,S,S);}
 x.fillStyle='#fff';x.font='14px sans-serif';x.fillText(NAMES[r],6,r*S+16);}
return cv.toDataURL('image/jpeg',.9);
