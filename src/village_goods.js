// Shop fittings and goods for the gnome village (NOTES 180): the things that were plain boxes. A panelled counter, a
// brass till, a pile of pointed hats, folded shirts, a rack of long guns, the jeweler's trays and stands, a revolver
// on its cloth, a box of shells, the smithy's hearth with its hood and stack, and the bellows.
// Same rules as village_shapes.js: UE frame (X the front, Y right, Z up, cm), each returns [key, build] for
// world.Shape(), keys carry every number the shape depends on. Things stand on z = 0. A counter's customer side is +X.
import { shape } from './propkit.js';
import { VC, dark, mix } from './village_shapes.js';

const hx = (c) => (c >>> 0).toString(16);
const q = (v, s = 10) => Math.round(v / s) * s;
const PAPER = 0xf0e6c8, INK = 0x3a2e22, STEEL = 0x5a6068, STEELD = 0x34383e;
const GEMS = [0xe0364a, 0x3aa0e8, 0x46c86a, 0xf2c23a, 0xb46ae8, 0xf08a3a, 0x7ae0d8, 0xf4f0f8];
// a cut stone: a crown over a pavilion, six sides, point down, sitting at z
const gem = (G, x, y, z, s, col) => { G.lathe([[0, 0], [2.6 * s, 2.6 * s], [1.7 * s, 3.9 * s], [0, 3.9 * s]], (k) => (k === 0 ? dark(col, 0.78) : k === 1 ? col : mix(col, 0xffffff, 0.45)), 6, [x, y, z]); };

// ---- a shop counter: a plinth, a framed and panelled front, a thick top with a brass edge that overhangs toward the
// customer on little corbels, a brass foot rail, shelves cut into the keeper's side. len along Y; the top is at z = 94.
export const COUNTER_TOP = 94;
export function shopCounter(len = 620, dep = 90, wood = VC.woodL, top = VC.woodD, rail = true) {
  len = q(len); dep = q(dep, 2);
  return ['vcounter|' + [len, dep, hx(wood), hx(top), rail ? 1 : 0].join('|'), shape((G) => {
    const hl = len / 2, hd = dep / 2, WD = dark(wood, 0.72), WM = dark(wood, 0.86);
    G.box(0, 0, 4, hd - 3, hl - 4, 4, WD);                                                            // plinth
    G.box(0, 0, 46, hd - 6, hl - 8, 38, (nx) => (nx < -0.5 ? dark(wood, 0.5) : wood));                // carcase (its keeper's side is the dark of the shelves)
    const n = Math.max(2, Math.round((len - 20) / 105)), pw = (len - 20) / n;
    for (let i = 0; i <= n; i++) G.box(hd - 5, -hl + 10 + i * pw, 46, 2, 5, 38, WM);                  // stiles
    for (const z of [11, 81]) G.box(hd - 5, 0, z, 2, hl - 8, 3.4, WM);                                // rails
    for (let i = 0; i < n; i++) { const py = -hl + 10 + (i + 0.5) * pw; G.blob(hd - 5.4, py, 46, 1.6, pw / 2 - 9, 28, WD, { e: 12, nu: 12, nv: 6 }); G.blob(hd - 4.6, py, 46, 1.4, pw / 2 - 17, 20, wood, { e: 12, nu: 12, nv: 6 }); }   // fielded panels
    for (const s of [-1, 1]) { G.box(0, s * (hl - 7), 46, hd - 8, 1.6, 36, WM); G.blob(0, s * (hl - 6.4), 46, hd - 16, 1.4, 26, WD, { e: 12, nu: 10, nv: 6 }); }   // ends
    for (const z of [32, 58]) G.box(-hd + 5.4, 0, z, 1, hl - 14, 1.3, wood);                          // shelf edges on the keeper's side
    for (let i = 1; i < 3; i++) G.box(-hd + 5.4, -hl + i * (len / 3), 46, 1, 1.4, 36, wood);
    for (let i = 0; i <= n; i++) { const cy = -hl + 10 + i * pw, k = G.n; G.box(0, 0, 0, 5, 2.6, 5, WM); G.place(k, { x: hd, y: cy, z: 80 }); G.blob(hd + 4, cy, 76.4, 3.4, 2.6, 3, WM, { e: 3, nu: 8, nv: 5 }); }   // corbels under the overhang
    G.blob(4, 0, 88.4, hd + 11, hl + 13, 5.6, top, { e: 14, nu: 20, nv: 6 });                         // the top
    G.box(hd + 13.6, 0, 88.4, 1.2, hl + 6, 2.2, VC.brass);                                            // brass along its edge
    if (rail) { G.tube([[hd + 15, -hl + 26, 15], [hd + 15, hl - 26, 15]], 2.6, VC.brass, { S: 8 }); for (let i = 0; i <= 3; i++) { const by = -hl + 30 + i * ((len - 60) / 3); G.tube([[hd - 3, by, 15], [hd + 15, by, 15]], 1.8, dark(VC.brass, 0.8), { S: 6 }); G.blob(hd + 15, by, 15, 3.6, 3.6, 3.6, VC.brass, { nu: 8, nv: 6 }); } }
  })];
}

// ---- a brass till: a drawer, a bellied body with rows of keys sloping to the keeper (-X), a crank, a little window
// on top showing the sum to the customer
export function till() {
  return ['vtill', shape((G) => {
    const B = VC.brass, BD = dark(VC.brass, 0.7), BL = mix(VC.brass, 0xffffff, 0.3);
    G.box(0, 0, 6, 25, 34, 6, (nx, ny, nz) => (nz > 0.5 ? BD : B)); G.box(-25.4, 0, 6, 0.6, 28, 4, BD); G.blob(-26.6, 0, 6, 1.6, 7, 1.6, BL, { e: 4, nu: 8, nv: 5 });   // drawer and pull
    G.blob(2, 0, 27, 21, 31, 16, B, { e: 4.5, nu: 16, nv: 10 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const k = G.n; G.lathe([[0, 0], [2.4, 0], [2.6, 1.4], [0, 1.6]], [0xf4ecd6, 0x23262c, 0xc8392e][r], 8); G.place(k, { x: -18 + r * 5.4, y: -20 + c * 8, z: 22 + r * 6.6, pitch: -38 }); }   // keys
    G.box(4, 0, 50, 9, 24, 9, (nx) => (nx > 0.5 ? PAPER : BD)); G.box(13.2, -9, 50, 0.3, 4, 5.4, INK); G.box(13.2, 2, 50, 0.3, 4, 5.4, INK); G.box(13.2, 12, 52.6, 0.3, 4, 1, INK); G.box(13.2, 12, 47.4, 0.3, 4, 1, INK);   // the sum, in its window
    G.blob(4, 0, 60, 10.6, 26, 2.4, B, { e: 6, nu: 12, nv: 5 }); G.lathe([[3, 0], [1.4, 3], [2.6, 5.4], [0, 8]], BL, 8, [4, 0, 62]);
    G.tube([[2, 31, 30], [2, 39, 30], [2, 39, 18]], 1.5, BD, { S: 6 }); G.blob(2, 39, 16, 3, 3, 3, 0x23262c, { nu: 8, nv: 6 });   // crank
    { const k = G.n; G.lathe([[0, 0], [9, 0], [10, 1], [8.4, 2], [0, 2.4]], BL, 12); for (let i = 0; i < 8; i++) G.blob(Math.cos(i * 0.785) * 6.4, Math.sin(i * 0.785) * 6.4, 2.2, 1, 1, 0.6, BD, { nu: 5, nv: 3 }); G.place(k, { x: 22.6, y: 0, z: 27, pitch: 90 }); }   // a rosette on the customer's side
  })];
}

// ---- one pointed gnome hat: a slumped cone with a rolled brim and a band
const gnomeHat = (G, col, band, bend = 1) => {
  G.tube([[0, 0, 2], [1.5 * bend, 0, 22], [7 * bend, 2 * bend, 44], [17 * bend, 5 * bend, 58], [27 * bend, 7 * bend, 60]], (t) => 27 * Math.pow(1 - t, 0.85) + 1.6, col, { S: 14 });
  G.lathe([[25, 0], [31, 1.4], [32, 4], [27, 6]], dark(col, 0.82), 16, [0, 0, 0], [1, 1], true);
  G.lathe([[26.4, 7], [27.4, 9], [25.2, 12]], band, 16, [0, 0, 0], [1, 1], true);
  G.blob(26, 0, 9.4, 1.4, 3, 3, VC.brass, { e: 4, nu: 6, nv: 5 });                                    // buckle
};
// ---- hats piled on the counter: two stacked askew, a third lying against them
export function hatPile(a = 0xc8392e, b = 0x3a6a8a, c = 0x5a8a3a) {
  return ['vhats|' + [a, b, c].map(hx).join('.'), shape((G) => {
    let k = G.n; gnomeHat(G, a, 0xf2e4c6, 1); G.place(k, { yaw: 20 });
    k = G.n; gnomeHat(G, b, 0xe8b830, 0.7); G.place(k, { x: 3, y: -2, z: 15, yaw: -70, roll: 5 });
    k = G.n; gnomeHat(G, c, 0x2a2420, 1.2); G.place(k, { x: 6, y: 56, z: 22, yaw: 150, roll: 62 });
    k = G.n; gnomeHat(G, 0xd8a03a, 0x8a2a2a, 0.5); G.place(k, { x: -4, y: -62, z: 0, yaw: 90 });
  })];
}
// ---- shirts folded and stacked, the top one showing its collar and buttons
export function foldedShirts(cols = [0xe8d8b0, 0x8a4a5a, 0x4a6a8a, 0xd8a03a]) {
  return ['vshirts|' + cols.map(hx).join('.'), shape((G) => {
    cols.forEach((c, i) => {
      const z = 4.4 + i * 8.6, k = G.n;
      G.blob(0, 0, 0, 28, 34, 4.3, c, { e: 7, nu: 14, nv: 6 }); G.box(0, 0, 0, 28.4, 0.5, 2.4, dark(c, 0.8));   // the fold down its middle shows at the edge
      G.blob(0, 27, 3.4, 9, 6, 1.6, mix(c, 0xffffff, 0.25), { e: 3, nu: 10, nv: 4 }); G.box(0, 22.6, 4.2, 0.5, 5, 0.5, dark(c, 0.7));   // collar
      if (i === cols.length - 1) for (let b = 0; b < 3; b++) G.blob(0, 12 - b * 13, 4.5, 1.3, 1.3, 0.6, 0xf4ecd6, { nu: 6, nv: 3 });
      G.place(k, { z, yaw: (i % 2 ? 4 : -3), x: (i % 2) * 2 });
    });
  })];
}

// ---- one long gun standing muzzle up against a board (x = 0 is the board's face): kind 0 a bolt rifle, 1 a lever
// rifle with a tube under the barrel, 2 a double shotgun; a cut stone set in its stock
const longGun = (G, y, L, kind, wood, stone) => {
  const z0 = 4, bz = z0 + 60;
  G.tube([[5, y, z0 + 2], [5.4, y, z0 + 26], [4.6, y, z0 + 50], [4, y, bz + 6]], (t) => 6.4 - t * 2.6, wood, { S: 8, flat: () => [0.62, 1.2] });   // stock
  G.box(5, y, z0 + 1.6, 4.2, 7.4, 1.6, 0x23262c);                                                   // butt plate
  gem(G, 9.4, y, z0 + 22, 1, stone);
  G.box(4, y, bz + 16, 3, 3.6, 12, STEELD);                                                          // receiver
  G.tube([[7.2, y, bz + 4], [10.4, y, bz + 6], [10.4, y, bz + 13], [7.2, y, bz + 15]], 0.8, STEEL, { S: 5 });   // guard
  if (kind === 2) { for (const s of [-1, 1]) G.tube([[3.6, y + s * 1.9, bz + 26], [3.6, y + s * 1.9, z0 + L]], 1.9, STEELD, { S: 7 }); G.box(5, y, bz + 46, 2.6, 4.4, 20, wood); G.box(1.6, y, bz + 29, 0.8, 1, 1.6, VC.brass); }
  else { G.tube([[3.6, y, bz + 26], [3.6, y, z0 + L]], 1.9, STEELD, { S: 7 }); G.box(4.6, y, bz + 50, 2.4, 3, 24, wood); G.box(3.6, y, z0 + L - 5, 0.6, 0.6, 2.4, STEEL);
    if (kind === 1) { G.tube([[6.4, y, bz + 30], [6.4, y, z0 + L - 12]], 1.4, STEEL, { S: 6 }); G.tube([[7, y, bz + 2], [11.6, y, bz - 6], [8, y, bz - 12], [6.4, y, bz - 4]], 0.9, VC.brass, { S: 5 }); }
    else { G.tube([[4, y, bz + 20], [4, y + 6, bz + 20], [5, y + 8, bz + 16]], 0.9, STEEL, { S: 5 }); G.blob(5, y + 8, bz + 15, 1.7, 1.7, 1.7, STEEL, { nu: 6, nv: 5 }); } }
};
// ---- the rack behind the gunsmith's counter: planks between two posts, a ledge the butts stand on, a brass peg
// holding each barrel, six long guns
export function gunRack(len = 520, n = 6, seed = 1) {
  len = q(len);
  return ['vgunrack|' + [len, n, seed % 5].join('|'), shape((G) => {
    const hl = len / 2, W = 0x4a3526, WD = 0x3a2a1e;
    for (const s of [-1, 1]) { G.box(-6, s * (hl + 10), 150, 9, 9, 150, WD); G.lathe([[13, 0], [14, 3], [8, 9], [5, 14], [0, 16]], WD, 4, [-6, s * (hl + 10), 300]); }
    for (let i = 0; i < 5; i++) G.box(-7, 0, 106 + i * 41, 5, hl + 2, 19.4, i % 2 ? W : dark(W, 0.9));          // planks, a shadow gap between each
    G.box(4, 0, 92, 12, hl + 2, 2.4, WD); for (let i = 0; i < 4; i++) G.box(2, -hl + 30 + i * ((len - 60) / 3), 84, 9, 2, 6, WD);   // the ledge and its brackets
    for (let i = 0; i < n; i++) {
      const y = -hl + (i + 0.5) * (len / n), kind = (i + seed) % 3, L = 196 + ((i * 7 + seed) % 3) * 16, k = G.n;
      longGun(G, 0, L, kind, [0x7a4a2a, 0x5a3a22, 0x8a5a34][i % 3], GEMS[(i + seed) % 6]); G.place(k, { y, z: 93, pitch: -3 });
      G.tube([[-2, y - 6, 93 + 60 + 44], [8, y - 6, 93 + 60 + 44], [8, y - 6, 93 + 60 + 47]], 1.3, VC.brass, { S: 5 }); G.tube([[-2, y + 6, 93 + 60 + 44], [8, y + 6, 93 + 60 + 44], [8, y + 6, 93 + 60 + 47]], 1.3, VC.brass, { S: 5 });   // a pair of pegs
    }
    G.box(-3, 0, 312, 9, hl + 16, 3, WD); G.box(4, 0, 316, 4, hl + 10, 1.4, VC.brass);                           // a cap rail
  })];
}

// ---- the jeweler's tray: a shallow box lined with velvet, twelve cut stones set out in rows, a loupe and tweezers beside it
export function gemTray(felt = 0x3a1e3a) {
  return ['vgemtray|' + hx(felt), shape((G) => {
    G.box(0, 0, 1.6, 28, 40, 1.6, 0x5a3a22); for (const s of [-1, 1]) { G.box(s * 28, 0, 3.6, 1.4, 41.4, 3.6, 0x6e4a2a); G.box(0, s * 40, 3.6, 28, 1.4, 3.6, 0x6e4a2a); }
    G.blob(0, 0, 3.6, 26, 38, 1, felt, { e: 10, nu: 12, nv: 4 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { G.blob(-16 + r * 16, -27 + c * 18, 4.8, 4.6, 4.6, 0.9, dark(felt, 0.7), { nu: 8, nv: 3 }); gem(G, -16 + r * 16, -27 + c * 18, 4.8, 1.25 + ((r + c) % 3) * 0.18, GEMS[(r * 4 + c) % 8]); }
    G.lathe([[7.4, 0], [8.4, 1.2], [8.4, 5], [7.4, 6], [6.4, 6], [6.4, 0.8]], VC.brass, 12, [42, -20, 0]); G.lathe([[0, 2.4], [6.4, 2.4]], 0xdfeee8, 12, [42, -20, 0]);   // loupe
    G.tube([[36, 6, 0.8], [44, 22, 1.4], [47, 30, 0.8]], 0.6, 0xc8ccd4, { S: 4 }); G.tube([[39, 5, 0.8], [45.6, 21.4, 1.4], [47, 30, 0.8]], 0.6, 0xc8ccd4, { S: 4 });   // tweezers
  })];
}
// ---- the jeweler's stand: three velvet steps, the best stones up on brass claws, a ring in an open box
export function gemStand(felt = 0x1e2e4a) {
  return ['vgemstand|' + hx(felt), shape((G) => {
    for (let i = 0; i < 3; i++) G.box(-15 - i * 5, 0, 4.6 + i * 9.2, 15 - i * 5, 34, 4.6, (nx, ny, nz) => (nz > 0.5 ? felt : dark(felt, 0.75)));   // three steps, the highest at the back
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 + (i % 2); j++) { const x = -5 - i * 10, y = -24 + j * (48 / (2 + (i % 2))), z = 9.2 * (i + 1); G.lathe([[2.4, 0], [1, 1.6], [1, 5]], VC.brass, 6, [x, y, z]); for (const a of [0, 2.1, 4.2]) G.tube([[x, y, z + 5], [x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, z + 8]], 0.35, VC.brass, { S: 3 }); gem(G, x, y, z + 6.4, 1.5 + (j % 2) * 0.3, GEMS[(i * 3 + j + 2) % 8]); }
    G.box(14, -14, 3, 7, 7, 3, 0x7a2a2a); { const k = G.n; G.box(0, 0, 3, 7, 7, 1.4, 0x7a2a2a); G.place(k, { x: 8, y: -14, z: 6.6, pitch: -70 }); } G.blob(14, -14, 6.4, 5.4, 5.4, 1, 0xf4ecd6, { e: 6, nu: 8, nv: 3 });   // ring box, open
    { const k = G.n; G.lathe([[2.6, -0.7], [3.4, 0], [2.6, 0.7]], VC.brass, 10, [0, 0, 0], [1, 1], true); G.place(k, { x: 14, y: -14, z: 10.4, roll: 90 }); } gem(G, 14, -14, 12.6, 0.9, GEMS[1]);
    G.tube([[10, 8, 0.8], [16, 14, 1], [12, 24, 0.8], [4, 22, 1], [6, 12, 0.8], [10, 8, 0.8]], 0.5, VC.brass, { S: 4 }); gem(G, 4, 22, 0.6, 1.1, GEMS[0]);   // a chain with a pendant
  })];
}

// ---- a revolver lying on its side on the counter cloth (the cloth is the map's)
export function counterRevolver() {
  return ['vcrevolver', shape((G) => {
    const k = G.n;
    G.box(0, 0, 0, 3, 9, 6, STEELD);                                                                  // frame
    { const j = G.n; G.lathe([[0, -6], [5.4, -6], [5.6, 6], [0, 6]], STEEL, 10); for (let i = 0; i < 6; i++) G.box(Math.cos(i * 1.047) * 5.5, Math.sin(i * 1.047) * 5.5, 0, 0.5, 0.9, 4.4, STEELD); G.place(j, { roll: 90, z: 1.4, y: 1 }); }   // cylinder, fluted
    G.tube([[0, 8, 3.4], [0, 34, 3.4]], 2.1, STEELD, { S: 8 }); G.box(0, 20, 0.4, 1.2, 12, 1.2, STEEL); G.box(0, 32.6, 6, 0.6, 1.2, 1.2, STEEL);   // barrel, rod, sight
    G.tube([[0, -7, -2], [0, -12, -9], [0, -15, -19]], (t) => 3.6 + t * 1.2, 0x7a4a2a, { S: 8, flat: () => [0.6, 1.1] }); G.blob(1.9, -12, -10, 0.5, 1, 1, VC.brass, { nu: 6, nv: 4 });   // grip and its medallion
    G.tube([[0, -5, -5.6], [0, -2, -11], [0, 4, -11], [0, 6, -5.6]], 0.7, STEEL, { S: 5 }); G.box(0, -8, 7, 1, 2.4, 2, STEEL);   // guard, hammer
    G.place(k, { pitch: 90, z: 3.2 });
  })];
}
// ---- a box of shells, open, its lid leaning against it
export function shellBox(col = 0x8a2a22) {
  return ['vshellbox|' + hx(col), shape((G) => {
    G.box(0, 0, 7, 19, 28, 7, (nx, ny, nz) => (nz > 0.5 ? 0x23262c : col)); G.box(19.4, 0, 8, 0.3, 16, 4, PAPER); G.box(19.7, 0, 9, 0.2, 11, 0.7, INK); G.box(19.7, -3, 6.6, 0.2, 7, 0.6, INK);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) G.lathe([[2.6, 0], [2.6, 7], [0, 7]], (k) => (k ? 0xd8a03a : 0xb8862e), 8, [-11 + r * 11, -21 + c * 10.4, 10]);
    { const k = G.n; G.box(0, 0, 0, 19, 28, 1.2, col); G.place(k, { x: -30, z: 13, pitch: 62 }); }
  })];
}

// ---- the smithy's hearth: a table of coursed stone with an ash arch in its front, an iron fire pan (the coals are the
// map's), a hood of riveted plate on four iron legs that draws up into a square stack with a cowl; tongs and a poker
// leaning on it. The fire's face is +Y... the hearth is 200 along X by 160 along Y, 100 high.
export function forgeHearth() {
  return ['vhearth3', shape((G) => {
    const ST = 0x7a7468, SD = 0x5e584e, SL = 0x8e887a, IR = 0x3e3a36, IRD = 0x2a2624;
    for (let c = 0; c < 4; c++) { const z = 12.5 + c * 25, n = 4 + (c % 2); for (let i = 0; i < n; i++) { const w = 200 / n, x = -100 + (i + 0.5) * w; G.blob(x, 0, z, w / 2 - 1, 80 - (c % 2), 11.8, [ST, SL, SD][(i + c) % 3], { e: 9, nu: 10, nv: 6 }); } }   // four courses, the joints staggered
    G.box(0, 0, 50, 97, 77, 49, SD);                                                                  // the mortar behind them
    G.blob(0, 80, 26, 30, 3, 26, 0x16120e, { e: 5, nu: 12, nv: 8 }); for (let i = 0; i < 7; i++) { const a = Math.PI * (i / 6); G.blob(Math.cos(a) * 34, 81, 26 + Math.sin(a) * 30 - 4, 6.4, 3, 6.4, SL, { e: 5, nu: 6, nv: 5 }); }   // the ash arch and its ring of stones
    G.box(0, 0, 101.4, 80, 60, 1.6, IRD); for (const s of [-1, 1]) { G.box(s * 80, 0, 104, 1.6, 61, 4, IR); G.box(0, s * 60, 104, 81, 1.6, 4, IR); }   // fire pan with a lip
    { let sd = 3; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 26; i++) { const x = (rn() - 0.5) * 130, y = (rn() - 0.5) * 92, r = 7 + rn() * 7; G.blob(x, y, 104 + rn() * 5 + (1 - Math.hypot(x / 70, y / 50)) * 7, r, r * 0.9, r * 0.62, rn() < 0.3 ? 0x3a2a22 : 0x1e1a18, { e: 2.6, nu: 6, nv: 4 }); } }   // coal heaped in the pan; the fire shows between the lumps (the map lights it)
    // the hood: a tapering box of plate, riveted along its seams, on four legs
    const hz = 196, hood = (u, v) => { const t = v, w = 112 - t * 74, d = 92 - t * 54, a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c), Math.abs(s)); return [(c / m) * w, (s / m) * d, hz + t * 120]; };
    G.surf(hood, 0, 1, 16, 0, 1, 4, (u, v) => (v < 0.26 ? IRD : IR), true);
    G.box(0, 0, hz - 2, 114, 94, 3, IRD);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { G.tube([[sx * 92, sy * 72, 100], [sx * 106, sy * 86, hz - 4]], 4.4, IRD, { S: 6 }); for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; G.blob(sx * (112 - t * 74) * 0.99, sy * (92 - t * 54) * 0.99, hz + t * 120, 2.6, 2.6, 2.6, 0x55504a, { nu: 5, nv: 4 }); } }
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { G.blob(-96 + i * 32, s * 93, hz + 5, 2.4, 2.4, 2.4, 0x55504a, { nu: 5, nv: 4 }); if (i < 6) G.blob(s * 113, -78 + i * 31, hz + 5, 2.4, 2.4, 2.4, 0x55504a, { nu: 5, nv: 4 }); }
    // the stack: square, two bands, a cowl on four straps
    G.box(0, 0, hz + 250, 38, 38, 132, (nx, ny, nz) => (Math.abs(ny) > 0.5 ? 0x5a5048 : 0x4e453e));
    for (const z of [hz + 150, hz + 300]) G.box(0, 0, z, 41, 41, 4, IRD);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) G.box(sx * 34, sy * 34, hz + 392, 2, 2, 12, IRD);
    G.lathe([[58, 0], [50, 6], [16, 22], [0, 26]], IRD, 4, [0, 0, hz + 402]);
    // tools: tongs and a poker leaning on the hearth's end, a shovel in the coal
    G.tube([[108, -40, 0], [104, -44, 60], [100, -48, 118]], 1.6, IRD, { S: 5 }); G.tube([[112, -34, 0], [104, -44, 60], [97, -54, 118]], 1.6, IRD, { S: 5 }); G.blob(104, -44, 60, 2.6, 2.6, 2.6, IR, { nu: 6, nv: 5 });
    G.tube([[110, 30, 0], [103, 26, 70], [99, 24, 122], [103, 22, 130], [99, 20, 126]], 1.5, IRD, { S: 5 });
  })];
}
// ---- the bellows: two pear-shaped boards with pleated leather between, a nozzle toward the hearth (+X), a weighted
// pole to pump it, on a trestle
export function bellows() {
  return ['vbellows', shape((G) => {
    const W = 0x6a3a22, WD = 0x3a2a1e, LE = 0x5a4632;
    for (const s of [-1, 1]) { G.tube([[-40, s * 26, 0], [-34, s * 22, 44]], 3.4, WD, { S: 6 }); G.tube([[26, s * 26, 0], [20, s * 22, 44]], 3.4, WD, { S: 6 }); } G.box(-7, 0, 44, 32, 24, 2.4, WD);   // trestle
    const pear = (z, h, c, k2 = 1) => G.blob(-8, 0, z, 46 * k2, 30 * k2, h, c, { e: 3, nu: 16, nv: 6, warp: (x, y, zz) => [x, y * (1 - Math.max(0, x) / 70), zz] });
    pear(49, 2.6, W); for (let i = 0; i < 5; i++) pear(54 + i * 5.4, 3.4, i % 2 ? LE : dark(LE, 0.78), 0.93 - (i % 2) * 0.07); pear(82, 2.6, W);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; G.blob(-8 + Math.cos(a) * 42, Math.sin(a) * 27 * (1 - Math.max(0, Math.cos(a)) * 0.6), 84.6, 1.6, 1.6, 0.9, VC.brass, { nu: 5, nv: 3 }); }   // tacks round the top board
    G.tube([[34, 0, 62], [62, 0, 60], [88, 0, 56]], (t) => 6 - t * 3, 0x3e3a36, { S: 8 });            // nozzle
    G.tube([[-40, 0, 85], [-64, 0, 104], [-96, 0, 112]], 2.6, WD, { S: 6 }); G.blob(-98, 0, 112, 4.4, 4.4, 4.4, W, { nu: 8, nv: 6 }); G.tube([[-90, 0, 110], [-90, 0, 78]], 0.7, 0x8a6a3a, { S: 4 }); G.lathe([[0, 0], [7, 0], [8, 5], [5, 13], [0, 14]], 0x5e584e, 8, [-90, 0, 64]);   // the pole, its cord and counterweight
  })];
}
// ---- the housing the waterwheel's axle runs into (90 along X, 80 along Y, 124 high): planked, strapped with iron, a
// hinged lid with a ring, a greased bearing collar where the axle comes in (-Y), and a crank arm out of its east side
// that lifts the bellows' pole
export function axleHouse() {
  return ['vaxlehouse', shape((G) => {
    const W = 0x5a4636, WD = 0x3a2a1e, IR = 0x2e2a28;
    for (let i = 0; i < 5; i++) { const x = -36 + i * 18; G.box(x, 0, 60, 8.6, 40, 60, (nx, ny, nz) => (i % 2 ? W : dark(W, 0.9))); }   // upright planks
    for (const s of [-1, 1]) for (const z of [18, 100]) { G.box(0, s * 40.6, z, 46, 0.8, 4, IR); for (let i = 0; i < 5; i++) G.blob(-36 + i * 18, s * 41.6, z, 1.8, 1, 1.8, 0x55504a, { nu: 5, nv: 4 }); }
    for (const s of [-1, 1]) for (const z of [18, 100]) G.box(s * 45.6, 0, z, 0.8, 41, 4, IR);
    G.box(0, 0, 122, 49, 44, 2.6, WD); G.box(0, -2, 125.4, 40, 34, 1.2, W); { const k = G.n; G.lathe([[5, -0.9], [6.4, 0], [5, 0.9]], IR, 10, [0, 0, 0], [1, 1], true); G.place(k, { x: 0, y: -6, z: 128, roll: 62 }); } for (const sx of [-1, 1]) G.box(sx * 26, 30, 126, 5, 5, 1, IR);   // lid, its ring, its hinges
    { const k = G.n; G.lathe([[16, 0], [18, 2], [18, 7], [12, 9], [9, 9]], IR, 14); for (let i = 0; i < 6; i++) G.blob(Math.cos(i * 1.047) * 15, Math.sin(i * 1.047) * 15, 8, 1.8, 1.8, 1.4, 0x55504a, { nu: 5, nv: 4 }); G.place(k, { roll: 90 }); G.place(k, { x: 0, y: -41, z: 62 }); }   // bearing collar on the stream side
    G.tube([[46, 0, 84], [58, 0, 84]], 4, IR, { S: 8 }); G.tube([[58, 0, 84], [60, 0, 100], [66, 0, 112]], 2.6, IR, { S: 6 }); G.blob(66, 0, 112, 3.6, 3.6, 3.6, IR, { nu: 8, nv: 6 });   // the crank and its arm
  })];
}
