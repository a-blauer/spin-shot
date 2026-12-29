// (NOTES 549) Living mold. A skin here is many pieces that grow out of a net of points (a smooth surface through nu by nv of them, worked out where it is drawn). One draw to a skin,
// however many pieces. The floor of the Heart, and what the Mother Mold grows in the likeness of the Behemoths. (Until 548 it was knitting, until 549 her gown, mantle and arms as well.)
//   look: 'round' rounds of mold that lap over one another like tiles, dark in the middle, blue, a pale ring, and the white they grow by (band 1: the bands of a bracket on a trunk);
//         'cord' threads of it side by side, thick as an arm, that wind round (wind: how many times over its length); 'fuzz' tufts
//   C: the points, [x, y, z] each, row by row from where it was begun (v 0) to where it ends (v 1); put them where you like and flush()
//   tint: a colour for every piece (paint); one with no colour is not there, and where it is BARE there is only the felt of that colour and no round on it
//   cut(n): only the first n pieces are there. The rest has withered: that is how it all comes to nothing
// Sprout: mushrooms that stand on a skin and go where it goes. Thread: the threads themselves, each a curve, pale or still hot from the fire. All of them one draw.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { SORTS } from './sorts.js';

const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// the colours of it: the blue mold of the whole dragon (levels 21 to 23), and the browns of the brackets; and one of a list for a piece (c, r)
export const HUE = { deep: 0x2f4a68, blue: 0x486e98, mid: 0x658fb2, light: 0x90b2c8, teal: 0x4a8286, pale: 0xbdd2de, white: 0xe9ebe2, rust: 0xa4502c, brown: 0x7a5030, ochre: 0xc48c42, cream: 0xe2d0a8, red: 0xb8362a, night: 0x223a56 };
export const any = (L, c, r = 0) => L[Math.floor((Math.abs(Math.sin(c * 12.9898 + r * 78.233 + 0.7) * 43758.5453) % 1) * L.length)];
export const MOLD = 22, BARE = 0x1000000, SAT = { value: 1 };   // SAT: how strong its colours are, for all of it (in a warm light blue goes grey)

// ---------------------------------------------------------------- one piece. Across it x (a piece wide: -0.5 to 0.5), along it y (0 where it grows from, 1 where the next row does), off the skin z (in widths). uv: across (-1 to 1) and from its root (0) to its rim (1)
const GEO = {}, KIND = { round: 0, cord: 1, fuzz: 2, shelf: 3 };
function piece(look, low, down) {
  const key = look + (low ? 'l' : 'h') + (down ? 'd' : ''); if (GEO[key]) return GEO[key]; const P = [], N = [], T = [], F = [], K = KIND[look], add = (x, y, z, n, u, v) => { P.push(x, down ? y : 1 - y, z); N.push(n[0], down ? n[1] : -n[1], n[2]); T.push(u * 32, v * 32, MOLD * 256 + 8 + K * 16, 0); return P.length / 3 - 1; };
  if (look === 'round') {
    // a round of it, a cushion with a lobed edge that runs out in short hairs; under it the felt they all stand on (its uv: b below 0)
    const S = low ? 8 : 10, R = low ? [0.62, 1] : [0.45, 0.80, 1], L = (t) => 1 + 0.085 * Math.sin(t * 5 + 1.2) + 0.05 * Math.sin(t * 9 + 0.4), n0 = (t, r) => { const q = r * r * 0.75; return [Math.sin(t) * q, Math.cos(t) * q, 1 - 0.35 * r]; }, z = (r) => 0.05 + 0.20 * (1 - r ** 3);
    const c = add(0, 0.5, z(0), [0, 0, 1], 0, 0), ring = R.map((r, j) => { const M = j === R.length - 1 ? S * 2 : S; return Array.from({ length: M + 1 }, (_, i) => { const t = -Math.PI + TAU * i / M, k = L(t) * r * (M > S && i % 2 ? 0.88 : 1); return add(0.66 * k * Math.sin(t), 0.5 + 0.66 * k * Math.cos(t), z(r), n0(t, r), t / Math.PI, r); }); });
    for (let i = 0; i < S; i++) F.push(c, ring[0][i], ring[0][i + 1]); for (let j = 0; j + 1 < ring.length; j++) { const p = ring[j], q = ring[j + 1]; for (let i = 0; i < S; i++) if (q.length === p.length) F.push(p[i], q[i], p[i + 1], p[i + 1], q[i], q[i + 1]); else F.push(p[i], q[2 * i], q[2 * i + 1], p[i], q[2 * i + 1], p[i + 1], p[i + 1], q[2 * i + 1], q[2 * i + 2]); }
    { const b = P.length / 3; for (const [x, y] of [[-0.53, -0.04], [0.53, -0.04], [0.53, 1.04], [-0.53, 1.04]]) add(x, y, -0.03, [0, 0, 1], x, -4); F.push(b, b + 3, b + 1, b + 1, b + 3, b + 2); }
  } else if (look === 'shelf') {
    // a lobed leaf of it, held at the top: it lies on the row below and stands off at its rim, which is rolled under
    const S = low ? 8 : 12, R = low ? [0.5, 1] : [0.36, 0.72, 1], A = 1.95, L = (t) => 1 + 0.075 * Math.sin(t * 5 + 1.2) + 0.045 * Math.sin(t * 9 + 0.4), at = (t, r) => { const k = L(t) * r; return [0.76 * k * Math.sin(t), 0.20 + 1.30 * k * Math.cos(t), 0.05 + 0.40 * r * r * (0.42 + 0.58 * Math.cos(t * 0.8)) + 0.075 * r * r * Math.sin(t * 5 + 0.3)]; };
    const nrm = (t, r) => { const e = 0.03, p = at(t - e, r), q = at(t + e, r), a = at(t, Math.max(0.02, r - e)), b = at(t, r + e), u = q.map((x, i) => x - p[i]), v = b.map((x, i) => x - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, s = n[2] < 0 ? -1 : 1; return n.map((x) => x / l * s); };
    const c = add(...at(0, 0), [0, 0.1, 1], 0, 0), ring = R.map((r) => Array.from({ length: S + 1 }, (_, i) => { const t = -A + 2 * A * i / S; return add(...at(t, r), nrm(t, r), t / A, r); })), rim = Array.from({ length: S + 1 }, (_, i) => { const t = -A + 2 * A * i / S, p = at(t, 0.97), n = nrm(t, 1); return add(p[0], p[1], p[2] - 0.13, [n[0] * 0.3 + 0.8 * Math.sin(t), n[1] * 0.3 + 0.8 * Math.cos(t), 0.1], t / A, 1.02); });
    for (let i = 0; i < S; i++) F.push(c, ring[0][i], ring[0][i + 1]); for (let j = 0; j < ring.length; j++) { const p = ring[j], q = ring[j + 1] || rim; for (let i = 0; i < S; i++) F.push(p[i], q[i], p[i + 1], p[i + 1], q[i], q[i + 1]); }
  } else if (look === 'cord') { const S = low ? 4 : 6; for (const y of [0, 1]) for (let i = 0; i <= S; i++) { const a = Math.PI * i / S; add(-0.5 * Math.cos(a), y, 0.44 * Math.sin(a) - 0.06, [-Math.cos(a), 0, Math.sin(a) + 0.05], i / S * 2 - 1, y); } for (let i = 0; i < S; i++) F.push(i, i + S + 1, i + 1, i + 1, i + S + 1, i + S + 2); }
  else { // a tuft: blades that lean out and hang over
    for (const [x, y, w, l, o, t] of [[-0.30, 0.0, 0.17, 1.65, 0.62, -0.5], [0.06, -0.1, 0.19, 1.95, 0.80, 0.1], [0.36, 0.05, 0.16, 1.5, 0.55, 0.6], [-0.10, 0.45, 0.16, 1.5, 0.45, -0.2], [0.24, 0.5, 0.15, 1.6, 0.5, 0.3]].slice(0, low ? 3 : 5)) { const p = [0, 0.45, 1].map((q) => [x + t * 0.35 * q * q, y + l * q, 0.02 + o * Math.sin(q * 2.0) * 0.8, w * (1 - q) ** 0.7]), b = P.length / 3; for (const [j, q] of p.entries()) for (const e of j < 2 ? [-1, 0, 1] : [0]) add(q[0] + e * q[3], q[1], q[2] + (e ? 0 : q[3] * 0.6), [e * 0.8, -0.35 + 0.5 * j, 0.7], e, [0, 0.5, 1][j]); F.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5, b + 3, b + 6, b + 4, b + 4, b + 6, b + 5); }
    { const b = P.length / 3; for (const [x, y] of [[-0.52, -0.03], [0.52, -0.03], [0.52, 1.03], [-0.52, 1.03]]) add(x, y, -0.02, [0, 0, 1], 0, 0); F.push(b, b + 3, b + 1, b + 1, b + 3, b + 2); } }
  if (!down) for (let i = 0; i < F.length; i += 3) { const a = F[i]; F[i] = F[i + 1]; F[i + 1] = a; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aTex', new THREE.Float32BufferAttribute(T, 4)); g.setIndex(F); return (GEO[key] = g);
}
const HEAD = `
  uniform highp sampler2D uNet; uniform highp sampler2D uTint; uniform vec4 uKn; uniform vec4 uKo; uniform vec4 uKs; uniform vec4 uHeat; varying float vHot; varying float vCk; varying float vBr;
  vec4 bw(float f) { float g = 1.0 - f; return vec4(g * g * g, 3.0 * f * f * f - 6.0 * f * f + 4.0, 3.0 * g * g * g - 6.0 * g * g + 4.0, f * f * f) / 6.0; }
  vec4 bd(float f) { float g = 1.0 - f; return vec4(-g * g, 3.0 * f * f - 4.0 * f, -(3.0 * g * g - 4.0 * g), f * f) * 0.5; }
  float kh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uKo.w) * 43758.5453); }
  void knitAt(float u, float v, out vec3 p, out vec3 du, out vec3 dv) { float x = u * uKn.z, y = clamp(v, 0.0, 1.0) * uKn.w, i = floor(x), j = min(floor(y), uKn.w - 1.0), nx = float(textureSize(uNet, 0).x) - 3.0; if (uKo.x < 0.5) i = clamp(i, 0.0, uKn.z - 1.0); vec4 a = bw(x - i), b = bw(y - j), c = bd(x - i), d = bd(y - j); if (uKo.x > 0.5) i = mod(i, nx);
    p = du = dv = vec3(0.0); ivec2 o = ivec2(int(i), int(j)); for (int n = 0; n < 4; n++) { vec3 r = vec3(0.0), s = vec3(0.0); for (int m = 0; m < 4; m++) { vec3 q = texelFetch(uNet, o + ivec2(m, n), 0).xyz; r += q * a[m]; s += q * c[m]; } p += r * b[n]; du += s * b[n]; dv += r * d[n]; } du *= uKn.z; dv *= uKn.w; p += dv * (v - clamp(v, 0.0, 1.0)); }
`;
// uKs: how far every other row is moved over, how unlike each other they are, how often it winds round, which bands
const BODY = `
  float kc = mod(float(gl_InstanceID), uKn.x), kr = floor(float(gl_InstanceID) / uKn.x + 0.0001); vec4 kt = texelFetch(uTint, ivec2(int(kc), int(kr)), 0); vec3 kp, ku, kv; float kj = kh(vec2(kc, kr)), kq = kh(vec2(kr, kc + 7.0)); vCk = kj; vBr = step(kt.a, 0.9);
  vec2 k0 = position.xy; if (aTex.y > -32.0) { float a = (kq - 0.5) * 0.9 * uKs.y, c = cos(a), s = sin(a); k0 = vec2(c * k0.x - s * k0.y, s * k0.x + c * k0.y) * (1.0 + (kj - 0.5) * 1.1 * uKs.y) + vec2(kq - 0.5, kj - 0.5) * 0.6 * uKs.y; }
  { float kvv = (kr + k0.y) / uKn.y; knitAt((kc + 0.5 + uKs.x * mod(kr, 2.0) + k0.x) / uKn.x + uKs.z * kvv, kvv, kp, ku, kv); kv += ku * uKs.z; }
  float kw = max(length(ku) / uKn.x, 0.01), kl = max(length(kv) / uKn.y, 0.01), kz = min(kw, kl * 1.5) * uKo.y; vec3 kn = normalize(cross(ku, kv)) * uKo.z, ka = ku / (kw * uKn.x), kb = kv / (kl * uKn.y); vec4 p = vec4(kt.a < 0.5 || (kt.a < 0.9 && aTex.y > -32.0) ? vec3(0.0) : kp + kn * (position.z + (aTex.y > -32.0 ? 0.22 * uKs.y * fract(kj * 7.0) : 0.0)) * kz * (0.85 + 0.3 * kj), 1.0); vJ = 0.5;
  vHot = uHeat.z * smoothstep(uHeat.x, uHeat.y, kr + 0.6 * kj);
`;
// what every skin is drawn with: the toon shader, told where its pieces are and what mold looks like
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('mold: the toon shader has changed: ' + a.slice(0, 40)); return s.replace(a, b); };
const FLIP = 'if (!gl_FrontFacing) n = -n;\n        #ifdef LX_WALL';
function mat(o) {
  const m = toonMaterial({ vcol: false, carve: true, double: true }); m.userData.keep = false; Object.assign(m.uniforms, { uNet: { value: null }, uTint: { value: null }, uKn: { value: new THREE.Vector4() }, uKo: { value: new THREE.Vector4(o.closed ? 1 : 0, o.thick ?? 1, o.side ?? 1, o.seed ?? 3) }, uKs: { value: new THREE.Vector4(o.look === 'cord' ? 0 : 0.5, o.look === 'cord' ? 0 : o.wild ?? 0.35, o.wind ?? 0, o.band ?? 0) }, uHeat: { value: new THREE.Vector4(1e6, 1e6 + 1, 0, 0) }, uSat: SAT });
  let v = m.vertexShader; v = swap(v, 'void main() {', HEAD + 'void main() {'); v = swap(v, 'vec4 p = vec4(position, 1.0); vJ = 0.5;', BODY); v = swap(v, 'vec3 n = normal;', 'vec3 n = normalize(ka * normal.x + kb * normal.y + kn * normal.z);'); v = swap(v, 'vCol = vec3(1.0);', 'vCol = kt.rgb * (0.92 + 0.16 * kj);'); m.vertexShader = v;
  let f = m.fragmentShader; f = swap(f, 'void main() {\n        vec3 col = uColor * vCol;', `uniform vec4 uKs; uniform vec4 uHeat; uniform float uSat; varying float vHot; varying float vCk; varying float vBr;
      void main() { vec3 col = uColor * vCol; float kd = 0.0; bool under = dot(vN, cameraPosition - vW) < 0.0;
        { float kind = floor((vT.z - 5632.0) / 16.0), b = vT.y, s = vT.x, px = fwidth(b) + 0.004; vec3 k = col, wh = vec3(0.90, 0.92, 0.88);
          if (kind < 0.5) { if (b < -2.0) { float g = svn(vec3(vW * vec3(0.10, 0.045, 0.10))), g2 = svn(vec3(vW * 0.021)); col = k * mix(0.34 + 0.22 * g, (0.62 + 0.42 * g) * (0.86 + 0.28 * g2), vBr); }
            else { float st = fract(sin(floor(s * 17.0 + vCk * 60.0) * 12.9898) * 43758.5453), w = b + 0.030 * sin(s * 12.0 + vCk * 40.0) + 0.022 * sin(s * 23.0 + vCk * 90.0), g = svn(vec3(vW * 0.075)), g2 = svn(vec3(vW * 0.21));
              col = mix(k * 0.58, k * 0.95, smoothstep(0.18, 0.40, w + 0.25 * (g - 0.5))); col = mix(col, mix(k, wh, 0.34), smoothstep(0.50, 0.56 + px, w + 0.10 * (g - 0.5))); col = mix(col, wh, smoothstep(0.80, 0.86 + px, w + 0.16 * (st - 0.5))); col *= 1.0 + 0.16 * (g2 - 0.5) * (1.0 - smoothstep(0.02, 0.06, px)); } }
          else if (kind > 2.5) { float w = b + 0.030 * sin(s * 14.0 + vCk * 40.0) + 0.018 * sin(s * 31.0 + vCk * 90.0), g = svn(vec3(vW * 0.055)); if (under) { float r = abs(fract(s * 11.0) - 0.5), q = 1.0 - smoothstep(0.18, 0.6, fwidth(s * 11.0)); col = mix(vec3(0.80, 0.76, 0.66), k, 0.30) * mix(0.42, 0.98, smoothstep(0.1, 1.0, b)) * (1.0 - 0.32 * q * smoothstep(0.20, 0.38, r)); kd = 1.0; }
            else if (uKs.w < 0.5) { col = mix(k * 0.52, k, smoothstep(0.16, 0.16 + 0.05 + px, w)); col = mix(col, mix(k, wh, 0.40), smoothstep(0.52, 0.55 + px, w)); col = mix(col, k * 0.90, smoothstep(0.64, 0.67 + px, w)); col = mix(col, wh, smoothstep(0.78, 0.81 + px, w)); col *= 1.0 - 0.22 * step(w, 0.78) * smoothstep(0.62, 0.70, g) + 0.10 * step(w, 0.78) * smoothstep(0.36, 0.28, g); }
            else { float n = w * 5.0 + vCk * 0.7, i = floor(n), e = fract(n); vec3 c0 = k * (0.62 + 0.22 * fract(sin(i * 12.9 + 3.0) * 43758.5)) , c1 = mix(k, vec3(0.86, 0.66, 0.36), 0.45); vec3 a0 = mod(i, 3.0) < 0.5 ? k * 0.55 : mod(i, 3.0) < 1.5 ? c1 : k * 0.95; col = a0 * (1.0 - 0.22 * smoothstep(0.84, 1.0, e)); col = mix(col, vec3(0.86, 0.78, 0.60), smoothstep(0.90, 0.92 + px, w)); } }
          else if (kind < 1.5) { float w = abs(s); col = k * mix(1.12, 0.46, smoothstep(0.35, 0.98, w)); float r = abs(fract((s * 1.6 + b * 1.1) + vCk) - 0.5), q = 1.0 - smoothstep(0.2, 0.6, fwidth(s * 1.6 + b * 1.1)); col *= 1.0 - 0.14 * q * smoothstep(0.34, 0.46, r); }
          else { float r = abs(s); col = mix(k * 0.40, mix(k, wh, 0.80), smoothstep(0.05, 0.80, b)) * (1.0 - 0.20 * smoothstep(0.30, 0.95, r) * (1.0 - b)); if (b < 0.001) col = k * 0.34; } col = mix(vec3(dot(col, vec3(0.30, 0.55, 0.15))), col, uSat); }`);
  f = swap(f, FLIP, 'if (under) n = -n;\n        #ifdef LX_WALL');
  // what has just come off the fire is still alight
  f = swap(f, 'c += col * uGlow + blightGlow + litTint.rgb * gloss * band;', `c += col * uGlow + blightGlow + litTint.rgb * gloss * band;
        if (vHot > 0.0) { float hk = vHot * (0.88 + 0.12 * sin(uHeat.w * 5.0 + vW.x * 0.013 + vW.y * 0.021)); c = mix(c, mix(vec3(0.92, 0.22, 0.05), vec3(1.0, 0.80, 0.38), smoothstep(0.25, 1.0, hk)), min(1.0, hk * 1.3)); }`); m.fragmentShader = f; return m;
}
export class Mold {
  // cols, rows: how many pieces; nu, nv: how many points it is bent over; closed: it goes round and meets itself; low: plainer pieces; down: it was begun at the top; thick, side (which way is out), seed, wild (how unlike each other), look, band, wind
  constructor(root, o) {
    o.look ||= 'round'; this.o = o; this.cols = o.cols; this.rows = o.rows; this.nu = o.nu; this.nv = o.nv; this.closed = !!o.closed; this.C = new Float32Array(o.nu * o.nv * 3); const W = (this.W = o.nu + (o.closed ? 3 : 2)), H = (this.H = o.nv + 2);
    this.net = new THREE.DataTexture(new Float32Array(W * H * 4), W, H, THREE.RGBAFormat, THREE.FloatType); this.tint = new THREE.DataTexture(new Uint8Array(o.cols * o.rows * 4).fill(255), o.cols, o.rows); for (const t of [this.net, this.tint]) { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; }
    const s = piece(o.look, o.low, o.down), g = new THREE.InstancedBufferGeometry(); for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); g.setIndex(s.index); g.instanceCount = this.all = o.cols * o.rows; g.boundingSphere = new THREE.Sphere(V3(), 1e6);
    this.mat = mat(o); const U = this.mat.uniforms; U.uNet.value = this.net; U.uTint.value = this.tint; U.uKn.value.set(o.cols, o.rows, o.closed ? o.nu : o.nu - 1, o.nv - 1); this.m = new THREE.Mesh(g, this.mat); this.m.frustumCulled = false; this.m.userData.noShadow = true; root.add(this.m); this.n = this.all;
  }
  // point (i, j) of the net
  p(i, j, x, y, z) { const k = (j * this.nu + i) * 3; this.C[k] = x; this.C[k + 1] = y; this.C[k + 2] = z; }
  // f(col, row, u, v): a colour (0xrrggbb; + BARE), or null where there is none
  paint(f) { const d = this.tint.image.data; for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) { const k = (r * this.cols + c) * 4, q = f(c, r, (c + 0.5) / this.cols, (r + 0.5) / this.rows); if (q === null) { d[k + 3] = 0; continue; } d[k] = q >> 16 & 255; d[k + 1] = q >> 8 & 255; d[k + 2] = q & 255; d[k + 3] = q >= BARE ? 200 : 255; } this.tint.needsUpdate = true; return this; }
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
  // only the first n of its pieces (they are counted round by round from where it was begun)
  cut(n) { this.n = clamp(Math.floor(n), 0, this.all); this.m.geometry.instanceCount = this.n; this.m.visible = this.n > 0 && this.on !== false; return this; }
  // where the next one would go: the end that is still withering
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

// ---------------------------------------------------------------- what grows on it: g (a mushroom, its foot at 0, up along y) stands at every [u, v, how big, how it is turned, how far it leans to the ground's up (0 to 1)] of L. One draw. It is gone when the row it stands in is
// a handful of places for them: n, over v from v0 to v1, s0 to s1 big, leaning so far toward up; k: another handful
export const strew = (n, v0, v1, s0, s1, lean = 0.6, k = 0) => Array.from({ length: n }, (_, i) => { const h = (q) => { const x = Math.sin((i + 1) * 12.9898 * q + k * 7.77 + q) * 43758.5453; return x - Math.floor(x); }; return [((i + 0.75 * (h(1) - 0.5) + 0.31 * k) / n + 1) % 1, v0 + (v1 - v0) * h(2), s0 + (s1 - s0) * h(3) ** 1.4, h(4) * TAU, lean]; });
export class Sprout {
  constructor(root, skin, g, L, m) {
    this.skin = skin; const q = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.instanceCount = L.length; q.boundingSphere = new THREE.Sphere(V3(), 1e6); q.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(([u, v, s, t]) => [u, v, s, t])), 4)); q.setAttribute('iL', new THREE.InstancedBufferAttribute(new Float32Array(L.map((l) => l[4] ?? 0.5)), 1));
    this.mat = m; const U = m.uniforms, S = skin.mat.uniforms; U.uNet = S.uNet; U.uKn = S.uKn; U.uKo = S.uKo; U.uCutN = { value: 1 }; let v = m.vertexShader; v = swap(v, 'void main() {', 'attribute vec4 iS; attribute float iL; uniform highp sampler2D uTint; uniform float uCutN; ' + HEAD.replace(/uniform highp sampler2D uTint;|uniform vec4 uKs;|uniform vec4 uHeat;|varying float vHot;|varying float vCk;|varying float vBr;/g, '') + 'void main() {');
    v = swap(v, 'vec4 p = vec4(position, 1.0); vJ = 0.5;', `vec3 kp, ku, kv; knitAt(iS.x, iS.y, kp, ku, kv); vec3 kn = normalize(cross(ku, kv)) * uKo.z, kY = normalize(mix(kn, vec3(0.0, 1.0, 0.0), iL)), kX = normalize(cross(kY, normalize(kv))), kZ = cross(kX, kY); { float c = cos(iS.w), s = sin(iS.w); vec3 a = kX * c + kZ * s; kZ = kZ * c - kX * s; kX = a; } float ks = iS.z * step(iS.y, uCutN); vec4 p = vec4(kp + (kX * position.x + kY * position.y + kZ * position.z) * ks, 1.0); vJ = 0.5;`); v = swap(v, 'vec3 n = normal;', 'vec3 n = normalize(kX * normal.x + kY * normal.y + kZ * normal.z);'); m.vertexShader = v;
    this.m = new THREE.Mesh(q, m); this.m.frustumCulled = false; this.m.userData.noShadow = true; root.add(this.m);
  }
  tick() { this.m.visible = this.skin.m.visible; this.mat.uniforms.uCutN.value = this.skin.n >= this.skin.all ? 2 : this.skin.n / this.skin.all; }
  dispose() { this.m.removeFromParent(); this.m.geometry.dispose(); this.mat.dispose(); }
}

// ---------------------------------------------------------------- threads
const SV = `attribute vec3 ia; attribute vec3 ib; attribute vec3 ic; attribute vec4 iq; attribute vec2 iw; uniform float t; varying vec3 n; varying vec3 v; varying vec4 k;
  void main() {
    float u = position.y, w = 1.0 - u, an = position.x; vec3 d = ib - ia, e = ic - ia, X = cross(d, e); float L = length(d) + 0.01; if (dot(X, X) < 1.0) X = cross(d, abs(d.y) < 0.9 * L ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)); X = normalize(X);
    vec3 p = w * w * ia + 2.0 * w * u * ic + u * u * ib, T = normalize(2.0 * w * e + 2.0 * u * (ib - ic) + vec3(0.0001)), Y = normalize(cross(T, X));
    p += (X * sin(t * 61.0 + iq.w) + Y * sin(t * 53.0 + iq.w * 1.7)) * sin(u * 3.14159) * iw.x * (1.0 + 0.5 * sin(u * 12.0));
    float r = mix(iq.x, iq.y, u); vec3 N = X * cos(an) + Y * sin(an); n = N; k = vec4(an / 6.28318 * 2.0 + 0.5 * sin(u * 9.0 + iq.w) + u * L / (r * 60.0 + 90.0), iq.z, u, iw.y); r *= 1.0 + 0.16 * sin(u * 23.0 + iq.w * 1.3) + 0.10 * sin(u * 41.0 + iq.w * 2.1);   /* it is grown, not spun: uneven, its streaks run along it */ vec4 W = modelMatrix * vec4(p + N * r, 1.0); v = cameraPosition - W.xyz; gl_Position = projectionMatrix * viewMatrix * W; }`;
const SF = `varying vec3 n; varying vec3 v; varying vec4 k; uniform vec3 sun; uniform vec3 fog; uniform float t; uniform vec3 cA; uniform vec3 cB;
  void main() { vec3 m = normalize(n), e = normalize(v); if (k.w > 0.0 && k.z > k.w) discard; float s = k.x, fw = fwidth(s), y = abs(fract(s) - 0.5), g = smoothstep(0.28, 0.46, y) * (1.0 - smoothstep(0.25, 0.7, fw)), f = 1.0 - max(0.0, dot(m, e)), d = smoothstep(-0.15, 0.25, dot(m, sun));
    vec3 cold = mix(cA, cB, d) * (1.0 - 0.42 * g); cold = mix(cold, cB * 1.3 + 0.12, f * f * 0.45); float h = k.y * (0.93 + 0.07 * sin(t * 9.0 + k.x * 0.7)); vec3 hot = mix(mix(vec3(0.72, 0.12, 0.05), vec3(1.0, 0.46, 0.10), smoothstep(0.0, 0.6, h)), vec3(1.0, 0.86, 0.46), smoothstep(0.55, 1.0, h) * (1.0 - 0.55 * f)) * (1.0 - 0.34 * g);
    gl_FragColor = vec4(mix(cold, hot, smoothstep(0.02, 0.30, h)), 1.0); }`;
export class Thread {
  constructor(root, max = 60, { S = 6, M = 16, sun = [0.3, 0.9, -0.3], cold = [[0.26, 0.36, 0.52], [0.80, 0.87, 0.90]] } = {}) {
    const p = [], ix = []; for (let i = 0; i <= M; i++) for (let j = 0; j <= S; j++) p.push(j / S * TAU, i / M, 0); for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); this.max = max; this.n = 0; for (const [k, w] of [['a', 3], ['b', 3], ['c', 3], ['q', 4], ['w', 2]]) { const A = (this[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * w), w)); A.setUsage(THREE.DynamicDrawUsage); g.setAttribute('i' + k, A); }
    g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(V3(), 1e6); this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: 0 }, sun: { value: V3(...sun).normalize() }, fog: { value: V3() }, cA: { value: V3(...cold[0]) }, cB: { value: V3(...cold[1]) } }, vertexShader: SV, fragmentShader: SF })); this.m.frustumCulled = false; this.m.userData.noShadow = true; this.m.visible = false; root.add(this.m); this._c = V3();
  }
  clear() { this.n = 0; }
  // from a to b, r0 and r1 thick; heat 0 (cold, pale) to 1; sag: how far its middle hangs (or c, a place it goes by way of); hum: how far it swings when plucked; to: only so much of it is there
  add(a, b, r0 = 9, r1 = r0, heat = 0, sag = 0, hum = 0, to = 0, c = null) { const i = this.n; if (i >= this.max) return; this.n++; const m = c || this._c.copy(a).add(b).multiplyScalar(0.5); if (!c) m.y -= sag; this.a.setXYZ(i, a.x, a.y, a.z); this.b.setXYZ(i, b.x, b.y, b.z); this.c.setXYZ(i, m.x, m.y, m.z); this.q.setXYZW(i, r0, r1, heat, i * 1.7); this.w.setXY(i, hum, to); }
  flush(time) { this.m.visible = this.n > 0; this.m.geometry.instanceCount = this.n; if (!this.n) return; for (const k of 'abcqw') this[k].needsUpdate = true; this.m.material.uniforms.t.value = time % 1000; }
  dispose() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}

// ================================================================ (NOTES 550) anything at all, grown again in mold: what was light and dark in it is light and dark mold, rounds of it stand all over it, and what was alight in it glows.
// m: a toonMaterial; cell: how far apart the rounds stand, in the thing's own measure; lift: how much lighter (what was painted dark); rest: it bends, and carries where its corners were before (aRest)
export const moldy = (m, cell = 240, rest = false, lift = 1) => {
  const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('moldy: the toon shader has changed: ' + a.slice(0, 40)); return s.replace(a, b); }; m.uniforms.uCell = { value: new THREE.Vector2(cell, lift) }; m.vertexShader = swap(m.vertexShader, 'void main() {', `${rest ? 'attribute vec3 aRest; ' : ''}varying vec3 vRst; void main() { vRst = ${rest ? 'aRest' : 'position'};`);
  m.fragmentShader = swap(m.fragmentShader, 'void main() {\n        vec3 col = uColor * vCol;', `varying vec3 vRst; uniform vec2 uCell; vec3 mh3(vec3 p) { return fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 43758.5453); }
      vec3 inMold(vec3 c, vec3 g, out float hot) {
        float l = min(1.0, dot(c, vec3(0.30, 0.55, 0.15)) * uCell.y); hot = smoothstep(0.55, 0.80, c.r) * smoothstep(0.34, 0.52, c.g) * (1.0 - smoothstep(0.16, 0.34, c.b)); vec3 k = mix(vec3(0.055, 0.125, 0.165), vec3(0.17, 0.35, 0.43), smoothstep(0.03, 0.30, l)); k = mix(k, vec3(0.60, 0.74, 0.76), smoothstep(0.30, 0.86, l));
        g += 0.10 * sin(g.yzx * 7.0) + 0.05 * sin(g.zxy * 17.0); vec3 b = floor(g - 0.5); float px = fwidth(g.x) + fwidth(g.y) + fwidth(g.z), best = 9.0, id = 0.0; for (int i = 0; i < 8; i++) { vec3 o = b + vec3(float(i & 1), float((i >> 1) & 1), float(i >> 2)), h = mh3(o); if (h.x > 0.62) continue; float q = length(g - o - 0.5 - 0.22 * (h - 0.5)) / (0.20 + 0.24 * h.y); if (q < best) { best = q; id = h.z; } }
        if (best < 1.0) { vec3 t = id > 0.66 ? vec3(0.26, 0.47, 0.40) : id > 0.33 ? vec3(0.20, 0.38, 0.52) : vec3(0.30, 0.47, 0.56); float s = 0.55 + 0.75 * l, a = 0.03 + px; vec3 r = mix(t * 0.45, t, smoothstep(0.18, 0.40, best)); r = mix(r, vec3(0.74, 0.79, 0.76), smoothstep(0.80 - a, 0.80 + a, best)); k = mix(r * s, k, smoothstep(1.0 - a, 1.0, best)); } return k; }
      void main() {
        vec3 col = uColor * vCol; float kHot = 0.0; col = inMold(col, vRst / uCell.x, kHot);`); m.fragmentShader = swap(m.fragmentShader, 'c += col * uGlow + blightGlow + litTint.rgb * gloss * band;', 'c += col * uGlow + blightGlow + litTint.rgb * gloss * band; c = mix(c, vec3(1.0, 0.60, 0.16), kHot);'); return m;
};
SORTS.push(() => { const g = new THREE.PlaneGeometry(1, 1); return [new THREE.Mesh(g, moldy(toonMaterial({ vcol: true, carve: true, hewn: 2, double: true }))), new THREE.Mesh(g, moldy(toonMaterial({ vcol: true, double: true }))), new THREE.Mesh(g, moldy(toonMaterial({ vcol: true, carve: true, double: true }), 270, true))]; });
