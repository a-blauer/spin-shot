// (NOTES 455) Chapter 1, the end of it: the King's Court. The top of the rock, at first light: a round court of old flags with the king's
// thistle laid in the middle of it, the castle's wall about it, most of it down, and the wreck of the keep across the north end, which
// the Keepbreaker walks out through. Past the wall the hill falls away to the roofs of the town and the valley you came up.
// The fight is keepbreaker.js. The court is level (z = 0); local frame: x east, y north.
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as C from './props_castle.js';
import { thistle } from './props_floor.js';
import { COURT } from './keepbreaker.js';
import { toadstoolCluster, bush, rock } from './village_shapes.js';
import { farTree } from './dest_props.js';
import { rubble, deadTree } from './dest_props_abbey.js';
import { brazier } from './dest_props_hold.js';

const TAU = Math.PI * 2, WR = COURT.wall, wv = (n) => { const s = Math.sin(n * 127.1 + 1.3) * 43758.5453; return s - Math.floor(s); };
const WAY = new Line([[0, -3700], [0, -5200], [-500, -6400], [300, -7600], [-300, -9200]], 3);
function height(x, y) {
  const r = Math.hypot(x, y); if (r < 4350) return 0; if (y > 0 && Math.abs(x) < 1900 && y < 6400) return 0;
  const q = WAY.near(x, y), ramp = y < 0 ? 1 - sst(300, 800, q.d) : 0, k = sst(4350, 6500, r), n = y > 0 && Math.abs(x) < 3000 ? 1 - sst(1900, 3000, Math.abs(x)) : 0;
  let z = -(180 * sst(4350, 4700, r) + 1550 * k * k) * (1 - n * (1 - sst(6400, 7600, y))) + hills(x, y, 1500, 9) * 190 * k; for (const [tx, ty] of COURT.trebs) z = z + (40 - z) * (1 - sst(720, 960, Math.hypot(x - tx, y - ty))); { const d = Math.hypot(Math.abs(x) - 2760, y - 4260); z *= sst(760, 1250, d); } z += ramp * (-(r - 4350) * 0.26 - z) * sst(4350, 4600, r);
  return z + sst(7600, 11000, r) * (900 + 700 * nz(x, y, 2600, 5));
}
function paint(P) {
  P.all(0x6f7a42); P.blots(420, 180, 640, [0x647038, 0x7c8448, 0x5c6834, 0x868a50], 0.6); P.wash(-12000, -4200, 0x6a7440, 0.3); P.road(WAY, 420, { bed: 0x8a7050, dark: 0x5e4c36, pale: 0xa08660, verge: 0x6a6a3c });
  // the court: flags in rings, a band of red, and the thistle
  const g = P.g; g.fillStyle = '#8f8776'; g.beginPath(); g.arc(0, 0, 4330, 0, 7); g.fill(); g.fillRect(-1900, 3000, 3800, 3300);
  const st = [0xb2a894, 0xa59b87, 0xbdb39e, 0x9c927e, 0xaca28d], band = (r1, r0, row, len, cols, k) => P.rings(0, 0, r1, r0, row, len, () => P.pick(cols), { grit: 0x7a7262, miss: k ? (r, i) => wv(i * 7 + r) < 0.03 : null });   // (NOTES 521) rows of cut stone, two bands of red between gold; the twelve rays and the thistle are cut stone laid over them (props_floor.js)
  band(4330, 3690, 128, 190, st, 1); band(3690, 3650, 40, 150, [0xd8b060, 0xcaa252]); band(3650, 3522, 128, 170, [0x8e3a30, 0x82342a, 0x984236]); band(3522, 3482, 40, 150, [0xd8b060, 0xcaa252]); band(3482, 1434, 128, 190, st, 1); band(1434, 1398, 36, 130, [0xd8b060, 0xcaa252]); band(1398, 1270, 128, 150, [0x8e3a30, 0x82342a, 0x984236]); band(1270, 1234, 36, 130, [0xd8b060, 0xcaa252]); band(1234, 0, 137, 180, [0xd8ceb4, 0xcec4a8, 0xe0d6be, 0xd2c8ac]);
  // worn, broken, grown over; and torn up where it comes out
  P.blots(150, 60, 260, [0x7c7464, 0x8a8270, 0x6e6a58], 0.42, (x, y) => Math.hypot(x, y) < 4100, [-4100, -4100, 4100, 4100]); P.blots(90, 50, 190, [0x6a7440, 0x7a8048], 0.5, (x, y) => { const r = Math.hypot(x, y); return r > 2900 && r < 4200; }, [-4200, -4200, 4200, 4200]); for (const [x, y, r] of [[0, 4300, 1500], [-1300, 3700, 620], [1200, 3650, 560], [300, 3250, 520]]) P.blot(x, y, r, 0x6a5a46, 0.85); for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i - 4) * 0.27 + 0.1 * wv(i), L = new Line([[Math.cos(a) * 3500, Math.sin(a) * 3700], [Math.cos(a + 0.1) * 2900, Math.sin(a + 0.1) * 2900], [Math.cos(a - 0.05) * 2300, Math.sin(a - 0.05) * 2300], [Math.cos(a + 0.06) * (1500 + 500 * wv(i * 3)), Math.sin(a + 0.06) * (1500 + 500 * wv(i * 3))]], 2); P.stroke(L, 26, 0x3c342a, 0.85, { rag: 0.6 }); }
  for (const [x, y] of COURT.trebs) { P.blot(x, y, 620, 0x8a7a60, 1); for (let i = -5; i <= 5; i++) P.slab(x, y + i * 60, 680, 60, 0, i % 2 ? 0x8a6a46 : 0x7a5c3c); }
}

export function buildCourt(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 6200, height, paint, stones: true, rock: 0x9c9284, rock2: 0x7c7468, px: 9 }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 311), { S, put, body, round, scatter, rr, pick, h } = K;
  put(thistle(), 0, 0, h(0, 0));
  // nobody walks out of the court
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (Math.hypot(wx - cx, wz - cy) > COURT.R - 40) GM.navBlock[iy * GM.navW + ix] = 1; }
  for (let i = 0; i < 36; i++) { const a = (i + 0.5) / 36 * TAU, r = COURT.R + 60; M.BlockerYaw(V(Math.cos(a) * r, Math.sin(a) * r, 2400), V(2 * r * Math.tan(Math.PI / 36) + 40, 80, 5400), a * 57.2958 + 90); }
  // ---- the wall about it: lengths that stand and lengths that do not, a tower at every third joint, the gate you come in by to the south
  const N = 24, len = TAU * WR / N, at = (k, r = WR) => { const a = -Math.PI / 2 + k / N * TAU; return [Math.cos(a) * r, Math.sin(a) * r, a * 57.2958 + 90]; };
  const RUIN = { 2: 0.35, 3: 0.75, 4: 0.9, 5: 0.8, 8: 0.5, 9: 0.72, 15: 0.72, 16: 0.45, 19: 0.8, 20: 0.92, 21: 0.72, 22: 0.3 };
  for (let k = 1; k < N; k++) { if (k > 9.5 && k < 14.5) continue; const [x, y, yaw] = at(k), ru = RUIN[k] || 0; put(C.cwall(Math.round(len) + 20, 640, 190, k + 2, ru), x, y, -10, yaw, 1); M.Solid(V(x, y, 300), V(len, 200, 700), false, yaw); if (!ru && k % 2) put(C.wallBanner(190, 470, k % 4 === 1 ? C.CC.cloth : C.CC.teal, k), ...at(k, WR - 118).slice(0, 2), 560, yaw + 90, 1); if (ru > 0.6) { S(rubble(230, k & 1, true), ...at(k + 0.2, WR - 240).slice(0, 2), k * 50); S(rubble(170, 1 - (k & 1), true), ...at(k - 0.25, WR - 200).slice(0, 2), k * 80); } }
  for (const [k, r, H, hat, t] of [[1.5, 290, 1150, 'red', 0.6], [5.5, 270, 700, '', 0], [7.5, 300, 1250, 'teal', 2.2], [9.4, 330, 1500, '-', 0], [14.6, 330, 1380, '-', 0], [16.5, 300, 1250, 'red', 1.4], [18.5, 270, 760, '', 0], [22.5, 290, 1150, 'teal', 2.6]]) { const [x, y] = at(k, WR + 40); put(C.ctower(r, H, Math.round(k * 2), hat, 3.2, 1.1, t, 300), x, y, -20, 0, 1); if (hat === '-') put(C.bareTop(r, Math.round(k)), x, y, H - 20, 0, 1); round(x, y, r * 1.1, H, { z: -40 }); }
  { put(C.archWall(1240, 1020, 320, 560, 640, 5), 0, -WR - 20, -6, 0, 1); M.Solid(V(0, -WR - 40, 700), V(1240, 260, 1500), false); for (const s of [-1, 1]) { put(C.ctower(290, 1300, 5 + s, s > 0 ? 'teal' : 'red', 3.2, 1.1, s > 0 ? 0.4 : 2.7, 300), s * 790, -WR - 30, -20, 0, 1); round(s * 790, -WR - 30, 330, 1400, { z: -40 }); put(C.wallBanner(190, 520, C.CC.cloth, 5 + s), s * 440, -WR + 150, 900, 90, 1); K.king(s > 0 ? 1 : 0, s * 900, -WR + 560, s > 0 ? 160 : 20, 1.3); round(s * 900, -WR + 560, 130, 480); } }
  // ---- the wreck of the keep across the north: what is left of its two sides, its gable, and the heap it has made of the rest
  for (const s of [-1, 1]) { const [x, y] = [s * 1980, WR - 30]; put(C.cwall(1500, 2300, 300, 7 + s, 0.55), x, y, -10, -s * 14, 1); body(x, y, 1500, 340, 1500, -s * 14, { z: -20 }); put(C.cwall(1700, 1900, 280, 11 + s, 0.62), s * 1560, 5000, -10, 90 - s * 6, 1); put(C.ctower(420, 1900, 3 + s, '-', 3, 1, 0, 300), s * 2700, 4150, -20, 0, 1); put(C.bareTop(420, 4 + s), s * 2700, 4150, 1880, 0, 1); round(s * 2700, 4150, 470, 1900, { z: -40 }); put(C.spill(900, 760, 420, 3 + s), s * 1700, WR - 420, -10, s * 20, 1); put(C.spill(520, 460, 190, 6 + s), s * 1000, WR - 520, -8, s * 40, 1); body(s * 1750, WR - 400, 760, 420, 300, s * 10); }
  put(C.cwall(3000, 2500, 280, 21, 0.5), 0, 6350, -10, 0, 1); put(C.archWall(1500, 2200, 260, 700, 1700, 9, false, false), 0, 5900, -10, 0, 1); for (const [x, y, s] of [[-700, 5300, 1.4], [600, 5500, 1.2], [-300, 4700, 1]]) put(C.spill(700, 600, 300, Math.round(x / 100) & 7), x, y, -10, 0, s);
  for (const [i, q] of [[0, [[-1500, 3300, -160], [-1250, 3560, 330], [-1080, 3950, 700], [-1300, 4400, 260], [-1500, 4700, -140]]], [1, [[1700, 3150, -150], [1450, 3450, 300], [1180, 3900, 820], [1300, 4300, 300], [1450, 4700, -150]]], [2, [[-2600, 3000, -120], [-2350, 3250, 190], [-2100, 3480, 160], [-1900, 3600, -120]]]]) { M.Shape('courtroot|' + i, () => { const G = new Geo(); C.greatRoot(G, q.map(([x, y, z]) => [x - q[2][0], y - q[2][1], z]), 130, 70, 31 + i, { S: 12, M: 40, thorns: 12, shelves: 7 }); return G.out(); }, V(q[2][0], q[2][1], 0)); const L = new Line(q, 2); for (let s = 0; s < L.L; s += 130) { const [x, y, , , z] = L.at(s); if (Math.hypot(x, y) > COURT.R || z < -90) continue; M.Solid(V(x, y, z), V(210, 210, 230), false, s); if (z < 240) K.nav(x, y, 170, (u, v) => Math.hypot(u, v) < 160); } }
  // ---- the bastions the crews have: a drum of wall each, level with the court
  for (const [x, y] of COURT.trebs) { const sx = Math.sign(x); put(C.wallBody(1300, 1060, 200, 3), x - sx * 60, y - 680, -1000, 0, 1); put(C.wallBody(1300, 1060, 200, 5), x - sx * 60, y + 680, -1000, 0, 1); put(C.wallBody(1560, 1360, 200, 7), x + sx * 680, y, -1300, 90, 1); put(C.shotPile(), x + sx * 300, y - 330, h(x, y), 20, 1); put(C.pennant(520, 240, sx > 0 ? C.CC.cloth : C.CC.teal, 3), x + sx * 420, y + 380, h(x, y), 30, 1.2); }
  // ---- in the court: braziers that are still lit, fallen stones, and what has seeded in the cracks. It is kept clear: there is a giant in it
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, x = Math.cos(a) * 3360, y = Math.sin(a) * 3360; if (y > 2900) continue; const B = brazier(0); S(B.main, x, y, 0, 1.3); K.glow(B.glow, x, y, 0, 0, 1.3); round(x, y, 56, 200); K.lit(x, y, 240, { r: 1, g: 0.62, b: 0.28 }, 1000); }
  scatter(26, [-3600, -3600, 3600, 3400], 380, (x, y) => { const r = Math.hypot(x, y); return r > 2950 && r < 3620 && K.open(x, y, 90) && !(Math.abs(x) < 700 && y < 0); }, (x, y, i) => { if (i % 3 === 0) S(rubble(120, 1 + i % 2, true), x, y, rr(0, 360)); else if (i % 3 === 1) S(toadstoolCluster(pick([1.4, 2.2, 3]), 0xc8442e, 1 + i % 3), x, y, rr(0, 360)); else S(bush(70, 0x74803e, 0, 1 + i % 3), x, y, rr(0, 360), 1, -8); });
  // ---- out past the wall: the town's roofs down the hill, and the woods over the valley
  { const hats = ['red', 'teal', 'straw', 'moss']; let n = 0; for (let ring = 0; ring < 4; ring++) { const r = 5150 + ring * 620, m = 20 + ring * 4; for (let i = 0; i < m; i++) { const a = (i + 0.5 * (ring % 2)) / m * TAU + 0.05 * Math.sin(i * 3), x = Math.cos(a) * r * (1 + 0.03 * wv(i + ring)), y = Math.sin(a) * r * (1 + 0.03 * wv(i * 3)); if (y > 2600 && Math.abs(x) < 4250) continue; if (WAY.near(x, y).d < 420 || COURT.trebs.some(([u, v]) => Math.hypot(x - u, y - v) < 1000) || wv(i * 5 + ring * 11) < 0.14) continue; const q = 170 + 90 * wv(i * 7 + ring); put(C.ctower(Math.round(q / 20) * 20, 360 + 40 * (n % 5), 1 + n % 11, hats[n++ % 4], 2.7, 0.9, Math.round(wv(i) * 12) / 2, 300), x, y, Math.min(h(x, y), h(x + 170, y), h(x - 170, y), h(x, y + 170), h(x, y - 170)) - 12, 0, 1.15); } } }
  { const t = [farTree(1500, 1, 0x5a7038, 1), farTree(1400, 1, 0x6a7c3c, 2), farTree(1400, 0, 0x7c8a44, 2), farTree(1300, 1, 0x4e6634, 3)]; scatter(240, [-10200, -10200, 10200, 10200], 330, (x, y) => { const r = Math.hypot(x, y); return r > 7700 && r < 10300 && WAY.near(x, y).d > 400; }, (x, y) => S(pick(t), x, y, rr(0, 360), rr(0.8, 1.35), -30)); }
  const spots = { spawn: [0, -3150], yaw: Math.PI, exit: [0, -3050], textYaw: 90, box: [620, -3150], bench: [-620, -3150], benchYaw: 90, chest: [620, -3150], chestYaw: 90, ammo: [-420, -3300], ammoYaw: 60, ammoMore: [[-3330, 420, 0], [3330, 420, 180]], press: [420, -3300], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: [[0, 0, 4300]], turf: { flowers: 0.01, tall: 20 } };
}
import { Geo } from './propkit.js';
void R; void clamp; void rock; void deadTree;
