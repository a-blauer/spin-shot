// (NOTES 447) Chapter 1, the second map: the Broken Gate. Out of the barbican and up a churned field to the castle's own front: three
// trebuchets behind, mantlets rolling ahead, and a wall 1,100 high from side to side with a moat under it. The great gate is shut. The
// crews batter it as the horde goes down: a tower loses its hat, the drawbridge falls, the doors go in, and a length of the wall with them
// (rules_ch1.js BrokenGate). Then it is all inside, in the outer ward, and at the far end of that the Gatekeeper.
//
// Local frame: x east, y north. The field y < -1000, the moat -1040 to -330, the wall on y = -60, the ward 100 to 6,000, the inner wall
// at 6,150. The way in through the gate is x = 0; the breach is x = -2,000, where an old causeway of rubble already fills the moat.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit, cliff, crag } from './terrakit.js';
import * as C from './props_castle.js';
import { shape } from './propkit.js';
import { rock, toadstoolCluster, bush } from './village_shapes.js';
import { cart, crate, dummy, archeryButt, trough, anvil, woodpile } from './village_props.js';
import { farTree, haystack } from './dest_props.js';
import { campfire, logSeat, tent } from './dest_props_wood.js';
import { stableBlock } from './dest_props_inn.js';
import { smithy } from './dest_props_mill.js';
import { weaponRack, brazier } from './dest_props_hold.js';
import { deadTree, rubble, well } from './dest_props_abbey.js';

const table = (T, k) => (y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1]; return lerp(a[k], b[k], sst(a[0], b[0], y)); };
const RISE = table([[-9400, 300], [-7700, 306], [-6500, 350], [-4500, 430], [-2600, 530], [-1500, 602], [-1170, 619], [-300, 620], [400, 632], [1600, 648], [3600, 700], [5700, 760], [9000, 790]], 1);
const WIDE = table([[-9400, 1500], [-8700, 1700], [-7900, 3400], [-6900, 4600], [-5000, 4850], [-2500, 4800], [-1200, 4800], [0, 4300], [9400, 4300]], 1);
export const WAY = new Line([[0, -9700], [0, -8300], [160, -7400], [420, -6400], [180, -5300], [-260, -4200], [-140, -3000], [0, -1900], [0, -1000], [0, 0], [0, 1200], [0, 5800]], 3);
export const MOAT = [-1040, -330], WALLY = -60, WALLH = 1100, TOPH = 230,
  // the lengths of wall either side of the gate and the breach, [middle, width]; TOPS: the top of them, in pieces that a stone can take off (rules_ch1.js)
  FRONT = [[-3350, 1700], [2350, 2500], [4200, 1200], [-1090, 500]], TOPS = FRONT.flatMap(([x, w]) => { const n = Math.round(w / 280); return Array.from({ length: n }, (_, i) => [x - w / 2 + (i + 0.5) * w / n, w / n]); }), BREACH = [-2000, 520], TREBS = [[-2550, -7080], [980, -7000], [2950, -7080]];
// two lines of trench across the field, open where the way goes through
const TR = [new Line([[-4400, -5000], [-3300, -4800], [-2500, -5050], [-1700, -4780], [-1330, -4900]], 2), new Line([[1330, -4950], [1800, -5080], [2600, -4820], [3500, -5000], [4400, -4850]], 2), new Line([[-4300, -2900], [-3200, -3080], [-2300, -2850], [-1700, -3050], [-1330, -2920]], 2), new Line([[1330, -2920], [1700, -2820], [2500, -3060], [3400, -2860], [4300, -3000]], 2)];
const PITS = []; { let s = 91; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60 && PITS.length < 26; i++) { const x = -4200 + r() * 8400, y = -5900 + r() * 4300, q = 130 + r() * 170; if (WAY.near(x, y).d < 380 + q || PITS.some((p) => Math.hypot(p[0] - x, p[1] - y) < p[2] + q + 160) || TR.some((L) => L.near(x, y).d < q * 1.3 + 250)) continue; PITS.push([x, y, q]); } }
const ROOT = [{ r: 125, p: [[-3300, 3300, -190], [-2700, 3800, 260], [-1900, 4300, 420], [-1250, 4900, 150], [-1050, 5250, -200]] }, { r: 105, p: [[3300, 2500, -170], [2800, 3100, 240], [2250, 3500, 330], [1900, 4050, 90], [1800, 4300, -180]] }, { r: 95, p: [[2600, -1700, -150], [2050, -2050, 190], [1450, -2000, 210], [1100, -1750, -150]] }, { r: 150, p: [[-3650, -420, -200], [-3500, -700, 420], [-3400, -300, 1150], [-3300, 300, 1050], [-3100, 900, -180]] }];

function height(x, y) {
  const q = WAY.near(x, y), w = WIDE(y), off = Math.abs(x) - w, field = 1 - sst(-1700, -1150, y);
  let z = RISE(y) + field * (hills(x, y, 1700, 5) * 95 * sst(260, 1000, q.d) + hills(x, y, 520, 9) * 22 * sst(200, 500, q.d));
  if (field > 0) { for (const [px, py, r] of PITS) { const d = Math.hypot(x - px, y - py); if (d < r * 1.5) z += (d < r ? -62 * (1 - (d / r) ** 2) : 0) + 20 * Math.exp(-(((d - r * 1.05) / (r * 0.24)) ** 2)); } let td = 1e9; for (const L of TR) { const n = L.near(x, y); if (n.d < td && n.s > 5 && n.s < L.L - 5) td = n.d; } z -= 84 * (1 - sst(110, 250, td)) - 26 * Math.exp(-(((td - 300) / 70) ** 2)); for (const [tx, ty] of TREBS) z = lerp(z, RISE(-7000) + 74, 1 - sst(430, 620, Math.hypot(x - tx, y - ty))); }
  if (off > -400) z += y < -900 ? sst(-400, 0, off) * 40 + sst(0, 420, off) * 520 + sst(300, 2800, off) * (900 + hills(x, y, 1500, 23) * 420) : sst(300, 2600, off) * -500;
  // the moat, with the causeway of rubble at the breach
  { const u = (y - MOAT[0]) / (MOAT[1] - MOAT[0]); if (u > -0.3 && u < 1.3) { const cut = sst(-0.1, 0.1, u) * (1 - sst(0.9, 1.1, u)), fill = 1 - sst(BREACH[1], BREACH[1] + 170, Math.abs(x - BREACH[0])); z -= cut * 330 * (1 - fill) - fill * cut * (18 * nz(x, y, 170, 3) - 14); } }
  if (y > 6300) z += sst(6300, 7600, y) * 260;
  return z;
}
function paint(P) {
  P.all(0x7e7a44); P.blots(420, 160, 620, [0x727040, 0x8a8248, 0x6a6a3a, 0x86784a], 0.6, null, [-7800, -11600, 7800, -900]); P.blots(520, 120, 480, [0x7a6440, 0x6e583a, 0x86704a], 0.62, (x, y) => y < -900); P.blots(420, 70, 260, [0x5c4a36, 0x665240, 0x503f30], 0.62, (x, y) => y < -900 && y > -6800 && Math.abs(x) < 5000); P.wash(-6200, -2400, 0x6a5438, 0.5);
  // tracks of wheels everywhere, all going the one way
  for (let i = 0; i < 26; i++) { const x0 = P.rr(-3800, 3800), L = new Line([[x0, -6900], [x0 * 0.85 + P.rr(-300, 300), -5300], [x0 * 0.7 + P.rr(-400, 400), -3600], [x0 * 0.6 + P.rr(-300, 300), -1900]], 2); for (const o of [-52, 52]) P.stroke(L, 20, 0x46382a, 0.55, { off: o, rag: 0.7 }); }
  P.road(WAY, 460, { from: 0, to: WAY.near(0, -1000).s, bed: 0x86684a, dark: 0x5e4834, pale: 0x9a7c58, verge: 0x6e6040 }); P.setts(WAY, 440, { from: WAY.near(0, -2300).s, to: WAY.near(0, -1000).s, cols: [0x958b7a, 0x847a6a, 0xa49a88] });
  for (const [x, y, r] of PITS) { P.blot(x, y, r * 1.55, 0x5a4632, 0.8); P.blot(x, y, r * 1.02, 0x42342a, 1); P.blot(x, y, r * 0.55, 0x34302a, 1); if (r > 220) P.blot(x + 10, y, r * 0.42, 0x4a5a5a, 1); }
  for (const L of TR) { P.stroke(L, 640, 0x6a5038, 0.8, { rag: 0.2 }); P.stroke(L, 270, 0x3e3026, 1, { rag: 0.14 }); for (let s = 30; s < L.L - 20; s += 38) { const [x, y, ux, uy] = L.at(s), g = P.g; g.fillStyle = s % 76 < 38 ? '#7a5c3e' : '#8a6a48'; g.beginPath(); g.moveTo(x - uy * 62 - ux * 15, y + ux * 62 - uy * 15); g.lineTo(x + uy * 62 - ux * 15, y - ux * 62 - uy * 15); g.lineTo(x + uy * 62 + ux * 15, y - ux * 62 + uy * 15); g.lineTo(x - uy * 62 + ux * 15, y + ux * 62 + uy * 15); g.closePath(); g.fill(); } }
  P.blot(0, -8300, 1100, 0x8a6c4a, 0.85); for (const [x, y] of TREBS) { P.blot(x, y, 520, 0x7c6040, 0.95); for (let i = -5; i <= 5; i++) P.slab(x, y + i * 60, 660, 60, 0, i % 2 ? 0x8a6a46 : 0x7a5c3c); }
  // the moat's mud, and the rubble across it
  P.g.fillStyle = '#4a4436'; P.g.fillRect(-9000, MOAT[0] - 70, 18000, MOAT[1] - MOAT[0] + 140); for (let i = 0; i < 260; i++) P.blot(P.rr(-5200, 5200), P.rr(MOAT[0] - 50, MOAT[1] + 50), P.rr(20, 90), P.pick([0x3e3a2e, 0x565040, 0x5e6248]), 0.8, 0.6); P.blot(BREACH[0], -690, 760, 0x8a806c, 1, 0.9); for (let i = 0; i < 240; i++) P.blot(BREACH[0] + P.rr(-600, 600), P.rr(-1100, -250), P.rr(14, 46), P.pick([0xb0a48c, 0x958a74, 0xc4b89c, 0x7c7260]), 1, 0.75, P.rr(0, 3), 0.1);
  // inside: the ward's setts, a way of flags up the middle, and what has grown over them
  const g = P.g; g.fillStyle = '#6e6658'; g.fillRect(-5200, -300, 10400, 7600); const W2 = new Line([[0, -200], [0, 6400]], 0); P.setts(W2, 8800, { row: 74, stone: 104, cols: [0x9c9484, 0x8c8474, 0xa89f8e, 0x958c7b, 0x847b6b], grit: 0x625a4c }); P.flags(0, 2950, 860, 5700, { size: 170, cols: [0xb4aa96, 0xa59b88, 0xc0b6a2] }); P.flags(0, 3300, 3000, 2700, { size: 190, cols: [0xaea490, 0xa09682, 0xbab09c], gone: 0.05 });
  { const k = (r1, r0, row, len, cols) => P.rings(0, 3300, r1, r0, row, len, () => P.pick(cols), { grit: 0x625a4c }), red = [0x96443a, 0x8a3c32, 0xa04c40], gold = [0xd6aa46, 0xc89c3c], pale = [0xb8ae9a, 0xaa9f8c, 0xc4baa6]; k(1190, 1152, 38, 130, gold); k(1152, 1084, 68, 120, red); k(1084, 1046, 38, 130, gold); k(1046, 0, 116, 170, pale); }
  P.blots(130, 90, 380, [0x6a6a44, 0x5e5e3c, 0x76704a], 0.55, (x, y) => y > 100 && (Math.abs(x) > 1500 || y > 5200), [-4300, 100, 4300, 6300]); P.blots(90, 60, 220, [0x7a6448, 0x86704e], 0.55, (x, y) => Math.abs(x) > 1300, [-4300, 100, 4300, 6100]);
  for (const q of ROOT) { const L = new Line(q.p.map((a) => [a[0], a[1]]), 2); P.stroke(L, q.r * 7, 0x5a4a3a, 0.5, { rag: 0.4 }); P.stroke(L, q.r * 4, 0x40322c, 0.8, { rag: 0.4 }); } for (const [x, y] of [[-3300, 3300], [-1050, 5250], [3300, 2500], [1800, 4300]]) P.blot(x, y, 330, 0x362a24, 0.85);
}

export function buildGate(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 2800, height, paint, stones: true, rock: 0x9c9284, rock2: 0x7c7468, px: 9.5 }); GM.zones[O.zone].terrain = T; T.deck = { x0: -290, x1: 290, y0: MOAT[0] - 70, y1: MOAT[1] + 110, z: 621, on: false }; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 191), { S, put, body, round, scatter, rr, rnd, pick, open, h } = K, off = (x, y) => Math.abs(x) - WIDE(y), way = (x, y) => WAY.near(x, y).d, clr = (x, y) => Math.hypot(x + 120, y + 3900) > 1000;   /* clr: where the title's gnomes make their stand (title_battle.js) */
  // ---- the edges
  for (const sd of [-1, 1]) for (let y = -9000; y < 8600; y += 400) { const x0 = sd * WIDE(y), x1 = sd * WIDE(y + 400); M.BlockerYaw(V((x0 + x1) / 2 + sd * 60, y + 200, 2400), V(Math.hypot(x1 - x0, 400) + 60, 90, 5400), Math.atan2(400, x1 - x0) * 57.2958); }
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (off(wx - cx, wz - cy) > -10 || (wz - cy > 6000 && !(Math.abs(wx - cx) < 270 && wz - cy < 6400))) GM.navBlock[iy * GM.navW + ix] = 1; }
  for (const sd of [-1, 1]) for (let y = -9000; y < -1250; y += 620) { const x0 = sd * WIDE(y), x1 = sd * WIDE(y + 620), ym = y + 310, xm = (x0 + x1) / 2; K.face(Math.round(Math.hypot(x1 - x0, 620) / 100) * 100 + 100, 560, ((y / 620 | 0) + 40 + sd) % 5, xm + sd * 70, ym, Math.atan2(620, x1 - x0) * 57.2958 + (sd > 0 ? 0 : 180), Math.min(h(xm - sd * 160, ym), h(xm, ym)) - 20); }
  { const sad = [farTree(1500, 1, 0x4a5634, 1), farTree(1400, 1, 0x5a5a3a, 2), deadTree(1000, 1), farTree(1400, 0, 0x5e6a38, 2)]; scatter(170, [-hx - 2300, -hy - 1700, hx + 2300, -1500], 280, (x, y) => off(x, y) > 240 && off(x, y) < 3000, (x, y) => S(pick(sad), x, y, rr(0, 360), rr(0.7, 1.2), -30)); }
  // ---- the barbican behind you, the way you came
  { const z = h(0, -8800); put(C.archWall(1300, 1080, 330, 560, 640, 3), 0, -8860, z - 6, 0, 1); body(0, -8860, 1300, 330, 1080, 0); for (const sd of [-1, 1]) { S(C.ctower(290, 1320, 11 + sd, sd > 0 ? 'red' : 'teal', 3.2, 1.1, sd > 0 ? 0.4 : 2.7), sd * 830, -8860, 0, 1, -10); round(sd * 830, -8860, 335, 1500); put(C.cwall(900, 900, 200, 8 + sd), sd * 1500, -8860, z - 10, 0, 1); body(sd * 1500, -8860, 900, 240, 920); put(C.wallBanner(190, 520, C.CC.cloth, 5 + sd), sd * 430, -8690, z + 900, 90, 1); } }

  // ---- the wall. The gatehouse, the hats and the length that falls are the rule's (they come apart); here is what stands
  const zw = h(0, 100) - 20; for (const [x, w] of FRONT) { put(C.wallBody(w, WALLH - TOPH, 260, Math.abs(x) & 15), x, WALLY, zw, 0, 1); body(x, WALLY, w + (w === 500 ? 60 : 0), 300, WALLH, 0, { z: zw - 100 }); }
  for (const [x, hat, t] of [[-4350, 'red', 1], [-2720, 'teal', 2.6],  [1950, 'teal', 1.4], [3350, 'red', 2.2], [4500, 'teal', 0.2]]) { put(C.ctower(300, 1500, Math.abs(x) % 13, hat, 3.2, 1.1, t, 420), x, WALLY - 40, zw - 30, 0, 1); M.Solid(V(x, WALLY - 40, zw + 750), V(620, 620, 1700), false); K.nav(x, WALLY - 40, 380, (u, v) => Math.hypot(u, v) < 350); }
  put(C.archWall(2200, WALLH, 260, 540, 660, 4), 0, WALLY, zw, 0, 1); for (const sd of [-1, 1]) { body(sd * 685, WALLY, 830, 300, WALLH, 0, { z: zw - 100 }); put(C.ctower(330, 1500, 21 + sd, '-', 3, 1, 0, 420), sd * 700, WALLY - 60, zw - 30, 0, 1); put(C.bareTop(330, 3 + sd), sd * 700, WALLY - 60, zw - 30 + 1500, 0, 1); M.Solid(V(sd * 700, WALLY - 60, zw + 750), V(660, 660, 1700), false); put(C.wallBanner(180, 520, C.CC.cloth, 5 + sd), sd * 335, WALLY - 146, zw + 1060, -90, 0.7); }
  M.Solid(V(0, WALLY, zw + 1000), V(560, 260, 660), false);
  put(C.ctower(270, 1240, 6, '', 3, 1, 0, 420), -1330, WALLY - 30, zw - 30, 0, 1); M.Solid(V(-1330, WALLY - 30, zw + 600), V(560, 560, 1500), false); K.nav(-1330, WALLY - 30, 360, (u, v) => Math.hypot(u, v) < 325); for (const sd of [-1, 1]) K.nav(sd * 700, WALLY - 60, 420, (u, v) => Math.hypot(u, v) < 380);
  for (const x of [-3700, -3050, 2700, 1300, 3000]) put(C.wallBanner(200, 560, x % 200 ? C.CC.cloth : C.CC.teal, 3), x, WALLY - 146, zw + 838, -90, 1);
  // the moat: water, and a palisade along its near lip
  K.water(new Line([[-6500, -690], [6500, -690]], 0), 640, 300 + 36, [0x35584e, 0x3e6458, 0x7a9a80]);
  for (let x = -4700; x < 4750; x += 430) { if (Math.abs(x) < 560 || Math.abs(x - BREACH[0]) < 640) continue; S(C.stakes(420, 1 + (Math.abs(x) & 3)), x, -1150, 0); body(x, -1150, 430, 120, 110); }
  for (const [a, b] of [[-5200, BREACH[0] - 560], [BREACH[0] + 560, -330], [330, 5200]]) { M.Blocker(V((a + b) / 2, -1090, 1500), V(b - a, 60, 2400)); K.nav((a + b) / 2, -690, (b - a) / 2 + 400, (u, v) => Math.abs(u) < (b - a) / 2 && Math.abs(v) < 400); }
  for (const [x, y, s] of [[-2500, -1080, 40], [-1500, -1090, 100], [-2450, -300, 70], [-1560, -330, 10]]) S(rubble(150, 1 + (s & 1), true), x, y, s);

  // ---- the camp and the battery
  /* (NOTES 471) the camp stands along the rim, and what is left of the first try stands in groups with ten metres and more between them: there was no way to run through it */ for (const [x, y, r, a] of [[-1560, -8400, 230, C.CC.cloth], [1600, -8400, 230, C.CC.teal], [-2620, -8060, 200, C.CC.gold]]) { S(C.pavilion(r, a, C.CC.cream, 1), x, y, Math.atan2(-y - 8000, -x) * 57.3, 1); round(x, y, r * 0.98, 330); } for (const [x, y, a] of [[2420, -8140, 200], [3000, -7880, 230], [-3420, -7680, 20]]) { S(tent(), x, y, a); body(x, y, 330, 270, 200, a); }
  for (const [x, y] of [[-2080, -7960], [2060, -7900]]) { S(campfire(), x, y); round(x, y, 62, 40); K.lit(x, y, h(x, y) + 90, { r: 1, g: 0.62, b: 0.28 }, 700); for (const a of [0.4, 2.6]) S(logSeat(200), x + Math.cos(a) * 170, y + Math.sin(a) * 170, a * 57.3 + 90); }
  for (const [x, y, a] of [[760, -8620, 176]]) { S(weaponRack(400, 1), x, y, a); body(x, y, 400, 60, 150, a); } for (const [x, y, a] of [[3620, -7520, 40]]) { S(cart(1, 1), x, y, a); body(x, y, 200, 130, 110, a); }
  for (const [x, y] of TREBS) { for (const sd of [-1, 1]) { body(x + sd * 122, y, 46, 640, 330, 0, { sink: 0 }); } K.nav(x, y, 360, (u, v) => Math.abs(u) < 190 && Math.abs(v) < 360); S(C.shotPile(), x + 390, y - 220, 20); round(x + 390, y - 220, 120, 150); S(C.pennant(480, 210, x < 0 ? C.CC.teal : C.CC.cloth, x), x - 400, y + 300, 30); round(x - 400, y + 300, 14, 400, { walk: true }); }
  for (let y = -8300; y < -7500; y += 700) for (const sd of [-1, 1]) { S(C.pennant(520, 230, sd > 0 ? C.CC.cloth : C.CC.teal, y), sd * 420 + 60, y, rr(10, 50)); round(sd * 420 + 60, y, 14, 480, { walk: true }); }

  // ---- the field: what is left of the first try
  for (const [x, y, a] of [[-3350, -4060, 25], [3400, -3900, -35]]) { S(C.siegeWreck(), x, y, a, 1, -20); body(x, y, 380, 380, 780, a); } for (const [x, y, a] of [[-1250, -5700, 5], [-3480, -5960, -8], [1800, -5700, 0], [3560, -5980, 10], [-900, -3900, 6], [-3900, -3560, -10], [1200, -3800, 0], [3900, -3420, 14], [-1060, -1780, 0], [1650, -1800, -8], [3820, -2060, 6], [-3560, -1860, 0]]) { S(C.stakes(420, 1 + (Math.abs(x) & 3)), x, y, a); body(x, y, 420, 130, 100, a); }
  for (const [x, y, a, r] of [[-3980, -2260, 30, 0.6], [-3900, -5480, -20, 0.75], [4000, -5480, 15, 0.7], [4180, -2560, 95, 0.8]]) { S(C.cwall(460, 330, 130, (Math.abs(x) & 7) + 1, r), x, y, a, 1, -20); body(x, y, 460, 160, 210, a); S(rubble(130, 1 + (Math.abs(y) & 1), true), x + 200, y - 160, a); }
  for (const [x, y, i] of [[-4270, -4760, 0], [4300, -4700, 1], [-4180, -6560, 2], [4230, -6640, 3], [-4250, -2960, 1], [-2450, -2520, 2]]) { S(deadTree(900, 1 + i), x, y, rr(0, 360), rr(0.7, 1), -8); round(x, y, 40, 400); } scatter(20, [-4300, -6300, 4300, -1500], 420, (x, y) => way(x, y) > 330 && clr(x, y) && open(x, y, 80), (x, y, i) => (i % 3 ? S(C.spears(i % 7), x, y, rr(0, 360)) : (S(C.pennant(400, 190, i % 2 ? C.CC.cloth : C.CC.teal, i), x, y, rr(0, 90)), round(x, y, 12, 380, { walk: true }))));
  for (const [x, y, i] of [[4330, -1560, 1], [-4350, -1500, 2], [2560, -2480, 3]]) { S(crag(120, 190, i), x, y, rr(0, 360)); round(x, y, 140, 120); } scatter(26, [-4500, -7000, 4500, -1400], 420, (x, y) => way(x, y) > 420 && clr(x, y) && open(x, y, 120) && off(x, y) < -120, (x, y, i) => S(rock(pick([26, 36, 46]), 1 + i % 5, false), x, y, rr(0, 360))); scatter(46, [-4600, -6800, 4600, -1300], 200, (x, y) => way(x, y) > 280 && open(x, y, 60) && rnd() < sst(-7000, -1500, y), (x, y, i) => { const s = pick([1, 1.8, 2.8]); S(toadstoolCluster(s, 0xc8442e, 1 + i % 3), x, y, rr(0, 360)); if (s > 2) round(x, y, 26, 120, { walk: true }); });
  ROOT.forEach((q, i) => { M.Shape('groot|' + i, shape((G) => C.greatRoot(G, q.p.map(([x, y, z]) => [x - q.p[2][0], y - q.p[2][1], h(x, y) + z]), q.r, q.r * 0.7, 13 + i, { S: 14, M: 46, thorns: 18, shelves: 10 })), V(q.p[2][0], q.p[2][1], 0)); const L = new Line(q.p, 2); for (let s = 0; s < L.L; s += q.r * 1.1) { const [x, y, , , z] = L.at(s), r = q.r * (1 - 0.3 * s / L.L); if (z < -r || z > 420 + r) continue; M.Solid(V(x, y, h(x, y) + z), V(r * 1.7, r * 1.7, r * 1.8), false, s); if (z - r < 235) K.nav(x, y, r + 40, (u, v) => Math.hypot(u, v) < r + 34); } });

  // ---- the outer ward: round houses in hats round its edges, the stables, the forge, the drill yard, a king in the middle of the way
  for (const sd of [-1, 1]) { for (let y = 500; y < 6000; y += 1500) { put(C.cwall(1500, 1000, 220, 4 + (y / 1500 | 0)), sd * 4330, y + 700, h(sd * 4200, y + 700) - 20, 90, 1); put(C.ctower(260, 1250, (y / 500 | 0) + 5, (y / 1500 | 0) % 2 ? 'red' : 'teal', 3.2, 1, y), sd * 4360, y - 60, h(sd * 4200, y) - 30, 0, 1); round(sd * 4360, y - 60, 300, 1300); } }
  { const z = h(0, 6100) - 10; put(C.archWall(1500, 1250, 300, 620, 720, 6), 0, 6190, z, 0, 1); for (const sd of [-1, 1]) body(sd * 530, 6190, 440, 320, 1250); M.Solid(V(0, 6190, z + 1000), V(620, 320, 560), false); M.Blocker(V(0, 6500, z + 1000), V(1700, 60, 2400)); for (const sd of [-1, 1]) M.Blocker(V(sd * 640, 6430, z + 1000), V(60, 200, 2400)); for (const sd of [-1, 1]) { put(C.ctower(340, 1650, 17 + sd, sd > 0 ? 'teal' : 'red', 3.2, 1.1, sd > 0 ? 0.4 : 2.7), sd * 980, 6170, z - 20, 0, 1); round(sd * 980, 6170, 390, 1800); put(C.cwall(2500, 1150, 240, 9 + sd), sd * 2500, 6210, z - 10, 0, 1); body(sd * 2500, 6210, 2500, 280, 1150); put(C.wallBanner(220, 640, C.CC.cloth, 5 + sd), sd * 470, 6030, z + 1080, -90, 1); } }
  put(C.keepFar(), 0, 15200, 500, 0, 2.1); put(C.keepRock(), 0, 15200, 500, 0, 2.1);
  const house = (x, y, r, H2, hat, a) => { S(C.ctower(r, H2, (Math.abs(x + y) % 11) + 1, hat, 2.7, 0.9, a), x, y, 0, 1, -40); round(x, y, r * 1.16, H2 + 200); };
  for (const [x, y, r, H2, hat, a] of [[-3650, 700, 270, 480, 'straw', 1], [-2900, 520, 210, 420, 'red', 2.4], [3650, 620, 280, 520, 'moss', 0.6], [2850, 480, 220, 430, 'teal', 4], [-3700, 5400, 290, 560, 'teal', 2], [3650, 5450, 270, 500, 'straw', 5], [2900, 5650, 210, 440, 'red', 1.2]]) house(x, y, r, H2, hat, a);
  S(stableBlock(6, 1), -3750, 2300, 90); body(-3750, 2300, 1560, 480, 420, 90); for (const y of [1700, 2900]) { S(haystack(180, 320, 1), -3150, y, rr(0, 90), 0.6); round(-3150, y, 110, 180); } S(trough(160), -3250, 2300, 90); body(-3250, 2300, 60, 170, 60); S(cart(1, 1), -2850, 1500, 60); body(-2850, 1500, 200, 130, 110, 60);
  S(smithy(1), -3300, 4750, -40); body(-3300, 4750, 620, 520, 460, -40); S(anvil(), -2850, 4500, 30); round(-2850, 4500, 50, 80); S(woodpile(220, 4, 1), -3600, 4200, 90); body(-3600, 4200, 60, 220, 110, 0); K.lit(-3000, 4600, h(-3000, 4600) + 180, { r: 1, g: 0.55, b: 0.22 }, 900);
  for (const [x, y, a] of [[2700, 1500, 180], [3000, 1650, 180], [2550, 1850, 180]]) { S(dummy(1), x, y, a); round(x, y, 34, 170); } for (const [x, y] of [[3700, 1500], [3700, 1900], [3700, 2250]]) { S(archeryButt(), x, y, 180); round(x, y, 62, 150); } for (const [x, y, a] of [[2450, 1150, 90], [3400, 4600, 60], [-1700, 700, 0], [1650, 700, 0]]) { S(weaponRack(400, 1), x, y, a); body(x, y, 400, 60, 150, a); } for (const [x, y] of [[3400, 4200], [3330, 4290], [3470, 4310], [2050, 480], [-2150, 5650], [-2050, 5700], [2100, 5700]]) { S(crate(80, 1), x, y, rr(0, 90)); body(x, y, 84, 84, 80); }
  S(well(70), -2100, 2250, 0, 1.4); round(-2100, 2250, 120, 200); for (const [x, y] of [[-900, 1000], [900, 1000], [-1500, 5600], [1500, 5600]]) { K.king(x > 0 ? 1 : 0, x, y, x > 0 ? 180 : 0, 1.35); round(x, y, 135, 500); } for (const [x, y] of [[-480, 500], [480, 500], [-640, 5750], [640, 5750], [-1900, 3300], [1900, 3300]]) { { const B = brazier(0); S(B.main, x, y); K.glow(B.glow, x, y, h(x, y)); } round(x, y, 46, 170); K.lit(x, y, h(x, y) + 190, { r: 1, g: 0.62, b: 0.28 }, 900); }
  scatter(34, [-4000, 300, 4000, 5900], 260, (x, y) => open(x, y, 90) && Math.hypot(x, y - 3300) > 1500 && Math.abs(x) > 620, (x, y, i) => { if (i % 3 === 0) S(rubble(120, 1 + i % 2, true), x, y, rr(0, 360)); else if (i % 3 === 1) S(toadstoolCluster(pick([1.4, 2.2, 3]), 0xc8442e, 1 + i % 3), x, y, rr(0, 360)); else S(bush(70, 0x7a7a3e, 0, 1 + i % 3), x, y, rr(0, 360), 1, -8); });

  const spots = { spawn: [0, -8250], yaw: Math.PI, exit: [0, 5450], textYaw: -90, box: [700, 5400], bench: [-700, 5400], benchYaw: -90, chest: [700, 5400], chestYaw: -90, ammo: [-420, -7900], ammoYaw: 60 };
  return { terrain: T, spots, noSector: true, keep: [[0, -690, 700], [BREACH[0], -690, 800]], bossAt: [0, 4200], turf: { flowers: 0.01, tall: 20 } };
}
void THREE; void R; void clamp;
