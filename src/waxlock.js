// (NOTES 611) What Father Tallow has shut his church with, and what one shoots to get in: a candle as thick as a tree across the west door, and a seal of wax as wide as a shield on the gate of the choir. Until enough of his people are down it is wax like all the other wax;
// then something burns inside it, and light comes out of its cracks. In every other way a knot (knots.js).
import * as THREE from 'three';
import { Knot } from './knots.js';
import { shape } from './propkit.js';
import { turned, face, TAU, wv } from './hewn.js';
import * as P from './props_church.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a), WAX = [[0.90, 0.80, 0.52], [0.80, 0.68, 0.40], [0.96, 0.88, 0.66]], HOT = [1, 0.66, 0.24], { sin, cos } = Math;
const WX = [0xe6d6a8, 0xd8c690, 0xf0e4c2], WXD = [0xc9b27c, 0xb89f68];
// a crack: a crooked slot of light, its edge dark. L: [x, z] along it; w wide in the middle; at y (front to -y)
const crack = (G, L, w, y, c, e = 1) => { for (let i = 0; i + 1 < L.length; i++) { const t = i / (L.length - 1), t1 = (i + 1) / (L.length - 1), k = (q) => w * sin(Math.PI * clamp(0.12 + 0.76 * q, 0, 1)) * (0.7 + 0.6 * wv(i * 3 + q * 5)), a = L[i], b = L[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, wa = k(t) * e, wb = k(t1) * e, Y = typeof y === 'function' ? y : () => y; face(G, [[a[0] - nx * wa, 0, a[1] - nz * wa], [b[0] - nx * wb, 0, b[1] - nz * wb], [b[0] + nx * wb, 0, b[1] + nz * wb], [a[0] + nx * wa, 0, a[1] + nz * wa]].map(([x, , z]) => [x, Y(x, z), z]), [0, -1, 0], c); } };
// ---- the seal: a cake of wax poured over the lock, the sign pressed into it, a stump of candle on top. Its back at y 0; it stands out to -y
export const SEAL = 128;
export const sealWax = () => ['h9seal', shape((G) => { const m = G.n, n = 20; turned(G, n, [[SEAL * 1.02, 0], [SEAL * 1.06, 14], [SEAL * 0.98, 30], [SEAL * 0.80, 38], [SEAL * 0.72, 30], [SEAL * 0.66, 27], [0.5, 29]], (i, j) => (j > 3 ? WXD[(i + j) % 2] : WX[(i * 2 + j) % 3]), { un: 0.07, k: 3 }); G.map(m, ([a, b, c]) => [a, -c, b]); const d = G.n; for (let i = 0; i < 9; i++) { const x = (i - 4) * 27 + 9 * wv(i), h = 60 + 74 * wv(i * 3 + 1), r = 9 + 6 * wv(i * 5), z0 = -Math.sqrt(Math.max(0, SEAL * SEAL - x * x)) * 0.94 + 10, q = G.n; turned(G, 6, [[0.5, -h - r], [r * 0.8, -h - r * 0.6], [r, -h], [r * 0.62, -h * 0.55], [r * 0.9, 0]], (a) => WX[(a + i) % 3], {}); G.place(q, { x, y: -15, z: z0 }); } void d;
  // the sign: a skull, pressed in: dark
  const y = -33, D = 0x8f7844, E = 0x6a5630; const sk = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; sk.push([46 * cos(a), y, 14 + 42 * sin(a)]); } face(G, sk, [0, -1, 0], D); face(G, [[-27, y, -24], [27, y, -24], [22, y, -58], [-22, y, -58]], [0, -1, 0], D); for (const e of [-1, 1]) face(G, Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [e * 18 + 11 * cos(a), y - 1.5, 10 + 12 * sin(a)]; }), [0, -1, 0], E); face(G, [[0, y - 1.5, -2], [6, y - 1.5, -16], [-6, y - 1.5, -16]], [0, -1, 0], E); for (let i = -1; i < 2; i++) face(G, [[i * 13 - 1.5, y - 1.5, -32], [i * 13 + 1.5, y - 1.5, -32], [i * 13 + 1.5, y - 1.5, -56], [i * 13 - 1.5, y - 1.5, -56]], [0, -1, 0], E); })];
const CR = [[[-70, 60], [-38, 44], [-18, 62], [6, 30], [20, 36], [44, 2], [76, -14]], [[6, 30], [-2, -6], [14, -34], [2, -66], [10, -98]], [[-2, -6], [-34, -18], [-52, -44], [-88, -50]], [[20, 36], [36, 66], [30, 96]]];
export const sealGlow = (k = 0) => ['h9sealg|' + k, shape((G) => { for (const L of CR.slice(0, k ? 4 : 2)) { crack(G, L, k ? 9 : 5.5, -40, 0xff6a14); crack(G, L, k ? 4.6 : 2.6, -41.5, 0xffe08a); } G.noShade = true; })];
// ---- the candle across the door: light round its waist, where it will break. It lies along x; its middle at nought
export const barGlow = (k = 0) => ['h9barg|' + k, shape((G) => { const r = P.BAR.r + 2, n = 15; for (const [w, c, o] of [[k ? 17 : 9, 0xff6a14, 0], [k ? 8 : 4, 0xffe08a, 1.5]]) for (let i = 0; i < n; i++) { const P_ = (j) => { const a = j / n * TAU; return [16 * sin(j * 2.3) + 7 * sin(j * 5.1), (r + o) * cos(a), (r + o) * sin(a)]; }, a = P_(i), b = P_((i + 1) % n), wa = w * (0.5 + wv(i * 3)), wb = w * (0.5 + wv(((i + 1) % n) * 3)), m = (i + 0.5) / n * TAU; face(G, [[a[0] - wa, a[1], a[2]], [a[0] + wa, a[1], a[2]], [b[0] + wb, b[1], b[2]], [b[0] - wb, b[1], b[2]]], [0, cos(m), sin(m)], c); } if (k) for (const e of [-1, 1]) for (const [x0, a0, l] of [[30, 4.5, 130], [22, 3.9, 90], [26, 5.3, 110]]) { const q = []; for (let i = 0; i < 6; i++) q.push([e * (x0 + l * i / 5), a0 + 0.16 * sin(i * 2.1 + x0)]); for (let i = 0; i < 5; i++) { const w = (j) => 7 * (1 - j / 5) + 0.6, A = q[i], B = q[i + 1], p = ([x, a], d) => [x, (r + 1) * cos(a + d / r), (r + 1) * sin(a + d / r)], m = (A[1] + B[1]) / 2; face(G, [p(A, -w(i)), p(B, -w(i + 1)), p(B, w(i + 1)), p(A, w(i))], [0, cos(m), sin(m)], 0xffb040); } } G.noShade = true; })];

export class WaxLock extends Knot {
  // o as a knot's; kind: 'bar' (the candle across the door; the halves are the level's: rules_candle.js) or 'seal'; p: its middle; n: where its front looks (level)
  build(Ru, G, o) {
    G.quaternion.identity(); const n = o.n || V3(0, 0, -1); G.rotation.order = 'YXZ'; G.rotation.y = Math.atan2(-n.x, -n.z); this.core = new THREE.Group(); G.add(this.core); const bar = (this.bar = o.kind === 'bar'); this.wax = bar ? null : Ru.piece(sealWax(), this.core); this.heart = [0, 1].map((k) => { const m = Ru.piece(bar ? barGlow(k) : sealGlow(k), this.core, 0, 0, 0, 0, 1, 1); m.userData.noShadow = true; m.visible = false; return m; });
  }
  get what() { return this.bar ? 'candle' : 'seal'; }
  place() { this.G.updateWorldMatrix(true, false); this.T.pos.set(0, 0, this.bar ? -40 : -20).applyMatrix4(this.G.matrixWorld); }
  way() { return V3(0, 0, -1).applyQuaternion(this.G.getWorldQuaternion(new THREE.Quaternion())); }
  front(d = 620) { if (this.o.stand) return this.o.stand; const n = this.way(); n.y = 0; n.normalize(); return this.T.pos.clone().addScaledVector(n, d); }
  hit(at) { this.jolt = 1; const g = this.R.g, Q = g.player; this.R.chips(at.clone(), 3, WAX, 320, 15); g.fx.sparks(at.clone(), this.way(), HOT, 4); if (Q) { Q.hitMarker = 0.16; Q.hitKill = false; Q.hitHead = true; Q.hitScale = 1.15; } if (!((this.sndT || 0) > this.R.t)) { this.sndT = this.R.t + 0.07; this.R.loud('S_WaxHit', at, 0.9, rnd(0.92, 1.1)); } }
  turned(st, old, live) {
    const R = this.R, g = R.g; if (st === 0) { this.k = live ? 0 : 1; if (!live) return; this.place(); R.loud('S_WaxLit', this.T.pos, 1.5, 1); g.audio.play('S_RoundStart', 0.45, 0.95); g.banner(this.bar ? 'Shoot the glowing candle' : 'Shoot the glowing seal', [1, 0.78, 0.35], 2.4); return; }
    if (st !== 1) return; this.deadT = live ? 0 : 9; if (this.clear) { this.clear(); this.clear = null; } if (!live) { this.G.visible = false; return; }
    this.place(); const at = this.T.pos.clone(), fx = g.fx, w = this.way(); fx.flash(at, HOT, 460 * this.s, 0.22, true); for (let i = 0; i < 3; i++) fx.sparks(at, V3(w.x + rnd(-1, 1), rnd(0.2, 1), w.z + rnd(-1, 1)).normalize(), [1, 0.82, 0.45], 8); R.chips(at, 34, WAX, 760, 52); R.loud('S_WaxBreak', at, 1.6, 1); g.audio.play('S_Win', 0.4); g.shakeAt(at, 300); this.core.visible = false; if (R.host && this.o.done) this.o.done();
  }
  pose() {
    const k = ease(this.k), b = 0.5 + 0.5 * sin(this.t * (this.lit ? 4.4 : 1.2)), j = this.jolt || 0, c = this.life() > 0.5 ? 0 : 1; this.heart.forEach((m, i) => { m.visible = this.deadT < 0 && k > 0.02 && i === c; m.material.uniforms.uGlow.value = k * (0.75 + 0.35 * b); });
    const sh = this.lit ? 0.006 * sin(this.t * 37) * Math.max(0, sin(this.t * 1.9)) : 0; this.core.rotation.z = sh + 0.02 * j * sin(this.t * 40); this.core.scale.setScalar(1 + 0.012 * b * k);
  }
  tick(dt) {
    if (this.deadT > 2) { if (this.deadT < 8) this.G.visible = false; this.deadT = 9; return; } this.t += dt; if (this.deadT >= 0) this.deadT += dt; const g = this.R.g, far = g.player.pos.distanceToSquared(this.T.pos); this.jolt = Math.max(0, (this.jolt || 0) - dt * 6); this.k = clamp(this.k + clamp((this.T.st === 2 ? 0 : 1) - this.k, -dt * 3, dt * 1.9), 0, 1);
    if (this.deadT < 0) this.G.visible = far < 1.4e8; if (!this.G.visible) return; this.pose();
    if (this.lit && far < 4.9e7) { const w = this.way(); g.fx.halo(this.T.pos.clone().addScaledVector(w, 60), [1, 0.56, 0.18], 330 * this.s, 0.46, 0.22); if (Math.random() < dt * 8) g.fx.add({ pos: this.T.pos.clone().add(V3(rnd(-70, 70), rnd(-90, 90), rnd(-30, 30)).multiplyScalar(this.s)).addScaledVector(w, 60), vel: V3(rnd(-20, 20), rnd(60, 150), rnd(-20, 20)), drag: 0.5, life: rnd(0.8, 1.5), size0: rnd(8, 15), size1: 3, c0: [1, 0.78, 0.36, 1], c1: [1, 0.46, 0.12, 0], tex: 'FX_Disc', glow: 1 }); }
  }
}
