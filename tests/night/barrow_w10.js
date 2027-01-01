await awake(); await act(3); lk=null; await sim(1.0,hold); const E0=F.bossE(); E0.health=E0.maxHealth*0.02; await sim(0.3,hold); E0.takeHit(1e12,P.pos,V(0,0,1),false); lk=[0,2900,500]; me=[0,-300]; let t=0;
const log=[E0.dead,F.ph];
for(const q of [0.5,1.3,1.9,2.9,3.6,4.3,4.9,5.5,6.1,6.7,7.4,8.1,8.9,10,12,15]){ await sim(q-t,hold); t=q; await shot('end '+q+' ph '+F.ph+' '+(F.t||0).toFixed(1)); }
await v('king',560,700,170,-60,960,90); await v('near',300,1500,150,0,2700,420); await v('over',2600,-2600,1500,0,1200,0); await v('back',0,800,150,0,-3000,300);
return JSON.stringify([...log,F.act,F.ph,F.hp,F.caged,F.king.pos.toArray().map(Math.round)]);
