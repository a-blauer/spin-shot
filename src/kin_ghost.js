// (NOTES 609) What the guests of the winter ball do in a fight (kin.js asks it, as it does for the others). It is a masked ball, and they are the people you have just killed on the other side of the mirror (rules_mirror.js).
// All of them keep time (waltz.js): they go fast on the first beat of the bar, slow and turning on the other two, and in curves; while they are far off they turn as they come, near you they look at you.
//   Belle      dances with a Beau, round and round, until somebody comes near or shoots. Her fan is sharp; and she throws kisses that come after you, slowly
//   Beau       a rapier: on the first beat he is suddenly where you were. Step aside
//   Footman    throws his tray; it comes round and back to him, and he waits for it
//   Duchess    has a ship on her head, and its guns work: four balls, one after the other, each to where you are by then. Close to, she turns, and her skirts are as good as a wall
//   Portrait   has come out of his frame as far as the belt, and floats about in it. A goblet, now and then
import * as THREE from 'three';
import { WALTZ } from './waltz.js';
import { lin } from './data.js';
import { LOOKS } from './floorlooks.js';
import { KINDS } from './flykinds.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { kissShape, trayShape, gobletShape, shotShape } from './props_ghosts.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.random, TAU = Math.PI * 2, rn = (a, b) => a + R() * (b - a), PALE = [0.62, 0.94, 1], ROSE = [1, 0.62, 0.80];
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k), made = (pair, glow) => new THREE.Mesh(PRIM.GEOS[shapeId(pair[0], pair[1])], toonMaterial({ vcol: true, double: true, glow }));
// light that comes off them: motes that go up
export const motes = (G, p, n = 10, r = 50, v = 120, c = PALE) => { for (let i = 0; i < n; i++) { const a = rn(0, TAU), q = r * Math.sqrt(R()); G.fx.add({ pos: V3(p.x + Math.cos(a) * q, p.y + rn(-60, 70), p.z + Math.sin(a) * q), vel: V3(rn(-30, 30), rn(v * 0.4, v * 1.5), rn(-30, 30)), drag: 0.5, life: rn(0.6, 1.3), size0: rn(6, 13), size1: 3, c0: [...c, 1], c1: [...c, 0], fadeIn: 0.05, fadeOut: 0.5, tex: 'FX_Disc', glow: 0.8 }); } };
const who = (G) => (G.player.dead ? [] : [G.player.pos]).concat(G.net.alivePositions ? G.net.alivePositions() : []);
// ---------------------------------------------------------------- what they throw
KINDS.Kiss = { glow: 90, set: {}, make(Q, g, D) { Q.body = made(kissShape(), 0.72); Q.body.scale.setScalar(D / 46); g.add(Q.body); }, turn(Q) { Q.group.rotation.set(0, Math.atan2(-Q.vel.x, -Q.vel.z), 0.16 * Math.sin(Q.age * 7)); const s = 1 + 0.12 * Math.sin(Q.age * 9); Q.body.scale.setScalar(Q.radius * 2 / 46 * s); },
  tick(G, Q, dt) {
    if (Q.hostile && Q.age < 4) { let P = null, bd = 3000; for (const q of who(G)) { const d = q.distanceTo(Q.pos); if (d < bd) { bd = d; P = q; } } if (P && bd > 60) { const sp = Q.vel.length(), to = P.clone().sub(Q.pos).setLength(sp), k = 1 - Math.exp(-dt * 1.15); Q.vel.lerp(to, k).setLength(sp); } }
    Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.05) { Q.sk -= 0.05; G.fx.add({ pos: Q.pos.clone().add(V3(rn(-12, 12), rn(-10, 10), rn(-12, 12))), vel: V3(rn(-14, 14), rn(8, 46), rn(-14, 14)), life: rn(0.5, 0.9), size0: rn(5, 10), size1: 2, c0: [...ROSE, 1], c1: [...PALE, 0], fadeOut: 0.5, tex: 'FX_Disc', glow: 0.8 }); }
  }, end(G, Q, at) { motes(G, at, 12, 34, 120, ROSE); G.fx.flash(at, ROSE, 110, 0.14, true); G.audio.playAt('S_KissHit', at, 0.9, rn(0.95, 1.08)); } };
// the tray: out to where its first speed says, round in a bend, and back to where it came from
export const TRAY_T = 1.62;
KINDS.Tray = { glow: 0, set: { through: 'S_TrayHit' }, make(Q, g, D) { Q.body = made(trayShape(), 0.12); Q.body.scale.setScalar(D / 62); g.add(Q.body); Q.p0 = Q.pos.clone(); Q.L = Q.vel.length(); Q.d = Q.vel.clone().divideScalar(Q.L || 1); Q.sd = V3(-Q.d.z, 0, Q.d.x).normalize(); }, turn(Q, dt) { Q.group.rotation.y += dt * 15; Q.group.rotation.x = 0.10 * Math.sin(Q.age * 6); },
  at(Q, t) { const u = Math.min(1, t / TRAY_T), s = Math.sin(u * Math.PI), b = 0.20 * Math.sin(u * TAU); return Q.p0.clone().addScaledVector(Q.d, Q.L * s).addScaledVector(Q.sd, Q.L * b); },
  tick(G, Q, dt) { const n = this.at(Q, Q.age + dt); Q.vel.copy(n.sub(Q.pos)).divideScalar(Math.max(dt, 1e-3)); if (Q.age >= TRAY_T - dt) { Q.back = true; Q.age = Q.life; } Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.03) { Q.sk -= 0.03; G.fx.add({ pos: Q.pos.clone(), vel: V3(), life: 0.24, size0: 30, size1: 8, c0: [0.7, 0.9, 1, 0.34], c1: [0.7, 0.9, 1, 0], tex: 'FX_Glow', glow: 0.4 }); } },
  end(G, Q, at) { if (Q.back) { G.audio.playAt('S_TrayCatch', at, 0.8, rn(0.96, 1.05)); return; } G.audio.playAt('S_TrayClang', at, 1, rn(0.94, 1.06)); G.fx.sparks(at, V3(0, 1, 0), [0.8, 0.95, 1], 8); motes(G, at, 8, 30, 90); } };
KINDS.Goblet = { glow: 0, set: {}, make(Q, g, D) { Q.body = made(gobletShape(), 0.1); Q.body.scale.setScalar(D / 34); g.add(Q.body); }, turn(Q, dt) { Q.group.rotation.x += 9 * dt; Q.group.rotation.z += 3.4 * dt; }, tick(G, Q, dt) { Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.045) { Q.sk -= 0.045; G.fx.add({ pos: Q.pos.clone(), vel: V3(rn(-40, 40), rn(-20, 40), rn(-40, 40)), gravity: 900, life: rn(0.3, 0.5), size0: rn(6, 11), size1: 5, c0: [0.72, 0.16, 0.26, 1], c1: [0.6, 0.1, 0.2, 0.4], tex: 'FX_Disc', kind: 'sprite' }); } }, end(G, Q, at) { G.audio.playAt('S_GobletHit', at, 0.8, rn(0.94, 1.08)); for (let i = 0; i < 9; i++) G.fx.add({ pos: at.clone(), vel: V3(rn(-220, 220), rn(60, 300), rn(-220, 220)), gravity: 1100, life: rn(0.3, 0.6), size0: rn(8, 15), size1: 6, c0: [0.72, 0.16, 0.26, 1], c1: [0.6, 0.1, 0.2, 0.3], tex: 'FX_Disc', kind: 'sprite' }); } };
// what comes out of her ship: it is only seen; the mark on the floor does the damage
KINDS.Broadside = { glow: 0, set: { looks: true }, make(Q, g, D) { Q.body = made(shotShape(), 0); Q.body.scale.setScalar(D / 40); g.add(Q.body); }, turn(Q, dt) { Q.group.rotation.x += 6 * dt; }, tick(G, Q, dt) { Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.03) { Q.sk -= 0.03; G.fx.add({ pos: Q.pos.clone(), vel: V3(rn(-10, 10), rn(0, 20), rn(-10, 10)), life: rn(0.3, 0.5), size0: 22, size1: 52, rot: rn(0, 360), c0: [0.80, 0.90, 0.96, 0.34], c1: [0.8, 0.9, 0.96, 0], fadeOut: 0.5, tex: 'FX_Smoke' }); } }, end() {} };
// ---------------------------------------------------------------- what their marks look like when they go off
LOOKS[88] = { top: 260, hit(G, H) { const p = H.pos.clone().add(V3(0, 24, 0)); G.audio.playAt('S_ShotLand', p, 1, rn(0.94, 1.08)); G.fx.dust(p, [0.66, 0.74, 0.80], H.radius * 0.9); for (let i = 0; i < 11; i++) { const a = rn(0, TAU), v = rn(120, 420); G.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * v, rn(180, 520), Math.sin(a) * v), gravity: 1500, life: rn(0.45, 0.85), size0: rn(12, 26), size1: 8, rot: rn(0, 360), rotVel: rn(-500, 500), c0: i % 3 ? [0.60, 0.70, 0.78, 1] : [0.36, 0.42, 0.50, 1], fadeOut: 0.2, tex: 'FX_Shard', kind: 'sprite' }); } } };
LOOKS[89] = { top: 240, hit(G, H) { const p = H.pos; G.audio.playAt('S_SkirtWhirl', p, 1.1, rn(0.95, 1.05)); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = H.radius * 0.72; G.fx.add({ pos: V3(p.x + Math.cos(a) * r, p.y + rn(20, 70), p.z + Math.sin(a) * r), vel: V3(-Math.sin(a) * 420, rn(20, 90), Math.cos(a) * 420), drag: 2.2, life: rn(0.3, 0.55), size0: rn(20, 34), size1: 12, c0: [...PALE, 0.8], c1: [...PALE, 0], fadeOut: 0.5, tex: 'FX_Disc', glow: 0.5 }); } } };

export function ghostKin({ stance, cry, floor, flat, side, rnd, clamp, later }) {
  const face = (E, P, k) => { E.puppet.yaw3 = turn(E.puppet.yaw3 || 0, Math.atan2(P.pos.x - E.pos.x, P.pos.z - E.pos.z), k); }, feet = (E) => floor(E.game, V3(E.pos.x, E.pos.y - E.feetOffset + 60, E.pos.z)), fresh = () => ({ cd: rnd(1, 3.4), t: -1, s: R() < 0.5 ? 1 : -1, n: Math.floor(R() * 4), sp: 0 });
  // how they come: fast on the first beat, slow on the other two, one bar this way, one bar that. k: how fast they are altogether
  const glide = (E, dt, C, k = 1, near = 620) => {
    const X = E.k, a = WALTZ.u * 3, q = a < 1 ? 1.9 - 0.7 * a : 0.66, to = C.los && Math.abs(C.To.y) < 220 ? flat(C.To) : C.flow(), w = ((WALTZ.n + X.n) % 2 ? 1 : -1) * X.s * (C.dist > near ? 0.62 : 0.30), d = to.clone().addScaledVector(side(to), w).normalize(); E.moveToward(d, k * q);
    if (C.dist > near * 1.5 && E.grounded) { X.sp = (X.sp + dt * TAU / (WALTZ.bar * 1.5) * X.s) % TAU; E.turnTo = Math.atan2(d.x, d.z) + X.sp; } else { X.sp = 0; E.turnTo = Math.atan2(C.To.x, C.To.z); } return true;
  };
  // two who dance: round each other, and along a line the level has for them (rule.danceAt). Over when somebody comes near, or one of them is hurt
  const apart = (E) => { const D = E.dance; if (!D) return; E.dance = null; const m = D.m; E.attackCd = Math.max(E.attackCd || 0, rnd(0.3, 0.9)); if (m && m.dance) { m.dance = null; m.attackCd = Math.max(m.attackCd || 0, rnd(0.5, 1.2)); } };
  const dance = (E, dt, C) => {
    const D = E.dance, G = E.game, Ru = G.descent && G.descent.rule, m = D.m; if (!Ru || !Ru.danceAt || !m || m.dead || m.remove || E.health < E.maxHealth || m.health < m.maxHealth || G.time > D.end || (C.dist < 940 && C.los) || C.dist < 520 || E.staggerT > 0) { apart(E); return false; }
    const at = Ru.danceAt(D.i, D.a0 + WALTZ.t * D.v), a = WALTZ.t * TAU / (WALTZ.bar * 2) * D.s + (D.lead ? 0 : Math.PI), px = at.x + Math.cos(a) * 43, pz = at.z + Math.sin(a) * 43, dx = px - E.pos.x, dz = pz - E.pos.z, far = Math.hypot(dx, dz);
    if (far > 150) { E.moveToward(V3(dx / far, 0, dz / far), far > 500 ? 1.3 : 0.9); E.turnTo = Math.atan2(dx, dz); return true; } const k = 9; E.vel.x = clamp(dx * k, -420, 420); E.vel.z = clamp(dz * k, -420, 420); E.turnTo = Math.atan2(m.pos.x - E.pos.x, m.pos.z - E.pos.z); E.danced = true; return true;
  };
  const K = {
    Belle: {
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = fresh()); if (E.dance && dance(E, dt, C)) return true; X.cd -= dt;
        if (X.t >= 0) { X.t += dt; E.stop(); face(E, C.P, dt * 8); E.turnTo = E.puppet.yaw3; if (E.staggerT > 0.25) { X.t = -1; X.cd = rnd(2, 4); stance(E, ''); return true; }
          if (X.t > 0.62 && !X.did) { X.did = true; const y = E.puppet.yaw3, h = (E.puppet.heightCm || 190) * 0.80, from = V3(E.pos.x + Math.sin(y) * 46, E.pos.y - E.feetOffset + h, E.pos.z + Math.cos(y) * 46), d = C.P.pos.clone().sub(from).normalize(); G.projectiles.spawn({ hostile: true, who: 'Belle (a kiss)', pos: from, vel: d.multiplyScalar(560), damage: E.attackDamage * 0.9, life: 5, kind: 'Kiss', color: ROSE, radius: 24, slow: 0.35 }); G.audio.playAt('S_KissBlow', from, 1, rnd(0.95, 1.08)); } if (X.t > 1.05) { X.t = -1; X.cd = rnd(5, 8); stance(E, ''); } return true; }
        if (X.cd <= 0 && C.los && C.dist > 420 && C.dist < 1500 && E.grounded && !(E.windup > 0) && !(E.staggerT > 0)) { if (!E.myTurn(C.P, 'kiss', 1.3)) { X.cd = rnd(0.4, 1); return false; } X.t = 0; X.did = false; stance(E, 'kiss'); cry(E, 'S_BelleLaugh' + Math.floor(R() * 3), 0.9); return true; }
        return C.dist > E.def.range * 1.15 && !(E.windup > 0) && !(E.staggerT > 0) ? glide(E, dt, C) : false;
      },
      strike(E) { E.game.audio.playAt('S_FanCut', E.pos, 0.9, rnd(0.94, 1.1)); return false; },
    },
    Beau: {
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = fresh()); if (E.dance && dance(E, dt, C)) return true; X.cd -= dt;
        if (X.t >= 0) {
          X.t += dt; if (X.t < 0.34) { E.stop(); face(E, C.P, dt * 9); X.y = E.puppet.yaw3; E.turnTo = X.y; if (E.staggerT > 0.25) { X.t = -1; X.cd = rnd(1.6, 3); stance(E, ''); } return true; } E.puppet.yaw3 = E.turnTo = X.y;
          if (X.t > 0.38 && X.t < 0.60) { const f = V3(Math.sin(X.y), 0, Math.cos(X.y)); if (!X.did) { X.did = true; X.hit = false; G.audio.playAt('S_RapierLunge', E.pos, 1, rnd(0.95, 1.08)); } E.moveToward(f, 1650 / Math.max(200, E.speed || E.baseSpeed || 500)); const q = C.P.pos.clone().sub(E.pos), al = q.x * f.x + q.z * f.z, ac = Math.abs(-q.x * f.z + q.z * f.x); if (!X.hit && al > -30 && al < 215 && ac < 74 && Math.abs(q.y) < 150) { X.hit = true; C.P.receiveDamage(E.attackDamage * 1.15, E, true); C.P.applyKnockback(f.multiplyScalar(300).add(V3(0, 120, 0))); G.audio.playAt('S_RapierHit', C.P.pos, 0.9, rnd(0.95, 1.08)); } return true; }
          E.stop(); if (X.t > 1.12) { X.t = -1; X.cd = rnd(2.8, 4.8); stance(E, ''); } return true;
        }
        if (X.cd <= 0 && WALTZ.u < 0.2 && C.los && C.dist > 230 && C.dist < 620 && E.grounded && Math.abs(C.To.y) < 130 && !(E.windup > 0) && !(E.staggerT > 0) && !(E.rootT > G.time)) { if (!E.myTurn(C.P, 'lunge', 0.55)) { X.cd = rnd(0.3, 0.8); return false; } X.t = 0; X.did = false; stance(E, 'lunge'); cry(E, 'S_BeauHa' + Math.floor(R() * 2), 0.9); return true; }
        return C.dist > E.def.range * 1.1 && !(E.windup > 0) && !(E.staggerT > 0) ? glide(E, dt, C, 1.05) : false;
      },
      strike(E) { E.game.audio.playAt('S_RapierCut', E.pos, 0.8, rnd(0.94, 1.1)); return false; },
    },
    Footman: {
      shoot() { return true; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = fresh()); X.cd -= dt;
        if (X.t >= 0) {
          X.t += dt; E.stop(); if (X.t < 0.52) { face(E, C.P, dt * 8); X.y = E.puppet.yaw3; } else if (X.t > 1.1) face(E, C.P, dt * 4); E.turnTo = E.puppet.yaw3;
          if (X.t > 0.58 && !X.did) { X.did = true; const y = X.y, v = C.P.vel || V3(), s = E.bodyScale || 1, from = V3(E.pos.x + Math.sin(y) * 60 * s, E.pos.y - E.feetOffset + 118 * s, E.pos.z + Math.cos(y) * 60 * s), T = 0.5, tx = C.P.pos.x + v.x * T * 0.45, tz = C.P.pos.z + v.z * T * 0.45, L = clamp(Math.hypot(tx - from.x, tz - from.z) * 1.12 + 120, 500, 1900), d = V3(tx - from.x, clamp(C.P.pos.y - 20 - from.y, -260, 260), tz - from.z).normalize(); G.projectiles.spawn({ hostile: true, who: 'Footman (his tray)', pos: from, vel: d.multiplyScalar(L), damage: E.attackDamage, life: 2.4, kind: 'Tray', color: PALE, radius: 32 }); G.audio.playAt('S_TrayThrow', from, 1, rnd(0.95, 1.06)); }
          if (X.t > 2.7) { X.t = -1; X.cd = rnd(2.2, 3.6); stance(E, ''); } return true;
        }
        if (X.cd <= 0 && C.los && C.dist > 240 && C.dist < 1650 && E.grounded && Math.abs(C.To.y) < 330 && !(E.staggerT > 0)) { if (!E.myTurn(C.P, 'tray', 0.9)) { X.cd = rnd(0.3, 0.8); return false; } X.t = 0; X.did = false; stance(E, 'tray'); cry(E, 'S_FootHem', 0.7); return true; }
        if (C.dist > 760 || !C.los) return glide(E, dt, C, 1); E.turnTo = Math.atan2(C.To.x, C.To.z); if (C.dist < 420) { E.backing = true; E.moveToward(flat(C.To).negate().addScaledVector(side(flat(C.To)), X.s * 0.6).normalize(), 0.9); return true; } E.stop(); return true;
      },
      // while it is on its way there is nothing on his hand
      tick(E) { const B = E.puppet, S = E.stance, off = !!(S && S.n === 'tray' && S.t > 0.58 && S.t < 2.2); if (B && B.parts && E.trayOff !== off) { E.trayOff = off; for (const q of B.parts) if (q.role === 'Prop') q.visible = !off; } },
    },
    Duchess: {
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { ...fresh(), wc: 0, cd: rnd(2, 4) }); X.cd -= dt; X.wc -= dt;
        if (X.t >= 0 && X.m === 'whirl') { X.t += dt; E.stop(); X.y = (X.y || 0) + dt * (X.t < 0.3 ? 2 : X.t < 0.8 ? 15 : 5) * X.s; E.turnTo = E.puppet.yaw3 = X.y; if (X.t > 1.15) { X.t = -1; X.wc = rnd(2.2, 3.4); stance(E, ''); } return true; }
        if (X.t >= 0) {
          X.t += dt; E.stop(); face(E, C.P, dt * 4); E.turnTo = E.puppet.yaw3; const n = Math.floor((X.t - 0.70) / 0.24); if (X.t > 0.70 && X.k < 4 && n >= X.k) { X.k++; this.gun(E, C, X.k); } if (X.t > 2.0) { X.t = -1; X.cd = rnd(5.5, 7.5); stance(E, ''); } return true;
        }
        if (C.dist < 330 && X.wc <= 0 && E.grounded && Math.abs(C.To.y) < 200) { X.m = 'whirl'; X.t = 0; X.y = E.puppet.yaw3 || 0; stance(E, 'whirl'); const H = G.hazards.marker(feet(E), E.attackDamage, 245, 0.55, lin(0.55, 0.85, 1), 89); if (H) H.label = 'Duchess (her skirts)'; G.audio.playAt('S_SkirtRise', E.pos, 1, rnd(0.95, 1.05)); return true; }
        if (X.cd <= 0 && C.los && C.dist > 380 && C.dist < 2100 && E.grounded && !(E.staggerT > 0)) { if (!E.myTurn(C.P, 'guns', 1.8)) { X.cd = rnd(0.4, 1); return false; } X.m = 'guns'; X.t = 0; X.k = 0; stance(E, 'broadside'); cry(E, 'S_DuchFire', 1.1); return true; }
        return glide(E, dt, C, 1, 480);
      },
      // one gun: a ball to where you are by then, more or less
      gun(E, C, k) { const G = E.game, v = C.P.vel || V3(), T = 0.95, p = floor(G, V3(C.P.pos.x + v.x * T * 0.42 + rnd(-40, 40), C.P.pos.y, C.P.pos.z + v.z * T * 0.42 + rnd(-40, 40))), s = E.bodyScale || 1, y = E.puppet.yaw3 || 0, e = k % 2 ? 1 : -1, from = V3(E.pos.x + Math.sin(y) * 30 * s + Math.cos(y) * 34 * e * s, E.pos.y - E.feetOffset + 246 * s, E.pos.z + Math.cos(y) * 30 * s - Math.sin(y) * 34 * e * s), H = G.hazards.marker(p, E.attackDamage * 0.8, 165, T, lin(0.55, 0.85, 1), 88); if (H) H.label = 'Duchess (her ship)'; const d = p.clone().sub(from); G.projectiles.spawn({ hostile: true, who: 'Duchess (her ship)', pos: from, vel: V3(d.x / T, d.y / T + 490 * T, d.z / T), gravity: 1, damage: 0, life: T, kind: 'Broadside', color: PALE, radius: 17 }); G.audio.playAt('S_WigGun', from, 1.1, rnd(0.92, 1.08)); G.fx.flash(from, [1, 0.86, 0.6], 90, 0.08, true); for (let i = 0; i < 5; i++) G.fx.add({ pos: from.clone(), vel: V3(d.x * 0.12 + rn(-50, 50), rn(30, 110), d.z * 0.12 + rn(-50, 50)), drag: 1.6, life: rn(0.5, 0.9), size0: 26, size1: 86, rot: rn(0, 360), c0: [0.82, 0.90, 0.96, 0.6], c1: [0.8, 0.9, 0.96, 0], fadeOut: 0.6, tex: 'FX_Smoke' }); },
      strike() { return true; },
      death(E) { cry(E, 'S_DuchDie', 1.2); },
    },
    Portrait: {
      shoot() { return true; },
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { ...fresh(), a: R() * 6.283, h: rnd(60, 150), r: rnd(620, 940) }), P = C.P, dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, d2 = Math.hypot(dx, dz) || 1, gy = G.terr && G.terr.H ? Math.max(G.terr.H(E.pos.x, E.pos.z), P.pos.y - 320) : P.pos.y - 90, dy = gy + E.half + X.h + 26 * Math.sin(WALTZ.t * TAU / WALTZ.bar) - E.pos.y; X.a += dt; X.cd -= dt; face(E, P, dt * 5); E.turnTo = E.puppet.yaw3;
        if (X.t >= 0) { X.t += dt; E.moveToward(V3(0, clamp(dy / 200, -1, 1), 0), 0.3); if (X.t > 0.55 && !X.did) { X.did = true; const v = P.vel || V3(), from = V3(E.pos.x + dx / d2 * 50, E.pos.y + 40, E.pos.z + dz / d2 * 50), T = clamp(d2 / 1250, 0.35, 1.1), d = V3(P.pos.x + v.x * T * 0.45 - from.x, P.pos.y - from.y, P.pos.z + v.z * T * 0.45 - from.z); G.projectiles.spawn({ hostile: true, who: 'Portrait (his goblet)', pos: from, vel: V3(d.x / T, d.y / T + 490 * T, d.z / T), gravity: 1, damage: E.attackDamage, life: 3, kind: 'Goblet', color: ROSE, radius: 18 }); G.audio.playAt('S_GobletThrow', from, 0.9, rnd(0.95, 1.06)); } if (X.t > 1.15) { X.t = -1; X.cd = rnd(3, 4.6); stance(E, ''); } return true; }
        if (X.cd <= 0 && C.los && d2 < 1500 && d2 > 200) { if (!E.myTurn(P, 'goblet', 0.9)) X.cd = rnd(0.3, 0.9); else { X.t = 0; X.did = false; stance(E, 'toss'); cry(E, 'S_PortHarumph', 0.9); return true; } }
        const f = V3(dx / d2, clamp(dy / 240, -0.9, 0.9), dz / d2), w = d2 > X.r + 140 ? 1 : d2 < X.r - 160 ? -0.7 : 0; f.x = f.x * w - dz / d2 * 0.55 * X.s; f.z = f.z * w + dx / d2 * 0.55 * X.s; E.moveToward(f, 0.9); return true;
      },
    },
  };
  // all of them: they gather out of the air, and it shows for how long; they look where they want to, not where they go
  for (const k in K) { const Q = K[k], tk = Q.tick; Q.ghostKin = true; Q.tick = (E, dt) => { const B = E.puppet; E.ghost = true; if (B && !B.dying) { E.hereT += dt; B.here = Math.min(1, Math.max(0, E.hereT / 0.75)); } if (B && !E.remote && E.turnTo === E.turnTo && !E.dead) B.yaw3 = turn(B.yaw3 || 0, E.turnTo, dt * 9); if (tk) tk(E, dt); }; const dd = Q.death; Q.death = (E) => { if (E.dance && E.dance.m) { const m = E.dance.m; E.dance = null; if (m.dance) m.dance = null; } motes(E.game, E.pos, E.ai === 'Brute' ? 26 : 13, 52, 190); E.game.audio.playAt('S_GhostGo', E.pos, 0.8, rnd(0.92, 1.1)); if (dd) dd(E); }; Q.dig = () => {}; }
  void later; return K;
}
