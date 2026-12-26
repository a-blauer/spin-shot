// (NOTES 364) Fewer triangles the farther a thing is. A shape keeps one set of corners and several lists of triangles over
// them: the full one, and ones where corners closer together than a given size are taken as one (always a corner that is
// there, so nothing new is made) and whatever collapses to a line is left out. Which list is drawn is picked per draw from
// the distance to the player's eye, so a gnome of a hundred thousand triangles across the square costs a few thousand.
import * as THREE from 'three';
export const Eye = { p: new THREE.Vector3(), k: 1, R: null };   // the player's own eye (not the sun's), and how eagerly to thin (the quality notches raise it)
export function thin(geo, cell, sides = false) {   // -> the triangle list at this coarseness
  const p = geo.attributes.position.array, N = geo.attributes.normal && cell < 1 ? geo.attributes.normal.array : null, S = sides && geo.attributes.normal && !N && cell < 3 ? geo.attributes.normal.array : null, C = geo.attributes.color ? geo.attributes.color.array : null, I = geo.index && geo.index.array, n = p.length / 3;
  let cap = 1; while (cap < n * 2) cap <<= 1; const slot = new Int32Array(cap).fill(-1), k0 = new Int32Array(n), k1 = new Int32Array(n), k2 = new Int32Array(n), k3 = new Int32Array(n), cid = new Int32Array(n), sum = new Float32Array(n * 4), bd = new Float32Array(n).fill(1e30), best = new Int32Array(n), q = 1 / cell; let nc = 0;
  for (let i = 0; i < n; i++) { const a = i * 3, x = Math.round(p[a] * q), y = Math.round(p[a + 1] * q), z = Math.round(p[a + 2] * q); let e = 0; if (N) e = (Math.round(N[a] * 2.4) + 3) * 49 + (Math.round(N[a + 1] * 2.4) + 3) * 7 + Math.round(N[a + 2] * 2.4) + 3;   /* (NOTES 510) fine enough that the edge between two facets stays an edge */
    if (S) e = (S[a] > 0 ? 1 : 0) + (S[a + 1] > 0 ? 2 : 0) + (S[a + 2] > 0 ? 4 : 0);   /* (NOTES 435) the front and the back of something thin stay two corners: as one they shone white */
    if (C) e = ((e * 32 + Math.round(C[a] * 9)) * 32 + Math.round(C[a + 1] * 9)) * 32 + Math.round(C[a + 2] * 9);
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(e, 2654435761 | 0)) >>> 0; h = (h ^ (h >>> 15)) & (cap - 1); let c;
    for (;;) { c = slot[h]; if (c < 0) { c = slot[h] = nc++; k0[c] = x; k1[c] = y; k2[c] = z; k3[c] = e; break; } if (k0[c] === x && k1[c] === y && k2[c] === z && k3[c] === e) break; h = (h + 1) & (cap - 1); }
    cid[i] = c; c *= 4; sum[c] += p[a]; sum[c + 1] += p[a + 1]; sum[c + 2] += p[a + 2]; sum[c + 3]++; }
  for (let i = 0; i < n; i++) { const c = cid[i], s = c * 4, m = sum[s + 3], a = i * 3, d = (p[a] - sum[s] / m) ** 2 + (p[a + 1] - sum[s + 1] / m) ** 2 + (p[a + 2] - sum[s + 2] / m) ** 2; if (d < bd[c]) { bd[c] = d; best[c] = i; } }
  const out = [], cnt = I ? I.length : n, same = (a, b) => p[a * 3] === p[b * 3] && p[a * 3 + 1] === p[b * 3 + 1] && p[a * 3 + 2] === p[b * 3 + 2];
  for (let i = 0; i + 2 < cnt; i += 3) { const a = best[cid[I ? I[i] : i]], b = best[cid[I ? I[i + 1] : i + 1]], c = best[cid[I ? I[i + 2] : i + 2]]; if (a === b || b === c || a === c || same(a, b) || same(b, c) || same(a, c)) continue; out.push(a, b, c); }
  return out;
}
// steps: [[from this far, this coarse], ...], nearest first
export function lodGeo(geo, steps, sides = false) {   // sides: keep the front and back of thin pieces apart (gnomes' clothes and mouths)
  if (geo.userData.lod) return geo; const P = geo.attributes.position, full = geo.index ? Array.from(geo.index.array) : Array.from({ length: P.count }, (_, i) => i), L = [[0, 0, full.length]], all = [full]; let o = full.length, last = full.length;
  for (const [d, cell] of steps) { const t = thin(geo, cell, sides); if (t.length > last * 0.85 || !t.length) continue; all.push(t); L.push([d, o, t.length]); o += t.length; last = t.length; }
  const idx = P.count > 65535 ? new Uint32Array(o) : new Uint16Array(o); let q = 0; for (const a of all) { idx.set(a, q); q += a.length; }
  geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.setDrawRange(0, full.length); geo.userData.lod = L; return geo;
}
const W = new THREE.Vector3();
// picks the list just before each draw. near: how far the nearest part of it is from its middle
export function lodPick(R, S, cam, geo) { const L = geo.userData.lod; if (!L) return; if (Eye.R && R !== Eye.R) { geo.setDrawRange(0, L[0][2]); return; }   // a menu's own picture: as fine as it gets
  const c = this.isInstancedMesh ? this.boundingSphere.center : W.setFromMatrixPosition(this.matrixWorld); const d = Math.max(0, c.distanceTo(Eye.p) - (this.isInstancedMesh ? this.boundingSphere.radius : 0)) * Eye.k; let j = 0; for (let i = 1; i < L.length; i++) if (d >= L[i][0]) j = i; if (cam.isOrthographicCamera) j = Math.min(L.length - 1, j + 2);   /* (NOTES 415) the sun's own look at it, for shadows: two steps coarser is plenty */ geo.setDrawRange(L[j][1], L[j][2]); }
