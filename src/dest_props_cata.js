// The Catacombs' pieces: the loculi (burial niches in tiers, sealed or open), the ossuary's walls of stacked bones and
// skulls and its bone piers, sarcophagi with their effigies, the columbarium's urn niches, candles and candle stands, the
// chapel's altar, screen, pews and lectern, iron grilles, a family vault's front, the well head, the embalmers' table
// and jar shelves, roots hanging through a broken vault, the stair up, a pier of the rotunda.
//
// Same rules as dest_props.js: UE frame (z up), [key, build] pairs whose keys carry every number the shape depends on,
// each piece standing on z = 0 and whole (pieces laid touching, so nothing hangs loose). Its front is +X unless it says
// otherwise; the wall pieces (loculi, bones, urns) stand with their backs on x = 0 and their faces toward +X. A piece
// with a flame returns { main, glow }: draw both at the same place.
import { shapeB as shape, shapeF } from './propkit.js';
import { q, rng } from './dest_props.js';
import { blobTop } from './dest_props_iron.js';

export const CT = {   // the catacombs' colours: the hill's soft limestone, warm grey and ochre; bone; shrouds; iron, oak, wax
  stone: [0x7d7262, 0x726858, 0x887c6a, 0x685f51], stoneD: 0x4c463c, stoneL: 0x9c907c, soot: 0x2e2a26, damp: 0x58594a, dark: 0x16120f,
  flag: [0x6a6254, 0x625a4d, 0x726a5b, 0x5a5347], joint: 0x3a352d, statue: [0xa89e8a, 0x9c9280, 0xb0a692], statueD: 0x807868,
  bone: [0xd8ceb4, 0xcdc2a6, 0xe2d8c0, 0xc2b698], boneD: 0x9a8e74, socket: 0x241e18, gap: 0x3a3228,
  shroud: [0xbcb29a, 0xaea48a, 0xc8bea6], shroudD: 0x8a8270, urn: [0x8a5a3c, 0x7a4e34, 0x6c665a, 0x56645c, 0x9a7a4a],
  iron: 0x34363a, ironD: 0x222326, ironL: 0x5a5e64, oak: [0x5e4630, 0x56402c, 0x664c34], oakD: 0x3e2e20,
  wax: 0xe6dac0, waxD: 0xc8b896, flame: 0xffd27a, fire: 0xffa040, cloth: 0x6a2433, clothD: 0x4a1824, gold: 0xd8ae48, brass: 0xb88c3c,
  linen: 0xd2c8ae, clay: [0x9a6a48, 0x8a5c3c, 0xa87a56], water: 0x1a2e32, root: [0x4a3a2c, 0x5a4634, 0x3e3024],
};
const N = (s) => Math.abs(Math.round(s)) || 0;
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const pair = (key, draw) => ({ main: [key, shape((G) => draw(G, null))], glow: [key + '|glow', shape((P) => draw(null, P))] });
const flame = (P, x, y, z, s = 1) => { P.blob(x, y, z + 9 * s, 5 * s, 5 * s, 11 * s, CT.fire, { nu: 6, nv: 5, warp: (a, b, c) => { const t = c / (11 * s) * 0.5 + 0.5; return [a * (1.2 - t * 0.9), b * (1.2 - t * 0.9), c]; } }); P.blob(x, y, z + 6 * s, 3 * s, 3 * s, 6 * s, CT.flame, { nu: 6, nv: 4 }); };
// coursed blocks over a strip of a wall face along Y (face at x = f, d deep behind it), from y0 to y1, z0 to z1
const courses = (G, f, d, y0, y1, z0, z1, seed, ch = 70, bl = 230) => { for (let k = 0, z = z0; z < z1 - 1; k++, z += ch) { const za = z, zb = Math.min(z1, z + ch), off = (k + seed) % 2 ? bl / 2 : 0;
  for (let y = y0 - off; y < y1; y += bl) { const a = Math.max(y0, y), b = Math.min(y1, y + bl); if (b - a < 3) continue; G.box(f - d / 2, (a + b) / 2, (za + zb) / 2, d / 2, (b - a) / 2 - 0.5, (zb - za) / 2 - 0.5, pick(CT.stone, k * 3 + Math.round(y / bl) + seed)); } } };

// ---- loculi: a wall of burial niches in tiers, each niche a little longer than a gnome laid in it. Most are sealed with
// a slab cut with the name; some stand open, the shroud still in them; a few slabs broken and the bones showing. len
// long (along Y), h high; LOC.d deep from its back (x = 0) to its face
export const LOC = { d: 70, pitch: 340, nl: 260, nh: 140, tz: 220, z0: 80 };
export function loculi(len = 2000, h = 1100, seed = 1) {
  len = q(len, 20); h = q(h, 20); seed = N(seed);
  return ['ctloculi|' + [len, h, seed % 4].join('|'), shape((G) => {
    const { d, pitch, nl, nh, tz, z0 } = LOC, hl = len / 2, R = rng(seed * 37 + len), n = Math.max(1, Math.floor((len - 80) / pitch)), y0 = -((n - 1) / 2) * pitch, rec = 50;
    G.box((d - rec) / 2, 0, h / 2, (d - rec) / 2, hl, h / 2, CT.dark);   // the dark of the niches, behind everything
    G.box(d - rec / 2, 0, z0 / 2, rec / 2, hl, z0 / 2, CT.stoneD);
    let z = z0, t = 0;
    for (; z + nh + 60 <= h; t++, z += tz) { const zt = z + nh, zb = Math.min(h, zt + (tz - nh)), last = zt + tz + nh + 60 > h;
      // the piers between the niches and at the ends, the band over the tier (to the top over the last)
      const edges = [-hl]; for (let i = 0; i < n; i++) edges.push(y0 + i * pitch - nl / 2, y0 + i * pitch + nl / 2); edges.push(hl);
      for (let i = 0; i < edges.length; i += 2) { const a = edges[i], b = edges[i + 1]; if (b - a > 2) G.box(d - rec / 2, (a + b) / 2, (z + zt) / 2, rec / 2, (b - a) / 2, nh / 2, pick(CT.stone, t + i)); }
      courses(G, d, rec, -hl, hl, zt, last ? h : zb, seed + t, last ? 70 : zb - zt);
      for (let i = 0; i < n; i++) { const yc = y0 + i * pitch, r = R(), zc = (z + zt) / 2;
        if (r < 0.62) { G.box(d - 8, yc, zc, 4, nl / 2, nh / 2, pick([CT.stoneL, CT.stone[2], CT.statue[1]], i + t));   // sealed: the slab set back in its niche, its name cut in it
          for (const [dz, w] of [[22, 0.62], [0, 0.8], [-24, 0.5]]) G.box(d - 3.6, yc, zc + dz, 0.8, (nl / 2 - 30) * w, 3, CT.soot);
          { const b = G.n; G.lathe([[12, -0.6], [12, 0.6], [0, 0.6]], CT.soot, 10); G.place(b, { x: d - 3.8, y: yc + nl / 2 - 36, z: zc, pitch: 90 }); } }
        else if (r < 0.86) { const L = nl / 2 - 26;   // open: the shroud laid in it, its head to the left
          G.blob(d - rec + 26, yc, z + 24, 24, L, 24, (nx, ny, nz) => pick(CT.shroud, Math.round(ny * 4 + nz * 3)), { nu: 10, nv: 6, warp: (x, y, zz) => [x, y, Math.max(-24, zz) * (1 - 0.25 * Math.abs(y) / L)] });
          for (const s of [-0.5, 0.15, 0.6]) G.box(d - rec + 26, yc + s * L, z + 26, 24.5, 3, 24.5, CT.shroudD); }
        else { G.box(d - 8, yc, z + nh * 0.27, 4, nl / 2, nh * 0.27, CT.stoneL);   // broken: the slab's foot still in, the bones on the niche's floor
          for (let j = 0; j < 3; j++) { const b = G.n; G.lathe([[4, -40], [4, 40], [0, 40]], pick(CT.bone, j), 6); G.lathe([[4, -40], [0, -40]], pick(CT.bone, j), 6); G.place(b, { x: d - rec + 14 + j * 8, y: yc + (j - 1) * 50, z: z + 4, roll: 90, yaw: (j - 1) * 14 }); }
          G.blob(d - rec + 20, yc - nl / 2 + 40, z + 14, 15, 14, 14, CT.bone[0], { nu: 8, nv: 6 }); for (const s of [-1, 1]) G.box(d - rec + 33, yc - nl / 2 + 40 + s * 5, z + 16, 2, 3, 3, CT.socket); }
      }
      if (last) break; }
    if (z + nh + 60 > h && t === 0) courses(G, d, rec, -hl, hl, z0, h, seed);
  })];
}

// ---- the ossuary's walls: the bones of the old dead stacked in courses like cordwood, the long bones' ends out, a row of
// skulls laid in every few courses and a band of them at eye height; a dark gap behind. len along Y, h high, OSS.d deep
export const OSS = { d: 90, ch: 34 };
const skull = (G, x, y, z, s = 1, c = CT.bone[0]) => { G.blob(x, y, z, 16 * s, 16 * s, 15 * s, c, { nu: 6, nv: 4 }); for (const e of [-1, 1]) G.box(x + 13 * s, y + e * 6 * s, z + 2 * s, 3 * s, 3.5 * s, 3.5 * s, CT.socket); G.box(x + 14.5 * s, y, z - 6 * s, 2 * s, 2 * s, 2.5 * s, CT.socket); };
export function bones(len = 2000, h = 1100, seed = 1) {
  len = q(len, 20); h = q(h, 20); seed = N(seed);
  return ['ctbones|' + [len, h, seed % 3].join('|'), shape((G) => {
    const { d, ch } = OSS, hl = len / 2, R = rng(seed * 41 + len), band = Math.round(520 / ch);
    G.box(d / 2 - 6, 0, h / 2, d / 2 - 6, hl, h / 2, CT.gap);
    for (let k = 0, z = 0; z < h - 1; k++, z += ch) { const zc = z + ch / 2, kind = k === band || k === 5 ? 'skull' : 'bone';
      if (kind === 'skull') { for (let y = -hl + 20; y < hl - 14; y += 36) skull(G, d - 18, y, zc, 1, pick(CT.bone, Math.round(y / 36) + k)); G.box(d - 30, 0, zc, 6, hl, ch / 2 - 1, CT.gap); continue; }
      G.box(d - 16, 0, zc, 10, hl, ch / 2 - 3, pick(CT.bone, k));   // the shafts' run, their knobbed ends standing out of it
      for (let y = -hl + 14 + (k % 2) * 14; y < hl - 10; y += 28) { if (R() < 0.2) continue; G.box(d - 4, y, zc + (R() - 0.5) * 4, 4, 10, 10, pick(CT.bone, Math.round(y) + k)); } }
    for (let y = -hl; y < hl - 1; y += 120) G.box(d / 2, y + 60, h + 10, d / 2 + 4, 60, 10, pick(CT.stone, Math.round(y / 120)));   // a stone coping over them
  })];
}
// ---- a pier of bones: courses round a square core, a band of skulls, a stone capital and base. h high, w square
export function bonePier(h = 1100, w = 260) {
  h = q(h, 20); w = q(w, 10);
  return ['ctbonepier|' + [h, w].join('|'), shape((G) => {
    const a = w / 2, ch = OSS.ch;
    G.box(0, 0, 25, a + 20, a + 20, 25, CT.stoneD); G.box(0, 0, h / 2, a - 12, a - 12, h / 2, CT.gap);
    for (let k = 0, z = 50; z < h - 110; k++, z += ch) { const zc = z + ch / 2, sk = k === 8 || k === 9;
      for (let f = 0; f < 4; f++) { const rot = (u, v) => (f === 0 ? [a - v, u] : f === 1 ? [-u, a - v] : f === 2 ? [-(a - v), -u] : [u, -(a - v)]);
        if (sk) { if (k === 9) continue; for (let u = -a + 22; u < a - 15; u += 36) { const [x, y] = rot(u, 16), b = G.n; skull(G, 0, 0, 0, 1, pick(CT.bone, u + f)); G.place(b, { x, y, z: zc + ch / 2, yaw: f * 90 }); } continue; }
        const [cx, cy] = rot(0, 8), b = G.n; G.box(0, 0, 0, 8, a, ch / 2 - 3, pick(CT.bone, k + f)); G.place(b, { x: cx, y: cy, z: zc, yaw: f * 90 });
        for (let u = -a + 14 + (k % 2) * 13; u < a - 10; u += 26) { const [x, y] = rot(u, 2), m = G.n; G.box(0, 0, 0, 3, 10, 10, pick(CT.bone, u + k)); G.place(m, { x, y, z: zc, yaw: f * 90 }); } } }
    G.box(0, 0, h - 55, a + 10, a + 10, 25, CT.stone[1]); G.box(0, 0, h - 15, a + 26, a + 26, 15, CT.stoneL);
  })];
}

// ---- a sarcophagus: a chest of the stone on a plinth, an arcade cut along its sides, a cornice, its lid; on a founder's
// his effigy (a gnome laid out life-size, his head on a pillow at -X, his hat lying back off it, his beard on his chest,
// his hands folded, his boots at +X). len along X, SAR.w wide, SAR.h to the lid's top (a gnome's waist); base: a stepped
// base of that height under it (the great ones' tombs). eff: 0 a plain lid with the hold's cog cut in it, 1 an effigy
export const SAR = { w: 144, h: 105 };
export function sarcophagus(len = 320, eff = 1, seed = 1, base = 0) {
  len = q(len, 20); seed = N(seed); base = q(base, 10);
  return ['ctsarc|' + [len, eff, seed % 3, base].join('|'), shape((G) => {
    const hl = len / 2, hw = SAR.w / 2, c = pick(CT.stone, seed), cL = CT.stoneL, S = CT.statue, b0 = base;
    if (base) { G.box(0, 0, base * 0.3, hl + 34, hw + 34, base * 0.3, CT.stoneD); G.box(0, 0, base * 0.8, hl + 24, hw + 24, base * 0.2, pick(CT.stone, seed + 1)); }
    G.box(0, 0, b0 + 7, hl + 12, hw + 12, 7, CT.stoneD); G.box(0, 0, b0 + 49, hl, hw, 35, c); G.box(0, 0, b0 + 19, hl + 4, hw + 4, 5, cL);
    const nb = Math.max(1, Math.round((len - 40) / 56)), bw = (len - 40) / nb;
    for (const s of [-1, 1]) { for (let i = 0; i <= nb; i++) G.box(-hl + 20 + i * bw, s * (hw + 2), b0 + 50, 4, 2, 26, cL);
      for (let i = 0; i < nb; i++) G.box(-hl + 20 + (i + 0.5) * bw, s * (hw + 1.6), b0 + 74, bw / 2 - 4, 1.6, 4, cL); }
    for (const sx of [-1, 1]) for (const s of [-1, 1]) G.box(sx * (hl + 1.6), s * (hw * 0.5), b0 + 50, 1.6, hw * 0.36, 26, cL);
    G.box(0, 0, b0 + 86, hl + 6, hw + 6, 4, cL); G.box(0, 0, b0 + 97, hl + 4, hw + 4, 8, c); G.box(0, 0, b0 + 105.5, hl - 4, hw - 4, 0.8, cL);
    const zt = b0 + 106;
    if (!eff) { G.lathe([[30, zt - 0.5], [30, zt + 2.5], [20, zt + 2.5], [20, zt - 0.5]], CT.brass, 16, [0, 0, 0], [1, 1], true); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = G.n; G.box(0, 0, 0, 5, 4, 1.6, CT.brass); G.place(b, { x: Math.cos(a) * 33, y: Math.sin(a) * 33, z: zt + 1, yaw: (a * 180) / Math.PI }); } return; }
    // the effigy, life-size: pillow, the robe over him, his head, the hat fallen back, the beard down his chest, his
    // hands folded, his boots
    const k = Math.min(1, (len - 30) / 290), x0 = -hl + 20;
    G.box(x0 + 26 * k, 0, zt + 5, 24 * k, 44, 5, cL);
    G.blob(x0 + 140 * k, 0, zt + 18, 112 * k, 44, 20, pick(S, seed), { nu: 14, nv: 8, warp: (x, y, z) => [x, y, Math.max(z, -19)] });
    G.blob(x0 + 34 * k, 0, zt + 28, 27, 26, 24, pick(S, seed + 1), { nu: 12, nv: 8 });
    G.blob(x0 + 34 * k + 22, 0, zt + 40, 9, 8, 8, pick(S, seed + 2), { nu: 8, nv: 5 });
    G.tube([[x0 + 20 * k, 0, zt + 30], [x0 - 6, 0, zt + 22], [x0 - 18, 0, zt + 12]], (t) => 25 * (1 - t) + 3, pick(S, seed + 2), { S: 12, M: 8 });
    G.blob(x0 + 80 * k, 0, zt + 36, 40 * k, 22, 11, pick(S, seed + 1), { nu: 10, nv: 6 });
    for (const s of [-1, 1]) G.blob(x0 + 130 * k, s * 9, zt + 38, 11, 9, 7, CT.statueD, { nu: 8, nv: 5 });
    for (const s of [-1, 1]) G.blob(x0 + 262 * k, s * 17, zt + 16, 17, 13, 16, CT.statueD, { nu: 8, nv: 6 });
  })];
}

// ---- the columbarium's wall: rows of little round-headed niches, an urn in most of them, a brass plate on each sill.
// len along Y, h high, COLB.d deep
export const COLB = { d: 60, nw: 80, nh: 100, py: 112, pz: 140, z0: 110 };
export function urns(len = 2000, h = 1100, seed = 1) {
  len = q(len, 20); h = q(h, 20); seed = N(seed);
  return ['cturns|' + [len, h, seed % 3].join('|'), shape((G) => {
    const { d, nw, nh, py, pz, z0 } = COLB, hl = len / 2, R = rng(seed * 43 + len), n = Math.max(1, Math.floor((len - 60) / py)), y0 = -((n - 1) / 2) * py, rec = 36;
    G.box((d - rec) / 2, 0, h / 2, (d - rec) / 2, hl, h / 2, CT.dark);
    G.box(d - rec / 2, 0, z0 / 2, rec / 2, hl, z0 / 2, CT.stoneD);
    let z = z0, t = 0;
    for (; z + nh + 40 <= h; t++, z += pz) { const zt = z + nh, last = z + pz + nh + 40 > h, ztop = last ? h : z + pz;
      const edges = [-hl]; for (let i = 0; i < n; i++) edges.push(y0 + i * py - nw / 2, y0 + i * py + nw / 2); edges.push(hl);
      for (let i = 0; i < edges.length; i += 2) { const a = edges[i], b = edges[i + 1]; if (b - a > 2) G.box(d - rec / 2, (a + b) / 2, (z + zt) / 2, rec / 2, (b - a) / 2, nh / 2, pick(CT.stone, t + i)); }
      courses(G, d, rec, -hl, hl, zt, ztop, seed + t, last ? 70 : ztop - zt, 260);
      for (let i = 0; i < n; i++) { const yc = y0 + i * py;
        // the niche's round head: the corners filled in steps
        for (const s of [-1, 1]) G.box(d - rec / 2, yc + s * (nw / 2 - 8), zt - 10, rec / 2, 8, 10, pick(CT.stone, t + i));
        G.box(d + 1, yc, z + 3, 1, 16, 3, CT.brass);
        if (R() < 0.82) { const hgt = 56 + R() * 16, r = 13 + R() * 4, c = pick(CT.urn, Math.round(R() * 10));
          G.lathe([[r * 0.55, 0], [r * 0.6, 4], [r, hgt * 0.4], [r * 0.85, hgt * 0.75], [r * 0.45, hgt * 0.86], [r * 0.55, hgt * 0.95], [r * 0.55, hgt], [0, hgt]], (j) => (j === 6 ? CT.stoneD : c), 6, [d - rec / 2, yc, z]); } }
      if (last) break; }
  })];
}

// ---- candles: a knot of them stood in their own wax on a ledge or the floor, n of them; a candle stand of iron (three
// feet, a stem, a dish of candles) h high
export function candles(n = 5, seed = 1) {
  seed = N(seed);
  return pair('ctcandles|' + [n, seed % 3].join('|'), (G, P) => {
    const R = rng(seed * 13 + n), C = []; for (let i = 0; i < n; i++) { const a = R() * 6.28, d = i ? 10 + R() * 16 : 0; C.push([Math.cos(a) * d, Math.sin(a) * d, 3.5 + R() * 2, 16 + R() * 40]); }
    if (G) { G.blob(0, 0, 0, 28, 25, 5, CT.waxD, { nu: 10, nv: 4, warp: (x, y, z) => [x, y, Math.max(0, z)] });
      for (const [x, y, r, hh] of C) { G.lathe([[r + 1.5, 0], [r, 4], [r, hh], [r - 1.5, hh + 1.5], [0, hh + 1.5]], CT.wax, 8, [x, y, 0]); G.box(x, y, hh + 3.5, 0.6, 0.6, 2.2, CT.soot); G.blob(x + r * 0.7, y, hh * 0.6, 1.8, 1.8, hh * 0.25, CT.wax, { nu: 5, nv: 4 }); } }
    if (P) for (const [x, y, r, hh] of C) flame(P, x, y, hh + 3, 0.7);
  });
}
export function candleStand(h = 170) {
  h = q(h, 10);
  return pair('ctstand|' + h, (G, P) => {
    const tops = [[0, 0], [15, 0], [-7.5, 13], [-7.5, -13]].map(([x, y], i) => [x, y, h + 24 + (i ? 0 : 12)]);
    if (G) { for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; G.tube([[Math.cos(a) * 46, Math.sin(a) * 46, 0], [Math.cos(a) * 20, Math.sin(a) * 20, 26], [0, 0, 46]], 3, CT.iron, { S: 5 }); G.blob(Math.cos(a) * 46, Math.sin(a) * 46, 1.5, 5, 5, 2.5, CT.ironD, { nu: 6, nv: 3 }); }
      G.tube([[0, 0, 40], [0, 0, h]], 3.5, CT.iron, { S: 6 }); G.lathe([[6, h - 4], [30, h], [31, h + 6], [6, h + 6]], CT.iron, 12); G.lathe([[8, h - 22], [8, h - 14], [3.5, h - 14]], CT.ironL, 8);
      G.blob(0, 0, h + 6, 20, 20, 4, CT.waxD, { nu: 8, nv: 4, warp: (x, y, z) => [x, y, Math.max(0, z)] });
      for (const [x, y, zt] of tops) G.lathe([[5, h + 5], [4.5, zt], [3.5, zt + 1.5], [0, zt + 1.5]], CT.wax, 8, [x, y, 0]); }
    if (P) for (const [x, y, zt] of tops) flame(P, x, y, zt + 3, 0.8);
  });
}

// ---- the chapel: its altar (a block of the pale stone, a cloth over it falling down the front, two candlesticks, the
// book of the dead open on a cushion), the carved screen behind it (blind arches, a round window over them), pews
// (front +X: you sit facing +X), a lectern with its book
export const ALT = { d: 60, h: 110 };
export function altar(w = 360) {
  w = q(w, 20);
  return pair('ctaltar|' + w, (G, P) => {
    const a = w / 2, { d, h } = ALT, cy = a * 0.72, zc = h + 11;
    if (G) { G.box(0, 0, 8, d + 14, a + 14, 8, CT.stoneD); G.box(0, 0, 16 + (h - 16) / 2, d, a, (h - 16) / 2, CT.stoneL); G.box(0, 0, h + 5, d + 6, a + 6, 5, CT.stone[2]);
      G.box(0, 0, h + 10.6, d + 8, a * 0.7, 0.6, CT.cloth); G.box(d + 8.4, 0, h + 5, 0.6, a * 0.7, 6, CT.cloth); G.box(d + 1, 0, h - 30, 1, a * 0.7, 32, CT.cloth); G.box(d + 2.2, 0, h - 58, 1.2, a * 0.7, 3, CT.gold);
      for (const s of [-1, 1]) { G.lathe([[14, 0], [12, 4], [5, 9], [3, 44], [8, 48], [8, 52], [0, 52]], CT.brass, 10, [-20, s * cy, zc]); G.lathe([[4, 0], [4, 50], [0, 50]], CT.wax, 8, [-20, s * cy, zc + 52]); }
      G.box(6, 0, h + 14, 22, 32, 3.5, CT.clothD); for (const s of [-1, 1]) { const b = G.n; G.box(0, 0, 0, 18, 15, 2, CT.linen); G.place(b, { x: 6, y: s * 15, z: h + 19, roll: -s * 8 }); } }
    if (P) for (const s of [-1, 1]) flame(P, -20, s * cy, zc + 104, 0.8);
  });
}
export function screen(w = 1400, h = 1100) {
  w = q(w, 20); h = q(h, 20);
  return ['ctscreen|' + [w, h].join('|'), shape((G) => {
    const a = w / 2, d = 60, n = 5, bw = (w - 120) / n;
    G.box(-d / 2, 0, 40, d / 2 + 14, a + 14, 40, CT.stoneD); G.box(-d / 2, 0, h / 2, d / 2, a, h / 2, CT.stone[1]);
    // the blind arcade: the shafts, the round heads (in steps), the panels sunk behind them
    for (let i = 0; i <= n; i++) { const y = -a + 60 + i * bw; G.box(4, y, 80 + 260, 6, 10, 260, CT.stoneL); G.lathe([[14, 0], [14, 16], [10, 20]], CT.stoneL, 8, [4, y, 80]); G.box(4, y, 610, 9, 16, 10, CT.stoneL); }
    for (let i = 0; i < n; i++) { const yc = -a + 60 + (i + 0.5) * bw, r = bw / 2 - 12; G.box(1, yc, 80 + 260, 1, r, 260, CT.stone[3]);
      for (let j = 0; j <= 6; j++) { const th = (j / 6) * Math.PI, b = G.n; G.box(0, 0, 0, 6, 10, 14, CT.stoneL); G.place(b, { x: 4, y: yc + Math.cos(th) * (r + 6), z: 620 + Math.sin(th) * (r + 6), roll: (th * 180) / Math.PI - 90 }); } }
    const zs = 790; G.box(4, 0, zs, 2, a - 20, 4, CT.stoneL);
    // the round window over the arcade: its ring of stones, the dark in it, the tracery across it
    const zc = (zs + h) / 2 + 4, rr = Math.min(170, (h - zs) / 2 - 34);
    { const b = G.n; G.lathe([[rr + 20, -6], [rr + 20, 6], [rr, 6], [rr, -6], [rr + 20, -6]], CT.stoneL, 24, [0, 0, 0], [1, 1], true); G.lathe([[rr + 1, -1], [rr + 1, 1], [0, 1]], CT.dark, 24); for (let i = 0; i < 4; i++) { const t = (i / 4) * Math.PI, c = G.n; G.box(0, 0, 0, rr, 4, 4, CT.stoneL); G.place(c, { yaw: (t * 180) / Math.PI }); } G.place(b, { x: 6, z: zc, pitch: 90 }); }
    G.box(-d / 2, 0, h + 10, d / 2 + 16, a + 16, 10, CT.stoneL);
  })];
}
export const PEW = { x0: -40, x1: 28, h: 103 };
export function pew(L = 600) {
  L = q(L, 20);
  return ['ctpew|' + L, shape((G) => {
    const a = L / 2, O = CT.oak;
    for (const s of [-1, 1]) { G.box(-6, s * (a - 6), 46, 34, 6, 46, CT.oakD); G.blob(-6, s * (a - 6), 92, 34, 6, 12, CT.oakD, { nu: 8, nv: 4, warp: (x, y, z) => [x, y, Math.max(0, z)] }); }
    G.box(0, 0, 42, 28, a - 12, 3, O[0]); G.box(-25, 0, 73, 3, a - 12, 28, O[1]); G.box(-24, 0, 103, 5, a - 8, 2.5, O[2]); G.box(16, 0, 14, 4, a - 12, 3, CT.oakD);
  })];
}
export function lectern() {
  return ['ctlectern', shape((G) => {
    G.box(0, 0, 7, 40, 40, 7, CT.stoneD); G.lathe([[24, 14], [20, 26], [16, 110], [22, 118], [22, 124], [0, 124]], (j) => (j < 2 ? CT.stone[2] : CT.stoneL), 10);
    const b = G.n; G.box(0, 0, 0, 28, 38, 4, CT.stone[1]); G.box(-26, 0, 6, 3, 36, 4, CT.stone[2]); G.box(3, 0, 5.5, 20, 30, 2, CT.linen); G.box(3, 0, 7.6, 20, 0.6, 0.8, CT.soot); G.place(b, { z: 134, pitch: -22 });
  })];
}

// ---- an iron grille: bars from the sill to the head, three rails, spear-heads on the top rail. Along Y (w), at x = 0
export function grille(w = 900, h = 700) {
  w = q(w, 20); h = q(h, 20);
  return ['ctgrille|' + [w, h].join('|'), shape((G) => {
    const a = w / 2;
    for (const z of [30, h * 0.5, h - 40]) G.box(0, 0, z, 5, a, 6, CT.iron);
    for (const s of [-1, 1]) G.box(0, s * (a - 6), h / 2, 7, 6, h / 2, CT.ironD);
    for (let y = -a + 30; y < a - 20; y += 32) { G.box(0, y, (h - 12) / 2 + 6, 3, 3, (h - 12) / 2, CT.iron); const b = G.n; G.box(0, 0, 0, 3, 7, 7, CT.ironL); G.map(b, ([x, yy, z]) => [x, yy * (1 - (z + 7) / 18), z]); G.place(b, { x: 0, y, z: h + 1 }); }
  })];
}
// ---- a family's vault: a recess cut back into the wall, its front a frame of the pale stone (pilasters, a lintel with
// the family's name cut in its panel, a pediment), an iron grille across it, the family's sarcophagus inside against the
// back. Along Y (w wide), the front at x = 0, the recess d deep behind it (toward -X); h to the lintel's top
export const VF = { w: 760, d: 640, h: 960 };
export function vaultFront(seed = 1) {
  seed = N(seed);
  return ['ctvault|' + (seed % 4), shape((G) => {
    const { w, d, h } = VF, a = w / 2, ow = a - 110, oh = 640, c = pick(CT.stone, seed);
    // the recess: back, sides, floor, roof, all dark stone
    G.box(-d + 20, 0, oh / 2, 20, ow, oh / 2, CT.stoneD); for (const s of [-1, 1]) G.box(-d / 2, s * (ow + 20), (oh + 20) / 2, d / 2, 20, (oh + 20) / 2, CT.stoneD);
    G.box(-d / 2, 0, oh + 10, d / 2, ow + 40, 10, CT.soot); G.box(-d / 2, 0, 2, d / 2, ow, 2, CT.flag[1]);
    // the front: pilasters, the lintel and its name panel, the pediment
    for (const s of [-1, 1]) { G.box(-20, s * (ow + 50), h / 2, 30, 50, h / 2, c); G.box(-14, s * (ow + 50), 20, 40, 60, 20, CT.stoneD); G.box(-14, s * (ow + 50), oh - 16, 38, 58, 14, CT.stoneL); }
    G.box(-20, 0, oh + (h - oh) / 2, 30, a, (h - oh) / 2, c); G.box(12, 0, oh + 150, 2, ow - 40, 60, CT.soot); for (const [dz, k] of [[16, 0.7], [-16, 0.5]]) G.box(14.5, 0, oh + 150 + dz, 0.8, (ow - 70) * k, 4, CT.stoneL);
    G.box(-14, 0, h + 8, 40, a + 14, 8, CT.stoneL);
    { const k = G.n; for (const [y, z] of [[-a - 10, h + 16], [a + 10, h + 16], [0, h + 120]]) G.v(16, y, z, CT.stone[2]); for (const [y, z] of [[-a - 10, h + 16], [a + 10, h + 16], [0, h + 120]]) G.v(-50, y, z, CT.stone[2]); G.idx.push(k, k + 1, k + 2, k + 3, k + 5, k + 4, k, k + 3, k + 4, k, k + 4, k + 1, k + 1, k + 4, k + 5, k + 1, k + 5, k + 2, k + 2, k + 5, k + 3, k + 2, k + 3, k); }
    // the grille across the opening
    for (const z of [40, 330, 600]) G.box(4, 0, z, 4, ow, 5, CT.iron); for (let y = -ow + 22; y < ow - 10; y += 30) G.box(4, y, (oh - 8) / 2 + 4, 2.5, 2.5, (oh - 8) / 2, CT.iron);
  })];
}
// (the vault's sarcophagus is drawn apart, so its bodies follow it: vaultSarc, set in the recess by the builder)
export const vaultSarc = (seed) => sarcophagus(320, seed % 2, seed, 30);

// ---- the well: a ring of stone with dark water low in it, a windlass over it on two posts (its axle, the crank, the rope
// down), a bucket on the kerb
export function wellHead(r = 120) {
  r = q(r, 10);
  return ['ctwell|' + r, shape((G) => {
    const zk = 70, za = 200;
    G.lathe([[r + 26, 0], [r + 26, zk - 6], [r + 20, zk], [r, zk], [r, 0]], (j) => (j < 1 ? CT.stone[1] : CT.stoneL), 20, [0, 0, 0], [1, 1], true); G.lathe([[r + 1, 20], [0, 20]], CT.water, 20);
    for (const s of [-1, 1]) { G.box(0, s * (r + 14), zk + (za + 24 - zk) / 2, 9, 9, (za + 24 - zk) / 2, CT.oakD); G.box(0, s * (r + 14), zk + 6, 20, 17, 6, CT.stoneD); }
    G.tube([[0, -(r + 26), za], [0, r + 26, za]], 7, CT.oak[1], { S: 8 }); { const b = G.n; G.lathe([[17, -30], [17, 30], [0, 30]], CT.oak[0], 10); G.lathe([[17, -30], [0, -30]], CT.oak[0], 10); G.lathe([[19, -18], [19, 18], [0, 18]], CT.root[1], 10); G.lathe([[19, -18], [0, -18]], CT.root[1], 10); G.place(b, { z: za, roll: 90 }); }
    G.tube([[0, r + 26, za], [22, r + 34, za], [22, r + 42, za - 36]], 3, CT.iron, { S: 5 }); G.tube([[0, 3, za - 16], [0, 3, 90]], 1.2, CT.linen, { S: 4 });
    G.lathe([[11, 0], [14, 24], [16, 26], [0, 26]], CT.oak[2], 10, [r + 13, -30, zk]); G.tube([[r + 13, -43, zk + 22], [r + 13, -30, zk + 32], [r + 13, -17, zk + 22]], 1.2, CT.iron, { S: 4 });
  })];
}
// ---- the embalmers: their table (a slab of the stone on two trestles, a lip round it, linen on it, oils in jars at its
// end) along Y, L long; a rack of shelves (oak) with jars on them, along Y
export const EMB = { w: 112, h: 84 };
export function embalmTable(L = 360) {
  L = q(L, 20);
  return ['ctembalm|' + L, shape((G) => {
    const a = L / 2, hw = EMB.w / 2, zt = EMB.h - 6;
    for (const s of [-1, 1]) G.box(0, s * (a - 44), zt / 2, 44, 18, zt / 2, CT.stone[2]); G.box(0, 0, zt + 3, hw, a, 3, CT.stoneL); for (const s of [-1, 1]) { G.box(s * (hw - 3), 0, zt + 8, 3, a, 2.5, CT.stone[1]); G.box(0, s * (a - 3), zt + 8, hw, 3, 2.5, CT.stone[1]); }
    for (let i = 0; i < 3; i++) G.box(-16 + i * 14, -a * 0.25 + i * 18, zt + 7, 7, a * 0.3, 1.2, CT.linen);
    for (let i = 0; i < 3; i++) G.lathe([[6, 0], [9, 9], [8, 18], [4, 21], [4.5, 25], [0, 25]], pick(CT.clay, i), 8, [30 - i * 14, a - 28, zt + 6]);
  })];
}
export function jarShelf(L = 500, h = 420, seed = 1) {
  L = q(L, 20); h = q(h, 20); seed = N(seed);
  return ['ctjars|' + [L, h, seed % 3].join('|'), shape((G) => {
    const a = L / 2, R = rng(seed * 19 + L), levels = [30, h * 0.37, h * 0.7];
    for (const s of [-1, 1]) for (const x of [-34, 34]) G.box(x, s * (a - 5), h / 2, 5, 5, h / 2, CT.oakD);
    for (const z of levels) { G.box(0, 0, z, 38, a, 4, pick(CT.oak, Math.round(z))); for (let y = -a + 30; y < a - 24; y += 40 + R() * 16) { if (R() < 0.2) continue; const hh = 24 + R() * 26, r = 9 + R() * 7; G.lathe([[r * 0.7, 0], [r, hh * 0.35], [r * 0.85, hh * 0.8], [r * 0.5, hh * 0.9], [r * 0.6, hh], [0, hh]], pick(CT.clay, Math.round(y)), 8, [(R() - 0.5) * 20, y, z + 4]); } }
    G.box(-34, 0, h / 2, 1.5, a, h / 2 - 8, CT.oak[1]);
  })];
}

// ---- roots hanging through a broken vault: a mat of them on the vault's underside at z = 0, n roots down from it to L
export function roots(n = 9, L = 700, seed = 1) {
  L = q(L, 20); seed = N(seed);
  return ['ctroots|' + [n, L, seed % 3].join('|'), shape((G) => {
    const R = rng(seed * 23 + n);
    G.blob(0, 0, -4, 220, 200, 14, (nx, ny, nz) => pick(CT.root, Math.round(nx * 5 + ny * 3)), { nu: 12, nv: 5 });
    for (let i = 0; i < n; i++) { const a = R() * 6.28, d = 30 + R() * 160, x = Math.cos(a) * d, y = Math.sin(a) * d, len = L * (0.35 + R() * 0.65), P = [[x, y, 0]];
      for (let j = 1; j <= 5; j++) P.push([x + Math.sin(j * 1.3 + i) * 30 * (j / 5), y + Math.cos(j * 1.1 + i) * 30 * (j / 5), -len * (j / 5)]);
      G.tube(P, (t) => 12 * (1 - t) + 2, pick(CT.root, i), { S: 6, M: 10 }); }
  })];
}
// ---- the stair up into the hill: steps of the stone rising toward +Y, each a block from the floor; w wide, n steps
export function stair(w = 900, n = 10, rise = 48, tread = 70) {
  w = q(w, 20);
  return ['ctstair|' + [w, n, rise, tread].join('|'), shape((G) => {
    for (let i = 0; i < n; i++) { const zt = (i + 1) * rise; G.box(0, i * tread + tread / 2, zt / 2, w / 2, tread / 2, zt / 2, pick(CT.stone, i)); G.box(0, i * tread + 6, zt - 3, w / 2, 6, 3, CT.stoneL); }
  })];
}
// ---- a pier of the rotunda: a square shaft (its corners cut), a base, a band of carving at the springing, a capital
// stepping out to take the dome's ribs; h to the capital's top, w square
export function cataPier(h = 1300, w = 300, seed = 1) {
  h = q(h, 20); w = q(w, 10); seed = N(seed);
  return ['ctpier|' + [h, w, seed % 3].join('|'), shapeF((G) => {
    const a = w / 2, c = 26, poly = (r) => [[r, -r + c], [r, r - c], [r - c, r], [-r + c, r], [-r, r - c], [-r, -r + c], [-r + c, -r], [r - c, -r]];
    const prism = (P, z0, z1, col) => { const n = P.length; for (let i = 0; i < n; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % n], k = G.n; G.v(ax, ay, z0, col); G.v(bx, by, z0, col); G.v(bx, by, z1, col); G.v(ax, ay, z1, col); G.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
      let k = G.n; for (const [x, y] of P) G.v(x, y, z1, col); for (let i = 1; i < n - 1; i++) G.idx.push(k, k + i, k + i + 1); k = G.n; for (const [x, y] of P) G.v(x, y, z0, col); for (let i = 1; i < n - 1; i++) G.idx.push(k, k + i + 1, k + i); };
    prism(poly(a + 40), 0, 40, CT.stoneD); prism(poly(a + 24), 40, 80, CT.stone[1]);
    for (let z = 80, k = 0; z < h - 200; z += 90, k++) prism(poly(a), z, Math.min(h - 200, z + 90), pick(CT.stone, k + seed));
    prism(poly(a + 10), h - 200, h - 160, CT.stoneL); prism(poly(a), h - 160, h - 90, CT.stone[2]); prism(poly(a + 24), h - 90, h - 50, CT.stoneL); prism(poly(a + 44), h - 50, h, CT.stone[1]);
  })];
}

// ---- the rotunda: its octagonal wall (eight sides mitred into each other, coursed; a round-headed arch through each of
// the four sides that face the compass), the dome over it (an octagonal cloister vault, ribs up its eight groins, a
// cornice round its foot, the oculus at its top), the light shaft up from the oculus to the day. Centred on (0, 0); side
// s faces the angle s * 45 degrees (0 east, 2 north, 4 west, 6 south)
export const OCT = { a: 1650, t: 200, h: 2100, w: 1100, z1: 750 };
export const DOME = { spring: 1550, rise: 1100, oc: 280 };
export const domeZ = (rho) => DOME.spring + DOME.rise * Math.sqrt(Math.max(0, 1 - (rho / OCT.a) ** 2));
const TN8 = Math.tan(Math.PI / 8);
// a six-faced block from its eight corners (the four round its foot in order, then the four over them)
const hexa = (G, Q, c) => { const k = G.n; for (const p of Q) G.v(p[0], p[1], p[2], c); for (const [i, j, l, m] of [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]) G.idx.push(k + i, k + j, k + l, k + i, k + l, k + m); };
// side s's frame: u along the side, r out from the middle
const sideP = (s) => { const ph = (s * Math.PI) / 4, c = Math.cos(ph), sn = Math.sin(ph); return (u, r, z) => [r * c - u * sn, r * sn + u * c, z]; };
// a block of side s from u0 to u1 (null: out to the mitre at that end), apothems r0 to r1, z0 to z1
const octBlk = (G, s, u0, u1, r0, r1, z0, z1, c) => { const P = sideP(s), a0 = (r) => (u0 === null ? -r * TN8 : u0), a1 = (r) => (u1 === null ? r * TN8 : u1);
  hexa(G, [P(a0(r0), r0, z0), P(a1(r0), r0, z0), P(a1(r1), r1, z0), P(a0(r1), r1, z0), P(a0(r0), r0, z1), P(a1(r0), r0, z1), P(a1(r1), r1, z1), P(a0(r1), r1, z1)], c); };
const octRing = (G, r0, r1, z0, z1, c) => { for (let s = 0; s < 8; s++) octBlk(G, s, null, null, r0, r1, z0, z1, typeof c === 'function' ? c(s) : c); };
export function octWall(seed = 1) {
  seed = N(seed);
  return ['ctoct|' + [OCT.a, OCT.t, OCT.h, OCT.w, OCT.z1, seed % 3].join('|'), shapeF((G) => {
    const { a, t, h, w, z1 } = OCT, R = w / 2, r1 = a + t;
    for (let s = 0; s < 8; s++) { const arch = s % 2 === 0;
      for (let k = 0, z = 0; z < h - 1; k++) { const co = z < 1400 ? 70 : 150, zb = z, zt = Math.min(h, z + co), bl = zb < 1400 ? 220 : 360; z = zt;
        const hw = !arch ? 0 : zb < z1 ? R : zb < z1 + R ? Math.sqrt(R * R - (zb - z1) ** 2) : 0;
        for (const [sa, sb] of hw > 0 ? [[null, -hw], [hw, null]] : [[null, null]]) { const lo = sa === null ? -r1 * TN8 : sa, hi = sb === null ? r1 * TN8 : sb, off = (((k + seed + s) % 2) * bl) / 2;
          const cuts = [lo]; for (let u = Math.ceil((lo + 40 - off) / bl) * bl + off; u < hi - 40; u += bl) cuts.push(u); cuts.push(hi);
          for (let i = 0; i < cuts.length - 1; i++) { const j = k * 7 + Math.round((cuts[i] + cuts[i + 1]) / 2 / bl) + s * 13 + 900, c = k === 0 ? CT.stoneD : (j * 5) % 23 === 0 ? CT.soot : (j * 3) % 17 === 0 ? CT.damp : pick(CT.stone, j);
            octBlk(G, s, i === 0 && sa === null ? null : cuts[i] + 0.6, i === cuts.length - 2 && sb === null ? null : cuts[i + 1] - 0.6, a, r1, zb + 0.5, zt - 0.5, c); } } }
      if (!arch) continue;
      // the voussoirs: wedges round the head, through the wall and standing a little proud of both faces, the keystone paler
      const n = 13, ring = 90, P = sideP(s), W = (th, rr, r) => P(Math.cos(th) * rr, r, z1 + Math.sin(th) * rr);
      for (let i = 0; i < n; i++) { const t0 = (i / n) * Math.PI + 0.01, t1 = ((i + 1) / n) * Math.PI - 0.01, c = i === (n - 1) / 2 ? CT.stoneL : pick(CT.stone, i + s + seed);
        hexa(G, [W(t0, R, a - 8), W(t1, R, a - 8), W(t1, R, r1 + 8), W(t0, R, r1 + 8), W(t0, R + ring, a - 8), W(t1, R + ring, a - 8), W(t1, R + ring, r1 + 8), W(t0, R + ring, r1 + 8)], c); }
      // the imposts it springs from, the sill across its foot
      for (const e of [-1, 1]) octBlk(G, s, e < 0 ? -R - 130 : R - 12, e < 0 ? -R + 12 : R + 130, a - 12, r1 + 12, z1 - 40, z1, CT.stoneL);
      octBlk(G, s, -R, R, a - 6, r1 + 6, 0, 2, CT.stoneL); }
  })];
}
// the dome: rings evenly round its curve from a little inside the wall to the oculus, each side's web its own; the ribs
// down the groins to the cornice; the curb round the oculus
export function dome() {
  return ['hceil|ctdome|' + [OCT.a, DOME.spring, DOME.rise, DOME.oc].join('|'), shapeF((G) => {
    const { a } = OCT, { spring, oc } = DOME, nr = 14, nv = 6, bo = Math.acos(oc / a), RH = [a + 60];
    for (let i = 0; i <= nr; i++) RH.push(a * Math.cos((i / nr) * bo));
    for (let s = 0; s < 8; s++) { const P = sideP(s);
      for (let i = 0; i < RH.length - 1; i++) { const ra = RH[i], rb = RH[i + 1], za = i === 0 ? spring : domeZ(ra), zb = domeZ(rb), c0 = i === 0 ? CT.stoneD : i % 4 === 3 ? CT.stoneL : pick(CT.stone, i + s);
        for (let j = 0; j < nv; j++) { const va = -1 + (2 * j) / nv, vb = -1 + (2 * (j + 1)) / nv, k = G.n, c = (i * 3 + j + s) % 11 === 0 ? CT.damp : c0;
          for (const p of [P(va * ra * TN8, ra, za), P(vb * ra * TN8, ra, za), P(vb * rb * TN8, rb, zb), P(va * rb * TN8, rb, zb)]) G.v(p[0], p[1], p[2], c); G.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); } }
      const pts = []; for (let i = 1; i < RH.length; i++) { const p = P(RH[i] * TN8, RH[i], domeZ(RH[i]) - 16); pts.push(p); } G.tube(pts, 24, CT.stoneL, { S: 6 }); }
    octRing(G, a - 44, a + 30, spring - 70, spring - 22, CT.stoneL); octRing(G, a - 28, a + 30, spring - 22, spring + 2, CT.stone[2]);
    octRing(G, oc - 30, oc + 24, domeZ(oc) - 16, domeZ(oc) + 40, CT.stoneL);
  })];
}
// the shaft up from the oculus to the day, h high, its courses round it; the day at its top (glow)
export function lightShaft(h = 900) {
  h = q(h, 10);
  return pair('hceil|ctshaft|' + h, (G, P) => {
    const z0 = domeZ(DOME.oc) + 40, r0 = DOME.oc - 30;
    if (G) for (let k = 0, z = z0 - 20; z < z0 + h; k++, z += 100) octRing(G, r0, r0 + 90, z, Math.min(z0 + h, z + 100) - 0.5, (s) => pick(CT.stone, k + s));
    if (P) { const k = P.n, r = r0 + 40; for (let s = 0; s < 8; s++) { const a = ((s - 0.5) * Math.PI) / 4, b = ((s + 0.5) * Math.PI) / 4, R1 = r / Math.cos(Math.PI / 8); P.v(0, 0, z0 + h - 20, 0xfff2d0); P.v(Math.cos(a) * R1, Math.sin(a) * R1, z0 + h - 20, 0xfff2d0); P.v(Math.cos(b) * R1, Math.sin(b) * R1, z0 + h - 20, 0xfff2d0); P.idx.push(k + s * 3, k + s * 3 + 1, k + s * 3 + 2); } }
  });
}

// ---- a keeper of the dead in stone: a hooded gnome on his plinth, head bowed, a lamp held in both hands before him (its
// flame alight). The figure fh high over the plinth, front +X
export const MRN = { p: 120, w: 240 };
export function mourner(fh = 520, seed = 1) {
  fh = q(fh, 10); seed = N(seed);
  return pair('ctmourner|' + [fh, seed % 3].join('|'), (G, P) => {
    const k = fh / 520, z0 = MRN.p, S = CT.statue, c0 = pick(S, seed), c1 = pick(S, seed + 1), lx = 70 * k;
    if (G) {
      G.box(0, 0, 8, MRN.w / 2 + 14, MRN.w / 2 + 14, 8, CT.stoneD); G.box(0, 0, z0 / 2 + 4, MRN.w / 2, MRN.w / 2, z0 / 2 - 4, CT.stone[1]); G.box(0, 0, z0 - 6, MRN.w / 2 + 10, MRN.w / 2 + 10, 6, CT.stoneL);
      G.lathe([[100 * k, 0], [98 * k, 30 * k], [84 * k, 170 * k], [66 * k, 280 * k], [56 * k, 330 * k], [36 * k, 370 * k], [0, 372 * k]], c0, 12, [0, 0, z0]);
      G.blob(14 * k, 0, z0 + 390 * k, 54 * k, 50 * k, 56 * k, c1, { nu: 12, nv: 8 });
      G.blob(46 * k, 0, z0 + 372 * k, 20 * k, 28 * k, 30 * k, CT.statueD, { nu: 8, nv: 6 });
      G.tube([[-10 * k, 0, z0 + 430 * k], [-50 * k, 0, z0 + 420 * k], [-72 * k, 0, z0 + 370 * k], [-76 * k, 0, z0 + 320 * k]], (t) => 22 * k * (1 - t) + 5 * k, c1, { S: 8, M: 8 });
      G.tube([[52 * k, 0, z0 + 352 * k], [64 * k, 0, z0 + 318 * k], [70 * k, 0, z0 + 284 * k]], (t) => 20 * k * (1 - t * 0.7), pick(S, seed + 2), { S: 8, M: 6 });
      G.lathe([[73 * k, 224 * k], [77 * k, 230 * k], [73 * k, 236 * k], [72 * k, 230 * k], [73 * k, 224 * k]], CT.statueD, 12, [0, 0, z0], [1, 1], true); G.tube([[-76 * k, 10 * k, z0 + 228 * k], [-90 * k, 14 * k, z0 + 180 * k], [-97 * k, 12 * k, z0 + 128 * k]], 5 * k, CT.statueD, { S: 5 });
      for (const e of [-1, 1]) G.tube([[10 * k, e * 50 * k, z0 + 330 * k], [40 * k, e * 50 * k, z0 + 292 * k], [62 * k, e * 22 * k, z0 + 278 * k]], (t) => 20 * k * (1 - t * 0.3), c0, { S: 8, M: 6 });
      G.blob(lx, 0, z0 + 280 * k, 18 * k, 30 * k, 12 * k, CT.statueD, { nu: 8, nv: 5 });
      G.lathe([[10 * k, 0], [14 * k, 8 * k], [30 * k, 18 * k], [32 * k, 22 * k], [24 * k, 22 * k], [0, 14 * k]], CT.stoneL, 10, [lx, 0, z0 + 282 * k]);
    }
    if (P) flame(P, lx, 0, z0 + 296 * k, 1.4 * k);
  });
}

// ---- fallen stone of the vaults: a low heap of the broken limestone, blocks tumbled on it (each bedded in the heap's own
// facets) and off its edge on the floor. r across, rubbleH(r) high
export const rubbleH = (r) => r * 0.42;
export function limeRubble(r = 300, seed = 1) {
  r = q(r, 10); seed = N(seed);
  return ['ctrubble|' + [r, seed % 4].join('|'), shapeF((G) => {
    const R = rng(seed * 29 + r), h = rubbleH(r), wob = (u, v) => Math.sin(u * 1.7 + seed) * 0.6 + Math.sin(v * 2.3 - seed) * 0.4;
    const O = { e: 2.2, nu: r > 400 ? 24 : 16, nv: r > 400 ? 9 : 7, warp: (x, y, z) => { const kk = 1 + 0.1 * wob(x * 0.02, y * 0.02); return [x * kk, y * kk, Math.max(-4, z)]; } };
    G.blob(0, 0, 0, r, r * 0.85, h, (nx, ny, nz) => (nz > 0.55 ? CT.stone[2] : pick([CT.stone[0], CT.stone[3], CT.root[2], CT.stone[1]], Math.round(nx * 3 + ny * 5 + 9))), O);
    const top = blobTop(0, 0, 0, r, r * 0.85, h, O);
    for (let i = 0, nb = Math.round(8 + r / 30); i < nb; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r * 0.74, x = Math.cos(a) * d, y = Math.sin(a) * d, z = top(x, y), sx = 30 + R() * 46, sy = 22 + R() * 36, sz = 16 + R() * 24;
      if (z === null || z === undefined) continue; const b = G.n; G.box(0, 0, 0, sx, sy, sz, pick(CT.stone, i)); G.place(b, { x, y, z: z + sz * 0.35, yaw: R() * 180, pitch: (R() - 0.5) * 26, roll: (R() - 0.5) * 26 }); }
    for (let i = 0, nb = Math.round(4 + r / 80); i < nb; i++) { const a = R() * 6.28, d = r * (1.06 + R() * 0.24), sx = 22 + R() * 34, sy = 18 + R() * 26, sz = 12 + R() * 16, b = G.n; G.box(0, 0, sz - 4, sx, sy, sz, pick(CT.stone, i + 3)); G.place(b, { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.85, yaw: R() * 180 }); }
  })];
}

// ---- the embalmers' things: a bier (an oak frame on four legs, its poles out past the ends, the dead on it in his
// shroud, a dark pall down its sides), L long along X; their basin (a long trough of the stone, water in it, a jug on its
// lip), L along X
export function bier(L = 300, seed = 1) {
  L = q(L, 20); seed = N(seed);
  return ['ctbier|' + [L, seed % 2].join('|'), shape((G) => {
    const a = L / 2, O = CT.oak, hw = 56, hz = 62;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) G.box(sx * (a - 26), sy * (hw - 8), hz / 2, 5, 5, hz / 2, CT.oakD);
    for (const sy of [-1, 1]) { G.box(0, sy * (hw - 8), hz - 4, a + 40, 5, 5, O[0]); G.box(0, sy * (hw - 8), 22, a - 26, 3, 3.5, CT.oakD); }
    for (let i = 0; i <= 6; i++) G.box(-a + 20 + (i * (L - 40)) / 6, 0, hz + 2, 6, hw - 4, 2, O[1]);
    G.blob(10, 0, hz + 20, a - 40, 36, 20, pick(CT.shroud, seed), { nu: 14, nv: 6, warp: (x, y, z) => [x, y, Math.max(-16, z)] });
    G.blob(-a + 44, 0, hz + 26, 21, 24, 20, pick(CT.shroud, seed + 1), { nu: 10, nv: 6 });
    for (const sy of [-1, 1]) G.box(20, sy * (hw - 1), hz - 4, a - 46, 1, 16, CT.clothD); G.box(20, 0, hz + 4, a - 46, hw - 1, 1, CT.clothD);
  })];
}
export function basin(L = 300) {
  L = q(L, 20);
  return ['ctbasin|' + L, shape((G) => {
    const a = L / 2, w = 50;
    G.box(0, 0, 7, a + 12, w + 12, 7, CT.stoneD); G.box(0, 0, 17, a, w, 3, CT.stone[1]);
    for (const s of [-1, 1]) { G.box(0, s * (w - 7), 41, a, 7, 24, CT.stone[2]); G.box(s * (a - 7), 0, 41, 7, w - 14, 24, CT.stone[0]); G.box(0, s * (w - 7), 67, a + 3, 9, 2, CT.stoneL); }
    G.box(0, 0, 55, a - 14, w - 14, 0.8, CT.water);
    G.lathe([[10, 0], [13, 14], [11, 24], [6, 28], [7, 34], [0, 34]], CT.clay[0], 8, [a - 28, w - 7, 69]);
  })];
}
// ---- the columbarium's stand: three square tiers of the stone, urns along each tier's ledge, a great urn on the top
export function urnStand(seed = 1) {
  seed = N(seed);
  return ['cturnstand|' + (seed % 3), shape((G) => {
    const R = rng(seed * 31 + 5), T = [[300, 90], [210, 90], [120, 90]]; let z = 0;
    T.forEach(([a, hh], i) => { G.box(0, 0, z + hh / 2, a, a, hh / 2, pick(CT.stone, i + seed)); G.box(0, 0, z + hh - 4, a + 6, a + 6, 4, CT.stoneL);
      if (i < 2) { const a2 = T[i + 1][0], m = (a + a2) / 2; for (let f = 0; f < 4; f++) for (let u = -m + 30; u <= m - 29; u += 64) { if (R() < 0.18) continue; const [x, y] = f === 0 ? [m, u] : f === 1 ? [-u, m] : f === 2 ? [-m, -u] : [u, -m], hgt = 46 + R() * 18, r = 13 + R() * 4;
        G.lathe([[r * 0.55, 0], [r, hgt * 0.4], [r * 0.85, hgt * 0.75], [r * 0.5, hgt * 0.9], [r * 0.6, hgt], [0, hgt]], pick(CT.urn, Math.round(R() * 9)), 6, [x, y, z + hh]); } }
      z += hh; });
    G.lathe([[26, 0], [30, 8], [46, 50], [42, 90], [24, 108], [28, 118], [0, 120]], CT.urn[4], 10, [0, 0, z]); G.lathe([[30, 0], [30, 6], [0, 8]], CT.stoneD, 10, [0, 0, z + 118]);
  })];
}
// ---- a ladder leant on a wall: its foot at x = 0 on the floor, its top at x = d, z = h, against the wall there
export function ladder(h = 900, d = 220) {
  h = q(h, 10); d = q(d, 10);
  return ['ctladder|' + [h, d].join('|'), shape((G) => {
    const L = Math.hypot(h, d), n = Math.floor(L / 46);
    for (const s of [-1, 1]) G.tube([[0, s * 26, 0], [d, s * 26, h]], 4, CT.oak[0], { S: 5 });
    for (let i = 1; i < n; i++) { const t = i / n; G.tube([[d * t, -27, h * t], [d * t, 27, h * t]], 2.5, CT.oak[2], { S: 4 }); }
  })];
}
// ---- a pile of skulls: a low stone base, the skulls laid on it course on course, each course on the one under it
export function skullPile(n = 4, seed = 1) {
  seed = N(seed);
  return ['ctskulls|' + [n, seed % 3].join('|'), shape((G) => {
    const sp = 34, a = (n * sp) / 2 + 24; G.box(0, 0, 12, a, a, 12, CT.stoneD); G.box(0, 0, 25, a - 4, a - 4, 1.5, CT.stone[2]);
    for (let l = 0; l < n; l++) { const m = n - l; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const x = (i - (m - 1) / 2) * sp, y = (j - (m - 1) / 2) * sp, b = G.n; skull(G, 0, 0, 0, 1, pick(CT.bone, i + j * 3 + l + seed)); G.place(b, { x, y, z: 40 + l * 18, yaw: x || y ? (Math.atan2(y, x) * 180) / Math.PI : seed * 90 }); } }
  })];
}
// ---- the Gate of the Dead: an iron grille across a round-headed arch w wide springing at z1 (two leaves shut on a
// post, their bars and rails, a lock plate; a fan of bars in the head under an iron arc). Along Y, at x = 0
export function gateGrille(w = 1100, z1 = 750) {
  w = q(w, 10); z1 = q(z1, 10);
  return ['ctgate|' + [w, z1].join('|'), shape((G) => {
    const a = w / 2;
    for (const z of [40, z1 * 0.5, z1 - 10]) G.box(0, 0, z, 6, a - 6, 7, CT.iron);
    for (const y of [-(a - 10), 0, a - 10]) G.box(0, y, z1 / 2, 8, 8, z1 / 2, CT.ironD);
    for (let y = -a + 40; y < a - 30; y += 36) { if (Math.abs(y) < 14) continue; G.box(0, y, z1 / 2, 3, 3, z1 / 2 - 4, CT.iron); }
    G.box(9, 0, z1 * 0.5, 3, 34, 44, CT.ironL); G.box(12, 0, z1 * 0.5 - 6, 2, 6, 10, CT.ironD);
    const arc = []; for (let i = 0; i <= 16; i++) { const t = (i / 16) * Math.PI; arc.push([0, Math.cos(t) * (a - 10), z1 + Math.sin(t) * (a - 10)]); } G.tube(arc, 6, CT.iron, { S: 6 });
    for (let i = 1; i < 12; i++) { const t = (i / 12) * Math.PI; G.tube([[0, 0, z1], [0, Math.cos(t) * (a - 12), z1 + Math.sin(t) * (a - 12)]], 3, CT.iron, { S: 4 }); }
    { const b = G.n; G.lathe([[22, -10], [22, 10], [0, 10]], CT.ironD, 12); G.lathe([[22, -10], [0, -10]], CT.ironD, 12); G.place(b, { z: z1, pitch: 90 }); }
  })];
}

// ---- the stairs beyond the halls' two ends (out of reach): coursed walls both sides, steps of the stone, a roof of
// slabs stepping with them. Along +Y from y = 0 (the face of the wall they open from), w wide between their walls.
const stairWalls = (G, w, y1, zLo, zHi, seed) => { for (const e of [-1, 1]) for (let k = 0, z = zLo; z < zHi - 1; k++, z += 70) { const zt = Math.min(zHi, z + 70), off = ((k + seed) % 2) * 110;
  for (let y = -off; y < y1; y += 220) { const ya = Math.max(0, y), yb = Math.min(y1, y + 220); if (yb - ya < 4) continue; G.box(e * (w / 2 + 100), (ya + yb) / 2, (z + zt) / 2, 100, (yb - ya) / 2 - 0.6, (zt - z) / 2 - 0.5, pick(CT.stone, k * 3 + Math.round(y / 220) + seed)); } } };
// up to the day: n steps, a landing at their top, the doorway out at its end bright with the day (glow)
export function stairUp(w = 1100, n = 14, rise = 45, tread = 75) {
  w = q(w, 10);
  return pair('ctstairup|' + [w, n, rise, tread].join('|'), (G, P) => {
    const y0 = 40, yT = y0 + n * tread, y1 = yT + 600, zT = n * rise, a = w / 2;
    if (G) { for (let i = 0; i < n; i++) { const zt = (i + 1) * rise; G.box(0, y0 + i * tread + tread / 2, zt / 2, a, tread / 2, zt / 2, pick(CT.stone, i)); G.box(0, y0 + i * tread + 5, zt - 3, a, 5, 3, CT.stoneL); }
      G.box(0, y0 / 2, 1, a, y0 / 2, 1, CT.stoneD); G.box(0, (yT + y1) / 2, zT / 2, a, (y1 - yT) / 2, zT / 2, CT.flag[0]);
      stairWalls(G, w, y1 + 100, 0, zT + 1400, 3);
      const X = a + 200, seg = (ya, yb, za, zb, c) => hexa(G, [[-X, ya, za], [X, ya, za], [X, yb, zb], [-X, yb, zb], [-X, ya, za + 80], [X, ya, za + 80], [X, yb, zb + 80], [-X, yb, zb + 80]], c);
      for (let i = 0; i < 6; i++) { const ya = (yT * i) / 6, yb = (yT * (i + 1)) / 6; seg(ya, yb, 1300 + ((zT - 50) * i) / 6, 1300 + ((zT - 50) * (i + 1)) / 6, pick(CT.stone, i + 1)); } seg(yT, y1 + 100, zT + 1250, zT + 1250, CT.stone[3]);
      G.box(0, y1 + 50, zT + 700, a + 200, 50, 700, CT.stone[3]); }
    if (P) { const k = P.n, z0 = zT + 10, z1 = zT + 900, hw = 300; for (const [x, z] of [[-hw, z0], [hw, z0], [hw, z1], [-hw, z1]]) P.v(x, y1 - 2, z, 0xfff0cc); P.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  });
}
// down toward the Rot: n steps falling away, the walls going down with them, the roof slabs stepping down; dark below,
// a dull ember-glow far down (glow)
export function stairDown(w = 1100, n = 18, rise = 45, tread = 75) {
  w = q(w, 10);
  return pair('ctstairdown|' + [w, n, rise, tread].join('|'), (G, P) => {
    const a = w / 2, y1 = n * tread, zB = -n * rise, deep = zB - 300;
    if (G) { for (let i = 0; i < n; i++) { const zt = -(i + 1) * rise; G.box(0, i * tread + tread / 2, (zt + deep) / 2, a, tread / 2, (zt - deep) / 2, pick(CT.stone, i)); G.box(0, i * tread + 5, zt - 3, a, 5, 3, CT.stoneL); }
      stairWalls(G, w, y1 + 300, deep, 1400, 5);
      const X = a + 200, yr = y1 + 300, zr = zB - (300 * rise) / tread; for (let i = 0; i < 6; i++) { const ya = (yr * i) / 6, yb = (yr * (i + 1)) / 6, za = 1300 + (zr * i) / 6, zb = 1300 + (zr * (i + 1)) / 6; hexa(G, [[-X, ya, za], [X, ya, za], [X, yb, zb], [-X, yb, zb], [-X, ya, za + 80], [X, ya, za + 80], [X, yb, zb + 80], [-X, yb, zb + 80]], pick(CT.stone, i + 2)); }
      G.box(0, y1 + 250, (deep + 1400) / 2, a + 200, 50, (1400 - deep) / 2, CT.dark); }
    if (P) { const k = P.n; for (const [x, z] of [[-a, zB - 40], [a, zB - 40], [a, zB + 260], [-a, zB + 260]]) P.v(x, y1 + 196, z, 0x3a1406); P.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  });
}

// ---- a stepped octagonal plinth: each step [apothem, height], the lowest first, a band of the pale stone round each tread
export function octSteps(steps) {
  return ['ctsteps|' + steps.flat().join(','), shapeF((G) => { let z = 0; steps.forEach(([r, h], i) => { octRing(G, 0, r, z, z + h, i % 2 ? CT.stone[2] : CT.stone[0]); octRing(G, r - 26, r + 0.5, z + h - 0.5, z + h + 0.8, CT.stoneL); z += h; }); })];
}
// ---- a memorial tablet on a wall: a slab of the pale stone in its frame on a little sill, the names cut in rows, the
// hold's cog over them. w wide (along Y), h high from its foot at z = 0, its back on the wall at x = 0, its face +X
export function plaque(w = 160, h = 200, seed = 1) {
  w = q(w, 10); h = q(h, 10); seed = N(seed);
  return ['ctplaque|' + [w, h, seed % 3].join('|'), shape((G) => {
    const a = w / 2, R = rng(seed * 7 + w);
    G.box(3, 0, h / 2, 3, a + 8, h / 2 + 8, CT.stone[1]); G.box(7, 0, h / 2, 2, a, h / 2, pick([CT.stoneL, CT.statue[0], CT.statue[2]], seed)); G.box(5, 0, -6, 5, a + 14, 6, CT.stoneD);
    for (let r = 0; r < Math.floor((h - 70) / 22); r++) G.box(9.3, 0, h - 62 - r * 22, 0.6, (0.45 + R() * 0.45) * (a - 14), 2.4, CT.soot);
    { const b = G.n; G.lathe([[16, -0.6], [16, 0.6], [11, 0.6], [11, -0.6], [16, -0.6]], CT.soot, 12, [0, 0, 0], [1, 1], true); G.place(b, { x: 9.2, z: h - 30, pitch: 90 }); }
  })];
}
