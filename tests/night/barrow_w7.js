await awake(); await act(3); lk=null; await sim(1.5,hold);
await v('cage back',0,1700,160,0,-1200,500); await v('cage out',-2900,-3300,900,0,600,500);
await go('m_reach',[2,0],[0.6,1.05,1.4],[300,0],null);
await go('m_breath',[1],[0.7,1.2,1.45,1.9],[500,-400],null);
await go('m_beat',[6],[0.9,1.6,2.0],[-400,600],null);
await go('m_stab',[3],[0.6,1.05,1.3],[500,-500],null);
await go('m_hug',[],[0.6,1.6,2.06,2.6],[0,-700],null);
await v('crown',500,2300,1400,0,3000,1750);
return JSON.stringify([F.act,F.hp,F.caged]);
