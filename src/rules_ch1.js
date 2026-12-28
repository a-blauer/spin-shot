// (NOTES 446) Chapter 1, the Siege of Thistlekeep: what each of its maps does with the horde you put down.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, TAU, rnd, clamp } from './rules_journey.js';
import { R } from './mapkit.js';
import { shape } from './propkit.js';
import { sst } from './terrain.js';
import { ROAD, GATES, RAM0, MILLAT, at as roadAt } from './ch1_road.js';
import * as WI from './props_wing.js';
import { WAY, MOAT, WALLY, WALLH, TOPH, TOPS, BREACH, TREBS } from './ch1_gate.js';
import { PRIM, shapeId } from './world.js';
import { WARD, HOUSES, LAMPS, RUN, GH, X as WAX, Y as WAY_ } from './ch1_wards.js';
import * as W_ from './props_ward.js';
import * as KP from './props_keep.js';
import { ROOM, WAYS, LIGHT, REACH, roomAt, Z0, Z1, Z2, Z3, Y as KEY, floorOf } from './ch1_keep.js';
import { portcullis } from './dest_props_abbey.js';
import { buildCharacter, animateCharacter, compactCharacter } from './character.js';
import { DEFAULT_LOOK } from './cosmetics.js';
import * as C from './props_castle.js';
import { doorHurt } from './bossact.js';

const lerp = (a, b, t) => a + (b - a) * t, BARK = [[0.42, 0.29, 0.22], [0.53, 0.38, 0.28], [0.77, 0.27, 0.18], [0.34, 0.23, 0.18]];
export const MILITIA = [{ hat: 'stocking', beard: 'round', outfit: 'mechanic', haircol: 'ginger' }, { hat: 'beanie', beard: 'long', outfit: 'lumber', tone: 't1', haircol: 'grey' }, { body: 'f', hat: 'stocking', beard: 'none', stache: 'none', hair: 'braids', outfit: 'drifter', tone: 't2', haircol: 'black' }, { hat: 'pot', beard: 'forked', outfit: 'mechanic', tone: 't4', haircol: 'black' }];
export const gnome = (i, plain = false) => compactCharacter(buildCharacter(Object.assign({}, DEFAULT_LOOK, MILITIA[i % MILITIA.length]), { hands: ['half', 'half'] }), plain);

// ================================================================== the King's Road
// The ram rolls up the road by the share of the horde that is down, and batters its way through three walls of root the same way.
const SHARE = [[0, 0.03, 0.22, 0.34], [0, 0.34, 0.55, 0.67], [0, 0.67, 0.8, 1]];   // for each wall: when it sets off for it, when it gets there, when the wall comes down
const KNOT = [0.32, 0.64, 0.94], ATG = ['on the King’s Arch', 'on the bridge', 'on the outer gate'];   // (NOTES 468) the ram gets there and batters; the knot in the wall is what lets it through
const NOSE = 470, MAXV = 430, NAMES = ['The King’s Arch is open', 'The bridge is open', 'The barbican is open'];
// the last of the three is a pair of doors with the root grown over them
export class KingsRoad extends Journey {
  build() {
    this.k = 0; this.s = RAM0; this.v = 0; this.sw = 0; this.hits = 0; this.fr = 0; this.pulse = 0; this.lastB = 0; this.roll = 0; this.done = false; this.wait = 1;
    // the ram
    const G = (this.ram = new THREE.Group()); this.root.add(G); this.piece(C.ramCar(), G); this.log = new THREE.Group(); G.add(this.log); this.piece(C.ramLog(), this.log, 0, 0, 178); this.wheels = []; for (const x of [-300, 0, 300]) for (const s of [-1, 1]) this.wheels.push(this.piece(C.ramWheel(), G, x, s * 146, 74, s > 0 ? 0 : 180));
    this.piece(['cramglow', shape((Q) => Q.lathe([[0, 306], [19, 308], [21, 350], [0, 354]], 0xffd070, 8, [434, 132, 0]))], G, 0, 0, 0, 0, 1, 1.2);
    for (const s of [-1, 1]) for (const x of [-240, 0, 240]) this.piece(['cramrope', shape((Q) => Q.tube([[0, 0, 0], [0, 0, 118]], 3.4, 0xc8b48a, { S: 5, M: 1 }))], this.log, x, s * 30, 206);
    this.crew = [[-505, -70, 0], [-505, 70, 0], [-120, -262, 0], [140, 262, 0]].map(([x, y], i) => { const c = gnome(i), H = new THREE.Group(); H.position.set(x, 0, y); H.rotation.y = -Math.PI / 2 + Math.PI; H.add(c); G.add(H); return { c, H, x, y, t: i * 1.7, hold: i < 2 }; });
    this.body = [-240, 0, 240].map(() => { const d = this.g.phys.addDoor(new THREE.Box3(V3(0, -9e4, 0), V3(1, -9e4 + 1, 1))); d.soft = true; this.solids.push(d); return d; });
    // the walls of root
    this.W = GATES.map((g, i) => { const Q = { g, i, G: new THREE.Group(), broken: false, t: 0, jolt: 0 }; Q.G.position.copy(this.w(g.x, g.y, 0)); Q.G.quaternion.copy(R(0, g.yaw, 0).quat3()); this.root.add(Q.G); Q.m = new THREE.Group(); Q.G.add(Q.m);
      if (i < 2) { this.piece(C.rootWall(g.w, g.h, 1 + i * 4), Q.m, 0, 0, -20); this.piece(C.rootPores(g.w, g.h, 2 + i), Q.m, 0, 0, 0, 0, 1, 1.3); Q.rest = [this.piece(C.rootWall(g.w, g.h, 1 + i * 4, -1), Q.G, 0, 0, -20), this.piece(C.rootWall(g.w, g.h, 1 + i * 4, 1), Q.G, 0, 0, -20)]; }
      else { Q.leaves = [-1, 1].map((s) => { const H = new THREE.Group(); H.position.set(s * 280, 0, 90); H.rotation.y = s > 0 ? Math.PI : 0; Q.G.add(H); this.piece(C.doorLeaf(278, 640), H); return H; }); this.piece(C.rootWall(700, 560, 9), Q.m, 0, -60, -20); this.piece(C.rootPores(560, 520, 3), Q.m, 0, -80, 0, 0, 1, 1.3); Q.rest = []; }
      for (const m of Q.rest) m.visible = false; Q.open = this.wall(g.x, g.y + (i === 2 ? 60 : 0), i === 2 ? 620 : g.w + 60, i === 2 ? 200 : 260, g.h * 0.92, g.yaw); return Q; });
    this.W.forEach((Q, i) => this.bud({ at: KNOT[i], last: i === 2, on: i < 2 ? Q.m : Q.G, p: i < 2 ? V3(-Q.g.w * 0.36, 330, -112) : V3(0, 830, -30), n: V3(0, i < 2 ? 0.12 : -0.12, -1), s: i < 2 ? 1.4 : 1.5, stand: this.w(Q.g.x + [-760, -330, 760][i], Q.g.y - [1000, 1250, 900][i]), where: ATG[i], then: `Then shoot the knot ${ATG[i]}, and the ram breaks through.`, ready: () => this.atWall && this.k === i && this.hits > 1, wait: () => ({ text: 'Stay with the ram', how: 'It only rolls on while somebody is near it.' }), done: () => this.cue('brk', i) })); this.after = 'The road to the castle is open.';
    // the militia at the muster, seeing it off
    this.folk = [[-330, -7560, 1], [330, -7500, 2], [-430, -7330, 3], [470, -7820, 0], [-820, -7620, 2], [900, -7560, 1]].map(([x, y, k], i) => { const c = gnome(k + i), H = new THREE.Group(); H.position.copy(this.w(...roadAt(x, y))); H.rotation.y = Math.atan2(-x, -7900 - y) + Math.PI; H.add(c); this.root.add(H); return { c, H, t: i * 2.3 }; });
    { const [x, y, a, k] = MILLAT, M = this.group(x, y, this.gh(x, y) - 8, a), [, hy, hz] = WI.hubAt(3), H = (this.wheel = new THREE.Group()); H.position.set(0, hz * k, hy * k); H.scale.setScalar(k); M.add(H); this.piece(WI.lattice(3), H); }
    this.place(0);
  }
  cheer(dt) { const p = this.g.player.pos; for (const Q of this.folk) { Q.H.visible = Q.H.position.distanceTo(p) < 3600; if (!Q.H.visible) continue; Q.t += dt; animateCharacter(Q.c, Q.t, 0, { preview: true, rest: true }); const r = Q.c.userData.rig, k = sst(0.1, 0.5, Math.sin(Q.t * 0.7)); if (r) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.7 + 0.35 * Math.sin(Q.t * 9), k); r.armR.rotation.z = lerp(r.armR.rotation.z, 0.15, k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.5 + 0.35 * Math.sin(Q.t * 9 + 1), k * 0.9); } Q.c.position.y = 9 * k * Math.abs(Math.sin(Q.t * 6)); } }
  gate() { return this.W[this.k]; }
  stop() { return this.k > 2 ? GATES[2].s + 620 : GATES[this.k].s - NOSE; }
  // how far it ought to be by now
  want() { if (this.k > 2) return this.stop(); const S = SHARE[this.k], from = this.k ? GATES[this.k - 1].s - NOSE : RAM0; if (this.cx) return this.stop(); return lerp(from, this.stop(), clamp((this.share() - S[1]) / (S[2] - S[1]), 0, 1)); }
  get atWall() { return this.k < 3 && this.s > this.stop() - 8; }
  // how much of the wall is gone, 0 to 1
  through() { if (this.k > 2) return 1; const S = SHARE[this.k]; return clamp((this.share() - S[2]) / (KNOT[this.k] - S[2]), 0, 1); }
  drive(dt, near) { const d = this.want() - this.s, hurry = this.cx || this.k > 2 ? 2 : 1, v = near && d > 4 ? clamp(d * 0.9, Math.min(130, d * 4), MAXV * hurry) : 0; this.v += clamp(v - this.v, -dt * 800, dt * 420); if (v === 0 && this.v < 6) this.v = 0; this.s = Math.min(this.s + this.v * dt, Math.max(this.s, this.stop())); if (this.s >= this.stop() - 1) this.v = Math.min(this.v, 6); }
  run(dt) {
    const near = this.players().some((p) => Math.hypot(p.x - this.ram.position.x, p.z - this.ram.position.z) < 2900); this.wait = near ? 0 : this.wait + dt; this.drive(dt, near);
    if (this.atWall && this.k < 3) { if (!this.batter) { this.batter = true; this.hits = 0; this.cue('bat', this.k); }
      // the Blight that made the wall comes over it while it stands
      if ((this.pour = (this.pour || 1.4) - dt) <= 0) { this.pour = 2.6; const g = GATES[this.k], a = g.yaw / 57.2958, W = this.k === 2 ? 380 : g.w * 0.72; this.burst(this.size(7), this.w(g.x, g.y, 60), { rate: 26, emerge: 0.01, where: () => { const u = rnd(-W / 2, W / 2); return this.w(g.x + Math.cos(a) * u + Math.sin(a) * 260, g.y + Math.sin(a) * u - Math.cos(a) * 260, 10); }, each: (E) => { E.emerge = 0; E.pos.y += 330; E.launch(V3(Math.sin(a) * rnd(240, 460) + rnd(-90, 90), rnd(260, 420), -Math.cos(a) * rnd(240, 460))); } }); } }
    // what stands in its way goes under
    if (this.v > 60) { const [x, y, ux, uy] = ROAD.at(this.s + 420), at = this.w(x, y); for (const E of this.g.enemies) if (!E.dead && !E.isBoss && Math.hypot(E.pos.x - at.x, E.pos.z - at.z) < 130 + E.radius * 0.5 && E.pos.y - E.half < at.y + 260 && !(E.ranT > this.t)) { E.ranT = this.t + 1.2; const sd = (E.pos.x - at.x) * -uy + (E.pos.z - at.z) * ux > 0 ? 1 : -1; this.smash(E, 0.7, V3(ux, 0.3, uy)); if (!E.dead) E.applyKnock(V3(ux * 260 - uy * sd * 420, 360, uy * 260 + ux * sd * 420)); } }
  }
  cued(kind, a) {
    if (kind === 'bat') { if (!this.host) { this.batter = true; this.hits = 0; } return; }
    if (kind !== 'brk') return super.cued(kind, a); const Q = this.W[a | 0]; if (!Q || Q.broken) return; Q.broken = true; Q.t = 0; Q.open(); for (const m of Q.rest) m.visible = true; const g = this.g, at = this.w(Q.g.x, Q.g.y, 220); this.k = Q.i + 1; this.batter = false; this.sw = 0;
    for (let k = -2; k <= 2; k++) { const c = Math.cos(Q.g.yaw / 57.3), s = Math.sin(Q.g.yaw / 57.3), u = k * Q.g.w * 0.17, p = this.w(Q.g.x + c * u, Q.g.y + s * u, 150 + 60 * Math.abs(k)); g.fx.dust(p, [0.5, 0.4, 0.3], 260); this.chips(p, 9, BARK, 760, 34); } g.fx.flash(at, [1, 0.72, 0.3], 700, 0.35, true); this.loud('S_Explosion', at, 1.2, 0.6); this.loud('S_HitWall', at, 1.2, 0.45); g.shakeAt(at, 1100);
    if (this.host) { this.each(at, 520, (E) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, 1, q); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(520).add(V3(0, 420, 0))); }); if (Q.i < 2) this.reached(NAMES[Q.i]); else this.won = true; } }
  // the last of it: the barbican
  endReady() { return this.k === 2 && this.s > this.stop() - 1500; }
  cxTick() { if (this.every('in', 2.1)) this.rush(20, 8); }
  capK() { return 1.25; }
  fillK() { return 1.2; }
  crowdK() { return 1.4; }
  spawnBias(x, z) { const [lx, ly] = this.loc({ x, z }); return 0.9 * clamp((ROAD.near(lx, ly).s - this.s) / 1600, -1, 1); }

  // ---- how it looks
  place(dt) {
    const [x, y, ux, uy] = ROAD.at(this.s), a = ROAD.at(this.s + 230), b = ROAD.at(this.s - 230), za = this.gh(a[0], a[1]), zb = this.gh(b[0], b[1]), G = this.ram; G.position.copy(this.abs(x, y, (za + zb) / 2 + 2)); const yaw = Math.atan2(a[1] - b[1], a[0] - b[0]) * 57.2958, pi = Math.atan2(za - zb, 460) * 57.2958; G.quaternion.copy(R(pi, yaw, 0).quat3()); G.updateMatrixWorld(true);
    for (let i = 0; i < 3; i++) { const o = (i - 1) * 240, px = x + ux * o, py = y + uy * o, B = this.body[i].box, h = this.gh(px, py), e = 118 * (Math.abs(ux) + Math.abs(uy)); B.min.copy(this.abs(px - e, py - e, h - 30)); B.max.copy(this.abs(px + e, py + e, h + 400)); } void dt; }
  frame(dt) {
    this.wheel.rotation.z += dt * 0.32;
    if (this.host && !this.on) this.drive(dt, true);   // (NOTES 532) the level is won: it still rolls through the gate and out of the arch, and stands (run() was no longer called, and its wheels and its crew went on where they were)
    const g = this.g; if (!this.host) { const to = this.to ?? this.s, e = to - this.s; this.v += (clamp(e * 1.5, 0, 700) - this.v) * Math.min(1, dt * 5); this.s += this.v * dt; if (e < -300) this.s = to; } const mv = this.v; this.place(dt); this.roll += mv * dt / 74; for (const w of this.wheels) w.rotation.z = (w.position.z > 0 ? -1 : 1) * this.roll;
    // the log: drawn back slow, let go
    let x = 0; if (this.batter && this.k < 3) { const T = 1.25, was = this.sw; this.sw += dt / T; const p = this.sw % 1; x = p < 0.6 ? -170 * ease(p / 0.6) : p < 0.72 ? lerp(-170, 150, ((p - 0.6) / 0.12) ** 2) : lerp(150, 0, ease((p - 0.72) / 0.28)); if (Math.floor(was + 0.28) < Math.floor(this.sw + 0.28)) this.strikeWall(); } else { x = Math.sin(this.t * 2.3) * 5 * Math.min(1, mv / 150); this.sw = 0; }
    this.cheer(dt);
    this.log.position.x += (x - this.log.position.x) * (this.batter ? 1 : Math.min(1, dt * 6)); this.log.position.y = Math.abs(x) * Math.abs(x) * 0.0011;
    if (mv > 40 && Math.random() < dt * mv * 0.05) { const s = Math.random() < 0.5 ? -1 : 1, p = V3(rnd(-300, 300), 8, s * 150).applyMatrix4(this.ram.matrixWorld); g.fx.dust(p, [0.6, 0.48, 0.34], 46); } if (mv > 40 && (this.creak = (this.creak || 0) - dt) <= 0) { this.creak = rnd(1.1, 1.8); this.loud('S_Chain', this.ram.position, 0.5, rnd(0.45, 0.6)); }
    for (const Q of this.crew) { Q.t += dt; const far = Q.H.getWorldPosition(this._v || (this._v = V3())).distanceTo(g.player.pos); if (far > 4200) { Q.c.visible = false; continue; } Q.c.visible = true; this.afoot(Q.H); animateCharacter(Q.c, Q.t, mv > 20 ? Math.min(420, mv * 1.7) : 0, { preview: true, rest: true }); const r = Q.c.userData.rig; if (r && Q.hold) { r.armL.rotation.x = r.armR.rotation.x = -1.35 + 0.06 * Math.sin(Q.t * 6); r.armL.rotation.z = 0.12; r.armR.rotation.z = -0.12; r.body.rotation.x = mv > 20 ? 0.32 : 0.12; } else if (r && this.batter) { const p = this.sw % 1; r.armL.rotation.x = r.armR.rotation.x = -0.9 - 0.9 * ease(p < 0.6 ? p / 0.6 : 1 - (p - 0.6) / 0.4); } }
    for (const Q of this.W) { Q.jolt = Math.max(0, Q.jolt - dt * 3.2); if (Q.broken) { Q.t += dt; const u = ease(Q.t / 0.9); if (Q.leaves) Q.leaves.forEach((H, i) => { H.rotation.x = 0; H.rotation.y = (i ? Math.PI : 0) + (i ? 1 : -1) * 1.9 * u; }); Q.m.position.y = -760 * u * u; Q.m.rotation.x = -0.35 * u; if (Q.t > 1) Q.m.visible = false; continue; }
      const w = this.i === undefined ? 0 : 0, n = this.k === Q.i ? this.through() : 0; void w; Q.m.position.y = -Q.g.h * 0.16 * n; Q.m.rotation.x = -0.05 * n + 0.05 * Q.jolt * Math.sin(this.t * 50); Q.m.rotation.z = 0.02 * Q.jolt * Math.sin(this.t * 43); if (Q.leaves) Q.leaves.forEach((H, i) => { H.rotation.y = (i ? Math.PI : 0) + (i ? 1 : -1) * (0.1 * n + 0.06 * Q.jolt); }); }
  }
  strikeWall() { const Q = this.gate(); if (!Q) return; this.hits++; Q.jolt = 1; const g = this.g, a = Q.g.yaw / 57.2958, at = this.w(Q.g.x + Math.sin(a) * 130, Q.g.y - Math.cos(a) * 130, 170); this.loud('S_Slam', at, 1.1, 0.7); this.loud('S_HitWall', at, 1, 0.5); g.shakeAt(at, 420); g.fx.dust(at, [0.52, 0.42, 0.3], 200); this.chips(at, 10, BARK, 560, 26); if (this.host) this.each(at, 330, (E) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, 0.8, q); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(420).add(V3(0, 300, 0))); }); }
  mark() { return this.budMark() || this.ramMark(); }
  ramMark() { return this.ram.position.distanceTo(this.g.player.pos) > 1700 ? { pos: this.ram.position.clone().add(V3(0, 420, 0)), text: 'The ram' } : null; }
  panel() { return this.budPanel(); }
  extra() { return [Math.round(this.s), this.k, Math.round((this.fr || 0) * 1000), Math.round(this.v), this.wait > 2 ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.to = (+a[0] || 0) + (+a[3] || 0) * 0.15; if (this.t < 2 || Math.abs(this.to - this.s) > 1500) this.s = this.to; this.fr = (+a[2] || 0) / 1000; this.wait = a[4] ? 9 : 0; for (let i = 0; i < (a[1] | 0); i++) if (!this.W[i].broken && this.t > 1) { const Q = this.W[i]; Q.broken = true; Q.t = 2; Q.open(); Q.m.visible = false; for (const m of Q.rest) m.visible = true; this.k = Math.max(this.k, i + 1); } }
}

// ================================================================== the Broken Gate
// Three trebuchets behind you, their crews loading as the horde goes down. What they knock off the castle, and when, goes by the share
// that is down: a tower's hat, the other's, the drawbridge, and at last the gate and a whole length of the wall. Then it is all inside.
const BREAK = 0.42, STEPS = [[0.05, 'hat', 0], [0.12, 'scar', 0], [0.18, 'hat', 1], [0.24, 'scar', 1], [0.27, 'bridge', 0], [0.33, 'scar', 2], [BREAK, 'wall', 0]], FLY = 2.7;
const HITS = { hat0: [700, WALLY - 60, 2150], hat1: [-700, WALLY - 60, 2150], scar0: [-2180, WALLY - 150, 1500], scar1: [-1850, WALLY - 150, 1150], scar2: [60, WALLY - 160, 1020], bridge0: [0, MOAT[1] - 10, 1250], wall0: [-2010, WALLY - 150, 1250] };
const SIDE = [-2010, 840], MANT = [[-560, 0], [620, 260]], STONE = [[0.76, 0.7, 0.6], [0.6, 0.55, 0.47], [0.86, 0.8, 0.7]];
export class BrokenGate extends Journey {
  build() {
    this.fr = 0; this.st = 0; this.open = false; this.inside = 0; this.falling = []; this.fly = []; this.jobs = []; this.next = 3; this.nt = 0; this.jt = 4; this.ot = 1; this.my = 0; this.bounce = 0; const gz = this.gh(0, 100) - 20;
    // the battery
    this.tr = TREBS.map(([x, y], i) => { const G = new THREE.Group(); G.position.copy(this.w(x, y, 0)); G.quaternion.copy(R(0, -90 + (x + 100) / 7000 * 57.3, 0).quat3()); this.root.add(G); this.piece(C.trebFrame(), G); const A = new THREE.Group(); A.position.set(0, C.TREB_H, 0); G.add(A); this.piece(C.trebArm(), A); const S = new THREE.Group(); S.position.set(648, -6, 0); A.add(S); this.piece(C.sling(), S); const B = this.piece(C.trebBox(), G), stone = this.piece(C.shotStone(), S, 0, 0, -205, i * 70, 0.86);
      const crew = [[430, -150, 0], [330, 190, 1]].map(([u, v, k], j) => { const c = gnome(i * 2 + j), H = new THREE.Group(); H.position.set(u, 0, v); H.rotation.y = j ? 0.4 : -0.4; H.add(c); G.add(H); return { c, H, t: i * 1.3 + j * 2, k }; }); return { G, A, S, B, stone, crew, a: -0.62, t: 99, i, x, y }; });
    // the storming party, pushing its shields up the field
    this.mant = MANT.map(([x, dy], i) => { const G = new THREE.Group(); this.root.add(G); this.piece(C.mantlet(), G); if (i) this.piece(C.pennant(430, 190, C.CC.cloth, 7), G, -40, 196, 0, 0); const crew = [-110, 90].map((v, j) => { const c = gnome(i * 2 + j + 1), H = new THREE.Group(); H.position.set(-88, 0, v); H.rotation.y = Math.PI / 2; H.add(c); G.add(H); return { c, H, t: i + j * 1.7 }; }); const d = this.g.phys.addDoor(new THREE.Box3(V3(0, -9e4, 0), V3(1, -9e4 + 1, 1))); d.soft = true; this.solids.push(d); return { G, crew, x, dy, s: 0, v: 0, d }; }); this.ms = 2350; this.mv = 0;
    // the two hats
    this.hats = [700, -700].map((x, i) => { const G = new THREE.Group(); G.position.copy(this.abs(x, WALLY - 60, gz - 10 + 1500 + 104)); this.root.add(G); this.piece(C.looseHat(330, 3.2, i ? 'red' : 'teal', 1.1, i ? 2.5 : 0.5), G); const bits = new THREE.Group(); this.root.add(bits); this.piece(C.shingles(i ? 'red' : 'teal'), bits); bits.visible = false; return { G, bits, x, t: -1, i, p0: G.position.clone() }; });
    // the drawbridge, up, its chains, and the doors behind it
    this.bridge = new THREE.Group(); this.bridge.position.copy(this.abs(0, MOAT[1] + 36, 612)); this.root.add(this.bridge); this.piece(C.drawbridge(560, 800), this.bridge); this.ba = 1.5; this.bv = 0; this.bs = 0; this.chains = [-1, 1].map((s) => { const H = new THREE.Group(); H.position.copy(this.abs(s * 262, MOAT[1] + 20, gz + WALLH - 40)); H.rotation.x = Math.PI; this.root.add(H); this.piece(C.chainRun(420), H); return H; });
    this.doors = [-1, 1].map((s) => { const H = new THREE.Group(); H.position.copy(this.abs(s * 272, WALLY - 20, gz + 18)); H.rotation.y = s > 0 ? Math.PI : 0; this.root.add(H); this.piece(C.doorLeaf(272, 650), H); return H; }); this.dt0 = -1; this.jolt = 0;
    // the length of wall that comes down: twelve lumps, and what is left when they have
    this.bits = []; const cw = SIDE[1] / 4; for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const G = new THREE.Group(), x = SIDE[0] - SIDE[1] / 2 + (i + 0.5) * cw, z = gz + (k + 0.5) * WALLH / 3; G.position.copy(this.abs(x, WALLY, z)); this.root.add(G); this.piece(k < 2 ? C.chunk(cw + 2, WALLH / 3 + 2, 262, i * 3 + k) : C.cwall(Math.round(cw), Math.round(WALLH / 3), 260, i + 2), G, 0, 0, k < 2 ? 0 : -WALLH / 6); this.bits.push({ G, x, z, k, i, v: null, w: null, p0: G.position.clone() }); }
    this.left = new THREE.Group(); this.left.position.copy(this.abs(SIDE[0], WALLY, gz)); this.root.add(this.left); for (const s of [-1, 1]) { this.piece(C.cwall(230, WALLH, 256, 5 + s, 0.78), this.left, s * 330, 0, 0); this.piece(C.spill(620, 760, 330, 7 + s), this.left, s * 610, -640, -330); this.piece(C.spill(360, 420, 150, 3 + s), this.left, s * 330, 220, 10); } this.piece(C.spill(520, 900, 44, 11), this.left, 0, -300, -8); this.left.visible = false;
    // the top of the wall to either side: lengths of it that a stone takes off, one draw for all that still stand
    this.tops = TOPS.map(([x, w], i) => ({ x, w, i, on: true })); this.topM = [0, 1, 2].map((k) => { const L = this.tops.filter((q) => q.i % 3 === k), m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(...C.wallTop(280, TOPH, 260, k + 3))], this.mat(0), L.length); m.frustumCulled = false; const M = new THREE.Matrix4(), q = new THREE.Quaternion(); L.forEach((T, j) => { T.m = m; T.j = j; T.at = this.abs(T.x, WALLY, gz + WALLH - TOPH); m.setMatrixAt(j, M.compose(T.at, q, V3(T.w / 280, 1, 1))); }); this.root.add(m); return m; });
    this.lumps = [];
    this.scars = [];
    // what shuts it: the wall, the gate, the gap where the bridge is not
    this.shutW = this.wall(SIDE[0], WALLY, SIDE[1], 260, WALLH, 0); this.shutG = this.wall(0, WALLY, 540, 160, 700, 0); this.shutB = this.wall(0, MOAT[0] - 40, 680, 90, 2000, 0); { const f = this.shut(0, -690, 330, 330); const o = this.shutB; this.shutB = () => { o(); f(); }; } this.deck = this.solid(0, (MOAT[0] + MOAT[1] + 40) / 2, 290, (MOAT[1] - MOAT[0]) / 2 + 90, 60); this.deck.box.min.y = 200; this.deck.box.max.y = 621; this.deck.enabled = false; if (this.T_.deck) this.T_.deck.on = false;
    // the inner gate: the Blight's own door, which something is behind
    this.bud({ at: 0.4, p: this.abs(0, WALLY - 74, gz + 330), n: V3(0, 0.1, -1), s: 1.55, when: () => this.bs === 2, where: 'on the castle gate', then: 'Then shoot the knot on the castle gate, and the trebuchets bring it down.', ready: () => this.bs === 2, done: () => { this.st = STEPS.length; this.throw_(this.aim('wall0'), 'wall', 0); this.throw_(this.aim('scar2'), 'gate', 0); } }); this.after = 'Something is breaking through the inner gate.';
    { const G = (this.ig = new THREE.Group()); G.position.copy(this.w(0, 6070, 0)); this.root.add(G); this.igm = new THREE.Group(); G.add(this.igm); this.piece(C.rootWall(760, 640, 23), this.igm, 0, 0, -20); this.piece(C.rootPores(600, 560, 5), this.igm, 0, 0, 0, 0, 1, 1.3); this.igr = [-1, 1].map((s) => { const m = this.piece(C.rootWall(760, 640, 23, s), G, 0, 0, -20); m.visible = false; return m; }); this.shutI = this.wall(0, 6130, 640, 200, 640, 0); this.igt = -1; this.bulge = 0; }
    this.pose(0);
  }
  // ---- the host
  aim(k) { const h = HITS[k]; return this.abs(h[0], h[1], h[2]); }
  afar() { return this.open && !this.inWard(); }
  inWard() { return this.players().filter((p) => this.loc(p)[1] > 60).length; }
  run(dt) {
    const s = this.share(), g = this.g; if (this.st < STEPS.length && s >= STEPS[this.st][0] - 0.02 && STEPS[this.st][1] !== 'wall') { const [, k, a] = STEPS[this.st++]; this.throw_(this.aim(k + a), k, a); }
    // the stones in between: on the thickest of them, or on the wall
    if ((this.next -= dt) <= 0) { this.next = this.open ? 5.2 : 4.2; const B = g.boss && !g.boss.dead && g.bossSpawned ? g.boss : null; if (B && !(B.enterT > 0)) { this.next = 8.5; const v = B.vel, at = V3(B.pos.x + clamp(v.x, -260, 260) * 2.2, 0, B.pos.z + clamp(v.z, -260, 260) * 2.2); at.y = g.zoneZ(at.x, at.z); this.throw_(at, 'crowd', 0); return; } const c = this.crowd(560, 3000); if (c && Math.random() < 0.8) { let n = null, d = 1e9; for (const p of this.players()) { const q = Math.hypot(p.x - c.x, p.z - c.z); if (q < d) { d = q; n = p; } } const m = n ? clamp(d - 430, 0, 420) / Math.max(1, d) : 0, at = V3(c.x + (n ? (n.x - c.x) * m : 0), 0, c.z + (n ? (n.z - c.z) * m : 0)); at.y = g.zoneZ(at.x, at.z); this.throw_(at, 'crowd', 0); } else if (!this.open) this.atWall(); }
    // and one at the wall every so often whatever the crowd is doing: the castle comes apart a length at a time
    if (!this.open && (this.wallT = (this.wallT === undefined ? 9 : this.wallT) - dt) <= 0) { this.wallT = 9.5; this.atWall(); }
    if (!this.open) {
      this.ms = Math.max(this.ms, 0) ; const near = this.players().some((p) => p.z - this.mant[0].G.position.z > -1700), want = lerp(2350, 6900, sst(0.02, BREAK - 0.05, s)), d = want - this.ms; this.mv += (clamp(d * 0.8, 0, near ? 330 : 0) - this.mv) * Math.min(1, dt * 2.5); this.ms = Math.min(6900, this.ms + this.mv * dt);
      // off the wall and into the field
      if ((this.jt -= dt) <= 0) { this.jt = 3; const p = this.players()[0]; if (p) { const [px, py] = this.loc(p), far = py < -4200; this.burst(this.size(far ? 4 : 7), this.w(0, -1500), { rate: 16, emerge: 0.01, where: () => { let x = 0; for (let k = 0; k < 8; k++) { x = clamp(px + rnd(-1500, 1500), -4300, 4300); if (Math.abs(x) > 420) break; } return this.w(x, -1480 + rnd(-120, 40), 10); }, each: (E) => { E.emerge = 0; E.pos.y += 900; E.pos.z += 160; E.launch(V3(rnd(-120, 120), rnd(120, 300), -rnd(260, 560))); } }); } }
    } else { this.ot -= dt; if (!this.inWard()) { if (this.ot <= 0) { this.ot = 2.2; const L = [[SIDE[0], 420], [0, 420]]; for (const [x, y] of L) this.burst(this.size(5), this.w(x, y), { rate: 14, r0: 60, r1: 380, emerge: 0.3 }); } } else this.inside = Math.max(this.inside, dt + this.inside); }
  }
  // the next length of wall to go: near where a player is looking on from, a new place more often than the hole's own edge
  atWall() { const p = this.players()[0], px = p ? this.loc(p)[0] : 0, L = this.tops.filter((T) => T.on && !T.due && Math.abs(T.x) < 3900); if (!L.length) return; L.sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px)); const T = L[Math.floor(Math.random() * Math.min(7, L.length))]; T.due = true; this.throw_(V3(T.at.x, T.at.y + 120, T.at.z + 140), 'wall_', T.i); }
  throw_(at, kind, a) { const T = this.tr.reduce((p, q) => (q.t > p.t ? q : p)); T.t = Math.min(T.t, 0); this.cue('shot', [T.i, Math.round(at.x), Math.round(at.y), Math.round(at.z), kind, a]); }
  spawnBias(x, z) { const y = z - this.A.c[1], P = this.players()[0]; if (!P) return 0; const py = P.z - this.A.c[1]; return this.open ? (y > 100 ? 0.5 : -0.9) + 0.4 * clamp((y - py) / 1800, -1, 1) : 0.7 * clamp((y - py) / 1500, -1, 1); }
  endReady() { return this.open && this.inside > 6; }
  cxTick() { if (this.every('in', 2.2)) this.rush(20, 7); if (this.every('side', 3)) for (const s of [-1, 1]) this.burst(this.size(5), this.w(s * 2600, 5700), { rate: 14, r0: 60, r1: 300, emerge: 0.35 }); if (this.every('thump', 3.4)) this.cue('thump', 0); }
  // ---- everyone
  cued(kind, a) {
    if (kind === 'shot') { const [i, x, y, z, k, q] = a, T = this.tr[i | 0]; if (!T) return; T.t = 0; T.job = { to: V3(+x, +y, +z), k, q }; T.let = false; return; }
    if (kind === 'thump') { this.bulge = 1; const at = this.w(0, 6000, 200); this.loud('S_Slam', at, 1.3, 0.55); this.loud('S_HitWall', at, 1, 0.4); this.g.fx.dust(at, [0.5, 0.42, 0.32], 260); this.chips(at, 8, BARK, 600, 28); this.g.shakeAt(at, 700); return; }
    super.cued(kind, a);
  }
  land(J) {
    const g = this.g, at = J.to, k = J.k, wall = k !== 'crowd'; this.loud('S_Explosion', at, wall ? 1.1 : 0.9, wall ? 0.5 : 0.75); this.loud('S_HitWall', at, 1.1, 0.5); g.shakeAt(at, wall ? 700 : 520); g.fx.dust(at, [0.62, 0.55, 0.44], wall ? 330 : 240); this.chips(at, wall ? 16 : 9, STONE, wall ? 760 : 520, wall ? 40 : 28);
    if (k === 'crowd') { g.fx.dust(at.clone().add(V3(0, 60, 0)), [0.46, 0.37, 0.27], 200); if (this.host) this.each(at, 330, (E, d) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, d < 240 ? 1 : 0.7, q); if (E.isBoss && !E.dead) doorHurt(E, E.maxHealth * 0.075); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(420).add(V3(0, 380, 0))); }); return; }
    if (k === 'hat') { const H = this.hats[J.q | 0]; if (H && H.t < 0) { H.t = 0; this.reachedSoft(); } } else if (k === 'wall_') this.topOff(J.q | 0); else if (k === 'scar') { const [x] = this.loc(at); if (J.q < 2) this.lumpOff(x); if (Math.abs(x) >= 460) { const m = this.piece(C.scar(150, this.scars.length + 1), this.root, x, 0, 0); m.position.copy(this.abs(x, WALLY - 141, at.y - 330)); this.scars.push(m); m.userData.x = x; } }
    else if (k === 'bridge') this.dropBridge(); else if (k === 'gate') this.burstDoors(); else if (k === 'wall') this.dropWall();
  }
  // a length of the wall's top: off, with the one beside it now and then, and down the front in lumps
  topOff(i, now = false) { const T = this.tops[i]; if (!T || !T.on) return; T.on = false; T.m.setMatrixAt(T.j, new THREE.Matrix4().makeScale(0, 0, 0)); T.m.instanceMatrix.needsUpdate = true; if (now) return;
    for (const s of [-1, 1]) this.lump(T.at.clone().add(V3(s * T.w * 0.24, 120, 0)), V3(s * rnd(20, 90), rnd(60, 190), rnd(-330, -210)), T.w * 0.46, i * 2 + (s > 0 ? 1 : 0), 1); this.chips(T.at.clone().add(V3(0, 170, -150)), 14, STONE, 700, 44); this.g.fx.dust(T.at.clone().add(V3(0, 90, -120)), [0.66, 0.6, 0.5], 360); }
  lump(at, v, w, seed, k) { const G = new THREE.Group(); G.position.copy(at); this.root.add(G); this.piece(C.chunk(130, k ? 210 : 330, 240, seed % 5), G, 0, 0, 0); G.scale.x = w / 130; this.lumps.push({ G, v, w: V3(-rnd(0.7, 1.6), rnd(-0.4, 0.4), rnd(-0.7, 0.7)), t: 0 }); }
  // one of the lumps of the length that is going to fall goes early
  lumpOff(x) { let b = null, d = 1e9; for (const B of this.bits) { if (B.k !== 2 || !B.G.visible || B.v) continue; const q = Math.abs(B.x - x); if (q < d) { d = q; b = B; } } if (!b || this.open) return; b.G.visible = false; b.gone = true; const p = b.G.position; for (const s of [-1, 1]) this.lump(p.clone().add(V3(s * 50, 0, 0)), V3(s * rnd(30, 90), rnd(40, 160), rnd(-300, -200)), 100, 40 + b.i * 2 + (s > 0 ? 1 : 0), 0); this.chips(p.clone().add(V3(0, 100, -150)), 12, STONE, 720, 44); }
  reachedSoft() { this.g.audio.play('S_Win', 0.4); }
  dropBridge(now = false) { if (this.bs) return; this.bs = 1; this.bv = 0.1; if (now) { this.ba = 0; this.bs = 2; } }
  burstDoors(now = false) { if (this.dt0 >= 0) return; this.dt0 = now ? 9 : 0; if (!now) for (let i = 0; i < 3; i++) { const p = this.w(rnd(-200, 200), WALLY - 100, 150 + i * 180); this.g.fx.dust(p, [0.5, 0.4, 0.3], 260); this.chips(p, 9, [[0.54, 0.38, 0.25], [0.64, 0.46, 0.3], [0.35, 0.3, 0.27]], 760, 40); } this.dropBridge(now); this.shutG(); this.shutB(); this.deck.enabled = true; if (this.T_.deck) this.T_.deck.on = true; }
  dropWall(now = false) {
    if (this.open) return; this.open = true; this.wt = now ? 9 : 0; this.shutW(); this.burstDoors(now); this.left.visible = true; for (const s of [-1, 1]) this.wall(SIDE[0] + s * 345, WALLY, 200, 250, 700, 0); for (const m of this.scars) if (Math.abs(m.userData.x - SIDE[0]) < 480) m.visible = false; const g = this.g;
    for (const B of this.bits) { if (now || B.gone) { B.G.visible = false; continue; } const u = (B.i - 1.5) / 1.5; B.v = V3(u * 120 + rnd(-40, 40), B.k ? 90 + 110 * B.k : -40, -(140 + 210 * B.k + rnd(0, 80))); B.w = V3(-(0.4 + 0.5 * B.k + rnd(0, 0.4)), rnd(-0.3, 0.3), rnd(-0.4, 0.4)); B.d = 0.1 * (2 - B.k) + 0.09 * B.i; } if (now) return;
    for (let i = 0; i < 7; i++) { const p = this.w(SIDE[0] + (i - 3) * 140, WALLY - 160, 60 + 130 * (i % 4)); g.fx.dust(p, [0.66, 0.6, 0.5], 420); this.chips(p, 10, STONE, 820, 46); } const at = this.w(SIDE[0], WALLY - 200, 200); g.fx.flash(at, [1, 0.8, 0.5], 800, 0.3, true); this.loud('S_Explosion', at, 1.4, 0.4); this.loud('S_Slam', at, 1.3, 0.5); g.shakeAt(at, 1500);
    if (this.host) { this.each(at, 760, (E) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, 1, q); }); this.reached('The gate is down. Storm the castle!'); } else this.cue_ = 1;
  }
  // ---- how it looks
  pose() { const l = this.ms; for (const M of this.mant) { const [x, y, ux, uy] = WAY.at(l + M.dy), nx = -uy, ny = ux, X = x - nx * M.x, Y = y - ny * M.x; const a = this.gh(X + ux * 40, Y + uy * 40), b = this.gh(X - ux * 110, Y - uy * 110); const hi = Math.max(this.gh(X + nx * 170, Y + ny * 170), this.gh(X - nx * 170, Y - ny * 170), a, b); M.G.position.copy(this.abs(X, Y, Math.max((a + b) / 2, hi - 34))); M.G.quaternion.copy(R(Math.atan2(a - b, 150) * 57.3, Math.atan2(uy, ux) * 57.3, 0).quat3()); M.d.box.min.copy(this.abs(X - 190, Y - 24, a - 20)); M.d.box.max.copy(this.abs(X + 190, Y + 24, a + 215)); } }
  gnomes(L, dt, fn) { const p = this.g.player.pos; for (const Q of L) { Q.t += dt; const far = Q.H.getWorldPosition(this._v || (this._v = V3())).distanceTo(p); Q.c.visible = far < 3600; if (Q.c.visible) { this.afoot(Q.H); fn(Q, Q.c.userData.rig); } } }
  frame(dt) {
    const g = this.g, fx = g.fx; if (!this.host && this.mto !== undefined) { this.mv = clamp((this.mto - this.ms) * 1.2, 0, 700); this.ms += this.mv * dt; if (this.mto - this.ms > 1500) this.ms = this.mto; } if (this.host && (this.open || !this.on) && this.mv > 0) { this.mv = Math.max(0, this.mv - dt * 420); this.ms = Math.min(6900, this.ms + this.mv * dt); }   /* they come to a stand (NOTES 532) */ this.pose();
    // the battery: hauled down slow, let go, the stone away at the top of the swing
    for (const T of this.tr) { T.t += dt; const t = T.t, REST = -0.62, TOP = 1.95; let a; if (t < 0.62) a = REST + (TOP - REST) * (t / 0.62) ** 2.2; else if (t < 2.6) { const u = t - 0.62; a = TOP + 0.34 * Math.exp(-u * 1.5) * Math.sin(u * 5.2); } else a = lerp(TOP, REST, ease(clamp((t - 2.6) / 1.5, 0, 1))); T.a = a; T.A.rotation.z = a; T.S.rotation.z = t < 0.62 ? -a - (t / 0.62) * 0.5 - 0.1 : -a + 0.3 * Math.exp(-(t - 0.62)) * Math.sin((t - 0.62) * 4); T.B.position.set(-230 * Math.cos(a), C.TREB_H - 230 * Math.sin(a), 0); T.B.rotation.z = 0.2 * Math.exp(-Math.max(0, t - 0.5)) * Math.sin(t * 5) * (t < 5 ? 1 : 0);
      if (!T.let && T.job && t >= 0.5) { T.let = true; T.stone.visible = false; const p = T.S.getWorldPosition(V3()).add(V3(0, -60, 0)); this.shoot(p, T.job); this.loud('S_Slam', T.G.position, 0.9, 0.8); this.loud('S_Chain', T.G.position, 0.8, 0.5); fx.dust(T.G.position.clone().add(V3(0, 30, 0)), [0.6, 0.48, 0.34], 170); } if (t > 4) T.stone.visible = true;
      const busy = t < 4.1; this.gnomes(T.crew, dt, (Q, r) => { animateCharacter(Q.c, Q.t, 0, { preview: true, rest: true }); if (!r) return; const k = t < 1.4 ? sst(0, 0.25, t) * (1 - sst(1, 1.4, t)) : 0; if (k > 0) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.8 + 0.2 * Math.sin(Q.t * 11), k); r.armL.rotation.x = lerp(r.armL.rotation.x, Q.k ? -2.6 : -0.6, k); } else if (busy) { const w = Q.t * 5; r.armR.rotation.x = -1.1 + 0.5 * Math.sin(w); r.armL.rotation.x = -1.1 + 0.5 * Math.cos(w); r.body.rotation.x = 0.16 + 0.08 * Math.sin(w); } }); }
    // the stones in the air
    for (const J of this.fly) { J.t += dt; const u = Math.min(1, J.t / FLY), p = J.m.position; p.lerpVectors(J.from, J.to, u); p.y += 4 * J.H * u * (1 - u); J.m.rotation.x += dt * 3.1; J.m.rotation.z += dt * 2.2; if ((J.d = (J.d || 0) - dt) <= 0) { J.d = 0.05; fx.puff(p.clone(), [0.7, 0.62, 0.5, 0.5], 60, 0.7, V3(0, 20, 0)); } if (u >= 1) { J.m.visible = false; J.done = true; this.land(J); } } if (this.fly.some((J) => J.done)) { for (const J of this.fly) if (J.done) this.spare.push(J.m); this.fly = this.fly.filter((J) => !J.done); }
    // the hats
    for (const H of this.hats) if (H.t >= 0 && H.t < 6) { H.t += dt; const s = H.x > 0 ? 1 : -1, back = H.i ? -1 : 1, t = H.t, tz = H.i ? 1750 : -1500, tx = H.x + s * (H.i ? 620 : 200), D = 2.1, u = Math.min(1, t / D), end = this.w(tx, tz, 196); H.G.position.set(lerp(H.p0.x, end.x, u), H.p0.y + (end.y - H.p0.y) * u * u + 620 * u * (1 - u), lerp(H.p0.z, end.z, u)); H.G.rotation.set(back * (-1.95 * sst(0, 1, u) - 0.5 * Math.sin(u * 3.14)), 0, s * 0.5 * u); if (u >= 1 && !H.down) { H.down = true; const p = this.w(tx, tz, 40); this.loud('S_Slam', p, 1.2, 0.6); fx.dust(p, [0.6, 0.5, 0.36], 420); this.chips(p, 12, H.i ? [[0.72, 0.24, 0.18], [0.8, 0.34, 0.24]] : [[0.12, 0.5, 0.44], [0.16, 0.6, 0.5]], 640, 34); g.shakeAt(p, 900); H.at = [tx, tz]; H.bits.position.copy(this.w(tx, tz, 0)); if (this.host) this.each(p, 420, (E) => this.smash(E, 1)); } 
      // (NOTES 451) and it goes to pieces where it lands: folds in on itself in its own dust, and only loose shingles are left lying, nothing to walk round
      if (H.down) { const k = clamp((t - D) / 0.85, 0, 1); H.G.scale.set(1 + 0.22 * k, 1 + 0.22 * k, 1 - 0.55 * k); H.G.position.y = end.y - 620 * k * k; H.G.rotation.x += dt * 0.25 * (1 - k); if ((H.pf = (H.pf || 0) - dt) <= 0 && k < 1) { H.pf = 0.09; const a = Math.random() * TAU, p = this.w(H.at[0] + Math.cos(a) * 330, H.at[1] + Math.sin(a) * 330, 60 + 160 * (1 - k)); fx.dust(p, [0.62, 0.53, 0.42], 230); this.chips(p, 5, H.i ? [[0.72, 0.24, 0.18], [0.8, 0.34, 0.24], [0.94, 0.9, 0.8]] : [[0.12, 0.5, 0.44], [0.16, 0.6, 0.5], [0.94, 0.9, 0.8]], 480, 30); } H.bits.visible = true; H.bits.scale.setScalar(0.4 + 0.6 * k); if (k >= 1) H.G.visible = false; } }
    // what has come off the wall: down into the moat, or onto its bank
    for (const Q of this.lumps) { Q.t += dt; Q.v.y -= 980 * dt; const p = Q.G.position; p.addScaledVector(Q.v, dt); Q.G.rotation.x += Q.w.x * dt; Q.G.rotation.y += Q.w.y * dt; Q.G.rotation.z += Q.w.z * dt; const gy = Math.max(this.T_.H(p.x, p.z), 330); if (p.y < gy + 40 && !Q.hit) { Q.hit = true; const wet = gy <= 331, at = V3(p.x, gy + 20, p.z); fx.dust(at, wet ? [0.6, 0.72, 0.7] : [0.6, 0.52, 0.42], 280); this.chips(at, 6, wet ? [[0.55, 0.7, 0.68], [0.7, 0.8, 0.78]] : STONE, 520, 30); this.loud('S_Slam', at, 0.9, rnd(0.55, 0.75)); g.shakeAt(at, 480); } if (Q.hit) { Q.v.multiplyScalar(Math.max(0, 1 - 9 * dt)); Q.v.y = -110; } if (p.y < gy - 210 || Q.t > 9) { this.root.remove(Q.G); Q.done = true; } } if (this.lumps.length && this.lumps.some((q) => q.done)) this.lumps = this.lumps.filter((q) => !q.done);
    // the bridge. (NOTES 468) once it is down you can walk out on it, up to the doors
    if (this.bs === 2 && !this.cross) { this.cross = true; this.shutB(); this.deck.enabled = true; if (this.T_.deck) this.T_.deck.on = true; }
    if (this.bs === 1) { this.bv += dt * 1.9 * Math.max(0.15, Math.cos(this.ba)); this.ba -= this.bv * dt; if (this.ba <= 0) { this.ba = 0; if (!this.bh || this.bh < 2) { this.bh = (this.bh || 0) + 1; const v = this.bv; this.bv = -v * 0.16; if (this.bh === 1) { const p = this.w(0, MOAT[0], 20); this.loud('S_Slam', p, 1.4, 0.45); this.loud('S_Chain', p, 1, 0.5); fx.dust(p, [0.6, 0.5, 0.38], 420); g.shakeAt(p, 1200); if (this.host) this.each(p, 420, (E) => this.smash(E, 1)); } } else this.bs = 2; } } this.bridge.rotation.x = this.ba; for (const H of this.chains) H.rotation.z = this.bs ? 0.12 * Math.sin(this.t * 1.7 + H.position.x) : 0;
    // the doors, and the wall
    if (this.dt0 >= 0) { this.dt0 += dt; const u = ease(clamp(this.dt0 / 0.8, 0, 1)); this.doors.forEach((H, i) => { H.rotation.y = (i ? Math.PI : 0) + (i ? 1 : -1) * 1.75 * u; H.rotation.z = (i ? 1 : -1) * 0.07 * u; }); }
    if (this.wt !== undefined && this.wt < 5) { this.wt += dt; for (const B of this.bits) { if (!B.v || !B.G.visible) continue; if ((B.d -= dt) > 0) continue; B.v.y -= 900 * dt; B.G.position.addScaledVector(B.v, dt); B.G.rotation.x += B.w.x * dt; B.G.rotation.y += B.w.y * dt; B.G.rotation.z += B.w.z * dt; const gy = 480 - 90 * B.k; if (B.G.position.y < gy) { B.G.visible = false; fx.dust(B.G.position.clone().setY(640), [0.66, 0.6, 0.5], 330); this.chips(B.G.position.clone().setY(660), 5, STONE, 520, 40); if (B.k === 2 && B.i % 2) { this.loud('S_Slam', B.G.position, 1.1, rnd(0.45, 0.6)); g.shakeAt(B.G.position, 700); } } } }
    if (this.bulge > 0) this.bulge = Math.max(0, this.bulge - dt * 2.4); this.roots(dt);
    // the party
    for (const M of this.mant) this.gnomes(M.crew, dt, (Q, r) => { const run = this.mv > 20; animateCharacter(Q.c, Q.t, run ? Math.min(420, this.mv * 1.6) : 0, { preview: true, rest: true }); if (!r) return; if (this.open) { const k = sst(0.1, 0.5, Math.sin(Q.t * 0.7)); r.armR.rotation.x = lerp(r.armR.rotation.x, -2.7 + 0.35 * Math.sin(Q.t * 9), k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.5 + 0.35 * Math.sin(Q.t * 9 + 1), k); } else { r.armL.rotation.x = r.armR.rotation.x = -1.35 + 0.05 * Math.sin(Q.t * 6); r.body.rotation.x = run ? 0.3 : 0.1; } });
  }
  // the inner gate: thumped from behind while the last of them come, and thrown open by the one behind it
  roots(dt) { const g = this.g, m = this.igm; if (this.igt >= 0) { this.igt += dt; const u = ease(this.igt / 0.8); m.position.y = -720 * u * u; m.rotation.x = -0.5 * u; if (this.igt > 1) m.visible = false; return; }
    m.rotation.x = -0.07 * this.bulge * (0.6 + 0.4 * Math.sin(this.t * 48)); m.position.z = -26 * this.bulge; if (g.boss && !g.boss.dead) this.burstGate(); }
  // where a player would be (tests), and how far along it is
  get k() { return this.st + (this.inside > 0 ? 1 : 0); }
  bot() { const g = this.g, p = this.loc(g.player.pos); if (g.boss && !g.boss.dead) return g.boss.pos; if (!this.open) return this.mant[0].G.position; if (p[1] < -200) return this.w(p[1] < -1500 ? SIDE[0] : SIDE[0], p[1] < -1500 ? -1400 : 600); return this.w(0, 700 + 4300 * clamp((this.share() - BREAK) / (0.8 - BREAK), 0, 1)); }
  // the host asks where the boss comes in: from behind the inner gate, which it goes through
  bossIn() { this.burstGate(); return this.w(0, 6260, 4); }
  burstGate() { if (this.igt >= 0) return; this.igt = 0; this.shutI(); for (const m of this.igr) m.visible = true; const at = this.w(0, 5980, 240), g = this.g; for (let k = -2; k <= 2; k++) { const p = this.w(k * 120, 5960, 160 + 70 * Math.abs(k)); g.fx.dust(p, [0.5, 0.4, 0.3], 300); this.chips(p, 10, BARK, 820, 38); } g.fx.flash(at, [1, 0.72, 0.3], 700, 0.35, true); this.loud('S_Explosion', at, 1.3, 0.5); this.loud('S_HitWall', at, 1.2, 0.45); g.shakeAt(at, 1300); }
  shoot(from, job) { this.spare = this.spare || []; const m = this.spare.pop() || this.piece(C.shotStone(), this.root); m.visible = true; m.position.copy(from); const d = from.distanceTo(job.to); this.fly.push({ m, from, to: job.to, k: job.k, q: job.q, t: 0, H: 500 + d * 0.11 }); }
  mark() { const p = this.g.player.pos, [px, py] = this.loc(p), k = this.budMark(); if (k) return k; if (this.open) { if (py > 0) return null; const a = Math.hypot(px - SIDE[0], py) < Math.hypot(px, py) ? [SIDE[0], 0] : [0, 0]; return { pos: this.w(a[0], a[1], 330), at: this.w(a[0], 800), text: 'Into the castle' }; } const M = this.mant[0].G.position; return M.z - p.z > 1500 ? { pos: M.clone().add(V3(0, 330, 0)), text: 'The front line' } : null; }
  panel() {
    if (this.open) return this.loc(this.g.player.pos)[1] < 0 ? { title: 'GOAL', text: 'Get into the castle', prog: '', frac: 0, how: 'Go through the gate or the hole in the wall.' } : this.budPanel();
    return this.budNow ? this.budPanel() : { title: 'GOAL', text: 'The gate is coming down', prog: '', frac: 1, how: 'The trebuchets have it. Stand clear.' };
  }
  extra() { return [this.st, Math.round((this.fr || 0) * 1000), this.open ? 1 : 0, this.bs ? 1 : 0, Math.round(this.ms), this.tops.map((T) => (T.on ? 1 : 0)).join('')]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.fr = (+a[1] || 0) / 1000; this.mto = +a[4] || 0; if (this.t < 2) this.ms = this.mto; if (a[2] && !this.open && (this.t < 3 || (this.lateW = (this.lateW || 0) + 1) > 12)) this.dropWall(true); if (a[3] && !this.bs && this.t < 3) this.dropBridge(true);
    // what had come off before you got here
    if (this.t < 3) { const q = String(a[5] || ''); for (let i = 0; i < q.length; i++) if (q[i] === '0') this.topOff(i, true); for (let i = 0; i < (a[0] | 0) && i < STEPS.length; i++) if (STEPS[i][1] === 'hat') { const H = this.hats[STEPS[i][2]]; if (H.t < 0) { H.t = 9; H.G.visible = false; } } } }
}

// ================================================================== the Lower Wards
// Three wards, one above the other. In each the banner climbs its mast by the share of the horde that is down; at the top the ward is
// taken: the knot of root that held it dies, lamps and windows light, flags run out over the streets, folk come to their doors, and the
// next gate goes up. The people behind the shutters help as they can (pots), and what is taken is held: archers on the gate you came
// through, and by the third ward a ballista.
const TOOK = ['The Market Ward is ours', 'The Smiths’ Ward is ours', 'The Chapel Ward is ours'], POT = 0.85;
const YARDH = 900;   // where a banner that is all the way up hangs
export class LowerWards extends Journey {
  build() {
    this.fr = 0; this.k = 0; this.ours = [false, false, false]; this.up = [0, 0, 0]; this.tt = [-1, -1, -1]; this.pots = []; this.arrows = []; this.bolts = []; this.nextPot = 5; this.nextBolt = 6; this.late = 0; this.spareP = []; this.spareA = [];
    const lamps = [];
    this.wards = WARD.map((W, i) => {
      const [x, y] = W.sq, Q = { W, i, x, y }, G = new THREE.Group(); G.position.copy(this.w(x, y, 0)); G.rotation.y = [1.35, 2.25, 0.95][i]; this.root.add(G); this.piece(W_.mast(), G); Q.G = G;
      Q.b = new THREE.Group(); G.add(Q.b); this.piece(W_.greatBanner(430, 620, [C.CC.cloth, C.CC.teal, 0x35608e][i], i + 1), Q.b, 0, 0, 0); Q.b.position.set(40, 150, 0);
      Q.kn = new THREE.Group(); G.add(Q.kn); this.piece(W_.rootKnot(i + 1), Q.kn); this.piece(W_.knotGlow(i + 1), Q.kn, 0, 0, 0, 0, 1, 1.3); this.solid(x, y, 120, 120, 300);
      // what comes on when it is taken: light in the windows and the lamps, flags across the streets
      const Hs = HOUSES.filter((q) => q.k === i); Q.houses = Hs; const at = (q) => [q.x, q.y, this.gh(q.x, q.y) - 6, q.yaw, q.w, q.d, q.fl, q.seed]; Q.on = new THREE.Group(); Q.on.visible = false; this.root.add(Q.on); const o = V3(this.A.c[0], 0, this.A.c[1]); const hold = new THREE.Group(); hold.position.copy(o); Q.on.add(hold); this.piece(W_.windowLight('w' + i, Hs.map(at)), hold, 0, 0, 0, 0, 1, 1.15); if (i === 2) { const c = new THREE.Group(); c.position.copy(this.w(WAX(2300, 5450), WAY_(5450), 0)); c.quaternion.copy(R(0, 180, 0).quat3()); Q.on.add(c); this.piece(W_.chapelGlow(), c, 0, 0, 0, 0, 1, 1.1); }
      this.piece(['wlampg' + i, shape((g) => { LAMPS[i].forEach(([a, b], n) => { const m = g.n; C.wayGlowInto(g); g.place(m, { x: a, y: b, z: this.gh(a, b), yaw: n * 97 }); }); })], hold, 0, 0, 0, 0, 1, 1.25);
      const top = (q, s) => { const D = W_.houseDims(q.w, q.d, q.fl), a = q.yaw / 57.2958; return [q.x + Math.cos(a) * (q.d / 2 + 60) - Math.sin(a) * s * q.w * 0.3, q.y + Math.sin(a) * (q.d / 2 + 60) + Math.cos(a) * s * q.w * 0.3, this.gh(q.x, q.y) + D.eave - 20]; }, mz = this.gh(x, y) + 800, L = Hs.map((q) => ({ q, d: Math.hypot(q.x - x, q.y - y) })).sort((a, b) => a.d - b.d).slice(0, 9).map(({ q }, n) => [top(q, n % 2 ? 0.5 : -0.5), [x, y, mz]]); Q.fl = new THREE.Group(); Q.fl.position.copy(V3(this.A.c[0] + x, mz, this.A.c[1] + y)); Q.on.add(Q.fl); this.piece([W_.bunting('w' + i, L)[0], shape((g) => { const b = g.n; W_.buntingInto(g, L); g.map(b, ([p, r, z]) => [p - x, r - y, z - mz]); })], Q.fl);
      LAMPS[i].forEach(([a, b], n) => { const an = n * 97 / 57.2958; lamps.push({ i, p: this.w(a + Math.cos(an) * 82, b + Math.sin(an) * 82, 200) }); });
      // the folk, who come to their doors
      Q.folk = Hs.filter((_, n) => n % 3 === 1).slice(0, 5).map((q, n) => { const c = gnome(n + i * 2), H = new THREE.Group(), a = q.yaw / 57.2958, dy = q.w * 0.2 * (n % 2 ? 1 : -1); H.position.copy(this.w(q.x + Math.cos(a) * (q.d / 2 + 90) - Math.sin(a) * dy, q.y + Math.sin(a) * (q.d / 2 + 90) + Math.cos(a) * dy)); H.rotation.y = Math.atan2(x - q.x, y - q.y); H.add(c); H.visible = false; this.root.add(H); return { c, H, t: n * 2.1 }; });
      return Q; });
    this.lamps = lamps;
    // the gates between the wards: a grille each, and who mans them once they are open
    this.gates = [0, 1].map((i) => { const [x, y] = WARD[i].gate, H = new THREE.Group(); H.position.copy(this.w(x, y + 10, 0)); this.root.add(H); const m = this.piece(portcullis(660, 600), H); m.position.y = 0; const shutG = this.wall(x, y, 680, 150, 700, 0); const zT = WARD[i].z1 - 20 + GH + 10; const men = [-250, 250].map((u, n) => { const c = gnome(n + i * 2 + 1), G = new THREE.Group(); G.position.copy(this.abs(x + u, y + 40, zT)); G.add(c); G.visible = false; this.root.add(G); return { c, H: G, t: n * 1.3, cd: 1.5 + n * 1.4, yaw: 0 }; }); return { H, shutG, t: -1, men, i, x, y, zT }; });
    { const Gt = this.gates[1], G = new THREE.Group(); G.position.copy(this.abs(Gt.x, Gt.y + 30, Gt.zT)); this.root.add(G); this.bal = new THREE.Group(); G.add(this.bal); this.piece(W_.ballista(), this.bal); G.visible = false; this.balG = G; this.balYaw = Math.PI / 2; this.recoil = 0; }
    (this.off = this.off || []).push(() => { const w = this.g.world; if (w && w.lights) w.lights = w.lights.filter((q) => !q.rule); }); this.lit_ = [false, false, false];
    this.wards.forEach((Q, i) => this.bud({ at: [0.3, 0.62, 0.94][i], last: i === 2, p: this.w(Q.x, Q.y - 205, 118), n: V3(0, 0.62, -0.78), s: 1.4, where: 'at the foot of the banner', then: `Then shoot the knot that holds down the banner of ${WARD[i].name}.`, ready: () => this.players().some((p) => this.wardOf(p) >= i), done: () => this.cue('take', i) })); this.after = 'The town is ours.';
    this.spot = this.wards[0]; this.place_();
  }
  // ---- the host
  afar() { return this.k > 0 && !this.players().some((p) => this.wardOf(p) >= this.k); }
  wardOf(p) { const y = this.loc(p)[1]; return y < WARD[0].gate[1] ? 0 : y < WARD[1].gate[1] ? 1 : 2; }
  run(dt) {
    const P = this.players(); if (!P.length) return; const w = Math.min(this.k, Math.max(...P.map((p) => this.wardOf(p))));
    // up the hill: what is waiting past an open gate comes down the street to meet you
    if (this.k && w < this.k && (this.pour = (this.pour || 0.6) - dt) <= 0) { this.pour = 2.4; const [gx, gy] = WARD[this.k - 1].gate; this.burst(this.size(7), this.w(gx, gy + RUN + 260), { rate: 16, r0: 40, r1: 340, emerge: 0.25 }); }
    // out of the windows
    if ((this.nextPot -= dt) <= 0) { this.nextPot = 4.2; const Q = this.wards[w]; let best = null, bn = 1; for (let t = 0; t < 7; t++) { const q = Q.houses[Math.floor(Math.random() * Q.houses.length)], a = q.yaw / 57.2958, fx = q.x + Math.cos(a) * (q.d / 2 + 250), fy = q.y + Math.sin(a) * (q.d / 2 + 250), at = this.w(fx, fy); if (!P.some((p) => Math.hypot(p.x - at.x, p.z - at.z) < 2800)) continue; let n = 0, m = null; for (const E of this.g.enemies) if (!E.dead && !E.isBoss && E.ai !== 'Flyer' && !(E.emerge > 0.2) && Math.hypot(E.pos.x - at.x, E.pos.z - at.z) < 420) { n++; m = E; } if (n > bn) { bn = n; best = [HOUSES.indexOf(q), m]; } } if (best) { const E = best[1], p = E.pos.clone().addScaledVector(V3(E.vel.x, 0, E.vel.z), POT * 0.8); this.cue('pot', [best[0], Math.round(p.x), Math.round(p.z), Math.floor(Math.random() * 99)]); } }
    // the gates that are held
    for (const Gt of this.gates) if (Gt.t > 1.5) Gt.men.forEach((m, n) => { if ((m.cd -= dt) > 0) return; m.cd = 2.2; const from = m.H.position, L = this.g.enemies.filter((E) => !E.dead && !E.isBoss && !(E.emerge > 0.2) && Math.hypot(E.pos.x - from.x, E.pos.z - from.z) < 3000 && E.pos.z > from.z + 250); if (!L.length) return; const E = L[Math.floor(Math.random() * L.length)]; m.cd = 6.5; this.cue('arw', [Gt.i, n, E.id]); });
    if (this.k === 2 && this.gates[1].t > 3 && (this.nextBolt -= dt) <= 0) { this.nextBolt = 9; const c = this.crowd(300, 3600); if (c && c.z > this.balG.position.z + 500) this.cue('bolt', [Math.round(c.x), Math.round(c.y), Math.round(c.z)]); else this.nextBolt = 1.5; }
  }
  spawnBias(x, z) { const y = z - this.A.c[1], w = y < WARD[0].gate[1] ? 0 : y < WARD[1].gate[1] ? 1 : 2; return w === this.k ? 0.5 : w < this.k ? -1.1 : 0; }
  endReady() { return this.k === 2 && this.players().some((p) => this.wardOf(p) === 2); }
  cxTick() { if (this.every('in', 2.1)) this.rush(20, 7); if (this.every('side', 3.1)) for (const x of [-1330, 1330]) this.burst(this.size(5), this.w(x, WAY_(6900)), { rate: 14, r0: 60, r1: 320, emerge: 0.35 }); }
  // ---- everyone
  cued(kind, a) {
    if (kind === 'take') return this.take(a | 0); if (kind === 'pot') { const q = HOUSES[a[0] | 0]; if (!q) return; const L = W_.houseWindows(q.w, q.d, q.fl, q.seed), n = q.fl * (q.w > 440 ? 3 : 2), W = L[(a[3] | 0) % n], an = q.yaw / 57.2958, c = Math.cos(an), s = Math.sin(an), x = W[0] + 34, from = this.abs(q.x + c * x - s * W[1], q.y + s * x + c * W[1], this.gh(q.x, q.y) + W[2] + 34), to = V3(+a[1], this.g.zoneZ(+a[1], +a[2]), +a[2]), m = this.spareP.pop() || this.piece(W_.flowerPotFull(), this.root); m.visible = true; m.position.copy(from); this.pots.push({ m, from, to, t: 0 }); this.loud('S_Dash', from, 0.4, 1.5); return; }
    if (kind === 'arw') { const Gt = this.gates[a[0] | 0], M = Gt && Gt.men[a[1] | 0], E = this.g.enemies.find((e) => e.id === a[2] && !e.dead); if (!M || !E) return; M.shot = 0.5; M.yaw = Math.atan2(E.pos.x - M.H.position.x, E.pos.z - M.H.position.z); const m = this.spareA.pop() || this.piece(W_.arrow(), this.root); m.visible = true; const from = M.H.position.clone().add(V3(Math.sin(M.yaw) * 50, 105, Math.cos(M.yaw) * 50)); this.arrows.push({ m, from, E, to: E.pos.clone(), t: 0, d: Math.max(0.25, from.distanceTo(E.pos) / 3400) }); this.loud('S_Dash', from, 0.5, 1.9); return; }
    if (kind === 'bolt') { const to = V3(+a[0], +a[1], +a[2]), from = this.balG.position.clone().add(V3(0, 158, 0)); this.balWant = Math.atan2(to.z - from.z, to.x - from.x); this.aimB = { to, t: 0 }; return; }
    super.cued(kind, a);
  }
  take(i, now = false) {
    if (this.ours[i]) return; this.ours[i] = true; if (now) this.up[i] = 1; this.tt[i] = now ? 9 : 0; this.k = Math.min(2, i + 1); this.pour = 0.6; const Q = this.wards[i], g = this.g; Q.on.visible = true; for (const f of Q.folk) f.H.visible = true; if (i < 2) { const Gt = this.gates[i]; Gt.t = now ? 9 : 0; Gt.shutG(); for (const m of Gt.men) m.H.visible = true; if (i === 1) this.balG.visible = true; }
    if (now) return; const at = this.w(Q.x, Q.y, 160); for (let n = 0; n < 6; n++) { const a = n / 6 * TAU, p = at.clone().add(V3(Math.cos(a) * 150, rnd(-60, 120), Math.sin(a) * 150)); g.fx.dust(p, [0.46, 0.36, 0.27], 230); this.chips(p, 7, BARK, 640, 32); } g.fx.flash(at, [1, 0.8, 0.4], 800, 0.4, true); this.loud('S_Explosion', at, 0.9, 0.7); g.audio.play('S_Bell', 0.7); g.audio.play('S_Phase', 0.4); if (this.host) this.each(at, 700, (E) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, 1, q); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(480).add(V3(0, 380, 0))); }); if (i < 2) this.reached(TOOK[i]); else this.cue_ || this.g.banner(TOOK[2].toUpperCase(), [1, 0.82, 0.4], 3);
  }
  // ---- how it looks
  place_() { for (const Q of this.wards) Q.b.position.y = 150 + (YARDH + 40 - 150) * this.up[Q.i]; }
  frame(dt) {
    const g = this.g, fx = g.fx, T = this.t;
    for (const Q of this.wards) { const i = Q.i, u = this.ours[i] ? 1 : i === this.k ? 0.07 + 0.035 * Math.sin(T * 5.2) * Math.max(0, Math.sin(T * 0.9)) : 0.03, was = this.up[i]; this.up[i] += clamp(u - was, -dt * 0.5, dt * (this.ours[i] ? 0.62 : 0.3));   /* (NOTES 468) held down, and tugging at it, until the knot at its foot has been shot; then up it runs */ const up = this.up[i], b = Q.b; b.position.y = 150 + (YARDH + 40 - 150) * up; const wnd = Math.sin(T * 1.1 + i) * 0.5 + Math.sin(T * 2.3 + i * 2) * 0.3; b.rotation.z = (0.05 + 0.09 * up) * wnd + 0.05 * up; b.rotation.x = 0.035 * Math.sin(T * 1.7 + i); const cr = 1 - clamp(1 - (up - 0.02) / 0.62, 0, 1) * 0.62; b.scale.set(1, cr, 1); 
      const t = this.tt[i]; if (t >= 0) { this.tt[i] += dt; const e = ease(clamp(t / 1.1, 0, 1)); Q.kn.position.y = -420 * e; Q.kn.scale.set(1 + 0.5 * e, 1 - 0.5 * e, 1 + 0.5 * e); if (t > 1.2) Q.kn.visible = false; Q.fl.scale.setScalar(Math.max(0.02, ease(clamp((t - 0.3) / 0.9, 0, 1)))); } else { const s = 1 + 0.03 * Math.sin(T * 2.6 + i) - 0.16 * up; Q.kn.scale.set(s, s, s); }
      if (this.ours[i] && !this.lit_[i]) { this.lit_[i] = true; const w = g.world, c = new THREE.Color(1, 0.72, 0.36); w.lights = w.lights || []; for (const L of this.lamps) if (L.i === i) w.lights.push({ p: L.p.clone(), c, size: 60, ch: this.D.arena, n: 1, rule: 1 }); } }
    for (const L of this.lamps) if (this.ours[L.i] && L.p.distanceToSquared(g.player.pos) < 9e6 && this.tt[L.i] > 0.3) { if ((L.c = (L.c || Math.random() * 0.2) - dt) <= 0) { L.c = 0.16; fx.glowAt(L.p, [1, 0.62, 0.26], 330 + 24 * Math.sin(T * 7 + L.p.x), 0.24); } }
    // the grilles
    for (const Gt of this.gates) { if (Gt.t < 0) continue; Gt.t += dt; const u = ease(clamp(Gt.t / 1.6, 0, 1)); Gt.H.position.y = this.gh(Gt.x, Gt.y) + 470 * u; if (Gt.t < 1.6 && Math.random() < dt * 8) this.loud('S_Chain', Gt.H.position, 0.7, rnd(0.5, 0.7)); const p = g.player.pos; for (const m of Gt.men) { m.t += dt; m.shot = Math.max(0, (m.shot || 0) - dt); const near = m.H.position.distanceTo(p) < 4200; m.c.visible = near; if (!near) continue; animateCharacter(m.c, m.t, 0, { preview: true, rest: true }); let d = m.yaw - m.H.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.H.rotation.y += d * Math.min(1, dt * 7); const r = m.c.userData.rig; if (r) { const k = m.shot > 0 ? 1 : 0.55; r.armL.rotation.x = -1.5 * k - 0.2; r.armR.rotation.x = -1.3 * k + (m.shot > 0.35 ? 0.5 : 0); r.armR.rotation.z = -0.3; } } }
    // the ballista
    if (this.aimB) { const B = this.aimB; B.t += dt; let d = this.balWant - this.balYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.balYaw += d * Math.min(1, dt * 7); if (B.t > 0.55) { this.aimB = null; this.recoil = 1; const from = this.balG.position.clone().add(V3(0, 158, 0)), dir = B.to.clone().add(V3(0, 40, 0)).sub(from).normalize(), m = this.boltM || (this.boltM = this.piece(W_.bigBolt(), this.root)); m.visible = true; m.position.copy(from); m.quaternion.setFromUnitVectors(V3(1, 0, 0), dir); this.bolts.push({ m, p: from.clone(), dir, t: 0, hit: new Set() }); this.loud('S_Slam', from, 1.1, 1.3); this.loud('S_Chain', from, 0.8, 0.8); } }
    this.recoil = Math.max(0, this.recoil - dt * 2.5); this.bal.rotation.y = -this.balYaw; this.bal.position.set(-Math.cos(this.balYaw) * 24 * this.recoil, 0, -Math.sin(this.balYaw) * 24 * this.recoil);
    for (const B of this.bolts) { B.t += dt; const step = 5200 * dt; B.p.addScaledVector(B.dir, step); const gy = g.zoneZ(B.p.x, B.p.z) + 46; if (B.p.y < gy) { B.p.y = gy; B.dir.y = Math.max(0, B.dir.y); } B.m.position.copy(B.p); B.m.quaternion.setFromUnitVectors(V3(1, 0, 0), B.dir); fx.puff(B.p.clone(), [0.9, 0.84, 0.7, 0.5], 54, 0.35); if (this.host) for (const E of g.enemies) if (!E.dead && !B.hit.has(E) && Math.abs(E.pos.y - B.p.y) < 220) { const dx = E.pos.x - B.p.x, dz = E.pos.z - B.p.z, f = dx * B.dir.x + dz * B.dir.z, r = Math.abs(dx * B.dir.z - dz * B.dir.x); if (f > -step - 60 && f < 60 && r < 100 + E.radius) { B.hit.add(E); this.smash(E, 1, B.dir.clone().setY(0.2)); if (!E.dead && !E.isBoss) E.applyKnock(B.dir.clone().multiplyScalar(620).add(V3(0, 260, 0))); } } if (B.t > 0.9) { B.done = true; B.m.visible = false; fx.dust(B.p, [0.62, 0.55, 0.46], 170); } } this.bolts = this.bolts.filter((B) => !B.done);
    // pots, and arrows
    for (const Q of this.pots) { Q.t += dt; const u = Math.min(1, Q.t / POT), p = Q.m.position; p.lerpVectors(Q.from, Q.to, u); p.y = Q.from.y + (Q.to.y - Q.from.y) * u * u + 130 * u * (1 - u); Q.m.rotation.set(u * 5, 0, u * 3); if (u >= 1) { Q.done = true; Q.m.visible = false; this.spareP.push(Q.m); this.loud('S_HitWall', Q.to, 1, 1.5); this.chips(Q.to.clone().add(V3(0, 24, 0)), 10, [[0.72, 0.4, 0.26], [0.8, 0.46, 0.3], [0.37, 0.54, 0.23], [0.85, 0.3, 0.24]], 420, 20); fx.dust(Q.to, [0.5, 0.4, 0.3], 110); if (this.host) this.each(Q.to, 175, (E, d) => this.smash(E, d < 110 ? 1 : 0.6)); } } this.pots = this.pots.filter((Q) => !Q.done);
    for (const Q of this.arrows) { Q.t += dt; if (!Q.E.dead) Q.to.copy(Q.E.pos); const u = Math.min(1, Q.t / Q.d), was = Q.m.position.clone(); Q.m.position.lerpVectors(Q.from, Q.to, u); Q.m.position.y += Q.d * 260 * u * (1 - u); const v = Q.m.position.clone().sub(was); if (v.lengthSq() > 1 && Q.t > dt * 1.5) Q.m.quaternion.setFromUnitVectors(V3(1, 0, 0), v.normalize()); if (u >= 1) { Q.done = true; Q.m.visible = false; this.spareA.push(Q.m); if (!Q.E.dead) { this.loud('S_HitFlesh', Q.to, 0.7, 1.2); if (this.host) this.smash(Q.E, 1, Q.to.clone().sub(Q.from).setY(0).normalize()); } } } this.arrows = this.arrows.filter((Q) => !Q.done);
    // the folk at their doors
    for (const Q of this.wards) if (this.ours[Q.i]) for (const f of Q.folk) { f.t += dt; const near = f.H.position.distanceTo(g.player.pos) < 3200; f.c.visible = near; if (!near) continue; animateCharacter(f.c, f.t, 0, { preview: true, rest: true }); const r = f.c.userData.rig, k = sst(0.05, 0.5, Math.sin(f.t * 0.8)); if (r) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.7 + 0.35 * Math.sin(f.t * 9), k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.5 + 0.35 * Math.sin(f.t * 9 + 1), k); } f.c.position.y = 8 * k * Math.abs(Math.sin(f.t * 6)); }
  }
  bot() { const p = this.g.player.pos, w = this.wardOf(p); if (w < this.k) { const [gx, gy] = WARD[w].gate, y = this.loc(p)[1]; return this.w(gx, y < gy - 500 ? gy - 300 : gy + RUN + 300); } const Q = this.wards[this.k]; return this.w(Q.x + 300, Q.y); }
  mark() { const p = this.g.player.pos, w = this.wardOf(p), b = this.budMark(); if (w < this.k) { const [gx, gy] = WARD[w].gate; return { pos: this.w(gx, gy, 420), at: this.w(gx, gy + RUN + 300), text: 'Up to ' + WARD[this.k].name }; } if (b) return b; const Q = this.wards[this.k]; return Math.hypot(p.x - Q.G.position.x, p.z - Q.G.position.z) > 1700 ? { pos: this.w(Q.x, Q.y, 700), text: 'The banner' } : null; }
  panel() { const w = this.wardOf(this.g.player.pos); if (w < this.k) return { title: 'GOAL', text: 'Go up to ' + WARD[this.k].name, prog: '', frac: 0, how: 'The gate is open.' }; return this.budPanel(); }
  extra() { return [Math.round((this.fr || 0) * 1000), this.ours.map((t) => (t ? 1 : 0)).join('')]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.fr = (+a[0] || 0) / 1000; const s = String(a[1] || ''); for (let i = 0; i < 3; i++) if (s[i] === '1' && !this.ours[i] && (this.t < 3 || (this.late = (this.late || 0) + 1) > 14)) { this.late = 0; this.take(i, true); } }
}
void TAU; void sst;

addRules({
  kingsroad: { rule: KingsRoad, name: 'The battering ram', line: 'Clear the horde and the ram rolls on. Where a wall stops it, shoot the knot that holds the wall.', goal: null, piece: ['The outer gate', 'The last of them are coming.', '%'] },
  gate: { rule: BrokenGate, name: 'The trebuchets', line: 'Clear the field, shoot the knot on the castle gate, and storm the castle.', goal: null, piece: ['The inner gate', 'Something is breaking through it, and the last of them are coming.', '%'] },
  wards: { rule: LowerWards, name: 'The three banners', line: 'Clear each ward, then shoot the knot that holds its banner down. The banner goes up and the next gate opens.', goal: null, piece: ['The last banner', 'The last of them are coming.', '%'] },
});

// ================================================================== the Keep
// Something has put its arm through the king's house, from under the throne to the front doors, and shut out the light. It is driven
// back by the share of the horde that is down: the hand on the end of it gives ground through each room, is torn out of the doorway
// at the end of it, and the room behind it is lit. The hand strikes at the thick of the fight as it goes, and does not care whose
// side it lands on. The bulbs that hang from it burst if they are shot.
const KCUT = [0, 0.27, 0.46, 0.64, 0.8], SEG = 186, KTOOK = ['The Great Hall is ours', 'The Grand Stair is ours', 'The Long Gallery is ours', 'The Throne Hall is ours'];
const LIT = { fog: new THREE.Color(0x6e4a34), sky: new THREE.Color(0x2c3464), lit: [1.2, 0.97, 0.74, 1.03], shadow: [0.52, 0.42, 0.5, 0.86], sprite: new THREE.Color(1.05, 0.95, 0.84) };
const KZ = [Z0, Z1, Z2, Z3], _v4 = new THREE.Vector4();
const _m1 = new THREE.Matrix4(), _x1 = V3(), _y1 = V3(), _z1 = V3(), _p1 = V3();
export class TheKeep extends Journey {
  build() {
    this.fr = 0; this.k = 0; this.ours = [false, false, false, false]; this.li = [0, 0, 0, 0]; this.jobs = []; this.late = 0; this.nextSlap = 6; this.sl = null; this.flinch = 0; this.curl = 0.25;
    const L = REACH.L, at = (x, y) => { let b = 0, d = 1e9; for (let s = 0; s < L; s += 40) { const p = this.path(s, _p1), q = Math.hypot(p.x - this.A.c[0] - x, p.z - this.A.c[1] - y); if (q < d) { d = q; b = s; } } return b; }, w0 = at(0, KEY(-3360)), w1 = at(0, KEY(250)), w2 = at(0, KEY(3450)), w3 = at(0, KEY(4430));
    this.span = [[L - 20, w0 + 620], [w0 - 760, w1 + 560], [w1 - 620, w2 + 460], [w3 - 900, 1500]]; this.s = this.span[0][0]; this.v = 0;
    // the arm: lengths of it threaded on its own way through the house
    const N = Math.ceil(L / SEG) + 2; this.seg = [1, 2, 3, 4].map((k) => { const m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(...KP.armSeg(k))], this.mat(0), Math.ceil(N / 4) + 1); m.frustumCulled = false; this.root.add(m); return m; }); this.N = N;
    this.hand = new THREE.Group(); this.root.add(this.hand); this.piece(KP.palm(), this.hand); this.fing = [[222, -104, 0.2], [240, -34, 0.06], [240, 36, -0.06], [218, 104, -0.2], [70, 128, -1.15]].map(([x, y, sp], i) => { const A = new THREE.Group(); A.position.set(x, 0, y); A.rotation.order = 'YZX'; A.rotation.y = -(-sp) ; this.hand.add(A); this.piece(KP.finger(0), A); const B = new THREE.Group(); B.position.set(KP.FING[0][0], 0, 0); A.add(B); this.piece(KP.finger(1), B); A.scale.setScalar([0.95, 1.08, 1.05, 0.92, 0.9][i]); return { A, B, i, sp }; });
    this.reach = V3(); this.hp = V3(); this.hdir = V3(0, 0, -1);
    // bulbs on it
    this.bulbs = [620, 1240, 1900, 2600, 3300].map((off, i) => { const G = new THREE.Group(); this.root.add(G); this.piece(KP.bulb(), G); const g = this.piece(KP.bulbGlow(), G, 0, 0, 0, 0, 1, 1.35), T = this.target({ x: 0, y: 0, r: 84, h: 170, hp: 1.1, bulk: true, col: [1, 0.75, 0.35] }); T.off = off; T.G = G; T.g = g; T.grow = 1; return T; });
    // what shuts the ways: root grown across them
    this.plug = WAYS.map(([x, y, w, h, , room], i) => { const G = new THREE.Group(); G.position.copy(this.w(x, y, 0)); this.root.add(G); const m = this.piece(C.rootWall(w + 60, h + 40, 31 + i), G, 0, 0, -20), p = this.piece(C.rootPores(w - 80, h - 90, 5 + i), G, 0, 0, 0, 0, 1, 1.3), hf = [-1, 1].map((s) => { const q = this.piece(C.rootWall(w + 60, h + 40, 31 + i, s), G, 0, 0, -20); q.visible = false; return q; }); return { G, m, p, hf, room, t: -1, x, y, w, h, open: this.wall(x, y, w + 40, 220, h, 0) }; });
    // (NOTES 468) and the knot in each that holds: beside the arm in the doorway; the last at the foot of the throne
    WAYS.filter((q, i) => i === 0 || i === 3 || i === 4).forEach(([x, y, w], i) => this.bud({ at: [0.26, 0.45, 0.63][i], p: this.w(x - w * 0.33, y - 120, 250), n: V3(0, 0.12, -1), s: 1.4, where: 'on the roots across the way out', then: `Then shoot the knot that shuts the way to ${ROOM[i + 1].name}.`, ready: () => this.players().some((p) => this.roomOf(p) >= i), done: () => this.cue('take', i) }));
    this.bud({ at: 0.94, last: true, p: this.abs(0, KEY(7650) - 250, KZ[3] + 104), s: 1.45, free: true, where: 'at the foot of the throne', then: 'Then shoot the knot at the foot of the throne, and the arm lets go.', done: () => this.cue('take', 3) }); this.after = 'The keep is ours.';
    // the lights of each room: flames, fires and windows, one piece a room; and the windows before, with only the moon in them
    const o = new THREE.Group(); o.position.set(this.A.c[0], 0, this.A.c[1]); this.root.add(o); this.on_ = []; this.dim = []; this.lamps = [];
    LIGHT.forEach((Q, i) => { const fl = (y) => floorOf(0, y);
      this.on_.push(this.piece(['klit' + i, shape((g) => { for (const [x, y, z, w] of Q.chan) { const b = g.n; KP.chandGlowInto(g, w); g.place(b, { x, y, z: this.gh(x, y) + z, yaw: x + y }); } for (const [x, y, a] of Q.fire) { const b = g.n; KP.hearthFireInto(g, 760); g.place(b, { x, y, z: this.gh(x, y), yaw: a }); } for (const [x, y] of Q.cand) { const b = g.n; KP.candlesGlowInto(g); g.place(b, { x, y, z: this.gh(x, y), yaw: y * 0.7 }); } })], o, 0, 0, 0, 0, 1, 1.35));
      const glass = (key, gl) => this.piece([key + i, shape((g) => { for (const [x, y, a, z, w, h, sd] of Q.win) { const b = g.n; KP.lancetGlassInto(g, w, h, sd); g.place(b, { x, y, z: fl(y) + z, yaw: a }); } })], o, 0, 0, 0, 0, 1, gl); this.dim.push(glass('kgld', 0.55)); this.on_.push(glass('kglb', 1.25));
      for (const [x, y, z] of Q.chan) this.lamps.push({ i, p: this.w(x, y, z + 40), s: 150, g: 560 }); for (const [x, y, a] of Q.fire) this.lamps.push({ i, p: this.w(x + Math.sin(a / 57.3) * 140, y, 150), s: 130, g: 520, f: 1 }); for (const [x, y] of Q.cand) this.lamps.push({ i, p: this.w(x, y, 260), s: 60, g: 260 }); });
    this.rose = [0.5, 1.2].map((gl) => { const m = this.piece(KP.roseGlass(620), o, 0, KEY(8560) - 8, KZ[3] + 1500, 0, 1, gl); return m; }); this.rose[1].visible = false;
    for (const m of this.on_) m.visible = false; this.lit_ = [false, false, false, false];
    const env = this.g.env || (this.g.sky && this.g.sky.env); this.env = env; if (env) env.mood = (T) => { const k = this.mk || 0; T.fog.lerp(LIT.fog, k); T.sky.lerp(LIT.sky, k); T.lit.lerp(_v4.set(...LIT.lit), k); T.shadow.lerp(_v4.set(...LIT.shadow), k); T.sprite.lerp(LIT.sprite, k); T.fogStart += (2700 - T.fogStart) * k; T.fogDensity += (0.00006 - T.fogDensity) * k; T.fogMax += (0.62 - T.fogMax) * k; };
    (this.off = this.off || []).push(() => { if (env) env.mood = null; const w = this.g.world; if (w && w.lights) w.lights = w.lights.filter((q) => !q.rule); });
    this.lay(0.016);
  }
  // a place s along the arm's way, in the world; and which way it goes there
  path(s, out) { const P = REACH.P, A = REACH.A; s = clamp(s, 0, REACH.L); let i = this._i && A[this._i - 1] <= s ? this._i : 1; while (i < P.length - 1 && A[i] < s) i++; this._i = i; const a = P[i - 1], b = P[i], t = (s - A[i - 1]) / Math.max(1e-6, A[i] - A[i - 1]); return out.set(this.A.c[0] + a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t, this.A.c[1] + a[1] + (b[1] - a[1]) * t); }
  // ---- the host
  prog(i) { if (this.ours[i]) return 1; if (i > this.k) return 0; const s = this.share(), p = clamp((s - KCUT[i]) / (KCUT[i + 1] - KCUT[i]), 0, 1); return i < 3 ? p : this.cx ? 1 : p; }
  afar() { return this.k > 0 && !this.players().some((p) => this.roomOf(p) >= this.k); }
  roomOf(p) { const [x, y] = this.loc(p); return roomAt(x, y); }
  run(dt) {
    const P = this.players(); if (!P.length) return; const r = Math.max(...P.map((p) => this.roomOf(p)));
    if (this.k && r < this.k && (this.pour = (this.pour || 0.5) - dt) <= 0) { this.pour = 2.4; const q = WAYS.find((w) => w[5] === this.k - 1); this.burst(this.size(7), this.w(q[0], q[1] + (this.k === 1 ? 700 : 620)), { rate: 16, r0: 40, r1: 380, emerge: 0.25 }); }
    // the hand comes down on the thick of it
    if (this.sl || this.flinch > 0 || Math.abs(this.v) > 420 || this.s < 900) return; if ((this.nextSlap -= dt) > 0) return; const tip = this.path(this.s, V3()), L = this.g.enemies.filter((E) => !E.dead && !E.isBoss && E.ai !== 'Flyer' && !(E.emerge > 0.2) && Math.hypot(E.pos.x - tip.x, E.pos.z - tip.z) < 1500); let best = null, bn = 1; for (const E of L) { let n = 0; for (const O of L) if (Math.hypot(O.pos.x - E.pos.x, O.pos.z - E.pos.z) < 330) n++; if (n > bn) { bn = n; best = E; } } if (!best && P.some((p) => Math.hypot(p.x - tip.x, p.z - tip.z) < 1500)) best = { pos: P.find((p) => Math.hypot(p.x - tip.x, p.z - tip.z) < 1500), vel: V3() }; if (!best) { this.nextSlap = 0.8; return; }
    const v = best.vel || V3(); this.nextSlap = this.cx ? 1.1 : 4.6; this.cue('slap', [Math.round(best.pos.x + clamp(v.x, -300, 300) * 0.8), Math.round(best.pos.z + clamp(v.z, -300, 300) * 0.8)]);
  }
  spawnBias(x, z) { const w = roomAt(x - this.A.c[0], z - this.A.c[1]); return w === this.k ? 0.5 : w < this.k ? -1.1 : 0; }
  endReady() { return this.k === 3 && this.players().some((p) => this.roomOf(p) === 3); }
  cxTick() { if (this.every('in', 2.1)) this.rush(20, 7); if (this.every('side', 3)) for (const s of [-1, 1]) this.burst(this.size(5), this.w(s * 1950, ROOM[3].y), { rate: 14, r0: 60, r1: 320, emerge: 0.35 }); }
  // ---- everyone
  cued(kind, a) {
    if (kind === 'take') return this.take(a | 0);
    if (kind === 'slap') { const x = +a[0], z = +a[1], to = V3(x, this.g.zoneZ(x, z), z); this.sl = { t: 0, to, from: this.reach.clone() }; this.g.fx.ground(to.clone().add(V3(0, 8, 0)), 'FX_Ring', 330, 268, [1, 0.62, 0.3, 0.95], 1.25, { glow: 1.4, c1: [1, 0.4, 0.2, 0.9], fadeOut: 0.08 }); this.loud('S_BossRoar', this.hp, 0.5, 0.6); return; }
    super.cued(kind, a);
  }
  changed(T, old, arg, now) { if (T.knot) return super.changed(T, old, arg, now); if (T.st === 1) { T.grow = 0; T.back = this.t + 11; this.flinch = 1.3; const p = T.pos.clone(), fx = this.g.fx; fx.flash(p, [1, 0.75, 0.35], 620, 0.3, true); this.loud('S_Explosion', p, 0.9, 1.25); this.chips(p, 12, [[1, 0.72, 0.3], [0.9, 0.5, 0.2], [0.53, 0.38, 0.28]], 520, 26); for (let i = 0; i < 9; i++) fx.add({ pos: p.clone().add(V3(rnd(-50, 50), rnd(-50, 30), rnd(-50, 50))), vel: V3(rnd(-170, 170), rnd(-420, -120), rnd(-170, 170)), gravity: 1500, life: 0.6, size0: 46, size1: 22, c0: [1, 0.72, 0.28, 1], fadeOut: 0.2, glow: 1.4, tex: 'FX_Disc' }); this.jobs.push({ t: 0.42, at: V3(p.x, this.g.zoneZ(p.x, p.z), p.z) }); } void old; void arg; void now; }
  take(i, now = false) {
    if (this.ours[i]) return; this.ours[i] = true; this.k = Math.min(3, i + 1); this.pour = 0.5; this.sl = null; const g = this.g; if (!now) this.flinch = 1.6;
    for (const Q of this.plug) if (Q.room === i) { Q.t = now ? 9 : 0; Q.open(); Q.m.visible = Q.p.visible = false; if (now) continue; for (const h of Q.hf) h.visible = true; for (let k = -1; k <= 1; k++) { const p = this.w(Q.x + k * Q.w * 0.3, Q.y - 130, Q.h * 0.5 + 60 * Math.abs(k)); g.fx.dust(p, [0.5, 0.42, 0.33], 280); this.chips(p, 8, BARK, 760, 36); } const at = this.w(Q.x, Q.y, Q.h * 0.4); if (this.host) this.each(at, 520, (E) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, 1, q); }); }
    if (now) { this.li[i] = 1; return; } const q = ROOM[i], at = this.w(q.x, q.y, 400); this.loud('S_Explosion', at, 1.1, 0.6); this.loud('S_HitWall', at, 1.1, 0.5); g.shakeAt(at, 1400); g.audio.play('S_Phase', 0.6); g.audio.play('S_BossRoar', 0.45, 0.55); if (i < 3) this.reached(KTOOK[i]); else g.banner(KTOOK[3].toUpperCase(), [1, 0.82, 0.4], 3);
  }
  // ---- how it looks
  goal_() { const k = this.k; if (this.ours[3]) return 0; const [a, b] = this.span[k], p = this.prog(k); if (k === 3 && this.cx) return lerp(b, a, 0.35 + 0.25 * Math.sin(this.cx.t * 0.9)); return lerp(a, b, p); }
  lay(dt) {
    const g = this.g, T = this.t, tip = this.path(this.s, V3()), beh = this.path(this.s - 420, V3());
    // where the hand is: over its own way and swaying, or on its way down to strike
    let want = _p1.set(Math.sin(T * 0.9) * 120, Math.sin(T * 1.3) * 60, Math.cos(T * 0.7) * 120), curl = 0.3 + 0.12 * Math.sin(T * 1.6), k = 3; const S = this.sl;
    if (S) { S.t += dt; const u = S.t, up = V3(S.to.x - tip.x, Math.max(S.to.y + 780 - tip.y, 120), S.to.z - tip.z), down = V3(S.to.x - tip.x, S.to.y + 74 - tip.y, S.to.z - tip.z); if (u < 1.05) { want = up.multiplyScalar(ease(u / 0.85)); want.lerp(S.from, 1 - ease(u / 0.5)); k = 60; curl = lerp(0.3, -0.18, ease(u / 0.7)); } else if (u < 1.25) { const q = (u - 1.05) / 0.2; want = up.lerp(down, q * q); k = 200; curl = -0.18 + 0.3 * q; } else if (u < 1.8) { want = down; k = 200; curl = 0.12; if (!S.hit) { S.hit = true; this.struckDown(S.to); } } else { curl = 0.7; k = 4; if (u > 2.6) this.sl = null; } }
    if (this.flinch > 0) { this.flinch -= dt; curl = 1.15; want.y += 260 * Math.min(1, this.flinch); } this.reach.lerp(want, Math.min(1, dt * k)); this.curl += (curl - this.curl) * Math.min(1, dt * 12);
    // every length of the arm: on the way, bent over toward the hand near the end of it, breathing
    const n = [0, 0, 0, 0], hide = _m1.clone().makeScale(0, 0, 0), pos = (s, out) => { this.path(s, out); const d = this.s - s, w = Math.max(0, 1 - d / 1700); out.addScaledVector(this.reach, w * w * (3 - 2 * w)); const q = Math.min(1, d / 1500); out.x += Math.sin(T * 0.8 + s * 0.0016) * 26 * q; out.y += Math.sin(T * 1.1 + s * 0.0021) * 22 * q; return out; };
    const a = V3(), b = V3(), c = V3(); for (let j = 0; j < this.N; j++) { const s = this.s - 40 - j * SEG, v = j % 4, m = this.seg[v]; if (s < -SEG) { if (n[v] < m.count) m.setMatrixAt(n[v]++, hide); continue; } pos(s - SEG * 0.5, a); pos(s + SEG * 0.5, b); pos(s, c); _x1.copy(b).sub(a); const l = _x1.length() || 1; _x1.divideScalar(l); _y1.set(0, 1, 0).addScaledVector(_x1, -_x1.y); if (_y1.lengthSq() < 0.01) _y1.set(1, 0, 0); _y1.normalize(); _z1.crossVectors(_x1, _y1); const roll = j * 1.3, cr = Math.cos(roll), sr = Math.sin(roll), Y = _y1.clone().multiplyScalar(cr).addScaledVector(_z1, sr), Z = _z1.clone().multiplyScalar(cr).addScaledVector(_y1, -sr), r = (1.02 + 0.85 * (1 - s / REACH.L)) * (1 + 0.035 * Math.sin(T * 2.2 - s * 0.004)) * Math.min(1, 0.86 + j * 0.05); _m1.makeBasis(_x1.multiplyScalar(Math.max(0.9, l / SEG * 0.86)), Y.multiplyScalar(r), Z.multiplyScalar(r)).setPosition(c); m.setMatrixAt(n[v]++, _m1); }
    for (const m of this.seg) m.instanceMatrix.needsUpdate = true;
    // the hand
    const H = this.hand; H.visible = this.s > 120; pos(this.s, a); this.hp.copy(a); pos(this.s - 260, b); _x1.copy(a).sub(b).normalize(); const dn = S && S.t > 0.5 && S.t < 2 ? sst(0.5, 1.1, S.t) * (1 - sst(1.8, 2, S.t)) : 0; if (dn) { _x1.lerp(_p1.set(S.to.x - beh.x, 0, S.to.z - beh.z).normalize().multiplyScalar(0.9).setY(S.t < 1.05 ? 0.25 : -0.06), dn).normalize(); } this.hdir.lerp(_x1, Math.min(1, dt * 14)).normalize(); _x1.copy(this.hdir); _y1.set(0, 1, 0).addScaledVector(_x1, -_x1.y).normalize(); _z1.crossVectors(_x1, _y1); H.position.copy(a); _m1.makeBasis(_x1, _y1, _z1); H.quaternion.setFromRotationMatrix(_m1); H.scale.setScalar(1.12);
    for (const F of this.fing) { const q = this.curl + 0.07 * Math.sin(T * 2.4 + F.i * 1.3); F.A.rotation.y = F.sp * (1.25 - 0.6 * q); F.A.rotation.z = -q * (F.i === 4 ? 0.7 : 1); F.B.rotation.z = -Math.max(-0.1, q * 1.15 + 0.14); }
    // the bulbs
    for (const B of this.bulbs) { const s = this.s - B.off; B.G.visible = s > 500; pos(s, a); const r = 100 * (1.02 + 0.85 * (1 - s / REACH.L)); B.G.position.set(a.x, a.y - r * 0.7, a.z); if (B.st === 0) B.grow = Math.min(1, B.grow + dt * 0.8); B.G.scale.setScalar(Math.max(0.01, (0.9 + 0.05 * Math.sin(T * 3 + B.i)) * (B.st ? 0 : ease(B.grow)))); B.G.rotation.z = 0.12 * Math.sin(T * 1.4 + B.i); B.shut = s < 700 || B.grow < 0.6; B.pos.set(a.x, a.y - r * 0.7 - 180, a.z); if (!B.shut && B.st === 0 && g.player.pos.distanceToSquared(B.pos) < 1.6e7) { if ((B.gt = (B.gt || 0) - dt) <= 0) { B.gt = 0.14; g.fx.glowAt(B.pos, [1, 0.68, 0.28], 330 + 30 * Math.sin(T * 6 + B.i), 0.2); } } if (this.host && B.st === 1 && this.t > B.back) this.set(B, 0); }
  }
  struckDown(at) { const g = this.g; this.loud('S_Slam', at, 1.3, 0.5); this.loud('S_HitWall', at, 1.1, 0.5); g.shakeAt(at, 900); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.fx.dust(at.clone().add(V3(Math.cos(a) * 190, 20, Math.sin(a) * 190)), [0.6, 0.54, 0.45], 190); } this.chips(at.clone().add(V3(0, 40, 0)), 10, STONE, 620, 30); this.bite(at, 235, this.dmg(1.3), 'The arm', 620); if (this.host) this.each(at, 300, (E, d) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, d < 230 ? 1 : 0.7, q); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(520).add(V3(0, 420, 0))); }); }
  frame(dt) {
    const g = this.g, fx = g.fx, want = this.goal_(), d = want - this.s, max = this.ours[3] ? 2300 : Math.abs(d) > 900 ? 1700 : 330; this.v += (clamp(d * 1.4, -max, max) - this.v) * Math.min(1, dt * 3); if (this.t < 1) { this.s = want; this.v = 0; } this.s = clamp(this.s + this.v * dt, 0, REACH.L); this.lay(dt);
    for (const J of this.jobs) if ((J.t -= dt) <= 0 && !J.done) { J.done = true; this.loud('S_Explosion', J.at, 1, 1); fx.flash(J.at.clone().add(V3(0, 60, 0)), [1, 0.72, 0.3], 760, 0.3, true); fx.dust(J.at, [0.8, 0.6, 0.35], 260); if (this.host) this.each(J.at, 480, (E, q) => { const v = E.pos.clone().sub(J.at).setY(0).normalize(); this.smash(E, q < 380 ? 1 : 0.6, v); }); } this.jobs = this.jobs.filter((J) => !J.done);
    for (const Q of this.plug) if (Q.t >= 0 && Q.t < 2) { Q.t += dt; const u = ease(clamp(Q.t / 0.9, 0, 1)); Q.hf.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 120 * u; h.position.y = -20 - (Q.h + 260) * u * u; h.rotation.z = (i ? -1 : 1) * 0.35 * u; }); if (Q.t > 1) for (const h of Q.hf) h.visible = false; }
    // the light: a room comes up when it is taken; the air goes with the room you are in
    const r = this.roomOf(g.camera ? g.camera.position : g.player.pos); for (let i = 0; i < 4; i++) { if (this.ours[i] && this.li[i] < 1) this.li[i] = Math.min(1, this.li[i] + dt * 0.55); const lit = this.li[i] > 0.05; if (lit !== this.lit_[i]) { this.lit_[i] = lit; this.on_[i * 2].visible = this.on_[i * 2 + 1].visible = lit; this.dim[i].visible = !lit; if (i === 3) { this.rose[0].visible = !lit; this.rose[1].visible = lit; } if (lit) { const w = g.world, c = new THREE.Color(1, 0.72, 0.38); w.lights = w.lights || []; for (const L of this.lamps) if (L.i === i) w.lights.push({ p: L.p.clone(), c, size: L.s, ch: this.D.arena, n: 1, rule: 1 }); g.audio.play('S_Phase', 0.25); } } }
    if (this.t > 12 && this.k < 2 && this.bulbs.some((B) => !B.shut && B.st === 0 && B.pos.distanceToSquared(g.player.pos) < 4.4e6)) g.tip('keepBulb', 'Shoot the bulbs that hang from the arm. They burst on whatever is under them.');
    this.mk = (this.mk === undefined ? this.li[r] : this.mk + (this.li[r] - this.mk) * Math.min(1, dt * 2.2));
    for (const L of this.lamps) if (this.lit_[L.i] && L.p.distanceToSquared(g.player.pos) < 1e7) { if ((L.c = (L.c || Math.random() * 0.2) - dt) <= 0) { L.c = 0.16; fx.glowAt(L.p, [1, 0.6, 0.24], (L.g + 26 * Math.sin(this.t * 7 + L.p.x)) * this.li[L.i], 0.24); } }
  }
  bot() { const p = this.g.player.pos, w = this.roomOf(p), [x, y] = this.loc(p); if (this.g.boss && !this.g.boss.dead) return this.g.boss.pos; if (w < this.k) { const q = WAYS.filter((v) => v[5] === w).sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0]; if (w === 2) return this.w(0, y < KEY(3200) ? KEY(3300) : KEY(5000)); return this.w(q[0], y < q[1] - 500 ? q[1] - 300 : q[1] + 700); } const R_ = ROOM[this.k]; return this.k === 1 ? this.w(0, y < KEY(-1900) ? KEY(-1500) : KEY(-300)) : this.w(R_.x + 200, R_.y); }
  bossIn() { return this.w(0, KEY(7250), 20); }
  mark() { const p = this.g.player.pos, w = this.roomOf(p); if (w < this.k) { const q = WAYS.find((v) => v[5] === w); return { pos: this.w(q[0], q[1], 420), at: this.w(q[0], w === 2 ? KEY(5000) : q[1] + 800), text: 'On to ' + ROOM[this.k].name }; } return this.budMark() || this.armMark(p); }
  armMark(p) { return this.hp.distanceTo(p) > 2300 && this.s > 900 ? { pos: this.hp.clone(), text: 'The arm' } : null; }
  panel() { const w = this.roomOf(this.g.player.pos); return w < this.k ? { title: 'GOAL', text: 'Go on to ' + ROOM[this.k].name, prog: '', frac: 0, how: 'The way is open.' } : this.budPanel(); }
  extra() { return [Math.round((this.fr || 0) * 1000), this.ours.map((t) => (t ? 1 : 0)).join('')]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.fr = (+a[0] || 0) / 1000; const s = String(a[1] || ''); for (let i = 0; i < 4; i++) if (s[i] === '1' && !this.ours[i] && (this.t < 3 || (this.late = (this.late || 0) + 1) > 14)) { this.late = 0; this.take(i, true); } }
}
addRules({
  keep: { rule: TheKeep, name: 'The arm', line: 'Something has its arm through the keep. Clear each room, then shoot the knot that holds the arm there.', goal: null, piece: ['The last room', 'The last of them are coming.', '%'] },
});
