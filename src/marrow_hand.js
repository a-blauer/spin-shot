// (NOTES 611) A giant's right hand, nothing on it but bone: what comes through the wall of the Candle Cathedral for its crown (vespers.js). Every bone is its own piece and turns in its own joint; the forearm goes back out into the dark.
//   new BoneHand(R): a group in the world. W the wrist, d where the fingers point, up where its back looks (three's axes); curl: for thumb, first .. fourth finger [root, middle, end] in degrees; spread
//   on(u): a place in its palm. All its sizes are in HS
import * as THREE from 'three';
import { shape } from './propkit.js';
import { cross, fl, pick, wv, TAU, boulder } from './hewn.js';
import { patch4 } from './props_sea.js';

const { sin, cos, PI } = Math, BN = [0xd8ccae, 0xc8ba98, 0xe2d8be, 0xb8a884], DIRT = [0x6a5540, 0x59473a, 0x7a6248], MOSS = [0x66723c, 0x566234], DG = PI / 180, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// a bone along z from 0 to L. S: [how far along 0..1, half across, half deep (times r), g: how deep the groove between its two knobs]; bow: how far its middle stands out to the back (-y)
const bone = (G, L, r, S, { n = 12, bow = 0.03, k = 0, dirt = 0.5 } = {}) => {
  const at = (q, j) => { const [t, a, b, g = 0] = q, th = j / n * TAU, s = Math.abs(sin(th)), f = 1 - 0.34 * g * s ** 5; return [a * r * cos(th) * (1 + 0.06 * g), b * r * sin(th) * f - bow * L * sin(PI * clamp(t, 0, 1)), t * L]; }, R_ = S.map((q) => Array.from({ length: n }, (_, j) => at(q, j)));
  for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j < n; j++) { const J = (j + 1) % n, A = R_[i][j], B = R_[i][J], C = R_[i + 1][J], D = R_[i + 1][j], m = [(A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4 + bow * L * sin(PI * clamp((S[i][0] + S[i + 1][0]) / 2, 0, 1)), 0], end = S[i + 1][0] <= 0.02 || S[i][0] >= 0.97 ? (S[i][0] < 0.5 ? -1 : 1) : 0, o = end ? [m[0] * 0.4, m[1] * 0.4, end * r] : m, w = wv(i * 7.3 + j * 3.1 + k), t = (S[i][0] + S[i + 1][0]) / 2, low = Math.max(0, 1 - Math.abs(t - 0.12) / 0.14) + Math.max(0, 1 - Math.abs(t - 0.84) / 0.10); let c = fl(pick(BN, w * 9 + i), i * 5 + j + k, 0.10); if (w < dirt * low * 0.8) c = fl(pick(DIRT, j + i), i + j, 0.14); else if (j > n / 2 && w > 0.90) c = fl(pick(MOSS, i + j), j, 0.14); patch4(G, A, B, C, D, o, c, j); }
};
const PH = [[0, 0.62, 0.55], [0.005, 1.14, 1.02], [0.05, 1.36, 1.22], [0.13, 1.18, 1.0], [0.28, 0.80, 0.72], [0.52, 0.66, 0.60], [0.74, 0.72, 0.62], [0.86, 0.98, 0.84, 0.5], [0.94, 1.08, 1.02, 0.9], [0.99, 0.94, 0.88, 1], [1.025, 0.50, 0.44, 0.8]];
const TIP = [[0, 0.62, 0.55], [0.005, 1.10, 0.98], [0.07, 1.28, 1.10], [0.18, 1.02, 0.84], [0.40, 0.66, 0.56], [0.66, 0.60, 0.44], [0.84, 0.86, 0.42], [0.93, 0.92, 0.36], [0.99, 0.62, 0.26], [1.02, 0.22, 0.12]];
const LONG = [[0, 0.5, 0.5], [0.004, 1.10, 1.05], [0.022, 1.42, 1.28], [0.05, 1.34, 1.16], [0.10, 0.96, 0.90], [0.22, 0.74, 0.74], [0.5, 0.68, 0.70], [0.78, 0.76, 0.74], [0.90, 1.0, 0.90, 0.2], [0.955, 1.34, 1.16, 0.5], [0.985, 1.26, 1.10, 0.7], [1.0, 0.70, 0.62, 0.6]];
// ---- how long each of them is: [root bone, middle, end], where its knuckle sits [x, back, along], how it leans aside; the hand lies with its back to -y, its thumb to +x
export const HS = { mc: [[0, 0], [650, 1], [660, 1], [600, 1], [530, 1]], f: [[330, 250], [440, 275, 190], [485, 305, 205], [450, 285, 195], [360, 215, 165]], r: [66, 62, 64, 60, 52], at: [[250, 60, 210], [214, -6, 830], [72, -26, 850], [-70, -18, 790], [-196, 8, 700]], lean: [50, 7, 1, -5, -12], arm: 3700 };
const phal = (i, j) => ['h9ph|' + i + '|' + j, shape((G) => { const L = HS.f[i], l = L[j], r = HS.r[i] * [1, 0.86, 0.74][j + (i ? 0 : 0)]; bone(G, l, r, j === L.length - 1 ? TIP : PH, { k: i * 3 + j, bow: 0.03 }); })];
const palm = () => ['h9palm', shape((G) => {
  for (let i = 1; i < 5; i++) { const [x, y, z] = HS.at[i], L = HS.mc[i][0], b0 = [[118, 30, 0], [40, 22, 0], [-36, 24, 0], [-108, 34, 0]][i - 1], z0 = z - L, a = Math.atan2(x - b0[0], L), m = G.n; bone(G, L, HS.r[i] * 1.02, PH, { k: i * 11, bow: 0.05 }); const c = cos(a), s = sin(a); G.map(m, ([p, q, w]) => [b0[0] + p * c + w * s, y + q + 6 * (1 - w / L), z0 + w * c - p * s]); }
  { const m = G.n; bone(G, 430, 74, PH, { k: 71, bow: 0.04 }); const A = [0.56, 0.20, 0.80], l = Math.hypot(...A), d = A.map((v) => v / l), u = (() => { const v = cross([0, 1, 0], d), q = Math.hypot(...v); return v.map((w) => w / q); })(), w = cross(d, u); G.map(m, ([p, q, t]) => [96 + u[0] * p + w[0] * q + d[0] * t, 46 + u[1] * p + w[1] * q + d[1] * t, 70 + u[2] * p + w[2] * q + d[2] * t]); }
  for (const [x, y, z, a, b, c, k] of [[124, 12, 110, 62, 58, 62, 1], [38, -6, 124, 58, 62, 74, 2], [-46, -4, 116, 58, 60, 66, 3], [-118, 14, 96, 56, 54, 58, 4], [82, 8, 18, 74, 62, 58, 5], [-14, -4, 14, 66, 66, 62, 6], [-96, 10, 4, 56, 54, 52, 7], [-60, 62, 50, 40, 38, 44, 8]]) boulder(G, [x, y, z], [a, b, c], k * 7, [fl(pick(BN, k), k, 0.1), fl(pick(k % 3 ? BN : DIRT, k + 3), k, 0.1)], { n: 11, sink: 0.10, bev: 7 });
})];
const arm = () => ['h9arm', shape((G) => { for (const [x, r, L, k, y] of [[78, 118, HS.arm, 1, 0], [-92, 96, HS.arm * 0.99, 2, 16]]) { const m = G.n; bone(G, L, r, LONG, { k: k * 31, n: 13, bow: 0.02 * (k > 1 ? -1 : 1), dirt: 0.9 }); G.map(m, ([p, q, w]) => [p + x * (1 - 0.3 * sin(PI * w / L)), q + y, -w - 30]); } })];
const _x = V3(), _y = V3(), _z = V3(), _m = new THREE.Matrix4();
export class BoneHand {
  constructor(R, s = 1) {
    const mk = (pair, on) => R.piece(pair, on); this.R = R; this.s = s; this.G = new THREE.Group(); R.root.add(this.G); this.W = V3(); this.d = V3(0, 0, -1); this.up = V3(0, 1, 0); this.curl = [0, 1, 2, 3, 4].map(() => [0, 0, 0]); this.spread = 0; mk(palm(), this.G); this.fore = new THREE.Group(); R.root.add(this.fore); this.fore.scale.setScalar(s); mk(arm(), this.fore); this.elbow = V3();
    this.J = HS.f.map((L, i) => { const A = new THREE.Group(), [x, y, z] = HS.at[i]; A.position.set(x, z, y); this.G.add(A); const J = [A]; let on = A; L.forEach((l, j) => { mk(phal(i, j), on); if (j + 1 < L.length) { const N = new THREE.Group(); N.position.y = l * 1.0; on.add(N); on = N; J.push(N); } }); A.rotation.order = 'ZXY'; return J; });
  }
  show(v) { this.G.visible = this.fore.visible = v; }
  // three's axes of it: x to its thumb, y along the fingers, z out of the palm
  tick() {
    _y.copy(this.d).normalize(); _z.copy(this.up).multiplyScalar(-1); _z.addScaledVector(_y, -_z.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); this.G.quaternion.setFromRotationMatrix(_m); this.G.position.copy(this.W); this.G.scale.setScalar(this.s);
    this.J.forEach((J, i) => { const c = this.curl[i], l = HS.lean[i] + (i ? this.spread * [0, 9, 2, -6, -14][i] : this.spread * 12); J[0].rotation.set(c[0] * DG, i ? 0 : -58 * DG, -l * DG); for (let j = 1; j < J.length; j++) J[j].rotation.x = c[j] * DG; });
    // the forearm points from the elbow to the wrist
    _y.subVectors(this.W, this.elbow).normalize(); _z.copy(this.up).multiplyScalar(-1); _z.addScaledVector(_y, -_z.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); this.fore.quaternion.setFromRotationMatrix(_m); this.fore.position.copy(this.W); this.G.updateMatrixWorld(true);
  }
  on(x = 0, y = 620, z = 190, out = V3()) { return out.set(x, y, z).applyMatrix4(this.G.matrixWorld); }
  tip(i, out = V3()) { const J = this.J[i], L = HS.f[i]; return out.set(0, L[L.length - 1], 0).applyMatrix4(J[J.length - 1].matrixWorld); }
}

