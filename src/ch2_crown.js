// (NOTES 470) Chapter 2, the end of it: the Moonlit Crown. The way up through the oak comes out at the top of it, where its boughs part: a
// round floor of living wood under a very big moon. Half of it is in flower and half is dead, with a seam between them that runs like an
// S; and in the middle, over the hollow, stands a tree that was not there before.
// The fight is graftsisters.js. The floor is level (z = 0); local frame: x east, y north.
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain, Line, hills, nz, sst } from './terrain.js';
import { terraKit } from './terrakit.js';
import { CROWN, whose, seamAt } from './props_crown.js';
import * as N from './props_crown.js';
import * as O from './props_oak.js';
import * as B from './props_bough.js';
import { toadstoolCluster } from './village_shapes.js';

const TAU = Math.PI * 2, D2R = Math.PI / 180, WARM = { r: 1, g: 0.74, b: 0.4 }, AMB = { r: 1, g: 0.62, b: 0.24 }, MOON = { r: 0.5, g: 0.66, b: 1 };
export const DOWN = -2500;   // the floor of the wood
// where the boughs leave it, in degrees from east, and which of the three each is. There is a gap in the north-east, for the moon, and one in the south for the way in
export const BOUGHS = [[-62, 0], [-37, 1], [-12, 2], [13, 0], [88, 1], [113, 2], [137, 0], [160, 1], [185, 2], [213, 0], [242, 1]], NB = BOUGHS.length;
export const isBloom = (a) => Math.cos(a * D2R) > 0;
function height(x, y) {
  const r = Math.hypot(x, y); if (r < 3860) return 0; const n = hills(x, y, 1700, 9) * 260, k = sst(4260, 5000, r);
  return -14 * sst(3860, 3960, r) + (DOWN + n + 14) * k;
}
function paint(P) {
  const g = P.g, R = CROWN.R; P.all(0x33464a); P.blots(300, 260, 900, [0x2c3e42, 0x3c5254, 0x283a40], 0.6);
  g.fillStyle = '#6b5142'; g.beginPath(); g.arc(0, 0, 4700, 0, 7); g.fill();
  // the grain: it comes out of the middle turning, and goes off into the boughs
  const cb = [0x82604c, 0x94705a, 0x6a4c3e, 0x9c7c62, 0x765644], cw = [0x7c7266, 0x8e8476, 0x645a50, 0x9a9082, 0x706658];
  for (let i = 0; i < 620; i++) { const [a] = BOUGHS[i % NB], r0 = P.rr(980, 3000), r1 = Math.min(4350, r0 + P.rr(700, 1900)), j = (P.r() - 0.5) * 34, tw = (r) => 74 * (1 - Math.min(1, r / 3900)) ** 1.3, L = new Line(Array.from({ length: 9 }, (_, k) => { const r = r0 + (r1 - r0) * k / 8, q = (a + j * (1 - 0.35 * r / 4000) + tw(r)) * D2R; return [Math.cos(q) * r, Math.sin(q) * r]; }), 1), [mx, my] = L.at(L.L * 0.5); P.stroke(L, P.rr(26, 96), P.pick(whose(mx, my) > 0 ? cb : cw), 0.72, { rag: 0.45, step: 80 }); }
  // splits in it, following the grain
  for (let i = 0; i < 54; i++) { const a = P.rr(0, 360), r0 = P.rr(1400, 3300), r1 = r0 + P.rr(260, 760), tw = (r) => 74 * (1 - Math.min(1, r / 3900)) ** 1.3, L = new Line([0, 0.33, 0.66, 1].map((k) => { const r = r0 + (r1 - r0) * k, q = (a + tw(r)) * D2R; return [Math.cos(q) * r, Math.sin(q) * r]; }), 1); P.stroke(L, P.rr(8, 22), 0x3a2820, 0.85, { rag: 0.8 }); }
  // Bloom's: moss, and petals lying. Wither's: rot, and ash
  const on = (x, y) => Math.hypot(x, y) < R + 120, bl = (m = 0) => (x, y) => on(x, y) && whose(x, y) > 0 && Math.hypot(x, y) > 1000 + m, wi = (m = 0) => (x, y) => on(x, y) && whose(x, y) < 0 && Math.hypot(x, y) > 1000 + m, box = [-4100, -4100, 4100, 4100];
  P.blots(520, 60, 330, [0x5e7238, 0x6c8242, 0x52662f, 0x7a8e4a], 0.62, (x, y) => bl(200)(x, y) && P.r() < 0.35 + 0.65 * Math.hypot(x, y) / R, box);
  P.blots(560, 26, 120, [0xe89aa4, 0xf0b4b4, 0xd8808c, 0xf6ccc4], 0.6, bl(), box); P.blots(1100, 6, 17, [0xf6c4c0, 0xffdcd4, 0xe88c98], 0.95, bl(), box);
  P.blots(480, 70, 340, [0x686058, 0x5a524c, 0x7c746a, 0x4e4844], 0.6, wi(), box); P.blots(260, 30, 150, [0xaaa498, 0x928c80], 0.45, wi(), box); P.blots(700, 5, 16, [0xc4beb0, 0x3a3432, 0x8a8478], 0.9, wi(), box);
  // the seam, dark under the two roots; the ring about the middle, and warm light on the wood round it
  const S = new Line(Array.from({ length: 61 }, (_, i) => seamAt(i / 60)), 0); P.stroke(S, 170, 0x4a3630, 0.8, { rag: 0.35, step: 60 }); P.stroke(S, 84, 0x2e2220, 0.9, { rag: 0.3, step: 60 });
  { const G = g.createRadialGradient(0, 0, CROWN.well, 0, 0, 2050); G.addColorStop(0, 'rgba(214,122,40,0.62)'); G.addColorStop(0.45, 'rgba(190,100,40,0.2)'); G.addColorStop(1, 'rgba(180,90,40,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 2050, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(48,32,26,0.85)'; g.lineWidth = 110; g.beginPath(); g.arc(0, 0, CROWN.well + 40, 0, 7); g.stroke(); g.fillStyle = '#5a2a0c'; g.beginPath(); g.arc(0, 0, CROWN.well, 0, 7); g.fill();
  // it goes over the edge into the dark
  { const G = g.createRadialGradient(0, 0, 3700, 0, 0, 4760); G.addColorStop(0, 'rgba(24,26,40,0)'); G.addColorStop(1, 'rgba(24,26,40,0.85)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 4760, 0, 7); g.arc(0, 0, 3690, 0, 7, true); g.fill(); }
}

export function buildCrown(M, Oo) {
  const { GM, cx, cy, hx, hy } = Oo, T = new Terrain({ cx, cy, hx, hy, out: 7600, height, paint, rock: 0x4a3a34, rock2: 0x3a2e2c, px: 9 }); GM.zones[Oo.zone].terrain = T; T.build(Oo.world, Oo.chunk);
  const K = terraKit(M, T, Oo, 407), { S, put, glow, round, lit, rr } = K, pol = (r, a) => [Math.cos(a * D2R) * r, Math.sin(a * D2R) * r];
  // nobody walks off it
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (Math.hypot(wx - cx, wz - cy) > CROWN.R - 40) GM.navBlock[iy * GM.navW + ix] = 1; }
  for (let i = 0; i < 36; i++) { const [x, y] = pol(CROWN.R + 60, (i + 0.5) * 10); M.BlockerYaw(V(x, y, 2400), V(2 * CROWN.R * Math.tan(Math.PI / 36) + 40, 80, 5400), (i + 0.5) * 10 + 90); }
  // ---- the boughs, and the bank of the floor between each and the next
  BOUGHS.forEach(([a, v], i) => { const k = isBloom(a) ? 'bloom' : 'wither', [x, y] = pol(4060, a); put(N.crownBough(v, k, i % 2), 0, 0, 0, a); round(x, y, 330, 3000, { z: -200 }); });
  const gaps = BOUGHS.map(([a], i) => { const b = i < NB - 1 ? BOUGHS[i + 1][0] : BOUGHS[0][0] + 360; return [a, b]; });
  gaps.forEach(([a, b], i) => { const south = i === NB - 1, n = south ? 2 : Math.max(1, Math.round((b - a) * D2R * CROWN.rim / 1500)), half = 7.4, L = [[a + half, b - half]]; if (south) { L.length = 0; L.push([a + half, 263.5], [276.5, b - half]); }
    L.forEach(([p, q], j) => { const m = south ? 1 : n; for (let u = 0; u < m; u++) { const s = p + (q - p) * (u + 0.5) / m, w = Math.round((q - p) / m * D2R * CROWN.rim / 100) * 100 + 60, [x, y] = pol(CROWN.rim, s), bl = Math.cos(s * D2R) > 0; if (w < 200) continue; put(N.rimBank(w, 1 + ((i * 3 + j + u) % 5), bl ? 'bloom' : 'wither'), x, y, -30, s); M.Solid(V(x + Math.cos(s * D2R) * 60, y + Math.sin(s * D2R) * 60, 60), V(300, w, 300), false, s);
      // what each of them has growing on it: over the edge, so its foot is not seen
      const g2 = w * 0.82; if (bl) put(B.bloomDrift(Math.round(g2 / 100) * 100, 1 + (i + u) % 5), ...pol(CROWN.rim + 20, s), 150, s + 90); else put(B.witherClaw(Math.round(g2 / 100) * 100, 1 + (i + u) % 5), ...pol(CROWN.rim + 130, s), 60, s + 90 + 180); } }); });
  // ---- the floor: the seam across it, the woven middle with the light under it
  for (let i = 0; i < 6; i++) put(N.seam(i), 0, 0, 0); put(N.well(), 0, 0, 0); glow(N.wellGlow(), 0, 0, 3); for (let i = 0; i < 5; i++) { const [x, y] = pol(620, i * 72 + 20); lit(x, y, 170, AMB, 1500); }
  // ---- the way up, in the south: a mouth in the wood, blue with the light of the hall behind it
  { const y = -CROWN.rim - 60; put(O.wayIn(), 0, y, -10, 90, 0.86); glow(O.wayInGlow(), 0, y - 6, -10, 90, 0.86); M.Solid(V(0, y - 60, 400), V(1100, 240, 1200), false); lit(0, -3500, 330, MOON, 1100); }
  // the keepers' lamps, all round: jars of honey that still burn
  for (let i = 0; i < 12; i++) { const a = i * 30 + 15; if (Math.abs(a - 270) < 20) continue; const [x, y] = pol(3560, a), yw = a + 180, c = Math.cos(yw * D2R), s = Math.sin(yw * D2R); if (i % 3 === 1 && !isBloom(a)) continue; put(O.jarLamp(320), x, y, 0, yw); glow(O.jarGlow(1), x + c * 80, y + s * 80, 276, yw); lit(x + c * 80, y + s * 80, 210, WARM, 950); round(x, y, 16, 300); }
  // what has come down, along the foot of the bank and along the seam
  const near = (x, y) => Math.abs(x) < 700 && y < -2900, PB = [N.petalBed(240, 1), N.petalBed(190, 2), N.petalBed(300, 3)], BB = [N.boneBed(240, 1), N.boneBed(200, 2), N.boneBed(300, 3)];
  K.scatter(74, [-3700, -3700, 3700, 3700], 430, (x, y) => { const r = Math.hypot(x, y); return r > 1500 && r < 3560 && !near(x, y); }, (x, y, i) => put(whose(x, y) > 0 ? PB[i % 3] : BB[i % 3], x, y, 0, rr(0, 360), rr(0.8, 1.2)));
  { const C = [[1.6, 0xe8a0a8], [2.2, 0xd8788c], [1.9, 0xf0d0c4]], D = [[1.5, 0x8a8276], [2.1, 0x6e665e]]; K.scatter(26, [-3800, -3800, 3800, 3800], 560, (x, y) => { const r = Math.hypot(x, y); return r > 3460 && r < 3720 && !near(x, y); }, (x, y, i) => { const [s, c] = whose(x, y) > 0 ? C[i % 3] : D[i % 2]; S(toadstoolCluster(s, c, 1 + i % 3), x, y, rr(0, 360)); }); }
  // ---- out past it: the tops of the wood coming up through the mist
  { const F = [N.farTop(900, 1), N.farTop(1100, 2), N.farTop(760, 3), N.farTop(1300, 4)]; let n = 0; for (let ring = 0; ring < 6; ring++) { const r = 6300 + ring * 1150, m = 15 + ring * 5; for (let i = 0; i < m; i++) { const a = (i + 0.5 * (ring % 2)) / m * 360 + 9 * Math.sin(i * 5 + ring), q = r + 420 * Math.sin(i * 3.7 + ring * 2), [x, y] = pol(q, a), off = Math.abs(((a - 90 + 540) % 360) - 180), z = -1750 + 520 * nz(x, y, 2600, 3) + 130 * Math.sin(i * 2.3) - (off < 24 ? 260 : 0) + ring * 60; if (Math.sin(i * 7.7 + ring * 3) < -0.86) continue; put(F[n++ % 4], x, y, z, (i * 47) % 360, 0.9 + 0.35 * ((i * 0.618) % 1)); } } }
  // Thistlekeep behind you; ahead, under the moon, the Works, and the railway going in
  { const [x, y] = pol(12600, 262); put(N.farKeep(), x, y, -900, 262 - 270); glow(N.farKeepGlow(), x, y, -900, 262 - 270); }
  { const [x, y] = pol(13200, 101); put(N.farWorks(), x, y, -1150, 11, 1.15); glow(N.farWorksGlow(), x, y, -1150, 11, 1.15); for (let i = 0; i < 3; i++) { const u = 1900 + i * 3640 + 1820, c = Math.cos(11 * D2R), s = Math.sin(11 * D2R); put(N.viaduct(7), x + c * u * 1.0, y + s * u * 1.0 - 260, -1080, 11); if (i === 0) { put(N.farTrain(), x + c * (u + 300), y + s * (u + 300) - 260, -715, 191, 1.2); glow(N.farTrainGlow(), x + c * (u + 300), y + s * (u + 300) - 260, -715, 191, 1.2); } } }
  void TAU; void THREE;
  const spots = { spawn: [0, -3250], yaw: Math.PI, exit: [0, -3150], textYaw: 90, box: [640, -3250], bench: [-640, -3250], benchYaw: 90, chest: [640, -3250], chestYaw: 90, ammo: [-430, -3420], ammoYaw: 60, ammoMore: [[-3420, 420, 0], [3420, 420, 180]], press: [430, -3420], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: [[0, 0, 4400]], turf: null };
}

// what is in the air: petals coming down on Bloom's side, ash on Wither's; gold dust going up out of the middle; smoke off the stacks of the Works
export function crownAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c, x0 = c.x - cx, y0 = c.z - cy; if (Math.hypot(x0, y0) > CROWN.R + 900) return; const st = (crownAir.st ||= { p: 0, f: 0, s: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q = (x, y, z) => new THREE.Vector3(x, y, z);
  st.p += dt * 26; while (st.p > 1) { st.p -= 1; const x = x0 + rnd(-1900, 1900), y = y0 + rnd(-1900, 1900), bl = whose(x + rnd(-300, 300), y) > 0, z = c.y + rnd(-60, 1100); if (Math.hypot(x, y) > CROWN.R + 300) continue; g.fx.add({ pos: Q(cx + x, z, cy + y), vel: Q(rnd(-90, 30), rnd(-95, -50), rnd(-60, 20)), drag: 0.03, life: rnd(4, 7), size0: bl ? rnd(9, 15) : rnd(6, 11), size1: bl ? 11 : 7, rot: rnd(0, 360), rotVel: rnd(-160, 160), c0: bl ? [1, 0.74, 0.76, 1] : [0.62, 0.62, 0.66, 0.9], c1: bl ? [1, 0.7, 0.74, 0] : [0.5, 0.5, 0.55, 0], fadeIn: 0.5, fadeOut: 1.1, tex: 'FX_Disc', kind: 'fx' }); }
  if (Math.hypot(x0, y0) < 3400) { st.f += dt * 11; while (st.f > 1) { st.f -= 1; const a = rnd(0, 6.283), r = 950 * Math.sqrt(Math.random()); g.fx.add({ pos: Q(cx + Math.cos(a) * r, rnd(10, 120), cy + Math.sin(a) * r), vel: Q(rnd(-20, 20), rnd(60, 190), rnd(-20, 20)), drag: 0.15, life: rnd(2.6, 5), size0: rnd(6, 11), size1: 3, c0: [1, 0.72, 0.28, 1], c1: [1, 0.5, 0.14, 0], fadeIn: 0.4, fadeOut: 1.6, tex: 'FX_Disc', kind: 'fx', glow: 1 }); } }
  st.s += dt * 2.2; while (st.s > 1) { st.s -= 1; const i = Math.floor(rnd(0, 6)), X = [-1500, -1050, -300, 340, 900, 1600][i] * 1.15, H = [1500, 2000, 2500, 1800, 2250, 1450][i] * 1.15, bx = Math.cos(101 * D2R) * 13200, by = Math.sin(101 * D2R) * 13200, a = 11 * D2R; g.fx.add({ pos: Q(cx + bx + Math.cos(a) * X, -1150 + H, cy + by + Math.sin(a) * X), vel: Q(rnd(60, 130), rnd(120, 200), 0), drag: 0.02, life: rnd(9, 14), size0: 200, size1: 900, rot: rnd(0, 360), rotVel: rnd(-8, 8), c0: [0.3, 0.32, 0.4, 0.5], c1: [0.32, 0.36, 0.46, 0], fadeIn: 1, fadeOut: 6, tex: 'FX_Smoke', kind: 'fx' }); }
}
