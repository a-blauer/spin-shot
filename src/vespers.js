// (NOTES 611) Father Tallow before the fight and after it, as everybody sees it.
//   From the moment the church door is open he sits at the great organ with his back to you and plays (a body of his own, nobody's enemy). When his people are down he breaks off, and turns only his head round, and then the rest of him: that is the boss (boss_tallow_ai.js).
//   The end: he folds up over the last small flame he has and shields it with his hands. One after another the lights of the choir go out. Then that one goes out too, and he runs down into a heap. It is quite dark, and quiet.
//   Then the wall behind the organ bursts, and a hand of bone as long as a cart comes in out of the night, and feels about on the floor; where it pats, the keys sound. It finds the crown that hangs there, closes round it, tears it off its chains and is gone with it.
//   Through the hole one sees a hill with stones standing on it, and a red moon.
// The host says when it starts; from there every machine moves it by the time since.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { Tallow } from './boss_tallow.js';
import { TSZ } from './tallow.js';
import { isFolk } from './folk.js';
import { BoneHand } from './marrow_hand.js';


import { shape } from './propkit.js';
import { face } from './hewn.js';
import * as P from './props_church.js';
import { FLOOR, NAVE0, ORGY, BACKY, MID, CROWNZ, keyAt } from './ch8_candle.js';

const F = FLOOR - 4, BONE = [[0.86, 0.80, 0.68], [0.74, 0.68, 0.56], [0.94, 0.90, 0.80]], STONE = [[0.50, 0.46, 0.43], [0.40, 0.37, 0.35], [0.60, 0.56, 0.52]], TIN = [[0.66, 0.68, 0.72], [0.50, 0.52, 0.56], [0.74, 0.58, 0.28]], { sin, cos, PI } = Math, mix = (a, b, k) => a + (b - a) * k;
// when what happens, in seconds from his last blow
export const VE = { out0: 0.7, out1: 3.2, puff: 3.5, sink: 3.9, burst: 6.2, done: 14.4 }; const B = VE.burst;
// the hand: [when after the burst, wrist x, y, z over the floor, the fingers' way x y z, the back's way x y z, which way it is held]
const KEY = [[0, 0, 11300, 1500, 0, -1, 0, 0, 0, 1, 'fist'], [0.34, 0, 9560, 1260, 0, -1, -0.08, 0, 0.05, 1, 'fist'], [0.80, 0, 9640, 1300, 0, -1, -0.05, 0, 0.05, 1, 'fist'], [1.25, 40, 9500, 1120, 0.02, -1, -0.10, 0, 0.1, 1, 'open'], [1.72, 420, 8900, 760, 0.16, -1, -0.16, 0, 0.1, 1, 'open'], [1.92, 440, 8820, 240, 0.16, -1, -0.03, 0, 0.1, 1, 'pat'], [2.25, 420, 8820, 250, 0.14, -1, -0.03, 0, 0.1, 1, 'pat'], [2.72, -360, 8480, 840, -0.14, -1, -0.16, 0, 0.1, 1, 'open'], [2.92, -430, 8380, 240, -0.16, -1, -0.03, 0, 0.1, 1, 'pat'], [3.30, -420, 8360, 260, -0.14, -1, -0.03, 0, 0.1, 1, 'pat'], [3.9, -60, 8000, 960, 0.0, -1, 0.16, 0, 0.1, 1, 'feel'], [4.35, 0, 7790, 1190, 0.0, -1, 0.10, 0, 0.1, 1, 'touch'], [4.75, 0, 7880, 1290, 0, -1, 0.05, 0, 0.1, 1, 'feel'], [5.15, 0, 7270, 1440, 0, -1, -0.04, 0, 0.06, 1, 'over'], [5.55, 0, 7200, 1420, 0, -1, -0.08, 0, 0.06, 1, 'grip'], [5.95, 0, 7330, 1470, 0, -1, -0.02, 0, 0.06, 1, 'grip'], [7.0, 0, 9900, 1560, 0, -1, 0.02, 0, 0.06, 1, 'grip'], [7.5, 0, 12600, 1750, 0, -1, 0.05, 0, 0.06, 1, 'grip'], [8.2, 0, 17000, 2100, 0, -1, 0.05, 0, 0.06, 1, 'grip']];
const HOLD = { fist: [[[30, 46], [78, 92, 56], [80, 94, 58], [82, 92, 58], [84, 90, 56]], 0], open: [[[-6, 10], [-10, 14, 8], [-12, 12, 8], [-10, 14, 8], [-8, 16, 10]], 1], pat: [[[8, 16], [4, 10, 6], [4, 9, 6], [4, 10, 6], [6, 12, 6]], 1.1], feel: [[[10, 20], [10, 30, 18], [18, 34, 20], [26, 38, 22], [32, 40, 24]], 0.5], touch: [[[12, 24], [-4, 6, 4], [34, 52, 30], [46, 60, 34], [52, 62, 36]], 0], over: [[[20, 10], [16, 34, 26], [14, 36, 28], [16, 36, 28], [22, 38, 28]], 0.8], grip: [[[44, 30], [40, 62, 46], [42, 64, 48], [44, 64, 48], [50, 66, 48]], 0.3] };
const moon = ['h9redmoon', shape((G) => { const D = (r, c, y) => face(G, Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 2 * PI; return [cos(a) * r, y, sin(a) * r]; }), [0, -1, 0], c); D(1120, 0xb8321c, 0); D(1060, 0xd6452a, -6); for (const [x, z, r] of [[-300, 260, 210], [260, -180, 300], [380, 420, 130], [-420, -360, 170], [40, 620, 110]]) face(G, Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI; return [x + cos(a) * r, -12, z + sin(a) * r * 0.9]; }), [0, -1, 0], 0xb43a22); G.noShade = true; })];
export class Vespers {
  constructor(R) { this.R = R; this.fin = null; this.him = null; this.b = null; this.hand = null; this.gl = []; this.t = 0; this.over_ = false; }
  get g() { return this.R.g; }
  busy() { return !!this.fin && this.fin.t < VE.done; }
  mk(p, yaw) { const g = this.g; this.b = { time: 0, hurtT: 0, feet: p.clone(), yaw3: yaw, baseScale: TSZ, parts: [] }; const Q = (this.him = new Tallow(this.b)); Q.floor = (x, z) => g.zoneZ(x, z); return Q; }
  strike(k) { if (this.him && !this.fin) this.him.strike(k); const E = this.R.foe, Q = E && E.puppet && E.puppet.actor; if (Q && Q.isTallow) Q.strike(k); }
  tick(dt) {
    const R = this.R, g = this.g; this.t += dt; if (this.gl.length) this.glows(dt); { const y = R.loc(g.player.pos)[1], on = !this.fin && !g.boss && !R.won && R.D.bossT < 0; if (g.audio.loop) g.audio.loop('S_OrgPiece', !on ? 0 : y < NAVE0 ? (R.k ? 0.22 : 0.11) : 0.34 + 0.36 * clamp((y - NAVE0) / (ORGY - NAVE0), 0, 1)); } if (this.fin) { this.endTick(dt); return; }      // (loud as he is near; through the shut door one only just hears him)
    if (g.boss || R.won) { if (this.him) { this.him.undress(); this.him = null; } return; } if (!isFolk('Tallow') || !isFolk('TalHandL')) return; if (!this.him) this.mk(R.seat.p, R.seat.yaw); const Q = this.him, b = this.b; if (g.camera.position.distanceToSquared(b.feet) > 1.2e8) { Q.quiet = true; return; } Q.quiet = false; b.time += dt; Q.seat = R.seat.hands; Q.set({ n: 'play', t: this.t }); if (Math.random() < dt * 5.5) Q.strike(Math.floor(Math.random() * 10)); Q.tick(dt); Q.glow(g);
  }
  draw(batch) { void batch; const Q = this.him; if (!Q || Q.quiet || !Q.last) return; const d = this.g.camera.position.distanceTo(this.b.feet); Q.wear(this.g.scene, null, { lod: d < 1700 ? 0 : d < 3600 ? 1 : 2 }); }
  // ================================================================ the end
  end(a, live) {
    if (this.fin) return; const R = this.R, g = this.g; R.won = true; if (this.him) { this.him.undress(); this.him = null; } if (!live) { this.fin = { t: 99 }; R.dark = 0.55; this.hole(false); R.crown.visible = false; return; }
    const E = R.boss0 || g.boss, q = R.hold(+a[0] || 0, +a[1] || MID[1], 120); g.hazards.list.forEach((H) => { if (H.kind === 'Marker') H.age = H.life + 1; }); const Q = this.mk(R.w(q[0], q[1]), +a[2] || 0); if (E && E.puppet) { const o = E.puppet.actor; if (o && o.isTallow && o.W) { o.undress(); o.B = this.b; this.him = o; o.quiet = false; E.puppet.actor = Object.assign(Q, { quiet: true, B: E.puppet }); } E.puppet.visible = false; E.remove = true; } this.him.make(); this.him.four = false; this.him.fire = 1;      // the same body goes on, so that nothing of him jumps
    this.fin = { t: 0, n: 0, k: 0 }; R.loud('S_TalDie', this.b.feet, 1.7, 1);
  }
  endTick(dt) {
    const f = this.fin, R = this.R, g = this.g; if (f.t > 60) return; const t0 = f.t, t = (f.t += dt), past = (x) => t0 < x && t >= x, Q = this.him, b = this.b;
    // ---- he, over his flame
    if (Q) { b.time += dt; Q.set({ n: 'end', t }); const n = 21, left = Math.round(n * (1 - clamp((t - 0.5) / 2.7, 0, 1))); for (let i = 0; i < n; i++) if (i >= left && i !== 13) Q.out.add(i); if (t > VE.puff) Q.out.add(13); Q.tick(dt); Q.glow(g); if (t > 9) { Q.undress(); this.him = null; } }
    if (past(VE.puff)) { const p = Q ? Q.spot('chest') : b.feet.clone(); R.loud('S_Puff', p, 1.3, 1); for (let i = 0; i < 16; i++) g.fx.add({ pos: p.clone().add(V3(rnd(-16, 16), rnd(10, 40), rnd(-16, 16))), vel: V3(rnd(-22, 22), rnd(60, 150), rnd(-22, 22)), drag: 0.5, delay: i * 0.05, life: rnd(1.2, 2.2), size0: 24, size1: 130, rot: rnd(0, 360), c0: [0.66, 0.66, 0.74, 0.5], c1: [0.6, 0.6, 0.7, 0], fadeOut: 1, tex: 'FX_Smoke' }); } if (past(VE.sink + 0.5)) R.loud('S_TalMelt', b.feet, 1.2, 0.86);
    // ---- one light after another
    R.dark = clamp((t - VE.out0) / (VE.puff + 0.2 - VE.out0), 0, 1); if (t > B + 7.5) R.dark = mix(1, 0.55, clamp((t - B - 7.5) / 2, 0, 1)); { const L = R.fires || []; const on = Math.round(L.length * (1 - clamp((t - VE.out0) / (VE.out1 - VE.out0), 0, 1))); while ((f.li ?? 0) < L.length - on) { const q = L[f.li = (f.li ?? 0)]; f.li++; q.on(false); R.loud('S_LightOut', q.p, 0.8, rnd(0.85, 1.2)); for (let i = 0; i < 5; i++) g.fx.add({ pos: q.p.clone().add(V3(rnd(-30, 30), rnd(0, 40), rnd(-30, 30))), vel: V3(rnd(-14, 14), rnd(40, 90), rnd(-14, 14)), drag: 0.4, life: rnd(1, 1.8), size0: 20, size1: 80, rot: rnd(0, 360), c0: [0.6, 0.6, 0.68, 0.4], c1: [0.6, 0.6, 0.68, 0], fadeOut: 0.9, tex: 'FX_Smoke' }); } }
    // ---- something is outside
    for (const [x, s] of [[B - 1.5, 260], [B - 0.75, 420]]) if (past(x)) { const p = R.abs(0, BACKY, F + 900); R.loud('S_GiantKnock', p, 2.2, x > B - 1 ? 0.94 : 1); g.shakeAt(g.player.pos, s); for (let i = 0; i < 14; i++) g.fx.dust(R.abs(rnd(-1600, 1600), ORGY - 300 - rnd(0, 900), F + rnd(900, 1900)), STONE[0], rnd(60, 130)); }
    if (past(B)) this.hole(true); if (t >= B) this.handTick(dt, t - B, t0 - B);
  }
  // the wall bursts, and the skull of the organ with it
  hole(live) {
    const R = this.R, g = this.g; R.skull.visible = false; R.wallB[0].visible = false; if (!R.wallB[1]) R.wallB[1] = R.piece(P.backWall(1), R.wallG); R.wallB[1].visible = true; if (!this.moon) { const G = R.grp(-500, BACKY + 15000, F + 2900); this.moon = R.piece(moon, G, 0, 0, 0, 0, 1.55, 1); this.moon.userData.noShadow = true; } this.side = live ? 0 : 1; if (!live) { this.lean(1); return; } this.sideV = 0;
    const p = R.abs(0, ORGY - 200, F + 1300); R.loud('S_WallBurst', p, 2.6, 1); g.shakeAt(g.player.pos, 1100); for (let i = 0; i < 5; i++) { const q = R.abs(rnd(-800, 800), ORGY - 260, F + rnd(500, 2200)); R.chips(q, 16, i % 2 ? BONE : TIN, 1150, 90); R.chips(q, 12, STONE, 1000, 110); } for (let i = 0; i < 30; i++) g.fx.add({ pos: R.abs(rnd(-1100, 1100), ORGY - rnd(0, 700), F + rnd(60, 2200)), vel: V3(rnd(-260, 260), rnd(-60, 240), rnd(-900, -160)), drag: 1.5, life: rnd(1.4, 2.8), size0: rnd(180, 320), size1: rnd(560, 900), rot: rnd(0, 360), c0: [0.44, 0.42, 0.46, 0.62], c1: [0.34, 0.33, 0.40, 0], fadeOut: 1.3, tex: 'FX_Smoke' });
  }
  lean(k) { this.R.sides.forEach((S, i) => { const e = i ? 1 : -1; S.rotation.set(0, e * -0.10 * k, e * -0.13 * k); S.position.set(e * 130 * k, -20 * k, 60 * k); }); }
  handTick(dt, t, t0) {
    const R = this.R, g = this.g, past = (x) => t0 < x && t >= x; if (this.side < 1) { this.sideV += dt * 4; this.side = Math.min(1, this.side + this.sideV * dt); this.lean(this.side); if (this.side >= 1) { R.loud('S_BarThud', R.abs(0, ORGY, F + 400), 1.2, 0.7); } }
    if (t > KEY[KEY.length - 1][0]) { if (this.hand) { this.hand.show(false); R.crown.visible = false; } return; } if (!this.hand) this.hand = new BoneHand(R, 1.22); const H = this.hand; let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= t) i++; const A = KEY[i], Z = KEY[i + 1], u = clamp((t - A[0]) / (Z[0] - A[0]), 0, 1), q = i === 0 || Z[10] === 'pat' && A[10] === 'open' ? u * u : i >= KEY.length - 4 ? (i === KEY.length - 4 ? u * u * (1.6 - 0.6 * u) : u) : ease(u), v = (n) => mix(A[n], Z[n], q), w = this.t, sh = 1 - ease((t - 5.6) / 0.6);
    H.W.copy(R.abs(v(1) + 16 * sin(w * 2.1) * sh, v(2) + 12 * sin(w * 1.7) * sh, F + v(3) + 14 * sin(w * 1.3) * sh)); H.d.set(v(4), v(6), v(5)); H.up.set(v(7), v(9), v(8)); H.elbow.copy(R.abs(v(1) * 0.2, v(2) + 3600, F + v(3) + 420)); const C = HOLD[A[10]], D = HOLD[Z[10]]; for (let k = 0; k < 5; k++) for (let j = 0; j < C[0][k].length; j++) H.curl[k][j] = mix(C[0][k][j], D[0][k][j], ease(u)) + (Z[10] === 'feel' || Z[10] === 'touch' ? 7 * sin(w * 5.2 + k * 1.1 + j) : 2 * sin(w * 2.6 + k)); H.spread = mix(C[1], D[1], ease(u)); H.show(true); H.tick();
    // where it pats, the keys sound, and the floor shakes
    for (const x of [1.92, 2.92]) if (past(x)) { const S = new Set(); for (let k = 0; k < 5; k++) { const p = H.tip(k), [a, b] = R.loc(p), n = keyAt(a, b); if (n >= 0) S.add(n); g.fx.dust(V3(p.x, g.zoneZ(p.x, p.z) + 10, p.z), STONE[2], 150); } for (const n of S) { R.keys.step(n, null, false); } const p = H.on(0, 500, 60); R.loud('S_HandPat', p, 2, x > 2 ? 0.94 : 1); g.shakeAt(g.player.pos, 420); g.fx.dust(V3(p.x, g.zoneZ(p.x, p.z) + 10, p.z), STONE[0], 420); }
    for (const [x, s, vol, pi] of [[0.9, 'S_HandCreak', 1.6, 1], [3.5, 'S_HandCreak', 1.4, 1.1], [4.35, 'S_CrownRing', 1.8, 1], [5.5, 'S_HandGrip', 1.8, 1], [5.95, 'S_CrownTorn', 1.9, 1], [6.5, 'S_GiantBreath', 2.4, 1]]) if (past(x)) { R.loud(s, H.on(), vol, pi); if (s === 'S_CrownTorn') { g.shakeAt(g.player.pos, 300); g.fx.sparks(R.abs(MID[0], MID[1], F + CROWNZ + 560), V3(0, 1, 0), [1, 0.8, 0.5], 26); } }
    // the crown: touched, it swings; then it goes along
    if (t > 4.35 && t < 5.5) { const k = Math.exp(-(t - 4.35) * 1.4); R.crown.rotation.set(0.30 * k * sin((t - 4.35) * 5.2), 0, 0.1 * k); } if (t >= 5.5) { if (!this.grab) { this.grab = new THREE.Matrix4().copy(H.G.matrixWorld).invert().multiply(R.crown.matrixWorld); } if (t >= 5.95) { if (!this.torn) { this.torn = true; for (let k = R.crown.children.length - 1; k > 0; k--) R.crown.children[k].visible = false; } _m.copy(H.G.matrixWorld).multiply(this.grab); _m.decompose(_p, _q, _s); R.crownG.position.set(0, 0, 0); R.crown.position.copy(_p); R.crown.quaternion.copy(_q); } }
  }
  // a light that swells and goes: asked for again in every step
  glow(p, c, s, a, T) { this.gl.push({ p: p.clone(), c, s, a, T, t: 0 }); }
  glows(dt) { for (let i = this.gl.length - 1; i >= 0; i--) { const q = this.gl[i], k = (q.t += dt) / q.T; if (k >= 1) { this.gl.splice(i, 1); continue; } this.g.fx.halo(q.p, q.c, q.s, q.a * sin(PI * Math.sqrt(k)), 0); } }
  cued(kind, a) { if (kind === 'end') { this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); this.end(a, true); return true; } return false; }
  dispose() { if (this.him) this.him.undress(); this.him = null; }
}
const _m = new THREE.Matrix4(), _p = V3(), _q = new THREE.Quaternion(), _s = V3();
