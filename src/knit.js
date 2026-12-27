// (NOTES 518) Knitting. A cloth here is rows of real stitches, each two fat strands of yarn that lean apart and come together in the one below, bent over a net of
// points (a smooth surface through nu by nv of them, worked out where it is drawn). One draw to a cloth, however many stitches. The Mother Mold's gown, sleeves and shawl,
// the cloth she makes, the rug she throws, and her puppets, which are knitted too.
//   C: the points, [x, y, z] each, row by row from where it was begun (v 0) to where the needles are (v 1); put them where you like and flush()
//   tint: a colour for every stitch (paint); one with no colour is dropped, and there is a hole
//   cut(n): only the first n stitches are there. The rest has run back: that is how it all comes undone
// Yarn: the threads themselves, each a curve, cold and blue or still hot from the fire. All of them one draw.
import * as THREE from 'three';
import { toonMaterial } from './render.js';

const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const WOOL = 21;

// ---------------------------------------------------------------- one stitch. Across it x (a stitch wide: -0.5 to 0.5), along it y (0 to 1, and over into the next), off the cloth z (in widths)
const ARM = [[0.0, 0.060, -0.30, -0.03, 0.115], [0.22, 0.155, 0.06, 0.17, 0.205], [0.5, 0.262, 0.48, 0.25, 0.238], [0.78, 0.305, 0.88, 0.15, 0.205], [1.0, 0.285, 1.20, -0.06, 0.12]];      // along an arm of it: across, along, off, how thick
const ARML = [[0.0, 0.065, -0.26, 0.0, 0.14], [0.34, 0.205, 0.20, 0.21, 0.225], [0.7, 0.295, 0.74, 0.20, 0.225], [1.0, 0.285, 1.18, -0.04, 0.125]];
const GEO = {};
function stitch(low, down) {
  const key = (low ? 'l' : 'h') + (down ? 'd' : ''); if (GEO[key]) return GEO[key]; const A = (low ? ARML : ARM).map((q) => (down ? [q[0], q[1], 1 - q[2], q[3], q[4]] : q)), S = low ? 3 : 4, P = [], N = [], T = [], F = [], a0 = -0.72, a1 = Math.PI + 0.72;
  for (const e of [-1, 1]) { const b = P.length / 3; A.forEach(([t, x, y, z, r], i) => { for (let j = 0; j <= S; j++) { const an = a1 + (a0 - a1) * j / S, c = Math.cos(an), s = Math.sin(an); P.push(e * x + c * r, y, z + s * r); const dz = (A[Math.min(i + 1, A.length - 1)][3] - A[Math.max(0, i - 1)][3]) * 0.9; N.push(c, (down ? dz : -dz) * Math.max(0, s), s); T.push(an / TAU * 32 * 3, (t * 1.9 * (e > 0 ? 1 : -1)) * 32, WOOL * 256 + 7, 0); } });
    for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < S; j++) { const a = b + i * (S + 1) + j, d = a + S + 1; F.push(a, d, a + 1, a + 1, d, d + 1); } }
  { const b = P.length / 3; for (const [x, y] of [[-0.52, -0.03], [0.52, -0.03], [0.52, 1.03], [-0.52, 1.03]]) { P.push(x, y, -0.02); N.push(0, 0, 1); T.push(0, 0, 0, 100); } F.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  if (!down) for (let i = 0; i < F.length; i += 3) { const a = F[i]; F[i] = F[i + 1]; F[i + 1] = a; }      // front is out, whichever way up
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aTex', new THREE.Float32BufferAttribute(T, 4)); g.setIndex(F); return (GEO[key] = g);
}
const HEAD = `
  uniform highp sampler2D uNet; uniform highp sampler2D uTint; uniform float uBack; uniform vec4 uKn; uniform vec4 uKo; uniform vec4 uHeat; varying float vHot;
  vec4 bw(float f) { float g = 1.0 - f; return vec4(g * g * g, 3.0 * f * f * f - 6.0 * f * f + 4.0, 3.0 * g * g * g - 6.0 * g * g + 4.0, f * f * f) / 6.0; }
  vec4 bd(float f) { float g = 1.0 - f; return vec4(-g * g, 3.0 * f * f - 4.0 * f, -(3.0 * g * g - 4.0 * g), f * f) * 0.5; }
  float kh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uKo.w) * 43758.5453); }
  void knitAt(float u, float v, out vec3 p, out vec3 du, out vec3 dv) { float x = u * uKn.z, y = clamp(v, 0.0, 1.0) * uKn.w, i = floor(x), j = min(floor(y), uKn.w - 1.0), nx = float(textureSize(uNet, 0).x) - 3.0; if (uKo.x < 0.5) i = clamp(i, 0.0, uKn.z - 1.0); vec4 a = bw(x - i), b = bw(y - j), c = bd(x - i), d = bd(y - j); if (uKo.x > 0.5) i = mod(i, nx);
    p = du = dv = vec3(0.0); ivec2 o = ivec2(int(i), int(j)); for (int n = 0; n < 4; n++) { vec3 r = vec3(0.0), s = vec3(0.0); for (int m = 0; m < 4; m++) { vec3 q = texelFetch(uNet, o + ivec2(m, n), 0).xyz; r += q * a[m]; s += q * c[m]; } p += r * b[n]; du += s * b[n]; dv += r * d[n]; } du *= uKn.z; dv *= uKn.w; }
`;
const BODY = `
  float kc = mod(float(gl_InstanceID), uKn.x), kr = floor(float(gl_InstanceID) / uKn.x + 0.0001); vec4 kt = texelFetch(uTint, ivec2(int(kc), int(kr)), 0); vec3 kp, ku, kv; knitAt((kc + 0.5 + position.x) / uKn.x, (kr + position.y) / uKn.y, kp, ku, kv);
  float kw = max(length(ku) / uKn.x, 0.01), kl = max(length(kv) / uKn.y, 0.01), kz = min(kw, kl * 1.5) * uKo.y; vec3 kn = normalize(cross(ku, kv)) * uKo.z, ka = ku / (kw * uKn.x), kb = kv / (kl * uKn.y); float kj = kh(vec2(kc, kr)); vec4 p = vec4(kt.a < 0.5 ? vec3(0.0) : kp + kn * position.z * kz * (0.9 + 0.2 * kj), 1.0); vJ = 0.5;
  vHot = uHeat.z * smoothstep(uHeat.x, uHeat.y, kr + 0.6 * kj) * step(0.5, aTex.z);
`;
// what every cloth is drawn with: the toon shader, told where its stitches are
function mat(o) {
  const m = toonMaterial({ vcol: false, carve: true, double: true }); m.userData.keep = false; m.uniforms.uNet = { value: null }; m.uniforms.uTint = { value: null }; m.uniforms.uKn = { value: new THREE.Vector4() }; m.uniforms.uKo = { value: new THREE.Vector4(o.closed ? 1 : 0, o.thick ?? 1, o.side ?? 1, o.seed ?? 3) }; m.uniforms.uHeat = { value: new THREE.Vector4(1e6, 1e6 + 1, 0, 0) }; m.uniforms.uBack = { value: o.back ?? 0.26 }; m.uniforms.uFuzz = { value: new THREE.Vector4(...(o.fuzz || [0.74, 0.87, 1.0]), o.fz ?? 0.5) };
  const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('knit: the toon shader has changed: ' + a.slice(0, 40)); return s.replace(a, b); };
  let v = m.vertexShader; v = swap(v, 'void main() {', HEAD + 'void main() {'); v = swap(v, 'vec4 p = vec4(position, 1.0); vJ = 0.5;', BODY); v = swap(v, 'vec3 n = normal;', 'vec3 n = normalize(ka * normal.x + kb * normal.y + kn * normal.z);'); v = swap(v, 'vCol = vec3(1.0);', 'vCol = aTex.z > 0.5 ? kt.rgb * (0.90 + 0.18 * kj) : kt.rgb * uBack;'); m.vertexShader = v;
  let f = m.fragmentShader; f = swap(f, 'void main() {\n        vec3 col = uColor * vCol;', `uniform vec4 uFuzz; uniform vec4 uHeat; varying float vHot;
      void main() { vec3 col = uColor * vCol; bool wool = vT.z > 5000.0; float kg = 0.0;
        if (wool) { float s = vT.x + vT.y, fw = fwidth(s), y = abs(fract(s) - 0.5), k = 1.0 - smoothstep(0.25, 0.7, fw); kg = smoothstep(0.30, 0.47, y) * k; col *= 1.0 + 0.10 * k * (1.0 - smoothstep(0.05, 0.30, y)) - 0.40 * kg;
          float nv = abs(dot(normalize(cameraPosition - vW), normalize(vN))); col = mix(col, uFuzz.rgb * (0.35 + 0.65 * max(col.r, max(col.g, col.b))) + col * 0.25, pow(1.0 - nv, 2.0) * uFuzz.a); }`);
  // what has just come off the fire is still alight
  f = swap(f, 'c += col * uGlow + blightGlow + litTint.rgb * gloss * band;', `c += col * uGlow + blightGlow + litTint.rgb * gloss * band;
        if (vHot > 0.0) { float hk = vHot * (0.88 + 0.12 * sin(uHeat.w * 5.0 + vW.x * 0.013 + vW.y * 0.021)); c = mix(c, mix(vec3(0.92, 0.22, 0.05), vec3(1.0, 0.80, 0.38), smoothstep(0.25, 1.0, hk)) * (1.0 - 0.45 * kg), min(1.0, hk * 1.3)); }`); m.fragmentShader = f; return m;
}
export class Knit {
  // cols, rows: how many stitches; nu, nv: how many points it is bent over; closed: it goes round and meets itself; low: a plainer stitch; down: it was begun at the top; thick, side (which way is out), seed, fuzz
  constructor(root, o) {
    this.o = o; this.cols = o.cols; this.rows = o.rows; this.nu = o.nu; this.nv = o.nv; this.closed = !!o.closed; this.C = new Float32Array(o.nu * o.nv * 3); const W = (this.W = o.nu + (o.closed ? 3 : 2)), H = (this.H = o.nv + 2);
    this.net = new THREE.DataTexture(new Float32Array(W * H * 4), W, H, THREE.RGBAFormat, THREE.FloatType); this.tint = new THREE.DataTexture(new Uint8Array(o.cols * o.rows * 4).fill(255), o.cols, o.rows); for (const t of [this.net, this.tint]) { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; }
    const s = stitch(o.low, o.down), g = new THREE.InstancedBufferGeometry(); for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); g.setIndex(s.index); g.instanceCount = this.all = o.cols * o.rows; g.boundingSphere = new THREE.Sphere(V3(), 1e6);
    this.mat = mat(o); const U = this.mat.uniforms; U.uNet.value = this.net; U.uTint.value = this.tint; U.uKn.value.set(o.cols, o.rows, o.closed ? o.nu : o.nu - 1, o.nv - 1); this.m = new THREE.Mesh(g, this.mat); this.m.frustumCulled = false; this.m.userData.noShadow = true; root.add(this.m); this.n = this.all;
  }
  // point (i, j) of the net
  p(i, j, x, y, z) { const k = (j * this.nu + i) * 3; this.C[k] = x; this.C[k + 1] = y; this.C[k + 2] = z; }
  // f(col, row, u, v): a colour (0xrrggbb), or null for a stitch that was dropped
  paint(f) { const d = this.tint.image.data; for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) { const k = (r * this.cols + c) * 4, q = f(c, r, (c + 0.5) / this.cols, (r + 0.5) / this.rows); if (q === null) { d[k + 3] = 0; continue; } d[k] = q >> 16 & 255; d[k + 1] = q >> 8 & 255; d[k + 2] = q & 255; d[k + 3] = 255; } this.tint.needsUpdate = true; return this; }
  flush() {
    const { nu, nv, W, H, C } = this, D = this.net.image.data, at = (i, j, k) => C[(j * nu + i) * 3 + k];
    for (let j = 0; j < nv; j++) for (let i = 0; i < W; i++) { const o = ((j + 1) * W + i) * 4, q = i - 1; for (let k = 0; k < 3; k++) D[o + k] = this.closed ? at((q + nu) % nu, j, k) : q < 0 ? 2 * at(0, j, k) - at(1, j, k) : q >= nu ? 2 * at(nu - 1, j, k) - at(nu - 2, j, k) : at(q, j, k); }
    for (let i = 0; i < W; i++) for (let k = 0; k < 3; k++) { D[i * 4 + k] = 2 * D[(W + i) * 4 + k] - D[(2 * W + i) * 4 + k]; D[((H - 1) * W + i) * 4 + k] = 2 * D[((H - 2) * W + i) * 4 + k] - D[((H - 3) * W + i) * 4 + k]; }
    this.net.needsUpdate = true;
  }
  // a place on it, in the frame it is drawn in
  at(u, v, out = V3()) {
    const D = this.net.image.data, X = u * (this.closed ? this.nu : this.nu - 1), Y = clamp(v, 0, 1) * (this.nv - 1); let i = Math.floor(X); const j = Math.min(this.nv - 2, Math.floor(Y)); if (!this.closed) i = clamp(i, 0, this.nu - 2); const f = X - i, g = Y - j, w = (q) => { const p = 1 - q; return [p * p * p / 6, (3 * q * q * q - 6 * q * q + 4) / 6, (3 * p * p * p - 6 * p * p + 4) / 6, q * q * q / 6]; }, a = w(f), b = w(g); if (this.closed) i = ((i % this.nu) + this.nu) % this.nu; out.set(0, 0, 0);
    for (let n = 0; n < 4; n++) for (let m = 0; m < 4; m++) { const o = ((j + n) * this.W + i + m) * 4, k = a[m] * b[n]; out.x += D[o] * k; out.y += D[o + 1] * k; out.z += D[o + 2] * k; } return out;
  }
  // only the first n of its stitches (they are counted round by round from where it was begun)
  cut(n) { this.n = clamp(Math.floor(n), 0, this.all); this.m.geometry.instanceCount = this.n; this.m.visible = this.n > 0 && this.on !== false; return this; }
  // where the next stitch would go: the loose end
  end(out = V3()) { const n = Math.max(0, Math.min(this.all - 1, this.n - 1)); return this.at(((n % this.cols) + 0.5) / this.cols, (Math.floor(n / this.cols) + 1) / this.rows, out); }
  // the rows from a to b go from cold to hot, k how much
  heat(a, b, k, time = 0) { this.mat.uniforms.uHeat.value.set(a, b, k, time % 1000); }
  show(v) { this.on = v; this.m.visible = v && this.n > 0; }
  // a tube of it down a line of places, r(v) thick there. L: places (nv of them or more, evenly along); up: which way its seam looks
  tube(L, r, up = V3(0, 0, 1), flat = 1) {
    const T = V3(), X = V3(), Y = V3(), p = V3(), q = V3(), n = L.length - 1; X.copy(up);
    for (let j = 0; j < this.nv; j++) { const v = j / (this.nv - 1), f = v * n, i = Math.min(n - 1, Math.floor(f)); p.copy(L[i]).lerp(L[i + 1], f - i); T.copy(L[Math.min(n, i + 1)]).sub(L[i]); if (f - i > 0.5 && i < n - 1) T.lerp(q.copy(L[i + 2]).sub(L[i + 1]), f - i - 0.5); else if (f - i < 0.5 && i > 0) T.lerp(q.copy(L[i]).sub(L[i - 1]), 0.5 - (f - i)); T.normalize(); X.addScaledVector(T, -X.dot(T)); if (X.lengthSq() < 1e-6) X.set(T.y, T.z, T.x).addScaledVector(T, -(T.y * T.x + T.z * T.y + T.x * T.z)); X.normalize(); Y.crossVectors(T, X); const R = r(v, j); for (let a = 0; a < this.nu; a++) { const an = a / this.nu * TAU, c = Math.cos(an) * R, s = Math.sin(an) * R * flat; this.p(a, j, p.x + X.x * c + Y.x * s, p.y + X.y * c + Y.y * s, p.z + X.z * c + Y.z * s); } }
    this.flush(); return this;
  }
  dispose() { this.m.removeFromParent(); this.net.dispose(); this.tint.dispose(); this.m.geometry.dispose(); this.mat.dispose(); }
}

// ---------------------------------------------------------------- threads
const SV = `attribute vec3 ia; attribute vec3 ib; attribute vec3 ic; attribute vec4 iq; attribute vec2 iw; uniform float t; varying vec3 n; varying vec3 v; varying vec4 k;
  void main() {
    float u = position.y, w = 1.0 - u, an = position.x; vec3 d = ib - ia, e = ic - ia, X = cross(d, e); float L = length(d) + 0.01; if (dot(X, X) < 1.0) X = cross(d, abs(d.y) < 0.9 * L ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)); X = normalize(X);
    vec3 p = w * w * ia + 2.0 * w * u * ic + u * u * ib, T = normalize(2.0 * w * e + 2.0 * u * (ib - ic) + vec3(0.0001)), Y = normalize(cross(T, X));
    p += (X * sin(t * 61.0 + iq.w) + Y * sin(t * 53.0 + iq.w * 1.7)) * sin(u * 3.14159) * iw.x * (1.0 + 0.5 * sin(u * 12.0));
    float r = mix(iq.x, iq.y, u); vec3 N = X * cos(an) + Y * sin(an); n = N; k = vec4(an / 6.28318 * 3.0 + u * L / (r * 5.0 + 3.0), iq.z, u, iw.y); vec4 W = modelMatrix * vec4(p + N * r, 1.0); v = cameraPosition - W.xyz; gl_Position = projectionMatrix * viewMatrix * W; }`;
const SF = `varying vec3 n; varying vec3 v; varying vec4 k; uniform vec3 sun; uniform vec3 fog; uniform float t; uniform vec3 cA; uniform vec3 cB;
  void main() { vec3 m = normalize(n), e = normalize(v); if (k.w > 0.0 && k.z > k.w) discard; float s = k.x, fw = fwidth(s), y = abs(fract(s) - 0.5), g = smoothstep(0.28, 0.46, y) * (1.0 - smoothstep(0.25, 0.7, fw)), f = 1.0 - max(0.0, dot(m, e)), d = smoothstep(-0.15, 0.25, dot(m, sun));
    vec3 cold = mix(cA, cB, d) * (1.0 - 0.42 * g); cold = mix(cold, cB * 1.3 + 0.12, f * f * 0.45); float h = k.y * (0.93 + 0.07 * sin(t * 9.0 + k.x * 0.7)); vec3 hot = mix(mix(vec3(0.72, 0.12, 0.05), vec3(1.0, 0.46, 0.10), smoothstep(0.0, 0.6, h)), vec3(1.0, 0.86, 0.46), smoothstep(0.55, 1.0, h) * (1.0 - 0.55 * f)) * (1.0 - 0.34 * g);
    gl_FragColor = vec4(mix(cold, hot, smoothstep(0.02, 0.30, h)), 1.0); }`;
export class Yarn {
  constructor(root, max = 60, { S = 6, M = 16, sun = [0.3, 0.9, -0.3], cold = [[0.10, 0.19, 0.42], [0.36, 0.58, 0.88]] } = {}) {
    const p = [], ix = []; for (let i = 0; i <= M; i++) for (let j = 0; j <= S; j++) p.push(j / S * TAU, i / M, 0); for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); this.max = max; this.n = 0; for (const [k, w] of [['a', 3], ['b', 3], ['c', 3], ['q', 4], ['w', 2]]) { const A = (this[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * w), w)); A.setUsage(THREE.DynamicDrawUsage); g.setAttribute('i' + k, A); }
    g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(V3(), 1e6); this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: 0 }, sun: { value: V3(...sun).normalize() }, fog: { value: V3() }, cA: { value: V3(...cold[0]) }, cB: { value: V3(...cold[1]) } }, vertexShader: SV, fragmentShader: SF })); this.m.frustumCulled = false; this.m.userData.noShadow = true; this.m.visible = false; root.add(this.m); this._c = V3();
  }
  clear() { this.n = 0; }
  // from a to b, r0 and r1 thick; heat 0 (cold, blue) to 1; sag: how far its middle hangs (or c, a place it goes by way of); hum: how far it swings when plucked; to: only so much of it is there
  add(a, b, r0 = 9, r1 = r0, heat = 0, sag = 0, hum = 0, to = 0, c = null) { const i = this.n; if (i >= this.max) return; this.n++; const m = c || this._c.copy(a).add(b).multiplyScalar(0.5); if (!c) m.y -= sag; this.a.setXYZ(i, a.x, a.y, a.z); this.b.setXYZ(i, b.x, b.y, b.z); this.c.setXYZ(i, m.x, m.y, m.z); this.q.setXYZW(i, r0, r1, heat, i * 1.7); this.w.setXY(i, hum, to); }
  flush(time) { this.m.visible = this.n > 0; this.m.geometry.instanceCount = this.n; if (!this.n) return; for (const k of 'abcqw') this[k].needsUpdate = true; this.m.material.uniforms.t.value = time % 1000; }
  dispose() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}
