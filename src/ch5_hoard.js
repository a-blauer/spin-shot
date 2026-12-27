// (NOTES 507) Chapter 5, the second map: the dragon's hoard. She came home to it to die, and lay down round it: in at the tail, along her side, under her paw, to
// the wound in her belly. Everything on the ground is coins (render.js LX_COINS); what stands in them was made for giants. Evening sun.
//
// Local frame: x across, y the way you go; her side is on the right (-x), the wall of the crater on the left, her belly at the far end.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp } from './terrain.js';
import { terraKit, cliff } from './terrakit.js';
import * as P from './props_pit.js';
import * as Y from './props_plot.js';
import * as H from './props_hoard.js';
import * as D from './props_dragon.js';
import * as B from './props_whole.js';

const { wv, pick } = P, DG = 57.2958;
export const HX = 5400, GATE = -9900, TAIL = -3200, PAW = 2800, SIDE = 9500, Z = [0, 170, 330], GAP = 1700, ARCH = 1950;   // GAP: half the way under her paw; ARCH: half of what lifts of her tail
export const RIM = { x: -2700, y: -7250 };   // where the king sits when you come in
// the rings that stand in the gold: [x, y, turn, part]. The six of the last part are his to throw; the sceptre is among them
export const HOOPS = [[0, -7800, 0, 0], [2700, -6100, 55, 0], [-300, -4700, -12, 0], [600, -1700, 20, 1], [1650, 1150, 24, 1], [-2700, 4500, 0, 2], [2700, 4500, 0, 2], [0, 4950, 0, 2], [0, 6750, 0, 2], [-2700, 7250, 0, 2], [2700, 7250, 0, 2]], PEG = [0, 5850];
// what you ride: [x, y, which stone, part]
export const BALLS = [[620, -8750, 0, 0], [3500, -7400, 2, 0], [-1500, -5200, 1, 0], [1700, -4500, 3, 0], [-300, -2100, 1, 1], [3900, -1500, 0, 1], [-250, 1250, 3, 1], [-4300, 500, 2, 1], [-1300, 3900, 0, 2], [3900, 5300, 1, 2], [-3900, 6000, 3, 2], [1500, 7500, 2, 2]];
// chests that are not chests: [x, y, turn, part]
export const MIMICS = [[4350, -5750, -62, 0], [-4250, -900, 78, 1], [3950, 700, -96, 1]];
// where the eggs lay; one of them is whole
export const NEST = [2950, 8250];
// thieves, all gold: [x, y, turn, how they stand, which gnome, size]. Turn 180 looks to where you come in
export const THIEVES = [[1050, -9150, 172, 0, 1], [3050, -8650, 150, 3, 4], [-1750, -7900, 120, 2, 2], [-1650, 350, 60, 1, 5], [3300, -1300, -140, 0, 3], [-4500, 2050, 100, 3, 0], [2350, 8080, -70, 1, 6]];
export const BUMPS = [];
export const land = (x, y) => (Math.abs(x) < 640 && y > GATE - 900 && y < GATE + 200) || (Math.abs(x) < HX - 60 && y > GATE + 90 && y < SIDE - 120) || (Math.abs(x) < 420 && y >= SIDE - 120 && y < SIDE + 240);
function height(x, y) {
  const a = Math.abs(x), flat = 1 - 0.7 * sst(3000, 4200, y); let z = (135 * hills(x, y, 2500, 4) + 40 * nz(x, y, 1000, 9)) * flat + 3 * nz(x, y, 260, 3);
  z += (Z[1] - Z[0]) * sst(TAIL + 100, TAIL + 1100, y) + (Z[2] - Z[1]) * sst(PAW + 100, PAW + 1000, y);
  // before the way in, and at the wound: level
  z = lerp(z, 0, (1 - sst(GATE + 100, GATE + 900, y)) * (1 - sst(700, 1500, a))); z = lerp(z, Z[2], sst(SIDE - 1500, SIDE - 500, y) * (1 - sst(700, 1700, a)));
  // on the left the hoard goes up to the rock; on the right it has drifted against her
  z += sst(HX - 200, HX + 2300, x) * (900 + 260 * hills(x, y, 1500, 8)) + sst(HX + 2300, HX + 4600, x) * 700 + sst(HX - 500, HX + 400, -x) * 150;
  // the outside
  z += sst(GATE - 800, GATE - 2400, y) * 120 * (1 + hills(x, y, 1500, 6)) + sst(GATE + 200, GATE - 1000, y) * sst(900, 2300, a) * 700;
  // the ridge her paw lies on, either side of the way through
  { const k = sst(GAP - 60, GAP + 620, a), d = Math.abs(y - PAW - 40); z += k * 560 * (1 - sst(260, 900, d)); }
  return z;
}
export const WAY = new Line([[0, -10800], [0, -9500], [160, -8200], [420, -6800], [260, -5400], [0, -4000], [0, -3000], [-150, -1500], [200, 0], [150, 1500], [0, 2900], [0, 4000], [-420, 5400], [300, 6900], [0, 7900], [0, 9400]], 3);
function paint(Q) {
  const g = Q.g; Q.all(0xd89c36);
  Q.blots(420, 300, 1100, [0xe8b044, 0xc88a2c, 0xf0bc50, 0xb87c28], 0.32); Q.blots(520, 90, 360, [0xf4c658, 0xc4862c, 0xe2a63c, 0xa86e24], 0.30);
  // slides of it, down the slopes; darker where it lies deep
  Q.blots(150, 60, 190, [0xffd46a, 0x9c6420], 0.34); Q.stroke(WAY, 560, 0xb27a2c, 0.20, { rag: 0.7 }); Q.stroke(WAY, 220, 0xa06c28, 0.22, { rag: 0.9 });
  // under what lies on it: shade, and the old earth
  Q.blot(0, TAIL, 900, 0x7c5426, 0.3, 0.4, 3, 0.2); for (const e of [-1, 1]) Q.blots(90, 80, 260, [0x7a5a30, 0x8c6a38, 0x6a5030], 0.5, (x) => e * x > HX + 1500);
  // outside the crater there is only stone
  g.fillStyle = '#8a7a5c'; g.fillRect(-9000, GATE - 5000, 18000, 4300); Q.blots(160, 120, 420, [0x7c6c50, 0x9a8a68, 0x6e6248], 0.6, null, [-7000, GATE - 4000, 7000, GATE - 500]); Q.blots(70, 60, 260, [0xd89c36, 0xe8b044], 0.7, null, [-1500, GATE - 1100, 1500, GATE - 200]);
  // what grows on it: pale, and blue in the middle
  for (const [x, y, r] of [[-4700, -4300, 520], [4800, -3900, 460], [-4900, 1900, 420], [4700, 3500, 480], [-4600, 8600, 620], [4600, 8800, 560], [0, SIDE - 150, 760], [-5000, -8800, 420]]) { Q.blot(x, y, r, 0xb9c4c0, 0.75, 1, x, 0.3); Q.blot(x, y, r * 0.66, 0x86a4ae, 0.7, 1, y, 0.3); Q.blot(x, y, r * 0.3, 0x5f8496, 0.6, 1, r, 0.3); }
}

export function buildHoard(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 5400, height, paint, rock: 0xa87432, rock2: 0x7c5426, px: 9, coins: true, pads: [] }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  // what stands in the way of a ball, as it is put there (balls.js): a round thing, or a box that is turned
  BUMPS.length = 0; const K = terraKit(M, T, O, 911), { S, put, glow, light, h } = K, bump = (x, y, w, d, yaw = 0) => BUMPS.push({ x, y, w: w / 2, d: d / 2, c: Math.cos(yaw / DG), s: Math.sin(yaw / DG) }), body = (x, y, w, d, hh, yaw = 0, o = {}) => { if (hh > 70 && !(o.z > h(x, y) + 170)) bump(x, y, w, d, yaw); K.body(x, y, w, d, hh, yaw, o); }, round = (x, y, r, hh, o = {}) => { if (hh > 70 && !(o.z > h(x, y) + 170)) BUMPS.push({ x, y, r }); K.round(x, y, r, hh, o); };
  const stackAt = (x, y, n, k) => { put(H.stack(n, k), x, y, h(x, y) - 10, k * 40 + x); round(x, y, 156, n * 46 - 10); };
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }

  // tip: a thing leaning, `a` over toward its own back (+y), `b` toward its own right (+x); in(x, y, z): its middle on the ground z deep
  const tip = (p, x, y, yaw, a, b, dz = 0, s = 1) => put(p, x, y, h(x, y) + dz, yaw, s, R(-b, yaw, a)), RED_ = 0xff6a2a;

  // ================================================================ round it
  M.Solid(V(HX + 90, 0, 1800), V(160, 2 * hy, 5200), false, 0, false); M.Solid(V(-HX - 60, 0, 1800), V(160, 2 * hy, 5200), false);
  // her side, from the tail on, with what stands along her back; the other wing folded over it; the haunch before that, and the shoulder in the corner
  for (let i = 0; i < 7; i++) { const y = -1750 + i * D.FL, z = [-1.5, -0.75, 0, 0.75, 1.5].reduce((q, k) => q + h(-HX - 200, y + k * D.FL) / 5, 0); /* (NOTES 514) evenly, so that one length of her goes on into the next */ put(D.flank(i), -HX - 560, y, z - 170, 90); for (const [e, q] of [[-420, 0], [430, 2]]) put(D.spine(i * 2 + q), -HX - 560 - 1560, y + e, z + 2330, 90, 0.9); }
  put(D.wingFold(), -HX - 560, 3000, h(-HX - 200, 3350) - 170, 90); put(D.haunch(1), -HX - 1900, SIDE + 1500, Z[2] - 300, 40, 0.98);
  // where her side begins: the rump, the root of the tail, the hind leg stretched out past it (NOTES 514); and at the other end of her breast the neck, as far as there is hide on it
  { const g0 = h(-HX - 100, -2900) - 60; put(B.rump(g0), 0, 0, 0); put(B.tailRoot(h(-4700, -3200) - 40), 0, 0, 0); put(B.hind(h), 0, 0, 0); put(B.nape(h), 0, 0, 0); for (const [u, v, z] of [[-620, 320, 2520], [-480, -640, 2560], [-180, -1500, 2230]]) put(D.spine(u & 3), B.RUMP[0] + 420 + u * 0.4, B.RUMP[1] + v, g0 + z - 20, 100, 0.95); }
  // her belly, across the far end, torn in the middle; and her neck, what is left of it, round to the skull
  for (const i of [-1, 0, 1]) put(D.belly(i), 0, SIDE + 560, Z[2] - 170, 0);
  for (const e of [-1, 1]) M.Solid(V(e * (HX / 2 + 380), SIDE + 380, 1900), V(HX, 500, 4200), false); M.Solid(V(0, SIDE + 380, Z[2] + D.WH + 700), V(900, 500, 1500), false); light(0, SIDE - 60, Z[2] + 420, RED_, 1500, 0.5);
  { const N = new Line([[6100, 11200], [7600, 10700], [8700, 9500], [9000, 8000], [8700, 6500], [8250, 5150]], 3), n = Math.round(N.L / 560); for (let i = 0; i < n; i++) { const [x, y, ux, uy] = N.at((i + 0.5) / n * N.L); put(D.vertebra(i), x, y, h(x, y) + 330 + 260 * Math.sin((i + 0.5) / n * Math.PI), Math.atan2(uy, ux) * DG - 90 + 180, 1.3 - 0.1 * i / n); }
    const [x, y, a, s] = SKULL, z = h(x - 300, y - 500) - 60; put(D.skull(), x, y, z + 150, a, s, R(0, a, 3)); put(D.jawbone(), x, y, z + 60, a, s, R(0, a, -5)); }
  // the ridge under her paw, the arm that lies on it (hoardworks.js), and on the other side a ship
  for (const e of [-1, 1]) M.Solid(V(e * (GAP + 420 + (HX - GAP) / 2), PAW + 40, 1400), V(HX - GAP, 1300, 3400), true); put(H.ship(), 3980, PAW + 120, h(3980, PAW + 40) - 230, 4, 1, R(0, 4, 5));
  // the rock behind the hoard, and either side of the way in
  for (let i = 0; i < 9; i++) { const x = HX + 4350 + 260 * wv(i), y = -10300 + i * 2800, z = Math.min(h(x, y - 1300), h(x, y), h(x, y + 1300), h(x - 300, y)) - 120, H_ = (1500 + 1000 * wv(i * 3 + 1)) / 2.1; put(cliff(1430, H_, i, RCK, null), x, y, z, 90, 2.1); } for (let i = 0; i < 2; i++) K.face(2300, 1900, i + 11, -HX - 760, -8900 - i * 2100, -90, 1500 + 300 * i, RCK, null);
  for (const e of [-1, 1]) { K.face(2500, 1900, e + 14, e * 2150, GATE - 330, e * 14, 1500, RCK, null); K.face(2700, 2300, e + 17, e * 4500, GATE - 160, e * -6, 1900, RCK, null); K.face(1500, 1500, e + 20, e * 900, GATE - 1150, e * 78, 1300, RCK, null); M.Solid(V(e * (HX / 2 + 760), GATE - 420, 1600), V(HX - 80, 1240, 4200), false); M.Solid(V(e * 860, GATE - 1100, 1600), V(260, 1600, 4200), false); }
  M.Solid(V(0, GATE - 1450, 1600), V(2200, 200, 4200), false); put(D.skinDoor(), 0, GATE - 1330, h(0, GATE - 1330) - 40, 180);

  // ================================================================ what she had. Outside her tail: the robbers' camp, the king's corner, a helmet, a sword or two
  { const x = 2950, y = -9150; put(H.tent(), x + 700, y - 60, h(x + 700, y - 60) + 4, 200, 1.15); body(x + 700, y - 60, 330, 420, 260, 200); put(H.barrow(), x - 260, y + 130, h(x - 260, y + 130), 140, 1.15); round(x - 260, y + 130, 90, 150); for (const [u, v, k, o] of [[240, 330, 0, 1], [90, 420, 1, 0], [370, 440, 2, 0], [-560, 420, 1, 1]]) { S(H.sack(k, o), x + u, y + v, u, 1.15); round(x + u, y + v, 56, 110); } const L = H.lantern(), z = h(x + 260, y - 40); put(L[0], x + 260, y - 40, z, 20, 1.2); glow(L[1], x + 260, y - 40, z, 20, 1.2); light(x + 260, y - 40, z + 90, 0xffb050, 900, 0.4); tip(H.pick_(), x + 480, y + 120, 60, 22, 0, -4, 1.1); put(H.ropeLadder(1500), 1500, GATE - 40, h(1500, GATE - 40), 180, 1.1); }
  tip(H.helm(), HX + 1300, -6650, -78, -7, -9, -230, 1.08); tip(H.sword(0), 4780, -4550, -30, 17, 6, -560); round(4780, -4550, 205, 2600); tip(H.sword(1), HX + 1900, -9000, 24, -14, 12, -620, 1.1); tip(H.sword(2), HX + 2300, -4300, -50, 10, -16, -520, 1.15);
  tip(H.goblet(1), 4600, -8250, 50, 84, 0, 250); body(4600 - 330, -8250 + 280, 1050, 560, 520, -40); tip(H.jar(0), -4650, -9000, -30, 82, 0, 230); body(-4650, -8720, 900, 520, 420, 62);
  // behind the king: candlesticks, cups, his guard of coins
  put(H.candelabra(0), RIM.x - 900, RIM.y - 620, h(RIM.x - 900, RIM.y - 620) - 60, 30, 0.95); round(RIM.x - 900, RIM.y - 620, 230, 900); tip(H.candelabra(1), RIM.x - 760, RIM.y + 760, -20, -7, 5, -70, 0.9); round(RIM.x - 760, RIM.y + 760, 230, 900); put(H.goblet(0), RIM.x - 1500, RIM.y + 60, h(RIM.x - 1500, RIM.y + 60) - 90, 40, 0.92); round(RIM.x - 1500, RIM.y + 60, 300, 820);
  for (const [u, v, n, k] of [[-420, -900, 6, 0], [-80, -820, 3, 1], [-500, 420, 4, 2], [-330, 760, 7, 3], [60, 800, 2, 0]]) stackAt(RIM.x + u, RIM.y + v, n, k);
  round(-5320, -5380, 150, 400); round(-3250, -6480, 190, 500); round(-3360, -8010, 130, 500); round(-4640, -4490, 115, 260);   // no nooks
  put(H.pearls('a', new Line([[-5000, -7300], [-4500, -6900], [-4700, -6350], [-4100, -6000], [-3500, -6250]], 3)), 0, 0, 0); 
  tip(H.shieldBig(0), -4750, -5050, 40, -34, 8, 330); body(-4750, -5050, 1150, 520, 700, 40); tip(H.shieldBoss(), -4750, -5050, 40, -34, 8, 330); stackAt(1900, -7100, 3, 1); stackAt(-900, -5900, 5, 2); stackAt(2050, -5100, 2, 3); stackAt(4900, -6900, 8, 0);

  // ================================================================ in the bend of her: a crown to walk round, a harp, a looking glass
  tip(H.crownBig(0), -2950, -350, 20, 5, -4, -30); round(-2950, -350, 650, 640); tip(H.harp(), 4750, -2050, -64, -8, 0, -60, 1.1); round(4750, -2050, 430, 1200); tip(H.mirror(), HX + 820, 1500, -76, -9, 0, 20, 1.1); tip(H.candelabra(1), 4950, -350, -40, 9, 12, -90); round(4950, -350, 260, 1000); put(H.goblet(0), 4700, 1750, h(4700, 1750) - 80, 0); round(4700, 1750, 300, 860); tip(H.goblet(2), -4900, 1450, 120, 78, 0, 230, 0.9); body(-4900, 1450, 560, 900, 480, 120);
  tip(H.shieldBig(1), -5000, -2050, 78, -24, 0, 420, 1.1); body(-5000, -2050, 420, 1250, 900, 0); tip(H.shieldBoss(), -5000, -2050, 78, -24, 0, 420, 1.1); tip(H.jar(1), HX + 380, -2900, -40, 20, 16, -60); tip(H.jar(2), 5050, 250, 30, 12, 6, -60, 0.85); round(5050, 250, 240, 600);
  for (const [x, y, n, k] of [[1700, -650, 4, 0], [2000, -480, 2, 1], [-900, -1500, 3, 2], [-600, 900, 5, 3], [2700, 1350, 3, 1], [-4900, 250, 6, 0], [-3300, 1250, 2, 2]]) stackAt(x, y, n, k); put(H.pearls('b', new Line([[3000, -2550], [3500, -2300], [4000, -2500], [4300, -2250]], 3)), 0, 0, -16);

  // ================================================================ under her paw: the nest, and round the edge what was nearest to her
  round(NEST[0] + 80, NEST[1] + 40, 640, 330);
  for (const [u, v, k, a, t] of [[-420, 330, 1, 20, 0], [430, 260, 3, 80, 16], [380, -330, 0, 140, -38], [-60, 560, 2, 200, 9], [-520, -260, 3, 260, 62], [760, -40, 1, 300, 0]]) { tip(D.eggShell(k), NEST[0] + u, NEST[1] + v, a, t, 0, -48 + Math.abs(t)); round(NEST[0] + u, NEST[1] + v, 170, 260); } for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; S(H.gems(i), NEST[0] + 860 * Math.cos(a), NEST[1] + 700 * Math.sin(a), i * 50, 1.3); }
  tip(H.sword(1), -4950, 3900, 40, 12, -9, -540); round(-4950, 3900, 170, 2600); tip(H.sword(0), HX + 700, 7300, -50, 15, 10, -560, 1.05); tip(H.goblet(1), -4850, 7700, 100, 12, 8, -80); round(-4850, 7700, 300, 860); tip(H.crownBig(1), HX + 1300, 5700, -30, 24, -12, 60, 1.05); tip(H.jar(0), 4900, 6400, -20, 80, 0, 186); body(4900 - 90, 6650, 520, 900, 420, -20); put(H.candelabra(0), -5000, 5600, h(-5000, 5600) - 70, 70, 0.95); round(-5000, 5600, 240, 900); tip(H.shieldBig(2), 5000, 4150, -70, -26, 0, 400); body(5000, 4150, 420, 1150, 800, 0); tip(H.shieldBoss(), 5000, 4150, -70, -26, 0, 400);
  for (const [x, y, n, k] of [[-4700, 8900, 7, 0], [-4400, 9080, 3, 1], [4900, 7600, 5, 2], [4600, 9100, 8, 3], [-1700, 9150, 2, 0], [1650, 9200, 4, 1]]) stackAt(x, y, n, k);

  // ================================================================ loose coins and stones on the coins; and what grows here
  const free = (x, y, r = 120) => K.open(x, y, r) && HOOPS.every((q) => Math.hypot(x - q[0], y - q[1]) > 380) && BALLS.every((q) => Math.hypot(x - q[0], y - q[1]) > 300);
  K.scatter(112, [-5250, -9600, 5250, 9200], 420, (x, y) => free(x, y, 60), (x, y, i) => S(H.scatterCoins(i % 8, 8), x, y, i * 57, 1.05)); K.scatter(26, [-5150, -9400, 5150, 9000], 900, (x, y) => free(x, y, 90) && WAY.near(x, y).d > 420, (x, y, i) => S(H.gems(i), x, y, i * 83, 0.9 + 0.4 * wv(i)));
  for (const [x, y, k, r] of [[-4700, -4300, 1, 190], [-4450, -3950, 2, 170], [4900, -3950, 3, 180], [-4950, 1950, 2, 200], [4750, 3450, 5, 180], [-4650, 8450, 1, 230], [-900, SIDE - 190, 3, 200], [960, SIDE - 210, 0, 210], [-560, SIDE - 120, 4, 150], [4550, 8500, 2, 200], [-5000, -8500, 4, 170]]) { S(k % 2 ? Y.pins(k, r) : Y.bloom(k, r), x, y, k * 60); if (k % 2) round(x, y, r * 0.64, 240); }

  const spots = { spawn: [0, GATE - 560], yaw: Math.PI, exit: [0, SIDE - 520], textYaw: -90, box: [-3500, 8500], bench: [-1300, 8650], benchYaw: 180, chest: [-3500, 8500], chestYaw: 180, ammo: [-1500, -9200], ammoYaw: 150, ammoMore: [[1500, -2150, 0], [-1500, 4100, 180]], ammo2: [3900, -4300, 20], press: [4300, 8200], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: [[0, GATE - 500, 700], [0, 5700, 2600]], bossAt: [-640, 6200], turf: null };
}
// her head: [x, y, turn, size]
const SKULL = [7700, 3000, -34, 1.3];
const RCK = [0x857a7c, 0x736a70, 0x968a8a, 0x635b64];
// what is in the air: gold dust in the evening sun
export function hoardAir(g, dt, A) {
  const c = g.camera.position, st = (hoardAir.st ||= { d: 0 }), rnd = (a, b) => a + Math.random() * (b - a); void A;
  st.d += dt * 9; while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2200 * Math.sqrt(Math.random()), s = rnd(3, 7); g.fx.add({ pos: new THREE.Vector3(c.x + Math.cos(a) * r, c.y + rnd(-60, 700), c.z + Math.sin(a) * r), vel: new THREE.Vector3(rnd(-40, 40), rnd(-14, 40), rnd(-40, 40)), drag: 0.01, life: rnd(4, 8), size0: s, size1: s, c0: [1, 0.86, 0.46, 0.8], c1: [1, 0.86, 0.46, 0], fadeIn: 1, fadeOut: 1.4, tex: 'FX_Disc', kind: 'fx', glow: 0.8 }); }
}
void pick;
