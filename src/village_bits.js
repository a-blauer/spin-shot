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
