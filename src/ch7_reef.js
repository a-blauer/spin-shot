// (NOTES 596) Chapter 7, the third map: The Sunken City. You go down into the sea to it. The seafolk's own city is built of shells: towers, houses, a gate, a palace; and in its streets stand houses out of Gull Harbor, each in a
// bubble of air, on a chain: that is what they have been pulling down. A square with a shell fountain; a ring of streets round the market, where the water runs; the court before the palace. What moves: rules_reef.js, swim.js, under.js.
//
// Local frame: x across (+x is on your left), y the way you go. In from above (y -10,300), out before the palace (y 9,700). The floor is at about 0, the top of the sea at SURF.
import * as THREE from 'three';
import { V, R as Rot } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as S7 from './props_sea.js';
import * as H7 from './props_harbor.js';
import * as P8 from './props_reef.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HX = 5200, SURF = 4600, IN = [0, -10300], OUT = [0, 9750];
// how far the streets go to either side, by y; the two gates between the three parts; the market in the middle of the second
const WIDE = [[-13400, 300], [-11500, 700], [-11000, 1700], [-10200, 2700], [-8800, 3150], [-7200, 3100], [-6000, 2500], [-5100, 1350], [-4700, 640], [-4000, 640], [-3600, 1500], [-2900, 2900], [-1700, 3650], [700, 3650], [1900, 2900], [2700, 1500], [3100, 640], [3900, 640], [4400, 1700], [5200, 3300], [6500, 3950], [8300, 3900], [9500, 3200], [10300, 2100], [10700, 900], [13400, 300]];
export const G1 = { y0: -4760, y1: -3940, w: 640 }, G2 = { y0: 3040, y1: 3960, w: 640 }, MARKET = [0, -500, 1000, 1750], SQUARE = [0, -8000, 1500], COURT = [0, 7300, 1000];
export function wide(y) { let i = 1; while (i < WIDE.length - 1 && WIDE[i][0] < y) i++; const a = WIDE[i - 1], b = WIDE[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], lerp(t, t * t * (3 - 2 * t), 0.7)); }
// how far inside the streets a place is (less than 0: in the rock, or out over the reef)
export function inside(x, y) { const m = MARKET, q = Math.hypot((x - m[0]) / m[2], (y - m[1]) / m[3]), k = (q - 1) * Math.min(m[2], m[3]) * 1.1; return Math.min(wide(y) - Math.abs(x), y + 11350, 10650 - y, k); }
// how far out over the reef a place is, past where anybody has business, and which way is back: [across, along]
export function astray(x, y) { const W = Math.max(wide(y - 700), wide(y), wide(y + 700)) + 650, a = Math.abs(x) - W; return [a > 0 ? -Math.sign(x) * a : 0, y < -11900 ? -11900 - y : y > 11150 ? 11150 - y : 0]; }
export const place = (y) => (y < (G1.y0 + G1.y1) / 2 ? 0 : y < (G2.y0 + G2.y1) / 2 ? 1 : 2);
// ---- what stands where. The houses along the streets: [what, which, y, how far back from the edge (+: more), turn off the street, size], side by side, on the left (+1) and on the right (-1)
const T = 't', N = 'n';
const ROW = [
  [1, [[N, 0, -10350, 40, 34, 1], [T, 0, -9350, 130, 20, 1], [N, 1, -8300, 0, 0, 1.08], [T, 1, -7300, 70, -8, 1], [N, 2, -6250, 0, -24, 1], [T, 3, -5350, 60, -40, 1]]],
  [-1, [[T, 2, -10250, 110, -30, 1], [N, 3, -9150, 0, -10, 1.05], [T, 5, -8050, 80, 0, 1.05], [N, 0, -7000, 0, 8, 1], [T, 7, -6050, 50, 26, 1.1], [N, 2, -5200, -40, 48, 0.92]]],
  [1, [[T, 6, -3400, 90, 44, 1], [N, 3, -2450, 0, 20, 1], [T, 1, -1300, 60, 6, 1.1], [N, 0, -150, 0, 0, 1.05], [T, 4, 950, 90, -8, 1], [N, 1, 1950, 0, -36, 1], [T, 3, 2720, 60, -52, 1]]],
  [-1, [[N, 1, -3420, -20, -48, 0.95], [T, 0, -2500, 80, -22, 1.05], [N, 2, -1300, 0, -6, 1.05], [T, 7, -250, 60, 0, 1.15], [N, 3, 800, 0, 10, 1], [T, 5, 1850, 90, 34, 1], [N, 0, 2700, -40, 54, 0.95]]],
  [1, [[N, 2, 4650, 0, 40, 1], [T, 5, 5750, 120, 14, 1.15], [N, 1, 6950, 0, 0, 1.1], [T, 0, 8100, 90, -4, 1.2], [N, 3, 9250, 0, -26, 1.05]]],
  [-1, [[T, 1, 4700, 90, -42, 1], [N, 0, 5800, 0, -14, 1.08], [T, 6, 7000, 110, 0, 1.2], [N, 3, 8150, 0, 6, 1.1], [T, 4, 9250, 90, 28, 1.05]]],
];
export const HOMES = ROW.flatMap(([e, L]) => L.map(([w, k, y, back, turn, sz]) => { const d = (w === T ? P8.TOWERS[k % 4][0] * 1.02 : 470) * sz, dw = (wide(y + 60) - wide(y - 60)) / 120, l = Math.hypot(1, dw); return { w, k, x: e * (wide(y) + (d + back) / l), y: y - 0 * dw, yaw: -90 * e - turn * 0 + e * Math.atan(dw) * DG * 0.8, s: sz, r: d, e }; }));
// the market in the middle of the second part: houses back to back round a heap of coral, three towers on top
export const MID = [[N, 0, 660, -1750, 60, 0.92], [N, 2, 1010, -500, 90, 0.95], [N, 1, 700, 720, 118, 0.92], [N, 3, -700, -1700, -62, 0.92], [N, 1, -1020, -430, -90, 0.95], [N, 2, -660, 760, -120, 0.92], [T, 2, 0, -1050, 0, 1.0], [T, 5, 40, 40, 180, 1.12], [T, 3, -160, -520, 90, 1.25]];
export const TABLES = [[0, -1950, -9050], [1, 2050, -8650], [2, -2250, -6900], [3, 1650, -6250], [4, 3180, -1750], [5, -2350, -3150], [6, 3230, 250], [7, -3230, 450], [1, -1950, 2350], [0, 1700, 2150], [3, -2800, 5650], [4, 2750, 5750], [5, 3150, 7700], [6, -3150, 7650], [1, -2350, 9100], [7, 2250, 9200]];
export const VENTS = [[-950, -9800], [1300, -6950], [-1150, -5700], [3230, -900], [-3200, -550], [1750, -3150], [-650, -2620], [-1750, 4950], [3050, 6700], [-2900, 8450], [900, 5350]];
export const LAMPS = [[-900, -10650, 1], [900, -10650, 0], [2650, -9900, 0], [-2700, -9700, 1], [2850, -7800, 0], [-2850, -7550, 1], [1900, -5650, 0], [-1850, -5500, 1], [760, -4850, 0], [-760, -4850, 1], [760, -3800, 1], [-760, -3800, 0], [2350, -3300, 0], [-2350, -3300, 1], [3380, -800, 0], [-3380, -900, 1], [3350, 1200, 0], [-3300, 1100, 1], [1500, 2550, 0], [-1500, 2550, 1], [780, 3000, 0], [-780, 3000, 1], [800, 4080, 1], [-800, 4080, 0], [2900, 5100, 0], [-2900, 5150, 1], [3650, 6500, 0], [-3650, 6600, 1], [3600, 8600, 0], [-3600, 8500, 1], [1500, 9500, 0], [-1500, 9500, 1]];
export const BOOTHS = [[1500, -1250, 74, 0], [1560, 150, 100, 1], [-1540, -1150, -78, 2], [-1540, 250, -104, 3], [2250, -9050, 150, 1], [-2300, -8250, -100, 0]];
// what came down with the houses: things out of Gull Harbor
const LOST = [[() => H7.lamp(), 1500, -10050, 30, 26], [() => H7.stall(0), -2100, -10000, 70, 9], [() => H7.signs(1), 900, -5250, 40, 12], [() => H7.crateFish(1), -1500, -9100, 20, 0], [() => H7.crateFish(3), 1750, -5500, 60, 4], [() => H7.pots(0), -2450, -6000, 10, 0], [() => H7.bollard(0), 650, -9500, 0, 14], [() => H7.lamp(), -1900, -3300, 200, -24], [() => H7.stall(2), 2500, 1350, 130, -8], [() => H7.netRack(0), -3000, -1700, 80, 0], [() => H7.crateFish(2), 1450, 2300, 14, 0], [() => H7.barrel && H7.pots(2), 2900, -1500, 0, 0], [() => H7.oarRack(), -2300, 2300, 40, 0], [() => H7.lamp(), 2500, 6900, 80, 30], [() => H7.crateFish(4), -2400, 6500, 0, 0], [() => H7.bollard(1), 1250, 5050, 0, -12], [() => H7.stall(1), -1400, 9150, 200, 10], [() => H7.pots(1), 2800, 8500, 30, 0]];
export const HALL = [0, 7300];
// where the goblins' king has gone down in his crown: on the slope beside the way to the court
export const KING = [-1300, 3700];
// the nets across the two gates; the clams: under the house over the first gate, under the two over the second, and round the court; the houses the seafolk have pulled down: [which stand on it, the piece of quay, x, y, how high its
// middle hangs, how big its bubble is, turned, which clam holds it (6: the hall's four), where its chain goes to the ground]
export const NETY = [-3600, 4250], CLAMS = [[0, -4380], [0, 3480], [-1900, 6050], [1900, 6050], [1900, 8650], [-1900, 8650]];
export const SUNK = [[[4], 0, 0, -4300, 2500, 660, 4, 0, CLAMS[0]], [[1, 5], 1, 0, 3560, 2620, 710, -3, 1, CLAMS[1]], [[2], 3, 3900, -7900, 2350, 575, -62, 0, [3700, -7650]], [[0], 3, -3950, -6500, 2050, 590, 58, 0, [-3700, -6350]], [[5], 3, -3950, -2300, 2500, 590, 74, 1, [-3750, -2400]], [[3], 3, 4300, 1200, 2150, 560, -80, 1, [4100, 1000]], [[1], 3, 4650, 6100, 2500, 560, -70, 3, [4400, 6000]], [[0], 3, -4700, 7900, 2700, 590, 66, 4, [-4400, 7800]]];
// the current runs round the market: an oval, half its width, how fast
export const RING = { y: -500, rx: 2450, ry: 2750, w: 430, v: 640 };
// the floor: the court lies higher than the streets, up broad steps
const floor = (x, y) => 260 * sst(3300, 4900, y) - 90 * sst(-5200, -3700, y) * (1 - sst(2600, 3400, y)) + 14 * nz(x, y, 900, 3);
function height(x, y) {
  const d = inside(x, y), z = floor(x, y); if (d > 40) return z; const o = -d, m = Math.hypot((x - MARKET[0]) / MARKET[2], (y - MARKET[1]) / MARKET[3]) < 1.02;
  // the reef: it climbs in terraces, and goes on a long way out. In the market only a heap in the middle
  if (m) return z + 210 * sst(420, 760, o) * (0.86 + 0.28 * hills(x, y, 700, 9)) - 8 * sst(40, -10, o);
  const up = 380 * sst(420, 900, o) + 520 * sst(1050, 1500, o) + 520 * sst(2000, 2700, o) + sst(2600, 6000, o) * (500 + 900 * hills(x, y, 2300, 4));
  return z + up * (0.86 + 0.28 * hills(x, y, 700, 9)) + 46 * nz(x, y, 260, 6) * sst(300, 700, o) - 10 * sst(40, -10, o);
}
const SAND = 0xa89468, SAND2 = 0x8f7a54, PEARL = [0x8a8a7c, 0x7d8276, 0x979080, 0x747e76], ROSE = [0xa06a54, 0xac765e, 0x90604e], TEAL = [0x4a7f7a, 0x3f716c, 0x578c84];
function paint(q) {
  const g = q.g; q.all(SAND); q.blots(300, 160, 620, [SAND2, 0xc6b48a, 0xae9a72], 0.5); q.blots(200, 120, 420, [0x6f8468, 0x7c9072, 0x8a7a66], 0.45, (x, y) => inside(x, y) < -120);
  // the streets: slabs of shell, laid in bows; the square a great rosette
  q.flags(0, -500, 7600, 7000, { size: 210, cols: PEARL, grit: SAND2, gone: 0.05 }); q.flags(0, 7000, 8400, 6400, { size: 230, cols: PEARL, grit: SAND2, gone: 0.03 }); q.flags(0, -8000, 6400, 6700, { size: 190, cols: PEARL, grit: SAND2, gone: 0.05 });
  for (const Q of [new Line([[0, -11500], [0, -9500]], 2), new Line([[0, -6500], [0, -3600]], 2), new Line([[0, 2600], [0, 5000]], 2)]) q.setts(Q, 1240, { row: 96, stone: 160, cols: PEARL, grit: SAND2 });
  { const [x, y, r] = SQUARE; for (const [a, b, n, o, C] of [[r + 520, r + 350, 40, 0, PEARL], [r + 344, r + 190, 34, 0.5, TEAL], [r + 184, r, 30, 0.2, PEARL], [r - 6, r - 330, 24, 0, ROSE], [r - 336, r - 640, 20, 0.5, PEARL], [r - 646, r - 900, 16, 0.1, TEAL], [r - 906, 0, 12, 0, PEARL]]) q.ringOf(x, y, b, a, n, C, o); }
  { const [x, y, r] = COURT; for (const [a, b, n, o, C] of [[r + 1250, r + 1050, 40, 0, TEAL], [r + 1044, r + 760, 34, 0.5, PEARL], [r + 754, r + 560, 30, 0.2, ROSE], [r + 554, r + 200, 24, 0, PEARL], [r + 194, 0, 18, 0.5, TEAL]]) q.ringOf(x, y, b, a, n, C, o); }
  // sand has drifted over it, most along the walls
  q.blots(210, 90, 330, [SAND, 0xc6b48a], 0.9, (x, y) => inside(x, y) < 380 && inside(x, y) > -400); q.blots(90, 70, 240, [SAND, 0xc6b48a], 0.7, (x, y) => inside(x, y) > 300 && wv(Math.round(x / 300) + Math.round(y / 300) * 7) > 0.6); void g;
}
// the weed (under.js grow): it stands where nobody walks, in stands of a few
export const WEED = (() => { const L = []; for (let i = 0; i < 420 && L.length < 150; i++) { const x = (wv(i * 1.7) - 0.5) * 12600, y = -12000 + 23600 * wv(i * 2.9 + 4), d = inside(x, y); if (d > -40 || d < -2300 || HOMES.some((h) => Math.hypot(h.x - x, h.y - y) < h.r + 130) || MID.some((h) => Math.hypot(h[2] - x, h[3] - y) < 520) || Math.hypot(KING[0] - x, KING[1] - y) < 520) continue; const n = 1 + Math.floor(3 * wv(i * 5)); for (let j = 0; j < n; j++) L.push([x + 130 * Math.cos(j * 2.1 + i), y + 130 * Math.sin(j * 2.1 + i), -10, i * 47 + j * 80, 0.9 + 1.1 * wv(i * 7 + j)]); } return L; })();

export function buildReef(M, O) {
  const pads = HOMES.map((h) => [h.x, h.y, (h.w === T ? h.r * 1.7 : 620 * h.s), (h.w === T ? h.r * 1.7 : 1150 * h.s), h.yaw, floor(h.x, h.y), 260]);
  const { GM, cx, cy, hx, hy } = O, Tn = new Terrain({ cx, cy, hx, hy, out: 5200, height, paint, stones: true, sandy: 0xb8a880, rock: 0x7d7568, rock2: 0x625d54, px: 9, pads }); GM.zones[O.zone].terrain = Tn; Tn.airy = true; Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 33), { S, put, glow, round, body, light, h } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (inside(wx - cx, wz - cy) < 70) GM.navBlock[iy * GM.navW + ix] = 1; }
  // the lowest ground under something r wide: it stands on that, the rest of it goes into the slope
  const low = (x, y, r) => { let m = h(x, y); for (let q = 0.5; q <= 1; q += 0.5) for (let i = 0; i < 10; i++) m = Math.min(m, h(x + r * q * Math.cos(i * 0.6283), y + r * q * Math.sin(i * 0.6283))); return m; };
  // ---- the houses
  const home = (w, k, x, y, yaw, s, z = null) => { const z0 = z === null ? K.deep(w === T ? P8.tower(k) : P8.nautilus(k), x, y, yaw, s) - 4 : z; if (w === T) { const [R, H] = P8.TOWERS[k % 4]; put(P8.tower(k), x, y, z0, yaw, s); glow(P8.towerGlow(k), x, y, z0, yaw, s); round(x, y, R * 0.98 * s, H * 0.55 * s, { z: z0 - 60 }); round(x, y, R * 0.62 * s, H * 0.95 * s, { z: z0 - 60 }); } else { const a = yaw / DG, c = Math.cos(a), q = Math.sin(a), at = (u, v) => [x + u * c - v * q, y + u * q + v * c]; put(P8.nautilus(k), x, y, z0, yaw, s); glow(P8.nautilusGlow(), x, y, z0, yaw, s); { const [X, Y] = at(0, -215 * s); body(X, Y, 510 * s, 500 * s, 520 * s, yaw, { z: z0 - 40 }); } { const [X, Y] = at(0, 200 * s); body(X, Y, 500 * s, 620 * s, 900 * s, yaw, { z: z0 - 40 }); } } };
  for (const q of HOMES) home(q.w, q.k, q.x, q.y, q.yaw, q.s); for (const [w, k, x, y, a, s] of MID) home(w, k, x, y, a, s);
  // ---- the gates, the fountain, the booths, the lamps, tables of coral, the chimneys the bubbles come out of
  for (const [y, k] of [[G1.y0 - 330, 0], [G2.y0 - 330, 1]]) { put(P8.arch(k), 0, y, h(0, y) - 6, 0); for (const e of [-1, 1]) round(e * 880, y, 170, 900); }
  { const [x, y] = SQUARE; S(P8.fountain(), x, y, 0); round(x, y, 420, 60, { walk: true }); round(x, y, 375, 230); round(x, y, 240, 520); round(x, y, 90, 830); }
  for (const [x, y, a, k] of BOOTHS) { S(P8.booth(k), x, y, a); body(x, y, 340, 180, 110, a); }
  for (const [k, x, y] of TABLES) { const [R, H] = P8.TABLE[k % 4], z = h(x, y) - 6; put(P8.table(k), x, y, z, k * 67); round(x, y, R * 0.36, H - 60, { z: z - 40 }); for (const yw of [0, 45]) { M.Solid(V(x, y, z + H - 30), V(R * 1.9, R * 0.79, 62), false, yw); M.Solid(V(x, y, z + H - 30), V(R * 0.79, R * 1.9, 62), false, yw); } }
  for (const [i, [x, y]] of VENTS.entries()) { S(P8.vent(i), x, y, i * 50); round(x, y, 130, 64); }
  for (const [i, [x, y, k]] of LAMPS.entries()) { const a = x > 0 ? 180 : 0, z = h(x, y); S(P8.lamp(k), x, y, a); glow(P8.lampGlow(), x, y, z, a); round(x, y, 34, 330); light(x + (x > 0 ? -124 : 124), y, z + 290, 0xffc87c, 860, 0.62, 5200); void i; }
  for (const [p, x, y, a, tilt] of LOST) { const z = low(x, y, 110); put(p(), x, y, z - Math.abs(tilt) * 1.6 - 12, a, 1, Rot(tilt, a, tilt * 0.4)); round(x, y, 110, 150); }
  // ---- the palace at the end of it
  { const y = 10880, z = h(0, 10300) - 10; put(P8.palace(), 0, y, z, 0); glow(P8.palaceGlow(), 0, y, z, 0); body(0, y - 100, 4300, 640, 2300, 0, { z: z - 40 }); body(0, y - 560, 1500, 200, 60, 0, { z: z - 40, walk: true }); for (const e of [-1, 1]) { for (const [x, d, k, s] of [[2900, -260, 1, 1.5], [3900, 150, 0, 1.4], [2350, 760, 5, 1.9]]) { put(P8.tower(k), e * x, y + d, z - 20, e * -30, s); glow(P8.towerGlow(k), e * x, y + d, z - 20, e * -30, s); round(e * x, y + d, P8.TOWERS[k % 4][0] * s, 2000); } } for (const [x, k, s] of [[-900, 1, 2.3], [950, 6, 2.1], [0, 5, 2.7]]) { put(P8.tower(k), x, y + 1300, z, 180, s); glow(P8.towerGlow(k), x, y + 1300, z, 0, s); } }
  // ---- the reef: coral and rock, thick along the streets, thinner further out; more of the city on the slopes, that nobody gets to
  for (const [k, x, y, a, s] of [[2, KING[0] - 330, KING[1] + 250, 40, 1.5], [5, KING[0] - 200, KING[1] - 380, 200, 1.25]]) put(S7.rock(k), x, y, K.deep(S7.rock(k), x, y, a, s) - 4, a, s);
  // what stands high up on the reef throws no shadow: nobody would see it, and it cost as much as the horde
  const far = (p, x, y) => (inside(x, y) > -650 ? p : [p[0] + '!', () => Object.assign(p[1](), { noShade: true })]);
  const free = (x, y, r) => !HOMES.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + r) && !MID.some((q) => Math.hypot(q[2] - x, q[3] - y) < 430 + r) && Math.hypot(KING[0] - x, KING[1] - y) > 420 + r && !(y > 9900 && Math.abs(x) < 4500);
  K.scatter(210, [-6600, -12200, 6600, 11500], 250, (x, y) => { const d = inside(x, y); return d < -60 && d > -2600 && free(x, y, 90); }, (x, y, i) => { const s = 1.3 + 1.9 * wv(i * 3), p = S7.coral(i, 1); put(far(p, x, y), x, y, K.deep(p, x, y, i * 51, s) - 4, i * 51, s); });
  K.scatter(90, [-6600, -12200, 6600, 11500], 420, (x, y) => { const d = inside(x, y); return d < -120 && d > -2400 && free(x, y, 160); }, (x, y, i) => { const s = 1.2 + 1.5 * wv(i * 5), p = S7.rock(i); put(far(p, x, y), x, y, K.deep(p, x, y, i * 77, s) - 4, i * 77, s); });
  K.scatter(26, [-7600, -12200, 7600, 11000], 1150, (x, y) => { const d = inside(x, y); return d < -1500 && d > -4200; }, (x, y, i) => { const k = i % 8, z = K.deep(i % 3 === 2 ? P8.nautilus(i) : P8.tower(k), x, y, x > 0 ? -90 : 90, i % 3 === 2 ? 1.2 : 1.2 + 0.5 * wv(i)) - 8; if (i % 3 === 2) { put(far(P8.nautilus(i), x, y), x, y, z, x > 0 ? -90 : 90, 1.2); glow(P8.nautilusGlow(), x, y, z, x > 0 ? -90 : 90, 1.2); } else { put(far(P8.tower(k), x, y), x, y, z, x > 0 ? -90 : 90, 1.2 + 0.5 * wv(i)); glow(P8.towerGlow(k), x, y, z, x > 0 ? -90 : 90, 1.2 + 0.5 * wv(i)); } });
  const open = (x, y, r) => inside(x, y) > 200 && K.open(x, y, r); K.scatter(80, [-HX, -11200, HX, 10000], 300, (x, y) => open(x, y, 60), (x, y, i) => S(S7.tide(i), x, y, i * 47, 1.0 + 0.7 * wv(i * 5)));
  K.scatter(26, [-HX, -11000, HX, 9900], 700, (x, y) => { const d = inside(x, y); return d > 90 && d < 330 && K.open(x, y, 120) && !(Math.abs(y - G1.y0) < 900 && Math.abs(x) < 900) && !(Math.abs(y - G2.y0) < 900 && Math.abs(x) < 900); }, (x, y, i) => { S(S7.coral(i + 3), x, y, i * 63, 0.9 + 0.5 * wv(i)); round(x, y, 90, 150); });
  void THREE; void DG;
  const spots = { spawn: IN, yaw: Math.PI, exit: OUT, textYaw: -90, box: [-620, 9300], bench: [620, 9300], benchYaw: 180, chest: [-620, 9300], chestYaw: 180, ammo: [-1000, -10250], ammoYaw: 160, ammoMore: [[-900, -5400, 170], [2600, -1900, 20], [-2700, 1200, 170], [1500, 5000, 0], [-2600, 8300, 90]], ammo2: [1900, -7400, 60], press: [0, 9750], pressYaw: 90 };
  return { terrain: Tn, spots, noSector: true, keep: [[IN[0], IN[1], 700], [HALL[0], HALL[1], 1100], [0, (G1.y0 + G1.y1) / 2, 900], [0, (G2.y0 + G2.y1) / 2, 900]], turf: false };
}
export function reefAir() {}
