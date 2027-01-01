me=[0,-300]; lk=[0,2900,600]; await sim(0.5,hold); D.bossT=0.01; let t=0; const TT=[0.6,1.6,2.3,2.9,3.3,3.8,4.25,4.7,5.1,6.3,7.2,8.6];
for(const q of TT){ await sim(q-t,hold); t=q; await shot('t '+q+' ft '+(F.t||0).toFixed(2)); }
return JSON.stringify([F.ph,F.t,F.act,F.M.H.p.toArray().map(Math.round),F.cult.P.map(p=>p.st)]);
