// (NOTES 490) Chapter 4, Under the Hill, the first map: Copperdeep, the gnomes' copper mine, the morning after the roundhouse. The engine has brought you up the
// line and into the hill as far as there are rails. Three places, each further down than the one before: the upper gallery, where the rock is won
// with powder; the great shaft, with daylight coming down it from the top of the hill and the cages going up and down it; and the old deep, where
// they dug too far, and where something has been under the floor ever since.
//
// Local frame: x across, y the way you go. The upper two stand at 0, the deep lies at DEEP.
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, sst, mixc } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_pit.js';
import * as X from './props_shaft.js';
import * as D from './props_deep.js';

const { PC, BW, BH, LAY, GZ, wv, lerp } = P;
export const A = { X: 4800, Y0: -13800, Y1: -7700, H: 2300 }, PASS = 2400, B = { x: 0, y: -2400, R: 4400, r: 1300, H: 2600 }, DEEP = -700, C = { x: 0, y: 9600, R: 4200, H: 1700 }, TUN = [900, 1900], DOORW = 1000, DOORH = 1700;
export const YM = (A.Y0 + A.Y1) / 2, WAGON = [0, -8560], WD = 215;   // the hall's middle; the powder wagon; how far the face of a wall stands out from its line
// the way down: from the ring to the deep
export const RAMP = new Line([[0, 1700, 0], [0, 2350, 0], [560, 3300, -190], [-460, 4450, -500], [0, 5350, DEEP], [0, 6000, DEEP]], 3), RW = 1080;
// the bays: where the middle of each mouth is, which way its wall is turned (so that its face looks into the hall), and which side its chute comes down on
// where the great machines stand, in degrees from the east; how far out the winding engine is
export const WINA = 146, WINR = 3560, PUMA = 44, HOUA = -10;
export const BAYS = [[-A.X, -12100, 90, 1], [A.X, -12100, -90, -1], [-A.X, -9300, 90, -1], [A.X, -9300, -90, 1]].map(([x, y, yaw, e], i) => { const a = yaw / 57.2958, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c]; return { i, x, y, yaw, e, at, plunge: at(0, -2300), hue: [0xc23a26, 0xe2a82e, 0x3f86a8, 0x5c9a3e][i] }; });
export const FUSES = BAYS.map((Q) => new Line([Q.plunge, Q.at(60 * Q.e, -1800), Q.at(-170 * Q.e, -1250), Q.at(130 * Q.e, -700), Q.at(20, -330)], 2));
const inBay = (x, y) => BAYS.some((Q) => { const u = (x - Q.x) * Math.cos(Q.yaw / 57.2958) + (y - Q.y) * Math.sin(Q.yaw / 57.2958), v = -(x - Q.x) * Math.sin(Q.yaw / 57.2958) + (y - Q.y) * Math.cos(Q.yaw / 57.2958); return Math.abs(u) < BW - 70 && v > -WD - 160 && v < 3 * LAY + 260; });
export const land = (x, y) => (Math.abs(x) < A.X - WD - 80 && y > A.Y0 + WD + 60 && y < A.Y1 - WD - 60) || (Math.abs(x) < PASS - 260 && y > A.Y1 - 400 && y < B.y - 3000) || ((d) => d > B.r + 330 && d < B.R - WD - 80)(Math.hypot(x - B.x, y - B.y)) || (y > 1500 && y < 6100 && RAMP.near(x, y).d < RW - 90) || Math.hypot(x - C.x, y - C.y) < C.R - 150 || (y < A.Y1 && inBay(x, y));
// the flat stones in the deep: [x, y, how far across each way]. What lives under the floor cannot come up through them (worm.js)
export const SLABS = [[0, 7350, 600], [-2150, 8150, 540], [2200, 8250, 560], [-2750, 10250, 560], [40, 9750, 680], [2700, 10500, 550], [-1330, 11750, 560], [1400, 11900, 580]];
// what glows down there: which sort, at how many degrees, how far out
const CAPS = [[0, -66, 3560], [1, -38, 3700], [2, -5, 3640], [3, 14, 3720], [4, 40, 3600], [5, 74, 3560], [0, 107, 3560], [1, 137, 3680], [2, 172, 3640], [3, 188, 3730], [4, 217, 3600], [5, 246, 3560], [1, 30, 1500], [4, 210, 1450], [2, 322, 2050], [3, 128, 1900]];
export const GAP_S = 18, GAP_N = 8.6;   // half as wide as the ways into and out of it, in degrees
const css = (h) => '#' + (h & 0xffffff).toString(16).padStart(6, '0'), pick = P.pick;
function height(x, y) {
  const d = Math.hypot(x - B.x, y - B.y); if (d < B.r + 160) return lerp(-4400, 0, sst(B.r + 40, B.r + 150, d));
  if (y > 1500) { let z = DEEP * sst(2250, 5500, y) + 46 * hills(x, y, 1500, 5) * sst(5600, 7200, y);   /* (by how far north it is alone: by the nearest place on the line there was a step at the inside of each bend) */ if (y > 6500) for (const [u, v, r] of SLABS) { const e = Math.hypot(x - u, y - v); if (e < r + 170) z = lerp(z, DEEP + 34, 1 - sst(r - 10, r + 170, e)); } return z; }
  return y < A.Y1 + 200 ? 26 * hills(x, y, 1700, 3) * (1 - Math.exp(-((x / 420) ** 2))) : 0;
}
function paint(Q) {
  const g = Q.g, cell = (x, y, w, h, c) => { g.fillStyle = css(c); g.fillRect(x, y, w, h); }, circ = (x, y, r, c) => { g.fillStyle = css(c); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, line = (L, w, c) => { g.strokeStyle = css(c); g.lineWidth = w; g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  Q.all(0x4c382d);
  // ---- the upper gallery: trodden earth, stone dust by the walls, planks where they walk, green water in the low places
  cell(-A.X - 300, A.Y0 - 400, 2 * A.X + 600, A.Y1 - A.Y0 + 1700, 0x6b4d3b); Q.blots(150, 160, 760, [0x755543, 0x5f4434, 0x7e5e4a, 0x684a3a], 0.5, null, [-A.X, A.Y0, A.X, A.Y1 + 900]); Q.blots(60, 60, 240, [0x8a6a52, 0x553c2f], 0.45, null, [-A.X, A.Y0, A.X, A.Y1 + 900]);
  for (const e of [-1, 1]) for (let i = 0; i < 46; i++) Q.blot(e * (A.X - 150 - 420 * wv(i * 3 + e)), A.Y0 + (A.Y1 - A.Y0) * wv(i * 7 + e), 90 + 230 * wv(i), pick([0x8c6b56, 0x997860, 0x7b5c4a], i), 0.7, 0.7, wv(i) * 3); for (let i = 0; i < 40; i++) Q.blot(-A.X + 2 * A.X * wv(i * 5), (i % 2 ? A.Y1 - 120 : A.Y0 + 120) - (i % 2 ? 1 : -1) * 380 * wv(i * 3), 90 + 210 * wv(i), pick([0x8c6b56, 0x997860], i), 0.6, 0.7, wv(i) * 3);
  for (let i = 0; i < 760; i++) circ(-A.X + 2 * A.X * wv(i * 3.3 + 1), A.Y0 + (A.Y1 + 900 - A.Y0) * wv(i * 5.1 + 2), 6 + 15 * wv(i * 7), pick([0xa07e66, 0x543c30, 0xc87a44, 0x86644f, 0x58907c], i * 2));
  for (const F of FUSES) { g.globalAlpha = 0.5; Q.stroke(F, 210, 0x7d5c48, 0.7, { rag: 0.3 }); g.globalAlpha = 1; } for (const q of BAYS) { const [x, y] = q.at(0, -420); Q.blot(x, y, 1150, 0x5a4236, 0.55, 0.8, q.yaw / 57.3); Q.blot(x, y, 760, 0x3f2e28, 0.6, 0.8, q.yaw / 57.3, 0.4); }
  // the line that runs up the middle of it
  cell(-330, A.Y0 - 1600, 660, WAGON[1] - A.Y0 + 2300, 0x584237); Q.blots(70, 40, 150, [0x6d5445, 0x4a372d, 0x7d6250], 0.8, null, [-330, A.Y0, 330, WAGON[1] + 600]);
  for (const [x, y, r] of [[-3100, -10640, 260], [3350, -13250, 230], [1500, -8900, 210], [-1700, -13180, 190]]) { Q.blot(x, y, r * 1.35, 0x4a3a30, 0.8, 0.7, 1); Q.blot(x, y, r, 0x3a7468, 1, 0.66, 1); Q.blot(x - r * 0.12, y + r * 0.1, r * 0.62, 0x58a08c, 0.7, 0.6, 1); }
  // ---- the ring: setts in circles round the shaft, worn to earth toward the wall
  circ(B.x, B.y, B.R + 200, 0x66493a); for (let i = 0; i < 90; i++) { const a = wv(i * 3) * 6.283, d = 3000 + 1500 * wv(i * 5); Q.blot(B.x + Math.cos(a) * d, B.y + Math.sin(a) * d, 130 + 380 * wv(i), pick([0x755543, 0x5f4434, 0x7e5e4a], i), 0.5, 0.7, a); }
  Q.bed((q) => { q.arc(B.x, B.y, 2756, 0, 7); q.arc(B.x, B.y, B.r + 296, 7, 0, true); });
  for (let r = B.r + 300, j = 0; r < 3350; r += 128, j++) { const n = Math.round(6.283 * r / 190); for (let i = 0; i < n; i++) { const a0 = (i + (j % 2) * 0.5 + 0.035) / n * 6.283, a1 = (i + (j % 2) * 0.5 + 0.965) / n * 6.283, k = wv(i * 1.7 + j * 9.1); if (r > 2850 && k > 0.62 - (r - 2850) / 900) continue; g.fillStyle = css(mixc(mixc([0x8a7a6c, 0x7c6c60, 0x96867a, 0x6f6056][Math.floor(k * 4)], 0x3e2e28, 0.12), 0x66493a, 0.8 * sst(2500, 3350, r))); const go = (q, d) => { const e = d / (r + 64); q.arc(B.x, B.y, r + 122 - d, a0 + e, a1 - e); q.arc(B.x, B.y, r + 6 + d, a1 - e, a0 + e, true); q.closePath(); }; g.beginPath(); go(g, 0); g.fill(); if (r > 2700) Q.bed((q) => go(q, -11)); Q.stone(go, 58); } }
  circ(B.x, B.y, B.r + 290, 0x3a2c26);
  // ---- the way down, and the deep: loose dark earth, turned over and over
  Q.stroke(RAMP, 2 * RW + 500, 0x5c4336, 1); Q.stroke(RAMP, 1500, 0x6b4e3e, 0.8, { rag: 0.3 }); Q.stroke(RAMP, 560, 0x4c392f, 1, { rag: 0.1 }); circ(C.x, C.y, C.R + 300, 0x54474a); Q.blots(170, 130, 620, [0x62545a, 0x483c42, 0x6e5f60, 0x524449], 0.6, null, [-C.R, C.y - C.R, C.R, C.y + C.R]); for (let i = 0; i < 60; i++) { const a = i * 2.399, d = i % 3 ? C.R * (0.8 + 0.16 * wv(i)) : 1000 + 900 * wv(i * 3); Q.blot(C.x + Math.cos(a) * d, C.y + Math.sin(a) * d, 130 + 260 * wv(i * 5), pick([0x35584c, 0x2c4c46, 0x456652], i), 0.5, 0.7, a); } for (let i = 0; i < 420; i++) { const a = wv(i * 3) * 6.283, d = C.R * Math.sqrt(wv(i * 7)); circ(C.x + Math.cos(a) * d, C.y + Math.sin(a) * d, 6 + 15 * wv(i), pick([0x6e5444, 0x2f221c, 0x7a5c4a, 0x3f6458], i * 2)); } for (const [x, y, r] of SLABS) { Q.blot(x, y, r * 1.5, 0x43383e, 0.7, 0.9, 1); }
  void line;
  // the light that lies on it: under each lamp, round the shaft where the day comes down, and by what glows in the deep
  const pool = (x, y, r, c, k) => { const G2 = g.createRadialGradient(x, y, 0, x, y, r); G2.addColorStop(0, `rgba(${c},${k})`); G2.addColorStop(0.35, `rgba(${c},${k * 0.72})`); G2.addColorStop(0.7, `rgba(${c},${k * 0.22})`); G2.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G2; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  g.save(); g.globalCompositeOperation = 'lighter'; for (const y of [-13350, -10700, -8250]) for (const x of [-3500, -1150, 1150, 3500]) pool(x, y, 1500, '255,170,84', 0.2); for (const a of [20, 70, 110, 160, 200, 248, 292, 340]) pool(B.x + Math.cos(a / 57.2958) * 3350, B.y + Math.sin(a / 57.2958) * 3350, 1200, '255,170,84', 0.17); pool(B.x, B.y, 3300, '196,214,255', 0.24); for (const [, a, r] of CAPS) pool(C.x + Math.cos(a / 57.2958) * r, C.y + Math.sin(a / 57.2958) * r, r > 3000 ? 1150 : 1000, '60,232,206', 0.3); g.restore();
}
export function buildCopper(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 1700, height, paint, stones: true, rock: 0x5a4238, rock2: 0x46342c, px: 9.4 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 486), { S, put, glow, body, round, lit, light, h } = K, LAMP = { r: 1, g: 0.74, b: 0.4 };
  const pair = (Q, x, y, z = 0, yaw = 0, s = 1) => { put(Q[0], x, y, z, yaw, s); glow(Q[1], x, y, z, yaw, s); };
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // a straight wall you cannot go through, from (x0, y0) to (x1, y1), its body to the left of that way, z0 to z1
  const stop = (x0, y0, x1, y1, z0 = -80, z1 = 2700, t = 600) => { const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l; M.Solid(V((x0 + x1) / 2 - uy * t / 2, (y0 + y1) / 2 + ux * t / 2, (z0 + z1) / 2), V(l, t, z1 - z0), false, Math.atan2(uy, ux) * 57.2958); };

  // ================================================================ the upper gallery
  const LA = A.Y1 - A.Y0, U = BAYS.map((Q) => (Q.x < 0 ? Q.y - YM : YM - Q.y)), hole = (u) => [u - BW, u + BW, BH];
  put(P.wall(LA + 60, A.H, 3, [hole(U[0]), hole(U[2])]), -A.X, YM, 0, 90); put(P.wall(LA + 60, A.H, 8, [hole(U[1]), hole(U[3])]), A.X, YM, 0, -90); { const w = A.X - P.FW + 60; for (const e of [-1, 1]) put(P.wall(w, A.H, e > 0 ? 5 : 14, []), e * (P.FW + w / 2), A.Y1, 0, 0); } put(P.wall(2 * A.X + 60, A.H, 21, [[-TUN[0], TUN[0], TUN[1]]]), 0, A.Y0, 0, 180); put(P.roof(A.X, LA / 2, A.H, 900, 4), 0, YM, 0); M.Solid(V(0, YM, A.H + 420), V(2 * A.X, LA, 240), false);
  // what stops you: along each wall, over and round each bay
  for (const e of [-1, 1]) { const Q = BAYS.filter((q) => Math.sign(q.x) === e).sort((a, b) => a.y - b.y), Y = [A.Y0 - 200, Q[0].y - BW, Q[0].y + BW, Q[1].y - BW, Q[1].y + BW, A.Y1 + 200], x = e * (A.X - WD), seg = (a, b, z0) => (e < 0 ? stop(x, a, x, b, z0) : stop(x, b, x, a, z0)); seg(Y[0], Y[1]); seg(Y[1], Y[2], BH); seg(Y[2], Y[3]); seg(Y[3], Y[4], BH); seg(Y[4], Y[5]);
    if (e < 0) { stop(-P.FW, A.Y1 - WD, -A.X, A.Y1 - WD, -80, 2700, -600); } else stop(A.X, A.Y1 - WD, P.FW, A.Y1 - WD, -80, 2700, -600); }
  for (const e of [-1, 1]) { const x0 = e * TUN[0], x1 = e * (A.X + 100); M.Solid(V((x0 + x1) / 2, A.Y0 + WD - 300, 1300), V(Math.abs(x1 - x0), 600, 2800), false); } M.Solid(V(0, A.Y0 + WD - 300, TUN[1] + 500), V(2 * TUN[0] + 20, 600, 1000), false);
  // the bays: what is in them is the rule's (rules_mine.js), round them is the rock's
  for (const Q of BAYS) { put(P.bayIn(Q.i), Q.x, Q.y, 0, Q.yaw); put(P.set(BW, BH, Q.i, 80), ...Q.at(0, -WD - 40), 0, Q.yaw); { const [x, y] = Q.at(0, -WD - 130); put(P.tally(Q.i + 1), x, y, BH - 130, Q.yaw); } const D = 3 * LAY + 420; for (const e of [-1, 1]) { const [x, y] = Q.at(e * (BW + 40 + 200), D / 2); M.Solid(V(x, y, BH / 2), V(400, D, BH + 200), false, Q.yaw); } { const [x, y] = Q.at(0, D + 160); M.Solid(V(x, y, BH / 2), V(2 * BW + 300, 400, BH + 200), false, Q.yaw); const [u, v] = Q.at(0, D / 2); M.Solid(V(u, v, BH + 120), V(2 * BW + 200, D, 240), false, Q.yaw); }
    const f = Q.at(-420 * Q.e, 0); put(P.chute(Q.e), f[0], f[1], 0, Q.yaw); { const [x, y] = Q.at(-420 * Q.e - 380 * Q.e, -370); body(x, y, 900, 260, 1200, Q.yaw); }
    const F = Q.plunge; put(P.plunger(), F[0], F[1], h(...F), Q.yaw); body(F[0], F[1], 330, 280, 500, Q.yaw); { const [x, y] = Q.at(190, -2300); round(x, y, 26, 500); } }
  FUSES.forEach((L, i) => put(P.fuse('f' + i, L, h), 0, 0, 0));
  // the galleries over them
  for (const e of [-1, 1]) { put(P.gallery(LA - 500, e > 0 ? 3 : 0), e * A.X, YM, GZ, e < 0 ? 90 : -90); M.Solid(V(e * (A.X - P.GD / 2), YM, GZ - 60), V(P.GD, LA - 500, 130), false); put(P.ladder(GZ), e * (A.X - 480), YM + 60, 0, e < 0 ? 90 : -90); body(e * (A.X - 640), YM + 60, 120, 360, 900, 0); }
  // what holds the roof up
  for (const [j, y] of [-13350, -10700, -8250].entries()) { put(P.beam(2 * A.X, j), 0, y, 1980); for (const e of [-1, 1]) { S(P.post(1980, j * 2 + (e > 0 ? 1 : 0)), e * 2350, y, 0, 1); round(e * 2350, y, 160, 2000); } for (const x of [-3500, -1150, 1150, 3500]) { pair(P.lamp(330), x, y, 1985); lit(x, y, 1480, LAMP, 2500); } }
  for (const y of [-13200, -10700, -8250]) for (const e of [-1, 1]) light(e * 2400, y, 1560, 0xffb45c, 3000, 0.42);
  // the line, the tunnel it comes out of, and the engine that brought you
  put(P.track('main', new Line([[0, A.Y0 - 2400], [0, WAGON[1] + 420]], 1), (x, y) => h(0, Math.max(y, A.Y0 - 200))), 0, 0, 0);
  pair(X.bore(TUN[0], TUN[1], 2600), 0, A.Y0 - 120); pair(X.pitEngine(), 0, A.Y0 + 60, P.RAILZ); M.Solid(V(0, A.Y0 + 70, 340), V(420, 1290, 680), false); M.Solid(V(0, A.Y0 - 60, TUN[1] / 2), V(2 * TUN[0] + 60, 300, TUN[1] + 100), false); for (const e of [-1, 1]) { put(X.barrier(330, e + 1), e * 560, A.Y0 + WD - 40, 0, 180 + e * 5); body(e * 560, A.Y0 + WD - 40, 700, 260, 340, 0); } lit(0, A.Y0 + 900, 420, { r: 1, g: 0.85, b: 0.6 }, 1500);
  // what stands about: against the walls, out of the way of anybody running
  for (const [k, x, y, yaw, load] of [[0, -900, -13330, 4, 1], [1, -1330, -13350, -6, 2], [2, 1000, -13320, 8, 0]]) { S(P.tub(load, k), x, y, yaw, 1.2); body(x, y, 390, 560, 360, yaw); }
  for (const [k, x, y, r, hh, l] of [[1, -4230, -13380, 420, 330, 1], [2, 4200, -13350, 460, 360, 1], [3, -4250, -10720, 340, 250, 1], [4, 4290, -10650, 380, 270, 0], [5, -4330, -8110, 440, 320, 0], [6, 4330, -8120, 480, 350, 1]]) { S(P.heap(k, r, hh, l), x, y, k * 50); round(x, y, r * 0.7, hh * 0.72); }
  for (const [k, x, y, yaw] of [[0, -2880, -13500, 180], [1, 2900, -13500, 180], [2, 3300, -8000, 0]]) { S(P.tools(k), x, y, yaw); body(x, y, 960, 130, 560, yaw); }
  for (const [k, n, x, y, yaw] of [[0, 4, -4180, -11380, 90], [1, 3, 4190, -9960, 90], [2, 5, -2950, -8080, 4]]) { S(P.ingots(n, k), x, y, yaw); body(x, y, 460, 420, n * 58, yaw); }
  for (const [k, x, y, yaw, sc] of [[0, -3560, -13360, 10, 1], [1, -3560, -13120, -14, 0.8], [2, 3700, -13440, -8, 1.1], [0, 2230, -13460, 24, 0.9], [1, -4260, -8560, 70, 1]]) { S(P.crate(k, 1), x, y, yaw, sc); body(x, y, 290 * sc, 220 * sc, 225 * sc, yaw); }
  { const [x, y] = [1880, -13440]; pair(P.tea(), x, y, h(x, y), 170); round(x, y, 140, 330); } for (const [x, y, yaw] of [[-2010, -12900, 40], [2030, -8480, -130]]) { S(P.cage(), x, y, yaw); put(P.birdie(), ...((a) => [x + Math.sin(a) * 180, y - Math.cos(a) * 180])(yaw / 57.2958), h(x, y) + 330, yaw + 50, 1); round(x, y, 40, 600); }

  for (let i = 0; i < 54; i++) { const e = i % 2 ? 1 : -1, x = e * (520 + 3850 * wv(i * 3 + 1)), y = lerp(A.Y0 + 420, A.Y1 - 420, wv(i * 5 + 2)); S(P.gravel(i % 8), x, y, i * 47, 0.8 + 0.7 * wv(i)); }
  // ================================================================ the great shaft
  const E = 57.2958, on = (a, r) => [B.x + Math.cos(a / E) * r, B.y + Math.sin(a / E) * r], face = (a) => a - 90, sa = Math.asin(PASS / B.R) * E, na = Math.asin(DOORW / B.R) * E;   // face(a): the turn of a thing at a degrees that looks at the middle
  put(P.ringWall(B.R, -90, 90, B.H, 31, [[-90, -90 + sa, 2300], [90 - na, 90, DOORH]]), B.x, B.y, 0); put(P.ringWall(B.R, 90, 270, B.H, 37, [[90, 90 + na, DOORH], [270 - sa, 270, 2300]]), B.x, B.y, 0);
  { const y1 = B.y - Math.sqrt(B.R ** 2 - PASS ** 2), l = y1 - A.Y1 + 260, m = (A.Y1 + y1) / 2; for (const e of [-1, 1]) { put(P.wall(l, 2360, 41 + e, []), e * PASS, m, 0, -e * 90); M.Solid(V(e * (PASS + 100), m, 1200), V(600, l, 2600), false); } put(P.roof(PASS - 100, l / 2 - 100, 2320, 160, 9), 0, m, 0); M.Solid(V(0, m, 2700), V(2 * PASS, l + 400, 300), false); }
  put(X.dome(B.R, B.H, 1560, 900, 5), B.x, B.y, 0); put(X.well(1560, B.H + 700, 8600, 6), B.x, B.y, 0); glow(X.dayDisc(1720), B.x, B.y, 8560); put(X.well(X.SR, -4300, -40, 7, 0.86), B.x, B.y, 0); put(X.kerb(), B.x, B.y, 0); put(X.railing(), B.x, B.y, 0); put(X.headframe(), B.x, B.y, 0);
  // (what stops you: as many flat lengths as it takes from one way through to the next, none of them reaching into it)
  const arc = (a0, a1, r, cy2, z0, hh, step = 13) => { const n = Math.ceil((a1 - a0) / step), da = (a1 - a0) / n; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * da, w = 2 * r * Math.tan(da / 2 / E); M.Solid(V(Math.cos(a / E) * (r + 300), cy2 + Math.sin(a / E) * (r + 300), z0 + hh / 2), V(w + (i && i < n - 1 ? 60 : 0), 600, hh), false, a - 90); } };
  arc(-90 + sa, 90 - na, B.R - WD, B.y, -100, 3200); arc(90 + na, 270 - sa, B.R - WD, B.y, -100, 3200); M.Solid(V(0, B.y + B.R - WD + 300, DOORH + 700), V(2 * DOORW + 200, 600, 1400), false);
  for (let i = 0; i < 16; i++) { const a = i * 22.5, [x, y] = on(a, X.SR + 40); M.BlockerYaw ? M.BlockerYaw(V(x, y, 1500), V(560, 60, 3200), face(a)) : M.Solid(V(x, y, 1500), V(560, 60, 3200), false, face(a)); }
  for (const a of [45, 135, 225, 315]) { const [x, y] = on(a, X.HF.leg); body(x, y, 440, 440, 200, 0); const [u, v] = on(a, X.HF.leg - 60); M.Solid(V(u, v, 900), V(250, 250, 1500), false, a); }
  for (const d of X.LAND) for (const e of [1]) { const [x, y] = on(d + e * 17.5, X.SR + 300); pair(X.bellPost(), x, y, 0, face(d) + 180); round(x, y, 60, 640); }
  // against its wall: the winding engine, the pump, the miners' house, the hoppers
  { const [x, y] = on(WINA, WINR); put(X.winderBed(), x, y, 0, face(WINA)); body(x, y, 1960, 1080, 780, face(WINA)); } { const [x, y] = on(PUMA, 3640); pair(X.pumpHouse(), x, y, 0, face(PUMA)); body(...on(PUMA, 3700), 1180, 880, 1440, face(PUMA)); for (const e of [-1, 1]) { const a = face(PUMA) / E, u = e * (X.PUMP.L - 30); round(x + Math.cos(a) * u - Math.sin(a) * 60, y + Math.sin(a) * u + Math.cos(a) * 60, e > 0 ? 190 : 290, e > 0 ? 800 : 150); } }
  { const [x, y] = on(HOUA, 3830); pair(X.minersHouse(), x, y, 0, face(HOUA)); body(...on(HOUA, 3850), 1640, 640, 860, face(HOUA)); lit(...on(HOUA, 3300), 460, LAMP, 1500); }
  for (const [k, a, r] of [[0, 207, 3880], [1, 221, 3890]]) { const [x, y] = on(a, r); put(X.hopper(k), x, y, 0, face(a)); body(x, y, 960, 640, 1240, face(a)); const [u, v] = on(a, r - 500); S(P.tub(k, k + 1), u, v, face(a) + 90, 1.2); body(u, v, 390, 560, 360, face(a) + 90); }
  { const [x, y] = on(176, 3860); S(P.logs(0), x, y, face(176)); body(x, y, 1500, 560, 440, face(176)); }
  for (const [k, a, r, s] of [[7, 233, 3900, 460], [8, 303, 3880, 460], [9, 197, 3980, 420]]) { const [x, y] = on(a, r); S(P.heap(k, s, s * 0.74, 1), x, y, k * 40); round(x, y, s * 0.7, s * 0.5); } for (const [k, n, a, r] of [[3, 5, 312, 3960], [4, 4, 319, 3900]]) { const [x, y] = on(a, r); S(P.ingots(n, k), x, y, face(a)); body(x, y, 460, 420, n * 58, face(a)); }
  for (let i = 0; i < 22; i++) { const [x, y] = on(-52 + 284 * wv(i * 7) + (i % 2 ? 0 : 6), 3050 + 850 * wv(i * 3)); S(P.gravel(i % 8), x, y, i * 61, 0.9); }
  for (const a of [20, 70, 110, 160, 200, 248, 292, 340]) { const [x, y] = on(a, 3350); pair(P.lamp(1400), x, y, 3080); lit(x, y, 1560, LAMP, 2100); }

  light(B.x, B.y, 2300, 0xe8f0ff, 4400, 0.4, 7000); for (const q of [22, 112, 202, 290]) light(...on(q, 3150), 1450, 0xffb45c, 2700, 0.38); light(...on(HOUA, 3200), 380, 0xffb860, 1100, 0.4);

  // ================================================================ the way down: under the door in the north, and round two bends
  { const s0 = RAMP.near(0, 1990).s, z = (s) => { const [x, y] = RAMP.at(Math.max(0, Math.min(RAMP.L, s))); return h(x, y); }, s1 = RAMP.near(0, 5480).s; for (const e of [-1, 1]) put(X.alongWall('ramp' + e, RAMP, e, RW + 60, 2100, 51 + e, z, s0, s1), 0, 0, 0); put(X.alongRoof('ramp', RAMP, RW + 260, 1960, 3, z, s0 - 20, s1 + 170), 0, 0, 0);
    for (let s = s0 + 500, i = 0; s < s1 - 200; s += 760, i++) { const [x, y, ux, uy] = RAMP.at(s), yaw = Math.atan2(uy, ux) * E - 90; put(P.set(RW - 70, 1840, i + 5, 78, -330), x, y, z(s), yaw); for (const e of [-1, 1]) round(x - uy * e * (RW - 10), y + ux * e * (RW - 10), 90, 1800); if (i % 2 === 0) { pair(P.lamp(220), x, y, z(s) + 1830); lit(x, y, z(s) + 1500, LAMP, 1800); } }
    const n = Math.round((s1 - s0) / 260), side = (i, e) => { const s = s0 - 60 + (s1 - s0 + 120) * i / n, [x, y, ux, uy] = RAMP.at(s); return [x - uy * e * (RW + 150), y + ux * e * (RW + 150), z(s)]; }; for (const e of [-1, 1]) for (let i = 0; i < n; i++) { const a = side(i, e), b = side(i + 1, e), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 8) continue; M.Solid(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 900), V(l + 110, 340, 2600), false, Math.atan2(b[1] - a[1], b[0] - a[0]) * E); } }

  // ================================================================ the old deep
  { const on2 = (a, r) => [C.x + Math.cos(a / E) * r, C.y + Math.sin(a / E) * r], GLOW = { r: 0.42, g: 1, b: 0.9 }, ZC = DEEP;
    put(D.caveWall(C.R, -90 + GAP_S, 90 - GAP_N, 2050, 3), C.x, C.y, ZC); put(D.caveWall(C.R, 90 + GAP_N, 270 - GAP_S, 2050, 5), C.x, C.y, ZC); put(D.caveWall(C.R, -90 - GAP_S, -90 + GAP_S, 2900, 7, [[-120, -60, 1500]]), C.x, C.y, ZC);   /* (NOTES 525) up past the roof of the ramp: one saw the stars between the two */  put(D.caveWall(C.R, 90 - GAP_N, 90 + GAP_N, 2050, 9, [[70, 110, 1180]]), C.x, C.y, ZC); put(D.caveRoof(C.R + 260, C.H + 60, 900, 4), C.x, C.y, ZC);
    arc(-90 + GAP_S, 90 - GAP_N, C.R - 50, C.y, ZC - 200, 3000, 11); arc(90 + GAP_N, 270 - GAP_S, C.R - 50, C.y, ZC - 200, 3000, 11); M.Solid(V(0, C.y + C.R + 200, ZC + 2100), V(1500, 500, 1500), false);
    for (const e of [-1, 1]) M.Solid(V(e * 860, C.y + C.R + 900, ZC + 700), V(600, 1900, 1800), false); M.Solid(V(0, C.y + C.R + 1500, ZC + 700), V(1700, 300, 1800), false);   /* and the way on, once it is there */
    for (const [i, [x, y, r]] of SLABS.entries()) put(D.slab(r, i), x, y, ZC, i * 40);
    // the foot of the walls, and the spikes over it
    for (let i = 0; i < 26; i++) { const a = i / 26 * 360 + 9 * (wv(i * 3) - 0.5), ds = Math.abs(((a + 450) % 360) - 180), dn = Math.abs(((a + 270) % 360) - 180); if (ds < GAP_S + 5 || dn < GAP_N + 7) continue; const r = 200 + 150 * wv(i * 7), [x, y] = on2(a, C.R - 60 - r * 0.3); S(D.boulder(i % 7, Math.round(r / 40) * 40), x, y, i * 50); round(x, y, r * 0.9, r * 0.9); }
    for (let i = 0; i < 40; i++) { const a = i * 2.399 * E, d = C.R * Math.sqrt((i + 0.6) / 40) * 0.98, [x, y] = on2(a, d), h0 = 380 + 620 * wv(i * 3) ** 2; put(D.spike(-Math.round(h0 / 60) * 60, 90 + 20 * Math.floor(5 * wv(i * 5)), i % 9), x, y, ZC + C.H + 60 + 900 * (1 - (d / (C.R + 260)) ** 2.2) - 40, i * 33); }
    for (const [a, r, h0] of [[-58, 3780, 480], [-20, 3820, 620], [24, 3760, 420], [61, 3800, 560], [121, 3780, 500], [158, 3830, 660], [201, 3770, 440], [236, 3790, 540]]) { const [x, y] = on2(a, r); S(D.spike(h0, 170, Math.round(a + 90) % 9), x, y, a); round(x, y, 130, h0 * 0.7); }
    // what grows there is the light of it
    for (let i = 0; i < 46; i++) { const [x, y] = on2(i * 137.5, C.R * 0.9 * Math.sqrt((i + 0.5) / 46)); if (!SLABS.some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2] + 160)) S(P.gravel(i % 8, D.DC.rock, 0.1), x, y, i * 53, 1 + 0.7 * wv(i)); }
    for (const [k, a, r] of CAPS) { const [x, y] = on2(a, r); if (SLABS.some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2] + 130)) continue; pair(D.caps(k), x, y, h(x, y), a * 3, 1.1); round(x, y, 60, 300); lit(x, y, h(x, y) + 420, GLOW, r > 3000 ? 1700 : 1300); }
    for (const [a, r] of [[-52, 3560], [4, 3600], [57, 3560], [122, 3560], [180, 3620], [232, 3560], [30, 1500], [210, 1450]]) light(...on2(a, r), ZC + 460, 0x58e8d0, 1900, 1.0, 5200);
    for (const [k, n, a, L, dr] of [[1, 4, -46, 900, 900], [2, 5, 6, 1100, 700], [3, 4, 52, 900, 1000], [4, 5, 129, 1000, 900], [5, 4, 180, 1100, 800], [6, 5, 228, 900, 1000]]) { const [x, y] = on2(a, C.R - 330); put(D.roots(k, n, L, dr), x, y, ZC + 1900, face(a) + 180 + 180); }
    for (const [k, a, r, yaw] of [[0, -40, 3250, 20], [1, 200, 3300, 100], [2, 70, 3300, -30], [3, 148, 3280, 60]]) { const [x, y] = on2(a, r); S(D.wreck(k), x, y, yaw); body(x, y, 760, 240, 700, yaw); } for (const [k, a, r] of [[0, -30, 3050], [1, 190, 3100], [2, 82, 3000], [3, 262, 1900]]) { const [x, y] = on2(a, r); S(D.helmet(k), x, y, k * 70); }
    { const [x, y] = on2(222, 3150); S(P.tub(2, 0), x, y, 30, 1.2); body(x, y, 390, 560, 360, 30); } }

  void R; void DEEP;
  const spots = { spawn: [0, -12700], yaw: Math.PI, exit: [0, 12400], textYaw: -90, box: [900, 12300], bench: [-900, 12300], benchYaw: 90, chest: [900, 12300], chestYaw: 90, ammo: [-1150, -12780], ammoYaw: 25, ammoMore: [[2400, -4900, 140], [-900, 6900, 90]], ammo2: [1400, 1100, -128], press: [900, 12750], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: [[0, -12700, 900], [WAGON[0], WAGON[1], 900], ...BAYS.map((Q) => [Q.plunge[0], Q.plunge[1], 300])], turf: false };
}
