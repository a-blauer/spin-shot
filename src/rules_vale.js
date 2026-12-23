// (NOTES 377) The Vale's rules. Bramble Farm: nests. Cider Orchard: barrels. Millbrook: the great raft. The Crossroads Inn: coaches.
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

// ================================================================== The Crossroads Inn: runaway coaches
const ROADS = [{ pts: [[0, -5700], [60, -4200], [-20, -2400], [0, -300]], stops: [1700, 2500, 3300, 4100, 4900] }, { pts: [[0, 5700], [0, 4300], [-40, 3200], [30, 1200], [0, -300]], stops: [2100, 2900, 3700, 4500, 5300] }, { pts: [[-5300, -320], [-3800, -340], [-2000, -250], [0, -300]], stops: [1500, 2300, 3100, 3900, 4700] }, { pts: [[5300, -290], [3600, -240], [1800, -360], [0, -300]], stops: [1500, 2300, 3100, 3900, 4700] }].map((R) => ({ ...curve(R.pts), stops: R.stops }));
const COACH_V = 1650, SKID = 700;
const goldCoach = () => ['rlgoldcoach', () => { const [, f] = stagecoach(0, 1), o = f(), c = o.col.slice(); for (let i = 0; i < c.length; i += 3) { const l = Math.min(1, 0.3 * c[i] + 0.59 * c[i + 1] + 0.11 * c[i + 2]), k = 0.5 + 0.95 * l; c[i] = Math.min(1, 1.02 * k); c[i + 1] = Math.min(1, 0.68 * k + 0.1 * l * l); c[i + 2] = Math.min(1, 0.14 * k + 0.3 * l * l); } return { ...o, col: c }; }];   // the same coach, gilded all over
// where along a way something should stop: the place nearest to being d from a player, so it comes to the fight
const towards = (Ru, path, stops, d) => { const Ps = Ru.players(); if (!Ps.length) return 0; let best = 0, bs = 1e9; stops.forEach((s, i) => { const p = Ru.w(...path.at(s).slice(0, 2)), sc = Math.abs(Math.min(...Ps.map((q) => Math.hypot(q.x - p.x, q.z - p.z))) - d) + Math.random() * 500; if (sc < bs) { bs = sc; best = i; } }); return best; };
class Coaches extends LevelRule {
  build() { this.L = []; this.wait = 5; this.k = Math.floor(Math.random() * 4); this.off = []; for (let i = 0; i < 4; i++) this.target({ x: 0, y: 0, r: 175, h: 300, hp: 5, bulk: true, st: 2, col: [1, 0.8, 0.45] }); this.gold = this.target({ x: 0, y: 0, r: 200, h: 340, hp: 34, bulk: true, st: 2, col: [1, 0.85, 0.3] }); }   // (NOTES 413) a coach on the road can be blown up
  // ---- the set piece: the gold coach. It races in down one road and out by another, over and over, spilling creatures
  // at the crossing, until it is stopped
  cxArg() { const o = [0, 1, 2, 3].sort(() => Math.random() - 0.5); return o.concat(o.map((q) => (q + 1 + Math.floor(Math.random() * 3)) % 4)); }
  cxStart(a) { this.route = a; const G = this.gG || (this.gG = this.group(0, 0)); if (!this.gm) this.gm = this.put(goldCoach(), 0, 0, 0, 0, 1.75, { parent: G, glow: 0.12 }); G.visible = true; G.rotation.set(0, 0, 0); this.gm.rotation.set(0, 0, 0); this.gm.position.y = 0; const T = this.gold; T.st = 0; T.hp = T.hp0; T.sent = this.t; this.leg = -1; this.gHit = new Set(); this.g.audio.play('S_Bell', 0.6, 1.6); }
  cxRun() { const T = this.gold, t = this.cx.t; this.cxp = [Math.max(0, T.hp), T.hp0]; if (this.every('in', 3)) this.rush(9, 5); if (T.st === 1) return this.t - T.at > 1.5 ? 'won' : ''; return t > 34 ? 'over' : ''; }
  // where it is t seconds in: every road is run in to the crossing, then out again by the next
  goldAt(t) { const V0 = 1500, L = this.route; let k = 0; for (let n = 0; n < 40; n++) { const Rd = ROADS[L[k % 8] & 3], leg = Rd.len / V0; if (t < leg) { const q = Rd.at(Math.min(Rd.len, t * V0)); return [q[0], q[1], q[2], n]; } t -= leg; k++; const R2 = ROADS[L[k % 8] & 3], l2 = R2.len / V0; if (t < l2) { const q = R2.at(Math.max(0, R2.len - t * V0)); return [q[0], q[1], q[2] + 180, n + 0.5]; } const e = R2.at(0); t -= l2; if (t < 0.6) return [e[0], e[1], e[2] + 180, n + 0.7]; t -= 0.6; } return [0, 0, 0, 0]; }
  cxFrame(dt) { const T = this.gold, g = this.g; if (T.st === 1 || !this.route) return; const [x, y, yaw, leg] = this.goldAt(this.cx.t), c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R), G = this.gG; G.position.copy(this.w(x, y, 0)); G.rotation.set(0, -yaw * D2R, 0); this.gm.rotation.set(Math.sin(this.t * 17) * 0.04, 0, Math.sin(this.t * 23) * 0.03); this.gm.position.y = Math.abs(Math.sin(this.t * 15)) * 10; T.x = x; T.y = y; T.pos = this.w(x, y, 170);
    if (leg !== this.leg) { if (this.host && leg % 1 === 0.5) { const p = this.w(x, y, 200); this.flood(this.auto(16), p, { r0: 160, r1: 560, rate: 34, fling: 560 }); } this.leg = leg; this.gHit.clear(); this.gBit = false; this.loud('S_Bell', T.pos, 1.2, 1.5); }
    if (Math.random() < dt * 40) g.fx.dust(this.w(x - c * 170 + rnd(-90, 90), y - s * 170 + rnd(-90, 90), 6), [0.6, 0.5, 0.34], 90); if (Math.random() < dt * 10) g.fx.coins(this.w(x - c * 160, y - s * 160, 140), 2);
    const at = this.w(x + c * 130, y + s * 130, 0); if (this.host) this.each(at, 200, (E) => { if (this.gHit.has(E)) return; this.gHit.add(E); this.smash(E, 1, V3(c, 0.2, s)); if (!E.dead && !E.isBoss) E.applyKnock(V3(c * 800, 600, s * 800)); });
    if (!this.gBit && this.bite(at, 200, this.dmg(1.4), 'The gold coach', 900)) this.gBit = true; }
  cxStop() { const T = this.gold; if (T.st === 0) { T.st = 2; if (this.gG) this.gG.visible = false; } }
  broke(T) { this.set(T, 1); if (T === this.gold) { this.each(T.pos, 900, (E, d) => this.smash(E, d < 650 ? 1 : 0.6, E.pos.clone().sub(T.pos).setY(0.2).normalize())); return; } const C = this.L.find((q) => q.T === T); if (C) { this.score(1); this.each(T.pos, 460, (E) => { this.smash(E, 1, E.pos.clone().sub(T.pos).setY(0.2).normalize()); }); } }
  changed(T, old, a, live) { if (T.st !== 1) return; const g = this.g, p = T.pos.clone().setY(90);
    if (T === this.gold) { if (!live) return; for (let i = 0; i < 4; i++) g.fx.explosion(p.clone().add(V3(rnd(-160, 160), rnd(0, 220), rnd(-160, 160))), 420, [1, 0.8, 0.3]); this.chips(p, 26, [[0.95, 0.74, 0.22], [1, 0.88, 0.45], [0.5, 0.32, 0.16]], 820, 34); g.fx.coins(p, 24); g.fx.ring(p.clone().setY(8), 1000, [1, 0.8, 0.35], 0.7); this.loud('S_Explosion', p, 1.5, 0.6); g.shakeAt(p, 1000); this.gG.rotation.x = 1.3; this.gG.position.y = 120; T.at = this.t; return; }
    const C = this.L.find((q) => q.T === T); if (C && C.st < 2) { C.blown = true; C.stop = Math.max(C.s + 1, Math.min(C.stop, C.s + 260)); C.st = 1; C.tip = Math.max(C.tip || 0, 0.3); g.fx.explosion(p, 420, [1, 0.62, 0.25]); this.chips(p, 10, [[0.25, 0.4, 0.28], [0.45, 0.3, 0.18]], 640, 28); this.loud('S_Explosion', p, 1.1, 0.9); } }
  run(dt) { for (const T of this.T) if (T !== this.gold && T.st === 1 && this.t - T.at > 6) T.st = 2; if (this.cx) return; if ((this.wait -= dt) <= 0) { this.wait = this.D.nightmare ? 7 : 12; this.k = (this.k + 1 + Math.floor(Math.random() * 3)) % 4; this.cue('coach', [this.k, towards(this, ROADS[this.k], ROADS[this.k].stops, 900)]); } }
  cued(kind, a) { if (kind !== 'coach') return; const Rd = ROADS[a[0] & 3], G = this.group(0, 0), m = this.put(stagecoach(0, a[0]), 0, 0, 0, 0, 1.45, { parent: G }); this.L.push({ Rd, stop: Rd.stops[a[1] % Rd.stops.length], s: 0, G, m, t: 0, st: 0, side: a[1] % 2 ? 1 : -1, hit: new Set(), T: this.T.find((q) => q !== this.gold && q.st === 2 && !this.L.some((r) => r.T === q)) || null }); { const T = this.L[this.L.length - 1].T; if (T) { T.st = 0; T.hp = T.hp0; T.sent = this.t; } } this.loud('S_Bell', this.w(...Rd.at(0).slice(0, 2), 200), 1.4, 1.3); this.g.audio.play('S_Bell', 0.35, 1.3); }
  frame(dt) {
    const g = this.g; if (this.gold.st === 1 && this.t - this.gold.at > 6) { this.gold.st = 2; this.gG.visible = false; }
    for (const C of this.L) { C.t += dt; const [x, y, yaw] = C.Rd.at(C.s), c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R);
      if (C.st < 2) {
        const left = C.stop - C.s, v = C.st === 0 ? COACH_V : COACH_V * Math.sqrt(Math.max(0.01, left / SKID)); C.s = Math.min(C.stop, C.s + v * dt);
        if (C.st === 0 && left < SKID) { C.st = 1; C.tip = 0; this.loud('S_Screech', C.G.position, 1, 0.8); }
        if (C.st === 1) C.tip = Math.min(1, C.tip + dt * 2.6); const tip = ease(C.tip || 0);
        if (C.T && C.T.st === 0) C.T.pos.copy(this.w(x, y, 150)); C.G.position.copy(this.w(x, y, 0)); C.G.rotation.set(0, -yaw * D2R + tip * 0.7 * C.side, 0); C.m.rotation.set(tip * 1.45 * C.side + (C.st ? 0 : Math.sin(C.t * 17) * 0.035), 0, C.st ? 0 : Math.sin(C.t * 23) * 0.025); C.m.position.y = tip * 105 + (C.st ? 0 : Math.abs(Math.sin(C.t * 15)) * 9);
        if (Math.random() < dt * 40) g.fx.dust(this.w(x - c * 150 + rnd(-90, 90), y - s * 150 + rnd(-90, 90), 6), [0.55, 0.46, 0.34], C.st ? 130 : 70);
        const at = this.w(x + c * 120, y + s * 120, 0);
        if (this.host) this.each(at, 190, (E) => { if (C.hit.has(E)) return; C.hit.add(E); this.smash(E, 1, V3(c, 0.2, s)); if (!E.dead && !E.isBoss) E.applyKnock(V3(c * 900 + rnd(-300, 300), 600, s * 900 + rnd(-300, 300))); });
        if (!C.bit && this.bite(at, 200, this.dmg(1.5), 'Runaway coach', 900)) C.bit = true;
        if (C.s >= C.stop - 6) { C.st = 2; C.t = 0; if (C.T && C.T.st === 0) C.T.st = 2; const p = this.w(x, y, 80); g.fx.explosion(p, 330, [0.9, 0.7, 0.4], true); g.fx.ring(p.clone().setY(8), 560, [1, 0.75, 0.4], 0.5); this.chips(p, 16, [[0.25, 0.4, 0.28], [0.45, 0.3, 0.18], [0.8, 0.65, 0.3]], 640, 28); this.loud('S_Explosion', p, 1, 0.8); this.loud('S_Snarl', p, 1, 0.7); g.shakeAt(p, 600);
          C.unblock = this.block(x, y, 150, 150, 200); this.off.push(C.unblock);
          if (this.host && !C.blown) this.burst(this.auto(20), p.clone().setY(90), { r0: 200, r1: 480, rate: 26, fling: 480 }); }
      } else if (C.t > 9) { if (C.unblock) { C.unblock(); C.unblock = null; } C.G.position.y = -(C.t - 9) * 90; if (C.t > 13) { this.root.remove(C.G); C.done = true; } } }
    this.L = this.L.filter((C) => !C.done);
  }
  sync(a) { super.sync(a); }
}

addRules({
  // goal: [how many, what to do, more with a party]; piece: [its name, what to do, what the panel counts: nothing (seconds), '%' or 'n']
  bramble: { rule: Nests, name: 'Blight nests', line: 'Shoot a nest and a crowd pours out of it.', goal: [3, 'Burst the nests'], piece: ['The mother nest', 'Shoot it until it bursts.', '%'] },
  orchard: { rule: Barrels, name: 'Cider barrels', line: 'Shoot the cider barrels. They set each other off.', goal: [25, 'Blow them up with cider barrels', 1], piece: ['Raining barrels', 'Shoot them, in the air or on the ground.'] },
  mill: { rule: Rafts, name: 'The great raft', line: 'A big raft brings a crowd down the brook. Shoot it to pieces before it lands.', goal: [2, 'Sink the rafts before they land'], piece: ['The whole fleet', 'Three rafts at once. Sink them.', 'n'] },
  inn: { rule: Coaches, name: 'Runaway coaches', line: 'Coaches crash in on every road, full of them.', goal: [4, 'Blow up coaches on the road'], piece: ['The gold coach', 'It races through again and again. Stop it.', '%'] },
});
void THREE; void dark; void mix;
