// (NOTES 459) What the inside of the great oak is made of. It is hollow, and it has been lived in for longer than anybody can say: by the
// bees first, and then by the keepers who came to look after them. So everything here is honey, wax, straw and old wood: hives as tall as a
// mill hung on the walls, houses that are straw skeps with a door in them, a cliff of windows with six sides, lamps that are jars. And up
// the middle of it all, out of the head of the beast the Sisters have grafted here, a pair of antlers as big as trees: Bloom's half in
// flower, Wither's half dead.
// The way up goes round inside the wall: s is how far round from the door, in degrees (0 the door, in the south; 90 east, Bloom's side; 180
// north; 270 west, Wither's side). Every loose piece: its front to +x, y across, z up. What is part of the tree is built where it stands.
import * as THREE from 'three';
import { shape, wob } from './propkit.js';
import * as AY from './props_apiary.js';   // (NOTES 523) the keepers' things, the hives, the briars and the bees, cut anew

const TAU = Math.PI * 2, D2R = Math.PI / 180, wv = (n) => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); }, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mixc = (a, b, k) => { const f = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (f(16) << 16) | (f(8) << 8) | f(0); };
export const OC = { wood: 0x7e5b3e, woodL: 0x9c7653, woodD: 0x5a402b, deep: 0x33241b, pith: 0xb68e62, honey: 0xf2a01e, honeyL: 0xffc548, honeyLL: 0xffe08a, honeyD: 0xb8680e, wax: 0xe6b450, waxL: 0xf4d07c, waxD: 0xb8842e, old: 0x7c6248, oldL: 0x967c5e, oldD: 0x564434, straw: 0xd8ae5a, strawL: 0xecca80, strawD: 0xa8803a, pink: 0xe27a9a, pinkL: 0xf6b0c4, pinkD: 0xb0466c, leaf: 0x6f9a3c, leafL: 0x94b850, leafD: 0x4a6c2c, moss: 0x5f7436, mossL: 0x7c9044, bone: 0xd6cab2, boneL: 0xece4d0, boneD: 0xa4977f, dead: 0x7c7268, deadL: 0x9c9184, deadD: 0x544c46, sick: 0xd8f048, cream: 0xf4e8ca, creamD: 0xd8c49a, iron: 0x4c4a52, copper: 0xc07a44, copperL: 0xe0a066, copperD: 0x8a5028, teal: 0x2f7f7c, red: 0xb0432e, green: 0x5c7a34, dark: 0x241812, rope: 0xcab486, ropeD: 0x9c8658, glass: 0xffd27a };

// ---------------------------------------------------------------- the lie of the place
export const WR = 5400, RIM = 2700, MID = 4050;                       // the inside of the trunk; the edge of the way up; the middle of it
export const STEPS = [[-24, 26, 0], [62, 100, 560], [134, 172, 1100], [206, 244, 1640], [278, 336, 2180]];      // the level parts of the way: from, to, how high
export const NESTS = [82, 154, 226, 306], HOLEZ = 560, HOLES = [12, 30, 52, 60, 72, 92, 104, 116, 128, 142, 166, 176, 188, 200, 214, 238, 250, 262, 274, 290, 322];                              // where round it the hives are
export const at = (r, s, z = 0) => { const a = (s - 90) * D2R; return [Math.cos(a) * r, Math.sin(a) * r, z]; };
export const sOf = (x, y) => ((Math.atan2(y, x) / D2R + 90) % 360 + 360) % 360;
const ramp = (t) => { t = clamp(t, 0, 1); return t * 0.74 + 0.26 * t * t * (3 - 2 * t); };
export const lift = (s) => { s = ((s % 360) + 360) % 360; if (s > 337) return 0; let z = 0; for (let i = 1; i < STEPS.length; i++) { const [a] = STEPS[i], b = STEPS[i - 1][1], z0 = STEPS[i - 1][2], z1 = STEPS[i][2]; if (s <= b) break; z = s >= a ? z1 : lerp(z0, z1, ramp((s - b) / (a - b))); } return z; };
// whose side it is: 1 Bloom's, -1 Wither's, by where round it is
export const whose = (s) => Math.sin(s * D2R);

// ---------------------------------------------------------------- the trunk, from the inside
const TOP = 7600; export const domeR = (z) => (z < 3400 ? 1 : 1 - 0.6 * ((z - 3400) / (TOP - 3400)) ** 1.75);
const ribs = (a, z) => { const q = Math.abs(Math.sin(a * 11 + 0.55 * Math.sin(z * 0.0008 + a * 3) + 0.0001 * z)), p = Math.abs(Math.sin(a * 37 + 1.1 * Math.sin(z * 0.0013 + a * 5))); return [q, p]; };
export const wallR = (a, z) => { const [q, p] = ribs(a, z); return (WR + 170 - 150 * q ** 0.7 - 44 * p ** 0.6 + 26 * wob(a * 9, z * 0.002)) * domeR(z); };
const barkAt = (a, z) => {
  const [q, p] = ribs(a, z), w = Math.cos(a), n = wob(a * 7 + 1.3, z * 0.0011), m = wob(a * 23, z * 0.004 + 2); let c = p < 0.24 || q < 0.12 ? OC.deep : q > 0.8 && m > 0 ? OC.woodL : m > 0.35 ? OC.pith : m < -0.45 ? OC.woodD : OC.wood; c = mixc(c, 0x3a2416, clamp((z - 2600) / 5200, 0, 0.72));
  if (w > 0.12 && n + w * 0.7 > 0.72 && p > 0.2) c = mixc(c, m > 0.1 ? OC.mossL : OC.moss, 0.8); if (w < -0.12 && n - w * 0.95 > 0.5) c = mixc(c, p < 0.3 ? OC.deadD : m > 0 ? OC.deadL : OC.dead, clamp((n - w * 0.95 - 0.5) * 3, 0, 0.9)); return c;
};
export const oakWall = (i, n = 12) => ['owall|' + i + '|' + n, shape((G) => { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, Z = [-160, 0, 200, 420, 660, 920, 1200, 1500, 1820, 2160, 2520, 2900, 3300, 3720, 4160, 4620, 5100, 5600, 6100, 6600, 7100, TOP]; G.surf((u, v) => { const a = u, z = Z[Math.round(v)], r = wallR(a, z); return [Math.cos(a) * r, Math.sin(a) * r, z]; }, a1, a0, 26, 0, Z.length - 1, Z.length - 1, (u, v) => barkAt(u, Z[Math.round(v)])); })];
// the ragged edge of it at the top, where the sky is
export const oakMouth = () => ['omouth', shape((G) => { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + 0.1 * wv(i), r = wallR(a, TOP) + 10, h = 260 + 520 * wv(i * 3.1), w = 150 + 90 * wv(i * 5), c = Math.cos(a), s = Math.sin(a); G.tube([[c * (r + 160), s * (r + 160), TOP - 500], [c * r, s * r, TOP], [c * (r - 90), s * (r - 90), TOP + h * 0.6], [c * (r - 60), s * (r - 60), TOP + h]], (t) => w * (1 - 0.8 * t), i % 3 ? OC.deep : 0x2e1e14, { S: 6, M: 4, caps: false }); } })];
// a hole in it where a branch used to be: a swollen ring, and what is behind. out: the night is
export const knotHole = (r = 240, out = 0, seed = 1) => ['oknot|' + r + '|' + out + '|' + seed, shape((G) => AY.knot(G, r, out, seed))];
export const knotSky = (r = 240) => ['oknots|' + r, shape((G) => { G.fan(r * 0.02, 0, 0, Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU; return [r * 0.05, Math.cos(a) * r * 1.0, Math.sin(a) * r * 1.2]; }), 0x4a74c8); })];

// ---------------------------------------------------------------- the edge of the way up
// the drop from it to the middle of the tree: old wood in columns, darker the lower. i: 12 degrees of it from s0
// (NOTES 489) it was one sheet with folds in it. Now each column is a stem of its own, with flat sides, in one wood; moss has come down some of them from the lip, on Bloom's side
export const rimWall = (s0, ds = 12) => ['orimw|' + s0 + '|' + ds, shape((G) => { G.surf((u, v) => { const s = s0 + u * ds; return at(2672, s, -70 + v * (lift(s) + 74)); }, 0, 1, 4, 0, 1, 2, OC.deep);
  const n = Math.max(1, Math.round(ds / 2.7)); for (let i = 0; i < n; i++) { const k = s0 * 7 + i * 3.1, s = s0 + (i + 0.5) * ds / n + (wv(k) - 0.5) * 0.8, h = lift(s) + 6, w = whose(s); if (h < 60) continue; const R = 62 + 34 * wv(k * 3), q = 2664 - 22 * wv(k * 5), e = (wv(k * 7) - 0.5) * 1.1, base = w < -0.2 && wv(k * 11) < 0.25 - 0.6 * w ? (wv(k * 2) < 0.4 ? OC.deadL : OC.dead) : [OC.wood, OC.woodL, OC.woodD, OC.wood][Math.floor(wv(k * 13) * 3.99)], top = w > 0.2 && wv(k * 17) < 0.25 + 0.45 * w ? OC.moss : base;
    G.tube([at(q - 16, s, -70), at(q, s + e * 0.4, h * 0.33), at(q - 8, s + e, h * 0.68), at(q + 10, s + e * 0.3, h - 6)], (t) => R * (1.0 - 0.14 * Math.sin(Math.PI * t) + 0.34 * (1 - t) ** 5), (t) => (t < 0.21 ? mixc(base, OC.deep, 0.55 - 2.6 * t) : mixc(base, top, Math.min(1, Math.max(0, (t - 0.42) / 0.36)))), { S: 6, M: 5, caps: false, hew: { tw: 1.2 * (wv(k * 19) - 0.5), un: 0.17, k } });
    if (i % 2 === 0 && h > 300) G.tube([at(q - R * 0.9, s + 0.9, h - 20), at(q - R * 1.12, s + 1.2 + e, h * 0.62), at(q - R * 0.96, s + 0.8, h * (0.12 + 0.3 * wv(k)))], (t) => 24 * (1 - 0.8 * t), base === OC.woodL ? OC.wood : OC.woodL, { S: 4, M: 6, caps: false, hew: { tw: 1.4, un: 0.14, k: k + 1 } }); } })];
// a root as thick as a gnome is tall lies all along the lip of it, two thinner ones wound about it
export const rimRoot = (s0, ds = 24) => ['orimr|' + s0 + '|' + ds, shape((G) => { const w = whose(s0 + ds / 2), n = 9, P = Array.from({ length: n + 1 }, (_, i) => { const s = s0 + ds * i / n; return at(2692 + 16 * wob(s * 0.4), s, lift(s) - 58 + 10 * wob(s * 0.7, 3)); }), body = w < -0.3 ? OC.dead : OC.wood;
  G.tube(P, (t) => 98 + 12 * Math.sin(t * 13 + s0), body, { S: 7, M: 14, caps: 'flat', hew: { tw: 0.8, un: 0.12, k: s0 } });
  for (let k = 0; k < 2; k++) G.tube(Array.from({ length: 13 }, (_, i) => { const t = i / 12, s = s0 + ds * t, a = 0.8 + k * 2.6 + (k ? -1 : 1) * t * 4.2, q = i === 0 || i === 12 ? 74 : 98; return at(2692 + Math.cos(a) * q, s, lift(s) - 58 + Math.sin(a) * q); }), (t) => (36 - 6 * k) * (0.5 + 0.6 * Math.sin(Math.PI * t)), w > 0.15 && k === 0 ? OC.moss : w < -0.3 ? OC.deadL : k ? OC.woodD : OC.woodL, { S: 5, M: 15, caps: false, hew: { tw: 1.6, un: 0.14, k: s0 + k } });
  for (let i = 0; i < 4; i++) { const k = s0 + i * 3.7, s = s0 + ds * (i + 0.3 + 0.4 * wv(k)) / 4, z = lift(s), L = Math.min(z * 0.8, 260 + 520 * wv(k * 3)); if (z < 160) continue; const a = at(2650, s, z - 50), b = at(2556, s + 0.4, z - 110), c = at(2512, s + 0.8 * wv(k), z - 80 - L * 0.5), d = at(2532, s + 1.6 * wv(k * 2), z - 60 - L); G.tube([a, b, c, d], (t) => 36 * (1 - 0.88 * t), w < -0.3 ? OC.dead : i % 2 ? OC.wood : OC.woodD, { S: 5, M: 9, caps: false, hew: { tw: 1.5, un: 0.15, k } }); } })];

// ---------------------------------------------------------------- comb
// a hexagon standing up, facing +x: its corners
const hexa = (r, k0 = 0.5) => Array.from({ length: 6 }, (_, i) => { const a = (i + k0) / 6 * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; });
// one cell: walls d deep, and what is in it. fill: how far up it the honey or the wax stands, 0..1 (1: capped)
function cell(G, x, y, z, r, d, wall, floor, fill, twist = 0) { const H = hexa(r, 0.5 + twist), b = G.n; for (const [a, c] of H) { G.v(x, y + a, z + c, wall); G.v(x, y + a * 0.76, z + c * 0.76, mixc(wall, 0xffffff, 0.12)); G.v(x - d * (1 - fill), y + a * 0.74, z + c * 0.74, mixc(wall, floor, 0.6)); } for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, A = b + i * 3, B = b + j * 3; G.idx.push(A, B, A + 1, B, B + 1, A + 1, A + 1, B + 1, A + 2, B + 1, B + 2, A + 2); } G.fan(x - d * (1 - fill) + (fill > 0.9 ? r * 0.12 : 0), y, z, H.map(([a, c]) => [x - d * (1 - fill), y + a * 0.74, z + c * 0.74]), floor); }
// a slab of wild comb w across and h tall, on a wall: facing +x. live: honey in it
const slab = (w, h, r, seed) => { const L = [], dx = r * 1.732, dz = r * 1.5; for (let j = -Math.ceil(h / 2 / dz); j <= h / 2 / dz; j++) for (let i = -Math.ceil(w / 2 / dx); i <= w / 2 / dx; i++) { const y = (i + (((j % 2) + 2) % 2) * 0.5) * dx, z = j * dz, q = Math.hypot(y / (w / 2), (z - h * 0.06) / (h / 2)) + 0.2 * wob(y * 0.009 + seed, z * 0.008) + (z > h * 0.2 ? -0.16 : 0); if (q < 0.94) L.push([y, z, clamp(1 - q, 0, 1), wv(i * 7.7 + j * 3.1 + seed)]); } return L; };
export const comb = (w = 900, h = 700, r = 62, seed = 1, live = 1) => ['ocomb|' + [w, h, r, seed, live].join('|'), shape((G) => { const D = 60; for (const [y, z, k, t] of slab(w, h, r, seed)) { const x = 18 + 74 * Math.sqrt(k), cap = z > h * 0.12 && t > 0.3, wl = live ? (t > 0.5 ? OC.wax : OC.waxL) : t > 0.5 ? OC.old : OC.oldL; cell(G, x, y, z, r * 0.985, D, wl, live ? (cap ? OC.waxL : t > 0.62 ? OC.dark : OC.honeyD) : t > 0.4 ? OC.oldD : 0x3a2c20, cap ? 0.96 : t > 0.62 ? 0.1 : 0.62); }
  // the edge of it, rolled, and wax run down from the bottom
  for (const [y, z, k, t] of slab(w, h, r, seed)) { if (k > 0.24) continue; G.blob(4, y, z, 26 + 20 * k, r * 0.9, r * 0.9, live ? OC.waxD : OC.oldD, { nu: 7, nv: 5, leaf: false }); if (z < -h * 0.22 && t > 0.55) { const L = 60 + 150 * t; G.tube([[20, y, z - r * 0.5], [24, y, z - r * 0.5 - L * 0.6], [22, y, z - r * 0.5 - L]], (q) => 13 * (1 - 0.55 * q) + (q > 0.8 ? 6 : 0), live ? OC.honeyL : OC.old, { S: 6, M: 6 }); } } })];
export const combGlow = (w = 900, h = 700, r = 62, seed = 1) => ['ocombg|' + [w, h, r, seed].join('|'), shape((G) => { for (const [y, z, k, t] of slab(w, h, r, seed)) { const x = 18 + 74 * Math.sqrt(k), cap = z > h * 0.12 && t > 0.3; if (cap || t > 0.62) continue; G.fan(x - 14, y, z, hexa(r * 0.75).map(([a, c]) => [x - 20, y + a, z + c]), t > 0.3 ? 0x9a4608 : 0xb4540c); } })];

// ---------------------------------------------------------------- the hives: a great banded drop of wax hung from a root, with two of its young beside it. Facing +x, the door of it at its own zero
export const nest = (big = 0, live = 1) => ['onest|' + big + '|' + live, shape((G) => AY.hive(G, big, live))];
export const nestGlow = (big = 0) => ['onestg|' + big, shape((G) => { const k = big ? 1.22 : 1, r = 440 * k, h = 660 * k; { const w = r * 0.35, x = r * 1.09 + 26; for (let j = 0; j < 3; j++) { const q = [1, 0.7, 0.4][j]; G.fan(x + j * 3, 0, 0, Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU; return [x + j * 3, Math.cos(a) * w * q, Math.sin(a) * w * q]; }), [0x8c3e06, 0xb4540c, 0xe08c34][j]); } } for (const [e, u, v, s] of [[1, 0.98, 0.62, 0.52], [-1, 1.04, 0.3, 0.6]]) { const rr = r * s, x = -r * 0.32 + rr * 1.09 + 15, w = rr * 0.29; G.fan(x, e * r * u, h * v, Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return [x, e * r * u + Math.cos(a) * w, h * v + Math.sin(a) * w]; }), 0xa85010); }
  for (const j of [4, 6, 8]) { const [a, b] = AY.dropAt(j / 11); G.lathe([[a * r * 0.95, b * h - h * 0.012], [a * r + r * 0.06, b * h - h * 0.03]], 0xb4620e, 20, [0, 0, 0], [1, 1], true); }   /* light from under a skirt */ })];
// what it hangs from: a root out of the wall, its fingers round the neck of it; comb on the wall behind
export const nestRoot = (big = 0) => ['onestr|' + big, shape((G) => AY.hanger(G, big))];

// ---------------------------------------------------------------- the keepers
const hexWin = (G, x, y, z, r, o = {}) => { const m = G.n, H = hexa(r, 0); for (let i = 0; i < 6; i++) { const a = H[i], b = H[(i + 1) % 6]; G.tube([[0, a[0], a[1]], [0, b[0], b[1]]], r * 0.13, o.frame || OC.woodD, { S: 5, M: 1, caps: 'flat' }); } if (!o.bare) for (let i = 0; i < 3; i++) { const a = H[i], b = H[i + 3]; G.tube([[-r * 0.04, a[0], a[1]], [-r * 0.04, b[0], b[1]]], r * 0.06, OC.woodD, { S: 4, M: 1, caps: false }); } G.fan(-r * 0.1, 0, 0, H.map(([a, c]) => [-r * 0.1, a, c]), o.pane || 0x6a4018); G.place(m, { x, y, z, yaw: o.yaw || 0, pitch: o.pitch || 0 }); };
const pane = (G, x, y, z, r, o = {}) => { const m = G.n; G.fan(0, 0, 0, hexa(r * 0.92, 0).map(([a, c]) => [0, a, c]), o.c || 0xb45e18); G.place(m, { x, y, z, yaw: o.yaw || 0, pitch: o.pitch || 0 }); };
const DOORS = [OC.teal, OC.red, OC.green, 0xc08a2c];
// a keeper's house is a straw skep with a door in it. Its front is +x
export const skepHouse = (r = 250, seed = 0, dead = 0) => ['oskeph|' + r + '|' + seed + '|' + dead, shape((G) => { const from = G.n;
  AY.skepHouse(G, r, seed);
  // what Wither has been at: the colour gone out of it, the crown fallen in
  if (dead) { for (let i = from; i < G.n; i++) { const c = G.col, a = c[i * 3], b = c[i * 3 + 1], d = c[i * 3 + 2], l = (a + b + d) / 3; c[i * 3] = lerp(a, l * 0.92, 0.82); c[i * 3 + 1] = lerp(b, l * 0.88, 0.82); c[i * 3 + 2] = lerp(d, l * 0.86, 0.82); } G.map(from, ([x, y, z]) => [x, y, z > r * 0.86 && x < r ? z - (z - r * 0.86) * 1.5 * clamp(1.1 - Math.hypot(x - r * 0.2, y) / (r * 0.7), 0, 1) : z]); }
})];
export const skepGlow = (r = 250) => ['oskepg|' + r, shape((G) => { for (const [a, h] of AY.WINS) { const q = AY.skepR(h) * r, m = G.n; AY.pane(G, r * 0.17); G.place(m, { x: Math.cos(a * D2R) * (q + r * 0.05), y: Math.sin(a * D2R) * (q + r * 0.05), z: 16 + h * r, yaw: a, pitch: -4 }); } })];
// a skep for bees, on a stool
export const skep = (r = 70, seed = 0) => ['oskep|' + r + '|' + seed, shape((G) => AY.skep(G, r, seed))];
// jars of honey: clay for the great ones, glass for the rest; a cloth tied over the mouth
export const jar = (r = 60, seed = 0, tall = 1.5) => ['ojar|' + [r, seed, tall].join('|'), shape((G) => AY.jar(G, r, seed, r * tall))];
export const crock = (r = 110, seed = 0) => ['ocrock|' + r + '|' + seed, shape((G) => AY.crock(G, r, seed))];
// a lamp is a jar of honey with a light behind it, on a crook
export const jarLamp = (h = 320) => ['ojlamp|' + h, shape((G) => AY.jarPost(G, h))];
export const jarGlow = (s = 1) => ['ojglow|' + s, shape((G) => AY.jarLit(G, s))];
// a line strung across the hollow, from wall to wall: along x, its middle at the origin
export const strung = (L = 9000, sag = 400) => ['ostrung|' + L + '|' + sag, shape((G) => { G.tube(Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [u * L / 2, 0, sag * u * u]; }), 9, OC.ropeD, { S: 5, M: 22, caps: false }); })];
export const jarHung = (s = 1, L = 900) => ['ojhung|' + s + '|' + L, shape((G) => AY.jarHung(G, s, L))];
// candles, of their own wax, stood about on a lump of it
export const candles = (n = 5, s = 1, seed = 0) => ['ocand|' + [n, s, seed].join('|'), shape((G) => AY.candles(G, n, s, seed, (i) => cand(i, s, seed)))];
const cand = (i, s, seed) => { const a = i * 2.4 + seed, q = i ? 36 : 0; return [Math.cos(a) * q * s, Math.sin(a) * q * s, (54 + 96 * wv(i * 3.7 + seed)) * s * (i ? 0.8 : 1.3), (11 + 6 * wv(i * 2.1 + seed)) * s]; };
export const candleGlow = (n = 5, s = 1, seed = 0) => ['ocandg|' + [n, s, seed].join('|'), shape((G) => { for (let i = 0; i < n; i++) { const [x, y, h] = cand(i, s, seed); G.lathe([[0, 0], [6, 7], [7, 13], [4, 24], [0, 38]].map(([a, z]) => [a * s, z * s + h - 3 * s]), (k) => (k < 2 ? 0xb8560e : 0xe89a3c), 7, [x, y, 0]); } })];
// a honey dipper as tall as a mast: what stands at every corner of the way
export const dipper = (h = 420, drip = 1) => ['odip|' + h + '|' + drip, shape((G) => AY.dipper(G, h, drip))];
export const barrel = (r = 90, seed = 0) => ['obarr|' + r + '|' + seed, shape((G) => AY.barrel(G, r, seed))];
export const smoker = (r = 60) => ['osmok|' + r, shape((G) => AY.smoker(G, r))];
export const press = () => ['opress', shape((G) => AY.press(G))];
export const frames = (seed = 0) => ['ofram|' + seed, shape((G) => AY.frames(G, seed))];
// a banner with a bee on it
export const beeBanner = (k = 0) => ['obann|' + k, shape((G) => AY.banner(G, k))];

// ---------------------------------------------------------------- the keepers' row: the end of the way up is a cliff over the door, and it is all windows. Front +x, 2640 across, H tall
const ROW = { w: 2640, h: 2180, r: 172 }, rowCells = () => { const L = [], dx = ROW.r * 1.732 * 1.03, dz = ROW.r * 1.5 * 1.03; for (let j = 0; j < 8; j++) for (let i = -5; i <= 5; i++) { const y = (i + (j % 2) * 0.5) * dx, z = 190 + j * dz; if (Math.abs(y) > ROW.w / 2 - 150 || z > ROW.h - 190) continue; const t = wv(i * 7.3 + j * 3.9 + 5); L.push({ y, z, i, j, t, k: j === 0 && (i === -3 || i === 0 || i === 3) ? 'door' : t < 0.4 ? 'win' : t < 0.52 ? 'shut' : t < 0.62 ? 'bal' : t < 0.72 ? 'jars' : t < 0.88 ? 'comb' : 'wax' }); } return L; };
export const keepRow = () => ['okrow', shape((G) => {
  G.surf((u, v) => { const y = lerp(-ROW.w / 2 - 60, ROW.w / 2 + 60, u), z = -60 + v * (ROW.h + 60); return [18 * wob(y * 0.004, z * 0.003) - 20 - 60 * clamp(Math.abs(u - 0.5) * 2 - 0.86, 0, 1) * 4, y, z]; }, 0, 1, 20, 0, 1, 14, (u, v) => { const n = wob(u * 14, v * 9); return v < 0.05 ? OC.deep : n > 0.4 ? OC.woodL : n < -0.4 ? OC.woodD : OC.wood; });
  for (const { y, z, k, t, i, j } of rowCells()) {
    const r = ROW.r, wall = k === 'wax' || k === 'comb' ? (t > 0.8 ? OC.wax : OC.waxL) : [OC.wood, OC.woodL, 0x9c6c40][(i + j + 30) % 3]; cell(G, 34, y, z, r * 0.98, 66, wall, k === 'wax' ? OC.waxL : k === 'win' || k === 'bal' ? 0x5a3414 : k === 'shut' ? 0x2c1c12 : k === 'comb' ? OC.waxD : 0x4a2e18, k === 'wax' ? 0.94 : 0.1);
    if (k === 'win' || k === 'bal' || k === 'shut') { hexWin(G, 8, y, z, r * 0.66, { frame: OC.woodL }); if (k !== 'bal') for (const e of [-1, 1]) { const m = G.n, c = DOORS[(i * 2 + j + 40) % 4]; G.box(0, 0, 0, 5, r * 0.2, r * 0.5, c); for (const q of [-0.28, 0.28]) G.box(6, 0, q * r, 3, r * 0.2, 6, mixc(c, OC.dark, 0.4)); G.place(m, { x: 40, y: y + e * r * (k === 'shut' ? 0.22 : 0.86), z, yaw: k === 'shut' ? 0 : -e * 14 }); } }
    if (k === 'bal') { const m = G.n; G.lathe([[r * 0.3, -40], [r * 0.86, -8], [r * 0.9, 0], [0, 2]], (q) => (q ? OC.woodL : OC.wood), 14, [0, 0, 0], [0.8, 1]); for (let q = -3; q <= 3; q++) { const a = q * 0.42; G.tube([[Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.84, 0], [Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.84, 66]], 6, OC.wood, { S: 5, M: 1, caps: false }); } G.tube(Array.from({ length: 9 }, (_, q) => { const a = (q / 8 - 0.5) * 2.6; return [Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.86, 68]; }), 8, OC.woodL, { S: 6, M: 10 }); for (let q = 0; q < 6; q++) G.blob(r * 0.72, (q - 2.5) * r * 0.2, 44 + 8 * (q % 2), 17, 17, 16, q % 3 ? (q % 2 ? OC.pink : OC.honeyL) : OC.leaf, { nu: 7, nv: 5, leaf: false }); G.place(m, { x: 30, y, z: z - r * 0.72 }); }
    if (k === 'jars') { G.box(20, y, z - r * 0.42, 40, r * 0.62, 7, OC.woodL); for (let q = 0; q < 3; q++) { const m = G.n, w = 30 + 6 * wv(q + i); G.lathe([[w * 0.8, 0], [w, 8], [w, w * 1.3], [w * 0.7, w * 1.7]], q % 2 ? OC.honey : OC.honeyL, 10); G.lathe([[w * 0.85, w * 1.6], [w * 0.8, w * 1.85], [0, w * 1.95]], [0xb8432e, 0x3f7f86, 0xe2d2a2][(q + j) % 3], 10); G.place(m, { x: 22, y: y + (q - 1) * r * 0.36, z: z - r * 0.38 }); } }
    if (k === 'comb') for (const [a, b] of [[0, 0], ...hexa(1, 0)]) cell(G, 26, y + a * r * 0.46, z + b * r * 0.46, r * 0.262, 34, OC.wax, (a + b) % 1 > 0.2 ? OC.honeyD : OC.honey, 0.5);
    if (k === 'door') { const w = r * 0.5, dh = r * 0.62, z0 = z - r * 0.98, P = Array.from({ length: 11 }, (_, q) => { const a = Math.PI * (1 - q / 10); return [Math.cos(a) * w, dh + Math.sin(a) * w]; }), R = [[-w, 0], ...P, [w, 0]], c = DOORS[(i + 30) % 4], x = 46; G.fan(x, y, z0 + dh * 0.7, R.map(([a, b]) => [x - 2, y + a, z0 + b]), c); for (let q = -2; q <= 2; q++) G.box(x + 2, y + q * w * 0.4, z0 + dh * 0.7, 2, 2, dh * 0.66, mixc(c, OC.dark, 0.5)); G.tube(R.map(([a, b]) => [x + 2, y + a * 1.1, z0 + b + (b > dh ? 8 : 0)]), 12, OC.woodD, { S: 6, M: 18, caps: false }); G.blob(x + 10, y + w * 0.62, z0 + dh * 0.8, 9, 9, 9, OC.honeyL, { nu: 7, nv: 5 }); G.box(x + 40, y, 8, 50, w * 1.4, 14, OC.woodL); }
  }
  // the bee over it all, in gold
  { const y = 0, z = ROW.h * 0.8, x = 78, s = 1.5; G.lathe([[250 * s, -14], [262 * s, 0], [250 * s, 14], [0, 18]], (k) => (k === 2 ? OC.woodD : OC.woodL), 6); const m0 = G.n - 0; void m0; }
  // ladders, and a line with a bucket on it
  for (const [y, z0, z1] of [[-720, 0, 760], [760, 520, 1330], [-260, 900, 1660]]) { const n = Math.round((z1 - z0) / 62); for (const e of [-1, 1]) G.tube([[130, y + e * 44, z0 - 10], [62, y + e * 40, z1]], 9, OC.wood, { S: 6, M: 1 }); for (let i = 1; i < n; i++) { const t = i / n; G.tube([[lerp(130, 62, t), y - 42, lerp(z0, z1, t)], [lerp(130, 62, t), y + 42, lerp(z0, z1, t)]], 6.5, OC.woodL, { S: 5, M: 1, caps: false }); } }
  G.box(120, 430, 1690, 100, 14, 14, OC.wood); G.lathe([[34, -9], [40, 0], [34, 9]], OC.woodL, 12, [0, 0, 0], [1, 1]); G.tube([[205, 430, 1680], [205, 430, 260]], 5, OC.rope, { S: 4, M: 1, caps: false }); { const m = G.n; G.lathe([[44, 0], [56, 80], [60, 84], [50, 84], [40, 60], [0, 58]], (k) => (k > 2 ? OC.honey : OC.woodL), 12); G.place(m, { x: 205, y: 430, z: 180 }); }
})];
export const rowGlow = () => ['okrowg', shape((G) => { for (const { y, z, k, t } of rowCells()) if ((k === 'win' && t < 0.33) || k === 'bal') pane(G, 6, y, z, ROW.r * 0.64, { c: t < 0.16 ? 0xc06c26 : 0xa85212 }); })];

// ---------------------------------------------------------------- what grows across the way: a length of it 480 wide, roots stood up out of the ground
export const briar = (kind = 0, seed = 1, w = 480, h = 900) => ['obriar|' + [kind, seed, w, h].join('|'), shape((G) => AY.briar(G, kind, seed, w, h))];
// a flower of five petals, out along e x
function blossom(G, x, y, z, r, e = 1, k = 0, tilt = 0) { const m0 = G.n; AY.blossom(G, r, k); G.place(m0, { x, y, z, pitch: e > 0 ? 90 - tilt : -90 + tilt }); }
export const flower = (r = 60, k = 0) => ['oflow|' + r + '|' + k, shape((G) => blossom(G, 0, 0, 0, r, 1, k, 90))];

// ---------------------------------------------------------------- springs: a fat round toadstool that throws you back up. Shut until its hive is free
export const spring = (r = 170) => ['ospr|' + r, shape((G) => AY.spring(G, r))];
export const springGlow = (r = 170) => ['osprg|' + r, shape((G) => { for (let j = 0; j < 3; j++) { const m = G.n, w = r * 0.34, q = r * (0.05 + j * 0.0); void q; G.surf((u, v) => [lerp(-w, w, u), (Math.abs(u - 0.5) * -2 + 1) * w * 0.7 - v * w * 0.34 + (j - 1) * w * 0.62, 0], 0, 1, 2, 0, 1, 1, 0xfff0b0); G.place(m, { z: r * 0.665 - 0.0002 * r * j, yaw: 0 }); } })];
// honey, coming down: from h to the ground, and where it lies
export const honeyFall = (h = 480, w = 60, seed = 0) => ['ofall|' + [h, w, seed].join('|'), shape((G) => { const n = 6; for (let i = 0; i < n; i++) { const e = (i - (n - 1) / 2) / (n / 2), y = e * w * 1.5 + w * 0.2 * (wv(i * 5 + seed) - 0.5), full = i % 3 !== 2, q = w * (full ? 0.24 + 0.2 * wv(i * 3 + seed) : 0.17), H = h * (full ? 1 : 0.34 + 0.4 * wv(i * 7 + seed)), x = 10 + 22 * (1 - e * e), c = [0xd8860e, 0xb8660a, 0xe8a024][i % 3], drop = q / H * 2.2;
  G.tube([[-6, y, h + 26], [x, y * 0.98, h * 0.94], [x + 8, y * 0.92 + 5 * Math.sin(i * 2), h - H * 0.5], [x + 4, y * 0.88, h - H + (full ? 2 : 0)]], (t) => (t > 1 - drop && !full ? q * 1.5 * Math.sqrt(Math.max(0, 1 - ((t - 1 + drop * 0.5) / (drop * 0.5)) ** 2)) + 1 : q * (1.15 - 0.55 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5) + 0.07 * Math.sin(t * 17 + i * 2)) + (full && t > 0.94 ? (t - 0.94) * q * 14 : 0)), (t, a) => (Math.sin(a + 0.6 + t * 2) > 0.86 ? 0xffd888 : Math.sin(a + 0.6) < -0.5 ? mixc(c, 0x5a2c04, 0.4) : c), { S: 10, M: 20, caps: false }); } })];
export const honeyPool = (r = 300, seed = 0) => ['opool|' + r + '|' + seed, shape((G) => { const N = 40, R = (a) => r * (1 + 0.12 * Math.sin(a * 3 + seed) + 0.08 * Math.sin(a * 5 - seed * 2) + 0.04 * Math.sin(a * 9)); G.surf((u, v) => { const a = u * TAU, q = R(a) * [0.0, 0.4, 0.74, 0.9, 0.97, 1.0, 1.01][Math.round(v)], z = [11, 11.5, 12, 15, 13, 6, -14][Math.round(v)]; return [Math.cos(a) * q, Math.sin(a) * q, z]; }, 0, 1, N, 0, 6, 6, (u, v) => { const j = Math.round(v), n = Math.sin(u * 40 + j * 2 + seed); return j === 4 ? 0xf4b848 : j > 4 ? 0x9a5408 : j === 3 ? 0xe09018 : n > 0.72 ? 0xf0b040 : 0xd08410; }, true); for (let i = 0; i < 5; i++) { const a = wv(i + seed) * TAU, q = R(a) * (1.12 + 0.2 * wv(i * 3)); G.blob(Math.cos(a) * q, Math.sin(a) * q, 0, r * 0.07, r * 0.06, 9, OC.honeyL, { nu: 9, nv: 4, leaf: false }); } })];

// ---------------------------------------------------------------- the graft: what holds each hive. At its own middle; it opens to +x
export const budPetal = (r = 180) => ['obud|' + r, shape((G) => AY.budPetal(G, r))];
export const budBase = (r = 180) => ['obudb|' + r, shape((G) => AY.budFoot(G, r))];
export const budCore = (r = 180, kind = 0) => ['obudc|' + r + '|' + kind, shape((G) => { const c = kind ? [0x86a81e, 0xb8d840, 0x5a7a12] : [0xd0487c, 0xe8a04c, 0x9c2454]; G.blob(r * 0.52, 0, 0, r * 0.52, r * 0.5, r * 0.5, (x, y, z) => { const q = Math.sin(y * 9 + z * 4) * Math.sin(z * 8 - y * 3); return q > 0.35 ? c[1] : q < -0.5 ? c[2] : c[0]; }, { nu: 18, nv: 11, leaf: false }); })];
export const claw = (r = 180) => ['oclaw|' + r, shape((G) => AY.clawFinger(G, r))];
export const clawBase = (r = 180) => ['oclawb|' + r, shape((G) => AY.clawFoot(G, r))];
// the antler's last fingers, round the hive (the hive's own middle, front +x; R how wide the hive is)
export const grip = (kind = 0, big = 0) => ['ogrip|' + kind + '|' + big, shape((G) => AY.grip(G, kind, big))];

// ---------------------------------------------------------------- his antlers. k: which hive each half of them has got to. Built where they stand
export const DOOR = [560, 560, 560, 640], CROWN = [37, -228, 954];       // how high over its floor the door of each hive is; where the antlers leave his head (Bloom's: his right, +x)
const NR = [440, 440, 440, 537];
export const nestAt = (k) => { const s = NESTS[k], r = WR - 40 - NR[k] - 90, z = lift(s) + DOOR[k]; return { s, r, z, R: NR[k], p: at(r, s, z), yaw: s + 90 }; };
const LC = [], limbCurve = (k) => { if (LC[k]) return LC[k]; const N = nestAt(k), e = k < 2 ? 1 : -1, s = N.s, top = [2150, 2620, 3120, 3700][k], q = k % 2 ? 1.25 : 0.8, m = lerp(s, k < 2 ? 100 : 260, 0.35), P = [[e * CROWN[0], CROWN[1], CROWN[2]], [e * 120 * q, CROWN[1] + (k % 2 ? 60 : -30), 1190], [e * 270 * q, -150 + (k % 2 ? 120 : -60), 1460], at(760, m, 1460 + (top - 1460) * 0.55), at(1700, lerp(m, s, 0.7), top - 60), at(3000, s, top), at(3950, s, lerp(top, N.z + 620, 0.62)), at(N.r - N.R - 170, s, N.z + 540 * (N.R / 440))]; return (LC[k] = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), false, 'centripetal')); };
export const CUT = [0, 0.13, 0.5, 1];                                 // where each breaks: the stump on his head, the middle, the far end
export const limbAt = (k, t) => { const p = limbCurve(k).getPointAt(clamp(t, 0, 1)); return [p.x, p.y, p.z]; };
const limbR = (t) => (t < 0.22 ? lerp(38, 132, sst(0, 0.22, t)) : 134) - 74 * t ** 1.4;
export const limb = (k, part) => ['olimb|' + k + '|' + part, shape((G) => {
  const kind = k < 2 ? 0 : 1, t0 = CUT[part], t1 = CUT[part + 1], n = 9, C = limbCurve(k), P = Array.from({ length: n + 1 }, (_, i) => limbAt(k, lerp(t0, t1, i / n))), o = limbAt(k, (t0 + t1) / 2), col = kind ? [OC.bone, OC.boneL, OC.boneD, OC.dead] : [0x7a5c36, 0x967444, 0x55401f, OC.moss], from = G.n, ribU = (u, a) => (kind ? 1 + 0.075 * Math.sin(a * 3 + u * 15 + k) + 0.05 * Math.sin(a * 7 - u * 26) : 1 + 0.08 * Math.sin(a * 5 + u * 22 + k) + 0.045 * Math.sin(a * 8 - u * 40)), sk = (t, a) => { const u = lerp(t0, t1, t), q = ribU(u, a); return q > 1.075 ? col[1] : q < 0.93 ? col[2] : Math.sin(a + 1.2) > 0.6 && wob(u * 30, a) > 0.1 ? col[3] : col[0]; }, knob = (u) => 1 + 0.22 * (Math.exp(-(((u - CUT[1]) / 0.011) ** 2)) + Math.exp(-(((u - CUT[2]) / 0.011) ** 2)));
  G.tube(P, (t) => limbR(lerp(t0, t1, t)) * knob(lerp(t0, t1, t)), sk, { S: 14, M: part ? 28 : 11, caps: 'flat', rib: (t, a) => ribU(lerp(t0, t1, t), a) });
  // what binds it: briar on Bloom's side, black root on Wither's, wound round and grown in
  { const [ax, ay] = at(1, nestAt(k).s, 0), ref = new THREE.Vector3(-ay, ax, 0).normalize(); for (let j = 0; j < 2; j++) { const Q = [], m = part ? 15 : 7, tn = (part ? 1.7 : 0.7) * (j ? -1 : 1); for (let i = 0; i <= m; i++) { const w = i / m, t = lerp(t0 + 0.004, t1 - 0.004, w), p = limbAt(k, t), d = C.getTangentAt(t), u = ref.clone().addScaledVector(d, -ref.dot(d)).normalize(), v = d.clone().cross(u), f = (j * 0.5 + tn * w + k * 0.13 + part * 0.31) * TAU, r = limbR(t) * knob(t) * 1.03, q = u.multiplyScalar(Math.cos(f) * r).add(v.multiplyScalar(Math.sin(f) * r)); Q.push([p[0] + q.x, p[1] + q.y, p[2] + q.z]); if (!kind && i % 2 && part) G.blob(p[0] + q.x * 1.16, p[1] + q.y * 1.16, p[2] + q.z * 1.16, 40, 34, 13, i % 4 === 1 ? OC.leaf : OC.leafL, { nu: 6, nv: 4, leaf: false }); }
    G.tube(Q, (t) => (part ? 21 : 13) * (1 - 0.35 * t) * (1 + 0.16 * Math.sin(t * 60)), (t, a) => (kind ? (Math.sin(a * 2 + t * 40) > 0.5 ? 0x5a5048 : 0x3a322c) : Math.sin(a * 2 + t * 40) > 0.5 ? 0x7c9a44 : 0x546c2c), { S: 6, M: m * 3, caps: false }); } }
  // the broken ends
  for (const [t, e] of [[t0, -1], [t1, 1]]) { if ((t === 0 && part === 0) || t === 1) continue; const p = limbAt(k, t), d = C.getTangentAt(t), r = limbR(t); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, u = new THREE.Vector3(0, 0, 1).cross(d).normalize(), v = d.clone().cross(u), q = u.multiplyScalar(Math.cos(a) * r * 0.62).add(v.multiplyScalar(Math.sin(a) * r * 0.62)), L = r * (0.7 + 0.9 * wv(i + k * 7 + part)); G.tube([[p[0] + q.x, p[1] + q.y, p[2] + q.z], [p[0] + q.x + d.x * e * L, p[1] + q.y + d.y * e * L, p[2] + q.z + d.z * e * L]], (w) => r * 0.34 * (1 - 0.95 * w), kind ? OC.boneL : OC.pith, { S: 5, M: 2, caps: false }); } }
  // its tines: up, and curving in
  const T = [[0.2, 0.9, 1], [0.3, 1.15, -1], [0.41, 1.1, 1], [0.6, 1.0, -1], [0.72, 0.85, 1], [0.84, 0.62, -1]]; for (const [t, L, e] of T) { if (t < t0 || t >= t1) continue; const p = limbAt(k, t), d = C.getTangentAt(t), sd = new THREE.Vector3(-d.y, d.x, 0).normalize().multiplyScalar(e), len = 620 * L, r = limbR(t) * 0.66, Q = [[p[0], p[1], p[2]], [p[0] + d.x * len * 0.12 + sd.x * len * 0.26, p[1] + d.y * len * 0.12 + sd.y * len * 0.26, p[2] + len * 0.36], [p[0] + d.x * len * 0.42 + sd.x * len * 0.42, p[1] + d.y * len * 0.42 + sd.y * len * 0.42, p[2] + len * 0.74], [p[0] + d.x * len * 0.86 + sd.x * len * 0.3, p[1] + d.y * len * 0.86 + sd.y * len * 0.3, p[2] + len * 0.98]]; G.tube(Q, (w) => r * (1 - 0.93 * w ** 1.2), sk, { S: 8, M: 12, caps: false });
    if (kind) { G.tube([Q[1], [Q[1][0] + sd.x * 120, Q[1][1] + sd.y * 120, Q[1][2] + 110], [Q[1][0] + sd.x * 150, Q[1][1] + sd.y * 150, Q[1][2] + 250]], (w) => r * 0.5 * (1 - 0.94 * w), OC.boneD, { S: 6, M: 5, caps: false }); } else for (let i = 0; i < 4; i++) { const j = Q[1 + Math.min(2, i)], w = 84 + 60 * wv(i * 3 + t * 40 + k), c = [OC.pink, OC.pinkL, OC.pinkD, OC.pink][i]; G.blob(j[0] + 60 * (wv(i + t * 9) - 0.5), j[1] + 60 * (wv(i * 2 + t * 7) - 0.5), j[2] + 30 * i, w, w, w * 0.8, (x, y, z) => (z > 0.5 ? mixc(c, 0xffffff, 0.14) : z < -0.4 ? mixc(c, 0x5a1c3c, 0.3) : c), { nu: 13, nv: 8, leaf: true, warp: (x, y, z) => { const b = 1 + 0.16 * wob(x * 0.05 + i, y * 0.05 + z * 0.04); return [x * b, y * b, z * b]; } }); } }
  G.map(from, ([a, b, c]) => [a - o[0], b - o[1], c - o[2]]);
})];
export const limbMid = (k, part) => limbAt(k, (CUT[part] + CUT[part + 1]) / 2);

// ---------------------------------------------------------------- the bees. As long as a gnome's arm; facing +x
export const bee = () => ['obee', shape((G) => AY.bee(G))];
export const beeWings = () => ['obeew', shape((G) => AY.wings(G))];

// ---------------------------------------------------------------- on the walls
// a root that has gone up the inside of the trunk: from its foot, on a wall that faces +x
export const wallRoot = (h = 3000, r = 130, seed = 1, kind = 0) => ['owroot|' + [h, r, seed, kind].join('|'), shape((G) => { const col = kind ? [OC.dead, OC.deadL, OC.deadD] : [OC.wood, OC.woodL, OC.woodD], n = 7, P = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [-40 - 60 * t + 50 * wob(i * 1.7 + seed), 260 * wob(i * 0.9 + seed * 3) * (0.3 + t), -80 + t * h]; }); P[0][0] = 150; P[0][1] *= 0.4; const sk = (t, a) => { const q = Math.sin(a * 4 + t * 18 + seed) + 0.5 * Math.sin(a * 9 - t * 40); return q > 0.9 ? col[1] : q < -0.9 ? col[2] : !kind && Math.sin(a * 2 + t * 7) > 0.86 ? OC.moss : col[0]; }; G.tube(P, (t) => r * (1.3 - 1.06 * t ** 0.8), col[0], { S: 7, M: 20, caps: false, hew: { tw: 1.6, un: 0.14, k: seed } });
  for (let w = 0; w < 2; w++) G.tube(P.map((p, i) => { const t = i / n, a = 0.4 + w * 2.4 + (w ? -1 : 1) * t * 3.4, q = r * (1.3 - 1.06 * t ** 0.8) * 0.96; return [p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q, p[2]]; }).slice(0, w ? 6 : 8), (t) => r * 0.42 * (1.1 - 0.8 * t), !kind && !w ? OC.moss : col[1 + w], { S: 5, M: 16, caps: false, hew: { tw: 1.2, un: 0.15, k: seed + w + 4 } }); void sk;
  for (let i = 0; i < 4; i++) { const t = 0.16 + i * 0.18, k = Math.floor(t * n), p = P[k], e = i % 2 ? 1 : -1, L = h * (0.16 + 0.1 * wv(i + seed)); G.tube([p, [p[0] + 20, p[1] + e * L * 0.34, p[2] + L * 0.42], [p[0] - 40, p[1] + e * L * 0.5, p[2] + L]], (w) => r * (0.62 - 0.14 * i) * (1 - 0.85 * w), col[i % 3], { S: 5, M: 10, caps: false, hew: { tw: 1.2, un: 0.15, k: seed + i * 3 } }); } })];
// a bracket fungus, wide enough to build on: its flat top at zero, growing out of a wall behind it to +x
export const bracket = (r = 360, kind = 0) => ['obrack|' + r + '|' + kind, shape((G) => AY.shelf(G, r, kind))];
// the door you came in by, from the inside: a wall that faces +x
export const wayIn = () => ['owayin', shape((G) => AY.wayIn(G))];
export const wayInGlow = () => ['owaying', shape((G) => { const w = 330, h = 620, N = 15, R = [[-w, -20], ...Array.from({ length: N }, (_, i) => { const a = Math.PI * (1 - i / (N - 1)); return [Math.cos(a) * w, h + Math.sin(a) * w * 1.24]; }), [w, -20]]; const b = G.v(4, 0, h * 0.62, 0xbcd4ff), k = G.n; for (const [y, z] of R) G.v(4, y, z, z < 40 ? 0x2c4a80 : 0x5078c0); for (let i = 0; i < R.length; i++) G.idx.push(b, k + i, k + ((i + 1) % R.length)); })];
// a great daisy, as tall as a lamp post
export const daisy = (h = 320, seed = 0) => ['odaisy|' + h + '|' + seed, shape((G) => AY.daisy(G, h, seed))];

// a keeper's hat: straw, wide, and a veil down from the brim of it, open at the front (+z there: it is worn). It sits on the crown of his head
export const HATY = 12;
export const strawHat = (k = 0) => ['ohat|' + k, shape((G) => AY.strawHat(G, k))];

// ---------------------------------------------------------------- the stag's eyes, and his heart (boss_stag.js): in centimetres, looking along y. kind 0 Bloom's, 1 Wither's, 2 his own
const EYE = 7.6, capOf = (G, r, a0, a1, c, S = 20, M = 4) => G.surf((u, v) => { const a = u * TAU, b = lerp(a0, a1, v); return [Math.cos(a) * Math.sin(b) * r, Math.cos(b) * r, Math.sin(a) * Math.sin(b) * r]; }, 0, 1, S, 0, 1, M, c, true);
export const stagEye = (k = 0) => ['steye|' + k, shape((G) => { G.blob(0, 0, 0, EYE, EYE, EYE, k === 1 ? 0x1a1412 : k === 2 ? 0x2a1a12 : 0x3a2418, { nu: 18, nv: 12, leaf: false }); if (k !== 1) { const m = G.n; capOf(G, EYE * 1.035, 0.001, 0.34, 0x120a08, 20, 3); G.map(m, ([x, y, z]) => [x * 1.7, y, z * 0.9]); } })];
export const stagIris = (k = 0) => ['stiri|' + k, shape((G) => { if (k === 1) capOf(G, EYE * 1.02, 0.001, 0.36, (u, v) => (v > 0.7 ? 0x5a7a10 : 0x9cc020), 16, 4); else capOf(G, EYE * 1.012, 0.3, 0.82, (u, v) => (v > 0.84 ? (k ? 0x4a2a14 : 0x8a4a14) : Math.floor(u * 22) % 3 === 0 ? (k ? 0x9a5a28 : 0xf0b040) : k ? 0x7a4420 : 0xd88a24), 22, 5); })];
export const stagShine = () => ['stshi', shape((G) => { G.blob(-3, EYE * 0.93, 3.6, 1.7, 0.7, 1.5, 0xfff4dc, { nu: 8, nv: 5, leaf: false }); G.blob(3.2, EYE * 0.94, -2.6, 0.9, 0.5, 0.8, 0xfff4dc, { nu: 7, nv: 4, leaf: false }); })];
export const stagLid = (k = 0) => ['stlid|' + k, shape((G) => { const c = [[0x6c8238, 0x58702e], [0xa89c88, 0x7c7264], [0x9a6a40, 0x7e5432]][k]; G.surf((u, v) => { const a = u * Math.PI, b = v * Math.PI, r = EYE * 1.13; return [Math.cos(a) * r * Math.sin(b), Math.sin(a) * Math.sin(b) * r, Math.cos(b) * r]; }, 0, 1, 16, -0.42, 0.5, 10, (u, v) => (v > 0.44 ? c[1] : c[0])); })];
export const stagHeart = () => ['sthrt', shape((G) => { G.blob(0, 0, 0, 10, 13, 13, (x, y, z) => { const q = Math.sin(y * 7 + z * 5) * Math.sin(z * 6 - x * 4); return q > 0.3 ? 0xc8e048 : q < -0.45 ? 0x5a7a12 : 0x8cb020; }, { nu: 16, nv: 10, leaf: false }); for (const [a, l] of [[0.4, 16], [2.2, 14], [3.9, 15], [5.3, 13]]) G.tube([[0, Math.cos(a) * 9, Math.sin(a) * 9], [2, Math.cos(a) * l, Math.sin(a) * l], [-3, Math.cos(a + 0.4) * (l + 9), Math.sin(a + 0.4) * (l + 9)]], (t) => 3 * (1 - 0.6 * t), 0x6a8a18, { S: 6, M: 5, caps: false }); })];

// a root humped up out of the floor on its way from one place to another: along x, 210 long
export const rootArc = (k = 0, kind = 0) => ['orarc|' + k + '|' + kind, shape((G) => { const c = kind ? [OC.dead, OC.deadL] : [0x6a5030, 0x86683c], h = [66, 48, 80][k]; for (const [y, r, q] of [[0, 25, 1], [26, 13, 0.7]]) G.tube([[-112, y * 0.4, -26], [-60, y, h * 0.6 * q], [0, y * 1.2, h * q], [60, y * 0.7, h * 0.6 * q], [112, 0, -26]], (t) => r * (0.74 + 0.32 * Math.sin(t * Math.PI)), c[y ? 1 : 0], { S: y ? 4 : 6, M: 9, caps: false, hew: { tw: 1.4, un: 0.15, k: k + y } }); if (!kind) blossom(G, 0, -20, h + 18, 24, 1, k, 70); else G.tube([[10, 0, h], [22, -14, h + 34], [16, -20, h + 62]], (t) => 9 * (1 - 0.92 * t), OC.boneL, { S: 5, M: 3, caps: false }); })];
// what is grown over his feet
export const bond = (k = 0, kind = 0) => ['obond|' + k + '|' + kind, shape((G) => { const c = kind ? [OC.dead, OC.deadL, OC.deadD] : [0x6a5030, 0x86683c, 0x4a3820]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + k, b = a + 2.2 + 0.5 * wv(i + k), r0 = 130 + 40 * wv(i * 3 + k), h = 70 + 90 * wv(i * 5 + k); G.tube([[Math.cos(a) * r0, Math.sin(a) * r0, -20], [Math.cos(a) * 62, Math.sin(a) * 62, h * 0.7], [Math.cos((a + b) / 2) * 46, Math.sin((a + b) / 2) * 46, h], [Math.cos(b) * 60, Math.sin(b) * 60, h * 0.55], [Math.cos(b) * r0, Math.sin(b) * r0, -20]], (t) => 19 * (0.7 + 0.4 * Math.sin(t * Math.PI)), c[(i + (k ? 1 : 0)) % 3], { S: 5, M: 12, caps: false, hew: { tw: 1.8, un: 0.16, k: i + k * 7 } });
    { const m = (i * 2 + 1) / 12 * TAU + k; G.tube([[Math.cos(m) * r0 * 0.9, Math.sin(m) * r0 * 0.9, -20], [Math.cos(m) * 74, Math.sin(m) * 74, 34], [Math.cos(m + 0.5) * 50, Math.sin(m + 0.5) * 50, 74 + 20 * wv(i + 5)]], (t) => 13 * (1 - 0.8 * t), c[(i + 2) % 3], { S: 4, M: 6, caps: false, hew: { tw: 1, un: 0.14, k: i + 30 } }); } }   // (NOTES 489: hewn; and a thinner one up between every two)
  if (!kind) for (let i = 0; i < 3; i++) blossom(G, 80 * Math.cos(i * 2 + k), 80 * Math.sin(i * 2 + k), 96, 26, 1, i, 60); })];
