// (NOTES 611) Chapter 8, the fourth map: the Candle Cathedral on its hill, deep in the night. Up the pilgrims' stair, whose steps are the keys of an organ; through the west door into the nave, where three keyboards lie across the floor;
// through the screen into the choir, with a fan of keys round the seat of the great organ. What the keys do: keys.js; what happens: rules_candle.js; the stone: props_church.js, the rest: props_organ.js.
//
// Local frame: x across (+x is on your left), y the way you go. In at the foot of the hill (y -11,400), the organ at y 9,280.
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as H from './props_hollow.js';
import * as P from './props_church.js';
import * as Q from './props_organ.js';

const DG = 57.2958, TAU = 6.28318, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const CX = 5200, START = -11500, FLOOR = 448, FRONTY = -4300, NAVE0 = -3940, SCREENY = 3700, ORGY = 9280, SEAT = [0, 8520], DESKY = 8660, BACKY = 9720, OUT = [0, 7600], MID = [0, 6150];
// the two flights of the stair: where each begins, how high its foot is
export const FLIGHTS = [[-10300, 0], [-7300, 224]], ROWS = 8, MANUALS = [-2350, -150, 2050], GATES = { door: FRONTY + 200, screen: SCREENY };
const FL = ROWS * Q.STEP.d;
// ---- every key there is: what it looks like, where it lies, how high, its turn; w, d its size; part 0 the stair, 1 the nave, 2 the choir; row: whom it belongs to (a flight, a keyboard, a ring); n its place there, and the note it plays (half tones over the lowest D)
const MIN = [0, 2, 3, 5, 7, 8, 10], deg = (n) => 12 * Math.floor(n / 7) + MIN[((n % 7) + 7) % 7];
export const KEYS = []; {
  const add = (o) => { o.i = KEYS.length; o.c = Math.cos((o.yaw || 0) / DG); o.s = Math.sin((o.yaw || 0) / DG); KEYS.push(o); };
  for (const [f, [y0, z0]] of FLIGHTS.entries()) for (let r = 0; r < ROWS; r++) for (let c = 0; c < 7; c++) { const dark = c === (r * 3 + 1 + f) % 7 || c === (r * 3 + 4 + f) % 7; add({ t: 'step', dark, x: (c - 3) * Q.STEP.w, y: y0 + (r + 0.5) * Q.STEP.d, z: z0 + (r + 0.5) * Q.STEP.h, yaw: 0, w: Q.STEP.w, d: Q.STEP.d, part: 0, row: f, n: r, note: deg(r + (f ? 7 : 0)) - (dark ? 12 : 0) + 12 }); }
  for (const [m, y] of MANUALS.entries()) { for (let i = 0; i < Q.WHITE.n; i++) add({ t: 'white', dark: false, x: (i - (Q.WHITE.n - 1) / 2) * Q.WHITE.w, y, z: FLOOR + 12, yaw: 0, w: Q.WHITE.w, d: Q.WHITE.d, part: 1, row: m, n: i, note: deg(Q.WHITE.n - 1 - i) + 12 }); for (let i = 0; i < Q.WHITE.n - 1; i++) { if (![0, 1, 3, 4, 5].includes((Q.WHITE.n - 2 - i) % 7)) continue; add({ t: 'black', dark: true, x: (i + 1 - Q.WHITE.n / 2) * Q.WHITE.w, y: y + (Q.WHITE.d - Q.BLACK.d) / 2 - 10, z: FLOOR + 12, yaw: 0, w: Q.BLACK.w, d: Q.BLACK.d, part: 1, row: m, n: i, note: deg(Q.WHITE.n - 1 - i) - 12 }); } }
  for (const [r, F] of Q.FAN.entries()) for (let i = 0; i < F.n; i++) { const a = (i - (F.n - 1) / 2) * F.a / DG, m = (F.r0 + F.r1) / 2; add({ t: 'fan' + r, dark: i % 2 === 1, x: SEAT[0] + Math.sin(a) * m, y: SEAT[1] - Math.cos(a) * m, z: FLOOR + 12, yaw: 180 + a * DG, a, w: m * F.a / DG * 0.94, d: F.r1 - F.r0, part: 2, row: r, n: i, note: deg(F.n - 1 - i) + (r ? 0 : 7) }); }
}
// which key is under a place (-1: none); the black ones lie on the white ones. In squares of 400
const GRID = new Map(); for (const k of KEYS) { const e = Math.hypot(k.w, k.d) / 2; for (let gy = Math.floor((k.y - e) / 400); gy <= Math.floor((k.y + e) / 400); gy++) for (let gx = Math.floor((k.x - e) / 400); gx <= Math.floor((k.x + e) / 400); gx++) { const g = gy * 1000 + gx, L = GRID.get(g); if (L) L.push(k); else GRID.set(g, [k]); } }
export const onKey = (k, x, y, m = 0) => { if (k.a !== undefined) { const F = Q.FAN[k.row], dx = x - SEAT[0], dy = SEAT[1] - y, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy); return r > F.r0 + m && r < F.r1 - m && Math.abs(a - k.a) * r < F.a / DG / 2 * r - 5 - m; } return Math.abs(x - k.x) < k.w / 2 - m && Math.abs(y - k.y) < k.d / 2 - m; };
export const keyAt = (x, y) => { const L = GRID.get(Math.floor(y / 400) * 1000 + Math.floor(x / 400)); let b = -1; if (L) for (const k of L) if (onKey(k, x, y)) { if (k.t === 'black') return k.i; b = k.i; } return b; };

// how far it goes to either side, by y
const EDGE = [[-13500, 700], [-12200, 760], [-11700, 1100], [-11300, 1750], [-10800, 2250], [-10300, 2290], [-8620, 2290], [-8350, 2620], [-7600, 2620], [-7300, 2290], [-5620, 2290], [-5420, 2700], [-5150, 3180], [-4300, 3180]];
export function edge(y) { if (y > FRONTY) return y < NAVE0 ? 440 : y < SCREENY + 60 ? 3130 : 2860; let i = 1; while (i < EDGE.length - 1 && EDGE[i][0] < y) i++; const a = EDGE[i - 1], b = EDGE[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], t * t * (3 - 2 * t)); }
// 0 the stair, 1 the nave, 2 the choir
export const partOf = (y) => (y < GATES.door ? 0 : y < GATES.screen ? 1 : 2);
const inTower = (x, y) => y > FRONTY - P.TOW.out - 240 && y < FRONTY && Math.abs(x) > P.TOW.x - P.TOW.w / 2 - 30;
export const land = (x, y) => y > START + 60 && y < ORGY - 560 && Math.abs(x) < edge(y) - 40 && !inTower(x, y) && !(Math.abs(y - SCREENY - 30) < 70 && Math.abs(x) > P.SCREEN.gate / 2 - 30);
const stairZ = (y) => { let z = 0; for (const [y0] of FLIGHTS) z += 224 * clamp((y - y0) / FL, 0, 1); return z; };
function height(x, y) {
  const a = Math.abs(x); if (y > FRONTY - 700 && y < BACKY + 200 && a < 3500) return FLOOR + 11 * sst(FRONTY + 40, FRONTY + 240, y);      /* where the stones and the keys are (what is seen of the ground lies lower: dip) */
  let z = stairZ(y); const e = edge(y), d = a - e - 90; z += (10 * nz(x, y, 700, 3) + 4 * nz(x, y, 230, 8)) * sst(-10400, -11300, y);
  if (d > 0) { const fall = y > FRONTY ? 1 : 1, drop = -150 * sst(0, 240, d) - 900 * sst(160, 1500, d) - 1500 * sst(1200, 4800, d) + (160 * hills(x, y, 1500, 4) + 60 * nz(x, y, 500, 5)) * sst(300, 1400, d); z += drop * fall; }
  if (y < START - 100) { const q = START - 100 - y; z -= 700 * sst(0, 2600, q) * sst(400, 1200, a) + 420 * sst(300, 3600, q); z += 120 * nz(x, y, 1200, 6) * sst(200, 1800, q); }
  if (y > BACKY + 200) { const q = y - BACKY - 200; z = FLOOR - 260 * sst(0, 900, q) + 520 * sst(900, 3600, q) + 80 * nz(x, y, 900, 9) * sst(200, 900, q) - 900 * sst(2600, 5200, a); }
  return z;
}
// what is seen of the ground lies lower there: under the steps of the stair and under the floor of the church
const dip = (x, y) => (y > FRONTY + 180 && y < BACKY - 60 && Math.abs(x) < 3180 ? 46 : FLIGHTS.some(([y0]) => y > y0 - 10 && y < y0 + FL + 10) && Math.abs(x) < 2210 ? 40 : 0);
// where the keys lie in the floor of the church, for the stones round them: [a, b, d] as in props_church.js tiles
const rect_ = (x0, x1, y0, y1) => [[1, 0, x1], [-1, 0, -x0], [0, 1, y1], [0, -1, -y0]];
export const inFloor = (x, y) => { const L = []; for (const m of MANUALS) if (Math.abs(y - m) < 1000 && Math.abs(x) < 2120) L.push(rect_(-1958, 1958, m - 858, m + 858)); const dx = x - SEAT[0], dy = SEAT[1] - y, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy), g = (Q.FAN[0].r1 + Q.FAN[1].r0) / 2; if (r < 940) { const n = [dx / r, -dy / r]; if (r > 700) L.push([[n[0], n[1], n[0] * SEAT[0] + n[1] * SEAT[1] + 830]]); else L.push([[1, 0, 1e6]]); } for (const [i, F] of Q.FAN.entries()) { const h = F.n * F.a / 2 / DG + 22 / Q.FAN[0].r0, r0 = i ? g : F.r0 - 21, r1 = i ? F.r1 + 21 : g; if (r < r0 - 130 || r > r1 + 130 || Math.abs(a) > h + 130 / r) continue; const n = [dx / r, -dy / r], s0 = n[0] * SEAT[0] + n[1] * SEAT[1]; const side = (e) => { const u = [Math.sin(h) * e, -Math.cos(h)], q = [u[1] * -e, u[0] * e]; return [q[0], q[1], q[0] * SEAT[0] + q[1] * SEAT[1]]; }; L.push([[n[0], n[1], s0 + r1], [-n[0], -n[1], -s0 - r0], side(1), side(-1)]); } return L; };
// where wax people get up out of the wax, where the stone ones sit (x, y, how high, which way), the seats of the singers, the places behind the piers
export const HEAPS = [[-1180, -10820], [1320, -10560], [-2390, -7960], [2390, -7960], [-2440, -4880], [2460, -4890], ...[0, 2, 4].flatMap((i) => [[-2560, NAVE0 + 900 + i * 1270 + 300], [2560, NAVE0 + 1500 + i * 1270 + 240]]), [-2480, 4150], [2480, 4150]];
export const LEDGES = [[-825, FRONTY, 1712, 0], [825, FRONTY, 1712, 0], [-1485, FRONTY, 1712, 0], [1485, FRONTY, 1712, 0], [-P.TOW.x, FRONTY - P.TOW.out, 1372, 0], [P.TOW.x, FRONTY - P.TOW.out, 1372, 0], ...[0.72, 2.28, 4.28].flatMap((i) => [[-P.NAVE.x, NAVE0 + i * 1270, P.NAVE.tri + 46, 90], [P.NAVE.x, NAVE0 + (i + 0.44) * 1270, P.NAVE.tri + 46, -90]])].map(([x, y, z, a]) => ({ wx: x, wy: y, x: x + Math.sin(a / DG) * 88, y: y - Math.cos(a / DG) * 88, z: z + FLOOR, yaw: a ? -a : 180, a }));   // wx, wy: where in the wall the stone is that he sits on; a: how that is turned
export const STALLS = []; for (const e of [-1, 1]) for (let i = 0; i < 4; i++) STALLS.push([e * 2700, 4700 + i * 860, e * -90]);
// the stands in the choir: what burns on them can go out (rules_candle.js)
export const CSTANDS = [[-2560, 4020], [2560, 4020], [-2500, 8240], [2500, 8240], [-820, 8700], [820, 8700]];
// the lights that hang: one in each part of the nave, the great one before the screen, and six round the choir that come down when he snaps his fingers
export const WHEELS = [[0, -2350, 1250], [0, -150, 1250]], GREAT = [0, 3020, 1240], DROPS = [[-1560, 4780], [1560, 4780], [-2080, 6280], [2080, 6280], [-1250, 7480], [1250, 7480]], DROPZ = 1480, CROWNZ = 1180;
// the way of the moon's light into the church
export const MOONWAY = [0.62, 0.20, -0.76];

// (world.js show) what is drawn only when it can be seen: inside the church, outside on its hill, and what stands behind it
export const PART = { IN: 0.125, OUT: 0.0625, BACK: 0.03125 };

function paint(q) {
  q.all(0x3c463e); q.blots(240, 300, 900, [0x364038, 0x445046, 0x313a34, 0x4a5448], 0.45, (x, y) => y < 10000);
  // the stair: a bed of stone under it, flags on its landings
  const S0 = [0x6d675f, 0x625d57, 0x787068, 0x5a5550], GR = 0x34302e; { const A = [], B = []; for (let y = -12400; y <= FRONTY + 100; y += 100) { const w = edge(y) + 130; A.push([w, y]); B.push([-w, y]); } q.poly([...A, ...B.reverse()], 0x59544e, 1); } q.flags(0, -11000, 4400, 1300, { cols: S0, grit: GR, size: 190 }); q.flags(0, -7960, 5400, 1340, { cols: S0, grit: GR, size: 190 }); q.flags(0, -4960, 6700, 1330, { cols: S0, grit: GR, size: 190 });
  for (const [y0] of FLIGHTS) q.poly([[-2300, y0], [2300, y0], [2300, y0 + FL], [-2300, y0 + FL]], 0x1c191e, 1); q.setts(new Line([[0, -13000], [0, -12200], [0, -11500]], 2), 900, { cols: S0, grit: GR, row: 46, stone: 66 });
  // the floor of the church lies there in real stones (props_church.js tiles): under them it is only dark
  q.poly([[-3400, NAVE0 - 420], [3400, NAVE0 - 420], [3400, BACKY], [-3400, BACKY]], 0x1f1b20, 1);
}

export function buildCandle(M, O) {
  const { GM, cx, cy, hx, hy } = O, Tn = new Terrain({ cx, cy, hx, hy, out: 5600, height, dip, paint, rock: 0x565060, rock2: 0x464252, px: 9, stones: true }); GM.zones[O.zone].terrain = Tn; Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 41), { S, put, glow, h, round, body, light, open } = K, W = O.world, F = FLOOR, lit = (p, g, x, y, z, a = 0, s = 1) => { put(p, x, y, z, a, s); glow(g, x, y, z, a, s); };
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- what holds you in
  for (const e of [-1, 1]) { const L = []; for (let y = -12200; y <= FRONTY - 200; y += 80) L.push([e * edge(y), y]); for (let i = 0; i + 4 < L.length; i += 4) { const [x0, y0] = L[i], [x1, y1] = L[i + 4], l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), nx = Math.sin(a) * e, ny = -Math.cos(a) * e; M.Solid(V((x0 + x1) / 2 + nx * 90, (y0 + y1) / 2 + ny * 90, 2400), V(l + 120, 260, 6400), false, a * DG); } } M.Solid(V(0, START - 220, 2400), V(3600, 200, 6400), false);
  const c0 = W.chunk; W.chunk = c0 + PART.OUT;
  // ================================================================ the stair: a low wall along it, posts with fire on them, banks of candles behind it and on the landings
  { const P_ = []; for (const [y0, y1] of [[-11260, FLIGHTS[0][0]], [FLIGHTS[0][0], FLIGHTS[0][0] + FL], [FLIGHTS[0][0] + FL, FLIGHTS[1][0]], [FLIGHTS[1][0], FLIGHTS[1][0] + FL], [FLIGHTS[1][0] + FL, -4840]]) { const W_ = [[y0, 0]]; for (let y = y0 + 20; y <= y1; y += 20) { const [py, l] = W_[W_.length - 1]; W_.push([y, l + Math.hypot(20, edge(y) - edge(py))]); } const all = W_[W_.length - 1][1], n = Math.max(1, Math.round(all / 480)); for (let i = P_.length ? 1 : 0; i <= n; i++) { const q = W_.find((w) => w[1] >= all * i / n - 0.01) || W_[W_.length - 1]; P_.push([edge(q[0]) + 40, q[0], stairZ(q[0])]); } }   // a post wherever the stair bends, and the lengths between them even
    for (const e of [-1, 1]) for (const [n, [x0, y0, z0]] of P_.entries()) { const pot = n % 2 === 0; put(Q.railPost(n >> 1, pot), e * x0, y0, z0); if (pot) glow(Q.railGlow(n >> 1), e * x0, y0, z0); if (n % 6 === 0) light(e * (x0 - 120), y0, z0 + 340, 0xffa04a, 760, 0.42, 4600); const N_ = P_[n + 1]; if (!N_) continue; const a = Math.atan2(N_[1] - y0, N_[0] - x0) * DG, bk = { 0: 0.88, 1: 0.88, 6: 0.85, 8: 0.85, 13: 0.66, 14: 0.66 }[n]; if (bk) { const c = Math.cos(a / DG), q = Math.sin(a / DG), d = 92 + 186 * bk, bx = e * ((x0 + N_[0]) / 2 - q * d), by = (y0 + N_[1]) / 2 + c * d, yw = e > 0 ? a + 180 : 180 - a, i = n * 2 + (e > 0 ? 1 : 0); S(Q.bank(i), bx, by, yw, bk, 0, Q.bankGlow(i)); body(bx + e * q * 90 * bk, by - c * 90 * bk, 480 * bk, 190 * bk, 90, yw, { walk: true }); } put(Q.rail(Math.hypot(N_[0] - x0, N_[1] - y0), e * (N_[2] - z0), n), e * (x0 + N_[0]) / 2, (y0 + N_[1]) / 2, (z0 + N_[2]) / 2, e > 0 ? a : -a, 1, null); } }
  { let i = 0; for (const [x, y, a] of [[-620, FRONTY - 190, 0], [-1210, FRONTY - 130, 0], [620, FRONTY - 190, 0], [1210, FRONTY - 130, 0]]) { S(Q.bank(i), x, y, a, 1, 0, Q.bankGlow(i)); body(x, y, 480, 190, 90, a, { walk: true }); i++; } for (const [x, y] of [[-780, -11240], [780, -11240], [-2570, -8010], [2570, -8010], [-1560, -5380], [1560, -5380]]) { S(Q.stand(i), x, y, i * 40, 1, 0, Q.standGlow(i)); round(x, y, 24, 330); i++; } for (const [x, y] of [[-760, FRONTY - 330], [760, FRONTY - 330]]) light(x, y, F + 260, 0xff9a40, 1000, 0.46, 5200); }
  // ---- the west front
  lit(P.front(), P.frontGlow(), 0, FRONTY, F - 4); for (const L of LEDGES) if (L.y < FRONTY) put(P.corbel(), L.wx, L.wy, L.z, L.a); for (const e of [-1, 1]) { M.Solid(V(e * (450 + 1400), FRONTY + 180, F + 2200), V(2800, 380, 4800), false); M.Solid(V(e * P.TOW.x, FRONTY - 200, F + 2200), V(P.TOW.w + 40, 420, 4800), false); for (const s of [-1, 1]) M.Solid(V(e * P.TOW.x + s * (P.TOW.w / 2 - 90), FRONTY - 500, F + 900), V(200, 270, 2200), false); K.nav(e * 1860, FRONTY + 180, 1500, (u, v) => Math.abs(u) < 1420 && Math.abs(v) < 220); } light(0, FRONTY - 900, F + 900, 0xff8a50, 2200, 0.24, 7600);
  W.chunk = c0 + PART.IN;
  // ================================================================ the nave, bay by bay
  // the floor: stones, the red band along the piers, gold round the keys, and the round place where he sits
  for (let j = 0; j < 11; j++) put(P.tiles(j, NAVE0 - 380 + j * 1280, 10, 25, inFloor), 0, 0, F + 11, 0); for (let j = 0; j < 6; j++) for (const e of [-1, 1]) put(P.floorBand(j), e * P.NAVE.x, NAVE0 - 380 + 640 + j * 1280, F + 12.6, 0); for (const y of MANUALS) put(Q.keyFrame(), 0, y, F + 12, 0); put(Q.fanFrame(), SEAT[0], SEAT[1], F + 12, 0); put(Q.seatRing(), SEAT[0], SEAT[1], F + 12.6, 0);
  for (const L of LEDGES) if (L.y > FRONTY) put(P.corbel(), L.wx, L.wy, L.z, L.a); put(P.westIn(), 0, NAVE0, F - 4, 180); glow(P.roseIn(), 0, NAVE0, F - 4, 180); const B = P.BAY;
  for (let i = 0; i <= 6; i++) { const y = NAVE0 + i * B; for (const e of [-1, 1]) { put(P.pier((i + (e > 0 ? 1 : 0)) % 3), e * P.NAVE.x, y, F - 4, i * 90); round(e * P.NAVE.x, y, i === 0 || i === 6 ? 150 : 138, 1900); put(P.vaultShaft(), e * (P.NAVE.x - 84), y, F + P.NAVE.tri, e > 0 ? -90 : 90); } }
  for (let i = 0; i < 6; i++) { const y = NAVE0 + (i + 0.5) * B; for (const e of [-1, 1]) { const k = (i + (e > 0 ? 1 : 0)) % 3, a = e > 0 ? -90 : 90; put(P.navePane(k), e * P.NAVE.x, y, F - 4, a); glow(P.naveGlass(k), e * P.NAVE.x, y, F - 4, a); put(P.aisleWall((k + 1) % 3), e * P.NAVE.wall, y, F - 4, a); glow(P.aisleGlass((k + 1) % 3), e * P.NAVE.wall, y, F - 4, a); put(P.aisleVault(), e * (P.NAVE.wall + 20), y, F - 4, a); if (i % 2 === (e > 0 ? 0 : 1)) put(Q.longCloth(i), e * (P.NAVE.x - 130), y, F + P.NAVE.cl - 30, a); S(Q.pew(i), e * 3080, y - 330, e > 0 ? -90 : 90); S(Q.pew(i + 1), e * 3080, y + 330, e > 0 ? -90 : 90); body(e * 3090, y, 1400, 90, 110, 90); } put(P.vault(i), 0, y, F - 4, 90); }
  for (const e of [-1, 1]) M.Solid(V(e * (P.NAVE.wall + 130), (NAVE0 + SCREENY) / 2, F + 1900), V(260, SCREENY - NAVE0 + 300, 4600), false);
  for (const [i, [x, y, z]] of WHEELS.entries()) { lit(Q.wheel(560, 20), Q.wheelGlow(560, 20), x, y, F + z, i * 20); put(chainUp(2200), x, y, F + z + 560 * 1.15, 0); light(x, y, F + 620, 0xffb05a, 1900, 0.46, 6400); }
  for (const [i, [x, y]] of [[-1980, -3300], [1980, -3300], [-1980, -780], [1980, -780], [-1980, 1760], [1980, 1760], [-1100, 3380], [1100, 3380]].entries()) { S(Q.stand(i), x, y, i * 50, 1, 0, Q.standGlow(i)); round(x, y, 24, 330); if (i % 2 === (i >> 1) % 2) light(x, y, F + 380, 0xff9a40, 900, 0.34, 4200); }
  // ================================================================ the screen and the choir
  for (const e of [-1, 1]) { put(P.screen(e), 0, SCREENY, F - 4, 0); M.Solid(V(e * (P.SCREEN.gate / 2 + 1370), SCREENY + 30, F + 500), V(2740, 74, 1120), false); M.Solid(V(e * (P.SCREEN.gate / 2 + 20), SCREENY + 30, F + 500), V(130, 130, 1120), false); } put(P.screenTop(), 0, SCREENY, F - 4, 0); put(P.chancel(), 0, SCREENY + 70, F - 4, 0); for (const e of [-1, 1]) body(e * 2125, SCREENY + 130, 270, 190, 2300);
  for (let i = 0; i < 4; i++) { const y = SCREENY + 190 + (i + 0.5) * P.CHOIR.w; for (const e of [-1, 1]) { const k = (i * 2 + (e > 0 ? 1 : 0)) % 3, a = e > 0 ? -90 : 90; put(P.choirWall(k), e * 2950, y, F - 4, a); glow(P.choirGlass(k), e * 2950, y, F - 4, a); } put(P.starVault(2950, P.CHOIR.w, i), 0, y, F - 4, 0); }
  for (const e of [-1, 1]) { M.Solid(V(e * 3080, 6700, F + 1900), V(260, 6400, 4600), false); M.Solid(V(e * 1710, ORGY - 90, F + 900), V(2160, 560, 2600), false); M.Solid(V(e * 1180, ORGY - 300, F + 700), V(640, 320, 1900), false); M.Solid(V(e * 2340, ORGY - 330, F + 700), V(860, 380, 1900), false); M.Solid(V(e * 560, ORGY - 180, F + 500), V(190, 420, 1300), false); } M.Solid(V(0, DESKY + 70, F + 160), V(430, 150, 420), false); M.Solid(V(0, ORGY + 150, F + 900), V(1300, 120, 2600), false); K.nav(0, ORGY - 300, 3000, (u, v) => v > -260); K.nav(0, DESKY + 60, 300, (u, v) => Math.abs(u) < 260 && Math.abs(v) < 120);
  put(Q.console_(), 0, DESKY, F - 2, 0); for (const [i, [x, y, a]] of STALLS.entries()) { put(Q.stalls(i), x, y, F - 2, a); body(x + Math.sign(x) * 90, y, 810, 260, 520, 90); body(x - Math.sign(x) * 80, y, 810, 40, 130, 90); }
  for (const [i, [x, y]] of CSTANDS.entries()) { S(Q.stand(i), x, y, i * 50, i > 3 ? 1.15 : 1); round(x, y, 24, 330); } light(-700, 8350, F + 420, 0xff9a40, 1300, 0.42, 6400); light(700, 8350, F + 420, 0xff9a40, 1300, 0.42, 6400); light(0, 5900, F + 900, 0xffb060, 2400, 0.30, 7600);
  for (const [i, [x, y]] of HEAPS.entries()) { S(Q.heap(i), x, y, i * 77, 1.05, 0, Q.heapGlow(i)); body(x, y, 200, 180, 90, 0, { walk: true }); }
  W.chunk = c0 + PART.OUT;
  // ================================================================ outside: the hill, bare trees, graves, and what one sees of the way one has come
  const trees = (n, box, ok) => K.scatter(n, box, 420, ok, (x, y, i) => S(H.tree(i % 3), x, y, i * 77, 0.85 + 0.5 * wv(i * 3), -58)); trees(16, [-5200, -12600, -2700, -4800], (x, y) => Math.abs(x) > edge(y) + 320); trees(16, [2700, -12600, 5200, -4800], (x, y) => Math.abs(x) > edge(y) + 320); trees(14, [-6000, -15200, 6000, -12700], (x) => Math.abs(x) > 1100);
  K.scatter(110, [-CX, -12600, CX, -4900], 190, (x, y) => Math.abs(x) > edge(y) + 130 && Math.abs(x) < edge(y) + 900, (x, y, i) => S(H.tuft(i), x, y, i * 47, 0.8 + 0.5 * wv(i * 5)));
  W.chunk = c0 + PART.BACK;
  // behind the church, seen only at the very end through the hole in its wall: the next hill, and on it a ring of stones (level 40)
  for (const [i, [x, y, s, a]] of [[-1500, 13300, 1.0, 20], [-1050, 13700, 1.25, -14], [-640, 13100, 0.8, 40], [-120, 13800, 1.35, 4], [420, 13250, 0.95, -30], [900, 13700, 1.2, 12], [1450, 13350, 0.9, -40]].entries()) put(menhir(i), x, y, h(Math.max(-5000, x), y) - 60, a, s, null);
  W.chunk = c0;
  const spots = { spawn: [0, -11160], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-700, 8300], bench: [700, 8300], benchYaw: 180, chest: [-700, 8300], chestYaw: 180, ammo: [-960, -11000], ammoYaw: 160, ammoMore: [[960, -8100, 170], [-1500, -4980, 10], [2760, -3300, -90], [-2760, 700, 90], [2740, 3300, -90], [-2420, 4480, 60], [2420, 7600, -120]], ammo2: [-2760, -2000, 90], press: [0, 7000], pressYaw: 90 };
  void THREE; void open; void TAU; return { terrain: Tn, spots, noSector: true, keep: [[0, -11160, 700]], turf: false };
}
// a chain that goes up into the dark
import { shape } from './propkit.js';
import { strut, stoneAt, fl } from './hewn.js';
// a stone set on its end by somebody very strong; every third pair carries another across the top
const menhir = (k) => ['h9menhir|' + k % 3, shape((G) => { const c = [0x6f6a72, 0x625d66, 0x7c7680][k % 3], H = [420, 520, 460][k % 3]; stoneAt(G, [0, 0, H], [150 - 20 * (k % 3), 95, H], k * 3 + 1, fl(c, k, 0.1), {}, { bev: 34 }); if (k % 3 === 1) { stoneAt(G, [430, 30, H * 0.96], [130, 90, H * 0.96], k * 3 + 2, fl(c, k + 5, 0.1), {}, { bev: 30 }); stoneAt(G, [215, 10, H * 2 + 70], [430, 110, 80], k + 9, fl(c, k + 9, 0.1), {}, { bev: 24 }); } })];
export const chainUp = (L = 1600) => ['h9chain|' + L, shape((G) => { const n = Math.round(L / 62); for (let i = 0; i < n; i++) strut(G, [0, 0, i * 62], [0, 0, i * 62 + 74], i % 2 ? 6 : 15, i % 2 ? 15 : 6, [0x3a3a40, 0x2e2e34, 0x484850][i % 3]); G.noShade = true; })];
// what is in the air: mist and sparks outside; dust in the light, and now and then a drop of wax, inside
export function candleAir(g, dt, A) {
  const [cx, cy] = A.c, T = A.terrain, st = (candleAir.st ||= { l: 0, m: 0, s: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q3 = (x, y, z) => new THREE.Vector3(x, y, z), c = g.camera.position, x0 = c.x - cx, y0 = c.z - cy, add = (o) => g.fx.add(o), H_ = (x, y) => T.h(x, y), inside = y0 > FRONTY + 100;
  st.l += dt * (inside ? 13 : 5); while (st.l > 1) { st.l -= 1; const x = x0 + rnd(-1500, 1500), y = y0 + rnd(-1500, 1500), z = (inside ? FLOOR : H_(clamp(x, -edge(y), edge(y)), y)) + rnd(40, 700); add({ pos: Q3(cx + x, z, cy + y), vel: Q3(rnd(-14, 14), rnd(-4, 16), rnd(-14, 14)), life: rnd(3, 6), size0: rnd(3, 7), size1: 4, c0: [1, 0.84, 0.52, 0.75], c1: [1, 0.74, 0.40, 0], fadeIn: 1, fadeOut: 1.6, tex: 'FX_Disc', glow: 0.5 }); }
  st.m += dt * (inside ? 0.7 : 2.2); while (st.m > 1) { st.m -= 1; const a = rnd(0, 6.283), r = rnd(900, 2800), x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r; if (inside ? Math.abs(x) > 2900 || y < NAVE0 || y > 8800 : y > FRONTY - 300) continue; add({ pos: Q3(cx + x, (inside ? FLOOR : H_(x, y)) + rnd(10, 60), cy + y), vel: Q3(rnd(8, 34), rnd(0, 6), rnd(-12, 12)), drag: 0.05, life: rnd(4, 7), size0: rnd(300, 480), size1: rnd(560, 820), rot: rnd(0, 360), c0: inside ? [0.96, 0.72, 0.46, 0.05] : [0.56, 0.66, 0.92, 0.08], c1: [0.6, 0.6, 0.8, 0], fadeIn: 1.6, fadeOut: 2.2, tex: 'FX_Glow' }); }
  st.s += dt * 3; while (st.s > 1) { st.s -= 1; const x = x0 + rnd(-1300, 1300), y = y0 + rnd(-1300, 1300); if (!land(x, y)) continue; add({ pos: Q3(cx + x, (inside ? FLOOR : H_(x, y)) + rnd(60, 260), cy + y), vel: Q3(rnd(-26, 26), rnd(40, 130), rnd(-26, 26)), drag: 0.4, life: rnd(1.2, 2.4), size0: rnd(3, 6), size1: 1, c0: [1, 0.62, 0.20, 1], c1: [1, 0.30, 0.08, 0], fadeOut: 0.8, tex: 'FX_Disc', glow: 1 }); }
}
