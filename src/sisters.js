// The Graft Sisters (NOTES 232): the last Behemoth. A walled garden split down the middle by a rift of thorns: the Rose
// Grove to the west, where Sister Bloom stands, and the Ash Grove to the east, where Sister Wither stands. One stone
// bridge crosses the rift in the middle, and you can walk round its ends.
//   - Each Sister can only be hurt from her twin's grove: Bloom from the Ash Grove, Wither from the Rose Grove. So you
//     stand under one Sister's nose to shoot the other across the garden.
//   - A Sister brought under a quarter of her health shields herself until her twin is as hurt. When both are, they
//     meet on the bridge, back to back, for 20 seconds: either can be hurt from anywhere, and they share what is left of
//     their lives, so they fall together. If they outlast it they heal to a third and go home, angrier.
//   - Bloom's moves: thorns up through the ground round you, blood-blossoms that lie and burst three times, a fan of
//     petals. Wither's: walls of ash that cross her grove with one gap in each, and rings of ash to jump.
// Built like the other Behemoths: the host runs it, everything dangerous is a hazard, the rest rides in the level's state.
import * as THREE from 'three';
import { DATA, lin } from './data.js';
import { wob } from './propkit.js';
import { geoMesh as mesh, glowMat } from './raid.js';
import { loadRig, Rigged } from './rigged.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
// the layout (x east, y north, z up)
export const GRV = { hx: 4300, hy: 3300, rift: 220, riftY: 2750, bridge: 380, home: 3250, enrage: 480, openT: 20, openAt: 0.25, heal: 0.34, tall: 1000 };
export const riftAt = (x, y, pad = 0) => Math.abs(x) < GRV.rift + pad && Math.abs(y) < GRV.riftY + pad && Math.abs(y) > GRV.bridge - pad;
const THORN = [0.95, 0.2, 0.3], BLOSSOM = [1, 0.35, 0.55], PETAL = [1, 0.5, 0.6], ASH = [0.8, 0.8, 0.86], ASHRING = [0.7, 0.72, 0.8];
const same = (a, b) => a && Math.abs(a[0] - b[0]) < 0.02 && Math.abs(a[1] - b[1]) < 0.02 && Math.abs(a[2] - b[2]) < 0.02;
const PH = { rise: 0, fight: 1, meet: 2, open: 3, part: 4, dead: 6, wipe: 7 };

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

export class Sisters {
  constructor(g, D) {
    this.g = g; this.D = D; const A = D.A(); this.A = A; this.c = A.c;
    this.ph = PH.rise; this.t = 0; this.enrage = GRV.enrage; this.cycle = 0; this.ids = [0, 0]; this.openLeft = 0; this.hpS = [1, 1];
    this.atk = [4, 6]; this.atk2 = [9, 11]; this.addT = 5; this.sway = [0, 0]; this.cast = [0, 0];
    this.pos = [V3(-GRV.home, 0, 0), V3(GRV.home, 0, 0)];   // where each stands (arena frame: x, up, y); 0 is Bloom, 1 is Wither
    this.build();
  }
  w(x, y, z = 0) { return V3(this.c[0] + x, z, this.c[1] + y); }
  loc(p) { return [p.x - this.c[0], p.z - this.c[1]]; }
  get host() { return this.g.net.role !== 'client'; }
  me() { return this.g.net.me || 'me'; }
  players() { const g = this.g, L = [{ id: this.me(), pos: g.player.pos, vel: g.player.vel, dead: g.player.dead }]; for (const [k, G] of g.net.ghosts) if (G && G.pos) L.push({ id: k, pos: G.pos, dead: !!G.dead }); return L; }
  sis(i) { const id = this.ids[i]; return id ? this.g.enemies.find((Z) => Z.id === id) || null : null; }

  build() {
    const S = (this.root = new THREE.Group()); this.g.scene.add(S);
    this.fig = [0, 1].map((i) => { const G = new THREE.Group(); S.add(G); const body = new THREE.Group(); G.add(body); body.add(i ? witherMesh() : bloomMesh());
      const arms = [-1, 1].map((e) => { const A = new THREE.Group(); A.position.set(e * 235, 1170, 0); const m = armMesh(!i); if (e < 0) m.scale.x = -1; A.add(m); body.add(A); return A; });
      const seed = new THREE.Mesh(new THREE.SphereGeometry(60, 14, 10), glowMat(i ? [1, 0.6, 0.25] : [1, 0.3, 0.45])); seed.position.set(0, 1010, 150); body.add(seed);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(200, 14, 10), glowMat(i ? [1, 0.6, 0.25] : [1, 0.3, 0.45], 0.2)); halo.position.copy(seed.position); body.add(halo);
      const embers = []; if (i) for (const e of [-1, 1]) { const em = new THREE.Mesh(new THREE.SphereGeometry(13, 10, 8), glowMat([1, 0.55, 0.2])); em.position.set(e * 46, 1532, 150); body.add(em); embers.push(em); }
      const shield = new THREE.Mesh(new THREE.SphereGeometry(1000, 20, 14), glowMat(i ? [0.8, 0.82, 0.9] : [1, 0.5, 0.6], 0)); shield.position.y = 900; shield.scale.set(0.7, 1, 0.7); G.add(shield);
      const ring = new THREE.Mesh(new THREE.RingGeometry(560, 600, 56), glowMat(i ? [0.85, 0.85, 0.95] : [1, 0.4, 0.5], 0.6)); ring.rotation.x = -Math.PI / 2; ring.position.y = 10; G.add(ring);
      const F = { G, body, arms, seed, halo, shield, ring, rig: null };
      // (NOTES 240) the sculpted, boned Sister made in Blender takes over once it has loaded: the hem stays planted while
      // the body sways, and each arm bends at the elbow
      loadRig(i ? 'wither' : 'bloom').then((D) => { if (!D || !this.root) return;
        try { const Rg = new Rigged(D), T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), [sx, sy] = D.points.shoulder, E = D.points.elbow, B = [T(0, 0, 0), T(0, 0, 0)];
          const RS = D.points.rest; for (const e of [-1, 1]) { const A0 = T(e * sx, sy, 0).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(RS[0], 0, e * RS[1]))); B.push(A0, A0.clone().multiply(T(e * E[0], E[1], E[2])).multiply(new THREE.Matrix4().makeRotationX(RS[2]))); }   /* sculpted with her arms held out and forward, elbows bent */
          F.rest = RS;
          Rg.bind(B); F.elbow = E; F.rig = Rg; this.rigPose(F, 0, 0); S.add(Rg.mesh); } catch (er) { F.rig = null; console.warn('a sculpted Sister could not be fitted; the built-in body is used', er); return; }
        body.children[0].visible = false; for (const A of arms) A.children[0].visible = false; for (const em of embers) em.position.z = 122; });
      return F; });
    // the thread that joins them when they meet
    this.thread = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 1, 8, 1, true), glowMat([1, 0.7, 0.8], 0.8)); this.thread.visible = false; S.add(this.thread);
    // which grove can hurt whom: a wash of light on the ground of the grove you must stand in
    this.wash = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(GRV.hx - GRV.rift, GRV.hy * 2), glowMat(i ? [0.9, 0.9, 1] : [1, 0.4, 0.5], 0)); m.rotation.x = -Math.PI / 2; m.position.copy(this.w((i ? 1 : -1) * (GRV.hx + GRV.rift) / 2, 0, 7)); S.add(m); return m; });
    this.place(0, 0, true);
  }
  dispose() { if (!this.root) return; this.g.scene.remove(this.root); this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); this.root = null; }
  // where Sister i should stand, by phase: on her dais, swaying along her wall; or on the bridge with her twin
  want(i, time) {
    const e = i ? 1 : -1;
    if (this.ph === PH.meet || this.ph === PH.open) return V3(e * 190, 0, 0);
    if (this.ph === PH.rise) return V3(e * GRV.home, -1900 * (1 - ss(this.t / 3.6)), 0);
    return V3(e * (GRV.home - 250 - Math.sin(time * 0.23 + i * 2) * 250), 0, Math.sin(time * 0.31 + i * 1.7) * 1500);
  }
  heartWorld(i) { const p = this.pos[i]; return V3(this.c[0] + p.x, p.y + GRV.tall, this.c[1] + p.z); }
  place(dt, time, snap) {
    for (let i = 0; i < 2; i++) { const F = this.fig[i], E = this.sis(i), remote = E && E.remote;
      if (remote) this.pos[i].lerp(V3(E.pos.x - this.c[0], E.pos.y - GRV.tall, E.pos.z - this.c[1]), Math.min(1, dt * 8));   // a guest follows the host's Sisters
      else this.pos[i].lerp(this.want(i, time), snap ? 1 : Math.min(1, dt * (this.ph === PH.meet || this.ph === PH.part ? 1.6 : 2.4)));
      const dead = this.ph === PH.dead, sink = dead ? Math.min(1, this.t / 3) : 0;
      F.G.position.copy(this.w(this.pos[i].x, this.pos[i].z, this.pos[i].y - sink * 700)); F.G.rotation.z = (i ? -1 : 1) * sink * 0.5;
      // she faces the middle of the garden; on the bridge they stand back to back, each facing her own grove's enemies
      const meet = this.ph === PH.meet || this.ph === PH.open, face = meet ? (i ? -Math.PI / 2 : Math.PI / 2) : (i ? -Math.PI / 2 : Math.PI / 2);
      F.G.rotation.y = face + (meet ? Math.PI : 0) + Math.sin(time * 0.4 + i) * 0.12;
      // she breathes and sways; her arms hang and drift, and rise when she casts
      this.cast[i] = Math.max(0, this.cast[i] - dt * 0.9); const c = ss(this.cast[i]), br = Math.sin(time * 1.3 + i * 2);
      F.body.rotation.set(Math.sin(time * 0.7 + i) * 0.03 - c * 0.12, 0, Math.sin(time * 0.5 + i * 3) * 0.04); F.body.position.y = br * 8;
      F.arms.forEach((A, k) => { const e = k ? 1 : -1; A.rotation.set(-0.5 - c * 1.5 + Math.sin(time * 1.1 + k + i) * 0.08, 0, e * (0.75 + c * 0.25 + Math.sin(time * 0.8 + k * 2 + i) * 0.06));   /* at rest the arms are held out and forward (as the sculpt has them); casting lifts them */ });
      const openNow = this.ph === PH.open, p = 1 + Math.sin(time * (openNow ? 9 : 3) + i) * (openNow ? 0.3 : 0.12); F.seed.scale.setScalar(p * (openNow ? 1.6 : 1)); F.halo.scale.setScalar(p * (openNow ? 1.5 : 1));
      const shielded = !!(E && !E.dead && E.finalInv > 0 && this.ph === PH.fight && this.hpS[i] < GRV.openAt + 0.005) || this.ph === PH.meet || this.ph === PH.part;
      F.shield.material.opacity += ((shielded ? 0.16 + Math.sin(time * 5) * 0.05 : 0) - F.shield.material.opacity) * Math.min(1, dt * 5 + (snap ? 1 : 0));
      F.ring.rotation.z += dt * (i ? -0.5 : 0.5); F.G.visible = !(dead && sink >= 1); if (F.rig) this.rigPose(F, c, time);
    }
    const meetK = this.ph === PH.open || this.ph === PH.meet; this.thread.visible = meetK;
    if (meetK) { const a = this.fig[0].G.position.clone().add(V3(0, 1010, 0)), b = this.fig[1].G.position.clone().add(V3(0, 1010, 0)), d = b.clone().sub(a); this.thread.position.copy(a).addScaledVector(d, 0.5); this.thread.scale.set(1 + Math.sin(time * 12) * 0.3, d.length(), 1 + Math.sin(time * 12) * 0.3); this.thread.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }
  }
  rigPose(F, c, time) {
    F.G.updateMatrixWorld(true); const L = F._rm || (F._rm = Array.from({ length: 6 }, () => new THREE.Matrix4())), T = this._rt || (this._rt = new THREE.Matrix4()), Q = this._rq || (this._rq = new THREE.Matrix4()), E = F.elbow;
    L[0].copy(F.G.matrixWorld); L[1].copy(F.body.matrixWorld);
    F.arms.forEach((A, k) => { const e = k ? 1 : -1, o = 2 + k * 2; L[o].copy(A.matrixWorld); T.makeTranslation(e * E[0], E[1], E[2]); Q.makeRotationX(F.rest[2] - c * 0.7 + Math.sin(time * 1.3 + k) * 0.07); L[o + 1].copy(A.matrixWorld).multiply(T).multiply(Q); });
    F.rig.pose(L); F.rig.mesh.visible = F.G.visible;
  }
  watch() { for (const H of this.g.hazards.list) { if (H.sisSeen) continue; H.sisSeen = true; const c = H.color; if (same(c, THORN) || same(c, BLOSSOM) || same(c, PETAL)) this.cast[0] = 1; else if (same(c, ASH) || same(c, ASHRING)) this.cast[1] = 1; } }

  // ---------------------------------------------------------------- the fight
  begin() {
    const g = this.g, more = g.net.role === 'host' ? g.net.ghosts.size : 0;
    ['Sister Bloom', 'Sister Wither'].forEach((nm, i) => { const bi = DATA.bosses.findIndex((b) => b.name === nm); if (bi < 0) return;
      const E = g.spawnEnemy(0, this.heartWorld(i), false, bi, 1, 2.9 * 1.25 * 0.6 * (1 + 1.0 * more), 0, false);
      E.raidHeart = (dt) => { E.pos.copy(this.heartWorld(i)); E.vel.set(0, 0, 0); if (E.emerge > 0) E.emerge -= dt; };
      E.sideGuard = true; E.finalInv = 999; E.emerge = 3.8; E.hitR = 330; E.hitH = 1500; E.feetOffset = GRV.tall; E.radius = 330; E.half = 700; this.ids[i] = E.id; if (!i) g.boss = E; });
    g.bossSpawned = true; this.ph = PH.rise; this.t = 0; g.audio.play('S_BossRoar', 1, 1.3); g.audio.play('S_Phase', 0.9); g.hitstop = Math.max(g.hitstop || 0, 0.3);
  }
  say(t, col = [1, 0.6, 0.7], d = 3) { this.g.banner(t, col, d); }
  go(ph) { this.ph = ph; this.t = 0; }
  tick(dt) {
    const g = this.g, time = g.time || 0; this.t += dt; if (this.ph === PH.rise && !this.sis(0)) this.t = 0;   /* (NOTES 242) it does not start to rise until the fight has begun, so it rises once, not twice */
    if (this.host) this.run(dt);
    this.watch(); this.place(dt, time, false);
    // which Sister this player can hurt from where they stand, and what the bar says about it
    const P = g.player, [px, py] = this.loc(P.pos), side = px > GRV.rift ? 1 : px < -GRV.rift ? -1 : 0, B = this.sis(0), W = this.sis(1), open = this.ph === PH.open, fight = this.ph === PH.fight;
    for (let i = 0; i < 2; i++) { const E = i ? W : B; if (!E) continue; if (E.puppet) E.puppet.visible = false; this.hpS[i] = E.dead ? 0 : E.health / E.maxHealth;
      const can = open || (fight && side === (i ? -1 : 1)); E.raidImmune = !can; }
    const tgt = side > 0 ? 0 : 1, cur = [B, W][tgt] && ![B, W][tgt].dead ? [B, W][tgt] : [B, W][1 - tgt]; if (cur && !cur.dead) g.boss = cur;
    if (fight && side !== 0 && side !== this.lastSide) { const k = side > 0 ? 0 : 1, E2 = [B, W][k]; if (this.lastSide !== undefined && E2 && !E2.dead && this.hpS[k] < GRV.openAt + 0.005 && this.hpS[1 - k] >= GRV.openAt) this.say(`${k ? 'WITHER' : 'BLOOM'} IS SHIELDED  -  BRING ${k ? 'BLOOM' : 'WITHER'} DOWN TO A QUARTER FIRST`, [1, 0.75, 0.85], 3); }   // (NOTES 352) crossing to a sister who is shielded says so
    if (side !== 0) this.lastSide = side;
    this.wash.forEach((m, i) => { const want = fight && side === (i ? 1 : -1) ? 0.05 + Math.sin(time * 3) * 0.015 : 0; m.material.opacity += (want - m.material.opacity) * Math.min(1, dt * 4); });
    const E = g.boss; if (E && (E === B || E === W)) { const i = E === W ? 1 : 0, pc = (k) => `${Math.ceil(this.hpS[k] * 100)}%`, both = `BLOOM ${pc(0)}   WITHER ${pc(1)}`, sh = fight && this.hpS[i] < GRV.openAt + 0.005 && !E.dead && this.hpS[1 - i] >= GRV.openAt;
      E.raidSay = this.ph === PH.rise ? 'THE SISTERS RISE' : fight ? (sh ? `SHIELDED UNTIL HER SISTER IS AS HURT  -  ${both}` : side === 0 ? `STAND IN A GROVE  -  ${both}` : `${i ? 'WITHER' : 'BLOOM'} CAN BE HURT FROM HERE  -  ${both}`) : this.ph === PH.meet ? 'THEY MEET ON THE BRIDGE' : open ? 'THEY ARE OPEN  -  KILL THEM BOTH' : this.ph === PH.part ? 'THEY HEAL AND PART' : this.ph === PH.wipe ? '' : 'THEY FALL';
      E.raidClock = open ? this.openLeft : this.enrage; E.raidClockCol = open ? '#ffd24d' : this.enrage < 60 ? '#ff5a3a' : '#ffc0cc'; }
    // the rift throws back whoever steps into the thorns
    if (!P.dead && !P.chop && riftAt(px, py, -40) && P.pos.y < 300) { const e = (P.riftSide || (px >= 0 ? 1 : -1)); P.pos.copy(this.w(e * (GRV.rift + 160), py, 120)); P.vel.set(0, 0, 0); P.receiveDamage((P.maxHealth || 100) * 0.2, { pos: P.pos.clone(), who: 'Thorns' }, false); g.hud.toast('The thorns throw you back.', '#ffc0cc'); }
    else if (Math.abs(px) > GRV.rift + 40) P.riftSide = px > 0 ? 1 : -1;
  }
  run(dt) {
    const g = this.g, B = this.sis(0), W = this.sis(1), L = this.players(), alive = L.filter((p) => !p.dead);
    const bd = !B || B.dead, wd = !W || W.dead;
    if (bd && wd) { if (this.ids[0] && this.ph !== PH.dead) this.go(PH.dead); return; }
    if (bd !== wd) { const E = bd ? W : B; E.finalInv = 0; E.takeHit(1e12, E.pos, V3(0, 1, 0), false); return; }   /* they fall together */
    if (this.ph !== PH.wipe && this.ph !== PH.rise) { this.enrage -= dt; if (this.enrage <= 0) return this.wipe('THE GARDEN KEEPS YOU'); }
    const hb = B.dead ? 0 : B.health / B.maxHealth, hw = W.dead ? 0 : W.health / W.maxHealth, dmg = (B.dead ? W : B).attackDamage;
    for (const Z of g.enemies) { if (Z.dead || Z === B || Z === W) continue; const [x, y] = this.loc(Z.pos); if (riftAt(x, y, 20)) { Z.pos.x = this.c[0] + (x >= 0 ? 1 : -1) * (GRV.rift + 120); Z.vel.set(0, 0, 0); } }
    switch (this.ph) {
      case PH.rise: if (this.t > 4) { this.go(PH.fight); this.say('EACH IS HURT ONLY FROM HER SISTER’S GROVE', [1, 0.7, 0.8], 4); } return;
      case PH.fight: {
        // a Sister under a quarter shields until her twin is as hurt; one that has died leaves the other open from anywhere
        for (const [E, h, o] of [[B, hb, hw], [W, hw, hb]]) { E.finalInv = h < GRV.openAt && o >= GRV.openAt ? 999 : 0; if (h < GRV.openAt * 0.6) E.health = E.maxHealth * GRV.openAt * 0.6; }
        if (!B.dead && !W.dead && hb < GRV.openAt && hw < GRV.openAt) { this.go(PH.meet); B.finalInv = W.finalInv = 999; this.say('THEY MEET ON THE BRIDGE', [1, 0.85, 0.5]); g.audio.play('S_BossRoar', 1, 1.2); return; }
        this.moves(dt, dmg, alive, 1 + this.cycle * 0.25, B, W); this.adds(dt, 1); return; }
      case PH.meet: if (this.t > 2.6) { this.go(PH.open); this.openLeft = GRV.openT; B.finalInv = W.finalInv = 0; g.audio.play('S_Phase', 1); const H = g.hazards.ring(this.w(0, 0, 0), dmg * 0.6, 900, 5200, PETAL); if (H) H.label = 'The Sisters meet'; } return;
      case PH.open: { this.openLeft = Math.max(0, GRV.openT - this.t); this.adds(dt, 0.6); this.moves(dt, dmg, alive, 0.75, B, W);   // (NOTES 327) back to back they still use their moves on you
        // they share what is left: split evenly every moment, so neither can go without the other
        const tot = B.health + W.health; B.health = W.health = tot / 2;
        this.ringT = (this.ringT == null ? 3 : this.ringT) - dt; if (this.ringT <= 0) { this.ringT = 4.5; const H = g.hazards.ring(this.w(0, 0, 0), dmg * 0.7, 1200, 5200, this.t % 9 < 4.5 ? PETAL : ASHRING); if (H) H.label = 'The Sisters'; }   // its own clock: atk[0] is Bloom's
        if (this.openLeft <= 0) { this.go(PH.part); this.cycle++; B.finalInv = W.finalInv = 999; B.health = B.maxHealth * GRV.heal; W.health = W.maxHealth * GRV.heal; this.say('THEY HEAL AND PART', [1, 0.6, 0.7], 2.6); g.audio.play('S_BossRoar', 1, 1.4); } return; }
      case PH.part: if (this.t > 3) { this.go(PH.fight); B.finalInv = W.finalInv = 0; this.atk = [2, 3]; } return;
      default:
    }
  }
  // each Sister goes for whoever stands in her own grove (they are the ones shooting her twin); with nobody there, anybody
  moves(dt, dmg, alive, k, B, W) {
    const g = this.g; if (!alive.length) return;
    const inGrove = (e) => { const L = alive.filter((p) => { const [x] = this.loc(p.pos); return e < 0 ? x < 0 : x >= 0; }); return L.length ? L : alive; }, pick = (L) => L[Math.floor(Math.random() * L.length)];
    for (let i = 0; i < 2; i++) { const E = i ? W : B; if (E.dead) continue; this.atk[i] -= dt * k; this.atk2[i] -= dt * k; const e = i ? 1 : -1;
      if (this.atk[i] <= 0) { this.atk[i] = 3.4 + Math.random() * 1.2; const P = pick(inGrove(e)), q = P.pos.clone(); q.y = 0; if (P.vel) q.addScaledVector(V3(P.vel.x || 0, 0, P.vel.z || 0), 0.4);
        if (!i) { // thorns: one under you and a ring of them around you, going off a beat later
          const H = g.hazards.marker(q, dmg * 1.2, 300, 1.2, THORN); if (H) H.label = 'Sister Bloom’s thorns'; for (let j = 0; j < 5; j++) { const a = (j / 5) * TAU + Math.random(), p2 = q.clone().add(V3(Math.cos(a) * 560, 0, Math.sin(a) * 560)), [x2, y2] = this.loc(p2); if (riftAt(x2, y2, 60) || Math.abs(x2) > GRV.hx - 100 || Math.abs(y2) > GRV.hy - 100) continue; const H2 = g.hazards.marker(p2, dmg * 1.0, 240, 1.7, THORN); if (H2) H2.label = 'Sister Bloom’s thorns'; } }
        else { // a wall of ash crossing her grove from her side to the rift, one gap in it
          const gap = (Math.random() - 0.5) * GRV.hy * 1.5; for (let c = 0; c < 3; c++) { const x = GRV.hx - 700 - c * 1150; for (let y = -GRV.hy + 250; y < GRV.hy - 100; y += 430) { if (Math.abs(y - gap) < 520) continue; const H = g.hazards.marker(this.w(x, y, 0), dmg * 1.1, 250, 1.5 + c * 0.65, ASH); if (H) H.label = 'Sister Wither’s ash'; } } this.atk[i] += 1.5; } }
      if (this.atk2[i] <= 0) { this.atk2[i] = 8 + Math.random() * 3;
        if (!i) { // blood-blossoms: three thrown where people stand, each lying there and bursting three times
          for (let j = 0; j < 3; j++) { const P = pick(alive), q = P.pos.clone().add(V3((Math.random() - 0.5) * 500, 0, (Math.random() - 0.5) * 500)); q.y = 0; const [x2, y2] = this.loc(q); if (riftAt(x2, y2, 60)) continue; for (let b = 0; b < 3; b++) { const H = g.hazards.marker(q, dmg * 0.9, 290, 1.5 + b * 1.25, BLOSSOM); if (H) H.label = 'Sister Bloom’s blossoms'; } } }
        else { const H = g.hazards.ring(this.heartWorld(1).setY(0), dmg * 0.8, 1000, 6000, ASHRING); if (H) H.label = 'Sister Wither’s ash'; } }
    }
  }
  adds(dt, k) {
    const g = this.g, D = this.D; this.addT -= dt * k; if (this.addT > 0) return; this.addT = 8;
    const more = g.net.role === 'host' ? g.net.ghosts.size : 0, cap = 8 + more * 4, live = g.enemies.filter((Z) => !Z.dead && !Z.isBoss).length; if (live >= cap) return;
    const R = D.roster || { f: [0], o: [] }, pool = R.f.concat(R.o);
    for (let i = 0; i < 2 + more; i++) { const e = Math.random() < 0.5 ? -1 : 1, at = this.w(e * (900 + Math.random() * 2600), (Math.random() - 0.5) * GRV.hy * 1.6, 90); const Z = g.spawnEnemy(pool[Math.floor(Math.random() * pool.length)] || 0, at, false, -1, 1, 1, 0, false); if (Z) { Z.emerge = 1.2; g.fx.dust(at, lin(0.5, 0.3, 0.35), 90); } }
  }
  wipe(text) { const g = this.g; this.go(PH.wipe); this.say(text, [1, 0.25, 0.2], 4); for (const x of [-3000, -1200, 1200, 3000]) for (const y of [-1800, 0, 1800]) g.hazards.marker(this.w(x, y, 0), 1e6, 1500, 3, THORN); }
  state() { return [this.ph, Math.round(this.t * 10) / 10, Math.round(this.enrage), Math.round((this.openLeft || 0) * 10) / 10, this.ids, this.cycle]; }
  sync(d) {
    if (!Array.isArray(d)) return;
    const ph = d[0] | 0; if (ph !== this.ph) { this.ph = ph; this.t = +d[1] || 0; }
    this.enrage = +d[2] || 0; this.openLeft = +d[3] || 0; if (Array.isArray(d[4])) this.ids = d[4].slice(0, 2).map((x) => x | 0); this.cycle = d[5] | 0;
    for (const Z of this.g.enemies) if (this.ids.includes(Z.id)) Z.sideGuard = true;
  }
}
