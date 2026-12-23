// (NOTES 377) The Wildwood's rules. Old Oak Woods: cracked oaks. Bogwater Fen: up out of the water. Lantern Lake: the
// great lanterns. Ranger's Ridge: the alarm bells.
import * as THREE from 'three';
import { LevelRule, addRules, V3, TAU, D2R, ease } from './rules.js';
import { shapeB as shape, wob } from './propkit.js';
import { oak, stump, oakTrunk } from './dest_props_wood.js';
import { alarmBell } from './dest_props_ridge.js';
import { DYKE_A, DYKE_B, DW, MERES, ISLE } from './dest_fen.js';
import { Rifts, QUAKES } from './rules_quake.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// ================================================================== Old Oak Woods: cracked oaks
const OAKS = [[430, -4250], [-420, -3300], [760, -2450], [-900, 100], [150, 650], [-900, 1750], [500, 2300], [-600, 3400], [900, 4000]];
const OH = 1300, OL = 1100, OR = oakTrunk(OH);
// where it is ready to go: a wedge split out of the trunk, white wood showing, the light of what is inside coming through
const crack = () => ['rlcrack', shape((G) => { const r = OR * 1.12; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, h = 26 + 20 * Math.abs(wob(a * 3)), z = 118 + 12 * wob(a * 2, 1), b = G.n; G.blob(0, 0, 0, 8, 15, h * 1.3, i % 2 ? 0xe8c88a : 0xc89a5a, { e: 6, nu: 6, nv: 4 }); G.place(b, { x: Math.cos(a) * r, y: Math.sin(a) * r, z, yaw: a / D2R, pitch: 6 * wob(a * 5) }); } })];
const crackG = () => ['rlcrackg', shape((G) => { const r = OR * 1.2; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2; G.tube([[Math.cos(a) * r, Math.sin(a) * r, 78], [Math.cos(a + 0.09) * (r + 4), Math.sin(a + 0.09) * (r + 4), 112], [Math.cos(a - 0.05) * (r + 3), Math.sin(a - 0.05) * (r + 3), 140], [Math.cos(a + 0.07) * r, Math.sin(a + 0.07) * r, 176]], (t) => 7 * Math.sin(Math.PI * Math.min(0.98, Math.max(0.05, t))), 0x3fe08a, { S: 5 }); } })];
class Oaks extends LevelRule {
  // ---- (NOTES 439, the user) the set piece: the ground splits. One rift under you, then two crossing, then a row of them with lanes between, then
  // five out of one point; the gaps get shorter toward the end. They burst under the horde as well
  cxDur() { return 23; }
  cxStart() { this.qk = 0; this.g.audio.play('S_Explosion', 0.7, 0.35); }
  cxTick(t) {
    if (this.every('in', 2.6)) this.rush(14, 6);
    if (t < 1 || t > 20.4 || !this.every('quake', t > 13 ? 1.75 : 2.15)) return;
    const Ps = this.players(); if (!Ps.length) return; const kinds = ['line', 'cross', 'comb', 'line', 'star', 'cross', 'comb', 'star'], k = kinds[(this.qk = (this.qk || 0) + 1) % kinds.length], warn = this.D.nightmare ? 1.2 : 1.45, out = [];
    for (const P of Ps.slice().sort(() => Math.random() - 0.5).slice(0, 2)) { const v = this.g.player.pos === P ? this.g.player.vel : null, c = { x: P.x + (v ? v.x * 0.35 : 0) + rnd(-60, 60), z: P.z + (v ? v.z * 0.35 : 0) + rnd(-60, 60) }; out.push(...QUAKES[k](c, Math.random() * TAU)); }
    if (k === 'line') { const c = this.crowd(500); if (c) out.push(...QUAKES.line(c, Math.random() * TAU)); }
    this.cue('rift', [warn, ...out.map((q) => [...q.map(Math.round), Math.floor(Math.random() * 9000)])]);
  }
  cued(kind, L) { if (kind !== 'rift' || !Array.isArray(L)) return; const t = Math.max(0.6, Math.min(3, +L[0] || 1.4)); for (const q of L.slice(1, 14)) if (Array.isArray(q) && q.length > 4) this.rifts.open(+q[0] || 0, +q[1] || 0, +q[2] || 0, +q[3] || 0, q[4] | 0, t); this.g.player.addShake(0.35); this.shook = t; }
  cxFrame(dt) { const P = this.g.player; if (Math.random() < dt * 5) P.addShake(0.05); }
  build() {
    this.off = []; this.credit = true; this.rifts = new Rifts(this); this.off.push(() => this.rifts.clear());
    for (const [x0, y0] of OAKS) { const at = this.clear(x0, y0, 700); if (!at) continue;
      const T = this.target({ x: at[0], y: at[1], r: OR * 1.25, h: 420, hp: 4, col: [0.65, 1, 0.8] }); T.S = this.put(stump(Math.round(OR), 60, T.i), at[0], at[1], 0, T.i * 70); T.G = this.group(at[0], at[1]); T.lean = T.i * 1.9;
      T.m = this.put(oak(OH, T.i % 4), 0, 0, 0, T.i * 70, 1, { parent: T.G }); T.crk = this.put(crack(), 0, 0, 0, 0, 1, { parent: T.G }); T.lit = this.put(crackG(), 0, 0, 0, 0, 1, { parent: T.G, glow: 0.6 }); T.k = 1; T.S.visible = false; T.un = this.block(at[0], at[1], OR, OR, 420); this.off.push(() => T.un && T.un()); }
  }
  struck(T, dir, at) { this.g.fx.sparks(at, dir.clone().negate(), [1, 0.85, 0.5], 5); this.chips(at, 3, [[0.9, 0.75, 0.5], [0.4, 0.28, 0.18]], 260, 12); this.loud('S_HitWall', at, 0.7, 0.6); T.jolt = 1; }
  changed(T, old, a, live) {
    if (T.st === 1) { T.un && T.un(); T.un = null; T.S.visible = true; T.lit.visible = T.crk.visible = false; T.fall = 0; T.v = 0.35; const l = Math.hypot(a[0], a[1]) || 1; T.dx = (a[0] || 0) / l; T.dz = (a[1] || 1) / l; if (!a) { T.dx = 1; T.dz = 0; } T.hit = !live; if (live) { this.loud('S_Door', T.pos, 1.4, 0.45); this.loud('S_Screech', T.pos, 0.5, 0.4); } }
    if (T.st === 0) { T.k = 0.02; T.fall = 0; T.lit.visible = T.crk.visible = true; T.G.visible = true; T.S.visible = false; T.G.position.copy(this.w(T.x, T.y)); T.un = this.block(T.x, T.y, OR, OR, 420); }
  }
  run() { for (const T of this.T) if (T.st === 1 && this.t - T.at > 34) this.set(T, 0); }
  frame(dt) {
    this.rifts.tick(dt); if (this.shook > 0 && (this.shook -= dt) <= 0) for (const T of this.T) T.jolt = 1.6;   // the standing oaks shudder when it bursts
    const g = this.g, up = V3(0, 1, 0), q = new THREE.Quaternion(), ax = V3(0, 0, 0);
    for (const T of this.T) {
      if (T.st === 0) { T.k = Math.min(1, T.k + dt / 4); const k = ease(T.k), s = Math.sin(this.t * 1.1 + T.i) * 0.012 + (T.jolt || 0) * 0.05; T.G.scale.setScalar(Math.max(0.02, k)); T.G.quaternion.setFromAxisAngle(ax.set(Math.cos(T.lean), 0, Math.sin(T.lean)), 0.05 + s); T.lit.material.uniforms.uGlow.value = 0.5 + 0.25 * Math.sin(this.t * 3 + T.i) + (T.jolt || 0); continue; }
      const A = Math.PI / 2 - 0.05;
      if (T.fall < A) { T.v += dt * (1.6 + T.fall * 4.5); T.fall = Math.min(A, T.fall + T.v * dt); }
      q.setFromAxisAngle(ax.set(T.dz, 0, -T.dx), T.fall); T.G.quaternion.copy(q);
      if (T.fall >= A && !T.hit) { T.hit = true; const p = T.pos.clone().setY(0), d = V3(T.dx, 0, T.dz); g.shakeAt(p, 900); this.loud('S_Explosion', p, 1.2, 0.55); this.loud('S_Stomp', p, 1.3, 0.5);
        for (let i = 1; i <= 8; i++) { const c = p.clone().addScaledVector(d, i * OL / 8); g.fx.dust(c.clone().setY(10), [0.5, 0.42, 0.3], 170); if (i > 4) this.chips(c.clone().setY(80), 6, [[0.3, 0.5, 0.2], [0.42, 0.6, 0.26], [0.36, 0.26, 0.16]], 420, 26); }
        const along = (o) => { const vx = o.x - p.x, vz = o.z - p.z, u = vx * d.x + vz * d.z, s = Math.abs(vx * d.z - vz * d.x); return u > -80 && u < OL + 140 && s < (u > OL * 0.45 ? 330 : 170); }, P = g.player;
        if (!P.dead && along(P.pos) && P.pos.y < 260) { P.receiveDamage(this.dmg(1.6), null, false, 0, 0, false, 'Falling oak'); P.applyKnockback(V3(d.z * 500, 380, -d.x * 500)); }
        if (this.host) { for (const E of g.enemies) if (!E.dead && along(E.pos) && E.pos.y - E.half < 300) this.smash(E, 1, d); this.burst(this.size(20), p.clone().addScaledVector(d, OL * 0.55).setY(60), { r0: 60, r1: 420, rate: 26, fling: 430, delay: 0.15 }); } }
      const old = this.t - T.at; T.G.position.y = old > 7 ? -(old - 7) * 60 : 0; if (old > 13) T.G.visible = false;
    }
    void up;
  }
}

// ================================================================== Bogwater Fen: up out of the water
const inMere = (x, y) => MERES.some((M) => ((x - M.c[0]) / M.rx) ** 2 + ((y - M.c[1]) / M.ry) ** 2 < 0.85) && Math.hypot(x - ISLE.c[0], y - ISLE.c[1]) > ISLE.r;
const wet = (x, y) => Math.abs(y - DYKE_A(x)) < DW * 0.4 || Math.abs(y - DYKE_B(x)) < DW * 0.4 || inMere(x, y);
// (NOTES 413) a sluice: a plank gate between two posts with a red iron wheel over it
const sluice = () => ['rlsluice', shape((G) => {
  for (const s of [-1, 1]) { G.box(0, s * 92, 105, 15, 14, 118, s > 0 ? 0x6a4c32 : 0x5e432c); G.box(0, s * 92, 228, 20, 19, 8, 0x4a3524); G.tube([[-70, s * 92, 4], [0, s * 92, 120]], 9, 0x5a4028, { S: 6 }); }
  G.box(0, 0, 206, 16, 108, 12, 0x7c5c3e); for (let i = 0; i < 5; i++) G.box(0, -64 + i * 32, 66, 7, 15, 66 + (i % 2) * 6, [0x6e7a4a, 0x7a6a48, 0x5f6b42][i % 3]); for (const z of [40, 104]) G.box(9, 0, z, 4, 82, 7, 0x3a3a40);
  G.tube([[0, 0, 128], [0, 0, 250]], 7, 0x8a8a94, { S: 8 }); G.blob(0, 0, 4, 120, 150, 22, 0x4e4632, { nu: 18, nv: 6 });
})];
const wheel = () => ['rlswheel', shape((G) => { const R0 = 62; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 1.05) / 24 * TAU; G.tube([[Math.cos(a) * R0, Math.sin(a) * R0, 0], [Math.cos(b) * R0, Math.sin(b) * R0, 0]], 9, 0xc8341e, { S: 8 }); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.tube([[0, 0, 0], [Math.cos(a) * R0, Math.sin(a) * R0, 0]], 6, 0xa82a18, { S: 6 }); } G.lathe([[17, -10], [19, 0], [15, 12], [0, 16]], 0xf0c040, 12); })];
const SLUICES = [[-2200, -2350], [1500, -2450], [2900, 1450], [-1400, 1500], [600, 1250], [-3400, 200], [3400, -600]];
class Bog extends LevelRule {
  build() { this.wait = 8; this.pools = []; for (const [x0, y0] of SLUICES) { const at = this.clear(x0, y0, 700); if (!at || this.T.some((T) => Math.hypot(T.x - at[0], T.y - at[1]) < 900)) continue; const T = this.target({ x: at[0], y: at[1], r: 105, h: 330, hp: 3, col: [1, 0.6, 0.4] }); T.m = this.put(sluice(), T.x, T.y, 0, T.i * 77); T.wh = this.put(wheel(), T.x, T.y, 262, 0, 1.15); T.spin = 0; this.solid(T.x, T.y, 60, 60, 200); } }
  // (NOTES 413) open one and the water runs off: whatever is in it is left lying in the mud, slow and soft
  struck(T, dir, at) { super.struck(T, dir, at); this.loud('S_HitWall', at, 0.7, 1.5); T.spin = Math.max(T.spin, 2); }
  broke(T) { this.set(T, 1); this.score(1); const at = T.pos.clone().setY(10); this.burst(this.size(28), at, { r0: 180, r1: 640, rate: 60, emerge: 0.01, each: (E) => { E.stranded = this.t + 6; E.launch(V3(rnd(-140, 140), rnd(160, 320), rnd(-140, 140))); E.applySlow(0.85, 6); E.attackCd = Math.max(E.attackCd || 0, 2.5); } }); }
  changed(T, old, a, live) { if (T.st !== 1 || !live) return; T.spin = 26; const g = this.g; this.loud('S_Chain', T.pos, 1.2, 0.8); this.loud('S_Tide', T.pos, 1.2, 0.8); g.audio.play('S_Tide', 0.4, 0.9); for (let i = 0; i < 7; i++) { const b = i * TAU / 7, d = 260 + (i % 3) * 130; this.splash(T.pos.clone().add(V3(Math.cos(b) * d, 0, Math.sin(b) * d)), 1.5); } g.fx.ring(T.pos.clone().setY(8), 760, [0.55, 0.85, 0.75], 0.7); g.shakeAt(T.pos, 500); }
  // ---- the set piece: the bog throws them up, out of springs all round
  cxDur() { return 23; }
  cxTick(t) { if (t > 20 || !this.every('gey', 1.9)) return; const L = []; for (let k = 0; k < 4; k++) { const p = this.around(520, 1250); if (p) L.push([Math.round(p.x), Math.round(p.z)]); } if (!L.length) return; this.cue('gey', L); let i = 0;
    this.flood(this.auto(22), V3(L[0][0], 10, L[0][1]), { delay: 1.25, rate: 60, where: () => { const c = L[i++ % L.length]; return V3(c[0] + rnd(-70, 70), 10, c[1] + rnd(-70, 70)); }, each: (E) => { E.geyser = true; E.emerge = 0; E.launch(V3(rnd(-190, 190), rnd(1050, 1650), rnd(-190, 190))); } }); }
  // somewhere wet near a player, all round them; where there is no open water near, the bog itself gives
  spot(r0, r1, only = false) { const Ps = this.players(), g = this.g; if (!Ps.length) return null; const P = Ps[Math.floor(Math.random() * Ps.length)]; let dry = null;
    for (let k = 0; k < 22; k++) { const a = Math.random() * TAU, d = rnd(r0, r1), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (!this.D.openAt(x, z)) continue; if (Ps.some((q) => Math.hypot(q.x - x, q.z - z) < r0 * 0.9)) continue; const [lx, ly] = this.loc({ x, z }); if (wet(lx, ly)) return V3(x, g.zoneZ(x, z) + 6, z); dry = dry || V3(x, g.zoneZ(x, z) + 6, z); }
    return only ? null : dry; }
  spawnAt(fly) { if (fly) return null; const p = this.spot(1000, 2300, true); return p ? p.add(V3(0, 90, 0)) : null; }
  born(E) { if (E.ai === 'Flyer' || E.anchored) return; const [x, y] = this.loc(E.pos); if (!E.fromRule && !wet(x, y)) return; this.leap(E); }
  leap(E) { if (E.geyser || E.stranded) return; const T = this.g.net.targetOf(E).pos, d = V3(T.x - E.pos.x, 0, T.z - E.pos.z).normalize(); E.emerge = 0; E.pos.y = E.half - 20; E.launch(d.multiplyScalar(rnd(260, 520)).add(V3(0, rnd(620, 860), 0))); }
  run(dt) {
    for (const T of this.T) if (T.st === 1 && this.t - T.at > 24) this.set(T, 0); if (this.cx) return;
    if ((this.wait -= dt) > 0) return; this.wait = this.D.nightmare ? 8 : 13; const L = []; for (let k = 0; k < 9; k++) { const p = this.spot(560, 1050); if (p) L.push([Math.round(p.x), Math.round(p.z)]); } if (!L.length) return;
    this.cue('boil', L); let i = 0; this.burst(this.auto(18), V3(L[0][0], 10, L[0][1]), { delay: 1.5, rate: 24, where: () => { const c = L[i++ % L.length]; return V3(c[0] + rnd(-60, 60), 10, c[1] + rnd(-60, 60)); }, each: (E) => this.leap(E) });
  }
  cued(kind, L) { if (kind === 'gey' && Array.isArray(L)) { for (const c of L) this.pools.push({ p: V3(+c[0] || 0, 6, +c[1] || 0), t: 0.25, r: 0, gey: true }); this.g.audio.play('S_Tide', 0.6, 0.8); return; } if (kind !== 'boil' || !Array.isArray(L)) return; for (const c of L) this.pools.push({ p: V3(+c[0] || 0, 6, +c[1] || 0), t: 0, r: 0 }); if (L.length) this.g.audio.play('S_Tide', 0.6, 1.2); }
  splash(p, k = 1) { const fx = this.g.fx; for (let i = 0; i < 12 * k; i++) { const a = Math.random() * TAU, s = rnd(80, 300) * k; fx.add({ pos: V3(p.x, 8, p.z), vel: V3(Math.cos(a) * s, rnd(300, 640), Math.sin(a) * s), gravity: 1300, life: rnd(0.6, 1), size0: rnd(14, 34), size1: 10, c0: [0.42, 0.56, 0.5, 0.9], c1: [0.7, 0.8, 0.74, 0], tex: 'FX_Disc' }); } fx.ring(V3(p.x, 8, p.z), 200 * k, [0.55, 0.8, 0.7], 0.45); this.loud('S_Splat', p, 0.6, rnd(0.6, 0.9)); }
  frame(dt) {
    const fx = this.g.fx;
    for (const Q of this.pools) { Q.t += dt; if (Q.t < 1.5) { if (Q.gey && Math.random() < dt * 20) fx.dust(Q.p.clone().add(V3(rnd(-90, 90), 6, rnd(-90, 90))), [0.6, 0.8, 0.7], 60); if ((Q.r -= dt) <= 0) { Q.r = 0.3; fx.ring(Q.p.clone().setY(8), 130 + Q.t * 60, [0.5, 1, 0.75], 0.45); } if (Math.random() < dt * 26) { const a = Math.random() * TAU, d = Math.random() * 110, s = rnd(10, 30); fx.add({ pos: Q.p.clone().add(V3(Math.cos(a) * d, 4, Math.sin(a) * d)), vel: V3(0, rnd(40, 130), 0), life: 0.6, size0: s * 0.4, size1: s, c0: [0.45, 0.75, 0.6, 0.95], tex: 'FX_Disc' }); } } }
    for (const Q of this.pools) if (Q.gey && Q.t > 1.5) { if (!Q.up) { Q.up = true; this.splash(Q.p, 2.2); this.loud('S_Explosion', Q.p, 0.9, 0.6); this.loud('S_Splat', Q.p, 1.2, 0.5); this.g.shakeAt(Q.p, 420); fx.ring(Q.p.clone().setY(8), 420, [0.6, 0.95, 0.8], 0.5); }
      Q.e = (Q.e || 0) + dt * 90 * (1 - (Q.t - 1.5) / 1.1); while (Q.e > 1) { Q.e -= 1; const a = Math.random() * TAU, s = rnd(10, 120), w = Math.random(); fx.add({ pos: V3(Q.p.x + Math.cos(a) * 40, 10, Q.p.z + Math.sin(a) * 40), vel: V3(Math.cos(a) * s, rnd(900, 1700), Math.sin(a) * s), gravity: 1700, life: rnd(0.9, 1.4), size0: rnd(40, 90), size1: rnd(90, 160), rot: Math.random() * 360, c0: [0.5 + 0.35 * w, 0.68 + 0.25 * w, 0.6 + 0.3 * w, 0.85], fadeOut: 0.5, tex: 'FX_Puff' }); } }
    for (const T of this.T) if (T.spin > 0) { T.spin = Math.max(0, T.spin - dt * 9); T.wh.rotation.y += dt * T.spin * 0.8; }
    this.pools = this.pools.filter((Q) => Q.t < (Q.gey ? 2.6 : 1.6));
    for (const E of this.g.enemies) if (!E.dead && !E.wetted && E.life < 0.5) { E.wetted = true; if (E.ai === 'Flyer') continue; const [x, y] = this.loc(E.pos); if (wet(x, y) || this.g.net.role !== 'client' && E.fromRule) this.splash(E.pos, 1.1); }
  }
}

// ================================================================== Lantern Lake: the great lanterns
const LAMPS = [[-900, -2100], [1250, -1900], [2700, -1300], [-2700, -1200], [0, -3700], [-3350, 900], [3150, 900], [-2500, 3100], [900, 3650], [2500, 2700], [150, 700]];
const RED = 0xe0503a, GOLD = 0xf6d04a;
// a festival lantern as tall as two gnomes on a stone foot: lacquered frame, paper drums, gilt caps
const bigLamp = () => ['rlamp', shape((G) => {
  G.lathe([[74, -6], [74, 16], [62, 18], [62, 34], [52, 36], [44, 44], [0, 44]], (k) => [0x8a8a80, 0x969688, 0x7e7e74, 0x969688, 0x8a8a80, 0x7e7e74][k], 8);
  G.lathe([[30, 44], [34, 54], [58, 58], [62, 66], [50, 70]], (k) => (k < 2 ? 0x2e2220 : 0xd8b04a), 12); G.lathe([[52, 236], [64, 240], [60, 250], [34, 262], [14, 270], [10, 286], [0, 288]], (k) => (k < 2 ? 0xd8b04a : 0x2e2220), 12);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; G.tube([[Math.cos(a) * 52, Math.sin(a) * 52, 66], [Math.cos(a) * 71, Math.sin(a) * 71, 110], [Math.cos(a) * 76, Math.sin(a) * 76, 153], [Math.cos(a) * 71, Math.sin(a) * 71, 196], [Math.cos(a) * 53, Math.sin(a) * 53, 238]], 3.4, 0x2e2220, { S: 5, M: 10 }); G.tube([[Math.cos(a) * 60, Math.sin(a) * 60, 244], [Math.cos(a) * 86, Math.sin(a) * 86, 252], [Math.cos(a) * 94, Math.sin(a) * 94, 266]], 3, 0xd8b04a, { S: 5 }); }
  for (const z of [110, 196]) G.lathe([[73, z - 3], [76, z - 3], [76, z + 3], [73, z + 3]], 0x2e2220, 20, [0, 0, 0], [1, 1], true);
})];
const bigPaper = () => ['rlampp', shape((G) => { G.lathe([[48, 68], [60, 86], [69, 116], [72, 153], [69, 190], [60, 220], [48, 238]], (k) => (k === 2 || k === 3 ? GOLD : RED), 24); })];
class Lamps extends LevelRule {
  build() { for (const [x0, y0] of LAMPS) { const at = this.clear(x0, y0, 800); if (!at || this.T.some((T) => Math.hypot(T.x - at[0], T.y - at[1]) < 700)) continue;
      const T = this.target({ x: at[0], y: at[1], r: 78, h: 290, hp: 1, col: [1, 0.8, 0.4] }); T.m = this.put(bigLamp(), T.x, T.y, 0, T.i * 25); T.p = this.put(bigPaper(), T.x, T.y, 0, T.i * 25, 1, { glow: 1.1 }); T.k = 1; this.solid(T.x, T.y, 62, 62, 250); } }
  broke(T) { this.set(T, 1); const at = T.pos.clone().setY(20); let i = 0; const n = this.size(24);
    this.burst(n, at, { rate: 20, emerge: 0.7, where: () => { const a = (i++) * 2.4 + Math.random(), d = rnd(900, 1500); const x = at.x + Math.cos(a) * d, z = at.z + Math.sin(a) * d; return this.D.openAt(x, z) ? V3(x, 10, z) : this.g.findFreeLocationNear(at, 700, 1500); }, each: (E) => { E.frenzyT = 6; } }); }
  // ---- (NOTES 413) the set piece: every lantern goes up by itself, one after another, and rockets come down on the crowd
  cxDur() { return 24; }
  cxTick(t) { if (this.every('lamp', 2.7)) { const Ps = this.players(), L = this.T.filter((T) => T.st === 0).map((T) => [Math.min(...Ps.map((q) => Math.hypot(q.x - T.pos.x, q.z - T.pos.z))) + Math.random() * 700, T]).sort((a, b) => a[0] - b[0]); if (L.length && !this.T.some((T) => T.st === 1)) this.broke(L[0][1]); }
    if (t > 0.8 && this.every('rkt', 0.42)) this.strike('rocket', Math.random() < 0.8 ? this.crowd(380) : this.around(450, 1500), 260, 0.95); if (this.every('in', 2.6)) this.rush(14, 6); }
  run() { const T0 = this.g.time; this.credit = true; for (const T of this.T) { const a = this.t - T.at;
      if (T.st === 1) { if (!this.lure || this.lure.T !== T) { const p = T.pos.clone().setY(90); this.lure = { T, pos: p, r: 3400, until: T0 + 5, target: { pos: p, vel: V3(0, 0, 0), dead: false, fresh: true, body: null, lastSwingStart: -9, receiveDamage() {}, applyKnockback() {}, eye: () => p.clone() } }; }
        if (a > (this.cx ? 2.4 : 5)) { this.set(T, 2); this.each(T.pos, 620, (E, d) => { this.smash(E, d < 420 ? 1 : 0.6, E.pos.clone().sub(T.pos).setY(0).normalize()); if (!E.dead && !E.isBoss) E.applyKnock(E.pos.clone().sub(T.pos).setY(0).normalize().multiplyScalar(650).add(V3(0, 420, 0))); }); this.lure = null; } }
      if (T.st === 2 && a > (this.cx ? 8 : 24)) this.set(T, 0); } }
  changed(T, old, a, live) { const g = this.g;
    if (T.st === 1 && live) { this.loud('S_PowerUp', T.pos, 1, 0.8); g.fx.flash(T.pos, [1, 0.8, 0.35], 900, 0.5, true); g.fx.ring(T.pos.clone().setY(8), 1200, [1, 0.75, 0.3], 0.9); }
    if (T.st === 2 && live) { g.fx.explosion(T.pos, 600, [1, 0.6, 0.2]); g.fx.ring(T.pos.clone().setY(8), 700, [1, 0.7, 0.3], 0.5); this.chips(T.pos, 14, [[0.88, 0.32, 0.22], [0.96, 0.82, 0.3], [0.18, 0.13, 0.12]], 560, 24); this.loud('S_Explosion', T.pos, 1.2, 0.8); g.shakeAt(T.pos, 600); this.bite(T.pos.clone().setY(0), 440, this.dmg(1), 'Bursting lantern', 600); }
    T.p.visible = T.st !== 2; if (T.st === 0) T.k = 0; }
  frame(dt) { const g = this.g; for (const T of this.T) { T.k = Math.min(1, T.k + dt / 1.5); const a = this.t - T.at;
      if (T.st === 0) { T.p.scale.set(1, T.k, 1); T.p.position.y = (1 - T.k) * 68; T.p.material.uniforms.uGlow.value = (0.95 + 0.14 * Math.sin(this.t * 5 + T.i) + 0.08 * Math.sin(this.t * 13 + T.i)) * T.k; }
      else if (T.st === 1) { const k = a / 5, sw = 1 + 0.05 * Math.sin(this.t * (12 + 40 * k)) * (0.3 + k); T.p.scale.set(sw * (1 + 0.15 * k), 1, sw * (1 + 0.15 * k)); T.p.material.uniforms.uGlow.value = 1.5 + k; if ((T.fx = (T.fx || 0) - dt) <= 0) { T.fx = 0.12; g.fx.glowAt(T.pos, [1, 0.7, 0.3], 900 + 500 * k, 0.2); } if ((T.r2 = (T.r2 || 0) - dt) <= 0) { T.r2 = 0.8 - 0.5 * k; g.fx.ring(T.pos.clone().setY(8), 600, [1, 0.6 - 0.3 * k, 0.25], 0.5); } } } }
}

// ================================================================== Ranger's Ridge: the alarm bells
const BELLS = [[-520, -4100], [620, -1350], [-620, 750], [700, 2500], [-900, 3900]];
class Bells extends LevelRule {
  build() { for (const [x0, y0] of BELLS) { const at = this.clear(x0, y0, 700); if (!at) continue; const T = this.target({ x: at[0], y: at[1], r: 62, h: 230, z0: 190, hp: 1, col: [1, 0.85, 0.45] }); T.m = this.put(alarmBell(), T.x, T.y, 0, 90, 1.45); T.sw = 0; for (const s of [-1, 1]) this.solid(T.x + s * 101, T.y, 14, 14, 420); } this.rung = -99; this.n = 0; }
  took(T, n, dir, at, dmg) { if (this.t - (T.lastTook || -9) < 0.5) return; T.lastTook = this.t; super.took(T, n, dir, at, dmg); }
  // ---- (NOTES 413) the set piece: the rangers answer the bells with volleys, a row at a time, across the thick of the crowd
  cxStart() { this.g.audio.play('S_Bell', 1, 0.62); }
  cxTick(t) { if (this.every('in', 1.9)) this.rush(20, 8); if (t < 1 || t > 22.5 || !this.every('vol', 1.15)) return; const c = this.crowd(560) || this.around(700, 1300); if (!c) return; const a = Math.random() * Math.PI, dx = Math.cos(a), dz = Math.sin(a); for (let k = -2; k <= 2; k++) { const p = V3(c.x + dx * k * 300, 0, c.z + dz * k * 300); if (this.near(p, 330)) continue; this.strike('arrows', p, 230, 1.15 + (k + 2) * 0.07); } }
  hurt(T) { if (!this.on || this.t - this.rung < 3) return; this.rung = this.t; this.n++; this.cue('ring', T.i); this.score(1); const g = this.g;
    for (const E of g.enemies) if (!E.dead && !E.isBoss) E.frenzyT = Math.max(E.frenzyT || 0, 7);
    this.burst(this.size(36), T.pos, { rate: 22, emerge: 0.8, where: () => g.pickSpawn(false), each: (E) => { E.frenzyT = 9; } }); }
  cued(kind, i) { const T = this.T[i | 0]; if (kind !== 'ring' || !T) return; T.sw = 1; T.swT = 0; const g = this.g; g.audio.play('S_Bell', 1, 0.62); this.loud('S_Bell', T.pos, 1.4, 0.5); for (const k of [0, 1, 2]) g.fx.ring(T.pos.clone().setY(8 + k), 700 + k * 700, [1, 0.8, 0.35], 0.7 + k * 0.35); g.fx.flash(T.pos, [1, 0.85, 0.4], 420, 0.3, true); g.banner('THE HORDE HEARS YOU', [1, 0.75, 0.3], 1.8); g.player.addShake(0.5); }
  frame(dt) { for (const T of this.T) { if (T.sw <= 0) { if (Math.random() < dt * 0.4) this.g.fx.flash(T.pos.clone().add(V3(rnd(-20, 20), rnd(-40, 20), rnd(-20, 20))), [1, 0.9, 0.5], 50, 0.35, false); continue; } T.swT += dt; T.sw = Math.max(0, 1 - T.swT / 3.5); T.m.rotation.x = Math.sin(T.swT * 9) * 0.09 * T.sw; } }
}

addRules({
  oakwoods: { rule: Oaks, name: 'Cracked oaks', line: 'Shoot a cracked oak and it falls the way you fire.', goal: [25, 'Drop oaks on them', 1], piece: ['Earthquake', 'The ground splits open. Get off the cracks before they burst.'] },
  fen: { rule: Bog, name: 'Black water', line: 'They come up out of the water. Shoot a sluice wheel to strand a crowd in the mud.', goal: [6, 'Open the sluices'], piece: ['The bog heaves', 'It throws them into the air. Shoot them on the way up.'] },
  lake: { rule: Lamps, name: 'Festival lanterns', line: 'Shoot a lantern. The horde runs to it, then it blows.', goal: [60, 'Catch them with the lanterns', 1], piece: ['Fireworks', 'Every lantern goes up, and the rockets with them.'] },
  ridge: { rule: Bells, name: 'Alarm bells', line: 'Shoot a bell to call a wave. Ring it as often as you dare.', goal: [7, 'Ring the bells'], piece: ['The rangers answer', 'Arrows fall where the rings are.'] },
});
