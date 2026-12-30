// (NOTES 580) One of the folk cast in gold: the whole of him, or a part, as he stands in a pose, out of the same carving he is drawn with (folk.js), in the gold of the dragon's hoard (render.js LX_GOLD: kind 3). The king's statue
// of himself, the masks he has had nailed over the dwarves' faces, the fist on his mace.
//   gilded('King', step of detail, his bones' matrices, { bones: only what hangs mostly on these, at: a matrix over all of it, flat: how deep it is left (a mask), red: how much of the red of his cloak stays in it })
import * as THREE from 'three';
import { FOLK } from './folk.js';
import { toonMaterial } from './render.js';
import { geoLook } from './world.js';

const rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], GOLD = [0x6e4418, 0xb07424, 0xe2a432, 0xf2bc42, 0xffdc80].map(rgb), RED = [0x5c141c, 0xa81e2c, 0xd8404a].map(rgb);
const ramp = (L, k) => { const x = Math.max(0, Math.min(0.9999, k)) * (L.length - 1), i = Math.floor(x), f = x - i; return [0, 1, 2].map((q) => L[i][q] + (L[i + 1][q] - L[i][q]) * f); };
export function gilded(name, lod, M, { bones = null, at = null, red = 1 } = {}) {
  const F = FOLK.get(name); if (!F) return null; const S = F.skins[Math.min(lod, F.skins.length - 1)], P = S.position.array, N = S.normal.array, C = S.color.array, W = S.aW.array, B = S.aBi.array, K = S.aBw.array, n = S.position.count, on = bones && new Set(bones), map = new Int32Array(n).fill(-1), L = [];
  for (let i = 0; i < n; i++) { if (on) { let w = 0; for (let j = 0; j < 4; j++) if (on.has(B[i * 4 + j])) w += K[i * 4 + j]; if (w < 128) continue; } map[i] = L.length; L.push(i); }
  const pos = new Float32Array(L.length * 3), nor = new Float32Array(L.length * 3), col = new Float32Array(L.length * 3), kind = new Float32Array(L.length), v = new THREE.Vector3(), q = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), nm = at && new THREE.Matrix3().getNormalMatrix(at);
  L.forEach((i, k) => {
    v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); q.set(N[i * 4], N[i * 4 + 1], N[i * 4 + 2]); a.set(0, 0, 0); b.set(0, 0, 0); let s = 0;
    for (let j = 0; j < 4; j++) { const w = K[i * 4 + j]; if (!w) continue; s += w; const e = M[B[i * 4 + j]].elements; a.x += w * (e[0] * v.x + e[4] * v.y + e[8] * v.z + e[12]); a.y += w * (e[1] * v.x + e[5] * v.y + e[9] * v.z + e[13]); a.z += w * (e[2] * v.x + e[6] * v.y + e[10] * v.z + e[14]); b.x += w * (e[0] * q.x + e[4] * q.y + e[8] * q.z); b.y += w * (e[1] * q.x + e[5] * q.y + e[9] * q.z); b.z += w * (e[2] * q.x + e[6] * q.y + e[10] * q.z); }
    a.divideScalar(s || 1); if (at) { a.applyMatrix4(at); b.applyMatrix3(nm); } b.normalize(); pos.set([a.x, a.y, a.z], k * 3); nor.set([b.x, b.y, b.z], k * 3);
    // what was dark in him is deep in the gold, what was light is where it has been rubbed
    const d = W[i * 4] / 255, kd = Math.floor(W[i * 4 + 1] / 40 + 0.5), skin = kd === 1 || kd > 3.5, r = C[i * 4] / 255 + (skin ? 0.45 * d : 0), g = C[i * 4 + 1] / 255 + (skin ? 0.6 * d : 0), u = C[i * 4 + 2] / 255 + (skin ? 0.27 * d : 0), l = 0.30 * r + 0.55 * g + 0.15 * u, R = red * Math.max(0, Math.min(1, (r - g * 1.75) * 3.2)) * (g > 0.42 ? 0 : 1);
    const G = ramp(GOLD, 0.10 + 1.05 * l), E = ramp(RED, 0.2 + 1.1 * l); col.set(G.map((x, z) => x + (E[z] - x) * R), k * 3); kind[k] = R > 0.5 ? 0 : 3;
  });
  const I = S.index.array, ix = []; for (let t = 0; t < I.length; t += 3) { const x = map[I[t]], y = map[I[t + 1]], z = map[I[t + 2]]; if (x >= 0 && y >= 0 && z >= 0) ix.push(x, y, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1)); g.setIndex(ix); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.gold = true; return g;
}
// what a shape of props_*.js or one of these is drawn with when it is not part of the level's own walls (one for each look there is)
const MATS = new Map();
export function goldMat(g, o = {}) { const L = { ...geoLook(g, true), ...o }, k = JSON.stringify(L); let m = MATS.get(k); if (!m) { m = toonMaterial({ vcol: true, double: true, ...L }); m.userData.keep = true; MATS.set(k, m); } return m; }
