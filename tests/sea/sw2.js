g.toSpawn = 0; g.spawned = 999; g.hud.helpT = 99; for (const E of g.enemies) E.dead = E.remove = true; await sim(0.3); g.godMode = true;
const at = (x, y, z) => V(A.c[0] + x, z, A.c[1] + y), df = (m) => g.data.enemies.findIndex((E) => E.folk && E.model === m);
P.pos.copy(at(0, -9600, 200)); const hold = () => { P.pos.copy(at(0, -9600, 200)); P.vel.set(0, 0, 0); P.health = P.maxHealth; };
const S0 = R.sw, mv = S0.move; let VY = 0, SP = 520; S0.move = function (E, S, dt) { S.v.set(SP, VY, 0); E.pos.addScaledVector(S.v, dt); E.heldT = g.time + 0.3; E.grounded = false; E.collides = false; E.heldV = [S.v.x, S.v.z]; E.yaw = Math.PI / 2; };
for (const m of ['Finling', 'Sharkman', 'Eel', 'Puffer']) {
  const E = g.spawnEnemy(df(m), at(-1200, -7600, 120), false, -1, 1, 1, 0, false); E.emerge = 0; E.noLoot = true; E.affixes = 0; E.innate = 0; E.shieldHp = 0; E.shield = 0; E.puppet.mods = []; S0.start(E, at(-1200, -7600, 1500), V(500, 0, 0)); VY = 0; SP = 520;
  await sim(0.8, hold); const c = () => E.pos; const D = m === 'Sharkman' ? 1.35 : 1;
  await shot(m + ' side', [c().x, c().y + 20, c().z - 330 * D, c().x, c().y, c().z]); await sim(0.22, hold); await shot('side2', [c().x, c().y + 20, c().z - 330 * D, c().x, c().y, c().z]); await sim(0.2, hold); await shot('3/4', [c().x + 260 * D, c().y + 60, c().z - 230 * D, c().x, c().y, c().z]);
  VY = 360; await sim(0.5, hold); await shot('up', [c().x, c().y + 20, c().z - 350 * D, c().x, c().y, c().z]);
  VY = 0; SP = 1300; E.stance = { n: 'dart', t: 0 }; await sim(0.3, hold); await shot('dart', [c().x, c().y + 20, c().z - 330 * D, c().x, c().y, c().z]); await shot('dart 3/4', [c().x + 300 * D, c().y + 40, c().z - 150 * D, c().x, c().y, c().z]);
  E.dead = E.remove = true; await sim(0.1, hold);
}
