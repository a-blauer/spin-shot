// Thimblewick: the gnome village every run starts from, a hollow among the roots of a few enormous old trees.
// Built into the Descent's map as one more chunk, far from the rooms, so a run starts by walking through the Way Down and
// ends by coming home, with no loading between. Local frame: +Y is north (and +X east; note that in the rendered world
// east is on your left as you face north).
//
// (NOTES 415) Built close, so that it feels lived in: everything you use stands round one cobbled square with the hearth in the
// middle of it. The south road comes in under the welcome arch and over the stone bridge. Round the square, from the bridge
// and going west: the Jeweler's smithy with its waterwheel in the brook, Mossbottom's red toadstool (Bramble & Bolt), the
// lane out to the Firing Range, home and its dressing porch, the Way Down at the foot of the oldest giant to the north,
// the baker's stall, Mother Inkcap's grove, Penwick's Hall of Records, the Mycelarium to the east, and the Tipsy Toadstool
// on the bank of the brook. Two market stalls stand on the square's south side. Across the water: the Training Yard, two
// burrows and a cottage. The edge of the hollow is thicket, roots and the giants themselves. Stations and people are added
// at run time (village.js, village_life.js) from VSPOTS.
import * as THREE from 'three';
import { gardenBench, ropeLadder, buntingRing, hoist, spyglass, bookPile, scrollCrate, signPost, beehive, letterBox, wheelbarrow, birdHouse, wateringCan } from './village_bits.js';
import { lanternFrame, lanternGlass, flames, fireRing, logSeat, cookTripod, fishBucket, fishingRod, mooring } from './village_camp.js';
import { dresser, DRESSER_LAMP_Y, DRESSER_BULB_Z, stool, flowerPot, POT_SOIL, roundRug, porchPost, climbingRose, roseSwag } from './village_home.js';
import { ledgerOpen, inkQuills, sealKit, scrollPile, ledgerStack, medalCase } from './village_yard.js';
import { V, R } from './mapkit.js';
import { shroomHouse, noticeBoard, thatchCottage, tree, bush, flower, fence, lanternPost, rock, hill, cabbage, pumpkin, mirror, wellFine, toadstoolCap, rootPillar, slotMachine, rouletteTable, cardTable, diceTable, hatStand, grassTuft, toadstoolCluster, fern, mossLog, stemR, giantTree, giantLimbs, giantRoots, rootArch, wardrobeFine, dressScreen, VC, dark, mix } from './village_shapes.js';
import { cobbleSquare, planter, woodpile, choppingBlock, washLine, reeds, lilies, standingStone, waterwheel, anvil, trough, grindstone, cart, crate, sack, stump, welcomeArch, thicket, lecternStand, flowerClump, rowboat, treeDeck, dressForm, clothRack } from './village_props.js';
import { awning, barrel, bench, table, bookcase } from './descent_shapes.js';
import { wob } from './propkit.js';
import { shopCounter, COUNTER_TOP, till, hatPile, foldedShirts, gunRack, gemTray, gemStand, counterRevolver, shellBox, forgeHearth, bellows, axleHouse } from './village_goods.js';
import { mutationBench, mutationRig, labBottle, specimenCage, microscope, balanceScale, fieldBook, mortar, petriTray, sporeVat, VAT, BENCH_TOP } from './village_lab.js';
import { FEAT } from './data.js';
import { burrow, burrowGlow, BUR, shroomGlow, inn, innGlow, INN, mugSign, mushTable, stall, STALL, stoneBridge, bridgeZ, BR, cobbleLane, lowWall, bower, capLamp, capLampGlow, jewelWall, jewelBox } from './village_cozy.js';
import { breadOven } from './dest_props_mill.js';
import { bunting } from './descent_shapes.js';
import { CLASSES } from './classes.js';
import { YARD_R, yardSand, kerbLog, ropes, stake, daggerGate, helmAll, helmSmoke, ironFist, LANCE, gallery, GAL, strawMan, strawButt, drillRack, strawBale, arrowBanner, rangeGround, laneLine, bayRoof, BAY, laneScreen, shootBench, knightShield, boardPost, arrowGate, RGATE } from './props_yard.js';

// (NOTES 418) spread out: everything stands a quarter further from the hearth than it did, at the size it was, so the streets are wide and
// there is grass between the houses. Every place below is written in the old measure and multiplied by K here, once
const K = 1.25, spread = (L) => L.map(([x, y, ...r]) => [x * K, y * K, ...r]);
export const VSIZE = 3000 * K;   // the walkable square, half its side
const EDGE = { w: -2650 * K, e: 2800 * K, s: -3350 * K };   // where the hollow ends
const STREAM_Y = -1480 * K, [GATE, CASINO, SHOP, FORGE, HOME, GROVE, YARD, FIRE, INNP, BAKE, RECS] = spread([[0, 1800], [1935, 215], [-1430, 60], [-1230, -944], [-1350, 1280], [1150, 1350], [1080, -2400], [0, 0], [1060, -900, 142], [430, 1010, 180], [720, 640]]);
const STALLS = spread([[-395, -575, 55, 1], [395, -575, 125, 2]]);   // the market on the square: [x, y, yaw, kind]
const BURS = spread([[-800, -2430, 400, 18, 0x3a7a5a, 1], [420, -3080, 380, 118, 0xc8872e, 2]]);   // the burrows: [x, y, radius, yaw, door, seed]
const LECT = [GROVE[0] - 420, GROVE[1]];
// (NOTES 323) the Firing Range: a long fenced field out past the west edge, reached by a road from the square. You stand
// behind the firing line at its east end and shoot west down four lanes at target dummies; the town counts what you deal
const RNG = { x0: -2550 * K - 3000, x1: -2550 * K, y0: 730 * K - 560, y1: 730 * K + 560, line: -2550 * K - 350, cy: 730 * K };
const RLANES = [-410, -140, 140, 410].map((v) => RNG.cy + v);
// the Hall of Records: Penwick's stall on the lawn north-west of the square, its front to the well
const RECA = Math.atan2(-RECS[1], -RECS[0]), RF = [Math.cos(RECA), Math.sin(RECA)], RS = [-Math.sin(RECA), Math.cos(RECA)];
const RL = (u, v) => [RECS[0] + u * RF[0] + v * RS[0], RECS[1] + u * RF[1] + v * RS[1]];   // u toward the well, v across   // the grove is a ring of stones round a pool; the lectern stands on its west shore
const ARCH_N = GATE[1] - 350, WELCOME = STREAM_Y - 660, SQ = 640 * K;   // the root that arches over the road to the Way Down, the welcome arch, the square's cobbles
export const streamY = (x) => STREAM_Y - 43 + Math.sin(x * 0.0011 + 0.4) * 110 + Math.sin(x * 0.0023) * 50;
// the old giants: [x, y, height, trunk radius, seed]
const GIANTS = [[0, GATE[1] + 2150, 6000, 640, 1], ...spread([[-2250, 2450, 5000, 480, 2], [2350, 2300, 5300, 500, 3], [-2850, -1250, 4700, 440, 4], [2800, -1500, 4800, 400, 5], [-1640, -3460, 4400, 400, 6], [1650, -3500, 4600, 420, 7]])];
// the cottages: [x, y, height, stem radius, cap colour, yaw]
const COTS = spread([[-1600, -2300, 340, 220, 0xc8392e, 20], [-2080, -430, 360, 220, 0x3a6a9a, 0]]);
// where the treehouse ladder comes down (on the north-east giant's deck), and its foot
const LADDER_A = Math.PI * 1.35, GIANTS_LADDER = [GIANTS[2][0] + Math.cos(LADDER_A) * (GIANTS[2][3] * 2 + 12), GIANTS[2][1] + Math.sin(LADDER_A) * (GIANTS[2][3] * 2 + 12)];
// the paths: [points, width, cobbled]. The high streets are laid with cobbles, the lanes are earth
const PATHS = [
  [[[0, -3250 * K], [0, STREAM_Y - BR.L + 6]], 360], [[[0, STREAM_Y + BR.L - 6], [0, -SQ - 30]], 460, 1], [[[0, SQ + 30], [0, GATE[1] - 380]], 400, 1],
  [[[-SQ - 30, 60], [SHOP[0] + 640, SHOP[1]]], 420, 1], [[[SQ + 30, 40], [CASINO[0] - 830, CASINO[1] - 10]], 420, 1],
  [[...spread([[-545, 380], [-680, 650], [-1000, 735], [-2000, 740]]), [RNG.line + 60, RNG.cy]], 250], [[...spread([[165, 1240], [420, 1330]]), [LECT[0] - 130, LECT[1] - 10]], 230],
  [[...spread([[-560, -400], [-620, -640]]), [FORGE[0] + 620, FORGE[1]]], 280, 1], [[...spread([[-690, -330], [-1000, -400]]), [COTS[1][0] + 270, COTS[1][1]]], 170],
  [spread([[590, -330], [700, -530]]), 300, 1], [[...spread([[140, -2310], [400, -2300]]), [YARD[0] - 420, YARD[1] + 100]], 250], [[...spread([[-140, -2330], [-290, -2350]]), [BURS[0][0] + 330, BURS[0][1] + 105]], 170], [[...spread([[-120, -2960], [140, -2900]]), [BURS[1][0] - 110, BURS[1][1] + 250]], 150],
];
// what a giant's roots must not run into: [x, y, r]
const STRUCTS = [[0, 0, 760 * K], [SHOP[0], SHOP[1], 700], [RECS[0], RECS[1], 430], [FORGE[0], FORGE[1], 540], [FORGE[0] - 100, FORGE[1] - 400, 360], [HOME[0], HOME[1], 520], [HOME[0] + 610, HOME[1], 480], [HOME[0] - 800, HOME[1] - 150, 430],
  [CASINO[0], CASINO[1], 900], [GATE[0], GATE[1], 700], [0, GATE[1] + 650, 1100], [-1000, GATE[1] + 240, 420], [980, GATE[1] + 240, 360], [GROVE[0], GROVE[1], 600], [YARD[0], YARD[1], 580], [INNP[0], INNP[1], 560], [BAKE[0], BAKE[1], 300],
  [0, WELCOME, 420], [RNG.x1 - 250, RNG.cy, 700], [RNG.x1 - 1150, RNG.cy, 700], [RNG.x1 - 2150, RNG.cy, 700], [RNG.x1 - 2950, RNG.cy, 700], [GIANTS_LADDER[0], GIANTS_LADDER[1], 160], [-365, ARCH_N, 180], [365, ARCH_N, 180]].concat(COTS.map(([x, y, , r]) => [x, y, r * 2.3]), BURS.map(([x, y, r]) => [x, y, r * 1.35]));
const distSeg = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
const pathDist = (x, y) => { let d = Infinity; for (const [pts, w] of PATHS) for (let j = 1; j < pts.length; j++) d = Math.min(d, distSeg(x, y, pts[j - 1], pts[j]) - w / 2); return d; };
// which of a giant's roots to leave out: any that would run into a building, or lie low across a path
function rootMask(x, y, h, r, sd) {
  let m = 0;
  for (const Q of giantRoots(h, r, sd, 0, true)) {
    const C = new THREE.CatmullRomCurve3(Q.pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
    for (let k = 0; k <= 24; k++) { const t = k / 24, P = C.getPointAt(t), rad = Q.rad(t), wx = x + P.x, wy = y + P.y;
      if (STRUCTS.some(([sx, sy, sr]) => Math.hypot(wx - sx, wy - sy) < sr + rad) || (P.z - rad < 190 && pathDist(wx, wy) < rad + 40) || Math.abs(wy - streamY(wx)) < 300 + rad) { m |= 1 << Q.i; break; } }
  }
  return m;
}
// where the village's stations and people stand (local frame; yaw in radians as the player's: Math.PI faces +Y)
export const VSPOTS = {
  spawn: [0, -2560 * K, Math.PI],
  shop: { at: [SHOP[0] + 760, SHOP[1]], npc: [SHOP[0] + 410, SHOP[1], -Math.PI / 2], yaw: 0 },
  gunshop: { at: [FORGE[0] + 700, FORGE[1]], npc: [FORGE[0] + 420, FORGE[1], -Math.PI / 2], yaw: 0 },
  wardrobe: { at: [HOME[0] + 640, HOME[1] - 260], mirror: [HOME[0] + 640, HOME[1] + 260], yaw: 0 },
  lectern: { at: [LECT[0] - 100, LECT[1]], npc: [LECT[0] + 130, LECT[1], Math.PI / 2], yaw: 180 },
  trainer: { at: [YARD[0] - 400, YARD[1] + 100], npc: [YARD[0] - 220, YARD[1] + 200, Math.PI / 2 + 0.5], yaw: 0 },
  gate: { at: [GATE[0], GATE[1] - 100], npc: [232, GATE[1] - 215, 0.3] },
  records: { at: RL(215, 0), npc: [...RL(-40, 0), Math.atan2(-RF[0], -RF[1])] },
  mods: { at: [CASINO[0] - 680, CASINO[1]], npc: [CASINO[0] - 290, CASINO[1] + 60, Math.PI / 2] },   // the Mutation Bench in the Mycelarium (NOTES 113)
  casino: {
    c: CASINO,
    // at: where you stand to play; table: where the table stands (and how it is turned); npc: the dealer, facing you
    roulette: { at: [CASINO[0] - 380, CASINO[1] - 470], table: [CASINO[0] - 380, CASINO[1] - 620, 0], npc: [CASINO[0] - 380, CASINO[1] - 760, Math.PI] },
    blackjack: { at: [CASINO[0] - 380, CASINO[1] + 440], table: [CASINO[0] - 380, CASINO[1] + 590, 0], npc: [CASINO[0] - 380, CASINO[1] + 730, 0] },
    dice: { at: [CASINO[0] + 420, CASINO[1] - 480], table: [CASINO[0] + 420, CASINO[1] - 620, 0], npc: [CASINO[0] + 420, CASINO[1] - 740, Math.PI] },
    slots: [[CASINO[0] + 620, CASINO[1] + 160], [CASINO[0] + 620, CASINO[1] + 380], [CASINO[0] + 620, CASINO[1] + 600]],
    T: 0.7, SL: 0.66, slotOut: 62,   // the tables and machines are built at gnome height: scaled by T and SL; a machine stands slotOut beyond where you play it
  },
  // the villagers who stand about: two gossiping at the market, one sitting at the end of the jetty (the last number: how high), one at the stones
  folk: [[-560 * K, -240 * K, -1.9], [-560 * K - 140, -240 * K - 90, 0.9], [1500 * K - 26, streamY(1500 * K) - 2, 0.1, 8], [GROVE[0] - 140, GROVE[1] - 560, -2.6]],
  fire: FIRE,
  range: { ...RNG, lanes: RLANES, sign: [RNG.x1 - 40, RNG.cy], rack: [RNG.x1 - 260, RNG.y0 + 120] },   // (NOTES 323) village.js stands the targets and hands you your guns here
  stalls: [...STALLS.map(([x, y, yaw], i) => [x, y, yaw]), BAKE], inn: INNP, pond: GROVE, streamY, home: HOME, burrows: BURS,   // (NOTES 415) for the life of the place (village_life.js)
  signs: [],   // painted signs: { kind, o, at: [x, y, z], face: [x, y], h, glow } (filled in as the village is built; hung by village.js)
  smoke: [],   // chimney tops, for the smoke
};

export function buildVillage(M, cx, cy) {
  const { Box, Cyl, Glow, Lamp, Ball, Shape, Solid, Blocker, Ramp, Oct } = M;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + rnd() * (b - a);
  const S = (pair, x, y, z = 0, yaw = 0, s = 1) => Shape(pair[0], pair[1], V(x, y, z), R(0, yaw, 0), 0xffffff, s);
  
  // a lantern on a rope: an iron cap, a warm glass, a little cage; every other one throws light
  let lampN = 0;
  // the lantern itself (NOTES 183): an iron frame and a glowing glass, both shapes, at any size; z is the flame's height
  const LF = lanternFrame(), LG = lanternGlass();
  const lantern = (x, y, z, s, col) => { Shape(LF[0], LF[1], V(x, y, z), R(0, 0, 0), 0xffffff, s); Shape(LG[0], LG[1], V(x, y, z), R(0, 0, 0), col, s, true); };
  const lit = (x, y, z, c = { r: 1, g: 0.78, b: 0.45 }, r = 900) => { lantern(x, y, z - 6, 0.66, 0xffd27a); Lamp(V(x, y, z + 10), c, 2.2, r, false); };
  const hang = (x, y, top, z, col = 0xffc870) => {
    Box(V(x, y, (top + z + 42) / 2), V(2.4, 2.4, Math.max(2, top - z - 42)), 0x2a2018, false, false); lantern(x, y, z, 1, col);
    if (lampN++ % 2 === 0) Lamp(V(x, y, z - 10), { r: 1, g: 0.72, b: 0.42 }, 1.9, 800, false);
  };
  // a lantern standing on a counter or a sill: z is the top it stands on
  const tableLamp = (x, y, z, col = 0xffd27a) => { lantern(x, y, z + 21, 0.7, col); };
  // a small lantern on a short chain from a ceiling at `top`, its flame at z
  const lampHang = (x, y, top, z, col = 0xffd27a) => {
    Box(V(x, y, (top + z + 27) / 2), V(2, 2, Math.max(2, top - z - 27)), 0x2a2018, false, false); lantern(x, y, z, 0.64, col);
  };
  const post = (x, y, h = 300, side = 1, light = true) => { S(lanternPost(h, Math.abs(Math.round(x + y)) % 4), x, y, 0, side < 0 ? 0 : 180); Solid(V(x, y, h / 2), V(24, 24, h), false); if (light) lit(x + (side < 0 ? 62 : -62), y, h - 58); };
  const avoid = [];   // circles kept clear of planting: [x, y, r]
  // a mushroom cottage's body: round, as its stem is (eight sides from four boxes), not a square with empty corners
  const stemBody = (x, y, h, r) => { const R0 = r * 1.12; for (const yw of [0, 45]) { Solid(V(x, y, h / 2), V(R0 * 2, R0 * 0.83, h), true, yw); Solid(V(x, y, h / 2), V(R0 * 0.83, R0 * 2, h), true, yw); } };
  const bodies = [], rootPts = [], pend = [];   // what a hanging lantern must keep out of: [x, y, r, top]; the giants' roots, sampled; lanterns waiting to be hung
  const onStream = (x, y, pad = 0) => Math.abs(y - streamY(x)) < 300 + pad;
  const clear = (x, y, pad = 0) => Math.abs(x) < VSIZE + 1000 && Math.abs(y) < VSIZE + 1000 && !avoid.some(([ax, ay, r]) => Math.hypot(x - ax, y - ay) < r + pad) && !rootPts.some(([rx, ry, rz, rad]) => rz - rad < 160 && Math.hypot(x - rx, y - ry) < rad + pad + 20) && pathDist(x, y) > pad * 0.5 && !onStream(x, y, pad * 0.5);
  // things planted by hand: a spot, kept only if it is clear (so nothing grows through a wall, a root or the road)
  const plant = (x, y, pad, fn) => { if (!clear(x, y, pad)) return false; fn(x, y); avoid.push([x, y, pad * 0.6]); return true; };
  VSPOTS.signs.length = 0; VSPOTS.smoke.length = 0;   // a rebuilt village starts its lists again
  // ---- the Mycelarium (NOTES 113): where the Lucky Toadstool stood, at the end of the east street, a great pale-green
  // cap on twisted roots over a round floor of flagstones and moss. In the middle, the spore vat: a brass-banded column of
  // glowing green on a stone plinth, spores hanging in the air round it. In front of it, facing the door, the Mutation
  // Bench, its jars glowing in the colours of the mods; Fernwick the mycologist works behind it. Shelves of jars and
  // books round the back, drying racks of mushrooms, and glowing beds of them along the street up to the door.
  function buildMycelarium() {
    const [x, y] = CASINO, Rr = 800, ex = x - Rr - 40, GL = 0x8affc1, PALE = 0xd8ffe8, stone = 0x8c8a80, stoneD = 0x77756c, moss = 0x4a6a3e;
    avoid.push([x, y, Rr + 160]); bodies.push([x, y, Rr + 60, 1200]);
    S(toadstoolCap(Rr + 40, 470, 0x5fa08e), x, y, 620, 0);
    // the floor: a stone base, rings of flagstones, a mossy middle round the vat
    Cyl(V(x, y, 9), Rr * 2 - 100, 18, stoneD, true, false); Cyl(V(x, y, 19), Rr * 2 - 160, 2, stone, false, false);
    // flagstones: rings of stones, each ring's joints set half a stone round from the last
    for (let r = 340, k = 0; r < Rr - 80; r += 120, k++) {
      Cyl(V(x, y, 20.2 + k * 0.01), (r + 120) * 2, 1, k % 2 ? stone : stoneD, false, false); Cyl(V(x, y, 20.25 + k * 0.01), r * 2 + 6, 1, 0x55534c, false, false); Cyl(V(x, y, 20.3 + k * 0.01), r * 2, 1, k % 2 ? stoneD : stone, false, false);
      const n = Math.round((Math.PI * 2 * (r + 60)) / 170); for (let i = 0; i < n; i++) { const a = ((i + (k % 2) * 0.5) / n) * Math.PI * 2; Box(V(x + Math.cos(a) * (r + 60), y + Math.sin(a) * (r + 60), 20.9), V(116, 4, 1), 0x55534c, false, false, (a * 180) / Math.PI); }
    }
    Cyl(V(x, y, 21.2), 680, 1, moss, false, false); Cyl(V(x, y, 21.4), 640, 1, 0x5a7c48, false, false);
    // the roots that hold the cap up (none across the door)
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.45, px = x + Math.cos(a) * (Rr - 230), py = y + Math.sin(a) * (Rr - 230); if (Math.cos(a) < -0.8) continue; S(rootPillar(620, i), px, py, 18, (a * 180) / Math.PI); Solid(V(px, py, 320), V(110, 110, 620), true); }
    // spore lanterns under the gills, and a ring of soft lights round the rim
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, r = i % 3 ? 560 : 330, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; Box(V(px, py, 560), V(3, 3, 80), VC.iron, false, false); Glow(V(px, py, 505), V(34, 34, 42), i % 2 ? GL : PALE, 2); if (i % 3 === 0) Lamp(V(px, py, 490), { r: 0.6, g: 1, b: 0.78 }, 1.6, 900, false); }
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; Glow(V(x + Math.cos(a) * (Rr + 46), y + Math.sin(a) * (Rr + 46), 572), V(12, 12, 12), i % 2 ? PALE : GL, 2); }
    // the door: two posts with green lamps, the painted board over them, and a mat
    for (const sd of [-1, 1]) { S(porchPost(400, 0x6a4a2e), ex, y + sd * 270, 0, 0, 1.15); Solid(V(ex, y + sd * 270, 200), V(44, 44, 400), true); Glow(V(ex, y + sd * 270, 478), V(40, 40, 40), GL, 2); }
    VSPOTS.signs.push({ kind: 'spore', o: {}, at: [ex - 14, y, 540], face: [-1, 0], h: 280, glow: 1 });
    Box(V(ex + 190, y, 23), V(300, 220, 1), 0x2e4a3a, false, false); Box(V(ex + 190, y, 23.4), V(270, 186, 1), 0x3e6a52, false, false);
    // the spore vat (NOTES 179): the brew glows inside a brass and stone frame (village_lab.js sporeVat). The brew is
    // three layers, dim enough to keep their colour: dregs, the body of it, a paler froth; above that the dark headspace.
    const vx = x + 150, FZ = 18;
    S(sporeVat(), vx, y, FZ, 0);
    { const D = VAT.R * 2 - 6, L = (z0, z1, c) => Glow(V(vx, y, FZ + VAT.Z0 + (z0 + z1) / 2), V(D, D, z1 - z0), c, 1);
      L(-6, 80, 0x0c4a34); L(80, 196, 0x168a58); L(196, 212, 0x2fa878); L(212, 266, 0x0a3226); }
    for (let i = 0; i < 4; i++) { const a = Math.PI + (i - 1.5) * 0.62; Glow(V(vx + Math.cos(a) * (VAT.R + 26), y + Math.sin(a) * (VAT.R + 26), FZ + 118), V(30, 30, 30), 0x2fae78, 2); }   // the portholes in the boiler band
    Solid(V(vx, y, 60), V(600, 600, 90), true); Solid(V(vx, y, 290), V(450, 450, 540), true);
    Lamp(V(vx, y, 330), { r: 0.45, g: 1, b: 0.7 }, 2, 1400, false);   // in the brew, where its flare is out of sight
    // spores hanging in the air round it
    { let sd2 = 11; const r = () => ((sd2 = (sd2 * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = 260 + r() * 300, z = 120 + r() * 420, s2 = 7 + r() * 9; Glow(V(vx + Math.cos(a) * d, y + Math.sin(a) * d, z), V(s2, s2, s2), r() < 0.5 ? PALE : GL, 2); } }
    // pipes from the vat to the bench
    for (const sd of [-1, 1]) { Box(V(x - 205, y + sd * 120, 27), V(250, 14, 14), VC.brass, false, false); Box(V(x - 334, y + sd * 120, 50), V(14, 14, 46), VC.brass, false, false); for (const px of [x - 110, x - 300]) Box(V(px, y + sd * 120, 27), V(10, 22, 22), VC.iron, false, false); }   // along the floor, up into the bench
    // the Mutation Bench (NOTES 179): a gunsmith's bench a mycologist has taken over. In the middle a rifle lies in a
    // cradle with mycelium over it, under the injector arm; to one side the mods themselves, each a fat specimen under
    // a wire cloche, with bottles of brew behind and the microscope at the end; to the other the growth dishes, the
    // balance, the field book and the mortar.
    const bx = x - 420, BZ = 18 + BENCH_TOP;
    S(mutationBench(600, 190), bx, y, 18, 0); Solid(V(bx, y, 58), V(190, 600, 116), true);
    const MODC = [0xff6a5a, 0x8affc1, 0xffd23a, 0x6ab0ff, 0xd88aff, 0xffa04a];
    S(mutationRig(0x5fd8a8), bx + 2, y - 8, BZ, 0); Glow(V(bx + 2, y - 10, BZ + 46), V(7, 7, 12), 0x3ad69a, 2);   // the ampoule, lit
    MODC.forEach((c, i) => { const jy = y - 128 - (i % 3) * 52, jx = bx + (i < 3 ? -44 : 26) + (i % 3 === 1 ? 8 : 0); S(specimenCage(c, i + 1), jx, jy, BZ, i * 40); Glow(V(jx, jy, BZ + 30), V(13, 13, 7), dark(c, 0.72), 2); });   // the mods: six specimens under wire
    [[0, 1, 64, -108], [2, 3, 70, -150], [1, 5, 62, -196], [4, 0, 66, -244], [3, 2, -6, -282]].forEach(([k, ci, ox, oy]) => S(labBottle(k, MODC[ci]), bx + ox, y + oy, BZ, ox * 7));   // brew, bottled behind them
    S(microscope(), bx - 46, y - 274, BZ, 0);
    S(petriTray(MODC), bx - 40, y + 142, BZ, 0); S(balanceScale(), bx + 34, y + 176, BZ, 12); S(fieldBook(), bx - 36, y + 232, BZ, -6); S(mortar(), bx + 44, y + 268, BZ, 30);
    [[2, 4, 58, 122], [0, 2, 20, 118], [1, 1, 70, 226]].forEach(([k, ci, ox, oy]) => S(labBottle(k, MODC[ci]), bx + ox, y + oy, BZ, oy));
    // shelves of jars and books round the back wall
    for (const [a, len] of [[0, 360], [0.82, 340], [-0.82, 340]]) {
      const px = x + Math.cos(a) * (Rr - 170), py = y + Math.sin(a) * (Rr - 170), yaw = (a * 180) / Math.PI + 90;
      S(bookcase(len, 300, 70, 0x6e4a2a, [0x2e5a4a, 0x5a3a2a, 0x8a6a3a, 0x3a4a6a], 3 + Math.round(a * 10), true), px, py, 18, yaw); Solid(V(px, py, 170), V(len * Math.abs(Math.sin(a)) + 80, len * Math.abs(Math.cos(a)) + 80, 300), true);
      for (let k = 0; k < 4; k++) { const t = (k - 1.5) / 4, qx = px - Math.sin(a) * len * t, qy = py + Math.cos(a) * len * t; S(labBottle((k + Math.round(a * 3) + 6) % 5, MODC[(k + Math.round(a * 3) + 6) % 6], 1.3), qx, qy, 330, k * 70 + 180); }   // bottles along the tops (they were glowing lumps)
    }
    // drying racks: mushrooms hung on lines between the roots
    for (const sd of [-1, 1]) { const ry = y + sd * 455, rx = x + 100; Box(V(rx, ry, 330), V(380, 3, 3), 0x4a3a2a, false, false); for (let k = 0; k < 6; k++) { const hx2 = rx - 170 + k * 68; Box(V(hx2, ry, 305), V(2, 2, 50), 0x4a3a2a, false, false); Ball(V(hx2, ry, 272), V(34, 34, 22), k % 2 ? 0xc8a878 : 0x9a7a54); Cyl(V(hx2, ry, 258), 10, 26, 0xe8dcc0, false, false); } for (const e of [-1, 1]) { Cyl(V(rx + e * 200, ry, 165), 16, 330, VC.woodD, true, false); } }
    // glowing beds of mushrooms along the street to the door, and a few by the walls outside
    for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { const px = x - Rr - 260 + i * 150, py = y + sd * (Rr * 0.34 + Math.pow(i / 5, 0.6) * Rr * 0.86); if (Math.hypot(px - x, py - y) < Rr + 50 || Math.hypot(px, py) < SQ + 90 || Math.hypot(px - RECS[0], py - RECS[1]) < 400 || pathDist(px, py) < 40) continue; const [kk, bb] = toadstoolCluster(1.5 + (i % 3) * 0.25, i % 2 ? 0x1f6e5a : 0x2a8a70, i + (sd > 0 ? 7 : 0)); Shape(kk, bb, V(px, py, 0), R(0, i * 47, 0), 0xffffff, 1, true); }   // the caps glow themselves (NOTES 186): no disc of light under them, none on the square's cobbles
  }
  M.at({ x: cx, y: cy, z: 0, rot: 0 }, () => {
    // ---- the ground: deep moss, darker and mossier under the giants, sunnier meadow where the canopy opens, worn earth
    // where feet go (each patch at its own height, so overlapping ones never fight)
    Box(V(0, 0, -60), V(30000, 30000, 120), 0x4c7030, true, false);
    let gN = 0; const patch = (x, y, d, c) => Cyl(V(x, y, 0.3 + (gN++) * 0.03), d, 1, c, false, false);
    for (const [x, y, d, c] of spread([[1300, -300, 1500, 0x5e8a3a], [-250, -2500, 1500, 0x5a8638], [-900, 1900, 1300, 0x56803a], [1700, 1300, 1200, 0x5a8638], [-1800, -1100, 1000, 0x527a34], [300, 1300, 1000, 0x5e8a3a], [2100, -1100, 900, 0x56803a], [-1100, 300, 900, 0x5a8638]])) patch(x, y, d * 1.15, c);
    for (const [x, y, d] of [[SHOP[0] + 800, SHOP[1], 420], [FORGE[0] + 680, FORGE[1], 380], [FORGE[0] + 150, FORGE[1] - 380, 460], [GROVE[0] - 80, GROVE[1], 300], [HOME[0] + 840, HOME[1], 300], [BAKE[0] - 160, BAKE[1], 320]]) patch(x, y, d, 0x6a5a3a);
    // ---- the paths: one ribbon of soft dirt each, wavering, two tones blotched through it, edged here and there with
    // pebbles, each a hair above the last so where two meet they do not fight
    let pathN = 0;
    const path = (pts, w, col = 0x8c6c48) => {
      const pz = 2.6 + (pathN++) * 0.25;
      const segs = []; for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 60)); for (let i = 0; i < n; i++) segs.push([x0 + (x1 - x0) * (i / n), y0 + (y1 - y0) * (i / n), -(y1 - y0) / L, (x1 - x0) / L]); }
      { const [x1, y1] = pts[pts.length - 1], q = segs[segs.length - 1]; segs.push([x1, y1, q[2], q[3]]); }
      const x0 = segs[0][0], y0 = segs[0][1], key = 'vpath|' + pts.flat().map(Math.round).join(',') + '|' + w + '|' + col, dk = dark(col, 0.86), lt = mix(col, 0x6a8a3a, 0.3);
      Shape(key, () => { const pos = [], cl = [], idx = [], C = new THREE.Color(); const N = segs.length;
        for (let i = 0; i < N; i++) { const [x, y, nx, ny] = segs[i], hw = w * 0.5 * (0.9 + 0.12 * Math.sin(i * 0.7) + 0.06 * Math.sin(i * 2.3)); for (let j = 0; j <= 4; j++) { const e = (j / 4 - 0.5) * 2 * hw, px = x + nx * e - x0, py = y + ny * e - y0, n = Math.sin(px * 0.011 + py * 0.007) + Math.sin(px * 0.023 - py * 0.017); pos.push(px, py, 0); C.setHex(j === 0 || j === 4 ? lt : n > 0.9 ? lt : n < -0.8 ? dk : col, THREE.NoColorSpace); cl.push(C.r, C.g, C.b); } }
        for (let i = 0; i < N - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b2 = a + 1, c = a + 5, d = c + 1; idx.push(a, c, b2, b2, c, d); }
        return { pos, col: cl, idx }; }, V(x0, y0, pz), R(0, 0, 0));
      for (let i = 0; i < segs.length; i += 3) { if (rnd() < 0.45) continue; const [x, y, nx, ny] = segs[i]; const sd = rnd() < 0.5 ? -1 : 1, e = sd * (w / 2 + rr(-6, 8)); Oct(V(x + nx * e, y + ny * e, pz + 2 + rr(0, 2)), V(rr(22, 40), rr(18, 32), 8), mix(VC.stone, VC.moss, rnd() * 0.5), false, false, R(0, rr(0, 90), 0)); }
    };
    PATHS.forEach(([pts, w, cob], i) => { if (!cob) return path(pts, w); const [x0, y0] = pts[0]; path(pts, w + 60, 0x6a5c44); S(cobbleLane(pts.map(([x, y]) => [x - x0, y - y0]), w, i + 1), x0, y0, 2.6 + pathN * 0.25); });   // cobbles bedded in a strip of trodden earth

    // ---- the square: cobbles laid in rings round the hearth, a kerb; eight lamp posts round the edge with strings of
    // lanterns from post to post and across, log seats close in to the fire, benches further back, tubs of flowers
    avoid.push([0, 0, SQ + 60]);
    S(cobbleSquare(130, SQ, 62), 0, 0, 1.2, 0);
    bodies.push([0, 0, 220, 360]);
    const SQH = 520, SQL = 612 * K, lampA = [18, 66, 114, 160, 204, 246, 294, 338].map((d) => (d * Math.PI) / 180);
    lampA.forEach((a, i) => { const x = Math.cos(a) * SQL, y = Math.sin(a) * SQL; S(lanternPost(SQH, i), x, y, 0, (a * 180) / Math.PI + 180); Solid(V(x, y, SQH / 2), V(24, 24, SQH), false); lantern(x - Math.cos(a) * 62, y - Math.sin(a) * 62, SQH - 64, 0.8, 0xffc870); if (i % 2) Lamp(V(x - Math.cos(a) * 62, y - Math.sin(a) * 62, SQH - 60), { r: 1, g: 0.78, b: 0.45 }, 2.2, 1100, false); });
    for (const d of [40, 138, 224, 318]) { const a = (d * Math.PI) / 180, bx = Math.cos(a) * 480 * K, by = Math.sin(a) * 480 * K; if (d < 180) { S(gardenBench(200, VC.woodL, VC.woodD), bx, by, 0, d + 90); Solid(V(bx, by, 22), V(200, 44, 44), false, d + 90); } }
    for (const [d, k] of [[72, 0], [108, 1], [255, 2], [285, 3]]) { const a = (d * Math.PI) / 180, x = Math.cos(a) * 610 * K, y = Math.sin(a) * 610 * K; if (lampA.some((b) => Math.abs(b - a) < 0.1)) continue; S(planter(46, [0xf08aa8, 0xf6d04a, 0xffffff, 0xff8a4a][k], k), x, y, 0, rr(0, 360)); Solid(V(x, y, 30), V(84, 84, 60), false); }
    // the hearth: a ring of stones, logs, a pot on its tripod, always lit; four logs drawn up to it
    { const HS = 1.3; Cyl(V(0, 0, 1.6), 262, 1, 0x5a4a36, false, false); S(fireRing(), 0, 0, 2.2, 0, HS); { const [k, b] = flames(40, 84, 1); Shape(k, b, V(0, 0, 9), R(0, 0, 0), 0xffffff, HS, true); }
      Glow(V(0, 0, 10), V(84, 84, 12), 0xff5a14, 2); Solid(V(0, 0, 45), V(200, 200, 90), false); Solid(V(0, 0, 45), V(200, 200, 90), false, 45);
      Lamp(V(0, 0, 100), { r: 1, g: 0.55, b: 0.25 }, 2.8, 1500, false); S(cookTripod(), 0, 0, 0, 20, 1.12); Solid(V(0, 0, 115), V(80, 80, 230), false);
      for (const d of [45, 135, 225, 315]) { const a = (d * Math.PI) / 180, bx = Math.cos(a) * 268, by = Math.sin(a) * 268; S(logSeat(200, d % 3), bx, by, 0, d + 180); Solid(V(bx, by, 26), V(44, 196, 52), true, d); }
      S(woodpile(120, 2, 4), 296, 4, 0, 90); Solid(V(296, 4, 22), V(60, 120, 44), false); }
    // string lights: paper lanterns hung from post to post round the square
    const paper = (x0, y0, z0, x1, y1, z1, sag = 60) => {
      const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 110)), cols = [0xb04c16, 0xa8621e, 0x9a2c18, 0xa87636]; let p = null;
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t - Math.sin(t * Math.PI) * sag;
        if (p) { const L = Math.hypot(x - p[0], y - p[1], z - p[2]), yaw = (Math.atan2(y - p[1], x - p[0]) * 180) / Math.PI, pitch = (Math.atan2(z - p[2], Math.hypot(x - p[0], y - p[1])) * 180) / Math.PI; M.BoxRot(V((x + p[0]) / 2, (y + p[1]) / 2, (z + p[2]) / 2), V(L + 1, 1.6, 1.6), 0x2a2018, R(pitch, yaw, 0), false); }
        if (i > 0 && i < n) { Box(V(x, y, z - 6), V(2, 2, 12), 0x2a2018, false, false); Glow(V(x, y, z - 26), V(26, 26, 32), cols[i % 4], 2); Cyl(V(x, y, z - 9), 16, 4, 0x3a2418, false, false); Cyl(V(x, y, z - 43), 14, 4, 0x3a2418, false, false); }
        p = [x, y, z];
      }
    };
    { const at = (i, r = SQL) => [Math.cos(lampA[i % 8]) * r, Math.sin(lampA[i % 8]) * r], line = (i, j, sag) => paper(...at(i), SQH - 20, ...at(j), SQH - 20, sag); for (let i = 0; i < 8; i++) line(i, i + 1, 70);}   // round the edge only: the sky over the fire is open
    // the market on the square's south side: fruit and roots, cheeses and honey; crates and sacks behind each
    for (const [x, y, yaw, kind] of STALLS) { const ya = (yaw * Math.PI) / 180, at = (u, v) => [x + Math.cos(ya) * u - Math.sin(ya) * v, y + Math.sin(ya) * u + Math.cos(ya) * v];
      S(stall(kind, 1), x, y, 0, yaw); Solid(V(x, y, 48), V(STALL.d, STALL.w, 96), true, yaw); avoid.push([x, y, 210]);
      for (const [u, v, w, z] of [[-130, -92, 62, 0]]) { const [a, b] = at(u, v); S(crate(w, kind * 3 + z), a, b, z, yaw + z * 0.4); if (!z) Solid(V(a, b, 48), V(w, w, 96), false, yaw); } { const [a, b] = at(-116, 88); S(sack(27, kind === 1 ? 0xc8b48a : 0xd8c8a0), a, b, 0, 40); Solid(V(a, b, 25), V(50, 50, 50), false); }
      const [lx, ly] = at(20, 0); lampHang(lx, ly, STALL.top + 14, STALL.top - 66); Lamp(V(...at(90, 0), 210), { r: 1, g: 0.78, b: 0.45 }, 1.8, 560, false); }
    // the baker's: a stall of loaves and pies on the road to the Way Down, her clay oven smoking behind it, a cart of flour
    { const [x, y, yaw] = BAKE; S(stall(0, 2), x, y, 0, yaw); Solid(V(x, y, 48), V(STALL.d, STALL.w, 96), true, yaw); avoid.push([x, y, 250]); lampHang(x - 20, y, STALL.top + 14, STALL.top - 66); Lamp(V(x - 90, y, 210), { r: 1, g: 0.78, b: 0.45 }, 1.8, 560, false);
      S(breadOven(), x + 225, y + 134, 0, 180, 0.9); Solid(V(x + 225, y + 134, 80), V(150, 170, 160), false); VSPOTS.smoke.push([x + 225, y + 134, 260]);
      S(cart(1, 1), x - 120, y - 236, 0, 74); Solid(V(x - 120, y - 236, 60), V(120, 200, 120), false, -16); avoid.push([x - 120, y - 236, 150]); for (const [u, v] of [[140, -84], [176, -120]]) { S(sack(27, 0xe8dcc0), x + u, y + v, 0, u); Solid(V(x + u, y + v, 25), V(50, 50, 50), false); } }

    // ---- the Tipsy Toadstool: the inn, on the bank of the brook with its front to the square; tables out on the terrace, a
    // little kitchen toadstool leaning against it, casks by the wall, its tankard hung over the door
    { const [x, y, yaw] = INNP, ya = (yaw * Math.PI) / 180, at = (u, v) => [x + Math.cos(ya) * u - Math.sin(ya) * v, y + Math.sin(ya) * u + Math.cos(ya) * v], { h, r } = INN;
      S(inn(), x, y, 0, yaw); { const [k, b] = innGlow(); Shape(k, b, V(x, y, 0), R(0, yaw, 0), 0xffffff, 1, true); } stemBody(x, y, h, r); avoid.push([x, y, 520]); bodies.push([x, y, 520, 1000]);
      for (let k = -4; k <= 4; k++) { const a = ya + k * 0.3, rr2 = r * 1.06 + INN.out * 0.6; Solid(V(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2, INN.zb + 30), V(INN.out * 0.9, 120, 100), false, (a * 180) / Math.PI); }   // the balcony, overhead
      { const [cx, cy] = at(INN.chim[0] - 12, INN.chim[1] + 18); VSPOTS.smoke.push([cx, cy, h - 24 + INN.CH * 0.72 + 300]); }
      { const [kx, ky] = at(-60, 330), KH = 300, KR = 130; S(shroomHouse(KH, KR, 0xe0a23c, VC.cream, 5), kx, ky, 0, yaw + 40); { const [k, b] = shroomGlow(KH, KR); Shape(k, b, V(kx, ky, 0), R(0, yaw + 40, 0), 0xffffff, 1, true); } stemBody(kx, ky, KH, KR); avoid.push([kx, ky, 260]); bodies.push([kx, ky, 290, 520]); }
      { const [sx, sy] = at(r * 1.06 + 6, 118); S(mugSign(), sx, sy, 236, yaw); }
      for (const v of [-150, 0, 150]) { const a = ya + v / 330, rr2 = r + INN.out * 0.62, lx = x + Math.cos(a) * rr2, ly = y + Math.sin(a) * rr2; lampHang(lx, ly, INN.zb - 12, INN.zb - 74); if (!v) Lamp(V(lx, ly, INN.zb - 60), { r: 1, g: 0.72, b: 0.4 }, 2.4, 900, false); }
      [[455, -190, 1], [430, 150, 2], [352, -321, 3]].forEach(([u, v, k]) => { const [tx, ty] = at(u, v); S(mushTable(k), tx, ty, 0, yaw + k * 50); Glow(V(tx, ty, 93), V(9, 9, 13), 0xffc86a, 2); for (const yw of [0, 45]) Solid(V(tx, ty, 41), V(150, 64, 82), false, yaw + yw); avoid.push([tx, ty, 160]); });
      for (const [u, v, z, yw] of [[225, -245, 0, 20], [170, -300, 0, 60], [200, -270, 110, 40]]) { const [bx, by] = at(u, v), [k, b] = barrel(0x8a5a32, 0x3a3a40); Shape(k, b, V(bx, by, z), R(0, yw, 0)); if (!z) Solid(V(bx, by, 55), V(84, 84, 110), true); }
      // a low wall round the terrace, open to the square; two caps lit at its ends
      for (const [u, v, yw, len] of [[430, 355, 96, 160], [560, -330, 62, 220]]) { const [wx, wy] = at(u, v); S(lowWall(len, Math.round(u)), wx, wy, 0, yaw + yw); Solid(V(wx, wy, 30), V(len, 40, 60), false, yaw + yw); avoid.push([wx, wy, 90]); }
      paper(...at(330, 0), INN.zb + 60, Math.cos(lampA[7]) * SQL, Math.sin(lampA[7]) * SQL, SQH - 20, 70); }

    // ---- the Hall of Records: Penwick's stall, the town's book kept on a desk under a striped awning, the shelves of
    // old ledgers behind, a notice board of deeds at the side, a lantern on the desk. Gnome height: the desk at 78.
    {
      const yS = (RECA * 180) / Math.PI + 90, yF = (RECA * 180) / Math.PI, at = (u, v, z) => V(...RL(u, v), z);
      avoid.push([RECS[0], RECS[1], 420]);
      Box(at(10, 0, 3), V(600, 420, 6), VC.woodL, false, false, yS);                               // the floor boards
      for (let k = -4; k <= 4; k++) Box(at(10, k * 66, 6.5), V(3, 420, 1), VC.woodD, false, false, yS);
      S(table(250, 100, VC.woodL, VC.woodD), ...RL(60, 0), 0, yS); Solid(at(60, 0, 40), V(250, 100, 80), false, yS);
      // on the desk (NOTES 181): the town's book open, the inkwell and quills, the sealing kit, rolled deeds, old ledgers, a case of medals
      S(ledgerOpen(), ...RL(74, 0), 78, yF); S(inkQuills(), ...RL(84, 92), 78, yF); S(sealKit(), ...RL(24, 44), 78, yF);
      S(scrollPile(1), ...RL(22, -44), 78, yF + 8); S(ledgerStack(), ...RL(38, 104), 78, yF); S(medalCase(), ...RL(92, -66), 78, yF);
      tableLamp(...RL(55, -98), 78);
      // the shelves of old ledgers behind him
      S(bookcase(320, 230, 46, VC.woodD, [0x6a2030, 0x2a4a7a, 0x3a5a2a, 0x8a5a2a, 0x4a2a5a], 4, true), ...RL(-150, 0), 0, yS); Solid(at(-150, 0, 124), V(336, 60, 248), false, yS);
      // four posts and the awning, navy and cream, its scalloped edge to the front
      for (const u of [-180, 200]) for (const v of [-280, 280]) { Box(at(u, v, 170), V(16, 16, 340), VC.woodD, true, false, yS); }
      S(awning(620, 440, 64, 0x2a4a7a, 0xf2e6cc, 8), ...RL(10, 0), 342, yS - 180);
      for (const v of [-280, 280]) hang(...RL(200, v), 300, 236);
      // the notice board of deeds and medals along its north side, facing the road up to the Way Down
      S(noticeBoard(260), ...RL(10, 322), 0, yS + 180); for (const u of [-130, 130]) Solid(at(10 + u, 322, 170), V(20, 20, 340), false, yS);
      VSPOTS.signs.push({ kind: 'wood', o: { style: 'records', text: 'Hall of Records', w: 1100, h: 260, seed: 41, emblem: false, hang: false }, at: [...RL(238, 0), 326], face: RF, h: 56 });
    }

    // ---- the old giants, moss thick round their feet; their roots arch out across the ground
    for (const [x, y, h, r, sd] of GIANTS) {
      const mask = rootMask(x, y, h, r, sd);
      S(giantTree(h, r, sd, [0x3e6a2c, 0x46722e, 0x3a6230][sd % 3], mask, sd === 3 ? 908 : 0), x, y, 0, 0);   // (the third giant carries the treehouse)
      Solid(V(x, y, h / 2), V(r * 2, r * 2, h), true); Solid(V(x, y, 260), V(r * 2.7, r * 2.7, 520), true);
      // each root gets a body along it wherever it is low enough to walk into; where it arches high you can walk under it
      for (const Q of giantRoots(h, r, sd, mask)) { const C = new THREE.CatmullRomCurve3(Q.pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), L = C.getLength();
        for (let d = 0; d < L; d += 60) { const t = d / L, P = C.getPointAt(t), rad = Q.rad(t); rootPts.push([x + P.x, y + P.y, P.z, rad]); if (P.z - rad > 170 || Math.hypot(P.x, P.y) < r * 1.3) continue; const top = Math.max(30, P.z + rad * 0.85); Solid(V(x + P.x, y + P.y, top / 2), V(rad * 1.45, rad * 1.45, top), false); } }
      avoid.push([x, y, r * 1.2]);
      patch(x, y, r * 5.2, 0x4a7a2c); patch(x, y, r * 3.6, 0x426e28);
      bodies.push([x, y, r * 1.3, h]);
      // lanterns on ropes only where a limb reaches out over the high street (settled once everything is placed)
      for (const L of giantLimbs(h, r, sd)) { const ca = Math.cos(L.a), sa = Math.sin(L.a), C = new THREE.CatmullRomCurve3([[ca * r * 0.3, sa * r * 0.3, L.z0 - r * 0.3], [ca * L.L * 0.5, sa * L.L * 0.5, L.z0 + h * 0.06], L.tip].map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
        for (const t of [0.6, 0.85]) { const P = C.getPointAt(t), px = x + P.x, py = y + P.y; if (Math.abs(px) < 480 && py > -3000 * K && py < GATE[1] - 300 && Math.hypot(px, py) > SQ + 150) pend.push([px, py, P.z, rr(380, 620), t > 0.7 ? 0xffb860 : 0xffd27a]); } }
    }
    // a root that has broken the surface and arches over the road to the Way Down, a lantern under it
    for (const [x, y, yaw, span, hg] of [[0, ARCH_N, 3, 690, 500]]) {
      S(rootArch(span, hg, 66, Math.round(x + y), false), x, y, 0, yaw);   /* (NOTES 523) its lantern is the town's own */ const a = (yaw * Math.PI) / 180;
      for (const s of [-1, 1]) { Solid(V(x + Math.cos(a) * s * (span / 2 + 14), y + Math.sin(a) * s * (span / 2 + 14), hg / 2), V(130, 130, hg), true, yaw); avoid.push([x + Math.cos(a) * s * (span / 2 + 20), y + Math.sin(a) * s * (span / 2 + 20), 150]); }
      hang(x, y, hg - 70, hg - 190);
      for (const s of [-1, 1]) { const fx = x + Math.cos(a) * s * (span / 2 + 60), fy = y + Math.sin(a) * s * (span / 2 + 60); const [kk, bb] = toadstoolCluster(1.1, 0xc8392e, 3 + s); Shape(kk, bb, V(fx - 90 * s, fy + 90, 0), R(0, 40, 0)); }
    }

    // ---- the stream, west to east across the south of the hollow: one ribbon of water, deeper blue down its middle, a
    // lip of mud and grass along each bank, stones where it bends, reeds in clumps, lily pads in its slow reaches; a
    // humped bridge for the road
    { const xs = []; for (let x = -5600; x <= 5600; x += 80) xs.push(x);
      const at = (x) => { const y = streamY(x), dy = (streamY(x + 20) - streamY(x - 20)) / 40, L = Math.hypot(1, dy); return [y, -dy / L, 1 / L]; };   // centre, and the normal across it
      Shape('vstream2', () => { const pos = [], cl = [], idx = [], C = new THREE.Color(), W = 260, n = 8;
        for (const x of xs) { const [y, nx, ny] = at(x); for (let j = 0; j <= n; j++) { const e = (j / n - 0.5) * 2, k = Math.abs(e); pos.push(x + nx * e * W, y + ny * e * W, 1.4 + (1 - k) * 0.3); C.setHex(k > 0.86 ? 0x5a8a7a : k > 0.6 ? 0x4a8a98 : k > 0.25 ? 0x3e7a8a : 0x356c7e, THREE.NoColorSpace); cl.push(C.r, C.g, C.b); } }
        for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b2 = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, b2, b2, c, d); }
        return { pos, col: cl, idx }; }, V(0, 0, 0), R(0, 0, 0));
      for (const sd of [-1, 1]) Shape('vbank' + sd, () => { const pos = [], cl = [], idx = [], C = new THREE.Color(), cols = [0x5a4a32, 0x6a5a3a, 0x5a7a34, 0x4e7030], offs = [248, 268, 292, 320], zs = [1.2, 4.5, 4, 0.6];
        for (const x of xs) { const [y, nx, ny] = at(x); for (let j = 0; j < 4; j++) { const o = sd * (offs[j] + Math.sin(x * 0.013 + sd) * 6); pos.push(x + nx * o, y + ny * o, zs[j]); C.setHex(cols[j], THREE.NoColorSpace); cl.push(C.r, C.g, C.b); } }
        for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b2 = a + 1, c = a + 4, d = c + 1; if (sd > 0) idx.push(a, c, b2, b2, c, d); else idx.push(a, b2, c, b2, d, c); }
        return { pos, col: cl, idx }; }, V(0, 0, 0), R(0, 0, 0));
      const offGiant = (px, py) => !GIANTS.some(([gx, gy, , gr]) => Math.hypot(px - gx, py - gy) < gr * 1.6) && !rootPts.some(([rx, ry, rz, rad]) => rz - rad < 150 && Math.hypot(px - rx, py - ry) < rad + 50);
      // stones on the outside of each bend, reeds in clumps on alternate banks, lilies in three still reaches
      for (const x of [-3200, -2500, -820, 700, 2050, 2700, 3400].map((v) => v * K)) { const [y, nx, ny] = at(x), sd = (streamY(x + 400) + streamY(x - 400) - 2 * y) > 0 ? -1 : 1; for (let k = 0; k < 3; k++) { const o = sd * (250 + k * 30), px = x + k * 60 - 60 + nx * o, py = y + ny * o; if (!offGiant(px, py)) continue; const r2 = [70, 46, 30][k]; S(rock(r2, 70 + k + Math.round(x / 100)), px, py, -r2 * 0.2, rr(0, 360)); Solid(V(px, py, r2 * 0.4), V(r2 * 1.5, r2 * 1.3, r2 * 0.8), false); avoid.push([px, py, r2 * 1.1]); } }
      let ri = 0; for (let x = -4500; x <= 4500; x += 480) { if (Math.abs(x) < 460 || Math.abs(x - FORGE[0] + 100) < 330 || Math.abs(x - 1500 * K) < 200 || Math.abs(x - 830 * K) < 230) continue; const [y, nx, ny] = at(x), sd = ri++ % 2 ? 1 : -1, o = sd * rr(225, 255), px = x + rr(-60, 60) + nx * o, py = y + ny * o; if (!offGiant(px, py)) continue; S(reeds(rr(100, 150), ri), px, py, 0, rr(0, 360)); if (rnd() < 0.5) S(reeds(90, ri + 2), px + rr(40, 80), py + nx * 20, 0, rr(0, 360)); }
      for (const [x, k] of [[-1900 * K, 0.55], [860 * K, -0.5], [2300 * K, 0.5], [-640 * K, 0.5]]) { const [y, nx, ny] = at(x); S(lilies(130, Math.round(x)), x + nx * k * 260, y + ny * k * 260, 1.6, rr(0, 360)); }
      // the bridge: a stone hump (village_cozy.js), walked on slabs laid along its road, a parapet each side
      avoid.push([0, STREAM_Y, 520]); S(stoneBridge(), 0, STREAM_Y, 0, 0);
      for (let k = 0, n = 14; k < n; k++) { const ya = -BR.L + (2 * BR.L * k) / n, yb = -BR.L + (2 * BR.L * (k + 1)) / n, za = bridgeZ(ya) + 2, zb = bridgeZ(yb) + 2, L = Math.hypot(yb - ya, zb - za), ang = (Math.atan2(zb - za, yb - ya) * 180) / Math.PI; M.SolidRot(V(0, STREAM_Y + (ya + yb) / 2, (za + zb) / 2 - 15), V(L + 8, BR.w * 2 + 30, 30), R(ang, 90, 0));
        for (const s of [-1, 1]) Solid(V(s * (BR.w + 46 * Math.pow(Math.abs((ya + yb) / 2) / BR.L, 3)), STREAM_Y + (ya + yb) / 2, (za + zb) / 4 + 34), V(32, yb - ya + 2, (za + zb) / 2 + 68), false); }
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const px = sx * 245, py = STREAM_Y + sy * BR.L; Solid(V(px, py, 58), V(64, 64, 116), true); lantern(px, py, 118 + 28, 0.86, 0xffc870); if (sx * sy > 0) Lamp(V(px, py, 160), { r: 1, g: 0.76, b: 0.42 }, 2, 800, false); } }

    // ---- Bramble & Bolt: Mossbottom's red-capped cottage at the end of the west street, its counter facing the square.
    // Clothes only now: hats piled on the counter, shirts folded, bolts of cloth on a rack, a dress form and a hat stand
    { const [x, y] = SHOP; S(shroomHouse(500, 310, 0xc8392e, VC.cream, 3), x, y, 0, 0); stemBody(x, y, 500, 310); avoid.push([x, y, 760]); bodies.push([x, y, 310 * 2.3, 1100]);
      const ct = [x + 590, y]; S(shopCounter(620, 90, VC.woodL, VC.woodD), ct[0], ct[1], 0, 0); Solid(V(ct[0] + 4, ct[1], 47), V(112, 646, 94), true);   // (NOTES 180: a panelled counter, and real goods on it)
      { const [k, b] = awning(760, 300, 70, 0xc8392e, 0xf4ecd6, 8); Shape(k, b, V(ct[0] - 110, ct[1], 330), R(0, -90, 0)); }
      for (const s of [-1, 1]) Cyl(V(ct[0] + 40, ct[1] + s * 370, 160), 16, 320, VC.woodD, true, false);
      // on the counter: a brass till, a pile of hats, folded shirts, a lantern; a hat stand and a dress form beside it
      S(till(), ct[0] - 4, ct[1] + 226, COUNTER_TOP, 0); S(hatPile(), ct[0] + 6, ct[1] - 176, COUNTER_TOP, 0, 0.82); S(foldedShirts(), ct[0] + 4, ct[1] + 26, COUNTER_TOP, 0); S(foldedShirts([0x5a8a3a, 0xf2e4c6, 0xc8392e]), ct[0] + 2, ct[1] + 112, COUNTER_TOP, 8);
      tableLamp(ct[0] - 10, ct[1] - 290, 94); Lamp(V(ct[0] + 60, ct[1], 260), { r: 1, g: 0.8, b: 0.5 }, 2, 700, false);
      S(hatStand(), ct[0] + 60, ct[1] + 425, 0, 0); Solid(V(ct[0] + 60, ct[1] + 425, 90), V(60, 60, 180), false);
      S(dressForm(0x8a4a5a), ct[0] + 136, ct[1] - 286, 0, 0); Solid(V(ct[0] + 136, ct[1] - 286, 110), V(70, 70, 220), false);
      // a rack of cloth on bolts against the house, south of the counter: a frame and five rolls in the shop's colours
      S(clothRack(200, 1), x + 330, y - 318, 0, -44); Solid(V(x + 330, y - 318, 70), V(70, 210, 140), false, -44); avoid.push([x + 330, y - 318, 150]);   // bolts of cloth on a draper's rack, ends to the street
      VSPOTS.signs.push({ kind: 'wood', o: { style: 'clothes', text: 'Bramble & Bolt', w: 1000, h: 280, seed: 3, emblem: false, hang: false }, at: [x + 492, y, 416], face: [1, 0], h: 110 });
      for (const s of [-1, 1]) Box(V(x + 486, y + s * 150, 520), V(3, 3, 70), VC.iron, false, false);
      for (const [dx, dy] of [[-60, 440], [20, 470]]) { const [k, b] = barrel(0x7a5232, 0x2a2420); Shape(k, b, V(x + dx, y + dy, 0), R(0, dx, 0)); Solid(V(x + dx, y + dy, 55), V(84, 84, 110), true); }
      S(crate(64, 2), x + 110, y + 470, 0, 12); Solid(V(x + 110, y + 470, 27), V(64, 64, 54), false); }

    // ---- Flintwhistle's forge: a stone-and-timber smithy on the stream bank at the end of the mill lane. Its counter faces
    // the lane, the guns racked behind it; the hearth glows in the yard between the smithy and the water, and the
    // waterwheel in the stream drives the bellows down its axle. An anvil, a quench trough, a grindstone, coal, kegs
    { const [x, y] = FORGE; S(thatchCottage(600, 480, 300, 0x9a8c78, 6), x - 46, y, 0, 0); Solid(V(x, y, 230), V(640, 520, 460), true); avoid.push([x, y, 560]); bodies.push([x, y, 470, 900], [x + 120, y - 400, 160, 600]);
      const ct = [x + 520, y], dark2 = 0x3a2a1e;
      S(shopCounter(600, 90, 0x5a4030, dark2), ct[0], ct[1], 0, 0); Solid(V(ct[0] + 4, ct[1], 47), V(112, 626, 94), true);
      { const [k, b] = awning(740, 300, 70, 0x3a4a5a, 0xd8c8a0, 8); Shape(k, b, V(ct[0] - 110, ct[1], 330), R(0, -90, 0)); }
      for (const s of [-1, 1]) Cyl(V(ct[0] + 40, ct[1] + s * 360, 160), 16, 320, dark2, true, false);
      // the rack behind the counter: a board on two posts, six long guns on pegs
      { const rx = ct[0] - 186; S(jewelWall(520), rx, ct[1], 0, 0);   // (clear of the cottage's shutters, which came through the boards)
        Solid(V(rx - 4, ct[1], 150), V(30, 580, 300), true); }
      // on the counter: a casket of brooches, the scales, a tray of cut stones, the best of them up on a stand, a lantern
      Box(V(ct[0], ct[1] - 100, 95), V(70, 110, 2), 0x2a4a3a, false, false); S(jewelBox(), ct[0] - 6, ct[1] - 104, 96, 0); S(balanceScale(), ct[0] - 4, ct[1] + 158, COUNTER_TOP, 10);
      S(gemTray(), ct[0] + 8, ct[1] + 44, COUNTER_TOP, 0); S(gemStand(), ct[0] + 14, ct[1] - 222, COUNTER_TOP, 0); tableLamp(ct[0] - 10, ct[1] + 260, 94); Lamp(V(ct[0] + 60, ct[1], 260), { r: 1, g: 0.78, b: 0.5 }, 2, 700, false);
      // the hearth in the yard: a stone hearth, coals, a hood and a stack, its bellows by it
      { const fx = x + 120, fy = y - 400; S(forgeHearth(), fx, fy, 0, 0); Solid(V(fx, fy, 50), V(200, 160, 100), true); Solid(V(fx, fy, 400), V(80, 80, 420), true); Glow(V(fx, fy, 105), V(140, 100, 8), 0xd8480e, 2); for (const [u, v, r] of [[0, 0, 26], [-34, 14, 18], [30, -16, 20], [14, 26, 14], [-20, -24, 15]]) Glow(V(fx + u, fy + v, 110), V(r, r, 10), 0xff9a2a, 2);   // the bed of the fire, and its bright heart showing between the coals
        Lamp(V(fx, fy, 160), { r: 1, g: 0.5, b: 0.2 }, 2.4, 800, false); VSPOTS.smoke.push([fx, fy, 630]);
        S(bellows(), fx - 166, fy + 60, 0, 0, 0.8); Solid(V(fx - 170, fy + 60, 40), V(90, 56, 80), false);   // its nozzle into the hearth's side, its pole lying over the waterwheel's axle, which works it
        // the anvil and its hammer east of the hearth, the quench trough and the grindstone toward the counter, coal heaped
        // against the smithy wall, fuel stacked on the west wall
        S(anvil(), fx + 230, fy + 40, 0, 20); Solid(V(fx + 230, fy + 40, 50), V(70, 70, 100), false);
        S(trough(160), fx + 300, fy - 80, 0, 0); Solid(V(fx + 300, fy - 80, 30), V(160, 50, 60), false);
        S(grindstone(), fx + 430, fy - 30, 0, 80); Solid(V(fx + 430, fy - 30, 50), V(80, 60, 100), false);
        for (let i = 0; i < 9; i++) { const a = i * 0.7, d = (i % 3) * 16; Ball(V(fx - 140 + Math.cos(a) * d, fy + 98 + Math.sin(a) * d, 10 + (2 - (i % 3)) * 8), V(30 - (i % 3) * 5, 28, 20), 0x1e1e22); }
        S(woodpile(200, 4, 2), x - 352, y - 60, 0, 90); Solid(V(x - 352, y - 60, 45), V(60, 200, 90), false); }
      // the waterwheel in the stream, its axle running back through the bellows housing to the smithy wall
      { const wx = x - 100, wy = streamY(wx) + 230; S(waterwheel(170, 70, wy + 300 > y - 240 ? y - 240 - wy : 300), wx, wy, 90, 0); Solid(V(wx, wy, 120), V(380, 110, 240), false); S(axleHouse(), wx, y - 300, 0, 0); Solid(V(wx, y - 300, 62), V(94, 84, 124), true); }
      // two casks in the yard

      for (const [dx, dy] of [[400, -330], [476, -306]]) { const [k, b] = barrel(0x7a5232, 0x2a2420); Shape(k, b, V(x + dx, y + dy, 0), R(0, dx, 0)); Solid(V(x + dx, y + dy, 55), V(84, 84, 110), true); }
      VSPOTS.signs.push({ kind: 'wood', o: { style: 'jeweler', text: 'The Jeweler', w: 1100, h: 280, seed: 12, emblem: false, hang: false }, at: [x + 316, y, 400], face: [1, 0], h: 104 });
      Box(V(x + 296, y, 517), V(56, 380, 16), 0x3a2a1e, false, false); for (const s of [-1, 1]) { Box(V(x + 312, y + s * 160, 480), V(3, 3, 60), VC.iron, false, false); Box(V(x + 300, y + s * 186, 420), V(14, 14, 210), 0x3a2a1e, false, false); } }

    // ---- home: your thatched cottage in the north-west, and before its door the dressing porch: a deck under a pergola
    // of climbing roses, the painted wardrobe, a folding screen, the long mirror, a rug, hats on a stand, a dresser with
    // two lamps, pots of flowers. Behind the cottage the kitchen garden, a scarecrow, the washing line and the woodpile
    { const [x, y] = HOME; S(thatchCottage(700, 560, 320, VC.cream, 2), x, y, 0, 0); Solid(V(x, y, 250), V(740, 600, 500), true); avoid.push([x, y, 560]); bodies.push([x, y, 520, 900], [x + 610, y, 520, 420]);
      const dx = x + 610, dy = y, DW = 400, DD = 860;
      Box(V(dx, dy, 12), V(DW, DD, 24), VC.woodL, true, false); for (let i = 0; i < 9; i++) Box(V(dx + (i - 4) * 44, dy, 25), V(4, DD, 2), VC.woodD, false, false);
      Box(V(dx + DW / 2 + 6, dy, 14), V(14, DD + 12, 28), VC.woodD, false, false);
      // the pergola: four posts, two beams, slats across, roses climbing the front posts
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const px = dx + sx * (DW / 2 - 20), py = dy + sy * (DD / 2 - 20); S(porchPost(336), px, py, 0, 0); Solid(V(px, py, 170), V(24, 24, 340), true); }
      for (const sx of [-1, 1]) Box(V(dx + sx * (DW / 2 - 20), dy, 346), V(20, DD + 60, 22), VC.woodD, false, false);
      for (let i = 0; i < 9; i++) Box(V(dx, dy - DD / 2 + 30 + i * ((DD - 60) / 8), 362), V(DW + 60, 12, 12), VC.wood, false, false);
      for (const sy of [-1, 1]) S(climbingRose(330, 10, sy > 0 ? 1 : 3), dx + DW / 2 - 20, dy + sy * (DD / 2 - 20), 0, sy * 40);
      S(climbingRose(250, 10, 2), dx - DW / 2 + 20, dy + DD / 2 - 20, 0, 120);
      S(roseSwag(DD - 100, DW, 1), dx, dy, 368, 0);
      // a round rug in the middle, the wardrobe and the mirror facing out, the screen between them
      S(roundRug(150), dx, dy, 26, 0);
      S(wardrobeFine(), dx - 130, dy - 260, 24, 0); Solid(V(dx - 130, dy - 260, 160), V(100, 190, 320), true);
      S(mirror(), dx - 110, dy + 260, 24, 0); Solid(V(dx - 115, dy + 260, 120), V(30, 120, 240), false);
      S(dressScreen(), dx - 150, dy, 24, 0); Solid(V(dx - 150, dy, 120), V(60, 200, 240), false);
      S(hatStand(), dx + 120, dy + 380, 24, 0); Solid(V(dx + 120, dy + 380, 110), V(60, 60, 180), false);
      // the dresser: a low chest with two lamps and a jewellery box; a stool before it
      { const sx = dx + 110, sy = dy - 380; S(dresser(), sx, sy, 24, 0); Solid(V(sx, sy, 70), V(86, 166, 92), true);
        for (const s of [-1, 1]) Glow(V(sx, sy + s * DRESSER_LAMP_Y, 24 + DRESSER_BULB_Z), V(25.6, 25.6, 24), 0xd89a50, 1);
        Lamp(V(sx, sy, 200), { r: 1, g: 0.8, b: 0.55 }, 2, 600, false); }
      S(stool(), dx + 30, dy - 250, 24, 0); Solid(V(dx + 30, dy - 250, 50), V(44, 44, 54), false);
      for (const [px, py, c] of [[dx + DW / 2 + 40, dy - 300, 0xf08aa8], [dx + DW / 2 + 40, dy + 300, 0xf6d04a], [dx + DW / 2 + 40, dy, 0xa070d0]]) { S(flowerPot(), px, py, 0, 0); S(bush(36, VC.leaf2, c, Math.round(py)), px, py, POT_SOIL - 2, 0); Solid(V(px, py, 60), V(64, 64, 120), false); }
      VSPOTS.signs.push({ kind: 'wood', o: { style: 'porch', text: 'Dressing Porch', w: 700, h: 170, seed: 9, emblem: false }, at: [dx + DW / 2 - 10, dy, 292], face: [1, 0], h: 56 }); avoid.push([dx, dy, 520], [dx + DW / 2 + 200, dy, 220]);
      // the kitchen garden west of the cottage: beds of cabbages and pumpkins, a fence round three sides, a scarecrow
      { const gx = x - 800, gy = y - 150; Box(V(gx, gy, 2), V(560, 400, 3), 0x4a3424, false, false);
        for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 4; c++) { const px = gx - 210 + c * 140, py = gy - 120 + r2 * 120; if (r2 === 1) S(pumpkin(rr(32, 44)), px, py, 0, rr(0, 360)); else S(cabbage(rr(22, 30)), px, py, 0, rr(0, 360)); Solid(V(px, py, 25), V(50, 50, 50), false); }
        for (const [fx, fy, yaw, len] of [[gx, gy - 220, 0, 600], [gx, gy + 220, 0, 600], [gx - 310, gy, 90, 440]]) { S(fence(len), fx, fy, 0, yaw); Solid(V(fx, fy, 45), yaw ? V(12, len, 90) : V(len, 12, 90), false); }
        S(strawMan(2), gx - 60, gy + 60, 0, 30); Solid(V(gx - 60, gy + 60, 110), V(60, 60, 220), false);
        avoid.push([gx, gy, 420]); }
      // the washing line north of the cottage, a woodpile against its north wall, the chopping block by it
      S(washLine(420, 1), x + 50, y + 530, 0, 0); for (const e of [-1, 1]) Solid(V(x + 50 + e * 210, y + 530, 100), V(14, 14, 200), false);
      S(woodpile(240, 4, 1), x + 40, y + 330, 0, 0); Solid(V(x + 40, y + 330, 45), V(240, 60, 90), false);
      S(choppingBlock(), x + 230, y + 400, 0, 40); Solid(V(x + 230, y + 400, 25), V(56, 56, 50), false);
      avoid.push([x + 50, y + 530, 260]); }

    // ---- Mother Inkcap's grove, north-east past the second root arch: a ring of old standing stones round a still, dark
    // pool, open to the west where the lane comes in. The lectern stands on the west shore on its stone step; across the
    // water the stones that face it have runes cut in them, glowing. Blue-green caps lit round the stones' feet, books
    // stacked on the grass, lily pads and reeds in the pool
    { const [gx, gy] = GROVE, [x, y] = LECT, AI = M.world.AddInstance.bind(M.world), PR = 250, SR = 470;
      avoid.push([gx, gy, SR + 60]); bodies.push([gx, gy, SR, 300]);
      S(lecternStand(), x, y, 0, 0); Solid(V(x, y, 80), V(120, 140, 160), true);
      { const [k, b] = flames(40, 84, 1); for (const s of [-1, 1]) Shape(k, b, V(x + 6, y + s * 74, (s < 0 ? 182 : 170) - 6), R(0, s * 70, 0), 0xffffff, 0.13, true); }
      Lamp(V(x + 4, y, 178), { r: 0.78, g: 0.72, b: 1 }, 2, 640, false);   // the book's own light: its glare sits on the pages
      // the pool: dark still water, a lip of stones round it, lily pads, reeds on the far side
      patch(gx, gy, (SR + 120) * 2, 0x4a7a2e);
      Cyl(V(gx, gy, 1.6), PR * 2 + 70, 1, 0x5a4a32, false, false); Cyl(V(gx, gy, 2.2), PR * 2, 1, 0x2e5a66, false, false); Cyl(V(gx, gy, 2.6), PR * 1.4, 1, 0x26505c, false, false);
      for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2 + 0.1; if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.32) continue; const rs = 30 + (i % 3) * 10, qx = gx + Math.cos(a) * (PR + 16), qy = gy + Math.sin(a) * (PR + 16); S(rock(rs, 40 + i, i % 2 === 0), qx, qy, -rs * 0.2, (a * 180) / Math.PI); Solid(V(qx, qy, rs * 0.4), V(rs * 1.5, rs * 1.4, rs * 0.8), false); }
      for (const yw of [0, 45]) { Solid(V(gx, gy, 20), V(PR * 1.9, PR * 0.79, 40), false, yw); Solid(V(gx, gy, 20), V(PR * 0.79, PR * 1.9, 40), false, yw); }
      S(lilies(140, 11), gx - 40, gy + 70, 3, 30); S(lilies(100, 12), gx + 90, gy - 100, 3, 200);
      for (const a of [0.35, 0.9, -0.5]) S(reeds(130, Math.round(a * 10) + 5), gx + Math.cos(a) * (PR - 20), gy + Math.sin(a) * (PR - 20), 0, rr(0, 360));
      // the stones, round the pool, open to the west; the three across the water from the lectern carry a rune each
      const runes = { 0: [[0, -26, 0, 26], [0, 6, 16, 22], [0, 6, -16, 22]], 1: [[-14, -24, 14, 24], [14, -24, -14, 24]], [-1]: [[0, -26, 0, 26], [0, -26, 16, -10]] };
      [135, 90, 45, 0, -45, -90, -135].forEach((deg, i) => {
        const a = (deg * Math.PI) / 180, sx = gx + Math.cos(a) * SR, sy = gy + Math.sin(a) * SR, h = [250, 290, 330, 380, 330, 290, 250][i], w = [100, 92, 104, 116, 98, 92, 104][i], yw = deg - 90;
        S(standingStone(h, w, i + 1), sx, sy, 0, yw); Solid(V(sx, sy, h / 2), V(w, w * 0.4, h), true, yw);
        const rk = deg === 0 ? 0 : deg === 45 ? 1 : deg === -45 ? -1 : null;
        if (rk !== null) { const fx = -Math.cos(a), fy = -Math.sin(a), zc = h * 0.6, nz = 0.024, sd = i + 1, off = w * 0.32 * (1 - 0.3 * ((zc + 10) / (h + 20))) * (1 + (0.11 * Math.round(wob(sd, nz * 2 - 1) * 3)) / 3) * (1 + 0.15 * wob(nz * 3, sd)) + 1, rx = sx + fx * off, ry = sy + fy * off;   // the stone's own face there (as standingStone shapes it)
          for (const [u0, v0, u1, v1] of runes[rk]) { const L = Math.hypot(u1 - u0, v1 - v0), mu = (u0 + u1) / 2, mv = (v0 + v1) / 2, ang = (Math.atan2(v1 - v0, u1 - u0) * 180) / Math.PI;
            AI(0, V(rx + -fy * mu, ry + fx * mu, zc + mv), V(5, 3, L + 4), R(90 - ang, yw, 0), 0x2e8a7a, false, true, false); }
        }
        for (let k = 0; k < 2; k++) { const b = a + (k ? 0.22 : -0.22), px = gx + Math.cos(b) * (SR + 70), py = gy + Math.sin(b) * (SR + 70), [kk, bb] = toadstoolCluster(0.9 + k * 0.4, 0x7ad8c4, 40 + i * 2 + k); Shape(kk, bb, V(px, py, 0), R(0, rr(0, 360), 0)); }
      });
      // books stacked on the grass by the lectern, a crate of scrolls, a stump to sit on
      S(bookPile(4, 1), x - 60, y - 150, 0, 30); S(bookPile(2, 3), x + 30, y + 150, 0, 110); S(bookPile(3, 2), x + 20, y - 220, 40, 60);
      S(scrollCrate(1), x - 60, y + 230, 0, 20); Solid(V(x - 60, y + 230, 24), V(56, 56, 48), false);
      S(stump(26, 40, 2), x + 20, y - 220, 0, 0); Solid(V(x + 20, y - 220, 20), V(50, 50, 40), false);
      // the sign, on a post where the lane comes in
      { const px = x - 285, py = y + 190; S(signPost(340, 230, 290), px, py, 0, 45); Solid(V(px, py, 170), V(16, 16, 340), true);   // the bracket arm, out from the post toward the lane (NOTES 165: the board hangs along it)
        VSPOTS.signs.push({ kind: 'wood', o: { style: 'lectern', text: 'The Lectern', w: 1000, h: 250, seed: 5 }, at: [px + 100, py + 100, 252], face: [0.7, -0.7], h: 56 }); avoid.push([px, py, 80]); } }

    // ---- the Training Yard (NOTES 491), across the stream south-east: one of the Big Folk dropped his arms here and the gnomes drill
    // among them. A sanded ring roped off with stakes; his dagger is the gate, his helm is Old Hobnail's hut, his gauntlet still
    // holds a lance with targets swinging from it, his arrows carry a pennant for each class. At the back the gallery: a toadstool of
    // the Blight that runs behind painted hills, and the board with your classes' levels. What moves is in village_life.js
    { const [x, y] = YARD, R0 = YARD_R, D = Math.PI / 180, GA = 169.9, ST = 17.06, CH = 2 * R0 * Math.sin((ST / 2) * D), an = (k) => GA + 26.5 + k * ST, P = (a, r) => [x + Math.cos(a * D) * r, y + Math.sin(a * D) * r];
      const loc = (at, yw, f, r) => [at[0] + Math.cos(yw * D) * f + Math.sin(yw * D) * r, at[1] + Math.sin(yw * D) * f - Math.cos(yw * D) * r];   // f before a thing's front, r to the right of whoever looks at it
      S(yardSand(), x, y, 2);   // over the end of the path
      // the ropes, but for where the gauntlet, the gallery and the helm close the ring
      for (const k of [0, 1, 2, 3, 4, 14, 15, 16, 17]) { const m = an(k + 0.5), [mx, my] = P(m, R0 * Math.cos((ST / 2) * D)); S(ropes(CH), mx, my, 0, m); S(kerbLog(), mx, my, 0, m); Solid(V(mx, my, 50), V(18, CH, 100), false, m); } for (const k of [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18]) S(stake(), ...P(an(k), R0), 0, an(k));
      // the gate
      { const G = P(GA, 500); S(daggerGate(), ...G, 0, GA); for (const r of [-205, 205]) { const [px, py] = loc(G, GA, 0, r), [hx, hy] = loc(G, GA, 62, r); Solid(V(px, py, 200), V(52, 52, 400), true); lit(hx, hy, 244); }
        VSPOTS.signs.push({ kind: 'wood', o: { style: 'yard', text: 'Training Yard', sub: 'Old Hobnail teaches every class', w: 1100, h: 260, seed: 21, emblem: false }, at: [...loc(G, GA, 4, 0), 292], face: [Math.cos(GA * D), Math.sin(GA * D)], h: 70 }); }
      // the helm, the gauntlet
      { const H = P(56.5, 560), yw = 222; for (const q of helmAll()) Shape(q[0], q[1], V(H[0], H[1], 0), R(0, yw, 0), 0xffffff, 1, !!q[2]); for (const t of [0, 45, 90, 135]) Solid(V(H[0], H[1], 215), V(372, 150, 430), true, yw + t); const [sx, sy] = loc(H, yw, helmSmoke[2], helmSmoke[0]); VSPOTS.smoke.push([sx, sy, helmSmoke[1]]); }
      const F = P(300.9, 522), fy = -100; S(ironFist(), ...F, 0, fy); Solid(V(F[0], F[1], 170), V(230, 260, 340), true, fy);
      // the gallery
      const gx = x + 400; S(gallery(), gx, y, 0, 180); Solid(V(gx + 8, y, 240), V(96, 590, 480), false); VSPOTS.signs.push({ kind: 'score', o: {}, at: [gx - 6, y, GAL.board.y * 10], face: [-1, 0], h: GAL.board.h * 10 }); for (const r of [-300, 300]) { const [lx, ly] = loc([gx, y], 180, 44, r); Box(V(lx, ly, 410), V(2.4, 2.4, 52), 0x2a2018, false, false); lit(lx, ly, 362); }
      VSPOTS.yard = { swings: LANCE.hang.map(([r, k]) => [...loc(F, fy, LANCE.z * 10, r * 10), LANCE.y * 10 + r * 0.22 - 20, fy, k]), rail: [gx, y, GAL.rail * 10, 180, GAL.x * 10] };
      // the straw men, facing the gate; the two butts; a rack of practice weapons
      for (const [u, v, t, k] of [[40, -160, 170, 0], [-120, 20, 190, 1], [150, 130, 160, 2]]) { S(strawMan(k), x + u, y + v, 0, t); Solid(V(x + u, y + v, 110), V(80, 80, 220), false); }
      for (const s of [-1, 1]) { const tx = x + 320, ty = y + s * 150; S(strawButt(), tx, ty, 0, 180 + s * 12); Solid(V(tx, ty, 100), V(60, 150, 200), false); }
      { const rx = x - 330, ry = y - 290; S(drillRack(), rx, ry, 0, 41); Solid(V(rx, ry, 90), V(80, 250, 180), false, 41); }
      // bales to sit on, a water barrel by the hut
      { const a = 99.5, yw = a + 180; for (const [t, z, k] of [[-74, 0, 0], [74, 0, 1], [-20, 80, 0]]) { const [bx, by] = loc(P(a, 436), yw, 0, t); S(strawBale(k), bx, by, z, yw + (z ? 6 : 0)); } const [bx, by] = P(a, 436); Solid(V(bx, by, 40), V(90, 290, 80), false, yw); Solid(V(...loc([bx, by], yw, 0, -20), 120), V(90, 142, 80), false, yw); S(strawBale(1), x - 372, y + 268, 0, 318); Solid(V(x - 372, y + 268, 40), V(90, 142, 80), false, 318); }
      { const [k, b] = barrel(0x6a4a2a, 0x2a2420), bx = x + 96, by = y + 440; Shape(k, b, V(bx, by, 0), R(0, 20, 0)); Solid(V(bx, by, 55), V(84, 84, 110), true); Cyl(V(bx, by, 104), 70, 2, 0x3a5a66, false, false); }
      // the pennants, each class's on its arrow outside the ropes
      ['gunner', 'mage', 'gunslinger', 'brawler', 'engineer', 'sniper', 'bomber'].forEach((id, i) => { const a = an([0, 1, 2, 3, 15, 16, 17][i] + 0.5), [bx, by] = P(a, 586); S(arrowBanner(id, parseInt(CLASSES.find((c) => c.id === id).hex.slice(1), 16)), bx, by, 0, a + 180); Solid(V(bx, by, 220), V(20, 20, 440), true); });
      avoid.push([x, y, 600]); bodies.push([x, y, 300, 900]); }

    // ---- the Firing Range (NOTES 323, made anew 491): out through a gap in the west thicket. A roof over the shooting bay on the front half
    // of the knight's lance, a bench in each lane and a hurdle between them, four lanes running west to his shield, propped on a bank of
    // earth. Village.js stands the targets in the lanes and puts your guns in your hands here
    { const { x0, x1, y0, y1, line, cy } = RNG, CH = 2 * YARD_R * Math.sin((17.06 / 2) * Math.PI / 180);
      avoid.push([x1 + 100, cy, 650]); for (let x = x1; x > x0; x -= 500) avoid.push([x, cy, 700]);   // nothing grows in the field or the gap into it
      S(rangeGround(x1 - x0, y1 - y0, line - (x0 + x1) / 2), (x0 + x1) / 2, cy); for (const ly of [cy - 275, cy, cy + 275]) S(laneLine(line - x0 - 20), (x0 + line) / 2, ly, 0, 90);
      // stakes and ropes down either side and in to the gate, lantern posts leaning in over the lanes
      for (const s of [-1, 1]) { const fy = cy + s * 560, n = 19; for (let i = 0; i <= n; i++) { S(stake(), x1 - 10 - i * CH, fy, 0, i * 50); if (i < n) S(ropes(CH), x1 - 10 - (i + 0.5) * CH, fy, 0, 90); } Solid(V(x1 - 10 - n * CH / 2, fy, 50), V(n * CH, 18, 100), false);
        const a = Math.atan2(-s * 300, 70); for (const t of [0.5, 1.5]) S(ropes(CH), x1 - 10 + Math.cos(a) * CH * t, fy + Math.sin(a) * CH * t, 0, (a * 180) / Math.PI + 90); S(stake(), x1 - 10 + Math.cos(a) * CH, fy + Math.sin(a) * CH, 0, 20); Solid(V(x1 + 25, fy - s * 150, 50), V(18, 300, 100), false, (a * 180) / Math.PI + 90);
        for (let k = 0; k < 3; k++) { const px = x1 - 700 - k * 850; S(lanternPost(300, k + 1), px, fy + s * 26, 0, -s * 90); Solid(V(px, fy + s * 26, 150), V(24, 24, 300), false); lit(px, fy - s * 36, 242, { r: 1, g: 0.8, b: 0.5 }, 1000); } }
      // the bay
      const bx = line + 165; S(bayRoof(), bx, cy); for (const r of [-530, -275, 0, 275, 530]) Solid(V(bx + BAY.lanes * 10, cy + r, 175), V(34, 34, 350), true); for (const r of [-530, 530]) Solid(V(bx + BAY.road * 10, cy + r, 160), V(38, 38, 320), true); for (const h of BAY.hooks) lit(bx, cy - h * 10, 308, { r: 1, g: 0.82, b: 0.52 }, 700);
      for (const sy of [-275, 0, 275]) { S(laneScreen(), line + 62, cy + sy, 0, 90); Solid(V(line + 62, cy + sy, 92), V(150, 14, 184), false); } for (const by of [-468, -188, 188, 468]) { S(shootBench(), line + 34, cy + by, 0, 0); Solid(V(line + 34, cy + by, 40), V(70, 160, 80), false); }   // each bench to one side of its lane: there is a way past it
      // the guns on the racks at the sides of the bay, crates of rounds
      S(gunRack(300, 4, 3), x1 - 200, y0 + 40, 0, 90); S(gunRack(300, 4, 4), x1 - 200, y1 - 40, 0, -90);
      for (const [u, v] of [[x1 - 20, y0 + 74], [x1 + 4, y0 + 160], [x1 - 14, y1 - 78]]) { S(crate(70, Math.round(u + v)), u, v, 0, (u * 7) % 40); Solid(V(u, v, 35), V(70, 70, 70), false); }
      // the far end: the bank, the shield against it, bales either side, a butt behind each lane's last target
      S(hill(900, 300, 420, 0x6a7a3a), x0 - 350, cy, -40, 90); S(knightShield(), x0 - 50, cy);
      for (const s of [-1, 1]) for (const [v, z, k] of [[424, 0, 0], [570, 0, 1], [500, 80, 1]]) S(strawBale(k), x0 - 34, cy + s * v, z, z ? 5 : 0);
      RLANES.forEach((ly, i) => S(strawButt(), i === 3 ? x0 + 62 : x0 + 330, ly, 0, 0));
      // the lane boards on their posts: how far each lane's targets stand from the firing line
      [6, 12, 16, 25].forEach((m, i) => { const px = line - m * 100 + 10, py = RLANES[i] + 112; S(boardPost(), px - 16, py); VSPOTS.signs.push({ kind: 'wood', o: { style: 'lane' + m, text: `${m} m`, sub: '', w: 360, h: 150, seed: 40 + i }, at: [px, py, 120], face: [1, 0], h: 40 }); });
      // the way in: two of the knight's arrows with a beam across them for the board
      { const gx = x1 + 60; S(arrowGate(), gx, cy); for (const s of [-1, 1]) { Solid(V(gx, cy + s * 262, 200), V(30, 30, 400), true); lit(gx + 4, cy + s * RGATE.lamp * 10, 304); }
        VSPOTS.signs.push({ kind: 'wood', o: { style: 'range', text: 'Firing Range', sub: 'test your guns', w: 1100, h: 260, seed: 27 }, at: [gx + 6, cy, 306], face: [1, 0], h: 70 }); }
      bodies.push([(x0 + x1) / 2, cy, 400, 400]); }

    // ---- the Lucky Toadstool: a giant cap on twisted roots at the end of the east street, a wooden floor, lamps under the
    // gills, the tables
    if (!FEAT.casino) buildMycelarium();
    if (FEAT.casino) { const [x, y] = CASINO, Rr = 1150; avoid.push([x, y, Rr + 260]); bodies.push([x, y, Rr + 140, 1300]);
      S(toadstoolCap(Rr, 560, 0xb82a2a), x, y, 620, 0);
      Cyl(V(x, y, 9), Rr * 2 - 100, 18, 0x7a4a2a, true, false); Cyl(V(x, y, 19), Rr * 2 - 160, 2, 0x8a5a34, false, false);
      for (let r = 300; r < Rr - 80; r += 130) Cyl(V(x, y, 20 + (r % 3) * 0.1), r * 2, 1, r % 260 ? 0x7a4a2a : 0x6a3e24, false, false);
      Cyl(V(x, y, 21), 1300, 1, 0x7a1a1a, false, false); Cyl(V(x, y, 21.4), 1200, 1, 0x9a2a22, false, false);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.45, px = x + Math.cos(a) * (Rr - 230), py = y + Math.sin(a) * (Rr - 230); if (Math.cos(a) < -0.8) continue; S(rootPillar(620, i), px, py, 18, (a * 180) / Math.PI); Solid(V(px, py, 320), V(110, 110, 640), true); }
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, r = i % 3 ? 760 : 400, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; Box(V(px, py, 560), V(3, 3, 80), VC.iron, false, false); Glow(V(px, py, 505), V(34, 34, 42), i % 2 ? 0xffc46a : 0xff8a5a, 2); Lamp(V(px, py, 500), { r: 1, g: 0.7, b: 0.45 }, 2, 900, false); }
      for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; Glow(V(x + Math.cos(a) * (Rr + 6), y + Math.sin(a) * (Rr + 6), 572), V(12, 12, 12), i % 2 ? 0xfff0a0 : 0xff6a4a, 2); }
      const ex = x - Rr - 60; for (const s of [-1, 1]) { Cyl(V(ex, y + s * 330, 200), 50, 400, VC.woodD, true, false); Glow(V(ex, y + s * 330, 420), V(40, 40, 40), 0xffd27a, 2); }
      VSPOTS.signs.push({ kind: 'marquee', o: {}, at: [ex - 14, y, 540], face: [-1, 0], h: 330, glow: 1 });
      Box(V(ex + 260, y, 23), V(560, 220, 1), 0x9a2a22, false, false);
      const C = VSPOTS.casino;
      { const [tx, ty] = C.roulette.table; S(rouletteTable(false), tx, ty, 18, 0, C.T); Solid(V(tx, ty, 50), V(220, 140, 90), true); }
      { const [tx, ty] = C.blackjack.table; S(cardTable(true, false), tx, ty, 18, -90, C.T); Solid(V(tx, ty, 45), V(180, 180, 80), true); }
      { const [tx, ty] = C.dice.table; S(diceTable(false), tx, ty, 18, 0, C.T); Solid(V(tx, ty, 50), V(210, 110, 90), true); }
      C.slots.forEach(([sx, sy], i) => { S(slotMachine([0xb8282a, 0x2a6aa8, 0x3a8a4a][i]), sx + C.slotOut, sy, 18, 180, C.SL); Solid(V(sx + C.slotOut, sy, 90), V(56, 60, 160), true); });
      for (const T of [C.roulette, C.blackjack, C.dice]) for (const s of [-1, 1]) { const sx = T.at[0] + s * 110, sy = T.at[1]; Cyl(V(sx, sy, 44), 40, 7, 0x9a2a22, false, false); Cyl(V(sx, sy, 30), 9, 28, VC.brass, false, false); Cyl(V(sx, sy, 20), 32, 4, VC.brass, false, false); Solid(V(sx, sy, 26), V(34, 34, 52), false); }
      Box(V(x + 960, y - 200, 55), V(100, 500, 110), VC.woodD, true, true); Box(V(x + 960, y - 200, 114), V(120, 520, 10), VC.brass, false, false);
      for (let i = 0; i < 7; i++) Cyl(V(x + 990, y - 400 + i * 60, 140), 16, 40, [0x2a6a3a, 0x8a2a2a, 0xc8a24a, 0x3a4a8a][i % 4], false, false);
      // ---- the dressing of the place
      const gold = 0xd8b04a, wine = 0x6a1418, deep = 0x3a0c10, pillarA = [0, 1, 2, 4, 5, 6].map((i) => (i / 7) * Math.PI * 2 + 0.45);
      // the floor: a gold border to the carpet, plank seams beyond it, and a medallion in the middle
      Cyl(V(x, y, 21.2), 1330, 1, gold, false, false);
      for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, r0 = 690, r1 = Rr - 90; Box(V(x + Math.cos(a) * (r0 + r1) / 2, y + Math.sin(a) * (r0 + r1) / 2, 20.4), V(r1 - r0, 3, 1), 0x4a2a18, false, false, (a * 180) / Math.PI); }
      Cyl(V(x, y, 21.8), 620, 1, gold, false, false); Cyl(V(x, y, 22.0), 580, 1, deep, false, false); Cyl(V(x, y, 22.2), 520, 1, gold, false, false); Cyl(V(x, y, 22.4), 500, 1, wine, false, false);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; Box(V(x + Math.cos(a) * 270, y + Math.sin(a) * 270, 22.6), V(30, 30, 1), gold, false, false, (a * 180) / Math.PI + 45); }
      // the prize wheel on its dais: a round step, a post, the wheel facing the door with a ring of bulbs, and its pointer
      { Cyl(V(x, y, 33), 460, 24, 0x5a3420, true, false); Cyl(V(x, y, 46), 470, 4, gold, false, false); Cyl(V(x, y, 47), 420, 1, wine, false, false);
        Cyl(V(x, y, 150), 30, 210, gold, false, false); Cyl(V(x, y, 52), 90, 14, gold, false, false);
        const WZ = 340, WR = 160, AXW = R(90, 0, 0);
        Cyl(V(x, y, WZ), WR * 2 + 16, 18, 0x3a2414, false, false, AXW); Cyl(V(x - 10, y, WZ), WR * 2, 2, gold, false, false, AXW); Cyl(V(x - 11, y, WZ), WR * 2 - 24, 2, 0xb8282a, false, false, AXW);
        Cyl(V(x - 12, y, WZ), WR * 2 - 90, 2, 0xf2e4c6, false, false, AXW); Cyl(V(x - 13, y, WZ), WR * 2 - 120, 2, 0x2a6a3a, false, false, AXW); Cyl(V(x - 14, y, WZ), 70, 4, gold, false, false, AXW); Cyl(V(x + 10, y, WZ), WR * 2, 2, gold, false, false, AXW);
        for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, py = y + Math.cos(a) * (WR - 12), pz = WZ + Math.sin(a) * (WR - 12); Glow(V(x - 13, py, pz), V(8, 14, 14), i % 2 ? 0xfff0a0 : 0xff6a4a, 2); Glow(V(x + 13, py, pz), V(8, 14, 14), i % 2 ? 0xfff0a0 : 0xff6a4a, 2); }
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26, py = y + Math.cos(a) * (WR - 52), pz = WZ + Math.sin(a) * (WR - 52); Ball(V(x - 15, py, pz), V(6, 12, 12), [0xd8b04a, 0x3a6aa8, 0xf2e4c6][i % 3]); }
        Box(V(x - 4, y, WZ + WR + 20), V(30, 20, 44), gold, false, false); Box(V(x - 4, y, WZ + WR + 2), V(12, 10, 14), 0xb8282a, false, false);
        Solid(V(x, y, 270), V(50, WR * 2 + 20, 540), true); Lamp(V(x - 160, y, 360), { r: 1, g: 0.8, b: 0.5 }, 2, 700, false); }
      // a brass ring chandelier round the wheel, hung from the cap on four chains: candles on it, crystal drops under it
      { const CZ = 560, CR = 310;
        for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; Box(V(x + Math.cos(a) * CR, y + Math.sin(a) * CR, CZ), V(10, (2 * Math.PI * CR) / 28 + 4, 10), gold, false, false, (a * 180) / Math.PI); }
        for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; Box(V(x + Math.cos(a) * CR, y + Math.sin(a) * CR, (CZ + 640) / 2), V(3, 3, 640 - CZ), VC.iron, false, false); }
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, px = x + Math.cos(a) * CR, py = y + Math.sin(a) * CR; Cyl(V(px, py, CZ + 16), 12, 22, 0xf2e4c6, false, false); Glow(V(px, py, CZ + 34), V(10, 10, 16), 0xffd27a, 2); Ball(V(px, py, CZ - 22), V(7, 7, 14), 0xcfe8f0); Box(V(px, py, CZ - 9), V(1.5, 1.5, 6), gold, false, false); }
        Lamp(V(x, y, CZ), { r: 1, g: 0.75, b: 0.45 }, 2.2, 1100, false); }
      // banners hung from the cap's rim between the pillars: wine red, a gold diamond, a gold fringe
      for (let i = 0; i < pillarA.length; i++) { const a = pillarA[i] + Math.PI / 7; if (Math.cos(a) < -0.75) continue; const r0 = Rr - 80, px = x + Math.cos(a) * r0, py = y + Math.sin(a) * r0, yw = (a * 180) / Math.PI;
        Box(V(px, py, 586), V(6, 6, 24), VC.iron, false, false); Box(V(px, py, 572), V(10, 130, 8), gold, false, false);
        Box(V(px, py, 460), V(4, 116, 220), wine, false, false, yw); Box(V(px - Math.cos(a) * 3, py - Math.sin(a) * 3, 470), V(2, 40, 40), gold, false, false, yw); Box(V(px - Math.cos(a) * 3.5, py - Math.sin(a) * 3.5, 470), V(2, 24, 24), deep, false, false, yw);
        Box(V(px - Math.cos(a) * 3, py - Math.sin(a) * 3, 356), V(2, 116, 10), gold, false, false, yw); for (const e of [-1, 1]) Box(V(px - Math.cos(a) * 3 - Math.sin(a) * e * 56, py - Math.sin(a) * 3 + Math.cos(a) * e * 56, 460), V(2, 6, 220), gold, false, false, yw); }
      // a brass rail round the edge, between the pillars, open at the door and behind the bar
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, b = ((i + 1) / 60) * Math.PI * 2, m = (a + b) / 2, deg = (((m * 180) / Math.PI) + 360) % 360;
        if (Math.cos(m) < -0.86 || (deg > 330 || deg < 10) || pillarA.some((p) => Math.abs(Math.atan2(Math.sin(m - p), Math.cos(m - p))) < 0.1)) continue;
        const r0 = Rr - 40, px = x + Math.cos(a) * r0, py = y + Math.sin(a) * r0;
        Cyl(V(px, py, 64), 8, 88, gold, false, false); Ball(V(px, py, 112), V(10, 10, 10), gold);
        Box(V(x + Math.cos(m) * r0, y + Math.sin(m) * r0, 98), V(6, (2 * Math.PI * r0) / 60 + 2, 6), gold, false, false, (m * 180) / Math.PI); Box(V(x + Math.cos(m) * r0, y + Math.sin(m) * r0, 56), V(4, (2 * Math.PI * r0) / 60 + 2, 4), gold, false, false, (m * 180) / Math.PI);
        Solid(V(x + Math.cos(m) * r0, y + Math.sin(m) * r0, 60), V(16, (2 * Math.PI * r0) / 60 + 6, 120), false, (m * 180) / Math.PI); }
      // behind the bar a back shelf with bottles and a mirror; stools before it
      { const bx = x + 1045, by = y - 200; Box(V(bx, by, 170), V(18, 480, 300), 0x3a2216, false, false); Box(V(bx - 10, by, 230), V(2, 200, 110), 0xcfe4ec, false, false); Box(V(bx - 11, by, 230), V(2, 214, 124), gold, false, false);
        for (const z of [110, 170]) { Box(V(bx - 18, by, z), V(20, 470, 6), 0x5a3420, false, false); for (let k = 0; k < 9; k++) { if (Math.abs(k - 4) < 2 && z > 150) continue; const pyb = by - 210 + k * 52; Cyl(V(bx - 20, pyb, z + 18), 12, 30, [0x2a6a3a, 0x8a2a2a, 0xc8a24a, 0x3a4a8a, 0x6a3a8a][(k + z) % 5], false, false); Cyl(V(bx - 20, pyb, z + 38), 5, 12, 0x2a2a2e, false, false); } }
        for (let k = 0; k < 3; k++) { const sy = y - 440 + k * 125; Cyl(V(x + 870, sy, 66), 44, 8, wine, false, false); Cyl(V(x + 870, sy, 36), 10, 56, gold, false, false); Cyl(V(x + 870, sy, 6), 36, 6, gold, false, false); Cyl(V(x + 870, sy, 30), 30, 3, gold, false, false); Solid(V(x + 870, sy, 35), V(40, 40, 70), false); }
        for (const s of [-1, 1]) { Box(V(bx - 21, by + s * 214, 262), V(26, 30, 4), 0x3a2216, false, false); Box(V(bx - 13, by + s * 214, 252), V(4, 6, 20), gold, false, false); tableLamp(bx - 22, by + s * 214, 264); }   // a lamp each end of the back bar, on a little gilt bracket
        Lamp(V(bx - 120, by, 300), { r: 1, g: 0.75, b: 0.45 }, 1.8, 600, false); }
      // the cashier's cage: a counter, brass bars, a little roof, a lamp, its sign
      { const cx2 = x - 60, cy2 = y + 850; Box(V(cx2, cy2, 52), V(230, 80, 104), 0x5a3420, true, false); Box(V(cx2, cy2 - 2, 106), V(244, 92, 8), gold, false, false);
        Box(V(cx2, cy2 + 44, 160), V(230, 10, 320), 0x3a2216, false, false);
        for (let k = 0; k <= 12; k++) { if (k === 6) continue; Cyl(V(cx2 - 108 + k * 18, cy2 - 38, 184), 3, 150, gold, false, false); } Box(V(cx2, cy2 - 38, 112), V(30, 10, 8), 0x3a2216, false, false);
        Box(V(cx2, cy2, 266), V(250, 100, 12), 0x5a3420, false, false); Box(V(cx2, cy2 - 50, 266), V(254, 4, 16), gold, false, false);
        for (let k = 0; k < 4; k++) Cyl(V(cx2 - 60 + k * 28, cy2 + 10, 114 + (k % 2) * 6), 22, 8 + (k % 2) * 12, [0xb8282a, 0x3a6aa8, 0x2a2a2e, 0xd8b04a][k], false, false);
        lampHang(cx2, cy2, 260, 226); Lamp(V(cx2, cy2 - 60, 230), { r: 1, g: 0.8, b: 0.5 }, 1.8, 500, false);   // a little lantern on a chain from the cage's roof
        VSPOTS.signs.push({ kind: 'wood', o: { style: 'cashier', text: 'Cashier', w: 500, h: 150, seed: 21 }, at: [cx2, cy2 - 54, 300], face: [0, -1], h: 44 }); for (const e of [-1, 1]) Box(V(cx2 + e * 70, cy2 - 52, 286), V(3, 3, 14), VC.iron, false, false);
        Solid(V(cx2, cy2, 140), V(240, 100, 280), true); }
      // a round rug under each table, and brass stanchions with a velvet rope either side of the door
      for (const T of [C.roulette, C.blackjack, C.dice]) { const [tx, ty] = T.table; Cyl(V(tx, ty, 21.0), 470, 1, gold, false, false); Cyl(V(tx, ty, 21.1), 440, 1, 0x1e4a32, false, false); Cyl(V(tx, ty, 21.2), 380, 1, gold, false, false); Cyl(V(tx, ty, 21.3), 370, 1, 0x1e4a32, false, false); }
      { const sx2 = x - Rr + 120; for (const e of [-1, 1]) { const ys = [y + e * 150, y + e * 330]; for (const py of ys) { Cyl(V(sx2, py, 60), 10, 100, gold, false, false); Cyl(V(sx2, py, 12), 40, 8, gold, false, false); Ball(V(sx2, py, 114), V(14, 14, 14), gold); Solid(V(sx2, py, 55), V(26, 26, 110), false); }
        for (let k = 0; k <= 8; k++) { const t = k / 8, py = ys[0] + (ys[1] - ys[0]) * t, z = 96 - Math.sin(t * Math.PI) * 26; Box(V(sx2, py, z), V(8, (ys[1] - ys[0]) / 8 + 3, 8), 0x8a1a22, false, false); } } }
      // big potted toadstools in the open corners, and a sconce on each pillar
      for (const [dx, dy] of [[20, -780], [-760, 330], [-760, -330]]) { const px = x + dx, py = y + dy; Cyl(V(px, py, 40), 90, 80, 0x7a3a22, true, false); Cyl(V(px, py, 81), 96, 6, gold, false, false); const [k, b] = toadstoolCluster(1.6, 0xb8282a, Math.round(px)); Shape(k, b, V(px, py, 80), R(0, dx, 0)); }
      for (const a of pillarA) { const r0 = Rr - 230 - 62, px = x + Math.cos(a) * r0, py = y + Math.sin(a) * r0; Box(V(px + Math.cos(a) * 10, py + Math.sin(a) * 10, 300), V(20, 20, 30), gold, false, false); Glow(V(px, py, 324), V(18, 18, 22), 0xffd27a, 2); }
    }

    // ---- the Way Down: the arch set into a knoll of mossy boulders at the foot of the oldest giant
    { const [x, y] = GATE; avoid.push([x, y, 900]); bodies.push([x, y, 520, 1000]);
      const AF = y - 66 + 60, behind = (r) => AF + r * 1.2;
      for (let i = 0; i < 7; i++) { const r = rr(560, 760), ax = (i - 3) * 340 + rr(-50, 50), ay = behind(r) + rr(20, 160); S(rock(r, 20 + i), ax, ay, r * 0.18 + (3 - Math.abs(i - 3)) * 70, rr(0, 360)); bodies.push([ax, ay, r * 1.05, r * 1.5]); avoid.push([ax, ay, r * 1.1]); Solid(V(ax, ay, r * 0.6), V(r * 1.5, r * 1.2, r * 1.2), true); }
      for (const sg of [-1, 1]) { const r = rr(300, 340), ax = sg * (660 + r), ay = y + 230 + rr(-30, 40); S(rock(r, 3 + (sg + 1) * 6), ax, ay, -r * 0.2, rr(0, 360)); bodies.push([ax, ay, r * 1.05, r]); avoid.push([ax, ay, r * 1.1]); Solid(V(ax, ay, r * 0.35), V(r * 1.5, r * 1.2, r * 1.0), true, rr(0, 90)); }
      for (const sg of [-1, 1]) { S(bush(150, VC.leaf, 0, 40 + sg), x + sg * 380, y - 40, 0, 0); S(bush(120, VC.leaf2, 0xf08aa8, 50 + sg), x + sg * 500, y + 30, 0, 0); Solid(V(x + sg * 380, y - 40, 70), V(220, 220, 140), false); Solid(V(x + sg * 500, y + 30, 60), V(180, 180, 120), false); }
      Solid(V(x, y + 190, 430), V(680, 200, 860), true);
      Blocker(V(0, y + 260, 1500), V(1700, 160, 3000));
      for (let k = 0; k < 9; k++) Box(V(x, y - 80 - k * 40, 2 + k * 0.01), V(700 - k * 20, 40, 2), mix(VC.stone, VC.stoneD, (k % 2) * 0.4), false, false);
      for (let i = 0; i < 8; i++) S(flowerClump(i % 2 ? 36 : 44, [0xf08aa8, 0xf6d04a, 0xffffff, 0xa070d0][i % 4], 0xffffff, i), x + (i < 4 ? -1 : 1) * (392 + (i % 4) * 62), y - 250 + rr(-25, 25), 0, rr(0, 360)); }

    // ---- the cottages: each faces its path, a lantern by the door, pots either side of it, a lit window or two, smoke
    // from the chimney; and what a household keeps outside: a woodpile and chopping block, a bench, a washing line
    const shroomExtras = (x, y, h, r, yaw, lamp = true) => {
      const ya = (yaw * Math.PI) / 180, L = (u, v) => [x + Math.cos(ya) * u - Math.sin(ya) * v, y + Math.sin(ya) * u + Math.cos(ya) * v];
      const CR = r * 2.15, CH = r * 1.35, [smx, smy] = L(-CR * 0.35, CR * 0.25); VSPOTS.smoke.push([smx, smy, h - 20 + CH * 0.72 + 146]);
      const fx = stemR(h, r, 40) + 70; for (const sd of [-1, 1]) { const [px, py] = L(fx, sd * 100); S(flowerPot(), px, py, 0, 0, 0.84); S(bush(30, VC.leaf2, sd > 0 ? 0xf6d04a : 0xf08aa8, 70 + sd + Math.round(Math.abs(x)) % 5), px, py, 30, 0); Solid(V(px, py, 35), V(56, 56, 70), false); }
      if (lamp) { const lr = stemR(h, r, 200), [lx, ly] = L(lr + 26, 96), [bx, by] = L(lr + 8, 96); Box(V(bx, by, 228), V(30, 4, 4), VC.iron, false, false, yaw); lantern(lx, ly, 200, 0.66, 0xffc870); Lamp(V(lx + Math.cos(ya) * 30, ly + Math.sin(ya) * 30, 220), { r: 1, g: 0.76, b: 0.46 }, 1.8, 560, false); }
    };
    const glowIn = (x, y, h, r, yaw) => { const [k, b] = shroomGlow(h, r); Shape(k, b, V(x, y, 0), R(0, yaw, 0), 0xffffff, 1, true); };   // (NOTES 415) somebody is home
    COTS.forEach(([x, y, h, r, cap, yaw], i) => { glowIn(x, y, h, r, yaw); bodies.push([x, y, r * 2.3, h * 2]); S(shroomHouse(h, r, cap, i % 2 ? VC.cream2 : VC.cream, 10 + i), x, y, 0, yaw); stemBody(x, y, h, r); avoid.push([x, y, r * 1.5]); shroomExtras(x, y, h, r, yaw); });
    shroomExtras(SHOP[0], SHOP[1], 500, 310, 0, false); glowIn(SHOP[0], SHOP[1], 500, 310, 0);
    // ---- the burrows (NOTES 415): two homes dug into humps of turf across the brook, their round doors to the road; a bench by
    // the door, a letter box, a picket fence each side of the path, a few cabbages
    BURS.forEach(([x, y, R0, yaw, door, sd], i) => { const ya = (yaw * Math.PI) / 180, B = BUR(R0), at = (u, v) => [x + Math.cos(ya) * u - Math.sin(ya) * v, y + Math.sin(ya) * u + Math.cos(ya) * v];
      S(burrow(R0, door, sd), x, y, 0, yaw); { const [k, b] = burrowGlow(R0); Shape(k, b, V(x, y, 0), R(0, yaw, 0), 0xffffff, 1, true); }
      for (const [k, ht] of [[0.98, 0.3], [0.84, 0.62], [0.6, 0.86]]) for (const yw of [0, 45]) { const w = R0 * 2 * k, sh = yw ? 0 : 0; Solid(V(...at(-R0 * 0.14 + sh, 0), B.H * ht * 0.5), V(w * 0.8, w * (yw ? 0.42 : 0.9), B.H * ht), true, yaw + yw * 2); }
      avoid.push([x, y, R0 * 1.12]); bodies.push([x, y, R0, B.H + 200]); { const [cx, cy] = at(B.chim[0], B.chim[1] + 14); VSPOTS.smoke.push([cx, cy, B.chim[2] + 46]); }
      { const [a, b] = at(B.xf + 60, -B.win[0] - 6); S(gardenBench(150, VC.woodL, VC.woodD), a, b, 0, yaw + 90); Solid(V(a, b, 22), V(150, 44, 44), false, yaw + 90); }
      for (const s2 of [-1, 1]) { const [a, b] = at(B.xf + 190, s2 * 205); S(fence(260), a, b, 0, yaw + 90); Solid(V(a, b, 45), V(260, 12, 90), false, yaw + 90); const [c, d] = at(B.xf + 100, s2 * 322); S(fence(180), c, d, 0, yaw); Solid(V(c, d, 45), V(180, 12, 90), false, yaw); }
      { const [a, b] = at(B.xf + 222, 92); S(letterBox(door), a, b, 0, yaw); Solid(V(a, b, 65), V(26, 26, 130), false); }
      for (let k = 0; k < 6; k++) { const [a, b] = at(B.xf + 78 + (k % 2) * 62, 160 + Math.floor(k / 2) * 58); if (k % 3 === 2) S(pumpkin(32), a, b, 0, k * 50); else S(cabbage(24), a, b, 0, k * 50); } { const [a, b] = at(B.xf + 109, 218); Box(V(a, b, 1.6), V(150, 190, 3), 0x4a3424, false, false, yaw); }
      { const [a, b] = at(B.xf + 26, 120); lantern(a, b, 176, 0.7, 0xffc870); const [c, d] = at(B.xf + 14, 120); Box(V(c, d, 204), V(30, 4, 4), VC.iron, false, false, yaw); Lamp(V(...at(B.xf + 60, 100), 170), { r: 1, g: 0.76, b: 0.46 }, 1.8, 620, false); } avoid.push([...at(B.xf + 140, 0), 300]); });
    // the well, on the lawn before home
    { const [x, y] = [-345 * K, 830 * K]; S(wellFine(), x, y, 0, 20, 0.86); Solid(V(x, y, 52), V(204, 204, 104), true); avoid.push([x, y, 170]); patch(x, y, 330, 0x6a5a3a); }
    // roses over the lane to the grove and the lane to the range; caps lit along the lanes
    for (const [x, y, yaw, w] of spread([[395, 1318, 14, 270]])) { S(bower(w, 320, x > 0 ? 0xf08aa8 : 0xf6d04a), x, y, 0, yaw); const a = (yaw * Math.PI) / 180; for (const s2 of [-1, 1]) { const px = x - Math.sin(a) * s2 * w / 2, py = y + Math.cos(a) * s2 * w / 2; Solid(V(px, py, 110), V(74, 40, 220), false, yaw); avoid.push([px, py, 70]); } }
    const caps = (x, y, yaw, s2 = 1) => { if (pathDist(x, y) < 14) return; S(capLamp(), x, y, 0, yaw, s2); const [k, b] = capLampGlow(); Shape(k, b, V(x, y, 0), R(0, yaw, 0), 0xffffff, s2, true); avoid.push([x, y, 60]); };
    spread([[-225, 760, 0], [225, 1180, 0], [-225, 1420, 200], [-1240, 610, 90], [-1700, 860, 0], [885, -130, 0], [-245, -760, 0], [250, -900, 80], [-215, -2560, 0], [420, -2170, 30]]).forEach(([x, y, yw], i) => caps(x, y, yw, 0.72 + (i % 3) * 0.12));
    // low walls: along the brook either side of the bridge, and before the lawns by the square
    for (const [x, y, yaw, len] of [[-520, STREAM_Y + 470, 8, 340], [520, STREAM_Y + 470, -8, 340]]) { S(lowWall(len, Math.abs(Math.round(x / 10))), x, y, 0, yaw); Solid(V(x, y, 30), V(len, 40, 60), false, yaw); avoid.push([x, y, len * 0.5]); }
    // the south-west cottage: a woodpile against its north side with the chopping block, a vegetable bed and a bench
    { const [x, y] = COTS[0]; S(woodpile(200, 3, 3), x - 40, y + 300, 0, 0); Solid(V(x - 40, y + 300, 35), V(200, 60, 70), false); S(choppingBlock(), x - 300, y + 330, 0, 200); Solid(V(x - 300, y + 330, 25), V(56, 56, 50), false);
      S(gardenBench(160, VC.wood, VC.woodD), x + 300, y - 230, 0, 90); Solid(V(x + 300, y - 230, 22), V(44, 160, 44), false, 0); avoid.push([x + 300, y - 230, 100]);
      { const gx = x - 20, gy = y - 420; Box(V(gx, gy, 2), V(360, 160, 3), 0x4a3424, false, false); for (let c = 0; c < 4; c++) { S(cabbage(26), gx - 120 + c * 80, gy - 30, 0, c * 50); S(cabbage(22), gx - 80 + c * 80, gy + 40, 0, c * 70); } S(fence(380), gx, gy - 110, 0, 0); Solid(V(gx, gy - 110, 45), V(380, 12, 90), false); avoid.push([gx, gy, 230]); } }
    // the west cottage, at the end of its lane past the forge: a washing line to the north, a cart and sacks by the path
    { const [x, y] = COTS[1]; S(washLine(380, 2), x + 40, y + 520, 0, 10); for (const e of [-1, 1]) Solid(V(x + 40 + e * 187, y + 520 + e * 33, 100), V(14, 14, 200), false); avoid.push([x + 40, y + 520, 240]);
      S(cart(0, 2), x + 360, y - 330, 0, 160); Solid(V(x + 360, y - 330, 60), V(200, 120, 120), false, 160);
      for (const [u, v] of [[262, 236], [310, 262]]) { S(sack(26), x + u, y + v, 0, u); Solid(V(x + u, y + v, 25), V(50, 50, 50), false); } S(crate(64, 3), x + 226, y + 300, 0, 25); Solid(V(x + 226, y + 300, 27), V(64, 64, 54), false); }
    for (const [x, y, w, d, h, yaw] of [[HOME[0], HOME[1], 700, 560, 320, 0], [FORGE[0] - 46, FORGE[1], 600, 480, 300, 0]]) {
      const ya = (yaw * Math.PI) / 180, fx = w / 2 + 9; for (const sd of [-1, 1]) { const ly = sd * d * 0.3; Glow(V(x + Math.cos(ya) * fx - Math.sin(ya) * ly, y + Math.sin(ya) * fx + Math.cos(ya) * ly, h * 0.55), V(3, 80, 68), 0xffc870, 0, R(0, yaw, 0)); }
      const cx2 = -w * 0.25, cy2 = -d * 0.2; VSPOTS.smoke.push([x + cx2 * Math.cos(ya) - cy2 * Math.sin(ya), y + cx2 * Math.sin(ya) + cy2 * Math.cos(ya), h - 60 + h * 1.05 + 150]);
    }

    // ---- what a household keeps outside (NOTES 185): a letter box and a watering can by each cottage, hives and a
    // barrow by the kitchen garden, a bird house by home
    COTS.forEach(([x, y, , r, cap], i) => { S(letterBox(cap), x + r + 150, y + 190, 0, 0); Solid(V(x + r + 150, y + 190, 65), V(26, 26, 130), false); S(wateringCan(i ? 0x5a8a7a : 0x8a6a9a), x + r + 44, y + 158, 0, 140 + i * 60); avoid.push([x + r + 150, y + 190, 50]); });
    { const gx = HOME[0] - 800, gy = HOME[1] - 150;
      for (const [u, v, k] of [[-150, 320, 1], [-30, 345, 2]]) { S(beehive(k), gx + u, gy + v, 0, -90 + k * 20); Solid(V(gx + u, gy + v, 48), V(56, 56, 96), false); avoid.push([gx + u, gy + v, 70]); }
      S(wheelbarrow(1), gx + 360, gy + 120, 0, 100); Solid(V(gx + 360, gy + 120, 28), V(56, 120, 56), false, 10); avoid.push([gx + 360, gy + 120, 90]);
      S(wateringCan(0xb86a4a), gx + 350, gy - 60, 0, 40);
      S(birdHouse(0x3a6a9a, 230), HOME[0] + 330, HOME[1] - 385, 0, -50); Solid(V(HOME[0] + 330, HOME[1] - 385, 130), V(16, 16, 260), false); avoid.push([HOME[0] + 330, HOME[1] - 385, 50]); }

    // ---- the treehouse up the north-east giant: a ring deck round the trunk on joists and knee braces that run into the
    // bark, a railing open where the ladder comes up, a little cottage on it, lanterns hung from the rim
    { const [gx, gy, , gr] = GIANTS[2], z = 908, R0 = Math.round(gr * 0.9), R1 = gr * 2.0, GAP = 0.06;
      S(treeDeck(R0, R1, gr, LADDER_A, GAP), gx, gy, z, 0);
      { const a = Math.PI * 1.2, hx2 = gx + Math.cos(a) * (R0 + R1) / 2, hy2 = gy + Math.sin(a) * (R0 + R1) / 2; S(shroomHouse(260, 150, 0x6a8a3a, VC.cream2, 31), hx2, hy2, z, 200); }
      // the ladder: two rails from the ground to a handhold above the deck, rungs up to the deck's edge
      { const a = LADDER_A, ca = Math.cos(a), sa = Math.sin(a), lx = gx + ca * (R1 + 12), ly = gy + sa * (R1 + 12), top = z + 70;
        S(ropeLadder(top, 52), lx, ly, 0, (a * 180) / Math.PI);
        Solid(V(lx, ly, top / 2), V(30, 70, top), false, (a * 180) / Math.PI); avoid.push([lx, ly, 120]); }
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; hang(gx + Math.cos(a) * (R1 - 14), gy + Math.sin(a) * (R1 - 14), z - 30, z - 140); }
      // the deck's dressing (NOTES 186): bunting round the rail, a hoist with a basket of apples half way down, a spyglass, a barrel and crates by the door
      S(buntingRing(R1 - 10, 18, LADDER_A), gx, gy, z + 96, 0);
      { const a = Math.PI * 1.08, hx3 = gx + Math.cos(a) * (R1 - 24), hy3 = gy + Math.sin(a) * (R1 - 24); S(hoist(480, 110), hx3, hy3, z, (a * 180) / Math.PI); }
      { const a = Math.PI * 1.5, r = R1 - 90; S(spyglass(), gx + Math.cos(a) * r, gy + Math.sin(a) * r, z, (a * 180) / Math.PI); }
      { const a = Math.PI * 1.3, r = (R0 + R1) / 2 + 60, bx = gx + Math.cos(a) * r, by = gy + Math.sin(a) * r, [k, b] = barrel(0x6a4a2a, 0x2a2420); Shape(k, b, V(bx, by, z), R(0, 30, 0)); S(crate(56, 5), bx + 70, by - 40, z, 20); S(crate(44, 6), bx + 66, by - 36, z + 48, 50); } }

    // ---- the fishing jetty on the brook, below the Lucky Toadstool: a plank deck on posts out over the water, a ramp up to
    // it from the bank, a rowboat tied alongside, a bucket and a rod, a lantern on its end post
    { const jx = 1500 * K, y0 = streamY(jx) + 300, y1 = streamY(jx) - 20, top = 36, mid = (y0 + y1) / 2, L = y0 - y1;
      Ramp(V(jx, y0 + 90, 0), V(jx, y0, top), 130, VC.woodL); Box(V(jx, mid, top - 8), V(130, L, 16), VC.woodL, true, false);
      for (let k = 0; k < Math.round(L / 30); k++) Box(V(jx, y1 + 15 + k * 30, top + 0.6), V(134, 3, 1.4), VC.woodD, false, false);
      for (const sx of [-1, 1]) { for (let k = 0; k <= 2; k++) Cyl(V(jx + sx * 58, y1 + 10 + k * ((L - 20) / 2), top / 2 - 10), 14, top + 26, VC.woodD, false, false); Box(V(jx + sx * 64, mid, top + 4), V(8, L, 8), VC.wood, false, false); }
      Cyl(V(jx + 58, y1 + 10, top + 50), 12, 110, VC.woodD, false, false); Box(V(jx + 74, y1 + 10, top + 104), V(44, 4, 4), VC.iron, false, false); hang(jx + 90, y1 + 10, top + 103, top + 70);
      S(rowboat(300, 0x7a5a3a, 1), jx - 150, mid - 30, 12, 82); S(mooring(70, 22), jx - 58, y1 + 40, top + 1, 0);
      for (const sx of [-1, 1]) Solid(V(jx + sx * 64, mid, top + 30), V(10, L, 60), false);
      Solid(V(jx - 150, mid - 30, 40), V(90, 300, 80), false, 82 - 90);
      S(fishBucket(), jx + 30, y0 - 50, top + 1, 30); S(fishingRod(top), jx + 36, y1 + 120, top + 1, -90);
      avoid.push([jx, mid, 200], [jx - 150, mid - 30, 190]); }
    // ---- the welcome arch over the south road, just before the bridge, its board hung for whoever is coming in; the road runs
    // back into the dark of the wood where nobody goes
    { const y = WELCOME; S(welcomeArch(520, 430), 0, y, 0, 0); for (const s of [-1, 1]) Solid(V(s * 260, y, 230), V(80, 80, 460), true); avoid.push([0, y, 340]);
      VSPOTS.signs.push({ kind: 'wood', o: { style: 'welcome', text: 'Thimblewick', sub: 'mind the roots', w: 1000, h: 250, leaves: true, seed: 31 }, at: [0, y - 34, 318], face: [0, -1], h: 74 });
      for (const s of [-1, 1]) { lantern(s * 326, y, 346, 0.62, 0xffd27a); Lamp(V(s * 326, y, 350), { r: 1, g: 0.78, b: 0.45 }, 1.8, 700, false); }
      for (const s of [-1, 1]) for (let k = 0; k < 1; k++) { const px = s * 372, py = y + rr(-10, 20); S(bush(74 + k * 18, k % 2 ? VC.leaf : VC.leaf3, k === 1 ? 0xf6f0e0 : 0xf08aa8, 80 + k + s), px, py, 0, rr(0, 360)); Solid(V(px, py, 45), V(120, 120, 90), false); avoid.push([px, py, 100]); } }

    // ---- lantern posts along the roads, one every few hundred paces, alternating sides
    for (const [x, y] of spread([[235, -2480], [-215, 1130], [-1420, 860], [905, 300]])) post(x, y, 300, x < 0 ? -1 : 1);

    // ---- planting, by hand: shade plants round the giants' feet, thicket along the edge of the hollow, flowers along the
    // house fronts, a few drifts of wildflowers in the open meadows, tufts along the road verges
    // round each giant: ferns and caps in the gaps between its roots, moss
    for (const [x, y, , r, sd] of GIANTS) { for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + sd, d = r * (1.45 + (k % 3) * 0.3), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        if (k % 3 === 2) plant(px, py, 50, () => { const [kk, bb] = toadstoolCluster(1 + (k % 2) * 0.4, k % 4 === 2 ? 0x7ad8c4 : 0xc8392e, sd * 7 + k); Shape(kk, bb, V(px, py, 0), R(0, k * 40, 0)); });
        else plant(px, py, 70, () => { const [kk, bb] = fern(k % 2 ? 110 : 85, sd + k); Shape(kk, bb, V(px, py, 0), R(0, k * 53, 0)); }); } }
    // the thicket round the edge of the hollow, and young trees standing out of it
    { const line = (x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t + rr(-60, 60), y = y0 + (y1 - y0) * t + rr(-60, 60), r = rr(190, 280);
          if (!clear(x, y, r * 0.6) || GIANTS.some(([gx, gy, , gr]) => Math.hypot(x - gx, y - gy) < gr * 1.7)) continue;
          S(thicket(r, i + Math.round(x0)), x, y, 0, rr(0, 360)); Solid(V(x, y, r * 0.5), V(r * 1.4, r * 1.4, r), false); avoid.push([x, y, r * 0.9]);
          if (i % 3 === 1 && clear(x, y + 1, 0)) { const fir = rnd() < 0.4, h = fir ? rr(800, 1050) : rr(650, 900); S(tree(h, [VC.leaf3, VC.leaf, 0x3e6a2c][i % 3], 200 + i, fir ? 1 : 0), x + rr(-60, 60), y + rr(-60, 60), 0, rr(0, 360)); } } };
      line(-3100, -3375, -3100, 2625, 20); line(3300, -3125, 3300, 2375, 17); line(-2750, -3975, -438, -4050, 9); line(1000, -4050, 3000, -3975, 7); line(-2375, 2788, -1312, 2875, 5); line(1312, 2875, 2375, 2825, 5); line(1875, -2562, 3000, -2375, 5); }
    // flowers along the house fronts and either side of the doors
    const bed = (x, y, yaw, w, cols, n, seed0) => { const ya = (yaw * Math.PI) / 180; for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1) - 0.5) * w, px = x - Math.sin(ya) * t + rr(-10, 10), py = y + Math.cos(ya) * t + rr(-10, 10); S(flowerClump(i % 2 ? 34 : 42, cols[i % cols.length], cols[(i + 1) % cols.length], seed0 + i), px, py, 0, rr(0, 360)); } };
    bed(FORGE[0] - 340, FORGE[1] + 160, 0, 200, [0xf6d04a, 0xff8a4a], 3, 3);
    for (const [x, y, h, r, , yaw] of COTS) { const ya = (yaw * Math.PI) / 180, d = r * 1.12 / Math.cos(Math.PI / 8) + 46; for (const sd of [-1, 1]) { const a = ya + sd * 1.15; bed(x + Math.cos(a) * d, y + Math.sin(a) * d, yaw + sd * 66, 110, [0xf08aa8, 0xa070d0, 0xf6d04a], 3, Math.round(x / 10) + sd); } }
    bed(SHOP[0] + 280, SHOP[1] - 300, -30, 150, [0xff8a4a, 0xf6d04a], 3, 9); bed(SHOP[0] + 280, SHOP[1] + 300, 30, 150, [0xf08aa8, 0xa070d0], 3, 10);
    // drifts of wildflowers: one colour leading, another through it, in the open meadows
    for (const [x, y, r, c1, c2, n] of spread([[2150, -900, 240, 0xf6d04a, 0xffffff, 10], [-430, -2700, 190, 0xf08aa8, 0xffffff, 9], [560, -2560, 150, 0xffffff, 0xf6d04a, 8], [1750, 1650, 190, 0x6a9ae0, 0xffffff, 9], [-1900, 420, 200, 0xf08aa8, 0xffffff, 9], [-1950, -1150, 200, 0xf6d04a, 0xff8a4a, 9], [-560, 1950, 170, 0xffffff, 0xf08aa8, 8], [-420, 1180, 130, 0xf6d04a, 0xffffff, 8], [500, 1790, 150, 0xf08aa8, 0xffffff, 8], [-300, -860, 110, 0xffffff, 0xf08aa8, 6], [330, -870, 110, 0xf6d04a, 0xff8a4a, 6]])) {
      for (let i = 0; i < n; i++) { const a = rr(0, 6.28), d = r * Math.sqrt(rnd()), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (!clear(px, py, 10)) continue; if (i % 5 === 0) { const [k, b] = flower(70, c2, 0xf6c43a, i, 6); Shape(k, b, V(px, py, 0), R(0, rr(0, 360), 0), 0xffffff, rr(0.9, 1.2)); } else S(flowerClump(i % 2 ? 36 : 46, c1, c2, i), px, py, 0, rr(0, 360)); }
      for (let i = 0; i < 6; i++) { const a = rr(0, 6.28), d = r * Math.sqrt(rnd()) * 1.2, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (!clear(px, py, 10)) continue; const [k, b] = grassTuft(45, i); Shape(k, b, V(px, py, 0), R(0, rr(0, 360), 0)); } }
    // the road verges: tufts and the odd fern in clumps, thicker away from the square, none in front of a door
    for (const [pts, w] of PATHS) { for (let j = 1; j < pts.length; j++) { const [ax, ay] = pts[j - 1], [bx, by] = pts[j], L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L;
        for (let d = 60; d < L - 60; d += 110) { if (rnd() < 0.4) continue; const sd = rnd() < 0.5 ? -1 : 1, e = sd * (w / 2 + rr(14, 60)), px = ax + (bx - ax) * (d / L) + nx * e, py = ay + (by - ay) * (d / L) + ny * e; if (Math.hypot(px, py) < SQ + 120 || !clear(px, py, 8)) continue;
          for (let k = 0; k < 2 + (rnd() < 0.4 ? 1 : 0); k++) { const qx = px + rr(-26, 26), qy = py + rr(-26, 26), r2 = rnd(); if (r2 < 0.7) { const [kk, bb] = grassTuft(r2 < 0.35 ? 40 : 55, k + (d % 5)); Shape(kk, bb, V(qx, qy, 0), R(0, rr(0, 360), 0)); } else { const [kk, bb] = fern(65, k); Shape(kk, bb, V(qx, qy, 0), R(0, rr(0, 360), 0)); } } } } }
    // grass round the foot of every house and the counters, where nobody walks
    for (const [x, y, ax, ay, n] of [[SHOP[0], SHOP[1], 400, 400, 10], [FORGE[0], FORGE[1], 350, 290, 8], [HOME[0], HOME[1], 400, 330, 10], [COTS[0][0], COTS[0][1], 310, 310, 8], [COTS[1][0], COTS[1][1], 310, 310, 8]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rr(-0.2, 0.2), px = x + Math.cos(a) * ax, py = y + Math.sin(a) * ay; if (pathDist(px, py) < 20 || onStream(px, py) || !clear(px, py, 4)) continue; const [kk, bb] = grassTuft(50, i); Shape(kk, bb, V(px, py, 0), R(0, rr(0, 360), 0)); }
    // a few mossy logs lying where they fell, at the edges
    for (const [x, y, yaw, L] of spread([[-2200, 1700, 30, 300], [2350, -700, 80, 280], [-200, -3150, 10, 260], [2300, 1150, 150, 240]])) plant(x, y, 160, () => { const [k, b] = mossLog(L, Math.round(x)); Shape(k, b, V(x, y, 0), R(0, yaw, 0)); Solid(V(x, y, 30), V(L * 0.8, 60, 60), true, yaw); });

    // ---- the wood round the hollow: more giants' trunks and firs, fading into the haze
    for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2 + rr(-0.03, 0.03), d = rr(3000, 4500) * K, ca = Math.cos(a), sa = Math.sin(a), k = Math.max(Math.abs(ca), Math.abs(sa)), x = (ca / k) * d, y = (sa / k) * d;
      if (GIANTS.some(([gx, gy, , gr]) => Math.hypot(x - gx, y - gy) < (i % 4 === 0 ? 2300 : gr * 3.2)) || (x < RNG.x1 + 300 && x > RNG.x0 - 900 && y > RNG.y0 - 700 && y < RNG.y1 + 700)) { rr(0, 1); rr(0, 1); rr(0, 1); continue; }
      if (i % 4 === 0) S(giantTree(rr(4200, 5600), rr(380, 520), 10 + (i % 7), 0x3a6230), x, y, 0, rr(0, 360)); else { const fir = rnd() < 0.45, h = fir ? rr(1300, 1900) : rr(1100, 1600); S(tree(h, [VC.leaf3, 0x3e6a2c, VC.leaf][i % 3], i, fir ? 1 : 0), x, y, 0, rr(0, 360)); } }
    // ---- the far hills, a blue haze of ridges
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rr(-0.1, 0.1), d = rr(10000, 13000) * K; S(hill(rr(4000, 7000), rr(2500, 4000), rr(1600, 3200), [0x5a8a3e, 0x669644, 0x527a38][i % 3]), Math.cos(a) * d, Math.sin(a) * d, -400, (a * 180) / Math.PI); }
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3, d = rr(18000, 23000); S(hill(rr(7000, 10000), rr(3000, 5000), rr(3500, 6000), 0x6a8a98), Math.cos(a) * d, Math.sin(a) * d, -800, (a * 180) / Math.PI); }
    // ---- the limbs' lanterns over the high street, now that everything is in place: none where its rope or glass would
    // pass through a roof, a rock, a trunk or a root, and none crowded on another
    { const hung = [];
      for (const [px, py, top, z, col] of pend) {
        if (bodies.some(([bx, by, br, bt]) => Math.hypot(px - bx, py - by) < br + 40 && z - 50 < bt)) continue;
        if (rootPts.some(([rx, ry, rz, rad]) => Math.hypot(px - rx, py - ry) < rad + 45 && rz + rad > z - 60 && rz - rad < top - 40)) continue;
        if (hung.some(([hx2, hy2]) => Math.hypot(px - hx2, py - hy2) < 500)) continue;
        hung.push([px, py]); hang(px, py, top, z, col);
      } }
    // ---- the edge: nobody walks out of the hollow
    { const yc = (EDGE.s + GATE[1]) / 2, yl = GATE[1] - EDGE.s + 1600; Blocker(V(EDGE.e, yc, 1500), V(200, yl, 3000)); Blocker(V((EDGE.w + EDGE.e) / 2, EDGE.s, 1500), V(EDGE.e - EDGE.w + 400, 200, 3000)); for (const s of [-1, 1]) { const x0 = 850, x1 = s < 0 ? -EDGE.w : EDGE.e; Blocker(V(s * (x0 + x1) / 2, GATE[1] + 560, 1500), V(x1 - x0 + 200, 200, 3000)); Blocker(V(s * x0, GATE[1] + 410, 1500), V(160, 460, 3000)); }
      // (NOTES 323) the west edge has a gap where the road goes out to the Firing Range, and the range is walled on its three other sides
      const E = EDGE.w, lo = EDGE.s - 200, hi = GATE[1] + 700; Blocker(V(E, (lo + RNG.y0) / 2, 1500), V(200, RNG.y0 - lo, 3000)); Blocker(V(E, (RNG.y1 + hi) / 2, 1500), V(200, hi - RNG.y1, 3000));
      Blocker(V((RNG.x0 + E) / 2 - 100, RNG.y0 - 100, 1500), V(E - RNG.x0 + 200, 200, 3000)); Blocker(V((RNG.x0 + E) / 2 - 100, RNG.y1 + 100, 1500), V(E - RNG.x0 + 200, 200, 3000)); Blocker(V(RNG.x0 - 100, RNG.cy, 1500), V(200, RNG.y1 - RNG.y0 + 400, 3000)); }
  });
}
