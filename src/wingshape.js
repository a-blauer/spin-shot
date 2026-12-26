// (NOTES 509) Her left wing as it lies over the valley: where its fingers are, how high the skin hangs, and how it gets up. Everything is in the level's own frame, z from nought.
//
// Six rays fan out from the wrist W: the leading finger along the right side (0), three fingers over the valley (1, 2, 3), the line to where the trailing edge grows on to
// her side (4), and the arm itself (5). The skin lies between one ray and the next: a point of it is a web k, how far across it s (0..1), and how far out u (0..1).
const DG = 57.2958, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const W = [-8200, 5600, 2650];
export const TIPS = [[-6900, -13500], [-900, -13000], [6600, -9500], [8800, 1500], [6800, 12400], [-7200, 12500]];
export const RAY = TIPS.map(([x, y]) => [x - W[0], y - W[1]]), LEN = RAY.map((r) => Math.hypot(...r)), NW = 5;
const PEAK = [0, 330, 480, 380, 0, 0], SAG = [280, 560, 640, 700, 380], SCAL = [0.03, 0.15, 0.07, 0.09, 0], prof = (u) => Math.max(0, 1 - u ** 6) ** 0.55;
// how high a ray is, u of the way out
export const rayZ = (i, u) => (i === 0 ? lerp(W[2], 980, sst(0, 0.16, u)) * Math.max(0, 1 - u ** 10) ** 0.6 : i === 4 ? lerp(W[2], 2280, u) : i === 5 ? lerp(W[2], 2420, u) : (W[2] + PEAK[i] * Math.sin(Math.PI * Math.min(1, u * 1.25) ** 0.8)) * prof(u));
// what is added at the edge, so that one can get in under it, and where it grows on to her
const HEM = [() => 0, (s) => 1060 * Math.max(0, Math.sin(Math.PI * clamp((s - 0.06) / 0.88, 0, 1))) ** 0.55, () => 0, (s) => Math.max(1300 * Math.max(0, Math.sin(Math.PI * clamp(s * 0.92 + 0.01, 0, 1))) ** 0.6, 2280 * sst(0.7, 1, s)), (s) => lerp(2280, 2420, s)];
export const skin = (k, s, u) => { const A = RAY[k], B = RAY[k + 1], f = 1 - SCAL[k] * Math.sin(Math.PI * s), x = W[0] + lerp(A[0], B[0], s) * f * u, y = W[1] + lerp(A[1], B[1], s) * f * u, z0 = lerp(rayZ(k, u), rayZ(k + 1, u), sst(0, 1, s)) - SAG[k] * Math.sin(Math.PI * s) ** 0.8 * Math.sin(Math.PI * clamp(u, 0, 1) ** 1.1) ** 0.7, h = HEM[k](s); return [x, y, k > 2 ? lerp(z0, Math.min(z0, h + 1e4), 0) * 1 + (k === 4 ? 0 : (h - lerp(0, 2280, sst(0, 1, s))) * sst(0.55, 1, u)) : z0 + h * sst(0.62, 1, u)]; };
// the other way about: which web a place is under, and where in it; null beside the wing
export const under = (x, y) => { const dx = x - W[0], dy = y - W[1], cr = (a, b) => a[0] * b[1] - a[1] * b[0], d = [dx, dy], r = Math.hypot(dx, dy); if (r < 1) return null; for (let k = 0; k < NW; k++) { const A = RAY[k], B = RAY[k + 1]; if (cr(A, d) < -1e-6 || cr(d, B) < -1e-6) continue; const E = [B[0] - A[0], B[1] - A[1]], s = clamp(-cr(d, A) / (cr(d, E) || 1e-9), 0, 1), l = Math.hypot(lerp(A[0], B[0], s), lerp(A[1], B[1], s)) * (1 - SCAL[k] * Math.sin(Math.PI * s)); return { k, s, u: r / l }; } return null; };
// how high the skin is over a place; null where there is none
export const roof = (x, y) => { const q = under(x, y); return q && q.u <= 1 ? skin(q.k, q.s, q.u)[2] : null; };
// a finger's middle line; the curtains hang from fingers 2 and 3
export const along = (i, u) => [W[0] + RAY[i][0] * u, W[1] + RAY[i][1] * u, rayZ(i, u)];
// day in it: [x, y, how wide]
export const HOLES = [[-2600, -6300, 330], [1300, -6100, 420], [-3900, -2200, 380], [-1100, -3900, 250], [3300, -7300, 300], [3300, -3300, 460], [-1900, 1500, 400], [2200, 300, 560], [4300, -600, 300], [600, 2300, 260], [-3300, 7000, 380], [900, 6300, 520], [3700, 5600, 420], [-900, 9300, 400], [2300, 9000, 330], [-4300, 9900, 300]];
// how it gets up: turned about the arm by a (degrees), straightened out; the further out the later
const AX = (() => { const r = RAY[5], l = Math.hypot(...r); return [r[0] / l, r[1] / l]; })();
export const raise = (p, a, flat) => { const dx = p[0] - W[0], dy = p[1] - W[1], dz = (p[2] - W[2]) * (1 - flat), al = dx * AX[0] + dy * AX[1], ox = dx * AX[1] - dy * AX[0], c = Math.cos(a / DG), s = Math.sin(a / DG), o = ox * c - dz * s, z = ox * s + dz * c; return [W[0] + AX[0] * al + AX[1] * o, W[1] + AX[1] * al - AX[0] * o, W[2] + z]; };
export { lerp, clamp, sst, DG };
