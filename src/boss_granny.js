// (NOTES 579) Granny Gulp, the end of level 29, as something that can be hit: how she moves is granny.js, what she does with it boss_granny_ai.js. Here every move of hers is given its stance, the bottle in her hand, how round she is and how long her
// legs are; all of that goes by the name of the move and its time, so that every machine sees the same.
// Whoever has her (B: a creature of the game, or a level that lets her play a scene) says where she stands (feet), which way (yaw3) and what she is in the middle of: set({ n, t, u }).
import * as THREE from 'three';
import { addBlight, madeHere } from './blight.js';
import { isFolk, folkDraw } from './folk.js';
import { Body3D } from './body3d.js';
import { FIST } from './granny.js';
import { thing } from './pickup3d.js';
import { V3, clamp } from './bosskit.js';

export const SIZE = 1.55, LEGS = 135, BOT = 40;      // how big she is; how much longer her legs get (in her own units); how high a bottle is
const UP = V3(0, 1, 0), ONES = [1, 1, 1], ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, back = (t, c = 1.6) => { t = clamp(t, 0, 1) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
// [stance, its time, how round she is, how long her legs are]
const jelly = (t, a = 0.22) => a * Math.exp(-t * 7) * Math.sin(t * 26);
const MOVES = {
  roar: (t) => ['laugh', t], burp: (t, u) => ['burp', t], hic: (t) => ['hic', t], puff: (t) => ['float', t, back(t / 0.5) + jelly(t)], bob: (t) => ['float', t + 0.5, 1 + 0.03 * Math.sin(t * 9)], fall: (t) => ['drop', t, 1], bounce: (t, u) => (t < (u || 0.9) * 0.55 ? ['float', t, 1 - jelly(t, 0.30)] : ['drop', t - (u || 0.9) * 0.55, 1]), splat: (t) => ['drop', 0.2, 1 - jelly(t, 0.34)],
  whizz: (t) => ['whizz', t, 1 - ease((t - 0.1) / 0.85)], stilt: (t) => ['stilts', t, 0, back(t / 0.42, 2.2)], stepL: (t) => ['stilts', t, 0, 1], stepR: (t) => ['stilts', t + 0.6, 0, 1], short: (t) => ['stilts', t, 0, 1 - ease(t / 0.28)],
  // over the maize, round as a ball; then the air goes out of her
  enter: (t) => (t < 1.75 ? ['float', t + 0.5, 1 + 0.03 * Math.sin(t * 7)] : t < 2.5 ? ['whizz', t - 1.75, 1 - ease((t - 1.75) / 0.7)] : t < 2.62 ? ['drop', 0.1, 0] : ['peer', (t - 2.62) * 1.5]),
};
const ROLE = { Head: [3, [0, 162, 26]], Hat: [3, [0, 178, 10]], Body: [2, [0, 112, 0]], Skirt: [21, [0, 56, 0]], ArmUpL: [7, [32, 110, 1]], ArmUpR: [10, [-32, 111, 0]], ArmLoL: [8, [42, 86, 8]], ArmLoR: [11, [-43, 87, 7]], LegFront: [15, [16, 9, 6]], LegBack: [18, [-16, 9, 6]], ShinL: [14, [16, 24, -1]], ShinR: [17, [-16, 24, -1]], Tail: [19, [12, 132, -46]] };
const _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _p = V3(), _q = new THREE.Quaternion(), _s = V3(), _x = V3(), _y = V3(), _z = V3();
export class Granny {
  constructor(B) { this.B = B; B.auraSize = 0; this.isGranny = true; this.Q = { swing: { spoonA: [0.33, 0.50], spoonB: [0.33, 0.50], spoonC: [0.32, 0.47] }, tip: [44, 104] }; this.cur = { rt: [0, 0, 0] }; this.n = ''; this.t = 0; this.u = 0; this.turn = 0.8; this.span = 1100; this.look = null; this.shift = V3(); this.rootW = new THREE.Matrix4(); this.vel = V3(); this.last = null; this.T = 0; this.quiet = false; this.alive = true; this.brew = ''; }
  get size() { return this.B.baseScale || SIZE; }
  make() { if (this.K) return true; if (!isFolk('Granny')) return false; this.K = new Body3D('Granny', this.size, [1, 1, 1], null, 0); if (!this.K.gait || !this.K.kind) { this.K = null; return false; } this.g = this.K.gait; this.K.visible = true; this.K.feet = V3(); return true; }
  set(act) { const n = act ? act.n : ''; this.fresh = n !== this.n || (act && act.t < this.t - 0.15); this.n = n; this.t = act ? act.t : 0; this.u = act && act.u ? act.u : 0; }
  at0(out) { return out.copy(this.B.feet).add(this.shift); }
  tick(dt) {
    const B = this.B; if (!B.feet || !this.make()) return; this.T += dt; const F = this.at0(_p).clone(), y = B.yaw3 || 0, s = this.size, K = this.K, g = this.g; if (this.last && dt > 0) { const j = F.distanceTo(this.last); if (j < 900 * Math.max(dt, 0.016) * 6) { _x.copy(F).sub(this.last).divideScalar(dt); _x.y = 0; this.vel.lerp(_x, Math.min(1, dt * 14)); } else g.has = false; } this.last = F;
    K.feet.copy(F); K.yaw3 = y; K.baseScale = s; K.hurtT = B.hurtT || 0; g.floor = this.floor || (() => F.y); const m = /^(gulp|toss)([RYGBPW])$/.exec(this.n), M = this.own || (m ? [m[1], this.t] : MOVES[this.n] ? MOVES[this.n](this.t, this.u) : this.n ? [this.n, this.t] : this.idle(dt)); this.brew = m ? m[2] : this.own && this.own[4] ? this.own[4] : ''; this.st = M ? M[0] : ''; this.at = M ? M[1] : 0;
    g.swell = M && M[2] ? Math.max(0, M[2]) : 0; g.tall = M && M[3] ? LEGS * M[3] : 0; g.alt = 0; g.long = /^(step|stilt)/.test(this.n) ? 1.12 : 1.0;
    // the foot that is to come down goes to the mark that has been laid for it (every machine has the marks)
    if (this.fresh && (this.n === 'stepL' || this.n === 'stepR') && this.marks) { this.fresh = false; const H = this.marks(); if (H) g.kick(this.n === 'stepL' ? 0 : 1, H.pos.x, H.pos.z, Math.max(0.12, H.delay - H.age), 250); }
    g.tick(dt, { vel: this.vel, stance: M ? { n: M[0], t: M[1], u: this.u } : null, look: this.gaze !== undefined ? this.gaze : this.look }); this.rootW.compose(F, _q.setFromAxisAngle(UP, y), _s.set(s, s, s));
  }
  // between two things she sniffs at the air, or laughs at nothing
  idle(dt) { if (this.vel.lengthSq() > 900) { this.idN = null; return null; } this.idT = (this.idT === undefined ? 2.5 : this.idT) - dt; if (this.idT <= 0 && !this.idN) { this.idN = Math.random() < 0.5 ? 'peer' : 'laugh'; this.idK = 0; } if (this.idN) { this.idK += dt; if (this.idK > 1.8) { this.idN = null; this.idT = 4 + 4 * Math.random(); } else return [this.idN, this.idK]; } return null; }
  bones() { return this.g.bones(1); }
  matrix(Q, out) { const R = ROLE[Q.role]; if (!R) return false; if (!this.K || !this.last) { out.makeTranslation(...R[1]); return true; } out.copy(this.bones()[R[0]]).multiply(_n.makeTranslation(...R[1])); if (this.shift.lengthSq() > 1) out.premultiply(_n.makeTranslation(0, this.shift.y / this.size, 0)); return true; }
  flex() { return 0; }
  // places in the world: hand (her left, the bottle), bowl (of the ladle), mouth, head
  spot(n, out = V3()) { if (!this.K || !this.last) return out.copy(this.B.feet || out); return n === 'hand' ? this.g.hand(0, this.rootW, out) : n === 'bowl' ? this.g.bowl(this.rootW, out) : n === 'mouth' ? this.g.mouth(this.rootW, out) : this.g.on(3, _x.set(0, 160, 20), this.rootW, out); }
  // along the ladle, for the line it leaves in the air (bossact.js trailTick)
  held(l, out) { if (!this.K || !this.last) return out.copy(this.B.feet || out); this.g.hand(1, this.rootW, _y); this.g.bowl(this.rootW, _z); return out.copy(_y).lerp(_z, l / 100); }
  // the bottle in her hand: which one, and whether it is there just now
  toy() { const n = this.st, t = this.at; if (!this.brew) return null; return n === 'gulp' ? (t > 0.05 && t < 1.05 ? this.brew : null) : n === 'toss' ? (t > 0.12 && t < 0.40 ? this.brew : null) : this.brew; }
  draw(lod, tint, flash, glow) { if (!this.K || !this.last) return false; this.bones(); folkDraw(this.K, this.rootW, lod, tint, flash, glow); return true; }
  wear(scene, root, o = {}) {
    if (!this.make() || !this.last) return false; if (!this.quiet) this.draw(o.lod || 0, o.tint || ONES, o.flash || 0, o.glow || null); const D = this.d || (this.d = { toys: {} }), T = this.quiet ? null : this.toy(); for (const k in D.toys) D.toys[k].visible = T === k;
    if (T) { let g = D.toys[T]; if (!g) { g = D.toys[T] = thing('brew' + T); g.matrixAutoUpdate = false; scene.add(g); } g.visible = true; this.bones(); const f = FIST[0]; _y.copy(f.h).normalize(); _x.set(1, 0, 0).addScaledVector(_y, -_y.x).normalize(); _z.crossVectors(_x, _y); g.matrix.multiplyMatrices(this.rootW, this.g.hq[0]).multiply(_n.makeBasis(_x, _y, _z).setPosition(f.c)).multiply(_n.makeTranslation(0, -BOT * 0.30, 0)).multiply(_n.makeScale(BOT, BOT, BOT)); g.matrixWorldNeedsUpdate = true; }
    return true;
  }
  show(on) { const D = this.d; if (D && !on) for (const k in D.toys) D.toys[k].visible = false; }
  undress() { const D = this.d; if (!D) return; this.d = null; for (const k in D.toys) D.toys[k].removeFromParent(); }
  still() { if (this.g) this.g.has = false; this.last = null; this.vel.set(0, 0, 0); }
}
void _m;
// ================================================================== what is shot at. Her head most
const egg = (x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(1, 12, 9); g.scale(a, b, c); g.translate(x, y, z); return g; }, cyl = (r0, r1, a, b) => { const g = new THREE.CylinderGeometry(r1, r0, b - a, 10, 1); g.translate(0, (a + b) / 2, 0); return g; };
const HITS = () => [['Head', [egg(0, 0, 2, 27, 26, 28)]], ['Hat', [egg(0, 2, -8, 22, 18, 24)]], ['Body', [egg(0, 0, 0, 34, 30, 30)]], ['Skirt', [cyl(45, 30, -40, 38)]], ...['L', 'R'].flatMap((s) => [['ArmUp' + s, [egg(0, 0, 0, 14, 18, 14)]], ['ArmLo' + s, [egg(0, 0, 0, 12, 18, 16)]], ['Shin' + s, [cyl(9, 10, -14, 16)]]]), ['LegFront', [egg(0, 0, 4, 11, 10, 20)]], ['LegBack', [egg(0, 0, 4, 11, 10, 20)]], ['Tail', [egg(0, 0, 0, 26, 30, 18)]]];
export function grannyBody() { addBlight('B_Granny', { height: 190, beast: false, lean: 0, reach: 1, parts: HITS().map(([role, geos]) => ({ role, at: ROLE[role][1], geos })) }); }
madeHere('B_Granny', grannyBody);
