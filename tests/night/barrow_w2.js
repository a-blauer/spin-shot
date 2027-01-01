await awake();
await go('m_swat',[3,0],[0.5,0.85,1.05,1.9],[0,-200],null);
await go('m_poke',[5,0],[0.6,0.98,1.3,1.52],[-500,300],null);
await go('m_scratch',[1,1],[0.7,1.05,1.32,1.6],[300,300],null);
await go('m_brush',[0],[0.5,1.5,2.0,2.5],[0,-300],null);
await go('m_bite',[1],[0.5,0.9,1.02,1.3],[200,1000],null);
return JSON.stringify([F.act,F.hp]);
