// (NOTES 611) What those of the Candle Cathedral do in a fight (kin.js asks it, as it does for the others).
//   Waxling    a candle on legs: gets up out of the wax in the corners, runs at you, and beats at you with both arms. Any fire is the end of it: it melts on the spot; shot, it bursts, and what burns near it
//   Chorister  stands, lifts his chin and sings three notes at you, one after the other, that go up and down as they fly. Two who stand near each other sing together
//   Gargoyle   sits on its ledge like stone till it is wanted; its eyes light up, it lets itself fall, spreads its wings and comes down where you are going. On the ground it does it again: up, and down on you. Stone: the fire from the keys hardly hurts it
import * as THREE from 'three';
import { lin } from './data.js';
import { KINDS } from './flykinds.js';
import { LOOKS } from './floorlooks.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { shape } from './propkit.js';
import { face } from './hewn.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.random, TAU = Math.PI * 2, rn = (a, b) => a + R() * (b - a), WAX = [[0.95, 0.84, 0.56], [0.86, 0.72, 0.42], [1, 0.92, 0.70]], STONE = [0.50, 0.48, 0.52], FIRE = [1, 0.56, 0.18], NOTEC = [1, 0.72, 0.26];
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);
// ---------------------------------------------------------------- a note: a head, a stem, a flag; it burns
// (one piece cut out of a board: whoever it flies at sees the head on the left of the stem's foot, the flag to the right of its top)
const board = (G, g, y0, y1, ca, cb) => { const P = (L, n, y, c) => face(G, L.map(([x, z]) => [x, y, z]), n, c), side = (L) => { const cx = L.reduce((s, p) => s + p[0], 0) / L.length, cz = L.reduce((s, p) => s + p[1], 0) / L.length; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; face(G, [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], [(p[0] + q[0]) / 2 - cx, 0, (p[1] + q[1]) / 2 - cz], cb); }); };
  const head = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, u = (21 + g) * Math.cos(a), v = (14 + g) * Math.sin(a), c = Math.cos(-0.36), s = Math.sin(-0.36); return [10 + u * c - v * s, -22 + u * s + v * c]; }), stem = [[-12 - g, -20], [-5 + g, -20], [-5 + g, 44 + g], [-12 - g, 44 + g]], f1 = [[-9, 44 + g], [-9, 26 - g], [-24, 10 - g], [-27 - g, 20]], f2 = [[-27 - g, 20], [-24, 10 - g], [-29, -8 - g], [-35 - g, -4]];
  for (const L of [head, stem, f1, f2]) { P(L, [0, -1, 0], y0, ca); P(L, [0, 1, 0], y1, ca); side(L); } };
const note = ['h9note', shape((G) => { board(G, 0, -5, 5, 0x24150e, 0x3a2417); })], noteG = ['h9noteg', shape((G) => { board(G, 5.5, -2, 2, 0xff9a24, 0xffc24a); G.noShade = true; })];
const made = (p, o) => new THREE.Mesh(PRIM.GEOS[shapeId(p[0], p[1])], toonMaterial({ vcol: true, double: true, ...o }));
KINDS.Note = { glow: 110, set: {}, make(Q, g, D) { const s = D / 46; Q.body = made(note, { glow: 0.1 }); Q.body.scale.setScalar(s); Q.body.position.z = -3 * s; Q.fire = made(noteG, { glow: 1 }); Q.fire.scale.setScalar(s); Q.fire.userData.noShadow = true; g.add(Q.body, Q.fire); Q.y0 = null; Q.ph = (Q.phase0 || 0); }, turn(Q) { Q.group.rotation.set(0, Math.atan2(-Q.vel.x, -Q.vel.z), 0.20 * Math.sin(Q.age * 8 + Q.ph)); },
  // it goes up and down on its way as notes do
  tick(G, Q, dt) { const sp = Math.hypot(Q.vel.x, Q.vel.z); if (Q.vy0 === undefined) { Q.vy0 = Q.vel.y; Q.ph = (Q.pos.x + Q.pos.z) * 0.01 % TAU; } Q.vel.y = Q.vy0 + 210 * Math.cos(Q.age * 7.5 + Q.ph) * Math.min(1, Q.age * 4); void sp; Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.035) { Q.sk -= 0.035; G.fx.add({ pos: Q.pos.clone().add(V3(rn(-9, 9), rn(-9, 9), rn(-9, 9))), vel: V3(rn(-14, 14), rn(20, 70), rn(-14, 14)), life: rn(0.3, 0.55), size0: rn(14, 24), size1: 3, c0: [1, 0.66, 0.22, 0.9], c1: [1, 0.30, 0.06, 0], tex: 'FX_Disc', glow: 1 }); } },
  end(G, Q, at) { G.audio.playAt('S_NoteHit', at, 0.9, rn(0.94, 1.08)); G.fx.flash(at, FIRE, 120, 0.13, true); for (let i = 0; i < 10; i++) { const a = rn(0, TAU), v = rn(80, 300); G.fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * v, rn(40, 260), Math.sin(a) * v), gravity: 700, life: rn(0.3, 0.6), size0: rn(7, 14), size1: 3, c0: [...NOTEC, 1], c1: [1, 0.34, 0.08, 0], tex: 'FX_Disc', glow: 1 }); } } };
// where stone comes down on stone
LOOKS[96] = { top: 260, hit(G, H) { const p = H.pos.clone().add(V3(0, 24, 0)); G.audio.playAt('S_GarLand', p, 1.3, rn(0.94, 1.06)); G.fx.dust(p, STONE, H.radius); G.shakeAt(p, 300); for (let i = 0; i < 14; i++) { const a = rn(0, TAU), v = rn(160, 480); G.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * v, rn(160, 520), Math.sin(a) * v), gravity: 1500, life: rn(0.45, 0.85), size0: rn(12, 28), size1: 8, rot: rn(0, 360), rotVel: rn(-500, 500), c0: i % 2 ? [0.52, 0.50, 0.54, 1] : [0.36, 0.34, 0.40, 1], fadeOut: 0.2, tex: 'FX_Shard', kind: 'sprite' }); } } };

export function waxKin({ stance, cry, floor, flat, rnd, clamp, panic }) {
  const face = (E, P, k) => { E.puppet.yaw3 = turn(E.puppet.yaw3 || 0, Math.atan2(P.pos.x - E.pos.x, P.pos.z - E.pos.z), k); }, feet = (E) => floor(E.game, V3(E.pos.x, E.pos.y - E.feetOffset + 60, E.pos.z));
  const spurt = (G, p, n, v, s = 18) => { for (let i = 0; i < n; i++) { const a = rn(0, TAU), q = rn(0.3, 1) * v; G.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * q, rn(0.4, 1.4) * v, Math.sin(a) * q), gravity: 1400, life: rn(0.4, 0.8), size0: rn(0.6, 1.3) * s, size1: s * 0.4, c0: [...WAX[i % 3], 1], c1: [0.8, 0.62, 0.34, 1], tex: 'FX_Disc' }); } };
  const ooze = (E) => { const G = E.game, p = feet(E); if (!E.oozed) { E.oozed = true; G.audio.playAt('S_WaxUp', p, 0.8, rnd(0.92, 1.1)); } spurt(G, p.add(V3(rn(-30, 30), 8, rn(-30, 30))), 3, 170, 15); };
  const K = {
    Waxling: {
      dig: ooze, hitS: 'S_WaxPat', dieS: 'S_WaxPop',
      think(E, dt, C) { const X = E.k || (E.k = { w: rnd(2, 7) }); if (E.riseT) { if (E.game.time < E.riseT) { E.stop(); face(E, C.P, dt * 4); return true; } E.riseT = 0; stance(E, ''); } if ((X.w -= dt) <= 0) { X.w = rnd(5, 11); if (C.dist < 1300) cry(E, 'S_LingTalk' + Math.floor(R() * 3), 0.55); } return false; },
      // it bursts: whatever is near it gets hot wax; burnt, it only runs away into the floor
      death(E) { const G = E.game, p = E.pos.clone(); cry(E, 'S_LingDie', 0.8); spurt(G, p, 12, 340, 20); G.fx.flash(p.clone().add(V3(0, 40, 0)), FIRE, 120, 0.12, true); const g = feet(E); for (let i = 0; i < 3; i++) G.fx.add({ pos: g.clone().add(V3(rn(-16, 16), 5 + i, rn(-16, 16))), vel: V3(), life: rn(2.4, 3.4), size0: 20, size1: rn(70, 110), rot: rn(0, 360), c0: [...WAX[i % 3], 0.9], c1: [...WAX[1], 0], fadeOut: 1.4, tex: 'FX_Disc', flat: true }); },
    },
    Chorister: {
      dig: ooze, shoot() { return true; }, hitS: 'S_BoneHit', dieS: 'S_RatFall', dry: true,
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(1.0, 2.6), t: -1, n: 0 });
        if (X.t >= 0) {
          X.t += dt; E.stop(); face(E, C.P, dt * 6); E.turnTo = E.puppet.yaw3; if (E.staggerT > 0.25) { X.t = -1; X.cd = rnd(1.5, 3); stance(E, ''); return true; }
          if (X.n < 3 && X.t > 0.55 + X.n * 0.26) { const y = E.puppet.yaw3, from = V3(E.pos.x + Math.sin(y) * 40, E.pos.y - E.feetOffset + (E.puppet.heightCm || 130) * 0.86, E.pos.z + Math.cos(y) * 40), v = C.P.vel || V3(), sp = 980, T = C.dist / sp, d = V3(C.P.pos.x + v.x * T * 0.45 - from.x, C.P.pos.y - 20 - from.y, C.P.pos.z + v.z * T * 0.45 - from.z).normalize(); G.projectiles.spawn({ hostile: true, who: 'Chorister (a note)', pos: from, vel: d.multiplyScalar(sp), gravity: 0, damage: E.attackDamage * 0.44, splash: 0, life: 2.6, kind: 'Note', color: NOTEC, radius: 22, owner: E }); G.audio.playAt('S_ChorNote', from, 1, X.p * [1, 1.26, 1.5][X.n]); X.n++; }
          if (X.t > 1.6) { X.t = -1; X.cd = rnd(3.0, 4.6); stance(E, ''); } return true;
        }
        X.cd -= dt; if (X.cd > 0 || !C.los || C.dist < 240 || C.dist > 2000 || !E.grounded || Math.abs(C.To.y) > 420 || E.staggerT > 0) return false; if (!E.myTurn(C.P, 'sing', 0.8)) { X.cd = rnd(0.3, 0.8); return false; }
        this.begin(E, 1); for (const Q of G.enemies) if (Q !== E && !Q.dead && Q.def.model === 'Chorister' && Q.k && Q.k.t < 0 && Q.k.cd < 2.4 && Q.pos.distanceToSquared(E.pos) < 2.5e5 && !(Q.staggerT > 0) && Q.grounded) { this.begin(Q, 0.749); break; } return true;
      },
      begin(E, p) { const X = E.k; X.t = 0; X.n = 0; X.p = p; stance(E, 'sing'); E.game.audio.playAt('S_ChorBreath', E.pos, 0.7, rnd(0.95, 1.08)); },
      death(E) { const G = E.game; spurt(G, E.pos.clone(), 5, 240, 14); },
    },
    Gargoyle: {
      hitS: 'S_StoneHit', dieS: 'S_GarBreak', dry: true,
      think(E, dt, C) {
        const G = E.game, X = E.k || (E.k = { cd: rnd(2, 5), m: '', t: 0 }); if (E.perch) return true;
        if (X.m === 'crouch') { X.t += dt; E.stop(); face(E, C.P, dt * 7); if (E.staggerT > 0.3) { X.m = ''; X.cd = rnd(3, 5); stance(E, ''); return true; } if (X.t > 0.42) this.leap(E, C, 0); return true; } if (E.flung) return true; if (X.m === 'air') { X.m = ''; X.cd = rnd(6, 9); stance(E, ''); E.attackCd = Math.max(E.attackCd || 0, 0.6); }
        X.cd -= dt; if (X.cd > 0 || C.dist < 620 || C.dist > 2300 || !E.grounded || E.windup > 0 || E.staggerT > 0) return false; if (!E.myTurn(C.P, 'swoop', 1.1)) { X.cd = rnd(0.5, 1.2); return false; } X.m = 'crouch'; X.t = 0; stance(E, 'glide'); G.audio.playAt('S_GarWing', E.pos, 1.1, rnd(0.94, 1.06)); return true;
      },
      // up, and down where he is going to be. From a ledge it only lets itself fall
      leap(E, C, hi) { const G = E.game, X = E.k || (E.k = { cd: 5, m: '', t: 0 }), P = C.P, v = P.vel || V3(), d0 = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z), T = clamp(0.62 + d0 / 2300, 0.85, 1.55), D = G.descent, a = flat(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z)); let b = V3(P.pos.x + clamp(v.x, -800, 800) * T * 0.42, 0, P.pos.z + clamp(v.z, -800, 800) * T * 0.42); if (D && D.openAt && !D.openAt(b.x, b.z)) b = V3(P.pos.x - a.x * 120, 0, P.pos.z - a.z * 120); b = floor(G, b.setY(P.pos.y + 40)); const H = G.hazards.marker(b.clone(), E.attackDamage * 0.95, 225, T, lin(1, 0.5, 0.22), 96); if (H) H.label = 'Gargoyle'; b.y += E.half + 4; E.flung = { t: 0, T, a: E.pos.clone(), b, H, arc: hi ? 60 : 300 + d0 * 0.16 }; E.collides = false; E.yaw = Math.atan2(b.x - E.pos.x, b.z - E.pos.z); E.turnTo = E.yaw; if (E.puppet) E.puppet.yaw3 = E.yaw; X.m = 'air'; stance(E, 'glide'); cry(E, 'S_GarCry', 1); },
      tick(E, dt) {
        const Q = E.perch, G = E.game; if (E.stance && E.stance.n === 'glide' && E.flung && R() < dt * 9) G.fx.add({ pos: E.pos.clone().add(V3(rn(-60, 60), rn(-20, 20), rn(-60, 60))), vel: V3(rn(-20, 20), rn(-60, -10), rn(-20, 20)), life: 0.6, size0: 26, size1: 60, c0: [...STONE, 0.3], c1: [...STONE, 0], tex: 'FX_Puff' });
        if (!Q) return; if (E.dead) { E.perch = null; return; } Q.t += dt; if (E.remote) { if (E.stance && E.stance.n !== 'perch') E.perch = null; return; } E.pos.copy(Q.a); E.vel.set(0, 0, 0); if (Q.t < Q.w) { if (!Q.s && Q.t > 0.1) { Q.s = true; G.audio.playAt('S_GarWake', E.pos, 1.1, rnd(0.94, 1.06)); } return; } const P = G.net.targetOf(E); E.perch = null; if (!P || !P.pos) { E.heldT = 0; E.collides = true; return; } this.leap(E, { P }, 1);
      },
      strike(E, P) { const G = E.game, a = flat(P.pos.clone().sub(E.pos)); E.lungeT = 0.3; G.audio.playAt('S_GarSlam', E.pos, 1, rnd(0.95, 1.06)); G.fx.dust(E.pos.clone().addScaledVector(a, 120).setY(E.pos.y - E.feetOffset + 10), STONE, 120); const d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z); if (d < E.def.range * 1.3 + 50 && Math.abs(P.pos.y - E.pos.y) < 260) { P.receiveDamage(E.attackDamage, E, true); P.applyKnockback(a.multiplyScalar(560).add(V3(0, 260, 0))); } return true; },
      death(E) { const G = E.game, p = E.pos.clone(); cry(E, 'S_GarBreak', 1.2); G.fx.dust(p, STONE, 190); for (let i = 0; i < 20; i++) G.fx.add({ pos: p.clone().add(V3(rn(-60, 60), rn(-70, 80), rn(-60, 60))), vel: V3(rn(-320, 320), rn(60, 420), rn(-320, 320)), gravity: 1500, life: rn(0.6, 1.1), size0: rn(16, 42), size1: 10, rot: rn(0, 360), rotVel: rn(-500, 500), c0: i % 2 ? [0.52, 0.50, 0.54, 1] : [0.38, 0.36, 0.42, 1], fadeOut: 0.2, tex: 'FX_Shard', kind: 'sprite' }); panic(E, 900, 0.35); },
    },
  };
  return K;
}
