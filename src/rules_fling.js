// (NOTES 577) Flingtown: what happens there. The market first; then the padlock on the great catapult, and into the spoon: it throws you over to the stacks. There goblins come flying from the hills around, each
// with a mark where he will land; the small catapults are anybody's. In the spoon of the second great one an ogre is asleep. Shoot its padlock, and he goes through the chief's front door, and his bridge comes down.
// Behind it is the yard of Skarn, the chief, and the kennel of his wolf (boss_skarn_ai.js). When it is over the wolf has had enough of him as well.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Flings } from './flings.js';
import { Lock } from './locks.js';
import { Body3D } from './body3d.js';
import { Skarn, SIZE } from './boss_skarn.js';
import { defOf } from './kin.js';
import { G as UNI } from './render.js';
import * as B from './props_gob.js';
import * as X from './props_fling.js';
import { flames } from './village_camp.js';
import { BIG, NEST, NEST2, GATE, HINGE, KEN, YARD, FLINGERS, LOBS, FIRES, DOORS, RIDE, inside, hillOf } from './ch6_fling.js';

const DG = 57.2958, AT = [0.34, 0.68], WOOD = [[0.54, 0.38, 0.25], [0.44, 0.30, 0.20], [0.80, 0.68, 0.48]], UP_ = 86 / DG, BY = HINGE - X.DB.L, UP = V3(0, 1, 0), lerp = (a, b, t) => a + (b - a) * t;
const turnAt = (x, y, a, u, v) => { const c = Math.cos(a / DG), s = Math.sin(a / DG); return [x + u * c - v * s, y + u * s + v * c]; };
export class FlingTown extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.k = 0; this.leg = 0; this.go1 = 0; this.fires = []; this.moon0 = UNI.moon.value.clone(); this.off.push(() => { UNI.moon.value.copy(this.moon0); }); UNI.moon.value.set(0.015, 0.335, 0.95, 1);
    // ---- the engines
    this.fl = new Flings(this, { small: FLINGERS, great: [{ x: BIG[0].x, y: BIG[0].y, a: BIG[0].a, to: NEST, T: 2.35, h: 900 }, { x: BIG[1].x, y: BIG[1].y, a: BIG[1].a, to: NEST2, T: 2.1, h: 1500 }], lobs: LOBS.map(([x, y, z, a]) => [x, y, z, a]), may: (x, y, x0, y0) => { const i = hillOf(x0, y0)[0]; if (inside(i, x, y) < 330) return false; const p = this.w(x, y); return this.D.openAt(p.x, p.z); } }); this.off.push(() => this.fl.off()); this.big = this.fl.E.slice(-2);
    // ---- the bridge, pulled up; the chains it hung by, when it is down
    { const G = (this.bridge = new THREE.Group()); G.position.copy(this.abs(0, HINGE, this.gh(0, HINGE - 40) + 2)); this.root.add(G); this.piece(X.drawbridge(), G); this.ba = UP_; this.bv = 0; this.bs = 0; G.rotation.x = this.ba; this.ch = [-1, 1].map((e) => { const Q = new THREE.Group(); Q.position.copy(this.abs(e * 700, GATE.y - 60, 330)); this.root.add(Q); this.piece(X.bigChain(9), Q); Q.visible = false; return Q; });
      this.deck = this.solid(0, HINGE - X.DB.L / 2 + 20, X.DB.w - 10, X.DB.L / 2 + 30, 60, -60); this.deck.box.min.y = this.abs(0, 0, -80).y; this.deck.box.max.y = this.abs(0, 0, 4).y; this.deck.enabled = false; this.shutB = [this.wall(0, BY - 40, 1240, 90, 1500), this.wall(0, HINGE + 40, 1240, 120, 1900)]; const o = this.shut(0, HINGE - X.DB.L / 2, X.DB.w, X.DB.L / 2 - 40); this.shutB.push(o); }
    // ---- the ogre who took the spoon for a bed
    this.og = { st: 'sleep', t: 0, B: null }; this.own2 = []; g.actorDraw = (b) => this.draw(b); this.off.push(() => { g.actorDraw = null; if (this.him) this.him.undress(); });
    // ---- the steps
    const lock = (q) => ({ as: Lock, s: 1.9, chains: 3, n: V3(Math.sin(q.a / DG), 0, -Math.cos(q.a / DG)), p: this.w(...turnAt(q.x, q.y, q.a, 0, -RIDE), X.RG.z - 369), stand: this.w(...turnAt(q.x, q.y, q.a, 260, -RIDE - 900), 90) });
    this.bud({ at: AT[0], ...lock(BIG[0]), where: 'on the big catapult', then: 'Then shoot the padlock on the big catapult.', done: () => this.cue('open') });
    this.bud({ at: AT[1], ...lock(BIG[1]), ready: () => this.k >= 1, where: 'on the ogre’s catapult', then: 'Then shoot the padlock on the catapult with the ogre in it.', done: () => this.cue('ogre') });
    this.after = 'Kill the rest of the enemies.';
  }
  // ================================================================ where people are: 0 the market, 1 the stacks, 2 the yard (from the middle of the bridge on)
  place(p) { const y = this.loc(p)[1]; return y > HINGE - 300 ? 2 : y > -3700 ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed() || this.leg === 1; }
  spawnD() { return 2100; }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  holdOpen() { return this.fin && this.fin.t < 8.2 ? 'The portal home opens in a moment.' : ''; }
  get foe() { const Q = this.g.boss; return Q && !Q.dead && !Q.remove && Q.boss && Q.boss.art === 'Skarn' ? Q : null; }
  get yard() { return YARD; }
  perch() { return this.w(KEN.x, KEN.y - 120, X.KN.top + 14); }
  bossIn() { return this.w(0, 8150); }
  // where somebody who plays by himself should go (the tests' players)
  bot() {
    const k = this.k, p = this.g.player.pos, w = this.place(p), e = this.big[0]; if ((this.leg === 1 || k > 0) && w === 0) { const s = this.fl.seat(e, e.k.rest); if (e.on && !this.fl.me && Math.hypot(s.x - p.x, s.z - p.z) < 330) this.fl.get(this.g.player, e); return this.fl.me ? null : s; }
    if (this.fl.me) return null; if (w < k) return this.w(0, HINGE + 700, 90); return this.w(...[[200, -8000], [900, 300], [200, 7300]][k], 90);
  }
  mark() {
    const P = this.g.player, w = this.place(P.pos); if ((this.leg === 1 || this.k > 0) && w === 0) { if (this.fl.me && this.fl.me.e === this.big[0]) return null; const p = this.fl.seat(this.big[0], this.big[0].k.rest); return { pos: p.clone().add(V3(0, 260, 0)), at: p, text: 'Climb in' }; }
    if (this.k === 2 && w === 1) return { pos: this.w(0, HINGE, 420), at: this.w(0, HINGE + 300, 90), text: 'Cross the bridge' }; const m = this.budMark(); if (m) return m; return null;
  }
  panel() {
    const w = this.place(this.g.player.pos), E = this.foe; if ((this.leg === 1 || this.k > 0) && w === 0) return { title: 'GOAL', text: 'Climb into the big catapult', prog: '', frac: 0, how: 'It throws you over to the next hill.' }; if (this.k === 2 && w === 1) return { title: 'GOAL', text: this.bs < 2 ? 'The bridge is coming down' : 'Cross the bridge', prog: '', frac: 0, how: '' };
    if (E) return { title: 'GOAL', text: 'Skarn and Grimtooth', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.tipFor(E) }; if (this.fin) return null;
    const Q = this.budPanel(); if (Q && Q.text === 'Kill all enemies' && this.t - this.go1 < 30) Q.how = ['The small catapults launch you where you look.', 'You can shoot goblins while they’re in the air.', Q.how][this.k] || Q.how; return Q;
  }
  tipFor(E) { const n = E.act ? E.act.n : '', q = n === 'bone' ? 'Get out of the way of the bone. The wolf runs after it.' : n === 'drag' || n === 'slip' ? 'He’s dragging bombs. Shoot him while he’s off the wolf.' : ''; if (q) { this.tip = q; this.tipAt = this.t; } return this.foeT > 90 ? '' : this.tip && this.t - this.tipAt < 4 ? this.tip : this.foeT < 16 ? 'The goblin takes more damage than the wolf. His head takes the most.' : ''; }

  // ================================================================ the horde: out of the doors, and through the air
  spawnAt(fly) {
    if (fly || this.won) return null; const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], [px, py] = this.loc(p), w = this.place(p), air = this.fl.out.length, far = (x, y, d) => Ps.every((q) => { const [a, b] = this.loc(q); return Math.hypot(a - x, b - y) > d; });
    if (w > 0 && this.leg === 0 && !this.foe && air < (w === 1 ? 4 : 5) && Math.random() < (w === 1 ? 0.42 : 0.5) && this.t > (this.lobT || 0)) for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283, r = rnd(420, 1500), x = px + Math.cos(a) * r, y = py + Math.sin(a) * r; if (inside(w, x, y) < 330) continue; const q = this.w(x, y); if (!this.D.openAt(q.x, q.z)) continue; const L = this.fl.from(q); if (!L) break; this.lobT = this.t + rnd(0.5, 1.1); this.pend = { at: q, j: L.i, T: rnd(1.75, 2.15) }; return q; }
    if (Math.random() < 0.55) { const L = DOORS.filter(([x, y, i]) => i === Math.min(w, this.k) && Math.hypot(x - px, y - py) < 3600 && far(x, y, 900)); if (L.length) { const q = L[Math.floor(Math.random() * L.length)], z = this.w(q[0] + rnd(-30, 30), q[1] + rnd(-30, 30)); if (this.D.openAt(z.x, z.z)) return z; } } return null;
  }
  born(E) { const b = this.pend; this.pend = null; if (!b || E.ai === 'Flyer' || E.anchored || E.isBoss) return; if (E.radius > 80 || (E.def && ['Lump', 'Doorman', 'Lancer', 'Boar'].includes(E.def.model))) return; this.fl.send(E, b.at, b.j, b.T); }
  // the chief's horn (boss_skarn_ai.js)
  flingIn(at, T) { return this.fl.lob(at, T + 0.35); }

  // ================================================================ what everyone is told
  extra() { return [this.fin ? 3 : this.k, this.leg]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; const k = a[0] | 0; if ((a[1] | 0) === 1 || k > 0) this.open1(false); if (k > 0) this.over(false); if (k > 1) this.ogreGo(false); if (k > 2) this.end(null, false); }
  asked(a) { if (Array.isArray(a)) this.fl.asked(a); }
  cued(kind, a) {
    if (this.fl && this.fl.cued(kind, a)) return; if (kind === 'open') { this.open1(true); return; } if (kind === 'over') { this.over(true); if (this.host) this.reached(''); return; } if (kind === 'ogre') { this.ogreGo(true); return; } if (kind === 'yard') { this.k = 2; this.go1 = this.t; if (this.host) this.reached(''); return; } if (kind === 'end') { this.end(a, true); return; } super.cued(kind, a);
  }
  open1(live) { if (this.leg || this.k) return; this.leg = 1; this.big[0].on = true; this.stT = this.t; if (live) { this.loud('S_BigWind', this.big[0].G.position, 1.4, 0.8); this.g.shakeAt(this.big[0].G.position, 300); } }
  over() { if (this.k > 0) return; this.k = 1; this.leg = 0; this.go1 = this.t; this.big[0].on = true; }

  // ================================================================ the ogre: asleep; awake, for a moment; through the door
  ogreGo(live) { const O = this.og; if (O.st !== 'sleep') return; O.st = live ? 'up' : 'gone'; O.t = 0; if (!live) { this.k = 2; this.bs = 2; this.ba = 0; this.crossOpen(); } else { this.leg = 2; this.loud('S_OgreWake', this.big[1].G.position, 1.4, 1); } }
  crossOpen() { if (this.cross) return; this.cross = true; for (const f of this.shutB) f(); this.deck.enabled = true; if (this.T_.deck) this.T_.deck.on = true; this.big[1].on = true;   /* and it will throw you over as well, if you like */ for (const Q of this.ch) Q.visible = true; }
  ogre(dt) {
    const O = this.og, g = this.g; if (O.st === 'gone') return; if (!O.B) { if (!this.g.data) return; const D = this.g.data.enemies[defOf('Lump')]; O.B = new Body3D('Lump', D ? D.scale || 1.5 : 1.5, [1, 1, 1], null, 0); O.B.visible = true; O.p = V3(); O.v = V3(); O.yaw = 0; } O.t += dt; const e = this.big[1], b = O.B, past = (x) => O.t - dt < x && O.t >= x; let st = { n: 'doze', t: O.t }, v = V3(), up = false;
    if (O.st === 'sleep' || O.st === 'up') { this.fl.seat(e, e.an, O.p); O.p.y += 16; O.yaw = -e.a + Math.PI; if (O.st === 'sleep' && g.player.pos.distanceToSquared(O.p) < 1.2e7 && (O.sn = (O.sn || 1) - dt) <= 0) { O.sn = 2.9; this.loud('S_OgreSnore', O.p, 0.9, rnd(0.96, 1.04)); }
      if (O.st === 'sleep' && g.player.pos.distanceToSquared(O.p) < 2.4e7 && (O.pf = (O.pf || 0) - dt) <= 0) { O.pf = 0.9; const f = V3(Math.sin(O.yaw), 0, Math.cos(O.yaw)); g.fx.add({ pos: O.p.clone().add(V3(0, 250, 0)).addScaledVector(f, 110), vel: V3(f.x * 26, 78, f.z * 26), drag: 0.25, life: 2.1, size0: 12, size1: 52, c0: [0.94, 0.92, 0.88, 0.5], c1: [0.94, 0.92, 0.88, 0], tex: 'FX_Puff', mist: true }); }
      if (O.st === 'up') { st = { n: O.t > 0.35 ? 'held' : 'doze', t: O.t }; if (past(0.75)) { this.fl.loose(e); this.loud('S_BigFling', e.G.position, 1.5, 0.85); g.shakeAt(e.G.position, 420); } if (O.t > 0.75 && e.an >= e.k.off - 6) { O.st = 'fly'; O.t = 0; O.a = O.p.clone(); O.b = V3(this.A.c[0], this.bridge.position.y + 760, this.A.c[1] + HINGE - 130); this.loud('S_OgreFly', O.p, 1.6, 1); } } }
    else if (O.st === 'fly') { const u = clamp(O.t / 1.35, 0, 1); O.p.set(lerp(O.a.x, O.b.x, u), lerp(O.a.y, O.b.y, u) + 4 * u * (1 - u) * 650, lerp(O.a.z, O.b.z, u)); O.yaw = Math.atan2(O.b.x - O.a.x, O.b.z - O.a.z); st = { n: 'toss', t: O.t * 0.62 }; up = true; if ((O.pf -= dt) <= 0) { O.pf = 0.05; g.fx.add({ pos: O.p.clone().add(V3(0, 120, 0)), vel: V3(rnd(-20, 20), rnd(-10, 30), rnd(-20, 20)), drag: 0.6, life: 0.8, size0: 190, size1: 60, c0: [0.96, 0.90, 0.82, 0.6], c1: [0.96, 0.86, 0.78, 0], tex: 'FX_Puff', mist: true }); } if (u >= 1) { O.st = 'ride'; O.t = 0; O.h = 760; this.bs = 1; this.bv = 0.15; const p = O.p.clone(); this.loud('S_DoorCrash', p, 1.9, 1); g.shakeAt(p, 1100); g.fx.dust(p, [0.72, 0.54, 0.42], 460); this.chips(p, 22, WOOD, 760, 34); for (const s of [-1, 1]) g.fx.sparks(this.abs(s * 640, GATE.y - 80, 900), V3(0, -1, -0.4), [1, 0.85, 0.5], 12); } }
    else if (O.st === 'ride') { const r = O.h + 260 * Math.min(1, O.t), a = this.ba, c = this.bridge.position; O.p.set(c.x, c.y + Math.sin(a) * r + 30, c.z - Math.cos(a) * r - 60 * Math.sin(a)); st = { n: 'held', t: O.t }; up = true; if (this.bs === 2) { O.st = 'gone'; b.visible = false; if (this.host) { const E = g.spawnEnemy(defOf('Lump'), O.p.clone().add(V3(0, 130, 0)), false, -1, 1, 0.7, 0, false); if (E) { E.emerge = 0; E.staggerT = 0.8; } this.cue('yard'); } return; } }
    b.yaw3 = O.yaw; b.tick(dt, O.p, { vel: v, grounded: !up, stagger: false, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, digging: 0, frenzy: 0, speedRef: 300, stance: st });
  }
  bridgeTick(dt) {
    if (this.bs !== 1) { if (this.bs === 2 && !this.cross) this.crossOpen(); this.bridge.rotation.x = this.ba; for (const [i, Q] of this.ch.entries()) if (Q.visible) { Q.rotation.x = Math.PI + 0.06 * Math.sin(this.t * 1.1 + i); Q.rotation.z = 0.05 * Math.sin(this.t * 1.4 + i * 2); } return; }
    this.bv += dt * 2.6 * Math.max(0.22, Math.cos(this.ba)); this.ba -= this.bv * dt; if (this.ba <= 0) { this.ba = 0; this.bh = (this.bh || 0) + 1; const v = this.bv; this.bv = -v * 0.14; if (this.bh === 1) { const p = this.w(0, BY + 60, 20); this.loud('S_BridgeSlam', p, 1.9, 1); this.g.fx.dust(p, [0.76, 0.56, 0.44], 620); this.g.fx.dust(this.w(-400, BY + 300, 20), [0.76, 0.56, 0.44], 420); this.g.fx.dust(this.w(400, BY + 300, 20), [0.76, 0.56, 0.44], 420); this.g.shakeAt(p, 1300); this.chips(p, 16, WOOD, 620, 30); if (this.host) this.each(p, 460, (E) => { if (!E.isBoss) E.takeHit(E.maxHealth * 1.2, E.pos.clone(), V3(0, 1, 0), false); }); const P = this.g.player, [x, y] = this.loc(P.pos); if (Math.abs(x) < 640 && y > BY - 80 && y < HINGE) { P.vel.z -= 900; P.vel.y = 420; P.grounded = false; P.launchedT = 0.1; } } if (this.bh > 2) { this.bs = 2; this.ba = 0; } } this.bridge.rotation.x = Math.max(0, this.ba);
  }

  // ================================================================ the end of him: he comes off, and the wolf has something to say about the last few years
  run(dt) {
    const E = this.foe; if (this.boss0 && (this.boss0.dead || this.boss0.remove) && !this.fin) { const b = this.boss0, [x, y] = this.loc(b.pos); this.cue('end', [Math.round(x), Math.round(y), Math.round((b.puppet && b.puppet.yaw3 !== undefined ? b.puppet.yaw3 : b.yaw) * 100) / 100]); } if (E) this.boss0 = E;
    // over the gorge there is no way back, and no way after you for those who stayed: they are taken out, and others come where you are
    if (this.leg === 1 && this.players().some((p) => this.place(p) === 1)) this.cue('over'); if (this.k > 0 && (this.sw = (this.sw || 0) - dt) <= 0) { this.sw = 0.5; const low = Math.min(...this.players().map((p) => this.place(p))); if (low > 0) for (const Q of this.g.enemies) { if (Q.dead || Q.isBoss || Q.flung || this.place(Q.pos) >= 1) { Q.backT_ = 0; continue; } Q.backT_ = (Q.backT_ || 0) + 0.5; if (Q.backT_ > 4) this.g.recycle(Q); } }
  }
  end(a, live) {
    if (this.fin) return; this.fin = { t: live ? 0 : 99 }; if (!live) return; const F = this.fin; this.won = true; this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); this.g.hazards.list.forEach((H) => { if (H.kind === 'Marker') H.age = H.life + 1; });
    const E = this.boss0 || (this.g.boss && this.g.boss.boss && this.g.boss.boss.art === 'Skarn' ? this.g.boss : null), x = clamp(+a[0] || 0, YARD[0] + 200, YARD[2] - 200), y = clamp(+a[1] || 0, YARD[1] + 300, YARD[3] - 300); this.lb = { time: 0, hurtT: 0, feet: this.w(x, y), yaw3: +a[2] || 0, baseScale: SIZE }; this.him = new Skarn(this.lb); this.him.floor = (X_, Z_) => this.T_.H(X_, Z_); F.p = this.lb.feet.clone(); F.yaw = this.lb.yaw3; if (E && E.puppet) { const q = E.puppet.actor; if (q && q.show) q.show(false); if (q) q.quiet = true; if (E.puppet.feet) this.lb.feet.y = this.w(x, y).y; E.puppet.visible = false; E.remove = true; }
    F.k = V3(Math.cos(F.yaw), 0, -Math.sin(F.yaw)); F.land = F.p.clone().addScaledVector(F.k, 330).addScaledVector(V3(Math.sin(F.yaw), 0, Math.cos(F.yaw)), 60); { const [lx, ly] = this.loc(F.land); const c = this.w(clamp(lx, YARD[0] + 60, YARD[2] - 60), clamp(ly, YARD[1] + 60, YARD[3] - 60)); F.land.copy(c); } this.loud('S_SkarnYell', F.p, 1.4, 1.2);
  }
  finTick(dt) {
    const F = this.fin; if (!F || F.t > 30) return; const him = this.him, b = this.lb, g = this.g, t0 = F.t, t = (F.t += dt), past = (x) => t0 < x && t >= x; if (!him) return; b.time += dt; b.hurtT = Math.max(0, b.hurtT - dt * 3); if (past(0.02)) b.hurtT = 1; const s = SIZE * 0.72, put = (p, yaw, tip = 0) => { him.put.compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, yaw, 0, 'YXZ')), V3(s, s, s)); };
    // 0 struck, 0.45 off he goes, 1.15 on his backside. 1.9 the wolf comes round to him; 3.4 he puts his hands up; 4.0 by the seat of his trousers; shaken; and home
    const faceTo = (p, r) => { const w = Math.atan2(p.x - b.feet.x, p.z - b.feet.z), q = Math.atan2(Math.sin(w - b.yaw3), Math.cos(w - b.yaw3)); b.yaw3 += clamp(q, -r * dt, r * dt); }; const move = (d, v) => { b.feet.addScaledVector(d, v * dt); b.feet.y = this.T_.H(b.feet.x, b.feet.z); };
    let act = null; him.look = F.land; him.gaze = undefined; const ky = Math.atan2(b.feet.x - F.land.x, b.feet.z - F.land.z);
    if (t < 0.45) act = { n: 'roar', t: 0.3 + t }; else if (t < 1.1) act = { n: 'roar', t: 0.75 + (t - 0.45) }; else if (t < 1.9) act = { n: 'land', t: t - 1.1 }; else act = null;
    if (t >= 0.45 && t < 1.15) { if (!F.from) { F.from = him.spot('back').clone(); this.loud('S_WolfSnarl', b.feet, 1.2, 1); this.loud('S_SkarnFly', F.from, 1.3, 1); } const u = (t - 0.45) / 0.7; const p = V3(lerp(F.from.x, F.land.x, u), lerp(F.from.y - 60, F.land.y, u) + 4 * u * (1 - u) * 300, lerp(F.from.z, F.land.z, u)); him.where = 'own'; him.own = ['off', t - 0.45]; put(p, lerp(F.yaw, ky, u), -6.283 * u * u); }
    if (past(1.15)) { this.loud('S_SkarnPlop', F.land, 1.3, 1); g.fx.dust(F.land, [0.78, 0.56, 0.44], 220); g.shakeAt(F.land, 240); }
    if (t >= 1.15 && t < 4.0) { him.where = 'own'; him.own = ['plop', t < 2.0 ? Math.min(0.95, (t - 1.15)) : t < 3.0 ? 0.95 : 0.95 + (t - 3.0)]; him.gaze = t < 2.6 ? null : him.g ? him.spot('mouth') : null; put(F.land.clone(), ky); }
    // the wolf: round to him, slowly, nose down
    if (t >= 1.9 && t < 4.0) { faceTo(F.land, 3.2); const d = V3(F.land.x - b.feet.x, 0, F.land.z - b.feet.z), l = d.length() || 1; d.divideScalar(l); const f = V3(Math.sin(b.yaw3), 0, Math.cos(b.yaw3)), ok = f.dot(d) > 0.8; if (l > 268 && ok) move(d, 210); else if (l < 235) move(d, -160); act = t < 3.7 ? { n: 'stalk', t: t - 1.9 } : { n: 'snap', t: t - 3.7 }; if (past(2.3)) this.loud('S_WolfGrowl', b.feet, 1.2, 0.9); if (past(3.05)) this.loud('S_SkarnPlead', F.land, 1.2, 1); }
    if (past(4.0)) { this.loud('S_WolfBite', b.feet, 1.2, 1); this.loud('S_SkarnFly', F.land, 1.2, 1.15); } if (t >= 4.0) { him.where = 'mouth'; him.own = ['hang', t - 4.0]; him.gaze = null; }
    if (t >= 4.0 && t < 5.6) { act = { n: 'worry', t: t - 4.0 }; if ((F.w = (F.w || 0) - dt) <= 0) { F.w = 0.24; this.loud('S_WolfSnarl', b.feet, 0.8, rnd(0.9, 1.1)); } }
    // and off home with him, in at his own door
    if (t >= 5.6) { const door = this.w(KEN.x, KEN.y - 300), way = b.feet.z - this.A.c[1] < 8900 && Math.abs(b.feet.x - this.A.c[0]) > 260 ? this.w(KEN.x, 8850) : door; him.look = null; const f = V3(Math.sin(b.yaw3), 0, Math.cos(b.yaw3)); faceTo(way, 4.4); F.v = Math.min(880, (F.v || 0) + 1100 * dt); if (b.feet.distanceTo(door) > 60) move(f, F.v * clamp(0.3 + 0.7 * f.dot(V3(way.x - b.feet.x, 0, way.z - b.feet.z).normalize()), 0.25, 1)); else F.home = true; act = null; if (F.home && !F.bark) { F.bark = true; this.loud('S_SkarnFly', b.feet, 0.7, 0.8); } }
    him.set(act); him.tick(dt); if (him.g) for (const [, x, y, z, k] of him.g.steps.splice(0)) this.loud('S_WolfStep', V3(x, y, z), 0.5 * k, rnd(0.9, 1.1)); if (F.home || t > 14) F.t = 40;
  }
  // creatures that are nobody's enemy, drawn with the rest of them (game.js)
  draw(b) { const O = this.og, F = this.fin; if (O.B && O.st !== 'gone' && O.p && O.B.visible) O.B.draw(b.batch || b, b.fx || b, b.add || b, true); if (F && this.him && F.t < 30) { const d = this.lb.feet.distanceTo(this.g.camera.position); this.him.wear(this.g.scene, null, { lod: d > 5200 ? 2 : d > 2600 ? 1 : 0 }); } else if (F && this.him && this.him.d) this.him.show(false); }

  // nobody should get over the rails. Whoever does is put back where he stood last
  fallen() { const P = this.g.player; if (P.pos.y > this.abs(0, 0, -420).y || this.g.carry || P.dead || P.downed) return; const q = P.safeAt, k = this.k; if (q && this.place(q) <= k && hillOf(...this.loc(q))[1] > 150) P.pos.copy(q); else P.pos.copy(this.w(...[[0, -8000], [0, 200], [0, 6600]][k], 91)); P.pos.y += 30; P.vel.set(0, 0, 0); P.grounded = false; }
  // ================================================================ every frame
  frame(dt) {
    const g = this.g, c = g.camera.position, E = this.foe; if (this.host) this.count(); this.foeT = E ? (this.foeT || 0) + dt : 0; this.fl.frame(dt); this.fallen(); this.ogre(dt); this.bridgeTick(dt); if (this.fin) this.finTick(dt); for (const [i, [x, y]] of FIRES.entries()) this.flame(x, y, i === 1 ? 24 : 40, i === 1 ? 0.6 : 1, c, dt, i);
  }
  flame(x, y, z, s, c, dt, i) {
    const p = this.w(x, y, z), d = p.distanceToSquared(c), F = this.fires; let f = F[i]; if (!f) { f = F[i] = { G: new THREE.Group() }; this.root.add(f.G); f.L = [[46, 104, 1, 0], [34, 78, 2, 2.2], [26, 60, 3, 4.1]].map(([r, h, k, a]) => { const [kk, b] = flames(r, h, k), m = this.piece([kk, b], f.G, 0, 0, 0, a * 57, s, 1.15); m.userData.noShadow = true; return { m, a }; }); f.G.position.copy(this.w(x, y, z - 34)); }
    f.G.visible = d < 6.4e7; if (d > 2.6e7) return; const T = this.t, fx = this.g.fx; f.L.forEach((q, k) => { const u = T * (5.2 + k * 1.3) + i * 2.1 + k * 1.7; q.m.scale.set(s * (1 + 0.10 * Math.sin(u * 1.3)), s * (1 + 0.20 * Math.sin(u) + 0.08 * Math.sin(u * 2.7)), s * (1 + 0.10 * Math.cos(u * 1.1))); q.m.rotation.y = q.a + 0.35 * Math.sin(u * 0.6); q.m.rotation.z = 0.10 * Math.sin(u * 0.9); });
    if (Math.random() < dt * 5) fx.add({ pos: p.clone().add(V3(rnd(-20, 20), 50 * s, rnd(-20, 20))), vel: V3(rnd(-10, 60), rnd(140, 320), rnd(-30, 30)), drag: 0.2, life: rnd(0.9, 1.9), size0: rnd(4, 8), size1: 2, c0: [1, 0.72, 0.3, 1], c1: [1, 0.35, 0.1, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 });
  }
}
void B; void UP;
addRules({ fling: { rule: FlingTown, name: 'Flingtown', line: 'Kill all enemies, then shoot the padlock.', goal: null, piece: ['Skarn and Grimtooth', 'The chief of Flingtown, on his giant wolf.'] } });
