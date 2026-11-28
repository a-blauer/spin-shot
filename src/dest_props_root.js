// The Rootgate's pieces: the Rootwall (a straight length of the great wall: its foot battered out, big coursed blocks,
// arrow slits, a string course, corbels under its front parapet, merlons; a breach torn down through it), drum towers
// (a fire in an iron basket on their tops, or a roof of slates), the gate block (its arch, the great doors shut and
// barred from the south, the machicolations), fire pits, cheval de frise, burn pits, the palisade and its gate, the
// wardens' steam fire engine, a timber lean-to, sandbags.
//
// Same rules as dest_props.js: UE frame (z up), [key, build] pairs whose keys carry every number the shape depends on,
// each piece standing on z = 0 and whole (pieces laid touching, so nothing hangs loose). Its front is -Y for the wall
// pieces (the face toward the yard) and +X for the rest unless it says otherwise. A piece with a fire returns
// { main, glow }: draw both at the same place.
import { shapeB as shape, shapeF } from './propkit.js';
import { q, rng } from './dest_props.js';
import { blobTop } from './dest_props_iron.js';

export const RG = {   // the Rootgate's colours: the wall's old dark stone gone sooty, iron, oak, ash, embers, copper
  stone: [0x6e665c, 0x645c52, 0x787064, 0x5c554c], stoneD: 0x403a34, stoneL: 0x8a8276, soot: 0x2e2925, char: 0x1e1a18, charL: 0x34302c,
  ember: 0xff5a1c, flame: 0xffc46a, fire: 0xff8a2a, iron: 0x34302e, ironL: 0x55504c, rust: 0x5a3a2a,
  oak: [0x5a4a3a, 0x4e4032, 0x66543f], oakD: 0x3a2e24, ash: 0x6e6862, ashD: 0x4a4540, ashL: 0x8a847c, bone: 0xcfc6b0, earth: 0x4a4038,
  brass: 0xb08a40, copper: 0xa0603a, copperD: 0x7a4428, sack: [0x8a7a5a, 0x7e6e50, 0x948464], slate: [0x3e3c40, 0x46444a, 0x36343a],
  rock: [0x4e4842, 0x46403a, 0x56504a, 0x3e3934], rockD: 0x2e2a26, rockL: 0x6a645c, scree: [0x5e5850, 0x6a645a, 0x54504a, 0x625c52],
};
const N = (s) => Math.abs(Math.round(s)) || 0;
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const pair = (key, draw) => ({ main: [key, shape((G) => draw(G, null))], glow: [key + '|glow', shape((P) => draw(null, P))] });
const flame = (P, x, y, z, s = 1) => { P.blob(x, y, z + 14 * s, 9 * s, 9 * s, 18 * s, RG.fire, { nu: 7, nv: 5, warp: (a, b, c) => { const t = (c / (18 * s)) * 0.5 + 0.5; return [a * (1.25 - t * 0.95), b * (1.25 - t * 0.95), c]; } }); P.blob(x, y, z + 9 * s, 5 * s, 5 * s, 10 * s, RG.flame, { nu: 6, nv: 4 }); };
// a spoked wheel standing in the XZ plane at (x, y, r): rim, hub, spokes
const wheel = (G, x, y, r, c = RG.oak[0]) => { const b = G.n; G.lathe([[r, -5], [r, 5], [r - 9, 5], [r - 9, -5], [r, -5]], c, 16, [0, 0, 0], [1, 1], true); G.lathe([[r + 1.5, -4], [r + 1.5, 4], [r - 1, 4], [r - 1, -4], [r + 1.5, -4]], RG.iron, 16, [0, 0, 0], [1, 1], true);
  G.lathe([[12, -9], [12, 9], [0, 9]], RG.oakD, 8); G.lathe([[12, -9], [0, -9]], RG.oakD, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; G.tube([[Math.cos(a) * 10, Math.sin(a) * 10, 0], [Math.cos(a) * (r - 7), Math.sin(a) * (r - 7), 0]], 3, c, { S: 4 }); }
  G.place(b, { x, y, z: r, roll: 90 }); };

// ---- a length of the Rootwall along X (len), its front at -Y. WALL.T thick, the wall-walk at WALL.walk, a parapet on
// either side to WALL.par (the front one out on corbels), merlons over them. breach: [s, w0, w1, z0]: torn down through it
// from the top to z0 (w0 wide there, w1 at the top), the edges ragged; nothing over it
export const WALL = { T: 400, walk: 1300, par: 1500, mer: 140 };
export function rootWall(len = 1500, seed = 1, breach = null) {
  len = q(len, 10); seed = N(seed);
  return ['rtgwall|' + [len, seed % 4, breach ? breach.map(Math.round).join(',') : 0].join('|'), shapeF((G) => {
    const { T, walk, par, mer } = WALL, hl = len / 2, co = 100, bl = 280, f = -T / 2;
    const gap = (z) => { if (!breach) return null; const [bs, w0, w1, z0] = breach; if (z < z0) return null; const e = (w0 + (w1 - w0) * Math.min(1, (z - z0) / (par + mer - z0))) / 2; return [bs - e, bs + e]; };
    const out = (a, b, z, j) => { const g = gap(z); if (!g) return false; const jit = Math.sin(j * 2.3 + z * 0.013) * 36, m = (a + b) / 2; return m > g[0] - jit && m < g[1] + jit; };
    // the courses, the foot battered out three steps on the front
    let under = null;
    for (let k = 0, z = 0; z < walk - 1; k++, z += co) { const zt = Math.min(walk, z + co), off = (((k + seed) % 2) * bl) / 2, bat = k < 3 ? (3 - k) * 22 : 0, laid = [];
      for (let s0 = -hl - off; s0 < hl; s0 += bl) { const a = Math.max(-hl, s0), b = Math.min(hl, s0 + bl); if (b - a < 8) continue; const j = k * 7 + Math.round(s0 / bl) + seed * 3;
        if (out(a, b, z + co / 2, j) || (under && !under.some(([ua, ub]) => Math.min(b, ub) - Math.max(a, ua) >= 40))) continue; laid.push([a, b]);
        const c = k === 0 ? RG.stoneD : (j * 5) % 19 === 0 ? RG.soot : k > 8 && (j * 3) % 7 === 0 ? RG.soot : pick(RG.stone, j);
        G.box((a + b) / 2, -bat / 2, (z + zt) / 2, (b - a) / 2 - 0.6, T / 2 + bat / 2, (zt - z) / 2 - 0.5, c); }
      under = laid; }
    // along the front: slits, the string course, corbels and the parapet on them; the back parapet; merlons on both
    // what stands over the torn top course keeps clear of the breach by enough to sit on whole blocks
    const spans = (z, m = 30, from = -hl, to = hl) => { const g = gap(z); if (!g || g[1] < from || g[0] > to) return [[from, to]]; const L = []; if (g[0] - m > from) L.push([from, g[0] - m]); if (g[1] + m < to) L.push([g[1] + m, to]); return L; };
    for (let s = -hl + 380; s < hl - 300; s += 760) for (const zs of [520, 820]) if (!gap(zs + 120) || s < gap(zs + 120)[0] - 60 || s > gap(zs + 120)[1] + 60) { G.box(s, f - 0.4, zs, 9, 1, 70, RG.char); G.box(s, f - 1.2, zs - 74, 18, 1.4, 4, RG.stoneL); }
    for (const [a, b] of spans(1150, 110)) G.box((a + b) / 2, f - 9, 1100, (b - a) / 2, 9, 12, RG.stoneL);
    for (const [a, b] of spans(walk - 50, 110)) for (let s = a + 40; s < b - 30; s += 140) G.box(s, f - 16, walk - 44, 22, 16, 44, RG.stone[1]);
    for (const [a, b] of spans(walk - 50, 110)) { G.box((a + b) / 2, f + 18, (walk + par) / 2, (b - a) / 2, 50, (par - walk) / 2, RG.stone[0]); G.box((a + b) / 2, -f - 40, (walk + par) / 2, (b - a) / 2, 40, (par - walk) / 2, RG.stone[3]); }
    for (const [a, b] of spans(walk - 50, 170)) for (let s = a + 70; s < b - 60; s += 240) { G.box(s, f + 18, par + mer / 2, 60, 50, mer / 2, pick(RG.stone, Math.round(s / 240))); G.box(s + 120 < b - 60 ? s + 120 : s, -f - 40, par + mer / 2, 60, 40, mer / 2, pick(RG.stone, Math.round(s / 240) + 1)); }
  })];
}

// ---- a drum tower: round, of the wall's stone, its foot battered out, slits up it, corbels round under a crenellated
// parapet; on its top (top) a fire in an iron basket ('fire') or a cone of slates ('roof'). r, h to the corbels' top
export function drumTower(r = 320, h = 1700, seed = 1, top = 'fire') {
  r = q(r, 10); h = q(h, 50); seed = N(seed);
  return pair('rtgtower|' + [r, h, seed % 3, top].join('|'), (G, P) => {
    const co = 100, n = Math.max(10, Math.round((2 * Math.PI * r) / 240)), da = (2 * Math.PI) / n, zt = h + 200;
    if (G) {
      G.lathe([[0, 0], [r - 100, 0], [r - 100, h], [0, h]], RG.stoneD, n);
      for (let k = 0, z = 0; z < h - 1; k++, z += co) { const z1 = Math.min(h, z + co), bat = k < 3 ? (3 - k) * 22 : 0, rr = r + bat, L = (Math.PI * rr) / n;
        for (let i = 0; i < n; i++) { const a = (i + (k % 2 ? 0.5 : 0)) * da, j = k * 5 + i + seed, b = G.n, c = k === 0 ? RG.stoneD : (j * 5) % 19 === 0 ? RG.soot : pick(RG.stone, j);
          G.box(0, 0, 0, L + 0.4, 60 + bat / 2, (z1 - z) / 2 - 0.5, c); G.place(b, { x: Math.cos(a) * (rr - 60 - bat / 2), y: Math.sin(a) * (rr - 60 - bat / 2), z: (z + z1) / 2, yaw: (a * 180) / Math.PI + 90 }); } }
      for (const zs of [h * 0.3, h * 0.55, h * 0.8]) for (let i = 0; i < 4; i++) { const a = ((i + 0.5 + (zs > h * 0.5 ? 0.5 : 0)) / 4) * Math.PI * 2, b = G.n; G.box(0.5, 0, 0, 1.2, 9, 70, RG.char); G.place(b, { x: Math.cos(a) * r, y: Math.sin(a) * r, z: zs, yaw: (a * 180) / Math.PI }); }
      for (let i = 0; i < n * 2; i++) { const a = ((i + 0.5) / (n * 2)) * Math.PI * 2, b = G.n; G.box(0, 0, 0, 22, 22, 44, RG.stone[1]); G.place(b, { x: Math.cos(a) * (r + 12), y: Math.sin(a) * (r + 12), z: h - 44, yaw: (a * 180) / Math.PI }); }
      const rp = r + 30, Lp = (Math.PI * rp) / n;
      for (let i = 0; i < n; i++) { const a = (i + 0.5) * da, b = G.n; G.box(0, 0, 0, Lp + 0.4, 40, 100, RG.stone[0]); G.place(b, { x: Math.cos(a) * (rp - 40), y: Math.sin(a) * (rp - 40), z: h + 100, yaw: (a * 180) / Math.PI + 90 }); }
      for (let i = 0; i < n; i += 2) { const a = (i + 0.5) * da, b = G.n; G.box(0, 0, 0, Lp * 0.7, 40, 70, pick(RG.stone, i + seed)); G.place(b, { x: Math.cos(a) * (rp - 40), y: Math.sin(a) * (rp - 40), z: zt + 70, yaw: (a * 180) / Math.PI + 90 }); }
      if (top === 'roof') { G.lathe([[rp + 30, zt], [rp + 24, zt + 14], [rp * 0.5, zt + rp * 0.9], [10, zt + rp * 1.55], [0, zt + rp * 1.6]], (j) => pick(RG.slate, j), n * 2); G.lathe([[8, 0], [8, 70], [16, 84], [0, 104]], RG.iron, 8, [0, 0, zt + rp * 1.58]); }
      else { G.tube([[0, 0, h], [0, 0, h + 170]], 12, RG.iron, { S: 6 }); G.lathe([[60, h + 170], [96, h + 280], [100, h + 284], [92, h + 284], [56, h + 176], [12, h + 176], [12, h + 170]], RG.iron, 12, [0, 0, 0], [1, 1], true);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; G.tube([[Math.cos(a) * 56, Math.sin(a) * 56, h + 172], [Math.cos(a) * 98, Math.sin(a) * 98, h + 282]], 3, RG.iron, { S: 4 }); }
        for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + seed; G.tube([[Math.cos(a) * 50, Math.sin(a) * 50, h + 182], [Math.cos(a + 2.6) * 40, Math.sin(a + 2.6) * 40, h + 214]], 9, i % 2 ? RG.char : RG.charL, { S: 5 }); } }
    }
    if (P && top !== 'roof') { flame(P, 0, 0, h + 190, 3.2); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; flame(P, Math.cos(a) * 40, Math.sin(a) * 40, h + 196, 2); } }
  });
}

// ---- the gate between the gatehouse's towers: a block along X (w long, GATE.D deep, h high) of the wall's stone, the arch
// through it (GATE.A wide, springing at GATE.Z1) ringed with voussoirs on both faces; the great doors shut in it (two
// leaves of oak, iron straps, studs), barred from the south (the front, -Y) with a great beam in iron brackets, chained;
// machicolations out over the arch on the front, the name panel under them; parapets and merlons on top
export const GATE = { D: 640, A: 900, Z1: 800, door: 170 };
export function gateBlock(w = 1100, h = 1800) {
  w = q(w, 10); h = q(h, 50);
  return ['rtggate|' + [w, h].join('|'), shapeF((G) => {
    const { D, A, Z1, door } = GATE, a = A / 2, hl = w / 2, co = 100, bl = 280, f = -D / 2, yd = f + door;
    for (let k = 0, z = 0; z < h - 1; k++, z += co) { const zt = Math.min(h, z + co), off = ((k % 2) * bl) / 2, hw = z < Z1 ? a : z < Z1 + a ? Math.sqrt(a * a - (z - Z1) ** 2) : 0;
      for (const [lo, hi] of hw > 0 ? [[-hl, -hw], [hw, hl]] : [[-hl, hl]]) for (let s0 = lo - off; s0 < hi; s0 += bl) { const x0 = Math.max(lo, s0), x1 = Math.min(hi, s0 + bl); if (x1 - x0 < 8) continue; const j = k * 7 + Math.round(s0 / bl);
        G.box((x0 + x1) / 2, 0, (z + zt) / 2, (x1 - x0) / 2 - 0.6, D / 2, (zt - z) / 2 - 0.5, k === 0 ? RG.stoneD : (j * 5) % 19 === 0 ? RG.soot : pick(RG.stone, j)); } }
    // the voussoirs: wedges round the head, through the block and proud of both faces, the keystone paler
    const n = 11, ring = 120, W = (th, rr, y) => [Math.cos(th) * rr, y, Z1 + Math.sin(th) * rr];
    for (let i = 0; i < n; i++) { const t0 = (i / n) * Math.PI + 0.01, t1 = ((i + 1) / n) * Math.PI - 0.01, c = i === (n - 1) / 2 ? RG.stoneL : pick(RG.stone, i + 2), k = G.n;
      for (const p of [W(t0, a, f - 10), W(t1, a, f - 10), W(t1, a, -f + 10), W(t0, a, -f + 10), W(t0, a + ring, f - 10), W(t1, a + ring, f - 10), W(t1, a + ring, -f + 10), W(t0, a + ring, -f + 10)]) G.v(p[0], p[1], p[2], c);
      for (const [p0, p1, p2, p3] of [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]) G.idx.push(k + p0, k + p1, k + p2, k + p0, k + p2, k + p3); }
    for (const e of [-1, 1]) G.box(e * (a + 60), 0, Z1 - 22, 72, D / 2 + 10, 22, RG.stoneL);
    G.box(0, 0, 2, a, D / 2, 2, RG.stoneD);
    // the doors: planks to the arch's curve, iron straps across them, studs, rings; the bar across them in its brackets, the chain
    for (let x = -a + 30; x < a; x += 60) { const xm = Math.min(a - 2, x), top = Z1 + Math.sqrt(Math.max(0, a * a - (Math.abs(xm) + 28) ** 2)) - 2; G.box(xm, yd + 15, (4 + top) / 2, 29.4, 15, (top - 4) / 2, pick(RG.oak, Math.round(x / 60))); }
    for (const zs of [140, 440, 720]) for (const e of [-1, 1]) { G.box(e * (a / 2), yd - 1.5, zs, a / 2 - 6, 1.5, 12, RG.iron); for (let x = 30; x < a - 20; x += 60) G.box(e * x, yd - 4, zs, 3, 2.5, 3, RG.ironL); }
    G.box(0, yd - 1, 400, 4, 1, 380, RG.iron);
    for (const e of [-1, 1]) { const b = G.n; G.lathe([[14, -2], [14, 2], [10, 2], [10, -2], [14, -2]], RG.iron, 12, [0, 0, 0], [1, 1], true); G.place(b, { x: e * 70, y: yd - 4, z: 330, roll: 90 }); }
    G.box(0, yd - 30, 520, a + 40, 26, 34, RG.oak[2]); for (const e of [-1, 1]) G.box(e * (a - 16), yd - 30, 520, 16, 32, 46, RG.iron);
    { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([-a * 0.7 + a * 1.4 * t, yd - 58, 486 - Math.sin(t * Math.PI) * 120]); } G.tube(pts, 7, RG.ironL, { S: 6 }); const b = G.n; G.box(0, 0, 0, 22, 9, 26, RG.iron); G.place(b, { x: 0, y: yd - 60, z: 360 }); }
    // the machicolations over the arch: corbels, the gallery on them with its openings, the name panel under them
    const zm = Z1 + a + 260;
    for (let x = -a - 120; x <= a + 120; x += (2 * a + 240) / 6) for (let kk = 0; kk < 3; kk++) G.box(x, f - 20 - kk * 22, zm - 70 + kk * 40, 26, 20 + kk * 22, 20, RG.stone[kk]);
    G.box(0, f - 60, zm + 110, a + 150, 30, 100, RG.stone[3]); G.box(0, f - 92, zm + 220, a + 160, 6, 12, RG.stoneL);
    for (let x = -a - 50; x < a + 60; x += (2 * a + 240) / 6) G.box(x + (2 * a + 240) / 12, f - 50, zm + 6, 40, 16, 4, RG.char);
    for (const e of [-1, 1]) for (let x = 60; x < hl; x += 220) { G.box(e * x, f + 30, h + 70, 60, 30, 70, pick(RG.stone, Math.round(x / 220))); G.box(e * x, -f - 30, h + 70, 60, 30, 70, pick(RG.stone, Math.round(x / 220) + 1)); }
  })];
}

// ---- a fire pit: a ring of field stones, ash in it, charred logs fallen in on each other, embers among them (glow)
export function firePit(r = 170, seed = 1) {
  r = q(r, 10); seed = N(seed);
  return pair('rtgpit|' + [r, seed % 3].join('|'), (G, P) => {
    const R = rng(seed * 17 + r), n = Math.max(8, Math.round((2 * Math.PI * r) / 62)), L = [];
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + R() * 0.5, d = r * (0.45 + R() * 0.2); L.push([Math.cos(a) * d, Math.sin(a) * d, Math.cos(a + 2.8) * r * 0.25, Math.sin(a + 2.8) * r * 0.25]); }
    if (G) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = G.n; G.blob(0, 0, 0, 30, 22, 24, pick(RG.stone, i + seed), { nu: 7, nv: 5, warp: (x, y, z) => [x, y, Math.max(-22, z)] }); G.place(b, { x: Math.cos(a) * r, y: Math.sin(a) * r, z: 22, yaw: (a * 180) / Math.PI + 90 }); }
      G.lathe([[0, 9], [r * 0.6, 7], [r - 8, 3], [r - 8, 0], [0, 0]], RG.ashD, 16);
      for (const [x0, y0, x1, y1] of L) G.tube([[x0, y0, 10], [x1, y1, 34]], 9, R() < 0.5 ? RG.char : RG.charL, { S: 5 }); }
    if (P) { for (const [x0, y0, x1, y1] of L) P.blob((x0 + x1) / 2, (y0 + y1) / 2, 14, 16, 16, 5, RG.ember, { nu: 6, nv: 3 }); flame(P, 0, 0, 22, 1.6); flame(P, r * 0.3, r * 0.1, 14, 1.1); }
  });
}

// ---- cheval de frise: a log on crossed pairs of sharpened stakes, len along X, the stakes' points out both ways
export function cheval(len = 600, seed = 1) {
  len = q(len, 20); seed = N(seed);
  return ['rtgcheval|' + [len, seed % 2].join('|'), shape((G) => {
    const hl = len / 2, n = Math.max(2, Math.round(len / 130)), sharp = (t) => (t > 0.82 ? 1 + 7 * (1 - t) / 0.18 : 8);
    G.tube([[-hl, 0, 62], [hl, 0, 62]], 16, seed % 2 ? RG.oak[1] : RG.charL, { S: 6 });
    for (let i = 0; i < n; i++) { const x = -hl + 40 + (i * (len - 80)) / (n - 1), c = (i + seed) % 3 ? RG.oak[i % 3] : RG.char;
      G.tube([[x, -112, 0], [x, 0, 62], [x, 150, 146]], sharp, c, { S: 5 }); G.tube([[x + 3, 112, 0], [x + 3, 0, 62], [x + 3, -150, 146]], sharp, c, { S: 5 }); }
  })];
}

// ---- a burn pit, where the wardens burned what the Rot had taken: a low ring of stones, the ash heaped in it, charred
// timbers, bones in the ash, the last embers (glow). r across
export function burnPit(r = 420, seed = 1) {
  r = q(r, 10); seed = N(seed);
  return pair('rtgburn|' + [r, seed % 3].join('|'), (G, P) => {
    const R = rng(seed * 23 + r), n = Math.max(10, Math.round((2 * Math.PI * r) / 80)), T = [], B = [], E = [];
    for (let i = 0; i < 7; i++) { const a = R() * 6.28, d = R() * r * 0.6; T.push([Math.cos(a) * d, Math.sin(a) * d, R() * 180, 120 + R() * 120]); }
    for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = R() * r * 0.7; B.push([Math.cos(a) * d, Math.sin(a) * d, R() * 180]); }
    for (let i = 0; i < 5; i++) { const a = R() * 6.28, d = R() * r * 0.55, cx0 = Math.cos(a) * d, cy0 = Math.sin(a) * d; for (let k = 0, m = 4 + Math.floor(R() * 4); k < m; k++) { const b = R() * 6.28, e = Math.sqrt(R()) * 34; E.push([cx0 + Math.cos(b) * e, cy0 + Math.sin(b) * e, 5 + R() * 6]); } }
    const AO = { nu: 18, nv: 7, warp: (x, y, z) => [x, y, Math.max(0, z)] }, top = blobTop(0, 0, 0, r * 0.85, r * 0.85, 70, AO), ash = (x, y) => { const z = top(x, y); return z === null || z === undefined ? 0 : z; };
    if (G) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = G.n; G.blob(0, 0, 0, 36, 26, 26, pick(RG.stone, i + seed), { nu: 7, nv: 5, warp: (x, y, z) => [x, y, Math.max(-24, z)] }); G.place(b, { x: Math.cos(a) * r, y: Math.sin(a) * r, z: 24, yaw: (a * 180) / Math.PI + 90 }); }
      G.blob(0, 0, 0, r * 0.85, r * 0.85, 70, (nx, ny, nz) => (nz > 0.6 ? RG.ashL : Math.sin(nx * 7 + ny * 5) > 0.4 ? RG.charL : RG.ash), AO);
      for (const [x, y, yw, L] of T) { const c = Math.cos((yw * Math.PI) / 180), s = Math.sin((yw * Math.PI) / 180), z = ash(x, y); G.tube([[x - (c * L) / 2, y - (s * L) / 2, ash(x - (c * L) / 2, y - (s * L) / 2) + 6], [x + (c * L) / 2, y + (s * L) / 2, ash(x + (c * L) / 2, y + (s * L) / 2) + 6]], 10, RG.char, { S: 5 }); }
      for (const [x, y, yw] of B) { const c = Math.cos((yw * Math.PI) / 180) * 20, s = Math.sin((yw * Math.PI) / 180) * 20, z = ash(x, y); G.tube([[x - c, y - s, ash(x - c, y - s) + 1], [x + c, y + s, ash(x + c, y + s) + 1]], 3, RG.bone, { S: 4 }); } }
    if (P) for (const [x, y, er] of E) { P.blob(x, y, ash(x, y) + 1, er, er * 0.8, er * 0.6, RG.ember, { nu: 5, nv: 3 }); }   // the coals still alight in clusters
  });
}

// ---- the outer palisade: sharpened logs side by side along X (len), two rails behind them (+Y); some burnt black. Its
// gate: two great posts and a beam over them (w between the posts), the two leaves swung right back inward (+Y) and
// resting flat against the palisade either side, their rails and braces to it (GATE_LEAF: how far out from the line)
export const PAL = { h: 420 }, OGATE = { leaf: 502, off: 56 };
export function palisade(len = 1200, seed = 1) {
  len = q(len, 20); seed = N(seed);
  return ['rtgpal|' + [len, seed % 3].join('|'), shape((G) => {
    const R = rng(seed * 29 + len), hl = len / 2;
    for (let x = -hl + 24; x < hl - 10; x += 47) { const r = 22 + R() * 4, h = PAL.h - 30 + R() * 50, burnt = R() < 0.22, c = burnt ? RG.char : pick(RG.oak, Math.round(x)); G.lathe([[r, 0], [r, h], [r * 0.5, h + 22], [0, h + 34]], (j) => (j === 0 && burnt ? RG.char : c), 7, [x, 0, 0]); }
    for (const z of [110, 300]) G.box(0, 30, z, hl - 20, 9, 12, RG.oak[2]);
  })];
}
export function outerGate(w = 900) {
  w = q(w, 20);
  return ['rtgogate|' + w, shape((G) => {
    const a = w / 2;
    for (const e of [-1, 1]) G.lathe([[44, 0], [44, 560], [30, 584], [0, 590]], RG.oak[1], 10, [e * (a + 44), 0, 0]);
    G.tube([[-a - 90, 0, 540], [a + 90, 0, 540]], 22, RG.oak[0], { S: 6 });
    for (const e of [-1, 1]) { const b = G.n, L = OGATE.leaf, sd = e;   // built east from its hinge, its rails on the side toward the palisade
      for (let x = 10; x < L - 30; x += 44) G.box(x + 20, 0, 210, 20, 6, 190, pick(RG.oak, Math.round(x / 44))); for (const z of [80, 330]) G.box(L / 2 + 5, -9 * sd, z, L / 2 - 5, 4, 12, RG.oakD); G.tube([[16, -9 * sd, 80], [L - 10, -9 * sd, 330]], 6, RG.oakD, { S: 4 });
      G.place(b, { x: e * (a - 4), y: OGATE.off, yaw: e > 0 ? 0 : 180 }); }
  })];
}

// ---- the wardens' steam fire engine, along X (its front +X): the carriage on four wheels, the copper boiler upright at
// its back with brass bands, its dome and its stack; the pump's two cylinders over the front axle and the beam on them;
// the hose on its reel; the shafts out in front
export function fireEngine(seed = 1) {
  seed = N(seed);
  return ['rtgengine|' + (seed % 2), shape((G) => {
    for (const [x, r] of [[-130, 70], [150, 58]]) for (const e of [-1, 1]) wheel(G, x, e * 116, r);
    for (const [x, r] of [[-130, 70], [150, 58]]) G.tube([[x, -126, r], [x, 126, r]], 6, RG.iron, { S: 5 });
    for (const e of [-1, 1]) G.box(10, e * 90, 96, 230, 8, 10, RG.oak[1]); for (const x of [-200, -40, 120, 230]) G.box(x, 0, 96, 9, 98, 9, RG.oakD); G.box(10, 0, 108, 230, 96, 3, RG.oak[2]);
    for (const [x, r] of [[-130, 70], [150, 58]]) for (const e of [-1, 1]) G.box(x, e * 90, (r + 87) / 2, 12, 7, (87 - r) / 2 + 1, RG.iron);   // the bolsters: the frame down on its axles
    G.lathe([[60, 0], [62, 10], [60, 220], [46, 244], [30, 256], [0, 262]], RG.copper, 16, [-130, 0, 110]); for (const z of [150, 250]) G.lathe([[63, 0], [63, 10], [61, 10]], RG.brass, 16, [-130, 0, z]);
    G.lathe([[24, 0], [24, 30], [12, 44], [0, 48]], RG.brass, 12, [-130, 0, 366]); G.tube([[-130, 0, 380], [-130, 0, 470]], 12, RG.iron, { S: 8 }); G.lathe([[13, 0], [22, 24], [22, 30], [12, 30]], RG.iron, 10, [-130, 0, 468]);
    for (const e of [-1, 1]) { G.lathe([[20, 0], [20, 120], [24, 124], [24, 132], [0, 132]], RG.brass, 12, [80, e * 40, 110]); G.tube([[80, e * 40, 242], [80, e * 40, 268]], 4, RG.iron, { S: 4 }); }
    G.tube([[20, 0, 270], [150, 0, 270]], 7, RG.oak[0], { S: 5 }); G.tube([[80, -40, 268], [80, 40, 268]], 5, RG.iron, { S: 4 }); G.tube([[30, 0, 112], [30, 0, 270]], 6, RG.iron, { S: 4 });
    { const b = G.n; G.lathe([[34, -60], [34, 60], [0, 60]], RG.charL, 14); G.lathe([[34, -60], [0, -60]], RG.charL, 14); for (const y of [-64, 64]) G.lathe([[46, -3], [46, 3], [0, 3]], RG.oak[0], 14, [0, 0, y]); G.place(b, { x: 200, z: 160, roll: 90 }); }
    for (const e of [-1, 1]) G.box(200, e * 64, 128, 10, 4, 20, RG.oakD);
    for (const e of [-1, 1]) G.tube([[236, e * 70, 98], [470, e * 54, 60]], 6, RG.oak[2], { S: 5 }); G.tube([[440, -56, 64], [440, 56, 64]], 4, RG.oak[2], { S: 4 });
  })];
}

// ---- a lean-to of timber: posts front and back, rafters, a roof of planks falling to the back, the back boarded; burnt:
// the roof half gone and the rest charred, the boards black. w along X, d deep (its open front -Y), h at the front
export function leanTo(w = 1400, d = 700, h = 460, burnt = 1, seed = 1) {
  w = q(w, 20); d = q(d, 20); seed = N(seed);
  return ['rtglean|' + [w, d, h, burnt, seed % 2].join('|'), shape((G) => {
    const R = rng(seed * 31 + w), hw = w / 2, hd = d / 2, hb = h - 110, zt = (y) => h + ((hb - h) * (y + hd)) / d, n = Math.max(2, Math.round(w / 460));
    for (let i = 0; i <= n; i++) { const x = -hw + 20 + (i * (w - 40)) / n; for (const y of [-hd + 20, hd - 20]) G.box(x, y, zt(y) / 2, 12, 12, zt(y) / 2, burnt && i % 2 ? RG.char : RG.oak[1]); G.tube([[x, -hd - 30, zt(-hd - 30) + 14], [x, hd + 10, zt(hd + 10) + 14]], 8, RG.oakD, { S: 4 }); }
    for (const y of [-hd + 20, hd - 20]) G.box(0, y, zt(y) + 2, hw, 12, 10, RG.oak[0]);
    for (const y of [-hd + 20, 0, hd - 20]) G.box(0, y, zt(y) + 16, hw, 7, 6, burnt ? RG.charL : RG.oakD);
    for (let x = -hw + 30; x < hw; x += 60) { if (burnt && R() < 0.45) continue; const c = burnt && R() < 0.6 ? RG.charL : pick(RG.oak, Math.round(x / 60)), b = G.n; G.box(0, 0, 0, 29, hd + 40, 2.5, c); G.place(b, { x, y: -10, z: (zt(-hd - 30) + zt(hd + 10)) / 2 + 25, roll: (Math.atan2(hb - h, d) * 180) / Math.PI }); }
    for (let x = -hw + 30; x < hw - 10; x += 60) { const top = zt(hd - 20) - 6; G.box(x, hd - 6, top / 2, 29, 3, top / 2, burnt ? (R() < 0.5 ? RG.char : RG.charL) : pick(RG.oak, Math.round(x / 60))); }
  })];
}

// ---- sandbags: sacks of earth laid in courses along X (len), each course on the one under it, n courses
export function sandbags(len = 600, n = 3, seed = 1) {
  len = q(len, 20); seed = N(seed);
  return ['rtgsand|' + [len, n, seed % 3].join('|'), shape((G) => {
    const hl = len / 2;
    for (let k = 0; k < n; k++) { const z = 15 + k * 27, off = k % 2 ? 31 : 0, w = len - k * 40;
      for (let x = -w / 2 + 31 + off; x <= w / 2 - 30; x += 62) G.blob(x, (k % 2) * 3, z, 32, 26, 17, pick(RG.sack, k * 3 + Math.round(x / 62) + seed), { nu: 9, nv: 5, warp: (a, b, c) => [a, b, Math.max(-15, c)] }); }
  })];
}

// ---- the breach's spill: a heap of the wall's stone fallen out of it, blocks tumbled on it (each bedded in the heap's
// own facets) and off its edge. r across (Y the short way), heapH(r) high
export const heapH = (r) => r * 0.42;
export function wallHeap(r = 560, seed = 1) {
  r = q(r, 10); seed = N(seed);
  return ['rtgheap|' + [r, seed % 4].join('|'), shapeF((G) => {
    const R = rng(seed * 29 + r), h = heapH(r), wob = (u, v) => Math.sin(u * 1.7 + seed) * 0.6 + Math.sin(v * 2.3 - seed) * 0.4;
    const O = { e: 2.2, nu: 24, nv: 9, warp: (x, y, z) => { const kk = 1 + 0.1 * wob(x * 0.02, y * 0.02); return [x * kk, y * kk, Math.max(-4, z)]; } };
    G.blob(0, 0, 0, r, r * 0.7, h, (nx, ny, nz) => (nz > 0.55 ? RG.stone[2] : pick([RG.stone[0], RG.soot, RG.stone[3], RG.stone[1]], Math.round(nx * 3 + ny * 5 + 9))), O);
    const top = blobTop(0, 0, 0, r, r * 0.7, h, O);
    for (let i = 0, nb = Math.round(10 + r / 30); i < nb; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 0.74, x = Math.cos(a) * d * r, y = Math.sin(a) * d * r * 0.7, z = top(x, y), sx = 40 + R() * 50, sy = 30 + R() * 40, sz = 24 + R() * 26;
      if (z === null || z === undefined) continue; const b = G.n; G.box(0, 0, 0, sx, sy, sz, pick(RG.stone, i)); G.place(b, { x, y, z: z + sz * 0.35, yaw: R() * 180, pitch: (R() - 0.5) * 26, roll: (R() - 0.5) * 26 }); }
    for (let i = 0, nb = Math.round(4 + r / 90); i < nb; i++) { const a = R() * 6.28, d = 1.06 + R() * 0.2, sx = 30 + R() * 40, sy = 24 + R() * 30, sz = 16 + R() * 18, b = G.n; G.box(0, 0, sz - 4, sx, sy, sz, pick(RG.stone, i + 3)); G.place(b, { x: Math.cos(a) * d * r, y: Math.sin(a) * d * r * 0.7, yaw: R() * 180 }); }
  })];
}

// ---- a rockfall across a pass: a long heap of the valley's rock come down from both sides (w along X, d deep, h high),
// its slopes falling away to a toe that runs out into the ground; boulders bedded in it (each sunk below the heap
// wherever it sits, so none rests on a point) and a few at its south foot. rockfallTop gives its height over a point.
// half: 1 its north half (y >= 0), -1 its south (two pieces, so each lies where it is seen)
const rfOut = (a, seed) => 1 + 0.05 * Math.sin(3 * a + seed) + 0.025 * Math.sin(7 * a - seed);
export const rockfallEdge = (w, d, seed = 1) => (a) => { const o = rfOut(a, N(seed)); return [(Math.cos(a) * w * o) / 2, (Math.sin(a) * d * o) / 2]; };
export const rockfallTop = (w, d, h, seed = 1) => (x, y) => { const rx = w / 2, ry = d / 2, a = Math.atan2(y / ry, x / rx), dd = Math.hypot(x / rx, y / ry) / rfOut(a, N(seed)); return dd >= 1 ? 0 : h * (1 - dd ** 1.8) ** 1.6; };
export function rockfall(w = 3000, d = 1400, h = 600, seed = 1, half = 1) {
  w = q(w, 20); d = q(d, 20); h = q(h, 10); seed = N(seed);
  return ['rtgfall|' + [w, d, h, seed % 3, half].join('|'), shapeF((G) => {
    const R = rng(seed * 41 + w), rx = w / 2, ry = d / 2, hs = (u, v) => { const t = Math.sin(u * 91.7 + v * 47.3 + seed) * 43758.5453; return t - Math.floor(t); };
    G.surf((u, v) => { const a = u * Math.PI * 2, dd = v ** 0.85, o = rfOut(a, seed), j = v > 0 && v < 1 ? 0.035 * h * (hs(Math.round(u * 44) % 44, Math.round(v * 10)) - 0.5) * 2 : 0;
      return [Math.cos(a) * rx * dd * o, Math.sin(a) * ry * dd * o, v >= 1 ? -6 : h * (1 - dd ** 1.8) ** 1.6 + j]; }, half > 0 ? 0 : 0.5, half > 0 ? 0.5 : 1, 22, 0, 1, 10,
      (u, v) => (v > 0.93 ? RG.scree[2] : hs(Math.floor(u * 11), Math.floor(v * 5)) < 0.18 ? RG.rock[2] : pick(RG.scree, Math.floor(hs(Math.floor(u * 13), Math.floor(v * 4) + 9) * 4))), false);
    const top = rockfallTop(w, d, h, seed), boulder = (x, y, r, i, z0) => { const rz = r * (0.6 + R() * 0.2), b = G.n, k1 = 0.7 + R() * 0.2, yw = R() * 180, pt = (R() - 0.5) * 20, rl = (R() - 0.5) * 20; if ((y >= 0) !== (half > 0)) return;
      G.blob(0, 0, 0, r, r * k1, rz, (nx, ny, nz) => (nz > 0.55 ? RG.rockL : pick(RG.rock, i + Math.round(nx * 3 + ny * 2 + 9))), { e: 2.4, nu: 10, nv: 7, warp: (a, bb, c) => { const k = 1 + 0.14 * Math.sin(a * 0.05 + bb * 0.04 + i); return [a * k, bb * k, c]; } });
      G.place(b, { x, y, z: z0 + rz * 0.3, yaw: yw, pitch: pt, roll: rl }); };
    for (let i = 0, nb = Math.round(w / 110); i < nb; i++) { const a = R() * 6.28, dd = Math.sqrt(R()) * 0.8, x = Math.cos(a) * dd * rx, y = Math.sin(a) * dd * ry, r = 50 + R() * 110;
      if (Math.hypot((Math.abs(x) + r) / rx, (Math.abs(y) + r) / ry) > 0.88) continue; boulder(x, y, r, i, Math.min(...[[0, 0], [0.7, 0], [-0.7, 0], [0, 0.6], [0, -0.6]].map(([u, v]) => top(x + u * r, y + v * r))) - 22); }
    for (let i = 0, nb = Math.round(w / 500); i < nb; i++) { const a = -Math.PI * (0.15 + R() * 0.7), r = 40 + R() * 50; boulder(Math.cos(a) * rx * 1.08, Math.sin(a) * ry * 1.1, r, i + 50, -r * 0.3); }
  })];
}
