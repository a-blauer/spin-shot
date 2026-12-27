// (NOTES 458) Chapter 2, the third of it: Highbough, the rangers' village. From the hill past Reedwick a bridge goes out into the tops of
// the trees, and there the village hangs: four great decks slung from the trunks by ropes, one after the other, up to the great oak itself.
// The Blight is eating the ropes. What happens to the decks, and to whoever is on them, is rules_bough.js; this is where everything is.
//
// Local frame: x east, y north, z up. The hill's edge and the first deck are at about 760, the oak's ledge at 1060; under it all, the
// floor of the wood at -1700, in the mist.
//
// (NOTES 462) The decks were 35 metres by 25, and there was nowhere to run on them. They are 64 by 47 now. X and Y say where a place of
// the first drawing is: within five metres of a rim nothing has moved from it, and the middle has been let out. What stands in the
// middle (IN) is given where it is.
import { V, R } from './mapkit.js';
import { Terrain, Line, hills, nz, sst, lerp } from './terrain.js';
import { terraKit } from './terrakit.js';
import { Slab, Decks, gon, quad } from './decks.js';
import * as W from './props_wild.js';
import * as B from './props_bough.js';
import { toadstoolCluster } from './village_shapes.js';
import * as THREE from 'three';

const KX = 2.3; export const X = (x) => { const a = Math.abs(x); return Math.round(Math.sign(x) * (a <= 1100 ? a * KX : 1100 * KX + a - 1100)); };
const YK = [[-9200, -14500], [-7020, -10950], [-5950, -9880], [-5390, -9320], [-4010, -5760], [-3450, -5200], [-2800, -4440], [-2240, -3880], [-910, -320], [-350, 240], [300, 1000], [860, 1560], [2190, 5120], [2750, 5680], [3400, 6440], [3960, 7000], [5090, 10340], [5650, 10900], [6090, 11370], [6180, 11460], [8300, 15240]];
export const Y = (y) => { let i = 0; while (i < YK.length - 2 && YK[i + 1][0] < y) i++; const [a, A] = YK[i], [b, B2] = YK[i + 1]; return Math.round(A + (y - a) * (B2 - A) / (b - a)); };
export const FLOOR = -1700, EDGE = -10820, LEDGE = { y: 11370, z: 1060 }, OAKY = 16520, HILL = 760, DOORY = OAKY + B.oakFace(0, 300);
// the trees that hold it up: x, y, thickness, seed, what has got at them
export const TREES = [[-2230, -5450, 340, 1, 'oak'], [2200, -4700, 330, 2, 'oak'], [-2090, -3120, 300, 3, 'oak'], [700, -3125, 272, 4, 'oak'], [-2490, -1550, 345, 5, 'wither'], [2010, -1600, 345, 6, 'bloom'], [-60, -25, 270, 7, 'oak'], [2360, 1500, 345, 8, 'bloom'], [-2260, 1500, 350, 9, 'wither'], [960, 3075, 272, 10, 'bloom'], [-1400, 3075, 270, 11, 'wither'], [2270, 4540, 350, 12, 'bloom'], [-2270, 4560, 350, 13, 'wither']].map(([x, y, r, sd, k]) => (Math.abs(x) > 1900 ? [X(x) + Math.sign(x) * 280, Y(y), Math.round(r * 1.32), sd, k] : [X(x), Y(y), Math.round(r * 1.06), sd, k]));
// the bridges: from [x, y, z] on the way in to [x, y, z] where they are hinged, on the rim of the next; how wide; which deck they hang from (4: the oak)
export const BRIDGES = [
  { a: [0, -10950, 768], b: [0, -9880, 760], w: 900, to: 0 }, { a: [-900, -5200, 760], b: [-1350, -4440, 700], w: 900, to: 1 },
  { a: [1250, 240, 700], b: [1700, 1000, 860], w: 860, to: 2 }, { a: [-2250, 240, 700], b: [-1700, 1000, 860], w: 640, to: 2 },
  { a: [-500, 5680, 860], b: [-500, 6440, 960], w: 900, to: 3 }, { a: [0, 10900, 960], b: [0, 11460, 1060], w: 960, to: 4 }];
// the decks. ropes: where on the rim, to which tree, how far up it. arch: over the bridge that comes in
export const DECKS = [
  { name: 'The Landing', z: 760, sick: 0.12, P: [[-1250, -5950], [1350, -5950], [1750, -5550], [1750, -3950], [1250, -3450], [-1330, -3450], [-1750, -3870], [-1750, -5450]],
    ropes: [[-1690, -5200, 0, 1250], [-1000, -5900, 0, 1500], [1100, -5900, 1, 1500], [1690, -5080, 1, 1200], [1690, -4320, 1, 1380], [1080, -3500, 3, 1250], [300, -3500, 3, 1400], [-1180, -3500, 2, 1250]] },
  { name: 'The Lanes', z: 700, sick: 0.3, P: [[-1550, -2800], [1050, -2800], [1600, -2250], [1600, -830], [1120, -350], [-1650, -350], [-2050, -800], [-2050, -2300]],
    ropes: [[-1400, -2750, 2, 1300], [330, -2750, 3, 1250], [990, -2750, 3, 1400], [1550, -2060, 5, 1200], [1550, -1080, 5, 1400], [100, -400, 6, 1300], [-330, -400, 6, 1450], [-2000, -1080, 4, 1250], [-2000, -2060, 4, 1450]] },
  { name: 'The Roost', z: 860, sick: 0.44, P: [[-1150, 300], [1450, 300], [1950, 850], [1950, 2150], [1350, 2750], [-1250, 2750], [-1850, 2200], [-1850, 900]],
    ropes: [[-310, 350, 6, 1250], [230, 350, 6, 1400], [1900, 1030, 7, 1250], [1900, 1990, 7, 1450], [1260, 2700, 9, 1300], [560, 2700, 9, 1400], [-1130, 2700, 10, 1300], [-1800, 1980, 8, 1250], [-1800, 1040, 8, 1450]] },
  { name: 'The High Yard', z: 960, sick: 0.58, P: [[-1350, 3400], [1350, 3400], [1850, 3850], [1850, 5200], [1400, 5650], [-1400, 5650], [-1850, 5200], [-1850, 3850]],
    ropes: [[1230, 3450, 9, 1250], [600, 3450, 9, 1400], [-1230, 3450, 10, 1250], [1800, 4080, 11, 1250], [1800, 5010, 11, 1450], [-1800, 4080, 12, 1250], [-1800, 5010, 12, 1450]] }].map((D) => ({ ...D, P: D.P.map(([x, y]) => [X(x), Y(y)]), ropes: D.ropes.map(([x, y, t, up]) => [X(x), Y(y), t, up]) }));
// the lines: from a post on one deck to a post on the next
export const LINES = [{ from: 0, a: [1390, -3760], b: [1060, -2200] }, { from: 1, a: [-1510, -470], b: [-1420, 1230] }, { from: 1, a: [1010, -460], b: [1690, 1180] }, { from: 2, a: [1520, 2460], b: [1370, 3980] }, { from: 2, a: [-880, 2630], b: [-900, 4000] }, { from: 3, a: [-1180, 5510], b: [-1000, 6620] }].map((q) => ({ from: q.from, a: [X(q.a[0]), Y(q.a[1])], b: [X(q.b[0]), Y(q.b[1])] }));
export const pol = (x, y, d, a) => [x + Math.cos(a / 57.2958) * d, y + Math.sin(a / 57.2958) * d];
// where the owls sit: deck, x, y, way they face (degrees)
export const PERCH = [[0, -1610, -4560, 0], [0, 1610, -4700, 180], [1, 1460, -1570, 180], [1, -1910, -1570, 0], [2, 1810, 1510, 180], [2, 300, 2620, -90], [2, -1710, 1510, 0], [3, 1710, 4550, 180], [3, -1710, 4550, 0], [-1, -900, -7550, 30], [4, 1250, 6830, 200]].map(([d, x, y, a]) => [d, X(x), Y(y), a]);

// ---- what is built on each: [kind, x, y, turn, size, seed]. Houses stand on the rim itself, half out over the drop
const ON = [
  [['owl', 1550, -5750, 135, 240, 0], ['look', -1500, -3700, 0, 0, 0], ['acorn', -1500, -5700, 45, 180, 1], ['crate', 1620, -3990, 20, 0, 0], ['crate', -640, -5850, 0, 0, 1], ['trough', 640, -5885, 0, 0, 0], ['trough', -1685, -4100, 90, 0, 1], ['banner', -470, -5690, -90, 0, 0], ['banner', 470, -5690, -90, 0, 0]],
  [['owl', -1800, -2550, 45, 240, 1], ['acorn', -1850, -575, -45, 180, 0], ['acorn', 1325, -2525, 135, 175, 2], ['owl', 1360, -590, 225, 215, 2], ['wash', -650, -440, 0, 420, 1], ['trough', 660, -2735, 0, 0, 1], ['trough', 1530, -1320, 90, 0, 0], ['crate', -200, -2690, 30, 0, 1]],
  [['cote', -1500, 600, 45, 250, 0], ['acorn', -1560, 2480, -45, 180, 1], ['owl', 1700, 575, 140, 225, 0], ['trough', 1885, 1270, 90, 0, 1], ['crate', 860, 2660, 0, 0, 0], ['crate', 420, 400, 20, 0, 0]],
  [['owl', -1600, 3625, 45, 265, 2], ['acorn', 1600, 3625, 135, 180, 2], ['target', 1755, 4290, 180, 1.35, 0], ['target', 1755, 4810, 180, 1.35, 1], ['target', 1620, 5420, 225, 1.35, 2], ['rack', -1770, 4290, 0, 0, 0], ['rack', -1620, 5420, -45, 0, 0], ['crate', 560, 5560, 10, 0, 0], ['crate', -640, 5570, 60, 0, 1], ['banner', -650, 3600, -90, 0, 1], ['banner', 130, 3600, -90, 0, 1]]].map((L) => L.map(([k, x, y, a, z, sd]) => [k, X(x), Y(y), a, k === 'owl' || k === 'acorn' || k === 'cote' ? Math.round(z * 1.25 / 5) * 5 : k === 'wash' ? 620 : z, sd]));
// and what stands out in the middle of each: something to go round, with ten metres and more between one and the next
const IN = [
  [['owl', 1500, -8250, 205, 300, 1], ['acorn', -1700, -6950, -35, 230, 2], ['look', -1450, -8500, 0, 0, 1], ['crate', 330, -6700, 15, 0, 1], ['crate', 580, -6500, 50, 0, 0], ['crate', -560, -8600, 70, 0, 0], ['trough', 820, -6240, 0, 0, 1], ['lamp', 120, -8560, 0, 0, 0], ['lamp', 2050, -6700, 180, 0, 1]],
  [['owl', 1300, -3050, 160, 300, 0], ['acorn', -350, -2650, 60, 230, 1], ['owl', -2050, -1900, -20, 290, 2], ['acorn', 950, -1250, 250, 230, 0], ['acorn', -900, -700, 100, 225, 2], ['crate', -1650, -3350, 20, 0, 1], ['crate', 2250, -1800, 75, 0, 0], ['lamp', 400, -2050, 90, 0, 2], ['lamp', -1300, -1250, 0, 0, 0], ['lamp', 2150, -650, 180, 0, 1]],
  [['cote', 300, 3350, 215, 380, 0], ['acorn', -1750, 2450, 30, 230, 1], ['owl', -1500, 4400, -60, 285, 2], ['crate', 1750, 4350, 10, 0, 0], ['crate', 1960, 4120, 55, 0, 1], ['crate', 1500, 2150, 30, 0, 0], ['lamp', -1950, 3450, 180, 0, 0], ['lamp', 1600, 3200, 0, 0, 1], ['lamp', -200, 4900, -90, 0, 2]],
  [['owl', -1450, 9000, 15, 300, 0], ['acorn', 350, 9850, 250, 225, 1], ['look', 1750, 9650, 0, 0, 2], ['rack', 700, 8050, 90, 0, 0], ['rack', 1250, 8050, 90, 0, 0], ['crate', -650, 7650, 10, 0, 1], ['crate', 1700, 7350, 40, 0, 0], ['lamp', -320, 9700, 0, 0, 0], ['lamp', 1650, 8700, 180, 0, 1], ['lamp', -2250, 7700, 0, 0, 2]]];
// the Sisters' work along the rims: deck, x, y, turn, width, seed; b Bloom's, w Wither's
const GROWN = [[0, 'b', 1738, -4700, -90, 460, 1], [0, 'w', -1738, -4560, 90, 460, 1], [1, 'b', 1588, -1570, -90, 700, 2], [1, 'w', -2038, -1570, 90, 700, 2], [1, 'b', 1180, -410, -45, 300, 3], [2, 'b', 1938, 1510, -90, 860, 4], [2, 'b', 1790, 2310, -45, 420, 5], [2, 'w', -1838, 1510, 90, 860, 4], [3, 'b', 1838, 4550, -90, 900, 7], [3, 'b', 1500, 5550, -45, 340, 9], [3, 'w', -1838, 4550, 90, 900, 6], [3, 'w', -1500, 5550, 45, 340, 7]].map(([d, k, x, y, a, w, sd]) => [d, k, X(x), Y(y), a, Math.round(w * 1.4), sd]);
// where the painted rounds are, one to a deck, and how big
const ROUND = [[0, -7560, 1], [-500, -1700, 0.76], [-880, 3400, 0.84], [-40, 8640, 0.92]];
const WARM = { r: 1, g: 0.7, b: 0.36 };

// the edges of a deck that are railed: all but where a bridge or a line comes to it
export function railsOf(i) {
  const D = DECKS[i], gaps = BRIDGES.flatMap((q) => [[q.a[0], q.a[1], q.w / 2 + 34], [q.b[0], q.b[1], q.w / 2 + 34]]).concat(ON[i].filter(([k]) => k === 'owl' || k === 'acorn' || k === 'cote').map(([, x, y, , s]) => [x, y, s * 1.02])), out = [];
  D.P.forEach((A, k) => { const C = D.P[(k + 1) % D.P.length], dx = C[0] - A[0], dy = C[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; let cuts = []; for (const [gx, gy, r] of gaps) { const s = (gx - A[0]) * ux + (gy - A[1]) * uy, d = Math.abs(-(gx - A[0]) * uy + (gy - A[1]) * ux); if (d < 60 && s > -r && s < L + r) cuts.push([s - r, s + r]); } cuts.sort((a, b) => a[0] - b[0]); let s0 = 0; const put = (a, b) => { if (b - a > 90) out.push([A[0] + ux * a, A[1] + uy * a, A[0] + ux * b, A[1] + uy * b].map(Math.round)); }; for (const [a, b] of cuts) { put(s0, a); s0 = Math.max(s0, b); } put(s0, L); });
  return out;
}
const inset = (D, x, y, d) => { const cx = D.P.reduce((s, p) => s + p[0], 0) / D.P.length, cy = D.P.reduce((s, p) => s + p[1], 0) / D.P.length, L = Math.hypot(cx - x, cy - y) || 1; return [x + (cx - x) / L * d, y + (cy - y) / L * d]; };
// everything a deck is and carries, as pieces in the level's frame (z above the deck): { solid, glow, lamps, bodies }
export function furnish(i) {
  const D = DECKS[i], S = [], Gw = [], lamps = [], bodies = [], yawTo = (x, y, a, b) => Math.atan2(b - y, a - x) * 57.2958, put = (p, x, y, z = 0, yaw = 0, s = 1) => S.push([p, x, y, z, yaw, s]), glow = (p, x, y, z = 0, yaw = 0, s = 1) => Gw.push([p, x, y, z, yaw, s]), lamp = (x, y, z, size = 40, c = WARM) => lamps.push([x, y, z, size, c]);
  const mx = D.P.reduce((s, p) => s + p[0], 0) / D.P.length, my = D.P.reduce((s, p) => s + p[1], 0) / D.P.length;
  put(B.deckTop(i, D.P.map(([x, y]) => [x - mx, y - my]), i + 1, D.sick), mx, my); { const R0 = railsOf(i); put(B.rails(i, R0.map(([a, b, c, d]) => [a - mx, b - my, c - mx, d - my])), mx, my); }
  { const [x, y, q] = ROUND[i]; put(B.deckPaint(i), x, y, 0, [0, 0, 0, 0][i], q); }
  for (const [x, y] of D.ropes) { const [u, v] = inset(D, x, y, 34); put(B.owlPost(300), u, v, 0, yawTo(u, v, mx, my)); bodies.push([gon(u, v, 30, 6), 330]); }
  for (const [k, x, y, a, s, sd] of ON[i].concat(IN[i])) { const [fx, fy] = pol(x, y, s * 1.05, a), rim = ON[i].some((q) => q[1] === x && q[2] === y);
    if (rim && (k === 'owl' || k === 'acorn' || k === 'cote')) put(B.bay(Math.round((s + 64) / 10) * 10), x, y, -5, a);
    if (k === 'owl') { put(B.owlHouse(s, sd), x, y, 0, a); glow(B.owlHouseGlow(s), x, y, 0, a); bodies.push([gon(x, y, s * 1.03, 12), s * 2.4]); const [lx, ly] = pol(x, y, s * 1.5, a); lamp(lx, ly, s * 1.5, 60); }
    else if (k === 'acorn') { put(B.acornHouse(s, sd), x, y, 0, a); glow(B.acornGlow(s), x, y, 0, a); bodies.push([gon(x, y, s * 1.02, 12), s * 2.3]); lamp(fx, fy, s * 1.1, 40); }
    else if (k === 'cote') { const H = s > 330 ? 1180 : 860; put(B.owlery(s, H), x, y, 0, a); glow(B.owleryGlow(s, H), x, y, 0, a); bodies.push([gon(x, y, s * 1.05, 14), H + 290]); lamp(x + s * 1.3, y + 60, 420, 50); }
    else if (k === 'look') { put(B.lookout(820, sd), x, y); bodies.push([gon(x, y, 46, 8), 800]); }
    else if (k === 'lamp') { const [lx, ly] = pol(x, y, 75, a); put(B.lampArm(330), x, y, 0, a); put(B.lantern(1, sd), lx, ly, 326); glow(B.lanternGlow(1, sd), lx, ly, 326); lamp(lx, ly, 250, 62); bodies.push([gon(x, y, 15, 6), 330]); }
    else if (k === 'crate') { put(B.crates(sd), x, y, 0, a); bodies.push([quad(x + (sd % 2 ? 30 : 0), y, sd % 2 ? 190 : 170, 150, a), 110]); }
    else if (k === 'trough') { put(B.trough(sd), x, y, 0, a); bodies.push([quad(x, y, 196, 70, a), 84]); }
    else if (k === 'banner') { put(B.banner(sd), x, y, 0, a); bodies.push([gon(x, y, 14, 5), 420]); }
    else if (k === 'wash') { put(B.washing(s, sd), x, y, 0, a); for (const e of [-1, 1]) { const [u, v] = pol(x, y, e * s / 2, a); bodies.push([gon(u, v, 14, 5), 240]); } }
    else if (k === 'target') { put(B.target(s, sd), x, y, 0, a); bodies.push([quad(x, y, 60, 170, a), 250]); }
    else if (k === 'rack') { put(B.bowRack(), x, y, 0, a); bodies.push([quad(x, y, 70, 290, a), 170]); } }
  for (const [d, k, x, y, a, w, sd] of GROWN) if (d === i) put(k === 'b' ? B.bloomDrift(w, sd) : B.witherClaw(w, sd), x, y, 0, a);
  for (const [d, x, y, a] of PERCH) if (d === i) { put(B.perch(430), x, y, 0, a + 90); bodies.push([gon(x, y, 30, 6), 430]); }
  // the arch a bridge is let down from, and the winch by it
  BRIDGES.forEach((q, n) => { if (q.to !== i) return; const a = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]), ux = Math.cos(a), uy = Math.sin(a), x = q.b[0] + ux * 175, y = q.b[1] + uy * 175, yaw = a * 57.2958 - 90, w = q.w + 70; put(B.owlArch(w, 640), x, y, 0, yaw); for (const e of [-1, 1]) { const k = e * (w / 2 + 44); bodies.push([gon(x + uy * k, y - ux * k, 48, 8), 660]); const [lx, ly] = [x + uy * e * (w / 2 - 76), y - ux * e * (w / 2 - 76)]; put(B.lantern(1.15, n), lx, ly, 622); glow(B.lanternGlow(1.15, n), lx, ly, 622); lamp(lx, ly, 530, 70); } const e = i === 2 && n === 3 ? 1 : -1, [wx, wy] = [x - uy * e * (w / 2 + 260) + ux * 40, y + ux * e * (w / 2 + 260) + uy * 40]; put(B.windlass(), wx, wy, 0, yaw); bodies.push([quad(wx, wy, 250, 200, yaw), 150]); });
  // lamps along the rail
  const E = railsOf(i); let n = i; for (const [ax, ay, bx, by] of E) { const L = Math.hypot(bx - ax, by - ay), k = Math.max(1, Math.round(L / 880)); for (let j = 0; j < k; j++) { const t = (j + 0.5) / k, x = lerp(ax, bx, t), y = lerp(ay, by, t), [u, v] = inset(D, x, y, 22); if (bodies.some(([P]) => Math.hypot(P[0][0] - u, P[0][1] - v) < 190)) continue; const yaw = yawTo(u, v, mx, my), [lx, ly] = pol(u, v, 75, yaw); put(B.lampArm(330), u, v, 0, yaw); put(B.lantern(0.9, n), lx, ly, 326); glow(B.lanternGlow(0.9, n), lx, ly, 326); lamp(lx, ly, 250, 56); n++; } }
  // strings of little lamps over it, from post to post
  const Q = D.ropes.map(([x, y]) => inset(D, x, y, 34)), tall = ON[i].concat(IN[i]).filter(([k]) => k === 'owl' || k === 'acorn' || k === 'cote' || k === 'look').map(([k, x, y, , s]) => [x, y, k === 'look' ? 190 : s * 1.25 + 40]), clear = (a, b) => { const [x0, y0] = Q[a], [x1, y1] = Q[b], dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy; return tall.every(([x, y, r]) => { const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2)); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) > r; }); }, runs = [], mid = ([a, b]) => [(Q[a][0] + Q[b][0]) / 2, (Q[a][1] + Q[b][1]) / 2];
  // the ones that go clear of every roof, and lie furthest from one another
  { const all = []; for (let a = 0; a < Q.length; a++) for (let b = a + 1; b < Q.length; b++) { const L = Math.hypot(Q[a][0] - Q[b][0], Q[a][1] - Q[b][1]), [ux, uy] = mid([a, b]); if (L > 2300 && Math.abs(ux - mx) < 2600 && Math.abs(uy - my) < 1900 && clear(a, b)) all.push([a, b]); } while (all.length && runs.length < 4) { let bk = 0, bs = -1; all.forEach((q, k) => { const [x, y] = mid(q), d = runs.length ? Math.min(...runs.map((r) => Math.hypot(mid(r)[0] - x, mid(r)[1] - y))) : 1e4 - Math.hypot(x - mx, y - my); if (d > bs) { bs = d; bk = k; } }); if (bs < 420) break; runs.push(all.splice(bk, 1)[0]); } }
  for (const [a, b] of runs) { const [x0, y0] = Q[a], [x1, y1] = Q[b], L = Math.round(Math.hypot(x1 - x0, y1 - y0)), yaw = yawTo(x0, y0, x1, y1); put(B.lampLine(L, 0, 150), x0, y0, 640, yaw); glow(B.lampLineGlow(L, 0, 150), x0, y0, 640, yaw); for (const t of [0.3, 0.7]) lamp(lerp(x0, x1, t), lerp(y0, y1, t), 500, 60); for (const [x, y] of [[x0, y0], [x1, y1]]) put(['bmast', B.mast], x, y, 0, 0); }
  return { solid: S, glow: Gw, lamps, bodies, mx, my };
}

// ---------------------------------------------------------------- the ground there is
const edgeAt = (x) => EDGE - 60 * sst(560, 1200, Math.abs(x)) + 120 * nz(x, 0, 760, 3) * sst(560, 1400, Math.abs(x)) - 240 * sst(1900, 3500, Math.abs(x));
const ledgeIn = (x, y) => { const w = 3520 + 170 * nz(0, y, 900, 5) - 850 * sst(Y(6900), Y(6100), y), s = LEDGE.y + 40 * sst(560, 1300, Math.abs(x)) + 90 * nz(x, 0, 700, 8) * sst(560, 1400, Math.abs(x)) + 380 * sst(1800, 3200, Math.abs(x)); return Math.min(w - Math.abs(x), y - s); };
export const land = (x, y) => (y < edgeAt(x) - 70 && Math.abs(x) < 3500) || (ledgeIn(x, y) > 80 && y < 15000 && Math.hypot(x, y - OAKY) > 2260);
// the edge of the ledge, where it can be climbed: short lengths of it, [ax, ay, bx, by]
export const ledgeRim = () => { const L = [], find = (f, a, b) => { for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (f(m) > 40) b = m; else a = m; } return (a + b) / 2; }; for (const s of [-1, 1]) { let p = null; for (let x = 620; x <= 2700; x += 208) { const q = [s * x, find((y) => ledgeIn(s * x, y), LEDGE.y - 500, LEDGE.y + 1400)]; if (p) L.push([...p, ...q]); p = q; } p = null; for (let y = 12500; y <= 14100; y += 200) { const q = [s * find((x) => ledgeIn(s * x, y), 4400, 1600), y]; if (p) L.push([...p, ...q]); p = q; } } return L.map((e) => e.map(Math.round)); };
const LANE = new Line([[0, -10800], [60, -9600], [0, -8700], [-60, -7850], [0, -7200], [0, -6800]].map(([x, y]) => [x, Y(y)]), 3);
function height(x, y) {
  let z = FLOOR + hills(x, y, 1500, 5) * 120 + 26 * nz(x, y, 420, 9);
  { const k = 1 - sst(0, 300, y - edgeAt(x)); if (k > 0) { const d = LANE.near(x, y).d, side = sst(2650, 3750, Math.abs(x) + 160 * nz(x, y, 900, 4)); z = lerp(z, HILL + 330 * sst(Y(-7110), Y(-8750), y) + hills(x, y, 900, 11) * 50 * sst(260, 800, d) + side * 1300 + sst(Y(-9000), Y(-10800), y) * 420, k); } }
  { const e = ledgeIn(x, y), k = sst(-260, 0, e); if (k > 0) z = lerp(z, LEDGE.z + 14 * nz(x, y, 420, 7) * sst(80, 400, e) + 90 * sst(1900, 3300, Math.abs(x)) * sst(Y(6300), Y(7300), y), k); }
  return z;
}
function paint(P) {
  const T = P.T; P.all(0x2e3c34); P.blots(700, 160, 620, [0x26342e, 0x364638, 0x3c4a34, 0x2a3834], 0.6);
  const hill = (x, y) => y < Y(-6700); P.blots(900, 120, 420, [0x4a5e34, 0x54693a, 0x425430, 0x5c6c3e], 0.8, hill, [-T.X, -T.Y, T.X, Y(-6600)]); P.blots(460, 30, 160, [0x67783f, 0x3c4c2c, 0x6a6244], 0.6, hill, [-4700, -T.Y, 4700, Y(-6700)]);
  P.road(LANE, 340, { bed: 0x7c6444, dark: 0x5c4830, pale: 0x968058, verge: 0x5e6c3a, stone: 0x8e8a7c, ruts: false }); P.setts(LANE, 330, { cols: [0x8a7a5e, 0x7c6e54, 0x988868, 0x82745a], grit: 0x54452f, row: 70, stone: 104, from: LANE.near(0, Y(-7330)).s });
  // the ledge: moss on old bark, in rings about the door
  const box = [-4300, 11000, 4300, 17200]; P.blots(560, 200, 520, [0x5c6a38, 0x4e5e34, 0x6a5c40], 0.9, null, box); P.blots(900, 60, 240, [0x74843f, 0x66763a, 0x5a4c36, 0x6e5e44], 0.6, null, box); for (let i = 0; i < 11; i++) P.stroke(new Line([[-3900, 14250 - i * 280], [-1950, 12600 - i * 215], [0, 12150 - i * 185], [1950, 12600 - i * 215], [3900, 14250 - i * 280]], 3), 22 + 9 * (i % 3), 0x4a3c2a, 0.45, { rag: 0.8 });
  P.blots(140, 40, 150, [0xb87088, 0xd08aa0], 0.35, null, [900, 11500, 3600, 14500]); P.blots(140, 40, 170, [0x6c665e, 0x5a5550], 0.5, null, [-3600, 11500, -900, 14500]);
  P.stroke(new Line([[0, 11370], [0, 12600], [0, 14700]], 2), 620, 0x7a6244, 0.7, { rag: 0.35 }); P.stroke(new Line([[0, 11370], [0, 12600], [0, 14700]], 2), 280, 0x927a54, 0.6, { rag: 0.6 });
}
export function buildBough(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 3600, height, paint, stones: true, rock: 0x6a5440, rock2: 0x4a3a2c, px: 9.4, pads: [[0, 13050, 2500, 1500, 0, LEDGE.z, 700], [0, -11000, 1100, 330, 0, HILL, 300], [0, 11520, 1200, 200, 0, LEDGE.z, 200]] }); GM.zones[O.zone].terrain = T; T.land = land; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 911), { S, put, round, scatter, rr, pick, h, glow, lit } = K, sc = (x, y, z) => V(x, y, z); void sc;
  // ---- the floors, and what stands on them
  const Q = new Decks(T, GM); DECKS.forEach((D, i) => { D.slab = null; const s = Q.add(new Slab(T, D.P, D.z, 60, { floor: true, name: 'deck' + i })); s.deck = i; });
  BRIDGES.forEach((q, i) => { const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), ux = (q.b[0] - q.a[0]) / L, uy = (q.b[1] - q.a[1]) / L, e = 46, X = (q.a[0] + q.b[0]) / 2, Y = (q.a[1] + q.b[1]) / 2, m = (q.b[2] - q.a[2]) / L, s = Q.add(new Slab(T, quad(X, Y, q.w, L + 2 * e, Math.atan2(uy, ux) * 57.2958 - 90), (q.a[2] + q.b[2]) / 2, 50, { floor: true, on: i === 0, slope: [m * ux, m * uy], name: 'bridge' + i })); s.bridge = i; s.way = new Slab(T, quad(X, Y, q.w - 44, L + 190, Math.atan2(uy, ux) * 57.2958 - 90), 0); });
  DECKS.forEach((D, i) => { const F = (D.F = furnish(i)); D.bodies = F.bodies.map(([P, hh]) => Q.add(Object.assign(new Slab(T, P, D.z + hh, hh + 20, { name: 'body' }), { on0: i }))); });
  Q.grid(land);
  // ---- the trees
  const far = [1, 2, 3].map((i) => B.boughTrunk(330, i, i === 3 ? 'wither' : 'oak', 1, -2450, 4200)), farC = [B.boughCrown(1250, 1, 'far', 1), B.boughCrown(1500, 2, 'far', 1), B.boughCrown(1100, 3, 'leaf', 1)];
  TREES.forEach(([x, y, r, sd, k], i) => { const q = r / 345, big = Math.max(1, q); put(B.boughTrunk(345, 1 + (sd * 2) % 3, k, 0, -3340), x, y, 700, sd * 47, q); round(x, y, r * 0.98, 5600, { z: FLOOR, walk: true }); if (k !== 'wither') put(B.boughCrown(1300, 1 + i % 2, k === 'bloom' ? 'bloom' : 'leaf'), x * 1.08, y, 700 + 3450 * q + 120 * (i % 3), sd * 80, (0.95 + 0.05 * (i % 4)) * big); });
  // boughs: from which tree, how far up, which way, how long, how thick, what is on it
  const LIMBS = [[0, 1900, 170, 1500, 110, 'leaf'], [0, 2500, 60, 1300, 95, 'leaf'], [1, 1950, 20, 1500, 110, 'leaf'], [1, 2600, 130, 1200, 90, 'leaf'], [2, 1850, 190, 1400, 100, 'leaf'], [2, 2550, 75, 1200, 90, 'leaf'], [3, 2350, 300, 1200, 90, 'leaf'], [3, 2800, 100, 1100, 80, 'leaf'], [4, 1700, 175, 1500, 105, 'bare'], [4, 2350, 60, 1300, 90, 'bare'], [4, 2700, -60, 1200, 80, 'bare'], [5, 1850, 5, 1500, 110, 'bloom'], [5, 2450, 120, 1200, 90, 'bloom'], [6, 2500, 200, 1100, 85, 'leaf'], [6, 2900, 20, 1100, 80, 'leaf'], [7, 1850, -10, 1500, 110, 'bloom'], [7, 2450, 130, 1200, 90, 'bloom'], [8, 1750, 185, 1500, 105, 'bare'], [8, 2400, 70, 1300, 90, 'bare'], [9, 2500, 30, 1200, 90, 'bloom'], [10, 2350, 150, 1200, 85, 'bare'], [11, 1900, 10, 1500, 110, 'bloom'], [11, 2500, 150, 1100, 85, 'bloom'], [12, 1750, 170, 1500, 105, 'bare'], [12, 2350, 40, 1200, 85, 'bare']];
  LIMBS.forEach(([t, z, a, L, r, k], i) => { const [x, y, tr] = TREES[t], q = tr * 0.55, sk = L / 1300, sd = 1 + i % 2; void r; const [u, v] = pol(x, y, q, a); put(B.boughLimb(k + sd, [[0, 0, 0], [520, 0, 210], [940, sd > 1 ? 90 : -90, 260], [1300, 0, 390]], 100, sd * 3 + (k === 'leaf' ? 0 : k === 'bloom' ? 1 : 2), k, { R: 330 }), u, v, 760 + z, a, sk); });
  // where the ropes are made fast
  for (const D of DECKS) for (const [x, y, t, up] of D.ropes) { void x; void y; const [tx, ty, r] = TREES[t]; const zz = D.z + up; if (!(D.wr = D.wr || new Set()).has(t)) { D.wr.add(t); put(B.boughWrap(), tx, ty, zz, t * 40, B.boughR(r, up) / B.WRAP); } }
  // the wood goes on: trunks out into the haze on both sides, and behind. On the nearer of them lamps go up and round, on brackets
  { let n = 0; for (let i = 0; i < 88; i++) { const s = i % 2 ? 1 : -1, y = -11600 + 30600 * ((i * 0.618) % 1), x = s * (5350 + 4300 * ((i * 0.381 + 0.2) % 1) ** 1.3); if (y > 13200 && Math.abs(x) < 6600) continue; const sk = 0.8 + 0.5 * ((i * 0.77) % 1), z0 = -1960 + 2450 * sk; put(far[n % 3], x, y, z0, i * 71, sk); if (n % 3 !== 2) put(farC[n % 2], x + 120, y, z0 + 3600 * sk, i * 50, sk);
    if (Math.abs(x) < 7000 && y < 14600 && n % 3 !== 2) for (let k = 0; k < 4; k++) { const a = (s > 0 ? 180 : 0) - 66 + 44 * k + 20 * ((i * 0.3) % 1), z = 420 + 360 * k + 300 * ((i * 0.43) % 1), r = B.boughR(330, (z - z0) / sk) * sk * 0.97, [u, v] = pol(x, y, r, a), [lx, ly] = pol(x, y, r + 92, a); put(B.lampHook(), u, v, z, a); put(B.lantern(1.5, k), lx, ly, z - 4); glow(B.lanternGlow(1.5, k), lx, ly, z - 4); } n++; } }
  // the tops of lesser trees, standing up out of the mist a long way down
  for (let i = 0; i < 64; i++) { const x = -6900 + 13800 * ((i * 0.618) % 1), y = -10200 + 21800 * ((i * 0.381 + 0.13) % 1), sk = 0.42 + 0.34 * ((i * 0.77) % 1), z = -820 - 420 * ((i * 0.53) % 1); put(farC[i % 3], x, y, z, i * 77, sk); put(B.boughTrunk(330, 1 + i % 2, 'oak', 1, -2450, 4200), x, y, z - 900, i * 31, 0.2); }
  // ---- houses up the trunks: which tree, which way from it, how high, kind, size, seed. Out of the way of the decks
  const UP = [[0, 200, 420, 'o', 190, 1], [0, 160, 1240, 'a', 155, 0], [1, -20, 520, 'a', 155, 1], [1, 30, 1300, 'o', 190, 2], [2, 180, 620, 'o', 190, 0], [2, 210, -420, 'a', 155, 2], [4, 185, 560, 'a', 155, 1], [4, 160, 1300, 'o', 190, 0], [5, 0, 620, 'o', 190, 2], [5, -30, -380, 'a', 155, 0], [7, 5, 520, 'o', 190, 1], [7, 40, 1280, 'a', 155, 2], [8, 175, 640, 'o', 190, 0], [8, 200, -400, 'a', 155, 1], [11, 0, 560, 'a', 155, 0], [11, -25, 1250, 'o', 190, 1], [12, 180, 600, 'o', 190, 2], [12, 200, 1260, 'a', 155, 1]];
  for (const [t, a, z, k, s, sd] of UP) { const [x, y, r] = TREES[t], lr = k === 'o' ? 320 : 285, [u, v] = pol(x, y, B.boughR(r, z) * 1.02 + lr * 0.86, a), Z = 760 + z; put(B.ledge(lr, 1), u, v, Z, a); const face = a + (sd - 1) * 50; if (k === 'o') { put(B.owlHouse(s, sd), u, v, Z, face); glow(B.owlHouseGlow(s), u, v, Z, face); const [lx, ly] = pol(u, v, s * 1.5, face); lit(lx, ly, Z + s * 1.5, WARM, 900); } else { put(B.acornHouse(s, sd), u, v, Z, face); glow(B.acornGlow(s), u, v, Z, face); const [lx, ly] = pol(u, v, s * 1.3, face); lit(lx, ly, Z + s, WARM, 700); } round(u, v, lr, 46, { z: Z - 40, walk: true }); round(u, v, s, s * 2.2, { z: Z, walk: true }); }
  // ---- the great oak
  put(B.greatOak(0), 0, OAKY, LEDGE.z); put(B.greatOak(1), 0, OAKY, LEDGE.z); put(B.oakLimbs(1), 0, OAKY, LEDGE.z); put(B.oakLimbs(0), 0, OAKY, LEDGE.z); { const y = DOORY; glow(B.oakGlow(), 0, y + 800, LEDGE.z, 0); glow(B.oakSap(), 0, y, LEDGE.z, 0); for (const s of [-1, 1]) { M.Solid(V(s * (B.OAK.door + 700), y + 260, LEDGE.z + 1200), V(1300, 500, 2700), false, s * 13); M.Solid(V(s * (B.OAK.door + 1700), y + 900, LEDGE.z + 1200), V(1300, 700, 2700), false, s * 38); } M.Solid(V(0, y + 900, LEDGE.z + 900), V(1300, 80, 2400), false, 0); M.Solid(V(0, y + 260, LEDGE.z + B.OAK.dh + 700), V(1400, 500, 1400), false, 0); }
  // ---- the hill: a lane down between lamps, ferns and bluebells, the last of the wood you came through
  const near = (x, y) => LANE.near(x, y).d; for (const [y0, s] of [[-8450, 1], [-8080, -1], [-7710, 1], [-7340, -1]]) { const p = LANE.at(LANE.near(0, Y(y0)).s), u = p[0] + s * 330, v = p[1], a = s > 0 ? 180 : 0; S(B.lampArm(330), u, v, a); const [lx, ly] = pol(u, v, 75, a), z = h(u, v) + 326; put(B.lantern(0.9, 0), lx, ly, z); glow(B.lanternGlow(0.9, 0), lx, ly, z); lit(lx, ly, z - 76, WARM, 800); round(u, v, 14, 300); }
  for (const s of [-1, 1]) { const u = s * 540, v = -10900, z = h(u, v); put(B.owlPost(340), u, v, z, 90); round(u, v, 30, 360); put(B.lantern(1.1, 1), u, v - 58, z + 206); glow(B.lanternGlow(1.1, 1), u, v - 58, z + 206); lit(u, v - 58, z + 120, WARM, 800); S(B.banner(s > 0 ? 0 : 1), s * 790, -11070, 90); }
  const wood = [0, 1, 2, 3].map((i) => W.wildTrunk(210 + 40 * i, 2600, i + 21, 0, 1)), WC2 = [W.wildCrown(900, 5, 'deep', 1), W.wildCrown(1050, 6, 'oak', 1)], TL = scatter(54, [-5600, -17600, 5600, -11350], 700, (x, y) => near(x, y) > 1700 + (y > Y(-8000) ? 900 : 0) && y < edgeAt(x) - 420, (x, y, i) => { S(wood[i % 4], x, y, rr(0, 360), 1, -30); put(WC2[i % 2], x, y, h(x, y) + 2450 + rr(0, 260), rr(0, 360), rr(0.9, 1.2)); if (Math.abs(x) < hx + 200 && y > -hy - 300) round(x, y, (210 + 40 * (i % 4)) * 1.12, 2000, { foot: (210 + 40 * (i % 4)) * 1.5 }); }); void TL;
  const F = [1, 2, 3].map((i) => W.fern(300, i)), BL = [1, 2, 3].map((i) => W.bells(200, i)); scatter(150, [-3800, -14700, 3800, -10980], 210, (x, y) => near(x, y) > 420 + 700 * nz(x, y, 700, 6) && y < edgeAt(x) - 120 && K.open(x, y, 30), (x, y, i) => (i % 3 ? S(pick(F), x, y, rr(0, 360), rr(0.55, 1), -6) : S(pick(BL), x, y, rr(0, 360), rr(0.6, 1.1), -4)));
  const steep = (x, y, r = 170) => [[r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => h(x + a, y + b) < h(x, y) - r * 0.42);   // (NOTES 523) nothing small on the brink: it would hang over it
  scatter(14, [-3500, -14400, 3500, -11050], 700, (x, y) => near(x, y) > 1250 && y < edgeAt(x) - 260, (x, y) => { const s = rr(0.6, 1.1), w = rr(0, 360); if (steep(x, y)) return; S(W.mossRock(160, 1 + ((x + 9000) | 0) % 4), x, y, w, s, -14); round(x, y, 130 * s, 170 * s); }); scatter(26, [-3600, -14500, 3600, -10980], 400, (x, y) => near(x, y) > 400 && y < edgeAt(x) - 140, (x, y) => { const p = toadstoolCluster(rr(1.6, 3), pick([0xc8442e, 0xd8963c, 0xe0d0a8]), 1 + ((x + 9000) | 0) % 3), w = rr(0, 360); if (!steep(x, y, 110)) S(p, x, y, w); });
  // ---- the ledge: lamps on stumps in a ring before the door; Bloom's side of it and Wither's
  for (const a of [200, 232, 264, 292, 316, 340]) { const [x, y] = pol(0, 14080, 2450, a); if (Math.abs(x) < 560) continue; put(B.stumpLamp(), x, y, h(x, y) - 9, a); glow(B.stumpGlow(), x, y, h(x, y) - 9, a); lit(x, y, h(x, y) + 170, WARM, 700); round(x, y, 52, 130); }
  for (const [x, y, a, w, k] of [[1560, 6640, -120, 620, 'b'], [1850, 7250, -95, 700, 'b'], [1180, 7800, 180, 520, 'b'], [-1560, 6640, 120, 620, 'w'], [-1850, 7250, 95, 700, 'w'], [-1180, 7820, 180, 520, 'w']].map(([x, y, a, w, k]) => [X(x) - Math.sign(x) * 300, Y(y) + 160, a, Math.round(w * 1.25), k])) { put(k === 'b' ? B.bloomDrift(w, 11 + Math.abs(x) % 5) : B.witherClaw(w, 11 + Math.abs(x) % 5), x, y, h(x, y) - 10, a); }
  scatter(64, [-3400, 11800, 3400, 14150], 250, (x, y) => Math.abs(x) > 820 && ledgeIn(x, y) > 160, (x, y) => S(x > 0 ? W.bells(170, 1 + ((y + 900) | 0) % 3, 1) : W.fern(220, 1 + ((y + 900) | 0) % 3, 1), x, y, rr(0, 360), rr(0.6, 1), -4)); scatter(24, [-3300, 11700, 3300, 14150], 480, (x, y) => Math.abs(x) > 760 && ledgeIn(x, y) > 160, (x, y) => S(toadstoolCluster(rr(1.6, 2.6), x > 0 ? 0xd86a8c : 0x8a8276, 1 + ((x + 9000) | 0) % 3), x, y, rr(0, 360)));
  T.sprung = null; void R;
  const spots = { spawn: [0, Y(-8700)], yaw: Math.PI, exit: [0, Y(7420)], textYaw: -90, box: [950, 13050], bench: [-950, 13050], benchYaw: 90, chest: [950, 13050], chestYaw: 90, ammo: [-560, Y(-8500)], ammoYaw: 60, ammoMore: [[X(-1220), Y(-5700), 60], [X(-1190), Y(-2620), 80], [X(-960), Y(480), 70], [X(-1000), Y(3580), 70]], ammo2: [-1350, 13000, 40], press: [720, 12450], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: BRIDGES.map((q) => [(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2, 520]), turf: { flowers: 0.02, tall: 24 } };
}

// ---------------------------------------------------------------- the air: fireflies about the lamps, blossom coming down on the one side, dead leaf and ash on the other
export function boughAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c, x0 = c.x - cx, y0 = c.z - cy; if (Math.abs(x0) > A.hx + 600 || Math.abs(y0) > A.hy + 600) return; const st = (boughAir.st ||= { f: 0, p: 0, m: 0 }), rnd = (a, b) => a + Math.random() * (b - a), far = Math.min(1, Math.max(0, (y0 + 9500) / 15000));
  st.f += dt * 7; while (st.f > 1) { st.f -= 1; const a = rnd(0, 6.283), r = rnd(180, 1700); g.fx.add({ pos: new THREE.Vector3(c.x + Math.cos(a) * r, c.y + rnd(-120, 200), c.z + Math.sin(a) * r), vel: new THREE.Vector3(rnd(-24, 24), rnd(-8, 14), rnd(-24, 24)), drag: 0.2, life: rnd(3, 6), size0: 5, size1: 4, c0: [1, 0.84, 0.4, 1], c1: [0.9, 1, 0.5, 0], fadeIn: 0.8, fadeOut: 1.6, tex: 'FX_Disc', kind: 'fx', glow: 1 }); }
  st.p += dt * (3 + 9 * far); while (st.p > 1) { st.p -= 1; const x = x0 + rnd(-1500, 1500), y = y0 + rnd(-1500, 1500), bl = x + rnd(-500, 500) > 0; g.fx.add({ pos: new THREE.Vector3(cx + x, c.y + rnd(200, 900), cy + y), vel: new THREE.Vector3(rnd(-50, 10), rnd(-90, -50), rnd(-40, 20)), drag: 0.05, life: rnd(5, 8), size0: bl ? 13 : 11, size1: bl ? 12 : 10, rot: rnd(0, 360), rotVel: rnd(-120, 120), c0: bl ? [0.98, 0.66, 0.78, 1] : [0.5, 0.47, 0.44, 1], c1: bl ? [0.98, 0.66, 0.78, 0] : [0.4, 0.38, 0.36, 0], fadeIn: 0.5, fadeOut: 1.2, tex: 'FX_Disc', kind: 'fx' }); }
}
