// (NOTES 607) Thirteen O'Clock: what happens there. Up the street and round the hourglass, when that is clear, to the first pair of wheels; through them into the makers' yard; through the second pair up to the square under
// the tower. In the wheels sits a bone (jams.js): shot, it breaks, and the wheels roll aside. All over the town stand clocks with a bird in them (cuckoo.js): shoot one, and time stands still for everybody but you.
// The dead come out of the houses, out of the tall clocks against the walls, up over the wall from the valley; the Candleheads out of the smoke. Out on the long bridge a crown goes by, with somebody in it.
// When the square is clear, the tower strikes thirteen, and its door opens.
import * as THREE from 'three';
import { addRules } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Jam } from './jams.js';
import { Cuckoos, STOP, SHORT } from './cuckoo.js';
import { Body3D } from './body3d.js';
import { isFolk, folkDraw, loadFolk } from './folk.js';
import { stance } from './kin.js';
import { DATA } from './data.js';
import { G as U } from './render.js';
import * as H8 from './props_hollow.js';
import * as P from './props_clock.js';
import { crown } from './props_throne.js';
import { Thirteen } from './thirteen.js';
import { GATES, GLASS, SUN, SQ, CLOCKS, LAMPS, CASES, DOORS, BRIDGE, TOWERY, edge, land, partOf } from './ch8_clock.js';

const DG = 57.2958, AT = [0.34, 0.68], ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, GY = [GATES.street, GATES.yard], RAIL = 112, WR = P.WHEEL.r, UP = 386, PARK = 712, CULT = new Set(['Candlehead', 'Chanter', 'CenserMonk', 'Pallbearer']);
const SPOTS = [...CASES.map((c) => ({ x: c.x - c.dx * 4, y: c.y - c.dy * 4, dx: c.dx, dy: c.dy, go: 200, part: partOf(c.y), k: 'case' })), ...DOORS.map((d) => ({ x: d.x, y: d.y, dx: d.dx, dy: d.dy, go: 260, part: partOf(d.y), k: 'door' }))];
// the way the crown goes, over the bridge
const WALK = { y0: BRIDGE.y0 + 200, y1: BRIDGE.y0 + 17 * 760 - 200, v: 158, gap: 205, n: 17, at: 8 }, BIER = 226;
// the moon: low behind the tower, and a little higher with every gate
const MOON = [[-0.075, 0.235, 0.97], [-0.20, 0.34, 0.92], [-0.42, 0.52, 0.75]];
export class ThirteenOClock extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.k = 0; this.go1 = 0; this.pc = { t: -1, B: null }; this.moon = V3(...MOON[0]);
    // ---- the gates: two wheels each, and the wall they are while they stand there
    this.gates = GY.map((y, i) => { const z = this.gh(0, y), W = [-1, 1].map((e) => { const G = new THREE.Group(); G.position.copy(this.abs(e * WR, y + RAIL, z + UP)); this.root.add(G); this.piece(P.gateWheel(e * (i ? -1 : 1)), G); return { G, e, r0: e > 0 ? Math.PI / P.WHEEL.n : 0 }; }); const Q = { i, y, z, W, x: 0, v: 0, open: false, t: -1, down: this.wall(0, y + 70, P.WHEEL.hole * 2 + 40, 60, 1500, 0, 0, true) }; this.roll(Q); return Q; });
    this.clocks = new Cuckoos(this, { at: CLOCKS, on: (i) => partOf(CLOCKS[i][1]) <= this.k && !this.won, long: () => (this.foe ? SHORT : STOP) }); g.actorDraw = (b) => { this.walk(b); if (this.thir) this.thir.draw(b); }; this.off.push(() => { g.actorDraw = null; g.halt.off(); });
    // ---- the sun and its planets; the fires in the lamps; the tower's door, hands and figures
    { const G = this.group(...SUN, -6, 0), S = new THREE.Group(); S.position.y = P.ORR.hub; G.add(S); this.sun = this.piece(P.orrSun(), S, 0, 0, 0, 0, 1, 0.9); this.sun.userData.noShadow = true; this.arms = P.ORR.r.map((_, k) => { const A = new THREE.Group(); A.position.y = P.ORR.hub; A.rotation.y = [0.5, 2.3, 4.0, 5.3, 1.2][k]; G.add(A); this.piece(P.orrArm(k), A); return A; }); this.arK = 0; }
    this.fires = LAMPS.map(([x, y, a], i) => { const G = this.group(x, y, -4, a), F = new THREE.Group(); F.position.y = P.HLAMP; G.add(F); const q = [0, 1].map((k) => { const m = this.piece(P.hourFire(k), F, 0, 0, 0, 0, 1, 1); m.userData.noShadow = true; m.visible = !k; return m; }); return { i, F, q, k: 0, p: this.w(x, y, P.HLAMP + 10) }; }); this.green = 0;
    { const T = P.TOWER, z = this.gh(0, TOWERY - 460) - 4, G = (this.tower = new THREE.Group()); G.position.copy(this.abs(0, TOWERY, z)); this.root.add(G); this.towerZ = z; this.leaf = [1, -1].map((e) => { const H = new THREE.Group(); H.position.set(-e * T.door[0] / 2, 0, -T.d / 2 + 30); G.add(H); this.piece(P.towerDoor(e), H); return { H, e }; }); this.doorA = 0; this.doorV = 0; this.doorGo = false; this.doorWall = this.wall(0, TOWERY - T.d / 2 + 40, T.door[0] + 40, 60, 900, 0, 0, true);
      this.lock = [[0, 62, 292, 0.10], [1, -92, 214, 0], [2, -84, 388, 0]].map(([k, x, h, r]) => { const H = new THREE.Group(); H.position.set(x, h, -T.d / 2 - 12); H.rotation.z = r; G.add(H); this.piece(P.lockWheel(k), H); return { H, k, v: [0, 0, 0], w: 0 }; }); this.lockBone = this.piece(P.jam(0), G, -14, -T.d / 2 - 44, 300, 0, 0.62); this.lockBone.rotation.z = 0.9; this.lockT = -1;
      this.hands = [0, 1].map((k) => { const H = new THREE.Group(); H.position.set(0, T.dial, -408 - 12 - k * 9); G.add(H); this.piece(P.towerHand(k), H); return H; }); const L = (k, g_) => { const m = this.piece(P.towerGlow(k), G, 0, 0, 0, 0, 1, g_); m.visible = k === 3; m.userData.noShadow = true; return m; }; this.lit = L(1, 0.8); this.litG = L(2, 0.8); this.moonlit = L(3, 0.34); this.ring = new THREE.Group(); this.ring.position.set(0, T.stage, -406); G.add(this.ring); this.figs = [0, 1, 3, 2, 1, 2].map((k, i) => { const H = new THREE.Group(), a = i / 6 * 6.2832; H.position.set(Math.cos(a) * T.ring, 0, Math.sin(a) * T.ring); H.rotation.y = -a; this.ring.add(H); this.piece(P.figure(k), H, 0, 0, 0, 0, 1.1); return H; }); this.ringV = 0; }
    this.thir = new Thirteen(this); this.off.push(() => this.thir.dispose());
    U.moon.value.set(this.moon.x, this.moon.y, this.moon.z, 1); this.off.push(() => U.moon.value.set(0, 1, 0, 0));
    // ---- the steps
    const bone = (i) => ({ as: Jam, s: 1, hp: [10, 12][i], p: this.abs(0, GY[i] + RAIL - 40, this.gh(0, GY[i]) + UP - 6), n: V3(0, 0, -1), lean: i ? -0.42 : 0.42, stand: this.w(0, GY[i] - 760, 90), where: 'in the wheels', then: 'Then shoot the bone. It is stuck in the wheels of the gate.', done: () => this.cue('gate', i) });
    this.bud({ at: AT[0], ...bone(0) }); this.bud({ at: AT[1], ...bone(1), ready: () => this.k >= 1 }); this.after = 'Kill the rest of the enemies.';
  }
  // ================================================================ where people are
  place(p) { return partOf(this.loc(p)[1]); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  get raisedCount() { return true; }
  spawnD() { return 1900; }
  capK() { return 1.18; } fillK() { return 1.08; } crowdK() { return 1.18; }
  // ================================================================ the fight under the tower (boss_knight_ai.js, thirteen.js)
  get enterL() { return 2.6; }
  hold(x, y, m) { return Thirteen.hold(x, y, m); }
  stable() { return this.w(0, TOWERY - 120); }
  headGo(k, L) { this.cue('hd', [k, ...L]); }
  huntGo(a) { this.cue('hunt', a); }
  rideIn(E, Q, t) { this.thir.rideIn(E, Q, t); }
  rodeIn(E, Q) { this.thir.rodeIn(E, Q); }
  holdOpen() { const F = this.thir.fin; return F && F.t < 7.6 ? 'The portal home opens in a moment.' : ''; }
  get foe() { const Q = this.g.boss; return Q && !Q.dead && !Q.remove ? Q : null; }
  gateMark(i) { return { pos: this.w(0, GY[i] + RAIL, 330), at: this.w(0, GY[i] + 400, 90), text: 'Go through the gate' }; }
  mark() { const w = this.place(this.g.player.pos); if (w < this.k && !this.won) return this.gateMark(w); return this.budMark(); }
  panel() {
    if (this.won) return null; const w = this.place(this.g.player.pos); if (w < this.k) return { title: 'GOAL', text: 'Go through the gate', prog: '', frac: 0, how: '' };
    const E = this.foe; if (E) return { title: 'GOAL', text: 'The Headless Knight', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.tipFor(E) };
    const Q = this.budPanel(); if (Q && Q.text === 'Kill all enemies' && this.k === 0 && this.clocks.used < 1) Q.how = 'Shoot a glowing clock. All enemies stand still for 5 seconds.'; return Q;
  }
  // ================================================================ the clocks
  ready(T) { return T.clock !== undefined ? super.ready(T) && this.clocks.ready(T) : super.ready(T); }
  broke(T, dir) { if (T.clock !== undefined) { T.hp = T.hp0; this.clocks.stop(T.clock); return; } super.broke(T, dir); }
  struck(T, dir, at, dmg) { if (T.clock !== undefined) { this.g.fx.sparks(at, dir.clone().negate(), [1, 0.78, 0.4], 6); return; } super.struck(T, dir, at, dmg); }
  // ================================================================ how they come
  spawnAt(fly, type) {
    if (fly || this.won) return null; const D = DATA.enemies[type], m = D ? D.model : '', Ps = this.players(); if (!Ps.length || CULT.has(m) || m === 'Moneybones') return null; const q = Ps[Math.floor(Math.random() * Ps.length)];
    if (this.place(q) === 1 && (m === 'BoneHound' || Math.random() < 0.35)) { const e = this.rim(q, Ps); if (e) { this.pend = e; return e.to.clone(); } }
    const b = (m === 'Rattler' && Math.random() < 0.24 && this.ambush(q, Ps)) || this.nest(q, Ps); if (!b) return null; this.pend = b; return this.w(b.x, b.y, 60);
  }
  // who runs in circles finds some of them coming up through the stones before him (as in the Hollow); never nearer than eight metres
  ambush(p, Ps) {
    const v = p.vel, sp = v ? Math.hypot(v.x, v.z) : 0, yw = p.yaw || 0, a0 = sp > 250 ? Math.atan2(v.x, v.z) : Math.atan2(-Math.sin(yw), -Math.cos(yw)), [px, py] = this.loc(p), w = this.place(p); if (w > this.k) return null;
    for (let i = 0; i < 8; i++) { const a = a0 + rnd(-0.8, 0.8), r = rnd(900, 1500), x = px + Math.sin(a) * r, y = py + Math.cos(a) * r; if (partOf(y) !== w || !land(x, y) || !this.ok(x, y, Ps, 850, 3000)) continue; const q = this.w(x, y, 0); if (this.D.openAt(q.x, q.z)) return { k: 'ground', x, y }; } return null;
  }
  ok(x, y, Ps, near, far) { let n = 1e9; for (const p of Ps) { const [a, b] = this.loc(p); n = Math.min(n, Math.hypot(a - x, b - y)); } return n > near && n < far ? n : 0; }
  ahead(x, y, p) { const f = this.g.player, yw = f.yaw || 0, [px, py] = this.loc(p), d = Math.hypot(x - px, y - py) || 1; return ((x - px) * -Math.sin(yw) + (y - py) * -Math.cos(yw)) / d; }
  nest(p, Ps) { const w = this.place(p); let best = null, bs = -1e9; for (let i = 0; i < 34; i++) { const b = SPOTS[Math.floor(Math.random() * SPOTS.length)]; if (b.part !== w || b.part > this.k || (b.usedT && this.t - b.usedT < 3.5)) continue; const d = this.ok(b.x, b.y, Ps, 820, 3200); if (!d) continue; const s = -Math.abs(d - 1500) * 0.5 + 420 * this.ahead(b.x, b.y, p) + rnd(0, 700); if (s > bs) { bs = s; best = b; } } if (best) best.usedT = this.t; return best; }
  // up from the valley and over the wall of the yard
  rim(p, Ps) { const [, py] = this.loc(p); let best = null, bs = -1e9; for (let i = 0; i < 16; i++) { const y = clamp(py + rnd(-1900, 2400), -3700, 2100), x = -edge(y), d = this.ok(x, y, Ps, 800, 3400); if (!d) continue; const to = this.w(-(edge(y) - rnd(260, 380)), y + rnd(-90, 90)); if (!this.D.openAt(to.x, to.z)) continue; const s = -Math.abs(d - 1500) * 0.5 + 300 * this.ahead(x, y, p) + rnd(0, 600); if (s > bs) { bs = s; best = { k: 'rim', e: -1, x, y, to }; } } return best; }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.isBoss || E.anchored) return;
    if (b.k === 'rim') { const a = this.w(b.x, b.y, 0), to = b.to.clone(); a.x -= 150; a.y -= 210; to.y = this.g.zoneZ(to.x, to.z) + E.half + 4; E.emerge = 0; E.collides = false; E.grounded = false; E.pos.copy(a); E.heldT = this.g.time + 1.1; E.flung = { t: 0, T: 0.92, a, b: to, H: null, arc: 420 }; stance(E, E.def.model === 'BoneHound' ? 'pounce' : ''); if (E.stance) E.stance.t = 0.4; (this.out_ = this.out_ || []).push(E); return; }
    if (b.k === 'ground') { const p = this.w(b.x, b.y, 0); E.pos.set(p.x, p.y + E.half + 2, p.z); return; }
    if (E.radius > 74) { const p = this.w(b.x + b.dx * (b.go + 60), b.y + b.dy * (b.go + 60), 0); E.pos.set(p.x, p.y + E.half + 2, p.z); return; }
    const a = this.w(b.x, b.y, 0), c = this.w(b.x + b.dx * b.go, b.y + b.dy * b.go, 0), T = b.go / 300; a.y = Math.max(a.y, c.y - 20) + E.half + 2; c.y += E.half + 4; E.emerge = 0; E.collides = false; E.pos.copy(a); E.heldT = this.g.time + T + 0.3; E.yaw = Math.atan2(b.dx, b.dy); if (E.puppet) E.puppet.yaw3 = E.yaw; E.heldV = [b.dx * 300, b.dy * 300]; E.flung = { t: 0, T, a, b: c, H: null, arc: 0 }; (this.out_ = this.out_ || []).push(E); this.cue('door', [Math.round(b.x), Math.round(b.y), b.k === 'case' ? 1 : 0]);
  }
  tipFor(E) { const a = E.act ? E.act.n : ''; if (a === 'grope' || a === 'flail') return 'His head is on the ground. Shoot it!'; return (E.phase || 1) < 2 ? 'Jump over the green fire.' : 'His head takes the most damage.'; }
  run() { const E = this.foe; if (this.host && this.D.bossT >= 0 && this.thir.t < 0) this.cue('strike'); if (this.boss0 && (this.boss0.dead || this.boss0.remove) && !this.thir.fin) { const b = this.boss0, [x, y] = this.loc(b.pos); this.cue('end', [Math.round(x), Math.round(y), Math.round((b.puppet && b.puppet.yaw3 !== undefined ? b.puppet.yaw3 : b.yaw) * 100) / 100]); } if (E) this.boss0 = E; if (this.out_ && this.out_.length) this.out_ = this.out_.filter((E) => { if (E.dead || E.remove) return false; if (E.flung) return true; E.heldV = null; E.fallT = 0; stance(E, ''); return false; }); }
  // ================================================================ what everyone is told
  extra() { return [this.k, this.clocks.bits, this.pc.t >= 0 ? Math.round(this.pc.t) : -1, this.thir.fin ? 2 : this.thir.t >= 0 ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.clocks.sync(a[1]); if (this.synced) return; this.synced = true; for (let i = 0; i < (a[0] | 0); i++) this.open(i, false); if (a[2] >= 0) this.pc.t = +a[2]; if (a[3] > 1) { this.won = true; this.thir.end(null, false); } else if (a[3]) this.thir.strike(); }
  cued(kind, a) {
    if (this.clocks.cued(kind, a) || this.thir.cued(kind, a)) return; if (kind === 'gate') { this.open(a | 0, true); if (this.host) this.reached(''); return; } if (kind === 'walk') { this.pc.t = 0; loadFolk('cul1'); return; }
    if (kind === 'door') { if (Array.isArray(a)) { const p = this.w(+a[0] || 0, +a[1] || 0, 90); this.loud(a[2] ? 'S_CaseOpen' : 'S_DoorKick', p, 0.8, rnd(0.94, 1.08)); this.g.fx.dust(p, [0.36, 0.38, 0.44], 90); } return; } super.cued(kind, a);
  }
  // ================================================================ the wheels: they roll apart along their track and stand behind the wall
  roll(Q) { for (const w of Q.W) { w.G.position.x = this.A.c[0] + w.e * (WR + Q.x); w.G.rotation.z = w.r0 - w.e * Q.x / WR; } }
  open(i, live) {
    const Q = this.gates[i]; if (!Q || Q.open) return; Q.open = true; Q.down(); this.k = Math.max(this.k, i + 1); this.go1 = this.t; this.g.narrowDirty = true; this.g.flowTimer = 0; if (!live) { Q.x = PARK; Q.t = 9; this.roll(Q); return; } Q.t = 0; this.loud('S_WheelGo', this.w(0, Q.y, 200), 1.7, 1);
  }
  gateTick(dt) {
    for (const Q of this.gates) {
      if (!Q.open || Q.t > 6) { if (!Q.open && this.budLit && this.budNow.i === Q.i) { const j = 1.6 * Math.sin(this.t * 33) * Math.max(0, Math.sin(this.t * 2.1)); Q.x = j; this.roll(Q); } continue; } Q.t += dt; const g = this.g, was = Q.x;
      if (Q.t > 0.22) { Q.v += (Q.x < PARK * 0.62 ? 560 : -330) * dt; Q.v = clamp(Q.v, 0, 620); if (Q.x > PARK * 0.9) Q.v = Math.min(Q.v, 130); Q.x = Math.min(PARK, Q.x + Q.v * dt); if (Q.x >= PARK && !Q.hit) { Q.hit = true; this.loud('S_WheelStop', this.w(0, Q.y, 100), 1.2, 1); g.shakeAt(this.w(0, Q.y, 100), 400); } } this.roll(Q); if (Q.x > was && Math.random() < dt * 30) for (const w of Q.W) g.fx.sparks(V3(w.G.position.x, this.towerZ * 0 + w.G.position.y - UP + 14, w.G.position.z), V3(-w.e, 0.8, rnd(-0.4, 0.4)).normalize(), [1, 0.8, 0.42], 3);
    }
  }
  // ================================================================ the tower's door, its hands, its figures; the planets; the lamps
  townTick(dt) {
    const g = this.g, T = this.t; this.arK += ((this.k > 1 ? 1 : 0) - this.arK) * Math.min(1, dt * 0.6); if (!g.halt.on) this.arms.forEach((A, k) => { A.rotation.y += P.ORR.v[k] * this.arK * dt; }); if (this.sun) this.sun.rotation.y += dt * 0.12 * this.arK;
    for (const f of this.fires) { const w = this.green > f.i ? 1 : 0; if (w !== f.k) { f.k = w; f.q[0].visible = !w; f.q[1].visible = !!w; } const q = 1 + 0.06 * Math.sin(T * 6.1 + f.i * 2) + 0.05 * Math.sin(T * 10.7 + f.i); if (!g.halt.on) f.F.scale.set(1, q, 1); if (g.camera.position.distanceToSquared(f.p) < 3.6e7) g.fx.halo(f.p, w ? [0.36, 1, 0.58] : [1, 0.70, 0.30], 300, 0.40, 0.2); }
    if (this.doorGo && this.doorA < 100) { this.doorV += ((100 - this.doorA) * 3 - this.doorV * 2.4) * dt; this.doorA = Math.min(100, this.doorA + this.doorV * dt); for (const L of this.leaf) L.H.rotation.y = -L.e * this.doorA / DG; }
    if (this.ringV > 0) { this.ring.rotation.y += this.ringV * dt; }
  }
  // ================================================================ the moon goes up with every gate
  skyTick(dt) { const w = MOON[this.k], m = this.moon, k = Math.min(1, dt * 0.16); m.x += (w[0] - m.x) * k; m.y += (w[1] - m.y) * k; m.z += (w[2] - m.z) * k; const l = Math.hypot(m.x, m.y, m.z), s = 1.5; U.moon.value.set(m.x / l * s, m.y / l * s, m.z / l * s, 1); }
  // ================================================================ who goes by on the bridge (as on the ridge over the Hollow)
  procession(dt) {
    const Q = this.pc, g = this.g; if (Q.t < 0) { if (this.host && this.k >= 1 && this.place(g.player.pos) >= 1 && this.t - this.go1 > 4) this.cue('walk'); return; } const len = (WALK.y1 - WALK.y0 + WALK.n * WALK.gap) / WALK.v; if (Q.t > len) { if (Q.m) Q.m.visible = false; return; } if (g.halt.on) return; Q.t += dt;
    if (!Q.B) { if (!isFolk('Candlehead') || !isFolk('Pallbearer')) return; const mk = (n, k) => { const B = new Body3D(n, 1, [1, 1, 1], null, 0); B.visible = false; B.yaw3 = 0; B.seed = k; B.amp = 1; if (B.gait) { B.gait.k = k * 3.1; B.gait.t = k * 1.3; B.gait.ph = k * 1.6; } return B; }; Q.B = { c: [0, 1, 2].map((k) => mk('Candlehead', k)), p: [0, 1].map((k) => mk('Pallbearer', k)) }; for (const B of Q.B.p) for (const q of B.parts) if (q.role === 'Prop') q.visible = false; this.off.push(() => { for (const B of [...Q.B.c, ...Q.B.p]) if (B.dispose) B.dispose(); }); }
    const s = { vel: V3(0, 0, WALK.v), grounded: true, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, frenzy: 0, speedRef: 300, stance: null }; for (const B of [...Q.B.c, ...Q.B.p]) { B.tick(dt, _z, s); B.yaw3 = 0; } if (!Q.m) { Q.m = new THREE.Group(); this.root.add(Q.m); Q.m.rotation.order = 'YXZ'; this.piece(H8.bier(), Q.m); const C = this.piece(crown(), Q.m, 0, 0, 4, 20, 1); C.userData.noShadow = true; }
    const c = this.step(WALK.at), B = Q.B.p[0], up = B.gait ? Math.abs(Math.sin(B.gait.ph)) * 9 : 0; Q.m.visible = !!c; if (c) { Q.m.position.set(c.x, c.y + BIER + up * 0.5, c.z); Q.m.rotation.set(0.02 * Math.sin(this.t * 1.9), 0, 0.025 * Math.sin(this.t * 1.3)); g.fx.halo(_p.set(c.x, c.y + BIER + 110, c.z), [1, 0.78, 0.36], 900, 0.34, 0.2); }
    for (let i = 0; i < WALK.n; i++) { if (Math.abs(i - WALK.at) < 2) continue; const q = this.step(i); if (q) for (const e of i % 2 ? [-1, 1] : [1]) g.fx.halo(_p.set(q.x + 64 * e, q.y + 186, q.z), [1, 0.66, 0.24], 300, 0.55, 0.3); } if ((Q.s = (Q.s ?? 4) - dt) <= 0 && c) { Q.s = rnd(5, 9); this.loud(Math.random() < 0.4 ? 'S_KingWhee' : 'S_KingSqueak', c, 3, rnd(0.95, 1.05)); }
  }
  step(i) { const y = WALK.y0 + this.pc.t * WALK.v - i * WALK.gap; return y < WALK.y0 || y > WALK.y1 ? null : this.abs(BRIDGE.x, y, BRIDGE.z + 26); }
  walk() {
    const Q = this.pc, cam = this.g.camera.position; if (Q.t < 0 || !Q.B) return; for (let i = 0; i < WALK.n; i++) { if (Math.abs(i - WALK.at) === 1) continue; const q = this.step(i); if (!q) continue; const d = cam.distanceTo(q), lod = d < 1300 ? 0 : d < 2300 ? 1 : d < 4200 ? 2 : 3, big = i === WALK.at; if (d > 9000) continue; for (const [u, v] of big ? [[-150, 190], [150, 190], [-150, -190], [150, -190]] : i % 2 ? [[-64, 0], [64, 0]] : [[64, 0]]) { _m.compose(_p.set(q.x + u * 0.5, q.y, q.z + v), _q.identity(), _one); folkDraw(big ? Q.B.p[v > 0 ? 0 : 1] : Q.B.c[(i + (u > 0 ? 1 : 0)) % 3], _m, lod, WHITE, 0, null, false); } }
  }
  // ================================================================ the last of them: they all come at once
  cxTick() { if (this.won) return; if (this.every('in', 2.6)) this.burst(this.size(8), this.players()[0] || this.w(...SQ), { rate: 9, emerge: 0.9, where: () => { const Ps = this.players(), b = Ps.length ? this.nest(Ps[0], Ps) : null; return b ? this.w(b.x + b.dx * b.go, b.y + b.dy * b.go, 60) : this.g.pickSpawn(false); }, each: (E) => { E.frenzyT = 5; } }); }
  bossIn() { return this.w(0, 8640); }
  frame(dt) {
    const g = this.g; if (this.host) this.count(); this.clocks.frame(dt); this.gateTick(dt); this.townTick(dt); this.skyTick(dt); this.procession(dt); this.thir.tick(dt); if (!this.tipped && this.t > 6 && g.tip && this.clocks.free.some((e) => e.p.distanceToSquared(g.player.pos) < 1.9e6)) { this.tipped = true; g.tip('stopClock', 'Shoot a glowing clock. Enemies stand still for 5 seconds, and all the damage you do lands at the end.'); }
  }
}
const _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _z = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), WHITE = [1, 1, 1];
addRules({ clock: { rule: ThirteenOClock, name: "Thirteen O'Clock", line: 'Kill all enemies, then shoot the bone.', goal: null, piece: ['The square', 'Kill the rest of the enemies.'] } });
void GLASS;
