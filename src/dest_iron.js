// The Ironworks, in the Works: Hammerdown Ironworks, where the Works' iron is made, under the bank on the west side of
// the valley. The road comes up from the south past the furnacemen's terrace and their allotments to the gate in the
// works wall: the office and the weighbridge inside it. The blast furnace stands under the bank on the west side, its
// charging bridge over to it from the bank's top; before it the casting house with the pig beds in its sand; south of
// it the blowing engine house, its beam out over the yard to the blowing cylinder, the blast main round to the furnace's
// side; behind that the boiler house and its stack. North along the bank the lift up to the bank's top and the coke
// ovens in their bench, coke heaped before them. In the middle of the yard the stockyard: ore and limestone in heaps under
// two gantry cranes, the tramway past them with its tubs out to the lift. East, the rolling mill: its long open shed, the
// mill engine and its flywheel, two roll stands, the steam hammer; the puddling furnaces in a row beside it, their fires
// still in. The finished iron in the goods yard: pigs, castings, pipes, rails. Along the east side the siding, the engine
// and its wagons; the fitting shop and the smithy north of the mill. North-east the slag tip, its rails along its top and
// the last tub tipped there; north-west the reservoir that fed the boilers, its pump house. The Blight (Rustcap) came up
// in the stockyard among the ore: its heart there, its threads out over the yard, its sacs hanging from the gantries, the
// casting house's trusses, the mill's roof and the charging bridge. The way on: the old road north between the tip and
// the reservoir.
//
// Local frame (dest.js): +Y north, +X east, z up; the ground is flat at z = 0. Playable: x in [-5400, 5400], y in
// [-5800, 5800]. The bank rises just past the playable edge on the west; the works wall and its sidings close the east.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { destKit } from './dest_kit.js';
import { blightMass, farTree, raisedBed } from './dest_props.js';
import { flagFloor, rainBarrel } from './dest_props_wood.js';
import { toadstoolCluster, grassTuft, hill, cabbage } from './village_shapes.js';
import { crate, cart } from './village_props.js';
import { brickHouse, farHouse, track, bufferStop, locomotive, LOCO_LEN, wagon, gantry, gantryHangs, depotGate, RAIL_TOP, railRack, waterCrane, beanWigwam, gardenShed, weighPlate, barrel } from './dest_props_works.js';
import { townHouse, HS, HOUSE, gasLamp, coalHeap } from './dest_props_town.js';
import { bankWall, ovenBench, OVB, blastFurnace, BF, bfHalf, chargingBridge, castHouse, castHangs, CH, engineHouse, EH, roundStack, millShed, MS, millHangs, millEngine, FW, rollStand, steamHammer, puddlingFurnace, PF, heap, tramway, tub, pigStack, cogStack, cogStand, pipeStack, slagTip, TIP, tipTongues, reservoir, pipeLine, worksWall, lift, LF } from './dest_props_iron.js';

export const IW = {
  spawn: [0, -5300], floor: [0, 4900], floorR: 850, wallY: -4300, bankX: -5470, bankH: 1100, cinderN: 3800,
  furnace: [-4500, -600], cast: [-3410, -600], engine: [-4450, -1950], boiler: [-4900, -3050], stack: [-4250, -2650],
  ovens: [-5310, 2300], lift: [-5300, 400], tramY: 400, heart: [-1650, 1500], mill: [2000, -800], engineM: [1900, -1320],
  stands: [-670, -180], hammer: [1800, -1850], puddle: [-1900, -1150, -400], puddleX: 1000, siding: 4600, loop: 4250,
  tip: [3950, 4950], tipYaw: 35, res: [-3500, 4700], resR: [1300, 800], pump: [-1950, 4450], office: [-1000, -3650], weigh: [450, -3750],
  shop: [2800, 1800], smithy: [1300, 2850], gateW: -3000, gateE: 2800,
};
// the yard's road (setts), and the cinder ways
const ROAD = [[0, -6100], [0, -4300]];
const YARD = [[0, -4300], [150, -3000], [150, -1800], [-100, -700], [-150, 400], [0, 2600], [0, 4060]];
const ROAD_N = [[0, 5740], [0, 6100]];
const FURNACEWAY = [[150, -1800], [-1200, -1500], [-2400, -1250], [-2650, -900]];
const MILLWAY = [[150, -2400], [900, -2450], [1300, -2250]];
const GOODSWAY = [[1400, -2450], [2200, -2480], [2850, -2450]];
const OVENWAY = [[-330, 150], [-1600, 120], [-3600, 150], [-3900, 250], [-3950, 700], [-4250, 1300], [-4250, 2200], [-4200, 3000]];
const RESWAY = [[0, 3300], [-900, 3700], [-1600, 4350]];
const SHOPWAY = [[0, 2000], [1200, 2050], [2400, 2100]];
const SMITHWAY = [[0, 2850], [1000, 2850]];
const WESTGATE = [[-2700, -6100], [-2900, -5200], [-3000, -4300], [-3050, -3400], [-3200, -2700]];
const EASTGATE = [[2500, -6100], [2700, -5100], [2800, -4300], [2850, -3600], [2850, -2450]];
const PATHS = [FURNACEWAY, MILLWAY, GOODSWAY, OVENWAY, RESWAY, SHOPWAY, SMITHWAY, WESTGATE, EASTGATE];
const TRAM = [[-330, 400], [-5150, 400]];
// the yard road's middle at y (it runs south to north)
const roadX = (y) => { for (let i = 1; i < YARD.length; i++) { const [x0, y0] = YARD[i - 1], [x1, y1] = YARD[i]; if (y <= y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); } return 0; };

export function buildIron(M, O) {
  const { hx, hy } = O;
  const K = destKit(M, 67, O, { exactNav: true }), { S, body, round, patch, path, settRoad, rnd, rr, lineDist, Box, Lamp, Glow } = K;
  const pick = (L) => L[Math.floor(rnd() * L.length)];
  const D2R = Math.PI / 180, RUST = { r: 1, g: 0.82, b: 0.3 }, RUST_GLOW = 0xffd24e, FIRE = { r: 1, g: 0.55, b: 0.22 }, WARM = { r: 1, g: 0.78, b: 0.45 };
  // The four lines from SOL's on are the scans' helpers: what they make is put down to the line that called them. Thin
  // things (posts, legs, little caps) stay off the walking grid: a creature that strays into a cell the grid has shut
  // for a post heads for the next cell straight through the post and sticks there; with the cell open it slides round
  const SOL = (x, y, w, d, h, yaw = 0, nav = true) => body(x, y, w, d, h, yaw, 0, nav);
  const both = (P, x, y, z, yaw) => { S(P.main, x, y, z, yaw); M.Shape(P.glow[0], P.glow[1], V(x, y, z), R(0, yaw, 0), 0xffffff, 1, true); }, at = (x, y, yaw, u, v) => [x + u * Math.cos(yaw * D2R) - v * Math.sin(yaw * D2R), y + u * Math.sin(yaw * D2R) + v * Math.cos(yaw * D2R)];
  const roofBody = (x, y, yaw, hl, hw, ze, zr) => { for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const v0 = hw * (1 - i / 4), v1 = hw * (1 - (i + 1) / 4), z0 = ze + (zr - ze) * (i / 4), z1 = ze + (zr - ze) * ((i + 1) / 4), [px, py] = at(x, y, yaw, 0, sd * (v0 + v1) / 2); body(px, py, hl * 2, v0 - v1, z1 - z0 + 14, yaw, z0 - 6); } };
  const legBody = (x0, y0, z0, x1, y1, z1, r) => { const L = Math.hypot(x1 - x0, y1 - y0), yaw = Math.atan2(y1 - y0, x1 - x0) / D2R, tEnd = Math.min(1, (170 - z0) / (z1 - z0)), n = Math.max(1, Math.ceil(Math.max(L * tEnd, (z1 - z0) * tEnd) / 30)); for (let i = 0; i < n; i++) { const t0 = (tEnd * i) / n, t1 = (tEnd * (i + 1)) / n, tm = (t0 + t1) / 2; body(x0 + (x1 - x0) * tm, y0 + (y1 - y0) * tm, Math.max(r * 2, L * (t1 - t0)) + 2, r * 2 + 2, Math.max(80, z0 + (z1 - z0) * t1 + r), yaw, 0, false); } }, oval = (x, y, a, b, z0, z1, yaw = 0, e = 2, n = 6, nav = true) => { const c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R), f = (t) => Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, t), e)), 1 / e); for (let i = 0; i < n; i++) { const t0 = -1 + (2 * i) / n, t1 = t0 + 2 / n, tm = (t0 + t1) / 2, k = f(Math.max(Math.abs(t0), Math.abs(t1))); if (k < 0.08) continue; body(x + c * a * tm, y + s * a * tm, (2 * a) / n + 2, 2 * b * k, z1 - z0, yaw, z0, nav); body(x - s * b * tm, y + c * b * tm, 2 * a * k, (2 * b) / n + 2, z1 - z0, yaw, z0, nav); } };
  const SPOT = [], hangs = [];
  const hang = (x, y, z) => hangs.push([Math.round(x), Math.round(y), Math.round(z)]);
  const keepOff = (x, y, m = 0) => SPOT.some(([sx, sy, r]) => Math.hypot(x - sx, y - sy) < r + m);
  const onPath = (x, y, m = 0) => PATHS.some((P) => lineDist(x, y, P) < 105 + m) || lineDist(x, y, YARD) < 165 + m || lineDist(x, y, ROAD) < 165 + m || lineDist(x, y, TRAM) < 72 + m;
  // a brick house (brickHouse: its front +X, its ridge along Y), its body, its roof's steps, its chimneys
  const house = (x, y, W, D, H, opts, seed, yaw = 0) => { S(brickHouse(W, D, H, { ...opts, coarse: true }, seed), x, y, 0, yaw); const pitch = opts.pitch || 0.62, ridge = H + (W / 2) * pitch;
    SOL(x, y, W + 30, D + 30, H + 4, yaw); roofBody(x, y, yaw + 90, D / 2 + 30, W / 2 + 30, H - 30 * pitch, ridge);
    for (const cy of opts.chimneys || []) { const [chx, chy] = at(x, y, yaw, W * 0.35, cy); body(chx, chy, 68, 88, ridge + 130 - H, yaw, H, false); }
    SPOT.push([x, y, Math.hypot(W, D) / 2 + 60]); };
  // a town house (dest_props_town), its body, its roof's steps, its chimney; front +X turned by yaw
  const thouse = (x, y, yaw, w, d, storeys, seed, front, ends = 0) => { S(townHouse(w, d, storeys, seed, front, ends), x, y, 0, yaw);
    const { eave, gable, ridge } = HS(storeys, w, d, seed), ov = HOUSE.ov, p = HOUSE.pitch; body(x, y, d + 12, w, eave, yaw);
    if (gable) roofBody(x, y, yaw, d / 2 + ov, w / 2 + ov, eave - ov * p, ridge); else roofBody(x, y, yaw + 90, w / 2 + ov, d / 2 + ov, eave - ov * p, ridge);
    { const [chx, chy] = gable ? at(x, y, yaw, -d / 2 + 70, 0) : at(x, y, yaw, 0, (seed % 2 ? 1 : -1) * (w / 2 - 46)); body(chx, chy, gable ? 72 : 60, gable ? 60 : 76, ridge + 150 - eave, yaw, eave, false); }
    SPOT.push([x, y, Math.hypot(w, d) / 2 + 60]); };
  // an iron main on its trestles (pipeLine), a body at each trestle it stands on (not at the ends a wall holds)
  const main = (P, r, held = 0) => { S(pipeLine(P, r, held), 0, 0, 0, 0); P.forEach(([x, y, z], i) => { if ((i === 0 && held & 1) || (i === P.length - 1 && held & 2)) return; const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)];
    if (z < 60) body(x, y, r * 2 + 20, r * 2 + 20, z + r, 0, 0, false); else body(x, y, 30, r * 2 + 30, z - r, Math.atan2(c[1] - a[1], c[0] - a[0]) / D2R); }); };

  // ---- the ground: cinders and trodden ash in the works, grass outside its walls and on the north side; the yard's
  // road in setts, cinder ways off it
  Box(V(0, 0, -60), V(hx * 2 + 24000, hy * 2 + 24000, 120), 0x5e6a44, true, false);
  Box(V(0, (IW.wallY + IW.cinderN) / 2, -59.7), V(hx * 2 + 200, IW.cinderN - IW.wallY, 120), 0x4a4540, false, false);
  for (let i = 0; i < 46; i++) { const x = rr(-hx + 300, hx - 300), y = rr(IW.wallY + 300, IW.cinderN - 400); patch(x, y, rr(600, 1500), pick([0x4e4842, 0x56504a, 0x45403c, 0x524a40, 0x5a4e44])); }
  for (let i = 0; i < 16; i++) { const x = rr(-hx + 300, hx - 300), y = i < 8 ? rr(-hy + 200, IW.wallY - 300) : rr(IW.cinderN + 300, hy - 200); patch(x, y, rr(500, 1100), pick([0x5a6a40, 0x647448, 0x566440])); }
  settRoad(ROAD, 330, 2.6, { kerbW: 0 }); settRoad(YARD, 330, 2.6, { kerbW: 0 }); settRoad(ROAD_N, 330, 2.6, { kerbW: 0 });
  for (const P of PATHS) path(P, 210, 0x5e544a, 0x6e6a64);

  // ---- the bank on the west: its retaining wall (no piers at its foot where the coke ovens stand against it), its top
  // (out of reach) with trees and the old tramway along it
  const BH = IW.bankH, BX = IW.bankX;
  for (const [y, len, sd, pz] of [[-8600, 4000, 2, 0], [-4600, 4000, 1, 0], [-750, 3700, 2, 0], [2300, 2400, 3, OVB.h + 18], [5500, 4000, 1, 0], [8500, 2000, 3, 0]]) { S(bankWall(len, BH, sd, pz), BX, y, 0, 0); body(BX + 5, y, 130, len, BH + 24, 0, 0, false); }
  Box(V(BX - 60 - 6000, 0, BH - 600), V(12000, (hy + 8000) * 2, 1200), 0x55663e, false, false);
  for (let i = 0; i < 70; i++) { const x = BX - rr(500, 7000), y = rr(-hy - 4000, hy + 4000); S(farTree(pick([1200, 1400, 1600]), rnd() < 0.3 ? 1 : 0, pick([0x3a5a30, 0x34522c, 0x426236]), i % 3), x, y, BH, rr(0, 360)); }
  // ---- the blast furnace under the bank: its bodies in three courses (it is battered), the tapping arch left open; its
  // charging bridge from the bank's top to its top, the rails on over its platform into the charging house
  { const [x, y] = IW.furnace; both(blastFurnace(1), x, y, 0, 0); const xb = bfHalf(0) - BF.deep, a = BF.a + 4, top = BF.spring + BF.a;
    for (const [z0, z1] of [[0, 300], [300, top]]) { const w = bfHalf(z0); body(x + (-w + xb) / 2, y, w + xb, w * 2, z1 - z0, 0, z0); for (const s of [-1, 1]) body(x + (xb + w) / 2, y + s * (a + w) / 2, w - xb, w - a, z1 - z0, 0, z0); }
    { const w = bfHalf(top); body(x, y, w * 2, w * 2, BF.h - top, 0, top); body(x, y, bfHalf(BF.h) * 2 + 28, bfHalf(BF.h) * 2 + 28, 16, 0, BF.h); body(x + BF.house[0], y, BF.house[1] + 20, BF.house[2] + 20, BF.house[2] + 100, 0, BF.h + 16, false); for (const s of [-1, 1]) body(x, y + s * (bfHalf(250) + 20), 70, 50, 60, 0, 120); }
    SPOT.push([x, y, 700]);
    const e0 = BX + 10, e1 = x - bfHalf(BF.h) - 10, bl = e1 - e0, bx = (e0 + e1) / 2; S(chargingBridge(bl), bx, y, BH + 16, 0); body(bx, y, bl, 200, 130, 0, BH - 110, false);
    S(tramway(60, 2), x - bfHalf(BF.h) + 20, y, BH + 16, 0); S(tub('ore', 3), bx + 60, y, BH + 23, 0);
    for (let k = -1; k <= 1; k++) hang(bx + k * bl * 0.3, y + (k ? 90 : -90), BH + 16 - 117); }
  // ---- the casting house before the furnace, its sand against the furnace's foot (the sow runs out of the tap arch)
  { const [x, y] = IW.cast, len = 1320, d = 1100; S(castHouse(len, d, 1), x, y, 0, 0); const n = Math.max(2, Math.round(len / CH.pitch)); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const px = x - len / 2 + (len * i) / n; round(px, y + s * d / 2, 15, CH.e, 0, false); }
    roofBody(x, y, 0, len / 2 + 40, d / 2 + 60, CH.e + 10, CH.ridge + 10);
    for (const [hx2, hy2, hz] of castHangs(len, d)) hang(x + hx2, y + hy2, hz);
    SPOT.push([x, y, 820]); }
  // ---- the blowing engine house south of the furnace, its cylinder out before its bob wall; the blast main from the
  // cylinder round to the tuyere in the furnace's south side
  { const [x, y] = IW.engine, { w, d, e } = EH, cx = x + EH.cyl[0], cy = y + EH.cyl[1]; S(engineHouse(1), x, y, 0, 0); body(x, y, w + 20, d + 20, e + 20); roofBody(x, y, 0, w / 2 + 20, d / 2 + 30, e - 20, e + (d / 2) * 0.7 + 10);
    body(cx, cy, (EH.cylR + 50) * 2, (EH.cylR + 50) * 2, 150); round(cx, cy, EH.cylR + 4, 590); body(x + w / 2 + 140, y, 280, 70, 100, 0, EH.beam - 50, false);
    SPOT.push([x + 100, y, 560]); }
  { const cx = IW.engine[0] + EH.cyl[0], cy = IW.engine[1] + EH.cyl[1], [fx, fy] = IW.furnace, ny = fy - bfHalf(250) - 30; main([[cx, cy + EH.cylR + 90, 300], [cx, -1350, 300], [fx, -1350, 300], [fx, ny, 150]], 36, 3);
    body(fx, (ny - 1200) / 2, 90, ny + 1200, 150, 0, 100, false); }
  // ---- the boiler house behind, its stack, the steam main from it to the engine house; coal by the boilers
  { const [x, y] = IW.boiler; house(x, y, 500, 900, 320, { doors: [{ y: -200, w: 180, h: 230, side: 1, color: 0x3a2e26 }, { y: 250, w: 180, h: 230, side: 1, color: 0x3a2e26 }], windows: { front: [20], ends: [] }, pitch: 0.42 }, 5);
    const [sx, sy] = IW.stack; S(roundStack(1900, 90), sx, sy, 0, 0); round(sx, sy, 132, 140); round(sx, sy, 110, 1900); SPOT.push([sx, sy, 200]);
    main([[x + 260, y + 370, 280], [x + 420, y + 370, 280], [x + 420, IW.engine[1] - EH.d / 2 + 2, 280]], 16, 3);
    S(coalHeap(300, 150, 2), x + 650, y - 420, 0, 20); for (const [z0, z1, k] of [[0, 50, 0.88], [50, 100, 0.7], [100, 140, 0.42]]) oval(x + 650, y - 420, 300 * k, 270 * k, z0, z1, 20, 2, 6); SPOT.push([x + 650, y - 420, 340]); }
  // ---- the lift up the bank, its landing on the bank's top
  { const [x, y] = IW.lift; S(lift(BH + 24), x, y, 0, 0); body(x, y, LF.s + 24, LF.s + 24, BH + 24); body(x - 110, y, 300, 330, 20, 0, BH + 14, false);
    hang(x + 100, y, BH + 24 + 106); SPOT.push([x, y, 260]); }
  // ---- the coke ovens in their bench along the bank, the coke drawn and heaped before them
  { const [x, y] = IW.ovens, n = 8; S(ovenBench(n, 1), x, y, 0, 0); body(x - OVB.d / 2, y, OVB.d, n * OVB.pitch, OVB.h + 18); for (let i = 1; i < n; i += 3) body(x + 29, y - (n * OVB.pitch) / 2 + (i + 0.5) * OVB.pitch - 2, 206, 12, 192, 78, 0, false);
    SPOT.push([x, y, 300], [x, y - 900, 300], [x, y + 900, 300]); }
  // ---- the stockyard: ore and limestone heaped under the two gantries; coke by the ovens. Their bodies in three
  // courses, each an oval of slices (no corners standing out of the heap)
  const heaps = [[-2400, 1100, 380, 280, 230, 'ore', 1, 10], [-2300, 1950, 400, 300, 240, 'ore', 2, -6], [-1000, 2000, 360, 280, 220, 'ore', 3, 4], [-900, 1050, 330, 260, 190, 'lime', 1, -12], [-3150, 1600, 300, 260, 200, 'coke', 2, 20],
    [-4780, 2000, 280, 230, 190, 'coke', 1, 0], [-4780, 2900, 300, 240, 200, 'coke', 3, 8], [-4800, 1150, 240, 200, 170, 'coke', 4, -10]];
  for (const [x, y, rx, ry, h, kind, sd, yaw] of heaps) { S(heap(rx, ry, h, kind, sd), x, y, 0, yaw); for (const [z0, z1, k] of [[0, 0.25, 0.93], [0.25, 0.45, 0.86], [0.45, 0.65, 0.74], [0.65, 0.95, 0.4]]) oval(x, y, rx * k, ry * k, h * z0, h * z1, yaw, 2.1, 6); SPOT.push([x, y, Math.max(rx, ry) + 60]); }
  for (const x of [-2350, -950]) { const y = 1525, span = 1650, Hh = 720; S(gantry(span, Hh), x, y, 0, 0); body(x, y, 60, span + 120, 90, 0, Hh - 26, false);
    for (const s of [-1, 1]) { const ly = y + s * span / 2; body(x, ly, 480, 70, 50); for (const k of [-1, 1]) legBody(x + k * 220, ly, -10, x + k * 30, ly, Hh - 20, 13); SPOT.push([x, ly, 280]); }
    for (const [gx, gy, gz] of gantryHangs(span, Hh)) hang(x + gx, y + gy, gz); }
  // ---- the tramway from the stockyard out to the lift, its tubs
  { const [p0, p1] = TRAM, L = Math.abs(p1[0] - p0[0]), ty = IW.tramY; S(tramway(L, 1), (p0[0] + p1[0]) / 2, ty, 0, 0);
    for (const [x, load, sd] of [[-1300, 'ore', 1], [-3000, 'coke', 2], [-4300, 'ore', 4], [-4500, 'none', 5]]) { S(tub(load, sd), x, ty, 7, 0); body(x, ty, 186, 112, 110); SPOT.push([x, ty, 120]); } }
  // ---- the rolling mill: its shed; inside it the mill engine and its flywheel, the shaft on to the two roll stands, the
  // steam hammer and pigs at its south end (its north end left open, a way round the end of the mill train)
  { const [x, y] = IW.mill, len = 2600, d = 1200; S(millShed(len, d, 1), x, y, 0, 0); const n = Math.max(2, Math.round(len / MS.pitch)); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const py = y - len / 2 + (len * i) / n; body(x + s * d / 2, py, 60, 60, 16); round(x + s * d / 2, py, 16, MS.e, 0, false); }
    roofBody(x, y, 90, len / 2 + 30, d / 2 + 50, MS.e + 12, MS.ridge + 10);
    for (const [mx, my, mz] of millHangs(len, d)) hang(x + mx, y + my, mz);
    patch(x, y, 1500, 0x3a3634); patch(x, y + 700, 900, 0x3e3a36); patch(x, y - 700, 900, 0x36322e);
    SPOT.push([x, y, 1450]); }
  { const [ex, ey] = IW.engineM; S(millEngine(), ex, ey, 0, 0); body(ex - 65, ey, 858, 228, 260); body(ex + FW.x, ey + FW.y, 656, 124, FW.r + FW.z + 10); body(ex + FW.x, ey + 365, 120, 230, FW.z + 40);
    for (const ry of IW.stands) { const sx = ex + FW.x; S(rollStand(ry), sx, ry, 0, 0); body(sx, ry, 230, 410, 350); body(sx, ry + 243, 70, 160, 190); }
    { const [hx0, hy0] = IW.hammer; S(steamHammer(), hx0, hy0, 0, 0); body(hx0, hy0, 410, 310, 100); body(hx0, hy0, 110, 100, 260); for (const s of [-1, 1]) for (const k of [-1, 1]) legBody(hx0 + k * 46, hy0 + s * 130, 24, hx0 + k * 14, hy0 + s * 60, 520, 13); }
    S(pigStack(6, 41), 2300, -1850, 0, 15); body(2300, -1850, 200, 200, 82, 15); S(pigStack(5, 43), 2350, -2000, 0, -20); body(2350, -2000, 200, 200, 70, -20); }
  // ---- the puddling furnaces in a row west of the mill, their doors to the west, their fires still in
  for (let i = 0; i < 3; i++) { const x = IW.puddleX, y = IW.puddle[i]; both(puddlingFurnace(i + 1), x, y, 0, 90); body(x, y, PF.w + 20, PF.l + 20, PF.h + 30, 0); body(x, y - PF.l / 2 + 50, 120, 120, PF.stack - PF.h + 14, 0, PF.h);
    Lamp(V(x - PF.w / 2 - 40, y + 30, 90), FIRE, 2.2, 360, false); SPOT.push([x, y, 340]); }
  // ---- the goods yard: pigs stacked, castings (cogwheels on their cradles and in stacks), pipes, rails on their rack
  for (const [x, y, k, yaw] of [[3250, -3300, 'pipes', 0], [3640, -3300, 'pigs', 10], [3080, -2800, 'pigs', 0], [3380, -2850, 'pigs', 45], [3700, -2800, 'cogstand', 90], [3050, -2150, 'cogs', 0], [3650, -2150, 'pigs', 20],
    [3100, -1650, 'pipes', 90], [3500, -1600, 'cogstand', 0], [3850, -1450, 'rails', 90], [2950, -1050, 'cogs', 0]]) {
    if (k === 'pigs') { S(pigStack(6, Math.round(x + y)), x, y, 0, yaw); body(x, y, 200, 200, 82, yaw); }
    if (k === 'cogs') { S(cogStack(Math.round(x)), x, y, 0, yaw); round(x, y, 160, 100); }
    if (k === 'cogstand') { S(cogStand(220), x, y, 0, yaw); body(x, y, 420, 130, 470, yaw); }
    if (k === 'pipes') { S(pipeStack(360, Math.round(y)), x, y, 0, yaw); body(x, y, 380, 250, 200, yaw); }
    if (k === 'rails') { S(railRack(600), x, y, 0, yaw); body(x, y, 620, 200, 100, yaw); }
    SPOT.push([x, y, 260]); }
  // ---- the siding along the east side: the main line and the loop; the engine and its wagons; the buffer stops; the
  // water crane; the works wall along the east edge
  { const X = IW.siding, XL = IW.loop;
    for (const [y0, y1] of [[-6200, -3000], [-3000, 200], [200, 3300]]) S(track(y1 - y0, Math.round(y0)), X, (y0 + y1) / 2, 0.06, 90);
    S(track(4000, 7), XL, -500, 0.08, 90); for (const [xx, yy] of [[X, 3300], [XL, 1500]]) { S(bufferStop(), xx, yy + 20, 0, 90); body(xx, yy + 20, 70, 280, 80); SPOT.push([xx, yy, 200]); }
    S(locomotive(0), X, -3200, RAIL_TOP, 90); body(X, -3200, 220, LOCO_LEN + 20, 420); SPOT.push([X, -3200, 480]);
    for (const [xx, yy, kind, sd] of [[X, -2500, 1, 3], [X, -1900, 1, 4], [X, -1300, 0, 5], [XL, -1100, 1, 6], [XL, -500, 2, 7], [XL, 100, 1, 8]]) { S(wagon(kind, sd), xx, yy, RAIL_TOP, 90); body(xx, yy, 190, 560, kind === 2 ? 280 : kind === 1 ? 190 : 240); SPOT.push([xx, yy, 300]); }
    S(waterCrane(), X - 230, -3900, 0, 0); round(X - 230, -3900, 30, 360, 0, false); body(X - 150, -3980, 60, 60, 80); SPOT.push([X - 230, -3900, 120]);
    for (const [y0, y1] of [[IW.wallY, -300], [-300, 3700]]) { const len = y1 - y0; S(worksWall(len, 320, Math.round(y0)), hx + 40, (y0 + y1) / 2, 0, 90); body(hx + 40, (y0 + y1) / 2, 60, len, 330); } }
  // ---- the works wall along the south with its gate, the railway's way out through it; the office and the weighbridge
  // (the gates' piers stand each in the middle of a cell of the walking grid, which is laid on hundreds: the grid shuts
  // just the pier's own cell, never a strip of open ground beside it where a creature could stray in and stick)
  { const y = IW.wallY; for (const [x0, x1] of [[-hx - 100, IW.gateW - 350], [IW.gateW + 350, -350], [350, IW.gateE - 350], [IW.gateE + 350, IW.siding - 250], [IW.siding + 250, hx + 100]]) { const len = x1 - x0; S(worksWall(len, 320, Math.round(x0)), (x0 + x1) / 2, y, 0, 0); body((x0 + x1) / 2, y, len, 60, 330); }
    S(depotGate(620), 0, y, 0, -90); for (const s of [-1, 1]) body(s * 350, y, 100, 100, 400);
    M.Sign(V(0, y - 6, 430), -90, 'HAMMERDOWN IRONWORKS', { r: 0.95, g: 0.86, b: 0.6 }, 22); M.Sign(V(0, y + 6, 430), 90, 'HAMMERDOWN IRONWORKS', { r: 0.95, g: 0.86, b: 0.6 }, 22);
    for (const gx of [IW.gateW, IW.gateE]) { S(depotGate(620), gx, y, 0, -90); for (const s of [-1, 1]) body(gx + s * 350, y, 100, 100, 400); }
    for (const s of [-1, 1]) body(IW.siding + s * 250, y, 80, 80, 380); }
  house(IW.office[0], IW.office[1], 600, 900, 360, { doors: [{ y: 0, w: 140, h: 230, side: 1 }], windows: { front: [-280, 280], back: [-250, 250], ends: [0] }, chimneys: [300] }, 3);
  { const [x, y] = IW.weigh; S(weighPlate(440, 240), x, y, 0, 0); house(x + 420, y, 300, 340, 260, { doors: [{ y: 80, w: 100, h: 200, side: -1 }], windows: { back: [-80], front: [0] } }, 4, 0); }
  // ---- the reservoir that fed the boilers (shallow: anything can wade it), its pump house and the pipe out of it
  { const [x, y] = IW.res, [rx, ry] = IW.resR, Kr = (a) => 1 + 0.05 * Math.sin(3 * a + 1) + 0.03 * Math.sin(5 * a), sy = y - ry * Kr(-Math.PI / 2) - 40; S(reservoir(rx, ry, 1), x, y, 0, 0); body(x, sy, 130, 110, 220); SPOT.push([x, y, Math.max(rx, ry) + 120]); }
  { const [x, y] = IW.pump; house(x, y, 360, 440, 300, { doors: [{ y: -60, w: 120, h: 220, side: 1 }], windows: { back: [100], ends: [0] } }, 6, 0);
    S(pipeLine([[x - 180, y + 100, 26], [x - 420, y + 100, 26]], 22, 3), 0, 0, 0, 0); body(x - 300, y + 100, 240, 50, 48, 0, 0, false); }
  // ---- the slag tip: its bodies in three courses of slices along its length and across it, its tongues' own
  { const [x, y] = IW.tip, len = 2800, w = 1400, h = 650, yaw = IW.tipYaw; S(slagTip(len, w, h, 1), x, y, 0, yaw); for (const [z0, z1, k] of [[0, 195, 0.91], [195, 422, 0.83], [422, TIP.top(h) - 30, 0.57]]) oval(x, y, (len / 2) * k, (w / 2) * k, z0, z1, yaw, 3.2, 10);
    for (const [tx, ty, thx, thy, , zc] of tipTongues(len, w, h, 1)) { const [px, py] = at(x, y, yaw, tx, ty); oval(px, py, thx * 0.85, thy * 0.85, 0, zc, yaw, 2.4, 6); }
    SPOT.push([x, y, 1500]); }
  // ---- the fitting shop and the smithy north of the mill
  { const [x, y] = IW.shop; house(x, y, 700, 1100, 420, { doors: [{ y: -200, w: 300, h: 320, side: 1 }, { y: 300, w: 140, h: 230, side: -1 }], windows: { front: [250], back: [-250], ends: [0] }, wz: 200 }, 2); }
  { const [x, y] = IW.smithy; house(x, y, 500, 700, 330, { doors: [{ y: 0, w: 160, h: 230, side: -1 }], windows: { front: [-150, 150], ends: [0] }, chimneys: [200] }, 7); }
  // ---- the way on: the old road north; its floor where the stations come up
  { const [x, y] = IW.floor; S(flagFloor(IW.floorR, 4, 0x3e3a36, false, [0x8a8478, 0x7e786e, 0x948e82, 0x847c70]), x, y, 0.4, 0); }
  // ---- outside the wall: the furnacemen's terrace by the road, their allotments over it
  { const d = 640; let yy = -4600; for (const [w, st] of [[520, 2], [440, 2], [520, 2], [600, 3]]) { const yc = yy - w / 2; thouse(-450 - d / 2, yc, 0, w, d, st, Math.round(-yc), 0, yy === -4600 ? 1 : 0); yy -= w; }
    for (const [bx, by, crop] of [[1100, -5000, 'cab'], [1100, -5400, 'beans'], [1700, -5000, 'beans'], [1700, -5400, 'cab']]) { S(raisedBed(300, 140), bx, by, 0, 0); body(bx, by, 300, 140, crop === 'beans' ? 236 : 86);
      if (crop === 'cab') for (let i = 0; i < 5; i++) S(cabbage(pick([22, 26])), bx - 116 + i * 58, by + (i % 2 ? 22 : -22), 34, rr(0, 360));
      if (crop === 'beans') for (let i = 0; i < 3; i++) S(beanWigwam(i + 1), bx - 96 + i * 96, by, 34, rr(0, 360)); SPOT.push([bx, by, 220]); }
    S(gardenShed(220, 300), 2250, -5200, 0, 0); body(2250, -5200, 240, 320, 240); S(rainBarrel(2), 2410, -5000, 0, 0); round(2410, -5000, 34, 100); SPOT.push([2250, -5200, 260]); }
  // ---- lamps along the yard road and the road in
  for (const [y, s] of [[-4800, -1], [-3500, 1], [-2300, -1], [-1300, 1], [0, -1], [1400, 1], [2800, -1], [3800, 1]]) { const x = Math.round(roadX(y) + s * 230); S(gasLamp(), x, y, 0, 0); round(x, y, 17, 262, 0, false); K.lit(x, y, 292, WARM, 380, 0xffd88a); SPOT.push([x, y, 50]); }
  // ---- crates by the engine house, a cart, barrels by the lift
  for (const [x, y, w2, yw] of [[-3200, -2350, 70, 8], [-3120, -2300, 60, -10], [-3180, -2240, 64, 4]]) { S(crate(w2, Math.round(-x - y)), x, y, 0, yw); SOL(x, y, w2 + 2, w2 + 2, w2 * 0.85 + 2, yw); } SPOT.push([-3170, -2300, 140]);
  S(cart(1, 2), -2200, -2400, 0, 30); SOL(-2200, -2400, 240, 140, 150, 30); SPOT.push([-2200, -2400, 200]);
  for (const [x, y] of [[-5000, 650], [-4940, 620], [-4970, 690]]) { S(barrel(Math.round(-x + y)), x, y, 0, 0); round(x, y, 34, 92); } SPOT.push([-4970, 650, 120]);

  // ---- the Rustcap: its heart in the stockyard among the ore, masses out over the works; its threads; its caps
  const blightAt = [];
  { const [x, y] = IW.heart; S(blightMass(420, 2, 'rust'), x, y, 0, 15); round(x, y, 420 * 0.62, 420 * 0.55); blightAt.push([x, y, 420]); Lamp(V(x + 40, y - 30, 170), RUST, 2.2, 1100, false); Glow(V(x, y, 120), V(22, 22, 26), RUST_GLOW, 2); SPOT.push([x, y, 440]);
    for (const [ex, ey, r, sd] of [[-3000, -1480, 230, 3], [-700, 2750, 220, 1], [580, -1600, 210, 4], [3300, -700, 220, 2], [3650, 2650, 230, 3], [-2600, 3200, 210, 1]]) { S(blightMass(r, sd, 'rust'), ex, ey, 0, rr(0, 360)); round(ex, ey, r * 0.62, r * 0.55); blightAt.push([ex, ey, r]); Lamp(V(ex, ey, 100), RUST, 2.2, 650, false); SPOT.push([ex, ey, r + 60]); } }
  { const [hx0, hy0] = IW.heart, veins = [];
    for (const [ex, ey] of [[-3000, -1480], [-700, 2750], [580, -1600], [3300, -700], [3650, 2650], [-2600, 3200], [-2500, -300], [1700, 1300], [-1600, -900]]) { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([hx0 + (ex - hx0) * t + Math.sin(t * 7 + ex) * 120 * t, hy0 + (ey - hy0) * t + Math.cos(t * 5 + ey) * 120 * t]); } veins.push(pts); }
    M.Shape('irveins', () => { const pos = [], col = [], idx = []; for (const pts of veins) { const n = pts.length; for (let j = 0; j < n - 1; j++) { const [x0, y0] = pts[j], [x1, y1] = pts[j + 1], L = Math.hypot(x1 - x0, y1 - y0), m = Math.max(2, Math.round(L / 40)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      for (let i = 0; i <= m; i++) { const t = i / m, wv = Math.sin((x0 + i * 40) * 0.011 + j) * 40 + Math.sin((y0 + i * 40) * 0.023) * 16, px = x0 + (x1 - x0) * t + nx * wv, py = y0 + (y1 - y0) * t + ny * wv, w = 9 * (1 - ((j + t) / n) * 0.7); for (const e of [-1, 1]) { pos.push(px + nx * w * e, py + ny * w * e, 2.95); col.push(0.85, 0.52, 0.2); } }
      const b = pos.length / 3 - (m + 1) * 2; for (let i = 0; i < m; i++) { const a = b + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } } return { pos, col, idx }; }, V(0, 0, 0), R(0, 0, 0));
    for (const pts of veins) for (let j = 2; j < pts.length; j += 2) { const [vx, vy] = pts[j]; if (blightAt.some(([bx, by, br]) => Math.hypot(vx - bx, vy - by) < br + 120) || onPath(vx, vy, 60) || keepOff(vx, vy, 60) || !K.clear(vx, vy, 160)) continue;
      const ts = pick([0.8, 1, 1.2]); S(toadstoolCluster(ts, 0xc4782c, pick([1, 2, 3])), vx, vy, 0, rr(0, 360)); round(vx, vy, 22 * ts, 40 * ts, 0, false); } }

  // ---- tufts of grass outside the walls, along the bank's foot and over the north side
  { const nav = O.GM, [cx, cy] = [O.cx, O.cy], ok = (x, y) => { const [ix, iy] = nav.cellOf(cx + x, cy + y); return nav.navFree(ix, iy) && K.clear(x, y, 40); };
    let n = 0; for (let k = 0; k < 3000 && n < 160; k++) { const x = rr(-hx + 150, hx - 150), y = rr(-hy + 150, hy - 150), cinder = y > IW.wallY + 60 && y < IW.cinderN - 60; if (cinder && x > -hx + 400) continue;
      if (!ok(x, y) || onPath(x, y, 60) || keepOff(x, y, 30) || Math.hypot(x - IW.floor[0], y - IW.floor[1]) < IW.floorR + 60) continue; S(grassTuft(pick([28, 32, 36]), pick([1, 2, 3, 4])), x, y, 0, rr(0, 360)); n++; } }

  // ---- beyond the edges (out of reach): the Works going on east (houses, chimneys), the road on north and south, hills
  for (let i = 0; i < 26; i++) { const x = hx + rr(900, 6000), y = rr(-hy - 3000, hy + 3000); S(farHouse(pick([600, 800]), pick([900, 1200]), pick([420, 560]), i), x, y, 0, rnd() < 0.5 ? 0 : 90); }
  for (const [x, y, h] of [[hx + 3000, -1500, 2200], [hx + 5200, 2600, 2600], [hx + 2400, -4800, 1800]]) S(roundStack(h, 100), x, y, 0, 0);
  for (let i = 0; i < 60; i++) { const side = i % 2, x = rr(-hx, hx), y = side ? hy + rr(600, 4000) : -hy - rr(600, 4000); if (Math.abs(x) < 400) continue; S(farTree(pick([1200, 1400, 1600]), 0, pick([0x3a5a30, 0x34522c]), i % 3), x, y, 0, rr(0, 360)); }
  path([[0, 6100], [100, 8800], [-200, 11500]], 330, 0x6e604a); path([[0, -6100], [0, -9000], [200, -12000]], 330, 0x6e604a);
  for (const [x, y, rx, ry, h] of [[0, 15000, 9000, 4000, 2200], [-14000, -2000, 4000, 9000, 2600], [12000, -14000, 6000, 4000, 1800]]) S(hill(rx, ry, h, 0x4a5a38), x, y, -40, 0);

  // ---- the walking grid: shut any open cells walled in where nothing can get to them (round the tip's tongues, behind it
  // at the edges), so nothing is sent there or looks for a way in
  { const G = O.GM, [i0, j0] = G.cellOf(O.cx - hx + 30, O.cy - hy + 30), [i1, j1] = G.cellOf(O.cx + hx - 30, O.cy + hy - 30), [si, sj] = G.cellOf(O.cx + IW.spawn[0], O.cy + IW.spawn[1]), key = (i, j) => i * 100000 + j, seen = new Set([key(si, sj)]), Q = [[si, sj]];
    while (Q.length) { const [i, j] = Q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + b; if (ni < i0 || ni > i1 || nj < j0 || nj > j1 || seen.has(key(ni, nj)) || !G.navFree(ni, nj)) continue; seen.add(key(ni, nj)); Q.push([ni, nj]); } }
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (G.navFree(i, j) && !seen.has(key(i, j))) { const [wx, wy] = G.cellCenter(i, j), lx = wx - O.cx, ly = wy - O.cy; G.NavBlockBox({ min: V(lx - 20, ly - 20, 0), max: V(lx + 20, ly + 20, 100) }, 1); } }

  const settle = ([x, y]) => { for (let r = 0; r <= 1600; r += 100) { const n = Math.max(1, Math.round(r / 50)); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (Math.abs(px) < hx - 500 && py > IW.wallY + 500 && py < hy - 500 && K.clear(px, py, 430) && Math.hypot(px - IW.floor[0], py - IW.floor[1]) > IW.floorR + 400) return [Math.round(px), Math.round(py)]; } } return [x, y]; };
  const beds = [[-1800, -2600], [-2600, 2900], [600, 600], [2900, 400], [-3600, -1600], [1200, 3600]].map(settle);
  return {
    spots: { spawn: IW.spawn, yaw: Math.PI, exit: [0, 5450], textYaw: -90, ammo: [650, -5300], ammoYaw: 90,
      bench: [-660, 5130], benchYaw: 0, box: [660, 4900], chest: [660, 4900], chestYaw: 180, press: [-660, 4630], pressYaw: 0 },
    keep: [[IW.floor[0], IW.floor[1], 900], [IW.heart[0], IW.heart[1], 460]],
    hangs, beds, bossAt: null,
  };
}

// ---- the air at the ironworks: a thin smoke still off the furnace's mouth and the boilers' stack, sparks off the
// puddling furnaces' stacks, the Rustcap's motes drifting off its heart over the yard. (fx fades are shares of a life)
export function ironAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c; if (Math.abs(c.x - cx) > A.hx + 600 || Math.abs(c.z - cy) > A.hy + 600) return;
  const st = (ironAir.st ||= { f: 0, s: 0, p: 0, r: 0 });
  const fx0 = cx + IW.furnace[0] + bfHalf(BF.h) * 0.32, fz0 = cy + IW.furnace[1];
  st.f += dt * 2.5; while (st.f > 1) { st.f -= 1; g.fx.add({ pos: new THREE.Vector3(fx0 + (Math.random() - 0.5) * 120, BF.h + 60, fz0 + (Math.random() - 0.5) * 120), vel: new THREE.Vector3(40 + Math.random() * 30, 50 + Math.random() * 30, (Math.random() - 0.5) * 20), drag: 0.05, life: 8, size0: 90, size1: 380, rot: Math.random() * 360, c0: [0.5, 0.46, 0.42, 0.32], c1: [0.62, 0.6, 0.58, 0], fadeIn: 0.1, fadeOut: 0.7, tex: 'FX_Disc', kind: 'fx', glow: 0 }); }
  const sx = cx + IW.stack[0], sz = cy + IW.stack[1];
  st.s += dt * 3; while (st.s > 1) { st.s -= 1; g.fx.add({ pos: new THREE.Vector3(sx + (Math.random() - 0.5) * 60, 1940, sz + (Math.random() - 0.5) * 60), vel: new THREE.Vector3(45 + Math.random() * 30, 50 + Math.random() * 30, (Math.random() - 0.5) * 20), drag: 0.05, life: 9, size0: 110, size1: 440, rot: Math.random() * 360, c0: [0.36, 0.34, 0.32, 0.4], c1: [0.55, 0.54, 0.52, 0], fadeIn: 0.08, fadeOut: 0.7, tex: 'FX_Disc', kind: 'fx', glow: 0 }); }
  st.p += dt * 4; while (st.p > 1) { st.p -= 1; const k = Math.floor(Math.random() * 3), x = cx + IW.puddleX, z = cy + IW.puddle[k] - PF.l / 2 + 50; g.fx.add({ pos: new THREE.Vector3(x + (Math.random() - 0.5) * 30, PF.stack + 14, z + (Math.random() - 0.5) * 30), vel: new THREE.Vector3((Math.random() - 0.3) * 40, 120 + Math.random() * 80, (Math.random() - 0.5) * 40), drag: 0.3, life: 1.2 + Math.random(), size0: 4, size1: 2, c0: [1, 0.75, 0.35, 1], c1: [1, 0.4, 0.15, 0], fadeIn: 0.05, fadeOut: 0.6, tex: 'FX_Disc', kind: 'fx', glow: 1 }); }
  const hx0 = cx + IW.heart[0], hz0 = cy + IW.heart[1]; if (Math.hypot(c.x - hx0, c.z - hz0) < 3500) { st.r += dt * 4; while (st.r > 1) { st.r -= 1; const a = Math.random() * 6.28, r = 150 + Math.random() * 700;
    g.fx.add({ pos: new THREE.Vector3(hx0 + Math.cos(a) * r, 30 + Math.random() * 200, hz0 + Math.sin(a) * r), vel: new THREE.Vector3((Math.random() - 0.5) * 30, 10 + Math.random() * 20, (Math.random() - 0.5) * 30), life: 5, size0: 6, size1: 4, c0: [1, 0.66, 0.24, 0.9], c1: [1, 0.5, 0.16, 0], fadeIn: 0.15, fadeOut: 0.4, tex: 'FX_Disc', kind: 'fx', glow: 1 }); } }
}
