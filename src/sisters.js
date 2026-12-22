// The Graft Sisters (NOTES 379): the last Behemoth. Two tall dancers on a round floor between a rose garden and a dead one, Bloom in
// petals and Wither in ash, joined by a thread. They fight together and they are both there to be hurt, all the time.
//   - Bloom drives thorns along the ground and throws blossoms; Wither cuts with a sweep of ash and sends walls of it with one gap in
//     them; both leap. Between them they stretch the thread and turn, and you jump it. After a big move a Sister is spent for a
//     moment, her heart gold: that is when she takes the most.
//   - Bring one down and she does not die: her sister takes up the thread to raise her. Shoot the gold knot in it before the clock
//     runs out, and she is gone; the one that is left has both their dances, and nothing to lose.
// beh.js has what the four Behemoths share.
import * as THREE from 'three';
import { DATA } from './data.js';
import { wob } from './propkit.js';
import { geoMesh as mesh } from './raid.js';
import { toonMaterial } from './render.js';
import { Fight, Sac, softGlow, glowMat, V3, TAU, clamp, rnd, ss, eout, ein, seg, lerp, YEL } from './beh.js';
import { loadRig, Rigged } from './rigged.js';

// the layout (x east, y north, z up)
export const GRV = { hx: 4300, hy: 3300, floor: 2600, tall: 1000 };

// ---------------------------------------------------------------- the models (origin at the ground, facing +y, z up; about 1700 tall)
const ROSE = 0xb02a3c, ROSE2 = 0x7c1a2c, ROSEL = 0xd8566a, FLESH = 0xe8c4b8, LEAF = 0x2f5a34, LEAF2 = 0x1f3f26, VINE = 0x3a4a26, THORNC = 0xe8dcc0, VEIL = 0xf2d8dc;
const ASHC = 0xb9b6b0, ASH2 = 0x8a8882, ASHD = 0x4a4844, BONE = 0xe6e2d8, TWIG = 0x3a322c, EMBER = 0xff8a3a, LACE = 0xd8d6d0;
const petal = (G, x, y, z, w, h, yaw, pitch, c, c2) => { const b = G.n; G.surf((u, v) => { const s = Math.sin(v * Math.PI); return [(u - 0.5) * w * (0.35 + 0.65 * s), -Math.sin(v * 1.9) * h * 0.22 + (u - 0.5) * (u - 0.5) * w * 0.5, v * h]; }, 0, 1, 6, 0, 1, 6, (u, v) => (v > 0.75 ? c2 : c)); G.place(b, { x, y, z, yaw, pitch }); };
// Sister Bloom: a gown of rose petals in tiers over a stem of twisted vine, a bodice of pale flesh laced with vine, roses at
// her shoulders and hip, a long neck, a smooth veiled face under one great rose
function bloomMesh() {
  return mesh((G) => {
    for (let t = 0; t < 4; t++) { const n = 12 - t * 2, r = 520 - t * 105, z = 60 + t * 190; for (let k = 0; k < n; k++) { const a = (k / n) * TAU + t * 0.3; petal(G, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, z, 300 - t * 30, 420 - t * 40, (a * 180) / Math.PI - 90, 0, k % 2 ? ROSE : ROSE2, ROSEL); G.map(G.n - 49, ([x, y, zz]) => { const d = (zz - z) / 400; return [x + Math.cos(a) * d * -r * 0.5 + Math.cos(a) * r * 0.5 * (1 - d), y + Math.sin(a) * d * -r * 0.5 + Math.sin(a) * r * 0.5 * (1 - d), 2 * z + 400 - zz - (t ? 0 : 20)]; }); } }   // petals hang from each tier, flaring out toward the hem
    for (let s = 0; s < 3; s++) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, a = s * TAU / 3 + t * 4; pts.push([Math.cos(a) * (90 - t * 30), Math.sin(a) * (90 - t * 30), 40 + t * 820]); } G.tube(pts, (t) => 66 - t * 20, (t) => (((t * 13) | 0) % 3 ? VINE : LEAF2), { S: 8, M: 30 }); }   // the stem under the gown
    G.blob(0, 0, 1010, 190, 140, 230, (nx, ny, nz) => (Math.abs(Math.sin(Math.atan2(ny, nx) * 4 + nz * 5)) < 0.14 ? VINE : FLESH), { e: 2.3, nu: 22, nv: 14, warp: (x, y, z) => [x * (1 - 0.25 * Math.max(0, -z / 230)), y, z] });   // the bodice
    G.blob(0, 30, 880, 150, 110, 90, ROSE2, { e: 2.2, nu: 16, nv: 8 });
    for (const e of [-1, 1]) { for (let k = 0; k < 9; k++) { const a = k * 2.399, r = 30 + k * 11; petal(G, e * 235 + Math.cos(a) * r, Math.sin(a) * r, 1180 + k * 3, 120, 130, (a * 180) / Math.PI - 90, 0, k % 2 ? ROSE : ROSEL, ROSEL); } G.blob(e * 235, 0, 1170, 110, 110, 70, LEAF, { e: 2, nu: 12, nv: 6 }); }   // a rose on each shoulder
    for (let k = 0; k < 7; k++) { const a = k * 2.399, r = 20 + k * 9; petal(G, 190 + Math.cos(a) * r, 120 + Math.sin(a) * r, 860 + k * 3, 90, 100, (a * 180) / Math.PI - 90, 0, k % 2 ? ROSE : ROSEL, ROSEL); }
    G.tube([[0, 0, 1220], [0, 16, 1330], [0, 24, 1400]], (t) => 56 - t * 14, FLESH, { S: 10, M: 8 });   // the neck
    G.blob(0, 40, 1500, 118, 128, 150, FLESH, { e: 2.2, nu: 22, nv: 14, warp: (x, y, z) => [x * (1 - 0.28 * Math.max(0, -z / 150)), y, z] });   // the face
    // her face: closed eyes with dark lashes under a soft brow, a nose, a blush on each cheek, rose lips, a chin; a crown of thorns round her brow
    for (const e of [-1, 1]) { G.blob(e * 46, 150, 1520, 30, 14, 13, 0xd0a096, { e: 2.2, nu: 10, nv: 6 }); G.tube([[e * 18, 160, 1514], [e * 46, 167, 1507], [e * 78, 152, 1516]], 5, 0x3a1420, { S: 5, M: 8 }); G.tube([[e * 14, 163, 1548], [e * 48, 166, 1556], [e * 86, 146, 1546]], 7, 0xc49488, { S: 5, M: 8 }); G.blob(e * 70, 132, 1466, 30, 22, 22, 0xe8a09c, { e: 2, nu: 10, nv: 6 }); }
    G.tube([[0, 166, 1540], [0, 178, 1500], [0, 186, 1474]], (t) => 9 + t * 7, FLESH, { S: 6, M: 8 }); G.blob(0, 182, 1470, 17, 12, 10, 0xdcb0a4, { e: 2, nu: 8, nv: 6 });
    G.blob(0, 166, 1438, 26, 10, 8, ROSE, { e: 2, nu: 10, nv: 4 }); G.blob(0, 163, 1426, 20, 10, 8, ROSE2, { e: 2, nu: 10, nv: 4 }); G.blob(0, 126, 1388, 30, 26, 22, FLESH, { e: 2, nu: 10, nv: 6 });
    { const ring = []; for (let k = 0; k <= 16; k++) { const a = (k / 16) * TAU; ring.push([Math.cos(a) * 120, 40 + Math.sin(a) * 130, 1590 + Math.sin(a * 3) * 8]); } G.tube(ring, 12, VINE, { S: 6, M: 34 });
      for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU + 0.2, c = Math.cos(a), sn = Math.sin(a); G.tube([[c * 120, 40 + sn * 130, 1590], [c * (170 + (k % 2) * 30), 40 + sn * (184 + (k % 2) * 30), 1620 + (k % 3) * 22]], (t) => 11 - t * 10, THORNC, { S: 5, M: 4 }); } }
    for (let k = 0; k < 16; k++) { const a = k * 2.399, r = 16 + k * 10; petal(G, Math.cos(a) * r, -20 + Math.sin(a) * r, 1610 + k * 2.5, 150, 170, (a * 180) / Math.PI - 90, 0, k % 2 ? ROSE : ROSE2, ROSEL); }   // the great rose she wears
    G.surf((u, v) => { const a = (u - 0.5) * 3.6 - Math.PI / 2, r = 150 + v * 150; return [Math.cos(a) * r, 20 + Math.sin(a) * r * 0.9, 1640 - v * (520 + wob(u * 14) * 90)]; }, 0, 1, 26, 0, 1, 8, (u, v) => (Math.sin(u * 60) > 0.75 || v > 0.92 ? ROSEL : VEIL));   // the veil, down her back and sides
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; G.tube([[Math.cos(a) * 260, Math.sin(a) * 260, 30], [Math.cos(a) * 420, Math.sin(a) * 420, 12], [Math.cos(a + 0.4) * 620, Math.sin(a + 0.4) * 620, 6]], (t) => 30 - t * 20, VINE, { S: 6, M: 8 }); }   // roots out over the dais
  });
}
// Sister Wither: tiers of ash-grey bracket fungus for a gown, torn strips at the hem, a thin body of dry wood, a collar of
// lace shelves, a long neck, a hollow-eyed pale face under a veil of cobweb and a crown of dead branches
function witherMesh() {
  return mesh((G) => {
    const shelf = (nx, ny, nz) => (nz > 0.3 ? (wob(nx * 9, ny * 9) > 0.4 ? LACE : ASHC) : nz > -0.2 ? ASH2 : ASHD);
    for (let t = 0; t < 6; t++) { const r = 540 - t * 78, z = 90 + t * 150; G.lathe([[r * 0.6, z + 120], [r, z + 40], [r * 1.04, z], [r * 0.9, z - 26], [r * 0.5, z - 10]], (k) => (k === 0 ? ASHC : k === 1 ? LACE : ASH2), 30); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + t; G.blob(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, z + 10, 90, 70, 22, shelf, { e: 2.2, nu: 10, nv: 6 }); } }
    for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU, L = 90 + ((k * 61) % 120); G.surf((u, v) => [Math.cos(a) * 545 + (u - 0.5) * 70 * -Math.sin(a), Math.sin(a) * 545 + (u - 0.5) * 70 * Math.cos(a), 70 - v * L], 0, 1, 2, 0, 1, 3, (u, v) => (v > 0.6 ? ASHD : ASH2)); }   // torn strips at the hem
    G.blob(0, 0, 1040, 150, 110, 240, (nx, ny, nz) => (Math.abs(Math.sin(nz * 14)) < 0.18 ? ASHD : TWIG), { e: 2.4, nu: 20, nv: 16, warp: (x, y, z) => [x * (1 - 0.3 * Math.max(0, -z / 240)), y, z] });   // the body, ribbed like dry wood
    for (let k = 0; k < 5; k++) G.tube([[-130, 40, 930 + k * 50], [0, 122, 915 + k * 50], [130, 40, 930 + k * 50]], 10, BONE, { S: 5, M: 6 });
    for (let t = 0; t < 3; t++) for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + t * 0.3; G.blob(Math.cos(a) * (210 - t * 40), Math.sin(a) * (170 - t * 34), 1200 + t * 36, 80 - t * 12, 60 - t * 8, 14, shelf, { e: 2.2, nu: 10, nv: 6 }); }   // the collar
    G.tube([[0, 0, 1240], [0, 14, 1350], [0, 22, 1420]], (t) => 44 - t * 12, BONE, { S: 10, M: 8 });
    G.blob(0, 40, 1516, 110, 122, 150, BONE, { e: 2.2, nu: 22, nv: 14, warp: (x, y, z) => [x * (1 - 0.34 * Math.max(0, -z / 150)), y, z] });
    for (const e of [-1, 1]) { G.blob(e * 46, 138, 1532, 34, 20, 30, 0x0c0a0c, { e: 2.2, nu: 10, nv: 6 }); G.blob(e * 70, 120, 1470, 24, 20, 50, ASH2, { e: 2.2, nu: 8, nv: 6 }); } G.blob(0, 150, 1462, 12, 10, 22, 0x0c0a0c, { e: 2, nu: 6, nv: 4 }); G.blob(0, 140, 1408, 46, 12, 16, 0x0c0a0c, { e: 2, nu: 8, nv: 4 });
    // her face is a skull: brow ridges, cheekbones, a row of teeth in the dark of the mouth, a jaw, a crack down the forehead
    for (const e of [-1, 1]) { G.tube([[e * 96, 116, 1566], [e * 48, 152, 1580], [0, 156, 1564]], 13, BONE, { S: 6, M: 10 }); G.tube([[e * 104, 84, 1492], [e * 86, 132, 1484], [e * 50, 150, 1476]], 12, BONE, { S: 6, M: 10 }); G.tube([[e * 96, 70, 1440], [e * 70, 110, 1392], [0, 138, 1378]], 13, BONE, { S: 6, M: 10 }); }
    for (let k = -3; k <= 3; k++) { G.blob(k * 12, 150 - Math.abs(k) * 2, 1418, 5, 5, 9, 0xf2eee2, { e: 2.4, nu: 6, nv: 4 }); G.blob(k * 12, 148 - Math.abs(k) * 2, 1398, 5, 5, 8, 0xf2eee2, { e: 2.4, nu: 6, nv: 4 }); }
    G.tube([[10, 160, 1640], [-6, 166, 1610], [12, 164, 1588], [2, 160, 1568]], 3.5, 0x0c0a0c, { S: 4, M: 8 });
    for (let k = 0; k < 9; k++) { const a = -0.5 + (k / 8) * (Math.PI + 1), c = Math.cos(a), s = Math.sin(a), L = 240 + ((k * 97) % 220), bx = c * 96, bz = 1640; G.tube([[bx, -10, bz], [bx * 1.5, -30 + s * 30, bz + L * 0.55], [bx * 1.5 + c * 60, -20 + s * 60, bz + L]], (t) => 20 - t * 14, TWIG, { S: 6, M: 8 }); G.tube([[bx * 1.5, -30 + s * 30, bz + L * 0.55], [bx * 2.3, -60, bz + L * 0.8]], (t) => 11 - t * 7, TWIG, { S: 5, M: 4 }); }   // the crown of dead branches
    G.surf((u, v) => { const a = (u - 0.5) * 3.8 - Math.PI / 2, r = 140 + v * 190; return [Math.cos(a) * r, 16 + Math.sin(a) * r * 0.9, 1660 - v * (640 + wob(u * 17) * 160)]; }, 0, 1, 28, 0, 1, 9, (u, v) => (wob(u * 40, v * 9) > 0.45 ? ASHD : Math.sin(u * 70) > 0.6 ? ASH2 : LACE));   // cobweb veil
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; G.tube([[Math.cos(a) * 300, Math.sin(a) * 300, 24], [Math.cos(a) * 470, Math.sin(a) * 470, 10], [Math.cos(a - 0.4) * 640, Math.sin(a - 0.4) * 640, 6]], (t) => 22 - t * 14, TWIG, { S: 6, M: 8 }); }
  });
}
// an arm, origin at the shoulder, hanging down -z, the hand at the end (rose: vine with thorns and a three-fingered hand
// of tendrils; ash: a dry branch with a spray of twig fingers)
function armMesh(rose) {
  return mesh((G) => {
    const c = rose ? VINE : TWIG, pts = [[0, 0, 0], [26, 10, -260], [10, 40, -520], [0, 90, -760]];
    G.tube(pts, (t) => (rose ? 42 : 30) - t * 14, (t) => (((t * 11) | 0) % 3 ? c : rose ? LEAF2 : ASHD), { S: 8, M: 26 });
    G.blob(0, 0, 0, rose ? 56 : 42, rose ? 56 : 42, rose ? 56 : 42, rose ? LEAF : ASH2, { e: 2, nu: 10, nv: 8 }); G.blob(10, 40, -520, 40, 40, 44, rose ? LEAF : ASH2, { e: 2, nu: 10, nv: 8 });
    if (rose) for (let k = 0; k < 7; k++) { const b = G.n; G.lathe([[12, 0], [6, 30], [0, 62]], THORNC, 6); G.place(b, { x: 16 + (k % 2 ? 26 : -26), y: 10 + k * 8, z: -100 - k * 90, roll: k % 2 ? 80 : -80 }); }
    for (let f = 0; f < (rose ? 3 : 5); f++) { const a = (f - (rose ? 1 : 2)) * (rose ? 0.5 : 0.32); G.tube([[0, 90, -760], [Math.sin(a) * 90, 150, -900], [Math.sin(a) * 150, 250, -1010]], (t) => (rose ? 24 : 13) - t * (rose ? 16 : 9), (t) => (t > 0.7 ? (rose ? THORNC : BONE) : c), { S: 6, M: 10 }); }
    if (rose) for (let k = 0; k < 3; k++) petal(G, 10, 30, -300 - k * 170, 80, 100, k * 120, 60, ROSE, ROSEL);
  });
}

const PH = { rise: 0, dance: 1, graft: 2, last: 3, dead: 6 }, GRAFT = 14, GAP = [2.1, 1.5, 1.15], NAME = ['Sister Bloom', 'Sister Wither'], COL = [[1, 0.35, 0.5], [0.82, 0.84, 0.95]];
const SPIKEG = (() => { const g = new THREE.ConeGeometry(1, 1, 7); g.translate(0, 0.5, 0); g.userData.keep = true; return g; })();
// how her arms are held: lifted, spread, bent at the elbow
const ARMS = { rest: [-0.5, 0.75, -0.5], up: [-2.7, 0.5, -0.3], down: [-0.7, 0.35, -0.1], wide: [-1.5, 1.45, -0.15], hold: [-1.45, 0.25, -0.4], back: [0.7, 0.9, -0.6], hang: [0.15, 0.2, -0.15], cross: [-1.3, -0.35, -1.3] };
const inside = (x, y, m = 150) => Math.abs(x) < GRV.hx - m && Math.abs(y) < GRV.hy - m;
export class Sisters extends Fight {
  constructor(g, D) { super(g, D); this.dieT = 5; this.ids = [0, 0]; this.f = [0, 1].map((i) => ({ i, at: V3(i ? 1900 : -1900, -2200, 0), want: V3(i ? 1900 : -1900, -2200, 0), hz: 0.5, y: 0, yaw: i ? -Math.PI / 2 : Math.PI / 2, spin: 0, arm: 'rest', armHz: 1.6, bow: 0, spent: 0, down: 0, busy: null, look: null, hp: 1 })); this.turn = 0; this.rainAs = { name: 'A blossom', col: [1, 0.4, 0.55], hex: 0xd8566a }; this.build(); }
  bossIdx(n) { return DATA.bosses.findIndex((b) => b.name === NAME[n]); }
  sis(i) { const id = this.ids[i]; if (this.EE && this.EE[i] && this.EE[i].id === id) return this.EE[i]; const E = id ? this.g.enemies.find((Z) => Z.id === id) || null : null; (this.EE || (this.EE = []))[i] = E; return E; }
  bossE() { const b = this.g.boss, L = [this.sis(0), this.sis(1)]; return b && L.includes(b) && !b.dead ? b : L.find((E) => E && !E.dead) || null; }
  alive(i) { return !this.f[i].down; }

  build() {
    const S = this.root;
    this.fig = [0, 1].map((i) => { const G = new THREE.Group(); S.add(G); const body = new THREE.Group(); G.add(body); body.add(i ? witherMesh() : bloomMesh());
      const arms = [-1, 1].map((e) => { const A = new THREE.Group(); A.position.set(e * 235, 1170, 0); const m = armMesh(!i); if (e < 0) m.scale.x = -1; A.add(m); body.add(A); return A; });
      const seed = new THREE.Mesh(new THREE.SphereGeometry(62, 14, 10), glowMat([1, 0.74, 0.16])); seed.position.set(0, 1010, 150); body.add(seed); const halo = new THREE.Mesh(new THREE.SphereGeometry(430, 18, 12), softGlow([1, 0.7, 0.15])); halo.position.copy(seed.position); body.add(halo);
      const embers = []; if (i) for (const e of [-1, 1]) { const em = new THREE.Mesh(new THREE.SphereGeometry(13, 10, 8), glowMat([1, 0.55, 0.2])); em.position.set(e * 46, 1532, 150); body.add(em); embers.push(em); }
      const F = { G, body, arms, seed, halo, rig: null };
      // (NOTES 240) the sculpted, boned Sister made in Blender takes over once it has loaded: the hem stays planted while
      // the body sways, and each arm bends at the elbow
      loadRig(i ? 'wither' : 'bloom').then((D) => { if (!D || !this.root) return;
        try { const Rg = new Rigged(D), T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), [sx, sy] = D.points.shoulder, E = D.points.elbow, B = [T(0, 0, 0), T(0, 0, 0)];
          const RS = D.points.rest; for (const e of [-1, 1]) { const A0 = T(e * sx, sy, 0).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(RS[0], 0, e * RS[1]))); B.push(A0, A0.clone().multiply(T(e * E[0], E[1], E[2])).multiply(new THREE.Matrix4().makeRotationX(RS[2]))); }   /* sculpted with her arms held out and forward, elbows bent */
          F.rest = RS;
          Rg.bind(B); F.elbow = E; F.rig = Rg; this.rigPose(F, 0, 0); S.add(Rg.mesh); } catch (er) { F.rig = null; console.warn('a sculpted Sister could not be fitted; the built-in body is used', er); return; }
        body.children[0].visible = false; for (const A of arms) A.children[0].visible = false; for (const em of embers) em.position.z = 122; });
      return F; });
    // the thread between them, and the knot in it
    this.thread = new THREE.Group(); this.th = [new THREE.Mesh(new THREE.CylinderGeometry(17, 17, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc21e })), new THREE.Mesh(new THREE.CylinderGeometry(64, 64, 1, 12, 1, true), glowMat([0.9, 0.4, 0.05], 0.3))]; this.thread.add(...this.th); this.thread.visible = false; S.add(this.thread);
    this.sacs = [new Sac(this, 0, { at: () => this.knotAt(), r: 230, hp: 7, skin: 0x7c1a2c })];
    this.walls = [0, 1].map(() => { const G = new THREE.Group(), mt = this.ashMat || (this.ashMat = this.wallMat()); const L = [0, 1].map(() => { const g = new THREE.PlaneGeometry(1, 520, 60, 6); g.translate(0.5, 260, 0); const m = new THREE.Mesh(g, mt); G.add(m); return m; }); G.visible = false; S.add(G); return { G, L }; });
    this.place(0.016, 0);
  }
  wallMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'uniform float t; varying vec3 w; varying float h; void main() { vec4 p = modelMatrix * vec4(position, 1.0); h = position.y / 520.0; p.xz += vec2(sin(p.z * 0.012 + p.y * 0.008 + t * 5.0), cos(p.x * 0.012 + p.y * 0.01 + t * 4.0)) * 46.0 * (0.3 + h); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: 'uniform float t; varying vec3 w; varying float h; float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); } void main() { vec2 q = vec2((w.x + w.z) * 0.006, w.y * 0.006 - t * 1.1); q += (n(q * 0.7 + t * 0.3) - 0.5) * 1.2; float f = 0.55 * n(q) + 0.3 * n(q * 2.1 + 7.0) + 0.15 * n(q * 4.7 + 3.0); float a = smoothstep(1.0, 0.55, h + (0.5 - f) * 0.6); vec3 c = mix(vec3(0.3, 0.28, 0.33), vec3(0.93, 0.9, 0.95), f); c = mix(c, vec3(1.0, 0.28, 0.12), smoothstep(0.16, 0.0, h) * 0.9); gl_FragColor = vec4(c, a * 0.86); }' }); }

  // ---------------------------------------------------------------- how they move
  // On their hems, like dancers: they lean into where they go, straighten as they arrive, and their arms come after.
  place(dt, time) {
    for (const f of this.f) { const F = this.fig[f.i], i = f.i, px = f.at.x, pz = f.at.z; if (f.down && this.ph !== PH.dead) { f.arm = 'hang'; f.bow = 0.55; f.y = -520; }
      f.at.set(this.sp('x' + i, f.want.x, f.hz, dt, 0.8), this.sp('y' + i, f.want.y + f.y, f.yhz || 1.2, dt, 0.8), this.sp('z' + i, f.want.z, f.hz, dt, 0.8)); const vx = (f.at.x - px) / Math.max(dt, 1e-3), vz = (f.at.z - pz) / Math.max(dt, 1e-3);
      const L = f.look || this.g.player.pos, wy = Math.atan2(L.x - this.c[0] - f.at.x, L.z - this.c[1] - f.at.z); const cy = this.spr['w' + i] ? this.spr['w' + i].x : f.yaw, d = Math.atan2(Math.sin(wy - cy), Math.cos(wy - cy)); f.yaw = this.sp('w' + i, cy + d, 0.7, dt, 0.9); f.spin += (f.spinV || 0) * dt; if (!f.spinV) { const r = f.spin % TAU; f.spin = r * Math.exp(-dt * 6); }
      const yaw = f.yaw + f.spin, c = Math.cos(yaw), s = Math.sin(yaw), fw = clamp((vx * s + vz * c) / 6500, -0.4, 0.4), sd = clamp((vx * c - vz * s) / 6500, -0.4, 0.4);
      F.G.position.copy(this.w(f.at.x, f.at.z, f.at.y)); F.G.rotation.set(0, yaw, 0); F.body.rotation.set(this.sp('b' + i, fw + f.bow + Math.sin(time * 0.7 + i) * 0.03, 1.1, dt, 0.5), Math.sin(time * 0.9 + i * 2) * 0.05, this.sp('l' + i, -sd + Math.sin(time * 0.5 + i * 3) * 0.05, 1.1, dt, 0.5)); F.body.position.y = Math.sin(time * 1.5 + i * 2) * 14;
      const A = ARMS[f.arm] || ARMS.rest; F.pose = [0, 1, 2].map((k) => this.sp('a' + i + k, A[k], f.armHz, dt, 0.55)); F.arms.forEach((m, k) => { const e = k ? 1 : -1; m.rotation.set(F.pose[0] + Math.sin(time * 1.1 + k + i) * 0.07, 0, e * (F.pose[1] + Math.sin(time * 0.8 + k * 2 + i) * 0.05)); });
      const sp = f.spent > 0 ? 1 : 0, g = this.sp('g' + i, sp, 2, dt, 0.6), p = 1 + Math.sin(time * (3 + 6 * sp) + i) * (0.08 + 0.12 * sp); F.seed.scale.setScalar(p * (0.8 + g * 0.9)); F.halo.scale.setScalar(p * (0.8 + g * 0.7)); F.halo.material.uniforms.a.value = 0.16 + 0.55 * g; F.seed.visible = F.halo.visible = !f.down;
      if (F.rig) this.rigPose(F, time); f.look = null; f.arm = 'rest'; f.bow = 0; f.y = 0; f.spinV = 0; f.hz = 0.5; f.yhz = 1.2; f.armHz = 1.6;
      if (Math.random() < dt * (10 + Math.hypot(vx, vz) * 0.02)) this.g.fx.add({ pos: this.w(f.at.x + rnd(-500, 500), f.at.z + rnd(-500, 500), rnd(20, 900) + f.at.y), vel: V3(rnd(-60, 60), i ? rnd(40, 160) : rnd(-90, -20), rnd(-60, 60)), life: 2.2, size0: i ? 22 : 34, size1: 8, rot: Math.random() * 360, rotVel: rnd(-200, 200), c0: i ? [0.85, 0.85, 0.9, 0.8] : [0.9, 0.28, 0.4, 1], fadeOut: 0.8, tex: 'FX_Disc' }); }
  }
  rigPose(F, time) { F.G.updateMatrixWorld(true); const L = F._rm || (F._rm = Array.from({ length: 6 }, () => new THREE.Matrix4())), T = this._rt || (this._rt = new THREE.Matrix4()), Q = this._rq || (this._rq = new THREE.Matrix4()), E = F.elbow, p = F.pose || ARMS.rest; L[0].copy(F.G.matrixWorld); L[1].copy(F.body.matrixWorld); F.arms.forEach((A, k) => { const e = k ? 1 : -1, o = 2 + k * 2; L[o].copy(A.matrixWorld); T.makeTranslation(e * E[0], E[1], E[2]); Q.makeRotationX(p[2] + Math.sin(time * 1.3 + k) * 0.07); L[o + 1].copy(A.matrixWorld).multiply(T).multiply(Q); }); F.rig.pose(L); }
  chest(i) { const f = this.f[i]; return this.w(f.at.x, f.at.z, f.at.y + GRV.tall * (f.down ? 0.95 : 1)); }
  knotAt() { const a = this.chest(0), b = this.chest(1); return a.lerp(b, 0.5).add(V3(0, -260 + Math.sin((this.g.time || 0) * 1.6) * 40, 0)); }
  tie(a, b, w) { const d = b.clone().sub(a), L = d.length(); this.thread.visible = this.tied = true; this.thread.position.copy(a).addScaledVector(d, 0.5); this.thread.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); this.th.forEach((m) => m.scale.set(w, L, w)); }

  animate(dt, time) {
    this.thread.visible = !!this.tied; this.tied = false; if (this.ashMat) this.ashMat.uniforms.t.value = time; if (!this.has('m_walls')) for (const W of this.walls) W.G.visible = false;
    for (const f of this.f) f.spent = Math.max(0, f.spent - dt); this.turn += dt * (this.act > 1 ? 0.34 : 0.26);
    if (this.ph === PH.rise) for (const f of this.f) { f.want.set(f.i ? 1700 : -1700, -2200 * (1 - eout(seg(this.t, 0.5 + f.i * 0.5, 3.2 + f.i * 0.5), 2.2)), 0); f.look = this.w(0, 0); f.arm = this.t < 3 ? 'cross' : 'wide'; f.yhz = 3; }
    else if (this.ph === PH.dance || this.ph === PH.last) for (const f of this.f) if (!f.busy && !f.down) { const a = this.turn + f.i * Math.PI, r = 1750 + Math.sin(this.turn * 2.3 + f.i) * 420; f.want.set(Math.cos(a) * r * 1.25, 0, Math.sin(a) * r); f.hz = 0.32; }
    if (this.ph === PH.graft) { const d = this.f.find((f) => f.down), u = this.f.find((f) => !f.down); if (d && u) { const a = Math.atan2(u.at.z - d.at.z, u.at.x - d.at.x); if (!u.busy) { u.want.set(clamp(d.at.x + Math.cos(a) * 1900, -3600, 3600), 0, clamp(d.at.z + Math.sin(a) * 1900, -2700, 2700)); u.arm = 'hold'; u.look = this.w(d.at.x, d.at.z); } this.tie(this.chest(u.i), this.knotAt(), 1.3 + Math.sin(time * 9) * 0.2); this.tied = false; this.seg2(this.knotAt(), this.chest(d.i), 1.3 + Math.sin(time * 9) * 0.2);
        if (Math.random() < dt * 30) { const p = this.chest(u.i), v = this.chest(d.i).sub(p); this.g.fx.add({ pos: p, vel: v.multiplyScalar(1.2), life: 0.8, size0: 70, size1: 40, c0: [1, 0.8, 0.3, 1], c1: [1, 0.5, 0.2, 0.4], tex: 'FX_Spark', kind: 'add', glow: 2 }); } d.want.y = 0; } } else if (this.th2) this.th2.visible = false;
    if (this.ph === PH.dead) { const t = this.t; for (const f of this.f) { f.down = 0; f.want.set(f.i ? 330 : -330, t < 2.4 ? 0 : -ein(seg(t, 2.4, 4.8), 1.8) * 2300, 0); f.look = this.w(f.i ? -330 : 330, 0); f.arm = t < 2.2 ? 'hold' : 'cross'; f.bow = 0.2 * seg(t, 1, 2.5); f.hz = 0.55; f.yhz = 3; } if (t > 1.4 && t < 5.2 && Math.random() < dt * 40) for (const c of COL) this.g.fx.add({ pos: this.w(rnd(-600, 600), rnd(-300, 300), rnd(50, 1500)), vel: V3(rnd(-200, 200), rnd(150, 600), rnd(-200, 200)), life: 2, size0: 60, size1: 10, rot: Math.random() * 360, rotVel: 200, c0: [...c, 1], fadeOut: 1, tex: 'FX_Disc' }); }
    for (const S of this.sacs) S.open = true; this.place(dt, time);
  }
  seg2(a, b, w) { if (!this.th2) { this.th2 = this.thread.clone(); this.root.add(this.th2); } const d = b.clone().sub(a), L = d.length(); this.th2.visible = true; this.th2.position.copy(a).addScaledVector(d, 0.5); this.th2.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); this.th2.children.forEach((m) => m.scale.set(w, L, w)); }

  // ---------------------------------------------------------------- their moves (p[0] is which Sister, where one of them does it)
  take(M, ...who) { M.d.who = who; for (const i of who) this.f[i].busy = M; }
  drop(M) { for (const i of M.d.who || []) if (this.f[i].busy === M) this.f[i].busy = null; M.done = true; }
  // Bloom: down on one knee, and thorns run along the ground. p: 0, then x, y for each line
  m_thorns0(M) { const p = M.p, f = this.f[p[0]]; this.take(M, p[0]); M.d.o = [f.at.x, f.at.z]; M.d.L = []; for (let i = 1; i < p.length; i += 2) { const dx = p[i] - f.at.x, dy = p[i + 1] - f.at.z, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; let len = d + 900; while (len > 500 && !inside(f.at.x + ux * len, f.at.z + uy * len, 60)) len -= 60; M.d.L.push([ux, uy, len]); } M.d.mk = M.d.L.map(([ux, uy, len]) => this.lane(f.at.x + ux * 260, f.at.z + uy * 260, f.at.x + ux * len, f.at.z + uy * len, 190, 1.15)); this.loud('S_Groan1', f.at.x, f.at.z, 0.9, 1.5); }
  m_thorns(M) { const f = this.f[M.p[0]], t = M.t, [ox, oy] = M.d.o; f.want.set(ox, 0, oy); f.hz = 1; f.look = this.w(ox + M.d.L[0][0] * 900, oy + M.d.L[0][1] * 900); f.arm = t < 0.9 ? 'up' : t < 1.9 ? 'down' : 'rest'; f.armHz = t < 0.9 ? 1.4 : 4; f.bow = t < 0.9 ? -0.16 : t < 1.9 ? 0.5 : 0.15;
    const sp = 5200, k = (t - 1.15) * sp, was = (M.was - 1.15) * sp; if (this.on(M, 1.05)) { this.g.shakeAt(this.w(ox, oy), 500); this.loud('S_Slam', ox, oy, 0.9, 1.1); }
    if (t > 1.15) M.d.L.forEach(([ux, uy, len], j) => { const n0 = Math.floor(Math.max(0, was) / 120), n1 = Math.floor(Math.min(len - 260, k) / 120); for (let n = n0; n < n1; n++) { const d = 260 + n * 120, x = ox + ux * d, y = oy + uy * d; this.thorn(x + rnd(-70, 70), y + rnd(-70, 70), rnd(240, 420)); if (n % 3 === 0) this.g.fx.dust(this.w(x, y, 8), [0.4, 0.25, 0.28], 90); }
      if (!M.d['h' + j] && was < len) M.d['h' + j] = this.hitLane(ox + ux * Math.max(260, was), oy + uy * Math.max(260, was), ox + ux * clamp(k, 261, len), oy + uy * clamp(k, 261, len), 185, 0.95, 'Sister Bloom’s thorns', 600, 330); });
    if (this.on(M, 2.1)) f.spent = 1.5; if (t > 3.3) this.drop(M); }
  thorn(x, y, h) { const m = new THREE.Mesh(SPIKEG, this.thM || (this.thM = (() => { const q = toonMaterial({ rim: true }); q.uniforms.uColor.value.setHex(0x7c1a2c); return q; })())); m.position.copy(this.w(x, y, 0)); m.rotation.set(rnd(-0.4, 0.4), rnd(0, 6), rnd(-0.4, 0.4)); const w = rnd(28, 52); m.scale.set(w, 1, w); this.bit(1.5, m, (b) => { m.scale.y = Math.max(1, h * (b.t < 0.08 ? b.t / 0.08 : b.t < 0.8 ? 1 : 1 - ein((b.t - 0.8) / 0.7, 2))); }); }
  // Wither: across the floor to you, and a sweep of ash right round in front of her. p: 1, x, y, which way she faces
  m_sweep0(M) { const [i, x, y, a] = M.p; this.take(M, i); M.d.mk = this.cone(x, y, a, 1.25, 1150, 1.35); this.loud('S_SwingBig', x, y, 0.7, 0.6); }
  m_sweep(M, dt) { const [i, x, y, a] = M.p, f = this.f[i], t = M.t; f.want.set(x, 0, y); f.hz = t < 1.35 ? 0.95 : 1.4; const u = seg(t, 1.2, 1.6), b = a - 1.35 + 2.7 * ss(u); f.look = t < 1.15 ? this.w(x + Math.cos(a - 1.5) * 900, y + Math.sin(a - 1.5) * 900) : this.w(x + Math.cos(b) * 900, y + Math.sin(b) * 900); f.arm = t < 1.15 ? 'back' : t < 2 ? 'wide' : 'hang'; f.armHz = 3; f.bow = t < 1.2 ? -0.12 : t < 2 ? 0.28 : 0.42; if (t > 1.15 && t < 1.7) f.spinV = 11;
    if (t > 1.2 && t < 1.65) for (let k = 0; k < 9; k++) { const r = rnd(250, 1150), q = b + rnd(-0.25, 0.1); this.g.fx.add({ pos: this.w(x + Math.cos(q) * r, y + Math.sin(q) * r, rnd(30, 420)), vel: V3(-Math.sin(q) * 900, rnd(20, 160), Math.cos(q) * 900), drag: 2.4, life: rnd(0.4, 0.8), size0: 110, size1: 230, rot: Math.random() * 360, c0: [0.92, 0.9, 0.96, 0.85], c1: [0.6, 0.58, 0.64, 0], fadeOut: 0.5, tex: 'FX_Smoke' }); }
    if (this.on(M, 1.4)) { const Q = this.my(), dx = Q.x - x, dy = Q.y - y, an = Math.atan2(dy, dx) - a; if (Math.hypot(dx, dy) < 1170 && Math.abs(Math.atan2(Math.sin(an), Math.cos(an))) < 1.28 && Q.feet < 420) this.hurt(1.15, 'Sister Wither’s sweep', x, y, 1000); this.g.shakeAt(this.w(x, y), 700); this.loud('S_SwingBig', x, y, 1.2, 0.8); }
    if (this.on(M, 1.9)) f.spent = 1.8; if (t > 3.5) this.drop(M); }
  // up in the air, and down where you are. p: which, x, y
  m_leap0(M) { const [i, x, y] = M.p; this.take(M, i); M.d.mk = this.disc(x, y, 640, 1.5); this.loud('S_SwingBig', x, y, 0.8, 0.9); }
  m_leap(M) { const [i, x, y] = M.p, f = this.f[i], t = M.t; f.want.set(x, 0, y); f.hz = t < 0.25 ? 0.4 : 0.9; f.yhz = t > 1.25 ? 6 : 1.6; f.y = t < 0.25 ? -160 : t < 1.28 ? 1500 : 0; f.arm = t < 0.25 ? 'back' : t < 1.28 ? 'up' : 'down'; f.armHz = 3; f.bow = t < 0.25 ? 0.35 : t < 1.28 ? -0.15 : 0.4; if (t > 0.3 && t < 1.3) f.spinV = 9;
    if (this.on(M, 1.5)) { this.thud(x, y, 640, i ? [0.6, 0.6, 0.65] : [0.5, 0.25, 0.3], 1.1); this.hitDisc(x, y, 640, 1.15, NAME[i], 900); this.wave(x, y, 0.45, 1250, 2300, NAME[i]); if (!i) for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, r = rnd(380, 620); this.thorn(x + Math.cos(a) * r, y + Math.sin(a) * r, rnd(200, 380)); } f.spent = 1.7; } if (t > 3.1) this.drop(M); }
  // Wither: walls of ash across the garden, one gap in each. p: 1, which way, then a gap for each wall
  m_walls0(M) { const [i, dir] = M.p; this.take(M, i); M.d.n = M.p.length - 2; M.d.mk = []; for (let k = 0; k < M.d.n; k++) { const gap = M.p[2 + k], x = -dir * (GRV.hx - 250 - k * 1); if (k === 0) { M.d.mk.push(this.lane(x, -GRV.hy + 60, x, gap - 430, 170, 1.6)); M.d.mk.push(this.lane(x, gap + 430, x, GRV.hy - 60, 170, 1.6)); } } this.hint('gap', 'GO THROUGH THE GAP', 3.2, 2); }
  m_walls(M, dt) { const [i, dir] = M.p, f = this.f[i], t = M.t, sp = 1050; f.want.set(-dir * 3300, 0, 0); f.hz = 0.6; f.look = this.w(0, 0); f.arm = t < 1.5 ? 'up' : t < 2.4 ? 'hold' : 'wide'; f.bow = t > 1.5 && t < 2.4 ? 0.25 : 0; let any = t < 1.7; const Q = this.my();
    for (let k = 0; k < 2; k++) { const W = this.walls[k], s = t - 1.6 - k * 2.6, x = -dir * (GRV.hx - 200) + dir * sp * s, on = k < M.d.n && s > 0 && Math.abs(x) < GRV.hx - 120; W.G.visible = on; if (k < M.d.n && s < 8 && Math.abs(x) < GRV.hx) any = true; if (!on) continue; const gap = M.p[2 + k], up = Math.min(1, s / 0.5), a = gap - 430, b = gap + 430; W.G.position.copy(this.w(x, 0, 0)); const [L0, L1] = W.L; L0.rotation.y = L1.rotation.y = -Math.PI / 2; L0.position.set(0, 0, -GRV.hy); L0.scale.set(Math.max(1, a + GRV.hy), up * 1.5, 1); L1.position.set(0, 0, b); L1.scale.set(Math.max(1, GRV.hy - b), up * 1.5, 1);
      const w = M.d['w' + k], d = Q.x - x; M.d['w' + k] = d; if ((w !== undefined && w > 0 !== d > 0 || Math.abs(d) < 60) && Math.abs(Q.y - gap) > 415 && Q.feet < 430 && t > (M.d.nx || 0)) { M.d.nx = t + 1; this.hurt(0.85, 'A wall of ash', Q.x - dir * 200, Q.y, 800); }
      for (let q = 0; q < 2; q++) if (Math.random() < dt * 50) { const z = Math.random() < 0.5 ? rnd(-GRV.hy, a) : rnd(b, GRV.hy); this.g.fx.add({ pos: this.w(x, z, rnd(20, 500)), vel: V3(-dir * 300, rnd(40, 200), rnd(-60, 60)), life: 0.9, size0: 90, size1: 200, rot: Math.random() * 360, c0: [0.8, 0.78, 0.84, 0.5], c1: [0.5, 0.48, 0.54, 0], fadeOut: 0.6, tex: 'FX_Smoke' }); } }
    if (this.on(M, 2.6)) f.spent = 2; if (t > 4.6 && this.f[i].busy === M) this.f[i].busy = null; if (!any) this.drop(M); }
  // both: the thread pulled tight at the height of a knee, and round they go. p: where they start, how fast, how long
  m_rope0(M) { const [a] = M.p; this.take(M, 0, 1); M.d.mk = this.lane(-Math.cos(a) * 2900, -Math.sin(a) * 2900, Math.cos(a) * 2900, Math.sin(a) * 2900, 60, 1.9, { col: YEL }); this.hint('jump', 'YELLOW  -  JUMP IT', 3.5, 2); this.roar(0.7, 1.5); }
  m_rope(M, dt) { const [a0, om, dur] = M.p, t = M.t, s = Math.max(0, t - 1.9), a = a0 + om * (s < 1.2 ? s * s / 2.4 : s - 0.6), R = 2900, live = t > 1.9 && t < 1.9 + dur; for (const f of this.f) { const e = f.i ? 1 : -1; f.want.set(Math.cos(a) * R * e, 0, Math.sin(a) * R * e); f.hz = t < 1.9 ? 0.75 : 3; f.look = this.w(0, 0); f.arm = t < 1.9 + dur ? 'hold' : 'hang'; f.bow = live ? -0.12 : 0.3; }
    if (t > 1.2 && t < 1.9 + dur) { const A = this.w(-Math.cos(a) * R, -Math.sin(a) * R, 46), B2 = this.w(Math.cos(a) * R, Math.sin(a) * R, 46), k = Math.min(1, (t - 1.2) / 0.7); if (live) this.tie(A, B2, 1 + Math.sin(t * 40) * 0.12); else this.tie(this.chest(0).lerp(A, k), this.chest(1).lerp(B2, k), 0.5 + k * 0.5); }
    if (live) { const Q = this.my(), r = Math.hypot(Q.x, Q.y), pa = Math.atan2(Q.y, Q.x); for (const e of [0, Math.PI]) { const df = Math.atan2(Math.sin(a + e - pa), Math.cos(a + e - pa)), q = -df * Math.sign(om); if (r < R && q > 0 && q < 1.4) this.bar = Math.min(this.bar, q / Math.abs(om)); const w = M.d['w' + e]; M.d['w' + e] = df; if (w !== undefined && r < R && Math.abs(df) < 0.6 && ((Math.sign(w) !== Math.sign(df)) || Math.abs(df) * r < 44) && Q.feet < 76 && t > (M.d.nx || 0)) { M.d.nx = t + 0.8; this.hurt(0.65, 'The thread', Q.x + Math.sin(pa) * om * 200, Q.y - Math.cos(pa) * om * 200, 500); } }
      if (Math.random() < dt * 50) { const q = rnd(-R, R); this.g.fx.add({ pos: this.w(Math.cos(a) * q, Math.sin(a) * q, 46), vel: V3(rnd(-80, 80), rnd(100, 380), rnd(-80, 80)), life: 0.5, size0: 34, size1: 6, c0: [1, 0.9, 0.5, 1], c1: [1, 0.5, 0.1, 0], fadeOut: 0.3, tex: 'FX_Spark', kind: 'add', glow: 2 }); } }
    if (this.on(M, 1.95 + dur)) for (const f of this.f) f.spent = 2.2; if (t > 1.9 + dur + 2) this.drop(M); }
  rainFrom() { const f = this.f[this.f[0].down ? 1 : 0]; return this.w(f.at.x + rnd(-200, 200), f.at.z + rnd(-200, 200), 1800); }
  m_rain0(M) { super.m_rain0(M); const i = this.f[0].down ? 1 : 0; if (!this.f[i].busy) this.take(M, i); }
  m_rain(M) { const f = this.f[this.f[0].down ? 1 : 0]; if (f.busy === M) { f.want.set(f.at.x, 0, f.at.z); f.arm = M.t < 1.6 ? 'up' : 'wide'; f.spinV = M.t < 1.6 ? 7 : 0; } super.m_rain(M); if (M.done) this.drop(M); }
  m_scream0(M) { const i = M.p[0]; if (!this.f[i].busy) this.take(M, i); this.roar(1.2, i ? 1.0 : 1.5); this.g.audio.play('S_Phase', 1); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.12); }
  m_scream(M) { const f = this.f[M.p[0]]; f.arm = 'wide'; f.bow = -0.35; f.armHz = 3; f.want.set(f.at.x, 0, f.at.z); if (this.on(M, 0.2) || this.on(M, 0.8)) { this.g.fx.add({ pos: this.chest(M.p[0]), life: 0.7, size0: 300, size1: 6000, c0: [...COL[M.p[0]], 0.5], c1: [0.6, 0.3, 0.6, 0], fadeOut: 0.6, tex: 'FX_Ring', kind: 'add', glow: 1.5 }); this.g.shakeAt(this.g.player.pos, 400); } if (M.t > 1.7) this.drop(M); }

  // ---------------------------------------------------------------- the fight
  begin() {
    [0, 1].forEach((i) => { const E = this.bossOf(i, () => this.chest(i), 5.2, { r: 330, h: 1650, emerge: 3.6 }); if (!E) return; E.sideGuard = true; this.ids[i] = E.id; }); this.g.boss = this.sis(0);
    this.go(PH.rise); this.roar(1, 1.3); this.g.audio.play('S_Phase', 0.9); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.3);
  }
  phase(ph) { const g = this.g; if (ph === PH.graft || ph === PH.dead || ph === PH.last) { this.stop(); for (const f of this.f) f.busy = null; }
    if (ph === PH.graft) { this.shout('SHOOT THE GOLD KNOT', [1, 0.8, 0.3]); g.hitstop = Math.max(g.hitstop || 0, 0.15); }
    if (ph === PH.dead) this.roar(1, 1.2); }
  told(k, a) { const g = this.g;
    if (k === 'ph') { if (!this.host) { this.ph = a | 0; this.t = 0; this.phase(this.ph); } }
    else if (k === 'pop') { this.sacs[0].burst(); this.roar(1, 1.6); g.hitstop = Math.max(g.hitstop || 0, 0.12); }
    else if (k === 'fell') { const f = this.f[a | 0]; f.down = 1; f.want.set(clamp(f.at.x, -2600, 2600), 0, clamp(f.at.z, -1900, 1900)); this.thud(f.at.x, f.at.z, 500, COL[a | 0], 1); this.roar(1, 1.4); }
    else if (k === 'rose') { const f = this.f[a | 0]; f.down = 0; this.roar(1.1, 1.3); this.shout(`${a | 0 ? 'WITHER' : 'BLOOM'} RISES AGAIN`, [1, 0.45, 0.4]); g.fx.flash(this.chest(a | 0), [1, 0.8, 0.4], 900, 0.5, true); }
    else if (k === 'gone') { const f = this.f[a | 0]; f.down = 2; f.y = -2400; const p = this.chest(a | 0); g.fx.explosion(p, 700, COL[a | 0]); for (let i = 0; i < 50; i++) g.fx.add({ pos: p.clone().add(V3(rnd(-300, 300), rnd(-800, 400), rnd(-300, 300))), vel: V3(rnd(-500, 500), rnd(200, 900), rnd(-500, 500)), gravity: 300, life: rnd(1, 2.4), size0: rnd(30, 80), size1: 10, rot: Math.random() * 360, rotVel: rnd(-300, 300), c0: [...COL[a | 0], 1], fadeOut: 0.8, tex: 'FX_Disc' }); }
    else if (k === 'act') this.act = a | 0; }
  extra() { return [this.ids[0], this.ids[1], this.f[0].down, this.f[1].down]; }
  extraSync(s) { if (!Array.isArray(s)) return; this.ids = [s[0] | 0, s[1] | 0]; for (const i of [0, 1]) if (this.f[i].down !== (s[2 + i] | 0) && this.t > 1.2) this.f[i].down = s[2 + i] | 0; }
  tick(dt) {
    super.tick(dt); const g = this.g, P = g.player;
    // each has her own bar; the one you look at is the big one
    const L = [this.sis(0), this.sis(1)]; for (const i of [0, 1]) { const E = L[i], f = this.f[i]; if (!E) continue; if (E.puppet) E.puppet.visible = false; f.hp = E.dead ? 0 : E.health / E.maxHealth; E.armorK = f.spent > 0 ? 1.5 : this.ph === PH.graft ? 0.3 : 0.6; E.raidOpen = f.spent > 0; E.untargetable = !!f.down; E.sideGuard = true; if (E.remote) E.pos.copy(this.chest(i)); E.raidSay = this.sayT > 0 ? this.say0 : ''; E.raidClock = this.ph === PH.graft ? this.openLeft : null; E.raidClockCol = '#ffd24d'; E.twin = L[1 - i] && this.f[1 - i].down < 2 ? L[1 - i] : null; }
    if (L[0] && L[1] && !L[0].dead && !L[1].dead) { const eye = P.eye(), fw = P.forward(), k = [0, 1].map((i) => (this.f[i].down ? -2 : this.chest(i).sub(eye).normalize().dot(fw) + (g.boss === L[i] ? 0.08 : 0))); g.boss = k[0] >= k[1] ? L[0] : L[1]; }
    if (this.f[0].down === 2 || this.f[1].down === 2) { const i = this.f[0].down === 2 ? 0 : 1; if (this.ph !== PH.dead) this.f[i].want.y = -2600; }
  }
  run(dt) {
    const g = this.g, L = [this.sis(0), this.sis(1)], [B, W] = L;
    if (!B || !W || (B.dead && W.dead)) { if (this.ids[0] && this.ph !== PH.dead && this.ph !== PH.rise) { for (const S of this.sacs) S.drop(); this.clearAdds(); this.go(PH.dead); } return; }
    if (B.dead !== W.dead) { const E = B.dead ? W : B; E.finalInv = 0; E.holdHp = 0; E.armorK = 1; E.takeHit(1e12, E.pos, V3(0, 1, 0), false); return; }   // the one that is left goes, and what is left of her sister with her
    if (this.ph === PH.rise) { if (this.t > 4) { this.go(PH.dance); this.cd = 0.6; } return; }
    this.adds(dt, [3.6, 3.2, 2.7][this.act - 1], [13, 18, 24][this.act - 1], () => this.spot(), 3);
    if (this.ph === PH.dance) {
      const lo = Math.min(this.f[0].hp, this.f[1].hp); if (lo < 0.6 && this.act < 2) this.tell('act', 2);
      for (const i of [0, 1]) if (L[i].health <= L[i].maxHealth * 0.012) { L[i].finalInv = 999; this.tell('fell', i); this.openLeft = GRAFT; this.go(PH.graft); this.sacs[0].grow(); this.cd = 1.8; return; }
      for (const i of [0, 1]) { L[i].finalInv = 0; L[i].holdHp = L[i].maxHealth * 0.01; } }
    if (this.ph === PH.graft) { const d = this.f.findIndex((f) => f.down), u = 1 - d; this.openLeft = Math.max(0, GRAFT - this.t); L[u].health = Math.max(L[u].health, L[u].maxHealth * 0.05); const S = this.sacs[0];
      if (S.alive && (!S.E || S.E.dead)) { S.alive = false; S.E = null; S.id = 0; this.tell('pop', 0); this.tell('gone', d); this.tell('act', 3); this.go(PH.last); L[u].finalInv = 0; L[u].holdHp = 0; this.cast('m_scream', [u]); this.cd = 1.9; return; }
      if (this.openLeft <= 0) { S.drop(); L[d].health = L[d].maxHealth * 0.45; L[d].finalInv = 0; this.tell('rose', d); this.go(PH.dance); this.cd = 1; return; } }
    if (this.ph === PH.last) { const u = this.f[0].down ? 1 : 0; g.boss = L[u]; if (L[1 - u]) L[1 - u].finalInv = 999; }
    this.cd -= dt; if (this.cd <= 0) this.next();
  }
  next() {
    const P = this.pick(); if (!P) { this.cd = 1; return; } const act = this.act, ph = this.ph, free = this.f.filter((f) => !f.busy && !f.down), [x, y] = this.lead(P, 0.45), cl = (u, v, m = 500) => [clamp(u, -GRV.hx + m, GRV.hx - m), clamp(v, -GRV.hy + m, GRV.hy - m)], R0 = (L) => L.map((q) => Math.round(q * 100) / 100); this.n++; this.cd = GAP[act - 1]; if (!free.length) { this.cd = 0.4; return; }
    const both = free.length === 2, last = ph === PH.last, L = []; const B = free.find((f) => f.i === 0) || (last ? free[0] : null), W = free.find((f) => f.i === 1) || (last ? free[0] : null);
    if (B) { L.push('thorns', 'thorns'); if (act > 1 || this.n > 3) L.push('rain'); } if (W && ph !== PH.graft) { L.push('sweep', 'sweep'); if (this.n > 2 && !this.has('m_walls')) L.push('walls'); } if (ph !== PH.graft) L.push('leap', 'leap'); if (both && ph === PH.dance && this.n > 2) L.push('rope', 'rope'); if (ph === PH.graft) { L.length = 0; L.push('rain', free[0].i ? 'rain' : 'thorns'); this.cd += 1.4; }
    let k = L[Math.floor(Math.random() * L.length)]; if (k === this.last) k = L[Math.floor(Math.random() * L.length)]; if (this.n === 3 && both) k = 'rope'; this.last = k;
    if (k === 'thorns') { const f = B || free[0], a = Math.atan2(y - f.at.z, x - f.at.x), d = Math.hypot(x - f.at.x, y - f.at.z), p = [f.i, x, y]; if (act > 1) for (const e of [-0.42, 0.42]) p.push(f.at.x + Math.cos(a + e) * d, f.at.z + Math.sin(a + e) * d); this.cast('m_thorns', R0(p)); }
    else if (k === 'sweep') { const f = W, a = Math.atan2(y - f.at.z, x - f.at.x), [u, v] = cl(x - Math.cos(a) * 520, y - Math.sin(a) * 520, 400); this.cast('m_sweep', R0([f.i, u, v, a])); }
    else if (k === 'leap') { const f = free[Math.floor(Math.random() * free.length)]; this.cast('m_leap', R0([f.i, ...cl(x, y)])); if (act > 1) { const o = free.find((q) => q !== f); if (o) this.later(0.8, () => { const Q = this.pick(); if (Q && !o.busy && !o.down && this.ph === PH.dance) this.cast('m_leap', R0([o.i, ...cl(...this.lead(Q, 0.5))])); }); } }
    else if (k === 'walls') { const g1 = () => rnd(-GRV.hy + 800, GRV.hy - 800); this.cast('m_walls', R0([W.i, Math.random() < 0.5 ? 1 : -1, ...(act > 1 ? [g1(), g1()] : [g1()])])); this.cd += 1; }
    else if (k === 'rope') { const om = (Math.random() < 0.5 ? 1 : -1) * [0.62, 0.8, 0.8][act - 1], a = Math.atan2(this.f[1].at.z, this.f[1].at.x), py = Math.atan2(y, x); let st = a; if (Math.abs(Math.sin(st - py)) < 0.35) st = py + 0.7 * -Math.sign(om) + (Math.cos(a - py) < 0 ? Math.PI : 0); this.cast('m_rope', R0([st, om, act > 1 ? 8 : 7])); this.cd += act > 1 ? 2.4 : 5; }
    else { const p = this.rainAt(6 + act * 2, (u, v) => inside(u, v)); if (p.length) this.cast('m_rain', p); this.cd += 0.4; }
  }
  spot() { for (let k = 0; k < 10; k++) { const p = this.g.findFreeLocationNear(this.w((Math.random() < 0.5 ? -1 : 1) * rnd(900, 3700), rnd(-2700, 2700), 0), 0, 300); if (p) return p.add(V3(0, 90, 0)); } return null; }
}
