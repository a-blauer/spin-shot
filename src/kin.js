// (NOTES 569) What each of the folk of the other realms does in a fight. The horde's own ways of walking, shooting and striking are underneath (enemies.js); here is what makes a
// goblin a goblin: a rider and his boar are two bodies, an ogre throws whoever stands next to him, a door is a door until it breaks. Everything is the host's (think), but for how
// it looks: a creature is told what it is in the middle of by a word (E.stance = { n, t }, folk_moves.js STANCES), and that word goes over the wire.
import * as THREE from 'three';
import { DATA, lin } from './data.js';
import { ST } from './folk_moves.js';
import { seaKin, seep } from './kin_sea.js';
import { boneKin } from './kin_bone.js'; import { ghostKin } from './kin_ghost.js'; import { waxKin } from './kin_wax.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), R = Math.random, rnd = (a, b) => a + R() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pick = (L) => L[Math.floor(R() * L.length)];
const flat = (v) => { const l = Math.hypot(v.x, v.z); return l > 1e-4 ? V3(v.x / l, 0, v.z / l) : V3(0, 0, 0); }, side = (d) => V3(-d.z, 0, d.x);
const floor = (G, at) => { const h = G.phys.raycastDown(V3(at.x, at.y + 260, at.z), 1800, true); return h ? h.point : V3(at.x, at.y - 90, at.z); };
const all = (G) => [G.player, ...G.net.ghosts.values()].filter((T) => !T.dead);
let INDEX = null; export const defOf = (model) => { if (!INDEX) INDEX = new Map(DATA.enemies.map((e, i) => [e.folk ? e.model : '', i])); return INDEX.has(model) ? INDEX.get(model) : -1; };
export const stance = (E, n) => { if (!n) E.stance = null; else if (!E.stance || E.stance.n !== n) E.stance = { n, t: 0 }; };
export const stanceNo = (E) => (E.stance ? Math.max(0, ST.indexOf(E.stance.n)) : 0);
const SMALL = new Set(['Basher', 'Nipper', 'Slinger', 'Slicer', 'Digger', 'Finling', 'Puffer', 'Candlehead']), is = (E, m) => E.def.model === m;
const cry = (E, s, v = 0.8, p = 1) => E.game.audio.playAt(s, E.pos, v, p * rnd(0.92, 1.1), 0.06);
const knock = (E, role, v) => { const B = E.puppet, P = B && B.parts.find((q) => q.role === role); if (P && P.visible && !P.fly && B.feet) B.fling(P, B.partWorld(P), v); };
const LATER = []; const later = (G, t, f) => LATER.push({ G, t: G.time + t, f });
export function kinWorld(G) { for (let i = LATER.length - 1; i >= 0; i--) { const Q = LATER[i]; if (Q.G !== G) LATER.splice(i, 1); else if (G.time >= Q.t) { LATER.splice(i, 1); Q.f(); } } }
export const prop = (E, on) => { const P = E.puppet && E.puppet.parts.find((q) => q.role === 'Prop'); if (P && !P.fly) P.visible = on; };

// a bomb goes off: k of the health of whoever of them stands in it, and dmg to a player
export function boom(G, at, r, dmg, who, k = 0.6) {
  G.fx.explosion(at.clone().add(V3(0, 40, 0)), r, lin(1, 0.62, 0.2)); G.audio.playAt('S_Explosion', at, 1, 1.05, 0.1); G.shakeAt(at, r * 0.8);
  for (const P of all(G)) { const d = Math.hypot(P.pos.x - at.x, P.pos.z - at.z); if (d < r + 20 && Math.abs(P.pos.y - 80 - at.y) < r) { P.receiveDamage(dmg, who, false); P.applyKnockback(flat(P.pos.clone().sub(at)).multiplyScalar(560).add(V3(0, 280, 0))); } }
  for (const E of G.enemies) if (!E.dead && !E.remote && E !== who && !E.isBoss && Math.hypot(E.pos.x - at.x, E.pos.z - at.z) < r + 30 && Math.abs(E.pos.y - at.y) < r + 60) { const d = flat(E.pos.clone().sub(at)); E.lastHitExplosive = true; E.takeHit(E.maxHealth * k * (E.ai === 'Brute' ? 0.4 : 1), E.pos, d, false); E.lastHitExplosive = false; if (!E.dead) E.applyKnock(d.multiplyScalar(620).add(V3(0, 420, 0))); }
}
// when one of the big ones goes down, some of the small ones have had enough of it for a moment
export function panic(E, r = 900, k = 0.35) { const G = E.game; let n = 0; for (const Q of G.enemies) if (Q !== E && !Q.dead && !Q.remote && !Q.elite && Q.def.folk && SMALL.has(Q.def.model) && !Q.mount && !Q.stance && R() < k && Q.pos.distanceTo(E.pos) < r) { Q.fleeT = rnd(1.3, 2.3); n++; } if (n) G.audio.playAt('S_GobPanic', E.pos, 0.9, rnd(0.95, 1.1)); }
// it becomes s times the size it was
export function sized(E, s) {
  const B = E.puppet; if (!E.size0) E.size0 = { b: E.bodyScale, r: E.radius, h: E.half, p: B.baseScale, H: B.heightCm, R: B.bodyR || 0, hr: E.hitR, hh: E.hitH }; const o = E.size0, y = E.pos.y - E.feetOffset;
  E.bodyScale = o.b * s; E.radius = o.r * s; E.half = o.h * s; E.feetOffset = E.half; E.hitR = o.hr * s; E.hitH = o.hh * s; E.wide = Math.min(E.radius, 130) > 58; B.baseScale = o.p * s; B.heightCm = o.H * s; if (o.R) B.bodyR = o.R * s; E.pos.y = y + E.feetOffset; E.sizeK = s;
}

const KIN = {
  // ---------------------------------------------------------------- in and out again: it stabs, and is off
  Nipper: {
    strike(E) { E.backT = rnd(0.7, 1.2); E.backS = R() < 0.5 ? 1 : -1; return false; },
    think(E, dt, C) { if (!(E.backT > 0)) return false; E.backT -= dt; const d = flat(C.To).negate(); E.moveToward(d.addScaledVector(side(d), 0.7 * E.backS).normalize(), 1.05); return true; },
  },
  Slinger: { shoot(E, aim) { E.fireAt(aim.add(V3(0, 10, 0)), 1350, 1, E.attackDamage, 0, 'Stone', [0.6, 0.55, 0.48], 1, 0); return true; } },
  // ---------------------------------------------------------------- the ogre: takes hold of the nearest small one and throws him at you
  Lump: {
    think(E, dt, C) {
      const G = E.game, X = E.k || (E.k = { cd: rnd(2, 5) }), Q = X.got; X.cd -= dt;
      if (Q) {
        X.t += dt; E.stop(); if (Q.dead || !(E.health > 0)) { if (!Q.dead) this.drop(Q); X.got = null; stance(E, ''); return true; }
        const f = V3(Math.sin(E.puppet.yaw3 || 0), 0, Math.cos(E.puppet.yaw3 || 0)), s = E.bodyScale, y0 = E.pos.y - E.feetOffset;
        if (!X.up) { const k = clamp(X.t / 0.42, 0, 1); Q.heldT = G.time + 0.3; Q.collides = false; const h = k < 1 ? 60 + 250 * k * k : 318; Q.pos.lerp(V3(E.pos.x + f.x * (90 - 96 * k) * s - f.z * 40 * s * (1 - k), y0 + h * s + Q.half * 0.5, E.pos.z + f.z * (90 - 96 * k) * s + f.x * 40 * s * (1 - k)), Math.min(1, dt * 16)); stance(Q, 'held'); if (X.t > 1.0) { X.up = true; X.t = 0; stance(E, 'hurl'); cry(E, 'S_OgreRoar', 1.1, 1.1); } return true; }
        if (X.t < 0.09) return true;
        if (!X.off) { X.off = true; this.hurl(E, Q, C.P); X.got = null; X.back = 0.5; X.cd = rnd(7, 10); } return true;
      }
      if (X.back > 0) { X.back -= dt; E.stop(); if (X.back <= 0) stance(E, ''); return true; }
      if (X.cd > 0 || !C.los || C.dist < 520 || C.dist > 1900 || E.windup > 0) return false; X.cd = 0.5;
      let b = null, bd = 420; for (const K of G.enemies) { if (K === E || K.dead || K.elite || K.mount || !SMALL.has(K.def.model) || K.burrowed || !K.grounded || K.heldT > G.time) continue; const d = Math.hypot(K.pos.x - E.pos.x, K.pos.z - E.pos.z); if (d < bd && Math.abs(K.pos.y - E.pos.y) < 260) { bd = d; b = K; } }
      if (!b) return false; X.got = b; X.t = 0; X.up = X.off = false; stance(E, 'lift'); cry(E, 'S_OgreGrunt', 1); cry(b, 'S_GobPanic', 0.9, 1.15); return true;
    },
    drop(Q) { Q.heldT = 0; Q.collides = true; Q.flung = null; Q.launch(V3(0, 60, 0)); stance(Q, ''); },
    hurl(E, Q, P) {
      const G = E.game, v = P.vel || V3(), d = Math.hypot(P.pos.x - Q.pos.x, P.pos.z - Q.pos.z), T = clamp(d / 1250, 0.55, 1.35), at = floor(G, V3(P.pos.x + v.x * T * 0.45, P.pos.y, P.pos.z + v.z * T * 0.45));
      Q.heldT = G.time + T + 0.05; Q.collides = false; Q.flung = { t: 0, T, a: Q.pos.clone(), b: at.clone().add(V3(0, Q.half + 4, 0)), by: E, H: G.hazards.marker(at, E.attackDamage * 0.75, 175, T, lin(0.75, 1, 0.3), 1) }; if (Q.flung.H) Q.flung.H.label = 'Thrown goblin'; stance(Q, 'toss'); cry(Q, 'S_GobPanic', 1.1, 1);
    },
    death(E) { const X = E.k; if (X && X.got && !X.got.dead) this.drop(X.got); cry(E, 'S_OgreDie', 1.2); panic(E, 1000, 0.45); },
  },
  // ---------------------------------------------------------------- drops his bomb on you first, and then he comes himself
  Flapper: {
    think(E, dt, C) {
      const G = E.game, X = E.k || (E.k = { bomb: 1, t: rnd(0.5, 2.5), a: R() * 6.283 }), P = C.P, Me = E.pos; if (!X.bomb) { X.t -= dt; if (X.t <= 0 && C.dist > 700) { X.bomb = 1; X.t = rnd(1, 2); prop(E, true); } return false; }
      X.t -= dt; const h2 = Math.hypot(P.pos.x - Me.x, P.pos.z - Me.z), v = P.vel || V3(), go = (x, y, z, s) => { const d = V3(x - Me.x, y - Me.y, z - Me.z), l = d.length() || 1; E.moveToward(d.divideScalar(l), s); };
      if (X.t > 0 || !C.los) { X.a += dt * 0.5; go(P.pos.x + Math.cos(X.a) * 900, P.pos.y + 520, P.pos.z + Math.sin(X.a) * 900, 1); return true; }
      go(P.pos.x + v.x * 0.5, P.pos.y + 430, P.pos.z + v.z * 0.5, 1.35);
      if (h2 < 210 && Me.y > P.pos.y + 220 && E.myTurn(P, 'bomb', 0.9)) this.drop(E, P, v); return true;
    },
    drop(E, P, v) { const G = E.game, X = E.k, at = floor(G, V3(P.pos.x + v.x * 0.4, P.pos.y, P.pos.z + v.z * 0.4)), T = 0.95; X.bomb = 0; X.t = rnd(8, 11); prop(E, false); const H = G.hazards.marker(at, E.attackDamage * 1.9, 235, T, lin(1, 0.6, 0.2)); if (H) H.label = 'Goblin bomb'; const f = E.pos.clone().add(V3(0, -60, 0)); G.projectiles.spawn({ hostile: true, ghost: true, pos: f, vel: V3((at.x - f.x) / T, ((at.y - f.y) + 0.5 * 980 * T * T) / T, (at.z - f.z) / T), gravity: 1, damage: 0, life: T, kind: 'Bomb', radius: 20 }); cry(E, 'S_GobLaugh', 0.9); G.audio.playAt('S_BombFall', at, 0.7, 1); },
    death(E) { const X = E.k; if (X && !X.bomb) return; const G = E.game, at = floor(G, E.pos), h = Math.max(60, E.pos.y - at.y), T = Math.min(1.2, Math.sqrt(2 * h / 980)), dmg = E.attackDamage; prop(E, false); G.projectiles.spawn({ hostile: true, ghost: true, pos: E.pos.clone(), vel: V3(0, 0, 0), gravity: 1, damage: 0, life: T, kind: 'Bomb', radius: 20 }); later(G, T, () => boom(G, at, 260, dmg * 1.2, null, 0.7)); },
  },
  // ---------------------------------------------------------------- over his own head and out of your sights
  Slicer: {
    roll(E, P) { const G = E.game, d = flat(P.pos.clone().sub(E.pos)), s = side(d).multiplyScalar(R() < 0.5 ? 1 : -1).addScaledVector(d, 0.35).normalize(); E.rollT = 0.52; E.rollCd = G.time + rnd(2.4, 4.2); E.rollD = s; stance(E, 'roll'); G.audio.playAt('S_Dash', E.pos, 0.5, 1.2, 0.1); },
    think(E, dt, C) {
      const G = E.game, P = C.P; if (E.rollT > 0) { E.rollT -= dt; E.puppet.yaw3 = Math.atan2(E.rollD.x, E.rollD.z); E.moveToward(E.rollD, 1.7); if (E.rollT <= 0) stance(E, ''); return true; }
      if (E.cut2 > 0) { E.cut2 -= dt; if (E.cut2 <= 0 && C.dist < E.def.range * 1.4 + 40 && E.canSee(C.Pl)) { P.receiveDamage(E.attackDamage * 0.6, E, true, 0, 2); G.audio.playAt('S_Attack', E.pos, 0.7, 1.35, 0.1); } }
      if (!(E.rollCd > G.time) && E.grounded && C.los && C.dist > 380 && C.dist < 1500) { E.rollCd = G.time + 0.25; const f = P.forward && P.forward.isVector3 ? P.forward : V3(-Math.sin(P.yaw || 0), 0, -Math.cos(P.yaw || 0)), to = flat(C.To).negate(); if (f.x * to.x + f.z * to.z > 0.992 && E.myTurn(P, 'roll', 0.5)) { this.roll(E, P); return true; } }
      return false;
    },
    hurt(E, n) { if (E.rollT > 0) return n * 0.4; const G = E.game; if (!(E.rollCd > G.time) && E.grounded && R() < 0.45) { this.roll(E, G.net.targetOf(E)); return n * 0.5; } return n; },
    strike(E) { E.cut2 = 0.15; return false; },
  },
  // ---------------------------------------------------------------- the door takes it, till it breaks
  Doorman: {
    born(E) { E.door = E.maxHealth * 1.05; },
    hurt(E, n, at, dir, head) {
      if (!(E.door > 0) || n > 1e8 || E.dotRaw || head) return n; const f = V3(Math.sin(E.puppet.yaw3 || 0), 0, Math.cos(E.puppet.yaw3 || 0)); if (!dir || dir.lengthSq() < 1e-6 || f.dot(flat(dir).negate()) < 0.3) return n;
      const G = E.game; E.door -= n * (E.apHit ? 1.6 : 1); E.hitMark = 'shield'; if (E.puppet.gait) E.puppet.gait.kick = 1; if (!(E.doorS > G.time)) { E.doorS = G.time + 0.09; G.audio.playAt('S_DoorHit', at || E.pos, 0.7, rnd(0.9, 1.15)); if (at) G.fx.sparks(at.clone ? at.clone() : E.pos, flat(dir).negate(), [0.75, 0.6, 0.4], 3); }
      if (E.door <= 0) this.crack(E, dir); return n * 0.04;
    },
    crack(E, dir) { const G = E.game; E.door = 0; E.ai = 'Walker'; E.baseSpeed *= 1.7; E.cowT = 0.75; stance(E, 'cower'); knock(E, 'Prop', flat(dir || V3(0, 0, 1)).multiplyScalar(260).add(V3(0, 420, 0))); G.audio.playAt('S_DoorBreak', E.pos, 1.1, 1); const c = E.pos; for (let i = 0; i < 16; i++) G.fx.add({ pos: V3(c.x + rnd(-45, 45), c.y + rnd(-60, 60), c.z + rnd(-45, 45)), vel: V3(rnd(-420, 420), rnd(160, 620), rnd(-420, 420)), gravity: 1500, life: rnd(0.7, 1.2), size0: rnd(12, 30), size1: 8, rot: rnd(0, 360), rotVel: rnd(-600, 600), c0: [0.30, 0.42, 0.33, 1], tex: 'FX_Disc', kind: 'sprite', fadeOut: 0.2 }); if (E.net) E.net = 0; },
    think(E, dt) { const g = E.puppet.gait; if (g && g.kick > 0) g.kick = Math.max(0, g.kick - dt * 7); if (E.cowT > 0) { E.cowT -= dt; E.stop(); if (E.cowT <= 0) { stance(E, ''); E.frenzyT = 6; cry(E, 'S_GobShout', 1); } return true; } return false; },
  },
  // ---------------------------------------------------------------- while he drums, the rest run
  Drummer: {
    think(E, dt, C) {
      const G = E.game, X = E.k || (E.k = { t: 0, a: 0 }), g = E.puppet.gait, on = C.dist < 1900 && !(E.staggerT > 0) && !(E.windup > 0); E.roll = on ? 1 : 0; if (g) g.roll = E.roll;
      if (on && (X.t -= dt) <= 0) { X.t = 0.5; for (const Q of G.enemies) if (Q !== E && !Q.dead && !Q.remote && Q.def.folk && Q.pos.distanceTo(E.pos) < 850) { Q.frenzyT = Math.max(Q.frenzyT, 0.75); Q.attackCd -= 0.1; } }
      if (C.los && C.dist < 620) { E.moveToward(flat(C.To).negate(), 0.8); E.backing = true; return true; } if (C.los && C.dist < 980) { E.stop(); return true; } return false;
    },
    tick(E, dt) { const g = E.puppet && E.puppet.gait; if (E.remote && g) g.roll = E.game.net.targetOf(E) && E.pos.distanceTo(E.game.net.targetOf(E).pos) < 1900 ? 1 : 0; if (g && g.roll > 0) { E.beatT = (E.beatT || 0) - dt; if (E.beatT <= 0) { E.beatT = 0.46; E.beatN = (E.beatN || 0) + 1; E.game.audio.playAt('S_GobDrum', E.pos, 0.75, E.beatN % 4 === 0 ? 0.86 : 1.02); } } },
    death(E) { panic(E, 850, 0.5); },
  },
  // ---------------------------------------------------------------- three of them, and then there are three of them
  TallFella: {
    hurt(E, n) { if (!E.apart && E.health - n < E.maxHealth * 0.42) E.apart = 1; return n; },
    think(E) { if (E.apart !== 1) return false; E.apart = 2; this.fall(E); return true; },
    death(E) { if (E.apart !== 2) this.fall(E); },
    fall(E) {
      const G = E.game, d = defOf('Nipper'), y0 = E.pos.y - E.feetOffset, live = !E.dead; E.puppet.visible = false; G.audio.playAt('S_ClothRip', E.pos, 1, 1); cry(E, 'S_GobShout', 1, 1.2); G.fx.dust(E.feet(), lin(0.4, 0.35, 0.3), 90); const c = (E.puppet.strainC && E.puppet.strainC[1]) || [0.5, 0.3, 0.2];
      for (let i = 0; i < 18; i++) G.fx.add({ pos: V3(E.pos.x + rnd(-40, 40), y0 + rnd(30, 230), E.pos.z + rnd(-40, 40)), vel: V3(rnd(-260, 260), rnd(80, 420), rnd(-260, 260)), gravity: 520, drag: 1.4, life: rnd(0.9, 1.7), size0: rnd(26, 58), size1: 30, rot: rnd(0, 360), rotVel: rnd(-260, 260), c0: [c[0], c[1], c[2], 1], tex: 'FX_Disc', kind: 'sprite', fadeOut: 0.4 });
      if (d >= 0) for (let i = 0; i < 3; i++) { const a = i * 2.094 + R(), K = G.spawnEnemy(d, V3(E.pos.x, y0 + 60 + i * 78, E.pos.z), false, -1, 1, 1.1, 0, true); if (!K) continue; K.splitChild = true; K.noLoot = i > 0; K.emerge = 0; K.launch(V3(Math.cos(a) * rnd(220, 340), 260 + i * 60, Math.sin(a) * rnd(220, 340))); K.fallT = 0.7; stance(K, 'toss'); }
      if (live) E.kill(G.player, false);
    },
  },
  // ---------------------------------------------------------------- he has lit it already
  Boomer: {
    think(E, dt, C) {
      const G = E.game; if (E.fuse > 0) { E.fuse -= dt; E.moveToward(flat(C.To), 0.35); if (E.fuse <= 0) E.kill(G.player, false); return true; }
      if (C.dist < 260 && E.grounded && Math.abs(C.To.y) < 200) { E.fuse = 0.62; stance(E, 'light'); cry(E, 'S_GobLaugh', 1, 1.15); G.audio.playAt('S_FuseHiss', E.pos, 1, 1.1); const at = floor(G, E.pos); const H = G.hazards.marker(at, 0, 330, 0.62, lin(1, 0.45, 0.15)); void H; return true; } return false;
    },
    hurt(E, n, at) { return at && at.y > E.pos.y - E.feetOffset + 122 * E.bodyScale ? n * 3 : n; },
    death(E) { prop(E, false); },
    tick(E, dt) { E.spT = (E.spT || 0) - dt; if (E.spT <= 0 && !E.dead) { E.spT = 0.07; const y = E.pos.y - E.feetOffset + 194 * E.bodyScale, f = E.puppet.yaw3 || 0; E.game.fx.add({ pos: V3(E.pos.x + Math.cos(f) * 10, y, E.pos.z - Math.sin(f) * 10), vel: V3(rnd(-70, 70), rnd(60, 190), rnd(-70, 70)), gravity: 400, life: rnd(0.18, 0.36), size0: rnd(8, 15), size1: 2, c0: [1, 0.86, 0.4, 1], c1: [1, 0.4, 0.1, 0], tex: 'FX_Glow', kind: 'add', glow: 2.2 }); } },
  },
  // ---------------------------------------------------------------- he makes another one big
  Hexer: {
    think(E, dt, C) {
      const G = E.game, X = E.k || (E.k = { cd: rnd(2, 4) }); X.cd -= dt; const Q = X.on;
      if (Q) {
        X.t += dt; E.stop(); if (Q.dead || E.staggerT > 0.25) { X.on = null; X.cd = 3; stance(E, ''); return true; }
        X.f = (X.f || 0) - dt; if (X.f <= 0) { X.f = 0.09; const a = E.pos.clone().add(V3(0, 130 * E.bodyScale, 0)); G.fx.beam(a, Q.pos.clone().add(V3(rnd(-12, 12), rnd(-20, 40), rnd(-12, 12))), [0.45, 1, 0.3], 9 + 8 * R(), 0.12); G.fx.glowAt(Q.pos, [0.4, 1, 0.25], 90 + 120 * X.t, 0.14); }
        Q.staggerT = Math.max(Q.staggerT || 0, 0.12); if (X.t > 1.25) { X.on = null; X.cd = rnd(7, 10); stance(E, ''); grow(Q); } return true;
      }
      if (X.cd > 0 || C.dist > 2200 || E.windT > 0) return false; X.cd = 0.6; let b = null, bd = 950; for (const K of G.enemies) { if (K === E || K.dead || K.grown || K.mount || K.isBoss || K.ai === 'Brute' || K.ai === 'Flyer' || K.burrowed || K.emerge > 0 || !K.def.folk || is(K, 'Hexer') || is(K, 'TallFella') || is(K, 'Boomer')) continue; const d = K.pos.distanceTo(E.pos); if (d < bd && E.canSee(K.pos)) { bd = d; b = K; } }
      if (!b) return false; X.on = b; X.t = 0; stance(E, 'cast'); cry(E, 'S_HexCast', 1); return true;
    },
    death(E) { cry(E, 'S_GobPanic', 0.9, 0.8); panic(E, 800, 0.3); },
  },
  // ---------------------------------------------------------------- under the ground and up beside you
  Digger: {
    think(E, dt, C) { const G = E.game, X = E.k || (E.k = { cd: rnd(0.5, 3) }); X.cd -= dt; if (X.cd <= 0 && E.grounded && C.dist > 520 && C.dist < 2600 && !(E.rootT > G.time) && !E.lastFew()) { X.cd = rnd(8, 12); E.dive(); return true; } return false; },
  },
  Swiper: { think(E, dt, C) { if (R() < dt * 0.3 && C.dist < 1500) cry(E, 'S_GobLaugh', 0.7, 1.2); return false; } },
  Basher: {},
  // ================================================================ the boar and who sits on it
  Lancer: {
    born(E) { const G = E.game, d = defOf('Boar'), Ru = G.descent && G.descent.rule; if (d < 0 || E.splitChild || E.onFoot || (Ru && Ru.boarsOk && !Ru.boarsOk())) return; const B = G.spawnEnemy(d, E.pos.clone(), false, -1, 1, E.elite ? 1.6 : 1, 0, true); if (!B) return; B.noLoot = true; B.noPay = true; B.rider = E; B.emerge = E.emerge; B.emergeDur = E.emergeDur; E.mount = B; E.collides = false; stance(E, 'ride'); },
    // where the saddle is
    sit(E) { const B = E.mount, y = B.puppet.yaw3 || 0, s = B.bodyScale, g = B.puppet.gait, up = g && g.leg > 0 ? (g.P[20] || 0) * g.leg * s - Math.sin((g.P[0] || 0) / 57.3) * 14 * s : 0;      /* (NOTES 614) the boar has not taken a step yet: its legs are not measured, and his height was not a number */ E.pos.set(B.pos.x - Math.sin(y) * 14 * s, B.pos.y - B.feetOffset + 98 * s + up + E.feetOffset, B.pos.z - Math.cos(y) * 14 * s); E.vel.copy(B.vel); E.puppet.yaw3 = y; E.yaw = y; E.grounded = true; },
    thrown(E) { E.mount = null; E.collides = true; const a = R() * 6.283; E.launch(V3(Math.cos(a) * 260, 420, Math.sin(a) * 260)); E.fallT = 0.75; stance(E, 'toss'); cry(E, 'S_GobPanic', 1); },
    death(E) { const B = E.mount; E.mount = null; if (B) B.rider = null; },
  },
  Boar: {
    born(E) { E.radius = 62 * E.bodyScale; E.wide = true; E.turnK = 2.2; },
    think(E, dt, C) {
      const G = E.game, X = E.k || (E.k = { cd: rnd(1, 2.5), s: R() < 0.5 ? 1 : -1, w: 0 }), Q = E.rider, P = C.P; if (!Q || Q.dead) { free(E); return true; }
      X.cd -= dt; const d2 = Math.hypot(C.To.x, C.To.z), to = flat(C.To);
      if (X.w > 0) {      // it paws the ground, the lance comes down
        X.w -= dt; E.stop(); E.puppet.yaw3 += Math.atan2(Math.sin(Math.atan2(to.x, to.z) - E.puppet.yaw3), Math.cos(Math.atan2(to.x, to.z) - E.puppet.yaw3)) * Math.min(1, dt * 6);
        if (X.w <= 0) { const v = P.vel || V3(), T = d2 / 1250, a = flat(V3(C.Pl.x + v.x * T * 0.7 - E.pos.x, 0, C.Pl.z + v.z * T * 0.7 - E.pos.z)); X.d = a; X.go = clamp(d2 / 1250 + 0.55, 0.8, 1.7); X.hit = false; cry(E, 'S_BoarSqueal', 1.1); } return true;
      }
      if (X.go > 0) {
        X.go -= dt; X.v = Math.min(1250, (X.v || 300) + 2600 * dt); E.moveToward(X.d, X.v / E.baseSpeed / (E.catchUp || 1)); E.vel.x = X.d.x * X.v; E.vel.z = X.d.z * X.v;
        for (const T of all(G)) if (!X.hit && Math.hypot(T.pos.x - E.pos.x - X.d.x * 70, T.pos.z - E.pos.z - X.d.z * 70) < 135 && Math.abs(T.pos.y - E.pos.y) < 150) { X.hit = true; T.receiveDamage(E.attackDamage, E, true); T.applyKnockback(X.d.clone().multiplyScalar(760).add(V3(0, 330, 0))); G.audio.playAt('S_BoarHit', T.pos, 1, 1); }
        if ((X.go < 0.9 && E.noProg) || X.go <= 0) { X.go = 0; X.v = 500; X.cd = rnd(2.6, 4.4); X.s = R() < 0.5 ? 1 : -1; stance(Q, 'ride'); } return true;
      }
      if (X.cd <= 0 && C.los && d2 > 520 && d2 < 1500 && Math.abs(C.To.y) < 220 && E.grounded && E.myTurn(P, 'boar', 1.5)) { X.w = 0.6; stance(Q, 'couch'); cry(Q, 'S_GobShout', 1); cry(E, 'S_BoarGrunt', 1); return true; }
      // round you in a wide ring, as riders do, never standing still
      if (C.los && d2 < 1250) { const r = 960, n = side(to).multiplyScalar(X.s), k = clamp((d2 - r) / 420, -1, 1); if (E.noProg) X.s *= -1; E.moveToward(n.addScaledVector(to, k * 0.9).normalize(), 0.85); return true; }
      return false;
    },
    death(E) { const Q = E.rider; E.rider = null; cry(E, 'S_BoarDie', 1); if (Q && !Q.dead) KIN.Lancer.thrown(Q); },
    tick(E, dt) { const v = Math.hypot(E.vel.x, E.vel.z); if (v > 200 && !E.dead) { E.hoof = (E.hoof || 0) - dt * v / 300; if (E.hoof <= 0) { E.hoof = 1; E.game.audio.playAt('S_BoarHoof', E.pos, clamp(v / 1200, 0.25, 0.9), rnd(0.9, 1.1)); if (v > 520) E.game.fx.dust(E.feet(), lin(0.62, 0.42, 0.28), 46); } } },
  },
};
// (the level that has boars in it keeps the ones without a rider: boars.js) anywhere else it runs away
function free(E) { const G = E.game, Ru = G.descent && G.descent.rule; if (Ru && Ru.boars) { Ru.boars.take(E); return; } E.goneT = (E.goneT || 0) + 0.016; const P = G.net.targetOf(E); E.moveToward(flat(E.pos.clone().sub(P.pos)), 1.2); if (E.goneT > 2.4) { E.remove = true; E.dead = true; E.puppet.visible = false; } }
export function grow(Q) {
  if (Q.dead || Q.grown) return; const G = Q.game; Q.grown = true; Q.growT = 0; Q.maxHealth *= 2.1; Q.health = Q.maxHealth; Q.attackDamage *= 1.45; Q.money = Math.round(Q.money * 1.6); if (Q.door > 0) Q.door *= 2; G.fx.glowAt(Q.pos, [0.45, 1, 0.3], 420, 0.35); G.audio.playAt('S_GobGrow', Q.pos, 1.1, 1); cry(Q, 'S_GobShout', 1.1, 0.7);
}

{ const Q = seaKin({ stance, cry, prop, floor, all, flat, side, rnd, clamp, defOf, is, later, boom, panic }); const say = () => 'S_SeaTalk' + Math.floor(Math.random() * 4), T = { Finling: [say, 0.6, 0.95, 1.2], Puffer: [say, 0.55, 0.62, 0.74], Eel: [say, 0.6, 0.55, 0.66], Harpooner: [say, 0.65, 0.5, 0.6], Brinewitch: [say, 0.6, 0.8, 0.92], Angler: ['S_AngGrunt', 0.8, 0.92, 1.08], Sharkman: ['S_ShaGrowl', 0.7, 0.92, 1.08], Pincher: ['S_CrabSnap', 0.35, 1.1, 1.3], Hoarder: ['S_HoaRattle', 0.6, 0.9, 1.1], Jelly: null }; for (const k in Q) { Q[k].dig = seep; Q[k].talk = T[k] || null; } Object.assign(KIN, Q); }   // (NOTES 584) the seafolk
{ const Q = boneKin({ stance, cry, prop, floor, all, flat, side, rnd, clamp, defOf, is, later, boom, panic, knock }), rat = () => 'S_RatTalk' + Math.floor(Math.random() * 3), can = () => 'S_CanMutter' + Math.floor(Math.random() * 3), T = { Rattler: [rat, 0.6, 0.94, 1.14], BoneHound: ['S_HouGrowl', 0.6, 0.92, 1.1], Headpitcher: [rat, 0.6, 0.74, 0.86], GraveGuard: [rat, 0.7, 0.58, 0.68], Moneybones: [rat, 0.5, 1.1, 1.25], Candlehead: [can, 0.6, 0.95, 1.1], Chanter: [can, 0.7, 0.78, 0.86], CenserMonk: [can, 0.6, 0.7, 0.8], Pallbearer: ['S_PalGrunt', 0.8, 0.94, 1.06], Mourner: ['S_MouSob', 0.6, 0.94, 1.08] }; for (const k in Q) Q[k].talk = T[k] || null; Object.assign(KIN, Q); }   // (NOTES 605) the dead and the Candleheads
{ const Q = ghostKin({ stance, cry, floor, flat, side, rnd, clamp, later }), say = () => 'S_GuestTalk' + Math.floor(Math.random() * 4), T = { Belle: [say, 0.55, 1.12, 1.3], Beau: [say, 0.55, 0.78, 0.9], Footman: [say, 0.5, 0.66, 0.74], Duchess: [say, 0.7, 0.86, 0.96], Portrait: ['S_PortHarumph', 0.6, 0.94, 1.08] }; for (const k in Q) Q[k].talk = T[k] || null; Object.assign(KIN, Q); }   // (NOTES 609) the guests of the winter ball
{ const Q = waxKin({ stance, cry, floor, flat, rnd, clamp, panic }), T = { Waxling: [() => 'S_LingTalk' + Math.floor(Math.random() * 3), 0.55, 0.94, 1.14], Chorister: null, Gargoyle: ['S_GarGrunt', 0.8, 0.92, 1.06] }; for (const k in Q) Q[k].talk = T[k] || null; Object.assign(KIN, Q); }   // (NOTES 611) those of the Candle Cathedral
export const kinOf = (D) => (D.folk ? KIN[D.model] || {} : null);
// before it decides anything else. Returns true when what it does this time is settled here
export function kinThink(E, dt, C) {
  const K = E.kin; if (!K) return false; if (E.sitTight) { E.stop(); return true; }
  if (E.fallT > 0) { E.fallT -= dt; if (E.fallT <= 0 || (E.grounded && E.fallT < 0.55)) { E.fallT = 0; stance(E, ''); E.staggerT = 0.35; } return true; }
  if (E.fleeT > 0) { E.fleeT -= dt; if (E.fleeT <= 0) { stance(E, ''); return false; } stance(E, 'flee'); const d = flat(C.To).negate(); E.moveToward(E.game.flowDirection ? E.game.flowDirection(E.pos, true, E.wide) : d, 1.25); return true; }
  return !!(K.think && K.think(E, dt, C));
}
// once a frame, on every machine
export function kinTick(E, dt) {
  const K = E.kin; if (E.stance) E.stance.t += dt;
  if (!E.kinIn) { E.kinIn = true; if (!E.remote && K.born) K.born(E); }
  if (K.smoke && !E.smoked && E.puppet) { const k = E.emerge > 0 ? E.emerge / (E.emergeDur || 1.5) : 0; E.puppet.visible = k < 0.42; if (k <= 0) E.smoked = true; }      // (NOTES 605) first there is only the smoke
  if (E.growT !== undefined && E.growT < 1) { E.growT = Math.min(1, E.growT + dt / 0.55); const t = E.growT, s = 1 + 0.45 * (1 - (1 - t) ** 3) + 0.10 * Math.sin(t * Math.PI * 3) * (1 - t); sized(E, s); }
  if (E.flung && !E.remote) { const F = E.flung; F.t += dt; const u = Math.min(1, F.t / F.T); E.heldT = E.game.time + 0.2; E.pos.set(F.a.x + (F.b.x - F.a.x) * u, F.a.y + (F.b.y - F.a.y) * u + 4 * u * (1 - u) * (F.arc !== undefined ? F.arc : 120 + 0.16 * F.a.distanceTo(F.b)), F.a.z + (F.b.z - F.a.z) * u); if (E.dead) { if (F.H) F.H.damage = 0; E.flung = null; } else if (u >= 1) { E.flung = null; E.heldT = 0; E.collides = true; E.grounded = true; E.vel.set(0, 0, 0); E.fallT = 0.5; E.game.fx.dust(E.feet(), lin(0.45, 0.35, 0.25), 80); } }
  if (E.mount && !E.remote) { if (E.mount.dead || E.mount.remove) KIN.Lancer.thrown(E); else KIN.Lancer.sit(E); }
  if (K.tick) K.tick(E, dt);
}
export const kinHurt = (E, n, at, dir, head) => (E.kin.hurt && n < 1e8 ? E.kin.hurt(E, n, at, dir, head) : n);
export const kinStrike = (E, P) => !!(E.kin.strike && E.kin.strike(E, P));
export const kinShoot = (E, aim) => !!(E.kin.shoot && E.kin.shoot(E, aim));
export const kinDeath = (E) => { if (E.flung && E.flung.H) E.flung.H.damage = 0; if (E.kin.death) E.kin.death(E); if (E.elite) panic(E, 800, 0.3); };
// what of it goes over the wire, in the bits of its state that are free (net.js): what it is in the middle of, whether what it carries is gone, whether it has been made big
export const kinBits = (E) => { const P = E.puppet && E.puppet.parts.find((q) => q.role === 'Prop'); const n = stanceNo(E); return ((n & 15) << 6) | ((n >> 4) << 12) | (P && (!P.visible || P.fly) ? 1024 : 0) | (E.grown ? 2048 : 0); };
export function kinSync(E, st) {
  const n = ST[((st >> 6) & 15) | (((st >> 12) & 3) << 4)] || ''; if (n !== (E.stance ? E.stance.n : '')) E.stance = n ? { n, t: 0 } : null; const P = E.puppet && E.puppet.parts.find((q) => q.role === 'Prop'), off = !!(st & 1024);
  if (P && off !== (!P.visible || !!P.fly)) { if (off && is(E, 'Doorman') && E.puppet.feet) { knock(E, 'Prop', V3(rnd(-160, 160), 420, rnd(-160, 160))); E.game.audio.playAt('S_DoorBreak', E.pos, 1.1, 1); } else if (!P.fly) P.visible = !off; }
  if (st & 2048 && !E.grown) { E.grown = true; E.growT = 0; }
}
// which way it looks, if not where the horde's own would; null: that will do
export function kinLooks(E) {
  const o = E.lkK || (E.lkK = V3()); if (E.mount) { const y = E.mount.puppet.yaw3 || 0; return o.set(E.pos.x + Math.sin(y) * 600, E.pos.y, E.pos.z + Math.cos(y) * 600); }
  if (Math.hypot(E.vel.x, E.vel.z) > 60 && (E.fleeT > 0 || E.rollT > 0 || E.backT > 0 || is(E, 'Boar') || (E.stance && (E.stance.n === 'ride' || E.stance.n === 'couch' || E.stance.n === 'flee' || E.stance.n === 'roll')))) return o.set(E.pos.x + E.vel.x, E.pos.y, E.pos.z + E.vel.z); return null;
}
void pick; void UP;
