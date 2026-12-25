// (NOTES 377) The Works' rules. Market Town: the clock. The Brewery: the green brew. The
// Ironworks: molten iron.
import * as THREE from 'three';
import { LevelRule, addRules, V3, TAU, D2R, ease } from './rules.js';
import { shapeB as shape, wob } from './propkit.js';
import { V } from './mapkit.js';
import { Interactable } from './interact.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// ================================================================== Market Town: the clock
const STRIKE = 20, BETWEEN = 38, DIAL = [0, 2080 - 176, 1320];
const dial = () => ['rldial', shape((G) => { G.lathe([[0, 0], [100, 0]], 0xff5a30, 30); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = G.n; G.box(0, 0, 0, i % 3 ? 3 : 5, i % 3 ? 3 : 5, i % 3 ? 9 : 15, 0xfff0b0); G.place(b, { x: Math.cos(a) * 84, y: Math.sin(a) * 84, z: 4, yaw: a / D2R, pitch: 90 }); } G.place(0, { pitch: 90, yaw: -90 }); })];
const hand = (L, w) => ['rlhand|' + L, shape((G) => { G.box(0, -8, L / 2 - 10, w, 3, L / 2 + 10, 0x1a1210); G.box(0, -8, L, w * 1.8, 3, w * 1.8, 0x1a1210); })];
class Clock extends LevelRule {
  build() { this.dial = this.put(dial(), ...DIAL, 0, 1.04, { glow: 1.2 }); this.h1 = this.put(hand(82, 5), ...DIAL); this.h2 = this.put(hand(54, 7), ...DIAL); this.dial.visible = false; this.n = 0; this.pt = BETWEEN - 14; }
  died(E) { if (this.ph === 1 && !E.isBoss) this.score(1); }
  // ---- (NOTES 413) the set piece: midnight. Twelve strokes; each throws down whatever is near the square and calls more,
  // and the twelfth clears the town
  cxDur() { return 25; }
  cxStart() { this.dial.visible = true; this.toll = 0; this.g.player.addShake(0.6); }
  cxTick(t) { const n = Math.min(12, Math.floor((t - 1) / 1.95) + 1); if (n > (this.told || 0) && t > 1) { this.told = n; this.cue('toll', n); if (n < 12) { this.rush(n % 4 === 0 ? 20 : 12, 7); if (n % 4 === 0) this.D.champion(); }
      const p = this.players()[0]; if (p) for (const E of this.g.enemies) { if (E.dead || E.isBoss) continue; const d = Math.hypot(E.pos.x - p.x, E.pos.z - p.z); if (n === 12) { if (d < 4200) this.smash(E, 1, V3(0, 1, 0)); } else if (d < 1500 && !E.anchored && E.ai !== 'Flyer') { E.launch(V3(rnd(-80, 80), 420, rnd(-80, 80))); E.applySlow(0.7, 1.1); } } } }
  cued(kind, n) { if (kind !== 'toll') return; this.toll = n; const g = this.g, P = g.player.pos, c = this.w(DIAL[0], DIAL[1] - 10, DIAL[2]); g.audio.play('S_Bell', 1, n === 12 ? 0.34 : 0.44); g.fx.flash(c, [1, 0.6, 0.25], 1100, 0.5, true); const gy = V3(P.x, g.zoneZ(P.x, P.z) + 8, P.z); g.fx.ring(gy, n === 12 ? 4200 : 1500, [1, 0.7, 0.3], n === 12 ? 1.3 : 0.6); g.player.addShake(n === 12 ? 1.3 : 0.45); if (n === 12) { g.fx.ring(gy, 2400, [1, 0.9, 0.6], 0.9); g.audio.play('S_Explosion', 0.8, 0.5); } g.hud.toast(n === 12 ? 'Twelve' : ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'][n], '#ffd08a'); }
  cxStop() { this.dial.visible = false; this.told = 0; if (this.host) this.go(0); }
  run() { if (this.cx) return; if (this.ph === 0 && this.pt > (this.D.nightmare ? 24 : BETWEEN)) this.go(1); else if (this.ph === 1 && this.pt > STRIKE) this.go(0); }
  capK() { return this.ph === 1 ? 1.9 : 1; }
  fillK() { return this.ph === 1 ? 3 : 1; }
  phase(ph) { const g = this.g; this.dial.visible = ph === 1; this.dong = 0; if (ph === 1) { g.banner('THE CLOCK STRIKES', [1, 0.45, 0.2], 2.6); g.player.addShake(0.6); if (this.host) this.burst(this.auto(16), this.w(0, 0), { rate: 16, where: () => g.pickSpawn(false), each: (E) => { E.frenzyT = 8; } }); } else if (this.t > 1) g.audio.play('S_Bell', 0.5, 0.9); }
  hud() { const n = this.D.nightmare ? 24 : BETWEEN; return this.ph ? { text: 'The clock strikes', prog: `${Math.max(0, Math.ceil(STRIKE - this.pt))} s`, frac: 1 - this.pt / STRIKE, how: 'Twice as many, twice as fast' } : { text: 'Until the clock strikes', prog: `${Math.max(0, Math.ceil(n - this.pt))} s`, frac: Math.min(1, this.pt / n) }; }
  frame(dt) { if (this.cx) { const q = ((this.toll || 0) + Math.min(1, ((this.cx.t - 1) / 1.95) % 1)) / 12; this.h1.rotation.z = -q * TAU * 12; this.h2.rotation.z = -q * TAU; this.dial.material.uniforms.uGlow.value = 1.1 + 0.4 * Math.sin(this.t * 6); return; }
    const g = this.g, n = this.D.nightmare ? 24 : BETWEEN, k = this.ph ? 1 : Math.min(1, this.pt / n), jit = this.ph ? Math.sin(this.t * 30) * 0.03 : 0; this.h1.rotation.z = -k * TAU - (this.ph ? this.pt * 5 : 0) + jit; this.h2.rotation.z = -k * TAU / 12 - 2.1;
    if (this.ph === 0 && n - this.pt < 4 && (this.tick2 = (this.tick2 || 0) - dt) <= 0) { this.tick2 = 0.5; g.audio.play('S_SlotTick', 0.6, 0.7); }
    if (this.ph !== 1) return; this.dial.material.uniforms.uGlow.value = 1 + 0.4 * Math.sin(this.t * 6);
    const want = Math.min(5, Math.floor(this.pt / 1.25) + 1); if (this.dong < want) { this.dong = want; g.audio.play('S_Bell', 0.9, 0.42); const c = this.w(DIAL[0], DIAL[1] - 10, DIAL[2]); g.fx.flash(c, [1, 0.5, 0.2], 900, 0.5, true); g.fx.ring(this.w(0, 0, 8), 1500, [1, 0.45, 0.2], 1.1); }
    if (Math.random() < dt * 12) { const P = g.player.pos, a = Math.random() * TAU, d = rnd(200, 1500); g.fx.add({ pos: V3(P.x + Math.cos(a) * d, 20, P.z + Math.sin(a) * d), vel: V3(0, rnd(120, 260), 0), life: 1.4, size0: 7, size1: 3, c0: [1, 0.5, 0.2, 1], fadeOut: 0.4, glow: 1, tex: 'FX_Disc' }); } }
}

// ================================================================== The Brewery: the green brew
const CASKS = [[420, -2350], [-520, -900], [700, 150], [-250, 2750], [700, 3600], [-700, -3700]], MAXB = 10, REFILL = 9;
const cask = () => ['rlcask', shape((G) => {   // a great cask on its side on a cradle, a brass tap, a tankard on the step
  const R = 62, n = 16; for (let i = 0; i < n; i++) G.surf((u, v) => { const a = (i + u * 0.95) / n * TAU, r = R + 14 * Math.sin(v * Math.PI); return [-70 + v * 140, Math.cos(a) * r, 104 + Math.sin(a) * r]; }, 0, 1, 2, 0, 1, 8, [0x8a5a34, 0x7a4e2c, 0x966640][i % 3]);
  for (const s of [-1, 1]) { const b = G.n; G.lathe([[0, 0], [R - 3, 0], [R + 2, 5]], (k) => (k ? 0x5a3820 : 0xb07a48), 18); G.place(b, { x: s * 66, z: 104, pitch: s * 90 }); }
  for (const x of [-58, -30, 30, 58]) { const b = G.n, r = R + 14 * Math.sin((x + 70) / 140 * Math.PI) + 1; G.lathe([[r, -5], [r + 3, -4], [r + 3, 4], [r, 5]], 0xd8b04a, 22, [0, 0, 0], [1, 1], true); G.place(b, { x, z: 104, pitch: 90 }); }
  for (const x of [-46, 46]) { G.box(x, 0, 14, 12, 74, 14, 0x4a3222); for (const s of [-1, 1]) { const b = G.n; G.box(0, 0, 0, 12, 10, 26, 0x5a3e2a); G.place(b, { x, y: s * 58, z: 42, roll: -s * 24 }); } }
  G.tube([[70, 0, 70], [92, 0, 70], [100, 0, 58]], 6, 0xd8b04a, { S: 8 }); G.box(88, 0, 84, 3, 3, 12, 0xd8b04a); G.box(88, 0, 98, 5, 14, 4, 0xd8b04a);
  G.box(104, 0, 12, 30, 40, 12, 0x6a4a30); G.lathe([[14, 24], [15, 26], [13, 54], [15, 56]], 0xb0b4ba, 12, [104, 0, 0]); G.tube([[104, 15, 50], [104, 28, 44], [104, 26, 32], [104, 14, 30]], 2.6, 0xb0b4ba, { S: 5 });
})];
const brewG = () => ['rlbrew', shape((G) => { G.lathe([[13, 52], [14, 58], [9, 66], [0, 68]], 0xa8ff5a, 12, [104, 0, 0]); G.tube([[100, 0, 58], [103, 0, 50]], 3.4, 0xa8ff5a, { S: 6 }); const b = G.n; G.lathe([[0, 0], [16, 0]], 0xa8ff5a, 14); G.place(b, { x: 72, z: 130, pitch: 90 }); })];
class Brew extends LevelRule {
  build() { this.n = 0; this.I = [];
    for (const [x0, y0] of CASKS) { const at = this.clear(x0, y0, 700); if (!at) continue; const i = this.I.length, a = Math.atan2(-at[1] * 0.2 - at[1], 120 - at[0]) / D2R, yaw = Math.round((at[0] > 0 ? 180 : 0) + i * 17), C = { i, x: at[0], y: at[1], at: -99, m: this.put(cask(), at[0], at[1], 0, yaw, 1.15) }; void a; C.g = this.put(brewG(), at[0], at[1], 0, yaw, 1.15, { glow: 1.1 }); this.solid(at[0], at[1], 78, 78, 200);
      const I = new Interactable(this.g, 'Quest', V(this.A.c[0] + at[0], this.A.c[1] + at[1], 0), 0, 0, -1, '', V(100, 100, 100)); I.useRadius = 270;
      I.q = { usable: () => this.on && this.t - C.at > REFILL && this.n < MAXB, prompt: () => `[F] Drink the green brew\nYou all get faster, for good. So do they.`, use: () => { if (this.t - (this.askT || -9) < 0.6) return; this.askT = this.t; this.ask([i]); } }; this.g.interactables.push(I); this.I.push(I); I.C = C; } }
  // ---- (NOTES 413) the set piece: the great vat swells and bursts, and for as long as the brew is in the air everyone is mad with it
  cxArg() { return this.stage(1000, 260); }
  cxDur() { return 26; }
  cxStart([x, y]) { if (!this.vat) { this.vat = this.group(0, 0); this.put(cask(), 0, 0, 0, 0, 3.4, { parent: this.vat }); this.vg = this.put(brewG(), 0, 0, 0, 0, 3.4, { parent: this.vat, glow: 1.2 }); } this.vat.position.copy(this.w(x, y, 0)); this.vat.rotation.y = 0.6; this.vat.visible = true; this.vb = false; this.vp = this.w(x, y, 200); this.g.fx.dust(this.vp.clone().setY(20), [0.5, 0.42, 0.3], 300); this.loud('S_Stomp', this.vp, 1.3, 0.5); this.loud('S_Tide', this.vp, 1.2, 1.3); }
  get mad() { return this.cx && this.cx.t > 2.4 ? 1 : 0; }
  cxTick(t) { if (t < 2.4) return; if (this.every('in', 3)) this.rush(9, 8); this.pour = Math.min(4, (this.pour || 0) + (this.dtl || 0.016) * 6.5 * (1 + 0.6 * (this.D.more || 0))); while (this.pour >= 1) { this.pour -= 1; if (this.g.aliveCount() < this.g.capNow()) { const S = this.g.spawnWeak(); if (S) { S.frenzyT = 9; this.D.beats.fed = Math.max(0, this.D.beats.fed || 0); } } } }
  cxFrame(dt) { this.dtl = dt; const t = this.cx.t, g = this.g; if (t < 2.4) { const k = t / 2.4; this.vat.scale.set(1 + 0.16 * k + 0.03 * Math.sin(this.t * 40) * k, 1 + 0.1 * k, 1 + 0.16 * k + 0.03 * Math.cos(this.t * 37) * k); this.vg.material.uniforms.uGlow.value = 1 + k; if (Math.random() < dt * 40) g.fx.add({ pos: this.vp.clone().add(V3(rnd(-200, 200), rnd(0, 260), rnd(-200, 200))), vel: V3(0, rnd(60, 200), 0), life: 0.8, size0: rnd(12, 30), size1: 6, c0: [0.66, 1, 0.35, 0.9], fadeOut: 0.4, glow: 1, tex: 'FX_Disc' }); return; }
    if (!this.vb) { this.vb = true; this.vat.visible = false; const p = this.vp; for (let i = 0; i < 4; i++) g.fx.explosion(p.clone().add(V3(rnd(-150, 150), rnd(-60, 200), rnd(-150, 150))), 460, [0.6, 1, 0.3], i > 1); this.chips(p, 26, [[0.48, 0.32, 0.2], [0.6, 0.42, 0.26], [0.75, 0.55, 0.25]], 900, 36); g.fx.ring(p.clone().setY(8), 1700, [0.6, 1, 0.35], 1.1); this.loud('S_Explosion', p, 1.5, 0.6); this.loud('S_Splat', p, 1.3, 0.5); g.shakeAt(p, 1100); g.player.fovKick = (g.player.fovKick || 0) + 10; if (this.host) this.each(p, 700, (E) => this.smash(E, 1, E.pos.clone().sub(p).setY(0.3).normalize())); g.hud.toast('Everyone is 35% faster', '#a8ff5a'); }
    if (Math.random() < dt * 46) { const P = g.player.pos, a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1900, s = rnd(12, 46); g.fx.add({ pos: V3(P.x + Math.cos(a) * d, rnd(10, 60), P.z + Math.sin(a) * d), vel: V3(rnd(-20, 20), rnd(90, 260), rnd(-20, 20)), life: rnd(1.2, 2), size0: s, size1: s * 1.3, c0: [0.72, 1, 0.42, 0.5], c1: [0.9, 1, 0.6, 0], fadeOut: 0.3, glow: 0.7, tex: 'FX_Ring' }); } }
  cxStop() { if (this.vat) this.vat.visible = false; }
  asked(a) { const I = this.I[a[0] | 0]; if (!I || this.t - I.C.at < REFILL - 0.5 || this.n >= MAXB || !this.on) return; this.cue('drink', [a[0] | 0, this.n + 1]); this.score(1); this.burst(this.size(20), this.w(I.C.x, I.C.y), { rate: 18, where: () => this.g.pickSpawn(false), each: (E) => { E.frenzyT = 5; } }); }
  cued(kind, a) { const I = this.I[a[0] | 0]; if (!I) return; this.n = a[1] | 0; I.C.at = this.t; const g = this.g, p = this.w(I.C.x, I.C.y, 130); g.fx.flash(p, [0.6, 1, 0.3], 420, 0.4, true); g.fx.ring(p.clone().setY(8), 520, [0.6, 1, 0.35], 0.6); this.loud('S_PowerUp', p, 1, 0.8 + this.n * 0.06); g.player.fovKick = (g.player.fovKick || 0) + 7; g.player.addShake(0.4); g.hud.toast(`Round ${this.n}: everyone is ${this.n * 7}% faster`, '#a8ff5a'); }
  // everyone's step and rate of fire, and the horde's step (player.js, enemies.js)
  hasteK() { return 0.07 * this.n + 0.35 * this.mad; }
  hordeK() { return 1 + 0.05 * this.n + 0.25 * this.mad; }
  capK() { return 1 + 0.08 * this.n; }
  fillK() { return 1 + 0.12 * this.n; }
  hud() { return { text: this.n ? `Drinks: ${this.n} of ${MAXB}` : 'The green brew', prog: this.n ? `+${this.n * 7}%` : '', frac: this.n / MAXB, how: this.n >= MAXB ? 'You can hold no more' : 'Drink from a cask: you and they speed up' }; }
  extra() { return this.n; } extraSync(n) { if (this.t > 3) this.n = n | 0; }
  frame(dt) { for (const I of this.I) { const C = I.C, k = Math.min(1, (this.t - C.at) / REFILL); C.g.visible = k >= 1; C.g.material.uniforms.uGlow.value = 0.95 + 0.3 * Math.sin(this.t * 4 + C.i); if (k >= 1 && Math.random() < dt * 3) this.g.fx.add({ pos: this.w(C.x + rnd(-40, 40), C.y + rnd(-40, 40), 190), vel: V3(0, rnd(40, 90), 0), life: 1.3, size0: rnd(5, 12), size1: 3, c0: [0.66, 1, 0.35, 0.9], fadeOut: 0.4, glow: 1, tex: 'FX_Disc' }); }
    if (this.n && Math.random() < dt * this.n * 1.5) { const P = this.g.player.pos, a = Math.random() * TAU; this.g.fx.add({ pos: V3(P.x + Math.cos(a) * 120, P.y - 60, P.z + Math.sin(a) * 120), vel: V3(0, 160, 0), life: 0.8, size0: 6, size1: 2, c0: [0.66, 1, 0.35, 0.8], fadeOut: 0.5, glow: 1, tex: 'FX_Disc' }); } }
  dispose() { super.dispose(); for (const I of this.I) { I.remove = true; I.enabled = false; } }
}

// ================================================================== The Ironworks: molten iron
const RUNS = [[[-2750, -620], [-2100, -760], [-1400, -640], [-700, -820], [0, -700], [500, -860]], [[-2750, -300], [-1900, 200], [-1100, 60], [-500, 520], [200, 420], [900, 900], [1500, 860]], [[-1400, -640], [-1200, -1500], [-600, -2000], [-100, -2700], [-300, -3500]], [[200, 420], [300, 1300], [-300, 2100], [-500, 3000], [100, 3700]]], WID = 78, DRY = 17, POUR = 13, FLOW = 1100;
const chan = (pts, hot) => { const P = []; for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 60)); for (let i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); } P.push(pts[pts.length - 1]);
  for (let it = 0; it < 6; it++) for (let i = 1; i < P.length - 1; i++) P[i] = [(P[i - 1][0] + P[i][0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + P[i][1] * 2 + P[i + 1][1]) / 4];
  return ['rlchan|' + (hot ? 1 : 0) + pts.flat().join(','), shape((G) => { const at = (i, e, z) => { const [x, y] = P[i], [xa, ya] = P[Math.max(0, i - 1)], [xb, yb] = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(xb - xa, yb - ya) || 1; return [x - (yb - ya) / L * e, y + (xb - xa) / L * e, z]; }, N = P.length - 1;
    const strip = (es, zs, cols) => { for (let j = 0; j < es.length - 1; j++) { const b = G.n; for (let i = 0; i <= N; i++) for (const q of [j, j + 1]) { const w = 1 + 0.06 * wob(i * 0.9, q); G.v(...at(i, es[q] * w, zs[q]), typeof cols[j] === 'function' ? cols[j](i, q) : cols[j]); } for (let i = 0; i < N; i++) { const a = b + i * 2; G.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } };
    if (hot) { const c = (i, q) => { const w = wob(i * 0.55, q * 2.1); return w > 0.45 ? 0xffd060 : w > 0.05 ? 0xff9420 : w > -0.45 ? 0xf86410 : 0xc83408; }; strip([-WID, -WID * 0.6, -WID * 0.2, WID * 0.2, WID * 0.6, WID], [5.4, 6.4, 7, 7, 6.4, 5.4], [c, c, c, c, c]); }
    else strip([-WID - 34, -WID - 16, -WID - 4, -WID, 0, WID, WID + 4, WID + 16, WID + 34], [3.4, 15, 15, 4.4, 4.6, 4.4, 15, 15, 3.4], [0x3a342e, 0x5a4e42, 0x2a2622, 0x1c1816, 0x1c1816, 0x2a2622, 0x5a4e42, 0x3a342e]); }), P]; };
class Molten extends LevelRule {
  build() { this.L = RUNS.map((R0, k) => { const C = chan(R0, false), H = chan(R0, true); this.put(C, 0, 0); const m = this.put(H, 0, 0, 0, 0, 1, { glow: 1.1 }); m.visible = false; const P = C[2], S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, S, m, len: S[S.length - 1], late: k < 2 ? 0 : 1.6 }; }); this.pt = DRY - 9; this.burnT = 0; }
  rest() { return this.D.nightmare ? 9 : DRY; }
  // ---- (NOTES 413) the set piece: the ladles tip. The channels run and do not stop, and iron comes down out of the gantries
  cxDur() { return 24; }
  cxTick(t) { if (this.ph !== 2) this.go(2); this.pt = Math.min(this.pt, POUR - 3); if (this.every('in', 2.4)) this.rush(15, 6); if (t > 0.8 && t < 22.5 && this.every('pour', 0.62)) this.strike('molten', Math.random() < 0.7 ? this.crowd(420) : this.around(380, 1300), 250, 1.35); }
  run(dt) { if (this.cx) { /* cxTick keeps it running */ } else if (this.ph === 0 && this.pt > this.rest()) this.go(1); else if (this.ph === 1 && this.pt > 2) this.go(2); else if (this.ph === 2 && this.pt > POUR) this.go(0);
    if (this.ph !== 2) return; this.sc = (this.sc || 0) - dt; if (this.sc > 0) return; this.sc = 0.15;
    for (const E of this.g.enemies) { if (E.dead || E.ai === 'Flyer' || E.burrowed || E.isBoss) continue; if (this.t < (E.moltT || 0) || !this.over(E.pos, 20) || E.pos.y - E.half > 60) continue; E.moltT = this.t + 5; E.applyBurn(E.maxHealth * (E.elite || E.champion ? 0.03 : 0.085), 6); this.score(1); E.frenzyT = Math.max(E.frenzyT || 0, 6); this.g.fx.fireBurst(E.feet(), 90); this.loud('S_Flame', E.pos, 0.5, 1.2); } }
  fillK() { return this.ph === 2 ? 1.6 : 1; }
  phase(ph) { const g = this.g; if (ph === 1) { g.audio.play('S_Flame', 0.9, 0.5); g.hud.toast('The furnace is tapped. Mind the channels.', '#ff9a4a'); } if (ph === 2) g.audio.play('S_Tide', 0.8, 0.6); if (ph === 0) for (const R1 of this.L) R1.m.visible = false; }
  hud() { return this.ph === 0 ? { text: 'Next pour', prog: `${Math.max(0, Math.ceil(this.rest() - this.pt))} s`, frac: Math.min(1, this.pt / this.rest()) } : { text: 'Molten iron', prog: `${Math.max(0, Math.ceil(this.ph === 1 ? POUR : POUR - this.pt))} s`, frac: this.ph === 1 ? 1 : 1 - this.pt / POUR, how: 'It sets them on fire. You too: jump it' }; }
  head(R1) { return Math.max(0, (this.pt - R1.late) * FLOW); }
  over(p, m) { const [x, y] = this.loc(p); for (const R1 of this.L) { const h = this.head(R1); for (let i = 0; i < R1.P.length && R1.S[i] <= h; i++) if (Math.abs(R1.P[i][0] - x) < 130 && Math.hypot(R1.P[i][0] - x, R1.P[i][1] - y) < WID + m) return true; } return false; }
  frame(dt) { const g = this.g, P = g.player;
    if (this.ph === 1 && Math.random() < dt * 20) { const R1 = this.L[0], p = R1.P[Math.floor(Math.random() * R1.P.length)]; g.fx.sparks(this.w(p[0], p[1], 10), V3(0, 1, 0), [1, 0.6, 0.2], 3); }
    if (this.ph !== 2) return;
    for (const R1 of this.L) { const h = this.head(R1), left = POUR - this.pt; R1.m.visible = h > 0; let i = 0; while (i < R1.S.length - 1 && R1.S[i] < h) i++; const N = R1.P.length - 1, q = R1.m.geometry; void q;
      this.draw(R1, i); R1.m.material.uniforms.uGlow.value = (0.6 + 0.12 * Math.sin(this.t * 5)) * Math.min(1, left / 2.2); const near = Math.max(1, i);
      if (i < N) { const p = this.w(R1.P[i][0], R1.P[i][1], 14); if (Math.random() < dt * 40) { g.fx.sparks(p, V3(0, 1, 0), [1, 0.7, 0.25], 4); g.fx.glowAt(p, [1, 0.5, 0.15], 260, 0.2); } }
      for (let k = 0; k < 2; k++) if (Math.random() < dt * 22) { const p = R1.P[Math.floor(Math.random() * near)], w = this.w(p[0] + rnd(-50, 50), p[1] + rnd(-50, 50), 10); if (Math.hypot(w.x - P.pos.x, w.z - P.pos.z) > 2600) continue; g.fx.add({ pos: w, vel: V3(rnd(-20, 20), rnd(120, 260), rnd(-20, 20)), life: rnd(0.4, 0.8), size0: rnd(26, 60), size1: 12, c0: [1, 0.8, 0.35, 1], c1: [1, 0.3, 0.05, 0], tex: 'FX_Flame', glow: 1 }); } }
    this.burnT -= dt; if (!P.dead && this.burnT <= 0 && P.pos.y < 130 && this.over(P.pos, -14)) { this.burnT = 0.4; P.receiveDamage(this.dmg(0.35), null, false, 0, 0, true, 'Molten iron'); g.fx.fireBurst(V3(P.pos.x, P.pos.y - 85, P.pos.z), 70); } }
  // only as much of the run as the iron has reached: five strips across, each drawn from its start
  draw(R1, i) { const g0 = R1.m.geometry; if (!R1.own) { R1.own = g0.clone(); const N = R1.P.length - 1, src = g0.index.array, out = new src.constructor(src.length); for (let k = 0, o = 0; k < N; k++) for (let j = 0; j < 5; j++) for (let q = 0; q < 6; q++) out[o++] = src[(j * N + k) * 6 + q]; R1.own.setIndex(new THREE.BufferAttribute(out, 1)); R1.m.geometry = R1.own; } R1.own.setDrawRange(0, i * 30); }
  dispose() { super.dispose(); for (const R1 of this.L) if (R1.own) R1.own.dispose(); }
}

addRules({
  market: { rule: Clock, name: 'The town clock', line: 'When the clock strikes, twice as many come for 20 seconds.', goal: [200, 'Kill while the clock strikes', 1], piece: ['Midnight', 'Last until the twelfth stroke.'] },
  brew: { rule: Brew, name: 'The green brew', line: 'Each drink makes you faster for good, and them too.', goal: [5, 'Drink the green brew'], piece: ['The great vat', 'It bursts, and everyone goes mad with it.'] },
  iron: { rule: Molten, name: 'Molten iron', line: 'Creatures that cross the iron catch fire and charge.', goal: [60, 'Set them alight on the iron', 1], piece: ['The ladles tip', 'Iron falls where the rings are.'] },
});
void ease;
