// (NOTES 468) What a step of the way ends on. On every map the same thing, so that it is known at a glance: a bud of the Blight, as tall as
// two gnomes, that has rooted itself on whatever it holds shut. While the horde stands it is closed: dark, with a seam of light between
// its scales. Once enough of them are down (rules_journey.js) it lies open and its heart beats in the open, amber: shoot that, it bursts,
// and what it held gives way. It cannot be hurt before, and nothing opens the way but that.
import * as THREE from 'three';
import { shape } from './propkit.js';

const TAU = Math.PI * 2, V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const rnd = (a, b) => a + Math.random() * (b - a), wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
const N = 6, HUB = 74, BARK = [[0.42, 0.29, 0.22], [0.31, 0.21, 0.2], [0.6, 0.4, 0.27]], SAP = [[1, 0.62, 0.16], [0.95, 0.42, 0.08], [1, 0.8, 0.4]];

// ---- how it is made (x, y across, z out from what it sits on)
const feet = () => ['knfeet', shape((G) => { const C = [0x6a4630, 0x54372a, 0x835c40];
  for (let k = 0; k < 8; k++) { const a0 = k / 8 * TAU + 0.2, tw = k % 2 ? 1 : -1, L = 150 + 70 * wv(k * 3), P = []; for (let i = 0; i <= 6; i++) { const t = i / 6, a = a0 + tw * 0.55 * t * t, r = 44 + L * t; P.push([Math.cos(a) * r, Math.sin(a) * r, 44 * (1 - t) ** 1.6 - 8 + 9 * Math.sin(t * 9 + k)]); } G.tube(P, (t) => (30 - 23 * t) * (0.9 + 0.2 * wv(k)), (t, a) => (Math.sin(a * 3 + t * 16 + k) > 0.5 ? C[1] : Math.sin(a * 5 - t * 11) > 0.72 ? C[2] : C[0]), { S: 8, M: 14 }); }
  G.blob(0, 0, 14, 98, 98, 40, (x, y, z) => (Math.sin(Math.atan2(y, x) * 9 + z * 4) > 0.45 ? C[1] : C[0]), { nu: 22, nv: 8 }); })];
// one scale: it turns about the foot of itself, which is at the origin; it leans in over the heart (toward -x) when shut
const line = (v) => [-6 + 34 * Math.sin(Math.min(1, v * 1.25) * Math.PI) - 72 * Math.max(0, v - 0.45) ** 1.35 * 1.95, 196 * v ** 0.94], half = (v) => 0.58 * Math.sin(Math.min(1, 0.2 + v * 0.86) * Math.PI) ** 0.62;
const scale = () => ['knscale', shape((G) => { const at = (u, v, o) => { const [x, z] = line(v), R = HUB + x + o, a = u * half(v) * (1 + 0.05 * Math.sin(v * 22)); return [Math.cos(a) * R - HUB, Math.sin(a) * R, z]; };
  G.surf((u, v) => at(u, v, 9 * (1 - Math.abs(u) ** 3) + 7 * Math.exp(-((u * 7) ** 2)) + 3 * Math.cos(u * 9) * (1 - v)), -1, 1, 10, 0, 1, 12, (u, v) => (Math.abs(u) < 0.12 ? 0x9a6a48 : Math.abs(u) > 0.84 ? 0xa8623a : Math.sin(u * 14 + v * 5) > 0.35 ? 0x50343a : 0x5e3f3e));
  G.surf((u, v) => at(-u, v, -3), -1, 1, 8, 0, 1, 10, (u, v) => (v < 0.3 ? 0xb06a34 : Math.abs(u) > 0.7 ? 0x8a5638 : 0xc98a50));
  for (const [v, l] of [[0.3, 40], [0.52, 34], [0.73, 26]]) { const [x, z] = line(v), m = G.n; G.lathe([[0, l], [6, l * 0.4], [11, -4]], 0xe0c08a, 7); G.place(m, { x: x + 12, z, roll: 0, pitch: 62 - v * 20 }); } })];
const heart = () => ['knheart', shape((G) => { const prof = (t) => 64 * Math.sin(Math.min(1, 0.09 + t * 0.95) * Math.PI) ** 0.7 * (1 - 0.34 * t ** 2.4); G.surf((u, v) => { const a = u * TAU, r = prof(v) * (1 + 0.075 * Math.cos(a * 7 + v * 2.2)); return [Math.cos(a) * r, Math.sin(a) * r, 26 + 150 * v]; }, 0, 1, 42, 0, 1, 14, (u, v) => { const k = Math.cos(u * TAU * 7 + v * 2.2); return k < -0.72 ? 0x9c3410 : v > 0.72 ? 0xffb84a : k > 0.4 ? 0xf08a20 : 0xdc6a14; }, true); })];

// a root that runs off from it along the ground, away to whatever it belongs to (o.run: how far)
const runner = (L) => ['knrun' + L, shape((G) => { const P = []; for (let i = 0; i <= 12; i++) { const t = i / 12; P.push([70 * Math.sin(t * 7.3) * t, 30 + L * t, 26 + 34 * Math.abs(Math.sin(t * 8.6)) * (1 - t * 0.6) - 96 * t ** 2.2]); } G.tube(P, (t) => 44 - 16 * t, (t, a) => (Math.sin(a * 3 + t * 40) > 0.5 ? 0x54372a : Math.sin(a * 5 - t * 23) > 0.72 ? 0x835c40 : 0x6a4630), { S: 9, M: 46 }); for (const e of [-1, 1]) { const Q = P.map(([x, y, z], i) => [x + e * (46 + 40 * Math.sin(i * 0.9 + e)), y * 0.8, z - 12]); G.tube(Q, (t) => 24 - 14 * t, 0x5e4034, { S: 7, M: 40 }); } })];
const LIFE = 9;   // how many ordinary creatures' health it is worth
export class Knot {
  // o: { p: where its foot is (a world point), n: which way it points (up, if left out), s: how big, on: what it rides on (a group; p and n are
  // then in that group's own frame), at, where, then, ready, done, hp, when: () => true once it may be seen at all }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.at = o.at; this.s = o.s || 1.3; this.k = 0; this.t = Math.random() * 9; this.deadT = -1; this.gt = 0; this.n0 = 0;
    const G = (this.G = new THREE.Group()), n = o.n || V3(0, 1, 0); (o.on || Ru.root).add(G); G.position.copy(o.p); G.quaternion.setFromUnitVectors(V3(0, 1, 0), n.clone().normalize()); if (o.turn) G.rotateY(o.turn); G.scale.setScalar(this.s);
    this.feet = Ru.piece(feet(), G); if (o.run) Ru.piece(runner(o.run), G); this.core = new THREE.Group(); G.add(this.core); this.heart = Ru.piece(heart(), this.core, 0, 0, 0, 0, 1, 0.35); this.leaf = Array.from({ length: N }, (_, i) => { const A = new THREE.Group(), B = new THREE.Group(); A.rotation.y = -(i + 0.5) / N * TAU; G.add(A); B.position.set(HUB, 20, 0); A.add(B); Ru.piece(scale(), B); return { B, i, w: rnd(0.9, 1.1) }; });
    const T = (this.T = Ru.target({ x: 0, y: 0, r: 96 * this.s, h: 210 * this.s, hp: o.hp || LIFE, bulk: true, col: [1, 0.7, 0.3] })); T.knot = this; T.st = 2; this.place(); this.pose();
    if (!o.on && !o.n && !o.free) { const [x, y] = Ru.loc(G.position), r = 66 * this.s; this.clear = Ru.block(x, y, r, r, 190 * this.s); }
  }
  // the middle of its heart, in the world
  place() { this.G.updateWorldMatrix(true, false); this.T.pos.set(0, 98, 0).applyMatrix4(this.G.matrixWorld); }
  top(k = 1) { return this.T.pos.clone().add(V3(0, (this.o.n ? 130 : 150) * this.s * k, 0)); }
  // a place to stand and shoot it from
  front(d = 620) { if (this.o.stand) return this.o.stand; const n = V3(0, 1, 0).applyQuaternion(this.G.getWorldQuaternion(new THREE.Quaternion())); if (Math.hypot(n.x, n.z) < 0.3) return this.T.pos; n.y = 0; n.normalize(); return this.T.pos.clone().addScaledVector(n, d); }
  get shut() { return this.T.st === 2; }
  get lit() { return this.T.st === 0; }
  get gone() { return this.T.st === 1; }
  life() { return clamp(this.R.host ? this.T.hp / this.T.hp0 : (this.R.told && this.R.told[2] !== undefined ? this.R.told[2] / 100 : 1), 0, 1); }
  // it has opened, or burst (every screen). live: it happens now; otherwise somebody came late
  turned(st, old, live) {
    const R = this.R, g = R.g; if (st === 0) { this.k = live ? 0 : 1; if (!live) return; this.place(); R.loud('S_Splat', this.T.pos, 1.3, 0.5); R.loud('S_Groan2', this.T.pos, 1.1, 0.7); g.audio.play('S_RoundStart', 0.45, 0.85); g.banner('Shoot the glowing knot', [1, 0.78, 0.35], 2.4); return; }
    if (st !== 1) return; this.deadT = live ? 0 : 9; if (this.clear) { this.clear(); this.clear = null; } if (!live) { this.G.visible = false; return; }
    this.place(); const at = this.T.pos.clone(), fx = g.fx; fx.flash(at, [1, 0.66, 0.24], 620 * this.s, 0.3, true); fx.dust(at, [0.5, 0.36, 0.26], 260); R.loud('S_Gib', at, 1.4, 0.55); R.loud('S_Explosion', at, 0.8, 0.8); g.audio.play('S_Win', 0.4); g.shakeAt(at, 760);
    for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, c = SAP[i % 3]; fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * rnd(160, 720), rnd(120, 760), Math.sin(a) * rnd(160, 720)), gravity: 1500, life: rnd(0.6, 1.2), size0: rnd(26, 60), size1: 10, c0: [...c, 1], fadeOut: 0.3, glow: 1, tex: 'FX_Disc' }); } R.chips(at, 18, BARK, 720, 34);
    if (R.host && this.o.done) this.o.done();
  }
  hit(at) { this.jolt = 1; goldHit(this.R, this, at); }
  pose() {
    const k = ease(this.k), b = 0.5 + 0.5 * Math.sin(this.t * (this.lit ? 6.4 : 1.7)), d = this.deadT >= 0 ? ease(this.deadT / 0.9) : 0, j = this.jolt || 0;
    for (const L of this.leaf) L.B.rotation.z = -(0.02 + 0.03 * b * (1 - k) + (1.18 + 0.05 * Math.sin(this.t * 3 + L.i)) * k * L.w + 0.45 * d + 0.12 * j * k);
    const s = this.deadT >= 0 ? 0.001 : (0.84 + 0.3 * k) * (1 + (this.lit ? 0.07 : 0.02) * b - 0.14 * j); this.core.scale.set(s * (1 + 0.12 * j), s, s * (1 + 0.12 * j)); this.heart.material.uniforms.uGlow.value = 0.3 + 0.12 * b + k * (0.5 + 0.35 * b);
    if (this.deadT >= 0) { const q = ease((this.deadT - 0.5) / 1.1); this.G.scale.setScalar(this.s * (1 - 0.55 * q)); this.G.translateY(-this.dy || 0); this.dy = 0; if (this.deadT > 1.7) this.G.visible = false; }
  }
  tick(dt) {
    if (this.deadT > 2) return; this.t += dt; if (this.deadT >= 0) this.deadT += dt; const g = this.R.g, far = g.player.pos.distanceToSquared(this.T.pos); this.jolt = Math.max(0, (this.jolt || 0) - dt * 7);
    if (this.o.when) { if (this.here === undefined) this.here = 0; if (this.here < 1 && (this.lit || this.o.when())) this.here = Math.min(1, this.here + dt * 1.1); if (this.here <= 0) { this.G.visible = false; return; } if (this.deadT < 0) this.G.scale.setScalar(this.s * Math.max(0.02, ease(this.here))); }
    this.k = clamp(this.k + clamp((this.T.st === 2 ? 0 : 1) - this.k, -dt * 3, dt * 2.2), 0, 1); if (this.deadT < 0) this.G.visible = far < 6.4e7; if (!this.G.visible) return; if (this.o.on) this.place(); this.pose();
    if (this.lit && far < 2.5e7) { if ((this.gt -= dt) <= 0) { this.gt = 0.12; g.fx.glowAt(this.T.pos, [1, 0.56, 0.16], (300 + 60 * Math.sin(this.t * 6.4)) * this.s, 0.2); } if (Math.random() < dt * 9) g.fx.add({ pos: this.T.pos.clone().add(V3(rnd(-90, 90), rnd(-40, 90), rnd(-90, 90)).multiplyScalar(this.s)), vel: V3(rnd(-24, 24), rnd(60, 150), rnd(-24, 24)), drag: 0.5, life: rnd(0.9, 1.6), size0: rnd(8, 16), size1: 3, c0: [1, 0.7, 0.26, 1], c1: [1, 0.45, 0.1, 0], tex: 'FX_Disc', glow: 1 }); }
  }
}
// the thing to shoot is hit: sap flies, the crosshair says so, and it sounds like it
export function goldHit(Ru, Q, at) { const g = Ru.g, P = g.player; for (let i = 0; i < 3; i++) { const c = SAP[i]; g.fx.add({ pos: at.clone(), vel: V3(rnd(-260, 260), rnd(80, 380), rnd(-260, 260)), gravity: 1500, life: rnd(0.35, 0.6), size0: rnd(12, 26), size1: 6, c0: [...c, 1], fadeOut: 0.3, glow: 0.8, tex: 'FX_Disc' }); } if (P) { P.hitMarker = 0.16; P.hitKill = false; P.hitHead = true; P.hitScale = 1.15; } if (!((Q.sndT || 0) > Ru.t)) { Q.sndT = Ru.t + 0.06; Ru.loud('S_HitFlesh', at, 0.8, 0.8); } }
