// (NOTES 594) Captain Eightfinger, the end of level 32, as something that can be hit: how he moves is captain.js, his moves captain_moves.js, what he does with them boss_captain_ai.js. Here his body, his eight arms and what they hold are
// put into the picture. All of it goes by the name of the move he is in and its time, so that every machine sees the same.
// Whoever has him (B: a creature of the game, or a level that lets him play a scene) says where he stands (feet), which way (yaw3) and what he is in the middle of: set({ n, t, u }).
import * as THREE from 'three';
import { addBlight, madeHere } from './blight.js';
import { isFolk, folkDraw } from './folk.js';
import { Body3D } from './body3d.js';
import { PRIM, shapeId } from './world.js';
import { goldMat } from './gilded.js';
import { MOUTH, SIPHON, HAT } from './captain.js';
import './captain_moves.js';
import * as P from './props_cap.js';
import { KINDS } from './flykinds.js';
import { thing } from './pickup3d.js';
import { V3, clamp } from './bosskit.js';

export const SIZE = 1.5, WHIRL = 0.95, CAST = 0.62, HAUL = 0.46;
const _q3 = V3(), UP = V3(0, 1, 0), ONES = [1, 1, 1], _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _p = V3(), _q = new THREE.Quaternion(), _s = V3(), _x = V3(), _y = V3(), _z = V3();
// what he can hold: [its shape, how thick its haft is, how far up the haft the hand is]
const THINGS = { cutlass: [P.cutlass, 4.4, 1], pistol: [P.pistol, 4.6, 4], bottle: [P.bottle, 10.2, 3], open: [() => P.bottle(false), 10.2, 3], anchor: [P.anchor, 4.0, 9] };
const mesh = (pair) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const m = new THREE.Mesh(g, goldMat(g)); m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };
// what flies: a ball out of his pistol, with a streak behind it; a bottle, end over end, its cork out and rum coming with it; a drop of rum on fire
const rnd = (a, b) => a + Math.random() * (b - a);
// a pistol goes off, at m along w; a bottle is shot, up at p, and the ball that did it leaves a line in the air. Every machine sees them when the thing itself appears
function smoke(G, m, w) { G.fx.flash(m.clone().addScaledVector(w, 26), [1, 0.80, 0.40], 210, 0.09, true); for (let j = 0; j < 7; j++) G.fx.add({ pos: m.clone().addScaledVector(w, 20 + j * 7), vel: w.clone().multiplyScalar(rnd(120, 520)).add(V3(rnd(-70, 70), rnd(-20, 90), rnd(-70, 70))), drag: 3.4, life: rnd(0.45, 0.9), size0: rnd(26, 44), size1: rnd(80, 140), c0: [0.94, 0.92, 0.88, 0.75], c1: [0.80, 0.78, 0.76, 0], tex: 'FX_Puff', mist: true }); G.audio.playAt('S_CapShot', m, 1.35, 0.94 + 0.12 * Math.random()); }
function burst(G, p) {
  const E = G.boss, Q = E && !E.dead && E.puppet && E.puppet.actor; if (Q && Q.isCaptain) { const m = Q.spot('muzzle1'); smoke(G, m, p.clone().sub(m).normalize()); G.fx.beam(m, p, [1, 0.86, 0.5], 4, 0.12, true); }
  G.fx.flash(p, [1, 0.72, 0.30], 420, 0.14, true); G.audio.playAt('S_CapBurst', p, 1.5, 1); for (let i = 0; i < 22; i++) { const a = rnd(0, 6.283), v = rnd(200, 760); G.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * v, rnd(-80, 420), Math.sin(a) * v), gravity: 900, drag: 1, life: rnd(0.4, 0.8), size0: rnd(30, 70), size1: rnd(20, 90), c0: i % 3 ? [1, 0.74, 0.26, 1] : [0.55, 0.92, 0.55, 1], c1: i % 3 ? [0.95, 0.26, 0.05, 0] : [0.3, 0.6, 0.3, 0], tex: i % 3 ? 'FX_Flame' : 'FX_Shard', glow: 1 }); }
}
KINDS.CapBall = { glow: 105, make(Q, g, D, game) { if (game) smoke(game, Q.pos, Q.vel.clone().normalize()); Q.body = thing('ball'); Q.body.scale.setScalar(D * 1.05); g.add(Q.body); }, turn(Q, dt) { Q.body.rotation.x += 9 * dt; }, tick(G, Q, dt) { Q.sk = (Q.sk || 0) + dt; const l = Q.vel.length() || 1; while (Q.sk > 0.008) { Q.sk -= 0.008; const p = Q.pos.clone().addScaledVector(Q.vel, -Q.sk); G.fx.add({ pos: p, vel: V3(0, 0, 0), life: 0.17, size0: Q.radius * 1.5, size1: 6, c0: [1, 0.80, 0.42, 0.75], c1: [1, 0.42, 0.10, 0], tex: 'FX_Disc', glow: 1 }); } void l; } };
KINDS.CapRum = { glow: 70, make(Q, g) { Q.wheel = new THREE.Group(); g.add(Q.wheel); Q.body = new THREE.Mesh(PRIM.GEOS[shapeId(...P.bottle(false))], goldMat(PRIM.GEOS[shapeId(...P.bottle(false))])); Q.body.scale.setScalar(1.35); Q.body.position.y = -30; Q.wheel.add(Q.body); }, turn(Q) { Q.group.rotation.set(0, Math.atan2(-Q.vel.x, -Q.vel.z), 0); Q.wheel.rotation.x = -Q.age * 13; }, tick(G, Q, dt) { if (Math.random() < dt * 60) G.fx.add({ pos: Q.pos.clone(), vel: V3(rnd(-60, 60), rnd(-20, 60), rnd(-60, 60)), gravity: 700, life: 0.5, size0: 13, size1: 5, c0: [1, 0.72, 0.30, 0.95], c1: [0.9, 0.5, 0.2, 0], tex: 'FX_Drop' }); } };
KINDS.CapFire = { glow: 130, make(Q, g, D, game) { if (game && !(game.time - (game.capB ?? -9) < 0.4)) { game.capB = game.time; burst(game, Q.pos); } Q.body = thing('clod'); Q.body.scale.setScalar(D * 0.5); Q.body.visible = false; g.add(Q.body); }, turn() {}, tick(G, Q, dt) { Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.022) { Q.sk -= 0.022; G.fx.add({ pos: Q.pos.clone(), vel: Q.vel.clone().multiplyScalar(0.12).add(V3(rnd(-24, 24), rnd(20, 80), rnd(-24, 24))), life: rnd(0.2, 0.36), size0: rnd(46, 66), size1: 14, c0: [1, 0.78, 0.30, 1], c1: [0.95, 0.24, 0.05, 0], tex: 'FX_Flame', glow: 1 }); } } };
// what he has in his hands in each third of the fight
const SETS = [null, ['cutlass', 'pistol', 'bottle', null], ['cutlass', 'pistol', 'pistol', 'anchor'], ['cutlass', 'pistol', 'pistol', 'anchor']];
// ---- the anchor on its chain: in his hand, round over his head, out over the deck, and home again
const LINKS = 150, STEPL = 10.4, _i = new THREE.Matrix4();
class Anchor {
  constructor() { this.p = V3(); this.v = V3(); this.d = V3(0, 1, 0); this.a = 0; this.w = 0; this.on = false; this.from = V3(); this.to = V3(); this.st = ''; this.m = null; this.ch = null; this.has = false; this.top = V3(); }
  // Q the captain, H where his hand is, n and t what he is doing
  tick(dt, Q, H, n, t) {
    const s = Q.size, G = Q.g; this.top.copy(H); if (n !== this.nm) { const o = this.nm; this.nm = n; if (n === 'cast') { this.from.copy(this.p); this.fd = this.d.clone(); this.to.copy(H).addScaledVector(_x.set(Math.sin(Q.B.yaw3 || 0), 0, Math.cos(Q.B.yaw3 || 0)), 900); this.to.y = Q.B.feet.y; } if (n === 'haul') this.from.copy(this.p); if (n === 'whirl' && o !== 'whirl') { this.a = Math.atan2(this.p.x - H.x, this.p.z - H.z); this.w = 5; } this.hit = false; }
    if (n === 'whirl') { const k = clamp(t / 0.34, 0, 1), e = k * k * (3 - 2 * k), R = (60 + 215 * e) * s; this.w += (13.5 - this.w) * Math.min(1, dt * 5); this.a += this.w * dt; G.spinA = this.a - (Q.B.yaw3 || 0); _x.set(H.x + Math.sin(this.a) * R, H.y - 90 * s * (1 - e) - 14 * s, H.z + Math.cos(this.a) * R); this.p.lerp(_x, Math.min(1, dt * (10 + 30 * e))); this.dir(H, dt, 24); return; }
    if (n === 'cast') { const H2 = Q.markOf ? Q.markOf(61, 0.9) : null; if (H2) this.to.copy(H2.pos); const u = clamp(t / CAST, 0, 1); _x.copy(this.from).lerp(this.to, u); _x.y = this.from.y + (this.to.y + 34 * s - this.from.y) * u * u + 190 * Math.sin(Math.PI * u) * (1 - u * 0.4); this.p.copy(_x); if (u < 1) this.dir(H, dt, 26); else { _y.copy(H).sub(this.p).setY(0).normalize(); _y.y = 0.62; this.d.lerp(_y.normalize(), Math.min(1, dt * 26)).normalize(); } return; }
    if (n === 'haul') { const u = clamp(t / HAUL, 0, 1), e = u * u; _x.copy(H).setY(0); const g = Q.g.floor ? Q.g.floor(this.p.x, this.p.z) : Q.B.feet.y; _z.copy(this.from); _z.x += (H.x - this.from.x) * e; _z.z += (H.z - this.from.z) * e; _z.y = g + 22 * s + (H.y - 90 * s - g - 22 * s) * clamp((u - 0.8) / 0.2, 0, 1); this.p.copy(_z); _y.copy(H).sub(this.p); _y.y *= 0.25; this.d.lerp(_y.normalize(), Math.min(1, dt * 20)).normalize(); return; }
    // it hangs in his hand, and swings
    _y.set(0, 1, 0); this.v.addScaledVector(_z.copy(H).sub(this.last || H).divideScalar(Math.max(dt, 0.004)).clampLength(0, 900), -dt * 0.030); this.v.x += -this.sx * 60 * dt; this.v.z += -this.sz * 60 * dt; this.v.multiplyScalar(Math.exp(-dt * 2.6)); this.sx += this.v.x * dt; this.sz += this.v.z * dt; this.sx = clamp(this.sx, -0.6, 0.6); this.sz = clamp(this.sz, -0.6, 0.6); _y.set(-this.sx, 1, -this.sz).normalize(); this.d.lerp(_y, Math.min(1, dt * 14)).normalize(); this.p.lerp(H, this.has ? Math.min(1, dt * 26) : 1); this.has = true; (this.last = this.last || V3()).copy(H);
  }
  dir(H, dt, k) { _y.copy(H).sub(this.p).normalize(); this.d.lerp(_y, Math.min(1, dt * k)).normalize(); }
  draw(scene, s, on) {
    if (!on) { if (this.m) { this.m.visible = false; this.ch.visible = false; } this.has = false; return; } if (!this.m) { this.m = mesh(P.anchor()); const g = PRIM.GEOS[shapeId(...P.link())]; g.userData.keep = true; this.ch = new THREE.InstancedMesh(g, goldMat(g), LINKS); this.ch.frustumCulled = false; this.ch.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.m, this.ch); }
    this.m.visible = true; _z.set(0, 0, 1); if (Math.abs(this.d.z) > 0.9) _z.set(1, 0, 0); _x.crossVectors(this.d, _z).normalize(); _z.crossVectors(_x, this.d); this.m.matrix.makeBasis(_x, this.d, _z).setPosition(this.p).scale(_s.set(s * 1.12, s * 1.12, s * 1.12)); this.m.matrixWorldNeedsUpdate = true;
    // the chain, from his hand to its ring; it hangs through when there is more of it than there has to be
    const a = this.top, b = _p.copy(this.p).addScaledVector(this.d, 9 * s), l = a.distanceTo(b), n = Math.min(LINKS, Math.ceil(l / (STEPL * s))); this.ch.visible = n > 1; this.ch.count = n > 1 ? n : 0; if (n > 1) { const sag = this.nm === 'cast' || this.nm === 'whirl' ? 0.02 * l : Math.min(60, 0.05 * l); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, y = -4 * sag * u * (1 - u), dy = -4 * sag * (1 - 2 * u); _y.set(b.x - a.x, b.y - a.y + dy, b.z - a.z).normalize(); _x.set(0.01, 1, 0.02).cross(_y).normalize(); _z.crossVectors(_x, _y); if (i % 2) { _x.copy(_z); _z.crossVectors(_x, _y); } _i.makeBasis(_x, _y, _z).setPosition(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + y, a.z + (b.z - a.z) * u).scale(_s.set(s, s, s)); this.ch.setMatrixAt(i, _i); } this.ch.instanceMatrix.needsUpdate = true; }
  }
  off() { if (this.m) { this.m.removeFromParent(); this.ch.removeFromParent(); this.ch.dispose(); this.m = this.ch = null; } }
}
Anchor.prototype.sx = 0; Anchor.prototype.sz = 0;
const ROLE = { Head: [3, [0, 172, 8]], Bag: [19, [0, 212, -46]], Hat: [20, [0, 244, 4]], Body: [2, [0, 100, 0]], Skirt: [1, [0, 56, 0]], ArmA: [7, [50, 106, 6]], ArmB: [10, [-50, 106, 6]], ArmC: [13, [46, 80, 9]], ArmD: [16, [-46, 80, 9]] };
export class Captain {
  constructor(B) { this.B = B; B.auraSize = 0; this.isCaptain = true; this.Q = { swing: {}, tip: [20, 118] }; this.cur = { rt: [0, 0, 0] }; this.n = ''; this.t = 0; this.u = 0; this.turn = 0.8; this.span = 1100; this.look = null; this.shift = V3(); this.rootW = new THREE.Matrix4(); this.vel = V3(); this.last = null; this.T = 0; this.quiet = false; this.alive = true; this.items = SETS[1].slice(); this.phase = 1; this.alt = 0; this.anc = new Anchor(); this.sky = null; }
  get size() { return this.B.baseScale || SIZE; }
  make() { if (this.K) return true; if (!isFolk('Captain')) return false; this.K = new Body3D('Captain', this.size, [1, 1, 1], null, 0); if (!this.K.gait || !this.K.kind) { this.K = null; return false; } this.g = this.K.gait; this.K.visible = true; this.K.feet = V3(); for (const A of this.g.arms) A.strainC = this.K.strainC; return true; }
  set(act) { const n = act ? act.n : ''; this.fresh = n !== this.n || (act && act.t < this.t - 0.15); this.n = n; this.t = act ? act.t : 0; this.u = act && act.u ? act.u : 0; }
  at0(out) { return out.copy(this.B.feet).add(this.shift); }
  tick(dt) {
    const B = this.B; if (!B.feet || !this.make()) return; this.T += dt; const F = this.at0(_p).clone(), y = B.yaw3 || 0, s = this.size, K = this.K, g = this.g; if (this.last && dt > 0) { const j = F.distanceTo(this.last); if (j < 900 * Math.max(dt, 0.016) * 6) { _x.copy(F).sub(this.last).divideScalar(dt); _x.y = 0; this.vel.lerp(_x, Math.min(1, dt * 14)); } else g.still(); } this.last = F;
    K.feet.copy(F); K.yaw3 = y; K.baseScale = s; K.hurtT = B.hurtT || 0; g.floor = this.floor || (() => F.y); g.alt = this.alt; this.idle(dt); const fl = this.fl && this.fl.n ? this.fl : null, n = this.n === 'roar' ? (this.phase > 2 ? 'turn3' : 'turn2') : this.n || (fl ? fl.n : ''), t = !this.n && fl ? fl.t : this.t; this.nn = n; if (!this.own) this.hold(n, t); g.arms2 = this.items[2] === 'pistol'; g.sky = this.sky; for (let i = 0; i < 4; i++) { const it = this.items[i], T = it && THINGS[it]; g.full[i] = !!T; g.haft[i] = T ? T[1] : 7; } if (this.grab !== undefined) { g.full[this.grab] = true; g.haft[this.grab] = 8; }
    let u = this.u; if (/^slap/.test(n)) { const H = this.markOf ? this.markOf(59, 0.9) : null; if (H && H.sh) this.slapH = Math.PI / 2 - H.sh.yaw; else if (!this.markOf) this.slapH = this.u; else if (this.slapH === undefined || this.fresh) this.slapH = y; u = this.slapH; }
    g.tick(dt, { vel: this.vel, stance: n ? { n, t, u } : null, look: this.gaze !== undefined ? this.gaze : this.look }); this.rootW.copy(g.root); if (this.items[3] === 'anchor') this.anc.tick(dt, this, this.spot('hand3', _q3), n, t); else this.anc.has = false;
  }
  // his hat by itself: where it is just now; and where it would sit. at: V3, q: how it is turned
  hatPut(at, q) { const s = this.size; this.g.hatW = (this.g.hatW || new THREE.Matrix4()).compose(at, q, _s.set(s, s, s)).multiply(_m.makeTranslation(-HAT[0], -HAT[1], -HAT[2])); }
  hatAt(out, q) { const H = this.g.hatW || this.g.hatHome; H.decompose(out, q || _q, _s); return out.set(...HAT).applyMatrix4(H); }
  // nothing to do for a moment: he has a drink, while he has a bottle, or he laughs at you. (Each machine for itself: it means nothing.)
  idle(dt) {
    if (this.n || this.own || this.vel.lengthSq() > 3600 || this.alt > 1) { this.it = 0; this.fl = null; return; } this.it = (this.it || 0) + dt; if (!this.fl && this.it > 0.75) { const r = Math.random(); this.fl = r < 0.55 && this.phase < 2 ? { n: 'swig', T: 1.85 } : r < 0.85 ? { n: 'laugh', T: 1.6 } : { n: '', T: 1 }; this.fl.t = 0; } if (this.fl && (this.fl.t += dt) > this.fl.T) { this.fl = null; this.it = -1.4 * Math.random(); }
  }
  // what is in each hand at this moment of the move
  hold(n, t) {
    const L = SETS[this.phase] || SETS[1]; for (let i = 0; i < 4; i++) this.items[i] = L[i]; if (n === 'shotR' && t > 0.52 && t < 0.60) this.items[1] = null; if (n === 'rum') { this.items[2] = t > 0.33 && t < 1.10 ? null : this.phase > 1 && (t >= 1.24 || t < 0.04) ? 'pistol' : 'bottle'; } if (n === 'turn2') { this.items[2] = t < 0.42 ? 'bottle' : t < 0.82 ? null : 'pistol'; this.items[3] = t < 1.36 ? null : 'anchor'; }
  }
  bones() { return this.g.M; }
  matrix(Q, out) { const R = ROLE[Q.role]; if (!R) return false; if (!this.K || !this.last) { out.makeTranslation(...R[1]); return true; } out.copy(this.bones()[R[0]]).multiply(_n.makeTranslation(...R[1])); const l = (this.shift.y + this.alt) / this.size; if (Math.abs(l) > 0.5) out.premultiply(_n.makeTranslation(0, l, 0)); return true; }
  flex() { return 0; }
  // places in the world: mouth, siphon, head, hand0 to hand3 (the grip), muzzle0 to muzzle3 (of a pistol in it), blade (its middle)
  spot(n, out = V3()) { if (!this.K || !this.last) return out.copy(this.B.feet || out); const g = this.g, m = /^(hand|muzzle|tip)(\d)$/.exec(n); if (m) return out.set(...(m[1] === 'hand' ? [0, 0, 0] : m[1] === 'muzzle' ? [0, 18, 58] : [0, 110, -8])).applyMatrix4(g.arms[+m[2]].grip); return n === 'mouth' ? g.on(3, MOUTH, out) : n === 'siphon' ? g.on(3, SIPHON, out) : g.on(3, _x.set(0, 172, 10), out); }
  // along the blade, for the line it leaves in the air (bossact.js trailTick)
  held(l, out) { if (!this.K || !this.last) return out.copy(this.B.feet || out); return out.set(0, 14 + l * 1.05, 0).applyMatrix4(this.g.arms[0].grip); }
  draw(lod, tint, flash, glow) { if (!this.K || !this.last) return false; folkDraw(this.K, this.rootW, lod, tint, flash, glow); for (const A of this.g.arms) if (!A.hide) folkDraw(A, this.rootW, lod, tint, flash, glow); return true; }
  wear(scene, root, o = {}) {
    if (!this.make() || !this.last) return false; if (!this.quiet) this.draw(o.lod || 0, o.tint || ONES, o.flash || 0, o.glow || null); const D = this.d || (this.d = { L: [null, null, null, null] });
    for (let i = 0; i < 4; i++) { const it0 = this.quiet ? null : this.items[i], it = it0 === 'anchor' ? null : it0, c = D.L[i]; if (c && c.k !== it) { c.m.visible = false; D[c.k + i] = c; D.L[i] = null; } if (!it || !THINGS[it]) continue; let q = D.L[i] || D[it + i]; if (!q) { q = D[it + i] = { k: it, m: mesh(THINGS[it][0]()) }; scene.add(q.m); } D.L[i] = q; q.m.visible = true; q.m.matrix.copy(this.g.arms[i].grip).multiply(_m.makeTranslation(0, -THINGS[it][2], 0)); q.m.matrixWorldNeedsUpdate = true; }
    this.anc.draw(scene, this.size, !this.quiet && this.items[3] === 'anchor' && this.anc.has); return true;
  }
  show(on) { const D = this.d; if (D && !on) { for (const c of D.L) if (c) c.m.visible = false; if (this.anc.m) { this.anc.m.visible = false; this.anc.ch.visible = false; } } }
  undress() { this.anc.off(); const D = this.d; if (!D) return; this.d = null; for (const k in D) if (D[k] && D[k].m) D[k].m.removeFromParent(); for (const c of D.L) if (c) c.m.removeFromParent(); }
  still() { if (this.g) this.g.still(); this.last = null; this.vel.set(0, 0, 0); }
}
void clamp; void UP; void _q; void _s; void _y; void _z;
// ================================================================== what is shot at. His head most
const egg = (x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(1, 12, 9); g.scale(a, b, c); g.translate(x, y, z); return g; }, cyl = (r0, r1, a, b) => { const g = new THREE.CylinderGeometry(r1, r0, b - a, 10, 1); g.translate(0, (a + b) / 2, 0); return g; };
const HITS = () => [['Head', [egg(0, -4, 4, 44, 48, 40)]], ['Bag', [egg(0, 2, 0, 46, 36, 50)]], ['Hat', [egg(0, 4, 0, 52, 20, 40)]], ['Body', [egg(0, 0, 0, 44, 32, 33)]], ['Skirt', [cyl(54, 36, -28, 22)]], ...['A', 'B', 'C', 'D'].map((s) => ['Arm' + s, [egg(0, 0, 0, 22, 18, 20)]])];
export function captainBody() { addBlight('B_Captain', { height: 262, beast: false, lean: 0, reach: 1, parts: HITS().map(([role, geos]) => ({ role, at: ROLE[role][1], geos })) }); }
madeHere('B_Captain', captainBody);
