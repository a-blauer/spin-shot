// (NOTES 519) The Skull: the Last Stand, in her mouth. The Last Stand's own rules are descent.js's and as they were (no end, a step stronger every 46 s, the boards). What only this place has: her heart
// beats again since level 24, and its fire comes up her neck and creeps along the cracks of the bone to her teeth. When one fang is all gold, shoot it, and she bites: whatever is on her jaw
// or beside it is gone, and until she has opened again nothing gets in but through her eyes and up her neck. The horde (all six strains of it) comes up the hill and over her jaw between the teeth.
// The host says when (go): 0 it creeps up, for `arg` seconds; 1 fang `arg` is gold; 2 she bites.
import * as THREE from 'three';
import { G as U } from './render.js';
import { LevelRule, addRules, V3 } from './rules.js';
import { Mark } from './beh.js';
import { Drake } from './drake.js';
import { breath } from './ribsworks.js';
import { Skull, Eyes, Banner, Candles } from './jawworks.js';
import { CANDLES } from './ch5_jaws.js';
import * as J from './jawshape.js';

const { TAU, clamp, lerp, sst, wv, rim, RL, NT, GAPE, RIMZ, depth, beside, gape, DG, MOUND, YB } = J, rnd = (a, b) => a + Math.random() * (b - a), C3 = (h) => new THREE.Color().setHex(h, THREE.NoColorSpace), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), UP = V3(0, 1, 0);
export const FIRST = 14, FILL = 34, SNAP = 1.04, SHUT = 4.4, OPENS = 12.5, TEETH = 430, G0 = 1568, HALF = 90;     // how long the first time takes, and every other; when her jaws meet; how long they stay so; how long she takes to open; how near her teeth is too near
const MOON = V3(0.34, 0.30, 0.89), DAWN = { sky: C3(0x5d74b8), fog: C3(0xf2a878), lit: V4(1.12, 0.95, 0.84, 1.03), shadow: V4(0.50, 0.44, 0.60, 0.88) };
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Jaws extends LevelRule {
  get ownReach() { return true; }
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.bt = 1e3; this.ph = 0; this.arg = FIRST; this.last = -1; this.marks = []; this.climbs = []; this.pend = null; this.fl = 0; this.dark = 0; this.hb = 0; this.hbN = 0; this.gust = 1; this.lift = null; this.by = null;
    this.sk = new Skull(this); this.ey = new Eyes(this); this.cd = new Candles(this, CANDLES, CANDLES.map(([x, y]) => this.gh(x, y) - 70)); { const [x, y] = MOUND, z = this.gh(x, y); this.bn = new Banner(this, this.w(x - 6, y, z + 838)); }
    this.T_ = this.target({ x: 0, y: 0, z0: 0, r: 260, h: 900, hp: 1, shut: true, col: [1, 0.8, 0.35] });
    // the moon stands before her mouth; when they are shut it is dark; after a good while it gets light
    { const m = MOON.clone().normalize().multiplyScalar(1.45), w0 = U.moon.value.clone(); U.moon.value.set(m.x, m.y, m.z, 1); this.off.push(() => U.moon.value.copy(w0)); }
    const env = (this.env = g.env || (g.sky && g.sky.env)); if (env) { env.mood = (M) => { const d = this.dawn || 0, k = this.dark; if (d > 0) { M.sky.lerp(DAWN.sky, d); M.fog.lerp(DAWN.fog, d); M.lit.lerp(DAWN.lit, d); M.shadow.lerp(DAWN.shadow, d); } if (k > 0) { M.lit.x *= 1 - 0.36 * k; M.lit.y *= 1 - 0.36 * k; M.lit.z *= 1 - 0.32 * k; M.shadow.x *= 1 - 0.24 * k; M.shadow.y *= 1 - 0.22 * k; M.shadow.z *= 1 - 0.14 * k; } }; this.off.push(() => { env.mood = null; }); }
    // the little dragon
    this.dr = new Drake(this.root); this.dr.s = 2.7; this.D_ = { t: 0, br: null, h: 0, wing: 0, way: this.wayIn() }; this.off.push(() => { this.dr.off(); this.cd.dispose(); this.sk.off(); if (g.carry === this.carry_) g.carry = null; for (const m of this.marks) m.free(); this.marks = []; }); this.carry_ = (Q, dt) => this.fly(Q, dt);
    // the gold throws its shine up into the skull
    { const W = g.world, l = (this.shine = { p: this.w(0, 300, 900), c: new THREE.Color(1, 0.66, 0.30), size: 60, rad: 10500, pow: 0.22, far: 3e4, ch: -1, n: 1, top: true }); (W.lights = W.lights || []).push(l); this.off.push(() => { if (W.lights) W.lights = W.lights.filter((q) => q !== l); }); }
    if (g.audio.preload) g.audio.preload(['S_JawRoar', 'S_JawSnap', 'S_JawOpen', 'S_FangGold', 'S_FangHit', 'S_VeinRun', 'S_RimClimb', 'S_HeartBeat', 'S_DrakeWing', 'S_DrakeCry', 'S_DrakeFire', 'S_FireUp']);
  }
  gh(x, y) { return this.A.terrain ? this.A.terrain.h(x, y) : 0; }
  // ---- how far the light has come, and how wide she is open
  get charge() { return this.ph === 0 ? clamp(this.pt / Math.max(1, +this.arg || FILL), 0, 1) : this.ph === 1 ? 1 : 1 - sst(SNAP, SNAP + 0.9, this.bt); }
  gapeNow() { const t = this.bt, w = 3.4 / DG; if (t < 0.72) return GAPE + w * Math.sin(Math.PI / 2 * t / 0.72); if (t < SNAP) { const u = (t - 0.72) / (SNAP - 0.72); return lerp(GAPE + w, -0.004, u * u * u); } if (t < SNAP + 0.5) { const u = (t - SNAP) / 0.5; return 0.022 * Math.sin(Math.PI * u) * (1 - u * 0.5); } if (t < SNAP + SHUT) return 0; const u = clamp((t - SNAP - SHUT) / OPENS, 0, 1), e = lerp(u, u * u * (3 - 2 * u), 0.6); return GAPE * clamp(e + 0.007 * Math.sin(u * 46) * (1 - u), 0, 1); }
  get shut() { return this.sk.a < 0.17; }      // nothing gets over her jaw

  // ================================================================ the host
  run(dt) {
    if (this.ph === 0) { if (this.pt >= Math.max(1, +this.arg || FILL)) this.go(1, this.choose()); } else if (this.ph === 2 && this.pt > SNAP + SHUT) this.go(0, FILL); this.hops(dt);
  }
  // one that somebody can see from where they are, never the same twice, and none of the small ones in the corners
  choose() { const Ps = this.players(), L = this.sk.fangs.filter((f) => f.i !== this.last && Math.abs(2 * f.s / RL - 1) < 0.86); let best = L[0], bs = -1e9; for (const f of L) { const [x, y] = this.sk.fangAt(f.i); let s = Math.random() * 1.6 + f.l / 1500; for (const p of Ps) { const [u, v] = this.loc(p), d = Math.hypot(x - u, y - v); s -= Math.abs(d - 3000) / 4200 / Ps.length; } if (s > bs) { bs = s; best = f; } } return (this.last = best.i); }
  hurt(T, n, dir) { if (T === this.T_ && this.ph === 1 && this.pt > 0.3) { T.hp = 1; this.go(2, this.arg); return; } if (T !== this.T_) super.hurt(T, n, dir); }
  struck(T, dir, at) { super.struck(T, dir, at); this.loud('S_FangHit', at, 0.9, 1); }
  crush() {
    const by = null; let n = 0; for (const E of this.g.enemies.slice()) { if (E.dead || E.burrowed) continue; const [x, y] = this.loc(E.pos), d = depth(x, y), fly = E.ai === 'Flyer'; if (d < TEETH && y > J.RS - 250 && !(fly && E.pos.y > 900)) { this.smash(E, 1, V3(0, 1, 0), by); n++; } else if (!fly && !E.isBoss && !E.anchored && E.grounded && E.collides) { E.grounded = false; E.launch(V3(rnd(-70, 70), rnd(330, 540), rnd(-70, 70))); } }      // the rest of them leap with the coins this.kills = (this.kills || 0) + n;
  }

  // ================================================================ on every screen
  phase(ph, arg) {
    const T = this.T_; T.shut = ph !== 1; T.st = 0; T.hp = 1; if (ph === 0) { this.sk.pick(-1); if (this.bt > 900) this.bt = 900; if (this.t > 5) this.loud('S_VeinRun', this.w(0, YB - 200, 700), 0.9, 1); } if (ph === 1) { const i = clamp(arg | 0, 0, J.TOP.length - 1), f = this.sk.fangs[i], [x, y, z] = this.sk.fangAt(i); this.sk.pick(i); T.x = x; T.y = y; T.r = f.r * 1.15 + 70; T.h = f.l * 0.98; T.pos.copy(this.w(x, y, z)); this.loud('S_FangGold', T.pos, 1.5, 1); if (this.bt > 900) this.bt = 900; }
    if (ph === 2) { this.sk.pick(-1); this.bt = 0; this.hitDone = false; this.loud('S_JawRoar', this.w(0, 800, 1500), 1.8, 1); for (let i = 0; i < 16; i++) { const s = (i + 0.5) / 16 * RL, p = rim(s); this.marks.push(new Mark(this.root, 1, this.A.c[0] + p.x + p.nx * 150, this.A.c[1] + p.y + p.ny * 150, { r: RL / 32 + 60, w: TEETH - 90, yaw: Math.atan2(-p.nx, p.ny), life: SNAP, tail: 0.25, flat: true, lift: 26 })); } }
  }
  // her jaws meet
  meet() {
    const g = this.g, P = g.player; this.gust = 2.4; this.loud('S_JawSnap', this.w(0, 1500, 500), 2, 1); g.shakeAt(P.pos, 1500); if (this.host && this.on) this.crush(); const [x, y] = this.loc(P.pos), d = depth(x, y); if (!P.dead && d < TEETH && y > J.RS - 200) { const b = beside(x, y), p = rim(b.s), k = Math.min(P.health - 12, P.maxHealth * 0.45); if (k > 0) P.receiveDamage(k, null, false, 0, 0, false, 'Her teeth'); P.applyKnockback(V3(p.nx * 1150, 420, p.ny * 1150)); }
    // coins leap all over her mouth, and dust comes out of the roof
    for (let i = 0; i < 46; i++) { const a = rnd(0, TAU), r = 4300 * Math.sqrt(Math.random()), u = Math.cos(a) * r, v = 400 + Math.sin(a) * r * 1.15; if (depth(u, v) < 60) continue; const q = this.w(u, v, this.gh(u, v) + 30); if (q.distanceTo(P.pos) < 5200) this.chips(q, 5, [[1, 0.78, 0.3], [0.9, 0.62, 0.2], [1, 0.9, 0.55]], 420, 38); } for (let i = 0; i < 26; i++) { const p = rim((i + 0.5) / 26 * RL), q = this.w(p.x + p.nx * 60, p.y + p.ny * 60, 240); g.fx.dust(q, [0.62, 0.60, 0.62], 330); if (i % 2) this.chips(q, 5, [[0.86, 0.82, 0.7], [0.7, 0.65, 0.52]], 520, 34); }
  }
  frame(dt) {
    const g = this.g, time = g.time || 0, me = g.player, LS = this.D.ls; this.bt += dt; if (this.bt >= SNAP && !this.hitDone && this.bt < SNAP + 1) { this.hitDone = true; this.meet(); } if (this.bt > SNAP + SHUT && !this.opened_ && this.bt < SNAP + SHUT + 2) { this.opened_ = true; this.loud('S_JawOpen', this.w(0, 1500, 900), 1.5, 1); } if (this.bt < SNAP) this.opened_ = false;
    const a = this.gapeNow(); this.sk.set(a); this.dark += ((1 - sst(0.02, 0.24, a)) - this.dark) * Math.min(1, dt * 7); this.gust += (1 - this.gust) * Math.min(1, dt * 0.8);
    // her heart, down there: it runs up the cracks with every beat
    const ck = this.charge, per = lerp(1.9, 1.0, ck); this.hb += dt; if (this.hb > per) { this.hb = 0; this.hbN++; if (g.phase === 'Round') this.loud('S_HeartBeat', this.w(0, YB - 600, 500), 0.22 + 0.42 * ck, 0.9 + 0.12 * ck); } const beat = Math.exp(-this.hb * 3.2) + 0.6 * Math.exp(-(((this.hb - 0.30) / 0.09) ** 2)); this.fl = this.bt < SNAP ? 0.5 + 0.5 * Math.sin(this.bt * 40) : 0; this.sk.tick(dt, time, { k: ck, beat: clamp(beat, 0, 1), flash: this.fl }); this.marks = this.marks.filter((m) => m.tick(dt, time));
    const pw = LS ? LS.min : 0; this.ey.tick(dt, time, 170 + 22 * Math.min(26, pw)); this.bn.tick(dt, this.gust); this.cd.tick(dt, time, clamp(this.gust - 1.2, 0, 1)); this.dawn = LS ? sst(500, 760, LS.t) : 0; U.moon.value.w = 1 - 0.75 * this.dawn;
    this.climbing(dt); this.dragon(dt, time);
    // claws on the bone, where one is on its way over
    if ((this.clT = (this.clT || 0) - dt) <= 0) { this.clT = 0.24; let c = null, cd = 2700; for (const E of g.enemies) { const y = E.pos.y, up = y - (E._jy ?? y); E._jy = y; if (up < 30 || y > 420) continue; const d = E.pos.distanceTo(me.pos); if (d < cd) { const [a1, b1] = this.loc(E.pos); if (Math.abs(depth(a1, b1)) < 340) { cd = d; c = E; } } } if (c && Math.random() < 0.6) this.loud('S_RimClimb', c.pos, 0.7, 1); }
    // over the edge
    if (!this.lift && g.phase === 'Round' && !me.dead && !me.downed) { const [x, y] = this.loc(me.pos), f = me.pos.y - HALF, d = depth(x, y); if (!(Math.abs(x) < 900 && y < YB + 200 && y > YB - 800) && ((d < -130 && f < 60 && !me.grounded) || d < -420)) this.fetch(me); }
  }

  // ================================================================ over her jaw, in at her eyes, up her neck
  strainOf() { const n = this.D.ls ? this.D.ls.min : 0; return [5, 2, 0, 3, 4, 1][Math.floor(Math.random() * Math.min(6, 3 + n))]; }   // the whole Blight has come: three kinds of it to begin with, another with every step
  spawnD() { return 2100; }
  spawnAt(fly) {
    const Ps = this.players(); if (!Ps.length) return null; const near = (x, y) => { const p = this.w(x, y); return Math.min(...Ps.map((q) => Math.hypot(q.x - p.x, q.z - p.z))); }, r = Math.random();
    if (fly) { const s = rnd(0.08, 0.92) * RL, p = rim(s); return this.w(p.x - p.nx * 700, p.y - p.ny * 700, 900); }
    const eye = () => { const e = near(3000, -1700) > near(-3000, -1700) === Math.random() < 0.65 ? 1 : -1; this.pend = { eye: e }; const [x, y, z] = gape([e * 4250, J.EYE[1] + rnd(-500, 500), 2100], this.sk.a); return this.w(x, y, z); }, neck = () => { const x = rnd(-420, 420); this.pend = { neck: x }; return this.w(x, YB - 260, 110); };
    if (this.shut) return r < 0.72 || near(0, YB + 500) < 900 ? eye() : neck(); if (r < 0.13 && near(3000, -1700) > 700) return eye(); if (r < 0.20 && near(0, YB + 500) > 1100) return neck();
    const f = this.g.player, fw = f.dead ? null : f.forward(); let best = null, bs = -1e9; for (let q = 0; q < 14; q++) { const i = Math.floor(Math.random() * (NT - 1)), s = (i + 1) / NT * RL, p = rim(s), d = near(p.x, p.y); if (d < 620) continue; const w = this.w(p.x, p.y), back = fw ? ((w.x - f.pos.x) * fw.x + (w.z - f.pos.z) * fw.z) / (Math.hypot(w.x - f.pos.x, w.z - f.pos.z) || 1) : 1; if (back < -0.4 && d < 1200) continue; const c = -Math.abs(d - 2100) / 1100 + back * 0.4 + Math.random() * 1.5; if (c > bs) { bs = c; best = { s, p }; } } if (!best) return eye(); this.pend = { rim: best }; return this.w(best.p.x - best.p.nx * 200, best.p.y - best.p.ny * 200, -200);
  }
  born(E) { let q = this.pend; this.pend = null; if (q) { this.was = q; this.wasT = this.t; } else if (this.was && this.t - this.wasT < 0.02) q = this.was; if (!q || E.ai === 'Flyer' || E.anchored || E.isBoss) { if (E.anchored) { const p = this.w(rnd(-2600, 2600), rnd(-2400, 3600)); E.pos.x = p.x; E.pos.z = p.z; } return; } if (q.rim) this.over(E, q.rim.s); else if (q.eye) this.drop(E, q.eye); else this.up(E, q.neck); }
  free(E) { E.emerge = 0; E.stuckT = E.lostT = 0; E.collides = false; E.grounded = false; }
  over(E, s) {   // up the outside of her jaw and in between two teeth
    s += rnd(-1, 1) * Math.max(0, 200 - E.radius); const p = rim(s), top = RIMZ + 24, up = rnd(110, 210), rise = 430, v = Math.sqrt(2 * G0 * (rise + up)), t1 = (v - Math.sqrt(2 * G0 * up)) / G0, T = (v + Math.sqrt(2 * G0 * (up + top - 30))) / G0, out = 330 + E.radius + rnd(10, 60), inn = rnd(200, 420), at = this.w(p.x - p.nx * out, p.y - p.ny * out, top - rise + E.half); this.free(E); E.pos.copy(at); E.over = 2.8; E.gz = 40; E.launch(V3(0, v, 0)); E.yaw = Math.atan2(p.nx, p.ny); this.climbs.push({ E, nx: p.nx, nz: p.ny, top, a: 60 / t1, b: (inn + out - 60) / (T - t1) });
  }
  drop(E, e) { const [x, y, z] = gape([e * rnd(3900, 4300), J.EYE[1] + rnd(-620, 620), J.ROOFZ + 900], this.sk.a), tx = e * rnd(2200, 3300), ty = y + rnd(-700, 700), g1 = this.gh(tx, ty), v = rnd(200, 340), H = Math.max(200, z - g1), T = (v + Math.sqrt(v * v + 2 * G0 * H)) / G0; this.free(E); E.pos.copy(this.w(x, y, z + E.half)); E.over = T + 0.6; E.gz = g1; const vx = (tx - x) / T, vz = (ty - y) / T; E.launch(V3(vx, v, vz)); E.yaw = Math.atan2(vx, vz); this.climbs.push({ E, fall: true, vx, vz, g1, til: this.t + T + 0.5 }); }
  up(E, x) { const v = 420, T = 2 * v / G0, d = rnd(620, 980); this.free(E); E.pos.copy(this.w(x, YB - 200 - rnd(0, 200), 20 + E.half)); E.over = 1.6; E.gz = 10; const vz = d / T; E.launch(V3(x * -0.2, v, vz)); E.yaw = 0; this.climbs.push({ E, fall: true, vx: x * 0.3, vz, g1: 10, til: this.t + T + 0.3 }); }
  // somebody stands on the jaw or on a stack of coins, where they can't walk to: they jump up
  hops(dt) {
    const Ps = this.players(), S = (this.pch = this.pch || []); Ps.forEach((p, i) => { const q = S[i] || (S[i] = { y: p.y, t: 0 }), [x, y] = this.loc(p); q.t = Math.abs(p.y - q.y) < 4 && p.y - HALF - this.gh(x, y) > 110 && depth(x, y) > -340 ? q.t + dt : 0; q.y = p.y; });
    if ((this.hpT = (this.hpT || 0) - dt) > 0) return; this.hpT = 0.4; const D2 = (E, p) => Math.hypot(E.pos.x - p.x, E.pos.z - p.z);
    Ps.forEach((p, i) => { if (S[i].t < 0.9) return; for (const E of this.g.enemies.filter((q) => !q.dead && !q.isBoss && !q.anchored && q.ai !== 'Flyer' && !q.burrowed && q.grounded && q.collides && p.y - HALF - (q.pos.y - q.half) > 80 && D2(q, p) < 680).sort((a, b) => D2(a, p) - D2(b, p)).slice(0, 3)) { const f = E.pos.y - E.half, top = p.y - HALF, v = Math.sqrt(2 * G0 * (top - f + 90)), T = (v + Math.sqrt(2 * G0 * 80)) / G0, a = rnd(0, TAU), vx = (p.x + Math.cos(a) * 45 - E.pos.x) / T, vz = (p.z + Math.sin(a) * 45 - E.pos.z) / T; E.collides = false; E.grounded = false; E.launch(V3(vx, v, vz)); E.yaw = Math.atan2(vx, vz); this.climbs.push({ E, hop: true, vx, vz, top, til: this.t + T + 0.2 }); } });
  }
  climbing() {
    this.climbs = this.climbs.filter((C) => { const E = C.E; if (E.dead || E.remove) { E.collides = true; return false; } const f = E.pos.y - E.half; if (C.hop) { if (this.t > C.til || (E.vel.y < 0 && f < C.top + 46)) { E.collides = true; return false; } E.vel.x = C.vx; E.vel.z = C.vz; return true; } if (C.fall) { if (this.t > C.til || (E.vel.y < 0 && f < C.g1 + 170)) { E.collides = true; return false; } E.vel.x = C.vx; E.vel.z = C.vz; return true; } const low = E.vel.y > 0 && f < C.top; E.vel.x = C.nx * (low ? C.a : C.b); E.vel.z = C.nz * (low ? C.a : C.b); if (low) return true; const [x, y] = this.loc(E.pos); if (depth(x, y) < 70 + E.radius && this.t - (C.t0 ??= this.t) < 1.6) return true; E.collides = true; return false; });
    if (!this.host || (this.swT = (this.swT || 0) - 1) > 0) return; this.swT = 30; for (const E of this.g.enemies) { if (E.dead || E.isBoss || E.ai === 'Flyer' || this.climbs.some((c) => c.E === E)) continue; const [x, y] = this.loc(E.pos); if (depth(x, y) < -60 && !(Math.abs(x) < 900 && y < YB + 200)) this.over(E, clamp(beside(x, y).s, 300, RL - 300)); }
  }

  // ================================================================ the little dragon
  wayIn() { return { t: 0, T: 7.4, C: new THREE.CatmullRomCurve3([[1200, 13500, 3300], [900, 8200, 2300], [2300, 5200, 1500], [3300, 2400, 1250], [3500, -900, 1250], [1700, -3000, 1350], [-1900, -3000, 1350], [-3500, -900, 1250], [-3300, 2200, 1300], [-1800, 5000, 1800], [-1500, 8600, 2900], [-5200, 13500, 3600]].map(([x, y, z]) => this.w(x, y, z)), false, 'centripetal') }; }
  dragon(dt, time) {
    const S = this.D_, d = this.dr, W = d.want, F = this.lift; S.t += dt; Object.assign(W, { air: 1, flap: 0.6, glide: 0.2, crouch: 0, rear: 0, jaw: 0.1, lid: 0, brow: 0, frill: 0.5, spread: 0, puff: 0, shake: 0, coil: 0, turn: 0, v: 0, lie: 0 }); let p, v;
    if (F && F.t > 0) { p = F.c.getPoint(F.e); v = F.c.getTangent(clamp(F.e, 0.01, 0.99)); const a = Math.min(1, F.t / 0.35), at = p.clone().add(V3(0, -HALF - 6, 0)).sub(F.off || (F.off = V3(0, 250, 0))), s0 = F.o0 || (F.o0 = at.clone().add(V3(v.x * -900, -500, v.z * -900))); p = s0.clone().lerp(at, 1 - (1 - a) ** 2); W.flap = 1; W.glide = 0; S.way = null; S.a0 = null; }
    else if (S.way) { const w = S.way; w.t += dt; const u = clamp(w.t / w.T, 0, 1); p = w.C.getPointAt(u); v = w.C.getTangentAt(clamp(u, 0.002, 0.998)); W.flap = u < 0.12 ? 0.3 : 0.55; W.glide = u < 0.12 ? 0.8 : 0.3; CANDLES.forEach(([x, y], i) => { if (this.cd.want[i]) return; const c = this.w(x, y, 1300); if (Math.hypot(c.x - p.x, c.z - p.z) < 1650 && ((c.x - p.x) * v.x + (c.z - p.z) * v.z) > -200) { this.cd.light(i); S.br = { to: c, t: 0, dur: 0.42 }; this.loud('S_FireUp', c, 0.7, 1.5); } }); if (u >= 1) S.way = null; }
    else { // round and round outside, before the moon and back behind the hill
      const T = 46, a = (S.a0 ??= Math.atan2(d.pos.z - this.A.c[1] - 2000, d.pos.x - this.A.c[0])) + (S.r = (S.r || 0) + dt) / T * TAU, R = 12800 + 900 * Math.sin(S.r * 0.21), z = 3300 + 700 * Math.sin(S.r * 0.33); p = this.w(Math.cos(a) * R, 2000 + Math.sin(a) * R, z); const p2 = this.w(Math.cos(a + 0.02) * R, 2000 + Math.sin(a + 0.02) * R, z + 14 * Math.cos(S.r * 0.33)); v = p2.sub(p).normalize(); W.flap = 0.35 + 0.3 * Math.max(0, Math.sin(S.r * 0.9)); W.glide = 1 - W.flap; W.bank = -0.35;
      if ((S.bt = (S.bt ?? 9) - dt) <= 0 && Math.sin(a) > -0.2) { S.bt = rnd(9, 16); const q = this.w(Math.cos(a + 0.09) * 9300, 2000 + Math.sin(a + 0.09) * 9300, 0); const [x, y] = this.loc(q); q.y = this.gh(x, y) + 40; S.br = { to: q, t: 0, dur: 1.1 }; } }
    if (d.pos.lengthSq() < 1 || (F && F.t > 0)) d.pos.copy(p); else d.pos.lerp(p, S.way ? 1 : Math.min(1, dt * 2.2)); const y1 = Math.atan2(v.x, v.z), da = ang(y1 - d.yaw); d.yaw += da * Math.min(1, dt * 7); if (W.bank === undefined || !(!S.way && !F)) W.bank = clamp(-da * 2.6, -0.9, 0.9); W.pitch = clamp(v.y * 0.8, -0.6, 0.6);
    if (S.br) { const b = S.br; b.t += dt; W.jaw = 0.9; W.brow = 1; const h = d.pos, a = ang(Math.atan2(b.to.x - h.x, b.to.z - h.z) - d.yaw); W.gx = clamp(a, -1.4, 1.4); W.up = clamp(Math.atan2(b.to.y - h.y - 200, Math.hypot(b.to.x - h.x, b.to.z - h.z)), -1, 1); if (d.rig && b.t > 0.10) breath(this.g, d.mouth(V3()), b.to, 3, dt); if (!b.snd && b.t > 0.1) { b.snd = true; this.loud('S_DrakeFire', d.pos, 1, 0.9); } if (b.t > b.dur) S.br = null; } else { W.gx = 0; W.up = 0; }
    d.pose(dt); if (F && F.t > 0) d.seat(F.off).sub(d.pos); if (W.flap > 0.3) { const f = d.fp; if ((S.fp0 || 0) > f) this.loud('S_DrakeWing', d.pos, 0.8 * W.flap, 0.9); S.fp0 = f; } void time;
  }
  // you went over the edge: he has you
  fetch(Q) {
    const g = this.g, [x, y] = this.loc(Q.pos), b = beside(x, y), p = rim(b.s); let tx = p.x + p.nx * 1500, ty = p.y + p.ny * 1500; for (let i = 0; i < 12; i++) { const c = this.clear(tx, ty, 500); if (c) { [tx, ty] = c; break; } tx += p.nx * 200; ty += p.ny * 200; } const to = this.w(tx, ty, this.gh(tx, ty) + HALF + 6), from = Q.pos.clone(), mid = this.w(p.x + p.nx * 60, p.y + p.ny * 60, 1150), low = from.clone().add(V3(-p.nx * 260, -180, -p.ny * 260));
    this.lift = { t: 0, e: 0, dur: 2.0, from, to, c: new THREE.CatmullRomCurve3([from, low, mid.clone().lerp(low, 0.45), mid, to.clone().add(V3(0, 420, 0))], false, 'centripetal') }; g.carry = this.carry_; Q.vel.set(0, 0, 0); Q.invuln = Math.max(Q.invuln || 0, 2.4); const m = Q.maxHealth || 100; if (!g.godMode) Q.health = Math.max(Math.min(Q.health, m * 0.12), Q.health - m * 0.2); Q.hurtFlash = Math.min(1, (Q.hurtFlash || 0) + 0.5); g.audio.play('S_Hurt', 0.8, 1); g.audio.play('S_DrakeCry', 1, 1); Q.addShake(0.5); g.tip('jawFall', 'If you fall, the little dragon brings you back, but you lose 20% of your health.');
  }
  fly(Q, dt) {
    const F = this.lift; if (!F) { this.g.carry = null; return false; } F.t += dt; const u = clamp(F.t / F.dur, 0, 1); F.e = u * u * (3 - 2 * u); Q.pos.copy(F.c.getPoint(F.e)); Q.vel.set(0, 0, 0); Q.grounded = false; Q.timeSinceJump = 0.3; Q.sliding = Q.wallRunning = false; Q.dashT = 0; Q.invuln = Math.max(Q.invuln || 0, 0.5); if (u >= 1) { this.lift = null; this.g.carry = null; Q.vel.set(0, -60, 0); Q.launchedT = 0; Q.airJumps = 0; const S = this.D_; S.way = { t: 0, T: 3.2, C: new THREE.CatmullRomCurve3([this.dr.pos.clone(), this.dr.pos.clone().add(V3(0, 500, 300)), this.w(this.loc(this.dr.pos)[0] * 0.6, 7600, 2600), this.w(-3000, 12800, 3300)], false, 'centripetal') }; } return true;
  }

  // ================================================================ what the player is told
  mark() { if (this.ph !== 1) return null; const p = this.T_.pos; return { pos: p, at: p, text: 'Shoot the gold fang', kind: 'shoot' }; }
  hud() { return null; }
  panel() { if (this.ph === 1) return { title: 'GOAL', text: 'Shoot the gold fang to snap the jaws shut', prog: '', frac: 0, how: 'Everything near the teeth gets crushed, so stay away from them.' }; if (this.t < 20) return { title: 'GOAL', text: 'Survive as long as you can', prog: '', frac: 0, how: 'Watch the light in the bone. When it reaches the teeth, one fang turns gold.' }; return null; }
  extra() { return [Math.round(Math.min(900, this.bt) * 10) / 10, Math.round((+this.arg || 0) * 10) / 10]; }
  extraSync(a) { if (Array.isArray(a) && this.ph === 0 && a[1] > 0 && Math.abs(a[1] - this.arg) > 0.5 && this.t - (this.phT || -9) > 1.2) this.arg = +a[1]; if (Array.isArray(a) && Math.abs((+a[0] || 0) - Math.min(900, this.bt)) > 1.2 && this.t - (this.bsT || -9) > 1) { this.bt = +a[0] || 900; this.hitDone = this.bt > SNAP; this.bsT = this.t; } }
}
void UP; void wv;
addRules({ root: { rule: Jaws, last: true, name: 'The Skull', line: 'Survive as long as you can. When a fang turns gold, shoot it to snap the jaws shut.', goal: null, piece: null } });
