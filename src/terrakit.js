// (NOTES 446) What the new places build with: things stood on ground that has height (terrain.js). Every z here is above the ground.
import * as THREE from 'three';
import { clamp } from './terrain.js';
import { V, R } from './mapkit.js';
import { shape } from './propkit.js';
import { PRIM, shapeId } from './world.js';

// (NOTES 450) where a piece meets the ground: the underside of its lowest part, seen from above in squares of 12
const FEET = new Map();
export function feetOf(p) {
  let F = FEET.get(p[0]); if (F) return F; const P = PRIM.GEOS[shapeId(p[0], p[1])].attributes.position, n = P.count; let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { const y = P.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; }
  const cut = lo + Math.max(Math.min(4, (hi - lo) * 0.5), Math.min(26, (hi - lo) * 0.1)), at = new Map(); for (let i = 0; i < n; i++) { const y = P.getY(i); if (y > cut) continue; const k = Math.round(P.getX(i) / 12) * 100003 + Math.round(P.getZ(i) / 12), q = at.get(k); if (!q || y < q[2]) at.set(k, [P.getX(i), P.getZ(i), y]); }
  F = { l: [...at.values()], tall: hi - lo, r: 0 }; for (const q of F.l) F.r = Math.max(F.r, Math.hypot(q[0], q[1])); FEET.set(p[0], F); return F;
}

// (NOTES 522) nothing grows in a house: every big solid a level puts down is kept (O.hold: [x, y, half its width, half its depth, cos, sin, how far off it]), and
// when the level stands (dest.js), each plant that turns out to be in one is taken out again
const PLANT = /^(vbush|vposy|vflower|rwheat|mbstook|dhedge|vtcl|dfartree|vtree|dapple|abdead|wfern|wbells|vrock)/;
export function weed(O) {
  if (!O.hold || !O.world) return 0; let n = 0; for (const [key, list] of O.world.inst) { const [id, , ch] = key.split('|').map(Number); if (ch !== O.chunk) continue; const g = PRIM.GEOS[id], nm = g && g.userData.shape; if (!nm || !PLANT.test(nm)) continue; if (!g.boundingSphere) g.computeBoundingSphere(); for (let i = list.length - 1; i >= 0; i--) { const e = list[i].m.elements, x = e[12] - O.cx, y = e[14] - O.cy, r = g.boundingSphere.radius * Math.hypot(e[0], e[1], e[2]); if (O.hold.some(([a, b, w, d, c, s, off]) => { const u = Math.abs((x - a) * c + (y - b) * s), v = Math.abs(-(x - a) * s + (y - b) * c), k = off ? r * off : r < 170 ? r * 0.35 : -12; return u < w + k && v < d + k && (off || Math.hypot(x - a, y - b) > 40); })) { list.splice(i, 1); n++; } } } return n;
}

export function terraKit(M, T, O, seed0 = 1) {
  let seed = seed0; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + rnd() * (b - a), pick = (L) => L[Math.floor(rnd() * L.length)], h = (x, y) => T.h(x, y), GM = O.GM;
  // a sculpted piece ([key, build]) on the ground, dz above it; put: at a height of its own; lie: turned to the slope
  // (NOTES 450) and it stands there: a squat thing leans with the slope under it, a tall one stays upright, and either goes down
  // until no part of its foot is in the air. What is as wide as a house wants level ground instead (Terrain pads).
  const S = (p, x, y, yaw = 0, s = 1, dz = 0, lit = null) => { const F = feetOf(p), r = F.r * s, a = yaw * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); let tf = 0, tr = 0;
    if (r > 30 && r < 330 && F.tall * s < r * 2.4) { const e = r * 0.8; tf = clamp((h(x + c * e, y + q * e) - h(x - c * e, y - q * e)) / (2 * e), -0.26, 0.26); tr = clamp((h(x - q * e, y + c * e) - h(x + q * e, y - c * e)) / (2 * e), -0.26, 0.26); }
    let air = 0; const g = h(x, y) + dz; for (const [u, v, z] of F.l) { const X = x + (u * c - v * q) * s, Y = y + (u * q + v * c) * s; air = Math.max(air, g + (z + u * tf + v * tr) * s - h(X, Y)); }
    const at = V(x, y, g - Math.min(air, Math.max(40, F.tall * s * 0.34))), rot = R(Math.atan(tf) * 57.3, yaw, -Math.atan(tr) * 57.3); if (lit) M.Shape(lit[0], lit[1], at, rot, 0xffffff, s, true);   /* (NOTES 605) what shines in it goes where it goes */ return M.Shape(p[0], p[1], at, rot, 0xffffff, s); };
  // (NOTES 522) a carved figure (World.Statue) on the ground: down to the lowest place under its foot, r its half width there; or at a height z of its own
  const figure = (file, piece, x, y, yaw = 0, s = 1, { z = null, r = 90, tint = 0xffffff } = {}) => { let g = z; if (g === null) { g = h(x, y); for (const [u, v] of [[-r, -r], [r, -r], [r, r], [-r, r]]) g = Math.min(g, h(x + u * s, y + v * s)); g -= 2; } O.world.Statue(file, piece, V(x, y, g), yaw, s, tint); };
  // the kings of Thistlekeep in stone (k: 0 the one who held it, 1 the one who built it) and its suits of armour, as big as the old pieces they stand in for
  const king = (k, x, y, yaw, s = 1, z = null) => figure('vale', ['axe', 'built'][k % 2], x, y, yaw, s * 0.66, { z, r: 140 }), mail = (x, y, yaw, s = 1, z = null, tint = 0xffffff) => figure('vale', 'mail', x, y, yaw, s * 0.72, { z, r: 62, tint });
  const put = (p, x, y, z, yaw = 0, s = 1, rot = null, tint = 0xffffff) => M.Shape(p[0], p[1], V(x, y, z), rot || R(0, yaw, 0), tint, s);
  // (NOTES 596) how low it has to stand, upright, so that no part of its foot is in the air: for towers and heaps on a slope, which may go into it as deep as that takes
  const deep = (p, x, y, yaw = 0, s = 1) => { const F = feetOf(p), a = yaw * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); let g = h(x, y); for (const [u, v, z] of F.l) g = Math.min(g, h(x + (u * c - v * q) * s, y + (u * q + v * c) * s) - z * s); return g; };
  const lie = (p, x, y, yaw = 0, s = 1, dz = 0) => { const e = 60, a = yaw * Math.PI / 180, fx = Math.cos(a), fy = Math.sin(a), pi = Math.atan2(h(x + fx * e, y + fy * e) - h(x - fx * e, y - fy * e), 2 * e), ro = -Math.atan2(h(x - fy * e, y + fx * e) - h(x + fy * e, y - fx * e), 2 * e); return M.Shape(p[0], p[1], V(x, y, h(x, y) + dz), R(pi * 57.3, yaw, ro * 57.3), 0xffffff, s); };
  const glow = (p, x, y, z, yaw = 0, s = 1) => M.Shape(p[0], p[1], V(x, y, z), R(0, yaw, 0), 0xffffff, s, true);
  // the cells of the walking grid whose middles lie in a shape are shut
  const nav = (x, y, r, inside) => { for (let py = y - r; py <= y + r + 50; py += 100) for (let px = x - r; px <= x + r + 50; px += 100) { const [ix, iy] = GM.cellOf(O.cx + px, O.cy + py); if (!GM.navValid(ix, iy)) continue; const [wx, wz] = GM.cellCenter(ix, iy); if (inside(wx - O.cx - x, wz - O.cy - y)) { const i = iy * GM.navW + ix; GM.navBlock[i] = Math.min(250, GM.navBlock[i] + 1); } } GM.narrowDirty = true; };
  // a body: a box (its middle, width along its own x, depth, height, turn) standing in the ground; z: a base of its own
  const hold = (x, y, w, d, yaw = 0, off = 0) => { const a = yaw * Math.PI / 180; (O.hold || (O.hold = [])).push([x, y, w / 2, d / 2, Math.cos(a), Math.sin(a), off]); };   // off: keep plants out of the whole of it and that part of their own width away (what one can walk into: a barn, a shed)
  const body = (x, y, w, d, hh, yaw = 0, { z = null, walk = false, sink = 60 } = {}) => { if (hh >= 200 && Math.min(w, d) >= 150 && (z === null || z < h(x, y) + 60)) hold(x, y, w, d, yaw); const b = z === null ? h(x, y) - sink : z, H2 = z === null ? hh + sink : hh; M.Solid(V(x, y, b + H2 / 2), V(w, d, H2), false, yaw); if (walk) return; const c = Math.cos(yaw * Math.PI / 180), s = Math.sin(yaw * Math.PI / 180), g = h(x, y); if (b > g + 170 || b + H2 < g + 45) return; nav(x, y, Math.hypot(w, d) / 2 + 30, (u, v) => Math.abs(u * c + v * s) <= w / 2 + 28 && Math.abs(-u * s + v * c) <= d / 2 + 28); };
  const round = (x, y, r, hh, { z = null, walk = false, sink = 60, foot = 0 } = {}) => { if (hh >= 200 && r >= 110 && (z === null || z < h(x, y) + 60)) hold(x, y, r * 1.7, r * 1.7); const b = z === null ? h(x, y) - sink : z, H2 = z === null ? hh + sink : hh; for (const yw of [0, 45]) { M.Solid(V(x, y, b + H2 / 2), V(r * 2, r * 0.83, H2), false, yw); M.Solid(V(x, y, b + H2 / 2), V(r * 0.83, r * 2, H2), false, yw); } if (foot > r) { const zz = b + sink + 120; for (const yw of [0, 45]) { M.BlockerYaw(V(x, y, zz), V(foot * 2, foot * 0.83, 460), yw); M.BlockerYaw(V(x, y, zz), V(foot * 0.83, foot * 2, 460), yw); } r = foot; } if (!walk) nav(x, y, r + 30, (u, v) => Math.hypot(u, v) <= r + 28); };   // (NOTES 463) foot: how far its roots keep you off, though a shot goes by over them
  const lit = (x, y, z, c = { r: 1, g: 0.78, b: 0.45 }, r = 900) => M.Lamp(V(x, y, z), c, 2.2, r, false);
  // (NOTES 490) a light that lies over the floor: rad how far it reaches, pow how strong (0.3 to 0.6), far from how far off it is still seen. No more than eight in sight of one another
  const light = (x, y, z, c, rad, pow = 0.45, far = 5600) => { const C = new THREE.Color().setHex(c, THREE.NoColorSpace), W = O.world; (W.lights || (W.lights = [])).push({ p: new THREE.Vector3(O.cx + x, z, O.cy + y), c: C, size: 60, rad, pow, far, ch: O.chunk, n: 1 }); };
  // is a place open and clear for r about it
  const open = (x, y, r = 80) => { for (let v = -r; v <= r; v += Math.max(50, r / 2)) for (let u = -r; u <= r; u += Math.max(50, r / 2)) { const [ix, iy] = GM.cellOf(O.cx + x + u, O.cy + y + v); if (!GM.navFree(ix, iy)) return false; } return true; };
  // scatter: up to n of what make(x, y) puts down, where ok(x, y) says so, at least gap apart
  const scatter = (n, box, gap, ok, make) => { const L = []; for (let t = 0; t < n * 6 && L.length < n; t++) { const x = rr(box[0], box[2]), y = rr(box[1], box[3]); if (!ok(x, y) || L.some((q) => Math.hypot(q[0] - x, q[1] - y) < gap)) continue; L.push([x, y]); make(x, y, L.length - 1); } return L; };
  // still water: a flat sheet at height z over a polygon-ish blob; ribbon: along a Line
  let wn = 0; const water = (L, w, z, col = [0x2f6f78, 0x3a8288, 0x5fa8a4]) => M.Shape('twater|' + seed0 + '|' + wn++, () => { const pos = [], cl = [], idx = [], C = new THREE.Color(), n = Math.max(2, Math.round(L.L / 90)), m = 6, wf = typeof w === 'function' ? w : () => w, zf = typeof z === 'function' ? z : () => z; for (let i = 0; i <= n; i++) { const s = i / n * L.L, [x, y, ux, uy] = L.at(s), ww = wf(s); for (let j = 0; j <= m; j++) { const e = (j / m - 0.5) * ww; pos.push(x - uy * e, y + ux * e, zf(s)); C.setHex(j === 0 || j === m ? col[2] : (i + j) % 3 ? col[0] : col[1], THREE.NoColorSpace); cl.push(C.r, C.g, C.b); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, c = a + m + 1, d = c + 1; idx.push(a, c, b, b, c, d); } return { pos, col: cl, idx }; }, V(0, 0, 0), R(0, 0, 0));
  // (NOTES 450) a length of cliff with its top at z + H: its foot goes down to the lowest ground under it, however far that is
  const face = (len, H, v, x, y, yaw, z, cols, lip) => { const a = yaw * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); let lo = z; for (let u = -1.65; u <= 1.66; u += 0.15) for (const w of [-280, -140, 0, 140, 280]) lo = Math.min(lo, h(x + c * u * len / 2 - q * w, y + q * u * len / 2 + c * w) + 40); const d = Math.ceil((z - lo) / 60) * 60; return put(cliff(len, H + d, v, cols, lip), x, y, z - d, yaw, 1); };
  return { hold, figure, king, mail, light, S, put, deep, face, lie, glow, body, round, nav, lit, open, scatter, water, rnd, rr, pick, h, M, T, O };
}

// ---- a cliff: beds of rock stood on end in leaning columns, turf over the lip. One piece per length, so a long face is not one shape repeated
const RCK = [0x9c9486, 0x8c8478, 0xaaa294, 0x827a6e], LIP = [0x6e8c3c, 0x7c9a46, 0x5f7e34];
const wv = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const rockCol = (G, x, y, z0, h, r, v, cols, lip) => { const n = 6 + Math.floor(wv(v * 3.3) * 3), t0 = wv(v) * 6.28, tilt = (wv(v * 1.7) - 0.5) * 0.16, ti2 = (wv(v * 2.9) - 0.5) * 0.14, c = Math.floor(wv(v * 5.1) * cols.length), R = Array.from({ length: n }, (_, i) => 0.78 + 0.42 * wv(v * 7 + i * 1.3)), S = [[1.16, 0], [1.04, 0.2 + 0.1 * wv(v * 11)], [1.0, 0.46 + 0.16 * wv(v * 13)], [0.93, 0.47 + 0.16 * wv(v * 13)], [0.88, 0.8], [0.74, 1]];
  const ring = (k) => R.map((q, i) => { const a = t0 + i / n * 6.2832, [s, f] = S[k], rr = r * q * s, X = Math.cos(a) * rr, Y = Math.sin(a) * rr; return [x + X + tilt * h * f, y + Y + ti2 * h * f, z0 + h * f + (k === S.length - 1 ? (X * tilt * 2.2 + Y * ti2 * 2.2) : 0)]; });
  const tri = (a, b, d, hex) => { const m = G.n; for (const p of [a, b, d]) G.v(p[0], p[1], p[2], hex); G.idx.push(m, m + 1, m + 2); }; let A = ring(0); for (let k = 1; k < S.length; k++) { const B = ring(k), ledge = k === 3; for (let i = 0; i < n; i++) { const j = (i + 1) % n, hex = ledge ? cols[2] : cols[(c + (k > 3 ? 1 : 0) + (wv(v + i * 3 + k) > 0.72 ? 1 : 0)) % cols.length]; tri(A[i], A[j], B[j], hex); tri(A[i], B[j], B[i], hex); } A = B; }
  { const mx = A.reduce((q, p) => [q[0] + p[0] / n, q[1] + p[1] / n, q[2] + p[2] / n], [0, 0, 0]); mx[2] += r * 0.1; for (let i = 0; i < n; i++) tri(A[i], A[(i + 1) % n], mx, lip ? lip[i % 2] : cols[2]); if (lip) { const b = G.n; G.blob(0, 0, 0, r * 0.86, r * 0.8, 24, lip[1], { e: 2.4, nu: 12, nv: 6 }); G.map(b, ([a, d, e]) => [mx[0] + a, mx[1] + d, mx[2] - 4 + e + (a * tilt + d * ti2) * 1.6]); } } };
export const cliff = (len, H, v = 0, cols = RCK, lip = LIP) => ['tcliff|' + [len, H, v, cols[0], lip ? lip[0] : 0].join('|'), shape((G) => { const n = Math.max(2, Math.round(len / 210)), w = len / n;
  for (let i = -0.5; i < n; i++) { const s = i * 3.1 + v * 17.7 + 1; rockCol(G, -len / 2 + (i + 0.5) * w + 30 * (wv(s) - 0.5), 40 + 50 * wv(s * 1.3), -90, H * (0.92 + 0.26 * wv(s * 2.1)) + 90, w * (0.74 + 0.16 * wv(s * 3)), s, cols, lip); }
  for (let i = 0; i < n * 1.3; i++) { const s = i * 5.3 + v * 9.1 + 40, k = wv(s * 1.1); rockCol(G, -len / 2 + (i + 0.5) / (n * 1.3) * len, -70 - 60 * wv(s), -90, H * (0.24 + 0.46 * k) + 90, w * (0.4 + 0.18 * wv(s * 3)), s, cols, k > 0.4 ? lip : null); }
  for (let i = 0; i < n; i++) { const s = i * 7.7 + v * 3.3 + 80; rockCol(G, -len / 2 + wv(s) * len, -170 - 60 * wv(s * 2), -50, 50 + 80 * wv(s * 3) + 30, w * (0.16 + 0.14 * wv(s * 5)), s, cols, null); } })];
// one great rock, standing about on its own
export const crag = (r, H, v = 0, cols = RCK, lip = LIP) => ['tcrag|' + [r, H, v, cols[0]].join('|'), shape((G) => { rockCol(G, 0, 0, -80, H + 80, r, v * 3.7 + 2, cols, lip); for (let i = 0; i < 3; i++) { const a = i * 2.2 + v, s = v * 5 + i * 3 + 9; rockCol(G, Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, -80, H * (0.3 + 0.35 * wv(s)) + 80, r * (0.4 + 0.2 * wv(s * 2)), s, cols, i ? lip : null); } })];
