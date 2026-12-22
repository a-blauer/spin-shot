// (NOTES 377) The Vale's rules. Bramble Farm: nests. Cider Orchard: barrels. Millbrook: rafts. The Crossroads Inn: coaches.
import * as THREE from 'three';
import { LevelRule, addRules, V3, TAU, D2R, ease } from './rules.js';
import { shapeB as shape, wob } from './propkit.js';
import { mix, dark } from './village_shapes.js';
import { stagecoach } from './dest_props_inn.js';
import { Meta } from './meta.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// ================================================================== Bramble Farm: nests
// A mound of the Blight, swollen tight, with mouths that open as something moves inside. glow: the lit throats
const onMound = (az, el, k = 1) => { const a = az * D2R, e = el * D2R; return [150 * k * Math.cos(e) * Math.cos(a), 142 * k * Math.cos(e) * Math.sin(a), 62 + 104 * k * Math.sin(e)]; };   // a place on its skin, by compass and height
const mouths = [[20, 78, 46], [0, 34, 36], [112, 30, 38], [236, 32, 34], [62, 12, 25], [304, 14, 27], [176, 16, 28]];   // compass, height, radius
const stand = (G, b, az, el, k = 1) => { const [x, y, z] = onMound(az, el, k); G.place(b, { x, y, z, pitch: 90 - el * 1.08, yaw: az }); };   // turned out of the skin there
const nest = () => ['rlnest4', shape((G) => {
  const flesh = 0xe8d8b4, rust = 0xa4432a, rustD = 0x5a241a, pink = 0xc87a62;
  G.blob(0, 0, 62, 150, 142, 104, (nx, ny, nz) => { const w = wob(nx * 5, ny * 5 + nz * 4); return nz < -0.1 ? rustD : w > 0.4 ? rust : w < -0.5 ? flesh : w < -0.3 ? 0xd8a88a : pink; }, { nu: 40, nv: 24, warp: (x, y, z, nx, ny, nz) => { const w = 1 + wob(nx * 3 + 1, ny * 3 + nz * 2) * 0.07; return [x * w, y * w, Math.max(z * w, -66)]; } });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, d = 150 + (i % 3) * 26; G.tube([[Math.cos(a) * 96, Math.sin(a) * 96, 34], [Math.cos(a + 0.12) * d, Math.sin(a + 0.12) * d, 12], [Math.cos(a + 0.3) * (d + 90), Math.sin(a + 0.3) * (d + 90), -6]], (t) => 22 * (1 - t * 0.75), i % 2 ? rust : rustD, { S: 8 }); }
  for (const [az, el, r] of mouths) { const b = G.n; G.lathe([[r * 1.7, -r * 0.55], [r * 1.42, r * 0.16], [r * 1.12, r * 0.52], [r * 0.86, r * 0.46], [r * 0.76, r * 0.1], [r * 0.7, -r * 0.3]], (k) => (k < 1 ? rust : k < 3 ? flesh : 0x7a2a20), 16, [0, 0, 0], [1, 1], true); stand(G, b, az, el); }
  for (let i = 0; i < 24; i++) { const az = i * 137.5 % 360, el = 8 + (i * 29) % 52; if (mouths.some(([a, e, r]) => { const da = Math.abs(((az - a + 540) % 360) - 180) * Math.cos(el * D2R); return Math.hypot(da, el - e) < r * 0.5 + 4; })) continue;
    const h = 40 + (i * 13) % 46, w = 38 + (i * 17) % 34, b = G.n, cap = i % 3 ? 0xb8402a : 0xd0623a; G.lathe([[w * 0.2, -16], [w * 0.17, h * 0.5], [w * 0.13, h * 0.92], [w * 0.5, h * 0.94], [w * 0.53, h], [w * 0.4, h + w * 0.22], [0, h + w * 0.3]], (k) => (k < 3 ? flesh : k < 4 ? 0xd8b48a : cap), 12);
    for (let q = 0; q < 4; q++) G.blob(Math.cos(q * 1.7) * w * 0.27, Math.sin(q * 1.7) * w * 0.27, h + w * 0.2, w * 0.06, w * 0.06, w * 0.05, flesh, { nu: 6, nv: 4 }); stand(G, b, az, 40 + el * 0.6); }
})];
const nestGlow = () => ['rlnestg3', shape((G) => { for (const [az, el, r] of mouths) { const b = G.n; G.lathe([[r * 0.8, r * 0.2], [r * 0.5, r * 0.06], [0, 0]], (k) => (k ? 0xf4ffb0 : 0xb8f048), 14); stand(G, b, az, el); } })];
const husk = () => ['rlhusk', shape((G) => {   // what is left: a torn rind round a wet hole
  G.lathe([[0, 6], [84, 8], [112, 16], [122, 40], [146, 30], [176, 6], [196, -6]], (k) => [0x2a100c, 0x3a1812, 0x7a3020, 0xd8b48a, 0xa4432a, 0x5a241a][k], 22);
  G.map(0, ([x, y, z]) => { const a = Math.atan2(y, x), w = 1 + 0.12 * wob(a * 2, 3); return [x * w, y * w, z > 20 ? z * (0.7 + 0.9 * Math.abs(wob(a * 3, 1))) : z]; });
})];
class Nests extends LevelRule {
  build() {
    for (const [x0, y0] of [[-1000, -2900], [1950, 250], [-1350, 3050]]) {
      const at = this.clear(x0, y0, 900) || [x0, y0], T = this.target({ x: at[0], y: at[1], r: 150, h: 230, hp: 9, col: [0.85, 1, 0.4] });
      T.G = this.group(at[0], at[1], 0, x0); const kid = (pair, glow) => this.put(pair, 0, 0, 0, 0, 1, { parent: T.G, glow });
      T.whole = kid(nest(), 0); T.lit = kid(nestGlow(), 1.1); T.husk = kid(husk(), 0); T.husk.visible = false; T.spitT = 0; T.k = 1;
    }
  }
  count() { return this.D.nightmare || Meta.levelsCleared() >= 4 ? 40 : 22; }   // a first visit gets about half
  struck(T, dir, at) { super.struck(T, dir, at); this.g.fx.withSap && this.g.fx.gibs(at, [0.75, 0.3, 0.2], 0.5, 2); this.loud('S_HitFlesh', at, 0.6, 0.7); }
  hurt(T, n, dir) { const was = T.st; super.hurt(T, n, dir); if (was === 0 && T.st === 0 && this.t > (T.spitT || 0)) { T.spitT = this.t + 0.5; this.burst(2, T.pos.clone().setY(80), { r0: 150, r1: 320, fling: 330 }); } }   // it spits one or two as it is hurt
  broke(T, dir) { this.set(T, 1); const at = T.pos.clone().setY(70); this.burst(this.count(), at, { r0: 120, r1: 420, rate: 22, fling: 470 }); }
  changed(T, old, arg, live) {
    T.husk.visible = T.st === 1; T.whole.visible = T.lit.visible = T.st === 0;
    if (T.st === 1 && live) { const g = this.g, at = T.pos.clone(); g.fx.explosion(at, 380, [0.75, 1, 0.3], true); g.fx.gibs(at, [0.7, 0.28, 0.2], 1.6, 26); g.fx.ring(T.pos.clone().setY(8), 620, [0.75, 1, 0.35], 0.6); this.loud('S_Gib', at, 1.2, 0.6); this.loud('S_BossRoar', at, 0.5, 1.5); g.shakeAt(at, 700); }
    if (T.st === 0) T.k = 0.02;
  }
  run() { for (const T of this.T) if (T.st === 1 && this.t - T.at > 32) this.set(T, 0); }   // it grows back
  frame(dt) {
    for (const T of this.T) { if (T.st) continue; T.k = Math.min(1, T.k + dt / 5); const b = Math.sin(this.t * 2.1 + T.i * 2), k = ease(T.k), j = T.jolt || 0, hurt = 1 - T.hp / T.hp0;
      T.G.scale.set(k * (1 + 0.035 * b + 0.14 * j + hurt * 0.12), k * (1 - 0.045 * b - 0.12 * j + hurt * 0.1), k * (1 + 0.035 * b + 0.14 * j + hurt * 0.12)); T.lit.material.uniforms.uGlow.value = 0.8 + 0.35 * b + j; }
    if (Math.random() < dt * 3) { const T = this.T[Math.floor(Math.random() * this.T.length)]; if (!T.st) this.g.fx.add({ pos: T.pos.clone().add(V3(rnd(-60, 60), 80, rnd(-60, 60))), vel: V3(rnd(-20, 20), 70, rnd(-20, 20)), life: 2.4, size0: 7, size1: 12, c0: [0.8, 1, 0.4, 0.9], fadeIn: 0.2, fadeOut: 0.5, glow: 1, tex: 'FX_Disc' }); }
  }
}

// ================================================================== Cider Orchard: barrels
// red ones, so you know them from the orchard's own: painted staves, bright hoops, the bung lit from inside
const keg = () => ['rlkeg', shape((G) => {
  const n = 14; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, c = [0xc8341e, 0xb82c1a, 0xd4452a][i % 3]; G.surf((u, v) => { const a = a0 + u * TAU / n * 0.94, r = 40 + 11 * Math.sin(v * Math.PI); return [Math.cos(a) * r, Math.sin(a) * r, 2 + v * 112]; }, 0, 1, 2, 0, 1, 8, c); }
  G.lathe([[39, 4], [39, 5], [0, 5]], 0x3a1a10, 18); G.lathe([[0, 108], [38, 108], [40, 113]], (k) => (k ? 0x8a2414 : 0xd8b070), 18);
  for (const [z, r] of [[14, 43.5], [36, 49], [78, 49.2], [100, 44]]) G.lathe([[r, z - 4], [r + 2.5, z - 3], [r + 2.5, z + 3], [r, z + 4]], 0xf0c040, 22, [0, 0, 0], [1, 1], true);
  G.lathe([[7, 108], [7, 118], [5, 120], [0, 120]], 0x6a4a2a, 8);
})];
const kegGlow = () => ['rlkegg', shape((G) => { G.lathe([[49.6, 50], [53, 52], [53, 62], [49.6, 64]], 0xffb030, 22, [0, 0, 0], [1, 1], true); G.lathe([[4, 120], [3, 126], [0, 128]], 0xffe080, 7); })];
const BARRELS = [[900, -1100], [1250, -700], [2500, -700], [2900, -1500], [3300, -900], [2300, -2500], [700, 300], [-500, -2300], [-700, 700], [500, 1900], [-1100, 2500], [1500, 2500], [-1900, -1300], [300, -3500], [2500, 1500], [-2300, 1700], [1100, -1250], [2650, -620], [830, 420], [640, 1990], [-380, -2420], [3420, -1010], [-1230, 2600], [2620, 1580]];
const R_BANG = 400;
class Barrels extends LevelRule {
  build() {
    for (const [x0, y0] of BARRELS) { const at = this.clear(x0, y0, 600); if (!at) continue;
      const T = this.target({ x: at[0], y: at[1], r: 50, h: 120, hp: 1, col: [1, 0.75, 0.3] }); T.G = this.group(at[0], at[1]); T.m = this.put(keg(), 0, 0, 0, T.i * 47, 1.15, { parent: T.G }); T.lit2 = this.put(kegGlow(), 0, 0, 0, 0, 1, { parent: T.G, glow: 1.2 }); T.m.add(T.lit2); T.from = T.i * 2.4; }
    this.chain = [];
  }
  struck() {}
  broke(T, dir) { this.pop(T); }
  pop(T) { this.set(T, 1); const at = T.pos.clone().setY(60);
    this.each(at, R_BANG, (E, d) => { this.smash(E, d < R_BANG * 0.7 ? 1 : 0.6, E.pos.clone().sub(at).setY(0).normalize()); if (!E.dead && !E.isBoss) E.applyKnock(E.pos.clone().sub(at).setY(0).normalize().multiplyScalar(600).add(V3(0, 420, 0))); });
    for (const o of this.T) if (o !== T && o.st === 0 && !o.lit && Math.hypot(o.pos.x - T.pos.x, o.pos.z - T.pos.z) < 1050) { o.lit = true; this.chain.push([0.22 + 0.12 * Math.random(), o]); } }
  run(dt) {
    for (const c of this.chain) if ((c[0] -= dt) <= 0 && c[1].st === 0) this.pop(c[1]); this.chain = this.chain.filter((c) => c[0] > 0);
    for (const T of this.T) if (T.st === 1 && this.t - T.at > 16 + (T.i % 5) * 3) { T.lit = false; this.set(T, 0); }   // another is rolled out
  }
  changed(T, old, arg, live) {
    T.m.visible = T.st === 0; T.roll = T.st === 0 ? 0 : 1; if (T.st !== 1 || !live) return;
    const g = this.g, at = T.pos.clone().setY(70); g.fx.explosion(at, R_BANG, [1, 0.62, 0.2]); this.chips(at, 14, [[0.62, 0.42, 0.24], [0.45, 0.3, 0.18], [0.3, 0.3, 0.32]], 620, 26);
    for (let i = 0; i < 12; i++) { const a = Math.random() * TAU; g.fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * rnd(200, 620), rnd(200, 620), Math.sin(a) * rnd(200, 620)), gravity: 1300, life: 0.9, size0: rnd(16, 34), size1: 8, c0: [1, 0.74, 0.28, 0.9], tex: 'FX_Disc' }); }   // the cider
    this.loud('S_Explosion', at, 1, 1.15); this.loud('S_Splat', at, 0.8, 0.8); g.shakeAt(at, R_BANG); this.bite(at.clone().setY(0), R_BANG * 0.62, this.dmg(0.9), 'Cider barrel', 520);
  }
  frame(dt) { for (const T of this.T) if (T.st === 0) T.lit2.material.uniforms.uGlow.value = 1 + 0.35 * Math.sin(this.t * 4 + T.i);
    for (const T of this.T) if (T.st === 0 && T.roll < 1) { T.roll = Math.min(1, T.roll + dt / 1.6); const k = 1 - ease(T.roll), a = T.from, d = 620 * k; T.m.position.set(Math.cos(a) * d, k > 0.02 ? 50 : 0, Math.sin(a) * d); if (k > 0.02) { T.m.rotation.set(Math.PI / 2, 0, 0); T.m.rotateY(d / 50); T.m.rotation.z = -a; } else T.m.rotation.set(0, T.i, 0); } }
}

// ================================================================== Millbrook: rafts down the brook
const BROOK = [[-3130, 480], [-2600, 300], [-2000, 190], [-1400, 180], [-900, 230], [-300, 280], [300, 220], [1000, 120], [1700, 160], [2400, 330], [3100, 420], [3800, 330]];
const curve = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { len: L[L.length - 1], at(s) { let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const k = Math.min(1, Math.max(0, (s - L[i - 1]) / Math.max(1, L[i] - L[i - 1]))), [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.atan2(y1 - y0, x1 - x0) / D2R]; } }; };
const brook = curve(BROOK);
const raft = () => ['rlraft', shape((G) => {   // seven logs lashed together, bark on, moss on two of them; the Blight has taken the ends
  for (let i = 0; i < 7; i++) { const y = (i - 3) * 46, L = 250 + (i * 37) % 50, x = ((i * 23) % 40) - 20, c = i % 3 ? 0x6a4c32 : 0x7a5a3c; G.tube([[x - L, y, 22], [x, y, 24], [x + L, y, 22]], 23 + (i % 2) * 2, c, { S: 9, caps: 'flat' }); for (const s of [-1, 1]) { const b = G.n; G.lathe([[0, 0], [12, 0.4], [20, 0]], (k) => (k ? 0xa8825a : 0xc09a6c), 9); G.place(b, { x: x + s * (L + 0.5), y, z: 22, pitch: s * 90 }); } }
  for (const x of [-150, 0, 150]) { G.box(x, 0, 50, 12, 166, 8, 0x5a4028); for (let i = 0; i < 7; i++) G.tube([[x - 12, (i - 3) * 46 - 20, 40], [x, (i - 3) * 46, 62], [x + 12, (i - 3) * 46 + 20, 40]], 3, 0xc8b48a, { S: 4 }); }
  for (const [x, y, h, w] of [[-220, -120, 46, 50], [-236, -80, 30, 34], [226, 110, 52, 56], [200, 140, 30, 32], [236, 60, 26, 28]]) { const b = G.n; G.lathe([[w * 0.2, -12], [w * 0.15, h * 0.9], [w * 0.5, h * 0.94], [w * 0.53, h], [0, h + w * 0.3]], (k) => (k < 1 ? 0xe8d8b4 : k < 2 ? 0xd8b48a : 0xb8402a), 10); G.place(b, { x, y, z: 44, pitch: 8, yaw: x }); }
})];
const STOPS = [2050, 2700, 4350, 5000, 5700, 6400], RAFT_V = 760;
class Rafts extends LevelRule {
  build() { this.rafts = []; this.wait = 5; this.n = 0; this.pool = []; }
  run(dt) { if ((this.wait -= dt) <= 0) { this.wait = this.D.nightmare ? 7 : 11; this.n++; this.cue('raft', [this.n, towards(this, brook, STOPS, 700)]); } }
  cued(kind, a) {
    if (kind === 'raft') { const G = this.pool.pop() || this.group(0, 0); if (!G.children.length) this.put(raft(), 0, 0, 0, 0, 1, { parent: G }); G.visible = true;
      const F = { id: a[0], stop: STOPS[a[1] % STOPS.length], s: 0, v: 0, G, riders: [], t: 0, off: false }; this.rafts.push(F);
      if (this.host) this.burst(this.auto(13), this.w(BROOK[0][0], BROOK[0][1]), { rate: 60, emerge: 0.01, each: (E) => { E.rider = F; E.slot = F.riders.length; F.riders.push(E); } }); }
  }
  place(F) { const [x, y, yaw] = brook.at(F.s), bob = Math.sin(this.t * 3 + F.id) * 5, over = Math.max(0, 1 - F.s / 260); F.G.position.copy(this.w(x, y, -14 + bob + over * 40)); F.G.rotation.set(0, -yaw * D2R + Math.sin(this.t * 1.3 + F.id) * 0.06, Math.sin(this.t * 2 + F.id) * 0.03); return [x, y, yaw]; }
  frame(dt) {
    const g = this.g;
    for (const F of this.rafts) { F.t += dt;
      if (!F.off) {
        F.s = Math.min(F.stop, F.s + RAFT_V * dt * Math.min(1, 0.35 + F.t)); const [x, y, yaw] = this.place(F), c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R);
        if (Math.random() < dt * 26) { const u = rnd(-1, 1); g.fx.add({ pos: this.w(x + c * 260 - s * u * 150, y + s * 260 + c * u * 150, 10), vel: V3(c * 200 + rnd(-90, 90), rnd(120, 300), s * 200 + rnd(-90, 90)), gravity: 900, life: 0.6, size0: rnd(20, 46), size1: 60, c0: [0.86, 0.94, 1, 0.75], fadeOut: 0.5, tex: 'FX_Puff' }); }
        if (this.host) for (const E of F.riders) { if (E.dead || E.rider !== F) continue; const u = ((E.slot % 4) - 1.5) * 120, v = (((E.slot / 4) | 0) - 1) * 100; E.pos.set(F.G.position.x + c * u - s * v, F.G.position.y + 58 + E.half, F.G.position.z + s * u + c * v); E.vel.set(0, 0, 0); E.grounded = true; E.attackCd = Math.max(E.attackCd, 0.3); E.emerge = 0; }
        if (F.s >= F.stop) { F.off = true; F.offT = 0; const at = this.w(x, y, 20); g.fx.ring(at, 420, [0.7, 0.9, 1], 0.5); g.fx.dust(at, [0.75, 0.85, 0.9], 200); this.loud('S_Splat', at, 1, 0.6); this.loud('S_Snarl', at, 0.8, 0.8);
          if (this.host) for (const E of F.riders) { if (E.dead) continue; E.rider = null; const a = Math.random() < 0.5 ? 1 : -1; E.launch(V3((-s * a) * rnd(380, 620) + c * rnd(-160, 160), rnd(520, 700), (c * a) * rnd(380, 620) + s * rnd(-160, 160))); } }
      } else { F.offT += dt; this.place(F); F.G.position.y -= Math.max(0, F.offT - 3) * 60; if (F.offT > 5.5) { F.G.visible = false; F.done = true; this.pool.push(F.G); } } }
    this.rafts = this.rafts.filter((F) => !F.done);
  }
}

// ================================================================== The Crossroads Inn: runaway coaches
const ROADS = [{ pts: [[0, -5700], [60, -4200], [-20, -2400], [0, -300]], stops: [1700, 2500, 3300, 4100, 4900] }, { pts: [[0, 5700], [0, 4300], [-40, 3200], [30, 1200], [0, -300]], stops: [2100, 2900, 3700, 4500, 5300] }, { pts: [[-5300, -320], [-3800, -340], [-2000, -250], [0, -300]], stops: [1500, 2300, 3100, 3900, 4700] }, { pts: [[5300, -290], [3600, -240], [1800, -360], [0, -300]], stops: [1500, 2300, 3100, 3900, 4700] }].map((R) => ({ ...curve(R.pts), stops: R.stops }));
const COACH_V = 1900, SKID = 700;
// where along a way something should stop: the place nearest to being d from a player, so it comes to the fight
const towards = (Ru, path, stops, d) => { const Ps = Ru.players(); if (!Ps.length) return 0; let best = 0, bs = 1e9; stops.forEach((s, i) => { const p = Ru.w(...path.at(s).slice(0, 2)), sc = Math.abs(Math.min(...Ps.map((q) => Math.hypot(q.x - p.x, q.z - p.z))) - d) + Math.random() * 500; if (sc < bs) { bs = sc; best = i; } }); return best; };
class Coaches extends LevelRule {
  build() { this.L = []; this.wait = 5; this.k = Math.floor(Math.random() * 4); this.off = []; }
  run(dt) { if ((this.wait -= dt) <= 0) { this.wait = this.D.nightmare ? 7 : 12; this.k = (this.k + 1 + Math.floor(Math.random() * 3)) % 4; this.cue('coach', [this.k, towards(this, ROADS[this.k], ROADS[this.k].stops, 900)]); } }
  cued(kind, a) { if (kind !== 'coach') return; const Rd = ROADS[a[0] & 3], G = this.group(0, 0), m = this.put(stagecoach(0, a[0]), 0, 0, 0, 0, 1.45, { parent: G }); this.L.push({ Rd, stop: Rd.stops[a[1] % Rd.stops.length], s: 0, G, m, t: 0, st: 0, side: a[1] % 2 ? 1 : -1, hit: new Set() }); this.loud('S_Bell', this.w(...Rd.at(0).slice(0, 2), 200), 1.4, 1.3); this.g.audio.play('S_Bell', 0.35, 1.3); }
  frame(dt) {
    const g = this.g;
    for (const C of this.L) { C.t += dt; const [x, y, yaw] = C.Rd.at(C.s), c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R);
      if (C.st < 2) {
        const left = C.stop - C.s, v = C.st === 0 ? COACH_V : COACH_V * Math.sqrt(Math.max(0.01, left / SKID)); C.s = Math.min(C.stop, C.s + v * dt);
        if (C.st === 0 && left < SKID) { C.st = 1; C.tip = 0; this.loud('S_Screech', C.G.position, 1, 0.8); }
        if (C.st === 1) C.tip = Math.min(1, C.tip + dt * 2.6); const tip = ease(C.tip || 0);
        C.G.position.copy(this.w(x, y, 0)); C.G.rotation.set(0, -yaw * D2R + tip * 0.7 * C.side, 0); C.m.rotation.set(tip * 1.45 * C.side + (C.st ? 0 : Math.sin(C.t * 17) * 0.035), 0, C.st ? 0 : Math.sin(C.t * 23) * 0.025); C.m.position.y = tip * 105 + (C.st ? 0 : Math.abs(Math.sin(C.t * 15)) * 9);
        if (Math.random() < dt * 40) g.fx.dust(this.w(x - c * 150 + rnd(-90, 90), y - s * 150 + rnd(-90, 90), 6), [0.55, 0.46, 0.34], C.st ? 130 : 70);
        const at = this.w(x + c * 120, y + s * 120, 0);
        if (this.host) this.each(at, 190, (E) => { if (C.hit.has(E)) return; C.hit.add(E); this.smash(E, 1, V3(c, 0.2, s)); if (!E.dead && !E.isBoss) E.applyKnock(V3(c * 900 + rnd(-300, 300), 600, s * 900 + rnd(-300, 300))); });
        if (!C.bit && this.bite(at, 200, this.dmg(1.5), 'Runaway coach', 900)) C.bit = true;
        if (C.s >= C.stop - 6) { C.st = 2; C.t = 0; const p = this.w(x, y, 80); g.fx.explosion(p, 330, [0.9, 0.7, 0.4], true); g.fx.ring(p.clone().setY(8), 560, [1, 0.75, 0.4], 0.5); this.chips(p, 16, [[0.25, 0.4, 0.28], [0.45, 0.3, 0.18], [0.8, 0.65, 0.3]], 640, 28); this.loud('S_Explosion', p, 1, 0.8); this.loud('S_Snarl', p, 1, 0.7); g.shakeAt(p, 600);
          C.unblock = this.block(x, y, 150, 150, 200); this.off.push(C.unblock);
          if (this.host) this.burst(this.auto(20), p.clone().setY(90), { r0: 200, r1: 480, rate: 26, fling: 480 }); }
      } else if (C.t > 9) { if (C.unblock) { C.unblock(); C.unblock = null; } C.G.position.y = -(C.t - 9) * 90; if (C.t > 13) { this.root.remove(C.G); C.done = true; } } }
    this.L = this.L.filter((C) => !C.done);
  }
  sync(a) { super.sync(a); }
}

addRules({
  bramble: { rule: Nests, name: 'Blight nests', line: 'Shoot a nest and a crowd pours out of it.' },
  orchard: { rule: Barrels, name: 'Cider barrels', line: 'Shoot the cider barrels. They set each other off.' },
  mill: { rule: Rafts, name: 'Rafts', line: 'Rafts bring them down the brook, all the time.' },
  inn: { rule: Coaches, name: 'Runaway coaches', line: 'Coaches crash in on every road, full of them.' },
});
void THREE; void dark; void mix;
