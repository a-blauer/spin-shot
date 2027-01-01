await awake();
await go('m_brush',[0],[0.7,1.6,1.95,2.3],[0,-300],null);
await act(2); await go('m_idea',[],[0.9,2.4,3.1,3.9,4.2,4.8],[0,-600],null);
await go('m_wolf',[2],[0.5,0.95,1.2,1.45],[300,-200],null);
await go('m_bird',[2],[0.9,1.35,1.7,2.0],[0,0],null);
await go('m_spider',[900,900,-2.4,2],[0.6,1.3,1.8,2.3,2.9],[-200,-300],null);
return JSON.stringify([F.act,F.hp]);
