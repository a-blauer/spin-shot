// (NOTES 457) Chapter 2, the second of it: Reedwick, a fishing village the Blight has put under water. It has thrown its roots across the
// valley at the far end and the river has nowhere to go. At first there is only the old causeway through a drowned wood, and past it
// roofs and chimneys standing in a lake; as the horde goes down the water goes with it (rules_reed.js), and the village comes up a street
// at a time, down to the pool in front of the dam, where the toad sits.
//
// Local frame: x east, y north, z up. LV: how high the water is, by the share of the horde that is down. WADE: as deep as anyone walks.
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as W from './props_wild.js';
import * as P2 from './props_reed.js';
import { toadstoolCluster } from './village_shapes.js';
import { farTree } from './dest_props.js';

export const LV = [[0, 300], [0.3, 150], [0.6, -30], [0.8, -148], [1, -160]], WADE = 88;
export const WAY = new Line([[0, -10600], [0, -9100], [140, -8100], [-340, -6900], [260, -5500], [-160, -4100], [0, -2900], [0, -2000], [260, -1000], [0, 200], [-260, 1300], [0, 2400], [0, 3500], [0, 5200], [0, 7000], [0, 9200], [0, 12200]], 3);
export const DAM = { y: 7420, z: -190, h: 800, w: 1150 }, ISLE = { x: 0, y: 5350, r: 900, z: -136 }, SEAT = { x: 0, y: 7010, z: 560 }, POOL = { x: 0, y: 5150, a: 2550, b: 1900 };
const tab = (T, y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1]; return lerp(a[1], b[1], sst(a[0], b[0], y)); };
const STREET = [[-3100, 350], [-2500, 330], [-1250, 322], [-700, 188], [650, 182], [1200, 58], [2450, 48], [3300, -195], [9000, -195]];
// what stands in the village: kind, x, y, turn, size, seed. s a shell, b a boat turned over, h a hut on legs
// (NOTES 471) they stood in two close rows either side of the street, and there was a street's width to fight in: now there are six metres
// and more between any two, and the street is a square.
export const HOMES = [['s', -1650, -2200, 8, 300, 1], ['b', 1640, -2300, 176, 560, 1], ['b', -2100, -1150, -6, 520, 3], ['s', 2050, -1250, 170, 310, 2], ['h', 3050, -2050, 190, 200, 1], ['h', -3100, -1950, 0, 200, 2],
  ['s', -1900, 350, -14, 440, 0], ['s', 1650, -350, 186, 290, 4], ['b', 2050, 650, 172, 580, 0], ['h', -2950, -520, 20, 330, 0], ['h', 3150, 100, 180, 330, 2], ['b', -3150, 560, 10, 470, 1],
  ['b', -1700, 1560, 4, 540, 2], ['s', 1600, 1750, 176, 300, 3], ['s', -2150, 2500, -10, 280, 2], ['h', 2550, 2350, 184, 460, 1], ['b', 3150, 1450, 186, 480, 3], ['h', -2800, 1750, 12, 460, 0]];
// islands out in the drowned wood
const ISL = [[-2750, -6650, 430, 344], [2900, -5750, 480, 352], [-2950, -4780, 420, 340], [2800, -3950, 430, 346], [-3750, -5700, 380, 336], [3900, -6900, 460, 350], [-3900, -3450, 440, 344], [3950, -2900, 380, 338]];
// the great trees that stand where people walk: the rule has to know them (rules_reed.js)
export const STAND = [[-2750, -6650, 2], [2900, -5750, 0], [-2950, -4780, 1], [2800, -3950, 2], [-1560, -6050, 3], [1650, -6700, 1], [1560, -4650, 3], [-1600, -3700, 0]];
// how far out the sides of the valley are
const side = (y) => lerp(4150, 3670, sst(2700, 4700, y));
const PADS = [...HOMES.map(([k, x, y, a, s]) => [x, y, s * (k === 'b' ? 0.85 : 1.5), s * (k === 'b' ? 1.15 : 1.5), a, null, 260]), [0, -8900, 1800, 640, 0, 400, 400]];

export const wade0 = (x, y) => WAY.near(x, y).d;
function height(x, y) {
  const q = WAY.near(x, y), sw = 230 * Math.sin(x / 820); let z = 62 + hills(x, y, 1500, 5) * 62 + 20 * nz(x, y, 380, 9);
  // the bank you come down to, all across
  z = lerp(z, 400 + hills(x, y, 1300, 3) * 46 * sst(300, 900, q.d) + sst(-8600, -10400, y) * 130, 1 - sst(-7750 + sw, -7050 + sw, y));
  // the causeway, a shelf either side of it that can be waded, and past that the drowned wood
  if (y > -8200 && y < -2300) { const k = sst(-8200, -7500, y) * (1 - sst(-2900, -2300, y)); z = lerp(z, Math.max(z, 238 + 14 * nz(x, y, 420, 4)), (1 - sst(1900, 2350, q.d)) * k); z = lerp(z, 352 + 8 * nz(x, y, 500, 6), (1 - sst(800, 1080, q.d)) * k); }
  for (const [ix, iy, r, iz] of ISL) { const d = Math.hypot(x - ix, y - iy) / r; if (d < 1.6) z = lerp(z, iz + 14 * nz(x, y, 300, 8), 1 - sst(0.72, 1.45, d)); }
  // the village's hill, a street to a step, and the shore below it
  { const k = (1 - sst(3250, 4000, Math.abs(x))) * sst(-3300, -2850, y) * (1 - sst(3500, 4300, y)); if (k > 0) z = lerp(z, tab(STREET, y) + 9 * nz(x, y, 460, 11), k); }
  // the pool: a flat floor, a hole all round the far side of it, and the toad's own island
  { const e = Math.hypot((x - POOL.x) / POOL.a, (y - POOL.y) / POOL.b), k = 1 - sst(0.95, 1.12, e); if (y > 2600) { const deep = sst(1.0, 1.14, e) * (1 - sst(1.36, 1.6, e)) * sst(3500, 4500, y); z = lerp(z, -195 + 10 * nz(x, y, 420, 12), Math.max(k, 0) * sst(2700, 3500, y)); z = lerp(z, -440, deep); } const d = Math.hypot(x - ISLE.x, y - ISLE.y); z = lerp(z, ISLE.z, 1 - sst(ISLE.r * 0.7, ISLE.r * 1.15, d)); }
  // under the dam, and the river's bed past it
  if (y > 6700) { const k = sst(6900, 7300, y); z = lerp(z, -260 - 60 * sst(7600, 9500, y) + hills(x, y, 700, 15) * 60 * sst(500, 1300, Math.abs(x)) + sst(900, 2400, Math.abs(x)) * 330, k); }
  // the sides of the valley, wooded
  const off = Math.abs(x) - (side(y) + 260 * nz(x, y, 1900, 13)); if (off > 0) z += sst(0, 900, off) * (640 + 150 * nz(x, y, 900, 3)) * (1 - 0.5 * (1 - sst(-9200, -7400, y))) + sst(700, 3600, off) * (560 + hills(x, y, 1700, 21) * 380);
  return z;
}
function paint(P) {
  const g = P.g; P.all(0x5c6236); P.blots(560, 130, 520, [0x50582f, 0x68703a, 0x6e6238, 0x5c5230], 0.55);
  // everything that was under: silt, weed and shingle
  const T = P.T, low = (x, y) => T.h(x, y) < 292; P.blots(1800, 90, 300, [0x5e523a, 0x544a36, 0x665a40, 0x4a4a34], 0.85, low); P.blots(850, 30, 130, [0x766a4c, 0x48523a, 0x5a6240, 0x807454], 0.6, low);
  P.blots(300, 40, 200, [0x6e8038, 0x7e8e42, 0x5a6a30], 0.6, (x, y) => T.h(x, y) > 310);
  const road = { bed: 0x7e6c4e, dark: 0x5e4e38, pale: 0x968260, verge: 0x68683c, stone: 0x92907e, ruts: false }; P.road(WAY, 420, { ...road, to: WAY.near(0, -2760).s });
  // the streets: setts, silted at their edges
  const a = WAY.near(0, -2800).s, b = WAY.near(0, 2560).s; P.setts(WAY, 620, { cols: [0x8e8a78, 0x7e7c6c, 0x9a9682, 0x86826e], grit: 0x4e4a3a, row: 58, stone: 78, from: a, to: b }); for (const [y, x0, x1] of [[-1800, -2900, 2850], [0, -2800, 2900], [1850, -2700, 2950]]) P.setts(new Line([[x0, y], [(x0 + x1) / 2, y + 60], [x1, y]], 2), 330, { cols: [0x86826e, 0x7a7868, 0x928e7a], grit: 0x4e4a3a, row: 54, stone: 70 });
  for (const [, x, y, , s] of HOMES) P.blot(x, y, s * 0.95, 0x6e6248, 0.7, 1, 0, 0.12); P.blots(420, 20, 90, [0x5a5038, 0x4c4a34, 0x665c42], 0.5, (x, y) => y > -2800 && y < 2700 && Math.abs(x) < 3300);
  // the pool's floor, and the isle
  P.blots(260, 60, 260, [0x4e4a38, 0x5a5440, 0x423e30], 0.7, (x, y) => y > 3200 && y < 7000); P.blot(ISLE.x, ISLE.y, 900, 0x5e6a3a, 0.8, 1, 0, 0.1); void g;
}
export function buildReed(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 3600, height, paint, stones: true, rock: 0x746e5c, rock2: 0x544e40, px: 7.6, pads: PADS }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 733), { S, put, round, body, scatter, rr, pick, h, glow, lit } = K, near = (x, y) => WAY.near(x, y).d; T.shut(GM);
  // ---- the houses. wl: where the high water stood on each
  const jar = (x, y, yaw) => { const wl = Math.round((LV[0][1] - h(x, y)) / 20) * 20; S(P2.jarPost(1, wl > 0 ? wl : -999), x, y, yaw); glow(P2.jarGlow(), x, y, h(x, y), yaw); const a = yaw / 57.2958; lit(x + Math.cos(a) * 62, y + Math.sin(a) * 62, h(x, y) + 230, { r: 1, g: 0.72, b: 0.36 }, 760); };
  for (const [k, x, y, a, s, sd] of HOMES) { const g = h(x, y), w0 = LV[0][1] - g, wl = w0 > 12 ? Math.round(w0 / 10) * 10 : -999, c = Math.cos(a / 57.2958), q = Math.sin(a / 57.2958), front = s * (k === 's' ? 0.5 : k === 'b' ? 0.42 : 0.8);
    if (k === 's') { S(P2.shellHouse(s, sd, wl, s > 400 ? 1 : 0), x, y, a, 1, 0); glow(P2.shellGlow(s, sd), x, y, g, a); round(x - c * s * 0.12, y - q * s * 0.12, s * 0.74, s * 1.5); } else if (k === 'b') { S(P2.boatHouse(s, sd, wl), x, y, a, 1, 0); glow(P2.boatGlow(s), x, y, g, a); body(x, y, s * 0.6, s * 0.92, s * 0.62, a); } else { S(P2.stiltHut(s, sd, wl), x, y, a, 1, 0); glow(P2.stiltGlow(s), x, y, g, a); for (let i = 0; i < 7; i++) { const b = i / 7 * 6.2832 + 0.2 + a / 57.2958; M.Solid(V(x + Math.cos(b) * 205, y + Math.sin(b) * 205, g + s / 2), V(34, 34, s + 120), false, 0); } M.Solid(V(x, y, g + s), V(440, 440, 26), false, a); M.Solid(V(x, y, g + s + 120), V(290, 290, 230), false, a); K.nav(x, y, 260, (u, v) => { const d = Math.hypot(u, v); return s < 260 ? d < 260 : d > 150 && d < 250; }); }
    lit(x + c * front, y + q * front, g + s * 0.5, { r: 1, g: 0.74, b: 0.4 }, 700); }
  // ---- the gate of jaws; lamps down the way; what fishermen leave about
  { const y = -2820, x = 0; put(P2.jawArch(720, 980), x, y, h(x, y) - 10, 90); for (const s of [-1, 1]) round(x + s * 715, y, 92, 700); }
  for (const [y, s] of [[-7300, 1], [-6500, -1], [-5700, 1], [-4900, -1], [-4100, 1], [-3400, -1], [-2350, 1], [-1650, -1], [-520, 1], [420, -1], [1380, 1], [2150, -1]]) { const [x, , ux, uy] = WAY.at(WAY.near(0, y).s), yy = WAY.at(WAY.near(0, y).s)[1], X = x - uy * s * 470, Y = yy + ux * s * 470; jar(X, Y, Math.atan2(yy - Y, x - X) * 57.3); }
  // lamps on the rim of the pool, on what used to be its bank
  for (let i = 0; i < 9; i++) { const a = -0.62 + i / 8 * 4.38, x = POOL.x + Math.cos(a) * POOL.a * 0.965, y = POOL.y + Math.sin(a) * POOL.b * 0.965; if (Math.abs(x) < 700 && y < POOL.y) continue; jar(x, y, Math.atan2(POOL.y - y, POOL.x - x) * 57.3); }
  for (const [p, x, y, a, r] of [[P2.netRack(420, 1), -720, -2380, 82, 0], [P2.fishRack(1), 860, -1800, 20, 0], [P2.netRack(420, 2), 940, 60, 96, 0], [P2.fishRack(2), -880, 1120, 70, 0], [P2.netRack(420, 3), 860, 2060, 88, 0], [P2.netRack(420, 1), -560, -8700, 30, 0], [P2.fishRack(1), 620, -8820, -20, 0]]) { S(p, x, y, a); void r; }
  scatter(44, [-3300, -2700, 3300, 2600], 260, (x, y) => near(x, y) > 420 && K.open(x, y, 60), (x, y, i) => { const p = [P2.pot(i % 3), P2.eelTrap(i % 4), P2.pot((i + 1) % 3), P2.buoy(i % 2)][i % 4]; S(p, x, y, rr(0, 360), rr(0.85, 1.2), i % 4 === 3 ? 34 : 0); });
  // ---- the landing: staging, boats drawn up, the ferry's own bell
  S(P2.boatHouse(520, 2), -1950, -8560, 24); body(-1950, -8560, 312, 478, 320, 24); glow(P2.boatGlow(520), -1950, -8560, h(-1950, -8560), 24); lit(-1750, -8480, h(-1750, -8480) + 200, { r: 1, g: 0.74, b: 0.4 }, 800); S(P2.stiltHut(200, 1), 2050, -8400, 168); K.nav(2050, -8400, 260, (u, v) => Math.hypot(u, v) < 260); M.Solid(V(2050, -8400, h(2050, -8400) + 200), V(420, 420, 400), false, 0); jar(-420, -8250, 0); jar(520, -8150, 180);
  for (const [x, y, a, sd] of [[-1400, -7850, 70, 1], [1560, -7700, 110, 2], [-2850, -7950, 40, 3]]) { S(P2.rowBoat(330, sd), x, y, a, 1, -6); round(x, y, 90, 90); }
  // ---- trees standing in it; the banks of the valley, close with wood
  const TR = [W.wildTrunk(230, 2500, 1, 0, 1), W.wildTrunk(200, 2300, 2, 0, 1), W.wildTrunk(250, 2700, 3, 0, 1), W.wildTrunk(195, 2300, 5, 1, 1)], TRr = [230, 200, 250, 195], TH = [2500, 2300, 2700, 2300], CR = [W.wildCrown(1050, 1, 'deep', 1), W.wildCrown(950, 2, 'oak', 1), W.wildCrown(1100, 3, 'deep', 1), W.wildCrown(900, 4, 'gold', 1), W.wildCrown(980, 5, 'sage', 1)], stands = [];
  const treeAt = (x, y, k, s = 1) => { const yaw = rr(0, 360); S(TR[k], x, y, yaw, s, -20); stands.push([x, y, TRr[k] * s]); put(CR[pick([0, 1, 2, 3, 4])], x, y, h(x, y) + TH[k] * s * 0.99, yaw, s * rr(0.9, 1.15), null); if (Math.abs(x) < hx + 200 && Math.abs(y) < hy + 200) round(x, y, TRr[k] * s * 1.12, 2200, { foot: TRr[k] * s * 1.5 }); };
  for (const [x, y, k] of [[-2750, -8950, 0], [2900, -8900, 2], [-3900, -3450, 0], [3950, -2900, 1], ...STAND]) treeAt(x, y, k, 0.95);
  scatter(64, [-4400, -7000, 4400, -2900], 640, (x, y) => near(x, y) > 2560 && stands.every((q) => Math.hypot(q[0] - x, q[1] - y) > 600), (x, y) => { if (rr(0, 1) < 0.42) { S(P2.drowned(1300, 1 + ((x + 9000) | 0) % 3), x, y, rr(0, 360), rr(0.8, 1.2), -20); stands.push([x, y, 100]); } else treeAt(x, y, pick([0, 1, 2, 3]), rr(0.8, 1.05)); });
  scatter(9, [-3300, 2700, 3300, 6600], 700, (x, y) => Math.abs(x) > 2750, (x, y) => S(P2.drowned(1300, 1 + ((x + 9000) | 0) % 3), x, y, rr(0, 360), rr(0.9, 1.3), -20));
  scatter(120, [-hx - 1800, -hy - 200, hx + 1800, hy + 1500], 600, (x, y) => (Math.abs(x) > side(y) + 60 || y < -9500) && !(y < -9200 && Math.abs(x) < 700) && stands.every((q) => Math.hypot(q[0] - x, q[1] - y) > 560), (x, y) => treeAt(x, y, pick([0, 1, 2, 3]), rr(0.8, 1.15)));
  { const far = [farTree(1800, 0, 0x4e6430, 1), farTree(1700, 0, 0x6e7436, 2), farTree(1900, 1, 0x3e5630, 3)]; scatter(150, [-hx - 3300, -hy - 1200, hx + 3300, hy + 3300], 430, (x, y) => Math.abs(x) > 6300 || y > 9900 && Math.abs(x) > 700, (x, y) => S(pick(far), x, y, rr(0, 360), rr(0.8, 1.3), -30)); }
  // ---- what grows at the edge of it
  const d0 = (x, y) => LV[0][1] - h(x, y); scatter(170, [-4200, -7600, 4200, 2800], 150, (x, y) => { const d = d0(x, y); return d > -30 && d < 96 && near(x, y) > 1500 && y < -1500 && K.open(x, y, 20); }, (x, y) => S(P2.cattail(620, 1 + ((x + 9000) | 0) % 4), x, y, rr(0, 360), rr(0.7, 1.15), -10)); scatter(150, [-4300, -9000, 4300, 2800], 150, (x, y) => near(x, y) > 330 && d0(x, y) > -70 && d0(x, y) < 180, (x, y) => S(P2.sedge(300, 1 + ((y + 9000) | 0) % 4), x, y, rr(0, 360), rr(0.7, 1.2), -6)); scatter(36, [-3000, 2700, 3000, 6900], 260, (x, y) => near(x, y) > 700, (x, y) => S(P2.sedge(300, 1 + ((y + 9000) | 0) % 4), x, y, rr(0, 360), rr(0.7, 1.2), -6));
  scatter(30, [-3900, -9000, 3900, 2600], 420, (x, y) => near(x, y) > 380 && K.open(x, y, 40), (x, y) => S(toadstoolCluster(rr(1.6, 3), pick([0xc8442e, 0xd8963c, 0x9a7a4a]), 1 + ((x + 9000) | 0) % 3), x, y, rr(0, 360))); scatter(26, [-3900, -7400, 3900, 6600], 520, (x, y) => near(x, y) > 1600 && K.open(x, y, 260), (x, y) => { const q = rr(0.7, 1.3); S(W.mossRock(160, 1 + ((x + 9000) | 0) % 4), x, y, rr(0, 360), q, -20); round(x, y, 150 * q, 120 * q); });
  // ---- the dam, but for the middle of it, which the rule has
  for (let i = -3; i <= 3; i++) { if (!i) continue; put(P2.damWall(DAM.w, DAM.h, 1 + (i + 3) % 3), i * DAM.w * 0.97, DAM.y + 40 * (i % 2), DAM.z, 0); glow(P2.damGlow(DAM.w, DAM.h, 1 + (i + 3) % 3), i * DAM.w * 0.97, DAM.y + 40 * (i % 2), DAM.z, 0); } for (const s of [-1, 1]) M.Solid(V(s * (DAM.w * 0.5 + 1900), DAM.y + 40, DAM.z + 400), V(3800, 260, 1500), false, 0); for (const x of [-2600, -1300, 1300, 2600]) lit(x, DAM.y - 330, DAM.z + 420, { r: 1, g: 0.66, b: 0.25 }, 1200); lit(0, SEAT.y - 520, SEAT.z + 60, { r: 1, g: 0.7, b: 0.34 }, 1300);
  // through the gap, when there is one: lamps a long way off, high up in the trees. That is where you are going (level 8)
  for (let i = 0; i < 26; i++) { const x = -1500 + 3000 * ((i * 0.618) % 1), y = 10300 + 1900 * ((i * 0.381) % 1), z = 420 + 900 * ((i * 0.755) % 1); glow(P2.farLamp(i % 3), x, y, z, 0); }
  const spots = { spawn: [0, -8850], yaw: Math.PI, exit: [0, 5600], textYaw: -90, box: [620, 5200], bench: [-620, 5200], benchYaw: 90, chest: [620, 5200], chestYaw: 90, ammo: [-380, -8650], ammoYaw: 60, ammoMore: [[640, -3150, 200], [-860, -620, 30]], ammo2: [820, 2560, 200], press: [420, 5000], pressYaw: 90 };
  void R; return { terrain: T, spots, noSector: true, keep: [[ISLE.x, ISLE.y, 500]], turf: { flowers: 0.01, tall: 30 } };
}
