// (NOTES 584) Where the seafolk are, what holds a thing shut is a clam as big as a cart that has sat down on it. It stays closed until enough of them are down; then it opens, and in it lies a pearl that shines like a lamp.
// That is shot like a knot (knots.js), which it is in every other way: hit, the shell snaps half shut with the fright of it; when the pearl goes, the clam goes too.
import * as THREE from 'three';
import { Knot } from './knots.js';
import * as S from './props_sea.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a), GOLD = [1, 0.78, 0.34], SHELL = [[0.90, 0.84, 0.72], [0.76, 0.66, 0.52], [0.36, 0.66, 0.62]], HY = S.HINGE[0], UP = 0.70, LOW = -0.42;
export class Pearl extends Knot {
  // o as a knot's; n: the way it opens (level); p: the middle of it
  build(Ru, G, o) {
    G.quaternion.identity(); const n = o.n || V3(0, 0, -1); G.rotation.order = 'YXZ'; G.rotation.y = Math.atan2(-n.x, -n.z); G.rotation.x = o.tip || 0; this.core = new THREE.Group(); G.add(this.core); Ru.piece(S.clamRoot(o.k || 0), this.core);
    const half = (p) => { const Q = new THREE.Group(); Q.position.set(0, 0, HY); this.core.add(Q); Ru.piece(p, Q, 0, -HY, 0); return Q; }; this.low = half(S.clamLow()); this.top = half(S.clamTop()); this.heart = Ru.piece(S.pearlGlow(), this.core, 0, -26, 4, 0, 1, 0.35); this.heart.userData.noShadow = true; this.fallV = 0; this.a = 0;
  }
  get what() { return 'pearl'; }
  place() { this.G.updateWorldMatrix(true, false); this.T.pos.set(0, 6, -26).applyMatrix4(this.G.matrixWorld); }
  way() { return V3(0, 0, -1).applyQuaternion(this.G.getWorldQuaternion(new THREE.Quaternion())); }
  front(d = 620) { if (this.o.stand) return this.o.stand; const n = this.way(); n.y = 0; n.normalize(); return this.T.pos.clone().addScaledVector(n, d); }
  hit(at) { this.jolt = 1; const g = this.R.g, P = g.player; g.fx.sparks(at.clone(), this.way(), [1, 0.88, 0.6], 5); if (P) { P.hitMarker = 0.16; P.hitKill = false; P.hitHead = true; P.hitScale = 1.15; } if (!((this.sndT || 0) > this.R.t)) { this.sndT = this.R.t + 0.07; this.R.loud('S_PearlHit', at, 0.9, rnd(0.94, 1.1)); } }
  turned(st, old, live) {
    const R = this.R, g = R.g; if (st === 0) { this.k = live ? 0 : 1; if (!live) return; this.place(); R.loud('S_ClamOpen', this.T.pos, 1.5, 1); g.audio.play('S_RoundStart', 0.45, 0.95); g.banner('Shoot the glowing pearl', [1, 0.78, 0.35], 2.4); return; }
    if (st !== 1) return; this.deadT = live ? 0 : 9; if (this.clear) { this.clear(); this.clear = null; } if (!live) { this.G.visible = false; return; }
    this.place(); const at = this.T.pos.clone(), fx = g.fx; fx.flash(at, GOLD, 520 * this.s, 0.24, true); for (let i = 0; i < 4; i++) fx.sparks(at, V3(rnd(-1, 1), rnd(0.2, 1), rnd(-1, 1)).normalize(), [1, 0.86, 0.5], 9);
    for (let i = 0; i < 18; i++) { const a = rnd(0, 6.283), v = rnd(120, 560); fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * v, rnd(120, 720), Math.sin(a) * v), gravity: 1500, life: rnd(0.6, 1.2), size0: rnd(16, 40), size1: 8, c0: [0.86, 0.97, 0.98, 0.95], c1: [0.7, 0.9, 0.95, 0], fadeOut: 0.3, tex: 'FX_Disc' }); }
    R.loud('S_PearlBreak', at, 1.5, 1); g.audio.play('S_Win', 0.4); g.shakeAt(at, 420); R.chips(at, 12, SHELL, 620, 26); this.fallV = 240; if (R.host && this.o.done) this.o.done();
  }
  pose() {
    const k = ease(this.k), b = 0.5 + 0.5 * Math.sin(this.t * (this.lit ? 4.4 : 1.2)), j = this.jolt || 0, open = this.deadT >= 0 ? ease(this.deadT / 0.14) : 0, a = this.deadT >= 0 ? 1 + 1.1 * open : k * (1 - 0.55 * j) * (0.94 + 0.06 * b); this.a = a;
    this.top.rotation.x = 0.03 + (this.lit || this.deadT >= 0 ? 0 : 0.025 * Math.max(0, Math.sin(this.t * 0.9)) ** 6) + UP * a; this.low.rotation.x = LOW * a; this.heart.visible = a > 0.05 && this.deadT < 0; this.heart.material.uniforms.uGlow.value = 0.35 + k * (0.55 + 0.35 * b); this.heart.position.y = -10 * a; this.heart.rotation.y = this.t * 0.7; this.heart.scale.setScalar(1 + 0.05 * b * k); this.core.rotation.z = 0.05 * j * Math.sin(this.t * 40);
    if (this.deadT >= 0) { const dt = Math.min(0.05, this.deadT - (this.dt0 || 0)); this.dt0 = this.deadT; this.fallV -= 2100 * dt; this.core.position.y += this.fallV * dt / this.s; this.core.position.z -= 190 * dt; this.core.rotation.x += 2.6 * dt; if (this.deadT > 1.4) this.G.visible = false; }
  }
  tick(dt) {
    if (this.deadT > 2) return; this.t += dt; if (this.deadT >= 0) this.deadT += dt; const g = this.R.g, far = g.player.pos.distanceToSquared(this.T.pos); this.jolt = Math.max(0, (this.jolt || 0) - dt * 5); this.k = clamp(this.k + clamp((this.T.st === 2 ? 0 : 1) - this.k, -dt * 3, dt * 1.9), 0, 1); if (this.deadT < 0) this.G.visible = far < 1.2e8; if (!this.G.visible) return; if (this.o.on || this.o.moves) this.place(); this.pose();
    if (this.lit && far < 4.9e7) { g.fx.halo(this.T.pos, [1, 0.72, 0.28], 330 * this.s, 0.5, 0.22); if (Math.random() < dt * 8) g.fx.add({ pos: this.T.pos.clone().add(V3(rnd(-80, 80), rnd(-30, 50), rnd(-50, 50)).multiplyScalar(this.s)), vel: V3(rnd(-20, 20), rnd(60, 150), rnd(-20, 20)), drag: 0.5, life: rnd(0.8, 1.5), size0: rnd(8, 15), size1: 3, c0: [1, 0.86, 0.5, 1], c1: [1, 0.62, 0.2, 0], tex: 'FX_Disc', glow: 1 }); }
  }
}
