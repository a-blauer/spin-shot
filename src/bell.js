// The Drowned Bell (NOTES 231): the third Behemoth. A flooded cistern under the hill: rot-water over the whole floor,
// six stone platforms in a ring standing just clear of it, a great bronze bell hung over the drain in the middle, and
// the Leviathan, an eel of pale flesh under plates of shelf fungus, swimming round and round with its lantern lit.
//   - The water hurts and slows whoever stands in it. Three of the platforms carry a valve: stand on one to turn it
//     (8 seconds; two players turn it twice as fast). Each valve lowers the water by a third.
//   - With all three turned the cistern is dry and the Leviathan is stranded, thrashing. Shoot the bell: the note stuns
//     it and its gills open. That is the damage phase, 22 seconds. Then the valves spin back and the water rises.
//   - Its moves: its head comes down on a platform and breaks it for 10 seconds; its lantern sweeps a beam across the
//     cistern; while it is stranded it thrashes rings across the floor that you jump; leeches come out of the water.
//   - Under an eighth of its health the water is gone for good and it coils round the bell: the final stand, on a clock.
// Built like raid.js and hive.js: the host runs it, everything dangerous is a hazard, the rest rides in the level's state.
import * as THREE from 'three';
import { DATA, lin } from './data.js';
import { wob } from './propkit.js';
import { geoMesh as mesh, glowMat } from './raid.js';
import { loadRig, Rigged } from './rigged.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
// the layout, in the arena's own frame (x east, y north, z up)
export const CIS = { R: 3800, platAt: 2400, platR: 620, dais: 540, land: [0, 3420], landR: 430, swim: 3150, water: 22, turn: 8, enrage: 480, dmgT: 22, finalT: 35, finalAt: 0.125, floodT: 6, breakT: 12, slamT: 3.4 };
export const PLATS = [0, 1, 2, 3, 4, 5].map((k) => { const a = Math.PI / 6 + (k * TAU) / 6; return [Math.cos(a) * CIS.platAt, Math.sin(a) * CIS.platAt]; });   // 1 is the north one, by the way in
export const VALVES = [0, 2, 4];
// dry ground: a platform that is standing, the dais under the bell, the landing you come in on and its pier
export function dryAt(x, y, broken = -1) {
  if (Math.hypot(x, y) < CIS.dais) return true;
  for (let k = 0; k < 6; k++) if (k !== broken && Math.hypot(x - PLATS[k][0], y - PLATS[k][1]) < CIS.platR) return true;
  if (Math.hypot(x - CIS.land[0], y - CIS.land[1]) < CIS.landR) return true;
  return Math.abs(x) < 170 && y > PLATS[1][1] && y < CIS.land[1];
}
const SLAM = [0.3, 0.75, 0.95], LURE = [1, 0.85, 0.35], THRASH = [0.45, 0.9, 0.8];
const same = (a, b) => a && Math.abs(a[0] - b[0]) < 0.02 && Math.abs(a[1] - b[1]) < 0.02 && Math.abs(a[2] - b[2]) < 0.02;
const PH = { rise: 0, drain: 1, bell: 2, dmg: 3, flood: 4, final: 5, dead: 6, wipe: 7 };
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
// a valve: a stone plinth, an iron column with a gearbox, and a spoked wheel on top (the wheel is its own mesh, to turn)
function valveMesh() { return mesh((G) => { G.lathe([[150, 0], [150, 40], [110, 60], [110, 90]], (k) => (k % 2 ? STONE2 : STONE), 10); G.lathe([[46, 90], [40, 300], [60, 320], [60, 380], [30, 400]], IRON, 10); G.box(0, 0, 350, 80, 80, 34, BRONZE2); for (const e of [-1, 1]) G.tube([[e * 60, 0, 120], [e * 150, 0, 60], [e * 210, 0, 0]], 16, IRON, { S: 6, M: 5 }); }); }
function wheelMesh() { return mesh((G) => { G.lathe([[170, -14], [188, 0], [170, 14]], BRONZE, 24, [0, 0, 0], [1, 1], true); G.lathe([[150, -10], [170, -14], [170, 14], [150, 10]], BRONZE, 24, [0, 0, 0], [1, 1], true); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; G.tube([[0, 0, 0], [Math.cos(a) * 172, Math.sin(a) * 172, 0]], 11, BRONZE2, { S: 5, M: 3 }); G.blob(Math.cos(a) * 196, Math.sin(a) * 196, 0, 20, 20, 20, BRONZE, { e: 2, nu: 6, nv: 4 }); } G.blob(0, 0, 0, 34, 34, 26, BRONZE2, { e: 2, nu: 8, nv: 6 }); }); }
// the top of a platform (the fight owns these, so one can be broken away): a paved disc with a kerb
function platMesh() { return mesh((G) => { const R = CIS.platR; G.lathe([[0, 34], [R - 60, 34], [R - 46, 40], [R - 6, 40], [R, 30], [R, -40], [R - 30, -70]], (k) => (k === 0 ? STONE : k < 4 ? STONE2 : STONE), 28); for (let k = 0; k < 8; k++) { const b = G.n; G.box(R * 0.52, 0, 35, R * 0.4, 5, 1.6, 0x34363a); G.place(b, { yaw: k * 45 }); } }); }

export class Bell {
  constructor(g, D) {
    this.g = g; this.D = D; const A = D.A(); this.A = A; this.c = A.c;
    this.ph = PH.rise; this.t = 0; this.enrage = CIS.enrage; this.valve = [0, 0, 0]; this.level = 1; this.broken = -1; this.brokenT = 0; this.cycle = 0; this.hp = 1;
    this.swimA = Math.PI * 1.5; this.slam = null; this.slamT = 7; this.lureT = 11; this.addT = 4; this.thrashT = 2.5; this.stunA = 0; this.bellId = 0; this.rung = 0; this.wetT = 0; this.swimTo = null; this.spitT = 6; this.biteT = 3; this.bileT = 4; this.strike = null; this.strikeT = 2;
    this.P = []; for (let i = 0; i < N; i++) this.P.push(V3(0, -900, 0));
    this.build();
  }
  w(x, y, z = 0) { return V3(this.c[0] + x, z, this.c[1] + y); }
  loc(p) { return [p.x - this.c[0], p.z - this.c[1]]; }
  get host() { return this.g.net.role !== 'client'; }
  me() { return this.g.net.me || 'me'; }
  players() { const g = this.g, L = [{ id: this.me(), pos: g.player.pos, vel: g.player.vel, dead: g.player.dead }]; for (const [k, G] of g.net.ghosts) if (G && G.pos) L.push({ id: k, pos: G.pos, dead: !!G.dead }); return L; }
  heartE() { const g = this.g, is = (B) => B && B.boss && B.boss.name === 'The Leviathan'; if (is(g.boss)) return g.boss; const B = g.enemies.find((E) => is(E) && !E.dead); if (B) g.boss = B; return B || null; }   // (NOTES 322, 326)

  // ---------------------------------------------------------------- the visuals (every machine)
  build() {
    const S = (this.root = new THREE.Group()); this.g.scene.add(S);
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
    // its lure, its eyes' glint, and the gills down its neck that open when it is stunned
    this.lure = new THREE.Group(); S.add(this.lure); this.lure.add(new THREE.Mesh(new THREE.SphereGeometry(70, 14, 10), glowMat([1, 0.9, 0.5])), new THREE.Mesh(new THREE.SphereGeometry(200, 14, 10), glowMat([1, 0.75, 0.3], 0.22)));
    this.gills = []; for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), glowMat([1, 0.45, 0.2], 0.95)); S.add(m); this.gills.push(m); }
    // the water: a sheet over the floor that drops as the valves turn, and a brighter skin of ripples on it
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d'); q.fillStyle = 'rgba(40,110,84,0.82)'; q.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 6 + Math.random() * 22; q.strokeStyle = `rgba(150,240,190,${0.1 + Math.random() * 0.2})`; q.lineWidth = 1.5; q.beginPath(); q.ellipse(x, y, r, r * 0.45, Math.random() * 3, 0, TAU); q.stroke(); }
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(9, 9); tx.colorSpace = THREE.NoColorSpace; this.waterTex = tx;
    this.water = new THREE.Mesh(new THREE.CircleGeometry(CIS.R + 40, 64), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.86, depthWrite: false })); this.water.rotation.x = -Math.PI / 2; this.water.position.copy(this.w(0, 0, CIS.water)); S.add(this.water);
    this.glint = new THREE.Mesh(new THREE.CircleGeometry(CIS.R + 40, 64), glowMat([0.3, 0.9, 0.6], 0.07)); this.glint.rotation.x = -Math.PI / 2; this.glint.position.copy(this.w(0, 0, CIS.water + 2)); S.add(this.glint);
    // the platforms' tops, the valves on three of them
    const pg = platMesh().geometry, pm = platMesh().material;
    this.plats = PLATS.map(([x, y], k) => { const G = new THREE.Group(); G.position.copy(this.w(x, y, 0)); S.add(G); G.add(new THREE.Mesh(pg, pm));
      // (NOTES 326) what shows a broken platform: a red ring on the water over it, and twenty marks round it that light one by one until it is back
      const W2 = new THREE.Group(); W2.position.copy(this.w(x, y, CIS.water + 6)); W2.visible = false; S.add(W2);
      const ring = new THREE.Mesh(new THREE.RingGeometry(CIS.platR - 90, CIS.platR + 10, 56), glowMat([1, 0.2, 0.1], 0.8)); ring.rotation.x = -Math.PI / 2; W2.add(ring);
      const fill = new THREE.Mesh(new THREE.CircleGeometry(CIS.platR - 40, 48), glowMat([1, 0.2, 0.1], 0.12)); fill.rotation.x = -Math.PI / 2; W2.add(fill);
      const marks = []; for (let j = 0; j < 20; j++) { const a = (j / 20) * TAU, m = new THREE.Mesh(new THREE.BoxGeometry(70, 6, 30), glowMat([1, 0.3, 0.2], 0.9)); m.position.set(Math.cos(a) * (CIS.platR + 50), 2, Math.sin(a) * (CIS.platR + 50)); m.rotation.y = -a; W2.add(m); marks.push(m); }
      return { G, k, sink: 0, W2, ring, fill, marks }; });
    this.valves = VALVES.map((k, i) => { const P = this.plats[k], base = valveMesh(), tilt = new THREE.Group(), wheel = wheelMesh(); tilt.position.y = 420; tilt.rotation.y = Math.atan2(PLATS[k][0], PLATS[k][1]); tilt.rotation.order = 'YXZ'; tilt.rotation.x = -1.05; tilt.add(wheel); P.G.add(base, tilt);   /* the wheel leans back like a ship's, facing the middle */
      const ticks = []; for (let j = 0; j < 28; j++) { const a = (j / 28) * TAU, m = new THREE.Mesh(new THREE.BoxGeometry(26, 4, 70), glowMat([1, 0.8, 0.3], 0.95)); m.position.set(Math.cos(a) * (CIS.platR - 110), 46, Math.sin(a) * (CIS.platR - 110)); m.rotation.y = -a + Math.PI / 2; P.G.add(m); ticks.push(m); }
      const ring = new THREE.Mesh(new THREE.RingGeometry(CIS.platR - 150, CIS.platR - 140, 48), glowMat([1, 0.8, 0.3], 0.5)); ring.rotation.x = -Math.PI / 2; ring.position.y = 44; P.G.add(ring);
      return { k, i, wheel, ticks, ring }; });
    // the bell over the drain, on its chain
    this.bell = new THREE.Group(); this.bell.position.copy(this.w(0, 0, 2050)); S.add(this.bell); this.bell.add(bellMesh()); this.clap = clapperMesh(); this.bell.add(this.clap);
    { const ch = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 3000, 6), new THREE.MeshBasicMaterial({ color: 0x1c1d20 })); ch.position.copy(this.w(0, 0, 2050 + 1560)); S.add(ch); }
    this.bellGlow = new THREE.Mesh(new THREE.SphereGeometry(760, 18, 12), glowMat([1, 0.8, 0.35], 0)); this.bellGlow.position.copy(this.w(0, 0, 1400)); S.add(this.bellGlow);
    this.noteRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), glowMat([1, 0.85, 0.4], 0)); this.noteRing.rotation.x = -Math.PI / 2; this.noteRing.position.copy(this.w(0, 0, 900)); S.add(this.noteRing);
    // the lantern's beam
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 1, 10, 1, true), glowMat(LURE, 0.7)); this.beam.visible = false; S.add(this.beam); this.beam.add(new THREE.Mesh(new THREE.CylinderGeometry(120, 120, 1, 10, 1, true), glowMat(LURE, 0.18)));
    this.beamHit = new THREE.Mesh(new THREE.SphereGeometry(190, 14, 10), glowMat([1, 0.9, 0.55], 0.7)); this.beamHit.visible = false; S.add(this.beamHit);
    this.pose(0, 0, true);
  }
  dispose() { if (!this.root) return; this.g.scene.remove(this.root); this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); this.root = null; }

  // where each joint of its spine wants to be (arena frame: x, up, y), by what it is doing
  spine(time) {
    const T = [], ph = this.ph, stranded = ph === PH.bell, sw = (i, r, hBase, amp, sp) => { const a = this.swimA - i * (GAP / r); return V3(Math.cos(a) * r, hBase + Math.sin(time * sp - i * 0.75) * amp + (i === 0 ? 110 : 0), Math.sin(a) * r); };
    if (ph === PH.dmg || ph === PH.dead) { const c = Math.cos(this.stunA), s = Math.sin(this.stunA), live = ph === PH.dmg ? 1 : 0; for (let i = 0; i < N; i++) { const d = 760 + i * GAP * 0.92, wv = Math.sin(i * 0.95 + live * time * 0.9) * (300 + live * 90 * (i / N)); T.push(V3(c * d - s * wv, (ph === PH.dead ? 110 : 190) - i * 6 + (i === 0 ? 40 : 0) + live * Math.max(0, Math.sin(time * 1.3 - i * 0.5)) * 50, s * d + c * wv)); } this.aimHead(T, time); return T; }
    if (ph === PH.final) { for (let i = 0; i < N; i++) { const a = time * 0.4 - i * 0.5, r = 1120 - i * 26; T.push(V3(Math.cos(a) * r, 760 - i * 62 + Math.sin(time * 1.4 - i) * 40, Math.sin(a) * r)); } this.aimHead(T, time); return T; }
    const r = stranded ? 1750 : CIS.swim, rise = ph === PH.rise ? (1 - ss(this.t / 3.6)) * -700 : 0;
    for (let i = 0; i < N; i++) T.push(sw(i, r, (stranded ? 210 : -40 + 190 * (1 - this.level)) + rise, stranded ? 110 : 70, stranded ? 2.6 : 1.6));
    // a slam: the head and neck leave the ring, rear up over the platform, and come down on it
    const S = this.slam; if (S && S.k >= 0) { const [px, py] = PLATS[S.k], u = S.t / S.T, up = ss(u / 0.7), fall = u < 0.84 ? 0 : Math.pow(Math.min(1, (u - 0.84) / 0.16), 2), back = u > 1.3 ? ss((u - 1.3) / 0.9) : 0, w = up * (1 - back);   /* (NOTES 326) a slow rise, a hold over the platform, the drop, a slow pull back */
      for (let i = 0; i < 8; i++) { const k = w * (1 - (i / 8) * (i / 8)), tx = px * (1 + i * 0.062), tz = py * (1 + i * 0.062), h = i === 0 ? 1150 - fall * fall * 1040 : 1150 - i * 150 - fall * Math.max(0, 760 - i * 150); T[i].x += (tx - T[i].x) * k; T[i].z += (tz - T[i].z) * k; T[i].y += (h - T[i].y) * k; } }
    return T;
  }
  // (NOTES 326) a strike: the head draws back, then lunges down at the marked spot, and is pulled back
  aimHead(T, time) { const S = this.strike; if (!S) return; const u = S.t / S.T, back = u < 0.75 ? ss(u / 0.75) : 1, hit = u < 0.75 ? 0 : Math.pow(Math.min(1, (u - 0.75) / 0.25), 2), rec = u > 1.15 ? ss((u - 1.15) / 0.7) : 0, w = (u < 0.75 ? back * 0.35 : 0.35 + 0.65 * hit) * (1 - rec);
    for (let i = 0; i < 4; i++) { const k = w * (1 - i / 4), tx = S.x * (1 - i * 0.14), tz = S.y * (1 - i * 0.14), h = i === 0 ? 120 + (1 - hit) * 700 : 300 + i * 160; T[i].x += (tx - T[i].x) * k; T[i].z += (tz - T[i].z) * k; T[i].y += (h - T[i].y) * k; } }
  rigMats() { const L = this.segs.map((m) => m.matrix); L.push(this.jawM.matrix); return L; }
  pose(dt, time, snap) {
    const T = this.spine(time), k = snap ? 1 : Math.min(1, dt * (this.ph === PH.dmg ? 2.4 : this.slam ? 4.2 : this.strike ? 3.6 : 2.8));   // (NOTES 326) heavier: it follows its targets more slowly
    for (let i = 0; i < N; i++) this.P[i].lerp(T[i], k);
    const X = V3(), Y = V3(), Z = V3(), m = this._m || (this._m = new THREE.Matrix4()), up = V3(0, 1, 0);
    for (let i = 0; i < N; i++) { const a = this.P[Math.max(0, i - 1)], b = this.P[Math.min(N - 1, i + (i === 0 ? 1 : 0))];
      Z.copy(i === 0 ? this.P[0] : a).sub(i === 0 ? this.P[1] : this.P[Math.min(N - 1, i + 1)]);   /* (NOTES 238) each joint faces along the bend through it, not along the length ahead of it */ if (Z.lengthSq() < 1) Z.set(0, 0, 1); Z.normalize(); X.crossVectors(up, Z); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X);
      const roll = Math.sin(time * 1.6 - i * 0.6) * (this.ph === PH.bell ? 0.5 : 0.14); X.applyAxisAngle(Z, roll); Y.applyAxisAngle(Z, roll);
      m.makeBasis(X, Y, Z).setPosition(this.c[0] + this.P[i].x, this.P[i].y, this.c[1] + this.P[i].z); this.segs[i].matrix.copy(m); this.segs[i].matrixWorldNeedsUpdate = true; void b; }
    // the lure rides the end of its stalk; the gills sit along the first two segments
    const hm = this.segs[0].matrix;
    // the jaw: slack and breathing at rest, gaping as it rears to strike and while it thrashes, hanging open when it is stunned
    { const S2 = this.slam, rear = S2 && S2.k >= 0 && S2.t < S2.T * 1.1 ? 1 : 0, want = this.ph === PH.dmg ? 0.62 : this.ph === PH.dead ? 0.8 : rear ? 0.95 : this.ph === PH.bell ? 0.55 + Math.sin(time * 6) * 0.3 : this.ph === PH.final ? 0.5 + Math.sin(time * 3) * 0.3 : 0.16 + Math.sin(time * 1.4) * 0.06;
      this.jawK += (want - this.jawK) * Math.min(1, dt * 6 + (snap ? 1 : 0)); const jm = this._jm || (this._jm = new THREE.Matrix4()), rx = this._rx || (this._rx = new THREE.Matrix4());
      jm.makeTranslation(0, -50, 90);
      // (NOTES 235) the jaw must not go through the floor: it opens only as far as the ground lets it, and the rest of the gape lifts the skull instead
      const e = hm.elements, hingeY = e[5] * -50 + e[9] * 90 + e[13], pitch = Math.asin(Math.max(-1, Math.min(1, e[9]))), aMax = Math.max(0.02, pitch - Math.asin(Math.max(-1, Math.min(1, (230 - hingeY) / 900)))), aJaw = Math.min(this.jawK, aMax), lift = this.jawK - aJaw;
      if (lift > 0.001) { rx.makeRotationX(-lift); hm.multiply(jm).multiply(rx).multiply(jm.clone().invert()); }
      rx.makeRotationX(aJaw + lift); this.jawM.matrix.copy(hm).multiply(jm).multiply(rx);
      this.lure.position.set(0, 640, 1070).applyMatrix4(hm); this.jawM.matrixWorldNeedsUpdate = true;
      for (const Y of this.eyes) { Y.G.position.set(Y.e * 266, 124, 500).applyMatrix4(hm); Y.G.quaternion.setFromRotationMatrix(hm); const dim = this.ph === PH.dmg || this.ph === PH.dead ? 0.6 : 1; Y.iris.material.opacity = dim; Y.iris.material.color.setRGB(1, this.ph === PH.final ? 0.4 : 0.85, this.ph === PH.final ? 0.2 : 0.3); }
      this.throat.position.set(0, this.rig ? -150 : -10, this.rig ? 330 : 200).applyMatrix4(hm); this.throat.scale.setScalar(0.4 + this.jawK * 1.1); this.throat.material.opacity = Math.min(0.9, this.jawK * 1.2); }
    if (this.rig) this.rig.pose(this.rigMats()); const lp = 1 + Math.sin(time * 5) * 0.12; this.lure.scale.setScalar(lp * (this.ph === PH.dmg ? 0.4 : 1));
    const open = this.ph === PH.dmg || this.ph === PH.final ? 1 : 0; this.gillK = (this.gillK || 0) + (open - (this.gillK || 0)) * Math.min(1, dt * 4 + (snap ? 1 : 0));
    this.gills.forEach((g2, j) => { const sg = this.segs[1 + (j >> 1) % 2].matrix, e = j % 2 ? 1 : -1, row = j >> 1; if (this.rig) g2.position.set(e * 262, 6, -40 - row * 60).applyMatrix4(hm); else g2.position.set(e * 205, 60 - row * 6, 90 - row * 150).applyMatrix4(this.segs[1].matrix); void sg; g2.scale.set(30 + this.gillK * 26, 70 + this.gillK * 60 + Math.sin(time * 9 + j) * 10 * this.gillK, 60 + this.gillK * 50); g2.visible = this.gillK > 0.05; g2.material.opacity = 0.5 + 0.45 * this.gillK; });
  }
  // (NOTES 326) it turns toward where it wants to be at a set pace; it never jumps round the ring
  steer(dt, base) { this.swimA += dt * base; if (this.swimTo == null) return; let d = this.swimTo - this.swimA; d = Math.atan2(Math.sin(d), Math.cos(d)); const m = dt * 0.9; if (Math.abs(d) <= m) { this.swimA += d; this.swimTo = null; } else this.swimA += Math.sign(d) * m; }
  heartWorld() { const p = this.P[1]; return V3(this.c[0] + p.x, p.y + 40, this.c[1] + p.z); }
  watch() { for (const H of this.g.hazards.list) { if (H.bellSeen || H.kind !== 'Marker') continue; H.bellSeen = true; if (same(H.color, LURE)) (this.lures || (this.lures = [])).push(H); } }
  track(key, time) {
    const L = (this[key] = (this[key] || []).filter((H) => { if (H.done || H.age >= H.life) { this[key + 'Was'] = { p: H.pos.clone(), at: time }; return false; } return true; }));
    let next = null; for (const H of L) if (!next || H.life - H.age < next.life - next.age) next = H;
    const was = this[key + 'Was'], since = was ? time - was.at : 9;
    if (next) { const rem = next.life - next.age; if (was && since < 0.45 && since + rem < 0.6) return { p: was.p.clone().lerp(next.pos, since / Math.max(0.001, since + rem)), k: 1 }; if (rem < 0.5) return { p: next.pos.clone(), k: 1 - rem / 0.5 }; return null; }
    if (was && since < 0.22) return { p: was.p.clone(), k: 1 - since / 0.22 };
    return null;
  }
  animate(dt, time) {
    this.pose(dt, time, false);
    // the water: its height follows the level; its skin drifts
    const wy = CIS.water * this.level - 46 * (1 - this.level); this.water.position.y += (wy - this.water.position.y) * Math.min(1, dt * 1.2);   // (NOTES 326) it drains over a few seconds this.glint.position.y = this.water.position.y + 2; this.water.visible = this.glint.visible = this.water.position.y > -40;
    this.waterTex.offset.x = time * 0.012; this.waterTex.offset.y = Math.sin(time * 0.3) * 0.05; this.glint.material.opacity = 0.05 + Math.sin(time * 1.3) * 0.02;
    // platforms: one may be broken down into the water for a while
    for (const P of this.plats) { const want = P.k === this.broken ? 1 : 0; P.sink += (want - P.sink) * Math.min(1, dt * (want ? 5 : 1.5)); P.G.position.y = -P.sink * 260; P.G.rotation.z = P.sink * 0.22; P.G.rotation.x = P.sink * -0.14;
      // (NOTES 326) broken: under the water, ringed in red, the marks filling in as its time runs out, bubbles where it went down
      P.W2.visible = P.sink > 0.05 && want > 0; if (P.W2.visible) { const left = Math.max(0, this.brokenT) / CIS.breakT, lit = Math.round((1 - left) * 20), pulse = 0.65 + Math.sin(time * 6) * 0.25; P.ring.material.opacity = pulse; P.fill.material.opacity = 0.18 + pulse * 0.15;
        P.marks.forEach((m, j) => { const on = j < lit; m.material.color.setRGB(on ? 0.9 : 1, on ? 0.95 : 0.25, on ? 0.8 : 0.15); m.material.opacity = on ? 0.95 : 0.55; });
        if (Math.random() < dt * 10) { const a = Math.random() * TAU, r = Math.random() * CIS.platR * 0.8, [px, py] = PLATS[P.k]; this.g.fx.add({ pos: this.w(px + Math.cos(a) * r, py + Math.sin(a) * r, CIS.water + 4), vel: V3(0, 80 + Math.random() * 80, 0), life: 0.6, size0: 14 + Math.random() * 14, size1: 4, c0: [0.75, 0.95, 0.85, 0.8], c1: [0.6, 0.9, 0.8, 0], fadeOut: 0.3 }); } } }
    // valves: the wheel turns with its progress, the ticks round the platform fill in, the ring pulses while it waits
    for (const V of this.valves) { const p = this.valve[V.i]; V.wheel.rotation.y = p * TAU * 3; V.ticks.forEach((m, j) => { m.visible = j < Math.round(p * 28); }); V.ring.material.opacity = p >= 1 ? 0.15 : 0.35 + Math.sin(time * 4 + V.i) * 0.2; V.ring.material.color.setRGB(p >= 1 ? 0.5 : 1, p >= 1 ? 1 : 0.8, p >= 1 ? 0.6 : 0.3); }
    // the bell: it glows when it can be rung, swings and sends a ring out when it is
    const can = this.ph === PH.bell; this.bellGlow.material.opacity = can ? 0.1 + Math.sin(time * 5) * 0.05 : 0; this.rung = Math.max(0, this.rung - dt);
    const sw = this.rung > 0 ? Math.sin((2.4 - this.rung) * 9) * 0.32 * (this.rung / 2.4) : Math.sin(time * 0.6) * 0.015; this.bell.rotation.z = sw; this.clap.rotation.z = -sw * 1.7;
    const nr = this.rung > 0 ? 1 - this.rung / 2.4 : 1; this.noteRing.scale.setScalar(200 + nr * 3800); this.noteRing.material.opacity = this.rung > 0 ? 0.8 * (1 - nr) : 0;
    // the lantern's beam: from the lure to wherever the sweep has got to
    const B = this.track('lures', time);
    if (B) { const a = this.lure.position.clone(), d = B.p.clone().sub(a), wd = (0.3 + 0.7 * B.k) * (1 + Math.sin(time * 37) * 0.07); this.beam.visible = this.beamHit.visible = true; this.beam.position.copy(a).addScaledVector(d, 0.5); this.beam.scale.set(wd, d.length(), wd); this.beam.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); this.beamHit.position.copy(B.p).add(V3(0, 40, 0)); this.beamHit.scale.setScalar(wd);
      if (Math.random() < dt * 40) this.g.fx.add({ pos: B.p.clone().add(V3((Math.random() - 0.5) * 140, 30, (Math.random() - 0.5) * 140)), vel: V3(0, 300 + Math.random() * 400, 0), life: 0.5, size0: 34, size1: 6, c0: [1, 0.9, 0.5, 1], c1: [1, 0.6, 0.2, 0], fadeOut: 0.3, tex: 'FX_Spark', kind: 'add', glow: 2 }); }
    else this.beam.visible = this.beamHit.visible = false;
    // nothing of the enemies the fight uses shows as itself
    for (const Z of this.g.enemies) if ((Z.bellTarget || Z === this.heartE()) && Z.puppet) Z.puppet.visible = false;
    // spray where its back breaks the water
    if (this.level > 0.2 && Math.random() < dt * 14) { const i = 1 + Math.floor(Math.random() * (N - 2)), p = this.P[i]; if (p.y > -260) this.g.fx.add({ pos: this.w(p.x + (Math.random() - 0.5) * 300, p.z + (Math.random() - 0.5) * 300, this.water.position.y + 10), vel: V3((Math.random() - 0.5) * 200, 260 + Math.random() * 300, (Math.random() - 0.5) * 200), gravity: 900, life: 0.7, size0: 22, size1: 6, c0: [0.7, 1, 0.85, 0.9], c1: [0.4, 0.8, 0.6, 0], fadeOut: 0.4, tex: 'FX_Spark', kind: 'add', glow: 1 }); }
  }

  // ---------------------------------------------------------------- the fight
  begin() {
    const g = this.g, bi = DATA.bosses.findIndex((b) => b.name === 'The Leviathan'); if (bi < 0) return;
    const more = g.net.role === 'host' ? g.net.ghosts.size : 0;
    const E = g.spawnEnemy(0, this.heartWorld(), false, bi, 1, 2.9 * 1.25 * (1 + 1.0 * more), 0, false);
    E.raidHeart = (dt) => { E.pos.copy(this.heartWorld()); E.vel.set(0, 0, 0); if (E.emerge > 0) E.emerge -= dt; };
    E.finalInv = 999; E.emerge = 3.8; E.hitR = 430; E.hitH = 560; E.feetOffset = 280; E.radius = 430; E.half = 280;
    g.boss = E; g.bossSpawned = true; this.ph = PH.rise; this.t = 0;
    g.audio.play('S_BossRoar', 1, 0.45); g.audio.play('S_Phase', 0.9); g.hitstop = Math.max(g.hitstop || 0, 0.3);
  }
  say(t, col = [0.5, 0.9, 0.8], d = 3) { this.g.banner(t, col, d); }
  go(ph) { this.ph = ph; this.t = 0; const E = this.heartE(); if (E) E.finalInv = ph === PH.dmg || ph === PH.final || ph === PH.dead ? 0 : 999; }
  tick(dt) {
    const g = this.g, time = g.time || 0; this.t += dt; if (this.ph === PH.rise && !this.g.boss) this.t = 0;   /* (NOTES 242) it does not start to rise until the fight has begun, so it rises once, not twice */
    if (this.host) this.run(dt);
    else { this.steer(dt, this.ph === PH.bell ? 0.5 : 0.3); if (this.slam) this.slam.t += dt; if (this.strike) this.strike.t += dt; }
    this.watch(); this.animate(dt, time);
    const E = this.heartE(); if (E) {
      E.raidImmune = !(this.ph === PH.dmg || this.ph === PH.final);
      const n = this.valve.filter((p) => p >= 1).length, me = g.player, [mx, my] = this.loc(me.pos), on = this.valves.find((V) => this.valve[V.i] < 1 && V.k !== this.broken && Math.hypot(mx - PLATS[V.k][0], my - PLATS[V.k][1]) < CIS.platR);
      E.raidSay = this.ph === PH.rise ? 'IT SURFACES' : this.ph === PH.drain ? (on ? `TURNING THE VALVE  ${Math.round(this.valve[on.i] * 100)}%  -  STAY ON THE PLATFORM` : `IMMUNE  -  OPEN ALL 3 VALVES TO DRAIN THE WATER  ${n} / 3`) : this.ph === PH.bell ? 'IT IS STRANDED  -  SHOOT THE BELL' : this.ph === PH.dmg ? 'STUNNED  -  ITS GILLS ARE OPEN' : this.ph === PH.flood ? 'THE WATER RISES  -  GET TO A PLATFORM' : this.ph === PH.final ? 'IT COILS ROUND THE BELL  -  KILL IT' : this.ph === PH.wipe ? '' : 'IT DIES';
      E.raidClock = this.ph === PH.final ? this.finalLeft : this.ph === PH.dmg ? this.dmgLeft : this.enrage; E.raidClockCol = this.ph === PH.final ? '#ff5a3a' : this.ph === PH.dmg ? '#ffd24d' : this.enrage < 60 ? '#ff5a3a' : '#a8e8d8';
    }
    // the water: whoever stands in it while there is any is hurt and slowed (each player's own machine sees to its own)
    const P = g.player; this.wetT -= dt;
    if (!P.dead && !P.chop && this.level > 0.1 && this.ph !== PH.rise && this.ph !== PH.dead && this.wetT <= 0) { const [px, py] = this.loc(P.pos); if (P.pos.y < 120 && !dryAt(px, py, this.broken)) { this.wetT = 0.5; P.receiveDamage((P.maxHealth || 100) * 0.035 * (0.4 + 0.6 * this.level), { pos: P.pos.clone(), who: 'Rot-water' }, false, 0.3, 0.9); if (!this.wetSaid || g.time - this.wetSaid > 6) { this.wetSaid = g.time; g.hud.toast('The rot-water burns. Get onto a platform.', '#a8e8d8'); } } }
  }
  run(dt) {
    const g = this.g, E = this.heartE(), L = this.players(), alive = L.filter((p) => !p.dead);
    if (!E) { if (this.ph !== PH.dead && this.ph !== PH.rise) this.go(PH.dead); return; }
    if (E.dead) { if (this.ph !== PH.dead) { this.stunA = Math.atan2(this.P[0].z, this.P[0].x); this.go(PH.dead); this.level = 0; this.dropBell(); } return; }
    this.hp = E.health / E.maxHealth;
    if (this.ph !== PH.final && this.ph !== PH.wipe && this.ph !== PH.rise) { this.enrage -= dt; if (this.enrage <= 0) return this.wipe('THE CISTERN KEEPS YOU'); }
    const dmg = E.attackDamage;
    this.steer(dt, this.ph === PH.bell ? 0.5 : 0.3);
    if (this.broken >= 0) { this.brokenT -= dt; if (this.brokenT <= 0) { this.broken = -1; g.hud.toast('The platform is back.', '#a8e8d8'); } }
    if (this.bile) this.bile = this.bile.filter((B) => { B.t -= dt; if (B.t > 0) return true; const H = g.hazards.fire(B.at, dmg * 0.35, 280, 6, lin(0.55, 0.85, 0.15)); if (H) H.label = 'The Leviathan’s bile'; return false; });   // (NOTES 326)
    if (this.ph !== PH.dmg && this.ph !== PH.final && this.strike) { this.strike.t += dt; if (this.strike.t > this.strike.T * 1.9) this.strike = null; }
    if (this.slam) { this.slam.t += dt; if (this.slam.t > this.slam.T * 2.3) this.slam = null; else if (!this.slam.hit && this.slam.t >= this.slam.T) { this.slam.hit = true; this.broken = this.slam.k; this.brokenT = CIS.breakT; const at = this.w(PLATS[this.slam.k][0], PLATS[this.slam.k][1], 0); g.shakeAt(at, 1600); g.fx.quake(at, 700); g.fx.dust(at, lin(0.45, 0.42, 0.38), 220); g.audio.playAt('S_Slam', at, 1, 0.6); g.audio.playAt('S_Explosion', at, 0.6, 0.6); } }
    switch (this.ph) {
      case PH.rise: if (this.t > 4) { this.go(PH.drain); this.say('DRAIN THE CISTERN', [1, 0.8, 0.3]); } return;
      case PH.drain: this.work(dt, alive); this.pressure(dt, dmg, alive, 1); this.spit(dt, dmg, alive);
        if (this.valve.every((p) => p >= 1)) { this.go(PH.bell); this.level = 0; this.thrashT = 3; this.say('IT IS STRANDED  -  SHOOT THE BELL', [1, 0.85, 0.4]); g.audio.play('S_BossRoar', 1, 0.8); this.hangBell(); } return;
      case PH.bell: this.adds(dt, 0.5); this.thrashT -= dt; if (this.thrashT <= 0) { this.thrashT = 3.4; const H = g.hazards.ring(this.w(0, 0, 0), dmg * 0.7, 1300, 5200, THRASH); if (H) H.label = 'The Leviathan’s thrashing'; }
        { const Bz = g.enemies.find((Z) => Z.id === this.bellId); if (!Bz || Bz.dead) { this.rung = 2.4; this.stunA = Math.random() * TAU; this.go(PH.dmg); g.audio.play('S_Phase', 1, 0.5); g.audio.play('S_SlotStop', 1, 0.4); this.say('THE BELL RINGS  -  ITS GILLS ARE OPEN', [1, 0.85, 0.4]); g.shakeAt(this.w(0, 0), 4000); } } return;
      case PH.dmg: this.dmgLeft = Math.max(0, CIS.dmgT - this.t); this.adds(dt, 0.6); this.writhe(dt, dmg, alive);
        if (this.hp < CIS.finalAt) { this.go(PH.final); this.finalLeft = CIS.finalT; this.thrashT = 3; this.say('FINAL STAND', [1, 0.3, 0.2], 3.5); g.audio.play('S_BossRoar', 1, 0.5); return; }
        if (this.t > CIS.dmgT) { this.go(PH.flood); this.cycle++; this.say('THE WATER RISES', [0.5, 0.9, 0.8], 2.6); g.audio.play('S_BossRoar', 1, 0.9); } return;
      case PH.flood: this.level = Math.min(1, this.t / CIS.floodT); this.valve = this.valve.map(() => Math.max(0, 1 - this.t / (CIS.floodT * 0.7))); if (this.t > CIS.floodT) { this.valve = [0, 0, 0]; this.level = 1; this.go(PH.drain); this.slamT = 4; } return;
      case PH.final: this.finalLeft = Math.max(0, CIS.finalT - this.t); this.level = Math.min(0.7, this.t / CIS.finalT);   // (NOTES 326) the water comes back as it dies: the floor hurts more and more
        this.adds(dt, 1.4); this.thrashT -= dt; this.lureT -= dt;
        if (this.thrashT <= 0) { this.thrashT = 5; const H = g.hazards.ring(this.w(0, 0, 0), dmg * 0.9, 1500, 5200, THRASH); if (H) H.label = 'The Leviathan’s tail'; }
        this.strikeAt(dt, dmg, alive, 2.2, 1.7);   // it strikes at you, one after another
        if (this.lureT <= 0) { this.lureT = 9; this.sweep(dmg); }
        if (this.finalLeft <= 0) this.wipe('IT WILL NOT DIE'); return;
      default:
    }
  }
  // the bell you shoot: an enemy that hangs where the bell does, there only while it can be rung
  hangBell() { const g = this.g, more = g.net.role === 'host' ? g.net.ghosts.size : 0, at = this.w(0, 0, 1150), E = g.spawnEnemy(0, at, false, -1, 1, 2.2 * (1 + 0.6 * more), 0, false); if (!E) return; E.bellTarget = true; E.raidHeart = () => { E.pos.copy(at); E.vel.set(0, 0, 0); E.emerge = 0; }; E.emerge = 0; E.hitR = 560; E.hitH = 1000; E.feetOffset = 500; E.radius = 560; E.half = 500; E.attackDamage = 0; this.bellId = E.id; }
  dropBell() { const Z = this.g.enemies.find((q) => q.id === this.bellId && !q.dead); if (Z) { Z.dead = true; Z.remove = true; } }
  // the work: each valve turns while someone stands on its platform; more of you turn it faster. Its share of the water goes as it turns.
  work(dt, alive) {
    const g = this.g;
    for (const V of this.valves) { if (this.valve[V.i] >= 1 || V.k === this.broken) continue; const [x, y] = PLATS[V.k]; let n = 0; for (const P of alive) { const [px, py] = this.loc(P.pos); if (Math.hypot(px - x, py - y) < CIS.platR) n++; }
      if (n) { this.valve[V.i] = Math.min(1, this.valve[V.i] + (dt / CIS.turn) * n); if (this.valve[V.i] > 0.995) this.valve[V.i] = 1; if (this.valve[V.i] >= 1) { const k = this.valve.filter((p) => p >= 1).length; g.audio.playAt('S_Upgrade', this.w(x, y, 200), 0.8, 0.8); if (k < 3) this.say(`A VALVE IS OPEN  ${k} / 3`, [1, 0.8, 0.3], 1.8); } } }
    this.level = 1;   // (NOTES 326) the water stays up until all three valves are open, then drains (the drain phase ends)
  }
  pressure(dt, dmg, alive, k) {
    const g = this.g; if (!alive.length) return;
    this.slamT -= dt * k; this.lureT -= dt * k; this.adds(dt, k);
    if (this.slamT <= 0 && !this.slam && this.broken < 0) {
      this.slamT = Math.max(5.5, 8.5 - this.cycle * 1.2);
      // the platform somebody is standing on, if anyone is; else one with a valve still to turn
      let k2 = -1; const P = alive[Math.floor(Math.random() * alive.length)], [px, py] = this.loc(P.pos); for (let i = 0; i < 6; i++) if (Math.hypot(px - PLATS[i][0], py - PLATS[i][1]) < CIS.platR + 200) k2 = i;
      if (k2 < 0) { const L = this.valves.filter((V) => this.valve[V.i] < 1); if (L.length) k2 = L[Math.floor(Math.random() * L.length)].k; }
      if (k2 >= 0) { const T = CIS.slamT, H = g.hazards.marker(this.w(PLATS[k2][0], PLATS[k2][1], 0), dmg * 1.5, CIS.platR, T, SLAM); if (H) H.label = 'The Leviathan'; this.slam = { k: k2, t: 0, T, hit: false }; this.swimTo = Math.atan2(PLATS[k2][1], PLATS[k2][0]) + 0.5; this.say('IT COMES DOWN ON A PLATFORM', [0.4, 0.8, 1], 1.8); g.audio.play('S_BossRoar', 0.7, 1.1); }
    }
    if (this.lureT <= 0 && !this.slam) {
      this.lureT = 11 - Math.min(4, this.cycle * 1.5); this.sweep(dmg);
    }
  }
  // (NOTES 326) the threats added to every phase
  // a strike: a ring under one of you, the head draws back and comes down on it
  strikeAt(dt, dmg, alive, every, warn, reach = 2400) {
    const g = this.g; if (this.strike) { this.strike.t += dt; if (this.strike.t > this.strike.T * 1.9) this.strike = null; } this.strikeT -= dt; if (this.strikeT > 0 || this.strike || !alive.length) return; this.strikeT = every;
    const h = this.P[Math.min(3, N - 1)], near = alive.filter((Q) => { const [qx, qy] = this.loc(Q.pos); return Math.hypot(qx - h.x, qy - h.z) < reach; });
    if (!near.length) { const Q = alive[Math.floor(Math.random() * alive.length)], q = Q.pos.clone(); q.y = 0; const H0 = g.hazards.marker(q, dmg * 0.7, 300, 1.4, [0.6, 0.85, 0.2]); if (H0) H0.label = 'The Leviathan’s bile'; (this.bile || (this.bile = [])).push({ at: q, t: 1.4 }); return; }   // out of its reach: it spits instead
    const P = near[Math.floor(Math.random() * near.length)], [x, y] = this.loc(P.pos), H = g.hazards.marker(this.w(x, y, 0), dmg * 1.4, 380, warn, SLAM); if (H) H.label = 'The Leviathan’s bite';
    this.strike = { x, y, t: 0, T: warn }; g.audio.play('S_BossRoar', 0.5, 1.3);
  }
  // the lantern's beam swept across the cistern
  sweep(dmg) { const g = this.g, a = Math.random() * Math.PI, dx = Math.cos(a), dy = Math.sin(a), dirn = Math.random() < 0.5 ? 1 : -1;
    for (let i = 0; i <= 31; i++) { const s = dirn * (-3500 + i * 226), x = dx * s, y = dy * s; if (Math.hypot(x, y) > CIS.R - 100) continue; const H = g.hazards.marker(this.w(x, y, 0), dmg * 0.9, 240, 1.6 + i * 0.06, LURE); if (H) H.label = 'The Leviathan’s lantern'; } }
  // while you drain the cistern: it spits bile at whoever is turning a valve, and the bile burns where it lands for a while
  spit(dt, dmg, alive) {
    const g = this.g; this.spitT -= dt; if (this.spitT > 0) return; this.spitT = Math.max(5, 8 - this.cycle);
    const on = alive.filter((P) => { const [px, py] = this.loc(P.pos); return this.valves.some((V) => this.valve[V.i] < 1 && Math.hypot(px - PLATS[V.k][0], py - PLATS[V.k][1]) < CIS.platR); });
    const P = (on.length ? on : alive)[Math.floor(Math.random() * (on.length || alive.length))]; if (!P) return;
    const q = P.pos.clone(); q.y = 0; const H = g.hazards.marker(q, dmg * 0.8, 300, 1.4, [0.6, 0.85, 0.2]); if (H) H.label = 'The Leviathan’s bile';
    (this.bile || (this.bile = [])).push({ at: q, t: 1.4 }); g.audio.play('S_Spit', 0.6, 0.8);
  }
  // stunned on the dry floor it is still dangerous: it thrashes rings out from its body, bites at whoever comes near its
  // head, and spits pools of bile; then strikes
  writhe(dt, dmg, alive) {
    const g = this.g; this.thrashT -= dt; this.bileT -= dt;
    if (this.thrashT <= 0) { this.thrashT = 4; const m = this.P[Math.floor(N / 2)], H = g.hazards.ring(this.w(m.x, m.z, 0), dmg * 0.7, 1100, 2600, THRASH); if (H) H.label = 'The Leviathan’s thrashing'; }
    this.strikeAt(dt, dmg, alive, 3.2, 1.6);
    if (this.bileT <= 0 && alive.length) { this.bileT = 5; for (let i = 0; i < Math.min(3, alive.length); i++) { const P = alive[i], q = P.pos.clone(); q.y = 0; q.x += (Math.random() - 0.5) * 300; q.z += (Math.random() - 0.5) * 300; const H = g.hazards.marker(q, dmg * 0.6, 280, 1.5, [0.6, 0.85, 0.2]); if (H) H.label = 'The Leviathan’s bile'; (this.bile || (this.bile = [])).push({ at: q, t: 1.5 }); } }
  }
  adds(dt, k) {
    const g = this.g, D = this.D; this.addT -= dt * k; if (this.addT > 0) return; this.addT = 7.5;
    const more = g.net.role === 'host' ? g.net.ghosts.size : 0, cap = 8 + more * 4, live = g.enemies.filter((Z) => !Z.dead && !Z.isBoss && !Z.bellTarget).length; if (live >= cap) return;
    const R = D.roster || { f: [0], o: [] }, pool = R.f.concat(R.o);
    for (let i = 0; i < 2 + more; i++) { const a = Math.random() * TAU, r = 1200 + Math.random() * 1900, at = this.w(Math.cos(a) * r, Math.sin(a) * r, 90); const Z = g.spawnEnemy(pool[Math.floor(Math.random() * pool.length)] || 0, at, false, -1, 1, 1, 0, false); if (Z) { Z.emerge = 1.2; g.fx.dust(at, lin(0.3, 0.5, 0.45), 90); } }
  }
  wipe(text) { const g = this.g; this.go(PH.wipe); this.say(text, [1, 0.25, 0.2], 4); for (let i = 0; i < 7; i++) { const a = (i / 6) * TAU, r = i < 6 ? 2300 : 0; g.hazards.marker(this.w(Math.cos(a) * r, Math.sin(a) * r, 0), 1e6, 1700, 3, SLAM); } }
  // ---------------------------------------------------------------- what the guests need to know
  state() { return [this.ph, Math.round(this.t * 10) / 10, this.valve.map((p) => Math.round(p * 100)), Math.round(this.level * 100), this.broken, Math.round(this.enrage), Math.round((this.dmgLeft || 0) * 10) / 10, Math.round((this.finalLeft || 0) * 10) / 10, this.bellId, Math.round(this.swimA * 100) / 100, this.slam ? [this.slam.k, Math.round(this.slam.t * 100) / 100, this.slam.T] : 0, Math.round(this.stunA * 100) / 100, this.rung > 0 ? 1 : 0, Math.round(this.brokenT * 10) / 10, this.strike ? [Math.round(this.strike.x), Math.round(this.strike.y), Math.round(this.strike.t * 100) / 100, this.strike.T] : 0]; }
  sync(d) {
    if (!Array.isArray(d)) return;
    const ph = d[0] | 0; if (ph !== this.ph) { if (ph === PH.dmg && this.ph === PH.bell) this.rung = 2.4; this.ph = ph; this.t = +d[1] || 0; }
    if (Array.isArray(d[2])) this.valve = d[2].slice(0, 3).map((p) => (+p || 0) / 100);
    this.level = (+d[3] || 0) / 100; this.broken = d[4] | 0; this.enrage = +d[5] || 0; this.dmgLeft = +d[6] || 0; this.finalLeft = +d[7] || 0; this.bellId = d[8] | 0;
    if (Math.abs(Math.atan2(Math.sin((+d[9] || 0) - this.swimA), Math.cos((+d[9] || 0) - this.swimA))) > 0.25) this.swimTo = +d[9] || 0;   // (NOTES 326) eased, not snapped
    this.slam = Array.isArray(d[10]) ? { k: d[10][0] | 0, t: Math.max(this.slam ? this.slam.t : 0, +d[10][1] || 0), T: +d[10][2] || 2.3, hit: true } : null; this.stunA = +d[11] || 0;
    this.brokenT = +d[13] || 0; this.strike = Array.isArray(d[14]) ? { x: +d[14][0] || 0, y: +d[14][1] || 0, t: Math.max(this.strike ? this.strike.t : 0, +d[14][2] || 0), T: +d[14][3] || 1.6 } : null;   // (NOTES 326)
    for (const Z of this.g.enemies) if (Z.id === this.bellId) Z.bellTarget = true;
  }
}
