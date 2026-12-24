// (NOTES 451) Chapter 1, the fourth map: the Keep. Through the great doors of Thistlekeep and it is dark: something has put its arm
// through the whole of the king's house, from the throne to the front door, and shut out the light. As the horde goes down the arm is
// driven back, room by room, and the room it leaves is lit: chandeliers, hearths, windows (rules_ch1.js TheKeep). The Great Hall, the
// Grand Stair, the Long Gallery with the library and the armoury off it, the King's Stair, and the round Throne Hall under its dome,
// where the Hollow King is.
//
// Local frame: x east, y north. ROOM: each room's middle, half its width and depth, its floor, how high its walls go.
import { V, R } from './mapkit.js';
import { Terrain, Line, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as C from './props_castle.js';
import * as K_ from './props_keep.js';
import { toadstoolCluster } from './village_shapes.js';
import { crate, sack } from './village_props.js';
import { rubble } from './dest_props_abbey.js';
import { weaponRack, longTable, bench, chest } from './dest_props_hold.js';

export const Z0 = 100, Z1 = 430, Z2 = 760, Z3 = 1060;
// (NOTES 465) Room to run: every hall is a third wider and longer than it was first drawn. X, Y turn a place of the first drawing into
// where it is now: walls and flights of steps keep their measure, the floors between are let out. Everything below is given as it was
// drawn, and goes through them.
const KY = [[-8430, -11200], [-8300, -11070], [-3500, -5670], [-3360, -5530], [-3220, -5390], [-2820, -4290], [-1920, -3390], [-1220, -2090], [-320, -1190], [110, -190], [250, -50], [380, 80], [3320, 4280], [3450, 4410], [3560, 4520], [4340, 5300], [4430, 5390], [8630, 10860]], TR = 2800 / 2150;
export const Y = (y) => { if (y > 4430) return Math.max(5390, y <= 8630 ? 8060 + (y - 6480) * TR : 10860 + y - 8630); if (y <= KY[0][0]) return KY[0][1] + y - KY[0][0]; let i = 1; while (i < KY.length - 1 && y > KY[i][0]) i++; const a = KY[i - 1], b = KY[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); };
const KX = [[[0, 0], [2200, 3000]], [[0, 0], [2400, 3200]], [[0, 0], [1500, 2100], [1760, 2360], [3560, 4660]], [[0, 0], [760, 1000]], [[0, 0], [2150, 2800]]];
export const X = (x, y) => { const L = KX[y < -3360 ? 0 : y < 250 ? 1 : y <= 3450 ? 2 : y <= 4430 ? 3 : 4], u = Math.abs(x); let i = 1; while (i < L.length - 1 && u > L[i][0]) i++; const a = L[i - 1], b = L[i]; return Math.sign(x) * (u > L[L.length - 1][0] ? L[L.length - 1][1] + u - L[L.length - 1][0] : a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0])); };
const box = (x0, x1, y0, y1) => ({ x: (X(x0, (y0 + y1) / 2) + X(x1, (y0 + y1) / 2)) / 2, y: (Y(y0) + Y(y1)) / 2, hw: (X(x1, (y0 + y1) / 2) - X(x0, (y0 + y1) / 2)) / 2, hd: (Y(y1) - Y(y0)) / 2 });
export const ROOM = [
  { key: 'hall', name: 'the Great Hall', ...box(-2200, 2200, -8300, -3500), z: Z0, h: 1500 },
  { key: 'stair', name: 'the Grand Stair', ...box(-2400, 2400, -3220, 100), z: Z0, h: 2100 },
  { key: 'gall', name: 'the Long Gallery', ...box(-1500, 1500, 400, 3400), z: Z2, h: 1050 },
  { key: 'throne', name: 'the Throne Hall', x: 0, y: 8060, hw: 2800, hd: 2800, z: Z3, h: 1200 }];
export const LIBR = box(-3560, -1760, 600, 3200), ARMR = box(1760, 3560, 600, 3200), KS = { x: 0, y: (Y(3510) + Y(4430)) / 2, hw: 1000, hd: 480 };
export const WALLT = 260, DAIS = [0, Y(7650), 700];
// the ways from room to room: [x, y, width, how high the arch is, which way through the wall ('x' in a wall along x), the room it leads out of]
export const WAYS = [[0, -3360, 1240, 860, 'x', 0], [-1580, -3360, 640, 620, 'x', 0], [1580, -3360, 640, 620, 'x', 0], [0, 250, 1240, 820, 'x', 1], [0, 3450, 1100, 760, 'x', 2], [0, 4430, 1100, 760, 'x', 2]].map(([x, y, ...q]) => [X(x, y - 1), Y(y), ...q]);
const SIDE = [[-1630, 1100], [-1630, 2700], [1630, 1100], [1630, 2700]].map(([x, y]) => [X(x, y), Y(y)]);   // from the gallery into the library and the armoury
// where the lights are, room by room: chandeliers [x, y, above the floor], hearths [x, y, yaw], stands of candles, windows [x, y, yaw, sill, w, h, seed]
const LIGHT0 = [
  { chan: [[-620, -7500, 1040], [620, -6700, 1040], [-620, -5900, 1040], [620, -5100, 1040], [-620, -4300, 1040]], fire: [[-2196, -5900, 90], [2196, -5900, -90]], cand: [[-1180, -7860], [1180, -7860], [-1900, -3700], [1900, -3700]], win: [-7500, -6950, -4850, -4300].flatMap((y, i) => [[-2192, y, 90, 480, 260, 800, i], [2192, y, -90, 480, 260, 800, i + 1]]) },
  { chan: [[-1200, -1550, 1420], [1200, -1550, 1420], [0, -400, 1080]], fire: [], cand: [[-1960, -2980], [1960, -2980], [-1960, -120], [1960, -120]], win: [-2500, -1560, -620].flatMap((y, i) => [[-2392, y, 90, 900, 300, 900, i + 1], [2392, y, -90, 900, 300, 900, i + 2]]) },
  { chan: [[0, 1000, 760], [0, 1900, 760], [0, 2800, 760], [-2660, 1900, 600], [2660, 1900, 600]], fire: [[-3556, 1900, 90]], cand: [[-1250, 560], [1250, 560], [-1250, 3240], [1250, 3240], [-600, 3700], [600, 3700]], win: [1100, 2700].map((y, i) => [3552, y, -90, 420, 220, 520, i]) },
  { chan: [[-1000, 5900, 1160], [1000, 5900, 1160], [-1000, 7200, 1160], [1000, 7200, 1160]], fire: [], cand: [0.5, 1.05, 2.1, 2.65, 3.6, 4.2, 5.2, 5.8].map((a) => [Math.cos(a) * 1960, 6480 + Math.sin(a) * 1960]), win: [0.2, 0.75, 2.4, 2.95, 3.55, 4.05, 5.35, 5.88].map((a, i) => [Math.cos(a) * 2146, 6480 + Math.sin(a) * 2146, a * 57.2958 - 90, 420, 260, 760, i]) }];
export const LIGHT = LIGHT0.map((L) => ({ chan: L.chan.map(([x, y, z]) => [X(x, y), Y(y), z, y > 4430 ? 300 : Math.abs(x) > 2500 ? 170 : 260]), fire: L.fire.map(([x, y, a]) => [X(x, y), Y(y), a]), cand: L.cand.map(([x, y]) => [X(x, y), Y(y)]), win: L.win.map(([x, y, ...q]) => [X(x, y), Y(y), ...q]) }));
// the arm's own way through the house, from the hole behind the throne to the Great Hall: [x, y, height above the sea]
export const REACH = new Line([[0, 8330, 700], [0, 8330, 1050], [30, 8280, 1700], [-120, 7900, 2350], [-700, 7000, 2300], [-900, 6200, 2050], [-200, 5500, 1980], [500, 5000, 1720], [120, 4760, 1640], [0, 4430, 1580], [0, 3950, 1620], [0, 3450, 1260], [160, 3150, 1330], [820, 2650, 1530], [700, 1900, 1560], [-500, 1500, 1540], [-820, 1000, 1450], [-120, 520, 1220], [0, 250, 1200], [40, -60, 1230], [900, -500, 1650], [1500, -1200, 1800], [400, -1900, 1700], [-1100, -2100, 1500], [-1150, -2700, 1150], [-160, -3130, 640], [0, -3360, 560], [60, -3620, 620], [800, -4100, 1080], [1000, -4900, 1230], [200, -5450, 1240], [-900, -5800, 1220], [-1050, -6500, 1150], [-300, -7000, 1000], [250, -7350, 900]].map(([x, y, z]) => [X(x, y), Y(y), z]), 3);
{ let s = 0; const P = REACH.P; REACH.A = P.map((p, i) => (s += i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]) : 0)); REACH.L = s; }   // measured in three dimensions: it climbs as much as it crosses

const inR = (q, x, y, m = 0) => Math.abs(x - q.x) < q.hw + m && Math.abs(y - q.y) < q.hd + m;
export const roomAt = (x, y) => (y < Y(-3360) ? 0 : y < Y(250) ? 1 : y < Y(4430) ? 2 : 3);
export const HOLE = [0, Y(8330)], UP1 = Y(-2820), UP2 = Y(-1220), UP3 = Y(3560);   // the hole behind the throne; the feet of the three flights
function height(x, y) {
  if (y < UP1 - 180) return Z0; if (y < Y(120)) { const a = clamp((y - UP1) / 900, 0, 1), b = clamp((y - UP2) / 900, 0, 1); return Z0 + (Z1 - Z0) * a + (Z2 - Z1) * b; }
  if (y < UP3 - 60) return Z2; if (y < Y(4430)) return lerp(Z2, Z3, clamp((y - UP3) / 780, 0, 1));
  const d = Math.hypot(x - DAIS[0], y - DAIS[1]); return Z3 + 110 * clamp((DAIS[2] + 250 - d) / 280, 0, 1);
}
function paint(P) {
  const g = P.g, hex = (c) => '#' + c.toString(16).padStart(6, '0'), rect = (x0, y0, x1, y1, c) => { g.fillStyle = hex(c); g.fillRect(x0, y0, x1 - x0, y1 - y0); };
  P.all(0x4a443c);
  // the Great Hall and the stair: big flags, dressed darker down the aisles
  const H = ROOM[0], St = ROOM[1], Ga = ROOM[2], A = H.hw - 870;
  rect(-H.hw - 100, H.y - H.hd - 100, H.hw + 100, Y(-3300), 0x6a6254); P.flags(0, (Y(-8430) + Y(-3360)) / 2, 2 * H.hw + 100, 2 * H.hd + 200, { size: 200, cols: [0xb4aa94, 0xa69c86, 0xc0b6a0, 0x9c927e], grit: 0x6a6254, gone: 0 }); for (const s of [-1, 1]) for (let y = Y(-8300), j = 0; y < Y(-3400); y += 200, j++) for (let k = 0; k < 5; k++) { g.fillStyle = (k + j) % 2 ? 'rgba(120,60,46,0.5)' : 'rgba(60,54,48,0.35)'; g.fillRect(s * (A - 130 + k * 200) - (s < 0 ? 200 : 0), y, 200, 200); }
  rect(-St.hw - 100, Y(-3300), St.hw + 100, Y(200), 0x6a6254); P.flags(0, St.y, 2 * St.hw + 100, 2 * St.hd + 180, { size: 180, cols: [0xbcb29c, 0xaea48e, 0xc8bea8], grit: 0x746a5a, gone: 0 });
  // the gallery: squares of black and cream on the turn; the library boards; the armoury brick
  rect(-4800, Y(300), 4800, Y(3500), 0x3e382f); { const s = 190; g.save(); g.beginPath(); g.rect(-Ga.hw - 20, Y(370), 2 * Ga.hw + 40, Y(3450) - Y(370)); g.clip(); for (let j = -26; j < 28; j++) for (let i = -26; i < 28; i++) { const x = (i - j) * s * 0.707, y = Ga.y + (i + j) * s * 0.707; g.fillStyle = (i + j) % 2 ? P.pick(['#d8ceb4', '#cec4aa', '#e0d6bc']) : P.pick(['#4c4a52', '#44424a', '#54525a']); g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-s / 2 + 2, -s / 2 + 2, s - 4, s - 4); g.restore(); } g.restore(); }
  { const L = LIBR; for (let i = 0; i < Math.ceil(2 * L.hw / 46); i++) for (let k = 0; k < 9; k++) { g.fillStyle = P.pick(['#7a5636', '#6c4a2e', '#86603c', '#74502f']); g.fillRect(L.x - L.hw - 40 + i * 46, Y(400) + k * 460 + (i % 3) * 120, 43, 454); } for (const [r, c, a] of [[760, 0x7c2e2a, 1], [690, 0xc89a40, 1], [655, 0x8c342e, 1], [330, 0xb8863a, 0.8]]) P.blot(L.x, L.y, r, c, a, 0.8, 0, 0.02); }
  P.flags(ARMR.x, ARMR.y, 2 * ARMR.hw + 100, Y(3300) - Y(450), { size: 130, cols: [0x8e8274, 0x80756a, 0x9a8e80], grit: 0x4e463e, gone: 0 });
  rect(-1140, Y(3420), 1140, Y(4430) + 140, 0x6a6254); P.flags(0, KS.y, 2 * KS.hw + 80, 1150, { size: 160, cols: [0xbcb29c, 0xaea48e], grit: 0x6a6254, gone: 0 });
  // the Throne Hall: rings of stone, and the thistle's sun in the middle of them
  { const cx = 0, cy = ROOM[3].y; g.fillStyle = '#5a5246'; g.beginPath(); g.arc(cx, cy, 3050, 0, 7); g.fill(); for (let r = 2880; r > 130; r -= 150) { const n = Math.max(8, Math.round(6.283 * r / 210)); for (let i = 0; i < n; i++) { const a0 = (i + (r / 150 % 2 < 1 ? 0.5 : 0)) / n * 6.283, a1 = a0 + 6.283 / n - 5 / r, red = Math.abs(r - 1980) < 80 || Math.abs(r - 1080) < 80; g.fillStyle = red ? P.pick(['#8a3a2e', '#7c3228', '#964236']) : P.pick(['#c0b69e', '#b0a68e', '#ccc2aa', '#a89e88']); g.beginPath(); g.arc(cx, cy, r - 4, a0, a1); g.arc(cx, cy, r - 146, a1, a0, true); g.closePath(); g.fill(); } } for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, w = 0.1; g.fillStyle = i % 2 ? '#d8a83e' : '#2f7a74'; g.beginPath(); g.moveTo(cx + Math.cos(a - w) * 190, cy + Math.sin(a - w) * 190); g.lineTo(cx + Math.cos(a) * (i % 2 ? 690 : 560), cy + Math.sin(a) * (i % 2 ? 690 : 560)); g.lineTo(cx + Math.cos(a + w) * 190, cy + Math.sin(a + w) * 190); g.fill(); } P.blot(cx, cy, 200, 0xb23a2c, 1, 1, 0, 0.01); P.blot(cx, cy, 150, 0xe0b04a, 1, 1, 0, 0.01); }
  // the red carpet, from the doors to the throne, worn and torn where the arm has dragged over it
  const carpet = (L, w) => { P.stroke(L, w + 60, 0xc8963a, 1); P.stroke(L, w + 26, 0x7a2620, 1); P.stroke(L, w, 0xa83428, 1); for (const o of [-1, 1]) P.stroke(L, 14, 0xd8a848, 1, { off: o * (w / 2 - 44) }); for (let s = 90; s < L.L; s += 260) { const [x, y] = L.at(s); g.fillStyle = 'rgba(216,168,72,0.85)'; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-34, -34, 68, 68); g.fillStyle = '#7a2620'; g.fillRect(-20, -20, 40, 40); g.restore(); } };
  carpet(new Line([[0, Y(-8300)], [0, UP1]], 0), 520); carpet(new Line([[0, Y(-1920)], [0, UP2]], 0), 520); carpet(new Line([[0, Y(-320)], [0, UP3]], 0), 520); carpet(new Line([[0, Y(4340)], [0, Y(7700)]], 0), 520);
  P.blots(80, 20, 90, [0x7e7462, 0x6e6454], 0.85, (x, y) => Math.abs(x) < 330 && nz(x, y, 700, 5) > 0.1, [-330, Y(-8000), 330, Y(7400)]);
  // where it has lain: the floor dark, mould along the edges of it
  { const L = REACH; for (let s = 400; s < L.L; s += 130) { const [x, y] = L.at(s); if (nz(x, y, 800, 9) > 0.35) continue; P.blot(x, y, P.rr(120, 260), 0x3a2e28, 0.16, 0.8, P.rr(0, 3), 0.4); } } P.blot(HOLE[0], HOLE[1], 640, 0x2c2420, 0.9); P.blots(190, 30, 130, [0x5a5a3a, 0x4a4a34], 0.35, (x, y) => ROOM.some((q) => inR(q, x, y) && !inR(q, x, y, -420)), [-3200, Y(-8300), 3200, Y(8600)]);
}

export function buildKeep(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 500, height, paint, rock: 0x9c9284, rock2: 0x7c7468, px: 10 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 401), { scatter, rr, rnd, pick, open, h } = K, th = ROOM[3];
  // as drawn, put where it is now
  const S = (p, x, y, ...a) => K.S(p, X(x, y), Y(y), ...a), put = (p, x, y, ...a) => K.put(p, X(x, y), Y(y), ...a), body = (x, y, ...a) => K.body(X(x, y), Y(y), ...a), round = (x, y, ...a) => K.round(X(x, y), Y(y), ...a);
  const inside = (x, y) => inR(ROOM[0], x, y) || inR(ROOM[1], x, y) || inR(ROOM[2], x, y) || inR(LIBR, x, y) || inR(ARMR, x, y) || inR(KS, x, y) || Math.hypot(x - th.x, y - th.y) < 2710 || WAYS.some(([a, b, w]) => Math.abs(x - a) < w / 2 && Math.abs(y - b) < 240) || SIDE.some(([a, b]) => Math.abs(x - a) < 240 && Math.abs(y - b) < 430);
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!inside(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- walls: a run along x or y with ways cut through it. cuts: [middle, width, arch height]; a wall over each way, and the arch round it
  let wn = 0; const run = (ax, at0, a0, b0, z, H, cuts = [], faces = 0, piers = 1) => { const mx = ax === 'x' ? at0 - (at0 === -8430 || at0 === 4430 ? 0 : 1) : (a0 + b0) / 2, at = ax === 'x' ? Y(at0) : X(at0, mx), a = ax === 'x' ? X(a0, at0 === -3360 ? -3300 : mx) : Y(a0), b = ax === 'x' ? X(b0, at0 === -3360 ? -3300 : mx) : Y(b0); const G = (u, l, z0, hh, shape_) => { const x = ax === 'x' ? u : at, y = ax === 'x' ? at : u; if (shape_) K.put(shape_, x, y, z0, ax === 'x' ? 0 : 90, 1); M.Solid(V(x, y, z0 + hh / 2), ax === 'x' ? V(l, WALLT, hh) : V(WALLT, l, hh), false); };
    let u = a; const L = cuts.slice().sort((p, q) => p[0] - q[0]); for (const [m, w, ah] of [...L, [b + 1e6, 0, 0]]) { const e = Math.min(b, m - w / 2 - 130); if (e - u > 30) { const n = Math.max(1, Math.round((e - u) / 1700)); for (let i = 0; i < n; i++) { const l = (e - u) / n; G(u + (i + 0.5) * l, l, z - 20, H + 20, K_.hallWall(Math.round(l), H, WALLT, (wn++ % 5) + 1, piers, faces)); } } if (m > 1e5) break;
      const x = ax === 'x' ? m : at, y = ax === 'x' ? at : m; K.put(C.archWall(w + 260, H, WALLT + 24, w, ah, 3 + (wn % 4), true, false), x, y, z - 8, ax === 'x' ? 0 : 90, 1); G(m, w, z + ah - 30, H - ah + 30, null); for (const s of [-1, 1]) G(m + s * (w / 2 + 65), 130, z - 20, H + 20, null); u = m + w / 2 + 130; } };
  const H0 = ROOM[0], St = ROOM[1], Ga = ROOM[2];
  // the Great Hall
  run('x', -8430, -2330, 2330, Z0, 1500, [[0, 1000, 820]], 1); for (const s of [-1, 1]) run('y', s * 2330, -8300, -3490, Z0, 1500, [], s); run('x', -3360, -2530, 2530, Z0, 2100, WAYS.slice(0, 3).map((q) => [q[0], q[2], q[3]]));
  // the Grand Stair
  for (const s of [-1, 1]) run('y', s * 2530, -3230, 120, Z0, 2760, [], s); run('x', 250, -2530, 2530, Z2, 1440, [[0, WAYS[3][2], WAYS[3][3]]]);
  // the Long Gallery, the library, the armoury
  for (const s of [-1, 1]) { run('y', s * 1630, 380, 3320, Z2, 1050, SIDE.filter((q) => Math.sign(q[0]) === s).map((q) => [q[1], 900, 640])); run('y', s * 3690, 470, 3330, Z2, 860, [], s); run('x', 470, s < 0 ? -3560 : 1760, s < 0 ? -1760 : 3560, Z2, 860, [], 1); run('x', 3330, s < 0 ? -3560 : 1760, s < 0 ? -1760 : 3560, Z2, 860, [], -1); }
  run('x', 3450, -1760, 1760, Z2, 1360, [[0, WAYS[4][2], WAYS[4][3]]]); for (const s of [-1, 1]) run('y', s * 890, 3580, 4300, Z2, 1360, [], s, 0); run('x', 4430, -1020, 1020, Z3, 1200, [[0, WAYS[5][2], WAYS[5][3]]], 0, 0);
  // the Throne Hall, round: twenty lengths of wall, the way in at the south left open
  { const n = 24, R1 = 2810 + 130; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + 0.5) / n * 6.28318, l = 2 * R1 * Math.tan(Math.PI / n) + 26; if (i === 0 || i === n - 1) continue; const x = th.x + Math.cos(a) * R1, y = th.y + Math.sin(a) * R1, yaw = a * 57.2958 + 90; K.put(K_.hallWall(Math.round(l), 1200, WALLT, (i % 5) + 1, 0, 1), x, y, Z3, yaw, 1); M.Solid(V(x, y, Z3 + 600), V(l, WALLT, 1240), false, yaw); { const b = a - Math.PI / n, X_ = th.x + Math.cos(b) * 2780, Y_ = th.y + Math.sin(b) * 2780; if (i > 1) K.put(K_.keepColumn(1240, 60, 1), X_, Y_, Z3 - 4, b * 57.2958, 1); } } }
  // ---- what is overhead
  const Hh = ROOM[0], Hs = ROOM[1], Hg = ROOM[2]; K.put(K_.hallRoof('hall', -Hh.hw, Hh.hw, Y(-8300), Y(-3490), Z0 + 1500, Z0 + 2600, 7), 0, 0, 0); K.put(K_.barrel('stair', -Hs.hw, Hs.hw, Y(-3230), Y(120), Z0 + 2100, 1100, 7), 0, 0, 0); K.put(K_.barrel('gall', -Hg.hw, Hg.hw, Y(380), Y(3320), Z2 + 1050, 720, 7, 0x8a94a4), 0, 0, 0); K.put(K_.beamCeil('lib', X(-3680, 1900), X(-1640, 1900), Y(480), Y(3320), Z2 + 846), 0, 0, 0); K.put(K_.beamCeil('arm', X(1640, 1900), X(3680, 1900), Y(480), Y(3320), Z2 + 846), 0, 0, 0); K.put(K_.barrel('ks', -KS.hw, KS.hw, Y(3580), Y(4300), Z2 + 980, 380, 2), 0, 0, 0); K.put(K_.throneDome(2820, 1200, 1800), th.x, th.y, Z3);
  const lid = (q, z, m = 300) => M.Blocker(V(q.x, q.y, z), V(2 * q.hw + m, 2 * q.hd + m, 60)); lid(Hh, Z0 + 2100); lid(Hs, Z0 + 2820); lid(Hg, Z2 + 1500); lid(LIBR, Z2 + 850, 260); lid(ARMR, Z2 + 850, 260); lid(KS, Z2 + 1260); lid(th, Z3 + 2500);

  // ---- the stairs: treads over the slope, the carpet up the middle, balustrades down either side of the flights
  for (const [y, z] of [[-2820, Z0], [-1220, Z1]]) { put(K_.treads(2 * Hs.hw, 900, 330), 0, y, z - 2, 0, 1); put(K_.runner(560, 900, 330), 0, y, z - 1, 0, 1); } put(K_.treads(2 * KS.hw, 780, 300), 0, 3560, Z2 - 2, 0, 1); put(K_.runner(560, 780, 300), 0, 3560, Z2 - 1, 0, 1);
  for (const s of [-1, 1]) { const X = s * 2060; put(C.kingStatue(1, s > 0 ? 1 : 2), X, -1570, Z1, s > 0 ? 180 : 0, 1.7); round(X, -1570, 180, 620); for (const [y, z] of [[-2980, Z0], [-170, Z2]]) { put(K_.armour(s > 0 ? 1 : 2), s * 1500, y, z, -90, 1.35); round(s * 1500, y, 80, 330); } put(C.wallBanner(320, 980, s > 0 ? C.CC.cloth : C.CC.teal, 3), s * 2392, -2030, Z0 + 1980, s > 0 ? 180 : 0, 1); put(C.wallBanner(320, 980, s > 0 ? C.CC.teal : C.CC.cloth, 4), s * 2392, -1090, Z0 + 1980, s > 0 ? 180 : 0, 1); }

  // great hangings on the end walls
  for (const s of [-1, 1]) { put(C.wallBanner(420, 1150, s > 0 ? C.CC.teal : C.CC.cloth, 5), s * 780, -3222, Z0 + 2080, 90, 1); put(C.wallBanner(420, 900, s > 0 ? C.CC.cloth : C.CC.teal, 6), s * 1180, 112, Z2 + 1330, -90, 1); put(C.wallBanner(360, 900, s > 0 ? C.CC.cloth : C.CC.teal, 8), s * 900, -8292, Z0 + 1420, 90, 1); put(C.wallBanner(340, 620, s > 0 ? C.CC.teal : C.CC.cloth, 9), s * 900, -3498, Z0 + 1440, -90, 1); }
  // ---- the Great Hall: two rows of columns, banners between them, the tables where they were pushed when it came in
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -7850 + i * 780; put(K_.keepColumn(1500, 88), s * 1290, y, Z0, 0, 1); round(s * 1290, y, 128, 1500); if (i < 5) put(C.wallBanner(230, 620, (i + (s > 0 ? 1 : 0)) % 2 ? C.CC.cloth : C.CC.teal, i + 2), s * 1290, y + 390, Z0 + 1440, s > 0 ? 180 : 0, 1); }
  for (const [x, y, a, tip] of [[-1985, -7050, 90, 0], [1985, -7100, 88, 0], [-1980, -4750, 87, 0], [1985, -4700, 92, 0], [-620, -7350, 24, 1], [700, -4560, -30, 1]]) { const L = 760; if (tip) { put(longTable(L, 0, 1), x, y, Z0 + 66, 0, 1, R(0, a, 84)); body(x, y, L, 90, 170, a); } else { S(longTable(L, 1, (Math.abs(x) % 3) + 1), x, y, a); body(x, y, L, 150, 90, a); for (const e of [-1, 1]) { const b = a / 57.2958; K.S(bench(640), X(x, y) - Math.sin(b) * e * 125, Y(y) + Math.cos(b) * e * 125, a); } } }
  for (const [x, y, k] of [[-1180, -3760, 0], [1180, -3760, 1], [-1250, -8180, 2], [1250, -8180, 3]]) { S(K_.armour(k), x, y, y < -6000 ? 90 : -90, 1.2); round(x, y, 74, 300); } { put(C.doorLeaf(500, 800), -500, -8330, Z0, 0, 1); put(C.doorLeaf(500, 800), 500, -8330, Z0, 180, 1); M.Solid(V(0, Y(-8350), Z0 + 400), V(1000, 80, 820), false); }
  scatter(9, [-1400, Y(-7000), 1400, Y(-3900)], 900, (x, y) => Math.abs(x) > 330 && open(x, y, 150), (x, y, i) => K.S(i % 2 ? rubble(90, 1 + i % 2) : K_.bookPile(1 + i % 3), x, y, rr(0, 360)));

  // ---- the gallery: kings in frames, armour on parade; the library; the armoury
  for (const [x, y, k] of [[-640, 1130, 1], [640, 1130, 2], [-640, 2650, 3], [640, 2650, 0]]) { K.put(K_.plinth(130, 70), X(x, y), Y(y), Z2, 0, 1); K.put(K_.armour(k), X(x, y), Y(y), Z2 + 70, x < 0 ? 0 : 180, 1.25); round(x, y, 138, 380); }
  for (const s of [-1, 1]) { [[620, 1], [1900, 2], [3130, 3]].forEach(([y], i) => { const p = K_.portrait(300, 390, i * 2 + (s > 0 ? 2 : 1)); put(p, s * 1496, y, Z2 + 330, s > 0 ? -90 : 90, 1); }); for (const y of [560, 1900, 3240]) for (const e of y === 1900 ? [-330, 330] : [0]) { if (y !== 1900) continue; S(K_.armour(e > 0 ? 1 : 3), s * 1380, y + e, s > 0 ? 180 : 0, 1.15); round(s * 1380, y + e, 74, 280); } }
  for (const [x, y, a, sd] of [[-3530, 740, 90, 1], [-3530, 1050, 90, 2], [-3530, 1360, 90, 6], [-3530, 2440, 90, 3], [-3530, 2750, 90, 4], [-3530, 3060, 90, 7], [-3300, 620, 180, 5], [-2950, 620, 180, 6], [-2600, 620, 180, 7], [-2250, 620, 180, 1], [-3300, 3180, 0, 2], [-2950, 3180, 0, 3], [-2600, 3180, 0, 5], [-2250, 3180, 0, 4]]) { put(K_.bookcase(430, 620, sd), x, y, Z2, a === 90 ? -90 + 180 : a === 180 ? 180 : 0, 1); body(x, y, a === 90 ? 90 : 430, a === 90 ? 430 : 90, 620); }
  S(K_.bookcase(430, 620, 8), -2520, 1330, 24, 1, 0); body(-2520, 1310, 430, 80, 620, 24); for (const [x, y, i] of [[-2960, 2250, 1], [-2300, 2300, 2], [-3100, 1500, 3], [-2150, 1750, 1], [-2700, 2700, 2]]) S(K_.bookPile(i), x, y, i * 50);
  S(longTable(560, 0, 2), -2860, 1930, 80); body(-2860, 1930, 560, 150, 90, 80);
  for (const [x, y, a] of [[3440, 900, 90], [3440, 1900, 90], [3440, 2900, 90], [2300, 700, 0], [3000, 700, 0], [2300, 3110, 180], [3000, 3110, 180]]) { S(weaponRack(400, 1), x, y, a); body(x, y, 400, 60, 150, a); } for (const [x, y, k] of [[2120, 1560, 0], [2120, 2240, 2], [3140, 1560, 1], [3140, 2240, 3]]) { S(K_.armour(k), x, y, x < 2600 ? 0 : 180, 1.1); round(x, y, 72, 280); } S(chest(1, 1, 1), 2660, 1900, 90); body(2660, 1900, 90, 160, 90);
  for (const [x, y] of [[3380, 2480], [3300, 2560], [3380, 1380], [1900, 3080], [1980, 2990]]) { S(crate(80, 1), x, y, rr(0, 90)); body(x, y, 84, 84, 80); }

  // ---- the throne, on its dais, split; what came up behind it; the round window over it
  K.put(K_.daisSteps(DAIS[2]), DAIS[0], DAIS[1], Z3, 0, 1); K.put(K_.highThrone(), DAIS[0], DAIS[1] + 210, Z3 + 108, 0, 1.25); K.round(DAIS[0], DAIS[1] + 210, 150, 900); K.S(K_.floorBurst(330), ...HOLE, 0, 1, 0); K.body(...HOLE, 640, 420, 160); put(K_.roseFrame(620), 0, 8560, Z3 + 1500, 0, 1);
  for (const s of [-1, 1]) { K.put(C.wallBanner(300, 900, C.CC.cloth, 7), th.x + s * 1276, th.y + 2480, Z3 + 1120, -90 + s * -27, 1); }
  scatter(12, [-2300, Y(4900), 2300, Y(7900)], 700, (x, y) => { const d = Math.hypot(x, y - th.y); return d > 1700 && d < 2500 && Math.abs(x) > 400 && open(x, y, 120); }, (x, y, i) => K.S(rubble(i % 3 ? 90 : 130, 1 + i % 2), x, y, rr(0, 360)));

  // ---- lights that are not lit yet: the things themselves (their flames are the rule's)
  for (const L of LIGHT) { for (const [x, y, z, w] of L.chan) { const g = h(x, y), top = roofOver(x, y); K.put(K_.chandelier(w, Math.round((top - g - z + 60) / 40) * 40), x, y, g + z, x + y, 1); } for (const [x, y, a] of L.fire) { K.put(K_.hearthPiece(760), x, y, h(x, y), a, 1); K.body(x + (x < 0 ? 100 : -100), y, 240, 780, 560); } for (const [x, y] of L.cand) { K.S(K_.candelabrum(), x, y, y * 0.7); K.round(x, y, 34, 240); } for (const [x, y, a, z, w, hh, sd] of L.win) { void sd; K.put(K_.lancet(w, hh, 1), x, y, floorOf(x, y) + z, a, 1); } }
  // the Blight, in the corners
  scatter(60, [-4600, Y(-8200), 4600, Y(8500)], 380, (x, y) => inside(x, y) && open(x, y, 60) && !open(x, y, 260), (x, y, i) => K.S(toadstoolCluster(pick([1, 1.5, 2.2]), 0xc8442e, 1 + i % 3), x, y, rr(0, 360))); void sack; void rnd; void H0; void St; void Ga;

  const at = (x, y) => [X(x, y), Y(y)], spots = { spawn: at(0, -7850), yaw: Math.PI, exit: at(0, 5250), textYaw: -90, box: at(-1500, 5700), bench: at(1500, 5700), benchYaw: 180, chest: at(-1500, 5700), chestYaw: 0, ammo: at(-820, -7950), ammoYaw: 60 };
  return { terrain: T, spots, noSector: true, keep: [[...at(0, -3360), 500], [...at(0, 250), 500], [...at(0, 3450), 400], [...at(0, 4430), 400]], bossAt: [0, th.y], turf: { flowers: 0, tall: 0 } };
}
export const floorOf = (x, y) => (y < Y(120) ? Z0 : y < Y(3500) ? Z2 : Z3);
// how high the roof is over a place
export function roofOver(x, y) { if (y < Y(-3360)) return Z0 + 2600 - 1100 * Math.abs(x) / ROOM[0].hw - 60; if (y < Y(250)) return Z0 + 2100 + 1100 * Math.sqrt(Math.max(0, 1 - (x / ROOM[1].hw) ** 2)) - 40; if (y < Y(3450)) return Math.abs(x) > X(1640, 1900) ? Z2 + 860 - 60 : Z2 + 1050 + 720 * Math.sqrt(Math.max(0, 1 - (x / ROOM[2].hw) ** 2)) - 30; const r = Math.hypot(x, y - ROOM[3].y) / 2820; return Z3 + 1200 + 1800 * Math.sqrt(Math.max(0, 1 - r * r)) - 40; }
