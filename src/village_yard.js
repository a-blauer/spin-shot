// The Hall of Records' desk (NOTES 181): the things that were plain boxes. The town's
// ledger, an inkwell and quills, the sealing kit, a pile of scrolls, a stack of old ledgers, a case of medals.
// Same rules as village_shapes.js: UE frame (X the front, Y right, Z up, cm), each returns [key, build] for
// world.Shape(). Desk things stand on z = 0 (set them on the desk top).
import { shape } from './propkit.js';
import { VC, dark, mix } from './village_shapes.js';

const hx = (c) => (c >>> 0).toString(16);
const PAPER = 0xf0e6c8, PAPERD = 0xd8caa4, INK = 0x3a2e22, WAX = 0xb02a3a;

// ---- the town's book, open: a leather cover with brass corners, two thick blocks of pages bowed up from the gutter,
// lines of writing with a red capital on each page, a wax seal, a ribbon out over the back edge
export function ledgerOpen(cover = 0x6a2030) {
  return ['vledger|' + hx(cover), shape((G) => {
    G.box(0, 0, 1.6, 38, 62, 1.6, cover); for (const sx of [-1, 1]) for (const sy of [-1, 1]) G.box(sx * 35, sy * 59, 1.7, 3.4, 3.4, 1.8, VC.brass);
    for (const s of [-1, 1]) {
      G.box(0, s * 30, 4.6, 35, 28, 1.6, PAPERD);                                                    // the edges of the pages below
      G.blob(0, s * 30, 6.4, 35, 28.5, 4.2, PAPER, { e: 5, nu: 14, nv: 8, warp: (x, y, z) => [x, y, z + (z > 6.4 ? -Math.abs(y - s * 30) * 0.035 + (28 - Math.abs(y)) * 0.02 : 0)] });
      for (let l = 0; l < 8; l++) G.box(24 - l * 6.6, s * 30 + (l === 7 ? -5 : 0), 10.5, 0.55, l === 7 ? 13 : 19, 0.35, INK);
      G.box(29.5, s * 30 - 17, 10.5, 2.4, 2.2, 0.4, WAX);                                            // a red capital
    }
    G.box(0, 0, 6.6, 35, 1.1, 2.6, dark(PAPERD, 0.8));                                               // the gutter
    G.lathe([[0, 0], [5, 0], [5.6, 0.9], [3.2, 1.4], [0, 1.2]], (k) => (k < 2 ? WAX : dark(WAX, 0.8)), 10, [-20, 46, 10.3]);   // the seal
    G.tube([[10, 0, 9.4], [-30, 1, 9.6], [-39, 2, 7], [-42, 3, 1]], 1.5, 0xc8392e, { S: 4, flat: () => [1, 0.3] });
  })];
}
// ---- an inkwell with a quill standing in it, a second quill on a pen rest beside it
export function inkQuills() {
  return ['vinkquill', shape((G) => {
    G.lathe([[0, 0], [9, 0], [10, 2], [10, 8], [6, 11], [5, 13]], 0x1a1a2a, 10); G.lathe([[5, 13], [6.4, 13.4], [6.4, 15], [4.4, 15.4], [0, 14.2]], (k) => (k === 3 ? 0x0c0c14 : VC.brass), 10);
    const quill = (col) => { const k = G.n; G.tube([[0, 0, 0], [0, 0, 44]], (t) => 0.9 - t * 0.5, 0xe8dcc0, { S: 4 }); G.blob(0, 0, 30, 0.5, 5.5, 16, col, { e: 2.4, nu: 8, nv: 6, warp: (x, y, z) => [x + (z - 30) * (z - 30) * 0.012, y * (z > 30 ? 1 : 0.8), z] }); return k; };
    G.place(quill(0xf6efe0), { z: 5, roll: 16, pitch: -10 });
    for (const y of [16, 30]) G.box(-4, y + 7, 2, 4, 1.2, 2, VC.woodD); G.box(-4, 30, 0.6, 4.6, 9, 0.6, VC.woodD);   // pen rest
    G.place(quill(0x8aa0c8), { x: -4, y: 4, z: 4.6, roll: -90 });
  })];
}
// ---- the sealing kit: a candle stub in a brass dish, a stick of red wax, the brass seal with its turned handle, drips
export function sealKit() {
  return ['vsealkit', shape((G) => {
    G.lathe([[0, 0], [11, 0], [13, 3], [12, 3.4], [9.6, 1.4], [0, 1.4]], VC.brass, 12); G.tube([[12, 0, 2.4], [18, 0, 5], [15, 0, 8], [12.6, 0, 4]], 0.9, VC.brass, { S: 4 });
    G.lathe([[0, 1.4], [4.4, 1.4], [4.6, 13], [3.6, 14], [0, 13.4]], 0xf2e8cc, 8); G.blob(3.9, 1.6, 9, 1.1, 1.3, 4, 0xf2e8cc, { nu: 5, nv: 4 }); G.tube([[0, 0, 13.4], [0.4, 0, 16]], 0.4, INK, { S: 3 });
    G.blob(0.3, 0, 19.4, 1.8, 1.8, 4, 0xffd24a, { nu: 6, nv: 5 }); G.blob(0.3, 0, 18.6, 1, 1, 2.2, 0xfff2b0, { nu: 5, nv: 4 });
    { const k = G.n; G.box(0, 0, 0, 2, 12, 2, WAX); G.box(0, 12.4, 0, 1.7, 1.2, 1.7, dark(WAX, 0.6)); G.place(k, { x: 6, y: 26, z: 2, yaw: 24 }); }
    G.lathe([[0, 0], [6.4, 0], [6.4, 3], [3, 4.4], [2.4, 8], [4.6, 11], [5, 16], [3.4, 19.6], [0, 20]], (k) => (k < 3 ? VC.brass : 0x6a3a22), 10, [-12, 22, 0]);
    for (const [x, y, r] of [[16, 16, 2.6], [-2, 36, 1.8], [18, 30, 1.4]]) G.blob(x, y, 0.5, r, r * 0.9, 0.7, WAX, { nu: 6, nv: 3 });
  })];
}
// ---- a pile of rolled deeds tied with ribbon, three under two under one, and one half unrolled beside them
export function scrollPile(seed = 1) {
  return ['vscrolls|' + (seed % 4), shape((G) => {
    const rib = [0xc8392e, 0x2a4a7a, 0x3a6a3a, 0x8a5a2a];
    const roll = (x, z, len, i) => { G.tube([[x, -len, z], [x, len, z]], 5, (t, a) => (Math.sin(a * 1 + i) > 0.82 ? PAPERD : PAPER), { S: 8 }); for (const e of [-1, 1]) G.blob(x, e * (len + 0.2), z, 3, 0.5, 3, dark(PAPERD, 0.7), { nu: 6, nv: 3 }); G.lathe([[5.3, -1.6], [5.7, 0], [5.3, 1.6]], rib[(i + seed) % 4], 8, [0, 0, 0], [1, 1], true); };
    const rows = [[-10, 5, 24], [0, 5, 27], [10, 5, 23], [-5, 13.6, 25], [5, 13.6, 22], [0, 22.2, 24]];
    rows.forEach(([x, z, len], i) => { const k = G.n; G.lathe([[5.3, -1.6], [5.8, 0], [5.3, 1.6]], rib[(i + seed) % 4], 8, [0, 0, 0], [1, 1], true); G.place(k, { roll: 90, x, y: (i % 2 ? 4 : -5), z }); G.tube([[x, -len, z], [x, len, z]], 5, PAPER, { S: 8 }); for (const e of [-1, 1]) { G.blob(x, e * (len + 0.2), z, 3.2, 0.5, 3.2, dark(PAPERD, 0.72), { nu: 6, nv: 3 }); } });
    // the unrolled one: a sheet lying flat between two curls, a few lines on it
    G.box(30, 0, 0.5, 13, 21, 0.5, PAPER); for (const s of [-1, 1]) G.tube([[30 + s * 14, -21, 2.6], [30 + s * 14, 21, 2.6]], 2.6, PAPERD, { S: 6 });
    for (let l = 0; l < 5; l++) G.box(38 - l * 4, l === 4 ? -6 : 0, 1.1, 0.5, l === 4 ? 9 : 15, 0.2, INK); G.blob(22, 12, 1.2, 2.6, 2.6, 0.6, WAX, { nu: 6, nv: 3 });
  })];
}
// ---- three old ledgers stacked askew, raised bands on their spines, a strap and buckle round the top one
export function ledgerStack() {
  return ['vledgerstack', shape((G) => {
    let z = 0; [[0x2a4a7a, 30, 22, 5, 6], [0x3a5a2a, 27, 20, 4.4, -9], [0x8a5a2a, 25, 18, 4, 14]].forEach(([c, w, d, h, yaw], i) => {
      const k = G.n; G.box(0, 0, 0, d, w, h, c); G.box(0.8, 0, 0, d - 0.4, w - 1.2, h - 1.1, PAPERD); G.box(-d + 0.2, 0, 0, 0.6, w, h, dark(c, 0.8));
      for (const y of [-0.6, 0, 0.6]) G.box(-d - 0.2, y * w, 0, 0.7, 1, h, dark(c, 0.62)); G.box(-d - 0.3, w * 0.3, 0, 0.5, 3, h * 0.5, VC.brass);
      if (i === 2) { G.box(0, -4, 0, d + 0.5, 2, h + 0.5, 0x4a2e1e); G.box(d + 0.7, -4, 0, 0.5, 2.8, 2.2, VC.brass); }
      G.place(k, { yaw, z: z + h, x: i * 1.5 }); z += h * 2;
    });
  })];
}
// ---- a case of medals, open: a shallow box lined with velvet, three medals on their ribbons, the lid stood up behind
export function medalCase() {
  return ['vmedals', shape((G) => {
    G.box(0, 0, 2.4, 14, 24, 2.4, (nx, ny, nz) => (nz > 0.5 ? 0x2a2a52 : VC.woodD)); for (const s of [-1, 1]) { G.box(s * 13.4, 0, 3.2, 0.7, 24, 3.2, VC.woodD); G.box(0, s * 23.4, 3.2, 14, 0.7, 3.2, VC.woodD); }
    { const k = G.n; G.box(0, 0, 14, 1, 24, 14, VC.woodD); G.box(1, 0, 14, 0.4, 21, 11.4, 0x2a2a52); G.box(-1.2, 0, 26, 0.5, 5, 1.2, VC.brass); G.place(k, { x: -14.6, z: 4.4, pitch: -14 }); }
    [[0xc8392e, VC.brass], [0x2a6a8a, 0xd8dce4], [0x3a8a4a, 0xb87a4a]].forEach(([rc, mc], i) => { const y = (i - 1) * 15; G.box(-5, y, 5, 5, 3, 0.4, rc); G.box(-5, y, 5.2, 5, 0.9, 0.4, mix(rc, 0xffffff, 0.5)); G.lathe([[0, 0], [5, 0], [5.4, 0.8], [3.6, 1.3], [0, 1.6]], (k) => (k > 1 ? mix(mc, 0xffffff, 0.3) : mc), 10, [5, y, 4.8]); });
  })];
}
