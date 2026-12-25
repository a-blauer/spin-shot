// (NOTES 480) what an ability deals to a standing crowd. __abInit() once; __abRun(cls, key, form, rank, {T, fire, seed, cast}) -> { dmg, cd }
window.__abInit = () => {
  const g = __dmh, P = g.player, M = __Meta; window.requestAnimationFrame = () => 0; __metaOff && __metaOff();
  M.clsRounds = () => 400; M.classOpen = () => true; M.gunLevel = () => 15; M.modsOn = () => []; M.keyOn = () => null; M.jewelMods = () => []; M.jewelPerks = () => new Set(); M.spellModsOn = () => []; M.trainedMods = () => [];
  M.varPick = (c, k) => (window.__F && window.__F[0] === k ? window.__F[1] : ''); M.varOwned = () => false; M.variant = () => (window.__F && window.__F[0] === 'f' ? window.__F[1] : ''); if (M.upRank) M.upRank = () => window.__R;
  g.godMode = true; g.tip = () => {}; g.phase = 'Round'; g.pickSpawn = () => null; g.toSpawn = 1e6; g.spawnTick = () => {}; g.recycle = () => false; if (g.hud) { g.hud.toast = () => {}; }
  __sim(10); for (const O of g.enemies) { O.dead = true; O.remove = true; } __sim(2);
  const V = P.pos.constructor, eye = P.eye(), base = P.pos.clone(); let best = null, bd = 0;
  for (let i = 0; i < 48; i++) { const yaw = (i / 48) * Math.PI * 2, fw = new V(-Math.sin(yaw), 0, -Math.cos(yaw)); const w = g.phys.raycast(eye, fw, 2500), d = w ? w.distance : 2500; if (d > bd) { bd = d; best = yaw; } }
  window.__yaw = best; window.__base = base; return [bd, g.descent && g.descent.level && g.descent.level.name];
};
window.__abRun = (cls, key, form, rank, o) => {
  const g = __dmh, P = g.player, V = P.pos.constructor; window.__F = [key, form]; window.__R = rank;
  { let a = o.seed || 7; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  for (const O of g.enemies) { O.dead = true; O.remove = true; } if (P.spells) { P.spells.bf = {}; } __sim(2); for (const p of g.projectiles.list) p.done = true;
  P.pos.copy(window.__base); P.vel.set(0, 0, 0); P.yaw = window.__yaw; P.pitch = 0;
  P.setClass(cls); P.cv = key === 'f' ? form : ''; P.fzones = []; P.gzones = []; P.rage = 0; P.rageT = 0; P.haste = 0; P.hasteT = 0;
  const D = g.data.weapons, gi = (n) => D.findIndex((w) => w.name === n); P.weapons.forEach((S) => { S.def = -1; S.cores = []; S.mods = []; S.sg = null; }); P.active = 0; P.giveWeapon(gi('Lawman')); P.giveWeapon(gi('Copperhead')); P.switchTo(0); P.recompute(); P.classSpells(); for (const k of P.spells.keys()) if (!o.keep || k !== o.keep) P.spells.cd[k] = 1e6; __sim(30);
  const Y = window.__yaw, fw = new V(-Math.sin(Y), 0, -Math.cos(Y)), rt = new V(Math.cos(Y), 0, -Math.sin(Y)), L = [];
  const spots = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, r = o.near || 190; spots.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let i = 0; i < 12; i++) spots.push([480 + Math.floor(i / 4) * 150, ((i % 4) - 1.5) * 130]); if (o.far) for (let i = 0; i < 6; i++) spots.push([1100 + (i % 2) * 160, ((i % 3) - 1) * 200]);
  for (const [a, b] of spots) { const at = window.__base.clone().addScaledVector(fw, a).addScaledVector(rt, b), E = g.spawnEnemy(0, at, false, -1, 1, 1, 0, true); E.affixes = 0; E.innate = 0; E.shield = E.maxShield = 0; E.swarm = false; E.maxHealth = E.health = 1e9; E.emerge = 0; E.attackDamage = 0; E.baseSpeed = 0; E.noDrops = true; L.push({ E, at }); }
  const pin = () => { for (const T of L) { T.E.pos.x = T.at.x; T.E.pos.z = T.at.z; if (T.E.vel) { T.E.vel.x = 0; T.E.vel.z = 0; } T.E.staggerT = 0; } };
  for (let q = 0; q < 12; q++) { pin(); __sim(1); }
  const sum = () => L.reduce((a, T) => a + (1e9 - T.E.health), 0), d0 = sum(); let heal = 0;
  P.mcd = 0; P.abilityCd = 0; if (o.hurt) P.health = P.maxHealth * 0.2; const h0 = P.health; let cd = 0;
  const go = () => { if (o.cast === false) return; if (key === 'q') P.castMelee(); else if (key === 'f') P.useAbility(); else if (o.on === 'reload') { P.slot.ammo = 1; P.spells.cd[P.spells.slots[+key - 1]] = 0; P.startReload(); } else if (o.on === 'grenade') { P.spells.cd[P.spells.slots[+key - 1]] = 0; P.grenades = [0]; P.grenadeCd = 0; P.throwGrenade(); } else if (o.on === 'timer') P.spells.cd[P.spells.slots[+key - 1]] = 0; else { const k = P.spells.slots[+key - 1]; P.spells.cd[k] = 0; P.spells.cast(+key - 1); } };
  const N = Math.round(o.T * 60); let mx = 0; const aim = L[11].at.clone(); if (o.low) aim.y = L[11].E.feet ? L[11].E.feet().y + 4 : aim.y - 60;
  for (let i = 0; i < N; i++) {
    if (i === 6) { go(); cd = key === 'q' ? P.mcd : key === 'f' ? P.abilityCd : P.spells.maxCd(P.spells.slots[+key - 1]); }
    pin(); if (!P.chop) { if (!o.free) { P.pos.x = window.__base.x; P.pos.z = window.__base.z; } else if (i === 90) P.pos.copy(window.__base); const d = aim.clone().sub(P.eye()); P.yaw = Math.atan2(-d.x, -d.z); P.pitch = Math.atan2(d.y - (o.low ? 0 : 20), Math.hypot(d.x, d.z)); } else { const d = aim.clone().sub(P.chop.cam); P.yaw = Math.atan2(-d.x, -d.z); P.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); P.chopFire = true; }
    P.slot.reserve = 99999; if (o.hurt) { mx += Math.max(0, P.health - (P.__h || h0)); P.health = Math.min(P.health, P.maxHealth * 0.6); P.__h = P.health; }
    __sim(1, o.fire || P.chop ? { fire: true, firePressed: i % 8 ? 0 : 1, aim: !!P.dualOn, aimPressed: P.dualOn && i % 8 === 0 ? 1 : 0 } : {});
  }
  const out = { dmg: Math.round(sum() - d0), cd: +cd.toFixed(2) }; if (o.hurt) out.heal = +(100 * mx / P.maxHealth).toFixed(1); P.__h = undefined; for (const T of L) { T.E.dead = true; T.E.remove = true; } return out;
};
'ok';
