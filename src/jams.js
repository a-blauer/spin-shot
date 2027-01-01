// (NOTES 607) What stopped the clocks: a bone in the wheelwork. Between the two wheels of a gate sits a thigh bone as long as three gnomes; while enough of the dead are about it is only a bone, then light comes out of its cracks.
// It is shot like a knot (knots.js), which it is in every other way: it cracks, and cracks again, and breaks, and the wheels turn.
import * as THREE from 'three';
import { Knot } from './knots.js';
import * as P from './props_clock.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a), BONE = [[0.90, 0.86, 0.74], [0.80, 0.75, 0.62], [0.96, 0.92, 0.82]], HOT = [1, 0.66, 0.24];
export class Jam extends Knot {
  // o as a knot's; p: the middle of the bone; n: where its front looks (level); lean: how it lies, in radians
  build(Ru, G, o) {
    G.quaternion.identity(); const n = o.n || V3(0, 0, -1); G.rotation.order = 'YXZ'; G.rotation.y = Math.atan2(-n.x, -n.z); this.core = new THREE.Group(); this.core.rotation.order = 'ZXY'; G.add(this.core); this.r0 = o.lean ?? 0.42; this.bone = [0, 1, 2].map((k) => { const m = Ru.piece(P.jam(k), this.core); m.visible = !k; return m; }); this.heart = [0, 2].map((k) => { const m = Ru.piece(P.jamGlow(k), this.core, 0, 0, 0, 0, 1, 0.35); m.userData.noShadow = true; return m; }); this.a = 0;
  }
  get what() { return 'bone'; }
  place() { this.G.updateWorldMatrix(true, false); this.T.pos.set(0, 0, -20).applyMatrix4(this.G.matrixWorld); }
  way() { return V3(0, 0, -1).applyQuaternion(this.G.getWorldQuaternion(new THREE.Quaternion())); }
  front(d = 620) { if (this.o.stand) return this.o.stand; const n = this.way(); n.y = 0; n.normalize(); return this.T.pos.clone().addScaledVector(n, d); }
  hit(at) { this.jolt = 1; const g = this.R.g, Q = g.player; this.R.chips(at.clone(), 3, BONE, 320, 15); g.fx.sparks(at.clone(), this.way(), HOT, 4); if (Q) { Q.hitMarker = 0.16; Q.hitKill = false; Q.hitHead = true; Q.hitScale = 1.15; } if (!((this.sndT || 0) > this.R.t)) { this.sndT = this.R.t + 0.07; this.R.loud('S_JamHit', at, 0.9, rnd(0.92, 1.1)); } }
  turned(st, old, live) {
    const R = this.R, g = R.g; if (st === 0) { this.k = live ? 0 : 1; if (!live) return; this.place(); R.loud('S_JamLit', this.T.pos, 1.5, 1); g.audio.play('S_RoundStart', 0.45, 0.95); g.banner('Shoot the glowing bone', [1, 0.78, 0.35], 2.4); return; }
    if (st !== 1) return; this.deadT = live ? 0 : 9; if (this.clear) { this.clear(); this.clear = null; } if (!live) { this.G.visible = false; return; }
    this.place(); const at = this.T.pos.clone(), fx = g.fx, w = this.way(); fx.flash(at, HOT, 460 * this.s, 0.22, true); for (let i = 0; i < 3; i++) fx.sparks(at, V3(w.x + rnd(-1, 1), rnd(0.2, 1), w.z + rnd(-1, 1)).normalize(), [1, 0.82, 0.45], 8); R.chips(at, 30, BONE, 760, 54); R.loud('S_JamBreak', at, 1.6, 1); g.audio.play('S_Win', 0.4); g.shakeAt(at, 300); this.core.visible = false; if (R.host && this.o.done) this.o.done();
  }
  pose() {
    const k = ease(this.k), b = 0.5 + 0.5 * Math.sin(this.t * (this.lit ? 4.4 : 1.2)), j = this.jolt || 0; this.a = k; const c = this.deadT >= 0 ? 2 : !this.lit ? 0 : this.life() > 0.66 ? 0 : this.life() > 0.33 ? 1 : 2; if (c !== this.c0) { this.c0 = c; this.bone.forEach((m, i) => { m.visible = i === c; }); }
    this.heart.forEach((m, i) => { m.visible = this.deadT < 0 && k > 0.02 && (i === 1) === (c === 2); m.material.uniforms.uGlow.value = k * (0.75 + 0.35 * b); }); const sh = this.lit ? 0.012 * Math.sin(this.t * 37) * Math.max(0, Math.sin(this.t * 1.9)) : 0; this.core.rotation.set(-0.16, 0, this.r0 + sh + 0.03 * j * Math.sin(this.t * 40)); this.core.scale.setScalar(1 + 0.02 * b * k);
  }
  tick(dt) {
    if (this.deadT > 2) { if (this.deadT < 8 && !this.o.keep) this.G.visible = false; this.deadT = 9; return; } this.t += dt; if (this.deadT >= 0) this.deadT += dt; const g = this.R.g, far = g.player.pos.distanceToSquared(this.T.pos); this.jolt = Math.max(0, (this.jolt || 0) - dt * 6); this.k = clamp(this.k + clamp((this.T.st === 2 ? 0 : 1) - this.k, -dt * 3, dt * 1.9), 0, 1);
    if (this.deadT < 0) this.G.visible = far < 1.4e8; if (!this.G.visible) return; this.pose();
    if (this.lit && far < 4.9e7) { const w = this.way(); g.fx.halo(this.T.pos.clone().addScaledVector(w, 60), [1, 0.56, 0.18], 330 * this.s, 0.46, 0.22); if (Math.random() < dt * 8) g.fx.add({ pos: this.T.pos.clone().add(V3(rnd(-70, 70), rnd(-120, 120), rnd(-30, 30)).multiplyScalar(this.s)).addScaledVector(w, 60), vel: V3(rnd(-20, 20), rnd(60, 150), rnd(-20, 20)), drag: 0.5, life: rnd(0.8, 1.5), size0: rnd(8, 15), size1: 3, c0: [1, 0.78, 0.36, 1], c1: [1, 0.46, 0.12, 0], tex: 'FX_Disc', glow: 1 }); }
  }
}
