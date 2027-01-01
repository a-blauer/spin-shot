// (NOTES 612) Chapter 8, the end of it: the Giant's Grave. A long hill on the moor, under a red moon. The field on top of it is his chest; he lies on his back under the turf and sleeps. Ahead (+y) his face, under a sod of its own; on
// both sides of it his shoulders; behind you his belly, his knees, and at the far end ten toes that look out of the blanket. What moves is his: lordmarrow.js.
//
// Local frame: x across (+x is on your left), y the way you look when you come in. The open field is FIELD; nothing stands on it.
import * as THREE from 'three';
import { V, R as Rot } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_barrow.js';
import * as H from './props_hollow.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HX = 5200, HY = 5400;
export const FIELD = { W: 2280, D0: -2520, D1: 2300, r: 1250 };      // half as wide, from, to, how round its corners are
export const inField = (x, y) => { const cy = (FIELD.D0 + FIELD.D1) / 2, hy = (FIELD.D1 - FIELD.D0) / 2, dx = Math.abs(x) - (FIELD.W - FIELD.r), dy = Math.abs(y - cy) - (hy - FIELD.r); return FIELD.r - Math.hypot(Math.max(0, dx), Math.max(0, dy)) - (dx < 0 && dy < 0 ? Math.max(dx, dy) : 0); };
// the place on its edge where a line from its middle at the angle a comes out (0: ahead, +90: +x), off further out
export const rimAt = (a, off = 0) => { const cy = (FIELD.D0 + FIELD.D1) / 2, s = Math.sin(a), c = Math.cos(a); let lo = 0, hi = 6000; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (inField(s * m, cy + c * m) > -off) lo = m; else hi = m; } return [s * lo, cy + c * lo]; };
export const HEAD = [0, 3010], SHOULDER = [1450, 3520], GRAVEY = 2330, BELLY = [0, -5300], KNEES = [[1250, -8700], [-1150, -8900]], FEET = [[980, -12300], [-980, -12400]];
// the standing stones: round the near end of the field and up both its sides; where his arms come over, there are none. [x, y, which way the carved side looks (degrees), which, how big]
export const RING = []; { const A = [98, 110, 122, 134, 146, 158, 170, 190, 202, 214, 226, 238, 250, 262]; A.forEach((d, i) => { const a = d / DG, [x, y] = rimAt(a, 150); RING.push({ x, y, yaw: Math.atan2(-x, y - (-110)) * DG * 1, k: (i * 3) % 5, s: 0.92 + 0.16 * wv(i * 3.7) }); }); for (const S of RING) { const e = 40, a = Math.atan2(S.x, S.y + 110), gx = inField(S.x + e, S.y) - inField(S.x - e, S.y), gy = inField(S.x, S.y + e) - inField(S.x, S.y - e), l = Math.hypot(gx, gy) || 1; void a; S.nx = gx / l; S.ny = gy / l; S.yaw = Math.atan2(S.nx, -S.ny) * DG; } }      // (nx, ny): inward
// the cage: nine ribs to a side, from the near end to the far one
export const RIBY = Array.from({ length: 9 }, (_, i) => -2060 + i * 510), RIBX = 2430;
export const HEARTAT = [0, 0, 690];
const mound = (x, y, [cx, cy], rx, ry, h, p = 1.3) => { const r = Math.hypot((x - cx) / rx, (y - cy) / ry); return r >= 1 ? 0 : h * (0.5 + 0.5 * Math.cos(Math.PI * Math.pow(r, p))); };
function height(x, y) {
  const d = -inField(x, y), a = Math.abs(x); let z = 7 * nz(x, y, 520, 4) * sst(-100, -700, d) + 5 * nz(x, y, 260, 8); if (d <= 0) return z;
  // the flanks of the hill: a lip, then down to the moor
  const south = sst(-1900, -3000, y), side = sst(60, 900, d), moor = -1150 + 160 * hills(x, y, 2600, 4) * sst(1500, 4000, d); let q = lerp(26 * sst(20, 140, d) * (1 - sst(240, 500, d)), moor, sst(170, 3000, d) ** 1.15); void side;
  // behind you he goes on: belly, knees, shins, feet, and what is between them
  const keel = 1 - sst(900, 2900, a - 250 * Math.sin(y * 0.0006)), body = south * keel * (1 - sst(-12600, -14200, y)); q = lerp(q, -60 - 260 * sst(-6000, -8000, y) - 200 * sst(-9500, -11500, y), body);
  q += mound(x, y, BELLY, 2700, 2350, 620) * sst(-2650, -3500, y); for (const [i, K] of KNEES.entries()) { q += mound(x, y, K, 1250, 1650, 1500 - 160 * i, 1.15) + mound(x, y, [K[0] * 0.92, K[1] - 1900], 860, 2300, 560); } for (const F of FEET) q += mound(x, y, [F[0], F[1] + 300], 900, 1000, 520);
  // ahead: the pit he sits up in, and behind it the pillow
  const n = sst(GRAVEY - 30, GRAVEY + 60, y) * (1 - sst(2500, 3300, a)); if (y > GRAVEY - 60) { const pit = sst(GRAVEY + 20, GRAVEY + 330, y) * (1 - sst(4050, 4700, y)) * (1 - sst(1900, 2450, a)), pil = mound(x, y, [0, 5250], 2900, 1150, 330) + mound(x, y, [0, 5000], 1700, 900, 120); q = lerp(q, 0, n * (1 - sst(5600, 7600, y)) * (1 - sst(4300, 6400, y) * 0.3)) - 430 * pit + pil; }
  return z * (1 - sst(0, 400, d)) + q + 30 * nz(x, y, 700, 9) * sst(200, 900, d);
}
const GRASS = [0x72883f, 0x647a38, 0x80974a, 0x5a6e36], DRY = [0x979050, 0x868246, 0xa49c5c];
function paint(q) {
  q.all(0x6b803e); q.blots(520, 260, 900, GRASS, 0.34); q.blots(620, 70, 300, [0x7a8e46, 0x5a6c36, 0x6e8442, 0x848648], 0.30); q.blots(130, 120, 420, DRY, 0.26, (x, y) => inField(x, y) > -400); q.blots(120, 200, 800, [0x6a4a5a, 0x5c4050, 0x785466], 0.30, (x, y) => inField(x, y) < -700);      // heather on the slopes
  // where people have walked round for a thousand years, and where they knelt last night
  const ring = []; for (let i = 0; i <= 40; i++) { const [x, y] = rimAt(i / 40 * 6.28318, -430); ring.push([x, y]); } const L = new Line(ring, 1); q.stroke(L, 330, 0x6c6044, 0.42, { rag: 0.9 }); q.stroke(L, 200, 0x7c6e50, 0.50, { rag: 1 }); q.stroke(L, 90, 0x8c7e5e, 0.34, { rag: 1 }); const way = new Line([[0, -2900], [40, -1900], [-30, -700], [0, 700], [0, 1700]], 3); q.stroke(way, 360, 0x6c6044, 0.36, { rag: 1 }); q.stroke(way, 190, 0x7e7052, 0.42, { rag: 1 }); q.blot(0, 1350, 760, 0x6a5f44, 0.44, 1, 5, 0.3); q.blot(0, 1500, 420, 0x7a6c4e, 0.4, 1, 8, 0.3);
  // bare earth at the grave, and in it
  q.blots(150, 100, 330, [0x4e3d2f, 0x5a4636, 0x433328], 0.7, (x, y) => y > GRAVEY - 60 && y < 4700 && Math.abs(x) < 2500); for (let i = 0; i < 24; i++) q.blot(-2000 + i * 174, GRAVEY + 40 * Math.sin(i * 2.1), 130, 0x54412f, 0.66, 1, i, 0.4); q.blot(0, 3300, 1500, 0x3c2e26, 0.8, 1, 3, 0.2);
  for (const S of RING) q.blot(S.x, S.y, 250, 0x54603a, 0.6, 1, S.x, 0.3);
}
export function buildBarrow(M, O) {
  const { GM, cx, cy, hx, hy } = O, W = O.world, Tn = new Terrain({ cx, cy, hx, hy, out: 9800, height, paint, rock: 0x64503e, rock2: 0x503f32, px: 9, pads: [] }); GM.zones[O.zone].terrain = Tn; Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 612), { S, put, h, glow, light, scatter } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (inField(wx - cx, wz - cy) < 40) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- how far one gets: a wall nobody sees round the field
  { const n = 48; for (let i = 0; i < n; i++) { const a = rimAt(i / n * 6.28318, 20), b = rimAt((i + 1) / n * 6.28318, 20), L = Math.hypot(b[0] - a[0], b[1] - a[1]); M.BlockerYaw(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1500), V(L + 60, 60, 3200), Math.atan2(b[1] - a[1], b[0] - a[0]) * DG); } }
  // ---- its edge: low stones between the high ones, and on the sides where his arms come over
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28318, [x, y] = rimAt(a, 120); if (RING.some((q) => Math.hypot(q.x - x, q.y - y) < 260) || (y > 2150 && Math.abs(x) < 1500) || wv(i * 3.3) < 0.18) continue; const e = rimAt(a + 0.02, 120); S(P.kerb(i), x, y, Math.atan2(e[1] - y, e[0] - x) * DG, 0.9 + 0.3 * wv(i)); }
  scatter(150, [-2700, -2950, 2700, 2500], 150, (x, y) => inField(x, y) < 330 && inField(x, y) > -420 && !(y > 2200 && Math.abs(x) < 1500), (x, y, i) => S(P.grass(i), x, y, i * 47, 1.0 + 0.6 * wv(i * 5)));
  scatter(70, [-2100, -2300, 2100, 2000], 330, (x, y) => inField(x, y) > 330 && Math.hypot(x, y - 1400) > 700, (x, y, i) => S(P.grass(i), x, y, i * 61, 0.7 + 0.3 * wv(i * 7)));
  scatter(120, [-4700, -5200, 4700, 5000], 260, (x, y) => inField(x, y) < -480 && !(Math.abs(x) < 2500 && y > 2300 && y < 4800), (x, y, i) => S(P.grass(i), x, y, i * 31, 1.4 + 0.9 * wv(i * 5), -20 - Math.min(60, 80 * Math.hypot(h(x + 50, y) - h(x - 50, y), h(x, y + 50) - h(x, y - 50)) / 100)));   /* deeper in where it is steep */
  // ---- candles of those who have been here before, in rows at the near end and along the sides
  for (const [i, d] of [84, 92, 104, 116, 128, 140, 152, 164, 176, 184, 196, 208, 220, 232, 244, 256, 268, 276].entries()) { const [x, y] = rimAt(d / DG, 55 + 40 * wv(i * 3)), z = h(x, y) - 15, s = 1.3 + 0.5 * wv(i * 5), yw = i * 53; put(H.candles(i), x, y, z, yw, s); glow(H.candleGlow(i), x, y, z, yw, s); if (i % 3 === 1) light(x, y, z + 60, 0xffa850, 520, 0.34); }
  // ---- the slopes: dead trees, old graves that have slid, boulders
  scatter(26, [-5000, -7200, 5000, 4800], 720, (x, y) => inField(x, y) < -1150 && !(Math.abs(x) < 2900 && y < -2400) && !(Math.abs(x) < 2700 && y > 2200), (x, y, i) => S(H.tree(i % 3), x, y, i * 77, 0.9 + 0.5 * wv(i * 3), -58));
  scatter(22, [-4400, -4200, 4400, 2600], 420, (x, y) => inField(x, y) < -560 && inField(x, y) > -1900, (x, y, i) => S(H.grave(i), x, y, i * 97, 1.0 + 0.3 * wv(i), -14));
  // ---- at the far end of the blanket: ten toes
  for (const [i, F] of FEET.entries()) for (let j = 0; j < 5; j++) { const e = i ? -1 : 1, x = F[0] + e * (-330 + j * 200 - (j === 0 ? 40 : 0)), y = F[1] - 330 + 62 * j + (j === 0 ? -20 : 0); put(P.toe(j), x, y, h(x, y) - 40, 180 + e * (4 + 5 * j), 1); }
  // ---- the moor: the cathedral with the hole he has made, and the lights of the other places one has come through
  { const X = 6900, Y = -9300, yw = 180 - Math.atan2(X, -Y) * DG; for (const [p, f] of [[P.church(), put], [P.churchGlow(), glow]]) f(p, X, Y, -1000, yw, 1.25); } for (const [i, [x, y, k, s]] of [[-9000, -7200, 0, 1.3], [-9900, -6400, 3, 1.2], [-9500, -8300, 5, 1.4], [-10600, -7500, 1, 1.3], [-8500, -9300, 6, 1.2], [-10300, -9000, 2, 1.3]].entries()) { const yw = Math.atan2(-x, y) * DG, z = h(clamp(x, -14800, 14800), y) - 40; put(H.houseFar(k), x, y, z, yw + 20 * (i % 2), s); }
  const spots = { spawn: [0, -2120], yaw: Math.PI, exit: [0, -1950], textYaw: 90, box: [620, -2200], bench: [-700, -2160], benchYaw: 90, chest: [620, -2200], chestYaw: 90, ammo: [-620, -2200], ammoYaw: 90, ammoMore: [[2010, -250, 180], [-2010, -250, 0]], press: [-900, -2060], pressYaw: 110 };
  void W; void THREE; void Rot; return { terrain: Tn, spots, noSector: true, keep: [[0, 0, 4200]], turf: false };
}
// what is in the air of it: sparks of the candles, scraps of mist along the ground
export function barrowAir(g, dt, A) {
  const [cx, cy] = A.c, st = (barrowAir.st ||= { s: 0, m: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q = (x, y, z) => new THREE.Vector3(x, y, z), c = g.camera.position, x0 = c.x - cx, y0 = c.z - cy;
  st.s += dt * 2.6; while (st.s > 1) { st.s -= 1; const x = x0 + rnd(-2300, 2300), y = y0 + rnd(-2300, 2300), d = -inField(x, y); if (d > 900 || Math.hypot(x - x0, y - y0) < 700) continue; g.fx.add({ pos: Q(cx + x, rnd(8, 40), cy + y), vel: Q(rnd(50, 130), rnd(0, 12), rnd(-30, 30)), drag: 0.1, life: rnd(3, 5), size0: rnd(160, 280), size1: rnd(360, 520), rot: rnd(0, 360), c0: [0.62, 0.52, 0.66, 0.07], c1: [0.62, 0.52, 0.66, 0], fadeIn: 1.2, fadeOut: 1.6, tex: 'FX_Smoke' }); }
  st.m += dt * 5; while (st.m > 1) { st.m -= 1; const [x, y] = rimAt(rnd(1.5, 4.8), rnd(40, 110)); g.fx.add({ pos: Q(cx + x, rnd(40, 90), cy + y), vel: Q(rnd(10, 60), rnd(50, 130), rnd(-20, 20)), drag: 0.3, life: rnd(1.0, 2.2), size0: rnd(5, 9), size1: 2, c0: [1, 0.72, 0.30, 0.9], c1: [1, 0.40, 0.10, 0], fadeOut: 0.8, tex: 'FX_Disc', glow: 1 }); }
}
export { height as barrowHeight };   // (tools/menu_art/pieces.js)
