// (NOTES 503) Old Mouldwarp on the way down (his fight is boss_mole_ai.js). When a part of the well is as good as done he comes up at the tomb of the king
// who is buried there, shoves the lid off, takes the crown, whoever has it at the moment, and puts it on; and goes down again, on to the next.
// Nothing hurts him then: he has no time for you.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { Mouldwarp } from './boss_mole.js';
import * as T from './props_tomb.js';
import { TOMB, at } from './ch4_tomb.js';
import { ST } from './crowns.js';

const E3 = 57.2958, S3 = 3, EARTH = [[0.36, 0.27, 0.19], [0.28, 0.21, 0.15], [0.44, 0.34, 0.24]], DUST = [0.42, 0.34, 0.26], UP = V3(0, 1, 0);
export const UPAT = 0.9, IN = 1.4, DIG = 5.0, GONE = 6.5, STAND = 640;      // when he is out, when he turns to it, when he digs, when he is gone; how far in front of a tomb he stands
// a lid of a tomb, going: along, over, and down behind it. t from 0 to 1
export function lidAt(m, t) { const a = ease(clamp(t / 0.55, 0, 1)), b = ease(clamp((t - 0.5) / 0.5, 0, 1)); m.position.set(0.05 * a * 400, 262 - 150 * b * b, -210 * a - 150 * b); m.rotation.set(-1.12 * b, 0.05 * a, 0); }
export class Sexton {
  constructor(Ru) {
    this.R = Ru; this.lb = { time: rnd(0, 9), walk: 0, stride: 0, hurtT: 0, baseScale: S3, feet: V3(), yaw3: 0 }; this.him = new Mouldwarp(this.lb); this.him.dress(Ru.root); this.i = -1; this.t = 0; this.past = [false, false, false]; this.m = new THREE.Matrix4(); this.hills = [];
    this.T = Ru.target({ x: 0, y: 0, r: 230, h: 620, hp: 1e9, bulk: true, col: [1, 0.8, 0.6] }); this.T.mole = true; this.T.st = 2;
  }
  off() { this.him.undress(); }
  get busy() { return this.i >= 0; }
  // where he comes up for the i-th of them, and which way he looks: in, to the middle of the well
  spot(i) { const q = TOMB[i], [x, y] = at(q.a, q.r - STAND); return { x, y, yaw: Math.atan2(-Math.cos(q.a / E3), -Math.sin(q.a / E3)), z: q.z }; }
  come(i) { if (this.i >= 0 || this.past[i]) return; this.i = i; this.t = 0; this.him.crowns = i; this.him.pick = i; const Q = this.spot(i), R = this.R; this.p = R.abs(Q.x, Q.y, Q.z); this.yaw = Q.yaw; this.hill(i, true); R.loud('S_MoleDig', this.p, 1.4, 1); this.on = false; }
  // it is done, and was before you came in
  skip(i) { this.past[i] = true; const l = this.R.lids && this.R.lids[i]; if (l) { l.k = 1; } this.hill(i, false); }
  hill(i, grow) { if (this.hills[i]) return; const Q = this.spot(i), R = this.R, H = R.grp(Q.x, Q.y, Q.z, i * 40); R.piece(T.hill(330, 130, i), H); this.hills[i] = { H, k: grow ? 0.01 : 1 }; H.scale.setScalar(grow ? 0.01 : 1); }
  burst(p, n = 16) { const R = this.R, g = R.g; for (let k = 0; k < n; k++) { const a = rnd(0, 6.283), d = rnd(60, 300); g.fx.dust(p.clone().add(V3(Math.cos(a) * d, rnd(10, 120), Math.sin(a) * d)), DUST, rnd(160, 320)); } R.chips(p.clone().add(V3(0, 60, 0)), 26, EARTH, 860, 56); g.shakeAt(p, 900); }
  frame(dt) {
    for (const h of this.hills) if (h && h.k < 1) { h.k = Math.min(1, h.k + dt / 0.8); h.H.scale.setScalar(ease(h.k)); } if (this.i < 0) return;
    const R = this.R, g = R.g, Q = this.him, B = this.lb, i = this.i, t0 = this.t, t = (this.t += dt), past = (a) => t0 < a && t >= a, p = this.p; B.time += dt; B.hurtT = Math.max(0, B.hurtT - dt * 4);
    if (t < UPAT + 0.2 && Math.random() < dt * 40) { const a = rnd(0, 6.283); R.chips(p.clone().add(V3(Math.cos(a) * 160, 40, Math.sin(a) * 160)), 1, EARTH, 420, 36); g.fx.dust(p.clone().add(V3(Math.cos(a) * 200, 20, Math.sin(a) * 200)), DUST, 150); }
    if (past(UPAT)) { this.on = true; this.burst(p, 18); R.loud('S_MoleUp', p, 1.5, 1); }
    // under the floor, up, and at the end of it down again, going round like a drill
    let y = 0, spin = 0; if (t < UPAT) y = -900; else if (t < UPAT + 0.45) { const u = (t - UPAT) / 0.45; y = -760 * (1 - u) ** 2 + 90 * Math.sin(Math.PI * Math.min(1, u)); } const dg = t - DIG - 0.55; if (dg > 0) { const u = clamp(dg / 0.85, 0, 1); y = 60 * Math.sin(Math.PI * Math.min(1, u * 3)) * (u < 0.34 ? 1 : 0) - 900 * Math.max(0, u - 0.2) ** 1.6 * 1.45; spin = u * u * 15; if (Math.random() < dt * 70) R.chips(p.clone().add(V3(rnd(-160, 160), 60, rnd(-160, 160))), 1, EARTH, 760, 44); if (Math.random() < dt * 30) g.fx.dust(p.clone().add(V3(rnd(-200, 200), 40, rnd(-200, 200))), DUST, 240); }
    if (past(DIG + 0.55)) { R.loud('S_MoleDig', p, 1.5, 1.12); this.burst(p, 12); }
    const act = t < IN ? { n: 'enter', t: 0 } : t < IN + 3.6 ? { n: 'enter', t: t - IN } : t < DIG ? null : { n: 'grave', t: Math.min(0.56, t - DIG) }; const e = t - IN;
    Q.crowns = t < IN + 0.3 ? i : i + 1; Q.pick = i; Q.set(act); Q.tick(dt); const s = this.spot(i); B.feet.copy(p).setY(p.y + y); B.yaw3 = s.yaw + spin; this.m.compose(B.feet, new THREE.Quaternion().setFromAxisAngle(UP, B.yaw3), V3(S3, S3, S3)); if (this.on) { Q.wear(R.root, this.m); } Q.show(this.on);
    // the lid, the crown
    const L = R.lids[i]; if (L) { if (e > 0.1) L.k = Math.max(L.k, clamp((e - 0.1) / 0.85, 0, 1)); if (past(IN + 0.12)) R.loud('S_LidOff', p, 1.5, 1); if (past(IN + 0.93)) { const q = TOMB[i], [x, yy] = at(q.a, q.r + 320), k = R.abs(x, yy, q.z + 40); g.fx.dust(k, [0.6, 0.58, 0.52], 340); g.shakeAt(k, 700); R.loud('S_ManStop', k, 1, 0.8); } }
    R.cr.toMole = Q.at('haL', 0, 60, -20, this.m); if (R.host && past(IN + 0.3)) R.cr.set(R.cr.C[i], ST.mole);
    if (past(IN + 2.2)) R.loud('S_CrownFall', p, 0.8, 0.8); if (past(IN + 2.75)) { R.loud('S_MoleRoar', p, 1.6, 1 - 0.05 * i); g.shakeAt(p, 1000); }
    this.T.pos.set(p.x, p.y + 330 + y, p.z); this.T.st = this.on && dg < 0.3 ? 0 : 2;
    { const P = g.player, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz), r = 330; if (!P.dead && this.on && dg < 0.6 && d < r && P.pos.y < p.y + 640) { const k = d > 1 ? r / d : 1; P.pos.x = p.x + (d > 1 ? dx : r) * k; P.pos.z = p.z + dz * k; } } if (R.host && past(UPAT + 0.05)) R.each(p, 380, (E) => { if (!E.isBoss) { const d = E.pos.clone().sub(p).setY(0).normalize(); R.smash(E, 1.2, d); if (!E.dead) E.applyKnock(d.multiplyScalar(900).add(V3(0, 480, 0))); } });
    if (t > GONE) { this.past[i] = true; this.i = -1; Q.show(false); this.T.st = 2; }
  }
  struck(at) { this.lb.hurtT = Math.max(this.lb.hurtT, 0.35); void at; }
}
