// (NOTES 506) Chapter 5, the first map: the bottom of the garden. The water that broke out of the kings' cistern ran down an old culvert, and this is where that comes out:
// in the Big Folk's garden, let go for years, in a white morning with spores coming down like snow. Long grass as high as houses; their glasshouse; the compost heap;
// and behind the hedge the lawn, and the house where the Blight began. Everything at its own size: 13.3 units are a centimetre.
//
// Local frame: x across, y the way you go.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_pit.js';
import * as Y from './props_plot.js';
import * as W from './props_wild.js';

const { wv, pick } = P, { GH, GP } = Y;
export const HX = 5500, MOUTH = -8600, HEDGE = 8350, HEAP = { x: 0, y: 6350, w: 1500, y0: 5500, d: 1900 }, STEP = [0, 3620], LENS = [0, 3990, 90];
// where the grass is down: the start, the middle, before the glasshouse, and round what stands in it; and the ways between
export const CLEAR = [[0, -7750, 1250], [-250, -5650, 1700], [0, -3800, 1350], [-3700, -5250, 950], [3500, -4700, 1100], [3350, -7000, 850], [-3500, -7550, 850], [-3700, -3500, 700], [3900, -3350, 600]];
const LANES = [[[0, -8500], [-150, -7000], [-250, -5650], [0, -3800], [0, -2900]], [[-250, -5650], [-2200, -5500], [-3700, -5250]], [[0, -5500], [1800, -5000], [3500, -4700]], [[0, -7750], [-1800, -7750], [-3500, -7550]], [[0, -7750], [1700, -7300], [3350, -7000]], [[-3700, -5250], [-3850, -4300], [-3700, -3500]], [[3500, -4700], [3800, -4000], [3900, -3350]], [[-3700, -3500], [-1800, -3550], [0, -3700]], [[3900, -3350], [1900, -3500], [0, -3700]], [[-3500, -7550], [-3900, -6400], [-3700, -5250]], [[3350, -7000], [3700, -5900], [3500, -4700]]].map((L) => new Line(L, 2));
export const TUN = 3700;   // how far back the culvert goes
export const DITCH = new Line([[0, -12500], [0, -8500], [260, -8000], [1300, -7650], [2700, -7850], [4300, -7750], [6400, -8000], [9000, -8300]], 3);
export const WAY = new Line([[0, -12300], [0, -8300], [-200, -7100], [-420, -6200], [-250, -5400], [180, -4500], [0, -3600], [0, -2900], [0, 2900], [0, 3500], [560, 4100], [1500, 5000], [2050, 6200], [1700, 7500], [600, 8000], [0, 8350], [0, 9600]], 3);
const inGH = (x, y, e = 0) => Math.abs(x) < GH.W + e && y > GH.y0 - e && y < GH.y1 + e;
// is this a place where the long grass stands?
export const tall = (x, y) => {
  if (Math.abs(x) > HX - 130) return false; if (DITCH.near(x, y).d < 300) return false;
  if (y > MOUTH + 260 && y < GH.y0 - 190) { for (const [a, b, r] of CLEAR) if (Math.hypot(x - a, y - b) < r + 70 * nz(x, y, 420, 3)) return false; for (const L of LANES) if (L.near(x, y).d < 470 + 60 * nz(x, y, 380, 5)) return false; return true; }
  if (y > GH.y1 + 300 && y < HEDGE - 520) { const e = Math.abs(x) - (3550 + 260 * nz(x, y, 700, 7)); return e > 0; }
  return false;
};
export const land = (x, y) => (Math.abs(x) < 1040 && y > MOUTH - TUN + 150 && y < MOUTH + 200) || (Math.abs(x) < HX - 150 && y > MOUTH + 90 && y < GH.y0 - 170) || (Math.abs(x) < 700 && y > GH.y0 - 300 && y < GH.y0 + 200) || (Math.abs(x) < GH.W - 110 && y > GH.y0 + 110 && y < GH.y1 - 110) || (Math.abs(x) < 700 && y > GH.y1 - 200 && y < GH.y1 + 300) || (Math.abs(x) < HX - 150 && y > GH.y1 + 170 && y < HEDGE - 500) || (Math.abs(x) < 660 && y > HEDGE - 560 && y < HEDGE + 500);
function height(x, y) {
  const a = Math.abs(x); let z = 46 * hills(x, y, 1500, 4) + 14 * nz(x, y, 380, 9);
  // the ditch the culvert runs out into, and what it stands in: the foot of the hill
  { const q = DITCH.near(x, y); if (y < -6500) z = lerp(-150 + 12 * nz(x, y, 300, 2), z, sst(150, 720, q.d)); }
  if (y < MOUTH + 500) { const k = sst(MOUTH - 60, MOUTH - 160, y); if (a > 1210) z += k * (900 + 1500 * sst(MOUTH - 100, MOUTH - 2600, y) + 200 * nz(x, y, 1100, 6) + sst(2300, 5200, a) * 300); else z = lerp(z, lerp(-152, -80 + 8 * nz(x, y, 200, 8), sst(190, 430, a + 40 * nz(x, y, 500, 12))), sst(MOUTH + 500, MOUTH + 60, y)); }
  // level under the glasshouse, and for a way round it
  z = lerp(0, z, sst(0, 520, Math.max(a - GH.W - 60, GH.y0 - 60 - y, y - GH.y1 - 60)));
  // the mound the burning glass stands on; the heap lies in a bay of its own
  { const d = Math.hypot(x - LENS[0], y - LENS[1] + 130); z = lerp(z, 0, 1 - sst(700, 1500, d)); z += LENS[2] * (1 - sst(300, 760, d)); } z = lerp(z, 0, 1 - sst(200, 900, Math.max(a - HEAP.w, Math.abs(y - HEAP.y0 - HEAP.d / 2) - HEAP.d / 2)));
  // the lawn, behind the hedge
  if (y > HEDGE - 500) z = lerp(z, 30, sst(HEDGE - 500, HEDGE + 200, y));
  // and on the other side of the fence and the wall
  z += sst(HX + 100, HX + 2600, a) * (160 + 220 * hills(x, y, 1700, 8)) * (y > HEDGE ? 1 - sst(HEDGE, HEDGE + 900, y) : 1);
  return z;
}
function paint(Q) {
  const g = Q.g; Q.all(0x5a6e34); Q.blots(620, 130, 560, [0x4c6230, 0x68803c, 0x74884a, 0x526a34, 0x7c8a4c], 0.5);
  // bare earth under the long grass, and where people go
  Q.blots(1500, 50, 190, [0x5a4a32, 0x4c4030, 0x665236, 0x3f4a2a], 0.55, (x, y) => tall(x, y)); for (const [x, y, r] of CLEAR) { Q.blot(x, y, r * 0.94, 0x7c7046, 0.55, 1, 0, 0.16); Q.blot(x, y, r * 0.7, 0x8c7c52, 0.45, 1, 1, 0.22); } for (const L of LANES) Q.stroke(L, 620, 0x7a6c46, 0.6, { rag: 0.4 });
  Q.stroke(WAY, 460, 0x857250, 0.9, { rag: 0.3 }); Q.stroke(WAY, 330, 0x9a8662, 0.85, { rag: 0.4 }); Q.stroke(WAY, 150, 0xa8946e, 0.5, { rag: 0.8 });
  // the ditch: silt, then stones
  Q.stroke(DITCH, 900, 0x5a5236, 0.6, { rag: 0.3 }); Q.stroke(DITCH, 560, 0x4a4632, 0.9, { rag: 0.25 }); for (let i = 0; i < 150; i++) { const [x, y, ux, uy] = DITCH.at(DITCH.L * wv(i * 3.1)), e = (wv(i * 5.7) - 0.5) * 900; Q.blot(x - uy * e, y + ux * e, 50 + 90 * wv(i * 7) ** 2, pick([0x6c6856, 0x3e3c2c, 0x5e6044, 0x54503c], i), 0.5, 0.6, i, 0.14); }
  g.fillStyle = '#4c4436'; g.fillRect(-1500, MOUTH - TUN - 600, 3000, TUN + 590); Q.blots(420, 30, 190, [0x574e3e, 0x3c362c, 0x625643, 0x464a38], 0.5, null, [-1400, MOUTH - TUN - 200, 1400, MOUTH - 20]); Q.stroke(DITCH, 480, 0x38352c, 0.5, { rag: 0.3 });
  // moss, and where the grass has come back in the clearings
  for (const [x, y, r] of CLEAR) for (let i = 0; i < 16; i++) { const q = i * 7 + x, a = wv(q) * 6.283, d = r * (0.35 + 0.65 * Math.sqrt(wv(q * 3))); if (WAY.near(x + Math.cos(a) * d, y + Math.sin(a) * d).d < 230) continue; const c = pick([0x64883a, 0x5a7e36, 0x6e9240], i), R0 = 110 + 230 * wv(q * 5); for (const [u, al] of [[1.45, 0.16], [1.2, 0.22], [1.0, 0.34], [0.78, 0.44]]) Q.blot(x + Math.cos(a) * d, y + Math.sin(a) * d, R0 * u, c, al, 0.72, i + u * 9, 0.34); }
  Q.blots(420, 40, 170, [0x6e9440, 0x88a850, 0x5c8238], 0.5, (x, y) => !inGH(x, y, 60));
  // the glasshouse floor: trodden earth, cinders, and the green that comes with the drip
  g.fillStyle = '#6a5a44'; g.fillRect(-GH.W, GH.y0, 2 * GH.W, GH.y1 - GH.y0); Q.blots(460, 40, 260, [0x5c4e3a, 0x7a684e, 0x54483a, 0x6e6450], 0.5, null, [-GH.W, GH.y0, GH.W, GH.y1]); Q.blots(130, 30, 130, [0x5e7440, 0x4e6438], 0.45, (x) => Math.abs(x) > 1300, [-GH.W, GH.y0, GH.W, GH.y1]); for (let i = 0; i < 900; i++) Q.blot((wv(i * 3.7) - 0.5) * 2 * GH.W, GH.y0 + (GH.y1 - GH.y0) * wv(i * 5.9), 5 + 10 * wv(i * 7), pick([0x8a8070, 0x3e3830, 0xa09684, 0x4a4238], i), 0.8, 0.8, i, 0.1);
  // the heap lies in its own juice
  Q.blot(HEAP.x, HEAP.y, 2300, 0x54482c, 0.75, 0.95, 0, 0.14); Q.blot(HEAP.x, HEAP.y + 100, 1750, 0x3c3222, 0.85, 0.9, 1, 0.12); Q.blots(260, 26, 120, [0x6a5630, 0x2e281c, 0x7c5a34, 0x5a6a30, 0x8a4a2c], 0.6, null, [-2300, 4700, 2300, 7700]);
  // the lawn beyond, mown in stripes once upon a time
  for (let i = -9; i < 10; i++) { g.fillStyle = i % 2 ? 'rgba(126,168,72,0.55)' : 'rgba(96,140,58,0.55)'; g.fillRect(i * 760 - 380, HEDGE + 260, 760, 9000); }
  // the stain: under the mould it is blue
  Q.blots(150, 40, 230, [0x7f98a4, 0x9fb2b8, 0x5c7686], 0.28, (x, y) => (y > 3000 && y < 8000) || inGH(x, y));
}

export function buildPlot(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 3800, height, paint, rock: 0x6e6450, rock2: 0x4c4636, px: 9 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 611), { S, put, glow, body, round, lit, light, h } = K, pair = (Q, x, y, yaw = 0, s = 1) => { S(Q[0], x, y, yaw, s); glow(Q[1], x, y, h(x, y), yaw, s); }, WARM = { r: 1, g: 0.8, b: 0.5 };
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }

  // ================================================================ out of the hill
  put(Y.culvert(TUN), 0, MOUTH, -6, 0); for (const e of [-1, 1]) { M.Solid(V(e * 3400, MOUTH - 60, 1000), V(4500, 160, 3600), false); M.Solid(V(e * 1330, MOUTH - TUN / 2, 700), V(360, TUN + 200, 2600), false); M.Solid(V(e * 5200, MOUTH - 60, 1000), V(1400, 160, 3600), false); } M.Solid(V(0, MOUTH - TUN / 2, 2160), V(3000, TUN + 200, 420), false); M.Solid(V(0, MOUTH - TUN - 40, 900), V(3000, 160, 2600), false);
  // ---- the water that came down it with you, on its way through the grass
  K.water(DITCH, 640, -116, [0x4a6e66, 0x5e857a, 0x9ab8ac]); for (let i = 0; i < 60; i++) { const [x, y, ux, uy] = DITCH.at(1300 + (DITCH.L - 4400) * (i + 0.5) / 60), e = (i % 2 ? 1 : -1) * (215 + 130 * wv(i * 3.7)) * (y < MOUTH ? 0.86 : 1); S(Y.cobble(i % 5), x - uy * e, y + ux * e, i * 73, 0.7 + 0.5 * wv(i * 5)); }
  for (let s = 3500, i = 0; s < WAY.L - 300; s += 190, i++) { const [x, y, ux, uy] = WAY.at(s), e = 330 * (wv(i * 2.9) - 0.5); if (inGH(x, y, 60) || Math.hypot(x - LENS[0], y - LENS[1]) < 330) continue; S(Y.gravel(i % 6), x - uy * e, y + ux * e, i * 67, 0.85 + 0.35 * wv(i)); }
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) put(Y.wall(1400, i + (e > 0 ? 5 : 0), 1500), e * (2950 + i * 1390), MOUTH + 10, h(e * (2950 + i * 1390), MOUTH + 60) - 30, 180);
  put(Y.ivy(900, 1700, 3), -1900, MOUTH + 34, -20, 180); put(Y.ivy(700, 1200, 5), 2250, MOUTH + 34, -20, 180); put(Y.ivy(900, 1100, 9), 3900, MOUTH + 34, -20, 180); put(Y.ivy(800, 900, 11), -4300, MOUTH + 34, -20, 180); light(0, MOUTH - 1500, 700, 0x86b8b4, 1700, 0.3);
  // ---- the neighbours' boards on the left, the garden wall on the right
  { let q = 0; for (let y = MOUTH + 1170; y < HEDGE + 900; y += 2340, q++) { put(Y.fence(12, q, [-1, 7, -1, -1, 3, -1, 8][q % 7]), -HX - 30, y, Math.min(h(-HX, y - 1100), h(-HX, y), h(-HX, y + 1100)) - 20, 90); } M.Solid(V(-HX - 60, 0, 1200), V(160, 2 * hy, 3600), false); let r = 0; for (let y = MOUTH + 1180; y < HEDGE + 900; y += 2860, r++) { const z = Math.min(h(HX, y - 1100), h(HX, y), h(HX, y + 1100)) - 40; put(Y.wall(2400, r + 9), HX + 20, y, z, 90); put(Y.pier(r % 3), HX + 90, y + 1430, z, 90); if (r % 2 === 0) put(Y.ivy(1100, 1900, r), HX - 10, y - 300 + 500 * wv(r), z, 90); } M.Solid(V(HX + 80, 0, 1200), V(200, 2 * hy, 3600), false); }
  // ---- apple trees over them, great dark shapes in the mist
  for (const [x, y, r, H, a, leaf] of [[-7300, -5200, 420, 4300, 0, 'deep'], [7700, -3600, 380, 4000, 60, 'oak'], [-7900, 1800, 440, 4600, 120, 'oak'], [7600, 5200, 420, 4300, 200, 'deep'], [-7600, 7200, 380, 3900, 40, 'deep'], [7900, -7800, 400, 4400, 90, 'deep']]) { const z = h(x, y) - 40; put(W.wildTrunk(r, H, a), x, y, z, a); for (const [dx, dy, dz, q] of [[0, 0, 0, 1], [1500, 700, -500, 0.72], [-1400, 900, -300, 0.7], [300, -1600, -420, 0.66]]) put(W.wildCrown(2100, (a + dx) | 0, leaf), x + dx, y + dy, z + H + dz, a + dx, q); }

  // ================================================================ the long grass (it is stood up by the level's rule: sward.js), and what stands in it
  pair(Y.fork(), 1480, -6150, 24, 1.15); round(1480, -6150, 90, 1500); body(1480, -6150, 330, 120, 260, 24); lit(1480 + 260, -6150, 1060, WARM, 1500); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; S(Y.sprig(i), 1480 + Math.cos(a) * 190, -6150 + Math.sin(a) * 160, i * 50); }
  pair(Y.can(), -3950, -5350, 62, 1.12); round(-3950, -5350, 235, 470); lit(-3800, -5150, 260, WARM, 1000); S(Y.dock(1), -4300, -5750, 20); S(Y.dandelion(1), -3300, -5850, 0); S(Y.sprig(2), -4180, -5180, 0); S(Y.sprig(3), -3780, -5600, 90);
  S(Y.barrow(), 3850, -4750, 212); { const a = 212 / 57.2958, f = [Math.sin(a), -Math.cos(a)]; body(3850, -4750, 760, 1080, 560, 212, { z: h(3850, -4750) + 400, walk: true }); for (const e of [-1, 1]) round(3850 + Math.cos(a) * e * 300 - f[0] * 480, -4750 + Math.sin(a) * e * 300 - f[1] * 480, 46, 420); round(3850 + f[0] * 800, -4750 + f[1] * 800, 150, 480); } S(Y.nettle(1), 4550, -5250, 0); S(Y.nettle(2), 4750, -4950, 40); S(Y.dock(0), 4560, -4250, 70);
  // flower pots: some lie broken, in some of them somebody lives, with the door shut
  const home = (x, y, yaw, r, hh, k) => { S(Y.pot(r, hh, 3, k), x, y, yaw); glow(Y.potGlow(r, hh), x, y, h(x, y), yaw); round(x, y, r + 14, hh); const a = (yaw - 90) / 57.2958; lit(x + Math.cos(a) * (r + 90), y + Math.sin(a) * (r + 90), h(x, y) + hh * 0.6, WARM, 900); };
  home(-2100, -3262, 40, 230, 430, 0); home(-3050, -7900, 35, 210, 390, 1); home(-3950, -7350, 80, 190, 350, 3); home(2350, -3270, -25, 240, 440, 2); home(4050, -6650, -70, 220, 410, 0);
  for (const [x, y, r, hh, k, a] of [[-4500, -4700, 190, 360, 0, 0], [2900, -7350, 210, 390, 2, 40]]) { S(Y.pot(r, hh, k ? 2 : 0, k), x, y, a); round(x, y, r + 10, hh); S(Y.shards(k), x + 260, y - 160, a); }
  { const m = Y.pot(215, 400, 0, 1); put(m, -3000, -4650, h(-3000, -4650) + 196, 30, 1, R(82, 30, 0)); body(-3000 + 150, -4650 + 90, 460, 400, 400, 30); }
  // a row of cabbages either side of the glasshouse, each behind its label
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const x = e * (3150 + i * 840), y = GH.y0 - 330 - 40 * (i % 2); S(Y.cabbage(300, (i + (e > 0 ? 1 : 0)) % 3), x, y, i * 70); round(x, y, 260, 330); } for (const [x, k] of [[-2820, 1], [2820, 0], [1050, 2], [-1050, 3]]) S(Y.label(k), x, GH.y0 - 300, 6 * (k - 1.5));
  // what the Leviathan took with it: planks and bars of the sluice; and by the water
  for (const [x, y, a, k] of [[-620, -8100, 20, 0], [520, -7950, 100, 1], [1500, -7480, 64, 2], [-1050, -7600, 150, 0]]) S(Y.wreck(k), x, y, a, 1, 14);
  for (let i = 0; i < 46; i++) { const s = 2300 + (DITCH.L - 4300) * i / 46, [x, y, ux, uy] = DITCH.at(s), e = (i % 2 ? 1 : -1) * (300 + 120 * wv(i * 3)), X = x - uy * e, Z = y + ux * e; if (Math.abs(X) > HX - 160 || Z < MOUTH + 160 || LANES.some((L) => L.near(X, Z).d < 420)) continue; S(i % 5 === 1 ? Y.dock(i % 4) : i % 3 ? Y.sprig(i % 6) : Y.nettle(i % 4), X, Z, i * 50, 0.9); }
  // nettles along the wall and the boards, docks, clover, dandelions
  for (let i = 0; i < 30; i++) { const e = i % 2 ? 1 : -1, y = -8200 + 5100 * wv(i * 3.3), x = e * (HX - 170 - 190 * wv(i * 7)); if (CLEAR.some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2] * 0.8)) continue; S(Y.nettle(i % 4), x, y, i * 77, 0.9 + 0.3 * wv(i)); }
  const free = (x, y, r = 120) => K.open(x, y, r) && DITCH.near(x, y).d > 470 && !inGH(x, y, 260) && WAY.near(x, y).d > 330 && Math.hypot(x - LENS[0], y - LENS[1]) > 700;
  K.scatter(70, [-5300, -8300, 5300, 7700], 300, (x, y) => free(x, y) && !tall(x, y), (x, y, i) => S(i % 3 ? Y.clover(i % 4) : Y.sprig(i % 6), x, y, i * 61, 0.9 + 0.4 * wv(i)));
  K.scatter(46, [-5200, -8300, 5200, 7800], 420, (x, y) => free(x, y, 90) && !tall(x, y) && Math.hypot(x, y - HEAP.y) > 2300, (x, y, i) => S(Y.daisy(i % 4), x, y, i * 57, 1.0 + 0.4 * wv(i)));
  K.scatter(16, [-5200, -8200, 5200, -3300], 900, (x, y) => free(x, y, 200) && !tall(x, y), (x, y, i) => (i % 3 === 0 ? S(Y.dock(i % 4), x, y, i * 40) : S(Y.bloom(i % 6, 160 + 30 * (i % 3)), x, y, i * 70)));
  K.scatter(8, [-5200, -8000, 5200, -3400], 1500, (x, y) => free(x, y, 200) && !tall(x, y), (x, y, i) => { S(Y.pins(i % 6, 150 + 40 * (i % 3)), x, y, i * 70); round(x, y, 90, 260); });

  // ================================================================ the glasshouse
  { const L = GH.L; for (let i = 0; i <= GH.n; i++) put(Y.ghRib(i), 0, GH.y0 + i * L, 0); for (let i = 0; i < GH.n; i++) { const y = GH.y0 + (i + 0.5) * L; put(Y.ghBay(i), 0, y, 0); put(Y.ghBase(L, i), -GH.W, y, 0, -90); put(Y.ghBase(L, i + 2), GH.W, y, 0, 90); for (const e of [-1, 1]) put(Y.bench(L, i + (e > 0 ? 1 : 0)), e * (GH.W - 90), y, 0, -e * 90); }
    put(Y.ghGable(0), 0, GH.y0, 0, 0); put(Y.ghGable(1), 0, GH.y1, 0, 180); for (const e of [-1, 1]) { M.Solid(V(e * GH.W, 0, GH.B / 2 - 30), V(200, GH.y1 - GH.y0 + 200, GH.B + 60), false); M.Solid(V(e * (GH.W - 90 - 390), 0, 870), V(740, GH.y1 - GH.y0 - 60, 60), false); for (const y of [GH.y0, GH.y1]) { M.Solid(V(e * (GH.W + GH.DW + 60) / 2, y, GH.B / 2 - 30), V(GH.W - GH.DW - 60, 200, GH.B + 60), false); round(e * (GH.DW + 60), y, 56, GH.DH, { z: -20 }); } M.Solid(V(e * (GH.W / 2 + 1100), GH.y0, 1200), V(GH.W - 200 - 0, 40, 60), false); for (let i = 0; i < GH.n; i++) for (const f of [-1, 1]) round(e * (GH.W - 90 - 716), GH.y0 + (i + 0.5) * L + f * (L / 2 - 50), 38, 880, { z: -20 }); }
    for (let i = 0; i < 5; i++) put(Y.bricks(1160, i), 0, GH.y0 + 580 + i * 1160, 0, i % 2 ? 180 : 0);
    for (let i = 0; i < 5; i++) for (const e of [-1, 1]) { const [x, y] = VINES[i * 2 + (e > 0 ? 1 : 0)]; put(Y.vine(i + (e > 0 ? 1 : 0)), x, y, 40, e < 0 ? 90 : -90); put(Y.pot(190, 210, 0, i), x, y, 0, i * 40); round(x, y, 170, 210, { z: -30 }); }
    // what stands on the benches, and under them
    for (let i = 0; i < 22; i++) { const e = i % 2 ? 1 : -1, y = GH.y0 + 320 + (GH.y1 - GH.y0 - 640) * ((i >> 1) + 0.5 * wv(i)) / 11, x = e * (GH.W - 280 - 330 * wv(i * 3)), r = 90 + 60 * wv(i * 5); if (i % 7 === 3) { put(Y.pot(r, r * 1.9, 3, i), x, y, 906, e < 0 ? 90 : -90); glow(Y.potGlow(r, r * 1.9), x, y, 906, e < 0 ? 90 : -90); lit(x - e * 200, y, 1050, WARM, 700); } else { put(Y.pot(r, r * 1.9, i % 5 === 2 ? 2 : 0, i), x, y, 904, i * 50); if (i % 5 !== 2) put(i % 3 ? Y.sprig(i % 6) : Y.dock(i % 4), x, y, 904 + r * 1.5, i * 40, i % 3 ? 0.9 : 0.5); } }
    for (const [x, y, k, r] of [[-2300, -1200, 1, 190], [2280, 900, 4, 210], [-2250, 1900, 0, 170], [2300, -2100, 3, 160]]) put(Y.pins(k, r), x, y, 2, k * 60); for (const [x, y, k, r] of [[-1250, -700, 2, 150], [1180, 1700, 5, 170], [-1150, 2200, 3, 130], [1240, -1500, 0, 140]]) put(Y.bloom(k, r), x, y, 1, k * 70);
    put(Y.trug(), -1120, 560, 4, 34); body(-1120, 560, 600, 330, 170, 34, { z: -10 }); put(Y.butt(), 1500, 2330, 20, 0, 0.82); round(1500, 2330, 330, 1000, { z: -20 }); put(Y.pot(210, 380, 0, 2), 1080, -120, 0, 20); round(1080, -120, 215, 380, { z: -20 }); put(Y.pot(170, 330, 0, 1), 1270, 210, 0, 80); round(1270, 210, 175, 330, { z: -20 }); put(Y.shards(3), -1050, -1650, 2, 60); put(Y.label(1), -1450, -2420, 60, 14); put(Y.label(3), 1450, 1290, 60, -10);
    // the walls that shut the garden to either side of it
    for (const y of [GH.y0, GH.y1]) for (const e of [-1, 1]) { const f = y < 0 ? 0 : 180; for (let i = 0; i < 2; i++) { const x = e * (GH.W + 780 + i * 1420); put(Y.wall(1420, i + (e > 0 ? 3 : 0) + (y > 0 ? 7 : 0), 1450), x, y, Math.min(h(x - 600, y), h(x + 600, y)) - 40, f); } M.Solid(V(e * (GH.W + 1500), y, 700), V(2900, 180, 1700), false); put(Y.ivy(700, 1000, Math.round(e + y)), e * (GH.W + 700 + 900 * wv(e + y)), y + (y < 0 ? -10 : 10), -20, f); } }
  put(Y.butt(), -GH.W - 520, GH.y1 + 560, h(-GH.W - 520, GH.y1 + 560), 180); round(-GH.W - 520, GH.y1 + 560, 400, 1250);

  // ================================================================ the yard behind it: the burning glass, and the heap in its bay
  put(Y.bay(HEAP.w, HEAP.d, 1250), HEAP.x, HEAP.y0, 0); for (const e of [-1, 1]) { body(HEAP.x + e * (HEAP.w + 40), HEAP.y0 + HEAP.d / 2, 130, HEAP.d + 170, 1300); for (const y of [0, HEAP.d / 2, HEAP.d]) body(HEAP.x + e * HEAP.w, HEAP.y0 + y, 130, 130, 1300); } body(HEAP.x, HEAP.y0 + HEAP.d + 58, 2 * HEAP.w + 190, 70, 1300); round(STEP[0], STEP[1], 194, 37, { walk: true }); body(LENS[0], LENS[1], 930, 100, 52); for (const e of [-1, 1]) { round(LENS[0] + e * 398, LENS[1], 46, 720); body(LENS[0] + e * 398, LENS[1], 84, 610, 44); }
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const x = e * (2250 + 760 * (i % 2) + 300 * wv(i)), y = 4300 + i * 560; if (i === 1) { S(Y.pot(200, 370, 0, i), x, y, 30); round(x, y, 205, 370); } else { S(Y.cabbage(300, (i + (e > 0 ? 2 : 0)) % 3), x, y, i * 80); round(x, y, 260, 330); } }
  home(-3150, 3560, 150, 230, 420, 2); home(3250, 3620, -160, 210, 390, 1); home(4700, 7300, -110, 220, 400, 3);
  for (const [x, y, k, a] of [[-1900, 3500, 0, 170], [1800, 3480, 2, -174], [-4500, 7500, 1, 100]]) S(Y.label(k), x, y, a);
  K.scatter(9, [-3400, 3300, 3400, 7700], 900, (x, y) => free(x, y, 220) && Math.hypot(x, y - HEAP.y) > 2000, (x, y, i) => { S(i % 2 ? Y.pins(i % 6, 170) : Y.bloom(i % 6, 210), x, y, i * 70); if (i % 2) round(x, y, 90, 260); });
  // ---- the hedge, the gate, the lawn and the house
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) put(Y.hedge(1560, 2300, i + (e > 0 ? 1 : 0)), e * (1720 + i * 1540), HEDGE, h(e * (1720 + i * 1540), HEDGE) - 40); put(Y.gatePosts(), 0, HEDGE, 20); for (const e of [-1, 1]) M.Solid(V(e * 3300, HEDGE, 1000), V(4760, 900, 2700), false); for (const e of [-1, 1]) M.Solid(V(e * 1200, HEDGE + 900, 900), V(200, 1500, 2400), false); M.Solid(V(0, HEDGE + 760, 900), V(2400, 160, 2400), false);
  { const H = Y.house(), s = 0.56; put(H[0], 1000, 14900, 60, 0, s); glow(H[1], 1000, 14900, 60, 0, s); }
  for (const [x, y, a] of [[0, 10700, 0], [-1700, 12100, 30]]) put(Y.hoop(), x, y, h(x, y), a); put(Y.ball(0), 420, 10250, h(420, 10250), 30); put(Y.ball(1), -1200, 11300, h(-1200, 11300), 0);

  const spots = { spawn: [0, -11150], yaw: Math.PI, exit: [0, 7900], textYaw: -90, box: [1300, 7820], bench: [-1300, 7820], benchYaw: 90, chest: [1300, 7820], chestYaw: 90, ammo: [-1500, -7350], ammoYaw: 60, ammoMore: [[-1500, -1900, 90], [1300, 3340, 180]], ammo2: [2500, -4100, 20], press: [2100, 7780], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: [[0, -11150, 700], [LENS[0], LENS[1], 700]], turf: { flowers: 0.012, tall: 30 } };
}
// where the tomato plants stand in the glasshouse
export const VINES = Array.from({ length: 10 }, (_, i) => [(i % 2 ? 1 : -1) * 1560, GH.y0 + 700 + (i >> 1) * 1100 + (i % 2 ? 180 : 0)]);
// what is in the air: spores coming down like snow, thick at first; seeds; the drip in the glasshouse
export function plotAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c, x0 = c.x - cx, y0 = c.z - cy, st = (plotAir.st ||= { d: 0, m: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Ru = g.descent && g.descent.rule, day = Ru && Ru.day !== undefined ? Ru.day : 0, ins = inGH(x0, y0, -50);
  st.d += dt * (ins ? 9 : 30) * (1 - 0.75 * day); while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2600 * Math.sqrt(Math.random()), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, y = c.y + rnd(100, 900), s = rnd(5, 13); g.fx.add({ pos: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(rnd(-30, 30), rnd(-110, -60), rnd(-30, 30)), drag: 0.01, life: rnd(5, 9), size0: s, size1: s, c0: [0.96, 0.98, 0.96, 0.85], c1: [0.96, 0.98, 0.96, 0], fadeIn: 0.8, fadeOut: 1.2, tex: 'FX_Disc', kind: 'fx', glow: 0.25 }); }
}
