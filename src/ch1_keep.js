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
export const ROOM = [
  { key: 'hall', name: 'the Great Hall', x: 0, y: -5900, hw: 2200, hd: 2400, z: Z0, h: 1500 },
  { key: 'stair', name: 'the Grand Stair', x: 0, y: -1560, hw: 2400, hd: 1660, z: Z0, h: 2100 },
  { key: 'gall', name: 'the Long Gallery', x: 0, y: 1900, hw: 1500, hd: 1500, z: Z2, h: 1050 },
  { key: 'throne', name: 'the Throne Hall', x: 0, y: 6480, hw: 2150, hd: 2150, z: Z3, h: 1200 }];
export const LIBR = { x: -2660, y: 1900, hw: 900, hd: 1300 }, ARMR = { x: 2660, y: 1900, hw: 900, hd: 1300 }, KS = { x: 0, y: 3990, hw: 760, hd: 480 };
export const WALLT = 260, DAIS = [0, 7650, 620];
// the ways from room to room: [x, y, width, how high the arch is, which way through the wall ('x' in a wall along x), the room it leads out of]
export const WAYS = [[0, -3360, 1240, 860, 'x', 0], [-1580, -3360, 640, 620, 'x', 0], [1580, -3360, 640, 620, 'x', 0], [0, 250, 1240, 820, 'x', 1], [0, 3450, 1100, 760, 'x', 2], [0, 4430, 1100, 760, 'x', 2]];
const SIDE = [[-1630, 1100], [-1630, 2700], [1630, 1100], [1630, 2700]];   // from the gallery into the library and the armoury
// where the lights are, room by room: chandeliers [x, y, above the floor], hearths [x, y, yaw], stands of candles, windows [x, y, yaw, sill, w, h, seed]
export const LIGHT = [
  { chan: [[0, -7500, 1010], [0, -6400, 1010], [0, -5300, 1010], [0, -4200, 1010]], fire: [[-2196, -5900, 90], [2196, -5900, -90]], cand: [[-1180, -7860], [1180, -7860], [-1900, -3700], [1900, -3700]], win: [-7500, -6950, -4850, -4300].flatMap((y, i) => [[-2192, y, 90, 480, 260, 800, i], [2192, y, -90, 480, 260, 800, i + 1]]) },
  { chan: [[-1200, -1550, 1420], [1200, -1550, 1420], [0, -400, 1080]], fire: [], cand: [[-1960, -2980], [1960, -2980], [-1960, -120], [1960, -120]], win: [-2500, -1560, -620].flatMap((y, i) => [[-2392, y, 90, 900, 300, 900, i + 1], [2392, y, -90, 900, 300, 900, i + 2]]) },
  { chan: [[0, 1000, 760], [0, 1900, 760], [0, 2800, 760], [-2660, 1900, 600], [2660, 1900, 600]], fire: [[-3556, 1900, 90]], cand: [[-1250, 560], [1250, 560], [-1250, 3240], [1250, 3240], [-600, 3700], [600, 3700]], win: [1100, 2700].map((y, i) => [3552, y, -90, 420, 220, 520, i]) },
  { chan: [[-1000, 5900, 1160], [1000, 5900, 1160], [-1000, 7200, 1160], [1000, 7200, 1160]], fire: [], cand: [0.5, 1.05, 2.1, 2.65, 3.6, 4.2, 5.2, 5.8].map((a) => [Math.cos(a) * 1960, 6480 + Math.sin(a) * 1960]), win: [0.2, 0.75, 2.4, 2.95, 3.55, 4.05, 5.35, 5.88].map((a, i) => [Math.cos(a) * 2146, 6480 + Math.sin(a) * 2146, a * 57.2958 - 90, 420, 260, 760, i]) }];
// the arm's own way through the house, from the hole behind the throne to the Great Hall: [x, y, height above the sea]
export const REACH = new Line([[0, 8330, 700], [0, 8330, 1050], [30, 8280, 1700], [-120, 7900, 2350], [-700, 7000, 2300], [-900, 6200, 2050], [-200, 5500, 1980], [500, 5000, 1720], [120, 4760, 1640], [0, 4430, 1580], [0, 3950, 1620], [0, 3450, 1260], [160, 3150, 1330], [820, 2650, 1530], [700, 1900, 1560], [-500, 1500, 1540], [-820, 1000, 1450], [-120, 520, 1220], [0, 250, 1200], [40, -60, 1230], [900, -500, 1650], [1500, -1200, 1800], [400, -1900, 1700], [-1100, -2100, 1500], [-1150, -2700, 1150], [-160, -3130, 640], [0, -3360, 560], [60, -3620, 620], [800, -4100, 1080], [1000, -4900, 1230], [200, -5450, 1240], [-900, -5800, 1220], [-1050, -6500, 1150], [-300, -7000, 1000], [250, -7350, 900]], 3);
{ let s = 0; const P = REACH.P; REACH.A = P.map((p, i) => (s += i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]) : 0)); REACH.L = s; }   // measured in three dimensions: it climbs as much as it crosses

const inR = (q, x, y, m = 0) => Math.abs(x - q.x) < q.hw + m && Math.abs(y - q.y) < q.hd + m;
export const roomAt = (x, y) => (y < -3360 ? 0 : y < 250 ? 1 : y < 4430 ? 2 : 3);
function height(x, y) {
  if (y < -3000) return Z0; if (y < 120) { const a = clamp((y + 2820) / 900, 0, 1), b = clamp((y + 1220) / 900, 0, 1); return Z0 + (Z1 - Z0) * a + (Z2 - Z1) * b; }
  if (y < 3500) return Z2; if (y < 4430) return lerp(Z2, Z3, clamp((y - 3560) / 780, 0, 1));
  const d = Math.hypot(x - DAIS[0], y - DAIS[1]); return Z3 + 110 * (1 - sst(DAIS[2] - 60, DAIS[2] + 240, d));
}
function paint(P) {
  const g = P.g, hex = (c) => '#' + c.toString(16).padStart(6, '0'), rect = (x0, y0, x1, y1, c) => { g.fillStyle = hex(c); g.fillRect(x0, y0, x1 - x0, y1 - y0); };
  P.all(0x4a443c);
  // the Great Hall and the stair: big flags, dressed darker down the aisles
  rect(-2300, -8400, 2300, -3300, 0x6a6254); P.flags(0, -5850, 4500, 5000, { size: 200, cols: [0xb4aa94, 0xa69c86, 0xc0b6a0, 0x9c927e], grit: 0x6a6254, gone: 0 }); for (const s of [-1, 1]) for (let y = -8300; y < -3400; y += 200) for (let k = 0; k < 4; k++) { g.fillStyle = (k + y / 200) % 2 ? 'rgba(120,60,46,0.5)' : 'rgba(60,54,48,0.35)'; g.fillRect(s * (1330 + k * 200) - (s < 0 ? 200 : 0), y, 200, 200); }
  rect(-2500, -3300, 2500, 200, 0x6a6254); P.flags(0, -1550, 4900, 3500, { size: 180, cols: [0xbcb29c, 0xaea48e, 0xc8bea8], grit: 0x746a5a, gone: 0 });
  // the gallery: squares of black and cream on the turn; the library boards; the armoury brick
  rect(-3700, 300, 3700, 3500, 0x3e382f); { const s = 170; g.save(); g.beginPath(); g.rect(-1520, 370, 3040, 3080); g.clip(); for (let j = -20; j < 24; j++) for (let i = -20; i < 24; i++) { const x = (i - j) * s * 0.707, y = 1900 + (i + j) * s * 0.707; g.fillStyle = (i + j) % 2 ? P.pick(['#d8ceb4', '#cec4aa', '#e0d6bc']) : P.pick(['#4c4a52', '#44424a', '#54525a']); g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-s / 2 + 2, -s / 2 + 2, s - 4, s - 4); g.restore(); } g.restore(); }
  for (let i = 0; i < 40; i++) for (let k = 0; k < 6; k++) { g.fillStyle = P.pick(['#7a5636', '#6c4a2e', '#86603c', '#74502f']); g.fillRect(-3600 + i * 46, 560 + k * 460 + (i % 3) * 120, 43, 454); } P.blot(-2660, 1900, 620, 0x7c2e2a, 1, 0.8, 0, 0.02); P.blot(-2660, 1900, 560, 0xc89a40, 1, 0.8, 0, 0.02); P.blot(-2660, 1900, 530, 0x8c342e, 1, 0.8, 0, 0.02); P.blot(-2660, 1900, 260, 0xb8863a, 0.8, 0.8, 0, 0.05);
  P.flags(2660, 1900, 1900, 2700, { size: 130, cols: [0x8e8274, 0x80756a, 0x9a8e80], grit: 0x4e463e, gone: 0 });
  rect(-900, 3420, 900, 4560, 0x6a6254); P.flags(0, 3990, 1600, 1100, { size: 160, cols: [0xbcb29c, 0xaea48e], grit: 0x6a6254, gone: 0 });
  // the Throne Hall: rings of stone, and the thistle's sun in the middle of them
  { const cx = 0, cy = 6480; g.fillStyle = '#5a5246'; g.beginPath(); g.arc(cx, cy, 2400, 0, 7); g.fill(); for (let r = 2280; r > 130; r -= 150) { const n = Math.max(8, Math.round(6.283 * r / 210)); for (let i = 0; i < n; i++) { const a0 = (i + (r / 150 % 2 < 1 ? 0.5 : 0)) / n * 6.283, a1 = a0 + 6.283 / n - 5 / r, red = Math.abs(r - 1530) < 80 || Math.abs(r - 780) < 80; g.fillStyle = red ? P.pick(['#8a3a2e', '#7c3228', '#964236']) : P.pick(['#c0b69e', '#b0a68e', '#ccc2aa', '#a89e88']); g.beginPath(); g.arc(cx, cy, r - 4, a0, a1); g.arc(cx, cy, r - 146, a1, a0, true); g.closePath(); g.fill(); } } for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, w = 0.1; g.fillStyle = i % 2 ? '#d8a83e' : '#2f7a74'; g.beginPath(); g.moveTo(cx + Math.cos(a - w) * 190, cy + Math.sin(a - w) * 190); g.lineTo(cx + Math.cos(a) * (i % 2 ? 690 : 560), cy + Math.sin(a) * (i % 2 ? 690 : 560)); g.lineTo(cx + Math.cos(a + w) * 190, cy + Math.sin(a + w) * 190); g.fill(); } P.blot(cx, cy, 200, 0xb23a2c, 1, 1, 0, 0.01); P.blot(cx, cy, 150, 0xe0b04a, 1, 1, 0, 0.01); }
  // the red carpet, from the doors to the throne, worn and torn where the arm has dragged over it
  const carpet = (L, w) => { P.stroke(L, w + 60, 0xc8963a, 1); P.stroke(L, w + 26, 0x7a2620, 1); P.stroke(L, w, 0xa83428, 1); for (const o of [-1, 1]) P.stroke(L, 14, 0xd8a848, 1, { off: o * (w / 2 - 44) }); for (let s = 90; s < L.L; s += 260) { const [x, y] = L.at(s); g.fillStyle = 'rgba(216,168,72,0.85)'; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-34, -34, 68, 68); g.fillStyle = '#7a2620'; g.fillRect(-20, -20, 40, 40); g.restore(); } };
  carpet(new Line([[0, -8300], [0, -2820]], 0), 520); carpet(new Line([[0, -1920], [0, -1220]], 0), 520); carpet(new Line([[0, -320], [0, 3560]], 0), 520); carpet(new Line([[0, 4340], [0, 7700]], 0), 520);
  P.blots(60, 20, 90, [0x7e7462, 0x6e6454], 0.85, (x, y) => Math.abs(x) < 330 && nz(x, y, 700, 5) > 0.1, [-330, -8000, 330, 7400]);
  // where it has lain: the floor dark, mould along the edges of it
  { const L = REACH; for (let s = 400; s < L.L; s += 130) { const [x, y] = L.at(s); if (nz(x, y, 800, 9) > 0.35) continue; P.blot(x, y, P.rr(120, 260), 0x3a2e28, 0.16, 0.8, P.rr(0, 3), 0.4); } } P.blot(0, 8330, 640, 0x2c2420, 0.9); P.blots(120, 30, 130, [0x5a5a3a, 0x4a4a34], 0.35, (x, y) => ROOM.some((q) => inR(q, x, y) && !inR(q, x, y, -420)), [-2400, -8300, 2400, 8600]);
}

export function buildKeep(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 500, height, paint, rock: 0x9c9284, rock2: 0x7c7468, px: 8.4 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 401), { S, put, body, round, scatter, rr, rnd, pick, open, h } = K, th = ROOM[3];
  const inside = (x, y) => inR(ROOM[0], x, y) || inR(ROOM[1], x, y) || inR(ROOM[2], x, y) || inR(LIBR, x, y) || inR(ARMR, x, y) || inR(KS, x, y) || Math.hypot(x - th.x, y - th.y) < 2060 || WAYS.some(([a, b, w]) => Math.abs(x - a) < w / 2 && Math.abs(y - b) < 240) || SIDE.some(([a, b]) => Math.abs(x - a) < 240 && Math.abs(y - b) < 430);
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!inside(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- walls: a run along x or y with ways cut through it. cuts: [middle, width, arch height]; a wall over each way, and the arch round it
  let wn = 0; const run = (ax, at, a, b, z, H, cuts = [], faces = 0, piers = 1) => { const G = (u, l, z0, hh, shape_) => { const x = ax === 'x' ? u : at, y = ax === 'x' ? at : u; if (shape_) put(shape_, x, y, z0, ax === 'x' ? 0 : 90, 1); M.Solid(V(x, y, z0 + hh / 2), ax === 'x' ? V(l, WALLT, hh) : V(WALLT, l, hh), false); };
    let u = a; const L = cuts.slice().sort((p, q) => p[0] - q[0]); for (const [m, w, ah] of [...L, [b + 1e6, 0, 0]]) { const e = Math.min(b, m - w / 2 - 130); if (e - u > 30) { const n = Math.max(1, Math.round((e - u) / 1700)); for (let i = 0; i < n; i++) { const l = (e - u) / n; G(u + (i + 0.5) * l, l, z - 20, H + 20, K_.hallWall(Math.round(l), H, WALLT, (wn++ % 5) + 1, piers, faces)); } } if (m > 1e5) break;
      const x = ax === 'x' ? m : at, y = ax === 'x' ? at : m; put(C.archWall(w + 260, H, WALLT + 24, w, ah, 3 + (wn % 4), true, false), x, y, z - 8, ax === 'x' ? 0 : 90, 1); G(m, w, z + ah - 30, H - ah + 30, null); for (const s of [-1, 1]) G(m + s * (w / 2 + 65), 130, z - 20, H + 20, null); u = m + w / 2 + 130; } };
  const H0 = ROOM[0], St = ROOM[1], Ga = ROOM[2];
  // the Great Hall
  run('x', -8430, -2330, 2330, Z0, 1500, [[0, 1000, 820]], 1); for (const s of [-1, 1]) run('y', s * 2330, -8300, -3490, Z0, 1500, [], s); run('x', -3360, -2530, 2530, Z0, 2100, WAYS.slice(0, 3).map((q) => [q[0], q[2], q[3]]));
  // the Grand Stair
  for (const s of [-1, 1]) run('y', s * 2530, -3230, 120, Z0, 2760, [], s); run('x', 250, -2530, 2530, Z2, 1440, [[0, WAYS[3][2], WAYS[3][3]]]);
  // the Long Gallery, the library, the armoury
  for (const s of [-1, 1]) { run('y', s * 1630, 380, 3320, Z2, 1050, SIDE.filter((q) => Math.sign(q[0]) === s).map((q) => [q[1], 800, 640])); run('y', s * 3690, 470, 3330, Z2, 860, [], s); run('x', 470, s < 0 ? -3560 : 1760, s < 0 ? -1760 : 3560, Z2, 860, [], 1); run('x', 3330, s < 0 ? -3560 : 1760, s < 0 ? -1760 : 3560, Z2, 860, [], -1); }
  run('x', 3450, -1760, 1760, Z2, 1360, [[0, WAYS[4][2], WAYS[4][3]]]); for (const s of [-1, 1]) run('y', s * 890, 3580, 4300, Z2, 1360, [], s, 0); run('x', 4430, -1020, 1020, Z3, 1200, [[0, WAYS[5][2], WAYS[5][3]]], 0, 0);
  // the Throne Hall, round: twenty lengths of wall, the way in at the south left open
  { const n = 20, R1 = 2160 + 130; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + 0.5) / n * 6.28318, l = 2 * R1 * Math.tan(Math.PI / n) + 26; if (i === 0 || i === n - 1) continue; const x = th.x + Math.cos(a) * R1, y = th.y + Math.sin(a) * R1, yaw = a * 57.2958 + 90; put(K_.hallWall(Math.round(l), 1200, WALLT, (i % 5) + 1, 0, 1), x, y, Z3, yaw, 1); M.Solid(V(x, y, Z3 + 600), V(l, WALLT, 1240), false, yaw); { const b = a - Math.PI / n, X = th.x + Math.cos(b) * 2130, Y = th.y + Math.sin(b) * 2130; if (i > 1) put(K_.keepColumn(1240, 60, 1), X, Y, Z3 - 4, b * 57.2958, 1); } } }
  // ---- what is overhead
  put(K_.hallRoof('hall', -2200, 2200, -8300, -3490, Z0 + 1500, Z0 + 2350, 6), 0, 0, 0); put(K_.barrel('stair', -2400, 2400, -3230, 120, Z0 + 2100, 900, 5), 0, 0, 0); put(K_.barrel('gall', -1500, 1500, 380, 3320, Z2 + 1050, 560, 5, 0x8a94a4), 0, 0, 0); put(K_.beamCeil('lib', -3680, -1640, 480, 3320, Z2 + 846), 0, 0, 0); put(K_.beamCeil('arm', 1640, 3680, 480, 3320, Z2 + 846), 0, 0, 0); put(K_.barrel('ks', -760, 760, 3580, 4300, Z2 + 980, 380, 2), 0, 0, 0); put(K_.throneDome(2170, 1200, 1500), th.x, th.y, Z3);
  M.Blocker(V(0, -5900, Z0 + 2100), V(4700, 5000, 60)); M.Blocker(V(0, -1560, Z0 + 2820), V(5000, 3500, 60)); M.Blocker(V(0, 1900, Z2 + 1500), V(3200, 3200, 60)); for (const s of [-1, 1]) M.Blocker(V(s * 2660, 1900, Z2 + 850), V(1900, 2800, 60)); M.Blocker(V(0, 3990, Z2 + 1260), V(1700, 900, 60)); M.Blocker(V(0, 6480, Z3 + 2500), V(4500, 4500, 60));

  // ---- the stairs: treads over the slope, the carpet up the middle, balustrades down either side of the flights
  for (const [y, z] of [[-2820, Z0], [-1220, Z1]]) { put(K_.treads(4800, 900, 330), 0, y, z - 2, 0, 1); put(K_.runner(560, 900, 330), 0, y, z - 1, 0, 1); } put(K_.treads(1520, 780, 300), 0, 3560, Z2 - 2, 0, 1); put(K_.runner(560, 780, 300), 0, 3560, Z2 - 1, 0, 1);
  for (const s of [-1, 1]) { const X = s * 2060; put(C.kingStatue(1, s > 0 ? 1 : 2), X, -1570, Z1, s > 0 ? 180 : 0, 1.7); round(X, -1570, 180, 620); for (const [y, z] of [[-2980, Z0], [-170, Z2]]) { put(K_.armour(s > 0 ? 1 : 2), s * 1500, y, z, -90, 1.35); round(s * 1500, y, 80, 330); } put(C.wallBanner(320, 980, s > 0 ? C.CC.cloth : C.CC.teal, 3), s * 2392, -2030, Z0 + 1980, s > 0 ? 180 : 0, 1); put(C.wallBanner(320, 980, s > 0 ? C.CC.teal : C.CC.cloth, 4), s * 2392, -1090, Z0 + 1980, s > 0 ? 180 : 0, 1); }

  // great hangings on the end walls
  for (const s of [-1, 1]) { put(C.wallBanner(420, 1150, s > 0 ? C.CC.teal : C.CC.cloth, 5), s * 780, -3222, Z0 + 2080, 90, 1); put(C.wallBanner(420, 900, s > 0 ? C.CC.cloth : C.CC.teal, 6), s * 1180, 112, Z2 + 1330, -90, 1); put(C.wallBanner(360, 900, s > 0 ? C.CC.cloth : C.CC.teal, 8), s * 900, -8292, Z0 + 1420, 90, 1); put(C.wallBanner(340, 620, s > 0 ? C.CC.teal : C.CC.cloth, 9), s * 900, -3498, Z0 + 1440, -90, 1); }
  // ---- the Great Hall: two rows of columns, banners between them, the tables where they were pushed when it came in
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -7850 + i * 780; put(K_.keepColumn(1500, 88), s * 1290, y, Z0, 0, 1); round(s * 1290, y, 128, 1500); if (i < 5) put(C.wallBanner(230, 620, (i + (s > 0 ? 1 : 0)) % 2 ? C.CC.cloth : C.CC.teal, i + 2), s * 1290, y + 390, Z0 + 1440, s > 0 ? 180 : 0, 1); }
  for (const [x, y, a, tip] of [[-1690, -7050, 90, 0], [1700, -7100, 86, 0], [-1760, -4750, 80, 0], [1700, -4700, 97, 0], [-620, -7350, 24, 1], [700, -4560, -30, 1]]) { const L = 760; if (tip) { put(longTable(L, 0, 1), x, y, Z0 + 86, 0, 1, R(0, a, 84)); body(x, y, L, 90, 170, a); } else { S(longTable(L, 1, (Math.abs(x) % 3) + 1), x, y, a); body(x, y, L, 150, 90, a); for (const e of [-1, 1]) { const b = a / 57.2958; S(bench(640), x - Math.sin(b) * e * 125, y + Math.cos(b) * e * 125, a); } } }
  for (const [x, y, k] of [[-1180, -3760, 0], [1180, -3760, 1], [-1250, -8180, 2], [1250, -8180, 3]]) { S(K_.armour(k), x, y, y < -6000 ? 90 : -90, 1.2); round(x, y, 74, 300); } { put(C.doorLeaf(500, 800), -500, -8330, Z0, 0, 1); put(C.doorLeaf(500, 800), 500, -8330, Z0, 180, 1); M.Solid(V(0, -8350, Z0 + 400), V(1000, 80, 820), false); }
  scatter(9, [-1000, -7000, 1000, -3900], 700, (x, y) => Math.abs(x) > 330 && open(x, y, 150), (x, y, i) => S(i % 2 ? rubble(90, 1 + i % 2) : K_.bookPile(1 + i % 3), x, y, rr(0, 360)));

  // ---- the gallery: kings in frames, armour on parade; the library; the armoury
  for (const s of [-1, 1]) { [[620, 1], [1900, 2], [3130, 3]].forEach(([y], i) => { const p = K_.portrait(300, 390, i * 2 + (s > 0 ? 2 : 1)); put(p, s * 1496, y, Z2 + 330, s > 0 ? -90 : 90, 1); }); for (const y of [560, 1900, 3240]) for (const e of y === 1900 ? [-330, 330] : [0]) { if (y !== 1900) continue; S(K_.armour(e > 0 ? 1 : 3), s * 1380, y + e, s > 0 ? 180 : 0, 1.15); round(s * 1380, y + e, 74, 280); } }
  for (const [x, y, a, sd] of [[-3530, 900, 90, 1], [-3530, 1340, 90, 2], [-3530, 2460, 90, 3], [-3530, 2900, 90, 4], [-3180, 620, 180, 5], [-2740, 620, 180, 6], [-2300, 620, 180, 7], [-3180, 3180, 0, 2], [-2740, 3180, 0, 3], [-2300, 3180, 0, 5]]) { put(K_.bookcase(430, 620, sd), x, y, Z2, a === 90 ? -90 + 180 : a === 180 ? 180 : 0, 1); body(x, y, a === 90 ? 90 : 430, a === 90 ? 430 : 90, 620); }
  S(K_.bookcase(430, 620, 8), -2520, 1330, 24, 1, 0); body(-2520, 1310, 430, 80, 620, 24); for (const [x, y, i] of [[-2960, 2250, 1], [-2300, 2300, 2], [-3100, 1500, 3], [-2150, 1750, 1], [-2700, 2700, 2]]) S(K_.bookPile(i), x, y, i * 50);
  S(longTable(560, 0, 2), -2860, 1930, 80); body(-2860, 1930, 560, 150, 90, 80);
  for (const [x, y, a] of [[3440, 900, 90], [3440, 1900, 90], [3440, 2900, 90], [2300, 700, 0], [3000, 700, 0], [2300, 3110, 180], [3000, 3110, 180]]) { S(weaponRack(400, 1), x, y, a); body(x, y, 400, 60, 150, a); } for (const [x, y, k] of [[2120, 1560, 0], [2120, 2240, 2], [3140, 1560, 1], [3140, 2240, 3]]) { S(K_.armour(k), x, y, x < 2600 ? 0 : 180, 1.1); round(x, y, 72, 280); } S(chest(1, 1, 1), 2660, 1900, 90); body(2660, 1900, 90, 160, 90);
  for (const [x, y] of [[3380, 2480], [3300, 2560], [3380, 1380], [1900, 3080], [1980, 2990]]) { S(crate(80, 1), x, y, rr(0, 90)); body(x, y, 84, 84, 80); }

  // ---- the throne, on its dais, split; what came up behind it; the round window over it
  put(K_.highThrone(), DAIS[0], DAIS[1] + 210, Z3 + 106, 0, 1.25); round(DAIS[0], DAIS[1] + 210, 150, 900); S(K_.floorBurst(330), 0, 8330, 0, 1, 0); body(0, 8330, 640, 420, 160); put(K_.roseFrame(620), 0, 8560, Z3 + 1500, 0, 1);
  for (const s of [-1, 1]) { put(C.wallBanner(300, 900, C.CC.cloth, 7), th.x + s * 980, th.y + 1905, Z3 + 1120, -90 + s * -27, 1); }
  scatter(12, [-1700, 4900, 1700, 7900], 600, (x, y) => Math.hypot(x, y - 6480) > 1300 && Math.hypot(x, y - 6480) < 1900 && Math.abs(x) > 400 && open(x, y, 120), (x, y, i) => S(rubble(i % 3 ? 90 : 130, 1 + i % 2), x, y, rr(0, 360)));

  // ---- lights that are not lit yet: the things themselves (their flames are the rule's)
  for (const L of LIGHT) { for (const [x, y, z] of L.chan) { const g = h(x, y), top = roofOver(x, y); put(K_.chandelier(y > 4430 ? 260 : Math.abs(x) > 2500 ? 150 : 230, Math.round((top - g - z + 60) / 40) * 40), x, y, g + z, x + y, 1); } for (const [x, y, a] of L.fire) { put(K_.hearthPiece(760), x, y, h(x, y), a, 1); body(x + (x < 0 ? 100 : -100), y, 240, 780, 560); } for (const [x, y] of L.cand) { S(K_.candelabrum(), x, y, y * 0.7); round(x, y, 34, 240); } for (const [x, y, a, z, w, hh, sd] of L.win) put(K_.lancet(w, hh, 1), x, y, floorOf(x, y) + z, a, 1); }
  // the Blight, in the corners
  scatter(46, [-3500, -8200, 3500, 8500], 330, (x, y) => inside(x, y) && open(x, y, 60) && !open(x, y, 260), (x, y, i) => S(toadstoolCluster(pick([1, 1.5, 2.2]), 0xc8442e, 1 + i % 3), x, y, rr(0, 360))); void sack; void rnd; void H0; void St; void Ga;

  const spots = { spawn: [0, -7850], yaw: Math.PI, exit: [0, 5250], textYaw: -90, box: [-1500, 5700], bench: [1500, 5700], benchYaw: 180, chest: [-1500, 5700], chestYaw: 0, ammo: [-820, -7950], ammoYaw: 60 };
  return { terrain: T, spots, noSector: true, keep: [[0, -3360, 500], [0, 250, 500], [0, 3450, 400], [0, 4430, 400]], bossAt: [0, 6480], turf: { flowers: 0, tall: 0 } };
}
const floorOf = (x, y) => (y < 120 ? Z0 : y < 3500 ? Z2 : Z3);
// how high the roof is over a place
export function roofOver(x, y) { if (y < -3360) return Z0 + 2350 - 850 * Math.abs(x) / 2200 - 60; if (y < 250) return Z0 + 2100 + 900 * Math.sqrt(Math.max(0, 1 - (x / 2400) ** 2)) - 40; if (y < 3450) return Math.abs(x) > 1640 ? Z2 + 860 - 60 : Z2 + 1050 + 560 * Math.sqrt(Math.max(0, 1 - (x / 1500) ** 2)) - 30; const r = Math.hypot(x, y - 6480) / 2170; return Z3 + 1200 + 1500 * Math.sqrt(Math.max(0, 1 - r * r)) - 40; }
