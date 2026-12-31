// (NOTES 364) Fewer triangles the farther a thing is. A shape keeps one set of corners and several lists of triangles over
// them: the full one, and ones where corners closer together than a given size are taken as one (always a corner that is
// there, so nothing new is made) and whatever collapses to a line is left out. Which list is drawn is picked per draw from
// the distance to the player's eye, so a gnome of a hundred thousand triangles across the square costs a few thousand.
import * as THREE from 'three';
import { run } from './soon.js';
import { fadeOf } from './render.js';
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
// (NOTES 513) The same, with nothing torn. thin() keeps corners that differ in colour or in the way they face apart, and moves each lot of them to a place of its own: where
// two flat facets of a carved hat meet, each of another shade, they drew apart, and a narrow one was gone altogether: one saw through hats and coats from three metres off.
// Here a place is a place: all corners in a cell stand on one and the same corner of it (the front and the back of something thin apart), and what a facet brings of its own,
// its colour and the way it faces, goes there with it as a new corner. -> { tri, add: [whose looks, whose place, ...] }, new corners counted from n0
export function weld(geo, cell, n0 = geo.attributes.position.count) {
  const p = geo.attributes.position.array, N = geo.attributes.normal ? geo.attributes.normal.array : null, C = geo.attributes.color ? geo.attributes.color.array : null, I = geo.index && geo.index.array, n = geo.attributes.position.count;
  let cap = 1; while (cap < n * 2) cap <<= 1; const mask = cap - 1, slot = new Int32Array(cap).fill(-1), kx = new Int32Array(n), ky = new Int32Array(n), kz = new Int32Array(n), ref = new Int32Array(n), cid = new Int32Array(n), q = 1 / cell; let nc = 0;
  for (let i = 0; i < n; i++) { const a = i * 3, x = Math.round(p[a] * q), y = Math.round(p[a + 1] * q), z = Math.round(p[a + 2] * q); let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0; h = (h ^ (h >>> 15)) & mask; let c; for (;;) { c = slot[h]; if (c < 0) { c = slot[h] = nc++; kx[c] = x; ky[c] = y; kz[c] = z; ref[c] = a; break; } if (kx[c] === x && ky[c] === y && kz[c] === z) break; h = (h + 1) & mask; }
    let back = 0; if (N) { const r = ref[c]; back = N[a] * N[r] + N[a + 1] * N[r + 1] + N[a + 2] * N[r + 2] < -0.35 ? 1 : 0; } cid[i] = c * 2 + back; }
  const sum = new Float32Array(nc * 8), bd = new Float32Array(nc * 2).fill(1e30), best = new Int32Array(nc * 2);
  for (let i = 0; i < n; i++) { const c = cid[i] * 4, a = i * 3; sum[c] += p[a]; sum[c + 1] += p[a + 1]; sum[c + 2] += p[a + 2]; sum[c + 3]++; }
  for (let i = 0; i < n; i++) { const k = cid[i], c = k * 4, m = sum[c + 3], a = i * 3, d = (p[a] - sum[c] / m) ** 2 + (p[a + 1] - sum[c + 1] / m) ** 2 + (p[a + 2] - sum[c + 2] / m) ** 2; if (d < bd[k]) { bd[k] = d; best[k] = i; } }
  const same = (a, b) => p[a * 3] === p[b * 3] && p[a * 3 + 1] === p[b * 3 + 1] && p[a * 3 + 2] === p[b * 3 + 2], nq = cell < 1 ? 2.6 : cell < 3 ? 1.7 : 1.1, cq = cell < 1 ? 11 : cell < 3 ? 8 : 5, tab = new Int32Array(cap).fill(-1), look = new Int32Array(n);
  for (let i = 0; i < n; i++) { const a = i * 3; let e = 0; if (N) e = ((Math.round(N[a] * nq) + 4) * 9 + Math.round(N[a + 1] * nq) + 4) * 9 + Math.round(N[a + 2] * nq) + 4; if (C) e = ((e * 13 + Math.round(C[a] * cq)) * 13 + Math.round(C[a + 1] * cq)) * 13 + Math.round(C[a + 2] * cq); look[i] = e; }
  const own = [], place = [], at = (i) => { const c = cid[i], e = look[i]; let h = (Math.imul(c, 2654435761 | 0) ^ Math.imul(e, 40503)) >>> 0; h = (h ^ (h >>> 13)) & mask; for (;;) { const v = tab[h]; if (v < 0) return -h - 1; const w = v < n ? v : own[v - n0]; if (cid[w] === c && look[w] === e) return v; h = (h + 1) & mask; } };
  // (corners that stand there already are used as they are; a table entry below n is one of those, the others are counted from n0)
  for (let i = 0; i < n; i++) if (same(i, best[cid[i]])) { const h = at(i); if (h < 0) tab[-h - 1] = i; }
  const tri = [], cnt = I ? I.length : n, put = (i) => { const h = at(i); if (h >= 0) return h; const v = n0 + own.length; own.push(i); place.push(best[cid[i]]); tab[-h - 1] = v; return v; }; let used = 0;
  for (let i = 0; i + 2 < cnt; i += 3) { const a = I ? I[i] : i, b = I ? I[i + 1] : i + 1, c = I ? I[i + 2] : i + 2, x = best[cid[a]], y = best[cid[b]], z = best[cid[c]]; if (x === y || y === z || x === z || same(x, y) || same(y, z) || same(x, z)) continue; if (used > cap * 0.8) break; tri.push(put(a), put(b), put(c)); used = own.length; }
  const add = new Int32Array(own.length * 2); for (let i = 0; i < own.length; i++) { add[i * 2] = own[i]; add[i * 2 + 1] = place[i]; } return { tri, add };
}
// (NOTES 534) The same again, and it keeps its shape. weld() stood every cell's corners on one of them, whichever lay nearest their middle, so edges went ragged and round things grew flats: one saw every step
// from three metres off (the user: "the detail in models changes a lot when moving away or towards something"). Here the place is where the planes of all the faces that meet in the cell come nearest to meeting
// (so an edge stays on the edge and a point on the point), and what stands there has the middle of the looks it is made of. All of its corners are new ones. -> { tri, own: [whose other things], pos, nor, col }
export function* coarseSteps(geo, cell, n0) {      /* (NOTES 591) it lets go every few thousand corners: soon.js */
  const p = geo.attributes.position.array, N = geo.attributes.normal ? geo.attributes.normal.array : null, C = geo.attributes.color ? geo.attributes.color.array : null, I = geo.index && geo.index.array, n = geo.userData.n0 || geo.attributes.position.count, cnt = geo.userData.i0 || (I ? I.length : n);
  let cap = 1; while (cap < n * 2) cap <<= 1; const mask = cap - 1, slot = new Int32Array(cap).fill(-1), kx = new Int32Array(n), ky = new Int32Array(n), kz = new Int32Array(n), ref = new Int32Array(n), cid = new Int32Array(n), q = 1 / cell; let nc = 0;
  for (let i = 0; i < n; i++) { if (!(i & 8191) && i) yield; const a = i * 3, x = Math.round(p[a] * q), y = Math.round(p[a + 1] * q), z = Math.round(p[a + 2] * q); let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0; h = (h ^ (h >>> 15)) & mask; let c; for (;;) { c = slot[h]; if (c < 0) { c = slot[h] = nc++; kx[c] = x; ky[c] = y; kz[c] = z; ref[c] = a; break; } if (kx[c] === x && ky[c] === y && kz[c] === z) break; h = (h + 1) & mask; }
    let back = 0; if (N) { const r = ref[c]; back = N[a] * N[r] + N[a + 1] * N[r + 1] + N[a + 2] * N[r + 2] < -0.35 ? 1 : 0; } cid[i] = c * 2 + back; }
  const nk = nc * 2, S = new Float64Array(nk * 4), Q = new Float64Array(nk * 10), X = new Float32Array(nk * 3);
  yield; for (let i = 0; i < n; i++) { const c = cid[i] * 4, a = i * 3; S[c] += p[a]; S[c + 1] += p[a + 1]; S[c + 2] += p[a + 2]; S[c + 3]++; }
  for (let i = 0; i + 2 < cnt; i += 3) {
    if (i % 12288 === 0 && i) yield; const ia = I ? I[i] : i, ib = I ? I[i + 1] : i + 1, ic = I ? I[i + 2] : i + 2, a = ia * 3, b = ib * 3, c = ic * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.sqrt(x * x + y * y + z * z); if (l < 1e-9) continue; x /= l; y /= l; z /= l; const A = cid[ia], B = cid[ib], D = cid[ic];
    for (let k = 0; k < 3; k++) { const e = k === 0 ? A : k === 1 ? B : D; if ((k === 1 && B === A) || (k === 2 && (D === A || D === B))) continue; const s = e * 4, m = S[s + 3], d = x * (p[a] - S[s] / m) + y * (p[a + 1] - S[s + 1] / m) + z * (p[a + 2] - S[s + 2] / m), o = e * 10; Q[o] += l * x * x; Q[o + 1] += l * x * y; Q[o + 2] += l * x * z; Q[o + 3] += l * y * y; Q[o + 4] += l * y * z; Q[o + 5] += l * z * z; Q[o + 6] += l * x * d; Q[o + 7] += l * y * d; Q[o + 8] += l * z * d; Q[o + 9] += l; }
  }
  const lim = cell * 0.72;
  yield; for (let e = 0; e < nk; e++) { if (!(e & 8191) && e) yield;   // where the planes come nearest to meeting, from the middle of its corners; not far from there
    const s = e * 4, m = S[s + 3]; if (!m) continue; const o = e * 10, r = Q[o + 9] * 0.035 + 1e-9, a = Q[o] + r, b = Q[o + 1], c = Q[o + 2], d = Q[o + 3] + r, f = Q[o + 4], g = Q[o + 5] + r, u = Q[o + 6], v = Q[o + 7], w = Q[o + 8], A = d * g - f * f, B = c * f - b * g, D = b * f - c * d, det = a * A + b * B + c * D; let x = 0, y = 0, z = 0;
    if (det > 1e-18) { x = (A * u + B * v + D * w) / det; y = (B * u + (a * g - c * c) * v + (b * c - a * f) * w) / det; z = (D * u + (b * c - a * f) * v + (a * d - b * b) * w) / det; const l = Math.sqrt(x * x + y * y + z * z); if (l > lim) { const k = lim / l; x *= k; y *= k; z *= k; } }
    X[e * 3] = S[s] / m + x; X[e * 3 + 1] = S[s + 1] / m + y; X[e * 3 + 2] = S[s + 2] / m + z;
  }
  const nq = cell < 1.5 ? 2.4 : cell < 3 ? 1.9 : 1.4, cq = cell < 1.5 ? 11 : cell < 3 ? 9 : 7, tab = new Int32Array(cap).fill(-1), look = new Int32Array(n), put = new Int32Array(n).fill(-1);
  yield; for (let i = 0; i < n; i++) { if (!(i & 8191) && i) yield; const a = i * 3; let e = 0; if (N) e = ((Math.round(N[a] * nq) + 4) * 9 + Math.round(N[a + 1] * nq) + 4) * 9 + Math.round(N[a + 2] * nq) + 4; if (C) e = ((e * 13 + Math.round(C[a] * cq)) * 13 + Math.round(C[a + 1] * cq)) * 13 + Math.round(C[a + 2] * cq); look[i] = e; }
  const own = [], tri = []; yield; for (let i = 0; i + 2 < cnt; i += 3) { if (i % 12288 === 0 && i) yield; const T = [I ? I[i] : i, I ? I[i + 1] : i + 1, I ? I[i + 2] : i + 2], a = cid[T[0]], b = cid[T[1]], c = cid[T[2]]; if (a === b || b === c || a === c) continue;
    for (let k = 0; k < 3; k++) { const v = T[k]; let j = put[v]; if (j < 0) { const e = cid[v]; let h = (Math.imul(e, 2654435761 | 0) ^ Math.imul(look[v], 40503)) >>> 0; h = (h ^ (h >>> 13)) & mask; for (;;) { j = tab[h]; if (j < 0) { j = tab[h] = own.length; own.push(v); break; } if (cid[own[j]] === e && look[own[j]] === look[v]) break; h = (h + 1) & mask; } put[v] = j; } tri.push(n0 + j); } }
  const m = own.length, pos = new Float32Array(m * 3), nor = N ? new Float32Array(m * 3) : null, col = C ? new Float32Array(m * 3) : null, num = new Float32Array(m);
  yield; for (let i = 0; i < n; i++) { const j = put[i]; if (j < 0) continue; const a = i * 3, b = j * 3; num[j]++; for (let k = 0; k < 3; k++) { if (nor) nor[b + k] += N[a + k]; if (col) col[b + k] += C[a + k]; } }
  yield; for (let j = 0; j < m; j++) { const b = j * 3, e = cid[own[j]] * 3; pos[b] = X[e]; pos[b + 1] = X[e + 1]; pos[b + 2] = X[e + 2]; if (nor) { const l = Math.sqrt(nor[b] ** 2 + nor[b + 1] ** 2 + nor[b + 2] ** 2) || 1; nor[b] /= l; nor[b + 1] /= l; nor[b + 2] /= l; } if (col) { col[b] /= num[j]; col[b + 1] /= num[j]; col[b + 2] /= num[j]; } }
  return { tri, own, pos, nor, col };
}
export function coarse(geo, cell, n0) { return run(coarseSteps(geo, cell, n0)); }
// steps: [[from this far, this coarse], ...], nearest first. As a rule from 450 times as far off as it is coarse: two dots on a big screen, and what is lost in it a third of that
export function* lodSteps(geo, steps) {
  if (geo.userData.lod) return geo; const n0 = geo.attributes.position.count, full = geo.index ? Array.from(geo.index.array) : Array.from({ length: n0 }, (_, i) => i), L = [[0, 0, full.length]], all = [full], more = []; let o = full.length, last = full.length, m = 0;
  for (const [d, cell] of steps) { const K = yield* coarseSteps(geo, cell, n0 + m), t = K.tri; yield; if (t.length > last * 0.85 || !t.length) continue; all.push(t); more.push(K); m += K.own.length; L.push([d, o, t.length]); o += t.length; last = t.length; }
  if (m) for (const k of Object.keys(geo.attributes)) { yield; const A = geo.attributes[k], s = A.itemSize, B = new A.array.constructor((n0 + m) * s); B.set(A.array.subarray(0, n0 * s)); let v = n0; for (const K of more) { const F = k === 'position' ? K.pos : k === 'normal' ? K.nor : k === 'color' && s === 3 ? K.col : null; if (F) B.set(F, v * s); else for (let i = 0; i < K.own.length; i++) for (let j = 0; j < s; j++) B[(v + i) * s + j] = A.array[K.own[i] * s + j]; v += K.own.length; } geo.setAttribute(k, new THREE.BufferAttribute(B, s, A.normalized)); }
  const idx = n0 + m > 65535 ? new Uint32Array(o) : new Uint16Array(o); let q = 0; for (const a of all) { idx.set(a, q); q += a.length; }
  geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.setDrawRange(0, full.length); geo.userData.lod = L; return geo;
}
export function lodGeo(geo, steps) { return run(lodSteps(geo, steps)); }
const W = new THREE.Vector3(), FADE = 340;
// (NOTES 534) one step goes over into the next: for a third of a second both are drawn, each in the dots the other leaves out (render.js fadeOf). It used to be the one in this picture and the other in the next.
// While it lasts the thing is drawn with its material's twin, and a second mesh over the same corners draws the step it comes from
const twin = (m) => {
  let g = m._twin; if (!g) { const f = fadeOf(m._whole); g = m._twin = m.isInstancedMesh ? new THREE.InstancedMesh(m.geometry, f, 0) : new THREE.Mesh(m.geometry, f); if (m.isInstancedMesh) { g.instanceMatrix = m.instanceMatrix; g.instanceColor = m.instanceColor; g.count = m.count; g.boundingSphere = m.boundingSphere; } g.renderOrder = m.renderOrder; g.frustumCulled = m.frustumCulled; g.matrixAutoUpdate = false; g.matrixWorld = m.matrixWorld; g.userData.noShadow = true; g.onBeforeRender = twinPick; }
  g.geometry = m.geometry; g.material = fadeOf(m._whole); if (g.parent !== m) m.add(g); g.visible = true; return g; };
function twinPick(R, S, cam, geo, mat) { const Q = this.parent && this.parent._lo, L = geo.userData.lod; if (!Q || Q.was < 0 || !L || !L[Q.was] || cam.isOrthographicCamera) { geo.setDrawRange(0, 0); return; } mat.uniforms.uFade.value = 2 + Q.f; mat.uniformsNeedUpdate = true; geo.setDrawRange(L[Q.was][1], L[Q.was][2]); }
const settled = (m, Q) => { Q.was = -1; if (m._twin) m._twin.visible = false; if (m._whole && m.material === fadeOf(m._whole)) m.material = m._whole; };
// picks the list just before each draw
export function lodPick(R, S, cam, geo, mat) {
  const L = geo.userData.lod; if (!L) return; if (Eye.R && R !== Eye.R) { geo.setDrawRange(0, L[0][2]); return; }   // a menu's own picture: as fine as it gets
  const c = this.isInstancedMesh ? this.boundingSphere.center : W.setFromMatrixPosition(this.matrixWorld); let d = Math.max(0, c.distanceTo(Eye.p) - (this.isInstancedMesh ? this.boundingSphere.radius : 0)); d *= this.isInstancedMesh ? Eye.k : 1 + (Eye.k - 1) * Math.min(1, Math.max(0, (d - 260) / 900));   /* (NOTES 513) a gnome one stands before is as fine as ever, however slow the machine: a few of them at a time */
  const want = (d) => { let j = 0; for (let i = 1; i < L.length; i++) if (d >= L[i][0]) j = i; return j; }; let j = want(d); if (cam.isOrthographicCamera) { j = Math.min(L.length - 1, j + 2); geo.setDrawRange(L[j][1], L[j][2]); return; }   /* (NOTES 415) the sun's own look at it, for shadows: two steps coarser is plenty */
  const T = performance.now(), Q = this._lo || (this._lo = { now: j, was: -1, t: 0, at: 0, f: 1 }); if (Q.now >= L.length) Q.now = j;
  if (T - Q.at > 280) { Q.now = j; if (Q.was >= 0) settled(this, Q); }   // out of sight till now: nobody saw a step
  else if (Q.was < 0 && j !== Q.now && (j > Q.now || want(d * 1.06) !== Q.now)) {   // (a little nearer than where it went, before it goes back)
    const M = this.material; if (M.isShaderMaterial && M.uniforms.uSurf && !M.uniforms.uFade) { this._whole = M; Q.was = Q.now; Q.now = j; Q.t = Q.at = T; Q.f = 0; this.material = twin(this).material; geo.setDrawRange(L[Q.was][1], L[Q.was][2]); return; } Q.now = j;   // this picture still shows what it was
  }
  Q.at = T; if (Q.was >= 0) { Q.f = Math.min(1, (T - Q.t) / FADE); if (mat && mat.uniforms && mat.uniforms.uFade) { mat.uniforms.uFade.value = Q.f; mat.uniformsNeedUpdate = true; } if (Q.f >= 1) settled(this, Q); }
  geo.setDrawRange(L[Q.now][1], L[Q.now][2]);
}
