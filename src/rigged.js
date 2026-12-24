// Boned Behemoth models (NOTES 236). A Behemoth's body is one sculpted, painted mesh made in Blender
// (tools/blender/rig.py, beh_*.py -> public/beh_<name>.json): positions, normals, colours, and for every vertex up to four
// bones and how much it follows each. The fight already works out where each of its parts is every frame (the torso, the
// head, each length of an arm or a spine); those matrices are the bones. Here the mesh is bent to them on the CPU (about
// 17,000 vertices: roughly a millisecond on a desktop, a few on a phone), with no change to any shader. A pose whose
// bones have not moved since the last one is skipped, and a vertex that follows one bone takes the short way.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { bakeAO } from './ao.js';
// (NOTES 370) each one's hide: how fine its grain is, the light in its veins, how wet it is, (and how strong the light along its edge)
const HIDE = { mold: [0.0011, [0.45, 0.95, 0.15], 0], hive: [0.0036, [0.75, 0.95, 0.2], 0.5], bell: [0.0042, [0.15, 0.8, 0.62], 1], bloom: [0.0042, [1, 0.3, 0.5], 0.25], wither: [0.0042, [0.95, 0.62, 0.2], 0], toad: [0.011, [0, 0, 0], 0.4, 0.3], stag: [0.011, [0, 0, 0], 0.08, 0.25], hart: [0.011, [0, 0, 0], 0.05, 0.25] };

const CACHE = new Map();
const bytes = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
export function loadRig(name) {
  if (!CACHE.has(name)) CACHE.set(name, fetch('beh_' + name + '.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then((j) => {
    const pos = new Int16Array(bytes(j.pos).buffer), nrm = new Int8Array(bytes(j.nrm).buffer), col = bytes(j.col), n = j.n;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    const u = j.u || 1; for (let i = 0; i < n * 3; i++) { P[i] = pos[i] / u; N[i] = nrm[i] / 127; C[i] = col[i] / 255; }   // u: a small body is kept in fractions of a unit
    try { if (u === 1) bakeAO(P, N, C); } catch (e) { /* as painted */ }
    return { name, bones: j.bones, n, P, N, C, bi: bytes(j.bi), bw: bytes(j.bw), idx: new Uint32Array(bytes(j.idx).buffer), points: j.points || {} };
  }).catch((e) => { console.warn('beh_' + name + '.json did not load; the built-in body is used', e); CACHE.delete(name); return null; }));
  return CACHE.get(name);
}

export class Rigged {
  constructor(D) {
    this.D = D; const n = D.n;
    const g = (this.geo = new THREE.BufferGeometry());
    this.pos = new THREE.BufferAttribute(new Float32Array(D.P), 3); this.nrm = new THREE.BufferAttribute(new Float32Array(D.N), 3);
    this.pos.setUsage(THREE.DynamicDrawUsage); this.nrm.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pos); g.setAttribute('normal', this.nrm); g.setAttribute('color', new THREE.BufferAttribute(D.C, 3)); g.setIndex(new THREE.BufferAttribute(D.idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const H = HIDE[D.name]; g.setAttribute('aRest', new THREE.BufferAttribute(D.P, 3)); const mat = toonMaterial({ vcol: true, hide: !!H }); if (H) { mat.uniforms.uHide = { value: new THREE.Vector3(H[0], H[2], H[3] ?? 1) }; mat.uniforms.uVein = { value: new THREE.Vector3(...H[1]) }; }
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
    this.inv = D.bones.map(() => new THREE.Matrix4()); this.M = new Float32Array(D.bones.length * 12); this._m = new THREE.Matrix4(); this.bound = false;
    this.w = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) this.w[i] = D.bw[i] / 255;
    this.one = new Uint8Array(n); for (let i = 0; i < n; i++) this.one[i] = D.bw[i * 4] === 255 ? 1 : 0;   // follows a single bone
    this.last = new Float32Array(D.bones.length * 12).fill(NaN);
  }
  // the bones' matrices while the model stands as it was sculpted
  bind(mats) { if (mats.length !== this.inv.length) throw new Error('rig: ' + mats.length + ' bones given, ' + this.inv.length + ' in the model'); mats.forEach((m, i) => this.inv[i].copy(m).invert()); this.bound = true; }
  // the bones' matrices now (in the frame the mesh is drawn in)
  pose(mats) {
    if (!this.bound) return; const M = this.M, m = this._m, nb = this.inv.length;
    for (let b = 0; b < nb; b++) { const e = m.multiplyMatrices(mats[b], this.inv[b]).elements, o = b * 12; M[o] = e[0]; M[o + 1] = e[1]; M[o + 2] = e[2]; M[o + 3] = e[4]; M[o + 4] = e[5]; M[o + 5] = e[6]; M[o + 6] = e[8]; M[o + 7] = e[9]; M[o + 8] = e[10]; M[o + 9] = e[12]; M[o + 10] = e[13]; M[o + 11] = e[14]; }
    { const L = this.last; let same = true; for (let i = 0; i < M.length; i++) if (Math.abs(M[i] - L[i]) > 1e-4 || L[i] !== L[i]) { same = false; break; } if (same) return; L.set(M); }
    const one = this.one; const P = this.D.P, N = this.D.N, bi = this.D.bi, w = this.w, op = this.pos.array, on = this.nrm.array, n = this.D.n;
    for (let i = 0; i < n; i++) {
      const i3 = i * 3, i4 = i * 4;
      if (one[i]) { const o = bi[i4] * 12, x = P[i3], y = P[i3 + 1], z = P[i3 + 2], nx = N[i3], ny = N[i3 + 1], nz = N[i3 + 2]; op[i3] = M[o] * x + M[o + 3] * y + M[o + 6] * z + M[o + 9]; op[i3 + 1] = M[o + 1] * x + M[o + 4] * y + M[o + 7] * z + M[o + 10]; op[i3 + 2] = M[o + 2] * x + M[o + 5] * y + M[o + 8] * z + M[o + 11];
        const rx = M[o] * nx + M[o + 3] * ny + M[o + 6] * nz, ry = M[o + 1] * nx + M[o + 4] * ny + M[o + 7] * nz, rz = M[o + 2] * nx + M[o + 5] * ny + M[o + 8] * nz, L = Math.hypot(rx, ry, rz) || 1; on[i3] = rx / L; on[i3 + 1] = ry / L; on[i3 + 2] = rz / L; continue; }
      let a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0, h = 0, k = 0, tx = 0, ty = 0, tz = 0;
      for (let j = 0; j < 4; j++) { const wt = w[i4 + j]; if (wt === 0) continue; const o = bi[i4 + j] * 12; a += M[o] * wt; b += M[o + 1] * wt; c += M[o + 2] * wt; d += M[o + 3] * wt; e += M[o + 4] * wt; f += M[o + 5] * wt; g += M[o + 6] * wt; h += M[o + 7] * wt; k += M[o + 8] * wt; tx += M[o + 9] * wt; ty += M[o + 10] * wt; tz += M[o + 11] * wt; }
      const x = P[i3], y = P[i3 + 1], z = P[i3 + 2]; op[i3] = a * x + d * y + g * z + tx; op[i3 + 1] = b * x + e * y + h * z + ty; op[i3 + 2] = c * x + f * y + k * z + tz;
      const nx = N[i3], ny = N[i3 + 1], nz = N[i3 + 2]; let rx = a * nx + d * ny + g * nz, ry = b * nx + e * ny + h * nz, rz = c * nx + f * ny + k * nz; const L = Math.hypot(rx, ry, rz) || 1; on[i3] = rx / L; on[i3 + 1] = ry / L; on[i3 + 2] = rz / L;
    }
    this.pos.needsUpdate = true; this.nrm.needsUpdate = true;
  }
  dispose() { this.geo.dispose(); this.mesh.material.dispose(); }
}
