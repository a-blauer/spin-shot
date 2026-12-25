// (NOTES 473) Hatbox Halt: what happens in it. You come off the train into the high street, go through the ticket barrier into the square, and
// through the great doors into the booking hall. The Lamplighter goes ahead of you and shuts each of them behind him, with a knot of the Blight on
// it. The town is full of lost property (lostprop.js), and it is on your side: a label hangs by each thing with a target on it, and shot, it does what
// it does. In the hall they come out of the ticket windows; and then he comes in by the far door, and lights the lamps (boss_lamp.js).
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, TAU, rnd, clamp } from './rules_journey.js';
import { gnome } from './rules_ch1.js';
import { animateCharacter } from './character.js';
import { Shafts } from './shafts.js';
import { Gas } from './gasjets.js';
import { Lost } from './lostprop.js';
import { Lamplighter } from './boss_lamp.js';
import * as S from './props_station.js';
import { SOUTH, CLK, HALLS, PALMS } from './ch3_halt.js';

const { GATE, WALL, BC } = S, lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), AT = [0.32, 0.68], BIG = 3, PACE = 430, SETOFF = 3.4;
const DUSK = { sky: new THREE.Color(0x4a3a6a), fog: new THREE.Color(0x8a5a5c), lit: new THREE.Vector4(1.02, 0.78, 0.66, 1.0), shadow: new THREE.Vector4(0.38, 0.33, 0.5, 0.88) };
// the lost property: [what, x, y, turn]
export const LOST = [['jack', 1600, -9350, -25], ['gram', -1750, -6200, 30], ['trap', -900, -8050, 10], ['trap', 820, -7250, -20], ['trap', -1500, -9800, 32], ['trap', 1450, -5500, 84],
  ['jack', 1900, -650, 20], ['gram', -3900, -2220, 60], ['rocket', 520, 1250, 12], ['trap', -250, -2200, 4], ['trap', 900, -3750, 40], ['trap', -900, 380, 20], ['trap', 1750, 260, -30], ['trap', 750, 2300, 88],
  ['jack', -3080, BC, 90], ['jack', 3080, BC, -90], ['gram', 2180, BC + 2180, -45]];
// the way he goes, from the lamp on the platform to the booking hall
const ROUTE = [[470, -6420], [330, -5600], [0, -5000], [0, -4200], [250, -2500], [1250, -1500], [1250, 250], [450, 1700], [0, 2600], [0, 4600]], LEN = [0]; for (let i = 1; i < ROUTE.length; i++) LEN.push(LEN[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
const along = (s) => { let i = 1; while (i < LEN.length - 1 && s > LEN[i]) i++; const u = clamp((s - LEN[i - 1]) / (LEN[i] - LEN[i - 1]), 0, 1.4), a = ROUTE[i - 1], b = ROUTE[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
const SELL = [5, 6, 7, 17, 18, 19].map((i) => -Math.PI / 2 + i * Math.PI / 12);   // the ticket windows, by the way each lies from the middle
export class HatboxHalt extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.dusk = 0; this.dieT = 5.4; const env = g.env || (g.sky && g.sky.env);
    if (env) env.mood = (M) => { const q = this.dusk; if (q > 0.004) { M.sky.lerp(DUSK.sky, q); M.fog.lerp(DUSK.fog, q); M.lit.lerp(DUSK.lit, q); M.shadow.lerp(DUSK.shadow, q); } }; this.off.push(() => { if (env) env.mood = null; });
    // ---- the barrier's gate, the great doors, the door on the far side of the hall: two leaves each
    const leaves = (y, x, make, h, shut) => { const L = [-1, 1].map((s) => { const H = new THREE.Group(); H.position.copy(this.abs(s * x, y, 0)); this.root.add(H); const Q = make(-s); if (Array.isArray(Q[0])) { this.piece(Q[0], H); this.piece(Q[1], H, 0, 0, 0, 0, 1, 1.1); } else this.piece(Q, H); return { H, s }; }), open = shut ? this.wall(0, y, x * 2, 120, h, 0, 3) : null; return { L, open, t: -1, c: 0 }; };
    this.gate = leaves(GATE, 840, (s) => S.wicket(s), 1300, true); this.door = leaves(WALL + 330, S.DOOR[0], (s) => S.hallDoor(s), 4400, true); this.north = leaves(BC + S.NORTH, 434, (s) => S.northDoor(s), 3400, false); this.north.c = 1;
    // ---- the clock's hands: four faces, one time
    this.hands = [0, 1, 2, 3].map((f) => { const F = new THREE.Group(); F.position.copy(this.abs(CLK[0], CLK[1], S.CLOCK.z)); F.rotation.y = -f * Math.PI / 2; this.root.add(F); return [0, 1].map((l) => { const H = new THREE.Group(); H.position.z = -(466 + l * 8); F.add(H); this.piece(S.clockHand(l), H); return H; }); }); this.tell = 17.3;
    // ---- the booking hall's lamps: out, until he comes. st 0 one of them burns badly, and can be shot out; 1 not
    this.globes = HALLS.map(([x, y], i) => { const G = new THREE.Group(); G.position.copy(this.abs(x, y, S.HL.z)); this.root.add(G); const L = [0, 1, 2].map((k) => { const m = this.piece(S.hallGlobe(k), G, 0, 0, 0, 0, 1, k === 1 ? 0 : 0.5); m.visible = k === 1; return m; }), T = this.target({ x, y, z0: S.HL.z - 250, r: 250, h: 500, hp: 5, bulk: true, col: [1, 0.7, 0.3] }); T.st = 1; T.globe = { i, G, L, k: 1, t: 0, at: 0, T, p: this.abs(x, y, 0) }; return T.globe; });
    // ---- the light through the roof
    this.shafts = new Shafts(this.root, [[-2400, -9300, 900, 0.1], [1500, -7600, 1100, 0.12], [-700, -5300, 800, 0.09], [2600, -2600, 1100, 0.12], [-1700, 400, 1200, 0.13], [900, 1700, 900, 0.1]].map(([x, y, r, a]) => ({ p: this.abs(x, y, 0), r, h: 9500, tilt: [-5200, -2600], a })), [1, 0.82, 0.5]); this.off.push(() => { for (const q of this.shafts.L) q.m.material.dispose(); });
    // ---- the lost property; the gas on the floor; him, going on ahead
    this.lost = LOST.map((q, i) => new Lost(this, i, q)); this.gas = new Gas(this); this.off.push(() => this.gas.off()); this.lb = { time: 0, walk: 0, stride: 0, hurtT: 0, baseScale: BIG, feet: V3(), yaw3: 0 }; this.him = new Lamplighter(this.lb); this.hSt = this.D.endless ? 'away' : 'stroll'; this.sm = new THREE.Matrix4(); this.off.push(() => this.him.undress());
    this.folk = []; this.folkQ = []; this.fqT = 0;
    // ---- the steps
    const hold = (D, w) => ({ on: D.L[0].H, p: w.sub(D.L[0].H.position) });   // they have hold of one leaf, and go with it when it swings
    this.bud({ at: AT[0], ...hold(this.gate, this.abs(0, GATE - 70, 330)), n: V3(0, 0.12, -1), s: 1.5, stand: this.abs(0, GATE - 560, 90), when: () => this.gate.c >= 1, where: 'on the ticket barrier', then: 'Then shoot the knot on the ticket barrier, and the gate opens.', done: () => this.cue('gate') });
    this.bud({ at: AT[1], ...hold(this.door, this.abs(0, WALL + 250, 560)), n: V3(0, 0.1, -1), s: 2.1, stand: this.abs(0, WALL - 1200, 90), when: () => this.door.c >= 1, where: 'on the great doors', then: 'Then shoot the knot on the great doors, and they open.', done: () => this.cue('door') }); this.after = 'The Lamplighter is in here somewhere.';
  }
  // ---- where people are: 0 the platform, 1 the square, 2 the booking hall
  place(p) { const y = this.loc(p)[1]; return y > WALL + 500 ? 2 : y > GATE + 60 ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  capK() { return 1.05; } fillK() { return 0.85; } crowdK() { return 1.0; } spawnD() { return 2400; }
  bars(D) { return D.ai === 'Bloater' && Math.random() < 0.45; }   // not so many that burst: among the houses they go up in strings
  endReady() { return this.k === 2 && this.crossed(); }
  bot() { const k = this.k, p = this.players()[0]; if (this.g.boss && !this.g.boss.dead) { const b = this.g.boss.pos, a = Math.atan2(p ? p.x - b.x : 1, p ? p.z - b.z : 0) + 0.5; return V3(b.x + Math.sin(a) * 1100, b.y, b.z + Math.cos(a) * 1100); } const w = p ? this.place(p) : 0; if (w < k) return this.abs(0, w ? WALL + 900 : GATE + 700, 90); return this.abs(clamp(p ? this.loc(p)[0] : 0, -700, 700), [-7500, -1900, BC - 200][k], 90); }
  mark() { const w = this.place(this.g.player.pos); if (w < this.k) return { pos: this.abs(0, w ? WALL + 300 : GATE, w ? 1500 : 900), at: this.abs(0, w ? WALL + 1000 : GATE + 800, 90), text: w ? 'Into the booking hall' : 'Into the square' }; return this.budMark(); }
  panel() { const w = this.place(this.g.player.pos), E = this.g.boss; if (E && !E.dead && E.boss && E.boss.art === 'Lamplighter') return { title: 'GOAL', text: 'The Lamplighter', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.hT > 16 ? '' : 'Jump the gas, and the ladder. His lantern is where he is soft.' }; return w < this.k ? { title: 'GOAL', text: w ? 'Go on into the booking hall' : 'Go on into the square', prog: '', frac: 0, how: w ? 'The great doors are open.' : 'The gate is open.' } : this.budPanel(); }

  // ================================================================ the horde
  // in the hall they come out of the ticket windows, over the counters
  window() { const a = SELL[Math.floor(Math.random() * SELL.length)], x = Math.cos(a) * 3640 + rnd(-150, 150) * Math.sin(a), y = BC + Math.sin(a) * 3640 - rnd(-150, 150) * Math.cos(a); return { p: this.abs(x, y, 1330), d: V3(-Math.cos(a), 0, -Math.sin(a)) }; }
  spawnAt(fly) { if (fly || this.k < 2 || !this.crossed() || Math.random() > 0.55) return null; this.pend = this.window(); return this.pend.p.clone(); }
  born(E) { const w = this.pend; this.pend = null; if (w) this.over(E, w); }
  over(E, w) { if (E.ai === 'Flyer' || E.anchored || E.isBoss) return; E.emerge = 0; E.pos.copy(w.p); E.pos.y += E.half; E.yaw = Math.atan2(w.d.x, w.d.z); E.launch(V3(w.d.x * rnd(260, 520), rnd(180, 340), w.d.z * rnd(260, 520))); if (Math.random() < 0.3) this.loud('S_Snarl', w.p, 0.5, rnd(0.8, 1.2)); }
  windows(n) { this.cue('bell'); this.burst(this.size(n), this.abs(0, BC, 0), { rate: 9, emerge: 0.01, where: () => { this.wq = this.window(); return this.wq.p.clone(); }, each: (E) => { if (this.wq) this.over(E, this.wq); E.frenzyT = 5; } }); }
  cxTick() { if (this.every('win', 2.2)) this.windows(9); }

  // ================================================================ what he asks for (boss_lamp.js, the host)
  gasLines(c, L, dmg) { this.cue('gas', [Math.round(c.x), Math.round(c.z), Math.round(dmg), ...L.map((q) => [Math.round(q.a * 1000) / 1000, q.r0, Math.round(this.reachOf(c, q.a, q.r1)), Math.round(q.draw * 100) / 100, q.hold, q.burn, Math.round((q.w || 0) * 100) / 100])]); }
  // as far as the wall, for a line that stands still; one that turns goes to the nearest of it
  reachOf(c, a, r) { const x = c.x - this.A.c[0], y = c.z - this.A.c[1] - BC, R = 3700, dx = Math.sin(a), dy = Math.cos(a), b = x * dx + y * dy, q = b * b - (x * x + y * y - R * R); return q > 0 ? clamp(-b + Math.sqrt(q), 400, r) : r; }
  badLamps() { return this.globes.filter((G) => G.k === 2).length; }
  lampFor(E) { const L = this.globes.filter((G) => G.k !== 2 && this.t - G.at > 8).sort((a, b) => a.p.distanceTo(E.pos) - b.p.distanceTo(E.pos)); return L.length ? L[Math.min(L.length - 1, Math.floor(Math.random() * 3))] : null; }
  // the way from one spot in the hall to another for somebody broad: straight there, or by the side of the palm seat that stands between
  way(from, to, r) {
    const dx = to.x - from.x, dz = to.z - from.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; let Q = null, bd = l; for (const [x, y] of PALMS) { const c = this.abs(x, y, 0), ax = c.x - from.x, az = c.z - from.z, f = ax * ux + az * uz; if (f > 0 && f < bd && Math.abs(ax * uz - az * ux) < S.PALM + r) { bd = f; Q = [ax, az]; } }
    if (!Q) return V3(ux, 0, uz); const d = Math.hypot(Q[0], Q[1]), c = Math.atan2(Q[0], Q[1]), e = Math.atan2(dx, dz) - c, s = Math.sin(e) >= 0 ? 1 : -1, a = c + s * (d > (S.PALM + r) * 1.01 ? Math.asin((S.PALM + r) / d) * 1.04 : TAU / 4 + 0.12); return V3(Math.sin(a), 0, Math.cos(a));
  }
  lampOn(i) { this.cue('lamp', [i, 2]); const T = this.globes[i].T; T.hp0 = 5 * (1 + 0.5 * (this.D.more || 0)); this.set(T, 0); }
  changed(T, old, arg, live) { if (T.globe) { if (T.st === 1 && live) { const G = T.globe; G.at = this.t; this.turnLamp(G, 1); this.chips(G.G.position, 14, [[1, 0.9, 0.7], [0.8, 0.8, 0.75]], 420, 20); this.loud('S_ShieldBreak', G.G.position, 1, 1.5); this.g.fx.flash(G.G.position, [1, 0.7, 0.3], 500, 0.25, true); } return; } if (T.lost) { if (!T.lab) T.lost.turned(T.st, live); } else super.changed(T, old, arg, live); }
  turnLamp(G, k) { if (G.k === k) return; G.k = k; G.t = 0; G.L.forEach((m, i) => { m.visible = i === k; }); }
  struck(T, dir, at, dmg) { if (T.lost) T.lost.hit(at); else if (T.globe) { this.chips(at, 2, [[1, 0.9, 0.7]], 260, 10); this.loud('S_HitWall', at, 0.6, 1.8); } else super.struck(T, dir, at, dmg); }
  broke(T, dir) { if (T.lost) { T.hp = T.hp0; T.lost.go(); } else super.broke(T, dir); }
  bossIn() { this.cue('north'); return this.w(0, BC + 3180); }
  cued(kind, a) {
    const g = this.g; if (kind === 'bop' || kind === 'rk') { const q = this.lost[a[0] | 0]; if (q) q.cued(kind, a); return; }
    if (kind === 'gas') { const c = V3(+a[0] || 0, 0, +a[1] || 0); c.y = this.T_.H(c.x, c.z) + 2; for (const q of a.slice(3)) if (Array.isArray(q)) this.gas.add({ c, dmg: +a[2] || 10, a: +q[0] || 0, r0: +q[1] || 150, r1: +q[2] || 1500, draw: +q[3] || 0.35, hold: +q[4] || 0.5, burn: +q[5] || 2, w: +q[6] || 0 }); this.loud('S_Fuse', c, 1, 0.9); return; }
    if (kind === 'lamp') { const G = this.globes[a[0] | 0]; if (G) { this.turnLamp(G, a[1] | 0); this.loud('S_Gas', G.G.position, 1, 1.1); g.fx.flash(G.G.position, [1, 0.6, 0.2], 600, 0.3, true); } return; }
    if (kind === 'north') { this.north.t = 0; this.loud('S_Groan1', this.abs(0, BC + S.NORTH, 900), 1.2, 0.5); return; }
    if (kind === 'bell') { this.loud('S_Bell', this.abs(0, BC, 1400), 0.5, 1.5); return; }
    if (kind === 'fell') { this.fell_(a); return; }
    if (kind === 'gate' || kind === 'door') { const D = kind === 'gate' ? this.gate : this.door; if (D.t >= 0) return; D.t = 0; D.c = 1; D.open(); this.k = Math.max(this.k, kind === 'gate' ? 1 : 2); this.loud('S_Groan1', this.abs(0, kind === 'gate' ? GATE : WALL, 600), 0.9, kind === 'gate' ? 0.9 : 0.6); if (this.host) this.reached(''); return; }
    super.cued(kind, a);
  }

  // ================================================================ the host
  run(dt) {
    for (const q of this.lost) q.run(dt); const g = this.g, E = g.boss, me = E && !E.dead && E.boss && E.boss.art === 'Lamplighter' ? E : null;
    // a lamp that burns badly spits at whoever it can see; and it burns itself out in the end
    for (const G of this.globes) { if (G.k !== 2) continue; if (!me || G.t > 24) { this.set(G.T, 1); continue; } if ((G.sp = (G.sp ?? 1.2) - dt) > 0) continue; G.sp = 1.9; const Ps = this.players().filter((p) => p.distanceTo(G.G.position) < 3600 && g.phys.lineOfSight(G.G.position.clone().add(V3(0, 0, 0)), p)); if (!Ps.length) continue; const p = Ps[Math.floor(Math.random() * Ps.length)], from = G.G.position.clone(), v = p.clone().add(V3(0, -30, 0)).sub(from).normalize(); from.addScaledVector(v, 260); g.projectiles.spawn({ hostile: true, pos: from, vel: v.multiplyScalar(980), gravity: 0, damage: me.attackDamage * 0.3, splash: 0, life: 4.5, kind: 'Ember', color: [1, 0.55, 0.16], radius: 30 }); this.loud('S_Flame', from, 0.6, 1.5); }
    if (this.foe && this.hSt === 'fight' && (this.foe.dead || this.foe.remove)) { const F = this.foe, p = F.puppet && F.puppet.feet ? F.puppet.feet : F.pos; for (const G of this.globes) if (G.k === 2) this.set(G.T, 1); this.cue('fell', [Math.round(p.x), Math.round(p.z), Math.round((F.puppet ? F.puppet.yaw3 : 0) * 100) / 100]); }
  }

  // ================================================================ everyone
  frame(dt) {
    super.frame && super.frame(dt); const g = this.g, p = g.player.pos, [, py] = this.loc(p); if (this.k > 0) this.gate.c = 1; if (this.k > 1) this.door.c = 1;
    for (const D of [this.gate, this.door, this.north]) { if (D.t >= 0) D.t += dt; const u = D.t < 0 ? 0 : ease(clamp(D.t / (D === this.gate ? 1.1 : D === this.north ? 0.7 : 2.4), 0, 1)), a = (D === this.gate ? 1.72 : 1.62) * Math.max(u, 1 - ease(clamp(D.c, 0, 1))) * (D === this.north ? -1 : 1); for (const q of D.L) q.H.rotation.y = q.s * a; }
    this.tell += dt / 60; for (const F of this.hands) { F[0].rotation.z = this.tell / 12 * TAU; F[1].rotation.z = (this.tell % 1) * TAU; }
    for (const q of this.lost) q.tick(dt); this.gas.tick(dt); this.himTick(dt); this.folkTick(dt);
    for (const G of this.globes) { G.t += dt; if (G.k === 1) continue; const w = G.k === 2 ? 1 + 0.12 * Math.sin(this.t * 23 + G.i) : 1; G.L[G.k].material.uniforms.uGlow.value = (G.k === 2 ? 0.7 : 0.5) * w; G.L[G.k].scale.setScalar(ease(clamp(G.t / 0.3, 0, 1)) * (G.k === 2 ? w : 1)); if ((G.gl = (G.gl || 0) - dt) <= 0) { G.gl = 0.14; g.fx.glowAt(G.G.position, G.k === 2 ? [1, 0.4, 0.12] : [1, 0.72, 0.36], (G.k === 2 ? 900 : 760) * w, 0.2); } }
    const want = this.won ? 0.25 : sst(WALL - 900, WALL + 1500, py); this.dusk += clamp(want - this.dusk, -dt * 0.7, dt * 0.7); this.shafts.tick(dt); for (const q of this.shafts.L) q.on = 1 - this.dusk;
  }
  put(at, yaw) { const B = this.lb; B.feet.copy(at); B.yaw3 = yaw; this.sm.compose(at, new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), yaw), V3(BIG, BIG, BIG)); this.him.seen = 0; }
  himTick(dt) {
    const g = this.g, Q = this.him, B = this.lb, E = g.boss && g.boss.boss && g.boss.boss.art === 'Lamplighter' ? g.boss : null; B.time += dt;
    if (E && !E.dead) { if (this.hSt !== 'fight') { this.hSt = 'fight'; this.foe = E; this.hT = 0; Q.show(false); } this.hT += dt; const t = E.act && E.act.n === 'enter' ? E.act.t : 9, D = (this.wk = this.wk || {}); if (E.puppet && E.puppet.actor) E.puppet.actor.lit = t < 1 ? 0.12 : Math.min(1, 0.12 + (t - 1) * 1.1); if (t > 1.9 && !D.a) { D.a = true; this.loud('S_LampRoar', E.pos, 1.5, 1); g.shakeAt(E.pos, 900); } this.globes.forEach((G, i) => { if (t > 2 + i * 0.12 && G.k === 1 && !D['g' + i]) { D['g' + i] = true; this.turnLamp(G, 0); this.loud('S_Gas', G.G.position, 0.6, 1.2); } }); return; }
    if (this.hSt === 'away' || this.hSt === 'fight') { if (this.hSt === 'away' && Q.d && Q.d.on) Q.show(false); return; }
    if (this.hSt === 'end') { this.endTick(dt); return; }
    // going on ahead: the lamp on the platform, the barrier, round the clock, in at the great doors
    if (this.k > 0) { this.hSt = 'away'; Q.show(false); return; } const t = this.t, s = Math.max(0, t - SETOFF) * PACE; let [x, y] = along(s), yaw; if (t < SETOFF) { yaw = Math.atan2(0 - x, -6050 - y); Q.set({ n: 'light', t: Math.min(1.09, (t * 0.62) % 1.4) }); } else { const [u, v] = along(s + 260), w = Math.atan2(u - x, v - y), d = Math.atan2(Math.sin(w - B.yaw3), Math.cos(w - B.yaw3)); yaw = B.yaw3 + clamp(d, -dt * 2.6, dt * 2.6); Q.set(null); }
    this.put(this.abs(x, y, 0), yaw); Q.tick(dt); this.steps(Q, 0.8); if (g.player.pos.distanceTo(B.feet) < 16000) { Q.wear(this.root, this.sm); Q.show(true); } else Q.show(false);
    const shut = (D, at) => { if (y < at || D.c >= 1) return; if (!D.c) this.loud('S_Groan1', D.L[0].H.position, 0.7, 1.1); D.c = Math.min(1, D.c + dt * 1.25); if (D.c >= 1) { const q = D.L[0].H.position.clone().setX(this.A.c[0]); this.loud('S_Slam', q, 0.9, 1.1); this.loud('S_Splat', q, 0.8, 0.6); } }; shut(this.gate, GATE + 700); shut(this.door, WALL + 1000); if (s > LEN[LEN.length - 1] + 200 && this.door.c >= 1) { this.hSt = 'away'; Q.show(false); }
  }
  steps(Q, k = 1) { if (!Q.fell) return; const e = Q.fell; Q.fell = 0; const p = Q.at(e > 0 ? 'ftR' : 'ftL', 0, -28, 0, this.sm); this.loud('S_LampStep', p, 0.9 * k, rnd(0.92, 1.06)); this.g.fx.dust(p, [0.66, 0.58, 0.46], 90); }
  // ---- and when it is over: his light goes out, and theirs come on
  fell_(a) {
    const g = this.g, x = +a[0] || 0, z = +a[1] || 0, F = this.foe, Q = this.him; this.hSt = 'end'; this.hT = 0; this.won = true; this.gas.clear(); this.ed = {}; this.put(V3(x, this.T_.H(x, z), z), +a[2] || 0); if (F && F.puppet) { if (F.puppet.actor && F.puppet.actor.cur) for (const c in Q.cur) Q.cur[c] = F.puppet.actor.cur[c].slice(); F.puppet.visible = false; if (F.puppet.actor && F.puppet.actor.show) F.puppet.actor.show(false); F.remove = true; } Q.from = null; Q.n = ''; Q.lit = 1; Q.set({ n: 'die', t: 0 }); this.loud('S_LampRoar', this.lb.feet, 1.3, 0.72); g.shakeAt(this.lb.feet, 700);
    // the folk of the place, up at the ticket windows; one at a time, so that nothing stops while they are made
    SELL.forEach((q, i) => { for (const e of [-1, 1]) { const r = 3790, x1 = Math.cos(q) * r - Math.sin(q) * e * 190, y1 = BC + Math.sin(q) * r + Math.cos(q) * e * 190; this.folkQ.push([this.abs(x1, y1, 1288), Math.atan2(-Math.cos(q), -Math.sin(q)), this.folkQ.length]); } }); this.fqT = 2.2;
  }
  endTick(dt) {
    const g = this.g, D = this.ed, Q = this.him, B = this.lb; this.hT += dt; const t = this.hT; Q.set({ n: 'die', t }); Q.lit = clamp(1 - (t - 0.3) / 1.9 + 0.3 * Math.sin(t * 31) * (t < 2.2 ? 1 : 0), 0, 1); Q.tick(dt); this.put(B.feet.clone(), B.yaw3); Q.wear(this.root, this.sm); Q.show(true);
    if (t > 1.05 && !D.a) { D.a = true; this.loud('S_Slam', B.feet, 1.2, 0.55); g.shakeAt(B.feet, 700); g.fx.dust(B.feet, [0.62, 0.55, 0.45], 320); } if (t > 1.75 && !D.b) { D.b = true; this.loud('S_Snuff', B.feet, 0.9, 0.8); this.loud('S_LampStep', B.feet, 1, 0.7); g.fx.dust(B.feet, [0.62, 0.55, 0.45], 260); }
    if (t > 2.3) { const m = Q.mouth(this.sm, V3()); if (Math.random() < dt * 14) g.fx.add({ pos: m.add(V3(rnd(-20, 20), 40, rnd(-20, 20))), vel: V3(rnd(-14, 14), rnd(60, 120), rnd(-14, 14)), drag: 0.3, life: 2.4, size0: 26, size1: 90, c0: [0.35, 0.33, 0.32, 0.5], c1: [0.4, 0.38, 0.36, 0], tex: 'FX_Puff' }); }
    this.globes.forEach((G, i) => { if (t > 2.6 + i * 0.11 && !D['g' + i]) { D['g' + i] = true; G.k = 1; this.turnLamp(G, 0); this.loud('S_Gas', G.G.position, 0.45, 1.4); } }); if (t > 2.7 && !D.c) { D.c = true; g.audio.play('S_Win', 0.6, 0.9); }
  }
  folkTick(dt) {
    const g = this.g; if (this.folkQ.length && (this.fqT -= dt) <= 0) { this.fqT = 0.16; const [p, yaw, i] = this.folkQ.shift(), c = gnome(i, true), H = new THREE.Group(); H.position.copy(p); H.rotation.y = yaw; H.add(c); this.root.add(H); this.folk.push({ c, H, t: i * 1.7, up: 0 }); this.g.fx.dust(p, [0.8, 0.7, 0.5], 60); }
    if (!this.folk.length || g.player.pos.distanceTo(this.abs(0, BC, 0)) > 6000) return; for (const F of this.folk) { F.t += dt; F.up = Math.min(1, F.up + dt * 3); F.H.scale.setScalar(ease(F.up)); animateCharacter(F.c, F.t, 0, { preview: true, rest: true }); const r = F.c.userData.rig, k = sst(0.1, 0.5, Math.sin(F.t * 0.9)), j = k * Math.max(0, Math.sin(F.t * 7)); F.c.position.y = j * 20; if (r) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.9 + 0.25 * Math.sin(F.t * 9), k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.7 + 0.25 * Math.sin(F.t * 9 + 1), k); } }
  }
}
addRules({ market: { rule: HatboxHalt, name: 'Hatbox Halt', line: 'The Lamplighter has shut the town up behind him. Clear the horde, shoot the knot, and go on after him.', goal: null, piece: ['The ticket windows', 'They come out of every window.', '%'] } });
