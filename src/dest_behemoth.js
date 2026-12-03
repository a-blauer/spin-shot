// Behemoth arenas (NOTES 228): a level that is only a Behemoth fight needs a place of its own. Each builder here is a
// destination builder (dest.js): it lays the place out in its own frame and says where the way in and the stations are.
import { V, V2, R } from './mapkit.js';
import { craftRaid } from './descent_rooms.js';
import { RAID } from './raid.js';
import { WEB, PODS, walkable as webWalk } from './hive.js';

// The Hollow Deep: the Mother Mold's island. The island, its pyres, its balustrade and the ruins in the dark are the
// raid arena that was built for the old game (descent_rooms.js craftRaid), stood here on open ground with no walls or
// roof round it: the dark past the lip is the fight's own (raid.js paints it and throws back whoever steps into it).
export function buildPit(M, { hx, hy, H, GM, cx, cy }) {
  let s = 20240611; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), rr = (a, b) => a + (b - a) * rnd();
  M.Box(V(0, 0, -60), V(hx * 2 + 400, hy * 2 + 400, 120), 0x050803, true, false);   // the ground everything stands on
  craftRaid({ M, T: { glow: 0x9ae048 }, hx, hy, H, rnd, rr });
  // nothing walks in the dark past the island: closed on the walking grid, row by row
  const [ix, iy] = RAID.isle, cy0 = iy + RAID.R - 700;
  for (let y = -hy; y < hy; y += 100) {
    const dy = y + 50 - iy, hw = Math.abs(dy) < RAID.R - 80 ? Math.sqrt((RAID.R - 80) ** 2 - dy * dy) : -1, cw = y + 50 > cy0 ? RAID.cause - 60 : -1, open = Math.max(hw, cw);
    if (open < 0) GM._navBlock(cx - hx, cy + y, 0, cx + hx, cy + y + 100, 200, 1);
    else { GM._navBlock(cx - hx, cy + y, 0, cx - open, cy + y + 100, 200, 1); GM._navBlock(cx + open, cy + y, 0, cx + hx, cy + y + 100, 200, 1); }
  }
  // you come in along the causeway from the south end of the map's frame (+y here) and the way home opens where you came in
  return { spots: { spawn: [0, hy - 500], yaw: 0, exit: [0, hy - 260], textYaw: 90, ammo: [560, hy - 1300], ammoYaw: -90, bench: [-560, hy - 900], benchYaw: 90, box: [560, hy - 900], chest: [560, hy - 900], chestYaw: -90, press: [-560, hy - 1300], pressYaw: 90 },
    keep: [[ix, iy, RAID.R + 400]] };
}

// The Root Web: the Hive Mind's place. A round island in the middle and five more in a ring about it, each joined to the
// middle and to its neighbours by a bridge of roots, over the dark. You come in along a causeway to the north island.
// The islands are pale worked stone under a skin of mycelium, each with a ring of light at its lip; the bridges are flat
// root-wood with a thick root along each side; great root columns and caps stand off in the dark.
export function buildWeb(M, { hx, hy, H, GM, cx, cy }) {
  let s = 7341; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), rr = (a, b) => a + (b - a) * rnd();
  const { Box, Cyl, Ball, Glow, Lamp } = M, deg = (a) => (a * 180) / Math.PI;
  const dark = 0x06040a, stone = 0x2c2632, stone2 = 0x3a3242, myc = 0x4a2f48, myc2 = 0x5e3a58, glow = 0x9ae048, vio = 0xc080ff, root = 0x3a2c22, root2 = 0x55402e, capR = 0x8a4a6a, gill = 0xe2cfc4;
  Box(V(0, 0, -60), V(hx * 2 + 400, hy * 2 + 400, 120), dark, true, false);   // the ground everything stands on (the dark is paint: hive.js throws back whoever steps into it)
  const isle = (x, y, rad, mid) => {
    Cyl(V(x, y, -18), rad * 2 + 90, 40, 0x18131c, false, false); Cyl(V(x, y, 2), rad * 2, 4, stone, false, false);   // a dark skirt, then the top
    for (const [r, c] of [[rad - 60, glow], [rad * 0.72, stone2], [rad * 0.4, mid ? vio : stone2]]) { const n = Math.round(r / 26); for (let k = 0; k < n; k++) { if (c !== glow && k % 3 === 0) continue; const a = (k / n) * Math.PI * 2; Glow(V(x + Math.cos(a) * r, y + Math.sin(a) * r, 5), V(c === glow ? 70 : 50, c === glow ? 16 : 10, 2), c, c === glow ? 1 : 0, R(0, deg(a) + 90, 0)); } }
    for (let k = 0; k < (mid ? 16 : 9); k++) { const a = rnd() * Math.PI * 2, r = rr(0.15, 0.8) * rad, d = rr(260, 560); Cyl(V(x + Math.cos(a) * r, y + Math.sin(a) * r, 5), d, 2, k % 2 ? myc : myc2, false, false); if (k % 3 === 0) Glow(V(x + Math.cos(a) * r, y + Math.sin(a) * r, 7), V(rr(16, 36), rr(16, 36), 2), glow, 1); }
    Lamp(V(x, y, mid ? 700 : 520), mid ? { r: 0.8, g: 0.55, b: 1 } : { r: 0.6, g: 1, b: 0.45 }, mid ? 2.4 : 1.8, mid ? 2600 : 1700, false);
  };
  const bridge = (ax, ay, bx, by, w) => { const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy), a = deg(Math.atan2(dy, dx)), mx = (ax + bx) / 2, my = (ay + by) / 2, nx = -dy / len, ny = dx / len;
    Box(V(mx, my, 1.6), V(len, w * 2, 3.2), root2, false, false, a);
    for (let t = 0.04; t < 1; t += 0.035) Box(V(ax + dx * t, ay + dy * t, 3.4), V(10, w * 2 - 50, 1.4), root, false, false, a);   // planks' seams
    for (const e of [-1, 1]) { Box(V(mx + nx * e * (w - 10), my + ny * e * (w - 10), 24), V(len, 56, 48), root, false, false, a); for (let t = 0.1; t < 1; t += 0.16) Ball(V(ax + dx * t + nx * e * (w - 10), ay + dy * t + ny * e * (w - 10), 44), V(84, 84, 60), root2); }   // a thick root along each side, knotted
    for (let t = 0.2; t < 1; t += 0.3) Glow(V(ax + dx * t, ay + dy * t, 5), V(40, 12, 2), glow, 1, R(0, a, 0)); };
  // bridges first, so the islands sit over their ends
  for (let k = 0; k < 5; k++) { const [px, py] = PODS[k], [qx, qy] = PODS[(k + 1) % 5]; bridge(0, 0, px, py, WEB.bridge); bridge(px, py, qx, qy, WEB.ring); }
  bridge(0, PODS[0][1], 0, hy, WEB.cause);
  isle(0, 0, WEB.R0, true); for (const [x, y] of PODS) isle(x, y, WEB.podR, false);
  // a worked sigil in the middle, under where it hangs
  for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + (k * Math.PI * 2) / 5; Glow(V(Math.cos(a) * 620, Math.sin(a) * 620, 6), V(900, 14, 2), vio, 0, R(0, deg(a), 0)); }
  // off in the dark: root columns climbing out of sight, caps on some, and puffballs on stalks
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2 + 0.2, r = 5300 + (k % 3) * 260, x = Math.cos(a) * r, y = Math.sin(a) * r; if (Math.abs(x) > hx - 200 || Math.abs(y) > hy - 200 || (Math.abs(x) < WEB.cause + 500 && y > 0)) continue; const w = rr(420, 760), h = rr(3200, 6200);
    Cyl(V(x, y, h / 2), w, h, 0x120d16, false, false); for (let z = 500; z < h; z += rr(500, 900)) Cyl(V(x, y, z), w + 60, 60, 0x1e1624, false, false);
    if (k % 2) { Ball(V(x, y, h + w * 0.3), V(w * 2.6, w * 2.6, w * 1.1), capR); Cyl(V(x, y, h + w * 0.1), w * 2.4, 30, gill, false, false); }
    for (let q = 0; q < 3; q++) { const zz = rr(600, h - 400), sd = rnd() < 0.5 ? -1 : 1, ww = rr(240, 420); Ball(V(x + sd * w * 0.5, y, zz), V(ww, ww, ww * 0.3), capR); } }
  for (let k = 0; k < 20; k++) { const a = rnd() * Math.PI * 2, r = rr(2000, 5200), x = Math.cos(a) * r, y = Math.sin(a) * r; if (webWalk(x, y, -500) || Math.abs(x) > hx - 300 || Math.abs(y) > hy - 300) continue; const sz = rr(140, 380), z = rr(500, 2200); Cyl(V(x, y, (z - sz * 0.4) / 2), Math.max(24, sz * 0.12), z - sz * 0.4, 0x6a5a70, false, false); Ball(V(x, y, z), V(sz, sz, sz * 0.9), k % 3 ? 0xb8a0c0 : 0x8a6a9a); Glow(V(x, y, z + sz * 0.5), V(18, 18, 18), glow, 2); }
  // nothing walks in the dark: closed on the walking grid, cell by cell, in runs
  for (let y = -hy; y < hy; y += 100) { let x0 = null; for (let x = -hx; x <= hx; x += 100) { const shut = x < hx && !webWalk(x + 50, y + 50, 60); if (shut && x0 === null) x0 = x; if (!shut && x0 !== null) { GM._navBlock(cx + x0, cy + y, 0, cx + x, cy + y + 100, 200, 1); x0 = null; } } }
  return { spots: { spawn: [0, hy - 500], yaw: 0, exit: [0, hy - 260], textYaw: 90, ammo: [330, hy - 1100], ammoYaw: -90, bench: [-330, hy - 800], benchYaw: 90, box: [330, hy - 800], chest: [330, hy - 800], chestYaw: -90, press: [-330, hy - 1100], pressYaw: 90 },
    keep: [[0, 0, 6200]] };
}
