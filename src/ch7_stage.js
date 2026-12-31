// (NOTES 599) Chapter 7, the fourth map: The Shell Theatre. A sea cave whose roof has come down: stars, the moon, black water. Up the grand stairs between the water on both sides, three terraces; through the gate of the house;
// down over four broad terraces, bent round the stage, to the pit; over the pit falls the front half of a scallop as high as a tower, and that is the stage. What moves: rules_stage.js, conches.js, audience.js, shellstage.js.
//
// Local frame: x across (+x is on your left), y the way you go. In from the landing (y -9800), out over the stage (y 6300). The landing and the floor before the stage are at 0, the forecourt and the back of the house at T2.
import * as THREE from 'three';
import { V, R as Rot } from './mapkit.js';
import { Terrain, Line, hills, nz, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as S7 from './props_sea.js';
import * as P9 from './props_stage.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, lin = (a, b, x) => clamp((x - a) / (b - a), 0, 1), sst = (a, b, x) => { const t = lin(a, b, x); return t * t * (3 - 2 * t); };
export const HX = 5200, START = -10050, SEAZ = -130, BED = -760, T1 = 170, T2 = 340, OUT = [0, 6250];
// the stairs outside; the front of the house (its wall is 400 deep); the way through it is 2 * GATE wide
export const UP1 = [-8700, -8300], UP2 = [-6500, -6100], FRONT = -4000, GATEW = 640;
// the house: rings round the middle of the stage, each lower than the one behind it by 85, down in two steps over 200
export const MID = [0, 3400], RINGS = [[5750, 340], [4350, 255], [3050, 170], [1950, 85]], WALLX = 4180, SIDE = 4350;
// the stage: where its hinge lies, how high its floor is; the pit round it
export const HINGE = [0, 7650, -26], FLOOR = HINGE[2] + 40;
const RIMT = Array.from({ length: 121 }, (_, i) => { const a = -1.18 + i / 120 * 2.36, r = P9.rimAt(a); return [Math.sin(a) * r * P9.VW / 2760, Math.cos(a) * r]; });
export const HALFW = Math.max(...RIMT.map((q) => q[0]));
// how far from the hinge the rim is at an x (its far side), and is a place on the shell
export function rimZ(x) { const q = Math.abs(x); let best = 0; for (let i = 60; i < 120; i++) { const [a, b] = [RIMT[i], RIMT[i + 1]]; if (q >= Math.min(a[0], b[0]) && q <= Math.max(a[0], b[0])) best = Math.max(best, lerp(a[1], b[1], Math.abs(b[0] - a[0]) < 1e-6 ? 0 : (q - a[0]) / (b[0] - a[0]))); } return best; }
export function onShell(x, y, m = 0) { const z = HINGE[1] - y, a = Math.atan2(x / (P9.VW / 2760), z), r = Math.hypot(x / (P9.VW / 2760), z); return z > 60 && Math.abs(a) < 1.18 && r < P9.rimAt(a) - m; }
// where the floor of the house ends and the pit begins
export const pitY = (x) => { const q = Math.abs(x); return q < 2500 ? HINGE[1] - rimZ(q) + 165 : SIDE; };   // well under the rim of what comes down on it: in the notches of the scallop one saw the edge of the pit
// how far the terraces outside go to either side, by y
const EDGE = [[-13000, 520], [-10700, 560], [-10100, 1250], [-9500, 2500], [-8700, 2750], [-7400, 2850], [-6500, 2850], [-5800, 3050], [-5000, 3150], [-4000, 3150]];
export function edge(y) { let i = 1; while (i < EDGE.length - 1 && EDGE[i][0] < y) i++; const a = EDGE[i - 1], b = EDGE[i]; return lerp(a[1], b[1], lin(a[0], b[0], y)); }
// how far inside a place is where one walks (less than 0: water or wall)
export function inside(x, y) { const q = Math.abs(x); if (y < FRONT - 190) return Math.min(edge(y) - q, y - START + 260); if (y < FRONT + 190) return GATEW - q; return Math.min(WALLX - 90 - q, pitY(x) - y); }
// the stage when it lies there: where one can walk on it, up to the curtain
export const CURTAIN = 6840;
export const stageLand = (x, y) => y < CURTAIN - 70 && onShell(x, y, Math.abs(x) < 2380 && y < pitY(x) + 220 ? -70 : 80);
export const land = (x, y) => inside(x, y) > (y > FRONT - 190 && y < FRONT + 190 ? 20 : y < FRONT ? 70 : 60);
export const place = (y) => (y < FRONT ? 0 : 1);
export const ringZ = (x, y) => { const R = Math.hypot(x - MID[0], y - MID[1]); let z = T2; for (const [r, h] of RINGS) if (R < r) z = h - 85 * lin(r, r - 200, R); return z * (1 - sst(1350, 2700, y)); };
export const stairZ = (y) => T1 * lin(UP1[0], UP1[1], y) + (T2 - T1) * lin(UP2[0], UP2[1], y);
function height(x, y) { const z = y < FRONT ? stairZ(y) : ringZ(x, y), d = inside(x, y), wet = y < FRONT ? -d : y > pitY(x) ? y - pitY(x) : -1; return wet > 0 && Math.abs(x) < 5200 ? lerp(z, BED + 70 * hills(x, y, 900, 6), sst(6, 74, wet)) : z; }

// ---- what stands where. Conches [x, y, turn: 0 blows to -y, which one answers it, its note]
export const CONCHES = [[2330, -9250, -84, 1, 0], [-2420, -7850, 97, 2, 1], [2460, -6880, -97, 3, 2], [-2620, -5050, 84, -1, 3], [-3620, -2850, 76, 5, 0], [3640, -1500, -84, 6, 1], [-3640, 350, 92, 7, 2], [3560, 1950, -84, -1, 3], [3330, 3720, -114, -1, 2], [-3330, 3720, 114, -1, 1]];
export const REACH = 2000, SPREAD = 0.46;       // how far one blows, how wide (half the angle)
export const dirOf = (yaw) => [Math.sin(yaw / DG), -Math.cos(yaw / DG)];
// the giant clams with the pearls: before the doors, before the pit
export const CLAMS = [[0, -4780], [0, 2380]];
// the boxes: [side, y, how high its floor is, which row]
export const BOXES = []; for (const e of [-1, 1]) for (let i = 1; i < 8; i++) { const y = -3300 + i * 1000; if (y - 500 > SIDE + 700) break; BOXES.push([e, y, 560, 0]); if (i >= 5) BOXES.push([e, y, 1080, 1]); }
const TILE = [0x9aa39c, 0x8d968f, 0xa8b0a6, 0x828c88], NAC = [0xb7a698, 0xa99889, 0xc3b3a3, 0x9f9184], RED = [0x7c2430, 0x6c1f2a, 0x8a2c36], GOLD = 0xb98a3a, TEAL = [0x2c6a68, 0x255a5a, 0x367a74];
function paint(q) {
  const g = q.g; q.all(0x8f968e); g.save();
  // outside: big tiles, a mosaic of a scallop on every terrace
  q.flags(0, (START + FRONT) / 2 - 300, 7400, FRONT - START + 1400, { size: 210, cols: TILE, grit: 0x5e6a68, gone: 0.004 });
  for (const [x, y, r] of [[0, -9350, 760], [0, -7400, 820], [0, -5350, 700]]) for (const [a, b, n, o, C] of [[r, r - 60, 40, 0, [GOLD]], [r - 64, r - 250, 32, 0.5, TEAL], [r - 256, r - 420, 24, 0, NAC], [r - 426, 0, 14, 0.5, [0x9c5a54, 0xa86860]]]) if (a > 0) q.ringOf(x, y, Math.max(0, b), a, n, C, o);
  // in the house: slabs laid in rings round the stage, a red runner down the middle with a gilt edge, one along each side
  { const n = 31; for (let i = 0; i < n; i++) { const a = 50 + i * 250, C = i % 5 === 4 ? [0x8f7a6c, 0x9a8474] : NAC; q.ringOf(MID[0], MID[1], a, a + 246, Math.max(8, Math.round((a + 120) * 6.28 / 330)), C, i * 0.5); } }
  const run = (L, w) => { q.stroke(L, w + 60, GOLD, 1); q.stroke(L, w, RED[0], 1); q.stroke(L, w - 90, RED[1], 1); q.stroke(L, w - 120, RED[0], 1); };
  run(new Line([[0, -10600], [0, FRONT], [0, 2100]], 1), 760);
  // the fans before the conches: what they reach, in gilt lines; and the ribbon from one to the one that answers it
  const ln = (x0, y0, x1, y1, w, c, a = 1) => q.stroke(new Line([[x0, y0], [x1, y1]], 1), w, c, a);
  for (const [x, y, yaw, nx] of CONCHES) { const [ux, uy] = dirOf(yaw), a0 = Math.atan2(uy, ux); if (nx >= 0) { const [X, Y] = CONCHES[nx], m = [(x + X) / 2 + ux * 200, (y + Y) / 2 + uy * 200], L = new Line([[x + ux * 300, y + uy * 300], m, [X + dirOf(CONCHES[nx][2])[0] * 120, Y + dirOf(CONCHES[nx][2])[1] * 120]], 2); q.stroke(L, 46, GOLD, 0.95); q.stroke(L, 24, TEAL[2], 1); } for (let i = 0; i <= 8; i++) { const a = a0 + lerp(-SPREAD, SPREAD, i / 8), e = i === 0 || i === 8; ln(x + Math.cos(a) * 330, y + Math.sin(a) * 330, x + Math.cos(a) * (REACH - 60), y + Math.sin(a) * (REACH - 60), e ? 26 : 12, GOLD, e ? 1 : 0.8); } for (const r of [REACH - 60, REACH - 130]) { const P = []; for (let i = 0; i <= 14; i++) { const a = a0 + lerp(-SPREAD, SPREAD, i / 14); P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } q.stroke(new Line(P, 1), r > REACH - 100 ? 26 : 10, GOLD, 1); } }
  // wet along the water
  q.blots(70, 50, 200, [0x7a8a88, 0x6f807e], 0.25, (x, y) => y < FRONT && inside(x, y) < 500 && inside(x, y) > 0); g.restore();
}
// benches at the back of the lower three terraces and along the front of the top one: [x, y, turn, ring], and the seats on them. They are bent round the stage and look at it
export const SEATS = [], BENCHES = [];
{ const put = (R, step, skip) => { const n = Math.floor(1.25 * R * 2 / step); for (let i = 0; i <= n; i++) { const a = (i - n / 2) * step / R, x = Math.sin(a) * R, y = MID[1] - Math.cos(a) * R; if (Math.abs(x) > WALLX - 420 || Math.abs(x) < 620 || y > 1250 || skip(x, y)) continue; if (CONCHES.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 560)) continue; const j = BENCHES.length; BENCHES.push([x, y, a * DG + 180, R]); const z = ringZ(x, y); for (let s = 0; s < 4; s++) { const u = -168 + s * 112, c = Math.cos(a), t = Math.sin(a); SEATS.push({ x: x + u * c, y: y + u * t, z, yaw: a, b: j }); } } };
  const aisle = (x, y) => { const a = Math.atan2(Math.abs(x), MID[1] - y); return Math.abs(a - 0.62) < 0.075; }; put(5430, 520, aisle); put(4030, 520, aisle); put(2760, 520, aisle); put(6350, 520, aisle); }

// who is about before the doors open: [x, y, which way he looks (0: to the house)]; the guests on the stairs, the queue at the booth, two who look at the pictures. And the ones in the boxes
export const GUESTS = [[-860, -8990, 12], [-740, -9090, -20], [-930, -9150, 30], [930, -9060, -8], [1050, -8950, 24], [-1790, -9180, 0], [1750, -9120, -14], [-1330, -7560, 60], [-1190, -7470, -110], [-1400, -7400, 150], [1260, -7230, 40], [1400, -7150, -140], [1200, -7080, 170], [230, -6850, 0], [-240, -6920, 0], [1430, -5520, -28], [1350, -5660, -30], [1270, -5800, -28], [1190, -5935, -24], [1960, -5480, 30], [-2140, -4560, 0], [-2040, -4640, 6], [-1360, -4590, -4], [2910, -4600, 0], [-2300, -5650, 90], [-2180, -5640, -90], [-560, -5300, 0], [520, -5420, 8]];
for (const [x, y, a] of GUESTS) SEATS.push({ x, y, yaw: a / DG, z: stairZ(y), st: 1, part: 0 }); for (const s of SEATS) if (s.part === undefined) s.part = 1; for (const [i, [e, y, z]] of BOXES.entries()) for (const u of i % 3 === 1 ? [0] : [-95, 95]) SEATS.push({ x: e * (WALLX - 120), y: y + u, z: Math.max(0, ringZ(e * (WALLX - 200), y - 450), ringZ(e * (WALLX - 200), y + 450)) + z + 4, yaw: (e > 0 ? 40 : -40) / DG, st: 1, part: 1, box: e });

export function buildStage(M, O) {
  const { GM, cx, cy, hx, hy } = O, Tn = new Terrain({ cx, cy, hx, hy, out: 4200, height, paint, stones: true, rock: 0x5a6670, rock2: 0x454f5a, px: 9, pads: [] }); GM.zones[O.zone].terrain = Tn; Tn.airy = true;
  // the stage, when it lies there to be walked on
  Tn.slabs = [{ x0: cx - HALFW, x1: cx + HALFW, z0: cy + HINGE[1] - P9.VR - 40, z1: cy + HINGE[1] - 900, z: FLOOR, on: false, has: (wx, wz) => onShell(wx - cx, wz - cy, -84), y: () => FLOOR }]; Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 34), { S, put, glow, h, round, body, light, open } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy) && !stageLand(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }

  // ---- the cave: its wall along both sides and round both ends, and what is left of its roof
  const wall = (x, y, yaw, k, s = 1) => { const z = SEAZ - 60; put(P9.caveWall(k), x, y, z, yaw, s); glow(P9.caveGlow(k), x, y, z, yaw, s); };
  { let k = 0; for (const e of [-1, 1]) for (let i = 0; i < 12; i++) { const y = -10500 + i * 1720, x = e * (5750 + 260 * Math.sin(i * 1.7 + e) + (y < FRONT ? 260 : 0)); wall(x, y, e > 0 ? -90 + 8 * Math.sin(i * 2.1) : 90 + 8 * Math.sin(i * 1.3), k++, 1.02 + 0.14 * wv(i + e * 3)); } for (const [x, y, a] of [[-4300, -12000, -160], [-2700, -12500, 172], [2700, -12500, -172], [4300, -12000, 160], [-4700, 10200, -30], [-2900, 10900, -14], [-1000, 11200, 4], [900, 11150, -6], [2800, 10900, 12], [4600, 10200, 30]]) wall(x, y, y < 0 ? a : a, k++, 1.12); }
  put(P9.ribRock(), 0, -650, 0, 0, 1); put(P9.ribRock(), 0, -9000, 250, 0, 1.12);
  // you come out of the rock at the south end
  for (const [i, [x, y, s, a]] of [[-900, -10750, 1.5, 20], [900, -10800, 1.6, 200], [-1250, -11400, 2.0, 80], [1250, -11400, 1.9, 300], [0, -11750, 2.3, 140]].entries()) put(S7.rock(i + 2), x, y, h(x, y) - 60, a, s * 1.5); M.Solid(V(0, START - 120, 900), V(3600, 60, 2400));

  // ---- the terraces: walls down into the water, a rail along it, the stairs
  const along = (pts, f) => { const L = new Line(pts, 0), n = Math.max(1, Math.round(L.L / 400)), w = L.L / n; for (let i = 0; i < n; i++) { const [x, y, ux, uy] = L.at((i + 0.5) * w); f(x, y, ux, uy, w); } };
  for (const e of [-1, 1]) { const P = []; for (let y = START - 500; y <= FRONT - 190; y += 100) P.push([e * edge(y), y]); if (e < 0) P.reverse();
    along(P, (x, y, ux, uy) => { const ox = uy, oy = -ux, yaw = Math.atan2(ox, -oy) * DG, z = Math.max(stairZ(y - 200), stairZ(y + 200)); put(P9.quayWall(420, 620, Math.floor(wv(y) * 3)), x + ox * 26, y + oy * 26, z, yaw); }); }
  for (const e of [-1, 1]) for (let y = START + 260; y < FRONT - 420; y += 404) { const x = e * (edge(y) - 40), z = stairZ(y), st = Math.abs(stairZ(y + 200) - stairZ(y - 200)) > 4, a = -Math.atan2(e * (edge(y + 200) - edge(y - 200)), 400) * DG; if (st || CONCHES.some(([cx_, cy_, yaw]) => { const [ux, uy] = dirOf(yaw), q = (x - cx_) * ux + (y - cy_) * uy, w = Math.abs((x - cx_) * uy - (y - cy_) * ux); return q > 1400 && w < 900; })) continue; put(P9.rail(Math.round(y / 404)), x, y, z, 90 + a); body(x, y, 60, 400, 110, a); }
  for (const [y0, z0] of [[UP1[0], 0], [UP2[0], T1]]) for (let x = -2400; x <= 2400; x += 900 * (4800 / 5400)) put(P9.flight(800, Math.round(x / 800)), x, y0, z0, 0);
  for (const e of [-1, 1]) for (const [y0, z0] of [[UP1[0], 0], [UP2[0], T1]]) { const x = e * (edge(y0 + 200) - 30); put(P9.flight(800, 1), x - e * 330, y0, z0, 0); }
  // nobody falls in: a wall one does not see, but whoever is blown over it goes through (they do not ask it)
  for (const e of [-1, 1]) for (let y = START - 300; y < FRONT - 200; y += 400) { const x0 = edge(y), x1 = edge(y + 400), a = Math.atan2(x1 - x0, 400) * DG; M.Blocker(V(e * ((x0 + x1) / 2 + 22), y + 200, 700), V(50, 420 + Math.abs(x1 - x0), 2200), -e * a); }

  // ---- outside the house: its front, the booth and the people before it, bowls, lamps, bills
  put(P9.facade(), 0, FRONT, T2, 0); glow(P9.facadeGlow(), 0, FRONT, T2, 0); for (const e of [-1, 1]) { body(e * 2540, FRONT, 3740, 400, 1500, 0, { z: T2 - 40 }); for (const x of [980, 1750, 2520, 3290, 4060]) round(e * x, FRONT - 470, 120, 900); } M.Solid(V(0, FRONT, T2 + 1560), V(1400, 400, 1150));
  { const [x, y] = [1650, -5250]; S(P9.booth(), x, y, -28); glow(P9.boothGlow(), x, y, h(x, y), -28); body(x, y, 320, 240, 340, -28); light(x, y - 60, h(x, y) + 230, 0xffc070, 560, 0.5, 3600); }
  for (const [x, y, yaw] of CONCHES) { const [ux, uy] = dirOf(yaw); body(x - ux * 110, y - uy * 110, 300, 540, 320, yaw); }
  for (const [x, y, a] of [[1130, -5900, 62], [1500, -5980, 62], [-1500, -9750, 90], [1500, -9750, 90]]) S(P9.ropes(Math.round(x) % 2), x, y, a);
  for (const [i, [x, e]] of [[1365, -1], [2135, -1], [2905, -1], [1365, 1], [2135, 1], [2905, 1]].entries()) put(P9.bill(i % 3), e * x, FRONT - 206, T2 + 170, 0, 1.05);
  for (const [i, [x, y]] of [[-1000, -8870], [1000, -8870], [-1000, -8130], [1000, -8130], [-1000, -6670], [1000, -6670], [-1000, -5930], [1000, -5930], [-760, -4520], [760, -4520]].entries()) { S(P9.bowl(i % 4), x, y, i * 50, 1.15); round(x, y, 90, 130); }
  for (const [i, [x, y]] of [[-560, -9900], [560, -9900], [-2250, -9050], [2300, -8850], [-560, -7900], [560, -7900], [-560, -7000], [560, -7000], [-2650, -5900], [2700, -5750], [-1400, -4650], [1400, -4650], [-2900, -4600], [2900, -4600]].entries()) { S(P9.candel(i % 2), x, y, i * 40); const z = h(x, y); glow(P9.candelGlow(i % 2), x, y, z, i * 40); round(x, y, 44, 380); light(x, y, z + 340, 0xffbe72, 820, 0.62, 5200); }

  // ---- the house: its walls with the boxes, the steps between the terraces, benches
  for (const e of [-1, 1]) for (let i = 0; i < 8; i++) { const y = -3300 + i * 1000, x = e * (WALLX + 14), z = Math.max(0, h(e * (WALLX - 200), y - 450), h(e * (WALLX - 200), y + 450)); if (y - 500 > SIDE + 700) break; put(P9.bay(i % 2), x, y, z, e > 0 ? -90 : 90); if (i > 0 && i < 8) { put(P9.box(i % 2), x, y, z + 560, e > 0 ? -90 : 90); if (i >= 5) put(P9.box((i + 1) % 2), x, y, z + 1080, e > 0 ? -90 : 90); } } for (const e of [-1, 1]) { M.Solid(V(e * (WALLX + 60), 500, 900), V(140, 8700, 2400)); }
  for (const e of [-1, 1]) { const y = SIDE + 60; for (let i = 0; i < 2; i++) put(P9.bay(1), e * (WALLX - 480 - i * 1000 + (i ? 240 : 0)), y + 40, 0, 0, 1); put(P9.pier(), e * 2350, y + 30, 0, 0); round(e * 2350, y + 30, 130, 1500); }
  for (const [ri, [R]] of RINGS.entries()) { const ang = 8, n = Math.ceil(1.1 * DG * 2 / ang); for (let i = 0; i <= n; i++) { const a = (i - n / 2) * ang / DG, x = Math.sin(a) * R, y = MID[1] - Math.cos(a) * R; if (Math.abs(x) > WALLX + 260 || y > 1420) continue; put(P9.bow(R, ang, i + ri), x, y, RINGS[ri][1] - 85, 180 + a * DG); } }
  for (const [i, [x, y, a]] of BENCHES.entries()) { put(P9.bench(i), x, y, h(x, y), a); body(x, y, 440, 74, 74, a, { z: h(x, y) - 20 }); }
  for (const [i, [x, y]] of [[-2050, -2900], [2050, -2900], [-2650, -900], [2650, -900], [-2300, 1050], [2300, 1050]].entries()) { const z = h(x, y); put(P9.column(i), x, y, z - 6, i * 20, 1.25); round(x, y, 96, 700); }
  for (const [i, [x, y]] of [[-620, -3550], [620, -3550], [-3900, -3500], [3900, -3500], [-560, -2150], [560, -2150], [-560, -760], [560, -760], [-560, 550], [560, 550], [-1500, 2150], [1500, 2150], [-3900, 1300], [3900, 1300], [-3900, 3300], [3900, 3300]].entries()) { S(P9.candel(i % 2), x, y, i * 40); const z = h(x, y); glow(P9.candelGlow(i % 2), x, y, z, i * 40); round(x, y, 44, 380); light(x, y, z + 340, 0xffbe72, 820, 0.62, 5200); }
  for (const [i, [x, y]] of [[-3950, -2300], [3950, -2400], [-3950, -900], [3950, -350], [-2600, 2250], [2600, 2250], [-3950, 2500], [3950, 2700]].entries()) { S(P9.bowl(i % 4), x, y, i * 60, 1.2); round(x, y, 94, 130); }
  for (const [i, x] of [-1, 1].entries()) { put(P9.chandelier(), x * 1700, -650, 2860 - 60, i * 30); glow(P9.chandGlow(), x * 1700, -650, 2800, i * 30); }
  // ---- the pit: its wall, a rail along it (the shell breaks the middle of it: rules_stage.js); a wall nobody sees
  { const P = []; for (let x = -2700; x <= 2700; x += 100) P.push([x, pitY(x)]); along(P, (x, y, ux, uy) => { put(P9.quayWall(420, 620, Math.floor(wv(x) * 3)), x + uy * -22, y + ux * 22, -9, Math.atan2(-uy, -ux) * DG); }); for (const e of [-1, 1]) for (let y = pitY(e * 2510) + 150; y < 1e4; y += 1e5) void y; }
  // ---- the back half of the shell and what is before it; behind it, dark
  put(P9.shellBack(), 0, HINGE[1] + 330, HINGE[2], 0); put(P9.wings(), 0, HINGE[1], FLOOR - 16, 0);
  for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i * 1.3 + e, r = 2900 + 500 * wv(i + e); void a; put(S7.rock(i), e * r, 5000 + i * 620, SEAZ - 120, i * 60, 1.2 + 0.8 * wv(i * 3 + e)); }

  const spots = { spawn: [0, -9750], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-620, -9800], bench: [620, -9800], benchYaw: 180, chest: [-620, -9800], chestYaw: 180, ammo: [-1250, -9500], ammoYaw: 160, ammoMore: [[1500, -7950, 20], [-1700, -5600, 10], [-2900, -2300, 150], [2950, -200, 200], [-2900, 2250, 20], [3850, 4000, 200]], ammo2: [1650, -9350, 200], press: [900, 5600], pressYaw: 90 };
  void Rot; void nz; void open;
  return { terrain: Tn, spots, noSector: true, keep: [[0, -9750, 700], [0, FRONT, 900], [0, 2380, 600]], turf: false };
}
// the air of a cave by night: drops off the rock, now and then something that glows drifts by over the water
export function stageAir(g, dt, A) {
  const c = g.camera.position, st = (stageAir.st ||= { d: 0, m: 0 }), rnd = (a, b) => a + Math.random() * (b - a); void A; st.d += dt * 5; while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2600 * Math.sqrt(Math.random()), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; g.fx.add({ pos: new THREE.Vector3(x, rnd(60, 700), z), vel: new THREE.Vector3(rnd(-18, 18), rnd(4, 22), rnd(-18, 18)), drag: 0.1, life: rnd(3, 5.5), size0: rnd(5, 11), size1: rnd(4, 8), c0: [0.45, 1, 0.92, 0.55], c1: [0.45, 1, 0.92, 0], fadeIn: 1.2, fadeOut: 1.8, tex: 'FX_Disc', kind: 'sprite' }); }
}
