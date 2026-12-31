F.px=1500;F.py=1200; E0.health=E0.maxHealth*0.62; F.act=2; F.dress(2); F.hour=F.hourW=1; me=[600,-300]; await sim(0.4,hold); E0.health=E0.maxHealth*0.3; let t=0; const front=(d=1000,a=0.45,h=360,at=300)=>()=>{const b=F.pa+a;return [F.px+Math.sin(b)*d,F.py+Math.cos(b)*d,h,F.px,F.py,at];}; const seq=async(ts,cs)=>{ for(let i=0;i<ts.length;i++){ await sim(ts[i]-t,hold); t=ts[i]; await v(ts[i]+' '+F.mv.map(m=>m.k).join()+' '+F.kg,...cs(i)()); } };
await seq([9.6,10.2,10.7,11.2,11.7,12.2,12.7,13.2,13.8,14.4,15.2,16.0],(i)=>front(1050,i%2?0.45:-0.5));
return [F.act,F.kg,F.busy(),F.kOut];
