// (NOTES 605) Lantern Hollow: what happens there. The dead are in the village. Out of the square, when it is clear, through the iron gate into the churchyard; through that, up the slopes, to the hill gate; over the hill
// to the great gate. Each is shut with a seal of wax (seals.js). On the way stand grave lamps (gravelamps.js): shoot one, and whoever dies in its light gets up on your side. The dead come out of their graves, out of the
// coffins against the walls and the crypts on the hill, the hounds over the fence, the Candleheads out of the smoke. And when one comes out on the hill, somebody is being carried along the ridge: a crown, with somebody in it.
import * as THREE from 'three';
import { addRules } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Seal } from './seals.js';
import { GraveLamps } from './gravelamps.js';
import { Body3D } from './body3d.js';
import { isFolk, folkDraw, loadFolk } from './folk.js';
import { stance } from './kin.js';
import { DATA } from './data.js';
import { G as U } from './render.js';
import * as P from './props_hollow.js';
import { crown } from './props_throne.js';
import { GATES, LAMPS, GRAVES, COFFINS, CRYPTS, OUT, edge, land, partOf } from './ch8_hollow.js';

const DG = 57.2958, AT = [0.32, 0.66], lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, WIDE = [P.GATEW, P.GATEW, P.GREAT.w - 48], GY = [GATES.yard, GATES.hill, GATES.great], CULT = new Set(['Candlehead', 'Chanter', 'CenserMonk', 'Pallbearer']), MOON = V3(-0.34, 0.40, 0.85).normalize();
const turnAt = (x, y, a, u, v) => { const c = Math.cos(a / DG), s = Math.sin(a / DG); return [x + u * c - v * s, y + u * s + v * c]; };
// where the dead lie: in the ground before their stones, in coffins on end, behind the doors of the crypts. part: 0 the village, 1 the churchyard, 2 the hill
const BEDS = GRAVES.filter((g) => g.m).map((g) => { const [x, y] = turnAt(g.x, g.y, g.yaw, 0, -150); return { x, y, part: partOf(y), k: 'grave' }; }), DOORS = [...COFFINS.map((c) => ({ x: c.x - c.dx * 6, y: c.y - c.dy * 6, dx: c.dx, dy: c.dy, go: 190, part: partOf(c.y), k: 'coffin' })), ...CRYPTS.map((c) => { const d = P.CRYPT[c.k][1] / 2; return { x: c.x + c.dx * (d - 60), y: c.y + c.dy * (d - 60), dx: c.dx, dy: c.dy, go: 330, part: 2, k: 'crypt' }; })];
// the way the crown goes, along the ridge over the hill
const RIDGE = { y0: 3300, y1: 9700, off: 790, v: 158, gap: 205, n: 17, at: 8 }, BIER = 226;
export class LanternHollow extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.k = 0; this.go1 = 0; this.night = 0; this.pc = { t: -1, B: null };
    // ---- the gates: two wings each, and the wall they are while they are shut
    this.gates = GY.map((y, i) => { const w = WIDE[i], h = i === 2 ? 640 : 380, z = this.gh(0, y), G = [-1, 1].map((e) => { const Q = new THREE.Group(); Q.position.copy(this.abs(e * (w + 2), y, z)); this.root.add(Q); this.piece(P.gateWing(-e, w - 4, h), Q); return Q; }); return { i, y, w, z, G, a: 0, v: 0, open: false, t: -1, down: this.wall(0, y, w * 2 + 60, 46, 1500, 0, 0, true) }; });
    this.lamps = new GraveLamps(this, { lamps: LAMPS, on: (i) => partOf(LAMPS[i][1]) <= this.k && !this.won }); this.off.push(() => this.lamps.off());
    g.actorDraw = (b) => { this.lamps.draw(b); this.walk(b); }; this.off.push(() => { g.actorDraw = null; });
    // ---- it gets dark on the way: from the last of the sun over the roofs to the moon over the graves
    { const env = g.env || (g.sky && g.sky.env), sky = new THREE.Color(0x2b2b5e), fog = new THREE.Color(0x84629a), lit = new THREE.Vector4(0.98, 0.86, 0.86, 1.02), sh = new THREE.Vector4(0.37, 0.37, 0.66, 0.87); if (env) { env.mood = (M) => { const k = this.night; if (k <= 0) return; M.sky.lerp(sky, k); M.fog.lerp(fog, k); M.lit.lerp(lit, k); M.shadow.lerp(sh, k); if (M.dusk !== undefined) M.dusk *= 1 - 0.45 * k; }; this.off.push(() => { env.mood = null; }); } }
    U.moon.value.set(MOON.x, MOON.y, MOON.z, 1); this.off.push(() => U.moon.value.set(0, 1, 0, 0));
    // ---- the steps
    const seal = (i) => ({ as: Seal, s: i === 2 ? 1.75 : 1.25, hp: [9, 11, 13][i], p: this.abs(0, GY[i] - 16, this.gh(0, GY[i]) + (i === 2 ? 300 : 196)), n: V3(0, 0, -1), w: i === 2 ? 560 : 660, drop: i === 2 ? 280 : 180, stand: this.w(0, GY[i] - 760, 90) });
    this.bud({ at: AT[0], ...seal(0), where: 'on the gate', then: 'Then shoot the seal on the churchyard gate.', done: () => this.cue('gate', 0) });
    this.bud({ at: AT[1], ...seal(1), ready: () => this.k >= 1, where: 'on the gate', then: 'Then shoot the seal on the hill gate.', done: () => this.cue('gate', 1) });
    this.bud({ at: 1, last: true, ...seal(2), ready: () => this.k >= 2, where: 'on the great gate', then: 'Then shoot the seal on the great gate.', done: () => this.cue('gate', 2) });
    this.after = 'Kill the rest of the enemies.';
  }
  // ================================================================ where people are
  place(p) { return partOf(this.loc(p)[1]); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  spawnD() { return 1900; }
  capK() { return 1.45; } fillK() { return 1.15; } crowdK() { return 1.3; }
  holdOpen() { return this.won && this.t - this.wonT < 3.2 ? 'The portal home opens behind the great gate.' : ''; }
  gateMark(i) { return { pos: this.w(0, GY[i], 330), at: this.w(0, GY[i] + 300, 90), text: 'Go through the gate' }; }
  mark() { const w = this.place(this.g.player.pos); if (w < this.k && !this.won) return this.gateMark(w); return this.budMark(); }
  panel() {
    if (this.won) return null; const w = this.place(this.g.player.pos); if (w < this.k) return { title: 'GOAL', text: 'Go through the gate', prog: '', frac: 0, how: '' };
    const Q = this.budPanel(); if (Q && Q.text === 'Kill all enemies' && this.k === 0 && this.lamps.used < 1) Q.how = 'Shoot a green lamp. Enemies that die in its light fight for you.'; return Q;
  }
  // ================================================================ the lamps, and whom they raise
  ready(T) { return T.lamp !== undefined ? super.ready(T) && this.lamps.ready(T) : super.ready(T); }
  broke(T, dir) { if (T.lamp !== undefined) { T.hp = T.hp0; this.lamps.light(T.lamp); return; } super.broke(T, dir); }
  struck(T, dir, at, dmg) { if (T.lamp !== undefined) { this.g.fx.sparks(at, dir.clone().negate(), [0.5, 1, 0.66], 6); return; } super.struck(T, dir, at, dmg); }
  died(E) { this.lamps.died(E); }
  lureFor(E) { return this.lamps.up.lureFor(E); }
  noRise(p) { const [x, y] = this.loc(p); return !!this.lamps.lit(x, y); }
  // ================================================================ how they come
  spawnAt(fly, type) {
    if (fly || this.won) return null; const D = DATA.enemies[type], m = D ? D.model : '', Ps = this.players(); if (!Ps.length || CULT.has(m) || m === 'Moneybones') return null; const q = Ps[Math.floor(Math.random() * Ps.length)];
    if (m === 'BoneHound') { const e = this.rim(q, Ps); if (!e) return null; this.pend = e; return e.to.clone(); }
    const b = (m === 'Rattler' && Math.random() < 0.45 && this.ambush(q, Ps)) || this.nest(q, Ps, Math.random() < 0.5); if (!b) return null; this.pend = b; return this.w(b.x, b.y, 60);
  }
  // who runs in circles finds some of them coming up out of the ground before him: where he is running to, else where he looks; never nearer than seven metres
  ambush(p, Ps) {
    const v = p.vel, sp = v ? Math.hypot(v.x, v.z) : 0, yw = p.yaw || 0, a0 = sp > 250 ? Math.atan2(v.x, v.z) : Math.atan2(-Math.sin(yw), -Math.cos(yw)), [px, py] = this.loc(p), w = this.place(p); if (w > this.k) return null;
    for (let i = 0; i < 8; i++) { const a = a0 + rnd(-0.8, 0.8), r = rnd(900, 1500), x = px + Math.sin(a) * r, y = py + Math.cos(a) * r; if (partOf(y) !== w || !land(x, y) || !this.ok(x, y, Ps, 720, 3000)) continue; const q = this.w(x, y, 0); if (this.D.openAt(q.x, q.z)) return { k: 'grave', x, y }; } return null;
  }
  ok(x, y, Ps, near, far) { let n = 1e9; for (const p of Ps) { const [a, b] = this.loc(p); n = Math.min(n, Math.hypot(a - x, b - y)); } return n > near && n < far ? n : 0; }
  ahead(x, y, p) { const f = this.g.player, yw = f.yaw || 0, [px, py] = this.loc(p), d = Math.hypot(x - px, y - py) || 1; return ((x - px) * -Math.sin(yw) + (y - py) * -Math.cos(yw)) / d; }
  // a grave, a coffin or a crypt not far off, by preference where one is looking
  nest(p, Ps, door) {
    const L = door ? DOORS : BEDS, w = this.place(p); let best = null, bs = -1e9; for (let i = 0; i < 30; i++) { const b = L[Math.floor(Math.random() * L.length)]; if (!b || b.part !== w || b.part > this.k || (b.usedT && this.t - b.usedT < 5)) continue; const d = this.ok(b.x, b.y, Ps, 720, 2700); if (!d) continue; const s = -Math.abs(d - 1300) * 0.5 + 420 * this.ahead(b.x, b.y, p) + rnd(0, 700); if (s > bs) { bs = s; best = b; } } if (best) { best.usedT = this.t; return best; } return door ? this.nest(p, Ps, false) : null;
  }
  // over the fence, where there is nothing solid behind it
  rim(p, Ps) {
    const [, py] = this.loc(p), w = this.place(p); let best = null, bs = -1e9; for (let i = 0; i < 18; i++) { const e = Math.random() < 0.5 ? 1 : -1, y = py + rnd(-1900, 2400); if (partOf(y) !== w || w === 0) continue; const x = e * edge(y); if (!land(e * (edge(y) - 330), y) || CRYPTS.some((c) => c.e === e && Math.abs(c.y - y) < 620) || (e > 0 && Math.abs(y + 700) < 760)) continue; const d = this.ok(x, y, Ps, 950, 3000); if (!d) continue; const to = this.w(e * (edge(y) - rnd(230, 330)), y + rnd(-90, 90)); if (!this.D.openAt(to.x, to.z)) continue; const s = -Math.abs(d - 1500) * 0.5 + 300 * this.ahead(x, y, p) + rnd(0, 600); if (s > bs) { bs = s; best = { k: 'rim', e, x, y, to }; } } return best;
  }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.isBoss || E.anchored) return;
    if (b.k === 'rim') { const a = this.w(b.x + b.e * 210, b.y, 60), to = b.to.clone(); to.y = this.g.zoneZ(to.x, to.z) + E.half + 4; E.emerge = 0; E.collides = false; E.grounded = false; E.pos.copy(a); E.heldT = this.g.time + 1; E.flung = { t: 0, T: 0.82, a, b: to, H: null, arc: 250 }; stance(E, 'pounce'); if (E.stance) E.stance.t = 0.4; (this.out_ = this.out_ || []).push(E); return; }
    if (b.k === 'grave') { const p = this.w(b.x, b.y, 0); E.pos.set(p.x, p.y + E.half + 2, p.z); return; }
    // out of the door and a few steps into the open
    if (E.radius > 74) { const p = this.w(b.x + b.dx * (b.go + 60), b.y + b.dy * (b.go + 60), 0); E.pos.set(p.x, p.y + E.half + 2, p.z); return; }
    const a = this.w(b.x, b.y, 0), c = this.w(b.x + b.dx * b.go, b.y + b.dy * b.go, 0), l = b.go, T = l / 300; a.y = Math.max(a.y, c.y - 20) + E.half + 2; c.y += E.half + 4; E.emerge = 0; E.collides = false; E.pos.copy(a); E.heldT = this.g.time + T + 0.3; E.yaw = Math.atan2(b.dx, b.dy); if (E.puppet) E.puppet.yaw3 = E.yaw; E.heldV = [b.dx * 300, b.dy * 300]; E.flung = { t: 0, T, a, b: c, H: null, arc: 0 }; (this.out_ = this.out_ || []).push(E); this.cue('door', [Math.round(b.x), Math.round(b.y), b.k === 'crypt' ? 1 : 0]);
  }
  // ================================================================ what everyone is told
  extra() { return [this.won ? 3 : this.k, this.lamps.bits, this.pc.t >= 0 ? Math.round(this.pc.t) : -1]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.lamps.sync(a[1]); if (this.synced) return; this.synced = true; const k = a[0] | 0; for (let i = 0; i < k; i++) this.open(i, false); if (a[2] >= 0) this.pc.t = +a[2]; }
  cued(kind, a) {
    if (this.lamps.cued(kind, a)) return; if (kind === 'gate') { this.open(a | 0, true); if (this.host && a < 2) this.reached(''); return; } if (kind === 'walk') { this.pc.t = 0; loadFolk('cul1'); return; }
    if (kind === 'door') { if (Array.isArray(a)) { const p = this.w(+a[0] || 0, +a[1] || 0, 90); this.loud(a[2] ? 'S_CryptDoor' : 'S_CofOpen', p, 0.8, rnd(0.94, 1.08)); this.g.fx.dust(p, [0.36, 0.34, 0.34], 90); } return; } super.cued(kind, a);
  }
  // the seal is gone: the wings swing away from you
  open(i, live) {
    const Q = this.gates[i]; if (!Q || Q.open) return; Q.open = true; Q.down(); if (i < 2) { this.k = Math.max(this.k, i + 1); this.go1 = this.t; } else { this.won = true; this.wonT = this.t; this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); } this.g.narrowDirty = true; this.g.flowTimer = 0; if (!live) { Q.a = 104; Q.t = 9; this.turn(Q); if (i === 2) this.wonT = -99; return; }
    Q.t = 0; this.loud(i === 2 ? 'S_GateGreat' : 'S_GateIron', this.w(0, Q.y, 200), 1.6, 1); if (i === 2) { this.g.hazards.list.forEach((q) => { if (q.kind === 'Marker') q.age = q.life + 1; }); this.g.audio.play('S_Win', 0.8); }
  }
  turn(Q) { for (const [j, e] of [-1, 1].entries()) Q.G[j].rotation.y = e * Q.a / DG; }
  gateTick(dt) { for (const Q of this.gates) { if (!Q.open || Q.t > 5) { if (!Q.open) { const j = this.budLit && this.budNow.i === Q.i ? 0.25 * Math.sin(this.t * 31) * Math.max(0, Math.sin(this.t * 2.1)) : 0; Q.a = j; this.turn(Q); } continue; } Q.t += dt; const F = Q.i === 2 ? 1.7 : 1.15; Q.v += ((104 - Q.a) * 2.4 * F - Q.v * 2.1) * dt; Q.a += Q.v * dt; if (Q.a > 109) { Q.a = 109; if (Q.v > 30 && !Q.hit) { Q.hit = true; this.loud('S_GateStop', this.w(0, Q.y, 100), 1, 1); } Q.v *= -0.35; } this.turn(Q); } }
  // ================================================================ who is carried along the ridge: candles two by two, four with a coffin's load of gold on their shoulders, and candles again
  procession(dt) {
    const Q = this.pc, g = this.g; if (Q.t < 0) { if (this.host && this.k === 2 && !this.won && this.place(g.player.pos) === 2 && this.t - this.go1 > 1.5) this.cue('walk'); return; } const len = (RIDGE.y1 - RIDGE.y0 + RIDGE.n * RIDGE.gap) / RIDGE.v; if (Q.t > len) { if (Q.m) Q.m.visible = false; return; } Q.t += dt;
    if (!Q.B) { if (!isFolk('Candlehead') || !isFolk('Pallbearer')) return; const mk = (n, k) => { const B = new Body3D(n, 1, [1, 1, 1], null, 0); B.visible = false; B.yaw3 = 0; B.seed = k; B.amp = 1; if (B.gait) { B.gait.k = k * 3.1; B.gait.t = k * 1.3; B.gait.ph = k * 1.6; } return B; }; Q.B = { c: [0, 1, 2].map((k) => mk('Candlehead', k)), p: [0, 1].map((k) => mk('Pallbearer', k)) }; for (const B of Q.B.p) for (const q of B.parts) if (q.role === 'Prop') q.visible = false; this.off.push(() => { for (const B of [...Q.B.c, ...Q.B.p]) if (B.dispose) B.dispose(); }); }
    const S = (v) => ({ vel: V3(0, 0, v), grounded: true, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, frenzy: 0, speedRef: 300, stance: null }), s = S(RIDGE.v); for (const B of [...Q.B.c, ...Q.B.p]) { B.tick(dt, _z, s); B.yaw3 = 0; } if (!Q.m) { Q.m = new THREE.Group(); this.root.add(Q.m); Q.m.rotation.order = 'YXZ'; this.piece(P.bier(), Q.m); const C = this.piece(crown(), Q.m, 0, 0, 4, 20, 1); C.userData.noShadow = true; }
    const c = this.step(RIDGE.at), B = Q.B.p[0], up = B.gait ? Math.abs(Math.sin(B.gait.ph)) * 9 : 0; Q.m.visible = !!c; if (c) { Q.m.position.set(c.p.x, c.p.y + BIER + up * 0.5, c.p.z); Q.m.rotation.set(0.02 * Math.sin(this.t * 1.9), c.a, 0.025 * Math.sin(this.t * 1.3)); g.fx.halo(_p.set(c.p.x, c.p.y + BIER + 110, c.p.z), [1, 0.78, 0.36], 620, 0.30, 0.2); }
    for (let i = 0; i < RIDGE.n; i++) { if (Math.abs(i - RIDGE.at) < 2) continue; const q = this.step(i); if (q) for (const e of i % 2 ? [-1, 1] : [1]) g.fx.halo(_p.set(q.p.x + Math.cos(q.a) * 64 * e, q.p.y + 186, q.p.z - Math.sin(q.a) * 64 * e), [1, 0.66, 0.24], 190, 0.5, 0.3); } if ((Q.s = (Q.s ?? 4) - dt) <= 0 && c) { Q.s = rnd(5, 9); this.loud(Math.random() < 0.4 ? 'S_KingWhee' : 'S_KingSqueak', c.p, 2.4, rnd(0.95, 1.05)); }
  }
  // where the i-th pair of them is by now
  step(i) { const y = RIDGE.y0 + this.pc.t * RIDGE.v - i * RIDGE.gap; if (y < RIDGE.y0 || y > RIDGE.y1) return null; const at = (v) => edge(v) + RIDGE.off + 60 * Math.sin(v * 0.0016), x = at(y), p = this.w(x, y, 0), d = at(y + 50) - x; return { p, a: Math.atan2(d, 50) }; }
  walk() {
    const Q = this.pc, cam = this.g.camera.position; if (Q.t < 0 || !Q.B) return; for (let i = 0; i < RIDGE.n; i++) { if (Math.abs(i - RIDGE.at) === 1) continue; const q = this.step(i); if (!q) continue; const d = cam.distanceTo(q.p), lod = d < 1300 ? 0 : d < 2300 ? 1 : d < 4200 ? 2 : 3, big = i === RIDGE.at, c = Math.cos(q.a), s = Math.sin(q.a); for (const [u, v] of big ? [[-150, 190], [150, 190], [-150, -190], [150, -190]] : i % 2 ? [[-64, 0], [64, 0]] : [[64, 0]]) { _e.set(0, q.a, 0); _q.setFromEuler(_e); const x = q.p.x + c * u + s * v, z = q.p.z - s * u + c * v; _m.compose(_p.set(x, this.T_.H(x, z), z), _q, _one); folkDraw(big ? Q.B.p[v > 0 ? 0 : 1] : Q.B.c[(i + (u > 0 ? 1 : 0)) % 3], _m, lod, WHITE, 0, null, d < 3600); } }
  }
  // ================================================================ the last of them: they all come at once
  cxTick() { if (this.won) return; if (this.every('in', 2.6)) this.burst(this.size(8), this.players()[0] || this.w(0, 7000), { rate: 9, emerge: 0.9, where: () => { const Ps = this.players(), b = Ps.length ? this.nest(Ps[0], Ps, false) : null; return b ? this.w(b.x, b.y, 60) : this.g.pickSpawn(false); }, each: (E) => { E.frenzyT = 5; } }); }
  run() { if (this.out_ && this.out_.length) this.out_ = this.out_.filter((E) => { if (E.dead || E.remove) return false; if (E.flung) return true; E.heldV = null; E.fallT = 0; stance(E, ''); return false; }); }
  frame(dt) {
    const g = this.g, y = this.loc(g.player.pos)[1], want = ease((y + 5600) / 9800); this.night += (want - this.night) * Math.min(1, dt * 0.9); if (this.host) this.count(); this.lamps.frame(dt); this.gateTick(dt); this.procession(dt); if (!this.tipped && this.t > 6 && g.tip && this.lamps.free.some((e) => e.p.distanceToSquared(g.player.pos) < 1.7e6)) { this.tipped = true; g.tip('graveLamp', 'Shoot a green lamp. Whoever dies in its light gets up and fights for you for 10 seconds.'); }
  }
}
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _z = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), WHITE = [1, 1, 1];
addRules({ hollow: { rule: LanternHollow, name: 'Lantern Hollow', line: 'Kill all enemies, then shoot the seal.', goal: null, piece: ['The great gate', 'Kill them all, then shoot the seal on the great gate.'] } });
void OUT; void lerp;
