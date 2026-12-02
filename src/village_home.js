// The Dressing Porch's furniture (NOTES 182): the things that were plain boxes, balls and discs. A dresser with its
// lamps and the things kept on it, a cushioned stool, terracotta pots, a round rug, the pergola's posts, and the roses
// that climb them and lie over the slats.
// Same rules as village_shapes.js: UE frame (X the front, Y right, Z up, cm), each returns [key, build] for
// world.Shape(). Everything stands on z = 0.
import { shape } from './propkit.js';
import { VC, dark, mix } from './village_shapes.js';

const hx = (c) => (c >>> 0).toString(16);
const rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const ROSES = [0xf08aa8, 0xc8392e, 0xf6f0e0];
// a rose: a cup of outer petals, a tighter heart, facing along +Z
const rose = (G, x, y, z, r, col, o = {}) => { const k = G.n; for (let i = 0; i < 5; i++) { const a = i * 1.257; G.blob(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 0, r * 0.62, r * 0.62, r * 0.42, i % 2 ? col : dark(col, 0.88), { nu: 6, nv: 4 }); } G.blob(0, 0, r * 0.3, r * 0.55, r * 0.55, r * 0.5, mix(col, 0xffffff, 0.18), { nu: 6, nv: 4 }); G.blob(0, 0, r * 0.62, r * 0.25, r * 0.25, r * 0.25, dark(col, 0.72), { nu: 5, nv: 3 }); G.place(k, { x, y, z, ...o }); };
const leaf = (G, x, y, z, r, col, yaw, pitch) => { const k = G.n; G.blob(r, 0, 0, r, r * 0.52, r * 0.14, col, { e: 1.6, nu: 6, nv: 3 }); G.place(k, { x, y, z, yaw, pitch }); };

// ---- the dresser: turned feet, a carcase of three long drawers with fielded fronts and two brass pulls each, a top
// that overhangs, a lace runner. On it: two lamps (a brass foot, a turned stem, a pleated shade), a jewellery box open
// with a string of pearls over its edge, a hairbrush, a scent bottle. Drawers face +X; the top is at DRESSER_TOP;
// the lamps' bulbs sit at y = +-DRESSER_LAMP_Y, z = DRESSER_BULB_Z (light them from the map).
export const DRESSER_TOP = 94, DRESSER_LAMP_Y = 58, DRESSER_BULB_Z = 126;
export function dresser(wood = 0x6a4428) {
  return ['vdresser2|' + hx(wood), shape((G) => {
    const WD = dark(wood, 0.7), WL = mix(wood, 0xffffff, 0.12), HD = 40, HL = 80;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) G.lathe([[0, 0], [4.4, 0], [5.6, 4], [3.4, 8], [5, 12], [6, 16], [0, 16]], WD, 8, [sx * (HD - 8), sy * (HL - 8), 0]);
    G.box(0, 0, 53, HD - 2, HL - 2, 37, (nx) => (nx > 0.5 ? WD : wood)); G.box(0, 0, 17.5, HD, HL, 1.8, WD);
    for (let d = 0; d < 3; d++) { const z = 30 + d * 23.5; G.blob(HD - 1.6, 0, z, 1.8, HL - 8, 10, wood, { e: 10, nu: 10, nv: 6 }); G.blob(HD - 0.6, 0, z, 1.4, HL - 16, 6.4, WL, { e: 10, nu: 10, nv: 6 }); }
    // pulls (built after, so each can be turned to face +X)
    for (let d = 0; d < 3; d++) for (const s of [-1, 1]) { const k = G.n; G.lathe([[0, 0], [3.6, 0], [3, 1.2], [1.2, 1.6], [1.2, 3], [2.8, 3.6], [2.4, 5], [0, 5.4]], VC.brass, 8); G.place(k, { pitch: 90, x: HD + 0.6, y: s * 38, z: 30 + d * 23.5 }); }
    G.blob(0, 0, 92, HD + 3, HL + 3, 2.2, WD, { e: 8, nu: 12, nv: 5 });
    G.box(0, 0, 94.3, 20, HL - 6, 0.4, 0xf2ead8); for (let i = -6; i <= 6; i++) for (const s of [-1, 1]) G.blob(s * 21, i * 11.4, 94.3, 3, 4.4, 0.4, 0xf2ead8, { nu: 6, nv: 2 });   // the runner, scalloped
    for (const s of [-1, 1]) { const y = s * DRESSER_LAMP_Y;
      G.lathe([[0, 94], [8, 94], [9, 96], [5, 99], [2, 101], [2, 106], [3.6, 109], [2, 112], [1.6, 122], [0, 122]], VC.brass, 10, [0, y, 0]);
      // a drum shade: the lit cloth is a Glow set by the map between these two brass hoops; ribs down it
      for (const z of [113.6, 138.4]) G.lathe([[12.6, z - 0.9], [13.9, z], [12.6, z + 0.9]], 0x8a5a2a, 14, [0, y, 0], [1, 1], true);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; G.tube([[Math.cos(a) * 13.4, y + Math.sin(a) * 13.4, 113.6], [Math.cos(a) * 13.4, y + Math.sin(a) * 13.4, 138.4]], 0.5, 0x8a5a2a, { S: 3, caps: false }); }
      for (let i = 0; i < 3; i++) { const a = i * 2.094; G.tube([[0, y, 121], [Math.cos(a) * 12.6, y + Math.sin(a) * 12.6, 137.8]], 0.45, VC.brass, { S: 3 }); }
    }
    // the jewellery box, open, lined; pearls over its edge; a ring or two
    G.box(4, 0, 99.2, 10, 15, 4.6, (nx, ny, nz) => (nz > 0.5 ? 0x3a1830 : 0x8a2a3a)); for (const s of [-1, 1]) { G.box(4, s * 15.4, 100, 10.6, 0.7, 5.6, 0x8a2a3a); G.box(4 + s * 10.2, 0, 100, 0.7, 15.4, 5.6, 0x8a2a3a); }
    { const k = G.n; G.box(0, 0, 9, 1, 15.6, 9, 0x8a2a3a); G.box(1, 0, 9, 0.4, 13.4, 7, 0x3a1830); G.box(-1.2, 0, 16, 0.4, 3, 1, VC.brass); G.place(k, { x: -6.6, z: 104.6, pitch: -12 }); }
    for (let i = 0; i < 12; i++) { const t = i / 11, px = 8 + t * 12, pz = t < 0.35 ? 105.4 + t * 2 : 106.2 - (t - 0.35) * 17; G.blob(px, -6 + Math.sin(t * 3.14) * 5, Math.max(95.4, pz), 1.1, 1.1, 1.1, 0xf8f4ec, { nu: 5, nv: 3 }); }
    G.lathe([[1.6, 0], [2.3, 0.7], [1.6, 1.4]], VC.brass, 8, [3, 6, 103.9], [1, 1], true); G.blob(5, 6, 104.9, 1.1, 1.1, 1.1, 0xe0364a, { nu: 5, nv: 3 });
    // a hairbrush and a scent bottle
    { const k = G.n; G.blob(0, 0, 1.2, 4.6, 8, 1.2, 0x5a3a28, { e: 2.4, nu: 8, nv: 4 }); G.tube([[0, -7, 1.2], [0, -19, 1.2]], 1.3, 0x5a3a28, { S: 5 }); for (let i = -1; i <= 1; i++) for (let j = -2; j <= 2; j++) G.box(i * 2.4, j * 2.6, 3.2, 0.4, 0.4, 1.2, 0xe8dcc0); G.place(k, { x: 12, y: -32, z: 94.5, yaw: 28 }); }
    G.lathe([[0, 0], [5, 0], [6, 3], [5, 8], [2, 10], [1.6, 12.6]], 0x7ac8d8, 8, [-8, 30, 94.5]); G.lathe([[1.6, 12.6], [2.6, 13], [2.6, 14.4], [0, 16.6]], VC.brass, 8, [-8, 30, 94.5]); G.tube([[-8, 30, 108], [-14, 30, 110]], 0.6, VC.brass, { S: 3 }); G.blob(-17, 30, 110, 3.2, 2.6, 2.6, 0xd86a8a, { nu: 6, nv: 4 });
  })];
}
// ---- a dressing stool: three turned legs splayed, a stretcher ring, a round cushion with piping and a button
export function stool(col = 0x8a3a4a) {
  return ['vstool|' + hx(col), shape((G) => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; G.tube([[Math.cos(a) * 22, Math.sin(a) * 22, 0], [Math.cos(a) * 17, Math.sin(a) * 17, 14], [Math.cos(a) * 12, Math.sin(a) * 12, 27]], (t) => 3 - Math.sin(t * 9) * 0.7, VC.woodD, { S: 6 }); }
    G.lathe([[14, 11], [16, 12.2], [14, 13.4]], VC.woodD, 12, [0, 0, 0], [1, 1], true); G.lathe([[0, 26], [21, 26], [22, 28], [0, 28]], VC.woodD, 14);
    G.blob(0, 0, 32, 23, 23, 5.4, col, { e: 2.6, nu: 16, nv: 6 }); G.lathe([[22.4, 31], [23.6, 32], [22.4, 33]], mix(col, 0xffd890, 0.6), 16, [0, 0, 0], [1, 1], true); G.blob(0, 0, 37, 2.4, 2.4, 1.2, mix(col, 0xffd890, 0.6), { nu: 6, nv: 3 });
  })];
}
// ---- a terracotta pot on its saucer: a flared wall, a rolled rim, a painted band, dark soil. The soil is at POT_SOIL.
export const POT_SOIL = 40;
export function flowerPot(col = 0xb8643a, band = 0xf2e4c6) {
  return ['vpot|' + hx(col) + '|' + hx(band), shape((G) => {
    G.lathe([[0, 0], [24, 0], [26, 1.4], [26, 3.4], [18, 3.4]], dark(col, 0.82), 14);
    G.lathe([[17, 3.4], [19, 14], [22.6, 30], [24.6, 37], [28.4, 37.6], [29, 41], [27.6, 44], [24.4, 44], [23.4, 40.4], [0, 40]], (k) => (k === 1 ? band : k >= 3 && k < 7 ? dark(col, 0.86) : k >= 8 ? 0x3a2a1e : col), 14);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; G.blob(Math.cos(a) * 21, Math.sin(a) * 21, 22, 1.2, 2.4, 3.6, dark(col, 0.7), { nu: 5, nv: 3 }); }
  })];
}
// ---- a round woven rug: rings of colour rising a little to the middle, a ring of diamonds, a border of little
// triangles, a fringe all round
export function roundRug(r = 150, a = 0x8a3a4a, b = 0xd8b878, c = 0x6a2a3a) {
  r = Math.round(r / 10) * 10;
  return ['vrug|' + [r, hx(a), hx(b), hx(c)].join('|'), shape((G) => {
    const k = r / 150;
    G.lathe([[0, 1.5], [30 * k, 1.5], [34 * k, 1.5], [78 * k, 1.4], [82 * k, 1.4], [118 * k, 1.3], [124 * k, 1.3], [146 * k, 1.1], [150 * k, 0.5], [150 * k, 0]], (i) => [c, b, a, b, c, b, a, dark(a, 0.7), dark(a, 0.7)][i], 40);
    for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.283, j = G.n; G.blob(0, 0, 0, 9 * k, 4.6 * k, 0.5, b, { e: 1, nu: 4, nv: 2 }); G.place(j, { x: Math.cos(an) * 100 * k, y: Math.sin(an) * 100 * k, z: 1.5, yaw: (an * 180) / Math.PI }); }
    for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.283 + 0.26; G.blob(Math.cos(an) * 56 * k, Math.sin(an) * 56 * k, 1.6, 5 * k, 5 * k, 0.5, b, { nu: 6, nv: 2 }); }
    for (let i = 0; i < 40; i++) { const an = (i / 40) * 6.283, j = G.n; G.blob(0, 0, 0, 4.4 * k, 3.4 * k, 0.4, b, { e: 1, nu: 3, nv: 2 }); G.place(j, { x: Math.cos(an) * 136 * k, y: Math.sin(an) * 136 * k, z: 1.3, yaw: (an * 180) / Math.PI }); }
    for (let i = 0; i < 72; i++) { const an = (i / 72) * 6.283 + rnd(i) * 0.03; G.tube([[Math.cos(an) * 149 * k, Math.sin(an) * 149 * k, 0.5], [Math.cos(an) * (158 + rnd(i, 2) * 4) * k, Math.sin(an) * (158 + rnd(i, 2) * 4) * k, 0.3]], 0.7, 0xe8dcc0, { S: 3 }); }
  })];
}
// ---- a pergola post: a square plinth with a chamfered cap, a shaft with a collar, a head block, and two knee braces
// under the beam, one each way along Y
export function porchPost(h = 340, wood = VC.woodD) {
  h = Math.round(h / 10) * 10;
  return ['vporchpost|' + h + '|' + hx(wood), shape((G) => {
    const WD = dark(wood, 0.78);
    G.box(0, 0, 20, 13, 13, 20, WD); G.blob(0, 0, 41, 15, 15, 2.6, wood, { e: 6, nu: 8, nv: 4 });
    G.tube([[0, 0, 42], [0, 0, h - 14]], 8.6, wood, { S: 8 }); for (const z of [58, h - 74]) G.lathe([[8.8, z - 3], [10.6, z], [8.8, z + 3]], WD, 8, [0, 0, 0], [1, 1], true);
    G.box(0, 0, h - 8, 12, 12, 8, WD);
    for (const s of [-1, 1]) { G.tube([[0, s * 6, h - 78], [0, s * 34, h - 52], [0, s * 62, h - 6]], 4.2, wood, { S: 6 }); G.blob(0, s * 62, h - 5, 5.4, 6, 5, WD, { nu: 6, nv: 4 }); }
  })];
}
// ---- a rose climbing a post: two canes that wind up round it from the ground, leaves in pairs all the way, roses
// where it has the sun. Round a post of radius pr, to height h.
export function climbingRose(h = 320, pr = 10, seed = 1) {
  h = Math.round(h / 10) * 10;
  return ['vclimber|' + [h, pr, seed % 5].join('|'), shape((G) => {
    for (let c = 0; c < 2; c++) {
      const P = (t) => { const a = t * (5.2 + c) + c * 3.1 + seed, r = pr + 4 + Math.sin(t * 11 + c) * 2.4 + (t < 0.08 ? (0.08 - t) * 160 : 0); return [Math.cos(a) * r, Math.sin(a) * r, t * h * (c ? 0.9 : 1)]; };
      const pts = []; for (let i = 0; i <= 26; i++) pts.push(P(i / 26)); G.tube(pts, (t) => 2.3 - t * 1.4, 0x5a4a2a, { S: 5 });
      for (let i = 1; i < 30; i++) { const t = i / 30 + rnd(i, seed + c) * 0.02, [x, y, z] = P(t), a = Math.atan2(y, x) + (rnd(i, seed + 7) - 0.5) * 1.6; leaf(G, x, y, z, 9 + rnd(i, seed + 3) * 5, i % 3 ? VC.leaf : VC.leaf2, (a * 180) / Math.PI, -20 + rnd(i, seed + 5) * 50);
        if (i % 4 === (c ? 1 : 3) && t > 0.2) { const rr = 5.6 + rnd(i, seed + 9) * 2.4; rose(G, x + Math.cos(a) * 10, y + Math.sin(a) * 10, z + 3, rr, ROSES[(i + seed + c) % 3], { yaw: (a * 180) / Math.PI, pitch: 70 }); } }
    }
  })];
}
// ---- roses lying over the pergola's slats: two long canes wandering along Y, leaves, and roses nodding down
export function roseSwag(len = 700, wid = 300, seed = 1) {
  len = Math.round(len / 20) * 20; wid = Math.round(wid / 20) * 20;
  return ['vswag2|' + [len, wid, seed % 5].join('|'), shape((G) => {
    for (let c = 0; c < 3; c++) {
      const P = (t) => [Math.sin(t * (5 + c * 1.7) + c * 2 + seed) * wid * 0.36 + (c - 1) * wid * 0.12, (t - 0.5) * len, 4 + Math.sin(t * 23 + c) * 2.4];
      const pts = []; for (let i = 0; i <= 30; i++) pts.push(P(i / 30)); G.tube(pts, 2, 0x5a4a2a, { S: 5 });
      for (let i = 1; i < 44; i++) { const t = i / 44, [x, y, z] = P(t), a = rnd(i, seed + c * 3) * 6.283; leaf(G, x, y, z + 1, 15 + rnd(i, seed + 2) * 9, (i + c) % 3 ? VC.leaf : VC.leaf2, (a * 180) / Math.PI, -8 + rnd(i, seed + 4) * 16);
        if (i % 5 === c + 1) { const rr = 6 + rnd(i, seed + 6) * 3, col = ROSES[(i + c) % 3]; if (i % 2) { G.tube([[x, y, z], [x + 3, y + 2, z - 12], [x + 4, y + 3, z - 22]], 0.8, 0x4a6a2a, { S: 3 }); rose(G, x + 4, y + 3, z - 24, rr, col, { pitch: 180 }); } else rose(G, x + Math.cos(a) * 8, y + Math.sin(a) * 8, z + 3, rr, col); } }
    }
  })];
}
