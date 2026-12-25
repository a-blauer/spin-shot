// Behemoth arenas (NOTES 228): a level that is only a Behemoth fight needs a place of its own. Each builder here is a
// destination builder (dest.js): it lays the place out in its own frame and says where the way in and the stations are.
import { V, V2, R } from './mapkit.js';
import { craftRaid } from './descent_rooms.js';
import { RAID } from './raid.js';
import { CIS, PLATS } from './bell.js';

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

// The Drowned Cistern: the Drowned Bell's place. A round stone tank under the hill, its wall of dark brick in great
// arched bays with pipes still running into it, a paved floor with a drain in the middle under a dais, the stumps the six
// platforms stand on, and a landing by the north wall with a pier out to the nearest platform. The water, the platforms'
// tops, the valves and the bell are the fight's (bell.js), since they move.
export function buildCistern(M, { hx, hy, H, GM, cx, cy }) {
  let s = 99173; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), rr = (a, b) => a + (b - a) * rnd();
  const { Box, Cyl, Ball, Glow, Lamp } = M, deg = (a) => (a * 180) / Math.PI, Rr = CIS.R;
  const dark = 0x06090a, floor = 0x23292b, floor2 = 0x2c3335, brick = 0x2e3436, brick2 = 0x3a4244, stone = 0x4a4c50, stone2 = 0x5c5e62, iron = 0x24262a, bronze = 0x8a6226, verd = 0x4f9a86, slime = 0x3f8a6a;
  Box(V(0, 0, -60), V(hx * 2 + 400, hy * 2 + 400, 120), dark, true, false);
  Cyl(V(0, 0, 1), Rr * 2, 2, floor, false, false);
  for (const r of [900, 1700, 2400, 3100, 3700]) { const n = Math.round(r / 34); for (let k = 0; k < n; k++) { if (k % 4 === 0) continue; const a = (k / n) * Math.PI * 2; Box(V(Math.cos(a) * r, Math.sin(a) * r, 2.6), V(150, 9, 1.4), floor2, false, false, deg(a) + 90); } }   // rings of paving joints
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; Box(V(Math.cos(a) * 2300, Math.sin(a) * 2300, 2.4), V(2700, 9, 1.4), floor2, false, false, deg(a)); }
  // the wall: 24 bays of brick between buttresses, an arch in each, a pipe in every third with a stain under it; it is a wall to walk into too
  const NB = 24;
  for (let k = 0; k < NB; k++) { const a0 = (k / NB) * Math.PI * 2, am = a0 + Math.PI / NB, len = 2 * Rr * Math.tan(Math.PI / NB) + 30, x = Math.cos(am) * (Rr + 110), y = Math.sin(am) * (Rr + 110), yaw = deg(am) + 90;
    Box(V(x, y, 900), V(len, 220, 1800), brick, false, false, yaw); Box(V(Math.cos(am) * (Rr + 20), Math.sin(am) * (Rr + 20), 1840), V(len, 300, 90), stone, false, false, yaw);
    for (let z = 150; z < 1750; z += 150) Box(V(Math.cos(am) * (Rr - 2), Math.sin(am) * (Rr - 2), z), V(len - 60, 8, 10), brick2, false, false, yaw);
    Box(V(Math.cos(am) * (Rr + 4), Math.sin(am) * (Rr + 4), 560), V(len * 0.5, 30, 1000), 0x101415, false, false, yaw); Cyl(V(Math.cos(am) * (Rr + 4), Math.sin(am) * (Rr + 4), 1060), len * 0.5, 30, 0x101415, false, false, R(90, yaw - 90, 0));   // the arch's dark mouth
    M.Solid(V(x, y, 1000), V(len, 240, 2000), true, yaw);
    const bx = Math.cos(a0) * (Rr - 40), by = Math.sin(a0) * (Rr - 40); Box(V(bx, by, 950), V(200, 260, 1900), stone, false, false, deg(a0) + 90); Box(V(bx, by, 1930), V(260, 320, 80), stone2, false, false, deg(a0) + 90);   // a buttress
    if (k % 3 === 1) { const px = Math.cos(am) * (Rr - 110), py = Math.sin(am) * (Rr - 110); Cyl(V(px, py, 760), 150, 300, iron, false, false, R(90, yaw - 90, 0)); Cyl(V(Math.cos(am) * (Rr - 262), Math.sin(am) * (Rr - 262), 760), 170, 30, bronze, false, false, R(90, yaw - 90, 0)); Box(V(Math.cos(am) * (Rr - 270), Math.sin(am) * (Rr - 270), 330), V(46, 46, 660), 0x2f6a56, false, false, yaw); Cyl(V(Math.cos(am) * (Rr - 330), Math.sin(am) * (Rr - 330), 4), 420, 2, slime, false, false); }
    if (k % 2 === 0) Lamp(V(Math.cos(am) * (Rr - 500), Math.sin(am) * (Rr - 500), 900), { r: 0.45, g: 0.95, b: 0.75 }, 1.5, 2000, false); }
  // the platforms' stumps (their tops are the fight's), with a ladder of iron rungs up each
  for (const [x, y] of PLATS) { Cyl(V(x, y, -4), CIS.platR * 2 - 70, 30, stone, false, false); Cyl(V(x, y, -30), CIS.platR * 2 + 60, 40, 0x1c2123, false, false); Lamp(V(x, y, 420), { r: 0.75, g: 0.95, b: 0.8 }, 1.3, 1300, false); }
  // the dais in the middle, the drain grate in it, and the frame the bell hangs from far above
  Cyl(V(0, 0, 12), CIS.dais * 2, 24, stone, false, false); Cyl(V(0, 0, 26), CIS.dais * 2 - 120, 6, stone2, false, false); Cyl(V(0, 0, 30), 460, 4, 0x0a0c0d, false, false);
  for (let k = -3; k <= 3; k++) { Box(V(k * 62, 0, 33), V(16, 440, 4), iron, false, false); Box(V(0, k * 62, 33), V(440, 16, 4), iron, false, false); }
  Lamp(V(0, 0, 1300), { r: 1, g: 0.8, b: 0.45 }, 2.2, 3200, false);
  // the landing you come in on, its rail, and the pier out to the north platform
  const [lx, ly] = CIS.land; Cyl(V(lx, ly, 14), CIS.landR * 2, 28, stone, false, false); Cyl(V(lx, ly, 30), CIS.landR * 2 - 80, 4, stone2, false, false);
  Box(V(0, (PLATS[1][1] + ly) / 2, 20), V(340, ly - PLATS[1][1], 12), stone2, false, false); for (const e of [-1, 1]) for (let y = PLATS[1][1] + 500; y < ly - 300; y += 150) { Cyl(V(e * 160, y, 60), 22, 90, iron, false, false); Ball(V(e * 160, y, 112), V(34, 34, 34), bronze); }
  for (const e of [-1, 1]) { Cyl(V(lx + e * 330, ly + 120, 190), 60, 380, iron, false, false); Glow(V(lx + e * 330, ly + 120, 400), V(50, 50, 60), 0xffc070, 2); Lamp(V(lx + e * 330, ly + 120, 430), { r: 1, g: 0.75, b: 0.45 }, 1.4, 1200, false); }
  // chains and old buckets hanging in the dark overhead, and weed on the wall
  for (let k = 0; k < 16; k++) { const a = rnd() * Math.PI * 2, r = rr(900, 3300), L = rr(600, 1500), x = Math.cos(a) * r, y = Math.sin(a) * r; Cyl(V(x, y, H - L / 2), 10, L, iron, false, false); if (k % 2) Cyl(V(x, y, H - L - 50), 90, 110, bronze, false, false); else Ball(V(x, y, H - L - 30), V(60, 60, 90), verd); }
  for (let k = 0; k < 40; k++) { const a = rnd() * Math.PI * 2, z = rr(60, 700); Box(V(Math.cos(a) * (Rr - 8), Math.sin(a) * (Rr - 8), z), V(rr(60, 200), 10, rr(40, 160)), 0x2a5a4a, false, false, deg(a) + 90); }
  // the walking grid: closed past the wall
  for (let y = -hy; y < hy; y += 100) { let x0 = null; for (let x = -hx; x <= hx; x += 100) { const shut = x < hx && Math.hypot(x + 50, y + 50) > Rr - 90; if (shut && x0 === null) x0 = x; if (!shut && x0 !== null) { GM._navBlock(cx + x0, cy + y, 0, cx + x, cy + y + 100, 200, 1); x0 = null; } } }
  return { spots: { spawn: [lx, ly - 60], yaw: 0, exit: [lx, ly + 200], textYaw: 90, ammo: [lx + 240, ly + 60], ammoYaw: -90, bench: [lx - 240, ly + 60], benchYaw: 90, box: [lx + 240, ly + 60], chest: [lx + 240, ly + 60], chestYaw: -90, press: [lx - 240, ly + 200], pressYaw: 90 },
    keep: [[0, 0, 6000]] };
}

