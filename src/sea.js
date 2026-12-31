// (NOTES 580) The sea. One sheet of water that goes as far as the eye does: fine where you are, coarse far out, always round the eye; long swells that run ashore, a chop on them that fades with distance, colours in flat steps
// like everything else here, white where it breaks on something, and the sun on it. (Level 30 looks out over it; chapter 7 will be on it.)
//   new Sea(scene, { y, amp: how high the swell goes (1: 74), rocks: [[x, z, r], ...] (world), shore: [[x0, z0, x1, z1], ...], deep, mid, shallow, foam, run: which way the swell goes })   tick(time, camera)   off()
import * as THREE from 'three';
import { G as UNI } from './render.js';
const WAVE = /* glsl */`
  uniform float t; uniform float amp; uniform vec2 run;
  float swell(vec2 p, float far) { vec2 s = vec2(-run.y, run.x); float a = dot(p, run), b = dot(p, s); float h = 0.0;
    h += 34.0 * sin(a * 0.00125 + t * 0.62 + 0.6 * sin(b * 0.0005)); h += 22.0 * sin(a * 0.0024 + b * 0.0011 - t * 0.84); float k = 1.0 - far; if (k > 0.0) { h += k * 11.0 * sin(a * 0.0052 - b * 0.0037 + t * 1.25); h += k * 7.0 * sin(-a * 0.0068 + b * 0.0089 + t * 1.6); } return h * amp; }`;
export class Sea {
  constructor(scene, o = {}) {
    const rocks = (o.rocks || []).slice(0, 16), shore = (o.shore || []).slice(0, 6), pad = (L, n, m) => Array.from({ length: n }, (_, i) => new THREE.Vector4(...(L[i] || []), ...Array(4).fill(m)).set(...[...(L[i] || Array(4).fill(1e7)), 0, 0, 0].slice(0, 4))), C = (h) => new THREE.Color().setHex(h, THREE.NoColorSpace), run = new THREE.Vector2(...(o.run || [1, 0.2])).normalize();
    // rings round the eye, each a little wider than the one before it
    const S = 120, R = [0]; let r = 160; while (r < 420000) { R.push(r); r *= 1.115; } const pos = new Float32Array(R.length * S * 3), ix = []; R.forEach((q, j) => { for (let i = 0; i < S; i++) { const a = (i + (j % 2) * 0.5) / S * Math.PI * 2; pos.set([Math.cos(a) * q, 0, Math.sin(a) * q], (j * S + i) * 3); if (j < R.length - 1) { const n = (i + 1) % S, A = j * S + i, B = j * S + n, D = A + S, E = B + S; if (j % 2) ix.push(A, B, E, A, E, D); else ix.push(A, B, D, B, E, D); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
    this.u = { t: { value: 0 }, amp: { value: o.amp ?? 1 }, run: { value: run }, y0: { value: o.y || 0 }, eye: { value: new THREE.Vector2() }, rocks: { value: pad(rocks.map((q) => [q[0], q[1], q[2], 0]), 16) }, shore: { value: pad(shore, 6) }, deep: { value: C(o.deep ?? 0x1c6488) }, mid: { value: C(o.mid ?? 0x2f8fa8) }, shallow: { value: C(o.shallow ?? 0x62c8b8) }, foam: { value: C(o.foam ?? 0xf4fbf2) }, sunDir: UNI.sunDir, litTint: UNI.litTint, fogColor: UNI.fogColor, fogParams: UNI.fogParams, skyTop: UNI.skyTop };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: `${WAVE} uniform vec2 eye; uniform float y0; varying vec3 w; varying float fr; void main() { vec2 p = position.xz + eye; float d = length(position.xz); fr = smoothstep(9000.0, 26000.0, d); w = vec3(p.x, y0 + swell(p, fr) * (1.0 - smoothstep(30000.0, 90000.0, d)), p.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragmentShader: `${WAVE} uniform vec4 rocks[16]; uniform vec4 shore[6]; uniform vec3 deep; uniform vec3 mid; uniform vec3 shallow; uniform vec3 foam; uniform vec3 sunDir; uniform vec4 litTint; uniform vec3 fogColor; uniform vec4 fogParams; uniform vec3 skyTop; varying vec3 w; varying float fr;
        float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float vn(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
        void main() {
          float dist = distance(w, cameraPosition), px = dist * 0.0011 / max(0.12, abs(normalize(cameraPosition - w).y)); vec2 p = w.xz, s = vec2(-run.y, run.x), q = vec2(dot(p, run), dot(p, s));
          float e = 40.0 + px, h0 = swell(p, fr); vec3 n = normalize(vec3(h0 - swell(p + vec2(e, 0.0), fr), e, h0 - swell(p + vec2(0.0, e), fr)));
          float f1 = 1.0 - smoothstep(60.0, 220.0, px), f2 = 1.0 - smoothstep(16.0, 60.0, px); vec2 r1 = vec2(vn(q / 210.0 + vec2(t * 0.35, 0.0)), vn(q / 190.0 + vec2(9.0, t * 0.3))) - 0.5, r2 = vec2(vn(q / 62.0 - vec2(t * 0.7, 3.0)), vn(q / 58.0 + vec2(4.0, t * 0.6))) - 0.5; n = normalize(n + vec3(r1.x * 0.24 * f1 + r2.x * 0.16 * f2, 0.0, r1.y * 0.24 * f1 + r2.y * 0.16 * f2));
          float near = 1e6; for (int i = 0; i < 16; i++) near = min(near, distance(p, rocks[i].xy) - rocks[i].z); for (int i = 0; i < 6; i++) { vec2 a = shore[i].xy, b = shore[i].zw - a; float k = clamp(dot(p - a, b) / max(1.0, dot(b, b)), 0.0, 1.0); near = min(near, distance(p, a + b * k)); }
          vec3 v = normalize(cameraPosition - w); float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 4.0), crest = h0 / 60.0 + (vn(q / vec2(900.0, 1500.0)) - 0.5) * 1.1;
          vec3 c = mix(deep, mid, smoothstep(-0.35, 0.5, crest)); c = mix(c, shallow, smoothstep(0.62, 0.95, crest) * 0.55); c = mix(c, shallow, (1.0 - smoothstep(200.0, 2600.0, near)) * 0.72);
          float day = smoothstep(0.10, 0.42, dot(skyTop, vec3(0.3, 0.5, 0.2))); vec3 sky = mix(fogColor, skyTop, 0.45) * 1.05; c = mix(c, sky, clamp(fres * 0.85, 0.0, 0.72)); c *= mix(vec3(1.0), litTint.rgb, 0.6) * mix(0.55, 1.0, day);
          // white: where it breaks on a rock, in rings that come and go; on the backs of the highest swells, in streaks
          float ed = vn(p / 120.0 + t * 0.12) * 90.0 + vn(p / 34.0) * 34.0, ring = sin(near * 0.012 + t * 1.3 + ed * 0.02); float lace = smoothstep(0.40, 0.54, vn(p / 46.0 + t * 0.10) * 0.60 + vn(p / 16.0 - t * 0.17) * 0.40); float wh = (1.0 - smoothstep(0.0, 46.0, near - ed * 0.6)) + (1.0 - smoothstep(70.0, 230.0, near - ed)) * lace * 0.92 + smoothstep(0.72, 0.9, ring) * (1.0 - smoothstep(180.0, 760.0, near + ed)) * mix(0.25, 0.85, lace); float st = vn(vec2(q.x / 95.0 + t * 0.5, q.y / 420.0)) * 0.6 + vn(vec2(q.x / 40.0, q.y / 130.0) + 7.0) * 0.4; wh += smoothstep(0.62, 0.72, st + crest * 0.24 - 0.10) * f1 * 0.55; c = mix(c, foam * mix(0.6, 1.0, day), clamp(wh, 0.0, 1.0));
          // the sun: flakes of it near by, a road of it far out
          vec3 hv = normalize(sunDir + v); float sp = max(dot(n, hv), 0.0), fl = step(0.86, h2(floor(q / 26.0) + floor(t * 5.0))) * f2; c += vec3(1.0, 0.95, 0.8) * (smoothstep(0.985, 0.995, sp) * (0.5 + 0.5 * fl) * f1 + pow(sp, 90.0) * 0.35) * max(sunDir.y, 0.15) * 1.6 * mix(0.5, 1.0, day);
          float f = clamp(1.0 - exp(-max(dist - fogParams.x, 0.0) * fogParams.y * 0.55), 0.0, 1.0) * min(1.0, fogParams.w + 0.25); gl_FragColor = vec4(mix(c, mix(fogColor, vec3(0.8, 0.88, 0.93), 0.45 * day), f), 1.0); }` }));
    this.m.frustumCulled = false; this.m.userData.noShadow = true; this.m.renderOrder = 1; scene.add(this.m); this.scene = scene;
  }
  tick(time, cam) { this.u.t.value = time; const q = 40; this.u.eye.value.set(Math.round(cam.position.x / q) * q, Math.round(cam.position.z / q) * q); }
  // how high it stands at a place (the same sums as in the shader)
  h(x, z) { const { x: rx, y: ry } = this.u.run.value, t = this.u.t.value, a = x * rx + z * ry, b = -x * ry + z * rx; return this.u.y0.value + this.u.amp.value * (34 * Math.sin(a * 0.00125 + t * 0.62 + 0.6 * Math.sin(b * 0.0005)) + 22 * Math.sin(a * 0.0024 + b * 0.0011 - t * 0.84) + 11 * Math.sin(a * 0.0052 - b * 0.0037 + t * 1.25) + 7 * Math.sin(-a * 0.0068 + b * 0.0089 + t * 1.6)); }
  off() { this.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
