// (NOTES 472) Chapter 3, the first of it: the goods train. Three wagons and the engine's cab, end to end, and the way is forward. The Big
// Folk built it; a gnome could live in the brake wheel. The Blight has the engine. The train stands still here and the country goes by it
// (railside.js); what comes alongside, what rolls about, and the boards that come down to let you on are the rule's (rules_train.js).
//
// Local frame: x across, y the way it goes, z up; the boards are at DECK, the rails 1,660 under them. One of their centimetres is 13.3.
import { V, R } from './mapkit.js';
import { Terrain } from './terrain.js';
import { terraKit } from './terrakit.js';
import { Slab, Decks, gon, quad } from './decks.js';
import * as P from './props_train.js';

export const DECK = 1660, HW = 2650;
// the wagons: from, to. GAPS: where one ends and the next begins; its end board stands on the near edge of the next, and comes down over the gap
export const CARS = [[-15300, -6300], [-5400, 4200], [5100, 15300]], GAPS = [[-6300, -5400], [4200, 5100]], CABY = 11800;
// what stands on them: [kind, x, y, turn, seed]. Ten metres and more between one and the next, and a clear run down one side
export const LOAD = [
  ['hlog', -2170, -11300, 0, 2, 3800], ['block', 700, -12300, 0, 0], ['lamp', 2240, -14350, 200, 0], ['sack', 2270, -10150, 30, 0], ['sack', 2230, -9610, 200, 1], ['coil', -1720, -7700, 60, 0], ['acorn', 1500, -9750, 0, 1], ['lamp', -2270, -6720, 20, 0], ['wedge', -1690, -12850, 0, 0], ['wedge', -1690, -9750, 0, 0],
  ['bike', -2360, -3100, 90, 0], ['crate', 1250, -3500, 12, 1], ['crateo', -450, -1550, 0, 2], ['trunk', 2130, -200, 84, 0], ['churn', -2300, 900, 0, 0], ['churn', -1930, 1210, 30, 1], ['barrel', 350, 1650, 25, 0], ['cage', 2210, 2150, 0, 0], ['parcel', -2270, 3050, 20, 0], ['parcel', -2050, 3420, 75, 1], ['lamp', -2270, -5000, 0, 0],
  ['coal', -1800, 7000, 700, 1], ['coal', 1950, 8950, 600, 2], ['coal', -2050, 10650, 480, 3], ['shovel', -950, 7150, 118, 0], ['oil', 2220, 11250, 210, 0], ['mug', 1720, 14700, 40, 0], ['span', -1950, 13300, 30, 0], ['lamp', 2260, 5800, 180, 0], ['bits', 500, 6300, 0, 1], ['bits', -300, 9700, 0, 2], ['bits', 900, 10500, 0, 3]];
const WARM = { r: 1, g: 0.66, b: 0.3 };

export function buildTrain(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 600, height: () => -9000, paint: () => {}, bare: true }); GM.zones[O.zone].terrain = T; T.land = () => false; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 472), { put, glow, lit } = K, Q = new Decks(T, GM), Z = DECK;
  // ---- the floors
  CARS.forEach(([a, b], i) => { const s = Q.add(new Slab(T, quad(0, (a + b) / 2, 2 * HW, b - a), Z, 130, { floor: true, name: 'car' + i })); s.car = i; });
  GAPS.forEach(([a, b], i) => { const s = Q.add(new Slab(T, quad(0, (a + b) / 2, 2 * HW - 40, b - a + 160), Z + 26, 90, { floor: true, on: false, name: 'gap' + i })); s.gap = i; s.way = new Slab(T, quad(0, (a + b) / 2, 2 * HW - 260, b - a + 320), 0); });
  const body = (P, h, z = 0) => Q.add(new Slab(T, P, Z + z + h, h + 20, { name: 'body' })), post = (x, y, r, h, n = 10, z = 0) => body(gon(x, y, r, n), h, z), box = (x, y, w, d, h, yaw = 0, z = 0) => body(quad(x, y, w, d, yaw), h, z);
  // ---- the wagons themselves: boards, the timber along the side, posts, chains
  CARS.forEach(([a, b], i) => { const L = b - a, m = (a + b) / 2; put(P.wagonFloor(2 * HW, L, i + 1), 0, m, Z); for (const s of [-1, 1]) { put(P.curb(L, i * 2 + s), s * (HW + 54), m, Z, 0); M.Solid(V(s * (HW + 54), m, Z + 20), V(108, L, 220), false); } });
  const railed = (a, b, n, sag) => { for (const s of [-1, 1]) for (let k = 0; k <= n; k++) { const y = a + (b - a) * k / n; put(P.post(900), s * (HW + 54), y, Z + 100); M.Solid(V(s * (HW + 54), y, Z + 560), V(100, 100, 920), false); if (k < n) put(P.chain(Math.round((b - a) / n) - 100, sag), s * (HW + 54), y + (b - a) / n / 2, Z + 100 + 640); } };
  railed(CARS[0][0] + 200, CARS[0][1] - 200, 5, 210); railed(CARS[1][0] + 200, CARS[1][1] - 200, 5, 240);
  // the guard's van behind
  const kv = HW / 2100; put(P.van(kv), 0, CARS[0][0] - 20, Z); glow(P.vanGlow(kv), 0, CARS[0][0] - 20, Z); M.Solid(V(0, CARS[0][0] - 90, Z + 1300), V(2 * HW + 100, 160, 2900), false); for (const e of [-1, 1]) lit(e * 1230 * kv, CARS[0][0] + 300, Z + 1200, WARM, 1100); post(1500 * kv, CARS[0][0] + 440, 60, 900, 8);
  // ---- the load
  for (const [k, x, y, a, sd, len] of LOAD) {
    if (k === 'hlog') { const L = len, r = 430, r1 = 330; put(P.hollowLog(r, r1, L, sd), x, y, Z + r - 26, a); Q.add(new Slab(T, quad(x, y, 330, L - 20), Z + r - r1 + 6, 60, { floor: true, name: 'inlog' })); for (const e of [-1, 1]) { put(P.mossRamp(600, 340, r - r1 + 6, e + 1), x, y + e * (L / 2 + 140), Z, e > 0 ? 180 : 0); Q.add(new Slab(T, quad(x, y + e * (L / 2 + 150), 560, 340), Z + (r - r1 + 6) / 2 - 2, 50, { floor: true, slope: [0, -e * (r - r1 + 6) / 330], name: 'moss' })); } for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12 * Math.PI * 2; if (Math.sin(t) < -0.8) continue; const c = Math.abs(Math.cos(t)), q = Math.abs(Math.sin(t)); M.Solid(V(x + Math.cos(t) * (r + r1) / 2, y, Z + r - 26 + Math.sin(t) * (r + r1) / 2), V(c * 96 + q * 200, L, q * 96 + c * 200), false); } for (const e of [-1, 1]) K.nav(x + e * 390, y, L / 2 + 160, (u, v) => Math.abs(u) < 90 && Math.abs(v) < L / 2 + 110); }
    else if (k === 'block') { put(P.block(), x, y, Z, a); post(x, y, 420, 320, 14); }
    else if (k === 'lamp') { put(P.lamp(), x, y, Z, a); glow(P.lampGlow(), x, y, Z, a); post(x, y, 180, 540, 10); lit(x, y, Z + 420, WARM, 1500); }
    else if (k === 'sack') { put(P.sack(sd), x, y, Z - 6, a); post(x, y, 240, 480, 10); }
    else if (k === 'coil') { put(P.ropeCoil(), x, y, Z, a); post(x, y, 440, 380, 14); }
    else if (k === 'acorn') put(P.acorns(9, sd), x, y, Z, a); else if (k === 'wedge') { put(P.wedge(), x, y, Z, a + 180); box(x, y, 290, 210, 120, a); }
    else if (k === 'bike') { put(P.bicycle(), x, y, Z, a, 1, R(0, a, -9)); box(x, y, 2300, 90, 900, a); }
    else if (k === 'crate') { put(P.appleCrate(1, sd), x, y, Z, a); box(x, y, 700, 500, 430, a); }
    else if (k === 'crateo') { put(P.appleCrate(0, sd), x, y, Z + 240, a, 1, R(0, 200, 90)); box(x, y + 0, 700, 420, 480, 20); put(P.apples([[-420, -260], [-300, -420], [-520, -380], [-180, -300], [-640, -210], [-380, -560], [120, -330], [-60, -440], [-760, -420], [40, -230], [-560, -560]], sd), x, y, Z - 7); for (const [u, v] of [[-420, -300], [-60, -330]]) box(x + u, y + v, 320, 240, 90); }
    else if (k === 'trunk') { put(P.trunk(), x, y, Z, a); box(x, y, 960, 620, 345, a); }
    else if (k === 'churn') { put(P.churn(sd), x, y, Z, a); post(x, y, 196, 900, 12); }
    else if (k === 'barrel') { put(P.barrel(), x, y, Z, a); const c = Math.cos(a / 57.2958), q = Math.sin(a / 57.2958); box(x, y, 1220, 800, 860, a); for (const e of [-1, 1]) for (const f of [-1, 1]) put(P.chock(), x + c * e * 380 - q * f * 330, y + q * e * 380 + c * f * 330, Z, a + (f > 0 ? 90 : -90)); }
    else if (k === 'cage') { put(P.cage(), x, y, Z, a); post(x, y, 280, 940, 14); }
    else if (k === 'parcel') { put(P.parcel(sd), x, y, Z, a); const [w, d, h] = [[420, 300, 190], [260, 260, 270]][sd]; box(x, y, w, d, h, a); }
    else if (k === 'coal') { put(P.coalHeap(a, a * 0.72, sd), x, y, Z); post(x, y, a * 0.98, a * 0.42, 16); post(x, y, a * 0.78, a * 0.6, 14); post(x, y, a * 0.45, a * 0.76, 10); for (let i = 0; i < 3; i++) { const u = x + a * 1.2 * Math.cos(i * 2.2 + sd); put(P.coalBits(6, sd * 5 + i), Math.sign(u) * Math.min(HW - 320, Math.abs(u)), y + a * 1.15 * Math.sin(i * 2.2 + sd), Z, i * 90); } }
    else if (k === 'bits') put(P.coalBits(7, sd), x, y, Z, 0); else if (k === 'shovel') { put(P.shovel(), x, y, Z, a); K.nav(x, y, 300, (u, v) => Math.hypot(u, v) < 240); box(x, y, 400, 480, 60, a); }
    else if (k === 'oil') { put(P.oilcan(), x, y, Z - 12, a); post(x, y, 158, 330, 12); } else if (k === 'mug') { put(P.mug(), x, y, Z, a); post(x, y, 68, 120, 10); } else if (k === 'span') put(P.spanner(), x, y, Z, a);
  }
  // ---- the tender's sides and the cab: walls to look over, a roof, and the back of the boiler at the end of it
  { const [a, b] = CARS[2], L = 3500, m = CABY + L / 2; for (const s of [-1, 1]) { put(P.cabSide(s, L), s * (HW + 50), m, Z); M.Solid(V(s * (HW + 50), m, Z + 640), V(110, L, 1310), false); for (const [y, w] of [[b - 420, 840], [CABY + 130, 260]]) M.Solid(V(s * (HW + 50), y, Z + 2000), V(110, w, 1500), false); } put(P.cabRoof(2 * HW + 260, 3900), 0, m - 60, Z); M.Solid(V(0, m - 60, Z + 3000), V(2 * HW + 260, 3900, 120), false); put(P.backhead(2 * HW), 0, b - 60, Z); M.Solid(V(0, b + 60, Z + 1400), V(2 * HW + 200, 560, 2800), false); box(0, b - 480, 2000, 400, 78); put(P.engineFront(HW / 2100), 0, b + 40, Z - 160); void a;
    railed(CARS[2][0] + 200, CABY - 250, 4, 200); }
  T.slabs.sort((a, b) => b.z - a.z);   // the upper of two floors is the one that is stood on
  Q.grid(() => false);
  for (const [a, b] of CARS) for (const s of [-1, 1]) K.nav(s * (HW - 30), (a + b) / 2, (b - a) / 2, (u, v) => Math.abs(u) < 60 && Math.abs(v) < (b - a) / 2);
  K.nav(0, CARS[2][1] - 100, HW, (u, v) => Math.abs(u) < HW && v > -250 && v < 200);
  const spots = { spawn: [250, -14450], yaw: Math.PI, exit: [0, 9900], textYaw: -90, box: [800, 9300], bench: [-700, 9300], benchYaw: 90, chest: [800, 9300], chestYaw: 90, ammo: [-500, -14700], ammoYaw: 60, ammoMore: [[1750, -4700, 200], [-1750, 5700, 20]], ammo2: [-1700, 12300, 20], press: [-900, 12400], pressYaw: 90 };
  return { terrain: T, spots, noSector: true, keep: [[0, -6000, 700], [0, 4600, 700], [0, 13600, 900]], bossAt: null, turf: false, bare: true };
}
