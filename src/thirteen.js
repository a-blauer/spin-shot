// (NOTES 607) What happens round the fight under the tower of level 37.
//   The tower strikes thirteen: with every stroke one of the lamps round the square turns green, at the last one the dial does. The bone between the wheels of the lock breaks, the wheels roll off, the door flies open; out he rides,
//   the horse goes up on its hind legs, and he lifts his head as high as he can, for a better look at you.
//   The riders of smoke that come when his head laughs (boss_knight_ai.js HdlHunt): they are seen here; what they do to anybody are marks on the ground like all the others.
//   And the end: his head comes off for good, and bounces away over the stones. He goes to look for it, with his arms out in front. But the horse finds it first, takes it by the handle between its teeth, and trots off with it, very
//   pleased, out through the gate of wheels; he runs after the voice. Behind them the lamps go yellow again, one after another, the clock on the tower starts, and somebody lights the windows.
// The host says when something starts; from there every machine moves it by the time since.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { Headless, SIZE, KZ, HR, REAR } from './boss_knight.js';
import { SKULL, HANDLE } from './knight.js';
import { headDo, words } from './boss_knight_ai.js';
import * as P from './props_clock.js';
import * as H8 from './props_hollow.js';
import { SQ, TOWERY, HOUSES, rimAt } from './ch8_clock.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), BRASS = [[0.78, 0.56, 0.26], [0.60, 0.42, 0.20]], BONE = [[0.90, 0.86, 0.74], [0.80, 0.75, 0.62], [0.96, 0.92, 0.82]], STONE = [0.48, 0.50, 0.58], G0 = V3(0, 0, 0);
// the thirteen strokes: the first, and how far apart. The boss is there 2.6 s after the first banner (descent.js); when he rides out, and for how long, by the clock of his coming in
const S0 = 0.25, SD = 0.30, LAST = S0 + 12 * SD, RIDE = [2.45, 4.15], UP = 4.20, FROM = TOWERY - 130, STANDS = 8640;
export const EN = { off: 0.10, feel: 0.85, seek: 2.0, horse: 1.5, bite: 0.42, lit: 3.4, clock: 5.4, done: 7.6, end: 16 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
export class Thirteen {
  constructor(R) { this.R = R; this.t = -1; this.fin = null; this.hunt = []; this.pool = []; this.rode = false; this.gl = []; }
  get g() { return this.R.g; }
  // ================================================================ where the fight is: the round of the dial inside the lamps, and the way up to it from the gate. x y, or the nearest place to it, m from the edge
  static hold(x, y, m = 0) {
    const a = 2140 - m, b = 1930 - m, dx = x - SQ[0], dy = y - SQ[1], q = Math.hypot(dx / a, dy / b); if (q <= 1) return [x, y]; const w = Math.max(40, 760 - m), rx = clamp(x, -w, w), ry = clamp(y, 3250 + m, 5600); if (rx === x && ry === y) return [x, y];
    const ex = SQ[0] + dx / q, ey = SQ[1] + dy / q, d1 = Math.hypot(x - ex, y - ey), d2 = Math.hypot(x - rx, y - ry); return d2 < d1 ? [rx, ry] : [ex, ey];
  }
  // ================================================================ thirteen
  strike() { if (this.t >= 0) return; this.t = 0; this.n = 0; }
  strokes(dt) {
    const R = this.R, g = this.g, t0 = this.t; if (t0 < 0 || t0 > 30) return; const t = (this.t += dt), past = (x) => t0 < x && t >= x, T = P.TOWER;
    while (this.n < 13 && t >= S0 + this.n * SD) { const i = this.n++; R.green = i + 1; const q = R.abs(0, TOWERY - 420, R.towerZ + T.dial); R.loud('S_TowerStrike', q, 2.6, i === 12 ? 0.84 : 1); g.shakeAt(q, 260); if (i < 12) { const f = R.fires[i]; this.glow(f.p, [0.4, 1, 0.6], 640, 0.8, 0.7); R.loud('S_LampGreen', f.p, 0.9, 0.94 + i * 0.02); } else this.dial(2); }
    if (past(LAST + 0.35)) { const p = R.abs(0, TOWERY - T.d / 2 - 50, R.towerZ + 300); if (R.lockBone) R.lockBone.visible = false; R.chips(p.clone(), 26, BONE, 620, 44); R.loud('S_JamBreak', p, 1.5, 0.94); g.shakeAt(p, 300); R.lock.forEach((L, i) => { L.v = [[150, 120], [-210, 60], [-60, 190]][i]; L.y = L.H.position.y; L.z = L.H.position.z; L.r = [0, 0, 0]; L.go = i * 0.07; }); this.locks = true; }
    if (past(LAST + 0.62)) { const p = R.abs(0, TOWERY - T.d / 2, R.towerZ + 260); R.doorGo = true; if (R.doorWall) { R.doorWall(); R.doorWall = null; } R.loud('S_DoorBurst', p, 2.2, 1); g.shakeAt(p, 700); g.fx.dust(p.clone().add(V3(0, -200, -60)), STONE, 420); for (let i = 0; i < 16; i++) g.fx.add({ pos: p.clone().add(V3(rnd(-200, 200), rnd(-200, 200), -60)), vel: V3(rnd(-160, 160), rnd(20, 160), rnd(-700, -260)), drag: 1.6, life: rnd(0.8, 1.5), size0: rnd(90, 150), size1: 260, rot: rnd(0, 360), c0: [0.20, 0.40, 0.34, 0.5], c1: [0.12, 0.24, 0.22, 0], fadeOut: 0.7, tex: 'FX_Smoke' }); }
  }
  // the wheels of the lock: down, a bounce, a roll to the side, and flat on the stones
  lockTick(dt) {
    if (!this.locks) return; const R = this.R; let live = false; for (const L of R.lock) { if (L.rest) continue; live = true; if ((L.go -= dt) > 0) continue; const r = P.LOCKR ? P.LOCKR[L.k] : 100, H = L.H; if (!L.flat) { L.v[1] -= 1500 * dt; H.position.x += L.v[0] * dt; L.y += L.v[1] * dt; L.z -= 60 * dt; if (L.y < r) { L.y = r; if (L.v[1] < -160) { R.loud('S_KniClank', R.abs(H.position.x, TOWERY + L.z, R.towerZ + 20), 0.9, rnd(0.8, 1.1)); L.v[1] *= -0.30; } else { L.v[1] = 0; L.flat = 1e-3; } } H.rotation.z -= L.v[0] / r * dt; H.position.y = L.y; H.position.z = L.z; } else { L.flat = Math.min(1, L.flat + dt * (0.5 + 3 * L.flat)); const a = L.flat * 1.5708; L.v[0] *= Math.exp(-dt * 2); H.position.x += L.v[0] * dt; H.rotation.order = 'XYZ'; H.rotation.x = -a; H.position.y = Math.max(14, r * Math.cos(a)); H.position.z = L.z - r * Math.sin(a) * 0.6; if (L.flat >= 1) { L.rest = true; R.loud('S_KniClank', R.abs(H.position.x, TOWERY + L.z, R.towerZ + 20), 0.7, 0.8); } } } if (!live) this.locks = false;
  }
  dial(k) { const R = this.R; if (R.lit) R.lit.visible = k === 1; if (R.litG) R.litG.visible = k === 2; if (R.moonlit) R.moonlit.visible = !k; }
  // ================================================================ he comes. t: the clock of his coming in
  rideIn(E, Q, t) {
    const R = this.R, g = this.g, f = E.feet(), at = R.w(0, STANDS), u = clamp((t - RIDE[0]) / (RIDE[1] - RIDE[0]), 0, 1), w = u < 0.82 ? u * 1.11 : 0.9102 + (1 - (1 - (u - 0.82) / 0.18) ** 2) * 0.0898, y = FROM + (STANDS - FROM) * w, p = R.w(0, y); Q.shift.set(p.x - f.x + (at.x - f.x) * 0, y > TOWERY - 440 ? R.towerZ + 4 - f.y : p.y - f.y, p.z - f.z); Q.quiet = t < 1.9; Q.look = null;
    for (const [x, s, v, c] of [[2.3, 'S_HrsNeigh', 1.5, 0.9], [UP, 'S_HrsNeigh', 1.7, 1.02], [UP + 0.35, 'S_KniLaugh', 2, 0.9], [UP + REAR, 'S_HrsLand', 1.6, 1]]) if (t > x && !(this.sd >= x)) { this.sd = x; g.audio.playAt(s, Q.spot('head'), v, c); if (x > UP + 1) { g.shakeAt(E.pos, 620); g.fx.dust(E.feet().add(V3(0, 10, 0)), STONE, 300); } if (x === UP + 0.35 && Q.k) Q.k.say = 1.5; }
  }
  rodeIn(E, Q) { Q.quiet = false; }
  // ================================================================ the riders. a: x z (in the world) which way (hundredths), how far, when (hundredths), how fast
  huntGo(a) { if (!Array.isArray(a) || this.hunt.length > 7) return; const [x, z, h, L, W, v] = a.map(Number), d = V3(Math.sin(h / 100), 0, Math.cos(h / 100)); this.hunt.push({ x: x || 0, z: z || 0, d, h: h / 100, L: L || 2000, W: (W || 85) / 100, v: v || 2300, t: 0, Q: null }); }
  rider() {
    let q = this.pool.find((b) => !b.on); if (!q) { if (this.pool.length > 5) return null; const B = { time: Math.random() * 9, hurtT: 0, feet: V3(0, 0, 0), yaw3: 0, baseScale: SIZE, parts: [] }, Q = new Headless(B); q = { B, Q, on: false }; Q.floor = (x, z) => this.g.zoneZ(x, z); this.pool.push(q); } q.on = true; q.fresh = 2; return q;
  }
  hunts(dt) {
    const g = this.g; if (!this.hunt.length) for (const q of this.pool) q.on = false; for (let i = this.hunt.length - 1; i >= 0; i--) {
      const H = this.hunt[i]; H.t += dt; if (H.t < H.W - 0.34) continue; const s = Math.max(-180, (H.t - H.W) * H.v), L = H.L + 200; if (!H.Q) { H.Q = this.rider(); if (!H.Q) { this.hunt.splice(i, 1); continue; } H.Q.Q.still(); g.audio.playAt('S_HuntRide', V3(H.x, g.zoneZ(H.x, H.z) + 120, H.z), 1.5, rnd(0.94, 1.06)); }
      const q = H.Q, x = H.x + H.d.x * s, z = H.z + H.d.z * s, y = g.zoneZ(x, z); q.B.time += dt; q.B.feet.set(x, y, z); q.B.yaw3 = H.h; q.Q.set({ n: 'ride', t: H.t }); q.Q.look = V3(x + H.d.x * 900, y + 150, z + H.d.z * 900); q.Q.tick(dt); q.k = clamp((s + 180) / 320, 0, 1) * clamp((L - s) / 260, 0, 1);
      H.sm = (H.sm || 0) + dt; while (H.sm > 0.022) { H.sm -= 0.022; const b = rnd(-260, 40), c = rnd(-70, 70); g.fx.add({ pos: V3(x + H.d.x * b + H.d.z * c, y + rnd(20, 380), z + H.d.z * b - H.d.x * c), vel: V3(H.d.x * 260 + rnd(-40, 40), rnd(10, 90), H.d.z * 260 + rnd(-40, 40)), drag: 1.4, life: rnd(0.45, 0.85), size0: rnd(80, 130), size1: 210, rot: rnd(0, 360), rotVel: rnd(-60, 60), c0: [0.10, 0.17, 0.17, 0.62], c1: [0.07, 0.13, 0.13, 0], fadeOut: 0.7, tex: 'FX_Smoke' }); }
      if (s > L) { q.on = false; this.hunt.splice(i, 1); }
    }
  }
  // ================================================================ the end
  end(a, live) {
    if (this.fin) return; const R = this.R, g = this.g; this.hunt.length = 0; for (const q of this.pool) q.on = false; if (!live) { this.fin = { t: 99 }; R.green = 0; this.dial(1); R.ringV = 0.35; this.windows(); if (!R.doorGo) { R.doorGo = true; R.doorA = 100; R.leaf.forEach((L) => { L.H.rotation.y = -L.e * 100 / 57.2958; }); if (R.doorWall) { R.doorWall(); R.doorWall = null; } R.lock.forEach((L) => { L.H.visible = false; }); R.lockBone.visible = false; } return; }
    const E = R.boss0 || g.boss, q = Thirteen.hold(+a[0] || 0, +a[1] || SQ[1], 260); g.hazards.list.forEach((H) => { if (H.kind === 'Marker') H.age = H.life + 1; }); this.lb = { time: 0, hurtT: 1, feet: R.w(q[0], q[1]), yaw3: +a[2] || 0, baseScale: SIZE, parts: [] }; const Q = (this.him = new Headless(this.lb)); Q.floor = (x, z) => g.zoneZ(x, z); Q.foot = true; Q.gone = true; Q.head = 'neck'; Q.make(); if (Q.k) { Q.k.head = 'neck'; Q.k.hb = 1; }
    if (E && E.puppet) { const o = E.puppet.actor; if (o && o.isKnight) { if (o.W && o.K && Q.k && o.k) { for (const k in o.k.c) Q.k.c[k] = o.k.c[k].slice(); } if (o.show) o.show(false); o.quiet = true; } E.puppet.visible = false; E.remove = true; }
    // the head goes towards the middle, where there is room for it; not where somebody stands
    const c = V3(this.lb.feet.x, 0, this.lb.feet.z), mid = R.w(0, SQ[1] - 200), d = V3(mid.x - c.x, 0, mid.z - c.z), l = d.length(); if (l > 500) d.divideScalar(l); else d.set(Math.sin(this.lb.yaw3 + 2.2), 0, Math.cos(this.lb.yaw3 + 2.2)); const at = (k) => { const p = c.clone().addScaledVector(d, k), h = Thirteen.hold(...R.loc(p), 200); return R.w(h[0], h[1]); };
    this.fin = { t: 0, d, P: [at(560), at(820), at(980), at(1060)], h: null, v: 0, mode: 'come' }; R.loud('S_KniYell', this.lb.feet, 1.7, 1.1); g.fx.sparks(this.lb.feet.clone().add(V3(0, 250, 0)), V3(0, 1, 0), [0.6, 1, 0.75], 20);
  }
  windows() { if (this.win) return; const R = this.R; this.win = HOUSES.map(([k, e, y, back, turn], i) => { const r = rimAt(e, y), d = H8.HHOUSE[k][1] / 2 + back, x = r.x + r.nx * d, yy = r.y + r.ny * d, m = R.piece(H8.houseWoke(k), R.root, 0, 0, 0, 0, 1, 1), o = R.w(x, yy); m.position.copy(o); m.quaternion.setFromEuler(_e.set(0, 0, 0)); m.rotation.y = -(r.yaw + turn) / 57.2958; m.userData.noShadow = true; m.visible = false; return { m, t: 0.6 + Math.abs(y - SQ[1]) / 1900 + (i * 7 % 5) * 0.23 }; }); }
  endTick(dt) {
    const F = this.fin; if (!F) return; const R = this.R, g = this.g; if (F.t > 60 && this.win && !this.winOn) { this.winOn = true; for (const w of this.win) w.m.visible = true; } if (F.t > 60) return; const t0 = F.t, t = (F.t += dt), past = (x) => t0 < x && t >= x, Q = this.him, b = this.lb; if (!Q) return; b.time += dt; b.hurtT = Math.max(0, b.hurtT - dt * 2.2);
    // ---- the town wakes up
    if (t > EN.lit && R.green > 0 && (F.gl = (F.gl ?? 0) - dt) <= 0) { F.gl = 0.13; R.green--; const f = R.fires[Math.min(11, R.green)]; if (f) { R.loud('S_LampGreen', f.p, 0.8, 1.35); this.glow(f.p, [1, 0.78, 0.4], 700, 0.6, 0.9); } }
    if (past(EN.clock)) { const q = R.abs(0, TOWERY - 420, R.towerZ + P.TOWER.dial); this.dial(1); this.glow(q, [1, 0.82, 0.44], 2100, 0.8, 1.5); R.loud('S_TowerStrike', q, 2.8, 1.12); R.ringV = 0.5; this.windows(); F.hand = 0; }
    if (F.hand !== undefined && F.hand < 1) { F.hand = Math.min(1, F.hand + dt / 2.6); const k = ease(F.hand); R.hands[0].rotation.z = 6.2832 * (1 + 1 / 13) * k; R.hands[1].rotation.z = 6.2832 * 13 * k; if ((F.tk = (F.tk || 0) - dt) <= 0) { F.tk = 0.11; R.loud('S_ClockTick', R.abs(0, TOWERY - 420, R.towerZ + P.TOWER.dial), 1.5, rnd(0.95, 1.05)); } if (F.hand >= 1) R.loud('S_TowerStrike', R.abs(0, TOWERY - 420, R.towerZ + P.TOWER.dial), 2.6, 1.12); }
    if (this.win) for (const w of this.win) if (!w.m.visible && t > EN.clock + w.t) { w.m.visible = true; if (Math.random() < 0.4) R.loud('S_WindowLit', w.m.position, 0.7, rnd(0.9, 1.15)); }
    if (t > EN.end + 2) { Q.quiet = true; return; }
    // ---- his head: off, bounce, bounce, and it lies there and shouts for him
    if (past(EN.off)) { Q.hop(F.P[0].x, F.P[0].y + HR * 1.1, F.P[0].z, 0.72, 430, 10); Q.hop(F.P[1].x, F.P[1].y + HR * 1.1, F.P[1].z, 0.42, 130, 10); Q.hop(F.P[2].x, F.P[2].y + HR * 1.1, F.P[2].z, 0.30, 46, 9); Q.hop(F.P[3].x, F.P[3].y + HR * 1.1, F.P[3].z, 0.42, 0, 4); }
    for (const x of [0.72, 1.14, 1.44]) if (past(EN.off + x)) { R.loud('S_KHeadHit', Q.hw, 1.4 - x * 0.4, 0.9 + x * 0.1); g.fx.dust(Q.hw.clone().add(V3(0, -30, 0)), STONE, 120); } if (t > 2.1 && F.mode !== 'gone' && (F.sy = (F.sy ?? 0) - dt) <= 0) { F.sy = rnd(1.1, 1.6); R.loud(words(), Q.hw, 1.2, rnd(0.95, 1.12)); if (Q.k) Q.k.say = 0.9; }
    // ---- the horse: out of the tower, to the head, down with its nose; and away with it
    if (past(EN.horse)) { Q.gone = false; Q.W.feet.copy(R.w(0, FROM)); Q.W.yaw3 = Math.PI; if (Q.g) Q.g.has = false; Q.velH = V3(0, 0, 0); F.h = Q.W.feet; R.loud('S_HrsNeigh', F.h, 1.3, 1.1); }
    if (F.h) {
      const H = Q.W, go = (x, z, v, turn = 3.2) => { const dx = x - H.feet.x, dz = z - H.feet.z, l = Math.hypot(dx, dz), a = wrap(Math.atan2(dx, dz) - H.yaw3); H.yaw3 += clamp(a, -turn * dt, turn * dt); F.v += clamp(v * clamp(1.2 - Math.abs(a), 0.15, 1) - F.v, -1900 * dt, 1500 * dt); const s = Math.sin(H.yaw3), c = Math.cos(H.yaw3); H.feet.x += s * F.v * dt; H.feet.z += c * F.v * dt; H.feet.y = R.loc(H.feet)[1] > TOWERY - 440 ? R.towerZ + 4 : g.zoneZ(H.feet.x, H.feet.z); Q.velH.set(s * F.v, 0, c * F.v); return l; };
      if (F.mode === 'come') {      // so that its nose is over the handle
        const p = F.P[3], dx = p.x - H.feet.x, dz = p.z - H.feet.z, l = Math.hypot(dx, dz) || 1, W = 292, tx = p.x - dx / l * W, tz = p.z - dz / l * W, r = go(tx, tz, l > 900 ? 1150 : Math.max(210, (l - W) * 3.2)); Q.horseLook = p.clone(); if (r < 34 || l < W + 10) { F.mode = 'bite'; F.bt = 0; F.v = 0; Q.velH.set(0, 0, 0); }
      } else if (F.mode === 'bite') { F.bt += dt; const a = wrap(Math.atan2(F.P[3].x - H.feet.x, F.P[3].z - H.feet.z) - H.yaw3); H.yaw3 += clamp(a, -2 * dt, 2 * dt); Q.horseDo = { n: 'bite', t: F.bt, u: 0 }; if (F.bt > EN.bite && !F.got) { F.got = true; R.loud('S_HrsSnort', H.feet, 1.2, 1.2); R.loud('S_HeadCatch', Q.hw, 1.1, 1); R.loud('S_KniYell', Q.hw, 1.2, 1.3); } if (F.bt > 1.25) { F.mode = 'off'; Q.horseDo = null; } }
      else { const [lx, ly] = R.loc(H.feet), way = ly > 5100 ? [clamp(lx, -500, 500) * 0.4, 4900] : [0, ly - 900]; const p = R.w(way[0], way[1]); go(p.x, p.z, 640, 2.4); Q.horseDo = { n: 'proud', t: t, u: 0 }; if (ly < 2500) F.mode = 'gone'; }
      if (F.got) { const m = Q.spot('mouth'), h = H.yaw3, sw = 0.24 * Math.sin(t * 8.5) * clamp(F.v / 500, 0.2, 1); Q.legs.length = 0; Q.leg = null; _q.setFromEuler(_e.set(0.1 + 0.2 * Math.sin(t * 6.3) * clamp(F.v / 500, 0, 1), h + 1.1, sw, 'YXZ')); const o = V3(HANDLE.x - SKULL.x, HANDLE.y - SKULL.y, HANDLE.z - SKULL.z).multiplyScalar(KZ).applyQuaternion(_q); Q.teeth = { p: m.sub(o), q: _q.clone() }; }
    }
    // ---- and he. He feels for it where it always was; he puts his arms out in front and runs, and then he runs after the voice
    if (t < EN.feel) Q.own = ['flinch', t]; else if (t < EN.seek) Q.own = ['where', t - EN.feel]; else {
      Q.own = ['seek', t - EN.seek]; const v = F.kv || (F.kv = { a: b.yaw3, v: 0 }), tgt = F.mode === 'off' || F.mode === 'gone' ? V3(Q.W.feet.x - Math.sin(Q.W.yaw3) * 420, 0, Q.W.feet.z - Math.cos(Q.W.yaw3) * 420) : null, w = tgt ? Math.atan2(tgt.x - b.feet.x, tgt.z - b.feet.z) : v.a + 1.5 * Math.sin(t * 1.3), l = tgt ? Math.hypot(tgt.x - b.feet.x, tgt.z - b.feet.z) : 400; v.a += clamp(wrap(w - v.a), -2.6 * dt, 2.6 * dt); v.v += clamp((tgt ? clamp(l * 1.6, 0, 760) : 330) - v.v, -1400 * dt, 1000 * dt); b.yaw3 = v.a; const p = b.feet.clone().add(V3(Math.sin(v.a) * v.v * dt, 0, Math.cos(v.a) * v.v * dt)), h = tgt ? R.loc(p) : Thirteen.hold(...R.loc(p), 180); b.feet.copy(R.w(h[0], h[1])); if (!tgt && Math.hypot(b.feet.x - p.x, b.feet.z - p.z) > 2) v.a += 2.4 * dt;
    }
    Q.look = null; Q.tick(dt); if (Q.k) for (const [, x, y, z, f] of Q.k.steps.splice(0)) g.audio.playAt('S_KniStep', V3(x, y + 6, z), 0.6 * f, rnd(0.92, 1.08)); if (Q.g && !Q.gone) for (const [, x, y, z, f] of Q.g.steps.splice(0)) { g.audio.playAt('S_HrsStep', V3(x, y + 6, z), 0.5 * f, rnd(0.92, 1.08)); g.fx.dust(V3(x, y + 8, z), STONE, 40); }
    if (F.h && (F.fx = (F.fx || 0) + dt) > 0.06) { F.fx = 0; const q = Q.spot('mane'); g.fx.add({ pos: q, vel: V3(rnd(-30, 30), rnd(80, 180), rnd(-30, 30)), life: 0.4, size0: 44, size1: 8, c0: [0.44, 1, 0.64, 1], c1: [0.10, 0.62, 0.36, 1], tex: 'FX_FlameUp', glow: 1 }); }
  }
  draw() {
    const cam = this.g.camera.position, lod = (p) => { const d = cam.distanceTo(p); return d > 5200 ? 2 : d > 2400 ? 1 : 0; }; if (this.him && this.fin && this.fin.t < EN.end + 2 && !this.him.quiet) { this.him.make(); this.him.draw(lod(this.lb.feet), ONES, 0, null); }
    for (const H of this.hunt) if (H.Q && H.Q.Q.last && H.Q.k > 0.02) H.Q.Q.draw(Math.max(1, lod(H.Q.B.feet)), [0.10 * H.Q.k, 0.17 * H.Q.k, 0.17 * H.Q.k], 0, [0.30, 1, 0.56, 0.95]);
  }
  // a light that swells and goes: asked for again in every step
  glow(p, c, s, a, T) { this.gl.push({ p: p.clone(), c, s, a, T, t: 0 }); }
  glows(dt) { for (let i = this.gl.length - 1; i >= 0; i--) { const q = this.gl[i], k = (q.t += dt) / q.T; if (k >= 1) { this.gl.splice(i, 1); continue; } this.g.fx.halo(q.p, q.c, q.s, q.a * Math.sin(Math.PI * Math.sqrt(k)), 0); } }
  tick(dt) { this.strokes(dt); this.lockTick(dt); if (this.gl.length) this.glows(dt); if (!this.g.halt.on) { this.hunts(dt); this.endTick(dt); } }
  cued(kind, a) {
    if (kind === 'strike') { this.strike(); return true; } if (kind === 'hunt') { this.huntGo(a); return true; } if (kind === 'end') { this.R.won = true; this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); this.end(a, true); return true; }
    if (kind === 'hd') { if (Array.isArray(a)) { const E = this.R.foe, Q = E && E.puppet && E.puppet.actor; headDo(Q && Q.isKnight ? Q : null, a[0], a.slice(1).map((v) => +v || 0)); } return true; } return false;
  }
  dispose() { this.pool.length = 0; }
}
const ONES = [1, 1, 1]; void _m; void G0; void BRASS;
