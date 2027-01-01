// (NOTES 607) The clocks that stop time: a small house on two legs, a dial to the front and one to the back, and a pendulum that swings and glows between the legs. Shoot one: both birds jump out, get as far as the first half of
// what they have to say, and time stands still (halt.js) for five seconds; then they say the rest. All the clocks of the town are wound by one spring: after that every one of them is dark, its long hand runs once
// round the dial, and when that is back at thirteen they swing again. The host says when; what is seen and heard every machine does for itself.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import * as P from './props_clock.js';

export const STOP = 5, SHORT = 2.4, WIND = 17;
const DG = 57.2958, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, AMB = [1, 0.70, 0.26], Q = P.CUCKOO;
export class Cuckoos {
  // o: { at: [[x, y, turn]], on(i): may this one be shot now, long(): for how long time stands still }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.st = 0; this.e = 0; this.T = STOP; this.i = -1; this.by = null; this.used = 0; this.L = o.at.map(([x, y, a], i) => {
      const G = Ru.group(x, y, -6, a), e = { i, x, y, G, out: 0, a: rnd(0, 6), f: 1 }; Ru.piece(P.cuckoo(), G); e.lit = Ru.piece(P.cuckGlow(), G, 0, 0, 0, 0, 1, 0.55); e.lit.userData.noShadow = true;
      e.pend = new THREE.Group(); e.pend.position.set(0, Q.pend, 0); G.add(e.pend); Ru.piece(P.pendulum(), e.pend); e.bob = Ru.piece(P.pendGlow(), e.pend, 0, 0, 0, 0, 1, 1); e.bob.userData.noShadow = true;
      e.side = [0, 180].map((w) => { const S = new THREE.Group(); S.rotation.y = -w / DG; G.add(S); const B = new THREE.Group(); S.add(B); Ru.piece(P.cuckBird(w ? 1 : 0), B, 0, 0, 0, 0, 1.15); const F = [-1, 1].map((d) => { const H = new THREE.Group(); H.position.set(d * 23, Q.door, -Q.y - 7); S.add(H); Ru.piece(P.cuckFlap(-d), H, 0, 0, 0); return H; }), M = [0, 1].map((k) => { const H = new THREE.Group(); H.position.set(0, Q.dial, -Q.y - 9 - k * 2); S.add(H); Ru.piece(P.cuckHand(k), H); return H; }); return { B, F, M }; });
      const z = Ru.gh(x, y); e.p = Ru.abs(x, y, z + Q.pend - Q.len); e.top = Ru.abs(x, y, z + Q.door); e.T = Ru.target({ x, y, z0: 40, r: 112, h: 430, hp: 0.5, clock: i, col: AMB }); return e;
    });
  }
  ready(T) { const e = this.L[T.clock]; return !!e && this.st === 0 && !this.R.g.halt.on && this.o.on(e.i); }
  get free() { return this.st === 0 ? this.L.filter((e) => this.o.on(e.i)) : []; }
  // the host: one of them has been shot
  stop(i) { if (this.st !== 0 || !this.L[i] || this.R.g.halt.on) return; this.R.cue('ck', [i, this.o.long()]); }
  cued(kind, a) { if (kind !== 'ck') return false; if (Array.isArray(a)) this.go(a[0] | 0, +a[1] || STOP, true); return true; }
  go(i, T, live) {
    const g = this.R.g, e = this.L[i]; this.st = 1; this.e = 0; this.T = T; this.i = i; this.used++; g.halt.start(T, live); if (!live || !e) return; this.R.loud('S_CuckooA', e.top, 1.7, 1); g.audio.play('S_TimeStop', 0.9, 1); g.fx.flash(e.p, AMB, 360, 0.2, true); this.air(g.player.pos);
  }
  // leaves and motes that hang about you while it lasts
  air(p) { const g = this.g || this.R.g; for (let i = 0; i < 64; i++) { const a = rnd(0, 6.283), r = rnd(220, 1500), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, s = i % 3; g.fx.add({ pos: V3(x, g.zoneZ(x, z) + rnd(50, 620), z), vel: V3(rnd(40, 150), rnd(-60, -20), rnd(-40, 40)), drag: 0.1, gravity: 20, life: rnd(1.6, 3), size0: s ? rnd(10, 20) : rnd(7, 12), size1: 9, rot: rnd(0, 360), rotVel: rnd(-260, 260), c0: s === 0 ? [1, 0.86, 0.5, 0.9] : s === 1 ? [0.62, 0.70, 0.88, 1] : [0.80, 0.70, 0.46, 1], c1: [0.6, 0.64, 0.76, 0], fadeIn: 0.05, fadeOut: 0.8, ...(s ? { tex: 'FX_Shard', kind: 'sprite' } : { tex: 'FX_Disc', glow: 0.6 }) }); const P0 = g.fx.parts[g.fx.parts.length - 1]; if (P0) { P0.hang = true; P0.age = P0.life * 0.12; } } }
  get bits() { return [this.st, Math.round(this.e * 10), this.i, this.T]; }
  sync(a) { if (!Array.isArray(a)) return; const st = a[0] | 0, e = (+a[1] || 0) / 10; if (st === this.st) { if (st === 2 && Math.abs(e - this.e) > 1.2) this.e = e; return; } if (st === 1 && this.st === 0) { const T = +a[3] || STOP; this.go(a[2] | 0, Math.max(0.3, T - e), false); this.e = 0; this.T = T - e; } else if (st === 2 && this.st === 0 && e < WIND - 1) { this.st = 2; this.e = e; } }
  frame(dt) {
    this.t += dt; const R = this.R, g = R.g, cam = g.camera.position, T = this.t; if (this.st) { this.e += dt; if (this.st === 1 && this.e >= this.T) { const e = this.L[this.i]; this.st = 2; this.e = 0; if (e) R.loud('S_CuckooB', e.top, 1.7, 1); g.audio.play('S_TimeGo', 0.9, 1); } else if (this.st === 2 && this.e >= WIND) { this.st = 0; this.e = 0; let near = null, d = 4e6; for (const e of this.L) { if (!this.o.on(e.i)) continue; const q = e.p.distanceToSquared(g.player.pos); if (q < d) { d = q; near = e; } } if (near) R.loud('S_ClockReady', near.p, 1, 1); } }
    const beat = Math.floor(T / 0.8);
    for (const e of this.L) {
      const on = this.o.on(e.i), live = this.st === 0 && on, me = this.i === e.i, far = cam.distanceToSquared(e.p); e.G.visible = far < 1.4e8; if (!e.G.visible) continue; e.f += ((live ? 1 : this.st === 1 && me ? 1.25 : 0) - e.f) * Math.min(1, dt * 6); e.lit.visible = e.f > 0.04; e.bob.visible = e.f > 0.04; e.lit.material.uniforms.uGlow.value = 0.62 * Math.min(1, e.f); e.bob.material.uniforms.uGlow.value = Math.min(1.2, e.f);
      // it swings; it hangs where it was when time stood still; it runs down and hangs; and it begins again
      const amp = this.st === 1 ? 1 : this.st === 2 ? (this.e < 2.4 ? 1 - ease(this.e / 2.4) : this.e > WIND - 1.6 ? ease((this.e - WIND + 1.6) / 1.6) : 0) : 1; if (this.st !== 1) e.a += dt * Math.PI / 0.8; e.pend.rotation.z = (on ? 0.30 : 0.06) * amp * Math.sin(e.a);
      if (live) { g.fx.halo(_p.copy(e.p).addScaledVector(_x.set(Math.cos(e.G.rotation.y), 0, -Math.sin(e.G.rotation.y)), Math.sin(e.pend.rotation.z) * Q.len), AMB, 330, 0.42, 0.2); if (far < 1.1e6 && beat !== e.beat) { e.beat = beat; R.loud('S_ClockTick', e.p, 0.35, beat % 2 ? 1 : 0.92); } }
      // the birds: out in a jump, and in again when they have said the rest; the hands
      const want = this.st === 1 && me ? 1 : this.st === 2 && me && this.e < 0.75 ? 1 : 0; e.out += (want - e.out) * Math.min(1, dt * (want ? 22 : 9)); const o = e.out, bob = this.st === 2 && me ? 9 * Math.abs(Math.sin(this.e * 14)) : 0, m = this.st === 2 ? ease(this.e / WIND) * 0.999 : 0;
      for (const S of e.side) { S.B.visible = o > 0.02; S.B.position.set(0, Q.door - 8 + bob * 0.4, -Q.y + 42 - 104 * o); S.B.rotation.x = -0.10 * o + bob * 0.02; S.F[0].rotation.y = -2.1 * Math.min(1, o * 3); S.F[1].rotation.y = 2.1 * Math.min(1, o * 3); S.M[0].rotation.z = m * 6.2832 / 13; S.M[1].rotation.z = m * 6.2832; }
    }
  }
}
const _p = new THREE.Vector3(), _x = new THREE.Vector3();
