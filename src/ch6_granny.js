// (NOTES 579) Chapter 6, map 4: Granny's Garden. A pocket of green in the red hills, on the morning after the Bowl. Three gardens one behind the other, with woven fences and walls of maize round them: the cabbages; the pumpkins,
// where her house sits on its legs across the way; and the yard behind the house, where she cooks. Everything here has been watered with the brew.
// Local units, 100 to a metre: x across (+x on the left as you go), y the way you go, z up. What the garden does is in rules_granny.js; the vegetables that can be trodden on or picked up stand in VEG (veg.js puts them up).
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as R from './props_red.js';
import * as B from './props_gob.js';
import * as P from './props_granny.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const PATCH = [-2300, -8150, 2300, -4060], FIELD = [-2650, -3960, 2650, 560], YARD = [0, 3560, 2200], GATE1 = [0, -4010], HUT = [0, 640], WAY = 640;   // WAY: half as wide as the way through under the house
export const VATS = [[900, -5350], [-1500, -2500]], CROW = [1560, -2440], STUMP = [900, -330], EXIT = [0, 5180];
export const inYard = (x, y, m = 0) => Math.hypot(x - YARD[0], y - YARD[1]) < YARD[2] - m;
export const land = (x, y, m = 0) => (Math.abs(x) < PATCH[2] - 70 - m && y > PATCH[1] + 70 + m && y < PATCH[3] - 40 - m) || (Math.abs(x) < 560 - m && y > -4300 && y < -3700) || (Math.abs(x) < FIELD[2] - 70 - m && y > FIELD[1] + 40 + m && y < FIELD[3] - 60 - m) || (Math.abs(x) < WAY - 60 - m && y > 300 && y < 1750) || inYard(x, y, 80 + m);
// [what, x, y, size, turn, which]   what: 0 a cabbage, 1 a pumpkin
export const VEG = [
  // they stand along the fences, two and two in places, with an island here and there: between them there is room to run (NOTES 579: the first garden was full of them, with lanes four strides wide)
  [0, 1960, -7300, 1.15, 20, 0], [0, 1440, -7110, 0.95, 80, 1], [0, -1960, -6900, 1.15, 10, 2], [0, 1970, -5950, 1.10, 50, 2], [0, -1960, -5300, 1.15, 200, 1], [0, 1990, -4700, 1.0, 95, 0], [0, -560, -5850, 1.0, 160, 2],
  [1, 2230, -3250, 1.1, 0, 0], [1, 1590, -3440, 0.95, 60, 1], [1, 2240, -1250, 1.1, 20, 2], [1, -2230, -3510, 1.1, 100, 0], [1, -2240, -1150, 1.1, 140, 1], [1, 820, -1780, 1.0, 80, 3],
];
export const vegR = (v) => (v[0] ? 330 : 262) * v[3];      // how much room it takes on the ground
const EDGE = 260;
function height(x, y) {
  let z = 230 * hills(x, y, 1500, 6) + 60; const out = Math.max(Math.abs(x) - 3300, Math.max(-8900 - y, y - 6700), 0); z = lerp(10 * nz(x, y, 520, 3), z, sst(0, 1900, out)); z += 900 * sst(1500, 4200, out);
  // the beds lie a little higher than the ways between them
  if (y > PATCH[1] && y < FIELD[3] && Math.abs(x) < FIELD[2]) { let m = 0; for (const v of VEG) { const d = Math.hypot(x - v[1], y - v[2]); m = Math.max(m, 1 - sst(260, 560, d)); } z += 34 * m; }
  return z;
}
const SOIL = [0x6a4630, 0x5c3c28, 0x785238, 0x523422], GRASS = [0x7a9a44, 0x86a84c, 0x6c8c3c, 0x94b254];
function paint(q) {
  q.all(0x88a24a); q.blots(620, 220, 780, GRASS, 0.34); q.blots(420, 70, 260, [0x9ab858, 0x78943e, 0xa4bc64], 0.3); q.blots(230, 240, 700, [0xc08a5c, 0xb57c52, 0xcc9a6c], 0.55, (x, y) => Math.max(Math.abs(x) - 3900, -9700 - y, y - 7400) > 0);
  // the ways: trodden earth, wide, from gate to gate
  const main = new Line([[0, -8100], [160, -7000], [260, -6100], [60, -5200], [0, -4000], [80, -3000], [-60, -1900], [60, -900], [0, 200], [0, 1500], [0, 3000]], 3); q.stroke(main, 760, 0xb08a5e, 0.62, { rag: 0.5 }); q.stroke(main, 520, 0xbd986a, 0.75, { rag: 0.55 }); q.stroke(main, 300, 0xcaa678, 0.45, { rag: 0.8 });
  for (const [L, w] of [[[[-2150, -6750], [-600, -6700], [700, -6800], [2150, -6700]], 420], [[[-2150, -5000], [-700, -5050], [700, -5040], [2150, -4980]], 420], [[[-2450, -2700], [-1200, -2560], [300, -2500], [2450, -2720]], 420], [[[-2450, -1150], [-800, -1240], [900, -1300], [2450, -1500]], 380]]) { const l = new Line(L, 3); q.stroke(l, w + 160, 0xa8845a, 0.5, { rag: 0.6 }); q.stroke(l, w, 0xb99466, 0.6, { rag: 0.7 }); }
  // the beds: dark soil, drawn up in ridges round what grows in them
  for (const [i, v] of VEG.entries()) { const [, x, y, s] = v, r = 540 * s; q.blot(x, y, r * 1.06, 0x7a5a3a, 0.8, 1, i, 0.16); q.blot(x, y, r * 0.96, SOIL[i % 4], 0.95, 1, i * 3, 0.14); for (let k = 0; k < 4; k++) { const e = (k - 1.5) * r * 0.40, w = Math.sqrt(Math.max(0, 1 - (e / r) ** 2)) * r * 0.86, a = (i % 2 ? 0.12 : -0.10); q.stroke(new Line([[x - w, y + e - w * a], [x, y + e], [x + w, y + e + w * a]], 2), 34, 0x4a2e1e, 0.6, { rag: 0.8 }); q.stroke(new Line([[x - w, y + e + 34 - w * a], [x, y + e + 34], [x + w, y + e + 34 + w * a]], 2), 24, 0x8a6040, 0.5, { rag: 0.8 }); } }
  // the yard: beaten flat, burnt where the pot has stood
  q.blot(YARD[0], YARD[1], YARD[2] + 120, 0xa88458, 0.85, 1, 5, 0.06); q.blot(YARD[0], YARD[1], YARD[2] * 0.93, 0xb8946a, 0.75, 1, 9, 0.10); q.blot(YARD[0], YARD[1], 1250, 0xc4a076, 0.45, 1, 12, 0.25); q.blot(YARD[0], YARD[1], 420, 0x5a4434, 0.7, 1, 15, 0.3); q.blot(YARD[0], YARD[1], 260, 0x3a2c26, 0.6, 1, 17, 0.3);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 600 + 1500 * Math.sqrt(wv(i * 3)); q.blot(YARD[0] + Math.cos(a) * r, YARD[1] + Math.sin(a) * r, 60 + 130 * wv(i), i % 4 === 0 ? 0x9ac24a : i % 3 ? 0xa8845a : 0xd0b084, 0.42, 1, i, 0.5); }
  // where somebody has spilt the brew: the grass there is another green
  for (let i = 0; i < 34; i++) { const x = (wv(i * 5) - 0.5) * 4800, y = -7900 + 8300 * wv(i * 7 + 2); q.blot(x, y, 50 + 120 * wv(i), 0x9ad04a, 0.34, 1, i, 0.5); }
}
export function buildGranny(M, O) {
  const { GM, cx, cy, hx, hy } = O, pads = [[HUT[0], HUT[1], 1500, 1500, 0, 0, 300], [YARD[0], YARD[1], 3300, 3300, 0, 0, 500], [GATE1[0], GATE1[1], 1200, 700, 0, null, 200]];
  const Tn = new Terrain({ cx, cy, hx, hy, out: 5200, height, paint, rock: 0xa8603e, rock2: 0x8c4a32, px: 9, pads }); GM.zones[O.zone].terrain = Tn; Tn.build(O.world, O.chunk); const K = terraKit(M, Tn, O, 41), { S, put, glow, h, round, body, light } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ================================================================ the fences and what stands behind them
  const fence = (ax, ay, bx, by, out, { maize = true, k0 = 0, rows = 2 } = {}) => {      // from a to b, `out` the side the maize is on
    const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / 560)), a = Math.atan2(by - ay, bx - ax) * DG, ux = (bx - ax) / l, uy = (by - ay) / l, ox = -uy * out, oy = ux * out, L = Math.round(l / n / 10) * 10 + 10; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(ax, bx, t), y = lerp(ay, by, t); S(P.hurdle(L, 430, (i + k0) % 3), x, y, a); }
    M.Solid(V((ax + bx) / 2 + ox * 40, (ay + by) / 2 + oy * 40, 215), V(l + 60, 130, 560), false, a); M.Blocker(V((ax + bx) / 2 + ox * 40, (ay + by) / 2 + oy * 40, 1500), V(l + 60, 110, 2400), a);
    if (maize) { const m = Math.round(l / 620); for (let r = 0; r < rows; r++) for (let i = 0; i < m; i++) { const t = (i + 0.5 + (r % 2 ? 0.25 : -0.1)) / m, x = lerp(ax, bx, t) + ox * (190 + r * 240), y = lerp(ay, by, t) + oy * (190 + r * 240), q = i * 3 + r * 7 + k0; if (keepOut(x, y)) continue; S(P.maize(q % 4 + (r ? 4 : 0)), x, y, a + (wv(q) < 0.5 ? 180 : 0) + 8 * (wv(q + 3) - 0.5), 0.94 + 0.16 * wv(q + 5)); } }
  };
  const keepOut = (x, y) => land(x, y, -240) || Math.hypot(x, y - 640) < 1300;
  const [x0, y0, x1, y1] = PATCH, [u0, v0, u1, v1] = FIELD; fence(x1, y0, x1, y1, -1, { k0: 1 }); fence(x0, y0, x0, y1, 1, { k0: 5 }); fence(x0, y0, x1, y0, -1, { k0: 3 }); fence(x0 - 320, GATE1[1], -580, GATE1[1], 1, { maize: false }); fence(580, GATE1[1], x1 + 320, GATE1[1], 1, { maize: false, k0: 2 }); fence(u1, v0 - 60, u1, v1, -1, { k0: 2 }); fence(u0, v0 - 60, u0, v1, 1, { k0: 7 }); fence(u0, v1, -WAY, v1, 1, { k0: 4 }); fence(WAY, v1, u1, v1, 1, { k0: 6 });
  // the way under the house: a fence on each side of it as far as the yard
  { const y2 = YARD[1] - Math.sqrt(YARD[2] ** 2 - WAY ** 2) + 30; for (const e of [-1, 1]) fence(e * WAY, v1, e * WAY, y2, e > 0 ? -1 : 1, { maize: false, k0: 3 + e }); const n = 22, a0 = Math.asin(WAY / YARD[2]); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + a0 + (i / n) * (Math.PI * 2 - 2 * a0), b = -Math.PI / 2 + a0 + ((i + 1) / n) * (Math.PI * 2 - 2 * a0), r = YARD[2]; fence(YARD[0] + Math.cos(a) * r, YARD[1] + Math.sin(a) * r, YARD[0] + Math.cos(b) * r, YARD[1] + Math.sin(b) * r, -1, { k0: i, rows: 2 }); } }
  // sunflowers look over the fences into the garden, all of them the same way: at you
  const sun = (x, y, k, s = 1) => S(P.sunflower(k), x, y, Math.atan2(-(x - 0), y - (y < -4000 ? -6100 : y < 700 ? -1700 : YARD[1])) * DG * 1 + 0, s); for (const [i, y] of [-7700, -6900, -6050, -5200, -4500].entries()) for (const e of [-1, 1]) sun(e * (x1 + 130), y + 90 * wv(i + e), (i + (e > 0 ? 1 : 3)) % 4, 0.96); for (const [i, y] of [-3500, -2750, -1900, -1050, -250].entries()) for (const e of [-1, 1]) sun(e * (u1 + 130), y + 90 * wv(i * 3 + e), (i + (e > 0 ? 0 : 2)) % 4); for (let i = 0; i < 9; i++) { const a = (-50 + i * 35) / DG, r = YARD[2] + 150; if (Math.abs(Math.cos(a) * r) < 900 && Math.sin(a) < 0) continue; sun(Math.cos(a) * r, YARD[1] + Math.sin(a) * r, i % 4); }
  for (const [x, y, k] of [[-1500, -8290, 1], [-500, -8300, 3], [620, -8290, 0], [1650, -8300, 2]]) sun(x, y, k);
  // ================================================================ the first garden
  S(P.arch(1180, 1150), GATE1[0], GATE1[1], 0); for (const e of [-1, 1]) M.Solid(V(e * 640, GATE1[1], 500), V(170, 200, 1300), false);
  for (const [x, y, k] of [[-2080, -7930, 0], [2090, -7920, 1], [2100, -4270, 2], [-2100, -4270, 1], [-2130, -6120, 2], [2130, -6620, 0]]) S(P.carrot(k), x, y, k * 80); for (const [x, y, k] of [[-2080, -7560, 0], [2100, -5330, 1], [-1150, -8000, 2], [1180, -8000, 0]]) S(P.leek(k), x, y, k * 20); for (const [x, y, k] of [[1580, -4290, 1], [-2060, -4620, 2], [760, -4330, 0], [-1240, -4300, 1]]) { S(P.radish(k), x, y, k * 90); round(x, y, 120, 210); }
  S(P.sign_(1), 760, -7640, 12); round(760, -7640, 26, 330); S(P.sign_(0), -520, -4260, -8); S(P.wcan(), 2120, -5080, 100); round(2120, -5080, 100, 190); S(P.heap(0), -1620, -7960, 20); round(-1620, -7960, 150, 110); for (const [x, y, k] of [[1190, -5130, 0], [-760, -4300, 1], [-2160, -5830, 1], [2150, -6420, 0]]) { S(P.jar(k), x, y, k * 180 + 20); glow(P.jarGlow(), x, y, h(x, y), k * 180 + 20); }
  // ================================================================ the second: pumpkins on their runners, beans, and somebody who is meant to keep the crows off
  for (const [i, v] of VEG.entries()) if (v[0]) { const [, x, y, s, a] = v; S(P.vine(i), x + Math.cos(a) * 260 * s, y + Math.sin(a) * 260 * s, a * 3, 0.95); }
  for (const [x, y, k] of [[2380, -3780, 0], [-2390, -2300, 1], [2390, -1760, 2], [2380, 270, 1], [-2380, 270, 2], [1420, 300, 0], [-1420, 300, 1]]) { S(P.beans(k), x, y, k * 40); round(x, y, 262, 900); } S(P.scarecrow(), CROW[0], CROW[1], -24); round(CROW[0], CROW[1], 46, 900); S(P.heap(1), 2380, -640, 30); round(2380, -640, 150, 130); S(P.heap(1), -1460, -3830, 80); round(-1460, -3830, 150, 130); S(P.sign_(0), 760, 380, 14); round(760, 380, 26, 330);
  for (const [x, y, k] of [[-520, -3780, 1], [2440, -2560, 0], [-2440, -560, 0], [980, 400, 1], [-880, 400, 0]]) { S(P.jar(k), x, y, k * 180 - 20); glow(P.jarGlow(), x, y, h(x, y), k * 180 - 20); round(x, y, 22, 400); }
  S(P.stump(), STUMP[0], STUMP[1], 200); round(STUMP[0], STUMP[1], 110, 220);
  // ================================================================ her yard. The middle is free; round the edge what she needs
  { const at = (a, r) => [YARD[0] + Math.cos(a / DG) * r, YARD[1] + Math.sin(a / DG) * r], face = (a) => a + 90 + 180, E = 1930; const stand = (p, a, r, half, hh, extra = 0, s = 1) => { const [x, y] = at(a, r); S(p, x, y, face(a) + extra, s); if (half) round(x, y, half, hh); return [x, y]; };
    { const [x, y] = stand(P.bigPot(), 62, 1780, 330, 1900, 6); const d = face(62) + 6; put(P.dregs(), x, y, h(x, y) + 2, d); }
    { const [x, y] = stand(P.washing(0), 128, E - 20, 0, 0); const a = face(128) / DG; for (const e of [-1, 1]) round(x + Math.cos(a) * 750 * e, y + Math.sin(a) * 750 * e, 30, 600); } { const [x, y] = stand(P.washing(1), 168, E - 20, 0, 0); const a = face(168) / DG; for (const e of [-1, 1]) round(x + Math.cos(a) * 750 * e, y + Math.sin(a) * 750 * e, 30, 600); }
    for (const [a, k] of [[8, 0], [16, 1], [24, 0]]) stand(P.skep(k), a, E, 150, 420); stand(P.herbs(0), 206, E - 10, 0, 0); { const [x, y] = at(206, E - 10); body(x, y, 640, 90, 420, face(206)); } stand(P.herbs(1), 322, E - 10, 0, 0); { const [x, y] = at(322, E - 10); body(x, y, 640, 90, 420, face(322)); } stand(P.heap(0), 344, E, 150, 130); stand(P.heap(1), 228, E, 150, 130); stand(P.wcan(), 100, E - 40, 100, 190, 30); stand(P.radish(1), 40, E + 60, 0, 0); stand(P.leek(0), 88, E + 110, 0, 0); stand(P.leek(2), 308, E + 90, 0, 0); stand(P.carrot(1), 300, E + 90, 0, 0); stand(P.carrot(0), 240, E + 90, 0, 0);
    for (const a of [50, 112, 190, 250, 290, 355]) { const [x, y] = at(a, E + 30); S(P.jar(a % 2), x, y, face(a)); glow(P.jarGlow(), x, y, h(x, y), face(a)); round(x, y, 22, 400); } for (const [a, k] of [[74, 0], [146, 1]]) { const [x, y] = at(a, E + 40); S(B.cauldron(k), x, y, a); glow(B.soup(k), x, y, h(x, y), a); round(x, y, 110, 300); light(x, y, 340, 0x9cf05a, 800, 0.3, 3600); } S(B.banner(0), ...at(82, E + 60), face(82)); round(...at(82, E + 60), 34, 520); S(B.banner(2), ...at(98, E + 60), face(98)); round(...at(98, E + 60), 34, 520); }
  // ================================================================ round about: the red hills with the sun on them
  for (const [i, [x, y, k, s]] of [[-7600, -7200, 0, 0.9], [-9000, -2400, 1, 1.0], [-7900, 2800, 3, 0.95], [-6400, 8200, 2, 1.0], [7700, -6300, 2, 0.95], [9200, -900, 0, 1.0], [7600, 3600, 1, 0.9], [6200, 8900, 3, 1.0], [-1900, 11000, 1, 0.9], [2700, 11600, 0, 1.0], [-3300, -12800, 2, 0.9], [3900, -13200, 3, 1.0]].entries()) put(R.butte(k), x, y, 40, i * 40, s);
  K.scatter(70, [-5200, -9400, 5200, 8200], 420, (x, y) => !keepOut(x, y) && Math.max(Math.abs(x) - 3300, -8900 - y, y - 6500) > 0, (x, y, i) => S(i % 3 ? R.juniper(i) : R.boulders(i), x, y, i * 47, 0.8 + 0.6 * wv(i)));
  const spots = { spawn: [0, -7780], yaw: Math.PI, exit: EXIT, textYaw: -90, box: [-620, 4700], bench: [620, 4700], benchYaw: 180, chest: [-620, 4500], chestYaw: 180, ammo: [-560, -7760], ammoYaw: 150, ammoMore: [[620, -4480, 180], [860, -3700, 200], [-520, -160, 160], [820, 2100, 60]], ammo2: [-820, 2060, 120], press: [0, 4700], pressYaw: 90 };
  void EDGE; return { terrain: Tn, spots, noSector: true, keep: [[0, -7780, 520], [0, GATE1[1], 700], [0, HUT[1], 1000], [YARD[0], YARD[1], 1500], ...VATS.map(([x, y]) => [x, y, 420])], turf: null };
}
// what is in the air on a morning like this: seeds and small gold flies low over the beds, 
export function grannyAir(g, dt, A) {
  const c = g.camera.position, st = (grannyAir.st ||= { d: 0 }), rnd = (a, b) => a + Math.random() * (b - a), T = A.terrain; st.d += dt * 9; while (st.d > 1) { st.d -= 1; const x = c.x + rnd(-1500, 1500), z = c.z + rnd(-1500, 1500), y = T.H(x, z) + rnd(40, 420); g.fx.add({ pos: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(rnd(-22, 22), rnd(-6, 20), rnd(-22, 22)), drag: 0.05, life: rnd(3, 6), size0: rnd(4, 8), size1: rnd(4, 8), c0: [1, 0.94, 0.62, 0.75], c1: [1, 0.9, 0.5, 0], fadeOut: 0.4, tex: 'FX_Disc', kind: 'fx', glow: 1 }); }
}
