// (NOTES 368) The solid part of the effects: billows (smoke, dust, steam, spores, and fire, which is a billow that is still
// hot) and chips (bits of cap, bark, bone, stone and ice thrown out of things). Both are drawn as real shapes, in a handful of
// calls, and lit as the world is.
//  - A billow is a ball pushed out into a cauliflower by noise that rolls as it ages. Its folds are hotter than its crown, so a
//    fireball cools from the outside in and glows through its cracks as it turns to smoke; at the end it is eaten away in holes
//    rather than fading. A flame is the same thing drawn out upward, with no light on it but its own.
//  - A chip tumbles, bounces, lands and lies there, and sinks away when its time is up. Crystals stand up out of the ground.
import * as THREE from 'three';
import { G } from './render.js';

const rnd = (a, b) => a + Math.random() * (b - a), easeOut = (t) => 1 - (1 - t) * (1 - t);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _ax = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);
const WHITE = [1, 1, 1], vrand = (v = new THREE.Vector3()) => { do v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); while (v.lengthSq() > 1 || v.lengthSq() < 1e-3); return v.normalize(); };
const LIT = { sunDir: G.sunDir, litTint: G.litTint, shadowTint: G.shadowTint, fogColor: G.fogColor, fogParams: G.fogParams, uRnd: G.rnd };
const HEAD = /* glsl */`
  precision highp sampler3D; uniform sampler3D uRnd; uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 fogColor; uniform vec4 fogParams;
  float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
  float fogK(float d) { return clamp(1.0 - exp(-max(d - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w; }`;

export const BILLOWS = { cur: null };   // the game's own set, for what draws a flame afresh every frame (affix3d.js)
const WHITE4 = [1, 1, 1, 1], _qt = new THREE.Quaternion(), farFirst = (a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
export class Billows {
  constructor(scene, max = 380) {
    const make = (soft) => new THREE.ShaderMaterial({ defines: soft ? { SOFT: 1 } : {}, transparent: soft, depthWrite: !soft, uniforms: LIT, vertexShader: HEAD + /* glsl */`
      attribute vec4 iHot; attribute vec4 iCol; attribute vec4 iDat; varying vec4 vHot; varying vec3 vCol; varying vec4 vDat; varying vec3 vP; varying vec3 vW; varying vec3 vC; varying float vH; varying float vAge;
      void main() {   // iDat: seed, how far gone, how much of a flame, how thin
        vHot = iHot; vCol = iCol.rgb; vDat = iDat; vec3 p = position, q = p * 2.0 + iDat.x * 9.0; float fl = iDat.z;
        vec3 roll = vec3(0.0, -iCol.a * (0.5 + 1.3 * fl), 0.0);
        float a = abs(svn(q * 1.45 + roll) * 2.0 - 1.0), b = abs(svn(q * 3.1 + roll * 1.7 + 5.0) * 2.0 - 1.0); float h = a * 0.58 + b * 0.42; vH = h; vAge = iCol.a; p *= 0.68 + 0.6 * h;
        if (fl > 0.0) { float up = position.y + 0.5; p.xz *= mix(1.0, 0.16 + 0.95 * pow(max(0.0, 1.0 - up), 0.75), fl); p.y = mix(p.y, p.y * 2.3 + 0.55, fl); p.x += (svn(vec3(iDat.x * 7.0, up * 1.6 - iCol.a * 2.2, 1.0)) - 0.5) * 0.5 * up * fl; p.z += (svn(vec3(iDat.x * 7.0, up * 1.6 - iCol.a * 2.2, 9.0)) - 0.5) * 0.5 * up * fl; }
        vP = position; vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0); vW = w.xyz; vC = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: HEAD + /* glsl */`
      varying vec4 vHot; varying vec3 vCol; varying vec4 vDat; varying vec3 vP; varying vec3 vW; varying vec3 vC; varying float vH; varying float vAge;
      void main() {
        float gone = vDat.y, fl = vDat.z; vec3 q = vP * 2.0 + vDat.x * 9.0; float up = vP.y + 0.5; vec3 qe = mix(q, q * vec3(1.25, 0.42, 1.25) - vec3(0.0, vAge * 2.4, 0.0), fl); float ero = fl > 0.5 ? svn(qe * 2.3 + vDat.x * 3.0) * 0.64 + svn(qe * 5.2) * 0.36 : svn(qe * 4.2 + vDat.x * 3.0) * 0.5 + svn(qe * 9.0) * 0.3 + svn(qe * 19.0) * 0.2;
        float cut = gone * 1.05 - 0.05 + vDat.w * 0.3 + fl * (smoothstep(0.05, 0.92, up) * 0.62 - 0.1);
        #ifndef SOFT
          if (ero < cut) discard;
        #endif
        vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.0) N = -N; vec3 Ns = normalize(vW - vC); N = normalize(N + Ns * 1.6);
        float l0 = -0.15, l1 = 0.35, dk = 0.86, hl = 0.12;
        #ifdef SOFT
          if (vHot.a < 0.02) { N = normalize(N * 0.5 + Ns * 1.6); l0 = -0.95; l1 = 0.95; dk = 0.95; hl = 0.0; }   /* (NOTES 503) dust and smoke: light goes through it. It was shaded like a ball, folds and all, and a row of it looked like popcorn */
        #endif
        float l = dot(N, normalize(sunDir)); float lit = smoothstep(l0, l1, l), top = smoothstep(0.45, 0.8, l) * hl;
        vec3 c = vCol * mix(mix(shadowTint.rgb, vec3(1.0), 0.42), litTint.rgb, lit) * (1.0 + top) * mix(dk, 1.05, smoothstep(0.1, 0.55, vH)); c = mix(c, c * 1.12 + 0.04, smoothstep(0.12, 0.0, ero - cut) * step(0.02, cut));
        float t = 0.0, a = vHot.a; if (a > 0.02) { float face = clamp(dot(normalize(Ns + N * 0.35), V), 0.0, 1.0), wob = svn(q * 0.9 - vec3(0.0, vAge * 1.4, 0.0) + 3.0) - 0.5; t = a * (0.2 + 0.86 * smoothstep(0.05, 0.98, face) + 0.5 * wob) + a * (1.0 - a) * 1.5 * (0.42 - vH); }   /* (NOTES 499) each ball is brightest in the middle and cools from its edge inwards; while it goes to smoke its folds stay lit. It was cracks of white and yellow over soot, which looked like leopard skin */ t = mix(t, a * (0.56 - 0.58 * up) + (ero - cut) * 0.62, fl);
        vec3 hot = vHot.rgb, mx = hot / max(0.2, max(hot.r, max(hot.g, hot.b)));
        vec3 fire = mix(mix(mx * mx * mx, mx * mx, 0.45) * vec3(0.88, 0.62, 0.66), mx * mx * vec3(1.08, 1.0, 1.08), smoothstep(0.24, 0.36, t)); fire = mix(fire, mix(mx, vec3(1.0), 0.1) * vec3(1.24, 1.12, 1.0), smoothstep(0.48, 0.62, t)); fire = mix(fire, mix(mx, vec3(1.0, 0.97, 0.86), 0.6) * 1.2, smoothstep(0.88, 1.06, t));
        c = mix(c, fire, max(smoothstep(0.08, 0.2, t), fl)); c += hot * smoothstep(0.1, 0.0, ero - cut) * vHot.a * 0.5;
        float f = fogK(distance(cameraPosition, vW)) * (1.0 - 0.6 * clamp(vHot.a, 0.0, 1.0)); float al = 1.0;
        #ifdef SOFT
          al = vHot.a < 0.02 ? smoothstep(0.06, 0.98, dot(Ns, V) + (ero - 0.5) * 0.9) * smoothstep(cut - 0.16, cut + 0.34, ero) * 0.74 : smoothstep(0.02, 0.72, dot(Ns, V) + (ero - 0.5) * 0.5) * smoothstep(cut - 0.12, cut + 0.3, ero) * 0.9; if (al < 0.01) discard;
        #endif
        gl_FragColor = vec4(mix(c, fogColor, f), al); }` });
    const hard = make(false), soft = make(true), hi = new THREE.IcosahedronGeometry(0.5, 5), lo = new THREE.IcosahedronGeometry(0.5, 3);   // near ones have a finer net; what was never hot is soft-edged and seen through
    this.M = [[hi, hard, 0.55], [lo, hard, 1], [hi, soft, 0.4], [lo, soft, 1]].map(([g, mat, part], k) => {
      const n = Math.round(max * part), I = new THREE.InstancedBufferGeometry(); I.setAttribute('position', g.attributes.position); I.deleteAttribute('uv');
      const M = new THREE.InstancedMesh(I, mat, n); for (const a of ['iHot', 'iCol', 'iDat']) { const A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); A.setUsage(THREE.DynamicDrawUsage); I.setAttribute(a, A); }
      M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); M.frustumCulled = false; M.count = 0; M.renderOrder = k > 1 ? 4 : 3; M.userData.noShadow = true; M.maxN = n; scene.add(M); return M; });
    this.max = max; this.list = []; this.free = []; this.base = [0, 0, 0, 0]; BILLOWS.cur = this;
  }
  // a flame for this frame only: rewind() before the frame's are laid down, flush() after
  rewind() { this.M.forEach((M, k) => { M.count = this.base[k]; }); }
  now(p, z, seed, age, gone, hot, heat) {
    const M = this.M[z > 60 ? 0 : 1], i = M.count; if (i >= M.maxN) return; M.count = i + 1; _q.setFromAxisAngle(UP, seed * 6.28); _m.compose(p, _q, _s.set(z, z, z)); M.setMatrixAt(i, _m);
    const a = M.geometry.attributes, j = i * 4; const H = a.iHot.array, C = a.iCol.array, D = a.iDat.array; H[j] = hot[0]; H[j + 1] = hot[1]; H[j + 2] = hot[2]; H[j + 3] = heat; C[j] = hot[0] * 0.4; C[j + 1] = hot[1] * 0.3; C[j + 2] = hot[2] * 0.3; C[j + 3] = age; D[j] = seed; D[j + 1] = gone; D[j + 2] = 1; D[j + 3] = 0;
  }
  flush() { this.M.forEach((M, k) => { const b = this.base[k], n = M.count - b; M.visible = M.count > 0; if (n <= 0) return; M.instanceMatrix.addUpdateRange(b * 16, n * 16); M.instanceMatrix.needsUpdate = true; for (const a of ['iHot', 'iCol', 'iDat']) { const A = M.geometry.attributes[a]; A.addUpdateRange(b * 4, n * 4); A.needsUpdate = true; } }); }
  // o: pos, vel, drag, gravity, life, delay, size0, size1, c0 -> c1 (rgba), hot: [r, g, b] and heat (1 white hot) that cools by the time `cool` (a share of its life), flame: 0..1
  add(o) {
    // (NOTES 614) used again when they are over, and when all are busy one of the oldest gives way: all of them were gone through for each new one, twenty times for each enemy that fell
    const L = this.list; let P; if (L.length >= this.max) { let j = Math.floor(Math.random() * L.length); for (let n = 0; n < 16; n++) { const i = Math.floor(Math.random() * L.length); if (L[i].age > L[j].age) j = i; } P = L[j]; } else { P = this.free.pop() || { pos: new THREE.Vector3(), vel: new THREE.Vector3() }; L.push(P); }
    const c0 = o.c0 || WHITE4, c1 = o.c1 || c0, a0 = c0[3] ?? 1, thin = a0 < 0.6 ? 0.76 : 1; P.pos.copy(o.pos); if (o.vel) P.vel.copy(o.vel); else P.vel.set(0, 0, 0);
    P.drag = o.drag || 0; P.g = o.gravity || 0; P.life = Math.max(0.12, o.life || 0.4); P.age = 0; P.delay = o.delay || 0; P.s0 = (o.size0 || 50) * thin; P.s1 = (o.size1 || o.size0 || 50) * thin; P.c0 = c0; P.c1 = c1; P.hot = o.hot || null; P.heat = o.heat ?? (o.hot ? 1 : 0); P.cool = o.cool || 0.7; P.flame = o.flame || 0;
    P.thin = a0 < 0.6 ? 1 - a0 : 0; P.seed = Math.random(); P.yaw = rnd(0, 6.28); P.tilt = o.flame ? 0 : rnd(-0.5, 0.5); P.spin = o.flame ? 0 : rnd(-1.1, 1.1); P.sq = rnd(0.88, 1.14); P.hang = false; P.d = 0;
  }
  update(dt0, cam) {
    const N = this.base; N[0] = N[1] = N[2] = N[3] = 0; const L = this.list; let kn = 0;
    if (cam && L.length > 1) { for (let i = 0; i < L.length; i++) L[i].d = L[i].pos.distanceToSquared(cam); L.sort(farFirst); }   // far ones first, for the soft ones
    for (let li = 0; li < L.length; li++) { const P = L[li];
      const dt = P.hang ? 0 : dt0;   // (NOTES 607)
      if (P.delay > 0) { P.delay -= dt; L[kn++] = P; continue; }
      P.age += dt; if (P.age >= P.life) { if (this.free.length < 600) this.free.push(P); continue; } L[kn++] = P;
      if (P.drag) P.vel.multiplyScalar(Math.exp(-P.drag * dt)); P.vel.y -= P.g * dt; P.pos.addScaledVector(P.vel, dt); P.yaw += P.spin * dt;
      const t = P.age / P.life, pop = t < 0.12 ? 1 - Math.pow(1 - t / 0.12, 3) : 1, s = (P.s0 + (P.s1 - P.s0) * easeOut(t)) * (0.35 + 0.65 * pop) * (t > 0.5 ? 1 - 0.42 * (t - 0.5) / 0.5 : 1) * 1.12, near = cam ? cam.distanceTo(P.pos) : 1e3, sf = P.hot && P.heat > 0.8 || P.flame ? 0 : 2, k = s / Math.max(near, 1) > 0.09 && N[sf] < this.M[sf].maxN ? sf : sf + 1, M = this.M[k], i = N[k]; if (i >= M.maxN) continue; N[k]++;
      const sz = P.flame ? s * (1 - 0.35 * t) : s, lim = near * 0.42, z = Math.min(sz, Math.max(20, lim));   // nothing swallows the whole view
      _q.setFromAxisAngle(UP, P.yaw); if (P.tilt) { _ax.set(1, 0, 0); _q.multiply(_qt.setFromAxisAngle(_ax, P.tilt + t * P.tilt)); } _s.set(z * P.sq, z, z / P.sq); _m.compose(P.pos, _q, _s); M.setMatrixAt(i, _m);
      const u = Math.min(1, t * 1.2), a = M.geometry.attributes, j = i * 4, H = a.iHot.array, C = a.iCol.array, D = a.iDat.array, hc = P.hot || P.c0, ht = P.heat * Math.max(0, 1 - Math.pow(t / P.cool, 0.8));
      H[j] = hc[0]; H[j + 1] = hc[1]; H[j + 2] = hc[2]; H[j + 3] = P.flame ? P.heat * (1 - t * 0.45) : ht; C[j] = P.c0[0] + (P.c1[0] - P.c0[0]) * u; C[j + 1] = P.c0[1] + (P.c1[1] - P.c0[1]) * u; C[j + 2] = P.c0[2] + (P.c1[2] - P.c0[2]) * u; C[j + 3] = P.age;
      const g0 = P.flame ? 0.3 : 0.25; D[j] = P.seed; D[j + 1] = t > g0 ? Math.pow((t - g0) / (1 - g0), 1.4) : 0; D[j + 2] = P.flame; D[j + 3] = P.thin; }
    L.length = kn; this.M.forEach((M, k) => { M.count = N[k]; M.visible = N[k] > 0; if (!N[k]) return; M.instanceMatrix.clearUpdateRanges(); M.instanceMatrix.addUpdateRange(0, N[k] * 16); M.instanceMatrix.needsUpdate = true; for (const a of ['iHot', 'iCol', 'iDat']) { const A = M.geometry.attributes[a]; A.clearUpdateRanges(); A.addUpdateRange(0, N[k] * 4); A.needsUpdate = true; } });
  }
}

// ---- chips. kinds: 0 a lump, 1 a splinter, 2 a piece of cap (curved, pale underneath), 3 a crystal standing on its foot, 4 a petal, 5 a leaf (both flutter down and lie flat), 6 a drop of water (it flies point last, drawn out by its own speed, and is gone when it lands)
const flat = (tri) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(2), 3)); g.computeVertexNormals(); return g; };
// (NOTES 572) water that is thrown up was the same tumbling lump as stone: it looked like ice
function drop() { const g = new THREE.SphereGeometry(0.42, 9, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.42, k = y > 0 ? 1 - 0.72 * y * y : 1; p.setXYZ(i, p.getX(i) * k, y > 0 ? y * 0.72 : y * 0.42, p.getZ(i) * k); } g.computeVertexNormals(); g.deleteAttribute('uv'); return g.toNonIndexed(); }
function shapes() {
  const lump = new THREE.IcosahedronGeometry(0.5, 0); { const p = lump.attributes.position, h = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!h.has(k)) h.set(k, 0.72 + ((h.size * 7) % 5) * 0.12); const f = h.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.8, p.getZ(i) * f); } lump.computeVertexNormals(); lump.deleteAttribute('uv'); }
  const S = (p, q) => { const o = []; for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length; o.push([p[i], p[j], q[j]], [p[i], q[j], q[i]]); } return o; }, ring = (r, y, n = 4, sx = 1, off = 0) => Array.from({ length: n }, (_, i) => { const a = -((i + off) / n) * 6.2832; return [Math.cos(a) * r * sx, y, Math.sin(a) * r]; }), cone = (p, t, up) => p.map((a, i) => (up ? [a, p[(i + 1) % p.length], t] : [p[(i + 1) % p.length], a, t]));
  const spl = flat([...cone(ring(0.12, -0.2, 4, 0.6), [0.05, -0.55, 0], false), ...S(ring(0.12, -0.2, 4, 0.6), ring(0.15, 0.12, 4, 0.6)), ...cone(ring(0.15, 0.12, 4, 0.6), [-0.04, 0.55, 0.03], true)]);
  const cap = []; { const P = (u, v, r) => { const a = (u - 0.5) * 1.5, b = v * 0.85; return [Math.sin(a) * Math.cos(b * 0.5) * r, Math.cos(a) * Math.cos(b) * r - 0.45, Math.sin(b) * r - 0.3]; }, n = 3; for (const [r, f] of [[0.75, 0], [0.62, 1]]) for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = P(i / n, j / 2, r), b = P((i + 1) / n, j / 2, r), c = P((i + 1) / n, (j + 1) / 2, r), d = P(i / n, (j + 1) / 2, r); if (f) cap.push([a, b, c], [a, c, d]); else cap.push([a, c, b], [a, d, c]); } const E = []; for (let i = 0; i <= n; i++) E.push([i / n, 0]); E.push([1, 0.5], [1, 1]); for (let i = n - 1; i >= 0; i--) E.push([i / n, 1]); E.push([0, 0.5]); for (let i = 0; i < E.length; i++) { const e = E[i], h = E[(i + 1) % E.length], a = P(e[0], e[1], 0.75), b = P(h[0], h[1], 0.75), c = P(h[0], h[1], 0.62), d = P(e[0], e[1], 0.62); cap.push([a, b, c], [a, c, d]); } }
  const cry = flat([...S(ring(0.17, -0.1, 6), ring(0.2, 0.55, 6)), ...cone(ring(0.2, 0.55, 6), [0.03, 1, 0.02], true)]);
  // (NOTES 523) 4 a petal, cupped, turned out at its lip; 5 a leaf, folded along its rib
  const sheet = (rows, z) => { const T = []; for (let j = 0; j < rows.length - 1; j++) for (const e of [-1, 1]) { const [v0, w0] = rows[j], [v1, w1] = rows[j + 1], a = [0, v0, z(0, v0)], b = [e * w0, v0, z(1, v0)], c = [e * w1, v1, z(1, v1)], d = [0, v1, z(0, v1)]; T.push(e > 0 ? [a, b, c] : [a, c, b], e > 0 ? [a, c, d] : [a, d, c]); } const g = flat(T), N = g.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < N.count; i++) { v.set(N.getX(i), N.getY(i), Math.abs(N.getZ(i)) + 1.5).normalize(); N.setXYZ(i, v.x, v.y, v.z); } return g; };   /* light goes through a petal: its folds are only just there */
  return [lump, spl, flat(cap), cry, sheet([[-0.5, 0.08], [-0.2, 0.3], [0.14, 0.4], [0.38, 0.32], [0.5, 0.14]], (u, v) => 0.2 * u * u + 0.18 * Math.cos(v * 3) - (v > 0.3 ? (v - 0.3) * 0.7 : 0)), sheet([[-0.5, 0.02], [-0.22, 0.2], [0.06, 0.24], [0.3, 0.13], [0.5, 0]], (u, v) => 0.13 * u + 0.12 * Math.cos(v * 2.6)), drop()];
}
export class Chips {
  constructor(scene, max = 260) {
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: LIT, vertexShader: HEAD + /* glsl */`
      attribute vec4 iCol; attribute vec4 iIn; varying vec4 vCol; varying vec3 vIn; varying vec3 vW; varying vec3 vN; varying vec3 vP;
      void main() { vCol = iCol; vIn = iIn.rgb; vP = position + iIn.a; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(instanceMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: HEAD + /* glsl */`
      varying vec4 vCol; varying vec3 vIn; varying vec3 vW; varying vec3 vN; varying vec3 vP;
      void main() { vec3 N = normalize(vN), V = normalize(cameraPosition - vW); bool back = dot(N, V) < 0.0; if (back) N = -N; float l = dot(N, normalize(sunDir)), g = vCol.a;
        vec3 base = mix(vCol.rgb, vIn, smoothstep(0.45, 0.6, svn(vP * 4.0 + 3.0))) * (0.84 + 0.3 * svn(vP * 9.0)); vec3 c = base * mix(shadowTint.rgb, litTint.rgb, smoothstep(-0.1, 0.25, l)) * (1.0 + 0.14 * smoothstep(0.55, 0.85, l));
        float rim = pow(1.0 - abs(dot(N, V)), 2.0); c = mix(c, vCol.rgb * (0.75 + 0.5 * smoothstep(-0.3, 0.8, l)) + vec3(0.5) * rim, clamp(g, 0.0, 1.0));
        gl_FragColor = vec4(mix(c, fogColor, fogK(distance(cameraPosition, vW))), 1.0); }` });
    this.M = shapes().map((g) => { const I = new THREE.InstancedBufferGeometry(); I.setAttribute('position', g.attributes.position); I.setAttribute('normal', g.attributes.normal); const M = new THREE.InstancedMesh(I, mat, max); for (const a of ['iCol', 'iIn']) { const A = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); A.setUsage(THREE.DynamicDrawUsage); I.setAttribute(a, A); } M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); M.frustumCulled = false; M.count = 0; M.userData.noShadow = true; scene.add(M); return M; });
    this.max = max; this.list = []; this.free = []; this.gone = []; this.cur = null;
  }
  // o: kind, pos, vel, gravity, size, life, floor (its height), c, inner (what its broken faces show), glow, onLand(P)
  add(o) {
    const L = this.list; let at = -1; if (L.length >= this.max) { at = 0; for (let i = 0; i < L.length; i++) if (L[i].still) { at = i; break; } }      // (put in its place, not taken out of the row: one that lands may throw up others while the row is gone through)
    // (NOTES 615) used again: thirty for every enemy that falls, each with four things of its own, and they lie about for some seconds: that is what the browser has to sweep up. (Not the one that is landing just now: it is still being looked at)
    const P = (at >= 0 && L[at] !== this.cur ? L[at] : this.free.pop()) || { kind: 0, pos: new THREE.Vector3(), vel: new THREE.Vector3(), g: 0, s: 0, sx: 1, life: 0, age: 0, delay: 0, floor: 0, c: WHITE, inn: WHITE, glow: 0, drag: 0, q: new THREE.Quaternion(), ax: new THREE.Vector3(), w: 0, still: false, onLand: null, grow: 0, seed: 0, st: 1, hang: false };
    P.kind = o.kind || 0; P.pos.copy(o.pos); if (o.vel) P.vel.copy(o.vel); else P.vel.set(0, 0, 0); P.g = o.gravity ?? 2100; P.s = o.size || 20; P.sx = o.sx || 1; P.life = o.life || 6; P.age = 0; P.delay = o.delay || 0; P.floor = o.floor ?? -1e9; P.c = o.c || WHITE; P.inn = o.inner || o.c || WHITE; P.glow = o.glow || 0; P.drag = o.drag || 0;
    P.q.setFromAxisAngle(vrand(P.ax), rnd(0, 6.28)); vrand(P.ax); P.w = rnd(5, 14) * (Math.random() < 0.5 ? -1 : 1); P.still = false; P.onLand = o.onLand || null; P.grow = o.grow || 0; P.seed = Math.random() * 9; P.st = 1; P.hang = false;
    if (o.q) { P.q.copy(o.q); P.w = 0; } if (at >= 0) L[at] = P; else L.push(P); return P;
  }
  update(dt0, cam) {
    const N = this.N || (this.N = this.M.map(() => 0)), dq = _qt, L = this.list; N.fill(0); let kn = 0;
    for (let li = 0; li < L.length; li++) { const P = this.cur = L[li];
      const dt = P.hang ? 0 : dt0;   // (NOTES 607)
      if (P.delay > 0) { P.delay -= dt; L[kn++] = P; continue; }
      P.age += dt; if (P.age >= P.life) { if (this.free.length < 900) this.free.push(P); continue; } L[kn++] = P;
      if (!P.still) { P.vel.y -= P.g * dt; if (P.drag) P.vel.multiplyScalar(Math.max(0, 1 - P.drag * dt)); if ((P.kind === 4 || P.kind === 5) && P.g && P.vel.y < -190) { P.vel.y += (-190 - P.vel.y) * Math.min(1, dt * 7); P.vel.x *= 1 - 0.7 * dt; P.vel.z *= 1 - 0.7 * dt; const w = P.age * 4.6 + P.seed * 5; P.pos.x += Math.cos(w) * 95 * dt; P.pos.z += Math.sin(w * 0.8) * 95 * dt; } P.pos.addScaledVector(P.vel, dt); if (P.kind === 6) { const v = P.vel.length(); if (v > 1) P.q.setFromUnitVectors(UP, _ax.copy(P.vel).divideScalar(-v)); P.st = 1 + Math.min(1.5, v / 900); } else if (P.w) { dq.setFromAxisAngle(P.ax, P.w * dt); P.q.premultiply(dq); }
        const fl = P.floor + P.s * 0.16; if (P.g && P.pos.y < fl && P.vel.y < 0) { P.pos.y = fl; if (P.onLand) { P.onLand(P); P.onLand = null; } if (P.kind === 6) { kn--; this.gone.push(P); continue; } if (P.kind > 3) { P.still = true; P.pos.y = P.floor + 3; _ax.set(rnd(-0.16, 0.16), 1, rnd(-0.16, 0.16)).normalize(); P.q.setFromUnitVectors(FWD, _ax).multiply(dq.setFromAxisAngle(FWD, P.seed * 4)); } else if (P.vel.y < -240) { P.vel.y *= -0.34; P.vel.x *= 0.55; P.vel.z *= 0.55; P.w *= 0.55; } else { P.still = true; P.vel.set(0, 0, 0); } } }
      const k = P.kind, i = N[k]++; const M = this.M[k], left = P.life - P.age, gr = P.grow ? Math.min(1, P.age / P.grow) : 1, up = P.grow ? 1 - Math.pow(1 - gr, 3) : 1, out = Math.min(1, left / Math.min(0.6, P.life * 0.3)), s = Math.min(P.s, P.grow || !cam ? 1e9 : Math.max(9, cam.distanceTo(P.pos) * 0.16)) * (P.grow ? 1 : Math.min(1, out * 1.2));   /* one flying past the eye does not fill it */
      { const st = P.kind === 6 ? P.st || 1 : 1, th = 1 / Math.sqrt(st); _s.set(s * P.sx * th, s * (P.grow ? up * out : st), s * P.sx * th); } _m.compose(P.pos, P.q, _s); M.setMatrixAt(i, _m); const j = i * 4, C = M.geometry.attributes.iCol.array, I = M.geometry.attributes.iIn.array;
      C[j] = P.c[0]; C[j + 1] = P.c[1]; C[j + 2] = P.c[2]; C[j + 3] = P.glow; I[j] = P.inn[0]; I[j + 1] = P.inn[1]; I[j + 2] = P.inn[2]; I[j + 3] = P.seed; }
    L.length = kn; this.cur = null; for (const P of this.gone) this.free.push(P); this.gone.length = 0; this.M.forEach((M, k) => { M.count = N[k]; M.visible = N[k] > 0; if (!N[k]) return; M.instanceMatrix.clearUpdateRanges(); M.instanceMatrix.addUpdateRange(0, N[k] * 16); M.instanceMatrix.needsUpdate = true; for (const a of ['iCol', 'iIn']) { const A = M.geometry.attributes[a]; A.clearUpdateRanges(); A.addUpdateRange(0, N[k] * 4); A.needsUpdate = true; } });
  }
}
