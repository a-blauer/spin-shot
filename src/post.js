// Glow (NOTES 198): what is bright bleeds a soft halo into what is around it. The frame is drawn to a target, its
// brightest parts are taken out and blurred at a quarter and an eighth of the size, and added back, capped so a big
// bright surface (a lit window, a pool) cannot wash the screen out.
import * as THREE from 'three';

const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const M = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: fs });
// (NOTES 364) Contact shade: where two surfaces meet, or a thing stands on the ground, a little light is lost. Worked out from the
// frame's own depth at half size (ten looks round each point, turned from pixel to pixel), smoothed, and multiplied in before
// the gun is drawn. A soft, warm-dark tint rather than black, gone by the middle distance.
class Contact {
  constructor() {
    this.k = 1; const U = 'uniform sampler2D d; uniform mat4 pi; uniform mat4 p; uniform float rv; uniform vec2 px; uniform vec2 sc; varying vec2 v; vec3 at(vec2 u) { u = (floor(u / px) + 0.5) * px; float z = texture2D(d, u * sc).r; vec4 q = pi * vec4(u * 2.0 - 1.0, rv > 0.5 ? z : z * 2.0 - 1.0, 1.0); return q.xyz / q.w; }';
    this.ao = M(U + `void main(){ vec2 v = v + px * 0.25; float z0 = texture2D(d, v * sc).r; if (rv > 0.5 ? z0 <= 0.0 : z0 >= 1.0) { gl_FragColor = vec4(1.0); return; }
      vec3 P = at(v); float dz = -P.z; if (dz > 5200.0) { gl_FragColor = vec4(1.0); return; }
      vec3 a = at(v + vec2(px.x, 0.0)) - P, b = P - at(v - vec2(px.x, 0.0)), c = at(v + vec2(0.0, px.y)) - P, e = P - at(v - vec2(0.0, px.y));
      vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(e.z) ? c : e));
      float rad = 46.0 + dz * 0.012, r2 = min(rad * p[1][1] * 0.5 / dz, 0.09); rad = min(rad, r2 * dz * 2.0 / p[1][1]); vec2 asp = vec2(px.x / px.y, 1.0); float an = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 6.2831853, oc = 0.0;
      for (int i = 0; i < 10; i++) { float t = (float(i) + 0.5) / 10.0, g = an + float(i) * 2.39996; vec2 u = v + vec2(cos(g), sin(g)) * sqrt(t) * r2 * asp; if (u.x < 0.002 || u.y < 0.002 || u.x > 0.998 || u.y > 0.998) continue; vec3 q = at(u) - P; float L = length(q); oc += max(0.0, dot(n, q / max(L, 0.01)) - 0.14) * smoothstep(rad * 1.9, rad * 0.5, L); }
      float o = clamp(1.0 - oc / 10.0 * 2.1, 0.0, 1.0); gl_FragColor = vec4(mix(o, 1.0, smoothstep(2600.0, 5200.0, dz)), clamp(dz / 5200.0, 0.0, 1.0), 0.0, 1.0); }`,
      { d: { value: null }, pi: { value: new THREE.Matrix4() }, p: { value: new THREE.Matrix4() }, rv: { value: 0 }, px: { value: new THREE.Vector2() }, sc: { value: new THREE.Vector2(1, 1) } });
    this.sm = M(`uniform sampler2D t; uniform vec2 px; uniform float k; varying vec2 v; void main(){ vec2 c0 = texture2D(t, v).rg; float s = 0.0, w = 0.0;
      for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 c = texture2D(t, v + (vec2(float(x), float(y)) + 0.5) * px).rg; float q = 1.0 - smoothstep(0.004, 0.02, abs(c.g - c0.g)); s += c.r * q; w += q; }
      float o = w > 0.0 ? s / w : c0.r; o = mix(1.0, o, k); gl_FragColor = vec4(mix(vec3(0.24, 0.2, 0.3), vec3(1.0), o), 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } });
    Object.assign(this.sm, { blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
  }
}
import { G } from './render.js';
export class Bloom {
  constructor() {
    this.on = true; this.k = 0.42; this.w = 0; this.h = 0; this.s = 1;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); this.quad.frustumCulled = false;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); this.scene.add(this.quad);
    this.m = { value: new THREE.Vector4(1, 1, 1, 1) }; this.sh = { value: 0 };      // (NOTES 614) what part of the target is drawn into (x, y), and the last dot of it that may be read (z, w); sh: how much the edges are drawn out again when it is less than all
    this.bright = M('uniform sampler2D t; uniform vec2 px; uniform vec4 m; varying vec2 v; vec3 br(vec2 u) { vec3 c = texture2D(t, min(u, m.zw)).rgb; return c * smoothstep(0.86, 1.04, max(c.r, max(c.g, c.b))); } void main(){ vec2 q = v * m.xy; gl_FragColor = vec4((br(q + px) + br(q - px) + br(q + vec2(px.x, -px.y)) + br(q + vec2(-px.x, px.y))) * 0.25, 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() }, m: this.m });   // (NOTES 533) all sixteen dots under one of its own, not one of them: the panes of a lantern used to spark as you moved
    this.blur = M('uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec3 c = texture2D(t, v).rgb * 0.227; c += (texture2D(t, v + d * 1.38).rgb + texture2D(t, v - d * 1.38).rgb) * 0.316; c += (texture2D(t, v + d * 3.23).rgb + texture2D(t, v - d * 3.23).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    // the picture itself: all of it, dot for dot, or less of it drawn out to the whole window, with its edges brought back
    const PIC = 'uniform vec4 m; uniform vec2 px; uniform float sh; vec3 pa(vec2 u) { return texture2D(a, clamp(u, px * 0.5, m.zw)).rgb; } vec3 pic(vec2 v) { vec2 u = v * m.xy; vec3 c = pa(u); if (sh < 0.001) return c; vec3 n = pa(u + vec2(0.0, px.y)), s = pa(u - vec2(0.0, px.y)), e = pa(u + vec2(px.x, 0.0)), w = pa(u - vec2(px.x, 0.0)); vec3 lo = min(c, min(min(n, s), min(e, w))), hi = max(c, max(max(n, s), max(e, w))); return clamp(c + (c - (n + s + e + w) * 0.25) * sh, lo, hi); } ', PX = { value: new THREE.Vector2() }; this.PX = PX;
    this.mix = M(`uniform sampler2D a; uniform sampler2D b; uniform sampler2D c; uniform float k; uniform vec4 art; varying vec2 v; ${PIC}
      void main(){ vec3 s = pic(v), g = texture2D(b, v).rgb * 0.6 + texture2D(c, v).rgb * 0.9; g = g / (1.0 + g * 3.0); vec3 o = min(s + g * k, vec3(1.0)); if (art.x > 0.5) o = mix(o, o * o * (3.0 - 2.0 * o), 0.3); gl_FragColor = vec4(o, 1.0); }`, { art: G.art, a: { value: null }, b: { value: null }, c: { value: null }, k: { value: 1 }, m: this.m, px: PX, sh: this.sh });
    this.copy = M('uniform sampler2D a; uniform vec4 art; varying vec2 v; ' + PIC + 'void main(){ vec3 o = min(pic(v), vec3(1.0)); if (art.x > 0.5) o = mix(o, o * o * (3.0 - 2.0 * o), 0.3); gl_FragColor = vec4(o, 1.0); }', { art: G.art, a: { value: null }, m: this.m, px: PX, sh: this.sh });
  }
  size(R) {
    const w = R.domElement.width, h = R.domElement.height; if (w === this.w && h === this.h) return; this.w = w; this.h = h;
    for (const t of [this.A, this.B, this.C, this.D, this.E]) if (t) t.dispose();
    const mk = (W, H, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, W), Math.max(2, H), Object.assign({ minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, o));
    { const dt = new THREE.DepthTexture(w, h); dt.type = THREE.FloatType; if (this.A && this.A.depthTexture) this.A.depthTexture.dispose(); this.A = mk(w, h, { depthBuffer: true, samples: 4, depthTexture: dt }); }
    if (this.F) this.F.dispose(); this.F = mk(w >> 1, h >> 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.B = mk(w >> 2, h >> 2); this.C = mk(w >> 2, h >> 2); this.D = mk(w >> 3, h >> 3); this.E = mk(w >> 3, h >> 3);
  }
  // draw() draws the frame into whatever target is current
  render(R, draw, over = null, cam = null) {
    if (!this.on) { draw(); if (over) over(); return; }
    this.size(R);
    const pass = (m, to) => { this.quad.material = m; R.setRenderTarget(to); R.render(this.scene, this.cam); };
    const bl = (src, tmp, dst, px) => { this.blur.uniforms.t.value = src.texture; this.blur.uniforms.d.value.set(px / tmp.width, 0); pass(this.blur, tmp); this.blur.uniforms.t.value = tmp.texture; this.blur.uniforms.d.value.set(0, px / dst.height); pass(this.blur, dst); };
    const A = this.A, hold = (on) => { A.samples = on ? 0 : 4; }, ao = this.ao && cam;   // while held, three does not copy the smoothed picture out after a draw: it is copied only when the next step reads it
    // (NOTES 614) how much of the target is drawn into. The size of the picture follows what the card can do from one moment to the next (main.js): a smaller window in the same target costs nothing to change; a target of another size had to be made anew, all five of them, and the game stood still for it, just when it was already slow
    const sc = Math.max(0.5, Math.min(1, this.s || 1)), vw = sc > 0.995 ? this.w : Math.max(8, Math.round(this.w * sc)), vh = sc > 0.995 ? this.h : Math.max(8, Math.round(this.h * sc)), part = vw < this.w; A.viewport.set(0, 0, vw, vh);
    this.m.value.set(vw / this.w, vh / this.h, (vw - 0.5) / this.w, (vh - 0.5) / this.h); this.sh.value = part ? Math.min(0.7, 0.16 + (1 - sc) * 1.7) : 0; this.PX.value.set(1 / this.w, 1 / this.h);
    A.resolveDepthBuffer = !!ao; R.setRenderTarget(A); if (!ao && over) hold(true); draw(); hold(false);
    const ac = R.autoClear; R.autoClear = false;
    if (this.ao && cam) { const C = this.contact || (this.contact = new Contact()), u = C.ao.uniforms, s = C.sm.uniforms, P = cam.projectionMatrix;
      u.d.value = this.A.depthTexture; u.p.value.copy(P); u.pi.value.copy(P).invert(); u.rv.value = P.elements[10] > 0 ? 1 : 0; u.px.value.set(1 / vw, 1 / vh); u.sc.value.set(vw / this.w, vh / this.h); pass(C.ao, this.F);
      s.t.value = this.F.texture; s.px.value.set(1 / this.F.width, 1 / this.F.height); s.k.value = this.aoK ?? 1; this.quad.material = C.sm; R.setRenderTarget(A); A.resolveDepthBuffer = false; if (over) hold(true); R.render(this.scene, this.cam); hold(false); }
    if (over) { R.setRenderTarget(this.A); over(); }
    // (NOTES 543) without the glow (the lowest quality, or switched off) the picture still goes by way of the target: every program is made for where it draws to, and drawing straight to the canvas instead made all of them anew at
    // once, in the middle of a fight, on just the machines that were already slow
    if (this.lite) { this.copy.uniforms.a.value = this.A.texture; pass(this.copy, null); R.autoClear = ac; return; }
    this.bright.uniforms.t.value = this.A.texture; this.bright.uniforms.px.value.set(1 / this.w, 1 / this.h); pass(this.bright, this.B);
    bl(this.B, this.C, this.B, 1.0); bl(this.B, this.E, this.D, 1.0); bl(this.D, this.E, this.D, 1.6);
    this.mix.uniforms.a.value = this.A.texture; this.mix.uniforms.b.value = this.B.texture; this.mix.uniforms.c.value = this.D.texture; this.mix.uniforms.k.value = this.k; pass(this.mix, null);
    R.autoClear = ac;
  }
}
