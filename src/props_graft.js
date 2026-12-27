// (NOTES 470) What is made here for the Graft Sisters' fight, and not in Blender: their roots, their eyes, what they throw and grow.
import { shapeB as shape, wob } from './propkit.js';
import * as THREE from 'three';
import * as SI from './props_sister.js';
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, wv = (n) => { const s = Math.sin(n * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s); }, C_ = new THREE.Color(), D_ = new THREE.Color(), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const mixc = (a, b, t) => C_.setHex(a).lerp(D_.setHex(b), Math.max(0, Math.min(1, t))).getHex();

// (NOTES 489) flat planes with an edge between them (no two share a corner, so none is rubbed round): S of them round a line, M steps along it. at(t, a) the
// corner at angle a there, c(t, j) the colour of plane j
const planes = (G, S, M, at, c) => { for (let j = 0; j < S; j++) G.surf((u, v) => at(v, ((j + u) / S) * TAU), 0, 1, 1, 0, 1, M, typeof c === 'function' ? (u, v) => c(v, j) : c); };
// a thorn, a twig, a finger of bone: from p through q to its point r, w thick at its foot
const spur = (G, p, q, r, w, c, S = 4, M = 3) => { const at = (t) => p.map((x, i) => x * (1 - t) ** 2 + 2 * q[i] * t * (1 - t) + r[i] * t * t), d = V3(r[0] - p[0], r[1] - p[1], r[2] - p[2]).normalize(), x = (Math.abs(d.z) < 0.9 ? V3(0, 0, 1) : V3(1, 0, 0)).cross(d).normalize(), y = d.clone().cross(x); planes(G, S, M, (t, a) => { const o = at(t), k = w * (1 - 0.97 * t), X = Math.cos(a) * k, Y = Math.sin(a) * k; return [o[0] + x.x * X + y.x * Y, o[1] + x.y * X + y.y * Y, o[2] + x.z * X + y.z * Y]; }, c); };
const shade = (c, k) => C_.setHex(c).multiplyScalar(k).getHex();
// a root she goes on, straight up from 0 to 1000, to be bent. who: 0 Bloom's, green wood and thorns; 1 Wither's, long bones of dead root. A thinner one is wound about it
export const leg = (who) => ['gleg|' + who, shape((G) => {
  const c = who ? [0xb4a88e, 0xd8cdb2, 0x6c6052] : [0x6a7a38, 0x92a450, 0x5a4024], T = [1.06, 0.84, 1.0, 0.78, 0.92, 1.1], tip = (t) => (t > 0.9 ? 1 - 0.86 * ((t - 0.9) / 0.1) ** 1.4 : 1);
  const r0 = who ? (t) => lerp(76, 15, t ** 0.8) : (t) => lerp(98, 18, t ** 0.85), J = who ? [[0, 1.02], [0.24, 0.8], [0.62, 0.78], [0.84, 0.98], [0.9, 1.26], [0.965, 1.24], [0.985, 0.92]] : [[0, 1.0], [0.3, 0.93], [0.62, 0.95], [0.86, 1.08], [0.95, 1.13]], n = who ? 4 : 5, PR = [];
  for (let i = 0; i < n; i++) for (const [t, k] of J) PR.push([(i + t) / n, k]); PR.push([1, 0.9]); const M = PR.length - 1, pr = (v) => PR[Math.round(v * M)], S = who ? 5 : 6;
  planes(G, S, M, (v, a) => { const [t, k] = pr(v), q = r0(t) * k * tip(t) * (1 + 0.07 * Math.sin(a * 2 + t * 9)), b = a + t * (who ? 2.2 : 3.4); return [Math.cos(b) * q, Math.sin(b) * q, t * 1000]; }, (v, j) => { const [t, k] = pr(v); return shade(who ? (k < 0.95 && k > 0.85 ? c[2] : t > 0.88 ? c[2] : mixc(c[0], c[1], k - 0.5)) : mixc(mixc(c[0], c[1], (k - 0.9) * 4), c[2], t * 1.15), T[j]); });
  planes(G, 3, 26, (t, a) => { const f = t * (who ? 11 : 8.5) + 1, R = r0(t * 0.93) * 0.93 + (who ? 5 : 8), w = (who ? 13 : 16) * (1 - 0.72 * t), q = R + Math.cos(a) * w; return [Math.cos(f) * q, Math.sin(f) * q, 20 + t * 900 + Math.sin(a) * w * 1.4]; }, (t, j) => shade(who ? 0x5e4632 : mixc(0x586a2a, 0x4e3622, t), [1.15, 0.9, 0.7][j]));
  for (let i = 0; i < 9; i++) { const t = 0.1 + i * 0.093, a = i * 2.4, R = r0(t), x = Math.cos(a), y = Math.sin(a), L = who ? 60 + 46 * wv(i) : 74; spur(G, [x * R * 0.7, y * R * 0.7, t * 1000 - 8], [x * (R + L * 0.7), y * (R + L * 0.7), t * 1000 - 6], [x * (R + L), y * (R + L), t * 1000 + (who ? 66 : 40)], who ? 15 : 19, who ? (u, j) => shade(mixc(c[2], 0xe0d6bc, u), T[j]) : (u, j) => shade(mixc(0xb09a62, 0xf6eed0, u * 1.4), T[j])); }
  if (!who) for (let i = 0; i < 4; i++) { const t = 0.18 + i * 0.17, a = i * 1.9 + 1, R = r0(t) + 8, m = G.n; for (let k = 0; k < 5; k++) { const b = G.n, w = (v) => Math.sin(Math.PI * Math.min(1, 0.14 + v * 0.74)) * 27; for (const e of [-1, 1]) G.surf((u, v) => [8 + v * 62, e * u * w(v), 8 + v * v * 26 + u * (6 + 10 * v)], e < 0 ? 1 : 0, e < 0 ? 0 : 1, 1, 0, 1, 3, (u, v) => shade(v < 0.3 ? 0xb8406e : u > 0.5 || v > 0.9 ? 0xffc4d2 : 0xec86a8, e < 0 ? 0.88 : 1.04)); G.place(b, { yaw: k * 72 + i * 20 }); } for (let k = 0; k < 5; k++) { const q = k / 5 * TAU; spur(G, [0, 0, 8], [Math.cos(q) * 6, Math.sin(q) * 6, 20], [Math.cos(q) * 13, Math.sin(q) * 13, 27], 5, 0xf0c048, 3, 2); }
    G.place(m, { pitch: 90 }); G.place(m, { yaw: a * 57.3 }); G.map(m, ([x, y, z]) => [x + Math.cos(a) * R, y + Math.sin(a) * R, z + t * 1000]); }
})];
// her eyes. In the sculpt's units (tenths), looking along +y here (the game's ahead). Bloom's open over her shut lids; Wither's are what burns in the holes
export const eye = (who) => ['geye|' + who, shape((G) => {
  if (who) { G.blob(0, 0, 0, 3.0, 2.2, 3.4, (x, y, z) => (Math.hypot(x, z) < 0.42 ? 0xfcffd0 : 0xc8e020), { nu: 14, nv: 9, leaf: false }); return; }
  const E = (u, v, r, y) => { const a = u * TAU, x = Math.cos(a) * r * 6.2, z = Math.sin(a) * r * (Math.sin(a) > 0 ? 4.6 : 3.4); return [x, y + 1.6 * (1 - r * r), z + 0.05 * x * x * 0.4]; };
  G.surf((u, v) => E(u, v, v, 0.2), 1, 0, 26, 0, 1, 4, (u, v) => (v > 0.86 ? 0x5a1838 : 0xfff0f4), true); for (const [r, c, y] of [[2.9, 0xe0407c, 1.95], [2.2, 0xff7ab0, 2.05], [1.25, 0x3a0a20, 2.15]]) G.surf((u, v) => { const a = u * TAU; return [Math.cos(a) * r * v, y - 0.4 * v * v, 0.5 + Math.sin(a) * r * v]; }, 1, 0, 18, 0, 1, 2, c, true); G.surf((u, v) => { const a = u * TAU; return [-1.1 + Math.cos(a) * 0.8 * v, 2.3, 1.9 + Math.sin(a) * 0.8 * v]; }, 1, 0, 10, 0, 1, 1, 0xffffff, true);
  for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.53, c = Math.cos(a), s = Math.sin(a); G.tube([[c * 6, 0.6, s * 4.4], [c * 7.6, 1.6, s * 6.2], [c * 8.6, 1.8, s * 7.8]], (t) => 0.5 * (1 - 0.8 * t), 0x4a1830, { S: 4, M: 3, caps: false }); }
})];
// ---------------------------------------------------------------- what they grow, throw and break (NOTES 470). z is up, 0 the floor
const GR = [0x62742f, 0x8a9c48, 0x3a3220], RO = [0xe0486c, 0xff92a8, 0x9c2248], BO = [0xc8bca2, 0xe8dfc6, 0x6c6052], TH = 0xeadfba;
// briar that breaks out of the floor (props_sister.js). low enough to jump: canes that run out along the floor from where they broke through it, thorns up, a rose here and there
export const briarLow = (v = 0) => ['gbriarl|' + v, shape((G) => SI.briarLow(G, v))];
// what comes up on Wither's side: ribs, bent in at the top like a hand about to shut
export const boneClump = (v = 0) => ['gbone|' + v, shape((G) => SI.boneClump(G, v))];
// (NOTES 496) and those low enough to jump: ribs that arch over the floor and go into it again
export const boneLow = (v = 0) => ['gbonel|' + v, shape((G) => SI.boneLow(G, v))];
// a hand out of the floor, for whoever stands there: its palm, facing up, as wide as a cart wheel; and one finger, standing on its rim (y out from the middle), bent in over it. The fight shuts them
export const handPalm = () => ['ghandp', shape((G) => SI.palm(G))];
export const handFinger = (L = 380) => ['ghandf|' + L, shape((G) => SI.finger(G, L))];
// a dead bough as long as a street, for her to bring down. It stands on 0 and goes up to 3300
export const greatBough = () => ['gbough|wither', shape((G) => SI.bough(G))];
// a flower's head coming down shut, the stalk trailing; and open, where it has landed
export const bud = () => ['gbud', shape((G) => SI.budInto(G))];
export const openRose = (r = 330) => ['grose|' + r, shape((G) => SI.roseInto(G, r, 3, true))];
// what is between them: Bloom's root and Wither's wound together, from 0 to 1000, to be bent; and what runs in it
export const cord = () => ['gcord', shape((G) => { for (const k of [0, 1]) { const B = k ? BO : GR; G.tube(Array.from({ length: 41 }, (_, i) => { const t = i / 40, a = t * 32 + k * Math.PI; return [Math.cos(a) * 21, Math.sin(a) * 21, t * 1000]; }), 24, k ? BO[0] : 0x74883a, { S: 5, M: 76, caps: false, hew: { tw: 5, un: 0.14, k: k + 3 } }); } })];
export const cordGlow = () => ['gcordg', shape((G) => { G.tube([[0, 0, 0], [0, 0, 500], [0, 0, 1000]], 27, (t) => (Math.sin(t * 90) > 0.3 ? 0xd8900c : 0xb06408), { S: 8, M: 40, caps: false }); })];
// one of the roots that hold them back to back
export const strand = () => ['gstrand', shape((G) => { G.tube([[0, 0, 0], [0, 0, 330], [0, 0, 660], [0, 0, 1000]], (t) => 30 + 30 * (2 * t - 1) ** 2, (t) => mixc(GR[0], BO[0], (t - 0.35) * 3.3), { S: 5, M: 16, caps: false, hew: { tw: 2.4, un: 0.16, k: 5 } }); })];
