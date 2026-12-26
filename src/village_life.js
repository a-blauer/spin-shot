// (NOTES 415) The life of Thimblewick: who keeps the stalls, who sits by the hearth and at the inn's tables, who is out for a
// walk, the children running round the square, hens, ducks on the brook, a cat asleep, the post snail on its round and
// butterflies over the flowers. Nothing here is used or fought; it only keeps itself busy and gets out of nobody's way.
// Everything is placed in the village's own frame from VSPOTS (map_village.js).
import * as THREE from 'three';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { shape, wob } from './propkit.js';
import { animateCharacter } from './character.js';
import { thin, lodGeo, lodPick } from './lod.js';
import { swings, cutBlight } from './props_yard.js';

const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
let LIT = null; const lit = () => LIT || (LIT = toonMaterial({ vcol: true, double: true }));
const put = (pair, parent, s = 1) => { const m = new THREE.Mesh(PRIM.GEOS[shapeId(pair[0], pair[1])], lit()); m.scale.setScalar(s); if (parent) parent.add(m); return m; };

// ---- one of the townsfolk drawn in as few pieces as it moves in. `nodes`: the parts that move on their own; everything else goes
// into the nearest of them as it stands, and what is finer than a dot at arm's length is left out for good
const STEPS = [[150, 1.05], [290, 1.9], [540, 3], [950, 5], [1700, 8]];
export function fuse(root, nodes) {
  root.updateMatrixWorld(true); const set = new Set(nodes), B = new Map(), M = new THREE.Matrix4(), I = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), gone = [];
  root.traverse((m) => { if (!m.isMesh || !m.userData.compact || !m.geometry.attributes.color) return; for (let p = m; p && p !== root.parent; p = p.parent) if (!p.visible) return; let n = m; while (n && !set.has(n)) n = n.parent; if (!n) return; if (!B.has(n)) B.set(n, new Map()); const Q = B.get(n); if (!Q.has(m.material)) Q.set(m.material, []); Q.get(m.material).push(m); });
  for (const [n, Q] of B) { I.copy(n.matrixWorld).invert(); for (const [mat, L] of Q) {
    let nv = 0, ni = 0; for (const m of L) { nv += m.geometry.attributes.position.count; ni += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), X = new Uint32Array(ni); let vo = 0, io = 0;
    for (const m of L) { M.multiplyMatrices(I, m.matrixWorld); nm.getNormalMatrix(M); const G = m.geometry, p = G.attributes.position, q = G.attributes.normal, c = G.attributes.color, x = G.index, full = G.userData.lod ? G.userData.lod[0][2] : x ? x.count : p.count, flip = M.determinant() < 0;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); const j = (vo + i) * 3; P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z; C[j] = c.getX(i); C[j + 1] = c.getY(i); C[j + 2] = c.getZ(i); }
      for (let i = 0; i + 2 < full; i += 3) { const a = x ? x.getX(i) : i, b = x ? x.getX(i + 1) : i + 1, d = x ? x.getX(i + 2) : i + 2; X[io++] = vo + a; X[io++] = vo + (flip ? d : b); X[io++] = vo + (flip ? b : d); } vo += p.count; gone.push(m); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(X.subarray(0, io), 1));
    // keep only the corners the thinned skin uses
    const T = io > 9000 ? thin(g, 0.55) : X.subarray(0, io), to = new Map(), p2 = [], n2 = [], c2 = [], x2 = []; for (const i of T) { let j = to.get(i); if (j === undefined) { j = to.size; to.set(i, j); p2.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); n2.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); c2.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]); } x2.push(j); }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n2, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c2, 3)); g.setIndex(x2); g.computeBoundingSphere();
    const o = new THREE.Mesh(g, mat); o.userData.compact = true; if (x2.length > 1500) { lodGeo(g, STEPS); o.onBeforeRender = lodPick; } n.add(o); } }
  for (const m of gone) { m.removeFromParent(); m.geometry.dispose(); }
  return root;
}

// ---- things in their hands and the animals, as shapes (X forward, Z up)
const mug = () => ['vlmug', shape((G) => { G.lathe([[7, 0], [8, 2], [7.4, 17], [8, 19], [0, 19]], (k) => (k === 0 || k === 2 ? 0xc8a24a : 0xa8713e), 10); G.tube([[7, 0, 15.6], [14.4, 0, 15.8], [17.6, 0, 13.4], [17.8, 0, 9.4], [17.2, 0, 5.6], [13.8, 0, 3.4], [7, 0, 3.6]], 2.1, 0xc8a24a, { S: 6 }); G.blob(0, 0, 20, 7.6, 7.6, 4.4, 0xfff6e2, { nu: 8, nv: 4 }); })];
const FEA = [[0xf4ead6, 0xd8c8a8], [0xb8683a, 0x7a3e20], [0x4a3a34, 0x2c2220]];
const henBody = (k) => ['vlhen|' + k, shape((G) => { const [a, b] = FEA[k]; G.blob(0, 0, 32, 26, 18, 18, (x, y, z) => (z < -0.4 ? b : a), { nu: 14, nv: 9, warp: (x, y, z, nx) => [x, y * (1 - 0.25 * Math.max(0, -nx)), z + 7 * nx * nx + (nx < 0 ? 5 * nx * nx : 0)] }); for (let i = 0; i < 5; i++) { const j = G.n; G.blob(-9, 0, 0, 14, 3.4, 6, i % 2 ? a : b, { nu: 7, nv: 4 }); G.place(j, { x: -20, y: (i - 2) * 3.4, z: 42, pitch: 48, yaw: (i - 2) * -9 }); } for (const s of [-1, 1]) G.blob(-3, s * 16, 33, 15, 5, 10, b, { nu: 9, nv: 6 }); for (const s of [-1, 1]) { G.tube([[0, s * 8, 18], [0, s * 8, 2]], 1.8, 0xe8a030, { S: 4 }); for (const y of [-4, 0, 4]) G.tube([[-1, s * 8, 1.6], [8, s * 8 + y, 1]], 1.4, 0xe8a030, { S: 3 }); } })];
const henHead = (k) => ['vlhenh|' + k, shape((G) => { const [a] = FEA[k]; G.tube([[-4, 0, -8], [4, 0, 6], [8, 0, 18]], (t) => 11 - 3.4 * t, a, { S: 9 }); G.blob(9, 0, 21, 9, 7.6, 8.4, a, { nu: 10, nv: 7 }); for (let i = 0; i < 3; i++) G.blob(5 + i * 4, 0, 30 - Math.abs(i - 1) * 1.4, 3, 2, 4, 0xd8342a, { nu: 6, nv: 4 }); G.lathe([[3.6, 0], [0, 8]], 0xf0a830, 6, [0, 0, 0]); { const j = G.n - 14; G.map(j, ([x, y, z]) => [16 + z, y, 20 + x * 0.7]); } G.blob(15, 0, 14, 2.4, 2, 3.6, 0xd8342a, { nu: 5, nv: 4 }); for (const s of [-1, 1]) G.blob(12.6, s * 6.2, 23, 1.7, 1.2, 1.7, 0x1a1410, { nu: 5, nv: 4 }); })];
const duck = (baby) => ['vlduck|' + baby, shape((G) => { const a = baby ? 0xf4d04a : 0x8a7560, b = baby ? 0xe8b83a : 0x6a5644, h = baby ? 0xf4d04a : 0x2f7a4a; G.blob(0, 0, 8, 24, 14, 12, (x, y, z) => (z > 0.3 ? b : a), { nu: 14, nv: 8, warp: (x, y, z, nx) => [x, y, z + (nx < -0.4 ? 8 * nx * nx : 0)] }); for (const s of [-1, 1]) G.blob(-3, s * 12, 12, 15, 4, 7.6, b, { nu: 9, nv: 5 }); G.tube([[15, 0, 10], [20, 0, 22], [22, 0, 30]], (t) => 6.6 - 1.4 * t, (t) => (t < 0.4 ? a : t < 0.52 && !baby ? 0xf4efe2 : h), { S: 9 }); G.blob(23, 0, 33, 8.4, 7.2, 7.4, h, { nu: 10, nv: 7 }); G.blob(33, 0, 31, 7, 4.6, 2, 0xe8a030, { nu: 8, nv: 4 }); for (const s of [-1, 1]) G.blob(27, s * 5.8, 35, 1.5, 1.1, 1.5, 0x1a1410, { nu: 5, nv: 4 }); })];
const cat = () => ['vlcat', shape((G) => { const a = 0xe08a3a, b = 0xb8622a, c = 0xf6e6cc; G.tube([[18, -14, 11], [2, -20, 14], [-18, -10, 15], [-22, 8, 14], [-8, 20, 13], [10, 18, 11]], (t) => 14.5 - 3 * Math.abs(t - 0.45) * 2, (t) => (Math.sin(t * 46) > 0.62 ? b : a), { S: 12, M: 26 }); G.blob(20, -2, 14, 12, 12, 10.4, a, { nu: 12, nv: 8 }); G.blob(29, -3, 11, 5, 6.4, 4.4, c, { nu: 8, nv: 5 }); G.blob(33.6, -3, 12.4, 1.4, 1.8, 1.2, 0xd87a7a, { nu: 5, nv: 3 }); for (const s of [-1, 1]) { G.lathe([[4.4, 0], [0, 9]], b, 5, [17, -2 + s * 7, 21]); G.tube([[29.4, -3 + s * 3, 15.4], [30, -3 + s * 5, 14.6], [28.6, -3 + s * 7, 15.4]], 0.6, 0x5a3018, { S: 3 }); } G.tube([[10, 18, 9], [24, 14, 6], [31, 5, 5]], (t) => 5.4 - 1.6 * t, (t) => (t > 0.75 ? c : Math.sin(t * 20) > 0.3 ? b : a), { S: 8 }); })];
const snailBody = () => ['vlsnailb', shape((G) => { const a = 0xd8b88a, b = 0xb8946a; G.tube([[-88, 0, 5], [-50, 0, 11], [0, 0, 15], [44, 0, 18], [66, 0, 34], [74, 0, 52]], (t) => (t < 0.12 ? 4 + t * 90 : t > 0.8 ? 15 : 17), (t, an) => (Math.sin(an) > 0.7 ? b : a), { S: 12, M: 26, flat: (t) => (t < 0.7 ? [0.8, 1.35] : [1, 1]) }); G.blob(78, 0, 56, 16, 14, 13, a, { nu: 12, nv: 8 }); for (const s of [-1, 1]) { G.tube([[80, s * 7, 64], [86, s * 11, 80], [90, s * 13, 92]], (t) => 3 - t, a, { S: 6 }); G.blob(91, s * 13, 95, 5, 5, 5, 0xf8f0e0, { nu: 8, nv: 5 }); G.blob(94.4, s * 13.6, 95.4, 2.4, 2.4, 2.6, 0x1a1410, { nu: 6, nv: 4 }); } G.tube([[90, -5, 51], [93, 0, 49.4], [90, 5, 51]], 0.8, 0x7a4a34, { S: 3 }); })];
const snailShell = () => ['vlsnails', shape((G) => { const c = [0xc8542e, 0xe8a04a, 0xd87a3a]; const pts = []; for (let i = 0; i <= 44; i++) { const t = i / 44, a = t * 13.2, r = 46 * (1 - t) ** 0.92; pts.push([-Math.cos(a) * r - 6, 0, 58 + Math.sin(a) * r * -1]); } G.tube(pts, (t) => 25 * (1 - t) ** 0.8 + 4, (t) => c[Math.floor(t * 21) % 3], { S: 14, M: 90, flat: () => [1, 1.18] });
  // the post: a strap over the shell, a bag of letters each side
  G.tube([[-6, -44, 46], [-6, -34, 92], [-6, 0, 108], [-6, 34, 92], [-6, 44, 46]], 3.4, 0x5a3a22, { S: 6, flat: () => [0.5, 2.2] }); for (const s of [-1, 1]) { G.blob(-6, s * 45, 40, 24, 11, 18, 0x9a6236, { e: 4, nu: 10, nv: 7 }); G.blob(-6, s * 48, 50, 25, 10, 9, 0x7a4a28, { e: 4, nu: 10, nv: 5 }); G.blob(-6, s * 57, 44, 3.4, 2, 3.4, 0xc8a24a, { nu: 6, nv: 4 }); for (let i = 0; i < 3; i++) { const j = G.n; G.box(0, 0, 0, 9, 0.7, 7, i % 2 ? 0xf6ead0 : 0xffffff); G.place(j, { x: -16 + i * 10, y: s * 43, z: 58, pitch: (i - 1) * 14 }); } } })];
const flutter = () => ['vlfly', shape((G) => { for (const s of [-1, 1]) { G.surf((u, v) => { const a = -0.5 + u * 1.5; return [Math.sin(a) * 11 * v, s * Math.cos(a) * 13 * v, 0]; }, 0, 1, 6, 0, 1, 1, (u, v) => (v > 0.8 ? 0x5a3018 : 0xffffff)); G.surf((u, v) => { const a = -1.5 + u * 0.95; return [Math.sin(a) * 9 * v, s * Math.cos(a) * 10 * v, 0]; }, 0, 1, 5, 0, 1, 1, 0xf6e0c0); } G.tube([[-7, 0, 0], [7, 0, 1]], 1.2, 0x3a2a1e, { S: 4 }); })];

// ---- where they walk, in the village's frame: rounds past the stalls and the doors, clear of what stands there
const ROUNDS = [
  [[-588, -325], [-525, 50], [-412, 269], [-269, 412], [-82, 675], [-82, 1125], [-88, 1562], [88, 1662], [112, 1312], [119, 875], [100, 675], [269, 412], [492, 62], [700, 44], [1025, 112], [700, 19], [488, -250], [138, -562], [-50, -975], [-138, -1250], [-112, -900], [-88, -675], [-269, -412], [-412, -269]],
  [[800, -600], [700, -412], [412, -269], [492, -25], [412, 269], [269, 412], [106, 700], [150, 1200], [219, 1544], [500, 1652], [675, 1681], [488, 1648], [188, 1538], [88, 1000], [-94, 700], [-269, 575], [-525, 562], [-712, 581], [-850, 812], [-712, 581], [-525, 562], [-281, 562], [-269, 412], [-412, 269], [-500, -25], [-412, -269], [-100, -525], [138, -500], [412, -269], [700, -412]],
];

export class VillageLife {
  constructor(vil, S, person, look) {
    this.v = vil; this.S = S; this.t = 0; this.all = []; this.sit = []; this.walk = []; this.kids = []; this.idle = []; this.root = new THREE.Group(); vil.g.scene.add(this.root); this.people(person, look); this.beasts(); this.yard();
  }
  w(x, y, z = 0) { return new THREE.Vector3(this.v.A.c[0] + x, z, this.v.A.c[1] + y); }
  people(person, look) {
    const S = this.S, face = (x0, y0, x1, y1) => Math.atan2(-(x1 - x0), -(y1 - y0)), T = (x, y, yaw, u, v) => { const a = (yaw * Math.PI) / 180; return [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v]; };
    const add = (at, yaw, L, o = {}) => { const p = person('folk', [at[0], at[1], yaw], look(L), '', o); p.life = o; this.all.push(p); return p; };
    // behind the stalls
    const [s1, s2, bk] = S.stalls; { const a = T(...s1, -92, 10), f = T(...s1, 100, 0); add(a, face(...a, ...f), { hat: 'stocking', hatcol: 'forest', outfit: 'gardener', beard: 'short', haircol: 'ginger', tone: 't3', nose: 'potato', blush: 'rosy' }); }
    { const a = T(...s2, -92, -10), f = T(...s2, 100, 0); add(a, face(...a, ...f), { hat: 'gnome', hatcol: 'mustard', outfit: 'apron', beard: 'none', stache: 'walrus', haircol: 'dkbrown', tone: 't6', nose: 'bulb' }); }
    { const a = T(...bk, -92, 0), f = T(...bk, 100, 0); add(a, face(...a, ...f), { hat: 'chef', outfit: 'apron', body: 'f', beard: 'none', stache: 'none', hair: 'long', haircol: 'auburn', tone: 't1', nose: 'button', blush: 'rosy' }); }
    // by the hearth, on the logs: one with a mug, one nodding, one telling a tale
    const log = (d, off, L, o) => { const a = (d * Math.PI) / 180, x = Math.cos(a) * 262 - Math.sin(a) * off, y = Math.sin(a) * 262 + Math.cos(a) * off; add([x, y], face(x, y, 0, 0), L, { sit: 1, ...o }); };
    log(45, 34, { hat: 'gnome', hatcol: 'red', outfit: 'farmhand', beard: 'long', haircol: 'snow', tone: 't2', nose: 'bulb' }, { mug: 1 }); log(135, -30, { hat: 'stocking', hatcol: 'teal', outfit: 'aran', beard: 'round', haircol: 'ginger', tone: 't5', nose: 'potato' }, { tale: 1 }); log(135, 42, { hat: 'gnome', hatcol: 'pink', outfit: 'knit', body: 'f', beard: 'none', stache: 'none', hair: 'long', haircol: 'blonde', tone: 't1', nose: 'button' }, {});
    // at the inn's tables
    { const [ix, iy, iw] = S.inn, seat = (u, v, k, i, L, o) => { const t = T(ix, iy, iw, u, v), a = (((iw + k * 50) * Math.PI) / 180) + (i / 3) * TAU + 0.5 + (k % 4), x = t[0] + Math.cos(a) * 124, y = t[1] + Math.sin(a) * 124; add([x, y], face(x, y, ...t), L, { sit: 1, h: 50, ...o }); };
      seat(455, -190, 1, 0, { hat: 'tricorn', outfit: 'mariner', beard: 'forked', haircol: 'black', tone: 't9', nose: 'hook' }, { mug: 1 }); seat(352, -321, 3, 1, { hat: 'flatcap', outfit: 'miner', beard: 'curly', haircol: 'brown', tone: 't4', nose: 'potato' }, { mug: 1 }); }
    // out for a walk
    ROUNDS.forEach((R, i) => { const p = add(R[0], 0, [{ hat: 'gnome', hatcol: 'forest', outfit: 'patchwork', beard: 'wizard', haircol: 'grey', tone: 't3', nose: 'long', back: 'pack' }, { hat: 'acorn', outfit: 'woodsman', beard: 'braid', haircol: 'auburn', tone: 't10', nose: 'bulb' }][i], { walk: R }); p.pos = R[0].slice(); p.i = 1; p.rest = 0; p.v = 0; });
    // the children: round and round the square, one after the other
    for (let i = 0; i < 2; i++) { const p = add([488, 0], 0, [{ hat: 'gnome', hatcol: 'sky', outfit: 'knit', body: 'f', beard: 'none', stache: 'none', haircol: 'ginger', tone: 't1', nose: 'button', blush: 'rosy' }, { hat: 'mushroom', outfit: 'quilted', body: 'f', beard: 'none', stache: 'none', hair: 'long', haircol: 'black', tone: 't9', nose: 'button', blush: 'rosy' }][i], { kid: 1, scale: 0.62 }); p.a = i * 0.42; p.off = 0; p.v = 0; }
    for (const p of this.all) { if (p.life.scale) p.root.scale.setScalar(p.life.scale); }
  }
  // called by village.js once a gnome is dressed and before its pieces are drawn together: how it holds itself, and what moves
  static pose(root, o) {
    const R = root.userData.rig; for (const k of ['L', 'R']) { if (o.mug && k === 'R') continue; const h = R['hand' + k], m = h && h.children.find((c) => c.isMesh && c.userData.compact && c.geometry.attributes.color); if (!m) continue; const c = m.geometry.attributes.color, n = c.count >> 1, g = new THREE.SphereGeometry(5.4, 12, 8), q = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < q.length; i += 3) { q[i] = c.getX(n); q[i + 1] = c.getY(n); q[i + 2] = c.getZ(n); } g.setAttribute('color', new THREE.BufferAttribute(q, 3)); const b = new THREE.Mesh(g, m.material); b.userData.compact = true; b.position.set(k === 'L' ? 5 : -5, -6.2, 0); b.scale.set(1, 1, 1.5); h.add(b); }   // a hand with nothing in it is a closed fist
    animateCharacter(root, 1, 0, { preview: true, rest: true });
    if (o.walk || o.kid) return fuse(root, [root, R.body, R.head, R.armL, R.armR, R.legL, R.legR]);
    if (o.sit) { for (const [L, s] of [[R.legL, -1], [R.legR, 1]]) { L.rotation.x = -1.28; L.rotation.y = s * -0.16; } R.armL.rotation.x = -0.75; R.armL.rotation.z = -0.12; R.armR.rotation.x = o.mug ? -1.1 : -0.75; R.armR.rotation.z = o.mug ? -0.18 : 0.12; }
    if (o.mug && R.handR) {   // (NOTES 416) held by its handle: the upright of the handle lies in the closed fist, the mug stands in front of the fingers
      const m = put(mug(), R.handR, 1.15), up = new THREE.Vector3(0, Math.cos(1.1), Math.sin(1.1)), away = new THREE.Vector3(-0.62, 0, 0).addScaledVector(new THREE.Vector3(0, -Math.sin(1.1), Math.cos(1.1)), 0.78).normalize(), X = away.clone().negate(), Z = X.clone().cross(up);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, up, Z)); m.position.set(-5, -6.2, 0).addScaledVector(X, -17.8 * 1.15).addScaledVector(up, -9.6 * 1.15); m.userData.keep = true; }
    return fuse(root, o.tale ? [root, R.body, R.head, R.armL, R.armR] : o.mug ? [root, R.body, R.head, R.armR] : [root, R.body, R.head]);
  }
  beasts() {
    const S = this.S, B = (this.B = { hens: [], ducks: [], fly: [] }), G = () => { const g = new THREE.Group(); this.root.add(g); return g; };
    // hens: three about home's garden path and the well, two by the burrow
    for (const [x, y, k] of [[-375, 1262, 0], [-525, 1362, 1], [-312, 1400, 2], [-525, -3200, 1], [-412, -3100, 0]]) { const g = G(), b = put(henBody(k), g), h = new THREE.Group(); h.position.set(20, 40, 0); g.add(h); put(henHead(k), h); B.hens.push({ g, b, h, home: [x, y], at: [x, y], to: [x, y], yaw: Math.random() * TAU, t: Math.random() * 3, st: 0 }); }
    // ducks on the brook: up under the bridge and back, the little ones in a line behind
    for (let i = 0; i < 4; i++) { const g = G(); put(duck(i ? 1 : 0), g, i ? 0.62 : 1.05); B.ducks.push({ g, i }); }
    // the cat, asleep on the bench by the shop side of the square; it breathes
    { const a = (138 * Math.PI) / 180, g = G(); g.position.copy(this.w(Math.cos(a) * 594 + 38, Math.sin(a) * 594 + 42, 48)); g.rotation.y = 2.2; B.cat = put(cat(), g, 1.05); }
    // the post snail, on its way between the letter boxes
    { const g = G(); B.snail = { g, b: put(snailBody(), g), s: put(snailShell(), g), k: 0, d: 1 }; }
    // butterflies, all in one draw
    const n = 9, m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(...flutter())], lit(), n); m.frustumCulled = false; this.root.add(m); B.wings = m; const spots = [[-525, 1475], [625, 2237], [-375, -1075], [412, -1087], [-537, -3375], [1437, 1375], [-675, 1875], [1062, -225], [-1250, 1125]], col = [0xff9a4a, 0xf6d04a, 0x9ad0ff, 0xffffff, 0xf08aa8]; for (let i = 0; i < n; i++) { m.setColorAt(i, new THREE.Color(col[i % 5])); B.fly.push({ at: spots[i], s: Math.random() * 60, r: rnd(60, 130) }); }
  }
  // (NOTES 491) the Training Yard: the three targets on the knight's lance, the toadstool on its rail. Walk into a target and it swings away
  yard() {
    const Y = this.S.yard, D = Math.PI / 180; if (!Y) return; const g = () => { const q = new THREE.Group(); this.root.add(q); return q; };
    this.Y = { sw: Y.swings.map(([x, y, z, yaw, k], i) => { const q = g(), m = put(swings[k](), q); q.position.copy(this.w(x, y, z)); q.rotation.order = 'YXZ'; q.rotation.y = -yaw * D; return { q, m, x, y, z, c: Math.cos(yaw * D), s: Math.sin(yaw * D), a: 0.16 * (i % 2 ? -1 : 1), v: 0, t: i * 1.7 }; }), tick: 0 };
    const [x, y, z, yaw, run] = Y.rail, q = g(), m = put(cutBlight(), q); q.position.copy(this.w(x, y, z)); q.rotation.y = -yaw * D; this.Y.rail = { q, m, run: run - 60, x, y, p: 0, v: 1, up: 0 }; for (const o of [m, ...this.Y.sw.map((S) => S.m)]) if (o.geometry.userData.lod) o.onBeforeRender = lodPick;
  }
  yardTick(dt, px, py, pz) {
    const Y = this.Y; if (!Y) return; const cx = Y.rail.x - 400, near = Math.hypot(px - cx, py - Y.rail.y) < 3200; if (!near) return; dt = Math.min(dt, 0.05);
    for (const S of Y.sw) { const sn = Math.sin(S.a), bx = S.x + S.c * 170 * sn, by = S.y + S.s * 170 * sn, d = Math.hypot(px - bx, py - by); let f = -5.6 * sn - 0.22 * S.v; if (d < 78 && pz < 330) { const side = (bx - px) * S.c + (by - py) * S.s; f += (side >= 0 ? 1 : -1) * 16 * (1 - d / 78); }
      S.t += dt; if (Math.abs(S.v) < 0.1 && Math.abs(S.a) < 0.05) f += 0.5 * Math.sin(S.t * 2.36); S.v += f * dt; S.a = Math.max(-1.1, Math.min(1.1, S.a + S.v * dt)); S.q.rotation.z = S.a; S.m.rotation.y = 0.22 * Math.sin(S.t * 0.8) + S.a * 0.4; }
    // the toadstool: along the rail and back, ducking now and then
    const R = Y.rail; R.t = (R.t || 0) + dt; R.p += R.v * 92 * dt; if (Math.abs(R.p) > R.run) { R.p = Math.sign(R.p) * R.run; R.v = -R.v; } const duck = Math.sin(R.t * 0.83) > 0.72 ? 1 : 0; R.up += (duck - R.up) * Math.min(1, dt * 9); R.m.position.set(-6, -150 * R.up, R.p); R.m.rotation.x = 0.05 * Math.sin(R.t * 9) * (1 - R.up) - 0.06 * R.v;
  }
  show(on) { this.root.visible = on; }
  // ---- every frame
  tick(dt) {
    this.t += dt; const t = this.t, P = this.v.g.player.pos, px = P.x - this.v.A.c[0], py = P.z - this.v.A.c[1]; this.yardTick(dt, px, py, P.y); const set = (p, x, y) => { p.at = this.v.w(x, y); p.root.position.x = p.at[0]; p.root.position.z = p.at[1]; };
    const turn = (p, want, k) => { const d = ((want - p.yaw + Math.PI * 9) % TAU) - Math.PI; p.yaw += d * Math.min(1, dt * k); p.root.rotation.y = p.yaw + Math.PI; };
    for (const p of this.all) { const o = p.life; p.t += dt;
      if (o.walk) { const R = o.walk, n = R[p.i], d = Math.hypot(n[0] - p.pos[0], n[1] - p.pos[1]), near = Math.hypot(px - p.pos[0], py - p.pos[1]); p.rest -= dt; const stop = p.rest > 0 || near < 150; p.v += ((stop ? 0 : 128) - p.v) * Math.min(1, dt * 5);
        if (p.v > 2) { p.pos[0] += ((n[0] - p.pos[0]) / Math.max(1, d)) * p.v * dt; p.pos[1] += ((n[1] - p.pos[1]) / Math.max(1, d)) * p.v * dt; } if (d < 14 + p.v * dt) { p.i = (p.i + 1) % R.length; if (Math.random() < 0.22) p.rest = rnd(2, 6); }
        turn(p, near < 260 && stop ? Math.atan2(-(px - p.pos[0]), -(py - p.pos[1])) : stop ? p.yaw : Math.atan2(-(n[0] - p.pos[0]), -(n[1] - p.pos[1])), 4); set(p, ...p.pos); animateCharacter(p.root, p.t, p.v * 1.9, { preview: true, rest: true }); continue; }
      if (o.kid) { const first = p === this.all.find((q) => q.life.kid), run = Math.sin(t * 0.21) > -0.55, sp = run ? 270 + (first ? 26 : 34) * Math.sin(t * 0.9) : 0; p.v += (sp - p.v) * Math.min(1, dt * 3); p.a += (p.v * dt) / 494; const r = 494 + 16 * Math.sin(p.a * 3 + (first ? 0 : 1)), x = Math.cos(p.a) * r, y = Math.sin(p.a) * r; const near = Math.hypot(px - x, py - y); if (near < 110) p.v *= Math.max(0, 1 - dt * 8);
        turn(p, p.v > 20 ? Math.atan2(Math.sin(p.a), -Math.cos(p.a)) : Math.atan2(x, y), 8); set(p, x, y); p.root.position.y = p.v < 20 && !run ? Math.abs(Math.sin(t * 5 + (first ? 0 : 1.4))) * 14 : 0; animateCharacter(p.root, p.t, p.v * 1.5, { preview: true, rest: true }); continue; }
      const R = p.root.userData.rig, s = p.t; if (!R) continue;   // sitting, or keeping a stall: breathing, looking about, a drink, a story with the hands
      if (o.sit) { R.body.rotation.x = 0.06 + Math.sin(s * 1.7) * 0.012; R.head.rotation.y = 0.4 * Math.sin(s * 0.33) * Math.sin(s * 0.91 + 1); if (o.mug) { const c = (s % 9) / 9, up = c < 0.24 ? Math.sin((c / 0.24) * Math.PI) : 0; R.armR.rotation.x = -1.1 - 0.58 * up; R.armR.rotation.z = -0.18 - 0.1 * up; R.head.rotation.y *= 1 - up; R.head.rotation.x = -0.2 * up; } if (o.tale) { R.armL.rotation.x = -0.95 + 0.4 * Math.sin(s * 2.3); R.armR.rotation.x = -1 + 0.45 * Math.sin(s * 1.9 + 1); R.armL.rotation.z = -0.35 - 0.2 * Math.sin(s * 1.3); R.armR.rotation.z = 0.35 + 0.2 * Math.sin(s * 1.6); R.head.rotation.x = 0.06 * Math.sin(s * 2.3); } } }
    const B = this.B;
    for (const H of B.hens) { H.t -= dt; const d = Math.hypot(H.to[0] - H.at[0], H.to[1] - H.at[1]), near = Math.hypot(px - H.at[0], py - H.at[1]); if (near < 170 && H.st !== 2) { H.st = 2; const a = Math.atan2(H.at[1] - py, H.at[0] - px) + rnd(-0.5, 0.5); H.to = [H.at[0] + Math.cos(a) * 160, H.at[1] + Math.sin(a) * 160]; H.t = 1.4; }
      else if (H.t < 0) { if (H.st) { H.st = 0; H.t = rnd(1.5, 4); } else { H.st = 1; const a = Math.random() * TAU, r = rnd(20, 110); H.to = [H.home[0] + Math.cos(a) * r, H.home[1] + Math.sin(a) * r]; H.t = 5; } }
      const go = H.st && d > 6, v = H.st === 2 ? 190 : 46; if (go) { H.at[0] += ((H.to[0] - H.at[0]) / d) * v * dt; H.at[1] += ((H.to[1] - H.at[1]) / d) * v * dt; const w = Math.atan2(H.to[1] - H.at[1], H.to[0] - H.at[0]), e = ((w - H.yaw + Math.PI * 9) % TAU) - Math.PI; H.yaw += e * Math.min(1, dt * 7); } else if (H.st) H.t = Math.min(H.t, 0);
      const f = go ? (H.st === 2 ? 22 : 11) : 0, peck = go ? 0 : Math.max(0, Math.sin(t * 5.2 + H.home[0])) * (Math.sin(t * 0.9 + H.home[1]) > -0.2 ? 1 : 0); H.g.position.copy(this.w(H.at[0], H.at[1], f ? Math.abs(Math.sin(t * f)) * 4 : 0)); H.g.rotation.set(0, -H.yaw, f ? Math.sin(t * f) * 0.09 : 0); H.h.rotation.z = -1.5 * peck; H.h.position.x = 20 + (f ? Math.sin(t * f * 2) * 4 : 0); }
    { const L = 950, u = (t * 38) % (L * 4), X = (k) => { const q = ((k % (L * 4)) + L * 4) % (L * 4); return q < L * 2 ? [q - L, 1] : [L * 3 - q, -1]; }; for (const D of B.ducks) { const [x, s] = X(u - D.i * (D.i ? 34 : 0) - (D.i ? 26 : 0)), k = Math.min(1, Math.max(0, (Math.abs(x) - 230) / 260)), y = this.S.streamY(x) * k + this.S.streamY(0) * (1 - k) + s * 60 * k; D.g.position.copy(this.w(x, y, 3 + Math.sin(t * 2.2 + D.i) * 1.4)); const y2 = this.S.streamY(x + 12 * s) * k + this.S.streamY(0) * (1 - k) + s * 60 * k; D.g.rotation.set(0, -Math.atan2(y2 - y, 12 * s), Math.sin(t * 2.2 + D.i + 1) * 0.05); } }
    B.cat.scale.set(1.05, 1.05 * (1 + 0.035 * Math.sin(t * 1.5)), 1.05);
    { const S2 = B.snail, A = [-312, 1662], C = [-312, 862]; S2.k += (dt * 13 * S2.d) / 800; if (S2.k > 1 || S2.k < 0) { S2.d *= -1; S2.k = Math.min(1, Math.max(0, S2.k)); } const x = A[0] + (C[0] - A[0]) * S2.k + 26 * Math.sin(S2.k * 9), y = A[1] + (C[1] - A[1]) * S2.k, w = Math.atan2((C[1] - A[1]) * S2.d, 26 * 9 * Math.cos(S2.k * 9) * S2.d), q = Math.sin(t * 2.4), e = ((w - (S2.yaw ?? w) + Math.PI * 9) % TAU) - Math.PI; S2.yaw = (S2.yaw ?? w) + e * Math.min(1, dt * 0.8); S2.g.position.copy(this.w(x, y, 0)); S2.g.rotation.y = -S2.yaw; S2.b.scale.set(1 + 0.05 * q, 1 - 0.03 * q, 1); S2.s.position.set(q * 2, 0, 0); S2.s.rotation.z = q * 0.03; }
    { const M = this.M4 || (this.M4 = new THREE.Matrix4()), O = this.O || (this.O = new THREE.Object3D()); B.fly.forEach((F, i) => { const s = t * 0.7 + F.s, x = F.at[0] + Math.cos(s) * F.r + Math.sin(s * 2.3) * 40, y = F.at[1] + Math.sin(s * 1.3) * F.r, fl = Math.abs(Math.sin(t * 13 + i * 2)); O.position.copy(this.w(x, y, 74 + 34 * Math.sin(s * 1.9) + 8 * fl)); O.rotation.set(0, -Math.atan2(Math.cos(s * 1.3) * 1.3, -Math.sin(s)), 0); O.scale.set(1, 1, 0.25 + 0.75 * fl); O.updateMatrix(); B.wings.setMatrixAt(i, O.matrix); }); B.wings.instanceMatrix.needsUpdate = true; void M; }
  }
}
void wob;
