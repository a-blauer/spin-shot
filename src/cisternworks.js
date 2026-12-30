// (NOTES 505) What moves in the Drowned Cistern, and what in it is light: the glow-worms on the vaults and their likeness in the black water, the water itself and what a
// sound does to it, the last of the First King's water coming down through the hole, four dinner bells on their chains with a stone hat at the other end of each, the
// great bell, the sluice gate. Who is hurt by what is the fight's (leviathan.js).
import * as THREE from 'three';
import { toonMaterial, G as UNI } from './render.js';
import { PRIM, shapeId } from './world.js';
import { V3, TAU, clamp, rnd, ss, lerp, softGlow } from './beh.js';
import { stone, stoneMat } from './stone.js';
import * as P from './props_cistern.js';

const { CI, roofAt } = P, D2R = Math.PI / 180, UP = V3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _s = V3(), _a = V3(), _b = V3(), _e = new THREE.Euler();
const wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const PILLARS = CI.PX.flatMap((x) => CI.PX.map((y) => [x, y]));
const mesh = (pair, mat) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; return new THREE.Mesh(g, mat); };
const BRONZE = [[0.86, 0.62, 0.28], [0.62, 0.42, 0.18], [1, 0.8, 0.44]], STONES = [[0.8, 0.75, 0.64], [0.66, 0.62, 0.53], [0.88, 0.84, 0.73]], BRICKS = [[0.6, 0.38, 0.29], [0.5, 0.31, 0.24], [0.7, 0.45, 0.35]], WOOD = [[0.48, 0.34, 0.21], [0.36, 0.25, 0.15], [0.56, 0.41, 0.26]];
export { BRONZE, STONES, BRICKS, WOOD };

// ---------------------------------------------------------------- what the stars and the water both know: which glow-worm is where, where the beast is, what has made a noise
const CELL = 200, NC = 60;
function sky() {      // one to a cell of 200 by 200 at the most: where in it (r, g), how bright (b, 0: nobody), when it winks (a)
  const d = new Uint8Array(NC * NC * 4); for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const k = (j * NC + i) * 4, id = j * 131 + i * 17, x = (i - NC / 2 + 0.5) * CELL, y = (j - NC / 2 + 0.5) * CELL, thick = 0.5 + 0.5 * Math.sin(x * 0.0011 + 1.3) * Math.cos(y * 0.0013 - 0.6); d[k] = 40 + 175 * wv(id * 1.7); d[k + 1] = 40 + 175 * wv(id * 2.9); d[k + 2] = wv(id * 5.3) < 0.30 + 0.62 * thick && Math.hypot(x, y) > 760 ? 70 + 185 * wv(id * 7.1) ** 3 : 0; d[k + 3] = 255 * wv(id * 3.7); }
  const t = new THREE.DataTexture(d, NC, NC, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return { d, t };
}
export class Dark {
  constructor(F) {
    this.F = F; const S = sky(); this.sky = S; this.U = { t: { value: 0 }, c: { value: new THREE.Vector2(F.c[0], F.c[1]) }, body: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, -9999, 0, 1)) }, snd: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 99, 0)) }, st: { value: S.t }, dim: { value: 1 }, hole: { value: 0 } }; this.sn = 0;
    const pos = [], b = [], th = [], tb = []; for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const k = (j * NC + i) * 4; if (!S.d[k + 2]) continue; const x = (i - NC / 2 + S.d[k] / 255) * CELL, y = (j - NC / 2 + S.d[k + 1] / 255) * CELL; if (Math.max(Math.abs(x), Math.abs(y)) > CI.W - 60) continue; const z = roofAt(x, y).z - 20, L = 40 + 190 * wv(i * 3 + j * 7) ** 2; pos.push(F.c[0] + x, z, F.c[1] + y); b.push(S.d[k + 2] / 255, S.d[k + 3] / 255); for (const q of [0, 1]) { th.push(F.c[0] + x, z - q * L, F.c[1] + y); tb.push(S.d[k + 2] / 255 * (1 - q), S.d[k + 3] / 255); } }
    const HEAD = `attribute vec2 b; uniform float t; uniform vec4 body[10]; uniform vec4 snd[5]; uniform float dim; varying float k;
      float lit(vec3 w) { float v = b.x * (0.72 + 0.28 * sin(t * (0.5 + b.y) + b.y * 40.0)); for (int i = 0; i < 10; i++) { vec3 d = w - body[i].xyz; d.y *= 0.7; v *= smoothstep(body[i].w * 0.72, body[i].w * 1.15, length(d)); } for (int i = 0; i < 5; i++) { if (snd[i].z > 3.0) continue; float d = distance(w.xz, snd[i].xy) - snd[i].z * 3600.0; v += b.x * snd[i].w * exp(-d * d / 90000.0) * exp(-snd[i].z * 0.9); } return v * dim; }`;
    const mk = (vs, fs) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.U, vertexShader: HEAD + vs, fragmentShader: 'varying float k; ' + fs });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('b', new THREE.Float32BufferAttribute(b, 2)); this.p = new THREE.Points(g, mk('void main() { k = lit(position); vec4 m = viewMatrix * vec4(position, 1.0); gl_PointSize = clamp((34.0 + 62.0 * b.x * b.x) * projectionMatrix[1][1] * 420.0 / max(1.0, -m.z), 2.4, 26.0); gl_Position = projectionMatrix * m; }', 'void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, r); gl_FragColor = vec4(mix(vec3(0.05, 0.62, 0.62), vec3(0.80, 1.0, 0.95), smoothstep(0.55, 0.95, a)) * (a * a * 0.75 + smoothstep(0.6, 0.9, a)) * k * 1.5, 1.0); }'));
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(th, 3)); h.setAttribute('b', new THREE.Float32BufferAttribute(tb, 2)); this.l = new THREE.LineSegments(h, mk('void main() { k = lit(position); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', 'void main() { gl_FragColor = vec4(vec3(0.16, 0.66, 0.62) * k * 0.9, 1.0); }'));
    for (const q of [this.p, this.l]) { q.frustumCulled = false; q.userData.noShadow = true; F.g.scene.add(q); }
  }
  // a noise at (x, y): a wave of light goes out through them from there
  noise(x, y, k) { const S = this.U.snd.value[this.sn = (this.sn + 1) % 5]; S.set(this.F.c[0] + x, this.F.c[1] + y, 0, k); }
  frame(dt, time, L) { const U = this.U; U.t.value = time; for (const s of U.snd.value) s.z += dt; if (L) for (let i = 0; i < 10; i++) { const p = L.mid(i < 2 ? i : Math.round(i * 1.8)); U.body.value[i].set(p.x, p.y, p.z, 300); } }
  off() { for (const q of [this.p, this.l]) { q.removeFromParent(); q.geometry.dispose(); q.material.dispose(); } this.sky.t.dispose(); }
}

// ---------------------------------------------------------------- the water: black, a hand deep over the whole floor. The glow-worms stand in it; what falls or steps in it sends small waves out; and where the
// beast's song reaches it, it stands up in patterns. song: where from, which way, how wide (half), how far, how much of its warning is over (0 to 1); it does not go through a pillar
export class Water {
  constructor(F, dark) {
    this.F = F; this.z = CI.WATER; this.k = 0; const g = new THREE.PlaneGeometry(2 * CI.W + 40, 2 * CI.W + 40, 1, 1); g.rotateX(-Math.PI / 2); this.rn = 0;
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...dark.U, rp: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 99, 0)) }, so: { value: new THREE.Vector4(0, 0, 0, 0) }, sk: { value: new THREE.Vector4(0, 0, 6000, 0) }, pil: { value: PILLARS.map(([x, y]) => new THREE.Vector3(F.c[0] + x, F.c[1] + y, 1)) }, lamp: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 500, 0, 0)) }, lcol: { value: Array.from({ length: 8 }, () => new THREE.Vector3(1, 0.7, 0.35)) }, sun: { value: new THREE.Vector4(0, 0, 1, 0) }, tint: { value: new THREE.Color(0.02, 0.075, 0.08) }, low: { value: 0 } },
      vertexShader: 'varying vec3 w; void main() { vec4 q = modelMatrix * vec4(position, 1.0); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
      fragmentShader: `uniform float t; uniform vec2 c; uniform vec4 body[10]; uniform vec4 snd[5]; uniform sampler2D st; uniform float dim; uniform vec4 rp[12]; uniform vec4 so; uniform vec4 sk; uniform vec3 pil[16]; uniform vec4 lamp[8]; uniform vec3 lcol[8]; uniform vec4 sun; uniform vec3 tint; uniform float low; varying vec3 w;
      float h(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec2 q = w.xz - c; vec3 V = normalize(cameraPosition - w); float far = distance(cameraPosition, w);
        vec2 dn = vec2(n(q * 0.0062 + vec2(t * 0.11, t * 0.05)) - n(q * 0.0062 + vec2(t * 0.11 + 3.1, t * 0.05)), n(q * 0.0062 + vec2(-t * 0.07, t * 0.09)) - n(q * 0.0062 + vec2(-t * 0.07, t * 0.09 + 3.1))) * 0.030; float cr = 0.0;
        for (int i = 0; i < 12; i++) { if (rp[i].z > 2.4) continue; vec2 d = w.xz - rp[i].xy; float l = length(d) + 0.001, e = l - rp[i].z * 520.0, a = rp[i].w * exp(-rp[i].z * 1.5) * exp(-e * e / 9000.0); float s = sin(e * 0.075); dn += d / l * s * a * 0.16; cr += max(0.0, s) * a * 0.35; }
        // the song
        float sg = 0.0, edge = 0.0; if (sk.w > 0.0) { vec2 d = w.xz - so.xy; float r = length(d) + 0.001, an = abs(atan(sin(atan(d.y, d.x) - so.z), cos(atan(d.y, d.x) - so.z))); float in1 = min((so.w - an) * r, sk.z - r); if (so.w > 3.1) in1 = sk.z - r; float sh = 1e5; for (int i = 0; i < 16; i++) { vec2 e = pil[i].xy - so.xy; float al = dot(e, d) / r; if (al < 0.0 || al > r) continue; sh = min(sh, abs(e.x * d.y - e.y * d.x) / r - ${CI.BR.toFixed(1)}); } in1 = min(in1, sh); sg = smoothstep(0.0, 16.0, in1) * sk.w; edge = smoothstep(26.0, 6.0, abs(in1 - 8.0)) * sk.w;
          if (sg > 0.0) { vec2 p = d * 0.0125; float a = 1.0 + floor(sk.x * 3.0) * 0.5, b = 2.0 + floor(sk.x * 4.0) * 0.5, ch = cos(a * p.x) * cos(b * p.y) - cos(b * p.x) * cos(a * p.y); float jit = 0.5 + 0.5 * sin(t * 38.0); float ln = smoothstep(0.30, 0.05, abs(ch)) * (0.65 + 0.35 * jit), fr = step(r, sk.x * sk.z), fz = smoothstep(420.0, 0.0, abs(r - sk.x * sk.z)); dn += vec2(sin(b * p.x + t * 20.0), sin(a * p.y - t * 17.0)) * 0.05 * sg; sg *= 0.20 + 0.42 * ln * (0.55 + 0.45 * fr) + 0.16 * fr + 0.38 * fz; } }
        vec3 N = normalize(vec3(dn.x, 1.0, dn.y)); float fz = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0); vec3 R = reflect(-V, N); R.y = max(R.y, 0.02);
        vec3 col = tint * (0.8 + 0.5 * n(q * 0.0016 + t * 0.02)); col += vec3(0.040, 0.110, 0.105) * fz;
        { float l2 = length(R.xz) + 1e-4, sl = R.y * 0.62 / l2, bt = 1e9; vec2 r2 = R.xz / l2; vec3 bc = vec3(0.0); for (int i = 0; i < 16; i++) { vec2 e = pil[i].xy - w.xz; float t0 = dot(e, r2); if (t0 < 0.0 || t0 > bt) continue; float dp = abs(e.x * r2.y - e.y * r2.x), h = t0 * sl; if (h > (pil[i].z > 0.5 ? 2000.0 : 720.0)) continue; float ra = h < 565.0 ? 300.0 : h > 1640.0 ? 205.0 + 200.0 * (h - 1640.0) / 360.0 : 205.0; if (dp > ra) continue; bt = t0; float sh = 1.0 - 0.7 * dp / ra; bc = (h < 565.0 ? vec3(0.30, 0.34, 0.31) : vec3(0.56, 0.62, 0.62)) * (0.45 + 0.55 * sh); }
          for (int i = 0; i < 10; i++) { if (body[i].y > 1300.0) continue; vec3 e = body[i].xyz - w, rd = normalize(vec3(r2.x, sl, r2.y)); float t0 = dot(e, rd); if (t0 < 0.0 || t0 > bt) continue; float dp = length(e - rd * t0); if (dp > 150.0) continue; bc = vec3(0.74, 0.70, 0.80) * (1.0 - 0.55 * dp / 150.0); bt = t0; }
          if (bt < 1e8) col = mix(col, bc, (0.10 + 0.52 * fz) * exp(-bt / 5200.0)); else col += vec3(0.075, 0.045, 0.040) * fz * (0.6 + 0.4 * dim); }
        // the glow-worms, upside down in it
        { vec2 s = (q + R.xz / R.y * 2650.0) / ${CELL}.0 + ${NC / 2}.0, ce = floor(s); if (min(s.x, s.y) > 0.0 && max(s.x, s.y) < ${NC}.0) { vec4 S = texture2D(st, (ce + 0.5) / ${NC}.0); if (S.b > 0.01) { vec2 o = fract(s) - S.rg; float d = length(o) * ${CELL}.0 / (1.0 + 0.0002 * far), v = S.b * (0.72 + 0.28 * sin(t * (0.5 + S.a) + S.a * 40.0)); vec2 sw = c + (ce + S.rg - ${NC / 2}.0) * ${CELL}.0; for (int i = 0; i < 10; i++) if (body[i].y > 1700.0) v *= smoothstep(200.0, 340.0, distance(sw, body[i].xz)); for (int i = 0; i < 5; i++) { if (snd[i].z > 3.0) continue; float e = distance(sw, snd[i].xy) - snd[i].z * 3600.0; v += S.b * snd[i].w * exp(-e * e / 90000.0) * exp(-snd[i].z * 0.9); } col += mix(vec3(0.10, 0.78, 0.74), vec3(0.8, 1.0, 0.95), v * 0.5) * v * smoothstep(34.0, 4.0, d) * (0.34 + 0.66 * fz) * dim; } } }
        for (int i = 0; i < 8; i++) { if (lamp[i].w <= 0.0) continue; vec3 L = lamp[i].xyz - w; float d = length(L); vec3 l = L / d; float s = pow(max(0.0, dot(normalize(vec3(R.x, R.y * 0.42, R.z)), normalize(vec3(l.x, l.y * 0.42, l.z)))), 420.0); col += lcol[i] * (s * 0.62 + 0.05 * exp(-d / 420.0)) * lamp[i].w; }
        // daylight, where it comes down
        { float d = length(w.xz - sun.xy); col += vec3(0.42, 0.62, 0.62) * sun.w * smoothstep(sun.z, sun.z * 0.2, d) * (0.16 + 0.5 * smoothstep(0.55, 0.8, n(q * 0.012 + vec2(t * 0.5, -t * 0.4)))); }
        col += vec3(0.34, 0.62, 0.58) * cr; vec2 b2 = abs(q); float eb = ${CI.W}.0 - max(b2.x, b2.y); col += vec3(0.20, 0.42, 0.38) * smoothstep(38.0, 8.0, eb) * 0.6; for (int i = 0; i < 16; i++) { float d = length(w.xz - pil[i].xy) - ${(470 * CI.HS).toFixed(1)}; col += vec3(0.24, 0.50, 0.45) * smoothstep(30.0, 0.0, abs(d - 8.0 - 5.0 * sin(t * 1.3 + float(i)))) * 0.42; }
        float al = mix(0.66, 0.96, fz); if (sk.w > 0.0) { col = mix(col, vec3(1.0, 0.30, 0.12) + vec3(0.1, 0.5, 0.35) * sk.y, clamp(sg * 0.8, 0.0, 0.9)); col += vec3(1.0, 0.85, 0.6) * edge * 0.55; al = max(al, clamp(sg + edge, 0.0, 0.95)); }
        gl_FragColor = vec4(col, al * (1.0 - low)); }` });
    this.q = new THREE.Mesh(g, this.m); this.q.renderOrder = 0.9; this.q.frustumCulled = false; this.q.userData.noShadow = true; F.root.add(this.q); this.level(0);
  }
  // k: how much of it has gone (0: none). Marks, dust and feet go by its top
  level(k) { this.k = k; const y = this.z - 34 * k, g = this.F.g; this.q.position.copy(this.F.w(0, 0, y)); this.m.uniforms.low.value = ss((k - 0.7) / 0.3); if (k >= 1) { g.waterY = undefined; UNI.terrL.value = -1e9; this.q.visible = false; } else { g.waterY = y; UNI.terrL.value = y; } }
  ripple(x, y, k = 1) { const S = this.m.uniforms.rp.value[this.rn = (this.rn + 1) % 12]; S.set(this.F.c[0] + x, this.F.c[1] + y, 0, k); }
  // k: how loud it is about to be, 0 to 1; hit: the moment itself
  song(x, y, yaw, half, r, k, a, hit = 0) { const U = this.m.uniforms; U.so.value.set(this.F.c[0] + x, this.F.c[1] + y, yaw, half); U.sk.value.set(k, hit, r, a); }
  hush() { this.m.uniforms.sk.value.w = 0; }
  frame(dt) { for (const s of this.m.uniforms.rp.value) s.z += dt; }
  splash(x, y, r = 200, k = 1) {
    this.ripple(x, y, Math.min(1.6, 0.5 + r / 500)); const g = this.F.g, z = this.z - 30 * this.k; if (this.k > 0.9 || g.player.pos.distanceTo(this.F.w(x, y, 0)) > 7500) return; const n = Math.round(clamp(r / 26, 4, 26) * k);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = r * rnd(0.2, 0.9), s = rnd(0.4, 1.2) * r; g.fx.add({ pos: this.F.w(x + Math.cos(a) * q, y + Math.sin(a) * q, z + 6), vel: V3(Math.cos(a) * s * 0.8, rnd(0.9, 2.3) * r * k + 160, Math.sin(a) * s * 0.8), gravity: 1700, life: rnd(0.5, 1.1), size0: rnd(12, 26) + r * 0.03, size1: 8, c0: [0.62, 0.92, 0.9, 0.9], c1: [0.4, 0.75, 0.75, 0], groundY: z, tex: 'FX_Disc', chip: 6, glow: 0.4 }); }
    for (let i = 0; i < n / 4; i++) { const a = Math.random() * TAU; g.fx.add({ pos: this.F.w(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, z + 40), vel: V3(Math.cos(a) * r * 0.5, rnd(80, 220) + r * 0.5, Math.sin(a) * r * 0.5), drag: 2, gravity: 260, life: rnd(0.5, 0.9), size0: r * 0.3, size1: r * 0.8, rot: rnd(0, 360), c0: [0.62, 0.84, 0.84, 0.30], c1: [0.5, 0.75, 0.75, 0], tex: 'FX_Puff' }); }
  }
  off() { this.F.g.waterY = undefined; UNI.terrL.value = -1e9; this.q.geometry.dispose(); this.m.dispose(); }
}

// ---------------------------------------------------------------- (NOTES 572) the two sheets of water that stand up on both sides of what slides through it, from before its breast out and back. set(where, which way, how high) every frame it goes on; without that they fall
export class Wake {
  constructor(F) {
    this.F = F; this.k = 0; const U = 20, V = 7, p = [], ix = []; for (const e of [-1, 1]) { const o = p.length / 3; for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) p.push(e, i / U, j / V); for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = o + i * (V + 1) + j, b = a + V + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); this.u = { at: { value: new THREE.Vector4(0, 0, 0, 1) }, k: { value: 0 }, t: { value: 0 }, y: { value: 0 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.u, vertexShader: `uniform vec4 at; uniform float k; uniform float t; uniform float y; varying vec3 q; void main() { float e = position.x, u = position.y, v = position.z, n = 0.5 * sin(u * 9.0 - t * 16.0 + e) + 0.35 * sin(u * 19.0 - t * 27.0 + e * 2.0);
      float o = 84.0 + 230.0 * pow(u, 0.72) + v * v * (70.0 + 190.0 * u) * (1.0 + 0.16 * n), h = k * (56.0 + 262.0 * sin(3.14159 * min(1.0, u * 0.86 + 0.14))) * v * (1.0 - 0.30 * v) * (1.0 + 0.24 * n), l = 500.0 - 820.0 * u - 90.0 * v; q = vec3(u, v, e); gl_Position = projectionMatrix * viewMatrix * vec4(at.x + at.w * e * o + at.z * l, y + h, at.y - at.z * e * o + at.w * l, 1.0); }`,
      fragmentShader: `uniform float t; uniform float k; varying vec3 q; float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      void main() { float a = n2(vec2(q.x * 13.0 - t * 11.0 + q.z * 7.0, q.y * 1.4)), b = n2(vec2(q.x * 31.0 - t * 19.0, q.y * 3.0 + q.z)), top = 0.52 + 0.48 * a - 0.35 * smoothstep(0.75, 1.0, q.x) - (1.0 - k) * 0.25; if (q.y > top) discard; float s = 0.6 * a + 0.4 * b, ed = smoothstep(top - 0.16, top - 0.05, q.y); vec3 c = mix(vec3(0.12, 0.40, 0.45), vec3(0.42, 0.80, 0.82), smoothstep(0.1, 0.75, q.y + 0.35 * (s - 0.5))); c = mix(c, vec3(0.92, 1.0, 0.98), max(ed, step(0.70, s) * 0.8)); gl_FragColor = vec4(c, 1.0); }` }));
    this.m.frustumCulled = false; this.m.visible = false; this.m.userData.noShadow = true; F.root.add(this.m);
  }
  set(x, y, a, k = 1) { this.u.at.value.set(this.F.c[0] + x, this.F.c[1] + y, Math.sin(a), Math.cos(a)); this.w = k; }
  frame(dt, time) { this.k += ((this.w || 0) - this.k) * Math.min(1, dt * ((this.w || 0) > this.k ? 12 : 7)); this.w = 0; this.m.visible = this.k > 0.04 && this.F.water.k < 0.7; this.u.k.value = this.k; this.u.t.value = time % 300; this.u.y.value = this.F.water.z - 30 * this.F.water.k; }
}

// ---------------------------------------------------------------- falling water: a skin of it, streaks running down
const fallMat = (col = [0.62, 0.92, 0.94], a = 0.5) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: a }, col: { value: new THREE.Color(...col) }, rep: { value: new THREE.Vector2(10, 4) } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float t; uniform float a; uniform vec3 col; uniform vec2 rep; varying vec2 u; float h(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main() { float s = n(vec2(u.x * rep.x * 3.0, u.y * rep.y + t * 3.4)), q = n(vec2(u.x * rep.x * 9.0, u.y * rep.y * 1.7 + t * 5.2)); float v = smoothstep(0.42, 0.86, s * 0.6 + q * 0.4); gl_FragColor = vec4(col * (0.62 + 0.75 * v), a * (0.16 + 0.84 * v) * smoothstep(0.0, 0.05, u.y) * smoothstep(1.0, 0.94, u.y)); }` });
export class Falls {
  constructor(F, spouts) {
    this.F = F; const c = CI.ZS - CI.HC + Math.sqrt(CI.HC ** 2 + 2 * 1500 ** 2), cyl = (r0, r1, z0, z1, m, n = 20) => { const g = new THREE.CylinderGeometry(r1, r0, z1 - z0, n, 1, true), q = new THREE.Mesh(g, m); q.position.copy(F.w(0, 0, (z0 + z1) / 2)); q.userData.noShadow = true; q.renderOrder = 4; F.root.add(q); return q; }; this.top = c - 60;
    this.m = fallMat(); this.m2 = fallMat([0.6, 0.9, 0.92], 0.34); this.m2.uniforms.rep.value.set(26, 3); this.col = cyl(120, 84, 2700, this.top, this.m, 12); this.long = cyl(180, 84, 24, this.top, this.m, 14); this.skirt = cyl(GB.r + 46, GB.r + 4, 24, GB.z - GB.h + 12, this.m2, 26); this.sm = fallMat([0.6, 0.88, 0.9], 0.6); this.sm.uniforms.rep.value.set(3, 3);
    // the light that comes down with it
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.9, 1, 32, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0.16 }, col: { value: new THREE.Color(0.5, 0.86, 0.9) } }, vertexShader: 'varying vec2 u; varying vec3 n; varying vec3 v; void main() { u = uv; vec4 w = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); v = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform float t; uniform float a; uniform vec3 col; varying vec2 u; varying vec3 n; varying vec3 v; void main() { float f = pow(abs(dot(normalize(n), normalize(vec3(v.x, 0.0, v.z)))), 1.6); float s = 0.75 + 0.25 * sin(u.x * 60.0 + t * 0.3) * sin(u.x * 23.0 - t * 0.2); gl_FragColor = vec4(col * a * f * s * smoothstep(0.0, 0.35, u.y), 1.0); }' })); this.shaft.renderOrder = 5; this.shaft.userData.noShadow = true; F.root.add(this.shaft); this.wide = CI.HOLE;
    this.sp = spouts.map(([x, y, z, nx, ny, r]) => { const n = 9, V = [], U = [], I = [], H = z - 26, T = Math.sqrt(2 * H / 1700); for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const u = i / n, t = u * T, d = 70 + 330 * t, w = r * (1 + 0.25 * u); V.push(F.c[0] + x + nx * d - ny * e * w, z - 850 * t * t, F.c[1] + y + ny * d + nx * e * w); U.push((e + 1) / 2, 1 - u); } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const q = new THREE.Mesh(g, this.sm); q.userData.noShadow = true; q.renderOrder = 4; F.root.add(q); const d = 70 + 330 * T; return [x + nx * d, y + ny * d]; }); this.dt = 0; this.shape(true);
  }
  shape(bell) { this.bell = bell; this.col.visible = this.skirt.visible = bell; this.long.visible = !bell; }
  frame(dt, time, out = 0) {
    this.m.uniforms.t.value = this.m2.uniforms.t.value = this.sm.uniforms.t.value = this.shaft.material.uniforms.t.value = time; const c = this.top; this.shaft.scale.set(this.wide, c - 20, this.wide); this.shaft.position.copy(this.F.w(0, 0, (c + 20) / 2)); const W = this.F.water; if (!W || W.k > 0.8) return; this.dt -= dt; if (this.dt > 0) return; this.dt = 0.09; const L = this.sp[Math.floor(Math.random() * this.sp.length)]; if (Math.random() < 0.6) W.splash(L[0] + rnd(-40, 40), L[1] + rnd(-40, 40), 60, 0.8); const a = Math.random() * TAU, r = this.bell ? GB.r + 34 : rnd(0, 150); W.splash(Math.cos(a) * r, Math.sin(a) * r, 60, 0.8); void out;
  }
  off() { for (const m of [this.m, this.m2, this.sm, this.shaft.material]) m.dispose(); }
}

// ---------------------------------------------------------------- links of a chain, laid along whatever line is asked for: all of them one mesh, laid again every frame
export class Chains {
  constructor(F, n = 150) { this.m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(...P.chain())], toonMaterial({ vcol: true, instanced: true, double: true }), n); this.m.geometry.userData.keep = true; this.m.frustumCulled = false; this.n = n; this.i = 0; F.root.add(this.m); }
  begin() { this.i = 0; }
  // from a to b, hanging by so much in the middle; s how big the links are
  line(a, b, sag = 0, s = 1) { const d = a.distanceTo(b), L = 118 * s, n = Math.max(1, Math.round((d + sag * 1.4) / L)); let p = _a.copy(a).clone(); for (let i = 1; i <= n && this.i < this.n; i++) { const u = i / n, q = a.clone().lerp(b, u); q.y -= 4 * sag * u * (1 - u); const f = _b.copy(p).sub(q); const l = f.length(); if (l < 1) continue; f.divideScalar(l); _q.setFromUnitVectors(UP, f); _q.multiply(_r.setFromAxisAngle(UP, i % 2 ? Math.PI / 2 : 0)); _m.compose(_s.copy(p).add(q).multiplyScalar(0.5).clone(), _q, V3(s, l / L * s, s)); this.m.setMatrixAt(this.i++, _m); p = q; } }
  end() { this.m.count = this.i; this.m.instanceMatrix.needsUpdate = true; }
}

// ---------------------------------------------------------------- the dinner bells. Each on a chain over a wheel under the vault; at the other end a gnome's hat of stone keeps it up.
// st: 0 it hangs there   1 it has been rung   2 the beast has it (the hat comes down)   3 nothing there   4 the next one is let down
export const BELLZ = 1560, HATZ = 2150, BELLS = [[-2700, -2700], [2700, -2700], [-2700, 2700], [2700, 2700]], WHEELZ = 3060, BO = -190, HO = 250;
export class DinnerBells {
  constructor(F) {
    this.F = F; this.mat = toonMaterial({ vcol: true, double: true, rim: true, glow: 0.0001 }); this.hatM = toonMaterial({ vcol: true, double: true }); for (const m of [this.mat, this.hatM]) m.userData.keep = true;
    this.L = BELLS.map(([x, y], i) => { const e = x > 0 ? 1 : -1, B = { i, x, y, bx: x + BO * e, hx: x + HO * e, st: 0, t: 0, ax: 0, az: 0, vx: 0, vz: 0, lit: 0, z: BELLZ, hz: HATZ, hv: 0 }; B.G = new THREE.Group(); B.m = toonMaterial({ vcol: true, double: true, rim: true, glow: 0.0001 }); B.b = mesh(P.bell(), B.m); B.c = mesh(P.clapper(), this.hatM); B.G.add(B.b, B.c); F.root.add(B.G); B.h = mesh(P.hatStone(), this.hatM); F.root.add(B.h); const w = mesh(P.pulley(), this.hatM); w.position.copy(F.w(x, y, WHEELZ)); F.root.add(w); B.halo = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), softGlow([1, 0.72, 0.3])); B.halo.scale.setScalar(700); F.root.add(B.halo); return B; });
  }
  at(B) { return this.F.w(B.bx, B.y, B.z); }
  // it is struck, from that way
  hit(i, dir, k = 1) { const B = this.L[i]; if (!B || B.st > 1) return; B.vx += clamp(dir.z, -1, 1) * 1.5 * k; B.vz += clamp(-dir.x, -1, 1) * 1.5 * k; B.lit = 1; }
  set(i, st, live = true) { const B = this.L[i]; if (!B) return; B.st = st; B.t = 0; if (st === 2) { B.hv = 0; if (live) this.F.loud('S_ChainRun', B.x, B.y, 1.2, 1); } if (st === 4) { B.z = WHEELZ + 500; B.hz = WHEELZ + 200; B.ax = B.az = 0; if (live) this.F.loud('S_ChainRun', B.x, B.y, 0.8, 0.8); } if (st === 0) { B.z = BELLZ; B.hz = HATZ; } }
  // where a line meets one: [how far, which]
  ray(o, d, max, ex) { let best = null, who = -1; for (const B of this.L) { if (B.st > 1 && B.st !== 4) continue; const c = this.at(B); c.y -= 330; const R = 330 + ex, x = o.x - c.x, y = (o.y - c.y) * 0.94, z = o.z - c.z, dy = d.y * 0.94, A = d.x * d.x + dy * dy + d.z * d.z, b = x * d.x + y * dy + z * d.z, q = b * b - A * (x * x + y * y + z * z - R * R); if (q < 0) continue; const t = (-b - Math.sqrt(q)) / A; if (t >= 0 && t <= max && (best === null || t < best)) { best = t; who = B.i; } } return best === null ? null : [best, who]; }
  frame(dt, time, deaf) {
    const F = this.F, g = F.g; for (const B of this.L) {
      B.t += dt; B.lit = Math.max(0, B.lit - dt * 0.35); const h = Math.min(dt, 0.03); B.vx += (-B.ax * 9 - B.vx * 0.5) * h; B.vz += (-B.az * 9 - B.vz * 0.5) * h; B.ax += B.vx * h; B.az += B.vz * h;
      if (B.st === 4) { const u = ss(B.t / 2.4); B.z = lerp(WHEELZ + 500, BELLZ, u); B.hz = lerp(WHEELZ - 700, HATZ, u); if (B.t < 2.4 && Math.floor(B.t * 5) !== Math.floor((B.t - dt) * 5)) F.loud('S_ChainLink', B.x, B.y, 0.5, rnd(0.9, 1.1)); if (B.t >= 2.4) this.set(B.i, 0); }
      const here = B.st < 2 || B.st === 4; B.G.visible = here && B.z < 3000; B.h.visible = (here && B.hz < 2900) || (B.st === 2 && !B.down); if (here) { B.G.position.copy(F.w(B.bx, B.y, B.z)); B.G.rotation.set(B.ax, 0, B.az); B.c.rotation.set(-B.ax * 1.3 - B.vx * 0.12, 0, -B.az * 1.3 - B.vz * 0.12); B.h.position.copy(F.w(B.hx, B.y, B.hz)); B.h.rotation.set(0, B.i * 1.3, 0); }
      const k = here ? clamp((deaf ? 0.12 : 0.55 + 0.2 * Math.sin(time * 2.4 + B.i * 1.7)) + B.lit * 0.9, 0, 1.6) : 0; B.k = (B.k ?? 0) + (k - (B.k ?? 0)) * Math.min(1, dt * 5); B.m.uniforms.uGlow.value = 0.03 + 0.20 * B.k; B.halo.visible = B.k > 0.02; B.halo.position.copy(F.w(B.bx, B.y, B.z - 330)); B.halo.material.uniforms.a.value = 0.10 * B.k; void g;
      const W = F.w(B.x, B.y, WHEELZ - 60); if (here) { const s = B.x > 0 ? 1 : -1; F.chains.line(F.w(B.x + BO * s * 0.45, B.y, WHEELZ - 60), F.w(B.bx + Math.sin(-B.az) * -90, B.y, B.z + 110), 0, 0.8); F.chains.line(F.w(B.x + HO * s * 0.35, B.y, WHEELZ - 60), F.w(B.hx, B.y, B.hz + 690), 0, 0.8); } else if (B.st === 2 && B.t < 0.7) F.chains.line(W, F.w(B.x, B.y, WHEELZ - 60 - 900 * (1 - B.t / 0.7)), 0, 0.8);
    }
  }
}

// ---------------------------------------------------------------- the great bell: over the nave, with the water coming down on it; and then on a chain in the beast's mouth. r: how far its lip is from its middle
export const GB = { r: 300, h: 550, z: 2700, chain: 1500 };   // (NOTES 572) it was more than twice that, for a beast more than twice as big
export class GreatBell {
  constructor(F) { this.F = F; this.m = toonMaterial({ vcol: true, double: true, rim: true, glow: 0.0001 }); this.cm = toonMaterial({ vcol: true, double: true }); this.G = new THREE.Group(); this.b = mesh(P.bell(GB.r, GB.h, 1), this.m); this.c = mesh(P.clapper(GB.r, GB.h), this.cm); this.G.add(this.b, this.c); F.root.add(this.G); this.p = F.w(0, 0, GB.z); this.q = new THREE.Quaternion(); this.free = false; this.lit = 0; this.ax = 0; this.az = 0; this.vx = 0; this.vz = 0; this.scale = 1; this.v = V3(); }
  ring(k = 1, dir = null) { this.lit = Math.max(this.lit, k); if (dir) { this.vx += dir.z * 0.5 * k; this.vz -= dir.x * 0.5 * k; } }
  // p: where its crown is; up: which way that points
  put(p, up) { this.v.copy(p).sub(this.p); this.p.copy(p); _a.set(0, 1, 0).applyQuaternion(this.q); _q.setFromUnitVectors(_a, _b.copy(up).normalize()).multiply(this.q); this.q.slerp(_q, 0.5); }
  mid() { return V3(0, -GB.h * 0.55, 0).applyQuaternion(this.q).add(this.p); }
  frame(dt, time) {
    this.lit = Math.max(0, this.lit - dt * 0.8); this.m.uniforms.uGlow.value = 0.11 + 0.22 * this.lit; const h = Math.min(dt, 0.03); this.vx += (-this.ax * 5 - this.vx * 0.4) * h; this.vz += (-this.az * 5 - this.vz * 0.4) * h; this.ax += this.vx * h; this.az += this.vz * h; if (!this.free) { this.q.setFromEuler(_e.set(this.ax + 0.004 * Math.sin(time * 0.7), 0, this.az)); this.F.chains.line(this.F.w(0, 0, this.F.falls.top + 240), this.F.w(0, 0, GB.z + 190), 0, 1.7); }
    this.G.position.copy(this.p); this.G.quaternion.copy(this.q); this.G.scale.setScalar(this.scale); this.c.rotation.set(0.12 * Math.sin(time * 7) * this.lit, 0, 0.12 * Math.cos(time * 6) * this.lit);
  }
}

// ---------------------------------------------------------------- the sluice: two leaves of old timber, light through the cracks of them, water squirting in; the crest over it; and the way out behind it
export class Gate {
  constructor(F) {
    this.F = F; const [w, h] = CI.GATE, m = toonMaterial({ vcol: true, double: true }); this.k = 0; this.lv = [-1, 1].map((e) => { const G = new THREE.Group(); G.position.copy(F.w(e * w, CI.W + 40, 0)); const q = mesh(P.gateLeaf(), m); G.add(q); if (e > 0) q.scale.x = -1; F.root.add(G); return { e, G }; });
    const ch = mesh(P.channel(4200), m); ch.position.copy(F.w(0, CI.W + 40, 0)); F.root.add(ch); this.ch = ch; stone('cis').then((S) => { if (!S || !F.root) return; const q = new THREE.Mesh(S.crest, stoneMat(0xd8d4c4)); q.scale.setScalar(0.62); q.position.copy(F.w(0, CI.W - 34, 2560)); q.rotation.y = Math.PI; F.root.add(q); });
    // the day beyond: grey and violet, and something floating in it
    this.day = new THREE.Mesh(new THREE.PlaneGeometry(2 * w + 200, h + 200), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float t; uniform float a; varying vec2 u; void main() { vec3 c = mix(vec3(0.62, 0.58, 0.68), vec3(0.86, 0.80, 0.84), smoothstep(0.1, 0.7, u.y)); c = mix(vec3(0.34, 0.30, 0.36), c, smoothstep(0.10, 0.22, u.y + 0.05 * sin(u.x * 17.0) + 0.03 * sin(u.x * 41.0))); gl_FragColor = vec4(c * 1.15, a); }' })); this.day.position.copy(F.w(0, CI.W + 4100, h / 2)); F.root.add(this.day);
    // what of it comes through while it is shut: a line down the middle and a few cracks
    this.cr = [[0, 940, 16, 1800], [-420, 620, 8, 760], [500, 1100, 7, 900], [-820, 500, 6, 500], [860, 420, 6, 420]].map(([x, z, a, b], i) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({ color: 0xe6d8ea, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); q.position.copy(F.w(x, CI.W - 30, z)); q.rotation.y = Math.PI; q.userData.i = i; F.root.add(q); return q; }); this.fan = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), softGlow([0.72, 0.62, 0.8])); this.fan.scale.set(1500, 1300, 700); this.fan.position.copy(F.w(0, CI.W, 900)); F.root.add(this.fan); this.jt = 0;
    this.bits = []; this.solid = [F.g.phys.addDoor(new THREE.Box3(F.w(-w - 40, CI.W - 60, -100), F.w(w + 40, CI.W + 160, 2400)))];
  }
  burst(live = true) {
    if (this.k) return; this.k = 1; for (const s of this.solid) s.enabled = false; for (const L of this.lv) L.G.visible = false; for (const q of this.cr) q.visible = false; if (!live) return; const F = this.F, m = toonMaterial({ vcol: true, double: true }); m.userData.keep = true;
    for (let i = 0; i < 26; i++) { const q = mesh(P.plank(i), m), p = F.w(rnd(-1050, 1050), CI.W - 40, rnd(100, 1750)), v = V3(rnd(-500, 500), rnd(200, 1100), rnd(700, 2600)), w = V3(rnd(-5, 5), rnd(-4, 4), rnd(-5, 5)); q.position.copy(p); q.rotation.set(rnd(0, 6), rnd(0, 6), Math.PI / 2 + rnd(-0.4, 0.4)); F.bit(3.4, q, (b, dt) => { v.y -= 1500 * dt; q.position.addScaledVector(v, dt); if (q.position.y < 30) { q.position.y = 30; v.multiplyScalar(0.5); v.y = Math.abs(v.y) * 0.2; w.multiplyScalar(0.4); } q.rotation.x += w.x * dt; q.rotation.y += w.y * dt; q.rotation.z += w.z * dt; const s = clamp((b.life - b.t) / 0.6, 0.01, 1); q.scale.setScalar(s); }); }
  }
  frame(dt, time) {
    this.day.material.uniforms.t.value = time; const k = this.k ? 1 : 0; this.op = (this.op || 0) + (k - (this.op || 0)) * Math.min(1, dt * 1.5); this.fan.material.uniforms.a.value = 0.10 + 0.05 * Math.sin(time * 0.8) + 0.34 * this.op; if (this.k) return; for (const q of this.cr) q.material.opacity = 0.6 + 0.25 * Math.sin(time * (0.7 + q.userData.i * 0.2) + q.userData.i);
    // it leaks
    if ((this.jt -= dt) <= 0) { this.jt = 0.05; const F = this.F, g = F.g, i = Math.floor(Math.random() * 3), [x, z] = [[-430, 520], [470, 820], [20, 300]][i]; if (g.player.pos.distanceTo(F.w(x, CI.W, z)) < 6500) g.fx.add({ pos: F.w(x + rnd(-10, 10), CI.W - 60, z), vel: V3(rnd(-40, 40), rnd(20, 90), -rnd(380, 560)), gravity: 900, life: Math.sqrt(2 * z / 900) + 0.1, size0: 20, size1: 34, c0: [0.7, 0.92, 0.94, 0.8], c1: [0.6, 0.85, 0.88, 0.2], groundY: 30, tex: 'FX_Disc' }); }
  }
}
