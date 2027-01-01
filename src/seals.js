// (NOTES 605) What the Candleheads shut they seal: a cake of red wax as wide as a wagon wheel, a skull with a flame pressed into it, ribbons under it. While enough of the dead are about it is only wax; then a light comes on
// behind it. It is shot like a knot (knots.js), which it is in every other way: it cracks, and cracks again, and bursts, and its ribbons flutter down.
import * as THREE from 'three';
import { Knot } from './knots.js';
import * as P from './props_hollow.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a), WAX = [[0.72, 0.16, 0.17], [0.60, 0.11, 0.14], [0.80, 0.24, 0.20]], HOT = [1, 0.66, 0.24];
export class Seal extends Knot {
  // o as a knot's; n: the way it looks (level); p: its middle; w: how far its ribbons reach
  build(Ru, G, o) {
    G.quaternion.identity(); const n = o.n || V3(0, 0, -1); G.rotation.order = 'YXZ'; G.rotation.y = Math.atan2(-n.x, -n.z); this.core = new THREE.Group(); G.add(this.core); this.rib = Ru.piece(P.sealRibbon(o.w || 620), G, 0, 2, 0);
    this.wax = [0, 1, 2].map((k) => { const m = Ru.piece(P.seal(k), this.core); m.visible = !k; return m; }); this.heart = Ru.piece(P.sealGlow(), this.core, 0, 0, 0, 0, 1, 0.35); this.heart.userData.noShadow = true; this.a = 0;
  }
  get what() { return 'seal'; }
  place() { this.G.updateWorldMatrix(true, false); this.T.pos.set(0, 0, 22).applyMatrix4(this.G.matrixWorld); }
  way() { return V3(0, 0, -1).applyQuaternion(this.G.getWorldQuaternion(new THREE.Quaternion())); }
  front(d = 620) { if (this.o.stand) return this.o.stand; const n = this.way(); n.y = 0; n.normalize(); return this.T.pos.clone().addScaledVector(n, d); }
  hit(at) { this.jolt = 1; const g = this.R.g, Q = g.player; this.R.chips(at.clone(), 3, WAX, 300, 15); g.fx.sparks(at.clone(), this.way(), HOT, 4); if (Q) { Q.hitMarker = 0.16; Q.hitKill = false; Q.hitHead = true; Q.hitScale = 1.15; } if (!((this.sndT || 0) > this.R.t)) { this.sndT = this.R.t + 0.07; this.R.loud('S_SealHit', at, 0.9, rnd(0.92, 1.1)); } }
  turned(st, old, live) {
    const R = this.R, g = R.g; if (st === 0) { this.k = live ? 0 : 1; if (!live) return; this.place(); R.loud('S_SealLit', this.T.pos, 1.5, 1); g.audio.play('S_RoundStart', 0.45, 0.95); g.banner('Shoot the glowing seal', [1, 0.78, 0.35], 2.4); return; }
    if (st !== 1) return; this.deadT = live ? 0 : 9; if (this.clear) { this.clear(); this.clear = null; } if (!live) { this.G.visible = false; return; }
    this.place(); const at = this.T.pos.clone(), fx = g.fx, w = this.way(); fx.flash(at, HOT, 460 * this.s, 0.22, true); for (let i = 0; i < 3; i++) fx.sparks(at, V3(w.x + rnd(-1, 1), rnd(0.2, 1), w.z + rnd(-1, 1)).normalize(), [1, 0.82, 0.45], 8);
    for (let i = 0; i < 12; i++) fx.add({ pos: at.clone().add(V3(rnd(-60, 60), rnd(-50, 60), rnd(-60, 60)).multiplyScalar(this.s)), vel: V3(rnd(-120, 120), rnd(120, 380), rnd(-120, 120)).addScaledVector(w, 160), drag: 1.4, life: rnd(0.35, 0.7), size0: rnd(60, 110), size1: 20, rot: rnd(-20, 20), c0: [1, 0.66, 0.22, 1], c1: [1, 0.3, 0.06, 0], fadeOut: 0.4, tex: 'FX_FlameUp', glow: 1 });
    this.R.chips(at, 20, WAX, 680, 44); R.loud('S_SealBreak', at, 1.6, 1); g.audio.play('S_Win', 0.4); g.shakeAt(at, 300); this.core.visible = false; if (R.host && this.o.done) this.o.done();
  }
  pose() {
    const k = ease(this.k), b = 0.5 + 0.5 * Math.sin(this.t * (this.lit ? 4.4 : 1.2)), j = this.jolt || 0; this.a = k; const c = this.deadT >= 0 ? 2 : !this.lit ? 0 : this.life() > 0.66 ? 0 : this.life() > 0.33 ? 1 : 2; if (c !== this.c0) { this.c0 = c; this.wax.forEach((m, i) => { m.visible = i === c; }); }
    this.heart.visible = this.deadT < 0; this.heart.material.uniforms.uGlow.value = 0.18 + k * (0.75 + 0.35 * b); this.core.scale.setScalar(1 + 0.02 * b * k); this.core.rotation.z = 0.04 * j * Math.sin(this.t * 40);
    if (this.deadT >= 0) { const d = this.deadT; this.rib.position.y = -(Math.min(1, d * 1.1) ** 2) * (this.o.drop || 190) / this.s; this.rib.rotation.set(0.5 * Math.min(1, d) + 0.25 * Math.sin(d * 7) * Math.exp(-d), 0, 0.3 * Math.sin(d * 5) * Math.exp(-d * 1.4)); this.rib.scale.set(1 - 0.45 * Math.min(1, d), 1, 1); if (d > 1.5) { this.rib.visible = false; } }
  }
  tick(dt) {
    if (this.deadT > 2) { if (this.deadT < 8 && !this.o.keep) this.G.visible = false; this.deadT = 9; return; } this.t += dt; if (this.deadT >= 0) this.deadT += dt; const g = this.R.g, far = g.player.pos.distanceToSquared(this.T.pos); this.jolt = Math.max(0, (this.jolt || 0) - dt * 6); this.k = clamp(this.k + clamp((this.T.st === 2 ? 0 : 1) - this.k, -dt * 3, dt * 1.9), 0, 1);
    if (this.deadT < 0) this.G.visible = far < 1.2e8; if (!this.G.visible) return; if (this.o.on || this.o.moves) this.place(); this.pose();
    if (this.lit && far < 4.9e7) { const w = this.way(); g.fx.halo(this.T.pos.clone().addScaledVector(w, 30), [1, 0.56, 0.18], 320 * this.s, 0.46, 0.22); if (Math.random() < dt * 8) g.fx.add({ pos: this.T.pos.clone().add(V3(rnd(-80, 80), rnd(-60, 80), rnd(-80, 80)).multiplyScalar(this.s)).addScaledVector(w, 50), vel: V3(rnd(-20, 20), rnd(60, 150), rnd(-20, 20)), drag: 0.5, life: rnd(0.8, 1.5), size0: rnd(8, 15), size1: 3, c0: [1, 0.78, 0.36, 1], c1: [1, 0.46, 0.12, 0], tex: 'FX_Disc', glow: 1 }); }
  }
}
