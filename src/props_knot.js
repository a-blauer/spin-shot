// (NOTES 523) The knot every step of the way ends on (knots.js), cut from flat planes with the kit of hewn.js: roots that have hold of whatever it
// shuts, six scales like an artichoke's with hooks at their tips, and the heart inside in the grip of roots of its own. x, y across, z out from
// what it sits on. The measures (HUB, line, half) are what knots.js turns the scales about.
import { TAU, DG, lerp, wv, pick, mix, face, sh, fl, clamp, add, unit, cross, dot } from './hewn.js';
import { bigRoot } from './props_home.js';

const C = { root: 0x6e4932, rootB: 0x4e3428, rootL: 0x906645, cap: 0xc24e2e, flesh: 0xf2dcae }, RIND = [0x5c3734, 0x4c2d30, 0x6a4038], EDGE = 0xb2683a, BONE = 0xe6cc98, MEAT = [0xd2843a, 0xba682c, 0xe29c4c];
export const HUB = 74;
const line = (v) => [-6 + 34 * Math.sin(Math.min(1, v * 1.25) * Math.PI) - 72 * Math.max(0, v - 0.45) ** 1.35 * 1.95, v > 0 ? 196 * v ** 0.94 : 260 * v], half = (v) => Math.max(0.58 * Math.sin(clamp(0.2 + v * 0.86, 0, 0.985) * Math.PI) ** 0.62, 0.5 * clamp((v - 0.7) / 0.2, 0, 1));
const on = (u, v, o = 0, e = 1) => { const [x, z] = line(v), R = HUB + x + o, a = u * half(v) * e; return [Math.cos(a) * R - HUB, Math.sin(a) * R, z]; };

// ---- a thorn: o its foot, d where it points, e where it bends to, L long, w thick at the foot
export function thorn(G, o, d, e, L, w, k = 0, c = 0x87583a, tip = BONE) {
  d = unit(d); const s = unit(cross(d, Math.abs(dot(d, unit(e))) > 0.95 ? [1, 0.3, 0.2] : e)), t = unit(cross(s, d)), n = 5, H = [[-0.08, 1.35], [0.14, 0.88], [0.52, 0.52], [1, 0]];
  const P = (i, j) => { const [h, f] = H[i], a = j / n * TAU + k; return add(add(add(add(o, d, L * h), t, h * h * L * 0.34), s, Math.cos(a) * w * f), t, Math.sin(a) * w * f); };
  for (let j = 0; j < n; j++) { const a = (j + 0.5) / n * TAU + k, m = add([s[0] * Math.cos(a), s[1] * Math.cos(a), s[2] * Math.cos(a)], t, Math.sin(a)); for (let i = 0; i < 3; i++) face(G, i < 2 ? [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)] : [P(2, j), P(2, j + 1), P(3, j)], m, fl([sh(c, -0.12), mix(c, tip, 0.45), tip][i], j + i * 7 + k, 0.2)); }
}

// ---- what it holds on with: eight roots that claw into the ground, and a collar of dry leaves
export function feet(G) {
  for (let k = 0; k < 8; k++) { const a0 = k / 8 * TAU + 0.2, tw = k % 2 ? 1 : -1, L = 150 + 70 * wv(k * 3), P = []; for (let i = 0; i <= 4; i++) { const t = i / 4, a = a0 + tw * 0.6 * t * t, r = 40 + L * t; P.push([Math.cos(a) * r, Math.sin(a) * r, 46 * (1 - t) ** 1.5 - 24 * t + 16 * Math.sin(t * 6 + k) * t * (1 - t) * 2]); }
    bigRoot(G, P, 30 + 6 * wv(k), 7, k * 2.3 + 1, C, { S: 8, M: 12, thorns: 2, shelves: 0, wind: 1 }); }
  for (let r = 0; r < 2; r++) { const n = 10 - r * 2; for (let i = 0; i < n; i++) { const a = (i + r * 0.5) / n * TAU + 0.12 * wv(i + r), L = (r ? 74 : 96) * (0.86 + 0.3 * wv(i * 3 + r)), w = 0.36, c = pick(RIND, i * 1.7 + r), q = (f, R, z) => [Math.cos(a + f) * R, Math.sin(a + f) * R, z], z0 = r ? 40 : 24, A = q(-w * 0.8, 62, z0), B = q(w * 0.8, 62, z0), M = q(0, 62 + L * 0.42, z0 + 14), l = q(-w * 0.72, 62 + L * 0.5, z0 - 2), R = q(w * 0.72, 62 + L * 0.5, z0 - 4), T = q(0.1 * (wv(i) - 0.5), 62 + L, z0 - 12 + 16 * wv(i + 5)), up = [0, 0, 1], K = q(0, 60, z0 + 10);
    face(G, [A, l, M, K], up, fl(c, i, 0.2)); face(G, [B, R, M, K], up, fl(sh(c, -0.14), i + 3, 0.2)); face(G, [l, T, M], up, fl(mix(c, EDGE, 0.35), i + 5, 0.2)); face(G, [R, T, M], up, fl(mix(c, EDGE, 0.16), i + 7, 0.2)); } }
}
// ---- one scale. Its foot is at the origin and it leans in over the heart (toward -x) when shut. k: two are made, so that no two neighbours are alike
export function scale(G, k) {
  const V = [0, 0.1, 0.22, 0.35, 0.48, 0.61, 0.73, 0.84, 0.94], U = [-1, -0.74, -0.47, -0.21, 0, 0.21, 0.47, 0.74, 1], O = [3, 10, 15, 8, 21, 8, 15, 10, 3], W = (n) => wv(n + k * 31);
  const p = (i, j) => { const v = V[j], ed = Math.abs(U[i]) === 1, o = O[i] * (1 - 0.45 * v) + 3.5 * (W(i * 5 + j * 3) - 0.5); return on(U[i], v + (ed ? 0.024 * (j % 2 ? 1 : -1) : 0), o, ed ? 1 + 0.10 * (j % 2 ? 1 : -0.4) + 0.05 * (W(i + j * 7) - 0.5) : 1); };
  const q = (i, j) => { const v = V[j]; return on(U[i] * (Math.abs(U[i]) === 1 ? 0.99 : 1), v, -7 * (1 - 0.4 * v) - (i === 4 ? 7 : i === 2 || i === 6 ? 3 : 0)); };
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1), um = (U[i] + U[i + 1]) / 2, an = um * half((V[j] + V[j + 1]) / 2), n = [Math.cos(an), Math.sin(an), 0], edge = i === 0 || i === 7, keel = i === 3 || i === 4, base = edge ? mix(pick(RIND, i + j), EDGE, 0.55) : keel ? mix(RIND[2], EDGE, 0.24) : pick(RIND, i * 1.3 + Math.floor(j / 2) + k), up = i % 2 ? 0.06 : -0.08, f = (s) => fl(sh(base, up), i * 9 + j * 3 + s + k * 50, 0.17);
    if ((i + j) % 2) { face(G, [a, b, c], n, f(0)); face(G, [a, c, d], n, f(1)); } else { face(G, [a, b, d], n, f(0)); face(G, [b, c, d], n, f(1)); }
    const A = q(i, j), B = q(i + 1, j), D = q(i + 1, j + 1), E = q(i, j + 1), m = [-n[0], -n[1], 0.2], g = keel ? sh(MEAT[2], 0.12) : edge ? 0x8a5030 : pick(MEAT, i + j * 1.7); face(G, [A, B, D], m, fl(g, i + j * 5 + k, 0.2)); face(G, [A, D, E], m, fl(sh(g, -0.06), i * 3 + j + k, 0.2));
    if (edge) { const I = i ? 8 : 0, s = i ? 1 : -1; face(G, [p(I, j), p(I, j + 1), q(I, j + 1), q(I, j)], [-0.2, s, 0], fl(sh(EDGE, 0.1), j + i, 0.2)); } }
  // the plates that lie over it at the foot, each on the ones below
  for (const [v, us, w, h] of [[0.0, [-0.66, 0, 0.66], 0.33, 0.27], [0.17, [-0.35, 0.35], 0.31, 0.28], [0.36, [0], 0.32, 0.27]]) for (const u of us) { const s = u * 7 + v * 13 + k, uu = u + 0.05 * (W(s) - 0.5), hh = h * (0.92 + 0.2 * W(s + 2)), P = (du, f, o) => on(uu + du * w, v + f * hh, o), A = P(-0.8, -0.02, 15), B = P(0.8, -0.02, 15), l = P(-1, 0.46, 20), r = P(1, 0.44, 20), M = P(0, 0.42, 34), K = P(0, -0.04, 27), T = P(0.12 * (W(s + 3) - 0.5), 1, 31), an = uu * half(v + 0.1), n = [Math.cos(an), Math.sin(an), 0], c = pick([0x6c4038, 0x5a3432, 0x7a4a38], s * 3);
    face(G, [A, l, M, K], n, fl(sh(c, 0.07), s, 0.16)); face(G, [B, r, M, K], n, fl(sh(c, -0.10), s + 1, 0.16)); face(G, [l, T, M], n, fl(mix(c, EDGE, 0.42), s + 2, 0.16)); face(G, [r, T, M], n, fl(mix(c, EDGE, 0.2), s + 3, 0.16)); }
  // its thorns, on the ribs and along the rim, and the hook at the tip
  const N = (u, v) => { const an = u * half(v); return [Math.cos(an), Math.sin(an), 0.42]; };
  for (const [u, v, L] of [[0, 0.62, 40], [k ? -0.5 : 0.5, 0.5, 30], [k ? 0.48 : -0.48, 0.68, 27], [0, 0.8, 26]]) thorn(G, on(u, v, 15 * (1 - 0.45 * v)), N(u, v), [0.2, 0, 1], L, L * 0.23, u + v * 9);
  for (const s of [-1, 1]) for (const v of [0.3 + 0.06 * k, 0.56]) { const an = s * half(v); thorn(G, on(s * 1.02, v, 0), [Math.cos(an) * 0.35 - s * Math.sin(an) * 0.2, Math.sin(an) * 0.35 + s * 0.9, 0.55], [0.3, 0, 1], 20, 5.2, v * 9); }
  { const L = [[on(0, 0.74, 3), 4], [on(0, 0.9, 1), 9], [[on(0, 0.93, 0)[0] - 3, 0, 208], 8], [[17 - HUB, 0, 230], 5.8], [[34 - HUB, k ? 4 : -4, 246], 3.4], [[54 - HUB, k ? 8 : -8, 249], 0]], S = (i, j) => { const [o, r] = L[i], a = L[Math.max(0, i - 1)][0], b = L[Math.min(5, i + 1)][0], d = unit(add(b, a, -1)), t = unit(cross([0, 1, 0], d)), g = j / 5 * TAU; return add(add(o, [0, 1, 0], Math.cos(g) * r * 1.2), t, Math.sin(g) * r); };
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const a = S(i, j), b = S(i, j + 1), c = S(i + 1, j + 1), d = S(i + 1, j), m = add(add(a, b), L[i][0], -2); face(G, i < 4 ? [a, b, c, d] : [a, b, d], m, fl([RIND[2], RIND[2], mix(RIND[2], EDGE, 0.5), mix(EDGE, BONE, 0.6), BONE][i], j + i * 5 + k, 0.2)); } }
}
// ---- the heart: nine lobes twisted about each other, and the roots that feed it
export function heart(G) {
  const prof = (t) => 64 * Math.sin(Math.min(1, 0.09 + t * 0.95) * Math.PI) ** 0.7 * (1 - 0.34 * t ** 2.4), n = 18, m = 9, P = (i, j) => { const v = j / m, a = i / n * TAU + v * 0.5 + 0.05 * (wv((i % n) * 3 + j) - 0.5), r = prof(v) * (i % 2 ? 0.86 : 1.09) * (1 + 0.06 * (wv((i % n) * 7 + j * 5) - 0.5)); return [Math.cos(a) * r, Math.sin(a) * r, 26 + 150 * v]; };
  // (its colours are dark because it is drawn with a glow that doubles them: bright along the lobes, deep in between)
  const hue = (i, j) => { const v = j / m, r = i % 2 === 0; return fl(mix(mix(r ? 0x8c3a0a : 0x46140a, r ? 0xa8560f : 0x5e1e0a, clamp(v * 1.7, 0, 1)), r ? 0xc08a38 : 0x8a4210, clamp((v - 0.5) * 1.9, 0, 1)), (i % n) * 3 + j * 5, 0.12); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const L = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], T = i % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]; for (const t of T) { const k = G.n; for (const e of t) { const [a, b] = L[e], q = P(a, b); G.v(q[0], q[1], q[2], hue(a, b)); } G.idx.push(k, k + 1, k + 2); } }
  for (let i = 0; i < 5; i++) { const a0 = i / 5 * TAU + 0.3, h = 0.56 + 0.26 * wv(i * 3), Q = []; for (let j = 0; j <= 5; j++) { const v = h * j / 5, a = a0 + 0.5 * v + 0.35 * Math.sin(v * 7 + i), r = prof(v) * 1.03 + 3; Q.push([Math.cos(a) * r, Math.sin(a) * r, 26 + 150 * v]); } for (let j = 0; j < 5; j++) { const w = 7 * (1 - j / 5.4), w1 = 7 * (1 - (j + 1) / 5.4), o = unit([Q[j][0], Q[j][1], 0]), t = [-o[1], o[0], 0], c = 0x5a2c1c, a = add(Q[j], t, -w), b = add(Q[j], t, w), d = add(Q[j + 1], t, w1), e = add(Q[j + 1], t, -w1), m1 = add(Q[j], o, w * 0.9), m2 = add(Q[j + 1], o, w1 * 0.9); face(G, [a, m1, m2, e], add(o, t, -0.6), fl(sh(c, 0.12), i + j, 0.2)); face(G, [b, m1, m2, d], add(o, t, 0.6), fl(c, i + j * 3, 0.2)); } }
}
// ---- a root that runs off from it along the ground, L long, away to whatever it belongs to
export function runner(G, L) {
  const P = []; for (let i = 0; i <= 9; i++) { const t = i / 9; P.push([70 * Math.sin(t * 7.3) * t, 30 + L * t, 26 + 34 * Math.abs(Math.sin(t * 8.6)) * (1 - t * 0.6) - 96 * t ** 2.2]); } const M = Math.round(clamp(L / 32, 18, 44));
  bigRoot(G, P, 46, 27, L * 0.01, C, { S: 9, M, thorns: Math.round(L / 110), shelves: 0, wind: 2 });
  for (const e of [-1, 1]) bigRoot(G, P.map(([x, y, z], i) => [x + e * (50 + 40 * Math.sin(i * 0.9 + e)), y * (e > 0 ? 0.84 : 0.7), z - 14]), 24, 9, e + 3, C, { S: 7, M: Math.round(M * 0.8), thorns: Math.round(L / 200), shelves: 0, wind: 0 });
}
