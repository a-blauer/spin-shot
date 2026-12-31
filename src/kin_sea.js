// (NOTES 584) What each of the seafolk does in a fight (kin.js asks it, as it does for the goblins). Everything is the host's (think) but for what a machine shows for itself (tick, the looks of the marks).
//   Finling     throws its spear, fights with its claws till it has pulled out another
//   Puffer      comes close, swells up, spines in every direction. Shot while it is swollen it flies off like a balloon that was let go, and bursts among its friends
//   Pincher     goes sideways, and what hits it from the front hits its big claw: shoot when that is open, or its eyes, or its back
//   Eel         a row of lightning along the ground
//   Jelly       drifts over you and stings whoever is under it
//   Harpooner   a hook on a rope from far away, and you are pulled to him
//   Angler      breathes in: you, and any of the small ones in front of him; then he bites. His open mouth takes double damage. A Puffer does not agree with him
//   Sharkman    round you, then in: three cuts, each at where you are by then
//   Brinewitch  makes puddles, and Finlings climb out of them
//   Hoarder     a hermit crab in a treasure chest: it runs away with it
import * as THREE from 'three';
import { lin } from './data.js';
import { LOOKS } from './floorlooks.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.random, UP = V3(0, 1, 0), WATER = [0.55, 0.85, 0.95], FOAM = [0.86, 0.97, 1], ZAP = [0.55, 0.95, 1];
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k), ahead = (y) => V3(Math.sin(y), 0, Math.cos(y));
// (NOTES 596) the same under water: bubbles, and what lies on the ground stirred up
export function bubbles(G, at, k = 1, up = 1) { const n = Math.round(11 * Math.min(2.4, k)); for (let i = 0; i < n; i++) { const a = R() * 6.283, s = (60 + 230 * R()) * Math.sqrt(k), z = 7 + 15 * R() * Math.sqrt(k); G.fx.add({ pos: V3(at.x + Math.cos(a) * 24 * k, at.y + 8, at.z + Math.sin(a) * 24 * k), vel: V3(Math.cos(a) * s, (90 + 210 * R()) * up, Math.sin(a) * s), drag: 1.6, gravity: -190, life: 0.8 + 0.9 * R(), size0: z, size1: z * 1.3, c0: [0.88, 1, 1, 0.75], c1: [0.9, 1, 1, 0], tex: 'FX_Bubble', kind: 'sprite' }); } }
const SANDY = [0.72, 0.63, 0.45];
// water thrown up: drops and a little foam, the same everywhere in this chapter
export function splash(G, at, k = 1, col = FOAM) {
  if (G.water) { bubbles(G, at, k); return; }
  const n = Math.round(9 * Math.min(2, k)); for (let i = 0; i < n; i++) { const a = R() * 6.283, s = (90 + 240 * R()) * Math.sqrt(k); G.fx.add({ pos: V3(at.x + Math.cos(a) * 24 * k, at.y + 8, at.z + Math.sin(a) * 24 * k), vel: V3(Math.cos(a) * s, (260 + 380 * R()) * Math.sqrt(k), Math.sin(a) * s), gravity: 1300, life: 0.5 + 0.35 * R(), size0: (9 + 13 * R()) * Math.sqrt(k), size1: 3, c0: [col[0], col[1], col[2], 0.95], c1: [WATER[0], WATER[1], WATER[2], 0.2], tex: 'FX_Disc', kind: 'sprite' }); }
  for (let i = 0; i < 3 + 2 * k; i++) { const a = R() * 6.283; G.fx.add({ pos: V3(at.x + Math.cos(a) * 30 * k, at.y + 12, at.z + Math.sin(a) * 30 * k), vel: V3(Math.cos(a) * 90 * k, 60 + 60 * R(), Math.sin(a) * 90 * k), gravity: 0, drag: 2, life: 0.45, size0: 40 * k, size1: 90 * k, c0: [0.86, 0.96, 1, 0.42], c1: [0.8, 0.94, 1, 0], tex: 'FX_Puff', kind: 'sprite' }); }
}
// where there is no open water near, one of them comes up through the ground all the same: a puddle spreads, boils, and out it climbs (enemies.js, instead of the earth the others throw up)
export function seep(E) {
  const G = E.game, f = E.feet(), s = E.bodyScale || 1, r = 78 * s * Math.min(1.6, Math.max(1, E.radius / 46)); if (G.water) { if (!E.pud) { E.pud = true; G.fx.dust(f, SANDY, r * 1.1); G.audio.playAt('S_SandDig', f, 0.5, 1, 0.1); } G.fx.dust(f, SANDY, r * 0.7); if (R() < 0.6) bubbles(G, f, 0.3); return; }
  if (!E.pud) { E.pud = true; const T = E.emerge + 0.9; G.fx.ground(f.clone().setY(f.y + 3), 'FX_Disc', r * 0.4, r * 1.45, [0.13, 0.17, 0.19, 0.5], T + 1.2, { c1: [0.13, 0.17, 0.19, 0.42], fadeOut: 0.4 });      /* wet stones round it; the pool itself: body3d.js poolMesh() */ G.audio.playAt('S_SeaSplash', f, 0.45, 1.25, 0.1); }
  for (let i = 0; i < 3; i++) { const a = R() * 6.283, q = r * 0.7 * Math.sqrt(R()); G.fx.add({ pos: V3(f.x + Math.cos(a) * q, f.y + 8, f.z + Math.sin(a) * q), vel: V3(Math.cos(a) * 70 * R(), 160 + 300 * R(), Math.sin(a) * 70 * R()), gravity: 1300, life: 0.4 + 0.3 * R(), size0: 9 + 14 * R(), size1: 4, c0: [FOAM[0], FOAM[1], FOAM[2], 0.95], c1: [WATER[0], WATER[1], WATER[2], 0.3], tex: 'FX_Disc', kind: 'sprite' }); }
}
// ---------------------------------------------------------------- what their marks look like when the time is up
const local = (H, P) => { const q = H.sh, dx = P.pos.x - H.pos.x, dz = P.pos.z - H.pos.z, c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [dx * c + dz * s, -dx * s + dz * c]; };      // along a lane, and across it
LOOKS[50] = { hit(G, H) { const p = H.pos.clone(); G.fx.groundZap(p, H.radius, ZAP); if (!(G.eelSay > G.time)) { G.eelSay = G.time + 0.05; G.audio.playAt('S_EelZap', p, 0.8, 0.94 + 0.12 * R(), 0.06); } } };
LOOKS[51] = { top: 330, warn(G, H) { H.mk.renderOrder = 3; }, hit(G, H) {      // the harpoon goes down its lane, the rope after it; whoever it finds comes along
  const q = H.sh, y = q.yaw, d = V3(Math.cos(y), 0, Math.sin(y)), a = H.pos.clone().addScaledVector(d, -H.radius + 40).add(V3(0, 112, 0)), L = H.radius * 2 - 40, b = a.clone().addScaledVector(d, L); G.projectiles.spawn({ hostile: true, ghost: true, pos: a.clone(), vel: d.clone().multiplyScalar(5200), gravity: 0, damage: 0, life: L / 5200, kind: 'Harpoon', radius: 9 });
  G.fx.beam(a, b, [0.62, 0.5, 0.34], 5, 0.34, true); G.audio.playAt('S_HarShot', a, 1.1, 0.96 + 0.08 * R()); G.fx.dust(a, [0.8, 0.8, 0.78], 46); const P = G.player; if (P.dead) return; const [u, w] = local(H, P); if (Math.abs(u) < H.radius + 20 && Math.abs(w) < q.w + 30 && P.pos.y < H.pos.y + 330) { P.applyKnockback(d.clone().multiplyScalar(-1150).add(V3(0, 330, 0))); G.audio.playAt('S_HarPull', P.pos, 1, 1); } } };
LOOKS[52] = { hit(G, H) {      // spines, all ways at once
  const p = H.pos.clone().add(V3(0, 90, 0)); G.audio.playAt('S_PufPop', p, 1.1, 0.96 + 0.1 * R()); splash(G, H.pos, 1.2, [0.95, 0.95, 0.75]); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + 0.1 * R(), e = (i % 3) * 0.24 - 0.10; G.projectiles.spawn({ hostile: true, ghost: true, pos: p.clone().add(V3(Math.cos(a) * 40, 0, Math.sin(a) * 40)), vel: V3(Math.cos(a), e, Math.sin(a)).multiplyScalar(H.radius / 0.2), gravity: 0.4, damage: 0, life: 0.2, kind: 'Spine', radius: 7 }); } } };
LOOKS[53] = { hit(G, H) { splash(G, H.pos, 1.6); G.audio.playAt('S_SeaSplash', H.pos, 0.9, 0.95 + 0.1 * R()); }, warn() {} };
LOOKS[54] = { top: 240, hit(G, H) { const q = H.sh, y = q ? q.yaw : 0; G.audio.playAt('S_ShaSaw', H.pos, 1, 0.94 + 0.14 * R()); for (let i = 0; i < 9; i++) { const a = y + (i / 8 * 2 - 1) * (q ? q.half : 1), p = H.pos.clone().add(V3(Math.cos(a) * H.radius * 0.8, 60 + 10 * i, Math.sin(a) * H.radius * 0.8)); G.fx.add({ pos: p, vel: V3(Math.cos(a + 1.5) * 260, 40, Math.sin(a + 1.5) * 260), gravity: 500, life: 0.28, size0: 20, size1: 4, c0: [1, 0.92, 0.86, 0.9], c1: [1, 0.7, 0.66, 0], tex: 'FX_Puff', kind: 'sprite' }); } } };
LOOKS[55] = { top: 300, hit(G, H) { const q = H.sh, y = q ? q.yaw : 0, p = H.pos.clone().add(V3(Math.cos(y) * 170, 60, Math.sin(y) * 170)); G.audio.playAt('S_AngBite', p, 1.3, 0.96 + 0.08 * R()); splash(G, p.clone().setY(H.pos.y), 1.5); G.shakeAt(p, 420); } };

export function seaKin({ stance, cry, prop, floor, all, flat, side, rnd, clamp, defOf, is, later, boom, panic }) {
  const mouth = (E, up = 100, f = 60) => { const y = E.puppet.yaw3 || 0, s = E.bodyScale; return V3(E.pos.x + Math.sin(y) * f * s, E.pos.y - E.feetOffset + up * s, E.pos.z + Math.cos(y) * f * s); };
  const face = (E, P, k) => { E.puppet.yaw3 = turn(E.puppet.yaw3 || 0, Math.atan2(P.pos.x - E.pos.x, P.pos.z - E.pos.z), k); };
  const feet = (E) => floor(E.game, V3(E.pos.x, E.pos.y - E.feetOffset + 60, E.pos.z));
  return {
    Finling: {
      think(E, dt, C) {
        const X = E.k || (E.k = { cd: rnd(0.2, 5), t: -1, has: 1, h: 0 });
        if (X.t >= 0) {
          X.t += dt; E.stop(); face(E, C.P, dt * 9);
          if (X.t > 0.44 && X.has) { X.has = 0; X.h = rnd(3.4, 5.4); prop(E, false); const v = C.P.vel || V3(), T = C.dist / 1850; E.fireAt(V3(C.Pl.x + v.x * T * 0.45, C.Pl.y + 6, C.Pl.z + v.z * T * 0.45), 1850, 1, E.attackDamage, 0, 'Spear', [0.86, 0.8, 0.66], 1, 0); E.game.audio.playAt('S_FinThrow', E.pos, 0.8, rnd(0.93, 1.1)); }
          if (X.t > 0.86) { X.t = -1; X.cd = rnd(3.6, 6); stance(E, ''); } return true;
        }
        // with the spear under his arm, straight at you, faster than you run: one after the other, not all at once
        if (X.rush > 0) {
          X.rush -= dt; const to = flat(C.To); if (X.rush > 1.15) { E.stop(); face(E, C.P, dt * 10); return true; } E.moveToward(C.los && Math.abs(C.To.y) < 160 ? to : C.flow(), 1.8);
          if (C.dist < 165 && Math.abs(C.To.y) < 170) { X.rush = 0; stance(E, ''); E.lungeT = 0.25; E.attackCd = 1.1; C.P.receiveDamage(E.attackDamage, E, true); C.P.applyKnockback(to.multiplyScalar(420).add(V3(0, 160, 0))); E.game.audio.playAt('S_FinThrow', E.pos, 0.8, 0.84); return true; }
          if (X.rush <= 0 || E.staggerT > 0.2) { X.rush = 0; stance(E, ''); } return true;
        }
        X.cd -= dt; if (!X.has && (X.h -= dt) <= 0) { X.has = 1; prop(E, true); }
        X.rc = (X.rc ?? rnd(1, 5)) - dt; if (X.has && X.rc <= 0 && C.los && C.dist > 260 && C.dist < 1050 && Math.abs(C.To.y) < 160 && E.grounded && !(E.windup > 0) && !(E.rootT > E.game.time)) { if (!E.myTurn(C.P, 'finrush', 0.42)) { X.rc = rnd(0.3, 0.9); } else { X.rc = rnd(4, 7); X.rush = 1.4; stance(E, 'rush'); cry(E, 'S_FinYell', 1); return true; } }
        if (X.has && X.cd <= 0 && C.los && C.dist > 420 && C.dist < 1900 && E.grounded && !(E.windup > 0)) { if (!E.myTurn(C.P, 'spear', 0.28)) { X.cd = rnd(0.4, 1.2); return false; } X.t = 0; stance(E, 'throw'); cry(E, 'S_FinYell', 0.7); return true; }
        return false;
      },
      death(E) { cry(E, 'S_FinDie', 0.8); },
    },
    Puffer: {
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(0, 1.2), t: -1, off: 0, s: R() < 0.5 ? 1 : -1 }); if (X.fly) return true;
        if (X.t >= 0) { X.t += dt; E.stop(); face(E, C.P, dt * 5); if (X.t >= 0.95) { X.t = -1; X.H = null; X.cd = rnd(4.5, 6.5); X.off = 2.1; stance(E, ''); } return true; }
        // he blows himself up, rolls at you like a ball, and lets his spines go where he comes to rest
        const burst = (dt0) => { X.t = 0.95 - dt0; X.b = -1; stance(E, 'puff'); if (E.stance) E.stance.t = 0.5; X.H = G.hazards.marker(feet(E), E.attackDamage * 1.25, 330, dt0, lin(1, 0.72, 0.2), 52); if (X.H) X.H.label = 'Puffer spines'; };
        if (X.b >= 0) {
          X.b += dt; const to = flat(C.To); if (X.b < 0.48) { E.stop(); face(E, C.P, dt * 9); X.dir = to; return true; } if (E.staggerT > 0.3) { X.b = -1; X.cd = rnd(2, 4); stance(E, ''); return true; }
          const a = Math.atan2(X.dir.x, X.dir.z), b = turn(a, Math.atan2(to.x, to.z), dt * 1.1); X.dir = V3(Math.sin(b), 0, Math.cos(b)); E.puppet.yaw3 = b; E.moveToward(X.dir, 2.3); if ((X.bs = (X.bs || 0) - dt) <= 0) { X.bs = 0.30; G.audio.playAt('S_PufBounce', E.pos, 0.6, rnd(0.72, 0.84)); G.fx.dust(E.feet(), [0.8, 0.86, 0.86], 34); }
          if (C.dist < 235 || X.b > 1.9 || (X.b > 0.75 && E.noProg)) { E.stop(); G.audio.playAt('S_PufSwell', E.pos, 1, 1.25); burst(0.62); } return true;
        }
        X.cd -= dt; if (X.off > 0) { X.off -= dt; const d = flat(C.To).negate(); E.moveToward(d.addScaledVector(side(d), 0.5 * X.s).normalize(), 1.15); return true; }
        if (X.cd <= 0 && C.los && C.dist > 430 && C.dist < 1350 && Math.abs(C.To.y) < 130 && E.grounded && !(E.rootT > G.time) && !(E.staggerT > 0)) { if (!E.myTurn(C.P, 'puffroll', 0.9)) { X.cd = rnd(0.3, 0.8); return false; } X.b = 0; X.dir = flat(C.To); stance(E, 'bowl'); G.audio.playAt('S_PufSwell', E.pos, 0.9, rnd(1.05, 1.15)); return true; }
        if (X.cd <= 0 && C.dist < 340 && Math.abs(C.To.y) < 190 && E.grounded) { X.t = 0; stance(E, 'puff'); G.audio.playAt('S_PufSwell', E.pos, 1, rnd(0.95, 1.08)); X.H = G.hazards.marker(feet(E), E.attackDamage * 1.25, 330, 0.95, lin(1, 0.72, 0.2), 52); if (X.H) X.H.label = 'Puffer spines'; return true; }
        return false;
      },
      // the last hit while he is swollen: the air goes out of him, and he goes with it
      hurt(E, n, at, dir) {
        const G = E.game, X = E.k; if (!X || n > 1e8) return n; if (X.fly) return 0; if (!(X.t >= 0.12 || X.b > 0.3) || n < E.health) return n; X.b = -1;
        if (X.H) { X.H.damage = 0; X.H.age = 99; X.H = null; } const d = flat(dir || V3(R() - 0.5, 0, R() - 0.5)); X.fly = { t: 0, T: rnd(1.0, 1.35), v: d.multiplyScalar(900).add(V3(0, 620, 0)), a: 0, s: R() < 0.5 ? 1 : -1 }; X.t = -1; stance(E, 'whizz'); E.collides = false; G.audio.playAt('S_PufFly', E.pos, 1.2, rnd(0.94, 1.08)); return Math.max(0, E.health - 1);
      },
      tick(E, dt) {
        const G = E.game, X = E.k; if (E.stance && E.stance.n === 'whizz' && !E.dead) { E.pfT = (E.pfT || 0) - dt; if (E.pfT <= 0) { E.pfT = 0.03; G.fx.add({ pos: E.pos.clone().add(V3((R() - 0.5) * 30, (R() - 0.5) * 30, (R() - 0.5) * 30)), vel: V3((R() - 0.5) * 120, (R() - 0.5) * 120, (R() - 0.5) * 120), gravity: -60, drag: 2, life: 0.5, size0: 26, size1: 60, c0: [0.95, 1, 0.98, 0.7], c1: [0.8, 0.95, 1, 0], tex: 'FX_Puff', kind: 'sprite' }); } }
        const F = X && X.fly; if (!F || E.dead || E.remote) return; F.t += dt; E.heldT = G.time + 0.2; E.staggerT = 0; F.a += dt * 11 * F.s; if (R() < dt * 3) F.s *= -1; const v = F.v, c = Math.cos(F.a * 0.35), s = Math.sin(F.a * 0.35), sp = 780 + 500 * F.t; const t = V3(v.x * c - v.z * s, 0, v.x * s + v.z * c).normalize(); v.x += (t.x * sp - v.x) * Math.min(1, dt * 5); v.z += (t.z * sp - v.z) * Math.min(1, dt * 5); v.y += (Math.sin(F.t * 9) * 520 - v.y) * Math.min(1, dt * 4);
        const l = v.length(), u = v.clone().divideScalar(l || 1), h = G.phys.raycast(E.pos, u, l * dt + 70); if (h) { const n = h.normal || UP; v.addScaledVector(n, -2 * v.dot(n)); G.audio.playAt('S_PufBounce', E.pos, 0.8, rnd(0.9, 1.2)); } else E.pos.addScaledVector(v, dt); E.puppet.yaw3 = (E.puppet.yaw3 || 0) + dt * 13 * F.s; const g = G.phys.raycastDown(E.pos.clone().add(V3(0, 40, 0)), 160, true); if (g && E.pos.y < g.point.y + 70) { E.pos.y = g.point.y + 70; v.y = Math.abs(v.y) + 160; }
        if (F.t > F.T) { X.fly = null; E.collides = true; E.heldT = 0; const at = E.pos.clone(), dmg = E.maxHealth * 1.6; splash(G, at, 1.4, [0.95, 0.95, 0.75]); G.fx.explosion(at, 240, lin(1, 0.85, 0.4)); G.audio.playAt('S_PufPop', at, 1.3, 0.8); for (const Q of G.enemies) if (Q !== E && !Q.dead && !Q.remote && !Q.isBoss && Q.pos.distanceTo(at) < 330) Q.takeHit(dmg * (Q.ai === 'Brute' ? 0.5 : 1), Q.pos, flat(Q.pos.clone().sub(at)), false); E.kill(G.player, false); }
      },
      death(E) { const X = E.k; if (X && X.H) { X.H.damage = 0; X.H.age = 99; } },
    },
    Pincher: {
      born(E) { E.turnK = 1.4; },
      think(E, dt, C) {
        const X = E.k || (E.k = { s: R() < 0.5 ? 1 : -1, t: rnd(1, 2.5) }); X.t -= dt; if (X.t <= 0 || E.noProg) { X.t = rnd(1.3, 2.8); X.s *= -1; }
        if (E.windup > 0 || E.lungeT > 0 || !C.los || C.dist > 1250 || C.dist < 210 || !E.grounded) return false; const to = flat(C.To), k = clamp((C.dist - 190) / 650, 0.4, 1); E.backing = true; E.moveToward(to.clone().multiplyScalar(k).addScaledVector(side(to), X.s * 0.95).normalize(), 1); return true;
      },
      hurt(E, n, at, dir, head) {
        if (n > 1e8 || E.dotRaw || head || E.windup > 0 || E.lungeT > 0 || E.staggerT > 0.3) return n; const f = ahead(E.puppet.yaw3 || 0); if (!dir || dir.lengthSq() < 1e-6 || f.dot(flat(dir).negate()) < 0.34) return n;
        const G = E.game; E.hitMark = 'shield'; if (!(E.doorS > G.time)) { E.doorS = G.time + 0.09; G.audio.playAt('S_CrabPing', at || E.pos, 0.7, rnd(0.9, 1.15)); if (at) G.fx.sparks(at.clone ? at.clone() : E.pos, flat(dir).negate(), [1, 0.85, 0.7], 3); } return n * (E.apHit ? 0.45 : 0.14);
      },
      strike(E, P) { const G = E.game; E.lungeT = 0.22; G.audio.playAt('S_CrabSnap', E.pos, 1, rnd(0.92, 1.08)); const d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z); if (d < E.def.range * 1.35 + 60 && Math.abs(P.pos.y - E.pos.y) < 190 && E.canSee(P.pos)) P.receiveDamage(E.attackDamage, E, true, 0.45, 1.1); return true; },
      death(E) { E.game.audio.playAt('S_CrabCrack', E.pos, 1, rnd(0.9, 1.1)); },
    },
    Eel: {
      shoot(E, aim, again) {
        const G = E.game; if (!again) later(G, 0.62, () => { if (E.dead || E.remove || E.staggerT > 0.15 || E.stunT > 0) return; let P = null, d = 1900; for (const Q of all(G)) { const q = Q.pos.distanceTo(E.pos); if (q < d) { d = q; P = Q; } } if (P && E.canSee(P.pos)) { face(E, P, 9); this.shoot(E, P.pos.clone(), true); } });
        const to = flat(aim.clone().sub(E.pos)), L = Math.min(1750, Math.hypot(aim.x - E.pos.x, aim.z - E.pos.z) + 300), n = Math.max(2, Math.ceil((L - 150) / 205)), y0 = E.pos.y - E.feetOffset, y1 = aim.y - 90, gid = 'eel' + (E.id || 0) + '_' + Math.round(G.time * 10); E.lungeT = 0.22; G.audio.playAt('S_EelCast', E.pos, 0.9, rnd(0.94, 1.06));
        for (let i = 0; i < n; i++) { const d = 170 + i * 205, p = floor(G, V3(E.pos.x + to.x * d, y0 + (y1 - y0) * Math.min(1, d / L) + 40, E.pos.z + to.z * d)), H = G.hazards.marker(p, E.attackDamage, 122, 0.50 + i * 0.075, lin(0.45, 0.9, 1), 50); if (H) { H.gid = gid; H.label = 'Eel lightning'; } } return true;
      },
      tick(E, dt) { if (E.dead) return; E.spT2 = (E.spT2 || 0) - dt; if (E.spT2 <= 0) { E.spT2 = 0.10 + 0.5 * R(); const y = E.pos.y - E.feetOffset + (30 + 120 * R()) * E.bodyScale, a = R() * 6.283, p = V3(E.pos.x + Math.cos(a) * 24, y, E.pos.z + Math.sin(a) * 24); E.game.fx.add({ pos: p, vel: V3(Math.cos(a) * 60, 40, Math.sin(a) * 60), gravity: 0, life: 0.12, size0: 26, size1: 8, rot: R() * 360, c0: [0.7, 0.97, 1, 1], c1: [0.3, 0.8, 1, 0], tex: 'FX_Spark', kind: 'add', glow: 2 }); } },
      death(E) { const G = E.game; cry(E, 'S_EelDie', 0.9); G.fx.glowAt(E.pos, ZAP, 160, 0.2); },
    },
    Jelly: {
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { st: 0.4, a: R() * 6.283, h: rnd(210, 290) }), P = C.P, g = E.puppet.gait, b = g && g.beat ? g.beat() : 0.5, dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, d2 = Math.hypot(dx, dz), up = d2 < 900 ? X.h * (d2 < 260 ? 0.72 : 1) : X.h + 120, dy = P.pos.y - 90 + up - E.pos.y, f = V3(dx, clamp(dy, -400, 400) * (d2 > 500 ? 0.6 : 1.4), dz); X.a += dt; if (d2 > 220) { f.x += -dz / d2 * 160 * Math.sin(X.a * 0.9); f.z += dx / d2 * 160 * Math.sin(X.a * 0.9); }
        E.moveToward(f.normalize(), (0.35 + 1.25 * b) * (d2 < 120 ? 0.35 : 1)); const on = d2 < 175 && E.pos.y > P.pos.y - 60 && E.pos.y < P.pos.y + 420; if (on) stance(E, 'sting'); else if (d2 > 230) stance(E, '');
        X.st -= dt; if (on && X.st <= 0) { X.st = 0.75; P.receiveDamage(E.attackDamage, E, true, 0.35, 1.0); G.audio.playAt('S_JelSting', P.pos, 0.9, rnd(0.94, 1.08)); for (let i = 0; i < 3; i++) G.fx.beam(E.pos.clone().add(V3(rnd(-40, 40), -40, rnd(-40, 40))), P.pos.clone().add(V3(rnd(-24, 24), rnd(-30, 30), rnd(-24, 24))), [0.9, 0.6, 1], 7, 0.14); } return true;
      },
      death(E) { const G = E.game; G.audio.playAt('S_JelPop', E.pos, 0.9, rnd(0.92, 1.1)); splash(G, E.pos, 0.9, [0.9, 0.8, 1]); },
    },
    Harpooner: {
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(1.2, 3), t: -1, s: R() < 0.5 ? 1 : -1, w: 0 });
        if (X.t >= 0) {
          X.t += dt; E.stop(); E.puppet.yaw3 = turn(E.puppet.yaw3 || 0, X.y, dt * 14); if (X.t > 0.93 && !X.shot) { X.shot = true; prop(E, false); stance(E, 'shot'); }
          if (X.t > 1.6) { X.t = -1; X.H = null; X.cd = rnd(3.2, 4.8); stance(E, ''); } return true;
        }
        X.cd -= dt; if (X.cd < 1.4) prop(E, true); const to = flat(C.To);
        if (X.cd <= 0 && C.los && C.dist > 330 && C.dist < 2200 && E.grounded && Math.abs(C.To.y) < 420) {
          if (!E.myTurn(C.P, 'harpoon', 1.4)) { X.cd = rnd(0.3, 0.9); return false; } const L = Math.min(2300, Math.hypot(C.To.x, C.To.z) + 420), a = V3(E.pos.x + to.x * 60, E.pos.y, E.pos.z + to.z * 60), m = floor(G, V3(a.x + to.x * L / 2, C.P.pos.y - 40, a.z + to.z * L / 2)); m.y = C.P.pos.y - 88; X.t = 0; X.shot = false; X.y = Math.atan2(to.x, to.z); stance(E, 'aim'); G.audio.playAt('S_HarAim', E.pos, 1, rnd(0.95, 1.05));
          X.H = G.hazards.marker(m, E.attackDamage, L / 2, 0.95, lin(1, 0.42, 0.25), 51, { kind: 1, w: 52, yaw: Math.atan2(to.z, to.x), dir: 1 }); if (X.H) X.H.label = 'Harpoon'; return true;
        }
        if (!C.los || C.dist > 1500) return false; if (C.dist < 260 && E.attackCd <= 0) return false;      // close by he uses his claw
        X.w -= dt; if (X.w <= 0 || E.noProg) { X.w = rnd(1.2, 2.6); X.s = R() < 0.35 ? 0 : R() < 0.5 ? 1 : -1; } if (C.dist < 620) { E.backing = true; E.moveToward(to.clone().negate().addScaledVector(side(to), 0.5 * (X.s || 1)).normalize(), 0.85); } else if (X.s) { E.backing = true; E.moveToward(side(to).multiplyScalar(X.s).addScaledVector(to, 0.25).normalize(), 0.7); } else E.stop(); return true;
      },
      death(E) { const X = E.k; cry(E, 'S_HarDie', 0.9); if (X && X.H && !X.shot) { X.H.damage = 0; X.H.age = 99; } },
    },
    Angler: {
      born(E) { E.turnK = 2; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(2.5, 5), t: -1, eat: [] }), P = C.P;
        if (X.t >= 0) {
          X.t += dt; E.stop(); if (X.t < 1.75) face(E, P, dt * 1.5); const M = mouth(E, 104, 70), f = ahead(E.puppet.yaw3 || 0);
          if (X.t > 0.4 && X.t < 1.7 && X.eat.length < 2) for (const K of G.enemies) { if (K === E || K.dead || K.remote || K.isBoss || K.elite || K.eaten || K.heldT > G.time || !(is(K, 'Finling') || is(K, 'Puffer')) || (K.k && K.k.fly)) continue; const q = flat(K.pos.clone().sub(E.pos)), d = K.pos.distanceTo(M); if (d < 620 && d > 60 && q.dot(f) > 0.90 && Math.abs(K.pos.y - M.y) < 220) { K.eaten = true; K.collides = false; stance(K, 'toss'); cry(K, 'S_FinDie', 0.9, 1.3); X.eat.push({ K, t: 0, a: K.pos.clone(), T: 0.25 + d / 1500 }); break; } }
          for (let i = X.eat.length - 1; i >= 0; i--) { const Q = X.eat[i], K = Q.K; if (K.dead) { X.eat.splice(i, 1); continue; } Q.t += dt; const u = Math.min(1, Q.t / Q.T), k = u * u; K.heldT = G.time + 0.2; K.pos.lerpVectors(Q.a, M, k).add(V3(0, 60 * Math.sin(u * Math.PI), 0)); if (u >= 1) { X.eat.splice(i, 1); this.swallow(E, K); } }
          if (X.t >= 1.6 && !X.H) { const p = feet(E); X.H = G.hazards.marker(p, E.attackDamage * 1.35, 350, 0.55, lin(1, 0.4, 0.25), 55, { kind: 2, half: 0.72, yaw: Math.PI / 2 - (E.puppet.yaw3 || 0), dir: 1 }); if (X.H) X.H.label = 'Angler bite'; }
          if (X.t > 2.15 && E.stance && E.stance.n === 'gulp') { stance(E, 'bite'); const d = flat(P.pos.clone().sub(E.pos)); if (Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z) < 370 && d.dot(f) > 0.72) P.applyKnockback(d.multiplyScalar(620).add(V3(0, 330, 0))); }
          if (X.t > 2.75) { X.t = -1; X.H = null; X.cd = rnd(7, 10); stance(E, ''); this.spit(X); } return true;
        }
        X.cd -= dt; if (X.cd <= 0 && C.los && C.dist > 330 && C.dist < 1100 && Math.abs(C.To.y) < 260 && E.grounded && !(E.windup > 0)) { if (!E.myTurn(P, 'gulp', 2.6)) { X.cd = rnd(0.5, 1.5); return false; } X.t = 0; X.H = null; stance(E, 'gulp'); G.audio.playAt('S_AngGulp', E.pos, 1.3, rnd(0.96, 1.04)); return true; }
        return false;
      },
      spit(X) { for (const Q of X.eat) if (!Q.K.dead) { Q.K.eaten = false; Q.K.collides = true; Q.K.heldT = 0; stance(Q.K, ''); } X.eat.length = 0; },
      swallow(E, K) { const G = E.game, puf = is(K, 'Puffer'); K.kill(G.player, false); if (puf) { const at = mouth(E, 100, 20); later(G, 0.45, () => { if (E.dead) return; splash(G, at, 1.8, [0.95, 0.95, 0.75]); G.fx.explosion(at, 260, lin(1, 0.85, 0.4)); G.audio.playAt('S_PufPop', at, 1.4, 0.7); cry(E, 'S_AngBurp', 1.2, 0.9); E.takeHit(E.maxHealth * 0.4, E.pos, V3(0, 1, 0), false); if (!E.dead) { E.staggerT = Math.max(E.staggerT || 0, 1.1); } }); } else { E.health = Math.min(E.maxHealth, E.health + E.maxHealth * 0.10); cry(E, 'S_AngBurp', 0.9, 1); } },
      // everyone sees and feels the pull for himself
      tick(E, dt) {
        const S = E.stance; if (!S || S.n !== 'gulp' || E.dead || S.t < 0.35 || S.t > 1.95) return; const G = E.game, M = mouth(E, 104, 70), f = ahead(E.puppet.yaw3 || 0), P = G.player; E.gpT = (E.gpT || 0) - dt;
        if (E.gpT <= 0) { E.gpT = 0.022; const a = (R() - 0.5) * 0.9, d = 360 + 620 * R(), c = Math.cos(a), s = Math.sin(a), q = V3(M.x + (f.x * c - f.z * s) * d, M.y + (R() - 0.35) * 190, M.z + (f.x * s + f.z * c) * d), v = M.clone().sub(q); G.fx.add({ pos: q, vel: v.multiplyScalar(2.4), gravity: 0, life: 0.40, mode: 'streak', size0: 9 + 9 * R(), size1: 4, stretch: 9, c0: [0.86, 0.97, 1, 0], c1: [0.8, 0.95, 1, 0.75], tex: 'FX_Puff', kind: 'sprite' }); }
        if (P.dead) return; const q = V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z), l = q.length(); if (l > 1100 || l < 130 || Math.abs(P.pos.y - E.pos.y) > 260 || q.dot(f) / l < 0.80) return; const k = 1750 * Math.min(1, (S.t - 0.35) / 0.3) * dt / l; P.vel.x -= q.x * k; P.vel.z -= q.z * k;
      },
      hurt(E, n, at, dir) { const S = E.stance; if (!S || S.n !== 'gulp' || n > 1e8 || !dir || E.dotRaw) return n; const f = ahead(E.puppet.yaw3 || 0); if (S.t < 0.3 || f.dot(flat(dir).negate()) < 0.6 || (at && at.y < E.pos.y - E.feetOffset + 60 * E.bodyScale)) return n; E.hitMark = 'crit'; return n * 2; },
      death(E) { const X = E.k; cry(E, 'S_AngDie', 1.2); if (X) { this.spit(X); if (X.H) { X.H.damage = 0; X.H.age = 99; } } panic(E, 1000, 0.4); },
    },
    Sharkman: {
      born(E) { E.turnK = 1.5; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(1, 2.5), s: R() < 0.5 ? 1 : -1, n: 0, t: 0, go: 0 }), P = C.P, to = flat(C.To), d2 = Math.hypot(C.To.x, C.To.z);
        if (X.n > 0) {      // the cuts
          X.t += dt; if (X.t < 0.40) face(E, P, dt * 7); if (X.t < 0.46) { if (d2 > 190) E.moveToward(to, 0.75); else E.stop(); } else E.stop();
          if (X.t > 0.86) { X.n--; X.H = null; if (X.n > 0) this.cut(E, P, X); else { stance(E, ''); X.cd = rnd(2.4, 3.8); X.s = R() < 0.5 ? 1 : -1; } } return true;
        }
        if (X.go > 0) { X.go -= dt; E.moveToward(C.los && Math.abs(C.To.y) < 160 ? to : C.flow(), 1.55); if (d2 < 275 && Math.abs(C.To.y) < 180) { X.go = 0; X.n = E.health < E.maxHealth * 0.4 ? 4 : 3; this.cut(E, P, X); return true; } if (X.go <= 0) { stance(E, ''); X.cd = rnd(0.8, 1.6); } return true; }
        X.cd -= dt; if (X.cd <= 0 && C.los && d2 < 1500 && E.grounded) { if (!E.myTurn(P, 'shark', 1.2)) { X.cd = rnd(0.3, 0.8); } else { X.go = 2.4; stance(E, 'charge'); cry(E, 'S_ShaGrowl', 1); return true; } }
        if (C.los && d2 < 1100) { const n = side(to).multiplyScalar(X.s), k = clamp((d2 - 720) / 300, -1, 1); if (E.noProg) X.s *= -1; E.backing = true; E.moveToward(n.addScaledVector(to, k * 0.9).normalize(), 0.95); return true; } return false;
      },
      cut(E, P, X) { const G = E.game, a = flat(P.pos.clone().sub(E.pos)), b = !(E.stance && E.stance.n === 'saw'); E.stance = { n: b ? 'saw' : 'sawb', t: 0 }; X.t = 0; const p = feet(E).addScaledVector(a, 30); X.H = G.hazards.marker(p, E.attackDamage, 300, 0.46, lin(1, 0.4, 0.25), 54, { kind: 2, half: 1.0, yaw: Math.atan2(a.z, a.x), dir: b ? 1 : -1 }); if (X.H) X.H.label = 'Shark cut'; },
      death(E) { const X = E.k; cry(E, 'S_ShaDie', 1.1); if (X && X.H) { X.H.damage = 0; X.H.age = 99; } panic(E, 900, 0.35); },
    },
    Brinewitch: {
      shoot(E, aim) { E.fireAt(aim, 700, 0, E.attackDamage, 0, 'Orb', lin(0.3, 0.9, 0.85), 1, 0); return true; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(1.5, 4), t: -1, q: [] }); X.cd -= dt; X.q = X.q.filter((K) => !K.dead && !K.remove);
        if (X.t >= 0) { X.t += dt; E.stop(); face(E, C.P, dt * 4); if (E.staggerT > 0.25) { X.t = -1; X.cd = 4; stance(E, ''); return true; } if (X.t > 0.7 && !X.did) { X.did = true; this.pools(E, C, X); } if (X.t > 1.35) { X.t = -1; X.cd = rnd(9, 12.5); stance(E, ''); } return true; }
        if (X.cd <= 0 && C.dist < 2100 && !(E.windT > 0) && E.grounded && X.q.length < 3 && !E.lastFew()) { X.t = 0; X.did = false; stance(E, 'cast'); cry(E, 'S_BriCast', 1); return true; } return false;
      },
      pools(E, C, X) {
        const G = E.game, d = defOf('Finling'), n = 2 + (R() < 0.5 ? 1 : 0), a0 = R() * 6.283; if (d < 0) return; for (let i = 0; i < n; i++) { const a = a0 + i * 6.283 / n, r = rnd(330, 560), q = G.findFreeLocationNear ? G.findFreeLocationNear(V3(C.P.pos.x + Math.cos(a) * r, C.P.pos.y, C.P.pos.z + Math.sin(a) * r), 0, 200) : null; if (!q) continue; const p = floor(G, q), T = 1.7 + 0.35 * i; if (Math.abs(p.y - (C.P.pos.y - 90)) > 260) continue; const H = G.hazards.marker(p, 0, 105, T, lin(0.25, 0.75, 0.9), 53); void H; G.audio.playAt('S_BriPool', p, 0.8, rnd(0.94, 1.06));
          later(G, T, () => { if (E.dead) return; splash(G, p, 1.5); G.audio.playAt('S_SeaSplash', p, 0.9, rnd(0.95, 1.1)); const K = G.spawnEnemy(d, p.clone().add(V3(0, 70, 0)), false, -1, 1, 0.8, 0, true); if (!K) return; K.splitChild = true; K.noLoot = true; K.noPay = true; K.emerge = 0; K.launch(V3(rnd(-80, 80), 560, rnd(-80, 80))); X.q.push(K); }); }
      },
      death(E) { cry(E, 'S_BriDie', 1); panic(E, 800, 0.3); },
    },
    Hoarder: { think(E, dt, C) { if (R() < dt * 0.35 && C.dist < 1500) cry(E, 'S_HoaRattle', 0.8, 1); return false; }, death(E) { E.game.audio.playAt('S_CrabCrack', E.pos, 1, 1); } },
  };
  void boom; void all;
}
