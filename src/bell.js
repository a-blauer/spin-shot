// The Leviathan (NOTES 379): an eel the length of a street, in a drowned cistern under the hill, with a great bronze bell hung over the
// middle. The water is knee deep and does you no harm; what swims under it does.
//   - Four gold sacs stand along its back, and they are there to shoot whenever it is out of the water. It lunges the length of the
//     cistern and lies beached a while; it bursts up under you and comes down across the platforms; its tail drives waves you jump;
//     and when the whole of the water starts to blaze, get up on a platform.
//   - With the last sac gone it coils up under the bell. Shoot the gold clapper: the bell comes down on its head, and it is yours.
//   - It throws the bell off, the sacs grow back, and it is angrier: at two thirds and at one third of its life.
// beh.js has what the four Behemoths share.
import * as THREE from 'three';
import { DATA, lin } from './data.js';
import { wob } from './propkit.js';
import { geoMesh as mesh } from './raid.js';
import { Fight, Sac, glowMat, V3, TAU, clamp, rnd, ss, eout, ein, seg, lerp, YEL, RED } from './beh.js';
import { toonMaterial } from './render.js';
import { loadRig, Rigged } from './rigged.js';

// the layout, in the arena's own frame (x east, y north, z up)
export const CIS = { R: 3800, platAt: 2400, platR: 620, dais: 540, land: [0, 3420], landR: 430, swim: 3150, water: 22 };
export const PLATS = [0, 1, 2, 3, 4, 5].map((k) => { const a = Math.PI / 6 + (k * TAU) / 6; return [Math.cos(a) * CIS.platAt, Math.sin(a) * CIS.platAt]; });   // 1 is the north one, by the way in
// dry ground: a platform that is standing, the dais under the bell, the landing you come in on and its pier
export function dryAt(x, y, broken = -1) {
  if (Math.hypot(x, y) < CIS.dais) return true;
  for (let k = 0; k < 6; k++) if (k !== broken && Math.hypot(x - PLATS[k][0], y - PLATS[k][1]) < CIS.platR) return true;
  if (Math.hypot(x - CIS.land[0], y - CIS.land[1]) < CIS.landR) return true;
  return Math.abs(x) < 170 && y > PLATS[1][1] && y < CIS.land[1];
}
const N = 11, GAP = 400;   // the Leviathan's spine: its head, nine body segments and a tail, this far apart

// ---------------------------------------------------------------- the models
const FLESH = 0xcfc6a8, BELLY = 0xe8dfc4, PLATE = 0x3f6a5c, PLATE2 = 0x2c4a42, PLATEL = 0x6a9a86, FIN = 0x7ab8a6, FIN2 = 0x4f8a7a, MAW = 0x3a1420, TOOTH = 0xf0e8d0, PIT = 0x0c0a0c, BRONZE = 0xa8742c, BRONZE2 = 0x7a5220, VERD = 0x4f9a86, IRON = 0x2a2c30, STONE = 0x4a4c50, STONE2 = 0x5c5e62;
const plateCol = (nx, ny, nz) => (nz > 0.3 ? (wob(nx * 8, ny * 8) > 0.5 ? PLATEL : PLATE) : nz > -0.3 ? PLATE2 : BELLY);
// a body segment, origin at its middle, its length along +y (toward the head), z up: pale flesh with a paler belly, three
// overlapping shelf-fungus plates down its back, a fin on each flank, and barnacle caps
function segMesh(r, len, fin) {
  return mesh((G) => {
    G.blob(0, 0, 0, r, len * 0.62, r * 0.86, (nx, ny, nz) => (nz < -0.35 ? BELLY : Math.abs(Math.sin(ny * 9)) < 0.12 ? 0xb8ad8e : FLESH), { e: 2.2, nu: 22, nv: 14 });
    { const sp = []; for (let k = 0; k < 5; k++) { const y = len * (0.5 - k * 0.25), h = r * (0.75 + 0.35 * Math.sin((k + 0.5) / 5 * Math.PI)); sp.push([y, h]); G.tube([[0, y, r * 0.8], [0, y - 30, r * 0.8 + h]], (t) => 13 - t * 9, FIN2, { S: 5, M: 4 }); }
      G.surf((u, v) => { const f = u * 4, i = Math.min(3, Math.floor(f)), q = f - i, y = sp[i][0] + (sp[i + 1][0] - sp[i][0]) * q, h = (sp[i][1] + (sp[i + 1][1] - sp[i][1]) * q) * (1 - 0.22 * Math.sin(q * Math.PI)); return [Math.sin(u * 9) * 6 * v, y - 30 * v, r * 0.8 + h * v]; }, 0, 1, 16, 0, 1, 4, (u, v) => (v > 0.8 ? FIN2 : Math.sin(u * 50) > 0.6 ? FIN2 : FIN)); }   // (NOTES 233) the sail
    for (const e of [-1, 1]) for (let k = 0; k < 4; k++) G.blob(e * r * 0.93, len * (0.36 - k * 0.24), r * 0.08, 16, 26, 22, 0xd8f08a, { e: 2, nu: 6, nv: 4 });   // a line of pale lights down each flank
    for (let k = 0; k < 3; k++) G.blob(0, len * (0.3 - k * 0.3), r * (0.72 + (k === 1 ? 0.1 : 0)), r * (1.06 - k * 0.06), len * 0.3, r * 0.2, plateCol, { e: 2.3, nu: 20, nv: 8, warp: (x, y, z) => [x, y, z - (x * x) / (r * 3.2)] });
    if (fin) for (const e of [-1, 1]) { G.surf((u, v) => [e * (r * 0.8 + v * r * 1.15), (u - 0.5) * len * 0.8 - v * len * 0.28, -r * 0.1 - v * r * 0.3 + Math.sin(u * 14) * 10 * v], 0, 1, 10, 0, 1, 4, (u, v) => (Math.sin(u * 30) > 0.5 ? FIN2 : FIN)); for (let k = 0; k < 4; k++) { const u = 0.12 + k * 0.25; G.tube([[e * r * 0.8, (u - 0.5) * len * 0.8, -r * 0.1], [e * (r * 1.95), (u - 0.5) * len * 0.8 - len * 0.28, -r * 0.4]], (t) => 10 - t * 6, FIN2, { S: 5, M: 4 }); } }
    for (let k = 0; k < 5; k++) { const a = k * 1.9 + r, x = Math.cos(a) * r * 0.75; G.blob(x, Math.sin(a * 1.3) * len * 0.3, -Math.abs(Math.sin(a)) * r * 0.5 + r * 0.1, 26 + (k % 3) * 10, 26 + (k % 3) * 10, 20, k % 2 ? PLATEL : 0xd8cfb0, { e: 2, nu: 8, nv: 6 }); }
  });
}
// (NOTES 233) The head, rebuilt: it was a blunt lump with a flat jaw. Origin at the back of the skull, the snout along +y,
// z up, 950 long. A long wedge of a skull, armoured on top and pale below, narrowing to a hooked snout with two nostril
// pits; a heavy brow over each deep eye socket (the eyes themselves are lights, set in by the fight); cheek plates; a
// crest of shelf-fungus plates and spines down the middle of the skull; a great fan fin behind each cheek; the roof of
// the mouth dark, with a row of long needle teeth round the upper lip; and the stalk of the lure rising from the brow.
function headMesh() {
  return mesh((G) => {
    const taper = (y) => 1 - 0.55 * Math.pow(Math.max(0, Math.min(1, (y - 200) / 750)), 1.4);
    const skin = (nx, ny, nz) => (nz > 0.35 ? (Math.sin(ny * 22 + nx * 7) > 0.55 ? PLATE2 : wob(nx * 9, ny * 7) > 0.45 ? PLATEL : PLATE) : nz > -0.05 ? (Math.abs(Math.sin(ny * 16)) < 0.1 ? PLATE2 : 0x5a8a78) : FLESH);
    G.blob(0, 420, 70, 290, 540, 230, skin, { e: 2.5, nu: 36, nv: 20, warp: (x, y, z) => { const k = taper(y); return [x * k, y + (z > 0 ? 0 : -20), (z > 0 ? z * (0.75 + 0.25 * k) : z * 0.42) + (y > 820 ? -(y - 820) * 0.5 : 0)]; } });   // the skull: flat underneath, hooked at the tip
    G.blob(0, 470, -40, 250, 470, 60, MAW, { e: 2.3, nu: 22, nv: 8, warp: (x, y, z) => [x * taper(y), y, z] });   // the roof of the mouth
    for (const e of [-1, 1]) {
      G.blob(e * 205, 500, 120, 86, 120, 84, PIT, { e: 2.2, nu: 14, nv: 10 });                                             // the socket
      G.tube([[e * 120, 660, 196], [e * 215, 560, 232], [e * 268, 430, 214], [e * 262, 330, 160]], (t) => 44 - Math.abs(t - 0.4) * 30, PLATE2, { S: 8, M: 14 });   // the brow over it
      G.tube([[e * 262, 330, 160], [e * 286, 400, 60], [e * 250, 560, 20], [e * 190, 680, 40]], (t) => 30 - t * 10, 0x5a8a78, { S: 7, M: 12 });   // the bone under it
      for (let k = 0; k < 3; k++) G.blob(e * (268 - k * 6), 250 - k * 90, 40 + k * 16, 30, 80, 96 - k * 12, plateCol, { e: 2.4, nu: 12, nv: 8 });
      { const lip = []; for (let k = 0; k <= 8; k++) { const y = 240 + k * 84; lip.push([e * 252 * taper(y), y, -34 + (y > 820 ? -(y - 820) * 0.5 : 0)]); } G.tube(lip, 22, 0xcfc6a8, { S: 6, M: 18 }); }   /* the lip */
      G.tube([[e * 190, 400, 236], [e * 300, 190, 400], [e * 350, -90, 500], [e * 330, -330, 470]], (t) => 46 - t * 40, (t) => (t > 0.6 ? TOOTH : PLATE2), { S: 8, M: 16 });   /* a horn swept back over each brow */   // cheek plates
      G.blob(e * 70, 912, 118, 20, 26, 16, PIT, { e: 2, nu: 8, nv: 6 });                                                   // a nostril
      // the fan behind the cheek: seven rays and the skin between them
      const rays = []; for (let k = 0; k < 7; k++) { const a = -0.5 + k * 0.33, L = 520 - Math.abs(k - 3) * 55; rays.push([e * (250 + Math.cos(a) * L * 0.85), 90 - Math.abs(Math.cos(a)) * L * 0.55 - 60, 40 + Math.sin(a) * L]); }
      rays.forEach((r) => G.tube([[e * 250, 110, 40], [(e * 250 + r[0]) / 2, (110 + r[1]) / 2 - 20, (40 + r[2]) / 2], r], (t) => 20 - t * 14, FIN2, { S: 5, M: 6 }));
      G.surf((u, v) => { const f = u * 6, i = Math.min(5, Math.floor(f)), q = f - i, a = rays[i], b = rays[i + 1], tx = a[0] + (b[0] - a[0]) * q, ty = a[1] + (b[1] - a[1]) * q, tz = a[2] + (b[2] - a[2]) * q, sag = Math.sin(q * Math.PI) * 26 * v; return [e * 250 + (tx - e * 250) * v, 110 + (ty - 110) * v + sag, 40 + (tz - 40) * v]; }, 0, 1, 24, 0, 1, 5, (u, v) => (v > 0.82 ? FIN2 : Math.sin(u * 6 * Math.PI * 2) > 0.7 ? FIN2 : FIN));
    }
    // the crest: plates stepping back over the skull, a spine behind each
    for (let k = 0; k < 6; k++) { const y = 640 - k * 118, zt = 250 + Math.sin(k * 0.6) * 26 - (k === 0 ? 40 : 0); G.blob(0, y, zt, 150 - k * 6, 96, 30, plateCol, { e: 2.3, nu: 16, nv: 8, warp: (x, y2, z) => [x, y2, z - (x * x) / 700] }); const b = G.n; G.lathe([[26, 0], [16, 110], [0, 250 + k * 16]], FIN2, 6); G.place(b, { x: 0, y: y - 50, z: zt + 10, roll: 22 }); }
    // the upper teeth: long needles round the lip, longest at the front
    for (let k = 0; k < 15; k++) { const t = (k / 14 - 0.5) * 2, y = 920 - Math.pow(Math.abs(t), 1.3) * 620, x = t * 250 * taper(y) * 1.02, L = 150 - Math.abs(t) * 70 + (k % 2 ? 20 : 0), b = G.n; G.lathe([[20, 0], [12, L * 0.5], [0, L]], TOOTH, 6); G.place(b, { x, y, z: -44 + (y > 820 ? -(y - 820) * 0.5 : 0), roll: 180 - t * 14 }); }
    G.tube([[0, 560, 260], [0, 640, 520], [0, 860, 700], [0, 1060, 640]], (t) => 36 - t * 20, (t) => (((t * 9) | 0) % 2 ? FLESH : 0xb8ad8e), { S: 8, M: 24 });   // the stalk of the lure
  });
}
// the lower jaw, its own piece so it can open: origin at the hinge, running forward +y. A deep trough of pale flesh with a
// plated chin, a dark tongue in it, needle teeth round the rim pointing up, and four barbels hanging from the chin.
function jawMesh() {
  return mesh((G) => {
    const taper = (y) => 1 - 0.5 * Math.pow(Math.max(0, Math.min(1, (y - 120) / 760)), 1.3);
    G.blob(0, 400, -70, 270, 500, 120, (nx, ny, nz) => (nz < -0.25 ? (Math.abs(Math.sin(ny * 13)) < 0.14 ? 0xcfc6a8 : BELLY) : FLESH), { e: 2.5, nu: 30, nv: 14, warp: (x, y, z) => [x * taper(y), y, z > 0 ? z * 0.25 : z * (0.6 + 0.4 * taper(y))] });
    G.blob(0, 380, -30, 190, 400, 30, MAW, { e: 2.3, nu: 18, nv: 6, warp: (x, y, z) => [x * taper(y), y, z] });
    G.blob(0, 330, -14, 90, 300, 34, 0x7a2030, { e: 2.2, nu: 14, nv: 8 });                                                 // the tongue
    for (let k = 0; k < 13; k++) { const t = (k / 12 - 0.5) * 2, y = 860 - Math.pow(Math.abs(t), 1.3) * 600, x = t * 236 * taper(y), L = 170 - Math.abs(t) * 80 + (k % 2 ? 0 : 26), b = G.n; G.lathe([[22, 0], [12, L * 0.5], [0, L]], TOOTH, 6); G.place(b, { x, y, z: -26, roll: t * 12 }); }
    for (let k = 0; k < 3; k++) G.blob(0, 760 - k * 150, -150 + k * 4, 130 - k * 10, 90, 36, plateCol, { e: 2.3, nu: 12, nv: 6 });   // chin plates
    for (const [x, y, L] of [[-120, 640, 200], [120, 640, 200], [-70, 780, 140], [70, 780, 140]]) G.tube([[x, y, -150], [x * 1.2, y - 60, -150 - L * 0.5], [x * 1.1, y - 160, -150 - L]], (t) => 16 - t * 11, (t) => (t > 0.85 ? TOOTH : FLESH), { S: 6, M: 12 });   // barbels
  });
}
// the tail, origin at its root, running back along -y: a taper and a fan of fin
function tailMesh() {
  return mesh((G) => {
    G.tube([[0, 100, 0], [0, -250, 0], [0, -600, 20], [0, -900, 60]], (t) => 120 - t * 96, (t) => (((t * 11) | 0) % 2 ? FLESH : 0xb8ad8e), { S: 10, M: 20 });
    G.surf((u, v) => [(u - 0.5) * 30, -520 - v * 620, (u - 0.5) * 2 * (60 + v * 430)], 0, 1, 12, 0, 1, 5, (u, v) => (Math.sin(u * 40) > 0.4 ? FIN2 : FIN));
    for (let k = 0; k < 7; k++) { const q = (k / 6 - 0.5) * 2; G.tube([[0, -520, q * 60], [0, -1140, q * 490]], (t) => 14 - t * 9, FIN2, { S: 5, M: 4 }); }
  });
}
// the bell, origin where it hangs from (z up): crown and yoke, the bell itself with two raised bands and a green lip, the clapper
function bellMesh() {
  return mesh((G) => {
    G.box(0, 0, 60, 520, 70, 60, IRON); for (const e of [-1, 1]) G.tube([[e * 300, 0, 0], [e * 220, 0, -160], [e * 120, 0, -250]], 30, IRON, { S: 6, M: 6 });
    G.lathe([[0, -200], [150, -230], [270, -330], [330, -520], [372, -760], [460, -980], [560, -1090], [588, -1120], [560, -1150]], (k) => (k === 3 ? BRONZE2 : k >= 6 ? VERD : BRONZE), 36);
    G.lathe([[540, -1140], [470, -1040], [350, -760], [300, -520], [230, -330], [0, -260]], PIT, 24);
    for (const z of [-470, -900]) G.lathe([[z === -470 ? 326 : 430, z + 20], [(z === -470 ? 326 : 430) + 16, z], [z === -470 ? 336 : 448, z - 20]], BRONZE2, 36, [0, 0, 0], [1, 1], true);
    for (let k = 0; k < 9; k++) { const a = k * 2.1; G.blob(Math.cos(a) * (330 + (k % 3) * 60), Math.sin(a) * (330 + (k % 3) * 60), -560 - (k % 4) * 130, 50, 50, 30, VERD, { e: 2, nu: 8, nv: 6 }); }
  });
}
function clapperMesh() { return mesh((G) => { G.tube([[0, 0, -260], [0, 0, -960]], 22, IRON, { S: 6, M: 4 }); G.blob(0, 0, -1010, 96, 96, 110, IRON, { e: 2, nu: 12, nv: 8 }); }); }
// the top of a platform (the fight owns these, so one can be broken away): a paved disc with a kerb
function platMesh() { return mesh((G) => { const R = CIS.platR; G.lathe([[0, 34], [R - 60, 34], [R - 46, 40], [R - 6, 40], [R, 30], [R, -40], [R - 30, -70]], (k) => (k === 0 ? STONE : k < 4 ? STONE2 : STONE), 28); for (let k = 0; k < 8; k++) { const b = G.n; G.box(R * 0.52, 0, 35, R * 0.4, 5, 1.6, 0x34363a); G.place(b, { yaw: k * 45 }); } }); }

const PH = { rise: 0, fight: 1, coil: 2, down: 3, up: 4, dead: 6 }, DOWN = 13, GAP2 = [1.5, 0.9, 0.5], LEN = N * GAP, BACK = [2, 4, 6, 8], RING = 2850;
export class Bell extends Fight {
  constructor(g, D) { super(g, D); this.dieT = 5.5; this.P = []; for (let i = 0; i < N; i++) this.P.push(V3(0, -900, -i * GAP)); this.H = V3(0, -900, 0); this.tr = [this.H.clone()]; for (let i = 1; i < 60; i++) this.tr.push(V3(0, -900, -i * 90)); this.sw = -Math.PI / 2; this.dep = -900; this.shockK = 0; this.bellY = 0; this.bellV = 0; this.wet = 0; this.rainAs = { name: 'Bile', col: [0.6, 0.95, 0.3], hex: 0x9ac83a, pool: lin(0.5, 0.85, 0.15) }; this.build(); }
  bossIdx() { return DATA.bosses.findIndex((b) => b.name === 'The Leviathan'); }
  bossE() { const g = this.g, is = (B) => B && B.boss && B.boss.name === 'The Leviathan'; if (is(g.boss)) return g.boss; const B = g.enemies.find((E) => is(E) && !E.dead); if (B) g.boss = B; return B || null; }   // (NOTES 322, 326)
  open() { return this.ph === PH.down; }

  build() {
    const S = this.root;
    // the Leviathan: head, segments thinning toward the tail, tail
    this.segs = []; for (let i = 0; i < N; i++) { const r = i === 0 ? 0 : 250 - i * 14, m = i === 0 ? headMesh() : i === N - 1 ? tailMesh() : segMesh(r, GAP * 1.12, i === 2 || i === 4 || i === 6); m.matrixAutoUpdate = false; S.add(m); this.segs.push(m); }
    this.jawM = jawMesh(); this.jawM.matrixAutoUpdate = false; S.add(this.jawM); this.jawK = 0.2;
    // (NOTES 238) the sculpted, boned Leviathan made in Blender takes over from the code-built pieces once it has loaded:
    // a bone at every joint of the spine and one for the jaw. It was sculpted lying straight, its jaw open by points.jaw0.
    loadRig('bell').then((D) => { if (!D || !this.root) return;
      try { const Rg = new Rigged(D), B = []; for (let i = 0; i < N; i++) B.push(new THREE.Matrix4().makeTranslation(0, 0, -i * GAP));
        B.push(new THREE.Matrix4().makeTranslation(0, -50, 90).multiply(new THREE.Matrix4().makeRotationX(D.points.jaw0))); Rg.bind(B); Rg.pose(this.rigMats()); S.add(Rg.mesh); this.rig = Rg; } catch (e) { console.warn('the sculpted Leviathan could not be fitted; the built-in body is used', e); return; }
      for (const m of this.segs) m.visible = false; this.jawM.visible = false; });
    this.eyes = [-1, 1].map((e) => { const G2 = new THREE.Group(); S.add(G2); const iris = new THREE.Mesh(new THREE.SphereGeometry(62, 14, 10), glowMat([1, 0.85, 0.3])); iris.scale.set(0.6, 1.2, 1.5); const pupil = new THREE.Mesh(new THREE.SphereGeometry(30, 10, 8), new THREE.MeshBasicMaterial({ color: 0x08060a })); pupil.scale.set(0.5, 1.9, 0.5); pupil.position.x = e * 30; G2.add(iris, pupil); return { G: G2, e, iris }; });
    this.throat = new THREE.Mesh(new THREE.SphereGeometry(120, 12, 8), glowMat([1, 0.5, 0.25], 0.8)); S.add(this.throat);
    this.lure = new THREE.Group(); S.add(this.lure); this.lure.add(new THREE.Mesh(new THREE.SphereGeometry(70, 14, 10), glowMat([1, 0.9, 0.5])), new THREE.Mesh(new THREE.SphereGeometry(200, 14, 10), glowMat([1, 0.75, 0.3], 0.22)));
    // the water: a sheet over the floor that drops as the valves turn, and a brighter skin of ripples on it
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d'); q.fillStyle = 'rgba(40,110,84,0.82)'; q.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 6 + Math.random() * 22; q.strokeStyle = `rgba(150,240,190,${0.1 + Math.random() * 0.2})`; q.lineWidth = 1.5; q.beginPath(); q.ellipse(x, y, r, r * 0.45, Math.random() * 3, 0, TAU); q.stroke(); }
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(9, 9); tx.colorSpace = THREE.NoColorSpace; this.waterTex = tx;
    this.water = new THREE.Mesh(new THREE.CircleGeometry(CIS.R + 40, 64), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.86, depthWrite: false })); this.water.rotation.x = -Math.PI / 2; this.water.position.copy(this.w(0, 0, CIS.water)); S.add(this.water);
    this.glint = new THREE.Mesh(new THREE.CircleGeometry(CIS.R + 40, 64), glowMat([0.3, 0.9, 0.6], 0.07)); this.glint.rotation.x = -Math.PI / 2; this.glint.position.copy(this.w(0, 0, CIS.water + 2)); S.add(this.glint);
    const pg = platMesh().geometry, pm = platMesh().material; for (const [x, y] of PLATS) { const m = new THREE.Mesh(pg, pm); m.position.copy(this.w(x, y, 0)); S.add(m); }
    // the bell over the drain, on its chain; its clapper is the fifth gold thing
    this.bell = new THREE.Group(); this.bell.position.copy(this.w(0, 0, 2350)); S.add(this.bell); this.bell.add(bellMesh()); this.clap = clapperMesh(); this.bell.add(this.clap);
    this.chain = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 1, 6), new THREE.MeshBasicMaterial({ color: 0x1c1d20 })); S.add(this.chain);
    // the shadow of it under the water, and the ridge of foam its tail drives
    this.shade = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x02100c, transparent: true, opacity: 0, depthWrite: false })); this.shade.rotation.x = -Math.PI / 2; this.shade.renderOrder = 2; S.add(this.shade);
    this.foam = [0, 1, 2].map(() => { const g2 = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true), m = new THREE.Mesh(g2, glowMat([1, 0.85, 0.3], 0.55)); m.visible = false; const n = 80, pg2 = new THREE.PlaneGeometry(CIS.R * 2, 1, n, 5), p = pg2.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 0.5; p.setXYZ(i, p.getX(i), Math.sin(v * Math.PI) * 88 * (0.8 + 0.2 * Math.sin(p.getX(i) * 0.011)), (v - 0.5) * 200 + Math.sin(p.getX(i) * 0.007) * 14); } pg2.computeVertexNormals(); const mt = toonMaterial({ double: true, rim: true }); mt.uniforms.uColor.value.setHex(0xf0d878); const W = new THREE.Mesh(pg2, mt); W.visible = false; S.add(W); g2.dispose(); m.material.dispose(); return W; });
    const seat = (k) => () => V3(0, 235 - BACK[k] * 8, 0).applyMatrix4(this.segs[BACK[k]].matrix), up = (k) => () => { const e = this.segs[BACK[k]].matrix.elements; return V3(e[4], e[5], e[6]); };
    this.sacs = BACK.map((_, k) => new Sac(this, k, { at: seat(k), up: up(k), r: 185 - k * 10, hp: 5, skin: 0x1f5a52 })); this.sacs.push(new Sac(this, 4, { at: () => this.bell.localToWorld(V3(0, -1150, 0)), r: 200, hp: 3, skin: 0x8a6226 }));
    this.pose(0.016, 0, true);
  }

  // ---------------------------------------------------------------- how it moves
  // The head goes where the move sends it and the body follows it down its own track, joint by joint, so whatever the head does the
  // whole length of it does after: over the platforms, through the water, down through the floor of it.
  follow() { const T = this.tr, H = this.H; if (T[0].distanceTo(H) > 45) T.unshift(H.clone()); let d = T[0].distanceTo(H), i = 0, k = 1, prev = H, need = GAP * 0.97; this.P[0].copy(H); let acc = 0;
    for (; i < T.length && k < N; i++) { const s = prev.distanceTo(T[i]); while (k < N && acc + s >= need * k) { const u = s < 1e-6 ? 0 : (need * k - acc) / s; this.P[k].copy(prev).lerp(T[i], u); k++; } acc += s; prev = T[i]; } while (k < N) { this.P[k].copy(prev); k++; } void d; if (T.length > i + 30) T.length = i + 30; if (T.length > 400) T.length = 400; }
  // round the cistern with its back out of the water, weaving
  prowl(dt) { const sp = [0.2, 0.25, 0.3][this.act - 1]; this.sw += dt * sp; const want = this.dive ? -700 : 30 + Math.sin(this.t * 0.9) * 50, r = RING + Math.sin(this.sw * 7) * 190, at = V3(Math.cos(this.sw) * r, 0, Math.sin(this.sw) * r); const dx = at.x - this.H.x, dz = at.z - this.H.z, d = Math.hypot(dx, dz), v = Math.min(d, dt * (700 + d * 1.6)); if (d > 1) { this.H.x += dx / d * v; this.H.z += dz / d * v; } if (d > 700 && this.H.y > -200) this.H.y -= dt * 900; else this.H.y += (want - this.H.y) * Math.min(1, dt * (this.H.y < want ? 1.6 : 2.6)); }
  // under the floor to a place, quickly, out of sight
  under(x, y, u) { const d = this.M0; this.H.set(lerp(d.x, x, ss(u)), Math.min(d.y, lerp(d.y, -900, Math.min(1, u * 2.2))), lerp(d.z, y, ss(u))); }
  splash(x, y, r, big = 1) { const g = this.g, at = this.w(x, y, 24); g.shakeAt(at, r * 2 * big); g.fx.ring(at, r * 1.5, [0.7, 1, 0.9], 0.6); g.audio.playAt('S_Slam', at, big, 0.7); g.audio.playAt('S_Explosion', at, 0.5 * big, 0.45); for (let i = 0; i < 26 * big; i++) { const a = Math.random() * TAU, q = Math.random(); g.fx.add({ pos: this.w(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, 20), vel: V3(Math.cos(a) * rnd(100, 700), rnd(500, 1700) * Math.sqrt(big), Math.sin(a) * rnd(100, 700)), gravity: 1700, life: rnd(0.8, 1.5), size0: rnd(40, 110), size1: rnd(20, 60), rot: Math.random() * 360, c0: [0.75, 1, 0.92, 0.85], c1: [0.4, 0.8, 0.7, 0], fadeOut: 0.4, tex: i % 2 ? 'FX_Smoke' : 'FX_Disc' }); } }
  pose(dt, time, snap) {
    const X = V3(), Y = V3(), Z = V3(), m = this._m || (this._m = new THREE.Matrix4()), up = V3(0, 1, 0), stun = this.ph === PH.down || this.ph === PH.dead, lift = this.sp('stun', this.ph === PH.dead ? 1 : 0, 1.5, dt, 1), lay = this.sp('lay', this.ph === PH.down ? 1 : 0, 2.2, dt, 1), la = this.layA || 0, lc = Math.cos(la), ls = Math.sin(la);
    if (!snap) this.follow(); const Q = this.P.map((p, i) => { const q = p.clone(); if (lay > 0.01) { const d = i * GAP * 0.93, w = Math.sin(i * 0.9) * 300 * Math.min(1, i / 3) * (1 + 0.12 * Math.sin(time * 1.5 - i * 0.6)); q.lerp(V3(lc * d - ls * w, 185 - i * 6, ls * d + lc * w), Math.min(1, lay)); } if (lift > 0.01) q.y = lerp(q.y, Math.max(190 - i * 8, q.y * 0.2), lift) - (this.ph === PH.dead ? ein(seg(this.t, 3, 5.5), 2) * 900 : 0); return q; }); this.Q = Q;
    for (let i = 0; i < N; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N - 1, i + 1)]; Z.copy(a).sub(b); if (i === 0 && this.face) Z.lerp(this.face.clone().sub(Q[0]).normalize().multiplyScalar(Z.length()), 0.6); if (Z.lengthSq() < 1) Z.set(0, 0, 1); Z.normalize(); X.crossVectors(up, Z); if (X.lengthSq() < 0.02) X.copy(this.lastX && this.lastX[i] ? this.lastX[i] : V3(1, 0, 0)); X.normalize(); const LX = this.lastX || (this.lastX = []); if (LX[i]) { if (LX[i].dot(X) < 0 && Math.abs(Z.y) > 0.75) X.negate(); } LX[i] = X.clone(); Y.crossVectors(Z, X).normalize(); X.crossVectors(Y, Z);
      const roll = Math.sin(time * 1.6 - i * 0.6) * 0.1; X.applyAxisAngle(Z, roll); Y.applyAxisAngle(Z, roll); m.makeBasis(X, Y, Z).setPosition(this.c[0] + Q[i].x, Q[i].y, this.c[1] + Q[i].z); this.segs[i].matrix.copy(m); this.segs[i].matrixWorldNeedsUpdate = true; }
    const hm = this.segs[0].matrix; this.jawK += ((this.gape ?? 0.16 + Math.sin(time * 1.4) * 0.06) - this.jawK) * Math.min(1, dt * 9 + (snap ? 1 : 0)); const jm = this._jm || (this._jm = new THREE.Matrix4()), rx = this._rx || (this._rx = new THREE.Matrix4()); jm.makeTranslation(0, -50, 90);
    { const e = hm.elements, hingeY = e[5] * -50 + e[9] * 90 + e[13], pitch = Math.asin(clamp(e[9], -1, 1)), aMax = hingeY < -100 ? 1 : Math.max(0.02, pitch - Math.asin(clamp((60 - hingeY) / 900, -1, 1))), aJaw = Math.min(this.jawK, aMax), lf = this.jawK - aJaw; if (lf > 0.001) { rx.makeRotationX(-lf); hm.multiply(jm).multiply(rx).multiply(jm.clone().invert()); } rx.makeRotationX(aJaw + lf); }   // (NOTES 235) the jaw opens only as far as the ground lets it; the rest lifts the skull
    this.jawM.matrix.copy(hm).multiply(jm).multiply(rx); this.lure.position.set(0, 640, 1070).applyMatrix4(hm); this.jawM.matrixWorldNeedsUpdate = true;
    const hot = this.sp('hot', this.mv.length || this.act >= 3 ? 1 : 0, 1.4, dt, 1); for (const E of this.eyes) { E.G.position.set(E.e * 266, 124, 500).applyMatrix4(hm); E.G.quaternion.setFromRotationMatrix(hm); E.iris.material.opacity = stun ? 0.4 : 1; E.iris.material.color.setRGB(1, 0.85 - hot * 0.55, 0.3 - hot * 0.2); }
    this.throat.position.set(0, this.rig ? -150 : -10, this.rig ? 330 : 200).applyMatrix4(hm); this.throat.scale.setScalar(0.4 + this.jawK * 1.1); this.throat.material.opacity = Math.min(0.9, this.jawK * 1.2);
    if (this.rig) this.rig.pose(this.rigMats()); const sk = this.shockK, lp = (1 + Math.sin(time * 5) * 0.12) * (1 + sk * 1.6); this.lure.scale.setScalar(lp * (stun ? 0.4 : 1));
  }
  rigMats() { const L = this.segs.map((m) => m.matrix); L.push(this.jawM.matrix); return L; }
  // the part of it you are looking at (a body this long is shot wherever you see it)
  aimed() { const P = this.g.player, eye = P.eye(), f = P.forward(); let best = 1, bs = -2; for (let i = 0; i < N - 1; i++) { const q = this.Q ? this.Q[i] : this.P[i]; if (q.y < -120) continue; const d = this.w(q.x, q.z, q.y).sub(eye).normalize().dot(f); if (d > bs) { bs = d; best = i; } } const q = this.Q ? this.Q[best] : this.P[best]; return this.w(q.x, q.z, q.y); }

  animate(dt, time) {
    const H = this.H;
    if (this.ph === PH.rise) { if (this.t < 0.1) { H.set(0, -900, 0); } else if (this.t < 2.8) { const u = eout(seg(this.t, 0.4, 2.2), 2.2); H.set(0, lerp(-1500, 1900, u), 0); this.gape = this.t > 1.2 ? 0.95 : 0.3; this.face = V3(this.g.player.pos.x - this.c[0], 900, this.g.player.pos.z - this.c[1]); } else { const u = ein(seg(this.t, 2.8, 4), 1.7), a = -Math.PI / 2; H.set(Math.cos(a) * RING * u, lerp(1900, -500, u) + Math.sin(u * Math.PI) * 500, Math.sin(a) * RING * u); this.sw = a; } }
    else if (this.ph === PH.fight && !this.driving) this.prowl(dt);
    else if (this.ph === PH.coil) { const t = this.t, u = eout(seg(t, 0, 2.2), 2); if (t < dt * 1.5) this.M0 = H.clone(); const a = t * 1.15, r = 620 - 180 * u, sway = Math.sin(t * 1.7) * 60; if (t < 1) this.under(Math.cos(a) * r, Math.sin(a) * r, t); else { const h = eout(seg(t, 1, 3.4), 2); H.set(Math.cos(a) * r * (1 - h * 0.75), lerp(-900, 1080 + sway, h), Math.sin(a) * r * (1 - h * 0.75)); this.gape = 0.5 + Math.sin(t * 3) * 0.3; const P = this.g.player; this.face = V3(P.pos.x - this.c[0], 300, P.pos.z - this.c[1]); } }
    else if (this.ph === PH.down) { const u = ein(seg(this.t, 0, 0.35), 2); H.x += (0 - H.x) * Math.min(1, dt * 9); H.z += (0 - H.z) * Math.min(1, dt * 9); H.y = lerp(1000, 170, u); this.gape = 0.1; }
    else if (this.ph === PH.up) { const t = this.t; H.set(0, t < 1.1 ? lerp(170, 1500, eout(t / 1.1, 2)) : lerp(1500, -900, ein(seg(t, 1.1, 2.2), 2)), Math.max(0, t - 0.9) * -500); this.gape = 0.9; this.face = V3(0, 3000, 100); }
    else if (this.ph === PH.dead) { const t = this.t; if (t < 1.6) { H.x *= 0.96; H.z *= 0.96; H.y += (1700 - H.y) * Math.min(1, dt * 3); this.gape = 1; this.face = V3(0, 4000, 200); } else { const u = ein(seg(t, 1.6, 2.4), 2.2); H.y = lerp(1700, 160, u); H.z = u * 1100; } }
    for (const S of this.sacs) S.open = S.i === 4 || (this.P[BACK[S.i]] && this.P[BACK[S.i]].y > -90);
    this.pose(dt, time, false); this.gape = undefined; this.face = null;
    // the bell: on its chain; down on its head; thrown off
    const want = this.ph === PH.down ? 1190 : 2350; if (this.ph === PH.down && this.t < 0.45) { this.bellV -= dt * 5200; this.bellY = Math.max(-1160, this.bellY + this.bellV * dt); } else { this.bellV = 0; if (this.ph !== PH.down) this.bellY += (0 - this.bellY) * Math.min(1, dt * 1.6); } const by = 2350 + this.bellY; void want; const on = this.ph === PH.down && this.t > 0.3, k = this.ph === PH.up ? Math.max(0, 1 - this.t / 2.4) : 0;
    this.ringing = Math.max(0, (this.ringing || 0) - dt); const sw = Math.sin(time * 0.9) * 0.02 + Math.sin(this.ringing * 11) * 0.12 * this.ringing; this.bell.position.copy(this.w(this.sp('bx', on ? -Math.cos(this.layA || 0) * 330 : 0, 1.5, dt), this.sp('bz', on ? -Math.sin(this.layA || 0) * 330 : k * 900, 1.5, dt), by)); this.bell.rotation.set(on ? 0.16 : k * 1.2, 0, sw + (on ? 0.12 : 0)); this.clap.rotation.z = -sw * 1.8; this.clap.visible = !this.sacs[4].alive;
    { const a = this.bell.position, b = this.w(0, 0, 5200), d = b.clone().sub(a), L = d.length(); this.chain.visible = this.ph !== PH.down && this.ph !== PH.up; this.chain.position.copy(a).addScaledVector(d, 0.5); this.chain.scale.set(1, L, 1); this.chain.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }
    // the water, and the blaze that runs through it
    this.waterTex.offset.x = time * 0.012; this.waterTex.offset.y = Math.sin(time * 0.3) * 0.05; const sk = this.shockK; this.shockK = Math.max(0, sk - dt * 1.5); this.glint.material.color.setRGB(lerp(0.3, 1, Math.min(1, sk * 3)), lerp(0.9, 0.12, Math.min(1, sk * 3)), lerp(0.6, 0.05, Math.min(1, sk * 3))); this.glint.material.opacity = 0.06 + Math.sin(time * 1.3) * 0.02 + sk * 0.75; { const q = Math.min(1, sk * 2.2); this.water.material.color.setRGB(1 + q * 1.6, 1 - q * 0.7, 1 - q * 0.8); }
    // where it is under the water: a dark shape, bubbles
    { const sub = H.y < -100 && this.ph === PH.fight; this.shade.material.opacity += ((sub ? 0.55 : 0) - this.shade.material.opacity) * Math.min(1, dt * 6); this.shade.position.copy(this.w(H.x, H.z, CIS.water + 3)); this.shade.scale.setScalar(420); if (sub && Math.random() < dt * 30) this.g.fx.add({ pos: this.w(H.x + rnd(-300, 300), H.z + rnd(-300, 300), CIS.water + 6), vel: V3(0, rnd(60, 200), 0), life: 0.6, size0: rnd(14, 40), size1: 6, c0: [0.8, 1, 0.92, 0.8], c1: [0.6, 0.9, 0.8, 0], fadeOut: 0.3 }); }
    for (let i = 0; i < N; i++) { const p = this.P[i], w = this['pw' + i] ?? p.y; if ((w < 0) !== (p.y < 0) && this.ph !== PH.down) { if (i % 2 === 0) this.splash(p.x, p.z, 260, 0.45); } this['pw' + i] = p.y; if (p.y > -150 && p.y < 260 && Math.random() < dt * 5) this.g.fx.add({ pos: this.w(p.x + rnd(-240, 240), p.z + rnd(-240, 240), 26), vel: V3(rnd(-120, 120), rnd(150, 420), rnd(-120, 120)), gravity: 900, life: 0.7, size0: 26, size1: 8, c0: [0.75, 1, 0.9, 0.9], c1: [0.4, 0.8, 0.6, 0], fadeOut: 0.4, tex: 'FX_Disc' }); }
    if (!this.has('m_surge')) for (const f of this.foam) f.visible = false;
    for (const Z of this.g.enemies) if (Z === this.bossE() && Z.puppet) Z.puppet.visible = false;
  }

  // ---------------------------------------------------------------- its moves
  drive(M, on) { if (on) { this.driving = M; this.M0 = this.H.clone(); } else if (this.driving === M) { this.driving = null; this.sw = Math.atan2(this.H.z, this.H.x); } }
  // the length of the cistern, mouth open, and then it lies there. p: from, to, how long it lies
  m_lunge0(M) { const [x0, y0, x1, y1] = M.p; M.d.mk = this.lane(x0, y0, x1, y1, 330, 1.7); this.drive(M, true); this.loud('S_Groan1', x0, y0, 1.3, 0.4); }
  m_lunge(M, dt) {
    const [x0, y0, x1, y1, lie] = M.p, t = M.t, H = this.H, len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len, go = 1.15;
    if (t < 1.35) this.under(x0 - ux * 900, y0 - uy * 900, t / 1.35); else if (t < 1.7) { const u = (t - 1.35) / 0.35; H.set(x0 - ux * 900 * (1 - u), lerp(-900, 60, u), y0 - uy * 900 * (1 - u)); this.gape = 1; }
    else if (t < 1.7 + go) { const u = (t - 1.7) / go, e = u < 0.75 ? u * 1.14 : 1 - (1 - u) * (1 - u) * 2.32, d = Math.min(1, e) * len, was = M.d.at ?? 0; M.d.at = d; H.set(x0 + ux * d, 170 + Math.sin(Math.min(1, u * 3) * Math.PI) * 190, y0 + uy * d); this.gape = 1; if (!M.d.hit) M.d.hit = this.hitLane(x0 + ux * was, y0 + uy * was, x0 + ux * d, y0 + uy * d, 320, 1.3, 'The Leviathan', 1300); if (Math.random() < dt * 40) this.splash(H.x + rnd(-200, 200), H.z + rnd(-200, 200), 200, 0.35); if (Math.random() < dt * 14) this.g.shakeAt(this.w(H.x, H.z), 700); }
    else if (t < 1.7 + go + lie) { H.y = 175 + Math.sin(t * 2) * 14; this.gape = 0.35 + Math.sin(t * 4) * 0.12; if (this.on(M, 1.72 + go)) this.hint('sac', 'SHOOT THE GOLD SACS ON ITS BACK', 4, 3); }
    else if (t < 2.9 + go + lie) { const u = (t - 1.7 - go - lie) / 1.2, a = Math.atan2(uy, ux) + 0.9 * Math.min(1, u * 2); H.x += Math.cos(a) * dt * 900; H.z += Math.sin(a) * dt * 900; const r = Math.hypot(H.x, H.z); if (r > 3300) { H.x *= 3300 / r; H.z *= 3300 / r; } H.y = lerp(175, -500, ein(u, 1.5)); }
    else { this.drive(M, false); M.done = true; }
    if (this.on(M, 1.7)) { this.splash(x0, y0, 500, 1.2); this.roar(0.9, 0.7); }
  }
  // up under you, over in the air, and down again. p: x, y, where it comes down
  m_breach0(M) { const [x, y, u, v] = M.p; M.d.mk = [this.disc(x, y, 600, 1.55), this.disc(u, v, 660, 2.75)]; this.drive(M, true); }
  m_breach(M, dt) {
    const [x, y, u, v] = M.p, t = M.t, H = this.H; if (t < 1.25) { this.under(x, y, t / 1.25); if (t > 0.4 && Math.random() < dt * 60) { const a = Math.random() * TAU, r = Math.random() * 500; this.g.fx.add({ pos: this.w(x + Math.cos(a) * r, y + Math.sin(a) * r, 26), vel: V3(0, rnd(150, 500) * t, 0), gravity: 700, life: 0.6, size0: rnd(20, 60), size1: 10, c0: [0.8, 1, 0.92, 0.85], c1: [0.6, 0.9, 0.8, 0], fadeOut: 0.3, tex: 'FX_Disc' }); } }
    else if (t < 2.8) { const s = (t - 1.45) / 1.3, k = clamp(s, 0, 1.05); if (t < 1.45) H.set(x, lerp(-900, -200, (t - 1.25) / 0.2), y); else H.set(lerp(x, u, ss(k)), -200 + 4 * 2150 * k * (1 - k) * (1 - 0.1 * k), lerp(y, v, ss(k))); this.gape = s < 0.5 ? 1 : 0.5; }
    else { H.y = Math.max(-1300, H.y - dt * 1600); H.x += (u - x) * dt * 0.25; H.z += (v - y) * dt * 0.25; }
    if (this.on(M, 1.55)) { this.splash(x, y, 620, 2); this.hitDisc(x, y, 600, 1.25, 'The Leviathan', 1200, 1500); this.roar(1, 0.75); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.06); }
    if (this.on(M, 2.75)) { this.splash(u, v, 680, 2.2); this.hitDisc(u, v, 660, 1.2, 'The Leviathan', 1200); this.wave(u, v, 0.5, 1300, 2600, 'The Leviathan'); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.06); this.hint('sac', 'SHOOT THE GOLD SACS ON ITS BACK', 4, 3); }
    if (t > 4.1) { this.drive(M, false); M.done = true; }
  }
  // its tail drives walls of water across the whole place. p: which way, how many
  m_surge0(M) { const [a, n] = M.p; M.d.mk = this.lane(-Math.cos(a) * 3650 - Math.sin(a) * 0, -Math.sin(a) * 3650, -Math.cos(a) * 3350, -Math.sin(a) * 3350, 2300, 1.5, { col: YEL }); this.hint('jump', 'YELLOW  -  JUMP IT', 3.5, 2); this.loud('S_Groan1', -Math.cos(a) * 3400, -Math.sin(a) * 3400, 1.2, 0.5); void n; }
  m_surge(M, dt) {
    const [a, n] = M.p, sp = 1650, t = M.t - 1.5, ux = Math.cos(a), uy = Math.sin(a), Q = this.my(), pd = Q.x * ux + Q.y * uy; let any = t < 0;
    for (let i = 0; i < 3; i++) { const f = this.foam[i], s = t - i * 0.95, d = -3700 + sp * s; f.visible = i < n && s > 0 && d < 3750; if (i < n && d < 3750) any = true; if (!f.visible) continue; if (!M.d['s' + i]) { M.d['s' + i] = 1; this.splash(-ux * 3500, -uy * 3500, 900, 1); }
      const half = Math.sqrt(Math.max(0, 3790 * 3790 - d * d)) / 3790, up = Math.min(1, s / 0.3) * Math.min(1, (3750 - d) / 300); f.position.copy(this.w(ux * d, uy * d, 14)); f.rotation.y = -a + Math.PI / 2; f.scale.set(half, up, 1); const g = (pd - d) / sp; if (g > 0) this.bar = Math.min(this.bar, g);
      const w = M.d['w' + i]; M.d['w' + i] = pd - d; if (w !== undefined && w > 0 !== pd - d > 0 && Q.feet < 82) this.hurt(0.6, 'A wall of water', Q.x - ux * 200, Q.y - uy * 200, 700);
      for (let q = 0; q < 3; q++) if (Math.random() < dt * 60) { const z = rnd(-1, 1) * half * 3700; this.g.fx.add({ pos: this.w(ux * d - uy * z, uy * d + ux * z, 80), vel: V3(ux * 700, rnd(100, 420), uy * 700), gravity: 900, life: 0.7, size0: rnd(24, 60), size1: 14, c0: [1, 0.98, 0.85, 0.9], c1: [0.8, 0.9, 0.7, 0], fadeOut: 0.3, tex: 'FX_Disc' }); } }
    if (!any) M.done = true;
  }
  // its lantern blazes, and then all the water does: up onto a platform
  m_shock0() { this.hint('shock', 'GET UP ON A PLATFORM', 3, 3); this.g.audio.play('S_Phase', 1, 1.4); }
  m_shock(M, dt) {
    const t = M.t; if (t < 2.5) { this.shockK = 0.12 + 0.5 * (t / 2.5) * (0.6 + 0.4 * Math.sin(t * (8 + t * 8))); this.gape = 0.5; if (Math.random() < dt * 30 * t) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 3700, x = Math.cos(a) * r, y = Math.sin(a) * r; if (!dryAt(x, y)) this.g.fx.add({ pos: this.w(x, y, 30), vel: V3(0, rnd(100, 300), 0), life: 0.35, size0: 40, size1: 8, c0: [1, 0.75, 0.4, 1], c1: [1, 0.3, 0.1, 0], fadeOut: 0.2, tex: 'FX_Spark', kind: 'add', glow: 2 }); } }
    else if (t < 3.3) { this.shockK = 1.3; if (this.on(M, 2.5)) { this.g.audio.play('S_Explosion', 1, 1.3); this.g.shakeAt(this.g.player.pos, 900); const Q = this.my(); for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, r = 400 + Math.random() * 3200, x = Math.cos(a) * r, y = Math.sin(a) * r; if (!dryAt(x, y)) this.g.fx.arc(this.w(x, y, 24), this.w(x + rnd(-300, 300), y + rnd(-300, 300), rnd(200, 520)), [1, 0.7, 0.4]); } if (!dryAt(Q.x, Q.y) && Q.feet < 60) this.hurt(1.2, 'The blazing water', Q.x, Q.y, 0); } } else M.done = true;
  }
  rainFrom() { return this.lure.position.clone(); }
  m_rain(M) { this.gape = 0.95; super.m_rain(M); }
  m_scream0() { this.roar(1.2, 0.6); this.g.audio.play('S_Phase', 1); }
  m_scream(M) { this.gape = 1; if (this.on(M, 0.2) || this.on(M, 0.9)) { this.g.shakeAt(this.g.player.pos, 500); this.g.fx.add({ pos: this.lure.position.clone(), life: 0.7, size0: 400, size1: 6000, c0: [0.6, 1, 0.85, 0.5], c1: [0.3, 0.8, 0.7, 0], fadeOut: 0.6, tex: 'FX_Ring', kind: 'add', glow: 1.5 }); } if (M.t > 1.6) M.done = true; }

  // ---------------------------------------------------------------- the fight
  begin() { const E = this.bossOf('bell', () => this.aimed(), 16, { r: 330, h: 640, emerge: 3.6 }); if (!E) return; this.go(PH.rise); this.roar(1, 0.45); this.g.audio.play('S_Phase', 0.9); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.3); }
  phase(ph) { const g = this.g; if (ph !== PH.fight) { this.stop(); this.driving = null; }
    if (ph === PH.rise) this.splash(0, 0, 700, 1.4);
    if (ph === PH.coil) { this.roar(1.1, 0.9); }
    if (ph === PH.down) { this.ringing = 3; this.bellV = 0; g.audio.play('S_SlotStop', 1, 0.4); g.audio.play('S_Phase', 1, 0.5); this.shout('THE BELL IS DOWN  -  SHOOT IT', [1, 0.8, 0.3]); g.hitstop = Math.max(g.hitstop || 0, 0.1); this.boom = 0; }
    if (ph === PH.down) { const p = this.P[7]; this.layA = Math.atan2(p.z, p.x); }
    if (ph === PH.up) { this.roar(1.2, 0.8); this.ringing = 2; if (this.Q) { this.tr = this.Q.map((q) => q.clone()); this.H.copy(this.Q[0]); } }
    if (ph === PH.fight) this.sw = Math.atan2(this.H.z, this.H.x);
    if (ph === PH.dead) this.roar(1.2, 0.4); }
  told(k, a) { const g = this.g; if (k === 'ph') { if (!this.host) { this.ph = a | 0; this.t = 0; this.phase(this.ph); } } else if (k === 'pop') { const S = this.sacs[a | 0]; if (S) S.burst(); this.roar(0.7, 1.2); g.hitstop = Math.max(g.hitstop || 0, 0.08); } else if (k === 'act') this.act = a | 0; }
  tick(dt) { super.tick(dt); const g = this.g, E = this.bossE(); if (E && E.remote) E.pos.copy(this.aimed());
    if (this.ph === PH.down && !this.boom && this.t > 0.36) { this.boom = 1; this.thud(0, 0, 900, [0.45, 0.5, 0.48], 2); this.splash(0, 0, 800, 2); this.g.audio.play('S_SlotStop', 1, 0.3); }
    if (this.ph === PH.dead && !this.d1 && this.t > 2.4) { this.d1 = 1; this.thud(this.H.x, this.H.z, 900, [0.45, 0.5, 0.48], 2); this.splash(this.H.x, this.H.z, 800, 2.2); }
    // it shoulders you out of its body
    const P = g.player; if (!P.dead) for (let i = 0; i < N; i++) { const q = this.Q[i], r = 300 - i * 14, dx = P.pos.x - this.c[0] - q.x, dz = P.pos.z - this.c[1] - q.z, dy = P.pos.y - q.y, d = Math.hypot(dx, dz); if (Math.abs(dy) < r + 60 && d < r && d > 1) { const k = Math.min(1, dt * 12) * (r - d) / d; P.pos.x += dx * k; P.pos.z += dz * k; } }
    const [px, py] = this.loc(P.pos), pr = Math.hypot(px, py); if (pr > CIS.R - 40 && !(Math.abs(px) < 500 && py > 3000)) { P.pos.x = this.c[0] + px / pr * (CIS.R - 45); P.pos.z = this.c[1] + py / pr * (CIS.R - 45); }
  }
  run(dt) {
    const E = this.bossE();
    if (!E) { if (this.ph !== PH.dead && this.ph !== PH.rise) this.go(PH.dead); return; }
    if (E.dead) { if (this.ph !== PH.dead) { for (const S of this.sacs) S.drop(); this.clearAdds(); this.go(PH.dead); } return; }
    this.hp = E.health / E.maxHealth; const four = this.sacs.slice(0, 4);
    if (this.ph === PH.rise) { if (this.t > 4.2) { this.go(PH.fight); for (const S of four) S.grow(); this.cd = 0.2; } return; }
    this.adds(dt, this.ph === PH.down ? 4.5 : [3.4, 3, 2.6][this.act - 1], [18, 24, 30][this.act - 1], () => this.rimSpot(), 4);
    if (this.ph === PH.fight) {
      const act = this.hp > 0.66 ? 1 : this.hp > 0.33 ? 2 : 3; if (act > this.act && !this.driving) { this.tell('act', act); this.cast('m_scream'); this.cd = 1.2; }
      const n0 = four.filter((S) => S.alive).length; this.watchSacs(); if (four.filter((S) => S.alive).length < n0) E.takeHit(E.maxHealth * 0.02 / 0.3, E.pos, V3(0, 1, 0), false);
      if (!four.some((S) => S.alive)) { this.go(PH.coil); return; }
      if (!this.driving && !this.has('m_scream')) { this.cd -= dt; if (this.cd <= 0) this.next(); } return; }
    if (this.ph === PH.coil) { const S = this.sacs[4]; if (this.t > 2.4 && !S.alive && !this.rang) { S.grow(); this.rang = true; this.hint('bell', 'SHOOT THE BELL', 6, 9); this.waveT = 0.8; } if (this.rang) { this.waveT -= dt; if (this.waveT <= 0) { this.waveT = 3.2; this.wave(0, 0, 0.5, 1250, 4200, 'The Leviathan'); this.roar(0.5, 1.2); } if (S.alive && (!S.E || S.E.dead)) { this.watchSacs(); this.rang = false; this.openLeft = DOWN; this.go(PH.down); } } return; }
    if (this.ph === PH.down) { this.openLeft = Math.max(0, DOWN - this.t); if (this.openLeft <= 0) this.go(PH.up); return; }
    if (this.ph === PH.up) { if (this.t > 0.9 && !this.waved) { this.waved = true; this.wave(0, 0, 0.6, 1400, 4400, 'The Leviathan'); } if (this.t > 2.3) { this.waved = false; for (const S of four) S.grow(); this.go(PH.fight); this.cd = 0.5; } }
  }
  next() {
    const P = this.pick(); if (!P) { this.cd = 1; return; } const act = this.act, [x, y] = this.lead(P, 0.5); this.n++; this.cd = GAP2[act - 1]; const cl = (u, v, m) => { const r = Math.hypot(u, v); return r > m ? [u * m / r, v * m / r] : [u, v]; }, R0 = (L) => L.map((q) => Math.round(q));
    const L = ['lunge', 'lunge', 'breach', 'breach']; if (this.n > 2 && !this.has('m_shock')) L.push('shock', 'surge'); if (!this.has('m_surge')) L.push('surge'); let m = L[Math.floor(Math.random() * L.length)]; if (m === this.last) m = L[Math.floor(Math.random() * L.length)]; if (this.n === 1) m = 'lunge'; this.last = m;
    if (m === 'lunge') { const [px, py] = cl(x, y, 3000), a = Math.atan2(this.H.z - py, this.H.x - px) + rnd(-0.5, 0.5), ux = Math.cos(a), uy = Math.sin(a), b = px * ux + py * uy, c = px * px + py * py, q = Math.sqrt(Math.max(1, b * b - c + 3500 * 3500)), s0 = -b + q, s1 = Math.max(-b - q, -1500); this.cast('m_lunge', [...R0([px + ux * s0, py + uy * s0, px + ux * s1, py + uy * s1]), [3, 2.6, 2.2][act - 1]]); if (act > 1) this.later(2.2, () => { const p = this.rainAt(5 + act * 2, (u, v) => Math.hypot(u, v) < 3600); if (p.length && this.ph === PH.fight) this.cast('m_rain', p); }); }
    else if (m === 'breach') { const one = (Q) => { const [px, py] = cl(...this.lead(Q, 0.7), 3100), a = Math.atan2(-py, -px) + rnd(-0.9, 0.9), [u, v] = cl(px + Math.cos(a) * 2300, py + Math.sin(a) * 2300, 3200); this.cast('m_breach', R0([px, py, u, v])); }; one(P); if (act > 2) this.twice = true; }
    else if (m === 'surge') { this.cast('m_surge', [Math.round(Math.random() * 628) / 100, act]); this.cd += act > 1 ? 0.8 : 2; }
    else { this.cast('m_shock'); this.cd += act > 1 ? 1.4 : 2.6; }
  }
  rimSpot() { for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, r = rnd(1200, 3400), p = this.g.findFreeLocationNear(this.w(Math.cos(a) * r, Math.sin(a) * r, 0), 0, 300); if (p) return p.add(V3(0, 90, 0)); } return null; }
}
