// (NOTES 602) What Old Clatter lives in (props_clatter.js), as things that sit on him, can be held in his claws, stand somewhere by themselves, and come apart piece by piece. Everything in the world's measures.
//   A house: G where all of it is (its matrix is set here), p its pieces by name. at: 'on' his back, 'held' (base, way it points), 'set' (a matrix), 'off'.      tick(dt, crab) every frame.
import * as THREE from 'three';
import { PRIM, shapeId } from './world.js';
import { goldMat } from './gilded.js';
import { toonMaterial } from './render.js';
import * as P from './props_clatter.js';
import { crown, cushion } from './props_throne.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M4 = () => new THREE.Matrix4(), Q4 = () => new THREE.Quaternion(), rnd = (a, b) => a + (b - a) * Math.random(), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2, DG = 57.29578;
const _m = M4(), _n = M4(), _q = Q4(), _p = V3(), _s = V3(), _v = V3(), _x = V3(), _y = V3(), _z = V3(), _e = new THREE.Euler();
const mesh = (pair, o) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const m = new THREE.Mesh(g, goldMat(g, o)); m.frustumCulled = false; return m; };
const GLOW = {}; const glowMesh = (pair, k = 1) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const m = new THREE.Mesh(g, GLOW[k] || (GLOW[k] = toonMaterial({ vcol: true, glow: k, double: true }))); m.frustumCulled = false; return m; };
// ================================================================ what has come off: it flies, falls, rolls, lies there, and goes under in the sand
export class Debris {
  constructor(par, floor = () => 0) { this.par = par; this.floor = floor; this.L = []; this.onHit = null; }
  // m: a mesh or group; from: where it is (a matrix); v: how it flies off; r: how thick it is; stay: how long it lies there
  add(m, from, v, { r = 40, w = 4, stay = 1.6, keep = false, g = 1700, b = 0.32 } = {}) { m.matrixAutoUpdate = true; from.decompose(m.position, m.quaternion, m.scale); this.par.add(m); m.visible = true; this.L.push({ m, v: v.clone(), w: V3(rnd(-w, w), rnd(-w, w), rnd(-w, w)), r, stay, t: 0, rest: 0, keep, g, b, n: 0 }); return m; }
  tick(dt) {
    if (!this.L.length) return; this.L = this.L.filter((D) => { D.t += dt; const m = D.m; if (D.rest) { D.rest += dt; if (D.rest > D.stay) { m.position.y -= dt * (60 + 140 * (D.rest - D.stay)); if (D.rest > D.stay + 1.9) { this.par.remove(m); return false; } } return true; }
      D.v.y -= D.g * dt; m.position.addScaledVector(D.v, dt); const a = D.w.length(); if (a > 0.01) m.quaternion.premultiply(_q.setFromAxisAngle(_x.copy(D.w).divideScalar(a), a * dt)); const f = this.floor(m.position.x, m.position.z) + D.r * 0.55; if (m.position.y < f) { m.position.y = f; const h = -D.v.y; if (h > 160 && D.n < 5) { D.n++; if (this.onHit) this.onHit(m.position, D.r, h); D.v.y = h * D.b; D.v.x *= 0.62; D.v.z *= 0.62; D.w.multiplyScalar(0.55); } else { D.v.set(0, 0, 0); D.rest = 0.001; } } return true; });
  }
  clear() { for (const D of this.L) this.par.remove(D.m); this.L = []; }
}
class House {
  constructor(par) { this.par = par; this.G = new THREE.Group(); this.G.matrixAutoUpdate = false; par.add(this.G); this.p = {}; this.at = 'off'; this.base = V3(); this.way = V3(0, 1, 0); this.fw = V3(0, 0, 1); this.k = 1; this.t = Math.random() * 9; this.off_ = V3(); this.tilt = 0; this.swing = 1; this.from = null; this.fb = 1; this.bitsLeft = 0; }
  piece(n, pair, glow = 0) { const m = glow ? glowMesh(pair, glow) : mesh(pair); this.G.add(m); this.p[n] = m; return m; }
  get whole() { return this.at !== 'off'; }
  // from where it is now it goes over to where it is told to be in T seconds
  ease(T = 0.3) { this.from = this.G.matrix.clone(); this.fb = 0; this.fT = T; }
  place(at) { this.at = at; }
  // the matrix of where it belongs
  want(crab, out) {
    if (this.at === 'held') { _y.copy(this.way).normalize(); _z.copy(this.fw).addScaledVector(_y, -this.fw.dot(_y)); if (_z.lengthSq() < 0.01) _z.set(1, 0.1, 0.1).addScaledVector(_y, -(_y.x + 0.1 * _y.y + 0.1 * _y.z)); _z.normalize(); _x.crossVectors(_y, _z); return out.makeBasis(_x, _y, _z).setPosition(this.base).multiply(_n.makeRotationY(Math.PI)); }
    if (this.at === 'set') return out.copy(this.fix); if (!crab) return out; const s = this.k / crab.k; crab.mount(out, this.swing); return out.multiply(_n.makeRotationX(-this.tilt / DG)).multiply(_n.makeRotationY(Math.PI)).multiply(_n.makeScale(s, s, s)).multiply(_n.makeTranslation(this.off_.x, this.off_.y, this.off_.z));
  }
  tick(dt, crab) {
    this.t += dt; this.G.visible = this.at !== 'off'; if (this.at === 'off') return; this.want(crab, _m); if (this.from && this.fb < 1) { this.fb = Math.min(1, this.fb + dt / this.fT); const u = this.fb * this.fb * (3 - 2 * this.fb), p0 = V3(), q0 = Q4(), s0 = V3(), p1 = V3(), q1 = Q4(), s1 = V3(); this.from.decompose(p0, q0, s0); _m.decompose(p1, q1, s1); p0.lerp(p1, u); if (this.arc) p0.y += this.arc * Math.sin(Math.PI * u); q0.slerp(q1, u); s0.lerp(s1, u); _m.compose(p0, q0, s0); if (this.fb >= 1) { this.from = null; this.arc = 0; } } this.G.matrix.copy(_m); this.G.matrixWorldNeedsUpdate = true; this.live(dt, crab);
  }
  live() {}
  local(x, y, z, out = V3()) { return out.set(x, z, y).applyMatrix4(this.G.matrix); }      /* a place told as the pieces are: x across, y to its back, z up */
  // one piece goes: v how it flies (world)
  drop(n, D, v, o) { const m = this.p[n]; if (!m || !m.visible || m.parent !== this.G) return false; m.updateMatrix(); const w = _n.copy(this.G.matrix).multiply(m.matrix); this.G.remove(m); delete this.p[n]; if (m.isMesh && !m.userData.mid) { m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(V3()), g = new THREE.Group(); g.add(m); m.matrixAutoUpdate = true; m.position.copy(c).negate(); m.quaternion.identity(); m.scale.set(1, 1, 1); const s = m.geometry.boundingBox.getSize(V3()); D.add(g, w.multiply(_m.makeTranslation(c.x, c.y, c.z)), v, { r: Math.min(s.x, s.y, s.z) * 0.8 * this.k, ...o }); } else D.add(m, w, v, o); return true; }
  burst(D, f = null) { for (const n of Object.keys(this.p)) { const m = this.p[n]; m.updateMatrix(); if (m.isMesh) m.geometry.computeBoundingBox(); const c = m.isMesh ? m.geometry.boundingBox.getCenter(V3()).applyMatrix4(m.matrix).applyMatrix4(this.G.matrix) : V3().setFromMatrixPosition(_n.copy(this.G.matrix).multiply(m.matrix)), o = _v.setFromMatrixPosition(this.G.matrix), v = c.clone().sub(o); v.y = Math.max(0, v.y) * 0.4; v.normalize().multiplyScalar(rnd(520, 980)); v.y += rnd(520, 900); if (f) f(n, v); this.drop(n, D, v, { stay: rnd(1.6, 2.8), w: 3 }); } this.at = 'off'; this.G.visible = false; }
  dispose() { this.par.remove(this.G); }
}
// ================================================================ the ship. its five guns run out and kick, its lids go up; the sail and the flag have the wind in them
export class Ship extends House {
  constructor(par) {
    super(par); this.off_.set(0, 0, 0); this.tilt = 4; for (const [n, f] of [['bow', P.shipBow], ['midF', P.shipMidF], ['midB', P.shipMidB], ['stern', P.shipStern], ['deck', P.shipDeck], ['castle', P.shipCastle], ['mast', P.shipMast], ['nose', P.shipNose]]) this.piece(n, f()); const gl = glowMesh(P.castleGlow()); this.p.castle.add(gl);
    this.guns = P.PORTS.map((q, i) => { const g = new THREE.Group(), b = mesh(P.gun()), h = new THREE.Group(), l = mesh(P.portLid()); b.scale.setScalar(0.92); g.add(b); h.add(l); g.position.set(q.x, q.z, q.y + 60); h.position.set(q.x, q.z + 48, q.y - 30); this.G.add(g, h); return { g, h, b, i, q, out: 0, v: 0, want: 0, lid: 0, kick: 0 }; });
    this.sail = mesh(P.shipSail()); this.sail.position.set(P.MAST.x, P.MAST.yard - 16, -52); this.sail.rotation.z = 7 / DG; this.p.mast.add(this.sail); this.flag = mesh(P.shipFlag()); this.flag.position.set(P.MAST.x, P.MAST.z1 - 34, 0); this.p.mast.add(this.flag); this.heel = 0; this.hv = 0; this.wind = 0.4;
  }
  live(dt) { const t = this.t; for (const g of this.guns) { const w = g.want; g.lid += ((w > 0 ? 1 : 0) - g.lid) * Math.min(1, dt * 13); g.v += ((w * 96 - g.kick - g.out) * 260 - g.v * 24) * dt; g.out += g.v * dt; g.kick *= Math.exp(-dt * 5); g.g.position.z = g.q.y + 62 - g.out; g.h.rotation.x = 1.75 * g.lid + 0.05 * Math.sin(t * 7 + g.i); } if (this.sail) { const w = this.wind; this.sail.scale.set(1, 1 + 0.02 * Math.sin(t * 2.1), 0.75 + 0.35 * w + 0.16 * Math.sin(t * 3.3)); this.sail.rotation.x = 0.05 * Math.sin(t * 1.7) + 0.10 * w; } if (this.flag) this.flag.rotation.set(0.12 * Math.sin(t * 6), 0.35 * Math.sin(t * 3.1) + 0.3, 0.10 * Math.sin(t * 7.3)); }
  muzzle(i, out = V3()) { const g = this.guns[i]; return this.local(g.q.x, g.q.y - 120 - g.out * 0.6, g.q.z, out); }
  fire(i) { const g = this.guns[i]; g.kick = 90; g.v -= 900; }
  gunsOff(D, up = 500) { for (const g of this.guns) { if (!g.g.visible) continue; g.g.visible = g.h.visible = false; const b = mesh(P.gun()); g.g.updateMatrix(); D.add(b, _n.copy(this.G.matrix).multiply(g.g.matrix), V3(rnd(-420, 420), up + rnd(0, 380), rnd(-420, 420)), { r: 34, stay: 2.2, w: 5 }); const l = mesh(P.portLid()); g.h.updateMatrix(); D.add(l, _n.copy(this.G.matrix).multiply(g.h.matrix), V3(rnd(-600, 600), up + rnd(0, 500), rnd(-600, 600)), { r: 12, stay: 1.6, w: 8 }); } }
  burst(D) { this.gunsOff(D); super.burst(D); }
}
// ================================================================ the lighthouse: its lamp turns; beam: how much of its light is to be seen (0..1), and where it points
export class Tower extends House {
  constructor(par) {
    super(par); this.tilt = 11; this.k = 1; this.off_.set(0, -6, 0); this.piece('foot', P.towFoot()); for (const [k, n] of ['low', 'mid', 'top'].entries()) { const m = this.piece(n, P.towDrum(k)); m.add(glowMesh(P.towDrumGlow(k))); } this.piece('gallery', P.towGallery()); this.piece('room', P.towRoom()); this.piece('roof', P.towRoof()); const L = (this.lens = new THREE.Group()); L.position.set(0, P.TOWER.eye, 0); L.add(mesh(P.towLens())); this.light = glowMesh(P.towLight(), 1.01); L.add(this.light); this.glass = glowMesh(P.towGlass(), 1.02); this.glass.material.transparent = true; this.p.room.add(L, this.glass); this.spin = 1.3; this.ang = 0; this.on = 1; this.glare = 1;
  }
  live(dt) { this.ang += this.spin * dt; if (this.lens) this.lens.rotation.y = this.ang; this.glare += (this.on - this.glare) * Math.min(1, dt * 7); const g = 0.25 + 0.95 * this.glare; if (this.light) { const u = this.light.material.uniforms.uGlow; if (u) u.value = clamp(g, 0.2, 1.3); } }
  eye(out = V3()) { return this.local(0, 0, P.TOWER.eye, out); }
  top(out = V3(), z = P.TOWER.top) { return this.local(0, 0, z, out); }
}
// ================================================================ the crown, and the small wooden house
export class Crown extends House { constructor(par) { super(par); this.tilt = 9; this.k = 1.34; this.off_.set(0, 26, -84); this.piece('crown', crown()); const c = new THREE.Group(); [[0, 62, 4, 132, 1], [7, 122, -4, 118, 0], [-6, 180, 5, 106, 1]].forEach(([x, y, z, r, k], i) => { const m = mesh(cushion(r, r, k)); m.position.set(x, y, z); m.rotation.y = i * 0.7; c.add(m); }); c.userData.mid = 1; this.G.add(c); this.p.pillow = c; c.visible = false; } }
export class Hut extends House { constructor(par) { super(par); this.tilt = 8; this.k = 1.2; this.off_.set(0, -20, 0); this.piece('hut', P.hut()); this.door = new THREE.Group(); this.door.position.set(-61, 0, -94); this.door.add(mesh(P.hutDoor())); this.G.add(this.door); this.open = 0; this.dv = 0; this.da = 0; } live(dt) { this.dv += ((this.open * 1.9 - this.da) * 90 - this.dv * 9) * dt; this.da = Math.max(0, this.da + this.dv * dt); this.door.rotation.y = this.da; } }
export const make = (n, par) => new { ship: Ship, tower: Tower, crown: Crown, hut: Hut }[n](par);
// everything of it that is made of shapes, for the loading screen
export const SHAPES = () => [P.shipBow(), P.shipMidF(), P.shipMidB(), P.shipStern(), P.shipDeck(), P.shipCastle(), P.castleGlow(), P.shipMast(), P.shipNose(), P.shipSail(), P.shipFlag(), P.gun(), P.portLid(), P.towFoot(), P.towDrum(0), P.towDrum(1), P.towDrum(2), P.towDrumGlow(0), P.towDrumGlow(1), P.towDrumGlow(2), P.towGallery(), P.towRoom(), P.towRoof(), P.towLens(), P.towLight(), P.towGlass(), P.hut(), P.hutDoor(), P.barrel(), crown(), cushion(132, 132, 1), cushion(118, 118, 0), cushion(106, 106, 1), ...[0, 1, 2, 3].map(P.chip), ...[0, 1, 2].map(P.brick)];
void _p; void _s; void _e; void TAU;
