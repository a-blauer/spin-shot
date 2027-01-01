// (NOTES 612) The shadows of Lord Marrow's hands (level 40): he holds them up before the moon, and what they make there runs about down here. It is black, it has two green eyes, and it is made of the same bones as his hands: a second pair
// of them, moved by the same words (marrow_moves.js PUP).
import * as THREE from 'three';
import { NB } from './folk.js';
import { handBones, handCaps, WRISTY, FBONES, FINGERS } from './marrow.js';
import { PUP } from './marrow_moves.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M4 = () => new THREE.Matrix4(), _a = V3(), _b = V3(), _c = V3(), _m = M4(), _q = new THREE.Quaternion(), _s = V3(), EYE = new THREE.SphereGeometry(1, 12, 9), HIP = 1; EYE.userData.keep = true; void WRISTY;
// where both hands are, told by a pose of PUP: F the animal's own frame in the world (x to its left, y up, z ahead, no size), o where it is, k how big
export function handsOf(po, F, o, k) { return po.h.map((h) => ({ w: _a.copy(h.p).multiplyScalar(k).applyQuaternion(F).add(o).clone(), d: h.d.clone().normalize().applyQuaternion(F), u: h.u.clone().normalize().applyQuaternion(F), c: h.c })); }
export class Shade {
  constructor(scene, k = 5) { this.k = k; this.N = [0, 1].map(() => Array.from({ length: NB }, M4)); this.one = M4(); this.K = null; this.seen = 0; this.pos = V3(); this.F = new THREE.Quaternion(); this.kind = ''; this.squash = 1; this.hit = 0; this.eyeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1, 0.55), fog: false }); this.eyes = [0, 1].map(() => { const m = new THREE.Mesh(EYE, this.eyeM); m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; m.userData.noShadow = true; scene.add(m); return m; }); }
  make(Body3D) { if (this.K) return true; const mk = (n, M) => { const B = new Body3D(n, 1, [1, 1, 1], null, 0); if (!B.gait) return null; B.visible = true; B.feet = V3(); B.baseScale = 1; B.near = 420; B.gait.M = M; return B; }, a = mk('MarArmR', this.N[0]); if (!a) return false; this.K = [a, mk('MarArmL', this.N[1])]; return true; }
  // as the animal kind, at pos, looking along yaw, tipped by pitch and roll (radians). args: what its pose asks for. seen: how much of it is there (0..1: it comes up out of the floor)
  pose(kind, args, pos, yaw, pitch = 0, roll = 0, seen = 1, k = this.k) {
    this.kind = kind; this.seen = seen; if (seen <= 0.02) return; const po = PUP[kind](...args), sz = k * (0.25 + 0.75 * seen); this.sz = sz; this.F.setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')); this.pos.copy(pos); _b.copy(pos); _b.y += po.lift * sz; this.mid = (this.mid || V3()).copy(_b); const L = handsOf(po, this.F, _b, sz);
    L.forEach((h, i) => { _c.copy(h.d).cross(h.u); _m.makeBasis(_c.crossVectors(h.u, h.d).normalize(), _a.crossVectors(h.d, _c).normalize(), h.d); handBones(this.N[i], i, h.w, _m, h.c, sz, null); });
    this.eyes.forEach((m, i) => { const e = po.eyes[i]; _a.set(e[0], e[1], e[2]).multiplyScalar(sz).applyQuaternion(this.F).add(_b); m.matrix.compose(_a, this.F, _s.set(sz * 3.4, sz * 2.5, sz * 2.0)); m.matrixWorld.copy(m.matrix); });
  }
  // the lowest of its finger tips (a spider stands on them)
  low() { let y = 1e9; for (let i = 0; i < 2; i++) for (let f = 1; f < 5; f++) { _a.copy(FINGERS[i][f].tip).applyMatrix4(this.N[i][FBONES[f][2]]); y = Math.min(y, _a.y); } return y; }
  drop(dy) { for (const N of this.N) for (const m of N) m.elements[13] += dy; for (const e of this.eyes) { e.matrix.elements[13] += dy; e.matrixWorld.copy(e.matrix); } if (this.mid) this.mid.y += dy; }
  // it stands: every finger is turned about its knuckle until its tip is on the floor at y0, or as high above it as its step is just now (the steps: marrow_moves.js PUP.spider); the thumbs are kept up off it
  stand(y0, w, s = 1, r = 0) {
    for (let i = 0; i < 2; i++) { const N = this.N[i], H = N[HIP]; for (let f = 0; f < 5; f++) { const Q = FINGERS[i][f], k = f - 1, ph = (w + (k % 2 ? 0 : 0.5) + (i ? 0 : 0.25) + k * 0.06) * 6.28319, want = f ? y0 + 5 + Math.max(0, Math.sin(ph)) * s * 100 + (k < 2 ? 340 * r : 0) : y0 + 70, P = _a.copy(Q.at[0]).applyMatrix4(H), T = _b.copy(Q.tip).applyMatrix4(N[FBONES[f][2]]); if (!f && T.y > want) continue; const A = _c.copy(Q.ax).transformDirection(H), v = T.sub(P), d = A.dot(v), a = v.y - A.y * d, b = A.z * v.x - A.x * v.z, R = Math.hypot(a, b); if (R < 1e-3) continue;
      const c = Math.acos(Math.max(-1, Math.min(1, (want - P.y - A.y * d) / R))), m = Math.atan2(b, a), n = (q) => Math.atan2(Math.sin(q), Math.cos(q)), u = n(m + c), z = n(m - c), th = Math.max(-1.1, Math.min(1.1, Math.abs(u) < Math.abs(z) ? u : z)); _q.setFromAxisAngle(A, th); _m.makeRotationFromQuaternion(_q); _s.copy(P).applyQuaternion(_q); _m.setPosition(P.x - _s.x, P.y - _s.y, P.z - _s.z); for (const j of FBONES[f]) N[j].premultiply(_m); } }
  }
  caps() { return this.seen > 0.3 && this.K ? [...handCaps(this.N[0], 0, this.sz), ...handCaps(this.N[1], 1, this.sz)].map(([a, b, r]) => [a, b, r * 1.15, 'Body']) : []; }
  tick(dt) { this.hit = Math.max(0, this.hit - dt * 6); for (const e of this.eyes) e.visible = this.seen > 0.3 && !!this.K; }
  draw(folkDraw, eye) { if (!this.K || this.seen <= 0.02) return; const d = this.pos.distanceTo(eye), l = d < 2600 ? 0 : d < 6000 ? 1 : 2; for (const B of this.K) folkDraw(B, this.one, l, [0.115, 0.085, 0.19], this.hit * 0.5, null); }
  dispose() { for (const e of this.eyes) e.removeFromParent(); this.eyeM.dispose(); }
}
