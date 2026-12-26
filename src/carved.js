// (NOTES 510) What keeps a gnome from looking kneaded. Two things.
//
// chisel: cloth, felt and leather are told as smooth sheets (rows by columns). This cuts them into facets, as a knife leaves them in wood: every facet faces one way, no two
// are the same width, and between two of them there is an edge. The pattern on the cloth stays as fine as it was.
//
// Locks: beards, moustaches, plaits and hair. A lock is a stiff piece with ridges cut down its length, broad at the root and running out to a point; they lie over a dark
// under-body in rows, each row's ends over the next row's heads. No ball, no tube.
import * as THREE from 'three';

const hash = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const seedOf = (k) => { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 99991; return h; };

// g: the sheet, R rows of S corners each, its normals smooth; wrap: the last column meets the first. It is cut into staves that run along the rows' way (up a hat, down a
// sleeve), and each stave into facets at heights of its own, so that no line goes right round. w: how wide a stave; h: how long a facet; tilt: how much each leans its own way;
// vary: how much the colour differs from one to the next; flat: how far the corners are drawn on to the facet's own plane (0: not at all), and never further than `most`
export function chisel(g, R, S, wrap, key, { w = 9, h = 15, tilt = 0.05, vary = 0.05, flat = 0, most = 0.9, least = 6, warp = 0, free = true, tiers = true } = {}) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color ? g.attributes.color.array : null, I = g.index.array, sd = seedOf(key), cols = wrap ? S : S - 1, nq = R - 1, d3 = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
  const len = new Float32Array(R), dn = new Float32Array(R); for (let i = 0; i < R; i++) for (let j = 0; j < cols; j++) len[i] += d3(i * S + j, i * S + ((j + 1) % S)); for (let i = 1; i < R; i++) { let q = 0, m = 0; for (let j = 0; j < S; j += 3) { q += d3(i * S + j, (i - 1) * S + j); m++; } dn[i] = dn[i - 1] + q / m; }
  const H = dn[R - 1]; if (!(H > 1) || nq < 2) return g;
  // warp: the net itself is drawn aside a little, here one way and there another, so that the edges of the facets run as a hand cuts them. free: up and down as well (only
  // where no stripe runs round, which has to stay where it is)
  if (warp) { let La = 0; for (let i = 0; i < R; i++) La += len[i] / R; const nx = Math.max(3, Math.round(La / 11)), P0 = P.slice(), N0 = N.slice(), C0 = C && C.slice(), vn = (x, y, k) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, q = (u, v) => hash(sd + k + (wrap ? ((u % nx) + nx) % nx : u) * 7.3 + v * 31.7); return (q(x0, y0) * (1 - fx) + q(x0 + 1, y0) * fx) * (1 - fy) + (q(x0, y0 + 1) * (1 - fx) + q(x0 + 1, y0 + 1) * fx) * fy - 0.5; };
    for (let i = 0; i < R; i++) { const end = Math.min(1, Math.min(dn[i], H - dn[i]) / 5), cs = len[i] / cols; for (let j = 0; j < S; j++) { if (!wrap && (j === 0 || j === S - 1)) continue; const x = j / cols * nx, y = dn[i] / 11, up = free && i > 0 && i < R - 1 ? vn(x, y, 0) * 2 * warp * end : 0, sd2 = cs > 1e-3 ? Math.max(-1, Math.min(1, vn(x + 0.5, y + 0.5, 77) * 2)) * Math.min(warp, len[i] * 0.05) / cs : 0;
      const d = Math.max(0, Math.min(H, dn[i] + up)); let k = Math.max(1, i); while (k > 1 && dn[k - 1] > d) k--; while (k < R - 1 && dn[k] < d) k++; const f = up ? (d - dn[k - 1]) / Math.max(1e-4, dn[k] - dn[k - 1]) : 0, r0 = up ? k - 1 : i, r1 = up ? k : i, t = j + sd2, c0 = Math.floor(t), g2 = t - c0, w2 = (c) => (wrap ? ((c % S) + S) % S : Math.max(0, Math.min(S - 1, c))), A = (r0 * S + w2(c0)) * 3, B = (r0 * S + w2(c0 + 1)) * 3, D = (r1 * S + w2(c0)) * 3, E = (r1 * S + w2(c0 + 1)) * 3, q = (i * S + j) * 3, mixA = (Z, c) => (Z[A + c] * (1 - g2) + Z[B + c] * g2) * (1 - f) + (Z[D + c] * (1 - g2) + Z[E + c] * g2) * f;
      for (let c = 0; c < 3; c++) { P[q + c] = mixA(P0, c); N[q + c] = mixA(N0, c); if (C) C[q + c] = mixA(C0, c); } } } }
  // tiers: from one ring to where the sheet has become much narrower or wider
  const T = [0]; if (tiers) { let l0 = Math.max(1, len[0]); for (let i = 1; i < nq; i++) { const q = Math.max(1, len[i]) / l0; if ((q < 0.56 || q > 1.8) && dn[i] - dn[T[T.length - 1]] > h * 0.5 && H - dn[i] > h * 0.4) { T.push(i); l0 = Math.max(1, len[i]); } } } T.push(nq);
  const fac = new Int32Array(nq * cols).fill(-1), F = [], slant = new Map(); let nfac = 0;   // which facet a square belongs to
  for (let t = 0; t < T.length - 1; t++) {
    const a = T[t], b = T[t + 1]; let L = 0; for (let i = a; i <= b; i++) L += len[i]; L /= b - a + 1; const n = Math.min(cols, Math.max(wrap ? least : 1, Math.round(L / w))), off = wrap ? Math.floor(hash(sd + t * 7.7) * cols / n) : 0, E = []; for (let f = 0; f <= n; f++) E.push(f === n ? cols : f === 0 ? 0 : Math.round((f + 0.44 * (hash(sd + t * 13.1 + f * 2.9) - 0.5)) / n * cols));
    for (let f = 0; f < n; f++) { if (E[f + 1] <= E[f]) continue; if (wrap || f > 0) for (let i = a; i <= b; i++) slant.set(i * S + ((E[f] + off) % S), (hash(sd + t * 3.1 + f * 5.3) - 0.5) * 0.9 * ((i - a) / Math.max(1, b - a) - 0.5) * 2 + 0.24 * (hash(sd + f * 8.7 + t) - 0.5));
      let i0 = a, e = dn[a] + h * (0.45 + 0.8 * hash(sd + f * 4.1 + t * 1.7)); const jm = (E[f] + Math.floor((E[f + 1] - E[f]) / 2) + off) % S, same = (p, q) => { const x = (p * S + jm) * 3, y = (q * S + jm) * 3; return N[x] * N[y] + N[x + 1] * N[y + 1] + N[x + 2] * N[y + 2] > (p === a ? 0.64 : 0.70) + 0.30 * hash(sd + f * 2.3 + p * 1.9) || dn[q] - dn[p] < 3; }; while (i0 < b) { let i1 = i0 + 1; while (i1 < b && dn[i1] < e && same(i0, i1)) i1++;   /* a facet ends where the sheet has turned away from it */
        if (dn[b] - dn[i1] < h * 0.35) i1 = b; const k = nfac++; F.push([0, 0, 0, 0, 0, 0, 0]); for (let i = i0; i < i1; i++) for (let j = E[f]; j < E[f + 1]; j++) fac[i * cols + ((j + off) % cols)] = k; i0 = i1; e = dn[i1] + h * (0.7 + 0.65 * hash(sd + f * 6.3 + i1 * 0.77)); } }
  }
  // the staves' edges lean a little
  { const Q = new Map(); for (const [q, d] of slant) { const i = Math.floor(q / S), j = q % S, o = d > 0 ? (j + 1) % S : (j + S - 1) % S, k = Math.min(0.42, Math.abs(d)); if (!wrap && (j === 0 || j === S - 1)) continue; const z = i * S + o; Q.set(q, [0, 1, 2].map((c) => P[q * 3 + c] + (P[z * 3 + c] - P[q * 3 + c]) * k)); } for (const [q, v] of Q) { P[q * 3] = v[0]; P[q * 3 + 1] = v[1]; P[q * 3 + 2] = v[2]; } }
  for (let i = 0; i < nq; i++) for (let j = 0; j < cols; j++) { const x = F[fac[i * cols + j]]; for (const q of [i * S + j, i * S + ((j + 1) % S), (i + 1) * S + j, (i + 1) * S + ((j + 1) % S)]) { const m = q * 3; x[0] += N[m]; x[1] += N[m + 1]; x[2] += N[m + 2]; x[3] += P[m]; x[4] += P[m + 1]; x[5] += P[m + 2]; x[6]++; } }
  F.forEach((x, f) => { const l = Math.hypot(x[0], x[1], x[2]) || 1, even = l / x[6]; let nx = x[0] / l, ny = x[1] / l, nz = x[2] / l; const flatY = Math.abs(ny) < 0.9, ux = flatY ? -nz : 0, uy = flatY ? 0 : nz, uz = flatY ? nx : -ny, ul = Math.hypot(ux, uy, uz) || 1, r = hash(sd + f * 9.7) * 6.283, c = Math.cos(r) * tilt / ul, q = Math.sin(r) * tilt / ul, vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux; nx += ux * c + vx * q; ny += uy * c + vy * q; nz += uz * c + vz * q; const m = Math.hypot(nx, ny, nz) || 1; F[f] = [nx / m, ny / m, nz / m, x[3] / x[6], x[4] / x[6], x[5] / x[6], even, 1 + vary * (hash(sd + f * 4.3) - 0.5) * 2]; });
  // every corner once for each facet it is on; it stands where those agree
  const NV = R * S, v0 = new Int32Array(NV).fill(-1), more = new Map(), oq = [], of = [], X = new Uint32Array(I.length); let io = 0;   // v0: a corner's first copy; what needs more of them is in `more`
  const copy = (q, f) => { let v = v0[q]; if (v < 0) { v = oq.length; v0[q] = v; oq.push(q); of.push(f); return v; } if (of[v] === f) return v; let L = more.get(q); if (!L) more.set(q, (L = [])); for (const z of L) if (of[z] === f) return z; v = oq.length; L.push(v); oq.push(q); of.push(f); return v; };
  for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], ra = (a / S) | 0, rb = (b / S) | 0, rc = (c / S) | 0, r = Math.min(ra, rb, rc), ja = a % S, jb = b % S, jc = c % S, jm = Math.min(ja, jb, jc), jx = Math.max(ja, jb, jc), j = wrap && jx - jm > S / 2 ? S - 1 : jm, f = Math.max(ra, rb, rc) - r > 1 ? -1 : fac[Math.min(nq - 1, r) * cols + Math.min(cols - 1, j)];   /* (a closed profile: its last row meets its first: left as it is) */
    X[io++] = copy(a, f); X[io++] = copy(b, f); X[io++] = copy(c, f); }
  if (flat) for (let q = 0; q < NV; q++) { if (v0[q] < 0) continue; const m = q * 3, L = more.get(q), nn = 1 + (L ? L.length : 0); let ax = 0, ay = 0, az = 0; for (let k = 0; k < nn; k++) { const f = of[k ? L[k - 1] : v0[q]]; if (f < 0) continue; const x = F[f]; if (x[6] < 0.8) continue; let d = ((P[m] - x[3]) * x[0] + (P[m + 1] - x[4]) * x[1] + (P[m + 2] - x[5]) * x[2]) * flat; d = Math.max(-most, Math.min(most, d)); ax -= x[0] * d; ay -= x[1] * d; az -= x[2] * d; } P[m] += ax / nn; P[m + 1] += ay / nn; P[m + 2] += az / nn; }
  const n = oq.length, p2 = new Float32Array(n * 3), n2 = new Float32Array(n * 3), c2 = C ? new Float32Array(n * 3) : null; for (let i = 0; i < n; i++) { const q = oq[i] * 3, j = i * 3, x = of[i] < 0 ? null : F[of[i]]; p2[j] = P[q]; p2[j + 1] = P[q + 1]; p2[j + 2] = P[q + 2]; let a = N[q], b = N[q + 1], c = N[q + 2]; if (x) { const k = 0.94 * sm(0.5, 0.86, x[6]); a += (x[0] - a) * k; b += (x[1] - b) * k; c += (x[2] - c) * k; const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; } n2[j] = a; n2[j + 1] = b; n2[j + 2] = c; if (c2) { const m = x ? x[7] : 1; c2[j] = Math.min(1, C[q] * m); c2[j + 1] = Math.min(1, C[q + 1] * m); c2[j + 2] = Math.min(1, C[q + 2] * m); } }
  g.setAttribute('position', new THREE.BufferAttribute(p2, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n2, 3)); if (c2) g.setAttribute('color', new THREE.BufferAttribute(c2, 3)); g.setIndex(new THREE.BufferAttribute(n > 65535 ? X : new Uint16Array(X), 1)); return g;
}

// ================================================================ locks
// a section: [how far across (-1..1), how high (0..1), how light], the back is closed by itself
export const SEC = {
  lock: [[-1, 0, 0.72], [-0.74, 0.78, 0.98], [-0.40, 0.62, 0.78], [-0.02, 1, 1.05], [0.36, 0.66, 0.80], [0.70, 0.80, 0.98], [1, 0, 0.70]],
  thin: [[-1, 0, 0.74], [-0.5, 0.80, 0.98], [-0.08, 0.66, 0.80], [0.36, 1, 1.05], [1, 0, 0.70]],
  keel: [[-1, 0, 0.74], [-0.12, 1, 1.04], [1, 0, 0.72]],
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export class Locks {
  constructor(tint = null) { this.p = []; this.n = []; this.c = []; this.i = []; this.tint = tint; this.k = 0; }   // tint(colour, how far along the hair, 0..1) -> colour
  // one piece: P its middle line, A the way across, U the way up, W half widths, T heights, all by the ring; col a THREE.Color; la(t): how light along it; t0..t1 where on the
  // whole hair it lies; back: with a face underneath
  piece(P, A, U, W, T, sec, col, { la = (t) => 0.86 + 0.2 * t, v0 = 0, v1 = 1, back = true } = {}) {
    const M = P.length, K = sec.length, X = (r, s) => { const [x, h] = sec[s]; return V().copy(P[r]).addScaledVector(A[r], W[r] * x).addScaledVector(U[r], T[r] * h); }, Q = Array.from({ length: M }, (_, r) => Array.from({ length: K }, (_, s) => X(r, s))), var_ = 1 + 0.10 * (hash(this.k * 3.7 + 1) - 0.5) * 2; this.k++;
    const c = new THREE.Color(), D = V(), E = V(), F = V(), put = (q, nx, ny, nz, l, t) => { this.p.push(q.x, q.y, q.z); this.n.push(nx, ny, nz); c.copy(col); if (this.tint) this.tint(c, v0 + (v1 - v0) * t); if (this.pale && l < 1) l = l ** (1 + 1.1 * this.pale); const k = Math.max(0, 0.10 - c.r - c.g - c.b) * 0.9 * Math.max(0, l - 0.72); this.c.push(Math.min(1, c.r * l + k), Math.min(1, c.g * l + k), Math.min(1, c.b * l + k * 1.1)); };   /* (black hair: its edges catch some light, or it is a hole) */
    const strip = (s, e, up, l0, l1) => { const o = this.p.length / 3; for (let r = 0; r < M; r++) { const a = Q[r][s], b = Q[r][e], r0 = Math.max(0, r - 1), r1 = Math.min(M - 1, r + 1); D.copy(Q[r1][s]).add(Q[r1][e]).sub(Q[r0][s]).sub(Q[r0][e]); E.copy(b).sub(a); if (E.lengthSq() < 1e-5) { const q = Math.max(0, M - 3); E.copy(Q[q][e]).sub(Q[q][s]); } F.copy(E).cross(D); const w = (sec[s][0] + sec[e][0]) / 2; if (up > 0 ? F.dot(U[r]) * 0.7 + F.dot(A[r]) * w < 0 : F.dot(U[r]) > 0) F.negate(); F.normalize(); const t = r / (M - 1), L = la(t) * var_; put(a, F.x, F.y, F.z, l0 * L, t); put(b, F.x, F.y, F.z, l1 * L, t); }
      // wind it to face the way its corners do
      const g = o + Math.floor(M / 2) * 2, pa = (q) => V(this.p[q * 3], this.p[q * 3 + 1], this.p[q * 3 + 2]), a = pa(g - 2), flip = pa(g - 1).sub(a).cross(pa(g).sub(a)).dot(V(this.n[g * 3], this.n[g * 3 + 1], this.n[g * 3 + 2])) < 0; for (let r = 0; r < M - 1; r++) { const q = o + r * 2; if (flip) this.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); else this.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } };
    for (let s = 0; s < K - 1; s++) strip(s, s + 1, 1, (sec[s][2] + sec[s + 1][2]) / 2 * (sec[s][1] < sec[s + 1][1] ? 0.95 : 1.02), (sec[s][2] + sec[s + 1][2]) / 2 * (sec[s][1] < sec[s + 1][1] ? 1.06 : 0.92)); if (back) strip(0, K - 1, -1, 0.5, 0.5);
  }
  // a lock on a sheet: at(u, v) -> { p, n } the sheet and the way out of it; path: [[u, v], ...] a few places on it; w, T: its half width and height at its broadest;
  // lift: how far the point stands off
  on(at, path, w, T, sec, col, { M = 8, lift = 1.2, root = 0.62, v = null, sink = 0.35, bow = 0 } = {}) {
    const cv = new THREE.CatmullRomCurve3(path.map(([a, b]) => V(a, b, 0)), false, 'catmullrom', 0.5), P = [], U = [], A = [], W = [], H = [], q = V(); for (let r = 0; r <= M; r++) { const t = r / M; cv.getPoint(t, q); const S = at(q.x, q.y), e = t < 0.36 ? root + (1 - root) * sm(0, 0.36, t) : Math.pow(Math.max(0, 1 - ((t - 0.36) / 0.64) ** 1.9), 0.72); P.push(S.p.clone().addScaledVector(S.n, -sink * (1 - t) + lift * t ** 1.6 + bow * Math.sin(Math.PI * t))); U.push(S.n.clone()); W.push(Math.max(0.04, w * e)); H.push(Math.max(0.03, T * (0.5 + 0.5 * sm(0, 0.3, t)) * Math.pow(Math.max(0, 1 - t ** 2.4), 0.6))); }
    for (let r = 0; r <= M; r++) { const d = P[Math.min(M, r + 1)].clone().sub(P[Math.max(0, r - 1)]).normalize(), a = d.clone().cross(U[r]); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); A.push(a); U[r].copy(a).cross(d).normalize(); }
    this.piece(P, A, U, W, H, sec, col, v ? { v0: v[0], v1: v[1] } : {});
  }
  // a strand down a line: pts, half widths and heights at each; up: which way its ridges look (a vector, or by t)
  along(pts, wid, up, sec, col, { M = 10, v0 = 0, v1 = 1, la = undefined, round = false } = {}) {
    const cv = new THREE.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : V(...q))), false, 'catmullrom', 0.5), rc = new THREE.CatmullRomCurve3(wid.map((q, i) => V(q[0], q[1], i)), false, 'catmullrom', 0.5), P = [], U = [], A = [], W = [], H = [], t3 = V(), w = V();
    for (let r = 0; r <= M; r++) { const t = r / M; P.push(cv.getPoint(t)); cv.getTangent(t, t3); rc.getPoint(t, w); const u = (typeof up === 'function' ? up(t) : up).clone(), a = t3.clone().cross(u); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); A.push(a); U.push(a.clone().cross(t3).normalize()); W.push(Math.max(0.03, w.x)); H.push(Math.max(0.03, w.y)); }
    if (round) { const S0 = sec.map(([x, h, l]) => [x, h, l]), n = S0.length; void n; }
    this.piece(P, A, U, W, H, sec, col, { v0, v1, ...(la ? { la } : {}) });
  }
  // a closed strand with ridges all the way round it: `k` of them; a and b its half widths
  rope(pts, rads, ref, k, deep, col, { M = 12, v0 = 0, v1 = 1, la = (t) => 0.88 + 0.16 * t, twist = 0 } = {}) {
    const cv = new THREE.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : V(...q))), false, 'catmullrom', 0.5), rc = new THREE.CatmullRomCurve3(rads.map((q, i) => V(q[0], q[1], i)), false, 'catmullrom', 0.5), P = V(), T = V(), A = V(), B = V(), w = V(), n = k * 2, Q = [], var_ = 1 + 0.08 * (hash(this.k * 3.7 + 1) - 0.5) * 2; this.k++;
    for (let r = 0; r <= M; r++) { const t = r / M; cv.getPoint(t, P); cv.getTangent(t, T); rc.getPoint(t, w); A.copy(ref).addScaledVector(T, -ref.dot(T)); if (A.lengthSq() < 1e-6) A.set(0, 0, 1).addScaledVector(T, -T.z); A.normalize(); B.copy(T).cross(A); Q.push(Array.from({ length: n }, (_, j) => { const f = j / n * 6.2832 + twist * t, g = j % 2 ? 1 - deep : 1; return V().copy(P).addScaledVector(A, Math.cos(f) * Math.max(0.02, w.x) * g).addScaledVector(B, Math.sin(f) * Math.max(0.02, w.y) * g); })); }
    const c = new THREE.Color(), D = V(), E = V(), F = V(), O = Q.map((q) => q.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / n));
    for (let j = 0; j < n; j++) { const e = (j + 1) % n, o = this.p.length / 3; for (let r = 0; r <= M; r++) { const a = Q[r][j], b = Q[r][e], r0 = Math.max(0, r - 1), r1 = Math.min(M, r + 1), t = r / M; D.copy(Q[r1][j]).add(Q[r1][e]).sub(Q[r0][j]).sub(Q[r0][e]); E.copy(b).sub(a); if (E.lengthSq() < 1e-4) { const q = r < M / 2 ? Math.min(M, 2) : M - 2; E.copy(Q[q][e]).sub(Q[q][j]); } F.copy(E).cross(D).normalize(); if (F.dot(V().copy(a).add(b).multiplyScalar(0.5).sub(O[r])) < 0) F.negate(); for (const [q, l] of [[a, j % 2 ? 0.76 : 1.05], [b, e % 2 ? 0.76 : 1.05]]) { this.p.push(q.x, q.y, q.z); this.n.push(F.x, F.y, F.z); c.copy(col); if (this.tint) this.tint(c, v0 + (v1 - v0) * t); const L = l * la(t) * var_; this.c.push(Math.min(1, c.r * L), Math.min(1, c.g * L), Math.min(1, c.b * L)); } }
      const g = o + Math.floor(M / 2) * 2, pa = (q) => V(this.p[q * 3], this.p[q * 3 + 1], this.p[q * 3 + 2]), a = pa(g), flip = pa(g + 1).sub(a).cross(pa(g + 2).sub(a)).dot(V(this.n[g * 3], this.n[g * 3 + 1], this.n[g * 3 + 2])) < 0; for (let r = 0; r < M; r++) { const q = o + r * 2; if (flip) this.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); else this.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  }
  // a plait of three down a line, w wide (a function of t), n crossings; ca and cb its two colours. front: which way it looks
  plait(pts, n, w, front, ca, cb, v0 = 0.3, v1 = 1) {
    const cv = new THREE.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : V(...q))), false, 'catmullrom', 0.5), T = V(), A = V(), F = V();
    for (let k = 0; k < 3; k++) for (let h = 0; h < n; h++) {   // one lobe of the plait: from where the strand comes up at one side to where it goes under at the other
      if (h % 3 !== k) continue; const s = h % 2 ? 1 : -1, t0 = (h - 0.55) / n, t1 = (h + 1.35) / n, P = [], U = [], AA = [], W = [], H = [], M = 6;
      for (let r = 0; r <= M; r++) { const q = r / M, t = Math.min(1, Math.max(0, t0 + (t1 - t0) * q)), W0 = w(t), c = cv.getPoint(t); cv.getTangent(t, T); F.copy(front).addScaledVector(T, -front.dot(T)).normalize(); A.copy(T).cross(F).normalize(); const x = s * (0.62 - 1.02 * q ** 1.15) * W0, z = (0.30 + 0.62 * Math.sin(Math.PI * Math.min(1, q * 1.02 + 0.04)) ** 0.8 - 0.30 * q) * W0 * 0.62; P.push(c.addScaledVector(A, x).addScaledVector(F, z - W0 * 0.24)); U.push(F.clone().addScaledVector(A, s * (0.5 - q) * 0.9).normalize()); const e = Math.sin(Math.PI * (0.10 + 0.86 * q)) ** 0.62; W.push(W0 * 0.40 * e); H.push(W0 * 0.34 * e); }
      for (let r = 0; r <= M; r++) { const d = P[Math.min(M, r + 1)].clone().sub(P[Math.max(0, r - 1)]).normalize(), a = d.clone().cross(U[r]).normalize(); AA.push(a); U[r].copy(a).cross(d).normalize(); }
      this.piece(P, AA, U, W, H, SEC.thin, h % 2 ? cb : ca, { v0: v0 + (v1 - v0) * Math.max(0, t0), v1: v0 + (v1 - v0) * Math.min(1, t1), la: (t) => 0.80 + 0.26 * Math.sin(Math.PI * t) });
    }
    // what they lie on: a dark core, so that nothing shows between them
    const N = Math.max(8, n * 2); this.rope(Array.from({ length: 9 }, (_, i) => cv.getPoint(i / 8)), Array.from({ length: 9 }, (_, i) => [w(i / 8) * 0.46, w(i / 8) * 0.30]), V(1, 0, 0), 5, 0.2, new THREE.Color().copy(cb).multiplyScalar(0.8), { M: N, v0, v1, twist: n * 0.9 });
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
