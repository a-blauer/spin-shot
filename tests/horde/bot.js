window.__bot = (room, horde, secs, power) => {
  const g = __dmh, D = g.descent, P = g.player; __setHorde(horde);
  for (const O of g.enemies) { O.dead = true; O.remove = true; if (O.puppet) O.puppet.visible = false; }
  D.enter(room); __sim(30);
  g.godMode = false; P.damageMult = () => power; let dmgAcc = 0; P.receiveDamage = (amount) => { if (amount > 0) dmgAcc += amount; };
  if (P.slot && P.slot.def >= 0) { P.slot.ammo = 999; P.slot.reserve = 99999; }
  const k0 = g.killed; let aliveSum = 0, aliveMax = 0, frames = secs * 60;
  for (let i = 0; i < frames; i++) {
    let best = null, bd = 1e18;
    for (const E of g.enemies) { if (E.dead || E.burrowed) continue; const d = E.pos.distanceToSquared(P.pos); if (d < bd) { bd = d; best = E; } }
    if (best) { const eye = P.eye(), t = best.pos.clone(); t.y = best.headY ? best.headY() - 10 : best.pos.y; const d = t.sub(eye); P.yaw = Math.atan2(-d.x, -d.z); P.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); }
    if (P.slot && P.slot.def >= 0) { P.slot.reserve = 99999; }
    __sim(1, { fire: true, firePressed: i % 2 });
    const a = g.aliveCount(); aliveSum += a; aliveMax = Math.max(aliveMax, a);
  }
  return JSON.stringify({ room, depth: D.depth, horde, power, dmgPerMin: Math.round(dmgAcc / secs * 60), killsPerMin: Math.round((g.killed - k0) / secs * 60), aliveAvg: Math.round(aliveSum / frames), aliveMax });
};
'ok'
