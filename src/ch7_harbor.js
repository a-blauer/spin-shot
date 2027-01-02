// (NOTES 584) Chapter 7, the first map: Gull Harbor, a stormy morning with a gap of gold under the clouds. The gnomes' harbor lies round a bay; the seafolk come over the water. The fish market on the stone quay, over a
// canal (a ship is what you cross on) to the timber docks where the ships are built, over the harbor mouth (a bridge swings) to the breakwater with the lighthouse at its end. What moves: rules_harbor.js, boats.js, harborguns.js.
//
// Local frame: x across (+x is on your left: the town), -x the sea; y the way you go. In from the road (y -11,300), out at the lighthouse (y 10,300). The quays are at 0, the sea at -210.
import * as THREE from 'three';
import { V, R as Rot } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as S7 from './props_sea.js';
import * as H from './props_harbor.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HX = 5200, START = -11300, SEAZ = -210, BED = -780, OUT = [0, 10180], LIGHT = [0, 10930];
// the canal and the harbor mouth, and where one gets over them (half the width)
export const CANAL = { y0: -4560, y1: -3540, w: 590 }, MOUTH = { y0: 3060, y1: 4560, w: 455, pin: 4080 }, BASIN = [-900, -900, 320, 900];
// how far the quay goes to the left (the town; on the breakwater the water) and to the right, by y
const EDGE = [[-13400, 760, 760], [-11700, 760, 760], [-11200, 1100, 1150], [-10650, 2200, 2050], [-9800, 2850, 2550], [-8200, 3000, 2750], [-6600, 2900, 2700], [-5400, 2650, 2500], [-4560, 2450, 2350], [-3540, 2500, 2350], [-2600, 2900, 2700], [-200, 3050, 2900], [1800, 2900, 2750], [3060, 2450, 2300], [4560, 1850, 1850], [5500, 2150, 2200], [8200, 2250, 2300], [9500, 2150, 2200], [10350, 1750, 1750], [11000, 1150, 1150], [11600, 500, 500], [13400, 500, 500]];
export function edge(y, side) { let i = 1; while (i < EDGE.length - 1 && EDGE[i][0] < y) i++; const a = EDGE[i - 1], b = EDGE[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1), q = lerp(t, t * t * (3 - 2 * t), 0.6), k = side > 0 ? 1 : 2; return lerp(a[k], b[k], q); }
// which part of it: 0 the market, 1 the docks, 2 the breakwater
export const partOf = (y) => (y < (CANAL.y0 + CANAL.y1) / 2 ? 0 : y < (MOUTH.y0 + MOUTH.y1) / 2 ? 1 : 2);
// how far inside the quays a place is (less than 0: over the water). On the left of the first two parts there is no water, only the town
export function inside(x, y) {
  const c0 = CANAL, m = MOUTH, B = BASIN; let d = 1e9; if (y > START - 200) d = Math.min(d, x + edge(y, -1)); else if (y < START - 200) d = 1e9; if (y > (m.y0 + m.y1) / 2) d = Math.min(d, edge(y, 1) - x, 11550 - y);
  d = Math.min(d, Math.max(c0.y0 - y, y - c0.y1), Math.max(m.y0 - y, y - m.y1)); return Math.min(d, Math.max(B[0] - x, x - B[2], B[1] - y, y - B[3]));
}
const town = (x, y) => (y < (MOUTH.y0 + MOUTH.y1) / 2 ? x - edge(y, 1) : -1e9), gapIn = (x, y) => (y > CANAL.y0 && y < CANAL.y1 && Math.abs(x) < CANAL.w - 20) || (y > MOUTH.y0 && y < MOUTH.y1 && Math.abs(x) < MOUTH.w - 20);
// (the way over reaches a little on to the quays at both ends: a strip along the edge is nobody's, and would cut it off)
const way = (x, y) => (y > CANAL.y0 - 90 && y < CANAL.y1 + 90 && Math.abs(x) < CANAL.w - 20) || (y > MOUTH.y0 - 90 && y < MOUTH.y1 + 90 && Math.abs(x) < MOUTH.w - 20);
export const land = (x, y) => y > START && y < 10650 && ((inside(x, y) > 60 && town(x, y) < -40) || way(x, y));
function height(x, y) {
  let z = 0; const d = inside(x, y), t = town(x, y);
  // the hill the town climbs, in three steps, and what is behind it; on the other side of the road in, a headland
  if (t > 0) z = 330 * sst(560, 820, t) + 400 * sst(1420, 1700, t) + 470 * sst(2320, 2640, t) + sst(3000, 5600, t) * (900 + 900 * hills(x, y, 2300, 4)) + 26 * nz(x, y, 420, 3) * sst(500, 900, t);
  if (y < START + 900 && x < 0) { const e = -x - edge(y, -1), k = 1 - sst(START - 250, START + 380, y); z = Math.max(z, k * (420 * sst(260, 620, e) + 520 * sst(1100, 1600, e) + sst(2000, 4200, e) * (500 + 700 * hills(x, y, 1800, 7)))); }
  if (y < START - 900) z += sst(START - 1300, START - 2700, y) * (500 + 700 * hills(x, y, 1500, 5));
  return d < 90 ? lerp(BED + 90 * hills(x, y, 900, 6), z, sst(-90, -8, d)) : z;
}
// ---- the ground: flags on the stone quays, boards on the docks
const STO = [0xa9aea4, 0x9aa097, 0xb6bab0, 0x8f958c], BRD = [0xa98258, 0x9a744c, 0xb79065, 0x8c6843, 0xa27b51];
export const PLAZA = [-300, -7900, 620];
function paint(q) {
  const g = q.g; q.all(0x8d948a); q.blots(220, 200, 800, [0x7f8a72, 0x8a9474, 0x76826c], 0.5, (x, y) => town(x, y) > 420 || y < START - 700);
  // the market: worn flags, a road of smaller stones through it
  q.flags(0, (START - 1900 + CANAL.y0) / 2, 7000, CANAL.y0 - START + 2100, { size: 150, cols: STO, grit: 0x6c726a, gone: 0.012 }); { const W = new Line([[0, -13300], [0, -11300], [500, -10300], [900, -9000], [700, -7000], [200, -5600], [0, -4560]], 3); q.setts(W, 560, { row: 58, stone: 86, cols: [0x9a9488, 0x8c867a, 0xaaa396, 0x827c72], grit: 0x625e56 }); } { const [x, y, r] = PLAZA; for (const [a, b, n, o] of [[r, r - 110, 30, 0], [r - 116, r - 230, 24, 0.5], [r - 236, r - 350, 17, 0.2], [r - 356, 0, 9, 0.5]]) q.ringOf(x, y, b, a, n, [0xb9b3a4, 0xa29c8e, 0xc6c0b0], o); }
  // the docks: boards across the way you go, in lengths
  { g.save(); g.beginPath(); g.rect(-3600, CANAL.y1 - 60, 7600, MOUTH.y0 - CANAL.y1 + 120); g.clip(); q.bed((c) => c.rect(-3600, CANAL.y1 - 60, 7600, MOUTH.y0 - CANAL.y1 + 120)); const bw = 54; g.fillStyle = '#4b3322'; g.fillRect(-3800, CANAL.y1 - 60, 8000, MOUTH.y0 - CANAL.y1 + 120); let k = 0; for (let y = CANAL.y1 - 60; y < MOUTH.y0 + 60; y += bw, k++) for (let x = -3700 - Math.floor(wv(k * 5.3) * 6) * 155; x < 4100;) { const L = 620 + 155 * Math.floor(wv(k * 2.7 + x * 0.011) * 4), m = y + bw / 2, c = BRD[Math.floor(wv(k * 3.1 + x * 0.013) * 5)], e = wv(k * 7.7 + x * 0.019);      // (NOTES 613) boards, not slabs: even and straight, with their grain, and nails where the beams run under them
      q.board(x + L / 2, m, L, bw, c, 2); for (let i = 0; i < 3; i++) { const yy = m + bw * (0.30 * i - 0.30) + 5 * (e - 0.5), a = x + 20 + 160 * wv(k + i * 3 + x), b = x + L - 20 - 200 * wv(k * 2 + i + x); g.strokeStyle = `rgba(58,36,18,${0.10 + 0.13 * wv(k * 3 + i)})`; g.lineWidth = 2.5 + 2.5 * wv(i + k); g.beginPath(); g.moveTo(a, yy); g.bezierCurveTo(a + 120, yy + 5 * (e - 0.5), b - 120, yy - 7 * (e - 0.4), b, yy); g.stroke(); }
      if (e > 0.80) { const kx = x + L * (0.25 + 0.5 * wv(k + x)); g.fillStyle = 'rgba(62,38,20,0.42)'; g.beginPath(); g.ellipse(kx, m + 4, 15, 8, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(44,32,26,0.75)'; for (const nx of [x + 16, x + L - 16]) for (const ny of [-0.27, 0.27]) { g.beginPath(); g.arc(nx, m + ny * bw, 3.6, 0, 7); g.fill(); } x += L; } g.restore(); }
  // the breakwater: big blocks, a dark strip where carts have gone
  q.flags(0, (MOUTH.y1 + 11700) / 2, 5400, 11700 - MOUTH.y1 + 60, { size: 230, cols: [0xa3a89e, 0x949a90, 0xb0b4a9, 0x888e86], grit: 0x666c64, gone: 0.006 }); for (const e of [-1, 1]) q.stroke(new Line([[e * 170, MOUTH.y1], [e * 190, 7200], [e * 150, 10000]], 2), 74, 0x7d837a, 0.45, { rag: 0.7 });
  // wet places, sand and weed brought up by the sea
  q.blots(120, 60, 260, [0x7f8a88, 0x89938f], 0.22, (x, y) => inside(x, y) > 0 && town(x, y) < 0); q.blots(60, 40, 130, [0xc9b98e, 0xbcab80], 0.4, (x, y) => inside(x, y) < 700 && inside(x, y) > 40 && town(x, y) < 0);
}
// what stands where. Guns [x, y, turn: 0 looks to -y]; the lanes boats come in by: from, to the wall, on to the quay (all in the level's frame)
export const GUNS = [[-2120, -9250, -72], [-2370, -7550, -88], [-2210, -5850, -100], [-2290, -2250, -80], [-2510, -250, -90], [-2340, 1750, -100], [-1820, 5750, -86], [-1920, 7450, -90], [-1800, 9100, -96]];
const lane = (part, x1, y1, x0, y0) => { const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l; return { part, from: [x0, y0], to: [x1 - ux * 430, y1 - uy * 430], on: [x1 + ux * 330, y1 + uy * 330] }; };
export const LANES = [lane(0, -2350, -10150, -9200, -8200), lane(0, -2690, -8420, -9600, -6600), lane(0, -2740, -6720, -9600, -5400), lane(0, -2490, -5080, -9400, -3000), lane(1, -2640, -3080, -9400, -1200), lane(1, -2880, -1250, -9800, -400), lane(1, -2850, 800, -9800, 1700), lane(1, -2520, 2620, -9400, 4200), lane(2, -2040, 5050, -9000, 5600), lane(2, -2260, 6620, -9300, 7000), lane(2, -2260, 8350, -9200, 9400), lane(2, 2170, 5700, 7600, 6400), lane(2, 2240, 7600, 7800, 8000), lane(2, 2150, 9300, 7400, 9900)];
export const LAMPS = [[-820, -11050], [820, -11050], [-1950, -10350], [-2350, -8650], [-2430, -6750], [-1900, -4950], [1500, -4760], [-1900, -3200], [-2380, -1250], [-2430, 750], [-1850, 2700], [1350, 2850], [-1350, 4800], [1350, 4800], [-1750, 6600], [1800, 6600], [-1750, 8300], [1800, 8300], [-900, 10250], [900, 10250]];
export const STALLS = [[1750, -9500, 100, 0], [1950, -8850, 84, 1], [1900, -8150, 96, 2], [620, -8950, 12, 3], [1300, -6900, -20, 0], [1950, -6300, 80, 1]];
export const CRANE = [1240, -4990, -126.9], HOOKAT = [0, -4050], STOCK = [1780, 1250], WARLANE = { x: -4900, y0: 5000, y1: 9900 };
// crates, pots and nets: [which, x, y, turn, half its room, how high]
const Cr = (k) => () => H.crateFish(k), Po = (k) => () => H.pots(k), Ne = (k) => () => H.netRack(k);
export const GEAR = [[Cr(1), -1500, -9700, 20, 130, 150], [Po(2), -1950, -9950, 60, 150, 170], [Ne(0), 2350, -7450, 82, 170, 260], [Cr(3), -1750, -8350, 70, 130, 110], [Po(0), 2350, -5500, 10, 130, 120], [Cr(2), -1700, -6500, -12, 150, 190], [Ne(1), -1550, -5350, 10, 170, 260], [Cr(4), 900, -5750, 40, 120, 110], [Cr(0), 2300, -10050, 80, 120, 70],
  [Cr(2), -1750, -2850, 14, 150, 190], [Po(2), 2250, -2700, 90, 150, 170], [Ne(2), 2350, -1300, 80, 170, 260], [Cr(1), -1550, -1500, -30, 130, 150], [Cr(3), 1250, -900, 20, 130, 110], [Po(2), -1650, 1000, 80, 150, 170], [Cr(4), -1500, 2300, 30, 120, 110], [Ne(0), 900, 2350, 6, 170, 260], [Cr(0), 1100, -2850, -20, 120, 70],
  [Cr(2), 700, 5350, 24, 150, 190], [Po(0), -950, 6350, 10, 130, 120], [Cr(1), 850, 7050, -18, 130, 150], [Cr(3), -750, 8250, 60, 130, 110], [Ne(1), 1150, 8950, 70, 170, 260], [Cr(4), 1250, 6150, 0, 120, 110],
  [Po(2), 3060, -4800, 30, 150, 170], [Cr(1), 3160, -5070, 8, 130, 150], [Ne(0), 2560, -5010, 82, 175, 260], [Po(2), 2560, -4795, 20, 190, 170], [Cr(2), 2390, -10690, 12, 170, 190], [Ne(1), 2560, -10520, 60, 185, 260]];      // (NOTES 613) the last ones fill two corners where you fitted and the horde did not

export function buildHarbor(M, O) {
  const { GM, cx, cy, hx, hy } = O, Tn = new Terrain({ cx, cy, hx, hy, out: 5200, height, paint, stones: true, rock: 0x8b938b, rock2: 0x6b736c, px: 9, pads: [] }); GM.zones[O.zone].terrain = Tn; Tn.airy = true; Tn.ways = way;
  // the ship and the bridge, when they are there to be walked on
  Tn.slabs = [[-CANAL.w - 380, CANAL.w + 380, CANAL.y0 - 30, CANAL.y1 + 30], [-MOUTH.w, MOUTH.w, MOUTH.y0 - 30, MOUTH.y1 + 30]].map(([a, b, c, d]) => ({ x0: cx + a, x1: cx + b, z0: cy + c, z1: cy + d, z: 3, on: false, has: () => true, y: () => 3 })); Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 31), { S, put, glow, h, round, body, light, open } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }

  // ---- the quays: a wall of stone or of piles along every edge, and what keeps people out of the water
  const quayed = new Set(LANES.map((l) => `${Math.round(l.on[0])}`)); void quayed; let nq = 0;
  const run = (pts, kind, { shut = true, every = 620 } = {}) => { const L = new Line(pts, 0), n = Math.max(1, Math.round(L.L / (every - 14))), w = L.L / n; for (let i = 0; i < n; i++) { const [x, y, ux, uy] = L.at((i + 0.5) * w), ox = uy, oy = -ux, yaw = Math.atan2(ox, -oy) * DG, P = Math.ceil((w + 12) / 20) * 20; put(kind === 'stone' ? H.quay(nq * 5 + i, P) : H.piles(nq + i, P), x + ox * 74, y + oy * 74, 0, yaw); } nq += 3; if (!shut) return; const m = Math.max(1, Math.round(L.L / 420)); for (let i = 0; i < m; i++) { const a = L.at(i * L.L / m), b = L.at((i + 1) * L.L / m), l = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]) * DG, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; M.BlockerYaw(V((a[0] + b[0]) / 2 + nx * 24, (a[1] + b[1]) / 2 + ny * 24, 420), V(l + 30, 60, 1500), yaw); } };
  const side = (e, y0, y1) => { const P = [], n = Math.max(2, Math.round((y1 - y0) / 200)); for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n); P.push([e * edge(y, e), y]); } return e < 0 ? P.reverse() : P; };      // (the water has to lie on the right of the way it is walked: x*uy, -ux)
  run(side(-1, START - 200, CANAL.y0), 'stone'); run(side(-1, CANAL.y1, MOUTH.y0), 'piles'); run(side(-1, MOUTH.y1, 11560), 'stone'); run(side(1, MOUTH.y1, 11560), 'stone');
  const xl = 5200; for (const [y, kind, d] of [[CANAL.y0, 'stone', 1], [CANAL.y1, 'piles', -1], [MOUTH.y0, 'piles', 1], [MOUTH.y1, 'stone', -1]]) { const a = -edge(y, -1) - 60, b = y === MOUTH.y1 ? edge(y, 1) + 60 : xl, w = y < 0 ? CANAL.w : MOUTH.w, P = d > 0 ? [[b, y], [a, y]] : [[a, y], [b, y]]; run(P, kind, { shut: false }); for (const [p, q] of [[a, -w], [w, b]]) M.Blocker(V((p + q) / 2, y + d * 22, 420), V(q - p, 60, 1500)); }
  { const [a, b, c, d] = BASIN; for (const P of [[[a, b], [c, b]], [[c, b], [c, d]], [[c, d], [a, d]], [[a, d], [a, b]]]) run(P.map((q) => q).reverse(), 'piles', { every: 610 }); }
  for (const e of [-1, 1]) { M.Blocker(V(e * (CANAL.w + 395), (CANAL.y0 + CANAL.y1) / 2, 420), V(60, 1100, 1500)); M.Blocker(V(e * (MOUTH.w + 34), (MOUTH.y0 + MOUTH.y1) / 2, 420), V(60, 1560, 1500)); }
  // bollards along the water with chain between them, but where the boats come in
  const byLane = (x, y, r) => LANES.some((l) => { const ux = l.on[0] - l.to[0], uy = l.on[1] - l.to[1], q = Math.hypot(ux, uy), t = clamp(((x - l.to[0]) * ux + (y - l.to[1]) * uy) / (q * q), 0, 1.4); return Math.hypot(l.to[0] + ux * t - x, l.to[1] + uy * t - y) < r; }), byGun = (x, y, r) => GUNS.some(([a, b]) => Math.hypot(a - x, b - y) < r);
  const chain = (P, y0, y1) => { const L = new Line(P, 0); let was = null, k = 0; for (let s = 150; s < L.L - 100; s += 300) { const [x, y, ux, uy] = L.at(s), X = x - uy * 34, Y = y + ux * 34, ok = !byLane(X, Y, 330) && !byGun(X, Y, 430) && y > y0 && y < y1; if (ok) { S(H.bollard(k % 4 === 1 ? 1 : 0), X, Y, k * 40); if (was) { const d = Math.hypot(X - was[0], Y - was[1]), a = Math.atan2(Y - was[1], X - was[0]) * DG; put(H.chainTo(Math.round(d / 10) * 10), (X + was[0]) / 2, (Y + was[1]) / 2, 0, a); } was = [X, Y]; k++; } else was = null; } };
  chain(side(-1, START + 100, CANAL.y0 - 150), -1e9, 1e9); chain(side(-1, CANAL.y1 + 150, MOUTH.y0 - 150), -1e9, 1e9); chain(side(-1, MOUTH.y1 + 150, 11200), -1e9, 1e9); chain(side(1, MOUTH.y1 + 150, 11200), -1e9, 1e9);

  // ---- the town: a row of houses on the quay, more of them up the hill, the road in between
  let hk = 3; const row = (y0, y1, skip = () => false) => { let y = y0; while (y < y1) { const k = [0, 2, 1, 5, 3, 4, 1, 0, 3, 5, 2][hk++ % 11], [w, d, H_] = H.HOUSE[k], W = w + 44; if (y + W > y1 + 160) break; const ym = y + W / 2, a = Math.atan2(edge(ym + 200, 1) - edge(ym - 200, 1), 400) * DG, x = edge(ym, 1) + d / 2 + 70; if (!skip(ym, W)) { put(H.house(k), x, ym, 0, -90 - a); glow(H.houseGlow(k), x, ym, 0, -90 - a); body(x + 12, ym, w + 24, d + 30, H_, -90 - a); } y += W + 10 + 60 * wv(hk * 3); } };
  row(-10500, CANAL.y0 - 330); row(CANAL.y1 + 330, MOUTH.y0 - 60);
  // the way in: a street of four houses, whale's ribs over the end of it; behind you the gate of the town
  for (const [e, y, k] of [[1, -11780, 2], [1, -12420, 0], [-1, -11800, 1], [-1, -12400, 5]]) { const [w, d, H_] = H.HOUSE[k], x = e * (760 + d / 2 + 60); put(H.house(k), x, y, 0, e > 0 ? -90 : 90); glow(H.houseGlow(k), x, y, 0, e > 0 ? -90 : 90); body(x, y, d + 30, w + 24, H_); } put(H.ribArch(), 0, -11330, 0, 180, 1.0); for (const e of [-1, 1]) round(e * 690, -11330, 120, 700); M.Solid(V(0, START - 60, 900), V(3600, 160, 3200), false); for (const e of [-1, 1]) M.Solid(V(e * 1380, START + 120, 900), V(560, 420, 3200), false, e * -24); put(H.quay(0, 1640), 0, -12990, 470, 180); 
  for (let y = -9800; y < MOUTH.y0 - 900; y += 120) for (const e of [1]) if (Math.abs(y - (CANAL.y0 + CANAL.y1) / 2) > 700 && (y % 600 === 0 || Math.abs(y + 9800) < 1)) M.Solid(V(edge(y, e) + 320, y, 900), V(160, 640, 3200), false, -Math.atan2(edge(y + 200, e) - edge(y - 200, e), 400) * DG);
  for (const [t, z0, n, far] of [[1060, 330, 17, 0], [1960, 730, 16, 1], [2900, 1200, 13, 1]]) for (let i = 0; i < n; i++) { const y = lerp(-11600, MOUTH.y0 + 500, (i + 0.5) / n) + 220 * (wv(i * 3 + t) - 0.5); if (Math.abs(y - (CANAL.y0 + CANAL.y1) / 2) < 480 && t < 1500) continue; const x = edge(clamp(y, -10650, MOUTH.y0), 1) + t + 120 * (wv(i + t) - 0.5), k = Math.floor(wv(i * 7 + t) * 6), z = Math.min(h(x, y), h(x - 260, y), h(x, y + 240), h(x, y - 240)); put(far ? H.houseFar(k) : H.house(k), x, y, z - 20, -90 + 14 * (wv(i * 5 + t) - 0.5), far ? 1 : 0.94); if (!far) glow(H.houseGlow(k), x, y, z - 20, -90 + 14 * (wv(i * 5 + t) - 0.5), 0.94); }
  for (let i = 0; i < 9; i++) { const x = -(1700 + 380 * i) - 300 * wv(i), y = START - 700 - 620 * wv(i * 3), k = i % 6, z = Math.min(h(x, y), h(x + 240, y), h(x, y + 240), h(x, y - 240)); put(H.houseFar(k), x, y, z - 20, 180 + 30 * (wv(i) - 0.5)); }

  // ---- the market
  { const [x, y] = PLAZA; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; put(H.quay(0, 160), x + Math.cos(a) * 200, y + Math.sin(a) * 200, 64, a * DG + 90, 1); } S(H.anchor(), x, y, 20, 2.1, 60); round(x, y, 220, 90); round(x, y, 106, 800); }
  for (const [x, y, a, k] of STALLS) { S(H.stall(k), x, y, a); body(x, y, 330, 170, 120, a); for (const u of [-1, 1]) for (const v of [-1, 1]) { const c = Math.cos(a / DG), s = Math.sin(a / DG); round(x + u * 165 * c - v * 85 * s, y + u * 165 * s + v * 85 * c, 29, 260, { walk: true }); } }
  for (const [p, x, y, a, r, H_] of GEAR) { S(p(), x, y, a); round(x, y, r * 0.8, H_); } for (const [i, [x, y]] of LAMPS.entries()) { S(H.lamp(), x, y, i * 30); const z = h(x, y); glow(H.lampGlow(), x, y, z, i * 30); round(x, y, 40, 380); light(x, y, z + 300, 0xffc070, 640, 0.24, 3600); }
  for (const [x, y, a, k] of [[-700, -10700, 160, 1], [900, -5050, 200, 2], [700, -3300, 20, 0], [-800, 2850, 190, 1], [800, 4850, 10, 0]]) { S(H.signs(k), x, y, a); round(x, y, 24, 230); } for (const [x, y, a] of [[-1250, -10650, 0], [2350, -9100, 60], [-1300, -7000, 100], [-1950, 300, 40], [1900, -3150, 0], [-600, 5000, 90], [1500, 9650, 20], [-1450, 7900, 140]]) S(H.coil(Math.abs(x) % 2), x, y, a); for (const [x, y, a] of [[2380, -8500, 82], [2300, -400, 88]]) { S(H.oarRack(), x, y, a - 180); body(x, y, 200, 70, 200, a); } for (const [x, y, k] of [[-1100, -6050, 0], [1650, -2250, 1], [-1300, 150, 2], [1500, 7900, 0]]) { S(H.netPile(k), x, y, k * 70, 1.1); }
  // ---- the crane; the canal goes on into the town, boats in it, a bridge of stone over it far back
  put(H.crane(), CRANE[0], CRANE[1], 0, CRANE[2]); body(CRANE[0], CRANE[1], 480, 480, 1200, CRANE[2]); { const a = CRANE[2] / DG, c = Math.cos(a), s = Math.sin(a), u = 311, v = 40; round(CRANE[0] + u * c - v * s, CRANE[1] + u * s + v * c, 130, 470); }
  for (const [x, y, k, c, a] of [[2150, -3800, 0, 1, 80], [2900, -4260, 2, 3, 96], [4000, -3900, 1, 0, 84], [-1700, -4280, 0, 2, 100]]) put(H.moored(k, c), x, y, SEAZ + [20, 62, 58][k], a);
  // ---- the docks: a ship on the stocks, boats in the basin and along the piles
  put(H.stocks(), STOCK[0], STOCK[1], 0, 0, 0.94); body(STOCK[0], STOCK[1], 640, 1440, 900); for (const e of [-1, 1]) body(STOCK[0] + e * 366, STOCK[1], 120, 1130, 260); put(H.moored(1, 1), -300, 120, SEAZ + 62, 6, 1.15); put(H.moored(0, 4), -650, -640, SEAZ + 20, 100); for (const e of [-1, 1]) round(e < 0 ? BASIN[0] - 120 : BASIN[2] + 120, e * 640, 20, 60, { walk: true });
  for (const [x, y, k, c, a] of [[-2980, -2420, 0, 5, 10], [-3150, -340, 1, 5, 176], [-3020, 1700, 2, 1, -6], [-2950, -9250, 1, 2, 12], [-3020, -7480, 0, 0, 174], [2500, 4900, 0, 3, 20], [2560, 6650, 1, 0, 172], [2620, 8450, 2, 4, 8]]) put(H.moored(k, c), x, y, SEAZ + [20, 62, 58][k], a); for (const [x, y, a, L] of [[-2690, -7000, -90, 760], [-2860, 250, -90, 700], [2230, 6960, 90, 700], [2200, 8900, 92, 620]]) put(H.jetty(L, L > 700 ? 1 : 0), x, y, -14, a);
  // (NOTES 613) lines of signal flags: from the mast in the basin to the lamps round the docks, along the market's edge, and down from the lighthouse
  { const line = (a, b, k) => { const L = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10) * 10; put(H.flagLine(L, Math.round((b[2] - a[2]) / 10) * 10, k), a[0], a[1], a[2], Math.atan2(b[1] - a[1], b[0] - a[0]) * DG); }, lamp = (i) => [LAMPS[i][0], LAMPS[i][1], 350], MAST = [-284, 29, SEAZ + 62 + 1.15 * 872];
    for (const [i, k] of [[7, 0], [8, 1], [9, 2], [10, 0], [11, 1]]) line(MAST, lamp(i), k); for (const [i, j, k] of [[2, 3, 0], [3, 4, 1], [4, 5, 2]]) line(lamp(i), lamp(j), k); for (const [i, k] of [[16, 0], [17, 1], [18, 2], [19, 0]]) { const [x, y, z] = lamp(i), a = Math.atan2(y - LIGHT[1], x - LIGHT[0]); line([LIGHT[0] + Math.cos(a) * 356, LIGHT[1] + Math.sin(a) * 356, 2018], [x, y, z], k); } }
  // ---- the breakwater: rocks heaped against its foot, the lighthouse on its head
  for (let y = MOUTH.y1 + 300; y < 11500; y += 230) for (const e of [-1, 1]) { const x = e * (edge(y, e) + 230 + 90 * wv(y + e)), n = Math.floor(y / 230); if (byLane(x, y, 420)) continue; put(S7.rock(n + (e > 0 ? 2 : 0)), x, y + 60 * (wv(y * 3) - 0.5), SEAZ - 40, n * 77, 0.9 + 0.5 * wv(y * 0.7 + e)); } for (let i = 0; i < 9; i++) { const a = -0.25 + i / 8 * 3.64, r = 860 + 90 * wv(i); put(S7.rock(i), Math.cos(a) * r, 11150 + Math.sin(a) * r * 0.9, SEAZ - 30, i * 60, 1.4); }
  put(H.lighthouse(), LIGHT[0], LIGHT[1], 0, 0); round(LIGHT[0], LIGHT[1], 470, 2600); glow(H.lightPanes(), LIGHT[0], LIGHT[1], 0, 0); M.Blocker(V(0, 11020, 500), V(3600, 60, 1500));

  // ---- the sea's own: stacks of rock, buoys, gulls on posts, weed and coral that came with them
  for (const [i, [x, y, k, s]] of [[-6300, -10900, 1, 1.0], [-7600, -9700, 0, 1.1], [-10800, -5600, 2, 1.4], [-12500, -800, 1, 1.5], [-10900, 3000, 3, 1.3], [-12800, 6900, 0, 1.6], [-7000, 11700, 1, 1.0], [-5200, 13200, 0, 1.3], [5600, 12600, 2, 1.3], [8300, 9000, 3, 1.4], [9900, 5400, 1, 1.4], [7300, 4700, 4, 1.2]].entries()) put(S7.stack(k), x, y, SEAZ - 60, i * 70, s);
  for (const [i, [x, y]] of [[-3900, -7600], [-4300, -5200], [-4100, 2900], [-3700, 4500], [3300, 5200], [-3600, -1500]].entries()) put(S7.buoy(i), x, y, SEAZ + 10, i * 40);
  { const tip = (i) => [LAMPS[i][0] + 31 * Math.cos(i * Math.PI / 6), LAMPS[i][1] + 31 * Math.sin(i * Math.PI / 6), 449];   // on the tip of a lamp's hat
    for (const [i, [x, y, z]] of [[-1480, -9700, 157], tip(3), tip(8), tip(14), [1690, -9545, 275], [-1720, -6440, 181], [680, 5410, 181], [-14, -4062, 1668]].entries()) put(S7.gullSit(i), x, y, z, i * 70 + 90, 1.25); }
  for (const [i, [x, y, k, s]] of [[-2330, -10550, 0, 1.0], [-2480, -7050, 2, 1.0], [2420, -6650, 1, 1.1], [-2100, -4760, 4, 0.9], [2300, -3350, 3, 0.8], [-2480, -1800, 1, 1.0], [-2560, 1250, 0, 1.1], [-1150, 750, 2, 0.9], [2250, 2650, 4, 1.0], [-1950, 2750, 5, 0.9], [-1680, 5250, 7, 1.0], [1750, 5150, 5, 1.0], [1950, 7150, 6, 1.0], [-1900, 8150, 9, 0.9], [1800, 9750, 0, 1.0], [-1500, 9950, 8, 0.8]].entries()) { S(S7.coral(k), x, y, i * 50, s); round(x, y, 70 * s, 110); }
  { const L = new Line(side(-1, START + 200, CANAL.y0 - 200), 0), D = new Line(side(-1, CANAL.y1 + 200, MOUTH.y0 - 200), 0); for (const [Q, n] of [[L, 5], [D, 5]]) for (let i = 0; i < n; i++) { const [x, y, ux, uy] = Q.at((i + 0.3 + 0.4 * wv(i)) * Q.L / n), yaw = Math.atan2(uy, ux) * DG; void yaw; put(S7.drape(300, i), x + uy * 62, y - ux * 62, 18, Math.atan2(uy, ux) * DG + 180, 1); } }
  const free = (x, y, r) => land(x, y) && open(x, y, r) && !gapIn(x, y); K.scatter(70, [-HX, START, HX, 10400], 300, (x, y) => free(x, y, 40), (x, y, i) => S(S7.tide(i), x, y, i * 47, 0.8 + 0.5 * wv(i * 5)));
  const spots = { spawn: [0, -11000], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-620, 9750], bench: [620, 9750], benchYaw: 180, chest: [-620, 9750], chestYaw: 180, ammo: [-820, -10550], ammoYaw: 160, ammoMore: [[-760, -4900, 170], [900, -3200, 20], [-760, 2700, 170], [850, 4950, 0], [-900, 7300, 90]], ammo2: [1050, -7700, 60], press: [0, 10180], pressYaw: 90 };
  return { terrain: Tn, spots, noSector: true, keep: [[0, -11000, 700], [HOOKAT[0], HOOKAT[1], 1000], [0, MOUTH.pin, 1100]], turf: false };
}
// the wind: spray off the sea, a thin rain, haze over the water
export function harborAir(g, dt, A) {
  const c = g.camera.position, st = (harborAir.st ||= { d: 0, r: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q = g.descent && g.descent.rule, wet = Q && Q.day ? 1 - Q.day : 1; st.d += dt * 5; st.r += dt * 46 * wet; while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2600 * Math.sqrt(Math.random()), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, y = Math.max(A.terrain.H(x, z), SEAZ + 20); g.fx.add({ pos: new THREE.Vector3(x, y + rnd(20, 120), z), vel: new THREE.Vector3(rnd(160, 300), rnd(6, 34), rnd(-50, 60)), drag: 0.1, life: rnd(2.2, 3.6), size0: rnd(90, 190), size1: rnd(300, 480), rot: rnd(0, 360), c0: [0.86, 0.92, 0.94, 0.11], c1: [0.86, 0.92, 0.94, 0], fadeIn: 1, fadeOut: 1.4, tex: 'FX_Smoke', mist: true }); }
  while (st.r > 1) { st.r -= 1; const a = rnd(0, 6.283), r = 160 + 1100 * Math.sqrt(Math.random()); g.fx.add({ pos: new THREE.Vector3(c.x + Math.cos(a) * r - 120, c.y + rnd(260, 620), c.z + Math.sin(a) * r), vel: new THREE.Vector3(rnd(250, 330), rnd(-1500, -1250), rnd(-30, 40)), gravity: 0, life: 0.62, mode: 'streak', size0: 4, size1: 4, stretch: 22, c0: [0.86, 0.94, 1, 0.30], c1: [0.86, 0.94, 1, 0.16], tex: 'FX_Disc', kind: 'sprite' }); }
}
void Rot;
