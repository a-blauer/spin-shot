// (NOTES 607) Chapter 8, the second map: a town of clockmakers on its hill, in the middle of the night, where every clock has stopped at thirteen. Up the street and round the great hourglass; through the first pair of wheels
// into the makers' yard, with the sun and its planets in the middle, the workshops on the left and the valley on the right, and a bridge far out over it; through the second pair, and up to the square under the clock tower,
// whose floor is a dial. What moves: rules_clock.js, cuckoo.js.
//
// Local frame: x across (+x is on your left), y the way you go. In from the road (y -10,900), the tower's door at y 9,640.
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_hollow.js';
import * as Q from './props_clock.js';

const DG = 57.2958, TAU = 6.28318, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const CX = 5200, START = -10900, END = 9960, TOWERY = 10090, OUT = [0, 9760];
export const GATES = { street: -4600, yard: 2800 }, GLASS = [0, -7350], SUN = [0, -900], SQ = [0, 7050], DIAL = 1880;
// how far it goes to either side, by y
const EDGE = [[-13400, 640], [-11500, 640], [-11050, 720], [-10700, 1150], [-10200, 1750], [-9400, 2050], [-8600, 2550], [-7800, 2950], [-6900, 3000], [-6100, 2750], [-5500, 2100], [-5050, 1450], [-4800, 1240], [-4400, 1240], [-4050, 1750], [-3500, 2600], [-2700, 3080], [-900, 3200], [700, 3100], [1600, 2650], [2250, 1800], [2600, 1240], [3000, 1240], [3400, 1500], [4200, 1700], [4900, 2000], [5500, 2400], [6200, 2700], [7100, 2820], [8000, 2700], [8700, 2400], [9250, 1900], [9560, 1500], [9680, 250], [10300, 250], [13400, 250]];
export function edge(y) { let i = 1; while (i < EDGE.length - 1 && EDGE[i][0] < y) i++; const a = EDGE[i - 1], b = EDGE[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], t * t * (3 - 2 * t)); }
// which part of it: 0 the street, 1 the yard, 2 the square under the tower
export const partOf = (y) => (y < GATES.street ? 0 : y < GATES.yard ? 1 : 2);
export const land = (x, y) => y > START && y < END && Math.abs(x) < edge(y) - 40;
export const WAY = new Line([[0, -12600], [0, -11000], [0, -9900], [420, -8900], [760, -7600], [560, -6300], [0, -5400], [0, -4600], [0, -3700], [-620, -2500], [-880, -1000], [-560, 600], [0, 1900], [0, 2800], [0, 3900], [0, 5200], [0, 7000], [0, 8600], [0, 9700]], 3);
// the lamps round the square, one for each hour; the thirteenth is the tower's own
export const LAMPS = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) / 13 * TAU; return [-Math.sin(a) * 2330, SQ[1] + Math.cos(a) * 2080, a * DG]; });
// the clocks with a bird in them: x, y, turn
const onRing = (h) => { const a = h / 13 * TAU; return [-Math.sin(a) * 2330, SQ[1] + Math.cos(a) * 2080, a * DG]; };
export const CLOCKS = [[900, -9560, -12], [-1560, -8300, 26], [1720, -6450, -24], [-1180, -3420, 14], [1820, -1900, -18], [-1900, -350, 24], [1380, 1300, -16], [-880, 3980, 10], onRing(2.5), onRing(4.5), onRing(8.5), onRing(10.5)];
function height(x, y) {
  const a = Math.abs(x), d = a - edge(y), sq = sst(4700, 5500, y), b = sst(-4700, -4100, y) * (1 - sst(2500, 3100, y)); let z = (16 * nz(x, y, 700, 3) + 5 * nz(x, y, 230, 8)) * (1 - 0.95 * sq) * sst(-11200, -9600, y);
  z += 70 * sst(-10200, -5400, y) + 120 * sst(-4000, 1700, y) + 330 * sst(2950, 5150, y);
  if (d > 0) {
    // left of it the town climbs its hill in steps; right of the yard the ground falls away into the valley, and comes up again a long way off
    const up = 260 * sst(560, 820, d) + 340 * sst(1500, 1800, d) + sst(2500, 5200, d) * (600 + 800 * hills(x, y, 2200, 4)), v = x < 0 ? b : 0, down = -640 * sst(60, 760, d) - 1050 * sst(700, 2600, d) + 90 * nz(x, y, 900, 5) * sst(200, 900, d) + sst(3900, 6400, d) * (1500 + 1300 * hills(x, y, 2600, 9));
    z += up * (1 - v) + down * v;
  }
  if (y < START - 200) z += sst(START - 800, START - 3200, y) * (200 + 600 * hills(x, y, 1700, 3)) * sst(700, 1500, a); if (y > 10600) z += sst(10800, 13500, y) * (200 + 700 * hills(x, y, 1900, 6));
  return z;
}
const at = (x, y, a, u, v) => { const c = Math.cos(a / DG), q = Math.sin(a / DG); return [x + u * c - v * q, y + u * q + v * c]; };
// a place on the edge: the way in from there, and the turn that makes a front look that way
export const rimAt = (e, y) => rim(e, y);
const rim = (e, y) => { const x = edge(y), x2 = edge(y + 60), l = Math.hypot(60, x2 - x), nx = e * 60 / l, ny = -(x2 - x) / l; return { x: e * x, y, nx, ny, yaw: Math.atan2(-nx, ny) * DG }; };
// who lives here: [which, side, y, how far back, turn]; the workshops: [which, y]
const ROW = []; { let k = 0; const run = (e, y0, y1) => { let y = y0; while (y < y1) { const i = 6 + [0, 3, 1, 4, 2, 5, 3, 0, 4, 1, 5, 2][(k * 5 + (e < 0 ? 3 : 0)) % 12], w = P.HHOUSE[i][0]; y += w / 2 + 30; ROW.push([i, e, y, 42 + 26 * wv(k * 3), 6 * (wv(k * 5) - 0.5)]); y += w / 2 + 34 + 40 * wv(k); k++; } }; run(1, -10330, -5350); run(-1, -10180, -5350); run(1, 1250, 2150); run(1, 3420, 9000); run(-1, 3300, 9000); }
export const HOUSES = ROW;
export const SHEDS = [[0, -3330], [1, -2390], [2, -1440], [0, -490], [1, 470]];
// tall clocks with an open door, against the walls: somebody is in them
export const CASES = []; { for (const [e, y] of [[1, -9050], [-1, -9350], [1, -7100], [-1, -6750], [-1, -5900], [1, -3860], [1, -1910], [1, 1080], [1, 4350], [-1, 4750], [1, 6600], [-1, 6900], [1, 8150], [-1, 8300]]) { const r = rim(e, y); CASES.push({ x: r.x - r.nx * 64, y: r.y - r.ny * 64, yaw: r.yaw, dx: -r.nx, dy: -r.ny, k: CASES.length % 3 }); } }
// the doors of the houses: where one steps out of them
export const DOORS = ROW.map(([k, e, y, back, turn]) => { const r = rim(e, y), d = P.HHOUSE[k][1], x = r.x + r.nx * (back + d / 2), yy = r.y + r.ny * (back + d / 2), [u, v] = at(x, yy, r.yaw + turn, P.DOORX[k], -d / 2 + 30), c = Math.cos((r.yaw + turn) / DG), q = Math.sin((r.yaw + turn) / DG); return { x: u, y: v, dx: q, dy: -c }; });
export const YARDBITS = [['gearLean', 0, 1900, -3560, -100, 330, 120], ['gearLean', 1, 2590, -2880, -84, 200, 110], ['gearLean', 2, 2640, -980, -96, 340, 130], ['gearLean', 3, 2450, 980, -70, 320, 130], ['gearLie', 0, -2280, -3050, 20, 250, 250], ['gearLie', 1, 2060, 250, 40, 290, 290], ['gearLie', 2, -2500, 950, 0, 230, 230], ['bellRow', 0, -2500, -2050, 64, 560, 200], ['handRack', 0, -2200, 1560, 40, 430, 150], ['dialLean', 0, -1750, -3800, 150, 270, 110], ['dialLean', 2, 1500, 2080, -28, 320, 130], ['dialLean', 1, -2800, -950, 96, 210, 100], ['crates', 0, 2350, -2000, -80, 290, 130], ['crates', 1, 1620, 1700, -40, 290, 130], ['crates', 2, -2700, 250, 80, 290, 130], ['crates', 0, -1500, 2060, 130, 290, 130], ['bigWork', 0, 1380, -2480, -28, 520, 250], ['bellCrane', 0, -1560, 660, 26, 420, 320]];

function paint(q) {
  q.all(0x4c5c50); q.blots(260, 300, 900, [0x46564a, 0x526456, 0x3f4f48, 0x586a58], 0.4);
  // the town stands on stone from wall to wall
  const mid = new Line([[0, -13000], [0, 13000]], 2); { const A = [], B = []; for (let y = -13000; y <= 11200; y += 120) { const w = edge(y) + (y < -4700 || y > 2900 ? 700 : 620); A.push([w, y]); B.push([y > -4400 && y < 2600 ? -edge(y) - 70 : -w, y]); } q.poly([...A, ...B.reverse()], 0x575b67, 1); }
  q.blots(230, 240, 560, [0x505460, 0x60646f, 0x4a4e5c, 0x676a75], 0.5, (x, y) => Math.abs(x) < edge(y) + 200 && y > -11600 && (x > 0 || y < -4700 || y > 2900 || x > -edge(y) + 260)); q.blots(260, 50, 170, [0x6e717b, 0x484b55, 0x5c5f6a], 0.35, (x, y) => Math.abs(x) < edge(y) - 40 && y > -11600);
  // the yard: trodden earth over the stones, and what has been spilled on it
  q.blots(150, 260, 620, [0x6a5f52, 0x60564b, 0x746859], 0.66, (x, y) => y > -4200 && y < 2500 && Math.abs(x) < edge(y) - 120); q.blots(36, 50, 150, [0x3a3a42, 0x44424a, 0x303239], 0.42, (x, y) => y > -4100 && y < 2400 && Math.abs(x) < edge(y) - 220 && Math.hypot(x - SUN[0], y - SUN[1]) > 900);
  const SET = [0x6f727d, 0x62656f, 0x797c87, 0x686b76], GR = 0x363944; q.setts(new Line([[0, -13000], [0, -10900], [0, -9800], [0, -8300]], 2), 860, { cols: SET, grit: GR, row: 46, stone: 66 }); q.setts(new Line([[0, -6400], [0, -5400], [0, -3600]], 2), 860, { cols: SET, grit: GR, row: 46, stone: 66 }); q.setts(new Line([[0, 2000], [0, 2900], [0, 4000], [0, 5300]], 2), 980, { cols: SET, grit: GR, row: 46, stone: 66 });
  q.rings(GLASS[0], GLASS[1], 1120, 300, 54, 72, (r, i) => (Math.round((1120 - r) / 54) % 5 === 4 ? [0x444854, 0x3d414e] : SET)[Math.floor(wv(r * 0.37 + i * 3.1) * (Math.round((1120 - r) / 54) % 5 === 4 ? 2 : 4))], { grit: GR, gap: 4 }); q.rings(SUN[0], SUN[1], 820, 300, 52, 70, (r, i) => SET[Math.floor(wv(r * 0.37 + i * 3.1) * 4)], { grit: GR, gap: 4 });
  // the square: a dial, and its hands at thirteen, where the tower is
  const [cx, cy] = SQ, PALE = [0x92939a, 0x888990, 0x9b9ca2, 0x80828b], DARK = [0x3a3f52, 0x343a4c, 0x41475a], GOLD = [0x9c7a40, 0x906f38, 0xa8874a]; q.rings(cx, cy, DIAL, 0, 78, 104, (r, i) => { const k = wv(r * 0.37 + i * 3.1), L = r > DIAL - 160 ? DARK : r > DIAL - 240 ? GOLD : r > 1240 ? PALE : r > 1160 ? GOLD : r > 420 ? SET : r > 340 ? GOLD : DARK; return L[Math.floor(k * L.length)]; }, { grit: 0x2c303e, gap: 4 });
  for (let i = 1; i <= 13; i++) { const a = i / 13 * TAU, s = Math.sin(a), c = Math.cos(a), w = i === 13 ? 74 : 44, r0 = i === 13 ? 1270 : 1330, r1 = 1600, L = [[-w, r0], [w, r0], [w * 1.12, r1], [-w * 1.12, r1]].map(([u, v]) => [cx + u * c + v * s, cy - u * s + v * c]); q.poly(L.map(([x, y]) => [cx + (x - cx) * 1.004, cy + (y - cy) * 1.004]), 0x343a4c, 1); q.poly(L, i === 13 ? 0x8c3a34 : 0x3e4458, 1); }
  for (const [L, w, t] of [[820, 62, 0.62], [1230, 46, 0.66]]) q.poly([[-w, -190], [w, -190], [w * 0.7, L * t - 60], [w * 2.3, L * t], [0, L], [-w * 2.3, L * t], [-w * 0.7, L * t - 60]].map(([u, v]) => [cx + u, cy + v]), L < 1000 ? 0x2e3346 : 0x383e54, 1); q.blot(cx, cy, 120, 0xb08c4c, 1, 1, 0, 0.02); q.blot(cx, cy, 64, 0x343a4c, 1, 1, 0, 0.02); void mid;
}

export function buildClock(M, O) {
  const { GM, cx, cy, hx, hy } = O, pads = [...ROW.map(([k, e, y]) => { const r = rim(e, y), [w, d] = P.HHOUSE[k]; return [r.x + r.nx * d / 2, r.y + r.ny * d / 2, d + 140, w + 140, 0, null, 260]; }), ...SHEDS.map(([, y]) => { const r = rim(1, y); return [r.x + r.nx * 210, r.y + r.ny * 210, 620, 920, 0, null, 260]; }), [GLASS[0], GLASS[1], 900, 900, 0, null, 400], [SUN[0], SUN[1], 900, 900, 0, null, 420], [0, TOWERY, 1700, 1500, 0, null, 420], ...Object.values(GATES).map((y) => [0, y, 3200, 420, 0, null, 420])];
  const Tn = new Terrain({ cx, cy, hx, hy, out: 5600, height, paint, rock: 0x5c6478, rock2: 0x4a5268, stones: true, px: 9, pads }); GM.zones[O.zone].terrain = Tn; Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 37), { S, put, glow, h, round, body, light, open } = K, W = O.world;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- what holds you in, all along
  for (const e of [-1, 1]) { const L = []; for (let y = -11600; y <= 10400; y += 80) L.push([e * edge(y), y]); for (let i = 0; i + 4 < L.length; i += 4) { const [x0, y0] = L[i], [x1, y1] = L[i + 4], l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), nx = Math.sin(a) * e, ny = -Math.cos(a) * e; M.Solid(V((x0 + x1) / 2 + nx * 130, (y0 + y1) / 2 + ny * 130, 1500), V(l + 120, 260, 4600), false, a * DG); } }
  M.Solid(V(0, START - 220, 1500), V(3200, 200, 4600), false);
  const place = (p, e, y, back, turn = 0, s = 1, lit = null) => { const r = rim(e, y), x = r.x + r.nx * back, yy = r.y + r.ny * back; S(p, x, yy, r.yaw + turn, s, 0, lit); return [x, yy, r.yaw + turn]; };
  // ================================================================ the houses, and those behind them up the hill
  for (const [i, [k, e, y, back, turn]] of ROW.entries()) { const d = P.HHOUSE[k][1], [x, yy, yaw] = place(P.house(k), e, y, back + d / 2, turn, 1, P.houseGlow(k)); if (i % 5 === 2) { const b = at(x, yy, yaw, -P.DOORX[k] * 0.9, -d / 2 - 20); void b; } }
  { let i = 0; const back = (e, back_, y0, y1, st) => { for (let y = y0; y < y1; y += st) { const r = rim(e, y), x = r.x + r.nx * (back_ + 90 * wv(i)), yy = r.y + r.ny * back_, k = 6 + i * 5 % 6, a = r.yaw + 22 * (wv(i * 3) - 0.5), z = Math.max(h(x, yy) - 360, Math.min(h(x, yy), ...[[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [-1, 0], [1, 0], [0, 1]].map(([u, v]) => h(x + u * 330, yy + v * 330)))) - 30; i++; if (Math.abs(x) < 900 || (yy > START - 400 && Math.abs(x) < edge(yy) + 620)) continue; put(P.houseFar(k), x, yy, z, a, 1.04); } }; for (const e of [-1, 1]) { back(e, 1190, -10700, -5200, 790); back(e, 2150, -10500, -5200, 930); back(e, 1200, 3900, 9300, 800); back(e, 2150, 4200, 9300, 940); } back(1, 1250, -4100, 2900, 820); back(1, 2200, -4300, 3000, 960); }
  for (const c of CASES) { S(Q.longcase(c.k), c.x, c.y, c.yaw); body(c.x - c.dx * 20, c.y - c.dy * 20, 150, 120, 380, c.yaw); }
  const low = (x, y) => Math.min(...[-225, -110, 0, 110, 225].flatMap((u) => [h(x + u, y - 50), h(x + u, y + 50)]));      // the lowest ground under a piece of wall
  // behind you: a pair of piers, and the road down the hill
  for (const e of [-1, 1]) { const x = e * 820, y = -11150; put(Q.gatePier(e > 0 ? 0 : 1), x, y, K.deep(Q.gatePier(0), x, y), 0); body(x, y, 250, 270, 620, 0); for (let i = 0; i < 2; i++) put(Q.clockWall(450, i), x + e * (330 + i * 450), y, low(x + e * (330 + i * 450), y) - 30, 0); }
  // ================================================================ the gates: piers, the wall, the track. The wheels are the rule's. A wheel that has rolled aside stands behind the wall
  for (const y of Object.values(GATES)) { const z = h(0, y); for (const e of [-1, 1]) { const x = e * (Q.WHEEL.hole + Q.PIER.w); put(Q.gatePier(e > 0 ? 0 : 1), x, y, z - 4, 0); for (let i = 0; i < 3; i++) { const u = e * (Q.WHEEL.hole + 2 * Q.PIER.w + 225 + i * 450); put(Q.clockWall(450, i), u, y, Math.min(low(u, y), z) - 4, 0); } M.Solid(V(e * (Q.WHEEL.hole + 720), y + 30, z + 700), V(1440, 300, 1600), false); K.nav(e * (Q.WHEEL.hole + 400), y + 30, 1300, (u, v) => Math.abs(u) < 420 && Math.abs(v) < 190); light(e * 520, y - 240, z + 420, 0xffb050, 800, 0.30, 4200); } put(Q.rack(1600), 0, y + 95, z + 2, 0); }
  // ================================================================ the street and the hourglass
  { const z = h(...GLASS) - 6; put(Q.hourglass(), ...GLASS, z, 0); glow(Q.hourGlow(), ...GLASS, z, 0); round(...GLASS, 330, 46, { walk: false }); round(...GLASS, 205, 780); light(GLASS[0], GLASS[1] - 200, z + 260, 0xffc46a, 1250, 0.44, 5600); }
  // ================================================================ the yard
  { const z = h(...SUN) - 6; put(Q.orrBase(), ...SUN, z, 0); round(...SUN, 334, 60); round(...SUN, 205, 560); light(SUN[0], SUN[1], z + 300, 0xffc060, 1700, 0.50, 6400); }
  for (const [i, [k, y]] of SHEDS.entries()) { const r = rim(1, y), b = 30 + Q.SHED.d / 2, x = r.x + r.nx * b, yy = r.y + r.ny * b; S(Q.shed(k), x, yy, r.yaw); const [u, v] = at(x, yy, r.yaw, 0, -Q.SHED.d / 2 - 60); if (i % 2 === 0) light(u, v, h(u, v) + 190, 0xffb058, 820, 0.40, 4200); }
  for (const [n, k, x, y, a, w, d] of YARDBITS) { S(Q[n](k), x, y, a); body(x, y, w, d, { gearLie: 120, handRack: 130, bigWork: 430, bellCrane: 510 }[n] || 260, a); }
  // the wall over the valley, and the long bridge out there
  for (let y = -3980, k = 0; y < 2380; k++) { const st = 452 * (60 / Math.hypot(60, edge(y + 60) - edge(y))), q = rim(-1, y + st / 2), r = rim(-1, y); S(Q.balus(420, k), q.x + q.nx * 30, q.y + q.ny * 30, q.yaw); S(Q.balPost(k), r.x + r.nx * 30, r.y + r.ny * 30, r.yaw); y += st; }
  for (let i = 0; i < 17; i++) put(Q.spanArch(760, 2300, i), BRIDGE.x, BRIDGE.y0 + 380 + i * 760, BRIDGE.z, 90);
  // ================================================================ the square
  { const z = h(0, TOWERY - 460) - 4; put(Q.tower(), 0, TOWERY, z, 0); glow(Q.towerGlow(0), 0, TOWERY, z, 0); const F = Q.TOWER.d / 2, dw = Q.TOWER.door[0] / 2, w = Q.TOWER.w / 2 - dw; for (const e of [-1, 1]) { M.Solid(V(e * (dw + w / 2 + 30), TOWERY, z + 1500), V(w + 60, Q.TOWER.d + 120, 3200), false); M.Solid(V(e * (Q.TOWER.w / 2 + 500), TOWERY - 200, z + 1000), V(1000, 260, 2400), false); M.Solid(V(e * 616, TOWERY - 476, z + 1200), V(178, 176, 2600), false); }   /* and the feet at its corners */ M.Solid(V(0, TOWERY + 200, z + 400), V(Q.TOWER.door[0] + 40, 200, 1000), false); void F; }
  for (const [i, [x, y, a]] of LAMPS.entries()) { put(Q.hourLamp(i), x, y, h(x, y) - 4, a); round(x, y, 34, 400); }
  for (const [x, y] of [LAMPS[2], LAMPS[4], LAMPS[7], LAMPS[9]]) light(x * 0.97, y, h(x, y) + 300, 0xffb050, 1100, 0.40, 5200);
  // the clocks' feet
  for (const [x, y, a] of CLOCKS) { const c = Math.cos(a / DG), s = Math.sin(a / DG), z = h(x, y); for (const e of [-1, 1]) round(x + e * 84 * c, y + e * 84 * s, 32, 300); M.Solid(V(x, y, z + 340), V(224, 140, 250), false, a); light(x, y, z + 250, 0xffb04a, 620, 0.32, 3200); }
  // ================================================================ what the Candleheads brought: cloths on the walls, candles on the steps
  for (const [i, j] of [1, 5, 9, 14, 18, 23, 27, 31, 36, 40].entries()) { const q = ROW[j % ROW.length]; if (!q) continue; const [k, e, y, back, turn] = q, r = rim(e, y), d = P.HHOUSE[k][1], a = r.yaw + turn, x = r.x + r.nx * (back + d / 2), yy = r.y + r.ny * (back + d / 2), [u, v] = at(x, yy, a, P.DOORX[k] > 0 ? -P.HHOUSE[k][0] / 2 + 70 : P.HHOUSE[k][0] / 2 - 70, -d / 2 - 64); put(Q.clothBanner(i), u, v, h(x, yy) + 560, a); }
  for (const e of [-1, 1]) put(Q.clothBanner(e > 0 ? 0 : 1), e * 440, TOWERY - Q.TOWER.d / 2 - 66, h(0, TOWERY - 460) + 800, 0);
  { let i = 0; for (const [x, y] of [[-1500, -10150], [1680, -9880], [-2200, -8150], [2500, -7700], [-2620, -6900], [2300, -5900], [-1350, -5080], [1180, -4880], [-1080, -4260], [2300, -3060], [2860, -200], [-1120, 2460], [1120, 3120], [-1380, 3560], [1500, 4560], [-2000, 5260], [2460, 6020], [-2600, 7400], [2560, 7450], [-2200, 8900], [2100, 9020], [-420, 9500], [430, 9480], [-760, 9520], [780, 9530]]) { S(P.candles(i), x, y, i * 50, 1.15, 0, P.candleGlow(i)); i++; } for (const [x, y] of [[-2200, -8150], [-1350, -5080], [2460, 6020], [-2200, 8900], [0, 9380]]) light(x, y, h(x, y) + 130, 0xffa04a, 620, 0.34, 3400); }
  // leaves, and grass where the walls meet the ground
  K.scatter(54, [-CX, START, CX, 9400], 420, (x, y) => land(x, y) && open(x, y, 50), (x, y, i) => S(P.leaves(i), x, y, i * 47, 0.8 + 0.5 * wv(i * 5))); K.scatter(150, [-CX, START - 300, CX, 9500], 190, (x, y) => Math.abs(x) > edge(y) - 190 && Math.abs(x) < edge(y) + 90 && y < 9300 && (!land(x, y) || open(x, y, 30)) && WAY.near(x, y).d > 620, (x, y, i) => S(P.tuft(i), x, y, i * 47, 0.8 + 0.5 * wv(i * 5)));
  const trees = (n, box, ok) => K.scatter(n, box, 420, ok, (x, y, i) => S(P.tree(i % 3), x, y, i * 77, 0.85 + 0.5 * wv(i * 3), -58)); trees(26, [-9000, -4200, -3500, 2400], (x, y) => { const d = -x - edge(y); return d > 260 && Math.abs(x - BRIDGE.x) > 420; }); trees(16, [3200, -12500, 8600, -11000], () => true); trees(12, [-8600, -12500, -1800, -11300], () => true);
  const spots = { spawn: [0, -10560], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-760, 9060], bench: [760, 9060], benchYaw: 180, chest: [-760, 9060], chestYaw: 180, ammo: [-760, -10120], ammoYaw: 160, ammoMore: [[-820, -5420, 20], [900, -3900, 170], [-1020, 1900, 10], [960, 3560, 170], [-1750, 8420, 130]], ammo2: [2420, -8500, -70], press: [0, 9560], pressYaw: 90 };
  void THREE; void W; return { terrain: Tn, spots, noSector: true, keep: [[0, -10560, 700], [...GLASS, 420]], turf: false };
}
// the bridge over the valley, on which somebody goes by
export const BRIDGE = { x: -6100, y0: -7400, z: 450 };
// night over a town: a leaf on the wind, sparks from the candles, the breath of the valley
export function clockAir(g, dt, A) {
  const [cx, cy] = A.c, T = A.terrain, st = (clockAir.st ||= { l: 0, m: 0, v: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q3 = (x, y, z) => new THREE.Vector3(x, y, z), c = g.camera.position, x0 = c.x - cx, y0 = c.z - cy, add = (o) => g.fx.add(o), H = (x, y) => T.h(x, y);
  st.l += dt * 9; while (st.l > 1) { st.l -= 1; const x = x0 + rnd(-1600, 1600), y = y0 + rnd(-1600, 1600); add({ pos: Q3(cx + x, H(clamp(x, -edge(y), 1e5), y) + rnd(140, 760), cy + y), vel: Q3(rnd(60, 180), rnd(-64, -18), rnd(-50, 40)), drag: 0.1, gravity: 20, life: rnd(2.8, 5), size0: rnd(11, 20), size1: 13, rot: rnd(0, 360), rotVel: rnd(-260, 260), c0: [[0.52, 0.58, 0.74], [0.70, 0.62, 0.44], [0.44, 0.50, 0.66]][Math.floor(rnd(0, 3))].concat(1), c1: [0.5, 0.54, 0.66, 0], fadeIn: 0.3, fadeOut: 0.8, tex: 'FX_Shard', kind: 'sprite' }); }
  st.m += dt * 2; while (st.m > 1) { st.m -= 1; const a = rnd(0, 6.283), r = rnd(900, 2800), x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r; if (Math.abs(x) > edge(y)) continue; add({ pos: Q3(cx + x, H(x, y) + rnd(20, 60), cy + y), vel: Q3(rnd(10, 36), rnd(0, 6), rnd(-12, 12)), drag: 0.05, life: rnd(4, 7), size0: rnd(300, 480), size1: rnd(560, 820), rot: rnd(0, 360), c0: [0.56, 0.70, 0.96, 0.08], c1: [0.56, 0.70, 0.96, 0], fadeIn: 1.6, fadeOut: 2.2, tex: 'FX_Glow' }); }
  st.v += dt * (y0 > -5600 && y0 < 3400 ? 2.4 : 0); while (st.v > 1) { st.v -= 1; const y = rnd(-5200, 4200), x = -edge(y) - rnd(500, 3600); add({ pos: Q3(cx + x, rnd(-620, -120), cy + y), vel: Q3(rnd(16, 50), rnd(0, 8), rnd(-14, 14)), life: rnd(7, 11), size0: rnd(700, 1100), size1: rnd(1300, 1900), rot: rnd(0, 360), c0: [0.60, 0.74, 1, 0.13], c1: [0.60, 0.74, 1, 0], fadeIn: 2.5, fadeOut: 3, tex: 'FX_Glow' }); }
}
