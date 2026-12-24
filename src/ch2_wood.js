// (NOTES 456) Chapter 2, the Wildwood. The first of it: the Sleeping Wood.
// What took Thistlekeep came out of here, so this is where you go. An old sunken lane under trees as wide as a house, late on a green
// and gold afternoon. The Old Ones of the wood are asleep in it, and the briar has them pegged down where they lay: an oak right
// across the lane, a birch in the ring of stones, a willow in the Moot. As the horde goes down the briars snap, and what gets up
// changes the way (rules_ch2.js): the lane is open where the oak was lying, and it holds up the fallen bridge; the birch pulls the
// briar gate apart.
//
// Local frame: x east, y north, z up. mid, wide, rise: the lane's middle, half its width and its height, by y.
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp } from './terrain.js';
import { terraKit, crag } from './terrakit.js';
import * as W from './props_wild.js';
import * as C from './props_castle.js';
import { rootArch, toadstoolCluster, flower } from './village_shapes.js';
import { campfire, logSeat } from './dest_props_wood.js';
import { crate, sack } from './village_props.js';
import { farTree } from './dest_props.js';

const TAU = Math.PI * 2;
export const PATH = new Line([[0, -10400], [0, -9200], [240, -8200], [-420, -7000], [-140, -5900], [0, -4900], [380, -3900], [-300, -2800], [0, -1700], [0, -700], [0, 700], [0, 1500], [-260, 2500], [0, 3700], [0, 4700], [220, 5700], [0, 6700], [0, 7800], [0, 10400]], 3);
const table = (T, k) => (y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1]; return lerp(a[k], b[k], sst(a[0], b[0], y)); };
const LANE = [[-10400, 0, 2700, -120], [-9300, 0, 2150, 0], [-8300, 120, 2000, 20], [-7100, -260, 1900, 90], [-6000, -120, 2000, 160], [-4900, 0, 1460, 220], [-3900, 200, 2300, 130], [-2700, -100, 2450, 60], [-2000, -40, 2200, 150], [-1250, 0, 2060, 200], [-700, 0, 2100, 200], [700, 0, 2100, 200], [1250, 0, 2060, 200], [1800, 0, 2150, 222], [2700, 0, 2350, 250], [3900, 0, 1980, 330], [4700, 0, 820, 400], [5500, 80, 1950, 430], [6800, 0, 2550, 340], [8000, 0, 2100, 420], [8900, 0, 1080, 440], [10300, 0, 1200, 160], [11600, 0, 1900, 40], [12800, 0, 2300, 30]];
export const mid = table(LANE, 1), wide = table(LANE, 2), rise = table(LANE, 3);
// where things are: the oak across the lane, the bridge it comes to hold, the birch, the gate, the willow
export const OAK = { x: 640, y: -4900, a: Math.PI / 2 }, GORGE = { y0: -700, y1: 700, bed: -1300, z: 200, w: 400 }, HOLD = { x: -1040, y: 0 }, BIRCH = { x: 0, y: 3560, a: Math.PI }, GATE = { x: 0, y: 4700, w: 1760, h: 900 }, WILLOW = { x: 0, y: 8060, a: Math.PI }, RING = { x: 0, y: 2650, r: 1280, n: 11 }, MOOT = { x: 0, y: 6750, r: 1500 };
export const OAKWAY = [[700, -3900], [-200, -2900], [-680, -1900], [-1040, -1050]];
const STUMPS = [[-1700, -3300, 190, 1, 20], [1800, -2800, 210, 2, 190], [-1560, -2050, 170, 3, 40], [1620, -3780, 180, 0, 215], [1120, -1760, 160, 5, 170]];
const PADS = [...STUMPS.map(([x, y, r]) => [x, y, r * 2.6, r * 2.6, 0, null, 260]), [0, -9050, 900, 500, 0, 0, 300], [RING.x, RING.y + 100, 900, 900, 0, null, 500]];

const bedY = (x) => 90 * Math.sin(x / 1500);
function height(x, y) {
  const c = mid(y), w = wide(y), off = Math.abs(x - c) - w, q = PATH.near(x, y); let z = rise(y) + hills(x, y, 1500, 5) * 90 * sst(200, 900, q.d) + hills(x, y, 520, 9) * 26 * sst(160, 500, q.d) + 60 * sst(-700, 0, off);
  if (off > 0) z += sst(0, 620, off) * (640 + 170 * nz(x, y, 900, 3)) + sst(500, 3600, off) * (520 + hills(x, y, 1700, 21) * 420);
  // the open country behind you, falling away to the castle's valley
  if (y < -9300) z = lerp(z, -260 - 0.1 * (-9300 - y) + hills(x, y, 2200, 33) * 130, sst(-9300, -10900, y) * (1 - sst(1700, 3600, Math.abs(x))));
  // the ring is level, and so is the floor of the Moot, with three steps up round it
  { const d = Math.hypot(x - RING.x, y - RING.y); z = lerp(z, 250, 1 - sst(1150, 1700, d)); } { const d = Math.hypot(x - MOOT.x, y - MOOT.y), k = 1 - sst(2000, 2500, d); if (k > 0 && y > 5150) { const st = 330 + 62 * sst(1010, 1080, d) + 62 * sst(1390, 1460, d) + 62 * sst(1770, 1840, d), open = Math.abs(x) < 420 + 200 * sst(5900, 5200, y) || y > 7600 ? 1 : 0; void open; z = lerp(z, st, k * (Math.abs(x) > 380 || y > 8300 ? 1 : 0.6)); } }
  { const d = Math.hypot(x - WILLOW.x, y - WILLOW.y - 120); z = lerp(z, 455, 1 - sst(620, 980, d)); const p = Math.hypot((x - 0) / 1.5, y - 7340); z = lerp(z, 330, 1 - sst(330, 470, p)); z -= 62 * (1 - sst(150, 330, p)); }
  // the gorge, right across
  { const d = Math.abs(y - bedY(x) * sst(900, 2600, Math.abs(x))), cut = 1 - sst(470, 690, d); if (cut > 0) z = lerp(z, GORGE.bed + 40 * nz(x, y, 380, 7) * sst(240, 460, d) + 90 * sst(230, 470, d) - 64 * (1 - sst(170, 300, d)), cut); }
  return z;
}
function paint(P) {
  const g = P.g; P.all(0x68713a); P.blots(620, 130, 520, [0x5c6a32, 0x747a40, 0x7c6a3c, 0x6a5c34], 0.55); P.blots(900, 40, 170, [0x8a7040, 0x7a5e34, 0x98803e, 0x5a6630], 0.55);
  // moss up the banks, litter in the lane; the bluebells' haze by the eaves, ferns in the dell
  P.blots(480, 120, 420, [0x6f8c3a, 0x7f9c44, 0x5f7c34], 0.6, (x, y) => Math.abs(x - mid(y)) > wide(y) - 250); P.blots(150, 110, 340, [0x5f62a8, 0x7074b8, 0x565a98], 0.34, (x, y) => y > -9000 && y < -5400 && Math.abs(x - mid(y)) < wide(y) + 300 && PATH.near(x, y).d > 420, [-2600, -9200, 2600, -5200]); P.blots(160, 120, 360, [0x5a7e34, 0x4e7030, 0x6a8e3c], 0.55, (x, y) => Math.abs(y + 2700) < 1700, [-2700, -4500, 2700, -1200]);
  P.wash(-9500, -10700, 0x9aa850, 0.85);
  // the way itself: trodden earth with roots across it
  P.road(PATH, 330, { bed: 0x86683f, dark: 0x664d30, pale: 0x9c7e52, verge: 0x7a7a40, stone: 0x9a9686, ruts: false, to: PATH.near(0, -760).s }); P.road(PATH, 330, { bed: 0x86683f, dark: 0x664d30, pale: 0x9c7e52, verge: 0x7a7a40, stone: 0x9a9686, ruts: false, from: PATH.near(0, 760).s, to: PATH.near(0, 6100).s }); P.road(PATH, 300, { bed: 0x86683f, dark: 0x664d30, pale: 0x9c7e52, verge: 0x7a7a40, stone: 0x9a9686, ruts: false, from: PATH.near(0, 8750).s });
  // roots in it, any way they like, a light on their upper side
  for (let s = 300; s < PATH.L; s += P.rr(150, 420)) { const [x, y, ux, uy] = PATH.at(s); if (Math.abs(y) < 960 || (y > 6200 && y < 8800)) continue; const a = Math.atan2(uy, ux) + P.pick([1.57, 1.57, 0.9, 2.2]) + P.rr(-0.45, 0.45), L = P.rr(110, 230), e = P.rr(-110, 110), c = Math.cos(a), q = Math.sin(a), b = P.rr(-60, 60), X = x - uy * e, Y = y + ux * e, w = P.rr(14, 26), pts = (d) => new Line([[X - c * L, Y - q * L + d], [X - c * L * 0.4 - q * b, Y - q * L * 0.4 + c * b + d], [X + c * L * 0.3 - q * b * 0.6, Y + q * L * 0.3 + c * b * 0.6 + d], [X + c * L, Y + q * L + d]], 5); P.stroke(pts(-5), w * 1.5, 0x4a3826, 0.55, { rag: 0.5, step: 20 }); P.stroke(pts(0), w, 0x6e5438, 0.95, { rag: 0.45, step: 20 }); P.stroke(pts(4), w * 0.36, 0x9a7c54, 0.8, { rag: 0.6, step: 20 }); }
  // the gorge: wet rock, shingle and the stream
  { const L = new Line([[-7000, bedY(-7000)], [-3500, bedY(-3500)], [-1800, bedY(-1800) * 0.6], [0, 0], [1800, bedY(1800) * 0.6], [3500, bedY(3500)], [7000, bedY(7000)]], 3); P.stroke(L, 1500, 0x6e6a58, 0.9, { rag: 0.05 }); P.stroke(L, 900, 0x7e7864, 1, { rag: 0.16 }); for (let i = 0; i < 500; i++) { const s = P.rr(0, L.L), [x, y, ux, uy] = L.at(s), e = P.rr(-430, 430); P.blot(x - uy * e, y + ux * e, P.rr(12, 44), P.pick([0x9a947e, 0x86806c, 0x6e6a58, 0x5f7a40]), 1, 0.7, P.rr(0, 3), 0.1); } }
  // the ring: short turf, and the old spiral trodden into it
  P.blot(RING.x, RING.y, 1500, 0x7f9a44, 0.9, 1, 0, 0.05); P.blot(RING.x, RING.y, 1180, 0x8cab4c, 0.9, 1, 0, 0.03); { g.strokeStyle = 'rgba(146,122,74,0.75)'; g.lineWidth = 74; g.beginPath(); for (let i = 0; i <= 170; i++) { const t = i / 170, a = t * TAU * 3.1 - 1.57, r = 110 + t * 940, x = RING.x + Math.cos(a) * r, y = RING.y + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } P.blot(RING.x, RING.y, 150, 0x8e7a4c, 0.9, 1, 0, 0.08);
  // the Moot: a floor of leaf, three mossy steps, the pool
  P.blot(MOOT.x, MOOT.y, 1960, 0x7a8c40, 0.8, 1, 0, 0.05); for (const [r, c, w] of [[1800, 0x5c7230, 90], [1420, 0x5c7230, 90], [1040, 0x5c7230, 90]]) { g.strokeStyle = '#' + c.toString(16).padStart(6, '0'); g.lineWidth = w; g.beginPath(); g.arc(MOOT.x, MOOT.y, r, 0, 7); g.stroke(); } P.blot(MOOT.x, MOOT.y, 960, 0x94743e, 0.85, 1, 0, 0.06); P.blots(170, 30, 110, [0xb08a44, 0xa06c34, 0xc89c48, 0x7e5c30], 0.7, (x, y) => Math.hypot(x - MOOT.x, y - MOOT.y) < 980, [-1000, 5750, 1000, 7750]); P.blot(0, 7340, 420, 0x5e6a4a, 0.9, 0.7, 0, 0.1); P.blot(0, 7340, 330, 0x3e5a50, 1, 0.7, 0, 0.06);
}
export function buildWood(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 3600, height, paint, rock: 0x7e7a68, rock2: 0x5e5a4a, px: 9.5, pads: PADS }); GM.zones[O.zone].terrain = T; T.deck = { x0: -GORGE.w, x1: GORGE.w, y0: GORGE.y0 - 60, y1: GORGE.y1 + 60, z: GORGE.z, on: false }; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 457), { S, put, round, body, scatter, rr, pick, h } = K, near = (x, y) => PATH.near(x, y).d, side = (x, y) => Math.abs(x - mid(y)) - wide(y), inY = (y, a, b) => y > a && y < b, gorge = (y, m = 0) => Math.abs(y) < 760 + m;
  // nobody falls into the gorge: along both its lips, but where the bridge comes
  for (const s of [-1, 1]) for (const e of [-1, 1]) M.BlockerYaw(V(e * (1500 + GORGE.w + 40), s * 742, 700), V(3000, 60, 1700), 0); T.shut(GM);
  K.nav(0, 0, hx, (u, v) => Math.abs(v) < 870 && Math.abs(u) > GORGE.w + 20);   // and nothing walks about down there
  // ---- the great trees. In the lane they stand well apart; up the banks they stand close, and the crowns shut over the lot
  const TR = [W.wildTrunk(250, 2700, 1), W.wildTrunk(215, 2500, 2), W.wildTrunk(275, 2900, 3), W.wildTrunk(205, 2500, 5, 1), W.wildTrunk(230, 2700, 7)], TRr = [250, 215, 275, 205, 230], TH = [2700, 2500, 2900, 2500, 2700], CR = [W.wildCrown(1150, 1), W.wildCrown(1000, 2), W.wildCrown(1250, 3, 'deep'), W.wildCrown(950, 4, 'gold'), W.wildCrown(1050, 5)],
    TRl = [W.wildTrunk(250, 2700, 1, 0, 1), W.wildTrunk(215, 2500, 2, 0, 1), W.wildTrunk(275, 2900, 3, 0, 1), W.wildTrunk(205, 2500, 5, 1, 1), W.wildTrunk(230, 2700, 7, 0, 1)], CRl = [W.wildCrown(1150, 1, 'oak', 1), W.wildCrown(1000, 2, 'oak', 1), W.wildCrown(1250, 3, 'deep', 1), W.wildCrown(950, 4, 'gold', 1), W.wildCrown(1050, 5, 'oak', 1)];
  const stands = []; const treeAt = (x, y, k, s = 1, lite = 0) => { const yaw = rr(0, 360); S((lite ? TRl : TR)[k], x, y, yaw, s, -20); stands.push([x, y, TRr[k] * s]); const lx = 0, ly = 0; put((lite ? CRl : CR)[k], x + lx, y + ly, h(x, y) + TH[k] * s * 0.99, yaw, s * rr(0.9, 1.15), null); if (Math.abs(x) < hx + 200 && Math.abs(y) < hy + 200) round(x, y, TRr[k] * s * 1.15, 2400, { foot: TRr[k] * s * [1.6, 1.5, 1.85, 1.6, 1.66][k] }); return yaw; };
  const IN = [[-1620, -8150, 1], [1700, -7450, 0], [-1680, -6450, 3], [1420, -6250, 4], [-1420, -5600, 1], [1560, -5650, 3], [-1850, -4000, 2], [2080, -3300, 0], [-2080, -2550, 4], [2050, -2050, 3], [1720, -1330, 1], [-1750, -1300, 0], [-1780, 1350, 3], [1850, 1480, 4], [-2150, 2350, 0], [2200, 2850, 2], [-1720, 3780, 1], [1720, 3880, 3], [-1420, 5420, 4], [1580, 5380, 0], [-2350, 6900, 2], [2400, 6550, 1], [-1800, 8050, 3], [1850, 8000, 4]];
  for (const [x, y, k] of IN) treeAt(x, y, k);
  // either side of the gate, two that have grown into the banks
  for (const s of [-1, 1]) { treeAt(s * 1010, GATE.y, 2, 1.25); treeAt(s * 1580, OAK.y + 60, 0, 1.1); }
  scatter(120, [-hx - 1500, -hy - 200, hx + 1500, hy + 1500], 560, (x, y) => { const o = side(x, y); return o > 120 && o < 3300 && !gorge(y, 160) && !(y < -9000 && Math.abs(x) < 2600) && stands.every((q) => Math.hypot(q[0] - x, q[1] - y) > 620); }, (x, y) => treeAt(x, y, pick([0, 1, 2, 3, 4, 4]), rr(0.8, 1.15), 1));
  { const far = [farTree(1800, 0, 0x5c7a34, 1), farTree(1700, 0, 0x7a8c3c, 2), farTree(1900, 1, 0x486a30, 3)]; scatter(150, [-hx - 3300, -hy - 1200, hx + 3300, hy + 3300], 430, (x, y) => (side(x, y) > 2300 || y < -9900) && !gorge(y, 200) && Math.abs(x) > (y < -9600 ? 1900 : 0), (x, y) => S(pick(far), x, y, rr(0, 360), rr(0.8, 1.3), -30)); }
  // ---- the lane's banks: roots hanging down them; boughs laid over the way
  for (let y = -8900; y < 8300; y += 620) { if (gorge(y, 460)) continue; for (const s of [-1, 1]) { const x = mid(y) + s * (wide(y) + 210), a = rr(-10, 10); if (Math.abs(y - GATE.y) < 400) continue; K.put(W.bankRoots(900, 500, 1 + ((y / 620 + 40) | 0) % 4), x, y, h(x + s * 130, y) + 10, s > 0 ? 90 + a : -90 + a, 1); } }
  for (const [x, y, s, z, L] of [[1800, -7300, -1, 720, 1650], [2350, -2450, -1, 860, 1650], [-2150, 1900, 1, 800, 1650]]) put(W.wildBough(L, 95, 1 + Math.abs(y) % 3), x, y, h(x, y) * 0 + rise(y) + z, s > 0 ? rr(-14, 14) : 180 + rr(-14, 14), 1);
  // ---- the eaves of the wood: the arch, the rangers' camp you set out from, and far behind you the castle
  S(rootArch(1500, 760, 95, 1), 110, -8180, 4, 1); round(-690, -8200, 90, 500); round(900, -8160, 90, 500);
  { for (const [x, y, a, c] of [[-620, -9050, 40, 0], [640, -9080, 140, 1]]) { S(C.pavilion(210, c ? C.CC.teal : C.CC.cloth, C.CC.cream, 1 + c), x, y, a); round(x, y, 200, 260); } S(campfire(1), -220, -8940, 0); round(-220, -8940, 50, 60); K.lit(-220, -8940, 90, { r: 1, g: 0.6, b: 0.25 }, 700); S(logSeat(220, 1), -420, -8850, 60); S(logSeat(220, 2), -60, -8800, -40); S(crate(), 420, -8900, 20); S(crate(), 505, -8850, 50, 0.8); S(sack(), 380, -8810, 0); S(C.pennant(420, 200, C.CC.teal, 2), 300, -9120, 0); }
  put(C.keepFar(), -900, -20500, 250, 170, 2.1);
  scatter(60, [-3600, -12750, 3600, -10900], 330, (x, y) => Math.abs(x) > 330 - (y + 10900) * 0.2, (x, y) => S(farTree(1500, (x > 0) | 0, [0x5c7a34, 0x7a8c3c][(y | 0) & 1], 5), x, y, rr(0, 360), rr(0.55, 1), -30));
  // and on ahead, under the willow's arm, the way goes down to where the wood stands in water (the next of them)
  K.water(new Line([[-6000, 12500], [-2500, 12200], [0, 12350], [2600, 12150], [6000, 12500]], 3), 950, 96, [0x3f6e60, 0x5a8c78, 0x86ac8c]); for (const [x, y, k, s] of [[-760, 10900, 3, 0.9], [820, 11250, 1, 0.95], [-1500, 11800, 0, 1], [360, 12300, 4, 0.9], [-480, 12700, 2, 1], [1750, 12100, 3, 1.05], [-2500, 12500, 1, 1], [2700, 12600, 4, 1]]) { S(TRl[k], x, y, rr(0, 360), s, -40); put(CRl[k], x, y, h(x, y) + TH[k] * s * 0.98, rr(0, 360), s, null); }
  // ---- the dell: five stumps with somebody in them
  for (const [x, y, r, sd, yaw] of STUMPS) { S(W.stumpHouse(r, sd), x, y, yaw, 1, -6); round(x, y, r * 1.12, r * 2); K.glow(W.stumpGlow(r), x, y, h(x, y) - 6, yaw); const a = yaw / 57.2958, m = T.pads ? 0 : 0; void m; K.lit(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4, h(x, y) + 160, { r: 1, g: 0.75, b: 0.4 }, 620); S(W.treeDoor(sd), x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02, yaw, 1, 4); K.glow(W.treeDoorGlow(), x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02, h(x, y) + 4, yaw); }
  // ---- the gorge: the stream, great rocks, and what is left at each end of the bridge
  M.Shape('twater|wstream', K_stream(), V(0, 0, GORGE.bed - 44), R(0, 0, 0)); for (const [x, y, r, H] of [[-2300, 260, 260, 620], [1500, -240, 220, 520], [2500, 300, 300, 760], [-3300, -260, 320, 900], [700, 380, 150, 260]]) { S(crag(r, H, Math.abs(x) % 5, [0x7e7a68, 0x6e6a58, 0x8e8a76, 0x5e5a4a], [0x6f8c3a, 0x7f9c44]), x, y, rr(0, 360)); }
  for (const s of [-1, 1]) { put(W.bridgeEnd(GORGE.w + 40), 0, s * 740, GORGE.z, s > 0 ? 180 : 0); for (const e of [-1, 1]) round(e * (GORGE.w + 80), s * 800, 78, 420); K.lit(GORGE.w + 80, s * 800, GORGE.z + 420, { r: 1, g: 0.75, b: 0.4 }, 800); }
  // ---- the ring of stones
  for (let i = 0; i < RING.n; i++) { const a = (i + 0.5) / RING.n * TAU + 0.9; if (Math.abs(Math.sin(a)) > 0.94) continue; const x = RING.x + Math.cos(a) * RING.r, y = RING.y + Math.sin(a) * RING.r; if (Math.abs(x) < 330) continue; const H = 440 + 160 * ((i * 7) % 5) / 5; S(W.menhir(H, i + 1), x, y, a * 57.3 + 90, 1, -20); body(x, y, H * 0.44, H * 0.3, H, a * 57.3 + 90); }
  // ---- what grows, thick at the foot of the banks and thin in the way
  const clear = (x, y, m) => near(x, y) > m && side(x, y) < 260 && !gorge(y, 30) && !(Math.hypot(x - OAK.x + 500, y - OAK.y) < 900) && Math.hypot(x - RING.x, y - RING.y) > 900 && Math.hypot(x - WILLOW.x, y - WILLOW.y) > 700, F = [1, 2, 3, 4].map((i) => W.fern(330, i)), F2 = [5, 6].map((i) => W.fern(250, i, 1)), B = [1, 2, 3].map((i) => W.bells(210, i));
  scatter(230, [-hx, -8900, hx, 8700], 230, (x, y) => clear(x, y, 330) && (side(x, y) > -620 || inY(y, -4300, -1200)) && K.open(x, y, 40), (x, y) => S(y > 5000 && rr(0, 1) < 0.5 ? pick(F2) : pick(F), x, y, rr(0, 360), rr(0.62, 1.15), -6));
  scatter(120, [-hx, -8900, hx, -5300], 170, (x, y) => clear(x, y, 260) && K.open(x, y, 30), (x, y) => S(pick(B), x, y, rr(0, 360), rr(0.6, 1.1), -4)); scatter(40, [-hx, 800, hx, 6200], 240, (x, y) => clear(x, y, 300), (x, y) => S(W.bells(190, 1 + ((x + 9000) | 0) % 3, 2), x, y, rr(0, 360), rr(0.6, 1), -4)); scatter(46, [-hx, -8800, hx, 8400], 420, (x, y) => clear(x, y, 280) && side(x, y) < 0, (x, y) => S(W.fiddle(230, 1 + ((y + 9000) | 0) % 3), x, y, rr(0, 360), rr(0.6, 1.1), -4));
  scatter(30, [-hx, -8800, hx, 8400], 620, (x, y) => clear(x, y, 700) && side(x, y) > -420, (x, y) => { const s = rr(0.6, 1.3); S(W.mossRock(160, 1 + ((x + 9000) | 0) % 4), x, y, rr(0, 360), s, -14); round(x, y, 150 * s, 170 * s); });
  scatter(40, [-hx, -8800, hx, 8400], 330, (x, y) => clear(x, y, 240) && side(x, y) < 20, (x, y) => S(toadstoolCluster(rr(1.6, 3.4), pick([0xc8442e, 0xd8963c, 0x9a5a34]), 1 + ((x + 9000) | 0) % 3), x, y, rr(0, 360)));
  for (const [x, y, a, L] of [[-1330, -7600, 20, 900], [1380, -6900, -40, 800], [1380, 1130, 16, 850], [-1840, 5980, -60, 900]]) { S(W.hollowLog(L, 170, 1 + Math.abs(x) % 3), x, y, a, 1, -16); const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3); for (const e of [-1, 1]) M.Solid(V(x - s * e * 160, y + c * e * 160, h(x, y) + 140), V(L, 34, 330), false, a); M.Solid(V(x, y, h(x, y) + 320), V(L, 300, 40), false, a); K.nav(x, y, L / 2 + 60, (u, v) => Math.abs(u * c + v * s) < L / 2 + 30 && Math.abs(-u * s + v * c) < 215); }
  // ---- doors in the feet of the trees, where a lamp has been left on
  for (const i of [0, 1, 3, 5, 6, 7, 10, 11, 12, 15, 18, 21]) { const [x, y, k] = IN[i], p = PATH.near(x, y), [px, py] = PATH.at(p.s), a = Math.atan2(py - y, px - x), r = TRr[k] * 1.24, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; S(W.treeDoor(i), X, Y, a * 57.3, 1.05, 2); K.glow(W.treeDoorGlow(), X, Y, h(X, Y) + 2, a * 57.3, 1.05); K.lit(X + Math.cos(a) * 60 - Math.sin(a) * 80, Y + Math.sin(a) * 60 + Math.cos(a) * 80, h(X, Y) + 160, { r: 1, g: 0.75, b: 0.4 }, 560); }
  // ---- the Moot: its pool, and flowers on the steps
  M.Shape('twater|wpool', K_pool(), V(0, 7340, 330 - 44), R(0, 0, 0)); scatter(60, [-1900, 5400, 1900, 8300], 150, (x, y) => { const d = Math.hypot(x - MOOT.x, y - MOOT.y); return d > 1080 && d < 1900 && near(x, y) > 420 && Math.hypot(x - WILLOW.x, y - WILLOW.y) > 800; }, (x, y, i) => S(i % 2 ? W.bells(170, 1 + i % 3, 1) : flower(60, [0xf0d060, 0xe88a9a, 0xf4ecd8][i % 3], i % 3), x, y, rr(0, 360), rr(0.8, 1.4)));
  const spots = { spawn: [0, -8750], yaw: Math.PI, exit: [0, 7000], textYaw: -90, box: [560, 6900], bench: [-560, 6900], benchYaw: 90, chest: [560, 6900], chestYaw: 90, ammo: [-420, -8600], ammoYaw: 60, ammoMore: [[-700, -1330, 60], [-820, 1230, 120]], ammo2: [-1350, 6500, 40], press: [420, 6500], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: [[0, OAK.y, 900], [0, 0, 1100], [BIRCH.x, BIRCH.y, 420], [WILLOW.x, WILLOW.y - 200, 800]], turf: { flowers: 0.02, tall: 26 } };
}
import { shape } from './propkit.js';
const K_stream = () => shape((G) => { const n = 60; G.surf((u, v) => { const x = -6400 + 12800 * u, w = 260 + 60 * Math.sin(x / 700); return [x, bedY(x) * sst(900, 2600, Math.abs(x)) + (v - 0.5) * w * 2 + 40 * Math.sin(x / 420), 8 * Math.sin(x / 90 + v * 9)]; }, 0, 1, n, 0, 1, 5, (u, v) => (v < 0.01 || v > 0.99 ? 0xbcd8cc : Math.sin(u * 190 + v * 7) > 0.5 ? 0x6fa8a0 : 0x4a8a88)); });
const K_pool = () => shape((G) => { const ring = (r) => Array.from({ length: 30 }, (_, i) => { const a = i / 30 * TAU, k = r * (1 + 0.05 * Math.sin(a * 5) + 0.03 * Math.sin(a * 9)); return [Math.cos(a) * k * 1.5, Math.sin(a) * k, 0]; }); G.fan(0, 0, 0, ring(252), 0x4f8f86); });
