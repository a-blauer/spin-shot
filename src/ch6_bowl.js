// (NOTES 578) Chapter 6, the third map: The Bowl, at night. Under the stands first, among the poles that hold them up and the cages where fighters wait; then out through the king's mouth into the ring, with all of
// Goblin Hills sitting round it and a troll on a chain in the middle; and at the far end the king's own gate, his steps, and the place where his chair stands. What happens there: rules_bowl.js; Tiny: tiny.js,
// tiny_ai.js; the crowd: stands.js.
//
// Local frame: x across (+x is on your left), y the way you go; the ring's middle is at 0, 0. In at y -7,700, out at y 7,900.
import * as THREE from 'three';
import { R as Rot, V } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as R from './props_red.js';
import * as B from './props_gob.js';
import * as X from './props_fling.js';
import * as P from './props_bowl.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const RING = P.RR, FLOOR = 2530, HZ = -200, TOP = 640, MOUTH = [0, -2610], KGATE = [0, 2690], OUTG = [0, 7960];
export const HALL = [-1900, -8000, 1900, -2930], STAIR = [770, 2790, 4560], TERR = [-1960, 4540, 1960, 7930];
// the pieces of the round, by number: 0 is over the king's gate (north), 15 over the mouth. Which of them have a way in for goblins; between which there is a fire on the rim
export const HATCHES = [4, 7, 11, 19, 23, 26], FIRES = [3, 8, 12.5, 17.5, 22, 27], angOf = (i) => (90 + i * P.SEG) / DG, gap = (i) => { const k = ((i % 30) + 30) % 30; return k <= 1 || k === 29 || (k >= 14 && k <= 16); };
export const polar = (i, r) => [Math.cos(angOf(i)) * r, Math.sin(angOf(i)) * r];
// the doors of the cages, from which some of them come: [x, y, which way it looks]
export const CAGES = [-7250, -6420, -5590, -4760, -3930].flatMap((y, i) => [[1640, y, -90, i], [-1640, y, 90, i + 1]]);
export const COLS = [-7420, -6540, -5660, -4780, -3900].flatMap((y, i) => [[790, y, i], [-790, y, i + 1]]);
export const RAMP = [-3720, -2960];
export const inHall = (x, y) => y < -2500 && Math.abs(x) < 2050;
export const land = (x, y) => Math.hypot(x, y) < FLOOR || (Math.abs(x) < 430 && y > -3010 && y < -2400) || (Math.abs(x) < 1830 && y > HALL[1] + 60 && y < HALL[3] - 40) || (Math.abs(x) < 700 && y > 2400 && y < 2830) || (Math.abs(x) < STAIR[0] - 40 && y > 2780 && y < 4600) || (Math.abs(x) < TERR[2] - 60 && y > TERR[1] + 20 && y < TERR[3] - 60) || (Math.abs(x) < (y > TERR[3] + 90 ? 560 : 430) && y > TERR[3] - 80 && y < 8840);
function height(x, y) {
  const r = Math.hypot(x, y); let z = 260 * hills(x, y, 1700, 6) + 120; z = lerp(0, z, sst(4700, 6200, r));
  // under the stands of the south; up out of it into the ring
  { const m = (1 - sst(1960, 2160, Math.abs(x))) * sst(-2750, -3000, y) * (1 - sst(-8300, -8700, y)); z = lerp(z, HZ + 200 * sst(RAMP[0], RAMP[1], y) ** 0.9 + 6 * nz(x, y, 300, 4), m); }
  // the king's steps, and the top of them
  { const m = (1 - sst(2200, 2700, Math.abs(x))) * sst(2700, 2760, y) * (1 - sst(9000, 9700, y)), q = Math.max(0, Math.min(1, (y - STAIR[1]) / (STAIR[2] - STAIR[1]))); z = lerp(z, TOP * q + 7 * nz(x, y, 340, 5) * sst(4700, 5000, y), m); }
  if (r < 2700) z = lerp(z, 7 * nz(x, y, 420, 8), 1 - sst(2560, 2690, r)); return z;
}
const EARTH = [0xb07858, 0xa46c4e, 0xbc8460, 0x986248];
function paint(q) {
  q.all(0xa87052); q.blots(520, 240, 820, EARTH, 0.32); q.blots(520, 70, 280, [0xba805e, 0x9c664a, 0xb0745a], 0.3); q.blots(260, 24, 66, [0x8c5a42, 0xc4906c, 0x966048], 0.4);
  // the sand of the ring; how far the chain lets him go, trodden dark; where he runs up and down at the end of it
  q.blot(0, 0, 2700, 0xc89468, 0.75, 1, 3, 0.08); q.blot(0, 0, 2350, 0xd2a074, 0.4, 1, 5, 0.3); q.blot(0, 0, 1420, 0x9a6448, 0.72, 1, 9, 0.12); q.blot(0, 0, 1240, 0x8c5840, 0.45, 1, 12, 0.2); const c = (r, w, col, k, rag) => q.stroke(new Line(Array.from({ length: 49 }, (_, i) => [Math.cos(i / 48 * 6.2832) * r, Math.sin(i / 48 * 6.2832) * r]), 0), w, col, k, { rag }); c(1060, 330, 0x7e4c38, 0.55, 0.8); c(800, 120, 0x6e4030, 0.45, 1); c(1300, 60, 0x6e4030, 0.4, 1); q.blot(0, 0, 420, 0x7a4a38, 0.5, 1, 15, 0.3);
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 1500 + 950 * wv(i * 3); q.blot(Math.cos(a) * r, Math.sin(a) * r, 70 + 110 * wv(i), i % 3 ? 0xb07a56 : 0x8a4a34, 0.5, 1, i, 0.5); }
  // the hall's floor: straw and what has been trodden into it; the king's place: a carpet somebody has walked bare
  for (let i = 0; i < 40; i++) { const x = (wv(i * 3) - 0.5) * 3500, y = -7900 + 4800 * wv(i * 5 + 1); q.blot(x, y, 130 + 200 * wv(i), i % 3 ? 0x7c5240 : 0xb89458, 0.5, 1, i, 0.5); } q.stroke(new Line([[0, -7900], [60, -6400], [-50, -4900], [0, -3500], [0, -2300]], 3), 620, 0x966048, 0.6, { rag: 0.7 }); q.stroke(new Line([[0, 2500], [0, 4600], [0, 6000], [0, 7900]], 3), 620, 0x8a3a30, 0.62, { rag: 0.35 }); q.stroke(new Line([[0, 4600], [0, 6000], [0, 7900]], 3), 430, 0xa04436, 0.6, { rag: 0.5 }); q.blot(0, 6200, 1700, 0xb07a5a, 0.35, 1, 21, 0.3);
}
const at = (x, y, a, u, v) => { const c = Math.cos(a / DG), q = Math.sin(a / DG); return [x + u * c - v * q, y + u * q + v * c]; };
export const TENTS = [[1500, 5150, -70, 0], [-1520, 5200, 70, 3], [-1560, 7300, 110, 2]], CHAIR = [1330, 6450, -90], GONG = [-1500, 6250, 90];

export function buildBowl(M, O) {
  const { GM, cx, cy, hx, hy } = O, pads = [[0, 0, 5000, 5000, 0, null, 60], [CHAIR[0], CHAIR[1], 900, 1100, 0, null, 200], [0, OUTG[1], 1500, 300, 0, null, 200]];
  const Tn = new Terrain({ cx, cy, hx, hy, out: 5200, height, paint, rock: 0x9c5a48, rock2: 0x7a4236, px: 9, pads: pads.slice(1) }); GM.zones[O.zone].terrain = Tn; Tn.build(O.world, O.chunk); const K = terraKit(M, Tn, O, 37), { S, put, glow, h, round, body, light, open, nav } = K; void nav;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ================================================================ the round: wall, stands, and what is on their rim
  for (let i = 0; i < 30; i++) {
    const a = angOf(i) * DG, [x, y] = polar(i, RING), hatch = HATCHES.includes(i); if (gap(i)) continue;
    put(hatch ? P.hatch(i) : P.ringWall([0, 1, 3, 2, 1, 4, 0, 2, 1, 3][(i * 7) % 10]), x, y, h(x, y) - 2, a - 90); put(P.tier(i), x, y, 0, a - 90);
    { const [bx, by] = polar(i, RING + 70); M.Solid(V(bx, by, 215), V(570, 150, 560), false, a - 90); M.Blocker(V(bx, by, 1250), V(570, 60, 1700), a - 90); }
    { const [tx, ty] = polar(i + 0.5, RING - 14), g = gap(i + 1); if (!g || i === 28 || i === 13) { const q = (angOf(i + 0.5)) * DG - 90; put(P.torch(), tx, ty, 330, q); glow(P.torchGlow(), tx, ty, 330, q); } if (i === 2 || i === 17) { const [ux, uy] = polar(i - 0.5, RING - 14), q = (angOf(i - 0.5)) * DG - 90; put(P.torch(), ux, uy, 330, q); glow(P.torchGlow(), ux, uy, 330, q); } }
  }
  for (const [n, i] of FIRES.entries()) { const [x, y] = polar(i, RING + 1990), a = angOf(i) * DG - 90; put(P.brazier(n), x, y, P.rowZ(5), a); glow(P.brazierGlow(), x, y, P.rowZ(5), a); }
  { const rope = (i, j, s, k) => { const [x0, y0] = polar(i, RING + 1900), [x1, y1] = polar(j, RING + 1900), z = P.rowZ(5) + 560, L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * DG; put(B.bunting(Math.round(L / 50) * 50, s, k), x0, y0, z, a, 1, Rot(0, a, 0)); }; for (const [i, j, k] of [[3, 5.5, 1], [5.5, 8, 2], [8, 10.2, 3], [10.2, 12.5, 4], [17.5, 19.8, 5], [19.8, 22, 6], [22, 24.5, 7], [24.5, 27, 8]]) rope(i, j, 170, k); for (const i of [5.5, 10.2, 19.8, 24.5]) { const [x, y] = polar(i, RING + 1900); put(X.glim(1), x, y, P.rowZ(5) + 170, i * 40); } }
  for (const [n, i] of [2.6, 7.4, 11.9, 18.1, 22.6, 27.4].entries()) { const [x, y] = polar(i, 2060); light(x, y, 560, n % 2 ? 0xffb060 : 0xffa050, 1700, 0.42, 7600); }
  // ================================================================ the king's mouth, and the way through it
  { const [x, y] = MOUTH; put(P.mouth(), x, y, -6, 180); glow(P.mouthGlow(), x, y, -6, 180); for (const e of [-1, 1]) { M.Solid(V(e * 660, y - 40, 400), V(400, 200, 1400), false); M.Solid(V(e * (P.MO.w + 26), y - 180, 200), V(40, 300, 900), false); M.Solid(V(e * 960, y - 70, 400), V(300, 160, 1400), false, e * -24); } M.Solid(V(0, y - 150, 860), V(1000, 320, 640), false); M.Blocker(V(0, y - 20, 1700), V(1900, 60, 1500)); light(0, y + 420, 420, 0xffb050, 1000, 0.3, 5200); }
  // ================================================================ under the stands
  { const [x0, y0, x1, y1] = HALL, z = HZ - 4, W = 900; for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { const y = y0 + 450 + i * W; if (y > y1 - 200) continue; put(P.hallWall([2, 0, 3, 1, 0, 2][(i + (e > 0 ? 0 : 3)) % 6]), e * x1, y, z, e * -90 + (e > 0 ? 0 : 0)); } for (const e of [-1, 1]) M.Solid(V(e * (x1 + 60), (y0 + y1) / 2 + 200, 400), V(120, y1 - y0 + 700, 1500), false);
    for (let i = 0; i < 4; i++) { const x = -1350 + i * W; if (i === 1 || i === 2) continue; put(P.hallWall(i), x, y0, z, 180); } M.Solid(V(0, y0 - 40, 400), V(4000, 120, 1500), false); put(P.leaf_(1), -752, y0 - 10, z, 180 + 180); put(P.leaf_(-1), 752, y0 - 10, z, 0); void x0; put(P.over(), 0, y0 + 6, z + 730, 0, 1.0); for (const e of [-1, 1]) put(P.over(), e * 860, y0 + 4, z + 730, 0, 1.0);
    // the end of it: boards to either side of the way out and over it; further out the ring's own wall is the end of it
    for (const e of [-1, 1]) { put(P.hallWall(e > 0 ? 1 : 2), e * 940, y1, z, 0); put(P.hallWall(e > 0 ? 0 : 3), e * 1830, y1 + 4, z, 0); M.Solid(V(e * 1230, y1 + 50, 300), V(1540, 90, 1300), false); } put(P.over(), 0, y1 - 6, 512, 0); M.Solid(V(0, y1 + 40, 720), V(1000, 90, 420), false);
    // its roof, as far as the stands; from there on they are the roof
    for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const x = -1350 + i * W, y = y0 + 450 + j * W; if (y > y1 - 100) continue; const k = (i * 3 + j * 5) % 4; put(P.roof(k), x, y, HZ + P.HALLZ - 4, (i + j) % 2 ? 0 : 90); glow(P.roofGlow(i + j), x, y, HZ + P.HALLZ - 4, 0); } M.Solid(V(0, (y0 + y1) / 2, HZ + P.HALLZ + 60), V(4000, y1 - y0 + 200, 90), false);
    for (const [x, y, k] of COLS) { put(P.column(k), x, y, HZ - 4, k * 90); round(x, y, 88, 1060); } for (const [i, y] of [-7000, -6100, -5220, -4340, -3560].entries()) { for (const x of i % 2 ? [-1180, 1180] : [0]) { put(P.lantern(300, i), x, y, HZ + P.HALLZ - 34, i * 40); glow(P.lanternGlow(300), x, y, HZ + P.HALLZ - 34, i * 40); light(x, y, HZ + 560, 0xffb468, 1650, i % 2 ? 0.62 : 0.85, 5200); } }
    for (const [x, y, a, k] of CAGES) { put(P.cage(k), x, y, HZ - 6, a); const [bx, by] = at(x, y, a, 0, 214); body(bx, by, 640, 40, 420, a); for (const e of [-1, 1]) { const [sx, sy] = at(x, y, a, e * 312, 0); body(sx, sy, 44, 440, 420, a); } const [fx, fy] = at(x, y, a, 0, -208); body(fx, fy, 640, 40, 420, a); body(x, y, 330, 560, 420, a + 90); }
    // what is stacked between one cage and the next
    for (const e of [-1, 1]) for (const [i, y] of [-6835, -6005, -5175, -4345].entries()) { put(B.junk([0, 2, 3, 1][(i + (e > 0 ? 0 : 2)) % 4]), e * 1560, y, HZ - 16, i * 90 + 30, 0.95); put(B.junk((i + 1) % 4), e * 1740, y, HZ - 16, i * 70, 1.1); body(e * 1640, y, 420, 220, 300, 0); }
    for (const [x, y, k, a] of [[330, -7820, 0, 20], [-420, -7800, 2, 60], [1180, -7700, 1, 10], [-1200, -7680, 3, 50], [-1150, -3180, 1, 0], [1180, -3200, 0, 70]]) { S(B.junk(k), x, y, a, 0.9); round(x, y, 84, 110); } for (const [x, y, k] of [[1100, -5200, 0], [-1080, -6000, 1], [1060, -6880, 2], [-1100, -4350, 2]]) S(B.strawBed(k), x, y, k * 50, 1.2);
  }
  // ================================================================ the ring: his block in the middle; and here and there what is left of other evenings
  S(P.post(), 0, 0, 0, 1, -10); round(0, 0, 180, 150);
  for (const [x, y, k, a, s] of [[1720, 1240, 0, 30, 1], [-1800, 1020, 2, 70, 1], [1840, -1180, 3, 10, 1], [-1650, -1460, 1, 40, 1]]) { S(B.junk(k), x, y, a, s * 1.1); round(x, y, 100, 120); } for (const [x, y, k, a] of [[620, 1990, 0, 0], [-700, -2010, 1, 60], [2090, 160, 0, 120], [-2110, -240, 1, 30]]) { S(B.dummy(k), x, y, a); round(x, y, 40, 200); } for (const [x, y, k] of [[1500, 60, 0], [-1480, 420, 1], [260, -1640, 2], [-300, 1620, 0], [1120, -1580, 1], [-1080, 1560, 2]]) S(X.bones(k), x, y, k * 70, 1.1);
  for (const [x, y, k, a] of [[1880, -640, 1, 0], [-1240, -1900, 0, 0], [1310, 1880, 0, 0]]) { S(R.boulders(k), x, y, a, 0.62); round(x, y, 84, 130); }
  // ================================================================ the king's gate (its leaves are the rule's), the steps, the sides of the stands along them
  { const [x, y] = KGATE; put(P.kingGate(), x, y, -4, 0); for (const e of [-1, 1]) { M.Solid(V(e * (P.KG.w + 190), y + 60, 500), V(400, 400, 1700), false); M.Blocker(V(e * 1000, y + 60, 1900), V(1500, 80, 1500)); } const n = 17, L = STAIR[2] - STAIR[1]; for (let i = 0; i < n; i++) { const yy = STAIR[1] + (i + 0.5) * L / n; put(P.step(i), 0, yy, h(0, yy) + 6, 0); }
    for (const e of [-1, 1]) { const a = 90 - e * 18, [fx, fy] = [Math.cos(a / DG) * RING, Math.sin(a / DG) * RING]; put(P.flank(e > 0 ? 0 : 1), fx, fy, 0, a, 1, null); const mx = Math.cos(a / DG) * (RING + 930), my = Math.sin(a / DG) * (RING + 930); M.Solid(V(mx + e * 60, my, 500), V(1960, 120, 2200), false, a); for (let i = 0; i < 5; i++) { const yy = STAIR[1] + 180 + i * 380, zz = h(e * 800, yy); put(B.stake(i), e * 800, yy, zz + 90, i * 40); if (i % 2) { put(P.torch(), e * 800, yy, zz + 230, 0); glow(P.torchGlow(), e * 800, yy, zz + 230, 0); } } M.Blocker(V(e * (STAIR[0] + 40), (STAIR[1] + STAIR[2]) / 2 + 60, 900), V(50, L + 160, 2400)); } light(0, 3650, 760, 0xffb060, 1300, 0.36, 5600); light(0, 2050, 760, 0xffb468, 1500, 0.5, 6400); }
  // ================================================================ the king's place
  { const [x0, y0, x1, y1] = TERR, z = TOP; for (const [ax, ay, bx, by] of [[x1, y0 - 60, x1, y1], [x0, y0 - 60, x0, y1], [x0, y1, -620, y1], [620, y1, x1, y1], [x0, y0 - 40, -820, y0 - 40], [820, y0 - 40, x1, y0 - 40]]) { const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / 560)), a = Math.atan2(by - ay, bx - ax) * DG; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(ax, bx, t), y = lerp(ay, by, t), out = ay === by ? (ay > 6000 ? 0 : 180) : ax > 0 ? -90 : 90; S(B.stakes(Math.round(l / n / 10) * 10, (i * 3 + Math.round(ax + ay)) % 5), x, y, out + (out % 180 ? 180 : 180)); void a; } M.Solid(V((ax + bx) / 2, (ay + by) / 2, z + 150), V(Math.abs(bx - ax) + 90, Math.abs(by - ay) + 90, 640), false); M.Blocker(V((ax + bx) / 2, (ay + by) / 2, z + 1100), V(Math.abs(bx - ax) + 60, Math.abs(by - ay) + 60, 1500)); }
    put(P.chair(), CHAIR[0], CHAIR[1], h(CHAIR[0], CHAIR[1]) - 4, CHAIR[2]); body(CHAIR[0], CHAIR[1], 700, 900, 640, 0); for (const e of [-1, 1]) { S(B.banner(e > 0 ? 0 : 2), CHAIR[0] - 60, CHAIR[1] + e * 760, 90); round(CHAIR[0] - 60, CHAIR[1] + e * 760, 34, 520); } S(P.gong(), GONG[0], GONG[1], GONG[2]); body(GONG[0], GONG[1], 200, 640, 560, 0);
    for (const [x, y, a, k] of TENTS) { S(B.tent(k), x, y, a); round(x, y, 230, 420); } for (const [x, y, k] of [[760, 5000, 0], [-780, 5000, 1], [900, 7560, 1], [-900, 7560, 0]]) { const zz = h(x, y); S(B.fire(k), x, y, k * 40); glow(B.embers(), x, y, zz, k * 40); round(x, y, 84, 70); light(x, y, zz + 100, 0xff9048, 1000, 0.44, 4600); }
    S(B.cauldron(1), 1500, 7450, 0); glow(B.soup(1), 1500, 7450, h(1500, 7450), 0); round(1500, 7450, 110, 300); S(B.roast(), -760, 5480, 80); body(-760, 5480, 380, 150, 220, 80); for (const [x, y, k] of [[-1650, 5900, 0], [1620, 5700, 2], [620, 7760, 1], [-1700, 6750, 3]]) { S(B.junk(k), x, y, k * 60); round(x, y, 90, 110); }
    put(P.outGate(), OUTG[0], OUTG[1], h(0, OUTG[1]) - 4, 0); for (const e of [-1, 1]) round(e * (P.OG.w + 40), OUTG[1], 60, 1300); // outside: a shelf of rock with the hills in front of it, and the way home
    for (const e of [-1, 1]) { for (let i = 0; i < 2; i++) S(B.stakes(420, i + (e > 0 ? 2 : 0)), e * 640, OUTG[1] + 230 + i * 420, e * -90 + 180); M.Solid(V(e * 660, OUTG[1] + 440, z + 150), V(90, 960, 640), false); M.Blocker(V(e * 650, OUTG[1] + 440, z + 1100), V(60, 960, 1500)); S(R.boulders(e > 0 ? 1 : 2), e * 380, 8900, e * 40, 0.8); } S(B.fence(420, 3), 0, 8900, 0); M.Solid(V(0, 8930, z + 150), V(1500, 90, 640), false); M.Blocker(V(0, 8930, z + 1100), V(1500, 60, 1500)); S(B.banner(1), 470, 8300, 0); round(470, 8300, 34, 520);
    for (const e of [-1, 1]) { put(P.torch(), e * 620, OUTG[1] - 60, z + 300, 0); glow(P.torchGlow(), e * 620, OUTG[1] - 60, z + 300, 0); } }
  // ================================================================ round about: the hills at night, and the lights of those who had to stay at home
  for (const [i, [x, y, k, s]] of [[-8200, -6500, 0, 0.9], [-9800, 900, 1, 1.0], [-7800, 6800, 3, 0.9], [-6100, 11200, 2, 1.0], [8300, -5600, 2, 0.9], [10200, 1500, 0, 1.0], [7900, 7400, 1, 0.8], [6400, 12000, 3, 1.0], [-2400, 13600, 1, 0.9], [2600, 14400, 0, 1.0], [-3600, -13500, 2, 1.0], [4200, -14000, 3, 1.0]].entries()) { put(R.butte(k), x, y, 60, i * 40, s); const H = [2300, 3000, 1900, 2600][k] * s + 60; for (let j = 0; j < 3; j++) { const a = j * 2.1 + i, r = 460 * s * (0.3 + 0.5 * wv(j + i)), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, f = Math.atan2(-px, py) * DG; put(X.hut((i + j) % 6), px, py, H + 24, f, 1.7); glow(X.hutGlow((i + j) % 6), px, py, H + 24, f, 1.7); } }
  K.scatter(60, [-5200, 4700, 5200, 8800], 420, (x, y) => Math.abs(x) > 3000 && Math.hypot(x, y) > 5100, (x, y, i) => S(i % 3 ? R.boulders(i) : R.juniper(i), x, y, i * 47, 0.7 + 0.5 * wv(i)));
  const spots = { spawn: [0, -7680], yaw: Math.PI, exit: [0, 8480], textYaw: -90, box: [-620, 7200], bench: [620, 7200], benchYaw: 180, chest: [-620, 7000], chestYaw: 180, ammo: [-500, -7420], ammoYaw: 150, ammoMore: [[1150, -3480, 200], [1980, 1560, 200], [-2020, -1100, 60], [-1450, 5850, 60]], ammo2: [-1000, 2200, 200], press: [0, 7200], pressYaw: 90 };
  void open; return { terrain: Tn, spots, noSector: true, keep: [[0, -7680, 500], [0, 0, 1300], [0, -2700, 600], [0, 2800, 800]], turf: false };
}
// dust that comes down between the boards when they stamp; moths and sparks about the torches
export function bowlAir(g, dt, A) {
  const c = g.camera.position, st = (bowlAir.st ||= { d: 0, s: 0 }), rnd = (a, b) => a + Math.random() * (b - a), T = A.terrain, y = c.z - A.c[1], x = c.x - A.c[0]; if (y < -2800) { st.d += dt * 16; while (st.d > 1) { st.d -= 1; const px = x + rnd(-1300, 1300), py = y + rnd(-1500, 1500); if (Math.abs(px) > 1800 || py < -7900 || py > -3000) continue; g.fx.add({ pos: new THREE.Vector3(A.c[0] + px, HZ + 990 - rnd(0, 60), A.c[1] + py), vel: new THREE.Vector3(rnd(-10, 10), rnd(-160, -90), rnd(-10, 10)), drag: 0.1, life: rnd(1.6, 3), size0: rnd(5, 10), size1: rnd(26, 60), c0: [0.94, 0.78, 0.56, 0.5], c1: [0.8, 0.66, 0.5, 0], fadeIn: 0.1, fadeOut: 1.2, tex: 'FX_Smoke', mist: true }); } }
  st.s += dt * 6; while (st.s > 1) { st.s -= 1; const i = Math.floor(Math.random() * 30) + 0.5, a = angOf(i), X_ = A.c[0] + Math.cos(a) * (RING - 40), Z_ = A.c[1] + Math.sin(a) * (RING - 40); if (Math.hypot(X_ - c.x, Z_ - c.z) > 3000) continue; g.fx.add({ pos: new THREE.Vector3(X_, 460, Z_), vel: new THREE.Vector3(rnd(-30, 30), rnd(60, 150), rnd(-30, 30)), drag: 0.3, life: rnd(0.8, 1.6), size0: rnd(5, 8), size1: 2, c0: [1, 0.76, 0.36, 0.9], c1: [1, 0.4, 0.1, 0], fadeOut: 0.5, tex: 'FX_Disc', kind: 'fx', glow: 1 }); } void T;
}
