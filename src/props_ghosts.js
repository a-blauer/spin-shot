// (NOTES 609) What the guests of the winter ball throw (kin_ghost.js): a kiss, a tray with its glasses, a goblet, a ball out of a ship on somebody's head. Small, and seen close to: a front looks to -y.
import { shape } from './propkit.js';
import { TAU, lerp, fl, face, unit, rounded as turned, boulder, sh } from './hewn.js';
import { limb } from './props_sea.js';

const C = Math.cos, S = Math.sin, SIL = [0xcfe4ee, 0xb4ccda, 0xe6f4fb], GOLD = [0xe8c070, 0xd0a452, 0xf6dc98];
const turnAt = (G, [x, y, z], n, prof, col, o = {}) => { const m = G.n; turned(G, n, prof, (i, j) => fl(typeof col === 'function' ? col(i, j) : col, i + j * 3, 0.08), o); G.place(m, { x, y, z, ...o.at }); };
// two lips, 60 across
export const kissShape = () => ['h8kiss|1', shape((G) => {
  const n = 12, L = [0xff9ec6, 0xff7fb2, 0xffb9d6], up = (t) => { const x = lerp(-30, 30, t), a = Math.abs(x) / 30; return [x, 9 * (1 - a) ** 0.6 * (1 - 0.34 * Math.exp(-((x / 5) ** 2))) + 1.6 * (1 - a)]; }, lo = (t) => { const x = lerp(-30, 30, t), a = Math.abs(x) / 30; return [x, -12 * (1 - a ** 1.8)]; }, mid = (t) => { const x = lerp(-30, 30, t); return [x, 1.2 * Math.cos(x / 30 * 4.7) - 1]; };
  for (const [f, s, k] of [[up, 1, 0], [lo, -1, 1]]) for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, E = f(a), F = f(b), M = mid(a), N = mid(b), h = (t) => 9 * S(t * Math.PI) ** 0.7, mm = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], R = mm(E, M), T = mm(F, N); for (const e of [-1, 1]) { face(G, [[E[0], 0, E[1]], [F[0], 0, F[1]], [T[0], e * h(b), T[1]], [R[0], e * h(a), R[1]]], [0, e, s * 0.8], L[(i + k) % 3]); face(G, [[R[0], e * h(a), R[1]], [T[0], e * h(b), T[1]], [N[0], 0, N[1]], [M[0], 0, M[1]]], [0, e, -s * 0.4], sh(L[(i + k + 1) % 3], -0.12)); } }
})];
// the tray, lying flat, its middle at 0; what stands on it
export const TRAYR = 38;
export const trayShape = () => ['h8tray|1', shape((G) => { turned(G, 20, [[0, -3], [TRAYR - 6, -3], [TRAYR, 1], [TRAYR + 3, 4], [TRAYR, 5], [TRAYR - 7, 1], [0, 1]], (i, j) => fl(SIL[(i + j) % 3], i, 0.05)); for (const e of [-1, 1]) limb(G, [[e * (TRAYR - 2), -12, 3], [e * (TRAYR + 11), -8, 8], [e * (TRAYR + 11), 8, 8], [e * (TRAYR - 2), 12, 3]], () => 2.6, GOLD[1], { n: 5, m: 8 }); for (const [x, y] of [[-14, 8], [12, 12], [2, -14]]) { turnAt(G, [x, y, 1], 8, [[7, 0], [1.6, 2], [1.6, 15], [7, 21], [8.5, 32], [7.5, 32], [6, 24]], (i, j) => SIL[(i + j) % 3]); turnAt(G, [x, y, 1], 8, [[0, 27], [7.2, 27]], 0xffe08a); } })];
export const gobletShape = () => ['h8gobl|1', shape((G) => { turned(G, 10, [[13, -22], [12, -19], [3, -16], [3.4, -6], [6, -3], [14, 5], [17, 20], [15, 20], [10, 8], [0, 4]], (i, j) => fl(GOLD[(i + j) % 3], i + j, 0.08)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; boulder(G, [C(a) * 16, S(a) * 16, 12], [3.4, 3.4, 3.4], i, [[0xe04a5a, 0x5ab0e0][i % 2]], { n: 7, sink: 1, bev: 0.5 }); } turned(G, 10, [[0, 15], [14.6, 15]], () => 0xc03048); })];
export const shotShape = () => ['h8shot|1', shape((G) => { boulder(G, [0, 0, 0], [20, 20, 20], 3, [0x3e4c5c, 0x4c5c6e, 0x334050], { n: 16, sink: 1, bev: 2 }); void unit; })];
