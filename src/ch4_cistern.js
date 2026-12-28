// (NOTES 505) Chapter 4, the end of it: the Drowned Cistern. The water out of the First King's well runs down here: one hall under brick vaults, 11,800 square, sixteen pillars
// standing on the heads of gnomes, a hand of black water over a floor of small stones, and glow-worms on the vault like a sky. The old kings kept something in it, to keep the
// water clean, and rang a bell when it was to be fed. North is the sluice, south the stair you came down by, east a wheel, west the place it was fed from.
// What moves in here is cisternworks.js, who lives in it is levi.js, and what happens is leviathan.js. x east, y north.
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain } from './terrain.js';
import { terraKit } from './terrakit.js';
import { stone } from './stone.js';
import * as P from './props_cistern.js';
import { corner } from './props_kings.js';

const { CI, CT, roofAt } = P, TAU = Math.PI * 2, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, css = (h, a = 1) => `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`;
export const HALL = CI.W - 40, OUT = 7700;                               // as far as anybody gets: to the walls; and out by the sluice, once it is open
export const inHall = (x, y, m = 0) => Math.abs(x) < HALL - m && Math.abs(y) < HALL - m;
export const PIL = CI.PX.flatMap((x) => CI.PX.map((y) => [x, y])), INNER = [[-1500, -1500], [1500, -1500], [1500, 1500], [-1500, 1500]];      // the four that go over
export const isInner = (x, y) => Math.abs(x) < 2000 && Math.abs(y) < 2000;
export const headOf = (i) => [['up', 'down', 'side'][(i * 5 + (i >> 2)) % 3], [0, 90, 180, 270][(i * 7 + (i >> 2)) % 4]];                // which head a pillar stands on, and which way that looks
// what gives light down here: where, what colour, how far over the floor. The water shows them again
export const LAMPS = [[-1200, -5700, 640, 0xffb458, 1500], [1200, -5700, 640, 0xffb458, 1500], [-5500, -170, 1000, 0xffc468, 1700], [4350, 3300, 170, 0x5ff0d8, 1250], [-4500, 4560, 170, 0x5ff0d8, 1250], [5450, -3560, 170, 0x5ff0d8, 1250], [-3560, -4500, 170, 0x5ff0d8, 1100]];

function paint(Q) {
  const g = Q.g, W = CI.W; Q.all(CT.wet[1]); const ring = (r0, r1, c) => { g.fillStyle = css(c); g.beginPath(); g.arc(0, 0, r1, 0, 7); g.arc(0, 0, r0, 7, 0, true); g.fill(); }, poly = (L, c) => { g.fillStyle = css(c); g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, blob = (x, y, a, b, r, c) => { g.fillStyle = css(c); g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  // slabs, laid between the pillars; green along their joints
  for (let j = 0; j * 295 < 2 * W; j++) for (let i = -1; i * 420 < 2 * W; i++) { const x = -W + (i + (j % 2) * 0.5) * 420, y = -W + j * 295, id = i * 7 + j * 31; Q.tile(x, y, 420, 295, [0x7d8a7c, 0x6d7a6e, 0x8a9484, 0x5f6c62, 0x76806c][Math.floor(wv(id) * 5)], 5); }
  Q.blots(260, 80, 460, [0x4a5e50, 0x3c5046, 0x5c7058], 0.4); for (const x of CI.PX) for (const y of CI.PX) { const G = g.createRadialGradient(x, y, 330, x, y, 820); G.addColorStop(0, 'rgba(14,26,24,0.85)'); G.addColorStop(1, 'rgba(14,26,24,0)'); g.fillStyle = G; g.beginPath(); g.arc(x, y, 820, 0, 7); g.fill(); }
  for (const s of [0, 1, 2, 3]) { g.save(); g.rotate(s * Math.PI / 2); const G = g.createLinearGradient(0, W, 0, W - 700); G.addColorStop(0, 'rgba(12,24,22,0.8)'); G.addColorStop(1, 'rgba(12,24,22,0)'); g.fillStyle = G; g.fillRect(-W - 200, W - 700, 2 * W + 400, 1000); g.restore(); }
  // borders of small stones down the middle of the ways between the pillars
  for (const [a, b] of [[1, 0], [0, 1]]) for (const o of [-1050, 1050]) { g.save(); if (b) g.rotate(Math.PI / 2); for (let i = 0; i * 74 < 2 * W; i++) { const x = -W + i * 74; if (Math.abs(x) < 1950 && Math.abs(o) < 1950) continue; Q.slab(x + 37, o - 7, 74, 74, 0, [0xd8c89c, 0x3f8a86, 0xd8c89c, 0xa84a3a][i % 4], 4); } g.restore(); void a; }
  // in the middle, a picture: the beast curled up round a bell, and everybody who had to do with it
  ring(0, 1720, 0x23484c); Q.unlay((q) => q.arc(0, 0, 1720, 0, 7)); Q.ringOf(0, 0, 1596, 1724, 72, [0xd8c89c, 0xccba8c, 0xe0d2aa]); Q.ringOf(0, 0, 1494, 1590, 60, [0xa84a3a, 0x9c4234]); Q.ringOf(0, 0, 1436, 1488, 72, [0xd8c89c, 0xccba8c]); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; blob(Math.cos(a) * 1542, Math.sin(a) * 1542, 26, 26, 0, i % 2 ? 0xe8b84a : 0xf0e8d4); }
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 1000 + 400 * wv(i * 3); g.strokeStyle = css(0x4a8a8c, 0.7); g.lineWidth = 12; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 60 + 40 * wv(i), a, a + 2); g.stroke(); }
  { const R = 830, at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], w = (u) => 300 * Math.sin(Math.min(1, 0.16 + u * 1.5) * Math.PI / 2) * (1 - Math.max(0, u - 0.42) / 0.58) ** 0.8, A = [], B = [], N = 48; for (let i = 0; i <= N; i++) { const u = i / N, a = -0.5 + u * 5.1; A.push(at(a, R + w(u))); B.push(at(a, R - w(u) * 0.72)); } poly([...A, ...B.reverse()], 0xf4ece4); for (let i = 5; i < 34; i++) { const a = -0.5 + i / N * 5.1; g.strokeStyle = css(0xd8c0cc); g.lineWidth = 16; g.beginPath(); g.moveTo(...at(a, R - 60)); g.lineTo(...at(a + 0.03, R + w(i / N) * 0.9)); g.stroke(); }
    const [hx, hy] = at(-0.62, R - 20); blob(hx, hy, 330, 250, -0.62 + Math.PI / 2, 0xf8f0ea); for (const [k, s] of [[0, 1], [1, 1], [2, 1], [0, -1], [1, -1], [2, -1]]) { const a = -0.62 - Math.PI / 2 + Math.PI + s * (1.25 + 0.42 * k) + 0, x = hx + Math.cos(a) * 270, y = hy + Math.sin(a) * 210; g.strokeStyle = css(0xb8322c); g.lineWidth = 62; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 250, y + Math.sin(a) * 250); g.stroke(); g.strokeStyle = css(0xe87a5c); g.lineWidth = 20; g.stroke(); } g.strokeStyle = css(0x9a3a44); g.lineWidth = 24; g.beginPath(); g.arc(hx + 30, hy - 40, 190, 3.9, 5.7); g.stroke();
    for (const [a, r] of [[0.35, 1130], [0.55, 470], [2.5, 1090], [2.75, 500]]) { const [x, y] = at(a, r); blob(x, y, 70, 130, a, 0xf4ece4); } }
  poly([[-190, -170], [190, -170], [150, -40], [130, 150], [60, 240], [-60, 240], [-130, 150], [-150, -40]], 0xe8b84a); blob(0, -200, 60, 60, 0, 0x8a5a22); g.fillStyle = css(0x8a5a22); g.fillRect(-200, -176, 400, 34);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, x = Math.cos(a) * 1270, y = Math.sin(a) * 1270; g.save(); g.translate(x, y); g.rotate(a - Math.PI / 2); poly([[-90, -10], [90, -10], [60, 110], [-60, 110]], [0x3c6a9a, 0xa84a3a, 0x5c8a4a][i % 3]); blob(0, -30, 52, 46, 0, 0xe8b898); poly([[-78, -50], [78, -50], [0, -190]], [0xc8402e, 0xe0a83a, 0x3f8a86][i % 3]); poly([[-44, -20], [44, -20], [0, 80]], 0xf4ece4); g.restore(); }
  // it is all of it made of small stones
  g.strokeStyle = 'rgba(16,30,32,0.34)'; g.lineWidth = 7; for (let r = 60; r < 1720; r += 52) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } for (let r = 60; r < 1720; r += 52) { const n = Math.round(TAU * r / 56); g.beginPath(); for (let i = 0; i < n; i++) { const a = (i + (r % 104 ? 0.5 : 0)) / n * TAU; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + 52), Math.sin(a) * (r + 52)); } g.stroke(); }
}
// the vault as something to be hit: a coarse skin of it
function vaultBody(O) {
  const N = 6, pos = [], ix = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { if (i === 2 && j === 2) continue; const o = pos.length / 3; for (let v = 0; v <= N; v++) for (let u = 0; u <= N; u++) { const x = CI.B[i] + CI.H[i] * (2 * u / N - 1) * 0.999, y = CI.B[j] + CI.H[j] * (2 * v / N - 1) * 0.999; pos.push(O.cx + x, roofAt(x, y).z, O.cy + y); } for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) { const a = o + v * (N + 1) + u, b = a + 1, c = a + N + 1, d = c + 1; ix.push(a, b, d, a, d, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ix.flatMap((k) => pos.slice(k * 3, k * 3 + 3)), 3)); g.setIndex(Array.from({ length: ix.length }, (_, q) => q)); O.world.colSolid.push(g);
}

export function buildCistern(M, O) {
  const { GM, cx, cy, hx, hy } = O, W = CI.W, T = new Terrain({ cx, cy, hx, hy, out: 900, height: () => 0, paint, stones: true, rock: CT.stone[1], rock2: CT.stone[3], px: 7.2 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 505), { put, glow, round, body, lit, light } = K, pair = (Q, x, y, z = 0, yaw = 0, s = 1) => { put(Q[0], x, y, z, yaw, s); glow(Q[1], x, y, z, yaw, s); };
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!inHall(wx - cx, wz - cy, 20)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- overhead: twenty-five bays, the one in the middle left to the fight (it comes down); an arch from each pillar to the next
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (i !== 2 || j !== 2) put(P.vault(CI.H[i], CI.H[j], i + 2 * j), CI.B[i], CI.B[j], CI.ZS);
  for (const x of CI.PX) for (let j = 0; j < 5; j++) { put(P.arch(CI.H[j]), x, CI.B[j], CI.ZS, 90); put(P.arch(CI.H[j]), CI.B[j], x, CI.ZS, 0); } vaultBody(O);
  // ---- the pillars. What the four in the middle are above their heads is the fight's too
  PIL.forEach(([x, y], i) => { put(P.lily(), x, y, 0); round(x, y, CI.BR - 8, P.FOOT); if (!isInner(x, y)) { put(P.shaft(i % 3), x, y, 0, (i * 40) % 360); round(x, y, CI.PR + 6, CI.ZS - P.FOOT, { z: P.FOOT - 10, walk: true }); } });
  // ---- the walls: five bays to a side, half a pillar between each and the next
  const side = (yaw, L) => { const a = yaw / 57.2958, c = Math.cos(a), s = Math.sin(a), at = (u) => [c * u - s * W, s * u + c * W]; for (let i = 0; i < 5; i++) { const q = L[i], [x, y] = at(CI.B[i]); if (q) put(P.wallBay(CI.H[i], q[0], q[1]), x, y, 0, yaw); } for (let i = 0; i < 4; i++) { const [x, y] = at(CI.PX[i]); put(P.pier((i + yaw / 90 + 8) % 3), x, y, 0, yaw); } };
  for (const e of [-1, 1]) for (const f of [-1, 1]) put(corner(3000), e * (W + 50), f * (W + 50), 0);
  side(0, [[2, 1], [0, 1], null, [3, 2], [1, 1]]); put(P.sluiceBay(), 0, W, 0, 0); side(180, [[2, 3], [3, 5], null, [0, 4], [1, 3]]); pair(P.stairBay(), 0, -W, 0, 180);
  side(-90, [[1, 5], [0, 6], null, [0, 7], [2, 6]]); put(P.wheelBay(), W, 0, 0, -90); side(90, [[2, 8], [0, 9], null, [0, 10], [1, 9]]); pair(P.pierBay(), -W, 0, 0, 90);
  { const g = CI.GATE[0], w = (W + 400 - g) / 2; for (const e of [-1, 1]) M.Solid(V(e * (g + w), W + 150, 1700), V(2 * w, 300, 3900), false, 0); M.Solid(V(0, W + 150, 2900), V(2 * g + 200, 300, 2000), false, 0); for (const e of [-1, 1]) M.Solid(V(e * (g + 100), (W + hy) / 2 + 200, 1000), V(200, hy - W + 600, 2400), false, 0); } M.Solid(V(0, -W - 150, 1700), V(2 * W + 800, 300, 3900), false, 0); for (const e of [-1, 1]) M.Solid(V(e * (W + 150), 0, 1700), V(300, 2 * W + 800, 3900), false, 0);
  // ---- the feeding place: you can go in under it, and stand on it if you can get up there
  { const x = -W + 280; M.Solid(V(x, 0, 760), V(580, 2240, 40), false, 0); for (const y of [-1060, -373, 373, 1060]) { round(-W + 510, y, 40, 740); round(-W + 150, y, 40, 740); } M.Solid(V(-W + 230, 560, 990), V(400, 660, 430), false, 0); }
  // ---- what is left standing about, along the walls, out of everybody's way
  for (const [x, y, k, yaw] of [[-5420, 3050, 0, 14], [5380, -4700, 1, 200]]) { put(P.boat(k), x, y, -6, yaw); body(x, y, 300, 780, 170, yaw); }
  for (const [x, y, k] of [[-5560, -1480, 0], [-5480, 1560, 1], [5560, 4300, 2], [2350, -5600, 1]]) { put(P.jars(k), x, y, -4, k * 70); round(x, y, 230, 420); }
  for (const [x, y, k] of [[4350, 5560, 0], [-5480, 5200, 1], [5520, 1750, 2], [-5520, -4250, 0], [5540, -1900, 1], [-2300, 5600, 2]]) put(P.slab(k), x, y, -10, k * 50);
  LAMPS.slice(3).forEach(([x, y], i) => { pair(P.shroomLamp(i), x, y, 0, i * 80); lit(x, y, 150, { r: 0.35, g: 1, b: 0.86 }, 520); }); for (const [x, y, k] of [[-4350, 1080, 1], [1120, 4330, 2], [4330, -1090, 3], [-1070, -4330, 0], [5480, 2300, 2], [-5560, 4180, 3]]) pair(P.shroomLamp(k), x, y, 0, k * 60, 0.8);
  for (const e of [-1, 1]) lit(e * 1200, -5720, 600, { r: 1, g: 0.72, b: 0.36 }, 900); lit(-5500, -170, 1000, { r: 1, g: 0.76, b: 0.4 }, 700); for (const [x, y, z, c, r] of LAMPS) light(x, y, Math.min(z, 420), c, r, c === 0x5ff0d8 ? 0.36 : 0.5, 9000); light(0, 0, 500, 0xbfeee8, 2100, 0.42, 9000);
  const spots = { spawn: [0, -5050], yaw: Math.PI, exit: [0, 6900], textYaw: 90, box: [700, -5480], bench: [-700, -5480], benchYaw: 90, chest: [700, -5480], chestYaw: 90, ammo: [-1120, -5330], ammoYaw: 60, ammoMore: [[5480, 5480, 225], [-5520, 2250, 0]], press: [1120, -5330], pressYaw: 120 };
  return { terrain: T, spots, noSector: true, keep: [[0, 0, 5600]], turf: false };
}

// what is in the air of it: drops off the vault, and motes in the light down the middle
export function cisternAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c, x0 = c.x - cx, y0 = c.z - cy, st = (cisternAir.st ||= { d: 0, m: 0 }), rnd = (a, b) => a + Math.random() * (b - a), Q = (x, y, z) => new THREE.Vector3(x, y, z), F = g.descent && g.descent.raid, wet = F && F.water && F.water.k < 0.8;
  st.d += dt * 5; while (st.d > 1) { st.d -= 1; const x = x0 + rnd(-2600, 2600), y = y0 + rnd(-2600, 2600); if (!inHall(x, y, 80)) continue; const z = roofAt(x, y).z - 40, t = Math.sqrt(2 * (z - 30) / 1500); g.fx.add({ pos: Q(cx + x, z, cy + y), vel: Q(0, 0, 0), gravity: 1500, life: t, size0: 13, size1: 11, c0: [0.6, 0.95, 0.92, 0.9], c1: [0.6, 0.95, 0.92, 0.9], tex: 'FX_Disc', glow: 0.3 }); if (wet && F.later_) F.later_(t, () => F.water && F.water.ripple(x, y, 0.35)); }
  st.m += dt * 7; while (st.m > 1) { st.m -= 1; const a = rnd(0, TAU), r = 420 * Math.sqrt(Math.random()) + 60; g.fx.add({ pos: Q(cx + Math.cos(a) * r, rnd(80, 2600), cy + Math.sin(a) * r), vel: Q(rnd(-16, 16), rnd(-34, 6), rnd(-16, 16)), drag: 0.02, life: rnd(3, 6), size0: rnd(5, 9), size1: 5, c0: [0.75, 1, 0.95, 0.7], c1: [0.75, 1, 0.95, 0], fadeIn: 1, fadeOut: 2, tex: 'FX_Disc', kind: 'fx', glow: 0.5 }); }
}
// the heads are on their way while the level is still being picked
export const cisternStone = () => stone('cis');
