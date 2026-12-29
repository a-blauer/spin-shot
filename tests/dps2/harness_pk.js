// DPS harness (NOTES 255). __dpsInit() once per page; __dpsRun(gun index, [mod ids], 'single'|'pack', frames) -> result.
// Every mod is at rank 10 and every gun's special is on. Nothing from the class, jewels, talents or character mods.
window.__dpsInit = () => {
  const g = __dmh, P = g.player, M = __Meta;
  window.requestAnimationFrame = () => 0;   // stop drawing: only the simulation is needed, and drawing eats the CPU
  __metaOff();
  M.modsOn = () => window.__M || []; M.keyOn = () => window.__K || null; M.modLevel = () => window.__LV || 10; M.hybridOf = () => (window.__HY && window.__HY.a ? window.__HY : null); M.gunMaxed = () => window.__SIG !== false;
  M.gunLevel = () => window.__GL || 30;   // (NOTES 274) a gun's level gives its damage: hy.gl sets it (30 if not given)
  M.jewelMods = () => []; M.jewelPerks = () => new Set(); M.bodyModsOn = () => []; M.spellModsOn = () => []; M.trainedMods = () => [];
  globalThis.__sigAll = true; globalThis.__nosig = false;
  g.godMode = true; g.tip = () => {}; g.hud.helpT = 0; g.phase = 'Intermission'; g.phaseTimer = 1e9;
  __sim(10); for (const O of g.enemies) { O.dead = true; O.remove = true; } __sim(2);
  // a heading with a clear line to every target spot (the start of the level has walls and props in the way)
  const V = P.pos.constructor, eye = P.eye(), base = P.pos.clone(); let best = null;
  for (let i = 0; i < 48 && best === null; i++) {
    const yaw = (i / 48) * Math.PI * 2, fw = new V(-Math.sin(yaw), 0, -Math.cos(yaw)), rt = new V(Math.cos(yaw), 0, -Math.sin(yaw));
    const pts = [[400, 0], [250, 0], [1500, 0]].concat([-150, 0, 150].flatMap((a) => [-150, 0, 150].map((b) => [600 + a, b])));
    if (pts.every(([d, s2]) => [40, 100].every((h) => g.phys.lineOfSight(eye, base.clone().addScaledVector(fw, d).addScaledVector(rt, s2).setY(base.y - 20 + h))))) best = yaw;
  }
  window.__yaw = best === null ? P.yaw : best; window.__base = base;
  return 'ok yaw=' + (best === null ? 'NONE' : best.toFixed(2));
};
window.__dpsRun = (gi, mods, scen, frames, hy) => {
  const g = __dmh, P = g.player, W = (g.data || window.__DATA).weapons, V = P.pos.constructor, w = W[gi], nm = w.name;
  globalThis.__perk = hy && hy.pk >= 0 ? { [w.legendOf || w.name]: hy.pk } : {}; window.__M = mods; window.__HY = hy && hy.a ? hy : null; window.__K = hy && hy.key ? hy.key : null; window.__LV = (hy && hy.lv) || 10; window.__SIG = hy && hy.sig === false ? false : true; globalThis.__sigAll = window.__SIG;   // (NOTES 267) rank and special for a stage of the game   // (NOTES 266) hy {key} tries a keystone
  window.__GL = (hy && hy.gl) || 30;
  for (const O of g.enemies) { O.dead = true; O.remove = true; } __sim(2);
  for (const p of g.projectiles.list) p.done = true;
  P.fzones = []; P.health = P.maxHealth; P.sporesRun = 0; P.kShield = 0; P.overshield = 0;
  P.pos.copy(window.__base); if (P.vel) P.vel.set(0, 0, 0); P.yaw = window.__yaw; P.pitch = 0;
  P.weapons.forEach((S) => { S.def = -1; S.cores = []; S.mods = []; S.sg = null; }); P.active = 0; P.giveWeapon(gi); P.recompute(); __sim(45);
  P.slot.ammo = P.magSize ? P.magSize(P.slot) : P.slot.ammo;
  const Y = window.__yaw, fw = new V(-Math.sin(Y), 0, -Math.cos(Y)), rt = new V(Math.cos(Y), 0, -Math.sin(Y)); P.yaw = Y;
  const solo = scen === 'single' || scen === 'far' || scen === 'move', HP = scen === 'pack3' ? 5000 : 600, spots = scen === 'single' ? [[400, 0]] : scen === 'far' ? [[1500, 0]] : scen === 'move' ? [[800, 0]] : [[-120, -120], [-120, 0], [-120, 120], [0, -120], [0, 0], [0, 120], [120, -120], [120, 0], [120, 120]].map(([a, b]) => [600 + a, b]);
  const base = window.__base.clone(); { const h = g.phys.raycast(base.clone(), new V(0, -1, 0), 4000); if (h) { base.y = h.point.y + 90; P.pos.y = base.y; } } const mk = (d, s) => { const at = base.clone().addScaledVector(fw, d).addScaledVector(rt, s); { const h = g.phys.raycast(at.clone(), new V(0, -1, 0), 4000); if (h) at.y = h.point.y + 90; } const E = g.spawnEnemy(0, at, false, -1, 1, 1, 0, false); E.affixes = 0; E.innate = 0; E.shield = 0; E.maxShield = 0; E.swarm = false; if (solo) { E.maxHealth = 1e8; E.health = 5e7; } else { E.maxHealth = HP; E.health = HP; } E.emerge = 0; return { E, at, last: E.health }; };
  const L = spots.map(([d, s]) => mk(d, s));
  for (let q = 0; q < 10; q++) { for (const T of L) { T.E.pos.copy(T.at); if (T.E.vel) T.E.vel.set(0, 0, 0); } __sim(1); }
  for (const T of L) { T.at = T.E.pos.clone(); T.last = T.E.health; }
  let dmg = 0, kills = 0, rl = 0, am0 = P.slot.ammo, sh = 0; const feet = nm === 'Bear Trap', aimAt = L[solo ? 0 : 4];
  const c0 = L[0].at.clone();
  for (let k = 0; k < frames; k++) {
    if (scen === 'move') { const u = (k / 60 * 330) % 1000, o = u < 500 ? u - 250 : 750 - u; L[0].at.copy(c0).addScaledVector(rt, o); }
    for (const T of L) { if (!T.wait && !T.E.dead) { T.E.pos.copy(T.at); if (T.E.vel) T.E.vel.set(0, 0, 0); } }
    P.slot.reserve = 99999; P.health = P.maxHealth; if (hy && hy.still) P.stillT = 5; else P.stillT = 0;
    const tgt = aimAt.E.dead || aimAt.wait ? (L.find((T) => !T.E.dead && !T.wait) || aimAt) : aimAt, c = tgt.at.clone(); if (hy && hy.head) c.y = tgt.E.headY ? tgt.E.headY() - 4 : c.y + (tgt.E.hitH || 110) * 0.42; else c.y += feet ? 0 : (tgt.E.hitH || 110) * 0.3;
    const d = c.sub(P.eye ? P.eye() : P.pos.clone().setY(P.pos.y + 40)); P.yaw = Math.atan2(-d.x, -d.z); P.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    const I = w.auto || P.stat('FullAuto') > 0 ? { fire: true, firePressed: k ? 0 : 1 } : { fire: k % 6 < 3, firePressed: k % 6 ? 0 : 1 };
    __sim(1, I);
    if (P.reloading || P.reloadT > 0) rl++; if (P.slot.ammo < am0) sh += am0 - P.slot.ammo; am0 = P.slot.ammo;
    for (const T of L) {
      if (T.wait) { if (k >= T.wait) { T.wait = 0; const n = mk(0, 0); n.E.pos.copy(T.at); T.E = n.E; T.last = n.E.health; } continue; }
      const h = T.E.dead ? 0 : Math.max(0, T.E.health); if (T.last > h) dmg += T.last - h; T.last = h;
      if ((T.E.dead || T.E.health <= 0) && !solo) { kills++; T.E.dead = true; T.E.remove = true; if (scen === 'pack2' || scen === 'pack3') T.wait = k + 60; else { const n = mk(0, 0); n.E.pos.copy(T.at); T.E = n.E; T.last = n.E.health; } }
    }
  }
  for (const T of L) { T.E.dead = true; T.E.remove = true; }
  return [Math.round(dmg / (frames / 60)), kills, +(rl / frames).toFixed(2), sh];
};
'harness loaded';
