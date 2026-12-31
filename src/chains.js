// (NOTES 596) Chains as thick as an arm. One that holds something runs from one end to the other, a little slack in it, and shudders when it is knocked; let go at one end it whips after what pulls it, link by link. All of them are one draw.
//   new Chains(rule, how many links at most)   add({ a, b: its ends (points that may move), slack }) -> C   C.free(which: 0 the end a, 1 the end b)   C.jolt = 1   tick(dt)   off()
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM, shapeId, geoLook } from './world.js';
import { link, LINK } from './props_sunk.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _x = V3(), _y = V3(), _z = V3(), _m = new THREE.Matrix4(), _d = V3();
export class Chains {
  constructor(Ru, max = 260) { this.R = Ru; this.C = []; this.max = max; const p = link(), g = PRIM.GEOS[shapeId(p[0], p[1])]; this.mat = toonMaterial({ vcol: true, ...geoLook(g, true) }); const m = (this.mesh = new THREE.InstancedMesh(g, this.mat, max)); m.frustumCulled = false; m.userData.noShadow = true; m.count = 0; Ru.root.add(m); this.t = 0; }
  add(o) { const n = Math.max(2, Math.round(o.a.distanceTo(o.b) * (1.01 + (o.slack || 0)) / LINK)), C = { ...o, n, N: Array.from({ length: n + 1 }, () => V3()), O: null, jolt: 0, on: true, ph: Math.random() * 9, L: o.a.distanceTo(o.b) * 1.01 / n }; C.free = (e = 0) => { if (C.O) return; this.lay(C, 0); C.end = e; C.O = C.N.map((q) => q.clone()); C.ft = 0; }; this.C.push(C); return C; }
  // tied at both ends: a straight line that sags a little
  lay(C, dt) { C.jolt = Math.max(0, C.jolt - dt * 1.6); const n = C.n, s = C.a.distanceTo(C.b) * (0.03 + (C.slack || 0)), j = C.jolt * C.jolt * 34; _d.subVectors(C.b, C.a); const hx = -_d.z, hz = _d.x, hl = Math.hypot(hx, hz) || 1; for (let i = 0; i <= n; i++) { const u = i / n, q = 4 * u * (1 - u); C.N[i].copy(C.a).addScaledVector(_d, u); C.N[i].y -= q * s; const w = q * (j * Math.sin(this.t * 47 + i * 1.3) + 5 * Math.sin(this.t * 0.9 + C.ph + i * 0.3)); C.N[i].x += hx / hl * w; C.N[i].z += hz / hl * w; C.N[i].y += q * j * Math.cos(this.t * 41 + i * 1.7); } }
  // one end is loose
  swing(C, dt) {
    C.ft += dt; const n = C.n, N = C.N, O = C.O, p = C.end ? 0 : n, at = C.end ? C.a : C.b, k = Math.exp(-1.1 * dt); for (let i = 0; i <= n; i++) { if (i === p) continue; const q = N[i], o = O[i], vx = (q.x - o.x) * k, vy = (q.y - o.y) * k, vz = (q.z - o.z) * k; o.copy(q); q.x += vx; q.y += vy - 420 * dt * dt; q.z += vz; }
    for (let it = 0; it < 12; it++) { N[p].copy(at); O[p].copy(at); for (let i = 0; i < n; i++) { const a = N[i], b = N[i + 1]; _d.subVectors(b, a); const l = _d.length() || 1, e = (l - C.L) / l * 0.5; if (i === p) b.addScaledVector(_d, -2 * e); else if (i + 1 === p) a.addScaledVector(_d, 2 * e); else { a.addScaledVector(_d, e); b.addScaledVector(_d, -e); } } }
    const T = this.R.T_; if (C.ft < 8) for (let i = 0; i <= n; i++) { if (i === p || (i & 1) !== (Math.floor(this.t * 60) & 1)) continue; const h = T.H(N[i].x, N[i].z) + 12; if (N[i].y < h) N[i].y = h; }
  }
  tick(dt) {
    this.t += dt; const far = this.R.g.camera.position; let c = 0; for (const C of this.C) { if (!C.on || (C.b.distanceToSquared(far) > 1.1e8 && C.a.distanceToSquared(far) > 1.1e8)) continue; if (C.O) { const n = dt > 0.02 ? 2 : 1; for (let i = 0; i < n; i++) this.swing(C, Math.min(0.03, dt / n)); } else this.lay(C, dt);
      for (let i = 0; i < C.n && c < this.max; i++) { const a = C.N[i], b = C.N[i + 1]; _x.subVectors(b, a); if (_x.lengthSq() < 1) _x.set(0, 1, 0); _x.normalize(); _y.set(0.13, 1, 0.21).addScaledVector(_x, -(0.13 * _x.x + _x.y + 0.21 * _x.z)); if (_y.lengthSq() < 0.02) _y.set(1, 0, 0).addScaledVector(_x, -_x.x); _y.normalize(); _z.crossVectors(_x, _y); if (i & 1) _m.makeBasis(_x, _z, _d.copy(_y).negate()); else _m.makeBasis(_x, _y, _z); _m.setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); this.mesh.setMatrixAt(c++, _m); } }
    this.mesh.count = c; this.mesh.instanceMatrix.needsUpdate = true;
  }
  off() { this.R.root.remove(this.mesh); this.mat.dispose(); this.mesh.dispose(); }
}
