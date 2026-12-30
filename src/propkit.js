// Sculpting kit for map props: soft shapes built once and handed to world.Shape(). Everything is in UE coordinates
// (X forward, Y right, Z up; cm). A Geo collects vertices with their own colour, so one shape can carry a cloth's hem,
// a barrel's hoops or a mushroom's spots and still be a single batch. Colour edges are crisp because each colour region
// is its own surface (its vertices are not shared with the next one).
import * as THREE from 'three';

const C = new THREE.Color();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// a cheap smooth value noise, so cloth and bark are uneven without being random from one build to the next
export const wob = (a, b = 0) => Math.sin(a * 1.7 + b * 2.3) * 0.5 + Math.sin(a * 3.1 - b * 1.3 + 1.7) * 0.3 + Math.sin(a * 5.3 + b * 4.1 + 0.4) * 0.2;

// how many sides a round thing of S corners, r thick, is whittled to: a number its corners fall in with
const whittled = (S, r) => { const w = Math.max(5, Math.min(14, 6.2832 * r / 24)); let b = S; for (let d = 2; d <= S / 3; d++) if (S % d === 0 && Math.abs(S / d - w) < Math.abs(b - w)) b = S / d; return b; };
// does a turned thing's outline turn a corner at b (more than 38 degrees)? Then the light has an edge to catch there, and is not smeared round it (NOTES 523)
const woody = (c) => { const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255; return r > 1.1 * g && g > 1.06 * b && r < 2.1 * g && g < 2.5 * b; };
const turns = (a, b, c) => { const x = b[0] - a[0], y = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1], l = Math.hypot(x, y) * Math.hypot(u, v); return l > 1e-6 && (x * u + y * v) / l < 0.79; };
export class Geo {
  constructor() { this.pos = []; this.col = []; this.idx = []; }
  get n() { return this.pos.length / 3; }
  v(x, y, z, c) { C.setHex(c, THREE.NoColorSpace); this.pos.push(x, y, z); this.col.push(C.r, C.g, C.b); return this.n - 1; }
  // (NOTES 364) what each corner is, for the world shader: 1 a mass of leaves (blob marks them); water is marked in world.js
  out() { const o = { pos: this.pos, col: this.col, idx: this.idx }; if (this.lod) o.lod = this.lod; if (this.noShade) o.noShade = true;   /* (NOTES 579) it throws no shadow: something in front of it does */ if (this.kind) { const k = this.kind; while (k.length < this.n) k.push(0); for (let i = 0; i < k.length; i++) if (!k[i]) k[i] = 0; o.kind = k; } if (this.grn) { const A = new Float32Array(this.n * 3); for (let i = 0; i < A.length; i++) A[i] = this.grn[i] || 0; o.grn = A; } if (this.cut) { const A = new Int16Array(this.n * 4); for (let i = 0; i < A.length; i++) A[i] = Math.max(-32767, Math.min(32767, Math.round((this.cut[i] || 0) * 4))); o.cut = A; } if (this.mat) o.mat = this.mat; return o; }
  // (NOTES 523) where a corner is on the limb it belongs to, for the bark (render.js LX_GRAIN): u how many plates of bark round it, v how many along it, n how many go round it in all
  gr(i, u, v, n) { const A = this.grn || (this.grn = []); A[i * 3] = u; A[i * 3 + 1] = v; A[i * 3 + 2] = n; }
  // (NOTES 523) what a corner is part of, for the look of things that are cut (render.js LX_CUT). A flat face: where on it, from its middle, and
  // its half sizes (the second below 0: sawn across; -8000: a round end, z its radius). Something round: which way round (its cosine and sine), less
  // than 0 how many sides it is whittled to, how far along. Anything else: 0, 0, 0 and how big its facets are
  ct(i, x, y, z, w) { const A = this.cut || (this.cut = []); A[i * 4] = x; A[i * 4 + 1] = y; A[i * 4 + 2] = z; A[i * 4 + 3] = w; }
  // (NOTES 525) what every corner since `from` is made of (render.js LX_HEWN): 1 rock as it broke, 2 dressed stone, 3 limewash, 4 old bone, 5 loose earth and stones, 6 glazed clay, 7 a coin, 8 a hill of coins, 9 cast metal, 10 a scale (its marks are where on it, and how big it is), 11 flesh (its marks are across and along its fibres), 12 matted felt, 13 hay and thatch, 14 the felt of a hat. smooth: no marks of a tool on it. 26 a leaf or petal the light comes through
  mt(from, k, smooth = false) { const A = this.mat || (this.mat = []); for (let i = from; i < this.n; i++) { A[i] = k; if (smooth) this.ct(i, 0, 0, 0, 0); } return this; }
  // (NOTES 527) flesh since `from`, in pieces of four corners: f([x, y, z]) -> [across its fibres, along them]; turn: what a whole turn round is, across (a piece that lies over the seam is put right)
  fib(from, f, turn = 0) { for (let i = from; i < this.n; i += 4) { let u0 = 0; for (let k = 0; k < 4 && i + k < this.n; k++) { const j = i + k; let [u, v] = f([this.pos[j * 3], this.pos[j * 3 + 1], this.pos[j * 3 + 2]]); if (!k) u0 = u; else if (turn) { if (u - u0 > turn / 2) u -= turn; else if (u0 - u > turn / 2) u += turn; } this.ct(j, u, v, 1, 1); } } return this.mt(from, 11); }
  // move everything added since `from` with f([x, y, z]) -> [x, y, z]
  map(from, f) { for (let i = from * 3; i < this.pos.length; i += 3) { const [x, y, z] = f([this.pos[i], this.pos[i + 1], this.pos[i + 2]]); this.pos[i] = x; this.pos[i + 1] = y; this.pos[i + 2] = z; } return this; }
  // turn (degrees about Z, then tip about Y, then roll about X) and move what was added since `from`
  place(from, { x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, s = 1 } = {}) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(roll * Math.PI / 180, pitch * Math.PI / 180, yaw * Math.PI / 180, 'ZYX')), p = new THREE.Vector3();
    if (s !== 1 && this.cut) for (let i = from; i < this.n; i++) if (this.cut[i * 4 + 3] > -7000) for (let e = this.cut[i * 4 + 2] < 0 ? 3 : 0; e < 4; e++) this.cut[i * 4 + e] *= s;   // (NOTES 530) the marks of the tools in its new size (of something round only how far along it: the rest says how many sides it has)
    return this.map(from, ([a, b, c]) => { p.set(a * s, b * s, c * s).applyMatrix4(m); return [p.x + x, p.y + y, p.z + z]; });
  }
  // a grid surface: f(u, v) -> [x, y, z] for u, v in [u0, u1] x [v0, v1]; c a colour or c(u, v); wrapU joins the u ends
  surf(f, u0, u1, nu, v0, v1, nv, c, wrapU = false) {
    const b = this.n, cols = wrapU ? nu : nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { const u = u0 + ((u1 - u0) * i) / nu, v = v0 + ((v1 - v0) * j) / nv, [x, y, z] = f(u, v); this.v(x, y, z, typeof c === 'function' ? c(u, v) : c); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * cols + i, a2 = b + j * cols + ((i + 1) % cols), d = a + cols, d2 = a2 + cols; this.idx.push(a, a2, d, a2, d2, d); }
    { const P = this.pos, far = (p, q) => Math.hypot(P[p * 3] - P[q * 3], P[p * 3 + 1] - P[q * 3 + 1], P[p * 3 + 2] - P[q * 3 + 2]), jm = nv >> 1; let l = 0, k = 0; for (let i = 0; i < nu; i++) { l += far(b + jm * cols + i, b + jm * cols + ((i + 1) % cols)); k++; } for (let j = 0; j < nv; j++) { l += far(b + j * cols + (cols >> 2), b + (j + 1) * cols + (cols >> 2)); k++; } let Lu = 0, Lv = 0; for (let i = 0; i < nu; i++) Lu += far(b + jm * cols + i, b + jm * cols + ((i + 1) % cols)); for (let j = 0; j < nv; j++) Lv += far(b + j * cols + (cols >> 2), b + (j + 1) * cols + (cols >> 2)); const w = Math.max(7, Math.min(260, Math.max(1.7 * l / k, 0.17 * Math.min(Lu, Lv)))); for (let i = b; i < this.n; i++) this.ct(i, 0, 0, 0, w); }
    return this;
  }
  // a closed disc fan: centre and a ring of points
  fan(cx, cy, cz, ring, c) { const k = this.v(cx, cy, cz, c), b = this.n; ring.forEach(([x, y, z], j) => { const a = j / ring.length * Math.PI * 2, r = Math.hypot(x - cx, y - cy, z - cz); this.ct(this.v(x, y, z, c), Math.cos(a) * r, Math.sin(a) * r, r, -8000); }); { const r = ring.length ? Math.hypot(ring[0][0] - cx, ring[0][1] - cy, ring[0][2] - cz) : 1; this.ct(k, 0, 0, r, -8000); } for (let i = 0; i < ring.length; i++) this.idx.push(k, b + i, b + ((i + 1) % ring.length)); return this; }
  // a tube along a smooth path through pts ([x, y, z] each): r a radius or r(t); c a colour or c(t, a); S sides; caps closes
  // the ends round. flat(t) -> [k1, k2] squashes the section (a strap, a root).
  tube(pts, r, c, { S = 10, M = 0, caps = true, flat = null, open = false, rib = null, hew = null } = {}) {   // hew { tw, un, k }: (NOTES 489) hewn, not rolled: S flat sides with an edge between them, turning tw round it from end to end, no two corners equally far out (un), each side its own shade; k: a number of its own
      // (rib(t, a): how far out it stands just here, 1 = the radius)
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => V3(q[0], q[1], q[2])), false, 'centripetal'), L = curve.getLength();
    M = M || Math.max(4, Math.min(48, Math.round(L / 14))); const nF = whittled(S, typeof r === 'function' ? r(0.5) : r);
    const R = typeof r === 'function' ? r : () => r, cf = typeof c === 'function' ? c : () => c, b = this.n;
    let N = null; const rings = [];
    for (let i = 0; i <= M; i++) {
      const t = i / M, P = curve.getPointAt(t), T = curve.getTangentAt(t);
      if (!N) N = Math.abs(T.z) < 0.9 ? V3(0, 0, 1) : V3(1, 0, 0);
      N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); const B = new THREE.Vector3().crossVectors(T, N);
      const cap = caps && caps !== 'flat' ? Math.min(0.5, R(t) / L) : 0, e = cap && t < cap ? Math.sqrt(Math.max(0, 1 - ((cap - t) / cap) ** 2)) : cap && t > 1 - cap ? Math.sqrt(Math.max(0, 1 - ((t - 1 + cap) / cap) ** 2)) : 1;
      const rr = Math.max(0.3, R(t) * e), [fa, fb] = flat ? flat(t) : [1, 1];
      if (hew) { rings.push([P, N, B, rr, fa, fb, t]); continue; }
      for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2, rk = rib ? rr * rib(t, a) : rr, ca = Math.cos(a) * rk * fa, sa = Math.sin(a) * rk * fb; this.ct(this.v(P.x + N.x * ca + B.x * sa, P.y + N.y * ca + B.y * sa, P.z + N.z * ca + B.z * sa, cf(t, a)), Math.cos(a) * 1000, Math.sin(a) * 1000, -nF, t * L); }
      rings.push(P);
    }
    if (hew) {
      const { tw = 0.6, un = 0.1, k = 1 } = hew, hs = (x) => { const q = Math.sin(x * 91.7 + k * 13.1) * 43758.5453; return q - Math.floor(q); }, A = (j, t) => (j / S) * Math.PI * 2 + tw * t, at = (i, j) => { const [P, N, B, rr, fa, fb, t] = rings[i], q = j % S, a = A(j, t), rk = rr * (rib ? rib(t, a) : 1) * (1 + un * (hs(q) * 2 - 1) + un * 0.4 * Math.sin(t * 9 + q * 2.1 + k)), ca = Math.cos(a) * rk * fa, sa = Math.sin(a) * rk * fb; return [P.x + N.x * ca + B.x * sa, P.y + N.y * ca + B.y * sa, P.z + N.z * ca + B.z * sa]; };
      const gw = 6.2832 * R(0.5), gN = Math.max(4, Math.round(gw * 0.015)), gl = L * gN / (gw * 3.3), g0 = 40 * hs(7);
      for (let j = 0; j < S; j++) { const o = this.n, sh = 0.84 + 0.3 * hs(j * 3 + 40); for (let i = 0; i <= M; i++) { const t = i / M, q = new THREE.Color().setHex(cf(t, A(j + 0.5, t)), THREE.NoColorSpace).multiplyScalar(sh), h = q.getHex(THREE.NoColorSpace), hb = Math.max(1, rings[i][3] * Math.sin(Math.PI / S)); this.gr(this.n, j / S * gN, g0 + t * gl, gN); this.ct(this.n, (t - 0.5) * L, -hb, L / 2, hb); this.v(...at(i, j), h); this.gr(this.n, (j + 1) / S * gN, g0 + t * gl, gN); this.ct(this.n, (t - 0.5) * L, hb, L / 2, hb); this.v(...at(i, j + 1), h); } for (let i = 0; i < M; i++) { const a = o + i * 2; this.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      if (caps) for (const i of [0, M]) { const t = i / M, c0 = this.v(rings[i][0].x, rings[i][0].y, rings[i][0].z, cf(t, 0)), o = this.n, rc = rings[i][3]; this.ct(c0, 0, 0, rc, -8000); for (let j = 0; j < S; j++) this.ct(this.v(...at(i, j), cf(t, 0)), Math.cos(j / S * 6.2832) * rc, Math.sin(j / S * 6.2832) * rc, rc, -8000); for (let j = 0; j < S; j++) { const a = o + j, a2 = o + ((j + 1) % S); if (i === 0) this.idx.push(c0, a2, a); else this.idx.push(c0, a, a2); } }
      return this;
    }
    for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = b + i * S + j, a2 = b + i * S + ((j + 1) % S); this.idx.push(a, a2, a + S, a2, a2 + S, a + S); }
    if (open) { /* ends left open: the tube runs into something */ }
    if (caps === 'flat') for (const [i, t] of [[0, 0], [M, 1]]) { const P = rings[i], ring = []; for (let j = 0; j < S; j++) { const q = (b + i * S + j) * 3; ring.push([this.pos[q], this.pos[q + 1], this.pos[q + 2]]); } if (i === 0) ring.reverse(); this.fan(P.x, P.y, P.z, ring, cf(t, 0)); }   // (NOTES 523) an end has corners of its own: its edge is an edge
    return this;
  }
  // a body of revolution about Z: prof [[r, z], ...] bottom to top; c a colour or c(k, t) for profile point k (t its share
  // of the way up). Each profile span is its own band, so colour changes between points are crisp. at: offset.
  lathe(prof, c, S = 16, at = [0, 0, 0], squash = [1, 1], ring = false) {   // ring: leave the ends open (a wheel's rim, a coping)
    const cf = typeof c === 'function' ? c : () => c, n = prof.length, lies = (i, q) => woody(q) && Math.abs(prof[i + 1][1] - prof[i][1]) < 0.2 * Math.abs(prof[i + 1][0] - prof[i][0]);   // (NOTES 523) a table's top, a stool's seat: wood sawn across, not whittled round
    // runs of spans that share a colour are one smooth surface; a new colour starts a new one (a crisp edge)
    for (let k = 0; k < n - 1;) {
      const col = cf(k, k / (n - 1)); let e = k + 1; while (e < n - 1 && cf(e, e / (n - 1)) === col && !turns(prof[e - 1], prof[e], prof[e + 1]) && lies(e - 1, col) === lies(e, col)) e++;
      const k0 = k;
      this.surf((u, v) => { const a = u * Math.PI * 2, i = Math.round(v), [r, z] = prof[k0 + i]; return [at[0] + Math.cos(a) * r * squash[0], at[1] + Math.sin(a) * r * squash[1], at[2] + z]; }, 0, 1, S, 0, e - k, e - k, col, true);
      { let rm = 0; for (let i = k; i <= e; i++) rm = Math.max(rm, prof[i][0]); const nF = whittled(S, rm), o = this.n - S * (e - k + 1); for (let j = 0; j <= e - k; j++) for (let i = 0; i < S; i++) { const q = i / S * 6.2832, r = prof[k + j][0]; lies(k, col) ? this.ct(o + j * S + i, Math.cos(q) * r, Math.sin(q) * r, rm, -8000) : this.ct(o + j * S + i, Math.cos(q) * 1000, Math.sin(q) * 1000, -nF, prof[k + j][1] - prof[0][1]); } }
      k = e;
    }
    // close a profile that ends off the axis
    if (prof[0][0] > 0.01 && !ring) { const [r, z] = prof[0], ring = []; for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2; ring.push([at[0] + Math.cos(a) * r * squash[0], at[1] + Math.sin(a) * r * squash[1], at[2] + z]); } this.fan(at[0], at[1], at[2] + z, ring, cf(0, 0)); }
    if (prof[n - 1][0] > 0.01 && !ring) { const [r, z] = prof[n - 1], ring = []; for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2; ring.push([at[0] + Math.cos(a) * r * squash[0], at[1] + Math.sin(a) * r * squash[1], at[2] + z]); } this.fan(at[0], at[1], at[2] + z, ring, cf(n - 2, 1)); }
    return this;
  }
  // a box with crisp flat faces (half sizes hx, hy, hz): planks, boards, battens, beams, staves. Each face has its own
  // corners, so edges stay sharp and a face can take its own colour: c a colour or c(nx, ny, nz) with the face's normal.
  box(cx, cy, cz, hx, hy, hz, c) {
    const cf = typeof c === 'function' ? c : () => c;
    const F = [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1], [1, 0, 0]], [[-1, 1, -1], [-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 0, 0]],
      [[1, 1, -1], [-1, 1, -1], [-1, 1, 1], [1, 1, 1], [0, 1, 0]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, -1, 0]],
      [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]], [[-1, 1, -1], [1, 1, -1], [1, -1, -1], [-1, -1, -1], [0, 0, -1]]];
    for (const [a, b, d, e, n] of F) { const col = cf(n[0], n[1], n[2]), k = this.n, H = [hx, hy, hz], q = n[0] ? 0 : n[1] ? 1 : 2, i1 = q === 0 ? 1 : 0, i2 = q === 2 ? 1 : 2, sawn = H[q] > 1.7 * Math.max(H[i1], H[i2]) ? -1 : 1; for (const s of [a, b, d, e]) this.ct(this.v(cx + s[0] * hx, cy + s[1] * hy, cz + s[2] * hz, col), s[i1] * H[i1], s[i2] * H[i2], H[i1], H[i2] * sawn); this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    return this;
  }
  // a rounded block (superellipsoid): half sizes hx, hy, hz; e how square (2 a ball, 6 a cushion, 10 a block with soft
  // edges); warp(x, y, z, nx, ny, nz) -> [x, y, z] dents and puffs it; c a colour or c(x, y, z)
  blob(cx, cy, cz, hx, hy, hz, c, { e = 2, nu = 20, nv = 12, warp = null, leaf = null } = {}) {
    if (e >= 6 && !warp && !leaf) return this.box(cx, cy, cz, hx, hy, hz, c);   // (NOTES 523) a board is a board: its edges are drawn (render.js LX_CUT), not puffed up
    // (NOTES 364) a big soft green lump is a tree's crown, a bush or a hedge: its corners are marked as leaves
    if (leaf !== false && e <= 3 && Math.max(hx, hy, hz) > 34 && Math.min(hx, hy, hz) > 14) { const q = typeof c === 'function' ? c(0.7, 0.1, 0.1) : c, r = (q >> 16) & 255, g = (q >> 8) & 255, b = q & 255;
      if (leaf || (g > r * 1.12 && g > b * 1.25 && g > 50)) { const from = this.n, n = nu * (nv + 1), K = this.kind || (this.kind = []); while (K.length < from) K.push(0); const big = 1 + Math.min(0.45, Math.max(0, Math.min(hx, hy, hz) / 320 - 1) * 0.05); for (let i = 0; i < n; i++) K[from + i] = big; }   /* (NOTES 523) a giant's crown has a giant's leaves */ }
    const sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p), p = 2 / e;
    return this.surf((u, v) => {
      const th = u * Math.PI * 2, ph = -Math.PI / 2 + v * Math.PI, cp = Math.cos(ph);
      let x = hx * sp(cp, p) * sp(Math.cos(th), p), y = hy * sp(cp, p) * sp(Math.sin(th), p), z = hz * sp(Math.sin(ph), p);
      if (warp) [x, y, z] = warp(x, y, z, cp * Math.cos(th), cp * Math.sin(th), Math.sin(ph));
      return [cx + x, cy + y, cz + z];
    }, 0, 1, nu, 0, 1, nv, typeof c === 'function' ? (u, v) => { const th = u * Math.PI * 2, ph = -Math.PI / 2 + v * Math.PI; return c(Math.cos(ph) * Math.cos(th), Math.cos(ph) * Math.sin(th), Math.sin(ph)); } : c, true);
  }
}
// a shape's triangles each on their own corners, so the faces shade flat: rock that reads as broken stone, not cloth
export const facet = (o, flat = true) => { const pos = [], col = [], idx = [], kind = o.kind ? [] : undefined, mat = o.mat ? [] : undefined, cut = o.cut ? new Int16Array(o.idx.length * 4) : undefined; for (let t = 0; t < o.idx.length; t++) { const i = o.idx[t]; if (kind) kind.push(o.kind[i] || 0); if (mat) mat.push(o.mat[i] || 0); if (cut && o.cut[i * 4 + 2] > 0) for (let e = 0; e < 4; e++) cut[t * 4 + e] = o.cut[i * 4 + e]; const c = flat ? o.idx[t - (t % 3)] : i; pos.push(o.pos[i * 3], o.pos[i * 3 + 1], o.pos[i * 3 + 2]); col.push(o.col[c * 3], o.col[c * 3 + 1], o.col[c * 3 + 2]); idx.push(t); } return { pos, col, idx, kind, cut, mat }; };   // flat: each face one colour (its first corner's)
// build a shape: fn(G) fills a Geo
export const shape = (fn) => () => { const G = new Geo(); fn(G); return G.out(); };
// the same for built things (planks, boards, staves): a squared-off blob (e 8 or more, no warp) is drawn as a true box,
// so a board's ends are square and a row of them closes up, where a blob's poles would taper them to points
export const shapeB = (fn) => () => { const G = new Geo(), blob = G.blob.bind(G), tube = G.tube.bind(G); G.blob = (cx, cy, cz, hx, hy, hz, c, o = {}) => ((o.e || 2) >= 8 && !o.warp ? G.box(cx, cy, cz, hx, hy, hz, c) : blob(cx, cy, cz, hx, hy, hz, c, o)); G.tube = (pts, r, c, o = {}) => tube(pts, r, c, o.caps === undefined ? { ...o, caps: 'flat' } : o); fn(G); return G.out(); };
// the same as shapeB, faceted (rock, slag, crystal)
export const shapeF = (fn) => () => facet(shapeB(fn)());
