// (NOTES 474) Barleymow: what happens in it. The Blight is in the beer, and nobody has stopped the works; so the machines go on, and you go down
// through them the way the beer does. Nothing here has to be found or switched on. The turner minces whatever is under it (turner.js); the drains blow
// and lift whatever stands on them (froth.js); the belts carry whatever is on them, and the presses stamp it (bottling.js). It is for you to be on
// the right side of each. A knot on the malt loft's shutter, one on the great door, and the last on the engine's wheel, which then goes home.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { gnome } from './rules_ch1.js';
import { animateCharacter } from './character.js';
import { Shafts } from './shafts.js';
import { Grains } from './grainfx.js';
import { Turner } from './turner.js';
import { Froth } from './froth.js';
import { Line } from './bottling.js';
import * as L1 from './props_malt.js';
import * as B from './props_brew.js';
import { LOFT, FOOT, VATS, DRAINS, BELTA, BELTB, WH, BX } from './ch3_brew.js';

const { LN, HATCH } = L1, { NW, END, DOORW, DOORH, LOADW, LOADH, WHEEL } = B, lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), AT = [0.33, 0.66, 0.94];
const C3 = (h) => new THREE.Color(h), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d);
// the light of the two rooms further on, and what comes in when the doors at the end are open
const COPPER = { sky: C3(0x16233f), fog: C3(0x7a4c34), lit: V4(1.11, 0.99, 0.83, 1.04), shadow: V4(0.56, 0.51, 0.49, 0.88) }, HALL = { sky: C3(0x16233f), fog: C3(0x5a6466), lit: V4(1.08, 1.0, 0.88, 1.04), shadow: V4(0.45, 0.53, 0.6, 0.88) }, YARD = { sky: C3(0x14182e), fog: C3(0x8a4a34), lit: V4(1.12, 0.92, 0.8, 1.03), shadow: V4(0.45, 0.45, 0.58, 0.88) };
const WOOD = [[0.6, 0.42, 0.26], [0.45, 0.3, 0.19], [0.74, 0.55, 0.35]], IRON = [[0.3, 0.44, 0.34], [0.72, 0.56, 0.24], [0.5, 0.52, 0.55]];
// the way the wheel goes home: off its bearings, round the end of the presses, back between the belts, and out by the middle
const HOME = new THREE.CatmullRomCurve3([[WH[0], WH[1]], [-900, 9640], [1100, 9560], [2700, 9080], [3330, 8050], [2820, 7020], [1500, 6560], [420, 6900], [20, 7900], [0, 9300], [0, 11000], [60, 13200], [420, 16300]].map(([x, y]) => V3(x, 0, y)), false, 'centripetal'), HLEN = HOME.getLength(), DOORS = 0.735;
export class Barleymow extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.ck = 0; this.mix = [0, 0, 0]; const env = g.env || (g.sky && g.sky.env);
    if (env) env.mood = (M) => { [COPPER, HALL, YARD].forEach((Q, i) => { const q = this.mix[i]; if (q > 0.004) { M.sky.lerp(Q.sky, q); M.fog.lerp(Q.fog, q); M.lit.lerp(Q.lit, q); M.shadow.lerp(Q.shadow, q); } }); }; this.off.push(() => { if (env) env.mood = null; });
    const grp = (x, y, z) => { const G = new THREE.Group(); G.position.copy(this.abs(x, y, z)); this.root.add(G); return G; };
    // ---- the shutter, the great door, the loading doors
    this.hatch = { H: grp(0, LN - 66, LOFT), t: -1, open: this.wall(0, LN - 60, 2 * HATCH[0], 110, HATCH[1] + 100, 0, 3) }; this.piece(L1.shutter(), this.hatch.H);
    this.slide = { H: grp(0, NW - 104, 0), t: -1, open: this.wall(0, NW - 60, 2 * DOORW + 80, 160, DOORH + 100, 0, 3) }; this.piece(B.slideDoor(), this.slide.H);
    this.load = { L: [-1, 1].map((s) => { const H = grp(s * LOADW, END + 70, 0); this.piece(B.loadDoor(-s), H); return { H, s }; }), t: -1, open: this.wall(0, END + 60, 2 * LOADW, 120, LOADH, 0, 3) }; this.planks = [0, 1, 2, 3, 4, 5].map((i) => { const m = this.piece(B.plank(i), this.root); m.visible = false; return { m, v: V3(), t: -1, w: V3(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)) }; });
    // ---- the wheel
    { const H = grp(WH[0], WH[1], WH[2]), T = new THREE.Group(), S = new THREE.Group(); H.add(T); T.add(S); this.piece(B.flywheel(), S); this.wh = { H, T, S, a: 0, w: 1.3, t: -1, s: 0, v: 0, st: 'on', p: V3(), hit: new Map(), d: this.solid(WH[0], WH[1], 780, 165, 2760), free: this.shut(WH[0], WH[1], 780, 165) }; }
    // ---- the works
    this.grains = new Grains(this); this.turner = new Turner(this); this.froth = new Froth(this); this.belt = new Line(this); this.off.push(() => { this.grains.off(); this.froth.off(); this.belt.off(); });
    // ---- the moon through the loft's windows
    this.shafts = new Shafts(this.root, [[-1500, -10300, 1000, 0.1], [600, -9500, 700, 0.07], [-2700, -9300, 520, 0.1], [-2650, -7650, 520, 0.1], [-2600, -5950, 520, 0.09]].map(([x, y, r, a], i) => ({ p: this.abs(x, y, LOFT), r, h: i < 2 ? 5200 : 3800, tilt: i < 2 ? [-500, -3400] : [-3400, -500], a })), [0.56, 0.7, 1]); this.off.push(() => { for (const q of this.shafts.L) q.m.material.dispose(); }); this.stT = 0; this.folk = []; this.folkQ = []; this.made = []; for (let i = 0; i < 8; i++) this.soon(() => { const c = gnome(i + 3, true), H = new THREE.Group(); H.visible = false; H.add(c); this.root.add(H); this.made[i] = { c, H }; });   /* (NOTES 542) who cheers at the end stands ready, out of sight */ this.fqT = 0;
    // ---- the steps
    this.bud({ at: AT[0], on: this.hatch.H, p: V3(0, 640, -56), n: V3(0, 0.12, -1), s: 1.6, stand: this.abs(0, LN - 1250, 90), where: 'on the shutter', then: 'Then shoot the knot on the shutter and go down the chute.', done: () => this.cue('hatch') });
    this.bud({ at: AT[1], on: this.slide.H, p: V3(0, 980, -60), n: V3(0, 0.1, -1), s: 2, stand: this.abs(0, NW - 1300, 90), where: 'on the big door', then: 'Then shoot the knot on the big door to open it.', done: () => this.cue('slide') });
    this.bud({ at: AT[2], last: true, on: this.wh.S, p: V3(0, 0, -236), n: V3(0, 0, -1), s: 1.9, stand: this.abs(WH[0] - 260, 8930, 90), where: 'on the engine’s wheel', then: 'Then shoot the knot on the engine’s wheel to stop the machines.', done: () => this.cue('wheel') }); this.after = 'The machines have stopped.';
  }
  // ---- where people are: 0 the loft, 1 the brewhouse, 2 the hall
  place(p) { const y = this.loc(p)[1]; return y > NW + 120 ? 2 : y > LN + 700 ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  capK() { return 1.0; } fillK() { return 0.88; } crowdK() { return 0.96; } spawnD() { return 2400; }
  bars(D) { return (D.ai === 'Bloater' && Math.random() < 0.45) || (D.ai === 'Shield' && Math.random() < 0.65); }   // the machines burst the first in the thick of it, which is quite enough; and a wall of the second is no fun in a room this open
  endReady() { return this.k === 2 && this.players().some((p) => this.loc(p)[1] > NW + 900); }
  holdOpen() { return this.wh.t >= 0 && this.wh.t < 14 && !this.wh.out ? 'The portal home opens when the doors open.' : ''; }
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.abs(0, w ? NW + 900 : FOOT + 700, 90); return this.abs(...[[0, -7700], [0, 1650], [-500, 6700]][k], 90); }
  behind() { return !this.wh.out && this.place(this.g.player.pos) < this.k; }
  mark() { if (this.behind()) { const w = this.place(this.g.player.pos); return { pos: this.abs(0, w ? NW : LN, w ? 1500 : LOFT + 900), at: this.abs(0, w ? NW + 900 : FOOT + 500, 90), text: w ? 'Into the bottling hall' : 'Down the chute' }; } return this.budMark(); }
  panel() { if (this.wh.t >= 0 && !this.wh.out) return { title: 'GOAL', text: 'Stay away from the wheel', prog: '', frac: 1, how: 'It’s rolling out of the building.' }; if (this.behind()) { const w = this.place(this.g.player.pos); return { title: 'GOAL', text: w ? 'Go to the bottling hall' : 'Go down the chute to the brewhouse', prog: '', frac: 0, how: w ? 'The big door is open.' : 'The shutter is open.' }; } return this.budPanel(); }

  // ================================================================ the horde
  // in the loft they come up out of the malt; in the brewhouse some come up the drains
  spawnAt(fly) { if (fly || this.k !== 1 || !this.crossed() || Math.random() > 0.35) return null; const Ps = this.players(), L = DRAINS.map(([x, y]) => this.abs(x, y, 0)).filter((p) => Ps.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > 1000)); if (!L.length) return null; const p = L[Math.floor(Math.random() * L.length)]; this.pend = p; return V3(p.x + rnd(-260, 260), p.y, p.z + rnd(-260, 260)); }
  born(E) { const p = this.pend; this.pend = null; if (E.ai === 'Flyer' || E.anchored || E.isBoss) return; if (p) { E.emerge = 0; E.pos.y = p.y + E.half + 4; E.launch(V3((E.pos.x - p.x) * 0.9, rnd(520, 760), (E.pos.z - p.z) * 0.9)); this.cue('up', DRAINS.findIndex(([x, y]) => Math.abs(this.abs(x, y, 0).x - p.x) < 2 && Math.abs(this.abs(x, y, 0).z - p.z) < 2)); } else if (this.loc(E.pos)[1] < LN - 100) this.cue('malt', [Math.round(E.pos.x - this.A.c[0]), Math.round(E.pos.z - this.A.c[1])]); }
  cxTick() { if (this.every('in', 2.6)) this.burst(this.size(9), this.players()[0] || this.abs(0, 7000, 0), { rate: 14, emerge: 0.5, where: () => this.g.pickSpawn(false), each: (E) => { E.frenzyT = 5; } }); }

  // what a machine bursts does not go off at you
  smash(E, k, dir, by) { E.tame = true; super.smash(E, k, dir, by); if (!E.dead) E.tame = false; }

  // ================================================================ what everyone is told
  changed(T, old, arg, live) { if (T.line) this.belt.turned(T, live); else super.changed(T, old, arg, live); }
  struck(T, dir, at, dmg) { if (T.line) this.belt.hit(T, at); else super.struck(T, dir, at, dmg); }
  cued(kind, a) {
    if (kind === 'mince') { this.turner.minced(a); return; } if (kind === 'froth') { this.froth.go(a); return; }
    if (kind === 'malt') { const p = this.abs(+a[0] || 0, +a[1] || 0, LOFT); if (this.g.player.pos.distanceTo(p) < 5000) this.grains.spray(p, 70, 5, 260, 520); return; }
    if (kind === 'up') { const D = this.froth.D[a | 0]; if (D && this.g.player.pos.distanceTo(D.p) < 7000) for (let i = 0; i < 5; i++) this.froth.fleck(D, 300, 520, 1.7); return; }
    if (kind === 'hatch') { const D = this.hatch; if (D.t >= 0) return; D.t = 0; this.k = Math.max(this.k, 1); this.loud('S_Shutter', D.H.position, 1.2, 1); this.loud('S_GrainRush', this.abs(0, -4600, 500), 1.3, 1); if (this.host) this.reached(''); return; }
    if (kind === 'slide') { const D = this.slide; if (D.t >= 0) return; D.t = 0; this.k = Math.max(this.k, 2); this.loud('S_SlideDoor', D.H.position, 1.3, 1); if (this.host) this.reached(''); return; }
    if (kind === 'wheel') { const W = this.wh; if (W.t >= 0) return; W.t = 0; this.won = true; this.belt.halt(); this.g.audio.play('S_Whistle', 0.55, 1.2); this.loud('S_Groan1', W.H.position, 1.3, 0.6); if (this.host) this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); return; }
    super.cued(kind, a);
  }

  // ================================================================ the host
  run(dt) {
    this.froth.run(dt, this.k === 1 && this.crossed()); this.belt.run(dt); const W = this.wh, g = this.g; if (W.t < 0) return;
    // the wheel, on its way home; and when it has gone, there is nothing to hold up what is left of them
    if (W.st === 'roll') for (const E of g.enemies) { if (E.dead || E.remote || E.isBoss || E.ai === 'Flyer') continue; const d = Math.hypot(E.pos.x - W.p.x, E.pos.z - W.p.z); if (d > 640 + E.radius || (W.hit.get(E.id) || 0) > this.t) continue; W.hit.set(E.id, this.t + 0.6); const v = V3(E.pos.x - W.p.x, 0, E.pos.z - W.p.z).normalize(); v.y = 0.7; this.smash(E, 1.4, v); if (!E.dead) E.applyKnock(V3(v.x * 700, 520, v.z * 700)); }
    if (W.t > 7) for (const E of g.enemies) { if (E.dead || E.isBoss || E.remote) continue; if (E.goT === undefined) E.goT = this.t + rnd(0, 2.4); else if (this.t > E.goT) { E.goT = this.t + 1; this.smash(E, 1.2, V3(0, 1, 0)); } }
  }

  // ================================================================ everyone
  frame(dt) {
    super.frame && super.frame(dt); this.ck += dt; if (this.ckT !== undefined) { this.ckT += dt; const d = this.ckT - this.ck; this.ck += Math.abs(d) > 0.7 ? d : clamp(d, -dt * 0.4, dt * 0.4); }
    const g = this.g, p = g.player.pos, [, py] = this.loc(p); this.turner.tick(dt); this.froth.tick(dt); this.belt.tick(dt); this.doors(dt); this.wheelTick(dt); this.grains.tick(dt); this.steam(dt, py); this.folkTick(dt);
    const w = [sst(LN - 200, FOOT + 300, py) * (1 - sst(NW - 300, NW + 700, py)), sst(NW - 300, NW + 700, py) * (1 - (this.wh.out ? 0.85 : 0)), sst(NW - 300, NW + 700, py) * (this.wh.out ? 0.85 : 0)]; for (let i = 0; i < 3; i++) this.mix[i] += clamp(w[i] - this.mix[i], -dt * 1.4, dt * 1.4); this.shafts.G.visible = py < -2000; if (this.shafts.G.visible) this.shafts.tick(dt);
  }
  doors(dt) {
    const g = this.g, H = this.hatch, S = this.slide, L = this.load;
    // the shutter is run up, and the malt that was against it goes down the chute
    if (H.t >= 0 && H.t < 12) { H.t += dt; const u = clamp(H.t / 1.5, 0, 1); H.H.position.y = LOFT + (HATCH[1] + 60) * (u < 1 ? u * u * (1.6 - 0.6 * u) : 1) + (H.t < 1.7 ? 5 * Math.sin(H.t * 60) * (1 - u) : 0); if (H.t > 0.45 && !H.did) { H.did = true; H.open(); g.guard.has = false; } if (H.t > 0.25 && H.t < 5.2) { this.gn0 = (this.gn0 || 0) + dt * 46 * (1 - (H.t - 0.25) / 5.6); while (this.gn0 > 1) { this.gn0--; this.grains.add(this.abs(rnd(-1180, 1180), LN - 40, LOFT + rnd(20, 90)), V3(rnd(-60, 60), rnd(0, 120), rnd(420, 900)), rnd(4, 7)); } if (Math.random() < dt * 9) g.fx.dust(this.abs(rnd(-1100, 1100), LN + rnd(0, 700), LOFT - 60), [0.88, 0.74, 0.48], 200); } }
    if (S.t >= 0 && S.t < 9) { S.t += dt; const u = ease(clamp((S.t - 0.15) / 2.3, 0, 1)); S.H.position.x = this.A.c[0] + 2720 * u; if (S.t > 0.85 && !S.did) { S.did = true; S.open(); g.guard.has = false; } if (S.t > 2.4 && !S.end) { S.end = true; this.loud('S_Slam', this.abs(3900, NW - 100, 900), 0.8, 0.8); } }
    if (L.t >= 0) { L.t += dt; const u = clamp(L.t / 0.34, 0, 1), b = L.t > 0.34 ? 0.2 * Math.exp(-(L.t - 0.34) * 3) * Math.abs(Math.sin((L.t - 0.34) * 8)) : 0; for (const q of L.L) q.H.rotation.y = q.s * (2.0 * u - b); for (const q of this.planks) { if (q.t < 0) continue; q.t += dt; q.v.y -= 1500 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt; if (q.m.position.y < 24 && q.v.y < 0) { q.m.position.y = 24; q.v.y *= -0.3; q.v.x *= 0.6; q.v.z *= 0.6; q.w.multiplyScalar(0.4); if (Math.abs(q.v.y) < 90) { q.t = -1; q.m.rotation.set(0, q.m.rotation.y, 0); } } } }
  }
  // ---- the wheel: it runs away with itself, drops off its bearings, and goes home by the front door
  wheelTick(dt) {
    const g = this.g, W = this.wh, P = g.player; if (W.t < 0) { W.a += W.w * dt; W.S.rotation.z = -W.a; if ((W.sn = (W.sn || 0) - dt) <= 0 && P.pos.distanceTo(W.H.position) < 5200) { W.sn = 1.2; this.loud('S_Engine', W.H.position, 0.8, 1); } return; } if (W.st === 'gone') return; W.t += dt; const t = W.t;
    if (W.st === 'on') { W.w += dt * 5.5; W.a += W.w * dt; W.S.rotation.z = -W.a; const j = Math.min(1, t / 1.2); W.T.position.set(rnd(-14, 14) * j, rnd(-10, 10) * j, rnd(-16, 16) * j); if (Math.random() < dt * 26) g.fx.sparks(this.abs(WH[0] + rnd(-80, 80), WH[1] + 200, WH[2]), V3(rnd(-1, 1), 0.6, -0.6).normalize(), [1, 0.75, 0.35], 6);
      if (t > 1.25) { W.st = 'drop'; W.d.enabled = false; W.free(); W.y = WH[2]; W.vy = 0; W.T.position.set(0, 0, 0); this.loud('S_Explosion', W.H.position, 1.1, 0.7); this.loud('S_PressHit', W.H.position, 1.2, 0.7); this.chips(W.H.position, 16, IRON, 700, 34); this.steamAt(W.H.position, 14, 420); } }
    const ground = (y) => (y > END + 1260 ? -140 : 0), R = WHEEL;
    if (W.st === 'drop' || W.st === 'roll') {
      if (W.st === 'drop' && W.y <= R + 2) { W.st = 'roll'; g.shakeAt(W.H.position, 900); g.fx.dust(W.H.position.clone().setY(20), [0.7, 0.66, 0.58], 420); this.loud('S_Slam', W.H.position, 1.3, 0.45); }
      W.v = Math.min(2000, W.v + dt * (W.st === 'drop' ? 500 : 1250)); W.s += W.v * dt; const u = clamp(W.s / HLEN, 0, 1), c = HOME.getPointAt(u), d = HOME.getTangentAt(u), d2 = HOME.getTangentAt(Math.min(1, u + 0.015)), gy = ground(c.z); W.vy -= 1700 * dt; W.y += W.vy * dt; if (W.y < R + gy) { W.y = R + gy; if (W.vy < -240) { g.shakeAt(W.p, 700); this.loud('S_Slam', W.p, 0.9, 0.5); } W.vy = W.vy < -160 ? -W.vy * 0.26 : 0; }
      W.p.set(this.A.c[0] + c.x, gy, this.A.c[1] + c.z); W.H.position.set(W.p.x, W.y, W.p.z); const turn = Math.atan2(d.x * d2.z - d.z * d2.x, d.x * d2.x + d.z * d2.z), lean = clamp(turn * 9, -0.3, 0.3); W.H.rotation.set(0, Math.atan2(-d.z, d.x), 0); W.T.rotation.x += (lean - W.T.rotation.x) * Math.min(1, dt * 5); W.a += W.v * dt / R; W.S.rotation.z = -W.a;
      if ((W.sn = (W.sn || 0) - dt) <= 0) { W.sn = 0.5; this.loud('S_WheelRoll', W.p, 1.2, 0.8 + W.v / 5000); g.shakeAt(W.p, 240); } if (Math.random() < dt * 22) g.fx.dust(V3(W.p.x - d.x * 700, gy + 20, W.p.z - d.z * 700), [0.72, 0.66, 0.56], 190); if (Math.random() < dt * 9) g.fx.sparks(V3(W.p.x, gy + 30, W.p.z), V3(-d.x, 0.7, -d.z), [1, 0.78, 0.4], 5);
      if (!P.dead && this.t > (W.me || 0) && u < 0.95) { const dx = P.pos.x - W.p.x, dz = P.pos.z - W.p.z, al = dx * d.x + dz * d.z, si = -dx * d.z + dz * d.x; if (Math.abs(si) < 200 && Math.abs(al) < R * 0.8 && P.pos.y - 90 < gy + 900) { W.me = this.t + 1.2; if (this.bite(W.p, R, this.dmg(1.5), 'The engine’s wheel', 0)) P.applyKnockback(V3(-d.z * 900 * (Math.sign(si) || 1), 520, d.x * 900 * (Math.sign(si) || 1))); } }
      if (u > DOORS && !W.out) { W.out = true; this.burstDoors(); } if (u >= 0.995) { W.st = 'fall'; W.ft = 0; }
    } else if (W.st === 'fall') { W.ft += dt; const f = W.ft, a = Math.min(Math.PI / 2 - 0.08, 0.02 * Math.exp(f * 2.5)); W.T.rotation.x = -a; W.H.position.y = -140 + WHEEL * Math.cos(a) + 120 * Math.sin(a); if (a > 1.48 && !W.end) { W.end = true; this.loud('S_Explosion', this.abs(0, END, 200), 0.7, 0.4); g.shakeAt(P.pos, 260); for (let i = 0; i < 8; i++) g.fx.dust(W.H.position.clone().add(V3(rnd(-1200, 1200), 0, rnd(-1200, 1200))), [0.4, 0.38, 0.42], 600); W.st = 'gone'; } }
  }
  burstDoors() {
    const g = this.g, L = this.load, at = this.abs(0, END + 40, 900); if (L.t >= 0) return; L.t = 0; L.open(); this.loud('S_Explosion', at, 1.4, 0.6); this.loud('S_HitWood', at, 1.6, 0.5); g.shakeAt(at, 1400); this.chips(at, 26, WOOD, 1100, 46); for (let i = -2; i <= 2; i++) g.fx.dust(this.abs(i * 700, END + 60, 200), [0.6, 0.5, 0.4], 420);
    this.planks.forEach((q, i) => { q.t = 0; q.m.visible = true; q.m.position.copy(this.abs(-900 + i * 360, END, 500 + 260 * (i % 3))); q.v.set(rnd(-420, 420), rnd(420, 900), rnd(-760, 520)); }); g.audio.play('S_Win', 0.6, 0.9);
    // and those who live here come out on top of the racks
    for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; this.folkQ.push([this.abs(s * (2000 + 760 * Math.floor(i / 2)) + rnd(-80, 80), 3500, 3225), 0, i]); } this.fqT = 0.9;
  }
  folkTick(dt) {
    const g = this.g; if (this.folkQ.length && (this.fqT -= dt) <= 0) { this.fqT = 0.18; const [p, yaw, i] = this.folkQ.shift(), { c, H } = this.made[i] || (() => { const c = gnome(i + 3, true), H = new THREE.Group(); H.add(c); this.root.add(H); return { c, H }; })(); H.visible = true; H.position.copy(p); H.rotation.y = yaw; this.folk.push({ c, H, t: i * 1.7, up: 0 }); g.fx.dust(p, [0.8, 0.7, 0.5], 60); }
    if (!this.folk.length || g.player.pos.distanceTo(this.abs(0, 5000, 0)) > 8000) return; for (const F of this.folk) { F.t += dt; F.up = Math.min(1, F.up + dt * 3); F.H.scale.setScalar(ease(F.up)); animateCharacter(F.c, F.t, 0, { preview: true, rest: true }); const r = F.c.userData.rig, k = sst(0.1, 0.5, Math.sin(F.t * 0.9)), j = k * Math.max(0, Math.sin(F.t * 7)); F.c.position.y = j * 20; if (r) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.9 + 0.25 * Math.sin(F.t * 9), k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.7 + 0.25 * Math.sin(F.t * 9 + 1), k); } }
  }
  // ---- steam, where there is some
  steamAt(p, n, s, up = 260, out = 120) { for (let i = 0; i < n; i++) this.g.fx.add({ pos: p.clone().add(V3(rnd(-40, 40), rnd(-20, 40), rnd(-40, 40))), vel: V3(rnd(-out, out), up * rnd(0.6, 1.3), rnd(-out, out)), drag: 0.6, life: rnd(1.2, 2.2), size0: s * 0.35, size1: s, rot: Math.random() * 360, c0: [0.95, 0.92, 0.88, 0.42], c1: [0.95, 0.92, 0.9, 0], tex: 'FX_Smoke' }); }
  steam(dt, py) {
    if ((this.stT -= dt) > 0) return; this.stT = 0.16; if (py > -6200 && py < 4200) { const [kx, ky] = VATS.ket, [px, pz] = VATS.pot; this.steamAt(this.abs(kx - 1000, ky - 445, 1110), 1, 300, 240, 60); if (Math.random() < 0.5) this.steamAt(this.abs(px - 940, pz + 380, 1350), 1, 240, 200, 50); if (Math.random() < 0.6) this.steamAt(this.abs(rnd(-90, 90), -1080, 2060), 1, 380, 220, 90); }
    if (py > 2600 && !this.won && Math.random() < 0.5) this.steamAt(this.abs(WH[0] - 1840 + (Math.random() < 0.5 ? 360 : -360), WH[1] + 680, 1600), 1, 320, 360, 70);
  }

  // ================================================================ co-op: the clock, and how far things have got
  dbg() { let n = 0; for (const E of this.g.enemies) if (E.bub && !E.dead) n++; const W = this.wh; return `ck ${this.ck.toFixed(1)} turner ${Math.round(this.turner.y)} drains ${this.froth.D.map((D) => (D.t < 0 ? '-' : D.t.toFixed(1))).join(' ')} bubbles ${n} bottles ${this.belt.P.map((q) => q.T.st).join('')} at ${Math.round(this.belt.P[0].x)} press ${this.belt.W[0].p.toFixed(1)} wheel ${W.st} ${W.t.toFixed(1)} ${Math.round(W.p.x - this.A.c[0])},${Math.round(W.p.z - this.A.c[1])} doors ${this.hatch.t >= 0 ? 1 : 0}${this.slide.t >= 0 ? 1 : 0}${this.load.t >= 0 ? 1 : 0}`; }
  extra() { const W = this.wh; return [Math.round((this.fr || 0) * 1000), this.k, Math.round(this.ck * 100), W.t < 0 ? -1 : Math.round(W.t * 10)]; }
  extraSync(a) {
    if (!Array.isArray(a)) return; this.fr = (+a[0] || 0) / 1000; const c = (+a[2] || 0) / 100; if (c > 0) this.ckT = c + 0.05; if (this.t > 3) return;
    // somebody who has come in late
    if ((a[1] | 0) > 0 && this.hatch.t < 0) { this.hatch.t = 13; this.hatch.did = true; this.hatch.open(); this.hatch.H.position.y = LOFT + HATCH[1] + 60; this.k = Math.max(this.k, 1); } if ((a[1] | 0) > 1 && this.slide.t < 0) { this.slide.t = 10; this.slide.did = this.slide.end = true; this.slide.open(); this.slide.H.position.x = this.A.c[0] + 2720; this.k = 2; } if ((a[3] | 0) >= 0 && this.wh.t < 0) { this.won = true; this.belt.halt(); this.wh.st = 'gone'; this.wh.t = 20; this.wh.out = true; this.wh.d.enabled = false; this.wh.free(); this.wh.H.visible = false; this.load.t = 5; this.load.open(); }
  }
}
addRules({ brew: { rule: Barleymow, name: 'Barleymow', line: 'The Blight is in the beer and the machines are still running. Kill all enemies, shoot the knot, then go down to the next floor.', goal: null, piece: ['Final wave', 'They come in from the bottling line.', '%'] } });
void BELTA; void BELTB; void BX;
