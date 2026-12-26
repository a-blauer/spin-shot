// (NOTES 509) Under the wing: what happens there. You have a scrap of it on your back and glide (gale.js); the whirlwinds that go round under it carry you up, and throw the
// horde about; and the horde comes down through its holes on parasols. Twice the skin hangs down to the ground and has to come off; the last knot is on the claw that holds the
// whole wing down. When that goes she lets go of the valley: the wing gets up (wingworks.js), it is day, the mills begin to turn and the kites go up.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Shafts } from './shafts.js';
import { Slab, quad } from './decks.js';
import { Wing, GATE_U } from './wingworks.js';
import { Air, Whirls, Parasols } from './gale.js';
import * as Q from './props_wing.js';
import { W, RAY, LEN, HOLES, roof, along, lerp, sst } from './wingshape.js';
import { HX, START, SIDE, OUT, POND, MILLS, REELS, PINS, CLAW, land } from './ch5_wing.js';

const DG = 57.2958, AT = [0.34, 0.67, 0.94], C3 = (h) => new THREE.Color().setHex(h, THREE.NoColorSpace), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d);
// the air beneath it, and the day when it is up
const LOW = { sky: C3(0xb4dcec), fog: C3(0x76905a), lit: V4(0.84, 0.84, 0.58, 1.04), shadow: V4(0.42, 0.50, 0.38, 0.88), start: 3400, dens: 0.000050, max: 0.58 }, DAY = { sky: C3(0x5fa9dc), fog: C3(0xd9e7de), lit: V4(1.22, 1.13, 0.92, 1.04), shadow: V4(0.44, 0.52, 0.66, 0.88), start: 5600, dens: 0.000034, max: 0.6 };
// which side of a finger's line a place is on: 0 the near one
const past = (f, x, y) => (RAY[f][0] * (y - W[1]) - RAY[f][1] * (x - W[0]) > 0 ? 1 : 0), partOf = (x, y) => past(2, x, y) + past(3, x, y);
const SINK = 1.7, BEAT = 7;   // the wing fills: how long it goes down first; how often

export class Under extends Journey {
  build() {
    const g = this.g, c = this.A.c; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.low = 0; this.day = 0; this.dt0 = 0; this.go1 = 0; this.gustT = 99; const env = (this.env = g.env);
    if (env) env.mood = (M) => { const mix = (Z, q) => { M.sky.lerp(Z.sky, q); M.fog.lerp(Z.fog, q); M.lit.lerp(Z.lit, q); M.shadow.lerp(Z.shadow, q); M.fogStart += (Z.start - M.fogStart) * q; M.fogDensity += (Z.dens - M.fogDensity) * q; M.fogMax += (Z.max - M.fogMax) * q; }; mix(LOW, this.low * (1 - this.day)); mix(DAY, this.day); }; this.off.push(() => { if (env) env.mood = null; });
    this.wing = new Wing(this); this.off.push(() => this.wing.off());
    // ---- under a roof: nobody flies out through it
    { const M = g.map; M.ceil = (x, z) => { if (this.wing.t >= 0) return null; const a = x - c[0], b = z - c[1], r = roof(a, b); return r === null ? null : r - 120 - 420 * Math.max(0, -this.wing.m.uniforms.bil.value); }; this.off.push(() => { delete M.ceil; }); }
    // ---- the two curtains, as something solid
    this.cur = [2, 3].map((f, i) => { const [x, y] = along(f, 0.5), yaw = Math.atan2(RAY[f][1], RAY[f][0]) * DG, S = new Slab(this.A.terrain, quad(x, y, LEN[f] * 1.04, 130, yaw), 3700, 4000); return { S, f, i, open: this.shut(x, y, LEN[f] * 0.52, 90, yaw), nx: -RAY[f][1] / LEN[f], ny: RAY[f][0] / LEN[f] }; }); g.phys.slabs = this.cur.map((q) => q.S); this.off.push(() => { g.phys.slabs = []; });
    this.clawW = this.wall(CLAW[0], CLAW[1], 330, 330, 1600, 0, 2);
    // ---- what the wind does
    this.whirls = new Whirls(this, POND); this.off.push(() => this.whirls.off()); this.air = new Air(this); this.off.push(() => this.air.off()); this.paras = new Parasols(this); this.off.push(() => this.paras.off());
    // ---- day through the holes
    this.shafts = new Shafts(this.root, HOLES.map(([x, y, r]) => { const z = roof(x, y), gx = x - 430, gy = y - 430; return { p: this.w(gx, gy, -30), r: r * 0.94, h: z - this.gh(gx, gy) - 20, tilt: [430, 430], a: 0.19, k: 1, on: 1 }; }), [1, 0.95, 0.74]); this.off.push(() => { for (const s of this.shafts.L) s.m.material.dispose(); });
    // ---- the mills' sails
    this.mills = MILLS.map(([x, y, a, k, s], i) => { const G = this.group(x, y, 0, a), [, hy, hz] = Q.hubAt(k), H = new THREE.Group(); H.position.set(0, hz * s, hy * s); H.scale.setScalar(s); H.rotation.z = i * 0.7; G.add(H); this.piece(Q.sails(k), H); return { H, x, y, v: 0, i, r: Q.MILL[k].R * s }; });
    // ---- pinwheels
    { const p = [0, 1, 2].map((k) => PINS.filter((q) => q[2] === k)); this.pins = p.map((L, k) => { const m = new THREE.InstancedMesh(this.geoOf(Q.pinHead(k)), this.mat(0), L.length); m.frustumCulled = false; m.userData.noShadow = true; this.root.add(m); return { m, L: L.map(([x, y], i) => ({ p: this.w(x, y, 296), x, y, a: i * 2, v: 0, yaw: i * 1.7 + k })) }; }); }
    // ---- the kites on their reels: they lie in the grass until there is wind
    const sg = new THREE.CylinderGeometry(1, 1, 1, 4, 1, true); sg.translate(0, 0.5, 0); sg.rotateX(Math.PI / 2); this.own.push(sg); const sm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.86, 0.78, 0.58) }); this.own.push(sm);
    this.kites = REELS.map(([x, y, k, h], i) => { const G = new THREE.Group(), a = i * 2.1 + 0.4, lx = x + Math.cos(a) * 230, ly = y + Math.sin(a) * 230; this.piece(Q.kite(k), G); const tail = this.piece(Q.kiteTail(k), G, 0, 0, -170); this.root.add(G); const s = new THREE.Mesh(sg, sm); s.frustumCulled = false; s.userData.noShadow = true; this.root.add(s); return { G, tail, s, h, i, a, from: this.w(x, y, 112), lie: this.w(lx, ly, 16), u: 0, yaw: i * 1.3 }; }); for (const K of this.kites) this.fly(K, 0);
    // ---- the steps
    const gate = (i) => { const C = this.cur[i], [x, y] = along(C.f, GATE_U[i]), G = (C.G = new THREE.Group()); G.position.copy(this.abs(x - C.nx * 80, y - C.ny * 80, this.gh(x, y) + 430)); this.root.add(G); const n = V3(-C.nx, 0.06, -C.ny); this.bud({ at: AT[i], on: G, p: V3(0, 0, 0), n, s: 2.1, stand: this.w(x - C.nx * 1500, y - C.ny * 1500, 90), where: 'that holds the skin down', then: 'Then shoot the knot that holds the skin down.', done: () => this.cue('rip', i) }); }; gate(0); gate(1);
    { const G = (this.clawG = new THREE.Group()); G.position.copy(this.abs(CLAW[0] - 60, CLAW[1] - 10, this.gh(...CLAW) + 520)); this.root.add(G); this.bud({ at: AT[2], last: true, on: G, p: V3(0, 0, -150), n: V3(0, 0.12, -1), s: 2.2, stand: this.w(CLAW[0] + 200, CLAW[1] - 1500, 90), where: 'on the claw', then: 'Then shoot the knot on the claw.', done: () => this.cue('end') }); } this.after = 'The wing is up.';
  }
  geoOf(pair) { const m = this.piece(pair, this.root); m.removeFromParent(); return m.geometry; }
  // the level's clock: the whirlwinds go by it, and it is the same for everybody
  clock() { return this.t + this.dt0; }
  whirling(w) { return this.won ? w.part === 2 : w.part <= this.k; }

  // ---- where people are: 0 before the first skin, 1 between them, 2 behind the second
  place(p) { return partOf(...this.loc(p)); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  spawnD() { return 2300; }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.w(...(w ? [900, 4700] : [900, -900]), 90); return this.w(...[[-300, -5600], [1000, 900], [-1600, 6300]][k], 90); }
  holdOpen() { return this.won && this.wing.t < 6.5 ? 'The portal home opens when the wing is up.' : ''; }
  behind() { return this.place(this.g.player.pos) < this.k; }
  mark() { if (this.behind()) { const w = this.place(this.g.player.pos), [x, y] = along(2 + w, GATE_U[w]); return { pos: this.w(x, y, 420), at: this.w(x + this.cur[w].nx * 900, y + this.cur[w].ny * 900, 90), text: 'Go on under the wing' }; } return this.budMark(); }
  panel() {
    if (this.behind()) return { title: 'GOAL', text: 'Go on under the wing', prog: '', frac: 0, how: 'The skin is out of the way.' };
    const P = this.budPanel(); if (P && P.text === 'Clear the horde' && this.t - this.go1 < 40) P.how = ['Hold jump in the air to glide. Jump into a whirlwind and it carries you up.', 'Shoot them off their parasols: the fall does the rest.', 'The whirlwinds take them up too. They come down hard.'][this.k]; return P;
  }

  // ================================================================ the horde: a good half of it comes down through the holes
  hole() { const Ps = this.players(), L = HOLES.filter(([x, y]) => partOf(x, y) === this.k && Math.abs(x) < HX - 300).map((q) => [q, Math.min(...Ps.map((p) => { const [a, b] = this.loc(p); return Math.hypot(a - q[0], b - q[1]); }))]).filter((q) => q[1] < 5200); if (!L.length) return null; const Z = L.filter((q) => q[1] > 700), M = Z.length ? Z : L; return M[Math.floor(Math.random() * M.length)][0]; }
  // where it wants to come down: open ground of the same part, not on top of anybody
  under(q) { const Ps = this.players(), p = Ps[Math.floor(Math.random() * Ps.length)]; for (let i = 0; i < 16; i++) { const [a, b] = p && i < 10 ? this.loc(p) : q, t = rnd(0, 6.283), d = i < 10 ? rnd(420, 1500) : rnd(0, 900), x = a + Math.cos(t) * d, y = b + Math.sin(t) * d; if (Math.hypot(x - q[0], y - q[1]) > 2400 || !land(x, y) || partOf(x, y) !== this.k) continue; const w = this.w(x, y); if (this.D.openAt(w.x, w.z)) return [x, y]; } return [q[0], q[1]]; }
  spawnAt(fly) { if (fly || this.won || Math.random() > 0.52 || this.paras.held() > 26) return null; const q = this.hole(); if (!q) return null; this.pend = q; return this.w(q[0], q[1]); }
  born(E) { const q = this.pend; this.pend = null; if (q) this.float(E, q); }
  float(E, q) { if (E.ai === 'Flyer' || E.anchored || E.isBoss || E.burrowed || E.ai === 'Totem' || E.radius > 130) return; const [tx, ty] = this.under(q), a = rnd(0, 6.283), r = q[2] * 0.45 * Math.random(); this.paras.take(E, q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, roof(q[0], q[1]) + 130, tx, ty); }
  // the set piece: the wing fills, and everything goes up
  cxTick() { if (this.won) return; if (this.every('in', 2.6)) this.burst(this.size(9), this.players()[0] || this.w(0, 7000), { rate: 14, emerge: 0.5, where: () => { const q = Math.random() < 0.5 && this.paras.held() < 26 ? this.hole() : null; this.pend = q; return q ? this.w(q[0], q[1]) : this.g.pickSpawn(false); }, each: (E) => { E.frenzyT = 5; } }); if (this.cx.t > 1.2 && this.every('gust', BEAT)) this.cue('gust'); }
  fling() {
    const g = this.g; if (this.host) for (const E of g.enemies) { if (!this.whirls.can(E) || !E.grounded) continue; E.pos.y += 4; this.whirls.drop(E, 0.14, V3(rnd(-150, 150), rnd(900, 1420), rnd(-150, 150))); E.staggerT = 2; }
    const P = g.player; if (!P.dead && partOf(...this.loc(P.pos)) === 2 && !P.chop) { P.launch(V3(0, P.grounded ? 1180 : Math.max(0, 1050 - P.vel.y), 0), false, true); P.airJumps = P.maxAirJumps(); P.timeSinceJump = 0; P.fovKick += 8; }
    const c = P.pos, fx = g.fx; for (let i = 0; i < 40; i++) { const a = rnd(0, 6.283), r = 300 + 1900 * Math.sqrt(Math.random()), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, v = rnd(1500, 2600); fx.add({ mode: 'streak', axis: V3(0, 1, 0), pos: V3(x, this.T_.H(x, z) + rnd(30, 260), z), vel: V3(0, v, 0), drag: 0.9, life: rnd(0.5, 1), size0: rnd(10, 18), size1: 4, stretch: rnd(26, 44), c0: [0.98, 1, 0.88, 0.8], c1: [0.98, 1, 0.88, 0], fadeIn: 0.06, fadeOut: 0.4 }); }
    for (let i = 0; i < 46; i++) { const a = rnd(0, 6.283), r = 2300 * Math.sqrt(Math.random()), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, y = this.T_.H(x, z), b = i % 4; fx.add({ pos: V3(x, y + 14, z), vel: V3(rnd(-90, 90), rnd(700, 1700), rnd(-90, 90)), gravity: 620, drag: 0.7, life: rnd(1.5, 2.8), size0: b ? rnd(9, 18) : rnd(120, 260), size1: b ? 8 : 340, rot: rnd(0, 360), rotVel: rnd(-260, 260), c0: b ? [[0.56, 0.68, 0.30, 1], [0.84, 0.68, 0.32, 1], [0.42, 0.58, 0.92, 1]][b - 1] : [0.86, 0.90, 0.70, 0.34], c1: b ? undefined : [0.86, 0.90, 0.70, 0], fadeOut: 0.7, tex: b ? 'FX_Disc' : 'FX_Puff' }); }
  }

  // ================================================================ what is shot
  pop(E) { if (this.host) this.paras.pop(E); else this.ask(['pop', E.id]); }
  shot(from, dir, max, dmg = 0) { const E = this.paras.hit(from, dir, max); if (E) this.pop(E); return super.shot(from, dir, max, dmg); }
  blast(at, r) { let n = 0; for (const E of this.g.enemies) if ((this.host ? E.par : E.hung) && !E.dead && n < 8 && Math.hypot(E.pos.x - at.x, E.pos.y + 200 - at.y, E.pos.z - at.z) < r + 110) { n++; this.pop(E); } super.blast(at, r); }
  asked(a) { if (!Array.isArray(a) || a[0] !== 'pop') return; const E = this.g.enemies.find((e) => e.id === a[1]); if (E && E.par && !E.dead) this.paras.pop(E); }

  // ================================================================ what everyone is told
  extra() { return [this.won ? 3 : this.k, Math.round(this.clock() * 10) / 10]; }
  extraSync(a) { if (!Array.isArray(a)) return; const d = (+a[1] || 0) - this.clock(); if (Math.abs(d) > 0.35) this.dt0 += Math.abs(d) > 3 ? d : d * 0.3; if (this.synced) return; this.synced = true; const k = a[0] | 0; if (k > 0) this.ripped(0, false); if (k > 1) this.ripped(1, false); if (k > 2) this.finish(false); }
  cued(kind, a) {
    if (kind === 'rip') { this.ripped(a | 0, true); if (this.host) this.reached(''); return; } if (kind === 'gust') { this.gustT = 0; this.loud('S_WingCreak', V3(this.g.player.pos.x, 1700, this.g.player.pos.z), 1.5, 1); return; }
    if (kind === 'end') { this.finish(true); if (this.host) this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); return; } super.cued(kind, a);
  }
  ripped(i, live) { const C = this.cur[i]; if (!C || !C.S.on) return; C.S.on = false; C.open(); this.k = Math.max(this.k, i + 1); this.go1 = this.t; this.wing.drop(i, live); if (live) { const [x, y] = along(C.f, GATE_U[i]); this.loud('S_SkinRip', this.w(x, y, 500), 1.8, 1); this.g.shakeAt(this.w(x, y, 300), 2200); C.t = 0; } else C.G.visible = false; }
  finish(live) { if (this.won) return; this.won = true; this.wing.go(live); this.clawW(); this.clawT = live ? 0 : 9; if (!live) this.clawG.visible = false; if (live) { this.loud('S_WingRise', this.w(CLAW[0], CLAW[1], 1500), 2, 1); this.g.shakeAt(this.w(...CLAW), 5200); this.g.audio.play('S_WingRise', 0.5, 1); } for (const s of this.shafts.L) s.on = 0; }

  // a kite, u of the way up its string
  fly(K, u) {
    const T = this.g.time || 0, p = K.G.position, w = ease(clamp(u * 1.1, 0, 1)), a = K.a + 0.22 * Math.sin(T * 0.4 + K.i), r = 230 + 620 * w + 90 * Math.sin(T * 0.7 + K.i * 2) * w; if (u <= 0) { p.copy(K.lie); K.G.rotation.set(-1.45, K.yaw, 0, 'YXZ'); } else { p.set(K.from.x + 620 * w + Math.cos(a) * r * (1 - 0.6 * w), lerp(K.lie.y, K.from.y + K.h, w) + 60 * Math.sin(T * 0.9 + K.i) * w, K.from.z + 380 * w + Math.sin(a) * r * (1 - 0.6 * w)); K.G.rotation.set(lerp(-1.45, 0.42 + 0.08 * Math.sin(T * 1.3 + K.i), clamp(u * 5, 0, 1)), Math.PI + Math.atan2(p.x - K.from.x, p.z - K.from.z) + 0.2 * Math.sin(T * 0.8 + K.i), 0.18 * Math.sin(T * 1.1 + K.i), 'YXZ'); K.tail.rotation.set(0.5 + 0.3 * Math.sin(T * 2.2 + K.i), 0, 0.35 * Math.sin(T * 1.9 + K.i)); }
    const s = K.s, d = p.clone().sub(K.from), l = d.length() || 1; s.position.copy(K.from); s.scale.set(1.6, 1.6, l); s.quaternion.setFromUnitVectors(V3(0, 0, 1), d.multiplyScalar(1 / l));
  }

  run(dt) { this.count(); this.budRun(); this.whirls.run(dt); this.paras.run(dt); if ((this.flT = (this.flT || 0) - dt) <= 0) { this.flT = 0.15; if (this.wing.t < 0) for (const E of this.g.enemies) if (E.ai === 'Flyer' && !E.dead) { const [x, y] = this.loc(E.pos), z = roof(x, y); if (z !== null && E.pos.y > z - 190) { E.pos.y = z - 190; if (E.vel.y > 0) E.vel.y = 0; } } } }
  frame(dt) {
    const g = this.g, T = g.time || 0, c = g.camera.position, x = c.x - this.A.c[0], y = c.z - this.A.c[1], in_ = roof(x, y) !== null, lit = in_ ? (roof(x, y - 500) === null ? 0.4 : roof(x, y - 1100) === null ? 0.75 : 1) : 0; if (!this.host) this.fr = Math.max(this.fr || 0, 0);
    this.low += (lit - this.low) * Math.min(1, dt * 1.6); this.day = this.wing.t < 0 ? 0 : sst(1, 5.5, this.wing.t);
    // the wing: it breathes; and when it fills, it goes down first
    { const U = this.wing.m.uniforms.bil, t0 = this.gustT; this.gustT = Math.min(99, t0 + dt); const t = this.gustT; let b = 0.05 * Math.sin(T * 0.5); if (t < SINK) b = -0.85 * sst(0, SINK, t); else if (t < 6) { const q = t - SINK; b = q < 0.35 ? lerp(-0.85, 1.25, ease(q / 0.35)) : 1.25 * Math.exp(-(q - 0.35) * 0.9) * Math.cos((q - 0.35) * 2.1); } U.value += (b - U.value) * (t < 6 ? 1 : Math.min(1, dt * 2)); if (t0 < SINK && t >= SINK && this.wing.t < 0) { this.fling(); this.loud('S_WingFill', V3(g.player.pos.x, 1700, g.player.pos.z), 1.9, 1); g.shakeAt(g.player.pos.clone(), 900); }
      if (t < SINK && Math.random() < dt * 30) { const a = rnd(0, 6.283), r = rnd(700, 1900), p = g.player.pos; g.fx.add({ pos: V3(p.x + Math.cos(a) * r, this.T_.H(p.x, p.z) + rnd(20, 90), p.z + Math.sin(a) * r), vel: V3(-Math.cos(a) * 420, 20, -Math.sin(a) * 420), drag: 0.6, life: 1.1, size0: rnd(70, 150), size1: 190, rot: rnd(0, 360), c0: [0.84, 0.86, 0.66, 0.30], c1: [0.84, 0.86, 0.66, 0], fadeIn: 0.2, fadeOut: 0.5, tex: 'FX_Puff' }); } }
    this.wing.frame(dt, T, T / 3.3); this.whirls.frame(dt); this.paras.frame(dt); this.air.frame(dt); this.shafts.tick(dt);
    // a knot goes with the skin it was on
    for (const C of this.cur) if (C.t !== undefined && C.G.visible) { C.t += dt; C.G.position.y += dt * 900 * C.t; if (C.t > 1.1) C.G.visible = false; } if (this.clawT !== undefined && this.clawG.visible) { this.clawT += dt; if (this.clawT > 0.5) this.clawG.position.y += dt * 700 * this.clawT; if (this.clawT > 1.6) this.clawG.visible = false; }
    // the mills and the pinwheels: by themselves only when the day has come; before that when a whirlwind goes by
    const wind = (px, py) => { let v = this.day * 1.1; for (const w of this.whirls.L) if (w.k > 0.3) { const d = Math.hypot(this.A.c[0] + px - w.x, this.A.c[1] + py - w.z); v = Math.max(v, 1.7 * clamp((1900 - d) / 1300, 0, 1)); } if (this.gustT > SINK && this.gustT < 4) v = Math.max(v, 2.4); return v; };
    for (const m of this.mills) { m.v += (wind(m.x, m.y) - m.v) * Math.min(1, dt * 0.7); m.H.rotation.z += m.v * dt; if (m.v > 0.35 && Math.hypot(c.x - this.A.c[0] - m.x, c.z - this.A.c[1] - m.y) < 3000 && (m.sT = (m.sT || 0) - dt * m.v) <= 0) { m.sT = 1.5; this.loud('S_Mill', this.w(m.x, m.y, 1000), 0.7, rnd(0.92, 1.06)); } }
    if ((this.pinT = (this.pinT || 0) - dt) <= 0) this.pinT = 0; { const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V3(1, 1, 1); for (const G of this.pins) { G.L.forEach((p, i) => { p.v += (wind(p.x, p.y) * 5 + 0.25 - p.v) * Math.min(1, dt * 1.5); p.a += p.v * dt; q.setFromEuler(e.set(0, p.yaw, p.a, 'YXZ')); M4.compose(p.p, q, s); G.m.setMatrixAt(i, M4); }); G.m.instanceMatrix.needsUpdate = true; } }
    // the kites
    if (this.won) for (const K of this.kites) { K.u = Math.min(1, K.u + dt / (4.5 + (K.i % 4)) * (this.wing.t > 3.2 + 0.25 * K.i ? 1 : 0)); if (K.u > 0) this.fly(K, K.u); }
  }
}
void OUT; void SIDE; void START;
addRules({ sporefall: { rule: Under, name: 'Under the Wing', line: 'Clear the horde, then shoot the knot.', goal: null, piece: ['The wing fills', 'Everything goes up with it, and so do you. Shoot them while they hang there.'] } });
