// Behemoth arenas (NOTES 228): a level that is only a Behemoth fight needs a place of its own. Each builder here is a
// destination builder (dest.js): it lays the place out in its own frame and says where the way in and the stations are.
import { V, V2 } from './mapkit.js';
import { craftRaid } from './descent_rooms.js';
import { RAID } from './raid.js';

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
