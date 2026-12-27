// (NOTES 446) Chapter 1, the Siege of Thistlekeep. The first of it: the King's Road.
// The militia of Thimblewick roll a battering ram up the old road to the castle. It starts at the muster, among wheat and windmills
// on a gold morning; goes through the King's Arch into the orchards and the hamlet of Nether Thistle; over the Kingsbridge; and up
// the hill under the castle, where the great root has been through and nothing is gold any more, to the barbican. Three times the
// Blight has grown a wall across it, and there the ram goes to work (rules_ch1.js).
//
// Local frame: x east, y north, z up. A valley about 7,000 wide and 18,000 long that pinches to a gate three times. The castle stands
// past the north end and is seen from the start. The road and its heights are in ROAD; everything else hangs off that.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp, mixc } from './terrain.js';
import { terraKit, cliff, crag } from './terrakit.js';
import * as C from './props_castle.js';
import { shape } from './propkit.js';
import { tree, bush, windmill, shroomHouse, thatchCottage, rock, toadstoolCluster, flower } from './village_shapes.js';
import { cart, crate, dummy, archeryButt } from './village_props.js';
import { barn, BN, farmhouse, haystack, stoneWall, railFence, appleTree, farTree, hedgeLump, scarecrow } from './dest_props.js';
import { oak, campfire, logSeat, tent, standingStone } from './dest_props_wood.js';
import { stook } from './dest_props_mill.js';
import { weaponRack } from './dest_props_hold.js';
import { deadTree, rubble } from './dest_props_abbey.js';

// (NOTES 471) The first stretch was forty metres by thirty with a camp and a farm in it, and the forecourt behind the last gate not half that:
// nowhere to run from anything. X and Y say where a place of the first drawing is: between -5000 and 7050 nothing has moved, and what is
// south of that and north of it has been let out, longer and wider. Everything in those two is given where it was drawn, through at().
const SY = -5000, NY = 7050, MX = [[-9900, 0], [-8800, 0], [-7800, -100], [-6600, -400], [-5600, -1200], [-4950, -1650]];
const mx = (y) => { if (y > NY) return 450; let i = 0; while (i < MX.length - 2 && MX[i + 1][0] < y) i++; const a = MX[i], b = MX[i + 1]; return lerp(a[1], b[1], sst(a[0], b[0], y)); }, kx = (y) => (y < SY ? lerp(1, 1.3, sst(SY, -6300, y)) : y > NY ? lerp(1, 1.5, sst(NY, 7450, y)) : 1);
export const Y = (y) => (y < SY ? SY + (y - SY) * 1.45 : y > NY ? NY + (y - NY) * 1.7 : y), X = (x, y) => (y < SY || y > NY ? mx(y) + (x - mx(y)) * kx(y) : x), at = (x, y) => [X(x, y), Y(y)];
export const ROAD = new Line([[0, -9900, 300], [0, -8500, 300], [-150, -7600, 312], [-900, -6800, 345], [-1650, -5900, 398], [-1750, -5000, 440], [-1500, -4300, 470], [-1000, -3600, 492], [200, -2900, 505], [1300, -2200, 495], [1650, -1400, 482], [1600, -500, 480], [1600, 100, 480], [1600, 900, 480], [1450, 1600, 505], [700, 2300, 565], [-700, 2900, 655], [-1700, 3700, 765], [-1900, 4600, 885], [-1200, 5400, 985], [-200, 6000, 1065], [350, 6500, 1115], [450, 7100, 1140], [450, 7900, 1160], [450, 10800, 1175]].map(([x, y, z]) => [...at(x, y), z]), 3);
const table = (T, k) => (y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1]; return lerp(a[k], b[k], sst(a[0], b[0], y)); };
const VAL = [[-9700, 0, 1250, 300], [-8800, 0, 1700, 300], [-7800, -100, 3000, 310], [-6600, -400, 3500, 350], [-5600, -1200, 2700, 415], [-4950, -1650, 1500, 440], [-4400, -1540, 780, 468], [-3950, -1250, 1500, 482], [-3200, -300, 3000, 498], [-2200, 700, 3700, 498], [-1000, 800, 3750, 480], [-300, 900, 3700, 480], [900, 900, 3500, 480], [1700, 600, 3350, 510], [2700, -200, 3300, 610], [3800, -900, 3200, 770], [4900, -1100, 2700, 910], [5800, -300, 2100, 1040], [6450, 350, 1300, 1110], [6900, 450, 980, 1140], [7400, 450, 1600, 1152], [8200, 450, 1850, 1160], [9000, 450, 1650, 1168], [9900, 450, 1500, 1172]].map(([y, m, w, r]) => [Y(y), m, w * kx(y), r]);
export const mid = table(VAL, 1), wide = table(VAL, 2), rise = table(VAL, 3);
const RIVER = new Line([[-9000, -500], [-5200, -160], [-2600, 180], [-600, 330], [1000, 260], [1600, 235], [2800, 90], [4600, 260], [9000, -250]], 3), BX = 1600, BW = 450, WATER = 142;
// the walls of root, and where the ram stops for each: [the place along the road, how wide it grows, its name]
export const GATES = [{ x: -1545, y: -4390, w: 1620, h: 600 }, { x: 1600, y: 880, w: 1040, h: 520 }, { x: 450, y: 6900, w: 560, h: 640 }].map((g) => { const q = ROAD.near(g.x, g.y), a = ROAD.at(q.s); return { ...g, s: q.s, yaw: Math.atan2(a[3], a[2]) * 57.2958 - 90 }; });
export const RAM0 = ROAD.near(...at(-120, -7700)).s;

// (NOTES 450) what is built stands on level ground: [x, y, width, depth, turn, z, how soon it runs out]
const BARN = [...at(-2980, -5930), -82, 0.52], HAMLET = [[0, 2560, -2980, 200, 1], [1, 3330, -2830, 150, 1.12], [0, 3980, -2300, 172, 0.95], [1, 3720, -1480, 100, 1.05]];
const PADS = [[...at(-300, -8320), 4700, 1050, 0, 300, 420], [...at(-1700, -7780), 460, 460, 0, 303, 260], [BARN[0], BARN[1], BN.W * BARN[3], BN.L * BARN[3], BARN[2], null, 380], [...at(-2950, -6900), 930, 660, -70, null, 340], [...at(2250, -6500), 520, 520, 0, null, 340], [3200, -2230, 1500, 1500, 0, null, 420],
  ...HAMLET.map(([, x, y, a, q]) => [x, y, 480 * q, 400 * q, a, null, 260]), [BX - 700, -720, 260, 260, 0, null, 200], [BX + 700, -720, 260, 260, 0, null, 200], [-2450, 2550, 620, 620, 0, null, 340]];

function height(x, y) {
  const q = ROAD.near(x, y), c = mid(y), w = wide(y), off = Math.abs(x - c) - w, up = sst(-7000, 6500, y);
  let z = rise(y) + hills(x, y, 2100, 3) * 150 * sst(300, 1300, q.d) + hills(x, y, 700, 11) * 34 * sst(250, 700, q.d);
  if (off > -500) z += sst(-500, 0, off) * 40 + sst(0, 520, off) * lerp(360, 760, up) + sst(300, 3000, off) * (lerp(500, 1500, up) + hills(x, y, 1600, 23) * lerp(260, 620, up));
  z = lerp(q.z, z, sst(230, 900, q.d));
  // the gorge: it runs right across; on the bridge the road goes over
  { const r = RIVER.near(x, y), north = r.side > 0, d = r.d, cut = north ? 1 - sst(330, 440, d) : 1 - sst(300, 1250, d), deck = Math.max(0, 1 - sst(BW, BW + 100, Math.abs(x - BX))) * (y > -1500 && y < 1400 ? 1 : 0); if (cut > 0) { const bed = WATER - 58 + 22 * nz(x, y, 420, 5) + 26 * sst(120, 330, d); z = lerp(z, lerp(bed, z, 0), cut * (1 - deck)); if (deck > 0 && deck < 1) z = lerp(bed, 480, deck); } }
  return z;
}

function paint(P) {
  const G1 = 0x7a9c40, G2 = 0x8aac4c, G3 = 0x6a8c38, G4 = 0x98b656, far = (y) => sst(1200, 6500, y);
  P.all(G1); P.blots(520, 160, 620, [G2, G3, G4, 0x84a446], 0.55); P.blots(900, 50, 190, [G2, G3, G4], 0.6);
  // up under the castle the green goes thin, and then it goes
  P.wash(900, 5600, 0x8a7a48, 0.72);
  P.blots(420, 300, 900, [0x8c8a48, 0x7e7a42, 0x948a50], 0.6, (x, y) => P.r() < far(y) * 1.1); P.blots(520, 200, 560, [0x7a6844, 0x6e5a3c, 0x86704a], 0.62, (x, y) => y > 1700 && P.r() < far(y)); P.blots(420, 110, 340, [0x5e4c38, 0x6a5440, 0x54443a], 0.6, (x, y) => y > 2600 && P.r() < far(y));
  // the fields
  P.field(...at(-2150, -7350), 2400, 2100, 12, 0xd6ac48, 0xc49636, 76); P.field(...at(1750, -7500), 2150, 1800, -8, 0xdcb452, 0xcaa03e, 76); P.field(...at(2050, -5950), 1800, 1500, 14, 0x8a6442, 0x765234, 110); P.field(...at(-3000, -5900), 1200, 1200, 30, 0x86a848, 0x5e8434, 120);
  P.field(-1700, -2500, 1700, 1500, 22, 0x86a84a, 0x7a9c40, 330); P.field(3350, -1500, 1200, 1300, 8, 0xd2a846, 0xc09236, 76); P.field(2900, 2350, 1300, 1000, -18, 0x77603e, 0x665034, 110); P.field(-3200, 3300, 1000, 900, 25, 0x7c6a40, 0x6a5836, 110);
  // the gorge: shingle, wet at the edge
  P.stroke(RIVER, 1500, 0x9c9a6a, 0.6, { rag: 0.12, off: -330 }); P.stroke(RIVER, 980, 0xa09478, 1, { rag: 0.14, off: -60 }); P.stroke(RIVER, 760, 0x887e68, 1, { rag: 0.12 }); for (let i = 0; i < 700; i++) { const s = P.rr(0, RIVER.L), [x, y, ux, uy] = RIVER.at(s), e = P.rr(-440, 330); P.blot(x - uy * e, y + ux * e, P.rr(10, 34), P.pick([0xb4aa92, 0x9a917c, 0x7a725f, 0xc0b69e]), 1, 0.7, P.rr(0, 3), 0.1); }
  // lanes off the road: to the farm, the mill, the hamlet, the river, the burnt mill
  const lane = (pts, w) => P.road(new Line(pts, 3), w, { bed: 0x94754e, dark: 0x785c3e, pale: 0xa88a62 }); lane([[-900, -6800], [-1900, -6500], [-2700, -6550]].map((q) => at(...q)), 170); lane([[-100, -7500], [900, -6900], [2000, -6750]].map((q) => at(...q)), 170); lane([[1300, -2200], [2100, -2500], [2900, -2450]], 190); lane([[1650, -900], [500, -1100], [-900, -700], [-1700, -100]], 170); lane([[700, 2300], [-600, 1900], [-2300, 2300]], 160); lane([[-1700, 3700], [-400, 4200], [700, 4300]], 150);
  P.road(ROAD, 430, { from: 0, to: GATES[1].s - 1350 }); P.road(ROAD, 430, { from: GATES[1].s + 160, to: GATES[2].s - 700, bed: 0x8c7050, dark: 0x6a5038, pale: 0xa08462, verge: 0x7e7644 });
  P.setts(ROAD, 400, { from: GATES[1].s - 1500, to: GATES[1].s + 330 }); P.setts(ROAD, 430, { from: GATES[2].s - 900, to: ROAD.L - 900, cols: [0xa89e8c, 0x968c7a, 0xb6ac98, 0x8a8070] });
  P.flags(...at(450, 8150), 3400, 2300, { size: 150, gone: 0.1 }); P.blots(160, 50, 170, [0x7e7248, 0x6e6240], 0.6, null, [-1700, 7600, 2600, 10300]);
  // yards trodden bare
  for (const [x0, y0, r] of [[0, -8300, 1200], [-2700, -6550, 480], [2050, -6700, 380], [2950, -2450, 760], [-2400, 2350, 520], [700, 4400, 560]]) { const [x, y] = at(x0, y0); P.blot(x, y, r, 0x9a7a52, 0.85, 0.8, 0.4); P.blot(x + 40, y - 30, r * 0.62, 0xaa8a60, 0.7, 0.8, 1.1); }
  // the barn's floor: boards with straw trodden into them, and the lane up to its door
  { const [bx, by, yaw, q] = BARN, g = P.g, w = BN.W * q, d = BN.L * q; P.road(new Line([at(-1650, -5900), at(-2300, -5840)], 0), 330, { bed: 0x94754e, dark: 0x785c3e, pale: 0xa88a62 }); g.save(); g.translate(bx, by); g.rotate(yaw * Math.PI / 180); g.fillStyle = '#6a5034'; g.fillRect(-w / 2 - 30, -d / 2 - 40, w + 60, d + 80); P.bed((q) => q.rect(-w / 2, -d / 2, w, d)); for (let i = 0; i * 44 < d; i++) for (let j = 0; j < 3; j++) { const l = w / 3, x0 = Math.max(-w / 2, -w / 2 + j * l + ((i % 3) - 1) * l * 0.3), x1 = j === 2 ? w / 2 : Math.min(w / 2, -w / 2 + (j + 1) * l + ((i % 3) - 1) * l * 0.3); P.slab((x0 + x1) / 2, -d / 2 + i * 44 + 22, x1 - x0, 44, 0, P.pick([0x7e6040, 0x8a6a48, 0x745838, 0x93724e]), 2); } g.restore(); for (let i = 0; i < 60; i++) { const u = P.rr(-0.42, 0.42) * w, v = P.rr(-0.46, 0.46) * d, a = yaw * Math.PI / 180; P.blot(bx + u * Math.cos(a) - v * Math.sin(a), by + u * Math.sin(a) + v * Math.cos(a), P.rr(16, 60), P.pick([0xd8b45c, 0xc49c48, 0xe4c674]), 0.7, 0.6, P.rr(0, 3), 0.4); } }
  // where the root has been: the ground dark, with a pale mould along the edge of it
  for (const [L, w] of ROOTS.map((q) => [new Line(q.p.map((a) => [a[0], a[1]]), 2), q.r * 5])) { P.stroke(L, w * 1.7, 0x5c4a3a, 0.5, { rag: 0.4 }); P.stroke(L, w, 0x463630, 0.8, { rag: 0.4 }); } for (const g of GATES) { P.blot(g.x, g.y, g.w * 0.62, 0x544234, 0.6, 0.5, (g.yaw) / 57.3); P.blot(g.x, g.y, g.w * 0.42, 0x3e302a, 0.7, 0.5, (g.yaw) / 57.3); }
  // the scars of the first try at the castle
  for (const [x, y, r] of HOLES) { P.blot(x, y, r * 1.7, 0x6a5238, 0.8); P.blot(x, y, r, 0x4a3828, 1); P.blot(x + r * 0.1, y, r * 0.55, 0x382a20, 1); }
}
// the great root where it breaks the ground: [x, y, above the ground]
const ROOTS = [{ r: 105, p: [[-3600, 3300, -160], [-3000, 3700, 210], [-2700, 4300, 330], [-2850, 4900, 60], [-2900, 5200, -190]] }, { r: 130, p: [[2700, 3300, -190], [2250, 3800, 260], [1500, 4100, 420], [900, 4650, 180], [700, 4950, -190]] }, { r: 90, p: [[-2300, 1500, -140], [-1700, 1500, 170], [-1200, 1250, 190], [-900, 1200, -140]] }, { r: 150, p: [[1800, 5500, -200], [1500, 6000, 380], [1250, 6500, 760], [1400, 7000, 900], [1900, 7400, 500]] }, { r: 80, p: [[2900, -900, -120], [2500, -750, 120], [2200, -800, -120]] }];
const HOLES = [[-500, 3700, 150], [300, 3400, 190], [-900, 4700, 130], [-2300, 4000, 160], [1300, 2900, 140], [-100, 5200, 170], [1700, 1900, 120], [900, 5600, 130]];

// wheat, standing: a clump of stalks with heavy heads
const wheat = (v) => ['rwheat|' + v, shape((G) => { for (let i = 0; i < 11; i++) { const a = i * 2.4 + v, r = 8 + 7 * (i % 4), x = Math.cos(a) * r, y = Math.sin(a) * r, h = 74 + 22 * ((i * 7 + v * 3) % 5) / 4, lx = Math.cos(a * 1.7) * 13, ly = Math.sin(a * 1.7) * 13, m = G.n; G.v(x - 1.6, y, -4, 0xb08c3a); G.v(x + 1.6, y, -4, 0xb08c3a); G.v(x + lx * 0.6, y + ly * 0.6, h * 0.86, 0xd8b04c); G.idx.push(m, m + 1, m + 2); const n = G.n; G.v(x + lx * 0.5 - 4, y + ly * 0.5, h * 0.74, 0xd0a040); G.v(x + lx * 0.5 + 4, y + ly * 0.5, h * 0.74, 0xd0a040); G.v(x + lx * 1.05, y + ly * 1.05, h, 0xf0cc68); G.v(x + lx * 0.6, y + ly * 0.6 + 4, h * 0.86, 0xe4ba54); G.idx.push(n, n + 1, n + 2, n, n + 3, n + 2); } })];
const barrelProp = () => ['rbarrel', shape((G) => { G.lathe([[24, 0], [31, 22], [33, 42], [31, 62], [24, 84]], 0x8a6038, 14); for (const z of [14, 66]) G.lathe([[29.5, z - 4], [31.5, z], [30, z + 5]], 0x4a4a50, 14, [0, 0, 0], [1, 1], true); G.lathe([[0, 82], [22, 82]], 0x6e4a2a, 14); })];

export function buildRoad(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 3000, height, paint, stones: true, pads: PADS, rock: 0x9c9284, rock2: 0x7c7468, px: 9.5 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 77), { S, put, lie, body, round, scatter, rr, rnd, pick, open, h } = K;
  const off = (x, y) => Math.abs(x - mid(y)) - wide(y), road = (x, y) => ROAD.near(x, y).d, river = (x, y) => RIVER.near(x, y).d, seen = (x, y) => y > -10200 && y < -2600 && Math.abs(x - 420) < 520 + (y + 10200) * 0.1, inBox = (x, y, B) => B.some(([a, b, r]) => Math.hypot(x - a, y - b) < r);
  // ---- the edge of the valley: shut to walkers, and dressed so that you see why
  for (const sd of [-1, 1]) for (let y = -11200; y < 11600; y += 380) { const x0 = mid(y) + sd * wide(y), x1 = mid(y + 380) + sd * wide(y + 380), L = Math.hypot(x1 - x0, 380), yaw = Math.atan2(380, x1 - x0) * 57.2958; M.BlockerYaw(V((x0 + x1) / 2 + sd * 60, y + 190, 2200), V(L + 60, 90, 5200), yaw); }
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (off(wx - cx, wz - cy) > -10) GM.navBlock[iy * GM.navW + ix] = 1; }
  // rock where the way pinches and all along the north; hedge and wood where it is farmland
  for (const sd of [-1, 1]) for (let y = -11060; y < 11200; y += 620) { const x0 = mid(y) + sd * wide(y), x1 = mid(y + 620) + sd * wide(y + 620), ym = y + 310, xm = (x0 + x1) / 2, yaw = Math.atan2(620, x1 - x0) * 57.2958 + (sd > 0 ? 0 : 180), rocky = wide(ym) < 1550 || ym > 1500 || (ym > -400 && ym < 1500); if (Math.abs(river(xm, ym)) < 500) continue;
    if (rocky) K.face(Math.round(Math.hypot(x1 - x0, 620) / 100) * 100 + 100, ym > 1500 ? 620 : 460, (y / 620 + 40 + sd) % 5 | 0, xm + sd * 70, ym, yaw, Math.min(h(xm - sd * 160, ym), h(xm, ym)) - 20);
    else for (let i = 0; i < 5; i++) { const t = (i + rnd()) / 5, x = lerp(x0, x1, t) + sd * rr(20, 110), yy = y + 620 * t; if (T.slope(x, yy, 150) < 0.75) S(hedgeLump(Math.round(rr(150, 230) / 20) * 20, pick([0x5a8a36, 0x4e7a30, 0x68963e]), 0, 1 + i % 3), x, yy, rr(0, 360), rr(0.8, 1.15), -20); } }
  // woods on the slopes beyond
  { const far = [farTree(1500, 0, 0x4e7a34, 1), farTree(1700, 0, 0x5c8a3a, 2), farTree(1500, 1, 0x3e6a34, 1), farTree(1300, 0, 0x6c9640, 3)], sad = [farTree(1500, 1, 0x4a5634, 1), farTree(1400, 1, 0x5a5a3a, 2), deadTree(1000, 1)]; scatter(480, [-hx - 2400, -hy - 1500, hx + 2400, hy + 1200], 260, (x, y) => { const o = off(x, y); return o > 260 && o < 3600 && river(x, y) > 700 && !seen(x, y); }, (x, y) => S(pick(rnd() < sst(2200, 6800, y) ? sad : far), x, y, rr(0, 360), rr(0.7, 1.25), -30 - 45 * Math.min(1, T.slope(x, y, 60)))); }
  // ---- the gorge: water, the far bank of rock that nothing climbs, the Kingsbridge
  K.water(RIVER, 640, WATER, [0x3a7c86, 0x468e94, 0x9cc8c0]);
  for (let s = 200; s < RIVER.L; s += 640) { const [x, y, ux, uy] = RIVER.at(s), e = 455; const X = x - uy * e, Y = y + ux * e; if (Math.abs(X - BX) < 860) continue; if (Math.abs(X) > hx + 1800) continue; put(cliff(700, 420, (s / 640 | 0) % 5), X, Y, 80, Math.atan2(uy, ux) * 57.2958, 1); M.Solid(V(X, Y + 60, 330), V(700, 190, 640), false, Math.atan2(uy, ux) * 57.2958); }
  for (const sd of [-1, 1]) { const x = BX + sd * (BW + 62), y0 = -560, y1 = 780; put(C.bridgeSide(y1 - y0, 420, 3, 2 + sd), x + sd * 38, (y0 + y1) / 2, 482, sd > 0 ? 90 : -90, 1); body(x + sd * 6, (y0 + y1) / 2, 62, y1 - y0, 130, 0, { z: 470 }); M.Solid(V(x + sd * 10, (y0 + y1) / 2, 270), V(90, y1 - y0, 420), false, 0); K.nav(x, (y0 + y1) / 2, 720, (u, v) => Math.abs(u) < 75 && Math.abs(v) < (y1 - y0) / 2);
    for (const y of [-520, 110, 740]) { put(C.wayLamp(1), x + sd * 4, y, 598, sd > 0 ? 180 : 0, 0.8); K.glow(C.wayGlow(), x + sd * 4, y, 598, sd > 0 ? 180 : 0, 0.8); K.lit(x - sd * 60, y, 760, { r: 1, g: 0.76, b: 0.42 }, 800); }
    // the two kings at the near end, the two towers at the far
    S(C.kingStatue(1, 1), BX + sd * 700, -720, sd > 0 ? 200 : -20, 1.15, -4); round(BX + sd * 700, -720, 118, 420);
    S(C.ctower(210, 640, 3 + sd, sd > 0 ? 'red' : 'teal', 3.4, 1, sd > 0 ? 0.3 : 2.8), BX + sd * 740, 1010, 0, 1, -10); round(BX + sd * 740, 1010, 250, 800); K.lit(BX + sd * 480, 960, 640, { r: 1, g: 0.7, b: 0.38 }, 700); }
  for (const sd of [-1, 1]) { put(C.cwall(700, 330, 150, 5 + sd, 0), BX + sd * 1200, 1030, 470, sd * 6, 1); body(BX + sd * 1200, 1030, 720, 190, 330, sd * 6); }
  // ---- the King's Arch, where the first wall has grown: two stumps of tower and what is left between them
  { const g = GATES[0], a = g.yaw / 57.2958, ux = Math.cos(a), uy = Math.sin(a); for (const sd of [-1, 1]) { const x = g.x + ux * sd * 830, y = g.y + uy * sd * 830; S(C.ctower(250, 560, 7 + sd, '', 3), x, y, 0, 1, -30); round(x, y, 290, 640); S(C.cwall(420, 420, 200, 4 + sd, 0.7), x - ux * sd * 330, y - uy * sd * 330, g.yaw, 1, -20); body(x - ux * sd * 330, y - uy * sd * 330, 430, 230, 300, g.yaw); put(C.wallBanner(170, 330, C.CC.cloth, 2 + sd), x + uy * 300, y - ux * 300, h(x, y) + 500, g.yaw - 90, 1); } S(rubble(170, 1), g.x - 260, g.y - 420, 30); S(rubble(130, 2), g.x + 420, g.y + 380, 80); }
  // ---- the barbican
  { const z = h(450, 6900); put(C.archWall(1300, 1080, 330, 560, 640, 3), 450, 6980, z - 6, 0, 1); for (const sd of [-1, 1]) { body(450 + sd * 465, 6980, 370, 340, 1080, 0); const x = 450 + sd * 830; S(C.ctower(290, 1320, 11 + sd, sd > 0 ? 'red' : 'teal', 3.2, 1.1, sd > 0 ? 0.4 : 2.7), x, 6960, 0, 1, -10); round(x, 6960, 335, 1500); put(C.cwall(900, 900, 200, 8 + sd), 450 + sd * 1500, 7000, z - 10, 0, 1); body(450 + sd * 1500, 7000, 900, 240, 920, 0); put(C.wallBanner(190, 520, C.CC.cloth, 5 + sd), 450 + sd * 430, 6800, z + 900, -90, 1); K.lit(450 + sd * 380, 6700, z + 380, { r: 1, g: 0.66, b: 0.34 }, 1000); } M.Solid(V(450, 6980, z + 870), V(570, 330, 430), false, 0); }
  // the forecourt behind it: kings either side of the last of the road
  for (const y0 of [7550, 8250]) for (const sd of [-1, 1]) { const [x, y] = at(450 + sd * 860, y0); S(C.kingStatue(1, 1), x, y, sd > 0 ? 180 : 0, 1.5); round(x, y, 150, 560); }
  for (const sd of [-1, 1]) for (const y0 of [7900, 8600]) { const [x, y] = at(450 + sd * 860, y0); S(C.pennant(560, 250, sd > 0 ? C.CC.cloth : C.CC.teal, y0), x, y, rr(-20, 40)); round(x, y, 14, 560, { walk: true }); }
  // ---- the castle itself, over everything
  put(C.keepFar(), 500, 24000, 700, 0, 2.9); { const L = new Line([[-10000, 14300], [500, 14100], [10500, 14400]], 3); for (let s = 0; s < L.L; s += 1500) { const [x, y] = L.at(s); if (Math.abs(x - 450) > 1700) put(crag(900, 1500, (s / 1500) % 4 | 0), x, y, 200, s, 1.1); } }
  // the forecourt's far end: spikes across the road, a wood past them, and the castle standing over the wood
  for (let x = -2010; x < 2900; x += 440) { S(C.stakes(420, 1 + (Math.abs(x) & 3)), x, 10440 + 40 * Math.sin(x), rr(-5, 5)); body(x, 10440 + 40 * Math.sin(x), 430, 130, 130); }
  { const W = [farTree(1500, 1, 0x4a5634, 1), farTree(1400, 1, 0x5a5a3a, 2), farTree(1500, 1, 0x3e6a34, 1)]; scatter(74, [-5400, 11300, 6300, 13500], 330, (x, y) => Math.abs(x - 450) > 640 + (y - 11300) * 0.12, (x, y) => S(pick(W), x, y, rr(0, 360), rr(0.75, 1.1), -40)); }

  // ---- the muster: pavilions, fires, racks, the militia's flags down both sides of the road
  for (const [x0, y0, r, a] of [[-1360, -8380, 230, C.CC.cloth], [1500, -8260, 250, C.CC.teal], [-1900, -7780, 200, C.CC.gold]]) { const [x, y] = at(x0, y0); S(C.pavilion(r, a, C.CC.cream, 1), x, y, Math.atan2(-y - 8000, -x) * 57.3, 1); round(x, y, r * 0.98, 330); }
  for (const [x0, y0] of [[-980, -8180], [1060, -7980]]) { const [x, y] = at(x0, y0); S(campfire(), x, y); round(x, y, 62, 40); K.lit(x, y, h(x, y) + 90, { r: 1, g: 0.62, b: 0.28 }, 700); for (const a of [0.4, 2.3, 4.2]) { S(logSeat(200), x + Math.cos(a) * 170, y + Math.sin(a) * 170, a * 57.3 + 90); body(x + Math.cos(a) * 170, y + Math.sin(a) * 170, 200, 46, 46, a * 57.3 + 90, { walk: true }); } }
  for (const [x0, y0, a] of [[-820, -8860, 4], [960, -8860, 176]]) { const [x, y] = at(x0, y0); S(weaponRack(400, 1), x, y, a); body(x, y, 400, 60, 150, a); }
  for (const [x0, y0, a, l] of [[-1420, -8800, 20, 1], [1420, -8760, -30, 0]]) { const [x, y] = at(x0, y0); S(cart(l, 1), x, y, a); body(x, y, 200, 130, 110, a); } for (const [x0, y0] of [[-1200, -8850], [-1270, -8760], [1200, -8860], [1270, -8780]]) { const [x, y] = at(x0, y0); S(rnd() < 0.5 ? barrelProp() : crate(74, 1), x, y, rr(0, 90)); body(x, y, 70, 70, 80, 0); }
  for (const [x0, y0] of [[2160, -7960], [2260, -7720]]) { const [x, y] = at(x0, y0); S(archeryButt(), x, y, x < 0 ? -60 : 200); round(x, y, 62, 150); } for (const [x0, y0] of [[1900, -7760]]) { const [x, y] = at(x0, y0); S(dummy(1), x, y, 180); round(x, y, 34, 170); }
  for (let s = 900; s < GATES[0].s - 700; s += 960) { const [x, y, ux, uy] = ROAD.at(s); for (const sd of [-1, 1]) { const X = x - uy * sd * 330, Y = y + ux * sd * 330; S(C.pennant(480, 210, (s / 960 | 0) % 2 ? C.CC.cloth : C.CC.teal, s), X, Y, rr(10, 50)); round(X, Y, 14, 480, { walk: true }); } }
  // lamps and milestones on the way up
  for (let s = GATES[0].s + 700; s < GATES[2].s - 500; s += 900) { if (Math.abs(s - GATES[1].s) < 1700) continue; const [x, y, ux, uy] = ROAD.at(s), sd = (s / 900 | 0) % 2 ? 1 : -1, X = x - uy * sd * 290, Y = y + ux * sd * 290, a = Math.atan2(-ux * sd, uy * sd) * 57.3; S(C.wayLamp(1), X, Y, a); round(X, Y, 24, 240, { walk: true }); K.glow(C.wayGlow(), X, Y, h(X, Y), a); K.lit(X, Y, h(X, Y) + 210, { r: 1, g: 0.76, b: 0.42 }, 700); const X2 = x + uy * sd * 300, Y2 = y - ux * sd * 300; S(C.milestone(1), X2, Y2, Math.atan2(uy, ux) * 57.3 + 90, 1.1); body(X2, Y2, 90, 60, 160, Math.atan2(uy, ux) * 57.3 + 90); }

  // ---- the farm, the mill, the hamlet
  // the barn: doors open at both ends, and all of it can be fought through
  function barnAt(x, y, yaw, q) { const { W, L, eave, ridge, doorW, doorH } = BN, a = yaw / 57.2958, at = (u, v) => [x + (u * Math.cos(a) - v * Math.sin(a)) * q, y + (u * Math.sin(a) + v * Math.cos(a)) * q], wall = (u, v, w, d, hh, o) => { const [X, Y] = at(u, v); body(X, Y, w * q, d * q, hh * q, yaw, o); }, z = h(x, y);
    S(barn(1), x, y, yaw, q, -3); for (const sx of [-1, 1]) { wall(sx * W / 2, 0, 60, L, eave + 200); for (const sy of [-1, 1]) wall(sx * (doorW / 2 + W / 2) / 2, sy * L / 2, (W - doorW) / 2, 60, eave + 200); } for (const sy of [-1, 1]) wall(0, sy * L / 2, doorW + 20, 60, ridge - doorH, { z: z + doorH * q, walk: true });
    for (const sx of [-1, 1]) for (const v of BN.posts) wall(sx * BN.postX, v, 40, 40, eave, { walk: true }); for (const v of [-700, 700]) { const [X, Y] = at(0, v); K.lit(X, Y, z + (eave - 130) * q, { r: 1, g: 0.74, b: 0.42 }, 900); } }
  { const [x, y] = at(-2950, -6900); S(farmhouse(1100, 760, 1), x, y, -70, 0.8, -6); body(x, y, 900, 620, 700, -70); } barnAt(...BARN);
  for (const [x0, y0, q] of [[-2320, -6660, 0.9], [-3480, -6500, 0.8]]) { const [x, y] = at(x0, y0); S(haystack(180, 320, 1), x, y, rr(0, 360), q); round(x, y, 170 * q, 280); }
  { const [x, y] = at(2250, -6500); S(windmill(1100), x, y, 215, 1.15, -8); round(x, y, 230, 1000); } { const [x, y] = at(1960, -6040); S(cart(2, 1), x, y, 40); body(x, y, 190, 120, 110, 40); }
  for (const [k, x, y, a, q] of HAMLET) { const c = [0xc8392e, 0x3f8a80, 0xd89a3a][(x / 100 | 0) % 3]; if (!k) { S(shroomHouse(420, 200, c), x, y, a, q, -4); round(x, y, 175 * q, 420); } else { S(thatchCottage(560, 420, 260), x, y, a, q, -4); body(x, y, 570 * q, 430 * q, 420, a); } }
  { const x = 3180, y = -2200; S(C.kingStatue(1, 1), x, y, 200, 0.8); round(x, y, 90, 330); S(cart(1, 1), 2900, -3150, 10); body(2900, -3150, 190, 120, 110, 10); }
  // orchard, in rows, on the west side
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const a = 22 / 57.3, u = (i - 1) * 1000, v = (j - 0.5) * 1000, x = -1800 + u * Math.cos(a) - v * Math.sin(a) + rr(-20, 20), y = -2450 + u * Math.sin(a) + v * Math.cos(a) + rr(-20, 20); if (off(x, y) > -200 || road(x, y) < 420) continue; S(appleTree(520, 1 + (i + j) % 3), x, y, rr(0, 360), rr(1.1, 1.35)); round(x, y, 32, 300); }
  // walls and fences along the lanes
  for (const [x, y, a, k] of [[...at(2200, -5560), 24, 1], [-2700, -1500, 60, 0], [3100, -420, -4, 1], [-2300, 3000, 20, 0], [2500, 1750, -20, 0]]) { const n = k ? 3 : 2; for (let i = 0; i < n; i++) { const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3), L = k ? 440 : 500, X = x + c * L * i, Y = y + s * L * i; if (road(X, Y) < 480 || off(X, Y) > -200) continue; const pi = Math.atan2(h(X + c * L / 2, Y + s * L / 2) - h(X - c * L / 2, Y - s * L / 2), L); put(k ? railFence(440, 100, 1) : stoneWall(500, 110, 1 + i % 2), X, Y, (h(X + c * L / 2, Y + s * L / 2) + h(X - c * L / 2, Y - s * L / 2)) / 2 - 4, a, 1, R(pi * 57.3, a, 0)); body(X, Y, L, 46, 100, a); } }
  // the standing wheat, and sheaves where it is cut
  const FIELDS = [[...at(-2150, -7350), 2400, 2100, 12], [...at(1750, -7500), 2150, 1800, -8], [3350, -1500, 1200, 1300, 8]]; for (const [fx, fy, w, d, t] of FIELDS) { const c = Math.cos(t / 57.3), s = Math.sin(t / 57.3); for (let u = -w / 2 + 40; u < w / 2 - 30; u += 62) for (let v = -d / 2 + 40; v < d / 2 - 30; v += 62) { const q = nz(fx + u, fy + v, 620, 31); if (q > 0.32) { if (rnd() < 0.035) { const x = fx + u * c - v * s, y = fy + u * s + v * c; S(stook(1), x, y, rr(0, 360)); round(x, y, 36, 90, { walk: true }); } continue; } const x = fx + u * c - v * s + rr(-16, 16), y = fy + u * s + v * c + rr(-16, 16); if (off(x, y) > -40 || road(x, y) < 330 || !open(x, y, 40)) continue; S(wheat(1 + (rnd() * 3 | 0)), x, y, rr(0, 360), rr(0.85, 1.2)); } }
  for (const [x0, y0] of [[-2300, -7000], [1500, -7800], [3300, -1200]]) { const [x, y] = at(x0, y0); S(scarecrow(1), x, y, rr(0, 360)); round(x, y, 20, 200, { walk: true }); }

  // ---- under the castle: what the first try left, and the root
  ROOTS.forEach((q, i) => { M.Shape('rroot|' + i, shape((G) => C.greatRoot(G, q.p.map(([x, y, z]) => [x - q.p[2][0], y - q.p[2][1], h(x, y) + z]), q.r, q.r * 0.7, 3 + i, { S: 14, M: 44, thorns: 16, shelves: 9 })), V(q.p[2][0], q.p[2][1], 0)); const L = new Line(q.p, 2); for (let s = 0; s < L.L; s += q.r * 1.1) { const [x, y, , , z] = L.at(s), r = q.r * (1 - 0.3 * s / L.L); if (z < -r || z > 330 + r) continue; const g = h(x, y); M.Solid(V(x, y, g + z), V(r * 1.7, r * 1.7, r * 1.8), false, s); if (z - r < 150) K.nav(x, y, r + 40, (u, v) => Math.hypot(u, v) < r + 34); } });
  HOLES.forEach(([x, y, r], i) => { if (i % 2) S(rubble(110, 1 + i % 3), x + r, y - r * 0.6, i * 50); if (i % 3 === 0) S(C.spears(i), x - r * 0.9, y + r * 0.5); });
  for (const [x, y, a] of [[-400, 3260, 150], [-2650, 3500, 60], [-560, 4700, 30], [1900, 2700, -30], [-2100, 5300, 40]]) { S(C.stakes(420, 1 + (x & 3)), x, y, a); body(x, y, 420, 130, 100, a); }
  for (const [x, y, s] of [[-3100, 4500, 1], [2050, 4300, 1.1], [-3000, 2700, 1], [2700, 2900, 1.1], [-1300, 6000, 0.8]]) { S(deadTree(900, 1 + (y & 3)), x, y, rr(0, 360), s, -8); round(x, y, 46 * s, 500); }
  // a watchtower that lost its hat, a wall that lost its tower, a burnt mill
  S(C.ctower(270, 620, 5, '', 3), -2450, 2550, 0, 1, -20); round(-2450, 2550, 320, 700); for (const [x, y, a, r] of [[-2000, 2250, -34, 0.8], [-1980, 2850, 30, 0.6]]) { S(C.cwall(500, 380, 150, x & 7, r), x, y, a, 1, -20); body(x, y, 500, 180, 220, a); } S(rubble(190, 2), -2050, 2560, 20); S(rubble(150, 1), -2380, 3000, 110);
  for (const [x, y, a, r] of [[1500, 4850, 20, 0.75], [1080, 5010, 108, 0.6]]) { S(C.cwall(460, 360, 130, (x & 7) + 1, r), x, y, a, 1, -20); body(x, y, 460, 160, 220, a); }
  for (const [x, y] of [[-1450, 4050], [-600, 5700], [-1650, 5250]]) { S(C.pennant(420, 200, C.CC.cloth, x), x, y, rr(-30, 60)); round(x, y, 14, 420, { walk: true }); }

  // ---- what grows: trees in the meadows, bushes, stones, toadstools of the Blight thicker the further you go
  const keep = [[...at(0, -8300), 1800], [...at(-2700, -6500), 1100], [...at(2150, -6600), 800], [3200, -2200, 1400], [BX, 200, 1500], [-1545, -4390, 900], [450, 7000, 1100], [...at(450, 8100), 2300], [-1800, -2450, 1300], [-2400, 2500, 900]], clearOf = (x, y, r = 60) => off(x, y) < -160 && road(x, y) > (r > 200 ? 560 : 420) && river(x, y) > 520 && !inBox(x, y, keep) && open(x, y, r) && !FIELDS.some(([a, b, w, d]) => Math.abs(x - a) < w * 0.55 && Math.abs(y - b) < d * 0.55);
  const B = [-hx, -hy, hx, hy], live = [tree(620, 0x6a9a3a, 1, 0), tree(560, 0x7cac44, 2, 0), oak(900, 1), oak(1000, 2)]; /* what stands in the way leaves 4 m or more clear to the next thing, so that four can run abreast anywhere (NOTES 450) */ scatter(40, B, 760, (x, y) => y < 2200 && clearOf(x, y, 400) && !seen(x, y), (x, y, i) => { const o = i % 4 > 1; S(live[i % 4], x, y, rr(0, 360), rr(0.85, 1.15), -8); round(x, y, o ? 62 : 44, 400); });
  scatter(90, B, 260, (x, y) => rnd() > sst(1500, 6500, y) * 0.8 && clearOf(x, y), (x, y, i) => S(bush(60 + (i % 3) * 20, pick([0x76a844, 0x88b44c, 0x5e9038]), 0, 1 + i % 3), x, y, rr(0, 360), 1, -16));
  scatter(26, B, 800, (x, y) => clearOf(x, y, 400), (x, y, i) => { if (i % 4 === 0) { const r = pick([110, 140]); S(crag(r, pick([150, 240]), i % 4), x, y, rr(0, 360), 1); round(x, y, r * 1.15, 230); } else { const r = pick([40, 60, 80]); S(rock(r, 1 + i % 5, y < 2500), x, y, rr(0, 360)); if (r > 50) round(x, y, r * 0.85, r); } });
  scatter(80, B, 150, (x, y) => y < 2500 && off(x, y) < -100 && road(x, y) > 280 && river(x, y) > 500 && open(x, y, 40), (x, y, i) => S(flower(34 + (i % 3) * 8, [0xf4d048, 0xf08a5a, 0xf6f2e4, 0xe8607a][i % 4], 0xf6c43a, 1 + i % 3), x, y, rr(0, 360)));
  scatter(90, B, 190, (x, y) => rnd() < 0.04 + 0.96 * sst(-3500, 5500, y) && off(x, y) < -80 && road(x, y) > 270 && river(x, y) > 480 && open(x, y, 60), (x, y, i) => { const s = pick([1, 1.6, 2.4]) * (1 + 0.5 * sst(2000, 6000, y)); S(toadstoolCluster(s, 0xc8442e, 1 + i % 3), x, y, rr(0, 360)); if (s > 2) round(x, y, 26, 120, { walk: true }); });
  scatter(30, B, 300, (x, y) => clearOf(x, y, 60), (x, y, i) => S(rock(pick([22, 34, 44]), 1 + i % 5, y < 2500), x, y, rr(0, 360)));
  for (const [x, y, a] of [[-3300, -2900, 0], [-3150, -2650, 40], [-3420, -2550, 80], [-2950, -2950, 20]]) if (off(x, y) < -40) { S(standingStone(300, 1 + (a & 3)), x, y, a); round(x, y, 44, 260); }

  const spots = { spawn: at(200, -8620), yaw: Math.PI, exit: at(450, 8250), textYaw: -90, box: at(900, 8150), bench: at(-60, 8250), benchYaw: -90, chest: at(900, 8150), chestYaw: -90, ammo: at(-470, -8330), ammoYaw: 60 };
  return { terrain: T, spots, noSector: true, keep: [[BX, 200, 700]], bossAt: null, turf: { flowers: 0.045, tall: 26 } };
}
export const roadAir = null;
void THREE; void clamp; void mixc; void tent;
