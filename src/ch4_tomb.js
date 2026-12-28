// (NOTES 503) Chapter 4, the fourth map: the Catacombs. Behind the last door of the Old Hold is the Well of the First King: a round shaft 15,200 across with
// its first king standing in the middle of it, 4,800 high, and round him, down along the wall, the terrace where everybody since is buried. You come in at
// the height of his chin and go round him and down, to the water at his feet.
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain, lerp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as T from './props_tomb.js';

const { WL, TC } = T, DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, pick = (L, i) => L[((Math.round(i) % L.length) + L.length) % L.length], css = (h) => '#' + (h & 0xffffff).toString(16).padStart(6, '0');
export { WL };
export const A0 = -87, DOOR_R = 9050;                                   // the way in: at this angle, from so far out
// the angle of a place, from where you come in (-92) once round to the wall behind you (268); and a place from its angle
export const ang = (x, y) => { const a = Math.atan2(y, x) * DG; return a < WL.A[0] ? a + 360 : a; };
export const at = (a, r) => [Math.cos(a / DG) * r, Math.sin(a / DG) * r];
export const zAt = (a) => { const [, b, c, d, e, f, g] = WL.A, Z = WL.Z; return a < b ? Z[0] : a < c ? lerp(Z[0], Z[1], (a - b) / (c - b)) : a < d ? Z[1] : a < e ? lerp(Z[1], Z[2], (a - d) / (e - d)) : a < f ? Z[2] : a < g ? lerp(Z[2], Z[3], (a - f) / (g - f)) : Z[3]; };
// how far a place is from the line you come in by, and how far out along it
const inWay = (x, y) => { const c = Math.cos(A0 / DG), s = Math.sin(A0 / DG); return [Math.abs(-x * s + y * c), x * c + y * s]; };
export const land = (x, y) => { const r = Math.hypot(x, y), a = ang(x, y), [u, v] = inWay(x, y); if (v > WL.R1 - 160) return u < T.DOOR.w - 40 && v < DOOR_R - 60; if (r > WL.R1 - 130) return false; const w = Math.min(Math.abs(a - WL.A[0]), Math.abs(a - WL.A[7])) / DG * r; if (r > 4230) return w > 170; if (r > 3870) return a > WL.A[6] + 2 && w > 170; return r > WL.PR + 90; };
// which part a place is in: 0 the first terrace, 1 the second, 2 the bottom and the stair down to it
export const part = (x, y) => { const r = Math.hypot(x, y); if (r < 4080) return 2; const a = ang(x, y); return a < WL.A[3] ? 0 : a < WL.A[5] ? 1 : 2; };
function height(x, y) {
  const r = Math.hypot(x, y), [u, v] = inWay(x, y); if (v > WL.R1 - 100 && u < 700) return WL.Z[0]; const a = ang(x, y); if (r < 4105) return a > WL.A[6] + 0.5 && r > 3900 ? WL.Z[3] : WL.Z[3] - (r < 3010 && r > WL.PR - 20 ? 56 : 0); return zAt(a);
}
function paint(Q) {
  const g = Q.g, ring = (r0, r1, a0, a1, c) => { g.fillStyle = css(c); g.beginPath(); g.arc(0, 0, r1, a0 / DG, a1 / DG); g.arc(0, 0, r0, a1 / DG, a0 / DG, true); g.closePath(); g.fill(); }; Q.all(TC.wall[1]);
  ring(3900, 9400, -100, 280, 0x55646c); for (const [a, b] of [[WL.A[1], WL.A[2]], [WL.A[3], WL.A[4]], [WL.A[5], WL.A[6]]]) ring(4000, 7700, a, b, 0x8f9b9d); ring(0, 3010, 0, 360, 0x37484f); ring(3010, 3960, 0, 360, 0x55646c);
  // earth trodden about, damp, and wax
  for (let i = 0; i < 150; i++) { const a = -90 + 355 * wv(i * 3), r = 4500 + 2900 * wv(i * 7), [x, y] = at(a, r); Q.blot(x, y, 90 + 220 * wv(i * 11), pick([0x46525a, 0x3f4a50, 0x4c4438, 0x5d6a62], i), 0.4, 0.8, i); }
}
export function buildTomb(M, O) {
  const { GM, cx, cy, hx, hy } = O, Tr = new Terrain({ cx, cy, hx, hy, out: 700, height, paint, rock: TC.wall[1], rock2: TC.wall[3], px: 9.4 }); GM.zones[O.zone].terrain = Tr; Tr.build(O.world, O.chunk);
  const Q = terraKit(M, Tr, O, 907), { S, put, glow, body, round, light, lit } = Q, pair = (U, x, y, z = 0, yaw = 0, s = 1) => { put(U[0], x, y, z, yaw, s); glow(U[1], x, y, z, yaw, s); };
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  const box = (a, r, w, d, z0, z1, da = 0) => { const [x, y] = at(a, r); M.Solid(V(x, y, (z0 + z1) / 2), V(w, d, z1 - z0), false, a - 90 + da); };
  const { A, Z, R0, R1, TOP, BAY, UP } = WL, zmin = (a0, a1) => Math.min(zAt(a0 + 0.01), zAt(a1 - 0.01));

  // ================================================================ the wall of the well: thirty-six bays of it, ten degrees each
  for (let k = 0; k < 36; k++) {
    const a = A0 + 10 * k, [x, y] = at(a, R1), z = zmin(a - 5, a + 5), yaw = a - 90, flat = Math.abs(zAt(a - 4.9) - zAt(a + 4.9)) < 1;
    if (k === 0) { put(T.doorWall(Z[0], TOP), x, y, 0, yaw); for (const e of [-1, 1]) { const w = T.CH / 2 - T.DOOR.w, o = (T.DOOR.w + w / 2) * e; M.Solid(V(x + Math.sin(a / DG) * o, y - Math.cos(a / DG) * o, 1500), V(w, 300, 4200), false, yaw); } }
    else {
      /* beside a stair: bare stone as far as you could reach, banners on it, and the graves go on above that */
      if (!flat) { const zr = Math.ceil((Math.max(zAt(a - 5), zAt(a + 5)) + 900) / UP) * UP; put(T.plain(Math.round(z) - 40, zr, k), x, y, 0, yaw); for (let j = 0; zr + j * UP < TOP - 10; j++) pair(T.upper((k * 3 + j) % 5), x, y, zr + j * UP, yaw); if (k !== 1) for (const e of [-1, 1]) { const [u, v] = at(a, R1 - 26), o = e * 330; put(T.banner(300, 700 + 120 * ((k + (e > 0 ? 1 : 0)) % 2), k + (e > 0 ? 2 : 0)), u - Math.sin(a / DG) * o, v + Math.cos(a / DG) * o, zr - 40, yaw); } } else { if (k === TOMB[0].k || k === TOMB[1].k) put(T.apse(k % 2), x, y, z, yaw); else pair(T.bay(k % 9), x, y, z, yaw); for (let j = 0; z + BAY + j * UP < TOP - 10; j++) pair(T.upper((k * 3 + j) % 5), x, y, z + BAY + j * UP, yaw); }
      const [bx, by] = at(a, R1 + 140); body(bx, by, T.CH + 70, 300, TOP - z + 160, yaw, { z: z - 120 });
    }
    { const b = a - 5, [px, py] = at(b, R1 * 1.0038), h = TOP - Math.min(zmin(b - 5, b + 5), zAt(b)); if (k) put(T.pilaster(Math.round(h), k), px, py, TOP - h, b - 90); }
    put(T.secDome(k), 0, 0, 0, a);
  }
  put(T.cap(), 0, 0, 0);
  // the passage you come in by
  { const [x, y] = at(A0, R1); put(T.passage(DOOR_R - R1), x, y, Z[0], A0 - 90); for (const e of [-1, 1]) { const o = (T.DOOR.w + 150) * e, [bx, by] = at(A0, (R1 + DOOR_R) / 2 + 200); M.Solid(V(bx + Math.sin(A0 / DG) * o, by - Math.cos(A0 / DG) * o, 900), V(300, DOOR_R - R1 + 400, 2000), false, A0 - 90); } const [bx, by] = at(A0, DOOR_R + 100); M.Solid(V(bx, by, 900), V(1500, 200, 2000), false, A0 - 90); M.Solid(V(...at(A0, 8400), Z[0] + T.DOOR.h + 100), V(1500, 1700, 160), false, A0 - 90); }

  // ================================================================ the terrace: its floor, its stairs, the rail along the edge
  for (let k = 0; k < 36; k++) { const a = A0 + 10 * k; if (Math.abs(zAt(a - 4.9) - zAt(a + 4.9)) < 1) { put(T.secFloor(k), 0, 0, zAt(a), a); if (a > A[6]) put(T.secSill(k), 0, 0, Z[3], a); } }
  for (const [a0, a1, n] of [[A[1], A[2], 10], [A[3], A[4], 36], [A[5], A[6], 36]]) { const z0 = zAt(a0 - 0.01), z1 = zAt(a1 + 0.01), h = (z0 - z1) / n, da = (a1 - a0) / n; for (let i = 0; i <= n; i++) put(T.secStep(da, h, i), 0, 0, z0 - (i + 1) * h, a0 + (i - 0.5) * da); }
  for (let i = 0; i < 72; i++) {
    const a = A[0] + 2.5 + 5 * i, top = Math.max(zAt(a - 2.4), zAt(a + 2.4)), H = top - Z[3], open = a > A[6]; if (open) continue; const flat = Math.abs(zAt(a - 2.4) - zAt(a + 2.4)) < 1;
    put(T.secRail(i), 0, 0, top, a); box(a, R0 + 70, 2 * (R0 + 130) * Math.tan(2.5 / DG) + 16, 140, Z[3] - 100, top - 4); box(a, R0 + 130, 2 * (R0 + 180) * Math.tan(2.5 / DG) + 10, 90, top - 260, top + 138); { const [x, y] = at(a, R0 + 150); M.BlockerYaw(V(x, y, top + 1600), V(2 * (R0 + 200) * Math.tan(2.5 / DG) + 20, 130, 3700), a - 90); }
    if (i % 2 === 0) { const b = a - 2.5; if (i) pair(T.railPost(i % 4 === 0 ? 1 : 0), ...at(b, R0 + 130), Math.max(zAt(b - 0.1), zAt(b + 0.1)), b); if (flat && Math.abs(zAt(a) - zAt(a + 5)) < 1) pair(T.secPit(10, H, i / 2), 0, 0, Z[3], a + 2.5); else { pair(T.secPit(5, Math.round(H), i), 0, 0, Z[3], a); const a2 = a + 5, t2 = Math.max(zAt(a2 - 2.4), zAt(a2 + 2.4)); if (a2 < A[6]) pair(T.secPit(5, Math.round(t2 - Z[3]), i + 1), 0, 0, Z[3], a2); } }
  }
  // the wall between where you begin and where you end: one face to either side
  { const w = 116, o = (a, r, d) => { const [x, y] = at(a, r); return [x - Math.sin(a / DG) * d, y + Math.cos(a / DG) * d]; }; put(T.partition(Z[3] - 40, 1500, 1), ...o(A[0], R0, -w), 0, A[0]); put(T.partition(Z[0] - 40, 1500, 2), ...o(A[0], R1, w), 0, A[0] + 180); const [x, y] = at(A[0], (R0 + R1) / 2); M.Solid(V(x, y, -400), V(R1 - R0 + 100, 2 * w, 3900), false, A[0]); put(T.wallTop(R1 - R0, 2 * w + 40), x, y, 1500, A[0]); const [ex, ey] = at(A[0], R0 - 4); put(T.wallEnd(2 * w + 40, Z[3] - 40, 1500), ex, ey, 0, A[0] + 90); }

  // ================================================================ where there were gates: two walls straight across
  for (const [a, dw, dh, H, z] of [[A[3], 1500, 1250, 1480, Z[1]], [A[5], 850, 1500, 1720, Z[2]]]) { const [x, y] = at(a, (R0 + R1) / 2 + 100); put(T.across(dw, dh, H, a), x, y, z, a); const L = (R1 - R0) / 2, w = L - dw; for (const e of [-1, 1]) { const o = e * (dw + w / 2); body(x + Math.cos(a / DG) * o, y + Math.sin(a / DG) * o, w + 40, 330, H, a, { z: z - 300 }); } M.Solid(V(x, y, z + (dh + H) / 2 + 30), V(2 * dw + 200, 300, H - dh - 60), false, a); }

  // ================================================================ the kings who are buried in style: a coffin of stone before a niche (rules_tomb.js puts it there)
  for (const q of TOMB) { const [x, y] = at(q.a, q.r); put(T.step(1500, 1060, 14), x, y, q.z, q.a - 90); body(x, y, 1020, 500, 330, q.a - 90, { z: q.z - 60 }); for (const e of [-1, 1]) { const o = e * 690, X = x + Math.sin(q.a / DG) * o, Y = y - Math.cos(q.a / DG) * o; pair(T.candles(9, 90, e + 2, 1.5), X, Y, q.z + 14); pair(T.candles(6, 60, e + 5, 1.2), X * (1 - 330 / q.r), Y * (1 - 330 / q.r), q.z + 14); } }
  // ordinary graves, and what is left at them: along the wall, out of the way
  [[-61, 0], [-50, 1], [-24, 3], [-12, 2], [-1, 4], [10, 5], [47.5, 6], [101, 7], [113, 8], [126, 9], [139, 10], [151, 11], [162, 12], [200, 13]].forEach(([a, k]) => { const r = 7400, [x, y] = at(a, r), z = zAt(a), wall = (b, q, w, h, t = 0) => body(...at(b, (q + R1) / 2 - 40), w, R1 - q + 80, h, b - 90 + t); if (k % 3 === 0) { S(T.coffin(k % 3, 0), x, y, a - 90 + 6 * wv(k)); S(T.coffin((k + 1) % 3, k % 2), ...at(a + 3.3, r + 10), a - 90 - 9); wall(a, r - 100, 400, 168); wall(a + 3.3, r - 110, 400, k % 2 ? 110 : 168); } else if (k % 3 === 1) { for (let i = 0; i < 3; i++) S(T.urn(i + k), ...at(a + i * 1.3, r + 70 - 60 * wv(i + k)), i * 40, 1 + 0.4 * wv(k + i)); wall(a + 1.3, r - 60, 440, 170); } else { S(T.hill(230, 100, k % 3), x, y, k * 40); } pair(T.candles(5 + k % 3, 46, k % 4, 1.1), ...at(a - 2.4, r - 60), z + 6); });

  // ================================================================ the bottom: a basin of black water round him, and the sword that is stood in it
  for (let i = 0; i < 24; i++) put(T.secPitFloor(i), 0, 0, Z[3], i * 15); put(T.drain(300), 0, -1345, Z[3] - 52); put(T.drainWater(300), 0, -1345, Z[3] - 52); round(0, 0, WL.PR, 4300, { z: Z[3] - 100 }); M.Solid(V(0, -1270, Z[3] + 800), V(330, 290, 1700), false, 0);
  for (let i = 0; i < 9; i++) { const a = [20, 52, 118, 150, 186, 214, -20, -50, -72][i], [x, y] = at(a, 3700); if (i % 2) { S(T.urn(i), x, y, i * 50, 1.3); S(T.urn(i + 1), ...at(a + 2, 3760), i * 20, 1); body(...at(a + 1, 3840), 250, 340, 200, a - 90); } pair(T.candles(7, 60, i % 4, 1.3), ...at(a - 2.4, 3790), Z[3] + 4); }

  // the light in it: cold from below, warm where the kings lie
  light(0, -300, Z[3] + 260, 0x46d8c4, 4300, 0.62, 16000); for (const q of TOMB) { const [x, y] = at(q.a, q.r - 500); light(x, y, q.z + 620, 0xffa850, 2500, 0.78, 12000); } { const [x, y] = at(A0, 7000); light(x, y, Z[0] + 900, 0xffd9a0, 1700, 0.16, 9000); } { const [x, y] = at(73, 5800); light(x, y, -200, 0xffbe80, 2000, 0.36, 9000); } { const [x, y] = at(224, 5800); light(x, y, -1300, 0xffbe80, 2000, 0.36, 9000); }
  const yw = (a) => a - 90 + 180, amm = (a, r) => { const [x, y] = at(a, r); return [x, y]; };
  const spots = { spawn: at(A0, 8450), yaw: (A0 + 180) / DG, exit: [0, -2560], textYaw: -90, box: amm(251, 7200), bench: amm(256, 7200), benchYaw: 256 - 90, chest: amm(246, 7200), chestYaw: 246 - 90, ammo: amm(-32, 7300), ammoYaw: -32 - 90, ammoMore: [[...amm(18, 7300), 18 - 90], [...amm(119, 7300), 119 - 90], [...amm(168, 7300), 168 - 90]], ammo2: [...amm(75, 3660), 75 - 90], press: amm(262, 6900), pressYaw: 262 - 90 }; void yw; void lit; void THREE;
  return { terrain: Tr, spots, noSector: true, keep: [[...at(A0, 8450), 700], [0, -2560, 700]], turf: false };
}
// the three tombs that matter: which bay, where, on what floor
export const TOMB = [{ k: 12, a: 33, r: 6850, z: 0 }, { k: 27, a: 183, r: 6850, z: -1100 }, { k: -1, a: 90, r: 3420, z: -2200 }];
