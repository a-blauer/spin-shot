// (NOTES 594) Chapter 7, the second map: the Drowned Fleet, toward sunset. The seafolk have pulled the Big Folk's old warships up from the bottom and tied them together with ropes of kelp; the biggest of them is their captain's.
// Three of them are fought over. The first, end to end, out of her cabin and up to her bow; her foremast comes down across the water, and over it one is on the second, a wreck that lies across the way with her hold open to the
// sea; from her rail one swings over on ropes to the flagship. Everything on board is the Big Folk's: a card is as long as a boat. What happens there: rules_fleet.js, masts.js; the captain: boss_captain_ai.js.
//
// Local frame: x across (+x is on your left), y the way you go. The decks are at 0, the sea at -1,000. In at the first ship's cabin (y -11,000), out at the flagship's (y 10,300).
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Terrain, Line, lerp, clamp } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as F from './props_fleet.js';
import * as S7 from './props_sea.js';

const DG = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HX = 5200, HY = 11700, SEAZ = -1000, OUT = [0, 9950];
const mirror = (L) => [...L, ...L.slice().reverse().map(([x, y]) => [-x, y])];
// the three decks, each an outline without a corner turned in
export const SHIPS = [
  mirror([[1900, -11000], [2350, -10250], [2620, -8700], [2560, -7000], [2200, -5650], [1520, -4760], [640, -4400]]),
  [[4300, -2700], [4420, -400], [4250, 2050], [3100, 2500], [-3100, 2500], [-4250, 2080], [-4480, -300], [-4350, -2660], [-3100, -3000], [3100, -3000]],
  mirror([[860, 4300], [1900, 4760], [2680, 5800], [2960, 7300], [2860, 9000], [2380, 10300]]),
];
export const HOLD = [-1300, 1300, -1480, 420], WALK = { w: 560, y0: -4400, y1: -3000 }, SWING = { xs: [-760, -500, 500, 760], y0: 2260, y1: 4540 };
// masts: [x, y, which ship, how its yards are turned, 1: its rope is only to be had when the Captain is there]; the third is the one that falls over to the second ship
export const MASTS = [[-420, -8950, 0, 8], [480, -6900, 0, -10], [0, -5180, 0, 0], [-2750, -640, 1, 84], [2780, -480, 1, 98], [-1560, 1560, 1, 92], [-2000, 6050, 2, 6], [2000, 6050, 2, -8], [-2000, 8950, 2, -5, 1], [2000, 8950, 2, 4, 1]];
export const FORE = 2, WHEEL = [0, 9560], ROUND = [0, 7350, 2350], HATCH = [0, 8500, 1400, 900];
// how far inside a deck's rail a place is (less than 0: outside)
const inPoly = (P, x, y) => { let d = 1e9, s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ux = b[0] - a[0], uy = b[1] - a[1], l = Math.hypot(ux, uy), c = (ux * (y - a[1]) - uy * (x - a[0])) / l; if (!s) s = inPoly.sign(P); d = Math.min(d, c * s); } return d; };
inPoly.sign = (P) => { let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; } return A > 0 ? 1 : -1; };
export const inShip = (k, x, y) => { let d = inPoly(SHIPS[k], x, y); if (k === 1) d = Math.min(d, Math.max(HOLD[0] - x, x - HOLD[1], HOLD[2] - y, y - HOLD[3])); return d; };
export const inside = (x, y) => Math.max(inShip(0, x, y), inShip(1, x, y), inShip(2, x, y));
export const way = (x, y) => Math.abs(x) < WALK.w - 20 && y > WALK.y0 - 160 && y < WALK.y1 + 160;
export const land = (x, y) => inside(x, y) > 110 || way(x, y);
export const shipOf = (y) => (y < (WALK.y0 + WALK.y1) / 2 ? 0 : y < 3400 ? 1 : 2);

// what stands about: [piece, x, y, turn, its body: ['r', radius, height] or ['b', width, depth, height] or null, glow]
const B = (w, d, h) => ['b', w, d, h], Q = (r, h) => ['r', r, h];
export const THINGS = [
  // (NOTES 613) what stands by a rail stands hard against it: with an arm's length behind it, that was a lane the horde could not get into, and nobody hit you there
  // the first ship: guns lashed along her sides, a card game nobody finished
  [() => F.cannonBig(), 2118, -7990, 2, B(720, 1560, 620)], [() => F.cannonBig(), -2122, -7848, 178, B(720, 1560, 620)], [() => F.balls(0), 2076, -6340, 105, B(1060, 380, 300)], [() => F.balls(1), -2065, -6299, 75, B(800, 380, 260)],
  [() => F.cask(0, 0), -1918, -10197, 20, Q(290, 690)], [() => F.cask(1, 0), -2117, -9269, 70, Q(290, 690)], [() => F.cask(2, 1), 2014, -9826, 80, B(720, 590, 580)], [() => F.coilBig(0), 2103, -9119, 200, Q(330, 270)], [() => F.coilBig(1), -1040, -6230, 20, Q(330, 270)], [() => F.capstan(), 1050, -5820, 10, Q(360, 700)],
  [() => F.tankard(), 1330, -8250, 210, Q(200, 480)], [() => F.die(0), 1010, -8620, 24, B(190, 190, 184)], [() => F.die(1), 1380, -8760, 60, B(190, 190, 184)], [() => F.card(0), 700, -8330, 70, null], [() => F.card(3), 1180, -8080, 15, null], [() => F.card(4), 860, -7830, 118, null], [() => F.card(2), 470, -8800, 160, null], [() => F.coin(0), 1090, -8380, 0, null], [() => F.coin(1), 980, -8240, 40, null], [() => F.coin(0), 1500, -8480, 80, null],
  [() => F.boot(), -1230, -7560, 200, B(360, 660, 860)], [() => F.knife(), -1500, -9560, 60, Q(70, 700)], [() => F.bell(), -1080, -4980, 24, null], [() => F.bucket(), 1500, -7200, 130, B(470, 420, 470)],
  // the wreck
  [() => F.seaChest(), 3665, 1637, -111, B(980, 640, 500)], [() => F.lantern(), -2650, 1900, 0, Q(180, 520), () => F.lanternGlow()], [() => F.cask(1, 0), -3978, -2184, 10, Q(290, 690)], [() => F.cask(0, 1), -3300, -2513, 165, B(720, 590, 580)], [() => F.cask(2, 0), 3930, -2157, 30, Q(290, 690)], [() => F.bucket(), 1850, -2682, 0, B(470, 420, 470)], [() => F.cannonBig(), -3900, 1160, 94, B(720, 1560, 620)], [() => F.balls(0), 2050, 2202, 0, B(1060, 380, 300)], [() => F.coilBig(0), -1750, -2562, 10, Q(330, 270)], [() => F.binnacle(), 3650, -1050, 90, Q(230, 780)], [() => F.boot(), 1980, 1300, 40, B(360, 660, 860)], [() => F.coilBig(1), 3000, 700, 60, Q(330, 270)], [() => F.card(1), -2550, 700, 40, null], [() => F.die(2), -2950, 1050, 10, B(190, 190, 184)], [() => F.coin(1), 3150, 1300, 0, null], [() => F.coin(0), 3240, 1050, 0, null], [() => F.coin(0), 3000, 1120, 0, null],
  // the flagship: clear in the middle
  [() => F.binnacle(), 1080, 9500, 0, Q(230, 780)], [() => F.bell(), -1120, 9480, 0, null], [() => F.cannonBig(), 2480, 7450, 90, B(720, 1560, 620)], [() => F.cannonBig(), -2480, 7450, -90, B(720, 1560, 620)], [() => F.balls(1), 2607, 8218, 93, B(800, 380, 260)], [() => F.balls(0), -2600, 8334, 87, B(1060, 380, 300)], [() => F.coilBig(0), 1662, 5173, 200, Q(330, 270)], [() => F.capstan(), 0, 5450, 0, Q(360, 700)], [() => F.cask(2, 0), -1775, 5256, 0, Q(290, 690)],
];
export const GRATES = [[0, -7900, 1500, 1050], [-60, -10050, 1100, 800], [-2500, -1900, 1100, 900], [2900, -1750, 1100, 900], [560, 1400, 1100, 800]];

export function buildFleet(M, O) {
  const { GM, cx, cy, hx, hy } = O, Tn = new Terrain({ cx, cy, hx, hy, out: 5200, height: (x, y) => (inside(x, y) > -190 || way(x, y) ? 0 : SEAZ - 500), paint: () => {}, stones: false, rock: 0x6a5a48, rock2: 0x5a4a3a, px: 40, pads: [] }); GM.zones[O.zone].terrain = Tn; Tn.airy = true; Tn.bare = true;
  Tn.slabs = [{ x0: cx - WALK.w, x1: cx + WALK.w, z0: cy + WALK.y0 - 60, z1: cy + WALK.y1 + 60, z: 0, on: false, has: () => true, y: () => 0 }]; Tn.build(O.world, O.chunk);
  const K = terraKit(M, Tn, O, 32), { put, glow, round, body, light, open } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }

  // ---- the decks
  for (const [k, o] of [[0, { green: 0.3 }], [1, { dir: 1, cols: [0x9c9478, 0x8c866c, 0xaaa286, 0x7e7a62], green: 0.6, holes: [HOLD], torn: -4100 }], [2, { cols: [0xa8784c, 0x966a42, 0xb8875a, 0x87603c], green: 0.18, len: 1400, holes: [[HATCH[0] - HATCH[2] / 2 + 20, HATCH[0] + HATCH[2] / 2 - 20, HATCH[1] - HATCH[3] / 2 + 20, HATCH[1] + HATCH[3] / 2 - 20]] }]]) { const P = SHIPS[k], mx = 0, my = P.reduce((s, p) => s + p[1], 0) / P.length, q = 1500; void q; put(F.deck('s' + k, P, { ox: mx, oy: my, ...o }), mx, my, 0); }
  put(F.hatchBox(HATCH[2], HATCH[3]), HATCH[0], HATCH[1], 0); for (const [i, [x, y, w, d]] of GRATES.entries()) put(F.grating(w, d, i), x, y, 3, 0);
  { const [a, b, c, d] = HOLD; for (const [x, y, L, yaw] of [[(a + b) / 2, c, b - a, 180], [(a + b) / 2, d, b - a, 0], [a, (c + d) / 2, d - c, 90], [b, (c + d) / 2, d - c, -90]]) { put(F.deckEdge(L, Math.abs(yaw) / 90), x, y, 0, yaw); } M.Blocker(V((a + b) / 2, c + 20, 420), V(b - a, 60, 1500)); M.Blocker(V((a + b) / 2, d - 20, 420), V(b - a, 60, 1500)); M.Blocker(V(a + 20, (c + d) / 2, 420), V(60, d - c, 1500)); M.Blocker(V(b - 20, (c + d) / 2, 420), V(60, d - c, 1500)); }

  // ---- the rails: along the outline, whole pieces and broken ones; the hull under them, where another ship looks at it
  const T = [0, 1, 2]; let nr = 0; const rail = (k, a, b, kinds, { hull = true } = {}) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 600)), w = l / n, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, s = inPoly.sign(SHIPS[k]), nx = -uy * s, ny = ux * s, yaw = Math.atan2(ux * -s, uy * s) * DG + (s > 0 ? -90 : -90), L = Math.ceil((w + 10) / 40) * 40; void yaw;
    // its front looks in: -y of the piece along (nx, ny)
    const face = Math.atan2(nx, -ny) * DG; for (let i = 0; i < n; i++) { const t = (i + 0.5) * w, x = a[0] + ux * t, y = a[1] + uy * t, q = kinds ? kinds[(nr + i) % kinds.length] : [0, 3, 1, 2, 5, 1, 4, 0, 2, 5, 3, 4][(nr + i) % 12], h = [640, 640, 640, 640, 300, 260][q]; if (q < 0) continue; put(F.bulwark(q, T[k], nr + i, L), x, y, 0, face); if (q < 4) M.Solid(V(x - nx * 20, y - ny * 20, h / 2 - 30), V(w + 20, 200, h + 60), false, face); else M.Solid(V(x - nx * 10, y - ny * 10, 60), V(w + 20, 170, 200), false, face); } nr += n;
    if (hull) { const m = Math.max(1, Math.round(l / 900)), W = Math.ceil((l / m + 14) / 40) * 40; for (let i = 0; i < m; i++) { const t = (i + 0.5) * l / m; put(F.side(nr + i, T[k], W), a[0] + ux * t - nx * 150, a[1] + uy * t - ny * 150, 0, face + 180); } }
    M.BlockerYaw(V((a[0] + b[0]) / 2 + nx * 60, (a[1] + b[1]) / 2 + ny * 60, 700), V(l + 40, 60, 2200), Math.atan2(uy, ux) * DG);
  };
  // where there is none: only what keeps people on board, and the hull
  const open_ = (k, x0, y0, x1, y1) => { const d = Math.sign(y0 - (k === 1 ? 0 : 7000)), W = Math.ceil((Math.abs(x1 - x0) / 2 + 14) / 40) * 40; for (const e of [-1, 1]) put(F.side(k + e + 1, T[k], W), (x0 + x1) / 2 + e * Math.abs(x1 - x0) / 4, y0 + d * 104, -688, d > 0 ? 180 : 0); M.Blocker(V((x0 + x1) / 2, y0 - d * 60, 700), V(Math.abs(x1 - x0) + 40, 60, 2200)); };
  // the first: her cabin behind you, the rest of her round to the bow. The last piece at the bow is the rule's (it goes when the mast comes down)
  { const P = SHIPS[0], n = P.length; for (let i = 0; i < n - 1; i++) { if (i === 6) continue; rail(0, P[i], P[i + 1], i === 0 || i === 12 ? [1, 3] : null); } }
  for (const [k, y, dir, t, w] of [[0, SHIPS[0][0][1], 1, 0, 1900], [2, 10300, -1, 2, 2380]]) { const n = Math.round(2 * w / F.FRONT.L), W = 2 * w / n, s = W / F.FRONT.L; for (let i = 0; i < n; i++) { const x = -w + (i + 0.5) * W, q = i === (n - 1) / 2 ? 0 : (i + k) % 2 ? 1 : 2; put(F.front(q, t), x, y, 0, dir > 0 ? 180 : 0, s); glow(F.frontGlow(q), x, y, 0, dir > 0 ? 180 : 0, s); } M.Solid(V(0, y - dir * 60, 540), V(2 * w + 200, 240, 1300), false); M.Blocker(V(0, y + dir * 30, 900), V(2 * w + 200, 60, 2400)); }
  // the wreck: rails along both her sides, a cabin at one end; at the other she has broken off
  { const P = SHIPS[1], n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if (a[1] === -3000 && b[1] === -3000) { rail(1, [-3100, -3000], [-600, -3000]); rail(1, [600, -3000], [3100, -3000]); continue; } if (a[1] === 2500 && b[1] === 2500) { rail(1, [3100, 2500], [780, 2500]); rail(1, [-780, 2500], [-3100, 2500]); open_(1, 780, 2500, -780, 2500); continue; } rail(1, a, b, a[0] < -4000 && b[0] < -4000 ? [5, 4, 5] : null); } }
  { const P = SHIPS[2], n = P.length; for (let i = 0; i < n; i++) { if (i === 5) continue; const a = P[i], b = P[(i + 1) % n]; if (i === n - 1) { open_(2, ...a, ...b); continue; } rail(2, a, b, [0, 3, 1, 0, 2, 1]); } }

  // ---- what stands on them
  for (const [p, x, y, a, b, g] of THINGS) { put(p(), x, y, 3, a); if (g) glow(g(), x, y, 3, a); if (!b) continue; if (b[0] === 'r') round(x, y, b[1], b[2]); else body(x, y, b[1], b[2], b[3], a); }
  for (const [x, y, a] of [[-1080, -4980, 24], [-1120, 9480, 0]]) for (const e of [-1, 1]) round(x + e * 300 * Math.cos(a / DG), y + e * 300 * Math.sin(a / DG), 64, 860);
  const lamp = (x, y, z, r = 800) => light(x, y, z, 0x7fe8d6, r, 0.22, 5200); lamp(-2650, 1900, 260); lamp(0, -10700, 500, 1100); lamp(0, 10000, 500, 1200);
  // ---- hawsers of kelp from ship to ship
  for (const [x0, y0, x1, y1] of [[1900, -5000, 2300, -3080], [-1900, -5000, -2300, -3080], [2500, 2560, 1700, 4650], [-2500, 2560, -1700, 4650]]) { const L = Math.round(Math.hypot(x1 - x0, y1 - y0) / 20) * 20; put(F.hawser(L, 260, 0), x0, y0, 560, Math.atan2(y1 - y0, x1 - x0) * DG - 90); }
  // weed, shells and coral that came up with them
  const free = (x, y, r) => inside(x, y) > 260 && open(x, y, r); K.scatter(64, [-HX, -11000, HX, 10200], 340, (x, y) => free(x, y, 40) && y > -9900 && Math.hypot(x - ROUND[0], y - ROUND[1]) > 1500, (x, y, i) => { put(S7.tide(i), x, y, 0, i * 47, 1.2 + 0.7 * wv(i * 5)); });
  for (const [i, [x, y, k, s]] of [[-2350, -8900, 0, 1.4], [2420, -9500, 2, 1.3], [2180, -5950, 1, 1.5], [-2150, -5750, 4, 1.3], [-4100, -1500, 3, 1.6], [4080, 300, 1, 1.5], [-3700, 2050, 5, 1.4], [2500, 2250, 7, 1.4], [3950, -2350, 6, 1.2], [-1500, -2700, 9, 1.4], [2650, 6300, 0, 1.4], [-2650, 8000, 2, 1.5], [2150, 9900, 8, 1.3], [-2150, 9850, 5, 1.4]].entries()) { put(S7.coral(k), x, y, 0, i * 50, s); round(x, y, 70 * s, 110); }
  const spots = { spawn: [0, -10550], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-560, 9300], bench: [560, 9300], benchYaw: 180, chest: [-560, 9300], chestYaw: 180, ammo: [-880, -10450], ammoYaw: 160, ammoMore: [[820, -4980, 20], [-1050, -2560, 10], [1500, 2050, 190], [-900, 5000, 20]], ammo2: [1800, -10350, 200], press: [0, 9950], pressYaw: 90 };
  void Line; void clamp;
  return { terrain: Tn, spots, noSector: true, keep: [[0, -10550, 700], [0, -5180, 700], [0, 5000, 900]], turf: false };
}
// the wind of the evening: spray, a thin haze low over the water with the sun in it
export function fleetAir(g, dt, A) {
  const c = g.camera.position, st = (fleetAir.st ||= { d: 0 }), rnd = (a, b) => a + Math.random() * (b - a); void A; st.d += dt * 4; while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2800 * Math.sqrt(Math.random()), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; g.fx.add({ pos: new THREE.Vector3(x, rnd(-200, 260), z), vel: new THREE.Vector3(rnd(90, 190), rnd(6, 26), rnd(-40, 40)), drag: 0.1, life: rnd(2.4, 4), size0: rnd(110, 220), size1: rnd(340, 560), rot: rnd(0, 360), c0: [1, 0.86, 0.70, 0.085], c1: [1, 0.86, 0.70, 0], fadeIn: 1.1, fadeOut: 1.6, tex: 'FX_Smoke', mist: true }); }
}
