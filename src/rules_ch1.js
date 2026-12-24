// (NOTES 446) Chapter 1, the Siege of Thistlekeep: what each of its maps does with the horde you put down.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, TAU, rnd, clamp } from './rules_journey.js';
import { R } from './mapkit.js';
import { shape } from './propkit.js';
import { sst } from './terrain.js';
import { ROAD, GATES, RAM0 } from './ch1_road.js';
import { buildCharacter, animateCharacter, compactCharacter } from './character.js';
import { DEFAULT_LOOK } from './cosmetics.js';
import * as C from './props_castle.js';

const lerp = (a, b, t) => a + (b - a) * t, BARK = [[0.42, 0.29, 0.22], [0.53, 0.38, 0.28], [0.77, 0.27, 0.18], [0.34, 0.23, 0.18]];
export const MILITIA = [{ hat: 'stocking', beard: 'round', outfit: 'mechanic', haircol: 'ginger' }, { hat: 'beanie', beard: 'long', outfit: 'lumber', tone: 't1', haircol: 'grey' }, { body: 'f', hat: 'stocking', beard: 'none', stache: 'none', hair: 'braids', outfit: 'drifter', tone: 't2', haircol: 'black' }, { hat: 'pot', beard: 'forked', outfit: 'mechanic', tone: 't4', haircol: 'black' }];
export const gnome = (i) => compactCharacter(buildCharacter(Object.assign({}, DEFAULT_LOOK, MILITIA[i % MILITIA.length])));

// ================================================================== the King's Road
// The ram rolls up the road by the share of the horde that is down, and batters its way through three walls of root the same way.
const SHARE = [[0, 0.03, 0.22, 0.34], [0, 0.34, 0.55, 0.67], [0, 0.67, 0.8, 1]];   // for each wall: when it sets off for it, when it gets there, when the wall comes down
const NOSE = 470, MAXV = 430, NAMES = ['The King’s Arch is open', 'The bridge is open', 'The barbican is open'];
// the last of the three is a pair of doors with the root grown over them
const leaf = (w, h) => ['cleaf|' + w + '|' + h, shape((G) => { const n = 5; for (let i = 0; i < n; i++) G.box(w * (i + 0.5) / n, 0, h / 2, w / n / 2 - 1.5, 15, h / 2, i % 2 ? C.CC.wood : C.CC.woodL); for (const z of [0.14, 0.5, 0.86]) for (const s of [-1, 1]) { G.box(w / 2, s * 18, h * z, w / 2, 4, 17, C.CC.iron); for (let i = 0; i < 5; i++) G.blob(w * (i + 0.5) / 5, s * 23, h * z, 7, 5, 7, C.CC.ironL, { nu: 7, nv: 5 }); } })];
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
      else { Q.leaves = [-1, 1].map((s) => { const H = new THREE.Group(); H.position.set(s * 280, 0, 90); H.rotation.y = s > 0 ? Math.PI : 0; Q.G.add(H); this.piece(leaf(278, 640), H); return H; }); this.piece(C.rootWall(700, 560, 9), Q.m, 0, -60, -20); this.piece(C.rootPores(560, 520, 3), Q.m, 0, -80, 0, 0, 1, 1.3); Q.rest = []; }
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
void TAU; void sst;

addRules({
  kingsroad: { rule: KingsRoad, name: 'The battering ram', line: 'The ram rolls forward as you kill. Clear its way to the castle.', goal: null, piece: ['The outer gate', 'Hold them off while the ram breaks the gate.', '%'] },
});
