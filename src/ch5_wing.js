// (NOTES 509) Chapter 5, the first map: under the wing. A valley of windmills, and a dragon's wing spread out over it like a tent (its shape: wingshape.js; what of it moves: wingworks.js).
//
// Local frame: x across (+x is on your left), y the way you go. In at the old kings' sluice before the hem (y -11,300), along the fingers' two curtains to her side at the far end.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp } from './terrain.js';
import { terraKit, cliff } from './terrakit.js';
import * as P from './props_pit.js';
import * as D from './props_dragon.js';
import * as C from './props_cistern.js';
import * as R1 from './props_reed.js';
import * as Y from './props_plot.js';
import * as G from './props_hoard.js';
import { rock } from './village_shapes.js';
import * as Q from './props_wing.js';
import * as B from './props_whole.js';
import { roof, HOLES, along } from './wingshape.js';

const { wv, pick } = P, DG = 57.2958;
export const HX = 5200, START = -11300, SIDE = 11250, POND = [3500, -1650, 880], OUT = [2950, 10900];
export const land = (x, y) => Math.abs(x) < HX - 40 && y > START && y < SIDE;
export const BROOK = new Line([[500, -14200], [500, -12700], [500, -12100], [700, -11300], [1700, -10500], [3300, -10250], [4800, -10650], [6200, -11400], [7600, -11900]], 3);
export const WAY = new Line([[500, -11700], [300, -10600], [700, -9000], [-500, -6600], [-1100, -4600], [-134, -2629], [700, -800], [1200, 1200], [1065, 3366], [400, 5400], [-1500, 7300], [-900, 9000], [1700, 10100], [2900, 10850], [3150, 12600]], 3);
function height(x, y) {
  let z = 95 * hills(x, y, 2600, 6) + 26 * nz(x, y, 900, 3) + 5 * nz(x, y, 260, 8);
  // up to the rocks on the left, to the finger and the arm on the right
  z += sst(HX - 100, HX + 3400, x) * (900 + 300 * hills(x, y, 1700, 4)) + sst(HX - 260, HX + 1750, -x) * lerp(1020, 1250, sst(-2000, 6000, y)) + sst(HX + 1750, HX + 4000, -x) * 900;
  // the bank you come out of
  z += sst(-11500, -12500, y) * 900 * (1 + 0.3 * hills(x, y, 1200, 2)) * Math.max(sst(640, 900, Math.abs(x - 500)), sst(-13900, -14300, y));
  { const b = BROOK.near(x, y), d = b.d; z = lerp(-64, z, y < -12200 ? sst(560, 640, d) : sst(150, 560, d)); }
  { const d = Math.hypot(x - POND[0], y - POND[1]) + 90 * nz(x, y, 420, 5); z = lerp(-70 + 0.00004 * d * d, z, sst(POND[2] - 160, POND[2] + 420, d)); }
  z = lerp(z, 0, (1 - sst(500, 1200, Math.hypot(x - 500, y + 11600))) * 0.9); return z;
}
function paint(q) {
  const g = q.g; q.all(0x6f8a4a); q.blots(420, 260, 900, [0x7a9450, 0x627c42, 0x8a9a5a, 0x587240], 0.34); q.blots(520, 80, 300, [0x86a058, 0x546e3a, 0x98985c, 0x6a8048], 0.30);
  // where people walked: from the bank to the mills and on
  q.stroke(WAY, 330, 0xa08a58, 0.55, { rag: 0.8 }); q.stroke(WAY, 170, 0xb59c68, 0.6, { rag: 0.9 });
  q.stroke(BROOK, 640, 0x8a8058, 0.7, { rag: 0.5 }); q.stroke(BROOK, 380, 0x5a5a44, 0.8, { rag: 0.3 }); q.blot(POND[0], POND[1], POND[2] + 330, 0x948a5e, 0.7, 1, 3, 0.25); q.blot(POND[0], POND[1], POND[2] + 60, 0x5c6048, 0.8, 1, 4, 0.2);
  // under the holes the grass has had the sun
  for (const [x, y, r] of HOLES) { q.blot(x - 500, y - 500, r * 2.1, 0x86a048, 0.45, 1, x, 0.35); q.blot(x - 500, y - 500, r * 1.2, 0x98ae52, 0.45, 1, y, 0.35); }
  for (const e of [-1, 1]) q.blots(80, 90, 300, [0x8c8468, 0x787058, 0x9a9274], 0.5, (x) => e * x > HX + 900); void g; void pick;
}
// what the rule turns, opens and lets fly (rules_wing.js): mills [x, y, yaw, kind, size]; kites on their reels [x, y, kind, how high]; pinwheels
export const MILLS = [[-4350, -7950, 58, 2, 1], [4350, -8750, -52, 1, 1], [2200, 300, -36, 0, 1.3], [-4300, 9250, 42, 2, 0.94], [4350, 5450, -34, 1, 1]];
export const SHOPAT = [-3900, 2350, 12], CLAW = [-3300, 6900], STUMP = [-4450, -1500];
export const REELS = [[-2650, 3050, 0, 1500], [-4000, 1000, 1, 1250], [3250, 1650, 2, 1650], [-900, 9900, 3, 1700], [900, 6300, 4, 1900], [2900, 9300, 5, 1500], [-3500, 8000, 0, 1350], [-3150, -6900, 5, 1500], [3300, -9500, 1, 1300], [-1100, -9300, 2, 1200], [-1900, 5700, 3, 1600], [1900, 4500, 1, 1450]];
const HOUSES = [[-3450, -9050, 40, 0], [-4650, -6350, 78, 1], [-2550, -8250, 24, 3], [4600, -9950, -60, 2], [4350, 1050, -62, 1], [3850, 2000, -30, 0], [-2300, 3650, 10, 3], [4450, -3300, -84, 3], [-4600, 6050, 70, 0], [-3350, 10450, 150, 2], [900, 10650, 170, 1], [4550, 8700, -66, 0]];
const WALLS = [[-3300, -5700, 620, 74], [-1500, -7600, 560, 8], [3000, -9150, 620, -24], [-3500, -2500, 520, 40], [1500, -4850, 560, 52], [3900, -300, 520, 10], [-600, 3000, 640, -8], [2500, 2350, 480, 24], [-2400, 6500, 520, 86], [1100, 9450, 600, 12], [3700, 6700, 520, 78], [-4500, 4900, 480, 12]];
export const PINS = [[-3080, -8700, 0], [-2960, -8820, 1], [-2230, -8650, 2], [4130, -10150, 1], [4180, -10320, 0], [4000, 1230, 2], [3920, 1080, 0], [3480, 1700, 1], [-2620, 3420, 2], [-1980, 3400, 0], [-3000, 2700, 1], [-3060, 2560, 0], [4120, -3500, 1], [-4230, 5830, 2], [-4220, 6000, 0], [-3020, 10200, 1], [640, 10280, 0], [1180, 10290, 2], [2020, 10130, 1], [4200, 8500, 2]];
export function buildWing(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 5000, height, paint, rock: 0x8f8a86, rock2: 0x6e6a6a, px: 9, pads: [[SHOPAT[0], SHOPAT[1], 1900, 1180, SHOPAT[2], null, 420], ...MILLS.map(([x, y, , , s]) => [x, y, 760 * s, 760 * s, 0, null, 360]), ...HOUSES.map(([x, y]) => [x, y, 860, 860, 0, null, 280])] }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 71), { S, put, glow, h, round, body, light, open } = K, at = (x, y, a, u, v) => { const c = Math.cos(a / DG), q = Math.sin(a / DG); return [x + u * c - v * q, y + u * q + v * c]; };
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  for (const e of [-1, 1]) M.Solid(V(e * (HX + 90), 0, 1800), V(180, 2 * hy + 2000, 5200), false); M.Solid(V(0, START - 170, 1600), V(2 * HX + 400, 200, 4400), false); M.Solid(V(0, SIDE + 190, 1600), V(2 * HX + 400, 200, 4400), false);
  // ---- hers: the arm, the finger along the hill; and all the rest of her across the far end (NOTES 514: props_whole.js): her side, the legs under it, the tail along the left ridge, the neck behind her and her head on her own back
  put(Q.arm(), 0, 0, 0); put(Q.lead(), 0, 0, 0); for (let i = 0; i < B.BODY; i++) put(B.side(i), 0, 0, 0); put(B.neck(), 0, 0, 0); put(B.tail(h), 0, 0, 0); put(B.hindleg(h), 0, 0, 0); put(B.foreleg(h), 0, 0, 0);
  B.BACK.forEach(([x, y, z, a, s], i) => { if (Math.abs(x + 2350) > 1250) put(D.spine(i), x, y, z, a, s); }); B.NSPINE.forEach(([x, y, z, a, s], i) => put(D.spine(i), x, y, z, a, s)); B.NBONE.forEach((q, i) => put(D.vertebra(i), ...q.p, q.yaw, q.s, R(0, q.yaw, -q.pitch)));
  { const [x, y, z, a, s, nose, side] = B.HEAD, r = R(side, a, -nose); put(D.skull(), x, y, z, a, s, r); put(D.jawbone(), x, y, z, a, s, r); } round(4100, SIDE + 580, 1040, 1500); round(5350, SIDE + 780, 900, 1500);
  // ---- the way in: the old kings' sluice, its gate still open, and the water it lets out
  { const y = START - 950, z = -40; put(C.sluiceBay(1500), 500, y, z, 180, 0.5); put(C.channel(3600), 500, y, z, 180, 0.5); for (const e of [-1, 1]) put(C.gateLeaf(), 500 + e * 575, y + 40, z, e > 0 ? 58 : 122, 0.5); }
  K.water(BROOK, 700, -34, [0x4a7a78, 0x5a8c86, 0xa8c4b0]); M.Shape('twater|wing', () => { const pos = [], col = [], idx = [], C1 = new THREE.Color(), n = 40; pos.push(0, 0, 0); C1.setHex(0x3f7470, THREE.NoColorSpace); col.push(C1.r, C1.g, C1.b); for (let j = 1; j <= 4; j++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = j / 4 * (POND[2] + 60) * (1 + 0.05 * Math.sin(a * 5)); pos.push(Math.cos(a) * r, Math.sin(a) * r, 0); C1.setHex(j === 4 ? 0x9cc0b0 : (i + j) % 3 ? 0x457c76 : 0x528a82, THREE.NoColorSpace); col.push(C1.r, C1.g, C1.b); } for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + (i + 1) % n); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = 1 + j * n + i, b = 1 + j * n + (i + 1) % n; idx.push(a, a + n, b + n, a, b + n, b); } return { pos, col, idx, kind: new Array(pos.length / 3).fill(2) }; }, V(POND[0], POND[1], -36));
  for (let i = 0; i < 16; i++) { const a = i * 0.41 + 0.25 * wv(i), r = POND[2] * (0.98 + 0.14 * wv(i * 3)), x = POND[0] + Math.cos(a) * r, y = POND[1] + Math.sin(a) * r; if (i % 5 !== 4) S(R1.cattail(380, i % 3), x, y, i * 70, 0.9 + 0.3 * wv(i)); if (i % 3 === 0) put(R1.lily(150, i % 3), POND[0] + Math.cos(a) * r * 0.62, POND[1] + Math.sin(a) * r * 0.62, -33, i * 50, 1.1); } put(R1.rowBoat(), POND[0] - 700, POND[1] - 420, -46, 60, 0.9);
  // ---- the mills (their sails: the rule's), the houses, the yard
  for (const [x, y, a, k, s] of MILLS) { const z = h(x, y); put(Q.mill(k), x, y, z, a, s); glow(Q.millGlow(k), x, y, z, a, s); round(x, y, 326 * s, 1150 * s, { foot: 0 }); const [lx, ly] = at(x, y, a, 0, -760 * s); light(lx, ly, z + 190, 0xffb868, 760, 0.34, 4600); }
  for (const [x, y, a, k] of HOUSES) { const z = h(x, y) - 6; put(Q.house(k), x, y, z, a); glow(Q.houseGlow(k), x, y, z, a); round(x, y, 292, 620); }
  { const [x, y, a] = SHOPAT, z = h(x, y); put(Q.shop(), x, y, z, a); for (const u of [-780, -260, 260, 780]) for (const v of [-390, 390]) { const [px, py] = at(x, y, a, u, v); round(px, py, 48, 440); } for (const [u, v, l, d, q] of [[-420, 150, 500, 156, 110], [440, 310, 600, 156, 110], [-400, 310, 620, 100, 230]]) { const [px, py] = at(x, y, a, u, v); body(px, py, l, d, q, a); } M.Solid(V(x, y, z + 560), V(1720, 1000, 60), false, a); light(x, y, z + 330, 0xffc070, 1100, 0.4, 5200); }
  // ---- the mill a finger came down on
  { const [x, y] = STUMP; S(Q.stump(), x, y, 64); round(x, y, 318, 520); S(Q.fallenHat(0), x + 760, y - 520, 30, 1.1); for (const [u, v, w, d, q] of [[100, 140, 430, 270, 330], [140, -170, 220, 400, 300]]) { const [px, py] = at(x + 760, y - 520, 30, u * 1.1, v * 1.1); body(px, py, w * 1.1, d * 1.1, q, 30); } S(Q.wreckSail(), x + 820, y + 420, 80); }
  for (const [x, y, L, a] of WALLS) { S(Q.drywall(L, Math.round(L + a) % 4), x, y, a); body(x, y, L, 50, 84, a); }
  for (const [x, y, k] of REELS) { S(Q.reel(k), x, y, k * 55 + 20); body(x, y, 170, 190, 170, k * 55 + 20); } S(Q.cart(), 1050, -10350, 205); body(1050, -10350, 400, 230, 190, 205); body(1050, -10350, 40, 40, 360, 0);
  for (const [i, [x, y]] of [[-1900, -5100], [-2500, -4700], [-2150, -4150], [1300, -7700], [2100, -8250], [-1700, 1100], [-1100, 1500], [-300, 1200], [2500, 7000], [3000, 7600], [-700, 8300], [-200, 7700], [2900, -2600]].entries()) { S(Q.hay(i), x, y, i * 80, 1 + 0.14 * wv(i)); round(x, y, 122, 230); }
  for (const [x, y] of PINS) S(Q.pinStick(), x, y, 0, 1);
  // ---- what she shed when she came down, and the mould that came with her
  for (const [i, [x, y, s]] of [[1500, -9700, 1], [-700, -7900, 0.9], [2900, -6700, 1.1], [-3300, -400, 1.2], [-700, -1000, 0.9], [1000, -3000, 0.8], [2000, -4300, 1.1], [-3700, 3900, 0.9], [700, 2300, 0.9], [-1500, 8900, 1.3], [-2600, 9800, 1.1], [1800, 8700, 1.2], [300, 9900, 1], [3900, 9900, 1.3], [2900, 6000, 0.9], [-200, 5000, 1], [-4700, 10500, 1.4]].entries()) { S(Q.shed(i), x, y, i * 137, s); round(x, y, 118 * s, 270 * s); }
  for (const [i, [x, y, r]] of [[-900, -10700, 150], [2300, -9900, 190], [-4500, -9900, 260], [-3900, -4700, 210], [100, -5900, 170], [3700, -6600, 220], [4800, -5000, 260], [-4750, 300, 260], [1100, -1500, 180], [4700, 200, 220], [-1700, 3000, 170], [-2700, 7300, 230], [-3900, 6500, 200], [-4700, 7700, 260], [1300, 5300, 170], [4600, 7300, 240], [-600, 10800, 230], [-2350, 10950, 200]].entries()) { S(i % 3 === 1 ? Y.pins(i, r) : Y.bloom(i, r), x, y, i * 61, 1, -14); if (i % 3 === 1) round(x, y, r * 0.74, r * 2); }
  // ---- what has rolled out from under her, where the way goes on: coins, and more coins
  for (const [i, [x, y, s]] of [[2520, 10760, 1], [3300, 10560, 0.9], [2900, 10400, 0.7], [2050, 11000, 1.1], [3180, 11080, 1.1], [2350, 10160, 0.5]].entries()) S(G.scatterCoins(i), x, y, i * 97, s, 2); S(G.gems(1), 3420, 10900, 40, 0.7, 2); S(G.gems(0), 2620, 11090, 160, 0.6, 2);
  // ---- poplars along the hills. Under the wing their heads are pressed over; where a finger lies they are broken
  for (const [i, [x, y, b]] of [[-2500, -10900, 0], [-3300, -11050, 0], [2300, -11000, 0], [3100, -10900, 0], [3900, -11000, 0], [-4950, -10300, 1], [-5000, -9100, 2], [5000, -9900, 0], [5000, -6500, 0], [5000, -5700, 0], [-5000, -4300, 2], [-5000, -3300, 0], [4950, -2300, 0], [5000, -1300, 0], [-5000, 300, 0], [4950, 2900, 0], [5000, 3900, 0], [-5000, 3500, 0], [-5000, 5000, 0], [5000, 6700, 0], [5000, 7600, 0], [-5000, 8300, 0], [5000, 10100, 2], [-5000, 11000, 0]].entries()) { S(Q.poplar(i, b), x, y, i * 97 + (b === 1 ? (x > 0 ? 180 : 0) : 0), 0.9 + 0.2 * wv(i)); round(x, y, 64, 700); }
  for (const [i, [x, y]] of [[-6300, -8200], [-7100, -4600], [-6100, 900], [-6500, 7600], [-7400, 10300], [6300, -7600], [6900, -4100], [6200, -600], [7300, 2600], [6500, 5600], [7600, 8300], [6700, 9100], [7900, -9900], [-7700, -11300]].entries()) S(Q.poplar(i + 1, 0), x, y, i * 71, 1.1);
  // stones
  K.scatter(46, [-HX + 200, START + 500, HX - 200, SIDE - 300], 620, (x, y) => open(x, y, 260) && WAY.near(x, y).d > 420 && Math.hypot(x - POND[0], y - POND[1]) > POND[2] + 300 && BROOK.near(x, y).d > 420, (x, y, i) => { const r = 44 + 60 * wv(i * 3); S(rock(r, i), x, y, i * 83); if (r > 74) round(x, y, r * 0.92, r * 1.1); });
  K.scatter(40, [-HX - 2600, START - 800, HX + 2600, SIDE + 200], 700, (x, y) => Math.abs(x) > HX + 420, (x, y, i) => S(rock(90 + 170 * wv(i * 3), i), x, y, i * 83));
  // the hem's shadow side: rags of skin that came off and lie about
  // ---- a long way off: the mountains round the dale. What is behind her is her own back
  for (const [i, [x, y, a, s]] of [[-13800, -9000, -90, 1.2], [-14600, -1500, -84, 1.35], [-13600, 6500, -96, 1.15], [13800, -10500, 90, 1.2], [15200, -3800, 86, 1.4], [14600, 4400, 94, 1.25], [14200, 12200, 110, 1.3], [-6500, -17600, 4, 1.15], [1500, -18600, -4, 1.3], [9000, -17400, 8, 1.1], [8600, 19400, 176, 1.3], [-2200, 20800, 182, 1.5], [-12200, 18200, 200, 1.35]].entries()) put(Q.peak(i), x, y, 420, a, s);
  const spots = { spawn: [500, -10950], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-1700, 10350], bench: [-300, 10350], benchYaw: 180, chest: [-1700, 10350], chestYaw: 180, ammo: [-900, -10200], ammoYaw: 150, ammoMore: [[-2600, -2300, 60], [2700, 5050, -40]], ammo2: [3300, 900, 60], press: [1650, 10950], pressYaw: 90 };
  void R; void roof; void along; void cliff; return { terrain: T, spots, noSector: true, keep: [[500, -10950, 700]], turf: { flowers: 0.03, tall: 24 } };
}
// what comes down under it, slow as snow: the dust of its skin and the spores; outside, nothing but a few seeds
export function wingAir(g, dt, A) {
  const c = g.camera.position, st = (wingAir.st ||= { d: 0 }), rnd = (a, b) => a + Math.random() * (b - a), in_ = roof(c.x - A.c[0], c.z - A.c[1]) !== null, up = g.descent && g.descent.rule && g.descent.rule.day > 0.5;
  st.d += dt * (in_ && !up ? 34 : 9); while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2300 * Math.sqrt(Math.random()), s = rnd(3.5, 8), b = Math.random() < 0.45; g.fx.add({ pos: new THREE.Vector3(c.x + Math.cos(a) * r, c.y + rnd(100, 900), c.z + Math.sin(a) * r), vel: new THREE.Vector3(rnd(-60, 60), rnd(-90, -34), rnd(-60, 60)), drag: 0.01, life: rnd(5, 9), size0: s, size1: s, c0: b ? [0.62, 0.80, 1, 0.85] : [1, 0.94, 0.72, 0.8], c1: b ? [0.62, 0.80, 1, 0] : [1, 0.94, 0.72, 0], fadeIn: 1, fadeOut: 1.4, tex: 'FX_Disc', kind: 'fx', glow: 0.7 }); }
}
void pick; void lerp;
