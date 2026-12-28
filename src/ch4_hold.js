// (NOTES 501) Chapter 4, the third map: the Old Hold. Through the door with the king's face on it: the hall where the guests were let in, the strong room, and
// the hall where the old kings played. Three floors, each lower than the one before, all of it squared stone: the boards of a game, and its men stand on them.
//
// Local frame: x across, y the way you go. What has a face is carved (stone.js, put up by rules_hold.js); the walls, the vaults and the floors are here.
import { V, R } from './mapkit.js';
import { Terrain, sst, mixc } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_pit.js';
import * as K from './props_kings.js';
import * as GL from './props_glim.js';

const { wv, lerp, pick } = P, { KC, SQ } = K, E = 57.2958;
export const TOP = 420, A = { y0: -14600, y1: -4600, y: -9600, z: 0, fx: 7, fy: 11 }, B = { x: 0, y: 900, R: 3900, z: -260 }, C = { y0: 6300, y1: 15300, y: 10800, z: -520, fx: 9, fy: 9 }, GW = 760, GH = 2000, GH2 = 1440, NW2 = 640, NH2 = 1410;   // the way in; the gate hall; the strong room; the King's Table; a gate
export const BAYS = [0, 1, 2, 3, 4].map((i) => A.y0 + 1000 + i * 2000), POSTS = [0, 1, 2, 3, 4, 5].map((i) => A.y0 + i * 2000);
// hills of gold in the strong room: how far round, how far out, how wide, how high
export const HILLS = [[-50, 3420, 1120, 340], [-6, 3480, 1180, 430], [36, 3440, 1080, 310], [152, 3440, 1120, 390], [194, 3480, 1180, 450], [235, 3420, 1080, 330]];
const at = (a, r) => [B.x + Math.cos(a / E) * r, B.y + Math.sin(a / E) * r], css = (h) => '#' + (h & 0xffffff).toString(16).padStart(6, '0');
export const HILL = HILLS.map(([a, r, w, h]) => [...at(a, r), w, h]);
export const SPOUT = [-60, 0, 60, 120, 180, 240].filter((a) => Math.abs(a - 90) > 40 && Math.abs(a + 90) > 40).filter((a, i) => [0, 180, 60, 240].includes(a));
// which part of it a place is in: 0 the way in, 1 the gate hall, 2 the strong room, 3 the hall of the board
export const part = (x, y) => (y < A.y0 ? 0 : y < A.y1 + 500 ? 1 : y < B.y + B.R + 700 ? 2 : 3);
export const land = (x, y) => {
  const ax = Math.abs(x); if (y < A.y0 + 120) return ax < GW - 60 && y > -16380; if (y < A.y1 - 60) return ax < K.W1 - 90; if (y < B.y - 3700) return ax < GW - 60; if (y < B.y + 3720) return Math.hypot(x - B.x, y - B.y) < B.R - 110 || (ax < GW - 60 && (y < B.y - 3000 || y > B.y + 3000));
  if (y < C.y0 + 120) return ax < GW - 60; if (y < C.y1 - 100) return ax < K.W3 - 110; return false;
};
function height(x, y) {
  if (y < -15900) return TOP; if (y < A.y0) return lerp(TOP, 0, (y + 15900) / (A.y0 + 15900)); if (y < A.y1 + 160) return 0; if (y < B.y - B.R - 60) return lerp(0, B.z, sst(A.y1 + 160, B.y - B.R - 60, y) * 0.5 + 0.5 * (y - A.y1 - 160) / (B.y - B.R - 60 - A.y1 - 160));
  if (y < B.y + B.R + 160) { let h = 0; for (const [hx, hy, w, t] of HILL) { const d = Math.hypot(x - hx, y - hy) / w; if (d < 1) h = Math.max(h, t * (1 - sst(0, 1, d))); } const d = Math.hypot(x - B.x, y - B.y); return B.z + h * sst(1500, 2100, d); }
  if (y < C.y0 - 60) return lerp(B.z, C.z, (y - (B.y + B.R + 160)) / (C.y0 - 60 - (B.y + B.R + 160)));
  if (y > C.y1 + 60) return C.z - (Math.abs(x) < 560 ? Math.min(620, Math.max(0, y - C.y1 - 191) * 0.69 + (y > C.y1 + 150 ? 25 : 0)) : 0);   // the stair behind the last door
  { const q = K.DAIS, r = Math.hypot(y - C.y, Math.max(0, K.W3 - Math.abs(x)) / q.k); return C.z + K.AP.y * (1 - Math.min(1, Math.max(0, (r - q.r + 60) / (q.w * 2.9)))); }
}
function paint(Q) {
  const g = Q.g; Q.all(KC.wall[1]); const rect = (x0, y0, x1, y1, c) => { g.fillStyle = css(c); g.fillRect(x0, y0, x1 - x0, y1 - y0); }, circ = (x, y, r, c) => { g.fillStyle = css(c); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  // under the squares, for the hair's breadth between them, and what a far eye sees of them
  const board = (H, x0, y0) => { for (let i = 0; i < H.fx; i++) for (let j = 0; j < H.fy; j++) rect(x0 + i * SQ, y0 + j * SQ, x0 + (i + 1) * SQ, y0 + (j + 1) * SQ, (i + j) % 2 ? mixc(KC.green[1], 0x000000, 0.1) : mixc(KC.honey[1], 0x000000, 0.1)); g.strokeStyle = css(KC.brassD); g.lineWidth = 22; for (let i = 0; i <= H.fx; i++) { g.beginPath(); g.moveTo(x0 + i * SQ, y0); g.lineTo(x0 + i * SQ, y0 + H.fy * SQ); g.stroke(); } for (let j = 0; j <= H.fy; j++) { g.beginPath(); g.moveTo(x0, y0 + j * SQ); g.lineTo(x0 + H.fx * SQ, y0 + j * SQ); g.stroke(); } };
  rect(-K.W1 - 200, A.y0, K.W1 + 200, A.y1, KC.wall[0]); board(A, -A.fx * SQ / 2, A.y - A.fy * SQ / 2); circ(B.x, B.y, B.R + 200, KC.wall[0]); rect(-K.W3 - 200, C.y0, K.W3 + 200, C.y1, KC.wall[0]); board(C, -C.fx * SQ / 2, C.y - C.fy * SQ / 2);
  // the gold: thick on the hills, thrown about between them
  for (const [x, y, w] of HILL) { for (let i = 0; i < 60; i++) { const a = i * 2.399, d = w * 1.02 * Math.sqrt((i + 0.4) / 60), r = 150 + 130 * wv(i * 3 + x); Q.blot(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (1.15 - 0.5 * d / w), pick([0xc8942e, 0xb9842a, 0xd6a63c, 0xa87424], i), 0.95, 0.9, a); } for (let i = 0; i < 900; i++) { const a = wv(i * 3 + x) * 6.283, d = w * 1.12 * Math.sqrt(wv(i * 5 + y)), s = 20 + 16 * wv(i * 7), u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; circ(u + 5, v - 5, s, 0x7e541a); circ(u, v, s, pick([0xe6b448, 0xf2cb68, 0xd09a34, 0xffdf8a], i)); } }
  for (let i = 0; i < 520; i++) { const a = wv(i * 11) * 6.283, d = 1650 + 2150 * wv(i * 13), u = B.x + Math.cos(a) * d, v = B.y + Math.sin(a) * d; circ(u + 4, v - 4, 24, 0x3a3028); circ(u, v, 23, pick([0xe6b448, 0xd09a34, 0xf2cb68], i)); }
  // where the feet have gone these hundreds of years, and the dark along the walls
  g.save(); g.globalAlpha = 0.16; for (let y = -16000; y < 15000; y += 260) circ(120 * Math.sin(y * 0.0011), y, 360, 0x2a221c); g.restore();
}
export function buildHold(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 900, height, paint, rock: KC.wall[1], rock2: KC.wall[3], px: 9.4 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const Q = terraKit(M, T, O, 811), { S, put, glow, body, round, lit, light, h } = Q, WARM = { r: 1, g: 0.72, b: 0.4 }, GOLDL = { r: 1, g: 0.8, b: 0.45 };
  const pair = (U, x, y, z = 0, yaw = 0, s = 1) => { put(U[0], x, y, z, yaw, s); glow(U[1], x, y, z, yaw, s); };
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  const slab = (x0, x1, y0, y1, z0, z1) => M.Solid(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), V(x1 - x0, y1 - y0, z1 - z0), false), way = (y0, y1, z, hh) => { for (const e of [-1, 1]) slab(e > 0 ? GW : -GW - 500, e > 0 ? GW + 500 : -GW, y0, y1, z - 700, z + hh + 300); slab(-GW - 500, GW + 500, y0, y1, z + hh, z + hh + 300); };

  // ================================================================ the way in: a landing inside the door of the caves, and the steps down
  for (const e of [-1, 1]) put(GL.leaf(e)[0], e * 700, -16420, TOP, 180 + e * 74); put(K.flags(1500, 540, 1), 0, -16440, TOP);
  // (NOTES 525) and behind you the end of the caves, with their lights still burning: there was the open night sky
  pair(GL.caveWall(1480, 180, 360, 2500, 23, [], ['aqua', 'blue'], 0.34), 0, -16300, TOP); pair(GL.caveRoof(1560, 2460, 300, 5, null, ['aqua', 'blue'], 7), 0, -16300, TOP); for (const [k, n, r, hh, c, x, y] of [[2, 7, 120, 760, 'aqua', -760, -17330], [5, 6, 100, 520, 'blue', 700, -17420], [8, 5, 80, 340, 'aqua', 180, -17660]]) pair(GL.cluster(k, n, r, hh, c), x, y, TOP); for (const [x, y] of [[-330, -16800], [320, -17060]]) pair(GL.guide(x > 0 ? 1 : 0), x, y, TOP, 0, 1); light(0, -17150, TOP + 620, 0x86ccff, 1900, 0.55);
  put(K.passage(GW, 2150, 1300, -TOP, 3), 0, -15900, TOP); put(K.gate(GW, 2100, 2, 200), 0, -16440, TOP, 180); { const m = K.passage(GW, 2150, 540, 0, 5); put(m, 0, -16440, TOP); } way(-16700, A.y0 - 10, TOP, 2150); slab(-GW - 200, GW + 200, -16700, -16430, 0, 3000); put(K.back(GW + 60, 2000, 2600), 0, A.y0 - 40, 0);
  lit(0, -16150, TOP + 700, { r: 0.7, g: 0.86, b: 1 }, 1500);

  // ================================================================ the gate hall: a board seven wide and eleven long, five kings on either side of it
  BAYS.forEach((y, i) => { for (const e of [-1, 1]) { put(K.niche((i * 2 + (e > 0 ? 1 : 0)) % 4), e * K.W1, y, 0, -90 * e); put(K.ledge(), e * K.W1, y, 0, -90 * e); round(e * (K.W1 - 40), y, 470, 320); put(K.flags(K.BAY, 500, i), e * (K.W1 - 500), y, 0, -90 * e); body(e * (K.W1 - 30), y, 700, 560, 1700, 90 * e, { z: 300, walk: true }); for (const f of [-1, 1]) { put(K.settle((i + (f > 0 ? 1 : 0)) % 3), e * (K.W1 - 118), y + f * 602, 0, -90 * e); body(e * (K.W1 - 118), y + f * 602, 330, 250, 118, 90 * e); } } put(K.vault(), 0, y, 0); });
  POSTS.forEach((y, i) => { put(K.rib(), 0, y, 0); for (const e of [-1, 1]) body(e * (K.W1 - 60), y, 540, 470, 1800, 90 * e); void i; });
  for (const e of [-1, 1]) { slab(e > 0 ? K.W1 : -K.W1 - 500, e > 0 ? K.W1 + 500 : -K.W1, A.y0 - 100, A.y1 + 100, -200, 2600); slab(e > 0 ? 2350 : -K.W1 - 300, e > 0 ? K.W1 + 300 : -2350, A.y0, A.y1, 2560, 2900); } slab(-2500, 2500, A.y0, A.y1, 2960, 3260);
  for (const [y, yaw, k] of [[A.y0, 180, 1], [A.y1, 0, 2]]) { const s = yaw ? -1 : 1; put(K.endWall(GW, GH, k), 0, y, 0, yaw); put(K.gate(GW, GH, k), 0, y, 0, yaw); for (const e of [-1, 1]) slab(e > 0 ? GW : -K.W1 - 200, e > 0 ? K.W1 + 200 : -GW, Math.min(y, y + s * 300), Math.max(y, y + s * 300), -200, 3300); slab(-GW, GW, Math.min(y, y + s * 300), Math.max(y, y + s * 300), GH, 3300); put(K.flags(2 * K.W1 - 1000, 600, k + 5), 0, y + (s > 0 ? 0 : 600), 0, 180); }
  const lay = (H) => { const x0 = -(H.fx - 1) * SQ / 2, y0 = H.y - (H.fy - 1) * SQ / 2; for (let i = 0; i < H.fx; i++) for (let j = 0; j < H.fy; j++) put(K.tile((i + j) % 2, (i * 5 + j * 3) % 4), x0 + i * SQ, y0 + j * SQ, H.z, ((i * 7 + j * 5) % 4) * 90); for (let i = 0; i <= H.fx; i++) put(K.inlay(H.fy * SQ), x0 + (i - 0.5) * SQ, H.y, H.z, 90); for (let j = 0; j <= H.fy; j++) put(K.inlay(H.fx * SQ), 0, y0 + (j - 0.5) * SQ, H.z); }; lay(A); lay(C);
  for (const y of [A.y0 + 2000, A.y0 + 6000]) pair(K.lustre(430, 760), 0, y, 2180); for (const [y, e] of [[BAYS[0], -1], [BAYS[1], 1], [BAYS[2], -1], [BAYS[3], 1], [BAYS[4], -1]]) light(e * 2350, y, 900, 0xffbe84, 2300, 0.44, 5200); light(0, A.y0 + 2000, 1700, 0xffdcb4, 2600, 0.24, 6000); light(0, A.y0 + 6000, 1700, 0xffdcb4, 2600, 0.24, 6000);
  for (const y of BAYS) for (const e of [-1, 1]) lit(e * 2640, y, 1250, WARM, 1500);

  // ================================================================ down to the strong room: twelve bays, a face to pour the gold in by in every third of them
  put(K.passage(GW, GH + 220, 1540, B.z, 7), 0, A.y1 + 60, 0); way(A.y1 + 200, B.y - B.R - 60, B.z * 0.5, GH + 220); light(0, -3800, 900, 0xffb060, 1700, 0.4);
  for (let i = 0; i < 12; i++) { const a = i * 30 - 90, door = i === 0 || i === 6, sp = [0, 60, 180, 240].includes((a + 360) % 360); put(door ? (i ? K.bay2(1, i, NW2, NH2) : K.bay2(1, i, GW, GH2)) : K.bay2(sp ? 1 : 0, i), B.x, B.y, B.z, a); put(K.ledge2(), B.x, B.y, B.z, a); put(K.dome12(), B.x, B.y, B.z, a); put(K.flags12(1500, 3880, i % 3), B.x, B.y, B.z, a); { const [x, y] = at(a + 15, B.R - 60); body(x, y, 540, 470, 1800, a + 15 - 90); } }
  put(K.wheel(), B.x, B.y, B.z); pair(K.eye(), B.x, B.y, B.z); put(K.gate(GW, GH2, 3, 300), 0, B.y - B.R + 60, B.z, 180); put(K.gate(NW2, NH2, 4, 360), 0, B.y + B.R - 200, B.z); put(K.back(GW + 60, GH2 + B.z - 10, GH + 260), 0, B.y - B.R - 30, 0); put(K.back(GW + 60, GH2 - 40, GH + 260), 0, B.y + B.R + 70, B.z, 180); for (const e of [-1, 1]) put(K.jamb(), e * 700, B.y + B.R + 80, B.z, 180); put(K.back(GW + 60, GH - 20, GH + 260), 0, A.y1 + 75, 0, 180); put(K.back(GW + 60, GH + C.z - B.z - 20, GH + 260), 0, C.y0 - 40, B.z);
  { const WD = 60, arc = (a0, a1) => { const n = Math.ceil((a1 - a0) / 12), da = (a1 - a0) / n; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * da, r = B.R - WD, w = 2 * r * Math.tan(da / 2 / E); M.Solid(V(B.x + Math.cos(a / E) * (r + 300), B.y + Math.sin(a / E) * (r + 300), B.z + 1300), V(w + (i && i < n - 1 ? 60 : 0), 600, 3000), false, a - 90); } }, half = Math.asin((GW + 10) / (B.R - WD)) * E, h2 = Math.asin((NW2 + 10) / (B.R - WD)) * E; arc(-90 + half, 90 - h2); arc(90 + h2, 270 - half); for (const e of [-1, 1]) slab(e > 0 ? NW2 : -NW2 - 230, e > 0 ? NW2 + 230 : -NW2, B.y + B.R - 320, B.y + B.R + 100, B.z - 200, B.z + 1700); for (const e of [-1, 1]) slab(-GW - 60, GW + 60, B.y + e * (B.R - 40) - 200, B.y + e * (B.R - 40) + 200, B.z + (e > 0 ? NH2 : GH2), B.z + 3400); slab(-2600, 2600, B.y - 2600, B.y + 2600, B.z + 3300, B.z + 3600); }
  HILL.forEach(([x, y, w, t], i) => { const z = h(x, y); { const k = 3520 / Math.hypot(x - B.x, y - B.y), u = B.x + (x - B.x) * k, v = B.y + (y - B.y) * k; S(K.hoard(i, 470 + 40 * (i % 3), 270 + 40 * (i % 2)), u, v, i * 60); round(u, v, 430, 260); } void z; void t; for (let j = 0; j < 15; j++) { const a = j * 2.399 + i, d = w * 0.94 * Math.sqrt((j + 0.7) / 15), u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; if (Math.hypot(u - B.x, v - B.y) > B.R - 200) continue; Q.lie(K.coins((i + j) % 6), u, v, j * 50, 0.9 + 0.3 * wv(j + i)); } });
  for (let i = 0; i < 16; i++) { const a = i * 22.5 + 9, r = 1750 + 900 * wv(i * 3), [x, y] = at(a, r); if (HILL.some(([u, v, w]) => Math.hypot(x - u, y - v) < w * 0.8) || Math.abs(((a + 450) % 180) - 90) < 0) continue; Q.lie(K.coins(i % 6, 200, 24), x, y, i * 47, 0.7 + 0.4 * wv(i)); }
  for (const [a, r, k, o, tw] of [[-28, 3560, 0, 1, 6], [15, 3580, 1, 1, -6], [173, 3580, 2, 1, 5], [214, 3560, 0, 0, -5]]) { const [x, y] = at(a, r); put(K.chest(k, o), x, y, h(x, y) - 6, a - 90 + tw, 1.15); body(x, y, 800, 520, 560, a - 90 + tw); }
  for (const [a, r, rr, tip, k] of [[-68, 3600, 330, 74, 0], [58, 3620, 300, 72, 1], [252, 3640, 280, 72, 2]]) { const [x, y] = at(a, r); M.Shape(...K.bigCoin(rr, k), V(x, y, h(x, y) + rr * 0.86), R(tip, a, 0), 0xffffff, 1); round(x + Math.cos(a / E) * 40, y + Math.sin(a / E) * 40, rr * 0.5, rr * 1.5); }
  for (const a of [0, 60, 180, 240]) { const [x, y] = at(a, 3000); light(x, y, B.z + 700, 0xffcc70, 2200, 0.5, 5200); } light(B.x, B.y, B.z + 1500, 0xfff0d0, 3600, 0.26, 6500); light(0, B.y - 2900, B.z + 700, 0xffb060, 1500, 0.4);

  // ================================================================ the hall of the King's Table
  put(K.passage(GW, GH + 220, 1540, C.z - B.z, 9), 0, B.y + B.R - 40, B.z); way(B.y + B.R + 60, C.y0 - 20, (B.z + C.z) / 2, GH + 220); light(0, 5500, B.z + 760, 0xffb060, 1700, 0.4);
  for (const e of [-1, 1]) {
    for (const f of [-1, 1]) put(K.corner(3600), e * (K.W3 + 56), C.y + f * (K.W3 + 56), C.z);
    put(K.apse(e > 0 ? 1 : 0), e * K.W3, C.y, C.z, -90 * e); put(K.seat(), e * K.W3, C.y, C.z, -90 * e); put(K.ledge3(), e * K.W3, C.y, C.z, -90 * e); put(K.wall3(GW, GH, e < 0, e > 0 ? 1 : 0), 0, C.y + e * K.W3, C.z, e > 0 ? 0 : 180); put(K.gate(GW, GH, e > 0 ? 6 : 5), 0, C.y + e * K.W3, C.z, e > 0 ? 0 : 180); put(K.ledge3(), 0, C.y + e * K.W3, C.z, e > 0 ? 0 : 180);
    // the walls, the recess filled by him who sits in it, the ends of the hall with a gate in each
    slab(e > 0 ? K.W3 - 20 : -K.W3 - 700, e > 0 ? K.W3 + 700 : -K.W3 + 20, C.y0 - 200, C.y1 + 200, C.z - 300, C.z + 3600); body(e * 4130, C.y, 760, 920, 1500, 0); for (const f of [-1, 1]) { put(K.rail(900), e * (K.W3 - 30), C.y + f * 1240, C.z + K.AP.y, 90 * e); body(e * (K.W3 - 30), C.y + f * 1240, 930, 110, 260, 90 * e); } const y = C.y + e * K.W3; for (const f of [-1, 1]) slab(f > 0 ? GW : -K.W3 - 200, f > 0 ? K.W3 + 200 : -GW, Math.min(y, y + e * 400), Math.max(y, y + e * 400), C.z - 300, C.z + 3600); slab(-GW, GW, Math.min(y, y + e * 400), Math.max(y, y + e * 400), C.z + GH, C.z + 3600);
    for (const f of [-1, 1]) { body(e * (K.W3 - 170), C.y + f * 2260, 980, 700, 3300, 90 * e); body(f * 1330, C.y + e * (K.W3 - 170), 980, 700, 3300, 0); put(K.crowd(2300, 9, (e > 0 ? 2 : 0) + (f > 0 ? 1 : 0)), f * 3090, C.y + e * (K.W3 + 270), C.z + K.GAL.z, e > 0 ? 0 : 180); put(K.flags(K.W3 - 60, 900, 3 + f), f * (K.W3 / 2), C.y + e * (K.W3 - (e > 0 ? 900 : 0)), C.z); put(K.flags(3600, 900, 7 + f), e * (K.W3 - 900), C.y + f * 1800, C.z, -90 * e); }
    for (const f of [-1, 1]) { put(K.banner(520, 1150, e > 0 ? 1 : 0), e * (K.W3 - 40), C.y + f * 3560, C.z + 2700, -90 * e); }
  }
  for (const f of [-1, 1]) { body(f * K.HEARTH.x, C.y0 + 130, 2 * K.HEARTH.w + 560, 330, 1100, 0); }
  for (let i = 0; i < 4; i++) put(K.sail(), 0, C.y, C.z, i * 90); pair(K.eye3(), 0, C.y, C.z); slab(-K.W3, K.W3, C.y0, C.y1, C.z + 4900, C.z + 5200);
  for (const f of [-1, 1]) for (const e of [-1, 1]) pair(K.lustre(470, 2140), f * 2300, C.y + e * 2300, C.z + 2500);
  for (const f of [-1, 1]) { light(f * K.HEARTH.x, C.y0 + 700, C.z + 480, 0xffa866, 2600, 0.62, 5600); light(f * 2300, C.y + 2300, C.z + 1900, 0xffdcb4, 2700, 0.26, 6500); } light(0, C.y, C.z + 1700, 0xfff0d8, 3800, 0.24, 7000); light(-3700, C.y, C.z + 900, 0xb060ff, 1900, 0.5, 5600); light(3700, C.y, C.z + 900, 0xffe6bc, 1900, 0.3, 5600);
  void GOLDL;

  // ================================================================ behind the last door: the way down to where they lie
  pair(K.below(), 0, C.y1 + 40, C.z); slab(-GW - 400, GW + 400, C.y1 + 1030, C.y1 + 1300, C.z - 1100, C.z + 2600); slab(-GW, GW, C.y1 - 20, C.y1 + 220, C.z - 400, C.z); for (const e of [-1, 1]) slab(e > 0 ? K.BL.w : -K.TD.w, e > 0 ? K.TD.w : -K.BL.w, C.y1 + 220, C.y1 + 1030, C.z - 800, C.z); light(0, C.y1 + 1000, C.z - 240, 0x58e0c8, 1500, 0.5, 7000); light(0, C.y1 + 420, C.z + 260, 0xffb060, 1000, 0.36, 5200); for (const e of [-1, 1]) slab(e > 0 ? GW : -GW - 400, e > 0 ? GW + 400 : -GW, C.y1, C.y1 + 1040, C.z - 1100, C.z + 2600);
  const spots = { spawn: [0, -16080], yaw: Math.PI, exit: [0, 13600], textYaw: -90, box: [2250, 14900], bench: [-2250, 14900], benchYaw: 90, chest: [2250, 14900], chestYaw: 90, ammo: [-2880, -12600], ammoYaw: 90, ammoMore: [[2880, -6600, -90], [at(66, 3300)[0], at(66, 3300)[1], -24]], ammo2: [-3900, 7500, 60], press: [3900, 14600], pressYaw: 130 };
  return { terrain: T, spots, noSector: true, keep: [[0, -16080, 700], [0, 13600, 700]], turf: false };
}
