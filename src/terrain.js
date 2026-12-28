// (NOTES 446) Real ground. Every place used to be one flat slab at height 0 with flat patches laid on it. A Terrain is a sheet of
// ground with height: hills, terraces, a gorge, a road that climbs. One height for each place (nothing walks under anything), known
// to everyone who asks (game.zoneZ), so the horde walks it without looking for the floor, marks lie along it and grass stands on it.
//
//   the height   height(x, y) of the place's own frame (x east, y north), taken once on a grid of STEP; what is drawn, what is stood
//                on and what is asked for are the same triangles
//   the colour   a picture of the whole place from above, painted with a brush (class Paint): roads, ruts, fields, setts, mud. Steep
//                ground shows its rock, worked out in the shader (render.js LX_PAINT)
//   the walk     ground steeper than STEEP is closed to the horde
// Painted when the place is first shown and let go with it (world.js showChunk).
import * as THREE from 'three';
import { toonMaterial, G } from './render.js';

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
export const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (i, j, s) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 2147483647 % 1000003); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// smooth noise, -1 to 1; k the size of its swells
export function nz(x, y, k, s = 1) { x /= k; y /= k; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (lerp(lerp(hash(i, j, s), hash(i + 1, j, s), a), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b)) * 2 - 1; }
export const hills = (x, y, k, s = 1) => nz(x, y, k, s) * 0.6 + nz(x, y, k * 0.47, s + 7) * 0.28 + nz(x, y, k * 0.21, s + 13) * 0.12;
// a line through points ([x, y] or [x, y, z]), rounded at its corners. near(x, y): how far off it a place is, how far along, which side, and its z there
export class Line {
  constructor(pts, round = 3) { let P = pts.map((p) => p.slice()); for (let n = 0; n < round && P.length > 2; n++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (i > 0) Q.push(a.map((v, k) => v * 0.75 + b[k] * 0.25)); else Q.push(a.map((v, k) => v * 0.5 + b[k] * 0.5)); if (i < P.length - 2) Q.push(a.map((v, k) => v * 0.25 + b[k] * 0.75)); } Q.push(P[P.length - 1]); P = Q; }
    this.P = P; this.A = [0]; for (let i = 1; i < P.length; i++) this.A.push(this.A[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.L = this.A[this.A.length - 1]; }
  near(x, y) { const P = this.P; let bd = 1e18, bi = 0, bt = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, L = dx * dx + dy * dy, t = L ? clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1) : 0, ex = x - ax - dx * t, ey = y - ay - dy * t, d = ex * ex + ey * ey; if (d < bd) { bd = d; bi = i; bt = t; } }
    const a = P[bi], b = P[bi + 1], dx = b[0] - a[0], dy = b[1] - a[1], side = Math.sign(dx * (y - a[1]) - dy * (x - a[0])) || 1; return { d: Math.sqrt(bd), s: this.A[bi] + (this.A[bi + 1] - this.A[bi]) * bt, z: a.length > 2 ? a[2] + (b[2] - a[2]) * bt : 0, side }; }
  // the place s along it: [x, y, ux, uy, z]
  at(s) { const P = this.P, A = this.A; s = clamp(s, 0, this.L); let i = 1; while (i < P.length - 1 && A[i] < s) i++; const a = P[i - 1], b = P[i], t = (s - A[i - 1]) / Math.max(1e-6, A[i] - A[i - 1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / L, (b[1] - a[1]) / L, a.length > 2 ? lerp(a[2], b[2], t) : 0]; }
}

const STEP = 100, STEEP = 1.02, TILE = 2000;
let clutterBoxes = null; void clutterBoxes;
export class Terrain {
  // o: cx, cy the place's middle; hx, hy where you can walk; out how far the ground goes on past that; height(x, y); paint(Paint); rock the colour of steep ground; px units to a dot of the picture
  constructor(o) {
    Object.assign(this, { out: 2600, rock: 0x8c8478, rock2: 0x6e685e, px: 9, drop: 0 }, o); const X = (this.X = Math.ceil((this.hx + this.out) / STEP) * STEP), Y = (this.Y = Math.ceil((this.hy + this.out) / STEP) * STEP); this.nx = Math.round(2 * X / STEP); this.ny = Math.round(2 * Y / STEP);
    const W = this.nx + 1, S = (this.S = new Float32Array(W * (this.ny + 1))); this.W = W; let lo = 1e9, hi = -1e9; for (let j = 0; j <= this.ny; j++) for (let i = 0; i < W; i++) { const v = o.height(i * STEP - X, j * STEP - Y); S[j * W + i] = v; if (v < lo) lo = v; if (v > hi) hi = v; } this.lo = lo; this.hi = hi;
    this.clutter = null;
    // (NOTES 450) pads: level ground under what is built, [x, y, width, depth, turn, z (default: as it was in the middle), how soon it runs out]. The squares of the
    // grid the building touches are all level; round them the ground goes back to its own shape
    for (const [px, py, w, d, yaw = 0, pz = null, soft = 300] of this.pads || []) { const z = pz === null ? o.height(px, py) : pz, a = yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), R = Math.hypot(w, d) / 2 + soft + 200, i0 = Math.max(0, Math.floor((px - R + X) / STEP)), i1 = Math.min(this.nx, Math.ceil((px + R + X) / STEP)), j0 = Math.max(0, Math.floor((py - R + Y) / STEP)), j1 = Math.min(this.ny, Math.ceil((py + R + Y) / STEP));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i * STEP - X - px, y = j * STEP - Y - py, u = Math.max(0, Math.abs(x * c + y * s) - w / 2 - 110), v = Math.max(0, Math.abs(-x * s + y * c) - d / 2 - 110), k = 1 - sst(0, soft, Math.hypot(u, v)), n = j * W + i; if (k > 0) S[n] = lerp(S[n], z, k); } }
  }
  // the height of the ground in the place's own frame, exactly as it is drawn
  h(x, y) { const u = clamp((x + this.X) / STEP, 0, this.nx - 1e-4), v = clamp((y + this.Y) / STEP, 0, this.ny - 1e-4), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * this.W + i, S = this.S, p = S[k], q = S[k + 1], r = S[k + this.W], s = S[k + this.W + 1]; return a > b ? p + (q - p) * a + (s - q) * b : p + (s - r) * a + (r - p) * b; }
  // a deck lying over a gap (a drawbridge that is down) is the ground there: { x0, x1, y0, y1, z, on }
  H(wx, wz) { if (this.slabs) for (const S of this.slabs) if (S.on && wx >= S.x0 && wx <= S.x1 && wz >= S.z0 && wz <= S.z1 && S.has(wx, wz)) return S.y(wx, wz);   // (NOTES 458) decks.js
    const x = wx - this.cx, y = wz - this.cy, d = this.deck; return d && d.on && x > d.x0 && x < d.x1 && y > d.y0 && y < d.y1 ? d.z : this.h(x, y); }
  slope(x, y, r = 50) { return Math.hypot(this.h(x + r, y) - this.h(x - r, y), this.h(x, y + r) - this.h(x, y - r)) / (2 * r); }
  normal(x, y, r = 60) { return new THREE.Vector3(this.h(x - r, y) - this.h(x + r, y), 2 * r, this.h(x, y - r) - this.h(x, y + r)).normalize(); }

  // ---- built with the rest of the world: what is stood on, and tiles to draw
  // (NOTES 522) dip(x, y): how much lower the ground is drawn than it is stood on, where something built lies over it (the steps of a throne)
  build(world, chunk) {
    const W = this.W, S = this.S, X = this.X, Y = this.Y, V = (i, j, o, k) => { o[k] = this.cx + i * STEP - X; o[k + 1] = S[j * W + i]; o[k + 2] = this.cy + j * STEP - Y; };
    // the body: where anyone can get to and a way past it
    { const i0 = Math.max(0, Math.floor((X - this.hx - 900) / STEP)), i1 = this.nx - i0, j0 = Math.max(0, Math.floor((Y - this.hy - 900) / STEP)), j1 = this.ny - j0, P = new Float32Array((i1 - i0) * (j1 - j0) * 18); let k = 0; for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { V(i, j, P, k); V(i + 1, j + 1, P, k + 3); V(i + 1, j, P, k + 6); V(i, j, P, k + 9); V(i, j + 1, P, k + 12); V(i + 1, j + 1, P, k + 15); k += 18; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(Array.from({ length: P.length / 3 }, (_, q) => q)); world.colSolid.push(g); }
    if (this.bare) { this.tiles = []; (world.terrains = world.terrains || new Map()).set(chunk, this); this.world = world; this.chunk = chunk; return; }   // (NOTES 472) nothing of it is drawn: a train, and the country goes by it
    this.mat = toonMaterial({ surface: true, ground: true, paint: true, coins: !!this.coins, stones: !!this.stones, brick: this.brick ? 1 : 0 }); const U = this.mat.uniforms; if (this.stones) U.uJoint = { value: null }; U.uPaint = { value: null }; U.uPaintB = { value: new THREE.Vector4(this.cx - X, this.cy - Y, 2 * X, 2 * Y) }; U.uRock = { value: new THREE.Color().setHex(this.rock, THREE.NoColorSpace) }; U.uRock2 = { value: new THREE.Color().setHex(this.rock2, THREE.NoColorSpace) };
    this.tiles = []; const n = TILE / STEP, nor = (i, j) => { const a = S[j * W + Math.max(0, i - 1)], b = S[j * W + Math.min(this.nx, i + 1)], c = S[Math.max(0, j - 1) * W + i], d = S[Math.min(this.ny, j + 1) * W + i], l = Math.hypot(a - b, 2 * STEP, c - d); return [(a - b) / l, 2 * STEP / l, (c - d) / l]; };
    for (let tj = 0; tj < this.ny; tj += n) for (let ti = 0; ti < this.nx; ti += n) { const w = Math.min(n, this.nx - ti), h = Math.min(n, this.ny - tj), P = new Float32Array((w + 1) * (h + 1) * 3), Nn = new Float32Array(P.length), ix = []; let k = 0, lo = 1e9, hi = -1e9;
      for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { V(ti + i, tj + j, P, k); if (this.dip) P[k + 1] -= this.dip((ti + i) * STEP - X, (tj + j) * STEP - Y); lo = Math.min(lo, P[k + 1]); hi = Math.max(hi, P[k + 1]); const q = nor(ti + i, tj + j); Nn[k] = q[0]; Nn[k + 1] = q[1]; Nn[k + 2] = q[2]; k += 3; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i, b = a + 1, c = a + w + 1, d = c + 1; ix.push(a, d, b, a, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setIndex(ix); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); m.matrixAutoUpdate = false; m.renderOrder = 0.6; m.boundingSphere = g.boundingSphere; m.userData.chunk = chunk; m.userData.far = 1e9; m.userData.terrain = this; m.dispose = () => {}; if (hi - lo < 160) m.userData.noShadow = true;
      (world.chunkMeshes = world.chunkMeshes || []).push(m); world.scene.add(m); this.tiles.push(m); }
    (world.terrains = world.terrains || new Map()).set(chunk, this); this.world = world; this.chunk = chunk;
  }
  // ---- the walking grid: too steep is shut. And where anything stands, so that a creature on open ground need not look for the floor
  shut(GM) { for (let y = -this.hy + 50; y < this.hy; y += 100) for (let x = -this.hx + 50; x < this.hx; x += 100) { const [ix, iy] = GM.cellOf(this.cx + x, this.cy + y), [wx, wz] = GM.cellCenter(ix, iy); const d = this.deck, X = wx - this.cx, Y = wz - this.cy; if (this.land && !this.land(X, Y)) continue; if (d && X > d.x0 - 60 && X < d.x1 + 60 && Y > d.y0 - 60 && Y < d.y1 + 60) continue; if (this.slope(X, Y) > STEEP) GM.navBlock[iy * GM.navW + ix] = Math.min(255, GM.navBlock[iy * GM.navW + ix] + 1); } GM.narrowDirty = true; }
  litter(GM, boxes) { const C = (this.clutter = new Set()); for (const b of boxes) { const [ax, ay] = GM.cellOf(b.min.x - 60, b.min.z - 60), [bx, by] = GM.cellOf(b.max.x + 60, b.max.z + 60); if ((bx - ax) * (by - ay) > 9000) continue; for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { const [wx, wz] = GM.cellCenter(x, y), g = this.H(wx, wz); if (b.min.y < g + 230 && b.max.y > g + 4) C.add(y * GM.navW + x); } } if (this.decks) this.decks.mark(C); }

  // ---- shown and let go
  show() {
    if (!this.mat) { if (this.bare) this.floor(); return; } this.floor(); if (this.tex) return; const c = (this.cv = document.createElement('canvas')); c.width = Math.min(4096, Math.round(2 * this.X / this.px)); c.height = Math.min(4096, Math.round(2 * this.Y / this.px)); const g = c.getContext('2d', { willReadFrequently: true });
    g.setTransform(c.width / (2 * this.X), 0, 0, c.height / (2 * this.Y), c.width / 2, c.height / 2); g.lineJoin = g.lineCap = 'round'; const P = new Paint(g, this); try { this.paint(P); } catch (e) { console.error('paint', e); }
    if (P.lay) { const q = (this.tex2 = new THREE.CanvasTexture(P.lay.canvas)); q.format = THREE.RGFormat; q.colorSpace = THREE.NoColorSpace; q.flipY = false; q.anisotropy = 8; q.generateMipmaps = true; q.minFilter = THREE.LinearMipmapLinearFilter; q.wrapS = q.wrapT = THREE.ClampToEdgeWrapping; q.onUpdate = () => { q.image = null; q.onUpdate = null; }; this.mat.uniforms.uJoint.value = q; }   // (NOTES 521) where the stones of its floors part
    const t = (this.tex = new THREE.CanvasTexture(c)); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; this.mat.uniforms.uPaint.value = t;
  }
  letGo() { if (this.tex2) { this.tex2.dispose(); this.tex2 = null; this.mat.uniforms.uJoint.value = null; } if (this.tex) { this.tex.dispose(); this.tex = null; this.mat.uniforms.uPaint.value = null; } this.cv = null; this.dots = null; }
  // the picture's own dots, for the grass (grass.js)
  pixels() { if (!this.cv) this.show(); if (!this.dots) this.dots = this.cv.getContext('2d').getImageData(0, 0, this.cv.width, this.cv.height).data; return { px: this.dots, w: this.cv.width, h: this.cv.height, X: this.X, Y: this.Y }; }
  // the heights, for marks laid on the ground (render.js uTerr)
  floor() { if (!this.ht) { const t = (this.ht = new THREE.DataTexture(this.S2 || this.S, this.W, this.ny + 1, THREE.RedFormat, THREE.FloatType)); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; } G.terr.value = this.ht; G.terrB.value.set(this.cx - this.X, this.cy - this.Y, STEP, 1); }
  static none() { G.terrB.value.w = 0; }
}

// ---------------------------------------------------------------- the brush. Everything in the place's own units, x east, y north
const css = (h, a = 1) => `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`;
export const mixc = (a, b, k) => { const f = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (f(16) << 16) | (f(8) << 8) | f(0); };
const LAID = [[0, 40], [5, 90], [10, 142], [16, 200], [22, 255]], LAID2 = [[0, 28], [2.5, 52], [5, 78], [7.5, 104], [10, 130], [13, 160], [16, 190], [19, 222], [22, 255]];   // so far in from its edge, so much red
export class Paint {
  constructor(g, T) { this.g = g; this.T = T; this.s = 7; this.k = 11; this.lay = null; }
  // (NOTES 521) what is laid in stones is told a second time, for the eye close to it: red how far a dot is from the edge of its stone (full where nothing is laid), green the stone's own number.
  // render.js LX_STONES draws their joints and edges from it, sharp however near one stands. Only for a Terrain with stones: true.
  // bed(f): f(q) goes round ground that is laid; stone(f, m): f(q, d) goes round one stone, d in from its edge, m half its narrow side; piece(f, c): any outline, painted and told, tell(f): told alone; bury: earth thrown over them, unlay(f): nothing is laid here after all
  second() { if (!this.lay && this.T.stones) { const c = document.createElement('canvas'), a = this.g.canvas; c.width = a.width; c.height = a.height; this.lay = c.getContext('2d', { alpha: false }); this.u = 2 * this.T.X / c.width; this.lay.fillStyle = '#ff0000'; this.lay.fillRect(0, 0, c.width, c.height); } if (this.lay) { this.lay.setTransform(this.g.getTransform()); this.lay.globalCompositeOperation = 'source-over'; } return this.lay; }
  unlay(f) { if (!this.lay) return; const q = this.second(); q.fillStyle = '#ff0000'; q.beginPath(); f(q); q.fill(); }
  num() { this.k = (this.k * 16807) % 2147483647; return 4 + 8 * (1 + this.k % 31); }   /* far enough apart that a blended edge does not make another number of it */
  bed(f) { const q = this.second(); if (!q) return; q.fillStyle = '#000000'; q.beginPath(); f(q); q.fill(); }
  stone(f, m) { const q = this.second(); if (!q) return; const id = this.num(); for (const [d, v] of LAID) { if (d && d > m - 3) break; q.fillStyle = `rgb(${v},${id},0)`; q.beginPath(); f(q, d); q.fill(); } }
  piece(f, c, a = 1, alone = false) { const g = this.g; g.fillStyle = css(c, a); g.beginPath(); f(g); g.fill(); this.tell(f, alone); }
  tell(f, alone = false) { const q = this.second(); if (!q) return; const id = this.num(), b = Math.max(6, this.u); if (alone) { q.beginPath(); f(q); q.lineJoin = 'round'; q.strokeStyle = '#000000'; q.lineWidth = 2.4 * b; q.stroke(); } q.save(); q.beginPath(); f(q); q.fillStyle = `rgb(255,${id},0)`; q.fill(); q.clip(); q.lineJoin = 'miter'; for (let i = LAID2.length - 1; i > 0; i--) { q.strokeStyle = `rgb(${LAID2[i - 1][1]},${id},0)`; q.lineWidth = 2 * LAID2[i][0] + b; q.stroke(); } q.restore(); q.strokeStyle = '#000000'; q.lineWidth = b; q.stroke(); }   /* alone: with nothing laid up against it */
  bury(pts, a) { if (!this.lay || a < 0.5) return; const q = this.second(); q.globalCompositeOperation = 'lighter'; q.fillStyle = `rgb(${Math.round(255 * a)},0,0)`; q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); q.fill(); q.globalCompositeOperation = 'source-over'; }
  r() { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }
  rr(a, b) { return a + this.r() * (b - a); }
  pick(L) { return L[Math.floor(this.r() * L.length)]; }
  all(c) { const T = this.T; this.g.fillStyle = css(c); this.g.fillRect(-T.X - 9, -T.Y - 9, 2 * T.X + 18, 2 * T.Y + 18); }
  // a ragged patch
  blot(x, y, r, c, a = 1, sq = 1, turn = 0, rag = 0.22) { const g = this.g, n = 14 + Math.round(r / 90), p = this.r() * 9; g.fillStyle = css(c, a); g.beginPath(); const ed = this.lay && a >= 0.5 ? [] : null; for (let i = 0; i < n; i++) { const t = i / n * 6.2832, w = r * (1 + rag * (Math.sin(t * 3 + p) * 0.6 + Math.sin(t * 5 - p * 1.7) * 0.4 + Math.sin(t * 9 + p * 3) * 0.2)), u = Math.cos(t) * w, v = Math.sin(t) * w * sq, X = x + u * Math.cos(turn) - v * Math.sin(turn), Y = y + u * Math.sin(turn) + v * Math.cos(turn); i ? g.lineTo(X, Y) : g.moveTo(X, Y); if (ed) ed.push([X, Y]); } g.closePath(); g.fill(); if (ed) this.bury(ed, a); }
  blots(n, r0, r1, cols, a = 1, ok = null, box = null) { const T = this.T, B = box || [-T.X, -T.Y, T.X, T.Y]; for (let i = 0; i < n; i++) { const x = this.rr(B[0], B[2]), y = this.rr(B[1], B[3]); const r = this.rr(r0, r1); if (ok && !ok(x, y, r)) { this.r(); continue; } this.blot(x, y, r, this.pick(cols), a, this.rr(0.55, 1), this.rr(0, 3)); } }
  // a wash over everything between two heights of the map, from nothing at y0 to a at y1
  wash(y0, y1, c, a = 1) { const g = this.g, T = this.T, q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, css(c, 0)); q.addColorStop(1, css(c, a)); g.fillStyle = q; const lo = Math.min(y0, y1), hi = Math.max(y0, y1); g.fillRect(-T.X, y1 > y0 ? lo : -T.Y, 2 * T.X, y1 > y0 ? T.Y - lo : hi + T.Y); }
  poly(pts, c, a = 1) { const g = this.g; g.fillStyle = css(c, a); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); this.bury(pts, a); }
  // a stroke along a line; rag: how far its width wanders; from, to: how far along it
  stroke(L, w, c, a = 1, { off = 0, rag = 0, from = 0, to = L.L, step = 46 } = {}) { const g = this.g, A = [], B = [], p = this.r() * 9; for (let s = from; ; s = Math.min(to, s + step)) { const [x, y, ux, uy] = L.at(s), k = 1 + rag * (Math.sin(s * 0.011 + p) * 0.5 + Math.sin(s * 0.027 - p) * 0.35 + Math.sin(s * 0.061 + p * 2) * 0.25), k2 = 1 + rag * (Math.sin(s * 0.013 - p) * 0.5 + Math.sin(s * 0.031 + p) * 0.35 + Math.sin(s * 0.057) * 0.25); A.push([x - uy * (off - w / 2 * k), y + ux * (off - w / 2 * k)]); B.push([x - uy * (off + w / 2 * k2), y + ux * (off + w / 2 * k2)]); if (s >= to) break; } this.poly([...A, ...B.reverse()], c, a); void g; }
  // a country road: verge, bed, a paler crown, two ruts, stones along the edge
  road(L, w, { bed = 0x9c7c54, dark = 0x7e6242, pale = 0xb4946a, verge = 0x8a9a52, stone = 0xa8a294, from = 0, to = L.L, ruts = true } = {}) {
    this.stroke(L, w * 1.5, verge, 0.55, { rag: 0.3, from, to }); this.stroke(L, w * 1.1, dark, 1, { rag: 0.16, from, to }); this.stroke(L, w, bed, 1, { rag: 0.12, from, to }); this.stroke(L, w * 0.34, pale, 0.75, { rag: 0.4, from, to });
    if (ruts) for (const o of [-0.23, 0.23]) { this.stroke(L, w * 0.085, dark, 0.8, { off: o * w, rag: 0.7, from, to }); this.stroke(L, w * 0.03, mixc(dark, 0x2a1c10, 0.45), 0.7, { off: o * w + w * 0.012, rag: 0.9, from, to }); }
    for (let s = from; s < to; s += this.rr(50, 150)) { const [x, y, ux, uy] = L.at(s), e = (this.r() < 0.5 ? -1 : 1) * w * this.rr(0.46, 0.56); this.blot(x - uy * e, y + ux * e, this.rr(9, 20), mixc(stone, dark, this.r() * 0.4), 1, 0.75, this.rr(0, 3), 0.12); }
    for (let s = from; s < to; s += 90) { const [x, y, ux, uy] = L.at(s), e = this.rr(-0.4, 0.4) * w; this.blot(x - uy * e, y + ux * e, this.rr(24, 70), this.pick([dark, pale]), 0.32, 0.5, Math.atan2(uy, ux)); } }
  // setts: rows of cut stone across a line, joints dark, each its own shade
  setts(L, w, { cols = [0x9a948a, 0x8a847a, 0xa8a296, 0x928a7c], grit = 0x5c5448, row = 44, stone = 62, from = 0, to = L.L } = {}) { const g = this.g; this.stroke(L, w * 1.04, grit, 1, { rag: 0.03, from, to }); if (this.T.stones) { const A = [], B = []; for (let s = from; ; s = Math.min(to, s + 60)) { const [x, y, ux, uy] = L.at(s); A.push([x + uy * w / 2, y - ux * w / 2]); B.push([x - uy * w / 2, y + ux * w / 2]); if (s >= to) break; } const R = [...A, ...B.reverse()]; this.bed((q) => { R.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); }); }
    let k = 0; for (let s = from; s < to - row * 0.5; s += row, k++) { const a = L.at(s + 4), b = L.at(s + row - 4), n = Math.max(2, Math.round(w / stone)), sw = w / n, sh = k % 2 ? sw / 2 : 0;
      for (let i = -1; i <= n; i++) { const e0 = Math.max(-w / 2, -w / 2 + i * sw + sh + 4), e1 = Math.min(w / 2, -w / 2 + (i + 1) * sw + sh - 4); if (e1 - e0 < 10) continue; g.fillStyle = css(mixc(this.pick(cols), grit, this.r() * 0.22)); const go = (q, d) => { const F = [a[0] + a[2] * d, a[1] + a[3] * d], S = [b[0] - b[2] * d, b[1] - b[3] * d]; q.moveTo(F[0] - a[3] * (e0 + d), F[1] + a[2] * (e0 + d)); q.lineTo(F[0] - a[3] * (e1 - d), F[1] + a[2] * (e1 - d)); q.lineTo(S[0] - b[3] * (e1 - d), S[1] + b[2] * (e1 - d)); q.lineTo(S[0] - b[3] * (e0 + d), S[1] + b[2] * (e0 + d)); q.closePath(); }; g.beginPath(); go(g, this.T.stones ? -4 : 0); g.fill(); this.stone(go, Math.min(row / 2 - 4, (e1 - e0) / 2)); } } }
  // flagstones over a rectangle: cx, cy, w, d, turn (degrees)
  flags(cx, cy, w, d, { turn = 0, cols = [0xa49c8e, 0x958d80, 0xb0a898, 0x9c9486], grit = 0x6a6256, size = 130, gone = 0.03 } = {}) { const g = this.g; g.save(); g.translate(cx, cy); g.rotate(turn * Math.PI / 180); g.fillStyle = css(grit); g.fillRect(-w / 2, -d / 2, w, d); this.bed((q) => q.rect(-w / 2, -d / 2, w, d)); const ny = Math.max(1, Math.round(d / size)), h = d / ny; for (let j = 0; j < ny; j++) { let x = -w / 2; while (x < w / 2 - 8) { const u = Math.min(w / 2 - x, size * this.rr(0.7, 1.5)); const uu = Math.max(6, u - 8), X = x, go = (q, e) => q.roundRect(X + 4 + e, -d / 2 + j * h + 4 + e, Math.max(2, uu - 2 * e), Math.max(2, h - 8 - 2 * e), Math.max(1, 9 - e * 0.5)); if (this.r() > gone) { g.fillStyle = css(mixc(this.pick(cols), grit, this.r() * 0.2)); g.beginPath(); go(g, this.T.stones ? -4 : 0); g.fill(); this.stone(go, Math.min(uu, h - 8) / 2); } else { const m = Math.min(uu, h - 8) / 2, o = this.hole(go, grit, m); if (m > 24) this.tuft(X + uu / 2 + 4, -d / 2 + (j + 0.5) * h, m * 0.9, o); } x += u; } } g.restore(); }
  // (NOTES 523) where a stone has gone: earth and a little grass in the hole, and a dark edge only along the stones about it (it used to be one black square)
  hole(f, grit, m) { const g = this.g, k = this.hk = (this.hk || 0) + 1, w = (n) => { const s = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); }; g.save(); g.fillStyle = css(mixc(grit, 0x7a6c42, 0.5)); g.beginPath(); f(g, 0); g.fill(); g.restore(); const q = this.second(); if (!q || m < 16) return w; q.fillStyle = '#ff0000'; q.beginPath(); f(q, 7); q.fill(); return w; }
  tuft(x, y, r, w) { const g = this.g; for (const [c, a, n] of [[0x5a5234, 0.5, 1], [0x6f7d3e, 0.75, 2], [0x86944c, 0.7, 3]]) { const u = (w(n) - 0.5) * r, v = (w(n + 9) - 0.5) * r, e = r * (0.62 - n * 0.12); g.fillStyle = css(c, a); g.beginPath(); for (let i = 0; i < 9; i++) { const t = i / 9 * 6.2832, d = e * (0.7 + 0.5 * w(n * 13 + i)); i ? g.lineTo(x + u + Math.cos(t) * d, y + v + Math.sin(t) * d) : g.moveTo(x + u + Math.cos(t) * d, y + v + Math.sin(t) * d); } g.closePath(); g.fill(); } }
  // rings of cut stone about a place: from r1 in to r0, row deep, about len long; col(r, i) the colour of one
  rings(cx, cy, r1, r0, row, len, col, { grit = 0x5a5246, gap = 4, off = (r) => (Math.round((r1 - r) / row) % 2) * 0.5, bed = true, miss = null } = {}) { const g = this.g; if (bed) { g.fillStyle = css(grit); g.beginPath(); g.arc(cx, cy, r1 + 8, 0, 7); g.fill(); } this.bed((q) => q.arc(cx, cy, r1 + 4, 0, 7)); for (let r = r1; r > r0 + row * 0.5; r -= row) { const n = Math.max(6, Math.round(6.2832 * (r - row / 2) / len)); for (let i = 0; i < n; i++) { const a0 = (i + off(r)) / n * 6.2832, a1 = a0 + 6.2832 / n, go = (q, d) => { const e = (gap + d) / (r - row / 2); q.arc(cx, cy, Math.max(1, r - gap - d), a0 + e, a1 - e); q.arc(cx, cy, Math.max(1, r - row + gap + d), a1 - e, a0 + e, true); q.closePath(); }; if (miss && miss(r, i)) { const m = Math.min(row, 6.2832 * r / n) / 2, w = this.hole(go, grit, m); if (row > 60) this.tuft(cx + Math.cos((a0 + a1) / 2) * (r - row / 2), cy + Math.sin((a0 + a1) / 2) * (r - row / 2), m * 0.9, w); continue; } g.fillStyle = css(col(r, i)); g.beginPath(); go(g, this.T.stones ? -gap : 0); g.fill(); this.stone(go, Math.min(row / 2 - gap, 3.1416 * r / n - gap)); } } }
  // one flat piece, w by d about (x, y), turned: a square of a floor, a brick, a board
  slab(x, y, w, d, turn, c, gap = 3) { const g = this.g; g.save(); g.translate(x, y); if (turn) g.rotate(turn * Math.PI / 180); g.fillStyle = css(c); const go = (q, e) => q.rect(-w / 2 + gap + e, -d / 2 + gap + e, Math.max(1, w - 2 * gap - 2 * e), Math.max(1, d - 2 * gap - 2 * e)); g.beginPath(); go(g, this.T.stones ? -gap : 0); g.fill(); this.bed((q) => go(q, -gap)); this.stone(go, Math.min(w, d) / 2 - gap); g.restore(); }
  // the same by its corner; and a place outside which nothing is laid until free()
  tile(x, y, w, h, c, gap = 3) { this.slab(x + w / 2, y + h / 2, w, h, 0, c, gap); }
  clip(x, y, w, h) { const g = this.g, q = this.second(); for (const k of [g, q]) if (k) { k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip(); } }
  free() { this.g.restore(); if (this.lay) this.lay.restore(); }
  // a ring cut into n pieces, r0 to r1
  ringOf(x, y, r0, r1, n, cols, off = 0) { for (let i = 0; i < n; i++) { const a = (i + off) / n * 6.2832, b = a + 6.2832 / n; this.piece((q) => { if (n === 1) { q.arc(x, y, r1, 0, 6.2832); return; } q.arc(x, y, r1, a, b); if (r0 > 1) q.arc(x, y, r0, b, a, true); else q.lineTo(x, y); q.closePath(); }, cols[i % cols.length]); } }
  // a field in rows
  field(cx, cy, w, d, turn, a, b, row = 90) { const g = this.g; g.save(); g.translate(cx, cy); g.rotate(turn * Math.PI / 180); const c = this.r() * 9; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, q = [[-w / 2 + w * Math.min(1, t * 4), -d / 2], [w / 2, -d / 2 + d * Math.min(1, t * 4 - 1)], [w / 2 - w * Math.min(1, t * 4 - 2), d / 2], [-w / 2, d / 2 - d * Math.min(1, t * 4 - 3)]][Math.min(3, Math.floor(t * 4))], j = 26 * Math.sin(i * 2.1 + c); i ? g.lineTo(q[0] + j, q[1] + j * 0.7) : g.moveTo(q[0], q[1]); } g.closePath(); g.fillStyle = css(a); g.fill(); g.clip(); for (let x = -w / 2; x < w / 2; x += row) { g.fillStyle = css(b, 0.85); g.beginPath(); g.moveTo(x, -d / 2); for (let y = -d / 2; y <= d / 2; y += 90) g.lineTo(x + row * 0.42 + 7 * Math.sin(y * 0.02 + x), y); for (let y = d / 2; y >= -d / 2; y -= 90) g.lineTo(x + 6 * Math.sin(y * 0.017 + x * 2), y); g.closePath(); g.fill(); } g.restore(); }
}
