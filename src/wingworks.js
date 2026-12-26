// (NOTES 509) Her wing, as it lies and as it gets up (its shape: wingshape.js). The skin with the sun behind it: drawn once, seen from above, into a picture of how far everywhere is from
// the next vein and the next hole, so that it is sharp from near by and costs one look; the three fingers that carry it; the claw of the thumb that holds it down; and the two
// curtains of skin that hang from the fingers to the ground until somebody lets go of them.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { toonMaterial, G as LG } from './render.js';
import { W, RAY, LEN, NW, HOLES, skin, along, raise, lerp, sst, DG } from './wingshape.js';

const NU = 26, NS = [10, 15, 17, 18, 10], wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, C = (h) => new THREE.Color().setHex(h, THREE.NoColorSpace);
// the picture: x from -9,400 to 10,000, y from -14,000 to 13,000
const B = [-9400, -14000, 19400, 27000];
const BAKE = /* glsl */`varying vec2 q; uniform vec4 B; uniform vec2 W; uniform vec3 H[16]; uniform vec2 R[6];
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  void main() { vec2 p = B.xy + q * B.zw, d = p - W; float r = length(d);
    // across and out: a frame that fans with the fingers, so that what runs in it runs from the wrist to the edge
    float an = atan(d.y, d.x), s = 0.0, k = 0.0, span = 1.0; for (int i = 0; i < 5; i++) { float a = atan(R[i].y, R[i].x), b = atan(R[i + 1].y, R[i + 1].x); if (an >= a && an <= b) { k = float(i); s = (an - a) / (b - a); span = b - a; } }
    float wd = span * r, bone = min(s, 1.0 - s) * wd;
    // the great veins: a few to a web, and each forks as the web widens
    float wob = (n(vec2(r * 0.0009 + k * 7.0, s * 5.0)) - 0.5) * 0.34, m1 = 1e5; for (int i = 0; i < 2; i++) { float f = i == 0 ? 3.0 : 6.0, from = i == 0 ? 0.0 : 5200.0; float g = abs(fract(s * f + wob * f * 0.33 + (i == 0 ? 0.5 : 0.0)) - 0.5) / f * wd; g += max(0.0, from - r) * 0.35; g += 9.0 * float(i); m1 = min(m1, g); }
    // and a net between them, in long cells
    vec2 u = vec2(an * 5200.0 + r * 0.12, r * 0.56) / 620.0 + vec2(n(p * 0.0021), n(p * 0.0021 + 9.0)) * 0.8; vec2 g0 = floor(u), f0 = fract(u); float a1 = 9.0, a2 = 9.0; vec2 b1; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = vec2(h(g0 + g), h(g0 + g + 37.0)); vec2 c = g + o - f0; float l = dot(c, c); if (l < a1) { a2 = a1; a1 = l; b1 = c; } else if (l < a2) a2 = l; } float net = sqrt(a2) - sqrt(a1);
    // how thin it is: thick along the bones, thin in the middle, uneven
    float thin = smoothstep(120.0, 1500.0, bone) * 0.72 + 0.28 * n(p * 0.0012 + 3.0); thin = clamp(thin * (0.82 + 0.36 * n(p * 0.0042 + 21.0)), 0.0, 1.0);
    // the holes, with rags at their edges
    float hole = 1e5; for (int i = 0; i < 16; i++) { vec2 e = p - H[i].xy; float a = atan(e.y, e.x), l = length(e), t = H[i].z * (1.0 + 0.34 * (n(vec2(a * 1.9 + float(i) * 3.7, 2.0)) - 0.5) + 0.22 * (n(vec2(a * 6.3 + float(i), 8.0)) - 0.5) + 0.16 * (n(vec2(a * 17.0, float(i) * 3.0)) - 0.5)); hole = min(hole, l - t); }
    gl_FragColor = vec4(clamp(m1 / 260.0, 0.0, 1.0), clamp(net * 1.3, 0.0, 1.0), thin, clamp(0.5 + hole / 500.0, 0.0, 1.0)); }`;
const bake = (gl) => {
  const rt = new THREE.WebGLRenderTarget(1536, 2048, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false }), m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { B: { value: new THREE.Vector4(...B) }, W: { value: new THREE.Vector2(W[0], W[1]) }, H: { value: HOLES.map((q) => V3(...q)) }, R: { value: RAY.map((r) => new THREE.Vector2(...r)) } }, vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: BAKE });
  rt.texture.anisotropy = 8; const g = new THREE.PlaneGeometry(2, 2), s = new THREE.Scene(), q = new THREE.Mesh(g, m), was = gl.getRenderTarget(), ac = gl.autoClear; q.frustumCulled = false; s.add(q); gl.autoClear = true; gl.setRenderTarget(rt); gl.render(s, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)); gl.setRenderTarget(was); gl.autoClear = ac; g.dispose(); m.dispose(); return rt;
};
const skinMat = (tx) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tx: { value: tx }, B: { value: new THREE.Vector4(...B) }, t: { value: 0 }, bil: { value: 0 }, fl: { value: 0.35 }, up: { value: 0 }, beat: { value: 0 }, sun: LG.sunDir || { value: V3(0.4, 0.8, 0.3) }, litTint: LG.litTint, shadowTint: LG.shadowTint, fogColor: LG.fogColor, fogParams: LG.fogParams },
  vertexShader: /* glsl */`attribute vec3 aP; varying vec3 vP; varying vec2 vO; varying vec3 wP; varying vec3 vN; uniform float t; uniform float bil; uniform float fl;
    void main() { vP = aP; vO = uv; float s = fract(aP.x), u = aP.y, k = floor(aP.x), fr = aP.z, m = sin(3.14159 * s) * sin(3.14159 * min(1.0, u)); vec3 p = position, n = normalize(normal); n = n * (n.y < 0.0 && abs(n.y) > 0.2 ? -1.0 : 1.0);
      p += n * (m * (30.0 * sin(t * 0.55 + u * 4.0 + k * 2.0) + bil * 420.0) + fl * (0.25 + u * u) * sin(3.14159 * s) * (52.0 * sin(u * 21.0 - t * 4.1 + s * 7.0) + 26.0 * sin(u * 47.0 - t * 6.7 + s * 19.0))) + n * fr * (0.35 + fl) * 26.0 * sin(t * 2.3 + vO.x * 0.004 + vO.y * 0.003);
      vN = normal; wP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
  fragmentShader: /* glsl */`uniform sampler2D tx; uniform vec4 B; uniform float t; uniform float up; uniform float beat; uniform vec3 sun; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 fogColor; uniform vec4 fogParams; varying vec3 vP; varying vec2 vO; varying vec3 wP; varying vec3 vN;
    float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main() { vec4 T = texture2D(tx, (vO - B.xy) / B.zw); float cur = vP.z, ho = (T.a - 0.5) * 500.0; if (cur < 0.5 && ho < 0.0) discard; float k = floor(vP.x), s = fract(vP.x), u = vP.y;
      // the edge is in rags
      if (cur < 0.5) { if ((1.0 - u) * 9000.0 < (k < 3.5 ? 1.0 : smoothstep(0.02, 0.2, up) * 1.6) * (260.0 * n(vec2(s * 60.0 + k * 9.0, 1.0)) + 90.0 * n(vec2(s * 210.0, k)))) discard; } else if ((1.0 - s) * 1800.0 < 150.0 * n(vec2(vO.x * 0.006 + vO.y * 0.004, 4.0)) * step(0.02, fract(cur))) discard;
      float m1 = T.r * 260.0, a1 = max(fwidth(m1), 1.0), w1 = 34.0 * (1.15 - 0.50 * u), v1 = 1.0 - smoothstep(w1 - a1, w1 + a1, m1), h1 = 1.0 - smoothstep(w1, w1 + 90.0, m1); float a2 = max(fwidth(T.g), 0.004), v2 = 1.0 - smoothstep(0.052 - a2, 0.052 + a2, T.g); float far = 1.0 - smoothstep(0.05, 0.16, a2);
      float bn = cur < 0.5 ? smoothstep(0.0, 0.07, min(s, 1.0 - s)) : 1.0, cl = n(vO * 0.00022 + vec2(t * 0.021, t * 0.013)) * 0.6 + n(vO * 0.0006 - vec2(t * 0.03, 0.0)) * 0.4, gr = n(vO * 0.028) * 0.5 + n(vO * vec2(0.012, 0.060)) * 0.5, thin = clamp(T.b + 0.10 * (gr - 0.5), 0.0, 1.0);
      vec3 c; float D = distance(wP, cameraPosition); vec3 N = normalize(vN); bool face = dot(N, cameraPosition - wP) > 0.0;
      // from below: the sun comes through it
      vec3 lo = mix(vec3(0.050, 0.200, 0.180), vec3(0.200, 0.460, 0.300), smoothstep(0.05, 0.42, thin)); lo = mix(lo, vec3(0.560, 0.660, 0.300), smoothstep(0.38, 0.62, thin)); lo = mix(lo, vec3(0.960, 0.700, 0.300), smoothstep(0.60, 0.86, thin)); lo *= (0.62 + 0.52 * smoothstep(0.30, 0.72, cl)) * mix(0.42, 1.0, bn) * (1.0 + 0.10 * up); lo *= 1.0 - 0.10 * smoothstep(0.55, 0.7, gr);
      lo = mix(lo, lo * vec3(0.50, 0.42, 0.44), h1 * 0.35); lo = mix(lo, vec3(0.110, 0.130, 0.090) + lo * 0.16, v1 * 0.92); lo = mix(lo, lo * 0.56, v2 * 0.75 * far * (1.0 - v1));
      { float ph = fract(beat - u * 0.62), pu = exp(-ph * 9.0) + 0.6 * exp(-abs(ph - 0.13) * 22.0); lo += vec3(1.0, 0.22, 0.08) * pu * (v1 * 0.62 + h1 * 0.10 + v2 * far * 0.10) * (1.0 - 0.5 * up) * (cur < 0.5 ? smoothstep(0.10, 0.24, u) : 1.0); }
      if (cur < 0.5) { lo *= 1.0 - 0.62 * smoothstep(46.0, 6.0, ho); lo += vec3(0.95, 0.88, 0.62) * smoothstep(420.0, 60.0, ho) * smoothstep(20.0, 60.0, ho) * 0.20; }
      // from above: hide, lit by the day
      float li = clamp(dot(N, sun), 0.0, 1.0); vec3 hi = mix(vec3(0.130, 0.330, 0.310), vec3(0.230, 0.440, 0.360), thin); hi = mix(hi, vec3(0.090, 0.210, 0.210), v1 * 0.7); hi *= 0.86 + 0.24 * gr; hi *= 1.0 - 0.26 * v2 * far; hi *= mix(shadowTint.rgb, litTint.rgb * 1.12, smoothstep(0.02, 0.45, li));
      if (cur > 0.5) { lo *= 0.74 + 0.16 * smoothstep(0.0, 0.5, s); face = false; }   // a curtain has light on both its sides
      c = face ? hi : lo; float g = clamp(1.0 - exp(-max(D - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w; gl_FragColor = vec4(mix(c, fogColor, g * (face ? 1.0 : 0.72)), 1.0); }` });

// how far it is up: t seconds after it is let go. The further out the later, and it goes past, and comes back
const E3 = (q) => { const c = clamp(q, 0, 1); return c * c * c * (c * (c * 6 - 15) + 10); };
export const lift = (t, u) => { if (t < 0) return [0, 0]; const q = E3((t - 0.5 - 1.5 * u) / 3.9), w = t - 4.6 - 1.2 * u; return [98 * q + (w > 0 ? 7 * Math.sin(w * 1.7) * Math.exp(-w * 0.55) : 0), sst(0.05, 0.8, q)]; };

export class Wing {
  constructor(Ru) {
    this.R = Ru; this.t = -1; this.rip = [-1, -1]; const c = Ru.A.c; this.rt = bake(Ru.g.renderer); this.m = skinMat(this.rt.texture); this.bm = Ru.mat(0);
    // ---- the skin
    { const P = [], O = [], A = [], ix = []; for (let k = 0; k < NW; k++) { const b = P.length / 3, n = NS[k]; for (let j = 0; j <= NU; j++) for (let i = 0; i <= n; i++) { const s = i / n, u = j / NU, p = skin(k, s, u); P.push(...p); O.push(p[0], p[1]); A.push(k + Math.min(0.9995, s), u, 0); } for (let j = 0; j < NU; j++) for (let i = 0; i < n; i++) { const a = b + j * (n + 1) + i, d = a + n + 1; ix.push(a, a + 1, d + 1, a, d + 1, d); } } this.p0 = P; this.a0 = A; this.sk = this.mesh(P.length / 3, ix, O, A); }
    // ---- the curtains: from fingers 2 and 3 down to the ground, in folds
    this.cu = [2, 3].map((f, q) => { const n = 72, m = 8, T = [], P = [], O = [], A = [], ix = [], [rx, ry] = RAY[f], l = LEN[f], nx = -ry / l, ny = rx / l; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = lerp(0.12, 0.985, i / n), v = j / m, [x, y, z] = along(f, u), g = Ru.gh(x, y), top = z - 60, w = u * l, o = (46 * Math.sin(w * 0.011) + 30 * Math.sin(w * 0.023 + 1)) * (0.25 + 0.75 * v); T.push([x + nx * o, y + ny * o, top, g - 175, u, v, w]); P.push(0, 0, 0); O.push(x + nx * (v * (top - g) + 200), y + ny * (v * (top - g) + 200)); A.push(10 + f + Math.min(0.9995, v), u, 1.01 + 0.9 * v); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, d = a + n + 1; ix.push(a, a + 1, d + 1, a, d + 1, d); } return { f, q, T, nx, ny, M: this.mesh(P.length / 3, ix, O, A) }; });
    // ---- the fingers, and the claw
    this.b = [1, 2, 3].map((f) => this.tube(f, 44, 9, (u) => { const p = along(f, u); return [p[0], p[1], p[2] - 70]; }, (u) => lerp(250, 62, u ** 0.8) * (1 + 0.42 * Math.exp(-(((u - 0.34) / 0.026) ** 2)) + 0.40 * Math.exp(-(((u - 0.66) / 0.026) ** 2)) + 0.5 * Math.exp(-((u / 0.03) ** 2))), (u, i, j) => { const q = Math.abs(u - 0.34) < 0.03 || Math.abs(u - 0.66) < 0.03; return mix(q ? 0xb9ad8c : [0x3c6f68, 0x346158, 0x467c72, 0x2f5a54][(i * 3 + j * 5) % 4], 0x1a2e2c, 0.16 * wv(i * 7 + j)); }, (u) => u));
    { const Q = THUMB; this.b.push(this.tube(9, 30, 9, (u) => bez(Q, u), (u) => (u < 0.42 ? lerp(330, 300, u / 0.42) * (1 + 0.24 * Math.exp(-(((u - 0.40) / 0.03) ** 2))) : 300 * Math.max(0.02, 1 - (u - 0.42) / 0.58) ** 0.72), (u, i, j) => (u < 0.42 ? mix([0x237c76, 0x1e6b6c, 0x2f8e82][(i + j * 2) % 3], 0x0d2c30, 0.3 * wv(i * 3 + j)) : mix([0x241d1a, 0x3a2a20, 0x6b4424, 0xc98a3a, 0xf0c06a][Math.min(4, Math.floor((u - 0.42) / 0.58 * 5))], 0x120d0a, 0.2 * wv(i * 5 + j))), () => 0.12)); }
    this.pose(0, 0); for (const q of [0, 1]) this.hang(q, -1); void c;
  }
  mesh(n, ix, O, A) { const c = this.R.A.c, G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(O, 2)); G.setAttribute('aP', new THREE.Float32BufferAttribute(A, 3)); G.setIndex(ix); const m = new THREE.Mesh(G, this.m); m.frustumCulled = false; m.userData.noShadow = true; this.R.root.add(m); this.R.own.push(G); void c; return m; }
  tube(f, N, S, at, r, col, lag) { const pos = [], c3 = [], K = [], ring = (u) => { const p = at(u), a = at(Math.max(0, u - 0.004)), b = at(Math.min(1, u + 0.004)), d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = V3(0, 0, 1).cross(d); if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize(); const n = d.clone().cross(s), R = r(u); return Array.from({ length: S }, (_, i) => { const w = (i + 0.5 * (Math.round(u * N) % 2)) / S * 6.2832; return { p, u, o: [(s.x * Math.cos(w) + n.x * Math.sin(w)) * R, (s.y * Math.cos(w) + n.y * Math.sin(w)) * R, (s.z * Math.cos(w) + n.z * Math.sin(w)) * R] }; }); }; let A = ring(0); for (let j = 1; j <= N; j++) { const D = ring(j / N); for (let i = 0; i < S; i++) { const e = (i + 1) % S, h = C(col((j - 0.5) / N, i, j)); for (const q of [A[i], A[e], D[e], A[i], D[e], D[i]]) { K.push(q); pos.push(0, 0, 0); c3.push(h.r, h.g, h.b); } } A = D; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c3, 3)); const m = new THREE.Mesh(G, this.bm); m.frustumCulled = false; this.R.root.add(m); this.R.own.push(G); return { f, K, m, lag }; }
  // where everything of it is, t seconds after it is let go
  pose(t) {
    const c = this.R.A.c, P = this.sk.geometry.attributes.position.array, A = this.a0; for (let i = 0, n = this.p0.length / 3; i < n; i++) { const [a, fl] = lift(t, A[i * 3 + 1]), k = Math.floor(A[i * 3]), v = A[i * 3] - k, q = k === 4 && fl > 0 ? 1 - 0.40 * fl * Math.sin(Math.PI * clamp(v, 0, 1)) ** 0.75 * A[i * 3 + 1] ** 1.5 : 1, p = raise([W[0] + (this.p0[i * 3] - W[0]) * q, W[1] + (this.p0[i * 3 + 1] - W[1]) * q, this.p0[i * 3 + 2]], a, fl); P[i * 3] = c[0] + p[0]; P[i * 3 + 1] = p[2]; P[i * 3 + 2] = c[1] + p[1]; } this.sk.geometry.attributes.position.needsUpdate = true; this.sk.geometry.computeVertexNormals();
    for (const b of this.b) { const X = b.m.geometry.attributes.position.array; b.K.forEach((q, i) => { const [a, fl] = lift(t, b.lag(q.u)), p = raise(q.p, a, b.f === 9 ? 0 : fl), o = raise([W[0] + q.o[0], W[1] + q.o[1], W[2] + q.o[2]], a, 0); X[i * 3] = c[0] + p[0] + o[0] - W[0]; X[i * 3 + 1] = p[2] + o[2] - W[2]; X[i * 3 + 2] = c[1] + p[1] + o[1] - W[1]; }); b.m.geometry.attributes.position.needsUpdate = true; b.m.geometry.computeVertexNormals(); }
  }
  // a curtain, t seconds after its knot went (-1: it hangs). It tears along the ground, both ways, and whips up to the bone
  hang(q, t) {
    const Q = this.cu[q], c = this.R.A.c, X = Q.M.geometry.attributes.position.array, u0 = GATE_U[q], T = this.t; Q.T.forEach(([x, y, top, bot, u, v, w], i) => { const d = Math.abs(u - u0) * LEN[Q.f], k = t < 0 ? 0 : clamp((t - 0.25 - d / 5600) / 1.15, 0, 1), e = k * k * (3 - 2 * k), H = top - bot, z = top - H * v * lerp(1, 0.13, e), fl = k > 0 ? Math.sin(w * 0.004 + t * 9 + v * 3) * (k < 1 ? 1 : Math.exp(-(t - 1.4 - d / 5600) * 0.7) * 0.8 + 0.12) * 260 * v : 0, s = fl + (k > 0 ? Math.sin(v * 9 + w * 0.01) * 70 * e : 0); let p = [x + Q.nx * s, y + Q.ny * s, z]; if (T >= 0) { const [a, f2] = lift(T, u), r0 = raise([x, y, top], a, f2), o = raise([W[0] + p[0] - x, W[1] + p[1] - y, W[2] + p[2] - top], a, 0); p = [r0[0] + o[0] - W[0], r0[1] + o[1] - W[1], r0[2] + o[2] - W[2]]; } X[i * 3] = c[0] + p[0]; X[i * 3 + 1] = p[2]; X[i * 3 + 2] = c[1] + p[1]; }); Q.M.geometry.attributes.position.needsUpdate = true; Q.M.geometry.computeVertexNormals();
  }
  drop(q, live) { if (this.rip[q] >= 0) return; this.rip[q] = live ? 0 : 99; this.hang(q, this.rip[q]); }
  go(live) { if (this.t >= 0) return; this.t = live ? 0 : 60; if (!live) { this.pose(this.t); this.hang(0, 99); this.hang(1, 99); } }
  frame(dt, T, beat) {
    const U = this.m.uniforms; U.t.value = T; U.beat.value = beat; for (const q of [0, 1]) if (this.rip[q] >= 0 && this.rip[q] < 9 && this.t < 0) { this.rip[q] += dt; this.hang(q, this.rip[q]); if (this.rip[q] >= 9) this.rip[q] = 99; }
    if (this.t >= 0 && this.t < 14) { this.t += dt; this.pose(this.t); for (const q of [0, 1]) this.hang(q, 99); } U.up.value = this.t < 0 ? 0 : sst(0.5, 5, this.t); U.fl.value += ((this.t >= 0 ? 1.5 : 0.35) - U.fl.value) * Math.min(1, dt * 1.2);
  }
  off() { this.m.dispose(); this.rt.dispose(); }
}
// the claw of the thumb: from the wrist over to where it stands in the ground
export const THUMB = [[-8200, 5600, 2650], [-7000, 6600, 4300], [-3900, 7300, 3300], [-3300, 6900, -190]], GATE_U = [0.545, 0.545];
const bez = (Q, t) => { const u = 1 - t; return [0, 1, 2].map((i) => u * u * u * Q[0][i] + 3 * u * u * t * Q[1][i] + 3 * u * t * t * Q[2][i] + t * t * t * Q[3][i]); };
const mix = (a, b, t) => { const q = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s; return q(16) | q(8) | q(0); };
void rnd; void toonMaterial;
