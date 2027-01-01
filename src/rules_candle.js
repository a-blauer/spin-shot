// (NOTES 611) The Candle Cathedral: what happens there. Up the stair, whose steps are keys, to the west door, which is barred with a candle as thick as a tree; through the nave, where three keyboards lie in the floor, to the screen: its gate hangs on the same rope as the
// great wheel of lights, and a seal of wax holds both. Shot, the wheel comes down and the gate goes up. In the choir sits Father Tallow with his back to you and plays, from the moment you come in (vespers.js); when his people are down he turns round.
// The keys (keys.js) burn behind whoever runs over them. Now and then he plays some himself: those turn red, and they burn gnomes.
// The wax people get up out of the wax that has run together in the corners, the singers come out of their stalls, and what sits on the ledges is not all stone.
import * as THREE from 'three';
import { addRules } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { WaxLock } from './waxlock.js';
import { Keys, WARN } from './keys.js';
import { WindowLight } from './candlelight.js';
import { Vespers } from './vespers.js';
import { stance } from './kin.js';
import { DATA } from './data.js';
import { Body3D } from './body3d.js';
import { isFolk, folkDraw } from './folk.js';
import { G as U, toonMaterial } from './render.js';
import * as P from './props_church.js';
import * as Q from './props_organ.js';
import { crown } from './props_throne.js';
import { FLIGHTS, FLOOR, FRONTY, NAVE0, SCREENY, ORGY, SEAT, BACKY, MID, KEYS, HEAPS, LEDGES, STALLS, GREAT, DROPS, DROPZ, CROWNZ, MANUALS, CSTANDS, partOf, chainUp, keyAt, PART } from './ch8_candle.js';
const DG = 57.2958, AT = [0.34, 0.68], F = FLOOR - 4, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, { sin, cos } = Math, BARY = FRONTY + 126, WAX = [[0.90, 0.80, 0.52], [0.80, 0.68, 0.40], [0.96, 0.88, 0.66]], IRONC = [[0.24, 0.24, 0.27], [0.18, 0.18, 0.20]], GW = 620, DW = 300, DOWNZ = 40, HOOKZ = 3500, SEATY = SEAT[1] - 4;      // SEATY: where he stands when he sits
// the light: outside, and in the church (light_candle.json in tools/look); and when every flame in it is out
const IN = { sky: new THREE.Color(0x171018), fog: new THREE.Color(0x6a4a42), lit: [1.20, 1.00, 0.76, 1.04], sh: [0.43, 0.36, 0.46, 0.91], fs: 5200, fd: 0.00003, fm: 0.52, spr: [1.05, 0.94, 0.84] }, OFF_ = { sky: new THREE.Color(0x1a2656), fog: new THREE.Color(0x3c4a80), lit: [0.62, 0.74, 1.00, 1.0], sh: [0.20, 0.25, 0.42, 0.90], fs: 4200, fd: 0.00005, fm: 0.6, spr: [0.78, 0.88, 1.06] };
const SHADE = [[0.16, 0.20, 0.42, 0.3, 1.2], [0.26, 0.20, 0.40, 0.3, 1.2], [0.10, 0.14, 0.30, 0.3, 1.2]], ONES = [1, 1, 1], MOON = [-0.46, 0.40, 0.79];
export class CandleCathedral extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.k = 0; this.go1 = 0; this.inK = 0; this.dark = 0; this.jobs = []; this.out_ = []; this.playT = 9;
    const grp = (x, y, z, yaw = 0) => { const G = new THREE.Group(); G.position.copy(this.abs(x, y, z)); G.rotation.y = -yaw / DG; this.root.add(G); return G; }, glowy = (pair, G, k = 1) => { const m = this.piece(pair, G, 0, 0, 0, 0, 1, k); m.userData.noShadow = true; return m; }; this.grp = grp;
    // ---- the organ and the wall behind it
    { const G = (this.organ = grp(0, ORGY, F)); this.sides = [-1, 1].map((e) => { const S = new THREE.Group(); G.add(S); this.piece(Q.organSide(e), S); return S; }); this.skull = new THREE.Group(); G.add(this.skull); this.piece(Q.organSkull(), this.skull); this.eyes = glowy(Q.organGlow(), this.skull, 1); const B = grp(0, BACKY, F); this.wallB = [this.piece(P.backWall(0), B), null]; this.wallG = B; { const S = (this.stool = grp(0, SEAT[1] - 18, F + 12)); this.piece(Q.stool(), S); this.stT = -1; } }
    // ---- the door, and what bars it
    this.leaf = [1, -1].map((e) => { const G = grp(-e * 452, NAVE0 - 20, F); this.piece(P.churchDoor(e), G); return { G, e, a: 0, v: 0 }; }); for (const e of [-1, 1]) this.piece(P.barHook(), grp(e * 487, FRONTY + 236, F + P.BAR.z));
    this.bar = [-1, 1].map((e) => { const G = grp(0, BARY, F + P.BAR.z), I = new THREE.Group(); G.add(I); this.piece(P.barCandle(e), I); return { G, I, e, go: false, v: V3(), rest: false }; });
    // ---- the gate of the choir, the great wheel, and the rope between them
    { const G = grp(0, SCREENY, F); this.piece(P.screenGate(), G); this.scr = { G, z: 0, v: 0 }; const W = grp(GREAT[0], GREAT[1], F + GREAT[2]), T = new THREE.Group(); W.add(T); this.piece(Q.wheel(GW, 24), T); this.great = { G: W, T, glow: glowy(Q.wheelGlow(GW, 24), T, 1), z: GREAT[2], v: 0, t: -1 }; this.ropes = [0, 1].map(() => { const m = new THREE.Mesh(ROPE, this.ropeM || (this.ropeM = toonMaterial({ color: 0x8a6a42 }))); this.root.add(m); return m; }); this.own.push(this.ropeM); this.pull = V3().copy(this.abs(GREAT[0], GREAT[1], F + 3460)); { const H = grp(GREAT[0], GREAT[1], F + 3460); this.piece(chainUp(560), H); } this.span(); }
    this.gates = [this.wall(0, NAVE0 - 20, 980, 50, 1300, 0, 0, true), this.wall(0, SCREENY + 24, 960, 50, 1100, 0, 0, true)];
    // ---- the lights over the choir, and the crown
    this.drops = DROPS.map(([x, y], i) => { const G = grp(x, y, F + DROPZ, i * 25), T = new THREE.Group(); G.add(T); this.piece(Q.wheel(DW, 12), T); const gl = glowy(Q.wheelGlow(DW, 12), T, 1), C = grp(x, y, F + DROPZ + DW * 1.15); this.piece(chainUp(4200), C); return { i, x, y, G, T, C, gl, z: DROPZ, tx: x, ty: y, m: '', t: 0 }; });
    { const G = (this.crownG = grp(MID[0], MID[1], F + CROWNZ)), C = (this.crown = new THREE.Group()); G.add(C); this.piece(crown(), C, 0, 0, 0, 20, 1.15); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.2832 + 0.4, H = new THREE.Group(); H.position.set(168 * cos(a), 110, 168 * sin(a)); H.rotation.set(0.30 * -sin(a), 0, 0.30 * cos(a)); C.add(H); this.piece(chainUp(560), H); } this.piece(chainUp(2600), C, 0, 0, 640); }
    // ---- what can go out, in this order: the stands, his wheels, the eyes of the organ; and the lamps that go with them
    this.fires = CSTANDS.map(([x, y], i) => { const G = this.group(x, y, 0, i * 50), m = glowy(Q.standGlow(i), G, 1); m.scale.setScalar(i > 3 ? 1.15 : 1); return { p: this.w(x, y, 420), on: (v) => { m.visible = v; } }; }); for (const D of this.drops) { D.lit = true; this.fires.push({ p: D.G.position, on: (v) => { D.lit = v; } }); } this.eyeOn = true; this.fires.push({ p: this.abs(0, ORGY - 200, F + 1628), on: (v) => { this.eyeOn = v; } }); this.lamps = (g.world.lights || []).filter((L) => { const y = L.p.z - this.A.c[1], x = L.p.x - this.A.c[0]; return Math.abs(x) < 4000 && y > SCREENY && y < 11000; }); for (const L of this.lamps) L.pow0 = L.pow0 || L.pow; this.off.push(() => { for (const L of this.lamps) L.pow = L.pow0; });
    // ---- the moon, and what comes of it through the windows
    this.moonl = new WindowLight(this); this.off.push(() => this.moonl.dispose()); U.moon.value.set(...MOON, 1); this.off.push(() => U.moon.value.set(0, 1, 0, 0)); { const env = g.env; if (env) { env.mood = (M) => this.mood(M); this.off.push(() => { env.mood = null; }); } }
    // ---- the keys
    this.keys = new Keys(this, { on: (p) => p <= this.k && !this.won, note: (k, his, mine, dull) => this.note(k, his, mine, dull) });
    // ---- who sits on the ledges until he is wanted
    this.still = LEDGES.map((L, i) => ({ ...L, i, on: true, t: 0 })); this.sb = null; g.actorDraw = (b) => { this.stones(b); this.ves.draw(b); }; this.ves = new Vespers(this); this.seat = { p: this.w(SEAT[0], SEATY), yaw: 0, hands: { p: this.abs(0, SEATY + 92, F + Q.ORGAN.desk + 46), yaw: 0 } }; this.off.push(() => { g.actorDraw = null; this.ves.dispose(); });
    // ---- the steps
    this.bud({ as: WaxLock, kind: 'bar', at: AT[0], s: 1, hp: 10, p: this.abs(0, BARY, F + P.BAR.z), n: V3(0, 0, -1), stand: this.w(0, FRONTY - 760, 90), where: 'on the door', then: 'Then shoot the candle that bars the door.', done: () => this.cue('gate', 0) });
    this.bud({ as: WaxLock, kind: 'seal', at: AT[1], s: 1, hp: 12, p: this.abs(0, SCREENY - 14, F + 470), n: V3(0, 0, -1), stand: this.w(0, SCREENY - 900, 90), where: 'on the gate', then: 'Then shoot the wax seal on the gate.', ready: () => this.k >= 1, done: () => this.cue('gate', 1) }); this.after = 'Kill the rest of the enemies.';
    // ---- what stands inside hangs on one nail: none of it is drawn while the door is shut (looks)
    this.inside = new THREE.Group(); { const o = this.root.position, skip = new Set([...this.bar.map((b) => b.G), ...this.leaf.map((l) => l.G), this.keys.gm, this.keys.fm]), wp = V3(); this.root.updateMatrixWorld(true); for (const q of [...this.root.children]) { const y = q.getWorldPosition(wp).z - this.A.c[1], K = this.keys.sets.find((s) => s.m === q); if (!skip.has(q) && (K ? K.L[0].part > 0 : y > NAVE0 + 40)) this.inside.add(q); } void o; this.root.add(this.inside); } g.world.show([PART.IN, PART.OUT, PART.BACK]);
  }
  // the inside while the door is shut, the hill when one is far in, what is behind the church until its wall is broken: not drawn (all of it is at first, so that the graphics card has seen it)
  looks() { const W = this.g.world, y = this.g.camera.position.z - this.A.c[1], all = this.t < 2 || window.__allParts, a = all || this.k > 0 || y > NAVE0 - 60, b = all || y < NAVE0 + 1800, c = all || !!this.ves.fin || this.won; this.inside.visible = a; const L = this.partL || (this.partL = []); L.length = 0; if (a) L.push(PART.IN); if (b) L.push(PART.OUT); if (c) L.push(PART.BACK); W.show(L); }
  // (main.js, behind the loading screen)
  loadJobs() { return []; }
  // ================================================================ where people are
  place(p) { return partOf(this.loc(p)[1]); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  spawnD() { return 1900; }
  capK() { return 1.15; } fillK() { return 1.05; } crowdK() { return 1.15; }
  bed() { return this.inK > 0.5 ? 'S_AmbChurch' : 'S_AmbHill'; }
  get shade() { const a = this.inK, b = this.dark, S = this.sh_ || (this.sh_ = SHADE[0].slice()); for (let i = 0; i < 5; i++) { const q = SHADE[0][i] + (SHADE[1][i] - SHADE[0][i]) * a; S[i] = q + (SHADE[2][i] - q) * b; } return S; }
  mood(M) {
    const a = this.inK, b = this.dark, go = (A, k) => { if (k <= 0) return; M.sky.lerp(A.sky, k); M.fog.lerp(A.fog, k); for (const [q, v] of [[M.lit, A.lit], [M.shadow, A.sh]]) { q.x += (v[0] - q.x) * k; q.y += (v[1] - q.y) * k; q.z += (v[2] - q.z) * k; if (q.w !== undefined) q.w += (v[3] - q.w) * k; } M.fogStart += (A.fs - M.fogStart) * k; M.fogDensity += (A.fd - M.fogDensity) * k; M.fogMax += (A.fm - M.fogMax) * k; if (M.sprite) { M.sprite.r += (A.spr[0] - M.sprite.r) * k; M.sprite.g += (A.spr[1] - M.sprite.g) * k; M.sprite.b += (A.spr[2] - M.sprite.b) * k; } }; go(IN, a); go(OFF_, b);
  }
  // ================================================================ the fight (boss_tallow_ai.js, vespers.js)
  get enterL() { return 0.9; }
  bossIn() { return this.w(SEAT[0], SEATY); }
  get foe() { const B = this.g.boss; return B && !B.dead && !B.remove ? B : null; }
  // where he may be: the floor of the choir, and the way to his seat
  hold(x, y, m = 0) { const X = 2330 - m, a = [clamp(x, -X, X), clamp(y, 4260 + m, 8180 - m)]; if (y > 8180 - m && Math.abs(x) < 640 - m * 0.6) { a[0] = x; a[1] = Math.min(y, SEAT[1] - 60); } return a; }
  scald(E) { if (!(E.scT > this.g.time)) { E.scT = this.g.time + 0.25; this.g.fx.sparks(E.pos.clone().add(V3(0, -60, 0)), V3(0, 1, 0), [1, 0.74, 0.34], 8); } }
  holdOpen() { return this.ves.busy() ? 'The portal home opens in a moment.' : ''; }
  // as he gets up, the bench goes over
  tallowIs(E, Q_, dt) { void Q_; const n = E.act ? E.act.n : ''; if (this.stT < 0 && ((n === 'enter' && E.act.t > 2.2) || (n && n !== 'enter') || (E.phase || 1) > 1)) { this.stT = n === 'enter' ? 0 : 9; if (this.stT === 0) this.stS = 0; } if (this.stT < 0 || this.stT > 2) { if (this.stT > 2 && this.stT < 10) { this.stT = 10; this.bench(1); } return; } this.stT += dt; const t = this.stT, k = Math.min(1, t / 0.34) ** 2; this.bench(t < 0.34 ? k : 1, t); if (t >= 0.34 && !this.stS) { this.stS = 1; this.loud('S_BenchFall', this.stool.position, 1.2, 1); this.g.fx.dust(this.stool.position.clone(), [0.5, 0.46, 0.42], 90); } }
  bench(k, t = 9) { const S = this.stool, b = t > 0.34 ? 0.10 * Math.exp(-(t - 0.34) * 9) * Math.abs(sin((t - 0.34) * 22)) : 0, s = Math.min(1, t / 0.7); S.rotation.set((1.5708 - b) * k, 0.5 * s, 0, 'YXZ'); S.position.copy(this.abs(230 * s * (2 - s), SEAT[1] - 18 - 60 * s, F + 12 + 34 * k)); }
  // ---- what he plays: [[key, when], ..]. kind and arg say all of it, so that every machine has the same
  tune(kind, arg) {
    const L = [], R_ = (r) => KEYS.filter((k) => k.part === 2 && k.row === r), M_ = (r) => KEYS.filter((k) => k.part === 1 && k.row === r && k.t === 'white'), d = arg & 1, [A, B] = [R_(0), R_(1)];
    if (kind === 0) { const S = d ? B.slice().reverse() : B; S.forEach((k, i) => L.push([k.i, i * 0.20])); if (arg & 2) (d ? A : A.slice().reverse()).forEach((k, i) => L.push([k.i, 0.5 + i * 0.17])); }          // from one side to the other, the inner ring against it
    else if (kind === 1) { for (const k of [...A, ...B]) L.push([k.i, k.dark === !d ? 0 : 1.35]); }                                       // all the black ones, then all the white ones
    else if (kind === 2) { const a = [A, B]; a[d].forEach((k) => L.push([k.i, 0])); a[1 - d].forEach((k) => L.push([k.i, 1.75])); }         // one ring, then the other
    else if (kind === 3) { const n = B.length - 1; B.forEach((k, i) => L.push([k.i, Math.min(i, n - i) * 0.24])); A.forEach((k, i) => L.push([k.i, 1.5 + Math.abs(i - 6) * 0.16])); }    // from both ends to the middle, and out from the middle again
    else if (kind === 4) { const m = (arg >> 1) % 3, S = d ? M_(m).slice().reverse() : M_(m); S.forEach((k, i) => L.push([k.i, i * 0.20])); }                // the nave: along a keyboard
    else if (kind === 5) { const m = (arg >> 1) % 3; M_(m).forEach((k, i) => L.push([k.i, i % 2 === d ? 0 : 1.35])); }                    // every other one, and then the rest
    return L;
  }
  long(kind, L) { return L.reduce((a, q) => Math.max(a, q[1]), 0) + (kind === 2 ? 1.35 : WARN) + 0.6; }
  // the host: he plays something. Gives how long it takes. auto: his two old hands by themselves
  phrase(E, n, auto) {
    const P0 = this.players()[0] || this.g.player.pos, ks = auto ? [0, 6, 6] : [0, 1, 3, 2, 6]; let kind = ks[Math.floor(Math.random() * ks.length)]; if (kind === this.lastK && !auto) kind = ks[(ks.indexOf(kind) + 1) % ks.length]; this.lastK = kind; const dmg = E ? E.attackDamage * 0.85 : this.dmg(1.1);
    if (kind === 6) { const N = auto ? 4 : 6; this.chase = { n: N, t: 0, dmg }; void P0; return N * 0.55 + WARN + 0.4; }
    const arg = (Math.random() < 0.5 ? 1 : 0) | (!auto && E && Math.random() < 0.5 ? 2 : 0); this.cue('ph', [kind, arg]); const L = this.tune(kind, arg), W = kind === 2 ? 1.35 : WARN; for (const [i, t] of L) this.jobs.push({ t, f: () => this.keys.hostile(i, W, dmg, E ? E.boss.name : 'The organ') }); return this.long(kind, L);
  }
  chaseTick(dt) { const C = this.chase; if (!C) return; if ((C.t -= dt) > 0) return; C.t = 0.55; const Ps = this.players(), p = Ps[C.n % Math.max(1, Ps.length)]; if (p) { const v = this.g.player.pos === p ? this.g.player.vel : V3(), [x, y] = this.loc(p), i = keyAt(x + v.x * 0.45 * WARN, y + v.z * 0.45 * WARN); if (i >= 0 && KEYS[i].part === 2) { const S = [i], k = KEYS[i]; for (const q of KEYS) if (q.part === 2 && q.row === k.row && Math.abs(q.n - k.n) === 1 && Math.random() < 0.5) S.push(q.i); this.cue('red', S); for (const j of S) this.keys.hostile(j, WARN, C.dmg, this.foe ? this.foe.boss.name : 'The organ'); } } if (--C.n <= 0) this.chase = null; }
  // before he turns round, he plays on, and now and then at you
  plays(dt) { if (this.foe || this.won || this.D.bossT >= 0) return; const Ps = this.players(); if (!Ps.length || (this.playT -= dt) > 0) return; const p = Ps[Math.floor(Math.random() * Ps.length)], w = this.place(p), y = this.loc(p)[1]; if (w < 1 || w !== this.k || this.g.aliveCount() < 3) { this.playT = 2; return; } this.playT = rnd(12, 16); if (w === 2) { this.phrase(null, 0, false); return; } let m = 0; MANUALS.forEach((q, i) => { if (Math.abs(q - y) < Math.abs(MANUALS[m] - y)) m = i; }); const kind = Math.random() < 0.6 ? 4 : 5, arg = (Math.random() < 0.5 ? 1 : 0) | (m << 1); this.cue('ph', [kind, arg]); const L = this.tune(kind, arg), dmg = this.dmg(1.1); for (const [i, t] of L) this.jobs.push({ t, f: () => this.keys.hostile(i, WARN, dmg, 'The organ') }); }
  // ---- a key sounds. One sample for an octave; his are another stop, and louder
  note(k, his, mine, dull = false) { const o = clamp(Math.floor(k.note / 12), 0, 3), p = 2 ** ((k.note - o * 12) / 12), at = this.keys.pos(k); if (his) { if (!(this.hisT > this.t)) { this.hisT = this.t + 0.03; this.g.audio.playAt('S_OrgRed' + Math.min(o, 2), at, 0.9, p * (o > 2 ? 2 : 1)); this.ves.strike(k.i); } return; } this.g.audio.playAt('S_Org' + o, at, mine ? (dull ? 0.22 : 0.62) : 0.4, p); }
  // ================================================================ his lights: down off their hooks, and up again
  // (the nearest one that hangs; it swings over to wherever he wants it: drop)
  nextDrop(p, used) { let b = -1, bd = 1e9; for (const D of this.drops) { if (D.m || (used && used.has(D.i))) continue; const q = this.abs(D.x, D.y, 0), d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = D.i; } } return b; }
  drop(i, T, x, y) { const D = this.drops[i]; if (!D || D.m === 'fall') return; D.m = 'fall'; D.t = 0; D.dur = T; D.z0 = D.z; D.tx = x === undefined ? D.x : x; D.ty = y === undefined ? D.y : y; this.loud('S_LampDown', D.G.position, 1.3, rnd(0.95, 1.05)); }
  dropsTick(dt) {
    for (const D of this.drops) { D.t += dt; const g = this.g; let k = D.m === 'down' ? 1 : 0, tilt = 0; if (D.m === 'fall') { const u = clamp(D.t / D.dur, 0, 1); k = u ** 1.35; tilt = 0.55 * sin(Math.PI * u ** 0.8); D.z = D.z0 + (DOWNZ - D.z0) * u ** 2.3; if (u >= 1) { D.m = 'down'; D.t = 0; D.z = DOWNZ; } } else if (D.m === 'down') { D.z = DOWNZ + 26 * Math.abs(sin(D.t * 13)) * Math.exp(-D.t * 6); if (D.t > 3.4) { D.m = 'up'; D.t = 0; this.loud('S_WheelHoist', D.G.position, 1, 1); } } else if (D.m === 'up') { const u = clamp(D.t / 2.6, 0, 1); k = 1 - ease(u); D.z = DOWNZ + (DROPZ - DOWNZ) * ease(u); if (u >= 1) { D.m = ''; D.z = DROPZ; } }
      const w = D.m === 'down' ? 0.05 * Math.exp(-D.t * 4) * sin(D.t * 17) : 0.012 * sin(this.t * 0.9 + D.i); D.T.rotation.set(w, 0, w * 0.7); const dx = D.tx - D.x, dy = D.ty - D.y, l = Math.hypot(dx, dy); D.G.position.set(this.A.c[0] + D.x + dx * k, F + D.z, this.A.c[1] + D.y + dy * k); if (tilt && l > 60) { _q.setFromAxisAngle(_p.set(dy / l, 0, -dx / l), tilt * Math.min(1, l / 700)); _q2.copy(D.G.quaternion).invert().multiply(_q).multiply(D.G.quaternion); D.T.quaternion.premultiply(_q2); }
      // its chain goes from it to the hook it hangs from
      D.C.position.copy(D.G.position); D.C.position.y += DW * 1.15; if (k > 0.001 && l > 20) { _p.set(this.A.c[0] + D.x, F + HOOKZ, this.A.c[1] + D.y).sub(D.C.position).normalize(); D.C.quaternion.setFromUnitVectors(UP, _p); } else D.C.quaternion.identity(); D.gl.visible = D.lit; const d = g.camera.position.distanceToSquared(D.G.position); if (d < 3e7 && D.lit) g.fx.halo(_p.copy(D.G.position).add(V3(0, 110, 0)), [1, 0.66, 0.26], 700, 0.34, 0.16); }
  }
  // ---- what has set where he poured it: a mound that sinks away
  stump(x, y, d) { this.cue('mound', [Math.round(x), Math.round(y), Math.round(d * 100)]); }
  // ================================================================ how they come
  spawnAt(fly, type) {
    if (fly || this.won) return null; const D = DATA.enemies[type], m = D ? D.model : '', Ps = this.players(); if (!Ps.length) return null; const q = Ps[Math.floor(Math.random() * Ps.length)], w = this.place(q); let b = null;
    if (m === 'Gargoyle') b = this.ledge(q, w); else if (m === 'Waxling') b = this.spot(HEAPS.map(([x, y]) => ({ k: 'heap', x, y })), q, w, 600, 3000); else if (m === 'Chorister' && w === 2 && Math.random() < 0.7) b = this.spot(STALLS.flatMap(([x, y, a]) => [-240, -80, 80, 240].map((v) => ({ k: 'stall', x: x + Math.sign(x) * 60, y: y + v, e: Math.sign(x), a }))), q, w, 700, 3200);
    if (!b) return null; this.pend = b; return this.abs(b.x, b.y, b.k === 'ledge' ? b.z + 100 : this.gh(b.x, b.y) + 60);
  }
  spot(L, p, w, near, far) { const [px, py] = this.loc(p), yw = this.g.player.yaw || 0; let best = null, bs = -1e9; for (const b of L) { if (partOf(b.y) !== w || (b.y > FRONTY + 200 && w === 0)) continue; const d = Math.hypot(b.x - px, b.y - py); if (d < near || d > far) continue; const a = ((b.x - px) * -sin(yw) + (b.y - py) * -cos(yw)) / d, s = -Math.abs(d - 1400) * 0.5 + 420 * a + rnd(0, 900); if (s > bs) { bs = s; best = b; } } return best; }
  ledge(p, w) { const L = this.still.filter((s) => s.on && partOf(s.y) === w), b = this.spot(L, p, w, 500, 4200); if (b) return { ...b, k: 'ledge' }; const [px, py] = this.loc(p), e = Math.random() < 0.5 ? -1 : 1; return w < 1 ? null : { k: 'ledge', x: e * 1500, y: clamp(py + rnd(-400, 1500), (w === 1 ? NAVE0 : SCREENY) + 500, (w === 1 ? SCREENY : 8200) - 400), z: FLOOR + 2100, yaw: e * 90, i: -1, far: true }; }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.isBoss || E.anchored) return;
    if (b.k === 'heap') { const p = this.w(b.x, b.y, 0); E.pos.set(p.x, p.y + E.half + 2, p.z); stance(E, 'rise'); E.riseT = this.g.time + 1.2; return; }
    if (b.k === 'stall') { const a = this.w(b.x, b.y, 24), c = this.w(b.x - b.e * 330, b.y, 0), T = 1.0; a.y += E.half; c.y += E.half + 4; E.emerge = 0; E.collides = false; E.pos.copy(a); E.heldT = this.g.time + T + 0.2; E.yaw = Math.atan2(-b.e, 0); if (E.puppet) E.puppet.yaw3 = E.yaw; E.heldV = [-b.e * 300, 0]; E.flung = { t: 0, T, a, b: c, H: null, arc: 0 }; this.out_.push(E); return; }
    if (b.k === 'ledge') { const a = this.abs(b.x, b.y, b.z + E.half); E.emerge = 0; E.collides = false; E.pos.copy(a); E.heldT = this.g.time + 9; E.yaw = -b.yaw / DG; if (E.puppet) E.puppet.yaw3 = E.yaw; E.perch = { t: 0, a, w: b.far ? 0 : 0.95, i: b.i }; stance(E, b.far ? 'glide' : 'perch'); if (b.i >= 0) this.cue('wake', b.i); }
  }
  tipFor(E) { const a = E.act ? E.act.n : ''; if (a === 'play' || a === 'seat') return 'Get off the red keys.'; if (a === 'slide') return 'Keep away from the puddle.'; return (E.phase || 1) < 2 ? 'His head takes the most damage. Your fire on the keys hurts him too.' : 'Get off the red keys. His head takes the most damage.'; }
  run() { const E = this.foe; if (this.boss0 && (this.boss0.dead || this.boss0.remove) && !this.ves.fin) { const b = this.boss0, [x, y] = this.loc(b.pos); this.cue('end', [Math.round(x), Math.round(y), Math.round((b.puppet && b.puppet.yaw3 !== undefined ? b.puppet.yaw3 : b.yaw) * 100) / 100]); } if (E) this.boss0 = E; this.out_ = this.out_.filter((E) => { if (E.dead || E.remove) return false; if (E.flung) return true; E.heldV = null; E.fallT = 0; stance(E, ''); return false; }); }
  // ================================================================ what everyone is told
  extra() { return [this.k, this.ves.fin ? 1 : 0, this.still.reduce((a, s, i) => a | (s.on ? 0 : 1 << i), 0)]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; for (let i = 0; i < (a[0] | 0); i++) this.open(i, false); this.still.forEach((s, i) => { s.on = !((a[2] | 0) >> i & 1); }); if (a[1]) { this.won = true; this.ves.end(null, false); } }
  cued(kind, a) {
    if (kind === 'gate') { this.open(a | 0, true); if (this.host) this.reached(''); return; } if (kind === 'ph') { if (Array.isArray(a)) { const W = (a[0] | 0) === 2 ? 1.35 : WARN; for (const [i, t] of this.tune(a[0] | 0, a[1] | 0)) this.jobs.push({ t, f: () => this.keys.redden(i, W) }); } return; } if (kind === 'red') { if (Array.isArray(a)) for (const i of a) if (KEYS[i | 0]) this.keys.redden(i | 0, WARN); return; }
    if (kind === 'drop') { if (Array.isArray(a)) this.drop(a[0] | 0, clamp((+a[1] || 115) / 100, 0.3, 3), a.length > 3 ? +a[2] || 0 : undefined, a.length > 3 ? +a[3] || 0 : undefined); return; } if (kind === 'wake') { const s = this.still[a | 0]; if (s) s.on = false; return; } if (kind === 'mound') { if (Array.isArray(a)) this.mound(+a[0] || 0, +a[1] || 0, (+a[2] || 0) / 100); return; } if (this.ves.cued(kind, a)) return; super.cued(kind, a);
  }
  // ================================================================ the way opens
  open(i, live) {
    if (this.k > i) return; this.k = i + 1; this.go1 = this.t; if (this.gates[i]) { this.gates[i](); this.gates[i] = null; } this.g.narrowDirty = true; this.g.flowTimer = 0;
    if (i === 0) { if (!live) { for (const b of this.bar) b.G.visible = false; for (const L of this.leaf) { L.a = 104; L.go = true; } return; } this.bar.forEach((b) => { b.go = true; b.v.set(b.e * 300, 60, -540); b.w = 0; }); this.leaf.forEach((L) => { L.go = true; L.d = 0.35; }); this.loud('S_BarFall', this.abs(0, BARY, F + 300), 1.6, 1); }
    else { const W = this.great; if (!live) { W.t = 9; W.z = DOWNZ + 4; this.scr.z = 720; this.scr.go = true; return; } W.t = 0; this.loud('S_RopeSnap', this.abs(0, SCREENY - 60, F + 470), 1.6, 1); if (this.host) { const p = this.w(GREAT[0], GREAT[1], 0), H = this.g.hazards.marker(p, this.dmg(1.5), GW * 0.96, 1.05, [1, 0.5, 0.2], 1); if (H) H.label = 'The great wheel'; } }
  }
  // the two halves of the candle: they drop, and roll down the stair, and play it
  barTick(dt) {
    for (const b of this.bar) { if (!b.go || b.rest) continue; const p = b.G.position, r = P.BAR.r, y = p.z - this.A.c[1], x = p.x - this.A.c[0], gz = this.gh(x + b.e * 300, y) + r + 6, air = p.y > gz + 4; b.v.y -= 1900 * dt; p.addScaledVector(b.v, dt); if (p.y < gz) { p.y = gz; if (b.v.y < -260) { this.loud('S_BarThud', p, clamp(-b.v.y / 900, 0.3, 1.2), rnd(0.92, 1.08)); this.g.shakeAt(p, 200); this.g.fx.dust(p.clone().setY(p.y - r), [0.5, 0.46, 0.42], 120); } b.v.y = Math.max(0, -b.v.y * 0.24); } const s = this.gh(x, y) - this.gh(x, y - 120), on = !air; if (on) { b.v.z -= (s > 8 ? 620 : y < FLIGHTS[0][0] ? -900 : -80) * dt; b.v.z = clamp(b.v.z, -760, 0); b.v.x *= Math.exp(-dt * 1.4); } b.w += b.v.z / r * dt; b.G.rotation.x = b.w;
      const L = [180, 460].map((u) => keyAt(x + b.e * u, y)); for (const k of L) if (k >= 0 && k !== b.k0 && k !== b.k1) { this.keys.step(k, null, false); } b.k0 = L[0]; b.k1 = L[1]; if (b.v.z > -20 && y < FLIGHTS[0][0]) { b.rest = true; this.block(x + b.e * 330, y, 330, r, r * 2); } }
  }
  doorTick(dt) { for (const L of this.leaf) { if (!L.go || L.a > 103.8) { L.G.rotation.y = -L.e * L.a / DG; continue; } if ((L.d = (L.d || 0) - dt) > 0) continue; if (!L.s) { L.s = true; this.loud('S_ChurchDoor', this.abs(0, NAVE0, F + 400), 1.5, 1); } L.v += ((104 - L.a) * 3.2 - L.v * 2.3) * dt; L.a = Math.min(104, L.a + L.v * dt); L.G.rotation.y = -L.e * L.a / DG; } }
  // the wheel comes down, the gate goes up
  span() { const W = this.great, top = V3().copy(W.G.position).add(V3(0, GW * 1.15, 0)), lock = this.abs(0, SCREENY + 30, F + this.scr.z + 700); for (const [m, A, B] of [[this.ropes[0], top, this.pull], [this.ropes[1], lock, this.pull]]) { const d = V3().subVectors(B, A), l = d.length(); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.scale.set(1, l, 1); } }
  wheelTick(dt) {
    const W = this.great, S = this.scr; if (W.t >= 0 && W.t < 6) { const was = W.z; W.t += dt; if (!W.hit) { W.v -= 2250 * dt; W.z += W.v * dt; if (W.z <= DOWNZ + 4) { W.z = DOWNZ + 4; W.hit = true; W.v = 0; W.ht = 0; const p = this.w(GREAT[0], GREAT[1], 20); this.loud('S_WheelCrash', p, 2, 0.84); this.g.shakeAt(p, 900); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, q = p.clone().add(V3(cos(a) * GW, 0, sin(a) * GW)); this.g.fx.dust(q, [0.5, 0.45, 0.40], 190); this.g.fx.sparks(q, V3(cos(a), 1, sin(a)).normalize(), [1, 0.72, 0.34], 5); } if (this.host) this.each(p, GW, (E) => this.smash(E, 1)); } } else { W.ht += dt; const k = Math.exp(-W.ht * 3.4); W.T.rotation.set(0.07 * k * sin(W.ht * 15), 0, 0.05 * k * cos(W.ht * 13)); W.z = DOWNZ + 4 + 40 * k * Math.abs(sin(W.ht * 9)); } void was; W.G.position.y = F + W.z; const up = clamp((GREAT[2] - W.z) / (GREAT[2] - DOWNZ), 0, 1); const z = 724 * ease(up); if (z > S.z) { if (!S.s) { S.s = true; this.loud('S_GateUp', this.abs(0, SCREENY, F + 300), 1.5, 1); } S.z = z; } } S.G.position.y = F + S.z; this.span();
    if (this.dark < 0.5) { const c = this.g.camera.position; if (c.distanceToSquared(W.G.position) < 5e7) this.g.fx.halo(_p.copy(W.G.position).add(V3(0, 130, 0)), [1, 0.66, 0.26], 1250, 0.34, 0.16); } W.glow.visible = this.dark < 0.5;
  }
  // wax he pours: a rope of it comes down out of the dark vault, piles up, lies there a while and sinks away
  mound(x, y, d) { (this.mounds = this.mounds || []).push({ x, y, d, t: 0, m: null, r: null }); }
  moundTick(dt) {
    const L = this.mounds; if (!L || !L.length) return; const take = (k, mk) => { const P_ = (this.mPool = this.mPool || [[], []])[k], m = P_.pop() || this.piece(mk(), this.root); m.visible = true; return m; }, drop = (k, m) => { if (m) { m.visible = false; this.mPool[k].push(m); } };
    this.mounds = L.filter((q) => {
      q.d -= dt; const g = this.w(q.x, q.y, 0), T = 0.34; if (q.d < T && q.d > -0.34) { if (!q.r) { q.r = take(1, ROPEW); q.r.rotation.y = rnd(0, 6.28); } const u = 1 - q.d / T, top = clamp((q.d + 0.34) / 0.68, 0, 1), head = Math.max(0, 2900 * (1 - u * u)), len = 2900 * top + 160 - head * 0; q.r.position.set(g.x, g.y + (u < 1 ? head : -40), g.z); const th = u < 1 ? 0.75 + 0.25 * u : 1 - ease((u - 1) / 1) * 0.7; q.r.scale.set(th, Math.max(0.05, (u < 1 ? 1500 : len * 0.9) / 1000), th); } else if (q.r && q.d <= -0.34) { drop(1, q.r); q.r = null; }
      if (q.d > 0) return true; q.t += dt; if (!q.m) { q.m = take(0, MOUND); q.m.position.copy(g); q.m.rotation.y = rnd(0, 6.28); } const k = ease(q.t / 0.16) * (1 + 0.16 * Math.exp(-q.t * 7) * sin(q.t * 30)), o = 1 - ease((q.t - 5) / 1.6); q.m.scale.set(0.92 + 0.08 * k, Math.max(0.02, k * o), 0.92 + 0.08 * k); q.m.position.y = g.y - 4 * (1 - o); if (q.t > 6.6) { drop(0, q.m); drop(1, q.r); return false; } return true; });
  }
  // ================================================================ who sits on the ledges
  stones(b) {
    void b; if (!isFolk('Gargoyle')) return; if (!this.sb) { const B = new Body3D('Gargoyle', 1, [1, 1, 1], null, 0); B.visible = false; B.yaw3 = 0; if (B.gait) { B.gait.k = 1.3; } this.sb = B; const s = { vel: V3(), grounded: true, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, frenzy: 0, speedRef: 300, stance: { n: 'perch', t: 9 } }; for (let i = 0; i < 20; i++) B.tick(0.05, _z, s); } const cam = this.g.camera.position; for (const L of this.still) { if (!L.on) continue; const p = this.abs(L.x, L.y, L.z), d = cam.distanceTo(p); if (d > 7000) continue; _m.compose(p, _q.setFromAxisAngle(UP, -L.yaw / DG), _one); folkDraw(this.sb, _m, d < 1100 ? 0 : d < 2100 ? 1 : d < 4200 ? 2 : 3, ONES, 0, null); }
  }
  // ================================================================ what to find
  mark() { const w = this.place(this.g.player.pos); if (w < this.k && !this.won) return w ? { pos: this.w(0, SCREENY, 420), at: this.w(0, SCREENY + 400, 90), text: 'Go through the gate' } : { pos: this.w(0, NAVE0, 420), at: this.w(0, NAVE0 + 400, 90), text: 'Go through the door' }; return this.budMark(); }
  panel() {
    if (this.won) return null; const w = this.place(this.g.player.pos); if (w < this.k) return { title: 'GOAL', text: w ? 'Go through the gate' : 'Go through the door', prog: '', frac: 0, how: '' };
    const E = this.foe; if (E) return { title: 'GOAL', text: 'Father Tallow', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.tipFor(E) }; const Q_ = this.budPanel(); if (Q_ && Q_.text === 'Kill all enemies' && this.k === 0 && this.keys.played < 9) Q_.how = 'Run over the organ keys on the stairs. They burn behind you.'; return Q_;
  }
  // ================================================================ the last of them
  cxTick() { if (this.won) return; if (this.every('in', 2.6)) this.burst(this.size(8), this.players()[0] || this.w(...MID), { rate: 9, emerge: 0.9, where: () => this.g.pickSpawn(false), each: (E) => { E.frenzyT = 5; } }); }
  bot() { const K = this.budNow; if (this.place(this.g.player.pos) < this.k) return this.w(0, [NAVE0 + 500, SCREENY + 600][this.place(this.g.player.pos)], 90); if (K && K.lit) return { at: K.front(), look: K.T.pos, shoot: true }; return this.w(...[[0, -8000], [0, -150], [0, 6000]][this.k], 90); }
  frame(dt) {
    const g = this.g; if (this.host) { this.count(); this.plays(dt); this.chaseTick(dt); } if (this.jobs.length) { const J = this.jobs; this.jobs = []; for (const j of J) { if ((j.t -= dt) > 0) this.jobs.push(j); else j.f(); } }
    { const c = g.camera.position, y = c.z - this.A.c[1], w = y > NAVE0 - 260 ? 1 : 0; this.inK = g.env && g.env.at ? w : clamp(this.inK + clamp(w - this.inK, -dt * 1.4, dt * 1.4), 0, 1); }
    this.keys.tick(dt); this.moonl.tick(dt, 1 + 1.6 * this.dark); this.barTick(dt); this.doorTick(dt); this.wheelTick(dt); this.dropsTick(dt); this.moundTick(dt); this.ves.tick(dt); this.eyes.visible = this.eyeOn; if (this.dark !== this.dk0) { this.dk0 = this.dark; for (const L of this.lamps) L.pow = L.pow0 * (1 - this.dark) + 1e-4; }
    if (this.crown.visible) { this.crown.rotation.set(0.02 * sin(this.t * 0.7), 0.25 * sin(this.t * 0.11), 0.02 * cos(this.t * 0.6)); const p = _p.copy(this.crownG.position).add(V3(0, 70, 0)); if (g.camera.position.distanceToSquared(p) < 6e7) g.fx.halo(p, [1, 0.78, 0.36], 900, 0.30, 0.18); }
    this.looks();
  }
}
const ROPE = (() => { const c = new THREE.CylinderGeometry(9, 9, 1, 6, 1); return c; })(), UP = V3(0, 1, 0), _p = V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _z = V3(), _one = V3(1, 1, 1);
import { shape } from './propkit.js';
import { turned, fl } from './hewn.js';
const MOUND = () => ['h9mound', shape((G) => { turned(G, 22, [[186, 0], [192, 7], [180, 16], [150, 20], [118, 30], [80, 40], [44, 46], [0.5, 47]], (i, j) => fl(WXM[(i * 2 + j) % 3], i + j * 7, 0.08), { un: 0.10, k: 4 }); })], WXM = [0x9c9078, 0x8d816a, 0xab9f86];
// a rope of wax, 1,000 long, its end thick
const ROPEW = () => ['h9waxrope', shape((G) => { turned(G, 9, [[0.5, 0], [34, 14], [46, 52], [44, 100], [30, 170], [24, 300], [27, 480], [22, 700], [18, 1000]], (i, j) => fl(WXM[(i + j) % 3], i + j * 5, 0.08), { un: 0.10, k: 2, tw: 0.3 }); })];
addRules({ candle: { rule: CandleCathedral, name: 'The Candle Cathedral', line: 'Kill all enemies, then shoot the candle on the door.', goal: null, piece: ['The choir', 'Kill the rest of the enemies.'] } });
 void WAX; void IRONC;
