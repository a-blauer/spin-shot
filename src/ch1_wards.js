// (NOTES 449) Chapter 1, the third map: the Lower Wards. The castle's town, climbing the hill to the keep in three terraces, each shut in
// by a wall with one gate in it: the Market Ward, the Smiths' Ward, the Chapel Ward. The Blight has it; the gnomes who live there are
// behind their shutters. In the middle of each ward stands a mast with the ward's banner held down in a knot of root. It goes up as the
// horde goes down, and when it is up the ward is taken: the lamps are lit, the flags come out, the next gate opens
// (rules_ch1.js LowerWards).
//
// Local frame: x east, y north, up the hill. Ward 1 y -7500 to -2960, ground 240; ward 2 y -2960 to 2240, 760; ward 3 y 2240 to 7650,
// 1290. Each gate stands in its wall at the foot of a street cut up through the next terrace.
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
import { hedge, fountain } from './dest_props_garden.js';

export const WARD = [
  { name: 'the Market Ward', y0: -7500, y1: -2960, z: 240, z1: 310, w: 3400, sq: [0, -5250], r: 1050, gate: [-1300, -2960] },
  { name: 'the Smiths’ Ward', y0: -1960, y1: 2240, z: 760, z1: 830, w: 3150, sq: [450, 100], r: 980, gate: [1300, 2240] },
  { name: 'the Chapel Ward', y0: 3240, y1: 7650, z: 1290, z1: 1345, w: 2950, sq: [-200, 5300], r: 1080, gate: [0, 7650] }];
export const RUN = 1000, LANE = 300, GH = 940;   // a gate's street: how far it climbs, half its width; how high a gatehouse stands
// raised yards inside the wards: [x0, x1, y0, y1, how high, ramps: [x0, x1, y0, y1, 'x' | 'y', where it is at the top]]
const YARD = [
  { x0: 2150, x1: 3550, y0: -6950, y1: -4550, h: 190, ramps: [[2400, 3000, -4550, -4000, 'y', -4550], [1650, 2150, -6050, -5550, 'x', 2150]] },
  { x0: -3300, x1: -1850, y0: -1250, y1: 1350, h: 200, ramps: [[-2800, -2200, 1350, 1900, 'y', 1350], [-1850, -1300, -500, 50, 'x', -1850]] },
  { x0: 1350, x1: 3150, y0: 4250, y1: 6750, h: 170, ramps: [[850, 1350, 5100, 5700, 'x', 1350], [1900, 2500, 6750, 7250, 'y', 6750]] }];
const yard = (x, y) => { let z = 0; for (const Q of YARD) { const e = 45; z = Math.max(z, Q.h * sst(Q.x0 - e, Q.x0 + e, x) * (1 - sst(Q.x1 - e, Q.x1 + e, x)) * sst(Q.y0 - e, Q.y0 + e, y) * (1 - sst(Q.y1 - e, Q.y1 + e, y))); for (const [a, b, c, d, ax, top] of Q.ramps) { if (x < a - 20 || x > b + 20 || y < c - 20 || y > d + 20) continue; const lo = ax === 'x' ? (top === b ? a : b) : top === d ? c : d; z = Math.max(z, Q.h * clamp(((ax === 'x' ? x : y) - lo) / (top - lo), 0, 1)); } } return z; };
// the hill
export function level(y) { for (let k = 0; k < 3; k++) { const W = WARD[k]; if (y < W.gate[1] || k === 2) return lerp(W.z, W.z1, clamp((y - (k ? WARD[k - 1].gate[1] : W.y0)) / (W.gate[1] - (k ? WARD[k - 1].gate[1] : W.y0)), 0, 1)); } return 0; }
const WIDTH = (y) => { const a = WARD[0], b = WARD[1], c = WARD[2]; return y < a.gate[1] ? a.w : y < b.gate[1] ? b.w : c.w; };
function height(x, y) {
  let z = 0; const k = y < WARD[0].gate[1] + 60 ? 0 : y < WARD[1].gate[1] + 60 ? 1 : 2; z = level(y);
  for (let i = 0; i < 2; i++) { const [gx, gy] = WARD[i].gate, u = y - gy; if (u > -60 && u < RUN + 10) { const lo = WARD[i].z1, hi = level(Math.max(gy + 1, y)), lane = 1 - sst(LANE + 5, LANE + 85, Math.abs(x - gx)), up = lerp(lo, hi, sst(-50, 50, u)), rp = lerp(lo, level(gy + RUN), clamp((u - 60) / (RUN - 60), 0, 1)); z = lerp(up, rp, lane); } }
  z += yard(x, y); const off = Math.abs(x) - WIDTH(y); if (off > 260) z -= sst(260, 2600, off) * (z + 500) * 0.9 - hills(x, y, 1700, 7) * 160 * sst(500, 1500, off); if (y < -8000) z -= sst(-8000, -9600, y) * 0; if (y > 8000) z += sst(8000, 9600, y) * 500; void k; void nz; return z;
}
function paint(P) {
  const g = P.g; P.all(0x6e7a44); P.blots(260, 160, 620, [0x64723e, 0x7a8248, 0x5a6a38, 0x7c7646], 0.7);
  const tone = [[0xa8987c, 0x98896e, 0xb4a488, 0x9f9074, 0x8e8068], [0x948c82, 0x867e76, 0xa0988e, 0x8c847c, 0x7a736c], [0xb0a690, 0xa29884, 0xbcb29c, 0xa89e8a, 0x968c78]], grit = [0x6e6250, 0x5a544e, 0x7a705e], Y = [-7900, WARD[0].gate[1], WARD[1].gate[1], 8200];
  for (let k = 0; k < 3; k++) { g.save(); g.beginPath(); g.rect(-WARD[k].w - 60, Y[k], 2 * WARD[k].w + 120, Y[k + 1] - Y[k]); g.clip(); g.fillStyle = '#' + grit[k].toString(16).padStart(6, '0'); g.fillRect(-4000, Y[k], 8000, Y[k + 1] - Y[k]); P.setts(new Line([[0, Y[k] - 60], [0, Y[k + 1] + 60]], 0), 2 * WARD[k].w + 200, { row: 78, stone: 108, cols: tone[k], grit: grit[k] }); g.restore(); }
  // the streets: flags up the middle of the town, from gate to square to gate
  const st = [new Line([[0, -8300], [0, -6300], [-20, -5250]], 2), new Line([[0, -5250], [-700, -4300], [-1300, -3500], [-1300, -1700]], 3), new Line([[-1300, -1900], [-900, -1100], [450, 100]], 3), new Line([[450, 100], [1000, 900], [1300, 1700], [1300, 3500]], 3), new Line([[1300, 3300], [900, 4200], [-200, 5300]], 3), new Line([[-200, 5300], [0, 6500], [0, 8000]], 2)];
  for (const L of st) { P.stroke(L, 620, 0x5e5446, 0.35, { rag: 0.12 }); P.setts(L, 520, { row: 120, stone: 150, cols: [0xc2b69e, 0xb2a68e, 0xcec2aa, 0xa99d86], grit: 0x746a58 }); for (const o of [-275, 275]) P.stroke(L, 34, 0x4e463a, 0.8, { off: o, rag: 0.1 }); }
  // the squares: rings of stone about the mast
  WARD.forEach((W, k) => { const [x, y] = W.sq, R = W.r, c2 = [[0xb09a78, 0x9a8464], [0x8e8a86, 0x787470], [0xbcb298, 0xa39a82]][k]; g.fillStyle = '#5e5446'; g.beginPath(); g.arc(x, y, R + 26, 0, 7); g.fill(); for (let r = R; r > 90; r -= 92) { const n = Math.max(8, Math.round(6.283 * r / 112)); for (let i = 0; i < n; i++) { const a0 = (i + (r / 92 % 2 < 1 ? 0.5 : 0)) / n * 6.283, a1 = a0 + 6.283 / n - 0.07 * 100 / r, band = Math.abs(r - R * 0.62) < 60; g.fillStyle = P.r() < 0.5 ? '#' + (band ? [0xa8483a, 0x2f7a6c, 0x44688e][k] : c2[0]).toString(16) : '#' + (band ? [0x96402f, 0x2a6c60, 0x3a5a7e][k] : c2[1]).toString(16); g.globalAlpha = 0.72 + 0.28 * P.r(); g.beginPath(); g.arc(x, y, r - 4, a0, a1); g.arc(x, y, r - 84, a1, a0, true); g.closePath(); g.fill(); } } g.globalAlpha = 1; });
  // the raised yards: brick for the quay, cinders for the smiths, turf for the chapel
  { const Q = YARD[0]; g.fillStyle = '#8a6a4e'; g.fillRect(Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0); for (let y = Q.y0; y < Q.y1; y += 46) for (let x = Q.x0 + ((y / 46) % 2) * 45; x < Q.x1; x += 92) { g.fillStyle = P.pick(['#a87858', '#9a6c4e', '#b28462', '#8e6248']); g.fillRect(x + 3, y + 3, 86, 40); } }
  { const Q = YARD[1]; g.fillStyle = '#5c5550'; g.fillRect(Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0); P.blots(60, 60, 260, [0x4a4440, 0x6a625a, 0x3e3936, 0x70685e], 0.6, null, [Q.x0 + 80, Q.y0 + 80, Q.x1 - 80, Q.y1 - 80]); }
  { const Q = YARD[2]; g.fillStyle = '#6a8242'; g.fillRect(Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0); P.blots(50, 80, 300, [0x5e763a, 0x788e4a, 0x66803e], 0.7, null, [Q.x0 + 60, Q.y0 + 60, Q.x1 - 60, Q.y1 - 60]); P.road(new Line([[1300, 5400], [1700, 5420]], 0), 420, { bed: 0xb0a488, dark: 0x8c8068, pale: 0xc4b89c, verge: 0x7a8a4c }); }
  // moss in the corners, and the Blight's stain about each knot
  P.blots(170, 50, 220, [0x6a7a40, 0x5c6c38, 0x76803e], 0.5, (x, y) => Math.abs(x) > WIDTH(y) - 800 && Math.abs(x) < WIDTH(y), [-3400, -7500, 3400, 7600]); P.blots(120, 40, 170, [0x6e6048, 0x5e5240], 0.4, null, [-3300, -7500, 3300, 7600]); for (const W of WARD) { P.blot(W.sq[0], W.sq[1], 520, 0x4a3a30, 0.5); P.blot(W.sq[0], W.sq[1], 330, 0x3a2c26, 0.7); }
}
// ---- the houses: [x, y, yaw of the front, frontage, depth, floors, seed, roof]
export const HOUSES = [
  // the Market Ward: down the west wall, either side of the street in, the quay, along the foot of the next terrace
  ...[-7000, -6400, -5800, -5200, -4600, -4000].map((y, i) => [-3060, y, 0, 440 + 40 * (i % 2), 460, 1 + (i * 2) % 3, 11 + i, [0, 1, 2, 0, 3, 1][i]]), ...[[-800, -7050, 0, 0], [-800, -6500, 0, 2], [-1310, -7050, 180, 1], [-1310, -6500, 180, 3], [800, -7050, 180, 1], [800, -6500, 180, 0], [1310, -7050, 0, 2], [1310, -6500, 0, 4]].map(([x, y, a, r], i) => [x, y, a, 460, 460, 1 + i % 2, 21 + i, r]), ...[-6620, -6060, -5500, -4940].map((y, i) => [3130, y, 180, 460, 440, 1 + (i + 1) % 2, 31 + i, [2, 0, 1, 3][i]]), ...[-2700, -2140, -420, 140, 700, 1260].map((x, i) => [x, -3330, -90, 460, 420, 1 + i % 2, 41 + i, [1, 0, 3, 2, 0, 1][i]]),
  // the Smiths' Ward: the strip over the wall, the east wall, the north side
  ...[-2700, -2140, -380, 180, 740, 1300, 1860, 2420].map((x, i) => [x, -2470, 90, 460, 440, 1 + (i + 1) % 2, 51 + i, [3, 0, 3, 1, 4, 3, 0, 2][i]]), ...[-1450, -880, -310, 260, 830].map((y, i) => [2840, y, 180, 460, 440, 1 + i % 3, 61 + i, [0, 3, 1, 3, 2][i]]), ...[-1040, -480, 80].map((x, i) => [x, 1860, -90, 460, 420, 1 + i % 2, 71 + i, [1, 3, 0][i]]), [2500, 1840, -90, 460, 420, 2, 75, 3], [-1040, 1000, 180, 440, 420, 1, 76, 2],
  // the Chapel Ward: the strip, the west wall, either side of the keep's road
  ...[-2500, -1940, -1380, -820, -260, 300, 2340].map((x, i) => [x, 2760, 90, 460, 440, 1 + i % 2, 81 + i, [3, 4, 0, 1, 3, 2, 0][i]]), ...[3850, 4420, 4990, 5560, 6130, 6700].map((y, i) => [-2640, y, 0, 460, 440, 1 + (i + 1) % 3, 91 + i, [1, 3, 0, 4, 1, 2][i]]), [-1750, 7180, -90, 460, 420, 2, 101, 3], [-1180, 7180, -90, 440, 420, 1, 102, 1], [1180, 7180, -90, 440, 420, 1, 103, 0], [1750, 3900, 180, 460, 440, 2, 104, 4]].map((q) => ({ x: q[0], y: q[1], yaw: q[2], w: q[3], d: q[4], fl: q[5], seed: q[6], roof: q[7], k: q[1] < WARD[0].gate[1] ? 0 : q[1] < WARD[1].gate[1] ? 1 : 2 }));
export const LAMPS = [[[-330, -7300], [330, -6700], [-330, -6150], [-900, -5900], [1000, -5950], [1150, -4700], [-1150, -4650], [-1750, -3500], [-850, -3500], [-2500, -5500], [2350, -4700], [1900, -3700]], [[-1700, -1800], [-900, -1700], [-550, -650], [1500, -800], [1600, 900], [-500, 950], [800, 1700], [1800, 1700], [-2050, -1000], [2350, -1100], [-2050, 1000]], [[900, 3450], [1700, 3450], [-1300, 4400], [900, 4300], [-1300, 6200], [700, 6350], [-480, 7000], [480, 7000], [-2150, 5300], [1500, 5000], [1500, 5800]]];

export function buildWards(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 2800, height, paint, rock: 0xa89a80, rock2: 0x877b66, px: 8.6 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 311), { S, put, body, round, scatter, rr, pick, open, h } = K, Hs = T_.houseDims;
  // ---- shut: outside the town walls, and the ground beyond the way in and the way on
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy), X = wx - cx, Y = wz - cy; if (Math.abs(X) > WIDTH(Y) - 10 || Y < -7560 || Y > 7560) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- the town's own walls, down either side, and what is past them: the hill going away to the woods
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const a = [-7800, WARD[0].gate[1], WARD[1].gate[1]][k], b = [WARD[0].gate[1], WARD[1].gate[1], 7800][k], X = sd * (WARD[k].w + 110), n = Math.round((b - a) / 1150), l = (b - a) / n, H = 560; for (let i = 0; i < n; i++) { const y = a + (i + 0.5) * l; put(C.cwall(Math.round(l / 10) * 10 + 10, H + 80, 200, (i + k * 5) % 7), X, y, level(y) - 90, 90, 1); if (i) S(C.ctower(210, 900, (i * 3 + k * 7) % 11 + 1, ['red', 'teal', 'red'][k], 2.8, 1, i + k), X, a + i * l, 0, 1, -40); } M.Blocker(V(X, (a + b) / 2, level(a) + 1200), V(170, b - a, 2600)); }
  { const L = [farTree(1500, 1, 0x4e6238, 1), farTree(1400, 0, 0x5c7040, 2), farTree(1700, 1, 0x445832, 3)]; scatter(150, [-hx - 2500, -hy - 1700, hx + 2500, hy + 1200], 300, (x, y) => Math.abs(x) > WIDTH(y) + 700, (x, y) => S(pick(L), x, y, rr(0, 360), rr(0.7, 1.15), -40)); }
  // ---- the gate you came in by (the last map's), shut behind you
  { const z = h(0, -7800); put(C.archWall(1500, 1250, 300, 620, 720, 6), 0, -7800, z - 10, 0, 1); body(0, -7800, 1500, 320, 1250); for (const sd of [-1, 1]) { put(C.ctower(340, 1650, 17 + sd, sd > 0 ? 'teal' : 'red', 3.2, 1.1, sd > 0 ? 0.4 : 2.7), sd * 980, -7820, z - 20, 0, 1); round(sd * 980, -7820, 390, 1800); put(C.cwall(2300, 1150, 240, 9 + sd), sd * 2400, -7840, z - 10, 0, 1); body(sd * 2400, -7840, 2300, 280, 1150); put(C.rootWall(700, 640, 23, sd), 0, -7700, z - 20, 0, 1); } }
  // ---- the two walls between the wards, their gatehouses, and the streets cut up through them
  for (let k = 0; k < 2; k++) { const [gx, gy] = WARD[k].gate, W = WARD[k].w + 40, z = WARD[k].z1, H = WARD[k + 1].z - z + 110; for (const sd of [-1, 1]) { const a = gx + sd * 430, b = sd * W, w = Math.abs(b - a), x = (a + b) / 2, n = Math.ceil(w / 1500); for (let i = 0; i < n; i++) put(C.cwall(Math.round(w / n), H, 210, (i * 3 + k + sd) & 7), a + (b - a) * (i + 0.5) / n, gy, z - 20, 0, 1); body(x, gy, w, 230, H + 40, 0, { z: z - 80 }); M.Blocker(V(x, gy, z + H + 700), V(w, 60, 1400));
      // the lane's own walls
      put(C.cwall(RUN - 120, H - 20, 110, 3 + k), gx + sd * (LANE + 62), gy + RUN / 2 + 60, z - 30, 90, 1); body(gx + sd * (LANE + 62), gy + RUN / 2 + 60, 130, RUN - 100, H + 30, 0, { z: z - 60 }); M.Blocker(V(gx + sd * (LANE + 62), gy + RUN / 2 + 40, z + H + 600), V(60, RUN - 160, 1200));
      S(C.ctower(200, GH, 5 + k * 2 + sd, sd > 0 ? 'red' : 'teal', 3, 1.1, sd), gx + sd * 470, gy - 40, 0, 1, -40); round(gx + sd * 470, gy - 40, 240, 1100); put(C.wallBanner(150, 420, C.CC.cloth, 5 + sd), gx + sd * 270, gy - 146, z + 850, -90, 0.62); }
    put(C.archWall(940, GH, 260, 500, 540, 3 + k), gx, gy, z - 20, 0, 1); M.Solid(V(gx, gy, z + 760), V(560, 260, 420), false); for (const sd of [-1, 1]) body(gx + sd * 360, gy, 220, 260, GH); M.Blocker(V(gx, gy, z + GH + 700), V(1000, 60, 1400)); }
  // ---- the way into the keep, and the keep itself over everything
  { const z = h(0, 7700); put(C.archWall(1700, 1700, 340, 660, 800, 9), 0, 7760, z - 10, 0, 1); body(0, 7760, 1700, 360, 1700); for (const s of [-1, 1]) { const D = C.doorLeaf(330, 800); put(D, s * 330, 7690, z, s > 0 ? 180 : 0, 1); put(C.ctower(400, 2100, 27 + s, s > 0 ? 'red' : 'teal', 3.3, 1.1, s > 0 ? 0.4 : 2.7), s * 1130, 7760, z - 30, 0, 1); round(s * 1130, 7760, 460, 2200); put(C.cwall(1800, 1300, 260, 5 + s), s * 2350, 7790, z - 10, 0, 1); body(s * 2350, 7790, 1800, 300, 1300); put(C.wallBanner(260, 780, C.CC.cloth, 7 + s), s * 540, 7580, z + 1420, -90, 1); S(C.kingStatue(1, 1), s * 620, 7330, s > 0 ? 180 : 0, 1.4); round(s * 620, 7330, 140, 520); } }
  put(C.keepFar(), 0, 16900, 1250, 0, 2.35);

  // ---- the houses
  for (const q of HOUSES) { const D = Hs(q.w, q.d, q.fl); S(T_.townHouse(q.w, q.d, q.fl, q.seed, q.roof), q.x, q.y, q.yaw, 1, -6); body(q.x, q.y, q.d + 30, q.w + 20, D.eave, q.yaw); const c = Math.cos(q.yaw * Math.PI / 180), s = Math.sin(q.yaw * Math.PI / 180); M.Solid(V(q.x, q.y, h(q.x, q.y) + (D.eave + D.top) / 2), V(q.d + 40, q.w * 0.5, D.top - D.eave), false, q.yaw); void c; void s; }
  // ---- the raised yards' walls
  YARD.forEach((Q, i) => { const z = level((Q.y0 + Q.y1) / 2) - 4, seg = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0); if (l < 120) return; const a = Math.atan2(y1 - y0, x1 - x0) * 57.2958, x = (x0 + x1) / 2, y = (y0 + y1) / 2; put(T_.terraceWall(Math.round(l), Q.h + 46, i + 1), x, y, level(y) - 4, a, 1); body(x, y, l, 120, Q.h + 60, a, { z: level(y) - 60 }); }, cut = (a, b, L) => { let P = [[a, b]]; for (const [u, v] of L) P = P.flatMap(([p, q]) => (v < p || u > q ? [[p, q]] : [[p, u], [v, q]])); return P.filter(([p, q]) => q - p > 60); }; void z;
    const ry = (x) => Q.ramps.filter((r) => r[4] === 'x' && (Math.abs(r[0] - x) < 5 || Math.abs(r[1] - x) < 5)).map((r) => [r[2], r[3]]), rx = (y) => Q.ramps.filter((r) => r[4] === 'y' && (Math.abs(r[2] - y) < 5 || Math.abs(r[3] - y) < 5)).map((r) => [r[0], r[1]]);
    for (const x of [Q.x0, Q.x1]) if (Math.abs(x) < WIDTH(Q.y0) - 100) for (const [a, b] of cut(Q.y0, Q.y1, ry(x))) seg(x, a, x, b); for (const y of [Q.y0, Q.y1]) for (const [a, b] of cut(Math.max(Q.x0, -WIDTH(y)), Math.min(Q.x1, WIDTH(y)), rx(y))) seg(a, y, b, y); });

  // ---- what each ward has in it. The Market Ward: stalls about the square, a well, carts, goods
  for (const [x, y, a, g, kind] of [[-1450, -5350, 0, 0, 1], [-1400, -4950, 10, 1, 0], [-1150, -6050, 40, 2, 1], [1350, -5400, 180, 1, 1], [1400, -4950, 170, 2, 0], [500, -4050, -90, 0, 1], [950, -4100, -100, 1, 1], [60, -3980, -80, 2, 0], [-2300, -4400, 0, 1, 1], [-2300, -6200, 0, 0, 1], [-2300, -5750, 0, 2, 0]]) { S(kind ? marketStall(320, 1 + g, g) : stallWreck(320, 1 + g), x, y, a); body(x, y, 170, 330, kind ? 230 : 90, a); }
  S(well(70), -2250, -5100, 0, 1.3); round(-2250, -5100, 110, 190); for (const [x, y, a] of [[1900, -4200, 40], [-1900, -3900, 100], [1750, -6900, 10]]) { S(cart(1, 1), x, y, a); body(x, y, 200, 130, 110, a); } for (const [x, y] of [[-1550, -4560], [-1480, -4640], [1560, -5700], [1500, -5780], [700, -3900], [2450, -6400], [2540, -6330], [2460, -5100], [2560, -5150], [2430, -5230]]) { S(crate(80, 1), x, y, rr(0, 90)); body(x, y, 84, 84, 80); } for (const [x, y] of [[-1330, -4640], [1260, -5800], [2380, -6600], [860, -3880]]) for (let i = 0; i < 4; i++) S(i % 2 ? pumpkin(34) : sack(30), x + rr(-60, 60), y + rr(-60, 60), rr(0, 360));
  // The Smiths' Ward: the forge on its yard, chimneys, racks, anvils, stacks of wood
  S(smithy(1), -2700, 520, 0, 1.15); body(-2700, 520, 620, 700, 460, 0); S(C.ctower(130, 860, 4, '', 1), -2920, -300, 0, 1, -20); round(-2920, -300, 160, 900); for (const [x, y, a] of [[-2250, 760, 30], [-2200, 280, -20], [1450, -650, 0]]) { S(anvil(), x, y, a); round(x, y, 50, 80); } S(grindstone(), -2300, -200, 40); round(-2300, -200, 60, 90); for (const [x, y, a] of [[-3000, -800, 0], [-2700, -1000, 90], [2350, 1300, 0]]) { S(woodpile(220, 4, 1), x, y, a); body(x, y, 220, 60, 110, a); } for (const [x, y, a] of [[-400, -900, 60], [1700, -300, 90], [-600, 600, 100], [1500, 700, 45]]) { S(weaponRack(400, 1), x, y, a); body(x, y, 400, 60, 150, a); } for (const [x, y, a] of [[1900, -1700, 0], [-750, -250, 60], [2200, 100, 90]]) { S(cart(0, 1), x, y, a); body(x, y, 200, 130, 110, a); } K.lit(-2400, 520, h(-2400, 520) + 170, { r: 1, g: 0.52, b: 0.2 }, 1000);
  for (const [x, y] of [[-2150, 1150], [-2100, -1050], [1350, -1100], [-300, 1200]]) { const B = brazier(0); S(B.main, x, y); K.glow(B.glow, x, y, h(x, y)); round(x, y, 46, 170); K.lit(x, y, h(x, y) + 190, { r: 1, g: 0.62, b: 0.28 }, 900); }
  // The Chapel Ward: the chapel on its green with the graves behind, hedges, a fountain, beds of herbs
  S(T_.chapel(), 2300, 5450, 180); body(2300, 5450, 1060, 520, 430, 180); M.Solid(V(2300, 5450, h(2300, 5450) + 620), V(1060, 260, 400), false); S(C.ctower(190, 1050, 8, 'teal', 3.4, 1.1, 2), 2830, 5060, 0, 1, -20); round(2830, 5060, 220, 1200); for (let i = 0; i < 9; i++) { const x = 1650 + (i % 3) * 330 + rr(-30, 30), y = 6150 + Math.floor(i / 3) * 200; S(i % 4 ? headstone(1 + i % 3) : graveCross(130, 1 + i, 0), x, y, 180 + rr(-9, 9)); round(x, y, 26, 110); } S(tree(560, 0x6a8a3a, 2, 0), 1650, 4550, 40); round(1650, 4550, 50, 300); S(tree(480, 0x7a9a3e, 3, 0), 2750, 6500, 10); round(2750, 6500, 45, 260);
  for (const [x, y, a] of [[-1500, 4700, 90], [-1500, 5900, 90], [650, 4500, 60], [500, 6250, -60]]) { S(hedge(520, 150, 80, 1), x, y, a); body(x, y, 520, 90, 150, a); } S(fountain(230, 1), -1700, 6650, 0); round(-1700, 6650, 250, 200); for (const [x, y, a] of [[-1550, 3700, 0], [-900, 3700, 0], [250, 3700, 0]]) { S(herbBed(320, 180, 1), x, y, a); body(x, y, 320, 180, 40, a, { walk: true }); }
  for (const [x, y] of [[-560, -7350], [560, -7350], [-300, 3600], [2300, 3450], [-2000, 1550]]) { S(planter(48, pick([0xf08aa8, 0xf0b43a, 0xd8483a]), 1), x, y); round(x, y, 56, 80); }
  // lamps down every street (lit by the rule when their ward is taken), pennants at the gates
  LAMPS.forEach((L) => L.forEach(([x, y], i) => { S(C.wayLamp(1), x, y, i * 97); round(x, y, 24, 240, { walk: true }); }));
  // the Blight's own: beds of it in the corners, spilt stone
  scatter(44, [-3000, -7300, 3000, 7300], 420, (x, y) => open(x, y, 90) && WARD.every((W) => Math.hypot(x - W.sq[0], y - W.sq[1]) > W.r + 120), (x, y, i) => { if (i % 3) S(toadstoolCluster(pick([1, 1.6, 2.4]), 0xc8442e, 1 + i % 3), x, y, rr(0, 360)); else S(rubble(100, 1 + i % 2), x, y, rr(0, 360)); }); scatter(24, [-3300, -7400, 3300, 7400], 300, (x, y) => open(x, y, 40) && !open(x, y, 170), (x, y, i) => S(bush(56, 0x6e8a3a, 0, 1 + i % 3), x, y, rr(0, 360), 1, -8));

  const spots = { spawn: [0, -7150], yaw: Math.PI, exit: [0, 7150], textYaw: -90, box: [420, 6900], bench: [-1450, 6850], benchYaw: 0, chest: [420, 6900], chestYaw: 180, ammo: [-430, -6900], ammoYaw: 0 };
  return { terrain: T, spots, noSector: true, keep: WARD.map((W) => [W.sq[0], W.sq[1], 420]), bossAt: null, turf: { flowers: 0.02, tall: 20 } };
}
