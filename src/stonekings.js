// (NOTES 501) The two who play: a stone king at either side of the board, as high as four houses. One the Blight has, in its roots from the floor to his crown,
// and when he moves a man his arm comes up and he points at it. The other's right hand is tied down. Each is carved once (beh_player.json): his body, his head,
// and his right arm in three parts, which turn about the shoulder, the elbow and the wrist.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { stone, stoneMat } from './stone.js';
import { RED } from './men.js';

const S = 3.6, EYE = (() => { const g = new THREE.IcosahedronGeometry(1, 1); g.userData.keep = true; return g; })(), _m = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1);
export class StoneKing {
  // at: his place (three's own frame), yaw: which way he looks; red: the Blight's
  constructor(Ru, at, yaw, red) {
    this.R = Ru; this.red = red; this.G = new THREE.Group(); this.G.position.copy(at); this.G.rotation.y = yaw; this.G.scale.setScalar(S); Ru.root.add(this.G); this.mat = stoneMat(red ? RED : 0xffffff); this.rmat = stoneMat(); Ru.own.push(this.mat, this.rmat); this.k = 0; this.want = 0; this.aim = V3(0, 0, 1); this.head = [0, 0]; this.t = rnd(0, 9); this.hold = 0; this.lit = red ? 1 : 0; this.dead = 0; this.Q = null; this.free = !!red;
    stone('player').then((Q) => { if (!Q || Ru.gone) return; this.Q = Q; this.p = Object.fromEntries(Object.entries(Q.points).map(([k, v]) => [k, new THREE.Vector3(...v)])); this.m = {}; for (const b of ['base', 'head', 'arm', 'fore', 'hand']) { const m = (this.m[b] = new THREE.Mesh(Q[b], this.mat)); m.matrixAutoUpdate = false; m.frustumCulled = false; this.G.add(m); } this.g = Ru.mat(1); this.eyes = [-1, 1].map((e) => { const q = new THREE.Mesh(EYE, this.g); q.userData.noShadow = true; q.position.set(e * this.p.eyes.x, this.p.eyes.y, this.p.eyes.z + 9); q.scale.set(10, 11, 5); this.m.head.add(q); return q; }); });
    if (red) stone('playerroots').then((Q) => { if (!Q || Ru.gone) return; this.roots = new THREE.Mesh(Q.base, this.rmat); this.G.add(this.roots); });
  }
  // point at a place, for so long
  point(p, hold = 0.95) { this.aim.copy(p); this.G.worldToLocal(this.aim); this.want = 1; this.hold = hold; }
  show(on) { this.G.visible = on; }
  tick(dt) {
    this.t += dt; if (this.want && (this.hold -= dt) < 0) this.want = 0; this.k += (this.want - this.k) * Math.min(1, dt * (this.want ? 7 : 3.4)); if (!this.m || !this.G.visible) return; const { shoulder: sh, elbow: el, wrist: wr, neck: nk } = this.p, k = this.free ? ease(clamp(this.k, 0, 1)) : 0;
    const eyes = this.dead > 0 ? Math.max(0, 1 - this.dead * 1.4) : this.lit; if (this.dead > 0) this.dead += dt; this.g.uniforms.uColor.value.setHex(this.red ? 0xb848f0 : 0xffc860); this.g.uniforms.uGlow.value = eyes * (0.8 + (this.k > 0.2 ? 0.3 : 0.08 * Math.sin(this.t * 2))); for (const e of this.eyes) e.visible = eyes > 0.03;
    // the head goes round to what he looks at, slowly, as stone would
    { _a.copy(this.aim).sub(nk); const y = clamp(Math.atan2(_a.x, _a.z), -0.62, 0.62) * (0.25 + 0.75 * k), x = clamp(Math.atan2(-_a.y, Math.hypot(_a.x, _a.z)), -0.1, 0.34); const f = this.lit > 0 || k > 0 ? 1 : 0; this.head[0] += ((f * y + 0.05 * Math.sin(this.t * 0.4) * this.lit) - this.head[0]) * Math.min(1, dt * 3); this.head[1] += ((this.dead > 0 ? 0.42 : f * (0.08 + x * k)) - this.head[1]) * Math.min(1, dt * 2.4); const m = this.m.head.matrix; m.makeTranslation(nk.x, nk.y, nk.z).multiply(_m.makeRotationFromEuler(new THREE.Euler(this.head[1], this.head[0], 0, 'YXZ'))).multiply(_m.makeTranslation(-nk.x, -nk.y, -nk.z)); }
    // the arm: up off the throne, out, and the finger along the line to it
    { const d = _b.copy(this.aim).sub(sh).normalize(); d.y = clamp(d.y, -0.5, 0.2); d.normalize(); const part = (m, pivot, rest, want, kk, o) => { const q = new THREE.Quaternion().setFromUnitVectors(rest, want); q.slerp(_q.identity(), 1 - kk); m.matrix.makeTranslation(o.x, o.y, o.z).multiply(_m.makeRotationFromQuaternion(q)).multiply(_m.makeTranslation(-pivot.x, -pivot.y, -pivot.z)); return q; };
      const u0 = el.clone().sub(sh).normalize(), f0 = wr.clone().sub(el).normalize(), side = V3(0.62, 0.02, 0.5).add(d.clone().multiplyScalar(0.7)).normalize(), qa = part(this.m.arm, sh, u0, side, k, sh), e1 = sh.clone().add(el.clone().sub(sh).applyQuaternion(qa)), qf = part(this.m.fore, el, f0, d, k, e1), w1 = e1.clone().add(wr.clone().sub(el).applyQuaternion(qf)); part(this.m.hand, wr, V3(0, -0.14, 0.99).normalize(), d, k, w1); this.tip = w1; }
    if (this.roots && this.dead > 0) { const q = clamp(this.dead / 2.2, 0, 1); this.rmat.uniforms.uColor.value.setRGB(1 - 0.5 * q, 1 - 0.55 * q, 1 - 0.55 * q); if (this.dead > 1.4) { const w = clamp((this.dead - 1.4) / 1.8, 0, 1); this.roots.scale.set(1 + 0.02 * w, 1 - 0.96 * w, 1 + 0.02 * w); if (w >= 1) this.roots.visible = false; } }
  }
  // his hand, in the world: for what ties it, and what breaks when it comes loose
  hand(out = V3()) { return this.G.localToWorld(out.copy(this.tip || (this.p ? this.p.wrist : _a.set(188, 296, 66)))); }
}
export { S as KS, ONE };
