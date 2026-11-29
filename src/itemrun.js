// What the room chest's items do (items.js says what they are). One RunItems per player: it holds which items you have
// and at what stage, the things they put in the world (drones, saws, mines, coils, the dragon...) and their own small
// projectiles. The player calls in at the moments that matter (a shot, a hit, a reload, a dash, a slide, being hurt, a
// grenade, a swing, the class ability, a swap) and once a frame. Item damage is pitched against a basic enemy's health at
// the depth you are at (ref), so an item keeps its bite all the way down; it goes through dealDamage as a proc, so it
// never triggers gun effects or other items' hit effects. Nothing here heals, and nothing goes off on a kill.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM } from './world.js';
import { zombieHealth } from './data.js';
import { GRENADES } from './grenades.js';
import { ITEM } from './items.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V3(0, 1, 0);
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const flat = (v) => { const f = V3(v.x, 0, v.z); return f.lengthSq() > 1e-6 ? f.normalize() : V3(0, 0, -1); };
const GEO = PRIM.GEOS;   // 0 box, 1 cylinder, 2 sphere, 3 cone, 7 octagon, 8 ring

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
const FIRE = [1, 0.5, 0.12], ICE = [0.6, 0.88, 1], ZAP = [0.6, 0.82, 1], BONE = [0.95, 0.9, 0.8], VINE = [0.28, 0.42, 0.14];

const M = {
  dart() { const g = grp(); mk(g, 1, 0, 0, 0, 2.2, 16, 2.2, BRASS, 0.2, Math.PI / 2); mk(g, 3, 0, 0, -10, 3, 6, 3, STEEL, 0.3, -Math.PI / 2); mk(g, 2, 0, 0, 8, 5, 5, 7, [1, 0.75, 0.3], 2.2); return g; },
  rocket() { const g = grp(); mk(g, 1, 0, 0, 0, 5, 20, 5, STEEL, 0.1, Math.PI / 2); mk(g, 3, 0, 0, -13, 5, 7, 5, [0.85, 0.2, 0.15], 0.4, -Math.PI / 2); for (const a of [0, 2.1, 4.2]) mk(g, 0, Math.cos(a) * 3.5, Math.sin(a) * 3.5, 8, 1, 5, 6, BRASSD, 0, 0, 0, a); mk(g, 2, 0, 0, 11, 6, 6, 6, [1, 0.7, 0.3], 2.4); return g; },
  knife() { const g = grp(); mk(g, 0, 0, 0, -10, 3.4, 0.8, 18, [0.86, 0.9, 0.95], 0.6); mk(g, 3, 0, 0, -21, 3.4, 5, 0.8, [0.95, 0.98, 1], 0.7, -Math.PI / 2); mk(g, 0, 0, 0, 0, 9, 1.6, 2, BRASS, 0.2); mk(g, 1, 0, 0, 6, 2.4, 10, 2.4, [0.2, 0.12, 0.1], 0, Math.PI / 2); return g; },
  mag() { const g = grp(); mk(g, 0, 0, 0, 0, 9, 20, 6, BRASSD, 0.2); mk(g, 0, 0, 10, 0, 7, 2, 5, [0.9, 0.7, 0.3], 0.3); mk(g, 2, 0, 12, 0, 7, 7, 7, [1, 0.55, 0.15], 2.6); return g; },
  top() { const g = grp(); mk(g, 3, 0, -6, 0, 26, 16, 26, BRASS, 0.3, Math.PI); mk(g, 1, 0, 3, 0, 30, 3, 30, BRASSD, 0.2); mk(g, 1, 0, 8, 0, 4, 12, 4, [0.6, 0.2, 0.15], 0.2); mk(g, 1, 0, 3, 0, 31, 1.2, 31, [1, 0.8, 0.4], 1.6); return g; },
  flare() { const g = grp(); mk(g, 1, 0, 0, 3, 4, 16, 4, [0.75, 0.12, 0.1], 0.3, Math.PI / 2); mk(g, 2, 0, 0, -7, 9, 9, 9, [1, 0.3, 0.2], 3); return g; },
  seed() { const g = grp(); mk(g, 2, 0, 0, 0, 10, 13, 10, [0.42, 0.28, 0.12], 0.1); mk(g, 3, 0, 9, 0, 3, 6, 3, VINE, 0.3); return g; },
  shell() { const g = grp(); mk(g, 1, 0, 0, 0, 10, 22, 10, STEELD, 0.1, Math.PI / 2); mk(g, 2, 0, 0, -11, 10, 10, 12, STEELD, 0.1); mk(g, 1, 0, 0, -2, 10.6, 3, 10.6, BRASS, 0.3, Math.PI / 2); for (const a of [0, 1.57, 3.14, 4.71]) mk(g, 0, Math.cos(a) * 5, Math.sin(a) * 5, 12, 1, 7, 8, IRON, 0, 0, 0, a); return g; },
  bomb() { const g = grp(); mk(g, 2, 0, 0, 0, 22, 22, 26, IRON, 0.05); mk(g, 1, 0, 0, 13, 9, 6, 9, BRASSD, 0.1, Math.PI / 2); for (const a of [0, 1.57, 3.14, 4.71]) mk(g, 0, Math.cos(a) * 6, Math.sin(a) * 6, 16, 1.2, 8, 9, [0.6, 0.15, 0.12], 0.2, 0, 0, a); return g; },
  bomblet() { const g = grp(); mk(g, 2, 0, 0, 0, 12, 12, 12, [0.24, 0.24, 0.22], 0.05); mk(g, 1, 0, 7, 0, 4, 3, 4, [0.85, 0.2, 0.15], 0.8); return g; },
  lance() { const g = grp(); mk(g, 3, 0, 0, -26, 9, 34, 9, [0.75, 0.95, 1], 1.1, -Math.PI / 2); mk(g, 3, 0, 0, 10, 9, 38, 9, [0.5, 0.8, 1], 0.9, Math.PI / 2); mk(g, 3, 0, 0, -18, 26, 40, 26, addMat(ICE, 0.25), 0, -Math.PI / 2); return g; },
  boomer(big) { const g = grp(), s = big ? 1.35 : 1; for (const k of [-1, 1]) { const a = mk(g, 0, k * 13 * s, 0, 4 * s, 30 * s, 3.2, 8 * s, [0.6, 0.38, 0.18], 0.15, 0, k * 0.62, 0); mk(a, 0, 0.42, 0.6, 0, 0.16, 0.5, 1.1, BRASS, 0.4); } mk(g, 2, 0, 0, -3 * s, 9 * s, 4, 9 * s, BRASS, 0.5); return g; },
  comet() { const g = grp(); mk(g, 2, 0, 0, 0, 26, 26, 26, [1, 0.6, 0.2], 3); mk(g, 2, 0, 0, 6, 56, 56, 70, addMat([1, 0.45, 0.1], 0.35)); return g; },
  meteor() { const g = grp(); const rock = new THREE.Mesh(geoOf('rock', () => new THREE.DodecahedronGeometry(0.5, 0)), mat([0.24, 0.15, 0.12], 0.1)); rock.scale.set(52, 44, 48); rock.rotation.set(0.6, 0.4, 0.3); g.add(rock); mk(g, 2, 0, 0, 0, 34, 34, 34, [1, 0.45, 0.1], 2.4); mk(g, 2, 0, 0, 10, 90, 90, 110, addMat([1, 0.4, 0.1], 0.3)); return g; },
  orb() { const g = grp(); mk(g, 2, 0, 0, 0, 34, 34, 34, [0.65, 0.92, 1], 1.6); mk(g, 2, 0, 0, 0, 64, 64, 64, addMat(ICE, 0.22)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mk(g, 3, Math.cos(a) * 22, (i % 2 ? 8 : -8), Math.sin(a) * 22, 6, 18, 6, [0.8, 0.97, 1], 1.2, 0, 0, -Math.PI / 2 + 0).rotation.set((i % 2 ? 0.4 : -0.4), -a, -Math.PI / 2); } return g; },
  saw() { const g = grp(); mk(g, 1, 0, 0, 0, 44, 2.4, 44, [0.72, 0.74, 0.8], 0.35); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mk(g, 3, Math.cos(a) * 24, 0, Math.sin(a) * 24, 5, 9, 2.4, [0.85, 0.87, 0.92], 0.4, 0, -a, -Math.PI / 2); } mk(g, 1, 0, 0, 0, 12, 4, 12, BRASS, 0.4); mk(g, 1, 0, 0, 0, 4, 5, 4, IRON, 0); return g; },
  wisp() { const g = grp(); mk(g, 2, 0, 0, 0, 12, 12, 12, [1, 0.85, 0.45], 3); mk(g, 2, 0, 0, 0, 30, 30, 30, addMat([1, 0.5, 0.12], 0.4)); return g; },
  drone() {
    const g = grp(); mk(g, 2, 0, 0, 0, 12, 8, 16, BRASS, 0.3); mk(g, 2, 0, 0, -7, 6, 6, 6, [1, 0.75, 0.3], 1.8); mk(g, 1, 0, 5, 0, 1.6, 6, 1.6, STEELD, 0);
    const rot = grp(g); rot.position.set(0, 8, 0); mk(rot, 0, 0, 0, 0, 26, 0.6, 2.4, [0.75, 0.75, 0.78], 0.2); mk(rot, 0, 0, 0, 0, 2.4, 0.6, 26, [0.75, 0.75, 0.78], 0.2); g.userData.rot = rot;
    mk(g, 3, 0, -2, 9, 3, 8, 3, STEELD, 0, Math.PI / 2); return g;
  },
  mine() { const g = grp(); mk(g, 1, 0, 3, 0, 34, 6, 34, [0.22, 0.23, 0.2], 0.05); mk(g, 2, 0, 6, 0, 26, 12, 26, [0.3, 0.31, 0.27], 0.05); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mk(g, 1, Math.cos(a) * 9, 12, Math.sin(a) * 9, 2, 6, 2, STEEL, 0.1); } const l = mk(g, 2, 0, 13, 0, 5, 5, 5, [1, 0.15, 0.1], 2.6); g.userData.light = l; return g; },
  pinwheel() {
    const g = grp(); mk(g, 1, 0, 40, 0, 3, 80, 3, [0.55, 0.36, 0.2], 0); const hub = grp(g); hub.position.set(0, 78, 4);
    const cols = [[0.9, 0.25, 0.2], [0.95, 0.75, 0.2], [0.25, 0.55, 0.9], [0.3, 0.75, 0.35]];
    for (let i = 0; i < 4; i++) { const v = grp(hub); v.rotation.z = i * Math.PI / 2; mk(v, 5, 0, 14, 0, 18, 28, 1.6, cols[i], 0.5, 0, 0, 0.3); }
    mk(hub, 2, 0, 0, 1, 6, 6, 6, BRASS, 0.6); g.userData.hub = hub; return g;
  },
  coil() {
    const g = grp(); mk(g, 1, 0, 6, 0, 56, 12, 56, IRON, 0.05); mk(g, 1, 0, 14, 0, 44, 6, 44, BRASSD, 0.1); mk(g, 1, 0, 70, 0, 14, 110, 14, STEELD, 0.1);
    for (let i = 0; i < 7; i++) mk(g, 8, 0, 26 + i * 13, 0, 34 - i * 2, 34 - i * 2, 22, [0.85, 0.5, 0.25], 0.5, Math.PI / 2);
    const top = mk(g, 2, 0, 132, 0, 30, 30, 30, [0.7, 0.88, 1], 2.6); mk(g, 8, 0, 132, 0, 52, 52, 30, BRASS, 0.4, Math.PI / 2); g.userData.top = top; return g;
  },
  bell() {
    const g = grp(), bronze = [0.62, 0.42, 0.18];
    const body = new THREE.Mesh(geoOf('bell', () => new THREE.CylinderGeometry(30, 62, 84, 20, 1, true)), matD(bronze, 0.35)); body.position.y = -42; g.add(body);
    mk(g, 2, 0, 0, 0, 60, 26, 60, bronze, 0.35); mk(g, 8, 0, -84, 0, 128, 128, 40, [0.8, 0.6, 0.3], 0.6, Math.PI / 2); mk(g, 8, 0, 14, 0, 26, 26, 16, BRASSD, 0.2);
    mk(g, 1, 0, -50, 0, 3, 50, 3, IRON, 0); mk(g, 2, 0, -78, 0, 16, 16, 16, IRON, 0.1); return g;
  },
  spike() { const g = grp(); mk(g, 3, 0, 80, 0, 34, 160, 34, [0.2, 0.19, 0.2], 0.05); mk(g, 3, 0, 132, 0, 14, 60, 14, [0.42, 0.4, 0.42], 0.15); mk(g, 1, 0, 6, 0, 46, 12, 46, [0.18, 0.15, 0.13], 0); return g; },
  bramble(R) {
    const g = grp();
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + rnd(-0.3, 0.3), d = R * rnd(0.15, 0.55), b = grp(g); b.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); b.rotation.set(rnd(-0.5, 0.5), rnd(0, TAU), rnd(-0.5, 0.5));
      const h = rnd(90, 150); mk(b, 1, 0, h / 2, 0, 9, h, 9, [0.24, 0.17, 0.1], 0); mk(b, 3, 0, h + 10, 0, 8, 24, 8, VINE, 0.2);
      for (let k = 0; k < 4; k++) { const t = mk(b, 3, (k % 2 ? 6 : -6), h * (0.25 + k * 0.17), 0, 4, 13, 4, [0.55, 0.42, 0.25], 0.1); t.rotation.z = k % 2 ? -1.2 : 1.2; }
      if (i % 2) mk(b, 2, 6, h * 0.6, 4, 16, 4, 10, VINE, 0.25, 0.3, 0, 0.6);
    }
    return g;
  },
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
  wave(w) { const g = grp(), t = new THREE.Mesh(geoOf('wave' + w, () => new THREE.TorusGeometry(w, 9, 6, 28, Math.PI * 0.7)), addMat([0.75, 0.92, 1], 0.75)); t.rotation.set(Math.PI / 2, 0, Math.PI * 1.15); t.position.z = w * 0.75; g.add(t); const t2 = new THREE.Mesh(geoOf('wave2' + w, () => new THREE.TorusGeometry(w * 0.96, 4, 6, 28, Math.PI * 0.7)), addMat([1, 1, 1], 0.9)); t2.rotation.copy(t.rotation); t2.position.copy(t.position); g.add(t2); return g; },
  tornado(R) {
    const g = grp(), cones = [];
    for (let i = 0; i < 5; i++) { const r0 = R * (0.25 + i * 0.2), r1 = R * (0.4 + i * 0.22), m = new THREE.Mesh(geoOf(`tw${R}|${i}`, () => new THREE.CylinderGeometry(r1, r0, 110, 14, 1, true)), addMat([0.62, 0.56, 0.48], 0.28 - i * 0.03)); m.position.y = 55 + i * 100; g.add(m); cones.push(m); }
    g.userData.cones = cones; return g;
  },
  chain() { const g = grp(); for (let i = 0; i < 6; i++) mk(g, 8, 0, 10 + i * 16, 0, 16, 22, 12, addMat([0.55, 0.95, 1], 0.7), 0, 0, i % 2 ? Math.PI / 2 : 0, 0); return g; },
};

if (typeof window !== 'undefined') window.__itemModels = { M, ghostGun };   // for the model stills in tests
// a ghost copy of a gun: the display model, drawn in pale light
function ghostGun(G, def, tier) {
  const g = grp(); let m = null;
  try { const VM = G.vm.constructor; m = VM.displayModel ? VM.displayModel(G, def, tier) : null; } catch (e) { m = null; }
  if (m) { m.traverse((o) => { if (o.isMesh) { o.material = addMat([0.45, 0.85, 1], 0.32); o.castShadow = false; } }); g.add(m); }   // the display model points ahead (-z), as the camera does
  else { mk(g, 0, 0, 0, -12, 6, 8, 40, addMat([0.45, 0.85, 1], 0.4)); mk(g, 0, 0, -10, 2, 5, 14, 8, addMat([0.45, 0.85, 1], 0.4)); }
  return g;
}

// ------------------------------------------------------------------ the items
// Each entry: optional add(I, n) when taken or raised, and hooks: tick, fired, pre, hit, reload, dash, slide, hurt,
// grenade, blast, after, swing, ability, swap; charge(I, n) says how full a timer is, for the medallion's ring.
const FX = {};
const every = (I, k, sec, dt) => { const s = I.st, key = k + 'T'; if (!I.fighting) return false; s[key] = (s[key] || 0) + dt; if (s[key] < sec) return false; s[key] = 0; return true; };
const charge = (k, sec) => (I, n) => clamp((I.st[k + 'T'] || 0) / sec(n), 0, 1);

// ---- common
FX.arc = { hit(I, n, h) {
  const s = I.st; s.arcN = (s.arcN || 0) + 1; if (s.arcN % (n > 1 ? 4 : 6)) return;
  const R = I.ref(), dmg = R * 0.45, done = new Set([h.E]); let from = h.E.pos.clone().add(V3(0, 20, 0));
  for (let j = 0; j < (n > 1 ? 3 : 2); j++) {
    const nx = I.nearest(from, 650, done); if (!nx) break;
    I.zapTo(from, nx, dmg); done.add(nx);
    if (n > 1) { const f = I.nearest(nx.pos, 420, done); if (f) { I.zapTo(nx.pos, f, dmg * 0.6); done.add(f); } }
    from = nx.pos.clone();
  }
  I.G.audio.playAt('S_Zap', h.E.pos, 0.5, 1.2);
} };
FX.shards = { hit(I, n, h) {
  if (!h.crit) return; const s = I.st, G = I.G; if (G.time < (s.shT || 0)) return; s.shT = G.time + 0.15;
  const R = I.ref(), dir = flat(h.dir && h.dir.lengthSq() > 0.1 ? h.dir : h.E.pos.clone().sub(I.P.pos)), ang = (n > 1 ? 40 : 25) * Math.PI / 180, L = n > 1 ? 560 : 380, dmg = Math.max(h.dealt * (n > 1 ? 0.8 : 0.5), R * 0.25);
  for (const E of I.near(h.E.pos, L + 40, h.E)) { const v = E.pos.clone().sub(h.E.pos); v.y = 0; if (v.length() > L + E.radius) continue; if (v.normalize().dot(dir) < Math.cos(ang)) continue; I.hurt(E, dmg, E.pos, dir, BONE); if (n > 1) I.bleed(E, R * 0.35); }
  const right = V3(-dir.z, 0, dir.x);
  for (let k = 0; k < (n > 1 ? 14 : 9); k++) { const a = rnd(-ang, ang), d = dir.clone().multiplyScalar(Math.cos(a)).addScaledVector(right, Math.sin(a)).add(V3(0, rnd(-0.1, 0.25), 0)).normalize();
    G.fx.add({ mode: 'streak', pos: h.at.clone(), vel: d.multiplyScalar(rnd(1500, 2300)), drag: 1.5, life: rnd(0.18, 0.3), size0: rnd(9, 14), size1: 4, stretch: 5, c0: [1, 0.97, 0.9, 1], c1: [0.8, 0.75, 0.65, 1], fadeOut: 0.4, tex: 'FX_Shard', glow: 0.5 }); }
  if (n > 1) G.fx.bloodBurst(h.at, 90);
  G.audio.playAt('S_Blade', h.at, 0.45, 1.4);
} };
FX.thorns = { hurt(I, n) {
  const s = I.st, G = I.G; if (G.time < (s.thT || 0)) return; s.thT = G.time + 1;
  const R = I.ref(), r = n > 1 ? 460 : 320, at = I.feet();
  for (const E of I.near(I.P.pos, r)) { I.hurt(E, R * (n > 1 ? 1 : 0.6), E.pos, flat(E.pos.clone().sub(I.P.pos)), [0.6, 0.85, 0.35]); if (n > 1) { I.stun(E, 1); I.chill(E, 0.95, 1); } }
  I.pop(M.thorns(r), at, 0.12, 0.45, 0.35);
  G.fx.ring(at, r, [0.45, 0.75, 0.25], 0.35); for (let i = 0; i < 12; i++) { const a = rnd(0, TAU); G.fx.add({ pos: at.clone().add(V3(Math.cos(a) * r * 0.5, 40, Math.sin(a) * r * 0.5)), vel: V3(Math.cos(a) * 300, rnd(150, 320), Math.sin(a) * 300), gravity: 500, drag: 1, life: rnd(0.5, 0.8), size0: 14, size1: 8, rot: rnd(0, 360), rotVel: rnd(-300, 300), c0: [0.4, 0.62, 0.2, 1], tex: 'FX_Shard', glow: 0.2 }); }
  I.P.play('S_Blade', 0.6, 0.7); G.audio.playAt('S_Spit', at, 0.4, 0.6);
} };
FX.nova = { reload(I, n) {
  const G = I.G, R = I.ref(), r = n > 1 ? 500 : 360, at = I.feet();
  G.fx.frostBurst(at, r);
  for (const E of I.near(I.P.pos, r)) { I.hurt(E, R * (n > 1 ? 0.8 : 0.5), E.pos, flat(E.pos.clone().sub(I.P.pos)), ICE); I.chill(E, 0.5, 3); if (n > 1) I.freeze(E, 1.5); }
  I.P.play('S_Frost', 0.8, 1);
} };
FX.firedash = { dash(I, n) { I.st.fd = { t: 0.32, last: I.feet(), pts: [] }; }, tick(I, n, dt) {
  const s = I.st, F = s.fd; if (!F) return; F.t -= dt;
  const at = I.feet();
  if (at.distanceTo(F.last) > 55 || F.t <= 0) { F.last = at; F.pts.push(at.clone()); I.fire(at, 90, n > 1 ? 5 : 3, I.ref() * (n > 1 ? 0.6 : 0.35)); }
  if (F.t <= 0) {
    if (n > 1) F.pts.forEach((p, k) => { if (k % 2) return; I.after(0.08 * k, () => { const R = I.ref(); I.G.fx.fireBurst(p, 170); for (const E of I.near(p, 160)) { I.hurt(E, R * 0.6, E.pos, UP, FIRE); I.burn(E, R * 0.4); } I.G.audio.playAt('S_Flame', p, 0.5, 0.8); }); });
    s.fd = null;
  }
} };
FX.knives = { swing(I, n, w) {
  if (w) return; const G = I.G, R = I.ref(), N = n > 1 ? 6 : 3, spr = (n > 1 ? 50 : 30) * Math.PI / 180, d0 = I.aimDir(), eye = I.P.eye();
  for (let k = 0; k < N; k++) { const a = N > 1 ? -spr / 2 + spr * k / (N - 1) : 0, d = d0.clone().applyAxisAngle(UP, a);
    I.shoot({ pos: eye.clone().addScaledVector(d, 40).add(V3(0, -14, 0)), vel: d.multiplyScalar(2100), mesh: M.knife(), r: 12, life: 1.1, gravity: 0.05, pierce: n > 1 ? 3 : 0,
      onHit: (E, at) => { I.hurt(E, R * (n > 1 ? 0.6 : 0.5), at, null, [0.9, 0.95, 1]); G.fx.sparks(at, UP, [0.9, 0.95, 1], 4); } }); }
  I.P.play('S_Blade', 0.6, 1.3);
} };
FX.hotmag = { reload(I, n) {
  const G = I.G, d = I.aimDir(), eye = I.P.eye(), R = I.ref();
  const boom = (at, r, k) => { I.blast(at, r, R * k, [1, 0.6, 0.2]); };
  I.shoot({ pos: eye.clone().addScaledVector(d, 30).add(V3(0, -22, 0)), vel: flat(d).multiplyScalar(760).add(V3(0, 330 + d.y * 300, 0)), mesh: M.mag(), r: 14, life: 1.4, gravity: 1, spin: 9, onHit: () => {},
    onEnd: (at) => { boom(at, 230, 0.8); if (n > 1) for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + rnd(0, 1); I.shoot({ pos: at.clone().add(V3(0, 20, 0)), vel: V3(Math.cos(a) * rnd(260, 380), rnd(380, 480), Math.sin(a) * rnd(260, 380)), mesh: M.bomblet(), r: 10, life: rnd(0.55, 0.8), gravity: 1, onHit: () => {}, onEnd: (p) => boom(p, 170, 0.55) }); } } });
  I.P.play('S_MagOut', 0.6, 0.8);
} };
FX.rockets = { fired(I, n, o) {
  const s = I.st; s.rkN = (s.rkN || 0) + 1; if (s.rkN % (n > 1 ? 6 : 8)) return;
  const G = I.G, R = I.ref(), d = o.dir.clone(), right = V3(-d.z, 0, d.x).normalize(), aim = o.aim, tgt = I.nearest(aim, 700);
  for (let k = 0; k < (n > 1 ? 2 : 1); k++) { const side = n > 1 ? (k ? 1 : -1) : 1;
    I.shoot({ pos: o.eye.clone().addScaledVector(right, 22 * side).add(V3(0, -8, 0)).addScaledVector(d, 25), vel: d.clone().multiplyScalar(1300).addScaledVector(right, 160 * side).add(V3(0, 140, 0)), mesh: M.rocket(), r: 12, life: 2.4, homing: 5, target: tgt, seek: 900, onHit: () => {},
      trail: [0.03, (p) => G.fx.puff(p.pos.clone().addScaledVector(p.vel.clone().normalize(), -16), [0.8, 0.8, 0.78], 24, 0.45)],
      onEnd: (at) => I.blast(at, 140, R * 0.4, [1, 0.6, 0.25]) }); }
  G.audio.playAt('S_Launcher', o.eye, 0.3, 1.5);
} };
FX.top = { charge: charge('top', (n) => (n > 1 ? 4 : 6)), tick(I, n, dt) {
  if (!every(I, 'top', n > 1 ? 4 : 6, dt)) return; const G = I.G, R = I.ref(), T = I.nearest(I.P.pos, 1400); if (!T) { I.st.topT = (n > 1 ? 4 : 6) - 0.3; return; }
  let left = n > 1 ? 6 : 3;
  I.shoot({ pos: I.hand(), vel: T.pos.clone().sub(I.hand()).normalize().multiplyScalar(1300), mesh: M.top(), r: 22, life: 4, homing: 12, target: T, spinY: 28, face: false,
    onHit: (E, at, P) => { I.hurt(E, R * (n > 1 ? 0.6 : 0.5), at, null, [1, 0.85, 0.5]); if (n > 1) { I.stun(E, 0.6); I.knock(E, flat(P.vel).multiplyScalar(250).add(V3(0, 260, 0))); } G.fx.sparks(at, UP, [1, 0.85, 0.5], 8); G.audio.playAt('S_Ricochet', at, 0.5, 1.2);
      left--; if (left <= 0) return false; const nx = I.nearest(E.pos, 750, P.hit); if (!nx) return false; P.target = nx; P.vel.copy(nx.pos.clone().sub(E.pos).normalize().multiplyScalar(1300)); return true; } });
} };
FX.flare = { charge: charge('flare', (n) => (n > 1 ? 6 : 10)), tick(I, n, dt) {
  if (!every(I, 'flare', n > 1 ? 6 : 10, dt)) return; const G = I.G, R = I.ref(), to = I.floor(I.aimAt(2200)), from = I.P.eye().add(V3(0, -10, 0));
  const zone = (p) => { I.zone({ at: p, r: 260, t: 4, every: 0.3, hit: (E) => I.burn(E, R * 0.4, 1.5), fx: (Z) => { I.flame(Z.at.clone().add(V3(rnd(-Z.r, Z.r) * 0.6, 0, rnd(-Z.r, Z.r) * 0.6)), 1.1); if (Math.random() < 0.35) G.fx.add({ pos: Z.at.clone().add(V3(rnd(-30, 30), 60, rnd(-30, 30))), vel: V3(rnd(-20, 20), rnd(120, 200), rnd(-20, 20)), life: rnd(1, 1.6), size0: 60, size1: 160, rot: rnd(0, 360), rotVel: rnd(-40, 40), c0: [1, 0.3, 0.25, 0.55], c1: [0.5, 0.2, 0.2, 0], tex: 'FX_Smoke' }); G.fx.glowAt(Z.at.clone().add(V3(0, 50, 0)), [1, 0.25, 0.15], 260, 0.1); } });
    G.fx.fireBurst(p, 220); for (const E of I.near(p, 260)) { I.hurt(E, R * 0.4, E.pos, UP, FIRE); I.burn(E, R * 0.4, 2); } G.audio.playAt('S_Flame', p, 0.7, 1.1); };
  I.lob(from, to, 0.75, { mesh: M.flare(), r: 10, trail: [0.02, (p) => G.fx.add({ pos: p.pos.clone(), life: 0.5, size0: 26, size1: 60, c0: [1, 0.35, 0.25, 0.8], c1: [0.4, 0.15, 0.15, 0], tex: 'FX_Smoke', glow: 0.6 })],
    onEnd: (at) => { zone(at); if (n > 1) for (let k = 0; k < 2; k++) { const a = rnd(0, TAU); I.lob(at.clone().add(V3(0, 20, 0)), I.floor(at.clone().add(V3(Math.cos(a) * 280, 0, Math.sin(a) * 280))), 0.5, { mesh: M.flare(), r: 10, onEnd: zone }); } } });
  G.audio.playAt('S_Launcher', from, 0.35, 1.8);
} };
FX.slidekick = {
  slide(I, n) { I.st.sk = new Set(); if (n < 2) return; const G = I.G, R = I.ref(), d = flat(I.P.vel.lengthSq() > 100 ? I.P.vel : I.aimDir()); let p = I.feet(), t = 0; const hit = new Set();
    I.zone({ at: p, r: 120, t: 0.45, every: 0.01, move: (Z, dt) => { Z.at.addScaledVector(d, 1500 * dt); const f = I.floor(Z.at.clone().add(V3(0, 80, 0))); Z.at.y = f.y; if (Math.random() < 0.6) G.fx.dust(Z.at, [0.5, 0.42, 0.32], 110); },
      hit: (E) => { if (hit.has(E)) return; hit.add(E); I.hurt(E, R * 0.5, E.pos, d, [0.9, 0.8, 0.6]); I.stun(E, 1); I.knock(E, d.clone().multiplyScalar(300).add(V3(0, 420, 0))); } });
    G.fx.quake(p, 180); I.P.play('S_Slam', 0.5, 1.2); },
  tick(I, n, dt) { const P = I.P; if (!P.sliding || !I.st.sk) return; const R = I.ref(), d = flat(P.vel), front = P.pos.clone().addScaledVector(d, 40);
    for (const E of I.near(front, 110)) { if (I.st.sk.has(E)) continue; I.st.sk.add(E); I.hurt(E, R * (n > 1 ? 0.9 : 0.6), E.pos, d, [0.95, 0.85, 0.6]); I.stun(E, 1); I.knock(E, d.clone().multiplyScalar(520).add(V3(0, 360, 0))); I.G.fx.dust(E.feet(), [0.5, 0.42, 0.32], 90); I.G.audio.playAt('S_Blunt', E.pos, 0.6, 0.9); P.addShake(0.3); } },
};
FX.seeds = { hit(I, n, h) {
  const s = I.st; s.sdN = (s.sdN || 0) + 1; if (s.sdN % (n > 1 ? 4 : 5) || I.G.time < (s.sdT || 0)) return; s.sdT = I.G.time + 0.35;
  const G = I.G, at = I.floor(h.E.pos.clone().add(V3(0, 50, 0))), r = n > 1 ? 240 : 180;
  const sd = M.seed(); sd.position.copy(at).add(V3(0, 6, 0)); G.scene.add(sd);
  I.after(1, () => { G.scene.remove(sd); const R = I.ref(); I.pop(M.bramble(r), at, 0.1, 0.6, 0.35); G.fx.dust(at, [0.4, 0.3, 0.18], r * 0.8);
    for (let i = 0; i < 10; i++) { const a = rnd(0, TAU); G.fx.add({ pos: at.clone().add(V3(Math.cos(a) * r * 0.4, 30, Math.sin(a) * r * 0.4)), vel: V3(Math.cos(a) * 200, rnd(200, 380), Math.sin(a) * 200), gravity: 600, life: rnd(0.6, 0.9), size0: 12, size1: 7, rot: rnd(0, 360), rotVel: rnd(-300, 300), c0: [0.4, 0.6, 0.2, 1], tex: 'FX_Shard', glow: 0.2 }); }
    for (const E of I.near(at, r)) { I.hurt(E, R * (n > 1 ? 0.55 : 0.4), E.pos, UP, [0.6, 0.85, 0.35]); if (n > 1) I.chill(E, 0.45, 2.5); }
    G.audio.playAt('S_Blade', at, 0.55, 0.6); G.audio.playAt('S_Stomp', at, 0.4, 1.3); });
} };
FX.wisps = {
  add(I, n) { const s = I.st, N = n > 1 ? 4 : 2; s.wisps = s.wisps || []; while (s.wisps.length < N) { const m = M.wisp(); I.root.add(m); s.wisps.push({ m, st: 'orbit', cd: rnd(0, 1), p: I.P.pos.clone(), T: null }); } },
  tick(I, n, dt) { const s = I.st, G = I.G, P = I.P, R = I.ref(); s.wa = (s.wa || 0) + dt * 2.2; const N = s.wisps.length;
    s.wisps.forEach((w, k) => {
      const home = P.pos.clone().add(V3(Math.cos(s.wa + k * TAU / N) * 95, 8 + Math.sin(s.wa * 2 + k) * 10, Math.sin(s.wa + k * TAU / N) * 95));
      w.cd -= dt;
      if (w.st === 'orbit') { w.p.lerp(home, Math.min(1, dt * 10)); if (w.cd <= 0 && I.fighting) { const T = I.nearest(P.pos, 480); if (T) { w.st = 'dart'; w.T = T; } } }
      else if (w.st === 'dart') { if (!I.ok(w.T)) { w.st = 'back'; } else { const to = w.T.pos.clone().sub(w.p), d = to.length(); w.p.addScaledVector(to.normalize(), Math.min(d, 1500 * dt));
        if (d < (w.T.radius || 30) + 22) { I.hurt(w.T, R * 0.25, w.p, null, FIRE); I.burn(w.T, R * 0.25, 3); G.fx.partHit('fire', w.p);
          if (n > 1) { G.fx.fireBurst(w.p, 120); for (const E of I.near(w.p, 120, w.T)) { I.hurt(E, R * 0.2, E.pos, null, FIRE); I.burn(E, R * 0.2, 3); } G.audio.playAt('S_Flame', w.p, 0.4, 1.4); }
          w.st = 'back'; w.cd = n > 1 ? 2 : 1.4; } } }
      else { const to = home.clone().sub(w.p), d = to.length(); w.p.addScaledVector(to.normalize(), Math.min(d, 1300 * dt)); if (d < 20) w.st = 'orbit'; }
      w.m.position.copy(w.p);
      if (Math.random() < dt * 18) G.fx.add({ pos: w.p.clone(), vel: V3(rnd(-15, 15), rnd(40, 90), rnd(-15, 15)), life: rnd(0.25, 0.4), size0: 16, size1: 5, rot: rnd(-20, 20), c0: [1, 0.85, 0.45, 1], c1: [1, 0.35, 0.05, 1], fadeOut: 0.5, tex: 'FX_FlameUp', glow: 1.2 });
    }); },
};
FX.sticky = { grenade(I, n, GP) {
  GP.bounces = 0; GP.sticky = true;
  const sig = Object.assign({}, GP.sx && GP.sx.sig);
  sig.pHit = (p, P, E, at) => { P.stuck = true; P.stickE = E; P.stickOff = at.clone().sub(E.pos); P.vel.set(0, 0, 0); p.game.fx.sparks(at, UP, [0.5, 0.9, 0.4], 6); p.game.audio.playAt('S_Splat', at, 0.5, 1.3); return true; };
  sig.pWall = (p, P, wall) => { P.stuck = true; P.stickE = null; P.pos.copy(wall.point).addScaledVector(wall.normal, 6); P.vel.set(0, 0, 0); p.game.audio.playAt('S_Splat', P.pos, 0.4, 1.4); return true; };
  sig.pTick = (p, P) => { if (P.stickE) { if (P.stickE.dead) P.stickE = null; else P.pos.copy(P.stickE.pos).add(P.stickOff); } return !!P.stuck; };
  GP.sx = Object.assign({}, GP.sx, { sig });
}, after(I, n, t, at, GP) {
  if (n < 2 || t === 6 || (GP && (GP.second || GP.child))) return;
  I.after(0.45, () => I.P.grenadeBlast(t, at.clone(), { second: true, child: true, gtype: t }));
} };

// ---- uncommon
FX.drone = {
  add(I, n) { const s = I.st, N = n > 1 ? 3 : 1; s.drones = s.drones || []; while (s.drones.length < N) { const m = M.drone(); m.scale.setScalar(0.55); I.root.add(m); s.drones.push({ m, cd: 0, kick: 0 }); } },
  tick(I, n, dt) { const s = I.st, G = I.G, cam = G.camera, q = cam.quaternion, OFF = [[52, 26, -78], [-56, 28, -80], [74, 6, -96]];
    s.drones.forEach((D, k) => { const o = OFF[k], bob = Math.sin(G.time * 3 + k * 2) * 2; D.cd -= dt; D.kick = Math.max(0, D.kick - dt * 6);
      const want = V3(o[0], o[1] + bob, o[2] + D.kick * 6).applyQuaternion(q).add(cam.position); D.m.position.lerp(want, Math.min(1, dt * 14)); D.m.quaternion.slerp(q, Math.min(1, dt * 10)); D.m.userData.rot.rotation.y += dt * 60; }); },
  fired(I, n, o) { const s = I.st, G = I.G, R = I.ref(); s.drones.forEach((D, k) => {
    if (D.cd > 0) return; D.cd = 0.6; D.kick = 1;
    const from = D.m.position.clone(), tgt = I.nearest(o.aim, 500) || null, dir = (tgt ? tgt.pos.clone() : o.aim.clone()).sub(from).normalize();
    I.shoot({ pos: from, vel: dir.multiplyScalar(2300), mesh: M.dart(), r: 9, life: 1.6, homing: 9, target: tgt, seek: 700,
      onHit: (E, at) => { I.hurt(E, R * 0.3, at, null, [1, 0.8, 0.4]); if (n > 1) { G.fx.flash(at, [1, 0.7, 0.3], 90, 0.12, true); G.fx.sparks(at, UP, [1, 0.75, 0.35], 6); for (const O of I.near(at, 90, E)) I.hurt(O, R * 0.2, O.pos, null, [1, 0.8, 0.4]); } } });
    G.fx.flash(from, [1, 0.8, 0.4], 22, 0.06, false); G.audio.playAt('S_Spit', from, 0.22, 2.2);
  }); },
};
FX.saws = {
  add(I, n) { const s = I.st, N = n > 1 ? 5 : 2; s.saws = s.saws || []; while (s.saws.length < N) { const m = M.saw(); I.root.add(m); s.saws.push(m); } },
  tick(I, n, dt) { const s = I.st, G = I.G, P = I.P, R = I.ref(), N = s.saws.length, rad = n > 1 ? 175 : 130; s.sa = (s.sa || 0) + dt * 3;
    s.saws.forEach((m, k) => { const a = s.sa + k * TAU / N; m.position.set(P.pos.x + Math.cos(a) * rad, P.pos.y - 14, P.pos.z + Math.sin(a) * rad); m.rotation.y += dt * 26;
      for (const E of I.near(m.position, 48)) { if ((E.sawT || 0) > G.time) continue; E.sawT = G.time + 0.4; I.hurt(E, R * (n > 1 ? 0.25 : 0.22), m.position, null, [0.85, 0.9, 1]); G.fx.sparks(m.position.clone(), UP, [1, 0.85, 0.5], 5);
        if (n > 1 && !E.isBoss) I.knock(E, flat(E.pos.clone().sub(P.pos)).multiplyScalar(380).add(V3(0, 140, 0)));
        if (G.time > (s.sawSnd || 0)) { s.sawSnd = G.time + 0.12; G.audio.playAt('S_Saw', m.position, 0.35, 1.3); } } }); },
};
FX.rungun = {
  active: (I) => I.P.sliding || I.P.wallRunning,
  rate(I, n) { return FX.rungun.active(I) ? (n > 1 ? 1.5 : 1.25) : 1; },
  pierce(I, n) { return FX.rungun.active(I) ? (n > 1 ? 3 : 1) : 0; },
  pre(I, n, C) { if (FX.rungun.active(I)) C.tracer = [1, 0.75, 0.35]; },
  hit(I, n, h) { if (n < 2 || !I.P.wallRunning || I.G.time < (I.st.rgT || 0)) return; I.st.rgT = I.G.time + 0.12; I.blast(h.at, 150, I.ref() * 0.4, [1, 0.65, 0.3]); },
};
FX.cluster = { after(I, n, t, at, GP) {
  if (t === 6 || (GP && GP.child)) return; const P = I.P, N = GRENADES[t] || GRENADES[0], R0 = N.radius * (1 + P.stat('ExplosionRadius')), dmg = P.grenadeDamage(N.dmg);
  const spawn = (from, count, rk, dk, gen) => { for (let k = 0; k < count; k++) { const a = k / count * TAU + rnd(0, 0.8), sp = rnd(220, 400);
    I.shoot({ pos: from.clone().add(V3(0, 16, 0)), vel: V3(Math.cos(a) * sp, rnd(340, 460), Math.sin(a) * sp), mesh: M.bomblet(), r: 10, life: rnd(0.45, 0.75), gravity: 1, spin: 8, onHit: () => {},
      onEnd: (p) => { I.blast(p, R0 * rk, dmg * dk, N.color || [1, 0.6, 0.25]); if (gen < (n > 1 ? 2 : 1)) spawn(p, 2, rk * 0.75, dk * 0.6, gen + 1); } }); } };
  spawn(at, n > 1 ? 5 : 3, n > 1 ? 0.62 : 0.5, 0.45, 1);
} };
FX.hammer = {
  hit(I, n, h) { const E = h.E; if (E.isBoss || E.dead) return; const R = I.ref(), k = clamp(h.dealt / (R * 0.25), 0.3, 1) * (E.elite ? 0.5 : 1), d = flat(E.pos.clone().sub(I.P.pos));
    I.knock(E, d.multiplyScalar((n > 1 ? 560 : 300) * k).add(V3(0, (n > 1 ? 170 : 100) * k, 0)));
    if (n > 1) { E.hamT = I.G.time + 0.6; (I.st.ham || (I.st.ham = new Set())).add(E); } },
  tick(I, n) { const H = I.st.ham; if (!H || !H.size) return; const G = I.G, R = I.ref();
    for (const E of H) { if (E.dead || (E.hamT || 0) < G.time) { H.delete(E); continue; }
      for (const O of I.near(E.pos, (E.radius || 34) * 2 + 10, E)) { if ((O.hamHit || 0) > G.time) continue; O.hamHit = G.time + 0.5; E.hamT = 0; I.hurt(O, R * 0.3, O.pos, null, [1, 0.9, 0.7]); I.hurt(E, R * 0.3, E.pos, null, [1, 0.9, 0.7]); G.fx.sparks(O.pos.clone().lerp(E.pos, 0.5), UP, [1, 0.9, 0.6], 8); G.audio.playAt('S_Blunt', O.pos, 0.55, 0.8); H.delete(E); break; } } },
};
FX.cloud = {
  add(I) { if (I.st.cloud) return; const m = M.cloud(); I.root.add(m); m.position.copy(I.P.pos).add(V3(0, 280, 0)); I.st.cloud = m; },
  charge: charge('cloud', (n) => (n > 1 ? 1.2 : 2.5)),
  tick(I, n, dt) { const s = I.st, G = I.G, P = I.P, m = s.cloud; const want = P.pos.clone().add(V3(0, 300, 0)).addScaledVector(flat(I.aimDir()), 380); m.position.lerp(want, Math.min(1, dt * 2.5)); m.rotation.y += dt * 0.3;
    s.flashT = Math.max(0, (s.flashT || 0) - dt); m.children.forEach((c) => { c.material = mat(s.flashT > 0 ? [0.75, 0.8, 1] : [0.3, 0.31, 0.36], s.flashT > 0 ? 1.4 : 0.05); });
    if (!every(I, 'cloud', n > 1 ? 1.2 : 2.5, dt)) return; const L = I.near(P.pos, 950).slice(0, 5); if (!L.length) return; const T = L[Math.floor(Math.random() * L.length)], R = I.ref(), top = m.position.clone().add(V3(rnd(-30, 30), -20, rnd(-30, 30)));
    G.fx.arc(top, T.pos, ZAP); G.fx.arc(top, T.pos, [1, 1, 1]); G.fx.shockStrike(T.feet(), 120); I.hurt(T, R * 0.7, T.pos, UP, ZAP); I.shock(T); s.flashT = 0.12;
    if (n > 1) { const done = new Set([T]); let from = T; for (let j = 0; j < 2; j++) { const nx = I.nearest(from.pos, 500, done); if (!nx) break; I.zapTo(from.pos, nx, R * 0.5); done.add(nx); from = nx; } }
    G.audio.playAt('S_Zap', T.pos, 0.8, 0.7); G.audio.playAt('S_Explosion', top, 0.25, 0.45); },
};
FX.betty = { charge: charge('betty', () => 5), tick(I, n, dt) {
  const s = I.st, G = I.G; s.mines = s.mines || [];
  if (every(I, 'betty', 5, dt)) { const right = V3(-I.aimDir().z, 0, I.aimDir().x).normalize(); for (let k = 0; k < (n > 1 ? 2 : 1); k++) { const at = I.floor(I.P.pos.clone().addScaledVector(right, n > 1 ? (k ? 60 : -60) : 0)); const m = M.mine(); m.position.copy(at); G.scene.add(m); s.mines.push({ m, at, t: 0, st: 'arm', jt: 0 }); G.audio.playAt('S_Fit', at, 0.4, 1.3); }
    while (s.mines.length > (n > 1 ? 10 : 6)) { const x = s.mines.shift(); G.scene.remove(x.m); } }
  const R = I.ref();
  for (const B of s.mines) { B.t += dt; B.m.userData.light.visible = Math.sin(B.t * (B.st === 'jump' ? 40 : 6)) > 0;
    if (B.st === 'arm' && B.t > 0.6) B.st = 'wait';
    else if (B.st === 'wait') { if (B.t > 40) B.done = true; else if (I.near(B.at.clone().add(V3(0, 40, 0)), 170).length) { B.st = 'jump'; B.jt = 0; G.audio.playAt('S_Jump', B.at, 0.5, 1.6); } }
    else if (B.st === 'jump') { B.jt += dt; B.m.position.y = B.at.y + Math.sin(Math.min(1, B.jt / 0.25) * Math.PI / 2) * 80; B.m.rotation.y += dt * 20; if (B.jt >= 0.25) { I.blast(B.m.position.clone(), n > 1 ? 300 : 230, R * (n > 1 ? 1.2 : 0.9), [1, 0.55, 0.2]); B.done = true; } } }
  for (const B of s.mines) if (B.done) G.scene.remove(B.m);
  s.mines = s.mines.filter((B) => !B.done);
}, room(I) { for (const B of I.st.mines || []) I.G.scene.remove(B.m); I.st.mines = []; } };
FX.marks = {
  ability(I, n) { const s = I.st, G = I.G; if (G.time < (s.mkCd || 0)) return; s.mkCd = G.time + 10; s.mkT = 5; s.mk = new Set(); G.hud.floater(I.P.eye().add(I.aimDir().multiplyScalar(160)), 'MARKING', [1, 0.3, 0.25], 1); },
  hit(I, n, h) { const s = I.st; if (!(s.mkT > 0)) return; h.E.mkAmt = (h.E.mkAmt || 0) + h.dealt * 0.25; s.mk.add(h.E); },
  tick(I, n, dt) { const s = I.st, G = I.G; if (!(s.mkT > 0)) return; s.mkT -= dt; s.mkFx = (s.mkFx || 0) - dt;
    if (s.mkFx <= 0) { s.mkFx = 0.12; for (const E of s.mk) if (!E.dead) G.fx.add({ pos: E.pos.clone().add(V3(0, (E.half || 60) + 50, 0)), life: 0.16, size0: 40, size1: 40, rot: 45, c0: [1, 0.2, 0.15, 0.95], tex: 'FX_Cross', glow: 2 }); }
    if (s.mkT > 0) return; const R = I.ref(); let k = 0;
    for (const E of s.mk) { if (E.dead) continue; const dmg = Math.max(E.mkAmt || 0, R * 0.5) * (n > 1 ? 2 : 1), at = E.pos.clone(); E.mkAmt = 0;
      I.after(0.05 * k++, () => { if (!E.dead) I.hurt(E, dmg, at, UP, [1, 0.3, 0.25]); G.fx.execute(at, [1, 0.25, 0.2]); G.fx.ring(I.floor(at), 140, [1, 0.25, 0.2], 0.3); if (n > 1) for (const O of I.near(at, 180, E)) I.hurt(O, dmg * 0.5, O.pos, null, [1, 0.3, 0.25]); G.audio.playAt('S_Crit', at, 0.6, 0.8); }); }
    s.mk.clear(); },
};
FX.spores = { hurt(I, n) {
  const s = I.st, G = I.G; if (G.time < (s.spT || 0)) return; s.spT = G.time + 2; const R = I.ref(), r = n > 1 ? 380 : 260, at = I.feet();
  I.zone({ at, r, t: 3, every: 0.3, hit: (E) => { I.hurt(E, R * (n > 1 ? 0.4 : 0.25) * 0.3, E.pos, null, [0.75, 0.9, 0.35]); if (n > 1) I.chill(E, 0.4, 0.6); },
    fx: (Z) => { const a = rnd(0, TAU), d = rnd(0, Z.r * 0.8); G.fx.add({ pos: Z.at.clone().add(V3(Math.cos(a) * d, rnd(10, 90), Math.sin(a) * d)), vel: V3(rnd(-30, 30), rnd(10, 50), rnd(-30, 30)), life: rnd(0.9, 1.4), size0: rnd(50, 80), size1: rnd(110, 170), rot: rnd(0, 360), rotVel: rnd(-40, 40), c0: [0.72, 0.85, 0.3, 0.42], c1: [0.5, 0.62, 0.2, 0], tex: 'FX_Puff', glow: 0.3 }); } });
  G.fx.mistBurst(at, r, [0.7, 0.85, 0.3]); G.audio.playAt('S_Spit', at, 0.7, 0.7);
} };
FX.lance = { charge: charge('lance', (n) => (n > 1 ? 3 : 4)), tick(I, n, dt) {
  if (!every(I, 'lance', n > 1 ? 3 : 4, dt)) return; const G = I.G, R = I.ref(), L = I.near(I.P.pos, 1500).slice(0, n > 1 ? 2 : 1); if (!L.length) { I.st.lanceT = (n > 1 ? 3 : 4) - 0.3; return; }
  L.forEach((T, k) => { const from = I.P.pos.clone().add(V3(0, 30, 0)).addScaledVector(V3(-I.aimDir().z, 0, I.aimDir().x).normalize(), k ? -40 : 40), dir = T.pos.clone().sub(from).normalize();
    I.shoot({ pos: from, vel: dir.multiplyScalar(2600), mesh: M.lance(), r: 18, life: 1, pierce: 99,
      trail: [0.02, (p) => G.fx.add({ pos: p.pos.clone(), vel: V3(rnd(-20, 20), rnd(-20, 20), rnd(-20, 20)), life: 0.35, size0: 18, size1: 4, rot: rnd(0, 360), c0: [0.85, 0.97, 1, 0.9], c1: [0.5, 0.8, 1, 0], tex: 'FX_Snow', glow: 1 })],
      onHit: (E, at) => { I.hurt(E, R * 0.5, at, null, ICE); I.chill(E, 0.4, 2.5); G.fx.partHit('ice', at); return true; } }); });
  I.P.play('S_Frost', 0.6, 1.4);
} };
FX.boomerang = { charge: charge('boomerang', (n) => (n > 1 ? 2 : 3)), tick(I, n, dt) {
  if (!every(I, 'boomerang', n > 1 ? 2 : 3, dt)) return; if (!I.near(I.P.pos, 1400).length) { I.st.boomerangT = (n > 1 ? 2 : 3) - 0.3; return; }
  const G = I.G, R = I.ref(), sp = n > 1 ? 1700 : 1300, to0 = I.aimAt(900);
  for (let k = 0; k < (n > 1 ? 2 : 1); k++) { const off = n > 1 ? (k ? 0.2 : -0.2) : 0, from = I.hand(), to = from.clone().add(to0.clone().sub(from).applyAxisAngle(UP, off)); let back = false;
    I.shoot({ pos: from, vel: to.clone().sub(from).normalize().multiplyScalar(sp), mesh: M.boomer(n > 1), r: n > 1 ? 62 : 46, life: 3.2, face: false, spinY: 22,
      onTick: (P, dt2) => { const goal = back ? I.P.pos.clone().add(V3(0, 10, 0)) : to, v = goal.clone().sub(P.pos), d = v.length();
        if (!back && (d < 40 || P.age > 0.75)) { back = true; P.hit.clear(); }
        if (back && d < 60) { P.life = 0; return true; }
        P.vel.lerp(v.normalize().multiplyScalar(sp), Math.min(1, dt2 * 6)); P.pos.addScaledVector(P.vel, dt2); I.hitAlong(P, R * (n > 1 ? 0.6 : 0.5)); if (Math.random() < dt2 * 8) G.audio.playAt('S_Swing', P.pos, 0.25, 1.4); return true; } }); }
} };
FX.pinwheel = { charge: charge('pinwheel', (n) => (n > 1 ? 5 : 8)), tick(I, n, dt) {
  const s = I.st, G = I.G; s.pins = s.pins || [];
  if (every(I, 'pinwheel', n > 1 ? 5 : 8, dt)) { const to = I.floor(I.aimAt(1100));
    I.lob(I.hand(), to, 0.6, { mesh: M.pinwheel(), r: 10, spin: 6, onEnd: (at) => { const m = M.pinwheel(); m.position.copy(I.floor(at.clone().add(V3(0, 60, 0)))); m.rotation.y = Math.atan2(-I.aimDir().x, -I.aimDir().z); G.scene.add(m); s.pins.push({ m, t: n > 1 ? 6 : 4, z: 0 }); G.audio.playAt('S_Fit', at, 0.5, 1.4); } }); }
  const R = I.ref();
  for (const W of s.pins) { W.t -= dt; W.z -= dt; W.m.userData.hub.rotation.z += dt * 14;
    if (W.z <= 0) { W.z = 0.35; const c = W.m.position.clone().add(V3(0, 78, 0)), T = I.nearest(c, 520);
      if (T) { G.fx.tracer(c, T.pos, [1, 0.85, 0.35], 4, 0.08); G.fx.sparks(T.pos, UP, [1, 0.85, 0.4], 5); I.hurt(T, R * 0.35, T.pos, null, [1, 0.85, 0.4]);
        if (n > 1) { const T2 = I.nearest(T.pos, 300, T); if (T2) { G.fx.arc(T.pos, T2.pos, [1, 0.9, 0.5]); I.hurt(T2, R * 0.25, T2.pos, null, [1, 0.85, 0.4]); } }
        G.audio.playAt('S_Zap', c, 0.25, 1.8); } }
    if (W.t <= 0) { G.scene.remove(W.m); G.fx.puff(W.m.position.clone().add(V3(0, 70, 0)), [0.8, 0.8, 0.8], 60, 0.4); } }
  s.pins = s.pins.filter((W) => W.t > 0);
}, room(I) { for (const W of I.st.pins || []) I.G.scene.remove(W.m); I.st.pins = []; } };
FX.hook = { charge: charge('hook', (n) => (n > 1 ? 4 : 6)), tick(I, n, dt) {
  if (!every(I, 'hook', n > 1 ? 4 : 6, dt)) return; const G = I.G, R = I.ref(), L = I.near(I.P.pos, 1300).filter((E) => !E.isBoss).sort((a, b) => (a.elite ? 1 : 0) - (b.elite ? 1 : 0)).slice(0, n > 1 ? 2 : 1);
  if (!L.length) { I.st.hookT = (n > 1 ? 4 : 6) - 0.3; return; }
  for (const T of L) { const from = I.hand();
    I.shoot({ pos: from, vel: T.pos.clone().sub(from).normalize().multiplyScalar(2600), mesh: (() => { const g = grp(); mk(g, 8, 0, 0, -6, 16, 22, 10, IRON, 0.1, 0, Math.PI / 2, 0); mk(g, 3, 0, -8, -14, 4, 10, 4, STEEL, 0.2, Math.PI); return g; })(), r: 16, life: 1, homing: 14, target: T,
      onTick: (P) => { G.fx.tracer(I.hand(), P.pos, [0.55, 0.55, 0.6], 3, 0.03); return false; },
      onHit: (E) => { G.audio.playAt('S_Chain', E.pos, 0.7, 1); I.knock(E, V3(0, 980 * (E.elite ? 0.8 : 1), 0)); E.hooked = true;
        I.after(0.42, () => { if (E.dead) return; I.knock(E, V3(0, -1900, 0)); I.after(0.2, () => { const at = E.feet ? E.feet() : E.pos.clone(); I.hurt(E, R * 0.8, at, UP, [0.85, 0.85, 0.9]); G.fx.quake(at, 230); G.fx.dust(at, [0.45, 0.38, 0.3], 200); for (const O of I.near(at, 230, E)) { I.hurt(O, R * 0.5, O.pos, null, [0.85, 0.85, 0.9]); I.stun(O, 1); } G.audio.playAt('S_Slam', at, 0.8, 1); I.P.addShake(0.4); }); });
        return false; } }); }
  G.audio.playAt('S_Chain', I.P.pos, 0.5, 1.3);
} };

// ---- rare
FX.phantom = {
  add(I, n) { I.st.ph = I.st.ph || []; I.st.phKey = ''; },
  build(I, n) { const s = I.st, G = I.G, P = I.P, S = P.slot, key = `${S.def}|${S.tier}|${n}`; if (s.phKey === key) return; s.phKey = key;
    for (const x of s.ph) I.root.remove(x.m); s.ph = [];
    if (S.def < 0) return; for (let k = 0; k < (n > 1 ? 2 : 1); k++) { const m = ghostGun(G, S.def, S.tier || 0); m.scale.setScalar(0.5); I.root.add(m); s.ph.push({ m, kick: 0 }); } },
  tick(I, n, dt) { FX.phantom.build(I, n); const s = I.st, G = I.G, cam = G.camera, q = cam.quaternion, OFF = [[-30, -13, -52], [32, -1, -60]];
    s.ph.forEach((F, k) => { F.kick = Math.max(0, F.kick - dt * 7); const o = OFF[k], want = V3(o[0], o[1] + Math.sin(G.time * 2 + k) * 1.5, o[2] + F.kick * 9).applyQuaternion(q).add(cam.position);
      F.m.position.lerp(want, Math.min(1, dt * 16)); F.m.quaternion.slerp(q, Math.min(1, dt * 14)); F.m.visible = !I.P.wield && I.P.slot.def >= 0; }); },
  fired(I, n, o) { const s = I.st, G = I.G; if (!s.ph || !s.ph.length) return; const now = G.time; if (now < (s.phT || 0)) return; s.phT = now + 0.06;
    const k = n > 1 ? 0.4 : 0.25, dmg = o.damage * Math.min(o.pellets || 1, 4) * k;
    s.ph.forEach((F) => { F.kick = 1; const mz = F.m.position.clone().add(I.aimDir().multiplyScalar(30)), d = o.aim.clone().sub(mz).normalize();
      const hit = I.rayFirst(mz, d, 3000); G.fx.tracer(mz, hit ? hit.at : mz.clone().addScaledVector(d, 2500), [0.55, 0.9, 1], 3, 0.06); G.fx.flash(mz, [0.55, 0.9, 1], 26, 0.05, false);
      if (hit && hit.E) I.hurt(hit.E, dmg, hit.at, d, [0.55, 0.9, 1]); }); },
};
FX.mortar = {
  fired(I) { I.st.mFire = I.G.time; },
  hit(I, n, h) { I.st.mHit = h.at.clone(); I.st.mHitT = I.G.time; },
  charge: charge('mortar', (n) => (n > 1 ? 3 : 4)),
  tick(I, n, dt) { const s = I.st, G = I.G; if (G.time - (s.mFire || -9) > 0.35) return; if (!every(I, 'mortar', n > 1 ? 3 : 4, dt)) return;
    const R = I.ref(), aim = s.mHit && G.time - (s.mHitT || -9) < 3 ? s.mHit.clone() : I.aimAt(1800), from = I.P.pos.clone().add(V3(0, 70, 0)).addScaledVector(flat(I.aimDir()), -20);
    for (let k = 0; k < (n > 1 ? 3 : 1); k++) { const to = I.floor(aim.clone().add(k ? V3(rnd(-180, 180), 0, rnd(-180, 180)) : V3())).add(V3(0, 4, 0));
      I.after(k * 0.18, () => { I.lob(from, to, 1.0, { mesh: M.shell(), r: 14, onEnd: (at) => I.blast(at, n > 1 ? 300 : 260, R * (n > 1 ? 1.1 : 1), [1, 0.55, 0.2]) }); G.audio.playAt('S_Launcher', from, 0.5, 0.7); G.fx.puff(from, [0.7, 0.7, 0.7], 50, 0.5); }); } },
};
FX.overcharge = {
  ability(I, n) { const s = I.st, G = I.G; if (G.time < (s.ocCd || 0)) return; s.ocCd = G.time + 10; s.ocT = n > 1 ? 8 : 5; G.hud.floater(I.P.eye().add(I.aimDir().multiplyScalar(160)), 'OVERCHARGED', ZAP, 1.1); I.P.play('S_PowerUp', 0.7, 1.5); },
  pierce(I) { return I.st.ocT > 0 ? 2 : 0; },
  pre(I, n, C) { if (I.st.ocT > 0) C.tracer = [0.55, 0.8, 1]; },
  hit(I, n, h) { const s = I.st, G = I.G; if (!(s.ocT > 0)) return; if (!h.E.isBoss) { I.stun(h.E, 0.6); I.knock(h.E, flat(h.dir || V3()).multiplyScalar(260).add(V3(0, 220, 0))); }
    if (n > 1 && G.time > (s.ocX || 0)) { s.ocX = G.time + 0.07; I.blast(h.at, 150, I.ref() * 0.35, ZAP); } },
  tick(I, n, dt) { const s = I.st; if (!(s.ocT > 0)) return; s.ocT -= dt; if (Math.random() < dt * 14) { const mz = I.G.vm.muzzleWorld ? I.G.vm.muzzleWorld() : I.P.eye(); I.G.fx.sparks(mz, UP, ZAP, 2); } },
};
FX.bladewave = { swing(I, n, w) {
  if (!w && n < 2) return; const G = I.G, R = I.ref(), d = flat(I.aimDir()), wd = n > 1 ? 210 : 105, hit = new Set(), at = I.P.pos.clone().add(V3(0, -10, 0)).addScaledVector(d, 50);
  I.shoot({ pos: at, vel: d.clone().multiplyScalar(1500), mesh: M.wave(wd), r: 10, life: 0.6, face: true,
    onTick: (P, dt) => { const step = d.clone().multiplyScalar(1500 * dt), wall = G.phys.raycast(P.pos, d, step.length() + 20); if (wall) { P.life = 0; return true; } P.pos.add(step);
      const right = V3(-d.z, 0, d.x); for (const E of I.near(P.pos, wd + 60)) { if (hit.has(E)) continue; const v = E.pos.clone().sub(P.pos); if (Math.abs(v.dot(d)) > 80 || Math.abs(v.dot(right)) > wd + (E.radius || 30)) continue; hit.add(E); I.hurt(E, R * (n > 1 ? 1 : 0.8), E.pos, d, [0.8, 0.95, 1]); G.fx.add({ pos: E.pos.clone(), life: 0.18, size0: 90, size1: 130, rot: rnd(0, 360), c0: [0.85, 0.97, 1, 1], tex: 'FX_Slash', glow: 2 }); }
      return true; } });
  I.P.play('S_SwingBig', 0.6, 1.3); G.audio.playAt('S_Blade', at, 0.5, 1.6);
} };
FX.blackhole = {
  blast(I, n, t, at, GP) { if (t === 6 || (GP && (GP.bh || GP.child))) return false; const N = GRENADES[t] || GRENADES[0], R0 = N.radius * (1 + I.P.stat('ExplosionRadius'));
    (I.st.holes || (I.st.holes = [])).push({ at: at.clone(), t: n > 1 ? 2.5 : 1.5, T: n > 1 ? 2.5 : 1.5, r: R0 * (n > 1 ? 1.6 : 1.3), gt: t, m: null }); I.G.audio.playAt('S_Grapple', at, 0.7, 0.45); return true; },
  tick(I, n, dt) { const H = I.st.holes; if (!H || !H.length) return; const G = I.G;
    for (const Z of H) { Z.t -= dt;
      if (!Z.m) { Z.m = grp(); mk(Z.m, 2, 0, 0, 0, 1, 1, 1, [0.02, 0.01, 0.04], 0); mk(Z.m, 2, 0, 0, 0, 1.7, 1.7, 1.7, addMat([0.55, 0.3, 1], 0.4)); Z.m.position.copy(Z.at).add(V3(0, 60, 0)); G.scene.add(Z.m); }
      const k = 1 - Z.t / Z.T; Z.m.scale.setScalar(30 + 50 * Math.min(1, k * 3)); Z.m.rotation.y += dt * 4;
      for (const E of G.enemies) { if (E.dead || E.burrowed || E.isBoss || E.anchored || E.remote) continue; const v = Z.at.clone().sub(E.pos); v.y = 0; const d = v.length(); if (d > Z.r * 1.4 || d < 30) continue; E.vel.addScaledVector(v.normalize(), (n > 1 ? 3400 : 2500) * dt * (1 - d / (Z.r * 1.4) * 0.5)); }
      for (let i = 0; i < 3; i++) { const a = rnd(0, TAU), r = Z.r * rnd(0.6, 1.2), p = Z.at.clone().add(V3(Math.cos(a) * r, rnd(10, 140), Math.sin(a) * r)); G.fx.add({ mode: 'streak', pos: p, vel: Z.at.clone().add(V3(0, 60, 0)).sub(p).multiplyScalar(2.4), life: 0.4, size0: 10, size1: 3, stretch: 4, c0: [0.75, 0.55, 1, 1], c1: [0.3, 0.1, 0.6, 0], tex: 'FX_Spark', glow: 1.6 }); }
      if (Z.t <= 0) { G.scene.remove(Z.m); const N = GRENADES[Z.gt] || GRENADES[0]; I.P.grenadeBlast(Z.gt, Z.at, { bh: true, gtype: Z.gt, altDmg: I.P.grenadeDamage(N.dmg) * (n > 1 ? 2 : 1) }); } }
    I.st.holes = H.filter((Z) => Z.t > 0); },
  room(I) { for (const Z of I.st.holes || []) if (Z.m) I.G.scene.remove(Z.m); I.st.holes = []; },
};
FX.orb = { charge: charge('orb', (n) => (n > 1 ? 5 : 8)), tick(I, n, dt) {
  if (!every(I, 'orb', n > 1 ? 5 : 8, dt)) return; const G = I.G, R = I.ref(), to = I.aimAt(1600), from = I.P.eye().addScaledVector(I.aimDir(), 70).add(V3(0, -20, 0)); let z = 0;
  I.shoot({ pos: from, vel: to.clone().sub(from).normalize().multiplyScalar(380), mesh: M.orb(), r: 30, life: 2.2, face: false, spinY: 3,
    onTick: (P, dt2) => { P.pos.addScaledVector(P.vel, dt2); if (G.phys.raycast(P.pos, P.vel.clone().normalize(), 40)) P.life = 0; z -= dt2;
      if (z <= 0) { z = 0.12; const L = I.near(P.pos, 480); if (L.length) { const T = L[Math.floor(Math.random() * Math.min(4, L.length))]; G.fx.add({ mode: 'streak', pos: P.pos.clone(), vel: T.pos.clone().sub(P.pos).normalize().multiplyScalar(3000), life: Math.min(0.25, T.pos.distanceTo(P.pos) / 3000), size0: 12, size1: 6, stretch: 6, c0: [0.9, 0.98, 1, 1], tex: 'FX_Shard', glow: 1.5 }); I.hurt(T, R * 0.3, T.pos, null, ICE); I.chill(T, 0.35, 2); } }
      return true; },
    onEnd: (at) => { G.fx.frostBurst(at, 300); for (const E of I.near(at, 300)) { I.hurt(E, R * 0.8, E.pos, null, ICE); I.chill(E, 0.5, 3); if (n > 1) I.freeze(E, 1.5); } G.audio.playAt('S_ShieldBreak', at, 0.6, 1.3); } });
  I.P.play('S_Frost', 0.6, 0.8);
} };
FX.inferno = { charge: charge('inferno', () => 10), tick(I, n, dt) {
  const s = I.st, G = I.G, R = I.ref(); s.rings = s.rings || [];
  if (every(I, 'inferno', 10, dt)) { for (let k = 0; k < (n > 1 ? 2 : 1); k++) I.after(k * 0.5, () => { s.rings.push({ c: I.feet(), r: 40, max: n > 1 ? 850 : 700, hit: new Set(), z: 0, mark: 250 }); G.audio.playAt('S_Flame', I.P.pos, 0.8, 0.7); }); I.P.addShake(0.3); }
  for (const Z of s.rings) { Z.r += 950 * dt; Z.z -= dt;
    for (const E of I.near(Z.c, Z.r + 80)) { if (Z.hit.has(E)) continue; const d = Math.hypot(E.pos.x - Z.c.x, E.pos.z - Z.c.z); if (Math.abs(d - Z.r) > 80) continue; Z.hit.add(E); I.hurt(E, R * 0.7, E.pos, flat(E.pos.clone().sub(Z.c)), FIRE); I.burn(E, R * 0.3, 3); }
    if (Z.z <= 0) { Z.z = 0.04; const N = Math.min(30, Math.round(Z.r / 28)); for (let i = 0; i < N; i++) { const a = i / N * TAU + rnd(0, 0.2); I.flame(Z.c.clone().add(V3(Math.cos(a) * Z.r, 0, Math.sin(a) * Z.r)), 1.3, 0.7); } }
    if (n > 1 && Z.r > Z.mark) { Z.mark += 250; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rnd(0, 0.5); I.fire(I.floor(Z.c.clone().add(V3(Math.cos(a) * Z.r, 60, Math.sin(a) * Z.r))), 110, 3, R * 0.35); } } }
  s.rings = s.rings.filter((Z) => Z.r < Z.max);
} };
FX.owl = {
  add(I, n) { const s = I.st, N = n > 1 ? 2 : 1; s.owls = s.owls || []; while (s.owls.length < N) { const m = M.owl(); I.root.add(m); s.owls.push({ m, st: 'fly', cd: 1 + s.owls.length * 1.2, t: 0, a: s.owls.length * Math.PI, T: null, p0: null, p: I.P.pos.clone().add(V3(0, 240, 0)) }); } },
  tick(I, n, dt) { const s = I.st, G = I.G, P = I.P, R = I.ref();
    s.owls.forEach((O, k) => { O.a += dt * 1.1; O.cd -= dt; const circ = P.pos.clone().add(V3(Math.cos(O.a) * 300, 190 + Math.sin(O.a * 2) * 15, Math.sin(O.a) * 300));
      const flap = O.st === 'dive' ? 0.2 : Math.sin(G.time * 12 + k) * 0.6; for (const [w, sg] of O.m.userData.wings) w.rotation.z = sg * flap;
      if (O.st === 'fly') { O.p.lerp(circ, Math.min(1, dt * 3)); const fwd = V3(-Math.sin(O.a), 0, Math.cos(O.a)); O.m.lookAt(O.p.clone().sub(fwd)); if (O.cd <= 0 && I.fighting) { const L = I.near(P.pos, 1200); const T = L.find((E) => !s.owls.some((X) => X !== O && X.T === E)) || L[0]; if (T) { O.st = 'dive'; O.T = T; O.t = 0; O.p0 = O.p.clone(); } } }
      else if (O.st === 'dive') { O.t += dt / 0.42; const T = O.T; if (!I.ok(T)) { O.st = 'back'; O.t = 0; }
        else { const to = T.pos.clone().add(V3(0, 20, 0)), q = Math.min(1, O.t), mid = O.p0.clone().lerp(to, 0.5).add(V3(0, 60, 0)); O.p = O.p0.clone().lerp(mid, q).lerp(mid.clone().lerp(to, q), q); O.m.lookAt(O.p.clone().add(O.p.clone().sub(to)));
          if (O.t >= 1) { I.hurt(T, R, T.pos, null, [1, 0.85, 0.5]); G.fx.add({ pos: T.pos.clone(), life: 0.2, size0: 100, size1: 140, rot: rnd(0, 360), c0: [1, 0.9, 0.6, 1], tex: 'FX_Slash', glow: 2 }); G.fx.sparks(T.pos, UP, [1, 0.8, 0.4], 10);
            for (const E of I.near(T.pos, 170, T)) { I.hurt(E, R * 0.5, E.pos, null, [1, 0.85, 0.5]); if (n > 1) I.stun(E, 1); }
            if (n > 1) { I.stun(T, 1); I.knock(T, V3(0, 300, 0)); } G.audio.playAt('S_Blade', T.pos, 0.7, 1.1); G.audio.playAt('S_Wings', T.pos, 0.5, 1.2); O.st = 'back'; O.t = 0; O.cd = n > 1 ? 2.5 : 3; } } }
      else { O.p.lerp(circ, Math.min(1, dt * 4)); O.m.lookAt(O.p.clone().sub(circ.clone().sub(O.p))); if (O.p.distanceTo(circ) < 30) O.st = 'fly'; }
      O.m.position.copy(O.p); }); },
};
FX.swapburst = { swap(I, n) {
  const s = I.st, G = I.G; if (G.time < (s.swT || 0)) return; s.swT = G.time + 2;
  I.after(0.28, () => { const P = I.P, S = P.slot; if (S.def < 0 || P.wield || P.dead) return; const W = G.data.weapons[S.def], N = n > 1 ? 9 : 5, spr = (n > 1 ? 60 : 40) * Math.PI / 180, dmg = Math.max(W.dmg * Math.max(1, W.pellets || 1) * (P.evoMult ? P.evoMult(S) : 1) * 0.8, I.ref() * (n > 1 ? 0.4 : 0.35));   // never less than a fair share of a basic enemy, whatever the gun
    const eye = P.eye(), d0 = I.aimDir(), mz = G.vm.muzzleWorld ? G.vm.muzzleWorld() : eye.clone();
    for (let k = 0; k < N; k++) { const d = d0.clone().applyAxisAngle(UP, -spr / 2 + spr * k / (N - 1)), hit = I.rayFirst(eye, d, 3000), end = hit ? hit.at : eye.clone().addScaledVector(d, 2500);
      G.fx.tracer(mz, end, [1, 0.85, 0.5], 4, 0.08);
      if (hit && hit.E) { I.hurt(hit.E, dmg, hit.at, d, [1, 0.85, 0.5]); if (n > 1) { const nx = I.nearest(hit.E.pos, 600, hit.E); if (nx) { G.fx.tracer(hit.at, nx.pos, [1, 0.85, 0.5], 3, 0.08); I.hurt(nx, dmg * 0.6, nx.pos, null, [1, 0.85, 0.5]); } } } }
    G.fx.flash(mz, [1, 0.85, 0.5], 80, 0.1, true); P.play('S_Revolver', 0.8, 0.9); P.play('S_Shotgun', 0.4, 1.3); P.addShake(0.5); });
} };
FX.chains = { charge: charge('chains', (n) => (n > 1 ? 4 : 6)), tick(I, n, dt) {
  const s = I.st, G = I.G; s.holds = s.holds || [];
  if (every(I, 'chains', n > 1 ? 4 : 6, dt)) { const c = I.floor(I.aimAt(1800)), L = I.near(c, n > 1 ? 420 : 300).filter((E) => !E.isBoss).slice(0, n > 1 ? 10 : 6);
    if (!L.length) s.chainsT = (n > 1 ? 4 : 6) - 0.5;
    else { const hold = n > 1 ? 2.5 : 1.5; G.fx.rune(c, n > 1 ? 420 : 300, [0.5, 0.95, 1], 0.6);
      for (const E of L) { const m = M.chain(); G.scene.add(m); s.holds.push({ E, m, t: hold, z: 0, dmg: I.ref() * (n > 1 ? 0.8 : 0.5) * 0.25 / hold }); I.stun(E, hold); I.chill(E, 0.98, hold); G.fx.rune(I.floor(E.pos), 70, [0.5, 0.95, 1], hold); }
      G.audio.playAt('S_Chain', c, 0.8, 0.8); } }
  for (const H of s.holds) { H.t -= dt; H.z -= dt; if (H.E.dead) H.t = 0; const f = H.E.feet ? H.E.feet() : H.E.pos.clone(); H.m.position.copy(f); H.m.rotation.y += dt * 0.6; const h = Math.max(20, (H.E.pos.y - f.y) + 10); H.m.scale.set(1, h / 100, 1);
    if (H.E.vel && !H.E.remote) { H.E.vel.x *= 0.5; H.E.vel.z *= 0.5; }
    if (H.z <= 0 && H.t > 0) { H.z = 0.25; I.hurt(H.E, H.dmg, H.E.pos, null, [0.55, 0.95, 1]); }
    if (H.t <= 0) G.scene.remove(H.m); }
  s.holds = s.holds.filter((H) => H.t > 0);
}, room(I) { for (const H of I.st.holds || []) I.G.scene.remove(H.m); I.st.holds = []; } };
FX.ram = { charge: charge('ram', (n) => (n > 1 ? 6 : 10)), tick(I, n, dt) {
  const s = I.st, G = I.G; s.rams = s.rams || [];
  if (every(I, 'ram', n > 1 ? 6 : 10, dt)) { const d = flat(I.aimDir()), right = V3(-d.z, 0, d.x);
    if (!I.near(I.P.pos, 1500).length) s.ramT = (n > 1 ? 6 : 10) - 0.5;
    else for (let k = 0; k < (n > 1 ? 2 : 1); k++) { const at = I.floor(I.P.pos.clone().addScaledVector(right, n > 1 ? (k ? 90 : -90) : 60).addScaledVector(d, -20).add(V3(0, 60, 0))), m = M.ram(); m.position.copy(at); m.rotation.y = Math.atan2(-d.x, -d.z); G.scene.add(m); s.rams.push({ m, d, right, t: 0, hit: new Set() }); }
    if (s.rams.length) G.audio.playAt('S_Stomp', I.P.pos, 0.7, 0.8); }
  const R = I.ref();
  for (const Q of s.rams) { Q.t += dt; const step = Q.d.clone().multiplyScalar(1500 * dt), p = Q.m.position;
    if (G.phys.raycast(p.clone().add(V3(0, 50, 0)), Q.d, step.length() + 60)) { Q.t = 9; G.fx.dust(p, [0.5, 0.42, 0.32], 200); G.audio.playAt('S_Slam', p, 0.6, 1); }
    p.add(step); const f = I.floor(p.clone().add(V3(0, 80, 0))); p.y += (f.y - p.y) * Math.min(1, dt * 12);
    Q.m.userData.legs.forEach((l, k) => { l.rotation.x = Math.sin(Q.t * 26 + k * Math.PI * (k > 1 ? 0.5 : 1)) * 0.7; });
    if (Math.random() < dt * 20) G.fx.dust(p, [0.5, 0.42, 0.32], 70);
    for (const E of I.near(p.clone().add(V3(0, 40, 0)), 115)) { if (Q.hit.has(E)) continue; Q.hit.add(E); const side = Math.sign(E.pos.clone().sub(p).dot(Q.right)) || 1; I.hurt(E, R * (n > 1 ? 1 : 0.9), E.pos, Q.d, [1, 0.85, 0.5]);
      if (!E.isBoss) I.knock(E, Q.right.clone().multiplyScalar(side * (n > 1 ? 1000 : 620) * (E.elite ? 0.5 : 1)).addScaledVector(Q.d, 300).add(V3(0, (n > 1 ? 520 : 320) * (E.elite ? 0.5 : 1), 0)));
      G.fx.sparks(E.pos, UP, [1, 0.8, 0.4], 8); G.audio.playAt('S_Blunt', E.pos, 0.7, 0.7); }
    if (Q.t > 0.75) { G.scene.remove(Q.m); G.fx.puff(p.clone().add(V3(0, 40, 0)), [0.9, 0.8, 0.5], 90, 0.5); } }
  s.rams = s.rams.filter((Q) => Q.t <= 0.75);
}, room(I) { for (const Q of I.st.rams || []) I.G.scene.remove(Q.m); I.st.rams = []; } };

// ---- epic
FX.orbital = { charge: charge('orbital', (n) => (n > 1 ? 8 : 12)), tick(I, n, dt) {
  const s = I.st, G = I.G;
  if (!s.beam && every(I, 'orbital', n > 1 ? 8 : 12, dt)) { s.beam = { p: I.floor(I.aimAt(2400)), t: n > 1 ? 3.5 : 2, z: 0 }; G.audio.playAt('S_Beam', s.beam.p, 0.9, 0.7); G.audio.playAt('S_Explosion', s.beam.p, 0.4, 0.6); }
  const B = s.beam; if (!B) return; B.t -= dt; B.z -= dt; const R = I.ref(), r = n > 1 ? 240 : 140;
  const want = I.floor(I.aimAt(2400)), v = want.clone().sub(B.p); v.y = 0; const d = v.length(); if (d > 1) B.p.addScaledVector(v.normalize(), Math.min(d, 700 * dt)); B.p.y = I.floor(B.p.clone().add(V3(0, 200, 0))).y;
  const top = B.p.clone().add(V3(0, 1600, 0)); G.fx.beam(top, B.p, [1, 0.92, 0.65], r * 0.9, 0.05, true); G.fx.beam(top, B.p, [1, 1, 1], r * 0.35, 0.05, true); G.fx.glowAt(B.p.clone().add(V3(0, 40, 0)), [1, 0.85, 0.5], r * 4, 0.05);
  for (let i = 0; i < 3; i++) { const a = rnd(0, TAU); I.flame(B.p.clone().add(V3(Math.cos(a) * r * rnd(0.2, 1), 0, Math.sin(a) * r * rnd(0.2, 1))), 1.2); }
  if (B.z <= 0) { B.z = 0.1; for (const E of I.near(B.p, r)) { I.hurt(E, R * 1.4 * 0.1, E.pos, UP, [1, 0.9, 0.6]); I.burn(E, R * 0.25, 1.5); } if (Math.random() < 0.35) G.fx.decal('FX_Scorch', B.p.clone().add(V3(0, 2, 0)), UP, r * 1.2, [1, 1, 1, 0.8], 8); }
  if (B.t <= 0) s.beam = null;
}, room(I) { I.st.beam = null; } };
FX.comet = { fired(I, n, o) {
  const s = I.st; s.cmN = (s.cmN || 0) + 1; if (s.cmN % (n > 1 ? 10 : 15)) return; const G = I.G, R = I.ref(), d = o.aim.clone().sub(o.muzzle).normalize(); let lastFire = o.muzzle.clone();
  I.shoot({ pos: o.muzzle.clone(), vel: d.multiplyScalar(2400), mesh: M.comet(), r: 32, life: 1.4, pierce: 99, face: false,
    trail: [0.016, (P) => { I.flame(P.pos.clone().add(V3(rnd(-12, 12), rnd(-12, 12), rnd(-12, 12))), 1.4, 0.3); if (P.pos.distanceTo(lastFire) > 160) { lastFire = P.pos.clone(); const f = I.floor(P.pos.clone()); if (P.pos.y - f.y < 260) I.fire(f, 90, 3, R * 0.35); } }],
    onHit: (E, at) => { I.hurt(E, R * 1.2, at, null, [1, 0.7, 0.3]); I.burn(E, R * 0.4, 3); G.fx.partHit('fire', at); return true; },
    onEnd: (at) => { if (n > 1) I.blast(at, 280, R * 1.2, [1, 0.55, 0.15]); else G.fx.fireBurst(at, 150); } });
  G.audio.playAt('S_Flame', o.muzzle, 0.7, 1.4); G.audio.playAt('S_Launcher', o.muzzle, 0.5, 1.1);
} };
FX.tesla = { charge: charge('tesla', (n) => (n > 1 ? 10 : 15)), tick(I, n, dt) {
  const s = I.st, G = I.G; s.coils = s.coils || [];
  if (every(I, 'tesla', n > 1 ? 10 : 15, dt)) { const right = V3(-I.aimDir().z, 0, I.aimDir().x).normalize(), at = I.floor(I.P.pos.clone().addScaledVector(right, 130).add(V3(0, 60, 0))), m = M.coil(); m.position.copy(at).add(V3(0, 520, 0)); G.scene.add(m); s.coils.push({ m, at, t: n > 1 ? 12 : 8, fall: 0.35, z: 0.6 }); while (s.coils.length > 2) { const x = s.coils.shift(); G.scene.remove(x.m); } }
  const R = I.ref();
  for (const T of s.coils) {
    if (T.fall > 0) { T.fall -= dt; T.m.position.y = T.at.y + Math.max(0, T.fall / 0.35) * 520; if (T.fall <= 0) { G.fx.quake(T.at, 160); G.fx.dust(T.at, [0.45, 0.38, 0.3], 200); for (const E of I.near(T.at, 160)) I.hurt(E, R * 0.6, E.pos, UP, ZAP); G.audio.playAt('S_Slam', T.at, 0.8, 1.2); } continue; }
    T.t -= dt; T.z -= dt; const top = T.m.position.clone().add(V3(0, 132, 0)); T.m.userData.top.scale.setScalar(30 + Math.sin(G.time * 20) * 4);
    if (Math.random() < dt * 10) G.fx.arc(top, top.clone().add(V3(rnd(-60, 60), rnd(-90, -20), rnd(-60, 60))), ZAP);
    if (T.z <= 0) { T.z = 1; const L = I.near(top, 650).slice(0, n > 1 ? 5 : 3); for (const E of L) { G.fx.arc(top, E.pos, ZAP); G.fx.arc(top, E.pos, [1, 1, 1]); I.hurt(E, R * 0.5, E.pos, null, ZAP); I.shock(E); G.fx.partHit('shock', E.pos); } if (L.length) G.audio.playAt('S_Zap', top, 0.7, 0.9); }
    if (T.t <= 0) { G.scene.remove(T.m); G.fx.shockStrike(T.at, 120); } }
  s.coils = s.coils.filter((T) => T.t > 0);
}, room(I) { for (const T of I.st.coils || []) I.G.scene.remove(T.m); I.st.coils = []; } };
FX.wildfire = { tick(I, n, dt) {
  const s = I.st, G = I.G; s.wfT = (s.wfT || 0) + dt; if (s.wfT < 1) return; s.wfT = 0; let spread = 0; const R = I.ref();
  for (const E of G.enemies) { if (spread > 24) break; if (E.dead || !(E.burnT > 0) || !(E.burnDps > 0)) continue;
    const L = I.near(E.pos, 320, E).filter((O) => !(O.burnT > 0)).slice(0, n > 1 ? 3 : 1);
    for (const O of L) { O.applyBurn(Math.min(E.burnDps * (n > 1 ? 2 : 1), R), 3); G.fx.add({ mode: 'streak', pos: E.pos.clone().add(V3(0, 30, 0)), vel: O.pos.clone().sub(E.pos).multiplyScalar(4), life: 0.25, size0: 22, size1: 10, stretch: 4, c0: [1, 0.7, 0.3, 1], c1: [1, 0.3, 0.05, 1], tex: 'FX_Flame', glow: 1.4 }); G.fx.partHit('fire', O.pos); spread++; } }
  if (spread) G.audio.playAt('S_Flame', I.P.pos, 0.25, 1.3);
} };
FX.blizzard = { charge: charge('blizzard', (n) => (n > 1 ? 10 : 15)), tick(I, n, dt) {
  const s = I.st, G = I.G, P = I.P;
  if (!(s.bzT > 0) && every(I, 'blizzard', n > 1 ? 10 : 15, dt)) { s.bzT = 5; s.bzZ = 0; P.play('S_Frost', 0.8, 0.6); G.fx.frostBurst(I.feet(), 600); }
  if (!(s.bzT > 0)) return; s.bzT -= dt; s.bzZ -= dt; const R = I.ref(), rad = 1000;
  for (let i = 0; i < 4; i++) { const a = rnd(0, TAU), d = rnd(150, rad), p = P.pos.clone().add(V3(Math.cos(a) * d, rnd(-60, 200), Math.sin(a) * d)), tan = V3(-Math.sin(a), rnd(-0.3, 0), Math.cos(a)); G.fx.add({ pos: p, vel: tan.multiplyScalar(rnd(500, 800)), life: rnd(0.6, 1), size0: rnd(10, 18), size1: 6, rot: rnd(0, 360), rotVel: rnd(-200, 200), c0: [1, 1, 1, 0.95], c1: [0.8, 0.9, 1, 0], tex: 'FX_Snow', glow: 0.8 }); }
  if (Math.random() < dt * 3) { const a = rnd(0, TAU), p = P.pos.clone().add(V3(Math.cos(a) * rnd(100, 700), rnd(0, 120), Math.sin(a) * rnd(100, 700))); G.fx.add({ pos: p, vel: V3(-Math.sin(a) * 300, 0, Math.cos(a) * 300), life: 1.4, size0: 200, size1: 380, rot: rnd(0, 360), rotVel: 40, c0: [0.9, 0.95, 1, 0.25], c1: [0.8, 0.9, 1, 0], tex: 'FX_Puff' }); }
  if (s.bzZ <= 0) { s.bzZ = 0.25; const L = I.near(P.pos, rad); for (const E of L) I.chill(E, 0.45, 0.6);
    for (let k = 0; k < (n > 1 ? 2 : 1) && L.length; k++) { const T = L[Math.floor(Math.random() * L.length)], from = T.pos.clone().add(V3(rnd(-150, 150), 700, rnd(-150, 150)));
      G.fx.add({ mode: 'streak', pos: from, vel: T.pos.clone().sub(from).multiplyScalar(1 / 0.18), life: 0.18, size0: 16, size1: 10, stretch: 6, c0: [1, 1, 1, 1], c1: [0.7, 0.9, 1, 1], tex: 'FX_Shard', glow: 1 });
      I.after(0.18, () => { if (!I.ok(T)) return; I.hurt(T, R * 0.35, T.pos, UP, ICE); G.fx.partHit('ice', T.pos); if (n > 1) I.freeze(T, 1); }); } }
} };
FX.bell = { charge: charge('bell', () => 10), tick(I, n, dt) {
  const s = I.st, G = I.G, P = I.P; s.waves = s.waves || [];
  if (every(I, 'bell', 10, dt)) { const m = M.bell(); G.scene.add(m); s.bellM = { m, t: 0 }; }
  if (s.bellM) { const B = s.bellM; B.t += dt; B.m.position.copy(P.pos).addScaledVector(flat(I.aimDir()), 220).add(V3(0, 240, 0)); B.m.rotation.z = Math.sin(B.t * 7) * 0.35 * Math.min(1, B.t * 2); B.m.scale.setScalar(Math.min(1, B.t * 4));
    const ring = (max, pitch) => { s.waves.push({ c: I.feet(), r: 40, max, hit: new Set() }); P.play('S_Bell', 1, pitch); G.fx.flash(B.m.position, [1, 0.85, 0.5], 200, 0.2, true); P.addShake(0.6); };
    if (B.t >= 0.5 && !B.r1) { B.r1 = true; ring(700, 0.75); }
    if (n > 1 && B.t >= 1.1 && !B.r2) { B.r2 = true; ring(1200, 0.6); }
    if (B.t > (n > 1 ? 1.8 : 1.2)) { G.scene.remove(B.m); s.bellM = null; } }
  const R = I.ref();
  for (const W of s.waves) { W.r += 1600 * dt; G.fx.ring(W.c, W.r, [1, 0.85, 0.5], 0.06);
    for (const E of I.near(W.c, W.r + 90)) { if (W.hit.has(E)) continue; const d = Math.hypot(E.pos.x - W.c.x, E.pos.z - W.c.z); if (d > W.r + 60) continue; W.hit.add(E); I.hurt(E, R * 0.8, E.pos, flat(E.pos.clone().sub(W.c)), [1, 0.9, 0.6]); I.stun(E, 1.2); if (!E.isBoss) I.knock(E, flat(E.pos.clone().sub(W.c)).multiplyScalar(300).add(V3(0, 160, 0))); } }
  s.waves = s.waves.filter((W) => W.r < W.max);
}, room(I) { if (I.st.bellM) I.G.scene.remove(I.st.bellM.m); I.st.bellM = null; I.st.waves = []; } };
FX.spikes = { charge: charge('spikes', (n) => (n > 1 ? 8 : 12)), tick(I, n, dt) {
  const s = I.st, G = I.G; s.sp = s.sp || [];
  if (every(I, 'spikes', n > 1 ? 8 : 12, dt)) { const d0 = flat(I.aimDir()), R = I.ref();
    for (const off of n > 1 ? [-0.42, 0, 0.42] : [0]) { const d = d0.clone().applyAxisAngle(UP, off), hit = new Set();
      for (let k = 0; k < 14; k++) { const dist = 110 + k * 68; I.after(dist / 2200, () => { const at = I.floor(I.P.pos.clone().addScaledVector(d, 0).add(V3(0, 0, 0)).addScaledVector(d, dist).add(V3(0, 120, 0)));
        const m = M.spike(); m.position.copy(at).add(V3(0, -170, 0)); m.rotation.set(rnd(-0.15, 0.15), rnd(0, TAU), rnd(-0.15, 0.15)); G.scene.add(m); s.sp.push({ m, at, t: 0 });
        G.fx.dust(at, [0.4, 0.35, 0.3], 100); if (k % 3 === 0) G.audio.playAt('S_Stomp', at, 0.5, 1.2);
        for (const E of I.near(at.clone().add(V3(0, 40, 0)), 95)) { if (hit.has(E)) continue; hit.add(E); I.hurt(E, R * 1.2, E.pos, UP, [0.85, 0.82, 0.8]); if (!E.isBoss) I.knock(E, V3(rnd(-80, 80), 760 * (E.elite ? 0.6 : 1), rnd(-80, 80))); G.fx.sparks(E.pos, UP, [0.9, 0.85, 0.8], 6); } }); } }
    I.P.addShake(0.5); }
  for (const S of s.sp) { S.t += dt; const up = S.t < 0.08 ? S.t / 0.08 : S.t < 0.6 ? 1 : Math.max(0, 1 - (S.t - 0.6) / 0.3); S.m.position.y = S.at.y - 170 + up * 170; if (S.t > 0.9) G.scene.remove(S.m); }
  s.sp = s.sp.filter((S) => S.t <= 0.9);
}, room(I) { for (const S of I.st.sp || []) I.G.scene.remove(S.m); I.st.sp = []; } };
FX.tornado = { charge: charge('tornado', (n) => (n > 1 ? 8 : 12)), tick(I, n, dt) {
  const s = I.st, G = I.G;
  if (!s.tw && every(I, 'tornado', n > 1 ? 8 : 12, dt)) { const r = n > 1 ? 260 : 180, at = I.floor(I.P.pos.clone().addScaledVector(flat(I.aimDir()), 160).add(V3(0, 80, 0))), m = M.tornado(r); m.position.copy(at); G.scene.add(m);
    s.tw = { m, p: at, to: I.floor(I.aimAt(1800)), t: n > 1 ? 4.5 : 3, r, z: 0, held: new Set() }; G.audio.playAt('S_Dash', at, 0.8, 0.5); }
  const T = s.tw; if (!T) return; T.t -= dt; T.z -= dt; const R = I.ref();
  const v = T.to.clone().sub(T.p); v.y = 0; const d = v.length(); if (d > 10) T.p.addScaledVector(v.normalize(), Math.min(d, 420 * dt)); T.p.y = I.floor(T.p.clone().add(V3(0, 150, 0))).y; T.m.position.copy(T.p);
  T.m.userData.cones.forEach((c, k) => { c.rotation.y += dt * (6 + k * 1.5); c.position.x = Math.sin(G.time * 3 + k) * 8; });
  for (let i = 0; i < 3; i++) { const a = rnd(0, TAU), rr = T.r * rnd(0.6, 1.3); G.fx.add({ pos: T.p.clone().add(V3(Math.cos(a) * rr, rnd(0, 60), Math.sin(a) * rr)), vel: V3(-Math.sin(a) * 600, rnd(100, 300), Math.cos(a) * 600), life: rnd(0.5, 0.8), size0: 50, size1: 120, rot: rnd(0, 360), rotVel: 200, c0: [0.55, 0.48, 0.38, 0.6], c1: [0.5, 0.45, 0.4, 0], tex: 'FX_Puff' }); }
  if (Math.random() < dt * 4) G.audio.playAt('S_Dash', T.p, 0.35, 0.4);
  for (const E of G.enemies) { if (E.dead || E.burrowed || E.isBoss || E.remote) continue; const w = T.p.clone().sub(E.pos); w.y = 0; const dd = w.length(); if (dd > T.r * 1.7) continue;
    const tan = V3(-w.z, 0, w.x).normalize(); E.vel.addScaledVector(w.normalize(), 1600 * dt).addScaledVector(tan, 900 * dt); if (dd < T.r) { E.vel.y = Math.max(E.vel.y, 220); E.grounded = false; T.held.add(E); } }
  if (T.z <= 0) { T.z = 0.25; for (const E of I.near(T.p.clone().add(V3(0, 80, 0)), T.r)) I.hurt(E, R * (n > 1 ? 0.8 : 0.6) * 0.25, E.pos, null, [0.85, 0.8, 0.7]); }
  if (T.t <= 0) { for (const E of T.held) if (!E.dead && !E.isBoss) I.knock(E, flat(E.pos.clone().sub(T.p)).multiplyScalar(900).add(V3(0, 520, 0))); G.scene.remove(T.m); G.fx.dust(T.p, [0.55, 0.48, 0.38], 300); s.tw = null; }
}, room(I) { if (I.st.tw) I.G.scene.remove(I.st.tw.m); I.st.tw = null; } };

// ---- legendary
FX.dragon = {
  add(I) { if (I.st.dragon) return; const m = M.dragon(); I.root.add(m); I.st.dragon = { m, a: 0, cd: 2, br: 0, dir: V3(0, 0, -1), pts: [], p: I.P.pos.clone().add(V3(0, 320, 0)) }; },
  charge: (I, n) => { const D = I.st.dragon; return D ? clamp(1 - D.cd / (n > 1 ? 2 : 4), 0, 1) : 0; },
  tick(I, n, dt) { const D = I.st.dragon, G = I.G, P = I.P, R = I.ref(), ud = D.m.userData;
    D.cd -= I.fighting ? dt : 0; D.a += dt * (D.br > 0 ? 0.3 : 1.2);
    const circ = P.pos.clone().add(V3(Math.cos(D.a) * 420, 300 + Math.sin(D.a * 2) * 25, Math.sin(D.a) * 420)); D.p.lerp(circ, Math.min(1, dt * 2.5));
    const fwd = V3(-Math.sin(D.a), 0, Math.cos(D.a));
    if (D.br <= 0 && D.cd <= 0) { const T = I.nearest(P.pos, 1100); if (T) { D.br = n > 1 ? 1.5 : 1; D.T = T; D.sw = 0; G.audio.playAt('S_Flame', D.p, 0.9, 0.7); } else D.cd = 0.5; }
    let look = D.p.clone().add(fwd);
    if (D.br > 0) { D.br -= dt; D.sw += dt; const T = I.ok(D.T) ? D.T : I.nearest(P.pos, 1100); if (T) { const base = T.pos.clone().sub(D.p).normalize(), sweep = n > 1 ? Math.sin(D.sw * 3) * 0.45 : 0; D.dir = base.applyAxisAngle(UP, sweep); look = D.p.clone().add(D.dir); }
      const head = D.p.clone().addScaledVector(D.dir, 40);
      for (let i = 0; i < 4; i++) { const v = D.dir.clone().add(V3(rnd(-0.08, 0.08), rnd(-0.08, 0.08), rnd(-0.08, 0.08))).normalize().multiplyScalar(rnd(1100, 1500)); G.fx.add({ pos: head.clone(), vel: v, drag: 0.6, life: rnd(0.4, 0.55), size0: 30, size1: 120, rot: rnd(0, 360), rotVel: rnd(-90, 90), c0: [1, 0.85, 0.45, 1], c1: [1, 0.3, 0.05, 1], fadeOut: 0.5, tex: Math.random() < 0.5 ? 'FX_Flame' : 'FX_FlameUp', glow: 1.3 }); }
      D.z = (D.z || 0) - dt; if (D.z <= 0) { D.z = 0.1;
        for (const E of I.near(head, 700)) { const v = E.pos.clone().sub(head); if (v.normalize().dot(D.dir) < Math.cos(0.36)) continue; I.hurt(E, R * (n > 1 ? 0.15 : 0.1), E.pos, D.dir, FIRE); I.burn(E, R * 0.4, 3); }
        if (n > 1) { const hit = I.rayFirst(head, D.dir, 900); if (hit && Math.random() < 0.5) I.fire(I.floor(hit.at.clone().add(V3(0, 40, 0))), 110, 3, R * 0.4); } }
      if (D.br <= 0) D.cd = n > 1 ? 2 : 4; }
    D.m.position.copy(D.p); D.m.lookAt(D.p.clone().sub(look.clone().sub(D.p)));
    ud.wings.forEach(([w, s]) => { w.rotation.z = s * Math.sin(G.time * 7) * 0.55; });
    ud.segs.forEach((sg, k) => { sg.position.set(Math.sin(G.time * 4 - k * 0.7) * 6 * k * 0.4, Math.sin(G.time * 3 - k) * 4, 26 + k * 30); });
    ud.head.position.set(0, 6, -6); },
};
FX.airship = {
  add(I, n) { const s = I.st, N = n > 1 ? 2 : 1; s.ships = s.ships || []; while (s.ships.length < N) { const m = M.airship(); I.root.add(m); s.ships.push({ m, a: s.ships.length * Math.PI, cd: 1 + s.ships.length, p: I.P.pos.clone().add(V3(0, 620, 0)) }); } },
  charge: (I, n) => { const S = I.st.ships && I.st.ships[0]; return S ? clamp(1 - S.cd / 2, 0, 1) : 0; },
  tick(I, n, dt) { const s = I.st, G = I.G, P = I.P, R = I.ref();
    s.ships.forEach((S) => { S.a += dt * 0.45; const circ = P.pos.clone().add(V3(Math.cos(S.a) * 700, 520, Math.sin(S.a) * 700)); S.p.lerp(circ, Math.min(1, dt * 1.5)); const fwd = V3(-Math.sin(S.a), 0, Math.cos(S.a));
      S.m.position.copy(S.p); S.m.lookAt(S.p.clone().add(fwd)); S.m.rotateY(Math.PI); S.m.userData.prop.rotation.z += dt * 30; S.m.userData.body.rotation.z = Math.sin(G.time * 0.8 + S.a) * 0.05;
      S.cd -= I.fighting ? dt : 0; if (S.cd > 0) return; S.cd = n > 1 ? 3 : 2; const L = I.near(P.pos, 1000); if (!L.length) { S.cd = 0.5; return; } const T = L[Math.floor(Math.random() * Math.min(6, L.length))];
      for (let k = 0; k < (n > 1 ? 3 : 1); k++) I.after(k * 0.14, () => { const from = S.m.position.clone().add(V3(0, -60, 0)), to = I.floor((I.ok(T) ? T.pos : from.clone()).clone().addScaledVector(fwd, (k - 1) * 140).add(V3(0, 80, 0)));
        I.lob(from, to, 0.85, { mesh: M.bomb(), r: 16, arc: 0, onEnd: (at) => I.blast(at, 230, R * (n > 1 ? 0.8 : 1), [1, 0.55, 0.2]) }); G.audio.playAt('S_Launcher', from, 0.25, 0.6); }); }); },
};
FX.meteors = { charge: charge('meteors', (n) => (n > 1 ? 10 : 15)), tick(I, n, dt) {
  const s = I.st, G = I.G;
  if (!(s.mtT > 0) && every(I, 'meteors', n > 1 ? 10 : 15, dt)) { s.mtT = 3; s.mtN = n > 1 ? 16 : 10; s.mtZ = 0; s.mtAim = I.floor(I.aimAt(2200)); }
  if (!(s.mtT > 0)) return; s.mtT -= dt; s.mtZ -= dt; if (s.mtZ > 0 || s.mtN <= 0) return; s.mtZ = 3 / (n > 1 ? 16 : 10); s.mtN--;
  const R = I.ref(), aim = I.floor(I.aimAt(2200)); s.mtAim.lerp(aim, 0.5); const a = rnd(0, TAU), to = I.floor(s.mtAim.clone().add(V3(Math.cos(a) * rnd(0, 450), 200, Math.sin(a) * rnd(0, 450)))), back = flat(I.aimDir()).multiplyScalar(-700), from = to.clone().add(back).add(V3(rnd(-200, 200), 1500, rnd(-200, 200))), r = n > 1 ? 270 : 240;
  G.fx.ground(to.clone().add(V3(0, 3, 0)), 'FX_Ring', r * 0.9, r, [1, 0.3, 0.15, 0.8], 0.5, { glow: 2 });
  const m = M.meteor(); if (n > 1) m.scale.setScalar(1.25);
  I.shoot({ pos: from, vel: to.clone().sub(from).normalize().multiplyScalar(2300), mesh: m, r: 30, life: 2, face: true, spin: 4, onHit: () => {},
    trail: [0.016, (P) => { I.flame(P.pos.clone().add(V3(rnd(-18, 18), rnd(-18, 18), rnd(-18, 18))), 1.8, 0.2); if (Math.random() < 0.3) G.fx.add({ pos: P.pos.clone(), life: 0.9, size0: 60, size1: 150, rot: rnd(0, 360), c0: [0.3, 0.25, 0.22, 0.6], c1: [0.2, 0.2, 0.2, 0], tex: 'FX_Smoke' }); }],
    onEnd: (at) => { I.blast(at, r, R * (n > 1 ? 1.6 : 1.5), [1, 0.5, 0.15]); G.fx.quake(at, r); if (n > 1) I.fire(I.floor(at.clone().add(V3(0, 40, 0))), 160, 2.5, R * 0.4); } });
}, room(I) { I.st.mtT = 0; } };
FX.frenzy = {
  charge: (I, n) => (I.st.fzT > 0 ? 1 : clamp((I.st.fzC || 0) / (n > 1 ? 18 : 25), 0, 1)),
  tick(I, n, dt) { const s = I.st, G = I.G; if (s.fzT > 0) { s.fzT -= dt; if (s.fzT <= 0) I.P.play('S_Deny', 0.4, 0.7); return; }
    if (!I.fighting) return; s.fzC = (s.fzC || 0) + dt; if (s.fzC < (n > 1 ? 18 : 25)) return; s.fzC = 0; s.fzT = n > 1 ? 6 : 4;
    G.banner('FRENZY', [1, 0.35, 0.2], 1.2); I.P.play('S_PowerUp', 0.9, 1.1); I.P.fovKick += 8; I.P.addShake(0.5); },
  free(I) { return I.st.fzT > 0; },
  rate(I) { return I.st.fzT > 0 ? 1.6 : 1; },
  pierce(I) { return I.st.fzT > 0 ? 2 : 0; },
  pre(I, n, C) { if (I.st.fzT > 0) C.tracer = [1, 0.45, 0.2]; },
  hit(I, n, h) { const s = I.st, G = I.G; if (!(s.fzT > 0) || n < 2 || G.time < (s.fzX || 0)) return; s.fzX = G.time + 0.07; I.blast(h.at, 150, I.ref() * 0.35, [1, 0.45, 0.2]); },
};

// ------------------------------------------------------------------ the runtime
export class RunItems {
  constructor(P) { this.P = P; this.G = P.game; this.have = {}; this.st = {}; this.pj = []; this.zones = []; this.timers = []; this.pops = []; this.fighting = false; this.root = new THREE.Group(); this.G.scene.add(this.root); }
  lv(k) { return this.have[k] || 0; }
  keys() { return Object.keys(this.have); }
  add(k) { if (!ITEM[k]) return 0; const n = Math.min(2, (this.have[k] || 0) + 1); this.have[k] = n; const F = FX[k]; if (F && F.add) F.add(this, n); return n; }
  charge(k) { const F = FX[k], n = this.have[k]; return F && F.charge && n ? F.charge(this, n) : -1; }
  frenzy() { return this.st.fzT > 0 ? this.st.fzT : 0; }
  each(hook, fn) { for (const k in this.have) { const F = FX[k]; if (F && F[hook]) fn(F, this.have[k], k); } }
  // ---- what the player calls
  tick(dt) {
    const G = this.G, P = this.P; if (!G.descent || !this.keys().length) return;
    this.fighting = !P.dead && G.phase === 'Round' && G.enemies.some((E) => !E.dead && !E.burrowed && E.pos.distanceToSquared(P.pos) < 2200 * 2200);
    for (const T of this.timers) { T.t -= dt; if (T.t <= 0) { T.done = true; try { T.fn(); } catch (e) { console.error(e); } } }
    this.timers = this.timers.filter((T) => !T.done);
    if (!P.dead) this.each('tick', (F, n) => F.tick(this, n, dt));
    this.tickPj(dt); this.tickZones(dt); this.tickPops(dt);
    if (!P.dead) for (const E of G.enemies) if (!E.dead && E.itFrozen > G.time && Math.random() < dt * 5) G.fx.add({ pos: E.pos.clone().add(V3(rnd(-25, 25), rnd(10, 90), rnd(-25, 25))), life: 0.4, size0: 50, size1: 90, rot: rnd(0, 360), c0: [0.85, 0.95, 1, 0.8], c1: [0.6, 0.85, 1, 0], tex: 'FX_Snow', glow: 0.8 });
    this.root.visible = !P.dead;
  }
  fired(o) { this.each('fired', (F, n) => F.fired(this, n, o)); }
  pre(C) { this.each('pre', (F, n) => F.pre(this, n, C)); }
  hit(h) { this.each('hit', (F, n) => F.hit(this, n, h)); }
  reload() { this.each('reload', (F, n) => F.reload(this, n)); }
  dash() { this.each('dash', (F, n) => F.dash(this, n)); }
  slide() { this.each('slide', (F, n) => F.slide(this, n)); }
  onHurt(a) { if (a > 0) this.each('hurt', (F, n) => F.hurt(this, n, a)); }
  grenade(GP) { if (GP) this.each('grenade', (F, n) => F.grenade(this, n, GP)); }
  onBlast(t, at, GP) { let held = false; this.each('blast', (F, n) => { if (!held && F.blast(this, n, t, at, GP)) held = true; }); return held; }
  afterBlast(t, at, GP) { this.each('after', (F, n) => F.after(this, n, t, at, GP)); }
  swing(wield) { this.each('swing', (F, n) => F.swing(this, n, wield)); }
  ability() { this.each('ability', (F, n) => F.ability(this, n)); }
  swap() { this.each('swap', (F, n) => F.swap(this, n)); }
  room() { this.each('room', (F, n) => F.room(this, n)); for (const P of this.pj) if (P.mesh) this.G.scene.remove(P.mesh); this.pj = []; this.zones = []; this.timers = []; for (const Q of this.pops) this.G.scene.remove(Q.m); this.pops = []; }
  rate() { let m = 1; this.each('rate', (F, n) => { m *= F.rate(this, n); }); return m; }
  pierce() { let p = 0; this.each('pierce', (F, n) => { p += F.pierce(this, n); }); return p; }
  free() { let f = false; this.each('free', (F, n) => { f = f || F.free(this, n); }); return f; }
  grenadeRadius() { return this.have.sticky ? 1.3 : 1; }
  // ---- helpers the items share
  ref() { return zombieHealth(Math.max(1, this.G.round || 1)); }
  ok(E) { return !!E && !E.dead && !E.burrowed && !E.emerging; }
  near(at, r, skip) { const out = []; for (const E of this.G.enemies) { if (!this.ok(E) || E === skip || (skip instanceof Set && skip.has(E))) continue; const d = E.pos.distanceTo(at); if (d < r + (E.radius || 30)) out.push([d, E]); } out.sort((a, b) => a[0] - b[0]); return out.map((x) => x[1]); }
  nearest(at, r, skip) { return this.near(at, r, skip)[0] || null; }
  hurt(E, amt, at, dir, col) { if (!this.ok(E) || !(amt > 0)) return 0; return this.P.dealDamage(E, amt, at || E.pos.clone(), dir || V3(), false, 0, true, 0, 0, 0, 0, col || [1, 0.8, 0.5]); }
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
  hand() { const e = this.P.eye(), d = this.aimDir(); return e.addScaledVector(d, 40).add(V3(-d.z * 18, -24, d.x * 18)); }
  feet() { return this.floor(this.P.pos.clone()); }
  floor(p) { const g = this.G.fx.groundY(p.clone().add(V3(0, 10, 0)), 1200); return V3(p.x, g > -1e8 ? g + 2 : p.y - 80, p.z); }
  after(t, fn) { this.timers.push({ t, fn }); }
  flame(p, s = 1, up = 1) { this.G.fx.add({ pos: p.clone(), vel: V3(rnd(-25, 25), rnd(70, 170) * up, rnd(-25, 25)), drag: 1, life: rnd(0.3, 0.5), size0: 28 * s, size1: 12 * s, rot: rnd(-15, 15), c0: [1, 0.85, 0.45, 1], c1: [1, 0.3, 0.05, 1], fadeOut: 0.5, tex: Math.random() < 0.5 ? 'FX_Flame' : 'FX_FlameUp', glow: 1.3 }); }
  fire(at, r, t, dps) { const G = this.G; this.zone({ at: at.clone(), r, t, every: 0.3, hit: (E) => this.burn(E, dps, 1.2), fx: (Z) => { if (Math.random() < 0.6) this.flame(Z.at.clone().add(V3(rnd(-Z.r, Z.r) * 0.5, 0, rnd(-Z.r, Z.r) * 0.5)), 1.1); } }); if (Math.random() < 0.5) G.fx.decal('FX_Scorch', at.clone().add(V3(0, 2, 0)), UP, r * 1.1, [1, 1, 1, 0.7], t + 2); }
  // the first enemy (or wall) along a ray
  rayFirst(from, dir, len) { const G = this.G; let best = null, bt = len; for (const E of G.enemies) { if (!this.ok(E)) continue; const t = G.rayEnemy(from, dir, len, E, 6); if (t !== null && t < bt) { bt = t; best = E; } } const wall = G.phys.raycast(from, dir, len); if (wall && wall.distance < bt) return { E: null, at: wall.point.clone() }; return best ? { E: best, at: from.clone().addScaledVector(dir, bt) } : null; }
  // a moving thing that cuts what it passes: once per enemy per pass (P.hit)
  hitAlong(P, dmg) { for (const E of this.near(P.pos, P.r + 10)) { if (P.hit.has(E)) continue; P.hit.add(E); this.hurt(E, dmg, P.pos.clone(), null, [1, 0.85, 0.55]); this.G.fx.sparks(P.pos.clone(), UP, [1, 0.85, 0.55], 4); } }
  // a ground area that does something to whoever stands in it, every so often
  zone(Z) { Z.z = 0; Z.f = 0; this.zones.push(Z); return Z; }
  tickZones(dt) { for (const Z of this.zones) { Z.t -= dt; Z.z -= dt; if (Z.move) Z.move(Z, dt); if (Z.fx) { Z.f -= dt; if (Z.f <= 0) { Z.f = 0.06; Z.fx(Z); } } if (Z.z <= 0) { Z.z = Z.every || 0.3; if (Z.hit) for (const E of this.near(Z.at.clone().add(V3(0, 40, 0)), Z.r)) Z.hit(E); } } this.zones = this.zones.filter((Z) => Z.t > 0); }
  // meshes that burst out of the ground and sink back (thorns, brambles)
  pop(m, at, rise, hold, sink) { m.position.copy(at); m.scale.set(1, 0.01, 1); this.G.scene.add(m); this.pops.push({ m, t: 0, rise, hold, sink }); }
  tickPops(dt) { for (const Q of this.pops) { Q.t += dt; const k = Q.t < Q.rise ? Q.t / Q.rise : Q.t < Q.rise + Q.hold ? 1 : 1 - (Q.t - Q.rise - Q.hold) / Q.sink; Q.m.scale.set(1, Math.max(0.01, k), 1); if (k <= 0) { this.G.scene.remove(Q.m); Q.done = true; } } this.pops = this.pops.filter((Q) => !Q.done); }
  // ---- the items' own projectiles
  shoot(o) { const P = Object.assign({ age: 0, r: 14, life: 3, gravity: 0, pierce: 0, homing: 0, target: null, seek: 0, hit: new Set(), done: false, face: true, tz: 0 }, o); if (P.mesh) { P.mesh.position.copy(P.pos); this.G.scene.add(P.mesh); } this.pj.push(P); return P; }
  // thrown in an arc that comes down at `to` after `T` seconds
  lob(from, to, T, o) { const g = 980 * (o.gravity || 1), d = to.clone().sub(from), vel = V3(d.x / T, (d.y + 0.5 * g * T * T) / T, d.z / T); return this.shoot(Object.assign({ pos: from.clone(), vel, gravity: o.gravity || 1, life: T + 0.6, face: true }, o)); }
  endPj(P, at, why, E) { if (P.done) return; P.done = true; if (P.mesh) this.G.scene.remove(P.mesh); if (P.onEnd) { try { P.onEnd(at, P, why, E); } catch (e) { console.error(e); } } }
  tickPj(dt) {
    const G = this.G;
    for (const P of this.pj) {
      if (P.done) continue;
      P.age += dt;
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
