// (NOTES 509) The wind under her wing, and what goes with it.
//
// Air: a scrap of her skin on your back. Hold jump in the air and you hang in it: you sink slowly, and go where you walk to half as fast again as you run; your gun stays in
// your hands. Whirls: six whirlwinds, two to each part of the valley, that go round and round on their own ways. Jump into one and it carries you up under the roof; whatever of
// the horde it meets it takes up as well, a few at a time, spins them round and throws them out. Parasols: a good half of the horde comes down through the holes in the wing, each
// under a parasol of blue mould; that is all that holds them up.
//
// The whirlwinds go by the level's clock, which the host tells the others. Who is taken up, and who falls how hard, is the host's to say; what is shown is everybody's own.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { toonMaterial, G as LG } from './render.js';
import { PRIM, shapeId } from './world.js';
import * as W from './props_wing.js';
import { roof, lerp, sst } from './wingshape.js';

const FALL = 240, FAST = 1240, LIFT = 900, HALF = 90, UP = V3(0, 1, 0), geo = (p) => PRIM.GEOS[shapeId(p[0], p[1])], TAU = 6.2832;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V3(), _p = V3();

// ================================================================ what carries you
export class Air {
  constructor(Ru) {
    this.R = Ru; const g = Ru.g; this.on = false; this.up = false; this.k = 0; this.v = 0; this.roll = 0; this.T = 0; this.them = new Map(); this.mat = Ru.mat(0.10); this.snd = 0;
    // over your own head, with the gun, in the camera's own space: one half on each side, that turns about its root
    this.G = new THREE.Group(); this.H = [1, -1].map((e) => { const h = new THREE.Group(), m = new THREE.Mesh(geo(W.overhead()), this.mat); m.scale.x = e; m.frustumCulled = false; h.add(m); h.position.set(0, 30, -20); this.G.add(h); m.position.set(0, -30, 20); return h; }); this.G.visible = false; if (g.vm) g.vm.scene.add(this.G);
    g.air = (P, dt) => this.fly(P, dt);
  }
  off() { const g = this.R.g; g.air = null; this.G.removeFromParent(); for (const q of this.them.values()) q.G.removeFromParent(); }
  // (player.js, after gravity has had its say)
  fly(P, dt) {
    const R = this.R, I = P.input, ok = !P.dead && !P.chop && !P.grounded && P.dashT <= 0 && !P.grappling && !P.wallRunning && !P.slamming && !(P.spells && P.spells.lift) && !P.inMenu(), w = ok ? R.whirls.over(P.pos) : null; const was = this.on || this.up;
    if (w) {
      const dx = P.pos.x - w.x, dz = P.pos.z - w.z, d = Math.hypot(dx, dz) || 1, In = P.inputDir(), k = 1 - Math.exp(-dt * 4.5), pull = clamp((d - 80) * 2.6, -160, 560), wx = w.vx - dz / d * w.way * 460 - dx / d * pull + In.x * 460, wz = w.vz + dx / d * w.way * 460 - dz / d * pull + In.z * 460;
      P.vel.x += (wx - P.vel.x) * k; P.vel.z += (wz - P.vel.z) * k; P.vel.y += 980 * P.gravityScale * dt; P.vel.y += (LIFT - P.vel.y) * (1 - Math.exp(-dt * 6)); P.airJumps = P.maxAirJumps(); P.timeSinceJump = Math.max(P.timeSinceJump, 0.3);
    } else if (this.up && P.vel.y > 380) P.vel.y = 380;   // out of the top of it
    const on = ok && !w && !!(I && I.jumpHeld) && P.timeSinceJump > 0.16 && P.vel.y < (this.on ? 60 : -10);
    if (on) {
      const In = P.inputDir(), top = FAST * clamp(P.maxWalk / 840, 0.8, 1.35), hv = Math.hypot(P.vel.x, P.vel.z); P.vel.y += 980 * P.gravityScale * dt; P.vel.y += (-FALL - P.vel.y) * (1 - Math.exp(-dt * 9));
      if (In.lengthSq() > 0.01) { let x = P.vel.x + In.x * 2300 * dt, z = P.vel.z + In.z * 2300 * dt; const l = Math.hypot(x, z), m = Math.max(top, hv - 900 * dt); if (l > m) { x *= m / l; z *= m / l; } P.vel.x = x; P.vel.z = z; } else { const q = Math.exp(-dt * 0.7); P.vel.x *= q; P.vel.z *= q; }
    }
    if ((on || w) && !was) { R.g.audio.play('S_GlideOpen', 0.7, w ? 0.9 : 1, 0.05); P.fovKick += w ? 6 : 3; } this.on = on; this.up = !!w;
  }
  // everything of it that is seen and heard
  frame(dt) {
    const R = this.R, g = R.g, P = g.player, open = (this.on || this.up) && !P.dead && !P.grounded; if (P.grounded || P.dead) this.on = this.up = false; this.T += dt; const k0 = this.k; this.v += ((open ? 1 : 0) - this.k) * dt * 420 - this.v * dt * 26; this.k = clamp(this.k + this.v * dt, 0, 1.12); if (!open && this.k < 0.03) { this.k = 0; this.v = 0; } if (k0 > 0.5 && this.k <= 0.5) g.audio.play('S_GlideShut', 0.4, 1, 0.06);
    this.G.visible = this.k > 0.01 && !P.dead; if (this.G.visible) { if (g.vm) this.G.scale.y = Math.tan(g.vm.camera.fov * Math.PI / 360) / 0.4727; const r = P.right(), side = clamp((P.vel.x * r.x + P.vel.z * r.z) / 1200, -1, 1), sp = clamp(P.vel.length() / 1300, 0, 1), T = this.T; this.roll += (side * -0.10 - this.roll) * Math.min(1, dt * 6); this.G.rotation.z = this.roll; this.G.position.y = (1 - Math.min(1, this.k)) * 26 + 0.5 * Math.sin(T * 2.3); for (const [i, h] of this.H.entries()) { const e = i ? -1 : 1; h.rotation.z = e * ((1 - this.k) * 1.1 + (0.012 + 0.018 * sp) * Math.sin(T * 17 + i * 1.3) + 0.02 * Math.sin(T * 5.1 + i)); h.rotation.x = 0.014 * Math.sin(T * 21 + i * 2) * sp; } }
    if (open) { if ((this.snd -= dt) <= 0) { this.snd = 0.85; g.audio.play('S_GlideAir', 0.24 + 0.36 * clamp(P.vel.length() / 1300, 0, 1.2), 0.84 + 0.26 * clamp(P.vel.length() / 1300, 0, 1.3), 0.05); }
      if (Math.random() < dt * 26) { const c = g.camera, f = P.vel.clone(); const s = f.length(); if (s > 500) { f.multiplyScalar(1 / s); const a = rnd(0, TAU), q = rnd(210, 560), x = V3(f.z, 0, -f.x).normalize(), at = c.position.clone().addScaledVector(f, rnd(500, 900)).addScaledVector(x, Math.cos(a) * q).addScaledVector(UP, Math.sin(a) * q * 0.7 + 40); g.fx.add({ mode: 'streak', axis: f.clone(), pos: at, vel: f.clone().multiplyScalar(-s * 0.55), life: 0.34, size0: 3.2, size1: 1.4, stretch: 34, c0: [0.96, 1, 0.94, 0.55], c1: [0.96, 1, 0.94, 0], fadeIn: 0.08, fadeOut: 0.2 }); } } }
    // on the backs of the others: it is out while one of them is well off the ground and not falling
    const L = this.them; for (const Q of g.net.ghosts ? g.net.ghosts.values() : []) {
      let q = L.get(Q); if (!q) { q = { G: new THREE.Group(), y: Q.pos.y, vy: 0, k: 0 }; for (const e of [1, -1]) { const m = new THREE.Mesh(geo(W.glider()), this.mat); m.scale.set(e * 0.62, 0.62, 0.62); q.G.add(m); } R.root.add(q.G); L.set(Q, q); }
      const vy = (Q.pos.y - q.y) / Math.max(dt, 0.001); q.y = Q.pos.y; q.vy += (clamp(vy, -2000, 2000) - q.vy) * Math.min(1, dt * 9); const h = Q.pos.y - HALF - R.T_.H(Q.pos.x, Q.pos.z), out = !Q.dead && h > 150 && ((q.vy < 30 && q.vy > -430) || R.whirls.over(Q.pos)); q.k = clamp(q.k + (out ? dt * 6 : -dt * 7), 0, 1); q.G.visible = q.k > 0.02; if (q.G.visible) { const s = ease(q.k); q.G.position.set(Q.pos.x, Q.pos.y + 34, Q.pos.z); q.G.rotation.set(0, (Q.yaw || 0) + Math.PI, 0.03 * Math.sin(this.T * 9)); q.G.scale.set(0.25 + 0.75 * s, 0.4 + 0.6 * s, 0.25 + 0.75 * s); }
    }
    for (const [Q, q] of L) if (!g.net.ghosts || !g.net.ghosts.has || ![...g.net.ghosts.values()].includes(Q)) { q.G.removeFromParent(); L.delete(Q); }
  }
}

// ================================================================ the whirlwinds. [part, middle, half axes, which way round, where on it at the start]
export const LOOPS = [[0, -2500, -4900, 1600, 2100, 1, 0.6], [0, 1700, -8000, 1500, 1150, -1, 3.4], [1, 3000, -2000, 1300, 1700, -1, 4.2], [1, -900, 1400, 1500, 900, 1, 2.0], [2, -700, 7900, 1500, 1300, 1, 4.6], [2, 2700, 7300, 1300, 1900, -1, 1.2]];
const SP = 250, REACH = 250, CAP = 5, NL = 22;
const FUN = { transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
  vertexShader: `uniform float t; uniform float h; uniform float rs; uniform vec2 lag; varying vec2 q; varying float d; varying float f; varying float vv;
    void main() { float v = uv.y, a = uv.x * 6.2831853, r = mix(46.0, 310.0, pow(v, 1.12)) * (1.0 + 0.10 * sin(v * 11.0 - t * 5.0)) * rs; vec2 s = vec2(sin(t * 1.7 + v * 3.4), cos(t * 1.4 + v * 2.9)) * 78.0 * v - lag * v * v; vec3 p = vec3(cos(a) * r + s.x, v * h, sin(a) * r + s.y); vec4 w = modelMatrix * vec4(p, 1.0); q = uv; vv = v; vec3 e = cameraPosition - w.xyz; d = length(e); f = dot(normalize(vec2(cos(a), sin(a))), normalize(e.xz)); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float t; uniform float way; uniform float n0; uniform float k; uniform float wet; uniform vec3 fogColor; uniform vec4 fogParams; varying vec2 q; varying float d; varying float f; varying float vv;
    float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p) { vec2 i = floor(p), g = fract(p); g = g * g * (3.0 - 2.0 * g); return mix(mix(hs(i), hs(i + vec2(1, 0)), g.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), g.x), g.y); }
    void main() { float x = q.x * n0 + vv * (3.2 + n0 * 0.5) * -way - t * 1.55 * way, i = floor(x), u = fract(x), w = 0.40 + 0.22 * ns(vec2(i * 3.7, vv * 5.0 - t * 1.3)); float along = ns(vec2(i * 9.1 + 4.0, (q.x * way + vv * 0.35) * 6.0 - t * 2.4)); w *= smoothstep(0.20, 0.62, along) * (0.72 + 0.5 * hs(vec2(i, n0)));
      float b = smoothstep(0.0, 0.05, u) * smoothstep(w, w - 0.05, u) * step(0.02, w); float edge = smoothstep(w * 0.55, w * 0.62, u);
      vec3 hi = mix(vec3(0.95, 0.97, 0.86), vec3(0.88, 0.97, 1.0), wet), lo = mix(vec3(0.66, 0.76, 0.54), vec3(0.46, 0.70, 0.78), wet), c = mix(hi, lo, edge); float a = b * mix(0.34, 0.86, smoothstep(-0.25, 0.3, f)) + 0.10 * (1.0 - vv);
      a *= smoothstep(0.0, 0.05, vv) * smoothstep(1.0, 0.72, vv) * k * smoothstep(120.0, 420.0, d); if (a < 0.015) discard; float g = clamp(1.0 - exp(-max(d - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w; gl_FragColor = vec4(mix(c, fogColor, g * 0.8), a); }` };
const LEAFC = [0x8aa64a, 0xc9a24a, 0x6c8a3c, 0xd8c890, 0x5f8fd8];
export class Whirls {
  constructor(Ru, pond) {
    this.R = Ru; this.pond = pond; this.t = 0; this.fall = []; const g = (this.geo = new THREE.CylinderGeometry(1, 1, 1, 34, 22, true)), c = Ru.A.c;
    this.L = LOOPS.map(([part, cx, cy, rx, ry, way, f], i) => { const w = { i, part, cx, cy, rx, ry, way, f, k: 0, x: 0, z: 0, y: 0, vx: 0, vz: 0, h: 1200, held: [], cd: 0, wet: 0, gx: 0 }; w.G = new THREE.Group(); Ru.root.add(w.G); w.m = [[1, 4], [0.66, 3]].map(([rs, n0]) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...FUN, uniforms: { t: { value: 0 }, h: { value: 1200 }, rs: { value: rs }, lag: { value: new THREE.Vector2() }, way: { value: way * (rs < 1 ? 1 : 1) }, n0: { value: n0 }, k: { value: 0 }, wet: { value: 0 }, fogColor: LG.fogColor, fogParams: LG.fogParams } })); m.frustumCulled = false; m.userData.noShadow = true; m.renderOrder = rs < 1 ? 5 : 6; w.G.add(m); return m; });
      // the kite that it has got hold of
      w.K = new THREE.Group(); const kt = Ru.piece(W.kite(i), w.K); kt.position.set(0, 0, 0); w.tail = Ru.piece(W.kiteTail(i), w.K, 0, 0, -170); w.K.scale.setScalar(0.72); Ru.root.add(w.K); this.at(w, 0); w.y = Ru.gh(w.x - c[0], w.z - c[1]); return w; });
    // leaves and straw
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 0, 0.42, 0.1, 0.12, 0, -1, 0, -0.42, -0.1, 0.12], 3)); lg.setIndex([0, 1, 2, 0, 2, 3]); lg.computeVertexNormals(); this.lm = new THREE.InstancedMesh(lg, toonMaterial({ color: 0xffffff, double: true }), NL * this.L.length); this.lm.frustumCulled = false; this.lm.count = 0; this.lm.userData.noShadow = true; { const C = new THREE.Color(); for (let i = 0; i < NL * this.L.length; i++) this.lm.setColorAt(i, C.setHex(LEAFC[i % 5], THREE.NoColorSpace)); } Ru.root.add(this.lm); this.lv = Array.from({ length: NL }, (_, i) => ({ a: i * 2.399, r: rnd(0.5, 1.15), p: Math.random(), v: rnd(0.16, 0.3), w: rnd(3.6, 6), s: rnd(13, 26) }));
  }
  off() { this.geo.dispose(); for (const w of this.L) for (const m of w.m) m.material.dispose(); this.lm.geometry.dispose(); this.lm.material.dispose(); this.lm.dispose(); for (const E of this.R.g.enemies) if (E.wh) { E.wh = null; E.heldT = 0; } }
  // where one is on its way, t seconds in; how fast it goes
  at(w, t) { const c = this.R.A.c, m = Math.sqrt((w.rx * w.rx + w.ry * w.ry) / 2), v = w.way * SP / m, a = w.f + v * t; w.x = c[0] + w.cx + Math.cos(a) * w.rx; w.z = c[1] + w.cy + Math.sin(a) * w.ry; w.vx = -Math.sin(a) * w.rx * v; w.vz = Math.cos(a) * w.ry * v; }
  // the one that has hold of whoever is at p
  over(p) { for (const w of this.L) { if (w.k < 0.6) continue; const z = p.y - HALF - w.y; if (z > w.h || z < -200) continue; const d = Math.hypot(p.x - w.x, p.z - w.z); if (d < REACH * (0.8 + 0.4 * clamp(z / w.h, 0, 1))) return w; } return null; }
  near(p) { let b = null, bd = 1e9; for (const w of this.L) { if (w.k < 0.4) continue; const d = Math.hypot(p.x - w.x, p.z - w.z); if (d < bd) { bd = d; b = w; } } return [b, bd]; }

  // ---- the host: whom they take, and whom they let go
  can(E) { return !E.dead && !E.remote && !E.wh && !E.par && !E.isBoss && !E.anchored && !E.burrowed && !(E.emerge > 0.2) && E.ai !== 'Flyer' && E.ai !== 'Totem' && E.radius < 130 && !((E.whN || 0) > this.t) && !(E.heldT > this.R.g.time); }
  run(dt) {
    const R = this.R, g = R.g, Ps = R.players(); for (const w of this.L) {
      w.cd -= dt; if (w.k > 0.9 && w.cd <= 0 && w.held.length < CAP && Ps.some((p) => Math.hypot(p.x - w.x, p.z - w.z) < 4600)) for (const E of g.enemies) { if (!this.can(E)) continue; const d = Math.hypot(E.pos.x - w.x, E.pos.z - w.z); if (d > REACH * 0.86 + E.radius * 0.4 || Math.abs(E.pos.y - E.half - w.y) > 420) continue; E.emerge = 0; E.wh = { w, t: 0, T: rnd(1.5, 2.2), a: Math.atan2(E.pos.z - w.z, E.pos.x - w.x), r: d, r1: rnd(110, 215), h0: E.pos.y - E.half - w.y, h: rnd(480, Math.min(960, w.h * 0.8)) }; w.held.push(E); w.cd = 0.24; E.staggerT = 1; break; }
      w.held = w.held.filter((E) => { const b = E.wh; if (!b || E.dead || E.remove) { E.wh = null; return false; } b.t += dt; const u = b.t / b.T, a = b.a + w.way * b.t * 5.6, r = lerp(b.r, b.r1, sst(0, 0.5, u)); E.heldT = g.time + 0.2; E.grounded = false; E.pos.set(w.x + Math.cos(a) * r, w.y + E.half + lerp(b.h0, b.h, sst(0, 1, u)), w.z + Math.sin(a) * r); E.yaw += dt * 9 * w.way; if (u < 1) return true; E.wh = null; const q = rnd(360, 620); this.drop(E, 0.30, V3((-Math.sin(a) * w.way * 0.8 + Math.cos(a) * 0.6) * q, rnd(160, 340), (Math.cos(a) * w.way * 0.8 + Math.sin(a) * 0.6) * q)); E.whN = this.t + 8; return false; });
    }
    // whoever is on the way down
    if (this.fall.length) this.fall = this.fall.filter((q) => { const E = q.E; if (E.dead || E.remove) return false; q.t += dt; if (E.vel.y < -900) q.hard = true; if (E.grounded && q.t > 0.08) { this.land(E, q); return false; } return q.t < 6; });
  }
  // let go of in the air, k: what it costs it to come down (a share of its health); v: which way
  drop(E, k, v) { E.heldT = 0; E.wh = null; E.grounded = false; E.vel.copy(v); E.staggerT = 1.2; this.fall.push({ E, t: 0, k }); }
  land(E, q) { const R = this.R, p = E.pos.clone(); p.y -= E.half * 0.8; R.g.fx.dust(p, [0.62, 0.66, 0.42], 150); if ((this.thT || 0) < R.t) { this.thT = R.t + 0.07; R.loud('S_Thud2', p, 0.8, rnd(0.85, 1.15)); } if (q.k > 0) R.smash(E, q.k, UP); if (!E.dead) E.staggerT = 0.8; }

  // ---- everyone
  frame(dt) {
    const R = this.R, g = R.g, T = (this.t = R.clock()), P = g.player.pos, c = R.A.c; let n = 0; for (const w of this.L) {
      const live = R.whirling(w); w.k = clamp(w.k + (live ? dt * 0.8 : -dt * 0.7), 0, 1); this.at(w, T); const x = w.x - c[0], y = w.z - c[1], z = R.gh(x, y), rf = R.wing.t < 0 ? roof(x, y) : null; w.y += (z - w.y) * Math.min(1, dt * 5); const h = Math.min(1380, rf === null ? 1380 : rf - z - 300); w.h += (h - w.h) * Math.min(1, dt * 2); const D = Math.hypot(P.x - w.x, P.z - w.z), see = w.k > 0.01 && D < 12000; w.G.visible = w.K.visible = see; if (!see) continue;
      w.wet += ((this.pond && Math.hypot(x - this.pond[0], y - this.pond[1]) < this.pond[2] ? 1 : 0) - w.wet) * Math.min(1, dt * 1.6); w.G.position.set(w.x, w.y - 10, w.z); for (const m of w.m) { const U = m.material.uniforms; U.t.value = T; U.h.value = w.h * 1.16; U.k.value = ease(w.k); U.wet.value = w.wet; U.lag.value.set(w.vx * 0.5, w.vz * 0.5); }
      // its kite, and what else goes round in it
      { const a = T * 1.9 * w.way + w.i, h1 = w.h * (0.78 + 0.05 * Math.sin(T * 1.1 + w.i)), r = 250; w.K.position.set(w.x + Math.cos(a) * r, w.y + h1, w.z + Math.sin(a) * r); w.K.rotation.set(0.35 * Math.sin(T * 1.7), -a + (w.way > 0 ? 0 : Math.PI) + 0.4, 0.5 * w.way + 0.25 * Math.sin(T * 2.3 + w.i)); w.tail.rotation.set(0.5 * Math.sin(T * 3.1), 0, 0.9 * w.way + 0.4 * Math.sin(T * 2.7)); w.K.scale.setScalar(0.72 * Math.max(0.01, ease(w.k))); }
      if (D < 7000) for (const [j, q] of this.lv.entries()) { const v = (q.p + T * q.v + w.i * 0.37) % 1, a = q.a + T * q.w * w.way, r = (50 + 270 * v ** 1.1) * q.r, s = q.s * w.k * Math.min(1, v * 9) * Math.min(1, (1 - v) * 7); _p.set(w.x + Math.cos(a) * r, w.y + 12 + v * w.h, w.z + Math.sin(a) * r); _q.setFromEuler(_e.set(T * q.w + q.a, a, T * 3 + q.a)); _m.compose(_p, _q, _s.set(s, s, s)); this.lm.setMatrixAt(n, _m); this.lm.instanceColor && void j; n++; }
      // dust at its foot, or spray
      if (D < 5000 && Math.random() < dt * 16) { const a = rnd(0, TAU), r = rnd(40, 170), v = V3(-Math.sin(a) * w.way * 260 + w.vx, w.wet > 0.5 ? rnd(260, 620) : rnd(60, 190), Math.cos(a) * w.way * 260 + w.vz), s = rnd(60, 130); g.fx.add({ pos: V3(w.x + Math.cos(a) * r, w.y + 20, w.z + Math.sin(a) * r), vel: v, gravity: w.wet > 0.5 ? 900 : 0, drag: 1.4, life: rnd(0.5, 1), size0: s * 0.5, size1: s * 1.4, rot: rnd(0, 360), c0: w.wet > 0.5 ? [0.86, 0.95, 1, 0.8] : [0.80, 0.80, 0.58, 0.42], c1: [0.9, 0.95, 0.9, 0], fadeOut: 0.4, tex: 'FX_Puff' }); }
    }
    this.lm.count = n; this.lm.visible = n > 0; if (n) this.lm.instanceMatrix.needsUpdate = true;
    // the nearest is heard
    if ((this.sn = (this.sn || 0) - dt) <= 0) { const [w, d] = this.near(P); this.sn = 0.9; if (w && d < 3400) R.loud('S_Whirl', V3(w.x, w.y + clamp(P.y - w.y, 60, w.h), w.z), 1.15, w.wet > 0.5 ? 1.12 : 1); }
  }
}

// ================================================================ parasols of blue mould
const DOWN = 270, PCAP = 48;
export class Parasols {
  constructor(Ru) { this.R = Ru; this.L = new Map(); this.M = new THREE.InstancedMesh(geo(W.parasol()), Ru.mat(0.22), PCAP); this.M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.M.count = 0; this.M.frustumCulled = false; Ru.root.add(this.M); this.dead = []; }
  off() { for (const E of this.R.g.enemies) if (E.par) { E.par = null; E.heldT = 0; } this.M.dispose(); }
  held() { let n = 0; for (const E of this.R.g.enemies) if (E.par && !E.dead) n++; return n; }
  // the host: this one comes in at (x, y) of the level, as high as z, and wants to come down at (tx, ty)
  take(E, x, y, z, tx, ty) { const R = this.R, c = R.A.c, g0 = R.gh(tx, ty), T = Math.max(1, (z - g0) / DOWN); E.emerge = 0; E.par = { x: c[0] + x, z: c[1] + y, vx: clamp((tx - x) / T, -330, 330), vz: clamp((ty - y) / T, -330, 330), y: z, f: rnd(0, 6), hp: E.health, t: 0 }; E.pos.set(E.par.x, z + E.half, E.par.z); E.heldT = R.g.time + 0.3; E.grounded = false; }
  run(dt) {
    const R = this.R, g = R.g; for (const E of g.enemies) {
      const b = E.par; if (!b || E.remote) continue; if (E.dead) { E.par = null; continue; } b.t += dt; if (E.health < b.hp - 0.01) { this.pop(E); continue; }
      const sw = Math.sin(b.t * 1.5 + b.f); b.x += (b.vx + 70 * sw) * dt; b.z += (b.vz + 50 * Math.cos(b.t * 1.2 + b.f)) * dt; b.y -= DOWN * (0.92 + 0.16 * Math.cos(b.t * 3 + b.f)) * dt; const gy = R.T_.H(b.x, b.z); E.heldT = g.time + 0.2; E.grounded = false; if (b.y <= gy + 4) { E.par = null; E.heldT = 0; E.pos.set(b.x, gy + E.half + 2, b.z); E.vel.set(0, -60, 0); E.staggerT = 0.25; continue; } E.pos.set(b.x, b.y + E.half, b.z); E.yaw += dt * 0.5 * Math.cos(b.f);
    }
  }
  // the host: it is shot from over its head, and down it comes
  pop(E) { const b = E.par; if (!b) return; E.par = null; const h = b.y - this.R.T_.H(b.x, b.z); this.R.whirls.drop(E, clamp((h - 120) / 620, 0.12, 1.15), V3(b.vx, -60, b.vz)); }
  // is one of them in the way of a shot: gives the creature
  hit(from, dir, max) { let best = null, bt = max + 40; for (const [E, b] of this.L) { if (b.s !== this.n || E.dead) continue; const t = this.R.g.rayCyl(from, dir, bt, b.p.x, b.p.z, 128, b.p.y + 126, b.p.y + 262); if (t !== null && t < bt) { bt = t; best = E; } } return best; }
  frame(dt) {
    const R = this.R, g = R.g, T = g.time || 0; this.n = (this.n || 0) + 1; let n = 0; for (const E of g.enemies) {
      if (E.dead || n >= PCAP) continue; let b = this.L.get(E), on = !!E.par; if (E.remote) on = !!E.hung;
      if (!on) continue; if (!b) this.L.set(E, (b = { k: 0, p: V3(), f: rnd(0, 6) })); b.k = Math.min(1, b.k + dt * 5); b.s = this.n; b.p.set(E.pos.x, E.pos.y + E.half * 0.72, E.pos.z); const s = Math.max(0.85, E.radius / 40) * ease(b.k); _q.setFromEuler(_e.set(0.13 * Math.sin(T * 1.5 + b.f), b.f, 0.13 * Math.cos(T * 1.3 + b.f))); _m.compose(b.p, _q, _s.set(s, s, s)); this.M.setMatrixAt(n++, _m);
    }
    for (const [E, b] of this.L) if (b.s !== this.n) { this.L.delete(E); this.burst(b); } this.M.count = n; this.M.visible = n > 0; if (n) this.M.instanceMatrix.needsUpdate = true;
  }
  burst(b) { const R = this.R, fx = R.g.fx, at = b.p.clone().add(V3(0, 190, 0)); if ((this.sT || 0) < R.t) { this.sT = R.t + 0.04; R.loud('S_ParaPop', at, 0.9, rnd(0.86, 1.2)); } for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), q = rnd(30, 120); fx.add({ pos: at.clone().add(V3(Math.cos(a) * q, rnd(-30, 40), Math.sin(a) * q)), vel: V3(Math.cos(a) * rnd(60, 260), rnd(20, 220), Math.sin(a) * rnd(60, 260)), gravity: i % 3 ? 420 : 60, drag: 1.2, life: rnd(0.5, 1.2), size0: rnd(16, 40), size1: i % 3 ? 8 : 60, rot: rnd(0, 360), rotVel: rnd(-300, 300), c0: i % 3 ? [0.30, 0.52, 0.92, 1] : [0.62, 0.80, 1, 0.7], c1: [0.62, 0.80, 1, 0], fadeOut: 0.4, tex: i % 3 ? 'FX_Disc' : 'FX_Puff' }); } }
}
