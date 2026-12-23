// (NOTES 421) The coaches of the Crossroads Inn, taken over by the Blight. The user: "Why are infected mushroom monsters
// arriving in carts? are they driving them? it doesnt make sense". Nobody drives them: the Blight that came up through the
// inn's cellar has grown into its coaches and wears them, as a hermit crab wears a shell. It stands on six root legs where
// the wheels were, its toadstool has gone up through the roof, and it looks out over the driver's box.
import * as THREE from 'three';
import { shapeB as shape, wob } from './propkit.js';
import { stagecoach, luggage } from './dest_props_inn.js';

const FLESH = 0xe8d8b4, RUST = 0xa4432a, RUSTD = 0x5a241a, PINK = 0xc87a62, CAP = 0xb8322a, CAPD = 0x8a2420, GILL = 0xd8b48a, WOOD = 0x6a4a30, GREEN = 0x2e5a40, MAW = 0x3a120e;
const mott = (i) => (nx, ny, nz) => { const w = wob(nx * 5 + i, ny * 5 + nz * 4); return nz < -0.35 ? RUSTD : w > 0.5 ? RUST : w < -0.45 ? FLESH : PINK; };
// a toadstool standing at the origin: h tall, its cap w across, pale spots lying on the cap's own curve
const toad = (G, h, w, seed, at) => {
  const b = G.n, S = w > 90 ? 22 : 12, prof = [[w * 0.2, -w * 0.12], [w * 0.17, h * 0.2], [w * 0.135, h * 0.6], [w * 0.13, h * 0.92], [w * 0.5, h * 0.93], [w * 0.545, h * 0.99], [w * 0.5, h + w * 0.13], [w * 0.36, h + w * 0.25], [w * 0.18, h + w * 0.315], [0, h + w * 0.335]];
  G.lathe(prof, (k) => (k < 3 ? FLESH : k < 4 ? GILL : k < 5 ? CAPD : CAP), S);
  if (w > 90) G.lathe([[w * 0.2, h * 0.66], [w * 0.235, h * 0.6], [w * 0.125, h * 0.72]], FLESH, 16, [0, 0, 0], [1, 1], true);   // the skirt on its stalk
  const n = w > 90 ? 11 : 5; for (let q = 0; q < n; q++) { const a = q * 2.4 + seed, r = w * (q ? 0.14 + 0.3 * ((q * 0.618 + seed * 0.3) % 1) : 0.04), z = h + w * (0.335 - 1.05 * (r / w) ** 2), s = w * (0.075 - 0.03 * (r / w)); G.blob(Math.cos(a) * r, Math.sin(a) * r, z, s, s, s * 0.5, FLESH, { nu: 8, nv: 5 }); }
  G.place(b, at);
};
// what has grown through the coach. gold: the gilded one, its caps gone to honey
const growth = () => ['cbgrow4', shape((G) => {
  // the body of it: slung under the floor where the axles were, bulging at the hips, swelling out of the windows and doors
  G.blob(-6, 0, 108, 138, 74, 34, mott(1), { nu: 30, nv: 14, warp: (x, y, z, nx, ny, nz) => { const w = 1 + wob(nx * 4 + 1, ny * 3 + nz) * 0.1; return [x * w, y * w, z * (nz < 0 ? 1.15 : 1)]; } });
  for (const s of [-1, 1]) for (const x of [-96, 0, 92]) G.blob(x, s * 66, 112, 30, 26, 27, mott(x + s), { nu: 14, nv: 9 });
  for (const s of [-1, 1]) { for (const [x, w, h] of [[-72, 19, 24], [72, 18, 25], [0, 24, 27]]) G.blob(x, s * 76, 214 - h * 0.25, w, 17, h, mott(x * 0.1 + s), { nu: 12, nv: 8, warp: (px, py, pz, nx, ny, nz) => { const k = 1 + wob(nx * 3 + x, nz * 4) * 0.12; return [px * k, py * k, pz * k]; } }); }
  // roots drawn tight round the panels, holding the thing together
  for (const [x0, x1, z] of [[-88, -40, 0], [38, 92, 1], [-30, 24, 2]]) for (const s of [-1, 1]) G.tube([[x0, s * 58, 104], [x0 + 4, s * 83, 142], [(x0 + x1) / 2, s * 84, 184 + z * 3], [x1, s * 83, 232], [x1 - 6, s * 74, 276], [x1 - 14, s * 40, 284]], (t) => 7.5 - 3.5 * t, (t) => (t % 0.24 < 0.05 ? RUSTD : RUST), { S: 7 });
  // through the roof: the great toadstool, the boards it broke standing round its foot, and a crowd of smaller ones
  toad(G, 176, 268, 0.4, { x: -30, y: 4, z: 262, pitch: -7 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, b = G.n; G.box(0, 0, 18, 9, 2.4, 22 + (i % 3) * 7, i % 2 ? WOOD : 0x201c1a); G.place(b, { x: -30 + Math.cos(a) * 46, y: 4 + Math.sin(a) * 42, z: 278, yaw: a * 57.3 + 90, roll: -28 - (i % 3) * 8 }); }
  for (const [x, y, z, h, w, p, r] of [[62, -40, 278, 66, 78, 10, 12], [74, 30, 278, 44, 54, 14, -16], [-88, 50, 276, 58, 66, -16, -20], [-94, -40, 276, 40, 50, -18, 18], [30, 58, 274, 34, 42, 4, -30], [-128, -28, 226, 52, 60, -30, 10], [-134, 26, 222, 38, 46, -40, -12], [-140, 0, 190, 34, 44, -78, 0],
    [-46, 78, 150, 34, 40, 0, -74], [52, -78, 156, 38, 46, 0, 72], [-60, -80, 160, 28, 34, 0, 76], [40, 80, 140, 28, 34, 0, -78]]) toad(G, h, w, x * 0.1 + y, { x, y, z, pitch: p, roll: r });
  // its face, pushed out over the driver's box: brow and cheeks, a wide mouth with the broken footboard for teeth
  G.blob(150, 0, 214, 44, 66, 48, mott(3), { nu: 24, nv: 14, warp: (x, y, z, nx, ny, nz) => { const w = 1 + wob(ny * 4 + 2, nz * 3) * 0.06; return [x * w * (nz > 0.1 ? 1.08 : 1), y * w, z * w]; } });
  G.blob(188, 0, 194, 13, 45, 20, MAW, { nu: 18, nv: 10, warp: (x, y, z) => [x, y, z - 0.004 * y * y + 4] });
  G.tube([[178, -48, 186], [192, -34, 206], [200, 0, 217], [192, 34, 206], [178, 48, 186]], 8, FLESH, { S: 8 }); G.tube([[178, -48, 186], [190, -32, 171], [196, 0, 168], [190, 32, 171], [178, 48, 186]], 7.5, GILL, { S: 8 });
  for (let i = 0; i < 6; i++) { const y = -30 + i * 12, b = G.n; G.lathe([[5.4, 0], [4.4, 9], [0, 19 + (i % 2) * 6]], i % 2 ? 0xd9b98a : 0xc79a66, 4); G.place(b, { x: 197 - Math.abs(y) * 0.12, y, z: 214 - Math.abs(y) * 0.2, pitch: 180, yaw: i * 9 }); }
  for (let i = 0; i < 5; i++) { const y = -24 + i * 12, b = G.n; G.lathe([[5, 0], [4, 8], [0, 15 + (i % 2) * 5]], i % 2 ? 0xc79a66 : 0xd9b98a, 4); G.place(b, { x: 194 - Math.abs(y) * 0.12, y, z: 170 + Math.abs(y) * 0.1, yaw: i * 11 }); }
  for (const s of [-1, 1]) { G.tube([[146, s * 26, 246], [158, s * 36, 274], [172, s * 42, 300]], (t) => 12 - 3 * t, (t) => (t < 0.5 ? PINK : FLESH), { S: 10 });   // the eyes stand up on stalks
    const b = G.n; G.blob(0, 0, 0, 25.5, 23.5, 24.5, RUST, { nu: 16, nv: 12, warp: (x, y, z) => [x, y, Math.max(5, z)] }); G.place(b, { x: 178, y: s * 44, z: 312, pitch: 14, roll: s * 24 });   // a heavy lid, low on the inside: it is not pleased
    G.blob(199.5, s * 45 - s * 3, 311, 3.4, 6.5, 11, 0x1c0f0a, { nu: 10, nv: 8 }); }
})];
const eyes = () => ['cbeyes', shape((G) => { for (const s of [-1, 1]) G.blob(178, s * 44, 312, 23, 21, 22, (nx) => (nx > 0.72 ? 0xfff2a0 : 0xf2d24a), { nu: 16, nv: 12 }); })];
// one leg, from its hip at the origin: a thick root, up over the knee and down to a foot of rootlets. s: which side it is on
const leg = (s) => ['cbleg|' + s, shape((G) => {
  G.tube([[0, 0, -4], [0, s * 34, 26], [0, s * 72, 34], [0, s * 104, 0], [0, s * 118, -62], [0, s * 122, -106]], (t) => 23 - 13 * t + 6 * Math.exp(-(((t - 0.46) / 0.09) ** 2)), (t) => (t < 0.12 ? PINK : t > 0.44 && t < 0.5 ? FLESH : t % 0.2 < 0.035 ? RUSTD : RUST), { S: 11, M: 26 });
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; G.tube([[0, s * 121, -96], [Math.cos(a) * 16, s * 121 + Math.sin(a) * 16, -110], [Math.cos(a) * 36, s * 121 + Math.sin(a) * 36, -118]], (t) => 8 - 5.5 * t, i % 2 ? RUST : RUSTD, { S: 6 }); }
  const b = G.n; toad(G, 20, 28, s, {}); G.place(b, { y: s * 78, z: 46, roll: -s * 24 });
})];
const HIPS = [[92, 0], [0, 2.1], [-96, 4.2]];
const gild = (o) => { const c = o.col.slice(); for (let i = 0; i < c.length; i += 3) { const l = Math.min(1, 0.3 * c[i] + 0.59 * c[i + 1] + 0.11 * c[i + 2]), k = 0.5 + 0.95 * l; c[i] = Math.min(1, 1.02 * k); c[i + 1] = Math.min(1, 0.68 * k + 0.1 * l * l); c[i + 2] = Math.min(1, 0.14 * k + 0.3 * l * l); } return { ...o, col: c }; };
const goldBody = () => ['cbgold', () => gild(stagecoach(2, 1)[1]())];

// Ru: the level's rule. Everything hangs on `body` (x forward, so it can be tipped and rocked as one)
export class CoachBeast {
  constructor(Ru, G, scale, gold = false, seed = 1) {
    this.body = Ru.put(gold ? goldBody() : stagecoach(2, seed), 0, 0, 0, 0, scale, { parent: G, glow: gold ? 0.12 : 0 });
    const on = { parent: this.body }; Ru.put(growth(), 0, 0, 0, 0, 1, on);
    if (!gold) { const L = Ru.put(luggage(0, seed + 1), 62, 26, 276, 24, 0.8, on); L.rotateX(-0.12); }
    if (!Ru.eyeMat) Ru.eyeMat = Ru.mat(0.85); Ru.put(eyes(), 0, 0, 0, 0, 1, on).material = Ru.eyeMat;
    this.legs = []; for (const [x, ph] of HIPS) for (const s of [-1, 1]) { const m = Ru.put(leg(s), x, s * 62, 118, 0, 1, on); m.rotation.order = 'YXZ'; this.legs.push({ m, s, ph: ph + (s > 0 ? Math.PI : 0), x }); }
    this.curl = 0;
  }
  // t: its clock; go: 1 at the gallop, 0 standing; down 0-1: over on its side, the legs drawing in like a dead crab's
  walk(t, go = 1, down = 0) {
    for (const L of this.legs) { const p = t * 21 + L.ph, sw = Math.sin(p) * 0.52 * go, up = Math.max(0, Math.cos(p)) * 0.5 * go, d = down;
      L.m.rotation.set(-L.s * (up * (1 - d) - d * (0.62 + 0.06 * Math.sin(t * 9 + L.ph))), L.s * (sw * (1 - d * 0.75) + (L.x > 0 ? 0.16 : L.x < 0 ? -0.16 : 0)), 0); }
  }
}
void THREE;
