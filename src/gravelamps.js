// (NOTES 605) Grave lamps: an iron skull on a crook with a green flame in it. Shoot one, and its light falls on the ground round it, 620 across every way, for twelve seconds; then it is out for sixteen. Whoever dies in that light
// gets up again on your side (raised.js). The host says which one is lit and whom it raises; what is seen and heard every machine does for itself.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { Raised } from './raised.js';
import * as P from './props_hollow.js';

export const REACH = 620, BURN = 12, DARK = 16;
const DG = 57.2958, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, GREEN = [0.36, 1, 0.58];
const VERT = 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }';
// the light on the ground: brightest at its edge, which wavers, and thin mist going round in it. u.x: how far out of the middle, u.y: round
const FRAG = `varying vec2 u; uniform float t; uniform float k; uniform float g;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() { float a = u.y * 6.28318, r = u.x; vec2 p = vec2(cos(a), sin(a)) * r; float w = 0.045 * (n(vec2(a * 3.0 + 7.0, t * 0.7)) - 0.5) + 0.025 * sin(a * 9.0 + t * 1.3), e = 0.955 + w; e *= g; float inn = smoothstep(e, e - 0.04, r), rim = smoothstep(e - 0.13, e - 0.015, r) * inn; float m = n(p * 5.0 + vec2(t * 0.35, -t * 0.22)) * 0.6 + n(p * 11.0 - vec2(t * 0.3, t * 0.5)) * 0.4, s = smoothstep(0.42, 0.78, m); float l = 0.15 + 0.14 * s + 0.42 * rim * (0.75 + 0.25 * sin(a * 23.0 - t * 2.0)) + 0.16 * smoothstep(0.35, 0.0, r); gl_FragColor = vec4(vec3(0.22, 1.0, 0.50) * l * inn * k, 1.0); }`;
export class GraveLamps {
  // o: { lamps: [[x, y, turn]], on(i) → may this one be shot now }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.used = 0; this.up = new Raised(Ru); this.L = o.lamps.map(([x, y, a], i) => {
      const G = Ru.group(x, y, -7, a), F = new THREE.Group(); F.position.set(P.SLAMP[0], P.SLAMP[2], P.SLAMP[1]); G.add(F); const big = Ru.piece(P.soulFlame(1), F, 0, 0, 0, 0, 1, 1), eye = Ru.piece(P.soulFlame(2), F, 0, 0, 0, 0, 1, 1), low = Ru.piece(P.soulFlame(0), F, 0, 0, 0, 0, 1, 0.5); big.userData.noShadow = eye.userData.noShadow = low.userData.noShadow = true; const c = Math.cos(a / DG), s = Math.sin(a / DG), fx = x + P.SLAMP[0] * c, fy = y + P.SLAMP[0] * s, z = Ru.gh(x, y), e = { i, x, y, z, big, eye, low, st: 0, e: 0, by: null, f: 1, p: Ru.abs(fx, fy, z + P.SLAMP[2] + 7), c: Ru.abs(x, y, z) };
      e.T = Ru.target({ x: fx, y: fy, z0: 0, r: 62, h: 190, hp: 0.5, lamp: i, col: GREEN }); e.T.pos.copy(e.p); return e;
    });
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { t: { value: 0 }, k: { value: 0 }, g: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG }); Ru.own.push(this.mat);
  }
  off() { this.up.off(); }
  // the light lies on whatever the ground does there
  sheet(e) {
    if (e.s) return e.s; const nr = 12, na = 48, pos = [], uv = [], idx = [], R = this.R; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = REACH * 1.04 * i / nr, a = j / na * Math.PI * 2, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r, p = R.abs(x, y, R.gh(x, y) + 9); pos.push(p.x, p.y, p.z); uv.push(1.04 * i / nr, j / na); if (i < nr && j < na) { const k = i * (na + 1) + j; idx.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, this.mat.clone()); m.visible = false; m.renderOrder = 4; m.userData.noShadow = true; R.root.add(m); R.own.push(g, m.material); return (e.s = m);
  }
  ready(T) { const e = this.L[T.lamp]; return !!e && e.st === 0 && this.o.on(e.i); }
  get free() { return this.L.filter((e) => e.st === 0 && this.o.on(e.i)); }
  get burning() { return this.L.filter((e) => e.st === 1); }
  // the host: it has been shot
  light(i, by = null) { const e = this.L[i]; if (!e || e.st !== 0 || !this.o.on(i)) return; e.by = by; this.R.cue('gl', i); }
  cued(kind, a) { if (kind === 'gl') { const e = this.L[a | 0]; if (e) this.burn(e, true); return true; } return this.up.cued(kind, a); }
  burn(e, live) { e.st = 1; e.e = live ? 0 : 1; this.used++; if (!live) return; const g = this.R.g; this.R.loud('S_SoulLit', e.p, 1.5, 1); g.fx.flash(e.p, GREEN, 420, 0.2, true); for (let i = 0; i < 26; i++) { const a = rnd(0, 6.283), v = rnd(300, 900); g.fx.add({ pos: V3(e.c.x + Math.cos(a) * 60, e.c.y + 22, e.c.z + Math.sin(a) * 60), vel: V3(Math.cos(a) * v, rnd(20, 90), Math.sin(a) * v), drag: 1.5, life: rnd(0.5, 0.9), size0: rnd(60, 100), size1: 20, rot: rnd(-20, 20), c0: [0.36, 1, 0.52, 1], c1: [0.14, 0.7, 0.38, 0], fadeOut: 0.5, tex: 'FX_FlameUp', glow: 1 }); } }
  lit(x, y) { for (const e of this.L) if (e.st === 1 && e.e < BURN && Math.hypot(e.x - x, e.y - y) < REACH) return e; return null; }
  // the host: somebody has died. In the light?
  died(E) { if (E.isBoss || E.raidHeart || E.ghost || E.ai === 'Flyer') return; const [x, y] = this.R.loc(E.pos), e = this.lit(x, y); if (e) this.up.rise(E, e.by); }
  // for whoever comes in late: which are burning, which are out, and for how long
  get bits() { return this.L.map((e) => (e.st ? Math.round(e.e * 10) + (e.st === 2 ? 1000 : 1) : 0)); }
  sync(a) { if (!Array.isArray(a)) return; a.forEach((v, i) => { const e = this.L[i]; if (!e) return; const st = v ? (v >= 1000 ? 2 : 1) : 0, t = v ? (v % 1000) / 10 : 0; if (st === e.st) { if (Math.abs(t - e.e) > 1.2) e.e = t; return; } if (st === 1 && e.st === 0) this.burn(e, false); else if (e.e > 1) { e.st = st; } e.e = t; }); }
  frame(dt) {
    this.t += dt; const R = this.R, g = R.g, cam = g.camera.position, T = this.t;
    for (const e of this.L) {
      if (e.st) { e.e += dt; if (e.st === 1 && e.e > BURN) { e.st = 2; e.e = 0; R.loud('S_SoulOut', e.p, 1, 1); } else if (e.st === 2 && e.e > DARK) { e.st = 0; e.e = 0; if (this.o.on(e.i)) R.loud('S_SoulBack', e.p, 0.9, 1); } }
      const on = this.o.on(e.i), want = e.st === 2 ? 0 : e.st === 1 ? 1.5 : on ? 1 : 0.55; e.f += (want - e.f) * Math.min(1, dt * 5); const far = cam.distanceToSquared(e.p); if (far > 6.4e7) { e.big.visible = e.eye.visible = e.low.visible = false; if (e.s) e.s.visible = false; continue; }
      const q = 1 + 0.05 * Math.sin(T * 7 + e.i) + 0.04 * Math.sin(T * 11.3 + e.i * 2); e.big.visible = e.f > 0.06; e.eye.visible = e.st !== 2 && (on || e.st === 1); e.low.visible = !e.eye.visible; e.big.scale.set(e.f * (0.9 + 0.1 * q), e.f * q * (e.st === 1 ? 1.15 : 1), e.f * (0.9 + 0.1 * q)); e.big.rotation.y = 0.14 * Math.sin(T * 1.3 + e.i); if (e.big.visible) g.fx.halo(e.p, GREEN, (e.st === 1 ? 760 : on ? 360 : 200) * e.f, e.st === 1 ? 0.5 : 0.34, 0.16);
      if (on && e.st !== 2 && Math.random() < dt * (e.st === 1 ? 26 : 13)) g.fx.add({ pos: e.p.clone().add(V3(rnd(-14, 14), rnd(6, 26), rnd(-14, 14))), vel: V3(rnd(-16, 16), rnd(90, 190) * (e.st === 1 ? 1.5 : 1), rnd(-16, 16)), life: rnd(0.3, 0.55), size0: rnd(46, 66) * (e.st === 1 ? 1.35 : 1), size1: 10, rot: rnd(-18, 18), c0: [0.30, 1, 0.50, 1], c1: [0.10, 0.6, 0.3, 0], fadeOut: 0.4, tex: 'FX_FlameUp', glow: 1 });
      if (e.st === 0 && on && Math.random() < dt * 5) g.fx.add({ pos: e.p.clone().add(V3(rnd(-26, 26), rnd(-10, 40), rnd(-26, 26))), vel: V3(rnd(-14, 14), rnd(50, 130), rnd(-14, 14)), drag: 0.4, life: rnd(0.8, 1.5), size0: rnd(8, 15), size1: 3, c0: [0.24, 0.92, 0.44, 1], c1: [0.12, 0.7, 0.34, 0], tex: 'FX_Disc', glow: 0.45 });
      if (e.st === 1) { const s = this.sheet(e), u = s.material.uniforms, left = BURN - e.e; s.visible = true; u.t.value = T; u.g.value = 1 - (1 - ease(e.e / 0.45)) ** 2; u.k.value = Math.min(1, left / 0.5) * (left < 2.6 ? 0.68 + 0.32 * Math.cos(T * 7) : 1); for (let i = Math.random() < dt * 24 ? 1 : 0; i > 0; i--) { const a = rnd(0, 6.283), r = REACH * 0.94 * Math.sqrt(Math.random()), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r, p = R.abs(x, y, R.gh(x, y) + 10); g.fx.add({ pos: p, vel: V3(rnd(-14, 14), rnd(60, 150), rnd(-14, 14)), drag: 0.3, life: rnd(0.9, 1.7), size0: rnd(8, 15), size1: 3, c0: [0.24, 0.92, 0.44, 0.95], c1: [0.12, 0.7, 0.34, 0], tex: 'FX_Disc', glow: 0.45 }); } } else if (e.s) e.s.visible = false;
    }
    this.up.frame(dt);
  }
  draw(b) { this.up.draw(b); }
}
