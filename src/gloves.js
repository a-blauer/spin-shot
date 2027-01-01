// (NOTES 486) Gloves. A glove used to be the bare hand in another colour. Now each kind is sewn, plated or knitted onto the
// hand itself: hands.js says what every point of a hand is part of and where its skin is (userData.hand), so the same strap,
// plate or stitch lies right on any hand, the gnome's own fists and the ones on your guns alike.
//   paint(T, x): the colour of a point of the hand. T: [0 the palm or 1-5 a finger (5 the thumb), how far along (1 and 2 a
//     finger's joints, 3 its tip; on the palm 0 the wrist and 1 the knuckles), 1 its back to -1 its inside, across]
//   bits(K, x): what lies on the hand: plates, straps, cords, claws. K is a Bits (below)
//   cuff(C, x): the cuff, on the sleeve and the wrist (character.js; the arms behind your guns are taken from there)
//   over: how much a ring on it has to clear
import * as THREE from 'three';
import { Net, add, sub, mul, nrm, len, dot, cross, cl, ss, rgb, sh, mx, hex, rim, bev } from './nets.js';
const PI = Math.PI;
const BRASS = 0xc9963e, GOLD = 0xe8b648, STEEL = 0x9aa0aa, IRON = 0x565c66, RUNE = 0x34c46a;

// ---- things made to lie on a hand (nets.js), with the hand's own surfaces
class Bits extends Net {
  constructor(H) { super(0.85); this.H = H; }
  // the skin of the back of the hand at u across (1 the index finger, -1 the little one) and v down it (0 the knuckles, 1 the wrist)
  back(u, v, lift = 0) {
    const H = this.H, n = H.kn.length - 1, q = cl((1 - u) / 2) * n, i = Math.min(n - 1, Math.floor(q)), K = add(H.kn[i], mul(sub(H.kn[i + 1], H.kn[i]), q - i)), over = u - cl(u, -1, 1), W = add(add(H.W, mul(H.X, cl(u, -1, 1) * 2.1)), mul(H.Y, 0.2));
    const p = add(add(K, mul(sub(W, K), v)), mul(H.X, over * H.hw)), hit = H.drop(add(p, mul(H.Z, 5.5)), mul(H.Z, -1), 11); if (!hit) return [add(p, mul(H.Z, lift)), H.Z]; return [add(hit[0], mul(hit[1], lift)), hit[1]];
  }
  // a finger at s along it: its middle, the way it runs, its back, its side, how thick it is
  at(c, s) { s = cl(s, 0, c.T); let i = 1; while (i < c.pts.length - 1 && c.cum[i] < s) i++; const f = (s - c.cum[i - 1]) / Math.max(1e-6, c.cum[i] - c.cum[i - 1]), g = (A) => add(A[i - 1], mul(sub(A[i], A[i - 1]), f)), t = nrm(g(c.dir)), o = nrm(sub(g(c.out), mul(t, dot(g(c.out), t)))); return { p: g(c.pts), t, o, b: cross(t, o), r: c.rad[i - 1] + (c.rad[i] - c.rad[i - 1]) * f }; }
  // the finger joints as lengths along it: [the first, the second, the tip]
  J(c) { return [c.J[0] * c.T, c.J[1] * c.T, c.T + c.rad[c.rad.length - 1]]; }
  // a patch on a finger from s0 to s1, am round to either side of its back (PI: all the way); lift(a, b), col(a, b): a -1..1
  // across, b 0..1 along. Its rim goes straight down into the hand, so its outline is clean whatever it lies on
  onFinger(k, c, s0, s1, am, lift, col, na = 8, nb = 5) {
    const amF = typeof am === 'function' ? am : () => am, full = typeof am === 'number' && am >= PI - 1e-3, ra = full ? (i) => i / na : rim(na), rb = rim(nb);
    this.net(k, na, nb, (a, b) => { const i = Math.round(a * na), j = Math.round(b * nb), v = rb(j), q = this.at(c, s0 + (s1 - s0) * v), x = ra(i) * 2 - 1, h = x * amF(v), d = add(mul(q.o, Math.cos(h)), mul(q.b, Math.sin(h))), e = (!full && (i === 0 || i === na)) || j === 0 || j === nb; return [add(q.p, mul(d, q.r + (e ? -0.24 : lift(x, v)))), col(x, v), d]; }, full);
  }
  // a patch on the back of the hand: map(a, b) -> [u, v], a from -1 to 1, b from 0 to 1
  onBack(k, map, lift, col, na = 10, nb = 6) { const ra = rim(na), rb = rim(nb); this.net(k, na, nb, (a, b) => { const i = Math.round(a * na), j = Math.round(b * nb), x = ra(i) * 2 - 1, y = rb(j), [u, v] = map(x, y), [p, n] = this.back(u, v, i === 0 || i === na || j === 0 || j === nb ? -0.24 : lift(x, y)); return [p, col(x, y), n]; }); }
  // the skin under a point p, looking in along -n
  skin(p, n, lift = 0) { const hit = this.H.drop(add(p, mul(n, 2)), mul(n, -1), 6); return hit ? [add(hit[0], mul(hit[1], lift)), hit[1]] : [p, n]; }
  // a buckle on the back of the hand at (u, v): a frame and its tongue
  buckle(u, v, w, h, col, k = 'm', lift = 0.34) { const [p, n] = this.back(u, v, lift); this.fix(p, () => { const X = nrm(sub(this.H.X, mul(n, dot(this.H.X, n)))), Y = cross(n, X); for (const [a, b, c, d] of [[0, h / 2, w, 0.34], [0, -h / 2, w, 0.34], [w / 2, 0, 0.34, h], [-w / 2, 0, 0.34, h]]) this.block(k, add(p, add(mul(X, a), mul(Y, b))), X, Y, n, [c, d, 0.42], col); this.block(k, add(p, mul(n, 0.1)), X, Y, n, [w * 0.7, 0.24, 0.3], sh(col, 0.86)); }); }
  // a strap across the back of the hand, from v0 to v1 down it
  strap(v0, v1, col, th = 0.26, u0 = -1.18, u1 = 1.18, tilt = 0) { const L = (v1 - v0) * this.H.L; void L; this.onBack('c', (x, b) => [u0 + (u1 - u0) * (x + 1) / 2, v0 + (v1 - v0) * b + tilt * x], (x, b) => th * (0.8 + 0.2 * Math.sin(PI * b)), (x, b) => (b < 0.16 || b > 0.84 ? sh(col, 0.72) : col), 16, 8); }
  // a row of stitches on the back of the hand along path(t) -> [u, v]
  stitch(path, n, col, lift = 0.1, l = 0.42) { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = path(t - 0.2 / n), b = path(t + 0.2 / n), [p, q] = this.back(...path(t), lift), [p0] = this.back(...a, lift), [p1] = this.back(...b, lift), Y = nrm(sub(p1, p0)), Yy = nrm(sub(Y, mul(q, dot(Y, q)))); this.dash(p, Yy, q, 0.18, l, 0.2, col); } }
  runes(p, X, Y, n, s, k, col = RUNE) { const was = this.on; this.on = p; for (const [a, b, c, d] of RUNES[k % RUNES.length]) { const P = (x, y) => add(p, add(add(mul(X, x * s), mul(Y, y * s)), mul(n, 0.06))), A = P(a, b), B = P(c, d), t = nrm(sub(B, A)); this.block('g', mul(add(A, B), 0.5), t, cross(n, t), n, [len(sub(B, A)) + s * 0.24, s * 0.26, 0.16], col, 0.3); } this.on = was; }
}
const RUNES = [[[-0.4, -1, -0.4, 1], [-0.4, 1, 0.5, 0.45], [-0.4, 0.3, 0.5, -0.25]], [[0, -1, 0, 1], [0, 0.6, 0.5, 0.2], [0.5, 0.2, 0, -0.2]], [[-0.45, -1, -0.45, 1], [0.45, -1, 0.45, 1], [-0.45, 0.45, 0.45, -0.2]], [[0, -1, 0, 1], [0, 1, -0.55, 0.4], [0, 1, 0.55, 0.4]],
  [[0, 0.95, 0.55, 0.1], [0.55, 0.1, 0, -0.45], [0, -0.45, -0.55, 0.1], [-0.55, 0.1, 0, 0.95], [0, -0.45, -0.5, -1], [0, -0.45, 0.5, -1]]];
const hash1 = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
const fingers = (K, thumb = false) => K.H.F.filter((c) => thumb || !c.thumb);
// plates down the backs of the fingers, one to a bone, each lapping over the next
const lames = (K, c1, c2, k = 'm', th = 0.3, am = 1.35, thumb = true) => { for (const c of fingers(K, thumb)) { const [a, b, t] = K.J(c), S = c.thumb ? [[a + 0.15, b - 0.25], [b + 0.05, t - 0.5]] : [[0.12, a - 0.28], [a + 0.12, b - 0.2], [b + 0.18, t - 0.35]];
  for (const [s0, s1] of S) K.onFinger(k, c, s0, s1, am, (x, q) => (th * (0.75 + 0.45 * (1 - q)) + 0.12 * Math.max(0, 1 - Math.abs(x) * 3)) * bev(Math.min((1 - Math.abs(x)) * 5, q * 7, (1 - q) * 7)), (x, q) => (q < 0.14 || q > 0.84 || Math.abs(x) > 0.9 ? c2 : c1), 10, 7); } };

// ---- the cuffs. C: { sl, wr, s, KIT } from character.js. On the sleeve y runs down to -43 at the wrist (stretched with the
// arm); on the wrist's own group it does not stretch, and the hand begins at -44
const cuffs = {
  ring: (C, g, k, P, col, mod) => C.KIT.clothRing(g, 'gcf' + k, P, true, typeof col === 'function' ? col : () => col, mod),
  tube: (C, g, k, P, col, mod) => C.KIT.clothRing(g, 'gct' + k, P, false, typeof col === 'function' ? col : () => col, mod),
};
// a band of slanting stripes round the arm between y0 and y1: its columns run along the stripes, so their edges are clean
const stripes = (C, g, k, y0, y1, r, n, tw, c1, c2) => { const m = new THREE.Mesh(C.KIT.cache('gst' + k, () => { const pos = [], col = [], idx = [], A = [rgb(c1), rgb(c2)], NR = 6; for (let j = 0; j < n * 2; j++) for (let q = 0; q <= 4; q++) for (let i = 0; i <= NR; i++) { const t = i / NR, a = ((j + q / 4) / (n * 2) + tw * t) * PI * 2, R = r(t), c = A[j % 2]; pos.push(Math.sin(a) * R, y0 + (y1 - y0) * t, Math.cos(a) * R * 0.92); col.push(c[0], c[1], c[2]); }
    for (let c = 0; c < n * 10 - 1; c++) { if (c % 5 === 4) continue; for (let i = 0; i < NR; i++) { const a = c * (NR + 1) + i, b = a + NR + 1; if (y1 > y0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G2.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G2.setIndex(idx); G2.computeVertexNormals(); return G2; }), C.KIT.matV(0xffffff)); g.add(m); };
// slabs of rock round the forearm, three rows of them, with a glowing skin under them
const crust = (C, g) => { const R = (y) => 9.9 + (y + 43) * 0.135, sq = 0.94, hot = new THREE.Mesh(C.KIT.cache('gmhot', () => { const pos = [], idx = [], N = 40; for (let i = 0; i <= N; i++) for (const y of [-42.6, -21.4]) { const a = i / N * PI * 2, r = R(y) + 0.9; pos.push(Math.sin(a) * r, y, Math.cos(a) * r * sq); } for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); return G; }), C.KIT.mat(0xff6200, 0.85)); g.add(hot);
  const m = new THREE.Mesh(C.KIT.cache('gmcrust', () => { const pos = [], col = [], ROCK = [0x3a333b, 0x2f2930, 0x443c45].map(rgb), tri = (P, c, k) => { for (const p of P) { pos.push(...p); col.push(c[0] * k, c[1] * k, c[2] * k); } }; let n = 0; const rows = [[-42.8, -36.4, 6], [-36.0, -29.0, 5], [-28.6, -20.8, 6]]; rows.forEach(([y0, y1, c], r) => { for (let i = 0; i < c; i++) { n++; const j = (q) => (hash1(n * 3.1 + q) - 0.5), a0 = (i + 0.045 + (r % 2) * 0.5) / c * PI * 2, a1 = (i + 0.955 + (r % 2) * 0.5) / c * PI * 2, up = 2.0 + 1.0 * hash1(n * 1.7), P = (a, y, l) => { const q = R(y) + l; return [Math.sin(a) * q, y, Math.cos(a) * q * sq]; }, E = [], S = 4; for (let q = 0; q <= S; q++) E.push([a0 + (a1 - a0) * q / S, y0 + 0.9 * j(q)]); for (let q = S; q >= 0; q--) E.push([a0 + (a1 - a0) * q / S, y1 + 0.9 * j(q + 9)]);
      const ca = (a0 + a1) / 2, cy = (y0 + y1) / 2, T = E.map(([a, y], q) => P(ca + (a - ca) * 0.86, cy + (y - cy) * 0.80, up + 0.5 * j(q + 20))), L = E.map(([a, y]) => P(a, y, 0.5)), M = [P(ca - (a1 - a0) * 0.18, cy, up + 0.7), P(ca + (a1 - a0) * 0.18, cy, up + 0.7)], cl0 = ROCK[n % 3]; for (let q = 0; q < E.length; q++) { const w = (q + 1) % E.length, mid = q < S / 2 || q >= E.length - 1 - S / 2 + 0 ? M[0] : q >= S / 2 && q < S + 1 + S / 2 ? M[1] : M[0], k = 0.90 + 0.24 * hash1(n * 5 + q); tri([mid, T[q], T[w]], cl0, k); tri([T[q], L[q], T[w]], cl0, k * 1.18); tri([L[q], L[w], T[w]], cl0, k * 1.18); } tri([M[0], T[S / 2], M[1]], cl0, 1); tri([M[1], T[S + 1 + S / 2], M[0]], cl0, 1.05); } });
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i)); G.computeVertexNormals(); return G; }), C.KIT.matV(0xffffff)); g.add(m); };
// a plain glove's end: snug at the wrist, opening a little over the sleeve, its edge turned
const plainCuff = (C, GL, c, edge, y0 = -35.4, r0 = 11.2, mod) => cuffs.tube(C, C.wr, [GL.id, y0, r0].join(':'), [[7, -49.2], [7.7, -48.6], [8.2, -46.8], [9.9, -43.8], [10.4, -40.6], [r0, y0 - 1.2], [r0 + 0.5, y0], [r0 - 0.3, y0 + 0.7], [r0 - 1.4, y0]], (t, ph, i) => (i >= 6 ? hex(edge) : hex(c)), mod);

export const GLOVES = {
  // work gloves: tan palms and fingertips, a strap with a buckle, three rows of stitching down the back
  leather: {
    paint: (T, x) => { const a = sh(x.a, 1.34), b = mx(x.a, x.b, 0.52); return T[0] ? (T[1] > 2.3 ? b : mx(a, b, ss(0.1, -0.2, T[2]))) : mx(a, b, ss(0.05, -0.25, T[2])); },
    bits(K, x) { for (const u of [-0.62, 0, 0.62]) { K.onBack('c', (q, b) => [u * (1 - 0.18 * b) + q * 0.085, 0.13 + 0.36 * b], (q, b) => 0.2 * bev(Math.min((1 - Math.abs(q)) * 2.2, b * 7, (1 - b) * 7)), () => sh(x.a, 1.1), 6, 8); K.stitch((t) => [u * (1 - 0.18 * t), 0.15 + 0.32 * t], 5, x.b, 0.17); }
      K.strap(0.6, 0.74, sh(x.a, 0.8), 0.3); K.buckle(0.12, 0.67, 1.9, 1.7, BRASS); for (const u of [-0.7, -0.45, 0.62, 0.86]) K.stitch((t) => [u, 0.665 + 0.001 * t], 1, x.b, 0.3, 0.3); },
    cuff(C, x) { plainCuff(C, C.GL, sh(x.a, 1.2), x.b); },
  },
  // for driving a coach: black kid with wine piping and a keyhole on the back, snapped at the wrist
  blackg: {
    paint: (T, x) => mx(sh(x.a, 1.45), sh(x.a, 1.1), ss(0.1, -0.3, T[2])),
    bits(K, x) { for (const u of [-0.64, 0.64]) { const P = []; for (let i = 0; i <= 10; i++) P.push(K.back(u * (1 - 0.24 * i / 10), 0.12 + 0.46 * i / 10, 0.03)[0]); K.cord('c', P, 0.15, x.b, 5); }
      for (const c of fingers(K)) { const [a, b] = K.J(c), P = []; for (let i = 0; i <= 10; i++) { const q = K.at(c, 1 + (b - 1.2) * i / 10); P.push(add(q.p, mul(q.o, q.r + 0.02))); } K.cord('c', P, 0.13, x.b, 5); void a; }
      const P = [], N = 22, at = (a) => [Math.sin(a) * (0.24 + 0.05 * Math.cos(a)), 0.4 - 0.15 * Math.cos(a)]; for (let i = 0; i < N; i++) P.push(K.back(...at((i / N) * PI * 2), 0.06)[0]); K.cord('c', P, 0.18, x.b, 5, true);
      K.net('c', 16, 4, (a, b) => { const [u, v] = at(a * PI * 2), [p, n] = K.back(u * b, 0.4 + (v - 0.4) * b, 0.07 - 0.06 * b); return [p, x.tone, n]; }, true);
      K.strap(0.61, 0.72, sh(x.a, 1.9), 0.24); const [p, n] = K.back(0.1, 0.665, 0.2); K.dome('m', p, n, 0.62, 0.42, BRASS, 12); K.hoop('m', p, n, 0.6, 0.1, sh(BRASS, 0.8), 12, 4); },
    cuff(C, x) { plainCuff(C, C.GL, sh(x.a, 1.3), x.b, -37, 10.9); },
  },
  // for handing round cards and cakes: white, three gold cords down the back, a fat rolled cuff with a gold button
  whiteg: {
    paint: (T, x) => mx(x.a, sh(x.a, 0.9), ss(0, -0.4, T[2])),
    bits(K, x) { for (const u of [-0.58, 0, 0.58]) { const P = []; for (let i = 0; i <= 8; i++) P.push(K.back(u * (1 - 0.3 * i / 8), 0.14 + 0.36 * i / 8, 0.09)[0]); K.cord('m', P, (t) => 0.2 * (1 - 0.35 * t), x.b, 6); const [p, n] = K.back(u, 0.13, 0.02); K.dome('m', p, n, 0.34, 0.36, x.b, 8); } },
    cuff(C, x) { const a = x.a; plainCuff(C, C.GL, sh(a, 0.96), a, -37, 10.9); cuffs.ring(C, C.wr, 'wh', [[8.6, -41.6], [11.4, -42], [13, -39.6], [12.8, -36.6], [11, -34.8], [9, -35.4]], (t, ph) => hex(sh(a, 0.94 + 0.06 * Math.cos(ph * 9))), (t, ph, i) => [i >= 1 && i <= 4 ? 0.3 * Math.cos(ph * 9) : 0, 0]);
      const g = C.KIT.grp(C.wr, C.s * 12.8, -38.4, 0); g.rotation.y = C.s * PI / 2; C.KIT.add(g, C.KIT.G.ball, x.b, 4.4, 4.4, 2.6, 0, 0, 0.4); C.KIT.add(g, C.KIT.G.tor, hex(sh(x.b, 0.8)), 4.4, 4.4, 5, 0, 0, 0.5); },
  },
  // laced up the back in black, with a black cuff turned down over the wrist
  redg: {
    paint: (T, x) => mx(x.a, sh(x.a, 0.7), ss(0, -0.35, T[2])),
    bits(K, x) { const k = sh(x.b, 1.7); K.onBack('c', (q, b) => [q * (0.1 + 0.14 * b), 0.2 + 0.56 * b], (q, b) => 0.08 - 0.12 * Math.max(Math.abs(q) ** 4, Math.abs(b * 2 - 1) ** 6), () => sh(x.a, 0.42), 6, 8); const E = [0.27, 0.4, 0.53, 0.66], U = (v) => 0.24 + 0.16 * (v - 0.2);
      for (let i = 0; i < E.length; i++) for (const s of [-1, 1]) { const [p, n] = K.back(s * U(E[i]), E[i], 0.02); K.hoop('m', p, n, 0.24, 0.1, GOLD, 10, 4); if (i < E.length - 1) { const P = []; for (let j = 0; j <= 6; j++) { const t = j / 6, v = E[i] + (E[i + 1] - E[i]) * t; P.push(K.back(s * (1 - 2 * t) * U(v), v, 0.12 + (s > 0 ? 0.24 : 0.02) * Math.sin(PI * t))[0]); } K.cord('c', P, 0.15, k, 5); } }
      for (const s of [-1, 1]) { const P = [], a = K.back(s * U(E[0]), E[0], 0.1), pts = [[0, 0.27], [0.42, 0.14], [0.66, 0.22], [0.42, 0.33], [0, 0.27]]; for (let i = 0; i <= 12; i++) { const t = i / 3, j = Math.min(3, Math.floor(t)), f = ss(0, 1, t - j), u = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, v = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f; P.push(K.back(s * u, v, 0.16)[0]); } void a; K.cord('c', P, 0.14, k, 5); }
      for (const c of fingers(K)) { const [, b] = K.J(c); for (let i = 0; i < 7; i++) { const q = K.at(c, 1 + (b - 1.1) * i / 6); K.dash(add(q.p, mul(q.o, q.r + 0.03)), q.t, q.o, 0.2, 0.46, 0.22, k); } } },
    cuff(C, x) { const k = hex(sh(x.b, 1.6)), r = hex(x.a); plainCuff(C, C.GL, sh(x.a, 0.9), x.a, -37, 10.9); cuffs.tube(C, C.wr, 'rd', [[8.6, -45.4], [9.4, -45.8], [11.6, -41], [14.2, -35.6], [14.9, -33.8], [14.3, -33.2], [11.8, -37]], (t, ph, i) => (i >= 6 ? r : i === 4 || i === 5 ? r : k), (t, ph, i) => [i >= 3 && i <= 5 ? 0.5 * Math.cos(ph * 7) : 0, i >= 3 && i <= 5 ? 0.9 * Math.cos(ph * 7) : 0]); },
  },
  // strips of linen wound round the hand and the lower half of each finger; the fingertips are bare
  wraps: {
    paint: (T, x) => (T[0] ? (T[1] > 1.12 ? x.tone : sh(x.a, 0.9)) : sh(x.a, 0.92)),
    bits(K, x) { const A = x.a, D = mx(x.b, 0x8a7a60, 0.25), strip = (w, th, f, na, nb, k = 0) => f(w, (q, b) => th * bev(Math.min(b, 1 - b) * 7), (q, b) => (b < 0.14 || b > 0.86 ? D : k % 2 ? sh(A, 0.95) : A), na, nb);
      for (const c of fingers(K, true)) { const [a, j] = K.J(c), e = c.thumb ? [a - 0.6, (a + j) / 2 + 0.2, j - 0.1] : [0.55, 1.75, 2.75, a + 0.28]; for (let i = 0; i < e.length - 1; i++) strip(0, 0.2 + 0.05 * i, (w, l, k2, na, nb) => K.onFinger('c', c, e[i] - 0.12, e[i + 1] + 0.16, PI, l, k2, na, nb), 12, 5, i); }
      const S = [[0.08, 0.3, 0.05], [0.27, 0.5, -0.05], [0.46, 0.7, 0.06], [0.66, 0.9, -0.03]]; S.forEach(([v0, v1, t], i) => strip(0, 0.2 + 0.03 * (i % 2), (w, l, k2) => K.onBack('c', (q, b) => [q * 1.22, v0 + (v1 - v0) * b + t * q], l, k2, 16, 6), 0, 0, i));
      strip(0, 0.34, (w, l, k2) => K.onBack('c', (q, b) => [0.95 - 1.3 * (q + 1) / 2 + (b - 0.5) * 0.28, 0.02 + 0.62 * (q + 1) / 2 + (b - 0.5) * 0.12], l, k2, 14, 6), 0, 0, 1); },
    cuff(C, x) { const D = hex(mx(x.b, 0x8a7a60, 0.25)), A = hex(x.a); [[-46.6, 8.2, 0.1], [-43.4, 8.9, -0.14], [-40, 9.6, 0.12], [-36.4, 10.3, -0.1]].forEach(([y, r, z], i) => { const g = C.KIT.grp(C.wr, 0, y, 0); g.rotation.z = z * C.s; g.rotation.x = z * 0.6; cuffs.ring(C, g, 'wr' + i, [[r - 1.4, -2.3], [r, -2.2], [r + 0.5, -1.4], [r + 0.6, 1.2], [r, 2.2], [r - 1.4, 2.3]], (t, ph, j) => (j === 1 || j === 4 ? D : A)); });
      C.KIT.sweepAB(C.wr, 'gwt' + C.s, [[C.s * 9.4, -38, 3], [C.s * 11.6, -43, 5], [C.s * 11, -50, 6.4], [C.s * 12.2, -56, 5.4]], (t) => [0.5, 2.1 - 0.5 * t], (t) => (t > 0.9 ? D : A), -1e9, 0.3); },
  },
  // bare hands and a strong man's wrists: studded leather down the forearm, a flap of it held by a ring round the middle finger
  bracers: {
    paint: (T, x) => x.tone,
    bits(K, x) { const A = sh(x.a, 1.15), D = sh(x.a, 0.7); K.onBack('c', (q, b) => [0.18 * (1 - b) + q * (0.1 + 0.86 * b ** 1.3), 0.06 + 0.86 * b], (q, b) => 0.24 + 0.05 * Math.sin(PI * b), (q, b) => (Math.abs(q) > 0.86 || b < 0.05 ? D : A), 12, 9); for (const s of [-1, 1]) K.stitch((t) => [0.18 * (1 - t) + s * (0.1 + 0.86 * t ** 1.3) * 0.72, 0.14 + 0.72 * t], 6, x.b, 0.3, 0.4);
      const c = fingers(K)[1]; K.onFinger('c', c, 0.8, 1.75, PI, () => 0.2, (q, b) => (b < 0.1 || b > 0.9 ? D : A), 14, 4); for (const v of [0.34, 0.56]) { const [p, n] = K.back(0.18 * (1 - v), v, 0.24); K.dome('m', p, n, 0.42, 0.36, x.b, 9, 3); } K.strap(0.72, 0.84, D, 0.34); },
    cuff(C, x) { const A = hex(sh(x.a, 1.12)), D = hex(sh(x.a, 0.66)), k = C.KIT; k.clothRing(C.sl, 'gbr', [[7.4, -47.6], [8.2, -47], [9.9, -43.4], [10.4, -40], [11, -34], [11.8, -28], [12.5, -23.6], [12.3, -22.4], [11, -22.6]], false, () => A); for (const [y, r] of [[-41.4, 10.5], [-24.2, 12.5]]) cuffs.ring(C, C.sl, 'gbe' + y, [[r - 1, y - 1.5], [r + 0.5, y - 1.3], [r + 0.9, y], [r + 0.5, y + 1.3], [r - 1, y + 1.5]], D);
      for (const [y, r] of [[-36.6, 10.9], [-29.4, 11.8]]) for (let i = 0; i < 11; i++) { const a = ((i + (y < -30 ? 0 : 0.5)) / 11) * PI * 2; k.add(C.sl, k.G.ball, x.b, 2.7, 2.7, 2.7, Math.sin(a) * r, y, Math.cos(a) * r * 0.92); } for (let i = 0; i < 4; i++) { const y = -38.6 + i * 4, r = 11 + i * 0.5, g = k.grp(C.sl, -C.s * r * 0.98, y, 0); g.rotation.y = -C.s * PI / 2; for (const e of [-0.5, 0.5]) { const m = k.rbox(g, 0xe0c890, 5.4, 1, 1, 0, 0, 0.5, 0.4); m.rotation.z = e; } } },
  },
  // the rubber kind, up to the elbow: ribbed, with a rolled edge, a band of warning stripes and grips on the fingers
  hazg: {
    paint: (T, x) => mx(x.a, mx(x.a, 0xa86a08, 0.42), ss(0.05, -0.35, T[2])),
    bits(K, x) { const k = sh(x.b, 1.8); for (const c of fingers(K)) { const [a, b, t] = K.J(c); for (const [s0, n] of [[(a + b) / 2, 1], [(b + t) / 2 - 0.3, 1]]) for (let i = 0; i < n; i++) K.onFinger('c', c, s0 - 0.42, s0 + 0.42, 0.62, (q, v) => 0.16 * bev(Math.min(1 - Math.abs(q), v * 2, 2 - v * 2) * 3), () => k, 6, 4); for (const s of [0.8, a + 0.02, b + 0.02]) { const q = K.at(c, s), P = []; for (let i = 0; i < 14; i++) { const h = (i / 14) * PI * 2; P.push(add(q.p, mul(add(mul(q.o, Math.cos(h)), mul(q.b, Math.sin(h))), q.r + 0.01))); } K.cord('c', P, 0.12, sh(x.a, 0.86), 5, true); } }
      for (const v of [0.24, 0.36, 0.48]) K.onBack('c', (q, b) => [q * (0.72 - 0.35 * (v - 0.24)), v + 0.055 * b - 0.05 * q * q], (q, b) => 0.18 * Math.sqrt(cl(Math.min((1 - Math.abs(q)) * 4, b * 3, 3 - b * 3))) - 0.05, () => k, 12, 4); },
    cuff(C, x) { const Y = hex(x.a), Yd = hex(sh(x.a, 0.86)), k = hex(sh(x.b, 1.6)); cuffs.tube(C, C.wr, 'hz', [[7.4, -48.8], [8.2, -48.4], [8.5, -46.6], [9.2, -45.4], [8.8, -44.2], [9.6, -43], [9.2, -41.8], [10.1, -40.6]], (t, ph, i) => (i % 2 ? Y : Yd));
      C.KIT.clothRing(C.sl, 'ghz', [[10.1, -41.6], [10.7, -39.6], [10.9, -36], [11.2, -31], [11.7, -26], [11.9, -24]], false, () => Y); stripes(C, C.sl, 'hz', -38.4, -29.6, (t) => 11.15 + 0.62 * t, 7, 0.16, k, Y);
      cuffs.ring(C, C.sl, 'hzr', [[11, -25.4], [12.6, -25.6], [13.3, -24], [12.6, -22.4], [11, -22.6]], k); },
  },
  // a skeleton's hand laid over a dark glove, bone by bone
  boneg: {
    paint: (T, x) => sh(x.b, T[2] > 0 ? 1.1 : 0.9),
    bits(K, x) { const B = x.a, W = (t) => 0.5 + 0.5 * Math.pow(Math.abs(t * 2 - 1), 2.6), col = (q, b) => sh(B, 0.86 + 0.16 * (1 - q * q)); for (const c of fingers(K, true)) { const [a, b, t] = K.J(c), S = c.thumb ? [[a - 2.3, a - 0.12], [a + 0.12, b - 0.12], [b + 0.12, t - 0.35]] : [[0.55, a - 0.14], [a + 0.14, b - 0.13], [b + 0.13, t - 0.35]];
        S.forEach(([s0, s1], i) => { const last = i === 2; K.onFinger('c', c, s0, s1, (v) => (last ? 0.72 * (1 - 0.55 * v) : 0.74 * W(v)) + 0.02, (q, v) => 0.44 * Math.sqrt(cl(1.02 - q * q)) * Math.sqrt(cl(0.12 + Math.min(v, 1 - v) * 9)), col, 8, 9); }); }
      for (const u of [0.92, 0.3, -0.33, -0.93]) K.onBack('c', (q, b) => [u * (1 - 0.42 * b) + q * 0.13 * W(b), 0.1 + 0.42 * b], (q, b) => 0.46 * Math.sqrt(cl(1.02 - q * q)) * Math.sqrt(cl(0.12 + Math.min(b, 1 - b) * 10)), col, 8, 9);
      for (const [u, v, r] of [[0.42, 0.6, 0.62], [0.05, 0.58, 0.56], [-0.34, 0.6, 0.6], [0.22, 0.7, 0.6], [-0.14, 0.7, 0.58]]) { const [p, n] = K.back(u, v, -0.05); K.dome('c', p, n, r, 0.42, B, 9, 3); } },
    cuff(C, x) { const D = hex(sh(x.b, 1.15)), B = hex(x.a); plainCuff(C, C.GL, sh(x.b, 1), x.b, -36, 11); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2, g = C.KIT.grp(C.wr, Math.sin(a) * 11.4, -37.6, Math.cos(a) * 10.5); g.rotation.y = a; const m = C.KIT.add(g, C.KIT.G.cone, B, 3.2, 6, 2.2, 0, 2.6, 0.2); m.rotation.x = 0.16; C.KIT.add(g, C.KIT.G.ball, B, 3.6, 2.4, 2.6, 0, -0.6, 0.2); } void D; },
  },
  // gold all over, sewn in cream: a great stone on the back with a garland round it, a frill at the wrist
  goldg: {
    paint: (T, x) => mx(x.a, 0xb87a1c, 0.55 * ss(0, -0.5, T[2])), metal: 0.55,
    bits(K, x) { const W = x.b, [p, n] = K.back(0, 0.38, 0.05), X = nrm(sub(K.H.X, mul(n, dot(K.H.X, n)))), Y = cross(n, X); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2, d = add(mul(X, Math.cos(a)), mul(Y, Math.sin(a))); K.block('c', add(p, add(mul(d, 1.62), mul(n, 0.02))), d, cross(n, d), n, [1.1, 0.72, 0.34], W, 0.9); }
      K.hoop('m', add(p, mul(n, 0.2)), n, 1.12, 0.24, sh(GOLD, 1.06), 18, 6); K.dome('c', add(p, mul(n, 0.16)), n, 1.04, 0.78, (b) => mx(0xb8161e, 0xff7a6a, b * b * 0.7), 14, 4);
      for (const u of [0.95, 0.33, -0.33, -0.95]) { const P = []; for (let i = 0; i <= 7; i++) { const t = i / 7; P.push(K.back(u * (0.34 + 0.6 * t) + 0.08 * Math.sin(t * PI) * Math.sign(u), 0.28 - 0.2 * t, 0.07)[0]); } K.cord('c', P, 0.14, W, 5); }
      for (const c of fingers(K, true)) { const [a, b, t] = K.J(c), hoopAt = (s, r, col, k) => { const q = K.at(c, s), P = []; for (let i = 0; i < 14; i++) { const h = (i / 14) * PI * 2; P.push(add(q.p, mul(add(mul(q.o, Math.cos(h)), mul(q.b, Math.sin(h))), q.r + 0.05))); } K.cord(k, P, r, col, 5, true); }; if (!c.thumb) { hoopAt(0.78, 0.18, W, 'c'); const q = K.at(c, (0.8 + a) / 2), g = add(q.p, mul(q.o, q.r)); K.block('c', g, nrm(add(q.t, q.b)), nrm(sub(q.t, q.b)), q.o, [0.62, 0.62, 0.34], W, 0.5); } hoopAt(b + 0.32, 0.16, W, 'c'); void t; } },
    cuff(C, x) { const W = x.b; plainCuff(C, C.GL, x.a, x.a, -37, 10.9); cuffs.tube(C, C.wr, 'gdf', [[8.8, -40.4], [11.2, -41], [14.4, -39], [15, -36.6], [12, -36.8], [9.6, -36]], (t, ph, i) => hex(sh(W, i >= 1 && i <= 3 ? 0.86 + 0.14 * Math.cos(ph * 15) : 0.9)), (t, ph, i) => [i >= 1 && i <= 3 ? 0.9 * Math.cos(ph * 15) : 0, i === 2 || i === 3 ? 0.7 * Math.sin(ph * 15) : 0]);
      cuffs.ring(C, C.wr, 'gdb', [[9.4, -36.4], [11.6, -36.6], [12.2, -35], [11.6, -33.4], [9.4, -33.6]], x.a); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; C.KIT.add(C.wr, C.KIT.G.ball, W, 2.3, 2.3, 2.3, Math.sin(a) * 12.1, -35, Math.cos(a) * 12.1 * 0.92); } },
  },
  // plate: a lame to every finger bone, a ridged back plate, domes over the knuckles, a flared bell down the forearm
  gauntlets: {
    over: 0.3,
    paint: (T, x) => sh(x.b, T[2] > 0 ? 0.95 : 1.1),
    bits(K, x) { const A = sh(x.a, 1.12), D = sh(x.a, 0.78); lames(K, A, D);
      K.onBack('m', (q, b) => [q * (1.12 - 0.2 * b), 0.15 + 0.5 * b + 0.03 * q * q], (q, b) => (0.42 + 0.3 * Math.max(0, 1 - Math.abs(q) * 5)) * Math.sqrt(cl(Math.min((1 - Math.abs(q)) * 6, b * 8, (1 - b) * 8))) - 0.06, (q, b) => (b < 0.1 || b > 0.9 || Math.abs(q) > 0.92 ? D : A), 18, 9);
      K.onBack('m', (q, b) => [q * (0.98 - 0.12 * b), 0.62 + 0.18 * b], (q, b) => 0.46 * bev(Math.min((1 - Math.abs(q)) * 6, b * 5, (1 - b) * 5)), (q, b) => (b < 0.16 || b > 0.84 ? D : sh(x.a, 1.02)), 16, 6);
      for (const [u, v] of [[0.86, 0.24], [-0.86, 0.24], [0.74, 0.56], [-0.74, 0.56]]) { const [p, n] = K.back(u, v, 0.32); K.dome('m', p, n, 0.24, 0.22, sh(x.a, 1.25), 8, 3); } },
    cuff(C, x) { const A = hex(sh(x.a, 1.08)), D = hex(sh(x.a, 0.76)), k = C.KIT; cuffs.tube(C, C.wr, 'gp', [[7.6, -49], [8.6, -48.8], [8.9, -47], [9.5, -46.6], [9.2, -44.6], [9.9, -44.2], [9.7, -42]], (t, ph, i) => (i % 2 ? A : D));
      k.clothRing(C.sl, 'gpb' + C.s, [[9.8, -43], [10.4, -40], [11.2, -35], [12.6, -29], [14.4, -24.4], [15.2, -23], [15, -21.8], [14, -22], [12.4, -26]], false, (t, ph, i) => (i >= 5 ? D : Math.abs(Math.sin(ph / 2)) > 0.985 ? A : A), (t, ph, i) => [i >= 2 && i <= 6 ? 0.9 * Math.max(0, Math.cos(ph - C.s * PI / 2)) ** 8 : 0, 0]);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; k.add(C.sl, k.G.ball, hex(sh(x.a, 1.25)), 1.9, 1.9, 1.9, Math.sin(a) * 13.9, -26, Math.cos(a) * 13.9 * 0.92); } cuffs.ring(C, C.sl, 'gps', [[10.6, -37.6], [12, -37.4], [12.3, -35.8], [11.8, -34.2], [10.8, -34.2]], hex(x.b)); { const g = k.grp(C.sl, C.s * 12, -35.8, 0); g.rotation.y = C.s * PI / 2; for (const [w, h, a, b] of [[5.4, 1.1, 0, 2], [5.4, 1.1, 0, -2], [1.1, 5, -2.4, 0], [1.1, 5, 2.4, 0]]) k.rbox(g, 0xc9a43a, w, h, 1.4, a, b, 0.3, 0.4); } },
  },
  // (NOTES 608) a crab has left its armor on the beach: shells down the fingers, its back with the bumps and the pale spots across the hand, thorns on the knuckles, a collar with teeth round the wrist
  shellg: {
    over: 0.3,
    paint: (T, x) => sh(0x54302c, T[2] > 0 ? 0.86 : 1.06),   /* dark leather under the shells: in cream it read as a bare hand from where the player looks */
    bits(K, x) { const A = sh(x.a, 1.06), D = mx(x.b, 0xffffff, 0.12), DK = sh(x.a, 0.72), P = mx(x.a, 0xfff0d0, 0.72); lames(K, A, D, 'c', 0.44, 1.4);
      for (const c of fingers(K)) { const [a, b] = K.J(c); for (const [s, r] of [[a - 0.05, 0.62], [b, 0.46]]) { const q = K.at(c, s), p = add(q.p, mul(q.o, q.r + 0.30)); K.fix(p, () => K.net('c', 9, 4, (u, v) => { const h = u * PI * 2, k = r * (1 - v) ** 0.8, d = add(mul(q.t, Math.cos(h) * k), mul(q.b, Math.sin(h) * k)); return [add(add(p, d), mul(q.o, 1.15 * r * 1.9 * v)), v > 0.55 ? D : DK, nrm(add(d, mul(q.o, 0.5)))]; }, true)); } }      // a thorn on every joint
      const bump = (q, b) => 0.5 * Math.exp(-(((q - 0.42) / 0.3) ** 2 + ((b - 0.34) / 0.26) ** 2)) + 0.5 * Math.exp(-(((q + 0.42) / 0.3) ** 2 + ((b - 0.34) / 0.26) ** 2)) + 0.42 * Math.exp(-((q / 0.34) ** 2 + ((b - 0.72) / 0.24) ** 2)), SPOT = [[0.42, 0.34, 0.85], [-0.42, 0.34, 0.8], [0, 0.72, 0.9], [0.74, 0.62, 0.5], [-0.74, 0.62, 0.45], [0.02, 0.16, 0.5], [0.3, 0.60, 0.36], [-0.34, 0.66, 0.34]];
      K.onBack('c', (q, b) => [q * (1.16 - 0.22 * b * b) * (1 - 0.10 * Math.max(0, 0.2 - b) * 5), 0.10 + 0.74 * b], (q, b) => (0.34 + bump(q, b)) * Math.sqrt(cl(Math.min((1 - Math.abs(q)) * 6, b * 9, (1 - b) * 8))) - 0.05, (q, b) => (b < 0.07 || b > 0.93 || Math.abs(q) > 0.94 ? D : sh(A, 0.9 + 0.3 * bump(q, b))), 22, 14); for (const [q, b, r] of SPOT) { const [p, n] = K.back(q * (1.16 - 0.22 * b * b), 0.10 + 0.74 * b, 0.30 + bump(q, b)); K.fix(p, () => K.dome('c', p, n, r, 0.16, P, 11, 2)); } },
    cuff(C, x) { const A = hex(sh(x.a, 1.02)), D = hex(mx(x.b, 0xffffff, 0.12)), P = hex(mx(x.a, 0xfff0d0, 0.7)), k = C.KIT; cuffs.tube(C, C.wr, 'shw', [[7.5, -49], [8.7, -48.8], [9.2, -46.8], [9.7, -46.4], [9.3, -44.4], [10, -43.9], [9.8, -42]], (t, ph, i) => (i % 2 ? A : D));
      k.clothRing(C.sl, 'shc' + C.s, [[9.9, -43], [10.8, -40], [12.2, -35], [13.4, -30], [14.6, -25.6], [15.4, -23.6], [15, -22.2], [13.8, -22.6], [12.2, -26]], false, (t, ph, i) => (i >= 5 ? D : A), (t, ph, i) => [i >= 1 && i <= 4 ? 0.7 * Math.cos(ph * 9) : 0, i >= 5 && i <= 6 ? 2.2 * Math.max(0, Math.cos(ph * 9)) ** 3 : 0]); for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * PI * 2 + (i % 2 ? 0 : 0.17), y = i % 2 ? -36.4 : -29.6, r = i % 2 ? 12.15 : 14.0, g = k.grp(C.sl, Math.sin(a) * r, y, Math.cos(a) * r * 0.92), d = i % 2 ? 2.5 : 4; g.rotation.y = a; g.rotation.x = -0.2; k.add(g, k.G.ball, P, d, d * 1.1, 0.9, 0, 0, 0); } },
  },
  // knitted: rolls of thick yarn round every finger, cream tips and a cream star, a cuff folded over
  woolg: {
    over: 0.16,
    paint: (T, x) => (T[0] && T[1] > 2.02 ? sh(x.b, 0.92) : sh(x.a, T[2] > -0.2 ? 0.95 : 0.8)),
    bits(K, x) { const A = sh(x.a, 1.12), W = x.b; for (const c of fingers(K, true)) { const [a, b, t] = K.J(c), s0 = c.thumb ? a - 1.5 : 0.7, n = Math.round((t - 0.75 - s0) / 0.8); for (let i = 0; i < n; i++) { const s = s0 + (i + 0.5) * (t - 0.75 - s0) / n, q = K.at(c, s), P = []; for (let j = 0; j < 12; j++) { const h = (j / 12) * PI * 2; P.push(add(q.p, mul(add(mul(q.o, Math.cos(h)), mul(q.b, Math.sin(h))), q.r - 0.1))); } K.cord('c', P, 0.42, s > b - 0.25 ? W : i % 2 ? sh(A, 0.9) : A, 6, true); } }
      for (let i = 0; i < 9; i++) { const u = -0.96 + i * 0.24, P = []; for (let j = 0; j <= 9; j++) { const t = j / 9; P.push(K.back(u * (1 - 0.32 * t), 0.1 + 0.62 * t, -0.04)[0]); } K.cord('c', P, 0.34, i % 2 ? sh(A, 0.93) : A, 5); }
      const [p, n] = K.back(0, 0.36, 0.3), X = nrm(sub(K.H.X, mul(n, dot(K.H.X, n)))), Y = cross(n, X); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + PI / 6, d = add(mul(X, Math.cos(a)), mul(Y, Math.sin(a))), f = cross(n, d); K.block('c', add(p, mul(d, 0.85)), d, f, n, [1.7, 0.34, 0.3], W, 0.6); for (const s of [-1, 1]) K.block('c', add(p, add(mul(d, 1.25), mul(f, 0.26 * s))), nrm(add(d, mul(f, s))), nrm(sub(f, mul(d, s))), n, [0.72, 0.26, 0.28], W, 0.6); } },
    cuff(C, x) { const A = sh(x.a, 1.08), W = x.b, rib = (n, d) => (t, ph, i) => [i >= 1 && i <= 4 ? d * Math.cos(ph * n) : 0, 0]; cuffs.tube(C, C.wr, 'wl', [[7, -49], [8, -48.8], [8.6, -46], [9.2, -43], [9.8, -40]], (t, ph) => hex(sh(A, 0.88 + 0.12 * Math.cos(ph * 18))), (t, ph) => [0.35 * Math.cos(ph * 18), 0]);
      cuffs.ring(C, C.wr, 'wlf', [[9, -43.6], [11.6, -44], [12.5, -42.6], [12.7, -40.4], [12.7, -36.4], [12.5, -34.2], [11.6, -32.8], [9, -33.2]], (t, ph, i) => hex(sh(i === 3 || i === 4 ? W : A, 0.86 + 0.14 * Math.cos(ph * 20))), (t, ph, i) => [i >= 1 && i <= 6 ? 0.34 * Math.cos(ph * 20) : 0, 0]); },
  },
  // for the forge: thick hide with scorched fingertips, brass over the knuckles, a toothed wheel riveted to the back
  smithg: {
    over: 0.3, metal: 0,
    paint: (T, x) => { const a = sh(x.a, 1.05), d = sh(x.a, 0.62); return T[0] ? mx(mx(a, d, 0.55 * ss(0.05, -0.3, T[2])), 0x2a1a12, 0.75 * ss(2.1, 2.75, T[1])) : mx(a, d, 0.55 * ss(0, -0.3, T[2])); },
    bits(K, x) { const B = BRASS; for (const c of fingers(K)) { const [a] = K.J(c); K.onFinger('m', c, 0.8, a - 0.25, 1.2, (q, b) => 0.36 * bev(Math.min((1 - Math.abs(q)) * 5, b * 6, (1 - b) * 6)), (q, b) => (Math.abs(q) > 0.86 || b < 0.14 || b > 0.86 ? sh(B, 0.76) : sh(B, 1.06)), 10, 7); for (const s of [-0.62, 0.62]) { const q = K.at(c, (0.8 + a - 0.25) / 2), d = add(mul(q.o, Math.cos(s)), mul(q.b, Math.sin(s))); K.dome('m', add(q.p, mul(d, q.r + 0.26)), d, 0.2, 0.18, sh(B, 1.2), 7, 2); } }
      const [p, n] = K.back(0, 0.38, 0.12), X = nrm(sub(K.H.X, mul(n, dot(K.H.X, n)))), Y = cross(n, X); K.hoop('m', add(p, mul(n, 0.12)), n, 1.32, 0.34, B, 20, 6); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2, d = add(mul(X, Math.cos(a)), mul(Y, Math.sin(a))); K.block('m', add(p, add(mul(d, 1.82), mul(n, 0.12))), d, cross(n, d), n, [0.7, 0.66, 0.5], B, 0.4); } for (let i = 0; i < 2; i++) { const a = i * PI / 2 + 0.4, d = add(mul(X, Math.cos(a)), mul(Y, Math.sin(a))); K.block('m', add(p, mul(n, 0.12)), d, cross(n, d), n, [2.5, 0.36, 0.34], sh(B, 0.85), 0.5); } K.dome('c', add(p, mul(n, 0.2)), n, 0.52, 0.44, 0x9a2a1a, 10, 3);
      K.strap(0.66, 0.8, sh(x.a, 0.66), 0.28); for (const u of [-0.8, -0.4, 0.4, 0.8]) { const [q, m] = K.back(u, 0.73, 0.2); K.dome('m', q, m, 0.26, 0.2, B, 8, 2); } },
    cuff(C, x) { const A = hex(x.a), D = hex(sh(x.a, 0.66)), k = C.KIT; plainCuff(C, C.GL, x.a, x.a, -37, 10.9); k.clothRing(C.sl, 'gsm', [[9.9, -42.6], [10.5, -38], [11.3, -32], [12.2, -26], [12.8, -22.6], [12.7, -21.4], [11.4, -21.6]], false, (t, ph, i) => (i >= 4 ? BRASS : A)); for (const y of [-26.6, -33.6]) { cuffs.ring(C, C.sl, 'gss' + y, [[10.6, y - 1.8], [12.1 + (y + 33.6) * 0.09, y - 1.6], [12.6 + (y + 33.6) * 0.09, y], [12.1 + (y + 33.6) * 0.09, y + 1.6], [10.6, y + 1.8]], D); const g = k.grp(C.sl, C.s * (12.5 + (y + 33.6) * 0.09), y, 0); g.rotation.y = C.s * PI / 2; for (const [w, h, a, b] of [[5.6, 1.1, 0, 2.1], [5.6, 1.1, 0, -2.1], [1.1, 5.2, -2.5, 0], [1.1, 5.2, 2.5, 0]]) k.rbox(g, BRASS, w, h, 1.4, a, b, 0.2, 0.4); } },
  },
  // the Runed set's: bronze-edged iron, a sign on every knuckle and one on the back, lit
  runeg: {
    over: 0.32,
    paint: (T, x) => sh(0x3a332e, T[2] > 0 ? 1.1 : 0.95),
    bits(K, x) { const A = sh(x.a, 1.08), B = x.b; lames(K, A, B, 'm', 0.32, 1.3); K.onBack('m', (q, b) => [q * (1.14 - 0.5 * b * b), 0.12 + 0.62 * b + 0.05 * (1 - Math.abs(q)) * (b > 0.5 ? 1 : 0)], (q, b) => (0.44 + 0.22 * (1 - q * q)) * Math.sqrt(cl(Math.min((1 - Math.abs(q)) * 6, b * 9, (1 - b) * 9))) - 0.06, (q, b) => (b < 0.12 || b > 0.88 || Math.abs(q) > 0.86 ? B : A), 18, 10);
      const [p, n] = K.back(0, 0.38, 0.62), X = nrm(sub(K.H.X, mul(n, dot(K.H.X, n)))), Y = mul(cross(n, X), dot(cross(n, X), K.H.Y) < 0 ? -1 : 1); K.runes(p, X, Y, n, 1.12, 4); fingers(K).forEach((c, i) => { const [a] = K.J(c), q = K.at(c, (0.75 + a - 0.28) / 2); K.runes(add(q.p, mul(q.o, q.r + 0.4)), q.b, mul(q.t, -1), q.o, 0.42, i); }); for (const u of [-0.8, 0.8]) { const [q, m] = K.back(u, 0.22, 0.4); K.dome('m', q, m, 0.3, 0.26, B, 8, 3); } },
    cuff(C, x) { const A = hex(x.a), B = x.b, k = C.KIT; cuffs.tube(C, C.wr, 'gr', [[7.6, -49], [8.7, -48.8], [9, -46.8], [9.7, -46.4], [9.5, -43.4], [10, -42]], (t, ph, i) => (i === 1 || i === 3 ? B : A)); k.clothRing(C.sl, 'grb' + C.s, [[9.9, -43], [10.6, -38], [11.6, -31], [13, -25], [13.8, -21.4], [13.6, -20.2], [12.2, -20.6]], false, (t, ph, i) => (i >= 4 ? B : A), (t, ph, i) => [i >= 1 && i <= 5 ? 1.5 * Math.max(0, Math.cos(ph - C.s * PI / 2)) ** 5 : 0, i >= 4 ? 2.4 * Math.max(0, Math.cos(ph - C.s * PI / 2)) ** 5 : 0]); for (const y of [-41, -24.6]) cuffs.ring(C, C.sl, 'grr' + y, y < -30 ? [[9.8, -42.4], [11.3, -42.2], [11.7, -41], [11.3, -39.8], [10, -39.8]] : [[12.2, -26], [13.8, -25.8], [14.2, -24.6], [13.9, -23.4], [12.4, -23.4]], B); },
  },
  // the jeweler's: green velvet, gold piping, a stone on every knuckle
  jeweler: {
    over: 0.1,
    paint: (T, x) => mx(sh(x.a, 1.2), sh(x.a, 0.72), ss(0.1, -0.3, T[2])),
    bits(K, x) { const B = x.b, S = [0xd01a28, 0x2a8ad0, 0xf0a020, 0x9ae04a], stone = (p, n, r, col, k = 1) => { K.hoop('m', p, n, r, r * 0.26, B, 14, 5); K.dome('c', add(p, mul(n, 0.02)), n, r * 0.94, r * 0.72 * k, (b) => mx(col, 0xffffff, 0.45 * b * b), 12, 4); };
      fingers(K).forEach((c, i) => { const q = K.at(c, 0.7), n = nrm(add(q.o, mul(q.t, -0.75))); stone(add(q.p, mul(n, q.r + 0.04)), n, 0.58, S[i]); const [a, b] = K.J(c), P = []; for (let j = 0; j <= 8; j++) { const w = K.at(c, 1.5 + (b + 0.4 - 1.5) * j / 8); P.push(add(w.p, mul(w.o, w.r + 0.02))); } K.cord('m', P, 0.12, B, 5); void a; });
      const [p, n] = K.back(0, 0.4, 0.05); stone(p, n, 1.3, S[0], 0.9); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, [X, Y] = K.side(n), d = add(mul(X, Math.cos(a)), mul(Y, Math.sin(a))); K.dome('c', add(p, add(mul(d, 1.92), mul(n, 0.02))), n, 0.26, 0.26, 0xfaf4e6, 7, 2); }
      for (const u of [0.95, 0.33, -0.33, -0.95]) { const P = []; for (let i = 0; i <= 6; i++) { const t = i / 6; P.push(K.back(u * (0.42 + 0.54 * t), 0.28 - 0.18 * t, 0.05)[0]); } K.cord('m', P, 0.13, B, 5); } },
    cuff(C, x) { const A = hex(sh(x.a, 1.2)), B = x.b, k = C.KIT; plainCuff(C, C.GL, sh(x.a, 1.1), x.a, -37, 10.9); k.clothRing(C.sl, 'gjw', [[9.9, -42.6], [10.4, -38], [11, -31], [11.8, -25], [12.4, -22]], false, (t, ph) => hex(sh(x.a, 1.12 + 0.1 * Math.cos(ph * 10))), (t, ph, i) => [0.22 * Math.cos(ph * 10), 0]); cuffs.ring(C, C.sl, 'gjb', [[11.4, -24.4], [13, -24.2], [13.6, -22.6], [13, -21], [11.4, -21]], B); cuffs.ring(C, C.sl, 'gjc', [[9.8, -42.2], [11, -42], [11.5, -40.8], [11, -39.6], [9.9, -39.6]], B); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; k.add(C.sl, k.G.ball, 0xfaf4e6, 2.4, 2.4, 2.4, Math.sin(a) * 13.5, -22.6, Math.cos(a) * 13.5 * 0.92); } const g = k.grp(C.sl, C.s * 11.2, -31.6, 0); g.rotation.y = C.s * PI / 2; k.add(g, k.G.cyl, B, 7.6, 1.8, 7.6, 0, 0, 0.3).rotation.x = PI / 2; k.add(g, k.G.ball, 0x3a9ae0, 5.6, 5.6, 3.6, 0, 0, 1.4); void A; },
  },
  // (NOTES 583) Magma Plate's: slabs of black rock on every bone and knuckle, and the fire they float on
  magmag: {
    over: 0.36,
    paint: (T) => sh(0x2b262c, T[2] > 0 ? 1.12 : 0.92),
    bits(K, x) { const R = [0x3a333b, 0x2f2930, 0x443c45], F = 0xff6200, rk = (i, q, b) => sh(R[i % 3], 0.92 + 0.22 * Math.abs(Math.sin(i * 7.1 + Math.round(q * 1.4) * 2.3 + Math.round(b * 2) * 1.7))), ed = (q, b, k = 5) => cl(Math.min((1 - Math.abs(q)) * k, b * k * 1.6, (1 - b) * k * 1.6)); void x;
      K.onBack('g', (q, b) => [q * (1.12 - 0.34 * b), 0.05 + 0.80 * b], () => 0.12, () => F, 16, 8); let n = 0; for (const c of fingers(K, true)) { const [a, b, t] = K.J(c); K.onFinger('g', c, c.thumb ? a : 0.15, t - 0.45, 1.34, () => 0.09, () => F, 8, 8); for (const [s0, s1] of c.thumb ? [[a + 0.15, b - 0.2], [b + 0.15, t - 0.42]] : [[0.62, a - 0.18], [a + 0.18, b - 0.16], [b + 0.16, t - 0.40]]) { const i = ++n; K.onFinger('c', c, s0, s1, (v) => 1.08 - 0.10 * Math.abs(v - 0.5) * 2, (q, v) => (0.30 + 0.16 * hash1(i) + 0.16 * Math.max(0, 1 - Math.abs(q + 0.3 * (hash1(i + 4) - 0.5)) * 2)) * ed(q, v), (q, v) => rk(i, q, v), 8, 5); } }
      for (const [v0, v1, L] of [[0.31, 0.545, [[-1.06, -0.42], [-0.32, 0.30], [0.40, 1.04]]], [0.60, 0.835, [[-0.88, -0.06], [0.05, 0.86]]]]) for (const [u0, u1] of L) { const i = ++n, tl = 0.06 * (hash1(i) - 0.5); K.onBack('c', (q, b) => [u0 + (u1 - u0) * (q + 1) / 2 * (1 - 0.06 * b) + 0.02, v0 + (v1 - v0) * b + tl * q], (q, b) => (0.42 + 0.2 * hash1(i + 9) + 0.16 * q * (hash1(i + 5) - 0.5) * 2 + 0.18 * (1 - Math.abs(q))) * ed(q, b, 4), (q, b) => rk(i, q, b), 8, 5); }
      for (const u of [0.95, 0.33, -0.33, -0.95]) { const i = ++n; K.onBack('c', (q, b) => [u + q * 0.27, 0.02 + 0.235 * b], (q, b) => (0.62 + 0.5 * Math.max(0, 1 - Math.hypot(q, (b - 0.45) * 2.2))) * ed(q, b, 3.4), (q, b) => rk(i, q, b), 7, 6); } },
    cuff(C) { const k = C.KIT, D = 0x2b262c; cuffs.tube(C, C.wr, 'gmw', [[7.6, -49], [8.7, -48.8], [9.4, -46.8], [10.0, -44.4], [10.0, -42]], () => D); cuffs.tube(C, C.sl, 'gmt', [[9.6, -43], [11.6, -30], [12.6, -20.6], [11.6, -20.8]], () => 0x1c181c); crust(C, C.sl); void k; },
  },
  // bear paws: shaggy, with claws, and pads where a bear has them
  paws: {
    over: 0.3,
    paint: (T, x) => (T[2] < -0.35 ? mx(0x3a2420, x.a, 0.25) : sh(x.a, 0.86)),
    bits(K, x) { const F = x.a, L = 0xa06c40, W = (b) => (b < 0.3 ? 0.72 + 0.93 * b : 1 - 0.97 * ((b - 0.3) / 0.7) ** 1.4), H = (q, b) => (0.5 * (1 - q * q) + 0.08) * (1 - 0.55 * b) + 0.34 * b, tuft = (c, F2) => K.net('c', 6, 6, (a, b) => { const q = a * 2 - 1, [p, n] = F2(q * W(b), b); return [add(p, mul(n, a === 0 || a === 1 || b === 0 ? -0.2 : H(q, b))), sh(c, 0.68 + 0.5 * b), n]; });
      const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); }; let i = 0;   // clumps of fur lying along the hand toward the fingers, each lapping over the one before
      for (let r = 0; r < 5; r++) for (let k = 0; k < 6 - (r % 2); k++) { const u = ((k + 0.5) / (6 - (r % 2)) * 2.3 - 1.15), v = 0.8 - r * 0.145, sk = 0.3 * (rnd(++i) - 0.5), l = 0.3 + 0.08 * rnd(i + 40); tuft(mx(F, L, 0.6 * rnd(i + 9)), (q, b) => K.back(u * (1 - 0.2 * v) + q * 0.27 + sk * b, Math.max(0.03, v - l * b))); }
      for (const c of fingers(K, true)) { const [a, b, t] = K.J(c), S = c.thumb ? [[a - 1.2, 2.6], [a + 0.9, 2]] : [[0.1, 2.3], [1.3, 2.6], [a - 0.2, 2.3]]; S.forEach(([s0, l], r) => { for (const h of r % 2 ? [-1.25, -0.42, 0.42, 1.25] : [-0.84, 0, 0.84]) { const g = mx(F, L, 0.6 * rnd(++i)), sk = 0.5 * (rnd(i + 3) - 0.5); tuft(g, (q, y) => { const w = K.at(c, s0 + l * y), e = h + q * 0.5 + sk * y, d = add(mul(w.o, Math.cos(e)), mul(w.b, Math.sin(e))); return [add(w.p, mul(d, w.r)), d]; }); } });
        const q = K.at(c, b + (t - b) * 0.25), out = nrm(add(mul(q.t, 0.45), q.o)), P = []; for (let j = 0; j <= 7; j++) { const f = j / 7; P.push(add(add(q.p, mul(q.o, q.r * 0.45)), add(mul(out, 3.3 * f), mul(q.t, 1.5 * f * f)))); } K.fix(q.p, () => { K.cord('c', P, (f) => 0.62 * (1 - f) ** 0.75 + 0.03, (f) => mx(x.b, 0x5a4a34, 0.55 * (1 - f)), 8); K.hoop('c', add(q.p, mul(q.o, q.r * 0.9)), out, 0.62, 0.24, sh(F, 0.7), 10, 5); }); } },
    cuff(C, x) { const F = x.a, k = C.KIT, tuft = (g, n, r, y, l, m) => k.clothRing(g, 'gpw' + n, [[r - 2, y + 4], [r + 0.9, y + 3.4], [r + 2.8, y], [r + 2.4, y - l * 0.5], [r + 0.4, y - l]], false, (t, ph, i) => hex(sh(F, 0.76 + 0.24 * Math.cos(ph * m) + 0.05 * i)), (t, ph, i) => [(i >= 1 ? 0.8 : 0.2) * Math.cos(ph * m + i * 0.7), i >= 3 ? -2.2 * Math.max(0, Math.cos(ph * m)) : 0]); tuft(C.sl, 'a', 11.2, -24, 7, 11); tuft(C.sl, 'b', 10.8, -31, 7, 10); tuft(C.sl, 'c', 10, -37.6, 7, 11); tuft(C.wr, 'd', 8.4, -43.4, 6, 9); },
  },
};
const ctx = (GL, tone) => ({ a: GL.a, b: GL.b, tone });

// the colours of a hand's points in this glove (0 to 1, three to a point), or null when the hand is all of one colour
export function paintHand(geo, GL, tone) {
  const D = GLOVES[GL.id]; if (!D || !D.paint) return null; const T = geo.userData.hand.tag, n = T.length / 4, K = new Float32Array(n * 3), x = ctx(GL, tone), t = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) t[k] = T[i * 4 + k]; const c = rgb(D.paint(t, x)); K[i * 3] = c[0]; K[i * 3 + 1] = c[1]; K[i * 3 + 2] = c[2]; } return K;
}
// what lies on a hand in this glove: [{ k: c cloth, m metal, g light, pos, nor, col, idx }], in the hand's own coordinates
const made = new Map();
export function gloveBits(geo, GL, tone) {
  const D = GLOVES[GL.id]; if (!D || !D.bits) return []; const key = geo.userData.sculpt + '|' + GL.id + '|' + tone; if (made.has(key)) return made.get(key);
  const K = new Bits(geo.userData.hand); D.bits(K, ctx(GL, tone)); const out = K.done();
  made.set(key, out); return out;
}
export const gloveOver = (GL) => (GLOVES[GL.id] && GLOVES[GL.id].over) || 0, gloveMetal = (GL) => (GLOVES[GL.id] && GLOVES[GL.id].metal) || 0;
export const cuffLen = (GL) => (GL.id === 'bare' ? 0 : ['redg', 'bracers', 'gauntlets', 'smithg', 'runeg', 'jeweler', 'paws', 'woolg', 'magmag', 'shellg'].includes(GL.id) ? 2 : 1);   // (NOTES 488) 2: a cuff that comes up over the sleeve, so the sleeve's own trimmings end above it
export const gloveCuff = (C, tone) => { const D = GLOVES[C.GL.id]; if (D && D.cuff) D.cuff(C, ctx(C.GL, tone)); };
