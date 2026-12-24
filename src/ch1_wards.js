// (NOTES 449) Chapter 1, the third map: the Lower Wards. The castle's town, climbing the hill to the keep in three terraces, each shut in
// by a wall with one gate in it: the Market Ward, the Smiths' Ward, the Chapel Ward. The Blight has it; the gnomes who live there are
// behind their shutters. In the middle of each ward stands a mast with the ward's banner held down in a knot of root. It goes up as the
// horde goes down, and when it is up the ward is taken: the lamps are lit, the flags come out, the next gate opens
// (rules_ch1.js LowerWards).
//
// Local frame: x east, y north, up the hill. Ward 1's ground is at 240, ward 2's at 760, ward 3's at 1290. Each gate stands in its wall at
// the foot of a street cut up through the next terrace.
// (NOTES 466) Room to run: each ward is some eighty metres across (it was sixty) and half as long again between its walls. X, Y turn a
// place of the first drawing into where it is now; near the walls nothing has moved from them, the middle has been let out.
import { V } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as C from './props_castle.js';
import * as T_ from './props_ward.js';
import { toadstoolCluster, bush, tree, pumpkin } from './village_shapes.js';
import { cart, crate, sack, anvil, woodpile, grindstone, planter } from './village_props.js';
import { farTree } from './dest_props.js';
import { smithy } from './dest_props_mill.js';
import { weaponRack, brazier } from './dest_props_hold.js';
import { rubble, well, graveCross, herbBed } from './dest_props_abbey.js';
import { marketStall, stallWreck, headstone } from './dest_props_town.js';
import { fountain } from './dest_props_garden.js';

const KY = [[-7900, -9650], [-6200, -7950], [-3700, -4200], [-1960, -2460], [1500, 2240], [3240, 3980], [6800, 8640], [8200, 10040]], KX = [[2600, 3500], [2400, 3350], [2200, 3250]];
export const Y = (y) => { let i = 1; while (i < KY.length - 1 && y > KY[i][0]) i++; const a = KY[i - 1], b = KY[i]; return y < KY[0][0] ? KY[0][1] + y - KY[0][0] : y > 8200 ? 10040 + y - 8200 : a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); };
export const X = (x, y) => { const [a, b] = KX[y < -2960 ? 0 : y < 2240 ? 1 : 2], u = Math.abs(x); return Math.sign(x) * (u < a ? u * b / a : b + u - a); };
export const WARD = [
  { name: 'the Market Ward', y0: Y(-7500), y1: Y(-2960), z: 240, z1: 310, w: 4300, sq: [0, Y(-5250)], r: 1250, gate: [X(-1300, -3000), Y(-2960)] },
  { name: 'the Smiths’ Ward', y0: Y(-1960), y1: Y(2240), z: 760, z1: 830, w: 4100, sq: [X(450, 0), Y(100)], r: 1180, gate: [X(1300, 0), Y(2240)] },
  { name: 'the Chapel Ward', y0: Y(3240), y1: Y(7650), z: 1290, z1: 1345, w: 4000, sq: [X(-200, 5300), Y(5300)], r: 1300, gate: [0, Y(7650)] }];
export const RUN = 1000, LANE = 390, GH = 940;   // a gate's street: how far it climbs, half its width; how high a gatehouse stands
// raised yards inside the wards: [x0, x1, y0, y1, how high, ramps: [x0, x1, y0, y1, 'x' | 'y', where it is at the top]]
const YARD = [
  { x0: 2150, x1: 3550, y0: -6950, y1: -4550, h: 190, ramps: [[2300, 3100, -4550, -4000, 'y', -4550], [1600, 2150, -6150, -5350, 'x', 2150]] },
  { x0: -3300, x1: -1850, y0: -1250, y1: 1350, h: 200, ramps: [[-2900, -2100, 1350, 1900, 'y', 1350], [-1850, -1300, -650, 150, 'x', -1850]] },
  { x0: 1350, x1: 3150, y0: 4250, y1: 6750, h: 170, ramps: [[850, 1350, 5000, 5800, 'x', 1350], [1750, 2650, 6750, 7250, 'y', 6750]] }].map((Q) => { const m = (Q.y0 + Q.y1) / 2, x = (v) => X(v, m); return { x0: x(Q.x0), x1: x(Q.x1), y0: Y(Q.y0), y1: Y(Q.y1), h: Q.h, ramps: Q.ramps.map(([a, b, c, d, ax, top]) => [x(a), x(b), Y(c), Y(d), ax, ax === 'x' ? x(top) : Y(top)]) }; });
const yard = (x, y) => { let z = 0; for (const Q of YARD) { const e = 45; z = Math.max(z, Q.h * sst(Q.x0 - e, Q.x0 + e, x) * (1 - sst(Q.x1 - e, Q.x1 + e, x)) * sst(Q.y0 - e, Q.y0 + e, y) * (1 - sst(Q.y1 - e, Q.y1 + e, y))); for (const [a, b, c, d, ax, top] of Q.ramps) { if (x < a - 20 || x > b + 20 || y < c - 20 || y > d + 20) continue; const lo = ax === 'x' ? (top === b ? a : b) : top === d ? c : d; z = Math.max(z, Q.h * clamp(((ax === 'x' ? x : y) - lo) / (top - lo), 0, 1)); } } return z; };
// the hill
export function level(y) { for (let k = 0; k < 3; k++) { const W = WARD[k]; if (y < W.gate[1] || k === 2) return lerp(W.z, W.z1, clamp((y - (k ? WARD[k - 1].gate[1] : W.y0)) / (W.gate[1] - (k ? WARD[k - 1].gate[1] : W.y0)), 0, 1)); } return 0; }
const WIDTH = (y) => { const a = WARD[0], b = WARD[1], c = WARD[2]; return y < a.gate[1] ? a.w : y < b.gate[1] ? b.w : c.w; };
function height(x, y) {
  let z = 0; const k = y < WARD[0].gate[1] + 60 ? 0 : y < WARD[1].gate[1] + 60 ? 1 : 2; z = level(y);
  for (let i = 0; i < 2; i++) { const [gx, gy] = WARD[i].gate, u = y - gy; if (u > -60 && u < RUN + 10) { const lo = WARD[i].z1, hi = level(Math.max(gy + 1, y)), lane = 1 - sst(LANE + 5, LANE + 85, Math.abs(x - gx)), up = lerp(lo, hi, sst(-50, 50, u)), rp = lerp(lo, level(gy + RUN), clamp((u - 60) / (RUN - 60), 0, 1)); z = lerp(up, rp, lane); } }
  z += yard(x, y); const off = Math.abs(x) - WIDTH(y); if (off > 260) z -= sst(260, 2600, off) * (z + 500) * 0.9 - hills(x, y, 1700, 7) * 160 * sst(500, 1500, off); if (y > 9840) z += sst(9840, 11440, y) * 500; void k; void nz; return z;
}
function paint(P) {
  const g = P.g; P.all(0x6e7a44); P.blots(360, 160, 620, [0x64723e, 0x7a8248, 0x5a6a38, 0x7c7646], 0.7);
  const tone = [[0xa8987c, 0x98896e, 0xb4a488, 0x9f9074, 0x8e8068], [0x948c82, 0x867e76, 0xa0988e, 0x8c847c, 0x7a736c], [0xb0a690, 0xa29884, 0xbcb29c, 0xa89e8a, 0x968c78]], grit = [0x6e6250, 0x5a544e, 0x7a705e], Yk = [Y(-7900), WARD[0].gate[1], WARD[1].gate[1], Y(8200)];
  for (let k = 0; k < 3; k++) { g.save(); g.beginPath(); g.rect(-WARD[k].w - 60, Yk[k], 2 * WARD[k].w + 120, Yk[k + 1] - Yk[k]); g.clip(); g.fillStyle = '#' + grit[k].toString(16).padStart(6, '0'); g.fillRect(-4600, Yk[k], 9200, Yk[k + 1] - Yk[k]); P.setts(new Line([[0, Yk[k] - 60], [0, Yk[k + 1] + 60]], 0), 2 * WARD[k].w + 200, { row: 78, stone: 108, cols: tone[k], grit: grit[k] }); g.restore(); }
  // the streets: flags up the middle of the town, from gate to square to gate
  const w_ = (L) => L.map(([x, y]) => [X(x, y), Y(y)]), st = [new Line(w_([[0, -8300], [0, -6300], [-20, -5250]]), 2), new Line(w_([[0, -5250], [-700, -4300], [-1300, -3500], [-1300, -2970]]).concat(w_([[-1300, -2970]]).map(([x]) => [x, Y(-1700)])), 3), new Line([[WARD[0].gate[0], Y(-1900)], ...w_([[-900, -1100], [450, 100]])], 3), new Line(w_([[450, 100], [1000, 900], [1300, 1700], [1300, 2230]]).concat([[WARD[1].gate[0], Y(3500)]]), 3), new Line([[WARD[1].gate[0], Y(3300)], ...w_([[900, 4200], [-200, 5300]])], 3), new Line(w_([[-200, 5300], [0, 6500], [0, 8000]]), 2)];
  for (const L of st) { P.stroke(L, 620, 0x5e5446, 0.35, { rag: 0.12 }); P.setts(L, 520, { row: 120, stone: 150, cols: [0xc2b69e, 0xb2a68e, 0xcec2aa, 0xa99d86], grit: 0x746a58 }); for (const o of [-275, 275]) P.stroke(L, 34, 0x4e463a, 0.8, { off: o, rag: 0.1 }); }
  // the squares: rings of stone about the mast
  WARD.forEach((W, k) => { const [x, y] = W.sq, R = W.r, c2 = [[0xb09a78, 0x9a8464], [0x8e8a86, 0x787470], [0xbcb298, 0xa39a82]][k]; g.fillStyle = '#5e5446'; g.beginPath(); g.arc(x, y, R + 26, 0, 7); g.fill(); for (let r = R; r > 90; r -= 92) { const n = Math.max(8, Math.round(6.283 * r / 112)); for (let i = 0; i < n; i++) { const a0 = (i + (r / 92 % 2 < 1 ? 0.5 : 0)) / n * 6.283, a1 = a0 + 6.283 / n - 0.07 * 100 / r, band = Math.abs(r - R * 0.62) < 60; g.fillStyle = P.r() < 0.5 ? '#' + (band ? [0xa8483a, 0x2f7a6c, 0x44688e][k] : c2[0]).toString(16) : '#' + (band ? [0x96402f, 0x2a6c60, 0x3a5a7e][k] : c2[1]).toString(16); g.globalAlpha = 0.72 + 0.28 * P.r(); g.beginPath(); g.arc(x, y, r - 4, a0, a1); g.arc(x, y, r - 84, a1, a0, true); g.closePath(); g.fill(); } } g.globalAlpha = 1; });
  // the raised yards: brick for the quay, cinders for the smiths, turf for the chapel
  { const Q = YARD[0]; g.fillStyle = '#8a6a4e'; g.fillRect(Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0); for (let y = Q.y0; y < Q.y1; y += 46) for (let x = Q.x0 + ((y / 46) % 2) * 45; x < Q.x1; x += 92) { g.fillStyle = P.pick(['#a87858', '#9a6c4e', '#b28462', '#8e6248']); g.fillRect(x + 3, y + 3, 86, 40); } }
  { const Q = YARD[1]; g.fillStyle = '#5c5550'; g.fillRect(Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0); P.blots(60, 60, 260, [0x4a4440, 0x6a625a, 0x3e3936, 0x70685e], 0.6, null, [Q.x0 + 80, Q.y0 + 80, Q.x1 - 80, Q.y1 - 80]); }
  { const Q = YARD[2]; g.fillStyle = '#6a8242'; g.fillRect(Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0); P.blots(50, 80, 300, [0x5e763a, 0x788e4a, 0x66803e], 0.7, null, [Q.x0 + 60, Q.y0 + 60, Q.x1 - 60, Q.y1 - 60]); P.road(new Line(w_([[1300, 5400], [1700, 5420]]), 0), 420, { bed: 0xb0a488, dark: 0x8c8068, pale: 0xc4b89c, verge: 0x7a8a4c }); }
  // moss in the corners, and the Blight's stain about each knot
  P.blots(240, 50, 220, [0x6a7a40, 0x5c6c38, 0x76803e], 0.5, (x, y) => Math.abs(x) > WIDTH(y) - 800 && Math.abs(x) < WIDTH(y), [-4300, Y(-7500), 4300, Y(7600)]); P.blots(170, 40, 170, [0x6e6048, 0x5e5240], 0.4, null, [-4200, Y(-7500), 4200, Y(7600)]); for (const W of WARD) { P.blot(W.sq[0], W.sq[1], 520, 0x4a3a30, 0.5); P.blot(W.sq[0], W.sq[1], 330, 0x3a2c26, 0.7); }
}
// ---- the houses: [x, y, yaw of the front, frontage, depth, floors, seed, roof]
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const HOUSES = [
  // the Market Ward: down the west wall, either side of the street in, the quay, along the foot of the next terrace
  ...row(8, (i) => [-3960, -8750 + i * 600, 0, 440 + 40 * (i % 2), 460, 1 + (i * 2) % 3, 11 + i, [0, 1, 2, 0, 3, 1, 2, 4][i]]), ...[[-1350, -8800, 0, 0], [-1350, -8250, 0, 2], [-1860, -8800, 180, 1], [-1860, -8250, 180, 3], [1350, -8800, 180, 1], [1350, -8250, 180, 0], [1860, -8800, 0, 2], [1860, -8250, 0, 4]].map(([x, y, a, r], i) => [x, y, a, 460, 460, 1 + i % 2, 21 + i, r]), ...row(5, (i) => [4030, -8350 + i * 560, 180, 460, 440, 1 + (i + 1) % 2, 31 + i, [2, 0, 1, 3, 0][i]]), ...[-3380, -2820, -760, -200, 360, 920, 1480, 2040].map((x, i) => [x, Y(-3330), -90, 460, 420, 1 + i % 2, 41 + i, [1, 0, 3, 2, 0, 1, 4, 2][i]]),
  // the Smiths' Ward: the strip over the wall, the east wall, the north side
  ...[-3560, -3000, -740, -180, 380, 940, 1500, 2060, 2620, 3180].map((x, i) => [x, Y(-2470), 90, 460, 440, 1 + (i + 1) % 2, 51 + i, [3, 0, 3, 1, 4, 3, 0, 2, 1, 3][i]]), ...row(7, (i) => [3870, -1750 + i * 570, 180, 460, 440, 1 + i % 3, 111 + i, [0, 3, 1, 3, 2, 0, 4][i]]), ...[-1500, -940, -380, 180, 740].map((x, i) => [x, Y(1860), -90, 460, 420, 1 + i % 2, 71 + i, [1, 3, 0, 2, 1][i]]),
  // the Chapel Ward: the strip, the west wall, either side of the keep's road
  ...[-3500, -2940, -2380, -1820, -1260, -700, -140, 420, 980, 2660, 3220].map((x, i) => [x, Y(2760), 90, 460, 440, 1 + i % 2, 81 + i, [3, 4, 0, 1, 3, 2, 0, 1, 4, 3, 0][i]]), ...row(8, (i) => [-3690, 4560 + i * 570, 0, 460, 440, 1 + (i + 1) % 3, 121 + i, [1, 3, 0, 4, 1, 2, 0, 3][i]]), ...[-1850, -1290, 1290, 1850].map((x, i) => [x, Y(7180), -90, 460 - 20 * (i % 2), 420, 2 - i % 2, 101 + i, [3, 1, 0, 2][i]])].map((q) => ({ x: q[0], y: q[1], yaw: q[2], w: q[3], d: q[4], fl: q[5], seed: q[6], roof: q[7], k: q[1] < WARD[0].gate[1] ? 0 : q[1] < WARD[1].gate[1] ? 1 : 2 }));
export const LAMPS = [[[-330, -7300], [330, -6700], [-330, -6150], [-900, -5900], [1000, -5950], [1150, -4700], [-1150, -4650], [-1750, -3500], [-850, -3500], [-2500, -5500], [2350, -4700], [1900, -3700]], [[-1700, -1800], [-900, -1700], [-550, -650], [1500, -800], [1600, 900], [-500, 950], [800, 1700], [1800, 1700], [-2050, -1000], [2350, -1100], [-2050, 1000]], [[900, 3450], [1700, 3450], [-1300, 4400], [900, 4300], [-1300, 6200], [700, 6350], [-480, 7000], [480, 7000], [-2150, 5300], [1500, 5000], [1500, 5800]]].map((L) => L.map(([x, y]) => [X(x, y), Y(y)]));

export function buildWards(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 2800, height, paint, rock: 0xa89a80, rock2: 0x877b66, px: 10.2 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 311), { S, put, body, round, scatter, rr, pick, open, h } = K, Hs = T_.houseDims;
  // ---- shut: outside the town walls, and the ground beyond the way in and the way on
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy), X_ = wx - cx, Y_ = wz - cy; if (Math.abs(X_) > WIDTH(Y_) - 10 || Y_ < Y(-7560) || Y_ > Y(7560)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- the town's own walls, down either side, and what is past them: the hill going away to the woods
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const a = [Y(-7800), WARD[0].gate[1] + 110, WARD[1].gate[1] + 110][k], b = [WARD[0].gate[1] + 110, WARD[1].gate[1] + 110, Y(7800)][k], X = sd * (WARD[k].w + 110), n = Math.round((b - a) / 1150), l = (b - a) / n, H = 560; for (let i = 0; i < n; i++) { const y = a + (i + 0.5) * l; put(C.cwall(Math.round(l / 10) * 10 + 10, H + 80, 200, (i + k * 5) % 7), X, y, level(y) - 90, 90, 1); if (i) S(C.ctower(210, 900, (i * 3 + k * 7) % 11 + 1, ['red', 'teal', 'red'][k], 2.8, 1, i + k), X, a + i * l, 0, 1, -40); } M.Blocker(V(X, (a + b) / 2, level(a) + 1200), V(170, b - a, 2600)); }
  { const L = [farTree(1500, 1, 0x4e6238, 1), farTree(1400, 0, 0x5c7040, 2), farTree(1700, 1, 0x445832, 3)]; scatter(180, [-hx - 2500, -hy - 1700, hx + 2500, hy + 1200], 320, (x, y) => Math.abs(x) > WIDTH(y) + 700, (x, y) => S(pick(L), x, y, rr(0, 360), rr(0.7, 1.15), -40)); }
  // ---- the gate you came in by (the last map's), shut behind you
  { const y0 = Y(-7800), z = h(0, y0); put(C.archWall(1500, 1250, 300, 620, 720, 6), 0, y0, z - 10, 0, 1); body(0, y0, 1500, 320, 1250); for (const sd of [-1, 1]) { put(C.ctower(340, 1650, 17 + sd, sd > 0 ? 'teal' : 'red', 3.2, 1.1, sd > 0 ? 0.4 : 2.7), sd * 980, y0 - 20, z - 20, 0, 1); round(sd * 980, y0 - 20, 390, 1800); for (const [u, l] of [[2040, 1580], [3620, 1580]]) { put(C.cwall(l, 1150, 240, 9 + sd), sd * u, y0 - 40, z - 10, 0, 1); body(sd * u, y0 - 40, l, 280, 1150); } put(C.rootWall(700, 640, 23, sd), 0, y0 + 100, z - 20, 0, 1); } }
  // ---- the two walls between the wards, their gatehouses, and the streets cut up through them
  for (let k = 0; k < 2; k++) { const [gx, gy] = WARD[k].gate, W = WARD[k].w + 40, z = WARD[k].z1, H = WARD[k + 1].z - z + 110; for (const sd of [-1, 1]) { const a = gx + sd * 540, b = sd * W, w = Math.abs(b - a), x = (a + b) / 2, n = Math.ceil(w / 1500); for (let i = 0; i < n; i++) put(C.cwall(Math.round(w / n), H, 210, (i * 3 + k + sd) & 7), a + (b - a) * (i + 0.5) / n, gy, z - 20, 0, 1); body(x, gy, w, 230, H + 40, 0, { z: z - 80 }); M.Blocker(V(x, gy, z + H + 700), V(w, 60, 1400));
      // the lane's own walls
      put(C.cwall(RUN - 120, H - 20, 110, 3 + k), gx + sd * (LANE + 62), gy + RUN / 2 + 60, z - 30, 90, 1); body(gx + sd * (LANE + 62), gy + RUN / 2 + 60, 130, RUN - 100, H + 30, 0, { z: z - 60 }); M.Blocker(V(gx + sd * (LANE + 62), gy + RUN / 2 + 40, z + H + 600), V(60, RUN - 160, 1200));
      S(C.ctower(200, GH, 5 + k * 2 + sd, sd > 0 ? 'red' : 'teal', 3, 1.1, sd), gx + sd * 590, gy - 40, 0, 1, -40); round(gx + sd * 590, gy - 40, 240, 1100); put(C.wallBanner(150, 420, C.CC.cloth, 5 + sd), gx + sd * 330, gy - 146, z + 850, -90, 0.62); }
    put(C.archWall(1160, GH, 260, 660, 600, 3 + k), gx, gy, z - 20, 0, 1); M.Solid(V(gx, gy, z + 790), V(720, 260, 360), false); for (const sd of [-1, 1]) body(gx + sd * 445, gy, 230, 260, GH); M.Blocker(V(gx, gy, z + GH + 700), V(1000, 60, 1400)); }
  // ---- the way into the keep, and the keep itself over everything
  { const y1 = Y(7760), z = h(0, y1 - 60); put(C.archWall(1700, 1700, 340, 660, 800, 9), 0, y1, z - 10, 0, 1); body(0, y1, 1700, 360, 1700); for (const s of [-1, 1]) { const D = C.doorLeaf(330, 800); put(D, s * 330, y1 - 70, z, s > 0 ? 180 : 0, 1); put(C.ctower(400, 2100, 27 + s, s > 0 ? 'red' : 'teal', 3.3, 1.1, s > 0 ? 0.4 : 2.7), s * 1130, y1, z - 30, 0, 1); round(s * 1130, y1, 460, 2200); for (const u of [2110, 3430]) { put(C.cwall(1320, 1300, 260, 5 + s), s * u, y1 + 30, z - 10, 0, 1); body(s * u, y1 + 30, 1320, 300, 1300); } put(C.wallBanner(260, 780, C.CC.cloth, 7 + s), s * 540, y1 - 180, z + 1420, -90, 1); S(C.kingStatue(1, 1), s * 620, y1 - 430, s > 0 ? 180 : 0, 1.4); round(s * 620, y1 - 430, 140, 520); } }
  put(C.keepFar(), 0, 18800, 1250, 0, 2.35);

  // ---- the houses
  for (const q of HOUSES) { const D = Hs(q.w, q.d, q.fl); S(T_.townHouse(q.w, q.d, q.fl, q.seed, q.roof), q.x, q.y, q.yaw, 1, -6); body(q.x, q.y, q.d + 30, q.w + 20, D.eave, q.yaw); const c = Math.cos(q.yaw * Math.PI / 180), s = Math.sin(q.yaw * Math.PI / 180); M.Solid(V(q.x, q.y, h(q.x, q.y) + (D.eave + D.top) / 2), V(q.d + 40, q.w * 0.5, D.top - D.eave), false, q.yaw); void c; void s; }
  // ---- the raised yards' walls
  YARD.forEach((Q, i) => { const z = level((Q.y0 + Q.y1) / 2) - 4, seg = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0); if (l < 120) return; const a = Math.atan2(y1 - y0, x1 - x0) * 57.2958, x = (x0 + x1) / 2, y = (y0 + y1) / 2; put(T_.terraceWall(Math.round(l), Q.h + 46, i + 1), x, y, level(y) - 4, a, 1); body(x, y, l, 120, Q.h + 60, a, { z: level(y) - 60 }); }, cut = (a, b, L) => { let P = [[a, b]]; for (const [u, v] of L) P = P.flatMap(([p, q]) => (v < p || u > q ? [[p, q]] : [[p, u], [v, q]])); return P.filter(([p, q]) => q - p > 60); }; void z;
    const ry = (x) => Q.ramps.filter((r) => r[4] === 'x' && (Math.abs(r[0] - x) < 5 || Math.abs(r[1] - x) < 5)).map((r) => [r[2], r[3]]), rx = (y) => Q.ramps.filter((r) => r[4] === 'y' && (Math.abs(r[2] - y) < 5 || Math.abs(r[3] - y) < 5)).map((r) => [r[0], r[1]]);
    for (const x of [Q.x0, Q.x1]) if (Math.abs(x) < WIDTH(Q.y0) - 100) for (const [a, b] of cut(Q.y0, Q.y1, ry(x))) seg(x, a, x, b); for (const y of [Q.y0, Q.y1]) for (const [a, b] of cut(Math.max(Q.x0, -WIDTH(y)), Math.min(Q.x1, WIDTH(y)), rx(y))) seg(a, y, b, y); });

  const hedgeRow = (x, y, a) => { K.S(T_.kerbBed(560, 160), x, y, a); const c = Math.cos(a / 57.2958), s = Math.sin(a / 57.2958); for (let i = 0; i < 5; i++) { const u = -200 + i * 100; K.S(bush(70 + 8 * (i % 2), [0x6e8a3a, 0x7a9440, 0x62803a][i % 3], i % 2 ? 0 : 0xf0b8c8, 1 + i % 3), x + c * u, y + s * u, i * 77, 1, 14); } K.body(x, y, 560, 160, 150, a); };
  // ---- what each ward has in it (as it was drawn: X, Y put it where it is now). The Market Ward: stalls about the square, a well, carts, goods
  { const S = (p, x, y, ...a) => K.S(p, X(x, y), Y(y), ...a), body = (x, y, ...a) => K.body(X(x, y), Y(y), ...a), round = (x, y, ...a) => K.round(X(x, y), Y(y), ...a), h = (x, y) => K.h(X(x, y), Y(y)), lit = (x, y, ...a) => K.lit(X(x, y), Y(y), ...a), glow = (g, x, y, ...a) => K.glow(g, X(x, y), Y(y), ...a), solid = (x, y, z, v, a) => M.Solid(V(X(x, y), Y(y), z), v, false, a);
  for (const [x, y, a, g, kind] of [[-1450, -5400, 0, 0, 1], [-1420, -4900, 10, 1, 0], [1330, -5000, 175, 1, 1], [450, -3790, -90, 0, 1], [980, -3790, -95, 1, 1], [-2660, -4850, 0, 1, 1], [-2660, -6650, 0, 2, 1]]) { S(kind ? marketStall(320, 1 + g, g) : stallWreck(320, 1 + g), x, y, a); body(x, y, 170, 330, kind ? 230 : 90, a); }
  S(well(70), -2150, -5700, 0, 1.3); round(-2150, -5700, 110, 190); for (const [x, y, a] of [[-2650, -3650, 100], [1750, -7150, 10]]) { S(cart(1, 1), x, y, a); body(x, y, 200, 130, 110, a); } for (const [x, y] of [[-1510, -4600], [-1450, -4690], [720, -3730], [2300, -6800], [2390, -6770], [2300, -6700], [3080, -4680]]) { S(crate(80, 1), x, y, rr(0, 90)); body(x, y, 84, 84, 80); } for (const [x, y] of [[-1330, -4640], [2420, -6680], [820, -3700]]) for (let i = 0; i < 4; i++) S(i % 2 ? pumpkin(34) : sack(30), x + rr(-60, 60), y + rr(-60, 60), rr(0, 360));
  // The Smiths' Ward: the forge on its yard, chimneys, racks, anvils, stacks of wood
  S(smithy(1), -2700, 520, 0, 1.15); body(-2700, 520, 620, 700, 460, 0); S(C.ctower(130, 860, 4, '', 1), -2920, -300, 0, 1, -20); round(-2920, -300, 160, 900); for (const [x, y, a] of [[-2220, 700, 30]]) { S(anvil(), x, y, a); round(x, y, 50, 80); } S(grindstone(), -3080, -560, 40); round(-3080, -560, 60, 90); for (const [x, y, a] of [[-3080, -1050, 90], [2900, 1330, 0]]) { S(woodpile(220, 4, 1), x, y, a); body(x, y, 220, 60, 110, a); } for (const [x, y, a] of [[-420, -960, 60], [1560, 760, 45]]) { S(weaponRack(400, 1), x, y, a); body(x, y, 400, 60, 150, a); } for (const [x, y, a] of [[2350, -1750, 0]]) { S(cart(0, 1), x, y, a); body(x, y, 200, 130, 110, a); } lit(-2400, 520, h(-2400, 520) + 170, { r: 1, g: 0.52, b: 0.2 }, 1000);
  for (const [x, y] of [[-2020, 1170], [-2020, -1080], [1350, -1100], [-300, 1200]]) { const B = brazier(0); S(B.main, x, y); glow(B.glow, x, y, h(x, y)); round(x, y, 46, 170); lit(x, y, h(x, y) + 190, { r: 1, g: 0.62, b: 0.28 }, 900); }
  // The Chapel Ward: the chapel on its green with the graves behind, hedges, a fountain, beds of herbs
  S(T_.chapel(), 2300, 5450, 180); body(2300, 5450, 1060, 520, 430, 180); solid(2300, 5450, h(2300, 5450) + 620, V(1060, 260, 400), 0); S(C.ctower(190, 1050, 8, 'teal', 3.4, 1.1, 2), 2830, 5060, 0, 1, -20); round(2830, 5060, 220, 1200); for (let i = 0; i < 7; i++) { const x = i < 5 ? 2990 - (i % 5) * 40 * (i % 2) : 1500 + (i - 5) * 60, y = i < 5 ? 5900 + i * 165 : 6350 + (i - 5) * 190; S(i % 4 ? headstone(1 + i % 3) : graveCross(130, 1 + i, 0), x, y, 180 + rr(-9, 9)); round(x, y, 26, 110); } S(tree(560, 0x6a8a3a, 2, 0), 1560, 4460, 40); round(1560, 4460, 50, 300); S(tree(480, 0x7a9a3e, 3, 0), 2650, 6480, 10); round(2650, 6480, 45, 260);
  for (const [x, y, a] of [[-1500, 4600, 90], [-1500, 6000, 90]]) hedgeRow(X(x, y), Y(y), a); S(fountain(230, 1), -2050, 7150, 0); round(-2050, 7150, 250, 200); for (const [x, y, a] of [[-2100, 3600, 0], [-1500, 3600, 0], [-900, 3600, 0]]) { S(herbBed(320, 180, 1), x, y, a); body(x, y, 320, 180, 40, a, { walk: true }); }
  for (const [x, y] of [[-560, -7350], [560, -7350], [2700, 3420]]) { S(planter(48, pick([0xf08aa8, 0xf0b43a, 0xd8483a]), 1), x, y); round(x, y, 56, 80); } }
  // ---- and out in the middle of each, something to go round: stalls back to back, the smiths' stacks of wood about a chimney, kings in stone
  const turn = (x, y, a, u, v) => { const c = Math.cos(a / 57.2958), s = Math.sin(a / 57.2958); return [x + c * u - s * v, y + s * u + c * v]; };
  const stalls = (x, y, a, g) => { for (const e of [-1, 1]) { const [u, v] = turn(x, y, a, e * 100, 0); S(marketStall(320, 1 + (g + (e > 0 ? 1 : 0)) % 3, (g + (e > 0 ? 2 : 0)) % 3), u, v, a + (e > 0 ? 0 : 180)); } body(x, y, 380, 340, 230, a); for (let i = 0; i < 3; i++) { const [u, v] = turn(x, y, a, -110 + i * 110, 232); S(i === 1 ? sack(32) : crate(74, 1), u, v, i * 37); body(u, v, 78, 78, 74); } };
  for (const [x, y, a, g] of [[-420, -4760, 8, 0], [1650, -4980, -14, 1], [1250, -7820, 20, 2], [-1350, -7700, -10, 1]]) stalls(x, y, a, g);
  const stack = (x, y, a, sd) => { S(C.ctower(120, 720, sd, '', 1), x, y, a, 1, -20); round(x, y, 150, 760); for (const [u, v, q] of [[260, 0, 90], [-260, 0, 90], [0, 270, 0]]) { const [px, py] = turn(x, y, a, u, v); S(woodpile(220, 4, 1), px, py, a + q, 1.25); body(px, py, 275, 80, 140, a + q); } K.lit(x, y, h(x, y) + 160, { r: 1, g: 0.55, b: 0.24 }, 620); };
  for (const [x, y, a, sd] of [[-1050, -900, 20, 3], [2450, -1050, -30, 6], [-1250, 1350, 75, 9]]) stack(x, y, a, sd);
  const king = (x, y, a, k) => { S(C.kingStatue(1, k), x, y, a, 1.35); round(x, y, 140, 520); for (let i = 0; i < 4; i++) { const [u, v] = turn(x, y, a + 45 + i * 90, 250, 0); S(planter(48, pick([0xf08aa8, 0xf0b43a, 0xd8483a]), 1), u, v); round(u, v, 56, 80); } };
  for (const [x, y, a, k] of [[1250, 5150, 200, 1], [-1750, 5050, -40, 2], [950, 8150, 160, 1]]) king(x, y, a, k); hedgeRow(-1600, 8250, 30);
  // lamps down every street (lit by the rule when their ward is taken), pennants at the gates
  LAMPS.forEach((L) => L.forEach(([x, y], i) => { K.S(C.wayLamp(1), x, y, i * 97); round(x, y, 24, 240, { walk: true }); }));
  // the Blight's own: beds of it in the corners, spilt stone
  scatter(60, [-3900, Y(-7300), 3900, Y(7300)], 460, (x, y) => open(x, y, 90) && WARD.every((W) => Math.hypot(x - W.sq[0], y - W.sq[1]) > W.r + 120), (x, y, i) => { if (i % 3) S(toadstoolCluster(pick([1, 1.6, 2.4]), 0xc8442e, 1 + i % 3), x, y, rr(0, 360)); else S(rubble(100, 1 + i % 2), x, y, rr(0, 360)); }); scatter(34, [-4200, Y(-7400), 4200, Y(7400)], 340, (x, y) => open(x, y, 40) && !open(x, y, 170), (x, y, i) => S(bush(56, 0x6e8a3a, 0, 1 + i % 3), x, y, rr(0, 360), 1, -8));

  const spots = { spawn: [0, Y(-7150)], yaw: Math.PI, exit: [0, Y(7150)], textYaw: -90, box: [620, Y(6900)], bench: [-1950, Y(6750)], benchYaw: 0, chest: [620, Y(6900)], chestYaw: 180, ammo: [-560, Y(-6900)], ammoYaw: 0 };
  return { terrain: T, spots, noSector: true, keep: WARD.map((W) => [W.sq[0], W.sq[1], 420]), bossAt: null, turf: { flowers: 0.02, tall: 20 } };
}
