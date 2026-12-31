// (NOTES 367) What makes a held gun look made of something. Two things worked out when a gun is put together:
//  - its boxes and turned parts get a real chamfer, sized to the part, and every chamfer (these and the extruded ones) is
//    marked in an attribute (aEdge), so the shader can wear it: bare bright metal, paler wood;
//  - the whole gun is filled into a small block of cells (a 3D texture) and blurred, near and wide: how much gun there is
//    round a point tells how shut in it is, so the light dies where parts meet, under the rail, inside the guard.
import * as THREE from 'three';

const boxes = new Map(), rods = new Map();
const fin = (pos, nor, edge) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aEdge', new THREE.Float32BufferAttribute(edge, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
// a unit box to be scaled to (sx, sy, sz), its chamfer the same all round once it is
export function chamferBox(sx, sy, sz) {
  const mn = Math.min(sx, sy, sz); if (!(mn > 0.12)) return null; const c = Math.min(0.24, mn * 0.16), key = [sx, sy, sz].map((v) => Math.round(v * 20)).join(); let g = boxes.get(key); if (g) return g;
  const S = [sx, sy, sz], pos = [], nor = [], edge = [], h = [0.5, 0.5, 0.5], q = S.map((s) => 0.5 - c / s);
  const quad = (a, b, d, e, n, w) => { const N = n.map((v, k) => v * S[k]), L = Math.hypot(...N); for (const p of [a, b, d, a, d, e]) { pos.push(...p); nor.push(N[0] / L, N[1] / L, N[2] / L); edge.push(w); } };
  const face = (a, b, d, e, n, w) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]].map((v, k) => v * S[k]), v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]].map((x, k) => x * S[k]), cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0) quad(a, e, d, b, n, w); else quad(a, b, d, e, n, w); };
  const P = (i, vi, j, vj, k, vk) => { const o = [0, 0, 0]; o[i] = vi; o[j] = vj; o[k] = vk; return o; };
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, k = (i + 2) % 3;
    for (const s of [-1, 1]) { const n = [0, 0, 0]; n[i] = s; face(P(i, s * h[i], j, -q[j], k, -q[k]), P(i, s * h[i], j, q[j], k, -q[k]), P(i, s * h[i], j, q[j], k, q[k]), P(i, s * h[i], j, -q[j], k, q[k]), n, 0);
      for (const t of [-1, 1]) { const m = [0, 0, 0]; m[i] = s; m[j] = t; face(P(i, s * h[i], j, t * q[j], k, -q[k]), P(i, s * h[i], j, t * q[j], k, q[k]), P(i, s * q[i], j, t * h[j], k, q[k]), P(i, s * q[i], j, t * h[j], k, -q[k]), m, 1); } } }
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) { const p = [[a * h[0], b * q[1], d * q[2]], [a * q[0], b * h[1], d * q[2]], [a * q[0], b * q[1], d * h[2]]], T = a * b * d > 0 ? p : [p[0], p[2], p[1]], N = [a * S[0], b * S[1], d * S[2]], L = Math.hypot(...N); for (const v of T) { pos.push(...v); nor.push(N[0] / L, N[1] / L, N[2] / L); edge.push(1); } }
  g = fin(pos, nor, edge); boxes.set(key, g); return g;
}
// a unit rod (radius 0.5, height 1 along y) to be scaled to (d, len, d), with its rims taken off
export function chamferRod(d, len) {
  if (!(d > 0.3) || !(len > 0.2)) return null; const key = Math.round(d * 20) + ',' + Math.round(len * 20); let g = rods.get(key); if (g) return g;
  const n = d > 5 ? 28 : d > 2 ? 22 : 14, c = Math.min(0.26, d * 0.1, len * 0.3), r1 = 0.5 - c / d, y1 = 0.5 - c / len, pos = [], nor = [], edge = [];
  const V = (a, r, y, nr, ny, w) => { const N = [Math.cos(a) * nr * d, ny * len, Math.sin(a) * nr * d], L = Math.hypot(...N); pos.push(Math.cos(a) * r, y, Math.sin(a) * r); nor.push(N[0] / L, N[1] / L, N[2] / L); edge.push(w); };
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, m = (a + b) / 2;
    V(a, 0.5, -y1, 1, 0, 0); V(b, 0.5, y1, 1, 0, 0); V(b, 0.5, -y1, 1, 0, 0); V(a, 0.5, -y1, 1, 0, 0); V(a, 0.5, y1, 1, 0, 0); V(b, 0.5, y1, 1, 0, 0);
    V(a, 0.5, y1, 0.7, 0.7, 1); V(b, r1, 0.5, 0.7, 0.7, 1); V(b, 0.5, y1, 0.7, 0.7, 1); V(a, 0.5, y1, 0.7, 0.7, 1); V(a, r1, 0.5, 0.7, 0.7, 1); V(b, r1, 0.5, 0.7, 0.7, 1);
    V(a, r1, -0.5, 0.7, -0.7, 1); V(b, 0.5, -y1, 0.7, -0.7, 1); V(b, r1, -0.5, 0.7, -0.7, 1); V(a, r1, -0.5, 0.7, -0.7, 1); V(a, 0.5, -y1, 0.7, -0.7, 1); V(b, 0.5, -y1, 0.7, -0.7, 1);
    V(m, 0, 0.5, 0, 1, 0); V(b, r1, 0.5, 0, 1, 0); V(a, r1, 0.5, 0, 1, 0); V(m, 0, -0.5, 0, -1, 0); V(a, r1, -0.5, 0, -1, 0); V(b, r1, -0.5, 0, -1, 0); }
  g = fin(pos, nor, edge); rods.set(key, g); return g;
}
// marks the chamfers of an extruded piece (made along z, before it is turned): a face neither flat to the sides nor square to them
export function markEdges(g) { const n = g.attributes.normal, e = new Float32Array(n.count); for (let i = 0; i < n.count; i++) { const z = Math.abs(n.getZ(i)); e[i] = z > 0.2 && z < 0.97 ? 1 : 0; } g.setAttribute('aEdge', new THREE.BufferAttribute(e, 1)); return g; }

// ---- how shut in a point is
export const Occ = { tex: { value: null }, lo: { value: new THREE.Vector3() }, inv: { value: new THREE.Vector3() }, cell: { value: 1 }, on: { value: 0 } };
const cache = new Map();
const blank = (() => { const t = new THREE.Data3DTexture(new Uint8Array(2), 1, 1, 1); t.format = THREE.RGFormat; t.needsUpdate = true; return t; })(); Occ.tex.value = blank;
export function bindOcc(o) { if (!o) { Occ.on.value = 0; Occ.tex.value = blank; return; } Occ.on.value = 1; Occ.tex.value = o.tex; Occ.lo.value.copy(o.lo); Occ.inv.value.copy(o.inv); Occ.cell.value = o.cell; }
// meshes: what the gun is made of; toGun: from the world to the gun's own frame
export function occlusion(meshes, toGun, key) {
  if (cache.has(key)) { const o = cache.get(key); cache.delete(key); cache.set(key, o); return o; }
  const M = new THREE.Matrix4(), T = [], v = new THREE.Vector3(), lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9);
  for (const m of meshes) { const p = m.geometry.attributes.position, a = new Float32Array(p.count * 3); M.multiplyMatrices(toGun, m.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; lo.min(v); hi.max(v); } T.push([a, m.geometry.index ? m.geometry.index.array : null, p.count]); }
  if (!(hi.x > lo.x)) return null;
  const s = hi.clone().sub(lo), cell = Math.max(0.5, s.x / 60, s.y / 60, s.z / 110), pad = 4; lo.addScalar(-pad * cell); const nx = Math.min(72, Math.ceil(s.x / cell) + pad * 2 + 1), ny = Math.min(72, Math.ceil(s.y / cell) + pad * 2 + 1), nz = Math.min(122, Math.ceil(s.z / cell) + pad * 2 + 1), N = nx * ny * nz, g = new Float32Array(N), ic = 1 / cell;
  const put = (x, y, z) => { const i = ((x - lo.x) * ic) | 0, j = ((y - lo.y) * ic) | 0, k = ((z - lo.z) * ic) | 0; if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz) g[i + nx * (j + ny * k)] = 1; };
  for (const [a, I, n] of T) for (let q = 0, c = I ? I.length : n; q + 2 < c; q += 3) {
    const A = (I ? I[q] : q) * 3, B = (I ? I[q + 1] : q + 1) * 3, C = (I ? I[q + 2] : q + 2) * 3, ax = a[A], ay = a[A + 1], az = a[A + 2], ux = a[B] - ax, uy = a[B + 1] - ay, uz = a[B + 2] - az, wx = a[C] - ax, wy = a[C + 1] - ay, wz = a[C + 2] - az;
    const L = Math.max(Math.hypot(ux, uy, uz), Math.hypot(wx, wy, wz), Math.hypot(ux - wx, uy - wy, uz - wz)), m = Math.min(260, Math.ceil(L * ic * 1.5));
    if (m <= 1) { put(ax, ay, az); continue; } for (let i = 0; i <= m; i++) for (let j = 0; i + j <= m; j++) { const e = i / m, f = j / m; put(ax + ux * e + wx * f, ay + uy * e + wy * f, az + uz * e + wz * f); } }
  const line = new Float32Array(130), blur = (src, r) => { const o = src.slice(), w = 1 / (2 * r + 1); for (const [n, st, n1, s1, n2, s2] of [[nx, 1, ny, nx, nz, nx * ny], [ny, nx, nx, 1, nz, nx * ny], [nz, nx * ny, nx, 1, ny, nx]]) for (let b = 0; b < n2; b++) for (let a = 0; a < n1; a++) { const o0 = a * s1 + b * s2; for (let i = 0; i < n; i++) line[i] = o[o0 + i * st]; let sum = 0; for (let i = 0; i <= r && i < n; i++) sum += line[i]; for (let i = 0; i < n; i++) { o[o0 + i * st] = sum * w; if (i + r + 1 < n) sum += line[i + r + 1]; if (i - r >= 0) sum -= line[i - r]; } } return o; };
  const near = blur(blur(g, 1), 1), wide = blur(blur(near, 2), 2), D = new Uint8Array(N * 2); for (let i = 0; i < N; i++) { D[i * 2] = Math.min(255, near[i] * 255); D[i * 2 + 1] = Math.min(255, wide[i] * 510); }
  const tex = new THREE.Data3DTexture(D, nx, ny, nz); tex.format = THREE.RGFormat; tex.type = THREE.UnsignedByteType; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  const o = { tex, lo: lo.clone(), inv: new THREE.Vector3(ic / nx, ic / ny, ic / nz), cell }; cache.set(key, o); if (cache.size > 40) {   /* (NOTES 590: it kept 10; in co-op, with the menu's pictures of other guns, your own fell out of it and were worked out again at a swap: up to 0.4 s) */ const k = cache.keys().next().value; cache.get(k).tex.dispose(); cache.delete(k); } return o;
}
