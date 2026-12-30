// (NOTES 569) Chapter 6, the first map: the Red Road. The dwarves' road through the red hills, a morning. The goblins have the canyon (their toll camp), the great bridge, and behind the hills the
// yard where they race their boars, in front of the dwarves' gate. What moves, breaks and runs: rules_red.js, boars.js.
//
// Local frame: x across (+x is on your left), y the way you go. In by the dwarves' tunnel (y -11,900), out by their gate (y 10,150).
import * as THREE from 'three';
import { V, R as Rot } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as R from './props_red.js';
import * as D from './props_dwarf.js';
import * as B from './props_gob.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HX = 5200, START = -11500, END = 11150, OUT = [0, 10900];
// the bridge: how wide (to each side), from where to where; the river
export const BW = 1420, RIM0 = -4250, RIM1 = -150, RIVER = -2360;
// the stake wall across the canyon, the wagon across the end of the bridge, the pens [x, y, half width, half depth, turn of its gate (0: it looks to -y)], the yard and what stands in its middle, the gate
export const STAKES = { y: -5750, hit: 850 }, WAGON = { x: -80, y: -760 }, PEN = [[2500, -7450, 560, 420, -90], [3450, 4700, 720, 560, -90]], YARD = [0, 6100, 2700, 2150], GATE = { y: 10150, w: 950 };
// how wide the floor is to the left and to the right, by y
const EDGE = [[-13200, 1150, 1150], [-12300, 1150, 1150], [-11700, 1300, 1350], [-11100, 2100, 2200], [-10300, 3300, 3400], [-9300, 4000, 3900], [-8200, 4250, 4200], [-7300, 4000, 3950], [-6600, 3100, 3000], [-6000, 1950, 1950], [-5500, 1850, 1850], [-5150, 2700, 2600], [-4700, 4000, 3900], [-4200, 4600, 4600], [-150, 4600, 4600], [350, 3900, 3800], [900, 2300, 2300], [1400, 1350, 1350], [2100, 1300, 1300], [2700, 2300, 2300], [3300, 3700, 3600], [4200, 4400, 4350], [6100, 4600, 4600], [7800, 4350, 4400], [8900, 3400, 3400], [9600, 2100, 2100], [9950, 1500, 1500], [10300, 1150, 1150], [13200, 1150, 1150]];
// the way the herd knows: round the yard, into the gate, and round again. Nothing stands in it
export const RUN_ = new Line([[2300, 4500], [1500, 4150], [0, 4000], [-1500, 4250], [-2350, 5200], [-2450, 6500], [-1900, 7700], [-900, 8500], [-250, 9300], [0, 10080], [260, 9300], [950, 8500], [1950, 7700], [2500, 6500], [2450, 5200], [2300, 4500]], 2);
export function edge(y, side) { let i = 1; while (i < EDGE.length - 1 && EDGE[i][0] < y) i++; const a = EDGE[i - 1], b = EDGE[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1), q = t * t * (3 - 2 * t), k = side > 0 ? 1 : 2; return lerp(a[k], b[k], q); }
const gorge = (x, y) => { const a = RIM0 + 150 * nz(x, 7, 900, 3) * sst(BW, BW + 500, Math.abs(x)), b = RIM1 + 150 * nz(x, 3, 800, 9) * sst(BW, BW + 500, Math.abs(x)); return sst(a - 60, a + 190, y) * (1 - sst(b - 190, b + 60, y)); };
// 1 on the bridge, 0 beside it
const deck = (x) => 1 - sst(BW + 10, BW + 90, Math.abs(x));
export const land = (x, y) => y > START && y < END && Math.abs(x) < edge(y, x) - 40 && (Math.abs(x) < BW - 30 || y < RIM0 - 150 || y > RIM1 + 150);
export const WAY = new Line([[0, -13000], [0, -11600], [300, -10400], [-500, -9000], [300, -7500], [0, -6300], [0, -5200], [0, -4300], [0, 0], [0, 1200], [0, 2600], [0, 3400]], 3);
function height(x, y) {
  let z = 62 * hills(x, y, 1900, 6) + 16 * nz(x, y, 520, 3) + 5 * nz(x, y, 210, 8); const e = edge(y, x), a = Math.abs(x), d = a - e, w = WAY.near(x, y).d;
  // level where people have walked and raced; up a little to the foot of the walls, and then the hill itself
  z *= 0.35 + 0.65 * sst(260, 900, w); { const q = Math.hypot((x - YARD[0]) / YARD[2], (y - YARD[1]) / YARD[3]); z *= 0.25 + 0.75 * sst(1.05, 1.5, q); }
  z += 120 * sst(-900, 0, d) ** 2; z += sst(120, 760, d) * (900 + 260 * hills(x, y, 1500, 4)) + sst(700, 2600, d) * (360 + 380 * hills(x, y, 2300, 2));
  if (y > 9700) z += sst(9950, 10300, y) * sst(-250, 250, d) * 500;
  // the tunnel you came by and the hall behind the gate are level and shut in; the gorge goes right through
  z = lerp(z, 0, (1 - sst(900, 1250, a)) * (y < -11700 || y > 10050 ? 1 : 0)); { const g = gorge(x, y) * (1 - deck(x)); if (g > 0) z = lerp(z, RIVER - 60 + 70 * hills(x, y, 700, 5) + 520 * sst(900, 1900, Math.abs(y - (RIM0 + RIM1) / 2)) ** 2, g); } if (y > RIM0 - 300 && y < RIM1 + 300) z = lerp(z, 0, (1 - sst(BW + 60, BW + 300, a)) * (sst(RIM0 - 300, RIM0, y) * (1 - sst(RIM1, RIM1 + 300, y))));
  return z;
}
const SAND = [0xc98f63, 0xbf8257, 0xd49c70, 0xb87a50];
function paint(q) {
  q.all(0xc68b60); q.blots(430, 260, 900, SAND, 0.34); q.blots(560, 80, 300, [0xd6a176, 0xb5764c, 0xcf9468, 0xbe8054], 0.30); q.blots(260, 26, 70, [0xa9684a, 0xdcae86, 0xb27452], 0.35);
  // the road, dust driven over it; the bridge; the track; where the pens and the fires are
  q.stroke(WAY, 620, 0xb98a68, 0.5, { rag: 0.8 }); q.stroke(WAY, 400, 0xc2a083, 0.7, { rag: 0.6 }); q.stroke(WAY, 300, 0xa98e78, 0.5, { rag: 0.9 });
  { const g = new Line([[0, RIM0 - 60], [0, RIM1 + 60]], 0); q.stroke(g, BW * 2 + 120, 0xb09a84, 1, { rag: 0.02 }); for (let i = 0; i < 28; i++) for (let j = 0; j < 19; j++) { const x = -BW + 80 + j * 152 + (i % 2 ? 70 : 0), y = RIM0 + 40 + i * 146, k = i * 19 + j; if (Math.abs(x) > BW - 60) continue; q.blot(x, y, 66, [0xbba690, 0xa9937d, 0xc4b09a, 0x9d8872][Math.floor(wv(k) * 4)], 0.9, 1, k, 0.08); } q.blots(60, 50, 190, [0xc08a62, 0xb97f56], 0.6, (x, y) => Math.abs(x) < BW && y > RIM0 && y < RIM1); }
  { const n = 60, P = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return [YARD[0] + Math.cos(a) * YARD[2] * 0.80, YARD[1] + Math.sin(a) * YARD[3] * 0.80]; }), T = new Line(P, 0); q.stroke(T, 1150, 0xb77e58, 0.65, { rag: 0.5 }); q.stroke(T, 760, 0xa96f4c, 0.6, { rag: 0.6 }); for (const e of [-200, -70, 90, 230]) q.stroke(new Line(P.map(([x, y]) => { const a = Math.atan2(y - YARD[1], x - YARD[0]); return [x + Math.cos(a) * e, y + Math.sin(a) * e]; }), 0), 34, 0x92593c, 0.6, { rag: 1 }); q.stroke(new Line([[0, 8000], [0, 9000], [0, 10300]], 0), 900, 0xaf7550, 0.6, { rag: 0.5 }); }
  for (const [x, y, w, d] of PEN) q.blot(x, y, Math.max(w, d) * 1.15, 0x8f5c3e, 0.8, d / w, x, 0.25); for (const [x, y, r] of CAMP_MUD) q.blot(x, y, r, 0x9c6646, 0.55, 1, x, 0.35);
}
const CAMP_MUD = [[2100, -9550, 700], [-2500, -9200, 800], [-2600, -7500, 520], [0, -8300, 400], [-900, -3050, 420], [900, -2650, 420], [-2700, 3900, 620], [0, 6100, 800], [2900, 7500, 560], [-3000, 7900, 560]];

// ================================================================ what the goblins have put up. What can be ridden down: [which, x, y, turn, size, half its room, how high]
const T = (k) => () => B.tent(k), Rg = (k) => () => B.ridge(k), Lt = (k) => () => B.leanto(k), Bn = (k) => () => B.banner(k), Jk = (k) => () => B.junk(k), Dm = (k) => () => B.dummy(k), Dr = (k) => () => B.drum(k);
export const FALLS = [
  // the toll camp
  [T(0), 2500, -10100, 150, 1, 215, 300], [T(1), 3350, -9450, 110, 1, 230, 280], [Rg(0), 3500, -8550, 80, 1, 190, 200], [T(1), -2700, -10000, -150, 1, 230, 280], [T(3), -3350, -8950, -80, 1.05, 350, 460], [Lt(0), -3600, -7750, -100, 1, 190, 180], [T(2), -2750, -6900, -60, 0.95, 195, 300],
  [Dm(1), -2050, -9650, 130, 1, 50, 200], [Dm(0), -2130, -9400, 110, 1, 50, 200], [Dr(0), 2450, -9150, 0, 1.1, 92, 130], [Jk(0), 1550, -10250, 30, 1, 120, 120], [Jk(3), -2650, -8150, 0, 1, 110, 100], [Jk(2), -1200, -6350, 20, 1, 110, 100],
  // on the bridge
  [T(1), -1000, -3750, -70, 0.92, 210, 270], [Rg(0), 990, -3250, 82, 0.95, 180, 200], [T(0), -960, -2350, -100, 0.92, 200, 290], [Lt(0), 1000, -2050, 100, 0.95, 180, 180], [T(2), 960, -1350, 60, 0.9, 185, 290], [Jk(1), -1080, -1500, 0, 1, 110, 110],
  // the yard
  [T(2), -2500, 3350, 200, 1, 200, 300], [Rg(1), -3350, 4000, -60, 1, 195, 200], [T(0), -3700, 5000, -90, 1, 210, 300], [T(3), 3500, 7250, 100, 1.05, 350, 460], [Lt(1), 2400, 8450, 130, 1, 190, 180], [T(1), -3350, 7500, -110, 1, 225, 280], [Rg(2), -2500, 8500, -140, 1, 180, 210], [Jk(0), -1700, 3150, 0, 1, 120, 120], [Jk(2), 1900, 3300, 0, 1, 110, 100], [Dr(0), -1650, 8850, 0, 1.2, 100, 140], [Dr(1), 1650, 8850, 0, 1.2, 100, 140],
];
// a fence of the track that can be jumped through: [x, y, turn, length, which]
export const RAILS = []; { const n = 26; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.2832; if (i % 13 > 9 || i % 13 === 4) continue; RAILS.push([YARD[0] + Math.cos(a) * 1240, YARD[1] + Math.sin(a) * 960, Math.atan2(Math.cos(a) * 960, -Math.sin(a) * 1240) * DG, 270, i % 4]); } }
// towers, and what cannot be ridden down
export const TOWERS = [[-1500, -6150, 170, 0], [1520, -6200, 190, 1], [-3650, -9400, -120, 2], [3750, -7900, 100, 0], [-2300, -4950, 150, 1], [2300, 700, 20, 2], [-1900, 2700, 10, 0], [3950, 5900, 90, 1], [-4050, 6300, -90, 2], [1900, 9150, 160, 0]];
export const FIRES = [[2200, -9500, 0], [-2750, -9350, 1], [-2850, -7500, 1], [-1080, -3050, 0], [1080, -2660, 1], [-2900, 4550, 0], [2850, 7850, 1], [-2950, 8150, 0], [300, 3100, 1]], POTS = [[2950, -8950, 0], [-3500, 6900, 0]];
export const LAMPS = [[-560, -10900], [560, -10900], [-760, -4700], [760, -4700], ...[-3700, -2700, -1700].flatMap((y) => [[-BW + 90, y], [BW - 90, y]]), [-700, 250], [700, 250], [-1150, 9700], [1150, 9700]];
const at = (x, y, a, u, v) => { const c = Math.cos(a / DG), q = Math.sin(a / DG); return [x + u * c - v * q, y + u * q + v * c]; };

export function buildRed(M, O) {
  const { GM, cx, cy, hx, hy } = O, Tn = new Terrain({ cx, cy, hx, hy, out: 5200, height, paint, rock: 0xb0644a, rock2: 0x8c4836, px: 9, pads: [[...PEN[0].slice(0, 2), 1200, 920, 0, null, 380], [...PEN[1].slice(0, 2), 1480, 1320, 0, null, 380], [YARD[0], YARD[1], 900, 900, 0, 20, 400], ...FALLS.filter((q) => q[5] > 170).map(([, x, y, , , r]) => [x, y, r * 2, r * 2, 0, null, 240]), ...TOWERS.map(([x, y]) => [x, y, 420, 420, 0, null, 240])] }); GM.zones[O.zone].terrain = Tn; Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 26), { S, put, glow, h, round, body, light, open } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- the hills on either side: walls of beds, and what holds you in
  for (const e of [-1, 1]) {
    const P = []; for (let y = -12500; y <= 10700; y += 80) P.push([e * edge(y, e), y]);
    // a body along the whole of it, but for the gorge
    for (let i = 0; i + 5 < P.length; i += 5) { const [x0, y0] = P[i], [x1, y1] = P[i + 5]; if (y1 > RIM0 + 100 && y0 < RIM1 - 100) continue; const l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = [Math.sin(a) * e * (y1 > y0 ? 1 : -1), -Math.cos(a) * e * (y1 > y0 ? 1 : -1)]; M.Solid(V((x0 + x1) / 2 + n[0] * 130, (y0 + y1) / 2 + n[1] * 130, 1500), V(l + 130, 260, 4200), false, a * DG); }
    // the rock: a row at the edge, a taller one behind it
    let s = 0, k = 0; const step = (row, gap, back, H0) => { for (let y = -11500 + row * 420; y < 10350; ) { const x = e * edge(y, e), x2 = e * edge(y + 60, e), a = Math.atan2(60, x2 - x), nx = Math.sin(a) * e, ny = -Math.cos(a) * e, q = k * 3.7 + e * 2 + row * 11; k++; const px = x + nx * back, py = y + ny * back, len = row ? 1500 : 1250; if (!(py > RIM0 - 480 && py < RIM1 + 480) && !(Math.abs(px) < 1700 && (py < -11500 || py > 10100))) { const yaw = Math.atan2(-nx, ny) * DG, H = H0 * (0.82 + 0.4 * wv(q)); put(R.wall(len, Math.round(H / 100) * 100, k % 5, 0), px, py, Math.min(h(px, py), h(px - nx * 260, py - ny * 260), row ? 1e9 : 60) - 40, yaw); } y += gap * Math.max(0.35, Math.abs(Math.sin(a))) * (0.9 + 0.2 * wv(q + 3)); s++; } }; step(0, 1120, 250, 950); step(1, 1500, 1150, 1500); void s;
    // the rims of the gorge: broken parapets and goblin rails, and nobody goes over
    for (const [y, f] of [[RIM0 - 250, -1], [RIM1 + 250, 1]]) { M.Blocker(V(e * (BW + 1650), y, 500), V(3300, 60, 1400)); for (let i = 0; i < 7; i++) { const x = e * (BW + 330 + i * 460), yy = y + f * -34; if (i % 3 === 1) S(B.fence(420, i), x, yy, 0); else if (i % 3 === 0) put(R.boulders(i % 3), x, y, Math.min(h(x, y - f * 130), h(x, y)) + 6, i * 70, 0.8); else put(D.kerb(i), x, y + f * 6, Math.min(h(x - 90, y), h(x + 90, y), h(x, y - f * 70)) - 12, 0, 1.2); } }
  }
  for (const [y, f] of [[START - 260, -1], [END + 500, 1]]) { M.Solid(V(0, y, 1200), V(3200, 200, 3600), false); void f; }
  // ---- the tunnel you came by, and the hall behind the gate
  put(D.gateFrame(), 0, -11560, -20, 180, 0.72); for (let i = 0; i < 2; i++) put(D.hall(), 0, -11980 - i * 500, -10, 0, 0.72); for (const e of [-1, 1]) { put(D.gateLeaf(-e), -e * 950 * 0.72, -12430, -10, 180, 0.72); const x = e * 470, y = -12080; S(D.lamp(), x, y, 180, 0.8); glow(D.lampGlow(), x, y, h(x, y), 180, 0.8); light(x, y, 350, 0xffb060, 1100, 0.6, 5200); }
  put(D.gateFrame(), 0, GATE.y, 0, 0, 1); for (let i = 0; i < 3; i++) put(D.hall(), 0, GATE.y + 700 + i * 700, 0, 0, 1); put(D.hallEnd(), 0, GATE.y + 2300, 0, 0, 1); glow(D.hallDay(), 0, GATE.y + 2300, 0, 0, 1); for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const y = GATE.y + 1050 + i * 700; S(D.lamp(), e * 640, y, 0, 0.9); glow(D.lampGlow(), e * 640, y, h(e * 640, y), 0, 0.9); body(e * 640, y, 120, 120, 480, 0); light(e * 640, y, 390, 0xffb060, 900, 0.42, 5200); } for (let i = 0; i < 9; i++) put(D.paving(i), (i % 3 - 1) * 640, GATE.y + 480 + Math.floor(i / 3) * 470, 6, 0, 1.02);
  // ---- the dwarves' works: the colossi, the lamps along the road, milestones, paving, kerbs
  for (const [k, x, y, a, s] of [[0, -1650, -10500, 214, 1], [2, 1650, -10450, 146, 1], [1, -1900, -4850, 176, 1.15], [0, 1900, -4850, 184, 1.15], [0, -1900, 9450, 12, 1.12], [1, 1900, 9450, -12, 1.12]]) { S(D.dwarf(k), x, y, a - 180, s); body(x, y, 740 * s, 690 * s, 1500 * s, a - 180); } S(D.dwarfHead(), -2050, -8450, 80, 1); round(-2050, -8470, 205, 330);
  for (const [i, [x, y]] of LAMPS.entries()) { S(D.lamp(), x, y, 0); const z = h(x, y); glow(D.lampGlow(), x, y, z, 0); body(x, y, 130, 130, 560, 0); light(x, y, z + 432, 0xffb868, 620, 0.26, 3800); void i; }
  for (const [i, [x, y]] of [[-640, -9950], [760, -8250], [-560, -6900], [560, -5350], [-560, 1150], [560, 2500]].entries()) { S(D.milestone(i), x, y, i * 11); body(x, y, 110, 90, 230, 0); }
  for (let y = -11300; y < -4500; y += 440) { const q = WAY.near(0, y), p = WAY.at(q.s), a = Math.atan2(p[3], p[2]) * DG - 90; if (Math.abs(y - STAKES.y) < 300) continue; S(D.paving(Math.round(y / 440)), p[0], p[1], a, 1, 1); for (const e of [-1, 1]) if (wv(y + e) > 0.35) { const [kx, ky] = at(p[0], p[1], a, e * 372, 0); S(D.kerb(Math.round(y / 440) + e), kx, ky, a + 90); } } for (let y = 250; y < 3200; y += 440) { S(D.paving(Math.round(y / 440)), 0, y, 0, 1, 1); for (const e of [-1, 1]) if (wv(y + e * 3) > 0.4) S(D.kerb(Math.round(y / 440) + e), e * 372, y, 90); }
  // ---- the bridge: its walls, posts at its ends and every so often, its side down to the river
  { const L = 1000, n = 4, y0 = (RIM0 + RIM1) / 2; for (const e of [-1, 1]) { for (let i = 0; i < n; i++) { const y = y0 + (i - (n - 1) / 2) * (L + 25); if (!(e === 1 && i === 3)) put(D.parapet(L - 120, i + (e > 0 ? 3 : 0)), e * (BW - 20), y, 0, 90); put(D.bay(L + 25, 2520, i % 3), e * (BW + 62), y, 4, e > 0 ? 90 : -90); } for (let i = 0; i <= n; i++) { const y = y0 + (i - n / 2) * (L + 25); put(D.post(i), e * (BW - 20), y, 0, 90); M.Solid(V(e * (BW - 20), y, 170), V(190, 190, 400), false); } if (e < 0) M.Solid(V(e * (BW - 20), y0, 40), V(110, n * (L + 25), 240), false); else M.Solid(V(e * (BW - 20), y0 - (L + 25) / 2, 40), V(110, (n - 1) * (L + 25), 240), false); M.Blocker(V(e * (BW + 40), y0, 700), V(60, n * (L + 25) + 500, 1400)); } }
  K.water(new Line([[-10200, -2300], [-6000, -2050], [-2500, -2350], [0, -2200], [2600, -2050], [6200, -2400], [10200, -2150]], 3), 1500, RIVER + 40, [0x2f9a9a, 0x3cabA4, 0x8fd6c4]);
  // ---- the goblins': tents and the rest of what falls (the rule makes them solid), towers, fires, pots, flags
  for (const [p, x, y, a, s] of FALLS) S(p(), x, y, a, s); for (const [x, y, a, L, k] of RAILS) S(B.fence(L, k), x, y, a);
  for (const [i, [x, y, a, k]] of TOWERS.entries()) { S(B.watch(k), x, y, a); for (const u of [-1, 1]) for (const v of [-1, 1]) { const [px, py] = at(x, y, a, u * 148, v * 148); round(px, py, 26, 520); } const H = [560, 640, 500][k]; M.Solid(V(x, y, h(x, y) + H - 4), V(330, 330, 26), false, a); void i; }
  for (const [i, [x, y, k]] of FIRES.entries()) { const z = h(x, y); S(B.fire(k), x, y, i * 40); glow(B.embers(), x, y, z, i * 40); round(x, y, 84, 70); light(x, y, z + 90, 0xff9a48, 900, 0.36, 4200); } for (const [x, y, k] of POTS) { const z = h(x, y); S(B.fire(1), x, y, 20, 0.72); S(B.cauldron(k), x, y, 0); glow(B.soup(k), x, y, z, 0); round(x, y, 110, 300); light(x, y, z + 210, k ? 0x9af05a : 0xff9a48, 640, 0.34, 3600); } S(B.roast(), 2200, -9500, 24); body(2200, -9500, 380, 150, 220, 24); S(B.roast(), -2350, 4350, -10); body(-2350, 4350, 380, 150, 220, -10);
  for (const [x, y, k, a] of [[620, -10150, 0, 170], [-700, -10250, 2, 190], [1250, -8900, 1, 200], [-1450, -8800, 0, 160], [-640, -6250, 2, 180], [640, -6250, 2, 180], [-700, -4100, 0, 180], [700, -4100, 3, 180], [-620, 1750, 1, 180], [620, 1750, 0, 180], [-900, 3650, 2, 180], [900, 3650, 2, 180], [-780, 9350, 0, 180], [780, 9350, 0, 180], [-2100, 6100, 3, 90], [2100, 6100, 1, -90]]) { S(B.banner(k), x, y, a - 180); round(x, y, 34, 520); }
  // flags on ropes: from tower to tower, over the way in to the yard, along the bridge
  for (const [x0, y0, z0, x1, y1, z1, s, k] of [[-1480, -6150, 690, 1500, -6200, 770, 210, 1], [-1330, -3700, 520, 1330, -3700, 520, 170, 2], [1330, -2700, 520, -1330, -2700, 520, 190, 3], [-1330, -1700, 520, 1330, -1700, 520, 170, 4], [-900, 3650, 640, 900, 3650, 640, 130, 5], [-3350, -8950, 640, -1450, -8800, 540, 120, 6], [1250, -8900, 480, 3350, -9450, 420, 160, 7], [-780, 9350, 540, 780, 9350, 540, 90, 8]]) { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * DG, za = h(x0, y0) + z0, zb = h(x1, y1) + z1; put(B.bunting(Math.round(L / 50) * 50, s, k), x0, y0, za, a, 1, Rot(Math.atan2(zb - za, L) * DG, a, 0)); }
  // ---- the pens: rails round them, straw and a trough inside. Their gates are the rule's
  PEN.forEach(([x, y, w, d, a], i) => { const G = 214; for (const [u, v, L, t] of [[0, d, 2 * w, 0], [-w, 0, 2 * d, 90], [w, 0, 2 * d, 90], [-(w + G) / 2, -d, w - G, 0], [(w + G) / 2, -d, w - G, 0]]) { const n = Math.max(1, Math.round(L / 420)); for (let q = 0; q < n; q++) { const [px, py] = at(x, y, a, u + (t ? 0 : (q + 0.5) * L / n - L / 2), v + (t ? (q + 0.5) * L / n - L / 2 : 0)); S(B.fence(Math.round(L / n / 10) * 10, q + i * 3), px, py, a + t); } const [px, py] = at(x, y, a, u, v); body(px, py, L + 30, 44, 210, a + t); } for (const e of [-1, 1]) { const [px, py] = at(x, y, a, e * (G + 26), -d); S(B.penPost(), px, py, a); round(px, py, 34, 330); } S(B.strawBed(i), ...at(x, y, a, -w * 0.4, d * 0.4), 20, 1.2); S(B.strawBed(i + 1), ...at(x, y, a, w * 0.35, d * 0.2), 80, 1.3); const [tx, ty] = at(x, y, a, w * 0.1, d - 90); S(B.trough(), tx, ty, a); body(tx, ty, 250, 90, 60, a); });
  // ---- the middle of the yard: the king, as he sees himself
  S(B.effigy(), YARD[0], YARD[1], 0, 1.12); round(YARD[0], YARD[1], 330, 300); round(YARD[0], YARD[1], 210, 1100);
  // ---- what the land has of its own
  const free = (x, y, r) => land(x, y) && open(x, y, r) && WAY.near(x, y).d > 420 && !(Math.abs(x) < BW + 200 && y > RIM0 - 100 && y < RIM1 + 100) && FALLS.every(([, a, b, , , q]) => Math.hypot(a - x, b - y) > q + r + 90) && PEN.every(([a, b, w, d]) => Math.max(Math.abs(a - x) - Math.max(w, d), Math.abs(b - y) - Math.max(w, d)) > r + 60) && Math.abs(y - STAKES.y) > 420;
  const yard = (x, y) => (y > 3000 && RUN_.near(x, y).d < 560) || (Math.abs(x) < 1300 && y > 7900) || Math.hypot(x - YARD[0], y - YARD[1]) < 1150;
  for (const [i, [x, y, k, s]] of [[-3500, -10050, 0, 1], [3700, -9900, 1, 0.9], [-900, 700, 2, 0.85], [3400, 350, 3, 0.8], [-3300, 250, 1, 0.9], [-3900, 3500, 3, 0.8], [3950, 8500, 0, 0.9]].entries()) { S(R.needle(k), x, y, i * 70, s); round(x, y, [190, 220, 200, 240][k] * s, 700 * s); }
  for (const [i, [x, y, k, s]] of [[2900, -4900, 0, 0.8], [-3300, -4800, 1, 0.9]].entries()) { S(R.table(k), x, y, i * 50, s); round(x, y, [330, 270, 400][k] * s, [260, 340, 210][k] * s); }
  put(R.arch(2700, 1700, 1), 0, 1750, -30, 0, 1); for (const e of [-1, 1]) round(e * 1512, 1750, 330, 1500);
  const side = (x, y, w) => Math.abs(x) > edge(y, x) - w;   // the middle of every part stays free to run in: whatever is solid stands by the walls
  K.scatter(16, [-HX, START, HX, END], 900, (x, y) => free(x, y, 170) && !yard(x, y) && side(x, y, 800), (x, y, i) => { S(R.boulders(i), x, y, i * 83, 0.8 + 0.5 * wv(i)); round(x, y, 120 * (0.8 + 0.5 * wv(i)), 190); });
  K.scatter(20, [-HX, START, HX, END], 760, (x, y) => free(x, y, 110) && !yard(x, y) && side(x, y, 1000), (x, y, i) => { S(R.juniper(i), x, y, i * 97, 0.85 + 0.4 * wv(i * 3)); round(x, y, 32, 330); });
  K.scatter(24, [-HX, START, HX, END], 560, (x, y) => free(x, y, 90) && !yard(x, y) && side(x, y, 760), (x, y, i) => { S(i % 2 ? R.pear(i) : R.barrel(i), x, y, i * 61, 0.9 + 0.35 * wv(i)); round(x, y, i % 2 ? 58 : 62, 110); });
  K.scatter(120, [-HX, START, HX, END], 330, (x, y) => land(x, y) && open(x, y, 50) && WAY.near(x, y).d > 330 && !(Math.abs(x) < BW + 200 && y > RIM0 - 100 && y < RIM1 + 100) && !yard(x, y), (x, y, i) => S(i % 4 === 0 ? R.agave(i) : R.sage(i), x, y, i * 47, 0.8 + 0.5 * wv(i * 5)));
  K.scatter(170, [-HX, START, HX, END], 250, (x, y) => land(x, y) && open(x, y, 30) && WAY.near(x, y).d > 260 && !(Math.abs(x) < BW + 100 && y > RIM0 - 60 && y < RIM1 + 60), (x, y, i) => S(R.tuft(i), x, y, i * 47, 0.8 + 0.6 * wv(i * 5)));
  // ---- a long way off: the hills behind the hills, the river's bends, and the mesas where the goblins live
  for (const [i, [x, y, k, s]] of [[-9000, -9500, 0, 1], [-12500, -3500, 1, 1.4], [-9800, -300, 3, 0.9], [-13500, 5500, 2, 1.5], [-8800, 9500, 1, 1], [9200, -8000, 2, 1], [13000, -2600, 0, 1.4], [9600, -700, 1, 0.8], [12800, 6200, 3, 1.4], [8600, 11200, 0, 1.1], [-3600, 16800, 3, 1.3], [1800, 19800, 0, 1.6], [6800, 17200, 1, 1.4], [-9500, 17500, 2, 1.5], [-5200, -18600, 0, 1.5], [3800, -19800, 2, 1.6], [11500, -15800, 3, 1.4]].entries()) { put(R.butte(k), x, y, y > RIM0 && y < RIM1 && Math.abs(x) < 10200 ? RIVER : 300, i * 40, s); if (y > 15000 && Math.abs(x) < 7000) { const H = [2300, 3000, 1900, 2600][k] * s + 300; for (let j = 0; j < 5; j++) { const a = j * 1.3 + i, r = 520 * s * (0.4 + 0.5 * wv(j + i)), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r - 300 * s; if (j % 2) put(B.tent(j % 3), X, Y, H + 40, j * 70, 2.4); else put(B.watch(j % 3), X, Y, H + 30, j * 50, 1.9); } } }
  // the gorge goes round a bend at either end: rock from the water up
  for (const e of [-1, 1]) for (const [i, [x, y, H, a]] of [[8300, -4700, 3500, 118], [9300, -3500, 3700, 96], [9500, -2100, 3400, 90], [9200, -700, 3800, 84], [8200, 400, 3500, 62]].entries()) put(R.wall(1500, H, (i + (e > 0 ? 2 : 0)) % 5, 0), e * x, y, RIVER - 160, e > 0 ? a - 180 : 180 - a);
  const spots = { spawn: [0, -11150], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-600, 10500], bench: [620, 10500], benchYaw: 180, chest: [-600, 10500], chestYaw: 180, ammo: [-900, -10750], ammoYaw: 150, ammoMore: [[-1150, -4750, 160], [1000, 700, 20], [-1300, 3250, 170], [1500, 8850, 0]], ammo2: [1150, -7100, 60], press: [0, 10850], pressYaw: 90 };
  return { terrain: Tn, spots, noSector: true, keep: [[0, -11150, 700], [WAGON.x, WAGON.y, 1100]], turf: false };
}
// dust that the wind takes along, and what comes up from the fires
export function redAir(g, dt, A) {
  const c = g.camera.position, st = (redAir.st ||= { d: 0 }), rnd = (a, b) => a + Math.random() * (b - a); st.d += dt * 9; while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2600 * Math.sqrt(Math.random()), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, y = A.terrain.H(x, z), b = Math.random() < 0.35; if (y < -400) continue; g.fx.add(b ? { pos: new THREE.Vector3(x, y + 40, z), vel: new THREE.Vector3(rnd(150, 300), rnd(6, 40), rnd(-40, 60)), drag: 0.1, life: rnd(2.4, 4), size0: rnd(90, 180), size1: rnd(300, 460), rot: rnd(0, 360), c0: [0.83, 0.68, 0.52, 0.12], c1: [0.83, 0.68, 0.52, 0], fadeIn: 1, fadeOut: 1.4, tex: 'FX_Smoke', mist: true } : { pos: new THREE.Vector3(x, y + rnd(40, 700), z), vel: new THREE.Vector3(rnd(90, 210), rnd(-10, 26), rnd(-30, 50)), drag: 0.02, life: rnd(3, 6), size0: rnd(3, 6), size1: 3, c0: [1, 0.88, 0.66, 0.7], c1: [1, 0.88, 0.66, 0], fadeIn: 1, fadeOut: 1.4, tex: 'FX_Disc', kind: 'fx', glow: 0.5 }); }
}
