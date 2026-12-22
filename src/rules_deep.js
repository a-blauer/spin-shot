// (NOTES 377) The rules Under the Hill and in The Rot. Copperdeep Mine: gas and new tunnels. Glimmer Caves: crystals that
// split a shot. The Old Hold: halls packed behind gates. The Catacombs: the dead get up again. Sporefall Wood: they burst
// into smaller ones. The Withered Abbey: the closing fire. The Weeping Garden: stone mourners that wake.
import * as THREE from 'three';
import { LevelRule, addRules, V3, TAU, D2R, ease } from './rules.js';
import { shapeB as shape, shapeF, wob } from './propkit.js';
import { mourner } from './dest_props_garden.js';
import { G as UNI } from './render.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// ================================================================== Copperdeep Mine: gas and tunnels
const TUN = [[-4550, 2150, 0], [-4550, -2300, 0], [4550, 2300, 180], [4500, -3650, 180], [-900, 4900, -90], [2700, 4700, -90], [-2300, -5000, 90], [2500, -5000, 90]];
const POCK = [[-1700, -2900], [1700, -2300], [-1900, 200], [1500, 200], [-1100, 2600], [2100, 3300], [3300, -200]], GR = 520;
const heap = (open) => ['rltun|' + open, shapeF((G) => {   // rubble against the rock face, +X into the cavern; open: blown out round a dark mouth
  const rock = [0x5a5048, 0x6a5e52, 0x4e463e, 0x766858];
  for (let i = 0; i < 26; i++) { const a = -1.45 + (i / 25) * 2.9, r = 150 + (i % 4) * 14, z = Math.abs(Math.cos(a)), s = 44 + (i * 17) % 34; G.blob((i % 3) * 14 - 20, Math.sin(a) * r * 1.15, z * r * 1.45, s, s * 0.9, s * 0.85, rock[i % 4], { nu: 6, nv: 4 }); }
  for (let i = 0; i < 12; i++) { const y = (i / 11 - 0.5) * 420, s = 30 + (i * 13) % 26; G.blob(60 + (i * 29) % 70, y, 6, s, s, s * 0.7, rock[(i + 1) % 4], { nu: 6, nv: 4 }); }
  if (!open) for (let i = 0; i < 20; i++) { const y = ((i % 5) - 2) * 62 + ((i / 5) | 0) % 2 * 26, z = 26 + ((i / 5) | 0) * 56, s = 46 + (i * 11) % 18; G.blob(24 - z * 0.12, y, z, s, s, s * 0.8, rock[(i * 3) % 4], { nu: 6, nv: 4 }); }
  else { G.lathe([[0, 0], [168, 0]], 0x060504, 18); G.map(G.n - 0, (p) => p); for (const s of [-1, 1]) { const b = G.n; G.box(0, 0, 125, 13, 13, 130, 0x6a4a30); G.place(b, { x: 34, y: s * 140, roll: s * 5 }); } G.box(34, 0, 250, 14, 168, 13, 0x7a5636); }
})];
const maw = () => ['rlmaw', shape((G) => { G.surf((u, v) => { const a = u * Math.PI, r = 172 * v; return [6, Math.cos(a) * r, Math.sin(a) * r * 1.35]; }, 0, 1, 18, 0, 1, 2, 0x050403); })];
const seams = () => ['rlseam', shape((G) => { for (let i = 0; i < 7; i++) { const y = (i - 3) * 52; G.tube([[66 - i % 2 * 6, y, 20], [58, y + 18, 84], [46, y - 14, 150], [30, y + 10, 214]], (t) => 7 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.04, t))), 0xffa040, { S: 5 }); } })];
class Gas extends LevelRule {
  build() {
    this.tun = TUN.map(([x, y, yaw], i) => { const G = this.group(x, y, 0, yaw), kid = (p, glow = 0) => this.put(p, 0, 0, 0, 0, 1.25, { parent: G, glow }); return { i, x, y, yaw, G, shut: kid(heap(0)), open: kid(heap(1)), maw: kid(maw()), lit: kid(seams(), 0.8), st: 0, t: -99 }; });
    for (const T of this.tun) this.show(T);
    POCK.forEach(([x, y], i) => { const T = this.target({ x, y, z0: 10, r: 170, h: 210, hp: 1, col: [0.8, 1, 0.3] }); T.r0 = 380 + (i % 3) * 140; T.sp = (i % 2 ? 1 : -1) * (0.16 + 0.03 * (i % 3)); T.k = 1; });
    this.clock = 0;
  }
  show(T) { T.shut.visible = T.lit.visible = !T.st; T.open.visible = T.maw.visible = !!T.st; }
  struck() {}
  broke(T) { this.set(T, 1, [Math.round(T.pos.x), Math.round(T.pos.z)]); const at = T.pos.clone().setY(60);
    this.each(at, GR, (E, d) => { this.smash(E, d < GR * 0.7 ? 1 : 0.6, E.pos.clone().sub(at).setY(0).normalize()); if (!E.dead && !E.isBoss) E.applyKnock(E.pos.clone().sub(at).setY(0).normalize().multiplyScalar(700).add(V3(0, 460, 0))); });
    const near = this.tun.slice().sort((a, b) => (a.st - b.st) * 2500 + Math.hypot(this.w(a.x, a.y).x - at.x, this.w(a.x, a.y).z - at.z) - Math.hypot(this.w(b.x, b.y).x - at.x, this.w(b.x, b.y).z - at.z))[0]; this.cue('dig', near.i);
    const c = Math.cos(near.yaw * D2R), s = Math.sin(near.yaw * D2R); this.burst(this.size(24), this.w(near.x + c * 200, near.y + s * 200, 40), { delay: 0.7, rate: 14, where: () => { const k = rnd(-120, 120); return this.w(near.x + c * 170 - s * k, near.y + s * 170 + c * k, 10); }, emerge: 0.01, each: (E) => { E.launch(V3(c * rnd(500, 800), rnd(120, 260), s * rnd(500, 800))); E.frenzyT = 5; } });
    for (const o of this.T) if (o !== T && o.st === 0 && !o.lit && o.pos.distanceTo(T.pos) < 900) { o.lit = true; o.fuse = 0.35; } }
  cued(kind, i) { const T = this.tun[i | 0]; if (kind !== 'dig' || !T) return; T.st = 1; T.t = this.t; this.show(T); const c = Math.cos(T.yaw * D2R), s = Math.sin(T.yaw * D2R), p = this.w(T.x + c * 120, T.y + s * 120, 130); this.g.fx.explosion(p, 420, [1, 0.6, 0.25]); this.chips(p, 18, [[0.36, 0.31, 0.28], [0.46, 0.4, 0.34], [0.3, 0.27, 0.24]], 640, 34); this.g.fx.dust(p.clone().setY(10), [0.45, 0.4, 0.34], 260); this.loud('S_Explosion', p, 1.4, 0.55); this.g.shakeAt(p, 900); }
  spawnAt(fly) { if (fly || Math.random() < 0.45) return null; const L = this.tun.filter((T) => T.st); if (!L.length) return null; const T = L[Math.floor(Math.random() * L.length)], c = Math.cos(T.yaw * D2R), s = Math.sin(T.yaw * D2R), k = rnd(-110, 110), p = this.w(T.x + c * 180 - s * k, T.y + s * 180 + c * k, 100); return this.near(p, 900) ? null : p; }
  run(dt) { for (const T of this.T) { if (T.lit && T.st === 0 && (T.fuse -= dt) <= 0) { T.lit = false; this.broke(T); } if (T.st === 1 && this.t - T.at > 13) { T.lit = false; this.set(T, 0); } } }
  changed(T, old, a, live) { if (T.st === 1 && live) { const p = Array.isArray(a) ? V3(a[0], 70, a[1]) : T.pos.clone(); this.g.fx.explosion(p, GR, [0.85, 1, 0.35]); this.g.fx.ring(p.clone().setY(8), 640, [0.8, 1, 0.4], 0.5); this.loud('S_Explosion', p, 1.2, 0.8); this.g.shakeAt(p, GR); this.bite(p.clone().setY(0), GR * 0.7, this.dmg(1.1), 'Mine gas', 620); } if (T.st === 0) T.k = 0; }
  extra() { return Math.round(this.clock * 10) / 10; } extraSync(c) { if (Math.abs((+c || 0) - this.clock) > 0.4) this.clock = +c || 0; }
  frame(dt) { this.clock += dt; const g = this.g, P = g.player.pos;
    for (const T of this.tun) { if (T.st && this.t - T.t > 26 && this.host !== undefined) { T.st = 0; this.show(T); if (this.t > 1) { const p = this.w(T.x, T.y, 80); g.fx.dust(p, [0.45, 0.4, 0.34], 240); this.loud('S_Stomp', p, 0.8, 0.5); } } if (!T.st) T.lit.material.uniforms.uGlow.value = 0.45 + 0.35 * Math.sin(this.t * 2.4 + T.i); }
    for (const T of this.T) { if (T.st) continue; T.k = Math.min(1, T.k + dt / 3); const a = T.i * 1.7 + this.clock * T.sp, x = T.x + Math.cos(a) * T.r0, y = T.y + Math.sin(a) * T.r0 * 0.8; T.pos.copy(this.w(x, y, 95)); const d = Math.hypot(T.pos.x - P.x, T.pos.z - P.z); if (d > 4200) continue;
      T.e = (T.e || 0) + dt * (d < 2200 ? 26 : 12) * T.k; while (T.e > 1) { T.e -= 1; const b = Math.random() * TAU, r = Math.sqrt(Math.random()) * 165; g.fx.add({ pos: V3(T.pos.x + Math.cos(b) * r, rnd(14, 120), T.pos.z + Math.sin(b) * r), vel: V3(rnd(-24, 24), rnd(6, 34), rnd(-24, 24)), life: rnd(1, 1.7), size0: rnd(50, 90), size1: rnd(110, 170), rot: Math.random() * 360, rotVel: rnd(-20, 20), c0: [0.72, 0.95, 0.25, 0.42], c1: [0.55, 0.8, 0.2, 0], fadeIn: 0.3, fadeOut: 0.6, tex: 'FX_Smoke' }); }
      if (Math.random() < dt * 4) g.fx.glowAt(T.pos, [0.3, 0.45, 0.1], 340, 0.4); } }
}

// ================================================================== Glimmer Caves: crystals
const CRY = [[-300, -3300], [900, -2350], [-900, -1400], [500, -900], [-600, 150], [900, 500], [-300, 1200], [700, 1700], [-700, 2500], [500, 2900], [-1300, 3700], [1500, 3700], [-3900, -2400], [4000, -2500], [-4100, 1700], [4000, 1700], [-2100, 1900], [2100, 1500]];
const prism = () => ['rlprism', shapeF((G) => { G.blob(0, 0, 0, 78, 70, 34, 0x4a4456, { nu: 9, nv: 5 });
  for (const [x, y, L, w, tilt, yaw, k] of [[0, 0, 290, 36, 3, 0, 0], [26, 8, 200, 25, 17, 20, 1], [-24, 14, 220, 26, 15, 150, 2], [4, -28, 170, 23, 21, 265, 1], [-16, -18, 130, 18, 30, 220, 2], [20, 26, 120, 17, 32, 70, 0]]) { const b = G.n, C = [[0xbfe8ff, 0xe8f8ff, 0x7ab8e8], [0xd8c0ff, 0xf2e6ff, 0x9a7ad8], [0xffc8ec, 0xffe8f6, 0xd880b8]][k]; G.lathe([[w * 0.8, -w], [w, 0], [w, L * 0.76], [0, L]], (j) => C[j === 2 ? 1 : j === 1 ? 0 : 2], 6); G.place(b, { x, y, z: 8, yaw, pitch: tilt }); } })];
class Prisms extends LevelRule {
  build() { for (const [x0, y0] of CRY) { const at = this.clear(x0, y0, 700); if (!at) continue; const T = this.target({ x: at[0], y: at[1], r: 64, h: 290, hp: 1e9, col: [0.8, 0.9, 1] }); T.m = this.put(prism(), T.x, T.y, 0, T.i * 61, 1, { glow: 0.35 }); this.solid(T.x, T.y, 46, 46, 260); T.ring = 0; } }
  capK() { return 1.35; } fillK() { return 1.4; }
  // everything it does, it does in the hands of whoever fired: the bolts are that player's own hits (told to the host like any other)
  took(T, n, dir, at, dmg) { const g = this.g, P = g.player; T.jolt = 1; if (!(dmg > 0) || P.dead) { if (n > 1 && P.W) dmg = P.W.dmg * 2; else { g.fx.sparks(at, dir.clone().negate(), T.col, 4); return; } }
    if (this.t - T.ring > 0.06) { T.ring = this.t; this.loud('S_Zap', T.pos, 0.35, 1.7); this.loud('S_Bell', T.pos, 0.25, 2.6); } const from = T.pos.clone().setY(T.pos.y + 40), L = [];
    for (const E of g.enemies) { if (E.dead || E.burrowed || E.emerge > 0.4) continue; const d = E.pos.distanceTo(from); if (d < 1700) L.push([d, E]); } L.sort((a, b) => a[0] - b[0]); let k = 0;
    P.procDepth = (P.procDepth || 0) + 1;
    try { for (const [, E] of L) { if (k >= 5) break; const to = E.pos.clone(), f0 = from.clone().addScaledVector(to.clone().sub(from).setY(0).normalize(), 90); if (!g.phys.lineOfSight(f0, to)) continue; k++; g.fx.tracer(from, to, [[0.7, 0.9, 1], [0.85, 0.7, 1], [1, 0.75, 0.92]][k % 3], 7, 0.12); g.fx.flash(to, [0.85, 0.9, 1], 40, 0.1, false); P.dealDamage(E, dmg * 0.75, to, to.clone().sub(from).normalize(), false, 0, true, 0, 0, 0, 0, [0.8, 0.92, 1]); } } finally { P.procDepth--; }
    g.fx.flash(from, [0.85, 0.92, 1], 120, 0.12, true); if (!k) g.fx.sparks(at, dir.clone().negate(), T.col, 6); }
  hurt() {}
  frame() { for (const T of this.T) { T.m.material.uniforms.uGlow.value = 0.32 + 0.12 * Math.sin(this.t * 1.6 + T.i) + (T.jolt || 0) * 0.9; T.m.scale.setScalar(1 + (T.jolt || 0) * 0.05); } }
}

// ================================================================== The Old Hold: gates
const GATES = [[-2200, -2150, 1], [-2200, 350, 1], [-2200, 2350, 1], [2200, -2150, -1], [2200, 350, -1], [2200, 2350, -1]], GW = 800, GH = 700;   // in the great hall's side walls; the last: which way the hall lies
const grate = () => ['rlgrate', shape((G) => { const I = [0x4a4e58, 0x3e424c, 0x565a64]; for (let y = -GW / 2 + 40; y <= GW / 2 - 40; y += 80) { G.box(0, y, GH / 2, 9, 9, GH / 2, I[0]); G.lathe([[13, 0], [0, -26]], I[2], 4, [0, y, 4]); } for (let z = 70; z < GH; z += 105) G.box(0, 0, z, 7, GW / 2, 9, I[1]); for (const s of [-1, 1]) G.box(0, s * (GW / 2 - 8), GH / 2, 16, 14, GH / 2, I[1]); G.box(0, 0, GH - 14, 18, GW / 2, 16, I[1]); for (let y = -GW / 2 + 40; y <= GW / 2 - 40; y += 80) for (let z = 70; z < GH; z += 105) G.blob(0, y, z, 13, 13, 13, I[2], { nu: 6, nv: 4 }); })];
const dent = () => ['rldent', shape((G) => { G.lathe([[0, 0], [44, 0]], 0xffc060, 16); G.lathe([[60, 0], [72, 0]], 0xffc060, 20, [0, 0, 0], [1, 1], true); G.place(0, { pitch: 90, z: 260, x: 14 }); })];
class Gates extends LevelRule {
  build() { this.off = []; this.eyes = []; for (const [x, y, s] of GATES) { const T = this.target({ x, y, r: 0, h: GH, hp: 7, col: [1, 0.8, 0.4] }); T.s = s; T.G = this.group(x, y, 0, s > 0 ? 0 : 180); this.put(grate(), 0, 0, 0, 0, 1, { parent: T.G }); T.lit = this.put(dent(), 0, 0, 0, 0, 1, { parent: T.G, glow: 0.7 }); this.shut(T); T.bang = 1 + T.i; } }
  shut(T) { T.un = this.block(T.x, T.y, 24, GW / 2, GH); this.off.push(() => T.un && T.un()); T.fall = 0; T.G.visible = true; }
  shot(from, dir, maxT, dmg = 0) { let best = null, bt = maxT + 40; for (const T of this.T) { if (T.st || Math.abs(dir.x) < 1e-4) continue; const t = (T.pos.x - from.x) / dir.x; if (t < 0 || t > bt) continue; const z = from.z + dir.z * t - T.pos.z, y = from.y + dir.y * t; if (Math.abs(z) < GW / 2 && y > -20 && y < GH + 20) { best = T; bt = t; } } if (best) this.took(best, 1, dir, from.clone().addScaledVector(dir, bt - 6), dmg); return best; }
  blast(at, r) { for (const T of this.T) if (!T.st && Math.abs(T.pos.x - at.x) < r && Math.abs(T.pos.z - at.z) < r + GW / 2) this.took(T, 5, V3(Math.sign(T.pos.x - at.x) || 1, 0, 0), V3(T.pos.x, at.y, Math.max(T.pos.z - GW / 2, Math.min(T.pos.z + GW / 2, at.z))), 0); }
  struck(T, dir, at) { super.struck(T, dir, at); this.loud('S_HitWall', at, 0.7, 0.8); }
  broke(T, dir) { this.set(T, 1, dir.x < 0 ? -1 : 1); let i = 0; this.burst(this.size(30), T.pos.clone().setY(40), { rate: 40, emerge: 0.01, where: () => { const k = i++, p = this.w(T.x - T.s * (170 + (k % 5) * 120), T.y + ((k * 0.618) % 1 - 0.5) * GW * 0.85, 10); return this.D.openAt(p.x, p.z) ? p : this.g.findFreeLocationNear(this.w(T.x - T.s * 420, T.y, 0), 0, 380); }, each: (E) => { E.frenzyT = 7; E.launch(V3(T.s * rnd(300, 620), rnd(60, 220), rnd(-80, 80))); } }); }
  run() { for (const T of this.T) if (T.st === 1 && this.t - T.at > 30 && !this.near(T.pos, 620) && !this.g.enemies.some((E) => !E.dead && Math.abs(E.pos.x - T.pos.x) < 170 && Math.abs(E.pos.z - T.pos.z) < GW / 2 + 60)) this.set(T, 0); }
  changed(T, old, a, live) { if (T.st === 1) { T.un && T.un(); T.un = null; T.lit.visible = false; T.dir = a || 1; T.fv = 0.5; if (live) { const p = T.pos.clone().setY(200); this.g.fx.explosion(p, 420, [1, 0.75, 0.4], true); this.chips(p, 16, [[0.3, 0.32, 0.36], [0.45, 0.42, 0.4]], 640, 30); this.loud('S_Explosion', p, 1.3, 0.7); this.loud('S_Chain', p, 1.2, 0.6); this.loud('S_BossRoar', p, 0.6, 1.4); this.g.shakeAt(p, 900); } } if (T.st === 0) { T.lit.visible = true; this.shut(T); T.drop = GH; if (live) this.loud('S_Chain', T.pos, 1.1, 0.7); } }
  frame(dt) { const g = this.g; for (const T of this.T) { const gx = T.G;
      if (T.st) { T.fv += dt * 5; T.fall = Math.min(Math.PI / 2 - 0.03, T.fall + T.fv * dt); gx.rotation.set(0, T.s > 0 ? 0 : Math.PI, -T.fall * (T.s > 0 ? 1 : 1)); const o = this.t - T.at; gx.position.y = o > 5 ? -(o - 5) * 20 : 0; if (o > 8) gx.visible = false; continue; }
      T.drop = Math.max(0, (T.drop || 0) - dt * 1500); T.bang -= dt; if (T.bang <= 0) { T.bang = rnd(1.1, 2.6); T.jolt = Math.max(T.jolt || 0, 0.8); if (this.near(T.pos, 2200)) { this.loud('S_HitWall', T.pos, 0.6, 0.5); this.loud(Math.random() < 0.5 ? 'S_Snarl' : 'S_Groan0', T.pos, 0.6, 0.8); g.fx.dust(T.pos.clone().setY(12), [0.5, 0.48, 0.44], 60); } }
      gx.rotation.set(0, T.s > 0 ? 0 : Math.PI, (T.jolt || 0) * 0.022 * Math.sin(this.t * 60)); gx.position.y = T.drop; T.lit.material.uniforms.uGlow.value = 0.5 + 0.35 * Math.sin(this.t * 3 + T.i) + (T.jolt || 0) * 0.5;
      if ((T.ey = (T.ey || 0) - dt) <= 0) { T.ey = 0.16; if (this.near(T.pos, 2600)) { const y = rnd(-GW / 2 + 60, GW / 2 - 60), z = rnd(90, 210), x = T.x - T.s * rnd(70, 240); for (const e of [-9, 9]) g.fx.add({ pos: this.w(x, T.y + y + e, z), vel: V3(0, 0, 0), life: 0.9, size0: 9, size1: 9, c0: [1, 0.25, 0.12, 1], fadeIn: 0.2, fadeOut: 0.3, glow: 1.4, tex: 'FX_Disc' }); } } } }
}

// ================================================================== The Catacombs: the dead get up
const GHOST = [0.62, 0.72, 1.3];
class Risers extends LevelRule {
  build() { this.L = []; }
  died(E) { if (!this.on || E.isBoss || E.risen || E.splitChild || E.ai === 'Totem' || E.ai === 'Gilded' || E.carrier) return; if (this.L.length < 90) this.L.push({ t: 1.5, def: E.defIndex, at: E.feet(), s: E.swarm ? 0.6 : 1, h: E.swarm ? 0.3 : 1 }); }
  run(dt) { const g = this.g; let n = 0; for (const Q of this.L) { Q.t -= dt; if (Q.t > 0 || n > 3) continue; if (g.aliveCount() >= 300) { Q.t = 0.5; continue; } n++; Q.done = true; const E = g.spawnEnemy(Q.def, Q.at.clone().add(V3(0, 100, 0)), false, -1, Q.s, Q.h * 0.6, 0, false); if (!E) continue; E.risen = E.noPay = true; if (Q.s < 1) E.swarm = true; E.money = 0; E.emerge = E.emergeDur = 0.7; } this.L = this.L.filter((Q) => !Q.done); }
  fell(E) { if (E.isBoss || E.risen || E.splitChild) return; const p = E.feet ? E.feet() : E.pos; this.g.fx.ring(p.clone().add(V3(0, 5, 0)), 120, [0.5, 0.6, 1], 1.2); for (let i = 0; i < 4; i++) this.g.fx.add({ pos: p.clone().add(V3(rnd(-40, 40), 10, rnd(-40, 40))), vel: V3(rnd(-20, 20), rnd(60, 160), rnd(-20, 20)), life: 1.5, size0: 14, size1: 4, c0: [0.6, 0.72, 1, 0.9], fadeOut: 0.5, glow: 1, tex: 'FX_Disc' }); }
  frame() { for (const E of this.g.enemies) if (E.risen && !E.ghosted && !E.dead) { E.ghosted = true; E.puppet.setTint(GHOST); this.loud('S_Groan1', E.pos, 0.4, 1.5); this.g.fx.flash(E.pos, [0.5, 0.65, 1], 120, 0.3, true); } }
}

// ================================================================== Sporefall Wood: smaller and smaller
class Bursters extends LevelRule {
  died(E) { if (!this.on || E.isBoss || E.splitChild || E.swarm || E.ai === 'Totem' || E.ai === 'Gilded' || E.anchored || E.has('Splitting')) return; const g = this.g; if (g.aliveCount() >= 290) return; const n = E.elite || E.champion ? 4 : 2, a0 = Math.random() * TAU;
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, C = g.spawnEnemy(E.defIndex, E.pos.clone().add(V3(Math.cos(a) * 30, 20, Math.sin(a) * 30)), false, -1, 0.62, 0.3, 0, true); if (!C) continue; C.money = 0; C.noPay = true; C.baseSpeed *= 1.3; if (C.ai !== 'Flyer') C.launch(V3(Math.cos(a) * rnd(260, 420), rnd(380, 560), Math.sin(a) * rnd(260, 420))); } }
  fell(E) { if (E.isBoss || E.splitChild || E.swarm) return; const fx = this.g.fx; for (let i = 0; i < 7; i++) { const a = Math.random() * TAU; fx.add({ pos: E.pos.clone(), vel: V3(Math.cos(a) * rnd(60, 220), rnd(60, 260), Math.sin(a) * rnd(60, 220)), drag: 2, gravity: 60, life: rnd(0.9, 1.6), size0: rnd(30, 60), size1: rnd(70, 120), rot: Math.random() * 360, c0: [0.95, 0.72, 0.42, 0.6], c1: [0.7, 0.5, 0.3, 0], fadeOut: 0.6, tex: 'FX_Smoke' }); } }
}

// ================================================================== The Withered Abbey: the closing fire
const RINGS = [[-300, -1200], [2300, 200], [-3900, -600], [600, 3900], [3400, 3300], [-1800, 3700], [2700, -3000], [-300, -3400]], BIG = 5200, SMALL = 1250, CLOSE = 30, HOLDF = 14, GAPF = 8;
const wallMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, r: { value: 1000 }, k: { value: 0 }, uRnd: UNI.rnd },
  vertexShader: 'varying vec2 v; varying vec3 w; void main() { v = uv; vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `precision highp sampler3D; uniform sampler3D uRnd; uniform float t; uniform float r; uniform float k; varying vec2 v; varying vec3 w; float n3(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
    void main() { float a = v.x * r * 6.2832 * 0.0052, h = w.y / 520.0; float n = n3(vec3(a * 1.6, w.y * 0.006 - t * 2.2, t * 0.6)) * 0.6 + n3(vec3(a * 4.1, w.y * 0.014 - t * 3.8, 7.0 + t)) * 0.4; float f = smoothstep(0.0, 0.32, n + 0.42 - h * 0.95) * smoothstep(1.0, 0.72, h);
      float hot = smoothstep(0.35, 0.95, n + 0.35 - h * 0.8); vec3 c = mix(vec3(0.85, 0.16, 0.03), vec3(1.0, 0.55, 0.12), hot); c = mix(c, vec3(1.0, 0.9, 0.55), smoothstep(0.75, 1.1, n + 0.5 - h)); gl_FragColor = vec4(c * f * k, 1.0); }` });
class Fires extends LevelRule {
  build() { this.wm = wallMat(); this.wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 520, 96, 1, true), this.wm); this.wall.position.y = 260; this.wall.visible = false; this.wall.userData.noShadow = true; this.wall.frustumCulled = false; this.root.add(this.wall); this.k = -1; this.burnT = 0; this.c = null; this.pt = GAPF - 14; }
  r() { return this.ph === 1 ? BIG + (SMALL - BIG) * Math.min(1, this.pt / CLOSE) : SMALL; }
  run() { if (this.ph === 0 && this.pt > GAPF) { let bi = 0, bs = 1e9; const Ps = this.players(); RINGS.forEach(([x, y], i) => { if (i === this.k) return; const p = this.w(x, y), s = Ps.reduce((a, q) => a + Math.hypot(q.x - p.x, q.z - p.z), 0) / Math.max(1, Ps.length) + Math.random() * 1600; if (s < bs) { bs = s; bi = i; } }); this.k = bi; this.go(1, bi); } else if (this.ph === 1 && this.pt > CLOSE) this.go(2, this.k); else if (this.ph === 2 && this.pt > HOLDF) this.go(0, this.k); }
  phase(ph, i) { const g = this.g; if (ph) { const q = RINGS[i | 0] || RINGS[0]; this.c = this.w(q[0], q[1]); this.wall.visible = true; } if (ph === 1) { g.banner('THE FIRE IS CLOSING IN', [1, 0.5, 0.15], 2.6); g.audio.play('S_Flame', 1, 0.5); } if (ph === 0) this.out0 = 1.2; }
  fillK() { return this.ph ? 1 + 0.9 * Math.min(1, this.ph === 2 ? 1 : this.pt / CLOSE) : 1; }
  capK() { return this.ph === 2 ? 1.25 : 1; }
  // while it burns they come up inside it
  spawnAt(fly) { if (!this.ph || !this.c) return null; const R0 = Math.max(700, this.r() - 160), Ps = this.players(); for (let k = 0; k < 16; k++) { const a = Math.random() * TAU, d = R0 * Math.sqrt(rnd(0.25, 1)), x = this.c.x + Math.cos(a) * d, z = this.c.z + Math.sin(a) * d; if (!this.D.openAt(x, z) || Ps.some((q) => Math.hypot(q.x - x, q.z - z) < 620)) continue; return V3(x, fly ? 500 : 100, z); } return null; }
  hud() { return this.ph === 0 ? null : { text: this.ph === 1 ? 'The fire is closing in' : 'Hold out in the ring', prog: `${Math.max(0, Math.ceil((this.ph === 1 ? CLOSE : HOLDF) - this.pt))} s`, frac: this.ph === 1 ? this.pt / CLOSE : 1 - this.pt / HOLDF, how: 'Stay inside the ring of fire' }; }
  frame(dt) { if (this.ph === 0) { if (this.out0 > 0) { this.out0 -= dt; this.wm.uniforms.k.value = Math.max(0, this.out0 / 1.2); this.wm.uniforms.t.value = this.t; if (this.out0 <= 0) this.wall.visible = false; } return; }
    if (!this.c) return; const g = this.g, P = g.player, R0 = this.r(); this.wall.position.set(this.c.x, 260, this.c.z); this.wall.scale.set(R0, 1, R0); this.wm.uniforms.t.value = this.t; this.wm.uniforms.r.value = Math.round(R0 / 200) * 200; this.wm.uniforms.k.value = Math.min(1, this.ph === 1 ? this.pt / 1.5 : 1);
    const dx = P.pos.x - this.c.x, dz = P.pos.z - this.c.z, d = Math.hypot(dx, dz), a0 = Math.atan2(dz, dx);
    if (Math.abs(d - R0) < 2400) for (let i = 0; i < 3; i++) if (Math.random() < dt * 26) { const a = a0 + rnd(-1, 1) * Math.min(3.14, 1500 / R0), rr = R0 + rnd(-30, 40); g.fx.add({ pos: V3(this.c.x + Math.cos(a) * rr, rnd(10, 60), this.c.z + Math.sin(a) * rr), vel: V3(rnd(-30, 30), rnd(180, 380), rnd(-30, 30)), life: rnd(0.5, 0.9), size0: rnd(70, 130), size1: 24, c0: [1, 0.8, 0.35, 1], c1: [1, 0.25, 0.05, 1], fadeOut: 0.4, tex: 'FX_Flame', glow: 1 }); }
    this.burnT -= dt; if (!P.dead && d > R0 + 20 && this.burnT <= 0 && this.on) { this.burnT = 0.5; P.receiveDamage(this.dmg(0.32), null, false, 0, 0, true, 'Wall of fire'); g.fx.fireBurst(V3(P.pos.x, P.pos.y - 85, P.pos.z), 60); const push = 420; P.vel.x -= dx / (d || 1) * push; P.vel.z -= dz / (d || 1) * push; } }
  dispose() { super.dispose(); this.wm.dispose(); this.wall.geometry.dispose(); }
}

// ================================================================== The Weeping Garden: stone mourners
const ROWS = [[[-430, -4900], [-430, -4300], 5, 0], [[430, -4900], [430, -4300], 5, 180], [[-560, -300], [560, -300], 0, 90], [[-900, 300], [900, 300], 7, -90], [[-2350, -900], [-2350, -3300], 0, 0], [[2700, 700], [2700, 2700], 7, 180], [[-2700, 700], [-2700, 2700], 7, 0], [[-1500, 3600], [1500, 3600], 8, -90], [[-2550, -3400], [-2550, -1300], 7, 0], [[2650, -3300], [2650, -1300], 7, 180], [[-1700, 4500], [-1700, 5200], 4, 0], [[1700, 4500], [1700, 5200], 4, 180]].filter((R0) => R0[2] > 0);
class Mourners extends LevelRule {
  build() { this.rows = []; ROWS.forEach(([a, b, n, yaw], r) => { const L = []; for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0, at = this.clear(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 200); if (!at || L.some((T) => Math.hypot(T.x - at[0], T.y - at[1]) < 150)) continue; const T = this.target({ x: at[0], y: at[1], r: 78, h: 290, hp: 1, col: [0.9, 0.9, 0.95] }); T.row = r; T.G = this.group(at[0], at[1], 0, yaw + (T.i % 3 - 1) * 6); T.m = this.put(mourner(240, i % 2, T.i), 0, 0, 0, 0, 1, { parent: T.G }); T.eye = null; T.k = 1; L.push(T); } this.rows.push({ L, st: 0, t: 6, wake: 0 }); }); }
  struck(T, dir, at) { super.struck(T, dir, at); this.chips(at, 4, [[0.8, 0.8, 0.84], [0.62, 0.62, 0.68]], 300, 14); }
  broke(T) { this.wake(T.row); }
  wake(r) { const Q = this.rows[r]; if (!Q || Q.st || this.g.toSpawn - this.g.spawned < 3) return; Q.st = 1; Q.t = this.t; this.cue('wake', r); }
  cued(kind, r) { const Q = this.rows[r | 0]; if (kind !== 'wake' || !Q) return; Q.st = 1; Q.t = this.t; for (const T of Q.L) if (T.st === 0) { T.st = 2; T.at = this.t; } const p = Q.L.length ? Q.L[Q.L.length >> 1].pos : null; if (p) { this.loud('S_Stomp', p, 1.2, 0.5); this.loud('S_BossRoar', p, 0.4, 1.7); } }
  run() { const g = this.g; this.rows.forEach((Q, r) => {
      if (Q.st === 0 && this.t - Q.t > 4 && Q.L.some((T) => this.near(T.pos, 760))) this.wake(r);
      if (Q.st === 1 && this.t - Q.t > 0.9) { Q.st = 2; for (const T of Q.L) { this.set(T, 1); if (g.spawned < g.toSpawn && g.aliveCount() < 320) for (let k = 0; k < 2; k++) { const E = g.spawnOne(T.pos.clone().add(V3(k * 60 - 30, -20, k * 40 - 20)), true); if (!E) continue; E.emerge = 0.01; E.fromRule = true; E.stone = true; E.frenzyT = 8; if (E.ai !== 'Flyer' && !E.anchored) E.launch(V3(rnd(-160, 160), rnd(180, 380), rnd(-160, 160))); } } }
      if (Q.st === 2 && this.t - Q.t > 34 && !Q.L.some((T) => this.near(T.pos, 900))) { Q.st = 0; Q.t = this.t; for (const T of Q.L) this.set(T, 0); } }); }
  changed(T, old, a, live) { T.G.visible = T.st !== 1; if (T.st === 1 && live) { const p = T.pos.clone(); this.g.fx.dust(p.clone().setY(30), [0.8, 0.8, 0.84], 170); this.chips(p, 9, [[0.82, 0.82, 0.86], [0.66, 0.66, 0.72], [0.5, 0.5, 0.56]], 480, 26); this.loud('S_Explosion', p, 0.5, 1.4); } if (T.st === 0) T.k = 0; }
  frame(dt) { const g = this.g; for (const T of this.T) { if (T.st === 1) continue; T.k = Math.min(1, T.k + dt / 3); T.G.position.y = (T.k - 1) * 330; const sh = T.st === 2 ? 1 : 0; T.m.rotation.z = sh * Math.sin(this.t * 55 + T.i) * 0.05; T.m.position.y = sh * Math.abs(Math.sin(this.t * 31 + T.i)) * 6; if (sh) { if (Math.random() < dt * 14) g.fx.dust(T.pos.clone().setY(20), [0.75, 0.75, 0.8], 50); if (Math.random() < dt * 20) { const f = V3(0, 0, 0); T.G.getWorldDirection(f); g.fx.glowAt(T.pos.clone().setY(250), [1, 0.3, 0.15], 160, 0.15); } } }
    for (const E of g.enemies) if (E.stone && !E.stoned && !E.dead) { E.stoned = true; E.puppet.setTint([1.15, 1.15, 1.25]); } }
}

addRules({
  mine: { rule: Gas, name: 'Mine gas', line: 'Shoot the gas. Each blast opens a tunnel, and more come through.' },
  caves: { rule: Prisms, name: 'Splitting crystals', line: 'Shoot a crystal and your shot splits at everything near.' },
  hold: { rule: Gates, name: 'Packed halls', line: 'The side halls are full of them. Shoot a gate down.' },
  cata: { rule: Risers, name: 'The risen', line: 'Everything you kill gets back up once.' },
  sporefall: { rule: Bursters, name: 'Bursting', line: 'Everything you kill bursts into smaller ones.' },
  abbey: { rule: Fires, name: 'The closing fire', line: 'A ring of fire closes in. Stay inside it.' },
  garden: { rule: Mourners, name: 'Stone mourners', line: 'The statues wake in rows when you come near.' },
});
void ease; void wob;
