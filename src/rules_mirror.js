// (NOTES 609) The Other Side: what happens there. The manor is there twice (ch8_mirror.js): A, the ruin, at midnight; B, two hundred years ago, on the night of the winter ball. Shoot a mirror and the picture breaks, and everybody is on
// the other side of it. Everybody here has to be killed twice: each of the dead you put down in the ruin waits for you at the ball, masked, as a ghost (kin_ghost.js); who you leave behind stays where he is until you come back.
// Kill them all, shoot the doorbell, and the front door opens; in the ballroom the dinner gong, and the doors to the terrace open; by the lake the great mirror in the temple. When that breaks the guests dance one last time.
import * as THREE from 'three';
import { addRules } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Knot } from './knots.js';
import { Body3D } from './body3d.js';
import { isFolk, folkDraw } from './folk.js';
import { stance } from './kin.js';
import { motes } from './kin_ghost.js';
import { DATA } from './data.js';
import { G as U } from './render.js';
import { SunShadow } from './shadow.js';
import { bodyAhead } from './body3d.js';
import { WALTZ } from './waltz.js';
import { Mirrors, COOL } from './mirrors.js';
import { Shatter } from './shatter.js';
import * as H from './props_manor.js';
import * as Q8 from './props_garden8.js';
import { MIRRORS, GREAT, BELL, GONG, HALL, FRONT, BACKDOORS, DOORLINE, FOUNT, TABLE, LAKE, TEMPLE, TERRACE, LAMPS8, SHORE, PIANO8, FIRES8, edge, land, partOf, onLake } from './ch8_mirror.js';

const DG = 57.2958, TAU = Math.PI * 2, AT = [0.33, 0.67], MOST = 140,      /* so many may wait on the other side: then nobody else comes on this one, and it is time to cross */ CULT = new Set(['Candlehead', 'Chanter', 'CenserMonk', 'Moneybones']), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const DOORS = [{ y: (FRONT + HALL.y0) / 2, x: [0], way: 1 }, { y: HALL.y1 + 95, x: BACKDOORS, way: 1 }];
// whose ghost is whose
const FEW = { Duchess: 4, Portrait: 3, Footman: 9 };      // no more than so many of these at a time
const GHOST = { Rattler: 0, Headpitcher: 'Footman', GraveGuard: 'Footman', Pallbearer: 'Duchess' };
// where they dance, one place to a part of the map: round the fountain, round the table, on the ice
const DANCE = [{ x: FOUNT[0], y: FOUNT[1], rx: 760, ry: 760, n: 5 }, { x: 0, y: -1180, rx: 1330, ry: 2050, n: 13 }, { x: LAKE.x, y: LAKE.y, rx: 860, ry: 720, n: 9 }];
// the light of side B: out in the snow, and in the house: sky, air, light, shade
const AIRB = [{ sky: new THREE.Color(0x141f4e), fog: new THREE.Color(0x6f86c2), lit: [1.00, 1.02, 1.18, 1.02], sh: [0.42, 0.47, 0.82, 0.90], fs: 3800, fd: 0.000045, fm: 0.66 }, { sky: new THREE.Color(0x141f4e), fog: new THREE.Color(0xa87850), lit: [1.12, 1.01, 0.88, 1.02], sh: [0.62, 0.50, 0.50, 0.91], fs: 3600, fd: 0.00004, fm: 0.5 }];
const SHADES = [[0.14, 0.22, 0.34, 0.3, 1.2], [0.20, 0.24, 0.50, 0.3, 1.2], [0.42, 0.22, 0.20, 0.28, 1.18]];

// ================================================================ the bell by the front door, and the gong in the ballroom: shot, they ring, and go on hanging there
const AMB = [1, 0.78, 0.36], ROSE = [1, 0.62, 0.80];
class Bell extends Knot {
  build(Ru, G, o) { G.quaternion.identity(); G.rotation.order = 'YXZ'; G.rotation.y = -(o.yaw || 0) / DG; this.still = Ru.two((b) => (o.gong ? Q8.gong(b) : Q8.bellArm(b)), G); this.core = new THREE.Group(); G.add(this.core); this.core.position.set(0, o.gong ? 284 : -6, o.gong ? 0 : -104); this.bell = Ru.two((b) => (o.gong ? Q8.gongDisc(b) : Q8.doorBell(b)), this.core); this.a = 0; this.v = 0; }
  get what() { return this.o.gong ? 'gong' : 'doorbell'; }
  place() { this.G.updateWorldMatrix(true, false); this.T.pos.set(0, this.o.gong ? 190 : -36, this.o.gong ? -8 : -104).applyMatrix4(this.G.matrixWorld); }
  way() { return V3(0, 0, -1).applyQuaternion(this.G.getWorldQuaternion(new THREE.Quaternion())); }
  front() { return this.o.stand; }
  ring(k) { this.v += (this.o.gong ? 2.4 : 4.2) * k * (Math.random() < 0.5 ? -1 : 1); }
  hit(at) { this.jolt = 1; const g = this.R.g, Q = g.player; this.ring(0.5); g.fx.sparks(at.clone(), this.way(), AMB, 5); if (Q) { Q.hitMarker = 0.16; Q.hitKill = false; Q.hitHead = true; Q.hitScale = 1.15; } if (!((this.sndT || 0) > this.R.t)) { this.sndT = this.R.t + 0.11; this.R.loud(this.o.gong ? 'S_GongHit' : 'S_BellHit', at, 1, rnd(0.97, 1.04)); } }
  turned(st, old, live) {
    const R = this.R, g = R.g; if (st === 0) { this.k = live ? 0 : 1; if (!live) return; this.place(); this.ring(0.5); R.loud(this.o.gong ? 'S_GongHit' : 'S_BellHit', this.T.pos, 1.3, 1); g.audio.play('S_RoundStart', 0.45, 1); g.banner(`Shoot the glowing ${this.what}`, [1, 0.78, 0.35], 2.4); return; }
    if (st !== 1) return; this.deadT = live ? 0 : 9; if (!live) return; this.place(); const at = this.T.pos.clone(); this.ring(1.8); g.fx.flash(at, AMB, 320, 0.2, true); g.fx.sparks(at, this.way(), AMB, 14); R.loud(this.o.gong ? 'S_GongBig' : 'S_BellBig', at, 1.9, 1); g.audio.play('S_Win', 0.4); if (R.host && this.o.done) this.o.done();
  }
  pose() { const k = ease(this.k); this.core.rotation.x = this.a * (this.o.gong ? 1 : 0.5); this.core.rotation.z = this.o.gong ? 0 : this.a; this.T.r = this.o.gong ? 104 : 74; this.bell.forEach((m) => { if (m.material.uniforms.uGlow) m.material.uniforms.uGlow.value = k * (this.deadT >= 0 ? 0 : 0.34 + 0.16 * Math.sin(this.t * 4.6)); }); }
  tick(dt) {
    this.t += dt; if (this.deadT >= 0) this.deadT += dt; const g = this.R.g, far = g.player.pos.distanceToSquared(this.T.pos); this.G.visible = far < 1.2e8; if (!this.G.visible) return; this.jolt = Math.max(0, (this.jolt || 0) - dt * 6); this.k = clamp(this.k + clamp((this.T.st === 2 ? 0 : 1) - this.k, -dt * 3, dt * 1.9), 0, 1); const w = this.o.gong ? 4.2 : 7.5; this.v += -this.a * w * w * dt; this.v *= Math.exp(-dt * (this.o.gong ? 0.8 : 1.1)); this.a = clamp(this.a + this.v * dt, -1.1, 1.1); this.pose();
    if (this.lit && far < 4.9e7) { g.fx.halo(this.T.pos.clone().addScaledVector(this.way(), 40), [1, 0.62, 0.22], this.o.gong ? 420 : 300, 0.46, 0.2); if (Math.random() < dt * 8) g.fx.add({ pos: this.T.pos.clone().add(V3(rnd(-50, 50), rnd(-50, 50), rnd(-50, 50))), vel: V3(rnd(-20, 20), rnd(50, 130), rnd(-20, 20)), drag: 0.5, life: rnd(0.8, 1.4), size0: rnd(7, 13), size1: 3, c0: [1, 0.82, 0.42, 1], c1: [1, 0.5, 0.16, 0], tex: 'FX_Disc', glow: 1 }); }
  }
}
// the great mirror: shot until it breaks
class GreatGlass extends Knot {
  build(Ru, G, o) { void Ru; void o; G.visible = true; }
  get what() { return 'great mirror'; }
  get q() { return this.R.mir.L[this.R.mir.L.length - 1]; }
  place() { this.T.pos.copy(this.q.mid); this.T.pos.y -= 40; this.T.r = 330; this.T.h = 940; }
  way() { return this.q.n.clone(); }
  front() { return this.o.stand; }
  hit(at) { this.jolt = 1; const g = this.R.g, Q = g.player; this.q.m.uniforms.B.value = 0.6; this.R.chips(at.clone(), 3, GL, 300, 15); g.fx.sparks(at.clone(), this.way(), [0.7, 0.95, 1], 5); if (Q) { Q.hitMarker = 0.16; Q.hitKill = false; Q.hitHead = true; Q.hitScale = 1.15; } if (!((this.sndT || 0) > this.R.t)) { this.sndT = this.R.t + 0.08; this.R.loud('S_GlassCrack', at, 1, rnd(0.92, 1.1)); } }
  turned(st, old, live) { const R = this.R, g = R.g; if (st === 0) { this.k = live ? 0 : 1; if (!live) return; this.place(); R.loud('S_GlassClear', this.T.pos, 1.8, 0.8); g.audio.play('S_RoundStart', 0.45, 0.95); g.banner('Shoot the great mirror', [1, 0.78, 0.35], 2.4); return; } if (st !== 1) return; this.deadT = live ? 0 : 9; if (!live) return; this.place(); const at = this.T.pos.clone(); R.chips(at, 40, GL, 820, 46); g.fx.flash(at, [0.6, 0.92, 1], 700, 0.22, true); g.shakeAt(at, 260); if (R.host && this.o.done) this.o.done(); }
  pose() {}
  tick(dt) { this.t += dt; if (this.deadT >= 0) this.deadT += dt; this.k = clamp(this.k + clamp((this.T.st === 2 ? 0 : 1) - this.k, -dt * 3, dt * 1.9), 0, 1); this.jolt = Math.max(0, (this.jolt || 0) - dt * 6); }
}
const GL = [[0.72, 0.92, 1], [0.50, 0.74, 0.86], [0.90, 0.98, 1]];

export class OtherSide extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.k = 0; this.go1 = 0; this.sd = 0; this.pen = [[], []]; this.tw = []; this.inK = 0; this.soulN = 0; this.sown = 0; this.fin = null; this.peek = null; this.crossN = 0; WALTZ.t = 0;
    for (const n of ['Belle', 'Beau', 'Footman', 'Duchess', 'Portrait']) (this.soonQ = this.soonQ || []).push(() => bodyAhead(n));
    // ---- the doors: two wings each, and the wall they are while they are shut
    this.doors = DOORS.map((D, i) => ({ i, y: D.y, z: HALL.z, a: 0, v: 0, open: false, t: -1, W: D.x.flatMap((x) => [-1, 1].map((e) => { const G = new THREE.Group(); G.position.copy(this.abs(x + e * H.HDOOR.w / 2, D.y, HALL.z)); this.root.add(G); this.two((b) => H.hallDoor(b, -e), G); return { G, e }; })), down: D.x.map((x) => this.wall(x, D.y, H.HDOOR.w + 20, 50, 1100, 0, 0, true)) }));
    // ---- the mirrors, and the picture that breaks
    this.mir = new Mirrors(this, [...MIRRORS.map(([x, y, a]) => ({ x, y, a, z: this.gh(x, y) - 2, part: partOf(y) })), { x: GREAT[0], y: GREAT[1], a: GREAT[2], z: 52, big: true, part: 2 }], { show: (s, q) => this.look(s, q), done: () => this.look(null), waits: () => this.there, on: (i) => i < MIRRORS.length && this.mir.L[i].part <= this.k && !this.won });
    MIRRORS.forEach(([x, y, a], i) => { const c = Math.cos(a / DG), s = Math.sin(a / DG); this.target({ x: x + s * 46, y: y - c * 46, z0: 40, r: 168, h: 580, hp: 3, mirror: i, col: [0.6, 0.92, 1] }); }); this.shat = new Shatter(g); this.off.push(() => this.shat.dispose());
    g.actorDraw = (b) => this.dancers(b); this.off.push(() => { g.actorDraw = null; g.world.flip(0); if (this.T_ && this.T_.mat) this.T_.turn(0); });
    // ---- the light: every side has its own, and the ballroom a third
    { const env = g.env; if (env) { env.mood = (M) => this.mood(M); this.off.push(() => { env.mood = null; }); } } U.moon.value.set(-0.52, 0.50, 0.62, 1); this.off.push(() => U.moon.value.set(0, 1, 0, 0)); this.shadeL = SHADES.map((s) => s.slice());
    // ---- the piano plays by itself
    { const [x, y, a] = PIANO8, G = this.group(x, y, 0, a); G.position.y = HALL.z; this.keys = Array.from({ length: 12 }, (_, i) => { const K = new THREE.Group(); K.position.set(-99 + 18 * i, 84, -164); G.add(K); const m = this.piece(H.keyRow(i), K); m.userData.noShadow = true; this.tw.push([null, m]); return { K, d: 0 }; }); }
    // ---- the steps
    this.bud({ at: AT[0], as: Bell, s: 1, hp: 10, p: this.abs(BELL[0], BELL[1], HALL.z + BELL[2]), n: V3(0, 0, -1), yaw: 0, stand: this.w(BELL[0] + 120, BELL[1] - 560, 90), where: 'by the front door', then: 'Then shoot the doorbell.', done: () => this.cue('door', 0) });
    this.bud({ at: AT[1], as: Bell, gong: true, s: 1, hp: 12, p: this.abs(GONG[0], GONG[1], HALL.z), n: V3(0, 0, -1), yaw: GONG[2], stand: this.w(GONG[0] + 160, GONG[1] - 560, 90), ready: () => this.k >= 1, where: 'by the terrace doors', then: 'Then shoot the gong.', done: () => this.cue('door', 1) });
    this.bud({ at: 1, last: true, as: GreatGlass, s: 1, hp: 14, p: this.abs(TEMPLE[0], TEMPLE[1], 56), n: V3(0, 0, -1), stand: this.w(TEMPLE[0], TEMPLE[1] - 1000, 90), ready: () => this.k >= 2, where: 'in the temple', then: 'Then shoot the great mirror.', done: () => this.cue('end', 0) }); this.solidGong = this.block ? this.block(GONG[0], GONG[1], 130, 46, 300) : null;
    this.after = 'Kill the rest of the enemies.'; this.sides(0);
  }
  // (for the tests: where somebody has to go who wants to get on)
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.w(0, [-4200, 2760][w], 90); const K = this.budLit; if (K) return { at: K.front(), look: K.T.pos, shoot: true }; return this.w(...[[0, -8600], [0, -600], [0, 5200]][k], 90); }
  // (main.js, behind the loading screen)
  loadJobs() { return this.mir.jobs(); }
  // a piece that looks different on each side: both are made, one is shown
  two(fn, parent, x = 0, y = 0, z = 0, yaw = 0, s = 1) { const L = [0, 1].map((b) => this.piece(fn(b), parent, x, y, z, yaw, s)); this.tw.push(L); return L; }
  // which side is there to be seen
  sides(s) { const g = this.g; g.world.flip(s); if (this.T_) this.T_.turn(s); for (const [a, b] of this.tw) { if (a) a.visible = !s; if (b) b.visible = !!s; } }
  // for a picture out of a mirror (mirrors.js): side s as it is round there; null: back to where everybody is
  look(s, q = null) { const g = this.g; if (s === null) { this.peek = null; this.sides(this.sd); if (g.env) g.env.at = true; return; } this.peek = { s, y: q.y }; this.sides(s); if (g.env) { g.env.at = true; g.env.update(0.0001, q.mid, g.env.zone); g.env.at = true; } }
  mood(M) {
    const s = this.peek ? this.peek.s : this.sd; if (!s) return; const k = this.peek ? (partOf(this.peek.y) === 1 ? 1 : 0) : this.inK, [A, B] = AIRB, mix = (a, b) => a + (b - a) * k; M.sky.copy(A.sky).lerp(B.sky, k); M.fog.copy(A.fog).lerp(B.fog, k); M.lit.set(...A.lit.map((v, i) => mix(v, B.lit[i]))); M.shadow.set(...A.sh.map((v, i) => mix(v, B.sh[i]))); M.fogStart = mix(A.fs, B.fs); M.fogDensity = mix(A.fd, B.fd); M.fogMax = mix(A.fm, B.fm); if (M.sprite) M.sprite.setRGB(mix(0.96, 1.05), mix(1.0, 0.98), mix(1.08, 0.90)); M.dusk = 0.1;
  }
  get shade() { return this.shadeL ? this.shadeL[this.sd ? (this.inK > 0.5 ? 2 : 1) : 0] : null; }
  bed() { return this.sd ? 'S_AmbBall' : 'S_AmbMoor'; }
  // ================================================================ where people are
  place(p) { return partOf(this.loc(p)[1]); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  spawnD() { return 1900; }
  capK() { return this.sd ? 1.5 : 1.5; } fillK() { return this.sd ? 2.0 : 1.5; } crowdK() { return this.sd ? 1.4 : 1.35; }
  holdOpen() { return this.won && this.t - this.wonT < 5.5 ? 'The portal home opens in the broken mirror.' : ''; }
  doorMark(i) { const D = DOORS[i], p = this.g.player.pos, [px] = this.loc(p); let x = D.x[0]; for (const q of D.x) if (Math.abs(q - px) < Math.abs(x - px)) x = q; return { pos: this.abs(x, D.y, HALL.z + 330), at: this.w(x, D.y + 420, 90), text: 'Go through the door' }; }
  // ================================================================ who waits where. pen: for each side those who are to come out there: [the ghosts of who has been killed here, and who was left behind when everybody crossed]
  get there() { if (!this.host) return this.told2 ? this.told2[0] : 0; const n = this.pen[1 - this.sd].length; return this.sd && !n && this.budLeft() > 0 ? 20 : n; }
  // nobody is left here, and somebody is over there: time to cross
  get go() { return this.host ? this.bare && this.there > 0 : !!(this.told2 && this.told2[1]); }
  // next to nobody is left on this side, and nobody else comes to it (NOTES 613: 12 and 6, it was 5 and 3, and you went looking for the last ones; who is left behind waits here until you come back)
  get bare() { return this.pen[this.sd].length === 0 && this.g.aliveCount() <= (this.sd ? 6 : 12) && (!!this.sd || this.g.spawned >= this.outMax() || this.g.spawned >= this.g.toSpawn); }
  leavers() { let n = 0; for (const E of this.g.enemies) if (!E.dead && E.soul) n++; for (const r of this.pen[0]) if (r.soul) n++; return n; }
  outMax() { const m = super.outMax(), g = this.g; if (this.sd) return g.spawned + this.pen[1].length; if (this.pen[1].length >= MOST && !this.pen[0].length) return g.spawned; return Math.min(m, g.toSpawn) - this.pen[1].length - this.leavers(); }
  mark() {
    const p = this.g.player.pos, w = this.place(p); if (w < this.k && !this.won) return this.doorMark(w); const B = this.budMark(); if (B) return B; if (this.won) return null;
    if (this.go && this.mir.ready) { const q = this.mir.near(p, w); if (q) return { pos: q.mid, at: this.mir.front(q), up: 330, text: 'Shoot this', kind: 'shoot', frac: 1 }; } return null;
  }
  panel() {
    if (this.won) return null; const w = this.place(this.g.player.pos); if (w < this.k) return { title: 'GOAL', text: 'Go through the door', prog: '', frac: 0, how: '' }; const P = this.budPanel(); if (!P || P.text !== 'Kill all enemies') return P; const n = this.there;
    if (this.go) return { ...P, text: this.sd ? 'Go back through a mirror' : 'Go through a mirror', how: this.mir.ready ? 'Shoot a mirror. The rest are on the other side.' : 'The mirrors clear up in a few seconds.' };
    if (!this.sd && n > 0) P.how = `${n} ${n === 1 ? 'ghost waits' : 'ghosts wait'} on the other side. Shoot a mirror to cross.`; else if (this.sd) P.how = 'Shoot a mirror to go back.'; return P;
  }
  // ================================================================ the mirrors
  ready(T) { return T.mirror !== undefined ? super.ready(T) && this.mir.ready && this.mir.o.on(T.mirror) : super.ready(T); }
  broke(T, dir) { if (T.mirror !== undefined) { T.hp = T.hp0; if (this.host && this.mir.ready && !this.won) this.cue('mx', [T.mirror, this.sd ? 0 : 1]); return; } super.broke(T, dir); }
  struck(T, dir, at, dmg) { if (T.mirror !== undefined) { this.g.fx.sparks(at, dir.clone().negate(), [0.7, 0.95, 1], 6); this.mir.tap(T.mirror, at, 0.4); if (!(this.tapT > this.t)) { this.tapT = this.t + 0.07; this.g.audio.playAt('S_GlassCrack', at, 0.5, rnd(1.0, 1.3)); } return; } super.struck(T, dir, at, dmg); }
  // three good hits inside two seconds, or one blast: a stray bullet doesn't take everybody over
  took(T, n, dir, at, dmg) { if (T.mirror !== undefined && dmg > 0) n = Math.max(n, Math.min(3, dmg / this.unit() * 1.5)); super.took(T, n, dir, at, dmg); }
  hurt(T, n, dir) { if (T.mirror !== undefined) { if (this.t - (T.hitT || 0) > 2.2) T.hp = T.hp0; T.hitT = this.t; } super.hurt(T, n, dir); }
  // everybody goes over. i: which mirror; live: it happens now
  over(s, i, live) {
    const g = this.g, q = this.mir.L[i]; if (s === this.sd) return; if (live) { try { this.shat.take(); } catch (e) { console.error('shatter', e); } } if (this.host) this.pack();
    for (const E of g.enemies) if (E.dead && !E.isBoss) { E.remove = true; if (E.puppet) E.puppet.visible = false; } g.hazards.list.forEach((h) => { if (h.kind === 'Marker' || h.kind === 'Fire') h.age = h.life + 1; }); for (const P of [...g.projectiles.list]) if (P.hostile) g.projectiles.kill(P);
    this.sd = s; this.sides(s); this.inK = this.indoors(g.player.pos); this.mir.cool = live ? COOL : 0; this.crossN++; if (g.audio.swap) g.audio.swap(); if (g.env) g.env.at = true; SunShadow.jump = 4; this.calm = g.time + 1; if (!live) return;
    this.shat.go(q ? q.mid : null); g.audio.play(q && q.big ? 'S_GreatBreak' : 'S_GlassBreak', 1, 1); g.audio.play(s ? 'S_OverThere' : 'S_OverHere', 0.8, 1); g.player.invuln = Math.max(g.player.invuln || 0, 0.9); if (!this.told1 && g.tip) { this.told1 = true; g.tip('mirror2', s ? 'This is the same house 200 years ago. The skeletons you killed are waiting here as ghosts.' : 'You are back in the ruin.'); }
  }
  // the host: who is here now is written down, and taken away: no kill, no loss
  pack() {
    const g = this.g, P = this.pen[this.sd]; for (const E of g.enemies) { if (E.dead || E.remove || E.isBoss || E.anchored) continue; if (E.fromSpawner) { const [x, y] = this.loc(E.pos); P.push({ m: E.def.model, h: clamp(E.health / Math.max(1, E.maxHealth), 0.05, 1), x, y, el: E.elite ? 1 : 0, soul: E.soul || null, ca: E.dance ? E.dance.ca : 0 }); g.spawned--; } E.dance = null; E.dead = true; E.remove = true; if (E.puppet) E.puppet.visible = false; }
  }
  // (game.js spawnOne) who comes out next here; nothing said: the horde's own business
  comes() { const P = this.pen[this.sd]; if (this.won) return null; if (!P.length) return this.sd ? null : undefined; if (this.g.time < (this.calm || 0) - 0.55) return null; const i = this.next(P), r = P[i]; P.splice(i, 1); const E = this.bring(r); if (E && r.ca) { const j = P.findIndex((q) => q.ca === r.ca); if (j >= 0) { const m = P.splice(j, 1)[0], F = this.bring(m); if (F) this.pair(E, F, r.ca); } } return E; }
  // couples first, then whoever is nearest, as long as he is not too near
  next(P) { const Ps = this.players(), N = {}, more = 1 + 0.3 * Math.max(0, Ps.length - 1); for (const E of this.g.enemies) if (!E.dead && FEW[E.def.model]) N[E.def.model] = (N[E.def.model] || 0) + 1; let b = 0, bs = 1e9; for (let i = 0; i < Math.min(P.length, 60); i++) { const r = P[i], d = this.far(r.x, r.y, Ps), s = (r.ca ? -1 : d < 760 ? 3000 : d) + (FEW[r.m] && (N[r.m] || 0) >= FEW[r.m] * more ? 9000 : 0); if (s < bs) { bs = s; b = i; } } return b; }
  far(x, y, Ps = this.players()) { let n = 1e9; for (const p of Ps) { const [a, b] = this.loc(p); n = Math.min(n, Math.hypot(a - x, b - y)); } return n; }
  bring(r) {
    const g = this.g, Ps = this.players(), d = DATA.enemies.findIndex((D) => D.folk && D.model === r.m); if (d < 0) return null; let x = r.x, y = r.y; const good = (a, b, lo = 720, hi = 2900) => { const n = this.far(a, b, Ps); if (n < lo || n > hi || !land(a, b)) return false; const p = this.w(a, b); return this.D.openAt(p.x, p.z); };
    if (!r.ca && !good(x, y)) { let ok = false; const p = Ps.length ? this.loc(Ps[Math.floor(Math.random() * Ps.length)]) : [x, y], a0 = Math.atan2(x - p[0], y - p[1]), w = this.place(this.w(p[0], p[1])); for (let i = 0; i < 26 && !ok; i++) { const a = a0 + (i < 8 ? rnd(-0.7, 0.7) : rnd(-3.2, 3.2)), q = rnd(820, 1500 + i * 30); x = p[0] + Math.sin(a) * q; y = p[1] + Math.cos(a) * q; ok = partOf(y) === w && good(x, y); } if (!ok) { this.pen[this.sd].push(r); return null; } }
    const gh = this.sd === 1, E = g.spawnEnemy(d, this.w(x, y, 96), !!r.el, -1, 1, 1, 0, false); if (!E) { this.pen[this.sd].push(r); return null; } g.spawned++; E.fromSpawner = true; E.soul = r.soul || null; if (r.h < 1) E.health = E.maxHealth * r.h; if (gh || this.g.time < (this.calm || 0) + 2.5) { E.emerge = 0; E.smoked = true; } E.heldT = g.time + (gh ? 0.75 : 0.5); E.attackCd = Math.max(E.attackCd || 0, rnd(0.8, 1.6)); const n = Ps[0]; if (n) { E.yaw = Math.atan2(n.x - E.pos.x, n.z - E.pos.z); if (E.puppet) E.puppet.yaw3 = E.yaw; } if (gh) { motes(g, E.pos, 9, 46, 130); g.audio.playAt('S_GhostCome', E.pos, 0.7, rnd(0.92, 1.1)); } return E;
  }
  // ---- two who dance: ca says which couple it is, and by that where on the floor
  pair(E, F, ca) { const w = this.k, D = DANCE[w], i = (ca - 1) % 100, a0 = i / D.n * TAU, v = (190 / ((D.rx + D.ry) / 2)) * (w === 1 ? 1 : -1), s = i % 2 ? 1 : -1, end = this.g.time + 7 + 21 * ((i * 0.618) % 1) + 3 * Math.random(), one = { i: w, ca, a0, v, s, lead: true, m: F, end }, two = { i: w, ca, a0, v, s, lead: false, m: E, end };      /* (a while, and then they have seen you, one couple after the other) */ E.dance = one; F.dance = two; for (const [Q, l] of [[E, 1], [F, 0]]) { const p = this.danceAt(w, a0 + WALTZ.t * v), a = WALTZ.t * TAU / (WALTZ.bar * 2) * s + (l ? 0 : Math.PI); Q.pos.set(p.x + Math.cos(a) * 43, p.y + Q.half + 2, p.z + Math.sin(a) * 43); Q.heldT = 0; Q.grounded = true; } }
  danceAt(w, a) { const D = DANCE[w]; return this.w(D.x + Math.cos(a) * D.rx, D.y + Math.sin(a) * D.ry, 0); }
  // the guests who were there anyway: they count with the rest
  sow(w) { const D = DANCE[w]; if (!this.host) return; for (let i = 0; i < D.n; i++) { const p = [D.x + D.rx * Math.cos(i), D.y + D.ry * Math.sin(i)]; for (const m of ['Belle', 'Beau']) this.pen[1].push({ m, h: 1, x: p[0], y: p[1], el: 0, soul: null, ca: 1 + i + 100 * w }); } if (w) for (let i = 0; i < 2; i++) this.pen[1].push({ m: 'Portrait', h: 1, x: w === 1 ? (i ? 2700 : -2700) : (i ? 1500 : -1500), y: w === 1 ? (i ? -675 : -1525) : 3000, el: 0, soul: null, ca: 0 }); }
  noRise() { return true; }      // nobody gets up again on this side: they do on the other
  born(E) {
    const m = E.def.model; if (!this.sd && !E.soul && !E.isBoss && E.fromSpawner !== false && GHOST[m] !== undefined) { this.soulN++; E.soul = this.soulN % 26 === 9 ? 'Portrait' : GHOST[m] || (this.soulN % 2 ? 'Belle' : 'Beau'); } const b = this.pend; this.pend = null; if (!this.sd && (m === 'BoneHound' || (m === 'Rattler' && Math.random() < 0.5))) E.frenzyT = 5.5;      /* (the garden is wide: half of them come running) */ if (!b || E.isBoss || E.anchored) return;
    if (b.k === 'rim') { const a = b.a.clone(), to = b.to.clone(); to.y = this.g.zoneZ(to.x, to.z) + E.half + 4; E.emerge = 0; E.collides = false; E.grounded = false; E.pos.copy(a); E.heldT = this.g.time + 1.1; E.flung = { t: 0, T: b.T, a, b: to, H: null, arc: b.arc }; stance(E, m === 'BoneHound' ? 'pounce' : ''); if (E.stance) E.stance.t = 0.4; (this.out_ = this.out_ || []).push(E); return; }
    const p = this.w(b.x, b.y, 0); E.pos.set(p.x, p.y + E.half + 2, p.z);
  }
  died(E) { if (this.sd || !E.soul || this.won) return; const [x, y] = this.loc(E.pos), g = this.g; if (this.stepAt() >= 1 && g.spawned + this.pen[1].length >= g.toSpawn) return; this.pen[1].push({ m: E.soul, h: 1, x, y, el: E.elite && E.soul === 'Duchess' ? 1 : 0, soul: null, ca: 0 }); this.cue('soul', [Math.round(x), Math.round(y), Math.round(E.pos.y)]); }
  // ================================================================ how the dead of side A come: out of the ground before you, over the hedge and the railing, in through the windows, out of the water
  spawnAt(fly, type) {
    if (fly || this.won || this.sd) return null; const D = DATA.enemies[type], m = D ? D.model : '', Ps = this.players(); if (!Ps.length || CULT.has(m)) return null; const q = Ps[Math.floor(Math.random() * Ps.length)];
    if (m !== 'Pallbearer' && m !== 'GraveGuard' && (m === 'BoneHound' || Math.random() < 0.42)) { const e = this.rim(q, Ps); if (e) { this.pend = e; return e.to.clone(); } } const b = this.ambush(q, Ps); if (!b) return null; this.pend = b; return this.w(b.x, b.y, 60);
  }
  ambush(p, Ps) { const v = p.vel, sp = v ? Math.hypot(v.x, v.z) : 0, yw = p.yaw || 0, a0 = sp > 250 ? Math.atan2(v.x, v.z) : Math.atan2(-Math.sin(yw), -Math.cos(yw)), [px, py] = this.loc(p), w = this.place(p); if (w > this.k) return null; for (let i = 0; i < 12; i++) { const a = a0 + rnd(-1.5, 1.5), r = rnd(780, 1450), x = px + Math.sin(a) * r, y = py + Math.cos(a) * r; if (partOf(y) !== w || !land(x, y)) continue; const n = this.far(x, y, Ps); if (n < 720 || n > 3000) continue; const q = this.w(x, y, 0); if (this.D.openAt(q.x, q.z)) return { k: 'ground', x, y }; } return null; }
  rim(p, Ps) {
    const [, py] = this.loc(p), w = this.place(p); if (w > this.k) return null; let best = null, bs = -1e9; for (let i = 0; i < 16; i++) { const e = Math.random() < 0.5 ? 1 : -1; let x, y, a, to, arc = 300, T = 0.9;
      if (w === 1) { const j = [0, 3, 5, 7][Math.floor(Math.random() * 4)] - (e < 0 && Math.random() < 0.5 ? 0 : 0), k = e > 0 ? [0, 3, 5, 7] : [0, 2, 4, 7]; y = HALL.y0 + (k[Math.floor(Math.random() * 4)] + 0.5) * H.BAY.w; void j; x = e * HALL.x; a = this.abs(e * (HALL.x + 120), y, HALL.z + 330); to = this.w(e * (HALL.x - rnd(430, 620)), y + rnd(-120, 120)); arc = 150; T = 0.72; if (MIRRORS.some((m) => m[3] === 'h' && Math.abs(m[1] - y) < 330 && Math.sign(m[0]) === e)) continue; }
      else { y = py + rnd(-1900, 2400); if (partOf(y) !== w || (w === 2 && y < 2900) || (w === 0 && y < -10000)) continue; x = e * edge(y); if (!land(e * (edge(y) - 330), y)) continue; a = this.w(x + e * (w ? 190 : 250), y, 70); to = this.w(e * (edge(y) - rnd(260, 380)), y + rnd(-90, 90)); arc = w ? 280 : 560; T = w ? 0.84 : 1.02; }
      const d = this.far(x, y, Ps); if (d < 900 || d > 3200 || !this.D.openAt(to.x, to.z)) continue; const s = -Math.abs(d - 1500) * 0.5 + rnd(0, 800); if (s > bs) { bs = s; best = { k: 'rim', x, y, a, to, arc, T }; } } return best;
  }
  cxTick() { if (this.won || this.sd || this.pen[0].length) return; if (this.every('in', 2.6)) this.burst(this.size(7), this.players()[0] || this.w(0, 5000), { rate: 9, emerge: 0.9, where: () => { const Ps = this.players(), b = Ps.length ? this.ambush(Ps[0], Ps) : null; return b ? this.w(b.x, b.y, 60) : this.g.pickSpawn(false); }, each: (E) => { E.frenzyT = 5; } }); }
  run() { if (this.out_ && this.out_.length) this.out_ = this.out_.filter((E) => { if (E.dead || E.remove) return false; if (E.flung) return true; E.heldV = null; E.fallT = 0; stance(E, ''); return false; }); if (this.host && this.sown < this.k + 1) { this.sow(this.sown); this.sown++; } }
  // ================================================================ what everyone is told
  extra() { return [this.k, this.sd, this.mir.cool > 0 ? Math.round(this.mir.cool * 10) : 0, this.there, this.go ? 1 : 0, this.fin ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.told2 = [a[3] | 0, a[4] | 0]; if (this.synced) { if ((a[1] | 0) !== this.sd && !(this.crossT > this.t)) this.over(a[1] | 0, -1, false); return; } this.synced = true; for (let i = 0; i < (a[0] | 0); i++) this.open(i, false); if (a[1]) this.over(1, -1, false); this.mir.cool = (+a[2] || 0) / 10; if (a[5]) this.end(false); }
  cued(kind, a) {
    if (kind === 'mx') { if (Array.isArray(a)) { this.crossT = this.t + 1.5; this.over(a[1] | 0, a[0] | 0, true); } return; } if (kind === 'door') { this.open(a | 0, true); if (this.host) this.reached(''); return; } if (kind === 'end') { this.end(true); return; }
    if (kind === 'gls') { const q = this.mir.L[a | 0]; if (q) { this.mir.flare(q.i); if (q.mid.distanceTo(this.g.player.pos) < 3200) this.g.audio.playAt('S_GlassCrack', q.mid, 0.42, rnd(1.25, 1.4)); } return; }
    if (kind === 'soul') { if (Array.isArray(a)) { const p = V3(this.A.c[0] + (+a[0] || 0), +a[2] || 0, this.A.c[1] + (+a[1] || 0)); if (p.distanceTo(this.g.player.pos) < 2600) this.soulGo(p); } return; } super.cued(kind, a);
  }
  // who waits on the other side comes up to the glass when you are near it, and throws something out of it: a kiss or a goblet into the ruin, a bone into the ball. The more of them wait there, the more often
  fromGlass(dt) {
    const g = this.g; if (this.glsQ) for (const Q of this.glsQ) if ((Q.t -= dt) <= 0 && !Q.did) { Q.did = true; if (!this.won && this.mir.cool <= 0) this.toss(Q); } if (this.glsQ && this.glsQ.length) this.glsQ = this.glsQ.filter((Q) => !Q.did);
    const n = this.pen[1 - this.sd].length; if (this.won || this.mir.cool > 0 || this.crossT > this.t || n < 8) return; this.glsT = (this.glsT === undefined ? 4 : this.glsT) - dt; if (this.glsT > 0) return; this.glsT = 0.4; let b = null, bs = 1e9;
    for (const p of this.players()) for (const q of this.mir.L) { if (q.big || q.part !== this.place(p) || !this.mir.o.on(q.i)) continue; const v = p.clone().sub(q.mid), d = v.length(); if (d < 300 || d > 2300 || v.setY(0).normalize().dot(q.n) < 0.2) continue; const s = d * rnd(0.5, 1.5); if (s < bs && g.phys.lineOfSight(q.mid.clone().addScaledVector(q.n, 70), p)) { bs = s; b = q; } }
    if (!b) return; this.glsT = clamp(5 - n / 28, 1.7, 5) * rnd(0.8, 1.25); this.cue('gls', b.i); (this.glsQ = this.glsQ || []).push({ i: b.i, t: 0.6, did: false });
  }
  toss(Q) {
    const g = this.g, q = this.mir.L[Q.i], from = q.mid.clone().addScaledVector(q.n, 60); from.y -= 60; let P = null, bd = 2600; for (const p of this.players()) { const d = p.distanceTo(q.mid); if (d < bd) { bd = d; P = p; } } if (!P) return; const v = P.vel || V3();
    const o = { hostile: true, pos: from, damage: this.dmg(1), color: ROSE }; if (this.sd) { const T = bd / 1650, d = V3(P.x + v.x * T * 0.45 - from.x, P.y + 4 - from.y, P.z + v.z * T * 0.45 - from.z).normalize(); Object.assign(o, { who: 'A skeleton in the mirror', vel: d.multiplyScalar(1650), life: 3, kind: 'Bone', color: [0.95, 0.9, 0.75], radius: 16 }); g.audio.playAt('S_RibThrow', from, 0.9, rnd(0.93, 1.08)); }
    else if (Math.random() < 0.55) { Object.assign(o, { who: 'A ghost in the mirror (a kiss)', vel: V3(P.x - from.x, P.y - from.y, P.z - from.z).normalize().multiplyScalar(560), life: 5, kind: 'Kiss', radius: 24, slow: 0.35 }); g.audio.playAt('S_KissBlow', from, 1, rnd(0.95, 1.08)); }
    else { const T = clamp(bd / 1250, 0.35, 1.3), d = V3(P.x + v.x * T * 0.45 - from.x, P.y - from.y, P.z + v.z * T * 0.45 - from.z); Object.assign(o, { who: 'A ghost in the mirror (a goblet)', vel: V3(d.x / T, d.y / T + 490 * T, d.z / T), gravity: 1, life: 3, kind: 'Goblet', radius: 18 }); g.audio.playAt('S_GobletThrow', from, 0.9, rnd(0.95, 1.06)); }
    g.projectiles.spawn(o);
  }
  // who has been killed goes over: a light that leaves him and makes for the nearest mirror
  soulGo(p) { const q = this.mir.near(p, Math.min(2, this.place(p))) || this.mir.L[0], L = this.souls || (this.souls = []); if (L.length > 26) return; L.push({ p: p.clone(), v: V3(rnd(-60, 60), 260, rnd(-60, 60)), t: 0, q }); }
  soulTick(dt) { const L = this.souls; if (!L || !L.length) return; const g = this.g; for (const S of L) { S.t += dt; const to = S.q.mid.clone().sub(S.p), d = to.length(); if (S.t > 0.35) { S.v.lerp(to.setLength(1500), Math.min(1, dt * 3.4)); } else S.v.multiplyScalar(Math.exp(-dt * 2)); S.p.addScaledVector(S.v, dt); if (d < 130 || S.t > 3.2) { S.done = true; S.q.m.uniforms.B.value = Math.min(0.5, S.q.m.uniforms.B.value + 0.25); continue; } g.fx.halo(S.p, [0.56, 0.92, 1], 90, 0.6, 0); S.s = (S.s || 0) + dt; while (S.s > 0.03) { S.s -= 0.03; g.fx.add({ pos: S.p.clone(), vel: V3(rnd(-12, 12), rnd(-6, 20), rnd(-12, 12)), life: rnd(0.25, 0.5), size0: rnd(9, 16), size1: 2, c0: [0.66, 0.96, 1, 0.9], c1: [0.4, 0.8, 1, 0], tex: 'FX_Disc', glow: 0.9 }); } } this.souls = L.filter((S) => !S.done); }
  // ================================================================ the doors
  open(i, live) { const Q = this.doors[i]; if (!Q || Q.open) return; Q.open = true; for (const f of Q.down) f(); this.k = Math.max(this.k, i + 1); this.go1 = this.t; this.g.narrowDirty = true; this.g.flowTimer = 0; if (!live) { Q.a = 96; Q.t = 9; this.swing(Q); return; } Q.t = 0; this.loud('S_BigDoor', this.abs(0, Q.y, HALL.z + 260), 1.7, 1); }
  swing(Q) { for (const w of Q.W) w.G.rotation.y = w.e * Q.a / DG; }
  doorTick(dt) { for (const Q of this.doors) { if (!Q.open || Q.t > 5) continue; Q.t += dt; Q.v += ((96 - Q.a) * 3.2 - Q.v * 2.5) * dt; Q.a = Math.min(99, Q.a + Q.v * dt); this.swing(Q); } }
  // ================================================================ the end: it breaks, and those who are left dance once more, bow, and go
  end(live) { if (this.fin) return; this.won = true; this.wonT = live ? this.t : -99; this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); const q = this.mir.L[this.mir.L.length - 1]; if (live && !this.sd) this.over(1, q.i, true); else if (live) { try { this.shat.take(); this.shat.go(q.mid); } catch (e) { console.error(e); } this.g.audio.play('S_GreatBreak', 1, 1); } else { this.sd = 1; this.sides(1); if (this.g.env) this.g.env.at = true; } q.gone = true; q.g.visible = false; this.pen = [[], []]; this.fin = { t: live ? 0 : 99 }; this.g.hazards.list.forEach((h) => { if (h.kind === 'Marker') h.age = h.life + 1; }); if (live) this.g.audio.play('S_WaltzLast', 0.9, 1); if (this.host) for (const E of this.g.enemies) if (!E.dead && !E.isBoss) { E.noLoot = true; E.takeHit(1e9, E.pos, V3(0, 1, 0), false); } }
  finTick(dt) {
    const F = this.fin; if (!F || F.t > 24) return; F.t += dt; if (!F.B) { if (!isFolk('Belle') || !isFolk('Beau')) return; const mk = (n, k) => { const B = new Body3D(n, 1, [1, 1, 1], null, 0); B.visible = false; B.yaw3 = 0; B.seed = k; B.amp = 1; if (B.gait) { B.gait.k = k * 2.1; B.gait.t = k * 1.3; B.gait.ph = k * 1.6; } return B; }; F.B = [0, 1, 2].map((k) => [mk('Belle', k), mk('Beau', k + 5)]); this.off.push(() => { for (const C of F.B) for (const B of C) if (B.dispose) B.dispose(); }); }
    const here = F.t < 1.4 ? ease(F.t / 1.4) : F.t > 17 ? 1 - ease((F.t - 17) / 3) : 1, bow = F.t > 14.4; for (const C of F.B) for (const B of C) { B.here = here; B.yaw3 = F.t * TAU / (WALTZ.bar * 2); const st = bow ? { n: 'bow', t: F.t - 14.4 } : null; B.tick(dt, _z, { vel: V3(bow ? 0 : Math.sin(B.yaw3) * 210, 0, bow ? 0 : Math.cos(B.yaw3) * 210), grounded: true, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, frenzy: 0, speedRef: 300, stance: st }); }
    if (F.t > 17 && F.t < 20) { F.s = (F.s || 0) + dt * 46; while (F.s > 1) { F.s--; const c = this.couple(Math.floor(Math.random() * 11)); motes(this.g, c.p.clone().add(V3(0, 100, 0)), 1, 60, 420); } }
  }
  couple(i) { const F = this.fin, out = i < 7, n = out ? 7 : 4, a0 = (out ? i : i - 7) / n * TAU + Math.min(F.t, 14.4) * (out ? 0.13 : -0.2), rx = out ? 1250 : 640, ry = out ? 900 : 440, p = this.w(LAKE.x + Math.cos(a0) * rx, LAKE.y + Math.sin(a0) * ry, 0), a = Math.min(F.t, 14.4) * TAU / (WALTZ.bar * 2) * (i % 2 ? 1 : -1) + i * 1.9; return { p, a }; }
  dancers() {
    const F = this.fin; if (!F || !F.B || F.t > 20.2) return; const cam = this.g.camera.position; for (let i = 0; i < 11; i++) { const c = this.couple(i), C = F.B[i % 3], d = cam.distanceTo(c.p), lod = d < 1300 ? 0 : d < 2300 ? 1 : d < 4200 ? 2 : 3; for (const [k, s] of [[0, 1], [1, -1]]) { const w = 43 + 52 * ease((F.t - 14) / 0.9), x = c.p.x + Math.cos(c.a) * w * s, z = c.p.z + Math.sin(c.a) * w * s, yaw = Math.atan2(c.p.x - x, c.p.z - z); _e.set(0, yaw, 0); _q.setFromEuler(_e); _m.compose(_p.set(x, this.T_.H(x, z), z), _q, _one); folkDraw(C[k], _m, lod, WHITE, 0, null, false); } }
  }
  // ================================================================ what goes on without you
  indoors(p) { const [x, y] = this.loc(p); void x; return ease((y - (FRONT - 160)) / 420) * (1 - ease((y - (HALL.y1 - 60)) / 420)); }
  glows() {
    const g = this.g, c = g.camera.position, H_ = (p, col, s, a, far = 4200) => { if (c.distanceTo(p) < far) g.fx.halo(p, col, s, a, 0.10); }; if (!this.sd) return; const WRM = [1, 0.74, 0.36];
    for (const [i, [x, y]] of LAMPS8.entries()) { const a = i * 50 / DG; for (const e of [-1, 1]) H_(this.w(x + Math.cos(a) * e * Q8.LMP.x, y + Math.sin(a) * e * Q8.LMP.x, Q8.LMP.h - 30), WRM, 190, 0.34, 3800); } for (const e of [-1, 1]) H_(this.abs(e * 450, FRONT - 88, HALL.z + 378), WRM, 210, 0.34);
    for (const [x, y] of SHORE) H_(this.w(x, y, 170), [1, 0.6, 0.24], 330, 0.40); const y0 = this.loc(c)[1]; if (y0 > FRONT - 2600 && y0 < HALL.y1 + 1600) { H_(this.abs(...TABLE, HALL.z + 1200), WRM, 1000, 0.30, 6000); for (const y of [-3225, 1025]) for (const e of [-1, 1]) H_(this.abs(e * 1000, y, HALL.z + 1390), WRM, 620, 0.28, 5000); for (const [x, y] of FIRES8) H_(this.abs(x * 0.95, y, HALL.z + 90), [1, 0.58, 0.22], 420, 0.40); }
  }
  piano(dt) { if (!this.sd || !this.keys) return; const u = WALTZ.u * 3, b = Math.floor(u), n = WALTZ.n; if (b !== this.pb) { this.pb = b; const L = b === 0 ? [1 + n % 3, 6 + (n * 5) % 5] : [3 + n % 2, 5 + (n + b) % 2, 7 + (n * 3 + b * 2) % 5]; for (const i of L) if (this.keys[i]) this.keys[i].d = 1; } for (const K of this.keys) { K.d = Math.max(0, K.d - dt * 2.6); K.K.position.y = 84 - 5 * Math.min(1, K.d * 2); } }
  frame(dt) {
    const g = this.g; if (this.host) { this.count(); this.fromGlass(dt); } WALTZ.t += dt; { const a = this.sd && g.audio.loopAt ? g.audio.loopAt('S_AmbBall') : null; if (a !== null) { let d = (a - WALTZ.t) % WALTZ.bar; if (d > WALTZ.bar / 2) d -= WALTZ.bar; if (d < -WALTZ.bar / 2) d += WALTZ.bar; WALTZ.t += d * Math.min(1, dt * 2); } }   /* the band keeps time, and everybody goes by it */ this.inK += (this.indoors(g.player.pos) - this.inK) * Math.min(1, dt * 3); this.mir.frame(dt, this.sd); this.shat.frame(dt); this.doorTick(dt); this.finTick(dt); this.soulTick(dt); this.glows(); this.piano(dt);
    if (!this.tipped && !this.won && this.t > 5 && g.tip) { const q = this.mir.near(g.player.pos, 0); if (q && q.mid.distanceToSquared(g.player.pos) < 4e6) { this.tipped = true; g.tip('mirror1', 'Shoot a mirror until it breaks and everyone crosses to the other side. The skeletons you kill here wait there as ghosts.'); } }
  }
}
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _z = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), WHITE = [1, 1, 1];
addRules({ mirror: { rule: OtherSide, name: 'The Other Side', line: 'Kill all enemies, on both sides of the mirrors.', goal: null, piece: ['The great mirror', 'Kill them all on both sides, then shoot the great mirror.'] } });
void DOORLINE; void TERRACE; void onLake;
