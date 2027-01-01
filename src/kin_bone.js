// (NOTES 605) What each of the dead and of the Candleheads does in a fight (kin.js asks it, as it does for the goblins and the seafolk). Everything is the host's (think) but for what a machine shows for itself (tick, the looks
// of the marks).
//   Rattler      the many. One in three lies there for a moment and gets up again, once: not if its head was shot, if it burned or if it was blown up
//   BoneHound    runs in a pack, crouches, and jumps at you
//   Headpitcher  takes his head off and bowls it at you; while it is on its way he feels about for it
//   GraveGuard   a coffin lid for a shield: shoot his head, get round him, or break it
//   Candlehead   a knife, and a burning candle for a head. Shoot that, and hot wax burns whoever stands next to him
//   Chanter      reads: the fallen Rattlers round him get up. Kill him first
//   CenserMonk   smoke out of a swinging pot, where you stand: it stays a while
//   Mourner      a ghost: floats in, and wails. Whoever stands in it is slowed
//   Pallbearer   a coffin for a club, and there is somebody in it
//   Moneybones   the one with the gold
import * as THREE from 'three';
import { lin } from './data.js';
import { LOOKS, TICKS } from './floorlooks.js';
import { KINDS } from './flykinds.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { headBone, headFire } from './props_hollow.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.random, BONE = [[0.90, 0.86, 0.74], [0.80, 0.75, 0.62], [0.70, 0.64, 0.52]], GHOST = [0.42, 1, 0.62], FIRE = [1, 0.66, 0.24], WAX = [[0.93, 0.86, 0.68], [0.98, 0.72, 0.34], [0.84, 0.74, 0.54]], EARTHY = [0.27, 0.21, 0.15];
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k), ahead = (y) => V3(Math.sin(y), 0, Math.cos(y)), rn = (a, b) => a + R() * (b - a);
// ---------------------------------------------------------------- how they come in: the dead out of the earth, the cult out of the smoke of a candle
export function claw(E) {
  const G = E.game, f = E.feet(), s = E.bodyScale || 1; if (!E.pud) { E.pud = true; G.audio.playAt('S_GraveDig', f, 0.7, rn(0.9, 1.1)); } G.fx.dust(f, EARTHY, 52 * s);
  for (let i = 0; i < 3; i++) G.fx.add({ pos: V3(f.x + rn(-36, 36) * s, f.y + 8, f.z + rn(-36, 36) * s), vel: V3(rn(-190, 190), rn(230, 480), rn(-190, 190)), gravity: 1500, life: rn(0.5, 0.9), size0: rn(9, 20) * s, size1: 7, rot: rn(0, 360), rotVel: rn(-500, 500), c0: i ? [0.28, 0.21, 0.14, 1] : [0.36, 0.42, 0.22, 1], fadeOut: 0.2, tex: 'FX_Shard', kind: 'sprite' });
}
export function kindle(E) {
  const G = E.game, f = E.feet(), h = (E.puppet.heightCm || 160) * 1.02, k = E.emerge / (E.emergeDur || 1.5); if (!E.pud) { E.pud = true; G.audio.playAt('S_WickLight', f, 0.8, rn(0.92, 1.1)); }
  for (let i = 0; i < 2; i++) { const a = rn(0, 6.283), r = rn(10, 50); G.fx.add({ pos: V3(f.x + Math.cos(a) * r, f.y + rn(0, h * 0.8), f.z + Math.sin(a) * r), vel: V3(rn(-16, 16), rn(20, 80), rn(-16, 16)), drag: 0.6, life: rn(0.6, 1.0), size0: rn(50, 80), size1: rn(100, 150), rot: rn(0, 360), c0: [0.20, 0.16, 0.20, 0.55], c1: [0.24, 0.19, 0.24, 0], fadeOut: 0.6, tex: 'FX_Smoke' }); } void k;
}
// bones come apart: some of them fly
export function clatter(G, at, n = 7, v = 260) { for (let i = 0; i < n; i++) { const c = BONE[i % 3]; G.fx.add({ pos: V3(at.x + rn(-30, 30), at.y + rn(-30, 40), at.z + rn(-30, 30)), vel: V3(rn(-v, v), rn(v * 0.4, v * 1.5), rn(-v, v)), gravity: 1500, life: rn(0.5, 0.95), size0: rn(10, 24), size1: 8, rot: rn(0, 360), rotVel: rn(-700, 700), c0: [...c, 1], fadeOut: 0.2, tex: 'FX_Shard', kind: 'sprite' }); } }
// ---------------------------------------------------------------- what their marks look like
LOOKS[71] = { hit() {} };      // bones that will not stay down (TICKS, below, lights them)
LOOKS[72] = { top: 420, hit(G, H) { const P = G.player; if (P.dead) return; if (Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z) < H.radius + 20 && Math.abs(P.pos.y - 90 - H.pos.y) < 420) { P.receiveDamage(0.01, H, false, 0.5, 2.4); G.audio.playAt('S_MouChill', P.pos, 0.8, 1); } for (let i = 0; i < 10; i++) { const a = rn(0, 6.283), r = H.radius * Math.sqrt(R()); G.fx.add({ pos: V3(H.pos.x + Math.cos(a) * r, H.pos.y + rn(10, 60), H.pos.z + Math.sin(a) * r), vel: V3(0, rn(60, 160), 0), drag: 0.8, life: rn(0.5, 0.9), size0: rn(40, 70), size1: 110, rot: rn(0, 360), c0: [0.66, 0.84, 1, 0.28], c1: [0.66, 0.84, 1, 0], fadeOut: 0.6, tex: 'FX_Smoke' }); } } };
LOOKS[73] = { top: 260, hit(G, H) { const p = H.pos.clone().add(V3(0, 30, 0)); G.audio.playAt('S_PalSlam', p, 1.4, rn(0.94, 1.05)); G.fx.dust(p, [0.36, 0.30, 0.24], H.radius * 0.9); for (let i = 0; i < 12; i++) { const a = rn(0, 6.283), v = rn(140, 460); G.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * v, rn(200, 560), Math.sin(a) * v), gravity: 1500, life: rn(0.5, 1), size0: rn(14, 34), size1: 9, rot: rn(0, 360), rotVel: rn(-500, 500), c0: i % 3 ? [0.28, 0.21, 0.14, 1] : [0.45, 0.30, 0.20, 1], fadeOut: 0.2, tex: 'FX_Shard', kind: 'sprite' }); } } };
LOOKS[74] = { top: 260, hit(G, H) { const p = H.pos; G.audio.playAt('S_CenPuff', p, 0.9, rn(0.92, 1.08)); for (let i = 0; i < 12; i++) { const a = rn(0, 6.283), r = H.radius * 0.8 * Math.sqrt(R()); G.fx.add({ pos: V3(p.x + Math.cos(a) * r, p.y + rn(10, 50), p.z + Math.sin(a) * r), vel: V3(Math.cos(a) * 60, rn(10, 60), Math.sin(a) * 60), drag: 1, life: rn(1, 1.7), size0: rn(70, 110), size1: rn(160, 220), rot: rn(0, 360), c0: [0.52, 0.70, 0.34, 0.5], c1: [0.44, 0.60, 0.30, 0], fadeOut: 0.8, tex: 'FX_Smoke' }); } } };
TICKS.push({ clear() {}, tick(G, dt) { if (!G.hazards) return; for (const H of G.hazards.list) { if (H.look !== 71 || R() > dt * 26) continue; const a = rn(0, 6.283), r = 46 * Math.sqrt(R()), k = H.age / H.delay; G.fx.add({ pos: V3(H.pos.x + Math.cos(a) * r, H.pos.y + 12, H.pos.z + Math.sin(a) * r), vel: V3(-Math.cos(a) * 20, rn(40, 90) + 90 * k, -Math.sin(a) * 20), life: rn(0.4, 0.8), size0: rn(8, 15), size1: 3, c0: [0.24, 0.92, 0.44, 1], c1: [0.12, 0.7, 0.34, 0], tex: 'FX_Disc', glow: 0.45 }); } } });
// his head, on its way to you: it rolls and hops, its teeth go, green fire behind it. It bites once, or falls to pieces when it has run out of breath
const made = (pair, glow) => new THREE.Mesh(PRIM.GEOS[shapeId(pair[0], pair[1])], toonMaterial({ vcol: true, double: true, glow }));
KINDS.Skull = { glow: 120, set: { bounces: 12, bounceDamp: 0.95 }, make(Q, g, D) { Q.wheel = new THREE.Group(); g.add(Q.wheel); Q.body = made(headBone(), 0); Q.fl = made(headFire(), 1.1); for (const m of [Q.body, Q.fl]) { m.scale.setScalar(D / 46); Q.wheel.add(m); } Q.hp0 = Q.vel.y; }, turn(Q, dt) { Q.group.rotation.set(0, Math.atan2(-Q.vel.x, -Q.vel.z), 0); Q.wheel.rotation.x -= Math.hypot(Q.vel.x, Q.vel.z) / 70 * dt; },
  tick(G, Q, dt) {
    // it has eyes: for a second and a half it rolls after whoever is nearest, in a wide bend
    if (Q.age < 1.5 && Q.hostile) { const L = (G.player.dead ? [] : [G.player.pos]).concat(G.net.alivePositions ? G.net.alivePositions() : []); let P = null, bd = 2600; for (const q of L) { const d = Math.hypot(q.x - Q.pos.x, q.z - Q.pos.z); if (d < bd) { bd = d; P = q; } } if (P && bd > 90) { const a = Math.atan2(Q.vel.x, Q.vel.z), w = Math.atan2(P.x - Q.pos.x, P.z - Q.pos.z), d = Math.atan2(Math.sin(w - a), Math.cos(w - a)); if (Math.abs(d) < 1.3) { const b = a + Math.max(-0.62 * dt, Math.min(0.62 * dt, d)), l = Math.hypot(Q.vel.x, Q.vel.z); Q.vel.x = Math.sin(b) * l; Q.vel.z = Math.cos(b) * l; } } }
    if (Q.vel.y > 30 && (Q.vy0 || 0) < -30) { G.audio.playAt('S_HeadClack', Q.pos, 0.8, rn(0.92, 1.12)); G.fx.dust(Q.pos.clone().add(V3(0, -Q.radius, 0)), [0.5, 0.44, 0.36], 26); Q.vel.y = Math.min(Q.vel.y, 330); } Q.vy0 = Q.vel.y;
    Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.026) { Q.sk -= 0.026; G.fx.add({ pos: Q.pos.clone().add(V3(rn(-10, 10), rn(-8, 14), rn(-10, 10))), vel: V3(Q.vel.x * 0.12 + rn(-24, 24), rn(50, 120), Q.vel.z * 0.12 + rn(-24, 24)), life: rn(0.24, 0.42), size0: rn(50, 76), size1: 14, rot: rn(-20, 20), c0: [0.36, 1, 0.52, 1], c1: [0.12, 0.62, 0.34, 0], fadeOut: 0.4, tex: 'FX_FlameUp', glow: 1 }); }
  }, end(G, Q, at) { clatter(G, at, 9, 240); G.fx.flash(at, GHOST, 150, 0.16, true); G.audio.playAt('S_HeadCrack', at, 0.9, rn(0.94, 1.1)); } };

export function boneKin({ stance, cry, prop, floor, all, flat, side, rnd, clamp, defOf, is, later, boom, panic, knock }) {
  const face = (E, P, k) => { E.puppet.yaw3 = turn(E.puppet.yaw3 || 0, Math.atan2(P.pos.x - E.pos.x, P.pos.z - E.pos.z), k); }, feet = (E) => floor(E.game, V3(E.pos.x, E.pos.y - E.feetOffset + 60, E.pos.z));
  // one more of them that counts for nothing: it came out of a coffin, or got up again
  const extra = (G, name, at, hp = 1, o = {}) => { const d = defOf(name); if (d < 0 || G.aliveCount() > 300) return null; const K = G.spawnEnemy(d, at, false, -1, 1, hp, 0, true); if (!K) return null; K.splitChild = true; K.noLoot = true; K.noPay = true; Object.assign(K, o); const R_ = G.descent && G.descent.rule; if (R_ && R_.raisedCount && G.spawned < G.toSpawn) { G.spawned++; K.fromSpawner = true; }   /* (NOTES 607) who is raised here comes instead of one who was still to come: killing him counts */ return K; };
  // these bones get up once more: where, and how long it takes
  const again = (G, p, T, hp, from) => { const H = G.hazards.marker(p, 0, 62, T, lin(0.28, 0.95, 0.5), 71); void H; G.audio.playAt('S_RatStir', p, 0.7, rnd(0.94, 1.1)); later(G, T, () => { const Ru = G.descent && G.descent.rule; if (Ru && Ru.noRise && Ru.noRise(p)) return; if (from) from.remove = true; const K = extra(G, 'Rattler', p.clone().add(V3(0, 70, 0)), hp); if (!K) return; K.risen = true; K.emerge = K.emergeDur = 0.9; stance(K, 'grave'); G.audio.playAt('S_RatRise', p, 0.9, rnd(0.94, 1.1)); }); };
  const up = (E) => { if (E.emerge > 0.1 && E.ai !== 'Flyer') stance(E, 'grave'); };      // out of the ground with his hands first
  const K = {
    Rattler: {
      dig: claw, born: up,
      // what each of them can do besides (X.do): 1 pulls a rib out of himself from farther off and throws it; 2 goes down on all fours and gallops at you, faster than you run, for two seconds: shoot him, or step aside; 0 nothing. One at a time
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { do: R() < 0.24 ? 0 : R() < 0.5 ? 1 : 2, cd: rnd(1.2, 6), t: -1, has: 0 }); if (E.stance && E.stance.n === 'grave') stance(E, '');
        const end = (a, b) => { X.t = -1; X.cd = rnd(a, b); stance(E, ''); };
        if (X.t >= 0 && X.do === 1) {
          X.t += dt; E.stop(); face(E, C.P, dt * 9); if (E.staggerT > 0.25) { end(1.5, 3); return true; }
          if (X.t > 0.44 && X.has) { X.has = 0; const v = C.P.vel || V3(), T = C.dist / 1650; E.fireAt(V3(C.Pl.x + v.x * T * 0.45, C.Pl.y + 4, C.Pl.z + v.z * T * 0.45), 1650, 1, E.attackDamage * 0.9, 0, 'Bone', BONE[0], 1, 0); G.audio.playAt('S_RibThrow', E.pos, 0.8, rnd(0.93, 1.1)); }
          if (X.t > 0.86) end(3.8, 6.8); return true;
        }
        if (X.t >= 0) {
          X.t += dt; if (X.t < 0.34) { E.stop(); face(E, C.P, dt * 10); return true; } const to = flat(C.To); if (X.t > 2.5 || E.staggerT > 0.2 || Math.abs(C.To.y) > 220) { end(3.2, 5.6); return false; } E.moveToward(C.los ? to : C.flow(), 1.95);
          if (C.dist < 178 && Math.abs(C.To.y) < 170) { end(3.2, 5.6); E.lungeT = 0.25; E.attackCd = 1.1; C.P.receiveDamage(E.attackDamage, E, true); C.P.applyKnockback(to.multiplyScalar(300).add(V3(0, 140, 0))); G.audio.playAt('S_BoneHit', E.pos, 1, rnd(0.94, 1.1)); } return true;
        }
        X.cd -= dt; if (!X.do || X.cd > 0 || !C.los || C.dist < (X.do === 1 ? 460 : 300) || C.dist > (X.do === 1 ? 1750 : 1400) || !E.grounded || E.windup > 0 || E.staggerT > 0 || (X.do === 2 && (E.rootT > G.time || Math.abs(C.To.y) > 160))) return false;
        if (!E.myTurn(C.P, X.do === 1 ? 'rib' : 'four', X.do === 1 ? 0.30 : 0.45)) { X.cd = rnd(0.3, 0.9); return false; } X.t = 0; X.has = 1; stance(E, X.do === 1 ? 'rib' : 'four'); if (X.do === 1) G.audio.playAt('S_RibPull', E.pos, 0.7, rnd(0.94, 1.1)); else cry(E, 'S_RatTalk' + Math.floor(R() * 3), 1, 1.18); return true;
      },
      death(E) { const G = E.game, Ru = G.descent && G.descent.rule; clatter(G, E.pos, 6, 220); if (E.risen || E.elite || E.headKill || E.lastHitExplosive || E.burnT > 0 || E.gibbed || R() > 0.33) return; const p = feet(E); if (Ru && Ru.noRise && Ru.noRise(p)) return; again(G, p, rnd(2.3, 3.0), 0.55, E); },
    },
    BoneHound: {
      dig: claw,
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(0, 1.2), t: -1, h: 0, off: 0, s: R() < 0.5 ? 1 : -1 }), to = flat(C.To), d2 = Math.hypot(C.To.x, C.To.z);
        if (X.t >= 0) { X.t += dt; if (X.t < 0.34) { E.stop(); face(E, C.P, dt * 11); return true; } if (!X.go) { X.go = true; const T = 0.52, v = C.P.vel || V3(), x = C.P.pos.x + v.x * T * 0.7 - E.pos.x, z = C.P.pos.z + v.z * T * 0.7 - E.pos.z, l = Math.hypot(x, z) || 1, r = Math.min(900, l + 60) / l; E.launch(V3(x * r / T, 410, z * r / T)); E.leaping = true; E.leapHit = false; cry(E, 'S_HouJump', 0.8); } if (X.t > 1.15 || (X.t > 0.6 && E.grounded)) { X.t = -1; X.go = false; E.leaping = false; X.cd = rnd(1.0, 2.2); X.off = rnd(0.6, 1.0); stance(E, ''); return false; } if (!E.leapHit && d2 < 120 && Math.abs(C.To.y) < 130) { E.leapHit = true; C.P.receiveDamage(E.attackDamage * 1.15, E, true); C.P.applyKnockback(to.multiplyScalar(380).add(V3(0, 190, 0))); G.audio.playAt('S_HouBite', E.pos, 0.9, rnd(0.94, 1.1)); } return true; }
        X.cd -= dt; if (X.off > 0 && E.grounded && !(E.windup > 0)) { X.off -= dt; if (d2 > 620 || !C.los) X.off = 0; else { E.backing = true; E.moveToward(side(to).multiplyScalar(X.s * 0.9).addScaledVector(to, -1).normalize(), 1.1); return true; } } if (!X.h && C.los && C.dist < 1900) { X.h = 1; if (E.myTurn(C.P, 'howl', 7)) cry(E, 'S_HouHowl', 1.1, 1); }
        if (X.cd <= 0 && C.los && d2 > 250 && d2 < 700 && E.grounded && Math.abs(C.To.y) < 200 && !(E.rootT > G.time)) { if (!E.myTurn(C.P, 'pounce', 0.5)) { X.cd = rnd(0.2, 0.6); return false; } X.t = 0; X.go = false; stance(E, 'pounce'); return true; } return false;
      },
      strike(E) { const X = E.k; if (X) { X.off = rnd(0.7, 1.2); X.s = R() < 0.5 ? 1 : -1; X.cd = Math.min(X.cd, rnd(0.6, 1.4)); } E.game.audio.playAt('S_HouBite', E.pos, 0.8, rnd(0.94, 1.1)); return false; },
      death(E) { clatter(E.game, E.pos, 6, 220); },
    },
    Headpitcher: {
      dig: claw, born: up, shoot() { return true; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(1.0, 2.8), t: -1, y: 0 }); if (E.stance && E.stance.n === 'grave') stance(E, '');
        if (X.t >= 0) {
          X.t += dt; E.stop(); if (X.t < 0.86) { face(E, C.P, dt * 8); X.y = E.puppet.yaw3; }
          if (X.t > 0.34 && !X.pop) { X.pop = true; G.audio.playAt('S_HeadPop', E.pos, 0.8, rnd(0.94, 1.08)); } if (X.t > 0.98 && !X.shot) { X.shot = true; this.bowl(E, C); } if (X.t > 2.5 && !X.on) { X.on = true; G.audio.playAt('S_HeadPop', E.pos, 0.7, 0.8); }
          if (X.t > 2.75) { X.t = -1; X.cd = rnd(2.4, 3.8); stance(E, ''); } return true;
        }
        X.cd -= dt; if (X.cd <= 0 && C.los && C.dist > 260 && C.dist < 1900 && E.grounded && Math.abs(C.To.y) < 380) { if (!E.myTurn(C.P, 'bowl', 0.9)) { X.cd = rnd(0.3, 0.8); return false; } X.t = 0; X.shot = X.pop = X.on = false; stance(E, 'behead'); return true; } return false;
      },
      // it goes where you will be, more or less: along the ground, in low hops
      bowl(E, C) { const G = E.game, y = E.puppet.yaw3 || 0, s = E.bodyScale, v = C.P.vel || V3(), sp = 1400, T = C.dist / sp, tx = C.P.pos.x + v.x * T * 0.55 + rnd(-50, 50), tz = C.P.pos.z + v.z * T * 0.55 + rnd(-50, 50), from = V3(E.pos.x + Math.sin(y) * 74 * s, E.pos.y - E.feetOffset + 46 * s, E.pos.z + Math.cos(y) * 74 * s), d = flat(V3(tx - from.x, 0, tz - from.z)); G.projectiles.spawn({ hostile: true, who: 'Headpitcher (his head)', pos: from, vel: V3(d.x * sp, 60, d.z * sp), gravity: 1, damage: E.attackDamage, splash: 0, life: 2.9, kind: 'Skull', color: GHOST, radius: 24 }); G.audio.playAt('S_HeadRoll', from, 1, rnd(0.94, 1.08)); },
      death(E) { clatter(E.game, E.pos, 8, 260); },
    },
    GraveGuard: {
      dig: claw, born(E) { E.door = E.maxHealth * 1.1; up(E); },
      hurt(E, n, at, dir, head) {
        if (!(E.door > 0) || n > 1e8 || E.dotRaw || head) return n; const f = ahead(E.puppet.yaw3 || 0); if (!dir || dir.lengthSq() < 1e-6 || f.dot(flat(dir).negate()) < 0.3) return n;
        const G = E.game; E.door -= n * (E.apHit ? 1.6 : 1); E.hitMark = 'shield'; if (!(E.doorS > G.time)) { E.doorS = G.time + 0.09; G.audio.playAt('S_LidHit', at || E.pos, 0.7, rnd(0.9, 1.12)); if (at) G.fx.sparks(at.clone ? at.clone() : E.pos, flat(dir).negate(), [0.72, 0.56, 0.38], 3); } if (E.door <= 0) this.crack(E, dir); return n * 0.05;
      },
      crack(E, dir) { const G = E.game, c = E.pos; E.door = 0; E.ai = 'Walker'; E.baseSpeed *= 1.45; E.staggerT = Math.max(E.staggerT, 0.5); E.frenzyT = 5; if (knock) knock(E, 'Prop', flat(dir || V3(0, 0, 1)).multiplyScalar(240).add(V3(0, 380, 0))); G.audio.playAt('S_LidBreak', c, 1.1, 1); for (let i = 0; i < 14; i++) G.fx.add({ pos: V3(c.x + rnd(-45, 45), c.y + rnd(-60, 60), c.z + rnd(-45, 45)), vel: V3(rnd(-400, 400), rnd(160, 600), rnd(-400, 400)), gravity: 1500, life: rnd(0.7, 1.2), size0: rnd(14, 32), size1: 9, rot: rnd(0, 360), rotVel: rnd(-600, 600), c0: i % 3 ? [0.34, 0.24, 0.17, 1] : [0.24, 0.17, 0.13, 1], tex: 'FX_Shard', kind: 'sprite', fadeOut: 0.2 }); },
      think(E) { if (E.stance && E.stance.n === 'grave') stance(E, ''); return false; },
      death(E) { clatter(E.game, E.pos, 9, 280); panic(E, 700, 0.25); },
    },
    Candlehead: {
      dig: kindle, smoke: true,
      // the knife goes up, he cries out, and he runs at you faster than you run, a second and a half and no more; one after the other
      think(E, dt, C) {
        const X = E.k || (E.k = { w: rnd(2, 9), cd: rnd(1.5, 5), rush: 0 }); if ((X.w -= dt) <= 0) { X.w = rnd(7, 14); if (C.dist < 1400 && !(X.rush > 0)) cry(E, 'S_CanMutter' + Math.floor(R() * 3), 0.6); }
        if (X.rush > 0) {
          X.rush -= dt; const to = flat(C.To); if (X.rush > 1.82) { E.stop(); face(E, C.P, dt * 10); return true; } E.moveToward(C.los && Math.abs(C.To.y) < 160 ? to : C.flow(), 2.4);
          if (C.dist < 172 && Math.abs(C.To.y) < 170) { X.rush = 0; X.cd = rnd(3.4, 5.8); stance(E, ''); E.lungeT = 0.25; E.attackCd = 1.2; C.P.receiveDamage(E.attackDamage, E, true); C.P.applyKnockback(to.multiplyScalar(380).add(V3(0, 150, 0))); E.game.audio.playAt('S_Attack', E.pos, 0.8, rnd(0.95, 1.1)); return true; }
          if (X.rush <= 0 || E.staggerT > 0.2) { X.rush = 0; X.cd = rnd(3.4, 5.8); stance(E, ''); } return true;
        }
        X.cd -= dt; if (X.cd > 0 || !C.los || C.dist < 300 || C.dist > 1150 || !E.grounded || E.windup > 0 || E.staggerT > 0 || E.rootT > E.game.time) return false; if (!E.myTurn(C.P, 'zeal', 0.55)) { X.cd = rnd(0.3, 0.8); return false; }
        X.rush = 2.2; stance(E, 'zeal'); cry(E, 'S_CanRush', 1); return true;
      },
      // his own candle: shot off, it burns the others
      death(E) {
        const G = E.game, h = V3(E.pos.x, E.pos.y - E.feetOffset + (E.puppet.heightCm || 160) * 0.9, E.pos.z); G.audio.playAt('S_CanOut', h, 0.8, rnd(0.92, 1.1)); for (let i = 0; i < 4; i++) G.fx.add({ pos: h.clone(), vel: V3(rnd(-26, 26), rnd(60, 130), rnd(-26, 26)), drag: 0.5, life: rnd(0.8, 1.4), size0: 26, size1: 90, rot: rnd(0, 360), c0: [0.74, 0.70, 0.72, 0.5], c1: [0.74, 0.70, 0.72, 0], fadeOut: 0.8, tex: 'FX_Smoke' }); if (!E.headKill) return;
        G.fx.flash(h, FIRE, 260, 0.16, true); G.audio.playAt('S_WaxBurst', h, 1, rnd(0.94, 1.1)); for (let i = 0; i < 14; i++) { const a = rnd(0, 6.283), v = rnd(160, 520); G.fx.add({ pos: h.clone(), vel: V3(Math.cos(a) * v, rnd(80, 420), Math.sin(a) * v), gravity: 1300, life: rnd(0.4, 0.8), size0: rnd(12, 28), size1: 8, c0: [...WAX[i % 3], 1], c1: [1, 0.5, 0.16, 0.6], tex: 'FX_Disc', glow: 0.8 }); }
        for (const Q of G.enemies) if (Q !== E && !Q.dead && !Q.remote && !Q.isBoss && Math.hypot(Q.pos.x - E.pos.x, Q.pos.z - E.pos.z) < 270 && Math.abs(Q.pos.y - E.pos.y) < 260) { Q.takeHit(Q.maxHealth * 0.28, Q.pos, flat(Q.pos.clone().sub(E.pos)), false); if (!Q.dead && Q.applyBurn) Q.applyBurn(Q.maxHealth * 0.10, 2.5); }
      },
    },
    Chanter: {
      dig: kindle, smoke: true, shoot(E, aim) { E.fireAt(aim, 720, 0, E.attackDamage, 0, 'Orb', lin(0.35, 1, 0.55), 1, 0); return true; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(1.5, 4), t: -1, q: [] }); X.cd -= dt; X.q = X.q.filter((K) => !K.dead && !K.remove);
        if (X.t >= 0) { X.t += dt; E.stop(); face(E, C.P, dt * 4); if (E.staggerT > 0.25) { X.t = -1; X.cd = 4; stance(E, ''); return true; } if (X.t > 0.8 && !X.did) { X.did = true; this.call(E, C, X); } if (X.t > 1.6) { X.t = -1; X.cd = rnd(10, 14); stance(E, ''); } return true; }
        if (X.cd <= 0 && C.dist < 2100 && !(E.windT > 0) && E.grounded && X.q.length < 3 && !E.lastFew()) { X.t = 0; X.did = false; stance(E, 'cast'); cry(E, 'S_ChaCall', 1); return true; } return false;
      },
      call(E, C, X) { const G = E.game, n = 2, a0 = R() * 6.283; for (let i = 0; i < n; i++) { const a = a0 + i * 6.283 / n, r = rnd(300, 520), q = G.findFreeLocationNear ? G.findFreeLocationNear(V3(E.pos.x + Math.cos(a) * r, E.pos.y, E.pos.z + Math.sin(a) * r), 0, 200) : null; if (!q) continue; const p = floor(G, q); if (Math.abs(p.y - (E.pos.y - E.feetOffset)) > 260) continue; const T = 0.9 + 0.3 * i; G.hazards.marker(p, 0, 70, T, lin(0.28, 0.95, 0.5), 71); later(G, T, () => { if (E.dead) return; const K = extra(G, 'Rattler', p.clone().add(V3(0, 70, 0)), 0.8); if (!K) return; K.risen = true; K.emerge = K.emergeDur = 1.0; stance(K, 'grave'); G.audio.playAt('S_RatRise', p, 0.9, rnd(0.94, 1.1)); X.q.push(K); }); } },
      death(E) { K.Candlehead.death(E); cry(E, 'S_ChaDie', 1); panic(E, 800, 0.3); },
    },
    CenserMonk: {
      dig: kindle, smoke: true, shoot() { return true; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(1.4, 3.2), t: -1 });
        if (X.t >= 0) { X.t += dt; E.stop(); face(E, C.P, dt * 5); if (X.t > 1.3) { X.t = -1; X.cd = rnd(4.2, 6.2); stance(E, ''); } return true; }
        X.cd -= dt; if (X.cd <= 0 && C.los && C.dist < 1700 && E.grounded) { if (!E.myTurn(C.P, 'censer', 1.6)) { X.cd = rnd(0.4, 1); return false; } X.t = 0; stance(E, 'swing'); cry(E, 'S_CenSwing', 0.9); const v = C.P.vel || V3(), p = floor(G, V3(C.P.pos.x + v.x * 0.35, C.P.pos.y, C.P.pos.z + v.z * 0.35)), H = G.hazards.marker(p, E.attackDamage * 0.5, 210, 1.05, lin(0.5, 0.85, 0.25), 74); if (H) H.label = 'Censer smoke'; later(G, 1.05, () => { if (G.hazards.fire) { const F = G.hazards.fire(p, E.attackDamage * 0.35, 200, 4.5, lin(0.42, 0.72, 0.22)); if (F) F.label = 'Censer smoke'; } }); return true; } return false;
      },
      death(E) { K.Candlehead.death(E); },
    },
    Mourner: {
      tick(E) { E.ghost = true; if (E.puppet && !E.puppet.rimC) E.puppet.rimC = [0.62, 0.84, 1, 0.5]; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { a: R() * 6.283, cd: rnd(1.5, 3.5), t: -1, h: rnd(26, 60), s: R() < 0.5 ? 1 : -1 }), P = C.P, dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, d2 = Math.hypot(dx, dz) || 1, gy = G.terr && G.terr.H ? Math.max(G.terr.H(E.pos.x, E.pos.z), P.pos.y - 320) : P.pos.y - 90, want = gy + E.half + X.h, dy = want - E.pos.y; X.a += dt;
        if (X.t >= 0) { X.t += dt; E.moveToward(V3(0, clamp(dy / 200, -1, 1), 0), 0.3); face(E, P, dt * 4); if (X.t > 1.9) { X.t = -1; X.cd = rnd(3.6, 6); stance(E, ''); } return true; }
        if (E.windup > 0) return false; X.cd -= dt; if (X.cd <= 0 && d2 < 1250 && C.los) { if (!E.myTurn(P, 'wail', 1.6)) X.cd = rnd(0.4, 1); else { X.t = 0; stance(E, 'wail'); cry(E, 'S_MouWail', 1.2); const v = P.vel || V3(), p = floor(G, V3(P.pos.x + v.x * 0.4, P.pos.y, P.pos.z + v.z * 0.4)), H = G.hazards.marker(p, E.attackDamage * 0.7, 250, 1.1, lin(0.55, 0.78, 1), 72); if (H) H.label = 'Mourner’s wail'; return true; } }
        const f = V3(dx / d2, clamp(dy / 260, -0.8, 0.8), dz / d2); if (d2 > 260) { f.x += -dz / d2 * 0.45 * Math.sin(X.a * 0.8) * X.s; f.z += dx / d2 * 0.45 * Math.sin(X.a * 0.8) * X.s; } if (d2 < 165 && Math.abs(P.pos.y - E.pos.y) < 170 && E.attackCd <= 0) { E.attackCd = E.def.cd; E.windup = 0.36; E.swingAt = P; return true; } E.moveToward(f.normalize(), d2 < 120 ? 0.15 : 1); return true;
      },
      death(E) { const G = E.game; cry(E, 'S_MouGo', 1); for (let i = 0; i < 10; i++) G.fx.add({ pos: V3(E.pos.x + rnd(-30, 30), E.pos.y + rnd(-70, 70), E.pos.z + rnd(-30, 30)), vel: V3(rnd(-40, 40), rnd(50, 190), rnd(-40, 40)), drag: 0.5, life: rnd(0.8, 1.5), size0: rnd(40, 70), size1: 120, rot: rnd(0, 360), c0: [0.70, 0.86, 1, 0.45], c1: [0.70, 0.86, 1, 0], fadeOut: 0.9, tex: 'FX_Smoke' }); },
    },
    Pallbearer: {
      dig: kindle, smoke: true,
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(2, 4), t: -1, q: [], far: 0 }); X.q = X.q.filter((K) => !K.dead && !K.remove); X.cd -= dt;
        if (X.t >= 0) { X.t += dt; E.stop(); if (X.t < 0.62) { face(E, C.P, dt * 5); X.y = E.puppet.yaw3; } else E.puppet.yaw3 = X.y; if (X.t > 1.1 && !X.did) { X.did = true; this.spill(E, X); } if (X.t > 2.1) { X.t = -1; X.cd = rnd(7, 10); stance(E, ''); } return true; }
        const near = C.dist < 430, want = near || (C.dist < 1900 && X.q.length < 2); if (X.cd <= 0 && want && C.los && E.grounded && !(E.windup > 0) && !(E.staggerT > 0)) { X.t = 0; X.did = false; stance(E, 'slam'); cry(E, 'S_PalGrunt', 1.1); const a = flat(C.To), p = feet(E).addScaledVector(a, 190 * E.bodyScale); X.y = Math.atan2(a.x, a.z); X.p = p; X.H = G.hazards.marker(p, E.attackDamage, 265, 1.1, lin(1, 0.5, 0.22), 73); if (X.H) X.H.label = 'Coffin slam'; return true; } return false;
      },
      // the lid jumps open, and there they are
      spill(E, X) { const G = E.game, n = E.lastFew() ? 0 : Math.max(0, 2 - X.q.length), a = X.y || 0, c = X.p; if (!c) return; G.audio.playAt('S_CofOpen', c, 0.9, rnd(0.94, 1.06)); for (let i = 0; i < n; i++) { const s = i ? 1 : -1, p = c.clone().add(V3(Math.cos(a) * 60 * s, 0, -Math.sin(a) * 60 * s)), K = extra(G, 'Rattler', p.clone().add(V3(0, 80, 0)), 0.8); if (!K) return; K.risen = true; K.emerge = 0; K.launch(V3(Math.cos(a) * 240 * s + Math.sin(a) * 90, 430, -Math.sin(a) * 240 * s + Math.cos(a) * 90)); cry(K, 'S_RatTalk' + Math.floor(R() * 3), 0.9); X.q.push(K); } },
      strike(E, P) { const G = E.game, a = flat(P.pos.clone().sub(E.pos)); E.lungeT = 0.3; G.audio.playAt('S_PalSlam', E.pos, 0.9, rnd(1.0, 1.12)); const d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z); if (d < E.def.range * 1.3 + 50 && Math.abs(P.pos.y - E.pos.y) < 260) { P.receiveDamage(E.attackDamage, E, true); P.applyKnockback(a.multiplyScalar(620).add(V3(0, 260, 0))); } return true; },
      death(E) { const X = E.k, G = E.game; cry(E, 'S_PalDie', 1.2); if (X && X.H && X.t >= 0 && !X.did) { X.H.damage = 0; X.H.age = 99; } G.fx.dust(E.pos, [0.30, 0.26, 0.26], 160); panic(E, 1000, 0.4); },
    },
    Moneybones: { dig: claw, born: up, think(E, dt, C) { if (E.stance && E.stance.n === 'grave') stance(E, ''); if (R() < dt * 0.35 && C.dist < 1500) cry(E, 'S_MonRattle', 0.8, 1); return false; }, death(E) { clatter(E.game, E.pos, 8, 260); E.game.audio.playAt('S_MonSpill', E.pos, 1, 1); } },
  };
  for (const k of ['Rattler', 'BoneHound', 'Headpitcher', 'GraveGuard', 'Moneybones']) { K[k].hitS = 'S_BoneHit'; K[k].dieS = 'S_RatFall'; K[k].dry = true; } K.Mourner.dry = true; void all; void side; void is; void boom; return K;
}
