// (NOTES 599) The conches of the Shell Theatre: horns as big as a cart. While there is light in one's mouth it can be shot; it draws breath and blows, and whatever stands on the gilt fan before it is thrown off its feet: along the
// terrace, against a wall, or over the edge into the water, and what goes into the water is gone. You too, without harm: it carries you. Each has a note of its own, and the one a ribbon leads to answers a moment later.
// The host says which one blows (cue co); what is seen and heard every machine does for itself, and each sees to its own player.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { stance } from './kin.js';
import { splash } from './kin_sea.js';
import * as P from './props_stage.js';
import { CONCHES, REACH, SPREAD, dirOf } from './ch7_stage.js';

const LOAD = 14, WIND = 0.30, FRONT = 4600, NEXT = 0.66, TONE = [1, 1.26, 1.5, 1.888], ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const VERT = 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }';
// the light that runs out over the fan: strokes of gold going out from the mouth behind one bright edge. u.x: how far out, u.y: from one side to the other
const FRAG = 'varying vec2 u; uniform float t; uniform float k; float h(float n) { return fract(sin(n * 91.7) * 4375.5); } void main() { float e = u.x - t, w = u.y * 17.0, i = floor(w), f = abs(fract(w) - 0.5) * 2.0, s = h(i), q = smoothstep(0.02, 0.0, e) * smoothstep(-0.42 - 0.25 * s, -0.02, e), l = (1.0 - smoothstep(0.25 + 0.5 * s, 1.0, f)) * (0.35 + 0.65 * s); float b = smoothstep(0.05, 0.0, abs(e + 0.02)); float side = smoothstep(0.0, 0.04, u.y) * smoothstep(1.0, 0.96, u.y); gl_FragColor = vec4(vec3(1.0, 0.80, 0.42) * (q * l * 0.75 + b * 0.8) * k * side * smoothstep(1.0, 0.92, u.x), 1.0); }';
export class Conches {
  // o: { on(i) → may it be shot now, land(x, y) → how far inside a place is where one walks, wet(x, y) → what lies beyond the edge there is water, sea: how high the water is, boss(E, dir) }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.q = []; this.fly = []; this.n = 0; this.L = CONCHES.map(([x, y, yaw, next, note], i) => {
      const G = Ru.group(x, y, 0, yaw), B = new THREE.Group(); G.add(B); Ru.piece(P.conch(i), B); const gl = Ru.piece(P.conchGlow(), B, 0, 0, 0, 0, 1, 1); gl.userData.noShadow = true; const d = dirOf(yaw), e = { i, x, y, yaw, d, next, note, G, B, gl, cd: 0, st: 0, bt: 0, lit: 1, f: -1, hit: new Set(), z: Ru.gh(x, y) };
      e.T = Ru.target({ x: x - d[0] * 100, y: y - d[1] * 100, z0: 20, r: 205, h: 340, hp: 0.5, conch: i, col: [1, 0.86, 0.5] }); e.T.pos.y = Ru.abs(0, 0, e.z + 190).y; e.m = Ru.abs(x + d[0] * 175, y + d[1] * 175, e.z + P.CONCH.z); e.dir = V3(d[0], 0, d[1]); e.a = Math.atan2(d[1], d[0]); return e;
    });
    this.fan = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG }); Ru.own.push(this.fan);
  }
  // the fan on the ground before one, lying on whatever is there
  sheet(e) {
    if (e.s) return e.s; const nr = 26, na = 14, pos = [], uv = [], idx = [], R = this.R; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = 300 + (REACH - 300) * i / nr, a = e.a + (j / na * 2 - 1) * SPREAD, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r, p = R.abs(x, y, Math.max(R.gh(x, y), this.o.sea) + 14); pos.push(p.x, p.y, p.z); uv.push(i / nr, j / na); if (i < nr && j < na) { const k = i * (na + 1) + j; idx.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, this.fan.clone()); m.visible = false; m.renderOrder = 4; m.userData.noShadow = true; R.root.add(m); R.own.push(g, m.material); return (e.s = m);
  }
  open(T) { const e = this.L[T.conch]; return !!e && e.cd <= 0 && !e.st && this.o.on(e.i); }
  get ready() { return this.L.filter((e) => e.cd <= 0 && !e.st && this.o.on(e.i)); }
  // the host: it has been shot, or another one has set it off
  fire(i) { const e = this.L[i]; if (!e || e.cd > 0 || e.st || !this.o.on(i)) return false; this.R.cue('co', i); if (e.next >= 0) this.q.push({ i: e.next, t: NEXT }); return true; }
  cued(kind, a) { if (kind !== 'co') return false; const e = this.L[a | 0]; if (e) { e.st = 1; e.bt = 0; e.f = -1; e.cd = LOAD; e.hit.clear(); this.n++; this.R.loud('S_ConchIn', e.m, 0.9, TONE[e.note]); } return true; }
  get bits() { return this.L.reduce((s, e, i) => s + (e.cd > 0 ? 1 << i : 0), 0); }
  sync(b) { this.L.forEach((e, i) => { const on = (b >> i) & 1; if (on && e.cd <= 0) e.cd = 5; if (!on && e.cd < LOAD - 3) e.cd = 0; }); }
  // where a place is, seen from its mouth: [how far, how far off its middle line]
  at(e, x, y) { const dx = x - e.x, dy = y - e.y; return [Math.hypot(dx, dy), wrap(Math.atan2(dy, dx) - e.a)]; }
  blow(e) {
    const R = this.R, g = R.g, m = e.m; e.st = 2; e.bt = 0; e.f = 0; R.loud('S_Conch', m, 1.7, TONE[e.note]); if (m.distanceToSquared(g.camera.position) > 7e7) return; g.shakeAt(m, 200); const s = this.sheet(e); s.visible = true;
    // wind: first a thick white puff at the mouth, then long soft streaks, and the note itself, many times over
    for (let i = 0; i < 26; i++) { const a = e.a + rnd(-0.9, 0.9) * SPREAD, v = rnd(1500, 3300), z = rnd(-0.03, 0.13); g.fx.add({ pos: m.clone().add(V3(rnd(-60, 60), rnd(-70, 60), rnd(-60, 60))), vel: V3(Math.cos(a) * v, v * z, Math.sin(a) * v), drag: 1.5, life: rnd(0.55, 1.05), size0: rnd(70, 120), size1: rnd(300, 520), rot: rnd(0, 360), c0: [1, 0.97, 0.90, 0.34], c1: [1, 0.95, 0.86, 0], fadeOut: 0.6, tex: 'FX_Smoke', mist: true }); }
    for (let i = 0; i < 15; i++) { const a = e.a + rnd(-0.85, 0.85) * SPREAD, v = rnd(700, 2100), z = rnd(44, 92); g.fx.add({ pos: m.clone().add(V3(rnd(-50, 50), rnd(-60, 60), rnd(-50, 50))), vel: V3(Math.cos(a) * v, rnd(60, 460), Math.sin(a) * v), drag: 0.9, gravity: -60, delay: rnd(0, 0.22), life: rnd(0.9, 1.7), size0: z * 0.5, size1: z, rot: rnd(-20, 20), rotVel: rnd(-50, 50), c0: [1, 0.82, 0.36, 1], c1: [1, 0.66, 0.24, 0], fadeOut: 0.4, tex: i % 3 ? 'FX_Note' : 'FX_Note2', kind: 'sprite', glow: 0.5 }); }
  }
  // ---- the host: this one is taken by it. d: how far off the mouth it stood
  take(E, e, d, off) {
    const R = this.R, g = R.g; if (E.isBoss) { if (this.o.boss) this.o.boss(E, e.dir); return; } const a = e.a + off * 0.8, ux = Math.cos(a), uy = Math.sin(a), big = E.ai === 'Brute' || E.radius > 84 || E.anchored;
    if (big || E.champion) { R.smash(E, 0.34, V3(ux, 0.2, uy)); if (!E.dead && !E.anchored) E.launch(V3(ux * 560, 330, uy * 560)); return; } if (E.ai === 'Flyer') { R.smash(E, 0.9, V3(ux, 0.3, uy)); if (!E.dead) E.launch(V3(ux * 900, 200, uy * 900)); return; }
    // as far as the wind takes it; or till there is a wall, or no more floor
    const [x0, y0] = R.loc(E.pos), L = clamp(2650 - d * 0.75, 1000, 2300) * rnd(0.85, 1.12); let l = L, end = 'floor'; for (let s = 80; s <= L; s += 60) if (this.o.land(x0 + ux * s, y0 + uy * s) < 36) { l = s; end = this.o.wet(x0 + ux * (s + 90), y0 + uy * (s + 90)) ? 'wet' : 'wall'; break; } if (end === 'wet') l += rnd(260, 620); if (end === 'wall') l = Math.max(20, l - 70);
    const x1 = x0 + ux * l, y1 = y0 + uy * l, b = R.abs(x1, y1, end === 'wet' ? this.o.sea - 30 : R.gh(x1, y1) + E.half + 4), T = 0.62 + l / 2300 + rnd(0, 0.12); E.heldT = g.time + T + 0.1; E.collides = false; E.windup = E.windT = 0; stance(E, 'toss'); this.fly.push({ E, a: E.pos.clone(), b, t: 0, T, h: 170 + l * 0.14 + rnd(0, 90), end, u: V3(ux, 0, uy), e });
  }
  flyTick(dt) {
    const R = this.R, g = R.g; if (!this.fly.length) return; this.fly = this.fly.filter((f) => {
      const E = f.E; if (E.dead || E.remove) return false; f.t += dt; const u = clamp(f.t / f.T, 0, 1); E.heldT = g.time + 0.2; E.vel.set(0, 0, 0); E.pos.lerpVectors(f.a, f.b, u); E.pos.y += 4 * u * (1 - u) * f.h; if (E.puppet) E.yaw = Math.atan2(f.u.x, f.u.z); if (u < 1) return true;
      E.collides = true; E.heldT = 0; stance(E, ''); if (f.end === 'land') { E.grounded = false; E.vel.set(f.u.x * 120, 0, f.u.z * 120); return false; } if (f.end === 'wet') { splash(g, E.pos.clone(), 1.5); R.cue('cs', [Math.round(E.pos.x - R.A.c[0]), Math.round(E.pos.z - R.A.c[1])]); R.smash(E, 9, V3(0, -1, 0)); if (E.dead) E.remove = true; return false; }
      R.smash(E, f.end === 'wall' ? 1.1 : 0.85, V3(f.u.x, 0.4, f.u.z)); g.fx.dust(E.pos.clone().setY(E.pos.y - E.half + 10), [0.74, 0.70, 0.66], 150); if (!E.dead) { E.grounded = false; E.vel.set(f.u.x * 260, 160, f.u.z * 260); E.staggerT = 1.1; } return false;
    });
  }
  sea(a) { const R = this.R, p = R.abs(+a[0] || 0, +a[1] || 0, this.o.sea + 6); if (!R.host) splash(R.g, p, 1.5); R.loud('S_SeaSplash', p, 0.7, rnd(0.95, 1.15)); }
  // your own gnome, when it gets to you: up and along with it
  carry(e) { const P = this.R.g.player; if (e.me || P.dead || P.downed) return; const [x, y] = this.R.loc(P.pos), [d, off] = this.at(e, x, y); if (d > e.f || d > REACH || Math.abs(off) > SPREAD || P.pos.y > e.m.y + 420) return; e.me = true; const a = e.a + off * 0.6, k = 1 - 0.35 * d / REACH; P.applyKnockback(V3(Math.cos(a) * 1050 * k, 430, Math.sin(a) * 1050 * k)); this.R.g.audio.play('S_WindRush', 0.6, 1); }
  frame(dt) {
    const R = this.R, g = R.g, c = g.camera.position; this.t += dt; if (R.host) { for (const q of this.q) q.t -= dt; const L = this.q.filter((q) => q.t <= 0); this.q = this.q.filter((q) => q.t > 0); for (const q of L) this.fire(q.i); } this.flyTick(dt);
    for (const e of this.L) {
      if (e.cd > 0) { e.cd -= dt; if (e.cd <= 0) { e.cd = 0; if (this.o.on(e.i)) R.loud('S_ConchReady', e.m, 0.55, TONE[e.note]); } } const on = e.cd <= 0 && this.o.on(e.i); e.lit += ((on ? 1 : e.st === 2 && e.bt < 0.5 ? 1.5 : 0) - e.lit) * Math.min(1, dt * (e.st ? 14 : 2.5));
      const u = e.gl.material.uniforms; if (u && u.uGlow) u.uGlow.value = 0.03 + e.lit * (0.62 + 0.16 * Math.sin(this.t * 2.1 + e.i)); e.gl.visible = e.lit > 0.02; if (e.lit > 0.1 && c.distanceToSquared(e.m) < 3e7) g.fx.halo(e.m, [1, 0.80, 0.42], 300 + 24 * Math.sin(this.t * 2.1 + e.i), 0.42 * Math.min(1, e.lit));
      let q = 0; if (e.st === 1) { e.bt += dt; const k = ease(e.bt / WIND); e.B.scale.set(1 + 0.09 * k, 1 + 0.07 * k, 1 - 0.10 * k); e.B.position.z = 26 * k; if (e.bt >= WIND) { this.blow(e); e.me = false; } continue; }
      if (e.st === 2) { e.bt += dt; const k = Math.exp(-e.bt * 3.4); q = k * Math.sin(e.bt * 46); e.B.scale.set(1 - 0.05 * k + 0.035 * q, 1 - 0.04 * k + 0.035 * q, 1 + 0.12 * k); e.B.position.z = 34 * k; e.f = Math.min(REACH, e.bt * FRONT); if (R.host && e.bt < 0.62) for (const E of g.enemies) { if (E.dead || E.remote || e.hit.has(E) || E.boat || E.burrowed) continue; const [x, y] = R.loc(E.pos), [d, off] = this.at(e, x, y); if (d > e.f || d > REACH || Math.abs(off) > SPREAD + 0.03 || Math.abs(E.pos.y - e.m.y) > 460) continue; e.hit.add(E); this.take(E, e, d, off); } if (e.bt < 0.6) this.carry(e); const s = e.s; if (s && s.visible) { s.material.uniforms.t.value = e.bt * FRONT / REACH * 0.92; s.material.uniforms.k.value = 1 - ease((e.bt - 0.35) / 0.4); if (e.bt > 0.8) s.visible = false; } if (e.bt > 1.6) { e.st = 0; e.B.scale.set(1, 1, 1); e.B.position.z = 0; } }
    }
  }
}
