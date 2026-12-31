const lg = (...a) => console.log('LOG', ...a), at = (x, y, z) => V(A.c[0] + x, z, A.c[1] + y); g.godMode = true; g.hud.helpT = 99; R.sw.dive = true;
const ang = (E) => Math.atan2(-(E.pos.x - P.pos.x), -(E.pos.z - P.pos.z)); let bobT = 0;
const near = () => { let b = null, d = 1e9; for (const E of g.enemies) { if (E.dead) continue; const q = E.pos.distanceTo(P.pos); if (q < d) { d = q; b = E; } } return [b, d]; };
const face = () => { P.health = P.maxHealth; const [E, d] = near(); if (E && d < 2600) { const a = ang(E), dy = E.pos.y - P.pos.y; P.yaw += Math.atan2(Math.sin(a - P.yaw), Math.cos(a - P.yaw)) * 0.2; P.pitch += (Math.max(-1, Math.min(1, Math.atan2(dy, Math.hypot(E.pos.x - P.pos.x, E.pos.z - P.pos.z)))) - P.pitch) * 0.2; } };
const count = () => { const by = {}; for (const E of g.enemies) if (!E.dead) { const k = E.def.model + (E.sw ? '~' + E.sw.m : ''); by[k] = (by[k] || 0) + 1; } return JSON.stringify(by); };
delete g.pickSpawn; g.toSpawn = 2270; g.spawned = 0; g.spawnTimer = 0; lg('phase', g.phase, g.toSpawn, g.spawned);
for (let k = 0; k < 9; k++) { await sim(2.4, face); const [E, d] = near(); lg(k, g.spawned, count(), 'near', d | 0, 'y', P.pos.y | 0); await shot(k * 2.4 + 's', null); }
