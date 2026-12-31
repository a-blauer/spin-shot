act(2); await sim(0.5,hold);
await go('m_slam',[2],[0.6,1.0,1.12,1.7,2.15,2.9],[0,900],[0,-60],null);
await go('m_limbo',[1],[0.6,1.05,1.32,1.6,2.3,2.6],[0,900],[0,-60],null);
await go('m_burn',[3.3],[0.7,1.2,1.9,2.8,3.6,4.4],[0,1200],[0,-60],null);
await go('m_pogo',[3,1],[0.2,0.5,0.87,1.35,1.7,3.3],[0,1100],[0,-60],null);
return [E0.health/E0.maxHealth, F.act, F.tower.at];
