// The Mother Mold (NOTES 379): a fungus the size of a hill, risen out of the dark past the edge of a stone island. She is not in
// the room with you: she leans over it. Her hands come down on you and, for a while, they stay down.
//   - Each arm carries two gold sacs. When a hand has struck it is stuck fast and they swell: shoot them. Lose both and that arm is
//     finished; lose both arms and she topples onto the island with her chest open.
//   - Then she hauls herself up, throws you back with a wave, and the arms heal. At two thirds and at one third of her life she
//     changes: more hands, more at once, and at the last she comes half onto the island herself.
// beh.js has what the four Behemoths share: the marks on the floor, the moves and their clocks, the sacs.
import * as THREE from 'three';
import { DATA } from './data.js';
import { Geo, wob } from './propkit.js';
import { toonMaterial } from './render.js';
import { loadRig, Rigged } from './rigged.js';
import { Fight, Sac, glowMat, V3, TAU, clamp, rnd, ss, eout, ein, seg, YEL, GOLD } from './beh.js';

// the layout, in the room's own frame (x across, y along it, z up; the King is toward -y)
export const RAID = { isle: [0, 1600], R: 3500, cause: 900, king: [0, -4400], pyres: [[-2750, 1000], [2750, 1000], [-1500, 4300]], plate: 330, enrage: 480, dmgT: 22, finalT: 30, finalAt: 0.12 };
export const walkable = (x, y) => Math.hypot(x - RAID.isle[0], y - RAID.isle[1]) < RAID.R || (Math.abs(x) < RAID.cause && y > RAID.isle[1] + RAID.R - 600);

// ---------------------------------------------------------------- the King's body, sculpted
const STONE = 0x4a4438, STONE2 = 0x5c5440, BONE = 0xe2d6bc, BONE2 = 0xc6b696, CROWN = 0xa4432a, CLOTH = 0x2a2218, CAV = 0x0e0a06;
function mesh(build) {
  const G = new Geo(); build(G); const { pos, col, idx } = G.out(), v = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) { v[i] = pos[i]; v[i + 1] = pos[i + 2]; v[i + 2] = pos[i + 1]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, toonMaterial({ vcol: true, double: true })); m.frustumCulled = false; return m;
}
const cracked = (base, glow) => (nx, ny, nz) => { const w = wob(nx * 7 + nz * 3, ny * 5 - nz * 2); return Math.abs(w) < 0.045 ? glow : w > 0.45 ? STONE2 : base; };
// ---------------------------------------------------------------- the Mother Mold's body (NOTES 228)
// Rebuilt as what she is: a fungus the size of a hill. A fluted pale stalk comes up out of the dark with a skirt round
// it; a dark, cracked trunk of a chest with the front broken open on the heart, pale gill-blades across the hole; shelves
// of bracket fungus for shoulders; a long pale face under a great red cap with a veil of threads behind it; and arms of
// three roots twisted together, with a knot at each joint, shelf fungus along the top, and a hand with four long clawed
// fingers and a thumb. Every piece is built to its exact length so the joints meet, and all of it is made here (the old
// sculpt was a 6.7 MB download whose bones were longer than the arm they were fitted to).
const MOLD = 0x2b3320, MOLD2 = 0x3d4a2a, STALK = 0xd9cfa9, STALK2 = 0xb9ad86, CAPC = 0xa4432a, CAPD = 0x74281a, GILL = 0xe6dcc0, GILL2 = 0xc4b48e, WART = 0xeee6cf, CLAW = 0xe8dcc0, GLOWC = 0x9ae048;
export const ARM = { A: 3300, B: 3100, H: 1500 };   // upper arm, forearm, hand (wrist to fingertip), in world units
const shelfCol = (nx, ny, nz) => (nz > 0.25 ? (wob(nx * 9, ny * 9) > 0.55 ? WART : CAPC) : nz > -0.2 ? CAPD : GILL);
function torsoMesh() {
  return mesh((G) => {
    const bark = (nx, ny, nz) => { const w = wob(nx * 9 + nz * 4, ny * 6 - nz * 3); return Math.abs(w) < 0.012 ? GLOWC : w > 0.5 ? MOLD2 : MOLD; };   // dark bark with hair-thin lit cracks
    G.lathe([[1250, -3200], [900, -2300], [700, -1300], [600, -400], [560, 120], [600, 420]], (k) => (k % 2 ? STALK : STALK2), 30, [0, -40, 0], [1, 0.82]);   // the stalk
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU, c = Math.cos(a), sn = Math.sin(a) * 0.82; G.tube([[c * 1230, sn * 1230 - 40, -3100], [c * 720, sn * 720 - 40, -1400], [c * 590, sn * 590 - 40, -200], [c * 575, sn * 575 - 40, 380]], (t) => 54 - t * 14, k % 2 ? STALK2 : STALK, { S: 6, M: 14 }); }   // its flutes
    G.surf((u, v) => { const a = u * TAU, r = 570 + v * 330, z = 440 - v * v * 520 + Math.sin(a * 11) * 30 * v; return [Math.cos(a) * r, Math.sin(a) * r * 0.82 - 40, z]; }, 0, 1, 56, 0, 1, 6, (u, v) => (v > 0.8 ? STALK2 : Math.sin(u * TAU * 28) > 0.2 ? GILL2 : STALK2), true);   // the skirt
    G.blob(0, -40, 760, 660, 470, 500, bark, { e: 2.4, nu: 28, nv: 14 });
    G.blob(0, -60, 1380, 1080, 590, 650, bark, { e: 2.6, nu: 34, nv: 18, warp: (x, y, z) => [x, y > 200 && Math.abs(x) < 520 && Math.abs(z) < 420 ? y - (1 - Math.abs(x) / 520) * 270 : y, z] });
    G.blob(0, 330, 1320, 430, 140, 430, CAV, { e: 2.2, nu: 18, nv: 12 });                              // the cavity the heart hangs in
    for (let k = 0; k < 7; k++) { const z = 980 + k * 105, w = 500 - Math.abs(k - 3) * 36; G.tube([[-w - 170, 290, z + 46], [-w * 0.6, 470, z], [0, 525, z - 30], [w * 0.6, 470, z], [w + 170, 290, z + 46]], (t) => 30 - Math.abs(t - 0.5) * 22, k % 2 ? GILL : GILL2, { S: 6 }); }   // gill-blades across it
    G.tube([[0, 470, 900], [0, 545, 1320], [0, 470, 1740]], 38, GILL, { S: 8 });
    for (const e of [-1, 1]) {
      for (let k = 0; k < 4; k++) { G.blob(e * (1020 + k * 80), -70 + k * 26, 1560 + k * 130, 620 - k * 105, 540 - k * 95, 78 - k * 6, shelfCol, { e: 2.3, nu: 26, nv: 8 }); }   // shelves of bracket fungus for a shoulder
      for (let k = 0; k < 5; k++) { const b = G.n; G.lathe([[46, 0], [34, 150], [0, 330]], GILL2, 8); G.place(b, { x: e * (760 + k * 130), y: -330 + k * 30, z: 1900 - k * 60, roll: -e * (14 + k * 10), pitch: -24 }); }
      G.blob(e * 780, -80, 520, 300, 330, 300, MOLD2, { e: 2.4 });
      for (let k = 0; k < 5; k++) G.blob(e * (640 + ((k * 137) % 300)), 330 + ((k * 61) % 80), 560 + k * 95, 90 + (k % 3) * 30, 70, 26, shelfCol, { e: 2.2, nu: 12, nv: 6 });   // small brackets up the flank
    }
    // the back: a hump, and the mantle of threads hanging from it
    G.blob(0, -420, 1500, 760, 360, 560, MOLD2, { e: 2.2, nu: 22, nv: 12 });
    for (let k = 0; k < 9; k++) { const x = -800 + k * 200; G.blob(x, -640 - (k % 3) * 40, 1700 - Math.abs(k - 4) * 90, 130, 120, 60, shelfCol, { e: 2.2, nu: 12, nv: 6 }); }
    G.surf((u, v) => { const x = (u - 0.5) * 2400, fold = Math.sin(u * 34) * 46 * v, z = 1960 - v * (1900 + wob(u * 9) * 320); return [x * (1 - 0.14 * v), -500 - 250 * v + fold, z]; }, 0, 1, 52, 0, 1, 12, (u, v) => (v > 0.8 && wob(u * 21) > 0 ? CAV : Math.sin(u * 90) > 0.6 ? MOLD2 : MOLD));
    for (let k = 0; k < 14; k++) { const x = -1150 + k * 177, L = 500 + ((k * 211) % 700); G.tube([[x, -760, 300 + (k % 3) * 120], [x + 20, -800, 300 - L * 0.5], [x - 10, -790, 300 - L]], (t) => 16 - t * 12, GILL2, { S: 5, M: 8 }); }   // threads hanging off its hem
    G.tube([[0, -30, 1900], [0, 30, 2160]], 290, bark, { S: 16 });                                       // the neck
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; G.blob(Math.cos(a) * 330, Math.sin(a) * 300 - 20, 1990 + (k % 2) * 30, 120, 110, 44, shelfCol, { e: 2.2, nu: 12, nv: 6 }); }   // a ruff of small caps
  });
}
// the head, origin at the top of the neck: a long pale face (eye pits, a slit of a nose, a hung jaw with teeth) under a great cap
function headMesh() {
  return mesh((G) => {
    G.blob(0, 40, 330, 320, 380, 420, (nx, ny, nz) => (wob(nx * 6, nz * 7) > 0.62 ? STALK2 : STALK), { e: 2.2, nu: 26, nv: 16, warp: (x, y, z) => [x * (1 - 0.3 * Math.max(0, -z / 420)), y + (z < -100 ? 50 : 0), z] });
    for (const e of [-1, 1]) { G.blob(e * 140, 372, 385, 104, 50, 86, CAV, { e: 2.4, nu: 12, nv: 8 }); G.tube([[e * 40, 400, 470], [e * 150, 430, 500], [e * 270, 380, 450]], 22, STALK2, { S: 6, M: 6 }); G.blob(e * 250, 300, 250, 60, 90, 130, STALK2, { e: 2.4, nu: 10, nv: 8 }); }   // eye pits, heavy brows, cheekbones
    G.blob(0, 400, 250, 26, 30, 70, CAV, { e: 2 });
    G.blob(0, 210, 10, 240, 220, 120, STALK2, { e: 2.6, nu: 18, nv: 10 });                              // the jaw, hung open
    G.blob(0, 300, 100, 170, 110, 60, CAV, { e: 2.2, nu: 12, nv: 8 });
    for (let i = -3; i <= 3; i++) { G.blob(i * 50, 395, 150, 17, 13, 40, WART, { e: 3, nu: 8, nv: 4 }); G.blob(i * 46, 392, 44, 15, 12, 34, WART, { e: 3, nu: 8, nv: 4 }); }
    // the cap: a dome with warts, its rim turned down, gills underneath
    G.lathe([[0, 1330], [330, 1300], [700, 1190], [1000, 990], [1180, 760], [1230, 610], [1190, 540]], (k) => (k > 4 ? CAPD : CAPC), 40, [0, -60, 0]);
    G.lathe([[1190, 540], [900, 600], [520, 660], [300, 690]], GILL, 40, [0, -60, 0]);
    for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU, c = Math.cos(a), sn = Math.sin(a); G.tube([[c * 320, sn * 320 - 60, 684], [c * 760, sn * 760 - 60, 618], [c * 1170, sn * 1170 - 60, 548]], 12, GILL2, { S: 4, M: 4, caps: false }); }
    for (let k = 0; k < 34; k++) { const a = k * 2.399, r = 180 + ((k * 97) % 900), z = 1330 - Math.pow(r / 1230, 2) * 620, s = 50 + ((k * 31) % 60); G.blob(Math.cos(a) * r, Math.sin(a) * r - 60, z, s, s, s * 0.45, WART, { e: 2, nu: 10, nv: 6 }); }
    // the veil: threads from the rim, behind and beside the face, never in front of it
    for (let k = 0; k < 22; k++) { const a = Math.PI * 0.72 + (k / 21) * Math.PI * 1.56, c = Math.cos(a), sn = Math.sin(a), L = 380 + ((k * 173) % 620); G.tube([[c * 1150, sn * 1150 - 60, 560], [c * 1130, sn * 1130 - 60, 560 - L * 0.5], [c * 1090 + 20, sn * 1090 - 60, 560 - L]], (t) => 20 - t * 15, k % 3 ? GILL2 : GILL, { S: 5, M: 8 }); }
  });
}
// an arm bone, built along +z from 0 to len (its joints exactly at the two ends): three roots twisted round a dark core,
// a knot at each end, shelf fungus along the top (+y), and thorns on the upper arm
function boneMesh(len, r0, r1, upper) {
  return mesh((G) => {
    const R = (t) => r0 + (r1 - r0) * t;
    G.tube([[0, 0, 0], [0, 0, len]], (t) => R(t) * 0.66, MOLD, { S: 12, M: 24 });
    for (let s = 0; s < 3; s++) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, a = s * TAU / 3 + t * 3.1, q = R(t) * 0.5; pts.push([Math.cos(a) * q, Math.sin(a) * q, t * len]); }
      G.tube(pts, (t) => R(t) * 0.5 * (1 + 0.14 * Math.sin(t * 23 + s * 2)), (t) => (Math.sin(t * 60 + s) > 0.985 ? GLOWC : ((t * 17 + s) | 0) % 4 ? MOLD2 : MOLD), { S: 10, M: 40 }); }
    G.blob(0, 0, 0, r0 * 1.22, r0 * 1.22, r0 * 1.22, MOLD2, { e: 2, nu: 18, nv: 12 }); G.blob(0, 0, len, r1 * 1.25, r1 * 1.25, r1 * 1.25, MOLD2, { e: 2, nu: 18, nv: 12 });
    for (let k = 0; k < 4; k++) { const t = 0.2 + k * 0.19, r = R(t); G.blob((k % 2 ? 1 : -1) * r * 0.3, r * 0.95, len * t, r * 1.25, r * 0.95, 46, shelfCol, { e: 2.2, nu: 18, nv: 6 }); G.blob((k % 2 ? 1 : -1) * r * 0.3, r * 0.75, len * t + 90, r * 0.9, r * 0.7, 36, shelfCol, { e: 2.2, nu: 14, nv: 6 }); }
    if (upper) for (let k = 0; k < 5; k++) { const b = G.n; G.lathe([[44, 0], [30, 150], [0, 320]], GILL2, 8); G.place(b, { x: (k % 2 ? 1 : -1) * 60, y: -R(0.3) * 0.7, z: len * (0.12 + k * 0.17), roll: 110 + k * 8 }); }
  });
}
// the hand, wrist at the origin, fingertips ARM.H up +z, the palm facing +y: a knot of a wrist, a broad palm, four long
// fingers of three joints each ending in pale claws, a thumb, and small caps on the back of it
function handMesh() {
  return mesh((G) => {
    const H = ARM.H;
    G.blob(0, 0, 40, 210, 190, 170, MOLD2, { e: 2, nu: 16, nv: 10 });
    G.blob(0, -20, 380, 360, 120, 330, (nx, ny, nz) => (Math.abs(wob(nx * 8, nz * 9)) < 0.02 ? GLOWC : MOLD), { e: 2.6, nu: 22, nv: 12 });
    for (let f = 0; f < 4; f++) { const x = -270 + f * 180, L = f === 1 || f === 2 ? 1 : 0.9, z0 = 620;
      const pts = [[x, 0, z0], [x * 1.1, 26, z0 + (H - z0) * 0.36 * L], [x * 1.18, 90, z0 + (H - z0) * 0.68 * L], [x * 1.2, 190, z0 + (H - z0) * 0.9 * L], [x * 1.2, 300, z0 + (H - z0) * L]];
      G.tube(pts, (t) => 78 - t * 46, (t) => (t > 0.8 ? CLAW : ((t * 9) | 0) % 3 ? MOLD2 : MOLD), { S: 9, M: 22 });
      for (const q of [0, 1, 2]) G.blob(pts[q][0], pts[q][1] - 8, pts[q][2], 86 - q * 14, 80 - q * 12, 70 - q * 10, MOLD2, { e: 2, nu: 10, nv: 8 }); }
    { const pts = [[330, 0, 230], [520, 50, 470], [620, 170, 700], [640, 300, 840]]; G.tube(pts, (t) => 84 - t * 46, (t) => (t > 0.78 ? CLAW : MOLD2), { S: 9, M: 16 }); G.blob(pts[1][0], pts[1][1], pts[1][2], 90, 84, 76, MOLD2, { e: 2, nu: 10, nv: 8 }); }
    for (let k = 0; k < 6; k++) G.blob(-240 + ((k * 137) % 480), -120, 200 + ((k * 89) % 380), 70 + (k % 3) * 22, 34, 60 + (k % 2) * 20, (nx, ny, nz) => (ny < -0.2 ? CAPC : GILL), { e: 2.2, nu: 12, nv: 6 });
  });
}

export { mesh as geoMesh, glowMat };
const PH = { rise: 0, fight: 1, fall: 2, down: 3, up: 4, dead: 6 };
const BREATH = [0.28, 5600];   // her breath: half its angle, and how far it goes from her
const LIP = RAID.isle[1] - RAID.R, GAP = [2.5, 1.9, 1.35], DOWN = 13;   // the island's near edge; the wait between moves by act; how long she lies
export class Raid extends Fight {
  constructor(g, D) { super(g, D); this.riseK = 0; this.kneel = 0; this.look = V3(0, 0, 0); this.shut = [0, 0]; this.dieT = 6.4; this.HS = 1; this.build(); }
  bossIdx() { return DATA.bosses.findIndex((b) => b.raid && b.name === 'The Mother Mold'); }
  bossE() { const b = this.g.boss; return b && b.boss && b.boss.raid ? b : null; }
  open() { return this.ph === PH.down; }

  // ---------------------------------------------------------------- what she is
  build() {
    const S = this.root;
    const K = (this.king = new THREE.Group()); S.add(K); this.SC = 1.7; K.scale.setScalar(this.SC);
    this.torso = new THREE.Group(); K.add(this.torso); this.torso.add(torsoMesh());
    this.head = new THREE.Group(); this.head.scale.setScalar(1.15); this.head.position.set(0, 2120, 60); this.torso.add(this.head); this.head.add(headMesh());
    this.shoulder = V3(1150, 1700, 0); this.armA = ARM.A; this.armB = ARM.B;
    this.eyes = []; for (const e of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(52, 12, 8), glowMat([0.77, 1, 0.35])); m.scale.set(1.5, 0.42, 0.6); m.rotation.z = e * 0.3; m.position.set(e * 140, 385, 400); this.head.add(m); this.eyes.push(m); }
    this.heart = new THREE.Group(); this.heart.position.set(0, 1300, 330); this.torso.add(this.heart);
    this.heartCore = new THREE.Mesh(new THREE.IcosahedronGeometry(230, 2), glowMat([1, 0.8, 0.25])); this.heart.add(this.heartCore);
    this.heartHalo = new THREE.Mesh(new THREE.SphereGeometry(420, 16, 10), glowMat(GOLD, 0.2)); this.heart.add(this.heartHalo);
    this.arms = [-1, 1].map((e) => { const A = { e, i: e < 0 ? 0 : 1, up: boneMesh(ARM.A, 400, 320, true), lo: boneMesh(ARM.B, 320, 230, false), hand: handMesh(), T: null, want: null, flat: 0.75, wf: 0.75, rate: 5, dead: 0, busy: 0 }; S.add(A.up, A.lo, A.hand); return A; });
    // two sacs an arm: one on the back of the hand, one on the forearm behind it
    const on = (m, x, y, z) => () => V3(x, y, z).applyMatrix4(m.matrix), dir = (m, z) => () => V3(m.matrix.elements[8] * z, m.matrix.elements[9] * z, m.matrix.elements[10] * z);
    this.sacs = this.arms.flatMap((A, i) => [new Sac(this, i * 2, { at: on(A.hand, 0, 420, -330), r: 190, hp: 3.4, up: dir(A.hand, -1) }), new Sac(this, i * 2 + 1, { at: on(A.lo, 0, 2350, 330), r: 230, hp: 3.8, up: dir(A.lo, 1) })]);
    // (NOTES 236) the sculpted, boned body made in Blender takes over from the code-built pieces as soon as it has loaded
    loadRig('mold').then((D) => { if (!D || !this.root) return;
      try { const Rg = new Rigged(D); this.bindRig(Rg); this.HS = 1.2; this.head.scale.setScalar(1.15 * 1.16); this.king.updateMatrixWorld(true); Rg.pose(this.rigMats()); S.add(Rg.mesh); this.rig = Rg; } catch (e) { console.warn('the sculpted Mother Mold could not be fitted; the built-in body is used', e); return; }
      this.torso.children[0].visible = false; this.head.children[0].visible = false; for (const A of this.arms) { A.up.visible = false; A.lo.visible = false; A.hand.visible = false; }
      const K = 1.7 * 1.15, hp = D.points.head; D.points.eyes.forEach((p, i) => { if (this.eyes[i]) this.eyes[i].position.set((p[0] - hp[0]) / K, (p[1] - hp[1]) / K, (p[2] - hp[2]) / K); }); });
    // a pale ring of light behind her, so the shape of her reads against the dark from anywhere on the island
    { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), gr = q.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(120,90,200,0.0)'); gr.addColorStop(0.55, 'rgba(150,110,255,0.16)'); gr.addColorStop(0.78, 'rgba(200,170,255,0.5)'); gr.addColorStop(0.84, 'rgba(150,110,255,0.16)'); gr.addColorStop(1, 'rgba(120,90,200,0)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; this.halo = new THREE.Mesh(new THREE.PlaneGeometry(10500, 10500), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.halo.position.copy(this.w(0, -5900, 3900)); S.add(this.halo); }
    // her gaze: a beam from the eyes, a burning point where it meets the floor
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 1, 10, 1, true), glowMat([1, 0.25, 0.12], 0.7)); this.beam.visible = false; S.add(this.beam);
    this.beam.add(new THREE.Mesh(new THREE.CylinderGeometry(17, 17, 1, 8, 1, true), glowMat([1, 0.8, 0.6], 0.9)), new THREE.Mesh(new THREE.CylinderGeometry(110, 110, 1, 12, 1, true), glowMat([1, 0.2, 0.1], 0.16)));
    this.beamHit = new THREE.Group(); this.beamHit.visible = false; S.add(this.beamHit); this.beamHit.add(new THREE.Mesh(new THREE.SphereGeometry(95, 14, 10), glowMat([1, 0.7, 0.4], 0.8)), new THREE.Mesh(new THREE.SphereGeometry(230, 14, 10), glowMat([1, 0.28, 0.12], 0.22)));
    // the three pyres burn from the start: light to fight by
    this.fires = RAID.pyres.map(([x, y]) => { const G = new THREE.Group(); G.position.copy(this.w(x, y, 150)); S.add(G); const f1 = new THREE.Mesh(new THREE.ConeGeometry(110, 420, 10, 1, true), glowMat([1, 0.55, 0.18], 0.85)); f1.position.y = 200; const f2 = new THREE.Mesh(new THREE.ConeGeometry(60, 260, 8, 1, true), glowMat([1, 0.9, 0.5], 1)); f2.position.y = 140; G.add(f1, f2); return { G, f1, f2 }; });
    // the deep: past the island's lip the floor is gone into a dark green-black, and a slow mist of spores turns over it
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const q = cv.getContext('2d'), gr = q.createRadialGradient(256, 256, 0, 256, 256, 256);
    const r0 = RAID.R / 9000; gr.addColorStop(0, 'rgba(5,8,4,0)'); gr.addColorStop(r0 * 0.985, 'rgba(5,8,4,0)'); gr.addColorStop(r0 * 1.02, 'rgba(5,8,4,0.92)'); gr.addColorStop(1, 'rgba(3,5,2,1)');
    q.fillStyle = gr; q.fillRect(0, 0, 512, 512); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.NoColorSpace;
    const abyss = new THREE.Mesh(new THREE.PlaneGeometry(18000, 18000), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); abyss.rotation.x = -Math.PI / 2; abyss.position.copy(this.w(RAID.isle[0], RAID.isle[1], 7)); abyss.renderOrder = 1; S.add(abyss);
    const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 256; const q2 = cv2.getContext('2d');
    for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, r = 40 + Math.random() * 88, g2 = q2.createRadialGradient(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 0, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 10 + Math.random() * 26); g2.addColorStop(0, 'rgba(160,230,90,0.2)'); g2.addColorStop(1, 'rgba(160,230,90,0)'); q2.fillStyle = g2; q2.fillRect(0, 0, 256, 256); }
    const tx2 = new THREE.CanvasTexture(cv2); tx2.colorSpace = THREE.NoColorSpace;
    this.mist = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshBasicMaterial({ map: tx2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.mist.rotation.x = -Math.PI / 2; this.mist.position.copy(this.w(0, -1500, 60)); S.add(this.mist);
    this.shafts = [];
    for (const [x, y, r] of [[-900, -4300, 1100], [1300, -5000, 800]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.4, r, 7000, 18, 1, true), glowMat([0.6, 0.9, 0.45], 0.07)); m.position.copy(this.w(x, y, 3500)); S.add(m); this.shafts.push(m); }
    this.pose(0.016, 0);
  }

  // ---------------------------------------------------------------- how she stands
  // Everything the moves ask for (how far she leans, which way, where she looks) goes through sp(): she is heavy, so she starts
  // late, swings a little past, and settles.
  pose(dt, time) {
    const L = this.lean || (this.lean = { f: 0, s: 0, y: 0, hx: 0, hz: 1 }), k = this.kneel, r = ss(this.riseK), br = Math.sin(time * 0.75) * 0.022, near = this.sp('near', this.act >= 3 ? 1 : 0, 0.18, dt, 1);
    const f = this.sp('f', L.f, L.hz, dt), s = this.sp('s', L.s, L.hz * 0.8, dt), y = this.sp('y', L.y, L.hz * 0.8, dt), hx = this.sp('hx', L.hx, 1.2, dt);
    this.king.position.copy(this.w(RAID.king[0], RAID.king[1] + k * 290 + near * 520 * (1 - k), -5000 * (1 - r) + 120 - k * 1005 + Math.sin(time * 0.75) * 24 * (1 - k)));
    this.torso.rotation.set(0.05 + br + f * (1 - k) + k * 0.62, y * (1 - k * 0.7), s * (1 - k * 0.6));
    this.king.updateMatrixWorld(true); const hw = this.head.getWorldPosition(V3(0, 0, 0)), dx = this.look.x - hw.x, dz = this.look.z - hw.z;
    this.head.rotation.y = this.sp('hy', clamp(Math.atan2(dx, dz) - this.torso.rotation.y, -0.75, 0.75), 0.9, dt, 0.8); this.head.rotation.x = 0.25 + hx - f * 0.3; this.head.rotation.z = Math.sin(time * 0.5) * 0.05 - s * 0.5;
    this.king.updateMatrixWorld(true);
  }
  chest() { const p = this.torso.localToWorld(V3(0, 1250, 60)); return p; }
  mouth() { return this.head.localToWorld(V3(0, 170, 430)); }
  rigMats() { const L = [this.king.matrixWorld, this.torso.matrixWorld, this.head.matrixWorld]; for (const A of this.arms) L.push(A.up.matrix, A.lo.matrix, A.hand.matrix); return L; }
  // (NOTES 236) stand her as she was sculpted (upright at the origin, hands reaching down and forward), note every bone there, and put her back
  bindRig(Rg) {
    const K = this.king, kp = K.position.clone(), tr = this.torso.rotation.clone(), hr = this.head.rotation.clone(), keep = this.arms.map((A) => [A.flat, A.up.matrix.clone(), A.lo.matrix.clone(), A.hand.matrix.clone()]), T = Rg.D.points.bindT;
    K.position.set(0, 0, 0); this.torso.rotation.set(0, 0, 0); this.head.rotation.set(0, 0, 0); K.updateMatrixWorld(true);
    this.arms.forEach((A, i) => { A.flat = Rg.D.points.flat; this.ik(A, V3(T[i][0], T[i][1], T[i][2])); });
    Rg.bind(this.rigMats());
    K.position.copy(kp); this.torso.rotation.copy(tr); this.head.rotation.copy(hr); K.updateMatrixWorld(true);
    this.arms.forEach((A, i) => { A.flat = keep[i][0]; A.up.matrix.copy(keep[i][1]); A.lo.matrix.copy(keep[i][2]); A.hand.matrix.copy(keep[i][3]); });
  }
  // two bones from the shoulder to the hand: the elbow out and back, away from the island
  ik(A, T0) {
    // (NOTES 228) T0 is where the fingertips come down. The wrist sits back toward the shoulder and above it by how flat
    // the hand lies (A.flat: 0 hanging claw-down, 1 palm on the floor), always exactly a hand's length from T0, so the
    // fingers touch what they are meant to touch. Each piece is turned with a chosen side up (its shelf fungus, the back
    // of the hand) instead of by the shortest turn, which let it roll about its own length from frame to frame.
    const sh = this.torso.localToWorld(V3(A.e * this.shoulder.x, this.shoulder.y, this.shoulder.z)), back = V3(sh.x - T0.x, 0, sh.z - T0.z).normalize();
    const HL = ARM.H * this.HS, h = HL * (0.95 - 0.73 * A.flat), T = T0.clone().add(V3(0, h, 0)).addScaledVector(back, Math.sqrt(Math.max(0, HL * HL - h * h)));
    const a = this.armA, b = this.armB; let d = T.clone().sub(sh); const L = Math.max(Math.abs(a - b) + 10, Math.min(a + b - 10, d.length())); d.normalize();
    const pole = V3(A.e * 0.9, 0.75, -0.55).normalize(), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    const ca = (a * a + L * L - b * b) / (2 * a * L), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), el = sh.clone().addScaledVector(d, a * ca).addScaledVector(n, a * sa), wrist = sh.clone().addScaledVector(d, L);
    const X = V3(), Z = V3(), mtx = this._m || (this._m = new THREE.Matrix4());
    const seg = (m, p0, p1, ref, mirror) => { const Y = p1.clone().sub(p0).normalize(); Z.copy(ref).addScaledVector(Y, -ref.dot(Y)); if (Z.lengthSq() < 1e-6) Z.set(1, 0, 0).addScaledVector(Y, -Y.x); Z.normalize(); X.crossVectors(Y, Z); if (mirror) X.negate(); mtx.makeBasis(X, Y, Z); m.matrixAutoUpdate = false; m.matrix.copy(mtx).setPosition(p0); m.matrixWorldNeedsUpdate = true; };
    seg(A.up, sh, el, V3(0, 1, 0)); seg(A.lo, el, wrist, V3(0, 1, 0));
    // the palm faces the floor when the hand lies flat, and the island (away from her) when it hangs
    seg(A.hand, wrist, wrist.clone().add(T0.clone().sub(wrist).setLength(HL)), V3(-back.x * 0.5, -1, -back.z * 0.5), A.e < 0); if (this.HS !== 1) { const w = V3().setFromMatrixPosition(A.hand.matrix); A.hand.matrix.scale(V3(this.HS, this.HS, this.HS)).setPosition(w); }
  }

  // where a hand waits: on the island's lip either side of her, or planted in front of her when she is down; a finished one hangs in the dark
  restOf(A, time) { const k = this.kneel, x = A.e * (2500 - 500 * k), y = LIP + 780 + k * 500; if (A.dead > 0) return this.w(A.e * 3300, LIP - 900, -1700 + Math.sin(time * 0.6 + A.e) * 120); return this.w(x, y, (1 - ss(this.riseK)) * -4200 + 10); }
  // the farthest along the floor a hand can come down, on the way to (x, y): she can lean a long way, but not to the far side
  reachTo(e, x, y) { const sx = e * 1955, sy = -3350, dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy), m = 6100, k = d > m ? m / d : 1; return [sx + dx * k, sy + dy * k]; }

  animate(dt, time) {
    const L = this.lean; if (!this.mv.length) { L.f = this.kneel ? 0 : 0.04 + Math.sin(time * 0.3) * 0.03; L.s = Math.sin(time * 0.43) * 0.04; L.y = Math.sin(time * 0.27) * 0.08; L.hx = 0; L.hz = 0.45; const P = this.g.player; this.look.lerp(P.pos, Math.min(1, dt * 1.5)); }
    const wantK = this.ph === PH.fall ? ein(seg(this.t, 0.9, 1.75), 2.2) : this.ph === PH.down ? 1 : this.ph === PH.up ? 1 - ss(seg(this.t, 0.2, 2.3)) : 0; this.kneel = wantK;
    this.riseK = this.ph === PH.rise ? eout(seg(this.t, 0.6, 5), 2.2) : this.ph === PH.dead ? 1 - ein(seg(this.t, 3.4, 8), 1.6) : 1;
    if (this.ph === PH.dead) this.dying(time);
    this.pose(dt, time);
    for (const A of this.arms) { const rest = this.restOf(A, time); A.dead = this.shut[A.i]; let T = A.want || rest, fl = A.want ? A.wf : A.dead ? 0.1 : 0.78, rate = A.want ? A.rate : 3.2;
      if (!A.want && !A.dead && this.ph === PH.fight) T = T.clone().add(V3(Math.sin(time * 0.8 + A.e) * 30, Math.max(0, Math.sin(time * 1.1 + A.e * 2)) * 60, 0));
      A.T = A.T ? A.T.lerp(T, rate >= 60 ? 1 : 1 - Math.exp(-rate * dt)) : T.clone(); A.flat += (fl - A.flat) * (1 - Math.exp(-dt * (fl > A.flat ? 14 : 6))); this.ik(A, A.T); A.want = null; A.rate = 5;
      const mine = this.sacs.slice(A.i * 2, A.i * 2 + 2); for (const Q of mine) Q.open = Q.alive && this.time2 < (A.stuck || 0); }
    this.time2 = time;
    if (this.rig) { this.king.updateMatrixWorld(true); this.rig.pose(this.rigMats()); }
    // eyes: green while she waits, red as she makes to strike; the heart shut away until she is down
    const hot = this.sp('hot', this.mv.length || this.act >= 3 ? 1 : 0, 1.6, dt, 1), open = this.open() || this.ph === PH.fall, hk = this.sp('hk', open ? 1 : 0, 1.4, dt, 0.7), pulse = 1 + Math.sin(time * (open ? 9 : 3)) * (open ? 0.14 : 0.05);
    for (const m of this.eyes) { m.material.color.setRGB(0.77 + hot * 0.3, 1 - hot * 0.75, 0.35 - hot * 0.25); m.scale.set(1.5 + hot * 0.4, (0.42 + hot * 0.2) * (Math.sin(time * 0.9) > 0.985 ? 0.1 : 1), 0.6); }
    this.heart.visible = hk > 0.03; this.heartCore.scale.setScalar(pulse * (0.3 + hk)); this.heartCore.rotation.y += dt * 0.8; this.heartHalo.scale.setScalar(pulse * (0.3 + hk)); this.heartHalo.material.opacity = 0.3 * hk;
    this.mist.rotation.z += dt * 0.015; this.halo.material.color.setRGB(1 + (this.act - 1) * 0.35, 1 - (this.act - 1) * 0.28, 1 - (this.act - 1) * 0.3);
    this.fires.forEach((F, i) => { F.f1.scale.set(1 + Math.sin(time * 11 + i) * 0.08, 1 + Math.sin(time * 7 + i) * 0.12, 1); F.f2.scale.y = 1 + Math.sin(time * 13 + i) * 0.15; if (Math.random() < dt * 14) this.g.fx.add({ pos: F.G.position.clone().add(V3((Math.random() - 0.5) * 120, 220, (Math.random() - 0.5) * 120)), vel: V3((Math.random() - 0.5) * 80, 300 + Math.random() * 200, (Math.random() - 0.5) * 80), life: 1.4, size0: 14, size1: 3, c0: [1, 0.8, 0.4, 1], c1: [1, 0.3, 0.1, 1], fadeOut: 0.6, tex: 'FX_Spark', kind: 'add', glow: 1.5 }); });
    if (!this.beaming) this.beam.visible = this.beamHit.visible = false; this.beaming = false;
    const P = this.g.player; if (Math.random() < dt * 34) { const a = Math.random() * 6.28, r = 300 + Math.random() * 2200; this.g.fx.add({ pos: P.pos.clone().add(V3(Math.cos(a) * r, 400 + Math.random() * 900, Math.sin(a) * r)), vel: V3(20 - Math.random() * 40, -60 - Math.random() * 40, 30), life: 5, size0: 7, size1: 5, c0: [0.75, 0.6, 1, 0.7], c1: [0.4, 0.3, 0.7, 0], fadeOut: 1.5, tex: 'FX_Spark', kind: 'add', glow: 0.6 }); }
  }

  // ---------------------------------------------------------------- her moves
  // a hand on you. p: side, x, y, how long it stays down
  m_slam0(M) { const [i, x, y] = M.p; M.d.mk = this.disc(x, y, 560, 1.4); this.arms[i].busy = 1; this.loud('S_Groan1', x, y - 900, 1, 0.4); }
  m_slam(M, dt) {
    const [i, x, y, hold] = M.p, A = this.arms[i], t = M.t, L = this.lean, down = this.w(x, y, 22), back = V3(this.king.position.x - down.x, 0, this.king.position.z - down.z).normalize(); if (A.dead && t < 1.2) { this.free(M, A); return; }
    if (t < 3) this.look.copy(down); A.rate = 60; A.wf = 0.1; if (!M.d.from) M.d.from = (A.T || down).clone();
    const top = down.clone().add(V3(0, 2350, 0)).addScaledVector(back, 850);
    if (t < 0.8) { const u = eout(t / 0.8, 2.6); A.want = M.d.from.clone().lerp(top, u).add(V3(0, Math.sin(u * Math.PI) * 500, 0)); L.f = -0.16; L.s = -A.e * 0.1; L.y = A.e * 0.16; L.hz = 0.8; L.hx = -0.1; }
    else if (t < 1.2) { const u = (t - 0.8) / 0.4; A.want = top.clone().add(V3(Math.sin(t * 40) * 14, u * 190, 0)).addScaledVector(back, u * 160); L.f = -0.2; }
    else if (t < 1.4) { const u = ein((t - 1.2) / 0.2, 2.4); A.want = top.clone().add(V3(0, 190, 0)).addScaledVector(back, 160).lerp(down, u); A.wf = 1; L.f = 0.4; L.s = A.e * 0.05; L.hz = 1.6; L.hx = 0.15; }
    else if (t < 1.4 + hold) { A.want = down.clone(); A.wf = 1; L.f = 0.36; L.hz = 0.7; if (t > 1.7) A.want.y += Math.max(0, Math.sin(t * 17)) * 16; }
    else if (t < 2.2 + hold) { const u = (t - 1.4 - hold) / 0.8; A.want = down.clone().add(V3(0, ein(u, 2) * 900, 0)).lerp(this.restOf(A, t), ein(u, 3)); A.wf = 0.4; A.rate = 9; L.f = 0.1; L.hz = 0.5; }
    else return this.free(M, A);
    if (this.on(M, 1.4)) { this.thud(x, y, 620, [0.5, 0.46, 0.36], 1.25); this.crack(x, y, 760); this.hitDisc(x, y, 560, 1.25, 'The Mother’s hand', 900); this.wave(x, y, 0.55, 1250, this.act > 1 ? 2100 : 1500, 'The Mother’s hand'); A.stuck = this.time2 + hold + 0.25; this.hint('sac', 'HER HAND IS STUCK  -  SHOOT THE GOLD SACS', 4, 3); }
  }
  free(M, A) { M.done = true; A.busy = 0; }
  // an arm dragged round in a great arc: jump the wrist, or be inside it or beyond it. p: side, how far out
  m_sweep0(M) { const [i, R] = M.p, A = this.arms[i]; A.busy = 1; const o = this.arcO(A.e); M.d.mk = this.cone(o[0], o[1], Math.PI / 2 - A.e * 0.02, 0.98, R + 150, 1.5, { r0: R - 1500, col: YEL }); this.hint('jump', 'YELLOW  -  JUMP IT', 3.2, 2); this.roar(0.7, 0.8); }
  arcO(e) { return [e * 1500, -3500]; }
  m_sweep(M, dt) {
    const [i, R] = M.p, A = this.arms[i], t = M.t, L = this.lean, o = this.arcO(A.e), at = (a) => this.w(o[0] + Math.sin(a) * R, o[1] + Math.cos(a) * R, 26), a0 = A.e * 0.98, a1 = -A.e * 0.98; if (A.dead && t < 1.2) return this.free(M, A);
    A.rate = 60; A.wf = 0.86; if (!M.d.from) M.d.from = (A.T || at(a0)).clone(); this.look.copy(this.w(0, 600, 0));
    if (t < 0.85) { const u = eout(t / 0.85, 2.4); A.want = M.d.from.clone().lerp(at(a0 * 1.05).add(V3(0, 700, 0)), u); L.f = 0.05; L.y = A.e * 0.42; L.s = -A.e * 0.12; L.hz = 0.8; }
    else if (t < 1.5) { const u = (t - 0.85) / 0.65; A.want = at(a0 * (1.05 + 0.1 * u)).add(V3(0, 700 * (1 - ein(Math.min(1, u * 1.6), 2)), 0)); L.y = A.e * 0.5; if (this.on(M, 1.25)) this.thud(...this.loc(A.want), 420, [0.5, 0.46, 0.36], 0.7); }
    else if (t < 2.75) { const u = (t - 1.5) / 1.25, e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), a = a0 * 1.15 + (a1 - a0 * 1.15) * e; M.d.a = a; A.want = at(a); L.f = 0.34; L.y = A.e * 0.5 - A.e * 1.0 * e; L.s = A.e * 0.1; L.hz = 1.6;
      const M0 = this.my(); { const px = M0.x - o[0], py = M0.y - o[1], r = Math.hypot(px, py), d = (a - Math.atan2(px, py)) * A.e; if (r > R - 1500 && r < R + 190 && d > 0) this.bar = Math.min(this.bar, d / 2.4); }
      const dx = M0.x - o[0], dy = M0.y - o[1], r = Math.hypot(dx, dy), pa = Math.atan2(dx, dy), da = (pa - a) * A.e, prev = M.d.pa; M.d.pa = da; if (!M.d.hit && r > R - 1500 && r < R + 190 && prev !== undefined && (Math.abs(da) * r < 170 || (prev < 0) !== (da < 0)) && Math.abs(da) < 0.4 && M0.feet < 105) M.d.hit = this.hurt(0.95, 'The Mother’s arm', M0.x + A.e * 200, M0.y, 1100);
      for (let k = 0; k < 3; k++) if (Math.random() < dt * 40) { const rr = R - Math.random() * 1400, p = this.w(o[0] + Math.sin(a) * rr, o[1] + Math.cos(a) * rr, 20); this.g.fx.add({ pos: p, vel: V3(rnd(-200, 200), rnd(150, 420), rnd(-200, 200)), drag: 2, life: rnd(0.5, 1), size0: 70, size1: 190, rot: Math.random() * 360, c0: [0.62, 0.56, 0.44, 0.6], c1: [0.5, 0.46, 0.36, 0], fadeOut: 0.6, tex: 'FX_Smoke' }); }
      if (Math.random() < dt * 9) this.g.shakeAt(A.want, 700); if (this.on(M, 1.55)) this.loud('S_Slam', ...this.loc(A.want), 1, 0.4); }
    else if (t < 4.7) { if (this.on(M, 2.76)) { A.stuck = this.time2 + 1.9; } A.want = at(a1); A.wf = 1; L.y = -A.e * 0.4; L.hz = 0.5; }
    else if (t < 5.4) { A.want = this.restOf(A, t); A.rate = 5; } else return this.free(M, A);
  }
  // her eyes burn a line across the floor through where you stand. p: x0, y0, x1, y1 (and another line after it)
  m_gaze0(M) { const p = M.p; M.d.mk = []; for (let i = 0; i < p.length; i += 4) M.d.mk.push(this.lane(p[i], p[i + 1], p[i + 2], p[i + 3], 230, 1.35 + i * 0.3, { tail: 0.1 })); this.g.audio.play('S_Phase', 0.6, 1.6); }
  m_gaze(M) {
    const p = M.p, n = p.length / 4, t = M.t, L = this.lean, D = 0.9; L.f = 0.16; L.hx = 0.2; L.hz = 1;
    for (let j = 0; j < n; j++) { const s = 1.35 + j * 1.2, q = p.slice(j * 4, j * 4 + 4); if (t >= s - 0.7 && t < s) { this.look.copy(this.w(q[0], q[1])); }
      if (t >= s && t < s + D) { const u = (t - s) / D, x = q[0] + (q[2] - q[0]) * u, y = q[1] + (q[3] - q[1]) * u, at = this.w(x, y, 20); this.look.copy(at); this.ray(at); const w = Math.max(0, (M.was - s) / D), x0 = q[0] + (q[2] - q[0]) * w, y0 = q[1] + (q[3] - q[1]) * w;
        if (!M.d['h' + j]) M.d['h' + j] = this.hitLane(x0, y0, x + 1, y + 1, 225, 0.85, 'The Mother’s gaze', 500);
        const st = Math.floor(u * 7); if (st !== M.d.st) { M.d.st = st; this.pool(x, y, 0.35, 250, 4, 'Burning ground'); this.g.fx.fireBurst(this.w(x, y, 20), 260); this.g.shakeAt(at, 500); } } }
    if (t > 1.35 + (n - 1) * 1.2 + D) M.done = true;
  }
  ray(p) { const e = this.eyes[0].getWorldPosition(V3(0, 0, 0)).add(this.eyes[1].getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5), d = p.clone().sub(e), len = d.length(), w = 1 + Math.sin(this.time2 * 41) * 0.12; this.beaming = true; this.beam.visible = this.beamHit.visible = true; this.beam.position.copy(e).addScaledVector(d, 0.5); this.beam.scale.set(w, len, w); this.beam.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); this.beamHit.position.copy(p); this.beamHit.scale.setScalar(w); }
  // she draws a breath, and lets half the island have it. p: which way
  // (NOTES 438, the user: too large) a cone a third the size it was: 32 degrees, and it stops short of the far end of the island
  m_breath0(M) { const a = M.p[0]; M.d.mk = this.cone(0, LIP - 700, a, BREATH[0], BREATH[1], 2.1, { tail: 1.6 }); this.roar(0.6, 1.5); }
  m_breath(M, dt) {
    const a = M.p[0], t = M.t, L = this.lean, g = this.g, m = this.mouth(), tgt = this.w(Math.cos(a) * 4200, LIP - 700 + Math.sin(a) * 4200, 0); this.look.copy(tgt); L.hz = 0.7;
    if (t < 1.9) { L.f = -0.2; L.hx = -0.35; for (let k = 0; k < 3; k++) if (Math.random() < dt * 60) { const p = m.clone().add(V3(rnd(-1600, 1600), rnd(-900, 900), rnd(300, 2200))), v = m.clone().sub(p); g.fx.add({ pos: p, vel: v.multiplyScalar(1.6), life: 0.6, size0: 60, size1: 10, c0: [0.75, 1, 0.4, 0.2], c1: [0.9, 1, 0.5, 0.9], tex: 'FX_Spark', kind: 'add', glow: 1.4 }); } }
    else if (t < 3.7) { L.f = 0.42; L.hx = 0.05; L.hz = 1.3; if (this.on(M, 2.1)) { this.roar(1, 0.5); g.audio.play('S_Flame', 1, 0.5); }
      for (let k = 0; k < 4; k++) if (Math.random() < dt * 75) { const b = a + rnd(-0.22, 0.22), v = V3(Math.cos(b), 0, Math.sin(b)).multiplyScalar(rnd(2500, 3900)); v.y = -m.y / 1.1; const c = rnd(0.7, 1); g.fx.add({ pos: m.clone(), vel: v, drag: 0.35, life: rnd(1.2, 1.7), size0: 150, size1: rnd(420, 700), rot: Math.random() * 360, rotVel: rnd(-90, 90), c0: [0.62 * c, 0.8 * c, 0.22 * c, 0.75], c1: [0.4 * c, 0.5 * c, 0.16 * c, 0], fadeOut: 0.5, tex: 'FX_Smoke' }); }
      M.d.next = M.d.next ?? 2.15; if (t >= M.d.next && t < 3.6) { M.d.next += 0.35; const Q = this.my(), dx = Q.x, dy = Q.y - (LIP - 700), an = Math.atan2(dy, dx); if (Math.hypot(dx, dy) < BREATH[1] && Math.abs(Math.atan2(Math.sin(an - a), Math.cos(an - a))) < BREATH[0]) this.hurt(0.27, 'The Mother’s breath', 0, LIP - 700, 0); } }
    else M.done = true;
  }
  // her cap shakes and throws off puffballs (beh.js)
  rainFrom() { return this.head.localToWorld(V3(rnd(-500, 500), 900, 100)); }
  m_rain(M) { const L = this.lean; L.f = -0.05; L.s = Math.sin(M.t * 13) * 0.07 * Math.max(0, 1 - M.t / 2.2); L.hz = 2.2; super.m_rain(M); }
  // both palms, one each side of you, and then together. p: y
  m_clap0(M) { const y = M.p[0], x = M.p[1]; for (const A of this.arms) A.busy = 1; M.d.mk = this.lane(x - 1700, y, x + 1700, y, 430, 1.6); this.roar(0.6, 1); }
  m_clap(M) {
    const [y, x] = M.p, t = M.t, L = this.lean; if (this.arms.some((A) => A.dead) && t < 1.3) { this.arms.forEach((A) => { A.busy = 0; }); M.done = true; return; }
    this.look.copy(this.w(x, y)); L.hz = 1; L.f = t < 1.35 ? 0.1 : 0.42;
    for (const A of this.arms) { A.rate = 60; A.wf = 0.62; const d = M.d['f' + A.i] || (M.d['f' + A.i] = (A.T || V3(0, 0, 0)).clone()), wide = this.w(x + A.e * 1750, y, 60), shut = this.w(x + A.e * 210, y, 60);
      if (t < 0.9) A.want = d.clone().lerp(wide.clone().add(V3(0, 500, 0)), eout(t / 0.9)); else if (t < 1.38) A.want = wide.clone().add(V3(A.e * 260 * ((t - 0.9) / 0.48), 500 * (1 - ein((t - 0.9) / 0.3)), 0)); else if (t < 1.6) A.want = wide.clone().add(V3(A.e * 260, 0, 0)).lerp(shut, ein((t - 1.38) / 0.22, 2)); else if (t < 3.7) A.want = shut; else { A.want = this.restOf(A, t); A.rate = 5; } }
    if (this.on(M, 1.6)) { this.thud(x, y, 560, [0.5, 0.46, 0.36], 1.4); this.hitLane(x - 1700, y, x + 1700, y, 430, 1.35, 'The Mother’s hands', 900); this.wave(x, y, 0.55, 1300, 2000, 'The Mother’s hands'); for (const A of this.arms) A.stuck = this.time2 + 2.2; }
    if (t > 4.3) { for (const A of this.arms) A.busy = 0; M.done = true; }
  }
  // she rears and screams: the change of an act
  m_scream0() { this.roar(1.2, 0.45); this.g.audio.play('S_Phase', 1); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.12); }
  m_scream(M, dt) { const L = this.lean, t = M.t; this.look.copy(this.g.player.pos); L.hz = 1.1; L.f = t < 0.5 ? 0.25 : t < 2.2 ? -0.24 : 0.3; L.hx = t > 0.5 && t < 2.2 ? -0.5 + Math.sin(t * 50) * 0.03 : 0.1; for (const A of this.arms) if (!A.dead) { A.rate = 7; A.wf = 0; A.want = t < 2.2 ? this.w(A.e * 3300, LIP - 300, 3600 + Math.sin(t * 40) * 40) : null; }
    if (t > 0.5 && t < 2.2) { if (Math.random() < dt * 12) this.g.shakeAt(this.g.player.pos, 300); if (this.on(M, 0.5) || this.on(M, 1.1) || this.on(M, 1.7)) { const m = this.mouth(); this.g.fx.add({ pos: m, life: 0.7, size0: 300, size1: 6000, c0: this.act >= 3 ? [1, 0.35, 0.2, 0.6] : [0.8, 0.7, 1, 0.5], c1: [0.5, 0.3, 0.8, 0], fadeOut: 0.6, tex: 'FX_Ring', kind: 'add', glow: 1.5 }); } } if (t > 2.6) M.done = true; }
  // the floor stays broken where a hand came down
  crack(x, y, r) { const fx = this.g.fx; fx.ground(this.w(x, y, 3), 'FX_Ring', r * 0.3, r * 1.5, [0.9, 0.85, 0.7, 0.8], 0.45); const o = new THREE.Mesh(this.crackG || (this.crackG = (() => { const v = [], ix = []; for (let k = 0; k < 11; k++) { const a0 = (k / 11) * TAU + rnd(-0.2, 0.2); let px = 0, py = 0, w = 34; for (let j = 0; j < 5; j++) { const a = a0 + rnd(-0.5, 0.5), l = 0.2 * rnd(0.7, 1.2), nx = px + Math.cos(a) * l, ny = py + Math.sin(a) * l, w2 = w * 0.68, n = v.length / 3, sx = -Math.sin(a), sy = Math.cos(a); v.push(px + sx * w / 700, 0, py + sy * w / 700, px - sx * w / 700, 0, py - sy * w / 700, nx + sx * w2 / 700, 0, ny + sy * w2 / 700, nx - sx * w2 / 700, 0, ny - sy * w2 / 700); ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); px = nx; py = ny; w = w2; } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.userData.keep = true; return g; })()), new THREE.MeshBasicMaterial({ color: 0x060805, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); o.position.copy(this.w(x, y, 8)); o.scale.setScalar(r); o.rotation.y = Math.random() * 6; o.renderOrder = 2; this.bit(14, o, (b) => { o.material.opacity = 0.85 * (1 - seg(b.t, 10, 14)); }); }

  // ---------------------------------------------------------------- the fight
  begin() { const E = this.bossOf('mold', () => this.chest(), 12.5, { r: 900, h: 3700, emerge: 4.6 }); if (!E) return; this.go(PH.rise); this.roar(1, 0.5); this.g.audio.play('S_Phase', 0.9); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.3); }
  phase(ph) { const g = this.g;
    if (ph === PH.fall) { this.stop(); for (const A of this.arms) A.busy = 0; this.roar(1.2, 0.7); g.hitstop = Math.max(g.hitstop || 0, 0.15); }
    if (ph === PH.down) { this.thud(0, LIP + 700, 1300, [0.5, 0.46, 0.36], 2.2); this.crack(0, LIP + 900, 1700); this.shout('SHE IS DOWN  -  SHOOT HER', [1, 0.8, 0.3]); }
    if (ph === PH.up) { this.roar(1, 0.8); }
    if (ph === PH.dead) { this.stop(); this.roar(1.2, 0.4); for (const m of this.marks) m.age = Math.max(m.age, m.life); }
  }
  told(k, a) { const g = this.g; if (k === 'ph') { if (!this.host) { this.ph = a | 0; this.t = 0; this.phase(this.ph); } }
    else if (k === 'pop') { const S = this.sacs[a | 0]; if (S) S.burst(); }
    else if (k === 'arm') { const i = a | 0; this.shut[i] = 1; this.mv = this.mv.filter((M) => { const mine = (M.k === 'm_slam' || M.k === 'm_sweep') ? M.p[0] === i : M.k === 'm_clap'; if (mine && M.d.mk && M.t < 1.6) M.d.mk.age = Math.max(M.d.mk.age, M.d.mk.life); return !mine; }); for (const A of this.arms) A.busy = 0; this.roar(0.9, 1.1); g.hitstop = Math.max(g.hitstop || 0, 0.1); if (!this.shut[1 - i]) this.hint('arm', 'ONE ARM LEFT', 3, 9); }
    else if (k === 'heal') { this.shut = [0, 0]; }
    else if (k === 'act') { this.act = a | 0; } }
  extra() { return this.shut.join(''); }
  extraSync(s) { s = String(s || '00'); this.shut = [+s[0] || 0, +s[1] || 0]; }
  tick(dt) { super.tick(dt); this.edge(); }
  // the deep throws back whoever goes over the edge
  edge() { const g = this.g, P = g.player, [px, py] = this.loc(P.pos); if (P.dead || walkable(px, py) || Math.hypot(px - RAID.isle[0], py - RAID.isle[1]) <= RAID.R + 80) return; const a = Math.atan2(py - RAID.isle[1], px - RAID.isle[0]), back = this.footing(Math.cos(a) * (RAID.R - 500), RAID.isle[1] + Math.sin(a) * (RAID.R - 500), RAID.isle[0], RAID.isle[1], (u, v) => walkable(u, v)); if (P.grappling) P.endGrapple(false); P.pos.copy(back);   /* (NOTES 438) it could be inside the wall by the causeway */ P.vel.set(0, 0, 0); P.receiveDamage((P.maxHealth || 100) * 0.2, { pos: back, who: 'The deep' }, false, 0, 0, false, 'The deep'); g.hud.toast('The deep throws you back.', '#c8b8ff'); }
  run(dt) {
    const g = this.g, E = this.bossE();
    if (!E) { if (this.ph !== PH.dead && this.ph !== PH.rise) this.go(PH.dead); return; }
    if (E.dead) { if (this.ph !== PH.dead) { for (const S of this.sacs) S.drop(); this.clearAdds(); this.go(PH.dead); } return; }
    this.hp = E.health / E.maxHealth;
    for (const Z of g.enemies) { if (Z.dead || Z.raidHeart) continue; const [x, y] = this.loc(Z.pos); if (!walkable(x, y)) { const a = Math.random() * 6.28, r = Math.random() * (RAID.R - 600); Z.pos.copy(this.w(Math.cos(a) * r, RAID.isle[1] + Math.sin(a) * r, Z.half + 20)); Z.vel.set(0, 0, 0); } }
    if (this.ph === PH.rise) { if (this.t > 5.2) { this.go(PH.fight); for (const S of this.sacs) S.grow(); this.cd = 0.4; } return; }
    this.adds(dt, this.ph === PH.down ? 4.5 : [3.4, 3, 2.6][this.act - 1], [20, 26, 32][this.act - 1], () => this.rimSpot(), 4);
    if (this.ph === PH.fight) {
      const act = this.hp > 0.66 ? 1 : this.hp > 0.33 ? 2 : 3; if (act > this.act && !this.mv.length) { this.tell('act', act); this.cast('m_scream'); this.cd = 2.6; }
      this.watchSacs(); for (let i = 0; i < 2; i++) if (!this.shut[i] && !this.sacs[i * 2].alive && !this.sacs[i * 2 + 1].alive) { this.tell('arm', i); E.takeHit(E.maxHealth * 0.03 / 0.3, E.pos, V3(0, 1, 0), false); this.cd = Math.max(this.cd, 0.7); }
      if (this.shut[0] && this.shut[1]) return this.go(PH.fall);
      this.cd -= dt; if (this.cd <= 0) this.next(); return; }
    if (this.ph === PH.fall) { if (this.t > 1.75) { this.go(PH.down); this.openLeft = DOWN; this.waveT = 4; } return; }
    if (this.ph === PH.down) { this.openLeft = Math.max(0, DOWN - this.t); this.waveT -= dt; if (this.waveT <= 0) { this.waveT = 4.2; this.wave(0, LIP + 500, 0.5, 1300, 6600, 'The Mother’s breath'); this.roar(0.5, 1.4); } if (this.openLeft <= 0) this.go(PH.up); return; }
    if (this.ph === PH.up) { if (this.t > 1.9 && !this.waved) { this.waved = true; this.wave(0, LIP + 300, 0.7, 1500, 7600, 'The Mother’s roar'); this.g.shakeAt(this.w(0, 0), 3000); } if (this.t > 2.8) { this.waved = false; this.tell('heal'); for (const S of this.sacs) S.grow(); this.go(PH.fight); this.cd = 0.6; } }
  }
  // which move next: never the same twice running, only with an arm she still has, more laid on top of each other as she nears her end
  next() {
    const P = this.pick(); if (!P) { this.cd = 1; return; }
    const act = this.act, free = this.arms.filter((A) => !A.busy && !this.shut[A.i]), [x, y] = this.lead(P, 0.5), far = y > 3000; this.n++;
    const L = []; if (free.length && !far) L.push('slam', 'slam', 'slam'); if (free.length && this.n > 1 && !this.has('m_sweep')) L.push('sweep', y < 2500 ? 'sweep' : 'gaze'); if (!this.has('m_gaze')) L.push('gaze', far ? 'gaze' : 'slam'); if (!this.has('m_breath') && this.n > 3 && Math.hypot(x, y - LIP + 700) < BREATH[1] - 300) L.push('breath'); if (act > 1 && free.length === 2 && y < 1400) L.push('clap', 'clap'); if (act > 1) L.push('rain'); if (far) L.push('rain');
    let k = 'gaze'; for (let q = 0; q < 8; q++) { k = L[Math.floor(Math.random() * L.length)] || 'gaze'; if (k !== this.last || k === 'slam') break; } if (k === 'slam' && !free.length) k = 'gaze'; this.last = k; this.cd = GAP[act - 1];
    const near = (e) => free.slice().sort((a, b) => Math.abs(a.e * 1955 - x) - Math.abs(b.e * 1955 - x))[e] || free[0];
    if (k === 'slam') { const A = near(0), [sx, sy] = this.reachTo(A.e, x, y), hold = [3.1, 2.8, 2.5][act - 1]; this.cast('m_slam', [A.i, Math.round(sx), Math.round(sy), hold]); const B2 = free.find((q) => q !== A); if (act > 1 && B2) { this.later(0.75, () => { const Q = this.pick(); if (!Q || B2.busy || this.shut[B2.i] || this.ph !== PH.fight) return; const [bx, by] = this.reachTo(B2.e, ...this.lead(Q, 0.5)); this.cast('m_slam', [B2.i, Math.round(bx), Math.round(by), hold]); }); this.cd += 0.6; } else this.cd += 0.9; }
    else if (k === 'sweep') { const A = near(free.length > 1 ? 1 : 0), o = this.arcO(A.e), r = clamp(Math.hypot(x - o[0], y - o[1]) + 700, 3700, 5900); this.cast('m_sweep', [A.i, Math.round(r)]); this.cd += 1.3; }
    else if (k === 'gaze') { const one = (Q) => { const [qx, qy] = Q ? this.lead(Q, 0.3) : [x, y], a = Math.random() * TAU, d = 1500, c = (u, v) => { const r = Math.hypot(u, v - RAID.isle[1]), m = RAID.R - 200; return r > m ? [u * m / r, RAID.isle[1] + (v - RAID.isle[1]) * m / r] : [u, v]; }; return [...c(qx - Math.cos(a) * d, qy - Math.sin(a) * d), ...c(qx + Math.cos(a) * d, qy + Math.sin(a) * d)].map(Math.round); }; const p = one(P); if (act > 1) p.push(...one(this.pick())); if (act > 2) p.push(...one(this.pick())); this.cast('m_gaze', p); this.cd += act > 1 ? 1 : 0.2; }
    else if (k === 'breath') { this.cast('m_breath', [Math.round(Math.atan2(y - LIP + 700, x) * 100) / 100]); this.cd += act > 1 ? 0.6 : 2; }
    else if (k === 'rain') { const p = this.rainAt(7 + act * 2, walkable); if (p.length) this.cast('m_rain', p); this.cd += 0.5; }
    else if (k === 'clap') { this.cast('m_clap', [Math.round(clamp(y, -1300, 1400)), Math.round(clamp(x, -1500, 1500))]); this.cd += 1.8; }
  }
  rimSpot(r = RAID.R - 400) { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 4.6, x = RAID.isle[0] + Math.cos(a) * r, y = RAID.isle[1] + Math.sin(a) * r; const p = this.g.findFreeLocationNear(this.w(x, y, 0), 0, 300); if (p) return p.add(V3(0, 90, 0)); } return null; }
  // her end: a scream, she comes down across the island, and slides back into the dark with her nails in the stone
  dying(time) { const t = this.t, L = this.lean; L.hz = 0.9; this.kneel = t < 1.5 ? 0 : ein(seg(t, 1.5, 2.4), 2.2) * (1 - 0.35 * seg(t, 3.4, 8)); L.f = t < 1.5 ? -0.3 : 0; L.hx = t < 1.5 ? -0.5 : 0.35; L.s = seg(t, 2.4, 7) * 0.3; this.look.copy(this.w(0, 3000));
    for (const A of this.arms) { A.rate = 8; A.wf = t < 1.5 ? 0 : 1; const s = ein(seg(t, 3.4, 8), 1.5); A.want = t < 1.5 ? this.w(A.e * 2600, LIP, 3200 + Math.sin(t * 45) * 50) : this.w(A.e * (2100 + s * 300), LIP + 1300 - s * 2400, 20 - Math.max(0, s - 0.45) * 7000); if (t > 3.4 && t < 6 && Math.random() < 0.3) this.g.fx.dust(A.want, [0.5, 0.46, 0.36], 160); }
    if (!this.d1 && t > 2.4) { this.d1 = true; this.thud(0, LIP + 700, 1500, [0.5, 0.46, 0.36], 2.4); this.crack(0, LIP + 900, 1900); } }
}
