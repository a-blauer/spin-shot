// Small things a gnome household keeps (NOTES 185), and the grove's books: a pile of books, a crate of scrolls, a
// bracket sign post, a straw beehive on its stand, a letter box on a post, a wheelbarrow, a bird house on a pole, a
// watering can.
// Same rules as village_shapes.js: UE frame (X the front, Y right, Z up, cm), each returns [key, build] for
// world.Shape(). Everything stands on z = 0.
import { shape } from './propkit.js';
import { VC, dark, mix } from './village_shapes.js';

const hx = (c) => (c >>> 0).toString(16);
const rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const PAPER = 0xe8dcb8, IRON = 0x2e2e34, STRAW = 0xd8b85e;
// one closed book lying flat, centred, its spine to -X: boards, a block of pages set in, raised bands, a brass clasp
const book = (G, w, d, h, c) => { G.box(0, 0, 0, d, w, h, c); G.box(1, 0, 0, d - 0.4, w - 1.4, h - 1.2, PAPER); G.box(-d + 0.3, 0, 0, 0.7, w, h, dark(c, 0.8)); for (const y of [-0.55, 0, 0.55]) G.box(-d - 0.2, y * w, 0, 0.7, 1.1, h, dark(c, 0.6)); G.box(d + 0.4, 0, 0, 0.5, 2.6, h * 0.5, VC.brass); };

// ---- a pile of n old books left on the grass, each askew on the last, a ribbon out of one, the top one open face down
export function bookPile(n = 3, seed = 1) {
  n = Math.max(1, Math.min(5, n));
  return ['vbookpile|' + n + '|' + (seed % 5), shape((G) => {
    const cols = [0x6a2a3a, 0x2a3a6a, 0x3a5a2a, 0x8a5a2a, 0x4a2a5a]; let z = 0;
    for (let i = 0; i < n; i++) { const w = 27 - i * 2.4, d = 20 - i * 1.6, h = 5.4 - (i % 2) * 1.2, k = G.n; book(G, w, d, h, cols[(i + seed) % 5]); if (i === 1) G.box(d + 3, w * 0.4, -h * 0.2, 4, 1.4, 0.3, 0xc8392e); G.place(k, { yaw: (rnd(i, seed) - 0.5) * 50, x: (rnd(i, seed + 2) - 0.5) * 6, z: z + h }); z += h * 2; }
    const k = G.n, c = cols[(n + seed + 2) % 5]; for (const s of [-1, 1]) { const j = G.n; G.box(0, 8, 0, 11, 8, 0.6, c); G.box(0, 8, -1.4, 10.4, 7.6, 1, PAPER); G.place(j, { roll: s * 22, y: 0 }); if (s < 0) G.map(j, ([x, y, zz]) => [x, -y, zz]); }
    G.place(k, { z: z + 3.2, yaw: 30 + seed * 40 });
  })];
}
// ---- a crate of scrolls: slatted sides with corner posts and a rope handle each end, rolled deeds standing in it at
// all angles, tied with ribbon, one fallen beside it
export function scrollCrate(seed = 1) {
  return ['vscrollcrate|' + (seed % 4), shape((G) => {
    const W = VC.wood, WD = VC.woodD, rib = [0xc8392e, 0x2a4a7a, 0x3a6a3a, 0x8a5a2a];
    G.box(0, 0, 3, 26, 26, 3, WD); for (const sx of [-1, 1]) for (const sy of [-1, 1]) G.box(sx * 25, sy * 25, 24, 3, 3, 24, WD);
    for (const z of [12, 26, 40]) for (const s of [-1, 1]) { G.box(s * 26.6, 0, z, 1.4, 24, 5.4, W); G.box(0, s * 26.6, z, 24, 1.4, 5.4, W); }
    for (const s of [-1, 1]) G.tube([[s * 28.4, -9, 38], [s * 34, 0, 31], [s * 28.4, 9, 38]], 1.2, 0xc8a86a, { S: 4 });
    for (let i = 0; i < 9; i++) { const x = ((i % 3) - 1) * 14 + (rnd(i, seed) - 0.5) * 6, y = (Math.floor(i / 3) - 1) * 14 + (rnd(i, seed + 1) - 0.5) * 6, len = 50 + rnd(i, seed + 2) * 22, k = G.n;
      G.tube([[0, 0, 0], [0, 0, len]], 5, PAPER, { S: 7 }); G.blob(0, 0, len + 0.3, 3.2, 3.2, 0.5, dark(PAPER, 0.7), { nu: 6, nv: 2 }); G.lathe([[5.2, -1.6], [5.8, 0], [5.2, 1.6]], rib[(i + seed) % 4], 7, [0, 0, len * 0.72], [1, 1], true);
      G.place(k, { x, y, z: 6, roll: (rnd(i, seed + 3) - 0.5) * 22, pitch: (rnd(i, seed + 4) - 0.5) * 22 }); }
    { const k = G.n; G.tube([[0, -28, 0], [0, 28, 0]], 5, PAPER, { S: 7 }); G.lathe([[5.2, -1.6], [5.8, 0], [5.2, 1.6]], rib[seed % 4], 7, [0, 0, 0], [1, 1], true); G.place(k, { x: 44, y: 6, z: 5, yaw: 24 }); }
  })];
}
// ---- a bracket sign post: a barked post in a ring of stones, an arm out along +X at `z` on a curved knee brace,
// an iron cap, two eye hooks under the arm for a board's chains
export function signPost(h = 340, arm = 230, z = 290) {
  h = Math.round(h / 10) * 10; arm = Math.round(arm / 10) * 10; z = Math.round(z / 10) * 10;
  return ['vsignpost|' + [h, arm, z].join('|'), shape((G) => {
    const W = 0x4a2e1e, WD = 0x3a2216;
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; G.blob(Math.cos(a) * 16, Math.sin(a) * 16, 5, 9, 8, 7, i % 2 ? VC.stone : VC.stoneD, { e: 2.6, nu: 7, nv: 5 }); }
    G.tube([[0, 0, 0], [1.5, 0, h * 0.5], [0, 0, h]], (t) => 8 - t * 1.6, (t, a) => (Math.sin(a * 4 + t * 22) > 0.6 ? WD : W), { S: 8 }); G.lathe([[0, 0], [8, 0], [8.6, 3], [3, 9], [0, 10]], IRON, 8, [0, 0, h - 1]);
    G.box(arm / 2 - 6, 0, z, arm / 2 + 6, 5, 5.4, W); G.blob(arm, 0, z, 5, 6.4, 7, WD, { e: 3, nu: 6, nv: 5 });
    G.tube([[4, 0, z - 96], [arm * 0.22, 0, z - 52], [arm * 0.5, 0, z - 6]], 4, W, { S: 6 });
    for (const x of [arm * 0.26, arm * 0.9]) G.tube([[x, 0, z - 5], [x, 2, z - 9], [x, 0, z - 12], [x, -2, z - 9], [x, 0, z - 5]], 0.8, IRON, { S: 4 });
    for (const zz of [z - 4, z + 4]) G.lathe([[7.2, -1.4], [8.4, 0], [7.2, 1.4]], IRON, 8, [0, 0, zz], [1, 1], true);
  })];
}
// ---- a straw skep on its stand: a board on three legs, a dome of coiled straw rope, a little arched door with a
// landing board, a few bees on it
export function beehive(seed = 1) {
  return ['vbeehive2|' + (seed % 3), shape((G) => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; G.tube([[Math.cos(a) * 24, Math.sin(a) * 24, 0], [Math.cos(a) * 17, Math.sin(a) * 17, 40]], 3, VC.woodD, { S: 5 }); }
    G.lathe([[0, 40], [30, 40], [30, 44], [0, 44]], VC.wood, 10);
    const prof = [[25, 44]]; for (let i = 0; i <= 9; i++) { const t = i / 9, r = 25 * Math.cos(t * 1.45), z = 46 + t * 44; prof.push([r + 2.4, z + 2.2], [r, z + 4.6]); } prof.push([0, 92]);
    G.lathe(prof, (k) => (k % 2 ? dark(STRAW, 0.84) : STRAW), 14); G.blob(0, 0, 93, 4, 4, 3, dark(STRAW, 0.7), { nu: 6, nv: 4 });
    G.blob(25.4, 0, 51, 2, 5.4, 5.6, 0x2a1a10, { e: 2.4, nu: 6, nv: 4 }); G.box(30, 0, 44.8, 7, 7, 0.8, VC.wood);
    for (let i = 0; i < 3; i++) { const x = 26 + rnd(i, seed) * 9, y = (rnd(i, seed + 1) - 0.5) * 11; G.blob(x, y, 46.5, 1.6, 1, 1, 0xf2c23a, { nu: 5, nv: 3 }); G.blob(x - 1, y, 46.5, 0.8, 1.05, 1.05, 0x2a1a10, { nu: 4, nv: 3 }); }
  })];
}
// ---- a letter box on a post: a little house with a shingled roof, a brass slot and a door on the front (+X), a red
// flag on its side, a tuft of grass at the post's foot
export function letterBox(col = 0xc8392e) {
  return ['vletterbox2|' + hx(col), shape((G) => {
    G.tube([[0, 0, 0], [0, 0, 92]], 4.4, VC.woodD, { S: 7 }); G.tube([[0, 0, 62], [10, 0, 92]], 2.6, VC.woodD, { S: 5 });
    G.box(4, 0, 104, 16, 12, 12, (nx) => (nx > 0.5 ? mix(col, 0xffffff, 0.12) : col));
    for (const s of [-1, 1]) { const k = G.n; G.box(0, 0, 0, 18.5, 9.4, 1.2, 0x5a3a28); for (let i = -2; i <= 2; i++) G.box(i * 7, 9.6, 0.2, 0.5, 0.5, 1.2, 0x3a2216); G.place(k, { roll: -s * 38, x: 4, y: s * 6.6, z: 121.6 }); if (s < 0) G.map(k, ([x, y, z]) => [x, y, z]); }
    G.box(4, 0, 127.4, 19, 1.4, 1.4, 0x3a2216);
    G.box(20.3, 0, 108, 0.4, 7, 1.2, VC.brass); G.blob(20.4, 0, 100, 0.6, 6.4, 5, dark(col, 0.7), { e: 3, nu: 6, nv: 4 }); G.blob(21, 4, 100, 0.8, 0.9, 0.9, VC.brass, { nu: 5, nv: 3 });
    G.tube([[2, 12.4, 100], [2, 12.8, 122]], 0.8, IRON, { S: 4 }); G.box(-3, 12.8, 118, 5, 0.5, 3.6, 0xf2c23a);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; G.tube([[Math.cos(a) * 5, Math.sin(a) * 5, 0], [Math.cos(a) * 11, Math.sin(a) * 11, 12 + rnd(i) * 8]], 1.2, VC.grass, { S: 3 }); }
  })];
}
// ---- a wheelbarrow: a tapered plank tray, two handles running back to legs, a spoked wheel in a fork at the front
// (+X), earth and a trowel in it
export function wheelbarrow(seed = 1) {
  return ['vbarrow|' + (seed % 3), shape((G) => {
    const W = VC.wood, WD = VC.woodD;
    for (const s of [-1, 1]) { G.tube([[52, s * 7, 17], [10, s * 20, 30], [-62, s * 26, 44]], 2.8, WD, { S: 6 }); G.tube([[-24, s * 23, 36], [-28, s * 24, 0]], 2.6, WD, { S: 5 }); G.blob(-64, s * 26, 44.4, 5, 3.2, 3.2, 0x3a2216, { nu: 6, nv: 4 }); }
    G.tube([[-27, -24, 14], [-27, 24, 14]], 1.8, WD, { S: 5 });
    { const k = G.n; G.lathe([[0, -3], [3.4, -3.4], [3.4, 3.4], [0, 3]], WD, 8); G.lathe([[13.5, -2.4], [17, -2.4], [17.6, 0], [17, 2.4], [13.5, 2.4]], (i) => (i === 1 || i === 2 ? IRON : W), 14, [0, 0, 0], [1, 1], true); G.lathe([[13.5, 2.4], [13.5, -2.4]], W, 14, [0, 0, 0], [1, 1], true); for (let i = 0; i < 6; i++) { const a = i * 1.047; G.tube([[0, 0, 0], [Math.cos(a) * 14, Math.sin(a) * 14, 0]], 1.3, W, { S: 4, caps: false }); } G.place(k, { roll: 90, x: 52, z: 17.6 }); G.tube([[52, -8, 17.6], [52, 8, 17.6]], 1.4, IRON, { S: 4 }); }
    // the tray: floor and four sloped sides
    G.box(-4, 0, 34, 26, 18, 1.6, W);
    for (const s of [-1, 1]) { const k = G.n; G.box(0, 0, 9, 30, 1.4, 10, (nx, ny) => (Math.abs(ny) > 0.5 ? W : WD)); G.place(k, { roll: -s * 16, x: -4, y: s * 18, z: 34 }); }
    { const k = G.n; G.box(0, 0, 9, 1.4, 21, 10, W); G.place(k, { pitch: 20, x: 22, z: 34 }); } { const k = G.n; G.box(0, 0, 8, 1.4, 21, 9, W); G.place(k, { pitch: -8, x: -30, z: 34 }); }
    G.blob(-4, 0, 42, 24, 17, 8, 0x4a3424, { e: 2.4, nu: 10, nv: 5 }); G.blob(6, 4, 49, 7, 6, 4, 0x3a2a1c, { nu: 6, nv: 4 });
    G.tube([[-14, -6, 48], [-20, -10, 60]], 1.4, WD, { S: 4 }); G.blob(-11, -4, 46, 2, 3.4, 5, 0x8a8e96, { e: 2, nu: 5, nv: 4 });
  })];
}
// ---- a bird house on a pole: a little box with a pitched roof, a round door and a perch, a bird on the roof
export function birdHouse(col = 0x3a6a9a, h = 230) {
  h = Math.round(h / 10) * 10;
  return ['vbirdhouse2|' + hx(col) + '|' + h, shape((G) => {
    G.tube([[0, 0, 0], [1, 0, h * 0.5], [0, 0, h]], (t) => 4.6 - t * 1.4, VC.woodD, { S: 6 }); G.box(0, 0, h + 1, 13, 13, 1.4, VC.wood); for (const s of [-1, 1]) G.tube([[0, s * 3, h - 26], [0, s * 11, h]], 1.6, VC.woodD, { S: 4 });
    G.box(0, 0, h + 15, 11, 10, 13, col); G.blob(11.2, 0, h + 17, 0.6, 4, 4, 0x1a1410, { nu: 8, nv: 4 }); G.tube([[11, 0, h + 9], [18, 0, h + 9]], 0.8, VC.woodD, { S: 4 });
    for (const s of [-1, 1]) { const k = G.n; G.box(0, 0, 0, 14, 9, 1.2, 0x8a3a2a); G.place(k, { roll: -s * 40, y: s * 6.2, z: h + 32.6 }); } G.box(0, 0, h + 38.6, 14.4, 1.2, 1.2, 0x6a2a1e);
    G.blob(-2, 0, h + 43, 4.4, 3, 3.2, 0xc86a3a, { nu: 7, nv: 5 }); G.blob(1.6, 0, h + 46, 2.4, 2.2, 2.2, 0xc86a3a, { nu: 6, nv: 4 }); G.blob(4.2, 0, h + 45.6, 1.4, 0.6, 0.6, 0xf2c23a, { nu: 4, nv: 3 }); G.blob(-7, 0, h + 43.6, 3.4, 1.6, 0.8, 0x7a4a2a, { nu: 5, nv: 3 });
  })];
}
// ---- a watering can: a tin body with a rolled rim, a hoop handle over the top and a grip behind, a long spout with
// a rose on its end
export function wateringCan(col = 0x5a8a7a) {
  return ['vcan|' + hx(col), shape((G) => {
    G.lathe([[0, 0], [12, 0], [12.6, 1.4], [11.6, 24], [12.4, 25], [11.4, 26], [10.6, 24], [0, 23.4]], (k) => (k >= 3 && k < 6 ? dark(col, 0.7) : k >= 6 ? 0x3a6a7a : col), 12);
    G.tube([[10, 0, 8], [22, 0, 20], [32, 0, 31]], (t) => 3 - t * 1.2, col, { S: 6 }); { const k = G.n; G.lathe([[0, 0], [1.8, 0], [5, 4], [5, 5], [0, 5.4]], (i) => (i > 1 ? dark(col, 0.6) : col), 8); G.place(k, { pitch: 48, x: 31, z: 30 }); }
    G.tube([[-10, 0, 25], [-4, 0, 36], [6, 0, 36], [10, 0, 25]], 1.2, dark(col, 0.7), { S: 4 }); G.tube([[-11.6, 0, 22], [-19, 0, 17], [-12.2, 0, 7]], 1.2, dark(col, 0.7), { S: 4 });
  })];
}

// ---- a garden bench: two end frames (a front leg, a back leg that carries on up as the back's stile, a scrolled arm
// between them), four seat slats, a back of three slats under a curved top rail with a heart cut in it. Length along
// X; you sit facing +Y, the back is at -Y. The seat is at 44.
export function gardenBench(len = 200, wood = VC.woodL, frame = VC.woodD) {
  len = Math.round(len / 10) * 10;
  return ['vgbench|' + [len, hx(wood), hx(frame)].join('|'), shape((G) => {
    const hl = len / 2;
    for (const s of [-1, 1]) { const x = s * (hl - 8);
      G.tube([[x, 17, 0], [x, 16, 42]], 3.6, frame, { S: 6 }); G.tube([[x, -22, 0], [x, -18, 44], [x, -25, 96]], 3.6, frame, { S: 6 });
      G.tube([[x, -19, 62], [x, 4, 66], [x, 19, 61], [x, 19, 54], [x, 14, 56]], 2.6, frame, { S: 5 }); G.tube([[x, 16, 42], [x, 17, 60]], 2.6, frame, { S: 5 });
      G.box(x, -2, 39, 2.6, 18, 2.4, frame); G.tube([[x, 15, 14], [x, -20, 14]], 2, frame, { S: 5 }); }
    for (let i = 0; i < 4; i++) G.blob(0, -17 + i * 11.4, 43.6 - (i === 0 ? 1 : 0), hl + 4, 4.8, 1.8, i % 2 ? wood : dark(wood, 0.93), { e: 6, nu: 10, nv: 4 });
    for (let i = 0; i < 3; i++) { const k = G.n; G.blob(0, 0, 0, hl - 2, 1.6, 5, i % 2 ? dark(wood, 0.93) : wood, { e: 6, nu: 10, nv: 4 }); G.place(k, { roll: 8, y: -19.6 - i * 1.7, z: 56 + i * 12.4 }); }
    { const k = G.n; G.blob(0, 0, 0, hl + 2, 2, 7, frame, { e: 4, nu: 14, nv: 5, warp: (x, y, z) => [x, y, z + (1 - (x / hl) * (x / hl)) * 5] }); G.place(k, { roll: 8, y: -25.4, z: 95 }); }
    for (const s of [-1, 1]) G.blob(s * 2.6, -23.4, 99, 3.4, 0.9, 3.4, 0x2a1a12, { nu: 7, nv: 4 }); G.blob(0, -23.4, 95.6, 3.2, 0.9, 3.4, 0x2a1a12, { e: 1.2, nu: 6, nv: 4 });
  })];
}
// ---- a rope ladder from the ground to `h`: two ropes that sway a little, a wooden rung every 38 lashed on with
// darker cord, an iron hook at each rope's head. The ropes are at y = +-w/2; climb facing -X.
export function ropeLadder(h = 900, w = 52) {
  h = Math.round(h / 10) * 10;
  return ['vropeladder|' + h + '|' + w, shape((G) => {
    const RP = 0xa8885a, sway = (z) => Math.sin((z / h) * 3.1416) * 7;
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 16; i++) { const z = (i / 16) * h; pts.push([sway(z), s * (w / 2 + Math.sin(z / 90 + s) * 1), z]); } G.tube(pts, 2.4, (t, a) => (Math.sin(t * h * 0.35 + a * 2) > 0.2 ? RP : dark(RP, 0.82)), { S: 6 });
      G.tube([[sway(h), s * w / 2, h], [-6, s * w / 2, h + 10], [-14, s * w / 2, h + 4], [-14, s * w / 2, h - 6]], 1.6, IRON, { S: 4 }); G.blob(0, s * w / 2, 3, 4, 4, 3, dark(RP, 0.7), { nu: 6, nv: 4 }); }
    for (let z = 34; z < h - 10; z += 38) { G.tube([[sway(z), -w / 2 - 7, z], [sway(z), w / 2 + 7, z]], 2.5, z % 76 < 38 ? VC.woodD : VC.wood, { S: 6 }); for (const s of [-1, 1]) G.lathe([[3, -2.2], [3.9, 0], [3, 2.2]], 0x5a4428, 6, [sway(z), s * w / 2, z], [1, 1], true); }
  })];
}
// ---- bunting round a railing of radius R: a string that sags between n points and little triangular flags along it
// in five colours. Leaves out the stretch round angle `ga` (the ladder's opening).
export function buntingRing(R = 1070, n = 18, ga = 0) {
  R = Math.round(R / 10) * 10;
  return ['vbunting|' + [R, n, Math.round(ga * 100)].join('|'), shape((G) => {
    const cols = [0xc8392e, 0xf2c23a, 0x3a6a9a, 0x5a8a3a, 0xf2e4c6];
    for (let i = 0; i < n; i++) { const a0 = (i / n) * 6.2832, a1 = ((i + 1) / n) * 6.2832, am = (a0 + a1) / 2; if (Math.abs(Math.atan2(Math.sin(am - ga), Math.cos(am - ga))) < 3.1416 / n + 0.05) continue;
      const P = (t) => { const a = a0 + (a1 - a0) * t; return [Math.cos(a) * R, Math.sin(a) * R, -Math.sin(t * 3.1416) * 16]; };
      const pts = []; for (let k = 0; k <= 8; k++) pts.push(P(k / 8)); G.tube(pts, 0.7, 0x5a4428, { S: 3 });
      for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7, [x, y, z] = P(t), a = a0 + (a1 - a0) * t, tx = -Math.sin(a) * 9, ty = Math.cos(a) * 9, c = cols[(i * 3 + k) % 5]; G.fan(x, y, z - 8, [[x - tx, y - ty, z], [x + tx, y + ty, z], [x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4, z - 24]], c); } }
  })];
}
// ---- a hoist over a deck's edge: a post against the rail, a beam out along +X on a brace, a wooden pulley block at
// its end, a rope down to a wicker basket of apples hanging `drop` below and on down to a coil; the rope's other end
// tied off on a cleat on the post
export function hoist(drop = 500, reach = 110) {
  drop = Math.round(drop / 10) * 10;
  return ['vhoist|' + drop + '|' + reach, shape((G) => {
    const W = VC.woodD, RP = 0xc8b48a;
    G.tube([[0, 0, 0], [0, 0, 170]], 6, W, { S: 7 }); G.tube([[-6, 0, 158], [reach, 0, 166]], 5, W, { S: 7 }); G.tube([[0, 0, 96], [reach * 0.62, 0, 160]], 3.6, W, { S: 6 });
    { const k = G.n; G.lathe([[0, -3], [9, -3], [10, -1.4], [8, 0], [10, 1.4], [9, 3], [0, 3]], (i) => (i === 2 || i === 3 ? RP : VC.wood), 12); G.place(k, { roll: 90, x: reach - 6, z: 150 }); G.box(reach - 6, 0, 157, 2, 4.4, 8, IRON); }
    G.tube([[reach + 3, 0, 150], [reach + 3, 0, -drop + 46]], 1.1, RP, { S: 4 }); G.tube([[reach - 15, 0, 150], [8, 0, 70]], 1.1, RP, { S: 4 }); G.tube([[5, -6, 72], [8, 0, 66], [5, 6, 72]], 1.6, IRON, { S: 4 });
    // the basket: a woven tub with a rim, three cords up to a ring, apples
    const bz = -drop;
    G.lathe([[0, 0], [15, 0], [20, 22], [21.4, 23.4], [20, 25], [18, 22], [0, 20]], (i) => (i === 3 || i === 2 ? 0x8a6a3a : i > 4 ? 0x6a4a2a : 0xb8945a), 12, [reach + 3, 0, bz]);
    for (const z of [6, 12, 18]) G.lathe([[15.4 + z * 0.23, z - 1], [16.4 + z * 0.23, z], [15.4 + z * 0.23, z + 1]], 0x9a7a44, 12, [reach + 3, 0, bz], [1, 1], true);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; G.tube([[reach + 3 + Math.cos(a) * 19.6, Math.sin(a) * 19.6, bz + 24], [reach + 3, 0, bz + 47]], 0.8, RP, { S: 3 }); }
    for (const [x, y, c] of [[-6, 3, 0xc8392e], [5, -5, 0xd85a3a], [4, 7, 0x8ab83a], [-4, -7, 0xc8392e], [0, 0, 0xd8a03a]]) G.blob(reach + 3 + x, y, bz + 23 + (x === 0 ? 4 : 0), 5, 5, 4.6, c, { nu: 7, nv: 5 });
  })];
}
// ---- a spyglass on a tripod: three splayed legs to a brass head, a three-draw brass tube tipped up, its lens to +X
export function spyglass() {
  return ['vspyglass', shape((G) => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; G.tube([[Math.cos(a) * 34, Math.sin(a) * 34, 0], [Math.cos(a) * 3, Math.sin(a) * 3, 108]], 2.2, VC.woodD, { S: 5 }); G.lathe([[2.4, -2], [3.2, 0], [2.4, 2]], VC.brass, 6, [Math.cos(a) * 19, Math.sin(a) * 19, 52], [1, 1], true); }
    G.lathe([[0, 106], [6, 106], [6, 112], [3, 114], [3, 122], [0, 122]], VC.brass, 8);
    const k = G.n; G.lathe([[0, -34], [4, -34], [4, -10], [5, -10], [5, 14], [6.2, 14], [6.2, 40], [7.2, 40], [7.2, 44], [0, 43]], (i) => (i === 2 || i === 4 || i >= 6 ? dark(VC.brass, 0.72) : i === 8 ? 0x9ad0e8 : VC.brass), 10); G.lathe([[0, -34], [4.6, -34.6], [4.6, -37], [0, -37]], 0x2a2420, 10); G.place(k, { pitch: -70, z: 126 });
  })];
}
