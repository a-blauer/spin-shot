// (NOTES 589) one class against the horde of a late level, for a fixed time: kills, damage by where it came from, harm taken.
// The bot plays: it shoots heads as often for every class, swaps to the other gun when the magazine is empty, casts whatever is ready.
window.__cbInit = ([cls, n, guns, mods, keys]) => {
  const M = __Meta; __metaOff(); M.setCreated && M.setCreated(); for (let k = 1; k < n; k++) M.clearLevel(k);
  M.setCls(cls); M.clsRounds = () => 400; M.classOpen = () => true; M.upRank = () => 9;
  for (const G of guns.concat(['Intervention'])) M.addGunKill(G, 9e6);
  for (const id of mods) { M.giveMod(id); M.addSpores(90000); for (let i = 0; i < 9; i++) M.upgradeMod(id); }
  M.modsOn = (G) => (window.__modsFor && window.__modsFor[G]) || mods; if (keys) M.keyOn = () => null;
  for (let i = 0; i < guns.length; i++) M.setLoadoutSlot && M.setLoadoutSlot(i, guns[i]);
  M.loadout = () => guns.slice(0, M.loadoutSize(cls)); M.cls = () => cls;
  window.__dmhHold = true; M.setLevelPick(n); __beginRun(); return [M.loadout(), M.gunLevel && guns.map((G) => M.gunLevel(G))];
};
window.__cbReady = () => { const g = __dmh; return !!(g && g.descent && g.descent.level && g.player && g.player.pos); };
window.__cbSet = (cls, seed) => {
  const g = __dmh, P = g.player, B = __bot; { let a = seed * 7919 + 13; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  g.render = () => {}; window.__noFollow = true; B.reset(); B.raidGoal = () => null; B.hold = () => null;
  const o = window.__o = { by: {}, n: {}, kills: 0, taken: 0, hits: 0, downs: 0, alive: 0, k: 0, heads: 0, shots: 0, t: 0 };
  const rd = P.receiveDamage.bind(P); g.playerDied = () => { P.dead = false; P.downed = false; P.health = P.maxHealth; g.vm.hidden = false; o.downs++; };
  const pr = Object.getPrototypeOf(g.enemies[0] || {}); return [P.cls.id, P.weapons.map((S) => (S.def >= 0 ? g.data.weapons[S.def].name : '')), P.spells.slots.slice(), g.descent.level.key, Math.round(P.maxHealth)];
};
window.__cbHook = () => {   // whose damage it is
  const g = __dmh, P = g.player, o = window.__o; let E = g.enemies[0]; if (!E) return false; let pr = Object.getPrototypeOf(E); while (pr && !Object.prototype.hasOwnProperty.call(pr, 'takeHit')) pr = Object.getPrototypeOf(pr); if (pr.__hk) return true; pr.__hk = 1;
  const f = pr.takeHit; pr.takeHit = function (a, at, d, head) { const h0 = this.health + (this.shield || 0), r = f.call(this, a, at, d, head), h1 = this.dead ? 0 : Math.max(0, this.health) + (this.shield || 0), dd = Math.max(0, h0 - h1), sp = P.spells;
    const k = window.__gren ? window.__gren : window.__blast ? 'spell blast' : sp && sp.hurting ? 'spell hit' : P.meleeHitting ? 'melee' : this.dotRaw || this.dotHit ? 'dot' : P.shotCtx ? 'gun ' + g.data.weapons[P.shotCtx.def].name : 'other'; o.by[k] = (o.by[k] || 0) + dd; if (P.shotCtx) { o.shots++; if (head) o.heads++; } return r; };
  if (P.spells && !P.spells.__b) { P.spells.__b = 1; const bl = P.spells.blast.bind(P.spells); P.spells.blast = (...a) => { window.__blast = 1; try { return bl(...a); } finally { window.__blast = 0; } }; }
  if (!P.__gw) { P.__gw = 1; const g0 = P.grenadeBlast0.bind(P); P.grenadeBlast0 = (t, at, Q) => { const o0 = window.__gren; window.__gren = Q && Q.satchel ? 'satchel' : 'grenade'; try { return g0(t, at, Q); } finally { window.__gren = o0; } }; }
  if (window.__nospell && !P.__ns) { P.__ns = 1; P.spells.slots = [null, null, null, null]; P.useAbility = () => {}; P.castMelee = () => {}; P.throwGrenade && (P.throwGrenade = () => {}); }
  // which spell is at work: each one's own hurt() goes through spells.hurt with the instance's key on the stack
  const S = P.spells, tk = Object.getPrototypeOf(S); return true;
};
window.__cbRun = (secs, headShare) => {
  const g = __dmh, P = g.player, B = __bot, o = window.__o, D = g.data;
  if (!B.__aim0) { B.__aim0 = B.aimPt; B.aimPt = (E) => { if (E.isBoss) return B.__aim0(E); if (E.__hs === undefined) E.__hs = Math.random() < (window.__heads ?? 0.5); if (!E.__hs) return B.__aim0(E); const f = E.pos.y - (E.feetOffset || 0), top = f + (E.hitH || E.half * 2), hy = E.headY(); return { x: E.pos.x, y: hy + (top - hy) * 0.42, z: E.pos.z }; }; }
  window.__heads = headShare; const mag = (S) => (S && S.def >= 0 ? P.magSize(S) : 0);
  let swT = 0;
  for (let i = 0; i < secs * 60; i++) {
    if (window.__bossRun) { g.toSpawn = 0; const D0 = g.descent; if (!g.boss && D0.bossT > 0) D0.bossT = Math.min(D0.bossT, 0.05); if (g.boss) { const Z = g.boss; o.bossHp = Z.maxHealth; o.ref = P.spells.ref(); if (Z.health < Z.maxHealth * 0.9) Z.health = Z.maxHealth; } else o.t -= 1 / 60; } else { g.killed = 0; g.hordeK = 0; g.toSpawn = 1e6; } if (g.enemies.length) window.__cbHook();
    const h0 = P.health + (P.shield || 0) + (P.overshield || 0) + (P.kShield || 0), al = new Set(); for (const E of g.enemies) if (!E.dead && E.health > 0) al.add(E); o.alive += al.size; o.k++;
    const In = B.input(i), S = P.slot; swT -= 1 / 60;
    // guns: swap when this one is dry and another is loaded; the sniper's rifle for what is far or big
    if (S && S.def >= 0 && swT <= 0 && !P.chop) {
      const nm = D.weapons[S.def].name, best = B.tgt, d = best ? Math.hypot(best.pos.x - P.pos.x, best.pos.z - P.pos.z) : 0, L = P.weapons.map((W, j) => [W, j]).filter(([W]) => W.def >= 0);
      let want = null; const pol = window.__pol || 'mix'; if (P.cls.id === 'sniper' && pol !== 'mix') { const q = L.find(([W]) => /Intervention/.test(D.weapons[W.def].name) === (pol === 'int')); want = q || null; } else if (P.cls.id === 'sniper' && best) { const big = best.maxHealth > (window.__big || 0), wantInt = big || d > 1000, iv = L.find(([W]) => /Intervention/.test(D.weapons[W.def].name)), ot = L.find(([W]) => !/Intervention/.test(D.weapons[W.def].name)); const near = g.enemies.reduce((m, E) => (E.dead ? m : Math.min(m, Math.hypot(E.pos.x - P.pos.x, E.pos.z - P.pos.z))), 1e9); if (iv && (iv[0].ammo > 0 || (iv[0] === S && (P.reloading || near > 420)) || !ot || ot[0].ammo < mag(ot[0]) * 0.25)) want = iv; else want = ot; }   // a sniper reloads his rifle when nobody is on top of him
      else if (S.ammo === 0 && !P.reloading) { want = L.find(([W]) => W !== S && W.ammo > mag(W) * 0.3) || null; }
      if (want && want[0] !== S) { const n = P.weapons.length, dn = (want[1] - P.active + n) % n; if (dn <= n / 2) In.next = 1; else In.prev = 1; delete In.reload; swT = P.cls.id === 'sniper' ? 0.9 : 0.7; }
    }
    if (S && S.def >= 0 && /Intervention/.test(D.weapons[S.def].name) && B.tgt) In.aim = true;
    { const nm = S && S.def >= 0 ? D.weapons[S.def].name : ''; o.n[nm] = (o.n[nm] || 0) + 1 / 60; }
    // ammunition: a late player has it; what is measured is what he does with it
    for (const W of P.weapons) if (W.def >= 0) W.reserve = Math.max(W.reserve || 0, P.reserveSize(W) * 0.5);
    __sim(1, In);
    for (const E of al) if (E.dead || E.health <= 0) o.kills++;
    const h1 = P.health + (P.shield || 0) + (P.overshield || 0) + (P.kShield || 0); if (h1 < h0 - 0.01) { o.taken += h0 - h1; o.hits++; } if (P.health < P.maxHealth * 0.25) { o.downs++; P.health = P.maxHealth; }
    o.t += 1 / 60;
  }
  const by = Object.fromEntries(Object.entries(o.by).map(([k, v]) => [k, Math.round(v / o.t)]).sort((a, b) => b[1] - a[1]));
  return { ...(o.bossHp ? { bossHp: Math.round(o.bossHp), ref: Math.round(o.ref) } : {}), t: Math.round(o.t), kpm: +(o.kills / o.t * 60).toFixed(1), dps: Math.round(Object.values(o.by).reduce((a, b) => a + b, 0) / o.t), alive: +(o.alive / o.k).toFixed(1), taken: Math.round(o.taken / o.t * 60), downs: o.downs, heads: +(o.heads / Math.max(1, o.shots)).toFixed(2), by, held: Object.fromEntries(Object.entries(o.n).map(([k, v]) => [k, Math.round(v)])) };
};
'ok';
