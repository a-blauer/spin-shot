// (NOTES 474) The brewhouse is brewing too fast, and it comes up through the floor. A drain gurgles; then it blows: froth to twice your height, and
// everything standing on it goes up, each in a bubble of its own. They hang there and can do nothing. Shoot one and it bursts, and what was in
// it comes down hard; leave it and it sinks, and bursts by itself. A gnome is only thrown up, and comes down no worse.
//
// The host picks the drain and says who is caught (E.bub, sent with the creature: net.js); everyone draws a bubble round whoever that is.
import * as THREE from 'three';
import { ease } from './rules.js';
import { V3, rnd, clamp } from './rules_journey.js';
import { DRAINS } from './ch3_brew.js';

const WARN = 1.7, BLOW = 1.1, REACH = 800, CAP = 80, CREAM = [1, 0.95, 0.83], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3();
const film = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec3 n; varying vec3 v; varying float k; uniform float t; void main() { vec4 c = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float h = c.x * 0.013 + c.z * 0.017; k = h; vec3 p = position * (1.0 + 0.035 * sin(t * 5.3 + h + position.y * 4.0) + 0.025 * sin(t * 7.1 - h * 2.0 + position.x * 5.0)); vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0); n = normalize(mat3(instanceMatrix) * normal); v = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying vec3 n; varying vec3 v; varying float k; uniform float t; void main() { vec3 m = normalize(n); float f = 1.0 - abs(dot(m, v)), r = smoothstep(0.42, 0.98, f), e = smoothstep(0.86, 0.93, f); float w = m.y * 3.1 + sin(m.x * 4.0 + t * 0.8 + k) * 0.8 + f * 4.0; vec3 c = mix(vec3(1.0, 0.82, 0.46), vec3(0.62, 0.94, 0.82), 0.5 + 0.5 * sin(w)); c = mix(c, vec3(0.72, 0.86, 1.0), 0.35 + 0.35 * sin(w * 1.7 + 2.0)); vec3 l = normalize(vec3(-0.45, 0.8, 0.3) + v * 0.9); float s = smoothstep(0.955, 0.975, dot(m, l)) + 0.6 * smoothstep(0.985, 0.992, dot(m, normalize(l + vec3(0.42, -0.3, 0.0)))); gl_FragColor = vec4(c + s, clamp(0.1 + 0.42 * r + 0.4 * e + s, 0.0, 0.95)); }' });
export class Froth {
  constructor(Ru) { this.R = Ru; this.D = DRAINS.map(([x, y], i) => ({ i, x, y, t: -1, p: Ru.abs(x, y, 0), idle: rnd(0, 1) })); this.next = 5; this.last = -1; this.M = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 22, 15), film(), CAP); this.M.count = 0; this.M.visible = false; this.M.frustumCulled = false; this.M.userData.noShadow = true; this.M.renderOrder = 5; Ru.root.add(this.M); this.B = new Map(); }
  off() { this.M.removeFromParent(); this.M.material.dispose(); this.M.geometry.dispose(); this.M.dispose(); for (const E of this.R.g.enemies) if (E.bub) { E.bub = null; E.heldT = 0; } }
  // ---- the host
  run(dt, on) {
    const Ru = this.R, g = Ru.g; if (on && (this.next -= dt) <= 0) { let best = null, bs = -1; for (const D of this.D) { if (D.t >= 0 || D.i === this.last) continue; let n = rnd(0, 3); for (const E of g.enemies) if (!E.dead && !E.isBoss && Math.hypot(E.pos.x - D.p.x, E.pos.z - D.p.z) < 1500) n++; if (n > bs) { bs = n; best = D; } } this.next = rnd(6.5, 9); if (best) { this.last = best.i; Ru.cue('froth', best.i); } }
    for (const D of this.D) if (D.t > WARN && D.t < WARN + 0.7) for (const E of g.enemies) this.take(E, D);
    // whoever is up there
    for (const E of g.enemies) { const b = E.bub; if (!b || E.remote) continue; if (E.dead) { E.bub = null; continue; } b.t += dt; const hurt = E.health < b.hp - 0.01; if (hurt || b.t > b.T) { this.let(E, hurt); continue; } const u = ease(clamp(b.t / 1.5, 0, 1)), dn = ease(clamp((b.t - b.T + 1.2) / 1.2, 0, 1)); E.heldT = g.time + 0.2; E.grounded = false; b.x += b.vx * dt; b.z += b.vz * dt; const gy = Ru.T_.H(b.x, b.z); E.pos.set(b.x, gy + E.half + b.h * (u - 0.55 * dn) + 22 * Math.sin(b.t * 2.1 + b.f), b.z); E.yaw += dt * 0.7 * b.w; }
    if (this.fall) this.fall = this.fall.filter((q) => { const E = q.E; if (E.dead || E.remove) return false; q.t += dt; if (E.grounded && q.t > 0.06) { E.over = 0; Ru.smash(E, q.k, V3(0, 1, 0)); if (!E.dead) E.staggerT = 0.8; return false; } E.over = 1; return q.t < 4; });
  }
  take(E, D) { if (E.dead || E.remote || E.bub || E.isBoss || E.anchored || E.burrowed || E.ai === 'Flyer' || E.ai === 'Totem' || (E.bubN || 0) > this.R.t) return; const dx = E.pos.x - D.p.x, dz = E.pos.z - D.p.z, d = Math.hypot(dx, dz); if (d > REACH + E.radius * 0.5 || this.held() >= CAP - 6) return; const a = Math.atan2(dz, dx) + rnd(-0.5, 0.5), v = rnd(20, 90); E.emerge = 0; E.bub = { t: 0, T: rnd(5.2, 7), h: rnd(430, 900), x: E.pos.x, z: E.pos.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, f: rnd(0, 6), w: Math.random() < 0.5 ? -1 : 1, hp: E.health }; E.heldT = this.R.g.time + 0.2; }
  held() { let n = 0; for (const E of this.R.g.enemies) if (E.bub && !E.dead) n++; return n; }
  let(E, hard) { E.bub = null; E.heldT = 0; E.bubN = this.R.t + 2; E.vel.set(0, hard ? -260 : -40, 0); E.over = 1; (this.fall = this.fall || []).push({ E, t: 0, k: hard ? 0.62 : 0.3 }); }
  // ---- everyone
  go(i) { const D = this.D[i | 0]; if (!D) return; D.t = 0; D.n = 0; this.R.loud('S_FrothUp', D.p, 1.1, rnd(0.94, 1.06)); }
  tick(dt) {
    const Ru = this.R, g = Ru.g, P = g.player, fx = g.fx, far = P.pos.distanceToSquared(Ru.abs(0, -300, 0)) > 6.4e7;
    for (const D of this.D) {
      if (D.t < 0) { if (!far && Ru.k > 0 && (D.idle -= dt) <= 0) { D.idle = rnd(0.5, 1.4); this.fleck(D, 330, 60, 0.8); } continue; }
      const was = D.t; D.t += dt; const t = D.t; if (t < WARN) { if (far) continue; const k = t / WARN; if (Math.random() < dt * (14 + 40 * k)) this.fleck(D, 200 + 360 * k, 90 + 240 * k, 1 + 0.8 * k); if ((D.g = (D.g || 0) - dt) <= 0) { D.g = 0.1; fx.glowAt(D.p.clone().setY(D.p.y + 60), [1, 0.86, 0.5], 420 + 460 * k, 0.16); } continue; }
      if (was < WARN) { Ru.loud('S_FrothBlow', D.p, 1.4, rnd(0.94, 1.05)); g.shakeAt(D.p, 420); fx.dust(D.p, CREAM, 380); const dx = P.pos.x - D.p.x, dz = P.pos.z - D.p.z; D.me = false; void dx; void dz; }
      if (t < WARN + 0.6 && !D.me && !P.dead) { const dx = P.pos.x - D.p.x, dz = P.pos.z - D.p.z, d = Math.hypot(dx, dz); if (d < REACH * 0.86 && P.pos.y - 90 < D.p.y + 200) { D.me = true; P.launch(V3(0, 1380, 0), false, true); Ru.loud('S_BubbleIn', P.pos, 0.9, 0.8); } }
      if (t < WARN + BLOW && !far) { const k = 1 - (t - WARN) / BLOW; for (let i = 0; i < 3; i++) { const a = Math.random() * 6.283, r = 520 * Math.sqrt(Math.random()), s = rnd(90, 230); fx.add({ pos: V3(D.p.x + Math.cos(a) * r, D.p.y + 20, D.p.z + Math.sin(a) * r), vel: V3(Math.cos(a) * rnd(20, 260), rnd(520, 1750) * (0.5 + 0.5 * k), Math.sin(a) * rnd(20, 260)), gravity: 1150, drag: 0.4, life: rnd(0.7, 1.3), size0: s * 0.6, size1: s * 1.25, rot: Math.random() * 360, c0: [...CREAM, 0.95], c1: [1, 0.9, 0.7, 0], fadeOut: 0.4, tex: 'FX_Puff' }); } this.fleck(D, 600, 700, 1.7); }
      if (t > WARN + BLOW + 0.4) D.t = -1;
    }
    // the bubbles
    const L = this.B; let n = 0; this.M.material.uniforms.t.value += dt; for (const E of g.enemies) { if (!E.bub || E.dead || n >= CAP) continue; let b = L.get(E); if (!b) { L.set(E, (b = { k: 0, p: V3(), r: 0, s: 0 })); if (!far && (this.inT || 0) < Ru.t) { this.inT = Ru.t + 0.05; Ru.loud('S_BubbleIn', E.pos, 0.6, rnd(0.85, 1.25)); } } b.k = Math.min(1, b.k + dt * 3.5); b.s = Ru.t; b.r = Math.max(E.half * 1.18, E.radius * 1.7) + 14; b.p.copy(E.pos); const r = b.r * (b.k < 1 ? 1 + 0.25 * Math.sin(b.k * 9) * (1 - b.k) : 1) * ease(b.k); _m.compose(b.p, _q, _s.set(r, r, r)); this.M.setMatrixAt(n++, _m); }
    for (const [E, b] of L) if (b.s !== Ru.t) { L.delete(E); if (!far) this.burst(b); }
    this.M.count = n; this.M.visible = n > 0; if (n) this.M.instanceMatrix.needsUpdate = true; void _p;
  }
  burst(b) { const Ru = this.R, fx = Ru.g.fx; if ((this.pT || 0) < Ru.t) { this.pT = Ru.t + 0.04; Ru.loud('S_BubblePop', b.p, 0.8, rnd(0.8, 1.3)); } for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, e = rnd(-1, 1), c = Math.sqrt(1 - e * e), d = V3(Math.cos(a) * c, e, Math.sin(a) * c); fx.add({ pos: b.p.clone().addScaledVector(d, b.r), vel: d.multiplyScalar(rnd(60, 240)), gravity: 700, life: rnd(0.3, 0.6), size0: rnd(12, 26), size1: 5, c0: i % 2 ? [1, 0.95, 0.8, 0.95] : [0.8, 0.95, 0.95, 0.9], fadeOut: 0.4, tex: 'FX_Disc' }); } }
  fleck(D, r, up, s) { const a = Math.random() * 6.283, q = r * Math.sqrt(Math.random()), z = rnd(16, 46) * s; this.R.g.fx.add({ pos: V3(D.p.x + Math.cos(a) * q, D.p.y + 14, D.p.z + Math.sin(a) * q), vel: V3(rnd(-30, 30), up * rnd(0.6, 1.3), rnd(-30, 30)), drag: 0.8, life: rnd(0.6, 1.3), size0: z * 0.6, size1: z * 1.2, c0: [...CREAM, 0.9], c1: [1, 0.92, 0.7, 0], fadeOut: 0.25, tex: Math.random() < 0.5 ? 'FX_Ring' : 'FX_Puff' }); }
}
void _p;
