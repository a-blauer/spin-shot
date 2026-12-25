// (NOTES 482) Cords: lengths of something alive from one place to another, limp or drawn tight, each of them a curve (from a, by way of c, to b).
// All that there are at once are one draw. Whoever has them says afresh every frame which there are: clear(), add() for each, flush().
import * as THREE from 'three';

const S = 7, M = 26, TAU = Math.PI * 2;
const VS = `attribute vec3 ia; attribute vec3 ib; attribute vec3 ic; attribute vec4 iq; uniform float t; varying vec3 n; varying vec3 v; varying vec3 k;
  void main() {
    float u = position.y, w = 1.0 - u, an = position.x; vec3 d = ib - ia, e = ic - ia, X = cross(d, e); float L = length(d); if (dot(X, X) < 1.0) X = cross(d, abs(d.y) < 0.9 * L ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)); X = normalize(X);
    vec3 p = w * w * ia + 2.0 * w * u * ic + u * u * ib, T = normalize(2.0 * w * e + 2.0 * u * (ib - ic) + vec3(0.0001)), Y = normalize(cross(T, X));
    // it is never quite still, and what it is told runs along it from a to b
    float s = sin(u * 3.14159), sh = min(70.0, L * 0.014); p += (X * sin(u * 9.0 + t * 3.1 + iq.w) + Y * sin(u * 7.0 - t * 2.3 + iq.w * 1.7)) * s * sh;
    float b = exp(-pow((fract(u * 1.4 - t * 1.25 + iq.w * 0.37) - 0.5) * 6.0, 2.0)) * iq.z, r = mix(iq.x, iq.y, pow(u, 0.6)) * (1.0 + 0.13 * sin(u * L * 0.021 + iq.w) + 0.4 * b); if (u > 0.985) r *= 0.08;
    vec3 N = X * cos(an) + Y * sin(an); n = N; k = vec3(an, u * L, b); vec4 W = modelMatrix * vec4(p + N * r, 1.0); v = cameraPosition - W.xyz; gl_Position = projectionMatrix * viewMatrix * W; }`;
const FS = `varying vec3 n; varying vec3 v; varying vec3 k; uniform vec3 sun;
  void main() { vec3 m = normalize(n), e = normalize(v); float d = smoothstep(-0.12, 0.1, dot(m, sun)), f = 1.0 - max(0.0, dot(m, e)); float st = step(0.35, sin(k.x * 3.0 + k.y * 0.03)); vec3 c = mix(vec3(0.36, 0.12, 0.1), vec3(0.8, 0.38, 0.24), d) * (1.0 - 0.2 * st);
    c += vec3(0.5, 0.22, 0.12) * pow(f, 3.0) * 0.6; c = mix(c, vec3(1.0, 0.78, 0.42), clamp(k.z, 0.0, 1.0) * 0.85); gl_FragColor = vec4(c, 1.0); }`;
export class Cords {
  constructor(root, max = 30, sun = [0.8, 0.5, -0.2]) {
    const p = [], ix = []; for (let i = 0; i <= M; i++) for (let j = 0; j <= S; j++) p.push(j / S * TAU, i / M, 0); for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); this.max = max; this.n = 0; for (const [k, w] of [['a', 3], ['b', 3], ['c', 3], ['q', 4]]) { const A = (this[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * w), w)); A.setUsage(THREE.DynamicDrawUsage); g.setAttribute('i' + k, A); }
    g.instanceCount = 0; this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: 0 }, sun: { value: new THREE.Vector3(...sun).normalize() } }, vertexShader: VS, fragmentShader: FS })); this.m.frustumCulled = false; this.m.userData.noShadow = true; this.m.visible = false; root.add(this.m);
  }
  clear() { this.n = 0; }
  // from a to b by way of c. r0, r1: how thick at each end; lit: how bright what runs along it is; ph: so that no two are in step
  add(a, b, c, r0 = 40, r1 = 14, lit = 0.6, ph = 0) { const i = this.n; if (i >= this.max) return; this.n++; this.a.setXYZ(i, a.x, a.y, a.z); this.b.setXYZ(i, b.x, b.y, b.z); this.c.setXYZ(i, c.x, c.y, c.z); this.q.setXYZW(i, r0, r1, lit, ph); }
  flush(time) { this.m.visible = this.n > 0; this.m.geometry.instanceCount = this.n; if (!this.n) return; this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = this.q.needsUpdate = true; this.m.material.uniforms.t.value = time % 1000; }
}
