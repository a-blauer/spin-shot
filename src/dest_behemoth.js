// Behemoth arenas (NOTES 228): a level that is only a Behemoth fight needs a place of its own. Each builder here is a
// destination builder (dest.js): it lays the place out in its own frame and says where the way in and the stations are.
import { V, V2, R } from './mapkit.js';
import { craftRaid } from './descent_rooms.js';
import { RAID } from './raid.js';
import { WEB, PODS, walkable as webWalk } from './hive.js';
import { CIS, PLATS } from './bell.js';
import { GRV, riftAt } from './sisters.js';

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

// The Split Garden (NOTES 234): the Graft Sisters' walled garden. West of the rift is the Rose Grove: dark turf, rose
// beds, trellis arches, red lamps. East is the Ash Grove: grey ground, dead trees, heaps of ash, pale lamps. The rift
// of thorns runs north to south between them with one stone bridge across the middle and open ground round both ends.
// A terrace runs along each end wall, where a Sister walks.
export function buildGrove(M, { hx, hy, H, GM, cx, cy }) {
  let s = 77123; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), rr = (a, b) => a + (b - a) * rnd();
  const { Box, Cyl, Ball, Glow, Lamp } = M, gx = GRV.hx, gy = GRV.hy, rw = GRV.rift;
  const turf = 0x1f2a1c, turf2 = 0x28361f, ashg = 0x4a4a4c, ashg2 = 0x5c5c5e, stone = 0x5a5458, stone2 = 0x6e686c, dark = 0x0c070a, thorn = 0x2a1418, thorn2 = 0x4a1c24, rose = 0xb02a3c, rose2 = 0xd8566a, leaf = 0x2f5a34, twig = 0x3a322c, bone = 0xd8d4c8;
  Box(V(0, 0, -60), V(hx * 2 + 400, hy * 2 + 400, 120), dark, true, false);
  Box(V(-gx / 2, 0, 1), V(gx, gy * 2, 2), turf, false, false); Box(V(gx / 2, 0, 1), V(gx, gy * 2, 2), ashg, false, false);
  for (let k = 0; k < 70; k++) { const w = k % 2 ? -1 : 1, x = w * rr(rw + 150, gx - 150), y = rr(-gy + 150, gy - 150); Cyl(V(x, y, 2.4), rr(160, 520), 1.6, w < 0 ? turf2 : ashg2, false, false); }   // patches on the ground
  // paths: a paved walk from each terrace to the bridge, and one round each end of the rift
  for (const e of [-1, 1]) { Box(V(e * (rw + 1300), 0, 2.8), V(2600, 300, 2), stone, false, false); for (let x = rw + 100; x < rw + 2600; x += 160) Box(V(e * x, 0, 3.6), V(8, 300, 1.4), stone2, false, false); }
  for (const e of [-1, 1]) Box(V(0, e * (GRV.riftY + (gy - GRV.riftY) / 2), 2.8), V(1800, gy - GRV.riftY - 60, 2), stone, false, false);
  // the wall round the garden: stone, a coping, a pier every so often; roses climb it in the west and dead ivy in the east
  for (const [x, y, w, d] of [[0, gy + 100, gx * 2 + 400, 200], [0, -gy - 100, gx * 2 + 400, 200], [gx + 100, 0, 200, gy * 2], [-gx - 100, 0, 200, gy * 2]]) { Box(V(x, y, 500), V(w, d, 1000), stone, true, false); Box(V(x, y, 1020), V(w + 60, d + 60, 50), stone2, false, false); }
  for (let x = -gx; x <= gx; x += 860) for (const e of [-1, 1]) { Box(V(x, e * (gy - 20), 560), V(170, 120, 1120), stone2, false, false); Ball(V(x, e * (gy - 20), 1180), V(120, 120, 120), x < 0 ? rose : bone); }
  for (let y = -gy + 430; y < gy; y += 860) for (const e of [-1, 1]) { Box(V(e * (gx - 20), y, 560), V(120, 170, 1120), stone2, false, false); Ball(V(e * (gx - 20), y, 1180), V(120, 120, 120), e < 0 ? rose : bone); }
  for (let k = 0; k < 60; k++) { const side = k % 4, w = k % 2 ? -1 : 1, z = rr(150, 900); let x, y, yaw; if (side < 2) { x = w * rr(300, gx - 200); y = (side ? 1 : -1) * (gy - 6); yaw = 0; } else { x = w * (gx - 6); y = rr(-gy + 200, gy - 200); yaw = 90; }
    if (w < 0) { Box(V(x, y, z), V(rr(120, 300), 12, rr(100, 300)), leaf, false, false, yaw); Ball(V(x + (yaw ? 14 : 0), y + (yaw ? 0 : (y > 0 ? -14 : 14)), z + 30), V(46, 46, 46), k % 3 ? rose : rose2); } else Box(V(x, y, z), V(rr(20, 40), 10, rr(300, 800)), twig, false, false, yaw); }
  // the rift: a black trench brimming with thorn, in two lengths either side of the bridge
  for (const e of [-1, 1]) { const y0 = GRV.bridge, y1 = GRV.riftY, ym = e * (y0 + y1) / 2, L = y1 - y0;
    Box(V(0, ym, 4), V(rw * 2, L, 6), dark, false, false); M.Solid(V(0, ym, 300), V(rw * 2 - 60, L - 40, 600), true, 0);
    for (const sx of [-1, 1]) Box(V(sx * rw, ym, 14), V(40, L, 28), stone, false, false);   // a kerb down each lip
    for (let y = y0 + 60; y < y1 - 40; y += 115) { const yy = e * y, n = 3; for (let k = 0; k < n; k++) { const x = rr(-rw + 50, rw - 50), h = rr(200, 520), col = rnd() < 0.5 ? thorn : thorn2; Cyl(V(x, yy + rr(-40, 40), h / 2), rr(26, 44), h, col, false, false, R(rr(-28, 28), rr(0, 360), rr(-28, 28))); if (rnd() < 0.5) Cyl(V(x + rr(-60, 60), yy, h * 0.8), 12, 150, bone, false, false, R(rr(40, 90), rr(0, 360), 0)); }
      if (((y / 115) | 0) % 4 === 0) Glow(V(rr(-80, 80), yy, 40), V(60, 60, 20), 0xff3050, 2); }
    Lamp(V(0, ym, 300), { r: 1, g: 0.2, b: 0.3 }, 1.2, 1700, false); }
  // the bridge: a slab, a low parapet each side with a ball on each end post
  Box(V(0, 0, 10), V(rw * 2 + 240, GRV.bridge * 2, 20), stone2, false, false);
  for (const e of [-1, 1]) { Box(V(0, e * (GRV.bridge - 20), 50), V(rw * 2 + 240, 40, 80), stone, false, false); M.Solid(V(0, e * (GRV.bridge - 20), 60), V(rw * 2 - 40, 40, 120), true, 0); for (const sx of [-1, 1]) { Box(V(sx * (rw + 110), e * (GRV.bridge - 20), 90), V(70, 70, 180), stone2, false, false); Ball(V(sx * (rw + 110), e * (GRV.bridge - 20), 210), V(64, 64, 64), sx < 0 ? rose : bone); } }
  Lamp(V(0, 0, 500), { r: 1, g: 0.85, b: 0.7 }, 1.6, 2200, false);
  // the terraces the Sisters walk, a step up, with a balustrade of little posts along the front
  for (const e of [-1, 1]) { Box(V(e * (gx - 700), 0, 10), V(1400, gy * 2 - 500, 20), e < 0 ? 0x3a2a30 : 0x66666a, false, false); Box(V(e * (gx - 1400), 0, 14), V(60, gy * 2 - 500, 28), stone2, false, false);
    for (let y = -gy + 500; y <= gy - 500; y += 700) { Lamp(V(e * (gx - 300), y, 700), e < 0 ? { r: 1, g: 0.35, b: 0.45 } : { r: 0.8, g: 0.85, b: 1 }, 1.5, 2000, false); Cyl(V(e * (gx - 120), y, 330), 30, 660, 0x24262a, false, false); Glow(V(e * (gx - 120), y, 690), V(50, 50, 60), e < 0 ? 0xff5070 : 0xd0d8ff, 2); } }
  // the Rose Grove: beds of roses, trellis arches over the walk
  for (let k = 0; k < 16; k++) { const x = -rr(rw + 400, gx - 1700), y = (k % 2 ? 1 : -1) * rr(500, gy - 400), r = rr(150, 260); Cyl(V(x, y, 16), r * 2 + 50, 32, stone, false, false); Ball(V(x, y, 80), V(r * 2, r * 2, 190), leaf); for (let j = 0; j < 7; j++) { const a = rnd() * 6.283, q = rr(0.2, 0.9) * r; Ball(V(x + Math.cos(a) * q, y + Math.sin(a) * q, 150 + rr(-20, 30)), V(56, 56, 50), j % 2 ? rose : rose2); } M.Solid(V(x, y, 90), V(r * 1.5, r * 1.5, 180), true, 0); }
  for (const x of [-900, -1700, -2500]) { for (const e of [-1, 1]) Cyl(V(x, e * 210, 260), 26, 520, 0xd8d0c0, false, false); Box(V(x, 0, 530), V(30, 460, 26), 0xd8d0c0, false, false); for (let j = 0; j < 5; j++) Ball(V(x, -180 + j * 90, 545 + (j % 2) * 16), V(60, 60, 54), j % 2 ? rose : leaf); }
  // the Ash Grove: dead trees, heaps of ash, a few standing bones
  for (let k = 0; k < 14; k++) { const x = rr(rw + 400, gx - 1700), y = (k % 2 ? 1 : -1) * rr(500, gy - 400), h = rr(500, 900); Cyl(V(x, y, h / 2), rr(60, 90), h, twig, false, false, R(rr(-6, 6), 0, rr(-6, 6))); for (let j = 0; j < 4; j++) { const a = rr(0, 360), L = rr(260, 480); Cyl(V(x + Math.cos(a * Math.PI / 180) * L * 0.3, y + Math.sin(a * Math.PI / 180) * L * 0.3, h * rr(0.6, 1)), 22, L, twig, false, false, R(rr(40, 70), a + 90, 0)); } Cyl(V(x, y, 6), 360, 12, ashg2, false, false); M.Solid(V(x, y, 300), V(130, 130, 600), true, 0); }
  for (let k = 0; k < 18; k++) { const x = rr(rw + 300, gx - 1600), y = rr(-gy + 300, gy - 300); if (Math.abs(y) < 260) continue; Ball(V(x, y, 0), V(rr(260, 520), rr(260, 520), rr(70, 150)), k % 2 ? 0x7a7a7c : 0x8c8c8e); }
  // the walking grid: closed in the rift and past the wall
  for (let y = -hy; y < hy; y += 100) { let x0 = null; for (let x = -hx; x <= hx; x += 100) { const mx = x + 50, my = y + 50, shut = x < hx && (Math.abs(mx) > gx - 60 || Math.abs(my) > gy - 60 || riftAt(mx, my, 60)); if (shut && x0 === null) x0 = x; if (!shut && x0 !== null) { GM._navBlock(cx + x0, cy + y, 0, cx + x, cy + y + 100, 200, 1); x0 = null; } } }
  const ly = gy - 300;
  return { spots: { spawn: [0, ly - 60], yaw: 0, exit: [0, ly + 160], textYaw: 90, ammo: [300, ly + 60], ammoYaw: -90, bench: [-300, ly + 60], benchYaw: 90, box: [300, ly + 60], chest: [300, ly + 60], chestYaw: -90, press: [-300, ly + 160], pressYaw: 90 },
    keep: [[0, 0, 6000]] };
}
