// (NOTES 515) What the knights' bombardier had with him when she swallowed them: his handcart, on it a rack of round iron bombs, a keg and a pennant; and along its rail the leather
// satchels one carries them in. It stands in the last part of level 23; from here one takes a satchel along on the ride (satchel.js). Cut in planes. A piece looks to -y, x along it, z up.
import { shape } from './propkit.js';
import { mix } from './village_shapes.js';
import { face } from './props_kings.js';
import { strut } from './props_cinder.js';
import * as P from './props_pit.js';

const { TAU, lerp, wv, pick } = P;
export const BC = {
  wood: [0x8e6238, 0x7c5430, 0x9e7244, 0x86592f], woodD: 0x54361f, iron: [0x3b3f49, 0x474c57, 0x30333c], ironL: 0x79808c, brass: [0xd8a344, 0xbe8a32, 0xf0c062], hide: [0xc68c50, 0xb27c44, 0xd6a066], hideD: 0x64401f,
  rope: 0xcfb684, red: [0xb63a2e, 0x9e3026], cream: [0xf2e4c2, 0xe4d4ae], ember: 0xffb648, keg: [0x9a4a30, 0x86402a, 0xac5638],
};
const sh = (c, k) => mix(c, k < 0 ? 0x1c120c : 0xfff4dc, Math.abs(k)), fl = (c, k, a = 0.2) => sh(c, (wv(k * 3.7 + 1.3) - 0.5) * a);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };

// one bomb: a ball of iron cut in planes, a brass collar where the fuse goes in, the fuse and the glow at its end. At c, r big, the fuse toward n
export const bombAt = (G, c, r, n = [0, 0, 1], k = 0, lit = false) => {
  n = unit(n); const u = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), v = cross(n, u), S = 10, M = 6, at = (i, j) => { const a = (i + (j % 2) * 0.5) / S * TAU + k, b = (j / M - 0.5) * Math.PI, q = Math.cos(b) * r; return add(add(add(c, u, Math.cos(a) * q), v, Math.sin(a) * q), n, Math.sin(b) * r); };
  for (let j = 0; j < M; j++) for (let i = 0; i < S; i++) { const A = at(i, j), B = at(i + 1, j), o = j % 2 ? 1 : 0, C = at(i + o, j + 1), D = at(i + 1 + o, j + 1), col = fl(pick(BC.iron, i * 3 + j * 7 + k), i + j * 5 + k, 0.34); if (j === 0) face(G, C, D, A, A, col, add(c, sub(C, c), 99)); else if (j === M - 1) face(G, A, B, C, C, col, add(c, sub(A, c), 99)); else { face(G, A, B, C, C, col, add(c, sub(A, c), 99)); face(G, B, D, C, C, fl(pick(BC.iron, i + j * 3 + k + 9), i + j * 7, 0.34), add(c, sub(D, c), 99)); } }
  const ring = (h, q) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return add(add(add(c, n, h * r), u, Math.cos(a) * q * r), v, Math.sin(a) * q * r); }), R = [ring(0.86, 0.42), ring(1.08, 0.40), ring(1.14, 0.30)]; for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const i2 = (i + 1) % 8; face(G, R[j][i], R[j][i2], R[j + 1][i2], R[j + 1][i], fl(pick(BC.brass, i + j), i + k, 0.2), add(c, sub(R[j][i], add(c, n, r * 0.9)), 99)); } for (let i = 0; i < 8; i++) face(G, R[2][i], R[2][(i + 1) % 8], add(c, n, 1.10 * r), add(c, n, 1.10 * r), sh(BC.woodD, -0.2), add(c, n, 99));
  const f0 = add(c, n, r * 1.08), f1 = add(add(c, n, r * 1.46), u, r * 0.16), f2 = add(add(c, n, r * 1.62), u, r * 0.46); strut(G, f0, f1, r * 0.075, r * 0.075, BC.rope); strut(G, f1, f2, r * 0.07, r * 0.07, sh(BC.rope, -0.1)); if (lit) G.blob(f2[0], f2[1], f2[2], r * 0.13, r * 0.13, r * 0.13, BC.ember, { nu: 5, nv: 4 });
};
const wheel = (G, x, y, z, R, k) => {   // standing, its axle along y
  const N = 12, p = (i, r, s) => { const a = i / N * TAU; return [x + Math.cos(a) * r, y + s, z + Math.sin(a) * r]; }, out = (i, r) => { const a = (i + 0.5) / N * TAU; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) { const c = fl(pick(BC.wood, i + k), i + k, 0.2); for (const e of [-1, 1]) { face(G, p(i, R * 0.80, e * 9), p(i + 1, R * 0.80, e * 9), p(i + 1, R * 0.96, e * 9), p(i, R * 0.96, e * 9), c, [x, y + e * 9e4, z]); face(G, p(i, R * 0.96, e * 7), p(i + 1, R * 0.96, e * 7), p(i + 1, R, e * 11), p(i, R, e * 11), BC.iron[1], [x, y + e * 9e4, z]); } face(G, p(i, R, -11), p(i + 1, R, -11), p(i + 1, R, 11), p(i, R, 11), fl(BC.ironL, i, 0.2), out(i, 9e4)); face(G, p(i, R * 0.80, -9), p(i + 1, R * 0.80, -9), p(i + 1, R * 0.80, 9), p(i, R * 0.80, 9), sh(c, -0.25), [x, y, z]); }
  for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU; strut(G, [x, y, z], [x + Math.cos(a) * R * 0.82, y, z + Math.sin(a) * R * 0.82], 6, 7, fl(BC.wood[2], i + k, 0.2)); }
  const h = (i, r, s) => { const a = i / 8 * TAU; return [x + Math.cos(a) * r, y + s, z + Math.sin(a) * r]; }; for (let i = 0; i < 8; i++) { face(G, h(i, 19, -17), h(i + 1, 19, -17), h(i + 1, 19, 17), h(i, 19, 17), fl(BC.woodD, i, 0.24), add([x, y, z], sub(h(i + 0.5, 1, 0), [x, y, z]), 9e4)); for (const e of [-1, 1]) face(G, h(i, 19, e * 17), h(i + 1, 19, e * 17), h(i, 0, e * 22), h(i, 0, e * 22), fl(BC.brass[1], i, 0.2), [x, y + e * 9e4, z]); }
};
// where a satchel hangs: x along the bar that is held out before the cart, clear of its wheel
export const HOOKS = [-132, -44, 44, 132], RAIL = { y: -164, z: 204 };
export const bombCart = () => ['bcart', shape((G) => {
  // the bed, its two bearers, the sides of two boards each, posts at the corners shod with iron
  for (let i = 0; i < 6; i++) G.box(-2 + 3 * (wv(i) - 0.5), -80 + i * 32, 92, 186 + 8 * wv(i * 3), 15, 6, fl(pick(BC.wood, i), i, 0.26)); for (const e of [-1, 1]) G.box(0, e * 58, 78, 178, 9, 9, BC.woodD); strut(G, [-30, -128, 84], [-30, 128, 84], 8, 8, BC.iron[0]);
  for (const e of [-1, 1]) for (let j = 0; j < 2; j++) G.box(2 * (j ? -1 : 1), e * 99, 112 + j * 30, 184, 6, 13, fl(pick(BC.wood, j * 3 + e + 4), j + e * 5, 0.24)); for (const e of [-1, 1]) G.box(e * 186, 0, 114, 6, 98, 14, fl(BC.wood[e > 0 ? 0 : 1], e, 0.2));
  for (const e of [-1, 1]) for (const f of [-1, 1]) { G.box(e * 184, f * 100, 122, 11, 11, 42, BC.woodD); G.box(e * 184, f * 100, 166, 13, 13, 5, BC.iron[1]); G.box(e * 184, f * 100, 92, 13, 13, 5, BC.iron[1]); }
  wheel(G, -30, -122, 86, 88, 1); wheel(G, -30, 122, 86, 88, 5);
  // the shafts, let down on the ground, and the bar between them
  for (const e of [-1, 1]) { strut(G, [186, e * 66, 90], [404, e * 56, 16], 9, 8, fl(BC.wood[2], e, 0.2)); strut(G, [392, e * 56, 20], [416, e * 56, 12], 11, 10, BC.iron[1]); } strut(G, [352, -58, 34], [352, 58, 34], 7, 7, BC.wood[1]); strut(G, [-150, 0, 80], [-168, 0, -6], 9, 9, BC.woodD);
  // the rack: bombs in two layers, each in its hole, a bar over the front of it
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) bombAt(G, [-26 + i * 58, -56 + j * 56, 134], 29, [0.16 * (wv(i + j * 4) - 0.5), 0.16 * (wv(i * 3 + j) - 0.5), 1], i + j * 5); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) bombAt(G, [3 + i * 58, -28 + j * 56, 180], 29, [0.3 * (wv(i + j * 7) - 0.5), 0.3 * (wv(i * 5 + j) - 0.5), 1], i * 2 + j * 3 + 11);
  for (const e of [-1, 1]) strut(G, [-62, e * 84, 104], [-62, e * 84, 196], 6, 6, BC.woodD); strut(G, [-62, -92, 168], [-62, 92, 168], 6, 7, BC.wood[2]);
  // the keg behind it: staves, three hoops, a red band with a flame on it
  { const N = 12, zz = [0, 22, 58, 96, 132, 154], R = (z) => 44 + 11 * Math.sin(z / 154 * Math.PI), c = [-122, 4, 98], p = (i, z, r = R(z)) => { const a = i / N * TAU; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + z]; }; for (let j = 0; j < 5; j++) for (let i = 0; i < N; i++) face(G, p(i, zz[j]), p(i + 1, zz[j]), p(i + 1, zz[j + 1]), p(i, zz[j + 1]), j === 2 ? fl(BC.cream[i % 2], i, 0.1) : fl(pick(BC.keg, i), i + j, 0.2), add(c, sub(p(i + 0.5, zz[j]), [c[0], c[1], c[2] + zz[j]]), 999)); for (const z of [10, 58, 96, 144]) for (let i = 0; i < N; i++) { const r = R(z) + 4; face(G, p(i, z - 6, r), p(i + 1, z - 6, r), p(i + 1, z + 6, r), p(i, z + 6, r), fl(BC.iron[1], i, 0.2), add(c, sub(p(i + 0.5, z), [c[0], c[1], c[2] + z]), 999)); }
    for (let i = 0; i < N; i++) face(G, p(i, 154), p(i + 1, 154), p(i, 150, 0), p(i, 150, 0), fl(BC.keg[1], i, 0.2), [c[0], c[1], 9e4]); G.box(c[0], c[1], c[2] + 156, 34, 5, 4, BC.woodD); for (const [a, w, h] of [[-0.30, 9, 22], [0, 12, 32], [0.30, 8, 20]]) { const q = -TAU / 4 + a, x = c[0] + Math.cos(q) * 57, y = c[1] + Math.sin(q) * 57; face(G, [x - w * 0.8, y, c[2] + 62], [x + w * 0.8, y, c[2] + 62], [x, y - 1, c[2] + 62 + h], [x, y - 1, c[2] + 62 + h], BC.red[0], [x, -9e4, 90]); } }
  // the bar the satchels hang on, on an arm from either corner post; four pegs in it
  for (const e of [-1, 1]) { strut(G, [e * 184, -104, 158], [e * 186, RAIL.y, RAIL.z + 4], 8, 8, BC.woodD); strut(G, [e * 184, -106, 118], [e * 186, RAIL.y + 14, RAIL.z - 12], 5, 5, BC.iron[1]); } strut(G, [-206, RAIL.y, RAIL.z + 4], [206, RAIL.y, RAIL.z + 4], 7, 7, BC.wood[2]); for (const e of [-1, 1]) G.box(e * 208, RAIL.y, RAIL.z + 4, 6, 9, 9, BC.brass[1]);
  for (const x of HOOKS) for (const e of [-1, 1]) G.box(x + e * 9, RAIL.y, RAIL.z + 4, 2.5, 9, 9, BC.iron[1]);
  // the pennant: a pole at the back corner, a tail of red and cream
  strut(G, [-172, 88, 90], [-176, 92, 432], 6, 6, BC.wood[2]); G.blob(-176, 92, 442, 11, 11, 13, BC.brass[0], { nu: 7, nv: 5 });
  { const n = 7, q = (t, s) => { const x = -170 + 250 * t; return [x, 92 + 26 * Math.sin(t * 5.2) * t, 416 - 52 * s + (s - 0.5) * 44 * t - 26 * t * t]; }; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, c = fl((i % 2 ? BC.cream : BC.red)[i % 2], i, 0.1); for (const e of [-1, 1]) { const o = (p) => [p[0], p[1] + e * 0.8, p[2]]; face(G, o(q(a, 0)), o(q(b, 0)), o(q(b, 1)), o(q(a, 1)), sh(c, e > 0 ? -0.1 : 0), [0, e * 9e4, 400]); } } }
  // a few that rolled off, and a rammer leaning on the wheel
  bombAt(G, [236, -118, 25], 29, [0.8, -0.2, 0.5], 3); bombAt(G, [282, -76, 25], 29, [-0.3, -0.9, 0.3], 8); bombAt(G, [-214, -124, 25], 29, [-0.5, 0.4, 0.7], 5); strut(G, [118, 178, -8], [84, 112, 214], 5, 5, BC.wood[3]); strut(G, [86, 116, 200], [80, 106, 236], 13, 13, BC.woodD);
})];
// a satchel, hung by its strap from 0: a flap with a buckle, three bombs looking out of it
export const satchel = (k = 0) => ['bsatch|' + (k % 2), shape((G) => {
  k %= 2; const c = BC.hide[k], W = 40, D = 17, T = -58, B = -142; for (const e of [-1, 1]) { strut(G, [0, e * 9, 6], [e * 22, e * 5, -22], 4, 2.5, BC.hideD); strut(G, [e * 22, e * 5, -22], [e * (W - 3), 0, T - 8], 5, 2.5, BC.hideD); } G.box(0, 0, 13, 4, 11, 2.5, BC.hideD);
  // its body: front, back, sides, wider below; the front drawn in at the bottom
  const S = [[-W, T], [-W * 1.10, lerp(T, B, 0.5)], [-W * 0.98, lerp(T, B, 0.86)], [-W * 0.7, B], [W * 0.7, B], [W * 0.98, lerp(T, B, 0.86)], [W * 1.10, lerp(T, B, 0.5)], [W, T]], n = S.length, m = [0, 0, (T + B) / 2]; for (const e of [-1, 1]) for (let i = 0; i < n - 1; i++) { const y = (q) => e * (D + 5 * Math.sin((S[q][1] - T) / (B - T) * Math.PI)); face(G, [S[i][0], y(i), S[i][1]], [S[i + 1][0], y(i + 1), S[i + 1][1]], [0, e * (D + 7), m[2]], [0, e * (D + 7), m[2]], fl(c, i + e * 3 + k * 9, 0.18), [0, e * 9e4, m[2]]); }
  face(G, [S[n - 1][0], -D, T], [S[0][0], -D, T], [0, -D - 7, m[2]], [0, -D - 7, m[2]], fl(c, 7 + k, 0.1), [0, -9e4, 0]); face(G, [S[n - 1][0], D, T], [S[0][0], D, T], [0, D + 7, m[2]], [0, D + 7, m[2]], fl(c, 8 + k, 0.1), [0, 9e4, 0]); for (let i = 0; i < n - 1; i++) { const y = (q) => D + 5 * Math.sin((S[q][1] - T) / (B - T) * Math.PI); face(G, [S[i][0], -y(i), S[i][1]], [S[i + 1][0], -y(i + 1), S[i + 1][1]], [S[i + 1][0], y(i + 1), S[i + 1][1]], [S[i][0], y(i), S[i][1]], fl(sh(c, -0.2), i + 20, 0.16), [S[i][0] * 99 + S[i + 1][0] * 99, 0, (S[i][1] + S[i + 1][1] - 2 * m[2]) * 99]); }
  // the flap, thrown back over it far enough that they look out; a strap down its front to a buckle
  { const f = [[-W + 2, -D - 3, T + 2], [W - 2, -D - 3, T + 2], [W * 0.82, -D - 12, T - 30], [W * 0.3, -D - 13, T - 48], [-W * 0.3, -D - 13, T - 48], [-W * 0.82, -D - 12, T - 30]], O = [0, -9e4, T]; face(G, f[0], f[1], f[2], f[5], fl(sh(c, 0.12), 3 + k, 0.1), O); face(G, f[5], f[2], f[3], f[4], fl(sh(c, 0.05), 5 + k, 0.1), O); for (const [a, b] of [[f[1], f[2]], [f[2], f[3]], [f[3], f[4]], [f[4], f[5]], [f[5], f[0]]]) strut(G, a, b, 2.4, 2.4, BC.hideD); G.box(0, -D - 14, T - 44, 7, 2, 22, BC.hideD); G.box(0, -D - 17, T - 52, 10, 2.5, 8, BC.brass[0]); G.box(0, -D - 18.6, T - 52, 5, 1.6, 4, BC.hideD); }
  for (const [x, z, q] of [[-20, T + 6, -0.25], [21, T + 4, 0.3], [1, T + 13, 0.05]]) bombAt(G, [x, 1, z], 17, [q, -0.15, 1], k * 7 + x);
})];
