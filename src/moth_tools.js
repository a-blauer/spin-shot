// (NOTES 518) What the Mother Mold works with: her two long needles, the stork scissors, her spindle, darning needles, the pins out of her hat, a ball of thread and the rug. All carved
// (tools/blender/beh_moth.py), but the rug, which is knitted. Each is put where a move says, every frame it is wanted; what nobody has put anywhere this frame is not there.
import * as THREE from 'three';
import { stone, stoneMat } from './stone.js';
import { Knit } from './knit.js';
import { WOOLS } from './moth_body.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), Z = V3(0, 0, 1), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const _x = V3(), _y = V3(), _z = V3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
export const NEEDLE = 1500, SCISSORS = 800;
// a thing whose long way is its +y, laid along d with its face to n
export const along = (o, at, d, n = Z, s = 1) => { _y.copy(d).normalize(); _z.copy(n).addScaledVector(_y, -n.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(_y.y, _y.z, _y.x).addScaledVector(_y, -(_y.y * _y.x + _y.z * _y.y + _y.x * _y.z)); _z.normalize(); _x.crossVectors(_y, _z); o.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); o.position.copy(at); o.scale.setScalar(s); };
export class Tools {
  constructor(root) { this.root = root; this.G = new THREE.Group(); root.add(this.G); this.on = new Set(); this.nd = [{ tip: V3(), d: V3(0, 1, 0), s: 1 }, { tip: V3(), d: V3(0, 1, 0), s: 1 }]; stone('moth').then((Q) => { if (Q && this.G) this.make(Q); }); }
  make(Q) {
    const mat = (this.mat = stoneMat(0xffffff, { double: true })), M = (n) => { const m = new THREE.Mesh(Q[n], mat); m.visible = false; this.G.add(m); return m; }; for (const n of ['needle', 'bladeA', 'bladeB', 'spindle', 'darn', 'ball', 'pin']) Q[n].userData.keep = true;
    this.needles = [M('needle'), M('needle')]; this.stork = new THREE.Group(); this.stork.visible = false; this.G.add(this.stork); this.bl = ['bladeA', 'bladeB'].map((n) => { const m = new THREE.Mesh(Q[n], mat); this.stork.add(m); return m; }); this.spin = M('spindle'); this.darns = [M('darn'), M('darn'), M('darn')]; this.balls = [M('ball'), M('ball')];
    this.pins = new THREE.InstancedMesh(Q.pin, mat, 16); this.pins.count = 0; this.pins.frustumCulled = false; this.G.add(this.pins); this.Q = Q; this.ready = true;
  }
  begin() { this.on.clear(); this.np = 0; }
  // needle i: its point at tip, going up along d to its knob
  needle(i, tip, d, s = 1) { const N = this.nd[i]; N.tip.copy(tip); N.d.copy(d).normalize(); N.s = s; if (!this.ready) return; const m = this.needles[i]; along(m, tip, d, Z, 0.92 * s); this.on.add(m); }
  // the scissors: the pin they turn on at `at`, the bill along d, its flat side to n, open by a (0 shut) each way
  scissors(at, d, n, a, s = 1) { if (!this.ready) return; along(this.stork, at, d, n, s); this.bl[0].rotation.z = -a; this.bl[1].rotation.z = a; this.on.add(this.stork); }
  // the spindle on its point at `at`, leaning by l toward w, turned by a
  spindle(at, l, w, a, s = 1) { if (!this.ready) return; const m = this.spin; m.position.copy(at); m.scale.setScalar(s); _q.setFromAxisAngle(_x.set(Math.cos(w), 0, -Math.sin(w)), l); m.quaternion.copy(_q).multiply(_q2.setFromAxisAngle(UP, a)); this.on.add(m); }
  darn(i, tip, d, s = 1) { if (!this.ready) return; along(this.darns[i], tip, d, Z, s); this.on.add(this.darns[i]); }
  ball(i, at, q, s) { if (!this.ready) return; const m = this.balls[i]; m.position.copy(at); m.quaternion.copy(q); m.scale.setScalar(s); this.on.add(m); }
  pin(tip, d, s = 1) { if (!this.ready || this.np >= 16) return; along(_o, tip, d, Z, s); _o.updateMatrix(); this.pins.setMatrixAt(this.np++, _o.matrix); }
  end() { if (!this.ready) return; for (const m of [...this.needles, this.stork, this.spin, ...this.darns, ...this.balls]) m.visible = this.on.has(m); this.pins.count = this.np; if (this.np) this.pins.instanceMatrix.needsUpdate = true; if (this.rug) this.rug.show(this.rugOn === true); this.rugOn = false; }
  // the rug: half a round, r out from its straight side. f(u, v, out) says where each point of it is (u across, v out from the middle)
  lay(f, r) {
    if (!this.rug) { const cols = 64, rows = 30; this.rug = new Knit(this.G, { cols, rows, nu: 17, nv: 10, low: true, down: false, thick: 0.8, seed: 40, back: 0.62 }); this.rug.paint((c, w) => { const e = Math.min(c, cols - 1 - c); if (w > rows - 3 || e < 2) return WOOLS.o; if (w === rows - 4 || e === 2) return WOOLS.r; const k = w % 8, m = c % 8; if (k === 0) return WOOLS.k; if (k === 4 && m === 4) return WOOLS.g; if ((k === 3 || k === 5) && (m === 3 || m === 5)) return WOOLS.o; if (k === 4 && (m === 2 || m === 6)) return WOOLS.o; if ((k === 2 || k === 6) && m === 4) return WOOLS.o; return (w >> 3) % 2 ? WOOLS['.'] : 0x9c3428; }); }
    const K = this.rug, p = _y; for (let j = 0; j < 10; j++) for (let i = 0; i < 17; i++) { f(i / 16, j / 9, p); K.p(i, j, p.x, p.y, p.z); } K.flush(); this.rugOn = true; void r;
  }
  dispose() { if (this.rug) this.rug.dispose(); this.G.removeFromParent(); this.G = null; }
}
const _o = new THREE.Object3D(); void clamp; void lerp; void TAU;
