// (NOTES 518, 549, 550) What the Mother Mold throws about: a toadstool that spins, the spikes out of her cap (tools/blender/beh_moth.py)
// Each is put where a move says, every frame it is wanted; what nobody has put anywhere this frame is not there.
import * as THREE from 'three';
import { stone, stoneMat } from './stone.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), Z = V3(0, 0, 1);
const _x = V3(), _y = V3(), _z = V3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
// a thing whose long way is its +y, laid along d with its face to n
export const along = (o, at, d, n = Z, s = 1) => { _y.copy(d).normalize(); _z.copy(n).addScaledVector(_y, -n.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(_y.y, _y.z, _y.x).addScaledVector(_y, -(_y.y * _y.x + _y.z * _y.y + _y.x * _y.z)); _z.normalize(); _x.crossVectors(_y, _z); o.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); o.position.copy(at); o.scale.setScalar(s); };
export class Tools {
  constructor(root) { this.G = new THREE.Group(); root.add(this.G); this.on = false; this.np = 0; stone('moth').then((Q) => { if (!Q || !this.G) return; const mat = stoneMat(0xffffff, { double: true }); Q.top.userData.keep = Q.spike.userData.keep = true; this.spin = new THREE.Mesh(Q.top, mat); this.spin.visible = false; this.G.add(this.spin); this.spikes = new THREE.InstancedMesh(Q.spike, mat, 16); this.spikes.count = 0; this.spikes.frustumCulled = false; this.G.add(this.spikes); this.ready = true; }); }
  begin() { this.on = false; this.np = 0; }
  // the toadstool on its point at `at`, leaning by l toward w, turned by a
  top(at, l, w, a, s = 1) { if (!this.ready) return; const m = this.spin; m.position.copy(at); m.scale.setScalar(s); _q.setFromAxisAngle(_x.set(Math.cos(w), 0, -Math.sin(w)), l); m.quaternion.copy(_q).multiply(_q2.setFromAxisAngle(UP, a)); this.on = true; }
  spike(tip, d, s = 1) { if (!this.ready || this.np >= 16) return; along(_o, tip, d, Z, s); _o.updateMatrix(); this.spikes.setMatrixAt(this.np++, _o.matrix); }
  end() { if (this.ready) { this.spin.visible = this.on; this.spikes.count = this.np; if (this.np) this.spikes.instanceMatrix.needsUpdate = true; } }
  dispose() { this.G.removeFromParent(); this.G = null; }
}
const _o = new THREE.Object3D();
