// (NOTES 425) The arm that casts, in first person. One sculpted hand, made the way the hands on the guns are made
// (hands.js handMesh), but with joints: every finger bends at the knuckle and in the middle, the thumb crosses the palm,
// and the wrist bends to meet a forearm strung from the hand back to an elbow off the edge of the view. A pose is where the
// palm is, which way the fingers point, which way the palm faces, and the shape of the fingers.
//
// Hand space is a left hand seen from behind with its fingers up: +x the thumb's side, +y along the fingers, -z out of the
// palm. A right hand is the same thing mirrored (its group is scaled by -1 across).
import * as THREE from 'three';
import { handMesh, handKey, handVec } from './hands.js';

const { nrm } = handVec, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const FAN = [0.16, 0.035, -0.095, -0.25], SPLAY = [0.54, 0.17, -0.2, -0.58], K0 = [[-0.25, 4.35, 0.1], [-0.6, 1.5, 0.45], [-0.5, -1.45, 0.15], [0, -4.2, -0.9]], LEN = [[3.6, 2.3, 1.9, 1.56], [3.75, 2.4, 2.0, 1.64], [3.55, 2.3, 1.9, 1.56], [2.9, 1.95, 1.75, 1.4]], NM = ['index', 'middle', 'ring', 'pinky'];
// (NOTES 427) SPLAY: the hand is modelled with its fingers this far apart, so each is a finger of its own right down to the
// knuckle, and a pose brings them together (FAN is how they lie at ease). Modelled close together they ran into one another
// half way up, and spreading them pulled that skin out into a web.
const TH = { c: [0.9, 2.7, -6.3], m: [1.35, 5.2, -3.9], d: nrm([0.2, 0.64, 0.74]), d2: nrm([0.24, 0.46, 0.85]), p: 3.1, q: 2.5, r: 1.95 };
export const WRIST = [0, 0, -9.4];   // in the hand builder's own axes (x out of the palm, y to the thumb, z along the fingers)
const P3 = (a) => V3(a[1], a[2], -a[0]);

export function castHandParts() {
  const parts = [], palm = (a, b, r0, flat, up = [1, 0, 0]) => parts.push({ kind: 'palm', pts: [a, b], r0, r1: r0, flat, up });
  for (let i = 0; i < 4; i++) { const [p, m, d, r] = LEN[i], T = p + m + d, D = [0, Math.sin(SPLAY[i]), Math.cos(SPLAY[i])], pts = []; for (let k = -2; k <= 16; k++) { const s = (k / 16) * T; pts.push([K0[i][0] + 0.3 * Math.max(0, k / 16) ** 2, K0[i][1] + D[1] * s, K0[i][2] + D[2] * s]); }   /* (a touch of bend, so a ring knows which side is the back) */
    const L = T * 18 / 16, o = T * 2 / 16; parts.push({ kind: 'finger', pts, joints: [(o + p) / L, (o + p + m) / L], r0: r, r1: r * 0.84, nm: NM[i] }); }
  { const ip = TH.m.map((v, k) => v + TH.d[k] * TH.p), tip = ip.map((v, k) => v + TH.d2[k] * TH.q), L = 3.5 + TH.p + TH.q; parts.push({ kind: 'finger', pts: [TH.c, TH.m.map((v, k) => (v + TH.c[k]) / 2), TH.m, TH.m.map((v, k) => (v + ip[k]) / 2), ip, tip], joints: [3.5 / L, (3.5 + TH.p) / L], r0: TH.r * 1.14, r1: TH.r * 0.88, thumb: 1 }); }
  palm([-0.15, 3.2, -1.9], [-0.05, -3.2, -2.4], 2.45, 0.72); palm([0, 2.8, -4.6], [0.1, -2.7, -4.9], 2.8, 0.7); palm([0.1, 1.5, -7.2], [0.1, -1.5, -7.3], 2.55, 0.76);   // the palm from the knuckles to its heel
  palm([1.1, 2.4, -6.9], [1.35, 3.7, -4.7], 1.9, 0.82); palm([0.95, -2.7, -6.7], [0.95, -3.0, -3.6], 1.6, 0.82);   // the balls of the thumb and of the little finger
  parts.push({ kind: 'tube', pts: [[0.05, 0, -6.8], [0, 0, -9.6]], r0: 2.7, r1: 2.6, flat: 0.84, up: [1, 0, 0] });
  for (let i = 0; i < 4; i++) parts.push({ kind: 'meta', solid: 1, pts: [[-0.1, K0[i][1] * 0.35, -7], [-0.55, K0[i][1] * 0.72, -3.6], [K0[i][0] - 0.05, K0[i][1], K0[i][2] - 0.3]], r0: 1.8, r1: LEN[i][3] * 1.05 });
  return parts;
}

// ---- the skin: how much each point of a mesh follows each joint
const S01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const J = [];   // 0-3 the fingers, 4 the thumb: { o: joint points, a: the axis it curls about, ... }
for (let i = 0; i < 4; i++) { const D = V3(Math.sin(SPLAY[i]), Math.cos(SPLAY[i]), 0), K = P3(K0[i]); J.push({ D, o: [K, K.clone().addScaledVector(D, LEN[i][0]), K.clone().addScaledVector(D, LEN[i][0] + LEN[i][1])], a: V3(-Math.cos(SPLAY[i]), Math.sin(SPLAY[i]), 0), L: LEN[i], r: LEN[i][3] }); }
{ const C = P3(TH.c), M = P3(TH.m), d = P3(TH.d), I = M.clone().addScaledVector(d, TH.p), tip = I.clone().addScaledVector(P3(TH.d2), TH.q); J.push({ thumb: 1, o: [C, M, I], tip, D: d, D0: M.clone().sub(C).normalize(), L0: M.distanceTo(C), a: d.clone().cross(V3(-0.78, 0.1, -0.62)).normalize(), r: TH.r }); }
const seg = (p, a, b) => { const ab = b.clone().sub(a), t = Math.min(1, Math.max(0, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
function weigh(p) {   // -> up to two of { j, u, w: [first joint, second, third] }, and the wrist's share
  const L = [];
  for (let i = 0; i < 4; i++) { const Q = J[i], r = p.clone().sub(Q.o[0]), c = r.dot(Q.D); if (c < -1.2) continue; const T = Q.L[0] + Q.L[1] + Q.L[2], q = Math.min(c, T - 0.5), d = r.addScaledVector(Q.D, -q).length() - Q.r; if (d > 2.2) continue;
    L.push({ j: i, d, w: [S01(-1.2, 1.1, c), S01(-0.95, 0.95, c - Q.L[0]), S01(-0.85, 0.85, c - Q.L[0] - Q.L[1])] }); }
  { const Q = J[4], c = p.clone().sub(Q.o[0]).dot(Q.D0), d0 = seg(p, Q.o[0], Q.o[1]), d1 = Math.min(seg(p, Q.o[1], Q.o[2]), seg(p, Q.o[2], Q.tip)), far = p.clone().sub(Q.o[1]).dot(Q.D), d = Math.min(d0, d1) - Q.r;
    const near = d1 < 2.6 && far > -0.4 ? 1 : 1 - S01(1.7, 3.9, d0), w0 = S01(-1.2, 3.2, c) * near; if (w0 > 0.01 && d < 2.4) L.push({ j: 4, d, w: [w0, d1 < 3 ? S01(-1.0, 1.0, far) : 0, d1 < 3 ? S01(-0.9, 0.9, p.clone().sub(Q.o[2]).dot(Q.D)) : 0] }); }
  L.sort((a, b) => a.d - b.d); L.length = Math.min(2, L.length); let s = 0; for (const q of L) s += q.u = Math.exp(-(q.d - L[0].d) / 0.32); for (const q of L) q.u /= s; if (L[1] && L[1].u < 0.04) { L.length = 1; L[0].u = 1; }
  return { L, y: 1 - S01(-11.0, -7.4, p.y) };
}

const HIP = P3(WRIST), Y = V3(0, 1, 0), Zp = V3(0, 0, 1);
// The finger shapes: [index knuckle, index middle, middle, middle, ring, ring, little, little, spread, thumb across, thumb in, thumb bent]
const same = (a, b, s, t, k = 0.06) => [a, b, a + k, b + k, a + 2 * k, b + 2 * k, a + 3 * k, b + 2 * k, s, ...t];
export const SHAPE = {
  rest: same(0.3, 0.42, 0.04, [0.35, 0.15, 0.2], 0.09), claw: same(0.32, 0.88, 0.17, [0.95, -0.1, 0.35], 0.03), cup: same(0.42, 0.5, 0.08, [0.7, -0.1, 0.25], 0.05),
  open: same(-0.3, 0.1, 0.24, [-0.25, -0.3, -0.12], 0.02), flat: same(0.02, 0.06, -0.09, [0.15, 0.5, 0.1], 0.01), fist: same(1.42, 1.62, -0.1, [1.35, 0.2, 0.75], 0.03), half: same(0.85, 1.05, 0, [1.05, 0.1, 0.5], 0.04),
  grip: same(0.62, 0.72, 0.05, [1.05, -0.05, 0.3], 0.05), point: [0.02, 0.08, 1.4, 1.6, 1.45, 1.6, 1.5, 1.6, -0.03, 1.2, 0.2, 0.75], gun: [0, 0.06, 0.05, 0.08, 1.4, 1.6, 1.45, 1.6, -0.08, 0.05, -0.42, -0.15],
  two: [0.05, 0.1, 0.05, 0.12, 1.3, 1.5, 1.38, 1.5, 0.02, 1.15, 0.15, 0.7], pinch: [0.75, 0.75, 0.95, 0.9, 0.7, 0.7, 0.5, 0.55, 0.05, 1.15, 0.1, 0.35], snap: [0.05, 0.2, 1.5, 1.45, 1.1, 1.2, 0.8, 0.9, 0.1, 0.8, 0.35, 0.5], rake: same(0.05, 1.05, 0.3, [0.2, -0.25, 0.4], 0.02),
};
export const NSH = 12;
const RO = [], RT = new Float64Array(20), RW = [3, 2, 1, 1], SPR = [1.1, 0.3, -0.5, -1.15], FQ = new THREE.Quaternion(), FAX = V3(), DN = V3(0, -1, 0);      // the joints' turns, four to a finger: about the line RO[2 r] + t RO[2 r + 1], by RT[r]

// (NOTES 542) a corner and the way it faces, as the joints turn it: in a block of their own, since plain numbers that an inner function writes to are thrown away at every write, a dozen megabytes a second while the hands moved
const C6 = new Float64Array(6), D6 = new Float64Array(6);
const BY = new Float64Array(1);      // (NOTES 615) by how much: handed over here; as a number of its own it was a new little thing each time, a hundred thousand of them a second while a hand moves
function turn6(o, a) {
  const t = BY[0], c = Math.cos(t), s = Math.sin(t), k = 1 - c, ax = a.x, ay = a.y, az = a.z, px = C6[0] - o.x, py = C6[1] - o.y, pz = C6[2] - o.z, d = (px * ax + py * ay + pz * az) * k, qx = C6[3], qy = C6[4], qz = C6[5], e = (qx * ax + qy * ay + qz * az) * k;
  C6[0] = o.x + px * c + (ay * pz - az * py) * s + ax * d; C6[1] = o.y + py * c + (az * px - ax * pz) * s + ay * d; C6[2] = o.z + pz * c + (ax * py - ay * px) * s + az * d;
  C6[3] = qx * c + (ay * qz - az * qy) * s + ax * e; C6[4] = qy * c + (az * qx - ax * qz) * s + ay * e; C6[5] = qz * c + (ax * qy - ay * qx) * s + az * e;
}
export class JointHand {
  constructor() { this.g = new THREE.Group(); this.S = []; this.last = null; this.bend = new THREE.Quaternion(); }
  // take a mesh whose points are in hand space (after its own matrix) and give it the hand's joints
  skin(mesh) {
    mesh.updateMatrix(); const src = mesh.geometry, geo = new THREE.BufferGeometry(), n = src.attributes.position.count, P0 = new Float32Array(n * 3), N0 = new Float32Array(n * 3), v = V3(), nm = new THREE.Matrix3().getNormalMatrix(mesh.matrix);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(src.attributes.position, i).applyMatrix4(mesh.matrix); P0[i * 3] = v.x; P0[i * 3 + 1] = v.y; P0[i * 3 + 2] = v.z; v.fromBufferAttribute(src.attributes.normal, i).applyMatrix3(nm).normalize(); N0[i * 3] = v.x; N0[i * 3 + 1] = v.y; N0[i * 3 + 2] = v.z; }
    let W = src.userData.jw && src.userData.jwM === mesh.matrix.elements.join() ? src.userData.jw : null;
    if (!W) { W = new Float32Array(n * 9); const on = src.userData.on; for (let i = 0; i < n; i++) { if (on) v.set(on[i * 3], on[i * 3 + 1], on[i * 3 + 2]).applyMatrix4(mesh.matrix); else v.set(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); const q = weigh(v), A = q.L[0], B = q.L[1]; W[i * 9] = A ? A.j + 1 : 0; if (A) W.set(A.w, i * 9 + 1); W[i * 9 + 4] = B ? B.j + 1 + B.u * 0.999 * 0.5 : 0; if (B) W.set(B.w, i * 9 + 5); W[i * 9 + 8] = q.y; } src.userData.jw = W; src.userData.jwM = mesh.matrix.elements.join(); }
    for (const k in src.attributes) if (k !== 'position' && k !== 'normal') geo.setAttribute(k, src.attributes[k]); if (src.index) geo.setIndex(src.index);
    geo.setAttribute('position', new THREE.BufferAttribute(P0.slice(), 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(N0.slice(), 3).setUsage(THREE.DynamicDrawUsage));
    mesh.geometry = geo; mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.set(1, 1, 1); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false; this.S.push({ geo, P0, N0, W, n }); this.last = null; return mesh;
  }
  // A: a finger shape (see SHAPE); fore: which way the forearm leaves the wrist, in hand space
  pose(A, fore) {
    const L = this.last; if (L) { let d = L.f.distanceToSquared(fore) * 40; for (let i = 0; i < NSH; i++) d = Math.max(d, Math.abs(A[i] - L.A[i])); if (d < 0.004) return; }
    { const q = L || (this.last = { A: [], f: V3() }); for (let i = 0; i < A.length; i++) q.A[i] = A[i]; q.f.copy(fore); }      // (NOTES 615) no new lists for every picture of a reload
    // every joint's turn: about a line through o along a, by t; the thumb's root turns twice
    if (!RO.length) for (let i = 0; i < 5; i++) { const Q = J[i]; RO.push(Q.o[2], Q.a, Q.o[1], Q.a, Q.o[0], i < 4 ? Q.a : Y, Q.o[0], Zp); }
    for (let i = 0; i < 4; i++) { const b = A[i * 2 + 1]; RT[i * 4] = b * 0.72; RT[i * 4 + 1] = b; RT[i * 4 + 2] = A[i * 2]; RT[i * 4 + 3] = SPLAY[i] - FAN[i] - A[8] * SPR[i]; } RT[16] = A[11] * 1.15; RT[17] = A[11] * 0.8; RT[18] = A[9]; RT[19] = A[10];
    const fq = FQ.setFromUnitVectors(DN, fore), fw = 2 * Math.acos(Math.min(1, Math.abs(fq.w))), fa = FAX.set(fq.x, fq.y, fq.z); if (fq.w < 0) fa.negate(); if (fa.lengthSq() > 1e-9) fa.normalize(); else fa.set(1, 0, 0);
    for (const { geo, P0, N0, W, n } of this.S) { const P = geo.attributes.position.array, N = geo.attributes.normal.array;
      for (let i = 0; i < n; i++) { const i3 = i * 3, w = i * 9, ja = W[w], jb = W[w + 4]; for (let q = 0; q < 3; q++) { C6[q] = P0[i3 + q]; C6[q + 3] = N0[i3 + q]; }
        if (ja) for (let q = 0, r = (ja - 1) * 4; q < 4; q++, r++) { const k = W[w + RW[q]] * RT[r]; if (k > 1e-4 || k < -1e-4) { BY[0] = k; turn6(RO[r * 2], RO[r * 2 + 1]); } }
        if (jb) { const u = (jb - Math.floor(jb)) * 2 / 0.999; for (let q = 0; q < 6; q++) D6[q] = C6[q]; for (let q = 0; q < 3; q++) { C6[q] = P0[i3 + q]; C6[q + 3] = N0[i3 + q]; } for (let q = 0, r = (Math.floor(jb) - 1) * 4; q < 4; q++, r++) { const k = W[w + 4 + RW[q]] * RT[r]; if (k > 1e-4 || k < -1e-4) { BY[0] = k; turn6(RO[r * 2], RO[r * 2 + 1]); } }
          for (let q = 0; q < 6; q++) C6[q] = D6[q] + (C6[q] - D6[q]) * u; }
        const wy = W[w + 8]; if (wy > 0.001) { BY[0] = fw * wy; turn6(HIP, fa); }
        P[i3] = C6[0]; P[i3 + 1] = C6[1]; P[i3 + 2] = C6[2]; N[i3] = C6[3]; N[i3 + 1] = C6[4]; N[i3 + 2] = C6[5]; }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; }
  }
  // where a fingertip is now, in hand space (0-3 the fingers from the index, 4 the thumb)
  tip(i, out = V3()) { const Q = J[i], A = this.last ? this.last.A : SHAPE.rest; if (i === 4) out.copy(Q.tip); else out.copy(Q.o[0]).addScaledVector(Q.D, Q.L[0] + Q.L[1] + Q.L[2] + 0.6); const rot = (o, a, t) => out.sub(o).applyAxisAngle(a, t).add(o);
    if (i === 4) { rot(Q.o[2], Q.a, A[11] * 1.15); rot(Q.o[1], Q.a, A[11] * 0.8); rot(Q.o[0], Y, A[9]); rot(Q.o[0], Zp, A[10]); } else { const b = A[i * 2 + 1]; rot(Q.o[2], Q.a, b * 0.72); rot(Q.o[1], Q.a, b); rot(Q.o[0], Q.a, A[i * 2]); rot(Q.o[0], Zp, SPLAY[i] - FAN[i] - A[8] * [1.1, 0.3, -0.5, -1.15][i]); } return out; }
  // (NOTES 565) the joints of finger i (4 the thumb) and its tip, for a shape A of its own, in hand space: out[0..3]
  pts(i, A, out) { const Q = J[i], rot = (p, o, a, t) => p.sub(o).applyAxisAngle(a, t).add(o); for (let n = 0; n < 4; n++) { const p = out[n]; if (n < 3) p.copy(Q.o[n]); else if (i === 4) p.copy(Q.tip); else p.copy(Q.o[2]).addScaledVector(Q.D, Q.L[2]);
    if (i === 4) { if (n > 2) rot(p, Q.o[2], Q.a, A[11] * 1.15); if (n > 1) rot(p, Q.o[1], Q.a, A[11] * 0.8); rot(p, Q.o[0], Y, A[9]); rot(p, Q.o[0], Zp, A[10]); } else { const b = A[i * 2 + 1]; if (n > 2) rot(p, Q.o[2], Q.a, b * 0.72); if (n > 1) rot(p, Q.o[1], Q.a, b); if (n) rot(p, Q.o[0], Q.a, A[i * 2]); rot(p, Q.o[0], Zp, SPLAY[i] - FAN[i] - A[8] * [1.1, 0.3, -0.5, -1.15][i]); } } return out; }
  // the middle of what finger i (0-3) is closed round, in hand space: between its joints and its tip (NOTES 510)
  curl(i, out = V3()) { const Q = J[i], A = this.last ? this.last.A : SHAPE.rest, a = A[i * 2], b = A[i * 2 + 1], s = SPLAY[i] - FAN[i] - A[8] * [1.1, 0.3, -0.5, -1.15][i], at = (n) => { const p = n < 3 ? Q.o[n].clone() : Q.o[2].clone().addScaledVector(Q.D, Q.L[2] * 0.6), rot = (o, x, t) => p.sub(o).applyAxisAngle(x, t).add(o); if (n > 2) rot(Q.o[2], Q.a, b * 0.72); if (n > 1) rot(Q.o[1], Q.a, b); if (n) rot(Q.o[0], Q.a, a); rot(Q.o[0], Zp, s); return p; }; out.set(0, 0, 0); for (let n = 0; n < 4; n++) out.addScaledVector(at(n), 0.25); return out; }
}

// The whole arm: the hand, and the gnome's own sleeve behind it (wear: the hand's shape -> it in its glove; dress: puts the rings on it; sleeve:
// builds a forearm along +y from the wrist in a group). S: view units to a hand unit.
export class CastArm {
  constructor({ wear, dress, sleeve, S }) {
    S = S || 0.36;
    this.S = S; this.root = new THREE.Group(); this.hand = new JointHand(); const h = this.hand.g; this.root.add(h); h.scale.setScalar(S);
    const parts = castHandParts(); for (const q of wear(handMesh(parts, 'cast' + handKey(parts), { h: 0.41, arm: { w: WRIST, dir: [0, 0, -1], reach: 2.6 } }))) h.add(new THREE.Mesh(q.geo, q.mat)); if (dress) dress(h, parts);
    for (const o of [...h.children]) { if (o.isMesh) this.hand.skin(o); }
    this.fore = new THREE.Group(); this.fore.scale.setScalar(S); this.root.add(this.fore); sleeve(this.fore); this.fore.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = o.receiveShadow = false; } });
    this.prop = new THREE.Group(); h.add(this.prop); this.palm = new THREE.Object3D(); this.palm.position.set(0, -2.6, -2.2); h.add(this.palm);
  }
  // P: the middle of the palm; f: the way the fingers point; n: the way the palm faces; A: the finger shape; E: the elbow
  set(P, f, n, A, E) {
    const y = f.clone().normalize(), z = n.clone().negate().addScaledVector(y, y.dot(n)).normalize(), x = y.clone().cross(z), h = this.hand.g; h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); h.position.copy(P).addScaledVector(y, 4 * this.S);
    const w = h.position.clone().addScaledVector(y, WRIST[2] * this.S), d = E.clone().sub(w).normalize(), back = y.clone().negate();
    { const c = Math.max(-1, Math.min(1, d.dot(back))), a = Math.acos(c), MAXB = 1.15; if (a > MAXB) { const ax = back.clone().cross(d); if (ax.lengthSq() < 1e-6) ax.copy(x); d.copy(back).applyAxisAngle(ax.normalize(), MAXB + (a - MAXB) * 0.25); } }   // a wrist only bends so far: past that the elbow gives
    this.hand.pose(A, d.clone().applyQuaternion(h.quaternion.clone().invert()));
    const X = x.clone().addScaledVector(d, -x.dot(d)); if (X.lengthSq() < 1e-4) X.copy(z).cross(d); X.normalize(); this.fore.position.copy(w); this.fore.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, d, X.clone().cross(d)));
  }
}
