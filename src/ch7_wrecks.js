// (NOTES 602) Chapter 7, the end of it: the Beach of Wrecks, low tide, just before the sun comes up. Ships have run aground here for a hundred years. In the middle lies one more of them; whoever knocks at it (oldclatter.js) finds
// out that somebody lives in it. What moves is his: the ship, the lighthouse, the crown, the sea.
//
// Local frame: x across (+x is on your left), y the way you look when you come in, the sea ahead (+y). The open sand is WR; nothing stands on it.
import * as THREE from 'three';
import { V, R as Rot } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit, crag, cliff } from './terrakit.js';
import * as W from './props_wrecks.js';
import * as F from './props_fleet.js';
import * as S7 from './props_sea.js';
import * as R from './props_red.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HX = 5200, HY = 5400, SEAZ = -40;
export const WR = { W: 3060, D0: -3050, D1: 3120, r: 1150 };      // the open sand: half as wide, from, to, and how round its corners are
export const LIGHT = [-2140, 2020], CROWN = [2250, 2120], HUTAT = [1180, 2980], BOAT = [0, 760];      // the lighthouse, the crown, a small wooden house, the wreck that is none
// how far inside the open sand a place is (less than 0: outside)
export const inSand = (x, y) => { const cy = (WR.D0 + WR.D1) / 2, hy = (WR.D1 - WR.D0) / 2, dx = Math.abs(x) - (WR.W - WR.r), dy = Math.abs(y - cy) - (hy - WR.r); return WR.r - Math.hypot(Math.max(0, dx), Math.max(0, dy)) - (dx < 0 && dy < 0 ? Math.max(dx, dy) : 0); };
const gully = (x, y) => 1 - sst(380, 760, Math.abs(x - 60 * Math.sin(y * 0.002)));      // the way down from the cliffs
export const floorAt = () => 0;
function height(x, y) {
  const d = -inSand(x, y); let z = 0; if (d > 0) {
    const sea = sst(2500, 3300, y), back = sst(-2300, -3100, y);
    z = lerp(lerp(d * 0.16 + 150 * sst(120, 900, d) + 240 * hills(x, y, 900, 5) * sst(300, 1300, d), 0, sea), 0, back) - sea * (16 * sst(0, 300, d) + 150 * sst(250, 1500, d) + 520 * sst(1500, 4000, d));
    // behind you: the ground goes up in the gully, and the cliffs stand on either side of it
    const g = gully(x, y); z += back * (sst(60, 700, d) * (190 * g + (1 - g) * (260 + 500 * sst(300, 1300, d))) + sst(700, 2600, d) * (260 + 500 * hills(x, y, 1500, 3)));
  }
  return z + (d > -200 ? 9 * nz(x, y, 300, 4) * sst(-200, 200, d) : 0);
}
function paint(Q) {
  const g = Q.g; Q.all(0xd6c5a4); Q.blots(260, 200, 760, [0xe2d3b2, 0xc9b592, 0xdaccac], 0.5); Q.blots(160, 60, 220, [0x8a9a56, 0x7a8c4c, 0x98a662], 0.55, (x, y) => inSand(x, y) < -420 && y < 1800); Q.blots(60, 140, 420, [0x9c8d78, 0x8a7c68], 0.55, (x, y) => inSand(x, y) < -500 && y < -2600);
  // wet sand: darker toward the sea, and the sky in it
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(134,112,84,${0.055 + 0.012 * i})`; g.beginPath(); const y0 = 700 + i * 300; g.moveTo(-5600, y0 + 240 * Math.sin(i)); for (let x = -5600; x <= 5600; x += 200) g.lineTo(x, y0 + 130 * Math.sin(x * 0.0011 + i * 1.7) + 60 * Math.sin(x * 0.0031 + i)); g.lineTo(5600, 6200); g.lineTo(-5600, 6200); g.fill(); }
  const pool = (x, y, rx, ry, a, c, al) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.globalAlpha = al; g.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20 * 6.2832, k = 1 + 0.16 * Math.sin(t * 3 + x) + 0.10 * Math.sin(t * 5 + y); g.lineTo(Math.cos(t) * rx * k, Math.sin(t) * ry * k); } g.fill(); g.restore(); };
  for (let i = 0; i < 26; i++) { const x = -3000 + 6000 * wv(i * 3.1), y = 900 + 2300 * wv(i * 5.7), rx = 160 + 300 * wv(i * 7.3), ry = rx * (0.22 + 0.2 * wv(i)), a = 0.25 * (wv(i * 9) - 0.5); pool(x, y, rx * 1.08, ry * 1.16, a, '#9a8160', 0.5); pool(x, y, rx, ry, a, '#c3b6ac', 0.75); pool(x, y - ry * 0.12, rx * 0.84, ry * 0.7, a, i % 3 ? '#e9c9b4' : '#b9cdd6', 0.8); }
  // what the tide has drawn: ripples, line after line
  for (let i = 0; i < 210; i++) { const x = -3300 + 6600 * wv(i * 1.7 + 2), y = -2700 + 5600 * wv(i * 2.9 + 5), L = 260 + 520 * wv(i * 4.1), b = 50 * (wv(i * 6.3) - 0.5); Q.stroke(new Line([[x - L, y + b], [x, y + 26 * Math.sin(i)], [x + L, y - b]], 2), 10 + 10 * wv(i), i % 3 ? 0xb4986c : 0xf2e2bd, 0.55, { rag: 0.7 }); }
  // prints of small boots, from the gully to where somebody has sat; and of something with a great many feet
  const print = (x, y, a, s, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 9 * s, 10 * s, 15 * s, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -13 * s, 8 * s, 8 * s, 0, 0, 7); g.fill(); g.restore(); }; for (let i = 0; i < 26; i++) { const t = i / 25, x = lerp(80, 1720, t) + 160 * Math.sin(t * 5), y = lerp(-3300, -2230, t) + 90 * Math.sin(t * 4); print(x + (i % 2 ? 16 : -16), y, -1.0, 1, 'rgba(120,98,68,0.5)'); }
  for (let i = 0; i < 46; i++) { const t = i / 45, x = lerp(-240, 3000, t) + 260 * Math.sin(t * 7), y = lerp(980, 1500, t) + 220 * Math.sin(t * 4 + 1); for (const e of [-1, 1]) { g.fillStyle = 'rgba(118,96,68,0.42)'; g.beginPath(); g.ellipse(x + 40 * (i % 2) + e * 30, y + e * 210 + 22 * ((i + (e > 0 ? 1 : 0)) % 2), 13, 27, e * 0.5, 0, 7); g.fill(); } }
}
// what stands in the water, for the foam round it: [x, y, how wide]
export const ROCKS = [[-3900, 3900, 330], [-5200, 4900, 560], [3700, 4100, 300], [5400, 5200, 520], [1500, 5000, 240], [-1500, 6400, 420], [-7800, 7600, 900], [7600, 8200, 800], [2600, 8600, 520]];

export function buildWrecks(M, O) {
  const { GM, cx, cy, hx, hy } = O, Tn = new Terrain({ cx, cy, hx, hy, out: 2600, height, paint, rock: 0x9c8d78, rock2: 0x7f725f, px: 8, pads: [] }); GM.zones[O.zone].terrain = Tn; Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 602), { S, put, body, round, scatter, light, h, deep } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy), lx = wx - cx, ly = wz - cy; if (inSand(lx, ly) < 40 || Math.hypot(lx - LIGHT[0], ly - LIGHT[1]) < 470) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- how far one gets: a wall nobody sees along the edge of the open sand
  { const n = 44, cY = (WR.D0 + WR.D1) / 2, P = (t) => { const a = t / n * 6.28318, c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 6000; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (inSand(c * m, cY + s * m) > -30) lo = m; else hi = m; } return [c * lo, cY + s * lo]; }; for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]); M.BlockerYaw(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1500), V(L + 60, 60, 3200), Math.atan2(b[1] - a[1], b[0] - a[0]) * DG); } }
  // ---- on the right a ship of the Big Folk on her side, half in the sand: a wall of boards as high as a house, leaning back; behind it her mast
  for (let i = 0; i < 6; i++) { const y = -2560 + i * 890, x = -3560 - 130 * Math.sin((i + 0.5) / 6 * Math.PI) * 0 - (i === 0 ? 120 : i === 5 ? 170 : 0); put(F.side(i, 1), x, y, 470 - 60 * Math.abs(i - 2.4), 90, 1, Rot(0, 90, 11)); body(x - 60, y, 900, 260, 1100, 90); if (i !== 4) put(F.bulwark(i % 2 ? 4 : 5, 1, i), x - 235, y - 140, 1090 - 60 * Math.abs(i - 2.4), 90, 1, Rot(0, 90, 13)); }
  for (let i = 0; i < 4; i++) put(F.mastLog(i % 3, 1), -4560 - 40 * i, -2300 + i * 780, h(-4560 - 40 * i, -2300 + i * 780) + 60, 0, 1, Rot(0, 90, 0)); put(F.nest ? F.nest() : F.mastTop(), -4980, 1150, h(-4980, 1150) + 40, 30, 1);
  // ---- on the left another one, of which there are only the bones: her keel in the sand, ribs on both sides of it, a few boards still on them, her stem ahead
  { const X = 3820; for (let i = 0; i < 2; i++) put(W.keel(), X, -1500 + i * 2700, h(X, -1500 + i * 2700) + 34, 90, 1); for (let i = 0; i < 9; i++) { const y = -2500 + i * 590, k = [0, 1, 0, 2, 1, 3, 0, 2, 1][i], q = [2, 0, 3, 1, 0, 0, 2, 0, 3][i], z = h(X, y) - 20; put(W.rib(q), X - 20, y, z, 180, 1.0 + 0.06 * (i % 3)); put(W.rib(k), X + 20, y + 30, z, 0, 1.05); round(X - 480, y, 90, 700); } for (const [y, z, k, a] of [[-1900, 540, 0, 90], [-700, 760, 1, 90], [900, 520, 2, 90], [2000, 700, 0, 90]]) put(W.hanging(k), X - 566, y, h(X, y) + z, a, 1, Rot(4 * (k - 1), a, 8)); put(W.stem(), X, 3050, h(X, 3050) - 40, 90, 1.1); }
  // ---- behind you: the cliffs, and the gully between them
  const CC = [0xb4a388, 0xa39277, 0xc3b399, 0x94846b], LL = [0x8a9a56, 0x98a662, 0x7a8c4c]; for (const [x, y, a, L, H, v] of [[-1500, -3760, 176, 1500, 760, 1], [-3000, -3500, 160, 1700, 900, 2], [1560, -3770, 184, 1500, 700, 3], [3050, -3520, 200, 1700, 820, 4], [-820, -4350, 112, 1200, 620, 5], [860, -4380, 68, 1200, 640, 6]]) K.face(L, H, v, x, y, a, h(x, y) - 40, CC, LL);
  for (const [x, y, r, H, v] of [[-4300, -2900, 420, 900, 1], [4350, -3050, 460, 760, 2], [-4600, 1700, 360, 520, 3]]) { const p = crag(r, H, v, CC, LL); put(p, x, y, deep(p, x, y, v * 40, 1) - 20, v * 40, 1); }
  // ---- the lighthouse's rock (the tower on it is his, sooner or later)
  put(W.lightRock(), LIGHT[0], LIGHT[1], 0, 24, 1); round(LIGHT[0], LIGHT[1], 330, 112, { z: -20 });
  // ---- somebody came for a day at the beach, and left
  for (const [p, x, y, a, s, r, hh] of [[W.shade(), 1950, -2320, 0, 1, 0, 0], [W.deckChair(), 1840, -2230, -140, 1, 60, 90], [W.sandCastle(), 1480, -2500, 30, 1, 0, 0], [W.pail(), 1640, -2560, 60, 1, 0, 0]]) { put(p, x, y, h(x, y), a, s); if (r) round(x, y, r, hh); }
  // ---- what the tide has left along the edges
  const edge = (x, y) => { const d = inSand(x, y); return d < 210 && d > -520; }, clear = (x, y, r) => Math.hypot(x - LIGHT[0], y - LIGHT[1]) > r + 420 && Math.hypot(x - CROWN[0], y - CROWN[1]) > 420 && Math.hypot(x - HUTAT[0], y - HUTAT[1]) > 330 && Math.hypot(x, y + 3150) > 620 && Math.hypot(x - 1750, y + 2400) > 420;
  scatter(26, [-3500, -3000, 3500, 3500], 420, (x, y) => edge(x, y) && clear(x, y, 100), (x, y, i) => S(W.tangle(i), x, y, i * 70, 0.9 + 0.4 * wv(i))); scatter(12, [-3500, -2600, 3500, 3300], 700, (x, y) => inSand(x, y) < 120 && inSand(x, y) > -500 && clear(x, y, 100), (x, y, i) => S(W.drift(i), x, y, i * 97, 1)); scatter(16, [-3100, -2600, 3100, 3200], 520, (x, y) => inSand(x, y) > -200 && inSand(x, y) < 420 && clear(x, y, 60), (x, y, i) => S(W.star(i), x, y, i * 41, 1)); scatter(14, [-3400, -2800, 3400, 3200], 480, (x, y) => inSand(x, y) < 60 && inSand(x, y) > -600 && y > -2400 && clear(x, y, 100), (x, y, i) => { S(S7.rock(i), x, y, i * 60, 0.6 + 0.5 * wv(i * 3)); }); S(W.bottle(), -1450, -2520, 40, 1);
  scatter(60, [-5000, -3400, 5000, 2300], 210, (x, y) => inSand(x, y) < -330 && h(x, y) > 90, (x, y, i) => S(R.tuft(i % 3), x, y, i * 50, 1.2 + 0.7 * wv(i)));
  for (const [x, y, k, a, s] of [[3130, 2960, 0, 40, 1.5], [-3120, -2860, 1, 80, 1.3], [-3260, 3040, 2, 10, 1.6], [3240, -2520, 3, 200, 1.4]]) S(S7.rock(k), x, y, a, s);
  for (const [x, y, a] of [[-2780, 3120, 30], [3340, -1560, 190]]) put(S7.boat(), x, y, h(x, y) + 52, a, 1, Rot(2, a, 24));
  // ---- out in the water: rocks, a bow that sticks up, masts, ships that did not get as far as this
  ROCKS.forEach(([x, y, r], i) => put(S7.stack(i), x, y, -330, i * 50, r / 420)); for (const [x, y, z, a, p, ro] of [[1500, 4650, -260, 60, 14, 18], [-1200, 5600, -420, 130, -10, -14]]) put(W.stem(), x, y, z, a, 1, Rot(p, a, ro)); for (const [x, y, k, q] of [[1250, 4380, 0, 0], [1100, 4800, 1, 180], [1800, 4400, 2, 0], [1650, 5100, 0, 180]]) put(W.rib(k), x, y, -360, 60 + q, 0.9);
  for (const [x, y, a, k, r] of [[-7200, 11800, 70, 0, 15], [6800, 13500, 110, 1, -12]]) put(F.hulk(k), x, y, -760, a, 0.8, Rot(8, a, r)); for (const [x, y, a] of [[-2600, 7600, 12], [3400, 9400, -9]]) { put(F.mastLog(1), x, y, 120, a, 0.7, Rot(0, a, a)); }
    const spots = { spawn: [0, -2820], yaw: Math.PI, exit: [0, -2700], textYaw: 90, box: [560, -2860], bench: [-900, -2700], benchYaw: 90, chest: [560, -2860], chestYaw: 90, ammo: [-560, -2860], ammoYaw: 90, ammoMore: [[2760, 300, 180], [-2760, -300, 0]], press: [-1100, -2660], pressYaw: 110 };
  void cliff; void clamp; return { terrain: Tn, spots, noSector: true, keep: [[0, 0, 4700]], turf: false };
}
// what is in the air of it: fine sand along the ground, spray over the water, a gull now and then (the fight's sea makes them heard)
export function wrecksAir(g, dt, A) {
  const [cx, cy] = A.c, st = (wrecksAir.st ||= { s: 0, m: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q = (x, y, z) => new THREE.Vector3(x, y, z), c = g.camera.position, x0 = c.x - cx, y0 = c.z - cy;
  st.s += dt * 7; while (st.s > 1) { st.s -= 1; const x = x0 + rnd(-2300, 2300), y = y0 + rnd(-2300, 2300); if (inSand(x, y) < 0 || Math.hypot(x - x0, y - y0) < 800) continue; g.fx.add({ pos: Q(cx + x, rnd(6, 26), cy + y), vel: Q(rnd(160, 340), rnd(0, 26), rnd(-40, 40)), drag: 0.3, life: rnd(1.4, 2.6), size0: rnd(40, 90), size1: rnd(150, 260), rot: rnd(0, 360), c0: [0.95, 0.86, 0.72, 0.10], c1: [0.95, 0.86, 0.72, 0], fadeIn: 0.5, fadeOut: 0.9, tex: 'FX_Smoke' }); }
  st.m += dt * 5; while (st.m > 1) { st.m -= 1; const x = x0 + rnd(-2600, 2600); g.fx.add({ pos: Q(cx + x, rnd(-10, 60), cy + rnd(3300, 4300)), vel: Q(rnd(-40, 40), rnd(90, 260), rnd(-120, 20)), gravity: 420, life: rnd(0.8, 1.4), size0: rnd(14, 34), size1: 50, c0: [1, 1, 1, 0.5], c1: [1, 1, 1, 0], fadeOut: 0.6, tex: 'FX_Smoke' }); }
}
