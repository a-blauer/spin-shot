// (NOTES 518, 549) What moves in the dragon's heart (level 24), whoever moves it: the beat of it and the light in the seams; the felt of mold that lies over the whole floor and hangs
// before the north door, which burns away; what grows on it by the wall; the ember; the strings, which sound when they are shot; the leaves of the north door. Who is hurt by what is the fight's (mothermold.js).
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { stone, stoneMat } from './stone.js';
import { Thread } from './mold.js';
import * as H from './props_heart.js';
import { HR, NF, DOOR_R, DOOR_Z, STRINGS, EMBER, bowl, TAU, DG, lerp, clamp, sst, wv } from './heartshape.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), _p = V3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = V3();
const mesh = (pair, mat) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; return new THREE.Mesh(g, mat); }, geoOf = (pair) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; return g; };

// ---------------------------------------------------------------- the beat: lub, dub, and a rest. k: how far it is swollen just now; the period is by the act
export class Beat {
  constructor() { this.p = 3.4; this.want = 3.4; this.u = 0.4; this.k = 0; this.n = 0; this.hit = 0; }
  tick(dt, on) { this.p += clamp(this.want - this.p, -dt * 0.5, dt * 0.5); const was = this.u; this.u += dt / this.p; this.hit = 0; const b2 = 0.42 / this.p; if (this.u >= 1) { this.u -= 1; this.n++; this.hit = 1; if (on) on(1, this.n); } else if (was < b2 && this.u >= b2) { this.hit = 0.6; if (on) on(0.6, this.n); } const t = this.u * this.p; this.k = Math.exp(-t * 3.4) * Math.min(1, t / 0.05) + 0.7 * (t > 0.42 ? Math.exp(-(t - 0.42) * 3.2) * Math.min(1, (t - 0.42) / 0.05) : 0); return this.k; }
}

// ---------------------------------------------------------------- the light behind the folds
export class Seams {
  constructor(F) {
    this.m = new THREE.InstancedMesh(geoOf(H.seam()), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { k: { value: 0 }, u: { value: 0 }, warm: { value: 0 }, t: { value: 0 }, fog: { value: V3(0.2, 0.1, 0.12) } }, vertexShader: 'varying float h; varying float s; varying float d; void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); h = position.y / 3200.0; s = instanceMatrix[0][0] * 7.0 + instanceMatrix[0][2] * 5.0; d = distance(w.xyz, cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform float k; uniform float u; uniform float warm; uniform float t; uniform vec3 fog; varying float h; varying float s; varying float d; void main() { float w = exp(-pow((h - u * 1.5) * 3.2, 2.0)), b = 0.20 + 0.16 * warm + 0.50 * k * (1.0 - 0.4 * h) + 0.42 * w + 0.05 * sin(t * 3.0 + s + h * 12.0); vec3 c = mix(vec3(0.50, 0.06, 0.03), vec3(1.0, 0.42, 0.10), smoothstep(0.1, 0.65, b)); c = mix(c, vec3(1.0, 0.86, 0.50), smoothstep(0.55, 1.15, b)); c = mix(c, mix(c, fog, 0.5), smoothstep(1500.0, 7000.0, d) * 0.55); gl_FragColor = vec4(c, 1.0); }' }), NF);
    let n = 0; for (let k = 0; k < NF; k++) { const a = (k + 0.5) / NF * TAU, x = Math.sin(a), y = Math.cos(a); if (Math.abs(x) < 0.40 && Math.abs(y) > 0.9) { if (Math.abs(x) < 0.32) continue; } this.m.setMatrixAt(n++, _m.compose(F.w(0, 0, 0), _q.setFromAxisAngle(UP, a), _s.set(1, 1, 1))); } this.m.count = n; this.m.frustumCulled = false; this.m.userData.noShadow = true; F.root.add(this.m); this.warm = 0; this.want = 0;
  }
  tick(dt, time, B) { this.warm += clamp(this.want - this.warm, -dt * 0.6, dt * 0.6); const U = this.m.material.uniforms; U.k.value = B.k; U.u.value = B.u * B.p / 1.1; U.t.value = time; U.warm.value = this.warm; }
}

// ================================================================ the felt: blue mold over all of the floor, drawn up into pale cords as it is between the ribs outside (level 23), and rounds of it, white at the edge. Worked out where it is drawn; no picture
export const CR = 3540;
const FELT = `
  float ch2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  vec2 ch22(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
  float vn2(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(ch2(i), ch2(i + vec2(1.0, 0.0)), f.x), mix(ch2(i + vec2(0.0, 1.0)), ch2(i + vec2(1.0, 1.0)), f.x), f.y); }
  // the two nearest of some points strewn about: how far, and the way from one to the other
  vec2 near2(vec2 g, out vec2 to) { vec2 ip = floor(g), f = g - ip, r1 = vec2(0.0), r2 = vec2(0.0); float d1 = 9.0, d2 = 9.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)), r = o + 0.12 + 0.76 * ch22(ip + o) - f; float d = dot(r, r); if (d < d1) { d2 = d1; r2 = r1; d1 = d; r1 = r; } else if (d < d2) { d2 = d; r2 = r; } } to = normalize(r2 - r1 + 1e-4); return sqrt(vec2(d1, d2)); }
  // p: where. Gives the colour; b: how its surface leans, along p
  vec3 feltAt(vec2 p, out vec2 b) {
    float px = max(length(dFdx(p)), length(dFdy(p))); b = vec2(0.0); vec2 w = p + 90.0 * (vec2(vn2(p * 0.0042 + 3.0), vn2(p * 0.0042 + 9.0)) - 0.5); vec2 to; vec2 d = near2(w / 610.0, to); float e = (d.y - d.x) * 305.0, m = vn2(p * 0.0016 + 20.0), fz = vn2(p * 0.050) * 0.6 + vn2(p * 0.13) * 0.4, fn = 1.0 - smoothstep(4.0, 14.0, px);
    vec3 deep = mix(vec3(0.115, 0.175, 0.245), vec3(0.105, 0.195, 0.215), m), mid = mix(vec3(0.21, 0.31, 0.41), vec3(0.20, 0.34, 0.36), m), pale = vec3(0.50, 0.575, 0.60); vec3 c = mix(mid, deep, smoothstep(20.0, 210.0, e)); c *= 1.0 + 0.55 * (fz - 0.5) * fn;
    { float a0 = vn2(w * 0.0085 + 11.0) - 0.5, a1 = vn2(w * 0.0105 + 47.0) - 0.5, wa = max(fwidth(a0), 1e-5), wb = max(fwidth(a1), 1e-5), k = max(1.0 - smoothstep(3.0, 4.5 + px, abs(a0) / wa * px), 0.7 * (1.0 - smoothstep(2.2, 3.6 + px, abs(a1) / wb * px))) * (1.0 - smoothstep(5.0, 13.0, px)); c = mix(c, mix(mid, pale, 0.55), 0.62 * k); }   // threads, thin ones, that wander all over it
    { float wd = 21.0 + 13.0 * vn2(p * 0.011 + 5.0), k = 1.0 - smoothstep(wd - 1.0, wd + 1.5 + px, e); float s = abs(fract(dot(p, vec2(-to.y, to.x)) * 0.012 + e * 0.045) - 0.5); c *= 1.0 - 0.40 * (1.0 - smoothstep(wd, wd + 26.0, e)); c = mix(c, pale * (0.92 + 0.16 * fz) * (1.0 - 0.18 * fn * smoothstep(0.34, 0.46, s)), k); b = mix(b, -to * clamp(e / wd, 0.0, 1.0) * 0.85, k); }
    // the rounds: great ones, and small ones between them
    for (int l = 0; l < 2; l++) { float Z = l == 0 ? 360.0 : 930.0, o0 = l == 0 ? 113.0 : 40.0; if (l == 0 && px > 9.0) continue; vec2 g = p / Z, ip = floor(g), f = g - ip; float best = 9.0, id = 0.0; vec2 bv = vec2(0.0); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)), h = ch22(ip + o + o0); float on = ch2(ip + o + o0 + 31.0); if (on < (l == 0 ? 0.52 : 0.30)) continue; vec2 r = (f - o - 0.22 - 0.56 * h) * Z; float R = Z * mix(0.12, 0.32, on * on), a = atan(r.y, r.x), q = length(r) / (R * (1.0 + 0.075 * sin(a * 5.0 + on * 40.0) + 0.045 * sin(a * 9.0 + on * 90.0))) + 0.05 * (vn2(p * 0.045) - 0.5); if (q < best) { best = q; id = on; bv = r; } }
      if (best < 1.16) { float q = best + 0.05 * (fz - 0.5), aa = 0.012 + px * (l == 0 ? 0.010 : 0.004); vec3 k = id > 0.86 ? vec3(0.34, 0.50, 0.46) : id > 0.6 ? vec3(0.27, 0.41, 0.54) : vec3(0.37, 0.49, 0.58), wh = vec3(0.74, 0.77, 0.74); vec3 rc = mix(k * 0.48, k * 0.92, smoothstep(0.16, 0.36, q)); rc = mix(rc, mix(k, wh, 0.40), smoothstep(0.52, 0.56 + aa, q)); rc = mix(rc, k * 0.90, smoothstep(0.66, 0.70 + aa, q)); rc = mix(rc, wh, smoothstep(0.84, 0.87 + aa, q)); rc *= 1.0 + 0.30 * (fz - 0.5) * fn;
        c *= 1.0 - 0.45 * (1.0 - smoothstep(1.0, 1.16, best)); float in_ = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, best); c = mix(c, rc, in_); b = mix(b, normalize(bv + 1e-3) * 0.75 * smoothstep(0.62, 1.0, best), in_); } }
    return c; }`;
// flat, its cords and rounds drawn and not built. hang: it hangs (across x, down y) and does not lie round the middle; skin: it is lifted off the floor (Skin, below)
function feltMat(hang, skin = false) {
  const m = toonMaterial({ double: true }); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; m.uniforms.uCl = { value: new THREE.Vector4(CR, 0, 0, 0) }; m.uniforms.uCc = { value: V3() }; if (skin) { m.uniforms.uGr = { value: new THREE.Vector4(0, 0, 1e5, 0) }; m.uniforms.uDr = { value: new THREE.Vector2(1, 0) }; m.vertexShader = m.vertexShader.replace('void main() {', 'attribute vec2 aFlat; varying vec2 vFl; void main() { vFl = aFlat;'); } const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('felt: the toon shader has changed: ' + a.slice(0, 40)); return s.replace(a, b); }; let f = m.fragmentShader;
  f = swap(f, 'void main() {\n        vec3 col = uColor * vCol;', `uniform vec4 uCl; uniform vec3 uCc; ${skin ? 'uniform vec4 uGr; uniform vec2 uDr; varying vec2 vFl;' : ''} ${FELT}
      void main() { vec3 col = uColor * vCol, kN = vec3(0.0); float kHot = 0.0;
        { vec2 p = ${skin ? 'vFl' : hang ? 'vec2(vW.x - uCc.x, uCc.y - vW.y)' : 'vW.xz - uCc.xz'}, b; float rb${skin ? ', eg = 1e4' : ''};
          ${hang ? 'float lo = uCl.x - 150.0 + 90.0 * sin(p.x * 0.012 + 1.0) + 55.0 * sin(p.x * 0.031) - 60.0 * abs(sin(p.x * 0.052)); if (p.y > lo) discard; float hx = 0.5 * uCl.w - 40.0 - 60.0 * abs(sin(p.y * 0.0061 + 0.6 * sign(p.x))) - 26.0 * sin(p.y * 0.033) - 300.0 * pow(clamp(1.0 - p.y / 420.0, 0.0, 1.0), 2.0) - 260.0 * pow(clamp((p.y - lo + 620.0) / 620.0, 0.0, 1.0), 2.0); if (abs(p.x) > hx || p.y < 26.0 + 30.0 * sin(p.x * 0.021)) discard; rb = uCl.x - p.y + 44.0 * sin(p.x * 0.019) + 26.0 * sin(p.x * 0.051 + 2.0);' : 'float r = length(p), a = atan(p.y, p.x); if (r > uCl.x + 34.0 * sin(a * 23.0) + 20.0 * sin(a * 61.0) - 40.0) discard; rb = r + 70.0 * sin(a * 9.0 + 1.0) + 40.0 * sin(a * 23.0) + 16.0 * sin(a * 71.0);'} ${skin ? 'rb = 1e5; { vec2 q = p - uGr.xy; float w = atan(q.y, q.x), t = dot(p, vec2(-uDr.y, uDr.x)); eg = min(uGr.z - length(q) + 70.0 * sin(w * 9.0 + 1.0) + 40.0 * sin(w * 23.0) + 16.0 * sin(w * 71.0), dot(p, uDr) - 40.0 - 26.0 * sin(t * 0.0121) - 15.0 * sin(t * 0.041)); if (eg < 0.0) discard; }' : ''}
          if (rb < uCl.y) discard; col = feltAt(${hang ? 'p * vec2(1.0, 0.62)' : 'p'}, b); ${hang ? 'col = mix(col, vec3(0.66, 0.70, 0.70), smoothstep(lo - 46.0, lo - 30.0, p.y));' : ''} col = mix(vec3(dot(col, vec3(0.30, 0.55, 0.15))), col, uCl.z);
          ${skin ? 'col = mix(col, vec3(0.72, 0.76, 0.75), 1.0 - smoothstep(16.0, 24.0, eg)); if (!gl_FrontFacing) col = mix(col, vec3(0.20, 0.11, 0.13), 0.72);' : ''} kN = ${hang ? 'vec3(b.x, -b.y, 0.0)' : 'vec3(b.x, 0.0, b.y)'}; float e = rb - uCl.y; if (uCl.y > 1.0) { kHot = 1.0 - smoothstep(0.0, 120.0, e); col *= mix(0.16, 1.0, smoothstep(40.0, 380.0, e)); } }`);
  f = swap(f, 'vec3 n = normalize(vN);', 'vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; n = normalize(n + kN);'); f = swap(f, 'c += col * uGlow + blightGlow + litTint.rgb * gloss * band;', 'c += col * uGlow + blightGlow + litTint.rgb * gloss * band; c = mix(c, mix(vec3(0.95, 0.26, 0.05), vec3(1.0, 0.82, 0.40), kHot * kHot), smoothstep(0.02, 0.5, kHot));'); m.fragmentShader = f; return m;
}
export class Felt {
  constructor(F) {
    this.F = F; const nr = 26, na = 96, P = [], ix = []; for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const r = lerp(180, CR + 40, j / nr), a = i / na * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r; P.push(x, bowl(x, y) + 3, y); } for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); this.mat = feltMat(false); this.m = new THREE.Mesh(g, this.mat); this.m.position.copy(F.w(0, 0, 0)); this.m.userData.noShadow = true; F.root.add(this.m); this.mat.uniforms.uCc.value.copy(this.m.position); this.r = 0; this.want = 0; this.v = 900; this.sat = 0.8;
    // and the piece of it before the north door
    { const W = 1720, Hh = 2060, nx = 26, ny = 20, Q = [], jx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx - 0.5, v = j / ny; Q.push(u * W, -v * Hh, 60 * Math.sin(u * 26) * (0.25 + 0.75 * v) - 130 * Math.sin(v * 2.2) * 0.4 - 40 * v); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; jx.push(a, b, a + 1, b, b + 1, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); q.setIndex(jx); q.computeVertexNormals(); this.mat2 = feltMat(true); this.c = new THREE.Mesh(q, this.mat2); this.c.position.copy(F.w(0, HR - 330, 2070)); this.c.userData.noShadow = true; F.root.add(this.c); this.mat2.uniforms.uCc.value.copy(this.c.position); this.mat2.uniforms.uCl.value.set(Hh, 0, 0, W); this.h = 0; this.wantH = 0; }
  }
  // burn it away from the middle out to r (all of it: CR + 200), so fast; from the door as well
  burn(r, v = 900, door = false) { this.want = Math.max(this.want, r); this.v = v; if (door) this.wantH = 2300; }
  set(r, door = false) { this.want = this.r = r; if (door) this.h = this.wantH = 2300; }
  tick(dt, time) {
    if (this.r < this.want) { const F = this.F, r0 = this.r; this.r = Math.min(this.want, this.r + this.v * dt); this.jt = (this.jt || 0) + dt * Math.min(90, r0 * 0.03 + 12); while (this.jt > 1) { this.jt -= 1; const a = Math.random() * TAU, x = Math.cos(a) * this.r, y = Math.sin(a) * this.r; if (this.r > CR) break; F.g.fx.add({ pos: F.w(x, y, 20 + bowl(x, y)), vel: V3((Math.random() - 0.5) * 120, 160 + Math.random() * 360, (Math.random() - 0.5) * 120), drag: 0.8, life: 0.7 + Math.random() * 0.9, size0: 26 + Math.random() * 30, size1: 6, c0: [1, 0.72, 0.28, 1], c1: [1, 0.2, 0.04, 0], fadeOut: 0.5, tex: 'FX_Disc', glow: 1 }); } }
    this.h = Math.min(this.wantH, this.h + dt * 900); this.mat.uniforms.uCl.value.y = this.r; this.mat.uniforms.uCl.value.z = this.mat2.uniforms.uCl.value.z = this.sat; this.mat2.uniforms.uCl.value.y = this.h; this.m.visible = this.r < CR + 160; this.c.visible = this.h < 2250;
  }
}

// half of it, off the floor. lay(f, how far it has grown and from where, which way it lies): f(u, v, out) says where each of its places is (u along its straight side, v out from there)
export class Skin {
  constructor(F) {
    this.F = F; const nu = (this.nu = 45), nv = (this.nv = 24), ix = []; for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + nu; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(), at = (n, k) => { const A = new THREE.BufferAttribute(new Float32Array(nu * nv * k), k); A.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, A); return A; }; this.p = at('position', 3); this.n = at('normal', 3); this.f = at('aFlat', 2); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(V3(), 1e6); this.mat = feltMat(false, true); this.m = new THREE.Mesh(g, this.mat); this.m.frustumCulled = false; this.m.visible = false; this.m.userData.noShadow = true; F.root.add(this.m); this.on = false; this.o = V3();
  }
  lay(f, ca, sa, R, gx, gy, gr, sat = 1) {
    const { nu, nv } = this, P = this.p.array, Q = this.f.array, N = this.n.array, o = this.o; for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++, k++) { const u = i / (nu - 1), v = j / (nv - 1), s = (u - 0.5) * 2, w = v * Math.sqrt(Math.max(0, 1 - s * s * 0.985)), px = R * w, py = R * 0.99 * s, x = ca * px - sa * py, y = sa * px + ca * py; f(x, y, Math.hypot(x, y) / R, u, v, o); P[k * 3] = o.x; P[k * 3 + 1] = o.y; P[k * 3 + 2] = o.z; Q[k * 2] = x; Q[k * 2 + 1] = y; }
    for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++, k++) { const a = (j ? k - nu : k) * 3, b = (j < nv - 1 ? k + nu : k) * 3, c = (i ? k - 1 : k) * 3, d = (i < nu - 1 ? k + 1 : k) * 3, ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[d] - P[c], by = P[d + 1] - P[c + 1], bz = P[d + 2] - P[c + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1, e = y < 0 && l > 1 ? -1 : 1; N[k * 3] = x / l * e; N[k * 3 + 1] = l > 1 ? y / l * e : 1; N[k * 3 + 2] = z / l * e; }
    this.p.needsUpdate = this.n.needsUpdate = this.f.needsUpdate = true; const U = this.mat.uniforms; U.uCl.value.set(CR, 0, sat, 0); U.uGr.value.set(gx, gy, gr, 0); U.uDr.value.set(ca, sa); this.on = true;
  }
  end() { this.m.visible = this.on; this.on = false; }
}

// ---------------------------------------------------------------- what grows on it by the wall: her children, half out of it and looking to her, and mushrooms and mold in fruit between them. It burns with the felt it stands on
const FREE = (x, y) => Math.abs(x) > 760 && STRINGS.every((s) => Math.hypot(s.foot[0] - x, s.foot[1] - y) > 380) && !KEEP.some(([a, b, r]) => Math.hypot(a - x, b - y) < r);
let KEEP = [];
export class Brood {
  // keep: [x, y, r] where nothing may stand (the ammunition, what stands there already)
  constructor(F, keep) {
    this.F = F; this.L = []; this.K = []; this.r = 0; KEEP = keep; stone('moth').then((Q) => {
      if (!Q || !F.root) return; const mat = stoneMat(0xffffff, { double: true }); let k = 0; const put = (n, N, r0, r1, s0, s1) => { const P = []; for (let q = 0; q < 400 && P.length < N; q++) { k++; const a = k * 2.39996, r = lerp(r0, r1, wv(k * 1.7)), x = Math.cos(a) * r, y = Math.sin(a) * r; if (!FREE(x, y)) continue; P.push([x, y, lerp(s0, s1, wv(k * 3.1) ** 1.5), r]); KEEP.push([x, y, n.startsWith('child') ? 210 : 90]); } P.sort((a, b) => b[3] - a[3]);
        Q[n].userData.keep = true; const M = new THREE.InstancedMesh(Q[n], mat, P.length); P.forEach(([x, y, s], i) => { M.setMatrixAt(i, _m.compose(F.w(x, y, bowl(x, y) + 5), _q.setFromAxisAngle(UP, n.startsWith('child') ? Math.atan2(-x, -y) + 0.5 * (wv(i * 7 + 1) - 0.5) : i * 2.1), _s.set(s, s, s))); }); M.frustumCulled = false; F.root.add(M); this.L.push([M, P]);
        if (n.startsWith('child') || n === 'puff') { M.userData.e = P.map(([x, y, s], i) => { const kid = n !== 'puff', r = (kid ? 52 : 44) * s, e = { M, i, x, y, s, kid, r, on: true, a: F.w(x, y, bowl(x, y) + r * 0.7), b: F.w(x, y, bowl(x, y) + (kid ? 130 : 46) * s) }; this.K.push(e); return e; }); } };
      put('child', 9, 2980, 3330, 1.0, 2.1); put('childb', 8, 2980, 3330, 0.9, 1.9); put('toad', 13, 2850, 3400, 0.8, 2.2); put('thin', 11, 2850, 3420, 0.9, 1.8); put('puff', 9, 2850, 3420, 0.8, 1.7); put('pins', 18, 2700, 3420, 0.8, 1.7); this.r = -1;
    });
  }
  tick(r) { if (r === this.r) return; this.r = r; for (const [M, P] of this.L) { const E = M.userData.e; let n = 0; while (n < P.length && P[n][3] > r) n++; if (n < M.count) for (let i = n; i < M.count; i++) { if (E) { if (!E[i].on) continue; E[i].on = false; } this.F.burst2(this.F.w(P[i][0], P[i][1], 60), 5, 0.8); } M.count = n; M.visible = n > 0; } }
  // (NOTES 549) the children and the puffballs are there to the touch: a child is a post you walk round, and either bursts when it is shot. Each player's own; nothing hangs on them
  posts(px, pz, L) { for (const e of this.K) if (e.on && e.kid && Math.hypot(e.a.x - px, e.a.z - pz) < e.r + 90) L.push([e.a, e.b, e.r]); }
  shot(from, dir, max, f) { let b = null, t0 = max; for (const e of this.K) if (e.on) { const t = f(from, dir, e.a, e.b, e.r * 1.15, t0); if (t !== null && t < t0) { t0 = t; b = e; } } if (b) this.pop(b); }
  blast(at, r) { for (const e of this.K) if (e.on && e.a.distanceTo(at) < r + e.r) this.pop(e); }
  pop(e) { e.on = false; e.M.setMatrixAt(e.i, _m.makeScale(0, 0, 0)); e.M.instanceMatrix.needsUpdate = true; this.F.burst2(e.a.clone().lerp(e.b, 0.5), e.kid ? 14 : 9); this.F.g.audio.playAt('S_SpikePop', e.a, 0.8, e.kid ? 0.8 : 1.15, 0.06); }
}
// ================================================================ the ember
export class Ember {
  constructor(F) {
    this.G = new THREE.Group(); this.G.position.copy(F.w(0, 0, 96)); F.root.add(this.G); this.c = mesh(H.emberCrust(), toonMaterial({ vcol: true, double: true })); this.G.add(this.c);
    this.m = new THREE.Mesh(new THREE.SphereGeometry(EMBER * 0.985, 40, 26), new THREE.ShaderMaterial({ uniforms: { k: { value: 0.4 }, t: { value: 0 } }, vertexShader: 'varying vec3 o; varying float f; void main() { o = position; vec4 w = modelMatrix * vec4(position, 1.0); f = max(0.0, dot(normalize(mat3(modelMatrix) * normal), normalize(cameraPosition - w.xyz))); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform float k; uniform float t; varying vec3 o; varying float f; void main() { vec3 q = o * 0.021; float n = sin(q.x + t * 0.6) * sin(q.y * 1.3 - t * 0.5) + sin(q.z * 1.1 + t * 0.7 + q.x * 0.7) * 0.6, h = clamp(k * (0.75 + 0.22 * n), 0.0, 1.3); vec3 c = mix(vec3(0.60, 0.07, 0.03), vec3(1.0, 0.40, 0.08), smoothstep(0.05, 0.55, h)); c = mix(c, vec3(1.0, 0.86, 0.46), smoothstep(0.5, 1.15, h) * (0.4 + 0.6 * f)); gl_FragColor = vec4(c, 1.0); }' })); this.m.userData.noShadow = true; this.G.add(this.m);
    this.halo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0.2 } }, vertexShader: 'varying float f; void main() { vec4 w = modelMatrix * vec4(position, 1.0); f = dot(normalize(mat3(modelMatrix) * normal), normalize(cameraPosition - w.xyz)); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform float a; varying float f; void main() { gl_FragColor = vec4(vec3(1.0, 0.44, 0.12) * a * pow(max(0.0, f), 2.6), 1.0); }' })); this.halo.scale.setScalar(1250); this.halo.userData.noShadow = true; this.G.add(this.halo); this.k = 0.35; this.want = 0.35; this.away = 0;
  }
  tick(dt, time, B) { this.k += clamp(this.want - this.k, -dt * 0.5, dt * 0.5); const q = this.k * (0.86 + 0.34 * B.k); this.m.material.uniforms.k.value = q; this.m.material.uniforms.t.value = time; this.halo.material.uniforms.a.value = 0.07 + 0.17 * q; const s = 1 + 0.022 * B.k; this.G.scale.set(s, s, s); }
}

// ================================================================ her strings: eight cords from the wall to the vault. Shot, they sound
const SCALE = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5];
export class Strings {
  constructor(F) { this.F = F; this.y = new Thread(F.root, 60, { S: 8, M: 22, cold: [[0.20, 0.075, 0.07], [0.60, 0.30, 0.21]] }); this.L = STRINGS.map((s, i) => ({ i, a: F.w(s.foot[0], s.foot[1], s.z0 - 40), b: F.w(s.top[0], s.top[1], s.z1), amp: 0, heat: 0, said: 0 })); }
  ray(o, d, max, f) { let best = null; for (const s of this.L) { const t = f(o, d, s.a, s.b, 86, max); if (t !== null && (!best || t < best[0])) best = [t, s.i]; } return best; }
  pluck(i, k = 1, quiet = false) { const s = this.L[i], g = this.F.g; if (!s) return; s.amp = Math.max(s.amp, 30 * k); s.heat = 1; if (quiet || g.time < s.said) return; s.said = g.time + 0.09; g.audio.playAt('S_HeartString', s.a, 0.9 * k, SCALE[i % 8], 0.0); }
  // everything else that is strung in here this frame is drawn with them: add(a, b, r0, r1, heat, sag, hum)
  tick(dt, B) { this.y.clear(); for (const s of this.L) { s.amp *= Math.exp(-dt * 2.1); s.heat = Math.max(0, s.heat - dt * 0.9); this.y.add(s.a, s.b, 56, 36, 0.6 * s.heat + 0.13 * B.k, 0, s.amp + 2.2 * B.k); } for (const q of this.more || []) this.y.add(...q); this.more = []; }
  flush(time) { this.y.flush(time); }
  dispose() { this.y.dispose(); }
}

// ================================================================ a door: three leaves, open from 0 to 1. e: 1 the north one, -1 the one you came by
export class Door {
  constructor(F, e = 1) {
    this.F = F; this.e = e; this.k = 0; this.want = 0; const m = toonMaterial({ vcol: true, double: true }), D = new THREE.Group(); D.position.copy(F.w(0, e * HR, DOOR_Z)); if (e < 0) D.rotation.y = Math.PI; F.root.add(D); this.lv = [0, 1, 2].map((k) => { const h = H.leafHinge(k), G = new THREE.Group(), q = mesh(H.leaf(k), m); q.position.set(-h.p[0], -h.p[2], -h.p[1]); G.add(q); G.position.set(h.p[0], h.p[2], h.p[1]); D.add(G); return { G, ax: V3(h.ax[0], h.ax[2], h.ax[1]).normalize(), k }; });
    this.box = F.g.phys.addDoor(e > 0 ? new THREE.Box3(F.w(-1300, HR - 60, -100), F.w(1300, HR + 120, 2400)) : new THREE.Box3(F.w(-1300, -HR - 120, -100), F.w(1300, -HR + 60, 2400))); this.crack = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 } }, vertexShader: 'varying float f; void main() { vec4 w = modelMatrix * vec4(position, 1.0); f = dot(normalize(position / vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz))), normalize(cameraPosition - w.xyz)); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform float a; varying float f; void main() { gl_FragColor = vec4(vec3(1.0, 0.76, 0.36) * a * pow(max(0.0, f), 2.4), 1.0); }' })); this.crack.scale.set(1300, 1200, 700); this.crack.position.copy(F.w(0, e * (HR + 120), DOOR_Z)); this.crack.userData.noShadow = true; F.root.add(this.crack);
  }
  open(now = false) { this.want = 1; if (now) this.k = 1; if (this.e > 0) this.box.enabled = false; }
  tick(dt, B) { this.k += clamp(this.want - this.k, -dt * 0.9, dt * (this.e > 0 ? 0.55 : 1.6)); const k = sst(0, 1, this.k), a = 1.42 * k + 0.012 * B.k; for (const L of this.lv) L.G.quaternion.setFromAxisAngle(L.ax, a); this.crack.material.uniforms.a.value = (this.e > 0 ? 0.42 : 0.26) * k * (0.85 + 0.15 * B.k); this.crack.visible = k > 0.01; }
  dispose() { this.box.enabled = false; }
}
void DG; void DOOR_R; void _p; void wv;
