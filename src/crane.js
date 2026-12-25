// (NOTES 475) The travelling crane: the bridge that goes up and down the hall, the crab that goes along the bridge, and the chains down from that to
// whatever hangs on it. It follows what it carries (follow), a little ahead of it, the way a crane does.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { shape } from './propkit.js';
import { CC, RAIL } from './props_cinder.js';
import * as P from './props_gaffer.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), GAP = 118, CAP = 260, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _a = V3(), _b = V3(), _s = V3(1, 1, 1), UP = V3(0, 1, 0);
const link = () => ['crlink', shape((G) => { for (const e of [-1, 1]) G.box(e * 30, 0, 0, 10, 10, 58, CC.iron); G.box(0, 0, 60, 36, 10, 10, CC.ironL); G.box(0, 0, -60, 36, 10, 10, CC.ironD); })];
export class Crane {
  constructor(Ru) {
    this.R = Ru; const O = Ru.abs(0, 0, 0); this.O = O; const two = (Q, H, g) => { Ru.piece(Q[0], H); Ru.piece(Q[1], H, 0, 0, 0, 0, 1, g); }; this.B = new THREE.Group(); this.C = new THREE.Group(); Ru.root.add(this.B); this.B.add(this.C); two(P.bridge(), this.B, 1); two(P.crab(), this.C, 1); this.C.position.y = P.BR.h + 56; this.C.scale.setScalar(0.8); this.B.position.set(O.x, O.y + RAIL, O.z);
    const p = link(); this.L = new THREE.InstancedMesh(PRIM.GEOS[shapeId(p[0], p[1])], toonMaterial({ vcol: true, double: true, instanced: true }), CAP); this.L.count = 0; this.L.frustumCulled = false; this.L.geometry.userData.keep = true; Ru.root.add(this.L); this.x = 0; this.z = 0; this.vx = 0; this.vz = 0; this.px = null; this.sT = 0; this.n = 0;
  }
  off() { this.L.removeFromParent(); this.L.material.dispose(); this.L.dispose(); }
  begin() { this.n = 0; }
  // a run of chain between two places in the world, s its size; every other link turned
  chain(a, b, s = 1) { const d = _a.copy(b).sub(a), l = d.length(); if (l < 4) return; d.divideScalar(l); _q.setFromUnitVectors(UP, d); const g = GAP * s, k = Math.min(CAP - this.n, Math.ceil(l / g)); for (let i = 0; i < k; i++) { const t = l - (i + 0.5) * g; _r.setFromAxisAngle(UP, i % 2 ? Math.PI / 2 : 0); _r.premultiply(_q); _m.compose(_b.copy(a).addScaledVector(d, Math.max(t, 0)), _r, _s.set(s, s, s)); this.L.setMatrixAt(this.n++, _m); } }
  end() { this.L.count = this.n; this.L.visible = this.n > 0; if (this.n) this.L.instanceMatrix.needsUpdate = true; }
  // over (x, z) of the world; lugs: where its four chains are fast to what hangs there
  follow(x, z, dt, lugs) {
    if (this.px === null) { this.px = x; this.pz = z; this.x = x; this.z = z; } const k = Math.max(dt, 1e-3); this.vx += ((x - this.px) / k - this.vx) * Math.min(1, dt * 6); this.vz += ((z - this.pz) / k - this.vz) * Math.min(1, dt * 6); this.px = x; this.pz = z; const wx = x + Math.max(-420, Math.min(420, this.vx * 0.16)), wz = z + Math.max(-420, Math.min(420, this.vz * 0.16)); this.x += (wx - this.x) * Math.min(1, dt * 14); this.z += (wz - this.z) * Math.min(1, dt * 14);
    this.B.position.z = this.z; this.C.position.x = this.x - this.O.x; const y = this.O.y + RAIL + 380; if (lugs) for (let i = 0; i < 4; i++) this.chain(lugs[i], V3(this.x + (i % 2 ? -1 : 1) * 130, y, this.z + (i < 2 ? 1 : -1) * 90), 0.9);
    const v = Math.hypot(this.vx, this.vz), g = this.R.g; if ((this.sT -= dt * (0.4 + v / 900)) <= 0 && v > 160) { this.sT = 1; g.audio.playAt('S_CraneRun', V3(this.x, y - 900, this.z), Math.min(1, 0.35 + v / 1600), 0.9 + v / 6000); }
  }
}
