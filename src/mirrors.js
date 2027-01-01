// (NOTES 609) The mirrors of the manor (rules_mirror.js). Each has a picture of what you would see out of it if you were on the other side, taken once, behind the loading screen; what you see in it goes by where you stand, as in a
// real one: the way your eye's look is thrown back from the glass says which part of the picture it is. People who wait for you over there go by in it. A mirror that can be shot has light in it; for some seconds after everybody has
// crossed they are all misted over.
import * as THREE from 'three';
import { G as U } from './render.js';
import { Lights } from './lights.js';
import { head } from './props_manor.js';
import { MIR } from './props_garden8.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FOV = 112, REACH = 1700, NF = 6;
export const COOL = 8;
const vert = `attribute float ed; varying vec3 vP; varying float vE; void main() { vP = position; vE = ed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const frag = `uniform sampler2D tex; uniform vec3 C; uniform vec4 P; uniform float T, M, O, K, B; uniform vec3 Y; uniform vec4 F[${NF}]; varying vec3 vP; varying float vE;
  float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
  float blob(vec2 p, vec2 r) { return 1.0 - smoothstep(0.82, 1.06, length(p / r)); }
  // somebody in a wide skirt and a high wig; and somebody with nothing on his bones
  float lady(vec2 p, float w) { p.x -= w * 0.10 * p.y; float y = p.y, hw = y < 102.0 ? mix(60.0, 15.0, pow(clamp(y / 102.0, 0.0, 1.0), 0.62)) : mix(15.0, 21.0, (y - 102.0) / 36.0), a = (1.0 - smoothstep(hw - 5.0, hw + 3.0, abs(p.x))) * smoothstep(-2.0, 6.0, y) * (1.0 - smoothstep(134.0, 142.0, y)); return max(a, max(blob(p - vec2(0.0, 155.0), vec2(12.0, 15.0)), blob(p - vec2(1.0, 180.0), vec2(16.0, 21.0)))); }
  float bones(vec2 p, float w) { p.x -= w * 0.06 * p.y; float y = p.y, legs = (1.0 - smoothstep(3.0, 6.0, abs(abs(p.x) - 4.0 - 9.0 * (1.0 - y / 76.0)))) * step(y, 78.0) * smoothstep(-2.0, 4.0, y), ribs = blob(p - vec2(0.0, 112.0), vec2(19.0, 27.0)) * (0.55 + 0.45 * step(0.0, sin(y * 0.62))), arms = (1.0 - smoothstep(2.5, 5.0, abs(abs(p.x) - 22.0 - 0.14 * (130.0 - y)))) * step(70.0, y) * step(y, 132.0); return max(max(legs, blob(p - vec2(0.0, 80.0), vec2(14.0, 8.0))), max(max(ribs, arms), blob(p - vec2(0.0, 155.0), vec2(13.0, 15.0)))); }
  void main() {
    vec3 d = normalize(vP - C), r = vec3(d.xy, -abs(d.z)), q = vec3(vP.x, vP.y - P.x, 0.0); float b = dot(q, r), t = -b + sqrt(max(b * b - dot(q, q) + P.y * P.y, 0.0)); vec3 w = q + r * t; float n = vn(vP.xy * 0.011 + 3.0);
    vec2 uv = w.xy / max(1.0, -w.z) / P.z * 0.5 + 0.5; uv += (vec2(vn(vP.xy * 0.02), vn(vP.yx * 0.02 + 7.0)) - 0.5) * 0.006; float off = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0;
    vec3 mist = mix(vec3(0.30, 0.38, 0.44), vec3(0.52, 0.60, 0.66), vn(vP.xy * 0.006 + vec2(T * 0.05, -T * 0.07)) * 0.6 + n * 0.4), c = mix(texture2D(tex, clamp(uv, 0.004, 0.996)).rgb, mist * 0.7, max(smoothstep(0.84, 1.0, off), 1.0 - P.w)); c *= vec3(0.94, 1.0, 1.03);
    for (int i = 0; i < ${NF}; i++) { if (F[i].w <= 0.01) continue; vec3 h = vP + d * (F[i].y / max(0.12, abs(d.z))); vec2 f = vec2(h.x - F[i].x, h.y); float a = (K < 0.5 ? lady(f, F[i].z) : bones(f, F[i].z)) * F[i].w * clamp(1.15 - F[i].y / 900.0, 0.25, 1.0); c = mix(c, K < 0.5 ? vec3(0.66, 0.94, 1.0) : vec3(0.80, 0.84, 0.66), a * (K < 0.5 ? 0.62 : 0.74)); }
    float sh = smoothstep(0.42, 0.5, abs(fract((vP.x + vP.y * 0.7) / 430.0 + d.x * 0.55 - d.y * 0.25) - 0.5)); c += vec3(0.05, 0.07, 0.08) * sh; c += (1.0 - vE) * vec3(0.16, 0.20, 0.22);
    float gl = O * (0.5 + 0.5 * sin(T * 2.1)); c += vec3(0.20, 0.42, 0.50) * O * (0.03 + 0.55 * (1.0 - vE) + 0.05 * gl); c += vec3(0.34, 0.66, 0.78) * O * B * 0.5;
    // cracks round the place that has been hit: spokes, and threads between them
    if (Y.z > 0.01) { vec2 k = vP.xy - Y.xy; float R = length(k), a = atan(k.y, k.x) * 1.4324 + 0.44 * (vn(vec2(R * 0.026 + 2.0, Y.x * 0.1)) - 0.5) + 4.5, w = abs(fract(a) - 0.5) * R * 0.698, s = 1.0 - smoothstep(0.7, 2.0, w), g = R / 44.0 + 0.9 * h2(vec2(floor(a), 3.0)), r = (1.0 - smoothstep(0.6, 1.8, abs(fract(g) - 0.5) * 44.0)) * step(0.35, h2(vec2(floor(a), floor(g)))); c = mix(c, vec3(0.86, 0.96, 1.0), clamp(max(s, 0.8 * r) * (1.0 - smoothstep(Y.z * 190.0, Y.z * 260.0, R)) + 0.5 * (1.0 - smoothstep(3.0, 12.0, R)), 0.0, 1.0) * 0.85); }
    float m = clamp(M * 1.9 - 0.45 + 0.5 * n + 0.45 * length(vec2(vP.x, (vP.y - P.x) * 0.6)) / P.x - 0.35, 0.0, 1.0) * step(0.001, M); c = mix(c, mist, m * 0.96); gl_FragColor = vec4(c, 1.0); }`;
const geo = (Q) => {
  const O = head(Q.w, Q.h, 14, Q.w * 0.36), cy = Q.h * 0.5, n = O.length, pos = [], ed = [], idx = []; for (const [x, z] of O) { pos.push(x, Q.z + z, 0); ed.push(0); } for (const [x, z] of O) { const l = Math.hypot(x, z - cy) || 1, k = (l - 22) / l; pos.push(x * k, Q.z + cy + (z - cy) * k, 0); ed.push(1); } pos.push(0, Q.z + cy, 0); ed.push(1);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(i, j, n + j, i, n + j, n + i, n + i, n + j, 2 * n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('ed', new THREE.Float32BufferAttribute(ed, 1)); g.setIndex(idx); g.computeBoundingSphere(); return g;
};
export class Mirrors {
  // L: [{ x, y, a (its turn), z (its foot), big, part }]; o: { show(side, i): what the level has to do so that that side is there for a picture, done(): and back again, waits(): how many wait on the other side, on(i): may it be shot }
  constructor(Ru, L, o) {
    this.R = Ru; this.o = o; this.t = 0; this.cool = 0; this.want = []; this.size = Ru.g.renderer && /SwiftShader|llvmpipe/i.test(gpu(Ru.g.renderer)) ? 224 : (Ru.g.perfLv || 0) >= 3 ? 512 : 768; this.cam = new THREE.PerspectiveCamera(FOV, 1, 12, 60000); const gs = [geo(MIR), geo(MIR.big)]; this.gs = gs;
    this.L = L.map((q, i) => {
      const Q = q.big ? MIR.big : MIR, G = new THREE.Group(), c = Math.cos(q.a / 57.2958), s = Math.sin(q.a / 57.2958); G.position.copy(Ru.abs(q.x, q.y, q.z)); G.rotation.y = -q.a / 57.2958; Ru.root.add(G);
      const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide, uniforms: { tex: { value: null }, C: { value: V3(0, 200, -800) }, P: { value: new THREE.Vector4(Q.z + Q.h / 2, REACH, Math.tan(FOV / 2 / 57.2958), 0) }, T: { value: 0 }, M: { value: 0 }, O: { value: 0 }, K: { value: 0 }, B: { value: 0 }, Y: { value: V3() }, F: { value: Array.from({ length: NF }, () => new THREE.Vector4()) } } });
      const g = new THREE.Mesh(gs[q.big ? 1 : 0], m); g.position.z = -2; g.userData.noShadow = true; G.add(g); const mid = Ru.abs(q.x + s * 10, q.y - c * 10, q.z + Q.z + Q.h / 2);
      return { ...q, i, Q, G, g, m, rt: [null, null], mid, n: V3(s, 0, -c), o: 0, w: Array.from({ length: NF }, (_, k) => ({ a: k * 2.4 + i, v: (k % 2 ? 1 : -1) * (70 + 24 * (k % 3)), x: ((k * 0.37 + i * 0.21) % 1 - 0.5) * 900, z: 170 + 120 * ((k * 5 + i) % 5), k: 0 })) };
    });
    Ru.off.push(() => this.dispose());
  }
  dispose() { for (const q of this.L) { q.m.dispose(); for (const r of q.rt) if (r) r.dispose(); q.rt = [null, null]; } for (const g of this.gs) g.dispose(); }
  // every picture that is still to be taken, one piece of work each: for the loading screen
  jobs() { const J = []; for (const q of this.L) for (const s of [1, 0]) if (!q.rt[s]) J.push(() => this.take(q, s)); J.push(() => this.o.done()); return J; }
  // what one sees out of mirror q on side s
  take(q, s) {
    const g = this.R.g, R = g.renderer; if (!R || q.rt[s]) return; const rt = new THREE.WebGLRenderTarget(this.size, this.size, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: true }); rt.texture.anisotropy = 4; const c = this.cam; c.position.copy(q.mid).addScaledVector(q.n, 70); c.up.set(0, 1, 0); c.lookAt(q.mid.clone().addScaledVector(q.n, 1000)); c.updateMatrixWorld(true);
    this.o.show(s, q); const lx = U.lx.value.y; U.lx.value.y = 0; try { Lights.update(g.world, c); const to = R.getRenderTarget(), ac = R.autoClear, hid = this.L.filter((e) => e.g.visible); for (const e of hid) e.g.visible = false; R.autoClear = false; R.setClearColor(U.fogColor.value, 1); R.setRenderTarget(rt); R.clear(); R.render(g.scene, c); R.setRenderTarget(to); R.autoClear = ac; for (const e of hid) e.g.visible = true; } catch (e) { console.error('mirror', e); } U.lx.value.y = lx; q.rt[s] = rt;
  }
  get ready() { return this.cool <= 0; }
  // the nearest that can be shot, for the mark on the screen; best of all one you are looking at
  near(p, part) { let b = null, bd = 1e9; for (const q of this.L) { if (q.big || q.part !== part || !this.o.on(q.i)) continue; const d = q.mid.distanceTo(p); if (d < bd) { bd = d; b = q; } } return b; }
  // shot at, but not through yet: it cracks where it was hit, and is whole again after a while
  tap(i, at, k) { const q = this.L[i]; if (!q) return; const v = q.G.worldToLocal(at.clone()); if (!(q.cr > 0.02)) q.at = v; q.cr = Math.min(1, (q.cr || 0) + k); q.ct = 0; q.m.uniforms.B.value = Math.max(q.m.uniforms.B.value, 0.45); }
  // somebody over there has come right up to the glass, and now it flares up: something is about to come out of it
  flare(i) { const q = this.L[i]; if (q) q.fl = 0.75; }
  front(q, d = 420) { const p = q.mid.clone().addScaledVector(q.n, d); return this.R.w(p.x - this.R.A.c[0], p.z - this.R.A.c[1], 90); }
  frame(dt, side) {
    this.t += dt; if (this.cool > 0) { this.cool -= dt; if (this.cool <= 0) { const g = this.R.g, q = this.near(g.player.pos, this.R.place(g.player.pos)); if (q) this.R.loud('S_GlassClear', q.mid, 1.1, 1); } } const g = this.R.g, cam = g.camera.position, n = clamp(Math.ceil(this.o.waits() / 7), 0, NF), M = this.cool > 0 ? clamp(this.cool / 2.2, 0, 1) : 0; let job = null, jd = 3600;
    for (const q of this.L) {
      const d = cam.distanceTo(q.mid), on = this.o.on(q.i); q.g.visible = d < 11000 && !q.gone; if (!q.g.visible) continue; const u = q.m.uniforms, tx = q.rt[side ? 0 : 1]; if (!tx && d < jd) { job = q; jd = d; } u.tex.value = tx ? tx.texture : null; u.P.value.w = tx ? 1 : 0; u.T.value = this.t % 1000; u.K.value = side ? 1 : 0; q.o += ((on && this.ready ? 1 : 0) - q.o) * Math.min(1, dt * 2.6); u.O.value = q.o; u.M.value = Math.max(M, on ? 0 : q.big ? 0 : 0.0); u.B.value = Math.max(0, u.B.value - dt * 2); const fk = q.fl > 0 ? Math.sin(Math.PI * clamp(1 - (q.fl -= dt) / 0.75, 0, 1)) : 0; if (fk > 0) u.B.value = Math.max(u.B.value, fk); if (q.cr > 0) { q.ct += dt; if (q.ct > 2.2 || this.cool > 0) q.cr = Math.max(0, q.cr - dt * 2.5); u.Y.value.set(q.at.x, q.at.y, q.cr); }
      q.G.worldToLocal(u.C.value.copy(cam)); if (d > 4200) { for (const f of u.F.value) f.w = 0; continue; }
      for (const [k, f] of q.w.entries()) { f.k += ((k < n ? 1 : 0) - f.k) * Math.min(1, dt * 1.5); f.a += dt * (1.1 + 0.2 * k); f.x += f.v * dt * (1 + 0.6 * Math.sin(f.a * 2.4)); if (Math.abs(f.x) > 560) { f.x = Math.sign(f.v) * -560; f.z = 170 + 130 * ((k * 3 + Math.floor(this.t)) % 5); } u.F.value[k].set(f.x, f.z, Math.sin(f.a * 2.1), f.k * clamp((560 - Math.abs(f.x)) / 160, 0, 1)); } if (fk > 0) u.F.value[0].set(0, 46, 0.5 * Math.sin(this.t * 5), Math.min(1, fk * 2));
      if (q.o > 0.05 && d < 3800) { g.fx.halo(q.mid.clone().addScaledVector(q.n, 46), [0.5, 0.86, 1], (q.big ? 1500 : 900), 0.11 * q.o * (0.8 + 0.2 * Math.sin(this.t * 2.1)), 0.12); if (Math.random() < dt * 5 * q.o && d < 2200) { const a = Math.random() * TAU, r = 0.44 * Math.sqrt(Math.random()), x = Math.cos(a) * r * q.Q.w, y = Math.sin(a) * r * q.Q.h, p = q.mid.clone().add(V3(-q.n.z * x, y, q.n.x * x)).addScaledVector(q.n, 12); g.fx.add({ pos: p, vel: q.n.clone().multiplyScalar(30 + 40 * Math.random()).add(V3(0, 24, 0)), drag: 0.6, life: 0.9 + Math.random() * 0.8, size0: 5 + 6 * Math.random(), size1: 2, c0: [0.7, 0.96, 1, 1], c1: [0.5, 0.86, 1, 0], fadeIn: 0.1, fadeOut: 0.5, tex: 'FX_Disc', glow: 0.8 }); } }
    }
    // (only if somebody came in without a loading screen) a picture that is missing is taken when its mirror comes near, one in a frame
    if (job && this.lazy !== false) { this.take(job, side ? 0 : 1); this.o.done(); }
  }
}
const gpu = (R) => { try { const g = R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch (e) { return ''; } };
