// (NOTES 514) All of her, as she lies across the far end of level 21 and is seen when the wing gets up: the wing comes out of a shoulder, the shoulder is part of a chest, and the
// rest of her goes with it. (Before this there was one straight wall of scales with the arm of the wing hung up beside it; the player: "it looks like the wing is detached from the
// big body and the body doesnt represent a whole dragon".) She lies as a dog does: chest and shoulder on the hill to the right, a forepaw in front of them, hips to the left with
// the hind leg folded, the tail along the left ridge to its point; the neck goes round behind her and her head lies on her own back, looking down over the valley. Head and the last
// of the neck are bare bone, as in the hoard (level 22).
//
// Everything is in the level's own frame, x to the left, y the way you go, z up from nought: put it down at nought.
import { shape } from './propkit.js';
import { mix } from './props_train.js';
import { face } from './props_kings.js';
import * as P from './props_pit.js';
import { DC, clad, limb, horn, spot, plate } from './props_dragon.js';

const { TAU, lerp, wv, pick } = P, DG = 57.2958, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sh = (c, k) => mix(c, k < 0 ? 0x0a1416 : 0xfff2d8, Math.abs(k)), fl = (c, k, a = 0.2) => sh(c, (wv(k * 3.7 + 1.3) - 0.5) * a);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((q) => q / l); };
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// a smooth line through places (and whatever else is said with each of them), t 0..1 evenly from one to the next
// (beyond its ends it goes straight on: a scale of the last row lies out over nothing, and stood up as high as a house when there was nothing there)
export const thru = (L) => { const n = L.length - 1, F = (t) => { const f = t * n, i = Math.min(n - 1, Math.floor(f)), g = (k) => L[clamp(k, 0, n)]; return L[0].map((_, q) => cat(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], f - i)); }; return (t) => { if (t >= 0 && t <= 1) return F(t); const e = t < 0 ? 0 : 1, a = F(e), b = F(e ? 0.98 : 0.02), k = (t < 0 ? -t : t - 1) / 0.02; return a.map((x, q) => x + (x - b[q]) * k); }; };

// ================================================================ the trunk: [x, how high her back is, how low her belly, how far her side stands out, where her middle line runs]
const TK = [
  [-9500, 3050, 1500, 700, 14350], [-8700, 3800, 1000, 1350, 14100], [-7700, 4300, 480, 1800, 13880], [-6400, 4480, -60, 2080, 13780], [-4800, 4180, -380, 2170, 13760], [-3000, 3700, -430, 2110, 13740], [-1200, 3380, -430, 1990, 13690],
  [600, 3260, -400, 1880, 13650], [2300, 3400, -380, 1850, 13640], [4000, 3720, -300, 1920, 13640], [5400, 3700, -80, 1840, 13620], [6800, 3260, 260, 1540, 13560], [8200, 2760, 760, 1150, 13420],
];
const tk = (x) => { let i = 0; while (i < TK.length - 2 && TK[i + 1][0] < x) i++; const g = (k) => TK[clamp(k, 0, TK.length - 1)], t = clamp((x - TK[i][0]) / (TK[i + 1][0] - TK[i][0]), 0, 1); return [1, 2, 3, 4].map((q) => cat(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], t)); };
const hill = (x, a, x0, a0, sx, sa) => Math.exp(-(((x - x0) / sx) ** 2) - ((a - a0) / sa) ** 2);
// a place on her side: x along her, a how far up it (degrees: 0 where it stands out most, 90 her back, below 0 toward the belly)
export const trunk = (x, a) => {
  const [top, low, out, mid] = tk(x), zc = low + 0.43 * (top - low), r = a / DG, c = Math.cos(r), s = Math.sin(r), rib = 0.5 + 0.5 * Math.cos((x + 300) / 860 * TAU), k = 1 + 0.036 * rib * sst(-6900, -5800, x) * (1 - sst(1200, 3000, x)) * sst(-16, 4, a) * (1 - sst(48, 72, a)) + 0.17 * hill(x, a, -7050, 34, 900, 27) + 0.13 * hill(x, a, -6900, -8, 760, 22) + 0.40 * hill(x, a, 5450, 12, 1250, 40);
  return [x, mid - Math.sign(c) * Math.abs(c) ** (a > 0 ? 1.12 : 0.86) * out * k, zc + s * (a > 0 ? top - zc : zc - low) * lerp(1, k, Math.abs(c))];
};
const nOf = (x, a) => { const p = trunk(x, a), u = sub(trunk(x + 4, a), p), v = sub(trunk(x, a + 0.2), p), n = unit(cross(u, v)); return n[1] > 0 && a < 80 ? n.map((q) => -q) : n; };
export const BODY = 5, X0 = -9400, X1 = 8100;
export const side = (k = 0) => ['wside|' + (k % BODY), shape((G) => {
  k %= BODY; const L = (X1 - X0) / BODY, x0 = X0 + k * L, n = Math.round(L / 292), m = 20, A = (b) => lerp(112, -7, b), bald = (i, j) => wv(k * 53 + i * 7 + j * 31) > 0.975 && j > 4 && j < 16;
  // the scales, down from her back; dark along it, lighter toward the belly
  clad(G, (a, b) => trunk(x0 + a * L, A(b)), n, m, { k: k * 17 + 1, h: 46, far: (b) => (b > 0.70 ? 0 : b > 0.40 ? 1 : 2), l: 1.7, skip: bald, tone: (a, b, q) => sh(pick(DC.scale, q * 1.3), 0.13 * sst(0.35, 1, b) - 0.10 * sst(0.45, 0.1, b)) });
  // broad plates under them, along her belly
  const nb = Math.round(L / 520); clad(G, (a, b) => trunk(x0 + a * L, lerp(-3, -60, b)), nb, 4, { k: k * 11 + 3, h: 40, far: 1, l: 1.55, w: 1.16, cols: DC.belly, tone: (a, b, q) => mix(pick([0xe6d78c, 0xd6c67c, 0xf0e4a4, 0xc8bc74], q * 1.3), 0x6f7a48, 0.04 + 0.5 * b * b) });
  // where a scale is gone: the hide, and what has settled in it
  for (let j = 5; j < 16; j++) for (let i = 0; i < n; i++) if (bald(i, j)) { const x = x0 + (i + 0.5 + (j % 2 ? 0.5 : 0)) / n * L, a = A((j + 0.7) / m), p = trunk(x, a), q = nOf(x, a); spot(G, add(p, q, 8), q, 78 + 30 * wv(i + j), i + j * 3 + k); spot(G, add(add(p, q, 6), [74, 0, -54]), q, 42, i + j + k + 7); }
})];
// what stands along her back: [x, y, z, how it leans (degrees toward the tail), how big]
export const BACK = Array.from({ length: 27 }, (_, i) => { const x = -8900 + i * 620, p = trunk(x, 90), t = (x - X0) / (X1 - X0); return [p[0], p[1], p[2] - 70, 0, 1.02 + 0.30 * Math.exp(-(((x + 6300) / 2300) ** 2)) - 0.42 * sst(0.62, 1, t)]; });

// ================================================================ the neck: out of the chest, round behind her, and up over her back to where the head lies. The hide of it ends before the head does
const NK = [[-7200, 13900, 3000, 1750], [-8700, 14500, 3650, 1480], [-9700, 15900, 4200, 1230], [-8700, 17300, 4750, 1080], [-6500, 17500, 5150, 980], [-4500, 16700, 5250, 880], [-3250, 15400, 4900, 760], [-2950, 14650, 4640, 700]];
export const neckAt = thru(NK);
export const neck = () => ['wneck', shape((G) => {
  const at = (t) => neckAt(t).slice(0, 3), r = (t) => neckAt(t)[3], S = limb(at, r, { squash: () => [1, 0.94] }), E = 0.86, rag = (i, j) => (j === 33 && wv(i * 3.1) > 0.35) || (j === 32 && wv(i * 5.3 + 1) > 0.62) || (j === 31 && wv(i * 2.3 + 2) > 0.86);
  clad(G, (a, b) => S(1 - a, b * E), 15, 34, { k: 401, h: 46, far: (b) => (b > 0.4 ? 1 : 2), l: 1.7, wrap: true, skip: (i, j, a, b) => rag(i, j) || b < 0.10 });
  // the hide where it ends, rolled back, dark inside
  const n = 18; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, e = (q) => E - 0.012 + 0.030 * wv(q * n * 3.7), A = S(1 - a, e(a)), B = S(1 - b, e(b)), c = at(E - 0.02), f = (p, k) => p.map((x, z) => c[z] + (x - c[z]) * k); face(G, A, B, f(B, 0.86), f(A, 0.86), fl(DC.hide[2], i, 0.2), add(A, sub(at(1), at(0.8)), 9)); const q = at(E - 0.10), h2 = (p) => f(p, 0.86).map((x, z) => x + q[z] - c[z]); face(G, f(A, 0.86), f(B, 0.86), h2(B), h2(A), fl(DC.flesh[1], i, 0.2), c); }
})];
// its bones, out of the hide: where each lies, for the map to put down (D.vertebra)
export const NBONE = Array.from({ length: 6 }, (_, i) => { const t = 0.80 + i * 0.038, p = neckAt(t), q = neckAt(t + 0.01), d = unit(sub(q.slice(0, 3), p.slice(0, 3))); return { p: p.slice(0, 3), yaw: Math.atan2(-d[0], d[1]) * DG, pitch: Math.asin(d[2]) * DG, s: 1.55 }; });
export const NSPINE = Array.from({ length: 9 }, (_, i) => { const t = 0.13 + i * 0.079, p = neckAt(t), q = neckAt(t + 0.01); return [p[0], p[1], p[2] + p[3] * 0.94 - 60, Math.atan2(p[1] - q[1], p[0] - q[0]) * DG, 0.98 - 0.045 * i]; });
// her head: [x, y, z, which way it looks, how big, nose down, over to one side]
export const HEAD = [-2350, 13050, 4180, 9, 1.42, 13, -4];

// ================================================================ the tail, along the left ridge, lying on it
const TL = [[6600, 13580, 1880, 1560], [8000, 13400, 1960, 1180], [9150, 12500, 1900, 930], [9600, 10900, 1790, 760], [9480, 9000, 1700, 640], [9150, 7000, 1600, 530], [9080, 5000, 1500, 430], [9350, 3100, 1430, 335], [9560, 1300, 1370, 245], [9400, -400, 1330, 150], [9150, -1500, 1330, 90]];
export const tailAt = thru(TL);
export const tail = (ground) => ['wtail', shape((G) => {
  const L = TL.map(([x, y, , r]) => [x, y, ground(x, y) + r * 0.72, r]); L[0][2] = 1880; L[1][2] = Math.max(L[1][2], 1900); const T = thru(L), at = (t) => T(t).slice(0, 3), S = limb(at, (t) => T(t)[3], { squash: () => [1, 0.92] });
  // more and smaller scales to a length the thinner it is
  const map = (b) => 1 - (1 - b) ** 1.0; for (const [t0, t1, na, nb] of [[0, 0.36, 17, 17], [0.34, 0.70, 13, 21], [0.68, 0.985, 9, 28]]) clad(G, (a, b) => S(1 - a, lerp(t0, t1, map(b))), na, nb, { k: Math.round(t0 * 90) + 300, h: lerp(44, 16, t0), far: (b) => (t0 < 0.5 ? 1 : 2), l: 1.65, wrap: true });
  for (let i = 0; i < 24; i++) { const t = 0.05 + 0.90 * i / 23, p = at(t), q = at(t + 0.01), r = T(t)[3], d = unit(sub(q, p)), H = lerp(760, 130, t ** 0.8); horn(G, (s) => [p[0] + d[0] * H * 0.5 * s ** 1.6, p[1] + d[1] * H * 0.5 * s ** 1.6, p[2] + r * 0.90 - H * 0.12 + H * 1.1 * s], H * 0.21, i, { S: 6, M: 7, flat: 0.45, pow: 0.72, up: unit(cross(d, [0, 0, 1])) }); }
  // the leaf at the end of it, as her young one has
  const e = at(0.985), d = unit(sub(e, at(0.95))), s = unit(cross(d, [0, 0, 1])), o = (u, v, z = 0) => [e[0] + d[0] * v + s[0] * u, e[1] + d[1] * v + s[1] * u, e[2] + z], O = [[0, -190], [430, 60], [520, 420], [250, 700], [0, 1250], [-250, 700], [-520, 420], [-430, 60]];
  for (let i = 0; i < 8; i++) { const a = O[i], b = O[(i + 1) % 8], A = o(...a), B = o(...b), c = fl(mix(DC.skin[0], DC.skin[1], i % 2), i, 0.2), M0 = o(0, 80, 74), M1 = o(0, 760, 46); for (const [M, z] of [[(a[1] + b[1]) / 2 > 420 ? M1 : M0, 9e4]]) face(G, A, B, M, M, c, [A[0], A[1], z]); face(G, A, B, o(0, 760, -30), o(0, 80, -40), sh(c, -0.3), [A[0], A[1], -9e4]); } face(G, o(0, 80, 74), o(520, 420), o(0, 760, 46), o(-520, 420), fl(DC.skin[1], 5, 0.1), [e[0], e[1], 9e4]);
  for (const [u, v] of [[400, 240], [-400, 240], [220, 560], [-220, 560], [0, 1100]]) { const a = o(0, v * 0.3, 60), b = o(u, v, 8); horn(G, (t) => a.map((q, z) => q + (b[z] - q) * t + (z === 2 ? 30 * Math.sin(t * Math.PI) : 0)), 44, 3, { S: 5, M: 5, pow: 0.6, c0: 0, c1: 2 }); }
})];

// ================================================================ a leg: a thick thigh that ends in a knee, a shin, and the foot, flat on the ground, its toes spread
// p: hip (or shoulder), knee, heel, and where the toes point to; r how thick at each; k
const drum = (G, a, b, ra, rb, k, o = {}) => { const d = sub(b, a), L = Math.hypot(...d), u = d.map((q) => q / L), e = rb / L, T = 1 + e, at = (t) => add(a, d, Math.min(t * T, T)), R = (t) => { const q = t * T, base = lerp(ra, rb, sst(0, 1, q)) * (1 + 0.10 * Math.sin(Math.PI * clamp(q, 0, 1))); return q <= 1 ? base : rb * Math.sqrt(Math.max(0.0004, 1 - ((q - 1) / e) ** 2)); }; void u; clad(G, ((S) => (x, y) => S(1 - x, y))(limb(at, R, { up: o.up || [0, 0, 1], squash: () => [1, 1] })), o.n || 18, o.m || 15, { k, h: 46, far: o.far ?? 0, l: 1.68, wrap: true, skip: o.skip || null, tone: (x, y, q) => sh(pick(DC.scale, q * 1.3), 0.06) }); };
export const foot = (G, o, yaw, s, k, ground) => {      // o: its heel; toes toward yaw (degrees, 0: to -y); ground(x, y)
  const c = Math.cos(yaw / DG), n = Math.sin(yaw / DG), w = (u, v, z) => { const x = o[0] + (u * c - v * n) * s, y = o[1] + (u * n + v * c) * s; return [x, y, ground(x, y) + z * s]; };
  clad(G, (a, b) => { const u = lerp(195, -15, a) / DG, t = lerp(0.12, 1, b), v = lerp(560, -900, t), wd = lerp(330, 620, sst(0, 0.8, t)) * Math.sqrt(Math.max(0.02, 1 - Math.max(0, (t - 0.72) / 0.29) ** 2)), hh = lerp(560, 330, t) * Math.sqrt(Math.max(0.03, 1 - Math.max(0, (t - 0.72) / 0.29) ** 2)); return w(Math.cos(u) * wd, v, 40 + Math.max(-60, Math.sin(u) * hh)); }, 11, 9, { k: k + 3, h: 40 * s, far: 0, l: 1.65 });
  for (let i = 0; i < 4; i++) { const an = (i - 1.5) * 0.30, L = [1050, 1300, 1240, 960][i], b0 = [(i - 1.5) * 330, -620 + Math.abs(i - 1.5) * 90], at = (t) => { const q = t * L; return w(b0[0] + Math.sin(an) * q, b0[1] - Math.cos(an) * q, 210 + 170 * Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.86) - 90 * t); }, R = (t) => (195 - 50 * t + 34 * Math.exp(-(((t - 0.52) / 0.10) ** 2))) * s; clad(G, ((S) => (a, b) => S(lerp(-0.10, 0.60, 1 - a), b))(limb(at, R)), 7, 8, { k: k + 20 + i, h: 30 * s, far: 0, l: 1.66 });
    // the claw
    const e = at(0.97), d = unit(sub(e, at(0.86))); horn(G, (t) => { const q = 640 * s * t; return [e[0] + d[0] * q, e[1] + d[1] * q, Math.max(ground(e[0] + d[0] * q, e[1] + d[1] * q) - 20, e[2] + 60 * s + 150 * s * Math.sin(t * 2.6) - 330 * s * t * t)]; }, 150 * s, i + k, { S: 7, M: 8, pow: 0.72, c1: 3.6 }); }
  // the one at the back
  { const e = w(330, 250, 210), f = w(660, 420, 60); horn(G, (t) => e.map((q, z) => q + (f[z] - q) * t + (z === 2 ? 110 * s * Math.sin(t * Math.PI) : 0)), 105 * s, k + 9, { S: 6, M: 6, c1: 3 }); }
};
// a bent limb: L [x, y, z, how thick] from the body outward; the bend lies in the plane that `up` stands on, so that nothing twists where it turns
const bent = (G, L, k, n, m, o = {}) => { const T = thru(L), S = limb((t) => T(t).slice(0, 3), (t) => T(t)[3], { up: o.up || [0, -1, 0], squash: () => [1, o.flat ?? 1] }); clad(G, (a, b) => S(1 - a, b), n, m, { k, h: o.h ?? 46, far: o.far ?? 0, l: 1.68, wrap: true, skip: o.skip || null, tone: (x, y, q) => sh(pick(DC.scale, q * 1.3), 0.06) }); };
export const hindleg = (ground) => ['whind', shape((G) => {
  bent(G, [[5400, 13000, 1750, 1350], [4900, 12450, 1600, 1250], [4350, 12000, 1280, 1060], [3900, 11760, 830, 830], [4020, 11680, 470, 640], [4800, 11680, 400, 520], [5800, 11680, 460, 450], [6700, 11660, 600, 400]], 510, 17, 25, { skip: (i, j, a, b) => b < 0.14 }); foot(G, [6560, 11360], 14, 0.86, 560, ground);
})];
export const foreleg = (ground) => ['wfore', shape((G) => {
  const E = [-6650, 11980, ground(-6650, 11980) + 560], W = [-6250, 10250], g = ground(...W) + 420; drum(G, [-7300, 13300, 2150], E, 1080, 640, 610, { n: 15, m: 11, far: 1, skip: (i, j, a, b) => b < 0.10 }); drum(G, E, [W[0], W[1], g], 620, 400, 640, { n: 12, m: 10, far: 0 }); horn(G, (t) => [E[0] - 60 * t, E[1] + 420 + 620 * t, E[2] + 260 + 460 * t ** 0.7], 170, 5, { S: 7, M: 8, pow: 0.75 }); foot(G, [W[0], W[1] - 180], 17, 0.86, 660, ground);
})];

// ================================================================ and as she lies round the hoard (level 22): tail, rump, side, breast, neck, one after the other. Her side and her breast are props_dragon.js's (flank, belly); these
// are what goes between them, so that no end of any of it is seen. The player: "the dragon on level 22 is also pretty broken"
// Her rump: where the side begins and the tail goes off. It swallows the ends of both. [x, y]: its middle
export const RUMP = [-7380, -2820];
export const rump = (g0) => ['wrump', shape((G) => {
  const [X, Y] = RUMP, back = (n) => (i, j, a) => { const u = -a * TAU; return j > 1 && Math.cos(u) < (j < 8 ? -0.92 : -0.35) && Math.sin(u) > -0.55; }; clad(G, (a, b) => { const u = -a * TAU, v = lerp(89, -16, b) / DG, c = Math.cos(v); return [X + Math.cos(u) * c * 2030, Y + Math.sin(u) * c * 2080, g0 + 560 + Math.sin(v) * 2230]; }, 38, 19, { k: 700, h: 46, far: (b) => (b > 0.72 ? 0 : 1), l: 1.66, skip: back(38), tone: (a, b, q) => sh(pick(DC.scale, q * 1.3), 0.10 * sst(0.3, 1, b) - 0.04) });
})];
// the root of the tail, from the rump to where the part of it begins that moves (hoardworks.js Tail)
export const tailRoot = (g0) => ['wroot', shape((G) => { const L = thru([[-7000, -2960, g0 + 1240, 1720], [-6350, -3080, g0 + 1090, 1420], [-5700, -3150, g0 + 900, 1090], [-5050, -3180, g0 + 740, 870], [-4450, -3190, g0 + 640, 745]]), S = limb((t) => L(t).slice(0, 3), (t) => L(t)[3], { up: [0, 0, 1] }); clad(G, (a, b) => S(1 - a, 1 - b), 19, 11, { k: 720, h: 50, far: 0, l: 1.68, wrap: true, tone: (a, b, q) => sh(pick(DC.scale, q * 1.3), 0.05) }); })];
// her hind leg, stretched out past the tail: the thigh, the knee up, the shin down to the foot in the gold
export const hind = (ground) => ['whind2', shape((G) => {
  const F = [-6750, -6750]; bent(G, [[-7500, -2700, 1500, 1500], [-7150, -3700, 1850, 1430], [-6850, -4700, 1980, 1150], [-6780, -5420, 1700, 860], [-6860, -5900, 1180, 660], [-6950, -6350, ground(-6950, -6350) + 620, 500], [-6900, -6650, ground(-6900, -6650) + 360, 430]], 740, 19, 27, { up: [1, 0, 0], skip: (i, j, a, b) => b < 0.05 }); foot(G, [F[0], F[1] + 260], 16, 0.86, 760, ground);
})];
// the neck, from her breast to where the hide of it ends and the bones go on; ragged there, and dark inside
export const nape = (ground) => ['wnape', shape((G) => {
  const g = (x, y, r) => ground(x, y) + r * 0.62, L = [[5900, 11020, 760, 1330], [6900, 10880, 0, 1230], [7900, 10350, 0, 1090], [8620, 9450, 0, 950], [8900, 8350, 0, 830], [8820, 7350, 0, 720]].map(([x, y, z, r]) => [x, y, z || g(x, y, r), r]), T = thru(L), at = (t) => T(t).slice(0, 3), S = limb(at, (t) => T(t)[3], { squash: () => [1, 0.95] }), n = 17, m = 25, rag = (i, j) => (j === m - 1 && wv(i * 3.1) > 0.35) || (j === m - 2 && wv(i * 5.3 + 1) > 0.62) || (j === m - 3 && wv(i * 2.3 + 2) > 0.86);
  clad(G, (a, b) => S(1 - a, b), n, m, { k: 780, h: 46, far: (b) => (b > 0.5 ? 0 : 1), l: 1.68, wrap: true, skip: (i, j) => rag(i, j) }); for (let i = 0; i < 18; i++) { const a = i / 18, b = (i + 1) / 18, e = (q) => 0.985 + 0.015 * wv(q * 66), A = S(1 - a, e(a)), B = S(1 - b, e(b)), c = at(0.985), f = (p, k) => p.map((x, z) => c[z] + (x - c[z]) * k), q = at(0.88), h2 = (p) => f(p, 0.86).map((x, z) => x + q[z] - c[z]); face(G, A, B, f(B, 0.86), f(A, 0.86), fl(DC.hide[2], i, 0.2), add(A, sub(at(1), at(0.9)), 9)); face(G, f(A, 0.86), f(B, 0.86), h2(B), h2(A), fl(DC.flesh[1], i, 0.2), c); }
  for (let i = 0; i < 8; i++) { const t = 0.04 + i * 0.118, p = at(t), q = at(t + 0.01), r = T(t)[3], d = unit(sub(q, p)), H = 720 - 34 * i; horn(G, (s) => [p[0] - d[0] * H * 0.45 * s ** 1.6, p[1] - d[1] * H * 0.45 * s ** 1.6, p[2] + r * 0.90 - H * 0.12 + H * 1.1 * s], H * 0.21, i + 40, { S: 6, M: 7, flat: 0.45, pow: 0.72, up: unit(cross(d, [0, 0, 1])) }); }
})];
void plate; void fl;
