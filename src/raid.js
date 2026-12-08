// The Mother Mold (once the Hollow King): the last fight of the Descent, built the way a raid's final encounter is built.
//   - It is enormous and it is not in the room with you: a god rising out of the dark past the edge of a stone island,
//     its hands coming down onto the island to crush whoever it is looking at, its eyes raking the floor.
//   - It cannot be hurt until you have done the encounter's work: its Bearers come up out of the deep carrying cinders;
//     kill one, take its cinder (the carrier glows and has a short fuse) and lay it in one of the three pyres. Three lit
//     pyres bring the King to its knees, its chest open at the island's edge: that is the damage phase, short and loud.
//   - When the phase ends it puts the pyres out with a shockwave you jump, rises, and the work starts again.
//   - At the end it has nothing left to protect: a final stand on a clock. Let the clock run out, or let the long clock
//     (the whole fight's) run out, and the deep takes everyone.
// The host runs the fight; every machine draws the King and animates its arms from the hazards it lays down (they are
// sent to everyone already), and the rest (phase, pyres, cinders, who carries them, the clocks) rides in the Descent's
// state. Everything dangerous is a hazard, so a guest dodges exactly what the host sees.
import * as THREE from 'three';
import { DATA, lin } from './data.js';
import { Geo, wob } from './propkit.js';
import { toonMaterial } from './render.js';
import { loadRig, Rigged } from './rigged.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
// the layout, in the room's own frame (x across, y along it, z up; the King is toward -y)
export const RAID = { isle: [0, 1600], R: 3500, cause: 900, king: [0, -4400], pyres: [[-1900, 500], [1900, 500], [0, 3800]], plate: 330, enrage: 480, dmgT: 22, finalT: 30, finalAt: 0.12 };
export const walkable = (x, y) => Math.hypot(x - RAID.isle[0], y - RAID.isle[1]) < RAID.R || (Math.abs(x) < RAID.cause && y > RAID.isle[1] + RAID.R - 600);
const SLAM = [0.62, 0.22, 1], BEAM = [1, 0.3, 0.75], PURGE = [0.75, 0.6, 1], SWEEP = [0.7, 0.3, 0.95];
const same = (a, b) => a && Math.abs(a[0] - b[0]) < 0.02 && Math.abs(a[1] - b[1]) < 0.02 && Math.abs(a[2] - b[2]) < 0.02;
const PH = { rise: 0, gather: 1, kneel: 2, dmg: 3, purge: 4, final: 5, dead: 6, wipe: 7 };

// ---------------------------------------------------------------- the King's body, sculpted
const STONE = 0x4a4438, STONE2 = 0x5c5440, BONE = 0xe2d6bc, BONE2 = 0xc6b696, CROWN = 0xa4432a, CLOTH = 0x2a2218, CAV = 0x0e0a06;
function mesh(build) {
  const G = new Geo(); build(G); const { pos, col, idx } = G.out(), v = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) { v[i] = pos[i]; v[i + 1] = pos[i + 2]; v[i + 2] = pos[i + 1]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, toonMaterial({ vcol: true, double: true })); m.frustumCulled = false; return m;
}
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
const cracked = (base, glow) => (nx, ny, nz) => { const w = wob(nx * 7 + nz * 3, ny * 5 - nz * 2); return Math.abs(w) < 0.045 ? glow : w > 0.45 ? STONE2 : base; };
// ---------------------------------------------------------------- the Mother Mold's body (NOTES 228)
// Rebuilt as what she is: a fungus the size of a hill. A fluted pale stalk comes up out of the dark with a skirt round
// it; a dark, cracked trunk of a chest with the front broken open on the heart, pale gill-blades across the hole; shelves
// of bracket fungus for shoulders; a long pale face under a great red cap with a veil of threads behind it; and arms of
// three roots twisted together, with a knot at each joint, shelf fungus along the top, and a hand with four long clawed
// fingers and a thumb. Every piece is built to its exact length so the joints meet, and all of it is made here (the old
// sculpt was a 6.7 MB download whose bones were longer than the arm they were fitted to).
const TAU = Math.PI * 2, MOLD = 0x2b3320, MOLD2 = 0x3d4a2a, STALK = 0xd9cfa9, STALK2 = 0xb9ad86, CAPC = 0xa4432a, CAPD = 0x74281a, GILL = 0xe6dcc0, GILL2 = 0xc4b48e, WART = 0xeee6cf, CLAW = 0xe8dcc0, GLOWC = 0x9ae048;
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
export class Raid {
  constructor(g, D) {
    this.g = g; this.D = D; const A = D.A(); this.A = A; this.c = A.c;
    this.ph = PH.rise; this.t = 0; this.enrage = RAID.enrage; this.lit = [0, 0, 0]; this.cinders = []; this.bearers = []; this.bearerIds = [];
    this.kneel = 0; this.riseK = 0; this.atkT = 6; this.beamT = 16; this.addT = 4; this.bearT = 5; this.cycle = 0; this.hp = 1;
    this.build();
  }
  // the room's frame -> three.js world
  w(x, y, z = 0) { return V3(this.c[0] + x, z, this.c[1] + y); }
  loc(p) { return [p.x - this.c[0], p.z - this.c[1]]; }
  get host() { return this.g.net.role !== 'client'; }

  // ---------------------------------------------------------------- the visuals (every machine)
  build() {
    const S = (this.root = new THREE.Group()); this.g.scene.add(S);
    const K = (this.king = new THREE.Group()); S.add(K); this.SC = 1.7; K.scale.setScalar(this.SC);
    this.torso = new THREE.Group(); K.add(this.torso); this.torso.add(torsoMesh());
    this.head = new THREE.Group(); this.head.scale.setScalar(1.15); this.head.position.set(0, 2120, 60); this.torso.add(this.head); this.head.add(headMesh());
    this.shoulder = V3(1150, 1700, 0); this.armA = ARM.A; this.armB = ARM.B;
    // eyes and heart: lights you see from across the dark
    this.eyes = []; for (const e of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(52, 12, 8), glowMat([0.77, 1, 0.35])); m.scale.set(1.5, 0.42, 0.6); m.rotation.z = e * 0.3; m.position.set(e * 140, 385, 400); this.head.add(m); this.eyes.push(m); }
    this.heartAt = V3(0, 1300, 330);   // in the torso's frame (three: x, up, forward)
    this.heart = new THREE.Group(); this.heart.position.copy(this.heartAt); this.torso.add(this.heart);
    this.heartCore = new THREE.Mesh(new THREE.IcosahedronGeometry(150, 1), glowMat([0.85, 1, 0.45])); this.heart.add(this.heartCore);
    this.heartHalo = new THREE.Mesh(new THREE.SphereGeometry(230, 16, 10), glowMat([0.5, 0.9, 0.25], 0.3)); this.heart.add(this.heartHalo);
    // the arms
    this.arms = [-1, 1].map((e) => { const A = { e, up: boneMesh(ARM.A, 400, 320, true), lo: boneMesh(ARM.B, 320, 230, false), hand: handMesh(), act: null, T: null, rest: null, flat: 0.75 };
      S.add(A.up, A.lo, A.hand); return A; });
    this.reach = ARM.A + ARM.B + 900;
    // (NOTES 236) the sculpted, boned body made in Blender takes over from the code-built pieces as soon as it has loaded
    loadRig('mold').then((D) => { if (!D || !this.root) return;
      try { const Rg = new Rigged(D); this.bindRig(Rg); this.king.updateMatrixWorld(true); Rg.pose(this.rigMats()); S.add(Rg.mesh); this.rig = Rg; } catch (e) { console.warn('the sculpted Mother Mold could not be fitted; the built-in body is used', e); return; }
      this.torso.children[0].visible = false; this.head.children[0].visible = false; for (const A of this.arms) { A.up.visible = false; A.lo.visible = false; A.hand.visible = false; }
      // the eyes and the heart sit where the sculpt has them
      const K = 1.7 * 1.15, hp = D.points.head; D.points.eyes.forEach((p, i) => { if (this.eyes[i]) this.eyes[i].position.set((p[0] - hp[0]) / K, (p[1] - hp[1]) / K, (p[2] - hp[2]) / K); });
      this.heartCore.scale.setScalar(1.5); });
    // a pale ring of light behind it, so the shape of it reads against the dark from anywhere on the island
    { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), gr = q.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(120,90,200,0.0)'); gr.addColorStop(0.55, 'rgba(150,110,255,0.10)'); gr.addColorStop(0.78, 'rgba(200,170,255,0.42)'); gr.addColorStop(0.84, 'rgba(150,110,255,0.12)'); gr.addColorStop(1, 'rgba(120,90,200,0)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; this.halo = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.halo.position.copy(this.w(0, -5900, 3900)); S.add(this.halo); }
    // the beam from its eyes, and the pyres' fires, and the cinders
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 1, 10, 1, true), glowMat(BEAM, 0.8)); this.beam.visible = false; S.add(this.beam);
    this.beamCore = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 1, 8, 1, true), glowMat([1, 0.9, 1], 1)); this.beam.add(this.beamCore);
    // (NOTES 228) the gaze as one moving beam: a soft sleeve round it, a burning point where it meets the floor, and a faint line along the path it is about to take
    this.beamSleeve = new THREE.Mesh(new THREE.CylinderGeometry(130, 130, 1, 12, 1, true), glowMat(BEAM, 0.22)); this.beam.add(this.beamSleeve);
    this.beamHit = new THREE.Group(); this.beamHit.visible = false; S.add(this.beamHit); this.beamHit.add(new THREE.Mesh(new THREE.SphereGeometry(150, 14, 10), glowMat([1, 0.75, 0.95], 0.9)), new THREE.Mesh(new THREE.SphereGeometry(330, 14, 10), glowMat(BEAM, 0.3)));
    { const ring = new THREE.Mesh(new THREE.RingGeometry(200, 260, 40), glowMat([1, 0.6, 0.9], 0.8)); ring.rotation.x = -Math.PI / 2; ring.position.y = 8; this.beamHit.add(ring); this.beamRing = ring; }
    this.beamPath = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat(BEAM, 0.16)); this.beamPath.rotation.x = -Math.PI / 2; this.beamPath.visible = false; S.add(this.beamPath);
    this.fires = RAID.pyres.map(([x, y]) => { const G = new THREE.Group(); G.position.copy(this.w(x, y, 150)); S.add(G);
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(110, 420, 10, 1, true), glowMat([1, 0.55, 0.18], 0.85)); f1.position.y = 200; G.add(f1);
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(60, 260, 8, 1, true), glowMat([1, 0.9, 0.5], 1)); f2.position.y = 140; G.add(f2);
      const pl = new THREE.Mesh(new THREE.RingGeometry(RAID.plate - 30, RAID.plate, 48), glowMat([0.6, 0.85, 1], 0.7)); pl.rotation.x = -Math.PI / 2; pl.position.y = -144; G.add(pl);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(40, 10, 6), glowMat([0.6, 0.85, 1], 0.9)); ember.position.y = 30; G.add(ember);
      return { G, f1, f2, pl, ember }; });
    this.orbs = [];
    // the abyss: past the island's lip the floor is gone into a dark green-black, and a slow mist of spores turns over it
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const q = cv.getContext('2d'), gr = q.createRadialGradient(256, 256, 0, 256, 256, 256);
    const r0 = RAID.R / 9000; gr.addColorStop(0, 'rgba(5,8,4,0)'); gr.addColorStop(r0 * 0.985, 'rgba(5,8,4,0)'); gr.addColorStop(r0 * 1.02, 'rgba(5,8,4,0.92)'); gr.addColorStop(1, 'rgba(3,5,2,1)');
    q.fillStyle = gr; q.fillRect(0, 0, 512, 512); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.NoColorSpace;
    const abyss = new THREE.Mesh(new THREE.PlaneGeometry(18000, 18000), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); abyss.rotation.x = -Math.PI / 2; abyss.position.copy(this.w(RAID.isle[0], RAID.isle[1], 14)); S.add(abyss);
    const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 256; const q2 = cv2.getContext('2d');
    for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, r = 40 + Math.random() * 88, g2 = q2.createRadialGradient(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 0, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 10 + Math.random() * 26); g2.addColorStop(0, 'rgba(160,230,90,0.2)'); g2.addColorStop(1, 'rgba(160,230,90,0)'); q2.fillStyle = g2; q2.fillRect(0, 0, 256, 256); }
    const tx2 = new THREE.CanvasTexture(cv2); tx2.colorSpace = THREE.NoColorSpace;
    this.mist = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshBasicMaterial({ map: tx2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.mist.rotation.x = -Math.PI / 2; this.mist.position.copy(this.w(0, -1500, 60)); S.add(this.mist);
    // light falling from far above onto the King: two long shafts
    this.shafts = [];
    for (const [x, y, r] of [[-900, -4300, 1100], [1300, -5000, 800]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.4, r, 7000, 18, 1, true), glowMat([0.6, 0.9, 0.45], 0.07)); m.position.copy(this.w(x, y, 3500)); S.add(m); this.shafts.push(m); }
    this.pose(0);
  }
  dispose() { if (!this.root) return; this.g.scene.remove(this.root); this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); this.root = null; }

  // where the King stands and leans: riseK 0..1 brings it up out of the dark, kneel 0..1 brings it forward onto the island
  pose(time) {
    const k = ss(this.kneel), r = ss(this.riseK), br = Math.sin(time * 0.7) * 0.02;
    const base = this.w(RAID.king[0], RAID.king[1] + k * 290, -5000 * (1 - r) + 120 - k * 1005);
    this.king.position.copy(base);
    this.torso.rotation.set(0.05 + br + k * 0.62, Math.sin(time * 0.23) * 0.05 * (1 - k), 0);
    // the head finds whoever it means to crush
    const tgt = this.lookAt || this.w(0, RAID.isle[1], 0); this.king.updateMatrixWorld(true);
    const hw = this.head.getWorldPosition(V3(0, 0, 0)), dx = tgt.x - hw.x, dz = tgt.z - hw.z;
    this.head.rotation.y += (Math.max(-0.7, Math.min(0.7, Math.atan2(dx, dz))) - this.head.rotation.y) * 0.16;
    this.head.rotation.x = 0.25 + k * 0.1;
    this.king.updateMatrixWorld(true);
  }
  heartWorld() { return this.heart.getWorldPosition(V3(0, 0, 0)); }
  // the bones of the sculpted body are the parts the fight already moves: the foot of the stalk, the torso, the head, and each length of each arm
  rigMats() { const L = [this.king.matrixWorld, this.torso.matrixWorld, this.head.matrixWorld]; for (const A of this.arms) L.push(A.up.matrix, A.lo.matrix, A.hand.matrix); return L; }
  // stand her as she was sculpted (upright at the origin, hands reaching down and forward), note every bone there, and put her back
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
    const h = ARM.H * (0.95 - 0.73 * A.flat), T = T0.clone().add(V3(0, h, 0)).addScaledVector(back, Math.sqrt(Math.max(0, ARM.H * ARM.H - h * h)));
    const a = this.armA, b = this.armB; let d = T.clone().sub(sh); const L = Math.max(Math.abs(a - b) + 10, Math.min(a + b - 10, d.length())); d.normalize();
    const pole = V3(A.e * 0.9, 0.75, -0.55).normalize(), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    const ca = (a * a + L * L - b * b) / (2 * a * L), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), el = sh.clone().addScaledVector(d, a * ca).addScaledVector(n, a * sa), wrist = sh.clone().addScaledVector(d, L);
    const X = V3(), Z = V3(), mtx = this._m || (this._m = new THREE.Matrix4());
    const seg = (m, p0, p1, ref, mirror) => { const Y = p1.clone().sub(p0).normalize(); Z.copy(ref).addScaledVector(Y, -ref.dot(Y)); if (Z.lengthSq() < 1e-6) Z.set(1, 0, 0).addScaledVector(Y, -Y.x); Z.normalize(); X.crossVectors(Y, Z); if (mirror) X.negate(); mtx.makeBasis(X, Y, Z); m.matrixAutoUpdate = false; m.matrix.copy(mtx).setPosition(p0); m.matrixWorldNeedsUpdate = true; };
    seg(A.up, sh, el, V3(0, 1, 0)); seg(A.lo, el, wrist, V3(0, 1, 0));
    // the palm faces the floor when the hand lies flat, and the island (away from her) when it hangs
    seg(A.hand, wrist, wrist.clone().add(T0.clone().sub(wrist).setLength(ARM.H)), V3(-back.x * 0.5, -1, -back.z * 0.5), A.e < 0);
  }
  // where a hand rests: on the lip of the island while it stands, planted on the island while it kneels
  restOf(A) { const k = ss(this.kneel), x = A.e * (2350 - 350 * k), y = -1000 + k * 650, z = (1 - ss(this.riseK)) * -4000 + 8; return this.w(x, y, z); }   // fingertips on the island's lip either side of her; further in when she kneels
  canReach(p) { const sh = this.torso.localToWorld(V3((p.x > this.c[0] ? 1 : -1) * this.shoulder.x, this.shoulder.y, this.shoulder.z)); return sh.distanceTo(p) < this.reach * 0.96; }
  // the arms follow the slams laid down on the floor (the hazards every machine already has)
  watchHazards() {
    for (const H of this.g.hazards.list) {
      if (H.raidSeen || H.kind !== 'Marker') continue; H.raidSeen = true;
      if (same(H.color, SLAM)) { const [x] = this.loc(H.pos), A = this.arms[x < 0 ? 0 : 1]; const B = this.arms[x < 0 ? 1 : 0], use = A.act && A.act.t < A.act.dur + 0.8 && !(B.act && B.act.t < B.act.dur + 0.8) ? B : A; use.act = { T: H.pos.clone(), t: 0, dur: H.delay, from: null }; this.lookAt = H.pos.clone(); }
      else if (same(H.color, BEAM)) { (this.beams || (this.beams = [])).push(H); }
      else if (same(H.color, SWEEP)) { (this.sweeps || (this.sweeps = [])).push(H); }
    }
  }
  // (NOTES 228) One moving point for a run of marks that go off one after another (the gaze's sweep, a dragged hand): it
  // is on each mark as that mark goes off and travels smoothly between them, so the beam glides instead of hopping.
  // Works from the marks alone, so a guest sees the same thing the host does. Returns { p, k } (k: 0 arriving .. 1 on) or null.
  track(key, time) {
    const L = (this[key] = (this[key] || []).filter((H) => { if (H.done || H.age >= H.life) { this[key + 'Was'] = { p: H.pos.clone(), at: time - Math.max(0, H.age - H.life) }; return false; } return true; }));
    let next = null; for (const H of L) if (!next || H.life - H.age < next.life - next.age) next = H;
    const was = this[key + 'Was'], since = was ? time - was.at : 9;
    if (next) { const rem = next.life - next.age;
      if (was && since < 0.45 && since + rem < 0.6) { const u = since / Math.max(0.001, since + rem); return { p: was.p.clone().lerp(next.pos, u), k: 1, n: L.length }; }
      if (rem < 0.45) return { p: next.pos.clone(), k: 1 - rem / 0.45, n: L.length };
      return null; }
    if (was && since < 0.22) return { p: was.p.clone(), k: 1 - since / 0.22, n: 0 };
    return null;
  }
  animate(dt, time) {
    this.watchHazards(); this.pose(time);
    const drag = this.track('sweeps', time);   // a hand being dragged across the island
    if (drag && !this.dragArm) { const [x] = this.loc(drag.p); this.dragArm = this.arms[x < 0 ? 0 : 1]; } if (!drag) this.dragArm = null;
    for (const A of this.arms) {
      const rest = this.restOf(A); let T = rest, flat = 0.78;
      if (A.act) { const a0 = A.act; flat = a0.t < a0.dur - 0.2 ? 0.12 : a0.t < a0.dur + 0.4 ? 1 : 0.6;
        // (NOTES 228) quicker: the hand whips up, hangs a beat at the top, comes down in a fifth of a second, and is gone again in under a second (it took over two)
        const a = A.act; a.t += dt; const up = a.T.clone().add(V3(0, 1700, 0)).lerp(rest, 0.12), fall = 0.2, rise = Math.max(0.25, (a.dur - fall) * 0.6);
        if (!a.from) a.from = (A.T || rest).clone();
        if (a.t < rise) T = a.from.clone().lerp(up, 1 - Math.pow(1 - a.t / rise, 3));
        else if (a.t < a.dur - fall) T = up.clone().add(V3(0, Math.sin((a.t - rise) * 9) * 40, 0));
        else if (a.t < a.dur) T = up.clone().lerp(a.T.clone().add(V3(0, 20, 0)), Math.pow((a.t - (a.dur - fall)) / fall, 2.4));
        else if (a.t < a.dur + 0.4) T = a.T.clone().add(V3(0, 20, 0));
        else if (a.t < a.dur + 0.95) T = a.T.clone().add(V3(0, 20, 0)).lerp(rest, ss((a.t - a.dur - 0.4) / 0.55));
        else A.act = null;
      }
      if (drag && A === this.dragArm) { flat = 0.2 + 0.8 * drag.k; T = drag.p.clone().add(V3(0, 30 + (1 - drag.k) * 900, 0)); A.act = null; A.T = A.T ? A.T.lerp(T, Math.min(1, dt * 14)) : T.clone(); this.lookAt = drag.p.clone(); }
      else A.T = A.T ? A.T.lerp(T, A.act ? 1 : Math.min(1, dt * 5)) : T.clone();
      A.flat += (flat - A.flat) * Math.min(1, dt * (flat > A.flat ? 16 : 6)); this.ik(A, A.T);
    }
    if (this.rig) { this.king.updateMatrixWorld(true); this.rig.pose(this.rigMats()); }
    // the beam: from its eyes to wherever the sweep has got to
    { const B = this.track('beams', time);
      if (B) { const e = this.eyes[0].getWorldPosition(V3(0, 0, 0)).add(this.eyes[1].getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5), p = B.p.clone(), d = p.clone().sub(e), w = (0.25 + 0.75 * B.k) * (1 + Math.sin(time * 41) * 0.08 + Math.sin(time * 67) * 0.05);
        this.beam.visible = true; this.beam.position.copy(e).addScaledVector(d, 0.5); this.beam.scale.set(w, d.length(), w); this.beam.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); this.beam.rotateY(time * 3);   /* (NOTES 242) spin it about its own length: adding to rotation.y turned the whole beam, so its start wandered off her eyes */
        this.beamHit.visible = true; this.beamHit.position.copy(p).add(V3(0, 30, 0)); this.beamHit.scale.setScalar(w * (1 + Math.sin(time * 30) * 0.1)); this.beamRing.scale.setScalar(1 + ((time * 2.2) % 1) * 1.6); this.beamRing.material.opacity = 0.8 * (1 - ((time * 2.2) % 1));
        this.lookAt = p.clone();
        if (B.k > 0.6 && Math.random() < dt * 60) this.g.fx.add({ pos: p.clone().add(V3((Math.random() - 0.5) * 160, 20, (Math.random() - 0.5) * 160)), vel: V3((Math.random() - 0.5) * 500, 300 + Math.random() * 600, (Math.random() - 0.5) * 500), life: 0.5, size0: 40, size1: 6, c0: [1, 0.7, 0.95, 1], c1: [1, 0.3, 0.6, 0], fadeOut: 0.3, tex: 'FX_Spark', kind: 'add', glow: 2 });
      } else { this.beam.visible = false; this.beamHit.visible = false; }
      // the path still to come: a faint band from the first mark to the last
      const L = this.beams || []; if (L.length > 3) { let a = L[0], b = L[0]; for (const H of L) { if (H.life - H.age < a.life - a.age) a = H; if (H.life - H.age > b.life - b.age) b = H; }
        const mx = (a.pos.x + b.pos.x) / 2, mz = (a.pos.z + b.pos.z) / 2, len = Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z); this.beamPath.visible = len > 300; this.beamPath.position.set(mx, 9, mz); this.beamPath.scale.set(len + 400, 150 + Math.sin(time * 9) * 30, 1); this.beamPath.rotation.z = -Math.atan2(b.pos.z - a.pos.z, b.pos.x - a.pos.x); }
      else this.beamPath.visible = false; }
    // eyes, heart, mist, fires, cinders
    const ex = this.ph === PH.dmg || this.ph === PH.final, pulse = 1 + Math.sin(time * (ex ? 9 : 3)) * (ex ? 0.18 : 0.06);
    this.heartCore.scale.setScalar(pulse * (ex ? 1.25 : 0.8)); this.heartCore.rotation.y += dt * 0.8; this.heartHalo.scale.setScalar(pulse * (ex ? 1.3 : 0.9)); this.heartHalo.material.opacity = ex ? 0.45 : 0.18;
    for (const m of this.eyes) m.material.color.setRGB(this.ph === PH.final ? 1 : 0.77, this.ph === PH.final ? 0.35 : 1, this.ph === PH.final ? 0.2 : 0.35);
    this.mist.rotation.z += dt * 0.015;
    this.fires.forEach((F, i) => { const on = !!this.lit[i]; F.f1.visible = F.f2.visible = on; F.ember.visible = !on; if (on) { F.f1.scale.set(1 + Math.sin(time * 11 + i) * 0.08, 1 + Math.sin(time * 7 + i) * 0.12, 1); F.f2.scale.y = 1 + Math.sin(time * 13 + i) * 0.15; }
      F.pl.material.color.setRGB(on ? 1 : 0.6, on ? 0.6 : 0.85, on ? 0.2 : 1); F.pl.material.opacity = on ? 0.9 : 0.45 + 0.25 * Math.sin(time * 3 + i); });
    while (this.orbs.length < this.cinders.length) { const m = new THREE.Mesh(new THREE.SphereGeometry(46, 12, 8), glowMat([1, 0.7, 0.3])); m.add(new THREE.Mesh(new THREE.SphereGeometry(110, 12, 8), glowMat([1, 0.5, 0.15], 0.3))); this.root.add(m); this.orbs.push(m); }
    this.orbs.forEach((m, i) => { const C = this.cinders[i]; m.visible = !!C; if (!C) return; const P = C.by ? this.who(C.by) : null;
      m.position.copy(P ? P.pos.clone().add(V3(0, 130, 0)) : this.w(C.x, C.y, 70 + Math.sin(time * 3 + i) * 14)); m.scale.setScalar(C.by && C.life < 6 ? 0.7 + 0.3 * Math.abs(Math.sin(time * 10)) : 1);
      if (Math.random() < dt * 20) this.g.fx.add({ pos: m.position.clone(), vel: V3((Math.random() - 0.5) * 60, 140, (Math.random() - 0.5) * 60), life: 0.6, size0: 26, size1: 4, c0: [1, 0.75, 0.3, 1], c1: [1, 0.3, 0.1, 1], fadeOut: 0.4, tex: 'FX_Spark', kind: 'add', glow: 1.5 }); });
    // ash in the air round you, and embers off the lit pyres
    const P = this.g.player; if (Math.random() < dt * 40) { const a = Math.random() * 6.28, r = 300 + Math.random() * 2200; this.g.fx.add({ pos: P.pos.clone().add(V3(Math.cos(a) * r, 400 + Math.random() * 900, Math.sin(a) * r)), vel: V3(20 - Math.random() * 40, -60 - Math.random() * 40, 30), life: 5, size0: 7, size1: 5, c0: [0.75, 0.6, 1, 0.7], c1: [0.4, 0.3, 0.7, 0], fadeOut: 1.5, tex: 'FX_Spark', kind: 'add', glow: 0.6 }); }
    this.fires.forEach((F, i) => { if (this.lit[i] && Math.random() < dt * 14) this.g.fx.add({ pos: F.G.position.clone().add(V3((Math.random() - 0.5) * 120, 220, (Math.random() - 0.5) * 120)), vel: V3((Math.random() - 0.5) * 80, 300 + Math.random() * 200, (Math.random() - 0.5) * 80), life: 1.4, size0: 14, size1: 3, c0: [1, 0.8, 0.4, 1], c1: [1, 0.3, 0.1, 1], fadeOut: 0.6, tex: 'FX_Spark', kind: 'add', glow: 1.5 }); });
  }

  // ---------------------------------------------------------------- who is in the fight
  me() { return this.g.net.me || 'me'; }
  players() { const g = this.g, L = [{ id: this.me(), pos: g.player.pos, dead: g.player.dead }]; for (const [k, G] of g.net.ghosts) if (G && G.pos) L.push({ id: k, pos: G.pos, dead: !!G.dead }); return L; }
  who(id) { return this.players().find((p) => p.id === id); }
  heartE() { const B = this.g.boss; return B && B.boss && B.boss.raid ? B : null; }

  // ---------------------------------------------------------------- the fight (host)
  begin() {
    const g = this.g, bi = DATA.bosses.findIndex((b) => b.raid); if (bi < 0) return;
    const more = g.net.role === 'host' ? g.net.ghosts.size : 0;
    const E = g.spawnEnemy(0, this.heartWorld(), false, bi, 1, 2.9 * 1.25 * (1 + 1.0 * more), 0, false);
    E.raidHeart = (dt) => this.heartTick(E, dt); E.finalInv = 999; E.emerge = 5.5; E.hitR = 330; E.hitH = 660; E.feetOffset = 330; E.radius = 330; E.half = 330;
    g.boss = E; g.bossSpawned = true; this.ph = PH.rise; this.t = 0;
    g.audio.play('S_BossRoar', 1, 0.6); g.audio.play('S_Phase', 0.9); g.hitstop = Math.max(g.hitstop || 0, 0.3);
  }
  heartTick(E, dt) { E.pos.copy(this.heartWorld()); E.vel.set(0, 0, 0); if (E.emerge > 0) E.emerge -= dt; }
  say(t, col = [0.75, 0.6, 1], d = 3) { this.g.banner(t, col, d); }
  tick(dt) {
    const g = this.g, time = g.time || 0;
    this.t += dt;
    if (this.host) this.run(dt);
    // the King's rise and kneel follow the phase on every machine
    const wantK = this.ph === PH.kneel || this.ph === PH.dmg || this.ph === PH.final ? 1 : this.ph === PH.dead ? 0.4 : 0;
    this.kneel += (wantK - this.kneel) * Math.min(1, dt * (wantK > this.kneel ? 1.8 : 1.4));
    // (NOTES 242) she stays down in the dark until the fight has begun (her heart exists), then rises once: the rise used to run
    // from the moment the level was built and start again when the fight began
    if (this.ph === PH.rise) this.riseT = this.g.boss && !this.g.boss.dead ? (this.riseT || 0) + dt : 0;
    this.riseK = this.ph === PH.rise ? Math.min(1, (this.riseT || 0) / 5) : this.ph === PH.dead ? Math.max(0, 1 - Math.max(0, this.t - 1.5) / 5) : 1;
    if (this.ph === PH.dead && this.t > 1.5) this.torso.rotation.z = Math.min(0.5, (this.t - 1.5) * 0.12);
    this.animate(dt, time);
    // the fight's words, on the boss bar
    const E = this.heartE(); if (E) {
      E.raidImmune = !(this.ph === PH.dmg || this.ph === PH.final);
      const n = this.lit.reduce((a, b) => a + b, 0), carry = this.cinders.find((C) => C.by === this.me());
      E.raidSay = this.ph === PH.rise ? 'IT RISES' : this.ph === PH.gather ? (carry ? `YOU CARRY A CINDER  -  TO A PYRE  (${Math.ceil(carry.life)}s)` : `IMMUNE  -  KILL ITS BEARERS, LIGHT THE PYRES  ${n} / 3`) : this.ph === PH.kneel ? 'IT KNEELS  -  GET TO THE EDGE' : this.ph === PH.dmg ? 'THE HEART IS OPEN  -  POUR IT ON' : this.ph === PH.purge ? 'IT RISES  -  JUMP THE SHOCKWAVE' : this.ph === PH.final ? 'FINAL STAND  -  KILL IT NOW' : '';
      E.raidClock = this.ph === PH.final ? this.finalLeft : this.ph === PH.dmg ? this.dmgLeft : this.enrage; E.raidClockCol = this.ph === PH.final ? '#ff5a3a' : this.ph === PH.dmg ? '#ffd24d' : this.enrage < 60 ? '#ff5a3a' : '#c8b8ff';
    }
    // the deep throws back whoever goes over the edge
    const P = g.player, [px, py] = this.loc(P.pos);
    if (!P.dead && !walkable(px, py) && Math.hypot(px - RAID.isle[0], py - RAID.isle[1]) > RAID.R + 80) {
      const a = Math.atan2(py - RAID.isle[1], px - RAID.isle[0]), back = this.w(RAID.isle[0] + Math.cos(a) * (RAID.R - 500), RAID.isle[1] + Math.sin(a) * (RAID.R - 500), 140);
      P.pos.copy(back); P.vel.set(0, 0, 0); P.receiveDamage(P.maxHealth ? P.maxHealth * 0.25 : 40, { pos: back, who: 'The deep' }, false); g.hud.toast('The deep throws you back.', '#c8b8ff');
      const C = this.cinders.find((c) => c.by === this.me()); if (C && this.host) { C.by = null; [C.x, C.y] = this.loc(back); }
    }
  }
  run(dt) {
    const g = this.g, E = this.heartE(), L = this.players(), alive = L.filter((p) => !p.dead);
    if (!E) { if (this.ph !== PH.dead && this.ph !== PH.rise) this.go(PH.dead); return; }
    if (E.dead) { if (this.ph !== PH.dead) this.go(PH.dead); return; }
    this.hp = E.health / E.maxHealth;
    if (this.ph !== PH.final && this.ph !== PH.wipe && this.ph !== PH.rise) { this.enrage -= dt; if (this.enrage <= 0) return this.wipe('THE DEEP TAKES YOU'); }
    const dmgA = E.attackDamage;
    // enemies that end up off the island come back onto it
    for (const Z of g.enemies) { if (Z.dead || Z === E) continue; const [x, y] = this.loc(Z.pos); if (!walkable(x, y)) { const a = Math.random() * 6.28, r = Math.random() * (RAID.R - 600); Z.pos.copy(this.w(RAID.isle[0] + Math.cos(a) * r, RAID.isle[1] + Math.sin(a) * r, Z.half + 20)); Z.vel.set(0, 0, 0); } }
    switch (this.ph) {
      case PH.rise: if (this.t > 5.5) { this.go(PH.gather); this.say('LIGHT THE THREE PYRES', [1, 0.75, 0.35]); } return;
      case PH.gather: this.pressure(dt, dmgA, alive, 1); this.work(dt, L); this.hunt(dt, dmgA, L); if (this.lit.every(Boolean)) { this.go(PH.kneel); this.say('THE MOTHER KNEELS', [1, 0.85, 0.4]); g.audio.play('S_BossRoar', 1, 0.7); g.shakeAt(this.w(0, -2000), 3000); } return;
      case PH.kneel: this.adds(dt, 0.5); if (this.t > 2.6) { this.go(PH.dmg); E.finalInv = 0; g.audio.play('S_Phase', 1); } return;
      case PH.dmg: this.dmgLeft = Math.max(0, RAID.dmgT - this.t); this.pressure(dt, dmgA, alive, 0.75); this.chest(dt, dmgA);   // (NOTES 327) on its knees it still fights: its hands, its gaze, and its open chest breathing out rings of spores
        if (this.hp < RAID.finalAt) { this.go(PH.final); this.finalLeft = RAID.finalT; this.say('FINAL STAND', [1, 0.3, 0.2], 3.5); g.audio.play('S_BossRoar', 1, 0.5); return; }
        if (this.t > RAID.dmgT) this.purge(dmgA); return;
      case PH.purge: if (this.t > 3) { this.go(PH.gather); this.bearT = 4; this.cycle++; } this.adds(dt, 0.6); return;
      case PH.final: this.finalLeft = Math.max(0, RAID.finalT - this.t); this.pressure(dt, dmgA, alive, 2.2); this.chest(dt, dmgA, 0.7); if (this.finalLeft <= 0) this.wipe('IT WILL NOT DIE'); return;
      case PH.wipe: if (this.t > 4 && alive.length) this.wipe('THE DEEP TAKES YOU');   // (NOTES 322) again until it ends
        return;
      default:
    }
  }
  go(ph) { this.ph = ph; this.t = 0; if (ph !== PH.dmg && ph !== PH.final) { const E = this.heartE(); if (E && ph !== PH.dead) E.finalInv = 999; } }
  // the King's attacks while it stands: a hand on whoever it is watching, now and then a sweep of its eyes, and the deep
  // sending up more of the dead
  pressure(dt, dmg, alive, k) {
    const g = this.g; if (!alive.length) return;
    this.atkT -= dt * k; this.beamT -= dt * k; this.adds(dt, k);
    // (NOTES 228) the Mother's hands, quicker and with more than one thing to do: a slam where you are going (1.3 s of warning,
    // was 2.1), two slams one after the other, or a hand dragged across the island in a line; her gaze sweeps as one beam.
    if (this.atkT <= 0) {
      this.atkT = Math.max(2.1, 3.9 - this.cycle * 0.5);
      const P = alive[Math.floor(Math.random() * alive.length)], at = P.pos.clone(); if (P.vel) at.addScaledVector(V3(P.vel.x || 0, 0, P.vel.z || 0), 0.45);
      const [x, y] = this.loc(at); const q = walkable(x, y) ? at : P.pos.clone(); q.y = 0;
      const slam = (p, delay) => { const H = g.hazards.marker(p, dmg * 1.35, 540, delay, SLAM); if (H) H.label = 'The Mother’s hand'; }, roll = Math.random(), late = this.ph === PH.final || this.cycle >= 2;
      if (!this.canReach(q)) { for (let i = 0; i < 3; i++) { const H = g.hazards.marker(q.clone().add(V3((Math.random() - 0.5) * 500, 0, (Math.random() - 0.5) * 500)), dmg, 300, 1.0 + i * 0.3, BEAM); if (H) H.label = 'The Mother’s gaze'; } }
      else if (roll < 0.3) {   // the drag: a line of marks across the island through where you stand, going off one after another
        const [qx, qy] = this.loc(q), dir = qx < 0 ? 1 : -1;
        for (let i = 0; i < 9; i++) { const sx = qx - dir * 1300 + dir * i * 330; if (!walkable(sx, qy)) continue; const H = g.hazards.marker(this.w(sx, qy, 0), dmg * 1.1, 330, 1.25 + i * 0.085, SWEEP); if (H) H.label = 'The Mother’s hand'; }
        this.atkT += 0.5;
      } else if (roll < 0.6 || late) {   // one-two: the second lands where you would run to
        slam(q, 1.3); const a = Math.random() * 6.28, q2 = q.clone().add(V3(Math.cos(a) * 1250, 0, Math.sin(a) * 1250)), [x2, y2] = this.loc(q2); if (walkable(x2, y2) && this.canReach(q2)) slam(q2, 1.85);
      } else slam(q, 1.3);
    }
    if (this.beamT <= 0) {
      this.beamT = 14 - Math.min(6, this.cycle * 2); const gid = 'kb' + Math.random();
      const a = Math.random() * Math.PI, dx = Math.cos(a), dy = Math.sin(a), dirn = Math.random() < 0.5 ? 1 : -1;
      for (let i = 0; i <= 29; i++) { const s = dirn * (-3200 + i * 220), x = RAID.isle[0] + dx * s, y = RAID.isle[1] + dy * s; if (!walkable(x, y)) continue; const H = g.hazards.marker(this.w(x, y, 0), dmg * 0.9, 235, 1.6 + i * 0.058, BEAM); if (H) { H.gid = gid; H.label = 'The Mother’s gaze'; } }
    }
  }
  // (NOTES 327) while it kneels: rings of spores out of the open chest you have to jump, every few seconds
  chest(dt, dmg, every = 1) { const g = this.g; this.chestT = (this.chestT == null ? 2.5 : this.chestT) - dt; if (this.chestT > 0) return; this.chestT = 4.5 * every;
    const at = this.w(0, RAID.isle[1] - RAID.R + 300, 0), H = g.hazards.ring(at, dmg * 0.65, 1300, 6000, PURGE); if (H) H.label = 'The Mother’s breath'; g.audio.play('S_BossRoar', 0.45, 1.4); }
  // (NOTES 327) whoever carries a cinder is hunted: its hand follows them to the pyre
  hunt(dt, dmg, L) { const g = this.g, C = this.cinders.find((c) => c.by); this.huntT = (this.huntT == null ? 2 : this.huntT) - dt; if (!C || this.huntT > 0) return; this.huntT = Math.max(2.2, 3.4 - this.cycle * 0.4);
    const P = this.who(C.by); if (!P || P.dead) return; const q = P.pos.clone(); if (P.vel) q.addScaledVector(V3(P.vel.x || 0, 0, P.vel.z || 0), 0.6); q.y = 0; const [x, y] = this.loc(q); if (!walkable(x, y)) return;
    const H = this.canReach(q) ? g.hazards.marker(q, dmg * 1.2, 480, 1.4, SLAM) : g.hazards.marker(q, dmg, 300, 1.2, BEAM); if (H) H.label = 'The Mother’s hand'; }
  adds(dt, k) {
    const g = this.g, D = this.D; this.addT -= dt * k; if (this.addT > 0) return; this.addT = 6.5;
    const more = g.net.role === 'host' ? g.net.ghosts.size : 0, cap = 12 + more * 4, live = g.enemies.filter((Z) => !Z.dead && !Z.isBoss).length; if (live >= cap) return;
    const R = D.roster || { f: [0], o: [] }, pool = R.f.concat(R.o);
    for (let i = 0; i < 2 + more; i++) { const at = this.rimSpot(); if (!at) continue; const Z = g.spawnEnemy(pool[Math.floor(Math.random() * pool.length)] || 0, at, false, -1, 1, 1, 0, false); if (Z) { Z.emerge = 1.2; g.fx.dust(at, lin(0.3, 0.2, 0.4), 90); } }
  }
  // somewhere on the island near its lip, as if climbing up out of the dark
  rimSpot(r = RAID.R - 400) { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, x = RAID.isle[0] + Math.cos(a) * r, y = RAID.isle[1] + Math.sin(a) * r; const p = this.g.findFreeLocationNear(this.w(x, y, 0), 0, 300); if (p) return p.add(V3(0, 90, 0)); } return null; }
  // the encounter's work: bearers come up while pyres are dark, each drops a cinder, a cinder is carried to a pyre
  work(dt, L) {
    const g = this.g, need = 3 - this.lit.reduce((a, b) => a + b, 0) - this.cinders.length;
    this.bearers = this.bearers.filter((B) => { if (B.dead) { const [x, y] = this.loc(B.pos); this.cinders.push({ x, y, by: null, life: 30 }); g.hud.toast('A bearer falls: take its cinder to a pyre', '#ffb070'); g.audio.playAt('S_Phase', B.pos, 0.6); return false; } return !B.remove; });
    this.bearT -= dt;
    if (this.bearT <= 0 && this.bearers.length < need) {
      this.bearT = 9; const at = this.rimSpot(RAID.R - 700);
      if (at) { const d = DATA.enemies.findIndex((e) => e.art === 'Wraith'), B = g.spawnEnemy(d >= 0 ? d : 0, at, true, -1, 1, 1.4, 0, false); if (B) { B.bearer = true; B.emerge = 1.4; this.bearers.push(B); this.say('A BEARER CLIMBS UP', [1, 0.7, 0.35], 2); } }
    }
    for (const C of this.cinders) {
      C.life -= dt;
      if (C.by) { const P = this.who(C.by); if (!P || P.dead) { C.by = null; if (P) [C.x, C.y] = this.loc(P.pos); C.life = Math.max(C.life, 8); continue; }
        [C.x, C.y] = this.loc(P.pos);
        RAID.pyres.forEach(([x, y], i) => { if (!this.lit[i] && C.by && Math.hypot(C.x - x, C.y - y) < RAID.plate) { this.lit[i] = 1; C.done = true; C.by = null; g.audio.playAt('S_Explosion', this.w(x, y), 0.7, 0.7); g.fx.flash(this.w(x, y, 200), [1, 0.6, 0.2], 900, 0.5, true); this.say(`A PYRE IS LIT  ${this.lit.reduce((a, b) => a + b, 0)} / 3`, [1, 0.7, 0.3], 2.2); } });
      } else for (const P of L) if (!P.dead && Math.hypot(this.loc(P.pos)[0] - C.x, this.loc(P.pos)[1] - C.y) < 170) { C.by = P.id; C.life = 25; g.audio.play('S_Coin', 0.6); break; }
    }
    this.cinders = this.cinders.filter((C) => !C.done && C.life > 0);
  }
  purge(dmg) {
    const g = this.g; this.go(PH.purge); this.lit = [0, 0, 0];
    const at = this.w(0, RAID.isle[1] - RAID.R + 200, 0), H = g.hazards.ring(at, dmg * 0.9, 1500, 8000, PURGE); if (H) H.label = 'The King’s shockwave';
    g.shakeAt(at, 5000); g.audio.play('S_BossRoar', 1, 0.8); this.say('THE PYRES GO OUT', [0.7, 0.6, 1], 2.4);
  }
  wipe(text) {
    const g = this.g; this.go(PH.wipe); this.say(text, [1, 0.25, 0.2], 4);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28, r = i ? RAID.R * 0.6 : 0; g.hazards.marker(this.w(RAID.isle[0] + Math.cos(a) * r, RAID.isle[1] + Math.sin(a) * r, 0), 1e6, RAID.R * 0.75, 3, SLAM); }
    g.hazards.marker(this.w(0, RAID.isle[1] + RAID.R - 300, 0), 1e6, 1600, 3, SLAM);
  }
  // ---------------------------------------------------------------- what the guests need to know
  state() { return [this.ph, Math.round(this.t * 10) / 10, this.lit.join(''), this.cinders.map((C) => [Math.round(C.x), Math.round(C.y), C.by || 0, Math.round(C.life)]), Math.round(this.enrage), Math.round((this.dmgLeft || 0) * 10) / 10, Math.round((this.finalLeft || 0) * 10) / 10, this.bearers.map((B) => B.id)]; }
  sync(d) {
    if (!Array.isArray(d)) return;
    const ph = d[0] | 0; if (ph !== this.ph) { this.ph = ph; this.t = +d[1] || 0; }
    this.lit = String(d[2] || '000').split('').slice(0, 3).map((c) => (c === '1' ? 1 : 0));
    this.cinders = (Array.isArray(d[3]) ? d[3] : []).slice(0, 6).map((c) => ({ x: +c[0] || 0, y: +c[1] || 0, by: c[2] ? String(c[2]) : null, life: +c[3] || 0 }));
    this.enrage = +d[4] || 0; this.dmgLeft = +d[5] || 0; this.finalLeft = +d[6] || 0;
    const ids = new Set(Array.isArray(d[7]) ? d[7] : []); for (const Z of this.g.enemies) Z.bearer = ids.has(Z.id);
  }
}
