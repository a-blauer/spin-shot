// moves of the axolotl, N pictures each. window.__MV = [[name, params, seconds, n, act, [player x, y], [cam dx, dy, z, look dx, dy, z] , t0]]
const F=D.raid,l=F.lv,c=A.c; const L=JSON.parse(MOVES);
while(F.t<7.2&&F.ph===0)sim(0.2,()=>{P.pos.set(c[0],91,c[1]-3000);}); F.next=()=>{}; F.choose=()=>{F.goal=null;}; F.run=()=>{}; P.god=true;
const out=[]; for(const [k,p,T,n,act,pl,cam,t0=0.05,vel=null] of L){ F.mv=[];F.then=null;for(const m of F.marks)m.free();F.marks=[];F.act=act;if(act>2&&!F.has2){F.unroof(true);F.has2=true;F.big.free=true;F.falls.shape(false);F.big.p.copy(F.w(p[0]||0,(p[1]||0)-600,300));}F.px=p[0]||0;F.py=p[1]||0;F.pa=p[2]||0;F.pz=0;F.vg=0;l.fast=true;const hold=()=>{P.pos.set(c[0]+pl[0]+(vel?vel[0]*tt:0),91,c[1]+pl[1]+(vel?vel[1]*tt:0));P.vel.set(vel?vel[0]:0,0,vel?vel[1]:0);};let tt=0;sim(0.5,()=>hold());F.cast(k,p);const M=F.mv.find((q)=>q.k===k);
 for(let i=0;i<n;i++){const t=t0+(T-t0)*i/(n-1);let g=0;while(M.t<t&&!M.done&&g++<2000)sim(1/60,()=>{tt+=1/60;hold();});const ox=cam[6]?0:F.px,oy=cam[6]?0:F.py;await shot(k.slice(2)+' '+M.t.toFixed(2),[c[0]+ox+cam[0],cam[2],c[1]+oy+cam[1],c[0]+ox+cam[3],cam[5],c[1]+oy+cam[4]]);}
 let g=0;while(!M.done&&g++<900)sim(1/60,()=>{tt+=1/60;hold();});out.push([k,+M.t.toFixed(2),F.here()]);}
return out;
