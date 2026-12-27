// (NOTES 524) What the train of level 11 carries and what has grown over it, cut from flat planes with the kits of hewn.js, props_home.js and
// props_grove.js: the roots over the end boards, the hollow log and the moss before its ends, rope of three strands. x, y along the deck, z up.
import * as THREE from 'three';
import { TAU, lerp, wv, pick, mix, face, sh, fl, clamp, add, unit, cross, boulder, strut } from './hewn.js';
import { bigRoot } from './props_home.js';
import { hollow, GP } from './props_grove.js';
import { barrel, RP } from './props_vale.js';

const BR = { root: 0x6e4c34, rootB: 0x523828, rootL: 0x8e6846, cap: 0xc8742c, flesh: 0xf0dcb4 };

// ---- rope of three strands laid round each other, r thick in all
export function rope(G, pts, r, cols, { turn = 5.2, S = 5, per = 8 } = {}) {
  const cv = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, 'centripetal'), L = cv.getLength(), T = L / (turn * r), M = Math.max(6, Math.round(T * per)), F = []; let N = null;
  for (let i = 0; i <= M; i++) { const P = cv.getPointAt(i / M), t = cv.getTangentAt(i / M); if (!N) N = Math.abs(t.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0); N = N.clone().addScaledVector(t, -N.dot(t)).normalize(); F.push([P, N, new THREE.Vector3().crossVectors(t, N)]); }
  const at = (i, a, q) => { const [P, n, b] = F[i], c = Math.cos(a) * q, s = Math.sin(a) * q; return [P.x + n.x * c + b.x * s, P.y + n.y * c + b.y * s, P.z + n.z * c + b.z * s]; };
  for (let e = 0; e < 3; e++) { const a0 = (i) => e / 3 * TAU + i / M * T * TAU, p = (i, j) => { const a = a0(i), g = j / S * TAU + 0.3, c = at(i, a, r * 0.46), x = Math.cos(g) * r * 0.58, y = Math.sin(g) * r * 0.58, o = at(i, a, 1), q0 = at(i, a, 0), u = add(o, q0, -1), o2 = at(i, a + TAU / 4, 1), w = add(o2, q0, -1); return add(add(c, u, x), w, y); };
    for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const A = p(i, j), B = p(i, j + 1), C = p(i + 1, j + 1), D = p(i + 1, j), c0 = at(i, a0(i), r * 0.46), m = add(add(A, B), c0, -2); face(G, [A, B, C, D], m, fl(cols[(e + j) % cols.length], e * 7 + j + Math.floor(i / 2) * 3, 0.10)); } }
  for (const i of [0, M]) face(G, Array.from({ length: 9 }, (_, j) => at(i, j / 9 * TAU, r * 0.98)), add(at(i ? M : 0, 0, 0), at(i ? M - 1 : 1, 0, 0), -1), sh(cols[0], -0.3));
}
// ---- the roots that have come up over an end board and hold it shut
export function endRoots(G, W, H, seed) {
  for (let i = 0; i < 11; i++) { const x0 = (-0.46 + 0.92 * (i + 0.5 * wv(i * 3 + seed)) / 11) * W, x1 = x0 + 700 * (wv(i * 5 + seed) - 0.5), r = 46 + 44 * wv(i * 7 + seed);
    bigRoot(G, [[x0 * 1.03, 90, H * 0.55], [x0, 60, H + 60], [x0, -90, H + 56 + 30 * wv(i)], [(x0 * 2 + x1) / 3, -150, H * 0.68], [(x0 + x1 * 2) / 3, -128 - 60 * wv(i * 11), H * 0.32], [x1, -190, 30], [x1 + 60 * (wv(i * 2) - 0.5), -420 - 200 * wv(i * 13), -34]], r * 1.08, r * 0.5, i * 2.7 + seed, BR, { S: 9, M: 24, thorns: 5, shelves: i % 2 ? 3 : 2, wind: i % 3 ? 2 : 1 }); }
}
// ---- a hollow log one can run through: r outside, L long, lying along y with its middle at the origin
export function hollowLog(G, r, L, seed) { const m = G.n, s = r / 170; hollow(G, L / s, 170, seed * 2.9 + 1); G.place(m, { z: -170 * 0.82 * s, s }); G.place(m, { yaw: 90 }); }
// ---- a bank of moss up to a sill h high: W across, L deep, up along +y
export function mossRamp(G, W, L, h, seed) {
  const nx = 9, ny = 6, P = (i, j) => { const u = (i / nx - 0.5) * 2, v = j / ny, e = 1 - Math.abs(u) ** 3.2, w = (n) => wv(i * 3.1 + j * 7.3 + seed * 11 + n) - 0.5; return [u * W * (0.52 + 0.05 * w(1)) + 14 * w(2), -L / 2 + L * 1.25 * v + (j ? 16 * w(3) : -20 * wv(i + seed)), j ? -8 + (h + 10) * Math.min(1, v * 1.25) * (0.30 + 0.70 * clamp(e * 1.7, 0, 1)) + 11 * w(4) * e : -14]; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1), k = seed * 13 + i * 5 + j * 3, c = fl(pick(GP.moss, k), k, 0.14); if ((i + j) % 2) { face(G, [A, B, C], [0, 0, 1], c); face(G, [A, C, D], [0, 0, 1], sh(c, 0.06)); } else { face(G, [A, B, D], [0, 0, 1], sh(c, 0.05)); face(G, [B, C, D], [0, 0, 1], c); } }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, v = (Math.floor(i / 2) + 0.4 * wv(i + seed)) / 6, q = 34 + 26 * wv(i * 3 + seed); boulder(G, [s * W * (0.47 + 0.07 * wv(i * 5 + seed)), -L / 2 + L * 1.2 * v, h * v * 0.55], [q * 1.25, q * 1.1, q * 0.62], i + seed * 7, GP.moss, { n: 11, bev: 3, sink: 0.45 }); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, y = -L * 0.42 + L * 0.7 * (((i * 0.618) + 0.1 * seed) % 1), x = W * 0.36 * Math.cos(a), t = Math.min(1, (y + L / 2) / L), m = G.n; strut(G, [-30 - 12 * wv(i), 0, 0], [30 + 12 * wv(i * 3), 0, 3], 11, 4, [0x9a7048, 0x7c5636, 0xb08454][i % 3]); G.place(m, { x, y, z: (h + 6) * Math.min(1, t * 1.0) + 7, yaw: a * 50, pitch: 8 * (wv(i + 4) - 0.5) }); }
}
// ---- a coil of rope with its end lying on the deck
export function ropeCoil(G, cols) { for (let i = 0; i < 5; i++) { const R = 400 - 26 * (i % 2) - 6 * i, P = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU + i; P.push([Math.cos(a) * R + 12 * (wv(k % 24 + i * 31) - 0.5), Math.sin(a) * R + 12 * (wv(k % 24 + i * 37 + 5) - 0.5), 46 + i * 74 + 10 * Math.sin(a * 2 + i)]); } rope(G, P, 47, cols, { per: 7 }); }
  rope(G, [[380, 60, 330], [470, 190, 160], [560, 330, 48], [760, 380, 46], [930, 300, 46]], 46, cols); { const m = G.n; G.lathe([[58, -30], [64, -18], [64, 18], [58, 30]], 0x8a6a40, 9); G.place(m, { pitch: 90, yaw: -22, x: 940, y: 296, z: 46 }); } }
// ---- a great barrel lying on its side along x: r 430 at the belly, 1,200 long, its foot at z 12, the bung on top
export function lyingBarrel(G, k) {
  const m = G.n, h = 92, w = [0xa8743e, 0x96642f, 0xb4824a, 0x84562c]; barrel(G, 33, h, k, w); const at = (t) => 33 * (0.74 + 0.26 * Math.sin(Math.PI * clamp(t * 0.94 + 0.03, 0, 1)) ** 0.8), r0 = at(0), r = r0 * 0.86, n = 12;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (g, q, z) => [Math.cos(g) * q, Math.sin(g) * q, z], c = fl(pick(w, k + i * 1.7), k + i, 0.2); face(G, [p(a, r0, 0), p(b, r0, 0), p(b, r, 0), p(a, r, 0)], [0, 0, -1], sh(c, 0.2)); face(G, [p(a, r, 0), p(b, r, 0), p(b, r, 7), p(a, r, 7)], [-Math.cos((a + b) / 2), -Math.sin((a + b) / 2), 0], sh(c, -0.3)); }
  for (let i = 0; i < 5; i++) { const x0 = -r + 2 * r * i / 5 + 0.4, x1 = -r + 2 * r * (i + 1) / 5 - 0.4, y = (x) => Math.sqrt(Math.max(0, r * r - x * x)); face(G, [[x0, -y(x0), 5], [x1, -y(x1), 5], [x1, y(x1), 5], [x0, y(x0), 5]], [0, 0, -1], fl(pick(w, k + i * 3 + 7), k + i, 0.2)); } face(G, Array.from({ length: 10 }, (_, i) => [Math.cos(i / 10 * TAU) * r, Math.sin(i / 10 * TAU) * r, 5.6]), [0, 0, -1], RP.woodD);
  { const q = G.n; G.lathe([[3.1, 0], [3.5, 1.5], [2.3, 4.6], [0, 4.9]], 0xc6a274, 8); G.place(q, { pitch: 90, x: 32.4, z: h / 2 }); } G.map(m, ([x, y, z]) => [(z - h / 2) * 13.04, y * 13.04, x * 13.04 + 442]);
}
