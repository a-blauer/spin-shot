// (NOTES 580) Chapter 6, the end of it: The Big Throne. The dwarves built their last hall on the edge of the land, with one side open to the sea; the smallest goblin there ever was has had himself made king in it. He drank
// all of his granny's brew at once and went through the roof with his head, which is why there is so much sky in here. What stands and what lies about is here; what can go over or go to pieces (the wall by the king of gold,
// the two of them, the masks), the sea, and himself: pipsqueak.js.
//
// Local frame: x across (+x is on your left), y the way you look when you come in; the sea is on your right (-x) and behind his chair (+y). In by the gate at y -3,960.
import * as THREE from 'three';
import { V, R as Rot } from './mapkit.js';
import { Terrain, hills, nz, sst, lerp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_throne.js';
import * as D from './props_dwarf.js';
import * as R from './props_red.js';
import * as B from './props_gob.js';
import * as H from './props_hoard.js';
import * as Y from './props_granny.js';

const { TH } = P, DG = 57.2958, TAU = Math.PI * 2, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const SEAZ = -1750;      // how far down the sea is
export const STAT = [[-2480, 2775, 1], [2480, 2775, -1]];      // the two kings of gold; which way they look (1: at +x)
export const HOLE = [-TH.WX, 2775];                                 // where the wall gives
// open floor: the hall, less his chair and what is heaped up on either side of it, less the two of gold
export const inHall = (x, y, m = 0) => Math.abs(x) < TH.W - m && y > TH.D0 + m && y < 3850 - m && !(Math.abs(x) < 1480 + m && y > 2760 - m) && !STAT.some(([a, b]) => Math.hypot(x - a, y - b) < 330 + m);
export const floorAt = (x, y) => { const [y0, y1, z, w] = TH.DAIS; return z * sst(y0, y1, y) * (1 - sst(w - 30, w + 60, Math.abs(x))); };
function height(x, y) {
  let z = floorAt(x, y); const sea = Math.max(sst(-3980, -4700, x), sst(4460, 5200, y) * (1 - sst(4200, 5600, x))); z = lerp(z, SEAZ - 700, sea); const hill = sst(3700, 5400, x) * (1 - sst(3200, 5200, y)); z += hill * (900 + 420 * hills(x, y, 1500, 7)); const front = sst(-4300, -6000, y) * (1 - sea); return z + front * 260 * hills(x, y, 1700, 3);
}
const GR = [0xb0a08c, 0xa2927e, 0xbcac98, 0x988874, 0xaa9a88];
function paint(Q) {
  const g = Q.g; Q.all(0xa8644a); Q.blots(420, 200, 760, [0xb0705a, 0x9a583f, 0xba7a5e], 0.35); Q.blots(300, 60, 240, [0x8a8450, 0x9a9458, 0x7c7a48], 0.35, (x, y) => Math.abs(x) > 3700 || Math.abs(y) > 4200);
  g.fillStyle = '#6e6258'; g.fillRect(-3560, -4100, 7120, 8300);
  // the dwarves' floor: great slabs, a dark band along the walls with brass in it, a ring in the middle with their hammer
  const s = 465; for (let j = -9; j < 9; j++) for (let i = -8; i < 8; i++) { const x = i * s, y = j * s + 60, id = i * 7 + j * 31; if (Math.abs(x + s / 2) > 2800 + 200) continue; const c = GR[Math.floor(wv(id) * 5)]; if (wv(id * 3.3) < 0.22) { const h = s / 2; if (wv(id * 5) < 0.5) { Q.tile(x, y, s, h, c, 6); Q.tile(x, y + h, s, h, GR[Math.floor(wv(id + 9) * 5)], 6); } else { Q.tile(x, y, h, s, c, 6); Q.tile(x + h, y, h, s, GR[Math.floor(wv(id + 9) * 5)], 6); } } else Q.tile(x, y, s, s, c, 6); }
  for (const e of [-1, 1]) for (let i = 0; i < 26; i++) { const y = -4000 + i * 310; Q.slab(e * 2905, y + 155, 330, 310, 0, i % 2 ? 0x564c48 : 0x625852, 5); Q.slab(e * 2905, y + 155, 116, 116, 45, 0xc89a48, 3); Q.slab(e * 3290, y + 155, 420, 310, 0, GR[i % 5], 6); }
  { const y = -300, ring = (r0, r1, n, L, o = 0) => Q.ringOf(0, y, r0, r1, n, L, o); Q.unlay((q) => q.arc(0, y, 1250, 0, 7)); ring(0, 1250, 1, [0x6a5e56]); ring(1130, 1240, 48, [0x5a504a, 0x665c54]); ring(1096, 1126, 60, [0xc89a48, 0xb88a3c]); ring(620, 1090, 24, [0xb4a490, 0xa69682, 0xc0b09a]); ring(590, 616, 40, [0xc89a48, 0xb88a3c]); ring(0, 586, 1, [0x5e544e]); }
  // what the carpet hides of it; what has been dropped, dragged and spilt since; and the prints of a pair of boots a good deal too big
  Q.blots(150, 70, 330, [0x7a6a5a, 0x8c7c6a, 0x665848], 0.26, (x, y) => Math.abs(x) < 3400 && Math.abs(y) < 3950, [-3400, -3950, 3400, 3950]); Q.blots(46, 40, 150, [0x5a4a40, 0x4c3e38], 0.34, null, [-3000, -3600, 3000, 2300]); Q.blots(26, 60, 190, [0x7a9a48, 0x8aac54], 0.30, null, [1500, 2100, 2900, 3700]);
  const boot = (x, y, a, e, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(e * 6, 62, 74, 104, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-e * 4, -92, 56, 54, 0, 0, 7); g.fill(); g.restore(); }; for (const [x, y, a, e] of [[-620, 1500, 0.3, 1], [-960, 1060, 0.5, -1], [-1080, 560, 0.1, 1], [-1480, 160, 0.4, -1], [900, 1900, -0.6, 1], [1330, 1500, -0.8, -1], [1500, 980, -0.3, 1], [1900, 620, -0.5, -1]]) boot(x, y, a, e, 'rgba(66,52,46,0.42)');
}
export const at = (x, y, a, u, v) => { const c = Math.cos(a / DG), q = Math.sin(a / DG); return [x + u * c - v * q, y + u * q + v * c]; };
// what stands in the sea, for the foam round it (pipsqueak.js): [x, y, how wide]
export const ROCKS = [[-6600, 900, 470], [-8300, 4600, 760], [-5900, 5900, 380], [-11800, 1200, 1300], [-2600, 8200, 520], [1500, 9800, 860], [-15500, 8800, 1700], [-9200, -3600, 620], [5200, 12500, 1500], [-3900, 13800, 1100]];

export function buildThrone(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 2600, height, paint, stones: true, rock: 0xa85c44, rock2: 0x86463a, px: 8, pads: [] }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 580), { S, put, glow, round, body, lit, light, h } = K, solid = (x, y, z, w, d, hh, yaw = 0) => M.Solid(V(x, y, z), V(w, d, hh), false, yaw);
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!inHall(wx - cx, wz - cy, 30)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ================================================================ the dwarves' hall: its pillars, the walls between them, the gate you came in by
  const { PX, PY, BY, WX, EY, AX } = TH; for (const e of [-1, 1]) PY.forEach((y, i) => { put(P.pillar((i + (e > 0 ? 0 : 2)) % 3), e * PX, y, 0); solid(e * (PX + 40), y, 1000, 560, 500, 2100); });
  for (const e of [-1, 1]) BY.forEach((y, i) => { if (e < 0 && i === 3) return; const k = e < 0 ? [1, 1, 1, 0][i] : [2, 0, 3, 0][i]; put(P.wallBay(k), e * WX, y, 0, e > 0 ? -90 : 90); });      // (the last one on the sea side is the fight's: it goes)
  solid(WX + 80, 0, 1000, 240, 8300, 2300); solid(-WX - 80, (-4150 + BY[3] - 760) / 2, 1000, 240, BY[3] - 760 + 4150, 2300); solid(-WX - 80, 4000, 1000, 240, 900, 2300); solid(-WX - 80, BY[3], 1880, 240, 1560, 420);
  { const w = PX - 190 - 1262, x = 1262 + w / 2; for (const e of [-1, 1]) { put(P.wallBay(e > 0 ? 0 : 3, Math.round(w)), e * x, -EY, 0, 180); solid(e * x, -EY - 80, 1000, w + 60, 240, 2300); } put(D.gateFrame(), 0, -EY - 20, 0, 180, 0.72); for (const e of [-1, 1]) put(D.gateLeaf(e), e * D.GW * 0.72, -EY - 60, 0, e > 0 ? 180 : 180, 0.72); solid(0, -EY - 60, 900, 2 * 1290, 200, 2100); }
  // ---- the side over the sea: two pillars more, three openings, a wall to lean on
  for (const e of [-1, 1]) { put(P.pillar(e > 0 ? 1 : 0), e * AX, EY, 0); solid(e * AX, EY + 20, 1000, 420, 420, 2100); } for (const [x, w, k] of [[0, 2 * (AX - 186), 0], [-(AX + PX) / 2, PX - AX - 372, 1], [(AX + PX) / 2, PX - AX - 372, 0]]) { put(P.arcade(k, Math.round(w)), x, EY, 0); put(D.parapet(Math.round(w), k), x, EY + 40, h(x, EY)); solid(x, EY + 40, 60, w, 110, 160); M.Blocker(V(x, EY + 40, 1100), V(w + 60, 60, 2000)); }
  put(P.curtain(1, 0), -(AX + PX) / 2, EY, 60); put(P.curtain(-1, 1), (AX + PX) / 2, EY, 60);
  // ================================================================ overhead: beams from pillar to pillar, whole over the door and over the sea; where he stood up they are stumps. Slabs on them, as many as are left
  for (const [i, y] of PY.entries()) { if (i === 2 || i === 3) for (const e of [-1, 1]) put(P.beamStump([0, 0, e > 0 ? 1240 : 860, e > 0 ? 780 : 1050][i], i + (e > 0 ? 0 : 1)), e * (PX - 120), y, TH.H, e > 0 ? 180 : 0); else put(P.beam(2 * PX - 240, i), 0, y, TH.H); } for (const e of [-1, 1]) put(P.beam(7400, e > 0 ? 0 : 1), e * PX, 0, TH.H - 2, 90);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) { const x = -2790 + i * 930, k = j === 1 && (i === 2 || i === 3 || i === 4) ? (i === 3 ? 4 : 2) : (i + j) % 2; put(P.ceil(k), x, -3230 + j * 925, TH.H + 298, j === 1 && k > 1 ? 0 : 90 * ((i * 3 + j) % 4)); }
  for (const [x, y, k, a] of [[2790, -1380, 1, 0], [2790, -460, 3, 90], [2790, 480, 0, 90], [2790, 1400, 4, 90], [2790, 2330, 2, 180], [2790, 3260, 0, 0], [1880, -1380, 3, 0], [-2790, -1380, 4, -90], [-2790, 480, 3, -90], [0, 3560, 3, 180], [-1860, 3500, 2, 90], [1860, 3480, 1, 0]]) put(P.ceil(k), x, y, TH.H + 298, a);
  // what he brought down with him has been swept into the corners
  for (const [x, y, k, a, s] of [[2900, -3560, 0, 30, 1], [2650, -3700, 2, 80, 1], [-2880, -3600, 1, 200, 1], [-2700, -3380, 3, 10, 1.1], [2960, -1500, 1, 65, 1], [-2960, -1150, 0, 110, 0.9]]) { put(P.wallBit(k), x, y, (k === 3 ? 24 : 62) * s, a, s, Rot(8 * (k - 1.5), a, 5 * (k - 1))); body(x, y, 340, 190, 190, a); }
  // ================================================================ his chair. A chest for a seat; round it everything he thinks a king should have, and it belonged to somebody
  { const [y0, y1, Z, W] = TH.DAIS, n = 5, d = (y1 - y0) / n; for (let i = 0; i < n; i++) put(P.tread(i, W), 0, y0 + (i + 0.5) * d, h(0, y0 + (i + 0.5) * d) + 4, 0); for (const e of [-1, 1]) for (const [k, y] of [[0, 3240], [1, 3790]].entries()) put(P.daisSide(k ? 460 : 640, k), e * (W + 16), y[1], 0, e > 0 ? 90 : -90);
    const X = 0, SY = TH.SEAT, z = Z; put(P.seat(), X, SY, z); put(P.cushion(470, 300, 0), X, SY - 12, z + P.CH.z - 26); solid(X, SY + 260, 460, 1240, 1200, 900); solid(X, SY + 330, 1200, 1200, 620, 2300);
    // the back of it: a shield as big as a cart, seven swords like the rays of the sun, two harps, and a board on which his face is as large as he would like to be
    const by = SY + 420; put(H.shieldBig(1), X, by, z + 1320, 0, 0.84); for (let i = 0; i < 7; i++) { const a = (i - 3) * 25; put(H.sword(i), X + 260 * Math.sin(a / DG), by + 60 + 4 * i, z + 1320 + 260 * Math.cos(a / DG), 0, 0.40, Rot(-a, 0, 0)); } put(P.faceShield(0), X, by - 168, z + 1330, 0, 1.18);
    for (const e of [-1, 1]) { put(H.harp(), X + e * 640, by - 10, z + 40, e > 0 ? 0 : 180, 0.84); put(H.candelabra(e > 0 ? 0 : 1), X + e * 900, SY + 90, z, e * 20, 0.62); put(B.wagonWheel(1), X + e * 575, SY - 60, z + 250, 90, 1.25); put(B.wagonWheel(0), X + e * 585, SY + 250, z + 226, 90, 1.2); put(H.goblet(e > 0 ? 0 : 2), X + e * 720, SY - 300, z + 8, 0, 0.26); }
    // his arms lie on two barrels that somebody else had filled
    for (const e of [-1, 1]) { const q = Rot(0, 0, 90); void q; put(H.jar(e > 0 ? 0 : 1), X + e * 1130, SY + 40, z - 6, 40, 0.62); put(P.heap(e > 0 ? 0 : 1), X + e * 990, SY - 160, z, 0, 0.9); put(P.heap(e > 0 ? 2 : 3), X + e * 1006, SY + 420, z, 60, 1.12); put(H.stack(7, e + 1), X + e * 1282, SY - 210, z, 0, 0.42); put(H.stack(4, e + 2), X + e * 1270, SY - 60, z, 0, 0.40); solid(e * 1010, 3420, 260, 940, 1080, 700); }
    for (const [x, y, k, sz] of [[700, 2380, 0, 1], [-760, 2400, 3, 1], [1180, 2360, 5, 0.9], [-1300, 2420, 2, 1], [560, 2180, 1, 0.7]]) put(H.scatterCoins(k), x, y, 3, k * 50, sz * 0.8);
    // the board he is measured on; the pot he drank, all of it, and what ran out of it
    put(P.measure(), 1560, 3560, 0, 8); body(1560, 3560, 260, 90, 2300, 8); put(Y.bigPot(), 2060, 3330, 372, 40, 1.12, Rot(74, 30, 0)); round(2060, 3330, 360, 620); round(1740, 3100, 230, 620); put(Y.dregs(), 2060, 3300, 5, 20, 1.0);
  }
  // ================================================================ the carpet, from the gate to the foot of the steps, and up them
  for (let i = 0; i < 10; i++) { const y = -3560 + i * 616; if (y > 2230) break; put(P.carpet([0, 1, 2, 3, 4, 5][i % 6]), i % 2 ? 6 : -5, y, 1 + 0.4 * (i % 2), i === 4 ? 1.2 : i === 7 ? -1 : 0); }
  // ================================================================ his face, wherever there was a nail
  for (const e of [-1, 1]) for (const [i, y] of PY.entries()) { if (i === 0 || i === 4) continue; put(P.flag((i + (e > 0 ? 0 : 1)) % 3), e * (PX - 214), y, 1830, e > 0 ? -90 : 90); } for (const [x, y, a] of [[-AX, EY - 216, 0], [AX, EY - 216, 0]]) put(P.flag(x > 0 ? 0 : 1), x, y, 1830, a);
  for (const [x, y, a, z, k] of [[WX - 60, BY[1], -90, 1020, 0], [WX - 60, BY[3], -90, 1020, 1]]) put(P.faceShield(k), x, y, z, a, 1.1);
  for (const [n, [x, y, a]] of [[PX - 188, -3700 + 0, -90], [PX - 188, -1850, -90], [-PX + 188, -1850, 90], [PX - 188, 0, -90], [-PX + 188, 0, 90], [PX - 188, 1850, -90], [-PX + 188, 1850, 90], [-AX, EY - 190, 0], [AX, EY - 190, 0]].entries()) { if (n === 0) continue; const z = 640, [u, v] = at(x, y, a, 0, -120); put(P.sconce(), x, y, z, a); glow(P.sconceGlow(), x, y, z, a); light(u, v, z + 120, 0xffa850, 900, n < 3 ? 0.55 : 0.34, 5200); if (n < 3) lit(u, v, z + 120, { r: 1, g: 0.66, b: 0.3 }, 1000); }
  // ================================================================ loot along the walls, between one pillar and the next
  for (const [x, y, k, a, s] of [[3190, -2500, 1, 0, 0.9], [3200, -640, 0, 40, 1.0], [3190, 1160, 3, 0, 0.9], [-3200, -2440, 2, 0, 0.95], [-3200, -660, 1, 0, 1.0], [-3190, 1200, 0, 0, 0.92]]) { put(P.heap(k), x, y, 0, a, s); round(x + Math.sign(x) * 60, y, 200, 150); }
  for (const [p, x, y, z, a, s, r] of [[H.candelabra(1), 3240, -3060, 0, 60, 0.44, 90], [H.jar(1), 3230, -1130, 0, 20, 0.5, 120], [H.goblet(1), 3210, 700, 0, 0, 0.42, 100], [H.jar(2), 3230, 2400, 0, 70, 0.56, 130], [H.candelabra(0), -3240, -3000, 0, 0, 0.44, 90], [H.goblet(0), -3220, -1180, 0, 0, 0.44, 110], [H.jar(0), -3230, 660, 0, 40, 0.5, 120], [H.stack(9, 2), -3210, -300, 0, 0, 0.5, 80], [H.stack(6, 1), 3190, -2880, 0, 0, 0.5, 80]]) { put(p, x, y, z, a, s); round(x, y, r, 300); }
  for (const [x, y, k] of [[3180, 1480, 0], [-3170, -2060, 1], [3170, -1420, 2], [-3180, 880, 3]]) { put(B.junk(k), x, y, -9, k * 70, 1.1); round(x, y, 90, 120); } put(H.harp(), 3300, -2140, 10, 80, 0.5); put(H.sword(2), 3330, 340, 1290, -90, 0.38, Rot(172, -90, 0)); put(H.shieldBig(2), 3340, -330, 330, -90, 0.52, Rot(0, -90, 12)); put(H.bigRing(1), -3330, -2720, 60, 90, 0.6); put(H.crownBig(1), 3140, 3380, 0, 20, 0.34); round(3140, 3380, 230, 260);
  // ================================================================ what the king of gold on the left stands on (the other, and both of them, are the fight's)
  for (const [x, y, e] of STAT) { put(P.plinth(), x, y, 0, e > 0 ? 90 : -90); body(x, y, 600, 640, 236, 0); }
  // ================================================================ outside: the hill the hall is cut into, over the wall on the left; rocks in the sea
  for (const [x, y, z, k, a, s] of [[6500, -1500, -300, 1, 20, 1.15], [7600, 2600, -900, 0, 70, 1.35], [5400, -5200, -300, 3, 130, 1.0], [8200, -5600, -200, 2, 10, 1.3], [1200, -7300, -300, 2, 60, 0.9]]) put(R.butte(k), x, y, z, a, s);
  ROCKS.forEach(([x, y, r], i) => { const k = i % 4, big = r > 700; if (big) put(R.butte(k), x, y, SEAZ - 420, i * 50, r / [1250, 900, 1700, 1100][k]); else put(R.needle(k), x, y, SEAZ - 120, i * 70, r / [120, 140, 128, 156][k] * 0.86); }); put(R.arch(1500, 900, 1), -7500, 2560, SEAZ - 120, 78, 1.25);      // (he sails out under it)
  
  for (let i = 0; i < 9; i++) { const y = -3300 + i * 960 + (i === 5 ? -160 : i === 8 ? 260 : 0); if (i === 6 || i === 7) continue; put(R.butte([0, 3, 1][i % 3]), -5250 - 220 * (i % 2), y, SEAZ - 900 - 300 * wv(i), i * 40, 0.78); } for (let i = 0; i < 7; i++) put(R.butte([2, 0, 3][i % 3]), -3300 + i * 1150, 5650 + 180 * (i % 2), SEAZ - 1050 - 260 * wv(i + 4), i * 60, 0.78);
  for (const [x, y, k] of [[-3780, 1500, 0], [-3820, 3500, 1], [-3760, -900, 2], [-2100, 4260, 1], [900, 4300, 0], [2500, 4240, 2]]) put(R.tuft(k), x, y, h(x, y) - 6, k * 90, 1.4); for (const [x, y, k] of [[-3800, 600, 1], [1900, 4280, 0]]) put(R.sage(k), x, y, h(x, y) - 6, k * 90, 1.2);
  light(0, 600, 900, 0xfff0d0, 2600, 0.22, 9000); light(0, 3300, 900, 0xffd890, 1500, 0.42, 9000);
  M.Blocker(V(-4040, BY[3], 1000), V(60, 1900, 2400)); for (const e of [-1, 1]) M.Blocker(V(-3760, BY[3] + e * 800, 1000), V(620, 60, 2400));      // as far out as anybody gets through the hole in the wall
  const spots = { spawn: [0, -3380], yaw: Math.PI, exit: [0, -3180], textYaw: 90, box: [820, -3620], bench: [-820, -3620], benchYaw: 90, chest: [820, -3620], chestYaw: 90, ammo: [-1250, -3560], ammoYaw: 60, ammoMore: [[2780, 1850, 180], [-2780, 0, 0]], press: [1250, -3560], pressYaw: 120 };
  return { terrain: T, spots, noSector: true, keep: [[0, 0, 5600]], turf: false };
}

// what is in the air of it: motes where the sun comes down through the roof; now and then something shines on a heap
export function throneAir(g, dt, A) {
  const [cx, cy] = A.c, st = (throneAir.st ||= { m: 0, s: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q = (x, y, z) => new THREE.Vector3(x, y, z), c = g.camera.position, x0 = c.x - cx, y0 = c.z - cy;
  st.m += dt * 9; while (st.m > 1) { st.m -= 1; const x = x0 + rnd(-1500, 1500), y = y0 + rnd(-1500, 1500); if (Math.abs(x) > 2600 || y < -1000 || y > 3400) continue; g.fx.add({ pos: Q(cx + x, rnd(60, 1100), cy + y), vel: Q(rnd(6, 34), rnd(-14, 10), rnd(-16, 16)), drag: 0.02, life: rnd(3, 6), size0: rnd(5, 9), size1: 5, c0: [1, 0.94, 0.74, 0.6], c1: [1, 0.94, 0.74, 0], fadeIn: 1, fadeOut: 2, tex: 'FX_Disc', kind: 'fx', glow: 0.4 }); }
  st.s += dt * 2.4; while (st.s > 1) { st.s -= 1; const e = Math.random() < 0.5 ? -1 : 1, on = Math.random() < 0.4, x = on ? e * rnd(840, 1380) : e * rnd(3080, 3260), y = on ? rnd(2960, 3500) : [-2500, -640, 1160][Math.floor(rnd(0, 3))] + rnd(-160, 160); g.fx.add({ pos: Q(cx + x, (on ? 190 : 90) + rnd(0, 70), cy + y), vel: Q(0, 6, 0), life: 0.7, size0: 6, size1: rnd(46, 80), rot: rnd(0, 90), rotVel: 90, c0: [1, 0.95, 0.7, 0.9], c1: [1, 0.95, 0.7, 0], fadeIn: 0.2, fadeOut: 0.4, tex: 'FX_Glow', glow: 1 }); }
}
void TAU;
