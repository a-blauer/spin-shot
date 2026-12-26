// Small made things in one mesh (NOTES 486): nets of points laid over whatever they are sewn, riveted or strapped to, with
// their colour in every point. Gloves (gloves.js) lay them on a hand, boots (boots.js) on a last. Points are plain [x, y, z].
import { handVec } from './hands.js';
export const { add, sub, mul, nrm, len } = handVec;
const PI = Math.PI;
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rgb = (c) => (Array.isArray(c) ? c : [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]);
export const sh = (c, k) => rgb(c).map((v) => Math.min(1, v * k)), mx = (a, b, k) => { a = rgb(a); b = rgb(b); return a.map((v, i) => v + (b[i] - v) * k); };
export const hex = (c) => { const q = rgb(c); return (Math.round(q[0] * 255) << 16) | (Math.round(q[1] * 255) << 8) | Math.round(q[2] * 255); };
// where the rows of a patch lie: the first and the last right at its rim, which goes straight down into what it lies on
export const rim = (n) => (i) => (i <= 0 ? 0 : i >= n ? 1 : i === 1 ? 0.012 : i === n - 1 ? 0.988 : 0.012 + 0.976 * (i - 1) / (n - 2));
export const bev = (d) => 0.62 + 0.38 * Math.sqrt(cl(d));   // the height of a plate at d from its rim: a bevel, then flat

// Three layers: c cloth and leather, m metal, g light
export class Net {
  constructor(tiny = 0.8) { this.L = { c: null, m: null, g: null }; this.on = null; this.tiny = tiny; }   // on: the point a stiff piece is fixed to (a claw, a stone): on a hand it moves with that and does not bend
  lay(k) { return this.L[k] || (this.L[k] = { pos: [], col: [], idx: [], on: [] }); }
  fix(p, f) { const was = this.on; this.on = p; f(); this.on = was; }
  // a net of points: F(a, b) -> [point, colour, the way out there], a and b from 0 to 1; round: it closes on itself across a
  net(k, na, nb, F, round = false) {
    const L = this.lay(k), o = L.pos.length / 3, w = round ? na : na + 1, out = []; for (let j = 0; j <= nb; j++) for (let i = 0; i < w; i++) { const [p, c, n] = F(i / na, j / nb), q = rgb(c); L.pos.push(p[0], p[1], p[2]); L.col.push(q[0], q[1], q[2]); const e = this.on || p; L.on.push(e[0], e[1], e[2]); out.push(n); }
    const T = []; for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const a = j * w + i, b = j * w + ((i + 1) % w), c = a + w, d = b + w; T.push(a, b, c, b, d, c); }
    let vote = 0; const P = (i) => { const q = (o + i) * 3; return [L.pos[q], L.pos[q + 1], L.pos[q + 2]]; }; for (let i = 0; i < T.length; i += 3) { const a = P(T[i]), n = cross(sub(P(T[i + 1]), a), sub(P(T[i + 2]), a)), q = len(n); if (q < 1e-9) T[i] = -1; else vote += Math.sign(dot(n, out[T[i]])) * Math.sqrt(q); }   // two rows on one line are a border between colours: there is nothing to draw there
    for (let i = 0; i < T.length; i += 3) if (T[i] >= 0) L.idx.push(o + T[i], o + T[i + (vote < 0 ? 2 : 1)], o + T[i + (vote < 0 ? 1 : 2)]);
  }
  // a cord or a horn along points; r a number or r(t)
  cord(k, pts, r, col, sides = 6, closed = false) {
    const n = pts.length, R = typeof r === 'function' ? r : () => r, C = typeof col === 'function' ? col : () => col; let N = null;
    const rows = pts.map((p, i) => { const t = nrm(sub(pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)])); if (!N) N = Math.abs(t[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]; N = nrm(sub(N, mul(t, dot(N, t)))); return [p, N, cross(t, N)]; }); if (closed) rows.push(rows[0]);
    const m = rows.length - 1; this.net(k, sides, m, (a, b) => { const j = Math.round(b * m), [p, u, v] = rows[j], h = a * PI * 2, d = add(mul(u, Math.cos(h)), mul(v, Math.sin(h))), t = j / m; return [add(p, mul(d, Math.max(0.01, R(t)))), C(t), d]; }, true);
  }
  // a button, a rivet, a stone: a low dome at p facing n, r across, h high
  dome(k, p, n, r, h, col, na = 10, nb = 3) { const [u, v] = this.side(n), was = this.on; this.on = was || p; this.net(k, na, nb + 1, (a, b) => { const j = Math.round(b * (nb + 1)), t = Math.max(0, (j - 1) / nb), e = t * PI / 2, q = a * PI * 2, d = add(mul(u, Math.cos(q)), mul(v, Math.sin(q))), c = typeof col === 'function' ? col(t) : col; return [add(p, add(mul(d, r * Math.cos(e)), mul(n, j ? h * Math.sin(e) : -0.3))), c, add(mul(d, Math.cos(e)), mul(n, Math.sin(e)))]; }, true); this.on = was; }
  side(n) { const u = nrm(cross(Math.abs(n[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0], n)); return [u, cross(n, u)]; }
  // a ring lying round p, facing n: R across, r thick
  hoop(k, p, n, R, r, col, seg = 14, sides = 5, ax = null) { const [u, v] = ax || this.side(n), P = []; for (let i = 0; i < seg; i++) { const a = (i / seg) * PI * 2, q = Array.isArray(R) ? R : [R, R]; P.push(add(p, add(mul(u, Math.cos(a) * q[0]), mul(v, Math.sin(a) * q[1])))); } this.cord(k, P, r, col, sides, true); }
  // a small block with soft edges, X, Y and Z its own directions
  block(k, p, X, Y, Z, [w, h, d], col, e = 0.4) { const s = (v) => Math.sign(v) * Math.abs(v) ** e, small = Math.max(w, h, d) < this.tiny; this.net(k, small ? 8 : 12, small ? 4 : 6, (a, b) => { const q = a * PI * 2, f = (b - 0.5) * PI * 0.998, x = s(Math.cos(f)) * s(Math.cos(q)), y = s(Math.cos(f)) * s(Math.sin(q)), z = s(Math.sin(f)); return [add(p, add(add(mul(X, x * w / 2), mul(Y, y * h / 2)), mul(Z, z * d / 2))), col, add(add(mul(X, x), mul(Y, y)), mul(Z, z))]; }, true); }
  // one stitch: a little raised bar lying along Y, w wide, l long, h high; n the way out
  dash(p, Y, n, w, l, h, col) { const X = cross(Y, n); this.net('c', 4, 2, (a, b) => { const i = Math.round(a * 4), j = Math.round(b * 2), sx = i === 0 || i === 3 ? -1 : 1, sy = i < 2 ? -1 : 1, k = j === 2 ? 0 : 1; return [add(p, add(add(mul(X, sx * w * 0.5 * k), mul(Y, sy * l * 0.5 * (j === 2 ? 0.55 : 1))), mul(n, j ? h * 0.5 : -h))), col, add(n, add(mul(X, sx), mul(Y, sy)))]; }, true); }
  // the finished layers, each with its points' own light: [{ k, pos, nor, col, idx, on }]
  done() { const out = []; for (const k of ['c', 'm', 'g']) { const L = this.L[k]; if (!L) continue; const P = L.pos, N = new Float32Array(P.length);
    for (let i = 0; i < L.idx.length; i += 3) { const a = L.idx[i] * 3, b = L.idx[i + 1] * 3, c = L.idx[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const q of [a, b, c]) { N[q] += nx; N[q + 1] += ny; N[q + 2] += nz; } }
    for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    for (const [o, own] of L.own || []) N.set(own, o);   // a piece that came with its own light keeps it (toys.js)
    out.push({ k, pos: Float32Array.from(P), nor: N, col: Float32Array.from(L.col), idx: L.idx, on: Float32Array.from(L.on) }); } return out; }
}
