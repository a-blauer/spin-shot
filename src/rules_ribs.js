// (NOTES 511) The Ribs: what happens inside her. One of her eggs is still warm. It hatches as the first of the horde go down, and the little dragon keeps with you and burns what you
// look at (hatchling.js). Old mould lies over the floor and catches light; it grows back with every fifth beat of her heart. Half the horde runs down her ribs, head first. A gland with
// the last of her fire hangs before each of three walls: shoot the knot on it, he drinks, grows, and burns the wall down. In the end he takes you all up on his back.
import * as THREE from 'three';
import { addRules } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Hide, Mould, MouldWall, Gland, Heart, Runners, PERIOD } from './ribsworks.js';
import { Whelp, LANDS } from './hatchling.js';
import { V, R } from './mapkit.js';
import { NR, RY, START, END, DOOR, GATE, GLAND, TOWER, partOf, land, fluff, half, top, lerp, sst } from './ribshape.js';
import { BROKE } from './ch5_ribs.js';

const AT = [0.28, 0.62, 0.94], WARM = 0.026, UP = V3(0, 1, 0), C3 = (h) => new THREE.Color().setHex(h, THREE.NoColorSpace), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), PART = [[0, 2], [4, 7], [9, 11]];   // (not the pairs that hold a wall: from those they came down behind it)
// near her heart it is darker and redder
const DEEP = { sky: C3(0x8a4a3c), fog: C3(0xa8553c), lit: V4(1.10, 0.80, 0.62, 1.04), shadow: V4(0.46, 0.32, 0.38, 0.88) };

export class Ribs extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.go1 = 0; this.stir = 0; this.dt0 = 0; this.deep = 0; this.beatN = -1; this.igT = 0; this.hotT = 0; this.sing = { breath: 0, mould: 0, ride: 0 }; const env = (this.env = g.env);
    if (env) env.mood = (M) => { const q = this.deep; if (q <= 0) return; M.sky.lerp(DEEP.sky, q); M.fog.lerp(DEEP.fog, q); M.lit.lerp(DEEP.lit, q); M.shadow.lerp(DEEP.shadow, q); }; this.off.push(() => { if (env) env.mood = null; });
    { const M = g.map, c = this.A.c; M.ceil = (x, z) => { const y = z - c[1], a = Math.abs(x - c[0]); return y < START || y > DOOR ? null : top(clamp(y, START, END)) * Math.sqrt(Math.max(0.05, 1 - (a / (half(clamp(y, START, END)) * 1.12)) ** 2)) - 420; }; this.off.push(() => { delete M.ceil; }); }
    this.hide = new Hide(this); this.mould = new Mould(this); this.walls = [0, 1, 2].map((i) => new MouldWall(this, i)); this.gl = [0, 1, 2].map((i) => new Gland(this, i)); this.heart = new Heart(this); this.runs = new Runners(this); this.whelp = new Whelp(this);
    this.off.push(() => this.hide.off(), () => this.runs.off(), () => this.whelp.off());
    { const a = (-0.62 - Math.PI / 2), q = new THREE.Vector3(Math.cos(a) * 504, Math.sin(a) * 504, 1100), [x, y] = TOWER, m = R(6, 24, -7).quat3(); const v = V(q.x, q.y, q.z).to3().applyQuaternion(m); this.stove = this.abs(x, y, this.gh(x, y) - 60).add(v); }
    // ---- the steps
    for (const i of [0, 1, 2]) { const [x, y] = GLAND[i]; this.bud({ at: AT[i], last: i === 2, on: this.gl[i].g, p: V3(0, -30, -236), n: V3(0, -0.10, -1), s: 2.0, stand: this.w(x, y - 1300, 90), where: 'on the fire gland', then: 'Then shoot the knot on the fire gland.', ready: () => this.whelp.mode === 'walk', done: () => this.cue('drink', [i, ...this.whelp.here()]) }); } this.after = 'The way to her heart is open.';
  }
  clock() { return this.t + this.dt0; }

  // ---- where people are: before the first wall, between them, behind the second
  place(p) { return Math.min(2, partOf(this.loc(p)[1])); }
  crossed() { return this.players().some((p) => this.place(p) >= Math.min(2, this.k)); }
  afar() { return !this.crossed(); }
  spawnD() { return 2200; }
  endReady() { return this.k === 2 && this.whelp.mode === 'walk' && this.players().some((p) => this.place(p) === 2); }
  bot() { const k = Math.min(2, this.k), p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.w([0, 300][w], GATE[w] + 900, 90); return this.w(...[[0, -6500], [500, 900], [0, 6900]][k], 90); }
  holdOpen() { return this.won && this.whelp.mode !== 'rest' && this.t - (this.wonT || 0) < 22 ? 'The portal home opens when the last wall is down.' : ''; }
  opened(i) { return !this.walls[i].open; }
  behind() { return this.k > 0 && this.k < 3 && !this.cx && this.whelp.mode !== 'ride' && this.opened(this.k - 1) && this.place(this.g.player.pos) < this.k; }
  mark() { if (this.behind()) { const w = this.place(this.g.player.pos); return { pos: this.w(0, GATE[w], 420), at: this.w(0, GATE[w] + 900, 90), text: 'Go through' }; } return this.budMark(); }
  panel() {
    const W = this.whelp; if (W.mode === 'drink' && W.i < 2) return { title: 'GOAL', text: 'He drinks, and then he burns the wall down', prog: '', frac: 0, how: '' };
    if (this.behind()) return { title: 'GOAL', text: 'Go on through the burnt wall', prog: '', frac: 0, how: '' };
    const P = this.budPanel(); if (P && P.text === 'Clear the horde' && this.t - this.go1 < 40 && !this.cx) P.how = W.mode === 'egg' ? 'One of her eggs is still warm.' : ['He burns what you look at. The blue mould catches fire and burns whatever stands in it.', 'The mould grows back every few beats of her heart. Burn it again.', 'He flies now. He still burns what you look at.'][Math.min(2, this.k)]; return P;
  }

  // ================================================================ the horde: half of it comes down her ribs
  ribFor(lo, hi, y0, reach) { const L = []; for (let i = lo; i <= hi; i++) for (const e of [-1, 1]) if (!(i === BROKE[0] && e === BROKE[1]) && Math.abs(RY(i) - 500 - y0) < reach) L.push([i, e]); return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
  spawnAt(fly) { if (fly || this.won || Math.random() > 0.5 || this.runs.held() > 22) return null; const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], k = Math.min(2, this.k), q = this.ribFor(...PART[k], this.loc(p)[1], 2900); if (!q) return null; this.pend = q; return this.w(q[1] * (half(RY(q[0])) - 700), clamp(RY(q[0]), START + 400, END - 300)); }
  born(E) { const q = this.pend; this.pend = null; if (q) this.climb(E, q); }
  climb(E, q, slow) { if (E.ai === 'Flyer' || E.anchored || E.isBoss || E.burrowed || E.ai === 'Totem' || E.radius > 110) return; this.runs.take(E, q[0], q[1], slow); }
  // the ride: they stand about on the floor where he will come by, and hang on the ribs beside it
  cxTick(t) {
    if (this.won) return; const W = this.whelp; if (W.mode === 'ride') { if (t < W.path.T - 6 && this.every('in', 1.15)) { const p = W.path.C.getPointAt(W.pathU(Math.min(W.path.T, W.t + 2.7))), x0 = p.x, y0 = p.z; this.burst(this.size(8), this.w(clamp(x0, -2600, 2600), y0), { rate: 26, emerge: 0.5, where: () => { if (Math.random() < 0.4 && this.runs.held() < 30) { const q = this.ribFor(0, NR - 2, y0, 1500); if (q && q[1] * x0 > 0) { this.pend = q; return this.w(q[1] * (half(RY(q[0])) - 700), clamp(RY(q[0]), START + 400, END - 300)); } } this.pend = null; let b = null; for (let i = 0; i < 10; i++) { const x = clamp(x0 * 0.95 + rnd(-900, 900) * (i < 6 ? 1 : 1.8), -3300, 3300), y = clamp(y0 + rnd(-1100, 1100), -9800, 8200), w = this.w(x, y); if (!land(x, y) || !this.D.openAt(w.x, w.z)) continue; if (!b) b = w; if (fluff(x, y) > 0.5) return w; } return b || this.g.pickSpawn(false); }, each: (E) => { const q = this.pend; this.pend = null; if (q) this.climb(E, q, true); } }); } return; }
    if (this.every('on', 2.6)) this.burst(this.size(9), this.players()[0] || this.w(...LANDS), { rate: 14, emerge: 0.5, where: () => { const p = this.players()[0], q = p && Math.random() < 0.5 && this.runs.held() < 24 ? this.ribFor(...PART[2], this.loc(p)[1], 3400) : null; this.pend = q; return q ? this.w(q[1] * (half(RY(q[0])) - 700), clamp(RY(q[0]), START + 400, END - 300)) : this.g.pickSpawn(false); }, each: (E) => { const q = this.pend; this.pend = null; if (q) this.climb(E, q); E.frenzyT = 5; } });
  }
  cxArg() { const Ps = this.players(), p = Ps.find((q) => this.place(q) === 2) || Ps[0], [x, y] = p ? this.loc(p) : LANDS; return [...this.whelp.here(), Math.round(clamp(x, -2300, 2300)), Math.round(clamp(y, 3900, 7300))]; }
  cxStart(a) { if (Array.isArray(a)) this.whelp.ride(a, true); }
  cxStop() { if (this.whelp.mode === 'ride') { this.whelp.letAll(); this.whelp.set('walk'); } }

  // ================================================================ fire
  // a share of an ordinary creature's health, burnt off it
  singe(E, k, dir, by, how) { if (E.dead || E.remote || E.isBoss && E.dying) return; this.smash(E, k, dir, by); if (E.dead) this.sing[how] = (this.sing[how] || 0) + 1; else if (!(E.burnT > 0.6)) E.applyBurn(E.maxHealth * 0.05, 1.6); }
  lightAt(x, y, r) { if (this.mould.light(x, y, r) && this.host && this.g.net.active) this.cue('lit', [Math.round(x), Math.round(y), Math.round(r)]); }
  blast(at, r) { super.blast(at, r); const [x, y] = this.loc(at); if (at.y - this.gh(x, y) < r + 60 && this.mould.near(x, y, r * 0.7)) { if (this.host) this.lightAt(x, y, r * 0.7); else this.ask(['lit', Math.round(x), Math.round(y), Math.round(r * 0.7)]); } }
  burnRun(dt) {
    if ((this.hotT -= dt) > 0) return; this.hotT = 0.15; for (const E of this.g.enemies) { if (E.dead || E.remote || E.burrowed || E.rn || !(E.emerge <= 0.3 || !E.emerge)) continue; const [x, y] = this.loc(E.pos); if (E.pos.y - E.half - this.gh(x, y) > 120) continue; if (this.mould.hot(x, y) > 0.14) this.singe(E, 0.26, UP, null, 'mould'); else if (E.burnT > 0.2 && this.igT < this.t && this.mould.thick(x, y) > 0.45) { this.igT = this.t + 0.6; this.lightAt(x, y, 70); } }
  }

  // ================================================================ what everyone is told
  extra() { return [this.won ? 3 : this.k, Math.round(this.clock() * 10) / 10, Math.round(this.stir * 100), this.whelp.state()]; }
  extraSync(a) { if (!Array.isArray(a)) return; const d = (+a[1] || 0) - this.clock(); if (Math.abs(d) > 0.35) this.dt0 += Math.abs(d) > 3 ? d : d * 0.3; this.stir = clamp((+a[2] || 0) / 100, 0, 1); if (this.synced) return; this.synced = true; const k = a[0] | 0; for (let i = 0; i < Math.min(k, 3); i++) { this.gl[i].burst(false); this.walls[i].burn(0, 500, false); this.k = Math.max(this.k, i + 1); } this.whelp.restore(a[3]); if (k > 2) { this.won = true; this.whelp.home([0, 9000, 300], false); } }
  asked(a) { if (!Array.isArray(a)) return; if (a[0] === 'on' || a[0] === 'off') this.cue(a[0], a[1]); else if (a[0] === 'lit') this.lightAt(+a[1] || 0, +a[2] || 0, clamp(+a[3] || 60, 20, 700)); }
  cued(kind, a) {
    if (kind === 'lit') { if (!this.host) this.mould.light(+a[0] || 0, +a[1] || 0, +a[2] || 60); return; }
    if (kind === 'drink') { const i = a[0] | 0; this.gl[i].burst(true); this.whelp.drink(i, a.slice(1), true); if (i === 2) { this.won = true; this.wonT = this.t; if (this.host) this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); } return; }
    if (this.whelp.cued(kind, a)) return; super.cued(kind, a);
  }
  // the wall has caught: the way on opens as it goes
  wallLit(i) { this.k = Math.max(this.k, i + 1); this.go1 = this.t; const at = this.w(0, GATE[i], 600); this.loud('S_WallBurn', at, 1.9, 1); this.g.shakeAt(at, 1800); if (this.host && i < 2) this.reached(''); this.whelp.tk = -1; }
  homeward() { this.whelp.home(this.whelp.here(), true); }

  run(dt) { this.count(); this.budRun(); if (this.whelp.mode === 'egg') { this.stir = clamp((this.fr || 0) / WARM, 0, 1); if (this.fr >= WARM) this.cue('hatch'); } this.runs.run(dt); this.whelp.hostTick(dt); this.burnRun(dt); }
  frame(dt) {
    const g = this.g, T = this.clock(), c = g.camera.position, y = c.z - this.A.c[1]; this.deep += (0.75 * sst(4500, 10800, y) - this.deep) * Math.min(1, dt * 1.5);
    this.hide.frame(T); this.mould.run(dt); this.mould.frame(dt, T); for (const w of this.walls) w.frame(dt, T); for (const q of this.gl) q.frame(dt, T); const n = this.heart.frame(dt, T, !this.walls[2].open); if (n > 0 && n % 5 === 0) { this.mould.regrow(); this.loud('S_HeartFar', this.w(0, clamp(y, -8000, 9000), 900), 1.4, 0.7); if (this.mould.act.size > 60) this.loud('S_MouldGrow', this.w(0, clamp(y + 700, -8000, 9000), 100), 1.1, 1); }
    this.runs.frame(dt); this.whelp.frame(dt);
    // somebody is at home in the tower
    if ((this.smT = (this.smT || 0) - dt) <= 0) { this.smT = 0.34; const p = this.stove; if (p.distanceTo(c) < 6500) g.fx.add({ pos: p.clone(), vel: V3(rnd(20, 60), rnd(90, 140), rnd(-20, 20)), drag: 0.15, life: rnd(2.6, 3.8), size0: 34, size1: rnd(130, 190), rot: rnd(0, 360), rotVel: rnd(-20, 20), c0: [0.86, 0.84, 0.82, 0.5], c1: [0.86, 0.86, 0.88, 0], fadeIn: 0.3, fadeOut: 2, tex: 'FX_Puff' }); }
  }
}
void lerp; void PERIOD;
addRules({ garden: { rule: Ribs, name: 'The Ribs', line: 'Clear the horde, then shoot the knot.', goal: null, piece: ['Up on his back', 'Shoot from up there. Jump and he lets go of you.'] } });
