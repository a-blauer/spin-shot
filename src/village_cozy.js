// (NOTES 415) The close-built Thimblewick: homes dug into the turf, the inn, the market stalls and what is on them, the
// stone bridge, cobbled lanes, low walls, tables out of doors, and the light in everyone's windows. Same rules as
// village_shapes.js: UE frame (X the front, Y right, Z up, cm), each returns [key, build] for world.Shape(), keys carry
// every number the shape depends on, things stand on z = 0. A gnome is 160 tall.
import { shape, wob } from './propkit.js';
import { VC, dark, mix, stemProfile, stemR } from './village_shapes.js';

const q = (v, s = 10) => Math.round(v / s) * s, D2R = Math.PI / 180, TAU = Math.PI * 2;
const hx = (c) => (c >>> 0).toString(16);
const rng = (seed) => { let s = (seed | 0) % 2147483647; if (s <= 0) s += 2147483646; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const BLOOM = [0xf08aa8, 0xf6d04a, 0xffffff, 0xff8a4a, 0x7aa8f0];
const ORG = 0xd9782c, ORGD = 0x8a4a1e;
// a round window facing +X at the origin: frame, bars, a deep sill; the pane itself is drawn apart, lit
const roundWin = (G, r, frame) => { G.lathe([[r - 1, -1], [r + 11, 0], [r + 11, 6], [r + 2, 8], [r - 1, 5]], frame, 16, [0, 0, 0], [1, 1], true); G.box(0, 0, 4, r, 3, 2.4, frame); G.box(0, 0, 4, 3, r, 2.4, frame); };
const standUp = (G, from, o) => { G.map(from, ([x, y, z]) => [z, y, -x]); G.place(from, o); };   // what was made lying down (facing +Z) stands facing +X
const blooms = (G, R, x, y, z, w, n, s = 8) => { for (let i = 0; i < n; i++) { const yy = y + (i / Math.max(1, n - 1) - 0.5) * w, c = BLOOM[Math.floor(R() * BLOOM.length)]; G.blob(x + (R() - 0.5) * 8, yy, z - 3, s * 1.1, s * 1.2, s * 0.8, i % 2 ? VC.leaf2 : VC.leaf, { nu: 6, nv: 4 }); G.blob(x + (R() - 0.5) * 8, yy + (R() - 0.5) * 5, z + s * 0.6 + R() * 5, s * 0.75, s * 0.75, s * 0.62, c, { nu: 7, nv: 4 }); } };

// ---- a burrow: a home dug into a hump of turf. Its front (+X) is a plastered wall under an arch of stones with the grass
// lipping over, a round door with its knob in the middle, a round window each side with a flower box, a crooked chimney
// out of the top, and flowers growing on the roof. BUR: where its front stands and how high things are on it
export const BUR = (R) => ({ H: R * 0.8, xf: R * 0.6, half: R * 0.8 * 0.94, top: R * 0.8 * 0.8 * 0.95, win: [R * 0.47, R * 0.29, 34], door: [R * 0.215, R * 0.235], chim: [-R * 0.16, R * 0.3, R * 0.8 * 0.93 + 128] });
export function burrow(R = 400, door = 0x3a7a5a, seed = 1) {
  R = q(R, 20); const B = BUR(R);
  return ['vburrow|' + [R, hx(door), seed % 5].join('|'), shape((G) => {
    const rn = rng(seed * 83 + R), { H, xf } = B, g0 = 0x6f9a40, g1 = 0x5a8434, g2 = 0x86ae4e;
    // the hump: a lumpy dome, its front cut flat
    G.surf((u, v) => { const a = u * TAU, k = Math.cos(v * Math.PI / 2), w = 1 + 0.045 * wob(Math.cos(a) * 3 + seed, Math.sin(a) * 3 + v * 2), sk = 1 + 0.16 * Math.pow(1 - v, 6), x = Math.cos(a) * R * k * w * sk, y = Math.sin(a) * R * k * w * sk, z = -8 + (H + 8) * Math.sin(v * Math.PI / 2); return [Math.min(x, xf), y, z]; }, 0, 1, 48, 0, 1, 14, (u, v) => { const n = wob(u * 24, v * 9); return n > 0.45 ? g2 : n < -0.4 ? g1 : g0; }, true);
    // the front wall and its stone foot
    const h2 = B.half, zt = B.top, arc = (t, k = 1) => [Math.cos(t * Math.PI) * h2 * k, Math.pow(Math.sin(t * Math.PI), 0.86) * zt * k];
    G.surf((u, v) => { const [y, z] = arc(u); return [xf + 5, y * v, z * v]; }, 0, 1, 28, 0, 1, 1, 0xf0e0bc);
    for (let i = 0; i < 13; i++) { const y = -h2 + 24 + i * ((h2 * 2 - 48) / 12); if (Math.abs(y) < B.door[0] + 8) continue; G.blob(xf + 8, y, 13 + rn() * 5, 11, h2 / 13 + 3, 15 + rn() * 6, mix(VC.stone, VC.stoneD, rn()), { e: 3.4, nu: 8, nv: 5 }); }
    // the arch of stones that holds the turf back, and the grass over it
    for (let i = 0; i <= 18; i++) { const t = i / 18, [y, z] = arc(t, 1.05), [y2, z2] = arc(Math.min(1, t + 0.02), 1.05), [y1, z1] = arc(Math.max(0, t - 0.02), 1.05), b = G.n; G.blob(0, 0, 0, 16, 23 + rn() * 4, 17 + rn() * 4, mix(0xb8ae9c, VC.stoneD, rn() * 0.8), { e: 3.2, nu: 8, nv: 6 }); G.place(b, { roll: Math.atan2(z2 - z1, y2 - y1) / D2R + (rn() - 0.5) * 8, x: xf + 8, y, z: z + 6 }); }   // laid along the arch
    { const pts = []; for (let i = 0; i <= 22; i++) { const [y, z] = arc(i / 22, 1.13); pts.push([xf + 4 + 6 * Math.sin(i * 1.9), y, z + 6]); } G.tube(pts, (t) => 20 + 5 * Math.sin(t * 40), (t) => (Math.sin(t * 60) > 0.3 ? g2 : g0), { S: 8, M: 44 }); }
    for (let i = 1; i < 26; i++) { const [y, z] = arc(i / 26, 1.1), b = G.n; G.tube([[0, 0, 0], [8, 0, 2], [13, 0, -8 - rn() * 14]], (t) => 3.4 * (1 - t * 0.8), i % 3 ? g1 : g2, { S: 4, M: 4, caps: 'flat' }); G.place(b, { x: xf + 12, y: y + (rn() - 0.5) * 10, z }); }
    // the door: a disc of planks in a ring of oak, the knob in the middle, two strap hinges, a small pane, a worn step
    { const [r, cz] = B.door, dz = cz + 2, xd = xf + 9, oak = 0x6a4628;
      const b = G.n; G.surf((u, v) => { const x = (u - 0.5) * 2 * r, hh = Math.sqrt(Math.max(0, r * r - x * x)); return [(v - 0.5) * 2 * hh, x, 3]; }, 0, 1, 40, 0, 1, 1, (u) => { const f = (u * 6) % 1; return f < 0.07 || f > 0.93 ? dark(door, 0.55) : Math.floor(u * 6) % 2 ? door : dark(door, 0.9); }); standUp(G, b, { x: xd, z: dz });
      const c = G.n; G.lathe([[r - 2, 0], [r + 20, 0], [r + 20, 9], [r + 12, 14], [r + 2, 13], [r - 2, 8]], (k) => (k === 2 ? dark(oak, 1.12) : oak), 30, [0, 0, 0], [1, 1], true); standUp(G, c, { x: xd - 3, z: dz });
      for (const s of [-1, 1]) { G.box(xd + 4.4, r * 0.42, dz + s * r * 0.5, 1.4, r * 0.44, 4, 0x2e2e34); G.blob(xd + 5, 0, dz + s * r * 0.5, 2, 7, 7, 0x2e2e34, { nu: 7, nv: 4 }); for (const y of [0.25, 0.5, 0.75]) G.blob(xd + 6.4, r * y, dz + s * r * 0.5, 1.6, 2, 2, 0x55555e, { nu: 5, nv: 3 }); }
      G.blob(xd + 6, 0, dz, 3, 13, 13, VC.brass, { nu: 12, nv: 5 }); G.blob(xd + 15, 0, dz, 8, 8, 8, VC.brass, { nu: 10, nv: 6 });
      G.blob(xd + 34, 0, 4, 38, r * 0.92, 8, VC.stone, { e: 4, nu: 14, nv: 5 }); G.box(xd + 36, 0, 12.6, 18, r * 0.52, 0.9, 0x9a5a3a); for (const y of [-0.38, 0.38]) G.box(xd + 36, r * y, 12.9, 18.2, 3, 0.8, 0xf0e0bc); }
    // the windows, each with its box of flowers
    for (const s of [-1, 1]) { const [y, z, r] = B.win, b = G.n; roundWin(G, r, 0x6a4628); standUp(G, b, { x: xf + 6, y: s * y, z });
      G.blob(xf + 20, s * y, z - r - 18, 13, r + 12, 10, VC.woodL, { e: 8, nu: 8, nv: 5 }); G.box(xf + 33.5, s * y, z - r - 18, 0.8, r + 6, 2, dark(VC.woodL, 0.75)); blooms(G, rn, xf + 21, s * y, z - r - 6, r * 1.8, 7, 9); }
    // the chimney: stones, a little out of true, a pot on top
    { const [cx, cy] = B.chim, z0 = H * 0.8; for (let i = 0; i < 6; i++) G.blob(cx + Math.sin(i * 1.3) * 3, cy + i * 2.4, z0 + i * 26, 34 - i * 1.4, 34 - i * 1.4, 16, mix(VC.stone, VC.stoneD, rn()), { e: 3.4, nu: 10, nv: 5 }); G.lathe([[36, 0], [38, 6], [36, 14], [26, 16]], VC.stoneD, 10, [cx, cy + 14, z0 + 146]); G.lathe([[17, 0], [20, 26], [23, 28], [22, 34], [16, 34], [15, 24]], 0xb8643a, 12, [cx, cy + 14, z0 + 160]); }
    // what grows on the roof
    for (let i = 0; i < 16; i++) { const a = (0.12 + rn() * 0.76) * Math.PI * (rn() < 0.5 ? 1 : -1) + Math.PI * 0, k = 0.3 + rn() * 0.45, ph = k * Math.PI / 2, x = Math.cos(a) * R * Math.cos(ph) * (Math.cos(a) > 0 ? 0.5 : 1), y = Math.sin(a) * R * Math.cos(ph), z = H * Math.sin(Math.acos(Math.min(1, Math.hypot(x, y) / R))) - 4; if (Math.hypot(x - B.chim[0], y - B.chim[1]) < 60) continue;
      if (i % 5 === 0) { const s = 13 + rn() * 9; G.lathe([[s * 0.34, 0], [s * 0.3, s * 1.1], [0, s * 1.1]], 0xf2e4c6, 7, [x, y, z]); G.lathe([[s * 0.8, s * 0.95], [s, s * 1.1], [s * 0.8, s * 1.6], [s * 0.4, s * 1.9], [0, s * 1.95]], 0xc8392e, 10, [x, y, z]); for (let j = 0; j < 3; j++) G.blob(x + Math.cos(j * 2.1) * s * 0.55, y + Math.sin(j * 2.1) * s * 0.55, z + s * 1.72, s * 0.17, s * 0.17, s * 0.1, 0xfbf4e6, { nu: 5, nv: 3 }); }
      else { G.blob(x, y, z + 5, 15, 14, 9, i % 2 ? VC.leaf2 : g1, { nu: 7, nv: 4 }); const c = BLOOM[i % 5]; for (let j = 0; j < 3; j++) G.blob(x + (rn() - 0.5) * 20, y + (rn() - 0.5) * 20, z + 14 + rn() * 6, 5.4, 5.4, 4.4, c, { nu: 6, nv: 4 }); } }
  })];
}
export function burrowGlow(R = 400) { R = q(R, 20); const B = BUR(R); return ['vburglow|' + R, shape((G) => { for (const s of [-1, 1]) { const b = G.n; G.lathe([[B.win[2], 0], [0, 0.6]], 0xa8642a, 14, [0, 0, 0], [1, 1], true); standUp(G, b, { x: B.xf + 7.4, y: s * B.win[0], z: B.win[1] }); } })]; }

// ---- the light in a mushroom cottage's windows: one lit pane behind the bars of each (where shroomHouse has them)
export function shroomGlow(h, r, col = 0xa8642a) {
  h = q(h); r = q(r);
  return ['vshglow|' + [h, r, hx(col)].join('|'), shape((G) => { for (const [a, z] of [[50, h * 0.42], [-50, h * 0.42], [130, h * 0.62], [-150, h * 0.3], [0, h * 0.78]]) { const rr = stemR(h, r, z) + 2.6, b = G.n; G.lathe([[33.5, 0], [0, 0.4]], col, 14, [0, 0, 0], [1, 1], true); standUp(G, b, { x: Math.cos(a * D2R) * rr, y: Math.sin(a * D2R) * rr, z, yaw: a }); } })];
}

// ---- the Tipsy Toadstool: a fat mushroom two floors high, half-timbered, its double door under a balcony that runs round
// the front, tall lit windows, two eyebrow dormers in the cap and a crooked chimney. INN: its sizes and where its windows are
export const INN = { h: 640, r: 250, zb: 318, out: 112, span: 78, CR: 500, CH: 360, chim: [-190, 150, 1010] };
INN.wins = [[52, 158, 50, 74], [-52, 158, 50, 74], [98, 158, 38, 56], [-98, 158, 38, 56], [36, 440, 32, 46], [-36, 440, 32, 46], [74, 440, 32, 46], [-74, 440, 32, 46], [150, 300, 32, 46], [-150, 300, 32, 46]];   // [angle, middle height, half width, half height]
const inStem = (z) => stemR(INN.h, INN.r, z);
const archPane = (G, w, h, x0, c) => G.surf((u, v) => { const y = (u - 0.5) * 2 * w, top = h - w * 0.55 + w * 0.55 * Math.sqrt(Math.max(0, 1 - (y / w) ** 2)); return [x0, y, -h + v * (h + top)]; }, 0, 1, 10, 0, 1, 1, c);   // a round-headed pane facing +X
export function inn() {
  return ['vinn', shape((G) => {
    const R = rng(415), { h, r, zb, out, CR, CH } = INN, cream = 0xf4e6c6, oak = 0x5e3c24, oakL = 0x8a5a34;
    G.lathe([[r * 1.2, 0], [r * 1.22, 30], [r * 1.13, 40]], VC.stoneD, 30);
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, b = G.n; G.blob(0, 0, 0, 13, 27, 15 + R() * 6, mix(VC.stone, VC.stoneD, R()), { e: 3.2, nu: 7, nv: 5 }); G.place(b, { x: Math.cos(a) * r * 1.19, y: Math.sin(a) * r * 1.19, z: 16, yaw: a / D2R }); }
    G.lathe(stemProfile(h, r), cream, 36);
    // the frame: a beam round each floor, posts between, a brace or two
    for (const [z, w] of [[56, 9], [zb - 26, 13], [zb + 250, 10]]) { const pts = []; for (let i = 0; i <= 36; i++) { const a = (i / 36) * TAU, rr = inStem(z) + 1; pts.push([Math.cos(a) * rr, Math.sin(a) * rr, z]); } G.tube(pts, w, oak, { S: 6, M: 40, caps: false }); }
    const post = (a0, z0, a1, z1, w) => { const pts = []; for (let i = 0; i <= 5; i++) { const t = i / 5, a = (a0 + (a1 - a0) * t) * D2R, z = z0 + (z1 - z0) * t, rr = inStem(z) + 1; pts.push([Math.cos(a) * rr, Math.sin(a) * rr, z]); } G.tube(pts, w, oak, { S: 5, M: 6, caps: 'flat' }); };
    for (const a of [24, 78, 122, 170, -24, -78, -122, -170]) post(a, 40, a, zb - 20, 8); for (const a of [18, 55, 95, 130, 172, -18, -55, -95, -130, -172]) post(a, zb - 20, a, zb + 254, 7);
    for (const s of [-1, 1]) { post(s * 126, 60, s * 166, zb - 30, 6); post(s * 98, zb - 10, s * 126, zb + 240, 6); }
    // the door: two round-headed leaves in a stone arch, iron straps, ring handles, a pane in each; steps up to it
    { const w = 92, H = 236, xd = inStem(80) + 3, dc = 0x2f6a4a, zz = (y) => H - w * 0.8 + w * 0.8 * Math.sqrt(Math.max(0, 1 - (y / w) ** 2));
      G.surf((u, v) => { const y = (u - 0.5) * 2 * w; return [xd + 7 - (y * y) / (2 * r), y, 10 + v * (zz(y) - 10)]; }, 0, 1, 40, 0, 1, 6, (u) => { const f = (u * 10) % 1; return Math.abs(u - 0.5) < 0.012 || f < 0.07 || f > 0.93 ? dark(dc, 0.5) : Math.floor(u * 10) % 2 ? dc : dark(dc, 0.88); });
      for (let i = 0; i <= 13; i++) { const t = i / 13, a = Math.PI * t, y = Math.cos(a) * (w + 15), z = H - w * 0.8 + Math.sin(a) * (w * 0.8 + 15), b = G.n; G.blob(0, 0, 0, 13, 14, 19, mix(0xb8ae9c, VC.stoneD, R() * 0.7), { e: 3.4, nu: 8, nv: 5 }); G.place(b, { roll: 90 - t * 180, x: xd + 4 - (y * y) / (2 * r), y, z }); }
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) G.blob(xd + 2 - ((w + 15) ** 2) / (2 * r), s * (w + 16), 24 + k * 38, 14, 16, 19, mix(0xb8ae9c, VC.stoneD, R() * 0.7), { e: 3.6, nu: 8, nv: 5 });
      for (const s of [-1, 1]) { for (const z of [62, 150]) { G.box(xd + 7, s * 52, z, 2, 34, 5, 0x2e2e34); G.blob(xd + 8, s * 16, z, 2, 7, 8, 0x2e2e34, { nu: 6, nv: 4 }); } const b = G.n; G.lathe([[9, -2], [12, 0], [9, 2]], VC.brass, 12, [0, 0, 0], [1, 1], true); standUp(G, b, { x: xd + 13, y: s * 20, z: 104 }); G.blob(xd + 10, s * 20, 116, 5, 5, 5, VC.brass, { nu: 6, nv: 4 }); }
      G.blob(xd + 34, 0, 7, 40, 122, 14, VC.stone, { e: 5, nu: 16, nv: 5 }); G.blob(xd + 78, 0, 2, 40, 140, 8, VC.stoneD, { e: 5, nu: 16, nv: 5 }); G.box(xd + 40, 0, 21.4, 24, 62, 0.9, 0x8a3a2e); for (const y of [-46, 46]) G.box(xd + 40, y, 21.8, 24.4, 4, 0.8, 0xe8c87a); }
    // the windows: a stone sill, an oak frame round the head, bars; the big pair have boxes of flowers and shutters
    for (const [a, z, w, hh] of INN.wins) { const rr = inStem(z), b = G.n, big = w > 44, pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14, an = Math.PI * (1 - t); pts.push([0, Math.cos(an) * (w + 5), hh - w * 0.55 + Math.sin(an) * (w * 0.55 + 5)]); } pts.unshift([0, -w - 5, -hh]); pts.push([0, w + 5, -hh]);
      G.tube(pts, 6.4, oak, { S: 5, M: 22 }); G.box(-1, 0, 0, 3, 3, hh - 2, oak); for (const zz of big ? [-hh * 0.34, hh * 0.24] : [0]) G.box(-1, 0, zz, 3, w, 2.6, oak); G.blob(4, 0, -hh - 7, 12, w + 17, 7, VC.stone, { e: 6, nu: 8, nv: 4 });
      if (big || (z > 300 && Math.abs(a) > 60 && Math.abs(a) < 100)) { G.blob(14, 0, -hh - 22, 14, w + 10, 11, oakL, { e: 8, nu: 8, nv: 5 }); blooms(G, R, 15, 0, -hh - 9, w * 1.8, 9, 9); }
      if (!big) for (const e of [-1, 1]) { G.box(2, e * (w + 24), -4, 2.4, 14, hh - 4, 0x3f7a5a); for (const zz of [-0.5, 0.5]) G.box(4.6, e * (w + 24), zz * hh - 4, 0.8, 13, 3, 0x2f5a42); }
      G.place(b, { x: Math.cos(a * D2R) * (rr + 1), y: Math.sin(a * D2R) * (rr + 1), z, yaw: a }); }
    // the balcony: boards on curved brackets, a chunky rail with turned balusters and flower boxes along it, a door out onto it
    { const A = INN.span * D2R, r0 = inStem(zb) - 6, r1 = inStem(zb) + out, n = 30, P = (a, rr, z) => [Math.cos(a) * rr, Math.sin(a) * rr, z];
      G.surf((u, v) => P(-A + u * 2 * A, r0 + (r1 - r0) * v, zb), 0, 1, n * 3, 0, 1, 1, (u) => { const f = (u * n) % 1; return f < 0.09 ? dark(oakL, 0.55) : Math.floor(u * n) % 2 ? oakL : dark(oakL, 0.9); });
      G.surf((u, v) => P(-A + u * 2 * A, r0 + (r1 - r0) * v, zb - 12), 0, 1, n, 0, 1, 1, dark(oak, 0.8));
      { const pts = []; for (let i = 0; i <= 24; i++) pts.push(P(-A + (i / 24) * 2 * A, r1, zb - 5)); G.tube(pts, 10, oak, { S: 6, M: 34 }); }
      for (let i = 0; i <= 6; i++) { const a = -A + 0.05 + (i / 6) * (2 * A - 0.1); G.tube([P(a, inStem(zb - 110) - 2, zb - 110), P(a, r0 + out * 0.35, zb - 70), P(a, r1 - 14, zb - 12)], 9, oak, { S: 6, M: 8, caps: 'flat' }); G.tube([P(a, r1 - 6, zb - 6), P(a, r1 - 6, zb + 84)], 8, oak, { S: 6, M: 4, caps: 'flat' }); G.blob(...P(a, r1 - 6, zb + 90), 11, 11, 11, oakL, { nu: 8, nv: 5 }); }
      for (const [z, w] of [[zb + 16, 5], [zb + 72, 8]]) { const pts = []; for (let i = 0; i <= 24; i++) pts.push(P(-A + 0.05 + (i / 24) * (2 * A - 0.1), r1 - 6, z)); G.tube(pts, w, z > zb + 40 ? oakL : oak, { S: 6, M: 34 }); }
      for (let i = 0; i < 30; i++) { if (i % 5 === 0) continue; const a = -A + 0.05 + (i / 30) * (2 * A - 0.1); G.lathe([[3, 0], [5.6, 14], [6.4, 24], [3.4, 40], [3, 54]], oakL, 6, P(a, r1 - 6, zb + 17)); }
      for (const s of [-1, 1]) for (const k of [0.22, 0.58]) { const a = s * A * (k + 0.12), b = G.n; G.blob(0, 0, 0, 13, 44, 12, oakL, { e: 8, nu: 8, nv: 5 }); blooms(G, R, 1, 0, 14, 74, 8, 10); for (let j = 0; j < 4; j++) G.tube([[10, -30 + j * 20, 6], [18, -30 + j * 20, -4], [18, -30 + j * 20, -26 - R() * 16]], 2.4, VC.leaf2, { S: 4, M: 4, caps: 'flat' }); G.place(b, { x: Math.cos(a) * (r1 + 12), y: Math.sin(a) * (r1 + 12), z: zb + 58, yaw: a / D2R }); }
      const xd = inStem(zb + 70) + 3; archPane(G, 44, 82, xd + 3, 0x2f6a4a); G.map(G.n - 22, ([x, y, z]) => [x, y, z + zb + 82]); { const pts = [[xd + 3, -50, zb], [xd + 3, -50, zb + 130], [xd + 3, -34, zb + 156], [xd + 3, 0, zb + 166], [xd + 3, 34, zb + 156], [xd + 3, 50, zb + 130], [xd + 3, 50, zb]]; G.tube(pts, 8, oak, { S: 6, M: 20 }); } G.blob(xd + 10, 26, zb + 74, 5, 5, 5, VC.brass, { nu: 6, nv: 4 }); }
    // the cap: a deep dome with a curled lip, gills, spots, and two dormers like half-shut eyes
    const z0 = h - 24, prof = [[CR * 0.92, z0 - 26], [CR, z0 + 4], [CR * 0.985, z0 + CH * 0.2], [CR * 0.9, z0 + CH * 0.46], [CR * 0.7, z0 + CH * 0.75], [CR * 0.4, z0 + CH * 0.94], [0, z0 + CH]];
    G.lathe(prof, ORG, 40); G.lathe([[r * 0.95, z0 + 8], [CR * 0.6, z0 - 4], [CR * 0.9, z0 - 24]], dark(0xe8c89a, 0.72), 40);
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; G.tube([[Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, z0 + 2], [Math.cos(a) * CR * 0.9, Math.sin(a) * CR * 0.9, z0 - 24]], 4, dark(0xe8c89a, 0.55), { S: 3, M: 2, caps: false }); }
    const onCap = (a, k) => { const s = Math.sin(k * Math.PI / 2), c = Math.cos(k * Math.PI / 2); return [Math.cos(a) * CR * Math.pow(s, 0.94), Math.sin(a) * CR * Math.pow(s, 0.94), z0 + CH * Math.pow(c, 0.9)]; };
    for (let i = 0; i < 22; i++) { const a = i * 2.4 + R() * 0.5, k = 0.16 + R() * 0.72; if (k > 0.5 && k < 0.95 && Math.abs(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) - 0.62) < 0.34) continue; const s = 26 + R() * 26, p = onCap(a, k), b = G.n; G.blob(0, 0, 0, s, s * 0.88, s * 0.22, VC.spot, { nu: 12, nv: 5 }); G.place(b, { x: p[0], y: p[1], z: p[2] + 2, yaw: a / D2R, pitch: k * 74 }); }
    for (const s of [-1, 1]) { const a = s * 0.62, [x, y, z] = onCap(a, 0.66), b = G.n; G.blob(-44, 0, 26, 66, 62, 52, ORG, { nu: 18, nv: 10 }); G.blob(14, 0, 26, 10, 52, 43, 0xf4e6c6, { nu: 18, nv: 8 }); { const k = G.n; roundWin(G, 27, oak); standUp(G, k, { x: 23, z: 26 }); } G.blob(26, 0, -10, 12, 36, 6, VC.stone, { e: 6, nu: 8, nv: 4 }); G.place(b, { x: x * 0.98, y: y * 0.98, z: z - 6, yaw: a / D2R }); }
    { const [cx, cy] = INN.chim, zc = z0 + CH * 0.72; for (let i = 0; i < 9; i++) G.blob(cx + Math.sin(i * 1.1) * 4 - i * 1.5, cy + i * 2, zc + i * 27, 40 - i * 1.2, 40 - i * 1.2, 17, mix(VC.stone, VC.stoneD, R()), { e: 3.4, nu: 10, nv: 5 }); G.lathe([[40, 0], [44, 8], [42, 18], [28, 20]], VC.stoneD, 12, [cx - 12, cy + 18, zc + 234]); for (const s of [-1, 1]) G.lathe([[12, 0], [14, 24], [16, 26], [15, 32], [11, 32]], 0xb8643a, 10, [cx - 12 + s * 15, cy + 18, zc + 252]); }
    // ivy up one side of the door to the balcony
    for (let c = 0; c < 3; c++) { const A = (t) => (-27 - c * 5 - 5 * Math.sin(t * 5 + c * 2) - t * 6) * D2R, P = (t, o) => { const z = 40 + t * (zb - 90 - c * 40), rr = inStem(z) + o; return [Math.cos(A(t)) * rr, Math.sin(A(t)) * rr, z]; }; const pts = []; for (let i = 0; i <= 10; i++) pts.push(P(i / 10, 9)); G.tube(pts, 2.8, 0x5a4a2a, { S: 4, M: 12, caps: 'flat' }); for (let i = 1; i < 22; i++) { const t = i / 22, p = P(t, 11), b = G.n; G.blob(0, 0, 0, 3, 9 + R() * 4, 8 + R() * 3, i % 3 ? VC.leaf : VC.leaf3, { e: 1.6, nu: 6, nv: 4 }); G.place(b, { roll: R() * 60 - 30, x: p[0], y: p[1] + (i % 2 ? 1 : -1) * (5 + R() * 9), z: p[2] + R() * 8, yaw: A(t) / D2R }); } }
  })];
}
export function innGlow() {
  return ['vinnglow', shape((G) => { for (const [a, z, w, hh] of INN.wins) { const b = G.n; archPane(G, w, hh, 0, 0xa8642a); G.place(b, { x: Math.cos(a * D2R) * (inStem(z) + 2), y: Math.sin(a * D2R) * (inStem(z) + 2), z, yaw: a }); }
    const { CR, CH, h } = INN, z0 = h - 24; for (const s of [-1, 1]) { const a = s * 0.62, k = 0.66, sn = Math.pow(Math.sin(k * Math.PI / 2), 0.94), x = Math.cos(a) * CR * sn, y = Math.sin(a) * CR * sn, z = z0 + CH * Math.pow(Math.cos(k * Math.PI / 2), 0.9), b = G.n; G.lathe([[27, 0], [0, 0.5]], 0xa8642a, 14, [0, 0, 0], [1, 1], true); standUp(G, b, { x: 24.6, z: 26 }); G.place(b, { x: x * 0.98, y: y * 0.98, z: z - 6, yaw: a / D2R }); } })];
}
// ---- the inn's sign: a carved tankard, foam over its rim, hung from an iron scroll; its flat to +-X, the arm out along +Y
export function mugSign() {
  return ['vmugsign', shape((G) => {
    const I = VC.iron, wd = 0xb07a48; G.tube([[0, 0, 60], [0, 60, 66], [0, 118, 62], [0, 126, 54], [0, 118, 48]], 4, I, { S: 6 }); G.tube([[0, 0, 10], [0, 26, 40], [0, 60, 62]], 3, I, { S: 5 });
    for (const y of [48, 88]) G.tube([[0, y, 62], [0, y, 34]], 1.8, I, { S: 4, M: 2, caps: 'flat' });
    G.box(0, 68, 32, 6, 30, 3, 0x5a3a22);
    G.lathe([[24, 0], [28, 4], [26, 8], [25, 46], [28, 50], [28, 54], [0, 54]], (k) => (k === 1 || k === 4 ? VC.brass : wd), 14, [0, 68, -26]); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; G.box(Math.cos(a) * 25.6, 68 + Math.sin(a) * 25.6, 2, 0.8, 0.8, 19, dark(wd, 0.6)); }
    G.tube([[0, 92, 12], [0, 112, 10], [0, 112, -12], [0, 92, -16]], 5, wd, { S: 6 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; G.blob(Math.cos(a) * 18, 68 + Math.sin(a) * 18, 30 + (i % 3) * 3, 12, 12, 9, 0xfff6e2, { nu: 8, nv: 5 }); } G.blob(0, 68, 36, 17, 17, 11, 0xfff6e2, { nu: 9, nv: 6 }); G.blob(20, 56, 16, 6, 7, 13, 0xfff6e2, { nu: 7, nv: 5 });
  })];
}

// (NOTES 510) a tankard: eleven staves, two hoops, a handle to the side (along +x, 17.8 from the middle and 9.6 up) and a head of foam
export function tankard(G, x, y, z, turn = 0) {
  const j = G.n, W = [0xa8713e, 0x8e5c2c, 0xb8804a, 0x9a6634]; for (let i = 0; i < 11; i++) { const b = G.n; G.box(0, 0, 0, 1, 2.3, 9.1, W[(i * 7) % 4]); G.place(b, { x: Math.cos((i / 11) * TAU) * 7, y: Math.sin((i / 11) * TAU) * 7, z: 9.3, yaw: (i / 11) * 360 }); }
  for (const h of [3, 14.6]) G.lathe([[7.9, h - 1.5], [8.8, h - 1.1], [8.8, h + 1.1], [7.9, h + 1.5]], 0xc8a24a, 16, [0, 0, 0], [1, 1], true); G.tube([[7, 0, 15], [14, 0, 15.8], [17.6, 0, 13.4], [17.8, 0, 9.4], [17.2, 0, 5.6], [13.8, 0, 3.4], [7, 0, 3.8]], 2, 0x7a4c24, { S: 6 });
  G.blob(0, 0, 18.4, 7, 7, 3.6, 0xf6ead0, { nu: 9, nv: 5 }); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, r = 4.5 + (i % 2) * 0.7, q = 2.9 + (i * 5 % 3) * 0.45; G.blob(Math.cos(a) * r, Math.sin(a) * r, 20.4 + (i % 3) * 0.6, q, q, q * 0.86, 0xfff6e2, { nu: 7, nv: 4 }); } G.blob(0.6, 0.4, 22.6, 3.4, 3.4, 2.7, 0xfffaf0, { nu: 7, nv: 4 });
  { const b = G.n; G.blob(8, 0, 16.4, 1.5, 1.9, 3.4, 0xfff6e2, { nu: 6, nv: 4 }); G.blob(8.2, 0, 13, 1.2, 1.4, 1.7, 0xfff6e2, { nu: 6, nv: 4 }); G.place(b, { yaw: 218 }); }
  G.place(j, { x, y, z, yaw: turn });
}
// ---- a table out of doors: a slab of a toadstool on its stalk, three little toadstools to sit on, and supper on it
export function mushTable(seed = 1) {
  return ['vmushtable|' + (seed % 4), shape((G) => {
    const R = rng(seed * 61 + 7), s4 = seed % 4;
    G.lathe([[34, 0], [26, 8], [17, 34], [22, 64], [40, 72]], 0xf2e4c6, 12); G.lathe([[70, 66], [80, 72], [80, 78], [72, 82], [0, 83]], (k) => (k < 1 ? 0xd8c49a : k < 3 ? 0xb8703a : 0xc98548), 22);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5 + s4, x = Math.cos(a) * 118, y = Math.sin(a) * 118, c = [0xc8392e, 0xd9a02c, 0x4a7a9a, 0x5a8a3a][(i + s4) % 4]; G.lathe([[17, 0], [12, 8], [12, 30], [18, 34]], 0xf2e4c6, 9, [x, y, 0]); G.lathe([[24, 32], [28, 36], [26, 44], [16, 50], [0, 52]], c, 13, [x, y, 0]); for (let j = 0; j < 4; j++) G.blob(x + Math.cos(j * 1.6 + i) * 15, y + Math.sin(j * 1.6 + i) * 15, 48.6, 4, 4, 1.8, VC.spot, { nu: 6, nv: 3 }); }
    const mug = (x, y) => tankard(G, x, y, 83, (x * 7 + y * 3) % 360);
    const n = 2 + (s4 % 2); for (let i = 0; i < n; i++) { const a = i * 2.2 + s4; mug(Math.cos(a) * 50, Math.sin(a) * 50); }
    G.lathe([[19, 0], [21, 2], [0, 2.4]], 0xe8e0cc, 14, [Math.cos(4.4) * 34, Math.sin(4.4) * 34, 83]);
    { const x = Math.cos(4.4) * 34, y = Math.sin(4.4) * 34; if (s4 % 2) { G.lathe([[13, 0], [15, 6], [13, 9], [0, 11]], (k) => (k < 1 ? 0xc89048 : 0xe0a85a), 12, [x, y, 85]); for (let i = 0; i < 6; i++) G.blob(x + Math.cos(i) * 12, y + Math.sin(i) * 12, 94, 3, 3, 2, 0xc07a34, { nu: 5, nv: 3 }); } else { G.blob(x, y, 91, 15, 9, 7, 0xc88840, { nu: 10, nv: 6 }); for (const k of [-6, 0, 6]) G.box(x + k, y, 97.4, 1, 5, 0.7, 0xf0d090); } }
    G.lathe([[8, 0], [9, 3], [8, 18], [7, 20]], 0xb8d4c8, 9, [0, 0, 83]);   // a jar with a candle in it
  })];
}

// ---- a market stall: a counter of boards on two trestles under a rounded striped canopy, crates tipped to show what is in
// them. kind 0 bread and pies, 1 fruit and roots, 2 cheeses, mushrooms and honey, 3 flowers. Its front is +X; 260 wide
export const STALL = { w: 260, d: 120, h: 86, top: 300 };
export function stall(kind = 0, seed = 1) {
  return ['vstall|' + [kind, seed % 3].join('|'), shape((G) => {
    const R = rng(kind * 91 + seed * 7 + 5), { w, d, h, top } = STALL, hw = w / 2, hd = d / 2, C = [[0xd9a02c, 0xf6ead0], [0x5a8a3a, 0xf6ead0], [0xc8542e, 0xf6ead0], [0x3f7f8a, 0xf6ead0]][kind], wd = 0x9a6a3e;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { G.tube([[sx * hd, sy * hw, 0], [sx * (hd + 3), sy * (hw - 2), top * 0.5], [sx * hd, sy * hw, top - 26]], 7, 0x6a4628, { S: 7, M: 6, caps: 'flat' }); G.blob(sx * hd, sy * hw, 5, 11, 11, 6, VC.stoneD, { e: 3, nu: 8, nv: 4 }); }
    // the canopy: a soft barrel vault, front to back, striped, its edges scalloped
    { const n = 7; for (let i = 0; i < n; i++) { const y0 = -hw - 22 + ((w + 44) * i) / n, y1 = y0 + (w + 44) / n, c = C[i % 2], P = (u, v) => { const y = y0 + (y1 - y0) * u, t = v * 2 - 1, sag = 5 * Math.sin(u * Math.PI); return [t * (hd + 46), y, top + 34 * Math.cos(t * Math.PI / 2) - 18 - sag * (1 - t * t) + 8 * Math.cos((y / (hw + 22)) * Math.PI / 2)]; };
        G.surf(P, 0, 1, 3, 0, 1, 10, c); for (const v of [0, 1]) G.surf((u, k) => { const p = P(u, v); return [p[0] + (v ? 1 : -1) * k * 3, p[1], p[2] - k * (20 + 13 * Math.sin(u * Math.PI))]; }, 0, 1, 7, 0, 1, 2, c); } }
    // the counter, a cloth over its front
    for (let i = 0; i < 4; i++) G.box(-hd + 22 + i * 28, 0, h - 3, 13.2, hw - 6, 3, i % 2 ? wd : dark(wd, 0.92)); for (const sy of [-1, 1]) { G.tube([[-hd + 14, sy * (hw - 34), 0], [hd - 18, sy * (hw - 34), h - 6]], 5, 0x6a4628, { S: 5, M: 2, caps: 'flat' }); G.tube([[hd - 18, sy * (hw - 34), 0], [-hd + 14, sy * (hw - 34), h - 6]], 5, 0x6a4628, { S: 5, M: 2, caps: 'flat' }); }
    G.surf((u, v) => { const y = -hw + 8 + u * (w - 16); return [hd - 4 + v * 7 + Math.sin(u * 46) * 2.6 * v, y, h - v * (38 + 9 * Math.abs(Math.sin(u * Math.PI * 5)))]; }, 0, 1, 40, 0, 1, 3, (u, v) => (v > 0.9 ? 0xf6ead0 : mix(C[0], 0x6a4628, 0.12)));
    const box = (x, y, sx, sy, z = h, tip = 16) => { const b = G.n; G.box(0, 0, 3, sx, sy, 2, dark(wd, 0.8)); for (const e of [-1, 1]) { G.box(e * sx, 0, 10, 2, sy + 2, 10, wd); G.box(0, e * sy, 10, sx, 2, 10, dark(wd, 0.92)); } return () => G.place(b, { x, y, z: z + 2, pitch: tip }); };
    const fill = (x, y, sx, sy, n, fn, z, tip) => { const end = box(x, y, sx, sy, z, tip); for (let i = 0; i < n; i++) fn((R() - 0.5) * 2 * (sx - 8), (R() - 0.5) * 2 * (sy - 8), 16 + (i / n) * 9, i); end(); };
    const loaf = (x, y, z, s, c) => { G.blob(x, y, z, 11 * s, 20 * s, 9 * s, c, { e: 2.5, nu: 12, nv: 7 }); for (const k of [-9, 0, 9]) G.box(x, y + k * s, z + 8.4 * s, 6 * s, 1.3 * s, 0.8 * s, 0xf4d8a0); };
    if (kind === 0) { fill(8, -78, 30, 40, 9, (x, y, z, i) => loaf(x, y, z, 0.8 + R() * 0.2, i % 2 ? 0xc88840 : 0xb87434)); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = -18 + j * 40, y = -10 + i * 38; G.lathe([[14, 0], [17, 8], [15, 11], [0, 15]], (k) => (k < 1 ? 0xb8763a : 0xe2ac5e), 14, [x, y, h]); for (let k = 0; k < 8; k++) G.blob(x + Math.cos(k * 0.785) * 15, y + Math.sin(k * 0.785) * 15, h + 10, 3.6, 3.6, 2.6, 0xc88840, { nu: 5, nv: 3 }); G.blob(x, y, h + 14, 4, 4, 2, [0x8a2a3a, 0x5a3a7a][(i + j) % 2], { nu: 6, nv: 3 }); } for (let i = 0; i < 6; i++) { const b = G.n; G.tube([[-30, 0, 0], [0, 0, 5], [30, 0, 0]], 6, i % 2 ? 0xc88840 : 0xd89a4e, { S: 7, M: 7, caps: 'flat' }); G.place(b, { x: 4 + (i % 3) * 12, y: 108, z: h + 7 + Math.floor(i / 3) * 11, yaw: (R() - 0.5) * 16 }); } }
    if (kind === 1) { const ball = (c, r, s2 = 1) => (x, y, z) => { G.blob(x, y, z, r, r, r * s2, typeof c === 'number' ? c : c[Math.floor(R() * c.length)], { nu: 9, nv: 6 }); G.tube([[x, y, z + r * s2 * 0.8], [x + 1, y, z + r * s2 + 4]], 1, 0x5a4a2a, { S: 3, M: 2, caps: 'flat' }); }; fill(6, -84, 30, 32, 14, ball([0xc8322a, 0xd84a34], 10)); fill(6, -16, 30, 30, 14, ball([0x9ac04a, 0xb8cc5a], 10, 1.15)); fill(6, 50, 30, 30, 12, (x, y, z) => { const b = G.n; G.tube([[-20, 0, 0], [20, 0, 0]], (t) => 6.4 * (1 - t * 0.75), 0xe8862a, { S: 7, M: 4, caps: 'flat' }); for (let k = 0; k < 3; k++) G.tube([[-19, 0, 0], [-32 - k * 3, (k - 1) * 6, 6]], 2, VC.leaf2, { S: 4, M: 2, caps: 'flat' }); G.place(b, { x, y, z, yaw: R() * 40 - 20 }); }); fill(6, 106, 30, 20, 7, (x, y, z) => { G.blob(x, y, z, 10, 10, 9, 0x8a4a7a, { nu: 8, nv: 6 }); G.blob(x, y, z - 6, 6, 6, 6, 0xf0e6d8, { nu: 6, nv: 4 }); }); }
    if (kind === 2) { const wheel = (x, y, z, r, hh, c) => { G.lathe([[r, 0], [r + 1.5, hh * 0.5], [r, hh], [0, hh + 0.6]], (k) => (k < 2 ? c : dark(c, 1.1)), 18, [x, y, z]); }; wheel(-10, -90, h, 27, 17, 0xe0a83a); wheel(-10, -90, h + 17, 24, 14, 0xc8542e); wheel(18, -42, h, 21, 15, 0xf0d890); { const k = G.n; G.surf((u, v) => { const a = u * 0.9; return [Math.cos(a) * 24 * v, Math.sin(a) * 24 * v, 14]; }, 0, 1, 6, 0, 1, 1, 0xf6d878); G.surf((u, v) => { const a = u * 0.9; return [Math.cos(a) * 24, Math.sin(a) * 24, v * 14]; }, 0, 1, 6, 0, 1, 1, 0xd89a34); for (const a of [0, 0.9]) G.surf((u, v) => [Math.cos(a) * 24 * u, Math.sin(a) * 24 * u, v * 14], 0, 1, 1, 0, 1, 1, 0xf6d878); G.place(k, { x: -30, y: -34, z: h, yaw: 30 }); }
      fill(6, 34, 28, 30, 12, (x, y, z, i) => { G.lathe([[5, 0], [4, 9], [0, 9]], 0xf6ead0, 7, [x, y, z - 8]); G.lathe([[10, 1], [11, 4], [7, 9], [0, 11]], [0xc8392e, 0xb8864a, 0xd9a86a][i % 3], 9, [x, y, z]); });
      for (let i = 0; i < 8; i++) { const x = -28 + (i % 3) * 22, y = 84 + Math.floor(i / 3) * 18, z = h; G.lathe([[8, 0], [8.6, 3], [8.2, 17], [6.6, 20]], 0xe89a1e, 9, [x, y, z]); G.lathe([[8, 19], [9, 21], [8, 25], [0, 26]], i % 2 ? 0xc8392e : 0xf6ead0, 9, [x, y, z]); } }
    if (kind === 3) { for (let i = 0; i < 9; i++) { const x = -26 + (i % 2) * 44, y = -106 + i * 26, c = BLOOM[(i * 3 + seed) % 5]; G.lathe([[9, 0], [13, 22], [14, 24], [12, 26], [11, 20]], [0xb8643a, 0x4a7a8a, 0xd8c49a][i % 3], 10, [x, y, h]); for (let k = 0; k < 6; k++) { const a = k * 1.05, r = k ? 8 : 0, bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r, z = h + 42 + R() * 14; G.tube([[x, y, h + 20], [bx, by, z]], 1.2, VC.leaf3, { S: 3, M: 2, caps: 'flat' }); G.blob(bx, by, z, 7.4, 7.4, 6, c, { nu: 8, nv: 5 }); G.blob(bx, by, z + 4.6, 2.8, 2.8, 2, 0xf6c43a, { nu: 5, nv: 3 }); } G.blob(x, y, h + 27, 13, 13, 6, VC.leaf2, { nu: 8, nv: 4 }); } }
    // hung along the front pole: strings of onions and herbs, or bunting
    G.tube([[hd, -hw, top - 42], [hd, hw, top - 42]], 4, 0x6a4628, { S: 5, M: 3, caps: 'flat' });
    for (let i = 0; i < 5; i++) { const y = -hw + 42 + i * 44, z = top - 46; if (kind === 3 || kind === 0) { G.tube([[hd, y, z], [hd, y, z - 16]], 1, 0x4a3a2a, { S: 3, M: 1, caps: 'flat' }); G.blob(hd, y, z - 28, 8, 8, 15, i % 2 ? VC.leaf3 : 0xa8b04a, { nu: 7, nv: 5 }); G.blob(hd, y, z - 18, 4, 4, 3, 0xc8a24a, { nu: 5, nv: 3 }); } else for (let k = 0; k < 4; k++) G.blob(hd + (k % 2 ? 4 : -4), y, z - 8 - k * 9, 7, 7, 6, kind === 1 ? 0xd89a4a : 0xf2e8d8, { nu: 7, nv: 5 }); }
    // under and beside: a sack, a basket
    G.blob(-14, -hw + 40, 20, 24, 22, 24, 0xc8b48a, { e: 2.6, nu: 10, nv: 7 }); G.lathe([[20, 0], [26, 20], [28, 24], [24, 24], [20, 6]], 0xb8874a, 12, [6, hw - 44, 0]); for (let i = 0; i < 6; i++) G.blob(6 + Math.cos(i) * 13, hw - 44 + Math.sin(i) * 13, 24, 9, 9, 8, [0xc88840, 0xc8322a, 0xf0d890, 0xf08aa8][kind], { nu: 7, nv: 5 });
  })];
}

// ---- the bridge: a stone hump over the brook, along Y. Three shallow arches under it, a parapet of rounded stones each
// side that swells out at the ends, cobbles over the top. bridgeZ: the height of its road (the map gives it bodies from this)
export const BR = { L: 460, w: 200, top: 112 };
export const bridgeZ = (y) => { const t = Math.min(1, Math.abs(y) / BR.L); return BR.top * (0.5 + 0.5 * Math.cos(t * Math.PI)); };
export function stoneBridge() {
  return ['vbridge2', shape((G) => {
    const R = rng(77), { L, w } = BR, S1 = 0xa89e8c, S2 = 0x8a8172, tones = [0xb0a694, 0x9c9282, 0xa89c88, 0x8e8474, 0xb8ac98], half = (y) => w + 46 * Math.pow(Math.abs(y) / L, 3);
    // the road: grout, and rows of cobbles across it
    G.surf((u, v) => { const y = -L + 2 * L * u; return [(v * 2 - 1) * half(y), y, bridgeZ(y) + 1]; }, 0, 1, 40, 0, 1, 1, 0x57503f);
    for (let y = -L + 6, k = 0; y < L - 30; y += 36, k++) { const hw = half(y + 18) - 22, n = Math.round((hw * 2) / 46), sw = (hw * 2) / n; for (let i = 0; i < n; i++) { const x0 = -hw + i * sw + (k % 2 ? sw * 0.25 : -sw * 0.25) + 2, x1 = Math.min(hw + 10, x0 + sw - 4), c = R() < 0.1 ? mix(tones[i % 5], VC.moss, 0.5) : tones[Math.floor(R() * 5)], hh = 3 + R() * 1.6; G.surf((u, v) => { const x = Math.max(-hw - 10, x0) + (x1 - Math.max(-hw - 10, x0)) * u, yy = y + 33 * v, e = (1 - (2 * u - 1) ** 4) * (1 - (2 * v - 1) ** 4); return [x, yy, bridgeZ(yy) + 1.4 + hh * e]; }, 0, 1, 4, 0, 1, 3, c); } }
    // the sides: walls down into the water with three arches in them, a ring of stones round each
    const AR = [[0, 92, 74], [-196, 70, 40], [196, 70, 40]], hole = (y) => { let z = -30; for (const [c, r, h] of AR) { const t = (y - c) / r; if (Math.abs(t) < 1) z = Math.max(z, h * Math.sqrt(1 - t * t)); } return z; };
    for (const s of [-1, 1]) {
      G.surf((u, v) => { const y = -L + 2 * L * u, z0 = hole(y), z1 = bridgeZ(y) + 4; return [s * (half(y) + 8), y, z0 + (Math.max(z0, z1) - z0) * v]; }, 0, 1, 120, 0, 1, 3, (u, v) => { const n = Math.floor(u * 46 + (Math.floor(v * 3) % 2) * 0.5); return mix(S1, S2, ((n * 37 + Math.floor(v * 3) * 17) % 10) / 10); });
      for (const [c, r, h] of AR) { const n = Math.round(r / 8); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI, b = G.n; G.blob(0, 0, 0, 13, 11, 14, mix(0xc0b6a2, S2, R() * 0.7), { e: 3.4, nu: 7, nv: 5 }); G.place(b, { roll: 90 - a / D2R, x: s * (half(c) + 9), y: c + Math.cos(a) * (r + 6), z: Math.sin(a) * (h + 8) }); } }
      for (const c of [-98, 98]) { G.blob(s * (w + 22), c, 18, 34, 22, 40, S2, { e: 3, nu: 10, nv: 6 }); G.blob(s * (w + 24), c, 44, 26, 18, 14, mix(S2, VC.moss, 0.5), { nu: 9, nv: 5 }); }
      // the parapet: two courses of round stones and a coping
      for (let y = -L, k = 0; y < L; y += 37, k++) for (let j = 0; j < 2; j++) { const yy = y + (j ? 18 : 0), z = bridgeZ(yy) + 14 + j * 25, c = R() < 0.18 ? mix(S1, VC.moss, 0.55) : mix(0xb4aa98, S2, R()); G.blob(s * (half(yy) - 1), yy + 9, z, 15, 20 + R() * 3, 15, c, { e: 2.8, nu: 8, nv: 6 }); }
      { const pts = []; for (let i = 0; i <= 24; i++) { const y = -L - 6 + (2 * L + 12) * (i / 24); pts.push([s * (half(y) - 1), y, bridgeZ(y) + 62]); } G.tube(pts, 13, (t) => (Math.floor(t * 34) % 2 ? 0xc0b6a4 : 0xaaa08e), { S: 7, M: 68, flat: () => [0.7, 1.35] }); }
      for (const e of [-1, 1]) { G.lathe([[34, 0], [36, 14], [29, 22], [28, 88], [36, 96], [36, 106], [22, 116], [0, 118]], (k) => (k === 0 || k > 3 ? 0xb8ae9c : S1), 10, [s * (half(L) - 1), e * L, 0]); G.blob(s * (half(L) - 6), e * L - e * 10, 110, 20, 18, 9, VC.moss, { nu: 8, nv: 4 }); }
      for (let i = 0; i < 7; i++) { const y = -380 + i * 126 + R() * 40; G.blob(s * (half(y) + 6), y, bridgeZ(y) + 52 - R() * 30, 10, 20 + R() * 12, 9, i % 2 ? VC.moss : VC.leaf2, { nu: 8, nv: 4 }); if (i % 2) for (let j = 0; j < 3; j++) G.blob(s * (half(y) + 12), y + (j - 1) * 13, bridgeZ(y) + 52, 5, 5, 4.4, BLOOM[(i + j) % 5], { nu: 6, nv: 4 }); }
    }
  })];
}

// ---- a cobbled lane: rows of low round stones laid across the way, uneven at the edges, grass between the outer ones.
// pts in the shape's own frame; w its width
export function cobbleLane(pts, w = 300, seed = 1) {
  return ['vlane|' + pts.flat().map(Math.round).join(',') + '|' + Math.round(w) + '|' + seed, shape((G) => {
    const R = rng(seed * 53 + Math.round(w)), tones = [0xa49d90, 0x9a9284, 0xb0a898, 0x8e877a, 0xa8a090, 0x988e80], S = [];
    for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 37)); for (let i = 0; i < n; i++) S.push([x0 + (x1 - x0) * (i / n), y0 + (y1 - y0) * (i / n), (x1 - x0) / L, (y1 - y0) / L]); }
    const P = pts[pts.length - 1], Z = S[S.length - 1]; S.push([P[0], P[1], Z[2], Z[3]]);
    for (let i = 0; i < S.length; i++) { const a = S[Math.max(0, i - 2)], b = S[Math.min(S.length - 1, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; S[i][4] = (b[0] - a[0]) / L; S[i][5] = (b[1] - a[1]) / L; }   // bends eased
    G.surf((u, v) => { const i = Math.min(S.length - 1, Math.round(u * (S.length - 1))), q2 = S[i], hw = w * (0.43 + 0.03 * Math.sin(i * 0.9)), e = (v * 2 - 1) * hw; return [q2[0] - q2[5] * e, q2[1] + q2[4] * e, 0.2]; }, 0, 1, S.length - 1, 0, 1, 1, 0x5a5444);
    for (let i = 0; i < S.length - 1; i++) { const A = S[i], B = S[i + 1], hw = w * (0.47 + 0.05 * wob(i * 0.8, seed)), n = Math.round((hw * 2) / 42), sw = (hw * 2) / n;
      for (let j = 0; j < n; j++) { const edge = j === 0 || j === n - 1; if (edge && R() < 0.3) continue; const e0 = -hw + j * sw + (i % 2 ? sw * 0.24 : -sw * 0.24) + 2 + (edge ? R() * 8 : 0), e1 = e0 + sw - 4 - (edge ? R() * 8 : 0), c = R() < (edge ? 0.35 : 0.08) ? mix(tones[j % 6], VC.moss, 0.5) : tones[Math.floor(R() * 6)], hh = 1.9 + R() * 1.6;
        G.surf((u, v) => { const e = e0 + (e1 - e0) * u, t = 0.05 + v * 0.9, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, nx = -(A[5] + (B[5] - A[5]) * t), ny = A[4] + (B[4] - A[4]) * t, k = (1 - (2 * u - 1) ** 4) * (1 - (2 * v - 1) ** 4); return [x + nx * e, y + ny * e, 0.5 + hh * k]; }, 0, 1, 3, 0, 1, 3, c); } }
  })];
}

// ---- a low wall of field stones along X, knee high to a gnome, thyme and flowers in its top. Soft at the ends
export function lowWall(len = 300, seed = 1, h = 54) {
  len = q(len, 20);
  return ['vlowwall|' + [len, seed % 4, h].join('|'), shape((G) => {
    const R = rng(seed * 41 + len), hl = len / 2; for (let j = 0; j < 3; j++) { const n = Math.round(len / 36), off = j % 2 ? 18 : 0; for (let i = 0; i < n; i++) { const x = -hl + 18 + i * (len / n) + off; if (x > hl - 8) continue; const c = R() < 0.2 ? mix(VC.stone, VC.moss, 0.55) : mix(0xb4aa98, VC.stoneD, R()); G.blob(x + (R() - 0.5) * 4, (R() - 0.5) * 5, h * (0.17 + j * 0.31), 19 + R() * 3, 17 - j * 1.6, h * 0.19, c, { e: 2.8, nu: 8, nv: 6 }); } }
    for (let i = 0; i < len / 60; i++) { const x = (R() - 0.5) * (len - 30); G.blob(x, 0, h + 1, 17 + R() * 9, 12, 6, i % 2 ? VC.moss : VC.leaf2, { nu: 8, nv: 4 }); if (R() < 0.6) { const c = BLOOM[Math.floor(R() * 5)]; for (let k = 0; k < 4; k++) G.blob(x + (R() - 0.5) * 26, (R() - 0.5) * 14, h + 7 + R() * 4, 4.4, 4.4, 3.8, c, { nu: 6, nv: 4 }); } }
  })];
}
// ---- a bower of roses over a lane, along Y: two hoops of bent willow, laths between, roses all the way over
export function bower(w = 260, h = 330, col = 0xf08aa8) {
  return ['vbower|' + [w, h, hx(col)].join('|'), shape((G) => {
    const R = rng(w + h), P = (t, dx) => { const a = Math.PI * t; return [dx, Math.cos(a) * w / 2, Math.pow(Math.sin(a), 0.62) * h]; };
    for (const dx of [-34, 34]) { const pts = []; for (let i = 0; i <= 16; i++) pts.push(P(i / 16, dx)); G.tube(pts, 6, 0x7a5a3a, { S: 6, M: 28 }); } for (let i = 1; i < 14; i++) { const t = i / 14, a = P(t, -34), b = P(t, 34); G.tube([a, b], 3, 0x8a6a46, { S: 4, M: 1, caps: 'flat' }); }
    for (let i = 0; i < 120; i++) { const t = 0.015 + (i / 120) * 0.97, dx = (R() - 0.5) * 88, p = P(t, dx), s = 9 + R() * 6, o = (R() - 0.35) * 16, a = Math.PI * t; G.blob(p[0], p[1] + Math.cos(a) * o, p[2] + Math.sin(a) * o, s * 1.1, s, s * 0.7, [VC.leaf, VC.leaf2, VC.leaf3][i % 3], { nu: 6, nv: 4 }); if (i % 2) { const e = R() < 0.5 ? -1 : 1, k = G.n, c = R() < 0.25 ? 0xffffff : col; G.blob(0, 0, 0, 5, 8.6, 8.6, c, { nu: 7, nv: 4 }); G.blob(4, 0, 0, 3, 4.6, 4.6, dark(c, 0.82), { nu: 6, nv: 3 }); G.place(k, { x: p[0] * 0.4 + e * 42, y: p[1] + Math.cos(a) * (R() - 0.4) * 20, z: p[2] + Math.sin(a) * (R() - 0.4) * 20, yaw: e < 0 ? 180 : 0 }); } }
  })];
}
// ---- glowing toadstool lamps for the lanes: a stalk, a lit cap (drawn apart), two small ones at its foot
export function capLamp() { return ['vcaplamp', shape((G) => { for (const [x, y, s] of [[0, 0, 1], [26, 12, 0.5], [-14, 24, 0.38]]) { G.tube([[x, y, -4], [x + 3 * s, y, 40 * s], [x, y, 84 * s]], (t) => (10 - 4 * t) * s, 0xf2e4c6, { S: 8, M: 6, caps: 'flat' }); G.lathe([[14 * s, 66 * s], [17 * s, 62 * s], [10 * s, 72 * s]], 0xe2cfa8, 10, [x, y, 0], [1, 1], true); } })]; }
export function capLampGlow() { return ['vcaplampg', shape((G) => { for (const [x, y, s] of [[0, 0, 1], [26, 12, 0.5], [-14, 24, 0.38]]) G.lathe([[34 * s, 78 * s], [37 * s, 84 * s], [33 * s, 97 * s], [19 * s, 109 * s], [0, 113 * s]], (k) => (k ? 0xa04a16 : 0x6a2c0c), 14, [x, y, 0]); })]; }

// ---- the wall behind the Jeweler's counter: a panelled back with three shelves of cut stones on stands, rings on cones and
// chains on velvet busts, and two rows of little drawers under them. Its front is +X, `len` along Y, 290 high
export function jewelWall(len = 520) {
  len = q(len, 20);
  return ['vjewelwall|' + len, shape((G) => {
    const R = rng(88), hl = len / 2, wd = 0x5a3a22, wl = 0x8a5a34, felt = 0x2f5a4a, gem = [0xd83a3a, 0x3f9ae0, 0x4ac07a, 0xf0b030, 0xe87ab0, 0x6ad8d0, 0xf07a30];
    G.box(-8, 0, 150, 5, hl, 140, felt); for (const y of [-hl, hl]) G.box(2, y, 152, 15, 8, 146, wd); G.box(4, 0, 296, 20, hl + 14, 9, wd); G.tube([[10, -hl * 0.6, 306], [10, 0, 330], [10, hl * 0.6, 306]], 7, wd, { S: 6 }); G.blob(12, 0, 330, 12, 15, 15, 0xc8a24a, { nu: 12, nv: 7 });
    const cut = (x, y, z, s, c) => { const b = G.n, n = 6, ring = (r, zz) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; o.push([Math.cos(a) * r, Math.sin(a) * r, zz]); } return o; }, A = ring(s, 0), T = ring(s * 0.55, s * 0.5), tri = (p, k, d, cc) => { const i = G.v(...p, cc); G.v(...k, cc); G.v(...d, cc); G.idx.push(i, i + 1, i + 2); };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, f = i % 2 ? c : dark(c, 0.78); tri(A[i], A[j], [0, 0, -s * 1.05], dark(f, 0.7)); tri(A[i], T[i], A[j], f); tri(A[j], T[i], T[j], mix(f, 0xffffff, 0.25)); tri(T[i], [0, 0, s * 0.5], T[j], mix(c, 0xffffff, 0.45)); } G.place(b, { x, y, z, pitch: 24, yaw: R() * 60 }); };
    for (let k = 0; k < 3; k++) { const z = 112 + k * 60; G.box(8, 0, z, 17, hl - 6, 4, wl); G.box(24.5, 0, z, 1.4, hl - 6, 5.4, wd);
      const n = 9; for (let i = 0; i < n; i++) { const y = -hl + 42 + i * ((len - 84) / (n - 1)), t = (i + k * 2) % 4, c = gem[(i * 3 + k) % 7];
        if (t === 0 || t === 2) { G.lathe([[9, 0], [6, 3], [2.4, 6], [2.4, 13], [6, 17]], 0xc8a24a, 9, [10, y, z + 4]); cut(10, y, z + 32, 12, c); }
        else if (t === 1) { G.lathe([[10, 0], [8, 4], [3, 32], [0, 34]], 0xf0e4c8, 10, [10, y, z + 4]); G.lathe([[7.2, -2.4], [9.4, 0], [7.2, 2.4]], 0xe0b040, 12, [10, y, z + 17], [1, 1], true); G.blob(18.6, y, z + 18, 3.6, 4.4, 4.4, c, { nu: 7, nv: 5 }); }
        else { G.lathe([[12, 0], [13, 6], [11, 18], [5, 25], [4, 32], [0, 34]], 0x7a2a3a, 10, [8, y, z + 4], [0.7, 1]); const pts = []; for (let j = 0; j <= 10; j++) { const a = Math.PI * (j / 10); pts.push([16.4, y + Math.cos(a) * 8.6, z + 27 - Math.sin(a) * 13]); } G.tube(pts, 1.4, 0xe0b040, { S: 5 }); G.blob(17.6, y, z + 12, 3, 4.4, 5.4, c, { nu: 8, nv: 5 }); } } }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const w = (len - 24) / 8, y = -hl + 12 + (i + 0.5) * w, z = 34 + r * 40; G.box(8, y, z, 12, w / 2 - 2, 17, (i + r) % 2 ? wl : dark(wl, 0.9)); G.box(20.6, y, z, 0.8, w / 2 - 8, 11, dark(wl, 0.76)); G.blob(23.4, y, z, 3.4, 4.4, 4.4, 0xc8a24a, { nu: 8, nv: 5 }); }
  })];
}
// ---- a little casket standing open, lined with felt, brooches on it
export function jewelBox() {
  return ['vjewelbox', shape((G) => { const w = 0x7a3a22; G.box(0, 0, 9, 22, 34, 9, w); for (const y of [-34, 34]) for (const x of [-22, 22]) G.blob(x, y, 9, 4, 4, 10, 0xc8a24a, { nu: 6, nv: 5 }); G.box(0, 0, 18.4, 19, 31, 0.6, 0x2f5a4a); { const b = G.n; G.box(0, 0, 12, 2, 34, 13, w); G.box(2.4, 0, 12, 0.6, 30, 10, 0x2f5a4a); G.place(b, { x: -22, z: 17, pitch: -14 }); } const c = [0xd83a3a, 0x3f9ae0, 0xf0b030, 0x4ac07a, 0xe87ab0, 0xf07a30]; for (let i = 0; i < 6; i++) { const x = -9 + (i % 2) * 18, y = -20 + Math.floor(i / 2) * 20; G.lathe([[7.6, 0], [8, 2], [6, 4]], 0xe0b040, 10, [x, y, 19]); G.blob(x, y, 23, 5, 5, 3.6, c[i], { nu: 8, nv: 5 }); } })];
}
