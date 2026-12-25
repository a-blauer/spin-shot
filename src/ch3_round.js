// (NOTES 482) Chapter 3, the end of it: the roundhouse at the end of the line. Twelve stalls round a yard of ash and ballast, a turntable in the
// middle of it, the first of the sun coming in over the wall. Six old engines are asleep in their stalls; the other stalls are empty, and
// dark, and go through to one another behind. The one the Blight built came here in the night.
// The fight is hivemind.js (and so is everything here that moves: the turntable, the signals, the sleepers). Level ground; x east, y north.
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain, Line } from './terrain.js';
import { terraKit } from './terrakit.js';
import { RD, HALF, OPEN, SHUT, GATE } from './props_round.js';
import * as P from './props_round.js';
import * as C from './props_cinder.js';
import * as N from './props_engine.js';
import * as S_ from './props_smith.js';
import * as A_ from './props_paint.js';

const TAU = Math.PI * 2, D2R = Math.PI / 180, WARM = { r: 1, g: 0.72, b: 0.36 };
export const pol = (r, a) => [Math.cos(a * D2R) * r, Math.sin(a * D2R) * r];
const wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
function paint(A) {
  const g = A.g, disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }; A.all(0x6a635a); A.blots(420, 120, 620, [0x746c62, 0x5e5850, 0x7e766a, 0x565048], 0.5);
  // ballast: small stones, thousands of them
  for (let i = 0; i < 9000; i++) { const a = A.rr(0, TAU), r = 2360 + 2700 * Math.sqrt(A.r()); g.fillStyle = ['#8a8276', '#787064', '#9a9286', '#5c564e', '#6e6a68'][i % 5]; const s = A.rr(8, 19); g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, s, s * 0.7, a * 3, 0, 7); g.fill(); }
  // the beds of the tracks: ash, and oil down the middle of it
  for (let i = 0; i < 12; i++) { const L = new Line([pol(2150, i * 30), pol(3500, i * 30), pol(5000, i * 30)], 0); A.stroke(L, 1300, 0x4a4540, 0.75, { rag: 0.09 }); A.stroke(L, 1060, 0x3e3a37, 0.6, { rag: 0.12 }); A.stroke(L, 270, 0x26221f, 0.55, { rag: 0.3 }); }
  A.blots(80, 30, 180, [0x24201e, 0x2e2826], 0.42, (x, y) => { const r = Math.hypot(x, y); return r > 2450 && r < 4800; });
  // weeds along the foot of the wall, and where nobody has been for years
  A.blots(420, 40, 210, [0x5e7040, 0x6c8046, 0x4e6036, 0x7c8c50], 0.6, (x, y) => { const r = Math.hypot(x, y), a = ((Math.atan2(y, x) / D2R % 30) + 30) % 30; return r > 3500 && r < 5000 && Math.abs(a - 15) < 4.6 + 3 * A.r(); }); A.blots(500, 7, 15, [0xf0d050, 0xf0e8d0, 0xe8b838], 0.95, (x, y) => { const r = Math.hypot(x, y), a = ((Math.atan2(y, x) / D2R % 30) + 30) % 30; return r > 3600 && r < 4900 && Math.abs(a - 15) < 4; });
  // the way everybody walks: in by the gate, and round the turntable
  g.globalAlpha = 0.5; g.strokeStyle = '#8c8478'; g.lineWidth = 380; g.beginPath(); g.arc(0, 0, 2680, 0, 7); g.stroke(); g.globalAlpha = 1; A.blots(50, 60, 180, [0x968e82, 0x847c70], 0.4, (x, y) => Math.abs(Math.hypot(x, y) - 2680) < 200);
  disc(RD.T + 20, '#2a2426');
  { const G = g.createRadialGradient(0, 0, 4400, 0, 0, 5150); G.addColorStop(0, 'rgba(26,22,24,0)'); G.addColorStop(1, 'rgba(26,22,24,0.55)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 5600, 0, 7); g.arc(0, 0, 4390, 0, 7, true); g.fill(); }
}

export function buildRound(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 2600, height: () => 0, paint, rock: 0x4a4238, rock2: 0x3a342e, px: 7 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 476), { put, glow, round, lit, rr } = K, pair = (Q, x, y, z = 0, yaw = 0, s = 1) => { put(Q[0], x, y, z, yaw, s); glow(Q[1], x, y, z, yaw, s); };
  // nobody goes out of it
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (Math.hypot(wx - cx, wz - cy) > RD.R - 40) GM.navBlock[iy * GM.navW + ix] = 1; }
  for (let i = 0; i < 48; i++) { const a = (i + 0.5) * 7.5, [x, y] = pol(RD.R + 50, a); M.BlockerYaw(V(x, y, 3200), V(2 * RD.R * Math.tan(Math.PI / 48) + 40, 80, 7000), a + 90); }
  // ---- the wall and what is behind it. Bay i looks in from i * 30 degrees
  for (let i = 0; i < 12; i++) { const a = i * 30, [x, y] = pol(RD.W, a), open = OPEN.includes(a), gate = a === GATE; put(P.bay(i % 4, open ? 1 : 0.55), x, y, 0, a - 90); put(P.shedRoof(i % 5), x, y, 0, a - 90); if (gate) put(P.gateDoors(), x, y, 0, a - 90); else put(P.stall(i % 3), x, y, 0, a - 90);
    { const [u, v] = pol(RD.T + 131, a); put(P.track((RD.W - RD.T - 120) / RD.Z, i % 3), u, v, 0, a - 90, RD.Z); } M.SolidYaw ? M.SolidYaw(V(x + Math.cos(a * D2R) * 160, y + Math.sin(a * D2R) * 160, RD.wall / 2), V(2 * HALF, 300, RD.wall), a - 90) : M.Solid(V(x + Math.cos(a * D2R) * 160, y + Math.sin(a * D2R) * 160, RD.wall / 2), V(2 * HALF, 300, RD.wall), false, a - 90);
    { const [u, v] = pol(RD.W - 122, a); put(A_.number(i === 9 ? 12 : i < 9 ? i + 1 : i), u, v, RD.spring + RD.aw + 60, a - 90, 0.5); }
  }
  // ---- the ribs of the old roof, one from each pier, and what still goes between them
  const TE = [0.96, 0.42, 0.74, 1.14, 0.55, 0.86, 0.36, 0.68, 0.5, 1.02, 0.6, 0.8], rp = RD.W / Math.cos(15 * D2R) + 60; for (let i = 0; i < 12; i++) { const a = 15 + i * 30, [x, y] = pol(rp, a); put(P.rib(i % 4, TE[i]), x, y, RD.wall + 60, a - 90); }
  for (const [i, t] of [[1, 0.28], [3, 0.3], [4, 0.28], [5, 0.31], [8, 0.29], [10, 0.3], [11, 0.28], [4, 0.52], [10, 0.53], [3, 0.55]]) { if (Math.min(TE[(i + 11) % 12], TE[i]) < t + 0.06) continue; const a = i * 30, r = (rp - RD.RB * (1 - Math.cos(t))) * Math.cos(15 * D2R), [x, y] = pol(r, a); put(P.purlin(2 * r * Math.tan(15 * D2R), i % 3), x, y, RD.wall + 60 + RD.RB * Math.sin(t), a - 90); }
  // ---- by the piers, clear of every line there is: a signal to the right of each stall that something can come out of (its arm is hivemind.js's); two water cranes; and what gets left lying in a yard
  const on = (r, a) => pol(RD.R + r, a), lamp = (a, k) => { const [x, y] = on(-10, a); pair(C.stormLamp(k), x, y, -11, k * 70 + a); round(x, y, 105, 430); lit(x, y, 230, WARM, 1000); };
  for (const a of OPEN) { const [x, y] = on(-40, a - 14.5); pair(P.signalPost(), x, y, 0, a - 14.5 - 90, P.SIG.s); round(x, y, 84, 1620); }
  for (const [a, k] of [[71.7, 0], [165.8, 1]]) { const [x, y] = on(-60, a); put(P.waterCrane(k), x, y, 0, a - 90 + (k ? 30 : -30), 0.62); round(x, y, 148, 1680); }
  for (const [a, k, r, h] of [[46.4, 1, 380, 280], [346.6, 2, 350, 230]]) { const [x, y] = on(40, a); put(C.coal(k, r, h, 0)[0], x, y, -10, k * 60); round(x, y, r * 0.88, h * 0.75); }
  for (const [a, k] of [[106.6, 0], [289.6, 1]]) { const [x, y] = on(20, a); put(P.wheelPile(k), x, y, 0, a - 90 + (k ? 8 : -8), 0.62); round(x, y, 264, 400); }
  for (const [a, k] of [[226.4, 0], [284.2, 1]]) { const [x, y] = on(-90, a); put(P.cask(k), x, y, 0, a - 90, 0.72); round(x, y, 312, 860); if (k) { const [u, v] = on(-90 - 362, a); K.body(u + Math.sin(a * D2R) * 36, v - Math.cos(a * D2R) * 36, 122, 218, 650, a - 90); } }
  { const [x, y] = on(20, 254.8); put(S_.sleepers(), x, y, 0, 254.8 - 90, 0.62); round(x, y, 330, 900); pair(C.boxHouse(0), x, y, 1063, 254.8 - 90, 0.86); const [u, v] = on(-250, 253.8); lit(u, v, 1300, WARM, 1300); }
  [[260.4, 0], [279.6, 1], [12.4, 2], [132.9, 1], [192.9, 0], [312.9, 2]].forEach(([a, k]) => lamp(a, k));
  // ---- the kerb, and tufts where nobody walks
  put(P.kerb(), 0, 0, 0, 0, RD.Z); { const F = [0, 1, 2, 3].map((k) => P.weeds(k)); K.scatter(130, [-4700, -4700, 4700, 4700], 190, (x, y) => { const r = Math.hypot(x, y), a = ((Math.atan2(y, x) / D2R % 30) + 30) % 30; return r > 2900 && r < 4560 && Math.abs(a - 15) < 2.6 + 3 * (r - 2900) / 1660; }, (x, y, i) => put(F[i % 4], x, y, -6, rr(0, 360), rr(0.7, 1.25))); }
  // light in the first of the arches, off the east
  for (const a of SHUT) { const [x, y] = pol(RD.R - 500, a); lit(x, y, 1500, { r: 1, g: 0.66, b: 0.36 }, 900); }
  void THREE; void N; void HALF;
  const s1 = pol(RD.R - 400, 45), s2 = pol(RD.R - 400, 135), spots = { spawn: [0, -4080], yaw: Math.PI, exit: [0, -3760], textYaw: 90, box: [620, -4050], bench: [-620, -4050], benchYaw: 90, chest: [620, -4050], chestYaw: 90, ammo: [-430, -4300], ammoYaw: 60, ammoMore: [[...s1, 225], [...s2, 315]], press: [430, -4300], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: [[0, 0, 4540]], turf: false };
}

// what is in the air: dust in the light, and smoke that still comes out of one of the hoods
export function roundAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c, x0 = c.x - cx, y0 = c.z - cy; if (Math.hypot(x0, y0) > RD.W) return; const st = (roundAir.st ||= { p: 0, s: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q = (x, y, z) => new THREE.Vector3(x, y, z);
  st.p += dt * 16; while (st.p > 1) { st.p -= 1; const x = x0 + rnd(-1500, 1500), y = y0 + rnd(-1500, 1500); if (Math.hypot(x, y) > RD.R) continue; g.fx.add({ pos: Q(cx + x, rnd(60, 1300), cy + y), vel: Q(rnd(-26, 10), rnd(-14, 16), rnd(-18, 18)), drag: 0.02, life: rnd(4, 7), size0: rnd(5, 9), size1: 5, c0: [1, 0.86, 0.6, 0.85], c1: [1, 0.8, 0.5, 0], fadeIn: 1, fadeOut: 2, tex: 'FX_Disc', kind: 'fx', glow: 0.5 }); }
  st.s += dt * 1.5; while (st.s > 1) { st.s -= 1; const a = 120 * D2R, r = RD.W + 1750; g.fx.add({ pos: Q(cx + Math.cos(a) * r, RD.wall + 1700, cy + Math.sin(a) * r), vel: Q(rnd(-60, 30), rnd(150, 260), rnd(-30, 30)), drag: 0.02, life: rnd(7, 11), size0: 190, size1: 820, rot: rnd(0, 360), rotVel: rnd(-8, 8), c0: [0.62, 0.5, 0.5, 0.5], c1: [0.8, 0.66, 0.6, 0], fadeIn: 0.8, fadeOut: 5, tex: 'FX_Smoke', kind: 'fx' }); }
}
