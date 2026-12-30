// (NOTES 577) Chapter 6, the second map: Flingtown, at dusk. Three hills with nothing between them: on the first the market, on the second the stacks, on the third the chief, behind the bridge he pulls up.
// Goblins do not build bridges, they build catapults. What is thrown, and by whom: rules_fling.js, flings.js. Whose the kennel is: boss_skarn.js.
//
// Local frame: x across (+x is on your left), y the way you go. In by the dwarves' gate (y -11,300), out by the kennel (y 8,900).
import * as THREE from 'three';
import { V, R as Rot } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as R from './props_red.js';
import * as D from './props_dwarf.js';
import * as B from './props_gob.js';
import * as X from './props_fling.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HX = 5200, DEEP = -2700, START = -11150;
// the hills: [middle x, y, half as wide, half as long, how square]
export const HILL = [[0, -8050, 3500, 3150, 3.4], [0, 250, 3500, 2950, 3.2], [0, 7750, 2850, 2950, 3.2]];
// the two great catapults (which way they throw, degrees), where they throw you, the gate, the kennel, the yard they fight in
export const BIG = [{ x: 0, y: -5880, a: 0 }, { x: 0, y: 1650, a: 0 }], NEST = [0, -1500], NEST2 = [0, 6250], GATE = { y: 5060 }, HINGE = 4900, KEN = { x: 0, y: 9870 }, YARD = [-2150, 5780, 2150, 9100];
// the small ones: [x, y, the way they look when nobody is in them]
export const FLINGERS = [[1250, -9250, 30], [-1300, -7350, 150], [1500, -350, 60], [-1450, -850, -60], [-1560, 1750, 180]];
// the hills on either side from which they throw their own people over: [x, y, how high, the way the arm looks]
export const LOBS = [[5900, -1500, 260, 80], [6100, 1500, 420, 100], [-5950, -900, 340, -80], [-6050, 2100, 220, -105], [4700, 5200, 380, 120], [-4700, 5600, 300, -118], [4600, 9000, 520, 60], [-4650, 9200, 460, -62]];
export const OUT = [0, 8800];
// how far inside the edge of a hill a place is (less than nothing: outside)
export function inside(i, x, y) { const [cx, cy, a, b, p] = HILL[i], u = Math.abs(x - cx) / a, v = Math.abs(y - cy) / b, q = (u ** p + v ** p) ** (1 / p); return (1 - q) * Math.min(a, b) + 90 * nz(x, y, 900, 5 + i * 3) * sst(0.6, 1, q); }
export const hillOf = (x, y) => { let b = 0, d = -1e9; for (let i = 0; i < 3; i++) { const q = inside(i, x, y); if (q > d) { d = q; b = i; } } return [b, d]; };
// a place on the edge of a hill, by angle (0 is +x), m inside it
export function rim(i, a, m = 0) { const [cx, cy] = HILL[i], c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 6000; for (let k = 0; k < 24; k++) { const r = (lo + hi) / 2; if (inside(i, cx + c * r, cy + s * r) > m) lo = r; else hi = r; } return [cx + c * lo, cy + s * lo]; }
export const RIDE = 1050;   // how far before an engine's axle the way in to its spoon stands
const BR = { w: X.DB.w - 40, y0: HINGE - X.DB.L };
export const land = (x, y, bridge = true) => (y > START - 40 && inside(0, x, y) > 150 && (y < 0)) || (y < START + 170 && y > -11480 && Math.abs(x) < 560) || inside(1, x, y) > 150 || inside(2, x, y) > 150 || (bridge && Math.abs(x) < BR.w && y > BR.y0 - 40 && y < HINGE + 60);
export const WAY = new Line([[0, -12600], [0, -11400], [120, -10400], [-160, -9300], [60, -8000], [0, -6900], [0, -6300]], 3), WAY2 = new Line([[0, -1500], [40, -900], [-460, -100], [-840, 900], [-840, 1900], [-420, 2800], [0, 3400], [0, 5000], [0, 6400]], 3);
function height(x, y) {
  let z = DEEP + 160 * hills(x, y, 1500, 6); const [i, d] = hillOf(x, y);
  // the hills: flat where they are lived on, a lip at the edge, and then straight down
  { const top = 40 * hills(x, y, 1500, 3 + i) + 9 * nz(x, y, 420, 8), w = Math.min(WAY.near(x, y).d, WAY2.near(x, y).d), flat = 0.35 + 0.65 * sst(240, 800, w); z = lerp(z, top * flat, sst(-210, 30, d)); }
  // behind the first the mountain you came through; the tunnel in it is level
  { const m = sst(-10950, -11550, y + 260 * nz(x, 3, 1400, 2) * sst(900, 1600, Math.abs(x))); if (m > 0) z = lerp(z, 700 + 1500 * sst(-11300, -13200, y) + 360 * hills(x, y, 1700, 4), m * sst(1400, 1700, Math.abs(x))); if (y < -10900 && Math.abs(x) < 1700) z = lerp(z, 0, 1 - sst(1400, 1700, Math.abs(x))); }
  // the hills they throw from
  for (const [a, b, h] of LOBS) { const q = Math.hypot(x - a, y - b); if (q < 900) z = lerp(z, h, 1 - sst(420, 760, q + 90 * nz(x, y, 500, a))); }
  return z;
}
const EARTH = [0xa8705a, 0x9c6450, 0xb47c64, 0x925c4a];
function paint(q) {
  q.all(0xa06852); q.blots(520, 240, 820, EARTH, 0.34); q.blots(620, 70, 280, [0xb27a60, 0x96604c, 0xaa7058, 0xa0684f], 0.32); q.blots(320, 24, 66, [0x8a5444, 0xc08c70, 0x945e4c], 0.4);
  for (const [L, w] of [[WAY, 1], [WAY2, 1]]) { q.stroke(L, 620, 0x96604e, 0.5, { rag: 0.8 }); q.stroke(L, 380, 0xae7c66, 0.65, { rag: 0.7 }); q.stroke(L, 180, 0xb98a72, 0.4, { rag: 0.9 }); void w; }
  // where they stand about, where they cook, and where the wolf runs up and down
  for (const [x, y, r] of [[0, -8000, 1500], [0, 250, 1500], [0, 7400, 1700]]) { q.blot(x, y, r, 0xb08068, 0.42, 1, x + y, 0.3); q.blot(x, y, r * 0.6, 0xbb8c72, 0.4, 1, x + y + 3, 0.35); } { const n = 48, P = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return [Math.cos(a) * 1500, 7450 + Math.sin(a) * 1150]; }), T = new Line(P, 0); q.stroke(T, 620, 0x8f5a48, 0.6, { rag: 0.6 }); for (const e of [-110, 20, 140]) q.stroke(new Line(P.map(([x, y]) => { const a = Math.atan2(y - 7450, x); return [x + Math.cos(a) * e, y + Math.sin(a) * e]; }), 0), 40, 0x7a4838, 0.6, { rag: 1 }); }
  for (const [x, y] of [...HUTS, ...STACKS]) q.blot(x, y, 520, 0x865044, 0.5, 1, x, 0.35);
}
// ================================================================ who lives where: [x, y, which, turn off the middle it looks at, size]
const look = (x, y, tx, ty) => Math.atan2(tx - x, -(ty - y)) * DG;
export const HUTS = [[2560, -9980, 0, 6], [3000, -9050, 3, -8], [2960, -7850, 1, 4], [2750, -6700, 5, 0], [1760, -5880, 2, -10], [-2580, -9960, 4, -5], [-3000, -9000, 2, 7], [-2950, -7800, 5, -4], [-2800, -6650, 0, 8], [-1800, -5880, 3, 12], [1460, -10540, 2, 0], [-1500, -10540, 1, 0]];
export const STACKS = [[2600, -1400, 0, 5], [2800, -250, 1, -5], [2730, 1000, 2, 4], [2230, 2140, 0, -8], [-2620, -1380, 2, -4], [-2800, -150, 0, 6], [-2750, 1100, 1, -4], [-2290, 2270, 2, 10], [1500, -2150, 2, 0], [-1560, -2130, 1, 0]];
export const YARDH = [[2250, 5650, 5, 0], [-2280, 5700, 0, 0], [2230, 8860, 3, 0], [-2270, 8330, 4, 0]];
export const STALLS = [[1250, -8350, 0, 0], [-1280, -8550, 1, 0], [560, -9750, 2, 0], [-900, -7000, 3, 0], [1100, -6950, 1, 0], [1300, 1000, 0, 0], [-700, -650, 2, 0]];
export const GLIMS = [[-480, -10900, 0], [480, -10550, 1], [-520, -9700, 2], [620, -8900, 0], [-560, -8050, 1], [980, -7480, 2], [-420, -6500, 0], [2050, -8450, 1], [-2050, -8300, 2], [520, -1050, 1], [-620, 330, 0], [620, 330, 2], [-560, 2350, 1], [640, 2650, 0], [2000, -900, 2], [-1120, 260, 1], [-820, 6000, 0], [820, 6000, 1], [2350, 7300, 2], [-2380, 7000, 0], [-900, 9150, 1], [900, 9150, 2]];
export const FIRES = [[-1700, -9500, 0], [1850, -7650, 1], [-1900, -520, 0], [1900, 300, 1], [2050, 6300, 0], [-2080, 6350, 1], [1700, 8850, 1], [-1500, 9000, 0]];
const at = (x, y, a, u, v) => { const c = Math.cos(a / DG), q = Math.sin(a / DG); return [x + u * c - v * q, y + u * q + v * c]; };
export const hutYaw = (q, m) => look(q[0], q[1], m[0], m[1]) + (q[3] || 0);
const MID = [[0, -8000], [0, 200], [0, 7400]];
// the doors goblins come out of: [x, y, hill]
export const DOORS = [...HUTS.map((q) => [q, 0, X.HUT[q[2]][0]]), ...STACKS.map((q) => [q, 1, 200]), ...YARDH.map((q) => [q, 2, X.HUT[q[2]][0]])].map(([q, i, r]) => { const a = hutYaw(q, MID[i]); return [...at(q[0], q[1], a, q[2] === 2 && i === 0 ? -86 : 0, -r - 90), i]; });

export function buildFling(M, O) {
  const { GM, cx, cy, hx, hy } = O, pads = [...HUTS, ...YARDH].map(([x, y]) => [x, y, 620, 620, 0, null, 260]).concat(STACKS.map(([x, y]) => [x, y, 640, 640, 0, null, 260]), BIG.map((q) => [q.x, q.y, 760, 1500, q.a, null, 260]), BIG.map((q) => [q.x, q.y - 1050, 760, 420, 0, null, 220]), [[KEN.x, KEN.y, 1300, 1150, 0, null, 300], [0, GATE.y, 2300, 620, 0, 0, 200], [0, 3060, 1300, 420, 0, 0, 240], [NEST[0], NEST[1], 620, 620, 0, null, 240]]);
  const Tn = new Terrain({ cx, cy, hx, hy, out: 5200, height, paint, rock: 0x9c5a48, rock2: 0x7a4236, px: 9, pads }); GM.zones[O.zone].terrain = Tn; Tn.airy = true; Tn.deck = { x0: -BR.w, x1: BR.w, y0: BR.y0 - 40, y1: HINGE + 60, z: 4, on: false }; Tn.build(O.world, O.chunk); const K = terraKit(M, Tn, O, 31), { S, put, glow, h, round, body, light, open } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ================================================================ the edges: rock down to the bottom, a rail along the top, and nobody goes over
  HILL.forEach((_, i) => {
    const n = i === 2 ? 36 : 40, P = Array.from({ length: n }, (_, j) => rim(i, j / n * 6.28319, 70)), Q = Array.from({ length: n }, (_, j) => rim(i, j / n * 6.28319, -20));
    for (let j = 0; j < n; j++) {
      const [x0, y0] = P[j], [x1, y1] = P[(j + 1) % n], l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; if (i === 0 && my < -10950) continue; const gap = (i === 1 && my > 2600 && Math.abs(mx) < 620 + l / 2) || (i === 2 && my < 5300 && Math.abs(mx) < 700 + l / 2);
      if (!gap) { M.Blocker(V(mx, my, 700), V(l + 60, 50, 1900), a * DG); const k = Math.max(1, Math.round(l / 420)); if (!(i === 2 && my < 5400 && Math.abs(mx) < 1500)) for (let q = 0; q < k; q++) { const t = (q + 0.5) / k, fx = lerp(x0, x1, t), fy = lerp(y0, y1, t), nx = Math.sin(a), ny = -Math.cos(a); if (wv(j * 7 + q + i * 50) < 0.86) S(B.fence(Math.round(l / k / 10) * 10, j + q), fx - nx * 16, fy - ny * 16, a * DG); } }
    }
    // where the bridge comes over the rail stops short; and what is left of it holds you as well
    if (i > 0) { const y = i === 1 ? P.reduce((s, p) => Math.max(s, p[1]), -1e9) : P.reduce((s, p) => Math.min(s, p[1]), 1e9); for (const e of [-1, 1]) M.Blocker(V(e * (BR.w + 560), y, 700), V(1100, 50, 1900)); }
    let s = 0; for (let j = 0; j < 240; j++) { const a = j / 240 * 6.28319, p = rim(i, a, 0), q = rim(i, a + 0.03, 0); s += Math.hypot(q[0] - p[0], q[1] - p[1]) * (6.28319 / 240) / 0.03; if (s < 900) continue; s = 0; const tx = q[0] - p[0], ty = q[1] - p[1], l = Math.hypot(tx, ty), nx = -ty / l, ny = tx / l; if (i === 0 && p[1] < -10900 && Math.abs(p[0]) < 2600) continue; const k = j + i * 77; put(X.cliff(k), p[0] - nx * 150, p[1] - ny * 150, 0, Math.atan2(-nx, ny) * DG); void Q; }
  });
  for (const e of [-1, 1]) M.Blocker(V(e * (BR.w + 24), (HINGE + BR.y0) / 2, 700), V(40, X.DB.L + 260, 1600));
  // the mountain behind you, its gate, and the hall you came out of
  { for (let j = 0; j < 9; j++) { const x = Math.sign(j - 4) * (1520 + (Math.abs(j - 4) - 1) * 1080), y = -11330 + 190 * wv(j * 3) - (Math.abs(j - 4) === 1 ? 90 : 0); if (j === 4) continue; const dp = 1700; put(R.wall(1250, 1100 + 100 * (j % 3) + dp, j % 5, 0), x, y, -60 - dp, 180); } for (let j = 0; j < 7; j++) { const x = (j - 3) * 1500 + 300; put(R.wall(1500, 1900 + 100 * (j % 4), (j + 2) % 5, 0), x, -12500, 200, 180); }
    M.Solid(V(0, -11570, 1200), V(2200, 100, 3600), false); for (const e of [-1, 1]) { M.Solid(V(e * 2400, START - 160, 900), V(3300, 160, 3600), false); M.Blocker(V(e * 1830, START + 80, 700), V(2260, 50, 1900)); M.Solid(V(e * 790, START - 260, 900), V(200, 460, 3600), false); }
    put(D.gateFrame(), 0, -11260, -10, 180, 0.72); for (const e of [-1, 1]) put(D.gateLeaf(-e), -e * D.GW * 0.72, -11260 - 400 * 0.72, -10, 180, 0.72); for (const e of [-1, 1]) { const x = e * 1250, y = -11080; S(D.lamp(), e * 760, -10900, 180, 0.9); glow(D.lampGlow(), e * 760, -10900, h(e * 760, -10900), 180, 0.9); body(e * 760, -10900, 120, 120, 480, 0); light(e * 760, -10900, 390, 0xffb060, 900, 0.5, 4200); void x; void y; } }
  // ================================================================ the houses
  const house = (q, i, p, g, r, H) => { const [x, y, k] = q, a = hutYaw(q, MID[i]), z = h(x, y); S(p(k), x, y, a); glow(g(k), x, y, z, a); round(x, y, r * 0.86, H); const [lx, ly] = at(x, y, a, 0, -r - 120); light(lx, ly, z + 260, 0xffb868, 760, 0.30, 3600); };
  for (const q of HUTS) house(q, 0, X.hut, X.hutGlow, X.HUT[q[2]][0], X.HUT[q[2]][1]); for (const q of YARDH) house(q, 2, X.hut, X.hutGlow, X.HUT[q[2]][0], X.HUT[q[2]][1]);
  for (const q of STACKS) { const [x, y, k] = q, a = hutYaw(q, MID[1]), z = h(x, y); S(X.stack(k), x, y, a); glow(X.stackGlow(k), x, y, z, a); body(x, y, 470, 430, X.STACK[k][1], a); const [lx, ly] = at(x, y, a, 0, -430); light(lx, ly, z + 420, 0xffb868, 900, 0.32, 4200); }
  // the market, the lights, the fires, the flags
  for (const [x, y, k] of STALLS) { const a = look(x, y, x > 0 ? 0 : 0, y + 40) + (wv(x) - 0.5) * 24; S(X.stall(k), x, y, a); body(x, y, 420, 210, 130, a); }
  for (const [x, y, k] of GLIMS) { const a = wv(x + y) * 360, z = h(x, y); S(X.glim(k), x, y, a); glow(X.glimGlow(k), x, y, z, a); round(x, y, 26, 420); const [lx, ly] = at(x, y, a, X.GLIM[0], X.GLIM[1]); light(lx, ly, z + X.GLIM[2], [0xffb850, 0xffd070, 0xff9a48][k], 620, 0.34, 3600); }
  for (const [i, [x, y, k]] of FIRES.entries()) { const z = h(x, y); S(B.fire(k), x, y, i * 40); glow(B.embers(), x, y, z, i * 40); round(x, y, 84, 70); light(x, y, z + 90, 0xff9048, 900, 0.40, 4200); }
  S(B.cauldron(0), 1850, -7650, 0); glow(B.soup(0), 1850, -7650, h(1850, -7650), 0); round(1850, -7650, 110, 300); S(B.roast(), -1700, -9500, 20); body(-1700, -9500, 380, 150, 220, 20); S(B.roast(), -1900, -520, 70); body(-1900, -520, 380, 150, 220, 70);
  for (const [x, y, k, a] of [[620, -10950, 0, 180], [-620, -10950, 2, 180], [-620, -6000, 1, 180], [620, -6000, 0, 180], [700, 3000, 0, 0], [-700, 3000, 2, 0], [-1250, 5650, 1, 180], [1250, 5650, 0, 180], [-1450, 9280, 0, 0], [1450, 9280, 2, 0]]) { S(B.banner(k), x, y, a - 180); round(x, y, 34, 520); }
  const rope = (x0, y0, z0, x1, y1, z1, s, k) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * DG, za = h(x0, y0) + z0, zb = h(x1, y1) + z1; put(B.bunting(Math.round(L / 50) * 50, s, k), x0, y0, za, a, 1, Rot(Math.atan2(zb - za, L) * DG, a, 0)); };
  for (const q of [[2560, -9980, 560, 620, -10950, 520, 150, 1], [-2580, -9960, 480, -620, -10950, 520, 150, 2], [2960, -7850, 420, 620, -6000, 520, 190, 3], [-2950, -7800, 520, -620, -6000, 520, 190, 4], [2800, -250, 820, 2600, -1400, 760, 90, 5], [-2800, -150, 780, -2620, -1380, 700, 90, 6], [2730, 1000, 640, 700, 3000, 520, 200, 7], [-2750, 1100, 820, -2290, 2270, 700, 90, 8], [-1250, 5650, 520, 1250, 5650, 520, 170, 2]]) rope(...q);
  // ================================================================ the engines: their frames (their arms are the rule's), the straw you land in
  for (const [i, q] of BIG.entries()) { S(X.berthaBase(i), q.x, q.y, q.a); for (const e of [-1, 1]) { const [bx, by] = at(q.x, q.y, q.a, e * 210, -20); body(bx, by, 80, 1180, 90, q.a); const [px, py] = at(q.x, q.y, q.a, e * 205, 0); body(px, py, 90, 300, 520, q.a); } const [dx, dy] = at(q.x, q.y, q.a, 0, -470); body(dx, dy, 420, 130, 190, q.a); const [fx, fy] = at(q.x, q.y, q.a, 0, 480); body(fx, fy, 520, 130, 90, q.a); { const [gx, gy] = at(q.x, q.y, q.a, 0, -RIDE); S(X.rideGate(i), gx, gy, q.a); for (const e of [-1, 1]) round(...at(q.x, q.y, q.a, e * (X.RG.w + 8), -RIDE), 30, 760); } }
  for (const [i, [x, y, a]] of FLINGERS.entries()) { void a; void i; round(x, y, 74, 60); } S(X.nest(0), NEST[0], NEST[1], 0, 1.15); S(X.nest(0), NEST2[0], NEST2[1], 130, 0.92);
  for (const [x, y, a] of [[-1500, -5010, 180], [1100, -2620, 0]]) S(X.stub(0), x, y, a);
  // ================================================================ the chief's: his gate, the stakes to either side of it, what he sits on, whose house that is
  put(X.gatehouse(), 0, GATE.y, h(0, GATE.y) - 4, 0); for (const e of [-1, 1]) { body(e * 850, GATE.y, 400, 400, 1100, 0); for (let i = 0; i < 2; i++) { const x = e * (1330 + i * 520), y = GATE.y + 40 + i * i * 190 + i * 120; S(B.stakes(560, i + (e > 0 ? 3 : 0)), x, y, e * (i ? 24 : 6)); body(x, y, 560, 90, 420, e * (i ? 24 : 6)); } }
  put(X.kennel(), KEN.x, KEN.y, h(KEN.x, KEN.y) - 6, 0); body(KEN.x, KEN.y + 40, X.KN.w * 2, X.KN.d * 2 - 80, 900, 0); body(KEN.x - 390, KEN.y - 390, 290, 80, 560, 0); body(KEN.x + 390, KEN.y - 390, 290, 80, 560, 0); body(KEN.x, KEN.y - 330, 520, 60, 900, 0); light(KEN.x, KEN.y - 900, 300, 0xffa858, 1100, 0.3, 5000);
  S(X.bowl(), 860, 9080, 0); round(860, 9080, 170, 80); S(X.bones(0), 470, 9240, 0); S(X.bones(1), -640, 9180, 60); S(X.bones(2), 1200, 8980, 130); S(X.throne(), -1950, 7600, 90); body(-1950, 7600, 420, 540, 90, 0); body(-2010, 7600, 120, 460, 560, 0); for (const [x, y, a] of [[-1880, 7050, 70], [-1880, 8150, 110]]) { S(B.banner(3), x, y, a); round(x, y, 34, 520); }
  for (const [x, y, k] of [[1950, 7000, 0], [1980, 8000, 2]]) { S(B.junk(k), x, y, k * 40); round(x, y, 90, 110); }
  // ---- what the hills have of their own: at the edge, where nobody runs
  const free = (x, y, r) => { const [, d] = hillOf(x, y); return y > -10800 && d > 190 + r && d < 760 && open(x, y, r) && ![...HUTS, ...STACKS, ...YARDH].some(([a, b]) => Math.hypot(a - x, b - y) < 460 + r) && !BIG.some((q) => Math.hypot(q.x - x, q.y - y) < 900) && !(Math.abs(x) < 1300 && y > 2400 && y < 5700) && !(Math.abs(x) < 900 && y > 8800); };
  K.scatter(16, [-3600, -10800, 3600, 10700], 640, (x, y) => free(x, y, 130), (x, y, i) => { S(R.boulders(i), x, y, i * 83, 0.7 + 0.4 * wv(i)); round(x, y, 120 * (0.7 + 0.4 * wv(i)), 180); });
  K.scatter(16, [-3600, -10800, 3600, 10700], 620, (x, y) => free(x, y, 90), (x, y, i) => { S(B.junk(i % 4), x, y, i * 61, 0.9); round(x, y, 84, 110); });
  K.scatter(14, [-3600, -10800, 3600, 10700], 620, (x, y) => free(x, y, 80), (x, y, i) => { S(R.juniper(i), x, y, i * 97, 0.8 + 0.3 * wv(i * 3)); round(x, y, 32, 330); });
  K.scatter(110, [-3600, -11000, 3600, 10700], 250, (x, y) => hillOf(x, y)[1] > 130 && open(x, y, 40) && y > -10900 && Math.min(WAY.near(x, y).d, WAY2.near(x, y).d) > 330 && !(y > 5900 && y < 9000 && Math.abs(x) < 1900), (x, y, i) => S(i % 3 ? R.tuft(i) : R.sage(i), x, y, i * 47, 0.8 + 0.5 * wv(i * 5)));
  // ================================================================ a long way down, and a long way off
  K.water(new Line([[-10400, -3900], [-6500, -3500], [-3200, -3950], [0, -3800], [3200, -4050], [6600, -3700], [10400, -4000]], 3), 1300, DEEP + 190, [0x3a5a7a, 0x4a6a8a, 0x9ab0c4]);
  for (const [i, [x, y, H]] of LOBS.entries()) put(X.mesa(i), x, y, H - 4, i * 70);
  for (const [i, [x, y, H, a]] of LOBS.entries()) { put(X.berthaBase(i % 2), x, y, H - 8, a); put(X.hut([0, 2, 5, 3][i % 4]), x + Math.sign(x) * 280, y + 230, H - 10, x > 0 ? -90 : 90, 0.9); glow(X.hutGlow([0, 2, 5, 3][i % 4]), x + Math.sign(x) * 280, y + 230, H - 10, x > 0 ? -90 : 90, 0.9); }
  for (const [i, [x, y, k, s]] of [[-9000, -8500, 0, 1.1], [-12500, -2500, 1, 1.4], [-10200, 3200, 3, 1.0], [-13500, 7500, 2, 1.5], [-8200, 12500, 1, 1.1], [9200, -7000, 2, 1.1], [13000, -1600, 0, 1.4], [10600, 3600, 1, 1.0], [12800, 8600, 3, 1.4], [8000, 12900, 0, 1.2], [-3400, 17500, 3, 1.4], [3000, 16800, 0, 1.3], [-9500, 19500, 2, 1.5], [9600, 19800, 1, 1.5]].entries()) { put(R.butte(k), x, y, DEEP + 200, i * 40, s); const H = [2300, 3000, 1900, 2600][k] * s + DEEP + 200; for (let j = 0; j < 4; j++) { const a = j * 1.5 + i, r = 520 * s * (0.3 + 0.5 * wv(j + i)), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, f = look(px, py, 0, 1000); if (j % 2) { put(X.stack(j % 3), px, py, H + 30, f, 1.5); glow(X.stackGlow(j % 3), px, py, H + 30, f, 1.5); } else { put(X.hut((i + j) % 6), px, py, H + 30, f, 1.7); glow(X.hutGlow((i + j) % 6), px, py, H + 30, f, 1.7); } } }
  const spots = { spawn: [0, -10950], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-620, 8500], bench: [620, 8500], benchYaw: 180, chest: [-620, 8500], chestYaw: 180, ammo: [-900, -10350], ammoYaw: 150, ammoMore: [[1900, -6250, 200], [-1000, -1750, 30], [1500, 2350, 200], [1500, 6050, 160], [-1500, 8750, 20]], ammo2: [950, -8050, 90], press: [0, 8900], pressYaw: 90 };
  return { terrain: Tn, spots, noSector: true, keep: [[0, -10950, 700], [BIG[0].x, BIG[0].y, 700], [BIG[1].x, BIG[1].y, 700], [NEST[0], NEST[1], 500]], turf: false, bossAt: [0, 8300] };
}
// smoke out of the pipes, sparks and moths about the lights, a little dust
const PIPE = [[96, 60, 720], [-170, 60, 560], [90, 90, 700], [452, 40, 520], [-60, 90, 600], [120, 30, 660]];
export function flingAir(g, dt, A) {
  const c = g.camera.position, st = (flingAir.st ||= { d: 0, s: 0 }), rnd = (a, b) => a + Math.random() * (b - a), T = A.terrain; st.s += dt * 7; while (st.s > 1) { st.s -= 1; const q = [...HUTS, ...YARDH][Math.floor(Math.random() * (HUTS.length + YARDH.length))], i = q[1] > 5000 ? 2 : 0, a = hutYaw(q, MID[i]), p = PIPE[q[2]], [x, y] = at(q[0], q[1], a, p[0], p[1]), X_ = A.c[0] + x, Z_ = A.c[1] + y; if (Math.hypot(X_ - c.x, Z_ - c.z) > 5200) continue; g.fx.add({ pos: new THREE.Vector3(X_, T.H(X_, Z_) + p[2], Z_), vel: new THREE.Vector3(rnd(20, 60), rnd(80, 130), rnd(-16, 16)), drag: 0.05, life: rnd(3, 4.6), size0: rnd(30, 50), size1: rnd(150, 240), rot: rnd(0, 360), rotVel: rnd(-20, 20), c0: [0.62, 0.52, 0.60, 0.30], c1: [0.66, 0.56, 0.62, 0], fadeIn: 0.3, fadeOut: 1.6, tex: 'FX_Smoke', mist: true }); }
  st.d += dt * 5; while (st.d > 1) { st.d -= 1; const q = GLIMS[Math.floor(Math.random() * GLIMS.length)], X_ = A.c[0] + q[0] + rnd(-90, 90), Z_ = A.c[1] + q[1] + rnd(-90, 90); if (Math.hypot(X_ - c.x, Z_ - c.z) > 3000) continue; g.fx.add({ pos: new THREE.Vector3(X_, T.H(X_, Z_) + rnd(280, 420), Z_), vel: new THREE.Vector3(rnd(-30, 30), rnd(-14, 24), rnd(-30, 30)), drag: 0.3, life: rnd(1.4, 2.6), size0: rnd(5, 8), size1: 3, c0: [1, 0.82, 0.46, 0.9], c1: [1, 0.7, 0.3, 0], fadeIn: 0.4, fadeOut: 0.8, tex: 'FX_Disc', kind: 'fx', glow: 1 }); }
}
void clamp;
