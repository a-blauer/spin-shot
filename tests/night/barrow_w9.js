globalThis.__open=1; await awake(); await act(2); lk=null;
await go('m_cage',[],[1.1,1.9,2.4,2.9,3.4,3.9,4.4,5.0],[0,-900],()=>[-1500,-2450,900,500,0,200]);
await sim(3.0,hold); const E0=F.bossE(); E0.health=0.5; E0.takeDamage?E0.takeDamage(99999,E0.pos,false):0; lk=[0,2900,500]; me=[0,-300]; let t=0;
for(const q of [0.5,1.7,2.9,3.6,4.4,5.0,5.6,6.3,7.0,7.8,8.6,9.6,11,13]){ await sim(q-t,hold); t=q; await shot('end '+q+' ph '+F.ph+' '+(F.t||0).toFixed(1)); }
await v('king',300,300,170,60,940,60); await v('over',2600,-2600,1500,0,1200,0);
return JSON.stringify([F.act,F.ph,F.hp,F.caged]);
