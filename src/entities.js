// Projectiles (player rockets/grenades/saws/cards/plasma + hostile acid/orbs), ground hazards (boss shock
// rings, telegraphed blast markers, fire patches) and pickups (clovers, money bags, power-ups).
import { thing } from './pickup3d.js';
import { TONICS } from './data.js';
import { GRENADES } from './grenades.js';
import * as THREE from 'three';
import { toonMaterial, sprite, Cam } from './render.js';
import { PRIM } from './world.js';
import { orbMesh, poolMesh, markMesh, waveMat } from './fxmat.js';
import { inside } from './danger.js';
import { textMesh } from './text.js';
import { lootMesh, grantLoot, lootHue } from './loot.js';
import { XPB } from './mods.js';
import { xpBall } from './pickup3d.js';
import { LOOKS, looksTick, looksClear } from './floorlooks.js';
import { DATA, PICKUP_NAMES, lin, RARITY_HEX } from './data.js';

// (NOTES 430) a gun lying on the ground: its own model, one unit long, about its middle
const ICONS = new Map();   // built while the level loads (warmGun), so a drop does not catch
export const warmGun = (G, name) => { const def = G.data.weapons.findIndex((w) => w.name === name); if (def < 0) return; if (!ICONS.has(def)) ICONS.set(def, gunIcon(G, def)); try { if (G.gunThumb) G.gunThumb(name); } catch (e) { /* no picture */ } };
function gunIcon(G, def) {
  if (ICONS.has(def)) { const m = ICONS.get(def); ICONS.delete(def); return m; }
  const p = new THREE.Group();
  try { const g = G.vm.constructor.displayModel(G, def, 0), b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), k = 1 / Math.max(s.x, s.y, s.z, 1), w = new THREE.Group(); w.add(g); w.scale.setScalar(k); w.position.copy(c).multiplyScalar(-k); p.add(w); } catch (e) { /* the light alone */ }
  return p;
}

const matCache = new Map();
function mat(rgb, glow) {
  const key = rgb.join(',') + '|' + glow;
  if (!matCache.has(key)) { const m = toonMaterial({ glow }); m.uniforms.uColor.value.setRGB(rgb[0], rgb[1], rgb[2]); matCache.set(key, m); }
  return matCache.get(key);
}
function part(group, meshId, pos, size, rgb, glow = 0) {
  const m = new THREE.Mesh(PRIM.GEOS[meshId], mat(rgb, glow));
  m.position.copy(pos);
  m.scale.copy(size);
  group.add(m);
  return m;
}
const UP = new THREE.Vector3(0, 1, 0);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const RING_GEO = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true);
function disposeOwned(group) {
  group.traverse((o) => {
    if (o.userData.ownGeo && o.geometry) o.geometry.dispose();
    if (o.userData.ownMat && o.material) o.material.dispose();
  });
}

// ================================================================== projectiles
export class Projectiles {
  constructor(game, scene) { this.game = game; this.scene = scene; this.list = []; }
  spawn(o) {
    const P = Object.assign({ hostile: false, gravity: 0, damage: 10, splash: 0, life: 5, slow: 0, burn: 0, chains: 0, moneyPerHit: 0, critBonus: 0, procCoef: 1,
      fromProc: false, pierce: 0, bounces: 0, bounceDamp: 0.5, fuse: 0, homing: 0, target: null, kind: 'Orb', color: [1, 1, 1], radius: 14, age: 0, hit: new Set(), trail: 0 }, o);
    const g = new THREE.Group();
    const D = P.radius * 2;
    switch (P.kind) {
      case 'Rocket': case 'Missile':
        P.body = thing('rocket'); P.body.scale.setScalar(D * 2.5); g.add(P.body);
        part(g, 2, V3(0, 0, D * 1.5), V3(D * 0.62, D * 0.62, D * 1.5), P.color, 1.3);
        break;
      case 'Dagger':   // long steel blade, a crossguard, a dark grip; it flies point first
        P.body = part(g, 0, V3(0, 0, D * 1.3), V3(D * 0.42, 3, D * 2.6), [0.86, 0.9, 0.95], 0.7);
        part(g, 0, V3(0, 0, D * 2.75), V3(D * 0.22, 2.4, D * 0.5), [0.95, 0.98, 1], 1.1); part(g, 0, V3(0, 0, -D * 0.02), V3(D * 1.3, 5, D * 0.22), [0.7, 0.55, 0.25], 0.3);
        part(g, 0, V3(0, 0, -D * 0.75), V3(D * 0.3, 6, D * 1.3), [0.14, 0.1, 0.1], 0.05); part(g, 2, V3(0, 0, -D * 1.5), V3(D * 0.5, D * 0.5, D * 0.5), [0.7, 0.55, 0.25], 0.3);
        break;
      case 'Stone': P.body = part(g, 0, V3(0, 0, 0), V3(D * 1.1, D * 0.62, D * 0.95), [0.62, 0.56, 0.47], 0.05); part(g, 0, V3(D * 0.2, D * 0.2, D * 0.1), V3(D * 0.7, D * 0.7, D * 0.6), [0.7, 0.64, 0.54], 0.05).rotation.set(0.5, 0.7, 0.3); part(g, 0, V3(-D * 0.3, -D * 0.1, -D * 0.2), V3(D * 0.6, D * 0.6, D * 0.7), [0.5, 0.45, 0.38], 0.05).rotation.set(0.3, 0.2, 0.8); break;
      case 'Grenade':
        P.body = thing(P.gtype === undefined || P.gtype > 5 ? 0 : P.gtype); P.body.scale.setScalar(D * 1.45); g.add(P.body);
        break;
      case 'Bomb': P.body = thing('bomb'); P.body.scale.setScalar(D * 1.45); g.add(P.body); break;   // (NOTES 515)
      case 'Nail': P.body = part(g, 1, V3(0, 0, 0), V3(1.7, 26, 1.7), [0.8, 0.82, 0.86], 0.45); P.body.rotation.x = Math.PI / 2; part(g, 1, V3(0, 0, 13), V3(4.6, 1.4, 4.6), [0.86, 0.66, 0.3], 0.35).rotation.x = Math.PI / 2; part(g, 3, V3(0, 0, -15), V3(1.7, 5, 1.7), [0.9, 0.92, 0.95], 0.5).rotation.x = -Math.PI / 2; break;   // (NOTES 431)
      case 'Apple':   // (NOTES 431) a red grenade the shape of an apple, a stalk and a leaf
        P.body = part(g, 2, V3(0, 0, 0), V3(D * 1.15, D * 1.05, D * 1.15), [0.74, 0.16, 0.12], 0.3); part(g, 1, V3(0, 0, 0), V3(D * 1.2, D * 0.16, D * 1.2), [0.8, 0.6, 0.25], 0.3); part(g, 1, V3(0, D * 0.62, 0), V3(D * 0.12, D * 0.4, D * 0.12), [0.35, 0.22, 0.12], 0.1); part(g, 2, V3(D * 0.24, D * 0.7, 0), V3(D * 0.5, D * 0.08, D * 0.24), [0.4, 0.55, 0.2], 0.3); break;
      case 'Loot':   // (NOTES 503) out of Old Mouldwarp's sack: a goblet of gold with a stone in it
        P.body = part(g, 3, V3(0, 0, -D * 0.5), V3(D * 1.3, D * 1.3, D * 1.3), [0.95, 0.72, 0.26], 0.55); P.body.rotation.x = Math.PI / 2; part(g, 1, V3(0, 0, D * 0.4), V3(D * 0.3, D * 0.9, D * 0.3), [0.8, 0.56, 0.18], 0.4).rotation.x = Math.PI / 2; part(g, 1, V3(0, 0, D * 0.85), V3(D * 1.0, D * 0.2, D * 1.0), [0.95, 0.72, 0.26], 0.5).rotation.x = Math.PI / 2; part(g, 2, V3(0, D * 0.42, -D * 0.62), V3(D * 0.42, D * 0.42, D * 0.42), [0.9, 0.2, 0.2], 1); break;
      case 'Clod': P.body = part(g, 0, V3(0, 0, 0), V3(D * 1.1, D * 0.8, D * 0.95), [0.42, 0.31, 0.21], 0.05); part(g, 0, V3(D * 0.3, D * 0.2, D * 0.1), V3(D * 0.7, D * 0.7, D * 0.6), [0.33, 0.24, 0.16], 0.05).rotation.set(0.5, 0.7, 0.3); part(g, 0, V3(-D * 0.35, -D * 0.1, -D * 0.2), V3(D * 0.7, D * 0.6, D * 0.7), [0.5, 0.38, 0.26], 0.05).rotation.set(0.3, 0.2, 0.8); break;
      case 'Bone': P.body = part(g, 1, V3(0, 0, 0), V3(D * 0.34, D * 2.1, D * 0.34), [0.9, 0.84, 0.7], 0.2); for (const e of [-1, 1]) for (const f of [-1, 1]) part(g, 2, V3(f * D * 0.2, e * D * 1.08, 0), V3(D * 0.5, D * 0.5, D * 0.5), [0.93, 0.88, 0.76], 0.2); break;
      case 'Rivet':   // (NOTES 475) red hot, out of the Gaffer's pipe
        P.body = part(g, 1, V3(0, 0, 0), V3(D * 0.62, D * 1.5, D * 0.62), [1, 0.46, 0.12], 1.2); P.body.rotation.x = Math.PI / 2; part(g, 2, V3(0, 0, D * 0.8), V3(D * 1.15, D * 1.15, D * 0.7), [1, 0.72, 0.3], 1.3); break;
      case 'Lamp':   // (NOTES 473) one of the lanterns off the Lamplighter's belt
        P.body = part(g, 1, V3(0, 0, 0), V3(D * 0.86, D * 1.3, D * 0.86), [1, 0.66, 0.24], 1.1); part(g, 3, V3(0, D * 1.0, 0), V3(D * 1.3, D * 0.8, D * 1.3), [0.2, 0.32, 0.28], 0.1); part(g, 1, V3(0, -D * 0.74, 0), V3(D * 1.1, D * 0.24, D * 1.1), [0.2, 0.32, 0.28], 0.1); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; part(g, 0, V3(Math.cos(a) * D * 0.5, 0, Math.sin(a) * D * 0.5), V3(D * 0.1, D * 1.3, D * 0.1), [0.86, 0.62, 0.24], 0.2); } break;
      case 'Tine':   // (NOTES 459) a point off the Grafted Stag's dead antler, as long as a gnome
        P.body = part(g, 3, V3(0, 0, D * 1.5), V3(D * 0.8, D * 3.6, D * 0.8), [0.93, 0.89, 0.78], 0.35); P.body.rotation.x = Math.PI / 2; part(g, 1, V3(0, 0, -D * 0.6), V3(D * 0.78, D * 0.7, D * 0.78), [0.72, 0.66, 0.55], 0.15).rotation.x = Math.PI / 2; { const q = part(g, 3, V3(D * 0.62, 0, D * 0.3), V3(D * 0.34, D * 1.3, D * 0.34), [0.86, 0.8, 0.68], 0.25); q.rotation.set(Math.PI / 2, 0, -0.7); } part(g, 3, V3(0, 0, D * 3.0), V3(D * 0.36, D * 0.9, D * 0.36), [0.3, 0.26, 0.24], 0.1).rotation.x = Math.PI / 2;
        break;
      case 'Saw': {   // stood on edge like a wheel, rolling forward (NOTES 168: it used to fly flat)
        const wheel = new THREE.Group(); g.add(wheel); P.wheel = wheel;
        P.body = part(wheel, 1, V3(0, 0, 0), V3(D * 2.2, 5, D * 2.2), P.color, 0.3); P.body.rotation.z = Math.PI / 2;
        break; }
      case 'Card':
        P.body = part(g, 0, V3(0, 0, 0), V3(D * 2.2, 2, D * 0.5), [0.8, 0.82, 0.86], 0.5);                 // a spinning blade: long, thin, steel
        part(g, 0, V3(0, 0, 0), V3(D * 0.5, 2.4, D * 0.9), [0.16, 0.14, 0.16], 0.1);
        break;
      // ---- the oddities: each one is the thing itself, pointing down -z
      case 'Boomerang': { const w = [0.72, 0.45, 0.2]; for (const s of [-1, 1]) { const a = part(g, 0, V3(s * D * 0.75, 0, D * 0.3), V3(D * 1.9, 3.4, D * 0.52), w, 0.25); a.rotation.y = s * 0.62; part(g, 0, V3(s * D * 1.45, 0, D * 0.82), V3(D * 0.5, 3.6, D * 0.54), [0.86, 0.2, 0.15], 0.4).rotation.y = s * 0.62; } P.body = part(g, 2, V3(0, 0, 0), V3(D * 0.5, 4, D * 0.5), [0.95, 0.85, 0.55], 0.5); break; }
      case 'Harpoon': case 'Arrow': case 'Rod': {
        const A = P.kind === 'Arrow', Rd = P.kind === 'Rod', L = A ? 46 : Rd ? 54 : 70, th = A ? 2.2 : Rd ? 4 : 3.6;
        P.body = part(g, 1, V3(0, 0, 0), V3(th, L, th), A ? [0.62, 0.42, 0.22] : Rd ? [0.75, 0.55, 0.25] : [0.5, 0.54, 0.6], Rd ? 0.5 : 0.2); P.body.rotation.x = Math.PI / 2;
        const tip = part(g, 3, V3(0, 0, -L / 2 - 5), V3(th * 2.6, 12, th * 2.6), Rd ? P.color : [0.85, 0.88, 0.92], Rd ? 2 : 0.6); tip.rotation.x = -Math.PI / 2;
        if (A) for (const r of [0, 1.05, 2.1]) { const fl = part(g, 0, V3(0, 0, L / 2 - 5), V3(0.6, 7, 9), [0.85, 0.2, 0.18], 0.4); fl.rotation.z = r; }
        else if (Rd) { part(g, 2, V3(0, 0, L / 2), V3(11, 11, 11), P.color, 2.6); for (const k of [-0.2, 0.05, 0.3]) part(g, 1, V3(0, 0, L * k), V3(7, 2, 7), [0.9, 0.9, 0.85], 0.3).rotation.x = Math.PI / 2; }
        else { for (const s of [-1, 1]) { const b = part(g, 0, V3(s * 4, 0, -L / 2 + 6), V3(1.6, 1.6, 12), [0.85, 0.88, 0.92], 0.5); b.rotation.y = -s * 0.5; } part(g, 1, V3(0, 0, L / 2), V3(6, 3, 6), [0.75, 0.6, 0.3], 0.3).rotation.x = Math.PI / 2; }
        break; }
      case 'Trap': {   // sprung-steel jaws on a plate
        P.body = part(g, 1, V3(0, 2, 0), V3(D * 2.6, 3, D * 2.6), [0.32, 0.33, 0.38], 0.2); part(g, 1, V3(0, 5, 0), V3(D * 0.9, 4, D * 0.9), P.color, 1.2);
        for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, t = part(g, 3, V3(Math.cos(a) * D * 1.15, 9, Math.sin(a) * D * 1.15), V3(4.5, 12, 4.5), [0.8, 0.82, 0.86], 0.35); t.rotation.z = Math.cos(a) * 0.35; t.rotation.x = -Math.sin(a) * 0.35; }
        break; }
      case 'Box': {    // a painted tin box; the lid and what is under it come out when it lands
        P.body = part(g, 0, V3(0, 14, 0), V3(30, 28, 30), [0.2, 0.32, 0.62], 0.25); for (const s of [-1, 1]) { part(g, 0, V3(s * 15.2, 14, 0), V3(1, 20, 20), [0.95, 0.8, 0.25], 0.5); part(g, 0, V3(0, 14, s * 15.2), V3(20, 20, 1), P.color, 0.6); }
        const cr = part(g, 1, V3(17, 16, 0), V3(3, 12, 3), [0.8, 0.8, 0.85], 0.3); cr.rotation.z = Math.PI / 2; part(g, 2, V3(24, 16, 0), V3(6, 6, 6), [0.85, 0.2, 0.2], 0.5);
        P.head = new THREE.Group(); g.add(P.head); P.head.visible = false;
        part(P.head, 1, V3(0, 12, 0), V3(9, 24, 9), [0.75, 0.76, 0.8], 0.3); part(P.head, 2, V3(0, 34, 0), V3(22, 22, 22), [0.96, 0.93, 0.88], 0.4); part(P.head, 2, V3(0, 33, -10.5), V3(7, 7, 7), [0.9, 0.15, 0.15], 0.9);
        part(P.head, 3, V3(0, 52, 0), V3(17, 20, 17), P.color, 0.8); part(P.head, 2, V3(0, 63, 0), V3(6, 6, 6), [0.98, 0.85, 0.3], 1.4); for (const s of [-1, 1]) { part(P.head, 2, V3(s * 5.5, 38, -9), V3(3.4, 3.4, 3.4), [0.08, 0.08, 0.1], 0.1); part(P.head, 2, V3(s * 12, 36, 0), V3(9, 9, 9), [0.95, 0.45, 0.15], 0.5); }
        break; }
      case 'Ball': P.body = part(g, 2, V3(0, 0, 0), V3(D, D, D), [0.78, 0.8, 0.86], 0.55); part(g, 2, V3(-D * 0.2, D * 0.22, -D * 0.2), V3(D * 0.34, D * 0.34, D * 0.34), [1, 1, 1], 1.4); break;
      case 'Die': { P.body = part(g, 0, V3(0, 0, 0), V3(D * 1.5, D * 1.5, D * 1.5), [0.96, 0.94, 0.88], 0.5); const pip = [0.12, 0.1, 0.12]; for (const s of [-1, 1]) { part(g, 2, V3(0, s * D * 0.76, 0), V3(D * 0.34, 1.2, D * 0.34), [0.85, 0.15, 0.15], 0.6); for (const q of [-1, 1]) { part(g, 2, V3(s * D * 0.76, q * D * 0.3, q * D * 0.3), V3(1.2, D * 0.26, D * 0.26), pip, 0.1); part(g, 2, V3(q * D * 0.3, -q * D * 0.3, s * D * 0.76), V3(D * 0.26, D * 0.26, 1.2), pip, 0.1); } } break; }
      case 'Weed': { P.body = part(g, 2, V3(0, 0, 0), V3(D * 0.9, D * 0.9, D * 0.9), [0.42, 0.33, 0.18], 0.15); for (let i = 0; i < 9; i++) { const r = part(g, 8, V3(0, 0, 0), V3(D * 0.12, D * 1.05, D * 1.05), i % 2 ? P.color : [0.56, 0.44, 0.24], 0.3); r.rotation.set(i * 0.7, i * 1.3, i * 0.37); } break; }
      case 'Pigeon': {
        P.body = part(g, 2, V3(0, 0, 0), V3(D * 1.3, D * 1.2, D * 2.2), [0.72, 0.74, 0.8], 0.35); part(g, 2, V3(0, D * 0.55, -D * 1.1), V3(D * 0.9, D * 0.9, D * 0.9), [0.5, 0.55, 0.66], 0.35); part(g, 3, V3(0, D * 0.5, -D * 1.75), V3(D * 0.3, D * 0.5, D * 0.3), [0.95, 0.7, 0.2], 0.6).rotation.x = -Math.PI / 2;
        P.wings = []; for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * D * 0.5, D * 0.2, 0); g.add(w); part(w, 0, V3(s * D * 0.9, 0, 0), V3(D * 1.8, 1.6, D * 1.3), [0.86, 0.87, 0.92], 0.45); P.wings.push([w, s]); }
        part(g, 0, V3(0, 0, D * 1.3), V3(D * 0.8, 1.6, D * 0.9), [0.5, 0.52, 0.6], 0.3); part(g, 1, V3(0, -D * 0.75, 0), V3(D * 0.5, D * 1.6, D * 0.5), [0.8, 0.18, 0.14], 0.5).rotation.x = Math.PI / 2; part(g, 2, V3(0, -D * 0.75, D * 0.85), V3(3, 3, 3), [1, 0.9, 0.5], 3);   // the stick of dynamite it carries
        break; }
      default:
        P.body = orbMesh(P.color, D); g.add(P.body);
        break;
    }
    g.position.copy(P.pos);
    this.scene.add(g);
    P.group = g;
    P.glowSize = ['Boomerang', 'Harpoon', 'Arrow', 'Trap', 'Box', 'Ball', 'Die', 'Weed', 'Pigeon'].includes(P.kind) ? P.radius * 2.5 : P.kind === 'Stone' ? 2 : P.kind === 'Tine' ? 60 : P.kind === 'Nail' ? 16 : P.kind === 'Apple' ? 34 : P.kind === 'Bomb' ? 40 : Math.max(60, P.radius * 9) * (P.soft ? 0.55 : 1);
    this.list.push(P);
    if (P.hostile) this.game.net.sentProjectile(P); else if (!P.ghost && this.game.net.sentShot) this.game.net.sentShot(P);
    return P;
  }
  kill(P) { if (P.done) return; P.done = true; this.scene.remove(P.group); const s = P.sx && P.sx.sig; if (s && s.pGone) s.pGone(this.game.player, P); }   // gone without a bang
  detonate(P, at) {
    if (P.done) return;
    P.done = true;
    const G = this.game;
    { const s = !P.ghost && P.sx && P.sx.sig; if (s && s.pEnd) s.pEnd(G.player, P, at); if (s && s.pGone) s.pGone(G.player, P); if (P.quiet) { this.scene.remove(P.group); return; } }
    if (P.ghost) { if (P.splash > 0) { G.fx.explosion(at, P.splash, P.color, P.soft); G.audio.playAt('S_Explosion', at, 0.6); } else G.fx.flash(at, P.color, Math.max(20, P.radius * 2.5), 0.15, false); this.scene.remove(P.group); return; }
    if (P.splash > 0) {
      if (P.hostile) {
        G.fx.explosion(at, P.splash, P.color);
        G.audio.playAt('S_Splat', at, 0.8);
        if (G.player.pos.distanceTo(at) < P.splash + 40) G.player.receiveDamage(P.damage, P, false, P.slow, P.slow > 0 ? 2 : 0);
      } else if (P.gtype != null) G.player.grenadeBlast(P.gtype, at, P);
      else { const pc = G.player.shotCtx; G.player.shotCtx = P.sx || null; const wn = P.sx && P.sx.W ? P.sx.W.legendOf || P.sx.W.name : '', jump = wn === 'Boomtown' || wn === 'Fireworks Finale' || !!(P.sx && P.sx.sig && P.sx.sig.blastJump);   /* (NOTES 248, 429) rockets throw you, Dynamite Dan's sticks only once it is evolved, and nothing else does */ G.player.explodeAt(at, P.splash, P.damage, P.procCoef, P.fromProc, jump, P.color, P.hit, P.soft); G.player.shotCtx = pc; }   // whoever the round hit directly already took its damage: the blast is for everyone else
    } else G.fx.flash(at, P.color, Math.max(20, P.radius * 2.5), 0.15, false);
    this.scene.remove(P.group);
  }
  // (NOTES 443) the Buzzsaw's special: each bounce, off a wall, the floor or a creature, adds the same share of what the blade left the gun with
  keener(P) { P.nb = (P.nb || 0) + 1; const q = P.sx && P.sx.sig && P.sx.sig.bounceGain; if (!q) return; if (P.dmg0 === undefined) P.dmg0 = P.damage; P.damage = P.dmg0 * (1 + Math.min(P.sx.sig.bounceMax || 9, q * P.nb)); }   // (NOTES 451) with a ceiling: with mods for more bounces and more creatures each one paid for the next, and a blade in a crowd was over twice any other gun
  // off a creature: on to the nearest other one it can see, or back off the one it hit
  carom(P, E, at) {
    const G = this.game, sp = P.vel.length(), from = at.clone(); let best = null, bd = 1900; (P.cut || (P.cut = new Set())).add(E);   // one it has not cut yet before one it has
    for (const O of G.enemies) { if (O === E || O === P.last || O.dead || O.burrowed || O.emerge > 0.2) continue; const d0 = O.pos.distanceTo(at), d = d0 * (P.cut && P.cut.has(O) ? 2 : 1); if (d0 < 950 && d < bd && G.phys.lineOfSight(at, O.pos)) { bd = d; best = O; } }
    if (!best && P.last && !P.last.dead && !P.last.burrowed && P.last !== E && P.last.pos.distanceTo(at) < 950) best = P.last;   // two of them: to and fro
    if (best) P.vel.copy(best.pos).sub(at).setLength(sp);
    else { const n = V3(at.x - E.pos.x, 0, at.z - E.pos.z); if (n.lengthSq() < 1) n.copy(P.vel).negate().setY(0); n.normalize(); const k = P.vel.dot(n); if (k < 0) P.vel.addScaledVector(n, -2 * k); P.vel.y = Math.max(P.vel.y, sp * 0.1); P.vel.setLength(sp); }
    P.last = E; P.hit.clear(); P.hit.add(E); P.pos.copy(from); this.keener(P);
    G.fx.sparks(at, P.vel.clone().normalize(), [1, 0.9, 0.66], 5); G.audio.playAt('S_Ricochet', at, 0.5, 1 + 0.06 * P.nb);
  }
  update(dt) {
    const G = this.game, player = G.player;
    for (const P of this.list) {
      if (P.done) continue;
      P.age += dt;
      if (P.age >= P.life || (P.fuse > 0 && P.age >= P.fuse)) { this.detonate(P, P.pos); continue; }
      const PS = !P.ghost && P.sx && P.sx.sig ? P.sx.sig : null;
      if (P.stuck || (PS && PS.pTick)) { const own = PS && PS.pTick ? PS.pTick(player, P, dt) : false; if (P.done) continue; if (P.stuck || own === true) { P.group.position.copy(P.pos); if (P.spin) P.group.rotation.y += P.spin * dt; continue; } }
      if (P.homing > 0) {
        if ((!P.target || P.target.dead) && !P.hostile) P.target = player.findNearestEnemy(P.pos, 2500, null);
        if (P.target && !P.target.dead) {
          const sp = P.vel.length();
          const want = P.target.pos.clone().sub(P.pos).normalize().multiplyScalar(sp);
          P.vel.lerp(want, Math.min(1, dt * P.homing)).setLength(sp);
        }
      }
      P.vel.y -= 980 * P.gravity * dt;
      const start = P.pos.clone(), end = start.clone().addScaledVector(P.vel, dt);
      let moved = false;
      if (P.hostile) {
        if (!player.dead && segCapsule(start, end, player.pos, 45 * ((player.body && player.body.hit) || 1) + P.radius, 95 + P.radius)) {
          player.receiveDamage(P.damage, P, false, P.slow, P.slow > 0 ? 2 : 0);
          this.detonate(P, player.pos.clone());
          continue;
        }
      } else {
        // enemies first (closest along the segment)
        const seg = end.clone().sub(start), len = seg.length();
        const dir = len > 0 ? seg.clone().divideScalar(len) : V3(0, 0, 1);
        let best = null, bestT = len;
        for (const E of G.enemies) {
          if (E.dead || P.hit.has(E) || E.burrowed) continue;
          const t = G.rayEnemy(start, dir, len, E, P.radius);
          if (t !== null && t < bestT) { bestT = t; best = E; }
        }
        const wall = len > 0 ? G.phys.raycast(start, dir, len + P.radius) : null;
        if (!P.ghost && !P.ruled && len > 0 && G.descent && G.descent.rule && G.descent.rule.shot(start, dir, wall ? wall.distance : len, P.damage)) P.ruled = true;   // (NOTES 377) once a round, however long it flies
        if (best && (!wall || bestT <= wall.distance)) {
          const at = start.clone().addScaledVector(dir, bestT);
          if (P.ghost) { if (P.kind === 'Saw') { if (P.nb > 8) { this.detonate(P, at); continue; } this.carom(P, best, at); moved = true; } else if (P.pierce > 0) { P.hit.add(best); G.fx.sparks(at, dir.clone().negate(), P.color, 3); P.pos.copy(end); moved = true; } else { this.detonate(P, at); continue; } } else {
          player.handleProjectileHit(P, best, at);
          P.hit.add(best);
          const hr = PS && PS.pHit ? PS.pHit(player, P, best, at) : undefined;
          if (P.done) continue;
          if (hr === true) { P.pos.copy(at); moved = true; }
          else if (P.carom && P.pierce > 0) { P.pierce--; this.carom(P, best, at); moved = true; }   // (NOTES 443) a saw blade bounces off what it cuts
          else if ((P.kind === 'Grenade' && P.fuse > 0) || P.contact) { this.detonate(P, at); continue; }
          else if (P.pierce > 0) { P.pierce--; P.pos.copy(end); moved = true; } else { this.detonate(P, at); continue; }
          }
        }
      }
      if (!moved) {
        const seg = end.clone().sub(start), len = seg.length();
        const wall = len > 0 ? G.phys.raycast(start, seg.clone().divideScalar(len), len + P.radius * 0.5) : null;
        if (wall) {
          if (P.bounces > 0) {
            P.bounces--;
            const n = wall.normal;
            P.vel.addScaledVector(n, -2 * P.vel.dot(n)).multiplyScalar(P.bounceDamp);
            P.pos.copy(wall.point).addScaledVector(n, P.radius + 2);
            if (P.kind === 'Saw') { G.fx.sparks(wall.point, n, [1, 0.9, 0.66], 5); P.hit.clear(); this.keener(P); G.audio.playAt('S_Ricochet', wall.point, 0.6, 1 + 0.06 * (P.nb || 0)); }
            else G.audio.playAt('S_HitWall', wall.point, 0.4, 1.4);
          } else if (PS && PS.pWall && PS.pWall(player, P, wall) === true) { if (P.done) continue; }
          else { this.detonate(P, wall.point.clone().addScaledVector(wall.normal, 5)); continue; }
        } else P.pos.copy(end);
      }
      P.group.position.copy(P.pos);
      if (P.kind === 'Rocket' || P.kind === 'Missile' || P.kind === 'Dagger' || P.kind === 'Tine') { if (P.vel.lengthSq() > 1) P.group.lookAt(P.pos.x + P.vel.x, P.pos.y + P.vel.y, P.pos.z + P.vel.z); if (P.kind === 'Dagger') { P.trail -= dt; if (P.trail <= 0) { P.trail = 0.03; G.fx.puff(P.pos, [0.6, 0.9, 1], 14, 0.25); } } }
      if (P.vel.lengthSq() > 1) {
        if (P.spin) P.group.rotation.y += P.spin * dt;
        else if (P.kind === 'Saw') { P.group.rotation.set(0, Math.atan2(-P.vel.x, -P.vel.z), 0); P.wheel.rotation.x -= 25 * dt; }
        else if (P.kind === 'Card') P.group.rotation.y += 15.7 * dt;
        else if (P.kind === 'Stone') { P.group.rotation.x += 5 * dt; P.group.rotation.z += 3 * dt; } else if (P.kind === 'Lamp') { P.group.rotation.x += 7 * dt; P.group.rotation.z += 2 * dt; }
        else if (P.kind === 'Grenade' || P.kind === 'Apple' || P.kind === 'Bomb') { P.group.rotation.x += 12 * dt; if (P.hand) { P.handT = (P.handT || 0) + dt; const k = Math.min(1, P.handT / 0.17); P.group.scale.setScalar(0.26 + 0.74 * k * (2 - k)); if (k >= 1) P.hand = 0; } }   /* (NOTES 425) as small as it was in the hand */
        else P.group.quaternion.setFromUnitVectors(V3(0, 0, -1), P.vel.clone().normalize());
      }
      if (P.wings) for (const [w, s] of P.wings) w.rotation.z = s * Math.sin(P.age * 26) * 0.75;
      P.trail -= dt;
      if (P.trail <= 0 && P.kind === 'Bomb') { P.trail = 0.028; const q = P.pos.clone().add(V3(0, P.radius * 1.5 * P.group.scale.y, 0)); G.fx.puff(q, [0.62, 0.58, 0.54], P.radius * 0.8 * P.group.scale.y, 0.4); G.fx.add({ pos: q, vel: V3((Math.random() - 0.5) * 160, 60 + Math.random() * 120, (Math.random() - 0.5) * 160), gravity: 500, life: 0.28, size0: 7, size1: 2, c0: [1, 0.86, 0.4, 1], c1: [1, 0.4, 0.05, 0], fadeOut: 0.5, glow: 1.2, tex: 'FX_Disc' }); }
      if (P.trail <= 0 && (P.kind === 'Rocket' || P.kind === 'Missile')) {
        P.trail = 0.035;
        G.fx.puff(P.pos.clone().addScaledVector(P.vel.clone().normalize(), -30), [0.85, 0.84, 0.82], 40, 0.6);
      }
      if (P.kind === 'Acid' && Math.random() < dt * 20) G.fx.puff(P.pos, P.color, 18, 0.3);
    }
    this.list = this.list.filter((P) => !P.done);
  }
  draw(add) {
    const glow = sprite('FX_Glow');
    for (const P of this.list) {
      // your own rounds don't flare in your face as they leave the muzzle: their glow comes up over the first few metres
      let a = 0.9; if (!P.hostile) a *= Math.min(1, Math.max(0, (P.pos.distanceTo(Cam.pos) - 60) / 420));
      if (P.soft) a *= 0.75;
      if (a > 0.01) add.pushBasis(glow, P.pos, Cam.right, Cam.up, P.glowSize, P.glowSize, P.color[0], P.color[1], P.color[2], a, 0, 0, P.hostile ? 1.6 : P.soft ? 1.2 : 2.2);
    }
  }
  clear() { for (const P of this.list) this.scene.remove(P.group); this.list = []; }
}

// segment vs vertical capsule (center c, radius r, half height h)
function segCapsule(a, b, c, r, h) {
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t;
    if (Math.hypot(x - c.x, z - c.z) < r && Math.abs(y - c.y) < h) return true;
  }
  return false;
}

// something heavy coming down: chips of the floor and dust thrown up, nothing burning
function groundBlow(G, at, r) { const fx = G.fx; fx.dust(at.clone().add(V3(0, 20, 0)), [0.64, 0.57, 0.47], r * 1.1); for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, k = Math.random(); fx.add({ pos: at.clone().add(V3(Math.cos(a) * r * 0.4 * k, 14, Math.sin(a) * r * 0.4 * k)), vel: V3(Math.cos(a) * (120 + 260 * k), 260 + Math.random() * 320, Math.sin(a) * (120 + 260 * k)), grav: 1100, life: 0.8, size0: 15 + 16 * k, size1: 8, c0: [0.6, 0.54, 0.45, 1], c1: [0.45, 0.4, 0.33, 0.2], tex: 'FX_Puff' }); } G.audio.playAt('S_Slam', at, 0.9, 0.7, 0.1); G.audio.playAt('S_HitWall', at, 0.7, 0.6, 0.1); }
// (NOTES 451) a clump of iron spikes up through the floor, a moment there, and down again
let SPK = null; const SPIKES = [];
function ironUp(G, at, r) {
  if (!SPK) { const P = [], N = [], I = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 0.24 + 0.62 * Math.sqrt(i / 9) : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, h = 1.5 - 0.55 * q + 0.25 * ((i * 7) % 3) / 3, w = 0.085, tx = x * 1.35, tz = z * 1.35; for (let k = 0; k < 4; k++) { const b = k * 1.5708 + a, c = b + 1.5708, n = P.length / 3; P.push(x + Math.cos(b) * w, 0, z + Math.sin(b) * w, x + Math.cos(c) * w, 0, z + Math.sin(c) * w, tx, h, tz); const m = b + 0.785; for (let q2 = 0; q2 < 3; q2++) N.push(Math.cos(m), 0.2, Math.sin(m)); I.push(n, n + 2, n + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); SPK = { g, m: toonMaterial({ color: 0x6a6e7a }) }; }
  const m = new THREE.Mesh(SPK.g, SPK.m); m.position.copy(at); m.rotation.y = Math.random() * 6.28; m.scale.set(r, 1, r); G.scene.add(m); SPIKES.push({ m, t: 0, r }); G.fx.dust(at.clone().add(V3(0, 20, 0)), [0.62, 0.56, 0.47], r * 0.9); G.audio.playAt('S_HitWall', at, 1, 1.3, 0.1); G.audio.playAt('S_Blade', at, 0.8, 0.8, 0.1);
}
function ironTick(dt) { for (let i = SPIKES.length - 1; i >= 0; i--) { const S = SPIKES[i]; S.t += dt; const u = S.t < 0.09 ? S.t / 0.09 : S.t < 0.55 ? 1 : Math.max(0, 1 - (S.t - 0.55) / 0.35); S.m.scale.y = Math.max(0.01, u) * S.r * 1.25; if (S.t > 0.9) { S.m.removeFromParent(); SPIKES.splice(i, 1); } } }
// ================================================================== hazards
export class Hazards {
  constructor(game, scene) { this.game = game; this.scene = scene; this.list = []; }
  _add(H) { H.age = 0; H.group = new THREE.Group(); H.group.position.copy(H.pos); this.scene.add(H.group); this.list.push(H); return H; }
  ring(ground, damage, speed, maxRadius, color) {
    const H = this._add({ kind: 'Ring', pos: ground.clone(), damage, speed, maxRadius, color, radius: 60, life: maxRadius / Math.max(1, speed), hitPlayer: false });
    // thin glowing wall: open cylinder
    H.wall = new THREE.Mesh(RING_GEO, waveMat(color)); H.wall.userData.noShadow = true;
    H.wall.position.y = 34;
    H.wall.userData.ownMat = true;
    H.group.add(H.wall);
    this.game.net.sentHazard('ring', ground, [damage, speed, maxRadius], color);
    return H;
  }
  // look 1: a blow on the ground, stone and dust instead of fire (NOTES 448). shape (NOTES 516): { kind, w, r0, half, yaw, dir } as beh.js Mark has them: 0 a disc with a hole r0 wide in it,
  // 1 a lane, radius half its length and w half its width, 2 a piece of a disc, half its angle; along yaw, and dir which way round it fills (1 from the right, -1 from the left). wait: so long it only lies there before it fills. hide: it is felt and not seen (a lane that
  // something runs along is one mark to see, damage 0, and a row of these, each for the moment it passes)
  marker(ground, damage, radius, delay, color, look = 0, shape = null) {
    const H = this._add({ kind: 'Marker', pos: ground.clone(), damage, radius, delay, life: delay, color, look }); if (shape) H.sh = { kind: 0, w: 0, r0: 0, half: 0, yaw: 0, dir: 0, wait: 0, hide: false, ...shape, r: radius };
    H.mk = markMesh(color, radius, H.sh); if (H.sh && H.sh.hide) H.mk.visible = false; H.group.add(H.mk); if (LOOKS[look] && LOOKS[look].warn && damage > 0) LOOKS[look].warn(this.game, H);
    this.game.net.sentHazard('marker', ground, H.sh ? [damage, radius, delay, look, H.sh.kind + 1 + (H.sh.hide ? 10 : 0), H.sh.w, H.sh.r0, H.sh.half, ((H.sh.yaw % 6.28318) + 6.28318) % 6.28318, H.sh.dir < 0 ? 2 : H.sh.dir, H.sh.wait] : [damage, radius, delay, look], color);
    return H;
  }
  fire(ground, dps, radius, life, color = lin(1, 0.35, 0.05)) {
    const H = this._add({ kind: 'Fire', pos: ground.clone(), damage: dps, radius, life, color, puff: 0 });
    H.goo = color[1] > color[0] * 1.08; H.steam = !H.goo && Math.min(...color) > Math.max(...color) * 0.7; H.disc = poolMesh(color, radius, H.goo); H.group.add(H.disc);
    this.game.net.sentHazard('fire', ground, [dps, radius, life], color);
    return H;
  }
  update(dt) {
    if (SPIKES.length) ironTick(dt); looksTick(this.game, dt);
    const G = this.game, P = G.player;
    for (const H of this.list) {
      H.age += dt;
      if (H.kind === 'Ring') {
        H.radius = 60 + H.speed * H.age;
        H.wall.scale.set(H.radius, 96 * (1 - 0.5 * H.age / H.life), H.radius);
        H.wall.material.uniforms.uK.value = 1 - 0.6 * H.age / H.life;
        if (!H.hitPlayer && !P.dead) {
          const d = Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z);
          const feetY = P.pos.y - 90;
          if (Math.abs(d - H.radius) < 70 && feetY < H.pos.y + 70 && feetY > H.pos.y - 120) {
            H.hitPlayer = true;
            P.receiveDamage(H.damage, H, false);
            P.applyKnockback(V3(P.pos.x - H.pos.x, 0, P.pos.z - H.pos.z).normalize().multiplyScalar(900).add(V3(0, 450, 0)));
          }
        }
      } else if (H.kind === 'Marker') {
        const w = H.sh ? H.sh.wait : 0, t = Math.min(1, Math.max(0, H.age - w) / (H.delay - w));
        H.mk.material.uniforms.uK.value = t;
        if (H.age >= H.delay) {
          if (H.damage > 0) {   // a marker with no damage is a warning only: what it warned of is laid down by whoever drew it
            if (H.look === 2) ironUp(G, H.pos, H.radius); else if (LOOKS[H.look]) LOOKS[H.look].hit(G, H); else if (H.look) groundBlow(G, H.pos, H.radius); else { G.fx.explosion(H.pos.clone().add(V3(0, 40, 0)), H.radius, H.color, false, false);   /* no ring along the floor (NOTES 441) */
            G.audio.playAt('S_Explosion', H.pos, 0.8, 1.1, 0.1); }
            G.shakeAt(H.pos, H.radius);
            // markers laid as one attack (a sweep, a wall of nails) share a group: standing where two overlap is one hit, not two
            if ((H.sh ? inside(H.sh, P.pos.x - H.pos.x, P.pos.z - H.pos.z) > -27 : Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z) < H.radius + 30) && P.pos.y < H.pos.y + ((LOOKS[H.look] && LOOKS[H.look].top) || 400) && !(H.gid && P.hzGroup === H.gid)) { if (H.gid) P.hzGroup = H.gid; P.receiveDamage(H.damage, H, false); }
          }
          H.age = H.life + 1;
        }
      } else {
        H.disc.material.uniforms.uK.value = Math.min(1, H.age / 0.25 + 0.2) * Math.min(1, (H.life - H.age) / 0.5 + 0.05);
        H.puff -= dt;
        if (H.puff <= 0) {
          H.puff = H.goo ? 0.16 : H.steam ? Math.max(0.05, 26 / H.radius) : Math.max(0.045, 14 / H.radius);
          const a = Math.random() * Math.PI * 2, r = Math.random() * H.radius * 0.8;
          if (H.goo) G.fx.add({ pos: H.pos.clone().add(V3(Math.cos(a) * r, 6, Math.sin(a) * r)), vel: V3(0, 55, 0), life: 0.7, size0: 8, size1: 34, c0: [H.color[0] * 0.8, H.color[1] * 0.85, H.color[2] * 0.7, 0.5], c1: [H.color[0], H.color[1], H.color[2], 0], tex: 'FX_Puff' });
          else if (H.steam) G.fx.add({ pos: H.pos.clone().add(V3(Math.cos(a) * r, 10, Math.sin(a) * r)), vel: V3((Math.random() - 0.5) * 60, 110 + Math.random() * 90, (Math.random() - 0.5) * 60), drag: 0.5, life: 0.9 + Math.random() * 0.6, size0: 40, size1: 130, c0: [0.86, 0.89, 0.92, 0.5], c1: [0.92, 0.94, 0.96, 0], tex: 'FX_Smoke' });
          else G.fx.add({ pos: H.pos.clone().add(V3(Math.cos(a) * r, 4, Math.sin(a) * r)), vel: V3(0, 60, 0), life: 0.5 + Math.random() * 0.25, size0: 46 + Math.random() * 34, size1: 22, c0: [Math.min(1, H.color[0] + 0.3), Math.min(1, H.color[1] + 0.45), Math.min(1, H.color[2] + 0.3), 1], c1: [H.color[0], H.color[1], H.color[2], 1], fadeOut: 0.3, tex: 'FX_Flame', glow: 1 });
        }
        if (Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z) < H.radius && Math.abs(P.pos.y - 90 - H.pos.y) < 60) P.receiveDamage(H.damage * dt, H, false, 0, 0, true);
      }
      if (H.age >= H.life) { this.scene.remove(H.group); disposeOwned(H.group); H.done = true; }
    }
    this.list = this.list.filter((H) => !H.done);
  }
  clear() { looksClear(); for (const H of this.list) this.scene.remove(H.group); this.list = []; }
}

// ================================================================== pickups
const PICKUP_COLOR = { Tonic: lin(1, 0.7, 0.35), Grenade: lin(0.45, 0.85, 0.4), Buff: lin(1, 1, 1), Ammo: lin(0.5, 0.7, 1), Clover: lin(0.3, 1, 0.35), MoneyBag: lin(1, 0.8, 0.2), MaxAmmo: lin(0.4, 0.75, 1), InstaKill: lin(1, 0.2, 0.18), DoublePoints: lin(1, 0.85, 0.2), Nuke: lin(1, 0.5, 0.1), FireSale: lin(0.95, 0.35, 1) };
const PICKUP_ICON = { Tonic: 'TN_0', Grenade: 'I_Nuke', Buff: 'I_Card', Ammo: 'I_MaxAmmo', Clover: 'I_Clover', MoneyBag: 'I_MoneyBag', MaxAmmo: 'I_MaxAmmo', InstaKill: 'I_InstaKill', DoublePoints: 'I_DoublePoints', Nuke: 'I_Nuke', FireSale: 'I_FireSale' };

export class Pickups {
  constructor(game, scene) { this.game = game; this.scene = scene; this.list = []; }
  spawn(type, at, amount = 0) {
    const G = this.game;
    const L = at.clone(), Ru = G.descent && (G.descent.rule || G.descent.raid); if (Ru && Ru.lootAt) Ru.lootAt(L);   // (NOTES 490) a level with a hole in it says where what would have gone down it lies
    const h = G.phys.raycastDown(L.clone().add(V3(0, 100, 0)), 1600);
    if (h) L.copy(h.point).add(V3(0, 70, 0));
    const buff = type === 'Buff' ? DATA.upgrades[amount] : null;
    const nade = type === 'Grenade' ? GRENADES[amount] : null;
    const tonic = type === 'Tonic', loot = type === 'Loot';
    const power = type !== 'Clover' && type !== 'MoneyBag' && type !== 'Ammo' && !buff && !nade && !tonic && !loot;
    const K = { type, amount, base: L, pos: L.clone(), age: 0, life: power ? 25 : 30, power, size: power ? 90 : 64, color: PICKUP_COLOR[type], spr: sprite(PICKUP_ICON[type]) };
    if (buff) {   // an upgrade lying on the ground: its own icon, tinted and labelled by rarity
      const h = RARITY_HEX[buff.rarity];
      K.spr = (buff.core ? null : sprite('U_' + amount)) || K.spr; K.size = 84; K.life = Infinity; K.white = true;   // buffs and tonics wait for you: they never despawn
      K.label = textMesh(buff.name, 24, buff.core ? buff.hex : h, 0.8); this.scene.add(K.label);
      if (buff.core) { const c = new THREE.Color(buff.hex); K.white = false; K.color = [c.r, c.g, c.b]; }   // a part glows its own colour
    }
    if (tonic) { K.spr = sprite('TN_' + amount) || K.spr; K.size = 78; K.white = true; K.life = Infinity; K.label = textMesh(TONICS[amount].name.toUpperCase(), 20, '#ffb359', 0.8); this.scene.add(K.label); }
    if (loot) { const c = new THREE.Color(lootHue(amount) || '#ffffff'); K.color = [c.r, c.g, c.b]; K.size = amount.kind === 'mod' || amount.kind === 'cos' ? 86 : 70; K.spr = null; K.life = Infinity; K.loot = true; K.icon = lootMesh(amount); this.scene.add(K.icon); }   // loot: its picture, facing you, in a column of its colour
    if (nade) { K.color = lin(...nade.color); K.size = 64; K.spr = null; K.icon = thing(amount > 5 ? 0 : amount); this.scene.add(K.icon); }   // just the grenade, in its own colour: no words (NOTES 143)
    if (type === 'Ammo') { K.spr = null; K.size = 58; K.icon = thing('ammo'); this.scene.add(K.icon); }   // (NOTES 374) a tin of rounds
    if (loot && amount.kind === 'xp') { this.scene.remove(K.icon); K.icon = xpBall(amount.id); K.size = XPB[amount.id].size; K.solid = true; this.scene.add(K.icon); }   // (NOTES 388) a glass marble with a star alight in it
    if (loot && amount.kind === 'gun') { const at = G.data.weapons.findIndex((w) => w.name === amount.id); this.scene.remove(K.icon); K.icon = gunIcon(G, at); K.size = 150; K.solid = true; K.big = true; this.scene.add(K.icon); }   // (NOTES 430) the gun itself, turning in a wide gold light
    if (loot && amount.kind === 'shard') { K.icon && this.scene.remove(K.icon); K.icon = thing('shard'); K.solid = true; this.scene.add(K.icon); }
    if (power) {
      const c = K.color;
      K.label = textMesh(PICKUP_NAMES[type], 26, `rgb(${c.map((x) => Math.round(x * 255)).join(',')})`, 0.8);
      this.scene.add(K.label);
    }
    if (power) G.audio.playAt('S_PowerUp', L, 0.6);   // ordinary drops are silent: a chime per drop was constant in a horde
    this.list.push(K);
  }
  update(dt) {
    const G = this.game, P = G.player;
    for (const K of this.list) {
      K.age += dt;
      K.pos.copy(K.base).add(V3(0, 20 * Math.sin(K.age * 3), 0));
      K.hidden = K.life - K.age < 5 && (K.age % 0.3) < 0.12;
      if (K.label) {
        K.label.position.copy(K.pos).add(V3(0, 70, 0));
        K.label.rotation.y = Math.atan2(P.pos.x - K.pos.x, P.pos.z - K.pos.z);
        K.label.visible = !K.hidden;
      }
      if (!P.dead && P.pos.distanceTo(K.pos) < P.pickupRadius()) { if (K.loot) grantLoot(P, K.amount); else P.collectPickup(K.type, K.amount); K.done = true; }
      if (K.age >= K.life) K.done = true;
      if (K.icon) { K.icon.position.copy(K.pos); if (K.loot && !K.solid) K.icon.quaternion.copy(G.camera.quaternion); else { K.icon.rotation.y = K.age * 1.7; K.icon.rotation.z = Math.sin(K.age * 1.3) * 0.12; } K.icon.visible = !K.hidden; K.icon.scale.setScalar(K.size); }
      if (K.done && K.label) this.scene.remove(K.label);
      if (K.done && K.icon) this.scene.remove(K.icon);
    }
    this.list = this.list.filter((K) => !K.done);
  }
  draw(sprB, addB) {
    const glow = sprite('FX_Glow');
    const r = new THREE.Vector3();
    for (const K of this.list) {
      if (K.hidden) continue;
      const a = K.age * 150 * Math.PI / 180;
      r.set(Math.cos(a), 0, -Math.sin(a));
      if (K.spr) sprB.pushBasis(K.spr, K.pos, r, UP, K.size, K.size, 1, 1, 1, 1, 0, 0, 0.35);
      if (K.loot) addB.pushBasis(glow, V3(K.pos.x, K.pos.y + 260, K.pos.z), Cam.right, UP, K.big ? 84 : 60, K.big ? 1100 : 760, K.color[0], K.color[1], K.color[2], K.big ? 0.32 : 0.45, 0, 0, 1.8);   // the column, to find it from across the field
      { const gs = K.icon ? 2 : 3; addB.pushBasis(glow, K.pos, Cam.right, Cam.up, K.size * gs, K.size * gs, K.color[0], K.color[1], K.color[2], K.big ? 0.07 : K.icon ? 0.35 : 0.8, 0, 0, 1.8); }   // a grenade's glow stays soft so the grenade shows through it
    }
  }
  // leaving the level: whatever loot is still lying about is yours anyway
  collectLoot() { const P = this.game.player; for (const K of this.list) if (K.loot && !K.done) { grantLoot(P, K.amount); K.done = true; if (K.icon) this.scene.remove(K.icon); } this.list = this.list.filter((K) => !K.done); }
  clear() { for (const K of this.list) { if (K.label) this.scene.remove(K.label); if (K.icon) this.scene.remove(K.icon); } this.list = []; }
}
