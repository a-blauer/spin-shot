// (NOTES 611) Father Tallow, the end of level 39: a body (tallow.js), two hands that are bodies of their own, later four; the strings of wax they hang on when they are farther off than his sleeves go; every flame on him; and the puddle
// he is when he is in a hurry. What they do with it: boss_tallow_ai.js.
//   set({ n, t, r })   what he is in the middle of. r is one whole number (only that goes over the net): flick: which hand; reach: how far, which way and which hand (packR); pour, lights: how many
//   seat               where his organ is, { p, yaw } in the world: the level says so (rules_candle.js). Without one he has nowhere to play
//   four               he has two more hands: the first two stay at the organ for good
//   strike(k)          somebody has heard key k: one of the fingers that play goes down
import * as THREE from 'three';
import { addBlight, madeHere } from './blight.js';
import { isFolk, folkDraw } from './folk.js';
import { Body3D } from './body3d.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { shape } from './propkit.js';
import { turned } from './hewn.js';
import { flames } from './props_hollow.js';
import { V3, clamp } from './bosskit.js';
import { TSZ, CROWN, SHOULD, FACE, BROW, BREAST, FLICK, REACHT, SINK, OYH, TOCT, ease } from './tallow.js';

const TAU = Math.PI * 2, D2R = Math.PI / 180, { sin, cos, min, max, PI } = Math, M4 = () => new THREE.Matrix4(), Q4 = () => new THREE.Quaternion(), UP = V3(0, 1, 0), ONES = [1, 1, 1], _w3 = [1, 1, 1], mix = (a, b, k) => a + (b - a) * k;
export const packR = (deg, len, side) => (Math.round(len / 25) * 360 + ((Math.round(deg) % 360) + 360) % 360) * 2 + (side ? 1 : 0), unpackR = (r) => { const s = r & 1, q = r >> 1; return { side: s, a: (q % 360) * D2R, len: Math.floor(q / 360) * 25 }; };
// what each thing he does is for his body: [its name there, its time, u]; and how much of him is a puddle
const MOVES = { flick: (t, r) => ['flick', t, r & 1], reach: (t, r) => ['reach', t, r & 1], pour: (t, r) => ['pour', t, r || 3], lights: (t, r) => ['lights', t, r || 3], clap: (t) => ['clap', t], sink: (t) => ['sink', t], slide: (t) => ['slide', t], up: (t) => ['up', t], seat: (t) => ['play', t], play: (t) => ['play', t], turn: (t) => ['turn', t], enter: (t) => ['turn', t], grow: (t) => ['grow', t], blaze: (t) => ['blaze', t], toccata: (t) => ['toccata', t], flinch: (t) => ['flinch', t], end: (t) => ['end', t] };
const MELT = { sink: (t) => ease(t / SINK), slide: () => 1, up: (t) => 1 - ease(t / 0.26), seat: (t) => 1 - ease(t / 0.4), end: (t) => ease((t - 3.9) / 1.3) };      // (at the end he runs down altogether, and his head goes under last)
const ROLE = { Head: [3, [0, 184, 15]], Hood: [5, [0, 228, 2]], Body: [2, [0, 142, 2]], Belt: [1, [0, 104, -4]], Skirt: [1, [0, 48, -6]], ArmFront: [7, [32, 139, -4]], ArmBack: [10, [-32, 139, -4]], CuffL: [8, [43, 110, 10]], CuffR: [11, [-43, 110, 10]], Pool: [-1, [0, 6, 0]] };
// ---- a flame, a string of wax, a puddle with its rim rolled
const flame = ['h9flame', shape((G) => { flames(G, 27, 11.5, 3, 0.6, [0xffb648, 0xff9a2e, 0xffc860], 0xff6a14); G.place(0, { z: -1.5 }); })];
const puddle = ['h9puddle', shape((G) => { turned(G, 26, [[100, 0], [95, 7], [83, 12], [62, 13], [30, 16], [0.5, 17]], (i, j) => [0xe2cb94, 0xd2b67c, 0xefdcaa][(i + j) % 3], { k: 5 }); })];
const _m = M4(), _n = M4(), _p = V3(), _q = Q4(), _s = V3(), _x = V3(), _y = V3(), _z = V3(), _a = V3(), _b = V3();
const NF = CROWN.length + SHOULD.length + 20;
class Strings {      // up to four strings of wax, each a tube that sags, thin in the middle and thick where it is held
  constructor() { const N = (this.N = 14), K = (this.K = 7), g = (this.g = new THREE.BufferGeometry()), n = 4 * (N + 1) * K, ix = []; this.P = new Float32Array(n * 3); this.O = new Float32Array(n * 3); const C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = i % 3 ? [0.80, 0.70, 0.46] : [0.90, 0.82, 0.60]; C.set(c, i * 3); } for (let r = 0; r < 4; r++) for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = (r * (N + 1) + i) * K + j, b = (r * (N + 1) + i) * K + (j + 1) % K; ix.push(a, b, b + K, a, b + K, a + K); }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.O, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(ix); this.m = new THREE.Mesh(g, toonMaterial({ vcol: true, double: true })); this.m.frustumCulled = false; this.m.visible = false; this.k = 0; }
  begin() { this.k = 0; this.P.fill(0); }
  add(A, B, r0, r1, sag, t) {
    if (this.k > 3) return; const { N, K, P, O } = this, o = this.k++ * (N + 1) * K * 3, mid = (u) => r0 + (r1 - r0) * u, L = A.distanceTo(B), thin = clamp(1 - L / 2600, 0.34, 1); for (let i = 0; i <= N; i++) { const u = i / N, c = _a.lerpVectors(A, B, u); c.y -= sag * 4 * u * (1 - u); c.y += 5 * sin(u * 17 + t * 9) * u * (1 - u) * 4; _z.subVectors(B, A); _z.y -= sag * 4 * (1 - 2 * u); _z.normalize(); _x.crossVectors(UP, _z); if (_x.lengthSq() < 0.01) _x.set(1, 0, 0); _x.normalize(); _y.crossVectors(_z, _x); const e = abs01(u), r = mid(u) * (thin + (1 - thin) * e) * (1 + 0.16 * sin(u * 31)); for (let j = 0; j < K; j++) { const a = j / K * TAU, x = cos(a), y = sin(a), q = o + (i * K + j) * 3; for (let d = 0; d < 3; d++) { const nn = _x.getComponent(d) * x + _y.getComponent(d) * y; O[q + d] = nn; P[q + d] = c.getComponent(d) + nn * r; } } }
  }
  end() { this.m.visible = this.k > 0; if (!this.k) return; this.g.attributes.position.needsUpdate = true; this.g.attributes.normal.needsUpdate = true; }
}
const abs01 = (u) => (2 * u - 1) ** 4;
export class Tallow {
  constructor(B) {
    this.B = B; B.auraSize = 0; this.isTallow = true; this.Q = { swing: {}, tip: [60, 90] }; this.cur = { rt: [0, 0, 0] }; this.n = ''; this.t = 0; this.r = 0; this.look = null; this.melt = 0; this.root = M4(); this.T = Math.random() * 9; this.vel = V3(); this.last = null; this.quiet = false; this.four = false; this.seat = null; this.hr = [M4(), M4(), M4(), M4()]; this.tap = new Float32Array(20); this.fire = 1; this.lit = new Float32Array(NF).fill(1); this.out = new Set(); this.hv = 0; this.ho = [0, 0]; this.fx = V3();
  }
  get size() { return this.B.baseScale || TSZ; }
  // how fast he turns to whatever he is after (body3d.js); at his organ, and while the level turns him round, not at all
  get turn() { const n = this.n; return n === 'seat' || n === 'play' || n === 'enter' || n === 'turn' || n === 'grow' ? 0 : n === 'slide' || n === 'sink' ? 1.5 : n === 'reach' ? 0.85 : 1.05; }
  make() {
    if (this.W) return true; if (!isFolk('Tallow') || !isFolk('TalHandL')) return false; const mk = (n) => new Body3D(n, this.size, [1, 1, 1], null, 0); this.W = mk('Tallow'); this.H = ['TalHandL', 'TalHandR', 'TalHandL', 'TalHandR'].map(mk); if (!this.W.gait) { this.W = null; return false; } this.g = this.W.gait; this.h = this.H.map((b) => b.gait); for (const b of [this.W, ...this.H]) { b.visible = true; b.feet = V3(); } return true;
  }
  set(act) { const n = act ? act.n : ''; if (n !== this.n) { this.was = this.n; if (n === 'grow') this.grown = false; } this.n = n; this.t = act ? act.t : 0; if (act && act.r !== undefined) this.r = act.r | 0; }
  strike(k) { const i = (k * 7 + 3) % 10; this.tap[(this.four ? 10 : 0) + i] = 1; }
  // ---- a step of time
  tick(dt) {
    const B = this.B; if (!B.feet || !this.make()) return; this.T += dt; const s = this.size, W = this.W, g = this.g, F = _p.copy(B.feet).clone(), yaw = B.yaw3 || 0, A = MOVES[this.n] ? MOVES[this.n](this.t, this.r) : null;
    if (this.last && dt > 0) { const j = F.distanceTo(this.last); if (j < 1500 * max(dt, 0.016) * 4) { _x.copy(F).sub(this.last).divideScalar(dt); this.vel.lerp(_x, min(1, dt * 12)); } else this.vel.set(0, 0, 0); } this.last = F; this.root.compose(F, _q.setFromAxisAngle(UP, yaw), _s.set(s, s, s)); _n.copy(this.root).invert();
    const want = MELT[this.n] ? MELT[this.n](this.t) : 0; this.melt = MELT[this.n] ? want : max(0, this.melt - dt * 4); g.melt = this.melt; g.deep = this.n === 'end' ? ease((this.t - 5.0) / 0.9) : 0; if (this.n === 'grow' && this.t > 0.64 && !this.grown) { this.grown = true; this.four = true; for (let i = 0; i < 2; i++) { const a = this.h[i], b = this.h[i + 2]; for (let f = 0; f < 5; f++) { b.c[f] = a.c[f].slice(); b.q[f] = a.q[f].slice(); } } this.fly = 0; this.from = [this.hr[0].clone(), this.hr[1].clone()]; }
    // the hand that is out on its string
    g.over[0] = g.over[1] = false; this.far = null; if (this.n === 'reach' && this.t > REACHT[0]) { const q = unpackR(this.r), t = this.t - REACHT[0], i = q.side, [, go, stay, home] = REACHT, k = t < go ? 1 - (1 - t / go) ** 2 : t < go + stay ? 1 : 1 - ease((t - go - stay) / home); if (t < go + stay + home) { const fl = this.floor || (() => F.y), x = F.x + sin(q.a) * q.len, z = F.z + cos(q.a) * q.len; _a.set(x - sin(q.a) * 90, fl(x, z) + 34, z - cos(q.a) * 90); this.far = { i, k, p: _a.clone(), a: q.a, on: t >= go && t < go + stay }; } }
    if (this.n === 'toccata' && this.r) { const q = unpackR(this.r), k = clamp(this.t / TOCT, 0, 1), fl = this.floor || (() => F.y), x = F.x + sin(q.a) * q.len, z = F.z + cos(q.a) * q.len; this.far = { i: q.side, k: 1 - (1 - k) ** 1.6, p: _a.set(x - sin(q.a) * 60, fl(x, z) + 30, z - cos(q.a) * 60).clone(), a: q.a, on: k >= 1, arc: 520 }; }
    W.feet.copy(F); W.yaw3 = yaw; W.baseScale = s; W.hurtT = (B.hurtT || 0); for (let i = 0; i < 20; i++) this.tap[i] *= Math.exp(-dt * 9); g.tap = this.tap; g.tick(dt, { vel: this.vel, stance: A ? { n: A[0], t: A[1], u: A[2] } : null, look: this.look, root: this.root }); g.bones();
    // ---- his hands: where his arms say, or where they have got to without him
    for (let i = 0; i < 2; i++) {
      const q = g.own[i], H = this.h[i]; H.take(q.n, q.dx); H.stiff = g.stiff; this.hr[i].multiplyMatrices(this.root, g.hm[i]); this.ho[i] = 1; if (this.far && this.far.i === i) { const f = this.far; _x.set(cos(f.a), 0, -sin(f.a)); _y.set(0, 1, 0); _z.set(sin(f.a), 0, cos(f.a)); _m.makeBasis(_x, _y, _z); this.hr[i].decompose(_a, _q, _s); const Q = Q4().setFromRotationMatrix(_m), w = g.wr[i].clone().applyMatrix4(this.root); w.lerp(f.p, f.k); w.y += f.arc ? f.arc * sin(PI * f.k) : 60 * sin(PI * f.k) * (1 - f.k); _q.slerp(Q, min(1, f.k * 1.4)); this.hr[i].compose(w, _q, _s.set(s, s, s)).multiply(_m.makeTranslation(0, -OYH, 0)); H.take(f.k > 0.9 && f.on ? 'drop' : 'claw'); this.ho[i] = 2; }
      if (g.none || this.melt > 0.85) this.ho[i] = 0; H.tick(dt);
    }
    if (this.four) { const S = this.seat, w = this.fly === undefined ? 1 : min(1, (this.fly += dt / 0.9)); for (let i = 0; i < 2; i++) { const H = this.h[i + 2], sd = i ? -1 : 1, dx = new Array(20).fill(0); let lift = 0; for (let f = 0; f < 5; f++) { const p = this.tap[10 + i * 5 + f]; dx[f * 4] = 26 * p - 7; lift += p; } H.take('play', dx); H.stiff = 2.6; H.tick(dt);
      if (S) { const c = cos(S.yaw), q = sin(S.yaw), lx = sd * (48 + 16 * sin(this.T * 1.9 + i * 2)) , x = S.p.x + lx * c, z = S.p.z - lx * q; _x.set(c, 0, -q); _z.set(q, -0.10, c).normalize(); _y.crossVectors(_z, _x).normalize(); _m.makeBasis(_x, _y, _z); _b.set(x, S.p.y - 4 * min(2, lift), z); const e = this.hr[i + 2]; if (w < 1 && this.from) { this.from[i].decompose(_a, _q, _s); _a.y += 260 * sin(PI * ease(w)); _a.lerp(_b, ease(w)); const Q = Q4().setFromRotationMatrix(_m); _q.slerp(Q, ease(w)); e.compose(_a, _q, _s.set(s, s, s)); } else { e.copy(_m).scale(_s.set(s, s, s)).setPosition(_b); e.multiply(_m.makeTranslation(0, -OYH, 0)); } } } }
    // ---- who is lit: what he has flicked off is out for a while, and grows again
    const on = (i) => (this.out.has(i) ? 0 : 1), fl = this.n === 'flick' ? this.r & 1 : -1; for (let i = 0; i < NF; i++) { let w = on(i); const h = i - 11; if (h >= 0 && h < 10) { const a = h >= 5 ? 1 : 0, f = h % 5; if (a === fl) { const k = f === 0 ? 4 : f - 1, q = this.t - FLICK[0] - k * FLICK[1]; if (q > 0 && q < 1.2) w = 0; } if (this.n === 'grow' && this.t < 2.50 + 0.07 * h) w = 0; } this.lit[i] += (w - this.lit[i]) * min(1, dt * (w ? 5 : 22)); }
    { const q = this.low !== undefined ? this.low : 1; for (const P of B.parts || []) { const pool = P.role === 'Pool', up = P.role === 'Head' || P.role === 'Hood'; P.visible = this.melt > 0.55 ? pool || up : !pool; } void q; }
  }
  // ---- what is asked of a boss's body
  matrix(Q, out) { const R = ROLE[Q.role]; if (!R) return false; if (!this.W || !this.last) { out.makeTranslation(...R[1]); return true; } if (R[0] < 0) out.makeTranslation(...R[1]); else out.copy(this.g.bones()[R[0]]).multiply(_m.makeTranslation(...R[1])); return true; }
  flex() { return 0; }
  // places in the world: head, brow, chest, hand0..3 (the wrist), palm0..3, pool; tip: the end of a finger (hand * 5 + finger)
  spot(n, out = V3()) { if (!this.W || !this.last) return out.copy(this.B.feet || out); if (n === 'head') return this.g.on(3, FACE, this.root, out); if (n === 'brow') return this.g.on(3, BROW, this.root, out); if (/^palm/.test(n)) return out.set(0, OYH - 2, 16).applyMatrix4(this.hr[+n[4]]); if (/^hand/.test(n)) return out.set(0, OYH, 0).applyMatrix4(this.hr[+n[4]]); if (n === 'pool') return out.copy(this.B.feet); return this.g.on(2, BREAST, this.root, out); }
  tip(k, out = V3()) { if (!this.W || !this.last) return out.copy(this.B.feet || out); const a = Math.floor(k / 5); return this.h[a].tip(k % 5, this.hr[a], out); }
  draw(lod, tint, flash, glow) { if (!this.W || !this.last) return false; const b = this.pale || 0.80; _w3[0] = tint[0] * b; _w3[1] = tint[1] * b * 0.98; _w3[2] = tint[2] * b * 1.02; folkDraw(this.W, this.root, lod, _w3, flash, glow); for (let i = 0; i < 4; i++) { if (i < 2 ? !this.ho[i] : !this.four || !this.seat) continue; folkDraw(this.H[i], this.hr[i], lod, _w3, flash, glow); } return true; }
  wear(scene, root, o = {}) {
    if (!this.make() || !this.last) return false; if (!this.quiet) this.draw(o.lod || 0, o.tint || ONES, o.flash || 0, o.glow || null); this.d = this.d || { scene };
    if (!this.X) { const X = (this.X = { scene }); X.str = new Strings(); X.fl = new THREE.InstancedMesh(PRIM.GEOS[shapeId(...flame)], toonMaterial({ vcol: true, instanced: true, glow: 0.92 }), NF); X.fl.frustumCulled = false; X.fl.userData.noShadow = true; X.fl.instanceMatrix.setUsage(THREE.DynamicDrawUsage); X.pd = new THREE.Mesh(PRIM.GEOS[shapeId(...puddle)], toonMaterial({ vcol: true, double: true })); X.pd.visible = false; for (const m of [X.str.m, X.fl, X.pd]) scene.add(m); } this.more(); return true;
  }
  more() {
    const X = this.X, s = this.size, T = this.T, lag = _x.copy(this.vel).multiplyScalar(-0.00042), q = this.quiet && !this.mine; X.fl.visible = !q; X.str.begin(); let n = 0; const M = X.fl.instanceMatrix.array, put = (p, k, r) => { if (k < 0.02) return; const b = this.fire, h = r * k * s * (0.92 + 0.10 * sin(T * 13 + n * 2.3) + 0.07 * sin(T * 23 + n)) * b, w = r * k * s * (0.96 + 0.06 * sin(T * 17 + n * 1.7)) * (0.6 + 0.4 * b), lx = clamp(lag.x, -0.9, 0.9) + 0.06 * sin(T * 7 + n), lz = clamp(lag.z, -0.9, 0.9) + 0.06 * cos(T * 6 + n * 1.3), o = n++ * 16; M[o] = w; M[o + 1] = M[o + 2] = M[o + 3] = 0; M[o + 4] = lx * h; M[o + 5] = h; M[o + 6] = lz * h; M[o + 7] = 0; M[o + 8] = M[o + 9] = 0; M[o + 10] = w; M[o + 11] = 0; M[o + 12] = p.x; M[o + 13] = p.y; M[o + 14] = p.z; M[o + 15] = 1; };
    const P = _b; if (!q) { for (let i = 0; i < CROWN.length; i++) put(this.g.on(3, P.set(...CROWN[i]), this.root, P), this.lit[i], 0.74); if (this.melt < 0.4) for (let i = 0; i < SHOULD.length; i++) put(this.g.on(2, P.set(...SHOULD[i]), this.root, P), this.lit[5 + i], 0.56); for (let a = 0; a < 4; a++) { if (a < 2 ? !this.ho[a] : !this.four || !this.seat) continue; for (let f = 0; f < 5; f++) put(this.h[a].tip(f, this.hr[a], P), this.lit[11 + a * 5 + f], 0.44); } } X.fl.count = n; X.fl.instanceMatrix.needsUpdate = true;
    if (!q) for (let i = 0; i < 4; i++) { const far = i < 2 ? this.ho[i] === 2 : this.four && this.seat; if (!far) continue; const A = this.g.mouth[i % 2].clone(); if (this.melt > 0.6) A.set(i % 2 ? -16 : 16, 8, -14); else if (i > 1) A.copy(this.g.on(8 + (i % 2) * 3, _a.set((i % 2 ? -1 : 1) * 43, 112, 6), M4(), V3())); A.applyMatrix4(this.root); const B = _p.set(0, OYH, -12).applyMatrix4(this.hr[i]).clone(), L = A.distanceTo(B); X.str.add(A, B, 7.4 * s, 5.2 * s, i < 2 ? 10 : min(90, L * 0.05) - (this.melt > 0.6 ? 0 : 0), T + i); } X.str.end();
    { const m = this.melt; X.pd.visible = !q && m > 0.04; if (X.pd.visible) { const F = this.B.feet, k = ease(m) * s * 0.80; X.pd.position.set(F.x, F.y + 1, F.z); X.pd.rotation.y = T * 0.5; X.pd.scale.set(k * (1 + 0.05 * sin(T * 6)), max(0.1, k * 0.9), k * (1 + 0.05 * cos(T * 5.3))); } }
  }
  // the light he gives: asked for every step
  glow(G) { if (!this.W || !this.last || !G.fx.halo) return; const k = this.fire, c = [1, 0.66, 0.26], a = (this.lit[0] + this.lit[1] + this.lit[2] + this.lit[3] + this.lit[4]) / 5; if (a > 0.1) G.fx.halo(this.spot('brow', _a), c, 200 * k * a, 0.15 * a); for (let i = 0; i < 4; i++) { if (i < 2 ? !this.ho[i] : !this.four || !this.seat) continue; let l = 0; for (let f = 0; f < 5; f++) l += this.lit[11 + i * 5 + f]; if (l > 0.5) G.fx.halo(this.h[i].tip(2, this.hr[i], _a), c, 90 * k, 0.026 * l); } }
  show() {} undress() { this.d = null; if (this.X) { for (const m of [this.X.str.m, this.X.fl, this.X.pd]) m.removeFromParent(); this.X.str.g.dispose(); this.X.fl.dispose(); this.X = null; } }
  still() { this.last = null; this.vel.set(0, 0, 0); }
}
// ================================================================== what is shot at
const egg = (x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(1, 12, 9); g.scale(a, b, c); g.translate(x, y, z); return g; }, cyl = (r0, r1, a, b, x = 0, z = 0) => { const g = new THREE.CylinderGeometry(r1, r0, b - a, 10, 1); g.translate(x, (a + b) / 2, z); return g; };
const HITS = () => [['Head', [egg(0, 0, 0, 18, 23, 20)]], ['Hood', [cyl(21, 7, -24, 38, 0, -3)]], ['Body', [cyl(23, 27, -26, 20)]], ['Belt', [cyl(26, 21, -16, 12)]], ['Skirt', [cyl(50, 27, -44, 42)]], ['ArmFront', [egg(0, 0, 0, 15, 20, 14)]], ['ArmBack', [egg(0, 0, 0, 15, 20, 14)]], ['CuffL', [egg(0, 0, 4, 17, 22, 22)]], ['CuffR', [egg(0, 0, 4, 17, 22, 22)]], ['Pool', [cyl(78, 62, -6, 13)]]];
export function tallowBody() { addBlight('B_Tallow', { height: 262, beast: false, lean: 0, reach: 1, parts: HITS().map(([role, geos]) => ({ role, at: ROLE[role][1], geos })) }); }
madeHere('B_Tallow', tallowBody);
