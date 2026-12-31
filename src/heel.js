// (NOTES 594) The sea leans on the ship. The deck you stand on never moves (it is the level); when she heels over it is the sea, the far ships and the sky that tilt about her, and your own head with them a little.
//   a swell    comes in from one side, higher than the rail; it breaks over it, lifts that side, and everything loose rolls down to the other: casks along marked lanes, and you, slowly. The Captain whistles for it (boss_captain_ai.js CapPipe)
//   sinking    she goes down by the bow: the sea climbs, and tilts, till it runs up the deck
// Every machine works it out by itself from the moment it began: cue 'wave' [which side it comes from, a number the lanes are drawn from, where the Captain stands]
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { splash } from './kin_sea.js';
import * as F from './props_fleet.js';

const D2 = 57.29578, UP = V3(0, 1, 0), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HIT = 1.95, DEG = 10.5, LAST = 8.6; const RAIL = 2900, CK = 0.62, CR = 296 * CK, CL = 345 * CK, WHITE = [0.96, 0.95, 0.90], STAVES = [[0.55, 0.41, 0.28], [0.48, 0.36, 0.24], [0.60, 0.46, 0.32], [0.30, 0.29, 0.28]];
const LANE = { vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 u; uniform float t; uniform float a; uniform float head; uniform float len; void main() { float x = u.x * len, y = abs(u.y - 0.5) * 2.0; if (u.x < head) discard; float edge = smoothstep(0.90, 0.94, y), q = fract((x - t * 900.0) / 300.0 + y * 0.42), ch = smoothstep(0.02, 0.08, q) * (1.0 - smoothstep(0.34, 0.40, q)) * (1.0 - smoothstep(0.80, 0.86, y)); float m = max(edge, ch); float k = mix(0.34, mix(0.62, 0.9, edge), m) * a * smoothstep(1.0, 0.94, u.x); gl_FragColor = vec4(mix(vec3(0.86, 0.12, 0.06), vec3(1.0, 0.93, 0.80), m), k); }` };
const WASH = { vertexShader: 'varying vec2 u; varying vec2 w; void main() { u = uv; vec4 q = modelMatrix * vec4(position, 1.0); w = q.xz; gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader: `varying vec2 u; varying vec2 w; uniform float t; uniform float f; uniform float a; float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float vn(vec2 x) { vec2 i = floor(x), g = fract(x); g = g * g * (3.0 - 2.0 * g); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), g.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), g.x), g.y); }
  void main() { float n = vn(w / 260.0) * 0.6 + vn(w / 90.0 + t * 0.4) * 0.4, d = f - u.x + (n - 0.5) * 0.16; if (d < 0.0) discard; float body = smoothstep(0.70, 0.06, d), q = vn(w / 120.0 + vec2(t * 0.5, 0.0)) * 0.62 + vn(w / 44.0 - vec2(t * 0.35, t * 0.2)) * 0.38, lace = max(1.0 - smoothstep(0.010, 0.034, abs(q - 0.50)), 1.0 - smoothstep(0.006, 0.022, abs(q - 0.64))), lip = 1.0 - smoothstep(0.0, 0.05, d + (vn(w / 30.0) - 0.5) * 0.03); float k = max(lip * 0.95, max(lace * 0.9, 0.46) * body) * a; if (k < 0.02) discard; gl_FragColor = vec4(mix(vec3(0.13, 0.36, 0.38), vec3(0.99, 0.95, 0.88), max(lip, lace)), k); }` };
export class Heel {
  // o: { sea, far: [{ G, x, y }], x, y: what she leans about (local), y0, y1: how far along her the water comes over, stop(x, y) → a mast there breaks a cask, dmg() → how hard one hits, name }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = -1; this.s = 1; this.a = 0; this.b = 0; this.up = 0; this.sk = -1; this.q = new THREE.Quaternion(); this.n = V3(0, 1, 0); this.roll = 0; this.c = Ru.w(o.x, o.y); const root = Ru.root, L = 5300;
    this.casks = Array.from({ length: 6 }, (_, i) => { const Q = new THREE.Group(), S = new THREE.Group(); Q.add(S); const m = Ru.piece(F.cask(i, 1), S, 0, 0, -CR, 0, CK); void m; Q.rotation.y = Math.PI / 2; Q.visible = false; root.add(Q); const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const mat = new THREE.ShaderMaterial({ ...LANE, uniforms: { t: { value: 0 }, a: { value: 0 }, head: { value: 0 }, len: { value: L } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), l = new THREE.Mesh(g, mat); l.userData.noShadow = true; l.renderOrder = 3; l.visible = false; root.add(l); Ru.own.push(g, mat); return { Q, S, l, i, y: 0, t0: 0, on: false, st: 0, hit: false, x: 0 }; });
    { const w = RAIL * 2 - 160, h = o.y1 - o.y0, g = new THREE.PlaneGeometry(1, 1, 1, 1); g.rotateX(-Math.PI / 2); const m = (this.wash = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...WASH, uniforms: { t: { value: 0 }, f: { value: 0 }, a: { value: 0 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))); m.scale.set(w, 1, h); m.position.copy(Ru.abs(0, (o.y0 + o.y1) / 2, 7)); m.visible = false; m.userData.noShadow = true; m.renderOrder = 2; root.add(m); Ru.own.push(g, m.material); }
  }
  get on() { return this.t >= 0; }
  leaning() { return this.t >= 0 && this.t < 6.2; }
  // s: the side it comes from (1: +x); seed; y: where the Captain stands: no cask is sent at him
  start(s, seed, y) {
    if (this.t >= 0) return; const R = this.R, o = this.o; this.t = 0; this.s = s < 0 ? -1 : 1; this.did = 0; const L = []; for (let q = o.y0 + 330; q < o.y1 - 330; q += 610) L.push(q + 150 * (wv(seed + q) - 0.5)); let F_ = L.filter((q) => Math.abs(q - y) > 430); while (F_.length > 6) F_.splice(Math.floor(wv(seed * 3 + F_.length) * F_.length), 1); const ord = F_.map((q, i) => [q, wv(seed * 7 + i * 3)]).sort((a, b) => a[1] - b[1]);
    this.casks.forEach((C) => { C.on = false; }); ord.forEach(([q], i) => { const C = this.casks[i]; C.on = true; C.st = 0; C.y = q; C.t0 = HIT + 0.10 + i * 0.26; C.hit = false; C.end = this.stop(q); }); R.loud('S_SwellCome', R.w(this.s * 2600, o.y, 300), 1.7, 1);
  }
  // how far a cask gets along its lane before something breaks it
  stop(y) { let e = RAIL - 250; for (const [mx, my, r] of this.o.masts()) if (Math.abs(my - y) < CL + r) { const d = -mx * this.s - CR - r; if (d > -2000) e = Math.min(e, d); } return e; }
  // she goes down; t: how long ago that began
  sink(t = 0) { if (this.sk < 0) this.sk = t; }
  off() { const g = this.R.g; if (g.env && g.env.sky) g.env.sky.quaternion.identity(); g.player.leanR = 0; }
  angle(t) { return t < HIT - 0.25 ? -1.6 * ease(t / (HIT - 0.25)) : t < 2.75 ? lerp(-1.6, DEG, ease((t - HIT + 0.25) / 1.05)) : t < 4.9 ? DEG - 1.5 * ease((t - 2.75) / 2.15) : t < 6.7 ? lerp(DEG - 1.5, -3.2, ease((t - 4.9) / 1.8)) : lerp(-3.2, 0, ease((t - 6.7) / 1.7)); }
  frame(dt) {
    const R = this.R, g = R.g, o = this.o, u = o.sea.u; let a = 0, b = 0, up = 0;
    if (this.t >= 0) { const t0 = this.t, t = (this.t += dt); a = this.angle(t); this.ridge(t); this.water(t0, t, dt); this.roll_(t, dt); if (t > LAST && this.casks.every((C) => !C.on)) { this.t = -1; u.bump.value.w = 0; this.wash.visible = false; } } else u.bump.value.w = 0;
    if (this.sk >= 0) { this.sk += dt; const k = this.sk; b = 9.5 * ease((k - 0.2) / 4.6); up = 660 * ease((k - 0.4) / 5.6) + 30 * Math.min(12, Math.max(0, k - 5.5)); a += 2.4 * Math.sin(k * 0.9) * ease(k / 2) * (1 - ease((k - 6) / 4)); }
    if (!a && !b && !up && !this.was) return; this.was = !!(a || b || up); this.a = a; this.b = b; this.up = up;
    // the side the swell came from is up: the sea stands lower there. By the bow: it stands higher where y is small
    const gx = -this.s * Math.tan(a / D2), gz = -Math.tan(b / D2); u.lean.value.set(this.c.x, this.c.z, gx, gz); u.y0.value = R.abs(0, 0, o.sz).y + up; this.n.set(-gx, 1, -gz).normalize(); this.q.setFromUnitVectors(UP, this.n); if (g.env && g.env.sky) g.env.sky.quaternion.copy(this.q);
    for (const H of o.far) { H.G.position.y += up + (H.G.position.x - this.c.x) * gx + (H.G.position.z - this.c.z) * gz; H.G.quaternion.premultiply(this.q); }
    // your own head stays a little more upright than the deck
    const P = g.player, yw = P.yaw || 0; P.leanR = -0.45 * D2 * Math.asin(clamp(this.n.x * Math.cos(yw) - this.n.z * Math.sin(yw), -1, 1)); const k = clamp(a / DEG, 0, 1); if (k > 0.1 && P.grounded && !P.dead && !P.downed && !g.carry) { const v = 250 * k * dt * -this.s, d = V3(Math.sign(v), 0, 0); if (o.deck(P.pos) && !g.phys.raycast(P.pos, d, 80)) P.pos.x += v; }
  }
  ridge(t) { const u = this.o.sea.u, s = this.s, D = t < HIT ? lerp(12500, 4000, (t / HIT) ** 0.85) : 4000 - (t - HIT) * 4300, H = t < HIT ? 2500 * ease(t / 0.9) : D > 2900 ? lerp(700, 2500, ease((D - 3000) / 1000)) : D > -3400 ? 560 : 900 * ease((D + 11000) / 5000); u.bump.value.set(s, 0, D, D > -11000 ? H : 0); u.bumpC.value.set(this.c.x, this.c.z); u.bumpW.value = 900; }
  // it comes over the rail
  water(t0, t, dt) {
    const R = this.R, g = R.g, o = this.o, s = this.s, past = (x) => t0 < x && t >= x, W = this.wash, len = o.y1 - o.y0; if (past(HIT - 0.12)) { R.loud('S_SwellBreak', R.w(s * 2700, o.y, 500), 2.0, 1); R.loud('S_ShipGroan', R.w(0, o.y, 100), 1.4, 1); g.shakeAt(g.player.pos, 260); }
    if (t > HIT - 0.15 && t < HIT + 0.42) { this.sp = (this.sp || 0) + dt; while (this.sp > 0.011) { this.sp -= 0.011; const y = o.y0 + Math.random() * len, p = R.abs(s * rnd(2880, 3150), y, rnd(520, 1150)); g.fx.add({ pos: p, vel: V3(-s * rnd(500, 1500), rnd(100, 900), rnd(-160, 160)), gravity: 1700, drag: 0.5, life: rnd(0.8, 1.3), size0: rnd(150, 300), size1: rnd(380, 620), c0: [...WHITE, 0.85], c1: [...WHITE, 0], fadeOut: 0.5, tex: 'FX_Puff', mist: true }); g.fx.add({ pos: p.clone(), vel: V3(-s * rnd(700, 2100), rnd(200, 1100), rnd(-260, 260)), gravity: 1900, life: rnd(0.9, 1.4), size0: rnd(28, 60), size1: 16, c0: [...WHITE, 1], c1: [0.8, 0.9, 0.9, 0], tex: 'FX_Drop' }); } }
    if (past(HIT + 0.05)) for (let i = 0; i < 6; i++) splash(g, R.w(s * rnd(2100, 2700), o.y0 + (i + 0.5) * len / 6, 10), 2.2); W.visible = t > HIT + 0.05 && t < HIT + 3.4; if (W.visible) { const k = t - HIT - 0.05; W.rotation.y = s > 0 ? Math.PI : 0; const m = W.material.uniforms; m.t.value = R.t; m.f.value = 1.12 * (1 - (1 - clamp(k / 2.3, 0, 1)) ** 1.7); m.a.value = 1 - ease((k - 1.4) / 1.9); }
  }
  // the casks: over the rail with the water, and down the deck
  roll_(t, dt) {
    const R = this.R, g = R.g, s = this.s, P = g.player; for (const C of this.casks) { if (!C.on) { C.Q.visible = C.l.visible = false; continue; } const k = t - C.t0, x0 = 2120, far = x0 + C.end, U = C.l.material.uniforms; const y = C.y;
      // its lane, from the moment the swell is seen
      { const on = ease((t - 0.7) / 0.4), z0 = R.abs(s * (x0 - far / 2), y, 0); C.l.visible = on > 0; C.l.position.set(z0.x, R.gh(0, y) + 9, z0.z); C.l.scale.set(far + 380, 1, CL * 2); C.l.rotation.y = s > 0 ? Math.PI : 0; U.t.value = R.t; U.a.value = on; U.len.value = far + 380; U.head.value = k > 0.62 ? clamp((x0 - C.x + 190) / (far + 380), 0, 1) : 0; }
      if (k < 0) { C.Q.visible = false; continue; } C.Q.visible = true; let h = CR; const px = C.x;
      if (k < 0.62) { const u = k / 0.62; C.x = lerp(3700, x0, u); h = lerp(-140, CR, u) + 1050 * 4 * u * (1 - u); } else { const q = k - 0.62; if (C.st === 0) { C.st = 1; const p = R.w(s * C.x, y, 20); R.loud('S_LogBump', p, 1.1, 1.1); g.fx.dust(p, [0.6, 0.53, 0.42], 220); splash(g, p, 1.2); } C.x = x0 - (1250 * q + 175 * q * q); h = CR + 46 * Math.abs(Math.sin(q * 7.5)) * Math.exp(-q * 1.8); }
      C.sp = (C.sp || 0) + (px - C.x) / CR; C.Q.position.copy(R.abs(s * C.x, y, R.gh(0, y) + h)); C.S.rotation.x = -s * C.sp; if (C.st === 1 && (C.rt = (C.rt || 0) - dt) <= 0) { C.rt = 0.34; R.loud('S_CaskRoll', C.Q.position, 0.8, rnd(0.92, 1.1)); if (Math.random() < 0.7) g.fx.dust(R.w(s * C.x, y, 14), [0.6, 0.53, 0.42], 110); }
      if (C.st === 1 && !C.hit && !P.dead && !P.downed) { const [qx, qy] = R.loc(P.pos), f = P.pos.y - 90; if (Math.abs(qy - y) < CL + 34 && Math.abs(qx - s * C.x) < CR + 40 && f < CR * 2 + 20) { C.hit = true; const D = this.o.dmg(); if (D) { P.receiveDamage(D.dmg, { pos: C.Q.position.clone(), label: D.name, isHaz: true }, false, 0, 0, false, D.name); P.applyKnockback(V3(-s * 1250, 520, (qy > y ? 1 : -1) * 380)); } } }
      if (C.x < x0 - far) this.burst(C);
    }
  }
  burst(C) { const R = this.R, p = C.Q.position.clone(); C.on = false; C.Q.visible = C.l.visible = false; R.loud('S_CaskBreak', p, 1.2, rnd(0.92, 1.1)); for (const e of [-1, 0, 1]) R.chips(p.clone().add(V3(0, 0, e * CL * 0.7)), 7, STAVES, 760, 40); R.g.fx.dust(p, [0.62, 0.55, 0.44], 260); splash(R.g, p.clone().setY(R.abs(0, 0, 10).y), 1.0); }
}
