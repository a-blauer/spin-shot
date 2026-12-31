act(2); await sim(0.5,hold); const side=(d=1700,a=1.15,h=420,at=260)=>()=>{const b=F.pa+a;return [F.px+Math.sin(b)*d,F.py+Math.cos(b)*d,h,F.px+Math.sin(F.pa)*420,F.py+Math.cos(F.pa)*420,at];};
await go('m_slam',[2],[0.45,0.7,1.0,1.12,1.6,1.9,2.12,2.75],[0,900],[0,-60],side());
await go('m_limbo',[1],[0.5,0.95,1.2,1.35,1.6,2.0,2.4,3.1],[0,900],[0,-60],side(1900,0.25,700,220));
await go('m_burn',[3.3],[0.7,1.2,1.9,2.4,3.0,3.6,4.2,4.6],[0,1200],[600,-260],side(2300,0.9,900,150));
await go('m_pogo',[3,1],[0.2,0.4,0.6,0.87,1.2,1.5,2.0,3.35],[0,1100],[0,-60],side(1900,1.2,330,300));
return [E0.health/E0.maxHealth, F.act, F.tower.at];
