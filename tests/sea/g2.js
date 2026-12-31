await sim(4);
const look = (d, h, a, th = 220) => { const p = E.pos, y = Math.atan2(P.pos.x - p.x, P.pos.z - p.z) + a; return [p.x + Math.sin(y) * d, h, p.z + Math.cos(y) * d, p.x, th, p.z]; };
W(0, 6900); E.pos.x = c0[0]; E.pos.z = c0[1] + 7900; E.phaseT = 0; E.bossAttack = -1; E.bossTimer = 9; await sim(1.2, () => { seeE(); E.bossTimer = 9; });
await shot('eyes', null); await shot('front', look(620, 260, 0.15)); await shot('three quarter', look(560, 230, -0.7)); await shot('head', look(300, 330, 0.3, 330)); lg('scale', E.puppet.baseScale, 'tint', JSON.stringify(E.puppet.tint || ''));
force('CapShoot', 2); E.phase = 2; await sim(0.7, seeE); await shot('two pistols, his eyes', null); await shot('two pistols', look(620, 240, 0.5));
force('CapAnchor', 2); await sim(0.75, seeE); await shot('whirl', null); await shot('whirl', look(900, 420, 0.6)); 
