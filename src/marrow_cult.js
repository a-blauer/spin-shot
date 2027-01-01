// (NOTES 612) The Candleheads on the Giant's Grave (level 40): they have put the crown on his forehead and kneel on his chest and hum. He wakes up in a bad mood. Nobody here is an enemy: they are drawn, they bow, one is picked up and flicked
// over the horizon, and the others run (lordmarrow.js).
import * as THREE from 'three';
import { Body3D } from './body3d.js';
import { isFolk, folkDraw } from './folk.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _s = V3(1, 1, 1), _z = V3(), WHITE = [1, 1, 1], ss = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const SEATS = [[0, 1180], [-330, 1240], [330, 1250], [-640, 1330], [650, 1340], [-170, 860], [190, 880], [-500, 930], [520, 950], [-820, 1080], [830, 1090]], TAKEN = 2;      // (the third of them)
export class Cult {
  constructor(F) { this.F = F; this.P = SEATS.map(([x, y], i) => ({ x, y, z: 0, a: 0, lean: 0, low: 1, roll: 0, flip: 0, st: 'pray', on: true, s: 0.96 + 0.08 * (i % 3), v: V3() })); this.B = null; this.t = 0; this.run = false; }
  make() { if (this.B || !isFolk('Candlehead')) return; this.B = [0, 1, 2, 3].map((k) => { const B = new Body3D('Candlehead', 1, [1, 1, 1], null, 0); B.visible = false; B.yaw3 = 0; B.seed = k; B.amp = 1; if (B.gait) { B.gait.k = k * 3.1; B.gait.t = k * 1.3; B.gait.ph = k * 1.6; } return B; }); }
  // off they go: outward, each his own way
  flee() { if (this.run) return; this.run = true; for (const [i, p] of this.P.entries()) if (p.st === 'pray') { p.st = 'up'; p.t = -0.07 * (i % 5); const a = Math.atan2(p.x || (i % 2 ? 30 : -30), -260 - 90 * (i % 3)); p.to = a; } }
  tick(dt) {
    this.make(); if (!this.B) return; this.t += dt; const S = (v) => ({ vel: V3(0, 0, v), grounded: true, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, frenzy: 0, speedRef: 300, stance: null }); for (const [i, B] of this.B.entries()) { B.tick(dt, _z, S(i < 2 ? 0 : 560)); B.yaw3 = 0; }
    const F = this.F, t = this.t; for (const [i, p] of this.P.entries()) {
      if (p.st === 'pray') { const u = (t * 0.42 + (i % 3) * 0.05) % 1, k = u < 0.5 ? ss(u / 0.4) : 1 - ss((u - 0.5) / 0.4); p.lean = 0.10 + 0.46 * k; p.low = 1; p.a = 0; }
      else if (p.st === 'up') { p.t += dt; const k = ss(p.t / 0.35); p.low = 1 - k; p.lean = -0.12 * k; if (p.t > 0.35) { p.a += Math.atan2(Math.sin(p.to - p.a), Math.cos(p.to - p.a)) * Math.min(1, dt * 9); const v = 620 * ss((p.t - 0.35) / 0.3); p.x += Math.sin(p.a) * v * dt; p.y += Math.cos(p.a) * v * dt; p.lean = 0.20; } p.z = F.floorAt(p.x, p.y); if (p.t > 7.5) p.on = false; }
      else if (p.st === 'fly') { p.t += dt; p.v.y -= 900 * dt; p.x += p.v.x * dt; p.z += p.v.y * dt; p.y += p.v.z * dt; p.flip += dt * 9; if (p.t > 3.4) p.on = false; }
    }
  }
  head(i, out = V3()) { const p = this.P[i]; return this.F.w(p.x, p.y, p.z + (p.low ? 128 : 190)); void out; }
  lights(fx, dt) { for (const p of this.P) { if (!p.on || p.blown) continue; const k = 1 - 0.34 * p.low, c = Math.sin(p.lean + p.flip), d = Math.cos(p.lean + p.flip); fx.halo(this.F.w(p.x + Math.sin(p.a) * 138 * c * k, p.y + Math.cos(p.a) * 138 * c * k, p.z + 138 * d * k), [1, 0.64, 0.24], p.st === 'fly' ? 130 : 170, 0.55, 0.3); } void dt; }
  draw(cam) { if (!this.B) return; for (const [i, p] of this.P.entries()) { if (!p.on) continue; const o = this.F.w(p.x, p.y, p.z - 46 * p.low), d = cam.distanceTo(o); if (d > 14000) continue; _e.set(p.lean + p.flip, p.a, p.roll); _q.setFromEuler(_e); const s = p.s; if (p.flip) { _m.makeTranslation(0, -90 * s, 0); _m.premultiply(new THREE.Matrix4().compose(o.setY(o.y + 90 * s), _q, _s.setScalar(s))); } else _m.compose(o, _q, _s.setScalar(s)); folkDraw(this.B[(p.st === 'up' && p.t > 0.3 ? 2 : 0) + i % 2], _m, d < 1400 ? 0 : d < 2600 ? 1 : d < 5200 ? 2 : 3, WHITE, 0, null, d < 4200); } }
}
