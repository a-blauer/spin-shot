// What the Descent's spells do (spells.js says what they are). One Spellbook per player: four slots on keys 1 to 4,
// each spell's stage and cooldown, the timed effects some of them give you (Frenzy, Stone Skin...), the things they put
// in the world (the dragon, the owl, coils, mines, totems...) and their own small projectiles. An active spell goes off
// when you press its key; a passive one goes off by itself (timer, hurt, low health, reload, grenade). A spell that has
// nothing to work on (no enemy where you aim, full health) does not go off and keeps its cooldown, and says why.
// Spell damage is pitched against a basic enemy's health at the depth you are at (ref), so a spell keeps its bite all
// the way down; it goes through dealDamage as a proc, so it never sets off gun effects. Heals are on cooldowns: nothing
// here heals on a kill, and Bloodrage's healing goes through the same bucket as every other heal from fighting.
import { FORM_MOVE, SPELL_MOVE, letAt } from './castmoves.js';
import { MELEE } from './melee.js';
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM } from './world.js';
import { zombieHealth, hexRGB } from './data.js';
import { GRENADES } from './grenades.js';
import { SPELL, spellCd, CLASS_SPELLS, IMBUE } from './spells.js';
import { ELEMENTS, ELEM as GUN_ELEM } from './cores.js';
import { MortarSentry, Turret } from './turret.js';
import { mkWrap } from './netmesh.js';
import { WEAK_PER, WEAK_LAST } from './mods.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V3(0, 1, 0);
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const flat = (v) => { const f = V3(v.x, 0, v.z); return f.lengthSq() > 1e-6 ? f.normalize() : V3(0, 0, -1); };
const GEO = PRIM.GEOS;   // 0 box, 1 cylinder, 2 sphere, 3 cone, 5 prism, 7 octagon, 8 ring

// a thing for the hand to hold while it is thrown (viewmodel.js cast)
export const castThing = (name) => { const o = M[name](); o.userData.castSize = { bottle: 11, medic: 11, crate: 7.6, mine: 8.4, pellet: 6.6 }[name]; return o; };
// ------------------------------------------------------------------ meshes
const matCache = new Map();
function mat(rgb, glow = 0) {
  const k = rgb.join(',') + '|' + glow;
  if (!matCache.has(k)) { const m = toonMaterial({ glow }); m.uniforms.uColor.value.setRGB(rgb[0], rgb[1], rgb[2]); matCache.set(k, m); }
  return matCache.get(k);
}
const dblCache = new Map();
function matD(rgb, glow = 0) {
  const k = rgb.join(',') + '|' + glow;
  if (!dblCache.has(k)) { const m = toonMaterial({ glow, double: true }); m.uniforms.uColor.value.setRGB(rgb[0], rgb[1], rgb[2]); dblCache.set(k, m); }
  return dblCache.get(k);
}
const geoCache = new Map();
const geoOf = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
const addCache = new Map();
function addMat(rgb, op = 0.6) {
  const k = rgb.join(',') + '|' + op;
  if (!addCache.has(k)) addCache.set(k, new THREE.MeshBasicMaterial({ color: new THREE.Color(rgb[0], rgb[1], rgb[2]), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  return addCache.get(k);
}
function mk(par, id, x, y, z, sx, sy, sz, rgb, glow = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(GEO[id], Array.isArray(rgb) ? mat(rgb, glow) : rgb);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); par.add(m); return m;
}
const grp = (par) => { const g = new THREE.Group(); if (par) par.add(g); return g; };
const BRASS = [0.78, 0.55, 0.22], BRASSD = [0.48, 0.32, 0.12], STEEL = [0.42, 0.44, 0.48], STEELD = [0.2, 0.21, 0.24], IRON = [0.16, 0.15, 0.16];
const FIRE = [1, 0.5, 0.12], ICE = [0.6, 0.88, 1], ZAP = [0.6, 0.82, 1], BONE = [0.95, 0.9, 0.8], VINE = [0.28, 0.42, 0.14], HEAL = [0.5, 1, 0.6], GOLDC = [1, 0.85, 0.35];

const M = {
  knife() { const g = grp(); mk(g, 0, 0, 0, -10, 3.4, 0.8, 18, [0.86, 0.9, 0.95], 0.6); mk(g, 3, 0, 0, -21, 3.4, 5, 0.8, [0.95, 0.98, 1], 0.7, -Math.PI / 2); mk(g, 0, 0, 0, 0, 9, 1.6, 2, BRASS, 0.2); mk(g, 1, 0, 0, 6, 2.4, 10, 2.4, [0.2, 0.12, 0.1], 0, Math.PI / 2); return g; },
  shell() { const g = grp(); mk(g, 1, 0, 0, 0, 10, 22, 10, STEELD, 0.1, Math.PI / 2); mk(g, 2, 0, 0, -11, 10, 10, 12, STEELD, 0.1); mk(g, 1, 0, 0, -2, 10.6, 3, 10.6, BRASS, 0.3, Math.PI / 2); for (const a of [0, 1.57, 3.14, 4.71]) mk(g, 0, Math.cos(a) * 5, Math.sin(a) * 5, 12, 1, 7, 8, IRON, 0, 0, 0, a); return g; },
  bomb() { const g = grp(); mk(g, 2, 0, 0, 0, 22, 22, 26, IRON, 0.05); mk(g, 1, 0, 0, 13, 9, 6, 9, BRASSD, 0.1, Math.PI / 2); for (const a of [0, 1.57, 3.14, 4.71]) mk(g, 0, Math.cos(a) * 6, Math.sin(a) * 6, 16, 1.2, 8, 9, [0.6, 0.15, 0.12], 0.2, 0, 0, a); return g; },
  bomblet() { const g = grp(); mk(g, 2, 0, 0, 0, 12, 12, 12, [0.24, 0.24, 0.22], 0.05); mk(g, 1, 0, 7, 0, 4, 3, 4, [0.85, 0.2, 0.15], 0.8); return g; },
  pot() { const g = grp(); mk(g, 2, 0, 0, 0, 14, 14, 14, [0.86, 0.84, 0.78], 0.3); mk(g, 1, 0, 8, 0, 6, 5, 6, [0.5, 0.36, 0.2], 0.1); mk(g, 2, 0, 12, 0, 5, 5, 5, [1, 1, 0.85], 2.6); return g; },
  bottle() { const g = grp(); mk(g, 1, 0, 0, 0, 14, 22, 14, [0.6, 0.32, 0.1], 0.5); mk(g, 1, 0, 14, 0, 6, 10, 6, [0.5, 0.45, 0.4], 0.1); mk(g, 2, 0, 22, 0, 9, 12, 9, [1, 0.6, 0.2], 2.6); return g; },
  fireball(big) { const g = grp(), s = big ? 1.3 : 1; mk(g, 2, 0, 0, 0, 30 * s, 30 * s, 30 * s, [1, 0.7, 0.25], 3); mk(g, 2, 0, 0, 0, 58 * s, 58 * s, 58 * s, addMat([1, 0.45, 0.1], 0.4)); mk(g, 2, 0, 0, 0, 86 * s, 86 * s, 86 * s, addMat([1, 0.3, 0.05], 0.16)); return g; },
  boomer(big) { const g = grp(), s = big ? 1.35 : 1; for (const k of [-1, 1]) { const a = mk(g, 0, k * 13 * s, 0, 4 * s, 30 * s, 3.2, 8 * s, [0.6, 0.38, 0.18], 0.15, 0, k * 0.62, 0); mk(a, 0, 0.42, 0.6, 0, 0.16, 0.5, 1.1, BRASS, 0.4); } mk(g, 2, 0, 0, -3 * s, 9 * s, 4, 9 * s, BRASS, 0.5); g.scale.setScalar(1.25); return g; },
  meteor() { const g = grp(); const rock = new THREE.Mesh(geoOf('rock', () => new THREE.DodecahedronGeometry(0.5, 0)), mat([0.24, 0.15, 0.12], 0.1)); rock.scale.set(52, 44, 48); rock.rotation.set(0.6, 0.4, 0.3); g.add(rock); mk(g, 2, 0, 0, 0, 34, 34, 34, [1, 0.45, 0.1], 2.4); mk(g, 2, 0, 0, 10, 90, 90, 110, addMat([1, 0.4, 0.1], 0.3)); return g; },
  orb() { const g = grp(); mk(g, 2, 0, 0, 0, 34, 34, 34, [0.65, 0.92, 1], 1.6); mk(g, 2, 0, 0, 0, 64, 64, 64, addMat(ICE, 0.22)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mk(g, 3, Math.cos(a) * 22, (i % 2 ? 8 : -8), Math.sin(a) * 22, 6, 18, 6, [0.8, 0.97, 1], 1.2).rotation.set((i % 2 ? 0.4 : -0.4), -a, -Math.PI / 2); } return g; },
  saw() { const g = grp(); mk(g, 1, 0, 0, 0, 44, 2.4, 44, [0.72, 0.74, 0.8], 0.35); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mk(g, 3, Math.cos(a) * 24, 0, Math.sin(a) * 24, 5, 9, 2.4, [0.85, 0.87, 0.92], 0.4, 0, -a, -Math.PI / 2); } mk(g, 1, 0, 0, 0, 12, 4, 12, BRASS, 0.4); mk(g, 1, 0, 0, 0, 4, 5, 4, IRON, 0); return g; },
  wisp() { const g = grp(); mk(g, 2, 0, 0, 0, 12, 12, 12, [1, 0.85, 0.45], 3); mk(g, 2, 0, 0, 0, 30, 30, 30, addMat([1, 0.5, 0.12], 0.4)); return g; },
  drone(light) {
    const g = grp(); mk(g, 2, 0, 0, 0, 12, 8, 16, BRASS, 0.3); mk(g, 2, 0, 0, -7, 6, 6, 6, light || [1, 0.75, 0.3], 1.8); mk(g, 1, 0, 5, 0, 1.6, 6, 1.6, STEELD, 0);
    const rot = grp(g); rot.position.set(0, 8, 0); mk(rot, 0, 0, 0, 0, 26, 0.6, 2.4, [0.75, 0.75, 0.78], 0.2); mk(rot, 0, 0, 0, 0, 2.4, 0.6, 26, [0.75, 0.75, 0.78], 0.2); g.userData.rot = rot;
    mk(g, 3, 0, -2, 9, 3, 8, 3, STEELD, 0, Math.PI / 2); return g;
  },
  medic() { const g = M.drone(HEAL); mk(g, 2, 0, -6, 0, 9, 7, 9, HEAL, 2.6); mk(g, 2, 0, -6, 0, 30, 24, 30, addMat(HEAL, 0.25)); for (const [w, h] of [[7, 2], [2, 7]]) mk(g, 0, 0, 1, -8.4, w, h, 0.6, [1, 1, 1], 1.5); return g; },
  // the Sentry folded up in its box: oak, brass corners, the turret's lens and a handle on top (NOTES 425)
  crate() { const g = grp(), W = [0.46, 0.29, 0.15], WD = [0.34, 0.2, 0.1]; mk(g, 0, 0, 0, 0, 30, 24, 30, W, 0.02); for (const y of [-5, 4]) mk(g, 0, 0, y, 0, 30.8, 1, 30.8, WD, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) { mk(g, 0, x * 14, 0, z * 14, 5, 25.4, 5, BRASS, 0.1); } mk(g, 0, 0, 12.6, 0, 31.6, 2.6, 31.6, BRASSD, 0.05); mk(g, 1, 0, 15, 0, 15, 5, 15, STEELD, 0.05); mk(g, 2, 0, 16, -5, 7, 7, 7, [1, 0.8, 0.35], 2); for (const x of [-1, 1]) mk(g, 1, x * 15.8, 0, 0, 8, 2, 8, BRASS, 0.15, 0, 0, Math.PI / 2); return g; },
  pellet() { const g = grp(); mk(g, 2, 0, 0, 0, 16, 16, 16, [0.3, 0.33, 0.3], 0.05); mk(g, 1, 0, 0, 0, 17, 3, 17, BRASS, 0.2); mk(g, 1, 0, 9, 0, 5, 5, 5, BRASSD, 0.1); mk(g, 2, 0, 13, 0, 4, 5, 4, [1, 0.7, 0.3], 2.4); return g; },
  mine() { const g = grp(); mk(g, 1, 0, 3, 0, 34, 6, 34, [0.22, 0.23, 0.2], 0.05); mk(g, 2, 0, 6, 0, 26, 12, 26, [0.3, 0.31, 0.27], 0.05); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mk(g, 1, Math.cos(a) * 9, 12, Math.sin(a) * 9, 2, 6, 2, STEEL, 0.1); } const l = mk(g, 2, 0, 13, 0, 5, 5, 5, [1, 0.15, 0.1], 2.6); g.userData.light = l; return g; },
  // (NOTES 222) the Engineer's Tesla arm: a two-jointed brass arm that unfolds from the left shoulder and carries a small coil.
  // Built in camera space, up the arm's own +Y from the shoulder pivot; userData holds the joints for the tick to pose.
  teslaArm() {
    // (NOTES 224) rebuilt: a turntable on the shoulder plate, twin rails with a piston between them, a bolted elbow, a
    // copper-wound forearm, and a proper coil head: white insulator discs, a copper winding, a brass ring with the ball in it.
    const g = grp(), COP = [0.85, 0.48, 0.22], WHITE = [0.86, 0.85, 0.8], CH = [0.72, 0.74, 0.8];
    mk(g, 0, 0, -8, 2, 34, 8, 26, IRON, 0.05); for (const [x, z] of [[-13, -7], [13, -7], [-13, 11], [13, 11]]) mk(g, 1, x, -3.4, z, 4, 2, 4, BRASS, 0.3); mk(g, 1, 0, -3, 2, 24, 5, 24, BRASSD, 0.1); mk(g, 1, 0, 0, 2, 18, 3, 18, STEELD, 0.1);   // plate, bolts, turntable
    const j1 = grp(g); mk(j1, 1, 0, 0, 0, 15, 20, 15, BRASS, 0.25, 0, 0, Math.PI / 2); mk(j1, 1, 0, 0, 0, 7, 23, 7, IRON, 0.05, 0, 0, Math.PI / 2);   // shoulder hinge and its pin
    for (const sx of [-1, 1]) { mk(j1, 0, sx * 6.5, 26, 0, 3.4, 48, 7, STEELD, 0.1); mk(j1, 0, sx * 6.5, 26, 3.8, 1.4, 44, 1, BRASS, 0.3); }   // the twin rails, each with a brass edge
    for (const y of [12, 26, 40]) mk(j1, 0, 0, y, 0, 12, 2.4, 4, IRON, 0.05);   // rungs between them
    mk(j1, 1, 0, 17, -5, 5, 24, 5, CH, 0.25); mk(j1, 1, 0, 34, -5, 2.6, 22, 2.6, [0.9, 0.9, 0.95], 0.4); mk(j1, 2, 0, 5, -5, 6, 6, 6, IRON, 0.05);   // the piston that lifts it
    const j2 = grp(j1); j2.position.set(0, 50, 0); mk(j2, 1, 0, 0, 0, 14, 17, 14, BRASS, 0.25, 0, 0, Math.PI / 2); mk(j2, 1, 0, 0, 0, 6, 19, 6, IRON, 0.05, 0, 0, Math.PI / 2);
    mk(j2, 1, 0, 21, 0, 7, 38, 7, STEELD, 0.1); for (let i = 0; i < 9; i++) mk(j2, 8, 0, 9 + i * 3, 0, 9.5, 9.5, 5, COP, 0.45, Math.PI / 2); mk(j2, 1, 0, 38, 0, 9, 3, 9, BRASS, 0.3);   // forearm with a copper winding and a collar
    mk(j2, 1, 5.5, 20, 0, 1.6, 34, 1.6, [0.1, 0.1, 0.12], 0);   // a cable up the side
    const head = grp(j2); head.position.set(0, 42, 0); mk(head, 1, 0, 0, 0, 13, 5, 13, BRASSD, 0.1);
    for (let i = 0; i < 3; i++) mk(head, 1, 0, 4.5 + i * 4, 0, 12 - i * 1.5, 2.2, 12 - i * 1.5, WHITE, 0.15);   // insulator discs
    mk(head, 1, 0, 20, 0, 5, 16, 5, STEELD, 0.1); for (let i = 0; i < 6; i++) mk(head, 8, 0, 14.5 + i * 2.4, 0, 8.4, 8.4, 4, COP, 0.6, Math.PI / 2);
    mk(head, 8, 0, 31, 0, 24, 24, 14, BRASS, 0.45, Math.PI / 2);   // the ring on top
    const top = mk(head, 2, 0, 31, 0, 9, 9, 9, [0.7, 0.88, 1], 2.6), halo = mk(head, 2, 0, 31, 0, 17, 17, 17, addMat([0.5, 0.8, 1], 0.3));
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; mk(head, 3, Math.cos(a) * 9, 37, Math.sin(a) * 9, 2, 8, 2, BRASS, 0.4, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }   // three prongs leaning out over it
    g.userData = { j1, j2, head, top, halo }; return g;
  },
  // (NOTES 222) the Engineer's Orbital Ray, built at the strike point: a ground ring with four closing marks, a thin aiming
  // line from the sky, the beam itself (a white core in an orange sleeve), rings that climb it, and a glow on the ground.
  orbital(r) {
    const g = grp(), H = 6000, u = {}; const own = (rgb, op) => addMat(rgb, op).clone();
    u.ring = grp(g); mk(u.ring, 8, 0, 3, 0, r * 2, r * 2, 14, addMat([1, 0.45, 0.2], 0.9), 0, Math.PI / 2); u.marks = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, h = grp(u.ring); h.rotation.y = a; const c = mk(h, 3, r, 5, 0, 22, 46, 5, addMat([1, 0.6, 0.3], 0.9), 0, 0, 0, Math.PI / 2); u.marks.push(c); }
    u.line = mk(g, 1, 0, H / 2, 0, 4, H, 4, addMat([1, 0.25, 0.15], 0.8));
    u.sleeveM = own([1, 0.5, 0.15], 0.34); u.coreM = own([1, 0.95, 0.85], 0.95); u.sleeve = mk(g, 1, 0, H / 2, 0, 1, H, 1, u.sleeveM); u.core = mk(g, 1, 0, H / 2, 0, 1, H, 1, u.coreM);
    u.rise = []; for (let i = 0; i < 5; i++) u.rise.push(mk(g, 8, 0, 0, 0, 1, 1, 18, addMat([1, 0.75, 0.4], 0.55), 0, Math.PI / 2));
    u.glowM = own([1, 0.6, 0.25], 0.3); u.glow = mk(g, 1, 0, 4, 0, 1, 2, 1, u.glowM); u.sleeve.visible = u.core.visible = u.glow.visible = false; for (const m of u.rise) m.visible = false;
    g.userData = u; return g;
  },
  // (NOTES 223) the Sniper's Vortex Rift: a tear in the air, built along local X (length 1, scaled to fit), standing on a dark
  // slit in the ground. Two ragged sheets, a bright one behind a near-black one, so it reads as a hole with a lit edge.
  rift(len, slots) {
    const g = grp(), u = {}; const tear = geoOf('rifttear', () => { const sh = new THREE.Shape(), N = 14; sh.moveTo(-0.5, 0); for (let i = 0; i <= N; i++) { const x = -0.5 + i / N, env = Math.sin(i / N * Math.PI); sh.lineTo(x, (0.25 + 0.75 * env) * (i % 2 ? 1 : 0.62)); } sh.lineTo(0.5, 0); return new THREE.ShapeGeometry(sh); });
    u.body = grp(g); const dark = geoOf('riftdarkM', () => new THREE.MeshBasicMaterial({ color: 0x0b0316, side: THREE.DoubleSide }));
    u.glow = new THREE.Mesh(tear, addMat([0.7, 0.35, 1], 0.75)); u.glow.scale.set(len * 1.06, 235, 1); u.body.add(u.glow);
    for (const z of [-1.5, 1.5]) { const d = new THREE.Mesh(tear, dark); d.scale.set(len * 0.98, 205, 1); d.position.set(0, 2, z); u.body.add(d); }
    u.edge = new THREE.Mesh(tear, addMat([1, 0.8, 1], 0.5)); u.edge.scale.set(len * 0.6, 120, 1); u.edge.position.set(0, 2, 3.2); u.body.add(u.edge); const e2 = u.edge.clone(); e2.position.z = -3.2; u.body.add(e2);
    mk(g, 0, 0, 1.5, 0, len * 1.02, 3, 44, [0.05, 0.02, 0.09], 0); mk(g, 0, 0, 2, 0, len * 1.1, 2, 84, addMat([0.6, 0.3, 1], 0.45));   // the slit in the ground and its glow
    u.rings = []; for (let i = 0; i < slots; i++) { const x = (i - (slots - 1) / 2) * (len / slots), h = grp(g); h.position.set(x, 4, 0); mk(h, 8, 0, 0, 0, 80, 80, 8, addMat([0.75, 0.45, 1], 0.7), 0, Math.PI / 2); mk(h, 8, 0, 0, 0, 46, 46, 8, addMat([1, 0.85, 1], 0.6), 0, Math.PI / 2); const cr = grp(g); cr.position.set(x, 0, 0); cr.rotation.y = Math.PI / 2; const c1 = new THREE.Mesh(tear, addMat([0.7, 0.35, 1], 0.5)); c1.scale.set(110, 190, 1); cr.add(c1); const c2 = new THREE.Mesh(tear, dark); c2.scale.set(84, 160, 1); c2.position.z = 1; cr.add(c2); const c3 = c2.clone(); c3.position.z = -1; cr.add(c3); h.userData.cross = cr; u.rings.push(h); }   // a ring on the ground and a small tear across the line at each place, so it reads from the caster's end too
    g.userData = u; return g;
  },
  // (NOTES 223) the Sniper's gunship, nose along +X, about 420 long: fuselage, glazed nose, tail boom and fin, skids, a
  // two-blade main rotor and a tail rotor that the tick spins, and a three-barrel gun under the chin (userData.gun).
  chopper() {
    // (NOTES 224) rebuilt with rounded hull parts: an egg of a cabin, a glazed nose with frame bars, a boom that tapers to
    // the tail, an engine pack with exhausts, a four-blade rotor on a proper hub, stub wings with rocket pods, and skids.
    const g = grp(), u = {}, OL = [0.33, 0.39, 0.25], OLD = [0.22, 0.27, 0.18], OLL = [0.42, 0.48, 0.3], GL = [0.2, 0.42, 0.5], BLK = [0.09, 0.09, 0.1], YEL = [0.9, 0.72, 0.2];
    mk(g, 2, 0, 0, 0, 250, 100, 92, OL, 0.05); mk(g, 2, 8, -22, 0, 220, 60, 84, OLD, 0.05);   // cabin, and a darker belly
    mk(g, 2, 86, 8, 0, 120, 78, 80, GL, 0.6); for (const z of [-1, 1]) mk(g, 0, 100, 12, z * 15, 70, 60, 2.5, OLD, 0.05, 0, 0, -0.5); mk(g, 0, 96, 30, 0, 4, 44, 78, OLD, 0.05, 0, 0, -0.9); mk(g, 2, 128, -16, 0, 64, 44, 56, OL, 0.05);   // canopy, its frame bars, the chin
    for (const z of [-1, 1]) { mk(g, 0, -4, 4, z * 44.5, 56, 44, 3, BLK, 0); mk(g, 0, -4, 28, z * 45, 62, 3, 4, OLL, 0.05); }   // open side doors
    mk(g, 2, -34, 44, 0, 150, 44, 60, OLD, 0.05); for (const z of [-1, 1]) { mk(g, 1, -100, 46, z * 16, 15, 34, 15, STEELD, 0.1, 0, 0, Math.PI / 2 - 0.25); mk(g, 1, -112, 49, z * 16, 10, 12, 10, BLK, 0, 0, 0, Math.PI / 2 - 0.25); mk(g, 0, 20, 50, z * 26, 26, 12, 6, BLK, 0); }   // engine pack, exhausts, intakes
    mk(g, 3, -210, 14, 0, 46, 250, 40, OL, 0.05, 0, 0, Math.PI / 2 - 0.045); mk(g, 0, -120, 8, 0, 60, 26, 30, OL, 0.05);   // the boom, tapering aft
    mk(g, 0, -306, 50, 0, 44, 90, 6, OL, 0.05, 0, 0, -0.42); mk(g, 0, -322, 82, 0, 30, 8, 7, YEL, 0.2, 0, 0, -0.42); mk(g, 0, -272, 16, 0, 34, 5, 96, OLD, 0.05); mk(g, 0, -240, 12, 0, 12, 22, 5, YEL, 0.2);   // fin with a yellow tip, tailplane, a band on the boom
    for (const sz of [-1, 1]) {
      mk(g, 1, 12, -70, sz * 46, 7, 200, 7, STEELD, 0.1, 0, 0, Math.PI / 2); mk(g, 1, 118, -64, sz * 46, 7, 22, 7, STEELD, 0.1, 0, 0, Math.PI / 2 - 0.6);   // skid with a turned-up toe
      for (const sx of [-48, 62]) mk(g, 1, sx, -52, sz * 42, 5, 40, 5, STEELD, 0.1, sz * 0.22);
      mk(g, 0, -6, -14, sz * 62, 54, 7, 50, OLD, 0.05); mk(g, 1, -2, -24, sz * 78, 17, 74, 17, OLD, 0.05, 0, 0, Math.PI / 2); mk(g, 3, 44, -24, sz * 78, 17, 20, 17, STEELD, 0.1, 0, 0, -Math.PI / 2); for (const [dy, dz] of [[3, 3], [-3, 3], [3, -3], [-3, -3]]) mk(g, 1, 35.6, -24 + dy, sz * 78 + dz, 3.4, 3, 3.4, BLK, 0, 0, 0, Math.PI / 2);   // stub wing and a rocket pod
      mk(g, 2, -150, 18, sz * 13, 5, 5, 5, sz > 0 ? [0.2, 1, 0.3] : [1, 0.2, 0.2], 3); }
    mk(g, 1, -20, 70, 0, 12, 30, 12, STEELD, 0.1); mk(g, 1, -20, 62, 0, 24, 6, 24, IRON, 0.05); u.rotor = grp(g); u.rotor.position.set(-20, 88, 0); mk(u.rotor, 1, 0, 0, 0, 30, 9, 30, IRON, 0.05); mk(u.rotor, 3, 0, 9, 0, 16, 12, 16, STEELD, 0.1);
    for (let i = 0; i < 4; i++) { const h = grp(u.rotor); h.rotation.y = i * Math.PI / 2; mk(h, 0, 150, 1, 0, 270, 2.6, 20, BLK, 0, 0.07); mk(h, 0, 279, 1, 0, 12, 3, 20, YEL, 0.2, 0.07); mk(h, 0, 20, 0, 0, 22, 5, 8, STEELD, 0.1); }   // four blades with yellow tips, pitched a little
    mk(u.rotor, 1, 0, 2, 0, 570, 1, 570, addMat([0.7, 0.7, 0.7], 0.03));
    u.tail = grp(g); u.tail.position.set(-310, 60, 9); mk(u.tail, 1, 0, 0, 0, 9, 8, 9, IRON, 0.05, Math.PI / 2); for (let i = 0; i < 4; i++) mk(u.tail, 0, 0, 0, 0, 5, 80, 2, BLK, 0, 0, 0, i * Math.PI / 4); mk(u.tail, 1, 0, 0, 0, 80, 1, 80, addMat([0.7, 0.7, 0.7], 0.04), Math.PI / 2);
    u.gun = grp(g); u.gun.position.set(124, -46, 0); mk(u.gun, 2, 0, 4, 0, 30, 24, 30, STEELD, 0.1); mk(u.gun, 1, 0, 14, 0, 16, 8, 16, IRON, 0.05); u.barrel = grp(u.gun); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mk(u.barrel, 1, 40, Math.cos(a) * 5, Math.sin(a) * 5, 3, 64, 3, BLK, 0, 0, 0, Math.PI / 2); } mk(u.barrel, 1, 16, 0, 0, 15, 24, 15, IRON, 0.05, 0, 0, Math.PI / 2); mk(u.barrel, 1, 58, 0, 0, 14, 3, 14, STEELD, 0.1, 0, 0, Math.PI / 2); mk(u.barrel, 1, 70, 0, 0, 14, 3, 14, STEELD, 0.1, 0, 0, Math.PI / 2);   // chin turret with a six-barrel gun
    g.userData = u; return g;
  },
  coil() {
    const g = grp(); mk(g, 1, 0, 6, 0, 56, 12, 56, IRON, 0.05); mk(g, 1, 0, 14, 0, 44, 6, 44, BRASSD, 0.1); mk(g, 1, 0, 70, 0, 14, 110, 14, STEELD, 0.1);
    for (let i = 0; i < 7; i++) mk(g, 8, 0, 26 + i * 13, 0, 34 - i * 2, 34 - i * 2, 22, [0.85, 0.5, 0.25], 0.5, Math.PI / 2);
    const top = mk(g, 2, 0, 132, 0, 30, 30, 30, [0.7, 0.88, 1], 2.6); mk(g, 8, 0, 132, 0, 52, 52, 30, BRASS, 0.4, Math.PI / 2); g.userData.top = top; return g;
  },
  totem() {
    const g = grp(); mk(g, 1, 0, 6, 0, 50, 12, 50, [0.3, 0.22, 0.14], 0.05); mk(g, 1, 0, 70, 0, 14, 130, 14, [0.48, 0.32, 0.18], 0.1); mk(g, 0, 0, 132, 0, 42, 8, 42, BRASSD, 0.2);
    const l = mk(g, 2, 0, 154, 0, 22, 26, 22, HEAL, 2.4); mk(g, 2, 0, 154, 0, 42, 46, 42, addMat([0.4, 1, 0.5], 0.2)); mk(g, 3, 0, 180, 0, 34, 20, 34, BRASS, 0.3);
    for (const s of [-1, 1]) mk(g, 0, s * 16, 96, 0, 5, 44, 5, [0.4, 0.85, 0.5], 0.9); g.userData.light = l; return g;
  },
  trap() { const g = grp(); mk(g, 8, 0, 4, 0, 74, 74, 16, IRON, 0.1, Math.PI / 2); mk(g, 1, 0, 2, 0, 34, 4, 34, STEELD, 0.05); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mk(g, 3, Math.cos(a) * 31, 13, Math.sin(a) * 31, 5, 15, 5, [0.72, 0.74, 0.78], 0.3); } mk(g, 2, 0, 6, 0, 9, 6, 9, [1, 0.3, 0.2], 1.8); return g; },
  bell() {
    const g = grp(), bronze = [0.62, 0.42, 0.18];
    const body = new THREE.Mesh(geoOf('bell', () => new THREE.CylinderGeometry(30, 62, 84, 20, 1, true)), matD(bronze, 0.35)); body.position.y = -42; g.add(body);
    mk(g, 2, 0, 0, 0, 60, 26, 60, bronze, 0.35); mk(g, 8, 0, -84, 0, 128, 128, 40, [0.8, 0.6, 0.3], 0.6, Math.PI / 2); mk(g, 8, 0, 14, 0, 26, 26, 16, BRASSD, 0.2);
    mk(g, 1, 0, -50, 0, 3, 50, 3, IRON, 0); mk(g, 2, 0, -78, 0, 16, 16, 16, IRON, 0.1); return g;
  },
  spike() { const g = grp(); mk(g, 3, 0, 80, 0, 34, 160, 34, [0.2, 0.19, 0.2], 0.05); mk(g, 3, 0, 132, 0, 14, 60, 14, [0.42, 0.4, 0.42], 0.15); mk(g, 1, 0, 6, 0, 46, 12, 46, [0.18, 0.15, 0.13], 0); return g; },
  thorns(R) {
    const g = grp();
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + rnd(-0.15, 0.15), d = R * rnd(0.35, 0.8), t = grp(g); t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); t.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
      const h = rnd(70, 120); mk(t, 3, 0, h / 2, 0, 14, h, 14, [0.3, 0.22, 0.12], 0.05); mk(t, 3, 0, h * 0.45, 7, 5, 18, 5, VINE, 0.2, 1.2); }
    return g;
  },
  owl() {
    const g = grp(), body = grp(g);
    mk(body, 2, 0, 0, 0, 30, 36, 28, BRASS, 0.25); mk(body, 2, 0, 18, -4, 26, 24, 24, BRASSD, 0.2);
    for (const s of [-1, 1]) { mk(body, 1, s * 6, 20, -15, 10, 2, 10, [0.15, 0.1, 0.06], 0, Math.PI / 2); mk(body, 2, s * 6, 20, -16, 6, 6, 3, [1, 0.72, 0.2], 2.6); mk(body, 3, s * 9, 33, -4, 5, 12, 5, BRASSD, 0.1, 0, 0, s * -0.4); }
    mk(body, 3, 0, 15, -17, 4, 7, 4, [0.3, 0.2, 0.08], 0, -Math.PI / 2 - 0.4);
    mk(body, 2, 0, -2, -12, 20, 22, 6, [0.88, 0.75, 0.5], 0.2);
    const wings = []; for (const s of [-1, 1]) { const w = grp(body); w.position.set(s * 13, 8, 0); mk(w, 5, s * 17, 0, 6, 34, 30, 2.4, BRASSD, 0.2, Math.PI / 2, 0, s * Math.PI / 2 + s * 0.25); mk(w, 0, s * 15, 1.2, -6, 30, 3, 4, BRASS, 0.35, 0, s * 0.2, 0); for (let f = 0; f < 3; f++) mk(w, 0, s * (24 + f * 4), -0.4, 8 + f * 5, 12, 1.6, 4, [0.9, 0.75, 0.45], 0.2, 0, s * 0.4, 0); wings.push([w, s]); }
    mk(body, 0, 0, -16, 14, 14, 2, 16, BRASSD, 0.1, 0.4); g.userData.wings = wings; g.userData.body = body; return g;
  },
  ram() {
    const g = grp(), b = grp(g);
    mk(b, 2, 0, 46, 0, 50, 42, 80, BRASS, 0.25); mk(b, 0, 0, 52, 0, 38, 30, 56, BRASSD, 0.15); mk(b, 2, 0, 58, -46, 30, 30, 34, BRASSD, 0.2);
    for (const s of [-1, 1]) { const h = mk(b, 8, s * 16, 64, -42, 40, 40, 44, [0.85, 0.72, 0.45], 0.4, 0, Math.PI / 2, 0); h.rotation.set(0, Math.PI / 2, 0.3 * s); mk(b, 2, s * 10, 62, -60, 5, 5, 3, [1, 0.4, 0.1], 2.6); }
    const legs = []; for (const [x, z] of [[-14, -24], [14, -24], [-14, 24], [14, 24]]) { const l = grp(b); l.position.set(x, 34, z); mk(l, 1, 0, -15, 0, 9, 30, 9, IRON, 0); mk(l, 1, 0, -31, 0, 12, 4, 12, BRASSD, 0); legs.push(l); }
    mk(b, 7, 0, 46, 0, 54, 10, 54, [0.95, 0.75, 0.35], 0.5, Math.PI / 2, 0, 0); mk(b, 3, 0, 54, 44, 8, 18, 8, BRASSD, 0.1, Math.PI / 2 + 0.6);
    g.userData.legs = legs; return g;
  },
  cloud() { const g = grp(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mk(g, 2, Math.cos(a) * rnd(30, 60), rnd(-8, 12), Math.sin(a) * rnd(25, 45), rnd(60, 90), rnd(40, 55), rnd(55, 80), [0.3, 0.31, 0.36], 0.05); } mk(g, 2, 0, -6, 0, 110, 46, 90, [0.24, 0.25, 0.3], 0.05); return g; },
  dragon() {
    const g = grp(), C = BRASS, D = BRASSD, segs = [];
    for (let i = 0; i < 6; i++) { const s = grp(g); mk(s, 2, 0, 0, 0, 36 - i * 4, 30 - i * 3.5, 40, i % 2 ? C : D, 0.25); mk(s, 3, 0, 18 - i * 2, 0, 8, 16, 8, [0.9, 0.7, 0.3], 0.3); segs.push(s); }
    const head = grp(g); mk(head, 0, 0, 0, -10, 30, 22, 34, C, 0.3); mk(head, 0, 0, -4, -34, 22, 14, 26, D, 0.2); mk(head, 3, 0, 4, -48, 14, 14, 10, [0.3, 0.2, 0.1], 0, -Math.PI / 2);
    for (const s of [-1, 1]) { mk(head, 2, s * 10, 7, -22, 7, 7, 5, [1, 0.45, 0.1], 2.8); mk(head, 3, s * 10, 18, -2, 6, 26, 6, [0.92, 0.85, 0.65], 0.2, 0.9); }
    const wings = []; for (const s of [-1, 1]) { const w = grp(segs[1]); w.position.set(s * 14, 8, 0); mk(w, 5, s * 50, 0, 10, 100, 80, 3.2, [0.62, 0.22, 0.12], 0.2, Math.PI / 2, 0, s * Math.PI / 2); mk(w, 0, s * 46, 2, -18, 96, 6, 6, C, 0.3); for (let f = 0; f < 3; f++) mk(w, 0, s * (24 + f * 26), 1.5, 8, 3, 3, 52, D, 0.2, 0, s * (0.35 - f * 0.12), 0); wings.push([w, s]); }
    g.scale.setScalar(1.6); g.userData = { segs, head, wings }; return g;
  },
  airship() {
    const g = grp(), body = grp(g);
    mk(body, 2, 0, 0, 0, 120, 70, 230, [0.72, 0.6, 0.42], 0.15); for (const z of [-60, 0, 60]) mk(body, 8, 0, 0, z, 75, 75, 40, BRASSD, 0.1);
    for (const [r, s] of [[0, 1], [Math.PI / 2, 1], [Math.PI / 2, -1]]) mk(body, 5, 0, 0, 120, 3, 60, 50, [0.6, 0.18, 0.14], 0.2, 0, Math.PI / 2, r + (s < 0 ? Math.PI : 0));
    mk(body, 0, 0, -50, 10, 34, 20, 70, [0.45, 0.28, 0.14], 0.1); mk(body, 0, 0, -38, 10, 26, 2, 60, BRASS, 0.3);
    for (const s of [-1, 1]) mk(body, 1, s * 16, -50, -20, 2, 30, 2, IRON, 0, 0, 0, s * 0.3);
    const prop = grp(body); prop.position.set(0, -50, 48); mk(prop, 0, 0, 0, 0, 40, 4, 1, [0.5, 0.36, 0.2], 0.1); mk(prop, 0, 0, 0, 0, 4, 40, 1, [0.5, 0.36, 0.2], 0.1); mk(prop, 2, 0, 0, -2, 6, 6, 6, BRASS, 0.4);
    for (let i = 0; i < 4; i++) mk(body, 2, (i - 1.5) * 9, -50, -26, 3, 3, 3, [1, 0.8, 0.4], 2.2);
    g.userData = { prop, body }; return g;
  },
  wave(w, rgb = [0.75, 0.92, 1]) { const g = grp(), t = new THREE.Mesh(geoOf('wave' + w, () => new THREE.TorusGeometry(w, 9, 6, 28, Math.PI * 0.7)), addMat(rgb, 0.75)); t.rotation.set(Math.PI / 2, 0, Math.PI * 1.15); t.position.z = w * 0.75; g.add(t); const t2 = new THREE.Mesh(geoOf('wave2' + w, () => new THREE.TorusGeometry(w * 0.96, 4, 6, 28, Math.PI * 0.7)), addMat([1, 1, 1], 0.9)); t2.rotation.copy(t.rotation); t2.position.copy(t.position); g.add(t2); return g; },
  // (NOTES 221) the Brawler's Whirlwind: three saw blades that ride a ring about you. Each is a real toothed disc (one
  // extruded outline, hooked teeth raked the way it turns), with a brass hub and bolt, a ground bevel ring, and a faint
  // streak of light behind it along the ring. userData.blades are the discs, spun on their own axles in the tick.
  saws(R) {
    const g = grp(), N = 3, br = Math.max(58, R * 0.3), orbit = R - br * 0.55; g.userData.blades = [];
    const disc = geoOf('sawdisc', () => { const sh = new THREE.Shape(), T = 16; for (let i = 0; i < T; i++) { const a0 = i / T * TAU, a1 = (i + 0.62) / T * TAU, a2 = (i + 1) / T * TAU; if (!i) sh.moveTo(Math.cos(a0) * 0.8, Math.sin(a0) * 0.8); sh.lineTo(Math.cos(a1) * 1.0, Math.sin(a1) * 1.0); sh.lineTo(Math.cos(a2) * 0.8, Math.sin(a2) * 0.8); }
      const hole = new THREE.Path(); hole.absarc(0, 0, 0.12, 0, TAU, true); sh.holes.push(hole); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 6 }); ge.translate(0, 0, -0.025); ge.rotateX(Math.PI / 2); return ge; });
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU, arm = grp(g); arm.rotation.y = a; const hold = grp(arm); hold.position.set(orbit, 0, 0); hold.rotation.z = 0.2;   // each leans into the turn a little
      const b = grp(hold); g.userData.blades.push(b);
      const d = new THREE.Mesh(disc, mat([0.36, 0.39, 0.45], 0)); d.scale.setScalar(br); b.add(d);
      mk(b, 1, 0, 0, 0, br * 1.36, 5, br * 1.36, [0.6, 0.12, 0.1], 0); mk(b, 1, 0, 0, 0, br * 1.1, 6, br * 1.1, [0.5, 0.53, 0.6], 0);   // a red painted band inside the teeth, and the ground face
      mk(b, 1, 0, 0, 0, br * 0.42, 9, br * 0.42, [0.85, 0.62, 0.22], 0.3); mk(b, 1, 0, 0, 0, br * 0.16, 13, br * 0.16, [0.25, 0.25, 0.28], 0);   // hub and bolt
      for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + 0.4; mk(b, 1, Math.cos(q) * br * 0.5, 0, Math.sin(q) * br * 0.5, br * 0.14, 6, br * 0.14, [0.2, 0.2, 0.24], 0); }   // the lightening holes, as dark plugs
      const tr = new THREE.Mesh(geoOf('sawtrail' + Math.round(orbit), () => new THREE.TorusGeometry(orbit, 3.5, 4, 20, Math.PI * 0.3)), addMat([1, 0.86, 0.6], 0.22)); tr.rotation.set(Math.PI / 2, 0, -a); g.add(tr);   // the streak it leaves on the ring
    }
    return g;
  },
  whirl(R) {
    const g = grp();
    for (let i = 0; i < 3; i++) {
      const t = new THREE.Mesh(geoOf('whirl' + R, () => new THREE.TorusGeometry(R, 7, 5, 24, Math.PI * 0.55)), addMat([1, 0.92, 0.8], 0.6)); t.rotation.set(Math.PI / 2, 0, i * TAU / 3); g.add(t);
      const t2 = new THREE.Mesh(geoOf('whirl2' + R, () => new THREE.TorusGeometry(R * 0.9, 16, 5, 24, Math.PI * 0.42)), addMat([1, 0.55, 0.3], 0.22)); t2.rotation.set(Math.PI / 2, 0, i * TAU / 3 + 0.25); g.add(t2);
    }
    return g;
  },
  tornado(R) {
    const g = grp(), cones = [];
    for (let i = 0; i < 5; i++) { const r0 = R * (0.25 + i * 0.2), r1 = R * (0.4 + i * 0.22), m = new THREE.Mesh(geoOf(`tw${R}|${i}`, () => new THREE.CylinderGeometry(r1, r0, 110, 14, 1, true)), addMat([0.62, 0.56, 0.48], 0.28 - i * 0.03)); m.position.y = 55 + i * 100; g.add(m); cones.push(m); }
    g.userData.cones = cones; return g;
  },
  chain() { const g = grp(); for (let i = 0; i < 6; i++) mk(g, 8, 0, 10 + i * 16, 0, 16, 22, 12, addMat([0.55, 0.95, 1], 0.7), 0, 0, i % 2 ? Math.PI / 2 : 0, 0); return g; },
  ironChain() { const g = grp(); for (let i = 0; i < 6; i++) mk(g, 8, 0, 10 + i * 16, 0, 15, 20, 10, [0.45, 0.45, 0.5], 0.2, 0, i % 2 ? Math.PI / 2 : 0, 0); return g; },
  hole() { const g = grp(); mk(g, 2, 0, 0, 0, 1, 1, 1, [0.02, 0.01, 0.04], 0); mk(g, 2, 0, 0, 0, 1.7, 1.7, 1.7, addMat([0.55, 0.3, 1], 0.4)); mk(g, 8, 0, 0, 0, 2.6, 2.6, 0.4, addMat([0.7, 0.5, 1], 0.5), 0, Math.PI / 2); return g; },
};
mkWrap('sp.', M);   // (NOTES 339) what these build is tagged, so co-op partners can draw it too (netmesh.js)
if (typeof window !== 'undefined') { window.__spellModels = { M }; window.__SPELLS = SPELL; }   // for the model stills and spell tests

// ------------------------------------------------------------------ the spells
// Each entry: go(I, n, ctx) does the spell (returns false, or a word to show, when there is nothing to do it to: then
// it does not go off and keeps its cooldown); add(I, n) when taken or raised; tick(I, n, dt) every frame while you hold
// it; room(I) clears what it left in the last room; remove(I) when it is given up for another spell.
const FX = {};
const hn = (I) => I.ref() * (I.P.spellK ? I.P.spellK() : 1);   // (NOTES 305) the older classes' spells: the enemies' strength, times your spell power over the level's
// (NOTES 302) alterations that bring a spell round sooner: spell -> [alteration, factor]
const CDK = { quickhands: ['qhCd', 0.7], chopper: ['chopCd', 0.7], carpet: ['carpetCd', 0.7] };
const refill = (P) => { const S = P.slot; if (S && S.def >= 0) { S.ammo = Math.max(S.ammo, P.magSize(S)); P.reloading = false; } };

// ---- for everyone: common
FX.fireball = { go(I, n) {
  const G = I.G, R = hn(I), from = I.hand(), to = I.aimAt(3200), d = to.clone().sub(from).normalize(), r = n > 1 ? 310 : 240;
  I.shoot({ pos: from, vel: d.multiplyScalar(2300), mesh: M.fireball(n > 1), r: 22, life: 2, gravity: 0.12, face: false, spinY: 6, onHit: () => {},
    trail: [0.016, (P) => I.flame(P.pos.clone().add(V3(rnd(-12, 12), rnd(-12, 12), rnd(-12, 12))), 1.4, 0.3)],
    onEnd: (at) => { I.blast(at, r, R * (n > 1 ? 1.4 : 1.2), FIRE); G.fx.fireBurst(at, r); for (const E of I.near(at, r)) I.burn(E, R * 0.4, 3);
      if (n > 1) I.fire(I.floor(at.clone().add(V3(0, 40, 0))), r * 0.8, 4, R * 0.45); G.audio.playAt('S_Flame', at, 0.8, 0.9); } });
  I.P.play('S_Flame', 0.7, 1.3); G.audio.playAt('S_Launcher', from, 0.4, 1.5);
} };
FX.chain = { go(I, n) {
  const G = I.G, R = hn(I), N = n > 1 ? 9 : 5, dmg = R * (n > 1 ? 1.0 : 0.8);
  let T = I.aimTarget(1900, 0.2) || I.aimTarget(1500, 0.6); if (!T) return false;
  const done = new Set(); let from = I.hand();
  for (let j = 0; j < N && T; j++) {
    const f0 = from.clone(), E = T;
    I.after(j * 0.06, () => { if (!I.ok(E)) return; G.fx.arc(f0, E.pos, ZAP); G.fx.arc(f0, E.pos, [1, 1, 1]); I.hurt(E, dmg, E.pos, null, [0.6, 0.85, 1]); I.shock(E); G.fx.partHit('shock', E.pos.clone().add(V3(0, 20, 0))); G.audio.playAt('S_Zap', E.pos, 0.5, 1 + j * 0.06); });
    done.add(E); from = E.pos.clone().add(V3(0, 20, 0)); T = I.nearest(E.pos, 620, done);
  }
  I.P.play('S_Zap', 0.8, 0.85);
} };
FX.nova = { go(I, n) {
  const G = I.G, R = hn(I), r = n > 1 ? 560 : 420, at = I.feet();
  G.fx.frostBurst(at, r); G.fx.ring(at, r, ICE, 0.45);
  for (const E of I.near(I.P.pos, r)) { I.hurt(E, R * (n > 1 ? 1.0 : 0.8), E.pos, flat(E.pos.clone().sub(I.P.pos)), ICE); I.chill(E, 0.55, 3); if (n > 1) I.freeze(E, 2); }
  I.P.play('S_Frost', 0.9, 0.9); I.P.addShake(0.3);
} };
FX.knives = { go(I, n) {
  const G = I.G, R = hn(I), N = n > 1 ? 11 : 7, spr = (n > 1 ? 56 : 42) * Math.PI / 180, d0 = I.aimDir(), eye = I.P.eye();
  for (let k = 0; k < N; k++) { const d = d0.clone().applyAxisAngle(UP, -spr / 2 + spr * k / (N - 1));
    I.shoot({ pos: eye.clone().addScaledVector(d, 40).add(V3(0, -14, 0)), vel: d.multiplyScalar(2300), mesh: M.knife(), r: 14, life: 1.1, gravity: 0.05, pierce: n > 1 ? 2 : 1,
      onHit: (E, at) => { I.hurt(E, R * 0.6, at, null, [0.9, 0.95, 1]); if (n > 1) I.bleed(E, R * 0.4); G.fx.sparks(at, UP, [0.9, 0.95, 1], 4); } }); }
  I.P.play('S_Blade', 0.7, 1.3); I.P.play('S_Swing', 0.6, 1.4);
} };
FX.boomerang = { go(I, n) {
  const G = I.G, R = hn(I), sp = n > 1 ? 1750 : 1400, to0 = I.aimWall(1050);
  for (let k = 0; k < (n > 1 ? 2 : 1); k++) {
    const off = n > 1 ? (k ? 0.22 : -0.22) : 0, from = I.hand(), to = from.clone().add(to0.clone().sub(from).applyAxisAngle(UP, off)); let back = false;
    I.shoot({ pos: from, vel: to.clone().sub(from).normalize().multiplyScalar(sp), mesh: M.boomer(n > 1), r: n > 1 ? 70 : 54, life: 3.4, face: false, spinY: 22,
      onTick: (P, dt) => { const goal = back ? I.P.pos.clone().add(V3(0, 10, 0)) : to, v = goal.clone().sub(P.pos), d = v.length();
        if (!back && (d < 40 || P.age > 0.8)) { back = true; P.hit.clear(); }
        if (back && d < 70) { P.life = 0; return true; }
        P.vel.lerp(v.normalize().multiplyScalar(sp), Math.min(1, dt * 6)); P.pos.addScaledVector(P.vel, dt); I.hitAlong(P, R * (n > 1 ? 0.9 : 0.7)); if (Math.random() < dt * 8) G.audio.playAt('S_Swing', P.pos, 0.25, 1.4); return true; } });
  }
  I.P.play('S_Swing', 0.7, 0.9);
} };
FX.mend = {
  go(I, n) { const P = I.P; if (P.health >= P.maxHealth - 0.5) return 'FULL HEALTH'; I.st.hot = { t: 3, per: P.maxHealth * (n > 1 ? 0.55 : 0.35) / 3 }; P.play('S_Revive', 0.6, 1.25); I.G.fx.ring(I.feet(), 170, HEAL, 0.5); I.G.fx.heal(P.pos.clone()); },
  tick(I, n, dt) { const H = I.st.hot; if (!H) return; if (I.P.dead) { I.st.hot = null; return; } const s = Math.min(dt, H.t); H.t -= dt; I.P.heal(H.per * s); if (Math.random() < dt * 9) I.G.fx.heal(I.P.pos.clone().add(V3(rnd(-30, 30), -30, rnd(-30, 30)))); if (H.t <= 0) I.st.hot = null; },
  remove(I) { I.st.hot = null; },
};
FX.thorns = { go(I, n) {
  const G = I.G, R = hn(I), r = n > 1 ? 480 : 340, at = I.feet(), L = I.near(I.P.pos, r); if (!L.length) return false;
  for (const E of L) { I.hurt(E, R * (n > 1 ? 1.2 : 0.8), E.pos, flat(E.pos.clone().sub(I.P.pos)), [0.6, 0.85, 0.35]); if (n > 1) { I.stun(E, 1); I.chill(E, 0.95, 1); } }
  I.pop(M.thorns(r), at, 0.12, 0.45, 0.35); G.fx.ring(at, r, [0.45, 0.75, 0.25], 0.35);
  for (let i = 0; i < 12; i++) { const a = rnd(0, TAU); G.fx.add({ pos: at.clone().add(V3(Math.cos(a) * r * 0.5, 40, Math.sin(a) * r * 0.5)), vel: V3(Math.cos(a) * 300, rnd(150, 320), Math.sin(a) * 300), gravity: 500, drag: 1, life: rnd(0.5, 0.8), size0: 14, size1: 8, rot: rnd(0, 360), rotVel: rnd(-300, 300), c0: [0.4, 0.62, 0.2, 1], tex: 'FX_Shard', glow: 0.2 }); }
  I.P.play('S_Blade', 0.6, 0.7); G.audio.playAt('S_Spit', at, 0.4, 0.6);
} };
FX.flash = { go(I, n) {
  const G = I.G, R = hn(I), c = I.floor(I.aimAt(2000)), r = n > 1 ? 440 : 320, t = n > 1 ? 3.5 : 2;
  I.lob(I.hand(), c, 0.38, { mesh: M.pot(), r: 8, spin: 8, onEnd: (at) => {
    const p = at.clone().add(V3(0, 50, 0)); G.fx.flash(p, [1, 1, 0.92], r * 1.8, 0.32, true); G.fx.ring(at, r, [1, 1, 0.85], 0.45); G.fx.glowAt(p, [1, 1, 0.9], r * 3, 0.25);
    for (let i = 0; i < 18; i++) { const a = rnd(0, TAU), e = rnd(-0.2, 0.9); G.fx.add({ mode: 'streak', pos: p.clone(), vel: V3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(rnd(900, 1500)), drag: 3, life: rnd(0.25, 0.45), size0: 16, size1: 5, stretch: 4, c0: [1, 1, 0.9, 1], c1: [1, 0.9, 0.6, 0], tex: 'FX_Spark', glow: 2 }); }
    for (const E of I.near(p, r)) { I.stun(E, t); if (n > 1) I.hurt(E, R * 0.6, E.pos, null, [1, 1, 0.85]); }
    G.audio.playAt('S_Explosion', at, 0.45, 1.9); G.audio.playAt('S_Crit', at, 0.5, 1.5); } });
  I.P.play('S_Swing', 0.5, 1.5);
} };
FX.wisps = { go(I, n) {
  const G = I.G, R = hn(I), N = n > 1 ? 5 : 3, L = I.near(I.P.pos, 1000).slice(0, N); if (!L.length) return false;
  for (let k = 0; k < N; k++) {
    const T = L[k % L.length], a = k / N * TAU + rnd(0, 0.5), from = I.P.pos.clone().add(V3(Math.cos(a) * 60, 10, Math.sin(a) * 60)), to = flat(T.pos.clone().sub(from));
    I.shoot({ pos: from, vel: to.multiplyScalar(520).add(V3(Math.cos(a) * 220, 300, Math.sin(a) * 220)), mesh: M.wisp(), r: 14, life: 2.6, homing: 6, target: T, seek: 900, face: false,
      trail: [0.03, (P) => G.fx.add({ pos: P.pos.clone(), vel: V3(rnd(-15, 15), rnd(40, 90), rnd(-15, 15)), life: rnd(0.25, 0.4), size0: 16, size1: 5, rot: rnd(-20, 20), c0: [1, 0.85, 0.45, 1], c1: [1, 0.35, 0.05, 1], fadeOut: 0.5, tex: 'FX_FlameUp', glow: 1.2 })],
      onTick: (P, dt) => { P.vel.setLength(Math.min(1500, P.vel.length() + 2200 * dt)); return false; },
      onHit: (E, at) => { I.hurt(E, R * 0.5, at, null, FIRE); I.burn(E, R * 0.35, 3); G.fx.partHit('fire', at);
        if (n > 1) { G.fx.fireBurst(at, 130); for (const O of I.near(at, 130, E)) { I.hurt(O, R * 0.35, O.pos, null, FIRE); I.burn(O, R * 0.3, 3); } } } });
  }
  G.audio.playAt('S_Flame', I.P.pos, 0.4, 1.6);
} };
FX.ward = { go(I, n) {
  const P = I.P, cap = P.shieldCap(); if (P.overshield >= cap - 1) return 'SHIELD FULL';
  P.overshield = Math.min(cap, P.overshield + P.maxHealth * (n > 1 ? 0.5 : 0.3));
  P.play('S_Shield', 0.9, 1); I.G.fx.ring(I.feet(), 210, [0.55, 0.8, 1], 0.5); I.G.fx.flash(P.pos, [0.55, 0.8, 1], 170, 0.2, false);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; I.G.fx.add({ pos: P.pos.clone().add(V3(Math.cos(a) * 90, -40, Math.sin(a) * 90)), vel: V3(0, rnd(160, 260), 0), life: 0.6, size0: 22, size1: 8, c0: [0.7, 0.9, 1, 1], c1: [0.4, 0.7, 1, 0], tex: 'FX_Spark', glow: 1.6 }); }
} };

// ---- for everyone: uncommon
FX.spikes = {
  go(I, n) { const G = I.G, s = I.st, d0 = flat(I.aimDir()), R = hn(I); s.sp = s.sp || [];
    for (const off of n > 1 ? [-0.42, 0, 0.42] : [0]) { const d = d0.clone().applyAxisAngle(UP, off), hit = new Set(), base = I.P.pos.clone();
      for (let k = 0; k < 14; k++) { const dist = 110 + k * 68; I.after(dist / 2200, () => { const at = I.floor(base.clone().addScaledVector(d, dist).add(V3(0, 120, 0)));
        const m = M.spike(); m.position.copy(at).add(V3(0, -170, 0)); m.rotation.set(rnd(-0.15, 0.15), rnd(0, TAU), rnd(-0.15, 0.15)); G.scene.add(m); s.sp.push({ m, at, t: 0 });
        G.fx.dust(at, [0.4, 0.35, 0.3], 100); if (k % 3 === 0) G.audio.playAt('S_Stomp', at, 0.5, 1.2);
        for (const E of I.near(at.clone().add(V3(0, 40, 0)), 95)) { if (hit.has(E)) continue; hit.add(E); I.hurt(E, R * 1.2, E.pos, UP, [0.85, 0.82, 0.8]); if (!E.isBoss) I.knock(E, V3(rnd(-80, 80), 760 * (E.elite ? 0.6 : 1), rnd(-80, 80))); G.fx.sparks(E.pos, UP, [0.9, 0.85, 0.8], 6); } }); } }
    I.P.addShake(0.5); },
  tick(I) { const s = I.st, G = I.G; if (!s.sp || !s.sp.length) return; for (const S of s.sp) { S.t += I.dt; const up = S.t < 0.08 ? S.t / 0.08 : S.t < 0.6 ? 1 : Math.max(0, 1 - (S.t - 0.6) / 0.3); S.m.position.y = S.at.y - 170 + up * 170; if (S.t > 0.9) G.scene.remove(S.m); } s.sp = s.sp.filter((S) => S.t <= 0.9); },
  room(I) { for (const S of I.st.sp || []) I.G.scene.remove(S.m); I.st.sp = []; },
};
FX.ram = {
  go(I, n) { const s = I.st, G = I.G, d = flat(I.aimDir()), right = V3(-d.z, 0, d.x); s.rams = s.rams || [];
    for (let k = 0; k < (n > 1 ? 2 : 1); k++) { const at = I.floor(I.P.pos.clone().addScaledVector(right, n > 1 ? (k ? 90 : -90) : 60).addScaledVector(d, -20).add(V3(0, 60, 0))), m = M.ram(); m.position.copy(at); m.rotation.y = Math.atan2(-d.x, -d.z); G.scene.add(m); s.rams.push({ m, d, right, t: 0, hit: new Set() }); }
    G.audio.playAt('S_Stomp', I.P.pos, 0.7, 0.8); },
  tick(I, n, dt) { const s = I.st, G = I.G; if (!s.rams || !s.rams.length) return; const R = hn(I);
    for (const Q of s.rams) { Q.t += dt; const step = Q.d.clone().multiplyScalar(1500 * dt), p = Q.m.position;
      if (G.phys.raycast(p.clone().add(V3(0, 50, 0)), Q.d, step.length() + 60)) { Q.t = 9; G.fx.dust(p, [0.5, 0.42, 0.32], 200); G.audio.playAt('S_Slam', p, 0.6, 1); }
      p.add(step); const f = I.floor(p.clone().add(V3(0, 80, 0))); p.y += (f.y - p.y) * Math.min(1, dt * 12);
      Q.m.userData.legs.forEach((l, k) => { l.rotation.x = Math.sin(Q.t * 26 + k * Math.PI * (k > 1 ? 0.5 : 1)) * 0.7; });
      if (Math.random() < dt * 20) G.fx.dust(p, [0.5, 0.42, 0.32], 70);
      for (const E of I.near(p.clone().add(V3(0, 40, 0)), 115)) { if (Q.hit.has(E)) continue; Q.hit.add(E); const side = Math.sign(E.pos.clone().sub(p).dot(Q.right)) || 1; I.hurt(E, R * (n > 1 ? 1.2 : 1), E.pos, Q.d, [1, 0.85, 0.5]);
        if (!E.isBoss) I.knock(E, Q.right.clone().multiplyScalar(side * (n > 1 ? 1000 : 620) * (E.elite ? 0.5 : 1)).addScaledVector(Q.d, 300).add(V3(0, (n > 1 ? 520 : 320) * (E.elite ? 0.5 : 1), 0)));
        G.fx.sparks(E.pos, UP, [1, 0.8, 0.4], 8); G.audio.playAt('S_Blunt', E.pos, 0.7, 0.7); }
      if (Q.t > 0.8) { G.scene.remove(Q.m); G.fx.puff(p.clone().add(V3(0, 40, 0)), [0.9, 0.8, 0.5], 90, 0.5); } }
    s.rams = s.rams.filter((Q) => Q.t <= 0.8); },
  room(I) { for (const Q of I.st.rams || []) I.G.scene.remove(Q.m); I.st.rams = []; },
};
FX.hook = { go(I, n) {
  const G = I.G, R = hn(I), nb = (E) => !E.isBoss; let T = I.aimTarget(1700, 0.22, null, nb) || I.aimTarget(1300, 0.6, null, nb); if (!T) return false;
  const L = [T]; if (n > 1) { const T2 = I.near(T.pos, 900, T).find(nb); if (T2) L.push(T2); }
  for (const E0 of L) { const from = I.hand();
    I.shoot({ pos: from, vel: E0.pos.clone().sub(from).normalize().multiplyScalar(2600), mesh: (() => { const g = grp(); mk(g, 8, 0, 0, -6, 16, 22, 10, IRON, 0.1, 0, Math.PI / 2, 0); mk(g, 3, 0, -8, -14, 4, 10, 4, STEEL, 0.2, Math.PI); return g; })(), r: 16, life: 1, homing: 14, target: E0,
      onTick: (P) => { G.fx.tracer(I.hand(), P.pos, [0.55, 0.55, 0.6], 3, 0.03); return false; },
      onHit: (E) => { G.audio.playAt('S_Chain', E.pos, 0.7, 1); I.knock(E, V3(0, 980 * (E.elite ? 0.8 : 1), 0));
        I.after(0.42, () => { if (E.dead) return; I.knock(E, V3(0, -1900, 0)); I.after(0.2, () => { const at = E.feet ? E.feet() : E.pos.clone(); I.hurt(E, R * 1.1, at, UP, [0.85, 0.85, 0.9]); G.fx.quake(at, 240); G.fx.dust(at, [0.45, 0.38, 0.3], 210);
          for (const O of I.near(at, 240, E)) { I.hurt(O, R * 0.6, O.pos, null, [0.85, 0.85, 0.9]); if (n > 1) I.stun(O, 1.2); } if (n > 1) I.stun(E, 1.2); G.audio.playAt('S_Slam', at, 0.8, 1); I.P.addShake(0.4); }); });
        return false; } }); }
  G.audio.playAt('S_Chain', I.P.pos, 0.5, 1.3);
} };
FX.cloud = {
  add(I) { if (I.st.cloud) return; const m = M.cloud(); I.root.add(m); m.position.copy(I.P.pos).add(V3(0, 280, 0)); I.st.cloud = m; I.st.cflash = 0; },
  tick(I, n, dt) { const s = I.st, m = s.cloud; if (!m) return; const want = I.P.pos.clone().add(V3(0, 300, 0)).addScaledVector(flat(I.aimDir()), 380); m.position.lerp(want, Math.min(1, dt * 2.5)); m.rotation.y += dt * 0.3;
    s.cflash = Math.max(0, (s.cflash || 0) - dt); const lit = s.cflash > 0; if (lit !== !!s.clit) { s.clit = lit; m.children.forEach((c) => { c.material = mat(lit ? [0.75, 0.8, 1] : [0.3, 0.31, 0.36], lit ? 1.4 : 0.05); }); } },
  go(I, n) { const s = I.st, G = I.G, m = s.cloud; if (!m || !I.fighting) return false; const L = I.near(I.P.pos, 950).slice(0, 5); if (!L.length) return false;
    const T = L[Math.floor(Math.random() * L.length)], R = hn(I), top = m.position.clone().add(V3(rnd(-30, 30), -20, rnd(-30, 30)));
    G.fx.arc(top, T.pos, ZAP); G.fx.arc(top, T.pos, [1, 1, 1]); G.fx.shockStrike(T.feet(), 120); I.hurt(T, R * 0.8, T.pos, UP, ZAP); I.shock(T); s.cflash = 0.12;
    if (n > 1) { const done = new Set([T]); let from = T; for (let j = 0; j < 2; j++) { const nx = I.nearest(from.pos, 500, done); if (!nx) break; I.zapTo(from.pos, nx, R * 0.55); done.add(nx); from = nx; } }
    G.audio.playAt('S_Zap', T.pos, 0.8, 0.7); G.audio.playAt('S_Explosion', top, 0.25, 0.45); },
  remove(I) { if (I.st.cloud) I.root.remove(I.st.cloud); I.st.cloud = null; },
};
FX.saws = {
  go(I, n) { const s = I.st; FX.saws.remove(I); s.saws = []; for (let k = 0; k < (n > 1 ? 6 : 4); k++) { const m = M.saw(); I.root.add(m); s.saws.push(m); } I.buff('saws', n > 1 ? 8 : 6); I.P.play('S_Saw', 0.7, 1.1); },
  tick(I, n, dt) { const s = I.st, G = I.G, P = I.P; if (!s.saws || !s.saws.length) return; if (!I.on('saws')) { for (const m of s.saws) { G.fx.sparks(m.position.clone(), UP, [1, 0.85, 0.5], 4); I.root.remove(m); } s.saws = []; return; }
    const R = hn(I), N = s.saws.length, rad = n > 1 ? 185 : 140; s.sa = (s.sa || 0) + dt * 3.2;
    s.saws.forEach((m, k) => { const a = s.sa + k * TAU / N; m.position.set(P.pos.x + Math.cos(a) * rad, P.pos.y - 14, P.pos.z + Math.sin(a) * rad); m.rotation.y += dt * 26;
      for (const E of I.near(m.position, 50)) { if ((E.sawT || 0) > G.time) continue; E.sawT = G.time + 0.35; I.hurt(E, R * (n > 1 ? 0.35 : 0.3), m.position, null, [0.85, 0.9, 1], true); G.fx.sparks(m.position.clone(), UP, [1, 0.85, 0.5], 5);
        if (n > 1 && !E.isBoss) I.knock(E, flat(E.pos.clone().sub(P.pos)).multiplyScalar(380).add(V3(0, 140, 0)));
        if (G.time > (s.sawSnd || 0)) { s.sawSnd = G.time + 0.12; G.audio.playAt('S_Saw', m.position, 0.35, 1.3); } } }); },
  remove(I) { for (const m of I.st.saws || []) I.root.remove(m); I.st.saws = []; },
};
FX.totem = {
  go(I, n) { const s = I.st, G = I.G; FX.totem.room(I); const d = flat(I.aimDir()), at = I.floor(I.P.pos.clone().addScaledVector(d, 120).addScaledVector(V3(-d.z, 0, d.x), 130).add(V3(0, 60, 0))), m = M.totem(); m.position.copy(at); G.scene.add(m);
    s.totem = { m, at, t: 8, z: 0, f: 0 }; G.fx.quake(at, 120, [0.45, 0.8, 0.5]); G.audio.playAt('S_Fit', at, 0.7, 0.8); I.P.play('S_Revive', 0.5, 1); },
  tick(I, n, dt) { const T = I.st.totem; if (!T) return; const G = I.G, P = I.P, r = 330; T.t -= dt; T.z -= dt; T.f -= dt;
    T.m.userData.light.scale.setScalar(22 + Math.sin(G.time * 6) * 2.5);
    const near = !P.dead && Math.hypot(P.pos.x - T.at.x, P.pos.z - T.at.z) < r && Math.abs(P.pos.y - T.at.y) < 260;
    if (near) P.heal(P.maxHealth * (n > 1 ? 0.08 : 0.05) * dt);
    if (T.f <= 0) { T.f = 0.5; G.fx.rune(T.at, r, near ? HEAL : [0.35, 0.7, 0.42], 0.55); if (near) G.fx.heal(P.pos.clone().add(V3(0, -30, 0))); }
    if (n > 1 && T.z <= 0) { T.z = 0.3; for (const E of I.near(T.at.clone().add(V3(0, 40, 0)), r)) I.chill(E, 0.5, 0.5); }
    if (T.t <= 0) { G.scene.remove(T.m); G.fx.puff(T.at.clone().add(V3(0, 120, 0)), [0.6, 0.9, 0.65], 90, 0.5); I.st.totem = null; } },
  room(I) { if (I.st.totem) I.G.scene.remove(I.st.totem.m); I.st.totem = null; },
};
FX.stone = { go(I, n) { I.buff('stone', n > 1 ? 7 : 5); I.P.play('S_Stomp', 0.8, 0.7); I.P.play('S_Shield', 0.5, 0.6); I.G.fx.dust(I.feet(), [0.55, 0.5, 0.44], 220); I.G.fx.ring(I.feet(), 180, [0.7, 0.62, 0.5], 0.4); I.P.addShake(0.3); } };
FX.chains = {
  go(I, n) { const s = I.st, G = I.G, c = I.floor(I.aimAt(1900)), r = n > 1 ? 440 : 320, L = I.near(c.clone().add(V3(0, 40, 0)), r).filter((E) => !E.isBoss).slice(0, n > 1 ? 12 : 6); if (!L.length) return false;
    s.holds = s.holds || []; const hold = n > 1 ? 3 : 2; G.fx.rune(c, r, [0.5, 0.95, 1], 0.7);
    for (const E of L) { const m = M.chain(); G.scene.add(m); s.holds.push({ E, m, t: hold, z: 0, dmg: hn(I) * (n > 1 ? 0.9 : 0.6) * 0.25 / hold }); I.stun(E, hold); I.chill(E, 0.98, hold); G.fx.rune(I.floor(E.pos), 70, [0.5, 0.95, 1], hold); }
    G.audio.playAt('S_Chain', c, 0.8, 0.8); },
  tick(I, n, dt) { const s = I.st, G = I.G; if (!s.holds || !s.holds.length) return;
    for (const H of s.holds) { H.t -= dt; H.z -= dt; if (H.E.dead) H.t = 0; const f = H.E.feet ? H.E.feet() : H.E.pos.clone(); H.m.position.copy(f); H.m.rotation.y += dt * 0.6; const h = Math.max(20, (H.E.pos.y - f.y) + 10); H.m.scale.set(1, h / 100, 1);
      if (H.E.vel && !H.E.remote) { H.E.vel.x *= 0.5; H.E.vel.z *= 0.5; }
      if (H.z <= 0 && H.t > 0) { H.z = 0.25; I.hurt(H.E, H.dmg, H.E.pos, null, [0.55, 0.95, 1], true); }
      if (H.t <= 0) G.scene.remove(H.m); }
    s.holds = s.holds.filter((H) => H.t > 0); },
  room(I) { for (const H of I.st.holds || []) I.G.scene.remove(H.m); I.st.holds = []; },
};

// ---- for everyone: rare
FX.orb = { go(I, n) {
  const G = I.G, R = hn(I), to = I.aimAt(1700), from = I.P.eye().addScaledVector(I.aimDir(), 70).add(V3(0, -20, 0)); let z = 0;
  I.shoot({ pos: from, vel: to.clone().sub(from).normalize().multiplyScalar(400), mesh: M.orb(), r: 30, life: 2.4, face: false, spinY: 3,
    onTick: (P, dt) => { P.pos.addScaledVector(P.vel, dt); if (G.phys.raycast(P.pos, P.vel.clone().normalize(), 40)) P.life = 0; z -= dt;
      if (z <= 0) { z = 0.11; const L = I.near(P.pos, 500); if (L.length) { const T = L[Math.floor(Math.random() * Math.min(4, L.length))]; G.fx.add({ mode: 'streak', pos: P.pos.clone(), vel: T.pos.clone().sub(P.pos).normalize().multiplyScalar(3000), life: Math.min(0.25, T.pos.distanceTo(P.pos) / 3000), size0: 12, size1: 6, stretch: 6, c0: [0.9, 0.98, 1, 1], tex: 'FX_Shard', glow: 1.5 }); I.hurt(T, R * 0.35, T.pos, null, ICE, true); I.chill(T, 0.35, 2); } }
      return true; },
    onEnd: (at) => { G.fx.frostBurst(at, 320); for (const E of I.near(at, 320)) { I.hurt(E, R * 1.0, E.pos, null, ICE); I.chill(E, 0.5, 3); if (n > 1) I.freeze(E, 2); } G.audio.playAt('S_ShieldBreak', at, 0.6, 1.3); } });
  I.P.play('S_Frost', 0.6, 0.8);
} };
FX.inferno = {
  go(I, n) { const s = I.st, G = I.G; s.rings = s.rings || []; for (let k = 0; k < (n > 1 ? 2 : 1); k++) I.after(k * 0.5, () => { s.rings.push({ c: I.feet(), r: 40, max: n > 1 ? 880 : 720, hit: new Set(), z: 0, mark: 250 }); G.audio.playAt('S_Flame', I.P.pos, 0.8, 0.7); }); I.P.addShake(0.3); },
  tick(I, n, dt) { const s = I.st; if (!s.rings || !s.rings.length) return; const R = hn(I);
    for (const Z of s.rings) { Z.r += 950 * dt; Z.z -= dt;
      for (const E of I.near(Z.c, Z.r + 80)) { if (Z.hit.has(E)) continue; const d = Math.hypot(E.pos.x - Z.c.x, E.pos.z - Z.c.z); if (Math.abs(d - Z.r) > 80) continue; Z.hit.add(E); I.hurt(E, R * 0.9, E.pos, flat(E.pos.clone().sub(Z.c)), FIRE); I.burn(E, R * 0.35, 3); }
      if (Z.z <= 0) { Z.z = 0.04; const N = Math.min(30, Math.round(Z.r / 28)); for (let i = 0; i < N; i++) { const a = i / N * TAU + rnd(0, 0.2); I.flame(Z.c.clone().add(V3(Math.cos(a) * Z.r, 0, Math.sin(a) * Z.r)), 1.3, 0.7); } }
      if (n > 1 && Z.r > Z.mark) { Z.mark += 250; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rnd(0, 0.5); I.fire(I.floor(Z.c.clone().add(V3(Math.cos(a) * Z.r, 60, Math.sin(a) * Z.r))), 110, 3, R * 0.35); } } }
    s.rings = s.rings.filter((Z) => Z.r < Z.max); },
  room(I) { I.st.rings = []; },
};
FX.second = { low: 0.3, go(I, n) {
  const P = I.P, G = I.G; P.heal(P.maxHealth * (n > 1 ? 0.7 : 0.4)); if (n > 1) P.invuln = Math.max(P.invuln || 0, 2);
  G.fx.heal(P.pos.clone()); G.fx.ring(I.feet(), 260, HEAL, 0.6); G.fx.flash(P.pos, HEAL, 220, 0.25, true); P.play('S_Revive', 0.9, 1); P.play('S_PowerUp', 0.5, 1.4);
  G.hud.floater(P.eye().add(I.aimDir().multiplyScalar(170)), 'SECOND WIND', HEAL, 1.2);
} };
FX.overcharge = { go(I, n) { I.buff('overcharge', n > 1 ? 9 : 6); I.G.hud.floater(I.P.eye().add(I.aimDir().multiplyScalar(160)), 'OVERCHARGED', ZAP, 1.1); I.P.play('S_PowerUp', 0.7, 1.5); },
  tick(I, n, dt) { if (!I.on('overcharge') || Math.random() > dt * 14) return; const mz = I.G.vm.muzzleWorld ? I.G.vm.muzzleWorld() : I.P.eye(); I.G.fx.sparks(mz, UP, ZAP, 2); } };
FX.timewarp = {
  go(I, n) { I.buff('timewarp', n > 1 ? 9 : 6); I.st.twz = 0; I.P.play('S_Phase', 0.9, 0.7); I.P.play('S_Bell', 0.4, 1.8); I.G.fx.ring(I.feet(), 1200, [0.6, 0.75, 1], 0.6); I.G.fx.rune(I.feet(), 260, [0.6, 0.75, 1], 0.8); },
  tick(I, n, dt) { if (!I.on('timewarp')) return; const s = I.st, G = I.G; s.twz = (s.twz || 0) - dt; if (s.twz > 0) return; s.twz = 0.25;
    for (const E of I.near(I.P.pos, 1200)) { I.chill(E, 0.67, 0.4); if (Math.random() < 0.25) G.fx.add({ pos: E.pos.clone().add(V3(rnd(-20, 20), rnd(20, 70), rnd(-20, 20))), life: 0.5, size0: 40, size1: 70, rot: rnd(0, 360), c0: [0.6, 0.75, 1, 0.5], c1: [0.5, 0.6, 1, 0], tex: 'FX_Ring', glow: 1 }); }
    if (Math.random() < 0.5) G.audio.playAt('S_SlotTick', I.P.pos, 0.18, 0.6); },
};
FX.bell = {
  go(I, n) { const s = I.st, G = I.G; s.waves = s.waves || []; if (s.bellM) G.scene.remove(s.bellM.m); const m = M.bell(); G.scene.add(m); s.bellM = { m, t: 0 }; },
  tick(I, n, dt) { const s = I.st, G = I.G, P = I.P; if (s.bellM) { const B = s.bellM; B.t += dt; B.m.position.copy(P.pos).addScaledVector(flat(I.aimDir()), 220).add(V3(0, 240, 0)); B.m.rotation.z = Math.sin(B.t * 7) * 0.35 * Math.min(1, B.t * 2); B.m.scale.setScalar(Math.min(1, B.t * 4));
      const ring = (max, pitch) => { s.waves.push({ c: I.feet(), r: 40, max, hit: new Set() }); P.play('S_Bell', 1, pitch); G.fx.flash(B.m.position, [1, 0.85, 0.5], 200, 0.2, true); P.addShake(0.6); };
      if (B.t >= 0.5 && !B.r1) { B.r1 = true; ring(720, 0.75); }
      if (n > 1 && B.t >= 1.1 && !B.r2) { B.r2 = true; ring(1250, 0.6); }
      if (B.t > (n > 1 ? 1.8 : 1.2)) { G.scene.remove(B.m); s.bellM = null; } }
    if (!s.waves || !s.waves.length) return; const R = hn(I);
    for (const W of s.waves) { W.r += 1600 * dt; G.fx.ring(W.c, W.r, [1, 0.85, 0.5], 0.06);
      for (const E of I.near(W.c, W.r + 90)) { if (W.hit.has(E)) continue; const d = Math.hypot(E.pos.x - W.c.x, E.pos.z - W.c.z); if (d > W.r + 60) continue; W.hit.add(E); I.hurt(E, R * 1.0, E.pos, flat(E.pos.clone().sub(W.c)), [1, 0.9, 0.6]); I.stun(E, 1.4); if (!E.isBoss) I.knock(E, flat(E.pos.clone().sub(W.c)).multiplyScalar(300).add(V3(0, 160, 0))); } }
    s.waves = s.waves.filter((W) => W.r < W.max); },
  room(I) { if (I.st.bellM) I.G.scene.remove(I.st.bellM.m); I.st.bellM = null; I.st.waves = []; },
};

// ---- for everyone: epic
FX.tornado = {
  go(I, n) { const s = I.st, G = I.G; FX.tornado.room(I); const r = n > 1 ? 270 : 190, at = I.floor(I.P.pos.clone().addScaledVector(flat(I.aimDir()), 170).add(V3(0, 80, 0))), m = M.tornado(r); m.position.copy(at); G.scene.add(m);
    s.tw = { m, p: at, to: I.floor(I.aimAt(1900)), t: n > 1 ? 5 : 3.5, r, z: 0, held: new Set() }; G.audio.playAt('S_Dash', at, 0.8, 0.5); },
  tick(I, n, dt) { const s = I.st, G = I.G, T = s.tw; if (!T) return; T.t -= dt; T.z -= dt; const R = hn(I);
    const v = T.to.clone().sub(T.p); v.y = 0; const d = v.length(); if (d > 10) T.p.addScaledVector(v.normalize(), Math.min(d, 430 * dt)); T.p.y = I.floor(T.p.clone().add(V3(0, 150, 0))).y; T.m.position.copy(T.p);
    T.m.userData.cones.forEach((c, k) => { c.rotation.y += dt * (6 + k * 1.5); c.position.x = Math.sin(G.time * 3 + k) * 8; });
    for (let i = 0; i < 3; i++) { const a = rnd(0, TAU), rr = T.r * rnd(0.6, 1.3); G.fx.add({ pos: T.p.clone().add(V3(Math.cos(a) * rr, rnd(0, 60), Math.sin(a) * rr)), vel: V3(-Math.sin(a) * 600, rnd(100, 300), Math.cos(a) * 600), life: rnd(0.5, 0.8), size0: 50, size1: 120, rot: rnd(0, 360), rotVel: 200, c0: [0.55, 0.48, 0.38, 0.6], c1: [0.5, 0.45, 0.4, 0], tex: 'FX_Puff' }); }
    if (Math.random() < dt * 4) G.audio.playAt('S_Dash', T.p, 0.35, 0.4);
    for (const E of G.enemies) { if (E.dead || E.burrowed || E.isBoss || E.remote) continue; const w = T.p.clone().sub(E.pos); w.y = 0; const dd = w.length(); if (dd > T.r * 1.7) continue;
      const tan = V3(-w.z, 0, w.x).normalize(); E.vel.addScaledVector(w.normalize(), 1600 * dt).addScaledVector(tan, 900 * dt); if (dd < T.r) { E.vel.y = Math.max(E.vel.y, 220); E.grounded = false; T.held.add(E); } }
    if (T.z <= 0) { T.z = 0.25; for (const E of I.near(T.p.clone().add(V3(0, 80, 0)), T.r)) I.hurt(E, R * (n > 1 ? 1.0 : 0.8) * 0.25, E.pos, null, [0.85, 0.8, 0.7], true); }
    if (T.t <= 0) { for (const E of T.held) if (!E.dead && !E.isBoss) I.knock(E, flat(E.pos.clone().sub(T.p)).multiplyScalar(900).add(V3(0, 520, 0))); G.scene.remove(T.m); G.fx.dust(T.p, [0.55, 0.48, 0.38], 300); s.tw = null; } },
  room(I) { if (I.st.tw) I.G.scene.remove(I.st.tw.m); I.st.tw = null; },
};
FX.blackhole = {
  go(I, n) { const s = I.st, G = I.G; s.holes = s.holes || []; const at = I.floor(I.aimAt(2200)), m = M.hole(); m.position.copy(at).add(V3(0, 70, 0)); G.scene.add(m);
    s.holes.push({ at, m, t: n > 1 ? 3 : 2, T: n > 1 ? 3 : 2, r: n > 1 ? 560 : 440 }); G.audio.playAt('S_Grapple', at, 0.8, 0.45); G.audio.playAt('S_Phase', at, 0.6, 0.5); },
  tick(I, n, dt) { const H = I.st.holes; if (!H || !H.length) return; const G = I.G;
    for (const Z of H) { Z.t -= dt; const k = 1 - Z.t / Z.T; Z.m.scale.setScalar(30 + 55 * Math.min(1, k * 3)); Z.m.rotation.y += dt * 4;
      for (const E of G.enemies) { if (E.dead || E.burrowed || E.isBoss || E.anchored || E.remote) continue; const v = Z.at.clone().sub(E.pos); v.y = 0; const d = v.length(); if (d > Z.r * 1.3 || d < 30) continue; E.vel.addScaledVector(v.normalize(), (n > 1 ? 3600 : 2700) * dt * (1 - d / (Z.r * 1.3) * 0.5)); }
      for (let i = 0; i < 3; i++) { const a = rnd(0, TAU), r = Z.r * rnd(0.5, 1.1), p = Z.at.clone().add(V3(Math.cos(a) * r, rnd(10, 160), Math.sin(a) * r)); G.fx.add({ mode: 'streak', pos: p, vel: Z.at.clone().add(V3(0, 70, 0)).sub(p).multiplyScalar(2.4), life: 0.4, size0: 10, size1: 3, stretch: 4, c0: [0.75, 0.55, 1, 1], c1: [0.3, 0.1, 0.6, 0], tex: 'FX_Spark', glow: 1.6 }); }
      if (Z.t <= 0) { G.scene.remove(Z.m); const R = hn(I); I.blast(Z.at.clone().add(V3(0, 40, 0)), n > 1 ? 400 : 320, R * (n > 1 ? 3 : 1.5), [0.7, 0.45, 1]); G.fx.ring(Z.at, n > 1 ? 400 : 320, [0.7, 0.45, 1], 0.5); } }
    I.st.holes = H.filter((Z) => Z.t > 0); },
  room(I) { for (const Z of I.st.holes || []) I.G.scene.remove(Z.m); I.st.holes = []; },
};
FX.orbital = {
  go(I, n) { const s = I.st; s.beam = { p: I.floor(I.aimAt(2400)), t: n > 1 ? 5 : 3, z: 0 }; I.G.audio.playAt('S_Beam', s.beam.p, 0.9, 0.7); I.G.audio.playAt('S_Explosion', s.beam.p, 0.4, 0.6); },
  tick(I, n, dt) { const s = I.st, G = I.G, B = s.beam; if (!B) return; B.t -= dt; B.z -= dt; const R = hn(I), r = n > 1 ? 280 : 150;
    const want = I.floor(I.aimAt(2400)), v = want.clone().sub(B.p); v.y = 0; const d = v.length(); if (d > 1) B.p.addScaledVector(v.normalize(), Math.min(d, 720 * dt)); B.p.y = I.floor(B.p.clone().add(V3(0, 200, 0))).y;
    const top = B.p.clone().add(V3(0, 1600, 0)); G.fx.beam(top, B.p, [1, 0.92, 0.65], r * 0.9, 0.05, true); G.fx.beam(top, B.p, [1, 1, 1], r * 0.35, 0.05, true); G.fx.glowAt(B.p.clone().add(V3(0, 40, 0)), [1, 0.85, 0.5], r * 4, 0.05);
    for (let i = 0; i < 3; i++) { const a = rnd(0, TAU); I.flame(B.p.clone().add(V3(Math.cos(a) * r * rnd(0.2, 1), 0, Math.sin(a) * r * rnd(0.2, 1))), 1.2); }
    if (B.z <= 0) { B.z = 0.1; for (const E of I.near(B.p, r)) { I.hurt(E, R * 0.16, E.pos, UP, [1, 0.9, 0.6], true); I.burn(E, R * 0.25, 1.5); } if (Math.random() < 0.35) G.fx.decal('FX_Scorch', B.p.clone().add(V3(0, 2, 0)), UP, r * 1.2, [1, 1, 1, 0.8], 8); }
    if (B.t <= 0) s.beam = null; },
  room(I) { I.st.beam = null; },
};
FX.frenzy = { go(I, n) { I.buff('frenzy', n > 1 ? 9 : 6); I.G.banner('FRENZY', [1, 0.35, 0.2], 1.2); I.P.play('S_PowerUp', 0.9, 1.1); I.P.fovKick += 8; I.P.addShake(0.5); },
  tick(I) { if (I.st.fzOn && !I.on('frenzy')) { I.st.fzOn = false; I.P.play('S_Deny', 0.4, 0.7); } else if (I.on('frenzy')) I.st.fzOn = true; } };

// ---- the Gunner's (NOTES 115)
FX.unload = {   // NOTES 157: Bullet Storm (three rounds a shot in a spread, half damage each), Steady Hands (4 s, no spread, +25%)
  go(I) { const P = I.P, v = P.vari('1'), T = (v === 'steady' ? 4 : 3) * P.up('1', 'time') + (P.stat('UnloadTime') || 0), hs = P.cls.id === 'gunner' ? P.up('1', 'haste') / 100 : 0; I.buff('unload', T); I.st.unloadWas = true; if (hs > 0) { P.haste = Math.max(P.haste || 0, hs); P.hasteT = Math.max(P.hasteT || 0, T); }   // (NOTES 480) up: what your ranks make of it
    I.G.banner(v === 'bstorm' ? 'BULLET STORM' : v === 'steady' ? 'STEADY HANDS' : 'UNLOAD', v === 'steady' ? [0.6, 0.85, 1] : [1, 0.8, 0.3], 1); P.play('S_PowerUp', 0.8, v === 'steady' ? 0.9 : 1.2); P.fovKick += v === 'steady' ? -4 : 5;
    if (v === 'bstorm') P.play('S_Rack', 0.8, 1.3); },
  tick(I) { if (I.st.unloadWas && !I.on('unload')) { I.st.unloadWas = false; const P = I.P; if (P.alt('topoff')) { const S = P.slot; if (S.def >= 0) { S.ammo = Math.max(S.ammo, P.magSize(S)); P.play('S_MagIn', 0.8, 1.1); I.G.hud.floater(P.eye().add(I.aimDir().multiplyScalar(120)), 'TOPPED OFF', [1, 0.85, 0.4], 0.8); } } } },
};
FX.sentry = {   // NOTES 157: Twin Sentries, Mortar Sentry; Tesla Coil (zaps the nearest every second), Scrap Charge (blows up at the end)
  go(I) {
    const P = I.P, v = P.vari('2'), at = I.floor(I.aimAt(700)), mult = 1 + (P.stat('SentryDamage') || 0);
    const box = (to, put) => I.after(letAt('sentry'), () => I.lob(I.hand(), to.clone().add(V3(0, 14, 0)), 0.3, { mesh: M.crate(), grow: 0.28, r: 14, spin: 7, face: false, onHit: () => {}, onEnd: () => { put(); I.G.fx.dust(to, [0.5, 0.42, 0.3], 80); I.G.audio.playAt('S_Fit', to, 0.7, 0.8); } }));   // (NOTES 425) thrown from the hand in its box, and it unfolds where it lands
    if (v === 'mortar') { box(at, () => FX.sentry.mortar(I, at)); return; }
    const f = flat(I.aimDir()), r = V3(-f.z, 0, f.x), spots = v === 'twin' ? [at.clone().addScaledVector(r, -90), at.clone().addScaledVector(r, 90)] : [at];
    const secs = (v === 'twin' ? 15 : 20) * P.up('2', 'time') + (P.stat('SentryTime') || 0);
    for (const p0 of spots) { const p = I.floor(p0); box(p, () => { const T = new Turret(I.G, p, true); T.dmgOverride = P.spellPower() * 0.8 * mult * (v === 'twin' ? 0.6 : 1); T.rateK = P.up('2', 'rate'); T.rangeK = P.up('2', 'range'); if (v === 'twin') T.group.scale.setScalar(0.8); (I.st.sentries = I.st.sentries || []).push({ T, t: secs, z: 1 }); }); }
    P.play('S_MagIn', 0.9, 0.6); P.toast(`${v === 'twin' ? 'Twin sentries' : 'Sentry'}: ${Math.round(secs)} seconds`, '#ffcd5a');
  },
  tick(I, n, dt) {
    FX.sentry.tickMortars(I, dt);
    const L = I.st.sentries; if (!L) return;
    for (const q of L) { q.t -= dt; if (q.t > 0) { q.T.update(dt); FX.sentry.coil(I, q, dt); } else FX.sentry.gone(I, q); }
    I.st.sentries = L.filter((q) => q.t > 0);
  },
  // Tesla Coil: a spark leaps from the sentry's head to the nearest enemy every second
  coil(I, q, dt) { if (!I.P.alt('shockS')) return; q.z -= dt; if (q.z > 0) return; q.z = 1; const top = q.T.pos.clone().add(V3(0, 120, 0)), E = I.nearest(top, 650); if (!E) return; I.zapTo(top, E, I.P.spellPower() * 0.4); I.G.fx.flash(top, ZAP, 80, 0.08, false); },
  gone(I, q) { const G = I.G; G.scene.remove(q.T.group); G.interactables = G.interactables.filter((o) => o !== q.T); G.fx.flash(q.T.pos.clone().add(V3(0, 60, 0)), [1, 0.8, 0.4], 120, 0.2, false); if (I.P.alt('salvage') && !q.quiet) FX.sentry.boom(I, q.T.pos.clone().add(V3(0, 50, 0))); },
  boom(I, at) { I.blast(at, 300, I.P.spellPower() * 1.5, [1, 0.6, 0.25]); I.G.fx.explosion(at, 300, [1, 0.6, 0.25]); for (let k = 0; k < 10; k++) I.G.fx.add({ pos: at.clone(), vel: V3(rnd(-400, 400), rnd(200, 600), rnd(-400, 400)), gravity: 980, life: 0.9, size0: 14, size1: 14, rot: rnd(0, 360), rotVel: rnd(-600, 600), c0: [0.55, 0.5, 0.45, 1], c1: [0.4, 0.38, 0.35, 1], tex: 'FX_Shard' }); I.G.audio.playAt('S_Explosion', at, 0.8, 1); },
  // Mortar Sentry: a bronze bombard (turret.js MortarSentry, NOTES 424) that lobs a shell at the thickest crowd every 1.2 seconds
  mortar(I, at) {
    (I.st.mortars = I.st.mortars || []).push({ m: new MortarSentry(I.G, at.clone()), at: at.clone(), t: 20 * I.P.up('2', 'time') + (I.P.stat('SentryTime') || 0), next: 0.8, z: 1 }); I.P.play('S_Stomp', 0.8, 1.2); I.P.toast(`Mortar sentry: ${Math.round(20 * I.P.up('2', 'time'))} seconds`, '#ffcd5a');
  },
  tickMortars(I, dt) {
    const L = I.st.mortars; if (!L || !L.length) return; const G = I.G, P = I.P;
    for (const Q of L) {
      Q.t -= dt; Q.next -= dt;
      if (P.alt('shockS')) FX.sentry.coil(I, { T: { pos: Q.at }, get z() { return Q.z; }, set z(v) { Q.z = v; } }, dt);
      if ((Q.look = (Q.look || 0) - dt) <= 0) { Q.look = 0.15; let best = null, bs = 0; for (const E of I.near(Q.at, 1600 * P.up('2', 'range'))) { if (E.pos.distanceTo(Q.at) < 200) continue; const n = I.near(E.pos, 250).length; if (n > bs) { bs = n; best = E; } } Q.best = best; }
      const best = Q.best && !Q.best.dead ? Q.best : null, to = best ? I.floor(best.pos.clone()) : null; Q.m.update(dt, to, 1);
      if (Q.next <= 0 && best) { Q.next = 1.2 / P.up('2', 'rate'); Q.m.group.updateMatrixWorld(true); const from = Q.m.muzzle(), up = from.clone().sub(Q.m.tube.getWorldPosition(V3(0, 0, 0))).normalize(); Q.m.fire();
        I.lob(from, to, 1.0, { mesh: M.shell(), r: 12, onEnd: (p) => { I.blast(p, 200, P.spellPower() * 1.5, [1, 0.6, 0.25]); G.fx.explosion(p, 200, [1, 0.6, 0.25]); G.audio.playAt('S_Explosion', p, 0.5, 1.2); } });
        G.fx.flash(from.clone().addScaledVector(up, 14), [1, 0.72, 0.3], 95, 0.09, true); for (let k = 0; k < 3; k++) G.fx.puff(from.clone().addScaledVector(up, 10 + k * 22), [0.62, 0.6, 0.56], 46 + k * 16, 0.6 + k * 0.12, up.clone().multiplyScalar(170 - k * 30)); G.fx.dust(Q.at.clone().add(V3(0, 6, 0)), [0.5, 0.42, 0.3], 70); G.audio.playAt('S_Launcher', from, 0.6, 0.8); }
      if (Q.t <= 0) { Q.m.gone(); if (P.alt('salvage')) FX.sentry.boom(I, Q.at.clone().add(V3(0, 50, 0))); else G.fx.puff(Q.at.clone().add(V3(0, 50, 0)), [0.6, 0.58, 0.55], 90, 0.6, V3(0, 60, 0)); }
    }
    I.st.mortars = L.filter((Q) => Q.t > 0);
  },
  room(I) { for (const q of I.st.sentries || []) { q.quiet = true; FX.sentry.gone(I, q); } I.st.sentries = []; for (const Q of I.st.mortars || []) Q.m.gone(); I.st.mortars = []; },
};
const elCol = (el) => hexRGB(parseInt(GUN_ELEM[el].hex.slice(1), 16));
FX.imbue = {
  go(I) {
    // (NOTES 437, 440) for 10 seconds: a random element on whatever gun you hold (one it has not got already, if there is one), or what the version you picked does instead
    const P = I.P, S = P.slot; if (!S || S.def < 0) return 'NO GUN'; const v = P.vari('3'), T = IMBUE.T * P.up('3', 'time') + (P.alt('lasting') ? IMBUE.more : 0), k = Math.max(0.5, 1 + P.spellBonus() + (P.stat('ImbueBonus') || 0)) * P.up('3', 'power');
    let el = null; if (!v) { if (P.imbue) { P.imbue = null; P.recompute(); } const free = ELEMENTS.filter((e) => !(P.modEl && P.modEl[e])), L = free.length ? free : ELEMENTS; el = L[Math.floor(Math.random() * L.length)]; }
    P.imbue = { el, k }; P.recompute(); I.buff('imbue', T); const E = el && GUN_ELEM[el], c = E ? elCol(el) : v === 'boomI' ? [1, 0.62, 0.3] : [0.75, 0.9, 1];
    I.G.banner(E ? `IMBUED: ${E.name.toUpperCase()}` : v === 'boomI' ? 'BLASTING ROUNDS' : 'NEEDLE ROUNDS', c, 1.6); P.play('S_Energy', 0.9, 0.8); if (el) P.play({ fire: 'S_Flame', ice: 'S_Frost', blood: 'S_Splat', shock: 'S_Zap' }[el], 0.5, 1.1);
  },
  tick(I) { const P = I.P; if (P.imbue && !I.on('imbue')) { P.imbue = null; P.recompute(); P.play('S_Energy', 0.35, 1.5); } },
  remove(I) { if (I.P.imbue) { I.P.imbue = null; I.P.recompute(); } },
};
FX.dualwield = {   // NOTES 157: your other gun comes out in the off hand for 15 seconds, on a button of its own (NOTES 483, player.js)
  go(I) { const P = I.P; if (P.offIdx() < 0) return 'NO SECOND GUN'; const T = (P.vari('4') === 'bottomless' ? 10 : 15) * P.up('4', 'time'); I.buff('dual', T); P.offCd = 0.1;
    const S = P.weapons[P.offIdx()]; if (I.G.vm.dualOn) I.G.vm.dualOn(S.def, S.tier || 0); I.G.banner('DUAL WIELD', [1, 0.8, 0.3], 1.2); I.G.tip('dualHands', 'Left click fires the gun in your left hand, right click the one in your right.'); P.play('S_Rack', 0.9, 0.9); P.play('S_PowerUp', 0.6, 1.1); },
  tick(I) { if (!I.on('dual') && I.st.dualWas) { I.st.dualWas = false; if (I.G.vm.dualOff) I.G.vm.dualOff(); I.P.play('S_Switch', 0.6, 0.9); } else if (I.on('dual')) { I.st.dualWas = true; const P = I.P, S = P.weapons[P.offIdx()]; if (S && I.G.vm.dualDef !== S.def && I.G.vm.dualOn) I.G.vm.dualOn(S.def, S.tier || 0); } },
  room(I) { I.st.dualWas = false; if (I.G.vm.dualOff) I.G.vm.dualOff(); },
};

// ---- the Mage's (NOTES 154). Damage is a share of spell power, like the Gunner's. Nothing here draws runes or circles
// of script: fire is a ball of flame, the bubble is a skin of light, the storm is a cloud, wild magic is bolts of colour.
const SP = (I) => I.P.spellPower();
const ARC = [0.72, 0.5, 1], ARCL = [0.9, 0.8, 1];
const ELEM = { fire: { c: [1, 0.5, 0.12], l: [1, 0.85, 0.45] }, ice: { c: [0.55, 0.88, 1], l: [0.9, 0.98, 1] }, shock: { c: [0.6, 0.7, 1], l: [0.95, 0.95, 1] }, blood: { c: [0.85, 0.08, 0.15], l: [1, 0.55, 0.55] } };
M.mfire = () => { const g = grp(); mk(g, 2, 0, 0, 0, 26, 26, 26, [1, 0.85, 0.45], 3.2); mk(g, 2, 0, 0, 0, 46, 46, 46, addMat([1, 0.5, 0.12], 0.55)); mk(g, 2, 0, 0, 0, 72, 72, 72, addMat([1, 0.32, 0.06], 0.2));
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(geoOf('mfwisp', () => new THREE.TorusGeometry(30, 3.2, 5, 18, Math.PI * 0.9)), addMat([1, 0.6, 0.2], 0.7)); t.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); g.add(t); } g.userData.spin = true; return g; };
M.missile = (el) => { const E = ELEM[el], g = grp(); mk(g, 2, 0, 0, 0, 13, 13, 22, E.l, 3); mk(g, 2, 0, 0, 4, 26, 26, 46, addMat(E.c, 0.5)); if (el === 'ice') for (let i = 0; i < 4; i++) mk(g, 3, 0, 0, 0, 5, 16, 5, [0.85, 0.97, 1], 1.6, Math.PI / 2, 0, i * Math.PI / 2).position.set(Math.cos(i * 1.57) * 8, Math.sin(i * 1.57) * 8, 4);
  if (el === 'blood') mk(g, 3, 0, 0, -10, 9, 16, 9, [0.6, 0.02, 0.06], 1.2, -Math.PI / 2); return g; };
M.bubble = () => { const g = grp(); const inner = new THREE.Mesh(geoOf('bub', () => new THREE.SphereGeometry(1, 32, 20)), addMat([0.6, 0.42, 1], 0.1)); inner.scale.setScalar(110); g.add(inner);
  const skin = new THREE.Mesh(geoOf('bubw', () => new THREE.IcosahedronGeometry(1, 3)), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.65, 1), wireframe: true, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })); skin.scale.setScalar(112); g.add(skin);
  const bands = [];
  g.userData = { inner, skin, bands }; return g; };
M.storm = () => { const g = grp(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, d = rnd(80, 210); mk(g, 2, Math.cos(a) * d, rnd(-20, 30), Math.sin(a) * d, rnd(150, 230), rnd(70, 110), rnd(150, 220), i % 3 ? [0.22, 0.23, 0.3] : [0.3, 0.31, 0.4], 0.05); }
  mk(g, 2, 0, -24, 0, 380, 80, 380, [0.17, 0.18, 0.24], 0.05); const glow = mk(g, 2, 0, -40, 0, 300, 50, 300, addMat([0.6, 0.75, 1], 0)); g.userData.glow = glow; return g; };

// the burst every Mage fireball ends in, with the alterations: Living Flame (burning ground), Cinders (five that bounce once)
const fireBurst = (I, at, r, dmg) => {
  const G = I.G, P = I.P; r *= (1 + P.stat('FbSize')) * P.up('1', 'size'); dmg *= P.up('1', 'dmg');   // (NOTES 217) spell mods: a wider blast, a longer burn, a hotter one
  I.blast(at, r, dmg, FIRE); G.fx.fireBurst(at, r); for (const E of I.near(at, r)) I.burn(E, SP(I) * 0.6 * P.up('1', 'burn') * (1 + P.stat('FbBurnPower')), 3 * (1 + P.stat('FbBurnTime'))); G.fx.decal('FX_Scorch', I.floor(at).add(V3(0, 2, 0)), UP, r * 0.9, [1, 1, 1, 0.7], 10);
  G.audio.playAt('S_Explosion', at, 0.6, 1.25); G.audio.playAt('S_Flame', at, 0.8, 0.9); if (at.distanceTo(P.pos) < 900) P.addShake(0.2);
  if (P.alt('pyre')) I.fire(I.floor(at.clone().add(V3(0, 40, 0))), r * 0.8, 4, SP(I) * 0.3);
  if (P.alt('cinders')) for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + rnd(-0.3, 0.3), to = I.floor(at.clone().add(V3(Math.cos(a) * rnd(160, 260), 60, Math.sin(a) * rnd(160, 260)))); let bounced = false;
    const fly = (from, dest, T) => I.lob(from, dest, T, { mesh: M.wisp(), r: 10, gravity: 1, onEnd: (p) => { if (!bounced) { bounced = true; G.fx.sparks(p, UP, [1, 0.7, 0.3], 5); const a2 = a + rnd(-0.6, 0.6); fly(p.clone().add(V3(0, 6, 0)), I.floor(p.clone().add(V3(Math.cos(a2) * 120, 60, Math.sin(a2) * 120))), 0.35); return; }
      I.blast(p, 110, SP(I) * 0.5, FIRE); G.fx.fireBurst(p, 110); } });
    fly(at.clone().add(V3(0, 20, 0)), to, 0.5); }
};
FX.m_fireball = { go(I) {
  const G = I.G, P = I.P, v = P.vari('1');
  const throwBall = (delay, yaw, size, dmg, r) => I.after(delay, () => {   // it leaves the hand as the arm comes through
    const from = I.hand(), to = I.aimAt(3200), d = to.clone().sub(from).normalize().applyAxisAngle(UP, yaw), m = M.mfire(); m.scale.setScalar(size);
    I.shoot({ pos: from, vel: d.multiplyScalar(2400), mesh: m, grow: 0.35, r: 24 * size, life: 2.2, gravity: 0.08, face: true, spin: 9, onHit: () => {},
      trail: [0.014, (Q) => { I.flame(Q.pos.clone().add(V3(rnd(-10, 10), rnd(-10, 10), rnd(-10, 10))), 1.3 * size, 0.25); if (Math.random() < 0.3) G.fx.add({ pos: Q.pos.clone(), vel: V3(rnd(-20, 20), rnd(20, 60), rnd(-20, 20)), life: 0.7, size0: 30 * size, size1: 80 * size, rot: rnd(0, 360), c0: [0.25, 0.2, 0.18, 0.45], c1: [0.2, 0.18, 0.16, 0], tex: 'FX_Smoke' }); }],
      onEnd: (at) => fireBurst(I, at, r, dmg) });
    P.play('S_Flame', 0.6, 1.4 + (size < 1 ? 0.3 : 0)); G.audio.playAt('S_Launcher', from, 0.3, 1.6);
  });
  if (v === 'volley') { for (let k = 0; k < 3; k++) throwBall(0.1 + k * 0.1, (k - 1) * 0.09, 0.6, SP(I) * 1.8, 190); return; }
  if (v === 'comet') { I.after(0.4, () => FX.m_fireball.comet(I)); return; }
  throwBall(0.16, 0, 1, SP(I) * 4.2, 320);   // (NOTES 215) was 2.5 over 260: too weak
},
  // Rolling Comet: a ball of fire as tall as a gnome rolls along the ground where you aim, setting fire to its path
  comet(I) {
    const G = I.G, P = I.P, f = flat(I.aimDir()), from = I.floor(P.pos.clone().addScaledVector(f, 90)).add(V3(0, 55, 0)), m = M.mfire(); m.scale.setScalar(2.2); let trailT = 0;
    I.shoot({ pos: from, vel: f.clone().multiplyScalar(760), mesh: m, r: 60, life: 2.6, face: false, spinY: 0, pierce: 99,
      onTick: (Q, dt) => { const gy = G.fx.groundY(Q.pos.clone().add(V3(0, 80, 0)), 400); if (gy > -1e8) Q.pos.y += (gy + 58 - Q.pos.y) * Math.min(1, dt * 10); Q.mesh.rotation.x -= dt * 9;
        trailT -= dt; if (trailT <= 0) { trailT = 0.22; I.fire(I.floor(Q.pos.clone()), 90, 2.5, SP(I) * 0.25); } for (let k = 0; k < 2; k++) I.flame(Q.pos.clone().add(V3(rnd(-40, 40), rnd(-30, 40), rnd(-40, 40))), 1.8, 0.4); },
      onHit: (E, at) => { I.hurt(E, SP(I) * 1.2 * P.up('1', 'dmg'), at, f, FIRE); I.burn(E, SP(I) * 0.4 * P.up('1', 'burn'), 3); I.knock(E, f.clone().multiplyScalar(300).add(V3(0, 260, 0))); G.fx.fireBurst(at, 80); return true; },
      onEnd: (at) => fireBurst(I, at, 520, SP(I) * 4.2) });
    P.play('S_Flame', 0.9, 0.7); G.audio.playAt('S_Launcher', from, 0.5, 0.8);
  },
};
FX.bubble = {
  go(I) { const G = I.G, P = I.P, v = P.vari('2');
    if (v === 'sanct') return FX.bubble.sanct(I);
    I.buff('bubble', 3 * P.up('2', 'time') * (1 + P.stat('BubDur'))); FX.bubble.clear(I); const m = M.bubble(); if (v === 'mirror') { m.userData.inner.material = addMat([0.85, 0.9, 1], 0.12); m.userData.skin.material.color.setRGB(1, 1, 1); }
    m.position.copy(P.pos); G.scene.add(m); I.st.bub = { m, t: 0, hitT: new Map(), mirror: v === 'mirror' };
    G.fx.flash(P.pos.clone(), v === 'mirror' ? [0.9, 0.95, 1] : ARC, 220, 0.25, true); P.play('S_Shield', 0.9, v === 'mirror' ? 1.2 : 0.8); P.play('S_Energy', 0.6, 1.3); I.G.banner(v === 'mirror' ? 'MIRROR SKIN' : 'ARCANE BUBBLE', ARC, 1); },
  tick(I, n, dt) {
    FX.bubble.tickSanct(I, dt);
    const B = I.st.bub; if (!B) return; const G = I.G, P = I.P, left = I.on('bubble');
    B.t += dt; const grow = Math.min(1, B.t / 0.18), out = left > 0 ? 0 : 1; const sc = grow * (1 + 0.03 * Math.sin(B.t * 9)) * (out ? 1.25 : 1);
    const bs = 1 + P.stat('BubSize'); B.m.position.copy(P.pos).add(V3(0, -10, 0)); B.m.scale.setScalar(Math.max(0.01, sc * bs)); const U = B.m.userData; U.skin.rotation.y += dt * 0.6; U.skin.rotation.x += dt * 0.25;
    U.skin.material.opacity = Math.max(0.16 + (left > 0 && left < 0.6 ? 0.2 * Math.abs(Math.sin(B.t * 20)) : 0), U.skin.material.opacity - dt * 2);   // it flickers just before it goes; a blow lights it
    if (!left) { FX.bubble.pop(I); return; }
    if (Math.random() < dt * 14) { const v = V3(rnd(-1, 1), rnd(-0.6, 1), rnd(-1, 1)).normalize(); G.fx.add({ pos: P.pos.clone().addScaledVector(v, 105), vel: v.multiplyScalar(-30), life: 0.6, size0: 16, size1: 4, c0: B.mirror ? [1, 1, 1, 0.9] : [0.9, 0.8, 1, 0.9], c1: [0.7, 0.5, 1, 0], tex: 'FX_Glow', kind: 'add', glow: 1.5 }); }
    for (const E of I.near(P.pos, 118 * bs)) { if (G.time < (B.hitT.get(E) || 0)) continue; B.hitT.set(E, G.time + 0.3); const u = flat(E.pos.clone().sub(P.pos)), at = P.pos.clone().addScaledVector(u, 100 * bs).add(V3(0, 10, 0));
      I.hurt(E, SP(I) * 0.5 * P.up('2', 'sting'), at, u, ARC); I.knock(E, u.clone().multiplyScalar(650 * (1 + P.stat('BubKnock'))).add(V3(0, 180, 0)));
      G.fx.sparks(at, u, ARCL, 8); G.fx.add({ pos: at, life: 0.25, size0: 50, size1: 120, c0: [0.85, 0.7, 1, 0.9], c1: [0.6, 0.4, 1, 0], tex: 'FX_Ring', kind: 'add', glow: 2 }); G.audio.playAt('S_Zap', at, 0.35, 1.5); }
  },
  pop(I) { const B = I.st.bub; if (!B) return; const G = I.G, P = I.P; G.scene.remove(B.m); I.st.bub = null; G.fx.flash(P.pos.clone(), ARC, 200, 0.2, false);
    for (let i = 0; i < 18; i++) { const v = V3(rnd(-1, 1), rnd(-0.4, 1), rnd(-1, 1)).normalize(); G.fx.add({ pos: P.pos.clone().addScaledVector(v, 100), vel: v.multiplyScalar(rnd(120, 260)), drag: 2, life: 0.45, size0: 22, size1: 6, c0: [0.9, 0.8, 1, 1], c1: [0.6, 0.4, 1, 0], tex: 'FX_Glow', kind: 'add', glow: 1.6 }); }
    P.play('S_ShieldBreak', 0.5, 1.4);
    if (P.alt('burst')) FX.bubble.burst(I, P.pos.clone()); },
  // Breaking Point: the skin goes out in a hard ring when the bubble ends
  burst(I, at) { const G = I.G, r = 380; I.ringWarp(at.clone().add(V3(0, 40, 0)), r); for (const E of I.near(at, r)) { const u = flat(E.pos.clone().sub(at)); I.hurt(E, SP(I) * 1.5, E.pos.clone(), u, ARC); I.knock(E, u.multiplyScalar(900).add(V3(0, 260, 0))); }
    G.fx.flash(at.clone(), ARC, 320, 0.2, true); G.audio.playAt('S_Explosion', at, 0.5, 1.6); I.P.addShake(0.3); },
  // Sanctuary: a wide dome set down on the ground; inside it you can't be hurt and enemies wade at half speed
  sanct(I) {
    const G = I.G, P = I.P, at = I.feet(), R = 260, m = M.bubble(); m.userData.inner.scale.setScalar(R); m.userData.skin.scale.setScalar(R + 2); m.position.copy(at); G.scene.add(m);
    FX.bubble.clearSanct(I); const Ts = 5 * P.up('2', 'time'); I.st.sanct = { m, at, R, t: 0, T: Ts };
    G.fx.decal('FX_Disc', at.clone().add(V3(0, 2, 0)), UP, R * 2, [0.6, 0.45, 1, 0.25], Ts, true);
    G.fx.flash(at.clone().add(V3(0, 60, 0)), ARC, 300, 0.25, true); P.play('S_Shield', 0.9, 0.6); P.play('S_Stomp', 0.6, 1.2); G.banner('SANCTUARY', ARC, 1);
  },
  tickSanct(I, dt) {
    const Z = I.st.sanct; if (!Z) return; const G = I.G; Z.t += dt; const k = Math.min(1, Z.t / 0.25) * (Z.t > Z.T - 0.3 ? Math.max(0, (Z.T - Z.t) / 0.3) : 1);
    Z.m.scale.set(k, k * 0.82, k); Z.m.userData.skin.rotation.y += dt * 0.3;
    if (Math.random() < dt * 20) { const a = rnd(0, TAU), d = rnd(0, Z.R); G.fx.add({ pos: Z.at.clone().add(V3(Math.cos(a) * d, 5, Math.sin(a) * d)), vel: V3(0, rnd(50, 110), 0), life: 0.9, size0: 10, size1: 3, c0: [0.9, 0.8, 1, 0.8], c1: [0.6, 0.4, 1, 0], tex: 'FX_Glow', kind: 'add', glow: 1.3 }); }
    if (G.time > (Z.slowT || 0)) { Z.slowT = G.time + 0.25; for (const E of I.near(Z.at, Z.R)) I.chill(E, 0.5, 0.4); }
    if (Z.t >= Z.T) FX.bubble.clearSanct(I);
  },
  inSanct(I) { const Z = I.st.sanct; if (!Z) return false; const p = I.P.pos; return Math.hypot(p.x - Z.at.x, p.z - Z.at.z) < Z.R && p.y - Z.at.y < Z.R; },
  clearSanct(I) { if (I.st.sanct) { I.G.scene.remove(I.st.sanct.m); I.st.sanct = null; } },
  clear(I) { if (I.st.bub) { I.G.scene.remove(I.st.bub.m); I.st.bub = null; } },
  room(I) { FX.bubble.clear(I); FX.bubble.clearSanct(I); },
};
// a lightning strike on one enemy, with the stun every third and the alterations (Forked Strikes, Thunderclap)
const stormHit = (I, E, top, dmg, fork = true) => {
  const G = I.G, P = I.P; E.stormLast = G.time; const hit = E.pos.clone().add(V3(0, (E.half || 40) * 0.6, 0)); FX.storm.bolt(I, top, hit);
  I.hurt(E, dmg, hit, V3(0, -1, 0), ZAP); I.shock(E); E.stormN = (E.stormN || 0) + 1;
  if (E.stormN >= 3 && !E.dead) { E.stormN = 0; I.stun(E, 2); G.hud.floater(hit.clone().add(V3(0, 40, 0)), 'STUNNED', ARCL, 0.9); G.fx.partHit('shock', hit);
    if (P.alt('clap')) { const at = I.floor(E.pos.clone()); G.fx.shockStrike(at, 240, ZAP); G.fx.ring(at.clone().add(V3(0, 10, 0)), 240, ZAP, 0.3); G.audio.playAt('S_Slam', at, 0.6, 1.3);
      for (const O of I.near(at, 240, E)) { const u = flat(O.pos.clone().sub(at)); I.hurt(O, SP(I) * 0.6, O.pos.clone(), u, ZAP); I.knock(O, u.multiplyScalar(700).add(V3(0, 260, 0))); } } }
  if (!E.dead && Math.random() < P.stat('StormStun')) { I.stun(E, 1.2); G.hud.floater(hit.clone().add(V3(0, 40, 0)), 'STUNNED', ARCL, 0.9); }   // (NOTES 217) Storm: Stunning
  if (fork) { let jumps = (P.alt('chainS') ? 1 : 0) + P.statRoll('StormBounce'), from = E, fromAt = hit; const seen = new Set([E]);   // Storm: Forking adds jumps to the one Chain Storm gives
    for (let j = 0; j < jumps; j++) { const nx = I.nearest(from.pos, 420, seen); if (!nx) break; seen.add(nx); const a = fromAt, d = dmg * 0.6; I.after(0.05 * (j + 1), () => { if (I.ok(nx)) { G.fx.arc(a, nx.pos.clone().add(V3(0, 30, 0)), ZAP); stormHit(I, nx, a, d, false); } }); from = nx; fromAt = nx.pos.clone().add(V3(0, 30, 0)); } }
};
FX.storm = {
  go(I) {
    const G = I.G, P = I.P, v = P.vari('3');
    if (v === 'ball') return FX.storm.ball(I);
    const field = v === 'field', at = field ? I.feet() : I.floor(I.aimAt(2200)), R = (field ? 320 : 460) * P.up('3', 'size'), m = M.storm(); if (field) m.scale.setScalar(0.7); m.position.copy(at).add(V3(0, field ? 380 : 560, 0)); m.scale.setScalar(0.01); G.scene.add(m);
    const S = { at, R, m, t: 0, T: 5.5, next: 0.5, dry: 0, field, every: (field ? 0.16 : 0.24) / P.up('3', 'rate'), hi: field ? 380 : 520, sc: (field ? 0.75 : 1.15) * P.up('3', 'size') }; (I.st.storms = I.st.storms || []).push(S);
    if (!field) G.fx.decal('FX_Disc', at.clone().add(V3(0, 2, 0)), UP, R * 2, [0.05, 0.05, 0.1, 0.35], 6, true);   // the storm's shadow
    P.play('S_Wings', 0.5, 0.6); G.audio.playAt('S_Phase', at, 0.4, 0.8);
  },
  tick(I, n, dt) {
    FX.storm.tickBalls(I, dt);
    const L = I.st.storms; if (!L || !L.length) return; const G = I.G;
    for (const S of L) {
      S.t += dt; const k = Math.min(1, S.t / 0.6) * (S.t > S.T - 0.6 ? Math.max(0, (S.T - S.t) / 0.6) : 1);
      if (S.field) { S.at.copy(I.feet()); S.m.position.copy(S.at).add(V3(0, S.hi, 0)); }
      S.m.scale.set(k * S.sc, k * S.sc * 0.87, k * S.sc); S.m.rotation.y += dt * 0.25; const gl = S.m.userData.glow; gl.material.opacity = Math.max(0, gl.material.opacity - dt * 4);
      // rain under the cloud
      if (k > 0.3) for (let j = 0; j < 3; j++) { const p = S.at.clone().add(V3(rnd(-S.R, S.R) * 0.8, S.hi - 40, rnd(-S.R, S.R) * 0.8)); G.fx.add({ mode: 'streak', axis: V3(0.05, -1, 0), pos: p, vel: V3(30, -1400, 0), life: S.hi / 1450, size0: 6, size1: 6, stretch: 7, c0: [0.7, 0.8, 1, 0.45], c1: [0.7, 0.8, 1, 0], tex: 'FX_Drop' }); }
      if (S.t < 0.5 || S.t > S.T - 0.4) continue;
      S.next -= dt; if (S.next > 0) continue; S.next = S.every;
      const E = I.near(S.at.clone().add(V3(0, 40, 0)), S.R).sort((a, b) => (a.stormLast || 0) - (b.stormLast || 0))[0];
      const top = S.at.clone().add(V3(rnd(-120, 120), S.hi - 20, rnd(-120, 120)));
      if (E) stormHit(I, E, top, SP(I) * 0.9 * I.P.up('3', 'dmg'));
      else if ((S.dry += 1) % 2 === 0) FX.storm.bolt(I, top, I.floor(S.at.clone().add(V3(rnd(-S.R, S.R) * 0.7, 0, rnd(-S.R, S.R) * 0.7))));
    }
    I.st.storms = L.filter((S) => { if (S.t < S.T) return true; G.scene.remove(S.m); return false; });
  },
  bolt(I, a, b) { const G = I.G; G.fx.arc(a, b, ZAP); G.fx.arc(a, b, [1, 1, 1]); G.fx.flash(b.clone(), ZAP, 200, 0.12, true); G.fx.add({ pos: b.clone(), life: 0.3, size0: 60, size1: 160, c0: [0.8, 0.9, 1, 0.9], c1: [0.5, 0.6, 1, 0], tex: 'FX_Spark', kind: 'add', glow: 2 });
    for (const S of I.st.storms || []) if (S.m.userData.glow) S.m.userData.glow.material.opacity = 0.45; G.audio.playAt('S_Zap', b, 0.55, 0.7 + Math.random() * 0.3); },
  // Ball Lightning: a crackling ball rolls toward where you aim and keeps following your aim for 6 seconds
  ball(I) {
    const G = I.G, P = I.P, f = flat(I.aimDir()), at = I.floor(P.pos.clone().addScaledVector(f, 120)).add(V3(0, 60, 0)), g = grp();
    mk(g, 2, 0, 0, 0, 40, 40, 40, [0.85, 0.92, 1], 3); mk(g, 2, 0, 0, 0, 80, 80, 80, addMat(ZAP, 0.35)); mk(g, 2, 0, 0, 0, 130, 130, 130, addMat([0.5, 0.6, 1], 0.12)); g.position.copy(at); G.scene.add(g);
    (I.st.balls = I.st.balls || []).push({ g, pos: at.clone(), t: 0, T: 6, next: 0.3 }); P.play('S_Zap', 0.8, 0.6); G.audio.playAt('S_Energy', at, 0.6, 0.7);
  },
  tickBalls(I, dt) {
    const L = I.st.balls; if (!L || !L.length) return; const G = I.G;
    for (const B of L) {
      B.t += dt; const goal = I.floor(I.aimAt(2400)).add(V3(0, 60, 0)), v = goal.sub(B.pos); v.y = 0; const d = v.length(); if (d > 20) B.pos.addScaledVector(v.normalize(), Math.min(d, 520 * dt));
      const gy = G.fx.groundY(B.pos.clone().add(V3(0, 80, 0)), 400); if (gy > -1e8) B.pos.y += (gy + 60 - B.pos.y) * Math.min(1, dt * 8);
      const k = Math.min(1, B.t / 0.3) * (B.t > B.T - 0.3 ? Math.max(0, (B.T - B.t) / 0.3) : 1); B.g.position.copy(B.pos); B.g.scale.setScalar(k * (1 + 0.08 * Math.sin(B.t * 30))); B.g.rotation.y += dt * 4;
      if (Math.random() < dt * 25) { const u = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); G.fx.arc(B.pos.clone().addScaledVector(u, 20), B.pos.clone().addScaledVector(u, rnd(70, 110)), ZAP); }
      B.next -= dt; if (B.next <= 0 && B.t > 0.2 && B.t < B.T - 0.2) { B.next = 0.3 / I.P.up('3', 'rate'); const near = I.near(B.pos, 320 * I.P.up('3', 'size')).sort((a, b) => (a.stormLast || 0) - (b.stormLast || 0)).slice(0, 2); for (const E of near) stormHit(I, E, B.pos.clone(), SP(I) * 0.7 * I.P.up('3', 'dmg')); }
    }
    I.st.balls = L.filter((B) => { if (B.t < B.T) return true; G.scene.remove(B.g); G.fx.flash(B.pos.clone(), ZAP, 200, 0.15, true); return false; });
  },
  room(I) { for (const S of I.st.storms || []) I.G.scene.remove(S.m); I.st.storms = []; for (const B of I.st.balls || []) I.G.scene.remove(B.g); I.st.balls = []; },
};
FX.wildmagic = {
  go(I) { const G = I.G, P = I.P, v = P.vari('4'), els = ['fire', 'ice', 'shock', 'blood']; I.buff('wild', 6 * P.up('4', 'time') * (1 + P.stat('WildDur'))); I.st.wild = { next: 0.35, hand: 0, v, el: v === 'focus' ? els[Math.floor(Math.random() * 4)] : null, cyc: 0, beamT: 0 }; I.lift = { y: P.pos.y + (P.alt('high') ? 300 : 150) }; P.launchedT = 0.12;
    G.banner(v === 'focus' ? `WILD MAGIC: ${I.st.wild.el.toUpperCase()}` : v === 'prism' ? 'PRISM BEAMS' : 'WILD MAGIC', [1, 0.5, 0.85], 1.4); P.play('S_PowerUp', 0.9, 0.9); P.play('S_Wings', 0.7, 0.8); P.fovKick += 6;
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; G.fx.add({ pos: I.feet().add(V3(Math.cos(a) * 40, 6, Math.sin(a) * 40)), vel: V3(Math.cos(a) * 260, 60, Math.sin(a) * 260), drag: 3, life: 0.6, size0: 40, size1: 90, rot: rnd(0, 360), c0: [0.7, 0.66, 0.6, 0.6], c1: [0.6, 0.55, 0.5, 0], tex: 'FX_Puff' }); } },
  tick(I, n, dt) {
    const W = I.st.wild; if (!W) return; const G = I.G, P = I.P;
    if (!I.on('wild') || P.dead) { FX.wildmagic.end(I); return; }
    if (W.v === 'prism') { FX.wildmagic.prism(I, dt); return; }
    if (Math.random() < dt * 30) { const s = Math.random() < 0.5 ? -1 : 1, el = W.el || ['fire', 'ice', 'shock', 'blood'][Math.floor(Math.random() * 4)]; G.fx.add({ pos: FX.wildmagic.palm(I, s), vel: V3(rnd(-30, 30), rnd(10, 60), rnd(-30, 30)), life: 0.3, size0: 14, size1: 3, c0: [...ELEM[el].l, 1], c1: [...ELEM[el].c, 0], tex: 'FX_Glow', kind: 'add', glow: 1.6 }); }
    W.next -= dt; if (W.next > 0) return; W.next = 0.11; W.hand = W.hand ? 0 : 1;
    const s = W.hand ? 1 : -1, from = FX.wildmagic.palm(I, s), el = W.el || ['fire', 'ice', 'shock', 'blood'][Math.floor(Math.random() * 4)], E0 = ELEM[el];
    const T = I.aimTarget(2600, 0.35) || I.inView(2200, 0.7)[Math.floor(Math.random() * 3)] || null;
    const aim = T ? T.pos.clone().add(V3(0, (T.half || 40) * 0.5, 0)) : I.aimAt(2600);
    const d = aim.clone().sub(from).normalize().applyAxisAngle(UP, s * rnd(0.1, 0.3)).add(V3(0, rnd(0.05, 0.2), 0)).normalize();
    I.shoot({ pos: from, vel: d.multiplyScalar(1700), mesh: M.missile(el), r: 16, life: 2.2, homing: 6, target: T, seek: 900, face: true,
      trail: [0.02, (Q) => Q.age > 0.08 && G.fx.add({ pos: Q.pos.clone(), vel: V3(rnd(-20, 20), rnd(-20, 20), rnd(-20, 20)), life: 0.28, size0: 22, size1: 6, c0: [...E0.l, 0.9], c1: [...E0.c, 0], tex: el === 'fire' ? 'FX_Flame' : el === 'ice' ? 'FX_Snow' : 'FX_Glow', kind: 'add', glow: 1.3 })],
      onHit: (E, at) => FX.wildmagic.hit(I, E, at, el),
      onEnd: (at, Q, why) => { if (why !== 'hit') { G.fx.flash(at, E0.c, 90, 0.1, false); G.fx.sparks(at, UP, E0.l, 5); } if (P.alt('high')) { I.blast(at, 90, SP(I) * 0.3, E0.c); G.fx.add({ pos: at.clone(), life: 0.25, size0: 40, size1: 180, c0: [...E0.l, 0.9], c1: [...E0.c, 0], tex: 'FX_Ring', kind: 'add', glow: 1.6 }); } } });
    P.play(el === 'fire' ? 'S_Flame' : el === 'ice' ? 'S_Frost' : el === 'shock' ? 'S_Zap' : 'S_Splat', 0.3, 1.3 + Math.random() * 0.3);
    if (G.vm && G.vm.wildPush) G.vm.wildPush(s, E0.c);
  },
  hit(I, E, at, el, k = 1) {
    const G = I.G, W = I.st.wild, dmg = SP(I) * 0.6 * k * I.P.up('4', 'dmg') * (W && W.el ? 1.4 : 1) * (1 + I.P.stat('WildPower')), E0 = ELEM[el]; I.hurt(E, dmg, at, null, E0.c); if (k < 1 && Math.random() > 0.3) return;   // a beam's touch: the element's effect now and then
    if (el === 'fire') { I.burn(E, SP(I) * 0.25, 2.5); G.fx.fireBurst(at, 90); }
    else if (el === 'ice') { I.chill(E, 0.5, 2.5); G.fx.frostBurst(at, 90); if (Math.random() < 0.15) I.freeze(E, 1); }
    else if (el === 'shock') { I.shock(E); const nx = I.nearest(E.pos, 450, new Set([E])); if (nx) I.zapTo(at, nx, dmg * 0.5); G.fx.partHit('shock', at); }
    else { I.bleed(E, dmg * 0.8); G.fx.bloodBurst(at, 70); }
  },
  // Prism Beams: a beam from each hand to where you aim, changing element every half second
  prism(I, dt) {
    const G = I.G, P = I.P, W = I.st.wild, els = ['fire', 'ice', 'shock', 'blood'];
    W.cyc += dt; const el = els[Math.floor(W.cyc / 0.5) % 4], E0 = ELEM[el], aim = I.aimAt(2400);
    for (const s of [-1, 1]) { const from = FX.wildmagic.palm(I, s), d = aim.clone().sub(from), L = d.length(); d.normalize(); const hit = I.rayFirst(from, d, L + 40), end = hit && hit.at ? hit.at : aim;
      G.fx.beam(from, end, E0.c, 16, 0.05, false); G.fx.beam(from, end, E0.l, 6, 0.05, true); if (Math.random() < dt * 20) G.fx.sparks(end, d.clone().negate(), E0.l, 2);
      if (G.vm && G.vm.wildPush) G.vm.wildPush(s, E0.c); }
    W.beamT -= dt; if (W.beamT > 0) return; W.beamT = 0.1;
    const e = P.eye(), d = I.aimDir(), seen = new Set();
    for (const E of I.near(aim, 120)) { if (seen.has(E)) continue; seen.add(E); FX.wildmagic.hit(I, E, E.pos.clone().add(V3(0, 30, 0)), el, 0.55); }
    const R = I.rayFirst(e, d, 2400); if (R && R.E && !seen.has(R.E)) FX.wildmagic.hit(I, R.E, R.at, el, 0.55);
    if (Math.random() < 0.3) P.play(el === 'fire' ? 'S_Flame' : el === 'ice' ? 'S_Frost' : el === 'shock' ? 'S_Zap' : 'S_Splat', 0.2, 1.2);
  },
  palm(I, s) { const vm = I.G.vm, h = vm && vm.castPoint ? vm.castPoint(s, 72) : null; if (h) return h; const e = I.P.eye(), d = I.aimDir(), r = V3(-d.z, 0, d.x).normalize(); return e.addScaledVector(d, 72).addScaledVector(r, s * 26).add(V3(0, -20, 0)); },
  end(I) { if (!I.st.wild) return; I.st.wild = null; I.lift = null; I.P.play('S_Land', 0.6, 0.8); if (I.G.vm && I.G.vm.wildEnd) I.G.vm.wildEnd(); },
  room(I) { FX.wildmagic.end(I); },
};

// ---- for everyone: legendary
FX.meteors = {
  go(I, n) { const s = I.st; s.mt = { t: 3, n: n > 1 ? 16 : 10, z: 0, aim: I.floor(I.aimAt(2200)) }; I.G.audio.playAt('S_Explosion', s.mt.aim, 0.3, 0.4); },
  tick(I, n, dt) { const s = I.st, G = I.G, Q = s.mt; if (!Q) return; Q.t -= dt; Q.z -= dt; if (Q.t <= 0 || Q.n <= 0) { if (Q.t <= -1) s.mt = null; if (Q.n <= 0) s.mt = null; return; } if (Q.z > 0) return; Q.z = 3 / (n > 1 ? 16 : 10); Q.n--;
    const R = hn(I), aim = I.floor(I.aimAt(2200)); Q.aim.lerp(aim, 0.5); const a = rnd(0, TAU), to = I.floor(Q.aim.clone().add(V3(Math.cos(a) * rnd(0, 460), 200, Math.sin(a) * rnd(0, 460)))), back = flat(I.aimDir()).multiplyScalar(-700), from = to.clone().add(back).add(V3(rnd(-200, 200), 1500, rnd(-200, 200))), r = n > 1 ? 280 : 240;
    G.fx.ground(to.clone().add(V3(0, 3, 0)), 'FX_Ring', r * 0.9, r, [1, 0.3, 0.15, 0.8], 0.5, { glow: 2 });
    const m = M.meteor(); if (n > 1) m.scale.setScalar(1.25);
    I.shoot({ pos: from, vel: to.clone().sub(from).normalize().multiplyScalar(2300), mesh: m, r: 30, life: 2, face: true, spin: 4, onHit: () => {},
      trail: [0.016, (P) => { I.flame(P.pos.clone().add(V3(rnd(-18, 18), rnd(-18, 18), rnd(-18, 18))), 1.8, 0.2); if (Math.random() < 0.3) G.fx.add({ pos: P.pos.clone(), life: 0.9, size0: 60, size1: 150, rot: rnd(0, 360), c0: [0.3, 0.25, 0.22, 0.6], c1: [0.2, 0.2, 0.2, 0], tex: 'FX_Smoke' }); }],
      onEnd: (at) => { I.blast(at, r, R * (n > 1 ? 1.7 : 1.5), [1, 0.5, 0.15]); G.fx.quake(at, r); if (n > 1) I.fire(I.floor(at.clone().add(V3(0, 40, 0))), 160, 2.5, R * 0.4); } }); },
  room(I) { I.st.mt = null; },
};
FX.dragon = {
  add(I) { if (I.st.dragon) return; const m = M.dragon(); I.root.add(m); I.st.dragon = { m, a: 0, br: 0, dir: V3(0, 0, -1), p: I.P.pos.clone().add(V3(0, 320, 0)) }; },
  go(I, n) { const D = I.st.dragon; if (!D || D.br > 0 || !I.fighting) return false; const T = I.nearest(I.P.pos, 1100); if (!T) return false; D.br = n > 1 ? 1.6 : 1; D.T = T; D.sw = 0; I.G.audio.playAt('S_Flame', D.p, 0.9, 0.7); },
  tick(I, n, dt) { const D = I.st.dragon; if (!D) return; const G = I.G, P = I.P, R = hn(I), ud = D.m.userData;
    D.a += dt * (D.br > 0 ? 0.3 : 1.2);
    const circ = P.pos.clone().add(V3(Math.cos(D.a) * 420, 300 + Math.sin(D.a * 2) * 25, Math.sin(D.a) * 420)); D.p.lerp(circ, Math.min(1, dt * 2.5));
    const fwd = V3(-Math.sin(D.a), 0, Math.cos(D.a)); let look = D.p.clone().add(fwd);
    if (D.br > 0) { D.br -= dt; D.sw += dt; const T = I.ok(D.T) ? D.T : I.nearest(P.pos, 1100); if (T) { const base = T.pos.clone().sub(D.p).normalize(), sweep = n > 1 ? Math.sin(D.sw * 3) * 0.45 : 0; D.dir = base.applyAxisAngle(UP, sweep); look = D.p.clone().add(D.dir); }
      const head = D.p.clone().addScaledVector(D.dir, 40);
      for (let i = 0; i < 4; i++) { const v = D.dir.clone().add(V3(rnd(-0.08, 0.08), rnd(-0.08, 0.08), rnd(-0.08, 0.08))).normalize().multiplyScalar(rnd(1100, 1500)); G.fx.add({ pos: head.clone(), vel: v, drag: 0.6, life: rnd(0.4, 0.55), size0: 30, size1: 120, rot: rnd(0, 360), rotVel: rnd(-90, 90), c0: [1, 0.85, 0.45, 1], c1: [1, 0.3, 0.05, 1], fadeOut: 0.5, tex: Math.random() < 0.5 ? 'FX_Flame' : 'FX_FlameUp', glow: 1.3 }); }
      D.z = (D.z || 0) - dt; if (D.z <= 0) { D.z = 0.1;
        for (const E of I.near(head, 700)) { const v = E.pos.clone().sub(head); if (v.normalize().dot(D.dir) < Math.cos(0.36)) continue; I.hurt(E, R * (n > 1 ? 0.15 : 0.12), E.pos, D.dir, FIRE, true); I.burn(E, R * 0.4, 3); }
        if (n > 1) { const hit = I.rayFirst(head, D.dir, 900); if (hit && Math.random() < 0.5) I.fire(I.floor(hit.at.clone().add(V3(0, 40, 0))), 110, 3, R * 0.4); } } }
    D.m.position.copy(D.p); D.m.lookAt(D.p.clone().sub(look.clone().sub(D.p)));
    ud.wings.forEach(([w, s]) => { w.rotation.z = s * Math.sin(G.time * 7) * 0.55; });
    ud.segs.forEach((sg, k) => { sg.position.set(Math.sin(G.time * 4 - k * 0.7) * 6 * k * 0.4, Math.sin(G.time * 3 - k) * 4, 26 + k * 30); });
    ud.head.position.set(0, 6, -6); },
  remove(I) { if (I.st.dragon) I.root.remove(I.st.dragon.m); I.st.dragon = null; },
};

// ---- gunslinger
FX.quickhands = { go(I, n) {
  const P = I.P; if (!P.reloading) return false; const v = P.vari('3');
  if (v === 'qhFast') I.buff('qhrate', 4); else P.reloadT = Math.min(P.reloadT, 0.06);   // (NOTES 302) Hair Trigger: no cut, then 40% faster
  if (n > 1) I.buff('quickhands', 4); if (P.cls.id === 'gunslinger' && P.up('3', 'rate') > 0) I.buff('qhup', 3);   // (NOTES 480)
  if (P.alt('qhStep')) { P.haste = Math.max(P.haste || 0, 0.2); P.hasteT = Math.max(P.hasteT || 0, 3); }
  if (v === 'qhShot') I.after(0.08, () => { const T = I.inView(1800, 0.8)[0]; if (!T || P.dead) return; const mz = I.G.vm.muzzleWorld ? I.G.vm.muzzleWorld() : P.eye(), at = T.pos.clone().add(V3(0, (T.half || 50) * 0.45, 0)); I.G.fx.tracer(mz, at, [1, 0.85, 0.45], 5, 0.07); I.hurt(T, hn(I) * 0.8, at, at.clone().sub(mz).normalize(), [1, 0.85, 0.45]); P.play('S_Revolver', 0.7, 1.2); });   // Snap Shot
  const h = I.hand(); I.G.fx.sparks(h, UP, GOLDC, 8); I.G.fx.flash(h, GOLDC, 60, 0.08, false); P.play('S_MagIn', 0.8, 1.35); P.play('S_Rack', 0.5, 1.4);
} };
const GOLD_GUN = 'Saloon Six';   // the Gunslinger's spell gun: the big revolver, in gold (viewmodel.spellGun)
// (NOTES 338) it comes up in the left hand (the Dual Wield hold, viewmodel.dualOn) for the time the shots take, so the gun in
// your right hand never stops: no raised palm, no lowered gun, no held fire or broken reload. Its shots come from its muzzle.
const goldDraw = (G, secs) => { const d = G.data.weapons.findIndex((w) => w.name === GOLD_GUN); if (d >= 0 && G.vm.dualOn) G.vm.dualOn(d, 0, true, secs); };
const goldShot = (G, P, k) => { if (G.vm.offKick && G.vm.offG) { G.vm.offKick(k); return G.vm.offMuzzle(); } return G.vm.muzzleWorld ? G.vm.muzzleWorld() : P.eye(); };
FX.fan = { go(I, n) {
  const G = I.G, P = I.P, R = hn(I), N = n > 1 ? 10 : P.cls.id === 'gunslinger' ? P.up('1', 'shots') : 6, v = P.vari('1'), k = (v === 'fanBoom' ? 0.8 : v === 'fanFocus' ? 1.4 : 1) * (P.cls.id === 'gunslinger' ? P.up('1', 'dmg') : 1);   // (NOTES 302) Powder Rounds, Six for One
  let L = I.inView(1900, 0.85).slice(0, N); if (v === 'fanFocus') { const F = I.aimTarget(2000, 0.2) || L[0]; L = F ? [F] : []; } if (!L.length) return false;
  if (P.alt('fanLoad')) I.after(0.22 + N * 0.065 + 0.1, () => refill(P));
  goldDraw(G, 0.22 + N * 0.065 + 0.5); P.play('S_Switch', 0.8, 1.3);   // (NOTES 338) the golden revolver comes up in the left hand; the gun in the right keeps working
  for (let j = 0; j < N; j++) { const E = L[j % L.length];
    I.after(0.22 + j * 0.065, () => { if (P.dead) return; const mz = goldShot(G, P, 0.9); const T = I.ok(E) ? E : I.inView(1900, 0.85)[0]; if (!T) return;
      const at = T.pos.clone().add(V3(rnd(-8, 8), (T.half || 50) * 0.4, rnd(-8, 8))); G.fx.tracer(mz, at, [1, 0.85, 0.45], 5, 0.07); G.fx.flash(mz, [1, 0.85, 0.5], 50, 0.05, false);
      I.hurt(T, R * (n > 1 ? 0.9 : 0.7) * k, at, at.clone().sub(mz).normalize(), [1, 0.85, 0.45]); G.fx.sparks(at, UP, [1, 0.85, 0.45], 4);
      if (v === 'fanBoom') I.blast(at, 120, R * 0.3 * k, [1, 0.7, 0.3]); if (P.alt('fanHobble')) I.chill(T, 0.4, 2);
      P.play('S_Revolver', 0.75, 1.05 + Math.random() * 0.1, 0.05); P.addShake(0.12); }); }
} };
FX.ricochet = { go(I, n) { I.buff('ricochet', (n > 1 ? 12 : 8) * I.P.up('2', 'time') * (I.P.vari('2') === 'ricLong' ? 2 : 1)); I.G.hud.floater(I.P.eye().add(I.aimDir().multiplyScalar(160)), 'RICOCHET', GOLDC, 1); I.P.play('S_Ricochet', 0.8, 1); } };
FX.highnoon = {
  go(I, n) { const v = I.P.vari('4'), L = I.inView(3200, 1.0).slice(0, Math.ceil((n > 1 ? 16 : I.P.cls.id === 'gunslinger' ? I.P.up('4', 'marks') : 10) * (v === 'hnDraw' ? 0.5 : 1))); if (!L.length) return false; I.st.hn = { t: v === 'hnDraw' ? 0.3 : 1, L, z: 0 };   // (NOTES 302) Quick Draw   // (NOTES 220) ten marks (it was six), sixteen upgraded
    goldDraw(I.G, 1 + L.length * 0.045 + 0.7); I.P.play('S_Switch', 0.8, 1.2); I.P.play('S_Bell', 0.7, 1.6); I.P.play('S_AimIn', 0.8, 0.8); I.G.fx.flash(I.P.pos, GOLDC, 200, 0.2, false); },
  tick(I, n, dt) { const H = I.st.hn; if (!H) return; const G = I.G, P = I.P; H.t -= dt; H.z -= dt;
    if (H.t > 0) { if (H.z <= 0) { H.z = 0.1; for (const E of H.L) if (I.ok(E)) G.fx.add({ pos: E.pos.clone().add(V3(0, (E.half || 60) + 46, 0)), life: 0.12, size0: 52 - H.t * 16, size1: 52 - H.t * 16, rot: 45, c0: [1, 0.82, 0.3, 0.95], tex: 'FX_Cross', glow: 2.2 }); if (Math.random() < 0.6) P.play('S_SlotTick', 0.35, 1.4); } return; }
    I.st.hn = null; const R = hn(I) * (P.cls.id === 'gunslinger' ? P.up('4', 'dmg') : 1);
    H.L.forEach((E, j) => I.after(j * 0.045, () => { if (!I.ok(E) || P.dead) return; const mz = goldShot(G, P, 1.2), at = E.pos.clone().add(V3(0, (E.half || 50) * 0.5, 0));
      G.fx.tracer(mz, at, [1, 0.9, 0.55], 7, 0.1); G.fx.flash(mz, GOLDC, 70, 0.06, false); G.fx.execute(at, [1, 0.8, 0.3]);
      I.hurt(E, R * (n > 1 ? 3 : 2.5), at, at.clone().sub(mz).normalize(), GOLDC); if (n > 1 || P.vari('4') === 'hnSun') I.blast(at, n > 1 ? 200 : 160, R * 0.8, [1, 0.7, 0.3]); if (P.vari('4') === 'hnSun') I.burn(E, R * 0.4, 3);   // Sunset
      if (P.alt('hnBrand') && I.ok(E)) { E.markUntil = G.time + 6; E.markAmt = Math.max(E.markAmt || 0, 0.2); } if (P.alt('hnFill') && j === H.L.length - 1) I.after(0.1, () => refill(P));
      P.play('S_Revolver', 0.9, 0.85 + j * 0.02, 0.03); P.addShake(0.2); })); },
  room(I) { I.st.hn = null; },
};

// ---- brawler
FX.haymaker = { go(I, n) {
  const G = I.G, R = hn(I), d = flat(I.aimDir()), hv = I.P.vari('1'), szK = I.P.up('1', 'size'), wd = (n > 1 ? 230 : 150) * szK * (hv === 'hayFar' ? 1.5 : 1), hk = (hv === 'hayFar' ? 0.75 : 1) * I.P.up('1', 'dmg'), hit = new Set(), at = I.P.pos.clone().add(V3(0, -10, 0)).addScaledVector(d, 50);   // (NOTES 302) Shockwave, Haul
  I.shoot({ pos: at, vel: d.clone().multiplyScalar(1600), mesh: M.wave(wd, [1, 0.8, 0.55]), r: 10, life: (n > 1 ? 0.5 : 0.4) * szK * (hv === 'hayFar' ? 2 : 1), face: true,
    onTick: (P, dt) => { const step = d.clone().multiplyScalar(1600 * dt), wall = G.phys.raycast(P.pos, d, step.length() + 20); if (wall) { P.life = 0; return true; } P.pos.add(step);
      if (Math.random() < dt * 30) G.fx.dust(I.floor(P.pos.clone().add(V3(0, 60, 0))), [0.55, 0.47, 0.36], wd * 0.6);
      const right = V3(-d.z, 0, d.x); for (const E of I.near(P.pos, wd + 70)) { if (hit.has(E)) continue; const v = E.pos.clone().sub(P.pos); if (Math.abs(v.dot(d)) > 90 || Math.abs(v.dot(right)) > wd + (E.radius || 30)) continue; hit.add(E);
        I.hurt(E, R * (n > 1 ? 1.4 : 1.0) * hk, E.pos, d, [1, 0.85, 0.6]); if (!E.isBoss) I.knock(E, d.clone().multiplyScalar((hv === 'hayPull' ? -1 : 1) * (hv === 'hayPull' ? Math.min(1100, E.pos.distanceTo(I.P.pos) * 1.4) : n > 1 ? 1100 : 850) * (E.elite ? 0.5 : 1)).add(V3(0, (hv === 'hayPull' ? 200 : 380) * (E.elite ? 0.5 : 1), 0))); if (n > 1) I.stun(E, 1.2); else if (I.P.alt('hayStun')) I.stun(E, 0.8); if (I.P.alt('hayBleed') && I.ok(E)) E.applyBleed(R * 0.4); G.fx.sparks(E.pos, UP, [1, 0.85, 0.5], 6); G.audio.playAt('S_Blunt', E.pos, 0.6, 0.8); }
      return true; } });
  I.P.play('S_SwingBig', 0.8, 0.8); I.P.play('S_Blunt', 0.8, 0.6); I.P.addKick(1.2, 0); I.P.addShake(0.4); I.P.fovKick += 4;
} };
FX.whirlwind = {
  go(I, n) { const s = I.st, wv = I.P.vari('2'); FX.whirlwind.remove(I); const r = (n > 1 ? 290 : 230) * I.P.up('2', 'size') * (wv === 'wwWide' ? 1.5 : 1), m = M.saws(r); m.scale.setScalar(0.01); I.root.add(m); s.ww = { m, r, z: 0, snd: 0, t: 0, k0: (wv === 'wwWide' ? 0.8 : wv === 'wwLong' ? 0.7 : 1) * I.P.up('2', 'dmg') }; I.buff('whirlwind', (n > 1 ? 3.6 : 3) * I.P.up('2', 'time') * (wv === 'wwLong' ? 2 : 1)); /* (NOTES 302) Wide Arc, Long Spin */ I.P.play('S_SwingBig', 0.8, 1.1); I.P.play('S_Rack', 0.7, 0.7); },   // (NOTES 221) saw blades on a ring about you; you no longer spin, so you keep shooting
  tick(I, n, dt) { const s = I.st, W = s.ww; if (!W) return; const G = I.G, P = I.P; if (!I.on('whirlwind') || P.dead) { FX.whirlwind.remove(I); return; }
    W.t += dt; const left = I.on('whirlwind'), k = Math.min(1, W.t / 0.25) * Math.min(1, left / 0.3), e = k * k * (3 - 2 * k);   // they swing out from you at the start and fold back in at the end
    W.m.position.set(P.pos.x, P.pos.y - 8 + Math.sin(W.t * 5) * 4, P.pos.z); W.m.scale.setScalar(Math.max(0.01, e)); W.m.rotation.y += dt * 7.5; for (const b of W.m.userData.blades) b.rotation.y -= dt * 34; W.z -= dt; W.snd -= dt;
    if (W.snd <= 0) { W.snd = 0.16; P.play('S_Swing', 0.4, 1.5 + Math.random() * 0.3); }
    if (n > 1) for (const E of I.near(P.pos, 560)) { if (E.isBoss || E.remote) continue; const v = P.pos.clone().sub(E.pos); v.y = 0; const d = v.length(); if (d > W.r * 0.8) E.vel.addScaledVector(v.normalize(), 1800 * dt); }
    if (W.z <= 0) { W.z = 0.18; const R = hn(I); W.k = (W.k || 0) + 1; for (const E of I.near(P.pos, W.r)) { I.hurt(E, R * (n > 1 ? 0.3 : 0.28) * (W.k0 || 1), E.pos, flat(E.pos.clone().sub(P.pos)), [1, 0.9, 0.75], true); if (P.alt('wwBleed') && I.ok(E)) E.applyBleed(R * 0.08); if (W.k % 2) { G.fx.add({ pos: E.pos.clone(), life: 0.14, size0: 46, size1: 70, rot: rnd(0, 360), c0: [1, 0.95, 0.85, 0.9], tex: 'FX_Slash', glow: 1.6 }); G.fx.sparks(E.pos.clone().add(V3(0, 10, 0)), flat(E.pos.clone().sub(P.pos)), [1, 0.8, 0.4], 5); } } } },
  remove(I) { if (I.st.ww) I.root.remove(I.st.ww.m); I.st.ww = null; },
};
FX.battlecry = { go(I, n) {
  const G = I.G, P = I.P, at = I.feet(), bv = P.vari('3'), sk = P.up('3', 'stun'), rr = 540 * P.up('3', 'reach') * (P.alt('bcWide') ? 1.5 : 1);   // (NOTES 302) War Cry, Terror, Big Lungs, Second Wind
  for (const E of I.near(P.pos, rr)) { if (bv === 'bcRage') continue; if (bv === 'bcFear') { if (!E.isBoss) I.knock(E, flat(E.pos.clone().sub(P.pos)).normalize().multiplyScalar(900).add(V3(0, 260, 0))); I.chill(E, 0.5, 4 * sk); } else I.stun(E, (n > 1 ? 2.5 : 1.5) * sk); }
  if (bv === 'bcRage') { P.rage = Math.max(P.rage || 0, 0.3 * sk); P.rageT = Math.max(P.rageT || 0, 6); } if (P.alt('bcHeal')) P.heal(P.maxHealth * 0.15);
  I.buff('battlecry', 6);
  for (let k = 0; k < 3; k++) I.after(k * 0.1, () => G.fx.ring(at, 200 + k * 170, [1, 0.6, 0.3], 0.4)); G.fx.dust(at, [0.55, 0.47, 0.36], 300);
  P.play('S_BossRoar', 0.6, 1.7); P.play('S_Slam', 0.5, 1.3); P.addShake(0.7); P.fovKick += 6;
} };
// (NOTES 221) Bloodrage: you draw a katana and fight with it for the duration (fire swings, hold aim to wind up). It was a
// passive that waited for low health and strengthened blades the game no longer has.
FX.bloodrage = {
  go(I, n) { const P = I.P, bv = P.vari('4'), T = (n > 1 ? 10 : 8) * P.up('4', 'time') * (bv === 'brLong' ? 1.5 : 1);   // (NOTES 302) Iron Fists, Long Rage, Fury
    if (P.alt('brSpeed')) { P.haste = Math.max(P.haste || 0, 0.25); P.hasteT = Math.max(P.hasteT || 0, T); }
    if (bv === 'brFist') { I.buff('brfist', T); P.rage = Math.max(P.rage || 0, 0.5 * P.up('4', 'dmg')); P.rageT = Math.max(P.rageT || 0, T); P.play('S_Heartbeat', 1, 1); I.G.banner('IRON FISTS', [1, 0.35, 0.25], 1.2); I.G.fx.flash(P.pos.clone(), [1, 0.25, 0.2], 220, 0.25, true); return; }
    I.buff('bloodrage', T); const ki = MELEE.findIndex((m) => /katana/i.test(m.name)); if (ki >= 0) P.meleeDef = ki; P.setWield(true, true); I.st.rage = true;
    P.play('S_Heartbeat', 1, 1); P.play('S_PowerUp', 0.5, 0.8); I.G.banner('BLOODRAGE', [1, 0.25, 0.2], 1.2); I.G.fx.flash(P.pos.clone(), [1, 0.2, 0.15], 260, 0.3, true); },
  tick(I) { if (!I.st.rage) return; const P = I.P; if (!I.on('bloodrage') || P.dead) FX.bloodrage.end(I); },
  end(I) { if (!I.st.rage) return; I.st.rage = false; const P = I.P; if (P.wield) P.setWield(false, true); },
  remove(I) { FX.bloodrage.end(I); }, room(I) { FX.bloodrage.end(I); },
};

// ---- engineer
FX.hornets = { go(I, n) {
  const G = I.G, R = hn(I), N = n > 1 ? 8 : 5, L = I.near(I.P.pos, 1700); if (!L.length) return false;
  for (let k = 0; k < N; k++) { const T = L[k % L.length], a = k / N * TAU, from = I.P.pos.clone().add(V3(Math.cos(a) * 50, 30, Math.sin(a) * 50)), m = M.drone(); m.scale.setScalar(0.8);
    I.shoot({ pos: from, vel: V3(Math.cos(a) * 380, 420, Math.sin(a) * 380), mesh: m, r: 16, life: 4, homing: 4.5, target: T, seek: 1400, face: true,
      onTick: (P, dt) => { P.vel.setLength(Math.min(1300, P.vel.length() + 1400 * dt)); if (P.mesh.userData.rot) P.mesh.userData.rot.rotation.y += dt * 60; return false; },
      onHit: (E, at) => { I.hurt(E, R * 0.8, at, null, [1, 0.8, 0.4]); G.fx.sparks(at, UP, [1, 0.8, 0.4], 6); if (n > 1) I.blast(at, 130, R * 0.5, [1, 0.7, 0.3]); G.audio.playAt('S_Spit', at, 0.4, 1.8); } }); }
  I.P.play('S_Saw', 0.5, 2); G.audio.playAt('S_Wings', I.P.pos, 0.5, 1.8);
} };
FX.mines = {
  go(I, n) { const s = I.st, G = I.G, mv = I.P.vari('2'); s.mines = s.mines || []; const N = mv === 'minesBig' ? 1 : (n > 1 ? 7 : 5) + (I.P.alt('minesMore') ? 2 : 0);   // (NOTES 302) Heavy Mine, Shock Mines, Extra Mines, Firebomb Mines
    for (let k = 0; k < N; k++) { const a = k / N * TAU + rnd(-0.3, 0.3), d = rnd(170, 400), to = I.floor(I.P.pos.clone().add(V3(Math.cos(a) * d, 60, Math.sin(a) * d)));
      I.after(letAt('scatter') + k * 0.012, () => I.lob(to.clone().sub(I.P.pos).dot(I.aimDir()) > 60 ? I.hand() : I.P.pos.clone().add(V3(0, -20, 0)), to, rnd(0.45, 0.65), { mesh: M.mine(), grow: 0.28, r: 10, spin: 4, onEnd: (at) => { const p = I.floor(at.clone().add(V3(0, 40, 0))), m = M.mine(); m.position.copy(p); G.scene.add(m); if (mv === 'minesBig') m.scale.setScalar(1.8); s.mines.push({ m, at: p, t: 0, st: 'arm', jt: 0, v: mv }); G.audio.playAt('S_Fit', p, 0.4, 1.3); } })); }
    while (s.mines.length > 16) { const x = s.mines.shift(); G.scene.remove(x.m); }
    I.P.play('S_Fit', 0.6, 1); },
  tick(I, n, dt) { const s = I.st, G = I.G; if (!s.mines || !s.mines.length) return; const R = hn(I);
    for (const B of s.mines) { B.t += dt; B.m.userData.light.visible = Math.sin(B.t * (B.st === 'jump' ? 40 : 6)) > 0;
      if (B.st === 'arm' && B.t > 0.6) B.st = 'wait';
      else if (B.st === 'wait') { if (B.t > 40) B.done = true; else if (I.near(B.at.clone().add(V3(0, 40, 0)), 170 * I.P.up('2', 'sense')).length) { B.st = 'jump'; B.jt = 0; G.audio.playAt('S_Jump', B.at, 0.5, 1.6); } }
      else if (B.st === 'jump') { B.jt += dt; B.m.position.y = B.at.y + Math.sin(Math.min(1, B.jt / 0.25) * Math.PI / 2) * 80; B.m.rotation.y += dt * 20; if (B.jt >= 0.25) { const br = (n > 1 ? 280 : 230) * I.P.up('2', 'size') * (B.v === 'minesBig' ? 1.6 : 1), at = B.m.position.clone(); I.blast(at, br, R * (n > 1 ? 1.15 : 1.0) * I.P.up('2', 'dmg') * (B.v === 'minesBig' ? 3 : B.v === 'minesShock' ? 0.5 : 1), B.v === 'minesShock' ? ZAP : [1, 0.55, 0.2]);
          if (B.v === 'minesShock') for (const E of I.near(at, br)) I.stun(E, 2); if (I.P.alt('minesFire')) I.fire(I.floor(at.clone()), br * 0.6, 4, R * 0.3); B.done = true; } } }
    for (const B of s.mines) if (B.done) G.scene.remove(B.m);
    s.mines = s.mines.filter((B) => !B.done); },
  room(I) { for (const B of I.st.mines || []) I.G.scene.remove(B.m); I.st.mines = []; },
};
FX.repair = {
  go(I, n) { const s = I.st, P = I.P, rv = P.vari('3'); if (P.health >= P.maxHealth - 0.5 && n < 2 && rv !== 'repShield') return 'FULL HEALTH';
    if (rv === 'repBurst') { P.heal(P.maxHealth * 0.35 * P.up('3', 'heal')); I.G.fx.heal(P.pos.clone()); I.G.fx.flash(P.pos.clone(), HEAL, 160, 0.2, false); P.play('S_Revive', 0.7, 1.4); return true; }   // (NOTES 302) Patch Kit
    FX.repair.remove(I); I.after(letAt('lift'), () => { const m = M.medic(); m.scale.setScalar(0.9); I.root.add(m); m.position.copy(I.hand()); m.scale.setScalar(0.4); FX.repair.remove(I); s.rep = { m, t: (n > 1 ? 10 : 8) * P.up('3', 'time') * (P.alt('repLong') ? 1.5 : 1), z: 0, f: 0 }; P.play('S_Revive', 0.5, 1.3); }); P.play('S_Fit', 0.6, 1.4); },
  tick(I, n, dt) { const s = I.st, D = s.rep; if (!D) return; const G = I.G, P = I.P, cam = G.camera; D.t -= dt; D.z -= dt; D.f -= dt;
    const want = V3(46, 40 + Math.sin(G.time * 3) * 3, -120).applyQuaternion(cam.quaternion).add(cam.position); D.m.position.lerp(want, Math.min(1, dt * 7)); if (D.m.scale.x < 0.9) D.m.scale.setScalar(Math.min(0.9, D.m.scale.x + dt * 1.4)); D.m.quaternion.slerp(cam.quaternion, Math.min(1, dt * 8)); if (D.m.userData.rot) D.m.userData.rot.rotation.y += dt * 60;
    if (!P.dead) P.heal(P.maxHealth * 0.05 * P.up('3', 'heal') * dt * (P.vari('3') === 'repShield' ? 0.5 : 1));
    if (D.f <= 0) { D.f = 0.3; G.fx.heal(P.pos.clone().add(V3(rnd(-30, 30), -40, rnd(-30, 30)))); G.fx.glowAt(D.m.position, HEAL, 60, 0.3); }
    if ((n > 1 || P.alt('repZap')) && D.z <= 0) { D.z = 0.5; const T = I.nearest(P.pos, 650); if (T) { G.fx.arc(D.m.position, T.pos, [0.6, 1, 0.7]); I.hurt(T, hn(I) * 0.45, T.pos, null, [0.6, 1, 0.7]); I.shock(T); G.audio.playAt('S_Zap', T.pos, 0.35, 1.5); } }
    if (D.t <= 0 || P.dead) FX.repair.remove(I); },
  remove(I) { if (I.st.rep) I.root.remove(I.st.rep.m); I.st.rep = null; },
};
// (NOTES 222) Tesla Coil: a brass arm unfolds from your left shoulder and its coil zaps what is near you while it is out.
// It used to drop a coil on the ground beside you, which stayed behind as you moved on.
FX.tesla = {
  go(I, n) { const s = I.st, G = I.G; FX.tesla.remove(I); const m = M.teslaArm(); m.position.set(-72, -24, -52); m.scale.setScalar(0.3); m.rotation.set(-0.15, 0.3, -0.75);   /* (NOTES 340) reaching in from over your left shoulder, off the left edge: low in the corner it read as a pole standing in the air */ G.camera.add(m); s.arm = { m, t: 0, z: 0.45, kick: 0, out: 0 }; I.buff('tesla', (n > 1 ? 12 : 8) * I.P.up('1', 'time')); I.P.play('S_Rack', 0.8, 0.8); I.P.play('S_Fit', 0.6, 1.3); },
  tick(I, n, dt) { const s = I.st, A = s.arm; if (!A) return; const G = I.G, P = I.P, U = A.m.userData, left = I.on('tesla');
    if ((left <= 0 || P.dead) && !A.out) { A.out = 0.001; P.play('S_Rack', 0.5, 1.1); }
    A.t += dt; if (A.out) { A.out += dt; if (A.out > 0.32) { FX.tesla.remove(I); return; } }
    // unfold with a little overshoot, fold away at the end
    let k = Math.min(1, A.t / 0.42); k = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); if (A.out) { const q = 1 - Math.min(1, A.out / 0.32); k *= q * q; }
    A.kick = Math.max(0, A.kick - dt * 5); const sway = Math.sin(A.t * 2.3) * 0.035, bob = Math.sin(A.t * 3.7) * 0.025;
    U.j1.rotation.x = -2.5 + k * 2.1 + bob + A.kick * 0.1; U.j2.rotation.x = 2.75 - k * 3.45 + sway - A.kick * 0.22; U.head.rotation.x = 1.2 - k * 1.65; U.head.rotation.z = Math.sin(A.t * 1.6) * 0.12 * k;
    const pulse = 1 + Math.sin(G.time * 22) * 0.12 + A.kick * 0.9; U.top.scale.setScalar(9 * pulse); U.halo.scale.setScalar(17 * pulse + A.kick * 12);
    if (A.out || k < 0.9) return; const top = U.top.getWorldPosition(V3());
    const out = top.clone().addScaledVector(I.aimDir(), 110);   /* bolts start a little ahead of the coil: drawn right at the eye they filled the screen (NOTES 224) */
    if (Math.random() < dt * 4) G.fx.arc(out, out.clone().add(V3(rnd(-30, 30), rnd(-30, 30), rnd(-30, 30))), ZAP);
    A.z -= dt; if (A.z <= 0) { const tv = P.vari('1'); A.z = (tv === 'teslaOne' ? 0.33 : 1) / P.up('1', 'rate'); const R = hn(I) * P.up('1', 'dmg'), L = I.near(P.pos, 780 * (P.alt('teslaLong') ? 1.5 : 1)).slice(0, tv === 'teslaOne' ? 1 : n > 1 ? 5 : 3);   // (NOTES 302) Arc Lance, Chain Coil, Long Coil, Lockdown
      for (const E of L) { G.fx.arc(out, E.pos, ZAP); I.hurt(E, R * (tv === 'teslaOne' ? 0.9 : 0.6), E.pos, null, ZAP); I.shock(E); G.fx.partHit('shock', E.pos); if (P.alt('teslaStun')) I.stun(E, 0.4);
        if (tv === 'teslaChain') { let from = E; const done = new Set(L); for (let j = 0; j < 2; j++) { const nx = I.nearest(from.pos, 500, done); if (!nx) break; done.add(nx); G.fx.arc(from.pos, nx.pos, ZAP); I.hurt(nx, R * 0.3, nx.pos, null, ZAP); from = nx; } } }
      if (L.length) { A.kick = 1; P.play('S_Zap', 0.6, 0.9); } } },
  remove(I) { const A = I.st.arm; if (A) { I.G.camera.remove(A.m); I.st.arm = null; } },
  room(I) { FX.tesla.remove(I); },
};
// (NOTES 222) Orbital Ray: mark a spot, and after a short lock a beam comes down on it from the sky and burns for a while.
FX.orbital = {
  go(I, n) { const s = I.st, G = I.G, P = I.P, ov = P.vari('4'), at0 = I.floor(I.aimAt(3000)), r0 = (n > 1 ? 300 : 240) * P.up('4', 'size'), lock = P.alt('orbFast') ? 0.3 : 0.9;   // (NOTES 302) Sweeping Ray, Strike Package, Quick Lock
    const spots = ov === 'orbBarrage' ? [0, 1, 2].map((k) => { const a = k / 3 * TAU + rnd(0, 0.5); return I.floor(at0.clone().add(V3(Math.cos(a) * r0 * 1.1, 60, Math.sin(a) * r0 * 1.1))); }) : [at0];
    for (const at of spots) { const r = ov === 'orbBarrage' ? r0 * 0.6 : r0, m = M.orbital(r); m.position.copy(at); G.scene.add(m); (s.orbs || (s.orbs = [])).push({ m, at, r, t: 0, z: 0, dur: (n > 1 ? 3.2 : 2.4) * P.up('4', 'time'), lock, snd: 0, done: false, k: (ov === 'orbBarrage' ? 0.7 : 1) * P.up('4', 'dmg'), sweep: ov === 'orbSweep' }); }
    const at = at0;
    I.P.play('S_Energy', 0.6, 1.6); G.audio.playAt('S_PowerUp', at, 0.8, 1.5); },
  tick(I, n, dt) { const s = I.st, G = I.G; if (!s.orbs || !s.orbs.length) return; const R = hn(I);
    for (const O of s.orbs) { O.t += dt; const U = O.m.userData, r = O.r, f = O.t - O.lock, endT = O.dur;
      U.ring.rotation.y += dt * (f < 0 ? 2.4 : 5);
      if (f < 0) { const q = O.t / O.lock, e = 1 - (1 - q) * (1 - q); U.ring.scale.setScalar(2.2 - 1.2 * e); for (const c of U.marks) c.position.x = r * (1.5 - 0.62 * e); U.line.scale.x = U.line.scale.z = 3 + Math.sin(O.t * 40) * 1.5 + q * 5; continue; }
      if (!O.lit) { O.lit = true; U.line.visible = false; U.sleeve.visible = U.core.visible = U.glow.visible = true; for (const m of U.rise) m.visible = true; G.fx.flash(O.at.clone().add(V3(0, 60, 0)), [1, 0.7, 0.35], r * 1.3, 0.2, true); G.fx.quake(O.at, r); G.audio.playAt('S_Beam', O.at, 1, 0.6); G.audio.playAt('S_Slam', O.at, 0.9, 0.7); G.fx.decal('FX_Scorch', O.at, UP, r * 1.5); if (I.P.pos.distanceTo(O.at) < 1500) I.P.addShake(0.7); }
      // the beam swells open, breathes while it burns, and pinches shut
      const open = Math.min(1, f / 0.16), shut = f > endT ? Math.max(0, 1 - (f - endT) / 0.28) : 1, e = (1 - Math.pow(1 - open, 3)) * shut, flick = 1 + Math.sin(O.t * 47) * 0.07 + Math.sin(O.t * 31) * 0.05;
      const cw = Math.max(0.5, r * 0.26 * e * flick), sw = Math.max(0.5, r * 0.62 * e * (2 - flick)); U.core.scale.x = U.core.scale.z = cw; U.sleeve.scale.x = U.sleeve.scale.z = sw; U.sleeveM.opacity = 0.26 * shut; U.coreM.opacity = 0.95 * Math.min(1, shut * 1.4);
      U.glow.scale.x = U.glow.scale.z = r * 2.3 * e; U.glowM.opacity = 0.3 * shut * flick; U.ring.scale.setScalar(1 + 0.04 * Math.sin(O.t * 30));
      U.rise.forEach((m, i) => { const p = ((O.t * 1.5 + i / U.rise.length) % 1), w = sw * (1.25 - p * 0.35); m.position.y = p * 900; m.scale.set(w, w, 18 * (1 - p) + 4); m.visible = shut > 0.3; });
      if (f <= endT) { O.z -= dt; O.snd -= dt;
        if (O.sweep) { const to = I.floor(I.aimAt(3000)), dv = to.sub(O.at); dv.y = 0; const st = Math.min(dv.length(), 520 * dt); if (st > 1) { O.at.addScaledVector(dv.normalize(), st); O.at.y = I.floor(O.at.clone().add(V3(0, 60, 0))).y; O.m.position.copy(O.at); } }   // Sweeping Ray
        if (O.z <= 0) { O.z = 0.2; for (const E of I.near(O.at.clone().add(V3(0, 60, 0)), r)) { I.hurt(E, R * 0.75 * (O.k || 1), E.pos, UP, FIRE, true); I.burn(E, R * 0.3 * (O.k || 1), 2); if (I.P.alt('orbSlow')) I.chill(E, 0.5, 0.6); }
          const a = rnd(0, TAU), d = rnd(0, r * 0.8), p = O.at.clone().add(V3(Math.cos(a) * d, 4, Math.sin(a) * d)); G.fx.sparks(p, UP, [1, 0.7, 0.3], 7); G.fx.add({ pos: p.clone().add(V3(0, 30, 0)), vel: V3(0, rnd(260, 520), 0), life: 0.6, size0: rnd(30, 60), size1: 8, rot: rnd(0, 360), c0: [1, 0.8, 0.45, 0.9], c1: [1, 0.35, 0.1, 0], tex: 'FX_Spark', glow: 2 }); }
        if (O.snd <= 0) { O.snd = 0.45; G.audio.playAt('S_Energy', O.at, 0.6, 0.55 + Math.random() * 0.1); } }
      else if (!O.done) { O.done = true; I.blast(O.at.clone().add(V3(0, 40, 0)), r * 1.25, R * 2 * (O.k || 1), FIRE); G.fx.shockStrike(O.at, r * 1.2, [1, 0.7, 0.35]); G.fx.dust(O.at, [0.4, 0.3, 0.25], r * 1.3); G.audio.playAt('S_Slam', O.at, 1, 0.55); }
      if (f > endT + 0.3) { O.dead = true; FX.orbital.drop(I, O); } }
    s.orbs = s.orbs.filter((O) => !O.dead); },
  drop(I, O) { I.G.scene.remove(O.m); const U = O.m.userData; U.sleeveM.dispose(); U.coreM.dispose(); U.glowM.dispose(); },
  room(I) { for (const O of I.st.orbs || []) FX.orbital.drop(I, O); I.st.orbs = []; },
};
FX.snare = {
  go(I, n) { const s = I.st, G = I.G; s.traps = s.traps || []; const to = I.floor(I.aimAt(1800));
    I.lob(I.hand(), to, 0.5, { mesh: M.trap(), r: 10, spin: 3, onEnd: (at) => { const p = I.floor(at.clone().add(V3(0, 40, 0))), m = M.trap(); m.position.copy(p); G.scene.add(m); s.traps.push({ m, at: p, t: 25, got: new Set(), max: n > 1 ? 6 : 3, shut: 0 }); G.audio.playAt('S_Fit', p, 0.6, 0.9); } });
    while (s.traps.length > 3) { const x = s.traps.shift(); G.scene.remove(x.m); } I.P.play('S_Swing', 0.5, 1.2); },
  tick(I, n, dt) { const s = I.st, G = I.G; if (!s.traps || !s.traps.length) return; const hold = n > 1 ? 4 : 3;
    for (const T of s.traps) { T.t -= dt; if (T.shut > 0) { T.shut -= dt; if (T.shut <= 0) T.t = 0; continue; }
      for (const E of I.near(T.at.clone().add(V3(0, 40, 0)), 120)) { if (T.got.has(E) || T.got.size >= T.max) continue; T.got.add(E);
        if (E.isBoss) I.chill(E, 0.35, hold); else { I.stun(E, hold); I.chill(E, 0.98, hold); const m = M.ironChain(); G.scene.add(m); (s.held || (s.held = [])).push({ E, m, t: hold, z: 0, dmg: n > 1 ? hn(I) * 0.8 * 0.25 / hold : 0 }); }
        G.audio.playAt('S_Chain', T.at, 0.8, 1.1); G.audio.playAt('S_Blade', T.at, 0.5, 0.7); G.fx.sparks(T.at.clone().add(V3(0, 20, 0)), UP, [0.85, 0.85, 0.9], 10); }
      if (T.got.size >= T.max && !(T.shut > 0)) T.shut = hold; }
    for (const T of s.traps) if (T.t <= 0) G.scene.remove(T.m);
    s.traps = s.traps.filter((T) => T.t > 0);
    if (s.held) { for (const H of s.held) { H.t -= dt; H.z -= dt; if (H.E.dead) H.t = 0; const f = H.E.feet ? H.E.feet() : H.E.pos.clone(); H.m.position.copy(f); const h = Math.max(20, (H.E.pos.y - f.y) + 10); H.m.scale.set(1, h / 100, 1); if (H.E.vel && !H.E.remote) { H.E.vel.x *= 0.5; H.E.vel.z *= 0.5; } if (H.dmg && H.z <= 0 && H.t > 0) { H.z = 0.25; I.hurt(H.E, H.dmg, H.E.pos, null, [0.85, 0.85, 0.9], true); } if (H.t <= 0) G.scene.remove(H.m); } s.held = s.held.filter((H) => H.t > 0); } },
  room(I) { for (const T of I.st.traps || []) I.G.scene.remove(T.m); for (const H of I.st.held || []) I.G.scene.remove(H.m); I.st.traps = []; I.st.held = []; },
};
FX.rail = { go(I, n) {
  const G = I.G, P = I.P, R = hn(I), eye = P.eye(), d = I.aimDir(), mz = G.vm.muzzleWorld ? G.vm.muzzleWorld() : eye.clone();
  const wall = G.phys.raycast(eye, d, 5000), len = wall ? wall.distance : 5000, end = eye.clone().addScaledVector(d, len), hits = [];
  for (const E of G.enemies) { if (!I.ok(E)) continue; const t = G.rayEnemy(eye, d, len, E, 28); if (t !== null) hits.push([t, E]); }
  hits.sort((a, b) => a[0] - b[0]);
  hits.forEach(([t, E], j) => { const at = eye.clone().addScaledVector(d, t); I.hurt(E, R * (n > 1 ? 3.2 : 1.6), at, d, [0.6, 0.95, 1]); G.fx.partHit('shock', at); if (!E.isBoss) I.knock(E, d.clone().multiplyScalar(320).add(V3(0, 120, 0))); });
  G.fx.beam(mz, end, [0.55, 0.9, 1], 26, 0.28, true); G.fx.beam(mz, end, [1, 1, 1], 9, 0.2, true);
  for (let k = 0; k < 24; k++) { const p = mz.clone().lerp(end, k / 24), a = k * 0.9; G.fx.add({ pos: p.add(V3(Math.cos(a) * 18, Math.sin(a) * 18, 0)), life: 0.45, size0: 22, size1: 6, rot: rnd(0, 360), c0: [0.7, 0.95, 1, 1], c1: [0.4, 0.7, 1, 0], tex: 'FX_Spark', glow: 1.8 }); }
  if (n > 1) I.blast(end, 260, R * 1.2, [0.6, 0.9, 1]); else G.fx.sparks(end, UP, [0.7, 0.95, 1], 10);
  P.play('S_Beam', 0.9, 1.4); P.play('S_Energy', 0.7, 0.8); P.addKick(2, 0); P.addShake(0.5); P.fovKick += 4;
} };
// (NOTES 223) the Sniper's hook, now on a spell key. A second press lets go with a jump.
FX.grapple = {
  go(I, n) { const P = I.P; if (P.grappling) { P.endGrapple(true); return true; } if (P.grappleCd > 0) return 'RECHARGING'; P.hookFast = n > 1; P.startGrapple(); return P.grappling ? true : 'NOTHING TO HOOK'; },
};
// (NOTES 223) Vortex Rift: a tear opens where you aim, running away from you, and drags the nearest enemies into single
// file along it and holds them there: a row to shoot down.
FX.rift = {
  go(I, n) { const s = I.st, G = I.G, rv = I.P.vari('2'), d = flat(I.aimDir()).normalize(), at0 = I.floor(I.aimAt(2200)), N = (n > 1 ? 8 : I.P.cls.id === 'sniper' ? I.P.up('2', 'got') : 5) * (rv === 'riftLong' ? 2 : 1); let at = at0;   // (NOTES 302) Collapse, Long Tear
    const L = I.near(at, (n > 1 ? 900 : 760) * (rv === 'riftLong' ? 1.3 : 1)).filter((E) => !E.isBoss).slice(0, N); if (!L.length) return 'NO TARGET';
    L.sort((a, b) => a.pos.clone().sub(at).dot(d) - b.pos.clone().sub(at).dot(d));   // nearest you stays nearest you, so nobody is dragged through anybody
    // the row starts where you aimed and runs away from you, each enemy given the room its own size needs
    const offs = []; let x = 0; L.forEach((E, i) => { if (i) x += ((L[i - 1].radius || 40) + (E.radius || 40)) * 1.7 + 60; offs.push(x); }); const len = Math.max(260, x + 200); at = I.floor(at0.clone().addScaledVector(d, x / 2).add(V3(0, 60, 0)));
    const m = M.rift(len, L.length); m.userData.rings.forEach((h, i) => { h.position.x = offs[i] - x / 2; h.userData.cross.position.x = h.position.x; h.userData.k = Math.max(1, ((L[i].radius || 40) + 20) / 40); }); m.position.copy(at); m.rotation.y = Math.atan2(-d.z, d.x); G.scene.add(m);
    const hold = ((n > 1 ? 4 : 3) - (rv === 'riftCrush' || rv === 'riftLong' ? 1 : 0)) * I.P.up('2', 'hold'), R = { m, at, d, len, t: 0, T: hold, z: 0, k: (rv === 'riftCrush' ? 2.5 : 1) * I.P.up('2', 'dmg'), got: L.map((E, i) => ({ E, slot: at0.clone().addScaledVector(d, offs[i]) })) };
    for (const H of R.got) { I.stun(H.E, hold); if (I.P.alt('riftExpose')) { H.E.markUntil = G.time + hold + 0.3; H.E.markAmt = Math.max(H.E.markAmt || 0, 0.25); } G.fx.arc(H.slot.clone().add(V3(0, 70, 0)), H.E.pos, [0.75, 0.45, 1]); }
    (s.rifts || (s.rifts = [])).push(R); G.audio.playAt('S_Phase', at, 0.9, 0.6); G.audio.playAt('S_Grapple', at, 0.7, 0.5); I.P.play('S_Energy', 0.5, 1.3); return true; },
  tick(I, n, dt) { const s = I.st, G = I.G; if (!s.rifts || !s.rifts.length) return; const R0 = hn(I);
    for (const R of s.rifts) { R.t += dt; const U = R.m.userData, open = Math.min(1, R.t / 0.24), shut = R.t > R.T ? Math.max(0, 1 - (R.t - R.T) / 0.28) : 1, e = (1 - Math.pow(1 - open, 3)) * shut;
      U.body.scale.set(Math.max(0.01, e), Math.max(0.01, e * (1 + Math.sin(R.t * 9) * 0.06) + (1 - open) * 0.5), 1); U.glow.scale.y = 235 + Math.sin(R.t * 23) * 14; U.edge.scale.y = 120 + Math.sin(R.t * 17 + 1) * 22;
      U.rings.forEach((h, i) => { h.rotation.y += dt * (i % 2 ? 5 : -5); const sc = Math.max(0.01, e * (h.userData.k || 1)); h.scale.setScalar(sc * (1 + Math.sin(R.t * 6 + i) * 0.12)); h.userData.cross.scale.set(sc, sc * (1 + Math.sin(R.t * 11 + i * 2) * 0.08), 1); });
      if (R.t <= R.T) { for (const H of R.got) { const E = H.E; if (!I.ok(E)) continue; if (!E.remote) { const k = Math.min(1, dt * 7); E.pos.x += (H.slot.x - E.pos.x) * k; E.pos.z += (H.slot.z - E.pos.z) * k; if (E.vel) { E.vel.x = 0; E.vel.z = 0; } } }
        R.z -= dt; if (R.z <= 0) { R.z = 0.12; const a = rnd(0, TAU), p = R.at.clone().add(V3(Math.cos(a) * rnd(200, 420), rnd(20, 240), Math.sin(a) * rnd(200, 420))), to = R.at.clone().addScaledVector(R.d, rnd(-0.4, 0.4) * R.len).add(V3(0, rnd(30, 150), 0));
          G.fx.add({ pos: p, vel: to.sub(p).multiplyScalar(3.2), life: 0.3, size0: rnd(16, 30), size1: 4, rot: rnd(0, 360), c0: [0.8, 0.55, 1, 0.9], c1: [0.5, 0.2, 1, 0], tex: 'FX_Spark', glow: 2 }); } }
      else if (!R.done) { R.done = true; for (const H of R.got) if (I.ok(H.E)) { I.hurt(H.E, R0 * (n > 1 ? 1.2 : 0.6) * (R.k || 1), H.E.pos, UP, [0.75, 0.45, 1]); if (I.P.alt('riftSlow')) I.chill(H.E, 0.5, 3); } G.fx.flash(R.at.clone().add(V3(0, 80, 0)), [0.7, 0.4, 1], 320, 0.18, true); G.audio.playAt('S_Phase', R.at, 0.7, 1.2); }
      if (R.t > R.T + 0.3) { R.dead = true; G.scene.remove(R.m); } }
    s.rifts = s.rifts.filter((R) => !R.dead); },
  room(I) { for (const R of I.st.rifts || []) I.G.scene.remove(R.m); I.st.rifts = []; },
};
// (NOTES 223) Chopper Gunner: for 8 seconds you ride a gunship circling over the spot you stood on and fire its chin gun at
// whatever you look at. Nothing can hurt you, and the enemies chase the helicopter's shadow instead of you.
FX.chopper = {
  go(I, n) { const s = I.st, G = I.G, P = I.P; if (s.chop) return false; if (P.grappling) P.endGrapple(false); if (P.wield) P.setWield(false, true);
    const m = M.chopper(); G.scene.add(m); const c = P.pos.clone(), a = P.yaw + Math.PI;   // it comes in from behind you
    s.chop = { m, c, a, yaw: P.yaw, pitch: P.pitch, t: 0, T: 8 * P.up('4', 'time'), z: 0, spin: 0, heat: 0, cam: P.eye(), snd: 0, body: P.pos.clone(), mark: { pos: c.clone(), vel: V3(0, 0, 0), dead: false, fresh: true, body: P.body, lastSwingStart: -9, receiveDamage() {}, applyKnockback() {}, eye() { return this.pos.clone().add(V3(0, 60, 0)); } } };
    if (P.vari('4') === 'chopLong') s.chop.T = 12 * P.up('4', 'time'); P.chop = s.chop; I.buff('chopper', s.chop.T); /* (NOTES 302) Long Patrol */ G.vm.hidden = true; G.banner('CHOPPER GUNNER', [1, 0.8, 0.3], 1.4); P.play('S_PowerUp', 0.7, 0.7); P.play('S_Wings', 0.8, 0.5); return true; },
  tick(I, n, dt) { const s = I.st, C = s.chop; if (!C) return; const G = I.G, P = I.P, U = C.m.userData; C.t += dt;
    if (P.dead || C.t >= C.T + 0.45) { FX.chopper.remove(I); return; }
    C.a += dt * 0.3; const RAD = 900, HI = 1050, hp = V3(C.c.x + Math.sin(C.a) * RAD, C.c.y + HI + Math.sin(C.t * 1.7) * 14, C.c.z + Math.cos(C.a) * RAD), tan = V3(Math.cos(C.a), 0, -Math.sin(C.a));
    C.m.position.copy(hp); C.m.rotation.set(0, Math.atan2(-tan.z, tan.x), 0); C.m.rotateZ(-0.1); C.m.rotateX(-0.2 + Math.sin(C.t * 1.3) * 0.03);   // nose down, banked into the turn
    U.rotor.rotation.y += dt * 38; U.tail.rotation.z += dt * 50;
    // the camera rides under the chin; it flies up from your eyes at the start and back down at the end
    const seat = hp.clone().addScaledVector(tan, 120).add(V3(0, -96, 0)).addScaledVector(V3(C.c.x - hp.x, 0, C.c.z - hp.z).normalize(), 40);
    const kin = Math.min(1, C.t / 0.55), kout = C.t > C.T ? Math.max(0, 1 - (C.t - C.T) / 0.45) : 1, k = kin * kout, e = k * k * (3 - 2 * k), eye = C.body.clone().add(V3(0, 66, 0));
    C.cam.copy(eye).lerp(seat, e);
    if (!C.aimed && kin > 0.02) { C.aimed = true; const to = C.c.clone().sub(seat); P.yaw = Math.atan2(-to.x, -to.z); P.pitch = Math.atan2(to.y, Math.hypot(to.x, to.z)); }
    // you: held where you stood, safe, and no longer the thing they are after
    P.pos.x = C.body.x; P.pos.z = C.body.z; P.vel.x = 0; P.vel.z = 0; P.invuln = Math.max(P.invuln, 0.3);
    C.mark.pos.set(hp.x, C.c.y, hp.z); P.lure = { kind: 'chopper', pos: P.pos.clone(), until: G.time + 0.3, r: 1e9, target: C.mark };
    C.snd -= dt; if (C.snd <= 0) { C.snd = 0.33; P.play('S_Wings', 0.5, 0.45); }
    // the gun: spins up while you hold fire, then a round every 0.08 s, each a small blast where it lands
    const firing = kin >= 1 && C.t < C.T && !!P.chopFire; C.heat = Math.max(0, Math.min(1, C.heat + (firing ? dt * 5 : -dt * 3))); U.barrel.rotation.x += dt * 40 * C.heat; C.z -= dt;
    const d = I.aimDir(); U.gun.lookAt(C.cam.clone().addScaledVector(d, 3000)); U.gun.rotateY(-Math.PI / 2);
    if (firing && C.heat > 0.6 && C.z <= 0) { const cv = P.vari('4'), rk = cv === 'chopRocket'; C.z = rk ? 0.3 : 0.08; const R = hn(I) * P.up('4', 'dmg') * (cv === 'chopLong' ? 0.8 : 1), br = (n > 1 ? 190 : 150) * P.up('4', 'size') * (rk ? 1.9 : 1), dir = d.clone().add(V3(rnd(-0.012, 0.012), rnd(-0.012, 0.012), rnd(-0.012, 0.012))).normalize();
      let len = 7000; const wall = G.phys.raycast(C.cam, dir, len); if (wall) len = wall.distance; let hitE = null;
      for (const E of G.enemies) { if (!I.ok(E)) continue; const t = G.rayEnemy(C.cam, dir, len, E, 30); if (t !== null && t < len) { len = t; hitE = E; } }
      const at = C.cam.clone().addScaledVector(dir, len), mz = U.barrel.getWorldPosition(V3()).addScaledVector(dir, 70);
      G.fx.tracer(mz, at, [1, 0.85, 0.5], 9, 0.07); G.fx.flash(mz, [1, 0.8, 0.4], 90, 0.05, false); I.blast(at, br, R * 0.55 * (rk ? 2.6 : 1), [1, 0.7, 0.3]); if (hitE && !rk) I.hurt(hitE, R * 0.35, at, dir, [1, 0.85, 0.5]); if (rk) G.fx.flash(at, [1, 0.6, 0.25], 260, 0.15, true);   // Rocket Pods
      if (P.alt('chopFire')) for (const E of I.near(at, br)) I.burn(E, R * 0.3, 3);
      G.fx.dust(at, [0.5, 0.42, 0.32], 90); P.play('S_HitWall', 0.5, 0.55 + Math.random() * 0.1); P.addShake(0.12); } },
  remove(I) { const s = I.st, C = s.chop; if (!C) return; const G = I.G, P = I.P; G.scene.remove(C.m); s.chop = null; P.chop = null; P.yaw = C.yaw; P.pitch = C.pitch; P.chopFire = false; P.lure = null; G.vm.hidden = false; P.invuln = Math.max(P.invuln, 1); delete I.bf.chopper; },
  room(I) { FX.chopper.remove(I); },
};
FX.owl = {
  add(I, n) { const s = I.st, ov = I.P.vari('3'), N = ov === 'owlHawk' ? 1 : ov === 'owlFlock' ? (n > 1 ? 4 : 3) : n > 1 ? 2 : 1; if (s.owls && s.owls.length > N) { for (const O of s.owls.splice(N)) I.root.remove(O.m); } /* (NOTES 302) Hawk, Sparrows */ s.owls = s.owls || []; while (s.owls.length < N) { const m = M.owl(); if (ov === 'owlFlock') m.scale.setScalar(0.6); else if (ov === 'owlHawk') m.scale.setScalar(1.35); I.root.add(m); s.owls.push({ m, st: 'fly', t: 0, a: s.owls.length * Math.PI, T: null, p0: null, p: I.P.pos.clone().add(V3(0, 240, 0)) }); } },
  go(I, n) { const s = I.st; if (!s.owls || !I.fighting) return false; const L = I.near(I.P.pos, 1200); if (!L.length) return false; let sent = 0;
    for (const O of s.owls) { if (O.st !== 'fly') continue; const T = L.find((E) => !s.owls.some((X) => X !== O && X.T === E && X.st === 'dive')) || L[0]; O.st = 'dive'; O.T = T; O.t = 0; O.p0 = O.p.clone(); sent++; }
    if (!sent) return false; },
  tick(I, n, dt) { const s = I.st; if (!s.owls) return; const G = I.G, P = I.P, R = hn(I);
    s.owls.forEach((O, k) => { O.a += dt * 1.1; const circ = P.pos.clone().add(V3(Math.cos(O.a) * 300, 190 + Math.sin(O.a * 2) * 15, Math.sin(O.a) * 300));
      const flap = O.st === 'dive' ? 0.2 : Math.sin(G.time * 12 + k) * 0.6; for (const [w, sg] of O.m.userData.wings) w.rotation.z = sg * flap;
      if (O.st === 'fly') { O.p.lerp(circ, Math.min(1, dt * 3)); const fwd = V3(-Math.sin(O.a), 0, Math.cos(O.a)); O.m.lookAt(O.p.clone().sub(fwd)); }
      else if (O.st === 'dive') { O.t += dt / 0.42; const T = O.T; if (!I.ok(T)) { O.st = 'back'; O.t = 0; }
        else { const to = T.pos.clone().add(V3(0, 20, 0)), q = Math.min(1, O.t), mid = O.p0.clone().lerp(to, 0.5).add(V3(0, 60, 0)); O.p = O.p0.clone().lerp(mid, q).lerp(mid.clone().lerp(to, q), q); O.m.lookAt(O.p.clone().add(O.p.clone().sub(to)));
          if (O.t >= 1) { const ov = P.vari('3'), ok = (ov === 'owlHawk' ? 2.2 : ov === 'owlFlock' ? 0.45 : 1) * P.up('3', 'dmg'); I.hurt(T, R * 1.1 * ok, T.pos, null, [1, 0.85, 0.5]); if (P.alt('owlStun') && n < 2) I.stun(T, 1); if (P.alt('owlMark') && I.ok(T)) { T.markUntil = G.time + 5; T.markAmt = Math.max(T.markAmt || 0, 0.2); } G.fx.add({ pos: T.pos.clone(), life: 0.2, size0: 100, size1: 140, rot: rnd(0, 360), c0: [1, 0.9, 0.6, 1], tex: 'FX_Slash', glow: 2 }); G.fx.sparks(T.pos, UP, [1, 0.8, 0.4], 10);
            for (const E of I.near(T.pos, 180 * P.up('3', 'size'), T)) { I.hurt(E, R * 0.55 * ok, E.pos, null, [1, 0.85, 0.5]); if (n > 1) I.stun(E, 1); }
            if (n > 1) { I.stun(T, 1); I.knock(T, V3(0, 300, 0)); } G.audio.playAt('S_Blade', T.pos, 0.7, 1.1); G.audio.playAt('S_Wings', T.pos, 0.5, 1.2); O.st = 'back'; O.t = 0; } } }
      else { O.t += dt; O.p.lerp(circ, Math.min(1, dt * 4)); O.m.lookAt(O.p.clone().sub(circ.clone().sub(O.p))); if (O.p.distanceTo(circ) < 120 || O.t > 1.2) O.st = 'fly'; }
      O.m.position.copy(O.p); }); },
  remove(I) { for (const O of I.st.owls || []) I.root.remove(O.m); I.st.owls = []; },
};
FX.eagle = { go(I, n) { I.buff('eagle', n > 1 ? 9 : 6); I.G.hud.floater(I.P.eye().add(I.aimDir().multiplyScalar(160)), 'EAGLE EYE', GOLDC, 1.1); I.P.play('S_AimIn', 0.9, 1.2); I.P.play('S_PowerUp', 0.5, 1.6); } };

// ---- bomber
FX.cluster = { go(I, n, c) {
  if (!c || c.t === 6 || (c.GP && c.GP.child)) return false; const P = I.P, N = GRENADES[c.t] || GRENADES[0], R0 = N.radius * P.up('2', 'size') * (1 + P.stat('ExplosionRadius')), dmg = P.grenadeDamage(N.dmg) * P.up('2', 'dmg');
  const spawn = (from, count, rk, dk, gen) => { for (let k = 0; k < count; k++) { const a = k / count * TAU + rnd(0, 0.8), sp = rnd(220, 420);
    I.shoot({ pos: from.clone().add(V3(0, 16, 0)), vel: V3(Math.cos(a) * sp, rnd(340, 470), Math.sin(a) * sp), mesh: M.bomblet(), r: 10, life: rnd(0.45, 0.75), gravity: 1, spin: 8, onHit: () => {},
      onEnd: (p) => { I.blast(p, R0 * rk, dmg * dk, N.color || [1, 0.6, 0.25]); const cv = P.vari('2'); if (P.alt('cluStun')) for (const E of I.near(p, R0 * rk)) I.stun(E, 0.5);
        if (cv === 'cluFire') I.fire(I.floor(p.clone().add(V3(0, 40, 0))), R0 * rk * 0.8, 3, dmg * 0.12); else if (cv !== 'cluBig' && gen < (n > 1 ? 2 : 1)) spawn(p, 2, rk * 0.75, dk * 0.6, gen + 1); } }); } };
  const cv = P.vari('2');   // (NOTES 302) Big Bomblets, Firelets, More Bomblets, Concussion
  spawn(c.at, (cv === 'cluBig' ? 2 : n > 1 ? 4 : 3) + (P.alt('cluMore') ? 2 : 0), (n > 1 ? 0.58 : 0.5) * (cv === 'cluBig' ? 1.3 : 1), 0.42 * (cv === 'cluBig' ? 2 : 1), 1);
} };
FX.napalm = { go(I, n) {
  const G = I.G, P = I.P, R = hn(I) * P.up('1', 'heat'), to = I.floor(I.aimAt(1700)), nv = P.vari('1'), r = (n > 1 ? 420 : 300) * P.up('1', 'size') * (nv === 'napSticky' ? 0.7 : 1), fk = nv === 'napSticky' ? 2 : 1, ft = (P.alt('napLong') ? 10 : 5) * P.up('1', 'time');   // (NOTES 302) Fire Wall, Sticky Napalm, Slow Burn, Tar
  I.after(letAt('toss'), () => I.lob(I.hand(), to, 0.6, { mesh: M.bottle(), grow: 0.35, r: 10, spin: 9, trail: [0.03, (P) => I.flame(P.pos.clone(), 0.8, 0.3)], onEnd: (at) => {
    const p = I.floor(at.clone().add(V3(0, 40, 0))); G.fx.fireBurst(p, r); G.fx.flash(p.clone().add(V3(0, 40, 0)), FIRE, r, 0.2, true); for (const E of I.near(p, r)) { I.hurt(E, R * 0.5, E.pos, UP, FIRE); I.burn(E, R * (n > 1 ? 1 : 0.5) * fk, 3); if (P.alt('napSlow')) I.chill(E, 0.4, 3); }
    if (nv === 'napWall') { const d = flat(I.aimDir()), side = V3(-d.z, 0, d.x); for (let k = -3; k <= 3; k++) { const q = I.floor(p.clone().addScaledVector(side, k * r * 0.5).add(V3(0, 40, 0))); I.fire(q, r * 0.35, ft, R * (n > 1 ? 1 : 0.5) * 0.7); if (k) { G.fx.fireBurst(q, r * 0.4); for (const E of I.near(q, r * 0.4)) I.burn(E, R * (n > 1 ? 1 : 0.5), 3); } } }
    else { I.fire(p, r, ft, R * (n > 1 ? 1 : 0.5) * fk); if (nv !== 'napSticky') for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + rnd(0, 0.6); I.fire(I.floor(p.clone().add(V3(Math.cos(a) * r * 0.55, 40, Math.sin(a) * r * 0.55))), r * 0.45, ft, R * (n > 1 ? 1 : 0.5) * 0.5); } }
    G.audio.playAt('S_Flame', p, 0.9, 0.7); G.audio.playAt('S_Splat', p, 0.6, 0.8); } }));
  I.P.play('S_Swing', 0.5, 1.1);
} };
FX.mortar = { go(I, n) {
  const G = I.G, P = I.P, R = hn(I), aim = I.floor(I.aimAt(2300)), from = P.pos.clone().add(V3(0, 70, 0)).addScaledVector(flat(I.aimDir()), -20), mv = P.vari('3'), N = mv === 'morBig' ? 1 : (n > 1 ? 7 : 5) + (P.alt('morMore') ? 3 : 0);   // (NOTES 302) Creeping Barrage, Heavy Shell, Extra Shells, Incendiary Shells
  const br = (n > 1 ? 280 : 250) * P.up('3', 'size') * (mv === 'morBig' ? 1.6 : 1), bd = R * (n > 1 ? 1.2 : 1.0) * P.up('3', 'dmg') * (mv === 'morBig' ? 3 : 1), p0 = I.floor(P.pos.clone().addScaledVector(flat(I.aimDir()), 350).add(V3(0, 60, 0)));
  for (let k = 0; k < N; k++) { const a = k / N * TAU + rnd(0, 0.5), dd = k ? rnd(80, 300) : 0, to = mv === 'morCreep' ? I.floor(p0.clone().lerp(aim, N > 1 ? k / (N - 1) : 1).add(V3(rnd(-40, 40), 80, rnd(-40, 40)))).add(V3(0, 4, 0)) : I.floor(aim.clone().add(V3(Math.cos(a) * dd, 80, Math.sin(a) * dd))).add(V3(0, 4, 0));
    I.after(letAt('order') + k * (mv === 'morCreep' ? 0.18 : 0.13), () => { I.lob(from, to, 1.0, { mesh: M.shell(), r: 14, onEnd: (at) => { I.blast(at, br, bd, [1, 0.55, 0.2]); if (P.alt('morFire')) I.fire(I.floor(at.clone().add(V3(0, 40, 0))), br * 0.5, 4, R * 0.3); } }); G.audio.playAt('S_Launcher', from, 0.5, 0.7); G.fx.puff(from, [0.7, 0.7, 0.7], 50, 0.5); }); }
} };
FX.carpet = {
  go(I, n) { const s = I.st, G = I.G, d = flat(I.aimDir()), right = V3(-d.z, 0, d.x), cv = I.P.vari('4'); s.ships = s.ships || [];   // (NOTES 302) Crossing Runs, Firebombing, Long Run
    for (let k = 0; k < (n > 1 ? 2 : 1); k++) { const off = n > 1 ? (k ? 150 : -150) : 0, p = I.P.pos.clone().addScaledVector(d, -700).addScaledVector(right, off).add(V3(0, 620, 0)), m = M.airship(); m.position.copy(p); G.scene.add(m); s.ships.push({ m, p, d, t: 0, z: 0.35 + k * 0.06 }); }
    if (cv === 'carpetCross') { const c = I.floor(I.aimAt(1500)), p = c.clone().addScaledVector(right, -1600).add(V3(0, 620, 0)), m = M.airship(); m.position.copy(p); G.scene.add(m); s.ships.push({ m, p, d: right.clone(), t: -0.35, z: 0.4 }); }
    G.audio.playAt('S_AmbMachine', I.P.pos, 0.6, 1.4); I.P.play('S_Wings', 0.5, 0.5); },
  tick(I, n, dt) { const s = I.st, G = I.G; if (!s.ships || !s.ships.length) return; const R = hn(I);
    for (const S of s.ships) { S.t += dt; S.z -= dt; S.p.addScaledVector(S.d, 1550 * dt); S.m.position.copy(S.p); S.m.lookAt(S.p.clone().add(S.d)); S.m.rotateY(Math.PI); S.m.userData.prop.rotation.z += dt * 30;
      const cv = I.P.vari('4'), endT = I.P.alt('carpetLong') ? 3 : 2.1; if (S.z <= 0 && S.t > 0.3 && S.t < endT) { S.z = 0.11 / I.P.up('4', 'rate'); const from = S.p.clone().add(V3(0, -60, 0));
        I.shoot({ pos: from, vel: S.d.clone().multiplyScalar(500).add(V3(0, -200, 0)), mesh: M.bomb(), r: 16, life: 3, gravity: 1, face: true, onHit: () => {}, onEnd: (at) => { I.blast(at, (n > 1 ? 240 : 220) * I.P.up('4', 'size'), R * (n > 1 ? 1.2 : 1.0) * I.P.up('4', 'dmg') * (cv === 'carpetFire' ? 0.8 : 1), [1, 0.55, 0.2]); if (cv === 'carpetFire') I.fire(I.floor(at.clone().add(V3(0, 40, 0))), 160, 4, R * 0.35); } }); G.audio.playAt('S_Launcher', from, 0.2, 0.6); }
      if (S.t > 4) G.scene.remove(S.m); }
    s.ships = s.ships.filter((S) => S.t <= 4); },
  room(I) { for (const S of I.st.ships || []) I.G.scene.remove(S.m); I.st.ships = []; },
};

// buffs the HUD tints the screen for while they last: the colour, strongest first
const TINT = [['frenzy', [255, 70, 25]], ['bloodrage', [200, 20, 20]], ['battlecry', [255, 130, 50]], ['stone', [150, 130, 105]], ['eagle', [255, 205, 90]], ['timewarp', [120, 150, 255]], ['overcharge', [110, 190, 255]], ['ricochet', [255, 205, 90]]];

// ------------------------------------------------------------------ the runtime
export class Spellbook {
  constructor(P) {
    this.P = P; this.G = P.game; this.slots = [null, null, null, null]; this.lv = {}; this.cd = {}; this.bf = {};
    this.st = {}; this.pj = []; this.zones = []; this.timers = []; this.pops = []; this.anims = []; this.lift = null; this.fighting = false; this.dt = 0; this.lowWas = {};
    this.ui = [0, 1, 2, 3].map(() => ({ cast: 0, deny: 0, ready: 0, note: '', noteT: 0 }));
    this.root = new THREE.Group(); this.G.scene.add(this.root);
  }
  // ---- what is in the slots
  have() { const o = {}; for (const k of this.slots) if (k) o[k] = this.lv[k] || 1; return o; }
  keys() { return this.slots.filter(Boolean); }
  lvOf(k) { return k && this.slots.includes(k) ? this.lv[k] || 1 : 0; }
  full() { return this.slots.every(Boolean); }
  maxCd(k) { const sp = SPELL[k]; return sp ? this.P.upCd(k) * (CDK[k] && this.P.alt(CDK[k][0]) ? CDK[k][1] : 1) * (k === 'owl' && this.P.vari('3') === 'owlHawk' ? 2 : 1) * spellCd(sp, this.lvOf(k) || 1) / (1 + (this.P.stat('SpellHaste') || 0)) * Math.max(0.5, 1 - (this.P.stat('SpellCooldown') || 0)) : 1; }   // Quick Hands (character mod): up to a quarter off
  left(k) { return this.cd[k] || 0; }
  ready(k) { return !(this.cd[k] > 0); }
  charge(k) { return 1 - clamp(this.left(k) / this.maxCd(k), 0, 1); }
  buff(k, T) { this.bf[k] = { t: T, T }; }
  on(k) { const b = this.bf[k]; return b && b.t > 0 ? b.t : 0; }
  buffLeft(k) { const b = this.bf[k]; return b && b.t > 0 ? b.t / b.T : 0; }
  tint() { for (const [k, c] of TINT) if (this.on(k) && this.lvOf(k)) return c; return null; }
  // take a spell: into the given slot (giving up what was there), or the first empty one; one you hold goes to full power
  add(k, slot = -1) {
    if (!SPELL[k]) return 0;
    const at = this.slots.indexOf(k);
    if (at >= 0) { this.lv[k] = 2; this.cd[k] = 0; const F = FX[k]; if (F && F.add) F.add(this, 2); this.ui[at].ready = 0.8; return 2; }
    const i = slot >= 0 ? slot : this.slots.indexOf(null); if (i < 0 || i > 3) return 0;
    if (this.slots[i]) this.drop(i);
    this.slots[i] = k; this.lv[k] = 1; this.cd[k] = 0; const F = FX[k]; if (F && F.add) F.add(this, 1); this.ui[i].ready = 0.8; return 1;
  }
  drop(i) { const k = this.slots[i]; if (!k) return; const F = FX[k]; try { if (F && F.room) F.room(this); if (F && F.remove) F.remove(this); } catch (e) { console.error(e); } this.slots[i] = null; delete this.lv[k]; delete this.cd[k]; delete this.bf[k]; }
  note(i, text) { const u = this.ui[i]; u.note = text; u.noteT = 1.1; }
  // ---- key i
  cast(i) {
    const k = this.slots[i], P = this.P; if (P.dead) return false;
    const deny = (why) => { this.ui[i].deny = 0.35; P.play('S_Deny', 0.45, 1.1); if (why) this.note(i, why); return false; };
    if (!k) return deny('EMPTY');
    if (SPELL[k].kind === 'passive') return deny('WORKS BY ITSELF');
    if (!this.ready(k)) return deny('');
    const r = this.go(k);
    if (r !== true) return deny(typeof r === 'string' ? r : 'NO TARGET');
    P.slingT = P.game.time + 3;   // (NOTES 262) Spellslinger
    return true;
  }
  go(k, ctx) {
    const F = FX[k], n = this.lvOf(k); if (!F || !n) return false; let r;
    try { r = F.go(this, n, ctx); } catch (e) { console.error(e); r = false; }
    if (r === false || typeof r === 'string') return r;
    this.cd[k] = this.maxCd(k); const i = this.slots.indexOf(k); if (i >= 0) this.ui[i].cast = 0.5;
    if (this.P.jewel('castReload') && SPELL[k] && SPELL[k].kind === 'active' && this.G.time >= (this.P.castReloadT || 0) && this.P.topUp() > 0) { this.P.castReloadT = this.G.time + [15, 15, 12, 9][this.P.jewelRank('castReload')];   /* (NOTES 218) once every 15 s */ this.P.play('S_MagIn', 0.7, 1.3); this.G.fx.sparks(this.G.vm.muzzleWorld(), UP, [1, 0.85, 0.45], 5); }   // Lantern Ring
    { const vm = this.G.vm, sp = SPELL[k]; if (vm && vm.cast && sp && sp.kind === 'active') { const P = this.P, sl = (CLASS_SPELLS[P.cls && P.cls.id] || []).findIndex((q) => q[0] === k) + 1, v = sl ? P.vari(String(sl)) : '', T = { sentry: 'crate', mines: 'mine', napalm: 'bottle', repair: v === 'repBurst' ? '' : 'medic' }[k];
      vm.cast(FORM_MOVE[v] || SPELL_MOVE[k] || 'push', { boomI: '#ff9a4a', pierceI: '#bfe6ff', mirror: '#cfe6ff', sanct: '#ffe08a', repBurst: '#8affa0', brFist: '#ff4a3a' }[v] || (k === 'imbue' && P.imbue && P.imbue.el ? GUN_ELEM[P.imbue.el].hex : sp.hex), T ? castThing(T) : null); } }   // the cast, in first person (NOTES 139)
    return true;
  }
  // ---- once a frame
  tick(dt) {
    const G = this.G, P = this.P; this.dt = dt;
    for (const u of this.ui) { u.cast = Math.max(0, u.cast - dt); u.deny = Math.max(0, u.deny - dt); u.ready = Math.max(0, u.ready - dt); u.noteT = Math.max(0, u.noteT - dt); }
    this.tickAnims(dt);
    if (!this.keys().length && !this.pj.length && !this.timers.length) { this.root.visible = !P.dead; return; }
    this.fighting = !P.dead && (G.phase === 'Round' || G.abPrev) && G.enemies.some((E) => !E.dead && !E.burrowed && E.pos.distanceToSquared(P.pos) < 2200 * 2200);
    const rc = dt * (P.momCd ? P.momCd() : 1);   // momentum speeds the recharge (player.js)
    for (const k of this.keys()) { if (this.cd[k] > 0) { this.cd[k] = Math.max(0, this.cd[k] - rc); if (this.cd[k] === 0 && this.maxCd(k) >= 6) this.ui[this.slots.indexOf(k)].ready = 0.6; } }
    for (const k in this.bf) { const b = this.bf[k]; if (b.t > 0) b.t = Math.max(0, b.t - dt); }
    for (const T of this.timers) { T.t -= dt; if (T.t <= 0) { T.done = true; try { T.fn(); } catch (e) { console.error(e); } } }
    this.timers = this.timers.filter((T) => !T.done);
    if (!P.dead) {
      for (const k of this.keys()) { const F = FX[k]; if (F && F.tick) { try { F.tick(this, this.lvOf(k), dt); } catch (e) { console.error(e); } } }
      // passives that go by themselves
      for (const k of this.keys()) { const sp = SPELL[k]; if (sp.kind !== 'passive' || !this.ready(k)) continue;
        if (sp.on === 'timer' && this.fighting) this.go(k);
        else if (sp.on === 'low') { const line = FX[k].low || 0.3, below = P.health < P.maxHealth * line; if (below && G.phase === 'Round') this.go(k); } }
    }
    this.tickPj(dt); this.tickZones(dt); this.tickPops(dt);
    if (!P.dead) for (const E of G.enemies) if (!E.dead && E.itFrozen > G.time && Math.random() < dt * 5) G.fx.add({ pos: E.pos.clone().add(V3(rnd(-25, 25), rnd(10, 90), rnd(-25, 25))), life: 0.4, size0: 50, size1: 90, rot: rnd(0, 360), c0: [0.85, 0.95, 1, 0.8], c1: [0.6, 0.85, 1, 0], tex: 'FX_Snow', glow: 0.8 });
    if (!P.dead) for (const E of G.enemies) if (!E.dead && E.warpT > G.time && Math.random() < dt * 8) G.fx.add({ pos: E.pos.clone().add(V3(rnd(-30, 30), rnd(10, 100), rnd(-30, 30))), vel: V3(0, 40, 0), life: 0.5, size0: 14, size1: 30, rot: rnd(0, 360), rotVel: 300, c0: [0.85, 0.7, 1, 0.8], c1: [0.6, 0.4, 1, 0], tex: 'FX_Ring', kind: 'add', glow: 1.2 });   // Warped (Unmoored)
    this.root.visible = !P.dead;
  }
  // ---- what the player tells it
  passive(on, ctx) { for (const k of this.keys()) { const sp = SPELL[k]; if (sp.kind === 'passive' && sp.on === on && this.ready(k)) this.go(k, ctx); } }
  onHurt(dmg) { if (dmg > 0 && !this.P.dead) this.passive('hurt'); }
  reload() { this.passive('reload'); }
  afterBlast(t, at, GP) { this.passive('grenade', { t, at, GP }); }
  room() { for (const k of this.keys()) { const F = FX[k]; if (F && F.room) { try { F.room(this); } catch (e) { console.error(e); } } } for (const P of this.pj) if (P.mesh) this.G.scene.remove(P.mesh); this.pj = []; this.zones = []; this.timers = []; for (const Q of this.pops) this.G.scene.remove(Q.m); this.pops = []; for (const A of this.anims) this.G.scene.remove(A.m); this.anims = []; this.lift = null; }
  // ---- what the timed effects do to your gun, your blade and the hits you take
  rate() { let m = 1; if (this.on('dual') && this.P.vari('4') === 'bottomless') m *= 1.2; if (this.on('unload') && !this.P.vari('1')) m *= 1 + 0.3 * this.P.up('1', 'rate'); if (this.on('qhup')) m *= 1 + this.P.up('3', 'rate') / 100; if (this.on('frenzy')) m *= 1.6; if (this.on('timewarp') && this.lvOf('timewarp') > 1) m *= 1.3; if (this.on('quickhands')) m *= 1.25; if (this.on('qhrate')) m *= 1.4; return m; }
  free() { return !!this.on('frenzy') || !!this.on('unload') || (!!this.on('dual') && this.P.vari('4') === 'bottomless'); }
  pierce() { return (this.P.imbue && this.P.vari('3') === 'pierceI' && this.P.cls.id === 'gunner' ? 3 : 0) + (this.on('overcharge') ? 2 : 0) + (this.on('frenzy') ? 2 : 0) + (this.on('eagle') && this.lvOf('eagle') > 1 ? 2 : 0); }
  pre(C) { const im = this.P.imbue; if (im) { C.mult *= 1 + (im.el ? IMBUE.hit : this.P.vari('3') === 'pierceI' ? IMBUE.needle : 0) * im.k; C.tracer = im.el ? elCol(im.el) : this.P.vari('3') === 'boomI' ? [1, 0.7, 0.35] : [0.75, 0.9, 1]; }
    if (this.on('unload') && this.P.cls.id === 'gunner') { const v = this.P.vari('1'); if (v === 'bstorm') { C.pelletMul = 3; C.mult *= 0.5 * (1 + (this.P.up('1', 'rate') - 1) * 0.4); C.tracer = [1, 0.6, 0.2]; return; } if (v === 'steady') { C.mult *= 1 + 0.25 * this.P.up('1', 'rate'); C.tracer = [0.6, 0.85, 1]; return; } }
    if (this.P.dualFiring) { C.tracer = [1, 0.85, 0.5]; C.mult *= this.P.up('4', 'off'); }
    if (this.on('frenzy')) C.tracer = [1, 0.45, 0.2]; else if (this.on('overcharge')) C.tracer = [0.55, 0.8, 1]; else if (this.on('eagle')) C.tracer = [1, 0.85, 0.4]; else if (this.on('ricochet')) C.tracer = [1, 0.8, 0.45]; if (this.on('eagle')) C.freeCrit = true; }
  hit(h) {
    const G = this.G, E = h.E, P = this.P;
    if (P.cls.id === 'gunner') {
      if (this.on('unload') && P.alt('hotbrass') && this.ok(E)) this.burn(E, P.spellPower() * 0.12, 2);   // Hot Brass
      const im = P.imbue;
      if (im && P.vari('3') === 'boomI' && G.time > (this.st.biX || 0)) { this.st.biX = G.time + 0.04; this.blast(h.at, 170 * P.up('3', 'el'), Math.max(1, h.dealt * IMBUE.burst * im.k), [1, 0.62, 0.3]); G.fx.add({ pos: h.at.clone(), life: 0.25, size0: 50, size1: 210, c0: [1, 0.8, 0.45, 0.9], c1: [1, 0.45, 0.15, 0], tex: 'FX_Ring', kind: 'add', glow: 1.6 }); }   // Blasting Rounds
      if (im && P.alt('arcI') && G.time > (this.st.aiX || 0)) { const nx = this.nearest(E.pos, 500, new Set([E])); if (nx) { this.st.aiX = G.time + 0.05; this.zapTo(h.at, nx, Math.max(1, h.dealt * IMBUE.arc * im.k)); } }   // Arcing Rounds
      if (P.dualFiring && P.alt('ricoD')) { const nx = this.nearest(E.pos, 600, new Set([E])); if (nx) { const at = nx.pos.clone().add(V3(0, (nx.half || 40) * 0.4, 0)); G.fx.tracer(h.at.clone(), at, [1, 0.85, 0.5], 3, 0.07); this.hurt(nx, Math.max(h.dealt * 0.7, 1), at, at.clone().sub(h.at).normalize(), [1, 0.85, 0.5]); } }   // Carom
    }
    if (P.cls.id === 'gunslinger' && P.deadeyeT > 0 && P.alt('deMark') && !E.dead) { E.markUntil = G.time + 4; E.markAmt = Math.max(E.markAmt || 0, 0.15); }   // (NOTES 302) Called Shot
    if (this.on('overcharge')) { if (!E.isBoss && !E.dead) { this.stun(E, 0.6); this.knock(E, flat(h.dir || V3()).multiplyScalar(260).add(V3(0, 220, 0))); }
      if (this.lvOf('overcharge') > 1 && G.time > (this.st.ocX || 0)) { this.st.ocX = G.time + 0.07; this.blast(h.at, 150, this.ref() * 0.35, ZAP); } }
    if (this.on('frenzy') && this.lvOf('frenzy') > 1 && G.time > (this.st.fzX || 0)) { this.st.fzX = G.time + 0.07; this.blast(h.at, 150, this.ref() * 0.35, [1, 0.45, 0.2]); }
    if (this.on('ricochet')) {
      const rv = P.vari('2'), hops = (this.lvOf('ricochet') > 1 ? 2 : 1) + (rv === 'ricWide' ? 2 : 0), done = new Set([E]); let from = h.at.clone(), src = E, amt = Math.max(h.dealt * 0.7, this.ref() * 0.12) * P.up('2', 'dmg') * (rv === 'ricWide' ? 0.5 : 1);   // (NOTES 302) Scattershot, Long Bounce
      for (let j = 0; j < hops; j++) { const nx = this.nearest(src.pos, (rv === 'ricLong' ? 1300 : 650) * P.up('2', 'reach'), done); if (!nx) break; done.add(nx); const at = nx.pos.clone().add(V3(0, (nx.half || 40) * 0.4, 0));
        if (P.alt('ricFire')) this.burn(nx, amt * 0.3, 3); if (P.alt('ricSlow')) this.chill(nx, 0.3, 2);
        if (G.time > (this.st.rcFx || 0)) { this.st.rcFx = G.time + 0.03; G.fx.tracer(from, at, [1, 0.8, 0.45], 3, 0.07); }
        this.hurt(nx, amt, at, at.clone().sub(from).normalize(), [1, 0.8, 0.45]); from = at; src = nx; amt *= 0.8; }
      if (G.time > (this.st.rcSnd || 0)) { this.st.rcSnd = G.time + 0.1; G.audio.playAt('S_Ricochet', h.at, 0.35, 1.2 + Math.random() * 0.3); } }
  }
  taken() { let m = 1; if (this.on('dual') && this.P.alt('nerves')) m *= 0.75;
    { const P = this.P; if (this.on('whirlwind') && P.alt('wwDeflect')) m *= 0.75; if ((this.on('bloodrage') || this.on('brfist')) && P.alt('brArmor')) m *= 0.7; if (this.st.rep && P.vari('3') === 'repShield') m *= 0.7; } /* (NOTES 302) */ if (this.on('stone')) m *= this.lvOf('stone') > 1 ? 0.3 : 0.5; if (this.on('battlecry')) m *= this.lvOf('battlecry') > 1 ? 0.4 : 1 - 0.4 * this.P.up('3', 'guard'); return m; }
  meleeMult() { return this.on('bloodrage') ? (this.lvOf('bloodrage') > 1 ? 3 : 2) * this.P.up('4', 'dmg') * (this.P.vari('4') === 'brLong' ? 0.75 : 1) : 1; }
  meleeHit() { if (this.on('bloodrage')) this.P.combatHeal(this.P.maxHealth * 0.02 * this.P.up('4', 'heal')); }
  // ---- helpers the spells share
  ref() { return zombieHealth(Math.max(1, this.G.round || 1)); }
  ok(E) { return !!E && !E.dead && !E.burrowed && !E.emerging; }
  near(at, r, skip) { const out = []; for (const E of this.G.enemies) { if (!this.ok(E) || E === skip || (skip instanceof Set && skip.has(E))) continue; const d = E.pos.distanceTo(at); if (d < r + (E.radius || 30)) out.push([d, E]); } out.sort((a, b) => a[0] - b[0]); return out.map((x) => x[1]); }
  nearest(at, r, skip) { return this.near(at, r, skip)[0] || null; }
  seen(from, E) { const to = E.pos.clone().add(V3(0, (E.half || 40) * 0.5, 0)), v = to.clone().sub(from), d = v.length(); if (d < 1) return true; const w = this.G.phys.raycast(from, v.normalize(), Math.max(1, d - (E.radius || 30))); return !w; }
  // the enemy you are aiming at: the one nearest the middle of the screen within `cone` radians and `max` units, that you can see
  aimTarget(max = 2000, cone = 0.2, skip, test) {
    const e = this.P.eye(), d = this.aimDir(); let best = null, bs = Infinity;
    for (const E of this.G.enemies) { if (!this.ok(E) || (skip && skip.has(E)) || (test && !test(E))) continue; const v = E.pos.clone().sub(e), dist = v.length(); if (dist > max) continue;
      const ang = Math.acos(clamp(v.dot(d) / Math.max(1, dist), -1, 1)); if (ang > cone + Math.atan2(E.radius || 30, Math.max(1, dist))) continue; const sc = ang * 1000 + dist * 0.05; if (sc < bs && this.seen(e, E)) { bs = sc; best = E; } }
    return best;
  }
  // every enemy in front of you that you can see, nearest the middle of the screen first
  inView(max = 2500, cone = 0.9) {
    const e = this.P.eye(), d = this.aimDir(), out = [];
    for (const E of this.G.enemies) { if (!this.ok(E)) continue; const v = E.pos.clone().sub(e), dist = v.length(); if (dist > max) continue; const ang = Math.acos(clamp(v.dot(d) / Math.max(1, dist), -1, 1)); if (ang > cone) continue; if (!this.seen(e, E)) continue; out.push([ang + dist / 20000, E]); }
    out.sort((a, b) => a[0] - b[0]); return out.map((x) => x[1]);
  }
  // soft: a hit that comes round many times a second (saws, a beam, chains) makes the enemy flinch without the white flash
  hurt(E, amt, at, dir, col, soft = false) {
    if (!this.ok(E) || !(amt > 0)) return 0; const P = this.P, G = this.G; if (E.warpT > G.time) amt *= 1.3;
    if (P.jewel('spellCrit') && Math.random() < Math.min(0.75, 0.05 + P.stat('CritChance'))) { amt *= 1.5 + 0.25 * (P.jewelRank('spellCrit') - 1) + P.stat('CritDamage'); col = [1, 0.85, 0.2]; }   // Hill Amulet: spells crit
    if (E.weakN > 0) { if (G.time - (E.weakT || -99) <= WEAK_LAST) { const k = 1 + WEAK_PER * E.weakN; amt *= k; col = [0.78, 0.52, 1]; G.hud.floater(E.pos.clone().add(V3(0, 90, 0)), `WEAKENED x${k.toFixed(1)}`, [0.78, 0.52, 1], 1.1); G.fx.ring(E.pos.clone().add(V3(0, 40, 0)), 110, [0.7, 0.42, 1], 0.45); } E.weakN = 0; }   // Weaken (NOTES 164): the stacks are used up for extra damage
    if (soft) E.dotHit = true; this.hurting = true;
    try { const d = P.dealDamage(E, amt, at || E.pos.clone(), dir || V3(), false, 0, true, 0, 0, 0, 0, col || [1, 0.8, 0.5]);
      if (d > 0 && !E.dead && P.jewel('spellElems') && G.time > (E.seT || 0)) { E.seT = G.time + 0.3; P.procDepth++; try { P.runProcs('OnHit', E, at || E.pos.clone(), d, 0.25 * (1 + P.jewelRank('spellElems'))); } finally { P.procDepth--; } }   // Wildwood Amulet: spells set off the gun's elements
      return d; } finally { if (soft) E.dotHit = false; this.hurting = false; } }
  blast(at, r, amt, col) { this.P.explodeAt(at, r, amt, 0, true, false, col || [1, 0.55, 0.2], null); }
  burn(E, dps, t = 3) { if (this.ok(E)) E.applyBurn(dps, t); }
  chill(E, s, t) { if (this.ok(E)) E.applySlow(E.isBoss ? Math.min(s, 0.35) : s, t); }
  bleed(E, total) { if (this.ok(E)) E.applyBleed(total); }
  shock(E) { if (this.ok(E)) E.shockT = this.G.time + 3; }
  stun(E, t) { if (this.ok(E)) this.P.stun(E, t); }
  freeze(E, t) { if (!this.ok(E)) return; if (E.isBoss) { this.chill(E, 0.35, t); return; } E.itFrozen = this.G.time + t; this.P.stun(E, t); E.applySlow(0.95, t); if (this.G.time - (E.frzFx || -9) > 0.6) { E.frzFx = this.G.time; this.G.fx.partHit('ice', E.pos); } }
  knock(E, v) { if (this.ok(E) && !E.isBoss) E.applyKnock(v); }
  zapTo(from, E, dmg) { const G = this.G; G.fx.arc(from, E.pos, ZAP); this.hurt(E, dmg, E.pos, null, [0.6, 0.85, 1]); this.shock(E); G.fx.partHit('shock', E.pos.clone().add(V3(0, 20, 0))); }
  aimDir() { const d = V3(); this.G.camera.getWorldDirection(d); return d; }
  aimAt(max = 2600) { const e = this.P.eye(), d = this.aimDir(); let p = null; try { p = this.P.aimPoint(e, d); } catch (x) { p = null; } if (!p || p.distanceTo(e) > max) p = e.clone().addScaledVector(d, max); return p; }
  aimWall(max = 2600) { const e = this.P.eye(), d = this.aimDir(), w = this.G.phys.raycast(e, d, max); return e.clone().addScaledVector(d, w ? Math.max(60, w.distance - 30) : max); }   // where you aim, ignoring enemies: walls only
  hand() { const vm = this.G.vm, h = vm && vm.castPoint ? vm.castPoint() : null; if (h) return h;   /* (NOTES 425) out of the hand itself while the arm is up */ const e = this.P.eye(), d = this.aimDir(); return e.addScaledVector(d, 40).add(V3(-d.z * 18, -24, d.x * 18)); }
  feet() { return this.floor(this.P.pos.clone()); }
  floor(p) { const g = this.G.fx.groundY(p.clone().add(V3(0, 10, 0)), 1200); return V3(p.x, g > -1e8 ? g + 2 : p.y - 80, p.z); }
  after(t, fn) { this.timers.push({ t, fn }); }
  flame(p, s = 1, up = 1) { this.G.fx.add({ pos: p.clone(), vel: V3(rnd(-25, 25), rnd(70, 170) * up, rnd(-25, 25)), drag: 1, life: rnd(0.3, 0.5), size0: 28 * s, size1: 12 * s, rot: rnd(-15, 15), c0: [1, 0.85, 0.45, 1], c1: [1, 0.3, 0.05, 1], fadeOut: 0.5, tex: Math.random() < 0.5 ? 'FX_Flame' : 'FX_FlameUp', glow: 1.3 }); }
  fire(at, r, t, dps) { const G = this.G; this.zone({ at: at.clone(), r, t, every: 0.3, hit: (E) => this.burn(E, dps, 1.2), fx: (Z) => { if (Math.random() < 0.6) this.flame(Z.at.clone().add(V3(rnd(-Z.r, Z.r) * 0.5, 0, rnd(-Z.r, Z.r) * 0.5)), 1.1); } }); if (Math.random() < 0.5) G.fx.decal('FX_Scorch', at.clone().add(V3(0, 2, 0)), UP, r * 1.1, [1, 1, 1, 0.7], t + 2); }
  rayFirst(from, dir, len) { const G = this.G; let best = null, bt = len; for (const E of G.enemies) { if (!this.ok(E)) continue; const t = G.rayEnemy(from, dir, len, E, 6); if (t !== null && t < bt) { bt = t; best = E; } } const wall = G.phys.raycast(from, dir, len); if (wall && wall.distance < bt) return { E: null, at: wall.point.clone() }; return best ? { E: best, at: from.clone().addScaledVector(dir, bt) } : null; }
  hitAlong(P, dmg) { for (const E of this.near(P.pos, P.r + 10)) { if (P.hit.has(E)) continue; P.hit.add(E); this.hurt(E, dmg, P.pos.clone(), null, [1, 0.85, 0.55]); this.G.fx.sparks(P.pos.clone(), UP, [1, 0.85, 0.55], 4); } }
  zone(Z) { Z.z = 0; Z.f = 0; this.zones.push(Z); return Z; }
  tickZones(dt) { for (const Z of this.zones) { Z.t -= dt; Z.z -= dt; if (Z.move) Z.move(Z, dt); if (Z.fx) { Z.f -= dt; if (Z.f <= 0) { Z.f = 0.06; Z.fx(Z); } } if (Z.z <= 0) { Z.z = Z.every || 0.3; if (Z.hit) for (const E of this.near(Z.at.clone().add(V3(0, 40, 0)), Z.r)) Z.hit(E); } } this.zones = this.zones.filter((Z) => Z.t > 0); }
  pop(m, at, rise, hold, sink) { m.position.copy(at); m.scale.set(1, 0.01, 1); this.G.scene.add(m); this.pops.push({ m, t: 0, rise, hold, sink }); }
  tickPops(dt) { for (const Q of this.pops) { Q.t += dt; const k = Q.t < Q.rise ? Q.t / Q.rise : Q.t < Q.rise + Q.hold ? 1 : 1 - (Q.t - Q.rise - Q.hold) / Q.sink; Q.m.scale.set(1, Math.max(0.01, k), 1); if (k <= 0) { this.G.scene.remove(Q.m); Q.done = true; } } this.pops = this.pops.filter((Q) => !Q.done); }
  // a mesh that plays itself out: upd(m, k 0..1, dt) each frame for T seconds, then it is taken away
  anim(m, T, upd) { this.G.scene.add(m); this.anims.push({ m, t: 0, T, upd }); }
  tickAnims(dt) { if (!this.anims.length) return; for (const A of this.anims) { A.t += dt; const k = Math.min(1, A.t / A.T); try { A.upd(A.m, k, dt); } catch (e) { console.error(e); } if (k >= 1) { this.G.scene.remove(A.m); A.done = true; } } this.anims = this.anims.filter((A) => !A.done); }
  // the Mage's Warping Blast (NOTES 154): folds of bent air roll out of the palm and twist as they go
  warpFx(at, f, reach, arc, K = 1) {
    const G = this.G, P = this.P, eye = P.eye(), base = eye.clone().addScaledVector(f, 110).add(V3(0, -16, 0)), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, -1), f);
    for (let i = 0; i < 4; i++) {
      const g = grp(), t = new THREE.Mesh(geoOf('warp', () => new THREE.TorusGeometry(1, 0.08, 6, 40)), addMat(i % 2 ? ARCL : ARC, 0.35).clone()); g.add(t);
      const t2 = new THREE.Mesh(geoOf('warp2', () => new THREE.TorusGeometry(1, 0.22, 6, 40)), addMat([0.55, 0.35, 1], 0.1).clone()); g.add(t2); g.quaternion.copy(q);
      const delay = i * 0.06, spin = (i % 2 ? 1 : -1) * 5, wide = Math.tan(Math.min(170, arc) / 2 * Math.PI / 180);
      this.anim(g, 0.42 + delay, (m, k) => { const u = Math.max(0, (k * (0.42 + delay) - delay) / 0.42); m.visible = u > 0; const d = reach * 0.85 * u, w = Math.max(6, 20 + d * wide * 0.8);
        m.position.copy(base).addScaledVector(f, d); m.scale.set(w, w * (0.55 + 0.2 * Math.sin(u * 9 + i)), w); m.rotateZ(spin * 0.016); t.material.opacity = 0.35 * K * (1 - u) * Math.min(1, u * 4); t2.material.opacity = 0.1 * K * (1 - u) * Math.min(1, u * 4); });
    }
    for (let j = 0; j < 14; j++) { const d = f.clone().applyAxisAngle(UP, rnd(-0.6, 0.6)).add(V3(0, rnd(-0.15, 0.25), 0)).normalize(); G.fx.add({ pos: base.clone().addScaledVector(d, 60), vel: d.multiplyScalar(rnd(900, 1500)), drag: 3, life: 0.35, size0: 14, size1: 40, rot: rnd(0, 360), rotVel: rnd(-400, 400), c0: [0.85, 0.75, 1, 0.5], c1: [0.55, 0.35, 1, 0], tex: 'FX_Ring', kind: 'add', glow: 1 }); }
    G.fx.flash(base.clone().addScaledVector(f, 80), ARC, 140, 0.1, true); P.play('S_Phase', 0.35, 1.8); P.play('S_Energy', 0.6, 0.7);
  }
  // Point Blank: a short, hard cone of brass-coloured force and sparks
  palmFx(at, f, reach) {
    const G = this.G, P = this.P, base = P.eye().addScaledVector(f, 70).add(V3(0, -20, 0));
    for (let j = 0; j < 20; j++) { const d = f.clone().applyAxisAngle(UP, rnd(-0.4, 0.4)).add(V3(0, rnd(-0.12, 0.18), 0)).normalize(); G.fx.add({ mode: 'streak', axis: d.clone(), pos: base.clone(), vel: d.multiplyScalar(rnd(1100, 1700)), drag: 4, life: 0.22, size0: 10, size1: 4, stretch: 4, c0: [1, 0.9, 0.5, 1], c1: [1, 0.6, 0.2, 0], tex: 'FX_Spark', kind: 'add', glow: 2 }); }
    G.fx.add({ pos: base.clone().addScaledVector(f, 80), life: 0.18, size0: 80, size1: 220, c0: [1, 0.9, 0.6, 0.8], c1: [1, 0.6, 0.2, 0], tex: 'FX_Shock', kind: 'add', glow: 2 }); G.fx.flash(base.clone(), [1, 0.85, 0.5], 160, 0.1, true); P.play('S_Shotgun', 0.5, 1.3);
  }
  // Shrapnel: six brass shards out of the blast, each going through enemies
  shrapnel(f) {
    const G = this.G, P = this.P, e = P.eye();
    for (let k = 0; k < 6; k++) { const d = f.clone().applyAxisAngle(UP, (k - 2.5) * 0.09).add(V3(0, rnd(-0.04, 0.06), 0)).normalize(), m = grp(); mk(m, 3, 0, 0, 0, 7, 22, 4, BRASS, 0.6, -Math.PI / 2); mk(m, 0, 0, 0, 8, 5, 3, 10, BRASSD, 0.3);
      this.shoot({ pos: e.clone().addScaledVector(d, 60).add(V3(0, -14, 0)), vel: d.multiplyScalar(2600), mesh: m, r: 12, life: 0.8, gravity: 0.05, pierce: 3, spin: 30,
        onHit: (E, at) => { this.hurt(E, P.spellPower() * 0.4, at, null, [1, 0.8, 0.4]); G.fx.sparks(at, UP, [1, 0.85, 0.5], 4); } }); }
    P.play('S_Ricochet', 0.5, 1.6);
  }
  // Implosion: the folds roll inward from the edge of the cone to a point in front of you, and the air there snaps shut
  implodeFx(at, f, reach, arc, K = 1) {
    const G = this.G, P = this.P, eye = P.eye(), pt = eye.clone().addScaledVector(f, reach * 0.55 + 40).add(V3(0, -30, 0)), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, -1), f), wide = Math.tan(Math.min(170, arc) / 2 * Math.PI / 180);
    for (let i = 0; i < 4; i++) {
      const g = grp(), t = new THREE.Mesh(geoOf('warpT', () => new THREE.TorusGeometry(1, 0.05, 6, 40)), addMat(i % 2 ? ARCL : ARC, 0.4).clone()); g.add(t); g.quaternion.copy(q); const delay = i * 0.05;
      this.anim(g, 0.35 + delay, (m, k) => { const u = Math.max(0, (k * (0.35 + delay) - delay) / 0.35); m.visible = u > 0; const w = Math.max(3, (1 - u) * (30 + reach * 0.32 * wide)); m.position.copy(pt); m.scale.set(w, w * 0.7, w); m.rotateZ(0.05); t.material.opacity = 0.22 * K * Math.min(1, u * 3) * (1 - u * 0.5); });
    }
    for (let j = 0; j < 18; j++) { const a = j / 18 * TAU, off = V3(Math.cos(a) * 1, Math.sin(a) * 0.6, 0).applyQuaternion(q).multiplyScalar(rnd(140, 240)); G.fx.add({ pos: pt.clone().add(off), vel: off.clone().multiplyScalar(-3.2), drag: 1, life: 0.3, size0: 18, size1: 4, c0: [0.9, 0.8, 1, 0.9 * K], c1: [0.6, 0.4, 1, 0], tex: 'FX_Glow', kind: 'add', glow: 1.4 }); }
    this.after(0.32, () => { G.fx.flash(pt.clone(), ARC, 220, 0.14, true); G.fx.add({ pos: pt.clone(), life: 0.3, size0: 160, size1: 20, c0: [0.95, 0.85, 1, 0.9 * K], c1: [0.6, 0.4, 1, 0], tex: 'FX_Ring', kind: 'add', glow: 2 }); G.audio.playAt('S_Phase', pt, 0.4 * K, 2.2); });
    P.play('S_Energy', 0.6 * K, 0.6);
  }
  // Blink Blast: you twist out of one place and into another
  blinkFx(a, b) {
    const G = this.G;
    for (const [p, out] of [[a, false], [b, true]]) for (let j = 0; j < 22; j++) { const v = V3(rnd(-1, 1), rnd(-0.5, 1.2), rnd(-1, 1)).normalize(), at = p.clone().add(V3(0, rnd(-60, 50), 0));
      G.fx.add({ pos: out ? at.clone() : at.clone().addScaledVector(v, 70), vel: v.multiplyScalar(out ? 260 : -200), drag: 2, life: 0.4, size0: out ? 10 : 22, size1: out ? 24 : 4, c0: [0.9, 0.8, 1, 0.9], c1: [0.6, 0.4, 1, 0], tex: 'FX_Glow', kind: 'add', glow: 1.5 }); }
    for (let k = 1; k < 6; k++) G.fx.add({ pos: a.clone().lerp(b, k / 6).add(V3(0, -10, 0)), life: 0.25, size0: 70, size1: 20, rot: rnd(0, 360), rotVel: 500, c0: [0.75, 0.6, 1, 0.5], c1: [0.6, 0.4, 1, 0], tex: 'FX_Ring', kind: 'add', glow: 1.2 });
    this.P.play('S_Blink', 0.9, 0.9); this.P.play('S_Phase', 0.3, 2);
  }
  // a ring of bent air all round a point (Blink Blast's landing)
  ringWarp(at, reach, K = 1) {
    const G = this.G, base = at.clone().add(V3(0, -40, 0));
    for (let i = 0; i < 3; i++) { const g = grp(), t = new THREE.Mesh(geoOf('warp', () => new THREE.TorusGeometry(1, 0.08, 6, 40)), addMat(i % 2 ? ARCL : ARC, 0.4).clone()); g.add(t); t.rotation.x = Math.PI / 2; const delay = i * 0.06;
      this.anim(g, 0.45 + delay, (m, k) => { const u = Math.max(0, (k * (0.45 + delay) - delay) / 0.45); m.visible = u > 0; const w = 30 + reach * u; m.position.copy(base).add(V3(0, 20 * Math.sin(u * 6 + i), 0)); m.scale.set(w, w, w * (1 + 0.2 * Math.sin(u * 9))); m.rotation.y += 0.08; t.material.opacity = 0.4 * K * (1 - u); }); }
    G.fx.flash(at.clone(), ARC, 220 * K, 0.14, true); this.P.addShake(0.2 * K);
  }
  // spells hurt a Warped enemy (Unmoored) 30% more, and a few motes drift off it
  onKill(E) { if (this.on('wild') && this.st.wild && this.P.alt('feast') && (this.st.wild.extra || 0) < 3) { this.st.wild.extra = (this.st.wild.extra || 0) + 0.25; const b = this.bf.wild; if (b) { b.t += 0.25; b.T += 0.25; } this.G.hud.floater(this.P.eye().add(this.aimDir().multiplyScalar(140)).add(V3(0, 30, 0)), '+0.25s', [1, 0.6, 0.9], 0.6); } }
  // Arcane Bubble: a blow lands on the skin and rings off it
  bubbleHit(src) {
    const G = this.G, P = this.P, B = this.st.bub; if (!B || G.time < (this.st.bubFx || 0)) return; this.st.bubFx = G.time + 0.08;
    const from = src && src.pos ? src.pos.clone() : P.eye().add(this.aimDir().multiplyScalar(100)), v = from.sub(P.pos); v.y *= 0.4; const u = v.lengthSq() > 1 ? v.normalize() : V3(0, 0, -1), at = P.pos.clone().addScaledVector(u, 108).add(V3(0, 10, 0));
    G.fx.add({ pos: at, life: 0.3, size0: 40, size1: 140, c0: [0.95, 0.85, 1, 1], c1: [0.6, 0.4, 1, 0], tex: 'FX_Ring', kind: 'add', glow: 2.2 }); G.fx.sparks(at, u, ARCL, 6);
    B.m.userData.skin.material.opacity = 0.45; P.play('S_Shield', 0.45, 1.5, 0.05);
    if (P.alt('feed')) P.combatShield(P.maxHealth * 0.04);   // Drinking Skin: a little shield per blow stopped (combatShield keeps it from running away)
    if (B.mirror && src && src.pos && this.ok(src) && G.time > (src.mirT || 0)) { src.mirT = G.time + 0.3; const to = src.pos.clone().add(V3(0, (src.half || 40) * 0.6, 0));   // Mirror Skin: the blow goes back the way it came
      G.fx.beam(at.clone(), to, [0.9, 0.95, 1], 14, 0.12, false); G.fx.beam(at.clone(), to, [0.75, 0.6, 1], 30, 0.1, false); G.fx.sparks(to, u.clone().negate(), [1, 1, 1], 8);
      this.hurt(src, SP(this) * 1.0, to, u.clone().negate(), [0.9, 0.95, 1]); this.knock(src, u.clone().multiplyScalar(-400).add(V3(0, 120, 0))); G.audio.playAt('S_Ricochet', to, 0.5, 0.9); }
  }
  inSanct() { return FX.bubble.inSanct(this); }
  // ---- the spells' own projectiles
  shoot(o) { const P = Object.assign({ age: 0, r: 14, life: 3, gravity: 0, pierce: 0, homing: 0, target: null, seek: 0, hit: new Set(), done: false, face: true, tz: 0 }, o); if (P.mesh) { P.mesh.position.copy(P.pos); this.G.scene.add(P.mesh); } this.pj.push(P); return P; }
  lob(from, to, T, o) { const g = 980 * (o.gravity || 1), d = to.clone().sub(from), vel = V3(d.x / T, (d.y + 0.5 * g * T * T) / T, d.z / T); return this.shoot(Object.assign({ pos: from.clone(), vel, gravity: o.gravity || 1, life: T + 0.6, face: true }, o)); }
  endPj(P, at, why, E) { if (P.done) return; P.done = true; if (P.mesh) this.G.scene.remove(P.mesh); if (P.onEnd) { try { P.onEnd(at, P, why, E); } catch (e) { console.error(e); } } }
  tickPj(dt) {
    const G = this.G;
    for (const P of this.pj) {
      if (P.done) continue;
      P.age += dt; if (P.grow && P.mesh) { if (P.sc0 === undefined) P.sc0 = P.mesh.scale.x; const k = Math.min(1, P.age / 0.17); P.mesh.scale.setScalar(P.sc0 * (P.grow + (1 - P.grow) * k * (2 - k))); }   /* (NOTES 425) as small as it was in the hand, full size a moment later */
      if (P.trail) { P.tz -= dt; if (P.tz <= 0) { P.tz = P.trail[0]; P.trail[1](P); } }
      if (P.onTick) { const own = P.onTick(P, dt); if (P.done) continue; if (own === true) { if (P.age >= P.life) this.endPj(P, P.pos.clone(), 'time'); else this.place(P, dt); continue; } }
      if (P.age >= P.life) { this.endPj(P, P.pos.clone(), 'time'); continue; }
      if (P.homing > 0) { if (!this.ok(P.target) && P.seek) P.target = this.nearest(P.pos, P.seek, P.hit); if (this.ok(P.target)) { const sp = P.vel.length(), want = P.target.pos.clone().sub(P.pos).normalize().multiplyScalar(sp); P.vel.lerp(want, Math.min(1, dt * P.homing)).setLength(sp); } }
      P.vel.y -= 980 * P.gravity * dt;
      const start = P.pos.clone(), step = P.vel.clone().multiplyScalar(dt), len = step.length(); if (len < 1e-4) { this.place(P, dt); continue; }
      const dir = step.clone().divideScalar(len);
      let ended = false;
      if (P.onHit) {
        const hits = []; for (const E of G.enemies) { if (!this.ok(E) || P.hit.has(E)) continue; const t = G.rayEnemy(start, dir, len, E, P.r); if (t !== null) hits.push([t, E]); }
        hits.sort((a, b) => a[0] - b[0]);
        for (const [t, E] of hits) { const at = start.clone().addScaledVector(dir, t); P.hit.add(E); let keep; try { keep = P.onHit(E, at, P); } catch (e) { console.error(e); } if (P.done) { ended = true; break; } if (keep === true) continue; if (P.pierce > 0) { P.pierce--; continue; } this.endPj(P, at, 'hit', E); ended = true; break; }
      }
      if (ended) continue;
      const wall = G.phys.raycast(start, dir, len + P.r * 0.5);
      if (wall) { this.endPj(P, wall.point.clone().addScaledVector(wall.normal, 6), 'wall'); continue; }
      P.pos.add(step);
      if (P.gravity > 0 && P.vel.y < 0) { const gy = G.fx.groundY(P.pos.clone().add(V3(0, 60, 0)), 300); if (gy > -1e8 && P.pos.y <= gy + 4) { P.pos.y = gy + 4; this.endPj(P, P.pos.clone(), 'ground'); continue; } }
      this.place(P, dt);
    }
    this.pj = this.pj.filter((P) => !P.done);
  }
  place(P, dt) { if (!P.mesh) return; P.mesh.position.copy(P.pos); if (P.spinY) P.mesh.rotation.y += P.spinY * dt; else if (P.face && P.vel.lengthSq() > 1) { P.mesh.quaternion.setFromUnitVectors(V3(0, 0, -1), P.vel.clone().normalize()); if (P.spin) P.mesh.rotateZ(P.spin * P.age); } else if (P.spin) P.mesh.rotation.x += P.spin * dt; }
}
