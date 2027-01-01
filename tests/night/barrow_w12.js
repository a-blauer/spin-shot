me=[0,-300]; lk=[0,2900,600]; await sim(0.5,hold); D.bossT=0.01; let t=0; const TT=[1.4,2.1,2.6,3.0,3.2,3.5,3.8,4.0,4.2,4.35,4.8,5.2,5.6,6.1,6.5];
for(const q of TT){ await sim(q-t,hold); t=q; await shot('t '+q+' ft '+(F.t||0).toFixed(2)); }
return 1;
