// (NOTES 607) The Headless Knight, the end of level 37: three bodies and one fight. Cinder, the horse of bones (horse.js); the knight in the saddle or on his feet (knight.js); and his head, which goes its own ways. Here the one is
// put on the back of the other, the head is thrown, rolled and brought back, and all of it is made into something that can be hit. What they do with it is boss_knight_ai.js.
// Whoever has them (B: a creature of the game, or a level that lets them play a scene) says where they stand (feet), which way (yaw3) and what they are in the middle of: set({ n, t, r }).
//   foot   he has no horse any more: feet is where he stands. Until then it is where the horse does
//   hop    his head goes from where it is to a place, in so long and so high: a throw, a bounce, a roll are made of these. The host says each of them (rules_clock.js), so it is in the same place on every screen
// The horse is SIZE of ours to one of its units, he is KZ of ours to one of his.
import * as THREE from 'three';
import { addBlight, madeHere } from './blight.js';
import { isFolk, folkDraw } from './folk.js';
import { Body3D } from './body3d.js';
import { SEAT, MOUTH, HOOVES } from './horse.js';
import { SIT, SKULL, HANDLE, KSZ, BLADE } from './knight.js';
import { V3, clamp } from './bosskit.js';

export const SIZE = 2.05, KZ = KSZ, LEAP = 0.70, LOOSE = 0.46, ROLL = 0.66, CUT = 0.47, SLAM = 0.54, SWEEP = 0.34, REAR = 1.18, OFF = 0.98, FALL = 0.60, HR = 34, KICK = 0.43, PLUNGE = 0.60, FIX = [0.50, 1.62, 1.90], DOWN = 3.35;      // how long the horse is in the air; when the head leaves his hand, thrown and bowled; when each blow lands; when he leaves the saddle and how long he flies; half as wide as his head
const M4 = () => new THREE.Matrix4(), Q4 = () => new THREE.Quaternion(), UP = V3(0, 1, 0), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// what each thing they do is, for the horse and for him: [stance, its time, how far along (0..1), how long it is]
const MOVES = {
  gather: (t) => [['gather', t], ['point', t]], leap: (t) => [['leap', t, t / LEAP, LEAP], ['hail', t]], land: (t) => [['land', t], ['sweep', 0.36 + t]], rear: (t) => [t < REAR ? ['rear', t, 0, REAR] : ['land', t - REAR], ['hail', t]],
  ride: () => [null, null], sweep: (t) => [null, ['sweep', t]], hurl: (t) => [null, ['hurl', t]], trail: (t) => [null, ['trail', t]], paw: (t) => [['paw', t], ['point', t]], skid: (t) => [['skid', t], null],
  unhorse: (t) => [t < 1.62 ? ['buck', t] : t < 2.5 ? ['neigh', t - 1.62] : null, t < OFF ? ['hail', t] : t < OFF + FALL ? ['thrown', t - OFF] : ['sit', t - OFF - FALL]],
  cutA: (t) => [null, ['cutA', t]], cutB: (t) => [null, ['cutB', t]], cutC: (t) => [null, ['cutC', t]], bowl: (t) => [null, ['bowl', t]], grope: (t) => [null, ['grope', t]], flail: (t) => [null, ['flail', t, 0.66]], hoist: (t) => [null, ['hoist', t, 2.0]], fix: (t) => [null, ['fix', t]], flinch: (t) => [null, ['flinch', t]], seek: (t) => [null, ['seek', t]], guard: () => [null, null],
  kick: (t) => [t < 0.20 ? ['gather', t] : t < 0.72 ? ['buck', t - 0.20] : null, null], spin: (t) => [null, ['spin', t]], hew: (t) => [null, ['sweep', t]], whoa: (t) => [['neigh', t], ['hail', t]],
  pick: (t) => [null, ['pick', t]], plunge: (t) => [null, ['plunge', t]], lunge: (t) => [null, ['lunge', t]],
  enter: (t) => (t < 4.2 ? [null, null] : t < 4.7 + REAR ? [t < 4.2 + REAR ? ['rear', t - 4.2, 0, REAR] : ['land', t - 4.2 - REAR], ['hail', t - 4.2]] : [null, ['point', t - 4.7 - REAR]]),
};
const FEETED = new Set(['cutA', 'cutB', 'cutC', 'bowl', 'grope', 'flail', 'hoist', 'fix', 'guard', 'seek', 'pick', 'plunge', 'lunge']);
// what is shot at: whose it is (h the horse, k he, s his head), which bone, where on it
const ROLE = { Snout: ['h', 3, [0, 160, 118]], Crest: ['h', 20, [0, 158, 66]], Body: ['h', 2, [0, 108, 14]], Haunch: ['h', 1, [0, 112, -52]], FoUpL: ['h', 7, [20, 76, 39]], FoUpR: ['h', 10, [-20, 76, 39]], FoLoL: ['h', 8, [20, 30, 40]], FoLoR: ['h', 11, [-20, 30, 40]], HiUpL: ['h', 13, [18, 78, -58]], HiUpR: ['h', 16, [-18, 78, -58]], HiLoL: ['h', 14, [18, 30, -66]], HiLoR: ['h', 17, [-18, 30, -66]], Tail: ['h', 19, [0, 112, -104]],
  Rider: ['k', 2, [0, 118, 0]], Belt: ['k', 1, [0, 74, 0]], ArmFront: ['k', 7, [41, 116, -4]], ArmBack: ['k', 10, [-41, 116, -4]], CuffL: ['k', 8, [47, 88, 6]], CuffR: ['k', 11, [-47, 88, 6]], LegFront: ['k', 13, [16, 52, 4]], LegBack: ['k', 16, [-16, 52, 4]], ShinL: ['k', 14, [17, 24, 2]], ShinR: ['k', 17, [-17, 24, 2]], Head: ['s', 3, [0, 174, 4]] };
const _m = M4(), _n = M4(), _p = V3(), _q = Q4(), _s = V3(), _x = V3(), _y = V3(), _z = V3(), _e = new THREE.Euler();
export class Headless {
  constructor(B) {
    this.B = B; B.auraSize = 0; this.isKnight = true; this.Q = { swing: { cutA: [0.36, 0.58], cutB: [0.36, 0.58], cutC: [0.42, 0.58], sweep: [0.26, 0.46], flail: [0.1, 9] }, tip: [60, BLADE[1]] }; this.cur = { rt: [0, 0, 0] }; this.n = ''; this.t = 0; this.r = 0; this.turn = 0.6; this.span = 900; this.look = null; this.gaze = null; this.foot = false; this.shift = V3(); this.rootH = M4(); this.ride = M4(); this.rootK = M4(); this.rootB = M4(); this.T = 0; this.vel = V3(); this.velK = V3(); this.last = null; this.quiet = false;
    this.hp = V3(); this.hyaw = 0; this.ho = null; this.gone = false; this.head = 'hand'; this.hw = V3(); this.hq = Q4(); this.leg = null; this.legs = []; this.spin = 0; this.back = 0; this.seatV = M4(); this.fall = null;
  }
  get size() { return this.B.baseScale || SIZE; }
  make() {
    if (this.W) return true; if (!isFolk('Cinder') || !isFolk('Knight')) return false; this.W = new Body3D('Cinder', this.size, [1, 1, 1], null, 0); this.K = new Body3D('Knight', KZ, [1, 1, 1], null, 0); if (!this.W.gait || !this.K.gait) { this.W = null; return false; }
    this.g = this.W.gait; this.k = this.K.gait; this.W.visible = this.K.visible = true; this.W.feet = V3(); this.K.feet = V3(); return true;
  }
  set(act) { const n = act ? act.n : ''; if (n !== this.n) { this.was = this.n; if (n === 'unhorse') this.unseat(act.r || 0); else if (FEETED.has(n) && !this.foot) { this.foot = true; this.gone = true; } } this.n = n; this.t = act ? act.t : 0; if (act && act.r !== undefined) this.r = act.r; }
  at0(out) { return out.copy(this.B.feet).add(this.shift); }
  // he loses his horse: where both of them are at that moment, and where he will come down (r: which way, in degrees)
  unseat(r) { const B = this.B, a = r * Math.PI / 180; this.hp.copy(B.feet); this.hyaw = B.yaw3 || 0; this.fall = { d: V3(Math.sin(a), 0, Math.cos(a)), from: null, to: V3(B.feet.x + Math.sin(a) * 430, B.feet.y, B.feet.z + Math.cos(a) * 430), yaw: a + Math.PI }; this.ho = { t: 0, v: 0 }; }
  // ---- his head
  hop(x, y, z, T, H = 0, spin = 9) { this.legs.push({ x, y, z, T, H, spin }); if (this.legs.length > 8) this.legs.shift(); this.loosen(); }
  home(T = 0.4, H = 140) { this.legs.length = 0; this.leg = null; this.loosen(); this.legs.push({ home: true, x: 0, y: 0, z: 0, T, H, spin: 12 }); }
  loosen() { if (this.head === 'free') return; this.spot('head', this.hw); this.head = 'free'; if (this.k) { this.k.headM.decompose(_p, _q, _s); _m.multiplyMatrices(this.rootK, this.k.headM).decompose(_p, this.hq, _s); this.k.head = 'free'; this.k.hb = 1; } this.leg = null; this.vy = 0; }
  // and back: into his hand (when it is near enough to be caught), or onto his neck
  catchIt(T = 0.16) { this.legs.length = 0; this.leg = null; if (this.head === 'hand') return; this.head = 'hand'; if (this.k) this.k.put('hand', T); }
  wearIt(T = 0.3) { this.legs.length = 0; this.leg = null; this.head = 'neck'; if (this.k) this.k.put('neck', T); }
  headTick(dt) {
    if (this.head !== 'free') return; if (this.teeth) { this.hw.copy(this.teeth.p); this.hq.copy(this.teeth.q); if (this.k) { this.k.headW.compose(this.hw, this.hq, _s.set(KZ, KZ, KZ)); _n.makeTranslation(-SKULL.x, -SKULL.y, -SKULL.z); this.k.headW.multiply(_n); } return; } if (!this.leg && this.legs.length) { const L = this.legs.shift(); this.leg = { ...L, t: 0, x0: this.hw.x, y0: this.hw.y, z0: this.hw.z }; } const L = this.leg; let vx = 0, vz = 0;
    if (L) { L.t += dt; if (L.home) { const h = this.k ? this.k.hand(0, this.rootK, _z) : this.B.feet; L.x = h.x; L.y = h.y - 62; L.z = h.z; } const u = clamp(L.t / L.T, 0, 1), x = L.x0 + (L.x - L.x0) * u, z = L.z0 + (L.z - L.z0) * u, y = L.y0 + (L.y - L.y0) * u + 4 * u * (1 - u) * L.H; vx = (L.x - L.x0) / L.T; vz = (L.z - L.z0) / L.T; this.hw.set(x, y, z); if (u >= 1) { this.leg = null; this.bounced = (this.bounced || 0) + 1; if (L.home) { this.catchIt(0.10); return; } } }
    // it goes over its own forehead the way it is going; when it lies it turns its face to whoever it looks at
    const sp = Math.hypot(vx, vz); if (sp > 60) { _x.set(vz / sp, 0, -vx / sp); this.hq.premultiply(_q.setFromAxisAngle(_x, (L ? L.spin : 6) * dt)); this.hvel = (this.hvel || V3()).set(vx, 0, vz); } else if (this.look) { _e.set(0.10, Math.atan2(this.look.x - this.hw.x, this.look.z - this.hw.z), 0.22 * Math.sin(this.T * 2.4), 'YXZ'); this.hq.slerp(_q.setFromEuler(_e), Math.min(1, dt * 6)); if (this.hvel) this.hvel.set(0, 0, 0); }
    if (this.k) { this.k.headW.compose(this.hw, this.hq, _s.set(KZ, KZ, KZ)); _n.makeTranslation(-SKULL.x, -SKULL.y, -SKULL.z); this.k.headW.multiply(_n); }
  }
  // ---- a step of time
  tick(dt) {
    const B = this.B; if (!B.feet || !this.make()) return; this.T += dt; const s = this.size, W = this.W, K = this.K, g = this.g, k = this.k, F = this.at0(_p).clone(), yaw = B.yaw3 || 0, M = MOVES[this.n] ? MOVES[this.n](this.t) : [null, null], fl = this.floor || (() => F.y), flew = this.n === 'unhorse' && this.t > OFF;
    if (this.last && dt > 0) { const j = F.distanceTo(this.last); if (j < 900 * Math.max(dt, 0.016) * 6) { _x.copy(F).sub(this.last).divideScalar(dt); this.vel.lerp(_x, Math.min(1, dt * 14)); } else { g.has = k.has = false; } } this.last = F; this.rootB.compose(F, _q.setFromAxisAngle(UP, yaw), _s.set(s, s, s));
    // ---- the horse: under him, or on its own way
    const mounted = !this.foot && !this.ho; { const on = mounted && !this.ghosts; if (this.hOn !== on) { this.hOn = on; for (const P of B.parts || []) { const r = ROLE[P.role]; if (r && r[0] === 'h') P.visible = on; } } } if (mounted) { this.hp.copy(F); this.hyaw = yaw; W.feet.copy(F); W.yaw3 = yaw; } else if (!this.gone && this.ho) this.bolt(dt, W);
    if (!this.gone) { W.baseScale = s; W.hurtT = Math.max(0, (B.hurtT || 0) * 0.5); g.floor = this.floor || (() => W.feet.y); const A = this.ghosts ? null : M[0], v = mounted ? this.vel : this.ho && this.ho.vel ? this.ho.vel : this.velH || _z.set(0, 0, 0); g.tick(dt, { vel: v, grounded: !mounted || F.y < fl(F.x, F.z) + 70 || !!A, stance: this.horseDo || (A ? { n: A[0], t: A[1], u: A[2] || 0, T: A[3] } : null), look: mounted ? this.look : this.horseLook || null }); this.rootH.compose(W.feet, _q.setFromAxisAngle(UP, W.yaw3), _s.set(s, s, s)); }
    // ---- he: in the saddle, in the air, or on his feet
    if (this.n === 'unhorse' && this.t > OFF + FALL + 1.72 && !this.foot) { this.foot = true; } const sit = !this.foot && !flew; let seat = null;
    if (sit) {
      const G = g.bones(1), c = KZ / s; _m.copy(G[2]).multiply(_n.makeTranslation(SEAT.x, SEAT.y, SEAT.z)); this.ride.copy(_m).multiply(_n.makeScale(c, c, c)).multiply(M4().makeTranslation(-SIT.x, -SIT.y, -SIT.z)); this.rootK.multiplyMatrices(this.rootH, this.ride); _m.decompose(_x, _q, _s); _e.setFromQuaternion(_q, 'YXZ'); const R2D = 57.2958; seat = { y: (_x.y - SEAT.y) * s / KZ, a: [_e.x * R2D, _e.y * R2D, _e.z * R2D], run: clamp((Math.hypot(this.vel.x, this.vel.z) - 400) / 900, 0, 1) }; K.feet.copy(F); K.yaw3 = yaw;
    } else if (flew && !this.foot) {      // over the horse's ears, and down
      const q = this.fall || (this.fall = { d: V3(0, 0, 1), to: F.clone(), yaw }); if (!q.from) { q.from = this.rootK.clone(); } const u = clamp((this.t - OFF) / FALL, 0, 1); q.from.decompose(_x, _q, _s); const y1 = fl(q.to.x, q.to.z), e = V3().lerpVectors(_x, V3(q.to.x, y1, q.to.z), u); e.y += 4 * u * (1 - u) * 210; const Qe = Q4().setFromAxisAngle(UP, q.yaw), Qs = _q.clone().slerp(Qe, ease(u)); if (u < 1) Qs.multiply(Q4().setFromAxisAngle(_y.set(1, 0, 0), -6.2832 * u * (1 - u) * 1.1)); this.rootK.compose(e, Qs, _s.set(KZ, KZ, KZ)); K.feet.copy(V3(q.to.x, y1, q.to.z)); K.yaw3 = q.yaw; if (u >= 1 && !q.hit) { q.hit = true; this.fell = true; }
    } else { K.feet.copy(F); K.yaw3 = yaw; this.rootK.compose(F, _q.setFromAxisAngle(UP, yaw), _s.set(KZ, KZ, KZ)); }
    K.baseScale = KZ; K.hurtT = B.hurtT || 0; k.floor = this.floor || (() => F.y); k.head = this.head; k.back = this.back; this.headTick(dt); const R = this.own || M[1]; k.guard = this.ready ? 1 : 0; k.tick(dt, { vel: sit || flew ? _z.set(0, 0, 0) : this.vel, stance: R ? { n: R[0], t: R[1], u: R[2] } : null, look: this.gaze || this.look, seat, root: this.rootK }); this.key = -1;
  }
  // without him: round, and away to where it came from (away: a place the level names), and it is gone when it has got there
  bolt(dt, W) {
    const o = this.ho; if (!W.feet.lengthSq() || o.t === 0) { W.feet.copy(this.hp); W.yaw3 = this.hyaw; } o.t += dt; if (this.n === 'unhorse' && this.t < 2.3) { o.vel = o.vel || V3(); o.vel.set(0, 0, 0); return; } const to = this.away || V3(W.feet.x, 0, W.feet.z + 4000), dx = to.x - W.feet.x, dz = to.z - W.feet.z, l = Math.hypot(dx, dz), q = Math.atan2(dx, dz), d = Math.atan2(Math.sin(q - W.yaw3), Math.cos(q - W.yaw3)); W.yaw3 += clamp(d, -3.6 * dt, 3.6 * dt); o.v = Math.min(1250, o.v + 1500 * dt) * 1; const v = o.v * clamp(1.15 - Math.abs(d), 0.25, 1); W.feet.x += Math.sin(W.yaw3) * v * dt; W.feet.z += Math.cos(W.yaw3) * v * dt; if (this.floor) W.feet.y = this.floor(W.feet.x, W.feet.z); o.vel = (o.vel || V3()).set(Math.sin(W.yaw3) * v, 0, Math.cos(W.yaw3) * v); if (l < 130 || o.t > 12) { this.gone = true; this.ho = null; this.foot = true; }
  }
  // ---- what is asked of a boss's body
  matrix(Q, out) {
    const R = ROLE[Q.role]; if (!R) return false; if (!this.W || !this.last) { out.makeTranslation(...R[2]); return true; } const h = R[0] === 'h'; if (h && (this.gone || this.ghosts || this.ho)) { out.makeTranslation(0, -9000, 0); return true; } _n.copy(this.rootB).invert(); if (h) { out.copy(_n).multiply(this.rootH).multiply(this.g.bones(1)[R[1]]); } else out.copy(_n).multiply(this.rootK).multiply(this.k.bones(1)[R[1]]); out.multiply(_m.makeTranslation(...R[2])); return true;
  }
  flex() { return 0; }
  // places in the world: head (the middle of it), hand (his left fist), tip (the end of the sword), neck (where no head is), mouth (the horse's), mane, back
  spot(n, out = V3()) {
    if (!this.W || !this.last) return out.copy(this.B.feet || out); if (n === 'head') { if (this.head === 'free') return out.copy(this.hw); return this.k.on(3, SKULL, this.rootK, out); } if (n === 'hand') return this.k.hand(0, this.rootK, out); if (n === 'tip') return this.k.edge(BLADE[1], this.rootK, out); if (n === 'neck') return this.k.on(2, _x.set(0, 150, 0), this.rootK, out); if (n === 'chest') return this.k.on(2, _x.set(0, 112, 0), this.rootK, out);
    const w = this.g.bones(1); return out.copy(n === 'mouth' ? MOUTH : n === 'mane' ? _x.set(0, 176, 68) : n === 'tail' ? _x.set(0, 108, -112) : _x.set(0, 130, 0)).applyMatrix4(w[n === 'mouth' ? 3 : n === 'mane' ? 20 : n === 'tail' ? 19 : 1]).applyMatrix4(this.rootH);
  }
  hoof(i, out) { return out.copy(HOOVES[i]).applyMatrix4(this.g.bones(1)[this.g.F && [9, 12, 15, 18][i]]).applyMatrix4(this.rootH); }
  held(l, out) { if (!this.W || !this.last) return out.copy(this.B.feet || out); return this.k.edge(l, this.rootK, out); }
  draw(lod, tint, flash, glow) { if (!this.W || !this.last) return false; if (!this.gone && !this.ghosts) { this.g.bones(1); folkDraw(this.W, this.rootH, lod, tint, flash, glow); } this.k.bones(1); const b = this.pale || 1.22; _w3[0] = tint[0] * b; _w3[1] = tint[1] * b; _w3[2] = tint[2] * b; folkDraw(this.K, this.rootK, lod, _w3, flash, glow); return true; }
  wear(scene, root, o = {}) { if (!this.make() || !this.last) return false; if (!this.quiet) this.draw(o.lod || 0, o.tint || ONES, o.flash || 0, o.glow || null); this.d = this.d || { scene }; return true; }
  show() {} undress() { this.d = null; }
  still() { if (this.g) this.g.has = false; if (this.k) this.k.has = false; this.last = null; this.vel.set(0, 0, 0); }
}
const ONES = [1, 1, 1], _w3 = [1, 1, 1];
// ================================================================== what is shot at. His head most of all, wherever it is
const egg = (x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(1, 12, 9); g.scale(a, b, c); g.translate(x, y, z); return g; }, cyl = (r0, r1, a, b, x = 0, z = 0) => { const g = new THREE.CylinderGeometry(r1, r0, b - a, 10, 1); g.translate(x, (a + b) / 2, z); return g; }, kn = (gs) => gs.map((g) => { const c = KZ / SIZE; g.scale(1, 1, 1); void c; return g; });
const HITS = () => [['Snout', [egg(0, 14, -22, 17, 22, 26), egg(0, -8, 12, 11, 20, 24)]], ['Crest', [egg(0, 0, 0, 16, 34, 28)]], ['Body', [egg(0, 0, 0, 30, 36, 44)]], ['Haunch', [egg(0, 2, 0, 25, 27, 36)]], ...['L', 'R'].flatMap((s) => [['FoUp' + s, [cyl(10, 13, -26, 26)]], ['FoLo' + s, [cyl(9, 10, -22, 24)]], ['HiUp' + s, [cyl(11, 15, -28, 28)]], ['HiLo' + s, [cyl(9, 11, -20, 24)]]]), ['Tail', [egg(0, -6, -6, 12, 20, 26)]],
  ['Rider', kn([cyl(25, 34, -24, 20), cyl(34, 18, 20, 38)])], ['Belt', kn([cyl(27, 24, -22, 14)])], ['ArmFront', kn([egg(0, 2, 0, 16, 22, 17)])], ['ArmBack', kn([egg(0, 2, 0, 16, 22, 17)])], ['CuffL', kn([egg(0, 0, 4, 13, 20, 18)])], ['CuffR', kn([egg(0, 0, 4, 13, 20, 18)])], ['LegFront', kn([cyl(12, 14, -16, 18)])], ['LegBack', kn([cyl(12, 14, -16, 18)])], ['ShinL', kn([cyl(13, 12, -24, 16)])], ['ShinR', kn([cyl(13, 12, -24, 16)])], ['Head', kn([egg(0, 0, 0, 29, 29, 30)])]];
export function knightBody() { addBlight('B_Knight', { height: 172, beast: false, lean: 0, reach: 1, parts: HITS().map(([role, geos]) => ({ role, at: ROLE[role][2], geos })) }); }
madeHere('B_Knight', knightBody); void HANDLE;
