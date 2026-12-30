// (NOTES 569) Where the goblins are, it is not the Blight that holds a thing shut: it is a padlock as big as a bucket. It hangs there rusty and dark until enough of them are down; then the light comes
// on in its keyhole, and it is shot like a knot (knots.js), which it is in every other way.
import * as THREE from 'three';
import { Knot, goldHit } from './knots.js';
import * as B from './props_gob.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a), GOLD = [1, 0.72, 0.28], IRON = [[0.55, 0.52, 0.49], [0.44, 0.40, 0.37], [0.54, 0.29, 0.17]];
export class Lock extends Knot {
  // o as a knot's; n: the way its face looks (level); its middle is at p. chains: how many links up either side
  build(Ru, G, o) {
    G.quaternion.identity(); const n = o.n || V3(0, 0, -1); G.rotation.y = Math.atan2(-n.x, -n.z); this.core = new THREE.Group(); G.add(this.core); this.body = Ru.piece(B.lockBody(), this.core); this.heart = Ru.piece(B.lockHeart(), this.core, 0, 0, 0, 0, 1, 0.35); this.heart.userData.noShadow = true; this.bow = new THREE.Group(); this.bow.position.set(-42, 20, 0); this.core.add(this.bow); Ru.piece(B.lockBow(), this.bow, 42, 0, -20);
    const c = o.chains === undefined ? 5 : o.chains; this.ch = c ? [-1, 1].map((e) => { const Q = new THREE.Group(); Q.position.set(e * 16, 104, 0); Q.rotation.z = Math.PI - e * 0.62; G.add(Q); Ru.piece(B.chain(c, e + 1), Q); return Q; }) : []; this.fallV = 0;
  }
  get what() { return 'padlock'; }
  place() { this.G.updateWorldMatrix(true, false); this.T.pos.set(0, -8, 0).applyMatrix4(this.G.matrixWorld); }
  front(d = 620) { if (this.o.stand) return this.o.stand; const n = V3(0, 0, -1).applyQuaternion(this.G.getWorldQuaternion(new THREE.Quaternion())); return this.T.pos.clone().addScaledVector(n, d); }
  hit(at) { this.jolt = 1; const g = this.R.g, P = g.player, n = V3(0, 0, -1).applyQuaternion(this.G.getWorldQuaternion(new THREE.Quaternion())); g.fx.sparks(at.clone(), n, [1, 0.82, 0.45], 5); if (P) { P.hitMarker = 0.16; P.hitKill = false; P.hitHead = true; P.hitScale = 1.15; } if (!((this.sndT || 0) > this.R.t)) { this.sndT = this.R.t + 0.07; this.R.loud('S_LockHit', at, 0.9, rnd(0.94, 1.1)); } void goldHit; }
  turned(st, old, live) {
    const R = this.R, g = R.g; if (st === 0) { this.k = live ? 0 : 1; if (!live) return; this.place(); R.loud('S_LockHit', this.T.pos, 1.4, 0.8); g.audio.play('S_RoundStart', 0.45, 0.95); g.banner('Shoot the glowing padlock', [1, 0.78, 0.35], 2.4); return; }
    if (st !== 1) return; this.deadT = live ? 0 : 9; if (this.clear) { this.clear(); this.clear = null; } if (!live) { this.G.visible = false; return; }
    this.place(); const at = this.T.pos.clone(), fx = g.fx; fx.flash(at, GOLD, 520 * this.s, 0.24, true); for (let i = 0; i < 4; i++) fx.sparks(at, V3(rnd(-1, 1), rnd(0.2, 1), rnd(-1, 1)).normalize(), [1, 0.8, 0.4], 9); R.loud('S_LockBreak', at, 1.5, 1); g.audio.play('S_Win', 0.4); g.shakeAt(at, 420); R.chips(at, 12, IRON, 620, 24); this.fallV = 260; if (R.host && this.o.done) this.o.done();
  }
  pose() {
    const k = ease(this.k), b = 0.5 + 0.5 * Math.sin(this.t * (this.lit ? 5.2 : 1.4)), j = this.jolt || 0, open = this.deadT >= 0 ? ease(this.deadT / 0.16) : 0;
    this.heart.visible = k > 0.03 && this.deadT < 0; this.heart.material.uniforms.uGlow.value = 0.04 + k * (0.85 + 0.45 * b); this.core.rotation.z = 0.05 * Math.sin(this.t * (this.lit ? 3.1 : 1.1)) * (1 + 3 * j) + 0.16 * j * Math.sin(this.t * 40); this.core.rotation.x = -0.22 * j; const s = 1 + 0.05 * k * b; if (this.deadT < 0) this.core.scale.setScalar(s); this.bow.rotation.z = -0.9 * open; this.bow.position.y = 20 + 26 * open;
    if (this.deadT >= 0) { const dt = Math.min(0.05, this.deadT - (this.dt0 || 0)); this.dt0 = this.deadT; this.fallV -= 2300 * dt; this.core.position.y += this.fallV * dt / this.s; this.core.position.z -= 120 * dt; this.core.rotation.x += 5 * dt; this.ch.forEach((Q, i) => { Q.position.y -= 700 * this.deadT * dt; Q.rotation.z += (i ? 3 : -3) * dt; }); if (this.deadT > 1.3) this.G.visible = false; }
  }
  tick(dt) {
    if (this.deadT > 2) return; this.t += dt; if (this.deadT >= 0) this.deadT += dt; const g = this.R.g, far = g.player.pos.distanceToSquared(this.T.pos); this.jolt = Math.max(0, (this.jolt || 0) - dt * 6); this.k = clamp(this.k + clamp((this.T.st === 2 ? 0 : 1) - this.k, -dt * 3, dt * 2.6), 0, 1); if (this.deadT < 0) this.G.visible = far < 6.4e7; if (!this.G.visible) return; if (this.o.on) this.place(); this.pose();
    if (this.lit && far < 2.5e7) { g.fx.halo(this.T.pos, [1, 0.62, 0.2], 300 * this.s, 0.5, 0.22); if (Math.random() < dt * 7) g.fx.add({ pos: this.T.pos.clone().add(V3(rnd(-70, 70), rnd(-70, 60), rnd(-50, 50)).multiplyScalar(this.s)), vel: V3(rnd(-20, 20), rnd(50, 130), rnd(-20, 20)), drag: 0.5, life: rnd(0.8, 1.4), size0: rnd(7, 13), size1: 3, c0: [1, 0.78, 0.34, 1], c1: [1, 0.5, 0.12, 0], tex: 'FX_Disc', glow: 1 }); }
  }
}
