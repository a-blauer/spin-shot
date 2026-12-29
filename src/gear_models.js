// (NOTES 499) What the classes send out: the Sniper's clockwork owl, the Engineer's shoulder turret, coil arm, mines and drone, the Gunner's
// sentries. "some are quite bad in modeling or effects (owl for sniper/engineer turrets are an example)" (2026-12-25). They were put together
// out of the game's plain boxes, balls and cylinders; these are modelled (toys.js): brass that is beaten and riveted, wood, leather, glass.
// Each function gives a Group, its moving parts in userData; what they are is made once and shared. x right, y up, and z ahead while it
// is being made; the spells want a thing's front along -z, so the ones that fly are turned round at the end.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { Toy, curve, knots, hash, gearOut, ringOut } from './toys.js';
import { add, sub, mul, nrm, cross, dot, sh, mx } from './nets.js';

const PI = Math.PI, TAU = PI * 2, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], S2 = [-1, 1];
export const C = { brass: 0xcf9a3e, brassL: 0xf2ca6a, brassD: 0x8f642a, cop: 0xb9663a, copL: 0xdd8b54, copD: 0x7b3f23, iron: 0x4b4e59, ironL: 0x7d8390, ironD: 0x2b2c33, wood: 0x82573a, woodL: 0xae7d50, woodD: 0x553622, lea: 0x6f452b, leaD: 0x482b1b, teal: 0x2f857d, tealL: 0x56b3a6, tealD: 0x1f5d58, red: 0xc43a2b, redD: 0x8c2219, cream: 0xf3e6c8, creamD: 0xcdb98f, amber: 0xffb63a, amberL: 0xffeaa6, ink: 0x1d1310, sky: 0x8fd4ff, skyL: 0xe8f8ff, green: 0x6fe08a, greenL: 0xd8ffd8 };
const mats = {}, matOf = (k, glow) => { const q = k + glow; return mats[q] || (mats[q] = k === 'g' ? toonMaterial({ vcol: true, glow }) : toonMaterial({ vcol: true, metal: k === 'm' ? 0.42 : 0 })); };
const GEO = new Map();
// what build lays, as up to three meshes on p: cloth, wood and enamel; bare metal; what shines
export function make(p, key, build, glow = 0.95) {
  if (!GEO.has(key)) { const T = new Toy(0.6); build(T); GEO.set(key, T.done().map((q) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(q.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(q.col, 3)); g.setIndex(q.idx); g.userData.keep = true; return [q.k, g]; })); }
  return GEO.get(key).map(([k, g]) => { const m = new THREE.Mesh(g, matOf(k, glow)); if (k === 'g') m.userData.noShadow = true; p.add(m); return m; });
}
export const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
const BALL = new THREE.SphereGeometry(0.5, 18, 12); BALL.userData.keep = true;
export const vmat = (k) => matOf(k, 0);
const lamps = {}, lampMat = (c, glow) => lamps[c + '|' + glow] || (lamps[c + '|' + glow] = toonMaterial({ color: c, glow }));
export const lamp = (p, x, y, z, d, c, glow = 2.2) => { const m = new THREE.Mesh(BALL, lampMat(c, glow)); m.position.set(x, y, z); m.scale.setScalar(d); m.userData.noShadow = true; p.add(m); return m; };   // a light that changes its colour or its size
export { lampMat };

// ---------------------------------------------------------------- makers
const rect = (w, h, r = 0.18) => { const a = w / 2, b = h / 2, q = Math.min(w, h) * r; return [[-a + q, -b], [a - q, -b], [a, -b + q], [a, b - q], [a - q, b], [-a + q, b], [-a, b - q], [-a, -b + q]]; };
const slab = (T, k, p, U, V, out, th, col, o = {}) => T.cut(k, p, U, V, cross(U, V), out, { th, bev: o.bev ?? Math.min(0.3, th * 0.26), col, edge: o.edge ?? sh(col, 1.22), side: o.side ?? sh(col, 0.74), holes: o.holes || [], back: o.back !== false });
const rod = (T, k, a, b, r, col, o = {}) => T.loft(k, [a, b], r, col, { sides: o.s || 10, ends: o.e || [0.3, 0.3], step: 60, bands: o.bands || [], pw: o.pw || 1, up: o.up || Y });
const studs = (T, p, n, R, m, r, h, col, a0 = 0, k = 'm') => { const [u, v] = T.side(n); for (let i = 0; i < m; i++) { const a = a0 + (i / m) * TAU; T.dome(k, add(p, add(mul(u, Math.cos(a) * R), mul(v, Math.sin(a) * R))), n, r, h, col, 7, 2); } };
// a wheel with teeth: spokes: how many (0: solid)
function gear(T, k, p, n, R, r, th, col, teeth = 12, spokes = 0, hub = 0.26) {
  const [u, v] = T.side(n), H = []; for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU, w = PI / spokes * 0.66, L = []; for (const [q, s] of [[0.36, -1], [0.36, 1], [0.8, 1], [0.8, 0.33], [0.8, -0.33], [0.8, -1]]) L.push([Math.cos(a + w * s * (q < 0.5 ? 0.6 : 1)) * r * q, Math.sin(a + w * s * (q < 0.5 ? 0.6 : 1)) * r * q]); H.push(L); }
  T.cut(k, p, u, v, nrm(n), gearOut(teeth, R, r, 0.5), { th, bev: th * 0.2, col, edge: sh(col, 1.25), side: sh(col, 0.68), holes: H }); for (const s of S2) T.dome(k, add(p, mul(nrm(n), s * th * 0.42)), mul(nrm(n), s), R * hub, th * 0.55, sh(col, 1.12), 12, 3);
}
// wire wound round a line from p along n
const coil = (T, k, p, n, R, len, turns, r, col, R2 = R) => { const [u, v] = T.side(n), m = Math.round(turns * 12), P = Array.from({ length: m + 1 }, (_, i) => { const t = i / m, a = t * turns * TAU, q = R + (R2 - R) * t; return add(p, add(mul(n, len * t), add(mul(u, Math.cos(a) * q), mul(v, Math.sin(a) * q)))); }); T.cord(k, P, r, col, 6); };
// the wings of a wing nut or a key, across U, its hole
const fly = (T, k, p, U, V, w, h, th, col) => { const L = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * TAU, c = Math.cos(a); return [c * w / 2, Math.sin(a) * h / 2 * (0.4 + 0.6 * Math.abs(c) ** 1.1)]; }), H = S2.map((s) => ringOut(10, w * 0.13, h * 0.2).map(([x, y]) => [x + s * w * 0.29, y])); slab(T, k, p, U, V, L, th, col, { holes: H, bev: th * 0.24 }); };
// a dial: a rim, a face with marks on it
function dial(T, p, n, up, r, col = C.brass) { const u = nrm(sub(up, mul(n, dot(up, n)))), v = cross(u, n); T.turn('m', p, n, [[[r * 1.22, -r * 0.5], [r * 1.24, r * 0.16], [r * 1.12, r * 0.34], [r * 0.98, r * 0.3], [r * 0.95, r * 0.06]]], col, { seg: 22 }); T.dome('c', p, n, r * 0.97, r * 0.05, C.cream, 20, 1); for (let i = 0; i < 7; i++) { const a = -2.2 + i * 0.733, d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))); T.bar('c', add(p, add(mul(d, r * 0.66), mul(n, r * 0.05))), add(p, add(mul(d, r * 0.84), mul(n, r * 0.05))), n, r * 0.09, r * 0.05, i > 4 ? C.red : C.ink); } }

const BRONZE = 0x5c3d24, BREAST = 0xf6e6bd;
// ================================================================ the Sniper's hook (NOTES 543: it was a box, tubes and cones). A grapnel of forged steel, three prongs bent back, an eye for the line; it points to -y
const STEEL = 0x8f97a5, STEELD = 0x4c525e, LINE = 0xdcbf86, LINED = 0x9c7844;
export function grapnel() {
  const g = grp();
  make(g, 'grapnel', (T) => {
    T.turn('m', [0, 0, 0], [0, -1, 0], [[[0, -9], [1.2, -9], [1.4, -7.8]], [[1.4, -7.8], [1.3, 5.4], [1.9, 7.2], [1.6, 9.4], [0.8, 11.8], [0, 12.4]]], STEEL, { seg: 14 }); T.turn('m', [0, -4.4, 0], [0, -1, 0], [[[1.3, -2.4], [2.5, -2], [2.5, 1.6], [1.3, 2.2]]], C.brass, { seg: 16 }); T.hoop('m', [0, 10.6, 0], Z, 2, 0.6, C.brassL, 14, 6);
    for (let i = 0; i < 3; i++) { const a = PI / 2 + (i / 3) * TAU, d = [Math.cos(a), 0, Math.sin(a)], q = (r, y) => [d[0] * r, y, d[2] * r]; T.horn([q(0.4, -7), q(2.8, -10.4), q(5.6, -10.2), q(7.7, -6.8), q(8.2, -2.4)], 1.35, STEEL, { k: 'm', sides: 10, tip: 0.05, step: 0.8, up: [0, -1, 0] }); T.turn('m', q(3.1, -10.4), nrm([d[0], 0, d[2]]), [[[1.1, -0.7], [1.65, -0.5], [1.65, 0.5], [1.1, 0.7]]], C.brassD, { seg: 10 }); }
  }); return g;
}
// what it is shot with, worn on the back of the forearm: a leather bracer, a walnut stock, the brass tube the grapnel sits in with a little steel bow across it, a reel of line at its side. Along y: the wrist at 0, the elbow at 36; z out of the back of the arm. Made three times as large as it is worn
export function wristHook() {
  const g = grp(), z0 = 18.8;
  make(g, 'wristhook', (T) => {
    const R = (y) => 11.4 + 0.06 * y, dir = (a) => [Math.sin(a), 0, Math.cos(a)], on = (a, y, h = 0) => add([0, y, 0], mul(dir(a), R(y) + h)), A = 1.3;
    T.net('c', 18, 10, (a, b) => { const u = (a - 0.5) * 2, y = 3 + 31 * b; return [on(u * A, y, 1.3 - 0.9 * Math.abs(u) ** 7), sh(C.lea, 0.88 + 0.16 * hash(Math.round(a * 18) * 3 + Math.round(b * 10) * 7)), dir(u * A)]; });
    for (const s of S2) { T.cord('c', Array.from({ length: 9 }, (_, i) => on(s * A, 3 + 31 * i / 8, 0.6)), 0.9, C.leaD, 6); for (let i = 0; i < 9; i++) T.dash(on(s * (A - 0.17), 5 + i * 3.4, 1.3), Y, dir(s * (A - 0.17)), 0.55, 2, 0.5, LINE); }
    for (const y of [3, 34]) T.cord('c', Array.from({ length: 13 }, (_, i) => on((i / 6 - 1) * A, y, 0.9)), 0.9, C.leaD, 6);
    for (const y of [8.6, 28.4]) { T.turn('c', [0, y, 0], Y, [[[R(y) + 0.4, -2.3], [R(y) + 2.1, -2], [R(y) + 2.1, 2], [R(y) + 0.4, 2.3]]], C.leaD, { seg: 30 }); for (const s of S2) { const a = s * 0.98, n = dir(a), t = [Math.cos(a), 0, -Math.sin(a)]; slab(T, 'm', on(a, y, 2.5), t, Y, rect(5.4, 6.2, 0.2), 1, C.brass, { edge: C.brassL, holes: [rect(3, 3.4, 0.15)] }); T.bar('m', add(on(a, y, 2.9), mul(t, -1.2)), add(on(a, y, 2.9), mul(t, 2)), n, 0.7, 0.5, C.brassL); } }
    T.loft('c', [[0, 1.6, z0 - 3.6], [0, 9, z0 - 3.2], [0, 22, z0 - 3], [0, 36, z0 - 3.8]], (t) => [2.5 + 1.1 * Math.sin(PI * t) ** 0.5, 3.6 + 1.9 * Math.sin(PI * Math.min(1, t * 1.15)) ** 0.7], (t, h) => mx(C.woodD, C.woodL, 0.32 + 0.3 * Math.sin(h * 5 + Math.sin(t * 9) * 1.6)), { up: Z, sides: 18, pw: 0.66, ends: [0.5, 0.5], step: 1.1 });   // the stock
    T.turn('m', [0, 0, z0], Y, [[[2.3, 3], [2.5, -1.9], [4.3, -1.9], [5, -0.9], [5, 1], [4, 2.2]], [[3.5, 2.2], [3.4, 27]], [[4.3, 27], [4.7, 28], [4.7, 31], [3.7, 33.4], [1.7, 34.8], [0, 35]]], (i) => [C.brassL, C.brass, C.brassL][i], { seg: 22 }); T.dome('c', [0, 1.6, z0], [0, -1, 0], 2.4, 0.1, C.ink, 12, 1);
    for (const y of [10.4, 20.6]) T.turn('m', [0, y, z0], Y, [[[3.3, -1.3], [4.2, -1], [4.2, 1], [3.3, 1.3]]], C.cop, { seg: 22 }); studs(T, [0, 29.5, z0], Y, 4.7, 8, 0.55, 0.5, C.brassD);
    T.loft('m', [[-15, 13.4, z0 + 1.4], [-10, 8, z0 + 1.9], [-4, 5.5, z0 + 2.2], [4, 5.5, z0 + 2.2], [10, 8, z0 + 1.9], [15, 13.4, z0 + 1.4]], (t) => { const q = 1 - Math.abs(t - 0.5) * 2; return [1.2 + 1.2 * q, 0.6 + 0.6 * q]; }, (t) => (Math.abs(t - 0.5) < 0.11 ? C.brassD : STEEL), { up: Z, sides: 10, pw: 0.8, bands: [0.39, 0.61], step: 1.2 }); for (const s of S2) T.dome('m', [s * 15, 13.4, z0 + 1.4], nrm([s, 0.9, 0]), 1.2, 1.1, C.brassL, 10, 3);   // the bow
    T.cord('c', [[-14.8, 13.4, z0 + 1.6], [-7.6, 19.4, z0 + 3.2], [-2.4, 24, z0 + 4.6], [2.4, 24, z0 + 4.6], [7.6, 19.4, z0 + 3.2], [14.8, 13.4, z0 + 1.6]], 0.5, 0xefe3c6, 6); T.block('m', [0, 25, z0 + 4.2], X, Y, Z, [6.2, 3, 3.4], STEELD, 0.3); slab(T, 'm', [0, 25.6, z0 + 6.4], X, Z, [[-0.8, -1.4], [0.8, -1.4], [0.5, 2.6], [-0.5, 2.6]], 1.6, C.brassL);   // drawn, and the catch that holds it
    T.at([-6.4, 18.6, z0 - 3.4], [0, 0, 1], Y, [-1, 0, 0], () => {   // the reel: two flanges, the line wound between them, a crank
      T.turn('m', [0, 0, 0], Z, [[[0, 0], [5.4, 0], [5.7, 0.5], [5.7, 1.1], [5.2, 1.5], [3.6, 1.5]]], C.brass, { seg: 24 }); T.turn('m', [0, 0, 5], Z, [[[3.6, 0], [5.2, 0], [5.7, 0.4], [5.7, 1], [5.3, 1.5], [3, 1.6], [2.2, 2.3], [0, 2.5]]], C.brass, { seg: 24 }); coil(T, 'c', [0, 0, 1.7], Z, 4.3, 3.2, 4.4, 0.62, LINE); T.turn('c', [0, 0, 1.2], Z, [[4, 0], [4, 4]], LINED, { seg: 18 }); studs(T, [0, 0, 6.5], Z, 4.2, 6, 0.5, 0.5, C.brassL);
      T.loft('m', [[0, 0, 7.6], [2.6, 2.6, 8.1], [4.6, 4.8, 8.1]], [0.9, 0.6], STEEL, { up: Z, sides: 8, step: 1.4 }); T.turn('c', [4.6, 4.8, 8], Z, [[[0.9, 0], [1.5, 0.6], [1.6, 2.4], [1.1, 3.6], [0, 3.9]]], C.redD, { seg: 12 });
    });
    T.rope([[-9, 23, z0 - 2.6], [-6.4, 28, z0 + 1], [-2.4, 31.4, z0 + 3.6], [0, 32, z0 + 3.4]], 0.62, LINE, LINED);   // from the reel into the back of the tube
  });
  const h = (g.userData.hook = grapnel()); h.position.set(0, -1.6, z0); g.add(h); return g;
}
// its line in the world, from a to b, and the grapnel in the far end of it. The first stretch is a laid rope; what is further off only a cord, drawn out as long as it has to be
export function hookLine() {
  const g = grp(), N = 420, near = grp(g), far = grp(g), h = grapnel(), Zv = new THREE.Vector3(0, 0, 1), d = new THREE.Vector3(); g.add(h); h.scale.setScalar(1.5);
  make(near, 'hookline', (T) => T.rope([[0, 0, 0], [0, 0, N]], 1.5, LINE, LINED)); make(far, 'hookcord', (T) => T.loft('c', [[0, 0, 0], [0, 0, 1]], 1.5, mx(LINE, LINED, 0.4), { sides: 7, step: 1, ends: [-1, -1] })); g.traverse((o) => { if (o.isMesh) { o.userData.noShadow = true; o.frustumCulled = false; } });
  g.userData.lay = (a, b) => { d.copy(b).sub(a); const L = Math.max(1, d.length()); d.divideScalar(L); near.position.copy(a); near.quaternion.setFromUnitVectors(Zv, d); near.scale.set(1, 1, Math.min(1, L / N)); far.visible = L > N; if (far.visible) { far.position.copy(a).addScaledVector(d, N); far.quaternion.copy(near.quaternion); far.scale.set(1, 1, L - N); } h.position.copy(b).addScaledVector(d, -9); h.quaternion.setFromUnitVectors(Yn, d); };
  return g;
}
const Yn = new THREE.Vector3(0, -1, 0);

// ================================================================ the clockwork owl. Brass over bronze, a window in its breast on what drives it, a key in its back
const OB = knots([[-20, 3.5], [-16.5, 9.4], [-10, 13.4], [-1, 15], [8, 13.8], [14, 11.2], [18, 9]]);
export function owl() {
  const g = grp(), F = grp(g); F.rotation.y = PI; const B = grp(F);
  make(B, 'owl:body', (T) => {
    T.turn('m', [0, 0, 0], Y, Array.from({ length: 15 }, (_, i) => { const y = -20 + i * 2.7; return [OB(y), y]; }), 0x6a4526, { seg: 28 });
    // feathers of beaten brass, a row over the next; none where the window is
    for (let j = 5; j >= 0; j--) for (let i = 0; i < 11; i++) { const y = 13.5 - j * 4.9, a = ((i + (j % 2) / 2) / 11) * TAU, r = OB(y), e = (OB(y + 0.5) - OB(y - 0.5)), n = nrm([Math.sin(a), -e, Math.cos(a)]), d = nrm([-Math.sin(a) * e, -1, -Math.cos(a) * e]), p = [Math.sin(a) * r, y, Math.cos(a) * r], m = add(p, mul(d, 4)); if (Math.hypot(m[0], m[1] + 3) < 9.4 && m[2] > 0) continue; const w = hash(i * 3 + j * 7); T.scale(p, n, d, (TAU * r / 11) * 1.2 + 0.6, 8.8, n[2] > 0.25 ? mx(BREAST, C.brassL, 0.15 + 0.5 * w) : mx(BRONZE, C.brassD, 0.7 * w), n[2] > 0.25 ? (w > 0.72 ? C.cop : C.brass) : mx(BRONZE, C.brass, 0.42), { lift: 1.3, dome: 0.15, keel: 0.05, band: 0.18, point: 0.4, k: 'm', na: 6, th: 0.7 }); }
    // the window
    { const p = [0, -3, 13.6]; T.turn('m', p, Z, [[[9, -3], [9.1, 1.2], [8.2, 2.5], [6.8, 2.5], [6.4, 1.3]]], C.cop, { seg: 30 }); studs(T, add(p, [0, 0, 2.3]), Z, 7.6, 10, 0.62, 0.5, C.brassL); T.dome('g', p, Z, 6.6, 0.5, (t) => mx(0xff9a2c, C.amberL, t), 24, 3); T.turn('m', add(p, [2.9, -2.6, 0.9]), Z, [[[2.6, 0], [2.6, 0.7], [0, 0.8]]], C.brassD, { seg: 14 }); }
    for (const [y, r, c] of [[17.2, 10.2, C.cop], [15.6, 11.4, C.brass]]) T.hoop('m', [0, y, 0], Y, r, 0.95, c, 26, 6);
    for (let i = 0; i < 5; i++) { const s = i - 2; T.feather([s * 2.4, -12.5, -8.5 + Math.abs(s) * 0.7], [s * 0.2, -0.5, -0.86], [s * 0.12, 0.86, -0.5], 24 - Math.abs(s) * 2.4, 7.6, { col: mx(BRONZE, C.brassD, i % 2 ? 0.8 : 0.3), edge: mx(C.brassD, C.brass, 0.55), tip: C.tealL, tipAt: 0.62, shape: 'long', curl: -0.06, dome: 0.12, th: 0.7, both: true, quill: C.brassL, k: 'm', nb: 3 }); }
    for (const q of S2) { rod(T, 'm', [q * 6, -15.5, 1.5], [q * 6.6, -22, 3], 2, C.cop); T.hoop('m', [q * 6.5, -20.4, 2.7], Y, 2.1, 0.6, C.brassL, 12, 5); for (const [j, z] of [[-1, 1], [0, 1.1], [1, 1], [0, -0.8]]) T.horn([[q * 6.6, -22, 3], [q * 6.6 + j * 2.7, -23.4, 3 + z * 4.6], [q * 6.6 + j * 3.9, -26.6, 3 + z * 6.8]], 1.5, (t) => mx(C.copL, C.ironD, t * 1.4), { sides: 7, k: 'm', tip: 0.08 }); }
  });
  const G1 = grp(B, -1.7, -1.4, 15); make(G1, 'owl:gear', (T) => gear(T, 'm', [0, 0, 0], Z, 4.3, 3.5, 0.9, C.copD, 11, 4));
  const K = grp(B, 0, 3, -13.5); make(K, 'owl:key', (T) => { rod(T, 'm', [0, 0, 1], [0, 0, -9], 1.35, C.ironL); T.hoop('m', [0, 0, -2.6], Z, 1.9, 0.7, C.brassL, 12, 5); fly(T, 'm', [0, 0, -10.6], Y, X, 17, 9, 1.8, C.brass); });
  const H = grp(B, 0, 18, 0.6);
  make(H, 'owl:head', (T) => {
    T.turn('m', [0, 0, 0], Y, [[0, -1.6], [9.6, -1.6], [13.2, 0.8], [14.3, 4.6], [13.7, 9], [11.2, 13], [6.8, 15.8], [2.6, 16.9], [0, 17.1]], mx(BRONZE, C.brassD, 0.55), { seg: 30 });
    T.strap(Array.from({ length: 11 }, (_, i) => { const a = -1.5 + i * 0.3; return [0, 3.4 + Math.cos(a) * 14, -Math.sin(a) * 14.4]; }), Array.from({ length: 11 }, (_, i) => { const a = -1.5 + i * 0.3; return [0, Math.cos(a), -Math.sin(a)]; }), 3.4, 1.1, C.cop, { edge: C.copL, k: 'm' }); for (let i = 1; i < 9; i++) { const a = -1.35 + i * 0.3; T.dome('m', [0, 3.4 + Math.cos(a) * 14.5, -Math.sin(a) * 14.9], [0, Math.cos(a), -Math.sin(a)], 0.6, 0.45, C.brassL, 7, 2); }
    for (const q of S2) {
      const c = [q * 6.1, 5.4, 11], N = nrm([q * 0.36, 0.02, 1]), [u, v] = [nrm(sub(Y, mul(N, N[1]))), null], w = cross(u, N);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, d = add(mul(u, Math.cos(a)), mul(w, Math.sin(a))); if (d[0] * q < -0.5 && d[1] < 0.6) continue; T.feather(add(c, add(mul(d, 5), mul(N, -0.6))), d, add(N, mul(d, 0.5)), 6.4, 4.2, { col: i % 2 ? BREAST : mx(BREAST, C.brassL, 0.6), edge: i % 2 ? C.cop : C.brass, shape: 'round', curl: 0.28, dome: 0.18, th: 0.5, k: 'm', nb: 3 }); }
      T.turn('m', c, N, [[[6.4, -1.4], [6.7, 1.4], [5.9, 2.7], [5.1, 2.3], [4.9, 1]]], C.cop, { seg: 26 }); T.dome('g', add(c, mul(N, 0.8)), N, 5.1, 2.6, (t) => mx(0xff9a22, 0xffe08a, t * 1.1), 22, 5); T.dome('c', add(c, mul(N, 3)), N, 2.1, 0.7, C.ink, 14, 2); T.dome('g', add(c, add(mul(N, 3.4), add(mul(u, 1.5), mul(w, -1.3)))), N, 0.75, 0.3, 0xffffff, 8, 1);
      T.feather([q * 0.8, 8.2, 14.6], [q * 0.92, 0.5, -0.36], [0, 0.45, 1], 14, 4.6, { col: C.tealD, edge: C.brassL, shape: 'point', curl: 0.1, dome: 0.3, th: 0.8, both: true, k: 'm', nb: 5 });   // the brow
      for (const [l, z, c2] of [[16, 0, C.brassD], [11, 1.6, C.teal]]) T.feather([q * 7.2, 11.6, 5.4 + z], [q * 0.6, 0.8, -0.1], [q * 0.12, 0.06, 1], l, 6.2, { col: c2, edge: C.brassL, shape: 'point', curl: 0.16, dome: 0.18, th: 0.7, both: true, quill: C.brassL, k: 'm', nb: 3 });   // and the tufts
    }
    T.horn([[0, 6.8, 12.4], [0, 5.9, 16.6], [0, 2.4, 18.2], [0, -1, 17]], 2.7, (t) => mx(0xffc860, 0x7b3f23, t * 1.2), { k: 'm', sides: 10, flat: 0.84, tip: 0.06 });
  });
  const wings = [], tips = [];
  for (const q of S2) {
    const W = grp(B, q * 13.4, 9.5, -1), P = grp(W, q * 25, 1.4, 1.6); wings.push([W, q]); tips.push([P, q]);
    make(W, 'owl:wing' + q, (T) => {
      gear(T, 'm', [q * 1.2, 0, 0], [q, 0, 0], 6, 4.9, 1.8, C.cop, 12, 0, 0.36); rod(T, 'm', [0, 0, 0], [q * 25, 1.4, 1.6], 2.1, C.brass, { bands: [] }); rod(T, 'm', [q * 2, -2.4, 0.6], [q * 24, -0.6, 1.9], 0.95, C.ironL); T.hoop('m', [q * 9, 0.6, 0.6], X, 2.5, 0.65, C.copL, 12, 5); T.hoop('m', [q * 17, 1, 1.1], X, 2.5, 0.65, C.copL, 12, 5);
      for (let i = 0; i < 6; i++) { const t = 0.12 + 0.155 * i; T.feather([q * 25 * t, 0.7 + (i % 2) * 0.35, 0.8], [q * (0.1 + 0.05 * i), -0.02, -1], Y, 21 + i * 0.9, 8.2, { col: mx(BRONZE, C.brassD, i % 2 ? 0.9 : 0.35), edge: mx(C.brassD, C.brass, 0.55), tip: C.brass, tipAt: 0.72, shape: 'long', curl: 0.05, dome: 0.1, th: 0.6, both: true, quill: C.brassL, k: 'm', nb: 3 }); }
      for (let i = 0; i < 6; i++) { const t = 0.14 + 0.15 * i; T.scale([q * 25 * t, 2.7, 1.8], [0, 1, 0.06], [q * 0.06, -0.05, -1], 6.6, 11, i % 2 ? C.teal : C.tealD, C.brassL, { lift: 0.5, dome: 0.12, keel: 0.05, band: 0.18, point: 0.25, k: 'm', na: 6, th: 0.6 }); }
    });
    make(P, 'owl:tip' + q, (T) => {
      gear(T, 'm', [0, 0, 0], Y, 3.7, 3, 2.6, C.cop, 9, 0, 0.4); rod(T, 'm', [0, 0, 0], [q * 21, 0, -1.2], [1.5, 1.5], C.brass);
      for (let i = 0; i < 7; i++) { const f = i / 6, a = 0.16 + 1.22 * f, t = 0.1 + 0.88 * f; T.feather([q * 21 * t, 0.3 + (i % 2) * 0.35, -1.2 * t], [q * Math.sin(a), 0, -Math.cos(a)], Y, 23 + 9 * Math.sin(PI * (i + 1.5) / 8.5), 7, { col: mx(BRONZE, C.brassD, i % 2 ? 0.9 : 0.35), edge: mx(C.brassD, C.brass, 0.55), tip: i % 2 ? C.teal : C.tealL, tipAt: 0.6, shape: 'long', curl: 0.06, dome: 0.1, th: 0.6, both: true, quill: C.brassL, k: 'm', nb: 3 }); }
      for (let i = 0; i < 4; i++) T.scale([q * (3 + i * 4.8), 1.6, 0.6], [0, 1, 0.06], [q * (0.1 + 0.1 * i), -0.05, -1], 5.8, 8.6, i % 2 ? C.tealD : C.teal, C.brassL, { lift: 0.4, dome: 0.12, keel: 0.05, band: 0.18, point: 0.25, k: 'm', na: 6, th: 0.6 });
    });
  }
  g.userData = { body: B, wings, tips, head: H, key: K, gear: G1 };
  g.userData.idle = (dt, t) => { const b = Math.sin(t * 11), c = Math.sin(t * 11 - 1.1); for (const [w, q] of wings) w.rotation.z = q * (0.16 + 0.5 * b); for (const [w, q] of tips) w.rotation.z = q * (-0.1 + 0.5 * c); K.rotation.z += dt * 3.2; G1.rotation.z -= dt * 1.6; H.rotation.y = 0.6 * Math.sin(t * 0.8); };   // how it goes on another player's screen (netmesh.js)
  return g;
}

// ================================================================ the repair drone: a copper pot with one kind eye, held up by three leaves, a green lamp in a cage under it
export function drone(tone = 0) {
  const g = grp(), F = grp(g); F.rotation.y = PI; const gl = tone ? C.green : C.amber, gL = tone ? C.greenL : C.amberL;
  make(F, 'drone:body' + tone, (T) => {
    T.turn('m', [0, 0, 0], Y, [[[0, -7.4], [3.6, -7], [6.8, -4.6], [8.2, -0.6]], [[8.2, -0.6], [8, 2.4], [6.2, 5], [3.4, 6.6], [2.2, 7]]], (i) => (i ? (tone ? C.cream : C.brass) : C.cop), { seg: 26 });
    T.hoop('m', [0, -0.6, 0], Y, 8.5, 0.85, C.brassL, 30, 6); studs(T, [0, -2.6, 0], [0, -0.2, 0.0001], 7.6, 12, 0.5, 0.5, C.brassL);
    { const c = [0, 1.4, 6.6], N = nrm([0, 0.1, 1]); T.turn('m', c, N, [[[4.2, -1.8], [4.4, 1.6], [3.7, 2.5], [3, 2.1]]], C.brass, { seg: 22 }); T.dome('g', add(c, mul(N, 0.9)), N, 3.2, 1.7, (t) => mx(gl, gL, t), 18, 4); T.dome('c', add(c, mul(N, 2.4)), N, 1.2, 0.4, C.ink, 10, 2); T.dome('g', add(c, [-0.9, 1.1, 2.4]), N, 0.5, 0.2, 0xffffff, 7, 1); for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; T.dome('m', add(c, [Math.sin(a) * 4.1, Math.cos(a) * 4.1, 1.2]), N, 0.45, 0.4, C.copL, 6, 2); } T.strap([[-4.4, 4.4, 6.4], [0, 6.2, 8.4], [4.4, 4.4, 6.4]], [[-0.4, 1, 0.5], [0, 1, 0.6], [0.4, 1, 0.5]], 3, 0.7, C.cop, { edge: C.copL, k: 'm' }); }   // its eye, and a brow over it
    rod(T, 'm', [0, 6.6, 0], [0, 12, 0], 1, C.ironL); T.turn('m', [0, 6.8, 0], Y, [[[2.4, 0], [2.4, 1.2], [1.4, 1.9]]], C.brassL, { seg: 14 });
    // the tail that keeps it straight, a folding ruler; and two thin arms with what it needs
    rod(T, 'c', [0, 0.5, -7.4], [0, 2.6, -16], [0.6, 1.3], C.woodL, { pw: 0.5 }); slab(T, 'm', [0, 4.6, -17.6], Z, Y, [[-3.4, -3], [2.4, -3.4], [3.6, 0.6], [1.2, 4.8], [-2.4, 3.4]], 0.7, C.teal, { edge: C.brassL });
    for (const q of S2) { T.loft('m', [[q * 7.4, -1.6, 2], [q * 10.6, -3.6, 4], [q * 9, -6.6, 8]], 0.7, C.ironL, { sides: 7, step: 1.6 }); T.dome('m', [q * 10.6, -3.6, 4], [q, 0, 0], 1.2, 0.9, C.brass, 9, 2); }
    { const p = [9, -6.6, 8]; rod(T, 'm', add(p, [0, -2.6, 0]), add(p, [0, 3.6, 0]), 0.55, C.ironL); slab(T, 'm', add(p, [0, 5, 0]), X, Y, [[-1.9, 2], [-0.8, 1], [0.8, 1], [1.9, 2], [2, -0.4], [0.9, -1.7], [-0.9, -1.7], [-2, -0.4]], 0.8, C.ironL); }   // a spanner
    { const p = [-9, -7, 8.4]; T.turn('c', p, X, [[[2, -1.7], [2, 1.7]], [[2, 1.7], [0.7, 1.7]], [[0.7, -1.7], [2, -1.7]]], C.cream, { seg: 16 }); T.strap([add(p, [0, -2, 0.2]), add(p, [0.2, -4.4, 1]), add(p, [-0.3, -6.6, 0.2])], [[0, 0, 1]], 3.2, 0.25, C.cream, { edge: C.creamD }); }   // a roll of bandage
    // the lamp in its cage
    T.turn('m', [0, -7.2, 0], Y, [[[3, 0], [3, -1], [2.2, -1.5]]], C.brass, { seg: 16 }); T.turn('g', [0, -8.4, 0], Y, [[0.6, -6.4], [2.2, -5.6], [2.9, -3.4], [2.5, -1.2], [1.6, 0]], (i, j) => mx(gl, gL, j / 5), { seg: 14 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, c = Math.cos(a), s = Math.sin(a); T.cord('m', [[c * 2.6, -8.2, s * 2.6], [c * 3.8, -10.6, s * 3.8], [c * 3.2, -13.6, s * 3.2], [c * 0.6, -15.6, s * 0.6]], 0.34, C.brassL, 5); } T.dome('m', [0, -15.2, 0], [0, -1, 0], 1.1, 1, C.brass, 10, 2);
    if (tone) for (const [w, h] of [[4.4, 1.5], [1.5, 4.4]]) for (const q of S2) slab(T, 'c', [q * 8.15, 1.6, 0], [0, 0, -q], Y, rect(w, h, 0.1), 0.5, C.green, { edge: C.greenL, side: 0x3f9a58 });   // and what it is there for, on both cheeks
  });
  const rot = grp(F, 0, 12, 0);
  make(rot, 'drone:leaves', (T) => { T.dome('m', [0, 0.4, 0], Y, 1.9, 1.7, C.brassL, 12, 3); T.dome('m', [0, 0, 0], [0, -1, 0], 1.8, 0.8, C.brass, 12, 2); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, d = [Math.sin(a), 0.05, Math.cos(a)], s = [d[2], 0, -d[0]]; T.feather(mul(d, 1.2), d, add(Y, mul(s, 0.34)), 17, 6.4, { col: i % 2 ? 0x7fae45 : 0x93bf55, edge: 0xb9d978, shape: 'round', curl: -0.04, dome: 0.12, th: 0.5, both: true, quill: 0xd9e8a4, nb: 6 }); } });
  g.userData = { rot, body: F, idle: (dt) => { rot.rotation.y += dt * 40; } }; return g;
}

// ================================================================ the mine: a flat iron pot on four feet, a striped ring, horns to touch, a red lamp in a cage
export function mine() {
  const g = grp();
  make(g, 'mine', (T) => {
    for (let i = 0; i < 4; i++) { const a = (i + 0.5) * TAU / 4, c = Math.cos(a), s = Math.sin(a); T.loft('m', [[c * 13, 4, s * 13], [c * 18, 3.4, s * 18], [c * 20.6, 0.4, s * 20.6]], [1.4, 2.2], C.ironL, { sides: 8, step: 2 }); T.dome('m', [c * 20.4, 0.2, s * 20.4], Y, 2.5, 1.4, C.iron, 10, 2); }
    T.turn('m', [0, 0, 0], Y, [[[11, 0.6], [15.6, 1.6], [17, 3.4]], [[17, 3.4], [17, 6.2]], [[17, 6.2], [15.4, 7.4]]], (i) => (i === 1 ? C.brass : C.iron), { seg: 32 });
    for (let i = 0; i < 16; i++) { const h0 = (i / 16) * TAU, h1 = ((i + 1) / 16) * TAU, c = i % 2 ? 0xf2b62e : 0x2a2622, P = (a, y, r) => [Math.cos(a) * r, y, Math.sin(a) * r]; T.net('c', 2, 1, (a, b) => { const h = h0 + (h1 - h0) * a; return [P(h, 3.6 + 2.4 * b, 17.25), c, [Math.cos(h), 0, Math.sin(h)]]; }); }   // yellow and black, all the way round
    T.turn('m', [0, 7, 0], Y, [[15.2, 0], [14.4, 2.6], [12, 5.2], [8.2, 7.2], [5, 7.9]], (i, j) => mx(C.iron, C.ironL, 0.2 + j * 0.12), { seg: 32 }); T.hoop('m', [0, 7.4, 0], Y, 15.4, 0.9, C.brassL, 32, 6); studs(T, [0, 9.2, 0], Y, 14, 12, 0.8, 1, C.brassL);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.26, c = Math.cos(a), s = Math.sin(a), n = nrm([c * 0.62, 0.8, s * 0.62]), p = [c * 9.8, 13, s * 9.8]; T.turn('m', p, n, [[[2.1, -0.6], [2.1, 0.7], [1.3, 1.2]], [[1.05, 1], [1.05, 4], [1.5, 4.4], [1.5, 5.4], [0.8, 6.1], [0, 6.2]]], (q) => (q ? C.copL : C.brass), { seg: 12 }); }
    T.turn('m', [0, 14.4, 0], Y, [[[5, 0], [5, 1.6], [4, 2.2]]], C.brass, { seg: 20 }); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, c = Math.cos(a), s = Math.sin(a); T.cord('m', [[c * 3.9, 16, s * 3.9], [c * 4.2, 19.4, s * 4.2], [c * 2.6, 22.2, s * 2.6], [0, 23, 0]], 0.42, C.brassL, 5); } T.dome('m', [0, 22.8, 0], Y, 1, 0.9, C.brass, 8, 2); T.dome('m', [0, 16.2, 0], Y, 3.4, 1, 0x7b1d16, 16, 2);
  });
  const L = lamp(g, 0, 18.8, 0, 5.6, 0xff3a22, 2.4); g.userData = { light: L, idle: (dt, t) => { L.visible = Math.sin(t * 6) > 0; } }; return g;
}

// ================================================================ a tin hat: what every one of these wears that stands guard. Red, riveted up the back, a brass knob, bent a little at the top
function tinHat(T, p, up, back, r, h, col = C.red) {
  const f = nrm(up), b = nrm(sub(back, mul(f, dot(back, f)))), s = cross(b, f), P = (a, q, y, lean = 0) => add(p, add(add(mul(s, Math.sin(a) * q), mul(b, -Math.cos(a) * q + lean)), mul(f, y))), W = (t) => r * (1 - t) ** 0.86 * (1 + 0.1 * Math.sin(t * 9)) + r * 0.05, L = (t) => h * 0.34 * t * t, H = (t) => h * (t - 0.1 * t * t);
  T.net('c', 24, 9, (a, t) => { const q = a * TAU, w = W(t); return [P(q, w, H(t), L(t)), sh(col, 0.92 + 0.12 * (hash(Math.floor(a * 6)) - 0.5)), add(mul(s, Math.sin(q)), add(mul(b, -Math.cos(q)), mul(f, 0.5)))]; }, true);
  T.net('c', 28, 4, (a, t) => { const q = a * TAU, j = Math.round(t * 4), [w, y] = [[1.02, 0], [1.5, -r * 0.14], [1.56, -r * 0.2], [1.46, -r * 0.2], [0.94, -r * 0.04]][j]; return [P(q, r * w, y), j > 2 ? sh(col, 0.55) : sh(col, j === 2 ? 1.18 : 1), add(mul(f, j > 2 ? -1 : 1), mul(P(q, 0.2, 0).map((v, i) => v - p[i]), 1))]; }, true);   // its brim
  T.net('m', 28, 2, (a, t) => { const q = a * TAU, j = Math.round(t * 2); return [P(q, r * (j === 1 ? 1.1 : 1.03), r * (0.02 + 0.13 * j)), C.brassL, add(mul(s, Math.sin(q)), mul(b, -Math.cos(q)))]; }, true);
  for (let i = 0; i < 6; i++) { const t = 0.14 + i * 0.13; T.dome('m', P(PI, W(t) + 0.02, H(t), L(t)), b, r * 0.07, r * 0.06, C.brassL, 7, 2); }   // the seam, up the back
  T.dome('m', P(0, 0, H(1) - r * 0.04, L(1)), nrm(add(f, mul(b, 0.5))), r * 0.17, r * 0.2, C.brassL, 12, 3);
}

// ================================================================ the shoulder turret: a copper pot on a swivel, one eye under its hat, six barrels that turn, a dial at the back you can read
// Its front is along -z
export function turret() {
  const group = grp(), arm = grp(group);
  make(arm, 'tur:post', (T) => { T.turn('m', [0, 0, 0], Y, [[[4.4, -5.4], [4.4, -4.4], [3, -3.6]], [[3, -3.6], [2.6, -2.6], [3.4, -2.2]]], (i) => (i ? C.ironL : C.brass), { seg: 20 }); gear(T, 'm', [0, -1.7, 0], Y, 4.9, 4.1, 0.9, C.brass, 18); });
  const yawG = grp(arm);
  make(yawG, 'tur:yoke', (T) => {
    T.turn('m', [0, 0, 0], Y, [[[3.8, -1.2], [4.1, -0.7], [3.7, -0.3], [0, 0.1]]], C.cop, { seg: 22 });
    T.loft('m', [[-5.7, 3.6, 0], [-5.7, 1, 0], [-4.6, -0.6, 0], [0, -0.9, 0], [4.6, -0.6, 0], [5.7, 1, 0], [5.7, 3.6, 0]], (t) => [0.62, 1.7 - 0.5 * Math.abs(t - 0.5)], C.brass, { up: X, sides: 10, pw: 0.55, step: 0.8 });
    for (const q of S2) { T.turn('m', [q * 5.3, 2.6, 0], [q, 0, 0], [[[2.1, 0], [2.1, 1], [1.6, 1.4], [0, 1.6]]], C.copL, { seg: 16 }); fly(T, 'm', [q * 7.6, 2.6, 0], Z, Y, 4.6, 2.4, 0.7, C.brassL); }
  });
  const head = grp(yawG, 0, 2.6, 0);
  make(head, 'tur:head', (T) => {
    T.turn('m', [0, 0, 0], Z, [[[0, -4.8], [3.4, -4.7], [4.3, -4.2], [4.7, -2.8]], [[4.7, -2.8], [4.8, 0], [4.7, 3.2]], [[4.7, 3.2], [4.2, 4.9], [2.6, 6.1], [0, 6.3]]], (i) => (i === 1 ? C.cop : C.copL), { seg: 28 });
    for (const z of [3.2, 0.2, -2.8]) { T.hoop('m', [0, 0, z], Z, 4.85, 0.42, C.brassL, 28, 6); studs(T, [0, 0, z], Z, 5.15, 10, 0.32, 0.4, C.brass, 0.2); }
    dial(T, [0, 0.4, 6.7], [0, 0.1, 1], Y, 2.2); T.turn('m', [0, 0.4, 5.2], Z, [[[3, 0], [2.7, 1.3]]], C.brassD, { seg: 20 }); T.loft('m', [[2, -2.6, 5.6], [3.6, -4.4, 5], [5, -4.6, 2], [5.4, -3, -1.4], [4.4, -1.8, -4]], 0.5, C.copL, { sides: 7, step: 0.9 });
    T.turn('c', [-5.4, -1.2, -0.4], X, [[[0, -2.6], [2.9, -2.6]], [[2.9, -2.6], [3.1, -1], [2.9, 0.6]], [[2.9, 0.6], [0, 0.6]]], (i) => (i === 1 ? C.wood : C.woodL), { seg: 18 }); for (const x of [-7.5, -5.2]) T.hoop('m', [x, -1.2, -0.4], X, 3.05, 0.32, C.brass, 20, 5);   // its drum of cartridges, and the last few on their way in
    { const Q = curve([[-6.4, 1.8, -0.8], [-6, 3.4, -1.8], [-4.2, 3.6, -3], [-2.8, 2.2, -3.8]]); for (let i = 0; i < 6; i++) { const p = Q.at((i + 0.3) / 6), d = nrm(Q.dir((i + 0.3) / 6)), n = nrm(cross(d, X)); rod(T, 'm', add(p, mul(X, -1)), add(p, mul(X, 0.7)), 0.42, C.brassL, { s: 7 }); void n; } }
    T.turn('m', [0, 1.9, -4.2], [0, 0.06, -1], [[[2.3, -1], [2.5, 1.6], [2, 2.2], [1.7, 1.8]]], C.brass, { seg: 20 }); T.strap([[-2.8, 2.6, -5.6], [0, 4.6, -6.4], [2.8, 2.6, -5.6]], [[-0.7, 0.8, -0.3], [0, 1, -0.3], [0.7, 0.8, -0.3]], 1.8, 0.4, C.copL, { k: 'm' });   // the hood of its eye
    tinHat(T, [0, 4.1, 0.9], [0, 1, 0.16], Z, 3.5, 7.6);
  });
  const face = lamp(head, 0, 0.4, 6.7, 4.2, C.cream, 0.42); face.scale.z = 0.4; face.rotation.x = -0.1;
  const eye = lamp(head, 0, 1.95, -5.4, 3.1, 0x6ec8ff, 1.3), needle = grp(head, 0, 0.4, 7); make(needle, 'tur:needle', (T) => { T.bar('c', [0, -0.4, 0], [0, 1.6, 0], Z, 0.3, 0.12, C.red); T.dome('m', [0, 0, 0], Z, 0.36, 0.26, C.brassL, 8, 2); });
  const stripe = S2.map((q) => { const m = lamp(head, q * 4.95, 0.3, -1.3, 1, 0x6ec8ff, 0.6); m.scale.set(0.7, 0.7, 2.6); return m; });
  const barrel = grp(head, 0, 0, -4.4); barrel.rotation.y = PI;
  group.userData = { arm, yawG, head, barrel, eye, stripe, needle }; return { group, arm, yawG, head, barrel, eye, stripe, needle };
}
// what sticks out of it, along +z from its face. Its spinning part, if it has one, is barrel.userData.spin
export function turretBarrel(B, id, col) {
  while (B.children.length) B.remove(B.children[0]); B.userData.spin = null;
  if (id === 'scatter') make(B, 'tur:scatter', (T) => { for (const q of S2) { T.turn('m', [q * 1.7, -0.6, 0], Z, [[[1.5, 0], [1.3, 2], [1.2, 6], [1.6, 8], [2.6, 9.8]], [[2.6, 9.8], [2.9, 10.1], [2.5, 10.4], [1.6, 9]], [[1.6, 9], [1, 6.4], [0, 6.2]]], (i) => (i === 2 ? C.ink : i ? C.brassL : C.brass), { seg: 18 }); T.hoop('m', [q * 1.7, -0.6, 4], Z, 1.4, 0.32, C.copL, 16, 5); } T.turn('m', [0, -0.6, 0], Z, [[[3.4, 0], [3.4, 1.2], [2.6, 1.7]]], C.cop, { seg: 22 }); });
  else if (id === 'tesla') { make(B, 'tur:tesla', (T) => { T.turn('c', [0, -0.6, 0], Z, [[2.8, 0], [2.9, 0.8], [2, 1.3], [2.6, 1.9], [2.5, 2.6], [1.7, 3], [2.2, 3.5], [2, 4.2], [1.2, 4.6]], C.cream, { seg: 20 }); rod(T, 'm', [0, -0.6, 4], [0, -0.6, 9.4], 0.6, C.brass); coil(T, 'm', [0, -0.6, 4.6], Z, 1.9, 4, 5, 0.32, C.copL, 1.1); T.hoop('m', [0, -0.6, 10], Z, 2.2, 0.5, C.brassL, 20, 6); }); lamp(B, 0, -0.6, 10, 2.3, col, 2); }
  else if (id === 'flamer') { make(B, 'tur:flamer', (T) => { T.turn('m', [0, -0.6, 0], Z, [[[3, 0], [2.6, 1.6], [1.7, 2.4], [1.6, 6]], [[1.6, 6], [2.6, 8.4], [2.9, 9.2], [2.5, 9.4], [1.5, 7.4]], [[1.5, 7.4], [0, 7]]], (i) => (i === 2 ? C.ink : i ? C.copL : C.brass), { seg: 20 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rod(T, 'm', [Math.cos(a) * 1.7, -0.6 + Math.sin(a) * 1.7, 3], [Math.cos(a) * 2.2, -0.6 + Math.sin(a) * 2.2, 6.6], 0.26, C.ironL, { s: 6 }); } T.turn('m', [0, -4, 0], Z, [[0, -2.4], [1.7, -2], [1.9, 0], [1.9, 2.6], [1.5, 3.8], [0, 4.1]], C.red, { seg: 16 }); for (const z of [-1.2, 2.6]) T.hoop('m', [0, -4, z], Z, 1.95, 0.3, C.brassL, 16, 5); T.loft('m', [[0, -3, 3.4], [0, -2.2, 5], [0, -1.6, 4.4]], 0.4, C.cop, { sides: 7, step: 0.6 }); }); lamp(B, 0, -1.8, 9.2, 0.9, col, 2.4); }
  else {
    make(B, 'tur:gun', (T) => { T.turn('m', [0, -0.6, 0], Z, [[[3.5, 0], [3.5, 0.9], [2.7, 1.7], [2.5, 2.6]]], C.brass, { seg: 24 }); T.dome('g', [0, 2.2, 0.4], [0, 1, 0], 0.01, 0.01, 0xffffff, 6, 1); });
    const S = (B.userData.spin = grp(B, 0, -0.6, 0)); make(S, 'tur:six', (T) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, p = [Math.cos(a) * 1.55, Math.sin(a) * 1.55, 1.8]; T.turn('m', p, Z, [[[0.6, 0], [0.56, 8.6], [0.72, 8.7], [0.72, 9.6], [0.4, 9.7]], [[0.4, 9.7], [0.36, 9]]], (j) => (j ? C.ink : C.ironL), { seg: 9 }); } for (const z of [4.4, 8.2]) T.turn('m', [0, 0, z], Z, [[[0, -0.4], [2.3, -0.4]], [[2.3, -0.4], [2.45, 0], [2.3, 0.4]], [[2.3, 0.4], [0, 0.4]]], C.brassL, { seg: 24 }); rod(T, 'm', [0, 0, 1], [0, 0, 10], 0.6, C.cop); });
    const m = lamp(B, 0, 2.05, 1.2, 0.9, col, 1.6); void m;
  }
}

// ================================================================ the Gunner's sentry: an oak cask on three legs, hooped with brass, one eye under a red tin hat, five barrels and a crank that goes round by itself
export function sentry() {
  const group = grp();
  make(group, 'sen:legs', (T) => {
    for (let k = 0; k < 3; k++) { const a = -PI / 2 + k * 2.0944, c = Math.cos(a), s = Math.sin(a), at = (r, y) => [c * r, y, s * r], side = [-s, 0, c];
      T.loft('c', [at(9, 62), at(24, 52), at(38, 32), at(52, 5)], (t) => [3.5 - 0.9 * t, 4.6 - 1.4 * t], (t, h) => mx(C.wood, C.woodL, 0.2 + 0.5 * (Math.round((h * 9) / TAU) % 2)), { up: [c, 1, s], sides: 9, pw: 0.55, step: 7 });
      T.loft('m', [at(48, 13), at(53, 4)], 4, C.brass, { sides: 10, ends: [0.2, 0.2], step: 3 }); T.turn('m', at(54, 0), Y, [[[7.6, 0], [7.8, 1.6], [5.4, 3.4], [0, 4.4]]], C.iron, { seg: 16 }); T.hoop('m', at(31, 42.6), nrm(at(14, -20)), 4.7, 1, C.brassL, 14, 6); T.dome('m', add(at(31, 42.6), mul(side, 4.6)), side, 1.8, 1.3, C.copL, 9, 2);
      rod(T, 'm', at(24, 47), [0, 27, 0], 1.3, C.ironL); }
    T.turn('m', [0, 0, 0], Y, [[[3, 20], [3.6, 24], [2.6, 28]], [[2.6, 28], [2.6, 56]], [[2.6, 56], [12, 58], [13.4, 62], [12.6, 68]], [[12.6, 68], [10, 70], [8, 78]]], (i) => [C.brass, C.ironL, C.cop, C.brass][i], { seg: 24 }); T.hoop('m', [0, 63, 0], Y, 13.4, 1.2, C.brassL, 26, 6); studs(T, [0, 66, 0], Y, 11, 8, 0.9, 0.9, C.brassL);
  });
  const yawG = grp(group, 0, 84, 0);
  make(yawG, 'sen:yoke', (T) => {
    gear(T, 'm', [0, -2.4, 0], Y, 20, 17.4, 3, C.brass, 30, 6, 0.34); T.turn('m', [0, 0, 0], Y, [[[14, -1], [14.4, 1.4], [12.4, 2.8], [0, 3.4]]], C.cop, { seg: 28 }); gear(T, 'm', [21.6, -2.4, -9], Y, 6.4, 5, 3.4, C.copD, 10, 0, 0.4); rod(T, 'm', [21.6, -7, -9], [21.6, 1.6, -9], 1.4, C.ironL);
    for (const q of S2) { slab(T, 'm', [q * 17.4, 12, 0], Z, Y, [[-11, -10.6], [11, -10.6], [11.6, -7], [6.6, 0], [6.4, 10], [4.4, 15], [0, 17], [-4.4, 15], [-6.4, 10], [-6.6, 0], [-11.6, -7]], 3, C.brass, { holes: [ringOut(12, 3.6, 5).map(([x, y]) => [x, y - 4])] }); T.turn('m', [q * 18.4, 22, 0], [q, 0, 0], [[[5.6, 0], [5.6, 1.8], [4.4, 2.8], [0, 3.4]]], C.copL, { seg: 18 }); for (const z of [-8.4, 8.4]) T.dome('m', [q * 18.9, 3.4, z], [q, 0, 0], 1.3, 1, C.brassL, 8, 2); }
  });
  const head = grp(yawG, 0, 22, 0);
  make(head, 'sen:head', (T) => {
    // the cask: staves, a little fat in the middle
    const RB = (z) => 13.2 - 3.2 * ((z + 4) / 19) ** 2; for (let i = 0; i < 14; i++) { const h0 = (i / 14) * TAU, h1 = ((i + 1) / 14) * TAU, c = mx(C.wood, C.woodL, hash(i * 5 + 2) * 0.8); T.net('c', 2, 7, (a, b) => { const h = h0 + (h1 - h0) * a, z = -23 + 38 * b, r = RB(z) - (a === 0.5 ? 0 : 0.45); return [[Math.cos(h) * r, Math.sin(h) * r, z], sh(c, a === 0.5 ? 1.06 : 0.76), [Math.cos(h), Math.sin(h), 0]]; }); }
    for (const [z, c] of [[-20.4, C.brass], [-11, C.iron], [3, C.iron], [12.4, C.brass]]) { T.turn('m', [0, 0, z], Z, [[[RB(z) - 0.4, -2], [RB(z - 1.6) + 0.8, -1.7], [RB(z + 1.6) + 0.8, 1.7], [RB(z) - 0.4, 2]]], c, { seg: 30 }); studs(T, [0, 0, z], Z, RB(z) + 0.7, 7, 0.7, 0.9, C.brassL, 0.5 + z); }
    T.turn('c', [0, 0, -22.4], [0, 0, -1], [[[11, 0], [10.4, 0.6], [0, 0.6]]], C.woodD, { seg: 24 }); dial(T, [0, 3.6, -23], [0, 0, -1], Y, 4); 
    T.turn('m', [0, 0, 14.2], Z, [[[11.6, 0], [11.8, 1.4], [10, 2.8], [6, 3.6], [0, 3.8]]], C.cop, { seg: 28 }); studs(T, [0, 0, 15.6], Z, 10.7, 10, 0.9, 0.9, C.brassL);
    T.turn('m', [0, 6.4, 15.6], [0, 0.05, 1], [[[5.6, -1], [6, 4.4], [5, 5.8], [4.2, 5]]], C.brass, { seg: 24 }); T.strap([[-6.4, 7.4, 19.6], [-3.4, 11.8, 21], [3.4, 11.8, 21], [6.4, 7.4, 19.6]], [[-0.9, 0.5, 0.2], [-0.4, 1, 0.3], [0.4, 1, 0.3], [0.9, 0.5, 0.2]], 4.6, 0.9, C.copL, { k: 'm' });   // a hood for its eye
    // the box its cartridges come out of, and the belt of them
    { const c = [-23, -9, 0]; T.block('c', c, X, Y, Z, [13, 17, 23], C.wood, 0.16); for (const y of [-6, 6]) for (const z of S2) slab(T, 'c', add(c, [0, y, z * 11.6]), X, Y, rect(12.4, 3.4), 0.9, C.woodL); for (const x of S2) for (const z of S2) rod(T, 'm', add(c, [x * 6.2, -8.4, z * 11]), add(c, [x * 6.2, 8.4, z * 11]), 1.1, C.brass, { s: 6 }); T.dome('m', add(c, [-6.7, 0, 0]), [-1, 0, 0], 3, 0.9, C.brassL, 14, 2); rod(T, 'm', [-17, -9, 0], [-11, -5, 0], 1.6, C.ironL); }
    { const Q = curve([[-23, 0, 6], [-22, 8, 7], [-16, 10.4, 8.4], [-11.4, 5.4, 9.4]]); for (let i = 0; i < 9; i++) { const p = Q.at((i + 0.4) / 9); rod(T, 'm', add(p, [0, 0, -3]), add(p, [0, 0, 2.2]), 1.15, C.brassL, { s: 8, e: [0.3, 0.1] }); T.horn([add(p, [0, 0, 2]), add(p, [0, 0, 5.4])], 1.05, C.copL, { sides: 7, k: 'm' }); } }
    tinHat(T, [0, 12.6, -5], [0, 1, -0.08], [0, 0, -1], 10.4, 24);
  });
  const eye = lamp(head, 0, 6.5, 18.6, 8.2, 0x6ec8ff, 1.3), gunG = grp(head), own = grp(gunG), spin = grp(own, 0, -4.2, 14);
  make(own, 'sen:collar', (T) => { T.turn('m', [0, -4.2, 14], Z, [[[8.2, 0], [8.4, 3.4], [6.6, 5.4], [6, 9]]], C.brass, { seg: 26 }); T.hoop('m', [0, -4.2, 17.6], Z, 8.2, 0.9, C.copL, 26, 6); });
  make(spin, 'sen:five', (T) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, p = [Math.cos(a) * 3.7, Math.sin(a) * 3.7, 4]; T.turn('m', p, Z, [[[1.7, 0], [1.55, 41]], [[1.55, 41], [2.1, 41.6], [2.1, 45.6], [1.2, 46.2]], [[1.2, 46.2], [1.1, 42]]], (j) => (j === 2 ? C.ink : j ? C.iron : C.ironL), { seg: 12 }); } for (const [z, r] of [[14, 6.3], [30, 6.1], [43, 5.9]]) T.turn('m', [0, 0, z], Z, [[[0, -1.1], [r - 0.4, -1.1]], [[r - 0.4, -1.1], [r, 0], [r - 0.4, 1.1]], [[r - 0.4, 1.1], [0, 1.1]]], C.brassL, { seg: 26 }); rod(T, 'm', [0, 0, 2], [0, 0, 44], 1.7, C.cop); });
  const crank = grp(head, 13.6, -2, -14); make(crank, 'sen:crank', (T) => { rod(T, 'm', [-1.4, 0, 0], [3.6, 0, 0], 1.6, C.ironL); T.turn('m', [2.6, 0, 0], X, [[[3, 0], [3, 1.2], [0, 1.6]]], C.copL, { seg: 14 }); slab(T, 'm', [4.4, 5, 0], Z, Y, [[-2, -6.4], [2, -6.4], [1.4, 6], [-1.4, 6]], 1.4, C.brass); rod(T, 'c', [4.8, 9.4, 0], [12, 9.4, 0], 1.9, C.woodL); T.dome('m', [12, 9.4, 0], X, 1.5, 0.9, C.brassL, 9, 2); });
  group.userData.idle = (dt) => { spin.rotation.z += dt * 5; crank.rotation.x += dt * 2; };
  return { group, yawG, head, eye, gunG, own, spin, crank };
}

// ================================================================ (NOTES 566) the Engineer's arms: "I wanted his turrets to extend out of his back like bionic extensions". Two links on one axis (x), each along
// its own +y, the inside of the bend toward +z, a ram between them; in its hand the turret (kind 'gun') or the coil. What moves them is backarms.js, which also draws the feed on the outside of the bend.
export const ARM1 = 46, ARM2 = 40, LINK = 0.7;   // how long the links are, in their own units; and how large they are beside what they hold
const hole = (y, a, b) => ringOut(14, a, b).map(([x, v]) => [x, v + y]);
export function armParts(kind) {
  const g = grp(), up = grp(g), fore = grp(g), ram = grp(g), piston = grp(g), hand = grp(g), coilK = kind === 'coil'; for (const q of [up, fore, ram, piston]) q.scale.setScalar(LINK);
  make(up, 'arm:up', (T) => {
    // at the shoulder: a drum between two brass caps, a toothed wheel beside it
    T.turn('m', [0, 0, 0], X, [[[0, -10], [5.2, -10], [6.9, -8.6], [6.9, -5.2]], [[6.9, -5.2], [5.4, -4.8], [5.4, 4.8], [6.9, 5.2]], [[6.9, 5.2], [6.9, 8.6], [5.2, 10], [0, 10]]], (i) => (i === 1 ? C.ironD : C.brass), { seg: 26 });
    gear(T, 'm', [12.6, 0, 0], X, 8, 6.6, 2.2, C.copD, 16, 5); for (const q of S2) { T.dome('m', [q * 10, 0, 0], [q, 0, 0], 3, 1.5, C.copL, 14, 3); studs(T, [q * 9.6, 0, 0], [q, 0, 0], 5, 8, 0.6, 0.8, C.brassL); }
    // two forged cheeks with holes in them, a spine of iron between, and the bolts that hold it all together
    const out = [[-6, 3], [6, 3], [5.3, 13], [4.2, 27], [5.8, 41], [-5.8, 41], [-4.2, 27], [-5.3, 13]];
    for (const q of S2) { slab(T, 'm', [q * 6.6, 0, 0], Z, Y, out, 2.6, C.brass, { bev: 0.7, edge: C.brassL, holes: [hole(13, 2.7, 4.2), hole(24, 2, 4.4), hole(34.6, 2.5, 3.8)] }); T.turn('m', [q * 6.6, ARM1, 0], [q, 0, 0], [[[0, -1.7], [6.8, -1.7], [7.3, -1], [7.3, 1.1], [6.4, 1.9], [0, 1.9]]], C.brassL, { seg: 26 }); studs(T, [q * 8.3, ARM1, 0], [q, 0, 0], 5.6, 8, 0.65, 0.6, C.copL, 0.3); }
    rod(T, 'm', [0, 4, -2.6], [0, 40, -2.6], 2.3, C.ironD, { s: 12 }); for (const y of [18.8, 29.4]) { rod(T, 'm', [-8, y, 0], [8, y, 0], 1.3, C.ironL); for (const q of S2) T.dome('m', [q * 7.9, y, 0], [q, 0, 0], 1.8, 1.2, C.copL, 10, 2); }
    for (const y of [9, 38]) T.block('m', [0, y, -3], X, Y, Z, [11, 3.4, 5.4], C.iron, 0.3);
  });
  make(fore, 'arm:fore' + (coilK ? 'c' : ''), (T) => {
    // the elbow: its eye between the cheeks, a wheel with teeth on either side of them
    T.turn('m', [0, 0, 0], X, [[[0, -4.7], [6, -4.7], [6.6, -4], [6.6, 4], [6, 4.7], [0, 4.7]]], C.cop, { seg: 24 }); for (const q of S2) { gear(T, 'm', [q * 10, 0, 0], X, 8.6, 7.2, 2.4, C.brass, 18); T.dome('m', [q * 11.2, 0, 0], [q, 0, 0], 3.6, 1.9, C.copL, 16, 3); }
    // the forearm: brass, then oak staves under brass hoops, then a neck of iron and the cup its hand turns in
    T.turn('m', [0, 0, 0], Y, [[[3.4, 5], [5, 6.2], [5.3, 10], [4.6, 11]], [[2.6, 28.6], [2.6, 33]], [[2.6, 33], [4.2, 33.8], [4.9, 36], [4.7, 38.4], [3, 39]]], (i) => [C.brass, C.ironL, C.brass][i], { seg: 22 });
    const RB = (y) => 4.6 - 1.5 * ((y - 17) / 14) ** 2; for (let i = 0; i < 10; i++) { const h0 = (i / 10) * TAU, h1 = ((i + 1) / 10) * TAU, c = mx(C.wood, C.woodL, hash(i * 5 + 2) * 0.8); T.net('c', 2, 6, (a, b) => { const h = h0 + (h1 - h0) * a, y = 10.6 + 18 * b, r = RB(y) - (a === 0.5 ? 0 : 0.4); return [[Math.sin(h) * r, y, Math.cos(h) * r], sh(c, a === 0.5 ? 1.08 : 0.72), [Math.sin(h), 0, Math.cos(h)]]; }); }
    for (const y of [11, 19.6, 28]) T.turn('m', [0, y, 0], Y, [[[RB(y) - 0.4, -1.3], [RB(y) + 0.9, -1], [RB(y) + 0.9, 1], [RB(y) - 0.4, 1.3]]], y === 19.6 ? C.cop : C.brassL, { seg: 22 }); studs(T, [0, 6.2, 0], Y, 4.2, 8, 0.5, 0.5, C.copL);
    for (const q of S2) slab(T, 'm', [q * 2.5, 13, 0], Z, Y, [[2, -3.4], [6, -2.2], [7.4, 0], [6, 2.2], [2, 3.4]], 1.4, C.iron, { holes: [ringOut(10, 1).map(([x, y]) => [x + 5.4, y])] });   // the ears the ram pulls on
    if (coilK) coil(T, 'm', [0, 29.6, 0], Y, 3.2, 3.2, 3.4, 0.6, C.copL);
    T.dome('m', [0, 38.2, 0], Y, 3.7, 2.8, C.copL, 16, 4);
  });
  // the ram: a barrel on the upper link, its polished rod on the lower one, each along +y toward the other
  make(ram, 'arm:ram', (T) => { rod(T, 'm', [-3.6, 0, 0], [3.6, 0, 0], 1.4, C.ironL); T.turn('m', [0, 0, 0], Y, [[[0, -1.9], [2, -1.7], [2.1, 1.6]], [[2.5, 1.6], [2.5, 18]], [[2.5, 18], [3.1, 18.4], [3.1, 21], [1.6, 21.6]]], (i) => [C.iron, C.cop, C.brassL][i], { seg: 18 }); T.hoop('m', [0, 6, 0], Y, 2.5, 0.5, C.copL, 16, 5); T.hoop('m', [0, 13, 0], Y, 2.5, 0.5, C.copL, 16, 5); });
  make(piston, 'arm:piston', (T) => { rod(T, 'm', [-3.4, 0, 0], [3.4, 0, 0], 1.3, C.ironL); T.turn('m', [0, 0, 0], Y, [[[0, -2], [1.9, -1.8], [1.9, 1.9], [1.1, 2.6]], [[1.1, 2.6], [1.1, 25]]], (i) => (i ? 0xc9cfd8 : C.iron), { seg: 14 }); });
  const U = { g, up, fore, ram, piston, hand };
  if (coilK) {
    // its hand: a cup, porcelain, a wound core, a ring; five claws on hinges round the ring, and between them what jumps
    make(hand, 'arm:claw', (T) => {
      T.turn('m', [0, 0, 0], Y, [[[0, -1.6], [3.8, -1.4], [5.2, 0.6], [5, 2.6], [4, 3]]], C.brass, { seg: 24 }); studs(T, [0, 1.4, 0], Y, 4.9, 8, 0.5, 0.01, C.copL);
      T.turn('c', [0, 0, 0], Y, [[4, 2.8], [4.7, 3.7], [4.3, 4.9], [3, 5.2], [4.1, 6], [4.2, 7], [3.6, 8], [2.5, 8.3], [3.4, 9.1], [3.4, 10], [2.8, 10.9], [2, 11.2]], C.cream, { seg: 24 });
      T.turn('m', [0, 0, 0], Y, [[1.9, 11], [1.7, 12], [1.7, 17.4], [2.4, 18]], C.copD, { seg: 14 }); coil(T, 'm', [0, 11.8, 0], Y, 2.5, 5.6, 6, 0.58, C.copL);
      T.hoop('m', [0, 18.6, 0], Y, 4.4, 1.5, C.brass, 28, 10); T.hoop('m', [0, 20, 0], Y, 4.4, 0.4, C.brassL, 28, 5); T.dome('m', [0, 18.2, 0], Y, 3.9, 1.9, C.copD, 18, 3);
    });
    U.claws = []; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3, h = grp(hand, Math.sin(a) * 4.6, 18.8, Math.cos(a) * 4.6), c = grp(h); h.rotation.y = a; U.claws.push(c); make(c, 'arm:finger', (T) => { rod(T, 'm', [-1.5, 0, 0], [1.5, 0, 0], 1.15, C.copL); T.horn([[0, 0, 0], [0, 2.6, 3.4], [0, 8, 4.9], [0, 13.2, 1.6]], 1.25, (t) => mx(C.brass, C.brassL, t), { k: 'm', sides: 8, tip: 0.3, step: 0.9, up: X }); T.dome('m', [0, 13.3, 1.4], nrm([0, 0.5, -1]), 1, 1.2, C.copL, 9, 3); }); }
  } else {
    // its hand: a crook that goes down and in, to the foot of the turret
    make(hand, 'arm:crook', (T) => {
      T.dome('m', [0, 0, 0], X, 3, 2.6, C.copL, 16, 4); T.dome('m', [0, 0, 0], [-1, 0, 0], 3, 2.6, C.copL, 16, 4); const Q = curve([[0.4, 0, 0], [1.6, -4.6, -0.6], [-0.6, -10.4, -2.4], [-7, -13.4, -4], [-15, -13, -4.6]]);
      T.loft('m', Q, (t) => [2.3 - 0.3 * t, 1.9 - 0.2 * t], C.brass, { sides: 12, step: 1.2, up: [0, 0.3, 1] }); for (const t of [0.24, 0.5, 0.76]) { const c = Q.at(t), d = nrm(Q.dir(t)); T.hoop('m', c, d, 2.4, 0.5, C.copL, 14, 5); }
      T.turn('m', [-15, -13, -4.6], Y, [[[0, -2.2], [3.8, -2], [5.8, -0.4], [5.8, 1.9], [4.7, 2.2]]], C.cop, { seg: 24 }); studs(T, [-15, -11.9, -4.6], Y, 5.8, 8, 0.6, 0.01, C.brassL);
    });
    const t = U.tur = turret(); t.group.position.set(-15, -5.6, -4.6); hand.add(t.group);
  }
  return U;
}
// what a barrel spits for an instant, forward along +z: five tongues round a hot core. col: of the gun
export function spit(col) {
  const g = grp(); make(g, 'arm:spit', (T) => { T.dome('g', [0, 0, 0], Z, 1.7, 2.4, 0xffffff, 12, 3); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3, d = [Math.cos(a), Math.sin(a), 0]; T.horn([[0, 0, 0], add(mul(d, 2), [0, 0, 1.6]), add(mul(d, 5), [0, 0, 3])], 1, (t) => mx(0xffffff, 0xffc04a, t), { k: 'g', sides: 6, tip: 0.05, step: 1 }); } T.horn([[0, 0, 0], [0, 0, 5], [0, 0, 11]], 1.5, (t) => mx(0xffffff, 0xffa028, t), { k: 'g', sides: 8, tip: 0.05, step: 1.2 }); }, 2.6); void col; g.visible = false; return g;
}
// where the arms come out, on another gnome's back: a brass boiler of a pack, a socket for each arm, a dial, two pipes. Its back is toward -z
export function armPack() {
  const g = grp();
  make(g, 'arm:pack', (T) => {
    T.turn('m', [0, -11, 0], Y, [[[0, 0], [7.4, 0.4], [9.2, 3], [9.4, 6]], [[9.4, 6], [9.4, 18]], [[9.4, 18], [8.8, 21.4], [5.6, 23.6], [0, 24.4]]], (i) => (i === 1 ? C.cop : C.copL), { seg: 26 }); for (const y of [-5, 1, 7]) { T.hoop('m', [0, y, 0], Y, 9.4, 0.8, C.brassL, 28, 6); studs(T, [0, y, 0], Y, 10, 12, 0.55, 0.01, C.brass); }
    dial(T, [0, 1, -9.6], [0, 0, -1], Y, 3.4); for (const q of S2) { T.loft('m', [[q * 6, 8, -3], [q * 7.4, 15, -4.4], [q * 7.4, 22, -4]], 1.7, C.iron, { sides: 12, step: 2 }); T.hoop('m', [q * 7.4, 22, -4], Y, 1.9, 0.6, C.brassL, 14, 5); T.dome('c', [q * 7.4, 22.1, -4], Y, 1.4, 0.05, C.ink, 10, 1);
      rod(T, 'm', [q * 6, 6, 0], [q * 14.5, 8, 0], 4, C.iron, { s: 14 }); T.turn('m', [q * 14.5, 8, 0], [q, 0.2, 0], [[[0, -2.4], [5.6, -2.4], [6.2, -1.4], [6.2, 1.2], [5, 2], [0, 2.2]]], C.brass, { seg: 22 }); }
  }); return g;
}

// ================================================================ what is thrown, fired and dropped. Noses along -z where they have one
// the sentry in its crate: oak boards shod with brass, a rope to carry it by, its hat sticking out at the top
export function crate() {
  const g = grp();
  make(g, 'crate', (T) => {
    T.block('c', [0, -1, 0], X, Y, Z, [27, 21, 27], C.woodD, 0.06); for (const s of S2) for (let i = 0; i < 3; i++) { const y = -8 + i * 7, c = mx(C.wood, C.woodL, hash(i * 3 + s) * 0.8); slab(T, 'c', [0, y, s * 13.7], [s, 0, 0], Y, rect(26, 6.4, 0.08), 1.2, c); slab(T, 'c', [s * 13.7, y, 0], [0, 0, -s], Y, rect(26, 6.4, 0.08), 1.2, mx(C.wood, C.woodL, hash(i * 7 + s) * 0.8)); }
    for (const x of S2) for (const z of S2) { rod(T, 'm', [x * 13.6, -12.4, z * 13.6], [x * 13.6, 10.4, z * 13.6], 1.7, C.brass, { s: 8 }); for (const y of [-9.4, 7.4]) { slab(T, 'm', [x * 10.6, y, z * 14.5], [z, 0, 0], Y, rect(7.4, 4), 0.7, C.brass, { edge: C.brassL }); slab(T, 'm', [x * 14.5, y, z * 10.6], [0, 0, -x], Y, rect(7.4, 4), 0.7, C.brass, { edge: C.brassL }); T.dome('m', [x * 9, y, z * 14.9], [0, 0, z], 0.8, 0.7, C.copL, 7, 2); T.dome('m', [x * 14.9, y, z * 9], [x, 0, 0], 0.8, 0.7, C.copL, 7, 2); } }
    for (const s of S2) slab(T, 'c', [s * 9.6, 11, 0], X, [0, 0, -1], rect(8, 28, 0.06), 1.6, C.woodL); slab(T, 'c', [0, 10.8, -11.6], X, [0, 0, -1], rect(13, 5, 0.06), 1.5, C.wood); slab(T, 'c', [0, 10.8, 11.6], X, [0, 0, -1], rect(13, 5, 0.06), 1.5, C.wood);
    for (const s of S2) { T.rope([[s * 14.6, 3, -7], [s * 18, -1.4, -5], [s * 18.4, -2.6, 0], [s * 18, -1.4, 5], [s * 14.6, 3, 7]], 0.95, 0xd9b87c, 0xa8854e); T.hoop('m', [s * 14.8, 3, -7], [s, 0, 0], 1.3, 0.4, C.brassL, 10, 5); T.hoop('m', [s * 14.8, 3, 7], [s, 0, 0], 1.3, 0.4, C.brassL, 10, 5); }
    tinHat(T, [0, 9.4, 0.6], [0, 1, 0.08], Z, 5.4, 12); T.dome('g', [0, 8, -5.2], [0, 0.5, -1], 2.6, 1.2, 0x9fdcff, 12, 3);
  }); return g;
}
const fins = (T, n, z, r, w, h, col) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU + PI / n, d = [Math.cos(a), Math.sin(a), 0], s = [-d[1], d[0], 0]; slab(T, 'm', add(mul(d, r), [0, 0, z]), d, Z, [[-1, -h * 0.5], [w * 0.55, -h * 0.16], [w, h * 0.34], [w, h * 0.5], [-1, h * 0.36]], 0.9, col, { edge: sh(col, 1.3) }); void s; } };
// a mortar's shell: pot-bellied, a copper belt, a brass nose with a pin in it
export function shell() {
  const g = grp(), F = grp(g); F.rotation.y = PI;
  make(F, 'shell', (T) => {
    T.turn('m', [0, 0, 0], Z, [[[0, -15], [3.4, -15], [4.2, -12.4]], [[4.2, -12.4], [7.6, -5], [8.6, 1], [8, 7]], [[8, 7], [6, 12.4], [4.4, 14.6]]], (i) => [C.ironL, C.iron, C.iron][i], { seg: 24 }); T.turn('m', [0, 0, 0], Z, [[[8.5, -1.4], [9.2, -1], [9.2, 2.6], [8.5, 3]]], C.copL, { seg: 26 }); T.turn('c', [0, 0, 0], Z, [[[7.95, 6.4], [8.25, 6.4], [7.1, 10.2], [6.8, 10.2]]], C.red, { seg: 24 });
    T.turn('m', [0, 0, 0], Z, [[4.6, 14], [4.6, 16], [2.9, 20], [1.4, 21.6], [1.1, 24], [0, 24.4]], C.brassL, { seg: 18 }); fins(T, 4, -13.6, 3, 6.6, 9, C.red); T.hoop('m', [0, 0, -16.4], Z, 7.6, 0.7, C.brass, 22, 5); studs(T, [0, 0, -9], Z, 6, 8, 0.6, 0.6, C.brassL);
  }); return g;
}
// what the airship lets go: a keg of a bomb with a painted grin, a ring of fins
export function bomb() {
  const g = grp(), F = grp(g); F.rotation.y = PI;
  make(F, 'bomb', (T) => {
    T.turn('m', [0, 0, 0], Z, [[4.2, -16], [6.2, -14], [8.6, -11.2], [10.6, -8], [11.8, -4.4], [12.4, 0], [12.1, 3.6], [11, 7.4], [9, 10.8], [6.2, 13.4], [3, 15], [0, 15.4]], C.iron, { seg: 28 }); for (const [z, r] of [[5.6, 12], [-4.6, 12]]) T.turn('m', [0, 0, z], Z, [[[r - 0.3, -1.4], [r + 0.7, -1], [r + 0.7, 1], [r - 0.3, 1.4]]], C.brass, { seg: 28 }); studs(T, [0, 0, 0.4], Z, 12.2, 10, 0.8, 0.8, C.brassL);
    for (const q of S2) { const n = nrm([q * 0.55, 0.5, 0.75]); T.dome('c', [q * 5.6, 5, 11], n, 2.3, 0.8, C.cream, 12, 2); T.dome('c', [q * 5.8, 5.1, 11.7], n, 1, 0.5, C.ink, 8, 1); T.bar('c', [q * 2.6, 8.4, 11], [q * 8, 9.6, 8.6], n, 1.5, 0.9, C.red); }
    { const L = Array.from({ length: 9 }, (_, i) => { const a = -0.9 + i * 0.225; return [Math.sin(a) * 9.4, -3.6 - 1.6 * Math.cos(a * 1.6), 12.4 - 6.6 * Math.abs(a) ** 1.7]; }); T.cord('c', L, 1.25, C.cream, 7); }   // and the grin
    fins(T, 4, -16.4, 3.4, 9.6, 11, C.red); T.turn('m', [0, 0, -18], Z, [[[11.6, -3.6], [12.4, -3.4], [12.4, 2.4], [11.6, 2.6]]], C.cream, { seg: 26 }); T.dome('m', [0, 0, 15.2], Z, 2.4, 2.2, C.brassL, 12, 3);
  }); return g;
}
const orbOf = (r, h) => Array.from({ length: 12 }, (_, i) => { const a = -PI / 2 + (i / 11) * PI * 0.92; return [Math.max(0, Math.cos(a) * r), Math.sin(a) * h]; });
const wick = (T, p, d, l) => { T.rope([p, add(p, add(mul(d, l * 0.5), [l * 0.16, 0, 0])), add(p, mul(d, l))], 0.55, 0xe8d8b0, 0xb89a68); T.dome('g', add(p, mul(d, l)), d, 1.25, 1.5, (t) => mx(0xff7a1c, 0xffee9a, t), 9, 3); };
export function bomblet() {
  const g = grp(); make(g, 'bomblet', (T) => { T.turn('m', [0, 0, 0], Y, orbOf(6.5, 6.5), C.iron, { seg: 22 }); T.hoop('m', [0, 0.3, 0], Y, 6.4, 0.7, C.brass, 22, 5); T.hoop('m', [0, 0.3, 0], X, 6.4, 0.55, C.copL, 22, 5); T.turn('m', [0, 5.6, 0], Y, [[[2.5, 0], [2.5, 1.7], [1.6, 2.2], [0, 2.3]]], C.brassL, { seg: 12 }); wick(T, [0, 7.6, 0], nrm([0.3, 1, 0.1]), 4.6); }); return g;
}
// a flask of something that burns: it glows through the glass; string, cork, and a lit rag
export function bottle() {
  const g = grp();
  make(g, 'bottle', (T) => {
    T.turn('g', [0, 0, 0], Y, [[0, -10.6], [4.4, -10.5], [5.9, -10], [6.8, -8.8], [7.2, -7], [7.35, -4.4], [7.2, -2], [6.8, 0], [6.4, 1]], (i, j) => mx(0xc8420c, 0xffb63a, j / 8), { seg: 24 }); T.turn('c', [0, 0, 0], Y, [[6.5, 0.9], [5.9, 2.2], [4.9, 3.6], [3.7, 4.8], [2.9, 6.2], [2.6, 8.4], [2.6, 10.4], [3.3, 10.8], [3.3, 12], [2.5, 12.2]], (i, j) => mx(0x5f8f6a, 0x9fd0a0, j / 9), { seg: 24 }); T.turn('c', [0, 0, 0], Y, [[[7.35, -6.6], [7.6, -6.4], [7.6, -2.6], [7.35, -2.4]]], C.cream, { seg: 22 });
    for (const y of [5.6, 6.6, 7.6]) T.hoop('c', [0, y, 0], Y, 3, 0.55, 0xd9b87c, 14, 5); T.dome('g', [0, -4.5, 7.5], Z, 1.6, 0.3, 0xff5a1c, 8, 1);
    T.turn('c', [0, 11.4, 0], Y, [[[2.3, 0], [2.4, 2.4], [0, 2.8]]], 0xb98a58, { seg: 12 }); T.strap([[0, 13, 0], [1.6, 16, 0.6], [4.6, 15.4, 0.4], [6.6, 11.6, 0.2]], [[-0.4, 1, 0]], 3.6, 0.5, 0xe6d8bc, { edge: 0xc8b48c });
  }); return g;
}
// the smoke ball the Sniper drops: baked clay, two bands, a twist of fuse
export function pellet() {
  const g = grp(); make(g, 'pellet', (T) => { T.turn('c', [0, 0, 0], Y, orbOf(8.2, 8), 0x7e8a78, { seg: 24 }); T.hoop('m', [0, 0, 0], Y, 8.1, 0.9, C.brass, 24, 6); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, d = [Math.cos(a), 0.62, Math.sin(a)]; T.dome('c', mul(nrm(d), 7.8), nrm(d), 1.1, 0.2, C.ink, 8, 1); } T.turn('m', [0, 7.2, 0], Y, [[[2.8, 0], [2.8, 1.6], [1.8, 2.2], [0, 2.4]]], C.brassL, { seg: 12 }); wick(T, [0, 9.4, 0], nrm([0.25, 1, 0]), 4.4); }); return g;
}

// ================================================================ the Brawler's saws. Three of them on a ring about you, each a real blade: raked teeth, a ground edge, slots, a brass boss
const SAW = (T) => {   // a hundred across the teeth, half of it
  const O = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, s = TAU / 18; for (const [q, r] of [[0, 83], [0.16, 86], [0.62, 100], [0.70, 98.5], [0.78, 84]]) O.push([Math.cos(a + s * q) * r, Math.sin(a + s * q) * r]); }
  const slot = (a) => { const L = []; for (const [q, r] of [[-0.18, 37], [0.2, 37], [0.30, 61], [-0.06, 61]]) L.push([Math.cos(a + q) * r, Math.sin(a + q) * r]); return L; };
  T.cut('m', [0, 0, 0], X, [0, 0, -1], Y, O, { th: 5, bev: 1.6, col: 0x8d95a6, edge: 0xe4e9f2, side: 0x596070, holes: [0, 1, 2, 3, 4].map((i) => slot((i / 5) * TAU)) });
  for (const s of S2) { T.turn('m', [0, 0, 0], [0, s, 0], [[[79, 2.2], [79, 3.3], [70, 3.3], [70, 2.2]].reverse()], C.red, { seg: 40 }); T.turn('m', [0, 0, 0], [0, s, 0], [[[33, 2], [33, 6], [29, 8.5]], [[29, 8.5], [12, 9.4], [10, 12], [0, 12.4]]], (i) => (i ? C.brass : C.copL), { seg: 30 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; T.dome('m', [Math.cos(a) * 21, s * 9, Math.sin(a) * 21], [0, s, 0], 2.6, 1.7, C.ironL, 8, 2); } T.turn('m', [0, s * 12, 0], [0, s, 0], [[[7.5, -1], [7.5, 3.4], [5, 5], [0, 5.2]]], C.ironL, { seg: 6 }); }
};
export function saws(R) {
  const g = grp(), N = 3, br = Math.max(58, R * 0.3), orbit = R - br * 0.55; g.userData.blades = [];
  for (let i = 0; i < N; i++) { const arm = grp(g); arm.rotation.y = (i / N) * TAU; const hold = grp(arm, orbit); hold.rotation.z = 0.2; const b = grp(hold); b.scale.setScalar(br / 100); make(b, 'saw', SAW); g.userData.blades.push(b); const t = new THREE.Mesh(TRAIL(), TRAILM()); t.scale.set(orbit + br * 0.8, 1, orbit + br * 0.8); t.rotation.y = 0.12; t.position.y = -4; t.renderOrder = 6; t.userData.noShadow = true; arm.add(t); }
  g.userData.idle = (dt) => { for (const b of g.userData.blades) b.rotation.y -= dt * 34; }; return g;
}
// the light a blade leaves behind it round the ring: a third of a turn of it, in strands
let trail_ = null, trailM_ = null; const TRAIL = () => trail_ || (trail_ = (() => { const p = [], u = [], ix = [], A = 30, B = 4; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const a = (i / A) * 1.25, r = 0.62 + 0.38 * (j / B); p.push(Math.cos(a) * r, 0, Math.sin(a) * r); u.push(i / A, j / B); } for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, b = a + B + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.userData.keep = true; return g; })());
const TRAILM = () => trailM_ || (trailM_ = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; void main() { float w = 0.5 + 0.5 * sin(vU.y * 38.0 + sin(vU.y * 13.0) * 3.0), a = smoothstep(1.0, 0.2, vU.x + w * 0.35) * smoothstep(0.0, 0.25, vU.y) * smoothstep(1.0, 0.94, vU.y), e = smoothstep(0.86, 0.95, vU.y); a *= 0.30 + 0.35 * e; gl_FragColor = vec4(mix(vec3(1.0, 0.78, 0.46), vec3(1.0, 0.96, 0.86), e) * a, a * 0.6); }' }));

// ================================================================ the flying machine. Nose along +x, about 420 long: a walnut hull like a boat's, copper over its back, a round window at the front, a stove of a boiler behind, four leaf blades, a canvas tail
const stripe = (T, k, path, r, n, a, b, o = {}) => T.loft(k, path, r, (t, h) => (Math.floor(((h / TAU) * n + n * 2)) % 2 ? a : b), o);
export function flyer() {
  const g = grp(), u = {}, HL = curve([[132, -4, 0], [100, -6, 0], [40, -4, 0], [-40, 0, 0], [-110, 12, 0], [-160, 26, 0]]), HR = knots([[0, 26], [0.1, 40], [0.34, 50], [0.62, 44], [0.85, 26], [1, 13]]);
  make(g, 'fly:hull', (T) => {
    T.loft('c', HL, (t) => [HR(t) * 0.94, HR(t)], (t, h) => { const k = Math.floor((h / TAU) * 22 + 44), up = Math.sin(h); return sh(mx(C.wood, C.woodL, hash(k * 3 + 1) * 0.8), up > 0.42 ? 0.9 : 1); }, { sides: 44, step: 9, ends: [0.9, 0.4] });
    for (const t of [0.16, 0.4, 0.64, 0.86]) { const p = HL.at(t), d = nrm(HL.dir(t)); T.hoop('m', p, d, HR(t) * 1.0, 2.2, C.brass, 36, 7); studs(T, p, d, HR(t) + 1.6, 14, 1.6, 1.4, C.brassL, 0.2); }
    T.net('m', 16, 14, (a, b) => { const t = 0.2 + 0.52 * b, p = HL.at(t), r = HR(t) * 1.04 + 1.2, h = (a - 0.5) * 2.1, c = Math.cos(h), s = Math.sin(h), q = Math.floor(b * 7), e = b * 7 - q < 0.12 || Math.abs(a - 0.5) > 0.47; return [[p[0], p[1] + c * r, s * r * 0.96], e ? C.copL : mx(C.cop, C.copD, hash(q * 5) * 0.4), [0, c, s]]; });   // copper sheet over the back
    // the window: a brass ring, glass, a cross of bars; and a lamp under it
    { const c = [128, 4, 0], N = [1, 0.06, 0]; T.turn('m', c, N, [[[30, -8], [31, 4], [27, 9], [23, 7]]], C.brass, { seg: 34 }); studs(T, add(c, [6.5, 0, 0]), N, 28, 14, 1.8, 1.6, C.copL); T.dome('g', add(c, [2, 0, 0]), N, 24, 13, (t) => mx(0x4fa0b8, 0xc8f0f4, t * t), 28, 6); for (const [V, l] of [[Y, 25], [Z, 25]]) T.strap(Array.from({ length: 9 }, (_, i) => { const q = -1 + i / 4; return add(add(c, [2 + 14 * Math.sqrt(Math.max(0, 1 - q * q)), 0, 0]), mul(V, q * l * 0.96)); }), [[1, 0, 0]], 3, 1.6, C.brassL, { k: 'm' }); T.turn('m', [118, -38, 0], nrm([1, -0.3, 0]), [[[9, -7], [11, 4], [9, 6]]], C.cop, { seg: 20 }); T.dome('g', [123, -39.6, 0], nrm([1, -0.3, 0]), 9, 4, (t) => mx(0xffb63a, 0xfff2c0, t), 18, 4); }
    // the boiler, its door and chimney, a gauge
    T.turn('m', [-52, 40, 0], [0, 1, 0], [[[27, -10], [28, 8], [25, 22], [16, 31], [0, 35]]], C.cop, { seg: 30 }); for (const y of [44, 58]) T.hoop('m', [-52, y, 0], Y, y > 50 ? 26.6 : 28.2, 1.6, C.brassL, 32, 6); T.loft('m', [[-74, 60, 0], [-88, 78, 0], [-92, 104, 0]], (t) => 7.4 - t, C.iron, { sides: 14, step: 5 }); T.turn('m', [-92, 102, 0], Y, [[[7.4, 0], [10.6, 5], [10.6, 9], [6, 9.4]]], C.brass, { seg: 18 }); dial(T, [-52, 52, 27.4], [0, 0.1, 1], Y, 8); dial(T, [-52, 52, -27.4], [0, 0.1, -1], Y, 8);
    // the mast, stays
    T.turn('m', [-12, 38, 0], Y, [[[15, 0], [13, 8], [7, 14], [5.4, 40]], [[5.4, 40], [9, 42], [9, 48], [5, 50]]], (i) => (i ? C.brassL : C.ironL), { seg: 20 }); for (const [x, z] of [[34, 22], [34, -22], [-46, 14], [-46, -14]]) rod(T, 'm', [x, 42, z], [-12, 80, z * 0.1], 0.9, C.ironL, { s: 6 });
    // the tail: a spar, a striped canvas fin, a ring for the screw
    T.loft('c', [[-150, 24, 0], [-220, 40, 0], [-292, 58, 0]], (t) => 9 - 4 * t, C.woodL, { sides: 12, step: 8 }); for (const t of [-184, -236]) T.hoop('m', [t, 32 + (-184 - t) * 0.2, 0], nrm([1, -0.24, 0]), 8, 1.6, C.brass, 16, 6);
    for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5, P = (q) => [[-250 - 44 * q, 46 + 14 * q, 0], [-262 - 56 * q, 74 + 40 * q + 10 * Math.sin(q * PI), 0]]; for (const s of S2) T.net('c', 1, 4, (x, y) => { const [p, r] = P(a + (b - a) * x), v = add(p, mul(sub(r, p), y)); return [add(v, [0, 0, s * (0.8 + 1.4 * Math.sin(y * PI))]), i % 2 ? C.cream : C.red, [0, 0, s]]; }); } T.cord('c', [[-250, 46, 0], [-262, 74, 0], [-290, 106, 0], [-318, 114, 0], [-294, 60, 0]], 2, C.woodL, 7);
    for (const s of S2) for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4; for (const w of S2) T.net('c', 1, 3, (x, y) => { const q = a + (b - a) * x; return [[-196 - 30 * y - 12 * q, 36 + w * 0.7, s * (8 + 52 * q)], i % 2 ? C.cream : C.red, [0, w, 0]]; }); T.cord('c', [[-196, 36, s * 7], [-208, 36, s * 60], [-240, 36, s * 60], [-228, 36, s * 7]], 1.6, C.woodL, 6); }
    // skis on bent legs; a barrel of rockets either side
    for (const s of S2) {
      T.loft('c', [[118, -54, s * 48], [96, -72, s * 48], [20, -76, s * 48], [-88, -74, s * 48]], [5, 2.6], C.woodL, { up: Y, sides: 10, pw: 0.6, step: 8 }); for (const x of [66, -40]) { T.loft('m', [[x, -36, s * 26], [x, -56, s * 40], [x, -73, s * 48]], 2.6, C.ironL, { sides: 9, step: 4 }); T.hoop('m', [x, -73.6, s * 48], X, 4, 1.2, C.brassL, 12, 5); } T.loft('m', [[104, -66, s * 48], [120, -52, s * 48]], [5.6, 3.2], C.brass, { up: Y, sides: 10, pw: 0.6, step: 4 });
      T.loft('m', [[-6, -20, s * 40], [-6, -26, s * 58], [-6, -26, s * 74]], 3.4, C.brass, { sides: 10, step: 4 }); T.turn('c', [-40, -26, s * 80], X, [[[0, 0], [11, 0]], [[11, 0], [14, 24], [14.6, 38], [14, 52], [11, 76]], [[11, 76], [9, 74], [0, 72]]], (i) => (i === 1 ? C.wood : i ? C.ink : C.woodD), { seg: 26 }); for (const x of [-34, -14, 10, 30]) T.hoop('m', [x, -26, s * 80], X, 13.4 - Math.abs(x + 2) * 0.05, 1.3, C.brass, 24, 6); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, p = [30, -26 + Math.cos(a) * 5.6, s * 80 + Math.sin(a) * 5.6]; T.turn('m', p, X, [[2.8, 0], [2.8, 6], [1.6, 10], [0, 11.4]], C.red, { seg: 10 }); }
      T.dome('g', [-150, 30, s * 17], [0, 0, s], 4, 4, s > 0 ? 0x7cf08a : 0xff5a44, 10, 3);
    }
  });
  u.rotor = grp(g, -12, 92, 0); make(u.rotor, 'fly:rotor', (T) => { T.turn('m', [0, 0, 0], Y, [[[11, -4], [12, 3], [8, 8], [5, 14], [0, 17]]], C.brass, { seg: 22 }); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, d = [Math.cos(a), 0, Math.sin(a)], s = [-d[2], 0, d[0]]; rod(T, 'c', mul(d, 6), mul(d, 262), 2.6, C.woodL, { s: 8 }); const n = nrm(add(Y, mul(s, 0.2))), v = cross(n, d); for (const w of S2) T.net('c', 12, 2, (x, y) => { const L = 40 + 226 * x, wd = 26 * Math.sin(PI * Math.min(1, 0.12 + x * 0.98)) ** 0.5; return [add(add(mul(d, L), mul(v, (y - 0.32) * wd)), mul(n, w * 0.8)), Math.floor(x * 6) % 2 ? C.cream : 0xe8c98a, mul(n, w)]; }); for (const q of [70, 130, 190, 246]) T.hoop('m', mul(d, q), d, 3.2, 1, C.brassL, 10, 5); } });
  u.tail = grp(g, -296, 60, 0); make(u.tail, 'fly:screw', (T) => { T.turn('m', [0, 0, 6], Z, [[[5, -4], [5.4, 2], [3, 6], [0, 7]]], C.brassL, { seg: 14 }); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, d = [Math.cos(a), Math.sin(a), 0]; T.feather(add(mul(d, 3), [0, 0, 6]), d, nrm(add(Z, mul(cross(Z, d), 0.4))), 34, 12, { col: C.copL, edge: C.brassL, shape: 'round', curl: 0, dome: 0.1, th: 1, both: true, k: 'm', nb: 5 }); } });
  u.gun = grp(g, 96, -56, 0); make(u.gun, 'fly:gun', (T) => { T.turn('m', [0, 14, 0], Y, [[[12, 2], [14, -4], [12, -8]]], C.brass, { seg: 22 }); T.turn('m', [0, 0, 0], X, [[[0, -15], [8, -14], [12, -8], [13, 0], [11, 9], [8, 12]]], C.cop, { seg: 24 }); T.hoop('m', [0, 0, 0], X, 13, 1.6, C.brassL, 24, 6); });
  u.barrel = grp(u.gun); make(u.barrel, 'fly:six', (T) => { T.turn('m', [0, 0, 0], X, [[[10, 8], [10, 16], [7, 18]]], C.brass, { seg: 22 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; T.turn('m', [14, Math.cos(a) * 5.6, Math.sin(a) * 5.6], X, [[[2.2, 0], [2, 56], [2.7, 57], [2.7, 62], [1.4, 62.6]], [[1.4, 62.6], [1.3, 58]]], (j) => (j ? C.ink : C.ironL), { seg: 10 }); } for (const x of [30, 52, 70]) T.turn('m', [x, 0, 0], X, [[[0, -1.6], [8.4, -1.6]], [[8.4, -1.6], [8.9, 0], [8.4, 1.6]], [[8.4, 1.6], [0, 1.6]]], C.brassL, { seg: 24 }); });
  u.idle = (dt) => { u.rotor.rotation.y += dt * 30; u.tail.rotation.z += dt * 36; }; g.userData = u; return g;
}

// ================================================================ the airship. Nose along -z: a striped bag under a net, a boat of a gondola on ropes, lanterns, a rudder, a wooden screw at the back
export function airship() {
  const g = grp(), body = grp(g);
  make(body, 'ship:bag', (T) => {
    const R = (t) => 56 * Math.sin(PI * Math.min(1, 0.03 + t * 0.97)) ** 0.62 * (1 - 0.16 * t), Zt = (t) => -150 + 300 * t;
    T.net('c', 48, 22, (a, b) => { const h = a * TAU, r = R(b), c = Math.cos(h), s = Math.sin(h), g0 = Math.floor(a * 12), e = 1 - 0.05 * Math.abs(Math.sin(a * 12 * PI)) ** 0.4 * -1; const dr = (R(Math.min(1, b + 0.02)) - R(Math.max(0, b - 0.02))) / 12; return [[c * r * e, 26 + s * r * e, Zt(b)], g0 % 2 ? C.cream : C.red, nrm([c, s, -dr])]; }, true);
    for (const t of [0.12, 0.34, 0.58, 0.8]) T.hoop('c', [0, 26, Zt(t)], Z, R(t) + 1.8, 1.5, 0xc9a566, 40, 5); for (let i = 0; i < 12; i++) { const h = ((i + 0.0) / 12) * TAU; T.cord('c', Array.from({ length: 13 }, (_, k) => { const t = 0.04 + k * 0.076; return [Math.cos(h) * (R(t) + 1.2), 26 + Math.sin(h) * (R(t) + 1.2), Zt(t)]; }), 0.9, 0xc9a566, 5); }
    T.turn('m', [0, 26, -150], [0, 0, -1], [[[17, -10], [15, 2], [8, 9], [3, 14], [0, 16]]], C.brass, { seg: 24 }); T.turn('m', [0, 26, 146], Z, [[[10, -6], [9, 4], [3, 9], [0, 10]]], C.brass, { seg: 18 });
    for (const [a, l] of [[PI / 2, 1], [PI, 0.9], [0, 0.9], [-PI / 2, 0.7]]) { const d = [Math.cos(a), Math.sin(a), 0]; for (const s of S2) { const n = mul(cross(Z, d), s); T.net('c', 5, 4, (x, y) => { const z = 92 + 52 * x + 12 * y, q = 24 + (62 * l) * y * (0.55 + 0.45 * Math.sin(PI * (0.2 + 0.7 * x))); return [add(add([0, 26, z], mul(d, q)), mul(n, 1.1)), Math.floor(x * 5) % 2 ? C.cream : C.teal, n]; }); } T.cord('c', [[0, 0, 92], [0, 0, 104], [0, 0, 156], [0, 0, 144]].map((p, i) => add(add([0, 26, p[2]], mul(d, i === 1 ? 24 + 48 * l : i === 2 ? 24 + 50 * l : 24)), [0, 0, 0])), 1.5, C.woodL, 6); }
    // the gondola
    const HU = curve([[0, -56, -70], [0, -62, -44], [0, -62, 20], [0, -56, 52]]), HW = knots([[0, 5], [0.16, 15], [0.5, 19], [0.85, 16], [1, 12]]); T.loft('c', HU, (t) => [HW(t), HW(t) * 0.72], (t, h) => mx(C.wood, C.woodL, hash(Math.floor((h / TAU) * 18 + 36) * 3) * 0.8), { sides: 36, step: 6, ends: [0.8, 0.6] }); for (const t of [0.2, 0.5, 0.8]) T.hoop('m', HU.at(t), Z, HW(t) * 0.88, 1.5, C.brass, 24, 6); T.strap([[-17, -50, -40], [-19, -50, 0], [-16, -48, 44]], [[-1, 0.3, 0]], 4, 1.4, C.brass, { k: 'm' }); T.strap([[17, -50, -40], [19, -50, 0], [16, -48, 44]], [[1, 0.3, 0]], 4, 1.4, C.brass, { k: 'm' });
    for (const s of S2) { for (const z of [-46, -14, 18, 44]) T.rope([[s * 16, -48, z], [s * 30, -26, z * 1.15], [s * 42, -4, z * 1.3]], 0.9, 0xd9b87c, 0xa8854e); for (const z of [-34, 0, 34]) { T.cord('m', [[s * 19, -50, z], [s * 25, -50, z], [s * 25, -55, z]], 0.7, C.ironL, 5); T.dome('m', [s * 25, -55, z], Y, 3, 1.6, C.brass, 10, 2); T.turn('g', [s * 25, -61, z], Y, [[0, 0], [2, 0.6], [2.6, 3], [2, 5.8]], (i, j) => mx(0xffa23a, 0xfff0b0, j / 3), { seg: 10 }); } }
    for (let i = 0; i < 4; i++) T.turn('m', [((i % 2) - 0.5) * 13, -74, -34 + i * 20], [0, -1, 0], [[[5, -2], [5, 3], [3.4, 6], [0, 7]]], C.iron, { seg: 14 });   // what it carries
  });
  const prop = grp(body, 0, -52, 62); make(prop, 'ship:screw', (T) => { rod(T, 'm', [0, 0, -14], [0, 0, 6], 2.4, C.ironL); T.turn('m', [0, 0, 4], Z, [[[5, -4], [5, 3], [2.6, 8], [0, 9]]], C.brassL, { seg: 16 }); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, d = [Math.cos(a), Math.sin(a), 0]; T.feather(add(mul(d, 3), [0, 0, 4]), d, nrm(add(Z, mul(cross(Z, d), 0.45))), 27, 10, { col: C.woodL, edge: C.brassL, shape: 'round', curl: 0, dome: 0.1, th: 1.2, both: true, nb: 5 }); } });
  g.userData = { prop, body, idle: (dt) => { prop.rotation.z += dt * 30; } }; return g;
}

// ---------------------------------------------------------------- (NOTES 534) what a dash leaves behind with the Decoy mod: a gnome of straw on a stake, in an old coat and a red hat. Its feet at 0, its face to -z. (It was two plain boxes)
export function strawGnome() {
  const g = grp(), B = grp(g); B.rotation.y = PI;
  make(B, 'decoy', (T) => {
    const ST = [0xe3c063, 0xcfa445, 0xf0d583, 0xbd9038], SACK = 0xc9a873, COAT = 0x4d7a55, HEM = 0x35553d, HAT = 0xb8382a, HATD = 0x8a2519;
    // a bundle of straws from p along d: n of them, about l long, spread w wide at the end
    const straw = (p, d, n, l, w, k, r = 1.25) => { const [u, v] = T.side(nrm(d)); for (let i = 0; i < n; i++) { const a = TAU * hash(k + i * 1.7), q = 0.25 + 0.75 * hash(k * 3 + i), L = l * (0.7 + 0.45 * hash(k * 5 + i * 2.3)), at = (t, f) => add(add(p, mul(d, L * t)), add(mul(u, Math.cos(a) * w * q * f), mul(v, Math.sin(a) * w * q * f))); T.horn([at(-0.12, 0.3), at(0.5, 0.55), at(1, 1)], r, ST[(i + k) % 4], { sides: 5, tip: 0.35, step: 3 }); } };
    rod(T, 'c', [0, -14, 0], [0, 112, 0], 4.6, C.woodD, { s: 9 }); rod(T, 'c', [-47, 88, 1], [48, 93, 0], 3.3, C.wood, { s: 8 }); rod(T, 'c', [0, 74, 0], [0, 100, 0], 6, C.woodD, { s: 9 });
    // the coat, stuffed until it bulges; a row of big stitches down its front, a patch, a rope round the middle
    const R = knots([[0, 25], [0.16, 31], [0.36, 34], [0.52, 30.5], [0.74, 27], [0.92, 19], [1, 12]]), Y0 = 24, H = 76;
    T.loft('c', [[0, Y0, 0], [0.6, Y0 + 24, 1.6], [0, Y0 + 50, 2], [0, Y0 + H, 0]], R, (t) => (t < 0.07 ? HEM : sh(COAT, 0.94 + 0.12 * Math.sin(t * 9))), { sides: 28, step: 4, ends: [-0.2, 0.3], up: Z, mod: (t, h) => 1 + (0.045 * Math.cos(h * 6) + 0.02 * Math.cos(h * 11 + 1)) * (1 - t) });
    for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.115, y = Y0 + H * t, z = R(t) + 1.7; for (const s of S2) T.bar('c', [s * 3.2 - 2.1, y - 2.2, z], [s * 3.2 * 0 + s * -0.6 + 2.1, y + 2.2, z], Z, 1.1, 0.7, 0x2a1f14); }
    T.at([17, Y0 + 20, 28.6], nrm([0.84, 0, -0.54]), nrm([0.02, 1, 0.06]), nrm([0.54, -0.05, 0.84]), () => { slab(T, 'c', [0, 0, 0], X, Y, rect(14, 13, 0.1), 1.5, 0xb5843c); for (let i = 0; i < 4; i++) for (const s of S2) { T.bar('c', [s * 5.4, -4.6 + i * 3.1, 0.9], [s * 8.6, -4.2 + i * 3.1, 0.6], Z, 0.8, 0.5, 0x2a1f14); T.bar('c', [-4.9 + i * 3.2, s * 4.9, 0.9], [-4.6 + i * 3.2, s * 8, 0.6], Z, 0.8, 0.5, 0x2a1f14); } });
    { const y = Y0 + 40, r = 32.6; T.rope(curve(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return [Math.sin(a) * r, y + 1.4 * Math.cos(a * 2), 2 + Math.cos(a) * r]; }), 0, true), 2.3, 0xe0c489, 0xb8965a, 34); T.rope([[-1, y, r + 3], [-5, y - 8, r + 5], [-6, y - 19, r + 3]], 1.7, 0xe0c489, 0xb8965a, 3); T.rope([[1, y, r + 3], [6, y - 6, r + 5], [9, y - 15, r + 3]], 1.7, 0xe0c489, 0xb8965a, 3); T.dome('c', [0, y, r + 2.6], Z, 4, 3.2, 0xd2b478, 12, 3); }
    // sleeves over the crosspiece, straw out of their ends and from under the hem
    for (const s of S2) { const y = 88 + (s > 0 ? 3.4 : 1.6); T.loft('c', [[s * 12, 90, 0], [s * 24, y + 1, 1.6], [s * 41, y - 1.5, 1]], knots([[0, 13], [0.35, 11.6], [0.7, 9.6], [1, 11]]), (t) => (t > 0.86 ? HEM : COAT), { sides: 16, step: 3.4, ends: [0.2, -0.3], up: Y, mod: (t, h) => 1 + 0.05 * Math.cos(h * 5 + t * 6) }); straw([s * 40, y - 1.5, 1], nrm([s, -0.22, 0.12]), 15, 17, 9, 7 + s); T.hoop('c', [s * 37, y - 1.2, 1], X, 9.6, 1.3, 0xd2b478, 18, 6); }
    for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.2; straw([Math.sin(a) * 17, Y0 + 3, Math.cos(a) * 17], nrm([Math.sin(a) * 0.32, -1, Math.cos(a) * 0.32]), 4, 17, 6, 20 + i); }
    // the head: a sack, two crossed stitches for eyes, a nose of stuffed cloth, a beard and hair of straw
    T.turn('c', [0, 112, 1], Y, [[0, -17], [8, -16], [15.4, -9.5], [18.4, -1], [17.4, 8], [12, 14.5], [0, 17]], SACK, { seg: 26, wave: (i, j, h) => [j > 0 && j < 6 ? 0.45 * Math.cos(h * 7) : 0, 0] });
    for (const s of S2) for (const q of S2) T.bar('c', [s * 7 - q * 2.7, 113.2, 17.9], [s * 7 + q * 2.7, 118.8, 16.9], nrm([s * 0.36, 0.12, 0.92]), 1.7, 1.2, 0x1b130c);
    T.turn('c', [0, 109.4, 18.6], Z, [[4.4, -3], [5.7, 0], [5, 3.4], [2.6, 5.4], [0, 5.9]], 0xb9663a, { seg: 18 });
    for (let j = 0; j < 3; j++) for (let i = -5; i <= 5; i++) { const a = i * 0.235, k = i + 5 + j * 11; straw([Math.sin(a) * 16.5, 105.5 - Math.abs(i) * -0.5 - j * 1.4, 1 + Math.cos(a) * 16.4], nrm([Math.sin(a) * 0.36 + i * -0.02, -1, 0.42 + j * 0.12]), 3, 33 - Math.abs(i) * 2.6 - j * 5, 4.6, 40 + k, 1.5); }
    for (const s of S2) for (let i = 0; i < 3; i++) straw([s * 16.6, 117 - i * 3, -3 - i * 5], nrm([s * 0.7, -0.8, -0.2 - 0.2 * i]), 4, 13, 5, 90 + i + s * 5);
    // the hat, its tip fallen over, a roll of cloth for a brim, a patch, a few straws that found a hole
    T.loft('c', [[0, 119, 0], [0.5, 137, -2], [3, 156, -5], [11, 171, -7], [23, 175, -4], [31, 167, 1]], knots([[0, 21], [0.22, 16.8], [0.5, 11], [0.72, 7], [0.9, 4], [1, 2.4]]), (t) => (t > 0.93 ? HATD : sh(HAT, 0.92 + 0.14 * Math.abs(Math.sin(t * 13)))), { sides: 24, step: 3, ends: [0.1, 1], up: Z, mod: (t, h) => 1 + 0.04 * Math.cos(h * 4 + t * 11) });
    T.hoop('c', [0, 121, 0], nrm([0.05, 1, 0.06]), 20.6, 4, HATD, 30, 9); straw([31, 167, 1], nrm([0.7, -0.7, 0.3]), 6, 9, 4, 120); straw([-9, 146, 9], nrm([-0.6, 0.5, 0.7]), 5, 10, 4, 130);
    T.at([8.4, 135.5, 14.4], nrm([0.86, 0, -0.5]), nrm([-0.12, 0.94, -0.3]), nrm([0.5, 0.3, 0.82]), () => { slab(T, 'c', [0, 0, 0], X, Y, rect(9, 8.4, 0.1), 1.3, 0xd9a441); for (let i = 0; i < 3; i++) for (const s of S2) T.bar('c', [s * 3.4, -2.6 + i * 2.6, 0.8], [s * 5.8, -2.3 + i * 2.6, 0.4], Z, 0.7, 0.5, 0x2a1f14); });
  });
  return g;
}
