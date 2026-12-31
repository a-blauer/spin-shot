// (NOTES 594) Ropes to swing on: three of them hang from a spar over the gap between two ships. Step up to one at the rail, press F, and it carries you over; let go of by itself on the other side, or with the jump key before that.
// Each player's own machine moves him; the others are told which rope has gone. Over the wire: sr [which, who, which way]
import * as THREE from 'three';
import { V3, clamp } from './rules_journey.js';
import * as F from './props_fleet.js';

const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, TIME = 1.45, BACK = 1.5;
export class Swings {
  // o: { xs, y0, y1: the rails (local y), at: [y, z] what they hang from, len: from there to the knot one holds, shut() → they are still tied up }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.me = null; this.near = null; const [py, pz] = o.at; this.pz = pz; this.py = py; const d0 = o.y0 - 40 - py, d1 = o.y1 - 60 - py; this.a0 = Math.asin(clamp(d0 / o.len, -0.9, 0.9)); this.a1 = Math.asin(clamp(d1 / o.len, -0.9, 0.9));
    this.L = o.xs.map((x, i) => { const G = new THREE.Group(); G.position.copy(Ru.abs(x, py, pz)); Ru.root.add(G); Ru.piece(F.swingRope(), G); return { i, x, G, a: 0, st: 'up', t: 0, by: 0 }; }); const g = Ru.g; this.hold_ = (Q, dt) => this.hold(Q, dt); this.go_ = (Q) => this.jump(Q);
    this.usable = { type: 'Quest', pos: V3(), useRadius: 380, enabled: true, near: null, isUsable: () => !!this.pick(), prompt: () => '[F] Swing across', q: { usable: () => !!this.pick(), prompt: () => '', use: (P) => this.use(P) } }; g.mech.objs.push(this.usable);
  }
  off() { const g = this.R.g, L = g.mech.objs, i = L.indexOf(this.usable); if (i >= 0) L.splice(i, 1); if (g.player.focus === this.usable) g.player.focus = null; if (g.carry === this.hold_) g.carry = null; if (g.letGo === this.go_) g.letGo = null; }
  // where the knot is, a rope at angle a
  knot(q, a, out = V3()) { const l = this.o.len; return out.copy(this.R.abs(q.x, this.py + Math.sin(a) * l, this.pz - Math.cos(a) * l)); }
  drop(live) { for (const q of this.L) { q.st = live ? 'fall' : 'rest'; q.t = live ? -0.12 * q.i : 0; q.a = live ? 0.05 : this.a0; } if (live) this.R.loud('S_RopeDrop', this.L[1].G.position, 1.4, 1); }
  pick() { const R = this.R, P = R.g.player; if (this.me || this.o.shut() || P.dead || P.downed || R.g.carry) return null; let b = null, bd = 360; for (const q of this.L) { if (q.st !== 'rest') continue; const k = this.knot(q, q.a), d = Math.hypot(k.x - P.pos.x, k.z - P.pos.z); if (d < bd) { bd = d; b = q; } } this.near = b; if (b) this.usable.pos.copy(this.knot(b, b.a)); return b; }
  // the rope nearest to somebody that hangs ready
  xNear(p) { const x = this.R.loc(p)[0]; let b = null, bd = 1e9; for (const q of this.L) { const d = Math.abs(q.x - x) + (q.st === 'rest' ? 0 : 900); if (d < bd) { bd = d; b = q; } } return b ? b.x : 0; }
  id() { return String(this.R.g.net.me || 'me'); }
  use(P) { const q = this.near || this.pick(), g = this.R.g; if (!q || this.me || q.st !== 'rest') return; if (P.sliding) P.endSlide(); if (P.grappling) P.endGrapple(false); this.me = { q, t: 0, from: P.pos.clone() }; g.carry = this.hold_; g.letGo = this.go_; const m = [q.i, this.id()]; if (this.R.host) this.R.cue('sr', m); else { this.go(q); this.R.ask(['sr', ...m]); } g.audio.play('S_RopeGrip', 0.9, 1); }
  go(q) { q.st = 'go'; q.t = 0; this.R.loud('S_RopeCreak', q.G.position, 0.9, 1); }
  asked(a) { if (a[0] !== 'sr') return; const q = this.L[a[1] | 0]; if (q && q.st === 'rest') this.R.cue('sr', [a[1] | 0, String(a[2] || '').slice(0, 40)]); }
  cued(kind, a) { if (kind !== 'sr') return false; if (Array.isArray(a) && !(a[1] === this.id() && !this.R.host)) { const q = this.L[a[0] | 0]; if (q) this.go(q); } return true; }
  jump(Q) { if (!this.me || this.me.t < 0.45) return false; this.leave(Q, 420); return true; }
  // off it, with the speed it had
  leave(Q, up = 160) { const M = this.me, g = this.R.g; this.me = null; if (g.carry === this.hold_) g.carry = null; if (g.letGo === this.go_) g.letGo = null; const s = M.q.t / TIME; Q.vel.set(0, up, s > 0.55 ? 980 : 620); Q.grounded = false; Q.timeSinceJump = 0; Q.airJumps = 0; }
  // how far it has swung, u from 0 to 1: slow off the rail, quick over the water, slow at the end
  sway(u) { return this.a0 + (this.a1 - this.a0) * (0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1))); }
  hold(Q, dt) {
    const M = this.me, g = this.R.g; if (!M) return false; if (Q.dead || Q.downed) { this.me = null; if (g.carry === this.hold_) g.carry = null; return false; } M.t += dt; const q = M.q, k = this.knot(q, q.a), u = ease(M.t / 0.22); Q.pos.set(M.from.x + (k.x + 66 - M.from.x) * u, M.from.y + (k.y + 6 - M.from.y) * u, M.from.z + (k.z - 52 - M.from.z) * u); Q.vel.set(0, 0, 0); Q.grounded = false; Q.timeSinceJump = 0.3; Q.sliding = false; Q.wallRunning = false; Q.airJumps = 0; Q.fovKick = Math.max(Q.fovKick || 0, 5 * Math.sin(Math.PI * clamp(q.t / TIME, 0, 1)));
    if (q.t >= TIME * 0.985) this.leave(Q); return true;
  }
  frame(dt) {
    const T = this.R.t; for (const q of this.L) { q.t += dt;
      if (q.st === 'up') q.a = 1.72 + 0.02 * Math.sin(T + q.i); else if (q.st === 'fall') { if (q.t > 0) { q.a += (this.a0 - q.a) * Math.min(1, dt * 2.6); if (q.t > 1.6) { q.st = 'rest'; q.t = 0; } } else q.a = 1.72; } else if (q.st === 'go') { q.a = this.sway(q.t / TIME); if (q.t > TIME + 0.12) { q.st = 'back'; q.t = 0; } } else if (q.st === 'back') { q.a = this.a1 + (this.a0 - this.a1) * (0.5 - 0.5 * Math.cos(Math.PI * clamp(q.t / BACK, 0, 1))); if (q.t > BACK) { q.st = 'rest'; q.t = 0; } } else q.a = this.a0 + 0.018 * Math.sin(T * 1.1 + q.i * 2);
      q.G.rotation.x = -q.a; }
  }
}
