// (NOTES 521) What lies flat on a floor and wants a sharp edge however close one stands: carpets, a rug, patterns set into the stone. The ground's own picture has a dot to
// every 9 units, too coarse for them. Each is one layer of flat pieces side by side, none over another, a finger above the ground. Local frame: z up, the ground at 0.
import { shape } from './propkit.js';

const TAU = Math.PI * 2, wv = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const mix = (a, b, k) => { const f = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (f(16) << 16) | (f(8) << 8) | f(0); };
const sh = (c, k) => mix(c, k < 0 ? 0x140c08 : 0xfff0d0, Math.abs(k));
const Z = 1.6;
const flat = (G, pts, c, z = Z) => { const m = G.n; for (const [x, y] of pts) G.v(x, y, z, c); for (let i = 2; i < pts.length; i++) G.idx.push(m, m + i - 1, m + i); };
const cut = (G, pts, c, k = 5, z = Z) => { const n = pts.length, mx = pts.reduce((a, p) => a + p[0] / n, 0), my = pts.reduce((a, p) => a + p[1] / n, 0); flat(G, pts.map(([x, y]) => { const l = Math.hypot(x - mx, y - my) || 1, q = Math.max(0.4, 1 - k / l); return [mx + (x - mx) * q, my + (y - my) * q]; }), c, z); };   // a cut stone let in, a joint round it
const quad = (G, x0, x1, y0, y1, c, z = Z) => flat(G, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c, z);

// ---- a carpet along y, len long, w wide between its borders: gold hem, dark red, a red field with a line of gold down each side and a gold lozenge every so often. Torn at its edges here and there
export const carpet = (len, w = 520, k = 0) => ['kcarp|' + [Math.round(len), w, k].join('|'), shape((G) => { const m0 = G.n;
  const n = Math.max(1, Math.round(len / 260)), L = len / n, X = [w / 2 + 28, w / 2 + 12, w / 2, w / 2 - 38, w / 2 - 50], gold = 0xd2a040, dark = 0x7a2620, red = 0xa83428;
  for (let i = 0; i < n; i++) { const y0 = i * L, y1 = y0 + L, ym = y0 + L / 2, t = (wv(i * 3.1 + k) - 0.5) * 0.10, R = sh(red, t), h = X[4], a = 48, b = 27;
    for (const s of [-1, 1]) { const torn = i > 0 && i < n - 1 && wv(i * 7.7 + s * 3 + k) > 0.8, bite = 60 + 90 * wv(i * 5.3 + s);
      if (torn) { const q = L / 6, e = (j) => X[0] - (j === 0 || j === 6 ? 0 : j % 2 ? bite : bite * 0.35 + 20 * wv(j + i)); for (let j = 0; j < 6; j++) { const c0 = e(j), c1 = e(j + 1), ya = y0 + j * q, yb = ya + q; for (const [u, v, c] of [[X[0], X[1], gold], [X[1], X[2], dark], [X[2], X[3], R], [X[3], X[4], gold]]) { const p0 = Math.min(u, Math.max(v, c0)), p1 = Math.min(u, Math.max(v, c1)); if (p0 <= v + 0.1 && p1 <= v + 0.1) continue; flat(G, [[s * v, ya], [s * p0, ya], [s * p1, yb], [s * v, yb]], sh(c, t)); } } }
      else for (const [u, v, c] of [[X[0], X[1], gold], [X[1], X[2], dark], [X[2], X[3], R], [X[3], X[4], gold]]) quad(G, s * v, s * u, y0, y1, sh(c, t)); }
    // the field, with the lozenge let into it
    for (const s of [-1, 1]) { flat(G, [[s * a, ym], [s * h, y0], [s * h, y1]], R); flat(G, [[0, ym - a], [s * h, y0], [s * a, ym]], R); flat(G, [[0, ym + a], [s * a, ym], [s * h, y1]], R); } flat(G, [[-h, y0], [h, y0], [0, ym - a]], sh(R, -0.03)); flat(G, [[-h, y1], [0, ym + a], [h, y1]], sh(R, -0.03));
    const O = [[0, -1], [1, 0], [0, 1], [-1, 0]]; for (let q = 0; q < 4; q++) { const [u, v] = O[q], [p, r] = O[(q + 1) % 4]; flat(G, [[u * b, ym + v * b], [u * a, ym + v * a], [p * a, ym + r * a], [p * b, ym + r * b]], sh(gold, q % 2 ? 0.1 : -0.08)); flat(G, [[0, ym], [u * b, ym + v * b], [p * b, ym + r * b]], sh(dark, q % 2 ? 0.08 : -0.06)); } }
  // tassels at the ends
  for (const [y, e] of [[0, -1], [len, 1]]) for (let i = 0; i < 22; i++) { const x = -X[0] + (i + 0.5) * 2 * X[0] / 22; flat(G, [[x - 7, y], [x + 7, y], [x + 4 * (wv(i) - 0.5), y + e * (26 + 9 * wv(i * 3))]], sh(gold, wv(i) * 0.16 - 0.1)); }
  G.map(m0, ([x, y, z]) => [x, y, z + 0.9]);
})];
// ---- a round rug, r across, sq as deep: rings of colour, a ring of leaves, a star in the middle
export const rug = (r = 760, sq = 0.8) => ['krug|' + r + '|' + sq, shape((G) => {
  const N = 48, p = (q, i) => { const a = i / N * TAU; return [Math.cos(a) * r * q, Math.sin(a) * r * q * sq]; }, R = [[1, 0.955, (i) => (i % 2 ? 0xc89a40 : 0xb0842e)], [0.955, 0.90, () => 0x5a2420], [0.90, 0.86, () => 0xc89a40], [0.86, 0.62, (i) => ((i >> 1) % 2 ? 0x8c342e : 0x7e2c28)], [0.62, 0.585, () => 0xc89a40], [0.585, 0.40, (i) => ((i >> 1) % 2 ? 0x2f6a64 : 0x285a56)], [0.40, 0.37, () => 0xd8b058]];
  for (const [a, b, c] of R) for (let i = 0; i < N; i++) flat(G, [p(b, i), p(a, i), p(a, i + 1), p(b, i + 1)], sh(c(i), (wv(i + a * 40) - 0.5) * 0.08));
  // the star fills the middle: eight points, red and gold, the teal between them
  for (let i = 0; i < 16; i++) { const s = N / 16, A = p(0.37, i * s), B = p(0.37, (i + 1) * s), M = p(0.37, (i + 0.5) * s), I = (j) => p(j % 2 ? 0.13 : 0.37, j * s); void M; const u = I(i), v = I(i + 1), c = i % 2 ? 0xd8a848 : 0xa83a30; flat(G, [[0, 0], u, v], sh(c, i % 4 < 2 ? 0.05 : -0.05)); const o = i % 2 ? A : B, q = i % 2 ? u : v; if (i % 2) flat(G, [q, o, p(0.37, (i + 1) * s)], 0x24504c); else flat(G, [q, p(0.37, i * s), o], 0x285a56); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, d = r * 0.03 * (0.8 + 0.5 * wv(i)), c = Math.cos(a), s = Math.sin(a), e = 0.022; flat(G, [[Math.cos(a - e) * r, Math.sin(a - e) * r * sq], [c * (r + d), s * (r + d) * sq], [Math.cos(a + e) * r, Math.sin(a + e) * r * sq]], 0xc89a40); }
})];
// ---- the sun of the thistle in the middle of the throne hall: sixteen rays, gold and teal, each cut in two halves, round a disc of red and gold
export const sun = () => ['kinlay|sun', shape((G) => {
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, w = 0.12, g = i % 2 === 1, l = g ? 700 : 560, c = g ? 0xd8a83e : 0x2f7a74, T = [Math.cos(a) * l, Math.sin(a) * l], C = [Math.cos(a) * 214, Math.sin(a) * 214]; for (const s of [-1, 1]) flat(G, [C, [Math.cos(a + s * w) * 214, Math.sin(a + s * w) * 214], T], sh(c, s > 0 ? 0.12 : -0.14)); }
  const ring = (r0, r1, n, c) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; flat(G, r0 ? [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(b) * r1, Math.sin(b) * r1], [Math.cos(b) * r0, Math.sin(b) * r0]] : [[0, 0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(b) * r1, Math.sin(b) * r1]], sh(c, (i % 2 ? 0.05 : -0.05))); } };
  ring(192, 210, 32, 0x5a5246); ring(150, 192, 32, 0xb23a2c); ring(140, 150, 32, 0x5a5246); ring(0, 140, 16, 0xe0b04a);
})];
// ---- the King's Court: twelve rays out to the red ring, gold and teal as the sun in the throne hall is (NOTES 523; two greys that did not show), and the great thistle, laid in cut stone
export const thistle = () => ['cinlay|thistle', shape((G) => {
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [c * v - s * u, s * v + c * u], col = k % 2 ? 0xd29a34 : 0x2f7a74, hw = (v) => (v < 1760 ? 122 * (v - 1450) / 310 : 122 * (3340 - v) / 1580), V = [1450, 1760, 1990, 2220, 2450, 2680, 2920, 3340]; flat(G, [at(0, 1426), at(134, 1760), at(0, 3390), at(-134, 1760)], 0x5a5040, 0.9); for (let i = 0; i < V.length - 1; i++) for (const e of [-1, 1]) { const p = [at(0, V[i]), at(e * hw(V[i]), V[i]), at(e * hw(V[i + 1]), V[i + 1]), at(0, V[i + 1])].filter((q, j, L) => !j || Math.hypot(q[0] - L[j - 1][0], q[1] - L[j - 1][1]) > 1); cut(G, p, sh(col, (e > 0 ? 0.08 : -0.12) + (wv(i * 5 + k) - 0.5) * 0.08), 4.5); } }
  // a strip along a bent line, w wide at its two ends, in short lengths, light on one side of its middle and dark on the other
  const strip = (F, w0, w1, n, col) => { for (let i = 0; i < n; i++) { const q = (t) => { const [x, y] = F(t), [x1, y1] = F(Math.min(1, t + 0.01)), [x0, y0] = F(Math.max(0, t - 0.01)), l = Math.hypot(x1 - x0, y1 - y0) || 1, w = (w0 + (w1 - w0) * t) / 2, u = -(y1 - y0) / l * w, v = (x1 - x0) / l * w; return [[x - u, y - v], [x, y], [x + u, y + v]]; }, A = q(i / n), B = q((i + 1) / n), k = (wv(i * 3 + w0) - 0.5) * 0.1; cut(G, [A[0], A[1], B[1], B[0]], sh(col, 0.09 + k), 4); cut(G, [A[1], A[2], B[2], B[1]], sh(col, -0.11 + k), 4); } };
  strip((t) => [0, -1080 + 860 * t], 96, 84, 7, 0x4f7a3a);
  for (const s of [-1, 1]) { const F = (t) => { const u = 1 - t; return [s * (u * u * 46 + 2 * u * t * 430 + t * t * 660), u * u * -790 + 2 * u * t * -720 + t * t * -310]; }; strip(F, 84, 22, 9, 0x4f7a3a); for (const [t, a, b, l] of [[0.36, 0.35, 1, 170], [0.56, 0.5, 0.86, 190], [0.76, 0.75, 0.66, 150], [0.45, 0.8, -0.6, 150], [0.68, 0.98, -0.2, 140]]) { const [x, y] = F(t), m = Math.hypot(a, b), dx = s * a / m, dy = b / m; flat(G, [[x - dy * 34, y + dx * 34], [x + dy * 34, y - dx * 34], [x + dx * l, y + dy * l]], sh(0x47702f, (wv(t * 9) - 0.5) * 0.16)); } }
  // the bulb in lozenges, and over it the flower
  const B = (u, v) => { const l = Math.hypot(u, v), k = Math.max(Math.abs(u), Math.abs(v)) / (l || 1) * 1.0, r = l * (l ? k : 0) / 1; return [u * (l ? Math.max(Math.abs(u), Math.abs(v)) / l : 0) * 326, 70 + v * (l ? Math.max(Math.abs(u), Math.abs(v)) / l : 0) * 296 + r * 0]; }, n = 10; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = (a, b) => B(a / n * 2 - 1, b / n * 2 - 1), d = (i + j) % 2; cut(G, [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], sh(d ? 0x6a9a4c : 0x41662e, (wv(i * 11 + j) - 0.5) * 0.1)); }
  for (let i = 0; i < 13; i++) { const a = (i - 6) * 0.155, l = 330 + 640 - Math.abs(i - 6) * 26, c = i % 2 ? 0xc0507e : 0xd8749a, x0 = (i - 6) * 40, y0 = 372 - Math.abs(i - 6) * 7, x1 = Math.sin(a) * 900, y1 = 330 + Math.cos(a) * (l - 330), dx = x1 - x0, dy = y1 - y0, m = Math.hypot(dx, dy), u = -dy / m, v = dx / m, w = 34; const at = (t, e) => [x0 + dx * t + u * e, y0 + dy * t + v * e]; for (const [e, k] of [[-1, 0.10], [1, -0.12]]) for (const [a, b] of [[0, 0.3], [0.3, 0.62], [0.62, 1]]) { const W = (t) => (t < 0.72 ? 17 + (w - 17) * t / 0.72 : w * (1 - ((t - 0.72) / 0.28) ** 2)); cut(G, b === 1 ? [at(a, 0), at(a, e * W(a)), at(0.86, e * W(0.86)), at(1, 0)] : [at(a, 0), at(a, e * W(a)), at(b, e * W(b)), at(b, 0)], sh(c, k + (wv(i * 3 + a * 9) - 0.5) * 0.08), 4); } }
})];
// ---- a handkerchief laid out on the ground, c with dots of b, one corner of it turned over
export const kerchief = (c, b, k = 0) => ['hkerch|' + [c, b, k].join('|'), shape((G) => {
  const H = 640, h = 606, f = 190, P = (q) => [[-q, -q], [q, -q], [q, q - f - (H - q)], [q - f - (H - q), q], [-q, q]]; const O = P(H), I = P(h); for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; flat(G, [O[i], O[j], I[j], I[i]], sh(b, (i % 2 ? 0.05 : -0.05))); }
  // the field in nine, so that it is not one flat sheet
  const n = 6, at = (i, j) => [-h + 2 * h * i / n, -h + 2 * h * j / n], cutc = (x, y) => x + y > 2 * h - f - 2 * (H - h) + 0.1; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const Q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], t = sh(c, (wv(i * 7 + j * 3 + k) - 0.5) * 0.09); if (i === n - 1 && j === n - 1) flat(G, [Q[0], Q[1], I[2], I[3], Q[3]], t); else if (Q.some(([x, y]) => cutc(x, y))) flat(G, Q, t); else flat(G, Q, t); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = -520 + i * 130 + (j % 2) * 40 - 20, y = -520 + j * 130; if (x + y > 2 * h - f - 60 || x > h - 26) continue; flat(G, Array.from({ length: 10 }, (_, q) => [x + Math.cos(q / 10 * TAU) * 24, y + Math.sin(q / 10 * TAU) * 24]), sh(b, (wv(i + j * 5) - 0.5) * 0.06), Z + 1); }
  { const m = G.n, u = H - f, z = 9; for (const [x, y, q] of [[H, u, Z + 2], [u, H, Z + 2], [u + 14, u + 14, z]]) G.v(x, y, q, sh(c, 0.34)); G.idx.push(m, m + 1, m + 2); const m2 = G.n; for (const [x, y, q] of [[H - 34, u + 6, Z + 3], [u + 6, H - 34, Z + 3], [u + 34, u + 34, z + 1]]) G.v(x, y, q, sh(c, 0.24)); G.idx.push(m2, m2 + 1, m2 + 2); }
})];
// ---- the inches of a ruler, laid on a slope that goes up H over its length L along x (dir -1: down); w its width. The wood is the ground's own
const SEG = { a: [[0, 1], [1, 1]], b: [[1, 1], [1, 0.5]], c: [[1, 0.5], [1, 0]], d: [[0, 0], [1, 0]], e: [[0, 0], [0, 0.5]], f: [[0, 0.5], [0, 1]], g: [[0, 0.5], [1, 0.5]] }, DIG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
export const ruler = (L, w, H, dir = 1, n0 = 1) => ['hruler|' + [L, Math.round(w), H, dir, n0].join('|'), shape((G) => {
  const z = (x) => (dir > 0 ? x / L : 1 - x / L) * H + 2, q = (x0, x1, y0, y1, c) => { const m = G.n; for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) G.v(x, y, z(x), c); G.idx.push(m, m + 1, m + 2, m, m + 2, m + 3); }, ink = 0x3a2a1c;
  for (let k = 0; k * 34 < L - 20; k++) q(k * 34 + 10, k * 34 + 17, 6, k % 5 ? 46 : 96, ink); q(6, L - 6, w - 26, w - 20, 0x8a5a2c);
  for (let k = 0; k * 170 < L - 150; k++) { const s = DIG[(n0 + k) % 10], x0 = k * 170 + 52, y0 = 122, a = 30, b = 54, t = 4; for (const e of s) { const [[u0, v0], [u1, v1]] = SEG[e]; q(x0 + Math.min(u0, u1) * a - t, x0 + Math.max(u0, u1) * a + t, y0 + Math.min(v0, v1) * b - t, y0 + Math.max(v0, v1) * b + t, ink); } }
})];
// ---- (NOTES 523) the side of a ruler laid up a slope: a beam along its edge, boards on end under it. L along x, H up (it was one plain brown sheet)
export const rampSide = (L, H) => ['hrside|' + [L, H].join('|'), shape((G) => {
  const W = [0x6b472b, 0x7a5433, 0x5e3e26, 0x845c38], w = 18, z = (x) => (x + L / 2) / L * H, n = Math.round(L / 74), l = Math.hypot(L, H), a = Math.atan2(H, L);
  for (let i = 0; i < n; i++) { const x0 = -L / 2 + i * L / n + 1.6, x1 = -L / 2 + (i + 1) * L / n - 1.6, q = Math.sin(i * 91.7) * 43758.5453, k = q - Math.floor(q), y = w - 6 - 2.5 * k; if (z(x1) < 18) continue; const m = G.n; G.box(0, 0, 0, (x1 - x0) / 2, y, z(x1) / 2 + 10, W[Math.floor(k * 4)]); G.map(m, ([X, Y, Z]) => { const x = X + (x0 + x1) / 2; return [x, Y, Z > 0 ? z(x) - 16 : -20]; }); }
  { const m = G.n; G.box(0, 0, 0, l / 2 + 6, w, 19, (nx, ny, nz) => (nz > 0.5 ? 0xc8935a : ny ? 0x9a6a3c : 0x86592f)); G.place(m, { z: H / 2 + 7 - 19 / Math.cos(a), pitch: -a * 57.2958 }); }
  for (const s of [-1, 1]) { const m = G.n; G.box(s * (l / 2 - 14), 0, 0, 21, w + 2, 21, 0xc79a45); for (const e of [-1, 1]) for (const t of [-9, 9]) G.blob(s * (l / 2 - 14) + t, e * (w + 2), 0, 3.4, 2.4, 3.4, 0xe6c06a, { nu: 7, nv: 4 }); G.place(m, { z: H / 2 + 7 - 19 / Math.cos(a), pitch: -a * 57.2958 }); }
})];
