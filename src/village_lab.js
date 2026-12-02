// The Mutation Bench's furniture (NOTES 179): a gunsmith's bench that a mycologist has taken over. A rifle lies in a
// cradle with mycelium creeping over it under a brass injector arm; round it are corked bottles, caged specimens,
// growth dishes, a microscope, a balance, a book and a mortar; behind stands the spore vat's brass frame.
// Same rules as village_shapes.js: UE frame (X the front, Y right, Z up, cm), each returns [key, build] for
// world.Shape(), keys carry every number the shape depends on. Things stand on z = 0. The customer stands on the -X
// side of the bench, so labels, gauges and drawer fronts face -X.
import { shape } from './propkit.js';
import { VC, dark, mix } from './village_shapes.js';

const hx = (c) => (c >>> 0).toString(16);
const CORK = 0xb08a5a, PAPER = 0xf0e6c8, INK = 0x4a3a2a, STEEL = 0x5a6068, STEELD = 0x34383e, RUBBER = 0x2a2a2e, MYC = 0xe6eed6;
// a little mushroom: a stem and a domed cap, standing at [x, y, z]
const cap = (G, x, y, z, s, col, stem = 0xe8dcc0) => {
  G.lathe([[0.9 * s, 0], [0.7 * s, 3 * s], [0.8 * s, 5 * s]], stem, 6, [x, y, z]);
  G.lathe([[2.6 * s, 4.6 * s], [2.9 * s, 5.4 * s], [2.2 * s, 7 * s], [0.9 * s, 8 * s], [0, 8.2 * s]], col, 8, [x, y, z]);
};

// ---- the bench: a thick top on two pedestals of drawers, a foot rail between them, a leather mat in the middle.
// len along Y, dep along X; the top is at z = 83.
export const BENCH_TOP = 83;
export function mutationBench(len = 600, dep = 190) {
  return ['vlabbench|' + [len, dep].join('|'), shape((G) => {
    const W = 0x6e4a2a, WD = 0x4a2e18, WL = 0x8a6238;
    G.blob(0, 0, 77, dep / 2, len / 2, 6, W, { e: 12, nu: 20, nv: 6 });                               // the top: one thick slab
    G.box(0, 0, 69.5, dep / 2 - 8, len / 2 - 10, 2.5, WD);                                            // the apron under it
    for (const sy of [-1, 1]) G.box(-dep / 2 + 3, sy * (len / 2 - 16), 77, 1.2, 9, 4.4, VC.brass);    // brass corner straps
    G.box(-dep / 2 + 9, 0, 83.2, 3, len / 2 - 60, 0.5, VC.brass);                                     // a brass rule let into the customer's edge
    for (let k = -6; k <= 6; k++) G.box(-dep / 2 + 9, k * (len / 2 - 60) / 6.2, 83.5, 2.2 + (k % 2 ? 0 : 0.8), 0.5, 0.3, INK);
    // pedestals: three drawers each, a brass pull and a paper label on every one
    for (const sy of [-1, 1]) {
      const py = sy * (len / 2 - 78), pw = 62;
      G.box(4, py, 34, dep / 2 - 16, pw, 34, (nx, ny, nz) => (nz > 0.5 ? WD : nx < -0.5 ? W : dark(W, 0.86)));
      G.box(4, py, 2, dep / 2 - 12, pw + 4, 2, WD);                                                   // plinth
      for (let d = 0; d < 3; d++) {
        const dz = 14 + d * 21;
        G.box(-dep / 2 + 19.2, py, dz, 1.6, pw - 7, 8.6, WL);
        G.blob(-dep / 2 + 16.6, py + pw * 0.38, dz, 2.2, 3, 3, VC.brass);                             // pull
        G.box(-dep / 2 + 17.4, py - pw * 0.2, dz + 1, 0.4, 13, 4.4, PAPER); G.box(-dep / 2 + 17.1, py - pw * 0.2, dz + 1.6, 0.3, 9, 0.6, INK); G.box(-dep / 2 + 17.1, py - pw * 0.26, dz - 0.4, 0.3, 6, 0.6, INK);
      }
    }
    G.tube([[-dep / 2 + 30, -(len / 2 - 140), 12], [-dep / 2 + 30, len / 2 - 140, 12]], 2.6, VC.brass, { S: 8 });   // foot rail
    G.box(10, 0, 22, dep / 2 - 30, len / 2 - 142, 1.6, WD);                                           // a low shelf between the pedestals
    for (const [sx2, sy2, r, c] of [[-10, -70, 13, 0x8a7a5a], [20, -30, 16, 0x7a6a4a], [-6, 20, 12, 0x9a8a62], [26, 70, 15, 0x8a7a5a]]) {   // sacks of spawn and a crock on it
      G.blob(sx2, sy2, 23.6 + r * 0.8, r, r, r * 0.8, c, { e: 3, nu: 10, nv: 7 }); G.lathe([[r * 0.34, 0], [r * 0.2, 2.4], [r * 0.4, 5]], dark(c, 0.8), 8, [sx2, sy2, 23.6 + r * 1.5]);
    }
    // the leather mat the work lies on, stitched round its edge
    G.blob(4, 0, 83.4, 62, 150, 0.9, 0x2e4a3a, { e: 10, nu: 20, nv: 4 });
    for (let k = 0; k < 44; k++) { const t = k / 44, a = t * Math.PI * 2, ex = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.25), ey = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.25); G.box(4 + ex * 58, ey * 146, 84.3, 0.9, 0.9, 0.25, 0xd8c890); }
  })];
}

// ---- the work itself: a rifle in a wooden cradle, mycelium threading over it and caps fruiting from its steel, under
// a jointed brass arm that holds a glass ampoule over the breech. Its long axis is Y (muzzle to +Y); stands on z = 0.
export function mutationRig(glow = 0x5fd8a8) {
  return ['vlabrig2|' + hx(glow), shape((G) => {
    const W = 0x7a5232, WD = 0x4a2e18;
    // the cradle: two forked rests on a base board
    G.box(0, 4, 1.4, 13, 78, 1.4, WD);
    for (const cy of [-52, 46]) {
      G.box(0, cy, 8, 4.5, 3, 6.6, W);
      for (const s of [-1, 1]) { const k = G.n; G.box(0, 0, 5, 1.6, 3, 5.6, W); G.place(k, { x: s * 4.6, y: cy, z: 13.4, roll: 0, pitch: s * 24 }); }
      G.box(0, cy, 14.4, 3.2, 3.2, 0.6, 0x7a2a2a);                                                    // felt in the fork
    }
    // the rifle
    const gz = 19.4;
    G.tube([[0, 12, gz + 1.6], [0, 96, gz + 1.6]], 2.3, STEELD, { S: 8 }); G.tube([[0, 90, gz + 1.6], [0, 99, gz + 1.6]], 3, STEEL, { S: 8 });   // barrel and muzzle ring
    G.box(0, 34, gz - 1.6, 3.4, 22, 2.4, W);                                                          // fore-end
    G.box(0, 0, gz + 1, 3.6, 16, 5, (nx, ny, nz) => (nz > 0.5 ? STEEL : STEELD));                     // receiver
    G.box(0, -3, gz + 6.6, 1.2, 9, 0.9, STEELD); G.box(0, 84, gz + 4.8, 0.7, 1.4, 1.6, STEELD); G.box(0, -10, gz + 7.4, 1.8, 1.2, 1.2, STEELD);   // rail, front post, rear notch
    G.box(3.9, 2, gz + 2.4, 0.5, 4.5, 1.6, 0x16181c); G.blob(4.6, -8, gz + 2, 1.4, 1.4, 1.4, STEEL);  // port and bolt knob (on the side away from the customer)
    { const k = G.n; G.box(0, 0, -5.5, 2.4, 3.6, 6.5, STEELD); G.place(k, { x: 0, y: 4, z: gz - 3.6, roll: -8 }); }   // magazine
    { const k = G.n; G.blob(0, 0, -5, 2.6, 3.4, 6.6, WD, { e: 4, nu: 8, nv: 6 }); G.place(k, { x: 0, y: -15, z: gz - 3, roll: 22 }); }   // grip
    G.tube([[0, -8, gz - 4.2], [0, -6, gz - 8.4], [0, -1, gz - 8.6], [0, 0, gz - 4.2]], 0.7, STEEL, { S: 5 });   // trigger guard
    G.tube([[0, -15, gz + 1.4], [0, -40, gz + 0.4], [0, -66, gz - 2.6]], (t) => 4 + t * 1.6, W, { S: 8, flat: () => [0.72, 1.25] });   // stock
    G.box(0, -68.6, gz - 2.9, 3.6, 1.1, 7.2, RUBBER);                                                 // butt pad
    // mycelium: pale threads up from the mat, round the barrel and across the breech
    const thr = (pts, r = 0.6) => G.tube(pts, r, MYC, { S: 5 });
    // (NOTES 179) a mat of it on the leather first: each patch a rosette of fine branching threads; from three of the
    // patches a rope of it climbs the cradle, winds once round the gun and thins out along the steel
    let sd = 5; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const patch = (cx, cy, R0, n) => { G.blob(cx, cy, 1.5, 2.6, 2.6, 0.8, MYC, { nu: 8, nv: 4 }); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rn(), L = R0 * (0.6 + rn() * 0.6), b = a + (rn() - 0.5) * 1.1; const mx = cx + Math.cos(a) * L * 0.5, my = cy + Math.sin(a) * L * 0.5, ex = cx + Math.cos(b) * L, ey = cy + Math.sin(b) * L; thr([[cx, cy, 1.7], [mx, my, 1.9], [ex, ey, 1.6]], 0.42); if (i % 2) { const c2 = b + 0.9; thr([[mx, my, 1.9], [mx + Math.cos(c2) * L * 0.4, my + Math.sin(c2) * L * 0.4, 1.6]], 0.32); } } };
    patch(-11, 30, 13, 7); patch(-12, 2, 15, 8); patch(-10, -32, 12, 7); patch(-13, 62, 9, 6); patch(9, -44, 8, 5);
    thr([[-11, 30, 1.6], [-9.6, 29, 5], [-6.4, 27.6, 9.6], [-4.6, 25, 14.6], [-4, 23.6, gz], [-1.6, 22.4, gz + 4.2], [2.2, 20.6, gz + 3.6], [3.2, 18.4, gz], [0.6, 16, gz - 2.2], [-3.2, 14, gz], [-2.2, 11.6, gz + 4], [0.4, 9.6, gz + 5.6]], 0.7);
    thr([[-12, 2, 1.6], [-10.6, 2.6, 6], [-7.6, 3.6, 12], [-4.6, 3.4, gz - 1], [-3.8, 1.6, gz + 3.4], [-1.6, -0.6, gz + 6.2], [1.2, -3.4, gz + 6.6], [3.2, -6.6, gz + 5.4]], 0.7);
    thr([[-10, -32, 1.6], [-8.6, -31, 6], [-6, -29, 12], [-4.4, -27, gz], [-2.4, -25.6, gz + 4.4], [0.6, -26.6, gz + 5.6], [1.6, -30.6, gz + 5]], 0.6);
    thr([[-4, 23.6, gz], [-4.2, 32, gz - 1.6], [-3.9, 44, gz - 1], [-2.6, 55, gz + 1.6], [0, 61, gz + 4], [2.4, 65, gz + 2.4]], 0.45);
    thr([[-3.8, 1.6, gz + 3.4], [-4, -6, gz + 3], [-3.9, -12, gz + 4.4]], 0.4); thr([[-2.6, 55, gz + 1.6], [-2.4, 70, gz + 2.6], [-1.6, 80, gz + 3.6]], 0.34);
    // caps fruiting from the steel
    cap(G, -1, 10, gz + 5.4, 0.8, glow); cap(G, 2.6, -7, gz + 5.8, 0.62, glow); cap(G, 0.6, -3, gz + 6.6, 0.95, glow); cap(G, 1, -32, gz + 5, 0.7, glow); cap(G, 0, 62, gz + 3.8, 0.75, glow); cap(G, 2.2, 66, gz + 2.2, 0.5, glow); cap(G, -2, 22, gz + 3.6, 0.5, glow);
    // the injector arm: a brass post at the butt end, a jointed arm out over the breech, a glass ampoule and its needle
    const px = 15, py = -78;
    G.lathe([[8, 0], [8.6, 2], [5, 4], [3, 8], [2.4, 30], [3, 32], [2.4, 34], [2.4, 60], [3.4, 62], [3.4, 66], [2.2, 68]], VC.brass, 12, [px, py, 0]);
    G.blob(px, py, 68, 4.2, 4.2, 4.2, VC.brass);                                                      // shoulder joint
    G.tube([[px, py, 68], [px - 5, py + 30, 76], [px - 11, py + 58, 70]], 1.9, VC.brass, { S: 8 });   // upper arm
    G.blob(px - 11, py + 58, 70, 3.4, 3.4, 3.4, dark(VC.brass, 0.8));                                 // elbow, with its wing nut
    G.box(px - 11, py + 58, 74.4, 0.6, 3.4, 1.4, VC.brass);
    G.tube([[px - 11, py + 58, 70], [px - 14, py + 70, 62], [px - 15, py + 76, 55]], 1.7, VC.brass, { S: 8 });   // forearm
    const ax = px - 15, ay = py + 76;                                                                 // the ampoule hangs here, over the breech
    G.lathe([[2.6, 0], [3.2, 1], [3.2, 3], [2.4, 4]], VC.brass, 10, [ax, ay, 52]);                    // collar
    G.lathe([[0.6, -13], [2.6, -9], [3.6, -5], [3.6, 0]], (k) => (k < 1 ? mix(glow, 0xffffff, 0.3) : glow), 10, [ax, ay, 52]);   // glass, full of the brew
    G.lathe([[3.6, 0], [3.2, 0.6]], mix(glow, 0xffffff, 0.6), 10, [ax, ay, 52], [1, 1], true);
    G.tube([[ax, ay, 39.4], [ax, ay, 28.6]], 0.34, 0xc8ccd4, { S: 4 });                               // needle, down to the breech
    G.blob(ax, ay, 27.6, 1.5, 1.5, 0.9, glow, { nu: 8, nv: 4 });                                      // the drop where it lands
    G.tube([[ax, ay, 56], [ax + 6, ay - 8, 66], [px - 1, py + 30, 80], [px + 4, py + 6, 74], [px + 5, py + 2, 50], [px + 7, py + 3, 20], [px + 16, py + 4, 4], [px + 24, py + 4, 2.4]], 1.2, RUBBER, { S: 6 });   // the hose, back down the post and off toward the vat
    // a pressure gauge on the post, facing the customer, and a valve wheel on top
    { const k = G.n; G.lathe([[0, 0], [6.4, 0], [6.8, 0.8], [6.8, 2.2], [6, 2.8]], VC.brass, 14); G.lathe([[0, 2.9], [5.6, 2.9]], PAPER, 14); G.box(0, 1.6, 3.3, 0.4, 2.4, 0.2, 0xc8302a); for (let t = 0; t < 7; t++) { const a = -2.2 + t * 0.73; G.box(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 3.1, 0.4, 0.4, 0.15, INK); } G.place(k, { x: px - 3, y: py, z: 46, pitch: -90 }); }
    G.lathe([[5.2, 0], [6.2, 0.9], [5.2, 1.8]], 0xb8302a, 12, [px, py, 70.4], [1, 1], true); for (const a of [0, 1.05, 2.1]) { const k = G.n; G.box(0, 0, 0, 5.4, 0.6, 0.6, 0xb8302a); G.place(k, { x: px, y: py, z: 71.3, yaw: a * 57.3 }); }
    G.lathe([[1.2, 0], [1.2, 3]], VC.brass, 6, [px, py, 68]);
  })];
}

// ---- bottles, flasks and jars: 0 a round flask, 1 a tall bottle, 2 a conical flask, 3 a squat jar under a tied cloth,
// 4 an apothecary jar with a knobbed lid. col is the brew; each is corked or capped and labelled toward -X.
export function labBottle(kind = 0, col = 0x8affc1, s = 1) {
  return ['vlabbottle|' + [kind, hx(col), s].join('|'), shape((G) => {
    const glass = mix(col, 0xe6f2ee, 0.62), deep = dark(col, 0.82), k0 = G.n;
    const label = (r, z, hh) => { G.blob(-r - 0.1, 0, z, 0.5, r * 0.62, hh, PAPER, { e: 6, nu: 8, nv: 4 }); G.box(-r - 0.6, 0, z + hh * 0.35, 0.2, r * 0.4, 0.5, INK); G.box(-r - 0.6, -r * 0.1, z - hh * 0.25, 0.2, r * 0.28, 0.45, INK); };
    const shine = (r, z0, z1) => G.tube([[-r * 0.62, r * 0.76, z0], [-r * 0.66, r * 0.8, (z0 + z1) / 2], [-r * 0.6, r * 0.74, z1]], 0.7, 0xffffff, { S: 4 });
    if (kind === 0) {
      G.lathe([[0, 0], [9, 0], [13, 4], [15, 11], [14, 17], [10, 22], [5.4, 26], [4.4, 28], [4.4, 39], [5.6, 40], [5.6, 42], [4.4, 42.6]], (k) => (k < 2 ? deep : k < 4 ? col : glass), 14);
      G.lathe([[4, 41.5], [4.7, 47], [3.6, 47.6], [0, 47.6]], CORK, 8); label(13.6, 10, 5); shine(15, 6, 16);
    } else if (kind === 1) {
      G.lathe([[0, 0], [8, 0], [9, 2], [9, 30], [7, 36], [3.6, 42], [3.6, 53], [4.8, 54], [4.8, 56], [3.6, 56.6]], (k) => (k < 2 ? deep : k < 3 ? col : glass), 12);
      G.lathe([[3.3, 55.6], [4, 61], [3, 61.6], [0, 61.6]], CORK, 8); label(9, 15, 7); shine(9, 6, 28);
      G.lathe([[4, 46], [4.6, 47], [4, 48]], 0x8a6a3a, 8, [0, 0, 0], [1, 1], true);                    // a twist of twine round the neck
    } else if (kind === 2) {
      G.lathe([[0, 0], [15, 0], [16, 2], [10.5, 18], [5.2, 33], [4.6, 45], [6, 46], [6, 48], [4.6, 48.6]], (k) => (k < 2 ? deep : k < 3 ? col : glass), 14);
      G.lathe([[4.2, 47.6], [5, 52], [0, 52.4]], CORK, 8); label(12.4, 9, 4.4); shine(12, 5, 20);
      for (let i = 0; i < 4; i++) G.box(-9.4 + i * 0.9, 6.6 - i * 0.3, 12 + i * 4.4, 0.3, 1.6, 0.25, 0xffffff);   // graduations
    } else if (kind === 3) {
      G.lathe([[0, 0], [12, 0], [14, 3], [14, 23], [12, 27], [12, 30]], (k) => (k < 2 ? deep : k < 3 ? col : glass), 14);
      G.blob(0, 0, 31, 14.4, 14.4, 3.6, 0xe8dcc0, { e: 3, nu: 14, nv: 6 });                            // cloth
      G.lathe([[12.6, 27.6], [13.4, 28.6], [12.6, 29.6]], 0x8a6a3a, 12, [0, 0, 0], [1, 1], true);      // tied on with twine
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; G.box(Math.cos(a) * 14.6, Math.sin(a) * 14.6, 25.4, 1.5, 1.5, 2.2, 0xe8dcc0); }   // its skirt
      label(14, 12, 6); shine(14, 5, 21);
    } else {
      G.lathe([[0, 0], [10, 0], [11, 2], [11, 33], [9.4, 37], [9.4, 38]], (k) => (k < 2 ? deep : k < 3 ? col : glass), 12);
      G.lathe([[11.6, 38], [11.6, 40], [6.4, 44], [2, 45], [3.2, 48.4], [2.2, 50.4], [0, 50.6]], VC.brass, 12);
      label(11, 17, 8); shine(11, 6, 31);
    }
    if (s !== 1) G.place(k0, { s });
  })];
}

// ---- a specimen under a wire cloche: a turned base, a bed of moss, one fat mushroom, a dome of brass wire and a ring to lift it by
export function specimenCage(capCol = 0x8affc1, seed = 1) {
  return ['vlabcage|' + [hx(capCol), seed % 5].join('|'), shape((G) => {
    G.lathe([[17, 0], [18, 2.4], [16, 5], [15, 6.4]], 0x5a3a22, 14); G.lathe([[15.4, 6.4], [15.9, 7.4], [15.4, 8.4]], VC.brass, 14, [0, 0, 0], [1, 1], true);
    G.blob(0, 0, 7.4, 13.6, 13.6, 3, 0x5a7a34, { e: 2.4, nu: 12, nv: 6 });                              // moss
    const lean = (seed % 5 - 2) * 1.2;
    G.tube([[0, 0, 8], [lean * 0.4, 0, 16], [lean, 0, 24]], (t) => 3.3 - t * 0.9, 0xeadfc6, { S: 8 });
    G.lathe([[10, 0], [11.4, 2.4], [9.6, 7], [5.4, 10.4], [0, 11.4]], capCol, 12, [lean, 0, 22.6]); G.lathe([[3, 1], [9.6, 0]], dark(capCol, 0.6), 12, [lean, 0, 22.6], [1, 1], true);   // cap and gills
    for (const [a, r, z] of [[0.4, 6.6, 30], [2.2, 7.4, 29], [4, 6, 30.6], [5.4, 3.4, 33]]) G.blob(lean + Math.cos(a) * r, Math.sin(a) * r, z, 1.6, 1.6, 0.9, 0xfbf4e6, { nu: 6, nv: 4 });
    cap(G, -7, 6, 8.4, 0.9, capCol); cap(G, 6, -7, 8.2, 0.7, capCol); cap(G, 8, 5, 8, 0.55, capCol);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); G.tube([[c * 15.4, sn * 15.4, 7.4], [c * 15.8, sn * 15.8, 26], [c * 12, sn * 12, 38], [c * 4, sn * 4, 44.6], [0, 0, 45.4]], 0.5, VC.brass, { S: 4 }); }
    for (const z of [20, 33]) { const r = z === 20 ? 15.7 : 14.2; G.lathe([[r - 0.3, z - 0.4], [r + 0.3, z], [r - 0.3, z + 0.4]], VC.brass, 14, [0, 0, 0], [1, 1], true); }
    G.lathe([[0, 45], [2.2, 45.6], [1.4, 47]], VC.brass, 8); { const k = G.n; G.lathe([[3, -0.5], [3.6, 0], [3, 0.5]], VC.brass, 10, [0, 0, 0], [1, 1], true); G.place(k, { z: 50.2, pitch: 90 }); }
  })];
}

// ---- a brass microscope, its eyepiece leaning toward the worker (+X)
export function microscope() {
  return ['vlabscope', shape((G) => {
    G.blob(0, 0, 2.4, 11, 9, 2.4, STEELD, { e: 4, nu: 12, nv: 5 });                                     // foot
    G.tube([[7, 0, 3], [8.4, 0, 16], [6, 0, 30], [1, 0, 36]], 2.2, VC.brass, { S: 8 });                 // limb
    G.box(-1, 0, 15, 7.6, 7, 0.9, STEELD); G.blob(-2, 0, 16.3, 3.4, 2.2, 0.3, 0xdfeee8, { nu: 8, nv: 3 });   // stage and slide
    { const k = G.n; G.lathe([[2.6, 0], [3, 1], [3, 14], [2.2, 15], [2.2, 22], [3, 23], [3, 25], [0, 25]], VC.brass, 10); G.lathe([[1.6, -4], [2.2, -1.4], [2.6, 0]], STEELD, 8); G.place(k, { x: -3.4, z: 21.4, pitch: -16 }); }   // body tube, objective below
    for (const s of [-1, 1]) G.lathe([[2.6, 0], [2.8, 0.6], [2.6, 1.4], [0, 1.4]], dark(VC.brass, 0.8), 10, [6.6, s * 3, 27]);   // focus wheels (flat on their sides)
    { const k = G.n; G.lathe([[0, 0], [3.2, 0], [3.4, 0.6], [0, 0.9]], 0xdfeee8, 10); G.place(k, { x: -1, z: 8.4, pitch: 35 }); }   // mirror
  })];
}

// ---- a balance: a turned post, a beam tipped a little, two pans on chains, spores heaped on one and brass weights on the other
export function balanceScale() {
  return ['vlabscale', shape((G) => {
    G.lathe([[12, 0], [13, 1.6], [6, 3.4], [2.4, 6], [1.8, 30], [2.6, 32], [1.6, 34], [0, 37]], VC.brass, 12);
    const tip = 6, by = 21;
    { const k = G.n; G.box(0, 0, 0, 1, by, 0.9, VC.brass); G.place(k, { z: 32, roll: tip }); }
    for (const s of [-1, 1]) {
      const ez = 32 + s * Math.sin((tip * Math.PI) / 180) * by, ey = s * Math.cos((tip * Math.PI) / 180) * by, pz = ez - 17;
      for (const a of [0, 2.1, 4.2]) G.tube([[0, ey, ez], [Math.cos(a) * 7, ey + Math.sin(a) * 7, pz + 1]], 0.25, VC.brass, { S: 3 });
      G.lathe([[0, -1.6], [5, -1.2], [8, 0.4], [8.4, 1.2]], VC.brass, 12, [0, ey, pz]);
      if (s < 0) G.blob(0, ey, pz + 0.6, 5.4, 5.4, 2.6, 0x8ad8b8, { e: 2, nu: 10, nv: 5 });
      else for (const [u, v, r, h] of [[-2.4, -1, 2, 4.4], [2, 1.6, 1.5, 3.4], [1.6, -2.6, 1.1, 2.4]]) G.lathe([[r, 0], [r, h * 0.7], [r * 0.5, h * 0.8], [r * 0.6, h], [0, h]], dark(VC.brass, 0.85), 8, [u, ey + v, pz - 1]);
    }
  })];
}

// ---- an open book on a little reading slope, a ribbon down its gutter, a quill standing in an inkwell beside it
export function fieldBook() {
  return ['vlabbook', shape((G) => {
    const k = G.n;
    G.box(0, 0, 0.8, 16, 23, 0.8, 0x5a2a2a);                                                           // cover
    for (const s of [-1, 1]) { G.blob(0, s * 11, 2.4, 14.6, 10.4, 1.7, PAPER, { e: 6, nu: 10, nv: 5 }); for (let l = 0; l < 7; l++) G.box(-10 + l * 3.2, s * 11, 4.15, 0.34, (l === 3 && s < 0) ? 4.6 : 7.4, 0.12, INK); }
    G.blob(4, -11, 4.2, 4.4, 3.6, 0.2, 0x8ad8b8, { nu: 8, nv: 3 }); G.blob(4, -11, 4.34, 1.2, 4.2, 0.14, INK, { nu: 6, nv: 3 });   // a drawing of a cap
    G.box(0, 0, 3.4, 15, 0.5, 0.4, 0xc8302a); G.box(-17.6, 0.4, 1.4, 2, 0.5, 0.3, 0xc8302a);            // ribbon
    G.place(k, { pitch: 9, z: 3.2 });
    G.box(3, 0, 1.6, 12, 22, 1.6, 0x4a2e18);                                                            // the slope's back block
    G.lathe([[0, 0], [5, 0], [6, 1.6], [6, 6.4], [3, 8.4], [2.4, 10], [3.2, 10.6]], 0x23262c, 10, [-4, 34, 0]);
    G.tube([[-4, 34, 9], [-1, 36, 22], [3, 39, 37]], 0.4, 0xf4f0e4, { S: 4 }); G.tube([[-0.6, 36.4, 23], [1.6, 38.4, 30], [3, 39, 37]], (t) => 2.6 * Math.sin(Math.PI * (0.15 + t * 0.85)), 0xf4f0e4, { S: 6, flat: () => [0.16, 1] });   // quill
  })];
}

// ---- a stone mortar with its pestle leaning in it and a spill of ground cap beside it
export function mortar() {
  return ['vlabmortar', shape((G) => {
    G.lathe([[7, 0], [8, 1.4], [6, 3], [9, 6], [12.6, 13], [12.6, 14.6], [10.6, 14.6], [8.4, 9], [0, 6.6]], (k) => (k > 5 ? 0x7a746a : 0xa49d90), 14);
    G.blob(0, 0, 8, 7.6, 7.6, 1.6, 0x8ad8b8, { nu: 10, nv: 4 });
    G.tube([[2, 1, 9], [8, 5, 19], [13, 8.6, 27]], (t) => 2.6 - t * 1.2, 0xa49d90, { S: 8 }); G.blob(13, 8.6, 27, 2.2, 2.2, 2.2, 0xa49d90, { nu: 8, nv: 6 });
    G.blob(-14, 9, 0.5, 6, 4.4, 0.6, 0x8ad8b8, { nu: 10, nv: 3 });
  })];
}

// ---- a wooden tray of six shallow glass dishes, a different culture spreading in each
export function petriTray(cols = [0xff6a5a, 0x8affc1, 0xffd23a, 0x6ab0ff, 0xd88aff, 0xffa04a]) {
  return ['vlabtray|' + cols.map(hx).join('.'), shape((G) => {
    G.box(0, 0, 1, 15, 34, 1, 0x5a3a22); for (const s of [-1, 1]) { G.box(s * 15, 0, 2.6, 1, 34, 2.6, 0x6e4a2a); G.box(0, s * 34, 2.6, 16, 1, 2.6, 0x6e4a2a); }
    cols.forEach((c, i) => {
      const x = (i % 2 ? 7 : -7), y = -22 + Math.floor(i / 2) * 22;
      G.lathe([[0, 2], [6, 2], [6.4, 2.4], [6.4, 4.4], [5.8, 4.4], [5.8, 2.9]], 0xdfeee8, 12, [x, y, 0]);
      G.blob(x + 0.6, y - 0.4, 3.1, 4.2 - (i % 3) * 0.7, 3.6 - (i % 2) * 0.6, 0.5, c, { e: 2, nu: 9, nv: 3, warp: (a, b, d, nx, ny) => [a * (1 + 0.22 * Math.sin(Math.atan2(ny, nx) * 5 + i)), b * (1 + 0.22 * Math.cos(Math.atan2(ny, nx) * 4 + i)), d] });
      if (i % 2 === 0) { cap(G, x - 1, y + 1, 3.2, 0.42, c); cap(G, x + 1.6, y - 1.4, 3.2, 0.3, c); }
    });
  })];
}

// ---- the spore vat's ironwork (the glowing brew is set inside it by the map): a stone plinth with a step, a riveted
// boiler band with round portholes, six ribs up the glass, a banded collar, a domed lid with a hatch wheel and a
// hopper, two gauges and a valve toward the bench (-X), a ladder up the far side. R is the glass's radius; the glass
// runs from z = Z0 to Z1.
export const VAT = { R: 195, Z0: 140, Z1: 400 };   // (it stands under the Mycelarium's cap, whose gills are at about 620: its wheel tops out near 510)
export function sporeVat() {
  return ['vlabvat6', shape((G) => {
    const { R, Z0, Z1 } = VAT, BR = VC.brass, BD = dark(VC.brass, 0.72), ST = VC.stone, SD = VC.stoneD;
    G.lathe([[300, 0], [300, 22], [292, 26], [262, 26], [262, 52], [254, 56], [232, 56], [232, 80], [0, 80]], (k) => (k % 2 ? ST : SD), 28);   // plinth, two steps
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2; G.box(Math.cos(a) * 263, Math.sin(a) * 263, 39, 1.2, 1.2, 13, dark(SD, 0.8)); }   // joints in the upper course
    // the boiler band: riveted brass with four portholes (their glass is lit by the map)
    G.lathe([[R + 24, 80], [R + 26, 86], [R + 26, Z0 - 8], [R + 18, Z0 - 2], [R + 6, Z0 + 4]], (k) => (k === 0 || k === 2 ? BD : BR), 28);
    for (let i = 0; i < 28; i++) for (const z of [90, Z0 - 12]) { const a = (i / 28) * Math.PI * 2; G.blob(Math.cos(a) * (R + 26.4), Math.sin(a) * (R + 26.4), z, 2.4, 2.4, 2.4, BD, { nu: 6, nv: 4 }); }
    for (let i = 0; i < 4; i++) { const a = Math.PI + (i - 1.5) * 0.62, k = G.n; G.lathe([[20, 0], [22, 2], [22, 5], [17, 6], [17, 3]], BR, 14, [0, 0, 0], [1, 1], true); for (let b = 0; b < 8; b++) G.blob(Math.cos(b * 0.785) * 19.6, Math.sin(b * 0.785) * 19.6, 5.4, 1.5, 1.5, 1.2, BD, { nu: 5, nv: 3 }); G.place(k, { pitch: -90 }); G.place(k, { x: Math.cos(a) * (R + 25), y: Math.sin(a) * (R + 25), z: 118, yaw: (a * 180) / Math.PI + 180 }); }
    // ribs up the glass, each riveted, and two hoops
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a), k = G.n; G.box(0, 0, (Z0 + Z1) / 2, 4.5, 9, (Z1 - Z0) / 2 + 6, BR); for (let z = Z0 + 26; z < Z1; z += 44) G.blob(-4.8, 0, z, 1.8, 2.6, 2.6, BD, { nu: 6, nv: 4 }); G.place(k, { x: c * (R + 5), y: s * (R + 5), yaw: (a * 180) / Math.PI + 180 }); }
    for (const z of [Z0 + 80, Z0 + 196]) G.lathe([[R + 5, z - 7], [R + 9, z - 5], [R + 9, z + 5], [R + 5, z + 7]], BR, 28, [0, 0, 0], [1, 1], true);
    // collar and domed lid
    G.lathe([[R + 4, Z1 - 4], [R + 16, Z1 + 2], [R + 18, Z1 + 18], [R + 8, Z1 + 22], [R - 20, Z1 + 38], [R - 80, Z1 + 54], [70, Z1 + 62], [46, Z1 + 64]], (k) => (k === 1 ? BD : BR), 28);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; G.blob(Math.cos(a) * (R + 18), Math.sin(a) * (R + 18), Z1 + 10, 2.6, 2.6, 2.6, BD, { nu: 6, nv: 4 }); }
    // the hatch on top: a neck, a lid on a hinge, a red wheel to spin it shut
    G.lathe([[46, Z1 + 62], [48, Z1 + 70], [56, Z1 + 72], [56, Z1 + 76], [30, Z1 + 80], [8, Z1 + 81]], (k) => (k > 1 ? BD : BR), 16);
    G.lathe([[5, Z1 + 80], [5, Z1 + 90]], STEEL, 8); G.lathe([[30, Z1 + 85], [34, Z1 + 88], [30, Z1 + 91]], 0xb8302a, 16, [0, 0, 0], [1, 1], true);
    for (const a of [0, 60, 120]) { const k = G.n; G.box(0, 0, 0, 31, 2, 2, 0xb8302a); G.place(k, { z: Z1 + 88, yaw: a }); }
    // a hopper for dried caps, on a pipe into the lid, with a sack hooked on it
    G.tube([[-100, 110, Z1 + 40], [-150, 165, Z1 + 44], [-172, 188, Z1 + 58]], 13, BR, { S: 10 });
    G.lathe([[14, 0], [16, 5], [40, 30], [42, 35], [38, 35], [14, 9]], (k) => (k > 3 ? BD : BR), 14, [-172, 188, Z1 + 54]);
    G.blob(-172, 188, Z1 + 86, 32, 32, 8, 0x9a7a54, { e: 2.4, nu: 12, nv: 6 });                        // caps heaped in it
    // gauges and the valve to the bench, on the side the customer sees (-X)
    for (const [gy, gz2, r] of [[-70, Z1 + 36, 17], [64, Z1 + 32, 13]]) {
      const k = G.n; G.lathe([[0, 0], [r, 0], [r + 1.4, 2], [r + 1.4, 6], [r - 1, 7.4]], BR, 16); G.lathe([[0, 7.5], [r - 1.6, 7.5]], PAPER, 16); G.box(0, r * 0.3, 8, 0.7, r * 0.42, 0.3, 0xc8302a); for (let t = 0; t < 9; t++) { const a = -2.4 + t * 0.6; G.box(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4), 7.8, 0.8, 0.8, 0.2, INK); }
      const a = Math.PI + gy / (R + 10); G.place(k, { pitch: -90 }); G.place(k, { x: Math.cos(a) * (R - 6), y: Math.sin(a) * (R - 6), z: gz2, yaw: (a * 180) / Math.PI + 180, }); G.tube([[Math.cos(a) * (R - 6), Math.sin(a) * (R - 6), gz2 - r], [Math.cos(a) * (R + 12), Math.sin(a) * (R + 12), Z1 + 16]], 3, BD, { S: 6 });
    }
    G.tube([[-(R + 20), 0, 104], [-(R + 60), 0, 104], [-(R + 78), 0, 86], [-(R + 78), 0, 30]], 12, BR, { S: 10 }); G.lathe([[16, 0], [17, 4], [16, 8]], BD, 12, [-(R + 78), 0, 26], [1, 1], true); G.lathe([[15, -4], [16, 0], [15, 4]], BD, 12, [-(R + 78), 0, 60], [1, 1], true);   // the feed pipe, flanged, down into the floor
    { const k = G.n; G.lathe([[20, -2], [24, 0], [20, 2]], 0xb8302a, 14, [0, 0, 0], [1, 1], true); for (const a of [0, 60, 120]) { const j = G.n; G.box(0, 0, 0, 21, 1.6, 1.6, 0xb8302a); G.place(j, { yaw: a }); } G.lathe([[3, -14], [3, 2]], STEEL, 6); G.place(k, { x: -(R + 60), y: 0, z: 126 }); }   // its valve wheel
    // a ladder up the far side (+Y), hooked over the collar
    for (const s of [-1, 1]) G.tube([[s * 22, R + 70, 56], [s * 22, R + 34, Z1 + 6], [s * 22, R + 8, Z1 + 30]], 3.4, VC.woodD, { S: 6 });
    for (let i = 0; i < 9; i++) { const t = (i + 0.6) / 9.6; G.tube([[-22, R + 70 - 36 * t, 56 + (Z1 - 50) * t], [22, R + 70 - 36 * t, 56 + (Z1 - 50) * t]], 2.4, VC.wood, { S: 5 }); }
  })];
}
