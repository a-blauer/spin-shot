// The Ironworks' pieces: the bank's retaining wall and the coke ovens' bench in it, the blast furnace and its charging
// bridge, the casting house and its sand beds, the blowing engine house with its beam and cylinder, a round stack, the
// rolling mill's shed, its engine and flywheel and roll stands, the steam hammer, the puddling furnaces, the stockyard's
// heaps, the tramway and its tubs, pig iron, castings (cogwheels, pipes), the slag tip, the reservoir's kerb, a pipe line.
//
// Same rules as dest_props.js: UE frame (z up), [key, build] pairs whose keys carry every number the shape depends on,
// each piece standing on z = 0 and whole (blocks laid touching, so a course is one piece). Its front is +X unless it
// says otherwise. A piece with a glowing part returns { main, glow }: draw both at the same place.
import { shapeB as shape, shapeF, wob } from './propkit.js';
import { dark, mix } from './village_shapes.js';
import { q, rng } from './dest_props.js';
import { KC, brickRun } from './dest_props_works.js';

export const IR = {   // the ironworks' colours: furnace sandstone, soot, sand, ore, limestone, coke, slag, pig iron, timber
  stone: [0x8e8474, 0x827868, 0x9a907e, 0x786e60], stoneD: 0x5e564a, soot: 0x2a2624, sootL: 0x3e3834, sand: 0xb89a6a, sandD: 0x8e7650,
  ore: [0x8a3a26, 0x7a3220, 0x9a4630, 0x6e2c1c], lime: [0xc8c4b8, 0xb8b4a8, 0xd4d0c4], coke: [0x2e2e32, 0x3a3a40, 0x26262a],
  slag: [0x4a4a52, 0x3e3e46, 0x56565e, 0x34343c], glass: [0x2e5a5a, 0x3a6a5a, 0x5a5a3a], pig: 0x4a4a50, pigL: 0x6a6a70,
  timber: 0x6a5038, timberD: 0x4e3a28, timberL: 0x8a6a48, water: 0x4a6a7a, waterD: 0x3a5866, hot: 0xff7a2a, ember: 0xffb050,
};
const N = (s) => Math.abs(Math.round(s)) || 0;
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const deg = (r) => (r * 180) / Math.PI;
const pair = (key, draw) => ({ main: [key, shape((G) => draw(G, null))], glow: [key + '|glow', shapeF((P) => draw(null, P))] });

// ---- the bank's retaining wall: a face of coursed stone along Y (its face at x = 0 toward +X, the bank behind it),
// piers standing out of it every BK.pier, a coping along its top; the blocks laid touching. len long, h high
export const BK = { pier: 720 };
export function bankWall(len = 4000, h = 1100, seed = 1, pz = 0) {
  len = q(len, 100); h = q(h, 50); seed = N(seed); pz = Math.round(pz);
  return ['irbank|' + [len, h, seed % 4, pz].join('|'), shapeF((G) => {
    const R = rng(seed * 17 + len), hl = len / 2, ch = 55, bl = 280;
    for (let k = 0, z = 0; z < h - 1; k++, z += ch) { const z1 = Math.min(h, z + ch), off = k % 2 ? bl / 2 : 0;
      for (let y = -hl - off; y < hl; y += bl) { const y0 = Math.max(-hl, y), y1 = Math.min(hl, y + bl); if (y1 - y0 < 4) continue;
        G.box(-30 + (R() - 0.5) * 3, (y0 + y1) / 2, (z + z1) / 2, 30, (y1 - y0) / 2, (z1 - z) / 2, pick(IR.stone, k * 3 + Math.round(y / bl) + (R() < 0.2 ? 2 : 0))); } }
    // the piers: stepped back as they rise
    for (let y = -hl + BK.pier / 2; y < hl; y += BK.pier) for (let k = 0, z = 0; z < h - 1; k++, z += ch) { const z0 = Math.max(z, pz), z1 = z + ch; if (z1 - z0 < 2) continue; const out = z < h * 0.35 ? 70 : z < h * 0.7 ? 52 : 34; G.box(out / 2, y, (z0 + z1) / 2, out / 2, 60, (z1 - z0) / 2, pick(IR.stone, k + Math.round(y))); }
    // the coping
    for (let y = -hl; y < hl - 1; y += 200) G.box(-20, y + 100, h + 12, 44, 100, 12, pick([IR.stone[2], IR.stone[0]], Math.round(y / 200)));
  })];
}
// ---- the coke ovens' bench: a brick front along Y (its face toward +X) with n arched mouths in it, each with its iron
// door frame (some doors hung open), the dark of the oven behind; a stone coping; coke spilt at the mouths. OVB: sizes
export const OVB = { pitch: 300, d: 160, h: 440, mw: 200, mh: 200 };
export function ovenBench(n = 8, seed = 1) {
  seed = N(seed);
  return ['irovens3|' + [n, seed % 3].join('|'), shapeF((G) => {
    const { pitch, d, h, mw, mh } = OVB, L = n * pitch, hl = L / 2, R = rng(seed * 23 + n), a = mw / 2;
    // the brick: between the mouths up to the arches' springing, then whole above
    for (let i = 0; i <= n; i++) { const y0 = i ? -hl + i * pitch - (pitch - mw) / 2 : -hl, y1 = i < n ? -hl + i * pitch + (pitch - mw) / 2 : hl; brickRun(G, y0, y1, -d / 2, 0, mh, d, seed + i, true, true); }
    brickRun(G, -hl, hl, -d / 2, mh + a + 40, h, d, seed + 40, true, true);
    // round each mouth's head, between the springing and the solid courses: brick in steps, the arch ring of voussoirs
    for (let i = 0; i < n; i++) { const yc = -hl + (i + 0.5) * pitch;
      for (let z = mh; z < mh + a + 40; z += 20) { const open = z < mh + a ? Math.sqrt(Math.max(0, a * a - (z + 10 - mh) ** 2)) : 0; for (const s of [-1, 1]) { const ya = yc + s * (open + 1), yb = yc + s * (pitch / 2); G.box(-d / 2, (ya + yb) / 2, z + 10, d / 2, Math.abs(yb - ya) / 2, 10, pick(KC.brick, i + z / 20 + (s > 0 ? 1 : 0))); } }
      for (let j = 0; j <= 8; j++) { const th = (j / 8) * Math.PI, b = G.n; G.box(0, 0, 0, 10, 12, 20, j % 2 ? KC.trimD : KC.trim); G.place(b, { x: 2, y: yc + Math.cos(th) * (a + 20), z: mh + Math.sin(th) * (a + 20), roll: deg(th) - 90 }); }
      // the dark of the oven, its floor of ash; the iron frame round the mouth; the door
      G.box(-d / 2 - 2, yc, (mh + a) / 2, d / 2 - 8, a + 2, (mh + a) / 2, 0x141210); G.box(-d / 2 + 8, yc, 2, d / 2, a, 2, 0x3a3634);
      for (const s of [-1, 1]) G.box(4, yc + s * (a + 4), mh / 2, 4, 5, mh / 2, KC.iron); G.box(4, yc, mh + 3, 4, a + 9, 4, KC.iron);
      if (i % 3 === 1) { const b = G.n; G.box(0, a, mh / 2 - 4, 3, a, mh / 2 - 6, KC.iron); for (const z of [40, mh - 50]) G.box(3, a, z, 1.5, a - 8, 5, KC.ironL); G.place(b, { x: 8, y: yc - a, yaw: -12 }); }   // ajar: just off the mouth (too narrow a gap behind it for anything to get into)
      else { G.box(9, yc, mh / 2 - 4, 3, a - 2, mh / 2 - 6, KC.iron); for (const z of [40, mh - 50]) G.box(12, yc, z, 1.5, a - 10, 5, KC.ironL); G.box(13, yc + a * 0.6, mh * 0.5, 3, 3, 8, KC.ironL); }
      // coke spilt at the mouth
      for (let k = 0; k < 5; k++) G.blob(20 + R() * 60, yc + (R() - 0.5) * a * 1.6, 2, 14 + R() * 8, 12 + R() * 6, 6, pick(IR.coke, k + i), { e: 3, nu: 6, nv: 3 }); }
    for (let y = -hl; y < hl - 1; y += 150) G.box(-d / 2 + 6, y + 75, h + 9, d / 2 + 10, 75, 9, pick([IR.stone[2], IR.stone[0]], Math.round(y / 150)));
  })];
}
// ---- the blast furnace: a square stack of sandstone in courses, battered (BF.b wide at its foot, BF.t at its top, BF.h
// high), quoins at its corners, iron bands round it with plates at their ends; the tapping arch in its front (+X), deep
// (its hearth at the back, the tap hole, the runner out along its floor); the tuyere niches in its sides (+Y, -Y) where
// the blast comes in. On its top a flagged platform with a railing, the furnace mouth with its iron collar at the
// front, the charging house at the back (-X) toward the bank. Blown out: a last glow in the tap hole, nothing more.
export const BF = { b: 900, t: 620, h: 1100, a: 170, spring: 300, deep: 300, house: [-150, 260, 260] };
export const bfHalf = (z) => BF.b / 2 - ((BF.b - BF.t) / 2) * (z / BF.h);
export function blastFurnace(seed = 1) {
  seed = N(seed);
  return pair('irfurnace2|' + (seed % 2), (G, P) => {
    const { h, a, spring, deep } = BF, ch = 55, R = rng(seed * 29 + 5), bl = 150, archTop = spring + a, xb = bfHalf(0) - deep;
    const open = (z) => (z < spring ? a : z < archTop ? Math.sqrt(Math.max(0, a * a - (z - spring) ** 2)) : -1);   // the tapping arch's half-width at z
    const niche = (z) => (z < 200 ? 110 : z < 310 ? Math.sqrt(Math.max(0, 110 * 110 - (z - 200) ** 2)) : -1);   // a tuyere niche's
    if (P) { P.box(xb + 18, 0, 46, 3, 15, 20, IR.hot); P.box(xb + 20, 0, 48, 2, 8, 12, IR.ember); return; }
    for (let k = 0, z = 0; z < h - 1; k++, z += ch) { const z1 = Math.min(h, z + ch), w = bfHalf(z + ch / 2), off = k % 2 ? bl / 2 : 0;
      for (let f = 0; f < 4; f++) {   // the faces: +X and -X the full width, +Y and -Y between them
        const along = f < 2 ? w : w - 60, sx = f === 0 ? 1 : f === 1 ? -1 : 0, sy = f === 2 ? 1 : f === 3 ? -1 : 0, o = f === 0 ? Math.max(open(z), open(z1 - 1)) : f >= 2 ? Math.max(niche(z), niche(z1 - 1)) : -1;
        for (let u = -along - off; u < along; u += bl) { let u0 = Math.max(-along, u), u1 = Math.min(along, u + bl); if (u1 - u0 < 4) continue;
          if (o > 0 && u1 > -o - 2 && u0 < o + 2) { if (u0 < -o - 2) u1 = -o - 2; else if (u1 > o + 2) u0 = o + 2; else continue; }
          const col = z > h - 240 && R() < 0.45 ? IR.sootL : pick(IR.stone, k * 5 + f * 3 + Math.round(u / bl) + (R() < 0.18 ? 2 : 0)), um = (u0 + u1) / 2, uh = (u1 - u0) / 2, j = (R() - 0.5) * 3;
          if (sx) G.box(sx * (w - 30 + j), um, (z + z1) / 2, 30, uh, (z1 - z) / 2, col); else G.box(um, sy * (w - 30 + j), (z + z1) / 2, uh, 30, (z1 - z) / 2, col); } }
      // the core behind the faces, open where the tapping arch runs in
      const o = Math.max(open(z), open(z1 - 1)), wc = w - 58, zc = (z + z1) / 2, hz = (z1 - z) / 2;
      if (o > 0) { G.box((-wc + xb) / 2, 0, zc, (wc + xb) / 2, wc, hz, IR.stoneD); for (const s of [-1, 1]) G.box((xb + wc) / 2, s * (o + 2 + wc) / 2, zc, (wc - xb) / 2, (wc - o - 2) / 2, hz, IR.stoneD); }
      else G.box(0, 0, zc, wc, wc, hz, IR.stoneD); }
    // the tapping arch: its ring of voussoirs flush with the face, the dark inside (sides, soffit), the hearth wall at the
    // back with the tap hole, the runner's channel along the floor out of it
    for (let j = 0; j <= 10; j++) { const th = (j / 10) * Math.PI, zv = spring + Math.sin(th) * (a + 26), b = G.n; G.box(0, 0, 0, 34, 16, 26, j % 2 ? IR.stone[2] : IR.stone[0]); G.place(b, { x: bfHalf(zv) - 30, y: Math.cos(th) * (a + 26), z: zv, roll: deg(th) - 90 }); }
    G.box(xb + 4, 0, archTop / 2, 4, a + 4, archTop / 2, 0x221e1a);
    for (const s of [-1, 1]) G.box((xb + bfHalf(spring) - 4) / 2, s * (a + 3), spring / 2, (bfHalf(spring) - 4 - xb) / 2, 3, spring / 2, 0x3a342e);
    G.surf((u, v) => { const th = u * Math.PI, zz = spring + Math.sin(th) * (a + 3); return [xb + v * (bfHalf(zz) - 6 - xb), Math.cos(th) * (a + 3), zz]; }, 0, 1, 12, 0, 1, 2, 0x2e2a26);
    G.box(xb + 12, 0, 46, 8, 22, 26, 0x1a1210); G.box((xb + bfHalf(0)) / 2, 0, 1.4, (bfHalf(0) - xb) / 2 - 4, 20, 1.4, 0x4a3a2a); G.box((xb + bfHalf(0)) / 2, 0, 2.2, (bfHalf(0) - xb) / 2 - 4, 8, 0.6, 0x2a2420);
    // the tuyere niches each side: the round head, the dark of the niche, the blast pipe's nozzle out of it
    for (const s of [-1, 1]) { const w = bfHalf(250);
      for (let j = 0; j <= 6; j++) { const th = (j / 6) * Math.PI, b = G.n; G.box(0, 0, 0, 24, 12, 20, j % 2 ? IR.stone[2] : IR.stone[3]); G.place(b, { x: Math.cos(th) * 132, y: s * (w - 22), z: 200 + Math.sin(th) * 132, yaw: 90, roll: deg(th) - 90 }); }
      G.box(0, s * (w - 79), 155, 112, 23, 155, 0x221e1a); G.tube([[0, s * (w - 100), 150], [0, s * (w + 40), 150]], 22, KC.iron, { S: 10 });
      const b = G.n; G.lathe([[30, -4], [30, 4], [22, 4], [22, -4], [30, -4]], KC.ironL, 12, [0, 0, 0], [1, 1], true); G.place(b, { y: s * (w + 30), z: 150, roll: 90 }); }
    // the iron bands round it (cut where the tapping arch is), the plates at their ends
    for (const z of [380, 640, 900]) { const w = bfHalf(z) + 2, o = open(z) > 0 ? open(z) + 8 : 0;
      for (const sx of [-1, 1]) { if (sx > 0 && o) { for (const s of [-1, 1]) G.box(w, s * (o + w - 4) / 2, z, 2, (w - 4 - o) / 2, 6, KC.iron); } else G.box(sx * w, 0, z, 2, w - 4, 6, KC.iron); }
      for (const sy of [-1, 1]) G.box(0, sy * w, z, w - 4, 2, 6, KC.iron);
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { G.box(sx * (w + 1), sy * (w - 40), z, 3, 16, 16, KC.ironL); G.box(sx * (w - 40), sy * (w + 1), z, 16, 3, 16, KC.ironL); } }
    // the top: flags over it, the railing round its edge (open at the back where the bridge comes in), the mouth and its
    // collar at the front, the charging house at the back, open front and back for the tubs
    { const w = bfHalf(h), zt = h + 16; G.box(0, 0, h + 8, w + 14, w + 14, 8, IR.stone[1]);
      const post = (x, y) => G.box(x, y, zt + 50, 3, 3, 50, KC.iron), rail = (x0, y0, x1, y1) => { for (const zz of [zt + 48, zt + 96]) G.box((x0 + x1) / 2, (y0 + y1) / 2, zz, Math.abs(x1 - x0) / 2 + 3, Math.abs(y1 - y0) / 2 + 3, 2.5, KC.iron); };
      const e = w + 6, n = 6; for (let i = 0; i <= n; i++) { const u = -e + (2 * e * i) / n; post(e, u); post(u, e); post(u, -e); if (Math.abs(u) > 130) post(-e, u); }
      rail(e, -e, e, e); rail(-e, e, e, e); rail(-e, -e, e, -e); rail(-e, -e, -e, -130); rail(-e, 130, -e, e);
      const mx = w * 0.32; G.lathe([[118, zt], [118, zt + 26], [104, zt + 32], [96, zt + 32], [96, zt]], KC.iron, 20, [mx, 0, 0], [1, 1], true); G.lathe([[96, zt - 1], [96, zt + 1], [0, zt + 1]], 0x0e0c0a, 20, [mx, 0, 0]);
      const [hx0, hw2, hh] = BF.house, hd2 = hw2 / 2, x0 = hx0 - hd2, x1 = hx0 + hd2, ze = zt + hh;
      for (const s of [-1, 1]) brickRun(G, x0, x1, s * (hw2 / 2 - 10), zt, ze, 20, seed + 3 + s);
      for (const xx of [x0 + 10, x1 - 10]) { for (const s of [-1, 1]) brickRun(G, s * (hw2 / 2 - 20), s * 70, xx, zt, ze, 20, seed + 6 + s, true); brickRun(G, -70, 70, xx, zt + 210, ze, 20, seed + 9, true); }
      G.box(hx0, 0, zt + 0.6, hd2 - 2, hw2 / 2 - 20, 0.6, 0x3a3430);
      const zs = ze + 5 / Math.cos(0.5) + Math.tan(0.5) * (hw2 / 2 - (hw2 / 2 + 30) / 2);   // the slabs' middles: their undersides on the walls' outer edges
      for (const s of [-1, 1]) { const b = G.n; G.box(0, 0, 0, hd2 + 30, (hw2 / 2 + 30) / Math.cos(0.5) / 2, 5, pick(KC.slate, s + 1)); G.place(b, { x: hx0, y: (s * (hw2 / 2 + 30)) / 2, z: zs, roll: -s * deg(0.5) }); }
      for (const xx of [x0 + 10, x1 - 10]) { const k = G.n; for (const [y, z] of [[-hw2 / 2, ze], [hw2 / 2, ze], [0, ze + Math.tan(0.5) * (hw2 / 2)]]) G.v(xx, y, z, KC.brick[2]); G.idx.push(k, k + 1, k + 2); }
      G.box(hx0, 0, zs + (Math.tan(0.5) * (hw2 / 2 + 30)) / 2 + 5 / Math.cos(0.5) + 4, hd2 + 32, 8, 6, 0x6a6a70); }
  });
}
// ---- the charging bridge from the bank's top to the furnace's top: two lattice girders (top and bottom chords, the web
// of diagonals), a plank deck between them with the tramway's rails on it, a hand rail; along X, its deck at z = 0 (set
// it at the bank's height), its girders hanging below. len long
export function chargingBridge(len = 620) {
  len = q(len, 20);
  return ['irbridge|' + len, shape((G) => {
    const hl = len / 2, gw = 90, dh = 110;
    for (const s of [-1, 1]) { const y = s * gw; G.box(0, y, -6, hl, 6, 6, KC.iron); G.box(0, y, -dh, hl, 6, 6, KC.iron);
      for (let x = -hl, i = 0; x < hl - 1; x += 80, i++) { G.box(x + 1, y, -dh / 2 - 3, 4, 4, dh / 2 - 3, KC.ironL); G.tube([[x, y, i % 2 ? -dh : -12], [Math.min(hl, x + 80), y, i % 2 ? -12 : -dh]], 2.6, KC.iron, { S: 4, M: 3 }); } G.box(hl - 1, y, -dh / 2 - 3, 4, 4, dh / 2 - 3, KC.ironL);
      for (let x = -hl + 40; x < hl; x += 120) G.box(x, s * (gw + 4), 50, 2.5, 2.5, 50, KC.iron); G.box(0, s * (gw + 4), 100, hl, 2.5, 2.5, KC.iron); }
    for (let x = -hl, i = 0; x < hl - 1; x += 24, i++) G.box(x + 12, 0, -0.5, 11, gw - 6, 2.5, i % 2 ? IR.timber : IR.timberL);
    for (const s of [-1, 1]) G.box(0, s * 30, 4, hl, 2.5, 2.5, KC.rail);
    for (let x = -hl + 60; x < hl; x += 120) G.box(x, 0, -5.5, 10, gw - 4, 3, KC.iron);
  })];
}
// ---- the casting house before the furnace: timber posts on stone pads along both sides, a king-post truss across at
// each pair, purlins, a slate roof with a louvred vent along its ridge; open at its sides and its ends. Inside, the sand
// floor and the pig beds moulded in it: the sow down the middle from the furnace's end (-X), the pigs off it either side
// like a comb; a few pigs of iron left lying in them. Along X (len), d across. CH: its posts' pitch, eave, ridge
export const CH = { pitch: 440, e: 480, ridge: 760 };   // (posts wide apart: things coming in at a slant find the gaps)
export function castHouse(len = 1320, d = 1100, seed = 1) {
  len = q(len, 20); d = q(d, 20); seed = N(seed);
  return ['ircast3|' + [len, d, seed % 2].join('|'), shape((G) => {
    const { pitch, e, ridge } = CH, hl = len / 2, hd = d / 2, n = Math.max(2, Math.round(len / pitch)), R = rng(seed * 41 + len);
    // the sand floor and its beds
    G.box(0, 0, 1.2, hl - 20, hd - 30, 1.2, IR.sand);   // (low as a path: you walk on it, nothing to step up onto)
    G.box(-20, 0, 2.6, hl - 40, 14, 0.3, IR.sandD);
    for (let x = -hl + 120; x < hl - 80; x += 64) for (const s of [-1, 1]) { G.box(x, s * (hd * 0.42), 2.6, 9, hd * 0.36, 0.3, IR.sandD); if (R() < 0.28) G.box(x + (R() - 0.5) * 4, s * (hd * 0.42), 5.4, 7, hd * 0.3, 3, pick([IR.pig, IR.pigL], Math.round(x))); }
    for (const s of [-1, 1]) G.box(0, s * (hd * 0.06 + 6), 2.6, hl - 70, 4, 0.3, IR.sandD);
    // the posts, the trusses, the purlins
    for (let i = 0; i <= n; i++) { const x = -hl + (len * i) / n;
      for (const s of [-1, 1]) { G.box(x, s * hd, 9, 26, 26, 9, IR.stone[1]); G.box(x, s * hd, (e + 18) / 2, 12, 12, (e - 18) / 2, IR.timberD); G.tube([[x, s * hd, e - 110], [x, s * (hd - 90), e - 6]], 5, IR.timberD, { S: 5 }); }
      G.box(x, 0, e + 8, 12, hd + 40, 9, IR.timber); G.box(x, 0, (e + ridge) / 2 + 6, 9, 9, (ridge - e) / 2 - 4, IR.timberD);
      for (const s of [-1, 1]) { G.tube([[x, s * (hd + 40), e + 14], [x, 0, ridge]], 9, IR.timber, { S: 6 }); G.tube([[x, 0, e + 40], [x, s * hd * 0.5, e + 14 + (ridge - e - 14) * 0.5]], 5, IR.timberD, { S: 5 }); } }
    for (const s of [-1, 1]) for (const f of [0.15, 0.5, 0.85]) G.box(0, s * (hd + 40) * (1 - f), e + 14 + (ridge - e - 14) * f + 10, hl + 30, 7, 7, IR.timberD);
    // the slates, in courses, on both slopes; the ridge's vent
    for (const s of [-1, 1]) { const rows = 10; for (let r = 0; r < rows; r++) { const f0 = r / rows, f1 = (r + 1) / rows, y0 = s * (hd + 60) * (1 - f0), y1 = s * (hd + 60) * (1 - f1), z0 = e + 4 + (ridge - e - 4) * f0, z1 = e + 4 + (ridge - e - 4) * f1, k = G.n, c = pick(KC.slate, r + (s > 0 ? 1 : 0));
        for (const [y, z] of [[y0, z0 + 18], [y1, z1 + 18]]) for (const x of [-hl - 40, hl + 40]) G.v(x, y, z, c); G.idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
        const k2 = G.n; for (const [y, z] of [[y0, z0 + 14], [y1, z1 + 14]]) for (const x of [-hl - 40, hl + 40]) G.v(x, y, z, 0x2a2624); G.idx.push(k2, k2 + 3, k2 + 1, k2, k2 + 2, k2 + 3); } }
    G.box(0, 0, ridge + 44, hl - 60, 40, 4, KC.slate[2]); for (const s of [-1, 1]) G.box(0, s * 34, ridge + 30, hl - 60, 3, 14, 0x2a2624); for (let x = -hl + 80; x < hl - 70; x += 40) G.box(x, 0, ridge + 30, 2, 36, 12, 0x3a3a40);
  })];
}
export const castHangs = (len, d) => { const out = [], n = Math.max(2, Math.round(len / CH.pitch)); for (let i = 1; i < n; i++) { const x = -len / 2 + (len * i) / n; for (const y of [-d * 0.28, d * 0.28]) out.push([x, y, CH.e - 2]); } return out; };
// ---- the blowing engine house: a tall house of coursed stone, its ridge along X, the bob wall its front gable (+X)
// with the great beam out through it near its top; tall round-headed windows in its sides, a door at the back; slates.
// Outside the bob wall the blowing cylinder on its plinth, the rod down into it from the beam's nose, the blast main's
// stub out of its side (+Y). EH: its size; the cylinder's place
export const EH = { w: 560, d: 460, e: 980, beam: 880, cyl: [440, 0], cylR: 100 };
export function engineHouse(seed = 1) {
  seed = N(seed);
  return ['irengine2|' + (seed % 2), shapeF((G) => {
    const { w, d, e, beam } = EH, hw = w / 2, hd = d / 2, ridge = e + hd * 0.7, R = rng(seed * 31 + 3), ch = 52, bl = 140;
    const win = (u, z) => Math.abs(u) < 52 && z > 360 && z < 700 + (Math.abs(u) < 52 ? Math.sqrt(Math.max(0, 52 * 52 - u * u)) : 0);
    for (let k = 0, z = 0; z < e - 1; k++, z += ch) { const z1 = Math.min(e, z + ch), off = k % 2 ? bl / 2 : 0;
      for (let f = 0; f < 4; f++) { const front = f === 0, back = f === 1, along = f < 2 ? hd : hw - 70, t = front ? 90 : 70;
        for (let u = -along - off; u < along; u += bl) { let u0 = Math.max(-along, u), u1 = Math.min(along, u + bl); if (u1 - u0 < 4) continue;
          const holes = f >= 2 ? [-130, 130].map((c) => [c - 52, c + 52, 360, 752]) : back ? [[-70, 70, 0, 260]] : [];
          let cut = false; for (const [h0, h1, hz0, hz1] of holes) { if (z1 <= hz0 || z >= hz1 || u1 <= h0 - 2 || u0 >= h1 + 2) continue; const top = hz1 - (f >= 2 ? 52 : 0), mid = (h0 + h1) / 2, half = (h1 - h0) / 2;
            const ow = z < top ? half : Math.sqrt(Math.max(0, half * half - (z - top) ** 2)); if (ow <= 0) continue; const a0 = mid - ow - 2, a1 = mid + ow + 2; if (u1 <= a0 || u0 >= a1) continue; if (u0 < a0 && u1 > a1) { G.box(...(f < 2 ? [(front ? 1 : -1) * (hw - t / 2), (u0 + a0) / 2] : [(u0 + a0) / 2, (f === 2 ? 1 : -1) * (hd - t / 2)]), (z + z1) / 2, ...(f < 2 ? [t / 2, (a0 - u0) / 2] : [(a0 - u0) / 2, t / 2]), (z1 - z) / 2, pick(IR.stone, k + f)); u0 = a1; } else if (u0 < a0) u1 = a0; else if (u1 > a1) u0 = a1; else { cut = true; } }
          if (cut || u1 - u0 < 4) continue; const col = pick(IR.stone, k * 3 + f * 5 + Math.round(u / bl) + (R() < 0.2 ? 1 : 0)), um = (u0 + u1) / 2, uh = (u1 - u0) / 2;
          if (f < 2) G.box((front ? 1 : -1) * (hw - t / 2), um, (z + z1) / 2, t / 2, uh, (z1 - z) / 2, col); else G.box(um, (f === 2 ? 1 : -1) * (hd - t / 2), (z + z1) / 2, uh, t / 2, (z1 - z) / 2, col); } } }
    G.box(0, 0, e / 2, hw - 80, hd - 62, e / 2, 0x1e1a18);
    // the gables in stone up to the ridge: each course cut to the roof's slope (its ends lie under the slates, never
    // through them, never short of them)
    const under = (z) => Math.max(0, (hd + 30) * (1 - (z - (e - 21)) / (ridge - e + 21)) - 2);   // half-width under the slates at z
    const prism = (x0, x1, P, c) => { const b = G.n; for (const x of [x0, x1]) for (const [y, z] of P) G.v(x, y, z, c); const n = P.length;
      for (let i = 1; i < n - 1; i++) G.idx.push(b, b + i, b + i + 1, b + n, b + n + i + 1, b + n + i); for (let i = 0; i < n; i++) { const j = (i + 1) % n; G.idx.push(b + i, b + j, b + n + j, b + i, b + n + j, b + n + i); } };
    for (const sx of [-1, 1]) for (let k = 0, z = e; z < ridge - 2; k++, z += ch) { const z1 = Math.min(ridge, z + ch), h0 = under(z), h1 = under(z1), t = sx > 0 ? 90 : 70; if (h0 < 2) break;
      prism(sx * (hw - t), sx * hw, h1 > 1 ? [[-h0, z], [h0, z], [h1, z1], [-h1, z1]] : [[-h0, z], [h0, z], [0, z1]], pick(IR.stone, k + (sx > 0 ? 2 : 0))); }
    // the windows' glass and frames, the door, a lintel over each
    for (const s of [-1, 1]) for (const c of [-130, 130]) { G.box(c, s * (hd - 40), 556, 52, 3, 196, KC.glass); G.box(c, s * (hd - 39), 556, 2, 2, 196, KC.cream); for (const z of [460, 560, 660]) G.box(c, s * (hd - 38), z, 52, 2, 1.5, KC.cream); }
    G.box(-hw + 34, 0, 130, 3, 72, 130, KC.green); G.box(-hw - 2, 0, 282, 6, 96, 18, IR.stone[2]);
    // the roof, in courses of slate, a ridge
    for (const s of [-1, 1]) { const rows = 9; for (let r = 0; r < rows; r++) { const f0 = r / rows, f1 = (r + 1) / rows, y0 = s * (hd + 30) * (1 - f0), y1 = s * (hd + 30) * (1 - f1), z0 = e - 21 + (ridge - e + 21) * f0, z1 = e - 21 + (ridge - e + 21) * f1, k = G.n, c = pick(KC.slate, r + (s > 0 ? 1 : 0));
      for (const [y, zz] of [[y0, z0], [y1, z1]]) for (const x of [-hw - 20, hw + 20]) G.v(x, y, zz, c); G.idx.push(k, k + 1, k + 3, k, k + 3, k + 2); } }
    G.box(0, 0, ridge + 4, hw + 22, 8, 6, 0x6a6a70);
    G.box(0, 0, e - 8, hw - 70, hd - 60, 8, 0x1e1a18);
    // the beam out through the bob wall, its nose; the rod down into the cylinder; the cylinder on its plinth
    const [cx, cy] = EH.cyl, cr = EH.cylR; G.box(hw - 60 + (cx + 40 - hw + 60) / 2, 0, beam, (cx + 40 - hw + 60) / 2, 26, 40, 0x4a3a2e); G.box(cx + 30, 0, beam, 14, 30, 46, KC.iron); for (const s of [-1, 1]) G.box(hw + 120, s * 27, beam, 140, 2, 34, KC.iron);
    G.box(cx, cy, 70, cr + 50, cr + 50, 70, IR.stone[1]); G.box(cx, cy, 145, cr + 56, cr + 56, 5, IR.stone[2]);
    G.lathe([[cr, 150], [cr, 560], [cr + 10, 566], [cr + 10, 580], [0, 580]], (k) => (k < 1 ? KC.iron : KC.ironL), 20, [cx, cy, 0]); for (const z of [240, 400, 520]) G.lathe([[cr + 3, z - 6], [cr + 3, z + 6], [cr, z + 6]], KC.ironL, 20, [cx, cy, 0], [1, 1], true);
    G.tube([[cx, cy, 580], [cx + 8, cy, beam - 46]], 9, KC.ironL, { S: 8 });
    G.tube([[cx, cy + cr - 10, 300], [cx, cy + cr + 90, 300]], 38, KC.iron, { S: 12 }); const fb = G.n; G.lathe([[48, -5], [48, 5], [38, 5], [38, -5], [48, -5]], KC.ironL, 14, [0, 0, 0], [1, 1], true); G.place(fb, { x: cx, y: cy + cr + 86, z: 300, roll: 90 });
  })];
}
// ---- a round stack: brick, tapering, a stone base and an iron band or two, a corbelled cap; soot at its top
export function roundStack(h = 1800, r = 90) {
  h = q(h, 100); r = q(r, 10);
  return ['irstack|' + [h, r].join('|'), shape((G) => {
    G.lathe([[r + 40, 0], [r + 40, 120], [r + 30, 130]], IR.stone[1], 16); G.lathe([[r + 30, 130], [r + 22, 140]], IR.stone[2], 16, [0, 0, 0], [1, 1], true);
    const n = Math.round((h - 140) / 60); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, r0 = (r + 22) * (1 - t0 * 0.32), r1 = (r + 22) * (1 - t1 * 0.32), z0 = 140 + (h - 140 - 60) * t0, z1 = 140 + (h - 140 - 60) * t1; G.lathe([[r0, z0], [r1, z1]], t1 > 0.86 ? IR.soot : pick(KC.brick, i), 16, [0, 0, 0], [1, 1], true); }
    const rt = (r + 22) * 0.68, zt = h - 60; G.lathe([[rt, zt], [rt + 12, zt + 10], [rt + 12, zt + 34], [rt + 4, zt + 40], [rt + 4, zt + 60], [rt - 10, zt + 60], [rt - 10, zt + 40], [0, zt + 40]], (k) => (k < 3 ? KC.trimD : IR.soot), 16);
    for (const f of [0.3, 0.6]) { const z = 140 + (h - 200) * f, rr = (r + 22) * (1 - f * 0.32); G.lathe([[rr + 2, z - 5], [rr + 2, z + 5], [rr - 1, z + 5]], KC.iron, 16, [0, 0, 0], [1, 1], true); }
  })];
}
// ---- the rolling mill's shed: cast-iron columns along both sides, an iron truss across at each pair (its bottom chord,
// its rafters, a king rod, struts), purlins; a slate roof with a raised louvred lantern along its ridge; open at its
// sides and ends, a boarded gable at each end above the trusses. Along Y (len), d across. MS: the columns' pitch, eave
// and ridge
export const MS = { pitch: 520, e: 640, ridge: 940 };
export function millShed(len = 2600, d = 1200, seed = 1) {
  len = q(len, 20); d = q(d, 20); seed = N(seed);
  return ['irmill2|' + [len, d, seed % 2].join('|'), shape((G) => {
    const { pitch, e, ridge } = MS, hl = len / 2, hd = d / 2, n = Math.max(2, Math.round(len / pitch)), I = KC.iron, IL = KC.ironL;
    for (let i = 0; i <= n; i++) { const y = -hl + (len * i) / n;
      for (const s of [-1, 1]) { const x = s * hd; G.box(x, y, 8, 30, 30, 8, IR.stone[1]); G.lathe([[16, 16], [13, 40], [11, 60], [11, e - 40], [14, e - 20], [20, e - 10], [20, e]], (k) => (k < 2 ? IL : I), 10, [x, y, 0]);
        G.tube([[x, y, e - 140], [x - s * 110, y, e + 2]], 4, I, { S: 4 }); }
      G.box(0, y, e + 8, hd + 30, 8, 8, I); G.box(0, y, (e + ridge) / 2 + 4, 3, 3, (ridge - e) / 2, IL);
      for (const s of [-1, 1]) { G.tube([[s * (hd + 30), y, e + 16], [0, y, ridge]], 6, I, { S: 5 }); G.tube([[0, y, e + 14], [s * hd * 0.5, y, e + 16 + (ridge - e - 16) * 0.5]], 3, IL, { S: 4 }); } }
    for (const s of [-1, 1]) for (const f of [0.12, 0.45, 0.78]) { const x = (hd + 30) * (1 - f); G.box(s * x, 0, e + 16 + (ridge - e - 6) * (1 - x / (hd + 50)) - 4, 6, hl + 20, 6, I); }
    // the slates, in courses, both slopes, up to the lantern; the lantern (its louvres, its own little roof)
    for (const s of [-1, 1]) { const rows = 10; for (let r = 0; r < rows; r++) { const f0 = (r / rows) * 0.86, f1 = ((r + 1) / rows) * 0.86, x0 = s * (hd + 50) * (1 - f0), x1 = s * (hd + 50) * (1 - f1), z0 = e + 6 + (ridge - e - 6) * f0, z1 = e + 6 + (ridge - e - 6) * f1, k = G.n, c = pick(KC.slate, r + (s > 0 ? 1 : 0));
        for (const [x, z] of [[x0, z0 + 14], [x1, z1 + 14]]) for (const y of [-hl - 30, hl + 30]) G.v(x, y, z, c); G.idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
        const k2 = G.n; for (const [x, z] of [[x0, z0 + 10], [x1, z1 + 10]]) for (const y of [-hl - 30, hl + 30]) G.v(x, y, z, 0x2a2624); G.idx.push(k2, k2 + 3, k2 + 1, k2, k2 + 2, k2 + 3); } }
    const lx = (hd + 50) * 0.14, lz = e + 6 + (ridge - e - 6) * 0.86 + 12;
    for (const s of [-1, 1]) { G.box(s * lx, 0, lz + 40, 3, hl + 26, 40, 0x2a2624); for (let y = -hl - 20; y < hl + 20; y += 40) G.box(s * (lx + 2), y, lz + 40, 2, 2, 40, IL); }
    for (const s of [-1, 1]) { const b = G.n; G.box(0, 0, 0, (lx + 40) / Math.cos(0.4) / 2, hl + 36, 4, pick(KC.slate, s + 1)); G.place(b, { x: (s * (lx + 40)) / 2, z: lz + 84 + (Math.tan(0.4) * (lx - 40)) / 2, pitch: s * deg(0.4) }); }
    // the boarded gables over the end trusses
    for (const s of [-1, 1]) { const y = s * hl; for (let x = -hd - 20; x < hd + 20; x += 40) { const top = e + 16 + (ridge - e - 16) * (1 - Math.abs(x + 20) / (hd + 30)) - 6; if (top < e + 24) continue; G.box(x + 20, y + s * 10, (e + 16 + top) / 2, 19, 3, (top - e - 16) / 2, x % 80 ? IR.timber : IR.timberD); } }
  })];
}
export const millHangs = (len, d) => { const out = [], n = Math.max(2, Math.round(len / MS.pitch)); for (let i = 0; i <= n; i++) { const y = -len / 2 + (len * i) / n; for (const x of [-d * 0.3, d * 0.3]) out.push([x, y, MS.e - 1]); } return out; };
// ---- the mill engine and its flywheel: a horizontal engine on its bed of stone (the cylinder at -X, the crosshead in
// its guides, the connecting rod to the crank) driving the great wheel, which turns half sunk in its pit (+X) on its
// shaft in two bearings; the shaft out to the roll stands (+Y). FW: the wheel's radius, the shaft's height, its x
export const FW = { r: 300, z: 160, x: 300, y: 190, shaft: 480 };
export function millEngine() {
  return ['irmillengine3', shape((G) => {
    const { r, z, x, y } = FW, I = KC.iron, IL = KC.ironL;
    G.box(-160, 0, 42, 330, 110, 42, IR.stone[1]); G.box(-160, 0, 85, 334, 114, 2, IR.stone[2]);
    G.box(-330, 0, 170, 40, 90, 86, I); { const b = G.n; G.lathe([[0, -150], [76, -150], [80, -140], [80, 140], [76, 150], [0, 150]], (k) => (k === 2 ? IL : I), 16); G.place(b, { x: -330, y: 0, z: 170, pitch: 90 }); }
    for (const s of [-1, 1]) G.box(-60, s * 40, 170, 150, 6, 8, IL); G.box(-110, 0, 170, 20, 30, 20, KC.brass); G.tube([[-180, 0, 170], [-110, 0, 170]], 7, IL, { S: 8 });
    // the crank at the end of the bed, the connecting rod to it, the shaft out of it past the wheel to the rolls (+Y)
    { const b = G.n; G.lathe([[64, -10], [64, 10], [0, 10]], I, 16); G.lathe([[64, -10], [0, -10]], I, 16); G.place(b, { x, y: -24, z, roll: 90 }); }
    G.tube([[-110, 0, 170], [x - 46, -40, z - 30]], 11, I, { S: 8 }); G.tube([[x - 46, -48, z - 30], [x - 46, -24, z - 30]], 9, IL, { S: 8 });
    G.tube([[x, -40, z], [x, FW.shaft - 20, z]], 20, IL, { S: 10 }); G.box(x, FW.shaft - 20, z, 30, 20, 30, I);
    // the pit under the wheel, its kerb; the wheel (rim, spokes, boss) on the shaft; its bearings on their stone blocks
    G.box(x, y, 0.6, r + 20, 50, 0.6, 0x141210); for (const s of [-1, 1]) { G.box(x, y + s * 56, 3, r + 28, 6, 3, IR.stone[2]); G.box(x + s * (r + 24), y, 3, 6, 50, 3, IR.stone[2]); }
    { const b2 = G.n; G.lathe([[r, -26], [r, 26], [r - 30, 26], [r - 30, -26], [r, -26]], (k) => (k === 0 ? IL : I), 40, [0, 0, 0], [1, 1], true); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; G.tube([[Math.cos(a) * 36, Math.sin(a) * 36, 0], [Math.cos(a) * (r - 26), Math.sin(a) * (r - 26), 0]], 11, I, { S: 6 }); } G.lathe([[44, -32], [44, 32], [0, 32]], I, 14); G.lathe([[44, -32], [0, -32]], I, 14); G.place(b2, { x, y, z, roll: 90 }); }
    for (const yy of [y - 110, y + 110, FW.shaft - 50]) { G.box(x, yy, (z - 20) / 2, 56, 28, (z - 20) / 2, IR.stone[1]); G.box(x, yy, z - 10, 42, 22, 16, I); }
  })];
}
// ---- a roll stand: two cast housings (tall, a window through each), three rolls between them, the screws on their
// tops, the bed plate, the spindle out to the next; along Y, the rolls' axes along Y
export function rollStand(seed = 1) {
  seed = N(seed);
  return ['irroll|' + (seed % 2), shape((G) => {
    const I = KC.iron, IL = KC.ironL;
    G.box(0, 0, 10, 110, 200, 10, I);
    for (const s of [-1, 1]) { const y = s * 130; G.box(-64, y, 150, 22, 36, 140, I); G.box(64, y, 150, 22, 36, 140, I); G.box(0, y, 284, 86, 36, 14, I); G.box(0, y, 22, 86, 36, 12, I); G.lathe([[14, 296], [14, 340], [30, 340], [30, 350], [0, 350]], IL, 10, [0, y, 0]); }
    for (const zz of [90, 160, 230]) { const b = G.n; G.lathe([[0, -170], [36, -170], [36, 170], [0, 170]], (k) => (k === 1 ? IL : I), 14); G.place(b, { z: zz, roll: 90 }); for (const s of [-1, 1]) G.box(0, s * 130, zz, 42, 30, 30, IL); }
    G.tube([[0, 166, 160], [0, 300, 160]], 16, IL, { S: 8 }); G.box(0, 300, 160, 30, 20, 30, I);
  })];
}
// ---- the steam hammer: two cast standards (A-frames, their feet on the bed plate) meeting under the cylinder, the
// piston rod down to the tup, the tup over the anvil, the anvil's great block in its stone bed; the valve gear's handle
export function steamHammer() {
  return ['irhammer', shape((G) => {
    const I = KC.iron, IL = KC.ironL, H = 560;
    G.box(0, 0, 10, 200, 150, 10, IR.stone[1]); G.box(0, 0, 50, 70, 60, 30, I); G.box(0, 0, 88, 54, 46, 8, IL);
    for (const s of [-1, 1]) { G.box(0, s * 130, 24, 60, 30, 4, I); G.tube([[-46, s * 130, 24], [-14, s * 60, H - 40]], 13, I, { S: 6 }); G.tube([[46, s * 130, 24], [14, s * 60, H - 40]], 13, I, { S: 6 }); G.box(0, s * 96, 300, 40, 4, 8, IL); }
    G.box(0, 0, H - 30, 40, 80, 14, I); G.lathe([[60, H - 16], [60, H + 140], [66, H + 146], [66, H + 156], [0, H + 156]], (k) => (k < 1 ? I : IL), 16);
    G.tube([[0, 0, H - 30], [0, 0, 250]], 10, IL, { S: 8 }); G.box(0, 0, 210, 50, 44, 40, I); G.box(0, 0, 166, 40, 34, 4, IL);
    for (const s of [-1, 1]) G.box(0, s * 30, 380, 5, 5, 150, IL);
    G.tube([[36, 46, H + 60], [140, 90, H - 60], [150, 100, 330]], 3, IL, { S: 4 }); G.blob(150, 100, 326, 8, 8, 8, KC.brass, { nu: 6, nv: 4 });
  })];
}
// ---- a puddling furnace: a brick box bound in iron (the buckstays, the tie rods over it), the working door in its
// front (+Y) on its chain, the fire door at its end (+X), the stack at its other end (-X); the fire's last glow at the
// peep hole in the door
export const PF = { l: 460, w: 240, h: 170, stack: 760 };
export function puddlingFurnace(seed = 1) {
  seed = N(seed);
  return pair('irpuddle|' + (seed % 2), (G, P) => {
    const { l, w, h, stack } = PF, hl = l / 2, hw = w / 2;
    if (P) { P.box(30, hw + 7, 92, 7, 1, 5, IR.ember); P.box(hl + 3, 0, 60, 1, 12, 8, IR.hot); return; }
    brickRun(G, -hl, hl, -hw + 12, 0, h, 24, seed + 1); brickRun(G, -hl, hl, hw - 12, 0, h, 24, seed + 2); brickRun(G, -hw + 24, hw - 24, hl - 12, 0, h, 24, seed + 3, true); brickRun(G, -hw + 24, hw - 24, -hl + 12, 0, h, 24, seed + 4, true);
    G.box(0, 0, h / 2, hl - 24, hw - 24, h / 2, 0x1e1a18); G.box(0, 0, h + 8, hl + 6, hw + 6, 8, KC.trimD);
    for (const x of [-hl + 40, -hl / 3, hl / 3, hl - 40]) for (const s of [-1, 1]) { G.box(x, s * (hw + 3), h / 2 + 10, 6, 3, h / 2 + 18, KC.iron); } for (const x of [-hl + 40, -hl / 3, hl / 3, hl - 40]) G.box(x, 0, h + 26, 3, hw + 4, 2, KC.iron);
    G.box(30, hw + 3, 80, 46, 3, 42, KC.iron); G.box(30, hw + 6, 92, 9, 1, 6, 0x1a1210); G.tube([[30, hw + 6, 122], [30, hw + 6, h + 40], [30, hw + 6, h + 80]], 1.5, KC.ironL, { S: 4 }); G.box(30, hw + 5, h + 80, 18, 4, 3, KC.iron);
    G.box(hl + 3, 0, 60, 3, 26, 30, KC.iron);
    const sx = -hl + 50; brickRun(G, sx - 50, sx + 50, -48, h, stack, 16, seed + 5); brickRun(G, sx - 50, sx + 50, 48, h, stack, 16, seed + 6); brickRun(G, -40, 40, sx - 42, h, stack, 16, seed + 7, true); brickRun(G, -40, 40, sx + 42, h, stack, 16, seed + 8, true);
    G.box(sx, 0, stack + 6, 56, 56, 6, KC.trimD); G.box(sx, 0, stack + 1, 36, 36, 1, 0x0e0c0a); G.box(sx, 0, stack - 30, 54, 54, 4, KC.iron);
  });
}
// ---- a heap in the stockyard: a mound of lumps (ore red-brown, limestone pale, coke black and grey), lumps loose on its
// slopes and spilt round its foot. rx by ry at its foot, h high. heapLayers: its bodies ([z0, z1, kx, ky]: the share of
// rx, ry it holds between z0 and z1)
const HEAPC = { ore: IR.ore, lime: IR.lime, coke: IR.coke, slag: IR.slag };
// the height of a blob's drawn top (its facets, as G.blob lays them) over x, y; null off it. For seating things on it
export const blobTop = (cx, cy, cz, hx, hy, hz, { e = 2, nu = 20, nv = 12, warp = null } = {}) => {
  const sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p), p = 2 / e, P = [], T = [];
  for (let j = 0; j <= nv; j++) { const row = []; for (let i = 0; i < nu; i++) { const th = (i / nu) * Math.PI * 2, ph = -Math.PI / 2 + (j / nv) * Math.PI, cp = Math.cos(ph); let x = hx * sp(cp, p) * sp(Math.cos(th), p), y = hy * sp(cp, p) * sp(Math.sin(th), p), z = hz * sp(Math.sin(ph), p); if (warp) [x, y, z] = warp(x, y, z, cp * Math.cos(th), cp * Math.sin(th), Math.sin(ph)); row.push([cx + x, cy + y, cz + z]); } P.push(row); }
  for (let j = Math.floor(nv / 2); j < nv; j++) for (let i = 0; i < nu; i++) { const a = P[j][i], a2 = P[j][(i + 1) % nu], d = P[j + 1][i], d2 = P[j + 1][(i + 1) % nu]; T.push([a, a2, d], [a2, d2, d]); }
  return (X, Y) => { for (const [A, B, C] of T) { const ux = B[0] - A[0], uy = B[1] - A[1], vx = C[0] - A[0], vy = C[1] - A[1], wx = X - A[0], wy = Y - A[1], den = ux * vy - vx * uy; if (Math.abs(den) < 1e-9) continue; const s = (wx * vy - vx * wy) / den, t = (ux * wy - wx * uy) / den; if (s >= -1e-6 && t >= -1e-6 && s + t <= 1 + 1e-6) return A[2] + s * (B[2] - A[2]) + t * (C[2] - A[2]); } return null; };
};
export const heapLayers = (h) => [[0, h * 0.3, 0.94, 0.94], [h * 0.3, h * 0.65, 0.8, 0.8], [h * 0.65, h * 0.95, 0.5, 0.5]];
export function heap(rx = 400, ry = 300, h = 220, kind = 'ore', seed = 1) {
  rx = q(rx, 20); ry = q(ry, 20); h = q(h, 10); seed = N(seed);
  return ['irheap3|' + [rx, ry, h, kind, seed % 4].join('|'), shapeF((G) => {
    const R = rng(seed * 43 + rx + ry), C = HEAPC[kind] || IR.ore;
    const O = { e: 2.1, nu: 18, nv: 7, warp: (x, y, z) => { const k = 1 + 0.07 * wob(x * 0.02 + seed, y * 0.02); return [x * k, y * k, Math.max(-8, z) * (1 + 0.08 * wob(y * 0.03, x * 0.03 + seed))]; } }, top = blobTop(0, 0, -8, rx, ry, h + 8, O);
    G.blob(0, 0, -8, rx, ry, h + 8, (nx, ny, nz) => pick(C, Math.round((nx * 3 + ny * 5 + nz * 7) * 3 + seed)), O);
    const sz = kind === 'coke' ? 1.2 : 1;
    // the lumps on its slopes: each where the warped surface really is (the warp moves the point under it)
    for (let i = 0; i < 40; i++) { const a = R() * 6.28, t = Math.sqrt(R()) * 0.96, x = Math.cos(a) * rx * t, y = Math.sin(a) * ry * t, zt = (h + 8) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.1)), 1 / 2.1) - 8, s = (10 + R() * 12) * sz;
      const k = 1 + 0.07 * wob(x * 0.02 + seed, y * 0.02), zs = top(x * k, y * k); G.blob(x * k, y * k, zs == null ? s * 0.4 : Math.max(s * 0.4, zs - s * 0.3), s, s * (0.7 + R() * 0.4), s * 0.75, pick(C, i), { e: 2.6, nu: 6, nv: 4 }); }
    for (let i = 0; i < 12; i++) { const a = R() * 6.28, x = Math.cos(a) * rx * (1.02 + R() * 0.12), y = Math.sin(a) * ry * (1.02 + R() * 0.12), s = 8 + R() * 8; G.blob(x, y, s * 0.4, s, s * 0.8, s * 0.6, pick(C, i + 2), { e: 2.6, nu: 6, nv: 4 }); }
  })];
}
// ---- the tramway: two light rails a narrow gauge apart on sleepers in a strip of cinders, never above a step; along X
export const TG = 64;
export function tramway(len = 1000, seed = 1) {
  len = q(len, 20); seed = N(seed);
  return ['irtram|' + [len, seed % 2].join('|'), shape((G) => {
    const hl = len / 2, R = rng(seed * 7 + len);
    G.surf((u, v) => [-hl + u * len, (v - 0.5) * 2 * (TG / 2 + 40), 1.2], 0, 1, Math.max(2, Math.round(len / 60)), 0, 1, 2, (u, v) => (Math.sin(u * len * 0.05 + v * 7) > 0.3 ? 0x3e3a36 : 0x4a4640));
    for (let x = -hl + 20; x < hl - 10; x += 40) G.box(x + (R() - 0.5) * 3, 0, 2.6, 7, TG / 2 + 18, 1.4, R() > 0.3 ? KC.sleeper : dark(KC.sleeper, 0.8));
    for (const s of [-1, 1]) { G.box(0, s * TG / 2, 4.6, hl, 3, 0.6, KC.iron); G.box(0, s * TG / 2, 6.2, hl, 1.4, 1, KC.rail); }
  })];
}
// ---- a tub for the tramway: a riveted iron box on a frame, four small wheels on the rails (their tread at z = 0: stand
// it on the rails' top, z 7), loaded (ore, coke, slag) or empty; tipped (lying over on its side off the end of the slag
// tip's line) if asked. Along X
export function tub(load = 'ore', seed = 1) {
  seed = N(seed);
  return ['irtub|' + [load, seed % 3].join('|'), shapeF((G) => {
    const R = rng(seed * 11 + 5), I = KC.iron, IL = KC.ironL;
    for (const x of [-46, 46]) for (const s of [-1, 1]) { const b = G.n; G.lathe([[0, -4], [16, -4], [18, -1], [18, 1], [16, 4], [0, 4]], I, 10); G.place(b, { x, y: s * TG / 2, z: 17, roll: 90 }); }
    for (const x of [-46, 46]) G.box(x, 0, 17, 4, TG / 2 + 6, 4, IL);
    G.box(0, 0, 32, 84, 40, 8, I); G.box(0, 0, 70, 80, 48, 34, I); G.box(0, 0, 105, 82, 50, 2, IL); for (const x of [-60, -20, 20, 60]) for (const s of [-1, 1]) G.box(x, s * 49, 70, 2, 1.5, 32, IL);
    if (load !== 'none') { const C = HEAPC[load] || IR.ore; G.box(0, 0, 100, 76, 44, 4, pick(C, 1)); for (let i = 0; i < 10; i++) G.blob((R() - 0.5) * 120, (R() - 0.5) * 66, 106 + R() * 6, 14 + R() * 6, 12 + R() * 5, 10, pick(C, i), { e: 2.6, nu: 6, nv: 4 }); }
  })];
}
// ---- pig iron stacked: the pigs laid crosswise in layers, each layer across the one below; n layers
export function pigStack(n = 6, seed = 1) {
  seed = N(seed);
  return ['irpigs|' + [n, seed % 3].join('|'), shape((G) => {
    const R = rng(seed * 13 + n);
    for (let k = 0; k < n; k++) { const alongX = k % 2 === 0, z = 6 + k * 13; for (let i = 0; i < 6; i++) { const u = -75 + i * 30 + (R() - 0.5) * 3, c = R() < 0.3 ? IR.pigL : IR.pig; if (alongX) G.box(0, u, z, 90, 12, 6.5, c); else G.box(u, 0, z, 12, 90, 6.5, c); } }
    G.box(0, 0, 1, 96, 96, 1, 0x3a3634);
  })];
}
// ---- castings: a cogwheel (rim and teeth, the spokes, the boss), lying flat or standing in a timber cradle
const cog = (G, r, t, teeth, col) => {
  G.lathe([[r - 2, -t / 2], [r - 2, t / 2], [r - 26, t / 2], [r - 26, -t / 2], [r - 2, -t / 2]], col, 32, [0, 0, 0], [1, 1], true);
  for (let i = 0; i < teeth; i++) { const a = (i / teeth) * Math.PI * 2, b = G.n; G.box(r + 6, 0, 0, 10, Math.min(12, (Math.PI * r) / teeth * 0.45), t / 2, col); G.place(b, { yaw: deg(a) }); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; G.tube([[Math.cos(a) * 30, Math.sin(a) * 30, 0], [Math.cos(a) * (r - 22), Math.sin(a) * (r - 22), 0]], Math.max(5, t * 0.22), col, { S: 5 }); }
  G.lathe([[34, -t / 2 - 6], [34, t / 2 + 6], [14, t / 2 + 6], [14, -t / 2 - 6], [34, -t / 2 - 6]], col, 12, [0, 0, 0], [1, 1], true);
};
export function cogStack(seed = 1) {
  seed = N(seed);
  return ['ircogs|' + (seed % 2), shape((G) => {
    for (const s of [-1, 1]) G.box(0, s * 70, 8, 160, 14, 8, IR.timberD);
    let z = 16; for (const [r, t] of [[150, 30], [120, 28], [86, 26]]) { const b = G.n; cog(G, r, t, Math.round(r / 7), IR.pig); G.place(b, { z: z + t / 2, yaw: r }); z += t; }
  })];
}
export function cogStand(r = 220) {
  r = q(r, 10);
  return ['ircogstand|' + r, shape((G) => {
    for (const s of [-1, 1]) { G.box(s * (r * 0.55), 0, 8, 20, 60, 8, IR.timberD); G.tube([[s * (r * 0.55), -40, 16], [s * (r * 0.42), 0, r * 0.32]], 8, IR.timber, { S: 5 }); G.tube([[s * (r * 0.55), 40, 16], [s * (r * 0.42), 0, r * 0.32]], 8, IR.timber, { S: 5 }); }
    const b = G.n; cog(G, r, 40, Math.round(r / 7), IR.pigL); G.place(b, { z: r + 12, roll: 90 });
  })];
}
// ---- cast pipes stacked in a pyramid on timber bearers, chocks at the ends of the bottom row; along X
export function pipeStack(len = 360, seed = 1) {
  len = q(len, 20); seed = N(seed);
  return ['irpipes|' + [len, seed % 2].join('|'), shape((G) => {
    const r = 26, hl = len / 2;
    for (const x of [-hl + 60, hl - 60]) G.box(x, 0, 6, 14, 120, 6, IR.timberD);
    for (let row = 0, n = 4; n > 0; row++, n--) for (let i = 0; i < n; i++) { const y = (i - (n - 1) / 2) * (r * 2 + 1), z = 12 + r + row * r * 1.74; const b = G.n; G.lathe([[r, -hl], [r, hl], [r - 5, hl], [r - 5, -hl], [r, -hl]], (k) => (k === 0 ? IR.pig : IR.pigL), 12, [0, 0, 0], [1, 1], true); G.place(b, { y, z, pitch: 90 }); const f = G.n; G.lathe([[r + 6, -8], [r + 6, 8], [r, 8], [r, -8], [r + 6, -8]], IR.pig, 12, [0, 0, 0], [1, 1], true); G.place(f, { x: hl - 8, y, z, pitch: 90 }); }
    for (const s of [-1, 1]) for (const x of [-hl + 60, hl - 60]) G.box(x, s * 116, 22, 10, 8, 10, IR.timber);
  })];
}
// ---- the slag tip: a long heap of slag along X tipped from the tramway along its top: grey-black and rough, glassy
// greens and browns in it, tongues of it run down its sides; flat along its top where the rails run out to its end
// (+X), the last tub tipped over there. len long, w wide at its foot, h high. tipLayers: its bodies
export const TIP = { top: (h) => Math.round(h * 0.97), rails: (len) => Math.round(len * 0.2), tub: 66 };
// the tongues of slag down its sides: [x, y, hx, hy, hz, z] each (an e 2.4 blob, its foot cut at the ground)
export const tipTongues = (len, w, h, seed) => { len = q(len, 100); w = q(w, 50); h = q(h, 50); seed = N(seed) % 3; const R = rng(seed * 61 + len), hl = len / 2, out = [];
  for (let i = 0; i < 9; i++) { const x = -hl + 200 + ((len - 400) * i) / 8 + (R() - 0.5) * 120; out.push([x, (i % 2 ? 1 : -1) * w * 0.36, 110 + R() * 60, w * 0.28, h * 0.34, h * 0.3]); } return out; };
export function slagTip(len = 2600, w = 1300, h = 600, seed = 1) {
  len = q(len, 100); w = q(w, 50); h = q(h, 50); seed = N(seed) % 3;
  return ['irtip3|' + [len, w, h, seed].join('|'), shapeF((G) => {
    const hl = len / 2, zt = TIP.top(h), rl = TIP.rails(len);
    G.blob(0, 0, -20, hl, w / 2, h + 20, (nx, ny, nz) => (wob(nx * 9 + seed, ny * 9 + nz * 4) > 0.55 ? pick(IR.glass, Math.round(nx * 7)) : pick(IR.slag, Math.round((nx * 5 + ny * 3 + nz * 9) * 2))), { e: 3.2, nu: 30, nv: 9,
      warp: (x, y, z) => { const k = 1 + 0.05 * wob(x * 0.004 + seed, z * 0.01) + 0.03 * Math.sin(x * 0.01); return [x, y * k, z > 0 ? Math.min(z, zt - 16 - 14 * (1 + wob(x * 0.01, y * 0.01))) : z]; } });
    tipTongues(len, w, h, seed).forEach(([x, y, hx, hy, hz, zc], i) => G.blob(x, y, zc, hx, hy, hz, pick(IR.slag, i), { e: 2.4, nu: 10, nv: 6, warp: (xx, yy, zz) => [xx, yy, Math.max(-zc - 4, zz)] }));
    G.box(0, 0, zt - 30, rl + 30, TG / 2 + 40, 30, IR.slag[1]);   // the bank the rails run along, flat on the top
    for (let x = -rl + 25; x < rl - 10; x += 50) G.box(x, 0, zt + 1.2, 7, TG / 2 + 16, 1.6, KC.sleeper); for (const s of [-1, 1]) { G.box(0, s * TG / 2, zt + 3.4, rl, 3, 0.6, KC.iron); G.box(0, s * TG / 2, zt + 5, rl, 1.4, 1, KC.rail); }
    G.box(rl + 4, 0, zt + 22, 4, TG / 2 + 20, 22, IR.timberD);
    const b = G.n; G.box(0, 0, 0, 80, 48, 50, KC.iron); G.box(0, 0, 52, 82, 50, 2, KC.ironL); for (const x of [-46, 46]) for (const ss of [-1, 1]) { const wb = G.n; G.lathe([[0, -4], [16, -4], [18, 0], [16, 4], [0, 4]], KC.iron, 10); G.place(wb, { x, y: ss * 40, z: -60, roll: 90 }); }
    G.place(b, { x: rl - 110, y: -10, z: zt + TIP.tub, roll: 64 });
  })];
}
// ---- the reservoir's kerb: dressed stones laid round an oval (rx by ry), low enough to step over, the water inside it
// at z 3; the sluice at its south end (an iron wheel on its frame over the outlet)
export function reservoir(rx = 1400, ry = 900, seed = 1) {
  rx = q(rx, 50); ry = q(ry, 50); seed = N(seed);
  return ['irres|' + [rx, ry, seed % 2].join('|'), shape((G) => {
    const n = 72, K = (a) => 1 + 0.05 * Math.sin(3 * a + seed) + 0.03 * Math.sin(5 * a);
    const ring = (m, z, c) => { const b = G.n; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = K(a); G.v(Math.cos(a) * (rx * k + m), Math.sin(a) * (ry * k + m), z, typeof c === 'function' ? c(i) : c); } return b; };
    const R0 = ring(-30, 3, IR.water), R1 = ring(-200, 3, IR.water), c0 = G.v(0, 0, 3, IR.waterD);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; G.idx.push(R0 + i, R0 + j, R1 + i, R0 + j, R1 + j, R1 + i, R1 + i, R1 + j, c0); }
    for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, k0 = K(a0), k1 = K(a1); const p = (a, k, m) => [Math.cos(a) * (rx * k + m), Math.sin(a) * (ry * k + m)];
      const [x0, y0] = p(a0, k0, -34), [x1, y1] = p(a1, k1, -34), [x2, y2] = p(a1, k1, 34), [x3, y3] = p(a0, k0, 34), k = G.n, c = pick(IR.stone, i), zt = 12 + (i % 3) * 0.6;
      for (const [x, y, z] of [[x0, y0, 0], [x1, y1, 0], [x1, y1, zt], [x0, y0, zt], [x3, y3, 0], [x2, y2, 0], [x2, y2, zt], [x3, y3, zt]]) G.v(x * 0.999 + (x1 - x0) * 0.004, y, z, c);
      G.idx.push(k + 3, k + 2, k + 6, k + 3, k + 6, k + 7, k, k + 1, k + 2, k, k + 2, k + 3, k + 4, k + 7, k + 6, k + 4, k + 6, k + 5); }
    const sx = 0, sy = -ry * K(-Math.PI / 2) - 40; G.box(sx, sy, 6, 60, 50, 6, IR.stone[2]); for (const s of [-1, 1]) G.box(sx + s * 40, sy, 70, 6, 6, 60, KC.iron); G.box(sx, sy, 130, 46, 6, 6, KC.iron);
    const b = G.n; G.lathe([[40, -3], [40, 3], [34, 3], [34, -3], [40, -3]], KC.iron, 16, [0, 0, 0], [1, 1], true); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; G.box(0, 0, 0, Math.cos(a) * 36 + 1, Math.sin(a) * 36 + 1, 2, KC.iron); } G.place(b, { x: sx, y: sy, z: 176, roll: 90 }); G.tube([[sx, sy, 136], [sx, sy, 176]], 3, KC.iron, { S: 5 });
  })];
}
// ---- a pipe line: an iron main through pts ([x, y, z] each) with its flanges, standing on trestle posts down to the
// ground at each point (pts below z 60 sit on blocks); r its radius
export function pipeLine(pts = [[0, 0, 300], [800, 0, 300]], r = 36, held = 0) {
  r = q(r, 2); const P = pts.map((p) => p.map(Math.round));
  return ['irpipe2|' + r + '|' + held + '|' + JSON.stringify(P), shape((G) => {
    // straight lengths between the points (a smoothed path would swing wide at each corner), an elbow at each corner
    for (let i = 0; i < P.length - 1; i++) G.tube([P[i], P[i + 1]], r, KC.iron, { S: 12, M: 2, caps: false });
    for (let i = 1; i < P.length - 1; i++) G.blob(P[i][0], P[i][1], P[i][2], r * 1.04, r * 1.04, r * 1.04, KC.iron, { nu: 12, nv: 8 });
    for (let i = 0; i < P.length - 1; i++) { const [x0, y0, z0] = P[i], [x1, y1, z1] = P[i + 1], L = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.max(1, Math.round(L / 240)); for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t, b = G.n;
        G.lathe([[r + 6, -5], [r + 6, 5], [r, 5], [r, -5], [r + 6, -5]], KC.ironL, 12, [0, 0, 0], [1, 1], true); const yaw = deg(Math.atan2(y1 - y0, x1 - x0)), pitch = -deg(Math.atan2(z1 - z0, Math.hypot(x1 - x0, y1 - y0))); G.place(b, { x, y, z, yaw, pitch: 90 + pitch }); } }
    P.forEach(([x, y, z], i) => { if ((i === 0 && held & 1) || (i === P.length - 1 && held & 2)) return; if (z < 60) { G.box(x, y, (z - r) / 2, r + 10, r + 10, Math.max(4, (z - r) / 2), IR.stone[1]); return; }
      const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], yaw = deg(Math.atan2(c[1] - a[1], c[0] - a[0])), b = G.n;
      for (const s of [-1, 1]) G.box(0, s * (r + 6), (z - r) / 2, 6, 6, (z - r) / 2, IR.timberD); G.box(0, 0, z - r - 6, 8, r + 14, 6, IR.timberD); G.box(0, 0, 6, 20, r + 24, 6, IR.stone[1]); G.place(b, { x, y, yaw }); });
  })];
}
// ---- the works' boundary wall: brick along X, piers every so often with stone caps, a coping; len long, h high
export function worksWall(len = 2000, h = 320, seed = 1) {
  len = q(len, 20); h = q(h, 10); seed = N(seed);
  return ['irwall2|' + [len, h, seed % 3].join('|'), shape((G) => {
    const hl = len / 2, n = Math.max(1, Math.round(len / 420));
    brickRun(G, -hl, hl, 0, 0, h, 30, seed, false, true);   // (coarse bricks, as the brewery's walls: long runs of fine ones cost too much)
    for (let i = 0; i <= n; i++) { const x = -hl + (len * i) / n; brickRun(G, x - 26, x + 26, 0, 0, h + 24, 60, seed + i + 3, false, true); G.box(x, 0, h + 30, 34, 36, 6, KC.trim); }
    for (let i = 0; i < n; i++) { const x0 = -hl + (len * i) / n + 26, x1 = -hl + (len * (i + 1)) / n - 26; G.box((x0 + x1) / 2, 0, h + 5, (x1 - x0) / 2 + 1, 19, 5, KC.trimD); }
  })];
}
// ---- the lift up the bank: a tower of four timber posts braced on three sides (open at the front, +X), the cage
// stopped half way up on its chains with a tub of ore on it, the winding wheel at the top on its cross beam, a landing
// at the top level with the bank (its back, -X, against the bank's face). h: the bank's height
export const LF = { s: 300, cage: 520 };
export function lift(h = 1124) {
  h = q(h, 4);
  return ['irlift|' + h, shape((G) => {
    const hs = LF.s / 2, T = IR.timber, TD = IR.timberD, cz = LF.cage;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { G.box(sx * hs, sy * hs, (h + 120) / 2, 10, 10, (h + 120) / 2, TD); G.box(sx * hs, sy * hs, 8, 22, 22, 8, IR.stone[1]); }
    for (let z = 260; z < h; z += 260) { for (const sy of [-1, 1]) G.box(0, sy * hs, z, hs + 10, 7, 7, T); G.box(-hs, 0, z, 7, hs + 10, 7, T); }
    for (let z = 0; z < h - 100; z += 260) { for (const sy of [-1, 1]) G.tube([[-hs, sy * hs, z + 10], [hs, sy * hs, z + 250]], 5, T, { S: 5 }); G.tube([[-hs, -hs, z + 10], [-hs, hs, z + 250]], 5, T, { S: 5 }); }
    G.box(0, 0, h + 120, hs + 30, 14, 12, TD); const b = G.n; G.lathe([[70, -8], [70, 8], [60, 8], [60, -8], [70, -8]], KC.iron, 18, [0, 0, 0], [1, 1], true); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; G.tube([[0, 0, 0], [Math.cos(a) * 62, Math.sin(a) * 62, 0]], 3, KC.iron, { S: 4 }); } G.place(b, { z: h + 196, roll: 90 });
    for (const sx of [-1, 1]) G.box(0, sx * 24, h + 158, 10, 4, 48, KC.iron); G.tube([[0, -30, h + 196], [0, 30, h + 196]], 6, KC.ironL, { S: 8 });
    G.box(0, 0, cz, hs - 16, hs - 16, 6, T); for (const sx of [-1, 1]) for (const sy of [-1, 1]) G.tube([[sx * (hs - 24), sy * (hs - 24), cz + 4], [0, 0, cz + 260]], 1.4, KC.iron, { S: 3 }); G.tube([[0, 0, cz + 260], [0, 0, h + 140]], 2, KC.iron, { S: 4 });
    for (const x of [-46, 46]) G.box(x, 0, cz + 18, 4, 40, 12, KC.iron); G.box(0, 0, cz + 56, 80, 48, 30, KC.iron); for (let i = 0; i < 6; i++) G.blob(-50 + i * 20, (i % 2 ? 1 : -1) * 16, cz + 90, 16, 14, 10, pick(IR.ore, i), { e: 2.6, nu: 6, nv: 4 });
    G.box(-hs + 30, 0, h - 4, hs - 10, hs + 10, 5, T);
  })];
}
