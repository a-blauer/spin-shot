// (NOTES 518) Chapter 5, the Behemoth's place: her heart from inside. A round hall 7,400 across under a vault of old red cedar folds, with the light of the last of her fire behind the
// seams. You come in by the south door, which shuts; the north one goes up her neck. The shape is heartshape.js, the pieces props_heart.js; the cloth on the floor, the ember, her strings
// and the light are heartworks.js, she who sits in it is moth_body.js and mothermold.js. x across (+x on your left), y the way you go.
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_pit.js';
import * as H from './props_heart.js';
import { stone } from './stone.js';
import { HR, NF, DOOR_Z, NECK, OUT, STRINGS, WALK, bowl, inHall, inNeck, wallR, TAU, DG, lerp, clamp, sst, wv } from './heartshape.js';

const { pick } = P;
// what stands along the wall: her basket, her reels, a stool. [what, x, y, turn, how wide it is]
export const THINGS = [['basket', -2120, 2360, 20, 470], ['reel0', -1420, 2900, 0, 200], ['reel1', -1050, 2990, 40, 220], ['reel2', -2760, 1720, 80, 180], ['reel3', -2560, 1980, 10, 200], ['stool', 2300, 2280, 30, 0], ['reel0', 2010, 2560, 60, 200], ['reel2', 2560, 1960, 15, 180]];
export const BOXES = [[-640, -3090], [3120, -640], [-3120, 640], [1560, 2760]];
function paint(q) {      // the heart's own floor, which her cloth lies over: rings and rays, like the end of a felled trunk
  const g = q.g, css = (h, a) => `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`, FL = H.HC.floor; q.all(0x5a221f);
  const wob = (r, k) => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, R = r * (1 + 0.012 * Math.sin(a * 7 + k) + 0.008 * Math.sin(a * 17 + k * 2.3)); i ? g.lineTo(Math.cos(a) * R, Math.sin(a) * R) : g.moveTo(Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); };
  for (let i = 0; i < 40; i++) { const r = 3900 - i * 97, c = i < 6 ? [0x6e2c26, 0x7c352b, 0x642622][i % 3] : pick(FL, i * 7 + (i >> 1)); g.fillStyle = css(c, 1); wob(r, i * 0.7); g.fill(); g.strokeStyle = css(0x2e1a14, 0.65); g.lineWidth = 9 + 8 * wv(i); g.stroke(); }
  // where its folds go on over the floor to the middle: a dark crease with a light lip, broken here and there
  for (let k = 0; k < NF; k++) { const a = (k + 0.5) / NF * TAU; g.save(); g.rotate(a); for (const [w, c, o, al] of [[64, 0x5a2a1a, 0, 0.42], [26, 0x3a1812, 0, 0.85], [20, 0xa87c58, 34, 0.42]]) { g.strokeStyle = css(c, al); g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 20; i++) { const r = lerp(760 + 500 * (k % 3), 3900, i / 20), y = o + 20 * Math.sin(r * 0.004 + k) + 9 * Math.sin(r * 0.013 + k * 2); i ? g.lineTo(r, y) : g.moveTo(r, y); } g.stroke(); } g.restore(); }
  q.blots(260, 60, 300, [0x745040, 0x452c22, 0x684636], 0.24); q.blots(500, 14, 50, [0x3a2219, 0x8c6a50], 0.35); { const G = g.createRadialGradient(0, 0, 300, 0, 0, 1500); G.addColorStop(0, 'rgba(40,14,10,0.92)'); G.addColorStop(0.3, 'rgba(90,34,18,0.5)'); G.addColorStop(1, 'rgba(120,50,24,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1500, 0, 7); g.fill(); }
  { const G = g.createRadialGradient(0, 0, 2700, 0, 0, 3850); G.addColorStop(0, 'rgba(46,14,16,0)'); G.addColorStop(1, 'rgba(46,14,16,0.86)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 6000, 0, 7); g.fill(); }
  // up the neck: a floor of cedar, worn pale down the middle
  g.fillStyle = css(0x6a2c26, 1); g.fillRect(-1300, 3650, 2600, 3400); for (let i = 0; i < 24; i++) { g.fillStyle = css(pick([0x7a352b, 0x5e2622, 0x8a4030], i), 0.8); g.fillRect(-1300, 3700 + i * 132, 2600, 70); } { const G = g.createLinearGradient(-620, 0, 620, 0); G.addColorStop(0, 'rgba(226,170,110,0)'); G.addColorStop(0.5, 'rgba(226,170,110,0.5)'); G.addColorStop(1, 'rgba(226,170,110,0)'); g.fillStyle = G; g.fillRect(-620, 3650, 1240, 3400); } void sst;
}
export function buildHeart(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 900, height: (x, y) => (y > HR - 500 && Math.abs(x) < 1500 ? bowl(x, y) * (1 - sst(1100, 800, Math.abs(x)) * sst(HR - 500, HR - 100, y)) : bowl(x, y)), paint, rock: H.HC.cedar[1], rock2: H.HC.cedar[3], px: 6.4 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 518), { put, glow, round, body, lit, light, h } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!inHall(wx - cx, wz - cy, 20) && !inNeck(wx - cx, wz - cy, 20)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- the wall: twenty-four folds. Over the doors they begin higher up
  for (let k = 0; k < NF; k++) { const over = [23, 0, 1, 11, 12, 13].includes(k); put(H.fold(k * 7 % 4, over ? 0.50 : 0), 0, 0, 0, k * 360 / NF); }
  { const n = 36; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, x = Math.cos(a) * (WALK + 190), y = Math.sin(a) * (WALK + 190); if (Math.abs(x) < 640 && y > 0) continue; M.Solid(V(x, y, 1500), V(330, 680, 3200), false, a * DG); } for (const e of [-1, 1]) { M.Solid(V(e * 900, HR + 60, 1500), V(560, 900, 3200), false, 0); M.Solid(V(e * 840, HR + NECK / 2 + 100, 900), V(300, NECK + 400, 2000), false, 0); } M.Solid(V(0, HR + NECK - 300, 900), V(1900, 240, 2000), false, 0); M.Solid(V(0, HR + 330, 2700), V(1500, 900, 900), false, 0);
    // and overhead, so that nothing thrown up goes out through the vault
    const pos = [], N = 18, R = [3700, 3300, 2500, 1300, 0], Z = R.map((r) => { let lo = 1000, hi = 3300; for (let q = 0; q < 14; q++) { const m = (lo + hi) / 2; if (wallR(m) > r) lo = m; else hi = m; } return lo; }); const at = (i, j) => { const a = i / N * TAU; return [cx + Math.cos(a) * R[j], Z[j], cy + Math.sin(a) * R[j]]; }; for (let j = 0; j < 4; j++) for (let i = 0; i < N; i++) for (const p of [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1)]) pos.push(...p); const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i)); O.world.colSolid.push(gg); }
  // ---- the doors. The leaves in them are the fight's: they open
  put(H.doorRing(), 0, HR, DOOR_Z, 0); put(H.doorRing(), 0, -HR, DOOR_Z, 180); put(H.doorBack(), 0, -HR, DOOR_Z, 180); put(H.neck(), 0, HR, DOOR_Z, 0); glow(H.neckSky(), 0, HR, DOOR_Z, 0);
  // ---- what her strings are tied to, and the smaller cords between
  STRINGS.forEach((s, i) => { const [x, y] = s.foot; put(H.mound(i), x, y, h(x, y) - 20, s.a * DG - 90); round(x, y, 230, 460, { foot: 300 }); });
  for (let i = 0; i < 20; i++) { const a = (i + 0.5 + 0.3 * (wv(i * 3) - 0.5)) / 20 * TAU, q = Math.min(...STRINGS.map((s) => Math.abs(Math.atan2(Math.sin(a - s.a), Math.cos(a - s.a))))); if (q < 0.15 || Math.abs(Math.cos(a)) < 0.36) continue; const r = HR - 130, x = Math.cos(a) * r, y = Math.sin(a) * r; if (BOXES.some(([u, v]) => Math.hypot(u - x, v - y) < 760)) continue; /* nothing of it over the ammunition */ put(H.trab(i), x, y, h(x, y) - 10, a * DG - 90, 0.9); }
  // ---- what the old spinner has brought
  for (const [n, x, y, yaw, w] of THINGS) { put(n === 'basket' ? H.basket() : n === 'stool' ? H.stool() : H.reel(+n[4]), x, y, h(x, y) - 6, yaw); if (n === 'stool') { round(x, y, 170, 300); continue; } round(x, y, w * 0.98, n === 'basket' ? 440 : [380, 300, 440, 340][+n[4]], { walk: false }); }
  // ---- light: from the seams, low along the wall; at the door behind you
  for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU, r = 2950; light(Math.cos(a) * r, Math.sin(a) * r, 520, 0xff9a58, 1500, 0.24, 9000); lit(Math.cos(a) * 3300, Math.sin(a) * 3300, 420, { r: 1, g: 0.5, b: 0.22 }, 900); } light(0, -3000, 420, 0xffb878, 1300, 0.30, 9000);
  const spots = { spawn: [0, -3020], yaw: Math.PI, exit: OUT, textYaw: 90, box: [560, -3130], bench: [560, -3130], benchYaw: 90, chest: [560, -3130], chestYaw: 90, ammo: BOXES[0], ammoYaw: 78, ammoMore: BOXES.slice(1).map(([x, y]) => [x, y, Math.atan2(y, x) * DG + 180]), press: [1180, -2960], pressYaw: 120 };
  void clamp; return { terrain: T, spots, noSector: true, keep: [[0, 0, 3600]], turf: false };
}
// what is in the air: sparks off the ember that go up slowly, and dust in the light of the seams
export function heartAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c, st = (heartAir.st ||= { d: 0, m: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q = (x, y, z) => new THREE.Vector3(x, y, z), F = g.descent && g.descent.raid, warm = F && F.hour !== undefined ? clamp(F.hour, 0, 2) : 0;
  st.d += dt * (5 + 9 * warm); while (st.d > 1) { st.d -= 1; const a = rnd(0, TAU), r = rnd(200, 2600), s = rnd(5, 10); g.fx.add({ pos: Q(cx + Math.cos(a) * r, rnd(20, 900), cy + Math.sin(a) * r), vel: Q(rnd(-30, 30), rnd(40, 130), rnd(-30, 30)), drag: 0.05, life: rnd(3, 6), size0: s, size1: s * 0.4, c0: [1, 0.62, 0.22, 0.95], c1: [1, 0.24, 0.06, 0], fadeIn: 0.8, fadeOut: 2, tex: 'FX_Disc', kind: 'fx', glow: 0.9 }); }
  st.m += dt * 8; while (st.m > 1) { st.m -= 1; g.fx.add({ pos: Q(c.x + rnd(-1500, 1500), rnd(60, 1100), c.z + rnd(-1500, 1500)), vel: Q(rnd(-18, 18), rnd(-16, 10), rnd(-18, 18)), drag: 0.02, life: rnd(3, 6), size0: rnd(4, 8), size1: 4, c0: [0.8, 0.86, 1, 0.5], c1: [0.8, 0.86, 1, 0], fadeIn: 1, fadeOut: 2, tex: 'FX_Disc', kind: 'fx', glow: 0.3 }); }
}
export const heartStone = () => stone('moth');
