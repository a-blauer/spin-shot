// (NOTES 497) What is left when the Graft Sisters are done: the tree they turn into, and the stag who comes to them. "this looks corny. the deer has his nose pressed
// against the tree and hes just standing there and the faces on the trees are made poorly" (2026-12-25).
//   SisterTree  beh_twins.json (tools/blender/beh_twins.py): two trunks, a face asleep in each, hand in hand; the blossom on it is the game's (props_crown.js twinCrown). They breathe.
//   Hart        he comes down out of the moon, walks the last of it, and puts his nose to them; starts back when they burst into blossom, looks up at it, comes round and bows to you;
//               and from then on he is a deer: he goes round, grazes, lifts his head to see who is there.
import * as THREE from 'three';
import { V3, clamp, lerp } from './bosskit.js';
import { loadRig, Rigged } from './rigged.js';
import { Stag, STRIDE } from './boss_stag.js';
import { twinCrown } from './props_crown.js';

const TAU = Math.PI * 2, UP = V3(0, 1, 0), norm = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, eout = (t, p = 3) => 1 - (1 - clamp(t, 0, 1)) ** p;
const M4 = () => new THREE.Matrix4(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _a = M4(), _b = M4();
export const TREE = 0.8;                                  // how large they stand: a face is nearly twice a gnome
export const warm = () => { loadRig('twins'); loadRig('hart'); };

export class SisterTree {
  // F: the fight (beh.js), whose root and mesh() are used
  constructor(F) { this.F = F; this.W = [M4(), M4(), M4(), M4()]; this.on = false; loadRig('twins').then((D) => { if (!D || this.gone) return; const rg = (this.rg = new Rigged(D)); rg.bind(D.bones.map(() => M4())); rg.mesh.visible = false; F.root.add(rg.mesh); this.crown = F.mesh(twinCrown(D.points.heads), F.root); this.crown.matrixAutoUpdate = false; this.crown.visible = false; }); }
  // at p, looking along angle a, so large (across, up); t: seconds, for their breath
  pose(p, a, w, h, t) {
    if (!this.rg) return; const R = this.W[0].compose(p, _q.setFromAxisAngle(UP, a), V3(w, h, w)), about = (o, x, y, z, rx, rz, k) => o.copy(R).multiply(_a.makeTranslation(x, y, z)).multiply(_b.makeRotationFromEuler(_e.set(rx, 0, rz)).scale(V3(k, k, k))).multiply(_a.makeTranslation(-x, -y, -z)); const b = Math.sin(t * 1.25), c = Math.sin(t * 1.25 - 0.9);
    about(this.W[1], 0, 500, 0, 0.004 * Math.sin(t * 0.7), 0.006 * Math.sin(t * 0.53), 1); about(this.W[2], -216, 560, 60, 0.010 * b, 0.008 * b, 1 + 0.008 * b); about(this.W[3], 210, 640, 60, 0.010 * c, -0.008 * c, 1 + 0.008 * c); this.rg.pose(this.W); this.crown.matrix.copy(this.W[1]); this.crown.matrixWorldNeedsUpdate = true; this.rg.mesh.visible = this.crown.visible = true;
  }
  // nobody walks through them: what the fight's shove() takes
  body(p, a) { const d = 172 * TREE, x = Math.cos(a) * d, z = -Math.sin(a) * d; return [-1, 1].map((e) => [V3(p.x + x * e, 0, p.z + z * e), V3(p.x + x * e, 1100, p.z + z * e), 262 * TREE]); }
  dispose() { this.gone = true; if (this.rg) { this.rg.mesh.removeFromParent(); this.rg.dispose(); this.rg = null; } }
}

export const HSC = 3.5;                                   // the game's units to a centimetre of him, as when you fought him
const PACE = 285, NEAR = 4.05;                            // how fast he walks; when he gets to them
export class Hart {
  // c: the middle of them, in the ring's own measure; side: the angle he comes to them from; moon: the angle the moon stands at
  constructor(F, C, side, moon) { this.F = F; this.C = C; this.side = side; this.moon = moon; this.sb = { time: 0, walk: 0, stride: 0, hurtT: 0 }; this.S = new Stag(this.sb, true); this.S.dress(F.root); this.m = M4(); this.st = 'fall'; this.t = 0; this.x = C.x; this.y = C.y; this.a = side + Math.PI; this.ph = 0; this.v = 0; this.n = 0; const n = Math.hypot(C.x, C.y); this.ring = n < 1050 ? { x: C.x, y: C.y, r: 1560 } : { x: C.x - C.x / n * 2400, y: C.y - C.y / n * 2400, r: 1300 }; }
  to(st) { this.st = st; this.t = 0; this.did = 0; }
  at(r) { return [this.C.x + Math.sin(this.side) * r, this.C.y + Math.cos(this.side) * r]; }
  // on toward a place: he turns as he goes, no faster than a deer can. true when he is there
  walk(dt, x, y, pace = PACE, near = 90) { const dx = x - this.x, dy = y - this.y, d = Math.hypot(dx, dy), da = norm(Math.atan2(dx, dy) - this.a), go = d > near, w = clamp(da * 1.8, -0.85, 0.85); this.v += ((go ? pace * (Math.abs(da) > 1.2 ? 0.6 : 1) : 0) - this.v) * (1 - Math.exp(-dt * 4)); if (go || Math.abs(da) > 0.05) this.a += w * dt * clamp(this.v / 140, 0, 1); this.step(dt, this.v); return !go && this.v < 40; }
  step(dt, v) { this.x += Math.sin(this.a) * v * dt; this.y += Math.cos(this.a) * v * dt; this.ph += (v * dt) / (STRIDE * HSC); const k = Math.floor(this.ph * 4); if (k !== this.foot) { this.foot = k; if (Math.abs(v) > 60) this.F.loud('S_Step' + (k & 3), this.x, this.y, 0.9, 0.5 + 0.08 * Math.random()); } }
  // t: seconds since they fell; burst: when they turn into the tree
  tick(dt, t, burst) {
    const S = this.S, F = this.F, P = F.g.player; this.sb.time += dt; if (!S.dressed || t < 1.2) { S.show(false); return; } if (dt > 0.1) dt = 0.1; this.t += dt; let act = null, z = 0, pit = 0, look = null; const C3 = F.w(this.C.x, this.C.y, 330), [px, py] = F.loc(P.pos), dp = Math.hypot(px - this.x, py - this.y), LAND = 1330, REACH = 905;
    if (this.st === 'fall') {                              // down a turn of the moonlight, at a run
      const q = clamp((t - 1.2) / 2.0, 0, 1), way = (u) => { const r = LAND + 4300 * (1 - eout(u, 1.5)), a = this.side + norm(this.moon - this.side) * (1 - u) ** 2.3; return [this.C.x + Math.sin(a) * r, this.C.y + Math.cos(a) * r, 2900 * (1 - u) ** 1.7]; }, p = way(q), n = way(Math.min(1, q + 0.012));
      [this.x, this.y] = p; z = p[2]; pit = 0.26 * (1 - q) * ss((1 - q) * 8); if (q < 0.985) this.a = Math.atan2(n[0] - p[0], n[1] - p[1]); act = { n: 'lope', t: t - 1.2 }; if (Math.random() < dt * 60) F.g.fx.add({ pos: F.w(this.x + 120 * (Math.random() * 2 - 1), this.y + 120 * (Math.random() * 2 - 1), z + 80 * Math.random()), vel: V3(80 * (Math.random() - 0.5), -40, 80 * (Math.random() - 0.5)), drag: 0.4, life: 2.2, size0: 26, size1: 7, c0: [1, 0.94, 0.78, 1], c1: [0.7, 0.8, 1, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 });
      if (q >= 1) { this.v = 640; F.loud('S_StagCall', this.x, this.y, 1, 1); this.to('come'); }
    } else if (this.st === 'come') { const [x, y] = this.at(REACH), there = this.walk(dt, x, y, 330, 30); act = { n: 'walk', t: this.ph }; look = C3; if (there || this.t > 2.2 || t > burst - 0.95) this.to('touch'); }
    else if (this.st === 'touch') { this.a += clamp(norm(Math.atan2(this.C.x - this.x, this.C.y - this.y) - this.a), -1.1 * dt, 1.1 * dt); act = { n: 'touch', t: this.t }; look = C3; if (t >= burst) this.to('start'); }
    else if (this.st === 'start') { const u = clamp((this.t - 0.1) / 1.25, 0, 1), v = -560 * Math.sin(Math.PI * u ** 0.7); if (u > 0 && u < 1) this.step(dt, v); act = { n: 'start', t: this.t, w: u > 0 && u < 1 ? this.ph : undefined }; look = C3; if (this.t > 1.5) this.to('gaze'); }
    else if (this.st === 'gaze') { act = { n: 'gaze', t: this.t }; look = F.w(this.C.x, this.C.y, 1500); if (this.t > 2.1) { this.to('turn'); this.v = 0; } }
    else if (this.st === 'turn') { const d = Math.max(1, dp), x = this.x + (px - this.x) / d * 400, y = this.y + (py - this.y) / d * 400; this.walk(dt, x, y, 210, 0); act = { n: 'walk', t: this.ph }; look = P.pos; if (Math.abs(norm(Math.atan2(px - this.x, py - this.y) - this.a)) < 0.12 || this.t > 4.2) this.to('bow'); }
    else if (this.st === 'bow') { act = { n: 'bow', t: this.t }; if (this.t > 3.5) this.to('go'); }
    else if (this.st === 'go') {                           // round the ring a way, to where he will graze next
      if (!this.did) { this.did = 1; const Q = this.ring, a = Math.atan2(this.x - Q.x, this.y - Q.y), s = Math.sin(this.a - a) >= 0 ? 1 : -1, b = a + s * (0.75 + 0.5 * Math.random()), r = Q.r * (0.94 + 0.14 * Math.random()); this.goal = [Q.x + Math.sin(b) * r, Q.y + Math.cos(b) * r]; }
      const there = this.walk(dt, this.goal[0], this.goal[1]); act = { n: 'walk', t: this.ph }; if (there || this.t > 16) this.to('graze');
    } else if (this.st === 'graze') { act = { n: 'graze', t: this.t }; if (this.t > 7.2) this.to('see'); }
    else if (this.st === 'see') { act = { n: 'see', t: this.t }; look = dp < 3400 ? P.pos : null; S.turnTo = dp < 3400 ? norm(Math.atan2(px - this.x, py - this.y) - this.a) : 0.4; if (this.t > 3.2) this.to(++this.n % 2 ? 'graze' : 'go'); }
    S.set(act); S.look = look; S.tick(dt); const p = F.w(this.x, this.y, z); this.m.compose(p, _q.setFromEuler(_e.set(pit, this.a, 0, 'YXZ')), V3(HSC, HSC, HSC)); S.seen = 0; S.wear(F.root, this.m); S.show(true);
  }
  // where his nose is
  nose() { return this.S.muzzle(this.m, V3()); }
  dispose() { this.S.undress(); }
}
void TAU; void lerp;
