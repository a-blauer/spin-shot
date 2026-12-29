// (NOTES 503) What moves in the Well of the First King: the water about his feet, the two gates (one of bones, one of swords), and the censers.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { PRIM, shapeId } from './world.js';
import { G as UNI } from './render.js';
import { stone, stoneMat } from './stone.js';
import * as T from './props_tomb.js';
import { WL, at, zAt } from './ch4_tomb.js';

const E3 = 57.2958, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, UP = V3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _s = V3(), STONEC = [[0.42, 0.48, 0.52], [0.34, 0.4, 0.44], [0.6, 0.64, 0.64]], BONEC = [[0.86, 0.8, 0.66], [0.74, 0.67, 0.52], [0.93, 0.88, 0.76]], BARK = [[0.42, 0.27, 0.19], [0.33, 0.21, 0.15], [0.36, 0.24, 0.52]], DUST = [0.6, 0.58, 0.52];

// ---------------------------------------------------------------- black water over the basin, the candles in it, and slow rings about whatever stands in it.
// out: how much of it has gone down the drain (0 to 1); it turns as it goes
export class Water {
  constructor(Ru) {
    this.R = Ru; const G = new THREE.RingGeometry(WL.PR - 40, 3006, 96, 10); G.rotateX(-Math.PI / 2); this.z = WL.Z[3] - 17; this.out = 0;
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, o: { value: 0 }, w: { value: 0 }, fog: { value: new THREE.Color(0x2c4148) }, gr: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) } },
      vertexShader: 'varying vec3 p; varying vec3 WP; void main() { p = position; vec4 q = modelMatrix * vec4(position, 1.0); WP = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
      fragmentShader: `uniform float t; uniform float o; uniform float w; uniform vec3 fog; uniform vec4 gr[8]; varying vec3 p; varying vec3 WP;
      float h(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float r = length(p.xz), a = atan(p.z, p.x); vec2 dr = p.xz - vec2(0.0, -1345.0); float dl = length(dr), sw = w * 900.0 / (dl + 260.0); float c = cos(sw), s = sin(sw); vec2 q = vec2(dr.x * c - dr.y * s, dr.x * s + dr.y * c);
        float a1 = n(q * 0.0052 + vec2(t * 0.06, -t * 0.045)), a2 = n(q * 0.0105 - vec2(t * 0.05, t * 0.07) + a1 * 1.7), v = a1 * 0.6 + a2 * 0.4; float line = smoothstep(0.035, 0.012, abs(v - 0.5)) * 0.55 + smoothstep(0.022, 0.006, abs(v - 0.66)) * 0.35;
        float edge = smoothstep(46.0, 6.0, 3000.0 - r) + smoothstep(46.0, 6.0, r - ${WL.PR + 6}.0); float ring = smoothstep(0.86, 1.0, sin((r - ${WL.PR}.0) * 0.045 - t * 1.5)) * smoothstep(420.0, 0.0, r - ${WL.PR}.0) * 0.6;
        vec3 e = normalize(cameraPosition - WP); float f = pow(1.0 - clamp(e.y, 0.0, 1.0), 3.0);
        vec3 col = mix(vec3(0.030, 0.105, 0.118), vec3(0.10, 0.30, 0.30), v * 0.75); col = mix(col, vec3(0.30, 0.52, 0.52), f * 0.55); col += vec3(0.42, 0.78, 0.72) * (line * 0.42 + ring * 0.4 + clamp(edge, 0.0, 1.0) * 0.55);
        float g = n(q * 0.021 + vec2(t * 0.4, t * 0.31)); float cn = pow(max(0.0, sin(a * 24.0 + a1 * 3.0)), 18.0) * smoothstep(2100.0, 2900.0, r) * smoothstep(0.45, 0.75, g); col += vec3(1.0, 0.66, 0.28) * cn * 0.75;
        float whirl = w > 0.001 ? smoothstep(0.62, 0.9, sin(atan(dr.y, dr.x) * 3.0 + 1900.0 / (dl + 160.0) * 4.0 - t * 7.0)) * smoothstep(1500.0, 200.0, dl) * min(1.0, w) : 0.0; col += vec3(0.6, 0.95, 0.88) * whirl * 0.5;
        float d = length(cameraPosition - WP); col = mix(col, fog * 0.62, clamp((d - 5200.0) * 0.00003, 0.0, 0.5));
        for (int i = 0; i < 8; i++) { if (gr[i].z < 1.0) continue; vec2 g2 = p.xz - gr[i].xy; float gl = length(g2) / gr[i].z + 0.06 * sin(atan(g2.y, g2.x) * 5.0 + t * 2.0); col = mix(col, vec3(0.012, 0.018, 0.020), smoothstep(1.0, 0.8, gl)); col += vec3(0.5, 0.85, 0.8) * smoothstep(0.16, 0.0, abs(gl - 1.05)) * (0.5 + 0.3 * sin(t * 5.0 - gl * 20.0)); col += vec3(0.2, 0.5, 1.0) * gr[i].w * smoothstep(1.2, 0.0, gl); }
        float al = (0.80 + 0.16 * f) * (1.0 - o * o); if (dl < 250.0 * min(1.0, w * 2.0)) discard; gl_FragColor = vec4(col, al); }` });
    this.q = new THREE.Mesh(G, this.m); this.q.position.copy(Ru.abs(0, 0, this.z)); this.q.renderOrder = 0.9; this.q.userData.noShadow = true; this.q.frustumCulled = false; Ru.root.add(this.q); this.own = G; this.top(0);
  }
  // marks, dust and splashes lie on it (game.zoneZ, fxmat.js), as long as it is there
  top(k) { const g = this.R.g; if (k >= 1) { g.waterY = undefined; UNI.terrL.value = -1e9; } else { g.waterY = this.R.abs(0, 0, this.z - 44 * k).y; UNI.terrL.value = g.waterY; } }
  // whoever walks in it
  frame(dt) {
    const R = this.R, g = R.g, u = this.m.uniforms; u.t.value = R.t; if (this.out !== this.was) { this.was = this.out; this.top(this.out); } u.o.value = this.out; u.w.value = this.w || 0; this.q.position.y = this.z - 44 * this.out; this.q.visible = this.out < 0.995 && !!this.seen; if (!this.q.visible) return; const go = (p, v, k) => { const [x, y] = R.loc(p), r = Math.hypot(x, y); if (r > 2990 || r < WL.PR || p.y > this.z + 190) return; if (Math.random() < dt * k * Math.min(1, v / 300)) { const q = V3(p.x, this.z + 6, p.z); g.fx.add({ mode: 'fixed', right: V3(1, 0, 0), up: V3(0, 0, 1), pos: q, life: 0.8, size0: 50, size1: 210, c0: [0.6, 0.95, 0.9, 0.55], c1: [0.4, 0.8, 0.75, 0], tex: 'FX_Ring' }); for (let i = 0; i < 2; i++) g.fx.add({ pos: q.clone(), vel: V3(rnd(-120, 120), rnd(120, 280), rnd(-120, 120)), gravity: 900, life: 0.45, size0: 12, size1: 5, c0: [0.6, 0.86, 0.84, 0.9], c1: [0.5, 0.8, 0.8, 0], tex: 'FX_Disc' }); } };
    const P = g.player; if (!P.dead && P.vel) go(P.pos.clone().setY(P.pos.y - 90), Math.hypot(P.vel.x, P.vel.z), 16); let n = 0; for (const E of g.enemies) { if (E.dead || n > 14) continue; n++; go(E.feet(), Math.hypot(E.vel.x, E.vel.z), 5); }
  }
  off() { this.top(1); this.own.dispose(); this.m.dispose(); }
}

// ---------------------------------------------------------------- the first gate: the dead of the first terrace, heaped up under its arch and held there by the knot
export class BoneGate {
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = -1; const [x, y] = at(o.a, o.r); this.x = x; this.y = y; this.H = Ru.grp(x, y, o.z, o.a); this.heap = Ru.piece(T.boneHeap(o.dw, o.dh), this.H); this.open = Ru.wall(x, y, 2 * o.dw, 250, o.dh + 200, o.a, 10); this.L = [];
    // the ones in front are carved: a skull or a bone where the arch leaves room for it
    const L = [[], []]; let k = 0; for (let j = 0; j < 9; j++) for (let i = -13; i <= 13; i++) { k++; const X = (i + (j % 2 ? 0.5 : 0)) * 112 + 36 * (wv(k) - 0.5), Z = 58 + j * 134 + 34 * (wv(k * 3) - 0.5); if (!T.inArch(Math.abs(X) + 40, Z + 50, o.dw, o.dh) || wv(k * 7.7) > 0.52) continue; const b = wv(k * 5.3) > 0.62 ? 1 : 0, s = b ? 1.5 + 0.7 * wv(k * 11) : 1.35 + 0.75 * wv(k * 9) ** 2; L[b].push({ b, s, p: V3(X, Z, -(118 + 46 * wv(k * 13))), q: b ? new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(-0.4, 0.4), rnd(-0.6, 0.6), rnd(-1.5, 1.5))) : new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16 - 0.34 * wv(k * 4), Math.PI + 0.9 * (wv(k * 6) - 0.5), 0.8 * (wv(k * 8) - 0.5))) }); }
    this.M = [null, null]; stone('skull').then((Q) => { if (!Q || Ru.gone) return; const mat = stoneMat(); Ru.own.push(mat); ['skull', 'bone'].forEach((n, b) => { const M = (this.M[b] = new THREE.InstancedMesh(Q[n], mat, L[b].length)); M.frustumCulled = false; Ru.root.add(M); }); this.H.updateWorldMatrix(true, false); const wq = new THREE.Quaternion().setFromRotationMatrix(this.H.matrixWorld); this.L = [...L[0], ...L[1]].map((q) => ({ b: q.b, s: q.s, p: q.p.clone().applyMatrix4(this.H.matrixWorld), q: wq.clone().multiply(q.q), v: V3(), w: V3(), st: 0, r: (q.b ? 22 : 46) * q.s })); this.lay(); if (this.t > 50) for (const m of this.M) m.visible = false; });
  }
  lay() { const n = [0, 0]; for (const q of this.L) { if (q.st > 2) continue; const M = this.M[q.b]; if (!M) continue; M.setMatrixAt(n[q.b]++, _m.compose(q.p, q.q, _s.setScalar(q.s * (q.k ?? 1)))); } this.M.forEach((M, b) => { if (M) { M.count = n[b]; M.instanceMatrix.needsUpdate = true; } }); }
  // the way down the stair, from here
  get dir() { const a = this.o.a / E3; return V3(-Math.sin(a), 0, Math.cos(a)); }
  // it comes down (live), or it has been down for a long time
  burst(live) {
    if (this.t >= 0) return; this.t = live ? 0 : 99; this.open(); this.heap.visible = false; if (!live) { for (const m of this.M) if (m) m.visible = false; return; } const R = this.R, g = R.g, d = this.dir, r = V3(d.z, 0, -d.x), p = R.abs(this.x, this.y, this.o.z + 560); this.hit = new Set(); this.go = 0;
    for (const m of this.M) if (m) m.visible = true; for (const q of this.L) { q.st = 1; q.v.copy(d).multiplyScalar(rnd(380, 1500)).addScaledVector(r, rnd(-330, 330)).add(V3(0, rnd(80, 620), 0)); q.w.set(rnd(-8, 8), rnd(-8, 8), rnd(-8, 8)); q.t = 0; }
    R.loud('S_BoneFall', p, 1.8, 1); R.loud('S_Crumble', p, 1.2, 0.8); g.shakeAt(p, 2400); for (let i = 0; i < 18; i++) g.fx.dust(p.clone().addScaledVector(r, rnd(-1300, 1300)).add(V3(0, rnd(-500, 500), 0)).addScaledVector(d, rnd(-100, 400)), DUST, rnd(260, 420)); for (let i = 0; i < 14; i++) R.chips(p.clone().addScaledVector(r, rnd(-1300, 1300)).add(V3(0, rnd(-500, 400), 0)), 5, i % 3 ? BONEC : BARK, 1000, 44);
  }
  frame(dt) {
    if (this.t < 0) { const n = this.R.g.camera.position.distanceTo(this.H.position) < 4400; for (const m of this.M) if (m) m.visible = n; return; }   /* a long way off the heap behind them does */
    if (this.t > 50) return; this.t += dt; const R = this.R, g = R.g, d = this.dir; let live = false; this.go = Math.min(3300, 420 + this.t * 1500);
    for (const q of this.L) { if (q.st === 0 || q.st > 2) continue; live = true; q.t += dt; if (q.st === 1) { q.v.y -= 1700 * dt; q.p.addScaledVector(q.v, dt); const [x, y] = R.loc(q.p), rr = Math.hypot(x, y), z = R.abs(0, 0, R.gh(x, y)).y + q.r; if (rr < WL.R0 + 260 || rr > WL.R1 - 120) { const n = V3(x / rr, 0, y / rr).multiplyScalar(rr < 5800 ? 1 : -1), vn = q.v.dot(n); if (vn < 0) q.v.addScaledVector(n, -1.4 * vn); q.p.addScaledVector(n, rr < 5800 ? WL.R0 + 260 - rr : rr - WL.R1 + 120); } if (q.p.y < z) { q.p.y = z; if (q.v.y < -260) { q.v.y *= -0.36; q.v.x *= 0.82; q.v.z *= 0.82; q.w.multiplyScalar(0.7); if (Math.random() < 0.13) R.loud('S_BoneTap', q.p, 0.5, rnd(0.8, 1.25)); } else { q.v.y = 0; const sl = zAt(this.o.a + 1) !== zAt(this.o.a) && Math.atan2(y, x) * E3 < WL.A[4] - 1.5 ? 1 : 0, f = Math.exp(-dt * (sl ? 0.9 : 2.6)); q.v.x *= f; q.v.z *= f; if (sl) q.v.addScaledVector(d, 420 * dt); q.w.multiplyScalar(Math.exp(-dt * 1.6)); } } const sp = q.w.length() * dt; if (sp > 1e-4) q.q.premultiply(_r.setFromAxisAngle(_s.copy(q.w).normalize(), sp)); if (q.t > 2.4 && Math.hypot(q.v.x, q.v.z) < 46 && Math.abs(q.v.y) < 60) { q.st = 2; q.t = -rnd(1.2, 5); } else if (q.t > 7) { q.st = 2; q.t = -rnd(0, 2); } } else if (q.t > 0) { q.k = Math.max(0, 1 - q.t / 0.7); q.p.y -= 60 * dt; if (q.k <= 0) q.st = 3; } }
    this.lay(); if (!live || this.t > 20) { this.t = 99; for (const m of this.M) if (m) m.visible = false; }
    if (R.host && this.t < 2.4) for (const E of g.enemies) { if (E.dead || E.isBoss || this.hit.has(E)) continue; const [x, y] = R.loc(E.pos), rr = Math.hypot(x, y), u = (Math.atan2(y, x) * E3 - this.o.a) / E3 * 5800; if (rr > WL.R0 && u > -120 && u < this.go) { this.hit.add(E); R.smash(E, 3, d.clone().setY(0.5)); if (!E.dead) E.applyKnock(d.clone().multiplyScalar(900).add(V3(0, 380, 0))); } }
  }
}

// ---------------------------------------------------------------- the second: two of stone with their swords across the way, and doors of bronze behind them
const DOWN = 111 / E3;
export class SwordGate {
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = -1; const [x, y] = at(o.a, o.r); this.x = x; this.y = y; this.H = Ru.grp(x, y, o.z, o.a); this.open = Ru.wall(x, y, 2 * o.dw, 200, o.dh, o.a, 6);
    this.leaf = [-1, 1].map((e) => { const q = new THREE.Group(); q.position.set(e * o.dw, 0, 20); if (e > 0) q.scale.x = -1; this.H.add(q); Ru.piece(T.leaf(o.dw - 4, o.dh - o.dw * 0.5, o.dw * 0.5), q); return { e, q }; });
    this.men = [-1, 1].map((e) => { const q = new THREE.Group(); q.position.set(e * 1130, 0, -430); q.scale.set(-e * 2.6, 2.6, -2.6); this.H.add(q); return { e, q, arm: null }; }); stone('warden').then((Q) => { if (!Q || Ru.gone) return; const mat = stoneMat(); Ru.own.push(mat); mat.side = THREE.DoubleSide; const S = Q.points.shoulder; this.sh = S; for (const m of this.men) { m.q.add(new THREE.Mesh(Q.body, mat)); const A = new THREE.Group(); A.position.set(S[0], S[1], S[2]); m.q.add(A); const a = new THREE.Mesh(Q.arm, mat); a.position.set(-S[0], -S[1], -S[2]); A.add(a); m.arm = A; } this.pose(); });
    this.solids = [-1, 1].map((e) => { const a = o.a / E3, u = e * 1130, X = x + Math.cos(a) * u + Math.sin(a) * 430, Y = y + Math.sin(a) * u - Math.cos(a) * 430; return Ru.wall(X, Y, 620, 560, 1700, o.a, 2); });
  }
  pose() { const u = this.t < 0 ? 0 : ease(clamp((this.t - 0.25) / 1.25, 0, 1)), v = this.t < 0 ? 0 : ease(clamp((this.t - 1.35) / 1.6, 0, 1)); for (const m of this.men) if (m.arm) { m.arm.rotation.z = -DOWN * (1 - u) + 0.05 * Math.sin(this.R.t * 26) * (this.jolt || 0); m.arm.position.z = (this.sh ? this.sh[2] : 0) + (m.e > 0 ? 16 : -12) * (1 - u); } for (const { e, q } of this.leaf) q.rotation.y = e * v * 1.5; }
  burst(live) { if (this.t >= 0) return; this.t = live ? 0 : 99; this.open(); this.pose(); if (live) { const R = this.R, p = R.abs(this.x, this.y, this.o.z + 800); R.loud('S_SwordLift', p, 1.6, 1); R.g.shakeAt(p, 1300); for (let i = 0; i < 10; i++) R.chips(p.clone().add(V3(rnd(-600, 600), rnd(-300, 300), rnd(-500, 500))), 4, i % 2 ? STONEC : BARK, 620, 40); } }
  frame(dt) { this.jolt = Math.max(0, (this.jolt || 0) - dt * 4); if (this.t > 50) return; if (this.t < 0) { if (this.jolt > 0) this.pose(); return; } const t0 = this.t; this.t += dt; this.pose(); const R = this.R; if (t0 < 1.35 && this.t >= 1.35) R.loud('S_TombDoor', R.abs(this.x, this.y, this.o.z + 700), 1.4, 0.9); if (this.t > 1.3 && this.t < 3 && Math.random() < dt * 24) { const a = this.o.a / E3, u = rnd(-850, 850); R.g.fx.dust(R.abs(this.x + Math.cos(a) * u, this.y + Math.sin(a) * u, this.o.z + 30), DUST, 170); } if (this.t > 3.4) this.t = 99; }
}

// ---------------------------------------------------------------- a censer as big as a cart, on a chain out of the vault: shoot it and it goes along the terrace and back, through whatever is there
const PER = 4.3, OM = Math.PI * 2 / PER, HANG = 640;     // how long it takes there and back; its middle under its ring
export class Censers {
  // L: for each [angle, r, how high it hangs from]
  constructor(Ru, L) {
    this.R = Ru; this.L = L.map(([a, r, top], i) => { const [x, y] = at(a, r), z = Ru.gh(x, y), len = top - z - 1030, H = Ru.grp(x, y, top, a), S = new THREE.Group(); H.add(S); const c = { i, a, r, x, y, z, top, len, H, S, th: 0.05 * (i % 2 ? 1 : -1), w: 0, hit: new Map(), T: Ru.target({ x, y, r: 300, h: 700, hp: 1e9, bulk: true, col: [1, 0.8, 0.45] }) }; c.T.cens = c; return c; });
    { const s = 1.75, st = 116 * s, g = PRIM.GEOS[shapeId(...T.link())]; for (const c of this.L) { const n = Math.ceil(c.len / st), M = new THREE.InstancedMesh(g, Ru.mat(0), n); M.frustumCulled = false; for (let i = 0; i < n; i++) M.setMatrixAt(i, _m.compose(V3(0, -c.len + (i + 1) * st, 0), _q.setFromAxisAngle(UP, i % 2 ? Math.PI / 2 : 0), _s.setScalar(s))); c.S.add(M); c.chain = M; } }
    stone('censer').then((Q) => { if (!Q || Ru.gone) return; const m0 = stoneMat(0xffffff, { double: true }), m1 = Ru.mat(0.5); Ru.own.push(m0); /* from both sides (NOTES 558): the band under the lid is seen from within all round */ for (const c of this.L) { for (const [b, m] of [['all', m0], ['fire', m1]]) { const q = new THREE.Mesh(Q[b], m); q.position.y = -c.len; c.S.add(q); } } });
  }
  // where its middle is
  mid(c, out = V3()) { const l = c.len + HANG, u = Math.sin(c.th) * l, a = c.a / E3, p = this.R.abs(c.x - Math.sin(a) * u, c.y + Math.cos(a) * u, c.top - Math.cos(c.th) * l); return out.copy(p); }
  // hit by somebody: n in ordinary creatures' health (the host)
  push(c, n, dir) { const a = c.a / E3, k = dir.x * -Math.sin(a) + dir.z * Math.cos(a), s = Math.abs(k) > 0.25 ? Math.sign(k) : c.w >= 0 ? 1 : -1; c.w = clamp(c.w + s * Math.min(1.5, n) * 0.3 * Math.max(0.55, Math.abs(k)), -1.05, 1.05); c.by = null; if (!(c.said > this.R.t - 0.12)) { c.said = this.R.t; this.R.cue('cn', [c.i, Math.round(c.th * 1000), Math.round(c.w * 1000)]); } }
  told(a) { const c = this.L[a[0] | 0]; if (!c) return; if (!this.R.host) { c.th = a[1] / 1000; c.w = a[2] / 1000; } if (!(c.rang > this.R.t - 0.35)) { c.rang = this.R.t; this.R.loud('S_Censer', this.mid(c), 0.9, rnd(0.94, 1.06)); } }
  frame(dt, see) {
    const R = this.R, g = R.g; for (const c of this.L) {
      c.w += -OM * OM * Math.sin(c.th) * dt; c.w *= Math.exp(-dt * 0.2); c.th += c.w * dt; c.S.rotation.x = -c.th; const p = this.mid(c); c.T.pos.copy(p); const on = see(c); c.H.visible = on; if (!on) continue; const v = Math.abs(c.w) * (c.len + HANG), low = p.y - 390 - R.abs(0, 0, c.z).y;
      if ((c.sm = (c.sm || 0) - dt) <= 0) { c.sm = 0.09 + 0.12 * Math.random(); g.fx.add({ pos: p.clone().add(V3(rnd(-90, 90), -40, rnd(-90, 90))), vel: V3(rnd(-14, 14), rnd(30, 70), rnd(-14, 14)), drag: 0.5, life: rnd(1.5, 2.5), size0: 60, size1: 230, rot: rnd(0, 360), rotVel: rnd(-30, 30), c0: [0.62, 0.7, 0.68, 0.24], c1: [0.6, 0.7, 0.68, 0], fadeIn: 0.2, tex: 'FX_Smoke' }); if (v > 700) g.fx.sparks(p.clone().add(V3(0, -120, 0)), UP, [1, 0.7, 0.3], 3); }
      if (v < 900 || low > 170) { c.hit.clear(); continue; } const a = c.a / E3, s = Math.sign(c.w), d = V3(-Math.sin(a) * s, 0, Math.cos(a) * s); if (!(c.woo > R.t - PER * 0.42)) { c.woo = R.t; R.loud('S_CenserGo', p, 0.9, rnd(0.94, 1.05)); }
      if (R.host) for (const E of g.enemies) { if (E.dead || E.ai === 'Flyer' || E.burrowed || c.hit.has(E)) continue; if (Math.hypot(E.pos.x - p.x, E.pos.z - p.z) < 330 + E.radius) { c.hit.set(E, 1); if (E.isBoss) { E.takeHit(E.maxHealth * 0.008, E.pos, d, false); continue; } R.smash(E, 0.85, d.clone().setY(0.5)); if (!E.dead) E.applyKnock(d.clone().multiplyScalar(1000).add(V3(0, 420, 0))); if (!(c.thud > R.t - 0.12)) { c.thud = R.t; R.loud('S_ManCrush', p, 0.6, rnd(0.9, 1.2)); } } }
      const P = g.player; if (!P.dead && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 350 && P.pos.y < p.y + 420 && !(c.shoved > R.t - 0.6)) { c.shoved = R.t; const q = V3(P.pos.x - p.x, 0, P.pos.z - p.z), n = V3(d.z, 0, -d.x), k = q.dot(n) >= 0 ? 1 : -1; P.applyKnockback(n.multiplyScalar(620 * k).addScaledVector(d, 260).add(V3(0, 260, 0))); }
    }
  }
}

// ---------------------------------------------------------------- the graves he digs in the floor while he fights: they stay a while, he comes up out of them, and it hurts to fall in
const LAST = 17;
export class Graves {
  constructor(Ru) { this.R = Ru; this.L = []; this.pool = []; }
  open() { return this.L.filter((q) => q.t > 0.3 && q.t < LAST - 2.4).map((q) => q.p); }
  add(p) { const R = this.R, m = this.pool.pop() || R.piece(T.grave(this.L.length), R.root); m.visible = true; m.position.copy(p); m.rotation.y = rnd(0, 6.3); m.scale.setScalar(0.01); this.L.push({ p: p.clone(), m, t: 0, glow: 0 }); if (this.L.length > 7) this.L[0].t = Math.max(this.L[0].t, LAST - 0.5); }
  // the light of his lantern comes up out of this one: he is on his way
  glow(p) { let b = null, bd = 330; for (const q of this.L) { const d = Math.hypot(q.p.x - p.x, q.p.z - p.z); if (d < bd) { bd = d; b = q; } } if (b) { b.lit = 1.3; b.t = Math.min(b.t, LAST - 1.8); } }
  frame(dt, W) {
    const R = this.R, g = R.g, P = g.player; for (const q of this.L) { q.t += dt; q.lit = Math.max(0, (q.lit || 0) - dt); q.glow += ((q.lit > 0 ? 1 : 0) - q.glow) * Math.min(1, dt * 8); const u = Math.min(1, q.t / 0.22) * clamp((LAST - q.t) / 0.5, 0.01, 1); q.k = u; q.m.scale.set(u, 0.4 + 0.6 * u, u); if (q.glow > 0.05) { g.fx.halo(q.p.clone().setY(q.p.y + 60), [0.3, 0.6, 1], 520 * q.glow, 0.5); if (Math.random() < dt * 26) R.chips(q.p.clone().add(V3(rnd(-120, 120), 30, rnd(-120, 120))), 1, EARTH, 420, 30); }
      if (!P.dead && u > 0.9 && !(q.bit > R.t - 0.9)) { const dx = P.pos.x - q.p.x, dz = P.pos.z - q.p.z, d = Math.hypot(dx, dz); if (d < 122 && P.pos.y - 90 < q.p.y + 40) { q.bit = R.t; P.receiveDamage(R.dmg(0.8), null, false, 0, 0, false, 'An open grave'); P.applyKnockback(V3(dx / (d || 1) * 520, 760, dz / (d || 1) * 520)); R.loud('S_BoneTap', q.p, 0.9, 0.8); } } }
    for (const q of this.L) if (q.t >= LAST) { q.m.visible = false; this.pool.push(q.m); } this.L = this.L.filter((q) => q.t < LAST); const G = W.m.uniforms.gr.value, c = R.abs(0, 0, 0); for (let i = 0; i < 8; i++) { const q = this.L[i]; if (q) G[i].set(q.p.x - c.x, q.p.z - c.z, 185 * q.k, q.glow); else G[i].z = 0; }
  }
}
const EARTH = [[0.36, 0.27, 0.19], [0.28, 0.21, 0.15], [0.44, 0.34, 0.24]], WOODC = [[0.44, 0.31, 0.2], [0.35, 0.24, 0.16], [0.54, 0.4, 0.26]];
// ---------------------------------------------------------------- the coffins he kicks: one in his hand, stood on end, and off along the floor until it bursts
const SLIDE = 1750, CS = 1.55;
export class Coffins {
  constructor(Ru) { this.R = Ru; this.L = []; this.pool = []; this.up = this.make(0); this.up.visible = false; }
  make(k) { const R = this.R, H = new THREE.Group(); R.root.add(H); const m = R.piece(T.coffin(k % 3, 0), H); m.scale.setScalar(CS); H.visible = false; return H; }
  go(a) { const R = this.R, p = R.w(+a[0] || 0, +a[1] || 0), d = V3((+a[2] || 0) / 1000, 0, (+a[3] || 0) / 1000), H = this.pool.pop() || this.make(this.L.length + 1); H.visible = true; H.rotation.set(0, -Math.atan2(d.z, d.x), 0); this.L.push({ H, p, d, l: 300, L: Math.max(500, +a[4] || 1500), t: 0 }); }
  frame(dt, E) {
    const R = this.R, g = R.g, Q = E && E.puppet && E.puppet.actor, a = E && E.act; let on = false; if (Q && a && a.n === 'coffin' && a.t > 0.36 && a.t < 1.06 && E.puppet.feet) { const root = E.puppet.rootMatrix(), h = Q.at('handL', 0, 30, 0, root).clone(), y = E.puppet.yaw3, f = V3(Math.sin(y), 0, Math.cos(y)), u = clamp((a.t - 0.78) / 0.14, 0, 1), p = h.clone().add(V3(0, -150, 0)).addScaledVector(f, 60), q = V3(E.puppet.feet.x + f.x * 330, E.puppet.feet.y + 190 * CS, E.puppet.feet.z + f.z * 330); this.up.position.copy(p.lerp(q, ease(u))); this.up.rotation.set(0, 0, 0); this.up.quaternion.setFromAxisAngle(UP, y - Math.PI / 2).multiply(_r.setFromAxisAngle(V3(0, 0, 1), Math.PI / 2 + (1 - u) * 0.7)); on = true; if (u >= 1 && !this.thud) { this.thud = true; R.loud('S_WoodDrop', q, 1, 0.7); } } else this.thud = false; this.up.visible = on;
    for (const q of this.L) { const v = Math.min(SLIDE, 700 + q.t * 9000); q.t += dt; q.l += v * dt; const p = q.p.clone().addScaledVector(q.d, q.l), [x, y] = R.loc(p); p.y = R.abs(0, 0, R.gh(x, y)).y; q.H.position.copy(p); q.H.rotation.x = 0.05 * Math.sin(q.t * 31); q.H.rotation.z = 0.03 * Math.sin(q.t * 23); if (Math.random() < dt * 40) g.fx.dust(p.clone().addScaledVector(q.d, -260).add(V3(rnd(-70, 70), 16, rnd(-70, 70))), DUST, 130); if (Math.random() < dt * 30) g.fx.sparks(p.clone().add(V3(0, 10, 0)), UP, [1, 0.75, 0.4], 3); if (!(q.s > R.t - 0.3)) { q.s = R.t; R.loud('S_LidOff', p, 0.6, 1.7); }
      if (q.l >= q.L) { q.done = true; q.H.visible = false; R.loud('S_CoffinBreak', p, 1.3, rnd(0.94, 1.08)); g.shakeAt(p, 600); g.fx.dust(p.clone().setY(p.y + 60), DUST, 340); for (let i = 0; i < 5; i++) R.chips(p.clone().add(V3(rnd(-160, 160), rnd(20, 160), rnd(-160, 160))), 5, i % 2 ? WOODC : BONEC, 760, 44); } } for (const q of this.L) if (q.done) this.pool.push(q.H); this.L = this.L.filter((q) => !q.done);
  }
}

