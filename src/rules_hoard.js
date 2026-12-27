// (NOTES 507) The dragon's hoard: what happens in it. You ride the great stones (balls.js); her tail lifts out of the way, and her paw opens, when what holds them is shot; some
// of the chests are alive (hoardworks.js). On a stack of coins sits a king, all of gold. He does not move when somebody looks. When nobody does he is somewhere else, a
// little nearer; and in the middle of it all he is there, with his hammer (boss_gilt_ai.js). When he is down there is one egg that is still warm.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { toonMaterial } from './render.js';
import { stone } from './stone.js';
import { Balls } from './balls.js';
import { Tail, Paw, Mimic, Wound, gild, giltMat, spray } from './hoardworks.js';
import { Gilded, S3 } from './boss_gilt.js';
import { Kingworks } from './kingworks.js';
import * as H from './props_hoard.js';
import * as D from './props_dragon.js';
import { HX, GATE, TAIL, PAW, SIDE, GAP, ARCH, RIM, NEST, HOOPS, PEG, BALLS, BUMPS, MIMICS, THIEVES } from './ch5_hoard.js';

const DG = 57.2958, UP = V3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(), CH = [[1, 0.78, 0.30], [0.86, 0.56, 0.18], [1, 0.9, 0.6], [0.5, 0.2, 0.12]], DUST = [0.86, 0.68, 0.36];
// where he stands about when nobody looks: before her paw; and under it
const SPOTS = [[], [[-2400, -1700], [2500, -500], [-2100, 850], [600, 350], [3000, -2050], [-600, -900], [2300, 1100]], [[-640, 6200], [-2700, 6500], [2700, 5400], [-4300, 4800], [4200, 7000], [-700, 8000], [1500, 4050]]];
const ORDER = [8, 0, 3, 6, 11, 2, 5, 9, 13, 4, 1, 10, 7, 12];   // which piece of his gold goes when

export class Hoard extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.k = 0; this.go1 = 0; this.bits = [];
    // ---- the rings: those outside her paw stand as they were put; the six under it are his to throw, and the sceptre among them
    this.hoops = HOOPS.map(([x, y, a, part], i) => ({ i, x, y, a: a / DG, on: true, part })); this.hoops6 = this.hoops.filter((h) => h.part === 2); this.hoops6.forEach((h, i) => { h.i = i; h.G = this.group(h.x, h.y, 0, h.a * DG); this.piece(H.bigRing(i % 4), h.G); h.far = (p) => Math.hypot(this.A.c[0] + h.x - p.x, this.A.c[1] + h.y - p.z); });
    this.peg = { x: PEG[0], y: PEG[1], busy: 0, G: this.group(PEG[0], PEG[1], 0) }; this.piece(H.sceptre(), this.peg.G);
    this.kw = new Kingworks(this); this.off.push(() => this.kw.off()); this.tail = new Tail(this); this.paw = new Paw(this); this.wound = new Wound(this); this.mims = MIMICS.map((q, i) => new Mimic(this, q, i));
    this.balls = new Balls(this, { list: BALLS, hoops: () => this.hoops, bumps: BUMPS, walls: (B) => this.walls(B), posts: () => (this.peg.busy || this.peg.lay ? [] : [[this.peg.x, this.peg.y, 36]]), hx: HX - 20, y0: GATE + 440, y1: SIDE - 130 }); this.off.push(() => this.balls.off());
    // ---- the thieves who got this far; and the egg, in what is left of the nest
    { const m = giltMat(this); this.thQ = THIEVES.map(([x, y, a, pose, i, s = 1]) => ({ x, y, a, pose, i, s, m })); this.thT = 0.4; } this.egg = { G: this.group(NEST[0], NEST[1], -30, 0), at: [NEST[0], NEST[1]], here: true }; this.egg.q = this.piece(D.egg(), this.egg.G); this.egg.q.material.uniforms.uGlow.value = 0;
    // ---- the king, on his coins
    this.lb = { time: 0, walk: 0, stride: 0, hurtT: 0, feet: V3(), yaw3: 0 }; this.him = new Gilded(this.lb); this.him.dress(this.root); this.off.push(() => this.him.undress()); this.sm = { i: -1, on: true, t: 0, un: 0 }; this.seat(); this.hm = new THREE.Matrix4(); this.smT = this.target({ x: RIM.x, y: RIM.y, r: 120, h: 480, hp: 1e9, bulk: true, col: [1, 0.85, 0.45] }); this.smT.gold = true;
    this.left = new THREE.Group(); this.left.visible = false; this.root.add(this.left); stone('gilt').then((Q) => { if (!Q || this.gone) return; const m = toonMaterial({ vcol: true, carve: true }); this.own.push(m); const a = new THREE.Mesh(Q.stool, m); a.scale.setScalar(S3); a.position.copy(this.p0); this.left.add(a); });
    // ---- the steps
    this.bud({ at: 0.34, on: this.tail.K, p: V3(0, 60, -468), n: V3(0, 0.15, -1), s: 2.0, stand: this.w(0, TAIL - 1800, 90), where: 'on the dragon’s tail', then: 'Then shoot the knot on the dragon’s tail.', done: () => this.cue('step', 0) });
    this.bud({ at: 0.68, on: this.paw.K, p: V3(0, 66, -70), n: V3(0, 0.72, -1), s: 2.0, stand: this.w(0, PAW - 2700, 90), where: 'on the dragon’s claw', then: 'Then shoot the knot on the dragon’s claw.', done: () => this.cue('step', 1) });
    this.after = 'Clear the rest of them.'; void g;
  }
  walls(B) { const W = this.W_ || (this.W_ = [[TAIL, -HX, HX, 620], [TAIL, -HX, -ARCH - 60, 620], [TAIL, ARCH + 60, HX, 620], [PAW + 40, -HX, -GAP - 430, 640], [PAW + 40, GAP + 430, HX, 640], [PAW - 480, -GAP - 130, GAP + 130, 860], [PAW + 420, -GAP - 430, GAP + 430, 40]]); return W.filter((_, i) => (i === 0 ? this.k < 1 : i === 5 ? this.k < 2 : i === 6 ? this.foe && !(B && B.by) : true)); }   // the last: while he is there, a stone nobody rides stays in with him
  // what stands about under her paw, for him to go round: a ring as a whole, the sceptre
  things(peg = true) { const L = this.hoops6.filter((h) => h.on && !h.fly).map((h) => [h.x, h.y, 226]); if (peg && !this.peg.busy && !this.peg.lay) L.push([this.peg.x, this.peg.y, 40]); return L; }
  // and for you, a leg at a time
  legs(P) { const [x, y] = this.loc(P.pos), f = P.pos.y - 90, out = (a, b, r, h) => { const dx = x - a, dy = y - b, d = Math.hypot(dx, dy), m = r + 38; if (d < m && d > 0.1 && f < this.gh(a, b) + h) { P.pos.x += dx / d * (m - d); P.pos.z += dy / d * (m - d); } }; for (const h of this.hoops6) if (h.on && !h.fly && Math.abs(h.x - x) < 320 && Math.abs(h.y - y) < 320) for (const e of [-1, 1]) out(h.x + Math.cos(h.a) * e * 210, h.y + Math.sin(h.a) * e * 210, 22, 530); if (!this.peg.busy && !this.peg.lay) out(this.peg.x, this.peg.y, 36, 660); if (this.egg.here) out(this.egg.at[0], this.egg.at[1], 215, 540); }
  get top() { return this.kw && this.kw.top.b ? this.kw.top : null; }
  get court() { return [-HX + 130, PAW + 880, HX - 130, SIDE - 300]; }
  ballIn(B) { const y = this.loc(B.p)[1]; return y > PAW + 640; }
  // ---- where people are: 0 outside her tail, 1 in the bend of her, 2 under her paw
  place(p) { const y = this.loc(p)[1]; return y > PAW - 120 ? 2 : y > TAIL + 60 ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  spawnD() { return 2300; }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  get foe() { const B = this.g.boss; return B && !B.dead && !B.remove && B.boss && B.boss.art === 'Gilded' ? B : null; }
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.w(0, w ? PAW + 1100 : TAIL + 1200, 90); if (k === 2 && this.foe) return this.w(600, 5600, 90); return this.w(...[[300, -6200], [-300, -700], [200, 5600]][k], 90); }
  holdOpen() { return this.fin && this.fin.t < 9.6 ? 'The portal home opens when the egg has gone in.' : ''; }
  behind() { return this.place(this.g.player.pos) < this.k; }
  mark() {
    if (this.behind()) { const w = this.place(this.g.player.pos); return { pos: this.w(0, w ? PAW : TAIL, 900), at: this.w(0, (w ? PAW : TAIL) + 1000, 90), text: w ? 'Under the claw' : 'Under the tail' }; } const m = this.budMark(); if (m) return m; if (this.foe || this.fin) return null;
    return null;
  }
  panel() { const Q = this.panel0(), c = this.clock(); if (Q && c) Q.how = c; return Q; }
  panel0() {
    if (this.behind()) { const w = this.place(this.g.player.pos); return { title: 'GOAL', text: w ? 'Go on under the claw' : 'Go on under the tail', prog: '', frac: 0, how: w ? 'The dragon’s claw is open.' : 'The dragon’s tail is up.' }; } const E = this.foe; if (E) return { title: 'GOAL', text: 'The Gilded King', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.tipFor(E) }; if (this.fin) return null;
    const Q = this.budPanel(); if (Q && Q.text === 'Clear the horde' && this.k === 1 && this.t - this.go1 < 34) Q.how = 'Some of the chests are alive. Shoot one and it goes for them with its tongue.'; /* (NOTES 512) nothing about the stones one can ride (player: "that should just be a feature not an objective") */ return Q;
  }
  // what to do about what he is doing, for the first minute of him; it stays to be read
  tipFor(E) { const n = E.act ? E.act.n : '', q = n === 'ring' ? 'Stand in the middle of a ring, or get right out of it.' : n === 'swim' || n === 'breach' ? 'He is under the gold. Keep off the red: that is where he comes over.' : n === 'cut1' || n === 'cut2' || n === 'hurl' ? 'When the hammer comes round low, jump it.' : ''; if (q) { this.tip = q; this.tipAt = this.t; } return this.foeT > 75 ? '' : this.tip && this.t - this.tipAt < 4 ? this.tip : this.foeT < 16 ? 'When the hammer comes round low, jump it.' : ''; }
  // while you ride: how much longer
  clock() { const B = this.balls && this.balls.mine; return B ? `${B.hot > 0 ? 'Faster, from the ring. ' : ''}${Math.max(1, Math.ceil(B.t))} s left on it. Jump to get off.` : ''; }

  // ================================================================ the horde: down the slope of the hoard on the left, over her side on the right; and under her paw, out of the wound as well
  spawnAt(fly) {
    if (fly) return null; const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], [px, py] = this.loc(p), far = (x, y, d) => Ps.every((q) => { const [a, b] = this.loc(q); return Math.hypot(a - x, b - y) > d; });
    if (this.k === 2 && Math.random() < 0.26) { const x = rnd(-240, 240), y = SIDE - 420; if (far(x, y, 1500)) { this.pend = { up: 1 }; return this.w(x, y); } }
    const pl = Math.min(this.k, this.place(p)), lo = [GATE + 900, TAIL + 950, PAW + 1150][pl], hi = [TAIL - 950, PAW - 1150, SIDE - 700][pl];   // on the side of the tail and the claw he is on
    if (Math.random() < 0.58) for (let i = 0; i < 12; i++) { const e = Math.random() < 0.5 ? -1 : 1, y = clamp(py + rnd(-2400, 2400), lo, hi), x = e * (HX - 330); if (!far(x, y, 1300) || Math.hypot(x - px, y - py) > 5200) continue; const q = this.w(x, y), [ci, cj] = this.g.cellOf(q.x, q.z); if (!this.g.navFree(ci, cj)) continue; this.pend = { side: e }; return q; } return null;
  }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.ai === 'Flyer' || E.anchored || E.isBoss || E.radius > 130) return; E.emerge = 0;
    if (b.side) { const y = E.pos.z - this.A.c[1], up = b.side < 0 && y > TAIL + 900; E.pos.x = this.A.c[0] + b.side * (HX + (up ? 420 : 660)); E.pos.y = up ? this.w(-HX, y).y + rnd(1150, 1500) + E.half : this.w(b.side * (HX + 660), y).y + E.half + 30; E.outT = -4; E.collides = false; E.lk = b.side; E.lt = 0; (this.leap || (this.leap = [])).push(E); E.launch(up ? V3(rnd(620, 820), rnd(180, 340), rnd(-140, 140)) : V3(-b.side * rnd(760, 900), rnd(560, 700), rnd(-140, 140))); if (Math.random() < 0.6) this.cue('in', [Math.round(E.pos.x - this.A.c[0]), Math.round(y), Math.round(E.pos.y)]); return; }
    E.pos.z += 700; E.pos.y = this.w(0, SIDE - 200).y + E.half + 60; E.outT = -4; E.launch(V3(rnd(-220, 220), rnd(380, 560), -rnd(900, 1200)));
  }

  // ================================================================ what is shot, and what is run into
  shot(from, dir, max, dmg = 0) { return super.shot(from, dir, max, dmg); }
  hurt(T, n, dir) { if (T.gold) return; super.hurt(T, n, dir); }
  struck(T, dir, at, dmg) { if (T.gold) { this.g.fx.sparks(at, dir.clone().negate(), [1, 0.85, 0.5], 4); if (!(this.clT > this.t)) { this.clT = this.t + 0.12; this.loud('S_GoldTink', at, 0.6, rnd(0.9, 1.2)); } return; } if (T.mim) { this.g.fx.sparks(at, dir.clone().negate(), [1, 0.8, 0.45], 5); return; } super.struck(T, dir, at, dmg); }
  broke(T, dir) { if (T.mim) { this.set(T, 2); this.cue('mim', T.mim.i); } else super.broke(T, dir); }
  changed(T, old, arg, live) { if (T.mim || T.gold) return; super.changed(T, old, arg, live); }
  asked(a) { if (Array.isArray(a) && this.balls.asked(a)) return; if (Array.isArray(a) && a[0] === 'bonk') this.bonk(this.balls.L[a[1] | 0]); }

  // ================================================================ what everyone is told
  extra() { return [this.fin ? 3 : this.k, this.hoops6.map((h) => [Math.round(h.x), Math.round(h.y), Math.round(h.a * DG)]), [Math.round(this.peg.x), Math.round(this.peg.y)], this.sm.i]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; if (a[0] > 0) this.step(0, false); if (a[0] > 1) this.step(1, false); if (Array.isArray(a[1])) a[1].forEach((q, i) => { const h = this.hoops6[i]; if (h && Array.isArray(q)) { h.x = +q[0] || 0; h.y = +q[1] || 0; h.a = (+q[2] || 0) / DG; this.setHoop(h); } }); if (Array.isArray(a[2])) { this.peg.x = +a[2][0] || 0; this.peg.y = +a[2][1] || 0; this.peg.G.position.copy(this.w(this.peg.x, this.peg.y)); } if (a[3] >= 0) this.stand(a[3] | 0); if (a[0] > 2) this.end(null, false); }
  setHoop(h) { h.G.position.copy(this.w(h.x, h.y)); h.G.quaternion.setFromAxisAngle(UP, -h.a); h.on = true; }
  cued(kind, a) {
    if (this.balls && this.balls.cued(kind, a)) return; if (this.kw && this.kw.cued(kind, a)) return; if (kind === 'step') { this.step(a | 0, true); if (this.host) this.reached(''); return; } if (kind === 'mim') { const m = this.mims[a | 0]; if (m) m.start(true); return; } if (kind === 'sm') { this.stand(a | 0); return; } if (kind === 'squash') { this.balls.squash(a); return; }
    if (kind === 'in') { const p = this.w(+a[0] || 0, +a[1] || 0); p.y = +a[2] || p.y; if (this.g.player.pos.distanceTo(p) < 5200) { if (a[0] > 0) { spray(this.g, p, 9, 300, { s: 22, spread: 90 }); this.loud('S_CoinSlide', p, 0.6, rnd(0.88, 1.15)); } else this.loud('S_ScaleClaw', p, 0.6, rnd(0.88, 1.15)); } return; }
    if (kind === 'home') { const B = this.balls.L[a | 0]; if (B) { const p = this.w(B.home[0], B.home[1], 20); spray(this.g, p, 22, 460, { s: 26, spread: 90 }); this.loud('S_BallUp', p, 0.9, 0.8); } return; }
    if (kind === 'struck') { const B = this.balls.L[a | 0]; if (B) { B.foe = 2; this.loud('S_Clack', B.p, 1.6, 0.72); this.loud('S_HammerHit', B.p, 1.3, rnd(0.95, 1.05)); this.g.fx.sparks(B.p, UP, [1, 0.9, 0.7], 8); } return; }
    if (kind === 'bonked') { const E = this.foe; if (E && E.puppet) { E.puppet.hurtT = 1; const Q = E.puppet.actor; if (Q) Q.B.hurtT = 1; const p = E.puppet.feet ? E.puppet.feet.clone().add(V3(0, 200, 0)) : E.pos; this.loud('S_Bonk', p, 1.5, rnd(0.95, 1.05)); this.g.shakeAt(p, 700); this.g.fx.sparks(p, UP, [1, 0.9, 0.6], 20); this.chips(p, 14, CH, 720, 30); } return; }
    if (kind === 'end') { this.end(a, true); return; } super.cued(kind, a);
  }
  step(i, live) { if (this.k > i) return; this.k = i + 1; this.go1 = this.t; if (i === 0) this.tail.open(live); else this.paw.open(live); this.sm.t = Math.min(this.sm.t, 2); }

  // ================================================================ him, before he is anybody's boss
  seat() { this.p0 = this.w(RIM.x, RIM.y, -14); this.yaw0 = Math.atan2(-RIM.x * 0.55, GATE + 1200 - RIM.y); this.lb.feet.copy(this.p0); this.lb.yaw3 = this.yaw0; this.him.sits = true; this.him.mal = true; this.him.set({ n: 'sit', t: 0 }); this.him.mix = 1; this.him.from = null; }
  stand(i) { const S = this.sm; S.i = i; S.t = 0; S.un = 0; if (i < 0) return; const [x, y] = SPOTS[this.k][i] || SPOTS[2][0]; this.lb.feet.copy(this.w(x, y)); const p = this.g.player.pos; this.lb.yaw3 = Math.atan2(p.x - this.lb.feet.x, p.z - this.lb.feet.z); this.him.sits = false; this.him.mal = true; this.him.hy = 0; this.him.set({ n: 'still', t: 0 }); this.him.from = null; this.him.mix = 1; this.left.visible = true; this.loud('S_GoldHop', this.lb.feet, 0.5, 1.4); }
  // does anybody look at a place?
  seen(p, cos = 0.55) { const L = [this.g.player, ...this.g.net.ghosts.values()].filter((q) => !q.dead); return L.some((q) => { const x = p.x - q.pos.x, z = p.z - q.pos.z, d = Math.hypot(x, z) || 1; return d < 260 || (-Math.sin(q.yaw || 0) * x - Math.cos(q.yaw || 0) * z) / d > cos; }); }
  smTick(dt) {
    const S = this.sm, him = this.him, B = this.lb, E = this.g.boss; if (this.fin) return; if (E && E.boss && E.boss.art === 'Gilded') { if (S.on) { S.on = false; him.show(false); this.smT.st = 2; } return; }
    S.t += dt; const P = this.g.player, p = B.feet, look = !P.dead && this.seenBy(P, p); if (S.i < 0 || him.dressed) { him.lock = look; if (!look && !P.dead) { him.look = P.pos; him.held_ = undefined; } else if (look) him.held_ = him.cur.hd[1]; }
    // the host: is it time he was somewhere else?
    if (this.host) { S.un = this.seen(p) ? 0 : S.un + dt; if (S.un > 1.4 && S.t > (S.i < 0 ? (this.k > 0 ? 0 : 1e9) : 7)) { const Q = SPOTS[this.k].map((q, i) => ({ i, w: this.w(q[0], q[1]) })).filter((q) => q.i !== S.i && !this.seen(q.w, 0.4)), d = (q) => Math.min(...this.players().map((r) => Math.hypot(r.x - q.w.x, r.z - q.w.z))), G = Q.filter((q) => d(q) > 900 && d(q) < 4200).sort((a, b) => d(a) - d(b)); if (G.length) this.cue('sm', G[Math.floor(Math.random() * Math.min(2, G.length))].i); else S.un = 0.8; } if (this.lastK !== this.k) { this.lastK = this.k; if (this.k > 1) S.t = 99; } }
    B.time += dt; B.hurtT = 0; him.set({ n: S.i < 0 ? 'sit' : 'still', t: 1 }); him.tick(dt); this.hm.compose(p, _q.setFromAxisAngle(UP, B.yaw3), _s.setScalar(S3)); him.wear(this.root, this.hm); this.smT.pos.set(p.x, p.y + 240, p.z);
    if (!P.dead) { const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz), r = 150; if (d < r && P.pos.y < p.y + 640) { const k = d > 1 ? r / d : 1; P.pos.x = p.x + (d > 1 ? dx : r) * k; P.pos.z = p.z + dz * k; } }
  }
  seenBy(P, p) { const x = p.x - P.pos.x, z = p.z - P.pos.z, d = Math.hypot(x, z) || 1; return (-Math.sin(P.yaw) * x - Math.cos(P.yaw) * z) / d > 0.6; }
  bossIn() { const p = this.lb.feet.clone(), [, y] = this.loc(p); return y > PAW + 900 ? p : this.w(-640, 6200); }

  // ================================================================ the host
  run(dt) {
    this.balls.frame ? 0 : 0; const E = this.foe; if (this.boss0 && (this.boss0.dead || this.boss0.remove) && !this.fin) { const B = this.boss0, [x, y] = this.loc(B.pos); this.cue('end', [Math.round(x), Math.round(y), Math.round((B.puppet && B.puppet.yaw3 !== undefined ? B.puppet.yaw3 : B.yaw) * 100) / 100]); } if (E) this.boss0 = E;
    // his stones: the four that lie under her paw. One that has got out, and lies about with nobody on it, comes up again where it belongs (NOTES 516: he had none to play with)
    if (E) for (const B of this.balls.L) { if (B.part !== 2 || B.by || B === this.balls.mine || this.ballIn(B) || Math.hypot(B.v.x, B.v.z) > 60) { B.outT = 0; continue; } B.outT = (B.outT || 0) + dt; if (B.outT < (this.foeT < 2 ? 0.05 : 5)) continue; B.outT = 0; const p = this.w(B.home[0], B.home[1]); B.p.set(p.x, p.y + 92, p.z); B.v.set(0, 0, 0); B.foe = 0; this.balls.tell(B, true); this.cue('home', B.i); }
  }
  // a stone with somebody on it, or one he hit himself that has come back to him
  bonk(B) { const E = this.foe; if (!E || !B || !(E.enterT <= 0 || E.enterT === undefined) || (B.bk || 0) > this.t) return; const s = Math.hypot(B.v.x, B.v.z); B.bk = this.t + 1.3; const by = B.by && B.by !== 'me' ? B.by : null; E._netHit = by; E.lastHitExplosive = true; E.takeHit(E.maxHealth * (B.hot > 0 ? 0.017 : 0.012) * clamp(s / 900, 0.6, 1.25), E.pos, V3(B.v.x / (s || 1), 0, B.v.z / (s || 1)), false); E._netHit = null; this.bonks = (this.bonks || 0) + 1; this.cue('bonked'); }
  bonkTick() { const E = this.g.boss; if (!E || E.dead || !E.boss || E.boss.art !== 'Gilded' || E.collides === false) return; const p = E.puppet && E.puppet.feet ? E.puppet.feet : E.pos; for (const B of this.balls.L) { if (!B.show || (B.foe > 1)) continue; const s = Math.hypot(B.v.x, B.v.z); if (s < 330) continue; const dx = p.x - B.p.x, dz = p.z - B.p.z, d = Math.hypot(dx, dz); if (d > 245 || dx * B.v.x + dz * B.v.z < 0) continue; if (this.host) this.bonk(B); const nx = dx / (d || 1), nz = dz / (d || 1), q = B.v.x * nx + B.v.z * nz; if (this.balls.own(B)) { B.v.x -= 1.55 * q * nx; B.v.z -= 1.55 * q * nz; } } }

  // ================================================================ his gold, a piece at a time; his crown; and what is left of him
  loose(geo, mat, m, v, o = {}) { const b = geo.boundingBox || (geo.computeBoundingBox(), geo.boundingBox), c = b.getCenter(V3()), q = new THREE.Mesh(geo, mat); q.matrixAutoUpdate = false; q.frustumCulled = false; this.root.add(q); const p = V3(), Q = new THREE.Quaternion(), s = V3(); m.decompose(p, Q, s); const at = c.clone().applyMatrix4(m), sz = b.getSize(V3()); this.bits.push({ m: q, c, p: at, q: Q, s: s.x, v, w: V3(rnd(-7, 7), rnd(-7, 7), rnd(-7, 7)), r: Math.min(sz.x, sz.y, sz.z) * 0.5 * s.x * (o.k || 1), t: 0, life: o.life || 16, roll: o.roll || 0, face: o.face, thin: sz.x <= sz.y && sz.x <= sz.z ? 0 : sz.y <= sz.z ? 1 : 2, n: 0, snd: o.snd }); const it = this.bits[this.bits.length - 1]; if (this.bits.length > 60) { const z = this.bits.shift(); z.m.removeFromParent(); } return it; }
  shed(E, Q, want, f) {
    const D = Q.d; if (!D || !D.m || !E.puppet || !E.puppet.feet) return; const root = E.puppet.rootMatrix(), first = !E.shedOn; E.shedOn = true; let n = 0; for (let i = 0; i < want; i++) { const k = ORDER[i]; if (Q.off.has(k)) continue; Q.off.add(k); if (first || n++ > 3) continue; const M = _m.multiplyMatrices(root, Q.pm[k]).clone(), y = E.puppet.yaw3 || 0, a = y + rnd(-1.4, 1.4) + (k === 2 ? Math.PI : 0); const at = V3(...(D.pts['pl' + k] || [0, 90, 0])).applyMatrix4(M); this.loose(D.G['pl' + k], D.mat, M, V3(Math.sin(a) * rnd(180, 420), rnd(260, 520), Math.cos(a) * rnd(180, 420)), { snd: 'S_ShardDrop' }); this.loud('S_GiltOff', at, 1.2, rnd(0.9, 1.15)); this.g.fx.dust(at, [0.55, 0.66, 0.72], 130); this.chips(at, 8, CH, 480, 18); }
    const bare = f < 0.334 && (E.phase || 1) > 2; if (bare && !Q.hatOff) { Q.hatOff = true; if (first) this.kw.top.b = this.loose(D.G.hat, D.mat, _m.multiplyMatrices(root, Q.bm[3]).clone(), V3(200, 60, 200), { roll: 1, life: 1e9, k: 1.4 }); else { const M = _m.multiplyMatrices(root, Q.bm[3]).clone(); this.kw.top.b = this.loose(D.G.hat, D.mat, M, V3(rnd(-160, 160), 1150, rnd(-160, 160)), { roll: 1, life: 1e9, snd: 'S_GoldTink', k: 1.4 }); const p = E.puppet.feet.clone().add(V3(0, 420, 0)); this.loud('S_CrownPop', p, 1.5, 1); for (let i = 0; i < 26; i++) this.g.fx.add({ pos: p.clone(), vel: V3(rnd(-320, 320), rnd(80, 620), rnd(-320, 320)), drag: 1.6, gravity: 220, life: rnd(0.8, 1.5), size0: rnd(40, 80), size1: rnd(120, 200), c0: [0.56, 0.70, 0.76, 0.8], c1: [0.66, 0.78, 0.82, 0], tex: 'FX_Puff', kind: 'fx' }); } Q.bare = 0.01; } if (Q.hatOff) Q.bare = Math.min(1, Q.bare + 0.03);
  }
  bitTick(dt) {
    if (!this.bits.length) return; this.bits = this.bits.filter((b) => { b.t += dt; const [x, y] = this.loc(b.p), g = this.gh(x, y); if (!b.rest) { b.v.y -= 1500 * dt; b.p.addScaledVector(b.v, dt); b.q.premultiply(_q.setFromAxisAngle(_s.copy(b.w).normalize(), b.w.length() * dt)); if (b.p.y < g + b.r) { b.p.y = g + b.r; if (b.v.y < -120) { b.n++; if (b.snd && b.n < 3) this.loud(b.snd, b.p, clamp(-b.v.y / 700, 0.2, 0.9), rnd(0.9, 1.2)); } b.v.y = Math.abs(b.v.y) * 0.32; const k = b.roll ? 0.9 : 0.62; b.v.x *= k; b.v.z *= k; b.w.multiplyScalar(b.roll ? 0.8 : 0.5); if (b.v.length() < 60) { b.rest = true; const P = this.g.player.pos; if (b.face) b.to = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.1, Math.atan2(P.x - b.p.x, P.z - b.p.z), 0.16, 'YXZ')); else if (!b.roll) { const d = V3(b.thin === 0 ? 1 : 0, b.thin === 1 ? 1 : 0, b.thin === 2 ? 1 : 0).applyQuaternion(b.q); b.to = new THREE.Quaternion().setFromUnitVectors(d, V3(0, d.y < 0 ? -1 : 1, 0)).multiply(b.q); } } } } else if (b.to) b.q.slerp(b.to, Math.min(1, dt * (b.face ? 3.2 : 9))); if (b.t > b.life) b.p.y -= dt * 40; b.m.matrix.compose(b.p, b.q, _s.setScalar(b.s)).multiply(_m.makeTranslation(-b.c.x, -b.c.y, -b.c.z)); b.m.matrixWorldNeedsUpdate = true; if (b.t < b.life + 2.4) return true; b.m.removeFromParent(); return false; });
  }
  divot(p, k = 1) { spray(this.g, p, Math.round(26 * k), 640, { s: 28, spread: 110 }); }

  // ================================================================ gold under your feet; and the thieves, one after another, so that nothing waits for them
  steps_(dt) { const P = this.g.player; if (P.dead || !P.grounded || this.balls.mine) { this.air_ = !P.grounded && !P.dead && P.vel.y < -500; return; } const s = Math.hypot(P.vel.x, P.vel.z), at = () => P.pos.clone().setY(P.pos.y - 84); if (this.air_) { this.air_ = false; spray(this.g, at(), 12, 340, { s: 22 }); this.g.audio.play('S_CoinStep', 0.8, 0.8); } if (s < 160) return; this.sd = (this.sd || 0) + s * dt; if (this.sd > (P.sliding ? 120 : 330)) { this.sd = 0; this.g.audio.play('S_CoinStep', P.sliding ? 0.42 : 0.30, rnd(0.9, 1.14)); if (P.sliding || s > 700) spray(this.g, at(), P.sliding ? 5 : 2, P.sliding ? 380 : 220, { s: 18 }); } }
  thieves(dt) { if (!this.thQ.length || (this.thT -= dt) > 0) return; this.thT = 0.12; const q = this.thQ.shift(), m = gild(q.i, q.pose, q.m), G = this.group(q.x, q.y, -6, q.a); m.scale.setScalar(q.s); G.add(m); for (const L of m.levels) if (L.object.geometry) this.own.push(L.object.geometry); }

  // ================================================================ the end of him
  end(a, live) {
    if (this.fin) return; this.fin = { t: live ? 0 : 99, k: 0 }; const E = this.boss0 || (this.g.boss && this.g.boss.boss && this.g.boss.boss.art === 'Gilded' ? this.g.boss : null), him = this.him; this.sm.on = false; if (!live) { him.show(false); this.wound.hold = 1; this.egg.here = false; this.egg.G.visible = false; return; }
    this.g.hazards.list.forEach((H) => { if (H.kind === 'Marker') H.age = H.life + 1; }); this.won = true; this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); if (this.balls.mine) this.balls.leave(this.g.player, 420); const p = this.w(+a[0] || 0, +a[1] || 0); if (E && E.puppet) { const q = E.puppet.actor; if (q && q.cur) for (const c in him.cur) him.cur[c] = q.cur[c].slice(); if (q) { him.off = q.off; him.mood = q.mood; him.bare = q.bare; q.malW = null; q.show && q.show(false); } E.puppet.visible = false; E.remove = true; } him.sits = false; him.mal = true; him.from = null; him.n = ''; this.lb.feet.copy(p); this.lb.yaw3 = +a[2] || 0; this.lb.stride = 0; this.fin.p = p; this.loud('S_GoldStop', p, 1.4, 0.8);
  }
  finTick(dt) {
    const F = this.fin; if (!F || F.t > 50) return; const him = this.him, B = this.lb, g = this.g, t0 = F.t, t = (F.t += dt), past = (x) => t0 < x && t >= x, D = him.d;
    if (t < 2.1) { him.look = null; him.lock = false; him.held_ = undefined; him.set({ n: 'still', t }); him.tick(dt); B.hurtT = past(0.4) || past(1.0) || past(1.5) ? 1 : Math.max(0, B.hurtT - dt * 4); this.hm.compose(B.feet, _q.setFromAxisAngle(UP, B.yaw3), _s.setScalar(S3)); him.wear(this.root, this.hm); [0.4, 1.0, 1.5].forEach((x, i) => { if (past(x)) { this.loud('S_GoldCrack', B.feet, 1.3, 1 - 0.08 * i); this.chips(B.feet.clone().add(V3(0, 300, 0)), 12, CH, 520, 22); const k = ORDER.find((q) => !him.off.has(q)); if (k !== undefined && D && D.m) { him.off.add(k); this.loose(D.G['pl' + k], D.mat, _m.multiplyMatrices(this.hm, him.pm[k]).clone(), V3(rnd(-300, 300), rnd(200, 420), rnd(-300, 300)), { snd: 'S_ShardDrop', life: 1e9 }); } } }); }
    // and then he is just so many pieces of gold
    if (past(2.1)) { this.loud('S_GoldFall', B.feet, 1.7, 1); g.shakeAt(B.feet, 1100); if (D && D.m) { him.solve(); him.show(false); const N = ['hips', 'chest', 'head', 'hat', 'upa', 'loa', 'upb', 'lob', 'tha', 'sha', 'fta', 'thb', 'shb', 'ftb', 'mal']; N.forEach((b, i) => { if (b === 'hat' && him.bare) return; const j = i < 14 ? i : 14, m = _m.multiplyMatrices(this.hm, him.bm[j]).clone(), an = rnd(0, 6.283), v = b === 'head' ? V3(Math.sin(B.yaw3) * 260, 330, Math.cos(B.yaw3) * 260) : V3(Math.cos(an) * rnd(60, 260), rnd(20, 240), Math.sin(an) * rnd(60, 260)); this.loose(D.G[b], D.mat, m, v, { life: 1e9, snd: i % 3 ? 'S_ShardDrop' : 'S_GoldTink', roll: b === 'head' ? 1 : 0, face: b === 'head', k: b === 'mal' ? 0.5 : 1 }); }); } for (let i = 0; i < 40; i++) g.fx.add({ pos: B.feet.clone().add(V3(rnd(-120, 120), rnd(40, 460), rnd(-120, 120))), vel: V3(rnd(-420, 420), rnd(40, 460), rnd(-420, 420)), drag: 1.7, gravity: 160, life: rnd(0.9, 1.9), size0: rnd(50, 90), size1: rnd(130, 230), c0: [0.56, 0.70, 0.76, 0.8], c1: [0.7, 0.8, 0.84, 0], tex: 'FX_Puff', kind: 'fx' }); this.chips(B.feet.clone().add(V3(0, 200, 0)), 26, CH, 760, 34); }
    // one egg was not dead. It gets up by itself and goes in at the wound, where it is warm
    if (past(3.4)) { this.egg.here = false; this.egg.k = 0; this.loud('S_EggKnock', this.egg.G.position, 1.3, 1); this.wound.hold = 1; } if (past(4.0)) this.loud('S_EggKnock', this.egg.G.position, 1.3, 1.12);
    if (t > 3.4 && t < 9.4) { const E = this.egg, u0 = this.egg.q.material.uniforms.uGlow; u0.value = 0.10 + 0.16 * Math.max(0, Math.sin((t - 3.4) * 5)) ** 2 + 0.2 * clamp((t - 8) / 1.2, 0, 1); if (t < 4.6) { E.G.rotation.z = 0.09 * Math.sin((t - 3.4) * 31) * Math.exp(-((t - 3.4) % 0.6) * 5); }
      else { if (!E.path) { E.path = new THREE.CatmullRomCurve3([[NEST[0], NEST[1]], [NEST[0] - 520, NEST[1] - 330], [NEST[0] - 1500, NEST[1] - 260], [700, SIDE - 900], [40, SIDE - 420], [0, SIDE + 260], [0, SIDE + 720]].map((r) => V3(r[0], 0, r[1])), false, 'centripetal'); E.p = E.G.position.clone(); E.q0 = E.G.quaternion.clone(); E.or = new THREE.Quaternion(); this.loud('S_EggRoll', E.p, 1.2, 1); }
        const u = clamp((t - 4.6) / 4.2, 0, 1), s1 = u * u * (3 - 2 * u) * 0.5 + u * 0.5, q = E.path.getPointAt(s1), d = E.path.getTangentAt(s1), tip = ease(clamp((t - 4.6) / 0.7, 0, 1)), ax = V3(d.x, 0, d.z).normalize(), side = V3(ax.z, 0, -ax.x), g0 = q.z > SIDE - 200 ? this.w(0, SIDE - 300).y : this.w(q.x, q.z).y; if (E.last) { const dd = Math.hypot(q.x - E.last.x, q.z - E.last.z); E.or.premultiply(_q.setFromAxisAngle(side, dd / 205)); } E.last = q.clone(); const lie = new THREE.Quaternion().setFromUnitVectors(UP, side), all = E.or.clone().multiply(lie); E.G.quaternion.copy(E.q0).slerp(all, tip); const c = V3(this.A.c[0] + q.x, g0 + 280 + (205 - 280) * tip - 26, this.A.c[1] + q.z); E.G.position.copy(c).sub(V3(0, 280, 0).applyQuaternion(E.G.quaternion)); if (Math.random() < dt * 40) spray(g, c.clone().setY(g0 + 8), 1, 260, { s: 20 }); if ((E.rs = (E.rs || 0) - dt) <= 0 && u < 0.95) { E.rs = 0.24; this.g.audio.playAt('S_BallRoll', c, 0.6, 0.8); } if (u >= 1) E.G.visible = false; } }
    if (past(9.0)) this.loud('S_HeartFar', this.wound.q.position, 1.6, 1.1);
  }

  frame(dt) {
    const g = this.g, T = g.time || 0, E = this.foe; if (this.host) this.count(); this.foeT = E ? (this.foeT || 0) + dt : 0; if (this.balls.mine) this.balls.rode = true; this.tail.frame(dt, T); this.paw.frame(dt, T); for (const m of this.mims) m.frame(dt, T); this.wound.frame(dt, T); this.balls.frame(dt); this.steps_(dt); this.thieves(dt); this.smTick(dt); this.kw.tick(dt); if (this.k === 2 && !g.player.dead && !this.balls.mine) this.legs(g.player); this.bonkTick(); this.bitTick(dt); if (this.fin) this.finTick(dt); if (this.leap && this.leap.length) this.leap = this.leap.filter((q) => { q.lt = (q.lt || 0) + dt; if (!q.dead && !q.remove && (q.pos.x - this.A.c[0]) * q.lk > HX - 70 && q.lt < 1.5) return true; q.collides = true; return false; });
    if (E && E.act && E.act.n === 'enter' && this.on) { const t = E.act.t; for (const [x, s, v] of [[0.58, 'S_GoldStop', 0.8], [0.95, 'S_GoldStop', 0.8], [1.23, 'S_GoldStop', 0.9], [1.64, 'S_PegOut', 0.9], [2.08, 'S_GoldLand', 0.7], [2.3, 'S_GiltLaugh', 1.4]]) if ((this.et || 0) < x && t >= x) { this.loud(s, E.pos, v, 1); if (s === 'S_PegOut') spray(g, E.pos.clone().setY(E.pos.y - E.half + 20), 20, 480, { s: 26, spread: 120 }); } this.et = t; }
  }
}
addRules({ abbey: { rule: Hoard, name: 'The Dragon’s Hoard', line: 'Clear the horde, then shoot the knot.', goal: null, piece: ['The Gilded King', 'He came to rob a dragon. He still will not let go of it.'] } });
