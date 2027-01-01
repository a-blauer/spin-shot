// (NOTES 538) What a gnome wears over his eyes. It used to hang in the air at the front of the brim, a hand's breadth before the face, and cut into the hat. Now every piece is seated:
//   - spectacles rest on the nose, whatever nose it is, stand close to the cheeks and hook over the ears;
//   - whatever is strapped on (goggles, the loupe, the spyglass, the patch) has a rim that follows the skin all the way round;
//   - the hat makes room: up and back a little over a pair of glasses, cocked to the other side over a single eye (hatOver).
// Made with the toy kit in the head's own measure: x across (+x is his left), y up, z out of the face; the eyes are at y 17.
import { add, sub, mul, nrm, dot, cross, cl, sh, mx } from './nets.js';
const PI = Math.PI, TAU = PI * 2;
// which eyes a piece is for: 2 both, 1 the one on +x, -1 the other
export const EYES = { specs: 2, shades: 2, googly: 2, twotone: 2, pincenez: 2, goggles: 2, monocle: 1, spyglass: 1, loupe: 1, eyepatch: -1, mothmask: 2 };
export const STRAPPED = ['goggles', 'spyglass', 'loupe', 'eyepatch'];
const LIFT = { boonie: 2, bucket: 1.2, runehelm: 1.2, scholar: 1.1, halo: 0.7, curl: 0.7, straight: 0.5, candles: 0.6 };   // brims that hang down in front
export const hatOver = (id, hat) => { const e = EYES[id], l = LIFT[hat] || 0; return !e ? null : e === 2 ? { y: 24.3 + l, z: -1.3, back: 0.13, side: 0 } : { y: 23.5 + l, z: -1.3, back: 0.12, side: 0.12 * e }; };

// T: a Toy. o.skin(x, y, lift) -> [the point on the face there, the way out]; o.nose(z) -> { y, rx, ry }: the nose as thick as it is at z
export function eyewear(T, { id, a, b, skin, nose, hair = 0x9a9a9a, fem = false }) {
  const UP = [0, 1, 0], CY = 17;
  const half = (z, y) => { const N = nose(z), q = (y - N.y) / N.ry; return Math.abs(q) >= 1 ? 0 : N.rx * Math.sqrt(1 - q * q); };   // how far the nose reaches to either side there
  // where a lens stands and how it is turned: its middle p, its own axes, Z out of the face
  const stand = (s, cx, cy, cz, yaw, up = 0) => { const Z = nrm([s * Math.sin(yaw), Math.sin(up), Math.cos(yaw)]), X = nrm(cross(UP, Z)); return { s, p: [s * cx, cy, cz], X, Y: cross(Z, X), Z }; };
  const at = (e, x, y, z = 0) => add(e.p, add(add(mul(e.X, x), mul(e.Y, y)), mul(e.Z, z)));
  // the same, seated on the skin: r is how far out its rim lies; it is moved out until its rim clears the cheek everywhere
  const seat = (s, cx, cy, r, yaw, up = 0.05) => { const e = stand(s, cx, cy, 0, yaw, up); let out = -1e9; for (let i = 0; i < 32; i++) { const h = i / 32 * TAU, q = at(e, Math.cos(h) * r, Math.sin(h) * r), S = skin(q[0], q[1], 0)[0]; out = Math.max(out, (S[2] - q[2]) / e.Z[2]); } e.p = add(e.p, mul(e.Z, out)); return e; };
  // a sleeve from the skin to a ring that stands off it: rows [radius, how far out (0 on the skin, 1 at the ring's own plane), colour]
  const sleeve = (k, e, R, z, col) => { const m = R.length - 1; T.net(k, 40, m, (u, v) => { const h = u * TAU, j = Math.round(v * m), [r, f] = R[j], c = Math.cos(h), y = Math.sin(h), q = at(e, c * r, y * r, z), S = skin(q[0], q[1], -0.5)[0], p = add(mul(S, 1 - f), mul(q, f)); return [p, typeof col === 'function' ? col(j, h) : col, add(add(mul(e.X, c), mul(e.Y, y)), mul(e.Z, 0.2))]; }, true); };
  const ring = (k, e, R, r, col, z = 0, seg = 40) => T.hoop(k, at(e, 0, 0, z), e.Z, R, r, col, seg, 9, [e.X, e.Y]);
  // a pane of glass to an outline, a little domed; darker toward its foot
  const pane = (e, out, dome, c, z = 0, k = 'c', low = 0.82) => T.net(k, 36, 7, (u, v) => { const h = u * TAU, q = out(h), x = q[0] * v, y = q[1] * v; return [at(e, x, y, z + dome * (1 - v * v)), typeof c === 'function' ? c(x, y) : sh(c, low + (1 - low) * cl(0.5 + y / 9)), add(e.Z, add(mul(e.X, x * 0.05 * dome), mul(e.Y, y * 0.05 * dome)))]; }, true);
  const round = (r, ry = r) => (h) => [Math.cos(h) * r, Math.sin(h) * ry];
  // two slanting lights on a glass r across: [how far over, how wide, how long]
  const glint = (e, r, z, dome, c, k = 'g', L = [[-0.3, 0.2, 0.62], [0.08, 0.09, 0.5]]) => { for (const [x0, w, l] of L) T.net(k, 1, 6, (u, v) => { const t = (v - 0.5) * 2 * l, x = (x0 + t * 0.55 + (u - 0.5) * w * (1 - 0.2 * Math.abs(t))) * r, y = t * 0.86 * r; return [at(e, x, y, z + dome * (1 - (x * x + y * y) / (r * r)) + 0.14), c, e.Z]; }); };
  // the arm of a pair of spectacles: from the hinge past the temple, over the ear and down behind it
  const arm = (s, H, col, h = 0.8, w = 0.42) => T.loft('c', [H, [s * 20.9, H[1] - 0.2, 10.5], [s * 22.4, 17.3, 3], [s * 23.1, 15.9, -2.2], [s * 23.3, 12.6, -5.4], [s * 22.9, 9.6, -6.2]], (t) => [h * (1 - 0.25 * t), w], col, { pw: 0.55, step: 1.1, ends: [0, 1] });
  // over the nose from one frame to the other, lying on it
  const bridge = (k, A, B, r, col, z = 22.4, lift = 0.2) => { const N = nose(z), y = (x) => N.y + N.ry * Math.sqrt(Math.max(0.1, 1 - (x / N.rx) ** 2)) + lift + (Array.isArray(r) ? r[0] : r), q = N.rx * 0.45; T.loft(k, [A, [-q, Math.max(A[1] + 0.2, y(q)), z], [0, Math.max(A[1] + 0.6, y(0)), z + 0.2], [q, Math.max(B[1] + 0.2, y(q)), z], B], r, col, { step: 0.7, sides: 9, ends: [0, 0] }); };
  const frames = (r, f) => { const cz = 20.7, cx = cl(half(cz + 1, CY) + r * 0.86, 11.6, 13.4); for (const s of [-1, 1]) f(stand(s, cx, CY, cz, 0.2), s); return { cx, cz }; };

  // a brow over an eye: up 1 raised above a monocle, 0 hanging down over the eye, so there is nothing to see of it but hair. A woman's is a fine line, and that eye is shut
  const brow = (s, up) => { const on = (x, y, l) => skin(s * x, y, l)[0];
    if (fem) { T.loft('c', [on(6.4, 21 + up * 1.4, 0.2), on(10.5, 22.6 + up * 1.2, 0.35), on(16.4, 20.6 + up, 0.15)], (t) => 0.62 * (0.45 + Math.sin(PI * Math.min(1, t * 0.85 + 0.15))) * 0.8, sh(hair, 0.8), { sides: 7, step: 0.8 });
      if (!up) { T.loft('c', [on(7.6, 16.9, 0.12), on(10.6, 15.7, 0.2), on(14.6, 17, 0.12)], (t) => 0.34 + 0.12 * Math.sin(PI * t), 0x2a1a14, { sides: 6, step: 0.6 }); for (const [x, y, d] of [[12.4, 16, 0.7], [13.6, 16.5, 1.2], [14.6, 17, 1.7]]) T.loft('c', [on(x, y, 0.15), on(x + d * 0.6, y - 0.7, 0.5), on(x + d, y - 0.7, 0.8)], (t) => 0.26 * (1 - 0.8 * t), 0x2a1a14, { sides: 5, step: 0.5 }); } return; }
    for (let i = 0; i < 4; i++) { const f = i / 3, P = [on(4.8 + i * 0.5, 21.6 - i * 1.7, 0.2), on(8.6 + i * 0.6, 22 - i * 1.75, 1.7), on(13.2 + i * 0.5, 20.6 - i * 1.75, 1.9), on(16.8 - i * 0.3, 18.2 - i * 1.35, 1.2), on(19 - i * 0.9, 15.6 - i * 0.7, 0.5)];   // four fat locks combed outward, one over the next
      T.loft('c', P, (t) => { const k = Math.sin(PI * Math.min(1, 0.1 + t * 0.86)) ** 0.7 * (1 - 0.35 * t); return [1.75 * k + 0.08, 1.25 * k + 0.08]; }, (t, h) => sh(hair, 0.8 + 0.22 * t + 0.1 * f + 0.1 * Math.cos(h)), { sides: 9, step: 0.9 }); } };
  switch (id) {
    case 'specs': { const r = 5.7, I = {}; frames(r, (e, s) => { pane(e, round(r), 0.7, 0xc3dde2); glint(e, r, 0, 0.7, 0xf4fcff); ring('c', e, r + 0.35, 0.78, a); I[s] = at(e, -s * (r + 0.4) * 0.8, (r + 0.4) * 0.6); arm(s, at(e, s * (r + 0.6), 1.6), a); T.dome('m', at(e, s * (r + 0.9), 1.7, 0.5), e.Z, 0.55, 0.4, 0xc9a43a); }); bridge('c', I[-1], I[1], 0.7, a); break; }

    case 'shades': { const o = (k) => (h) => { const c = Math.cos(h), s = Math.sin(h); return [k * 6.7 * Math.sign(c) * Math.abs(c) ** 0.72, k * (s > 0 ? 4.7 : 5) * Math.sign(s) * Math.abs(s) ** 0.78]; }, I = {};
      frames(6, (e, s) => { const O = (k) => (h) => { const q = o(k)(h); return [q[0], q[1] + s * q[0] * 0.1 + (q[1] < 0 ? -Math.abs(q[0]) * -0.06 : 0)]; };   // the outer corners a little up
        pane(e, O(1), 1.1, (x, y) => mx(0x15111a, 0x4a4660, cl(0.35 + y / 9) ** 2)); glint(e, 5.6, 0, 1.1, 0x8f8aa8, 'c', [[-0.24, 0.24, 0.52], [0.16, 0.09, 0.42]]);
        T.cord('c', Array.from({ length: 44 }, (_, i) => { const q = O(1.03)(i / 44 * TAU); return at(e, q[0], q[1], 0.1); }), 0.74, a, 8, true); I[s] = at(e, -s * 6.2, 2.4); arm(s, at(e, s * 7, 2.6), a, 1.15, 0.5); T.dome('m', at(e, s * 6.6, 3, 0.7), e.Z, 0.45, 0.35, 0xd8d8e0); }); bridge('c', I[-1], I[1], [0.95, 0.6], a); break; }

    case 'googly': { const r = 5.9, I = {}; frames(r + 0.2, (e, s) => { pane(e, round(r), 1.2, 0xfdf6e6, 0, 'c', 0.93); const p = at(e, -s * 0.9, 0.2, 1.05), q = nrm(add(e.Z, mul(e.X, -s * 0.08)));   // eyes painted on the glass, looking a bit down the nose
        T.oval('c', p, q, e.Y, 3.5, 3.5, 0.4, (t) => (t < 0.2 ? 0x25588c : 0x3f8ad0), 24, 3, 0.4); T.oval('c', add(p, mul(q, 0.34)), q, e.Y, 2, 2, 0.24, 0x140d12, 20, 2, 0.2); T.oval('g', add(p, add(mul(q, 0.52), add(mul(e.X, 0.9), mul(e.Y, 1.1)))), q, e.Y, 0.85, 0.85, 0.16, 0xffffff, 12, 2, 0.1);
        ring('c', e, r + 0.45, 1.05, a); I[s] = at(e, -s * r * 0.86, r * 0.62); arm(s, at(e, s * (r + 0.9), 1.4), a);
        for (let k = 0; k < 4; k++) { const h = 0.02 + k * 0.34, c = Math.cos(h) * s, y = Math.sin(h), A = at(e, c * (r + 1.1), y * (r + 1.1), 0.2), B = at(e, c * (r + 3.5), y * (r + 1.1) + y * 1.6 + 0.5, 0.9); T.loft('c', [A, add(mul(add(A, B), 0.5), mul(e.Y, -0.22)), B], (t) => 0.42 * (1 - 0.82 * t), 0x140d12, { sides: 6, step: 0.6 }); } }); bridge('c', I[-1], I[1], 1, a); break; }

    case 'twotone': { const box = (w, h, q) => { const P = []; for (const [x, y, f] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 4; i++) { const g = (f + i / 4) * PI / 2; P.push([x * (w / 2 - q) + Math.cos(g) * q, y * (h / 2 - q) + Math.sin(g) * q]); } return P; }, F = 0x2c2420, I = {};
      frames(6, (e, s) => { const c = s < 0 ? a : b; T.cut('c', at(e, 0, 0, 0.1), e.X, e.Y, e.Z, box(14, 10.8, 1.5), { th: 1.9, bev: 0.35, col: F, edge: sh(F, 1.35), side: sh(F, 0.8), holes: [box(11, 7.8, 0.9)] }); T.cut('c', at(e, 0, 0, -0.1), e.X, e.Y, e.Z, box(11.3, 8.1, 0.9), { th: 0.5, bev: 0.1, col: c }); for (const [x0, w] of [[-2.6, 1.5], [0.1, 0.7]]) T.net('g', 1, 1, (u, v) => [at(e, x0 + (v - 0.5) * 3.8 + (u - 0.5) * w, (v - 0.5) * 6.4, 0.24), mx(c, 0xffffff, 0.72), e.Z]);
        T.dome('m', at(e, s * 5.9, 3.9, 1), e.Z, 0.5, 0.36, 0xd8a83a); I[s] = at(e, -s * 6.2, 3); arm(s, at(e, s * 6.9, 3), F, 1.15, 0.5); }); bridge('c', I[-1], I[1], [1, 0.75], F); break; }

    case 'pincenez': { const r = 4.7, cz = 22.4, cy = 17.6, cx = cl(half(cz, cy) + r * 0.93, 9.4, 13), I = {}; let end = null; for (const s of [-1, 1]) { const e = stand(s, cx, cy, cz, 0.16); pane(e, round(r), 0.6, 0xc3dde2); glint(e, r, 0, 0.6, 0xf4fcff); ring('m', e, r + 0.2, 0.5, a);
        T.oval('m', at(e, -s * (r + 0.1), -1.2, -0.7), nrm(add(mul(e.X, -s), mul(e.Z, -0.5))), e.Y, 0.8, 1.5, 0.4, sh(a, 0.8), 10, 2, 0.5);   // the pads that pinch the nose
        I[s] = at(e, -s * r * 0.72, r * 0.72); if (s > 0) end = at(e, r + 0.6, -0.3); }
      bridge('m', I[-1], I[1], 0.45, a, 22.4, 0.7); T.dome('m', end, [0.4, 0, 1], 0.6, 0.5, a); T.chain([end, [19, 13.7, 15.6], [22.4, 12.9, 8.6], [24.2, 14, 2.4], [24.6, 15.6, -1.6]], 0.32, 0.14, a, { k: 'm', long: 1.6 }); break; }

    case 'goggles': { const r = 5.8, H = 1.9; const inn = {}; for (const s of [-1, 1]) { const e = seat(s, 11.3, CY - 0.4, 6, 0.24); sleeve('c', e, [[6.6, 0], [7, 0.3], [6.95, 0.62], [6.4, 0.9], [6, 1]], H, (j) => sh(0x4a3626, [0.7, 0.9, 1.05, 1.1, 1][j])); ring('m', e, r + 0.25, 1, b, H); ring('m', e, r - 0.55, 0.34, sh(b, 0.72), H + 0.5); pane(e, round(r - 0.5), 1.3, 0x4a8a5e, H + 0.1, 'c', 0.7); glint(e, r - 0.7, H + 0.1, 1.3, 0xd6ffd8);
        for (let i = 0; i < 6; i++) { const h = (i + 0.5) / 6 * TAU, c = Math.cos(h), y = Math.sin(h); T.dome('m', at(e, c * (r + 0.25), y * (r + 0.25), H + 0.9), e.Z, 0.42, 0.3, sh(b, 1.25)); }
        const L = at(e, s * 6.9, 1.6, H * 0.45); T.block('m', L, nrm(add(mul(e.X, s * 0.55), mul(e.Z, -0.8))), e.Y, nrm(add(mul(e.X, s * 0.8), mul(e.Z, 0.55))), [2.4, 5, 0.9], b, 0.5);   // the buckle the strap is on
        inn[s] = at(e, -s * 5.6, 3.4, H * 0.7); }
      bridge('c', inn[-1], inn[1], [1.15, 0.6], 0x4a3626, 21.6, -0.1); break; }

    case 'monocle': { const r = 5.7, e = seat(1, 11.9, CY - 0.4, r, 0.26); sleeve('m', e, [[r + 0.2, 0], [r + 0.5, 0.6], [r + 0.3, 1]], 0.6, sh(a, 0.78)); ring('m', e, r + 0.3, 0.85, a, 0.7); ring('m', e, r - 0.35, 0.28, sh(a, 0.75), 1.1); pane(e, round(r - 0.2), 1, 0xc3dde2, 0.7); glint(e, r - 0.4, 0.7, 1, 0xf4fcff);
      brow(-1, 0); if (fem) brow(1, 1);
      const E = at(e, (r + 1.3) * 0.94, -(r + 1.3) * 0.34, 0.7); T.hoop('m', E, nrm(add(e.Z, mul(e.X, 0.6))), 0.85, 0.26, a, 14, 6); T.chain([E, [20.4, 12.7, 11.6], [23, 12.4, 6.2], [24.3, 13.8, 1.8], [24.6, 15.6, -1.6]], 0.36, 0.15, a, { k: 'm', long: 1.6 }); break; }

    case 'spyglass': { const e = seat(1, 11.9, CY, 5.9, 0.13, 0.03); sleeve('c', e, [[6.5, 0], [7, 0.3], [6.7, 0.65], [5.6, 1]], 3, (j) => sh(b, [0.9, 1.3, 1.5, 1.1][j]));
      const hi = sh(a, 1.28), lo = sh(a, 0.8); T.turn('m', at(e, 0, 0, 0), e.Z, [[[5.4, 2.4], [5.9, 2.9], [5.9, 3.9], [5.2, 4.4], [5, 4.4]], [[5.1, 4.4], [4.9, 10.4]], [[5.2, 10.4], [5.7, 10.8], [5.7, 12], [5, 12.5], [4, 12.5]], [[4.1, 12.5], [3.95, 18]], [[4.3, 18], [4.8, 18.4], [4.8, 19.5], [4.2, 19.9], [3.1, 19.9]], [[3.25, 19.9], [3.15, 23.6]], [[3.5, 23.6], [4.7, 25], [4.9, 27.2], [4.5, 27.8], [4, 27.6], [3.9, 26.9]]], (i, j) => (i % 2 === 0 ? (j === 1 || j === 2 ? hi : a) : i === 1 ? a : lo), { seg: 26, ax: [e.X, e.Y] });
      pane(e, round(4), 0.7, 0x9fd0dc, 26.8); glint(e, 3.7, 26.8, 0.7, 0xf4fcff); break; }

    case 'loupe': { const e = seat(1, 11.9, CY, 6.1, 0.18, 0.02); sleeve('c', e, [[6.8, 0], [7.3, 0.3], [7, 0.65], [6, 1]], 2.8, (j) => sh(0x3a2c22, [0.9, 1.15, 1.3, 1][j]));
      const hi = sh(b, 1.25); T.turn('m', at(e, 0, 0, 0), e.Z, [[[5.8, 2.2], [6.5, 2.8], [6.5, 4], [5.9, 4.5], [5.5, 4.5]], [[5.6, 4.5], [5.3, 8.6]], [[5.6, 8.6], [6.4, 9.2], [6.4, 11], [5.9, 11.6], [5.2, 11.4], [5, 10.4]]], (i, j) => (i === 1 ? sh(b, 0.86) : j === 1 || j === 2 ? hi : b), { seg: 28, ax: [e.X, e.Y] });
      for (let k = 0; k < 14; k++) { const h = k / 14 * TAU, d = add(mul(e.X, Math.cos(h)), mul(e.Y, Math.sin(h))); T.block('m', add(at(e, 0, 0, 10.1), mul(d, 6.35)), cross(e.Z, d), e.Z, d, [0.7, 1.7, 0.6], sh(b, 1.05)); }   // milled round the edge, to turn it by
      pane(e, round(5.1), 0.9, 0x8ae0d0, 10.4, 'c', 0.8); glint(e, 4.8, 10.4, 0.9, 0xf2fffa);
      for (const [h, r, d, c] of [[0.16, 3, 10.6, 0xf0a850], [-0.72, 2.5, 9.6, 0x6fb4f0]]) { const q = [Math.cos(h), Math.sin(h)], C = at(e, q[0] * d, q[1] * d, 6.8), f = { ...e, p: C }; T.bar('m', at(e, q[0] * 5.2, q[1] * 5.2, 6.6), at(e, q[0] * (d - r + 0.2), q[1] * (d - r + 0.2), 6.6), e.Z, 1.2, 0.5, sh(b, 0.9)); pane(f, round(r), 0.5, c); glint(f, r - 0.2, 0, 0.5, mx(c, 0xffffff, 0.75)); ring('m', f, r + 0.2, 0.48, b, 0, 26); T.dome('m', at(e, q[0] * 6.1, q[1] * 6.1, 7), e.Z, 0.7, 0.5, hi); }   // two more glasses, swung out to the side
      break; }

    case 'eyepatch': { const cx = -11, cy = 16.4, o = (h) => { const c = Math.cos(h), s = Math.sin(h); return [7.5 * Math.sign(c) * Math.abs(c) ** 0.86, (s > 0 ? 5.7 : 7) * Math.sign(s) * Math.abs(s) ** (s > 0 ? 0.62 : 0.95)]; }, L = (r) => (r > 0.985 ? -0.3 : 1.5 + 1.3 * (1 - r * r));   // leather, bulging a little over the eye, its rim down on the skin
      const on = (h, r, up = 0) => { const q = o(h); return skin(cx + q[0] * r, cy + q[1] * r, L(r) + up); }, R = [0, 0.25, 0.5, 0.72, 0.86, 0.93, 0.98, 1];
      T.net('c', 44, R.length - 1, (u, v) => { const r = R[Math.round(v * (R.length - 1))], [p, n] = on(u * TAU, r); return [p, sh(a, r > 0.9 ? 1.5 : 1.12 + 0.35 * (1 - r)), n]; }, true);
      for (let i = 0; i < 18; i++) { const h = (i + 0.5) / 18 * TAU, [p, n] = on(h, 0.8, 0.05), q = on(h, 0.7, 0.05)[0]; T.dash(p, nrm(sub(p, q)), n, 0.62, 1.9, 0.8, b); }
      break; }
    // (NOTES 609) a half mask from the winter ball: a moth with its wings open over both eyes, a hole in each to see through, gilt along every edge
    case 'mothmask': {
      const key = [[0, 9.3], [30, 14.2], [56, 8.3], [90, 6.5], [135, 8.1], [160, 10.5], [180, 10.3], [200, 10.7], [226, 7.7], [270, 6.3], [308, 9.6], [334, 7.9], [360, 9.3]], R_ = (d) => { d = ((d % 360) + 360) % 360; for (let i = 1; i < key.length; i++) if (d <= key[i][0]) { const [d0, r0] = key[i - 1], [d1, r1] = key[i], t = (d - d0) / (d1 - d0), k = t * t * (3 - 2 * t); return r0 + (r1 - r0) * k; } return 9.3; }, hole = (d) => { const c = Math.cos(d / 57.3), q = Math.sin(d / 57.3); return 1 / Math.sqrt((c / 5.5) ** 2 + (q / 4.1) ** 2); };
      // on the face as far as there is face, and past the temples on by itself, a little back
      const on = (s, x, y, l) => { const m = 18.4; if (x <= m) return skin(s * x, y, l)[0]; const p = skin(s * m, y, l)[0], o = x - m; return [p[0] + s * o * 0.90, p[1], p[2] - o * 0.40]; }, nq = (s, x, y) => { const q = skin(s * Math.min(18.4, x), y, 0)[1]; return x > 18.4 ? nrm(add(q, [s * 0.1, 0, 0.5])) : q; }, E = [10.3, 17.1], cream = a, teal = 0x2c8f90, rose = 0xb84a5a;
      for (const s of [-1, 1]) {
        const P = (d, v, l) => { const r0 = hole(d), r1 = R_(d), r = r0 + (r1 - r0) * v; return on(s, Math.max(0.05, E[0] + Math.cos(d / 57.3) * r), E[1] + Math.sin(d / 57.3) * r, l); }, NN = (d, v) => { const r0 = hole(d), r = r0 + (R_(d) - r0) * v, f = (v - 0.45) * 0.9; return nrm(add(nq(s, Math.max(0.05, E[0] + Math.cos(d / 57.3) * r), E[1] + Math.sin(d / 57.3) * r), [s * Math.cos(d / 57.3) * f, Math.sin(d / 57.3) * f, 0])); }, dome = (v) => 0.75 + 0.95 * Math.sin(PI * Math.min(1, v * 0.9 + 0.08));
        T.net('c', 64, 6, (u, v) => { const d = u * 360, f = Math.max(0, Math.cos((d - 32) / 57.3)), low = Math.max(0, Math.cos((d - 306) / 57.3)); return [P(d, v, dome(v)), mx(mx(sh(cream, 0.84 + 0.20 * v), teal, v > 0.42 ? 0.72 * f ** 6 : 0), rose, v > 0.5 ? 0.62 * low ** 9 : 0), NN(d, v)]; });
        const line = (v, l, r, c, n = 72) => T.loft('m', Array.from({ length: n + 1 }, (_, i) => P(i / n * 360, v, l)), () => r, c, { sides: 6, step: 0.9 }); line(1, 0.72, 0.58, b); line(0, 0.72, 0.46, sh(b, 1.12)); T.net('c', 48, 1, (u, v) => [P(u * 360, 0.0, v ? -0.4 : 0.7), sh(b, 0.55), [-s * Math.cos(u * TAU), -Math.sin(u * TAU), 0.2]]);   // (the inside of the hole)
        // and the eye that looks out of it, in the shade of the mask
        T.net('c', 40, 7, (u, v) => { const d = u * 360, k = v * 1.03, h = hole(d) * k, x = E[0] + Math.cos(d / 57.3) * h, y = E[1] + Math.sin(d / 57.3) * h; return [on(s, x, y, 0.06 + 0.62 * (1 - v * v)), sh(0xf3ead8, 0.98 - 0.42 * Math.max(0, (y - E[1]) / 4.1 + 0.25) - 0.30 * v ** 4), nq(s, x, y)]; }); { const x = E[0] - 0.9, y = E[1] - 0.15, n = nq(s, x, y), p = (l) => on(s, x, y, l); T.dome('c', p(0.55), n, 2.55, 0.34, 0x2a6e74); T.dome('c', p(0.80), n, 1.9, 0.2, 0x49a8a6); T.dome('g', p(0.93), n, 1.12, 0.2, 0x140f12); T.dome('g', on(s, x + 0.85, y + 0.95, 1.02), n, 0.48, 0.16, 0xffffff); T.net('c', 22, 4, (u, v) => { const x = E[0] + (u - 0.5) * 2 * 5.35, q = Math.sqrt(Math.max(0, 1 - ((x - E[0]) / 5.5) ** 2)), t = 4.05 * q, lo = 1.75 - 0.9 * ((x - E[0]) / 5.5) ** 2 - 0.16 * (x - E[0]), y = E[1] + Math.min(t, lo + (t - lo) * (1 - v)); return [on(s, x, y, 0.62 + 0.52 * v), sh(0x7c5444, 0.66 + 0.5 * v), nq(s, x, y)]; }); T.loft('c', [176, 155, 130, 105, 80, 55, 30, 8].map((d) => { const q = ((d + 360) % 360), h = hole(q) * 0.97; return on(s, E[0] + Math.cos(q / 57.3) * h, E[1] + Math.sin(q / 57.3) * h, 0.5); }), (q) => 0.62 * Math.sin(PI * (0.12 + 0.76 * q)), 0x3a2620, { sides: 6, step: 0.8 }); }
        for (const [d, t] of [[12, 0.96], [30, 0.96], [48, 0.94], [292, 0.95], [312, 0.96]]) T.loft('m', [0.12, 0.4, 0.7, t].map((v) => P(d + (v - 0.5) * 5, v, dome(v) + 0.10)), (q) => 0.30 * (1 - 0.35 * q), sh(b, 0.94), { sides: 5, step: 0.9 });
        { const d = 31, p = P(d, 0.66, 1.7), n = skin(s * 17, 21, 0)[1]; T.dome('c', p, n, 1.75, 0.5, 0xf6ecd6); T.dome('c', add(p, mul(n, 0.34)), n, 1.1, 0.42, 0x1f5f68); T.dome('m', add(p, mul(n, 0.62)), n, 0.5, 0.3, sh(b, 1.3)); }
        // a feeler, curled up on the brow
        T.loft('m', [[0.7, 21.4], [2.6, 23.2], [5.6, 24.0], [8.2, 23.5], [8.9, 22.3], [7.9, 21.9], [7.3, 22.6]].map(([x, y]) => on(s, x, y, 1.9)), (q) => 0.52 * (1 - 0.5 * q), b, { sides: 6, step: 0.6 });
        // (the ribbon that holds it goes all round the head, with a bow behind: character.js ribbonR)
      }
      // her body between the eyes, in rings
      T.loft('m', [[22.9, 1.6], [21, 2.0], [19, 2.1], [16.8, 2.0], [14.9, 1.7], [13.6, 1.3]].map(([y, l]) => skin(0, y, l)[0]), (q) => 1.5 * Math.sin(PI * (0.16 + 0.76 * q)) * (1 + 0.16 * Math.sin(q * 26)), sh(b, 0.82), { sides: 9, step: 0.35 }); T.dome('m', skin(0, 23.3, 1.2)[0], skin(0, 23, 0)[1], 1.35, 1.1, sh(b, 1.05)); break; }
    default: break;
  }
}
