// (NOTES 492) Glimmer Caves: what happens in it. The daylight is brought down through three caves from crystal to crystal (lightroad.js): each one that
// comes free of the Blight's roots can be shot, and its light goes round and burns the horde. In the second cave crystal comes up out of the floor
// (growth.js), and goes off when it is shot. And the worm that got out of Copperdeep is about: it goes through the first of them, wall to wall, and in
// the geode at the end it turns round and stays (boss_worm.js).
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Shafts } from './shafts.js';
import { R } from './mapkit.js';
import { LightRoad, REACH } from './lightroad.js';
import { Growth } from './growth.js';
import { WormBody } from './wormbody.js';
import { Rootworm, lane, wayIn, RAD } from './boss_worm.js';
import * as X from './props_glim.js';
import { A, B, C, HALL, G1, G2, DR, KEYS, BEAMS, POOLS, HOLE, WAY, land } from './ch4_glim.js';

const sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), AT = [0.36, 0.7], C3 = (h) => new THREE.Color().setHex(h, THREE.NoColorSpace), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), E57 = 57.2958;
// the light of each of the three
const MOOD = [{ sky: C3(0x9fd0e8), fog: C3(0x3a5c74), lit: V4(1.08, 1.08, 1.0, 1.04), shadow: V4(0.44, 0.54, 0.68, 0.88) }, { sky: C3(0x4a3a68), fog: C3(0x54486e), lit: V4(1.1, 1.0, 1.08, 1.04), shadow: V4(0.52, 0.46, 0.68, 0.88) }, { sky: C3(0x1c2050), fog: C3(0x2e3468), lit: V4(1.04, 1.02, 1.12, 1.04), shadow: V4(0.42, 0.44, 0.74, 0.88) }];
const SHADE = [[0.16, 0.26, 0.4, 0.3, 1.26], [0.3, 0.2, 0.42, 0.3, 1.26], [0.18, 0.18, 0.46, 0.3, 1.28]];
// the worm's way through: in at one wall, out at another. [cave, from (degrees), to, after what share of the stage]. (Once, and only in the first cave: in the level before
// this it was under the floor all the time, and this is not to be the same again)
export const PASS = [[0, 176, -31, 0.5]], LAM = 2350, AMP = 800, OFF = 250, PV = 1620, PR = 470;
const on = (H, a, r) => [H.x + Math.cos(a / E57) * r, H.y + Math.sin(a / E57) * r];

export class Glimmer extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.mix = [1, 0, 0]; const env = g.env || (g.sky && g.sky.env);
    if (env) env.mood = (M) => { MOOD.forEach((Q, i) => { const q = this.mix[i]; if (q > 0.004) { M.sky.lerp(Q.sky, q); M.fog.lerp(Q.fog, q); M.lit.lerp(Q.lit, q); M.shadow.lerp(Q.shadow, q); } }); }; this.off.push(() => { if (env) env.mood = null; });
    const grp = (x, y, z) => { const G = new THREE.Group(); G.position.copy(this.abs(x, y, z)); this.root.add(G); return G; };
    this.road = new LightRoad(this); this.off.push(() => this.road.off()); this.grow = new Growth(this); this.off.push(() => this.grow.off()); this.gT = 3; this.spitQ = [];
    // ---- the day, down the hole in the roof on to the first of them
    { const q = KEYS[0], z = this.gh(q.x, q.y); this.shafts = new Shafts(this.root, [[0, 0, 640, 0.2, 260, -170], [-120, 130, 300, 0.17, 420, -420], [210, -90, 240, 0.15, 60, 60]].map(([x, y, r, a, u, v]) => ({ p: this.abs(q.x + x, q.y + y, z - 60), r, h: 4700, tilt: [u, v], a })), [1, 0.93, 0.72]); this.off.push(() => { for (const s of this.shafts.L) s.m.material.dispose(); }); }
    // ---- the worm, and where it goes through the walls
    this.body = new WormBody(this, { rep: 2, s: 0.95 }); this.off.push(() => this.body.off()); this.pass = PASS.map(([h, a, b, at], i) => { const H = HALL[h], p = on(H, a, H.R + 500), q = on(H, b, H.R + 500), L = Math.hypot(q[0] - p[0], q[1] - p[1]), sc = [a, b].map((d, j) => { const [x, y] = on(H, d, H.R - 190), G = grp(x, y, this.gh(x, y) - 30); G.quaternion.copy(R(0, d - 90 + (0), 0).quat3()); this.piece(X.scar(430, i * 2 + j), G); G.visible = false; return { G, x, y, d }; }); return { i, H, h, p, q, L, at, sc, t: -1, ux: (q[0] - p[0]) / L, uy: (q[1] - p[1]) / L }; });
    // ---- and the geode, where he goes through the walls whenever he likes: a few holes, put where they are wanted
    this.scars = [0, 1, 2, 3, 4, 5].map((i) => { const G = grp(0, C.y, C.z); this.piece(X.scar(410, 5 + i), G); G.visible = false; return { G, a: null, t: 0, x: 0, y: 0, d: 0 }; }); this.hSt = 'away'; this.rmT = 0;
    // ---- the way back out of the geode: his own crystal comes up across it when he comes, and goes when he goes. Low in the middle, for the light to pass over
    this.dam = { on: false, t: 9, cd: 0, open: null, L: [[-690, 4800, 760, 175, 0], [-430, 4760, 600, 150, 1], [-190, 4800, 430, 135, 2], [30, 4770, 370, 130, 3], [240, 4800, 440, 135, 4], [470, 4760, 620, 150, 5], [700, 4800, 780, 175, 6], [-570, 4580, 640, 140, 7], [-300, 4600, 440, 120, 8], [330, 4590, 460, 120, 9], [600, 4580, 660, 140, 10]].map(([x, y, h, r, i]) => { const G = grp(x, y, this.gh(x, y)), Q = X.cluster(60 + i, 5, r, h, i % 3 === 1 ? 'blue' : 'violet', { lean: 0.32, sink: 70 }); this.piece(Q[0], G); this.piece(Q[1], G, 0, 0, 0, 0, 1, 0.7); G.visible = false; return { G, d: 0.08 * Math.abs(i % 7 - 3) + (i > 6 ? 0.12 : 0) }; }) };
    // ---- the door of the Old Hold, its two leaves on their hinges
    this.door = { H: grp(0, DR.y - 40, C.z), t: -1, L: [-1, 1].map((s) => { const G = new THREE.Group(); G.position.set(s * (X.DOOR.w + 6), 0, 0); const Q = X.leaf(s); return { s, G, Q }; }) }; for (const l of this.door.L) { this.door.H.add(l.G); this.piece(l.Q[0], l.G, -l.s * (X.DOOR.w + 6), 0, 0); l.gl = this.piece(l.Q[1], l.G, -l.s * (X.DOOR.w + 6), 0, 0, 0, 1, 0.02); l.gl.material.uniforms.uColor.value.setScalar(0.34); }
    this.door.open = this.wall(0, DR.y + 10, 2 * X.DOOR.w + 40, 120, 2200, 0, 4);
    // ---- the steps
    const kn = (i) => ({ on: this.road.K[i].H, p: V3(0, 470, 0), s: 1.7 });
    { const c = this.road.K[2], [x, y] = [-520, -1700], l = Math.hypot(x, y); void x; void y; void l; const n = V3(0.35, 0.18, -1).normalize(); this.bud({ at: AT[0], ...kn(2), p: n.clone().multiplyScalar(330).add(V3(0, 420, 0)), n, stand: this.w(KEYS[2].x + 500, KEYS[2].y - 1500, 90), where: 'on the crystal', then: 'Then shoot the knot on the last crystal, and its light opens the way.', done: () => this.cue('gate', 0) }); void c; }
    { const n = V3(-0.3, 0.18, -1).normalize(); this.bud({ at: AT[1], ...kn(5), p: n.clone().multiplyScalar(330).add(V3(0, 420, 0)), n, stand: this.w(KEYS[5].x - 450, KEYS[5].y - 1500, 90), where: 'on the crystal', then: 'Then shoot the knot on the last crystal, and its light opens the way.', done: () => this.cue('gate', 1) }); }
    this.after = 'Something is under the floor.';
  }
  // ---- where people are: 0 where the day comes in, 1 where it grows, 2 the geode
  place(p) { const y = this.loc(p)[1]; return y > 4900 ? 2 : y > G1.y ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  spawnD() { return 2400; }
  bars(D) { return (D.ai === 'Bloater' && Math.random() < 0.45) || (D.ai === 'Shield' && Math.random() < 0.65); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.abs(0, w ? 6400 : -2600, 90); return this.abs(...[[0, -8000], [-200, 300], [900, 9900]][k], 90); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  mark() { if (this.behind()) { const w = this.place(this.g.player.pos); if (w === 0 && this.k > 1) return { pos: this.abs(0, G1.y, 500), at: this.abs(0, G1.y + 800, 90), text: 'On to the next cave' }; return { pos: this.abs(0, w ? G2.y : G1.y, w ? C.z + 900 : 500), at: this.abs(0, w ? 5600 : -3300, 90), text: w ? 'Into the geode' : 'On to the next cave' }; } return this.budMark(); }
  panel() { if (this.behind()) { const w = this.place(this.g.player.pos); return { title: 'GOAL', text: w ? 'Go on into the geode' : 'Go on to the next cave', prog: '', frac: 0, how: 'The light has opened the way.' }; } const Q = this.budPanel(); if (Q && Q.text === 'Clear the horde' && this.t < 40) Q.how = 'Shoot a crystal that is full of light: it goes round, and burns them.'; return Q; }

  // ================================================================ the horde: out of the holes the worm has left, when there are any
  spawnAt(fly) { if (fly || Math.random() > 0.42) return null; const Ps = this.players(), L = []; if (this.k === 2) for (const s of this.scars) if (s.a !== null) { const p = this.w(s.x, s.y); if (Ps.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > 1200)) L.push(s); } for (const Q of this.pass) if (Q.t > 6 && Q.h === this.k) for (const s of Q.sc) { const p = this.w(s.x, s.y); if (Ps.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > 1200)) L.push(s); } if (!L.length) return null; const s = L[Math.floor(Math.random() * L.length)], a = s.d / E57, u = rnd(-260, 260), H = HALL[this.k]; return this.w(H.x + Math.cos(a) * (H.R - 480) - Math.sin(a) * u, H.y + Math.sin(a) * (H.R - 480) + Math.cos(a) * u, 0); }
  died(E) { this.road.fed(this.place(E.pos)); }
  lightOn(E, d) { const at = E.pos, k = d < 1400 ? 1.0 : 0.72, v = V3(rnd(-0.4, 0.4), 0.8, rnd(-0.4, 0.4)); this.cue('burn', [Math.round(at.x - this.A.c[0]), Math.round(at.z - this.A.c[1]), Math.round(at.y)]); this.smash(E, E.elite || E.champion ? 1.1 : k, v); }
  growOk(x, y) { return land(x, y) && !KEYS.some((q) => Math.hypot(q.x - x, q.y - y) < 640) && !BEAMS.some((q) => Math.hypot(q[0] - x, q[1] - y) < 480) && !POOLS.some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2] + 160) && Math.abs(y - G1.y) > 1100 && Math.abs(y - G2.y) > 1250 && (Math.hypot(x - B.x, y - B.y) < B.R - 620 || Math.hypot(x - C.x, y - C.y) < C.R - 640); }
  // bits of crystal, flying: n of them, the way dir goes (or every way)
  shards(p, n, dir, spd, col = [1, 0.86, 0.6]) { const fx = this.g.fx; if (this.g.player.pos.distanceTo(p) > 7000) return; for (let i = 0; i < n; i++) { const v = dir ? V3(dir.x + rnd(-0.5, 0.5), (dir.y || 0) + rnd(-0.05, 0.6), dir.z + rnd(-0.5, 0.5)).normalize() : V3(rnd(-1, 1), rnd(0.3, 1.2), rnd(-1, 1)).normalize(), w = rnd(0, 1); fx.chips.add({ kind: 3, pos: p.clone().add(V3(rnd(-60, 60), rnd(-90, 90), rnd(-60, 60))), vel: v.multiplyScalar(spd * rnd(0.35, 1.1)), gravity: 1500, size: rnd(24, 72), life: rnd(1.6, 3.2), floor: this.g.zoneZ(p.x, p.z), c: [col[0] * (0.75 + 0.3 * w), col[1] * (0.75 + 0.3 * w), col[2] * (0.75 + 0.3 * w)], inner: [1, 0.96, 0.98], glow: 0.45 }); } }

  // ================================================================ what everyone is told
  changed(T, old, arg, live) { if (T.spur !== undefined) this.grow.turned(T, arg, live); else if (T.key === undefined && !T.worm) super.changed(T, old, arg, live); }
  broke(T, dir) { if (T.key !== undefined) { this.road.broke(T, dir); return; } if (T.spur !== undefined) { this.grow.broke(T, dir); return; } super.broke(T, dir); }
  struck(T, dir, at, dmg) { if (T.key !== undefined) this.road.struck(T, at); else if (T.spur !== undefined) this.g.fx.sparks(at, dir.clone().negate(), [1, 0.7, 0.85], 5); else super.struck(T, dir, at, dmg); }
  extra() { return [this.k, this.road.extra(), this.pass.map((q) => (q.t >= 0 ? 1 : 0)).join(''), this.door.t >= 0 ? 1 : 0, this.dam.on ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; this.k = Math.max(this.k, Math.min(2, a[0] | 0)); this.road.put(a[1]); String(a[2] || '').split('').forEach((q, i) => { if (q === '1' && this.pass[i]) { this.pass[i].t = 99; for (const s of this.pass[i].sc) s.G.visible = true; } }); if (a[3]) this.doorOpen(false); if (a[4]) this.dammed(true, false); }
  cued(kind, a) {
    const g = this.g;
    if (kind === 'key') { this.road.freed(a | 0); return; } if (kind === 'full') { this.road.full(a | 0); return; } if (kind === 'ray') { this.road.go(a); return; } if (kind === 'grow') { this.grow.grow(a); return; } if (kind === 'pass') { this.passing(a | 0); return; }
    if (kind === 'burn') { const p = this.abs(+a[0] || 0, +a[1] || 0, +a[2] || 0); if (g.player.pos.distanceTo(p) < 5200) { for (let i = 0; i < 5; i++) g.fx.add({ pos: p.clone().add(V3(rnd(-40, 40), rnd(-60, 60), rnd(-40, 40))), vel: V3(rnd(-90, 90), rnd(180, 520), rnd(-90, 90)), life: rnd(0.35, 0.7), size0: rnd(20, 40), size1: 3, c0: [1, 0.92, 0.62, 1], c1: [1, 0.55, 0.15, 0], glow: 1.6, tex: 'FX_Spark', kind: 'add' }); g.fx.flash(p, [1, 0.85, 0.5], 210, 0.12); } return; }
    if (kind === 'gate') { this.gated(a | 0, true); return; } if (kind === 'dam') { this.dammed(!!a, true); return; } if (kind === 'wwall') { this.wallGone((+a[0] || 0) / 100, !!a[1]); return; } if (kind === 'spat') { this.spitQ.push({ p: this.abs(+a[0] || 0, +a[1] || 0, +a[2] || 0), q: this.w(+a[3] || 0, +a[4] || 0, 0), T: clamp(+a[5] || 1, 0.3, 4), t: 0, m: null }); return; } if (kind === 'scorch') { this.scorched(a | 0); return; } if (kind === 'fell') { this.fell_(a); return; }
    super.cued(kind, a);
  }
  // the last crystal of a cave is free: it turns, and its light is on the gate; then the first of the next has it
  gated(i, live) { this.gq = { i, t: 0 }; this.road.freed(i ? 5 : 2, live); this.k = Math.max(this.k, i + 1); if (this.host) this.reached(''); }
  // it goes through, wall to wall, in and out of the floor
  passing(i) { const Q = this.pass[i], Bd = this.body; if (!Q || Q.t >= 0) return; Q.t = 0; this.pw = Q; Q.z = this.gh(Q.H.x, Q.H.y); Q.way = (u) => { const x = Q.p[0] + Q.ux * u, y = Q.p[1] + Q.uy * u, e = Math.min(1, u / 900, (Q.L - u) / 900); return this.abs(x, y, Q.z + 330 * (1 - clamp(e, 0, 1)) + (OFF + AMP * Math.sin((u - 500) / LAM * Math.PI * 2)) * clamp(e, 0, 1)); }; Bd.sd.set(Q.uy, 0, -Q.ux); Bd.lay(Q.way, -300, 18); Q.did = 0;
    this.loud('S_WormRumble', this.abs(Q.p[0], Q.p[1], Q.z), 1.8, 0.8); this.g.shakeAt(this.abs(Q.p[0], Q.p[1], Q.z), 2600);
    if (this.host) { const D = this.dmg(2.2), z0 = Math.asin(-OFF / AMP); for (let n = 0; n < 5; n++) for (const s of [z0, Math.PI - z0]) { const u = 500 + LAM * (n + s / (Math.PI * 2)); if (u < 800 || u > Q.L - 700) continue; const x = Q.p[0] + Q.ux * u, y = Q.p[1] + Q.uy * u; if (!land(x, y)) continue; const H = this.g.hazards.marker(this.w(x, y, 8), D, PR, 1.1 + (u + 200) / PV, [1, 0.5, 0.2], 1); if (H) { H.gid = 8.3e5 + i; H.label = 'The Great Rootworm'; } } } }

  // ================================================================ the host
  run(dt) {
    this.road.run(dt); const f = this.share(), k = this.k, lo = k ? AT[k - 1] : 0, hi = AT[k] || 1, s = clamp((f - lo) / (hi - lo), 0, 1), Kd = this.road.K;
    if (k < 2 && s > 0.4 && Kd[k * 3 + 1].st === 0) this.cue('key', k * 3 + 1);
    for (const Q of this.pass) if (Q.t < 0 && Q.h === k && s > Q.at && this.crossed() && this.budLeft() > 0) { this.cue('pass', Q.i); break; }
    // where it grows: across the way of somebody, or under them
    if (k === 1 && this.crossed() && this.budLeft() > 0 && (this.gT -= dt) <= 0) { this.gT = rnd(5.2, 7.4) * (1 - 0.25 * s); this.sprout(s); }
  }
  sprout(s) { const Ps = this.players().filter((p) => this.place(p) === 1); if (!Ps.length || this.grow.free() < 5) return; const P = Ps[Math.floor(Math.random() * Ps.length)], [x, y] = this.loc(P), n = s > 0.5 ? 5 : 4; for (let t = 0; t < 14; t++) { const a = rnd(0, 6.283), under = Math.random() < 0.4, d = under ? 0 : rnd(560, 980), b = under ? rnd(0, 6.283) : a + Math.PI / 2 + rnd(-0.4, 0.4), cx = x + Math.sin(a) * d - Math.sin(b) * 150 * (n - 1), cy = y + Math.cos(a) * d - Math.cos(b) * 150 * (n - 1); if (this.grow.line(cx, cy, b, n) >= 3) return; } }

  // ================================================================ everyone
  frame(dt) {
    const g = this.g, w = this.place(g.player.pos), y = this.loc(g.player.pos)[1], tw = [1 - sst(-4900, -3500, y), sst(-4900, -3500, y) * (1 - sst(3900, 5200, y)), sst(3900, 5200, y)]; for (let i = 0; i < 3; i++) this.mix[i] += (tw[i] - this.mix[i]) * Math.min(1, dt * 1.6); this.shade = SHADE[w]; this.shafts.tick(dt);
    if (this.gq) { const q = this.gq; q.t += dt; if (q.t > 1.9 && !q.a) { q.a = true; this.road.gate(q.i, true); } if (q.t > 4.3 && !q.b) { q.b = true; this.road.K[q.i ? 5 : 2].open = true; const n = q.i ? 6 : 3; this.road.freed(n, true); this.gq = null; } }
    this.road.frame(dt); this.grow.frame(dt); this.spitTick(dt); this.foeTick(dt);
    for (const c of this.road.K) if (c.sw >= 0 && c.lit && this.host) this.grow.lit(null, c.H.position, REACH, c.lit[0], c.lit[1] - c.lit[0]);
    this.wormTick(dt); this.doorTick(dt); this.damTick(dt); if (this.brd) this.broodTick(dt);
  }
  wormTick(dt) {
    const Q = this.pw, Bd = this.body, g = this.g; if (!Q) return; Q.t += dt; const u = (Q.t - 1.1) * PV - 200; if (u < -100) { if (Math.random() < dt * 20) g.fx.dust(this.abs(Q.p[0] + Q.ux * 720 + rnd(-300, 300), Q.p[1] + Q.uy * 720 + rnd(-300, 300), Q.z + rnd(0, 700)), [0.5, 0.56, 0.62], 220); return; }
    if (!(Q.did & 1) && u > 260) { Q.did |= 1; this.hole(Q.sc[0]); } if (!(Q.did & 2) && u > Q.L - 420) { Q.did |= 2; this.hole(Q.sc[1]); }
    if (u < Q.L + Bd.len) { Bd.go(Q.way(u)); Bd.open = 0.2 + 0.5 * Math.max(0, Math.sin(Q.t * 2.2)); Bd.G.visible = true; Bd.pose(Q.z, this.t); /* the ground where it goes in and comes out */ const n = Math.floor((u - 500) / LAM * 2 + 0.2); if (n !== Q.n && u > 600 && u < Q.L - 500) { Q.n = n; const p = Bd.at.clone(); p.y = Q.z + 30; this.loud(n % 2 ? 'S_WormDive' : 'S_WormRoar', p, 1.3, rnd(0.95, 1.1)); g.shakeAt(p, 1300); for (let i = 0; i < 8; i++) g.fx.dust(p.clone().add(V3(rnd(-300, 300), 0, rnd(-300, 300))), [0.56, 0.62, 0.68], 260); this.chips(p, 16, [[0.28, 0.34, 0.42], [0.36, 0.42, 0.5], [0.2, 0.6, 0.7]], 800, 44); }
      if (this.host) for (const E of g.enemies) { if (E.dead || E.remote || E.isBoss || E.pwId === Q.i + 1) continue; const [x, y] = this.loc(E.pos), v = (x - Q.p[0]) * Q.ux + (y - Q.p[1]) * Q.uy, s = Math.abs(-(x - Q.p[0]) * Q.uy + (y - Q.p[1]) * Q.ux); if (s < 360 && v < u + 200 && v > u - 500 && Q.way(v).y - Q.z < 420) { E.pwId = Q.i + 1; this.smash(E, 6, V3(Q.ux + rnd(-0.6, 0.6), 0.9, Q.uy + rnd(-0.6, 0.6))); } } }
    else { Bd.G.visible = false; this.pw = null; }
  }
  hole(s, k = 1) { s.G.visible = true; const p = this.w(s.x, s.y, 420), g = this.g; this.loud('S_Crumble', p, 1.6, 0.7); this.loud('S_Explosion', p, 1, 0.6); g.shakeAt(p, 2400); const v = V3(-Math.cos(s.d / E57), 0.3, -Math.sin(s.d / E57)); for (let i = 0; i < 12 * k; i++) { const q = p.clone().add(V3(rnd(-380, 380), rnd(-320, 380), rnd(-380, 380))); this.chips(q, 4, [[0.28, 0.34, 0.42], [0.36, 0.42, 0.5]], 900, 60); if (i % 2) g.fx.dust(q, [0.5, 0.56, 0.62], 380); } this.shards(p, 26 * k, v, 1500, s.a === undefined ? [0.5, 0.85, 1] : [0.62, 0.62, 1]); }
  // ================================================================ the Great Rootworm in the geode (boss_worm.js). Angles here: 0 is the door, and round by x
  wormHall() { return this.hall_ || (this.hall_ = { x: this.A.c[0] + C.x, z: this.A.c[1] + C.y, r0: 860, r1: 3270, R: 3960, shut: (a) => { const s = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return s < 0.62 || s > 2.62; } }); }
  // he comes in through whichever side wall is further from you
  bossIn() { const P = this.players().filter((p) => this.place(p) === 2)[0] || this.g.player.pos, O = this.wormHall(), e = P.x > O.x ? -1 : 1; this.inA = e * rnd(1.25, 1.75); const a = this.inA - e * 0.42; return V3(O.x + Math.sin(a) * (O.R + 640), this.gh(C.x, C.y), O.z + Math.cos(a) * (O.R + 640)); }
  wormIn(E, w, crossing) {
    const O = this.wormHall(), a = this.inA || 1.5, e = Math.sign(a), P = (this.g.net.targetOf(E) || this.g.player).pos, at = (b, r) => [O.x + Math.sin(b) * r, O.z + Math.cos(b) * r], W2 = at(a, O.R - 260), dx = P.x - W2[0], dz = P.z - W2[1], l = Math.hypot(dx, dz) || 1, m = clamp(l - 1100, 900, 2600); let x = W2[0] + dx / l * m, z = W2[1] + dz / l * m; const r = Math.hypot(x - O.x, z - O.z) || 1, q = clamp(r, O.r0 + 250, O.r1); x = O.x + (x - O.x) * q / r; z = O.z + (z - O.z) * q / r;
    const pts = [at(a - e * 0.42, O.R + 640), at(a - e * 0.26, O.R + 640), at(a - e * 0.12, O.R + 590), at(a, O.R - 60), W2, [x, z]], W = (w.way = lane(pts, 2500, { v0: 2100, cross: 2200 })), h = at(a - e * 0.42, O.R + 640), n = [pts[1][0] - h[0], pts[1][1] - h[1]], d = Math.hypot(...n); w.x = h[0]; w.z = h[1]; w.nd = [n[0] / d, n[1] / d]; crossing(E, W, 3, 1.0); const tk = W.tick; W.tick = (Z, Y, p, t) => { tk(Z, Y, p, t); if (!Y.o && Y.u > Y.P.find((c) => c[3] >= 3)[2] - 380) { Y.o = true; this.wormWall(a, false); } };
  }
  wormWall(a, out) { this.cue('wwall', [Math.round(Math.atan2(Math.sin(a), Math.cos(a)) * 100), out ? 1 : 0]); if (!out) this.brd = { a, n: 4 + 2 * ((this.foe && this.foe.phase) || 1), t: -1.7 }; }
  // what has been living in his tunnels comes out after him, by the hole he has made: something for him to swallow, and for you to shoot at (the host)
  broodTick(dt) { const q = this.brd, g = this.g; if ((q.t += dt) < 0) return; q.t -= 0.17; if (q.n-- <= 0 || g.aliveCount() > 16 || !g.boss || g.boss.dead) { this.brd = null; return; } const K = this.brK || (this.brK = ['Runner', 'Walker', 'Leaper', 'Walker'].map((ai) => g.enemyOfAI(ai)).filter((i) => i >= 0)), b = q.a + rnd(-0.07, 0.07), r = C.R - 560, E = K.length ? g.spawnEnemy(K[q.n % K.length], this.w(C.x + Math.sin(b) * r, C.y + Math.cos(b) * r, 95), false, -1, 1, 0.7, 0, false) : null; if (E) { E.frenzyT = 5; this.born(E); } }
  // ---- the way back is shut while he lives and everybody is in there with him (and opens for whoever is not)
  dammed(on, live) { const D = this.dam; if (D.on === on) return; D.on = on; D.t = live ? 0 : 9; const at = this.w(0, 4700, 200); if (D.open) { D.open(); D.open = null; } if (on) D.open = this.wall(0, 4690, 1700, 420, 900, 0, 6); if (!live) return; if (on) { this.loud('S_GemGrow', at, 1.8, 0.6); this.g.shakeAt(at, 1500); } else { this.loud('S_GemBreak', at, 1.5, 0.8); for (const q of D.L) { this.shards(q.G.position.clone().add(V3(0, 220, 0)), 9, V3(rnd(-0.5, 0.5), 0.8, rnd(-0.5, 0.5)), 900, [0.72, 0.66, 1]); this.g.fx.flash(q.G.position.clone().add(V3(0, 200, 0)), [0.75, 0.7, 1], 420, 0.14, true); } } }
  damTick(dt) {
    const D = this.dam; D.t += dt; if (D.t < 1.6 || D.on !== D.was) { D.was = D.on; for (const q of D.L) { const u = clamp((D.t - q.d) / 0.24, 0, 1), k = !D.on ? 0 : u < 1 ? ease(u) * 1.12 : 1 + 0.12 * Math.exp(-(D.t - q.d - 0.24) * 12) * Math.cos((D.t - q.d - 0.24) * 28); q.G.visible = k > 0.01; q.G.scale.set(1, Math.max(0.02, k), 1); if (D.on && u > 0 && !q.up) { q.up = true; if (D.t < 1.6) this.shards(q.G.position.clone().add(V3(0, 60, 0)), 6, null, 620, [0.72, 0.66, 1]); } if (!D.on) q.up = false; } }
    if (!this.host || (D.cd -= dt) > 0) return; D.cd = 0.3; const Ps = this.players(), B0 = this.foe, live = this.hSt === 'fight' && B0 && !B0.dead; if (!D.on && live && !(B0.enterT > 2.2) && Ps.length && Ps.every((p) => this.loc(p)[1] > 5350)) { D.cd = 1; this.cue('dam', 1); } else if (D.on && (Ps.some((p) => this.loc(p)[1] < 4420) || (!live && (this.hSt !== 'end' || (this.ed && this.ed.gone))))) { D.cd = 1; this.cue('dam', 0); }
  }
  // a piece of the wall is gone where he went through it. The oldest of the holes is wanted again, if there are too many
  wallGone(a, out) {
    let s = this.scars.find((q) => q.a !== null && Math.abs(q.a - a) < 0.13); if (!s) { s = this.scars.find((q) => q.a === null) || this.scars.reduce((p, q) => (q.t < p.t ? q : p)); s.a = a; s.d = 90 - a * E57; s.x = C.x + Math.sin(a) * (C.R - 190); s.y = C.y + Math.cos(a) * (C.R - 190); s.G.position.copy(this.abs(s.x, s.y, C.z - 30)); s.G.quaternion.copy(R(0, s.d - 90, 0).quat3()); } s.t = this.t; this.hole(s, out ? 0.7 : 1);
  }
  // what of the horde is where he bites, or his tail goes, or he comes through; and what he can draw in
  wormBite(at, r) { this.each(at, r, (E, d) => { if (E.isBoss || (E.ai === 'Flyer' && E.pos.y > at.y + 900)) return; const v = V3(E.pos.x - at.x, 0, E.pos.z - at.z).normalize(); v.y = 0.9; this.smash(E, d < r * 0.7 ? 6 : 2, v); if (!E.dead && !E.anchored) E.applyKnock(V3(v.x * 700, 600, v.z * 700)); }); this.shards(V3(at.x, this.g.zoneZ(at.x, at.z) + 40, at.z), 12, null, 700, [0.7, 0.75, 1]); }
  wormSweep(at, r) { this.each(at, r, (E, d) => { if (E.isBoss || E.ai === 'Flyer' || d < 200) return; const v = V3(E.pos.x - at.x, 0, E.pos.z - at.z).normalize(); v.y = 0.7; this.smash(E, 1.4, v); if (!E.dead && !E.anchored) E.applyKnock(V3(v.x * 900, 520, v.z * 900)); }); }
  wormPlough(E, W, u0) { if (W.u < u0 - 200) return; const Q = E.puppet && E.puppet.actor; if (!Q || !Q.isWorm) return; const h = Q.head; for (const Z of this.g.enemies) { if (Z.dead || Z.remote || Z.isBoss || Z.pwId === E.id + 7) continue; const dx = Z.pos.x - h.x, dz = Z.pos.z - h.z; if (dx * dx + dz * dz > 330 * 330 || Z.pos.y > h.y + 420) continue; Z.pwId = E.id + 7; this.smash(Z, 6, V3(Q.bf.x + rnd(-0.6, 0.6), 0.9, Q.bf.z + rnd(-0.6, 0.6))); } }
  wormSuck(E, dt) { const Q = E.puppet && E.puppet.actor, g = this.g; let n = 0; if (!Q) return 0; const m = Q.mouth(null, V3()), y = E.puppet.yaw3, fx = Math.sin(y), fz = Math.cos(y); for (const Z of g.enemies) { if (Z.dead || Z.remote || Z.isBoss || Z.anchored || Z.burrowed || Z.emerge > 0) continue; const dx = m.x - Z.pos.x, dz = m.z - Z.pos.z, l = Math.hypot(dx, dz) || 1; if (l > 2300 || -(dx * fx + dz * fz) / l < 0.45) continue; if (l < 200) { this.smash(Z, 12, V3(fx, 0.3, fz)); if (Z.dead) { Z.remove = true; n++; } continue; } Z.heldT = g.time + 0.15; const v = (420 + 900 * (1 - l / 2300)) / (Z.wide ? 1.6 : 1); Z.vel.set(dx / l * v, 0, dz / l * v); Z.pos.x += dx / l * v * dt; Z.pos.z += dz / l * v * dt; Z.pos.y += clamp((l < 700 ? m.y - 60 : g.zoneZ(Z.pos.x, Z.pos.z) + Z.half + 24) - Z.pos.y, -400 * dt, 900 * dt); } return n; }
  // what he spits: a lump of it, that flies to its place and is a comb of it there (growth.js)
  spat(E, from, at, tf) { const [x, y] = this.loc(at), [fx, fy] = this.loc(from); if (!this.growOk(x, y) || this.grow.free() < 2) return false; const a = Math.atan2(at.x - from.x, at.z - from.z) + Math.PI / 2 + rnd(-0.35, 0.35); this.cue('spat', [Math.round(fx), Math.round(fy), Math.round(from.y - this.A.c[2] || from.y), Math.round(x), Math.round(y), Math.round(tf * 100) / 100]); return this.grow.line(x, y, a, 1, 1.5, tf) > 0; }
  spitTick(dt) {
    for (const q of this.spitQ) { q.t += dt; if (!q.m) { q.m = this.piece(['gspit', X.cluster(41, 5, 40, 150, 'rose', { sink: 10 })[0][1]], this.root, 0, 0, 0, 0, 1, 0.5); q.w = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); q.h = 420 + 0.16 * q.p.distanceTo(q.q); } const k = Math.min(1, q.t / q.T); q.m.position.copy(q.p).lerp(q.q, k); q.m.position.y += q.h * 4 * k * (1 - k); q.m.quaternion.setFromAxisAngle(q.w, q.t * 9); if (Math.random() < dt * 40) this.g.fx.add({ pos: q.m.position.clone(), vel: V3(rnd(-40, 40), rnd(-40, 40), rnd(-40, 40)), life: 0.5, size0: 26, size1: 4, c0: [1, 0.7, 0.85, 0.9], c1: [1, 0.4, 0.7, 0], glow: 1.4, tex: 'FX_Spark', kind: 'add' }); if (k >= 1) { q.m.removeFromParent(); q.done = true; } }
    if (this.spitQ.length) this.spitQ = this.spitQ.filter((q) => !q.done);
  }
  // the light over him, or a comb of it going off in his side: a twentieth of him, and half that (the host)
  hurtFoe(k, how) { const E = this.foe; if (!E || E.dead) return; E._netHit = null; E.apHit = true; E.lastHitExplosive = true; E.takeHit(E.maxHealth * k, E.pos, V3(0, 1, 0), false); E.apHit = false; this.cue('scorch', how); }
  lightOnBoss(c, a, b) { const E = this.foe, Q = E && !E.dead && E.puppet && E.puppet.actor; if (!Q || !Q.d || E.lrId === c.id) return; const o = c.H.position; for (let i = 0; i < Q.d.W.T.length; i += 4) { const p = Q.d.W.T[i], dx = p.x - o.x, dz = p.z - o.z; if (dx * dx + dz * dz > REACH * REACH) continue; let u = Math.atan2(dx, dz) - a; u -= 6.283185 * Math.floor(u / 6.283185); if (u <= b - a) { E.lrId = c.id; this.hurtFoe(0.05, 0); return; } } }
  burstBoss(at, v, all) { const E = this.foe, Q = E && !E.dead && E.puppet && E.puppet.actor; if (!Q || !Q.d) return; const T = Q.d.W.T; for (let i = 0; i < T.length; i += 3) { const dx = T[i].x - at.x, dz = T[i].z - at.z, d = Math.hypot(dx, dz); if (d > (all ? 760 : 1350) || (!all && d > 260 && (dx * v.x + dz * v.z) / d < 0.8)) continue; this.hurtFoe(0.025, 1); return; } }
  scorched(how) { const E = this.foe, Q = E && E.puppet && E.puppet.actor; if (!Q || !Q.d) return; Q.fl = 1; const W = Q.d.W, g = this.g; this.loud('S_WormHiss', W.at, 1.3, how ? 1.15 : 0.9); for (let i = 0; i < 40; i++) { const p = W.T[Math.floor(Math.random() * W.T.length)]; if (!p) break; g.fx.add({ pos: p.clone().add(V3(rnd(-170, 170), rnd(0, 190), rnd(-170, 170))), vel: V3(rnd(-80, 80), rnd(160, 560), rnd(-80, 80)), life: rnd(0.4, 0.9), size0: rnd(24, 48), size1: 4, c0: how ? [1, 0.75, 0.9, 1] : [1, 0.9, 0.6, 1], c1: how ? [1, 0.4, 0.7, 0] : [1, 0.55, 0.2, 0], glow: 1.5, tex: 'FX_Spark', kind: 'add' }); } }
  // ---- while he lives: where he is behind the wall, it shakes the dust out of it; and it is seen here when he does not
  foeTick(dt) {
    const g = this.g, E = g.boss && !g.boss.dead && g.boss.puppet && g.boss.puppet.actor && g.boss.puppet.actor.isWorm ? g.boss : null; if (E && this.hSt !== 'end') { this.foe = E; this.hSt = 'fight'; } if (this.host && this.hSt === 'fight' && this.foe && (this.foe.dead || this.foe.remove)) { const F = this.foe, Q = F.puppet && F.puppet.actor; this.cue('fell', [Math.round((Q ? Q.bs.x : F.pos.x) - this.A.c[0]), Math.round((Q ? Q.bs.z : F.pos.z) - this.A.c[1]), Math.round((F.puppet ? F.puppet.yaw3 : 0) * 100) / 100]); }
    if (this.hSt === 'end') this.endTick(dt); else if (this.host && E && (this.smT = (this.smT || 0) - dt) <= 0) { this.smT = 0.12; this.combsOf(E); }
  }
  // crystal in his way: he goes through it like a cart through a hedge, and it does nothing to him (arg 2: his own doing)
  combsOf(E) { const Q = E.puppet.actor, T = Q.d && Q.d.W.T; if (!T || !T.length) return; for (const c of this.grow.L) { if (c.st !== 'up' || c.T.st || c.t < 0.4) continue; const p = c.H.position; for (let i = 0; i < T.length; i += 4) { const q = T[i], dx = q.x - p.x, dz = q.z - p.z; if (dx * dx + dz * dz > 300 * 300 || q.y - p.y > 560) continue; const o = T[Math.max(0, i - 6)], b = T[Math.min(T.length - 1, i + 6)], vx = o.x - b.x, vz = o.z - b.z, l = Math.hypot(vx, vz) || 1; this.set(c.T, 1, [Math.round(vx / l * 100) / 100, Math.round(vz / l * 100) / 100, 1]); break; } } }
  wormBehind(E, dt) { const O = this.wormHall(), dx = E.pos.x - O.x, dz = E.pos.z - O.z, r = Math.hypot(dx, dz); if (r < O.R + 60) return; const a = Math.atan2(dx, dz), g = this.g; if (Math.random() < dt * 34) { const b = a + rnd(-0.09, 0.09), p = V3(O.x + Math.sin(b) * (O.R - 170), this.gh(C.x, C.y) + rnd(60, 1100), O.z + Math.cos(b) * (O.R - 170)); g.fx.dust(p, [0.5, 0.52, 0.72], rnd(160, 320)); if (Math.random() < 0.5) this.shards(p, 1, V3(-Math.sin(b), 0.2, -Math.cos(b)), 420, [0.6, 0.66, 1]); } if ((this.rmT -= dt) <= 0) { this.rmT = 0.55; const p = V3(O.x + Math.sin(a) * (O.R - 100), E.pos.y, O.z + Math.cos(a) * (O.R - 100)); this.loud('S_WormDig', p, 1.8, rnd(0.8, 0.95)); g.shakeAt(p, 700); } }

  // ================================================================ his end. The last crystal looks at him; and he goes to crystal himself, from the breast on, and to pieces
  get dieT() { return this.hSt === 'end' || (this.foe && this.foe.dead) ? 6.6 : 0; }
  fell_(a) {
    if (this.hSt === 'end') return; this.hSt = 'end'; this.hT = 0; this.ed = {}; const F = this.foe, Q = F && F.puppet && F.puppet.actor, g = this.g; g.toSpawn = Math.min(g.toSpawn, g.spawned); const c = this.road.K[6]; if (c.st < 2) { this.road.freed(6, false); } c.ch = 1; if (!Q || !Q.isWorm || !Q.d) { this.ed.gone = true; return; }
    const B = { time: F.puppet.time || 0, yaw3: +a[2] || 0 }, H = (this.him = new Rootworm(B)); for (const k of ['tr', 'u', 'sp', 'nk', 'phi', 'op', 'out']) H[k] = Q[k]; for (const k of ['bs', 'bf', 'hl', 'hf']) H[k].copy(Q[k]); H.d = Q.give(); F.puppet.visible = false; F.remove = true; this.off.push(() => H.undress()); H.set({ n: 'burn', t: 0 }); this.hx = this.A.c[0] + (+a[0] || 0); this.hz = this.A.c[1] + (+a[1] || 0); this.loud('S_WormRoar', H.head.clone(), 1.7, 1.15); g.shakeAt(H.head.clone(), 1400);
  }
  // his colours are his own from here on: they change
  ownSkin() {
    const H = this.him, m = H && H.d && H.d.W.rig && H.d.W.rig.mesh; if (m && !this.ed.by) { const q = m.geometry.attributes.color, D = H.d.W.rig.D; m.geometry.setAttribute('color', new THREE.BufferAttribute(q.array.slice(), 3)); const L = Array.from({ length: 25 }, () => []); for (let i = 0; i < q.count; i++) { let b = 0, w = -1; for (let j = 0; j < 4; j++) { const v = D.bw[i * 4 + j]; if (v > w) { w = v; b = D.bi[i * 4 + j]; } } (L[b] || L[0]).push(i); } this.ed.by = L; this.ed.done = new Set(); const u = m.material.uniforms; if (u.uHurt) u.uHurt.value.set(0, 0, 0, 0); }
  }
  // ring b of him (or his head: 0 to 4) is crystal now
  ice(b) { this.ownSkin(); const E = this.ed, m = this.him.d.W.rig.mesh; if (!E.by || E.done.has(b)) return; E.done.add(b); const q = m.geometry.attributes.color, C4 = q.array, lo = [0.10, 0.34, 0.56], md = [0.36, 0.74, 0.90], hi = [0.93, 1, 1]; for (const i of E.by[b]) { const k = i * 3, l = clamp((C4[k] * 0.36 + C4[k + 1] * 0.5 + C4[k + 2] * 0.14) * 1.55, 0, 1), t = l < 0.5 ? l * 2 : l * 2 - 1, A0 = l < 0.5 ? lo : md, B0 = l < 0.5 ? md : hi; for (let j = 0; j < 3; j++) C4[k + j] = A0[j] + (B0[j] - A0[j]) * t; } q.needsUpdate = true; const W = this.him.d.W, p = V3().setFromMatrixPosition(W.B[b < 5 ? 0 : b]); this.g.fx.flash(p, [0.7, 0.95, 1], 520, 0.16, true); if (b >= 5 && b % 2) this.loud('S_GemGrow', p, 0.8, 1.2 - b * 0.02); for (let i = 0; i < 5; i++) this.g.fx.add({ pos: p.clone().add(V3(rnd(-190, 190), rnd(-190, 190), rnd(-190, 190))), vel: V3(0, rnd(20, 90), 0), life: rnd(0.5, 1), size0: rnd(24, 44), size1: 2, c0: [0.85, 1, 1, 1], c1: [0.5, 0.85, 1, 0], glow: 1.7, tex: 'FX_Star', kind: 'add' }); }
  endTick(dt) {
    const g = this.g, D = this.ed, H = this.him, c = this.road.K[6]; this.hT += dt; const t = this.hT; if (!D.gone && H && H.d && H.d.W.rig) {
      const W = H.d.W; H.B.time += dt; if (t < 1.5) { H.set({ n: 'burn', t }); H.tick(dt); H.look = null; H.frame(g, this.hx, this.hz, dt); } else W.stir = 0; W.G.visible = true; H.show(true); const chest = H.N[Math.round(H.N.length * 0.62)] || H.bs; if (!c.on) c.on = V3(); c.on.copy(chest); c.was = true;
      if (!D.a && c.link >= 1) { D.a = true; D.t0 = t; this.loud('S_GemRing', chest, 1.6, 1.2); g.fx.flash(chest.clone(), [1, 0.92, 0.66], 1500, 0.4, true); g.shakeAt(chest, 900); }
      if (D.a) { const n = (t - D.t0) / 0.085; for (let k = 0; k < 20; k++) if (Math.abs(k - 4) < n) this.ice(5 + k); if (n > 5) for (let b = 0; b < 5; b++) this.ice(b); W.lit = clamp(1 - (n - 3) / 6, 0, 1); }
      const T1 = (D.t0 || 0.8) + 2.35; if (D.a && t > T1) { const cut = Math.max(0, 20 - Math.floor((t - T1) / 0.052)); if (cut < (D.cut ?? 20)) { for (let k = cut; k < (D.cut ?? 20); k++) { const p = V3().setFromMatrixPosition(W.B[5 + k]); this.shards(p, 9, V3(rnd(-1, 1), 0.9, rnd(-1, 1)), 900, [0.62, 0.92, 1]); if (k % 2 === 0) { this.loud('S_GemBurst', p, 1.1, 0.85 + 0.025 * (20 - k)); g.fx.flash(p, [0.75, 0.96, 1], 520, 0.12, true); } if (this.host) this.each(p, 420, (Z) => { if (!Z.isBoss) this.smash(Z, 1.4, V3(rnd(-1, 1), 0.8, rnd(-1, 1))); }); } D.cut = W.cut = cut; W.pose(H.bs.y, H.B.time); } if (cut === 0 && t > T1 + 1.16) { const p = W.at.clone(); this.shards(p, 34, V3(0, 0.9, 0), 1300, [0.66, 0.94, 1]); this.loud('S_GemBreak', p, 1.9, 0.9); g.fx.flash(p, [0.8, 0.97, 1], 2200, 0.35, true); g.shakeAt(p, 1700); H.undress(); D.gone = true; D.tg = t; } }
    } else if (!D.door) { if (D.tg === undefined) D.tg = t; if (t > D.tg + 0.25) { D.door = true; c.on = null; this.doorLit = true; D.td = t; } }
    if (D.door && !D.o && t > D.td + 0.9) { D.o = true; this.doorOpen(true); }
  }
  doorOpen(live) { const D = this.door; if (D.t >= 0) return; D.t = live ? 0 : 99; this.doorLit = true; if (!live) { for (const l of D.L) l.G.rotation.y = l.s * 1.9; if (D.open) { D.open(); D.open = null; } } }
  doorTick(dt) { const D = this.door; if (D.t < 0) return; D.t += dt; const k = sst(0.2, 2.2, D.t), o = sst(2.6, 5.4, D.t); for (const l of D.L) { l.gl.material.uniforms.uGlow.value = 0.02 + 1.0 * k; l.gl.material.uniforms.uColor.value.setScalar(0.34 + 0.66 * k); l.G.rotation.y = l.s * 1.9 * o; } if (o > 0.7 && D.open) { D.open(); D.open = null; } if (!D.said && D.t > 2.5) { D.said = true; const p = this.abs(0, DR.y, C.z + 600); this.loud('S_DoorUp', p, 1.6, 0.6); this.g.shakeAt(p, 1800); } }
}
addRules({ caves: { rule: Glimmer, name: 'Glimmer Caves', line: 'The old gnomes led daylight down here, from crystal to crystal. Shoot one that is full of light, and it goes round the cave.', goal: null, piece: ['The Great Rootworm', 'It has come up to see who let the light in.'] } });
void HOLE; void WAY;
