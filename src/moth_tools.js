// (NOTES 518, 549) What the Mother Mold works with: two long bones out of the dragon's wing, two halves of a jaw that she snaps like shears, a toadstool that spins, claws on a thread, the
// thin mushrooms off her cap, a ball of mold, and the mat. All carved (tools/blender/beh_moth.py), but the mat, which is mold itself (mold.js). Each is put where a move says, every frame
// it is wanted; what nobody has put anywhere this frame is not there.
import * as THREE from 'three';
import { stone, stoneMat } from './stone.js';
import { Mold } from './mold.js';
import { HUE, any } from './moth_body.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), Z = V3(0, 0, 1), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const _x = V3(), _y = V3(), _z = V3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
export const BONE = 1500, JAWS = 800;
// a thing whose long way is its +y, laid along d with its face to n
export const along = (o, at, d, n = Z, s = 1) => { _y.copy(d).normalize(); _z.copy(n).addScaledVector(_y, -n.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(_y.y, _y.z, _y.x).addScaledVector(_y, -(_y.y * _y.x + _y.z * _y.y + _y.x * _y.z)); _z.normalize(); _x.crossVectors(_y, _z); o.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); o.position.copy(at); o.scale.setScalar(s); };
export class Tools {
  constructor(root) { this.root = root; this.G = new THREE.Group(); root.add(this.G); this.on = new Set(); this.nd = [{ tip: V3(), d: V3(0, 1, 0), s: 1 }, { tip: V3(), d: V3(0, 1, 0), s: 1 }]; stone('moth').then((Q) => { if (Q && this.G) this.make(Q); }); }
  make(Q) {
    const mat = (this.mat = stoneMat(0xffffff, { double: true })), M = (n) => { const m = new THREE.Mesh(Q[n], mat); m.visible = false; this.G.add(m); return m; }; for (const n of ['wing', 'bladeA', 'bladeB', 'top', 'claw', 'ball', 'spike']) Q[n].userData.keep = true;
    this.bones = [M('wing'), M('wing')]; this.jw = new THREE.Group(); this.jw.visible = false; this.G.add(this.jw); this.bl = ['bladeA', 'bladeB'].map((n) => { const m = new THREE.Mesh(Q[n], mat); this.jw.add(m); return m; }); this.spin = M('top'); this.claws = [M('claw'), M('claw'), M('claw')]; this.balls = [M('ball'), M('ball')];
    this.spikes = new THREE.InstancedMesh(Q.spike, mat, 16); this.spikes.count = 0; this.spikes.frustumCulled = false; this.G.add(this.spikes); this.Q = Q; this.ready = true;
  }
  begin() { this.on.clear(); this.np = 0; }
  // bone i: its point at tip, going up along d to its knuckle
  bone(i, tip, d, s = 1) { const N = this.nd[i]; N.tip.copy(tip); N.d.copy(d).normalize(); N.s = s; if (!this.ready) return; const m = this.bones[i]; along(m, tip, d, Z, 0.92 * s); this.on.add(m); }
  // the jaws: where they cross at `at`, the teeth along d, their flat side to n, open by a (0 shut) each way
  jaws(at, d, n, a, s = 1) { if (!this.ready) return; along(this.jw, at, d, n, s); this.bl[0].rotation.z = -a; this.bl[1].rotation.z = a; this.on.add(this.jw); }
  // the toadstool on its point at `at`, leaning by l toward w, turned by a
  top(at, l, w, a, s = 1) { if (!this.ready) return; const m = this.spin; m.position.copy(at); m.scale.setScalar(s); _q.setFromAxisAngle(_x.set(Math.cos(w), 0, -Math.sin(w)), l); m.quaternion.copy(_q).multiply(_q2.setFromAxisAngle(UP, a)); this.on.add(m); }
  claw(i, tip, d, s = 1) { if (!this.ready) return; along(this.claws[i], tip, d, Z, s); this.on.add(this.claws[i]); }
  ball(i, at, q, s) { if (!this.ready) return; const m = this.balls[i]; m.position.copy(at); m.quaternion.copy(q); m.scale.setScalar(s); this.on.add(m); }
  spike(tip, d, s = 1) { if (!this.ready || this.np >= 16) return; along(_o, tip, d, Z, s); _o.updateMatrix(); this.spikes.setMatrixAt(this.np++, _o.matrix); }
  end() { if (!this.ready) return; for (const m of [...this.bones, this.jw, this.spin, ...this.claws, ...this.balls]) m.visible = this.on.has(m); this.spikes.count = this.np; if (this.np) this.spikes.instanceMatrix.needsUpdate = true; if (this.mat2) this.mat2.show(this.matOn === true); this.matOn = false; }
  // the mat: half a round, r out from its straight side. f(u, v, out) says where each point of it is (u across, v out from the middle)
  lay(f, r) {
    if (!this.mat2) { const cols = 22, rows = 12; this.mat2 = new Mold(this.G, { cols, rows, nu: 17, nv: 10, down: false, thick: 0.16, seed: 40, wild: 0.6 }); this.mat2.paint((c, w) => (w > rows - 2 || c < 1 || c > cols - 2 ? HUE.light : any([HUE.blue, HUE.mid, HUE.blue, HUE.deep, HUE.teal], c, w))); }
    const K = this.mat2, p = _y; for (let j = 0; j < 10; j++) for (let i = 0; i < 17; i++) { f(i / 16, j / 9, p); K.p(i, j, p.x, p.y, p.z); } K.flush(); this.matOn = true; void r;
  }
  dispose() { if (this.mat2) this.mat2.dispose(); this.G.removeFromParent(); this.G = null; }
}
const _o = new THREE.Object3D(); void clamp; void lerp; void TAU;
