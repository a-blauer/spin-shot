const side=(d=1500,a=0.7,h=330,at=260)=>()=>{const b=F.pa+a;return [F.px+Math.sin(b)*d,F.py+Math.cos(b)*d,h,F.px,F.py,at];};
F.px=0;F.py=700; me=[0,-300]; await v('crown0',1900,1500,200,2250,2120,160);
act(3); await sim(0.6,hold); await shot('ride eyes'); await v('ride',...side(1000,0.5,300,400)()); await v('ride3',...side(800,2.4,700,430)()); 
E0.health=1; E0.takeHit(1e9,E0.pos.clone(),V(0,1,0),false); let t=0; const seq=async(ts,cs)=>{ for(let i=0;i<ts.length;i++){ await sim(ts[i]-t,hold); t=ts[i]; await v(ts[i]+' '+F.t.toFixed(1)+' '+F.kg,...cs(i)); } };
await seq([0.4,0.8,1.3,2.2,3.0,3.8,4.4,5.0,5.6,6.4,7.2,7.8,8.3,8.8,9.4,10.0,10.6,11.2,11.9,12.5],(i)=>i<3?[F.px-600,F.py-1100,300,F.px,F.py+300,240]:[i%2?300:-500,i%2?600:300,260,(F.px+F.dd.c1[0])/2+0,(F.py+F.dd.c1[1])/2,170]);
return [F.kg,F.ph,F.t,F.dd.c1,F.dd.k1,F.dd.s];
