// (NOTES 445, 457) The old pike. One fish as long as a cottage, that swims round and round whoever is by its water, its back and its great
// red fin out of it. Shoot the fin and it goes under, comes up with its mouth open, looks at whoever shot it, and goes for them in a
// straight line, down everything that stands in the way: over a causeway and into the water on the other side, or up on to the land as
// far as it can get, and slides back.
//
// It is one sculpted, boned model (tools/blender/beh_pike.py, rigged.js); its body follows its head down its own track, as the
// Leviathan's does (leviathan.js). The host steers it and says when it goes; every machine plays the same rush by the same clock, and sees to
// its own player. The creatures it takes are taken by the host. Ru, the level's rule, gives it: top(x, z) the top of the water or the
// land, splash, spray, gulp, pool, loud, bite, dmg, each, smash.
import * as THREE from 'three';
import { V3, TAU, ease } from './rules.js';
import { Mark } from './beh.js';
import { loadRig, Rigged } from './rigged.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;

// ---------------------------------------------------------------- the fish
const N = 8, SC = 1.15, GAP = 130 * SC, JAW0 = 0.55, MOUTH = 300 * SC;    // joints from the back of the skull to the tail; how far the mouth is before the skull
export const SWIM = -72 * SC, SPEED = 500;                                       // how deep its spine rides; how fast it goes about
export const DUCK = 0.3, REAR = 1.2, RUSH = 2150, LANE = 185;                    // it goes under; it is up, mouth open; how fast it comes; half the width of what it takes
export const LEAP0 = 1.35, LEAPT = 1.25;                                         // the set piece: when it breaks the water after it is called, and how long it is in the air
const WET = `float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); } float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
  vec4 water(vec2 q, float e, float t) { float n = nz(q * 0.021 + vec2(t * 0.5, -t * 0.3)), m = nz(q * 0.05 - vec2(t * 0.7, t * 0.2)); float d = e + (n - 0.5) * 0.34; if (d > 1.0) discard; vec3 c = mix(vec3(0.085, 0.15, 0.13), vec3(0.17, 0.27, 0.21), smoothstep(0.35, 0.8, n * 0.6 + m * 0.4)); c = mix(c, vec3(0.3, 0.42, 0.33), smoothstep(0.66, 0.74, m) * 0.6); c = mix(c, vec3(0.74, 0.84, 0.72), smoothstep(0.84, 0.9, d)); return vec4(c, 1.0); }`;
export const wetMat = (vs, vary, edge) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: vs,
  fragmentShader: `uniform float t; uniform float a; varying vec2 q; ${vary} ${WET} void main() { ${edge} }` });

export class Pike {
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
  gy(x, z) { return this.Ru.top(x, z); }
  // the head is put somewhere new: what is behind it goes straight down, out of sight
  set(x, y, z) { this.H.set(x, y, z); this.tr = [V3(x, y, z), V3(x, y - 900, z), V3(x, y - 3600, z)]; }
  to(act) { this.act = act; this.tt = 0; this.did = {}; }
  // points down its own track, this far behind the head
  trail(ds, out) { const T = this.tr; let acc = 0, i = 0, prev = this.H, k = 0; while (k < ds.length) { const q = T[Math.min(i, T.length - 1)], s = prev.distanceTo(q); if (i >= T.length) { out[k].copy(prev); k++; continue; } if (acc + s >= ds[k]) { out[k].copy(prev).lerp(q, s < 1e-6 ? 0 : (ds[k] - acc) / s); k++; continue; } acc += s; prev = q; i++; } if (T.length > i + 12) T.length = i + 12; }

  // ---- what every machine plays by the clock
  go(a) { const [x0, z0, x1, z1] = a.map((v) => +v || 0), L = Math.hypot(x1 - x0, z1 - z0) || 1; this.L = { x0, z0, x1, z1, L, ux: (x1 - x0) / L, uz: (z1 - z0) / L, hit: false, s: 0, back: !!a[4] }; this.h = Math.atan2(this.L.ux, this.L.uz); this.eaten = 0; this.rev = null; this.to('go');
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
      else if (L.back) this.beach(t - REAR, dt); else { const s = (t - REAR) * RUSH, past = s - L.L; if (!D.go) { D.go = 1; Ru.loud('S_SwingBig', H, 1, 0.55); Ru.loud('S_Tide', H, 1, 1.3); }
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
  // up on to the land: out as far as it goes, a snap of its jaws, and back down the way it came
  beach(q, dt) {
    const Ru = this.Ru, L = this.L, H = this.H, D = this.did, Tf = L.L / RUSH * 1.17, stay = L.stay || 0.55, y = this.gy(H.x, H.z); if (!D.go) { D.go = 1; Ru.loud('S_SwingBig', H, 1, 0.55); Ru.loud('S_Tide', H, 1, 1.3); } let s, sink = 0; L.p = L.s;
    if (q < Tf) { const u = q / Tf; s = L.L * (u < 0.7 ? u / 0.7 * 0.82 : 0.82 + 0.18 * (1 - (1 - (u - 0.7) / 0.3) ** 2)); this.gape = 0.76; this.wig = 0.6; this.face = V3(L.ux, 0.3 + 0.32 * ease(s / 420), L.uz); this.fast = 1; this.take(L); if (Math.random() < dt * 60) Ru.spray(V3(H.x + rnd(-120, 120), y, H.z + rnd(-120, 120)), 1); }
    else if (q < Tf + stay) { const v = q - Tf; s = L.L; if (!D.snap) { D.snap = 1; this.chomp = 0.3; Ru.loud('S_Slam', H, 1, 0.8); Ru.loud('S_HitWall', H, 0.8, 1.2); Ru.g.shakeAt(H, 420); Ru.g.fx.dust(V3(H.x + L.ux * 260, y + 20, H.z + L.uz * 260), [0.4, 0.36, 0.26], 200); this.take(L); } this.gape = v < 0.24 ? 0.1 : 0.3; this.wig = 1.6; this.face = V3(L.ux, 0.25 + 0.2 * Math.sin(v * 11), L.uz); this.rev = { s, sink }; }
    else { const v = q - Tf - stay; s = L.L - (v * 240 + v * v * 760); sink = Math.max(0, 1 - s / 700) * 420; this.gape = 0.12; this.wig = 1.1; this.rev = { s, sink }; if (Math.random() < dt * 30) Ru.spray(V3(H.x + rnd(-150, 150), y, H.z + rnd(-150, 150)), 1); if (s < 40) { Ru.splash(V3(L.x0, y, L.z0), 1.6); Ru.loud('S_Tide', V3(L.x0, y, L.z0), 0.9, 1); this.rev = null; this.to('under'); return; } }
    L.s = s; H.set(L.x0 + L.ux * s, y + (s < 420 && q < Tf ? lerp(260, 118, ease(s / 420)) : 118) - sink, L.z0 + L.uz * s); if (L.got) L.got(D.snap ? q - Tf : -1, sink);
  }
  // where its body lies: down its own track, or while it backs off, down the line it came by
  track(ds, out) { const R = this.rev, L = this.L; if (!R || this.act !== 'go') { this.trail(ds, out); return; } ds.forEach((d, i) => { const s = R.s - d, x = L.x0 + L.ux * Math.max(0, s), z = L.z0 + L.uz * Math.max(0, s); out[i].set(x, this.gy(x, z) + 118 - R.sink + Math.min(0, s), z); }); }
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
    const Q = this.P, X = V3(), Y = V3(), Z = V3(), up = V3(0, 1, 0); this.track(this.ds || (this.ds = Array.from({ length: N }, (_, i) => i * GAP * 0.985)), Q);
    // (NOTES 558) with its head up out of the water and its body straight down under it, all of the bend was in one joint, and the fin on its neck stood in its mouth. No joint bends more than so far now: the neck comes round in a curve
    if (this.face) { const d0 = V3().copy(Q[0]).sub(Q[1]).normalize().lerp(this.face, 0.9).normalize(), d = V3(), ax = V3(), was = V3().copy(Q[0]), old = V3(); for (let i = 1; i < N; i++) { old.copy(Q[i]); d.copy(was).sub(old); if (d.lengthSq() < 1) d.copy(d0); const L = d.length(); d.normalize(); const A = d0.angleTo(d), most = 0.5; if (A > most) { ax.crossVectors(d0, d); if (ax.lengthSq() < 1e-6) ax.set(Math.cos(this.h), 0, -Math.sin(this.h)); d.copy(d0).applyAxisAngle(ax.normalize(), most); } Q[i].copy(Q[i - 1]).addScaledVector(d, -Math.min(L, GAP)); d0.copy(d); was.copy(old); } }
    for (let i = 0; i < N; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N - 1, i + 1)]; Z.copy(a).sub(b); if (i === 0 && this.face) Z.normalize().lerp(this.face, 0.9); if (Z.lengthSq() < 1e-6) Z.set(Math.sin(this.h), 0, Math.cos(this.h)); Z.normalize(); X.crossVectors(up, Z); if (X.lengthSq() < 0.06) X.set(Math.cos(this.h), 0, -Math.sin(this.h)); X.addScaledVector(Z, -X.dot(Z)).normalize(); Y.crossVectors(Z, X);
      const f = i / (N - 1), w = Math.sin(this.time * (this.act === 'go' && this.tt > REAR ? 17 : 6.2) - i * 0.85) * this.wig, off = w * 62 * f * f, m = this.seg[i]; X.applyAxisAngle(up, -w * 0.3 * f); Z.applyAxisAngle(up, -w * 0.3 * f); Y.crossVectors(Z, X).normalize(); X.crossVectors(Y, Z).normalize();
      m.makeBasis(X.clone().multiplyScalar(SC), Y.clone().multiplyScalar(SC), Z.clone().multiplyScalar(SC)).setPosition(Q[i].x + X.x * off, Q[i].y, Q[i].z + X.z * off); }
    const want = this.chomp > 0 ? 0.15 : this.gape; this.jaw += (want - this.jaw) * Math.min(1, dt * (this.chomp > 0 ? 40 : 16)); this.jm.copy(this.seg[0]).multiply(new THREE.Matrix4().makeTranslation(0, -34, 40)).multiply(new THREE.Matrix4().makeRotationX(this.jaw));
    if (this.rig) this.rig.pose([...this.seg, this.jm]);
  }
  wash() {
    const M = this.M, W = this._w || (this._w = Array.from({ length: M }, () => V3())), ds = this._d || (this._d = Array.from({ length: M }, (_, i) => Math.max(0, (i - 4) * 68 * SC))); this.track(ds, W); this.wake.material.uniforms.t.value = this.time; const p = this.wp.array, e = this.we.array;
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

