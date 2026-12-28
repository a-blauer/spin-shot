// (NOTES 522) Pieces cut with flat faces, for what the first two chapters are made of. A solid is told by the planes that cut it; every edge gets a
// narrow plane of its own that catches the light. Everything in the map's own measures: x, y along the ground, z up; k is a piece's number.

// it takes nothing from any other file, so that everything can take from it
export const TAU = Math.PI * 2, DG = 57.2958, lerp = (a, b, t) => a + (b - a) * t, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, pick = (L, n) => L[Math.floor(wv(n) * L.length) % L.length];
export const mix = (a, b, k) => { const f = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (f(16) << 16) | (f(8) << 8) | f(0); };
export const quad = (G, a, b, c, d, col) => { const k = G.n; for (const p of [a, b, c, d]) G.v(p[0], p[1], p[2], col); G.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
export const tri = (G, a, b, c, col) => { const k = G.n; for (const p of [a, b, c]) G.v(p[0], p[1], p[2], col); G.idx.push(k, k + 1, k + 2); };
// a bar from a to b, w and d its half sizes across
export const strut = (G, a, b, w, d, c) => { const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...v), m = G.n; G.box(0, 0, 0, l / 2, w, d, c); G.place(m, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, yaw: Math.atan2(v[1], v[0]) * DG, pitch: -Math.asin(v[2] / l) * DG }); };
export const sh = (c, k) => mix(c, k < 0 ? 0x1c1410 : 0xfff4dc, Math.abs(k)), fl = (c, k, a = 0.2) => sh(c, (wv(k * 3.7 + 1.3) - 0.5) * a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// a face with any number of corners, turned to look along n
export const face = (G, L, n, c) => { if (L.length < 3) return; const m = cross(add(L[1], L[0], -1), add(L[2], L[0], -1)), Q = dot(m, n) < 0 ? L.slice().reverse() : L, k = G.n; for (const p of Q) G.v(p[0], p[1], p[2], c); for (let i = 1; i < Q.length - 1; i++) G.idx.push(k, k + i, k + i + 1); };

// what the planes [nx, ny, nz, d] (n of length 1, what lies at n.p <= d is kept) leave: [number of the plane, its corners] for each that shows
function faces(PL) {
  const F = [];
  for (let i = 0; i < PL.length; i++) {
    const [a, b, c, d] = PL[i], n = [a, b, c], u = unit(cross(Math.abs(c) < 0.9 ? [0, 0, 1] : [1, 0, 0], n)), v = cross(n, u), B = 2e4; let Q = [[B, B], [-B, B], [-B, -B], [B, -B]].map(([s, t]) => [a * d + u[0] * s + v[0] * t, b * d + u[1] * s + v[1] * t, c * d + u[2] * s + v[2] * t]);
    for (let j = 0; j < PL.length && Q.length > 2; j++) { if (j === i) continue; const [e, f, g, w] = PL[j], D = Q.map((p) => e * p[0] + f * p[1] + g * p[2] - w); if (D.every((x) => x <= 1e-4)) continue; const N = []; for (let k = 0; k < Q.length; k++) { const p = Q[k], q = Q[(k + 1) % Q.length], x = D[k], y = D[(k + 1) % Q.length]; if (x <= 1e-4) N.push(p); if ((x < -1e-4 && y > 1e-4) || (x > 1e-4 && y < -1e-4)) { const t = x / (x - y); N.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); } } Q = N; }
    if (Q.length > 2) F.push([i, Q]);
  }
  return F;
}
// the solid they leave. col(n, i): the colour of a face; bev: how wide the plane along an edge is (0: sharp); lit: how much lighter it is
export function solid(G, PL, col, { bev = 4, lit = 0.17 } = {}) {
  const E = []; if (bev) { const seen = new Set(); for (const [i, Q] of faces(PL)) for (let k = 0; k < Q.length; k++) { const p = Q[k], q = Q[(k + 1) % Q.length]; if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < bev) continue; for (let j = 0; j < PL.length; j++) { if (j === i) continue; const [e, f, g, w] = PL[j]; if (Math.abs(e * p[0] + f * p[1] + g * p[2] - w) > 0.02 || Math.abs(e * q[0] + f * q[1] + g * q[2] - w) > 0.02) continue; const key = Math.min(i, j) * 997 + Math.max(i, j); if (seen.has(key)) break; seen.add(key); if (dot(PL[i], PL[j]) > 0.93) break; const n = unit(add(PL[i], PL[j])); E.push([n[0], n[1], n[2], dot(n, p) - bev * 0.5, i, j]); break; } } }
  for (const [i, Q] of faces([...PL, ...E])) { const n = i < PL.length ? PL[i] : E[i - PL.length], c = i < PL.length ? col(n, i) : sh(mix(col(PL[n[4]], n[4]), col(PL[n[5]], n[5]), 0.5), n[2] > -0.35 ? lit : -lit * 0.6); face(G, Q, n, c); }
}
// ---- a boulder: r its half sizes, n planes; sink: how much of it is under the ground; moss: a colour for what looks up
export function boulder(G, [x, y, z], [rx, ry, rz], k, cols, { n = 13, bev = null, sink = 0.32, moss = null, flat = 0 } = {}) {
  const PL = []; for (let i = 0; i < n; i++) { const c = 1 - 1.86 * (i + 0.5) / n, s = Math.sqrt(1 - c * c), a = i * 2.3999 + k * 1.7, j = (q) => (wv(k * 13 + i * 3.1 + q) - 0.5) * 0.44, m = unit([Math.cos(a) * s + j(0), Math.sin(a) * s + j(1), c + j(2) * (c > 0.8 ? 0.4 : 1)]), d = Math.hypot(rx * m[0], ry * m[1], rz * m[2]) * (0.82 + 0.2 * wv(k * 7 + i * 1.9)); PL.push([...m, d * (m[2] > 0.86 && flat ? 1 - flat : 1)]); } PL.push([0, 0, -1, rz * sink]);
  const m0 = G.n; solid(G, PL, (m, i) => (moss !== null && m[2] > 0.66 ? fl(moss, k + i, 0.2) : fl(sh(pick(cols, k * 3 + i * 1.7), m[2] * 0.1), k * 5 + i, 0.12)), { bev: bev === null ? Math.min(rx, ry, rz) * 0.13 : bev }); G.map(m0, ([a, b, c]) => [a + x, b + y, c + z]);
}
// ---- a squared stone, none of its sides quite true; half sizes h; knock: how many of its corners are off. Placed by hand
export function stone(G, [hx, hy, hz], k, c, { bev = null, tilt = 0.09, knock = 1 } = {}) {
  const j = (i) => (wv(k * 17 + i * 2.3) - 0.5) * 2 * tilt, PL = []; let i = 0; for (const [a, h] of [[0, hx], [1, hy], [2, hz]]) for (const s of [-1, 1]) { const n = [j(i), j(i + 7), j(i + 13)]; n[a] = s; const u = unit(n); PL.push([...u, h * (1 - 0.06 * wv(k + i * 5))]); i++; }
  for (let q = 0; q < knock; q++) { const s = [wv(k * 3 + q * 11) < 0.5 ? -1 : 1, wv(k * 5 + q * 7) < 0.5 ? -1 : 1, wv(k * 7 + q * 5) < 0.3 ? -1 : 1], u = unit([s[0] * (0.5 + wv(k + q)) / hx, s[1] * (0.5 + wv(k + q + 3)) / hy, s[2] * (0.5 + wv(k + q + 5)) / hz]); PL.push([...u, dot(u, [s[0] * hx, s[1] * hy, s[2] * hz]) * (0.8 - 0.12 * wv(k * 9 + q))]); }
  solid(G, PL, (n, q) => fl(sh(c, n[2] * 0.09), k * 5 + q, 0.13), { bev: bev === null ? Math.min(hx, hy, hz) * 0.2 : bev });
}
export const stoneAt = (G, at, h, k, c, P_ = {}, o = {}) => { const m = G.n; stone(G, h, k, c, o); G.place(m, { x: at[0], y: at[1], z: at[2], ...P_ }); };
// ---- a flat piece of any outline [x, z] (no corner of it turned in), from y0 to y1 (y0 < y1; its front looks to -y), its edges off by b
export function plate(G, L, y0, y1, c, { b = 4, back = true } = {}) {
  const n = L.length, cx = L.reduce((s, p) => s + p[0], 0) / n, cz = L.reduce((s, p) => s + p[1], 0) / n, I = L.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz) || 1; return [x - (x - cx) / d * b * 1.25, z - (z - cz) / d * b * 1.25]; });
  face(G, I.map(([x, z]) => [x, y0, z]), [0, -1, 0], c); if (back) face(G, I.map(([x, z]) => [x, y1, z]), [0, 1, 0], sh(c, -0.12));
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, o = [(L[i][0] + L[j][0]) / 2 - cx, 0, (L[i][1] + L[j][1]) / 2 - cz], up = o[2] / (Math.hypot(o[0], o[2]) || 1); face(G, [[I[i][0], y0, I[i][1]], [I[j][0], y0, I[j][1]], [L[j][0], y0 + b, L[j][1]], [L[i][0], y0 + b, L[i][1]]], [o[0] * 0.5, -Math.hypot(o[0], o[2]), o[2] * 0.5], sh(c, 0.14 + 0.08 * up)); face(G, [[L[i][0], y0 + b, L[i][1]], [L[j][0], y0 + b, L[j][1]], [L[j][0], y1 - (back ? b : 0), L[j][1]], [L[i][0], y1 - (back ? b : 0), L[i][1]]], o, sh(c, 0.1 * up - 0.06)); if (back) face(G, [[I[i][0], y1, I[i][1]], [I[j][0], y1, I[j][1]], [L[j][0], y1 - b, L[j][1]], [L[i][0], y1 - b, L[i][1]]], [o[0] * 0.5, Math.hypot(o[0], o[2]), o[2] * 0.5], sh(c, 0.05)); }
}
// ---- a round thing in n flat sides: prof [[r, z], ...] from the bottom up; col(i, j): a side, a row; ph turns it; at(p): bends it
export function turned(G, n, prof, col, { ph = 0, squash = [1, 1], tw = 0, un = 0, k = 0, lid = false } = {}) {
  const p = (i, j) => { const q = ((i % n) + n) % n, a = (q + tw * j) / n * TAU + ph, r = prof[j][0] * (1 + un * (wv(k + q * 3.1 + j * 7.7) - 0.5) * 2); return [Math.cos(a) * r * squash[0], Math.sin(a) * r * squash[1], prof[j][1]]; };
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const c = col(i, j); if (c === null) continue; const a = (i + 0.5 + tw * (j + 0.5)) / n * TAU + ph, dr = prof[j][0] - prof[j + 1][0], dz = prof[j + 1][1] - prof[j][1], l = Math.hypot(dr, dz) || 1, N = [Math.cos(a) * dz / l, Math.sin(a) * dz / l, dr / l], A = p(i, j), B = p(i + 1, j), C = p(i + 1, j + 1), D = p(i, j + 1); if (prof[j + 1][0] < 0.01) face(G, [A, B, C], N, c); else if (prof[j][0] < 0.01) face(G, [A, C, D], N, c); else if (tw || un) { face(G, [A, B, C], N, c); face(G, [A, C, D], N, sh(c, 0.05)); } else face(G, [A, B, C, D], N, c); }
  if (lid) { const j = prof.length - 1; face(G, Array.from({ length: n }, (_, i) => p(i, j)), [0, 0, 1], col(0, j)); }
}
// ---- a bundle of straw from a to b: n strips laid round its line, ra thick at a, rm in the middle (bound there), rb at b
export function straw(G, a, b, ra, rm, rb, n, k, cols, { at = 0.5, w = 1.5, core = null } = {}) {
  const d = unit(add(b, a, -1)), s = unit(cross(Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], d)), t = cross(d, s), M = add(a, add(b, a, -1), at), p = (o, r, g) => add(add(o, s, Math.cos(g) * r), t, Math.sin(g) * r);
  if (core !== null) for (let i = 0; i < 6; i++) { const g0 = i / 6 * TAU, g1 = (i + 1) / 6 * TAU, N = add([0, 0, 0], p([0, 0, 0], 1, (g0 + g1) / 2)); face(G, [p(a, ra * 0.8, g0), p(a, ra * 0.8, g1), p(M, rm * 0.86, g1), p(M, rm * 0.86, g0)], N, core); face(G, [p(M, rm * 0.86, g0), p(M, rm * 0.86, g1), p(b, rb * 0.8, g1), p(b, rb * 0.8, g0)], N, core); }
  for (let i = 0; i < n; i++) { const q = k * 7 + i * 1.3, g = (i + 0.5 * wv(q)) / n * TAU, f = Math.PI / n * w, r = 0.9 + 0.2 * (i % 2), c = fl(pick(cols, q), q, 0.24), N = p([0, 0, 0], 1, g), A = add(a, d, -wv(q + 3) * ra * 0.5), B = add(b, d, wv(q + 5) * rb * 0.5); face(G, [p(A, ra * r, g - f * 0.8), p(A, ra * r, g + f * 0.5), p(M, rm * r, g + f), p(M, rm * r, g - f)], N, sh(c, -0.06)); face(G, [p(M, rm * r, g - f), p(M, rm * r, g + f), p(B, rb * r, g + f * 0.4), p(B, rb * r, g - f * 0.6)], N, sh(c, 0.05)); }
}
// a rope or band round a line at p, looking along d: r out, w wide
export function band(G, p, d, r, w, c, { n = 10, k = 0 } = {}) { d = unit(d); const s = unit(cross(Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], d)), t = cross(d, s), q = (g, o, u) => add(add(add(p, s, Math.cos(g) * o), t, Math.sin(g) * o), d, u); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, N = add([0, 0, 0], add([0, 0, 0], q((a + b) / 2, 1, 0), 1), 1), m = [N[0] - p[0], N[1] - p[1], N[2] - p[2]], cc = fl(c, i + k, 0.3); face(G, [q(a, r, -w / 2), q(b, r, -w / 2), q(b, r * 1.02, w / 2), q(a, r * 1.02, w / 2)], m, cc); face(G, [q(a, r * 0.8, w / 2), q(b, r * 0.8, w / 2), q(b, r * 1.02, w / 2), q(a, r * 1.02, w / 2)], d, sh(cc, 0.12)); } }
// ---- a leaf or a petal: two planes with a fold between them, from o along d (a unit way), its face to n; L long, W wide, at: where it is widest, up: how its tip bends toward n
export function leaf(G, o, d, n, L, W, c, { at = 0.5, up = 0, fold = 0.2, under = null } = {}) {
  const s = unit(cross(d, n)), T = add(add(o, d, L), n, up * L), M = add(add(o, d, L * at), n, up * L * at * at), l = add(add(M, s, -W / 2), n, W * fold), r = add(add(M, s, W / 2), n, W * fold); face(G, [o, M, T, l], n, sh(c, 0.08)); face(G, [o, r, T, M], n, sh(c, -0.08)); if (under !== null) { const q = (p) => add(p, n, -1.2); face(G, [o, M, T, l].map(q), add([0, 0, 0], n, -1), under); face(G, [o, r, T, M].map(q), add([0, 0, 0], n, -1), sh(under, -0.1)); }
}
// a thin stalk through points, three-sided
export function stalk(G, pts, r, c, { n = 3, tip = 0.5 } = {}) { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = unit(add(b, a, -1)), s = unit(cross(Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], d)), t = cross(d, s), r0 = r * lerp(1, tip, i / (pts.length - 1)), r1 = r * lerp(1, tip, (i + 1) / (pts.length - 1)); for (let j = 0; j < n; j++) { const g0 = j / n * TAU, g1 = (j + 1) / n * TAU, q = (p, g, w) => add(add(p, s, Math.cos(g) * w), t, Math.sin(g) * w); face(G, [q(a, g0, r0), q(a, g1, r0), q(b, g1, r1), q(b, g0, r1)], add([0, 0, 0], q([0, 0, 0], (g0 + g1) / 2, 1)), sh(c, (j / n - 0.4) * 0.22)); } } }
// ---- moss let down over an edge: a ragged piece from a to b (both on the edge), hanging h, a hand's breadth proud of n
export function fringe(G, a, b, n, h, k, c, { m = 6, lift = 3 } = {}) { const T = []; for (let i = 0; i <= m; i++) T.push(add(add(a, add(b, a, -1), i / m), n, lift)); for (let i = 0; i < m; i++) { const x = lerp(0.35, 1, wv(k * 7 + i * 3.1)) * h, q = add(add(T[i], add(T[i + 1], T[i], -1), 0.3 + 0.4 * wv(k + i)), [0, 0, -x]); face(G, [T[i], T[i + 1], add(T[i + 1], [0, 0, -x * 0.42]), q, add(T[i], [0, 0, -x * 0.34])], n, fl(c, k * 3 + i, 0.24)); } }
// (NOTES 524) wicker: nu by nv strands going over and under one another across a flat piece W by H. o: its lower corner; u, v along it, n out of it; d how far a strand stands out
export function weave(G, o, u, v, n, W, H, nu, nv, cols, k = 0, d = 9) {
  const w = W / nu, h = H / nv, P = (x, y, z) => add(add(add(o, u, x), v, y), n, z);
  face(G, [P(0, 0, 0), P(W, 0, 0), P(W, H, 0), P(0, H, 0)], n, sh(cols[0], -0.62));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const x = i * w, y = j * h, hz = (i + j) % 2 === 0, g = hz ? h * 0.10 : w * 0.10, e = d * (0.9 + 0.35 * wv(i * 3.7 + j * 5.1 + k)), c = fl(pick(cols, i * 1.3 + j * 2.9 + k), i * 7 + j * 3 + k, 0.16);
    if (hz) { const y0 = y + g, y1 = y + h - g, m = y + h / 2, a = P(x, y0, 0), b = P(x + w, y0, 0), q = P(x + w, y1, 0), r = P(x, y1, 0), A = P(x + w * 0.24, m, e), B = P(x + w * 0.76, m, e); face(G, [a, b, B, A], n, sh(c, -0.16)); face(G, [r, q, B, A], n, sh(c, 0.10)); face(G, [a, r, A], n, sh(c, -0.05)); face(G, [b, q, B], n, sh(c, -0.05)); }
    else { const x0 = x + g, x1 = x + w - g, m = x + w / 2, a = P(x0, y, 0), b = P(x1, y, 0), q = P(x1, y + h, 0), r = P(x0, y + h, 0), A = P(m, y + h * 0.24, e), B = P(m, y + h * 0.76, e); face(G, [a, r, B, A], n, sh(c, 0.04)); face(G, [b, q, B, A], n, sh(c, -0.08)); face(G, [a, b, A], n, sh(c, -0.18)); face(G, [r, q, B], n, sh(c, 0.10)); } }
}
// ---- (NOTES 533) the stones round an arch or a round window, each cut to its wedge, with an even joint between them: in the y-z plane, facing +x, from angle a0 to a1 (0 is +y, up through +z). r0, r1 their inner and outer edge, d how far out they stand, back to where they go in;
// sy, sz squash the ring; key: how much bigger the middle one is. (They were square boxes set round in a ring: they ran into each other at the inside, in one plane, and flickered, and gaped at the outside)
export function wedges(G, { r0, r1, n, a0 = 0, a1 = Math.PI, d = 18, back = -8, sy = 1, sz = 1, cols, gap = 3, key = 0, k = 1, b = 2.6, joint = 0x6a604e }) {
  const P = (a, r, x) => [x, Math.cos(a) * r * sy, Math.sin(a) * r * sz], rm = (r0 + r1) / 2, whole = Math.abs(a1 - a0) > 6.28;
  for (let i = 0; i < n; i++) {
    const K = key && i === (n >> 1) ? key : 0, A = a0 + (a1 - a0) * i / n, B = a0 + (a1 - a0) * (i + 1) / n, m = (A + B) / 2, g = gap / 2 / rm, u = A + (i || whole ? g : 0), v = B - (i < n - 1 || whole ? g : 0), q = b / rm, R0 = r0 - K * 0.35, R1 = r1 + K + (K ? 0 : 5 * (wv(k * 5 + i) - 0.5)), D = d + K * 0.3 + 3 * (wv(k * 3 + i * 1.7) - 0.3), c = fl(pick(cols, k + i * 1.3), k + i, 0.13), E = D - b;
    const I = [P(u + q, R0 + b, D), P(v - q, R0 + b, D), P(v - q, R1 - b, D), P(u + q, R1 - b, D)], O = [P(u, R0, E), P(v, R0, E), P(v, R1, E), P(u, R1, E)], N = [P(m, -1, 0), P(v, 1, 0), P(m, 1, 0), P(u, 1, 0)], T = [[0, -Math.cos(m), -Math.sin(m)], [0, -Math.sin(v), Math.cos(v)], [0, Math.cos(m), Math.sin(m)], [0, Math.sin(u), -Math.cos(u)]];
    face(G, I, [1, 0, 0], c); for (let e = 0; e < 4; e++) { const f = (e + 1) % 4, up = T[e][2]; void N; face(G, [O[e], O[f], I[f], I[e]], add(T[e], [1, 0, 0], 0.8), sh(c, 0.16 + 0.1 * up)); face(G, [[back, O[e][1], O[e][2]], [back, O[f][1], O[f][2]], O[f], O[e]], T[e], sh(c, up > 0.3 ? 0.06 : up < -0.3 ? -0.26 : -0.12)); }
    face(G, [P(A, R0 + 1, d * 0.45), P(B, R0 + 1, d * 0.45), P(B, r1 - 1, d * 0.45), P(A, r1 - 1, d * 0.45)], [1, 0, 0], joint);
  }
}
