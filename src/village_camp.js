// The campfire and the fishing jetty's kit (NOTES 183): the things that were prisms, cylinders and bars. The fire ring
// of field stones with its logs, the log seats, the tripod with the cook pot, a staved bucket, a fishing rod propped
// on a forked stick with its tackle, a mooring rope.
// Same rules as village_shapes.js: UE frame (X the front, Y right, Z up, cm), each returns [key, build] for
// world.Shape(). Everything stands on z = 0.
import { shape, wob } from './propkit.js';
import { VC, dark, mix } from './village_shapes.js';

const hx = (c) => (c >>> 0).toString(16);
const rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const BARK = 0x5a3e28, BARKD = 0x46301e, HEART = 0xd8b07a, CHAR = 0x1e1814, IRON = 0x2e2e34;
// a log along +X from 0 to len, radius r: ridged bark, pale end grain with a ring and a heart
const log = (G, len, r, bark = BARK, ends = HEART) => {
  G.tube([[0, 0, 0], [len, 0, 0]], r, (t, a) => (Math.sin(a * 7 + t * 5) > 0.5 ? dark(bark, 0.8) : bark), { S: 10, caps: false });
  for (const e of [0, 1]) { const k = G.n; G.lathe([[0, 0], [r * 0.3, 0.2], [r * 0.34, 0.2], [r * 0.7, 0.1], [r * 0.74, 0.1], [r, 0]], (i) => (i % 2 ? dark(ends, 0.78) : ends), 10); G.place(k, { pitch: e ? 90 : -90, x: e ? len : 0 }); }
};

// ---- the fire ring: a bed of ash and char, eleven field stones each its own lump, soot on their inner faces; five
// charred logs leaned to a point with the burnt ends in; kindling and a few glowing coals. The flames are the map's.
export function fireRing() {
  return ['vfirering', shape((G) => {
    G.lathe([[0, 2.6], [40, 2.4], [62, 1.4], [70, 0]], (k) => (k === 0 ? 0x3a2e28 : k === 1 ? 0x2a1e18 : 0x4a3c30), 14);
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283 + rnd(i) * 0.12, r = 72 + rnd(i, 2) * 8, w = 17 + rnd(i, 3) * 6, h = 11 + rnd(i, 4) * 6, col = mix(VC.stone, VC.stoneD, rnd(i, 5)), k = G.n;
      G.blob(0, 0, h * 0.8, 15 + rnd(i, 6) * 4, w, h, (x) => (x < -9 ? dark(col, 0.55) : col), { e: 2.6, nu: 9, nv: 6, warp: (x, y, z) => [x + wob(y * 0.3 + i, z * 0.3) * 3, y + wob(x * 0.3, z * 0.3 + i) * 3, z + wob(x * 0.25 + i, y * 0.25) * 2.4] });
      G.place(k, { x: Math.cos(a) * r, y: Math.sin(a) * r, yaw: (a * 180) / Math.PI + (rnd(i, 7) - 0.5) * 24 }); if (i % 4 === 1) G.blob(Math.cos(a) * (r + 4), Math.sin(a) * (r + 4), h * 1.5, 9, 10, 2.6, VC.moss || 0x5a8a3a, { nu: 6, nv: 3 }); }
    for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 + 0.3, j = G.n; G.tube([[0, 0, 0], [78, 0, 0]], (t) => 7.4 - t * 1.6, (t, an) => (t > 0.62 ? (Math.sin(an * 5 + k) > 0.3 ? 0x3a1a10 : CHAR) : Math.sin(an * 7) > 0.5 ? BARKD : BARK), { S: 8 }); G.place(j, { pitch: -56, x: Math.cos(a) * 46, y: Math.sin(a) * 46, z: 5, yaw: (a * 180) / Math.PI + 180 }); }
    for (let k = 0; k < 9; k++) { const a = rnd(k, 9) * 6.283, d = 10 + rnd(k, 10) * 34, j = G.n; G.tube([[-12, 0, 0], [12, 0, 0]], 1.6, k % 3 ? CHAR : BARKD, { S: 4 }); G.place(j, { x: Math.cos(a) * d, y: Math.sin(a) * d, z: 4.4, yaw: rnd(k, 11) * 180, pitch: (rnd(k, 12) - 0.5) * 30 }); }
  })];
}
// ---- a log seat: a fallen trunk lying along Y on two cross-billets, its top planed flat and pale, a branch stub, moss
// on the shaded side. Sits at 44.
export function logSeat(len = 190, seed = 1) {
  len = Math.round(len / 10) * 10;
  return ['vlogseat|' + len + '|' + (seed % 3), shape((G) => {
    for (const s of [-1, 1]) { const k = G.n; log(G, 56, 8); G.place(k, { x: -28, y: s * len * 0.3, z: 8 }); }
    const k = G.n; log(G, len, 23); G.map(k, ([x, y, z]) => [x, y, Math.min(z, 16)]); G.place(k, { yaw: 90, y: -len / 2, z: 36 });
    G.box(0, 0, 52.2, 12, len / 2 - 3, 0.4, mix(HEART, 0xffffff, 0.1)); for (const y of [-0.3, 0.1, 0.36]) G.box(rnd(seed, y * 9 + 3) * 10 - 5, y * len, 52.5, 0.5, len * 0.1, 0.25, dark(HEART, 0.8));
    G.tube([[14, len * 0.2, 44], [30, len * 0.24, 56]], 5, BARK, { S: 6 }); G.blob(31, len * 0.244, 57, 4, 4, 2, HEART, { nu: 6, nv: 3 });
    for (let i = 0; i < 5; i++) G.blob(-19 - rnd(i, seed) * 3, (rnd(i, seed + 3) - 0.5) * len * 0.8, 40 + rnd(i, seed + 5) * 8, 4, 10 + rnd(i, 2) * 8, 6, 0x5a8a3a, { nu: 6, nv: 4 });
  })];
}
// ---- the cook pot on its tripod: three iron legs on flat feet, lashed with rope at the apex under a ring, a chain of
// links down to an S hook, the bail, a round-bellied iron cauldron with a rolled rim and three stub feet, stew in it
// with a wooden ladle standing. The apex is at TRIPOD_APEX; the legs' feet 96 out.
export const TRIPOD_APEX = 210;
export function cookTripod() {
  return ['vtripod2', shape((G) => {
    const AZ = TRIPOD_APEX;
    for (let k = 0; k < 3; k++) { const a = (k / 3) * 6.283 + 0.5, fx = Math.cos(a) * 96, fy = Math.sin(a) * 96; G.tube([[fx, fy, 2], [fx * 0.5, fy * 0.5, AZ * 0.52], [-fx * 0.06, -fy * 0.06, AZ + 14]], 3.2, IRON, { S: 6 }); G.blob(fx, fy, 1.6, 8, 8, 1.6, IRON, { nu: 8, nv: 3 }); }
    for (let i = 0; i < 4; i++) G.lathe([[6.6, -1.6], [8, 0], [6.6, 1.6]], i % 2 ? 0x8a6a3a : 0xa88248, 10, [0, 0, AZ - 5 + i * 3.2], [1, 1], true);
    G.tube([[0, 0, AZ - 6], [0, 0, AZ - 16]], 1.2, IRON, { S: 4 });
    for (let k = 0; k < 8; k++) { const z = AZ - 20 - k * 7, j = G.n; G.lathe([[2.2, -0.9], [3.2, 0], [2.2, 0.9], [1.4, 0]], IRON, 8, [0, 0, 0], [1, 1.5], true); G.place(j, { roll: 90, yaw: k % 2 ? 90 : 0, z }); }
    G.tube([[0, 0, AZ - 74], [3, 0, AZ - 79], [0, 0, AZ - 84], [-3, 0, AZ - 89], [0, 0, AZ - 94]], 1.2, IRON, { S: 4 });
    const PZ = 70;                                                                                   // the pot's foot
    G.tube([[-27, 0, PZ + 36], [-20, 0, PZ + 52], [0, 0, PZ + 46 + (AZ - 94 - PZ - 46)], [20, 0, PZ + 52], [27, 0, PZ + 36]], 1.4, IRON, { S: 5 });
    G.lathe([[0, 2], [10, 2], [22, 8], [28, 20], [27, 31], [24, 37], [27.6, 38.4], [28, 40.6], [25, 41.6], [23, 39], [0, 38.4]], (k) => (k >= 5 && k < 8 ? 0x3e3e46 : k >= 9 ? 0x7a4e2a : 0x26262a), 14, [0, 0, PZ]);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; G.tube([[Math.cos(a) * 14, Math.sin(a) * 14, PZ + 5], [Math.cos(a) * 16, Math.sin(a) * 16, PZ - 4]], 2.2, 0x26262a, { S: 5 }); }
    for (const s of [-1, 1]) G.lathe([[2, -1.4], [3.4, 0], [2, 1.4]], IRON, 6, [s * 27, 0, PZ + 36], [1, 1], true);
    for (const [x, y, c] of [[6, 8, 0xd8843a], [-9, -4, 0xe8d8a0], [10, -9, 0x6a9a3a], [-4, 12, 0xd8843a], [-14, 6, 0x6a9a3a]]) G.blob(x, y, PZ + 39, 3.4, 3, 1.4, c, { nu: 6, nv: 3 });
    G.tube([[-6, -10, PZ + 37], [-16, -22, PZ + 62], [-20, -27, PZ + 72]], 1.5, 0xb8945a, { S: 5 });
  })];
}
// ---- a staved bucket: tapered staves with dark joints, two iron hoops, a rope bail on two ears, water in it and a
// fish's tail showing
export function fishBucket() {
  return ['vbucket', shape((G) => {
    G.lathe([[0, 0], [12, 0], [15.6, 30], [14, 30], [13.6, 26], [0, 26]], (k) => (k < 2 ? VC.wood : k < 3 ? VC.woodD : k === 3 ? VC.woodD : 0x3a6a7a), 14);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; G.tube([[Math.cos(a) * 12.1, Math.sin(a) * 12.1, 0.4], [Math.cos(a) * 15.7, Math.sin(a) * 15.7, 29.6]], 0.5, VC.woodD, { S: 3, caps: false }); }
    for (const z of [7, 23]) { const r = 12 + (z / 30) * 3.6; G.lathe([[r + 0.2, z - 1.6], [r + 0.9, z], [r + 0.4, z + 1.6]], IRON, 14, [0, 0, 0], [1, 1], true); }
    for (const s of [-1, 1]) G.box(0, s * 15.4, 31, 2, 1, 3, VC.woodD);
    G.tube([[0, -15.4, 32], [5, -9, 44], [8, 0, 47], [5, 9, 44], [0, 15.4, 32]], 0.9, 0xc8a86a, { S: 4 });
    G.blob(-3, 2, 28, 2.4, 5, 5, 0x8aa0b0, { e: 1.4, nu: 5, nv: 4 }); G.blob(4, -4, 26.6, 3, 3, 0.6, 0x5a8a9a, { nu: 6, nv: 2 });
  })];
}
// ---- a fishing rod left to fish for itself: the rod along +X, its butt on the boards and its middle in a forked
// stick, a brass reel, a line from the tip down to a red and white float `drop` below the boards; beside it a tackle
// box open and a tin of worms
export function fishingRod(drop = 34) {
  drop = Math.round(drop / 2) * 2;
  return ['vfishrod|' + drop, shape((G) => {
    const tip = [168, 0, 86];
    G.tube([[0, 0, 3], [70, 0, 38], [130, 0, 68], tip], (t) => 2.2 - t * 1.8, (t) => (t < 0.16 ? 0x3a2a1e : 0xb8945a), { S: 6 });
    for (const t of [0.4, 0.62, 0.82]) G.lathe([[1.6, -0.6], [2.2, 0], [1.6, 0.6]], VC.brass, 6, [t * 168, 0, 4 + t * 84], [1, 1], true);
    { const k = G.n; G.lathe([[0, -2.4], [5, -2.4], [5.4, 0], [5, 2.4], [0, 2.4]], VC.brass, 10); G.place(k, { roll: 90, x: 22, y: 3.4, z: 11 }); G.tube([[22, 6, 11], [22, 9, 11], [25, 9, 14]], 0.7, IRON, { S: 3 }); }
    G.tube([[72, 0, 0], [72, 0, 34]], 2, BARK, { S: 5 }); for (const s of [-1, 1]) G.tube([[72, 0, 33], [72, s * 5, 44]], 1.5, BARK, { S: 4 });
    G.tube([tip, [172, 0, 40], [174, 0, -drop + 8]], 0.28, 0xe8e4dc, { S: 3 });
    G.lathe([[0, 0], [2.6, 3], [3, 5], [2.6, 7], [0.5, 10], [0.4, 14], [0, 14]], (k) => (k < 2 ? 0xf2f0ea : k < 4 ? 0xc8392e : 0x2a2a2a), 8, [174, 0, -drop]);
    // tackle box and worm tin
    G.box(30, -34, 6, 11, 16, 6, (nx, ny, nz) => (nz > 0.5 ? 0x2a2420 : 0x3a6a4a)); { const k = G.n; G.box(0, 0, 6, 1, 16, 6, 0x3a6a4a); G.place(k, { x: 18.4, y: -34, z: 11, pitch: -20 }); }
    for (const [y, c] of [[-42, 0xc8392e], [-36, 0xf2c23a], [-29, 0x3aa0e8]]) G.blob(32, y, 12.4, 1.4, 2.4, 1, c, { nu: 5, nv: 3 });
    G.lathe([[0, 0], [6, 0], [6, 7], [5, 7], [5, 5.6], [0, 5.6]], (k) => (k > 3 ? 0x4a3424 : 0x8a8e96), 10, [52, -26, 0]); G.tube([[50, -27, 5.6], [53, -24, 7.6], [55, -27, 5.8]], 0.8, 0xd88a8a, { S: 4 });
  })];
}
// ---- a mooring: an iron cleat on the boards, a coil of rope by it, the rope running off along -X and down to `drop`
// below at `len` away
export function mooring(len = 70, drop = 22) {
  len = Math.round(len / 5) * 5; drop = Math.round(drop / 2) * 2;
  return ['vmooring|' + len + '|' + drop, shape((G) => {
    const RP = 0xc8b48a;
    G.tube([[0, -7, 1.4], [0, -5, 4.6], [0, 5, 4.6], [0, 7, 1.4]], 1.5, IRON, { S: 5 }); G.box(0, 0, 0.8, 3, 9, 0.8, IRON);
    for (let i = 0; i < 4; i++) G.lathe([[8 - i * 0.6, 0], [10 - i * 0.6, 1.4], [8 - i * 0.6, 2.8]], i % 2 ? RP : dark(RP, 0.86), 12, [10, 20, i * 2.3], [1, 1], true);
    G.tube([[10, 12, 2], [3, 4, 4.4], [-2, -3, 4.6], [-12, -1, 1.6], [-len * 0.5, 0, -drop * 0.25], [-len, 0, -drop]], 1.3, RP, { S: 5 });
  })];
}
// ---- flames (draw this one glowing): tongues of fire leaning together, orange outside, yellow at the heart, a few
// sparks above. r the fire's radius, h its height.
export function flames(r = 30, h = 80, seed = 1) {
  r = Math.round(r); h = Math.round(h / 2) * 2;
  return ['vflames2|' + [r, h, seed % 4].join('|'), shape((G) => {
    const tongue = (x, y, rr, hh, lean, yaw, c0, c1) => { const k = G.n; G.lathe([[0, 0], [rr, hh * 0.14], [rr * 0.86, hh * 0.4], [rr * 0.42, hh * 0.74], [0, hh]], (i) => (i < 2 ? c0 : c1), 7); G.map(k, ([a, b, z]) => [a + Math.sin(z / hh * 3.4) * rr * 0.3, b, z]); G.place(k, { x, y, pitch: lean, yaw }); };
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + seed, d = r * 0.72, c = i % 2 ? 0xff6a14 : 0xff8a1a; tongue(Math.cos(a) * d, Math.sin(a) * d, r * (0.26 + rnd(i, seed) * 0.1), h * (0.5 + rnd(i, seed + 2) * 0.36), -9, (a * 180) / Math.PI, c, c); }
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + seed * 2, d = r * 0.3; tongue(Math.cos(a) * d, Math.sin(a) * d, r * 0.3, h * (0.74 + i * 0.08), -4, (a * 180) / Math.PI, 0xffa01a, 0xffa01a); }
    tongue(0, 0, r * 0.24, h * 0.7, 0, 0, 0xffd24a, 0xffe070);
  })];
}
// ---- the village lantern, used everywhere one hangs or stands: a six-sided iron frame (a stepped foot with a drop
// finial, six thin posts, two guard hoops, a peaked cap with a vent collar and a carrying ring) round a glass that is
// drawn separately, glowing. The glass is 24 across and 35 tall, centred on the origin; scale both alike.
export function lanternFrame() {
  return ['vlantern', shape((G) => {
    const I = 0x2e2e34, ID = 0x232328;
    G.lathe([[0, -30], [2.4, -27.4], [1.4, -24.6], [9, -24], [13.6, -21], [13.6, -18.4], [10.6, -17.4]], (k) => (k < 2 ? VC.brass : k % 2 ? I : ID), 6);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; G.tube([[Math.cos(a) * 12.6, Math.sin(a) * 12.6, -18.4], [Math.cos(a) * 12.6, Math.sin(a) * 12.6, 18]], 0.85, I, { S: 4, caps: false }); }
    for (const z of [-7, 7]) G.lathe([[12.5, z - 0.6], [13.3, z], [12.5, z + 0.6]], I, 6, [0, 0, 0], [1, 1], true);
    G.lathe([[10.6, 17.2], [14.8, 17.6], [15.8, 19.4], [12, 23.4], [6, 28.6], [4.2, 29.4], [4.2, 32.4], [5.6, 33.2], [3, 36], [0, 36.6]], (k) => (k === 1 || k === 6 ? ID : I), 6);
    G.tube([[0, -2.6, 36], [0, -3.6, 40], [0, 0, 43], [0, 3.6, 40], [0, 2.6, 36]], 0.8, I, { S: 4 });
  })];
}
export function lanternGlass() {
  return ['vlanternglass', shape((G) => { G.lathe([[0, -17.6], [9.6, -17.6], [11.4, -7], [11.4, 7], [9.4, 17.6], [0, 17.6]], (k) => (k === 2 ? 0xffffff : 0xe8e8e8), 6); })];
}
