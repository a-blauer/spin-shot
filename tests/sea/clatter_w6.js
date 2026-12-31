const cam=(dx,dy,h,at=220)=>()=>[F.px+dx,F.py+dy,h,F.px,F.py,at]; me=[0,-900]; F.px=0;F.py=300;F.pa=Math.PI; const n0=F.next;
E0.health=E0.maxHealth*0.62; let t=0; const seq=async(ts,cs)=>{ for(let i=0;i<ts.length;i++){ await sim(ts[i]-t,hold); t=ts[i]; const q=cs(i); await v(ts[i]+' '+F.mv.map(m=>m.k).join()+' '+F.kg,...q()); } };
await seq([0.4,0.75,1.0,1.7,2.0,2.4,3.0,3.8,4.3,4.9,5.5,6.0,6.6,7.2,8.0,8.6],(i)=>i<5?cam(250,-1500,230):i<7?cam(900,-1300,300):()=>[F.px+1150,F.py-900,240,F.px-100,F.py+60,300]);
E0.health=E0.maxHealth*0.3; t=0; me=[600,-300];
await seq([0.4,0.75,1.1,1.8,2.3,3.0,3.6,4.2,4.7,5.3,5.9,6.4,6.8,7.2,7.6,8.0,8.6,9.2],(i)=>i<4?cam(250,-1500,230):i<6?cam(900,-1300,300):()=>[F.px-1050,F.py-1000,250,F.px+60,F.py+60,260]);
return [F.act,F.kg,F.busy(),F.home===F.crown,F.crown.at];
