// (NOTES 506) The bottom of the garden: what happens in it. The horde comes through grass as high as houses, and what is shot mows it (sward.js). Then the glasshouse, with
// a roof to shoot out over them (glasshouse.js); then the heap they come out of, and a burning glass to set it alight with (plotworks.js). A robin goes on ahead. And with the
// horde the mist goes: at the end the sun is out, and there is a house behind the hedge.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Shafts } from './shafts.js';
import { Sward } from './sward.js';
import { Panes, Toms } from './glasshouse.js';
import { BurningGlass, Heap, Robin, HOLES } from './plotworks.js';
import * as Y from './props_plot.js';
import { HX, MOUTH, HEDGE, HEAP, STEP, LENS, tall, land } from './ch5_garden.js';

const { GH, WG } = Y, AT = [0.34, 0.67, 0.94], C3 = (h) => new THREE.Color().setHex(h, THREE.NoColorSpace), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
// what the morning turns into
const SUN = { sky: C3(0x74bdea), fog: C3(0xd2e4d4), lit: V4(1.20, 1.10, 0.88, 1.05), shadow: V4(0.42, 0.52, 0.62, 0.87), start: 4600, dens: 0.00005, max: 0.66 };
// where the robin sits: on a bar by the culvert, on the fork, over the door, in the glasshouse, over the other door, on the burning glass, on the gate; and off over the lawn
const SEAT = [[-560, -8080, 78, -18], [1480 + 60, -6150, 1606, -24], [120, GH.y0 - 74, GH.DH + 102, 12], [-1120, 560, 432, 38], [-140, GH.y1 - 74, GH.DH + 102, -10], [LENS[0] + 398, LENS[1], 750, 20], [-860, HEDGE, 1910, -22], [2600, 12500, 1500, 180]];

export class Plot extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.day = 0; this.shine = 1; const env = (this.env = g.env); if (env) env.mood = (M) => { const q = this.day, s = 1 - 0.14 * (1 - this.shine) * (this.k === 2 ? 1 : 0); M.sky.lerp(SUN.sky, q); M.fog.lerp(SUN.fog, q); M.lit.lerp(SUN.lit, q); M.lit.x *= s; M.lit.y *= s; M.lit.z *= s; M.shadow.lerp(SUN.shadow, q); M.fogStart += (SUN.start - M.fogStart) * q; M.fogDensity += (SUN.dens - M.fogDensity) * Math.min(1, q * 1.5); M.fogMax += (SUN.max - M.fogMax) * q; }; this.off.push(() => { if (env) env.mood = null; });
    // ---- the long grass: the meadow, and the sides of the yard
    this.sward = new Sward(this, tall, [-HX, MOUTH, HX, HEDGE]); this.off.push(() => this.sward.dispose());
    this.panes = new Panes(this); this.off.push(() => this.panes.dispose()); this.toms = new Toms(this); this.glass = new BurningGlass(this); this.off.push(() => this.glass.dispose()); this.heap = new Heap(this); this.robin = new Robin(this, SEAT[0]); this.seat = 0;
    // ---- the day, through the holes in the roof
    { const L = this.panes.L.filter((p) => p.kind === 'roof' && p.st).filter((p, i) => i % 2 === 0).slice(0, 7); this.shafts = new Shafts(this.root, L.map((p) => ({ p: this.w(p.x * 0.72, p.y + 300, -40), r: 360, h: 3300, tilt: [p.x * 0.28 - 700, -900], a: 0.16, k: 0, on: 0 })), [1, 0.95, 0.78]); this.off.push(() => { for (const s of this.shafts.L) s.m.material.dispose(); }); }
    // ---- the doors of the glasshouse, two leaves each, and the gate
    const leaf = (x, y, e, f) => { const G = this.group(x, y, 0), m = this.piece(Y.ghLeaf(), G, 0, 0, 12); void m; if (e > 0) G.scale.x = -1; G.userData.f = f; return { G, e, f }; }; this.doors = [[GH.y0, 1], [GH.y1, 1]].map(([y, f], i) => ({ t: -1, y, L: [-1, 1].map((e) => leaf(e * GH.DW, y, e, f)), open: this.wall(0, y, 2 * GH.DW + 60, 130, 1700, 0, 3), i })); for (const D of this.doors) this.swing(D, 0);
    this.gate = { t: -1, G: this.group(-WG.w + 10, HEDGE, 20), open: this.wall(0, HEDGE - 60, 1600, 160, 1300, 0, 3) }; this.piece(Y.gateLeaf(), this.gate.G);
    // ---- dandelion clocks: they go off when they are touched
    this.clocks = [[-1250, -6550, 0], [1150, -7100, 1], [-2600, -5000, 2], [2350, -5650, 3], [-3250, -6500, 0], [-900, -4200, 1], [1600, -3950, 2], [-1650, 3950, 0], [2650, 3950, 3], [-3000, 7500, 1]].map(([x, y, k], i) => { const G = this.group(x, y, 0, i * 50); this.piece(Y.dandelion(k), G); const a = i * 50 / 57.2958, H = Y.STALKS(k).map(([u, v, h], j) => { const o = new THREE.Group(); o.position.set(u, h, v); G.add(o); const isC = (i + j) % 3 !== 2, m = this.piece(isC ? Y.clock() : Y.flower(), o); return { o, m, isC, gone: 0, x: x + u * Math.cos(a) - v * Math.sin(a), y: y + u * Math.sin(a) + v * Math.cos(a), z: h }; }); return { G, H, x, y }; }); this.seeds = [];
    // ---- the steps
    this.bud({ at: AT[0], on: this.doors[0].L[0].G, p: V3(GH.DW - 8, 760, -62), n: V3(0, 0.05, -1), s: 1.8, stand: this.w(0, GH.y0 - 1700, 90), where: 'on the glasshouse door', then: 'Then shoot the knot on the glasshouse door.', done: () => this.cue('door', 0) });
    this.bud({ at: AT[1], on: this.doors[1].L[0].G, p: V3(GH.DW - 8, 760, -62), n: V3(0, 0.05, -1), s: 1.8, stand: this.w(0, GH.y1 - 1700, 90), where: 'on the far door', then: 'Then shoot the knot on the far door.', done: () => this.cue('door', 1) });
    this.bud({ at: AT[2], last: true, on: this.heap.G, p: V3(40, 1010, -330), n: V3(0, 0.62, -0.78).normalize(), s: 2.1, stand: this.w(-500, HEAP.y0 - 1500, 90), where: 'on the compost heap', then: 'Then shoot the knot on the compost heap, or burn it.', done: () => this.cue('end') }); this.after = 'The gate is open.';
    this.go1 = 0;
  }
  told_(L) { if (this.host) this.cue('mow', L); else this.ask(['mow', L]); }
  // ---- where people are: 0 the grass, 1 the glasshouse, 2 the yard behind it
  place(p) { const y = this.loc(p)[1]; return y > GH.y1 - 40 ? 2 : y > GH.y0 + 40 ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  spawnD() { return this.k === 1 ? 1900 : 2300; }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.w(0, w ? GH.y1 + 700 : GH.y0 + 900, 90); return this.w(...[[-250, -5600], [0, 0], [500, 4500]][k], 90); }
  holdOpen() { return this.won && this.gate.t < 1.2 ? 'The portal home opens when the gate does.' : ''; }
  behind() { return this.place(this.g.player.pos) < this.k; }
  mark() { if (this.behind()) { const w = this.place(this.g.player.pos), y = w ? GH.y1 : GH.y0; return { pos: this.w(0, y, 1000), at: this.w(0, y + 900, 90), text: w ? 'Out into the yard' : 'Into the glasshouse' }; } return this.budMark(); }
  panel() { if (this.behind()) { const w = this.place(this.g.player.pos); return { title: 'GOAL', text: w ? 'Go out into the yard' : 'Go into the glasshouse', prog: '', frac: 0, how: 'The door is open.' }; } const Q = this.budPanel(); if (Q && Q.text === 'Clear the horde' && this.t - this.go1 < 34) Q.how = ['They come through the long grass. Your shots cut it down.', 'Shoot the glass out of the roof: it falls on them.', 'Stand on the step behind the burning glass and look at them. It burns while the sun is out.'][this.k]; return Q; }

  // ================================================================ the horde. In the glasshouse a good many climb in by the sides; behind it they come out of the heap
  spawnAt(fly) {
    if (fly) return null; const Ps = this.players(), open = (x, y) => { const p = this.w(x, y), [i, j] = this.g.cellOf(p.x, p.z); return this.g.navFree(i, j); }, far = (x, y, d) => Ps.every((p) => { const [a, b] = this.loc(p); return Math.hypot(a - x, b - y) > d; });
    if (this.k === 0 && Math.random() < 0.8) { const p = Ps[Math.floor(Math.random() * Ps.length)]; if (p) { const [a, b] = this.loc(p); for (let i = 0; i < 14; i++) { const q = rnd(0, 6.283), d = rnd(1500, 2700), x = a + Math.cos(q) * d, y = Math.max(-8000, b) + Math.sin(q) * d; if (tall(x, y) && land(x, y) && y < GH.y0 - 260 && open(x, y) && far(x, y, 1250)) return this.w(x, y); } } }
    if (this.k === 1 && Math.random() < 0.55) for (let i = 0; i < 8; i++) { const e = Math.random() < 0.5 ? -1 : 1, y = rnd(GH.y0 + 400, GH.y1 - 400), x = e * (GH.W - 1010); if (open(x, y) && far(x, y, 1500)) { this.pend = { side: e }; return this.w(x, y); } }
    if (this.k === 2 && !this.won && Math.random() < 0.5) { const L = HOLES.filter((q) => far(q.x, q.y - 300, 1100)); if (L.length) { const q = L[Math.floor(Math.random() * L.length)], a = q.a / 57.2958; this.pend = { hole: [Math.sin(a), -Math.cos(a)] }; return this.w(q.x + Math.sin(a) * 260 + rnd(-90, 90), q.y - Math.cos(a) * 260); } } return null;
  }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.ai === 'Flyer' || E.anchored || E.isBoss || E.radius > 130) return; E.emerge = 0;
    if (b.side) { E.pos.x += b.side * 300; E.pos.y = this.w(0, 0).y + GH.B + 320 + E.half; E.launch(V3(-b.side * rnd(620, 900), rnd(120, 260), rnd(-140, 140))); this.cue('in', [Math.round(E.pos.x - this.A.c[0]), Math.round(E.pos.z - this.A.c[1])]); return; }
    E.pos.y += 120; E.launch(V3(b.hole[0] * rnd(420, 760) + rnd(-120, 120), rnd(200, 460), b.hole[1] * rnd(420, 760)));
  }
  cxTick() { if (this.every('in', 2.6)) this.burst(this.size(9), this.players()[0] || this.w(0, 4500), { rate: 14, emerge: 0.5, where: () => this.g.pickSpawn(false), each: (E) => { E.frenzyT = 5; } }); }

  // ================================================================ what is shot
  shot(from, dir, max, dmg = 0) {
    const y = from.z - this.A.c[1]; this.sward.shot(from, dir, max); for (const C of this.clocks) for (const q of C.H) if (!q.gone && q.isC) { const t = this.g.rayCyl(from, dir, max + 40, this.A.c[0] + q.x, this.A.c[1] + q.y, 120, this.w(C.x, C.y).y + q.z - 115, this.w(C.x, C.y).y + q.z + 115); if (t !== null) this.puff(q, C, dir); }
    if (y > GH.y0 - 5200 && y < GH.y1 + 5200) { const h = this.panes.shot(from, dir, max); if (h) { const [p, a, b] = h; if (this.host) this.set(p.T, 1, [Math.round(a * 100) / 100, Math.round(b * 100) / 100]); else this.ask(['pane', p.i, Math.round(a * 100) / 100, Math.round(b * 100) / 100]); } } return super.shot(from, dir, max, dmg);
  }
  blast(at, r) { this.sward.blast(at, r); for (const C of this.clocks) for (const q of C.H) if (!q.gone && q.isC && Math.hypot(this.A.c[0] + q.x - at.x, this.A.c[1] + q.y - at.z) < r + 200) this.puff(q, C, V3(q.x - (at.x - this.A.c[0]), 0, q.y - (at.z - this.A.c[1])).normalize()); super.blast(at, r); }
  struck(T, dir, at, dmg) { if (T.tom !== undefined) this.g.fx.sparks(at, dir.clone().negate(), [0.9, 0.3, 0.2], 5); else super.struck(T, dir, at, dmg); }
  broke(T, dir) { if (T.tom !== undefined) this.set(T, 1); else super.broke(T, dir); }
  changed(T, old, arg, live) { if (T.pane !== undefined) this.panes.drop(this.panes.L[T.pane], arg, live); else if (T.tom !== undefined) { if (T.st) this.toms.drop(this.toms.L[T.tom], live); } else super.changed(T, old, arg, live); }
  asked(a) { if (!Array.isArray(a)) return; if (a[0] === 'mow') { if (Array.isArray(a[1])) this.cue('mow', a[1].slice(0, 40)); } else if (a[0] === 'lens') this.cue('lens', [a[1], a[2], a[3]]); else if (a[0] === 'pane') { const p = this.panes.L[a[1] | 0]; if (p && p.T && !p.st) this.set(p.T, 1, [a[2], a[3]]); } }
  // the seeds of a clock, away on the air
  puff(q, C, dir) { q.gone = 1; q.m.visible = false; const g = this.g, at = this.w(C.x, C.y, 0); at.x = this.A.c[0] + q.x; at.z = this.A.c[1] + q.y; at.y += q.z; this.loud('S_Seeds', at, 0.7, rnd(0.9, 1.1)); for (let i = 0; i < 16; i++) { if (this.seeds.length > 70) break; const m = this.piece(Y.seed(), this.root), a = rnd(0, 6.283); m.position.copy(at).add(V3(Math.cos(a) * 90, rnd(-70, 90), Math.sin(a) * 90)); this.seeds.push({ m, v: V3(dir.x * rnd(120, 460) + Math.cos(a) * 160, rnd(80, 300), dir.z * rnd(120, 460) + Math.sin(a) * 160), t: rnd(-2, 0), p: rnd(0, 9) }); } void g; }

  // ================================================================ what everyone is told
  extra() { return [this.won ? 3 : this.k]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; const k = a[0] | 0; if (k > 0) this.opened(0, false); if (k > 1) this.opened(1, false); if (k > 2) this.finish(false); }
  cued(kind, a) {
    if (kind === 'mow') { this.sward.told(a); return; } if (kind === 'lens') { this.glass.told(a); return; } if (kind === 'sun') { this.glass.sun = a ? 1 : 0; if (a && this.robin && !this.robin.f) this.robin.sing(1); return; }
    if (kind === 'in') { this.panes.burst(+a[0] || 0, +a[1] || 0); return; }
    if (kind === 'door') { this.opened(a | 0, true); if (this.host) this.reached(''); return; }
    if (kind === 'end') { this.finish(true); if (this.host) this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); return; } super.cued(kind, a);
  }
  opened(i, live) { const D = this.doors[i]; if (!D || D.t >= 0) return; D.t = live ? 0 : 99; D.open(); this.k = Math.max(this.k, i + 1); this.go1 = this.t; if (live) this.loud('S_GlassDoor', this.w(0, D.y, 700), 1.4, 1); else this.swing(D, 1); }
  // both leaves of a door go back from whoever comes, flat against the wall
  swing(D, u) { for (const l of D.L) { const a = 3.0 * u; l.G.rotation.y = l.e < 0 ? -a : a; } }
  finish(live) { if (this.won) return; this.won = true; this.wonT = live ? this.t : -99; this.heap.burn(live); if (!live) this.openGate(false); }
  openGate(live) { const Q = this.gate; if (Q.t >= 0) return; Q.t = live ? 0 : 99; Q.open(); if (live) this.loud('S_Wicket', this.w(0, HEDGE, 600), 1.4, 1); }

  run(dt) { this.count(); this.budRun(); this.glass.run(dt); }
  frame(dt) {
    const g = this.g, T = g.time || 0, p = clamp(1 - this.budLeft() / Math.max(1, this.host ? this.n0 || 1 : (this.told && this.told[1]) || 1), 0, 1); this.sward.tick(dt); this.panes.tick(dt); this.toms.tick(dt, T); this.glass.frame(dt, T); this.heap.frame(dt); this.robin.frame(dt, T); this.shine += (this.glass.sun - this.shine) * Math.min(1, dt * 1.4); if (!this.host) this.fr = Math.max(this.fr || 0, 0);
    // the mist goes with the horde
    const want = this.won ? 1 : [0.24, 0.26, 0.12][this.k] * p + [0, 0.34, 0.80][this.k]; this.day += clamp(want - this.day, -dt * 0.09, dt * 0.09); for (const s of this.shafts.L) s.on = clamp((this.day - 0.15) * 2.2, 0, 1) * (this.k === 2 ? this.shine : 1); this.shafts.tick(dt);
    for (const D of this.doors) if (D.t >= 0 && D.t < 90) { D.t += dt; const t = D.t, u = ease(clamp(t / 1.5, 0, 1)); this.swing(D, u + 0.05 * Math.sin(Math.max(0, t - 1.5) * 9) * Math.exp(-Math.max(0, t - 1.5) * 3.2) * (t > 1.5 ? 1 : 0)); if (t > 4) D.t = 99; }
    if (this.won && this.gate.t < 0 && this.t - this.wonT > 5.2) this.openGate(true); { const Q = this.gate; if (Q.t >= 0) { Q.t = Math.min(99, Q.t + dt); Q.G.rotation.y = -1.75 * ease(clamp(Q.t / 1.8, 0, 1)); } }
    // the robin: where the way goes on, he is there already
    const mine = this.place(g.player.pos), y = this.loc(g.player.pos)[1]; let to = this.won ? (this.gate.t > 2.4 ? 7 : 6) : this.k === 2 ? (mine === 2 || y > GH.y1 - 1500 ? 5 : 4) : this.k === 1 ? (mine >= 1 || y > GH.y0 - 900 ? 3 : 2) : y > -8900 ? 1 : 0; if (to > this.seat && !this.robin.f) { this.seat = to; this.robin.fly(SEAT[to], to === 1 ? 0.6 : 0.2); }
    // the seeds
    if (this.seeds.length) this.seeds = this.seeds.filter((s) => { s.t += dt; const k = Math.exp(-dt * 1.4), wx = 90 + 40 * Math.sin(T * 0.7 + s.p); s.v.x = wx + (s.v.x - wx) * k; s.v.z = 40 + (s.v.z - 40) * k; s.v.y = 34 + 30 * Math.sin(T * 1.3 + s.p) + (s.v.y - 34) * k; s.m.position.addScaledVector(s.v, dt); s.m.rotation.set(0.24 * Math.sin(T * 1.7 + s.p), s.p, 0.24 * Math.cos(T * 1.4 + s.p)); const o = clamp((8 - s.t) / 1.2, 0, 1); s.m.scale.setScalar(Math.max(0.01, o)); if (s.t < 8) return true; this.root.remove(s.m); return false; });
    void wv;
  }
}
void STEP;
addRules({ sporefall: { rule: Plot, name: 'The Bottom of the Garden', line: 'They come through the long grass. Clear the horde, then shoot the knot.', goal: null, piece: ['The compost heap', 'They live in it. Set it alight.', '%'] } });
