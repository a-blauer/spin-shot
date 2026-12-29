// (NOTES 550) Roots that bend: two pieces of beh_moth.json ('root' with all its thorns, 'vine' with less to it), each laid along whatever way it is told, every frame that it is wanted.
// add() takes the places it goes by; it finds a smooth way through them, and every corner of the piece goes along with it.
import * as THREE from 'three';
import { stone, stoneMat } from './stone.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), RG = 24, FN = 72;
const C = new Float32Array((RG + 1) * 3), T = new Float32Array((RG + 1) * 3), N = new Float32Array((RG + 1) * 3), B = new Float32Array((RG + 1) * 3), R = new Float32Array(RG + 1), FP = new Float32Array((FN + 1) * 3), FL = new Float32Array(FN + 1);

// the way through these places, by its length: C where, T which way, N and B across. from, to: which part of it
function way(P, from, to, tw) {
  const n = P.length - 1, at = (i) => P[i < 0 ? 0 : i > n ? n : i]; let len = 0;
  for (let k = 0; k <= FN; k++) { const f = k / FN * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), t2 = t * t, t3 = t2 * t, w0 = -0.5 * t3 + t2 - 0.5 * t, w1 = 1.5 * t3 - 2.5 * t2 + 1, w2 = -1.5 * t3 + 2 * t2 + 0.5 * t, w3 = 0.5 * t3 - 0.5 * t2; const x = a.x * w0 + b.x * w1 + c.x * w2 + d.x * w3, y = a.y * w0 + b.y * w1 + c.y * w2 + d.y * w3, z = a.z * w0 + b.z * w1 + c.z * w2 + d.z * w3, o = k * 3; FP[o] = x; FP[o + 1] = y; FP[o + 2] = z; if (k) len += Math.hypot(x - FP[o - 3], y - FP[o - 2], z - FP[o - 1]); FL[k] = len; }
  const L0 = len * from, L1 = len * to; let j = 0; for (let i = 0; i <= RG; i++) { const want = L0 + (L1 - L0) * i / RG; while (j < FN - 1 && FL[j + 1] < want) j++; const u = clamp((want - FL[j]) / (FL[j + 1] - FL[j] || 1), 0, 1), o = i * 3, q = j * 3; for (let k = 0; k < 3; k++) C[o + k] = FP[q + k] + (FP[q + 3 + k] - FP[q + k]) * u; }
  let nx = 0, ny = 0, nz = 0; for (let i = 0; i <= RG; i++) {
    const o = i * 3, a = Math.max(0, i - 1) * 3, b = Math.min(RG, i + 1) * 3; let x = C[b] - C[a], y = C[b + 1] - C[a + 1], z = C[b + 2] - C[a + 2]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; if (!i) { if (Math.abs(y) < 0.9) { nx = -x * y; ny = 1 - y * y; nz = -z * y; } else { nx = 1 - x * x; ny = -x * y; nz = -x * z; } const q = Math.hypot(nx, ny, nz) || 1; nx /= q; ny /= q; nz /= q; if (tw) { const bx = y * nz - z * ny, by = z * nx - x * nz, bz = x * ny - y * nx, c = Math.cos(tw), s = Math.sin(tw); nx = nx * c + bx * s; ny = ny * c + by * s; nz = nz * c + bz * s; } }
    const d = nx * x + ny * y + nz * z; nx -= d * x; ny -= d * y; nz -= d * z; const q = Math.hypot(nx, ny, nz) || 1; nx /= q; ny /= q; nz /= q; T[o] = x; T[o + 1] = y; T[o + 2] = z; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; B[o] = y * nz - z * ny; B[o + 1] = z * nx - x * nz; B[o + 2] = x * ny - y * nx;
  }
  return L1 - L0;
}

export class Roots {
  constructor(parent, big = 6, small = 18) { this.G = new THREE.Group(); parent.add(this.G); this.max = [big, small]; this.L = [[], []]; this.n = [0, 0]; this.Q = null; stone('moth').then((Q) => { if (Q && this.G) { this.mat = stoneMat(0xffffff); this.mat.uniforms.uColor.value.setRGB(1.45, 1.38, 1.32); this.Q = [Q.root, Q.vine]; Q.root.userData.keep = Q.vine.userData.keep = true; } }); }
  begin() { this.n[0] = this.n[1] = 0; }
  // P: places it goes by (two or more). r0, r1: how thick at its foot and at its tip. o.to: how much of the way is there yet (0 to 1), o.from; o.big: with all its thorns; o.tw: turned about itself; o.pt: how long its point is, as part of it; o.foot: how it spreads at the foot
  add(P, r0, r1 = r0 * 0.4, { from = 0, to = 1, big = false, tw = 0, pt = 0.22, foot = 0.35 } = {}) {
    const k = big ? 0 : 1; if (!this.Q || this.n[k] >= this.max[k] || to - from < 0.004) return; const i = this.n[k]++; let q = this.L[k][i];
    if (!q) { const s = this.Q[k], g = new THREE.BufferGeometry(), n = s.attributes.position.count; g.setIndex(s.index); for (const a of ['color', 'aTex']) if (s.attributes[a]) g.setAttribute(a, s.attributes[a]); const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3), m = new THREE.BufferAttribute(new Float32Array(n * 3), 3); p.setUsage(THREE.DynamicDrawUsage); m.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', p); g.setAttribute('normal', m); g.boundingSphere = new THREE.Sphere(V3(), 1e6); const M = new THREE.Mesh(g, this.mat); M.frustumCulled = false; this.G.add(M); q = this.L[k][i] = { M, p, m, s, n }; }
    way(P, from, to, tw); for (let j = 0; j <= RG; j++) { const v = j / RG, e = v > 1 - pt ? Math.sqrt(Math.max(0, 1 - ((v - 1 + pt) / pt) ** 2)) : 1; R[j] = (r0 + (r1 - r0) * v) * Math.max(0.03, e) * (1 + foot * Math.exp(-v * 13)) / 50; }
    const sp = q.s.attributes.position.array, sn = q.s.attributes.normal.array, op = q.p.array, on = q.m.array; for (let j = 0, e = q.n * 3; j < e; j += 3) {
      const f = clamp(sp[j + 1] / 1000, 0, 1) * RG, a = Math.min(RG - 1, f | 0), t = f - a, u = 1 - t, o = a * 3, w = o + 3, r = R[a] * u + R[a + 1] * t, x = sp[j] * r, z = sp[j + 2] * r, nx = sn[j], ny = sn[j + 1], nz = sn[j + 2];
      for (let c = 0; c < 3; c++) { const X = N[o + c] * u + N[w + c] * t, Z = B[o + c] * u + B[w + c] * t; op[j + c] = C[o + c] * u + C[w + c] * t + X * x + Z * z; on[j + c] = X * nx + (T[o + c] * u + T[w + c] * t) * ny + Z * nz; }
    }
    q.p.needsUpdate = q.m.needsUpdate = true; q.M.visible = true;
  }
  // one that stays as it is laid: a thing of its own, or null while the pieces are still being fetched
  fix(P, r0, r1, o = {}) { if (!this.Q) return null; const k = o.big ? 0 : 1, n = this.n[k]; this.n[k] = 0; this.add(P, r0, r1, o); this.n[k] = n; const q = this.L[k][0], g = new THREE.BufferGeometry(); g.setIndex(q.s.index); for (const a of ['color', 'aTex']) g.setAttribute(a, q.s.attributes[a]); g.setAttribute('position', new THREE.BufferAttribute(q.p.array.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(q.m.array.slice(), 3)); g.computeBoundingSphere(); const M = new THREE.Mesh(g, this.mat); this.G.add(M); (this.own ||= []).push(M); return M; }
  end() { for (const k of [0, 1]) for (let i = this.n[k]; i < this.L[k].length; i++) this.L[k][i].M.visible = false; }
  dispose() { for (const M of this.own || []) M.geometry.dispose(); for (const L of this.L) for (const q of L) q.M.geometry.dispose(); if (this.mat) this.mat.dispose(); this.G.removeFromParent(); this.G = null; }
}
