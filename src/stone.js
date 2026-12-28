// (NOTES 501) Carved things that do not bend: what tools/blender/hold_men.py makes (public/beh_*.json, the same file as a boned body), one plain mesh to a
// bone. stone('man') gives a promise of { bone: geometry }, points; stoneMat() what they are drawn with: the grain is in the pieces, uColor lays another
// stone over it.
import * as THREE from 'three';
import { loadRig } from './rigged.js';
import { toonMaterial } from './render.js';

const CACHE = new Map();
export function stone(name) {
  if (CACHE.has(name)) return CACHE.get(name);
  const p = loadRig(name).then((D) => {
    if (!D) { CACHE.delete(name); return null; } const out = { points: D.points, n: D.n }, own = D.bones.map(() => []), at = new Int32Array(D.n).fill(-1), of = new Uint8Array(D.n); for (let i = 0; i < D.n; i++) of[i] = D.bi[i * 4];
    for (let i = 0; i < D.n; i++) { at[i] = own[of[i]].length; own[of[i]].push(i); }
    const ix = D.bones.map(() => []); for (let t = 0; t < D.idx.length; t += 3) { const b = of[D.idx[t]]; ix[b].push(at[D.idx[t]], at[D.idx[t + 1]], at[D.idx[t + 2]]); }
    D.bones.forEach((b, k) => {
      const L = own[k], g = new THREE.BufferGeometry(); if (!L.length) return; const cut = (A, n) => { const o = new A.constructor(L.length * n); L.forEach((i, j) => { for (let q = 0; q < n; q++) o[j * n + q] = A[i * n + q]; }); return o; };
      g.setAttribute('position', new THREE.BufferAttribute(cut(D.P, 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(cut(D.N, 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(cut(D.C, 3), 3)); if (D.tx) g.setAttribute('aTex', new THREE.BufferAttribute(cut(D.tx, 4), 4)); g.setIndex(new THREE.BufferAttribute(L.length < 65536 ? new Uint16Array(ix[k]) : new Uint32Array(ix[k]), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); out[b] = g;
    }); return out;
  });
  CACHE.set(name, p); return p;
}
export const stoneMat = (color = 0xffffff, o = {}) => toonMaterial({ vcol: true, carve: true, hewn: 2, color, ...o });
