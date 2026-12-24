// (NOTES 446) Chapter 1, the Siege of Thistlekeep: what each of its maps does with the horde you put down.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, TAU, rnd, clamp } from './rules_journey.js';
import { R } from './mapkit.js';
import { shape } from './propkit.js';
import { sst } from './terrain.js';
import { ROAD, GATES, RAM0 } from './ch1_road.js';
import { WAY, MOAT, WALLY, WALLH, BREACH, TREBS } from './ch1_gate.js';
import { buildCharacter, animateCharacter, compactCharacter } from './character.js';
import { DEFAULT_LOOK } from './cosmetics.js';
import * as C from './props_castle.js';
import { doorHurt } from './bossact.js';

const lerp = (a, b, t) => a + (b - a) * t, BARK = [[0.42, 0.29, 0.22], [0.53, 0.38, 0.28], [0.77, 0.27, 0.18], [0.34, 0.23, 0.18]];
export const MILITIA = [{ hat: 'stocking', beard: 'round', outfit: 'mechanic', haircol: 'ginger' }, { hat: 'beanie', beard: 'long', outfit: 'lumber', tone: 't1', haircol: 'grey' }, { body: 'f', hat: 'stocking', beard: 'none', stache: 'none', hair: 'braids', outfit: 'drifter', tone: 't2', haircol: 'black' }, { hat: 'pot', beard: 'forked', outfit: 'mechanic', tone: 't4', haircol: 'black' }];
export const gnome = (i) => compactCharacter(buildCharacter(Object.assign({}, DEFAULT_LOOK, MILITIA[i % MILITIA.length])));

// ================================================================== the King's Road
// The ram rolls up the road by the share of the horde that is down, and batters its way through three walls of root the same way.
const SHARE = [[0, 0.03, 0.22, 0.34], [0, 0.34, 0.55, 0.67], [0, 0.67, 0.8, 1]];   // for each wall: when it sets off for it, when it gets there, when the wall comes down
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
    // the militia at the muster, seeing it off
    this.folk = [[-330, -7560, 1], [330, -7500, 2], [-430, -7330, 3], [470, -7820, 0], [-820, -7620, 2], [900, -7560, 1]].map(([x, y, k], i) => { const c = gnome(k + i), H = new THREE.Group(); H.position.copy(this.w(x, y)); H.rotation.y = Math.atan2(-x, -7900 - y) + Math.PI; H.add(c); this.root.add(H); return { c, H, t: i * 2.3 }; });
    this.place(0);
  }
  cheer(dt) { const p = this.g.player.pos; for (const Q of this.folk) { Q.H.visible = Q.H.position.distanceTo(p) < 3600; if (!Q.H.visible) continue; Q.t += dt; animateCharacter(Q.c, Q.t, 0, { preview: true, rest: true }); const r = Q.c.userData.rig, k = sst(0.1, 0.5, Math.sin(Q.t * 0.7)); if (r) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.7 + 0.35 * Math.sin(Q.t * 9), k); r.armR.rotation.z = lerp(r.armR.rotation.z, 0.15, k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.5 + 0.35 * Math.sin(Q.t * 9 + 1), k * 0.9); } Q.c.position.y = 9 * k * Math.abs(Math.sin(Q.t * 6)); } }
  gate() { return this.W[this.k]; }
  stop() { return this.k > 2 ? GATES[2].s + 620 : GATES[this.k].s - NOSE; }
  // how far it ought to be by now
  want() { if (this.k > 2) return this.stop(); const S = SHARE[this.k], from = this.k ? GATES[this.k - 1].s - NOSE : RAM0; if (this.cx) return this.stop(); return lerp(from, this.stop(), clamp((this.share() - S[1]) / (S[2] - S[1]), 0, 1)); }
  get atWall() { return this.k < 3 && this.s > this.stop() - 8; }
  // how much of the wall is gone, 0 to 1
  through() { if (this.k > 2) return 1; const S = SHARE[this.k]; if (this.k === 2) return this.cx ? clamp((this.cx.t - (this.cxT || 0)) / 17, 0, 1) : clamp((this.share() - 0.8) / 0.2, 0, 0.6); return clamp((this.share() - S[2]) / (S[3] - S[2]), 0, 1); }
  run(dt) {
    const near = this.players().some((p) => Math.hypot(p.x - this.ram.position.x, p.z - this.ram.position.z) < 2900); this.wait = near ? 0 : this.wait + dt;
    const d = this.want() - this.s, hurry = this.cx || this.k > 2 ? 2 : 1, v = near && d > 4 ? clamp(d * 0.9, Math.min(130, d * 4), MAXV * hurry) : 0; this.v += clamp(v - this.v, -dt * 800, dt * 420); this.s = Math.min(this.s + this.v * dt, Math.max(this.s, this.stop()));
    if (this.atWall && this.k < 3) { if (!this.batter) { this.batter = true; this.hits = 0; this.cue('bat', this.k); } if (this.through() >= 1 && this.hits >= 5 && this.on) this.cue('brk', this.k);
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
  cxDur() { return 34; }
  cxStart() { this.cxT = 0; }
  cxRun() { const t = this.cx ? this.cx.t : 99; if (this.k > 2 || this.won) return 'won'; if (!this.atWall) this.cxT = t; this.cxp = [Math.max(0, 1 - this.through()), 1]; if (this.every('in', 2.1)) this.rush(20, 8); return t > 46 ? (this.cue('brk', 2), 'won') : ''; }
  spawnBias(x, z) { const [lx, ly] = this.loc({ x, z }); return 0.9 * clamp((ROAD.near(lx, ly).s - this.s) / 1600, -1, 1); }

  // ---- how it looks
  place(dt) {
    const [x, y, ux, uy] = ROAD.at(this.s), a = ROAD.at(this.s + 230), b = ROAD.at(this.s - 230), za = this.gh(a[0], a[1]), zb = this.gh(b[0], b[1]), G = this.ram; G.position.copy(this.abs(x, y, (za + zb) / 2 + 2)); const yaw = Math.atan2(a[1] - b[1], a[0] - b[0]) * 57.2958, pi = Math.atan2(za - zb, 460) * 57.2958; G.quaternion.copy(R(pi, yaw, 0).quat3()); G.updateMatrixWorld(true);
    for (let i = 0; i < 3; i++) { const o = (i - 1) * 240, px = x + ux * o, py = y + uy * o, B = this.body[i].box, h = this.gh(px, py), e = 118 * (Math.abs(ux) + Math.abs(uy)); B.min.copy(this.abs(px - e, py - e, h - 30)); B.max.copy(this.abs(px + e, py + e, h + 400)); } void dt; }
  frame(dt) {
    const g = this.g; if (!this.host) { const to = this.to ?? this.s, e = to - this.s; this.v += (clamp(e * 1.5, 0, 700) - this.v) * Math.min(1, dt * 5); this.s += this.v * dt; if (e < -300) this.s = to; } const mv = this.v; this.place(dt); this.roll += mv * dt / 74; for (const w of this.wheels) w.rotation.z = (w.position.z > 0 ? -1 : 1) * this.roll;
    // the log: drawn back slow, let go
    let x = 0; if (this.batter && this.k < 3) { const T = 1.25, was = this.sw; this.sw += dt / T; const p = this.sw % 1; x = p < 0.6 ? -170 * ease(p / 0.6) : p < 0.72 ? lerp(-170, 150, ((p - 0.6) / 0.12) ** 2) : lerp(150, 0, ease((p - 0.72) / 0.28)); if (Math.floor(was + 0.28) < Math.floor(this.sw + 0.28)) this.strikeWall(); } else { x = Math.sin(this.t * 2.3) * 5 * Math.min(1, mv / 150); this.sw = 0; }
    this.cheer(dt);
    this.log.position.x += (x - this.log.position.x) * (this.batter ? 1 : Math.min(1, dt * 6)); this.log.position.y = Math.abs(x) * Math.abs(x) * 0.0011;
    if (mv > 40 && Math.random() < dt * mv * 0.05) { const s = Math.random() < 0.5 ? -1 : 1, p = V3(rnd(-300, 300), 8, s * 150).applyMatrix4(this.ram.matrixWorld); g.fx.dust(p, [0.6, 0.48, 0.34], 46); } if (mv > 40 && (this.creak = (this.creak || 0) - dt) <= 0) { this.creak = rnd(1.1, 1.8); this.loud('S_Chain', this.ram.position, 0.5, rnd(0.45, 0.6)); }
    for (const Q of this.crew) { Q.t += dt; const far = Q.H.getWorldPosition(this._v || (this._v = V3())).distanceTo(g.player.pos); if (far > 4200) { Q.c.visible = false; continue; } Q.c.visible = true; animateCharacter(Q.c, Q.t, mv > 20 ? Math.min(420, mv * 1.7) : 0, { preview: true, rest: true }); const r = Q.c.userData.rig; if (r && Q.hold) { r.armL.rotation.x = r.armR.rotation.x = -1.35 + 0.06 * Math.sin(Q.t * 6); r.armL.rotation.z = 0.12; r.armR.rotation.z = -0.12; r.body.rotation.x = mv > 20 ? 0.32 : 0.12; } else if (r && this.batter) { const p = this.sw % 1; r.armL.rotation.x = r.armR.rotation.x = -0.9 - 0.9 * ease(p < 0.6 ? p / 0.6 : 1 - (p - 0.6) / 0.4); } }
    for (const Q of this.W) { Q.jolt = Math.max(0, Q.jolt - dt * 3.2); if (Q.broken) { Q.t += dt; const u = ease(Q.t / 0.9); if (Q.leaves) Q.leaves.forEach((H, i) => { H.rotation.x = 0; H.rotation.y = (i ? Math.PI : 0) + (i ? 1 : -1) * 1.9 * u; }); Q.m.position.y = -760 * u * u; Q.m.rotation.x = -0.35 * u; if (Q.t > 1) Q.m.visible = false; continue; }
      const w = this.i === undefined ? 0 : 0, n = this.k === Q.i ? this.through() : 0; void w; Q.m.position.y = -Q.g.h * 0.16 * n; Q.m.rotation.x = -0.05 * n + 0.05 * Q.jolt * Math.sin(this.t * 50); Q.m.rotation.z = 0.02 * Q.jolt * Math.sin(this.t * 43); if (Q.leaves) Q.leaves.forEach((H, i) => { H.rotation.y = (i ? Math.PI : 0) + (i ? 1 : -1) * (0.1 * n + 0.06 * Q.jolt); }); }
  }
  strikeWall() { const Q = this.gate(); if (!Q) return; this.hits++; Q.jolt = 1; const g = this.g, a = Q.g.yaw / 57.2958, at = this.w(Q.g.x + Math.sin(a) * 130, Q.g.y - Math.cos(a) * 130, 170); this.loud('S_Slam', at, 1.1, 0.7); this.loud('S_HitWall', at, 1, 0.5); g.shakeAt(at, 420); g.fx.dust(at, [0.52, 0.42, 0.3], 200); this.chips(at, 10, BARK, 560, 26); if (this.host) this.each(at, 330, (E) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, 0.8, q); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(420).add(V3(0, 300, 0))); }); }
  mark() { return this.ram.position.distanceTo(this.g.player.pos) > 1700 ? { pos: this.ram.position.clone().add(V3(0, 420, 0)), text: 'The ram' } : null; }
  panel() { const k = this.k; if (k > 2) return { title: 'GOAL', text: 'The road is open', prog: '100%', frac: 1 }; const at = ['the King’s Arch', 'the bridge', 'the castle’s outer gate'][k], f = this.atWall ? this.through() : clamp((this.s - (k ? GATES[k - 1].s - NOSE : RAM0)) / Math.max(1, this.stop() - (k ? GATES[k - 1].s - NOSE : RAM0)), 0, 1);
    return { title: 'GOAL', text: this.atWall ? 'Break the wall of roots' : `Get the ram to ${at}`, prog: `${Math.floor(f * 100)}%`, frac: f, how: this.wait > 2 ? 'The ram has stopped. Get back to it.' : this.t < 26 ? this.line : '' }; }
  extra() { return [Math.round(this.s), this.k, Math.round((this.fr || 0) * 1000), Math.round(this.v), this.wait > 2 ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.to = (+a[0] || 0) + (+a[3] || 0) * 0.15; if (this.t < 2 || Math.abs(this.to - this.s) > 1500) this.s = this.to; this.fr = (+a[2] || 0) / 1000; this.wait = a[4] ? 9 : 0; for (let i = 0; i < (a[1] | 0); i++) if (!this.W[i].broken && this.t > 1) { const Q = this.W[i]; Q.broken = true; Q.t = 2; Q.open(); Q.m.visible = false; for (const m of Q.rest) m.visible = true; this.k = Math.max(this.k, i + 1); } }
}

// ================================================================== the Broken Gate
// Three trebuchets behind you, their crews loading as the horde goes down. What they knock off the castle, and when, goes by the share
// that is down: a tower's hat, the other's, the drawbridge, and at last the gate and a whole length of the wall. Then it is all inside.
const BREAK = 0.42, STEPS = [[0.05, 'hat', 0], [0.12, 'scar', 0], [0.18, 'hat', 1], [0.24, 'scar', 1], [0.3, 'bridge', 0], [0.36, 'scar', 2], [BREAK, 'wall', 0]], FLY = 2.7;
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
    this.hats = [700, -700].map((x, i) => { const G = new THREE.Group(); G.position.copy(this.abs(x, WALLY - 60, gz - 10 + 1500 + 104)); this.root.add(G); this.piece(C.looseHat(330, 3.2, i ? 'red' : 'teal', 1.1, i ? 2.5 : 0.5), G); return { G, x, t: -1, i, p0: G.position.clone() }; });
    // the drawbridge, up, its chains, and the doors behind it
    this.bridge = new THREE.Group(); this.bridge.position.copy(this.abs(0, MOAT[1] + 36, 612)); this.root.add(this.bridge); this.piece(C.drawbridge(560, 800), this.bridge); this.ba = 1.5; this.bv = 0; this.bs = 0; this.chains = [-1, 1].map((s) => { const H = new THREE.Group(); H.position.copy(this.abs(s * 262, MOAT[1] + 20, gz + WALLH - 40)); H.rotation.x = Math.PI; this.root.add(H); this.piece(C.chainRun(420), H); return H; });
    this.doors = [-1, 1].map((s) => { const H = new THREE.Group(); H.position.copy(this.abs(s * 272, WALLY - 20, gz + 18)); H.rotation.y = s > 0 ? Math.PI : 0; this.root.add(H); this.piece(C.doorLeaf(272, 650), H); return H; }); this.dt0 = -1; this.jolt = 0;
    // the length of wall that comes down: twelve lumps, and what is left when they have
    this.bits = []; const cw = SIDE[1] / 4; for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const G = new THREE.Group(), x = SIDE[0] - SIDE[1] / 2 + (i + 0.5) * cw, z = gz + (k + 0.5) * WALLH / 3; G.position.copy(this.abs(x, WALLY, z)); this.root.add(G); this.piece(k < 2 ? C.chunk(cw + 2, WALLH / 3 + 2, 262, i * 3 + k) : C.cwall(Math.round(cw), Math.round(WALLH / 3), 260, i + 2), G, 0, 0, k < 2 ? 0 : -WALLH / 6); this.bits.push({ G, x, z, k, i, v: null, w: null, p0: G.position.clone() }); }
    this.left = new THREE.Group(); this.left.position.copy(this.abs(SIDE[0], WALLY, gz)); this.root.add(this.left); for (const s of [-1, 1]) { this.piece(C.cwall(230, WALLH, 256, 5 + s, 0.78), this.left, s * 330, 0, 0); this.piece(C.spill(620, 760, 330, 7 + s), this.left, s * 610, -640, -330); this.piece(C.spill(360, 420, 150, 3 + s), this.left, s * 330, 220, 10); } this.piece(C.spill(520, 900, 44, 11), this.left, 0, -300, -8); this.left.visible = false;
    this.scars = [];
    // what shuts it: the wall, the gate, the gap where the bridge is not
    this.shutW = this.wall(SIDE[0], WALLY, SIDE[1], 260, WALLH, 0); this.shutG = this.wall(0, WALLY, 540, 160, 700, 0); this.shutB = this.wall(0, MOAT[0] - 40, 680, 90, 2000, 0); { const f = this.shut(0, -690, 330, 330); const o = this.shutB; this.shutB = () => { o(); f(); }; } this.deck = this.solid(0, (MOAT[0] + MOAT[1] + 40) / 2, 290, (MOAT[1] - MOAT[0]) / 2 + 90, 60); this.deck.box.min.y = 200; this.deck.box.max.y = 621; this.deck.enabled = false; if (this.T_.deck) this.T_.deck.on = false;
    // the inner gate: the Blight's own door, which something is behind
    { const G = (this.ig = new THREE.Group()); G.position.copy(this.w(0, 6070, 0)); this.root.add(G); this.igm = new THREE.Group(); G.add(this.igm); this.piece(C.rootWall(760, 640, 23), this.igm, 0, 0, -20); this.piece(C.rootPores(600, 560, 5), this.igm, 0, 0, 0, 0, 1, 1.3); this.igr = [-1, 1].map((s) => { const m = this.piece(C.rootWall(760, 640, 23, s), G, 0, 0, -20); m.visible = false; return m; }); this.shutI = this.wall(0, 6130, 640, 200, 640, 0); this.igt = -1; this.bulge = 0; }
    this.pose(0);
  }
  // ---- the host
  aim(k) { const h = HITS[k]; return this.abs(h[0], h[1], h[2]); }
  inWard() { return this.players().filter((p) => this.loc(p)[1] > 60).length; }
  run(dt) {
    const s = this.share(), g = this.g; if (this.st < STEPS.length && s >= STEPS[this.st][0] - 0.02) { const [, k, a] = STEPS[this.st++]; this.throw_(this.aim(k + a), k, a); if (k === 'wall') { this.throw_(this.aim('scar2'), 'gate', 0); } }
    // the stones in between: on the thickest of them, or on the wall
    if ((this.next -= dt) <= 0) { this.next = this.open ? 5.2 : 4.2; const B = g.boss && !g.boss.dead && g.bossSpawned ? g.boss : null; if (B && !(B.enterT > 0)) { this.next = 8.5; const v = B.vel, at = V3(B.pos.x + clamp(v.x, -260, 260) * 2.2, 0, B.pos.z + clamp(v.z, -260, 260) * 2.2); at.y = g.zoneZ(at.x, at.z); this.throw_(at, 'crowd', 0); return; } const c = this.crowd(560, 3000); if (c && Math.random() < 0.8) { let n = null, d = 1e9; for (const p of this.players()) { const q = Math.hypot(p.x - c.x, p.z - c.z); if (q < d) { d = q; n = p; } } const m = n ? clamp(d - 430, 0, 420) / Math.max(1, d) : 0, at = V3(c.x + (n ? (n.x - c.x) * m : 0), 0, c.z + (n ? (n.z - c.z) * m : 0)); at.y = g.zoneZ(at.x, at.z); this.throw_(at, 'crowd', 0); } else if (!this.open) this.throw_(this.abs(rnd(-3300, 3300), WALLY - 150, rnd(900, 1700)), 'wall_', 0); }
    if (!this.open) {
      this.ms = Math.max(this.ms, 0) ; const near = this.players().some((p) => p.z - this.mant[0].G.position.z > -1700), want = lerp(2350, 6900, sst(0.02, BREAK - 0.05, s)), d = want - this.ms; this.mv += (clamp(d * 0.8, 0, near ? 330 : 0) - this.mv) * Math.min(1, dt * 2.5); this.ms = Math.min(6900, this.ms + this.mv * dt);
      // off the wall and into the field
      if ((this.jt -= dt) <= 0) { this.jt = 3; const p = this.players()[0]; if (p) { const [px, py] = this.loc(p), far = py < -4200; this.burst(this.size(far ? 4 : 7), this.w(0, -1500), { rate: 16, emerge: 0.01, where: () => { let x = 0; for (let k = 0; k < 8; k++) { x = clamp(px + rnd(-1500, 1500), -4300, 4300); if (Math.abs(x) > 420) break; } return this.w(x, -1480 + rnd(-120, 40), 10); }, each: (E) => { E.emerge = 0; E.pos.y += 900; E.pos.z += 160; E.launch(V3(rnd(-120, 120), rnd(120, 300), -rnd(260, 560))); } }); } }
    } else { this.ot -= dt; if (!this.inWard()) { if (this.ot <= 0) { this.ot = 2.2; const L = [[SIDE[0], 420], [0, 420]]; for (const [x, y] of L) this.burst(this.size(5), this.w(x, y), { rate: 14, r0: 60, r1: 380, emerge: 0.3 }); } } else this.inside = Math.max(this.inside, dt + this.inside); }
  }
  throw_(at, kind, a) { const T = this.tr.reduce((p, q) => (q.t > p.t ? q : p)); T.t = Math.min(T.t, 0); this.cue('shot', [T.i, Math.round(at.x), Math.round(at.y), Math.round(at.z), kind, a]); }
  spawnBias(x, z) { const y = z - this.A.c[1], P = this.players()[0]; if (!P) return 0; const py = P.z - this.A.c[1]; return this.open ? (y > 100 ? 0.5 : -0.9) + 0.4 * clamp((y - py) / 1800, -1, 1) : 0.7 * clamp((y - py) / 1500, -1, 1); }
  endReady() { return this.open && this.inside > 6; }
  cxDur() { return 28; }
  cxStart() { this.thump = 0; }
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
    if (k === 'hat') { const H = this.hats[J.q | 0]; if (H && H.t < 0) { H.t = 0; this.reachedSoft(); } } else if (k === 'scar' || k === 'wall_') { const [x, y] = this.loc(at); if (this.scars.length < 9) { const near = Math.abs(x) < 460; if (!near) { const m = this.piece(C.scar(k === 'scar' ? 150 : 90, this.scars.length + 1), this.root, x, 0, 0); m.position.copy(this.abs(x, WALLY - 141, at.y)); this.scars.push(m); m.userData.x = x; } } void y; }
    else if (k === 'bridge') this.dropBridge(); else if (k === 'gate') this.burstDoors(); else if (k === 'wall') this.dropWall();
  }
  reachedSoft() { this.g.audio.play('S_Win', 0.4); }
  dropBridge(now = false) { if (this.bs) return; this.bs = 1; this.bv = 0.1; if (now) { this.ba = 0; this.bs = 2; } }
  burstDoors(now = false) { if (this.dt0 >= 0) return; this.dt0 = now ? 9 : 0; if (!now) for (let i = 0; i < 3; i++) { const p = this.w(rnd(-200, 200), WALLY - 100, 150 + i * 180); this.g.fx.dust(p, [0.5, 0.4, 0.3], 260); this.chips(p, 9, [[0.54, 0.38, 0.25], [0.64, 0.46, 0.3], [0.35, 0.3, 0.27]], 760, 40); } this.dropBridge(now); this.shutG(); this.shutB(); this.deck.enabled = true; if (this.T_.deck) this.T_.deck.on = true; }
  dropWall(now = false) {
    if (this.open) return; this.open = true; this.wt = now ? 9 : 0; this.shutW(); this.burstDoors(now); this.left.visible = true; for (const s of [-1, 1]) this.wall(SIDE[0] + s * 345, WALLY, 200, 250, 700, 0); for (const m of this.scars) if (Math.abs(m.userData.x - SIDE[0]) < 480) m.visible = false; const g = this.g;
    for (const B of this.bits) { if (now) { B.G.visible = false; continue; } const u = (B.i - 1.5) / 1.5; B.v = V3(u * 120 + rnd(-40, 40), B.k ? 90 + 110 * B.k : -40, -(140 + 210 * B.k + rnd(0, 80))); B.w = V3(-(0.4 + 0.5 * B.k + rnd(0, 0.4)), rnd(-0.3, 0.3), rnd(-0.4, 0.4)); B.d = 0.1 * (2 - B.k) + 0.09 * B.i; } if (now) return;
    for (let i = 0; i < 7; i++) { const p = this.w(SIDE[0] + (i - 3) * 140, WALLY - 160, 60 + 130 * (i % 4)); g.fx.dust(p, [0.66, 0.6, 0.5], 420); this.chips(p, 10, STONE, 820, 46); } const at = this.w(SIDE[0], WALLY - 200, 200); g.fx.flash(at, [1, 0.8, 0.5], 800, 0.3, true); this.loud('S_Explosion', at, 1.4, 0.4); this.loud('S_Slam', at, 1.3, 0.5); g.shakeAt(at, 1500);
    if (this.host) { this.each(at, 760, (E) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, 1, q); }); this.reached('The gate is down. Storm the castle!'); } else this.cue_ = 1;
  }
  // ---- how it looks
  pose() { const l = this.ms; for (const M of this.mant) { const [x, y, ux, uy] = WAY.at(l + M.dy), nx = -uy, ny = ux, X = x - nx * M.x, Y = y - ny * M.x; const a = this.gh(X + ux * 40, Y + uy * 40), b = this.gh(X - ux * 110, Y - uy * 110); M.G.position.copy(this.abs(X, Y, (a + b) / 2)); M.G.quaternion.copy(R(Math.atan2(a - b, 150) * 57.3, Math.atan2(uy, ux) * 57.3, 0).quat3()); M.d.box.min.copy(this.abs(X - 190, Y - 24, a - 20)); M.d.box.max.copy(this.abs(X + 190, Y + 24, a + 215)); } }
  gnomes(L, dt, fn) { const p = this.g.player.pos; for (const Q of L) { Q.t += dt; const far = Q.H.getWorldPosition(this._v || (this._v = V3())).distanceTo(p); Q.c.visible = far < 3600; if (Q.c.visible) fn(Q, Q.c.userData.rig); } }
  frame(dt) {
    const g = this.g, fx = g.fx; if (!this.host && this.mto !== undefined) { this.mv = clamp((this.mto - this.ms) * 1.2, 0, 700); this.ms += this.mv * dt; if (this.mto - this.ms > 1500) this.ms = this.mto; } this.pose();
    // the battery: hauled down slow, let go, the stone away at the top of the swing
    for (const T of this.tr) { T.t += dt; const t = T.t, REST = -0.62, TOP = 1.95; let a; if (t < 0.62) a = REST + (TOP - REST) * (t / 0.62) ** 2.2; else if (t < 2.6) { const u = t - 0.62; a = TOP + 0.34 * Math.exp(-u * 1.5) * Math.sin(u * 5.2); } else a = lerp(TOP, REST, ease(clamp((t - 2.6) / 1.5, 0, 1))); T.a = a; T.A.rotation.z = a; T.S.rotation.z = t < 0.62 ? -a - (t / 0.62) * 0.5 - 0.1 : -a + 0.3 * Math.exp(-(t - 0.62)) * Math.sin((t - 0.62) * 4); T.B.position.set(-230 * Math.cos(a), C.TREB_H - 230 * Math.sin(a), 0); T.B.rotation.z = 0.2 * Math.exp(-Math.max(0, t - 0.5)) * Math.sin(t * 5) * (t < 5 ? 1 : 0);
      if (!T.let && T.job && t >= 0.5) { T.let = true; T.stone.visible = false; const p = T.S.getWorldPosition(V3()).add(V3(0, -60, 0)); this.shoot(p, T.job); this.loud('S_Slam', T.G.position, 0.9, 0.8); this.loud('S_Chain', T.G.position, 0.8, 0.5); fx.dust(T.G.position.clone().add(V3(0, 30, 0)), [0.6, 0.48, 0.34], 170); } if (t > 4) T.stone.visible = true;
      const busy = t < 4.1; this.gnomes(T.crew, dt, (Q, r) => { animateCharacter(Q.c, Q.t, 0, { preview: true, rest: true }); if (!r) return; const k = t < 1.4 ? sst(0, 0.25, t) * (1 - sst(1, 1.4, t)) : 0; if (k > 0) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.8 + 0.2 * Math.sin(Q.t * 11), k); r.armL.rotation.x = lerp(r.armL.rotation.x, Q.k ? -2.6 : -0.6, k); } else if (busy) { const w = Q.t * 5; r.armR.rotation.x = -1.1 + 0.5 * Math.sin(w); r.armL.rotation.x = -1.1 + 0.5 * Math.cos(w); r.body.rotation.x = 0.16 + 0.08 * Math.sin(w); } }); }
    // the stones in the air
    for (const J of this.fly) { J.t += dt; const u = Math.min(1, J.t / FLY), p = J.m.position; p.lerpVectors(J.from, J.to, u); p.y += 4 * J.H * u * (1 - u); J.m.rotation.x += dt * 3.1; J.m.rotation.z += dt * 2.2; if ((J.d = (J.d || 0) - dt) <= 0) { J.d = 0.05; fx.puff(p.clone(), [0.7, 0.62, 0.5, 0.5], 60, 0.7, V3(0, 20, 0)); } if (u >= 1) { J.m.visible = false; J.done = true; this.land(J); } } if (this.fly.some((J) => J.done)) { for (const J of this.fly) if (J.done) this.spare.push(J.m); this.fly = this.fly.filter((J) => !J.done); }
    // the hats
    for (const H of this.hats) if (H.t >= 0 && H.t < 6) { H.t += dt; const s = H.x > 0 ? 1 : -1, back = H.i ? -1 : 1, t = H.t, tz = H.i ? 1750 : -1500, tx = H.x + s * (H.i ? 620 : 760), D = 2.1, u = Math.min(1, t / D), end = this.w(tx, tz, 250); H.G.position.set(lerp(H.p0.x, end.x, u), H.p0.y + (end.y - H.p0.y) * u * u + 620 * u * (1 - u), lerp(H.p0.z, end.z, u)); H.G.rotation.set(back * (-1.95 * sst(0, 1, u) - 0.5 * Math.sin(u * 3.14)), 0, s * 0.5 * u); if (u >= 1 && !H.down) { H.down = true; const p = this.w(tx, tz, 40); this.loud('S_Slam', p, 1.2, 0.6); fx.dust(p, [0.6, 0.5, 0.36], 420); this.chips(p, 12, H.i ? [[0.72, 0.24, 0.18], [0.8, 0.34, 0.24]] : [[0.12, 0.5, 0.44], [0.16, 0.6, 0.5]], 640, 34); g.shakeAt(p, 900); this.hatBody(tx, tz); if (this.host) this.each(p, 420, (E) => this.smash(E, 1)); } }
    // the bridge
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
  hatBody(x, y) { const b = this.wall(x, y, 460, 420, 330, 0, 2); void b; }
  shoot(from, job) { this.spare = this.spare || []; const m = this.spare.pop() || this.piece(C.shotStone(), this.root); m.visible = true; m.position.copy(from); const d = from.distanceTo(job.to); this.fly.push({ m, from, to: job.to, k: job.k, q: job.q, t: 0, H: 500 + d * 0.11 }); }
  mark() { const p = this.g.player.pos, [px, py] = this.loc(p); if (this.open) { if (py > 0) return null; const a = Math.hypot(px - SIDE[0], py) < Math.hypot(px, py) ? [SIDE[0], 0] : [0, 0]; return { pos: this.w(a[0], a[1], 330), text: 'Into the castle' }; } const M = this.mant[0].G.position; return M.z - p.z > 1500 ? { pos: M.clone().add(V3(0, 330, 0)), text: 'The front line' } : null; }
  panel() { if (this.open) { const f = clamp((this.share() - BREAK) / (0.8 - BREAK), 0, 1); return this.loc(this.g.player.pos)[1] < 0 ? { title: 'GOAL', text: 'Get into the castle', prog: '', frac: 0, how: 'Go through the gate or the hole in the wall.' } : { title: 'GOAL', text: 'Take the outer ward', prog: `${Math.floor(f * 100)}%`, frac: f }; } const f = clamp(this.share() / BREAK, 0, 1); return { title: 'GOAL', text: 'Bring down the castle gate', prog: `${Math.floor(f * 100)}%`, frac: f, how: this.t < 26 ? this.line : '' }; }
  extra() { return [this.st, Math.round((this.fr || 0) * 1000), this.open ? 1 : 0, this.bs ? 1 : 0, Math.round(this.ms)]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.fr = (+a[1] || 0) / 1000; this.mto = +a[4] || 0; if (this.t < 2) this.ms = this.mto; if (a[2] && !this.open && (this.t < 3 || (this.lateW = (this.lateW || 0) + 1) > 12)) this.dropWall(true); if (a[3] && !this.bs && this.t < 3) this.dropBridge(true); }
}
void TAU; void sst;

addRules({
  kingsroad: { rule: KingsRoad, name: 'The battering ram', line: 'The ram rolls forward as you kill. Clear its way to the castle.', goal: null, piece: ['The outer gate', 'Hold them off while the ram breaks the gate.', '%'] },
  gate: { rule: BrokenGate, name: 'The trebuchets', line: 'The more you kill, the faster the trebuchets fire. Bring down the gate and storm the castle.', goal: null, piece: ['The inner gate', 'Something is breaking out. Hold the ward.', '%'] },
});
