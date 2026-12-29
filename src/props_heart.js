// (NOTES 518) What her heart is built of (level 24): walls of old red cedar in folds, the rings of its two doors and the leaves in them, the mounds her strings are tied to, her neck going
// up into the night; and what has come up in it since the mold got in: toadstools as tall as houses, bones of hers that it has grown over. x across, y the way you go, z up (heartshape.js).
import { shape } from './propkit.js';
import { mix } from './village_shapes.js';
import { face } from './props_kings.js';
import * as P from './props_pit.js';
import { RC, beam } from './props_ribs.js';
import { toad } from './props_vale.js';
import { round_, pinAt } from './props_plot.js';
import { spot, bone } from './props_dragon.js';
import { HR, NF, DOOR_R, DOOR_Z, NECK, EMBER, wallP, wallR, foldIn, TAU, DG, lerp, clamp, sst, wv } from './heartshape.js';

const { pick, tri } = P;
export const HC = { cedar: [0x7a302a, 0x662627, 0x8c3a31, 0x561e24, 0x9c4636], dark: 0x2c0e15, warm: 0xc8562c, lip: [0xa4523c, 0x93452f, 0xb4624a], floor: [0x5e4032, 0x54382b, 0x6a4a3a, 0x4b3126], bone: RC.bone, cap: [0xb8362a, 0xa4502c, 0x4a8fae] };
const sh = (c, k) => mix(c, k < 0 ? 0x160a10 : 0xffe6c8, Math.abs(k)), fl = (c, k, a = 0.2) => sh(c, (wv(k * 3.7 + 1.3) - 0.5) * a);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ================================================================ a fold of the wall, floor to crown, its middle along +y of the hall. t0: where it begins (over a door it starts higher up)
export const fold = (k = 0, t0 = 0) => ['hfold|' + (k % 4) + '|' + t0, shape((G) => {
  k %= 4; const n = 10, m = 22, half = Math.PI / NF, at = (i, j) => { const u = i / n, t = lerp(t0, 1, j / m), a = (u - 0.5) * 2 * half * 1.004, [r, z] = wallP(t), fine = 1 - t, q = foldIn(u, t) + fine * (26 * Math.sin(u * 19 + k * 2 + t * 5) + 16 * Math.sin(u * 41 + k + t * 11)) * Math.sin(u * Math.PI) + 40 * fine * Math.sin(t * 13 + k * 1.7 + u * 2) * Math.sin(u * Math.PI); const R = Math.max(0, r - q * (t > 0.97 ? 0.3 : 1)); return [Math.sin(a) * R, Math.cos(a) * R, z - q * 0.25 * t]; };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, t = lerp(t0, 1, (j + 0.5) / m), s = Math.abs(Math.sin(u * Math.PI)); let c = fl(pick(HC.cedar, i * 3 + k * 5), i * 7 + k * 3, 0.12); c = sh(c, -0.40 * (1 - s) ** 1.4 + 0.10 * s - 0.42 * sst(0.45, 1, t) + (wv(i * 5 + j * 11 + k * 3) - 0.5) * 0.07); c = mix(c, HC.warm, 0.40 * (1 - s) ** 3 * (1 - 0.6 * t)); face(G, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), c, [0, 0, 900]); }
  G.fib(0, ([x, y, z]) => [Math.atan2(x, y) * 2600, z + k * 600]);
})];
// the light behind them shows where two folds meet (heartworks.js draws it, and it goes with the beat): a thin line from the floor up
export const seam = () => ['hseam', shape((G) => { const m = 20, w = (t) => lerp(0.0085, 0.0040, t) * (0.7 + 0.6 * wv(Math.floor(t * 20) * 3 + 1)); for (let j = 0; j < m; j++) { const o = (q, e) => { const t = lerp(0.015, 0.86, q / m), [r, z] = wallP(t), a = e * w(q / m), R = r - 34; return [Math.sin(a) * R, Math.cos(a) * R, z]; }; face(G, o(j, -1), o(j, 1), o(j + 1, 1), o(j + 1, -1), 0xffffff, [0, 0, 900]); } })];

// ================================================================ a door: a thick ring of flesh like carved cedar, drawn together in creases round the hole. Its middle at 0 (put it DOOR_Z high at the wall), the hall is on -y
export const doorRing = () => ['hring', shape((G) => {
  const n = 54, m = 7, at = (i, j) => { const a = i / n * TAU, s = j / m, cr = Math.abs(Math.sin(a * 9 + 0.4)) ** 0.6, r = DOOR_R * lerp(0.93, 1.78, s ** 0.9) * (1 + 0.012 * Math.sin(a * 27)), x = Math.cos(a) * r, z = Math.sin(a) * r, Z = clamp(z + DOOR_Z, 0, 3000), wall = Math.sqrt(Math.max(1, wallR(Z) ** 2 - x * x)) - HR, puff = 300 * Math.sin(clamp(s * 1.5 + 0.12, 0, 1) * Math.PI) ** 0.8 * (0.62 + 0.38 * cr), y = lerp(130, wall + 40, sst(0, 0.75, s)) - puff; return [x, y, z]; };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, cr = Math.abs(Math.sin(a * 9 + 0.4)) ** 0.6, s = (j + 0.5) / m; if (Math.sin(a) * DOOR_R * lerp(0.93, 1.78, s) + DOOR_Z < -420) continue; const c = sh(fl(pick(s < 0.35 ? HC.lip : HC.cedar, i * 3 + (j >> 1)), i * 5 + j, 0.12), 0.12 * cr - 0.30 * (1 - cr) - 0.16 * sst(0.5, 1, s)); face(G, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), c, [0, -9e3, 0]); }
  G.fib(0, ([x, , z]) => [Math.atan2(z, x) * DOOR_R, Math.hypot(x, z)], TAU * DOOR_R);
  // the inner side of the ring, going back into the wall
  const m1 = G.n; for (let i = 0; i < n; i++) { const o = (q, y) => { const p = at(q, 0); return [p[0], p[1] + y, p[2]]; }; face(G, o(i, 0), o(i + 1, 0), o(i + 1, 420), o(i, 420), sh(fl(pick(HC.lip, i), i, 0.1), -0.3), [0, 0, 0]); } G.fib(m1, ([x, y, z]) => [Math.atan2(z, x) * DOOR_R, y], TAU * DOOR_R);
})];
// a leaf of it, one of three (k): it hangs on the ring by its outer edge and shuts against the other two. Its middle, too, at 0. leafHinge: where it turns, and about what
export const leafHinge = (k) => { const a = -Math.PI / 2 + k * TAU / 3; return { p: [Math.cos(a) * DOOR_R, 190, Math.sin(a) * DOOR_R], ax: [-Math.sin(a), 0, Math.cos(a)], a }; };
export const leaf = (k = 0) => ['hleaf|' + (k % 3), shape((G) => {
  k %= 3; const n = 18, m = 12, a0 = -Math.PI / 2 + k * TAU / 3, span = TAU / 3, off = (u) => 90 * Math.abs(Math.sin(u * Math.PI * 5)) ** 0.7 + 150 * Math.exp(-(((u - 0.95) / 0.05) ** 2)), o = (i, j) => { const u = i / n, r = 0.02 + 0.98 * j / m, w = a0 + (u - 0.5) * span * 1.05 + 0.75 * (1 - r) ** 1.4, q = r * DOOR_R * 1.02; return [Math.cos(w) * q, 190 + 260 * (1 - r * r) - off(u) * (0.35 + 0.65 * Math.sin(Math.min(1, r * 1.5) * Math.PI / 2)), Math.sin(w) * q]; };
  for (let i = 0; i < n; i++) { const f = Math.abs(Math.sin((i + 0.5) / n * Math.PI * 5)), c0 = sh(fl(pick(HC.cedar, i * 3 + k), i * 5 + k, 0.10), -0.30 + 0.36 * f + (i > n - 3 ? 0.18 : 0)); for (let j = 0; j < m; j++) face(G, o(i, j), o(i + 1, j), o(i + 1, j + 1), o(i, j + 1), sh(c0, (wv(i * 7 + j * 3 + k) - 0.5) * 0.06), [0, -9e4, 0]); }
  G.fib(0, ([x, , z]) => [Math.atan2(z, x) * DOOR_R * 0.7, Math.hypot(x, z)], TAU * DOOR_R * 0.7);
  for (let j = 0; j < m; j++) { const d = (q) => add(o(n, q), [0, 200, 0]); face(G, o(n, j), o(n, j + 1), d(j + 1), d(j), HC.dark, add(o(n, j), [Math.cos(a0 + span / 2 + 1.5) * 9e4, 0, Math.sin(a0 + span / 2 + 1.5) * 9e4])); }
})];
// what is behind the door you came by: the red dark of the way in
export const doorBack = () => ['hdback', shape((G) => { const n = 24, R = [0, 380, 820, 1300], Y = [900, 860, 700, 420], c = [0x12060a, 0x220a0e, 0x3a1214, 0x4a1a18]; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const o = (q, k) => [Math.cos(q / n * TAU) * R[k], Y[k], Math.sin(q / n * TAU) * R[k]]; face(G, o(i, j), o(i + 1, j), o(i + 1, j + 1), o(i, j + 1), c[j + 1], [0, -9e4, 0]); } })];

// ================================================================ a mound at the foot of the wall that one of her strings is tied to. It leans in; the string comes out of its top at (0, 0, 520). The wall is on +y
export const mound = (k = 0) => ['hmound|' + (k % 3), shape((G) => {
  k %= 3; const n = 15, m = 8, at = (i, j) => { const a = i / n * TAU, t = j / m, cr = Math.abs(Math.sin(a * n / 4 + k)) ** 0.7, r = lerp(1, 0.20, t ** 0.72) * (1 + 0.16 * cr * (1 - t * 0.6)); return [Math.cos(a) * 330 * r, Math.sin(a) * 300 * r + 250 * (1 - t) ** 1.3, -70 + 610 * t ** 0.9]; };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const cr = Math.abs(Math.sin((i + 0.5) / n * TAU * n / 4 + k)) ** 0.7; face(G, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), sh(mix(fl(pick(HC.cedar, i * 3 + k), i * 5 + j + k, 0.12), pick(HC.lip, i), 0.7 * sst(0.4, 1, j / m)), 0.12 * cr - 0.22 * (1 - cr)), [Math.cos((i + 0.5) / n * TAU) * 9e3, Math.sin((i + 0.5) / n * TAU) * 9e3, 200]); }
  G.fib(0, ([x, y, z]) => [Math.atan2(y - 60, x) * 260, z * 1.2 + k * 333], TAU * 260);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + k, c = Math.cos(a), s = Math.sin(a); beam(G, (t) => [c * lerp(300, 46, t) * (1 + 0.1 * Math.sin(t * 7 + i)), s * lerp(270, 46, t) + 250 * (1 - t) ** 1.3 * 0.9, lerp(0, 560, t ** 0.8)], () => [0, 0, 1], (t) => { const r = lerp(40, 22, t); return [r, r]; }, 5, 6, (q, j) => fl(pick(HC.lip, j + i), j * 5 + i, 0.14), { seed: i + k, twist: 1.4, flesh: true }); }
})];
// cords of her own over the foot of the wall, as they run over the inside of any heart: from (0,0,0) out and up. The wall is on +y
export const trab = (k = 0) => ['htrab|' + (k % 4), shape((G) => { k %= 4; for (let i = 0; i < 3; i++) { const x = (i - 1) * 190 + 60 * (wv(i + k * 7) - 0.5), L = 520 + 420 * wv(i * 3 + k), h = 700 + 700 * wv(i * 5 + k * 2); beam(G, (t) => [x + (120 * (wv(k + i * 9) - 0.5)) * Math.sin(t * 3), lerp(-L * 0.55, 60 + h * 0.04, t ** 0.8), -30 + h * t ** 1.6 + 30 * Math.sin(t * 6 + i)], () => [0, -1, 0.4], (t) => { const r = lerp(64, 30, t) * (1 + 0.2 * Math.sin(t * 9 + k)); return [r, r * 1.2]; }, 6, 9, (q, j) => sh(fl(pick(HC.cedar, j * 3 + i), j * 5 + k, 0.14), 0.06 + 0.04 * (wv(q * 3 + j) - 0.5)), { seed: i + k, twist: 1.1, flesh: true }); } })];

// ================================================================ up her neck: rings of pale bone and dark cedar between, going up; the night at the end of it. It begins at the door's middle (y 0) and goes on
export const neck = () => ['hneck', shape((G) => {
  const n = 22, N = 9, cy = (t) => 200 + NECK * t, cz = (t) => 420 * t * t, r = (t) => lerp(1330, 900, t);
  for (let j = 0; j < N; j++) for (const [a, b, bone] of [[0, 0.40, 1], [0.40, 1, 0]]) { const m0 = G.n, t0 = (j + a) / N, t1 = (j + b) / N; for (let i = 0; i < n; i++) { const A = i / n * TAU, B = (i + 1) / n * TAU, q = (g, t, k) => [Math.cos(g) * (r(t) - k), cy(t), cz(t) + Math.sin(g) * (r(t) - k)], k = bone ? 90 : 0, c = bone ? sh(fl(pick(HC.bone, i * 3 + j), i + j * 7, 0.14), -0.12) : sh(fl(pick(HC.cedar, i + j), i * 5 + j, 0.14), -0.24); face(G, q(A, t0, k), q(B, t0, k), q(B, t1, k), q(A, t1, k), c, [0, cy((t0 + t1) / 2), cz(t0)]); if (bone) for (const t of [t0, t1]) face(G, q(A, t, 0), q(B, t, 0), q(B, t, k), q(A, t, k), sh(pick(HC.bone, i), -0.3), [0, t === t0 ? -9e4 : 9e4, 0]); } if (bone) G.mt(m0, 4); else G.fib(m0, ([x, y, z]) => [Math.atan2(z - cz((t0 + t1) / 2), x) * 1100, y], TAU * 1100); }   /* (NOTES 530) bone and flesh, as everywhere else in her */
})];
export const neckSky = () => ['hnecks', shape((G) => { const y = 200 + NECK, z0 = 420, n = 26, R = [0, 300, 600, 980], c = (x, z) => { const h = clamp((z + 700) / 1500, 0, 1); return h < 0.35 ? mix(0xffc95c, 0xd8783c, h / 0.35) : h < 0.6 ? mix(0xd8783c, 0x3a3566, (h - 0.35) / 0.25) : mix(0x3a3566, 0x101a3e, (h - 0.6) / 0.4); };
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const o = (q, k) => [Math.cos(q / n * TAU) * R[k], Math.sin(q / n * TAU) * R[k]], A = o(i, j), B = o(i + 1, j), C = o(i + 1, j + 1), D = o(i, j + 1), k = G.n; for (const [x, z] of [A, B, C, D]) G.v(x, y, z0 + z, c(x, z)); G.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  { const o = (a, q, e) => [260 + Math.cos(a) * q, y - e, z0 + 430 + Math.sin(a) * q]; for (let i = 0; i < 20; i++) tri(G, o(0, 0, 14), o(i / 20 * TAU, 130, 14), o((i + 1) / 20 * TAU, 130, 14), 0xfff6dc); } for (let i = 0; i < 26; i++) { const x = (wv(i) - 0.5) * 1500, z = 60 + 780 * wv(i * 3 + 1), s = 5 + 7 * wv(i * 7); if (Math.hypot(x, z) > 900 || Math.hypot(x - 260, z - 430) < 190) continue; face(G, [x - s, y - 10, z0 + z], [x, y - 10, z0 + z - s], [x + s, y - 10, z0 + z], [x, y - 10, z0 + z + s], 0xf4f0ff, [0, -9e4, 0]); } })];

// ================================================================ the ember: the last of her fire, a ball of coal split all over. Its middle at 0. (the light in the cracks is heartworks.js's)
export const emberCrust = () => ['hember', shape((G) => {
  const n = 92; for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - z * z), a = i * 2.39996, d = [Math.cos(a) * q, Math.sin(a) * q, z], u0 = Math.abs(z) < 0.9 ? [-Math.sin(a), Math.cos(a), 0] : [1, 0, 0], v0 = [d[1] * u0[2] - d[2] * u0[1], d[2] * u0[0] - d[0] * u0[2], d[0] * u0[1] - d[1] * u0[0]], m = 6, R = EMBER * (0.99 + 0.05 * wv(i * 7)), w = 0.172 * (0.72 + 0.5 * wv(i * 11 + 2)), ring = (k, h) => Array.from({ length: m }, (_, j) => { const b = j / m * TAU + wv(i) * 6, f = k * w * (0.86 + 0.3 * wv(i * 5 + j)), p = [0, 1, 2].map((x) => d[x] + u0[x] * Math.cos(b) * f + v0[x] * Math.sin(b) * f), l = Math.hypot(...p); return p.map((x) => x / l * R * h); }), T = ring(0.80, 1.035), B = ring(1.02, 0.95), c = fl(pick([0x261a1e, 0x30201f, 0x1c1418, 0x3a2624], i), i, 0.2), top = d.map((x) => x * R * 1.045);
    for (let j = 0; j < m; j++) { const j2 = (j + 1) % m, o = d.map((x) => x * 9e4); face(G, T[j], T[j2], top, top, sh(c, 0.03 * (j % 3)), o); face(G, B[j], B[j2], T[j2], T[j], mix(c, 0xd8481c, 0.42), add(o, T[j], 60)); } }
})];

// ================================================================ what has come up along the wall, each on its own bed of mold. 0: a bone of the dragon's back, grown over, and a great toadstool by it (470 round); 1 to 4: toadstools, 200 round
// a bed of mold: low, lobed, dark in the middle and pale only at its very edge, small rounds on it
const bed = (G, r, k, h = r * 0.16) => { const n = 23, R = [[1, 0], [0.955, 0.34], [0.80, 0.66], [0.50, 0.92], [0.2, 1]], C = [0x9fb0ae, 0x5f8294, 0x466a82, 0x385a72, 0x2c4a60], o = (i, j) => { const a = i / n * TAU, w = 1 + 0.09 * Math.sin(a * 5 + k) + 0.05 * Math.sin(a * 9 + k * 2.3); return [Math.cos(a) * r * R[j][0] * w, Math.sin(a) * r * R[j][0] * w, -14 + (h + 14) * R[j][1] + (j ? 5 * (wv(i * 5 + j * 11 + k) - 0.5) : 0)]; }; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) face(G, o(i, j), o(i + 1, j), o(i + 1, j + 1), o(i, j + 1), fl(C[j + (wv(i * 3 + j) > 0.7 ? 1 : 0)], i * 3 + j * 7 + k, 0.12), [0, 0, 9e4]); for (let i = 0; i < n; i++) tri(G, o(i, 4), o(i + 1, 4), [0, 0, h * 1.02], fl(C[4], i + k, 0.12)); for (let i = 0; i < 5; i++) { const a = i * 2.399 + k, d = r * 0.68 * Math.sqrt((i + 0.6) / 5); round_(G, Math.cos(a) * d, Math.sin(a) * d, h * 0.72, r * (0.15 + 0.09 * wv(i + k)), i + k, { n: 9, tall: 0.26 }); } };
export const brood = (k = 0) => ['hbrood|' + (k % 5), shape((G) => {
  k %= 5; const at = (n, d) => { const a = n * 2.399 + k; return [Math.cos(a) * d, Math.sin(a) * d]; };
  if (k === 0) { bed(G, 440, 2, 62);
    { const cols = [0xb8a47c, 0xa8936c, 0xc4b28c, 0x9a865e]; bone(G, [-330, 60, 70], [240, 210, 130], 92, 3, { ends: 1.7, bow: 40, cols, moss: 0.4 }); bone(G, [-140, -250, 40], [330, -60, 60], 62, 5, { ends: 1.8, cols, moss: 0.4 }); } toad(G, 60, 60, 520, 470, 7, HC.cap[0], { lean: 0.08, spots: 13, S: 14 }); toad(G, -230, -150, 250, 230, 3, HC.cap[1], { lean: 0.2, spots: 0, S: 11 }); toad(G, 280, 140, 190, 200, 9, HC.cap[0], { lean: 0.16, spots: 8, S: 11 });
    for (let i = 0; i < 4; i++) spot(G, [-200 + i * 120, 40 + 20 * i, 118 + 14 * i], [0.1, -0.9, 0.3], 84 - 8 * i, i); for (let i = 0; i < 11; i++) { const [x, y] = at(i + 4, 260 + 40 * wv(i)); pinAt(G, x, y, 20, 90 + 90 * wv(i * 3), i * 2.4, 0.2, 16, i); } return; }
  bed(G, 215, k + 3, 36); const H = [0, 400, 300, 520, 350][k], c = [0, HC.cap[0], HC.cap[1], HC.cap[0], HC.cap[2]][k];
  if (k === 2) for (let i = 0; i < 4; i++) { const [x, y] = at(i, i ? 105 : 0); toad(G, x, y, H * (1.25 - 0.2 * i), 170 - 22 * i, i * 5 + k, i % 2 ? 0x8a5a30 : c, { lean: 0.14, spots: 0, S: 9 }); } else { toad(G, 0, 0, H, H * (k === 4 ? 1.05 : 0.86), k * 5 + 2, c, { lean: 0.07, spots: k === 4 ? 9 : 12, S: 13 }); for (let i = 1; i < 4; i++) { const [x, y] = at(i, 128); toad(G, x, y, H * (0.42 - 0.08 * i), H * (0.36 - 0.06 * i), k + i * 7, c, { lean: 0.2, spots: 6, S: 9 }); } }
  for (let i = 0; i < 6; i++) { const [x, y] = at(i + 5, 120 + 40 * wv(i + k)); pinAt(G, x, y, 16, 70 + 70 * wv(i * 3 + k), i * 2.4, 0.22, 13, i + k); }
})];
void TAU; void DG;
