// (NOTES 382) What a spell looks like in the hand, in first person: light gathers in the palm, a ring of signs turns in
// front of it (the Mage), motes are drawn in, and all of it is let go when the hand drives out. One object per hand.
import * as THREE from 'three';

const VERT = 'varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const NOISE = `
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 p) { return ns(p) * 0.6 + ns(p * 2.1 + 7.0) * 0.3 + ns(p * 4.3 + 3.0) * 0.1; }`;
const quad = new THREE.PlaneGeometry(2, 2);
const mat = (frag, u) => new THREE.ShaderMaterial({ uniforms: Object.assign({ uC: { value: new THREE.Color(1, 1, 1) }, uA: { value: 0 }, uT: { value: 0 } }, u), vertexShader: VERT, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fragmentShader: `varying vec2 vU; uniform vec3 uC; uniform float uA; uniform float uT; ${NOISE}\n${frag}` });
// each writes colour already multiplied by its cover, and a cover smaller than its light: it glows, but still shows against a pale sky
const CORE = `uniform float uFire; void main() { vec2 p = vU; float a = 0.0, l = 0.0;
  if (uFire > 0.5) { p.y += 0.25; float n = fb(vec2(p.x * 2.2, p.y * 1.5 - uT * 3.2)), w = mix(0.62, 0.05, clamp((p.y + 0.5) / 1.35, 0.0, 1.0)); p.x += (n - 0.5) * 0.7 * smoothstep(-0.4, 0.8, p.y);
    float d = length(vec2(p.x / max(w, 0.02), p.y < -0.1 ? (p.y + 0.1) / 0.5 : (p.y + 0.1) / 1.2)); a = smoothstep(1.0, 0.55, d + (n - 0.5) * 0.5); l = smoothstep(0.75, 0.1, d + (n - 0.5) * 0.35);
    vec3 c = mix(uC, vec3(1.0, 0.93, 0.62), l); float g = exp(-dot(vU, vU) * 3.2) * 0.45; gl_FragColor = vec4(c * a + uC * g, a * 0.85 + g * 0.3) * uA; return; }
  float r = length(p), n = fb(p * 2.4 + vec2(uT * 0.9, -uT * 1.3)), e = 0.46 + (n - 0.5) * 0.26 - r; vec2 q = mat2(cos(r * 7.0 - uT * 6.0), -sin(r * 7.0 - uT * 6.0), sin(r * 7.0 - uT * 6.0), cos(r * 7.0 - uT * 6.0)) * p;   /* (NOTES 499) it turns in on itself, in three tones; it was a white disc */
  a = smoothstep(0.0, 0.05, e); float t = 1.0 - r * 2.0 + (fb(q * 4.2 + 3.0) - 0.5) * 1.1; vec3 c = mix(uC * uC * 0.85, uC * 1.08, smoothstep(0.16, 0.28, t)); c = mix(c, mix(uC, vec3(1.0), 0.5), smoothstep(0.52, 0.62, t)); c = mix(c, vec3(1.0), smoothstep(0.88, 0.98, t) * 0.9);
  float g = exp(-r * r * 4.2) * smoothstep(1.0, 0.7, r) * 0.55; gl_FragColor = vec4(c * a + uC * g * (1.0 - a), a * 0.92 + g * 0.3 * (1.0 - a)) * uA; }`;
const RUNE = `float ln(float d, float w) { return smoothstep(w, w * 0.35, abs(d)); }
  void main() { float r = length(vU), a = atan(vU.y, vU.x), t = uT; float v = ln(r - 0.93, 0.03) + ln(r - 0.74, 0.02) * 0.9 + ln(r - 0.4, 0.018) * 0.7;
  float s = floor((a + t) / 0.5236), f = fract((a + t) / 0.5236) - 0.5, q = (r - 0.835) / 0.07, h = h2(vec2(s, 3.0)); vec2 g = vec2(f * 2.6, q);
  float sg = h < 0.33 ? ln(length(g) - 0.55, 0.22) : h < 0.66 ? max(ln(g.x, 0.16) * step(abs(g.y), 0.8), ln(g.y - g.x, 0.2) * step(abs(g.x), 0.6)) : max(ln(abs(g.x) + abs(g.y) - 0.7, 0.2), ln(g.x, 0.12) * step(abs(g.y), 0.5)); v += sg * step(abs(q), 0.95) * 0.9;
  float b = a - t * 1.6; for (int i = 0; i < 2; i++) { float o = float(i) * 1.0472 + b, m = 1e3; for (int k = 0; k < 3; k++) { float e = o + float(k) * 2.0944; m = min(m, 0.37 - r * cos(mod(e, 6.28318))); } v += ln(m, 0.016) * 0.65 * step(r, 0.76); }
  v = min(v, 1.2); float gl = exp(-pow((r - 0.8) * 5.0, 2.0)) * 0.16 * smoothstep(1.0, 0.9, r);
  gl_FragColor = vec4(mix(uC, vec3(1.0), 0.35) * v + uC * gl, v * 0.75 + gl * 0.4) * uA; }`;
const SHOCK = `uniform float uK; uniform float uTw; void main() { float r = length(vU), a = atan(vU.y, vU.x) + uTw * (1.0 - r) * 3.0; float e = uK * 0.92, w = mix(0.3, 0.1, uK), d = r - e;
  float n = fb(vec2(a * 3.0, r * 2.0 - uT * 4.0)), st = fb(vec2(a * 9.0, 2.0 + uT)); float rim = smoothstep(0.05, 0.0, abs(d)) , body = d < 0.0 ? smoothstep(-w, 0.0, d) * (0.35 + 0.65 * n) : 0.0, sp = d < 0.0 ? smoothstep(-w * 2.4, 0.0, d) * smoothstep(0.62, 0.8, st) : 0.0;
  float v = rim + body * 0.7 + sp * 0.7; gl_FragColor = vec4(mix(uC, vec3(1.0), rim * 0.7) * v, v * 0.55) * uA * smoothstep(1.0, 0.94, r); }`;
const MOTES = 26;
const moteMat = () => new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(1, 1, 1) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute float aS; attribute float aA; varying float vA; void main() { vA = aA; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = aS * projectionMatrix[1][1] * 420.0 / max(1.0, -m.z); }',
  fragmentShader: 'varying float vA; uniform vec3 uC; void main() { float r = length(gl_PointCoord * 2.0 - 1.0); float a = smoothstep(1.0, 0.0, r); gl_FragColor = vec4(mix(uC, vec3(1.0), smoothstep(0.5, 0.0, r)) * a * vA, a * vA); }' });
const ZP = new THREE.Vector3(0, 0, 1), ZN = new THREE.Vector3(0, 0, -1);
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

export class CastFx {
  constructor(scene) {
    const g = this.g = new THREE.Group(); scene.add(g); g.renderOrder = 20;
    const Q = (m, z) => { const q = new THREE.Mesh(quad, m); q.position.z = z; q.frustumCulled = false; q.renderOrder = 20 + z; q.visible = false; g.add(q); return q; };
    this.rune = Q(mat(RUNE, {}), -1); this.rune.material.side = THREE.DoubleSide; g.remove(this.rune); scene.add(this.rune); this.core = Q(mat(CORE, { uFire: { value: 0 } }), 0.4);
    this.shock = new THREE.Mesh(quad, mat(SHOCK, { uK: { value: 0 }, uTw: { value: 0 } })); this.shock.frustumCulled = false; this.shock.visible = false; this.shock.renderOrder = 19; scene.add(this.shock);
    const geo = new THREE.BufferGeometry(); this.pos = new Float32Array(MOTES * 3); this.sz = new Float32Array(MOTES); this.al = new Float32Array(MOTES);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); geo.setAttribute('aS', new THREE.BufferAttribute(this.sz, 1)); geo.setAttribute('aA', new THREE.BufferAttribute(this.al, 1));
    this.pts = new THREE.Points(geo, moteMat()); this.pts.frustumCulled = false; this.pts.visible = false; this.pts.renderOrder = 22; scene.add(this.pts);
    this.m = Array.from({ length: MOTES }, (_, i) => ({ a: i * 2.4, r: 3 + (i % 5) * 1.1, h: Math.sin(i * 1.7), s: 0.5 + ((i * 7) % 10) / 14, p: new THREE.Vector3(), v: new THREE.Vector3() }));
    this.t = 0; this.shT = -1; this.loose = -1;
  }
  begin(col, o = {}) { this.o = o; const c = new THREE.Color(col); { const h = {}; c.getHSL(h); c.setHSL(h.h, Math.min(1, h.s * 1.1), Math.max(0.5, Math.min(0.66, h.l))); } for (const q of [this.rune, this.core, this.shock, this.pts]) q.material.uniforms.uC.value.copy(c); this.core.material.uniforms.uFire.value = o.fire ? 1 : 0; this.loose = -1; this.t = 0; }
  // at: where the palm is. wind: 0..1 how far it has gathered. size: the light in the palm. let go with release()
  tick(dt, at, wind, size, showRune, palm) {
    this.t += dt; const o = this.o || {}, L = this.loose; if (L >= 0) this.loose += dt;
    const after = L < 0 ? 0 : Math.min(1, L / 0.34), gone = ease(after);
    if (at) this.g.position.copy(at);
    const U = this.core.material.uniforms; U.uT.value = this.t; const s = size * (1 + 0.05 * Math.sin(this.t * 31)); this.core.visible = s > 0.03; this.core.scale.setScalar(Math.max(0.01, s * 3.4)); U.uA.value = Math.min(1, s * 1.6);
    const R = this.rune.material.uniforms, rk = showRune ? ease(wind * 1.25) * (1 - ease(L < 0 ? 0 : (L - 0.08) / 0.34)) : 0; this.rune.visible = rk > 0.01; R.uT.value = this.t * 1.7 + ease(wind) * 1.2; R.uA.value = rk * (palm && palm.n.z > 0.2 ? 0.5 : 0.9);
    this.rune.scale.setScalar((o.wide ? 4.6 : 3.7) * (0.45 + 0.55 * ease(wind)) * (1 + 0.55 * (1 - (1 - after) ** 3)));
    if (palm && (L < 0 || L < 0.03)) { this.rune.position.copy(at || this.g.position).addScaledVector(palm.n, 0.5); this.rune.quaternion.setFromUnitVectors(ZP, palm.n); } else if (L >= 0) this.rune.position.addScaledVector(palm ? palm.n : ZN, dt * 5);
    // the motes: wound in to the palm, then flung out with the hand
    const show = (wind > 0.02 && L < 0) || (L >= 0 && after < 1); this.pts.visible = show;
    if (show) { for (let i = 0; i < MOTES; i++) { const M = this.m[i];
      if (L < 0) { const k = 1 - ease(wind), a = M.a + this.t * (5 + M.s * 4), r = 0.7 + M.r * (0.25 + 0.95 * k); M.p.set(this.g.position.x + Math.cos(a) * r, this.g.position.y + Math.sin(a) * r * 0.9 + M.h * k, this.g.position.z + Math.sin(a * 0.7) * r * 0.5); this.al[i] = Math.min(1, wind * 2) * 0.9; this.sz[i] = 0.32 + 0.3 * M.s;
        if (o.pull) M.v.set(0, 0, 0); else { const w = 26 + 34 * M.s; M.v.set(Math.cos(a) * w * (o.wide ? 1.7 : 0.8), Math.sin(a) * w * (o.wide ? 0.8 : 0.8) + 4, -(o.wide ? 10 : 70) * (0.4 + M.s)); } }
      else { M.v.multiplyScalar(Math.exp(-3.2 * dt)); M.v.y -= (o.fire ? -14 : 9) * dt; M.p.addScaledVector(M.v, dt); this.al[i] = (1 - after) ** 1.4; this.sz[i] = (0.32 + 0.3 * M.s) * (1 - 0.6 * after); }
      this.pos[i * 3] = M.p.x; this.pos[i * 3 + 1] = M.p.y; this.pos[i * 3 + 2] = M.p.z; }
      for (const k of ['position', 'aS', 'aA']) this.pts.geometry.attributes[k].needsUpdate = true; }
    if (this.shT >= 0) { this.shT += dt; const k = this.shT / (this.shD || 0.34); if (k >= 1) { this.shT = -1; this.shock.visible = false; } else { const S = this.shock.material.uniforms, e = 1 - (1 - k) ** 2.6; S.uK.value = (o.pull ? 1 - e : e); S.uT.value = this.t; S.uA.value = (1 - k) ** 1.2 * 0.95; this.shock.visible = true; if (at && this.shT < 0.075) { this.shock.position.copy(at); this.shock.position.z -= 2; } this.shock.position.addScaledVector(this.shV, dt); } }
  }
  release(at, o = {}) { if (this.loose >= 0) return; this.loose = 0; if (o.shock) { this.shT = 0; this.shD = o.dur || 0.34; this.shock.position.copy(at); this.shock.position.z -= 2; this.shock.scale.setScalar(o.shock); this.shV = new THREE.Vector3(o.vx || 0, o.vy || 0, -(o.vz === undefined ? 34 : o.vz)); this.shock.material.uniforms.uTw.value = o.twist || 0; this.shock.rotation.set(o.flat ? -1.15 : 0, 0, 0); } }
  hide() { this.core.visible = false; if (this.loose < 0 || this.loose > 0.5) this.rune.visible = false; if (this.loose < 0) { this.pts.visible = false; } }
  get busy() { return this.shT >= 0 || (this.loose >= 0 && this.loose < 0.44); }
  dispose(scene) { scene.remove(this.g); scene.remove(this.rune); scene.remove(this.shock); scene.remove(this.pts); for (const q of [this.rune, this.core, this.shock, this.pts]) q.material.dispose(); this.pts.geometry.dispose(); }
}

// Lightning in the hand (NOTES 425): a few crooked threads from the fingertips to the light they hold, struck afresh many
// times a second
export class CastArcs {
  constructor(scene, n = 6, k = 7) { this.n = n; this.k = k; const V = n * k * 2, g = new THREE.BufferGeometry(), idx = []; for (let a = 0; a < n; a++) for (let i = 0; i < k - 1; i++) { const q = (a * k + i) * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    this.P = new Float32Array(V * 3); this.U = new Float32Array(V); for (let i = 0; i < V; i++) this.U[i] = i % 2 ? 1 : -1; g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('aU', new THREE.BufferAttribute(this.U, 1)); g.setIndex(idx);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(0.7, 0.85, 1) }, uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float aU; varying float vU; void main() { vU = aU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float vU; uniform vec3 uC; uniform float uA; void main() { float d = abs(vU), c = smoothstep(0.34, 0.1, d), g = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(vec3(1.0) * c + uC * g * g * 0.8, 1.0) * uA; }' }));
    this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 23; scene.add(this.m); this.z = 0; this.scene = scene; }
  // from: points to strike out of; to: where they go (null: out into the air); on: 0..1
  tick(dt, from, to, on, col, sky = false) {
    this.m.visible = on > 0.02 && from.length > 0; if (!this.m.visible) return; if (col) this.m.material.uniforms.uC.value.copy(col); this.m.material.uniforms.uA.value = on * (0.7 + 0.3 * Math.random()); this.z -= dt; if (this.z > 0) return; this.z = 0.034;
    const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), S = new THREE.Vector3(), q = new THREE.Vector3(), r = () => Math.random() - 0.5; let o = 0;
    for (let a = 0; a < this.n; a++) { const lit = Math.random() < 0.72; A.copy(from[a % from.length]); if (sky && a % 2 === 0) B.copy(A).add(q.set(r() * 5, 5 + Math.random() * 7, -r() * 2)); else if (to && a < from.length) B.copy(to); else if (Math.random() < 0.5 && from.length > 1) B.copy(from[(a + 1 + Math.floor(Math.random() * (from.length - 1))) % from.length]); else B.copy(A).add(q.set(r() * 5, r() * 4 + 1.6, r() * 2));
      D.copy(B).sub(A); const L = D.length() || 1, w = lit ? 0.2 + 0.16 * Math.random() : 0;
      for (let i = 0; i < this.k; i++) { const u = i / (this.k - 1), j = L * 0.2 * Math.sin(u * Math.PI); q.copy(A).addScaledVector(D, u).add(S.set(r() * j, r() * j, r() * j * 0.5)); S.copy(D).cross(q).normalize().multiplyScalar(w * (1 - 0.6 * u) * (i === 0 || i === this.k - 1 ? 0.3 : 1)); this.P[o++] = q.x - S.x; this.P[o++] = q.y - S.y; this.P[o++] = q.z - S.z; this.P[o++] = q.x + S.x; this.P[o++] = q.y + S.y; this.P[o++] = q.z + S.z; } }
    this.m.geometry.attributes.position.needsUpdate = true;
  }
  dispose() { this.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
// Sparks shed along the way by whatever is moving: each is left where it was and drifts
export class CastEmbers {
  constructor(scene, n = 40) { this.n = n; this.i = 0; this.q = Array.from({ length: n }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), t: 1, T: 1, s: 0 })); const g = new THREE.BufferGeometry(); this.P = new Float32Array(n * 3); this.Z = new Float32Array(n); this.A = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('aS', new THREE.BufferAttribute(this.Z, 1)); g.setAttribute('aA', new THREE.BufferAttribute(this.A, 1)); this.m = new THREE.Points(g, moteMat()); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 22; scene.add(this.m); this.scene = scene; this.last = null; this.due = 0; }
  tick(dt, at, rate, col, up = 7) {
    if (col) this.m.material.uniforms.uC.value.copy(col); const r = () => Math.random() - 0.5;
    if (at && rate > 0) { this.due += rate * dt; while (this.due >= 1) { this.due--; const Q = this.q[this.i = (this.i + 1) % this.n], u = Math.random(); Q.p.copy(at); if (this.last) Q.p.lerp(this.last, u); Q.p.x += r() * 1.2; Q.p.y += r() * 1.2; Q.p.z += r() * 0.8; if (this.last) Q.v.copy(at).sub(this.last).multiplyScalar(0.18 / Math.max(dt, 1e-3)); else Q.v.set(0, 0, 0); Q.v.x += r() * 5; Q.v.y += up * (0.4 + Math.random()); Q.v.z += r() * 4; Q.t = 0; Q.T = 0.22 + Math.random() * 0.3; Q.s = 0.18 + Math.random() * 0.4; } }
    this.last = at ? (this.last || new THREE.Vector3()).copy(at) : null; let on = false;
    this.q.forEach((Q, i) => { if (Q.t < Q.T) { on = true; Q.t += dt; Q.v.multiplyScalar(Math.exp(-3 * dt)); Q.p.addScaledVector(Q.v, dt); } const k = Math.max(0, 1 - Q.t / Q.T); this.P[i * 3] = Q.p.x; this.P[i * 3 + 1] = Q.p.y; this.P[i * 3 + 2] = Q.p.z; this.Z[i] = Q.s * (0.4 + 0.6 * k); this.A[i] = k; });
    this.m.visible = on; if (on) for (const k of ['position', 'aS', 'aA']) this.m.geometry.attributes[k].needsUpdate = true;
  }
  dispose() { this.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}

// The streak a blade leaves: a ribbon through where its edge has just been (not a picture of a slash laid over the view)
export class BladeTrail {
  constructor(scene, rows = 64, life = 0.13) {
    this.life = life; this.rows = rows; this.H = []; const g = new THREE.BufferGeometry(), idx = [];
    this.p = new Float32Array(rows * 2 * 3); this.u = new Float32Array(rows * 2 * 2); for (let i = 0; i < rows - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(this.u, 2)); g.setIndex(idx);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(1, 0.97, 0.88) }, uA: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vU; uniform vec3 uC; uniform float uA; void main() { float age = vU.x, e = vU.y; float w = 0.5 + 0.5 * sin(e * 41.0 + sin(e * 17.0) * 2.0), gone = age + (1.0 - e) * 0.42 + w * 0.26; float a = smoothstep(1.0, 0.55, gone) * smoothstep(0.12, 0.8, e) * smoothstep(1.0, 0.95, e) * (0.55 + 0.45 * w); float edge = smoothstep(0.80, 0.95, e) * (1.0 - age);   /* (NOTES 499) it wears off in strands, longest at the tip; it was a flat wedge with straight sides */ float v = a * 0.5 + edge * a * 0.9; gl_FragColor = vec4(mix(uC, vec3(1.0), edge) * v, v * 0.6) * uA; }' }));
    this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 12; scene.add(this.m);
  }
  // base, tip: the blade's edge now, or null when there is nothing to draw. speed below which it leaves nothing
  tick(dt, base, tip) {
    for (const h of this.H) h.t += dt; while (this.H.length && this.H[this.H.length - 1].t > this.life) this.H.pop();
    if (base) this.H.unshift({ t: 0, a: base.clone(), b: tip.clone() });
    const n = this.H.length; if (n < 2) { this.m.visible = false; return; }
    const at = (k) => this.H[Math.max(0, Math.min(n - 1, k))], cr = (p0, p1, p2, p3, f, o) => { const f2 = f * f, f3 = f2 * f; for (const c of ['x', 'y', 'z']) o[c] = 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f3); return o; };
    const A = new THREE.Vector3(), B = new THREE.Vector3();
    for (let i = 0; i < this.rows; i++) { const s = (i / (this.rows - 1)) * (n - 1), k = Math.min(n - 2, Math.floor(s)), f = s - k; cr(at(k - 1).a, at(k).a, at(k + 1).a, at(k + 2).a, f, A); cr(at(k - 1).b, at(k).b, at(k + 1).b, at(k + 2).b, f, B);
      const age = Math.min(1, (at(k).t + (at(k + 1).t - at(k).t) * f) / this.life); this.p.set([A.x, A.y, A.z, B.x, B.y, B.z], i * 6); this.u.set([age, 0, age, 1], i * 4); }
    this.m.geometry.attributes.position.needsUpdate = this.m.geometry.attributes.uv.needsUpdate = true; this.m.visible = true;
    let sp = 0; for (let k = 0; k < Math.min(n - 1, 3); k++) sp += this.H[k].b.distanceTo(this.H[k + 1].b); this.m.material.uniforms.uA.value = Math.min(1, Math.max(0, (sp / Math.min(n - 1, 3) / Math.max(dt, 1e-3) - 40) / 160));
  }
  clear() { this.H.length = 0; this.m.visible = false; }
}
