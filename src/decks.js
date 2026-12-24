// (NOTES 458) Floors with nothing under them: decks hung in the trees, bridges that are let down, houses that stand on the decks and go
// when they go. A Slab is an upright prism over a shape with no dents in it, its top a plane that can lean: what is stood on, what stops a
// shot, and (floor) what the horde walks on. The ground under everything is still the Terrain's own; Terrain.H asks the floors first.
import * as THREE from 'three';

const _n = new THREE.Vector3();
export class Slab {
  // P: [[x, y], ...] in the place's own frame, either way round; z the height of its top at its middle; t how thick; slope: [per x, per y]
  constructor(T, P, z, t = 60, { floor = false, on = true, slope = [0, 0], name = '' } = {}) {
    let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } if (a < 0) P = P.slice().reverse();
    this.T = T; this.P = P; this.t = t; this.floor = floor; this.on = on; this.name = name; this.mx = P.reduce((s, p) => s + p[0], 0) / P.length; this.my = P.reduce((s, p) => s + p[1], 0) / P.length;
    // each side: a corner, the way out, along it, how long
    this.E = P.map((p, i) => { const q = P[(i + 1) % P.length], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; return [T.cx + p[0], T.cy + p[1], dy / L, -dx / L, dx / L, dy / L, L]; });
    this.x0 = T.cx + Math.min(...P.map((p) => p[0])); this.x1 = T.cx + Math.max(...P.map((p) => p[0])); this.z0 = T.cy + Math.min(...P.map((p) => p[1])); this.z1 = T.cy + Math.max(...P.map((p) => p[1])); this.lean(z, slope[0], slope[1]); this.home = [z, slope[0], slope[1], on];
  }
  // its top is at z in the middle, and rises ax for each step east, ay for each step north
  lean(z, ax = 0, ay = 0) { this.z = z; this.ax = ax; this.ay = ay; this.k = 1 / Math.hypot(ax, ay, 1); this.d = z - ax * (this.T.cx + this.mx) - ay * (this.T.cy + this.my); const e = [[this.x0, this.z0], [this.x1, this.z0], [this.x0, this.z1], [this.x1, this.z1]].map(([x, y]) => this.y(x, y)); this.y0 = Math.min(...e) - this.t; this.y1 = Math.max(...e); }
  reset() { const [z, a, b, on] = this.home; this.lean(z, a, b); this.on = on; }
  y(wx, wz) { return this.d + this.ax * wx + this.ay * wz; }
  // is a place over it (pad: that much past its edge)
  has(wx, wz, pad = 0) { if (wx < this.x0 - pad || wx > this.x1 + pad || wz < this.z0 - pad || wz > this.z1 + pad) return false; for (const e of this.E) if ((wx - e[0]) * e[2] + (wz - e[1]) * e[3] > pad) return false; return true; }
  // how far inside its edge a place is (less than 0: outside)
  inside(wx, wz) { let m = -1e9; for (const e of this.E) m = Math.max(m, (wx - e[0]) * e[2] + (wz - e[1]) * e[3]); return -m; }
  // the way out of it for a ball at p of radius r: how far to push, or 0; the way in `out`
  push(p, r, out) {
    let m = -1e9, w = null; for (const e of this.E) { const s = (p.x - e[0]) * e[2] + (p.z - e[1]) * e[3]; if (s > m) { m = s; w = e; } if (m > r) return 0; }
    const top = this.y(p.x, p.z);
    if (m <= 0) {   // over it, in it or under it
      const h = (p.y - top) * this.k, low = top - this.t; if (h >= r || p.y <= low - r) return 0;
      if (this.t > 200 && p.y < top - 40 && p.y > low) { out.set(w[2], 0, w[3]); return r - m; }   // a house or a post: out by the nearest side
      if (p.y > low + this.t * 0.4) { out.set(-this.ax * this.k, this.k, -this.ay * this.k); return r - h; }
      out.set(0, -1, 0); return r + p.y - low; }
    // beside it: the nearest of its edge
    let bx = 0, bz = 0, bd = 1e18; for (const e of this.E) { const u = Math.max(0, Math.min(e[6], (p.x - e[0]) * e[4] + (p.z - e[1]) * e[5])), x = e[0] + e[4] * u, z = e[1] + e[5] * u, d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; bx = x; bz = z; } }
    const yt = this.y(bx, bz), dy = p.y > yt ? p.y - yt : p.y < yt - this.t ? p.y - yt + this.t : 0, d = Math.sqrt(bd + dy * dy); if (d >= r) return 0; if (d < 1e-4) { out.set(p.x - bx, 0, p.z - bz); if (out.lengthSq() < 1e-9) out.set(0, 1, 0); out.normalize(); } else out.set((p.x - bx) / d, dy / d, (p.z - bz) / d); return r - d;
  }
  // where a line first comes to it, from outside: how far along, or -1; the face's way out in `n`
  ray(o, d, max, n = _n) {
    let a = 0, b = max; const lim = (x, y, z, k) => { const den = x * d.x + y * d.y + z * d.z, num = k - (x * o.x + y * o.y + z * o.z); if (Math.abs(den) < 1e-9) return num >= 0; const t = num / den; if (den < 0) { if (t > a) { a = t; n.set(x, y, z); } } else if (t < b) b = t; return a <= b; };
    n.set(0, 0, 0); if (!lim(-this.ax * this.k, this.k, -this.ay * this.k, this.d * this.k) || !lim(this.ax * this.k, -this.k, this.ay * this.k, (this.t - this.d) * this.k)) return -1; for (const e of this.E) if (!lim(e[2], 0, e[3], e[0] * e[2] + e[1] * e[3])) return -1;
    return n.lengthSq() > 0 && a <= b ? a : -1;
  }
}

// a many-sided post or house: n sides, r across the flats, about (x, y)
export const gon = (x, y, r, n = 8, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2 + turn, k = r / Math.cos(Math.PI / n); return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
// a turned box
export const quad = (x, y, w, d, yaw = 0) => { const c = Math.cos(yaw / 57.2958), s = Math.sin(yaw / 57.2958); return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); };

// all of a place's floors together: which cells of the walking grid they open, and what height the marks lie at
export class Decks {
  constructor(T, GM) { this.T = T; this.GM = GM; this.L = []; this.all = []; T.decks = this; T.slabs = []; }
  add(S) { this.all.push(S); if (S.floor) { this.L.push(S); this.T.slabs.push(S); } return S; }
  // (when the place is built) every cell that has only the deep under it is shut; those a floor covers are open while it is there.
  // land(x, y): real ground
  grid(land) {
    const { T, GM } = this, W = GM.navW, B = this.all.filter((S) => !S.floor); this.n = new Map();
    for (const S of this.L) { S.cells = []; const N = S.way || S, [ax, ay] = GM.cellOf(N.x0, N.z0), [bx, by] = GM.cellOf(N.x1, N.z1);   /* way: the squares it opens, where they are not just its own */ for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) { if (!GM.navValid(i, j)) continue; const [wx, wz] = GM.cellCenter(i, j); if ((S.way ? S.way.has(wx, wz) : S.has(wx, wz, -34)) && !B.some((b) => b.has(wx, wz, 34))) S.cells.push(j * W + i); }
      // a square cut off in a corner behind something is no use to anybody
      if (!S.way && S.cells.length) { const all = new Set(S.cells), [mx, my] = GM.cellOf(T.cx + S.mx, T.cy + S.my); let k0 = S.cells[0], bd = 1e9; for (const k of S.cells) { const d = Math.abs(k % W - mx) + Math.abs(((k / W) | 0) - my); if (d < bd) { bd = d; k0 = k; } } const got = new Set([k0]), st = [k0]; while (st.length) { const k = st.pop(); for (const d of [1, -1, W, -W]) if (all.has(k + d) && !got.has(k + d)) { got.add(k + d); st.push(k + d); } } S.cells = [...got]; } }
    for (let y = -T.hy + 50; y < T.hy; y += 100) for (let x = -T.hx + 50; x < T.hx; x += 100) { const [i, j] = GM.cellOf(T.cx + x, T.cy + y), [wx, wz] = GM.cellCenter(i, j), k = j * W + i; if (land(wx - T.cx, wz - T.cy)) { this.n.set(k, 1); continue; } this.n.set(k, 0); GM.navBlock[k] = Math.min(250, GM.navBlock[k] + 1); }
    for (const S of this.L) if (S.on) this.cover(S, 1); GM.narrowDirty = true;
  }
  cover(S, d) { const { GM, n } = this; for (const k of S.cells) { const a = n.get(k); if (a === undefined) continue; const b = a + d; n.set(k, b); if (a <= 0 && b > 0) GM.navBlock[k] = Math.max(0, GM.navBlock[k] - 1); else if (a > 0 && b <= 0) GM.navBlock[k] = Math.min(250, GM.navBlock[k] + 1); } GM.narrowDirty = true; GM.flowTimer = 0; }
  // a floor comes or goes
  turn(S, on) { if (S.on === on) return; S.on = on; if (S.cells) this.cover(S, on ? 1 : -1); this.lay(); }
  // it is no longer walked on, though it is still there to stand on
  shut(S, on = false) { if (!!S.closed === !on) return; S.closed = !on; this.cover(S, on ? 1 : -1); }
  reset() { for (const S of this.all) { if (S.closed) this.shut(S, true); const on = S.home[3]; if (S.cells && S.on !== on) this.cover(S, on ? 1 : -1); S.reset(); } this.lay(); }
  // the heights the marks on the ground go by (Terrain.floor): the floors laid over the ground, a square past their edges
  lay() { const T = this.T, X = T.X, Y = T.Y, W = T.W; if (!T.S2) T.S2 = new Float32Array(T.S.length); const Q = T.S2; Q.set(T.S);
    for (const S of this.L) { if (!S.on) continue; const i0 = Math.max(0, Math.floor((S.x0 - T.cx + X) / 100) - 1), i1 = Math.min(T.nx, Math.ceil((S.x1 - T.cx + X) / 100) + 1), j0 = Math.max(0, Math.floor((S.z0 - T.cy + Y) / 100) - 1), j1 = Math.min(T.ny, Math.ceil((S.z1 - T.cy + Y) / 100) + 1); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = T.cx + i * 100 - X, z = T.cy + j * 100 - Y; if (S.has(x, z, 100)) Q[j * W + i] = Math.max(Q[j * W + i], S.y(x, z)); } }
    if (T.ht) T.ht.needsUpdate = true; }
  // squares of the grid beside what stands on a floor: a creature there minds where it goes (Terrain.litter)
  mark(C) { const { GM } = this; for (const S of this.all) { if (S.floor) continue; const [ax, ay] = GM.cellOf(S.x0 - 90, S.z0 - 90), [bx, by] = GM.cellOf(S.x1 + 90, S.z1 + 90); for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) C.add(j * GM.navW + i); } }
  // the floor at a place
  at(wx, wz, pad = 0) { for (const S of this.L) if (S.on && S.has(wx, wz, pad)) return S; return null; }
}
