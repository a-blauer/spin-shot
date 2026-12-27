// (NOTES 519) Chapter 5, the last map: in her mouth. Its shape is jawshape.js, its pieces props_jaw.js; what moves (the skull over you, the light in its cracks, eyes on the hill, the candles, your
// banner) is jawworks.js, and what happens rules_jaws.js. The Last Stand's own rules (a step stronger every 46 s, the boards) are descent.js's, as they were.
//
// Local frame: x across (+x on your left), y the way you look as you come up out of her neck. The hoard has run into her lower jaw; outside it goes down the hill, and up again on the other side of the valley.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { Terrain, hills } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_pit.js';
import * as G from './props_hoard.js';
import * as D from './props_dragon.js';
import * as Y from './props_plot.js';
import * as Q from './props_wing.js';
import * as N from './props_jaw.js';
import * as J from './jawshape.js';

const { pick } = P, { TAU, DG, lerp, clamp, sst, wv, rim, RL, LOW, YB, YS, W, depth, ground, half, MOUND } = J;
export const HX = 5300, HY = 6900, NECKZ = 640;
export const FALLEN = [-1850, 2350];      // where the fang lies that came out long ago
// candlesticks as tall as a house: [x, y, turn, which]. The little dragon lights them, in this order
export const CANDLES = [[2900, 4250, 30, 0], [-3150, 3650, 100, 1], [3950, 900, 70, 1], [-3950, 350, 20, 0], [3150, -2500, 140, 0], [-3150, -2700, 60, 1]];
export const BOXES = [[1250, -4050, 105], [-3650, -1250, 0], [3700, -700, 180], [-1500, 5000, -70], [1900, 1700, 200]];
const css = (h, a) => `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`;
function paint(q) {
  const g = q.g; q.all(0xd89c36);
  // outside: gold that thins out down the hill, then the dark side of the valley
  q.blots(900, 160, 620, [0xa9803c, 0x8d7440, 0x75683e, 0xb88c3c], 0.5, (x, y) => depth(x, y) < -700); q.blots(1500, 180, 700, [0x4c5a3c, 0x40503a, 0x586644, 0x394836], 0.72, (x, y) => depth(x, y) < -2300); q.blots(260, 60, 200, [0xe0a844, 0xc48c34], 0.6, (x, y) => { const d = depth(x, y); return d < -300 && d > -3600; });
  // inside: coins, in drifts
  q.blots(420, 260, 900, [0xe8b044, 0xc88a2c, 0xf0bc50, 0xb87c28], 0.32, (x, y) => depth(x, y) > -200); q.blots(520, 90, 340, [0xf4c658, 0xc4862c, 0xe2a63c, 0xa86e24], 0.30, (x, y) => depth(x, y) > -200); q.blots(130, 60, 190, [0xffd46a, 0x9c6420], 0.34, (x, y) => depth(x, y) > 0);
  // shade along the jaw, and under the heap
  g.strokeStyle = css(0x5a3e1c, 0.34); for (const w of [520, 340, 190]) { g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 90; i++) { const p = rim(i / 90 * RL); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.stroke(); }
  // a way trodden from the neck to the heap
  q.blot(0, YB + 700, 900, 0x7c5a2c, 0.45, 0.8, 1.57, 0.2); q.blot(0, YB + 300, 760, 0x4c2c24, 0.55, 0.8, 1.57, 0.2);
}
export function buildJaws(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 7600, height: (x, y) => { if (y < YB + 500 && Math.abs(x) < 900 && y > YB - 3400) return lerp(8, ground(x, y), sst(620, 900, Math.abs(x)) * (y < YB + 60 ? 1 : 0)); return ground(x, y); }, paint, rock: 0x57604c, rock2: 0x3c4638, px: 9, coins: true, pads: [] });
  GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 77), { S, put, h, round, body, light, open } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (depth(wx - cx, wz - cy) < 90 && !(Math.abs(wx - cx) < 560 && wz - cy < YB + 300 && wz - cy > YB - 310)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- her jaw, with its teeth in it. One can get up on it; behind it there is only the hill
  for (let k = 0; k < N.NJ; k++) put(N.jaw(k), 0, 0, 0); const at = (s, o = 0) => { const p = rim(s); return [p.x - p.nx * o, p.y - p.ny * o, Math.atan2(p.nx, -p.ny) * DG, p]; };
  for (let i = 0; i < 46; i++) { const s = (i + 0.5) / 46 * RL, [x, y, a] = at(s, 150); M.Solid(V(x, y, -120), V(RL / 46 + 90, 300, 2 * (120 + J.RIMZ)), false, a); }
  for (const t of LOW) { const b = J.bulge(t.s); if (b > 24) { const [u, v, w] = at(t.s, 10 - b / 2); M.Solid(V(u, v, 60), V(t.r * 1.5, b, 340), false, w); } const [x, y, a] = at(t.s, J.TOUT), q = [0, 1, 2].reduce((b, i) => (Math.abs(N.FQ[i] - t.r / t.l) < Math.abs(N.FQ[b] - t.r / t.l) ? i : b), 0); put(N.fang(q, t.i), x, y, J.RIMZ - 6, a, t.l / 1000, R(-5, a, 5 * (wv(t.i) - 0.5))); for (const w of [0, 45]) M.Solid(V(x, y, J.RIMZ + t.l * 0.4), V(t.r * 1.5, t.r * 1.5, t.l * 0.8), false, a + w); }
  // ---- the wall behind, and the hole her neck comes in by; at the far end of that her heart, burning
  for (const e of [-1, 1]) put(N.back(e), 0, 0, 0); put(N.neckRing(), 0, 0, 0); put(N.nape(), 0, 0, 0); put(N.gullet(), 0, YB + 60, NECKZ, 0); K.glow(N.heartGlow(), 0, YB - 1960, NECKZ - 60, 0); light(0, YB - 1300, 560, 0xff7a28, 2300, 0.55, 8000);
  { const n = 26; for (let i = 0; i < n; i++) { const L = [i / n, (i + 1) / n].map((u) => { const x = W * Math.cos(Math.PI * u); return [x, YS - (YS - YB) * Math.max(0, 1 - (x / W) ** 2) ** (1 / 2.6)]; }), [a, b] = L, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]), yw = Math.atan2(b[1] - a[1], b[0] - a[0]) * DG; if (Math.abs(mx) < 560) continue; { const k = 60 * sst(700, 1500, Math.abs(mx)); M.Solid(V(mx * (1 + 0.013) - Math.sign(mx) * k, my - 90 + k, 1500), V(l + 120, 220, 3400), false, yw); } } for (const e of [-1, 1]) M.Solid(V(e * (W + 40), (J.RS + YS) / 2, 1400), V(220, 700, 3200), false); M.Solid(V(0, YB - 420, 900), V(2200, 200, 2400), false); }
  // ---- your banner, on a heap of it all
  { const [x, y] = MOUND; S(N.pole(), x, y, 0); round(x, y, 60, 700, { walk: true }); for (const [i, [u, v, s]] of [[190, 60, 1], [-160, 130, 0.9], [60, -190, 0.8]].entries()) S(G.scatterCoins(i), x + u, y + v, i * 77, s, 2); }
  // ---- what one can go round: a fang of hers stood on its end, the bone her tongue hung on, and of what she had: a crown, a helmet, a sword
  const tip = (p, x, y, yaw, a, b, dz = 0, s = 1) => put(p, x, y, h(x, y) + dz, yaw, s, R(-b, yaw, a));
  tip(N.fang(1, 1), ...FALLEN, 30, 9, 13, -150, 1.55); round(...FALLEN, 285, 1300); { const [x, y] = [0, -1750]; put(N.tongueBone(), x, y, h(x, y) - 14, 0); for (const [u, v, w, d, a, t] of [[0, 20, 620, 280, 0, 178], [500, 118, 440, 262, 26, 158], [-500, 118, 440, 262, -26, 158], [900, 390, 520, 200, 41, 112], [-900, 390, 520, 200, -41, 112], [455, -290, 210, 560, 21, 158], [-455, -290, 210, 560, -21, 158], [660, -800, 150, 520, 21, 100], [-660, -800, 150, 520, -21, 100], [0, 300, 170, 380, 0, 116]]) body(x + u, y + v, w, d, t, a); }
  tip(G.crownBig(0), 2050, 3050, 20, 7, -5, -64); round(2050, 3050, 650, 640); tip(G.helm(), -2750, -650, 130, -8, 7, -150, 0.72); round(-2750, -650, 610, 900); tip(G.sword(0), 2850, -1000, -34, 13, -6, -640, 0.95); round(2850, -1000, 190, 2300); tip(G.goblet(0), 950, 4750, 60, 80, 0, 235, 0.9); body(950 - 250, 4750 + 250, 940, 500, 460, -30);
  // candlesticks, and shields, cups and stacks along the bone, where nobody has to go round them
  for (const [x, y, a, k] of CANDLES) { put(G.candelabra(k), x, y, h(x, y) - 70, a, 0.95); round(x, y, 235, 900); }
  const edge = (s, o) => { const p = rim(s); return [p.x + p.nx * o, p.y + p.ny * o]; };
  { const [x, y] = edge(RL * 0.115, 210); tip(G.shieldBig(1), x, y, 90, -30, 0, 330, 0.9); tip(G.shieldBoss(), x, y, 90, -30, 0, 330, 0.9); body(x, y, 380, 1050, 600, 0); } { const [x, y] = edge(RL * 0.90, 210); tip(G.shieldBig(2), x, y, -90, -30, 0, 330, 0.9); tip(G.shieldBoss(), x, y, -90, -30, 0, 330, 0.9); body(x, y, 380, 1050, 600, 0); }
  for (const [x, y, n, k] of [[-2500, -4050, 6, 0], [-2180, -4200, 3, 1], [2450, -4060, 7, 2], [2130, -4230, 2, 3], [-4250, 1500, 5, 1], [4270, 2050, 4, 2]]) { put(G.stack(n, k), x, y, h(x, y) - 10, k * 40 + x); round(x, y, 156, n * 46 - 10); } put(G.goblet(0), -1500, -4500, h(-1500, -4500) - 80, 20, 0.8); round(-1500, -4500, 250, 660); tip(G.jar(0), 3650, -3350, 30, 10, 8, -70, 0.85); round(3650, -3350, 250, 600); tip(G.jar(1), -3800, -3150, -40, 12, -6, -70, 0.8); round(-3800, -3150, 240, 560);
  // ---- loose coins and stones; what grows here
  const free = (x, y, r = 100) => open(x, y, r) && depth(x, y) > 260;
  K.scatter(80, [-4500, YB + 700, 4500, 5900], 520, (x, y) => free(x, y, 60), (x, y, i) => S(G.scatterCoins(i % 8, 8), x, y, i * 57, 0.95)); K.scatter(20, [-4400, YB + 900, 4400, 5700], 1100, (x, y) => free(x, y, 90), (x, y, i) => S(G.gems(i), x, y, i * 83, 0.8 + 0.4 * wv(i)));
  for (let i = 0; i < 18; i++) { const s = (i + 0.3 + 0.4 * wv(i)) / 18 * RL, r = 120 + 90 * wv(i * 3), p = edge(s, 60 + r * 0.5); if (BOXES.some((b) => Math.hypot(b[0] - p[0], b[1] - p[1]) < 500) || CANDLES.some((b) => Math.hypot(b[0] - p[0], b[1] - p[1]) < 760)) continue; S(i % 3 === 1 ? Y.pins(i % 2, 150) : Y.bloom(i % 3, 165), p[0], p[1], i * 61, 1.1 * r / 165, -14); round(p[0], p[1], r * 0.8, r * 2); }
  // ---- over the valley: the rim of the crater, the tops of it
  for (const [i, [a, r, s]] of [[-0.35, 16800, 1.2], [0.10, 17600, 1.4], [0.55, 16600, 1.15], [0.95, 17800, 1.35], [1.42, 16900, 1.2], [1.86, 17900, 1.45], [2.30, 16700, 1.2], [2.75, 17600, 1.35], [3.2, 16800, 1.2], [3.55, 17700, 1.3]].entries()) put(Q.peak(i), Math.cos(a) * r, Math.sin(a) * r, 500, a * DG - 90, s);
  const [b0, ...bs] = BOXES, spots = { spawn: [0, YB + 900], yaw: Math.PI, exit: [0, YB + 420], textYaw: -90, box: [2600, -3600], bench: [-2600, -3600], benchYaw: 90, chest: [2600, -3600], chestYaw: 90, ammo: [b0[0], b0[1]], ammoYaw: b0[2], ammoMore: bs, press: [-1250, -4050], pressYaw: 90 };
  void hills; void THREE; void D; void half; void clamp; void TAU; void pick;
  return { terrain: T, spots, noSector: true, keep: [[0, YB + 700, 900], [MOUND[0], MOUND[1], 500]], turf: false };
}
export function jawsAir(g, dt, A) {   // gold dust, and a little of what blows in
  const c = g.camera.position, st = (jawsAir.st ||= { d: 0 }), rnd = (a, b) => a + Math.random() * (b - a); st.d += dt * 14; while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2100 * Math.sqrt(Math.random()), s = rnd(3, 7), b = Math.random() < 0.6; g.fx.add({ pos: new THREE.Vector3(c.x + Math.cos(a) * r, c.y + rnd(-120, 800), c.z + Math.sin(a) * r), vel: new THREE.Vector3(rnd(-50, 50), b ? rnd(8, 40) : rnd(-30, 6), rnd(-50, 50)), drag: 0.01, life: rnd(4, 8), size0: s, size1: s, c0: b ? [1, 0.80, 0.42, 0.85] : [0.74, 0.86, 1, 0.6], c1: b ? [1, 0.8, 0.42, 0] : [0.74, 0.86, 1, 0], fadeIn: 1, fadeOut: 1.4, tex: 'FX_Disc', kind: 'fx', glow: 0.7 }); } void A;
}
