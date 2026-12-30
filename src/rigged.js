// Boned Behemoth models (NOTES 236). A Behemoth's body is one sculpted, painted mesh made in Blender
// (tools/blender/rig.py, beh_*.py -> public/beh_<name>.json): positions, normals, colours, and for every vertex up to four
// bones and how much it follows each. The fight already works out where each of its parts is every frame (the torso, the
// head, each length of an arm or a spine); those matrices are the bones. Here the mesh is bent to them on the CPU (about
// 17,000 vertices: roughly a millisecond on a desktop, a few on a phone), with no change to any shader. A pose whose
// bones have not moved since the last one is skipped, and a vertex that follows one bone takes the short way.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { bakeAO } from './ao.js';
import { SORTS } from './sorts.js';
// (NOTES 370) each one's hide: how fine its grain is, the light in its veins, how wet it is, (and how strong the light along its edge)
const HIDE = { bell: [0.0042, [0.15, 0.8, 0.62], 1], bloom: [0.012, [0, 0, 0], 0.12, 0.3], wither: [0.012, [0, 0, 0], 0.04, 0.3], toad: [0.011, [0, 0, 0], 0.4, 0.3], stag: [0.011, [0, 0, 0], 0.08, 0.25], hart: [0.011, [0, 0, 0], 0.05, 0.25] };

// (NOTES 487) the corners that follow one bone come first, bone by bone: pose() then runs through each bone's own with its matrix in hand,
// which is what lets a carved model (plates that are stiff, tools/blender/carve.py) have twice the corners for less time
function byBone(D) {
  const { n, bi, bw } = D, nb = D.bones.length, one = (i) => bw[i * 4] === 255, cnt = new Uint32Array(nb + 1); for (let i = 0; i < n; i++) cnt[one(i) ? bi[i * 4] : nb]++;
  const at = new Uint32Array(nb + 1), runs = []; for (let b = 0, k = 0; b <= nb; b++) { at[b] = k; if (b < nb && cnt[b]) runs.push([b, k, k + cnt[b]]); k += cnt[b]; } D.runs = runs; D.solo = at[nb];
  const to = new Uint32Array(n); for (let i = 0; i < n; i++) to[i] = at[one(i) ? bi[i * 4] : nb]++; const mv = (A, k) => { if (!A) return A; const o = new A.constructor(A.length); for (let i = 0; i < n; i++) { const p = i * k, q = to[i] * k; for (let j = 0; j < k; j++) o[q + j] = A[p + j]; } return o; };
  D.P = mv(D.P, 3); D.N = mv(D.N, 3); D.C = mv(D.C, 3); D.bi = mv(bi, 4); D.bw = mv(bw, 4); D.tx = mv(D.tx, 4); for (let i = 0; i < D.idx.length; i++) D.idx[i] = to[D.idx[i]]; return D;
}
const CACHE = new Map();
const bytes = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
// (NOTES 493) a body whose middle is the same over and over (the worm's rings: points.rep = [first bone, last bone, how long that stretch is], points.runs = which
// corners are before it, in it and after it) may have that stretch laid end to end `times` over: longer, from the same file
function longer(D, times) {
  const { rep, runs } = D.points; if (times < 2 || !rep || !runs) return D; const [b0, b1, len] = rep, nb = b1 - b0 + 1, n = D.n, kind = new Uint8Array(n); for (const [a, b, k] of runs) kind.fill(k, a, b); const at = [new Int32Array(n)], src = [], cp = [];
  for (let i = 0; i < n; i++) { at[0][i] = src.length; src.push(i); cp.push(kind[i] === 2 ? times - 1 : 0); } for (let c = 1; c < times; c++) { at[c] = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) if (kind[i] === 1) { at[c][i] = src.length; src.push(i); cp.push(c); } }
  const m = src.length, mk = (A, k, f) => { if (!A) return A; const o = new A.constructor(m * k); for (let q = 0; q < m; q++) for (let j = 0; j < k; j++) o[q * k + j] = f ? f(A[src[q] * k + j], j, q) : A[src[q] * k + j]; return o; }, idx = [];
  for (let t = 0; t < D.idx.length; t += 3) { const a = D.idx[t], b = D.idx[t + 1], c = D.idx[t + 2]; idx.push(a, b, c); if (kind[a] === 1) for (let q = 1; q < times; q++) idx.push(at[q][a], at[q][b], at[q][c]); }
  const P = mk(D.P, 3, (v, j, q) => (j === 2 ? v - cp[q] * len : v)), bi = mk(D.bi, 4, (v, j, q) => (D.bw[src[q] * 4 + j] ? v + (cp[q] ? cp[q] * nb : 0) : 0)), bones = [...D.bones]; for (let i = 0; i < nb * (times - 1); i++) bones.push('s' + (bones.length - b0 + (b0 - D.bones.indexOf('s0'))));
  return { ...D, n: m, P, N: mk(D.N, 3), C: mk(D.C, 3), tx: mk(D.tx, 4), bi, bw: mk(D.bw, 4), idx: new Uint32Array(idx), bones };
}
// (NOTES 550) what a level itself has asked for (not what is only fetched ahead) and is not there yet: the loading screen stays until it is, so that nobody steps into the picture late
const WANT = new Set(); export const rigsBusy = () => WANT.size > 0;
export function loadRig(file, times = 1, ahead = false) {
  const name = times > 1 ? file + '|' + times : file; if (!CACHE.has(name)) CACHE.set(name, fetch('beh_' + file + '.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then((j) => {
    const pos = new Int16Array(bytes(j.pos).buffer), nrm = new Int8Array(bytes(j.nrm).buffer), col = bytes(j.col), n = j.n;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    const u = j.u || 1; for (let i = 0; i < n * 3; i++) { P[i] = pos[i] / u; N[i] = nrm[i] / 127; C[i] = col[i] / 255; }   // u: a small body is kept in fractions of a unit
    try { if (u === 1 && !j.tx) bakeAO(P, N, C); } catch (e) { /* as painted */ }   // (NOTES 487) a carved model (carve.py) brings its shade with it, and tx: the grain of each piece
    return byBone(longer({ name: file, bones: j.bones, n, P, N, C, tx: j.tx ? new Int16Array(bytes(j.tx).buffer) : null, bi: bytes(j.bi), bw: bytes(j.bw), idx: j.ix ? new Uint32Array(new Uint16Array(bytes(j.ix).buffer)) : new Uint32Array(bytes(j.idx).buffer), points: j.points || {}, two: !!j.two, set: j.set || 0 }, times));
  }).catch((e) => { console.warn('beh_' + file + '.json did not load; the built-in body is used', e); CACHE.delete(name); return null; }));
  const p = CACHE.get(name); if (!ahead && !WANT.has(p)) { const off = () => WANT.delete(p); WANT.add(p); p.then(off, off); } return p;
}
// (NOTES 501) what a level is made of or fought with, fetched while it is still being picked, one after the other, so that it stands there when you come in
const AHEAD = { wood: ['old', 'birch', 'willow'], court: ['keep'], reed: ['pike', 'toad'], oak: ['stag', 'hart'], crown: ['bloom', 'wither', 'twins', 'hart'], mine: ['worm'], caves: ['worm'], hold: ['post', 'elder0', 'elder1', 'man', 'manroots', 'coin', 'hare', 'spout', 'king', 'player', 'playerroots', 'tomb'], cata: ['mole', 'first', 'sarco', 'skull', 'warden', 'censer', 'elder0', 'elder1', 'king'], cistern: ['levi', 'cis', 'spout'], abbey: ['gilt'], garden: ['drake'], pit: ['mother', 'moth', 'keep', 'levi', 'bloom', 'wither', 'drake'] };
export function fetchAhead(key) { const L = AHEAD[key]; if (!L) return; delete AHEAD[key]; (async () => { for (const n of L) { await loadRig(n, 1, true); await new Promise((r) => setTimeout(r, 40)); } })(); }

export class Rigged {
  constructor(D) {
    this.D = D; const n = D.n;
    const g = (this.geo = new THREE.BufferGeometry());
    this.pos = new THREE.BufferAttribute(new Float32Array(D.P), 3); this.nrm = new THREE.BufferAttribute(new Float32Array(D.N), 3);
    this.pos.setUsage(THREE.DynamicDrawUsage); this.nrm.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pos); g.setAttribute('normal', this.nrm); g.setAttribute('color', new THREE.BufferAttribute(D.C, 3)); g.setIndex(new THREE.BufferAttribute(D.idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const H = HIDE[D.name]; g.setAttribute('aRest', new THREE.BufferAttribute(D.P, 3)); if (D.tx) g.setAttribute('aTex', new THREE.BufferAttribute(D.tx, 4)); const mat = toonMaterial({ vcol: true, hide: !!H, carve: D.tx ? D.set || 1 : false, double: !!D.two }); if (H) { mat.uniforms.uHide = { value: new THREE.Vector3(H[0], H[2], H[3] ?? 1) }; mat.uniforms.uVein = { value: new THREE.Vector3(...H[1]) }; }
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
    this.inv = D.bones.map(() => new THREE.Matrix4()); this.M = new Float32Array(D.bones.length * 12); this._m = new THREE.Matrix4(); this.bound = false;
    this.w = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) this.w[i] = D.bw[i] / 255;
    this.last = new Float32Array(D.bones.length * 12).fill(NaN);
  }
  // the bones' matrices while the model stands as it was sculpted
  bind(mats) { if (mats.length !== this.inv.length) throw new Error('rig: ' + mats.length + ' bones given, ' + this.inv.length + ' in the model'); mats.forEach((m, i) => this.inv[i].copy(m).invert()); this.bound = true; }
  // the bones' matrices now (in the frame the mesh is drawn in)
  pose(mats) {
    if (!this.bound) return; const M = this.M, m = this._m, nb = this.inv.length;
    for (let b = 0; b < nb; b++) { const e = m.multiplyMatrices(mats[b], this.inv[b]).elements, o = b * 12; M[o] = e[0]; M[o + 1] = e[1]; M[o + 2] = e[2]; M[o + 3] = e[4]; M[o + 4] = e[5]; M[o + 5] = e[6]; M[o + 6] = e[8]; M[o + 7] = e[9]; M[o + 8] = e[10]; M[o + 9] = e[12]; M[o + 10] = e[13]; M[o + 11] = e[14]; }
    { const L = this.last; let same = true; for (let i = 0; i < M.length; i++) if (Math.abs(M[i] - L[i]) > 1e-4 || L[i] !== L[i]) { same = false; break; } if (same) return; L.set(M); }
    const P = this.D.P, N = this.D.N, bi = this.D.bi, w = this.w, op = this.pos.array, on = this.nrm.array, n = this.D.n;
    for (const [b, i0, i1] of this.D.runs) {   // stiff: one matrix for all of them (turned, moved, perhaps scaled the same every way)
      const o = b * 12, m0 = M[o], m1 = M[o + 1], m2 = M[o + 2], m3 = M[o + 3], m4 = M[o + 4], m5 = M[o + 5], m6 = M[o + 6], m7 = M[o + 7], m8 = M[o + 8], m9 = M[o + 9], ma = M[o + 10], mb = M[o + 11], k = 1 / (Math.sqrt(m0 * m0 + m1 * m1 + m2 * m2) || 1);
      for (let i = i0 * 3, e = i1 * 3; i < e; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], nx = N[i] * k, ny = N[i + 1] * k, nz = N[i + 2] * k; op[i] = m0 * x + m3 * y + m6 * z + m9; op[i + 1] = m1 * x + m4 * y + m7 * z + ma; op[i + 2] = m2 * x + m5 * y + m8 * z + mb; on[i] = m0 * nx + m3 * ny + m6 * nz; on[i + 1] = m1 * nx + m4 * ny + m7 * nz; on[i + 2] = m2 * nx + m5 * ny + m8 * nz; }
    }
    for (let i = this.D.solo; i < n; i++) {
      const i3 = i * 3, i4 = i * 4;
      let a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0, h = 0, k = 0, tx = 0, ty = 0, tz = 0;
      for (let j = 0; j < 4; j++) { const wt = w[i4 + j]; if (wt === 0) continue; const o = bi[i4 + j] * 12; a += M[o] * wt; b += M[o + 1] * wt; c += M[o + 2] * wt; d += M[o + 3] * wt; e += M[o + 4] * wt; f += M[o + 5] * wt; g += M[o + 6] * wt; h += M[o + 7] * wt; k += M[o + 8] * wt; tx += M[o + 9] * wt; ty += M[o + 10] * wt; tz += M[o + 11] * wt; }
      const x = P[i3], y = P[i3 + 1], z = P[i3 + 2]; op[i3] = a * x + d * y + g * z + tx; op[i3 + 1] = b * x + e * y + h * z + ty; op[i3 + 2] = c * x + f * y + k * z + tz;
      const nx = N[i3], ny = N[i3 + 1], nz = N[i3 + 2]; let rx = a * nx + d * ny + g * nz, ry = b * nx + e * ny + h * nz, rz = c * nx + f * ny + k * nz; const L = 1 / (Math.sqrt(rx * rx + ry * ry + rz * rz) || 1); on[i3] = rx * L; on[i3 + 1] = ry * L; on[i3 + 2] = rz * L;
    }
    this.pos.needsUpdate = true; this.nrm.needsUpdate = true;
  }
  dispose() { this.geo.dispose(); this.mesh.material.dispose(); }
}
SORTS.push(() => { const g = new THREE.PlaneGeometry(1, 1); return [[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 0, 0]].map(([h, c, d]) => new THREE.Mesh(g, toonMaterial({ vcol: true, hide: !!h, carve: !!c, double: !!d }))); });
