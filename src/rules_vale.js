// (NOTES 377) The Vale's rules. Bramble Farm: nests. Cider Orchard: barrels. Millbrook: the great raft. The Crossroads Inn: the signpost and the toll gates.
import * as THREE from 'three';
import { LevelRule, addRules, V3, TAU, D2R, ease } from './rules.js';
import { shapeB as shape, wob } from './propkit.js';
import { mix, dark } from './village_shapes.js';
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
    // (NOTES 413) the mother nest: as big as a barn, up out of the ground for the set piece
    { const T = this.mom = this.target({ x: 0, y: 0, r: 330, h: 560, hp: 42, bulk: true, st: 2, big: true, col: [0.85, 1, 0.4] }); T.G = this.group(0, 0); const kid = (pair, glow) => this.put(pair, 0, 0, 0, 0, 2.5, { parent: T.G, glow }); T.whole = kid(nest(), 0); T.lit = kid(nestGlow(), 1.2); T.husk = kid(husk(), 0); T.G.visible = false; T.k = 1; T.spitT = 0; }
  }
  // ---- the set piece: the mother nest
  cxArg() { return this.stage(1250, 420); }
  cxStart([x, y]) { const T = this.mom; T.sink = 0; T.x = x; T.y = y; T.pos = this.w(x, y, 280); T.st = 0; T.hp = T.hp0; T.k = 0.02; T.G.position.copy(this.w(x, y, 0)); T.G.visible = T.whole.visible = T.lit.visible = true; T.husk.visible = false; const g = this.g, at = this.w(x, y, 20); g.fx.quake(at, 700, [0.7, 0.4, 0.3]); this.chips(at.clone().setY(60), 20, [[0.36, 0.24, 0.14], [0.5, 0.36, 0.2]], 700, 34); this.loud('S_BossRoar', at, 1.2, 0.6); this.loud('S_Explosion', at, 1, 0.5); g.shakeAt(at, 1100); this.unb = this.block(x, y, 230, 230, 420); }
  cxRun() { const T = this.mom, t = this.cx.t; this.cxp = [Math.max(0, T.hp), T.hp0]; if (T.st === 1) return this.t - T.at > 1.2 ? 'won' : ''; if (t > 36) return 'over';
    if (t > 1.2 && this.every('spew', 1.7)) { this.flood(this.auto(13), T.pos.clone().setY(300), { r0: 380, r1: 1000, rate: 26, fling: 720 }); this.cue('spew'); } return ''; }
  cued(kind) { if (kind !== 'spew') return; const T = this.mom; T.jolt = 1; this.loud('S_Splat', T.pos, 1.1, 0.5); this.g.fx.explosion(T.pos.clone().setY(380), 260, [0.75, 1, 0.3], true); }
  cxStop() { const T = this.mom; if (this.unb) { this.unb(); this.unb = null; } if (T.st === 0) { T.st = 2; T.sink = 1; } }
  count() { return this.D.nightmare || Meta.levelsCleared() >= 4 ? 40 : 22; }   // a first visit gets about half
  struck(T, dir, at) { super.struck(T, dir, at); this.g.fx.withSap && this.g.fx.gibs(at, [0.75, 0.3, 0.2], 0.5, 2); this.loud('S_HitFlesh', at, 0.6, 0.7); }
  hurt(T, n, dir) { const was = T.st; super.hurt(T, n, dir); if (!T.big && was === 0 && T.st === 0 && this.t > (T.spitT || 0)) { T.spitT = this.t + 0.5; this.burst(2, T.pos.clone().setY(80), { r0: 150, r1: 320, fling: 330 }); } }   // it spits one or two as it is hurt
  broke(T, dir) { this.set(T, 1); const at = T.pos.clone().setY(70); if (T.big) { this.each(at, 1000, (E, d) => this.smash(E, d < 760 ? 1 : 0.6, E.pos.clone().sub(at).setY(0.3).normalize())); return; } this.score(1); this.burst(this.count(), at, { r0: 120, r1: 420, rate: 22, fling: 470 }); }
  changed(T, old, arg, live) {
    if (T.big && T.st === 1 && live) { const g = this.g; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, p = this.w(T.x + Math.cos(a) * 340, T.y + Math.sin(a) * 340, 120 + (i % 3) * 120); g.fx.explosion(p, 420, [0.75, 1, 0.3], i % 2 > 0); g.fx.gibs(p, [0.7, 0.28, 0.2], 2, 16); } g.fx.ring(T.pos.clone().setY(8), 1200, [0.75, 1, 0.35], 0.8); this.loud('S_Explosion', T.pos, 1.5, 0.45); }
    T.husk.visible = T.st === 1; T.whole.visible = T.lit.visible = T.st === 0;
    if (T.st === 1 && live) { const g = this.g, at = T.pos.clone(); g.fx.explosion(at, 380, [0.75, 1, 0.3], true); g.fx.gibs(at, [0.7, 0.28, 0.2], 1.6, 26); g.fx.ring(T.pos.clone().setY(8), 620, [0.75, 1, 0.35], 0.6); this.loud('S_Gib', at, 1.2, 0.6); this.loud('S_BossRoar', at, 0.5, 1.5); g.shakeAt(at, 700); }
    if (T.st === 0) T.k = 0.02;
  }
  run() { for (const T of this.T) if (!T.big && T.st === 1 && this.t - T.at > 32) this.set(T, 0); }   // it grows back
  frame(dt) {
    { const T = this.mom; if (T.sink > 0) { T.sink = Math.max(0, T.sink - dt / 2.5); T.G.position.y = -(1 - T.sink) * 620; if (!T.sink) T.G.visible = false; } else if (T.st === 1 && this.t - T.at > 9) { T.G.position.y -= dt * 60; if (this.t - T.at > 14) { T.st = 2; T.G.visible = false; } } }
    for (const T of this.T) { if (T.st) continue; T.k = Math.min(1, T.k + dt / (T.big ? 1.4 : 5)); const b = Math.sin(this.t * 2.1 + T.i * 2), k = ease(T.k), j = T.jolt || 0, hurt = 1 - T.hp / T.hp0;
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
    this.chain = []; this.credit = true;
    // (NOTES 413) the ones that come out of the sky: they can be shot on the way down
    this.rain = []; for (let i = 0; i < 16; i++) { const T = this.target({ x: 0, y: 0, r: 56, h: 130, hp: 1, st: 2, rain: true, col: [1, 0.75, 0.3] }); T.G = this.group(0, 0); T.m = this.put(keg(), 0, 0, 0, i * 50, 1.15, { parent: T.G }); T.lit2 = this.put(kegGlow(), 0, 0, 0, 0, 1, { parent: T.G, glow: 1.3 }); T.m.add(T.lit2); T.G.visible = false; T.from = 0; this.rain.push(T); }
  }
  struck() {}
  broke(T, dir) { this.pop(T); }
  // ---- the set piece: barrels out of the sky, and the horde with them
  cxTick() { if (this.every('drop', 0.75)) { const T = this.rain.find((q) => q.st === 2), p = Math.random() < 0.65 ? this.crowd(300) : this.around(420, 1300); if (T && p) { const [x, y] = this.loc(p); this.cue('drop', [T.i, Math.round(x + rnd(-120, 120)), Math.round(y + rnd(-120, 120))]); } } if (this.every('in', 2.4)) this.rush(15, 6); }
  cued(kind, a) { if (kind !== 'drop') return; const T = this.T[a[0] | 0]; if (!T || !T.rain) return; T.x = a[1]; T.y = a[2]; T.st = 0; T.lit = false; T.drop = 1.25; T.sent = this.t; T.G.visible = true; T.G.position.copy(this.w(T.x, T.y, 1500)); T.pos = this.w(T.x, T.y, 1560); T.m.visible = true; T.roll = 1; T.m.scale.setScalar(1.15); this.g.fx.ground(this.w(T.x, T.y, 8), 'FX_Ring', 190, 130, [1, 0.7, 0.3, 0.9], 1.25, { c1: [1, 0.7, 0.3, 0.8], fadeOut: 0.1 }); }
  pop(T) { this.set(T, 1); const at = T.pos.clone().setY(60);
    this.each(at, R_BANG, (E, d) => { this.smash(E, d < R_BANG * 0.7 ? 1 : 0.6, E.pos.clone().sub(at).setY(0).normalize()); if (!E.dead && !E.isBoss) E.applyKnock(E.pos.clone().sub(at).setY(0).normalize().multiplyScalar(600).add(V3(0, 420, 0))); });
    for (const o of this.T) if (o !== T && o.st === 0 && !o.lit && Math.hypot(o.pos.x - T.pos.x, o.pos.z - T.pos.z) < 1050) { o.lit = true; this.chain.push([0.22 + 0.12 * Math.random(), o]); } }
  run(dt) {
    for (const c of this.chain) if ((c[0] -= dt) <= 0 && c[1].st === 0) this.pop(c[1]); this.chain = this.chain.filter((c) => c[0] > 0);
    for (const T of this.T) if (T.rain) { if (T.st === 1 && this.t - T.at > 0.8) T.st = 2; } else if (T.st === 1 && this.t - T.at > (this.cx ? 5 : 16 + (T.i % 5) * 3)) { T.lit = false; this.set(T, 0); }   // another is rolled out
  }
  changed(T, old, arg, live) {
    T.m.visible = T.st === 0; if (T.rain) { T.drop = 0; if (T.st === 0) { T.G.visible = false; return; } } T.roll = T.st === 0 && live ? 0 : 1; if (T.st !== 1 || !live) return;
    const g = this.g, at = T.pos.clone().setY(T.rain ? Math.max(70, T.pos.y) : 70); g.fx.explosion(at, R_BANG, [1, 0.62, 0.2]); this.chips(at, 14, [[0.62, 0.42, 0.24], [0.45, 0.3, 0.18], [0.3, 0.3, 0.32]], 620, 26);
    for (let i = 0; i < 12; i++) { const a = Math.random() * TAU; g.fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * rnd(200, 620), rnd(200, 620), Math.sin(a) * rnd(200, 620)), gravity: 1300, life: 0.9, size0: rnd(16, 34), size1: 8, c0: [1, 0.74, 0.28, 0.9], tex: 'FX_Disc' }); }   // the cider
    this.loud('S_Explosion', at, 1, 1.15); this.loud('S_Splat', at, 0.8, 0.8); g.shakeAt(at, R_BANG); this.bite(at.clone().setY(0), R_BANG * 0.62, this.dmg(0.9), 'Cider barrel', 520);
  }
  frame(dt) { for (const T of this.rain) if (T.drop > 0) { T.drop -= dt; const k = Math.max(0, T.drop), z = 1150 * k * (0.35 + 0.65 * k); T.G.position.copy(this.w(T.x, T.y, z)); T.pos.y = z + 65; T.m.rotation.x = k * 5; if (T.drop <= 0) { T.m.rotation.x = 0; this.g.fx.dust(this.w(T.x, T.y, 12), [0.6, 0.5, 0.36], 90); this.loud('S_Stomp', T.pos, 0.5, 1.3); } }
    for (const T of this.T) if (T.st === 0) T.lit2.material.uniforms.uGlow.value = 1 + 0.35 * Math.sin(this.t * 4 + T.i);
    for (const T of this.T) if (T.st === 0 && T.roll < 1) {   // (NOTES 393) a new one pops up out of the grass where the last one stood, with a puff of dust; it used to roll in from the side
      if (T.roll === 0) this.g.fx.dust(T.pos.clone().setY(T.pos.y - 40), [0.6, 0.5, 0.36], 60);
      T.roll = Math.min(1, T.roll + dt / 0.45); const u = T.roll - 1, k = T.roll >= 1 ? 1 : 1 + 2.7 * u * u * u + 1.7 * u * u; T.m.position.set(0, 0, 0); T.m.rotation.set(0, T.i, 0); T.m.scale.set(1.15 * (2 - k), 1.15 * Math.max(0.02, k), 1.15 * (2 - k)); if (T.roll >= 1) T.m.scale.setScalar(1.15); } }
}

// ================================================================== Millbrook: the great raft
// (NOTES 394) One big raft under a patched sail, forty aboard, in place of a small one every eleven seconds that went clean
// through the stone bridge. It comes down the brook from the weir to a landing west of the bridge, or up it from the east
// end to one on that side, by turns, and never past the bridge. It lies there while they pour off it, then drifts back the
// way it came. The rest of the horde goes on coming from everywhere else.
const curve = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { len: L[L.length - 1], at(s) { let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const k = Math.min(1, Math.max(0, (s - L[i - 1]) / Math.max(1, L[i] - L[i - 1]))), [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.atan2(y1 - y0, x1 - x0) / D2R]; } }; };
const WATERS = [   // the two reaches, each from where the raft comes in to the bridge (the lane's parapets stand at x -240 and 240)
  { ...curve([[-3130, 470], [-2600, 300], [-2000, 190], [-1400, 180], [-900, 230], [-300, 280]]), stops: [1150, 1650, 2130] },
  { ...curve([[4700, 150], [3800, 330], [3100, 420], [2400, 330], [1700, 160], [1000, 120], [300, 220]]), stops: [2050, 2900, 3650] }];
const RAFT_L = 430, RAFT_W = 8, RAFT_V = 620, RAFT_LIE = 9;
const raft = () => ['rlraft2', shape((G) => {   // eight great logs lashed together, a deck of planks aft, rails with shields, barrels, the Blight growing at the ends
  const W = (RAFT_W - 1) / 2; for (let i = 0; i < RAFT_W; i++) { const y = (i - W) * 47, L = RAFT_L - 30 + (i * 37) % 60, x = ((i * 23) % 40) - 20, c = i % 3 ? 0x6a4c32 : 0x7c5c3e; G.tube([[x - L, y, 20], [x - L * 0.3, y, 25], [x + L * 0.4, y, 24], [x + L, y, 20]], 24 + (i % 2) * 2, c, { S: 9, caps: 'flat' }); for (const s of [-1, 1]) { const b = G.n; G.lathe([[0, 0], [13, 0.4], [21, 0]], (k) => (k ? 0xa8825a : 0xc8a472), 10); G.place(b, { x: x + s * (L + 0.5), y, z: 20, pitch: s * 90 }); } }
  for (const x of [-330, -110, 110, 330]) { G.box(x, 0, 52, 14, W * 47 + 24, 8, 0x5a4028); for (let i = 0; i < RAFT_W; i++) G.tube([[x - 13, (i - W) * 47 - 20, 40], [x, (i - W) * 47, 66], [x + 13, (i - W) * 47 + 20, 40]], 3.4, 0xd0bc92, { S: 4 }); }
  for (let i = 0; i < 9; i++) G.box(-390 + i * 27, 0, 60 + (i % 2) * 2, 12, W * 47 - 6, 4, [0x8a6844, 0x7c5c3c, 0x947250][i % 3]);   // the deck aft
  for (const s of [-1, 1]) { for (const x of [-390, -270, -150]) G.tube([[x, s * (W * 47 + 6), 40], [x, s * (W * 47 + 8), 128]], 7, 0x5a4028, { S: 6 }); G.tube([[-400, s * (W * 47 + 8), 118], [-270, s * (W * 47 + 10), 113], [-140, s * (W * 47 + 8), 118]], 4.5, 0xc8b48a, { S: 5 });
    for (const [x, c] of [[-330, 0xb8402a], [-210, 0xd8a03c]]) { const b = G.n; G.lathe([[0, 10], [10, 9], [12, 4], [38, 3], [42, 0], [40, -4]], (k) => (k < 2 ? 0xd8b070 : k > 3 ? 0x5a4028 : c), 16); G.place(b, { x, y: s * (W * 47 + 18), z: 92, roll: -s * 90 }); } }
  // the mast, its stays and its yard
  G.tube([[0, 0, 40], [0, 0, 330], [0, 0, 640]], (t) => 14 - 7 * t, 0x7a5a3c, { S: 9, caps: 'flat' }); G.tube([[0, -230, 560], [0, 0, 570], [0, 230, 560]], 8, 0x6a4c32, { S: 7 }); G.tube([[0, -210, 210], [0, 0, 204], [0, 210, 210]], 7, 0x6a4c32, { S: 7 }); for (const [x, y] of [[390, 0], [-390, -150], [-390, 150]]) G.tube([[0, 0, 610], [x * 0.5, y * 0.5, 325], [x, y, 58]], 2.4, 0xc8b48a, { S: 4 });
  { const b = G.n; G.lathe([[0, 34], [10, 30], [15, 18], [13, 4], [0, 0]], 0xd8a03c, 10); G.place(b, { x: 0, y: 0, z: 636 }); }
  for (const [x, y, h, w] of [[-392, -120, 60, 66], [-410, -66, 40, 42], [392, 120, 66, 70], [360, 168, 40, 42], [404, 70, 34, 36], [-360, 170, 44, 50]]) { const b = G.n; G.lathe([[w * 0.2, -12], [w * 0.15, h * 0.9], [w * 0.5, h * 0.94], [w * 0.53, h], [w * 0.3, h + w * 0.24], [0, h + w * 0.32]], (k) => (k < 1 ? 0xe8d8b4 : k < 2 ? 0xd8b48a : 0xb8402a), 12); G.place(b, { x, y, z: 44, pitch: 8, yaw: x }); }
})];
const sail = () => ['rlsail', shape((G) => {   // homespun, much mended: bellied out forward, cream with rust stripes, a red toadstool daubed on it, torn along the foot
  const P = (u, v) => { const y = (u - 0.5) * (440 - 40 * v), z = 560 - v * 350 - (v > 0.98 ? 16 * Math.abs(Math.sin(u * 23)) : 0), x = 66 * Math.sin(Math.PI * Math.min(1, v * 0.96 + 0.04)) * (0.45 + 0.55 * Math.sin(Math.PI * u)); return [x, y, z]; };
  for (let i = 0; i < 8; i++) G.surf((u, v) => P((i + u) / 8, v), 0, 1, 3, 0, 1, 12, i % 2 ? 0xb8603a : 0xe8d8b0);
  const on = (y, z, d) => { const v = (560 - z) / 350, u = y / (440 - 40 * v) + 0.5, p = P(u, v); return [p[0] + d, y, z]; };
  G.surf((u, v) => { const a = Math.PI * u, r = 92 * v; return on(Math.cos(a) * r, 392 + Math.sin(a) * r * 0.86, 5); }, 0, 1, 18, 0.001, 1, 4, 0xc22f20); G.surf((u, v) => on((u - 0.5) * (54 + 20 * v), 392 - v * 84, 5), 0, 1, 5, 0, 1, 4, 0xf6ead0); for (const [y, z, r] of [[-40, 416, 15], [14, 440, 18], [52, 410, 12], [-8, 406, 10]]) G.surf((u, v) => { const a = TAU * u; return on(y + Math.cos(a) * r * v, z + Math.sin(a) * r * v, 8); }, 0, 1, 12, 0.001, 1, 2, 0xf6ead0);
  for (const [y, z, w, h, c] of [[-150, 330, 60, 48, 0x8a9a5a], [138, 280, 50, 60, 0xd8a03c], [-90, 262, 40, 36, 0xa8825a]]) G.surf((u, v) => on(y + (u - 0.5) * w, z + (v - 0.5) * h, 4), 0, 1, 3, 0, 1, 3, c);
})];
// where along a way something should stop: the place nearest to being d from a player, so it comes to the fight
const towards = (Ru, path, stops, d) => { const Ps = Ru.players(); if (!Ps.length) return 0; let best = 0, bs = 1e9; stops.forEach((s, i) => { const p = Ru.w(...path.at(s).slice(0, 2)), sc = Math.abs(Math.min(...Ps.map((q) => Math.hypot(q.x - p.x, q.z - p.z))) - d) + Math.random() * 500; if (sc < bs) { bs = sc; best = i; } }); return best; };
class Rafts extends LevelRule {
  build() { this.rafts = []; this.wait = 6; this.n = Math.random() < 0.5 ? 0 : 1; this.pool = []; for (let i = 0; i < 5; i++) this.target({ x: 0, y: 0, r: 235, h: 460, hp: 9, bulk: true, st: 2, col: [0.9, 0.7, 0.45] }); }   // (NOTES 413) a raft on its way can be shot to pieces
  // ---- the set piece: three at once
  cxStart() { this.fleet = []; this.sunk = 0; }
  cxRun() { const t = this.cx.t, C = this.cx; if (C.sent === undefined) C.sent = 0; if (C.sent < 3 && t > C.sent * 1.6) { const k = (this.n + C.sent) % 2, S = WATERS[k].stops; this.cue('raft', [100 + this.D.beats.seq * 10 + C.sent, k, C.sent < 2 ? towards(this, WATERS[k], S, 800) : (towards(this, WATERS[k], S, 800) + 1) % S.length]); C.sent++; } if (this.every('in', 3)) this.rush(9, 5);
    this.cxp = [this.sunk, 3]; if (this.sunk >= 3 && t > 3) return 'won'; return C.sent >= 3 && this.fleet.every((F) => F.off || F.sunk) && this.fleet.every((F) => F.sunk || F.offT > 5) || t > 30 ? 'over' : ''; }
  broke(T) { this.set(T, 1); const F = this.rafts.find((q) => q.T === T); if (!F) return; if (this.cx) this.sunk++; else this.score(1); let k = 0; for (const E of F.riders) if (!E.dead && E.rider === F) { E.rider = null; if (k++ % 4 === 3) E.launch(V3(rnd(-500, 500), rnd(500, 800), rnd(-500, 500))); else this.smash(E, 1); } }
  changed(T, old, a, live) { const F = this.rafts.find((q) => q.T === T); if (T.st !== 1 || !F) return; F.sunk = true; F.sinkT = 0; T.freed = this.t; if (!live) return; const g = this.g, p = F.G.position.clone().setY(60); for (const u of [-260, 0, 260]) { const q = p.clone().add(V3(Math.cos(F.G.rotation.y) * u, 20, -Math.sin(F.G.rotation.y) * u)); g.fx.explosion(q, 300, [0.8, 0.9, 1], u !== 0); this.chips(q, 9, [[0.48, 0.34, 0.22], [0.6, 0.45, 0.3], [0.9, 0.85, 0.7]], 640, 34); } for (let i = 0; i < 26; i++) { const b = Math.random() * TAU, s = rnd(100, 420); g.fx.add({ pos: p.clone(), vel: V3(Math.cos(b) * s, rnd(400, 900), Math.sin(b) * s), gravity: 1300, life: rnd(0.8, 1.3), size0: rnd(24, 60), size1: 14, c0: [0.8, 0.92, 1, 0.85], fadeOut: 0.4, tex: 'FX_Puff' }); } g.fx.ring(p.clone().setY(8), 760, [0.7, 0.9, 1], 0.6); this.loud('S_Explosion', p, 1.3, 0.6); this.loud('S_Splat', p, 1.2, 0.4); g.shakeAt(p, 800); }
  // it comes to the reach the players are on, and at least every third time to the other
  run(dt) { for (const T of this.T) if (T.st === 1 && this.t - T.at > 4) T.st = 2; if (this.cx || (this.wait -= dt) > 0) return; this.wait = this.D.nightmare ? 15 : 22; this.n++; const Ps = this.players(), mid = Ps.length ? Ps.reduce((a, q) => a + this.loc(q)[0], 0) / Ps.length : 0, k = this.n % 3 === 0 ? (mid > 0 ? 0 : 1) : mid > 0 ? 1 : 0; this.cue('raft', [this.n, k, towards(this, WATERS[k], WATERS[k].stops, 800)]); }
  cued(kind, a) {
    if (kind !== 'raft') return; const Wt = WATERS[a[1] & 1], G = this.pool.pop() || this.group(0, 0); if (!G.children.length) { this.put(raft(), 0, 0, 0, 0, 1, { parent: G }); G.userData.sail = this.put(sail(), 0, 0, 0, 0, 1, { parent: G }); } G.visible = true;
    const F = { id: a[0], Wt, stop: Wt.stops[a[2] % Wt.stops.length], s: 0, G, riders: [], t: 0, off: false, out: 0, T: this.T.find((q) => q.st === 2 && !this.rafts.some((r) => r.T === q)) || null }; if (F.T) { F.T.st = 0; F.T.hp = F.T.hp0; F.T.sent = this.t; } if (this.cx) this.fleet.push(F); this.rafts.push(F); this.place(F); this.loud('S_Bell', this.w(...Wt.at(0).slice(0, 2), 200), 1.4, 0.7); this.g.audio.play('S_Bell', 0.3, 0.7);
    if (this.host) this[this.cx ? 'flood' : 'burst'](this.auto(this.cx ? 32 : 40), this.w(...Wt.at(0).slice(0, 2)), { rate: 90, emerge: 0.01, each: (E) => { E.rider = F; E.slot = F.riders.length; F.riders.push(E); } });
  }
  place(F) { const [x, y, yaw] = F.Wt.at(F.s), bob = Math.sin(this.t * 1.7 + F.id) * 5, over = Math.max(0, 1 - F.s / 320); F.G.position.copy(this.w(x, y, -16 + bob - over * 90)); F.G.rotation.set(0, -yaw * D2R + Math.sin(this.t * 0.9 + F.id) * 0.03, Math.sin(this.t * 1.3 + F.id) * 0.018); const sl = F.G.userData.sail; if (sl) { sl.scale.x = (F.off ? 0.35 : 1) + 0.08 * Math.sin(this.t * 3.1 + F.id); } return [x, y, yaw]; }
  frame(dt) {
    const g = this.g;
    for (const F of this.rafts) { F.t += dt;
      if (F.sunk) { F.sinkT += dt; F.G.position.y -= dt * (30 + F.sinkT * 90); F.G.rotation.z += dt * 0.35; if (F.sinkT > 3) { F.G.visible = false; F.G.rotation.z = 0; F.done = true; this.pool.push(F.G); } continue; }
      if (F.T) F.T.pos.copy(F.G.position).add(V3(0, 210, 0));
      if (!F.off) {
        const left = F.stop - F.s; F.s = Math.min(F.stop, F.s + RAFT_V * dt * Math.min(1, 0.35 + F.t) * Math.min(1, 0.25 + left / 420)); const [x, y, yaw] = this.place(F), c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R);
        for (let k = 0; k < 2; k++) if (Math.random() < dt * 30) { const u = rnd(-1, 1); g.fx.add({ pos: this.w(x + c * RAFT_L - s * u * 200, y + s * RAFT_L + c * u * 200, 10), vel: V3(c * 180 + rnd(-90, 90), rnd(120, 300), s * 180 + rnd(-90, 90)), gravity: 900, life: 0.6, size0: rnd(24, 52), size1: 66, c0: [0.86, 0.94, 1, 0.75], fadeOut: 0.5, tex: 'FX_Puff' }); }
        this.seat(F, c, s);
        if (F.stop - F.s < 3) { F.off = true; F.offT = 0; if (F.T && F.T.st === 0) F.T.st = 2; const at = this.w(x, y, 20); g.fx.ring(at, 620, [0.7, 0.9, 1], 0.5); g.fx.dust(at, [0.75, 0.85, 0.9], 260); this.loud('S_Splat', at, 1, 0.5); this.loud('S_Snarl', at, 0.9, 0.7); }
      } else { F.offT += dt; const [, , yaw] = this.place(F), c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R);
        // over the sides, the ones in front first, all off within two seconds
        if (this.host) { const n = Math.min(F.riders.length, Math.ceil(F.offT * F.riders.length / 1.8)); for (; F.out < n; F.out++) { const E = F.riders[F.out]; if (E.dead || E.rider !== F) continue; E.rider = null; const a = E.slot % 2 ? 1 : -1; E.launch(V3((-s * a) * rnd(420, 700) + c * rnd(-120, 220), rnd(520, 720), (c * a) * rnd(420, 700) + s * rnd(-120, 220))); } this.seat(F, c, s); }
        if (F.offT > RAFT_LIE) { F.s = Math.max(0, F.s - RAFT_V * 0.8 * dt * Math.min(1, (F.offT - RAFT_LIE) / 2)); if (F.s <= 0) { F.G.visible = false; F.done = true; this.pool.push(F.G); } } } }
    this.rafts = this.rafts.filter((F) => !F.done);
  }
  // each stands in its place on the logs, five across, facing the way it is going
  seat(F, c, s) { if (!this.host) return; for (const E of F.riders) { if (E.dead || E.rider !== F) continue; const u = 350 - ((E.slot / 5) | 0) * 92 + (E.slot % 2) * 30, v = ((E.slot % 5) - 2) * 78; E.pos.set(F.G.position.x + c * u - s * v, F.G.position.y + 62 + E.half, F.G.position.z + s * u + c * v); E.vel.set(0, 0, 0); E.grounded = true; E.attackCd = Math.max(E.attackCd, 0.3); E.emerge = 0; } }
}

// ================================================================== The Crossroads Inn: the signpost and the toll gates
// (NOTES 426) The horde comes down whichever road the hand on the signpost points along. Shoot it and it swings round to the
// next. Over each road hangs a toll gate, a slab of oak with spikes under it: shoot it and it drops on whatever is
// passing, then it is wound up again. (It was coaches running in with creatures in them: the same idea as Millbrook's rafts.)
// The roads in the order the hand goes round them: where the gate hangs, the way the road runs out from the crossing, its name
const XR = [0, -300], ROADS = [{ g: [-12, -1950], a: 270, name: 'Thimblewick road' }, { g: [-1650, -268], a: 180, name: 'Bramble Farm road' }, { g: [-112, 2350], a: 90, name: 'Wildwood road' }, { g: [1750, -357], a: 0, name: 'Millbrook road' }];
const HANG = 470, DOWN = 46, GL = 246, GW = 262, OAK = [0x7a5230, 0x6a4628, 0x86603a, 0x74502e], IRON = 0x3a3c44, STONE = [0xb8ae9c, 0xa89e8c, 0xc4baa8], RED = 0xb23a28, CREAM = 0xf2e6cc, BRASS = 0xd8a03c;
// the frame that carries it: x along the road, y across it. Four stone piers with oak posts on them, two beams over the
// road painted like a toll bar, rails between, braces, a pulley over each corner, a shingled ridge along each beam
const tollFrame = () => ['rltoll2', shape((G) => {
  for (const x of [-1, 1]) for (const y of [-1, 1]) { const X = x * 268, Y = y * 306;
    G.box(X, Y, 14, 58, 58, 14, STONE[1]); for (let i = 0; i < 4; i++) G.box(X, Y, 46 + i * 34, 46 - i * 1.6, 46 - i * 1.6, 15.5, STONE[(i + (x > 0 ? 1 : 0)) % 3]); G.box(X, Y, 172, 52, 52, 9, STONE[2]);
    G.box(X, Y, 390, 21, 21, 212, OAK[0]); for (const z of [200, 560]) G.box(X, Y, z, 25, 25, 7, IRON);
    G.tube([[X, Y, 455], [X, Y - y * 78, 586]], 13, OAK[1], { S: 6, caps: 'flat' }); G.tube([[X, Y, 470], [X - x * 86, Y, 610]], 12, OAK[1], { S: 6, caps: 'flat' });
    { const b = G.n; G.lathe([[0, -9], [30, -9], [34, -5], [24, 0], [34, 5], [30, 9], [0, 9]], BRASS, 16); G.place(b, { x: X - x * 34, y: Y - y * 58, z: 566, pitch: 90 }); } }
  for (const x of [-1, 1]) { const X = x * 268; for (let i = 0; i < 9; i++) G.box(X, (i - 4) * 82, 604, 24, 41, 24, i % 2 ? CREAM : RED); for (const y of [-1, 1]) G.box(X, y * 372, 604, 27, 5, 27, IRON);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const b = G.n; G.box(0, 0, 0, 24, 384 - i * 4, 4.5, [0x8a4a30, 0x9c5636, 0x7a4028][i]); G.place(b, { x: X + s * (46 - i * 19), y: 0, z: 640 + i * 15, pitch: s * -38 }); } G.box(X, 0, 684, 9, 390, 7, 0x6a3a24); }
  for (const y of [-1, 1]) { G.box(0, y * 306, 618, 292, 17, 16, OAK[2]); G.box(0, y * 306, 300, 250, 9, 10, OAK[3]); }
  G.box(-268, 0, 732, 6, 40, 36, CREAM); G.box(-268, 0, 732, 5, 46, 42, IRON); for (const s of [-1, 1]) { const b = G.n; G.lathe([[0, 7], [16, 7], [18, 9], [26, 9], [28, 5], [28, 0]], (k) => (k < 2 ? 0xc88a28 : BRASS), 20); G.place(b, { x: -268, y: 0, z: 732, pitch: s * 90 }); }   /* a coin, for the toll */ G.tube([[-268, -38, 690], [-268, -38, 700]], 3, IRON, { S: 5 }); G.tube([[-268, 38, 690], [-268, 38, 700]], 3, IRON, { S: 5 });
})];
// the slab: planks on iron straps, its edge striped, four rows of iron-shod spikes under it
const tollSlab = () => ['rlslab2', shape((G) => {
  for (let i = 0; i < 12; i++) G.box(-GL + 20.5 + i * 41, 0, (i % 3) * 1.5, 19.6, GW - 14, 17, OAK[i % 4]);
  for (const y of [-160, 0, 160]) { G.box(0, y, 19, GL - 4, 13, 4, IRON); for (let i = 0; i < 12; i++) G.blob(-GL + 20.5 + i * 41, y, 23, 5, 5, 4, 0x6a6e78, { nu: 6, nv: 4 }); }
  for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) G.box(-GL + 20.5 + i * 41, s * (GW - 7), 0, 20.5, 8, 23, i % 2 ? CREAM : RED); for (let i = 0; i < 13; i++) G.box(s * (GL + 6), -GW + 20.2 + i * 40.3, 0, 8, 20.2, 23, i % 2 ? RED : CREAM); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const x = -GL + 44 + i * 81, y = -GW + 42 + j * 73, b = G.n; G.lathe([[0, 0], [3, 6], [13, 44], [15, 56], [15, 62]], (k) => (k < 2 ? 0x9aa0ac : 0x6a6e78), 9); G.place(b, { x, y, z: -76 }); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) G.tube([[x * 232 - 14, y * 246, 22], [x * 232, y * 246, 44], [x * 232 + 14, y * 246, 22]], 5, IRON, { S: 6 });
})];
const chain = () => ['rlchain2', shape((G) => { for (let i = 0; i < 12; i++) { const b = G.n; G.tube([[0, 0, 0], [6, 0, 3], [6, 0, 8], [0, 0, 11], [-6, 0, 8], [-6, 0, 3], [0, 0, 0]], 1.9, 0x5a5e68, { S: 5 }); G.place(b, { x: 0, y: 0, z: i * 8.4 - 1, yaw: (i % 2) * 90 }); } })];   // a hundred high: drawn out to the length it is
const lamp = (on) => ['rltlamp' + on, shape((G) => { for (const y of [-1, 1]) { const b = G.n; G.lathe([[0, 0], [15, 3], [17, 20], [13, 34], [0, 38]], on ? 0xffc23a : 0xff3a22, 12); G.place(b, { x: 0, y: y * 220, z: 520 }); } })];
const lampCage = () => ['rltcage', shape((G) => { for (const y of [-1, 1]) { G.tube([[0, y * 220, 582], [0, y * 220, 564]], 2.5, IRON, { S: 5 }); G.lathe([[21, 554], [15, 563], [0, 570]], IRON, 8, [0, y * 220, 0]); G.lathe([[0, 516], [20, 516], [20, 521], [0, 521]], IRON, 8, [0, y * 220, 0]); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; G.tube([[Math.cos(a) * 18, y * 220 + Math.sin(a) * 18, 520], [Math.cos(a) * 18, y * 220 + Math.sin(a) * 18, 556]], 2, IRON, { S: 4 }); } } })];
const winch = () => ['rlwinch', shape((G) => { G.lathe([[0, -30], [30, -30], [30, -24], [17, -22], [17, 22], [30, 24], [30, 30], [0, 30]], (k) => (k > 1 && k < 5 ? 0xc8b48a : OAK[1]), 14); for (const s of [-1, 1]) { G.box(26, 0, s * 38, 30, 5, 4, IRON); G.lathe([[0, 0], [6, 0], [6, 28], [0, 28]], BRASS, 8, [50, 0, s > 0 ? 42 : -70]); } G.place(0, { pitch: 0, roll: 90 }); })];
// the hand: carved and painted, a red cuff with brass buttons, one finger out. It points along +x and turns on the post
const bigHand = () => ['rlhand2', shape((G) => {
  const W = 0xfff4dc, WD = 0xe4d2ae, K = 0x3a2a22;
  { const b = G.n; G.lathe([[0, -34], [58, -34], [62, -22], [54, 0], [50, 40], [66, 58], [72, 74], [66, 90], [54, 92], [48, 70], [0, 62]], (k) => (k > 7 ? 0x4a1a14 : k > 5 ? 0xd8a03c : k > 3 ? 0xf2e6cc : RED), 20); G.map(b, ([x, y, z]) => [x, y * 0.62, z]); G.place(b, { x: -132, y: 0, z: 0, pitch: -90, roll: 0 }); }   // the cuff
  for (const z of [-26, 0, 26]) for (const s of [-1, 1]) G.blob(-196, s * 33, z, 8, 5, 8, BRASS, { nu: 8, nv: 5 });
  G.blob(-34, 0, -2, 74, 36, 66, (nx, ny, nz) => (nz < -0.6 ? WD : W), { nu: 22, nv: 14, e: 2.6 });   // the back of the hand
  G.tube([[-10, 0, 40], [60, 0, 46], [140, 0, 44], [214, 0, 40]], (t) => 25 - 5 * t + 2.5 * Math.exp(-(((t - 0.5) / 0.08) ** 2)), W, { S: 14, caps: 'round' }); G.blob(216, 0, 40, 21, 20, 20, W, { nu: 12, nv: 8 });   // the finger
  for (let i = 0; i < 3; i++) { const z = 8 - i * 34, r = 21 - i * 1.6; for (const s of [1]) G.tube([[6, 0, z], [46 - i * 5, 0, z + 2], [62 - i * 6, 22 * s, z], [42 - i * 5, 38 * s, z - 1], [10, 36 * s, z]], r, i % 2 ? WD : W, { S: 12, caps: 'round' }); G.blob(8, 35, z, r, r, r, i % 2 ? WD : W, { nu: 10, nv: 7 }); G.blob(60 - i * 6, 14, z, r * 1.02, r * 1.02, r, i % 2 ? WD : W, { nu: 10, nv: 7 }); }   // three folded
  G.tube([[-66, 10, 52], [-30, 20, 82], [18, 24, 88], [52, 26, 80]], (t) => 23 - 5 * t, W, { S: 12, caps: 'round' }); G.blob(54, 26, 80, 18, 18, 18, W, { nu: 10, nv: 7 });   // the thumb along the top
  for (const z of [-8, -42]) G.tube([[44, -35, z + 17], [8, -37, z + 17], [-24, -36, z + 17]], 2, K, { S: 4 });
  { const b = G.n; G.lathe([[0, -96], [24, -96], [26, -84], [15, -80], [15, -62], [0, -62]], BRASS, 14); G.place(b, { x: -34, y: 0, z: 0 }); }   // the pin it turns on
})];
class Crossroads extends LevelRule {
  build() {
    this.credit = true; this.wait = 6; this.ph = Math.floor(Math.random() * 4); this.off = []; this.trail = []; this.spin = 0;
    this.sign = this.target({ x: XR[0], y: XR[1], z0: 480, r: 175, h: 190, hp: 1, sign: true, col: [1, 0.9, 0.6] }); this.sign.G = this.group(...XR, 0); this.hand = this.put(bigHand(), 34, 0, 580, 0, 1, { parent: this.sign.G }); this.yaw = this.aim = ROADS[this.ph].a; this.vy = 0;
    ROADS.forEach((Rd, k) => { const [x, y] = Rd.g, T = this.target({ x, y, z0: HANG - 90, r: 255, h: 150, hp: 1, gate: true, k, col: [1, 0.8, 0.45] }), G = T.G = this.group(x, y, 0, Rd.a);
      this.put(tollFrame(), 0, 0, 0, 0, 1, { parent: G }); this.put(lampCage(), -300, 0, 0, 0, 1, { parent: G }); T.S = new THREE.Group(); G.add(T.S); this.put(tollSlab(), 0, 0, 0, 0, 1, { parent: T.S });
      T.on = this.put(lamp(1), -300, 0, 0, 0, 1, { parent: G, glow: 1.5 }); T.no = this.put(lamp(0), -300, 0, 0, 0, 1, { parent: G, glow: 1.1 }); T.W = this.put(winch(), -268, 246, 150, 0, 1, { parent: G });
      T.ch = []; for (const u of [-1, 1]) for (const v of [-1, 1]) T.ch.push(this.put(chain(), u * 232, v * 246, 0, 0, 1, { parent: G })); T.no.visible = false; T.wind = 1; this.hangAt(T, HANG);
      const c = Math.cos(Rd.a * D2R), s = Math.sin(Rd.a * D2R); for (const u of [-268, 268]) for (const v of [-306, 306]) this.off.push(this.block(x + c * u - s * v, y + s * u + c * v, 54, 54, 640)); });
  }
  gates() { return this.T.filter((T) => T.gate); }
  // a place on a road beyond its gate, where they come in
  on1(k, r0 = 560, r1 = 980) { const Rd = ROADS[k & 3], c = Math.cos(Rd.a * D2R), s = Math.sin(Rd.a * D2R), u = rnd(r0, r1), v = rnd(-150, 150), x = Rd.g[0] + c * u - s * v, y = Rd.g[1] + s * u + c * v, at = this.clear(x, y, 300); return at ? this.w(at[0], at[1], 0) : null; }
  spawnAt(fly) { if (fly) return null; const p = this.on1(this.cx ? Math.floor(Math.random() * 4) : this.ph); return p && !this.near(p, 620) ? p.add(V3(0, 90, 0)) : null; }
  // ---- the set piece: they come down every road at once, the hand spinning, and the gates are wound up fast
  cxStart() { this.sign.shut = true; this.spin = 1; this.g.audio.play('S_Bell', 0.8, 1.2); this.loud('S_Door', this.sign.pos, 1.4, 0.6); }
  cxDur() { return 28; }
  cxTick() { if (this.every('in', 1.9)) { const k = (this.ck = ((this.ck === undefined ? 3 : this.ck) + 1) % 4), p = this.on1(k); if (p) this.flood(this.auto(17), p, { rate: 22, emerge: 0.5, where: () => this.on1(k) || p, each: (E) => { E.frenzyT = 5; } }); } }
  cxStop() { this.spin = 0; this.sign.shut = false; this.yaw = ((this.yaw % 360) + 360) % 360; this.aim = this.near4(ROADS[this.ph].a); if (this.host) this.go((this.ph + 1 + Math.floor(Math.random() * 3)) % 4); }
  near4(a) { let d = ((a - this.yaw) % 360 + 540) % 360 - 180; return this.yaw + d; }
  run(dt) {
    if (this.sign.shut && !this.cx && this.t - this.sign.at > 0.7) this.sign.shut = false;
    for (const T of this.gates()) if (T.st === 1 && T.wind >= 1) this.set(T, 0);
    if (!this.cx && (this.wait -= dt) <= 0) { this.wait = this.D.nightmare ? 8 : 13; this.cue('col', this.ph); }   // a whole column of them now and then, close together
  }
  cued(kind, a) { if (kind !== 'col') return; const k = a & 3, p = this.on1(k); if (!p) return; this.loud('S_Snarl', p, 1.2, 0.6); this.loud('S_Bell', this.gates()[k].pos, 0.9, 0.9); if (this.host) this.burst(this.auto(18), p, { rate: 26, emerge: 0.5, where: () => this.on1(k, 560, 900) || p }); }
  struck(T, dir, at) { if (T.sign) { this.g.fx.sparks(at, dir.clone().negate(), T.col, 5); this.chips(at, 3, [[1, 0.95, 0.82], [0.7, 0.24, 0.16]], 260, 14); } else this.chips(at, 4, [[0.48, 0.33, 0.2], [0.6, 0.45, 0.28]], 300, 18); T.jolt = 1; }
  broke(T) { if (T.sign) { T.hp = T.hp0; T.shut = true; T.at = this.t; this.go((this.ph + 1) % 4); } else this.set(T, 1); }
  phase(ph) { const Rd = ROADS[ph & 3]; this.aim = this.near4(Rd.a); const p = this.sign.pos; this.loud('S_Door', p, 1.2, 1.5); this.loud('S_Rack', p, 0.8, 0.8); this.trail = Array.from({ length: 9 }, (_, i) => [0.12 + i * 0.07, 260 + i * 200]); this.g.audio.play('S_SlotTick', 0.6, 0.8); if (this.wait < 3.5) this.wait = 3.5; }
  changed(T, old, a, live) { if (!T.gate) return; T.on.visible = T.st === 0; T.no.visible = T.st !== 0; if (T.st === 1) { T.wind = live ? 0 : 0.5; T.fallT = live ? 0 : 9; T.done = !live; if (live) { this.loud('S_Rack', T.pos, 1.3, 0.6); this.loud('S_SwingBig', T.pos, 1, 0.6); } } else if (live) { T.wind = 1; this.loud('S_Fit', T.pos, 1.3, 0.7); this.loud('S_Bell', T.pos, 0.7, 1.7); this.g.fx.flash(T.pos, [1, 0.8, 0.35], 260, 0.2, false); } }
  // it lands: whatever is under it, on every screen the bang, the host the hurt
  land(T) {
    const g = this.g, Rd = ROADS[T.k], c = Math.cos(Rd.a * D2R), s = Math.sin(Rd.a * D2R), [x, y] = Rd.g, under = (p, m) => { const [px, py] = this.loc(p), dx = px - x, dy = py - y; return Math.abs(dx * c + dy * s) < GL + m && Math.abs(-dx * s + dy * c) < GW + m; }, at = this.w(x, y, 20);
    if (this.host) for (const E of g.enemies) if (!E.dead && E.ai !== 'Flyer' && under(E.pos, (E.radius || 30) * 0.8)) this.smash(E, 1.2, V3(0, -1, 0));
    if (this.host) this.each(at, 620, (E) => { if (!E.isBoss && !under(E.pos, 30)) E.applyKnock(E.pos.clone().sub(at).setY(0).normalize().multiplyScalar(480).add(V3(0, 420, 0))); });
    if (under(g.player.pos, 10) && g.player.pos.y < at.y + 330) this.bite(g.player.pos.clone(), 60, this.dmg(1.7), 'Toll gate', 420);
    for (let i = 0; i < 16; i++) { const u = (i % 8) / 7 * 2 - 1, v = i < 8 ? -1 : 1, q = i % 2 ? [u * GL, v * GW] : [v * GL, u * GW]; g.fx.dust(this.w(x + c * q[0] - s * q[1], y + s * q[0] + c * q[1], 14), [0.62, 0.5, 0.36], 150); }
    g.fx.ring(at.clone().setY(at.y + 6), 640, [1, 0.85, 0.55], 0.45); this.chips(at.clone().setY(at.y + 60), 12, [[0.48, 0.33, 0.2], [0.62, 0.24, 0.16], [0.95, 0.9, 0.8]], 620, 24); g.fx.decal && g.fx.decal('FX_Crack', at.clone().setY(at.y - 14), V3(0, 1, 0), 420, [0.3, 0.22, 0.14, 0.9], 8); this.loud('S_Slam', at, 1.4, 0.7); this.loud('S_Explosion', at, 0.6, 0.6); g.shakeAt(at, 900);
  }
  hangAt(T, z, tilt = 0) { T.S.position.y = z; T.S.rotation.set(tilt, 0, tilt * 0.6); T.pos.y = this.w(0, 0, 0).y + z; const top = 566, L = Math.max(10, top - z - 30); for (const m of T.ch) { m.position.y = z + 30; m.scale.set(1, L / 100, 1); } }
  frame(dt) {
    const g = this.g;
    // the hand: it swings past the mark and settles
    if (this.spin && this.cx) { this.yaw -= dt * 420 * Math.min(1, this.cx.t); this.vy = -420; } else { const d = this.aim - this.yaw; this.vy += (d * 95 - this.vy * 9) * Math.min(dt, 0.03); this.yaw += this.vy * Math.min(dt, 0.03); }
    this.sign.G.rotation.set(0, -this.yaw * D2R, 0); this.hand.position.y = 580 + Math.sin(this.t * 2.1) * 3; this.hand.rotation.z = Math.sin(this.t * 1.7) * 0.02 + (this.sign.jolt || 0) * 0.12;
    for (const q of this.trail) if ((q[0] -= dt) <= 0) { const Rd = ROADS[this.ph], c = Math.cos(Rd.a * D2R), s = Math.sin(Rd.a * D2R), p = this.w(XR[0] + c * q[1], XR[1] + s * q[1], 12); g.fx.ground ? g.fx.ground(p, 'FX_Ring', 150, 190, [1, 0.85, 0.4, 0.9], 0.6, { glow: 1.6 }) : 0; g.fx.glowAt(p.clone().setY(p.y + 40), [1, 0.8, 0.35], 220, 0.35); } this.trail = this.trail.filter((q) => q[0] > 0);
    const W = this.cx ? 3.6 : this.D.nightmare ? 9 : 13;
    for (const T of this.gates()) {
      if (T.st === 0) { this.hangAt(T, HANG + Math.sin(this.t * 1.3 + T.k) * 2 - (T.jolt || 0) * 8, Math.sin(this.t * 0.9 + T.k * 2) * 0.008); T.on.material.uniforms.uGlow.value = this.ph === T.k || this.cx ? 1.7 + 0.5 * Math.sin(this.t * 5) : 0.7; continue; }
      T.fallT += dt; const f = T.fallT;
      if (f < 0.09) { this.hangAt(T, HANG - f * 60, 0.05); continue; }
      if (f < 0.36) { const u = (f - 0.09) / 0.27; this.hangAt(T, HANG - 6 - (HANG - DOWN - 6) * u * u, 0.05 * (1 - u)); continue; }
      if (!T.done) { T.done = true; this.land(T); }
      if (f < 1.15) { this.hangAt(T, DOWN + 16 * Math.max(0, Math.sin((f - 0.36) * 16)) * Math.exp(-(f - 0.36) * 7)); continue; }
      // up out of the way of heads at once, then the long wind
      T.wind = Math.min(1, T.wind + dt / W); const k0 = ease(Math.min(1, (f - 1.15) / 0.9)), z = DOWN + 210 * k0 + (HANG - DOWN - 210) * T.wind; this.hangAt(T, z, 0); T.W.rotation.x += dt * (k0 < 1 ? 14 : 5); if ((T.tk = (T.tk || 0) - dt) <= 0) { T.tk = k0 < 1 ? 0.12 : 0.55; this.loud('S_SlotTick', T.pos, 0.5, 0.7); }
      T.no.material.uniforms.uGlow.value = 0.9 + 0.5 * Math.sin(this.t * 9);
    }
  }
  hud() { if (this.cx) return null; const T = this.gates()[this.ph]; return { text: 'They come by', prog: ROADS[this.ph].name, frac: T.st === 0 ? 1 : T.wind, how: T.st === 0 ? 'Toll gate ready' : 'Toll gate winding up' }; }
}

addRules({
  // goal: [how many, what to do, more with a party]; piece: [its name, what to do, what the panel counts: nothing (seconds), '%' or 'n']
  bramble: { rule: Nests, name: 'Blight nests', line: 'Shoot a nest and a crowd pours out of it.', goal: [3, 'Burst the nests'], piece: ['The mother nest', 'Shoot it until it bursts.', '%'] },
  orchard: { rule: Barrels, name: 'Cider barrels', line: 'Shoot the cider barrels. They set each other off.', goal: [25, 'Blow them up with cider barrels', 1], piece: ['Raining barrels', 'Shoot them, in the air or on the ground.'] },
  mill: { rule: Rafts, name: 'The great raft', line: 'A big raft brings a crowd down the brook. Shoot it to pieces before it lands.', goal: [2, 'Sink the rafts before they land'], piece: ['The whole fleet', 'Three rafts at once. Sink them.', 'n'] },
  inn: { rule: Crossroads, name: 'The signpost', line: 'They come down the road the hand points to. Shoot it to turn it, and drop the toll gates on them.', goal: [50, 'Crush them under the toll gates', 1], piece: ['Every road at once', 'They come down all four. The gates wind up fast.'] },
});
void THREE; void dark; void mix;
