// (NOTES 474) Loose barley: thrown up by a screw, or let go down the chute. Each grain flies, lands, slides if what it has landed on is steep, lies
// there a while and is gone. Only to look at, and everyone's own.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { oneGrain } from './props_malt.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3(), _e = new THREE.Euler(), E1 = 60;
export class Grains {
  constructor(Ru, cap = 200) { this.R = Ru; this.L = []; this.cap = cap; this.M = [0, 2].map((k) => { const p = oneGrain(k), m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(p[0], p[1])], toonMaterial({ vcol: true, double: true, instanced: true }), cap); m.count = 0; m.visible = false; m.frustumCulled = false; m.userData.noShadow = true; m.geometry.userData.keep = true; Ru.root.add(m); return m; }); }
  off() { for (const m of this.M) { m.removeFromParent(); m.material.dispose(); m.dispose(); } }
  add(p, v, life = 2.6, s = 1) { const k = Math.random() < 0.5 ? 0 : 1; if (this.L.length >= this.cap * 1.6) return; this.L.push({ x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, t: 0, life, s: s * rnd(0.8, 1.2), k, a: rnd(0, 6.3), b: rnd(-1, 1), wa: rnd(-7, 7), wb: rnd(-9, 9), g: false }); }
  // n of them up out of a place about r across, going more or less d
  spray(at, r, n, out, up, d = null) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = r * Math.sqrt(Math.random()); this.add(V3(at.x + Math.cos(a) * q, at.y + 20, at.z + Math.sin(a) * q), V3(Math.cos(a) * out * rnd(0.3, 1) + (d ? d.x : 0), up * rnd(0.5, 1.1), Math.sin(a) * out * rnd(0.3, 1) + (d ? d.z : 0)), rnd(1.6, 2.8)); } }
  tick(dt) {
    if (!this.L.length) { for (const m of this.M) m.visible = false; return; } const T = this.R.T_, n = [0, 0]; let w = 0;
    for (const q of this.L) {
      q.t += dt; if (q.t > q.life) continue; this.L[w++] = q; const gy = T.H(q.x, q.z) + 14 * q.s; if (!q.g) { q.vy -= 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.wa * dt; q.b += q.wb * dt; if (q.y < gy) { q.y = gy; if (q.vy < -260) { q.vy *= -0.28; q.vx *= 0.7; q.vz *= 0.7; q.wb *= 0.5; } else { q.g = true; q.vy = 0; } } }
      else { const sz = (T.H(q.x, q.z + E1) - T.H(q.x, q.z - E1)) / (2 * E1), f = Math.exp(-dt * (Math.abs(sz) > 0.15 ? 0.5 : 2.8)); q.vz = (q.vz - (Math.abs(sz) > 0.15 && Math.abs(sz) < 1 ? sz * 1500 * dt : 0)) * f; q.vx *= f; q.x += q.vx * dt; q.z += q.vz * dt; const y = T.H(q.x, q.z) + 14 * q.s; if (y < q.y - 26) q.g = false; else q.y = y; q.a += q.wa * dt * Math.min(1, Math.hypot(q.vx, q.vz) / 260); q.b *= Math.exp(-dt * 6); }
      const i = n[q.k]; if (i >= this.cap) continue; n[q.k]++; const s = q.s * Math.min(1, (q.life - q.t) / 0.35); _m.compose(_p.set(q.x, q.y, q.z), _q.setFromEuler(_e.set(q.b, q.a, 0)), _s.set(s, s, s)); this.M[q.k].setMatrixAt(i, _m);
    }
    this.L.length = w; for (const k of [0, 1]) { const m = this.M[k]; m.count = n[k]; m.visible = n[k] > 0; if (n[k]) m.instanceMatrix.needsUpdate = true; }
  }
}
