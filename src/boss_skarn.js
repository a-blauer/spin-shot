// (NOTES 577) Skarn on Grimtooth, the end of level 27: two bodies and one fight. The wolf's feet, back, neck and jaws are wolf.js; what the goblin does in the saddle is skarn_moves.js; here the one is
// put on the back of the other, given what he holds, and made into something that can be hit. What they do with it is boss_skarn_ai.js.
//
// Whoever has them (B: a creature of the game, or a level that lets them play a scene) says where they stand (feet), which way (yaw3) and what they are in the middle of: set({ n, t }).
//   where the goblin is:  seat  in the saddle     drag  behind the wolf by one foot     own  somewhere by himself (put: a matrix)     mouth  in the wolf's jaws, by the seat of his trousers
// Lengths are the wolf's own (150 to the top of his back), and he is SIZE of ours to one of those.
import * as THREE from 'three';
import { addBlight, madeHere } from './blight.js';
import { isFolk, folkDraw } from './folk.js';
import { Body3D } from './body3d.js';
import { SkarnGait, KS, SIT, GRIP, EDGE, HAFT, LOW } from './skarn_moves.js';
import { SEAT, MOUTH } from './wolf.js';
import { thing } from './pickup3d.js';
import { V3, clamp } from './bosskit.js';
import { toonMaterial } from './render.js';

export const SIZE = 2.0, LEAP = 0.62, THROW = 0.62, LOOSE = 0.345, DROP = 0.60, LET = 0.39, TOSS = 1.03, ROPE = 175;      // how long he is in the air; a hatchet, and when it leaves his hand; a bomb; the bone; the rope he hangs on
const R2D = 180 / Math.PI, M4 = () => new THREE.Matrix4(), Q4 = () => new THREE.Quaternion(), ONE = V3(1, 1, 1), UP = V3(0, 1, 0), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// what each thing they do is, for the wolf and for the goblin: [stance, its time, how far along (0..1), how long it is]
const MOVES = {
  crouch: (t) => [['crouch', t], ['point', t]], leap: (t) => [['leap', t, t / LEAP, LEAP], ['fly', t]], land: (t) => [['land', t], ['slam', t]], bite: (t) => [['bite', t], ['brace', t]], snap: (t) => [['bite', t + 0.1], ['brace', t + 0.1]],
  cutL: (t) => [null, ['cutL', t]], cutR: (t) => [null, ['cutR', t]], throw: (t) => [null, ['throw', t % THROW]], drop: (t) => [null, ['drop', t % DROP]], horn: (t) => [['howl', t], ['horn', t]],
  bone: (t) => [['beg', t], ['bone', t]], fetch: (t) => [null, ['cling', t]], skid: (t) => [['skid', t], ['rattle', t]], worry: (t) => [['worry', t], ['rattle', t]], spit: (t) => [['shake', t], ['brace', t]],
  gallop: () => [null, null], slip: (t) => [null, ['off', t]], drag: (t) => [null, ['drag', t]], climb: (t) => [null, ['climb', t]], stalk: (t) => [['stalk', t], ['twirl', t]], roar: (t) => [t < 1.72 ? ['rear', Math.max(0, t - 0.22), 0, 1.5] : ['land', t - 1.72], ['roar', t]],
  // over the edge of the rock: he howls up there first
  enter: (t) => (t < 1.5 ? [['howl', t + 0.25], ['roar', t + 0.1]] : t < 1.72 ? [['crouch', (t - 1.5) * 1.6], ['point', t - 1.5]] : t < 2.42 ? [['leap', t - 1.72, (t - 1.72) / 0.7, 0.7], ['fly', t - 1.72]] : t < 2.8 ? [['land', t - 2.42], ['slam', t - 2.42]] : [['stalk', t - 2.8], ['twirl', t - 2.8]]),
};
const WHERE = { slip: 'drag', drag: 'drag' };
const ROLE = { Snout: ['w', 3, [0, 141, 108]], Neck: ['w', 20, [0, 126, 64]], Body: ['w', 2, [0, 104, 20]], Haunch: ['w', 1, [0, 104, -46]], ArmUpL: ['w', 7, [21, 84, 31]], ArmUpR: ['w', 10, [-21, 84, 31]], ArmLoL: ['w', 8, [22, 47, 31]], ArmLoR: ['w', 11, [-22, 47, 31]], PawL: ['w', 9, [22, 9, 44]], PawR: ['w', 12, [-22, 9, 44]], ThighL: ['w', 13, [18, 86, -40]], ThighR: ['w', 16, [-18, 86, -40]], ShinL: ['w', 14, [21, 50, -48]], ShinR: ['w', 17, [-21, 50, -48]], LegFront: ['w', 15, [21, 12, -56]], LegBack: ['w', 18, [-21, 12, -56]], Tail: ['w', 19, [0, 94, -112]], Rider: ['k', 2, [0, 84, 0]], Head: ['k', 3, [0, 124, 9]] };
const _m = M4(), _n = M4(), _p = V3(), _q = Q4(), _s = V3(), _x = V3(), _y = V3(), _z = V3(), _e = new THREE.Euler();

export class Skarn {
  constructor(B) { this.B = B; B.auraSize = 0; this.isSkarn = true; this.Q = { swing: { cutL: [0.19, 0.44], cutR: [0.19, 0.44], land: [0, 0.10] }, tip: [30, 88] }; this.cur = { rt: [0, 0, 0] }; this.n = ''; this.t = 0; this.turn = 0.62; this.span = 900; this.look = null; this.eye = null; this.where = 'seat'; this.shift = V3(); this.rootW = M4(); this.ride = M4(); this.lp = V3(); this.lq = Q4(); this.fp = V3(); this.fq = Q4(); this.bl = 1; this.blT = 0.3; this.vel = V3(); this.last = null; this.drag = null; this.put = M4(); this.T = 0; this.bare = {}; this.quiet = false; this.alive = true; }
  get size() { return this.B.baseScale || SIZE; }
  make() {
    if (this.W) return true; if (!isFolk('Grimtooth') || !isFolk('Skarn')) return false; const s = this.size; this.W = new Body3D('Grimtooth', s, [1, 1, 1], null, 0); this.K = new Body3D('Skarn', s * KS, [1, 1, 1], null, 0); if (!this.W.gait || !this.K.kind) { this.W = null; return false; }
    this.g = this.W.gait; this.r = this.K.gait = new SkarnGait(this.K); this.W.visible = this.K.visible = true; this.W.feet = V3(); this.K.feet = V3(); return true;
  }
  set(act) { const n = act ? act.n : ''; this.n = n; this.t = act ? act.t : 0; }
  // where he is: the ground under him on this machine
  at0(out) { return out.copy(this.B.feet).add(this.shift); }
  tick(dt) {
    const B = this.B; if (!B.feet || !this.make()) return; this.T += dt; const F = this.at0(_p).clone(), y = B.yaw3 || 0, s = this.size, W = this.W, K = this.K, g = this.g; if (this.last && dt > 0) { const j = F.distanceTo(this.last); if (j < 900 * Math.max(dt, 0.016) * 6) { _x.copy(F).sub(this.last).divideScalar(dt); this.vel.lerp(_x, Math.min(1, dt * 14)); } else g.has = false; } this.last = F;
    W.feet.copy(F); W.yaw3 = y; W.baseScale = s; K.baseScale = s * KS; W.hurtT = Math.max(0, (B.hurtT || 0) * 0.5); g.floor = this.floor || (() => F.y); const M = MOVES[this.n] ? MOVES[this.n](this.t) : [null, this.idle(dt)], A = M[0], R = this.own || M[1], fl = g.floor(F.x, F.z);
    g.tick(dt, { vel: this.vel, grounded: F.y < fl + 70 || !!A, stance: A ? { n: A[0], t: A[1], u: A[2] || 0, T: A[3] } : null, look: this.eye || this.look }); this.rootW.compose(F, _q.setFromAxisAngle(UP, y), _s.set(s, s, s));
    // ---- the goblin: where he is, on the wolf or off him
    const wh = this.own ? this.where : WHERE[this.n] || 'seat'; if (wh !== this.where0) { if (this.where0) { this.fp.copy(this.lp); this.fq.copy(this.lq); this.bl = 0; this.blT = wh === 'drag' ? 0.34 : wh === 'seat' ? 0.5 : wh === 'mouth' ? 0.2 : 0.12; } this.where0 = wh; this.drag = null; }
    this.bl = Math.min(1, this.bl + dt / this.blT); const G = g.bones(1), seat = _m.copy(G[2]).multiply(_n.makeTranslation(SEAT.x, SEAT.y, SEAT.z)); let run = clamp((Math.hypot(this.vel.x, this.vel.z) - 500) / 700, 0, 1), S = { run, hurt: B.hurtT || 0, look: null, shake: this.n === 'worry' ? 1 : this.n === 'spit' && this.t < 1 ? 0.7 : 0 };
    if (wh === 'seat') { seat.decompose(this.lp, this.lq, _s); _e.setFromQuaternion(this.lq, 'YXZ'); S.a = [_e.x * R2D, _e.y * R2D, _e.z * R2D]; S.y = (this.lp.y - SEAT.y) / KS; S.wy = (F.y + this.lp.y * s) / (s * KS); }
    else if (wh === 'drag') this.dragged(dt, G, s); else if (wh === 'mouth') this.jawed(G); else this.local(this.put);
    if (this.bl < 1) { const w = ease(this.bl), h = this.where0 === 'seat' ? 46 * Math.sin(Math.PI * w) : 0; this.lp.lerpVectors(this.fp, this.lp, w); this.lp.y += h; _q.copy(this.lq); this.lq.slerpQuaternions(this.fq, _q, w); }
    this.ride.compose(this.lp, this.lq, _s.set(KS, KS, KS)).multiply(_n.makeTranslation(-SIT.x, -SIT.y, -SIT.z));
    // whoever he looks at, seen from the saddle
    const L = this.gaze !== undefined ? this.gaze : this.look; if (L && wh !== 'drag') { _n.multiplyMatrices(this.rootW, this.ride); _x.set(0, 118, 8).applyMatrix4(_n); _y.copy(L).sub(_x); _q.setFromRotationMatrix(_z ? _m.extractRotation(_n) : _n).invert(); _y.applyQuaternion(_q); S.look = [Math.atan2(_y.x, _y.z) * R2D, Math.atan2(_y.y, Math.hypot(_y.x, _y.z)) * R2D]; }
    K.feet.copy(F); this.r.set(R ? R[0] : '', R ? R[1] : 0); this.r.ride(dt, S); this.key = -1;
  }
  // between two things: now and then he twirls the cleaver, or scratches himself
  idle(dt) { this.idT = (this.idT === undefined ? 2 : this.idT) - dt; if (this.idT <= 0 && !this.idN) { this.idN = Math.random() < 0.65 ? 'twirl' : 'scratch'; this.idK = 0; } if (this.idN) { this.idK += dt; const n = this.idN, t = this.idK; if (t > (n === 'twirl' ? 0.9 : 1.3)) { this.idN = null; this.idT = 2.5 + 3 * Math.random(); } return [n, t]; } return null; }
  local(m) { _n.copy(this.rootW).invert().multiply(m); _n.decompose(this.lp, this.lq, _s); _x.copy(SIT).multiplyScalar(KS).applyQuaternion(this.lq); this.lp.add(_x); }
  // over the wolf's tail and after it, by a rope round one ankle, on his back mostly. A foot comes after the rope as something on a rope does, and his head comes after his foot
  dragged(dt, G, s) {
    const A = this.ra = (this.ra || V3()).set(0, 136, -32).applyMatrix4(G[2]).applyMatrix4(this.rootW), LB = 112 * KS * s, LR = ROPE * s, fl = this.floor || (() => A.y - 270), y = this.B.yaw3 || 0; if (!this.drag) { const b = V3(-Math.sin(y), 0, -Math.cos(y)); this.drag = { p: A.clone().addScaledVector(b, LR * 0.5), q: A.clone().addScaledVector(b, LR * 0.5 + LB), h: 150, v: 120, hq: 190, vq: 200, r: 0 }; } const D = this.drag, sp = Math.hypot(this.vel.x, this.vel.z), LOW_ = 20 * KS * s;
    const pull = (p, a, l) => { const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz) || 1; if (d > l) { p.x = a.x + dx / d * l; p.z = a.z + dz / d * l; } }; pull(D.p, A, Math.sqrt(Math.max(900, LR * LR - (A.y - D.p.y) ** 2))); { const dx = D.q.x - D.p.x, dz = D.q.z - D.p.z, d = Math.hypot(dx, dz) || 1; D.q.x = D.p.x + dx / d * LB; D.q.z = D.p.z + dz / d * LB; }
    for (const [h, v] of [['h', 'v'], ['hq', 'vq']]) { D[v] -= 2600 * dt; D[h] += D[v] * dt; if (D[h] < 0) { D[h] = 0; if (D[v] < -200) D.hit = (D.hit || 0) + 1; D[v] = sp > 400 ? 130 + 300 * Math.random() * Math.random() : 0; } } D.p.y = fl(D.p.x, D.p.z) + LOW_ + D.h; D.q.y = fl(D.q.x, D.q.z) + LOW_ * 1.5 + D.hq; D.r += dt * (1.6 + sp / 700);
    _y.copy(D.q).sub(D.p).normalize(); const a = 1.1 * Math.sin(D.r) + 0.35 * Math.sin(D.r * 2.7), up = _z.set(0, 1, 0); up.addScaledVector(_y, -up.dot(_y)).normalize().applyAxisAngle(_y, a); const x = V3().crossVectors(_y, up); _m.makeBasis(x, _y, up).setPosition(D.p); _m.scale(_s.set(KS * s, KS * s, KS * s)); _m.multiply(_n.makeTranslation(-16, -10, 3)); this.local(_m);
  }
  jawed(G) { _m.copy(G[3]).multiply(_n.makeTranslation(MOUTH.x, MOUTH.y + 1, MOUTH.z - 6)); _m.multiply(_n.makeRotationFromEuler(_e.set(0.5, 1.35, 0.1, 'YXZ'))); _m.decompose(this.lp, this.lq, _s); _x.set(0, -10 * KS, 22 * KS).applyQuaternion(this.lq); this.lp.add(_x); }
  // ---- what is asked of a boss's body
  solve() { const w = this.g.bones(1), k = this.r.bones(1); return [w, k]; }
  matrix(Q, out) { const R = ROLE[Q.role]; if (!R) return false; if (!this.W || !this.last) { out.makeTranslation(...R[2]); return true; } const [w, k] = this.solve(); if (R[0] === 'w') out.copy(w[R[1]]); else out.copy(this.ride).multiply(k[R[1]]); out.multiply(_n.makeTranslation(...R[2])); if (this.shift.lengthSq() > 1) out.premultiply(_n.makeTranslation(0, this.shift.y / this.size, 0)); return true; }
  flex() { return 0; }
  // places in the world: hand (the one without the cleaver), edge (the end of the cleaver), mouth, head, back
  spot(n, out = V3()) { if (!this.W || !this.last) return out.copy(this.B.feet || out); const [w, k] = this.solve(); if (n === 'mouth') return out.copy(MOUTH).applyMatrix4(w[3]).applyMatrix4(this.rootW); if (n === 'tail') return out.set(0, 60, -130).applyMatrix4(w[1]).applyMatrix4(this.rootW); const b = n === 'hand' ? 12 : n === 'edge' ? 9 : n === 'head' ? 3 : 1; out.copy(n === 'hand' ? GRIP[1] : n === 'edge' ? EDGE : n === 'head' ? _x.set(0, 124, 12) : _x.set(0, 60, 0)); return out.applyMatrix4(k[b]).applyMatrix4(this.ride).applyMatrix4(this.rootW); }
  // along the cleaver, l from his fist: for the line it leaves in the air (bossact.js trailTick)
  held(l, out) { if (!this.W || !this.last) return out.copy(this.B.feet || out); const [, k] = this.solve(); return out.copy(GRIP[0]).addScaledVector(HAFT[0], l).applyMatrix4(k[9]).applyMatrix4(this.ride).applyMatrix4(this.rootW); }
  // ---- what is in his free hand, by what he is doing: [what, how big, how far along it he holds it]
  toy() { const n = this.r ? this.r.n : '', t = this.r ? this.r.at : 0; if (this.bare.hand) return null; return n === 'throw' && t > 0.10 && t < LOOSE ? ['hatchet', 66, 0.24] : n === 'horn' && t > 0.10 && t < 1.66 ? ['gobhorn', 74, 0.18] : n === 'drop' && t > 0.12 && t < LET ? ['bomb', 40, -0.42] : n === 'bone' && t > 0.20 && t < TOSS ? ['bone', 104, 0.22] : null; }
  draw(lod, tint, flash, glow) { if (!this.W || !this.last) return false; this.solve(); folkDraw(this.W, this.rootW, lod, tint, flash, glow); _m.multiplyMatrices(this.rootW, this.ride); folkDraw(this.K, _m, lod, tint, flash, glow); return true; }
  wear(scene, root, o = {}) {
    if (!this.make() || !this.last) return false; if (!this.quiet) this.draw(o.lod || 0, o.tint || ONES, o.flash || 0, o.glow || null); const D = this.d || (this.d = { scene, toys: {} }), T = this.quiet ? null : this.toy(); for (const k in D.toys) D.toys[k].visible = !!T && T[0] === k;
    if (T) { let g = D.toys[T[0]]; if (!g) { g = D.toys[T[0]] = thing(T[0]); g.matrixAutoUpdate = false; scene.add(g); } g.visible = true; const k = this.r.bones(1); _y.copy(HAFT[1]); _x.copy(LOW[1]).addScaledVector(_y, -LOW[1].dot(_y)).normalize(); _z.crossVectors(_x, _y); g.matrix.multiplyMatrices(this.rootW, this.ride).multiply(k[12]).multiply(_n.makeBasis(_x, _y, _z).setPosition(GRIP[1])).multiply(_n.makeTranslation(0, T[2] * T[1], 0)).multiply(_n.makeScale(T[1], T[1], T[1])); g.matrixWorldNeedsUpdate = true; }
    // the bone in the wolf's jaws, once he has it; the rope from the saddle to the goblin's ankle
    { const on = !this.quiet && ((this.n === 'skid' && this.t > 0.02) || this.n === 'worry'); let g = D.jaws; if (on && !g) { g = D.jaws = thing('bone'); g.matrixAutoUpdate = false; scene.add(g); } if (g) { g.visible = on; if (on) { g.matrix.multiplyMatrices(this.rootW, this.g.bones(1)[3]).multiply(_n.makeTranslation(MOUTH.x, MOUTH.y + 3, MOUTH.z - 12)).multiply(_n.makeRotationFromEuler(_e.set(0.2, 0.12, 1.5708, 'YXZ'))).multiply(_n.makeScale(74, 74, 74)); g.matrixWorldNeedsUpdate = true; } } }
    { const on = !this.quiet && !!this.drag && this.where0 === 'drag', r = D.rope || (on ? (D.rope = rope(scene)) : null); if (r) { r.visible = on; if (on) { _n.multiplyMatrices(this.rootW, this.ride).multiply(this.r.bones(1)[15]); _p.set(16, 11, -3).applyMatrix4(_n); ropeTo(r, this.ra, _p, ROPE * this.size); } } }
    return true;
  }
  show(on) { const D = this.d; if (D && !on) { for (const k in D.toys) D.toys[k].visible = false; if (D.jaws) D.jaws.visible = false; if (D.rope) D.rope.visible = false; } }
  undress() { const D = this.d; if (!D) return; this.d = null; for (const k in D.toys) D.toys[k].removeFromParent(); if (D.jaws) D.jaws.removeFromParent(); if (D.rope) { D.rope.removeFromParent(); D.rope.geometry.dispose(); } }
  // his jaws do not stay with him when he goes over the edge: nothing swings after a jump from one place to another
  still() { if (this.g) this.g.has = false; this.last = null; this.vel.set(0, 0, 0); this.bl = 1; }
}
const ONES = [1, 1, 1]; void ONE;
// a rope from a to b, so long: what is too much of it hangs down
const RN = 10, RS = 5; let RMAT = null;
function rope(scene) { const g = new THREE.BufferGeometry(), I = [], c = new Float32Array((RN + 1) * RS * 3); for (let i = 0; i <= RN; i++) for (let j = 0; j < RS; j++) { const k = (i * RS + j) * 3, l = 0.8 + 0.2 * ((i + j) % 2); c[k] = 0.80 * l; c[k + 1] = 0.67 * l; c[k + 2] = 0.44 * l; if (i < RN) { const a = i * RS + j, b = i * RS + (j + 1) % RS; I.push(a, b, a + RS, b, b + RS, a + RS); } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c.length), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(c.length), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(I); const m = new THREE.Mesh(g, RMAT || (RMAT = toonMaterial({ vcol: true, double: true }))); m.frustumCulled = false; m.matrixAutoUpdate = false; scene.add(m); return m; }
function ropeTo(m, a, b, L) { const g = m.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, d = a.distanceTo(b), sag = Math.sqrt(Math.max(0, L * L - d * d)) * 0.42, u = _x.copy(b).sub(a).normalize(), s = _y.set(u.z, 0, -u.x).normalize(), w = _z.crossVectors(u, s); for (let i = 0; i <= RN; i++) { const t = i / RN, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t), z = a.z + (b.z - a.z) * t; for (let j = 0; j < RS; j++) { const h = j / RS * 6.2832, c = Math.cos(h), q = Math.sin(h), k = (i * RS + j) * 3, nx = s.x * c + w.x * q, ny = s.y * c + w.y * q, nz = s.z * c + w.z * q; N[k] = nx; N[k + 1] = ny; N[k + 2] = nz; P[k] = x + nx * 4.2; P[k + 1] = y + ny * 4.2; P[k + 2] = z + nz * 4.2; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }

// ================================================================== what is shot at. The goblin is the one to hit: his head most
const egg = (x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(1, 12, 9); g.scale(a, b, c); g.translate(x, y, z); return g; }, cyl = (r0, r1, a, b, x = 0, z = 0) => { const g = new THREE.CylinderGeometry(r1, r0, b - a, 10, 1); g.translate(x, (a + b) / 2, z); return g; };
const K1 = (g) => { g.scale(1, 1, 1); return g; };
const HITS = () => [['Snout', [egg(0, 8, -22, 19, 20, 26), egg(0, -4, 14, 12, 14, 26)]], ['Neck', [egg(0, 0, 0, 25, 29, 32)]], ['Body', [egg(0, 0, 6, 31, 37, 44)]], ['Haunch', [egg(0, 0, 4, 26, 28, 44)]], ...['L', 'R'].flatMap((s) => [['ArmUp' + s, [cyl(12, 15, -22, 18)]], ['ArmLo' + s, [cyl(9, 11, -20, 20)]], ['Paw' + s, [egg(0, 2, 4, 14, 14, 20)]], ['Thigh' + s, [egg(0, 0, 0, 15, 26, 21)]], ['Shin' + s, [cyl(9, 12, -18, 20)]]]), ['LegFront', [egg(0, 2, 4, 13, 16, 18)]], ['LegBack', [egg(0, 2, 4, 13, 16, 18)]], ['Tail', [egg(0, 0, 0, 13, 14, 32)]], ['Rider', [cyl(27, 31, -42, 8), cyl(31, 16, 8, 24)].map(K1)], ['Head', [egg(0, 0, 2, 26, 25, 26)]]];
export function skarnBody() { addBlight('B_Skarn', { height: 172, beast: false, lean: 0, reach: 1, parts: HITS().map(([role, geos]) => ({ role, at: ROLE[role][2], geos })) }); }
madeHere('B_Skarn', skarnBody);
