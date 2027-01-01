// (NOTES 612) Lord Marrow, the giant under the hill of level 40 (tools/blender/bone_marrow.py): how he is moved. A skull and two arms, carved bodies on bones of their own; his eyes are made here. Nothing here knows of the
// fight (lordmarrow.js): that says every frame what it wants of him, and he goes there with weight. All places are the world's.
//   H  his head, back at rest every frame (still()):  p where his neck ends (the head turns about it)   yaw pitch roll in degrees (0 0 0: he faces the field; pitch + looks down)   jaw 0 .. 1   bl br his brows (-1 down .. 1 up)
//      bt how they are tilted (-1 cross .. 1 sad)   eye 0 shut .. 1   look a place his eyes go to, lk how much   quick how fast he goes there
//   A[0] his right arm (on your left as you look at him), A[1] his left:  w where the wrist is   d which way the fingers point   u which way the back of the hand looks   c a pose (POSE, or one put together by mix)   q how quick it
//      answers (Hz; 0: at once)   s where the shoulder is   pole which way the elbow goes (or e: where it is)   on is it there at all
import * as THREE from 'three';
import { NB } from './folk.js';
const { sin, cos, abs, max, min, PI } = Math, TAU = PI * 2, DG = PI / 180, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M4 = () => new THREE.Matrix4(), clamp = (x, a, b) => max(a, min(b, x)), mixn = (a, b, t) => a + (b - a) * t;
const UP = V3(0, 1, 0), _a = V3(), _b = V3(), _c = V3(), _d = V3(), _e = V3(), _x = V3(), _y = V3(), _z = V3(), _m = M4(), _n = M4(), _o = M4(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _eu = new THREE.Euler(), _s = V3();
export const HK = 5, AK = 7.8;      // how big his head is drawn, and his arms
// what the carving says (JOINTS)
const NECK = V3(0, 114, -40), HINGE = V3(0, 126.7, -2.2), EYES = [V3(43, 156.4, 62.7), V3(-43, 156.4, 62.7)], BROWS = [V3(43, 191.2, 89.6), V3(-43, 191.2, 89.6)], TOPH = V3(0, 262, -14), MOUTH = V3(0, 90, 107), CHIN = V3(0, 26, 78), ER = 25;
const OY = 70, FZ = -7, FORE = 262, UPY = 132, UPPER = 250, HIP = 1, B_ = { Chest: 2, Head: 3, Jaw: 4, EarF: 5, EarB: 6, ArmF1: 7, ArmF2: 8, ArmB1: 10, LegF1: 13, LegB1: 16, Tail: 19, Prop: 20, Rag: 21, Cape: 22 }, BN = [[19, 20, 21], [10, 11, 12], [13, 14, 15], [16, 17, 18], [5, 6, 22]];
const FING = [{ at: [[17, 66, 12], [41.07, 59.58, 43.29], [59.73, 54.61, 67.55]], d: [0.6018, -0.1605, 0.7824], L: [40, 31, 24] }, { at: [[21.5, 70.6, 83], [27.17, 70.6, 126.63], [30.72, 70.6, 153.9]], d: [0.1289, 0, 0.9917], L: [44, 27.5, 19] }, { at: [[7.2, 72.6, 86], [8.17, 72.6, 134.49], [8.78, 72.6, 164.98]], d: [0.02, 0, 0.9998], L: [48.5, 30.5, 20.5] }, { at: [[-7.2, 71.8, 80], [-11.23, 71.8, 124.82], [-13.79, 71.8, 153.2]], d: [-0.0896, 0, 0.996], L: [45, 28.5, 19.5] }, { at: [[-20, 69.2, 71], [-27.74, 69.2, 106.16], [-32.35, 69.2, 127.16]], d: [-0.2149, 0, 0.9766], L: [36, 21.5, 16.5] }];
// a finger folds toward the palm, the thumb across it. flex: which way each of them folds
const mkF = (S) => FING.map((F, i) => { const d = V3(F.d[0] * S, F.d[1], F.d[2]).normalize(), f = i ? V3(0, -1, 0) : V3(-0.80 * S, -0.60, 0.05); f.addScaledVector(d, -f.dot(d)).normalize(); return { at: F.at.map(([x, y, z]) => V3(x * S, y, z)), d, ax: V3().crossVectors(d, f).normalize(), L: F.L, tip: V3(F.at[2][0] * S, F.at[2][1], F.at[2][2]).addScaledVector(d, F.L[2]) }; });
const FN = [mkF(1), mkF(-1)];
// ---- what a hand can do: [thumb, first .. fourth: root, middle, end in degrees], how far the fingers are spread, how far the thumb is under the palm
const P = (t, a, b, c, d, sp = 0, op = 0) => ({ c: [t, a, b, c, d], sp, op }), ALL = (t, f, sp, op) => P(t, f, f, f, f, sp, op);
export const POSE = {
  rest: P([6, 12, 10], [16, 24, 14], [19, 28, 16], [22, 32, 18], [26, 36, 20], 0.25, 0.25), flat: P([-4, 2, 0], [-3, 2, 1], [-3, 2, 1], [-3, 2, 1], [-3, 2, 1], 0.75, 0), up: P([-8, 2, 0], [-16, 6, 4], [-17, 6, 4], [-16, 6, 4], [-14, 6, 4], 0.9, 0), fist: P([26, 34, 36], [80, 96, 60], [82, 98, 62], [84, 98, 62], [86, 96, 60], 0, 0.9),
  point: P([24, 36, 34], [-4, 3, 2], [80, 96, 60], [83, 97, 62], [86, 96, 60], 0, 0.85), poke: P([24, 36, 34], [14, 10, 6], [80, 96, 60], [83, 97, 62], [86, 96, 60], 0, 0.85), claw: P([-6, 26, 22], [-16, 44, 34], [-16, 46, 36], [-16, 44, 36], [-14, 42, 34], 0.8, 0.1), grab: P([-16, 8, 8], [-14, 24, 20], [-14, 26, 20], [-14, 26, 20], [-14, 26, 20], 1, 0.55), grip: P([30, 26, 24], [58, 66, 44], [60, 68, 46], [62, 70, 46], [64, 70, 46], 0.1, 1),
  pinch: P([18, 20, 14], [44, 36, 20], [52, 62, 40], [60, 72, 46], [66, 76, 48], 0, 1), pinchO: P([-2, 10, 8], [16, 22, 14], [44, 52, 34], [56, 66, 42], [62, 72, 46], 0, 0.8), tip: P([2, 14, 10], [26, 28, 16], [30, 32, 18], [30, 32, 18], [28, 30, 18], 0.5, 0.4), cup: P([10, 16, 12], [30, 34, 22], [32, 36, 24], [34, 36, 24], [36, 36, 24], 0.05, 0.6), edge: P([8, 10, 8], [2, 4, 3], [2, 4, 3], [2, 4, 3], [2, 4, 3], 0, 0.3),
};
export const mix = (a, b, t) => ({ c: a.c.map((q, i) => q.map((v, j) => mixn(v, b.c[i][j], t))), sp: mixn(a.sp, b.sp, t), op: mixn(a.op, b.op, t) });
export const scaled = (a, k) => ({ c: a.c.map((q) => q.map((v) => v * k)), sp: a.sp, op: a.op });

// the frame of a hand: z along the fingers, y out of its back, x beside it
const frame = (d, u, out) => { _z.copy(d); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1); _z.normalize(); _y.copy(u).addScaledVector(_z, -u.dot(_z)); if (_y.lengthSq() < 1e-5) _y.set(0.01, 1, 0.02).addScaledVector(_z, -_z.y); _y.normalize(); _x.crossVectors(_y, _z); return out.makeBasis(_x, _y, _z); };
const around = (out, p, ax, a) => { out.makeRotationAxis(ax, a); _a.copy(p).applyMatrix4(out); return out.setPosition(p.x - _a.x, p.y - _a.y, p.z - _a.z); };
const ZERO = M4().makeScale(0, 0, 0);
// one hand and what holds it, as matrices for the carved body. M: its bones; W, R: where the wrist is and how the hand is turned (a matrix, without size), c: its joints, k: how big. arm: [shoulder, elbow] or null (a hand to itself)
export function handBones(M, i, W, R, c, k, arm = null) {
  const S = i ? -1 : 1, F = FN[i], H = M[HIP]; H.copy(R).scale(_s.set(k, k, k)); _a.set(0, OY, 0).applyMatrix4(H); H.setPosition(W.x - _a.x, W.y - _a.y, W.z - _a.z); M[0].copy(H); M[B_.Head].copy(H); M[B_.Chest].copy(H); M[B_.Jaw].copy(H);
  for (let f = 0; f < 5; f++) { const Q = F[f]; let on = H; for (let j = 0; j < 3; j++) { const m = M[BN[f][j]]; around(_n, Q.at[j], Q.ax, c.c[f][j] * DG); if (!j) { const sp = (f ? c.sp * [0, 9, 2.5, -5, -13][f] : c.sp * 12) + (c.sw ? c.sw[f] : 0); if (sp) _n.premultiply(around(_m, Q.at[0], UP, sp * S * DG)); if (!f && c.op) _n.premultiply(around(_m, Q.at[0], _z.set(0, 0, 1), -c.op * 62 * S * DG)); } m.multiplyMatrices(on, _n); on = m; } }
  const fo = M[B_.ArmF2], up = M[B_.ArmF1]; if (!arm) { fo.copy(ZERO).setPosition(W.x, W.y, W.z); up.copy(fo); for (const n of [9]) M[n].copy(fo); return; }
  const [s, e] = arm; _c.setFromMatrixColumn(R, 1);      // the back of the hand: the forearm turns with it
  _d.subVectors(W, e); const L = _d.length() || 1; frame(_d, _c, fo).scale(_s.set(k, k, L / (FORE - FZ))); _a.set(0, OY, 0).applyMatrix4(fo); fo.setPosition(W.x - _a.x, W.y - _a.y, W.z - _a.z);
  _d.subVectors(e, s); const L2 = _d.length() || 1; _e.subVectors(W, e).multiplyScalar(-1).add(_d); frame(_d, _e, up).scale(_s.set(k, k, L2 / UPPER)); _a.set(0, UPY, FZ).applyMatrix4(up); up.setPosition(e.x - _a.x, e.y - _a.y, e.z - _a.z); M[9].copy(fo);
}
export const tipOf = (M, i, f, out) => out.copy(FN[i][f].tip).applyMatrix4(M[BN[f][2]]);
export const knuckle = (M, i, f, out) => out.copy(FN[i][f].at[0]).applyMatrix4(M[HIP]);
// where the elbow is: two lengths, a shoulder, a wrist, and which way it would like to go
export function elbow(s, w, l1, l2, pole, out, last = null) { _d.subVectors(w, s); let L = _d.length() || 1; const top = l1 + l2; _d.divideScalar(L); const l = min(L, top * 0.9995), a = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(max(0, l1 * l1 - a * a)); _e.copy(pole).addScaledVector(_d, -pole.dot(_d)); if (last) { if (last.lengthSq() > 0) _e.addScaledVector(last, 0.5).addScaledVector(_d, -0.5 * last.dot(_d)); _e.normalize(); last.copy(_e); }   /* (an arm stretched out the way its elbow points has no side to bend to: it keeps to the one it had) */ _e.normalize(); return out.copy(s).addScaledVector(_d, a * L / l).addScaledVector(_e, h); }

class Spring { constructor(n, hz, z) { this.x = new Float64Array(n); this.v = new Float64Array(n); this.hz = hz; this.z = z; } go(i, to, dt, hz = this.hz, z = this.z) { const w = hz * TAU, n = max(1, Math.ceil(dt * w / 0.35)), h = dt / n; for (let q = 0; q < n; q++) { this.v[i] += (w * w * (to - this.x[i]) - 2 * z * w * this.v[i]) * h; this.x[i] += this.v[i] * h; } return this.x[i]; } set(i, x) { this.x[i] = x; this.v[i] = 0; } }
// an eye: a ball of green fire that is brightest where it looks
const eyeMat = () => new THREE.ShaderMaterial({ uniforms: { look: { value: V3(0, 0, 1) }, t: { value: 0 }, k: { value: 1 }, hurt: { value: 0 } }, vertexShader: 'varying vec3 n; varying vec3 o; void main() { n = normal; o = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 look; uniform float t; uniform float k; uniform float hurt; varying vec3 n; varying vec3 o;
    void main() { vec3 q = normalize(n); float p = dot(q, look), w = 0.05 * sin(o.y * 9.0 - t * 7.0 + 2.0 * sin(o.x * 6.0 + t * 3.0)) + 0.03 * sin(o.x * 17.0 + t * 9.0);
      vec3 c = mix(vec3(0.03, 0.26, 0.16), vec3(0.10, 0.62, 0.30), smoothstep(-0.25, 0.10, p + w)); c = mix(c, vec3(0.38, 0.95, 0.48), smoothstep(0.50, 0.56, p + w)); c = mix(c, vec3(0.80, 1.0, 0.66), smoothstep(0.80, 0.83, p + w * 0.5)); c = mix(c, vec3(1.0, 1.0, 0.92), smoothstep(0.930, 0.945, p));
      c = mix(c, vec3(1.0, 0.95, 0.80), hurt * 0.7); gl_FragColor = vec4(c * (0.25 + 0.75 * k), 1.0); }` });

export class Marrow {
  constructor(scene, { k = HK, ak = AK } = {}) {
    this.scene = scene; this.k = k; this.ak = ak; this.t = Math.random() * 9; this.has = false; this.face = PI; this.M = Array.from({ length: NB }, M4); this.N = [0, 1].map(() => Array.from({ length: NB }, M4)); this.one = M4(); this.L = [UPPER * ak * 1.36, (FORE - FZ) * ak * 1.32]; this.K = null; this.hurt = 0; this.blink = 2; this.hs = new Spring(14, 2.2, 0.62); this.hv = V3(); this.root = M4();
    this.H = { p: V3() }; this.A = [0, 1].map((i) => ({ i, w: V3(), d: V3(0, 0, -1), u: V3(0, 1, 0), c: POSE.rest, q: 4, s: V3(), pole: V3(i ? -1 : 1, 0.9, 0.2), on: true })); this.st = [0, 1].map(() => ({ W: V3(), v: V3(), R: new THREE.Quaternion(), E: V3(), S: V3(), j: new Spring(18, 5, 0.62), m: M4(), sh: V3() })); this.eyes = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), eyeMat()); m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.noShadow = true; scene.add(m); return m; }); this.look = V3(0, 0, 1); this.still();
  }
  dispose() { for (const m of this.eyes) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
  make(Body3D) { if (this.K) return true; const mk = (n, M) => { const B = new Body3D(n, 1, [1, 1, 1], null, 0); if (!B.gait) return null; B.visible = true; B.feet = V3(); B.baseScale = 1; B.near = 340; B.gait.M = M; return B; }, h = mk('MarHead', this.M); if (!h) return false; this.K = [h, mk('MarArmR', this.N[0]), mk('MarArmL', this.N[1])]; return true; }
  still() { Object.assign(this.H, { yaw: 0, pitch: 0, roll: 0, jaw: 0, bl: 0, br: 0, bt: 0, eye: 1, look: null, lk: 1, quick: 1, hair: 0 }); for (const a of this.A) { a.q = 4; a.c = POSE.rest; a.cq = 1; a.e = null; a.z = 0; a.pole.set(a.i ? -1 : 1, 0.9, 0.2); } return this; }
  // at once where it is wanted
  snap() { this.has = false; }
  // ---- the head
  g(i) { return this.hs.x[i]; }
  tick(dt) {
    if (!(dt > 0)) return; this.t += dt; const H = this.H, s = this.hs, t = this.t, q = H.quick, f = !this.has; this.blink -= dt; if (this.blink < 0) this.blink = 1.8 + 3.6 * Math.random(); const bl = this.blink < 0.13 ? 1 : 0, b = sin(t * 1.35), b2 = sin(t * 0.77 + 1);
    const W = [H.p.x, H.p.y + 9 * b, H.p.z, H.yaw + 0.9 * b2, H.pitch + 1.2 * b + 5 * this.hurt, H.roll + 0.8 * sin(t * 0.61), H.jaw + 0.02 + 0.014 * b + 0.22 * this.hurt, H.bl - 0.5 * this.hurt, H.br - 0.5 * this.hurt, H.bt, bl && H.eye > 0.2 ? 0.06 : H.eye * (1 - 0.3 * this.hurt), H.hair], hz = [1.7, 1.9, 1.7, 2.5, 2.4, 1.9, 6.5, 6, 5.6, 5, 11, 2.6], zt = [0.66, 0.60, 0.66, 0.68, 0.62, 0.58, 0.60, 0.5, 0.5, 0.6, 0.8, 0.28];
    const px = s.x[0], py = s.x[1], pz = s.x[2]; for (let i = 0; i < 12; i++) { if (f) s.set(i, W[i]); else s.go(i, W[i], dt, hz[i] * (i < 7 ? q : 1), zt[i]); } if (!f) { _a.set((s.x[0] - px) / dt, (s.x[1] - py) / dt, (s.x[2] - pz) / dt); _b.copy(this.hv); this.hv.lerp(_a, min(1, dt * 12)); const ac = (this.hv.z - _b.z) / dt; this.hairA = mixn(this.hairA || 0, clamp(ac * 0.0016 + s.v[4] * 0.05, -9, 9), min(1, dt * 9)); } else { this.hv.set(0, 0, 0); this.hairA = 0; }
    const k = this.k, M = this.M; _eu.set(s.x[4] * DG, this.face + s.x[3] * DG, s.x[5] * DG, 'YXZ'); M[3].makeRotationFromEuler(_eu).scale(_s.set(k, k, k)); _a.copy(NECK).applyMatrix4(M[3]); M[3].setPosition(s.x[0] - _a.x, s.x[1] - _a.y, s.x[2] - _a.z); M[0].copy(M[3]); M[1].copy(M[3]); M[2].copy(M[3]); for (let i = 5; i < 19; i++) M[i].copy(M[3]); M[20].copy(M[3]);
    around(_n, HINGE, _x.set(1, 0, 0), clamp(s.x[6], -0.04, 1.2) * 34 * DG); M[4].multiplyMatrices(M[3], _n); around(_n, TOPH.clone().setY(226), _x.set(1, 0, 0), (this.hairA + 1.2 * b2) * DG); M[19].multiplyMatrices(M[3], _n);
    for (let i = 0; i < 2; i++) { const e = i ? -1 : 1, h = s.x[7 + i], bt = s.x[9]; around(_n, BROWS[i], _z.set(0, 0, 1), e * -bt * 13 * DG); _n.premultiply(_m.makeTranslation(0, h * 13 - 4 * abs(bt) * 0.3, h < 0 ? -h * 4 : 0)); M[21 + i].multiplyMatrices(M[3], _n); }
    // ---- what he looks at: his eyes get there before his head does
    { const aim = _e.set(0, 0.0, 1); if (H.look) { _o.copy(M[3]).invert(); aim.copy(H.look).applyMatrix4(_o).sub(_c.set(0, EYES[0].y, 40)).normalize(); if (aim.z < 0.25) { aim.z = 0.25; aim.normalize(); } aim.lerp(_c.set(0, 0, 1), 1 - H.lk).normalize(); } this.look.lerp(aim, f ? 1 : 1 - Math.exp(-dt * 15)).normalize(); }
    this.eyes.forEach((m, i) => { const o = s.x[10], r = ER * (1 + 0.025 * sin(t * 5 + i)); _m.makeTranslation(EYES[i].x + this.look.x * 5, EYES[i].y + this.look.y * 5 - (1 - clamp(o, 0, 1)) * 3, EYES[i].z - 9).multiply(_n.makeScale(r * (1 + 0.12 * (1 - clamp(o, 0, 1))), r * 1.06 * clamp(o, 0.03, 1.25), r * 0.72)); m.matrix.multiplyMatrices(M[3], _m); m.matrixWorld.copy(m.matrix); m.visible = this.shown !== false && o > 0.035; const u = m.material.uniforms; u.look.value.copy(this.look); u.t.value = t; u.k.value = clamp(o * 1.4, 0, 1); u.hurt.value = this.hurt; });
    for (let i = 0; i < 2; i++) this.arm(i, dt, f); this.has = true;
  }
  arm(i, dt, f) {
    const a = this.A[i], s = this.st[i]; if (!a.on) { for (const m of this.N[i]) m.copy(ZERO); s.was = false; return; } f = f || !s.was; s.was = true; const S = s.S.copy(a.s), top = (this.L[0] + this.L[1]) * 0.998; _a.copy(a.w); _b.subVectors(_a, S); if (_b.length() > top) _a.copy(S).addScaledVector(_b.normalize(), top);
    // nothing of him starts or stops between two pictures: where he is to go is smoothed first, and a blow that is laid out to the hair (q 0) takes what he is off by with it and loses it on the way
    const G = s.T || (s.T = V3()), O = s.O || (s.O = V3()); if (f) { G.copy(_a); O.set(0, 0, 0); s.hard = !a.q; } else if (!a.q) { if (!s.hard) O.subVectors(s.W, _a); s.hard = true; O.multiplyScalar(Math.exp(-dt * 24)); _a.add(O); G.copy(_a); } else { s.hard = false; G.lerp(_a, 1 - Math.exp(-dt * a.q * 3.2)); _a.copy(G); }
    if (f || !a.q) { if (!f && dt > 0) s.v.subVectors(_a, s.W).divideScalar(dt).clampLength(0, 9000); else s.v.set(0, 0, 0); s.W.copy(_a); } else { const w = a.q * TAU * 1.12, z = a.z || 0.72, n = max(1, Math.ceil(dt * w / 0.35)), h = dt / n; for (let q = 0; q < n; q++) { _c.subVectors(_a, s.W).multiplyScalar(w * w).addScaledVector(s.v, -2 * z * w); s.v.addScaledVector(_c, h); s.W.addScaledVector(s.v, h); } }
    frame(a.d, a.u, _o); _q.setFromRotationMatrix(_o); if (f) s.R.copy(_q); else s.R.slerp(_q, 1 - Math.exp(-dt * (a.q ? a.q * 3.4 : 34))); _o.makeRotationFromQuaternion(s.R);
    // the fingers come after the hand: each a little later than the one before, and they swing over
    const J = s.j; let c = s.c || (s.c = { c: [0, 1, 2, 3, 4].map(() => [0, 0, 0]), sp: 0, op: 0 }); _c.set(0, 1, 0).applyQuaternion(s.R); const drag = clamp(s.v.dot(_c) * 0.0042, -16, 16); for (let n = 0; n < 5; n++) for (let j = 0; j < 3; j++) { const q = n * 3 + j, to = a.c.c[n][j] + drag * (n ? 1 : 0.5) * (j ? 0.7 : 1) + (j ? 1.2 : 1.8) * sin(this.t * 1.7 + n * 0.8 + j); if (f) J.set(q, to); else J.go(q, to, dt, (7.4 - 0.55 * n) * (a.cq || 1), 0.58); c.c[n][j] = J.x[q]; } if (f) { J.set(15, a.c.sp); J.set(16, a.c.op); } else { J.go(15, a.c.sp, dt, 5 * (a.cq || 1)); J.go(16, a.c.op, dt, 5 * (a.cq || 1)); } c.sp = J.x[15]; c.op = J.x[16]; c.sw = a.c.sw || null;
    const P = s.P || (s.P = V3()); if (f) P.copy(a.pole).normalize(); else { P.lerp(_d.copy(a.pole).normalize(), 1 - Math.exp(-dt * 6.5)); if (P.lengthSq() < 0.02) P.set(i ? -1 : 1, 0.9, 0.2); P.normalize(); } const last = s.last || (s.last = V3()); if (f) last.set(0, 0, 0); elbow(S, s.W, this.L[0], this.L[1], P, _c, last); s.eb = f ? (a.e ? 1 : 0) : clamp((s.eb || 0) + (a.e ? dt : -dt) * 4.5, 0, 1); if (a.e) (s.ea || (s.ea = V3())).copy(a.e); if (s.eb > 0 && s.ea) _c.lerp(s.ea, s.eb * s.eb * (3 - 2 * s.eb)); if (f) s.E.copy(_c); else s.E.lerp(_c, 1 - Math.exp(-dt * (a.q ? 22 : 40))); handBones(this.N[i], i, s.W, _o, c, this.ak, [S, s.E]);
  }
  // ---- places on him
  on(p, out = V3()) { return out.copy(p).applyMatrix4(this.M[3]); }
  mouth(out = V3()) { return out.copy(MOUTH).applyMatrix4(this.M[3]); }
  top(out = V3()) { return out.copy(TOPH).applyMatrix4(this.M[19]); }
  chin(out = V3()) { return out.copy(CHIN).applyMatrix4(this.M[4]); }
  eye(i, out = V3()) { return out.copy(EYES[i]).applyMatrix4(this.M[3]); }
  palm(i, out = V3()) { return out.set(0, OY, 46).applyMatrix4(this.N[i][HIP]); }
  tip(i, f, out = V3()) { return tipOf(this.N[i], i, f, out); }
  knuckle(i, f, out = V3()) { return knuckle(this.N[i], i, f, out); }
  // what of him is where, for whatever hits him: [from, to, how thick, what it is]
  caps() {
    const k = this.k, L = [[this.on(V3(0, 158, -44)), this.on(V3(0, 160, 24)), 92 * k, 'Head'], [V3(0, 92, 20).applyMatrix4(this.M[4]), V3(0, 54, 62).applyMatrix4(this.M[4]), 50 * k, 'Head']]; for (let i = 0; i < 2; i++) if (this.A[i].on && this.st[i].was) L.push(...this.armCaps(i)); return L;
  }
  armCaps(i) { const s = this.st[i], a = this.ak, N = this.N[i], L = [[s.S.clone(), s.E.clone(), 13 * a, 'Body'], [s.E.clone(), s.W.clone(), 15 * a, 'Body']]; L.push(...handCaps(N, i, a)); return L; }
  draw(folkDraw, eye, tint = [1, 1, 1], flash = 0) {
    if (!this.K || this.shown === false) return; const d = (p, a, b) => { const q = p.distanceTo(eye); return q < a ? 0 : q < b ? 1 : 2; }; folkDraw(this.K[0], this.one, d(this.on(V3(0, 150, 0), _a), 6400, 12000), tint, flash, null); for (let i = 0; i < 2; i++) if (this.A[i].on && this.st[i].was) { const s = this.st[i]; folkDraw(this.K[1 + i], this.one, min(d(s.W, 3400, 8000), d(this.palm(i, _b), 3400, 8000)), tint, flash, null); }
  }
}
// a hand, for whatever hits it
export const handCaps = (N, i, a) => { const w = V3(0, OY, 0).applyMatrix4(N[HIP]), L = [[w.clone().lerp(V3(0, OY, 70).applyMatrix4(N[HIP]), 0.12), V3(0, OY + 1, 66).applyMatrix4(N[HIP]), 21 * a, 'Body']]; for (let f = 0; f < 5; f++) { const A = knuckle(N, i, f, V3()), B = V3().copy(FN[i][f].at[1]).applyMatrix4(N[BN[f][0]]), C = tipOf(N, i, f, V3()); L.push([A, B, 8 * a, 'Body'], [B, C, 7.5 * a, 'Body']); } return L; };
export { FN as FINGERS, OY as WRISTY, BN as FBONES };
