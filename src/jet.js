// (NOTES 482) A jet of fire: one thick tongue of flame along a curve (from a, by way of c, to b), ragged at the edges, torn to pieces towards
// its end, a paler one inside it. Two draws of one shape. Whoever has it says every frame it burns where it goes; the rest of the time it is put out.
import * as THREE from 'three';

const S = 14, M = 40, TAU = Math.PI * 2;
const VS = `attribute float il; uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform vec2 r; uniform float t; varying vec4 k;
  void main() { float u = position.y, w = 1.0 - u, an = position.x; vec3 e = c - a, p = w * w * a + 2.0 * w * u * c + u * u * b, T = normalize(2.0 * w * e + 2.0 * u * (b - c) + vec3(0.0001)), X = normalize(cross(T, vec3(0.0, 1.0, 0.0001))), Y = cross(X, T); float L = length(b - a);
    float q = mix(r.x, r.y, pow(u, 0.75)) * (1.0 + 0.14 * sin(u * 17.0 - t * 23.0) + 0.1 * sin(an * 3.0 + u * 11.0 - t * 17.0)) * (il > 0.5 ? 0.56 : 1.0); p += X * sin(u * 8.0 - t * 14.0) * 26.0 * u; vec3 P = p + (X * cos(an) + Y * sin(an)) * q; P.y = max(P.y, 14.0 + 8.0 * il); k = vec4(an / 6.28318, u * L / 520.0, u, il); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(P, 1.0); }`;
const FS = `uniform float t; uniform vec2 on; varying vec4 k;
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ns(vec2 p, float w) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float x0 = mod(i.x, w), x1 = mod(i.x + 1.0, w); return mix(mix(h2(vec2(x0, i.y)), h2(vec2(x1, i.y)), f.x), mix(h2(vec2(x0, i.y + 1.0)), h2(vec2(x1, i.y + 1.0)), f.x), f.y); }
  void main() { float u = k.z; if (u < on.x || u > on.y) discard; vec2 p = vec2(k.x * 10.0, k.y * 0.85 - t * 4.6); float n = 0.5 * ns(p, 10.0) + 0.32 * ns(vec2(p.x * 2.0, p.y * 2.3 - t * 2.5), 20.0) + 0.18 * ns(vec2(p.x * 4.0, p.y * 4.6 - t * 4.0), 40.0);
    float cut = mix(0.24, 0.8, pow(u, 1.7)) + 0.1 * smoothstep(on.y - 0.16, on.y, u) + (k.w > 0.5 ? 0.02 : 0.05), h = n - cut; if (h < 0.0) discard; vec3 c = h > 0.22 ? vec3(1.3, 1.12, 0.62) : h > 0.1 ? vec3(1.25, 0.76, 0.2) : vec3(1.1, 0.4, 0.08); if (k.w > 0.5) c = h > 0.13 ? vec3(1.4, 1.3, 0.92) : vec3(1.3, 0.98, 0.4); gl_FragColor = vec4(c, 1.0); }`;
// (NOTES 505) water: the same, white in the middle and blue at the edges
const WS = FS.replace('vec3 c = h > 0.22 ? vec3(1.3, 1.12, 0.62) : h > 0.1 ? vec3(1.25, 0.76, 0.2) : vec3(1.1, 0.4, 0.08); if (k.w > 0.5) c = h > 0.13 ? vec3(1.4, 1.3, 0.92) : vec3(1.3, 0.98, 0.4);', 'vec3 c = h > 0.22 ? vec3(0.95, 1.1, 1.08) : h > 0.1 ? vec3(0.52, 0.86, 0.88) : vec3(0.22, 0.56, 0.62); if (k.w > 0.5) c = h > 0.13 ? vec3(1.15, 1.2, 1.18) : vec3(0.8, 1.02, 1.02);').replace('mix(0.24, 0.8, pow(u, 1.7))', 'mix(0.20, 0.52, pow(u, 1.5))');
export class Jet {
  constructor(root, water = false) {
    const p = [], ix = []; for (let i = 0; i <= M; i++) for (let j = 0; j <= S; j++) p.push(j / S * TAU, i / M, 0); for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.setAttribute('il', new THREE.InstancedBufferAttribute(new Float32Array([1, 0]), 1)); g.instanceCount = 2;
    const V = () => ({ value: new THREE.Vector3() }); this.u = { a: V(), b: V(), c: V(), r: { value: new THREE.Vector2(120, 480) }, on: { value: new THREE.Vector2(0, 0) }, t: { value: 0 } }; this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.u, vertexShader: VS, fragmentShader: water ? WS : FS })); this.m.frustumCulled = false; this.m.userData.noShadow = true; this.m.visible = false; root.add(this.m); this.k0 = this.k1 = 0; this.lit = false;
  }
  // it burns this frame: from a, by way of c, to b, so thick at each end
  burn(a, c, b, r0, r1) { this.u.a.value.copy(a); this.u.b.value.copy(b); this.u.c.value.copy(c); this.u.r.value.set(r0, r1); this.lit = true; }
  // it takes a moment to get there, and the last of it still has to when it is shut off
  tick(dt, time) { if (this.lit) { if (this.k0 > 0.02) { this.k0 = this.k1 = 0; } this.k1 = Math.min(1, this.k1 + dt * 5); } else if (this.k1 > 0) { this.k0 += dt * 4; if (this.k0 >= 1) this.k0 = this.k1 = 0; } this.lit = false; this.m.visible = this.k1 > 0.01; this.u.on.value.set(this.k0, this.k1); this.u.t.value = time % 500; }
}
