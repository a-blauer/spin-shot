// (NOTES 518) What her heart is built of (level 24): walls of old red cedar in folds, the rings of its two doors and the leaves in them, the mounds her strings are tied to, her neck going
// up into the night; and what the old spinner has brought with her: a basket of thread, reels, a line with her work hung out on it. x across, y the way you go, z up (heartshape.js).
import { shape } from './propkit.js';
import { mix } from './village_shapes.js';
import { face } from './props_kings.js';
import * as P from './props_pit.js';
import { RC, beam } from './props_ribs.js';
import { HR, NF, DOOR_R, DOOR_Z, NECK, EMBER, wallP, wallR, foldIn, TAU, DG, lerp, clamp, sst, wv } from './heartshape.js';

const { pick, tri } = P;
export const HC = { cedar: [0x7a302a, 0x662627, 0x8c3a31, 0x561e24, 0x9c4636], dark: 0x2c0e15, warm: 0xc8562c, lip: [0xa4523c, 0x93452f, 0xb4624a], floor: [0x5e4032, 0x54382b, 0x6a4a3a, 0x4b3126], wick: [0xc79a55, 0xb48644, 0xd6ad6a], wood: [0x9a6238, 0x88542e, 0xb07444], thread: [0x3f73b0, 0x5a92c8, 0x2f5a94], bone: RC.bone };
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

// ================================================================ what she has brought with her
export const basket = () => ['hbasket', shape((G) => {
  const n = 30, rows = 13, H = 430, rad = (t) => 330 + 130 * Math.sin(t * 1.25) - 24 * t * t; for (let i = 0; i < n; i++) { const a = i / n * TAU; G.tube(Array.from({ length: 5 }, (_, k) => { const t = k / 4; return [Math.cos(a) * rad(t), Math.sin(a) * rad(t), 10 + H * t]; }), 13, fl(HC.wick[1], i, 0.2), { S: 5, M: 5 }); }
  for (let j = 0; j < rows; j++) { const t = (j + 0.6) / rows, c = fl(pick(HC.wick, j), j * 3, 0.16); G.surf((u, v) => { const a = u * TAU, w = 16 * Math.cos(a * n / 2 + (j % 2) * Math.PI), b = v * TAU, r = rad(t) + w + Math.cos(b) * 13; return [Math.cos(a) * r, Math.sin(a) * r, 10 + H * t + Math.sin(b) * 15]; }, 0, 1, n * 2, 0, 1, 5, c, true); }
  for (const [z, q] of [[H + 16, 26], [H + 40, 20]]) G.surf((u, v) => { const a = u * TAU, b = v * TAU, r = rad(1) + Math.cos(b) * q + 9 * Math.sin(a * 34); return [Math.cos(a) * r, Math.sin(a) * r, z + Math.sin(b) * q]; }, 0, 1, 68, 0, 1, 6, HC.wick[2], true);
  G.lathe([[0, 8], [rad(0) - 6, 8]], 0x7a5a30, 20); G.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [Math.cos(a) * rad(1), 0, H + 10 + 470 * Math.sin(a) ** 0.8]; }), 24, HC.wick[0], { S: 6, M: 26, hew: { tw: 14, un: 0.16, k: 2 } });
})];
// a reel, thread wound on it. Its foot at 0
export const reel = (k = 0) => ['hreel|' + (k % 4), shape((G) => {
  k %= 4; const w = HC.wood, H = [380, 300, 440, 340][k], R = [185, 210, 165, 190][k], th = [HC.thread[0], 0xc43a28, 0xe8dcc0, HC.thread[2]][k]; for (const [z0, z1] of [[0, 46], [H - 46, H]]) { G.lathe([[R - 10, z0], [R, z0 + 8], [R, z1 - 8], [R - 10, z1]], (q) => (q === 1 ? w[0] : w[2]), 18); G.lathe([[30, z1 + 0.6], [44, z1 + 0.6]], 0x4a2c1a, 12, [0, 0, 0], [1, 1], true); }
  G.lathe([[56, 40], [56, H - 40]], w[1], 12); const n = Math.round((H - 100) / 17), rr = (t) => R * (0.60 + 0.20 * Math.sin(t * Math.PI)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, z = 50 + (H - 100) * t, r = rr(t); G.surf((u, v) => { const a = u * TAU, b = (v - 0.5) * Math.PI; return [Math.cos(a) * (r + Math.cos(b) * 11), Math.sin(a) * (r + Math.cos(b) * 11), z + Math.sin(b) * 10 + 8 * Math.sin(a)]; }, 0, 1, 20, 0, 1, 3, fl(th, i, 0.22), true); }
  G.lathe([[rr(0) - 6, 44], [rr(0.5) - 4, H / 2], [rr(1) - 6, H - 44]], sh(th, -0.4), 16, [0, 0, 0], [1, 1], true); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + k; G.box(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6, H + 1, 26, 12, 1.5, 0xe8d8b0); }
})];
// a peg on her line: it sits astride the rope at 0
export const peg = () => ['hpeg', shape((G) => { for (const e of [-1, 1]) { G.box(e * 5, 0, -14, 4, 8, 40, HC.wick[2]); G.box(e * 8, 0, -48, 3, 8, 10, HC.wick[0]); } G.blob(0, 0, 28, 13, 11, 13, HC.wick[1], { nu: 8, nv: 6 }); })];
// the pins and hooks her line is tied to: a cord round a mound's top. a stool of hers, three-legged
export const stool = () => ['hstool', shape((G) => { G.lathe([[190, 250], [210, 258], [212, 292], [196, 304]], (q) => HC.wood[q % 3], 16); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; G.tube([[Math.cos(a) * 110, Math.sin(a) * 110, 256], [Math.cos(a) * 190, Math.sin(a) * 190, 0]], 24, HC.wood[1], { S: 6, M: 4, hew: { tw: 0.6, un: 0.1, k: i } }); } G.tube([[-120, 0, 120], [130, 10, 120]], 13, HC.wood[2], { S: 5, M: 3 }); })];
void TAU; void DG;
