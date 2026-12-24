// (NOTES 445) Bogwater Fen: the old pike. The user: "the sluice concept on level 7 is basically the same thing as the first map".
// One fish as long as a cottage swims through the bog, over grass and all, its back and its great red fin out of the water, round
// and round whoever is there. Shoot the fin and it comes up out of the ground with its mouth open, looks at whoever shot it, and
// goes for them in a straight line, down everything that stands in the way. So: put the crowd between you and it, shoot, step aside.
//
// It is one sculpted, boned model (tools/blender/beh_pike.py, rigged.js); its body follows its head down its own track, as the
// Leviathan's does (bell.js). The host steers it and says when it goes; every machine plays the same rush by the same clock,
// and sees to its own player. The creatures it takes are taken by the host.
import * as THREE from 'three';
import { LevelRule, V3, TAU, ease } from './rules.js';
import { Mark } from './beh.js';
import { loadRig, Rigged } from './rigged.js';
import { DYKE_A, DYKE_B, DW, MERES, ISLE } from './dest_fen.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const inMere = (x, y) => MERES.some((M) => ((x - M.c[0]) / M.rx) ** 2 + ((y - M.c[1]) / M.ry) ** 2 < 0.85) && Math.hypot(x - ISLE.c[0], y - ISLE.c[1]) > ISLE.r;
const wet = (x, y) => Math.abs(y - DYKE_A(x)) < DW * 0.4 || Math.abs(y - DYKE_B(x)) < DW * 0.4 || inMere(x, y);

// ---------------------------------------------------------------- the fish
const N = 8, SC = 1.15, GAP = 130 * SC, JAW0 = 0.55, MOUTH = 300 * SC;    // joints from the back of the skull to the tail; how far the mouth is before the skull
const SWIM = -72 * SC, SPEED = 500;                                       // how deep its spine rides; how fast it goes about
const DUCK = 0.3, REAR = 1.2, RUSH = 2150, LANE = 185;                    // it goes under; it is up, mouth open; how fast it comes; half the width of what it takes
const LEAP0 = 1.35, LEAPT = 1.25;                                         // the set piece: when it breaks the water after it is called, and how long it is in the air
const WET = `float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); } float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
  vec4 water(vec2 q, float e, float t) { float n = nz(q * 0.021 + vec2(t * 0.5, -t * 0.3)), m = nz(q * 0.05 - vec2(t * 0.7, t * 0.2)); float d = e + (n - 0.5) * 0.34; if (d > 1.0) discard; vec3 c = mix(vec3(0.085, 0.15, 0.13), vec3(0.17, 0.27, 0.21), smoothstep(0.35, 0.8, n * 0.6 + m * 0.4)); c = mix(c, vec3(0.3, 0.42, 0.33), smoothstep(0.66, 0.74, m) * 0.6); c = mix(c, vec3(0.74, 0.84, 0.72), smoothstep(0.84, 0.9, d)); return vec4(c, 1.0); }`;
const wetMat = (vs, vary, edge) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: vs,
  fragmentShader: `uniform float t; uniform float a; varying vec2 q; ${vary} ${WET} void main() { ${edge} }` });

class Pike {
  constructor(Ru) {
    this.Ru = Ru; this.act = 'under'; this.tt = 0; this.H = V3(0, -900, 0); this.h = 0; this.P = Array.from({ length: N }, () => V3()); this.tr = [V3(0, -900, 0)]; this.goal = null; this.jaw = 0.05; this.gape = 0.05; this.chomp = 0; this.face = null; this.wig = 0; this.eaten = 0; this.time = 0; this.hitT = 0;
    this.seg = Array.from({ length: N }, () => new THREE.Matrix4()); this.jm = new THREE.Matrix4(); this.G = new THREE.Group(); this.G.visible = false; Ru.root.add(this.G);
    loadRig('pike').then((D) => { if (!D || Ru.gone) return; try { const R = new Rigged(D), B = []; for (let i = 0; i < N; i++) B.push(new THREE.Matrix4().makeTranslation(0, 0, -130 * i)); B.push(new THREE.Matrix4().makeTranslation(0, -34, 40).multiply(new THREE.Matrix4().makeRotationX(JAW0))); R.bind(B); this.G.add(R.mesh); this.rig = R; } catch (e) { console.warn('the pike could not be fitted', e); } });
    // the water it swims in: a strip down its own track, wider behind, foam along the edges
    const M = (this.M = 26), g = new THREE.BufferGeometry(), ix = []; this.wp = new THREE.BufferAttribute(new Float32Array(M * 5 * 3), 3); this.we = new THREE.BufferAttribute(new Float32Array(M * 5), 1); this.wp.setUsage(THREE.DynamicDrawUsage); this.we.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.wp); g.setAttribute('e', this.we);
    for (let i = 0; i < M - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; ix.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } g.setIndex(ix);
    this.wake = new THREE.Mesh(g, wetMat('attribute float e; varying vec2 q; varying float ed; void main() { q = position.xz; ed = e; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', 'varying float ed;', 'gl_FragColor = water(q, ed, t);')); this.wake.frustumCulled = false; this.wake.renderOrder = 2; this.wake.userData.noShadow = true; Ru.root.add(this.wake);
  }
  get swimming() { return this.act === 'swim'; }
  gy(x, z) { return this.Ru.g.zoneZ(x, z); }
  // the head is put somewhere new: what is behind it goes straight down, out of sight
  set(x, y, z) { this.H.set(x, y, z); this.tr = [V3(x, y, z), V3(x, y - 900, z), V3(x, y - 3600, z)]; }
  to(act) { this.act = act; this.tt = 0; this.did = {}; }
  // points down its own track, this far behind the head
  trail(ds, out) { const T = this.tr; let acc = 0, i = 0, prev = this.H, k = 0; while (k < ds.length) { const q = T[Math.min(i, T.length - 1)], s = prev.distanceTo(q); if (i >= T.length) { out[k].copy(prev); k++; continue; } if (acc + s >= ds[k]) { out[k].copy(prev).lerp(q, s < 1e-6 ? 0 : (ds[k] - acc) / s); k++; continue; } acc += s; prev = q; i++; } if (T.length > i + 12) T.length = i + 12; }

  // ---- what every machine plays by the clock
  go(a) { const [x0, z0, x1, z1] = a.map((v) => +v || 0), L = Math.hypot(x1 - x0, z1 - z0) || 1; this.L = { x0, z0, x1, z1, L, ux: (x1 - x0) / L, uz: (z1 - z0) / L, hit: false, s: 0 }; this.h = Math.atan2(this.L.ux, this.L.uz); this.eaten = 0; this.to('go');
    const g = this.Ru.g, y = this.gy(x0, z0); if (this.mk) this.mk.free(); this.mk = new Mark(this.Ru.root, 1, (x0 + x1) / 2, (z0 + z1) / 2, { r: L / 2, w: LANE, yaw: Math.atan2(z1 - z0, x1 - x0), life: REAR, tail: 0.25, lift: y });
    this.Ru.splash(V3(x0, y, z0), 1.6); this.Ru.loud('S_Tide', V3(x0, y, z0), 1, 1.1); void g; }
  leap(a) { const [x0, z0, x1, z1] = a.map((v) => +v || 0), L = Math.hypot(x1 - x0, z1 - z0) || 1; this.L = { x0, z0, x1, z1, L, ux: (x1 - x0) / L, uz: (z1 - z0) / L, hit: false }; this.h = Math.atan2(this.L.ux, this.L.uz); this.to('leap');
    if (this.mk) this.mk.free(); this.mk = new Mark(this.Ru.root, 0, x1, z1, { r: 330, life: LEAP0 + LEAPT, tail: 0.25, lift: this.gy(x1, z1) }); this.Ru.pool(x0, z0, LEAP0, 210); }
  up(a) { const [x, z, h] = a.map((v) => +v || 0); this.h = h; this.set(x, this.gy(x, z) - 520, z); this.to('swim'); this.y = -520; }
  down() { if (this.act !== 'swim') return; this.to('dive'); }

  tick(dt) {
    const Ru = this.Ru, g = Ru.g; this.tt += dt; this.time += dt; const t = this.tt, H = this.H, L = this.L, D = this.did || (this.did = {}); this.gape = 0.05; this.face = null; this.wig = 1; let fast = 0; this.chomp = Math.max(0, this.chomp - dt); this.hitT = Math.max(0, this.hitT - dt * 5);
    if (this.mk && !this.mk.tick(dt, g.time || 0)) this.mk = null;
    if (this.act === 'swim' || this.act === 'dive') {
      const v = this.act === 'dive' ? SPEED * 1.25 : SPEED; if (this.goal && !Ru.host) { const G = this.goal; G.t += dt; const dx = G.x + Math.sin(G.h) * SPEED * G.t - H.x, dz = G.z + Math.cos(G.h) * SPEED * G.t - H.z; H.x += dx * Math.min(1, dt * 2.5); H.z += dz * Math.min(1, dt * 2.5); let d = G.h - this.h; d = Math.atan2(Math.sin(d), Math.cos(d)); this.h += d * Math.min(1, dt * 5); }
      H.x += Math.sin(this.h) * v * dt; H.z += Math.cos(this.h) * v * dt; const want = this.act === 'dive' ? -760 : SWIM + 9 * Math.sin(this.time * 2.1); this.y += clamp(want - this.y, -dt * 620, dt * 520); H.y = this.gy(H.x, H.z) + this.y; if (this.act === 'swim') this.face = V3(Math.sin(this.h), 0.1 + 0.05 * Math.sin(this.time * 2.1 + 1), Math.cos(this.h)); else if (this.y < -700) this.to('under');
    } else if (this.act === 'go') {
      if (t < DUCK) { H.y -= dt * 1500; H.x += Math.sin(this.h) * dt * 60; this.gape = 0.4; }
      else if (t < REAR) { if (!D.up) { D.up = 1; this.set(L.x0, this.gy(L.x0, L.z0) - 620, L.z0); Ru.splash(V3(L.x0, 0, L.z0), 2.2); Ru.loud('S_BossRoar', V3(L.x0, 90, L.z0), 0.9, 1.55); Ru.loud('S_Tide', V3(L.x0, 0, L.z0), 1, 0.8); g.shakeAt(V3(L.x0, 0, L.z0), 420); }
        const k = clamp((t - DUCK) / 0.34, 0, 1), y0 = this.gy(L.x0, L.z0), sh = k >= 1 ? Math.sin(this.time * 34) * 7 : 0; H.set(L.x0 - L.ux * 46 * ease((t - 0.75) / 0.4) + L.uz * sh, y0 - 620 + (620 + 330) * (1 - (1 - k) ** 3) - 70 * ease((t - 0.9) / 0.3), L.z0 - L.uz * 46 * ease((t - 0.75) / 0.4) - L.ux * sh);
        this.face = V3(L.ux, 0.3 + 0.5 * (1 - k), L.uz); this.gape = 0.15 + 0.68 * ease((t - DUCK) / 0.3); this.wig = 0.2; }
      else { const s = (t - REAR) * RUSH, past = s - L.L; if (!D.go) { D.go = 1; Ru.loud('S_SwingBig', H, 1, 0.55); Ru.loud('S_Tide', H, 1, 1.3); }
        const y = this.gy(H.x, H.z); L.p = L.s; L.s = s; H.set(L.x0 + L.ux * s, past < 0 ? y + lerp(260, 118, ease(s / 420)) + 9 * Math.sin(t * 17) : y + 118 - (past * 0.55 + past * past * 0.0011), L.z0 + L.uz * s); this.gape = past < 0 ? 0.76 : Math.max(0.1, 0.7 - past / 260); fast = 1; this.wig = 0.6; this.face = past < 0 ? V3(L.ux, 0.3 + 0.32 * ease(s / 420), L.uz) : null;
        if (past < 60) { this.take(L); if (Math.random() < dt * 60) Ru.spray(V3(H.x + rnd(-120, 120), y, H.z + rnd(-120, 120)), 1); } else if (!D.end) { D.end = 1; Ru.splash(V3(L.x1, y, L.z1), 2.4); Ru.loud('S_Tide', V3(L.x1, y, L.z1), 1, 0.9); }
        if (past > 1500 * SC) this.to('under'); }
    } else if (this.act === 'leap') {
      const u = (t - LEAP0) / LEAPT, TOP = 820; if (u < 0) { this.set(L.x0, -900, L.z0); } else { if (!D.up) { D.up = 1; this.set(L.x0, this.gy(L.x0, L.z0) - 300, L.z0); Ru.splash(V3(L.x0, 0, L.z0), 2.6); Ru.loud('S_BossRoar', V3(L.x0, 90, L.z0), 0.8, 1.7); Ru.loud('S_Tide', V3(L.x0, 0, L.z0), 1, 0.8); }
        const y = this.gy(H.x, H.z), v = u < 1.12 ? u : 1.12 + (u - 1.12); H.set(L.x0 + L.ux * L.L * v, y - 160 + (TOP + 160) * 4 * v * (1 - v), L.z0 + L.uz * L.L * v); if (H.y < y - 1300) H.y = y - 1300; this.gape = u < 0.75 ? 0.95 * ease(u / 0.12) : 0.95 * (1 - ease((u - 0.75) / 0.2)); fast = 1; this.wig = 0.8;
        if (u < 1) this.take(L, true); if (u >= 0.93 && !D.end) { D.end = 1; const at = V3(L.x1, this.gy(L.x1, L.z1), L.z1); Ru.splash(at, 3); Ru.loud('S_Slam', at, 1, 0.7); Ru.loud('S_Tide', at, 1, 0.8); g.shakeAt(at, 620); Ru.bite(at, 270, Ru.dmg(1.5), 'The old pike', 620); if (Ru.host) Ru.each(at, 330, (E, d) => { const q = E.pos.clone().sub(at).setY(0).normalize(); Ru.smash(E, d < 260 ? 1 : 0.6, q); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(420).add(V3(0, 460, 0))); }); }
        if (u > 2.1) this.to('under'); }
    } else { this.G.visible = this.wake.visible = false; return; }
    this.G.visible = this.wake.visible = true; if (this.tr[0].distanceTo(H) > (fast ? 40 : 28)) this.tr.unshift(H.clone()); this.pose(dt); this.wash();
  }
  // down its throat: creatures by the host, each player by their own machine
  take(L, air = false) {
    const Ru = this.Ru, g = Ru.g, H = this.H, P = g.player, mx = H.x + L.ux * MOUTH * 0.8, mz = H.z + L.uz * MOUTH * 0.8, my = H.y + (air ? 40 : 0);
    const at = (p, r) => { const dx = p.x - mx, dz = p.z - mz, al = dx * L.ux + dz * L.uz, ac = Math.abs(-dx * L.uz + dz * L.ux); return al < 150 && al > (air ? -260 : -330) && ac < r; };
    if (!L.hit && !P.dead && !air && at(P.pos, LANE - 12) && P.pos.y - 90 - this.gy(mx, mz) < 235) { L.hit = true; const sd = -(P.pos.x - L.x0) * L.uz + (P.pos.z - L.z0) * L.ux > 0 ? 1 : -1; P.receiveDamage(Ru.dmg(1.8), null, false, 0, 0, false, 'The old pike'); P.applyKnockback(V3(L.ux * 420 - L.uz * sd * 620, 620, L.uz * 420 + L.ux * sd * 620)); Ru.loud('S_Blunt', P.pos, 1, 0.6); g.shakeAt(P.pos, 500); }
    if (!Ru.host) return; const dir = V3(L.ux, 0.2, L.uz);
    for (const E of g.enemies) { if (E.dead || !at(E.pos, air ? 150 : LANE + E.radius * 0.6)) continue; if (air ? Math.abs(E.pos.y - my) > 210 : E.pos.y - E.half > 330) continue; if (E.piked === L) continue; E.piked = L; Ru.smash(E, 1, dir); if (!E.dead && !E.isBoss) { const sd = -(E.pos.x - L.x0) * L.uz + (E.pos.z - L.z0) * L.ux > 0 ? 1 : -1; E.applyKnock(V3(L.ux * 300 - L.uz * sd * 560, 560, L.uz * 300 + L.ux * sd * 560)); } }
  }
  // is this one in its mouth as it dies? (every machine: it goes down whole)
  eats(E) { if (this.act !== 'go' && this.act !== 'leap' || !this.G.visible || !this.L) return false; const L = this.L, dx = E.pos.x - this.H.x, dz = E.pos.z - this.H.z, al = dx * L.ux + dz * L.uz; if (al < -420 || al > 760 || Math.abs(-dx * L.uz + dz * L.ux) > 330) return false; this.chomp = 0.12; this.eaten++; this.Ru.gulp(E, this.eaten); return true; }

  pose(dt) {
    const Q = this.P, X = V3(), Y = V3(), Z = V3(), up = V3(0, 1, 0); this.trail(this.ds || (this.ds = Array.from({ length: N }, (_, i) => i * GAP * 0.985)), Q);
    for (let i = 0; i < N; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N - 1, i + 1)]; Z.copy(a).sub(b); if (i === 0 && this.face) Z.normalize().lerp(this.face, 0.9); if (Z.lengthSq() < 1e-6) Z.set(Math.sin(this.h), 0, Math.cos(this.h)); Z.normalize(); X.crossVectors(up, Z); if (X.lengthSq() < 0.06) X.set(Math.cos(this.h), 0, -Math.sin(this.h)); X.addScaledVector(Z, -X.dot(Z)).normalize(); Y.crossVectors(Z, X);
      const f = i / (N - 1), w = Math.sin(this.time * (this.act === 'go' && this.tt > REAR ? 17 : 6.2) - i * 0.85) * this.wig, off = w * 62 * f * f, m = this.seg[i]; X.applyAxisAngle(up, -w * 0.3 * f); Z.applyAxisAngle(up, -w * 0.3 * f); Y.crossVectors(Z, X).normalize(); X.crossVectors(Y, Z).normalize();
      m.makeBasis(X.clone().multiplyScalar(SC), Y.clone().multiplyScalar(SC), Z.clone().multiplyScalar(SC)).setPosition(Q[i].x + X.x * off, Q[i].y, Q[i].z + X.z * off); }
    const want = this.chomp > 0 ? 0.15 : this.gape; this.jaw += (want - this.jaw) * Math.min(1, dt * (this.chomp > 0 ? 40 : 16)); this.jm.copy(this.seg[0]).multiply(new THREE.Matrix4().makeTranslation(0, -34, 40)).multiply(new THREE.Matrix4().makeRotationX(this.jaw));
    if (this.rig) this.rig.pose([...this.seg, this.jm]);
  }
  wash() {
    const M = this.M, W = this._w || (this._w = Array.from({ length: M }, () => V3())), ds = this._d || (this._d = Array.from({ length: M }, (_, i) => Math.max(0, (i - 4) * 68 * SC))); this.trail(ds, W); this.wake.material.uniforms.t.value = this.time; const p = this.wp.array, e = this.we.array;
    const sx = Math.sin(this.h), sz = Math.cos(this.h);
    for (let i = 0; i < M; i++) { const q = W[i]; let tx, tz; if (i < 4) { q.copy(this.H); q.x += sx * (4 - i) * 130 * SC; q.z += sz * (4 - i) * 130 * SC; tx = sx; tz = sz; } else { const a = W[Math.max(4, i - 1)], b = W[Math.min(M - 1, i + 1)]; tx = (i === 4 ? this.H.x : a.x) - b.x; tz = (i === 4 ? this.H.z : a.z) - b.z; const l = Math.hypot(tx, tz); if (l < 1) { tx = sx; tz = sz; } else { tx /= l; tz /= l; } }
      const f = i / (M - 1), gy = this.gy(q.x, q.z), dep = clamp((q.y - gy + 470) / 260, 0, 1), over = clamp(1 - (q.y - gy - 160) / 200, 0, 1), w = (150 + 150 * f) * SC * Math.min(1, 0.35 + i / 5) * (0.4 + 0.6 * dep), end = Math.max(i === 0 ? 1.4 : i === 1 ? 0.55 : 0, f > 0.72 ? (f - 0.72) / 0.28 * 1.4 : 0, (1 - dep) * 1.5, (1 - over) * 1.5);
      for (let j = 0; j < 5; j++) { const s = (j - 2) / 2, o = (i * 5 + j) * 3; p[o] = q.x + tz * s * w; p[o + 1] = gy + 9; p[o + 2] = q.z - tx * s * w; e[i * 5 + j] = Math.max(Math.abs(s) * 1.12, end); } }
    this.wp.needsUpdate = this.we.needsUpdate = true;
  }
  // where its fin is
  fin(out) { const m = this.seg[2]; return out.set(0, 215, -20).applyMatrix4(m); }
  dispose() { if (this.mk) this.mk.free(); if (this.rig) this.rig.dispose(); this.wake.geometry.dispose(); this.wake.material.dispose(); }
}

// ================================================================== the level
const DISC = (() => { const g = new THREE.CircleGeometry(1, 40); g.rotateX(-Math.PI / 2); g.userData.keep = true; return g; })();
export class Bog extends LevelRule {
  build() { this.wait = 8; this.pools = []; this.credit = true; this.K = new Pike(this); this.back = 5; this.side = Math.random() < 0.5 ? 1 : -1; this.swT = 0; this.T0 = this.target({ x: 0, y: 0, r: 125, h: 300, hp: 3, col: [1, 0.55, 0.3] }); this.T0.shut = true; }
  // ---- the fin
  struck(T, dir, at) { super.struck(T, dir, at); this.loud('S_HitFlesh', at, 0.9, 0.8); this.K.hitT = 1; this.spray(T.pos.clone().setY(this.g.zoneZ(T.pos.x, T.pos.z)), 4); }
  broke(T, dir) { T.hp = T.hp0; if (this.cx || !this.K.swimming) return; const H = this.K.H, Ps = this.players(); if (!Ps.length) return;
    // whoever fired it: the one back along the shot; failing that the nearest
    let P = null, bs = -1e9; for (const q of Ps) { const dx = q.x - H.x, dz = q.z - H.z, d = Math.hypot(dx, dz) || 1, s = -(dx * dir.x + dz * dir.z) / d * 2 - d / 6000; if (s > bs) { bs = s; P = q; } }
    const dx = P.x - H.x, dz = P.z - H.z, d = Math.hypot(dx, dz) || 1, L = this.lane(H.x, H.z, dx / d, dz / d, clamp(d + 620, 900, 2700)); this.back = this.D.nightmare ? 2.2 : 3; this.cue('go', [H.x, H.z, H.x + dx / d * L, H.z + dz / d * L].map(Math.round)); }
  free(x, z) { const g = this.g, [a, b] = g.cellOf(x, z); return g.navFree(a, b); }
  // as far that way as there is open ground (a stake or a pot does not stop it)
  lane(x, z, ux, uz, max) { let ok = 0; for (let s = 60; s <= max; s += 45) { if (this.free(x + ux * s, z + uz * s)) ok = s; else if (s - ok > 135) break; } return Math.max(480, ok); }
  // ---- the host: where it swims
  steer(dt) {
    const K = this.K, H = K.H, Ps = this.players(); if (!Ps.length) return; let P = Ps[0], d = 1e9; for (const q of Ps) { const e = Math.hypot(q.x - H.x, q.z - H.z); if (e < d) { d = e; P = q; } }
    if (d > 2300) { this.away(1); return; } const dx = (P.x - H.x) / (d || 1), dz = (P.z - H.z) / (d || 1), rad = clamp((d - 1000) / 420, -1, 1), tx = -dz * this.side * (1 - Math.abs(rad) * 0.75) + dx * rad, tz = dx * this.side * (1 - Math.abs(rad) * 0.75) + dz * rad, want = Math.atan2(tx, tz) + 0.35 * Math.sin(this.t * 0.7);
    if ((this.look = (this.look || 0) - dt) <= 0) { this.look = 0.12; let best = null; for (const o of [0, 0.35, -0.35, 0.75, -0.75, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3]) { const a = want + o, sx = Math.sin(a), sz = Math.cos(a); let ok = true; for (const s of [200, 360, 540, 720]) if (!this.free(H.x + sx * s, H.z + sz * s)) { ok = false; break; } if (ok) { best = a; break; } }
      if (best === null) { this.away(1.2); return; } this.want = best; }
    let e = (this.want ?? want) - K.h; e = Math.atan2(Math.sin(e), Math.cos(e)); K.h += clamp(e, -dt * 1.7, dt * 1.7);
    // something right in front of it: under, and up again elsewhere
    if (K.tt > 0.6 && !this.free(H.x + Math.sin(K.h) * 330, H.z + Math.cos(K.h) * 330) && !this.free(H.x + Math.sin(K.h) * 250, H.z + Math.cos(K.h) * 250)) { this.side *= -1; this.away(1.2); return; }
    if (this.g.net.active && (this.swT -= dt) <= 0) { this.swT = 0.25; this.g.net.emit('rl', { c: ['sw', [Math.round(H.x), Math.round(H.z), Math.round(K.h * 100) / 100]] }); }
  }
  away(t) { this.back = t; this.cue('dn'); }
  rise() { const Ps = this.players(); if (!Ps.length) return; const P = Ps[Math.floor(Math.random() * Ps.length)], f = this.g.player && P === this.g.player.pos ? this.g.player.forward() : null;
    for (let k = 0; k < 40; k++) { const a = f && k < 24 ? Math.atan2(f.x, f.z) + rnd(-1, 1) : Math.random() * TAU, d = rnd(780, 1250), x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; if (Ps.some((q) => Math.hypot(q.x - x, q.z - z) < 600)) continue; const h = a + this.side * -Math.PI / 2; let ok = true; for (const s of [-200, 0, 200, 420, 640]) if (!this.free(x + Math.sin(h) * s, z + Math.cos(h) * s)) { ok = false; break; } if (!ok) continue; this.want = h; this.cue('up', [Math.round(x), Math.round(z), Math.round(h * 100) / 100]); return; }
    this.back = 0.8; this.side *= -1; }
  // ---- the set piece: the bog throws them up, and the pike comes up after them
  cxDur() { return 23; }
  cxStart() { this.K.down(); }
  cxStop() { this.back = 2; }
  cxTick(t) {
    if (t > 20.5 || t < 0.8 || !this.every('gey', 3.7)) return; let A = null, B = null; const Ps = this.players();
    for (let k = 0; k < 30 && !B; k++) { const p = this.around(650, 1250); if (!p) continue; const a = Math.random() * TAU, d = rnd(1000, 1400), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (!this.D.openAt(x, z) || !Ps.some((q) => Math.hypot(q.x - x, q.z - z) < 1500) || Ps.some((q) => Math.hypot(q.x - (p.x + x) / 2, q.z - (p.z + z) / 2) < 360)) continue; A = p; B = V3(x, 0, z); }
    if (!B) return; const L = [0.3, 0.42, 0.54, 0.66].map((u, i) => [Math.round(lerp(A.x, B.x, u) + (i % 2 ? 90 : -90) * (B.z - A.z) / 1200), Math.round(lerp(A.z, B.z, u) - (i % 2 ? 90 : -90) * (B.x - A.x) / 1200)]).filter((c) => this.free(c[0], c[1])); if (!L.length) return;
    this.cue('leap', [A.x, A.z, B.x, B.z].map(Math.round)); this.cue('gey', L); let i = 0;
    this.flood(this.auto(30), V3(L[0][0], 10, L[0][1]), { delay: 1.15, rate: 70, where: () => { const c = L[i++ % L.length]; return V3(c[0] + rnd(-70, 70), 10, c[1] + rnd(-70, 70)); }, each: (E) => { E.geyser = true; E.emerge = 0; E.launch(V3(rnd(-150, 150), rnd(1050, 1650), rnd(-150, 150))); } });
  }
  // ---- the rest of the horde comes up out of the water
  // somewhere wet near a player, all round them; where there is no open water near, the bog itself gives
  spot(r0, r1, only = false) { const Ps = this.players(), g = this.g; if (!Ps.length) return null; const P = Ps[Math.floor(Math.random() * Ps.length)]; let dry = null;
    for (let k = 0; k < 22; k++) { const a = Math.random() * TAU, d = rnd(r0, r1), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (!this.D.openAt(x, z)) continue; if (Ps.some((q) => Math.hypot(q.x - x, q.z - z) < r0 * 0.9)) continue; const [lx, ly] = this.loc({ x, z }); if (wet(lx, ly)) return V3(x, g.zoneZ(x, z) + 6, z); dry = dry || V3(x, g.zoneZ(x, z) + 6, z); }
    return only ? null : dry; }
  spawnAt(fly) { if (fly) return null; const p = this.spot(1000, 2300, true); return p ? p.add(V3(0, 90, 0)) : null; }
  born(E) { if (E.ai === 'Flyer' || E.anchored) return; const [x, y] = this.loc(E.pos); if (!E.fromRule && !wet(x, y)) return; this.hop(E); }
  hop(E) { if (E.geyser) return; const T = this.g.net.targetOf(E).pos, d = V3(T.x - E.pos.x, 0, T.z - E.pos.z).normalize(); E.emerge = 0; E.pos.y = E.half - 20; E.launch(d.multiplyScalar(rnd(260, 520)).add(V3(0, rnd(620, 860), 0))); }
  run(dt) {
    const K = this.K; if (K.swimming) this.steer(dt); else if (K.act === 'under' && !this.cx && (this.back -= dt) <= 0) { this.back = 1; this.rise(); }
    if (this.cx || (this.wait -= dt) > 0) return; this.wait = this.D.nightmare ? 8 : 13; const L = []; for (let k = 0; k < 9; k++) { const p = this.spot(560, 1050); if (p) L.push([Math.round(p.x), Math.round(p.z)]); } if (!L.length) return;
    this.cue('boil', L); let i = 0; this.burst(this.auto(18), V3(L[0][0], 10, L[0][1]), { delay: 1.5, rate: 24, where: () => { const c = L[i++ % L.length]; return V3(c[0] + rnd(-60, 60), 10, c[1] + rnd(-60, 60)); }, each: (E) => this.hop(E) });
  }
  cued(kind, a) {
    const K = this.K, L = Array.isArray(a) ? a : null;
    if (kind === 'sw' && L) { if (this.host) return; if (K.act !== 'swim' && K.act !== 'dive' && K.act !== 'go' && K.act !== 'leap') K.up(L); K.goal = { x: +L[0] || 0, z: +L[1] || 0, h: +L[2] || 0, t: 0 }; if (Math.hypot(K.goal.x - K.H.x, K.goal.z - K.H.z) > 900 && K.act === 'swim') K.up(L); }
    else if (kind === 'up' && L) { K.goal = null; K.up(L); this.splash(V3(+L[0] || 0, 0, +L[1] || 0), 1.4); this.loud('S_Tide', V3(+L[0] || 0, 0, +L[1] || 0), 0.9, 1); }
    else if (kind === 'dn') K.down(); else if (kind === 'go' && L) K.go(L); else if (kind === 'leap' && L) K.leap(L);
    else if (kind === 'gey' && L) { for (const c of L) this.pool(+c[0] || 0, +c[1] || 0, 1.3, 130, true); this.g.audio.play('S_Tide', 0.6, 0.8); }
    else if (kind === 'boil' && L) { for (const c of L) this.pool(+c[0] || 0, +c[1] || 0, 1.6, 120); if (L.length) this.g.audio.play('S_Tide', 0.6, 1.2); }
  }
  extra() { const K = this.K; return K && K.swimming ? [Math.round(K.H.x), Math.round(K.H.z), Math.round(K.h * 100) / 100] : 0; }
  extraSync(a) { if (Array.isArray(a) && this.K.act === 'under' && this.K.tt > 1) this.K.up(a); }
  // ---- how it looks
  eats(E) { return !E.isBoss && this.K.eats(E); }
  gulp(E, n) { this.loud(n % 2 ? 'S_Splat' : 'S_Gib', E.pos, 0.8, rnd(0.6, 0.85)); this.spray(E.pos.clone().setY(this.g.zoneZ(E.pos.x, E.pos.z) + 40), 5); if (n % 3 === 0) this.chips(E.pos, 3, [[0.55, 0.62, 0.3], [0.86, 0.8, 0.62]], 420, 16); }
  // drops thrown up
  spray(p, n) { const fx = this.g.fx; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(60, 340), w = Math.random(); fx.add({ pos: V3(p.x, p.y + 8, p.z), vel: V3(Math.cos(a) * s, rnd(260, 640), Math.sin(a) * s), gravity: 1500, life: rnd(0.5, 0.9), size0: rnd(12, 30), size1: 10, c0: [0.3 + 0.4 * w, 0.44 + 0.36 * w, 0.38 + 0.34 * w, 1], tex: 'FX_Disc' }); } }
  splash(p, k = 1) { const fx = this.g.fx, y = this.g.zoneZ(p.x, p.z); for (let i = 0; i < 12 * k; i++) { const a = Math.random() * TAU, s = rnd(80, 300) * k, w = Math.random(); fx.add({ pos: V3(p.x, y + 8, p.z), vel: V3(Math.cos(a) * s, rnd(300, 640) * Math.sqrt(k), Math.sin(a) * s), gravity: 1300, life: rnd(0.6, 1), size0: rnd(14, 34), size1: 10, c0: [0.3 + 0.4 * w, 0.44 + 0.36 * w, 0.38 + 0.34 * w, 1], tex: 'FX_Disc' }); }
    if (k >= 1.4) for (let i = 0; i < 5 * k; i++) { const a = Math.random() * TAU, s = rnd(60, 220) * k, w = Math.random(); fx.add({ pos: V3(p.x + Math.cos(a) * 60, y + 20, p.z + Math.sin(a) * 60), vel: V3(Math.cos(a) * s, rnd(260, 620) * Math.sqrt(k), Math.sin(a) * s), gravity: 1300, life: rnd(0.5, 0.85), size0: rnd(40, 80), size1: rnd(100, 170), rot: Math.random() * 360, c0: [0.5 + 0.35 * w, 0.68 + 0.25 * w, 0.6 + 0.3 * w, 0.85], fadeOut: 0.5, tex: 'FX_Puff' }); }
    this.loud('S_Splat', p, Math.min(1, 0.5 * k), rnd(0.6, 0.9)); }
  // dark water welling up at a place, t seconds before something comes out of it
  pool(x, z, t, r, gey = false) { const free = this.pm || (this.pm = []), m = free.pop() || (() => { const q = new THREE.Mesh(DISC, wetMat('varying vec2 q; varying float ed; void main() { vec4 w = modelMatrix * vec4(position, 1.0); q = w.xz; ed = length(position.xz) * 1.02; gl_Position = projectionMatrix * viewMatrix * w; }', 'varying float ed;', 'gl_FragColor = water(q, ed + (1.0 - a) * 1.4, t);')); q.renderOrder = 1; q.userData.noShadow = true; this.root.add(q); this.pa = (this.pa || []).concat(q); return q; })(); m.visible = true; const y = this.g.zoneZ(x, z); m.position.set(x, y + 7, z); m.scale.setScalar(1); this.pools.push({ m, p: V3(x, y, z), t: 0, T: t, r, gey }); }
  frame(dt) {
    const fx = this.g.fx, K = this.K; if (this.host && !this.on && K.swimming) this.cue('dn'); K.tick(dt); const T = this.T0; T.shut = !(K.swimming && K.y > SWIM - 90); if (!T.shut) { K.fin(T.pos); T.pos.y -= 40; }
    for (const Q of this.pools) { Q.t += dt; const u = Q.m.material.uniforms, k = Math.min(1, Q.t / Q.T); u.t.value = this.t; u.a.value = Q.t < Q.T + 0.5 ? Math.min(1, Q.t / 0.2) : 1 - (Q.t - Q.T - 0.5) / 0.8; Q.m.scale.setScalar(Q.r * (0.35 + 0.65 * ease(k)) * (1 + 0.03 * Math.sin(Q.t * 9)));
      if (Q.t < Q.T && Math.random() < dt * (14 + 26 * k)) { const a = Math.random() * TAU, d = Math.random() * Q.r * 0.75 * (0.4 + 0.6 * k), s = rnd(14, 34); fx.add({ pos: Q.p.clone().add(V3(Math.cos(a) * d, 12, Math.sin(a) * d)), vel: V3(0, rnd(40, 130), 0), life: 0.45, size0: s * 0.4, size1: s, c0: [0.62, 0.76, 0.66, 1], tex: 'FX_Disc' }); }
      if (Q.gey && Q.t > Q.T) { if (!Q.up) { Q.up = true; this.splash(Q.p, 2.2); this.loud('S_Explosion', Q.p, 0.8, 0.6); this.loud('S_Splat', Q.p, 1.2, 0.5); this.g.shakeAt(Q.p, 320); }
        Q.e = (Q.e || 0) + dt * 48 * Math.max(0, 1 - (Q.t - Q.T) / 1.1); while (Q.e > 1) { Q.e -= 1; const a = Math.random() * TAU, s = rnd(10, 120), w = Math.random(); fx.add({ pos: V3(Q.p.x + Math.cos(a) * 40, Q.p.y + 10, Q.p.z + Math.sin(a) * 40), vel: V3(Math.cos(a) * s, rnd(900, 1700), Math.sin(a) * s), gravity: 1700, life: rnd(0.9, 1.4), size0: rnd(40, 90), size1: rnd(90, 160), rot: Math.random() * 360, c0: [0.5 + 0.35 * w, 0.68 + 0.25 * w, 0.6 + 0.3 * w, 0.85], fadeOut: 0.5, tex: 'FX_Puff' }); } }
      if (Q.t > Q.T + 1.3) { Q.m.visible = false; this.pm.push(Q.m); Q.gone = true; } }
    this.pools = this.pools.filter((Q) => !Q.gone);
    for (const E of this.g.enemies) if (!E.dead && !E.wetted && E.life < 0.5) { E.wetted = true; if (E.ai === 'Flyer') continue; const [x, y] = this.loc(E.pos); if (wet(x, y) || this.g.net.role !== 'client' && E.fromRule) this.splash(E.pos, 1); }
  }
  dispose() { super.dispose(); this.K.dispose(); for (const m of this.pa || []) m.material.dispose(); }
}
