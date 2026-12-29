// (NOTES 565) The left hand in a reload. It used to be one of two stiff hands, shown in turn (the one on the gun, the one round the magazine), and what it brought
// flew the last of the way by itself: the user saw rounds floating into the gun. Now it is the jointed hand that casts the spells (casthand.js), as big as the one on
// the gun. It lets go of the gun, opens, closes round what it fetches, and what it holds is fast in it until it lets go.
//
// A pose: { k: the middle of the knuckles, q: how the hand is turned (its own +y along the fingers, +x to the thumb, -z out of the palm), a: the shape of the fingers
// (casthand.js SHAPE) }. On the gun, unless v is set: then it is meant in the view, whatever the gun does. A key is a pose with a time t (0 to 1 of the reload).
import * as THREE from 'three';
import { JointHand, SHAPE, NSH, WRIST } from './casthand.js';

export const LS = 0.94;   // a unit of the jointed hand in the gun's own units: its fingers are a little thicker than those of the hand on the gun
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), M4 = new THREE.Matrix4();
export const U3 = (a) => V3(a[1], a[2], -a[0]);   // [forward, right, up] -> the gun's own axes

// fingers toward f, the palm facing n (both [forward, right, up])
export function turnTo(f, n) { const y = U3(f).normalize(), z = U3(n).negate(); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(M4.makeBasis(y.clone().cross(z), y, z)); }
// the way the palm faces when the thumb's side points along t and the fingers toward f (a round pushed along by the thumb)
export function palmOf(t, f) { const x = U3(t).normalize(), y = U3(f); y.addScaledVector(x, -y.dot(x)).normalize(); const n = y.clone().cross(x); return [-n.z, n.x, n.y]; }
// a hand with the middle of its palm at p. s: a shape's name, or the twelve numbers
export function hand(p, f, n, s = 'rest', v = false) { const q = turnTo(f, n); return { k: U3(p).addScaledVector(V3(0, 1, 0).applyQuaternion(q), 4 * LS), q, a: typeof s === 'string' ? SHAPE[s] : s, v }; }
// two shapes, w of the way from one to the other
export const mixShape = (a, b, w) => { const A = typeof a === 'string' ? SHAPE[a] : a, B = typeof b === 'string' ? SHAPE[b] : b; return A.map((q, i) => q + (B[i] - q) * w); };

// ---- the pose of one of the stiff hands (hands.js), so that this one can take its place without anything being seen: where its knuckles are, how it lies, and how far each finger is bent
const J0 = new JointHand();
export function poseOf(parts, wrist) {
  const F = {}, P = (a) => U3(a), cut = (q, fr) => { let L = 0; const D = [0]; for (let i = 1; i < q.length; i++) { L += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1], q[i][2] - q[i - 1][2]); D.push(L); } const at = fr * L; let i = 1; while (i < q.length - 1 && D[i] < at) i++; const u = clamp((at - D[i - 1]) / Math.max(1e-6, D[i] - D[i - 1]), 0, 1); return [0, 1, 2].map((k) => q[i - 1][k] + (q[i][k] - q[i - 1][k]) * u); };
  for (const q of parts) if (q.kind === 'finger') { const n = q.thumb ? 'thumb' : q.nm; if (n) F[n] = [P(q.pts[0]), P(cut(q.pts, q.joints[0])), P(cut(q.pts, q.joints[1])), P(q.pts[q.pts.length - 1])]; }
  const N = ['index', 'middle', 'ring', 'pinky']; if (!N.every((n) => F[n])) return null;
  const k = V3(); for (const n of N) k.addScaledVector(F[n][0], 0.25); const y = k.clone().sub(P(wrist)), x = F.index[0].clone().sub(F.pinky[0]).normalize(); y.addScaledVector(x, -y.dot(x)).normalize(); const z = x.clone().cross(y), q = new THREE.Quaternion().setFromRotationMatrix(M4.makeBasis(x, y, z)), a = new Array(NSH).fill(0);
  N.forEach((n, i) => { const [A, B, C, D] = F[n], u1 = B.clone().sub(A).normalize(), u2 = C.clone().sub(B).normalize(), u3 = D.clone().sub(C).normalize(); a[i * 2] = clamp(Math.atan2(-u1.dot(z), u1.dot(y)), -0.5, 1.9); a[i * 2 + 1] = clamp((u1.angleTo(u2) + u2.angleTo(u3)) / 1.72, 0, 1.9); });
  if (F.thumb) {   // the thumb: the three turns that bring its tip and its last joint nearest to where they are
    const iq = q.clone().invert(), T = F.thumb[3].clone().sub(k).applyQuaternion(iq).divideScalar(LS), t = [0.7, 0, 0.3], cost = () => { J0.last = { A: [0, 0, 0, 0, 0, 0, 0, 0, 0, ...t] }; return J0.tip(4).distanceTo(T) + 0.12 * Math.abs(t[2]); }; let c = cost(), st = 0.35;
    for (let n = 0; n < 42; n++) { let done = true; for (let i = 0; i < 3; i++) for (const d of [st, -st]) { const was = t[i]; t[i] = clamp(was + d, [-0.4, -0.7, -0.2][i], [1.45, 0.7, 1.0][i]); const e = cost(); if (e < c - 1e-5) { c = e; done = false; } else t[i] = was; } if (done) st *= 0.55; }
    a[9] = t[0]; a[10] = t[1]; a[11] = t[2]; J0.last = null; }
  return { k, q, a };
}
// the same hand in the mirror (a right hand's parts, for poseOf)
export const mirrored = (H) => ({ parts: H.parts.map((q) => Object.assign({}, q, { pts: q.pts.map((p) => [p[0], -p[1], p[2]]) })), wrist: [H.wrist[0], -H.wrist[1], H.wrist[2]] });
export const moved = (P, off) => ({ k: P.k.clone().add(off), q: P.q.clone(), a: P.a });

// ---- how a hand takes a thing. The thing is measured in slices along its longest way (each a box, or round), the palm is laid on it from the side it comes from, and every finger is closed until it
// touches. So a hand really holds whatever it holds: a straight magazine, a bent one, a shell, a tank.
const e0 = V3(), e1 = V3(), e2 = V3();
export function solidOf(node, only = null) {
  node.updateMatrixWorld(true); const inv = node.matrixWorld.clone().invert(), m = new THREE.Matrix4(), M = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let cnt = 0;
  node.traverse((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || (o.material && o.material.transparent) || (only && !only(o))) return; const p = o.geometry.attributes.position, P = new Float32Array(p.count * 3), e = m.multiplyMatrices(inv, o.matrixWorld).elements; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (let k = 0; k < 3; k++) { const v = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k]; P[i * 3 + k] = v; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } } M.push([P, o.geometry.index]); cnt += o.geometry.index ? o.geometry.index.count : p.count; });
  if (!M.length) return null; const ext = [0, 1, 2].map((k) => hi[k] - lo[k]), ax = ext.indexOf(Math.max(...ext)), b = (ax + 1) % 3, c = (ax + 2) % 3, N = Math.max(2, Math.min(12, Math.ceil(ext[ax] / 1.4))), L = Array.from({ length: N }, () => [1e9, -1e9, 1e9, -1e9, []]), unit = ext[ax] / N;
  const put = (x, y, z) => { const s = L[clamp(Math.floor((x - lo[ax]) / unit), 0, N - 1)]; if (y < s[0]) s[0] = y; if (y > s[1]) s[1] = y; if (z < s[2]) s[2] = z; if (z > s[3]) s[3] = z; if (s[4].length < 900) s[4].push(y, z); };
  // (a finely modelled part is looked at in every second or third triangle: its outline is all that counts)
  const skip = 3 * Math.max(1, Math.floor(cnt / 9000)); for (const [P, ix] of M) { const n = ix ? ix.count : P.length / 3; for (let i = 0; i + 2 < n; i += skip) for (let q = 0; q < 3; q++) { const u = 3 * (ix ? ix.getX(i + q) : i + q), w = 3 * (ix ? ix.getX(i + (q + 1) % 3) : i + (q + 1) % 3), d = Math.abs(P[w + ax] - P[u + ax]), k = Math.max(1, Math.ceil(d / unit * 2)); for (let j = 0; j <= k; j++) { const t = j / k; put(P[u + ax] + (P[w + ax] - P[u + ax]) * t, P[u + b] + (P[w + b] - P[u + b]) * t, P[u + c] + (P[w + c] - P[u + c]) * t); } } }
  const S = []; L.forEach((s, i) => { if (s[1] < s[0]) return; const w = ext[ax] / N, cy = (s[0] + s[1]) / 2, cz = (s[2] + s[3]) / 2, hy = (s[1] - s[0]) / 2, hz = (s[3] - s[2]) / 2; let r = 0; for (let k = 0; k < s[4].length; k += 2) r = Math.max(r, Math.hypot(s[4][k] - cy, s[4][k + 1] - cz)); S.push({ x: lo[ax] + w * (i + 0.5), h: w / 2, cy, cz, hy, hz, r: Math.abs(hy - hz) < 0.16 * Math.max(hy, hz) && r < 1.16 * Math.max(hy, hz) ? r : 0 }); });
  // how far it reaches to one side at a height (up along its long way): 'front' -> forward
  const edge = (side, u) => { let e = null, d = 1e9; if (ax !== 1) return -lo[2]; for (const s of S) if (Math.abs(s.x - u) < d) { d = Math.abs(s.x - u); e = b === 2 ? -(s.cy - s.hy) : -(s.cz - s.hz); } return e; };
  return { ax, b, c, S, edge, lo: V3(...lo), hi: V3(...hi), mid: V3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2) };
}
function sdf(G, p) {   // how far a point is from it (under 0: inside)
  const q = [p.x, p.y, p.z], x = q[G.ax], y = q[G.b], z = q[G.c]; let d = 1e9;
  for (const s of G.S) { const dx = Math.abs(x - s.x) - s.h; if (dx > d) continue; let dr; if (s.r) dr = Math.hypot(y - s.cy, z - s.cz) - s.r; else { const a = Math.abs(y - s.cy) - s.hy, b = Math.abs(z - s.cz) - s.hz; dr = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0); } const e = Math.hypot(Math.max(dx, 0), Math.max(dr, 0)) + Math.min(Math.max(dx, dr), 0); if (e < d) d = e; }
  return d;
}
const PALM = [[0, -1.6, 0.1, 2.3], [2.3, -2, 0.1, 2.2], [-2.4, -2, 0.1, 2.2], [0, -4.6, 0, 2.5], [1.9, -5.2, -0.4, 2.3], [-1.9, -5.2, -0.2, 2.3], [3.6, 0.1, 0, 1.6], [-3.6, -0.4, 0.6, 1.4]], FQ = [V3(), V3(), V3(), V3()], RAD = [1.56, 1.64, 1.56, 1.4, 1.95];
// G: solidOf. f: the way the fingers point, n: the way the palm faces, at: the place on the thing that the middle of the palm is laid against ([forward, right, up] all three).
// o: { open, shut: the shapes it closes between, palm: how far the palm stays off it (a big one: only the fingertips hold it), fingers: which ones take hold (the others keep the open shape), sink }
export function graspOf(G, f, n, at, o = {}) {
  const q = turnTo(f, n), c = U3(at), nn = U3(n).normalize(), y = V3(0, 1, 0).applyQuaternion(q), k = V3(), w = V3(), A = SHAPE[o.open || 'claw'].slice(), B = SHAPE[o.shut || 'fist'], put = (d) => k.copy(c).addScaledVector(nn, -d).addScaledVector(y, 4 * LS), far = (p, r) => { w.copy(p).multiplyScalar(LS).applyQuaternion(q).add(k); return sdf(G, w) - r * LS; };
  let d = 14; const gap = o.palm || 0; for (; d > -8; d -= 0.12) { put(d); let m = 1e9; for (const p of PALM) m = Math.min(m, far(e1.set(p[0], p[1], p[2]), p[3])); if (m < gap - (o.sink === undefined ? 0.12 : o.sink)) break; } put(d);
  const J = J0, clear = (i) => { J.pts(i, A, FQ); let m = 1e9; for (let s = i === 4 ? 1 : 0; s < 3; s++) for (const t of [0.4, 0.78, 1]) { e2.copy(FQ[s]).lerp(FQ[s + 1], t); m = Math.min(m, far(e2, RAD[i] * (1 - 0.16 * (s + t) / 3))); } return m; }, touch = -0.16, on = [null, null, null, null];
  for (let i = 0; i < 4; i++) { if (o.fingers && !o.fingers.includes(i)) continue; const a0 = A[i * 2], b0 = A[i * 2 + 1], a1 = B[i * 2], b1 = B[i * 2 + 1]; let ok = [a0, b0];
    if (clear(i) < touch) { for (let u = 0; u < 1; u += 0.05) { A[i * 2] = a0 - 0.75 * u; A[i * 2 + 1] = b0 * (1 - u); if (clear(i) >= touch) break; } ok = [A[i * 2], A[i * 2 + 1]]; }
    let hit = false; const go = (a, b) => { const s0 = ok[0], s1 = ok[1]; for (let t = 0.04; t <= 1.0001; t += 0.04) { A[i * 2] = s0 + (a - s0) * t; A[i * 2 + 1] = s1 + (b - s1) * t; if (clear(i) < touch) { hit = true; break; } ok = [A[i * 2], A[i * 2 + 1]]; } A[i * 2] = ok[0]; A[i * 2 + 1] = ok[1]; };
    go(Math.max(ok[0], a1), Math.max(ok[1], b1)); if (!o.once) { go(ok[0], 1.8); go(1.5, ok[1]); } on[i] = hit; }
  // a finger that finds nothing to hold lies beside the next one that does, a little more bent; it does not roll up into a fist by itself
  if (on.some((h) => h)) for (let i = 0; i < 4; i++) if (on[i] === false) { let b = -1; for (let j = 0; j < 4; j++) if (on[j] && (b < 0 || Math.abs(j - i) < Math.abs(b - i))) b = j; A[i * 2] = Math.min(A[i * 2], A[b * 2] + 0.14); A[i * 2 + 1] = Math.min(A[i * 2 + 1], A[b * 2 + 1] + 0.2); }
  if (!o.noThumb) { const T0 = o.thumb0 || [-0.15, 0.05, 0.05], T1 = o.thumb1 || [1.25, 0.05, 0.55]; let ok = T0.slice(); for (let i = 0; i < 3; i++) A[9 + i] = T0[i]; const go = (to) => { const s = ok.slice(); for (let t = 0.03; t <= 1.0001; t += 0.03) { for (let i = 0; i < 3; i++) A[9 + i] = s[i] + (to[i] - s[i]) * t; if (clear(4) < touch) break; ok = [A[9], A[10], A[11]]; } for (let i = 0; i < 3; i++) A[9 + i] = ok[i]; }; go(T1); if (!o.once) { go([ok[0], ok[1], 1]); go([1.45, ok[1], ok[2]]); } }
  // a thumb that closed past it is brought to it: the turn of its three joints that puts its tip on the thing
  if (!o.noThumb) { const off = () => { const c = clear(4); let u = 0; for (let i = 0; i < 3; i++) u += (A[9 + i] - [0.7, 0, 0.35][i]) ** 2; return (c < touch ? (touch - c) * 6 : Math.max(0, c)) + 0.05 * u; }; if (clear(4) > 0.35) { let c = off(), st = 0.3; for (let n = 0; n < 40; n++) { let hit = false; for (let i = 0; i < 3; i++) for (const d of [st, -st]) { const was = A[9 + i]; A[9 + i] = clamp(was + d, [-0.35, -0.6, -0.15][i], [1.45, 0.7, 1][i]); const e = off(); if (e < c - 1e-5) { c = e; hit = true; } else A[9 + i] = was; } if (!hit) st *= 0.6; } } }
  return { k: k.clone(), q, a: A };
}

// ---- a line through keys [[t, ...]] that runs through each without stopping there and never swings past it (as viewmodel.js keyAt, all the numbers at once)
const m0 = [], m1 = [];
function lineAt(K, t, out) {
  const N = K.length; let i = 0; while (i < N - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1] || a, p = i > 0 ? K[i - 1] : null, q = i + 2 < N ? K[i + 2] : null, h = Math.max(1e-6, b[0] - a[0]), u = clamp((t - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u, n = a.length;
  for (let c = 1; c < n; c++) {
    const s = (b[c] - a[c]) / h, sp = p ? (a[c] - p[c]) / Math.max(1e-6, a[0] - p[0]) : 0, sq = q ? (q[c] - b[c]) / Math.max(1e-6, q[0] - b[0]) : 0;
    m0[c] = p && sp * s > 0 ? 2 * sp * s / (sp + s) : 0; m1[c] = q && s * sq > 0 ? 2 * s * sq / (s + sq) : 0;
    out[c - 1] = (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * h * m0[c] + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * h * m1[c];
  }
  return out;
}

const NK = 7 + NSH, qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = V3(), vb = V3();
export class LoadHand {
  constructor(arm, mir = false) { this.arm = arm; this.mir = mir;   /* mir: a right hand. It is a left one seen in a mirror (its arm hangs in a group turned inside out across), and all it is told is in that mirror too */ arm.root.visible = false; this.k = V3(); this.q = new THREE.Quaternion(); this.a = new Array(NSH).fill(0); this.gk = V3(); this.gq = new THREE.Quaternion(); this.rows = []; this.out = new Array(NK).fill(0); this.mp = V3(); this.mq = new THREE.Quaternion(); this.drop = 0; }
  get shown() { return this.arm.root.visible; }
  hide() { this.arm.root.visible = false; }
  // where it is at T: in the view (k, q) and on the gun (gk, gq). GP, GQ: where the gun is in the view
  at(keys, T, GP, GQ) {
    if (this.mir) { GP = this.mp.copy(GP); GP.x = -GP.x; GQ = this.mq.set(GQ.x, -GQ.y, -GQ.z, GQ.w); }
    const R = this.rows; while (R.length < keys.length) R.push(new Array(NK + 1).fill(0)); R.length = Math.max(R.length, keys.length); let was = null;
    for (let i = 0; i < keys.length; i++) { const K = keys[i], r = R[i]; r[0] = K.t; if (K.v) { va.copy(K.k); qa.copy(K.q); } else { va.copy(K.k).applyQuaternion(GQ).add(GP); qa.copy(GQ).multiply(K.q); }
      if (was && was[4] * qa.x + was[5] * qa.y + was[6] * qa.z + was[7] * qa.w < 0) { qa.x = -qa.x; qa.y = -qa.y; qa.z = -qa.z; qa.w = -qa.w; }
      r[1] = va.x; r[2] = va.y; r[3] = va.z; r[4] = qa.x; r[5] = qa.y; r[6] = qa.z; r[7] = qa.w; for (let j = 0; j < NSH; j++) r[8 + j] = K.a[j]; was = r; }
    const o = lineAt(keys.length === R.length ? R : R.slice(0, keys.length), T, this.out); this.k.set(o[0], o[1] - 44 * this.drop * this.drop, o[2]); this.q.set(o[3], o[4], o[5], o[6]).normalize(); for (let j = 0; j < NSH; j++) this.a[j] = o[7 + j];
    qb.copy(GQ).invert(); this.gk.copy(this.k).sub(GP).applyQuaternion(qb); this.gq.copy(qb).multiply(this.q); return this;
  }
  // draw it there, the elbow at E
  draw(E) {
    const y = V3(0, 1, 0).applyQuaternion(this.q), n = V3(0, 0, -1).applyQuaternion(this.q); this.arm.root.visible = true; this.arm.set(this.k.clone().addScaledVector(y, -4 * LS), y, n, this.a, E); return this;
  }
  // what it holds. h: { node, g: the hand's pose as seen from the thing, turn: (T) -> a turn of the thing in the fingers about its middle c, slide: (T) -> [forward, right, up] along the thing }. gun: the axes the hand's place is in
  carry(h, T, gun) {
    const n = h.node; qa.copy(this.gq).multiply(qb.copy(h.g.q).invert()); va.copy(h.g.k).applyQuaternion(qa).negate().add(this.gk); const s = h.slide && h.slide(T); if (s) va.add(U3(s).applyQuaternion(qa));
    const r = h.turn && h.turn(T); if (r) { va.add(vb.copy(h.c).applyQuaternion(qa)); qa.multiply(r); va.sub(vb.copy(h.c).applyQuaternion(qa)); }
    if (this.mir) { va.x = -va.x; qa.y = -qa.y; qa.z = -qa.z; }
    if (n.parent && n.parent !== gun) { n.parent.updateWorldMatrix(true, false); M4.copy(n.parent.matrixWorld).invert().multiply(gun.matrixWorld); vb.setFromMatrixPosition(M4); qb.setFromRotationMatrix(M4); va.applyQuaternion(qb).add(vb); qa.premultiply(qb); }
    n.quaternion.copy(qa); n.position.copy(va); if (h.keep) { (h.lp || (h.lp = V3())).copy(va); (h.lq || (h.lq = new THREE.Quaternion())).copy(qa); } return n;
  }
  wrist(out = V3()) { return out.set(0, WRIST[2] * LS, 0).applyQuaternion(this.q).add(this.k); }
}
// the pose of the hand that has a thing held by g, when the thing is at p (gun's axes) turned by r (a quaternion, or none)
export function holding(g, p, r = null, a = null) { const q = r || new THREE.Quaternion(); return { k: g.k.clone().applyQuaternion(q).add(p), q: q.clone().multiply(g.q), a: a || g.a }; }
export const tilt = (pitch = 0, yaw = 0, roll = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch * Math.PI / 180, -yaw * Math.PI / 180, -roll * Math.PI / 180, 'YXZ'));   // nose up, nose right, right side down
export { SHAPE, NSH };
