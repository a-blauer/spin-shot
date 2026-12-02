// Glow (NOTES 198): what is bright bleeds a soft halo into what is around it. The frame is drawn to a target, its
// brightest parts are taken out and blurred at a quarter and an eighth of the size, and added back, capped so a big
// bright surface (a lit window, a pool) cannot wash the screen out.
import * as THREE from 'three';

const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const M = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: fs });
export class Bloom {
  constructor() {
    this.on = true; this.k = 0.42; this.w = 0; this.h = 0;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); this.quad.frustumCulled = false;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); this.scene.add(this.quad);
    this.bright = M('uniform sampler2D t; varying vec2 v; void main(){ vec3 c = texture2D(t, v).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.86, 1.04, l), 1.0); }', { t: { value: null } });
    this.blur = M('uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec3 c = texture2D(t, v).rgb * 0.227; c += (texture2D(t, v + d * 1.38).rgb + texture2D(t, v - d * 1.38).rgb) * 0.316; c += (texture2D(t, v + d * 3.23).rgb + texture2D(t, v - d * 3.23).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.mix = M('uniform sampler2D a; uniform sampler2D b; uniform sampler2D c; uniform float k; varying vec2 v; void main(){ vec3 s = texture2D(a, v).rgb, g = texture2D(b, v).rgb * 0.6 + texture2D(c, v).rgb * 0.9; g = g / (1.0 + g * 3.0); gl_FragColor = vec4(s + g * k, 1.0); }', { a: { value: null }, b: { value: null }, c: { value: null }, k: { value: 1 } });
  }
  size(R) {
    const w = R.domElement.width, h = R.domElement.height; if (w === this.w && h === this.h) return; this.w = w; this.h = h;
    for (const t of [this.A, this.B, this.C, this.D, this.E]) if (t) t.dispose();
    const mk = (W, H, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, W), Math.max(2, H), Object.assign({ minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, o));
    this.A = mk(w, h, { depthBuffer: true, samples: 4 }); this.B = mk(w >> 2, h >> 2); this.C = mk(w >> 2, h >> 2); this.D = mk(w >> 3, h >> 3); this.E = mk(w >> 3, h >> 3);
  }
  // draw() draws the frame into whatever target is current
  render(R, draw) {
    if (!this.on) { draw(); return; }
    this.size(R);
    const pass = (m, to) => { this.quad.material = m; R.setRenderTarget(to); R.render(this.scene, this.cam); };
    const bl = (src, tmp, dst, px) => { this.blur.uniforms.t.value = src.texture; this.blur.uniforms.d.value.set(px / tmp.width, 0); pass(this.blur, tmp); this.blur.uniforms.t.value = tmp.texture; this.blur.uniforms.d.value.set(0, px / dst.height); pass(this.blur, dst); };
    R.setRenderTarget(this.A); draw();
    const ac = R.autoClear; R.autoClear = false;
    this.bright.uniforms.t.value = this.A.texture; pass(this.bright, this.B);
    bl(this.B, this.C, this.B, 1.0); bl(this.B, this.E, this.D, 1.0); bl(this.D, this.E, this.D, 1.6);
    this.mix.uniforms.a.value = this.A.texture; this.mix.uniforms.b.value = this.B.texture; this.mix.uniforms.c.value = this.D.texture; this.mix.uniforms.k.value = this.k; pass(this.mix, null);
    R.autoClear = ac;
  }
}
