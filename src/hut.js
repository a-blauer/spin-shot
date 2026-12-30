// (NOTES 579) Granny's house, on its hen's legs (props_granny.js: hutBody, hutThigh, hutShin, hutFoot). It sits across the way into her yard, chained by the ankle. When the padlock is shot it gets up, shakes itself, has a look at
// who that was, hops over the fence and goes round to the yard; there it stands behind the maize and looks over it. Two bones to a leg, feet that stay where they stand; the house over them moves like the body of a hen: down, and its front forward with every step.
// Local units as everywhere (x across, y ahead, z up); inside here three's: x, up, ahead.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import * as P from './props_granny.js';
const H_ = P.HUT, D2 = Math.PI / 180, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, back = (t) => { t = clamp(t, 0, 1); const c = 1.35; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, sst = (a, b, x) => ease((x - a) / (b - a)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const LOW = 84, UPH = 960, OUT = 740, DUST = [0.72, 0.60, 0.42];
export const T_GO = { up: 0.45, shake: 2.0, look: 2.95, crouch: 4.5, hop: 5.05, land: 6.25, off: 6.9 };
export class Hut {
  // o: at [x, y], hop [x, y] where it comes down outside, sit [x, y] where it sits down in the end
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.st = 'sit'; this.p = Ru.w(...o.at); this.p.y = 0; this.yaw = 0; this.h = LOW; this.pt = this.rl = this.tw = 0; this.ph = 0; this.v = 0; this.G = new THREE.Group(); this.B = new THREE.Group(); Ru.root.add(this.G); this.G.add(this.B); Ru.piece(P.hutBody(), this.B); this.win = Ru.piece(P.hutGlow(), this.B, 0, 0, 0, 0, 1, 1.1);
    this.legs = [-1, 1].map((e) => { const q = { e, th: new THREE.Group(), sh: new THREE.Group(), ft: new THREE.Group(), f: V3(), a: V3(), b: V3(), u: -1, T: 0.5, yaw: 0, lift: 0 }; Ru.piece(P.hutThigh(), q.th); Ru.piece(P.hutShin(), q.sh); Ru.piece(P.hutFoot(), q.ft); this.G.add(q.th, q.sh, q.ft); return q; }); this.iron = new THREE.Group(); Ru.piece(P.ankle(), this.iron); this.G.add(this.iron); for (const q of this.legs) this.under(q, q.f, OUT); this.pose();
  }
  gy(x, z) { return this.R.T_.H(x, z); }
  // where a foot belongs under the house just now
  under(q, out, ahead = 0) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), x = q.e * (H_.hip[0] + 10), z = 60 - ahead; out.set(this.p.x + x * c + z * s, 0, this.p.z - x * s + z * c); out.y = this.gy(out.x, out.z); return out; }
  get ankle() { return this.legs[1].ft.position; }
  go(live) { if (this.st !== 'sit') return; if (live) { this.st = 'go'; this.t = 0; this.R.loud('S_HutWake', this.G.position.clone().copy(this.p).setY(400), 1.6, 1); } else { this.away(); } }
  away() { this.st = 'far'; this.t = 0; this.p.copy(this.R.w(...this.o.sit)); this.p.y = 0; this.yaw = this.o.face; this.h = UPH; for (const q of this.legs) { this.under(q, q.f); q.u = -1; } this.iron.visible = false; }
  get gone() { return this.st !== 'sit' && (this.st !== 'go' || this.t > T_GO.hop + 0.35); }
  step(q, x, z, T, H) { q.a.copy(q.f); q.b.set(x, this.gy(x, z), z); q.u = 0; q.T = T; q.H = H; q.y0 = q.yaw; q.y1 = this.yaw; }
  tick(dt) {
    const R = this.R, g = R.g, t0 = this.t, t = (this.t += dt), past = (x) => t0 < x && t >= x, K = T_GO; let bob = 0; this.pt += (0 - this.pt) * Math.min(1, dt * 5); this.rl += (0 - this.rl) * Math.min(1, dt * 5);
    if (this.st === 'sit') { this.h = LOW + 5 * Math.sin(this.t * 1.4); this.rl = 0.25 * D2 * Math.sin(this.t * 0.9); }
    else if (this.st === 'go') {
      const at = V3(this.p.x, this.gy(this.p.x, this.p.z) + 200, this.p.z);
      if (t < K.up) { this.rl = 1.6 * D2 * Math.sin(t * 46) * (1 - t / K.up); } else if (t < K.hop) { const u = back((t - K.up) / 1.35), c = sst(K.crouch, K.hop, t); this.h = mix(LOW, UPH, u) - 420 * c; if (past(K.up + 0.02)) { R.loud('S_HutRise', at, 1.7, 1); g.fx.dust(at, DUST, 900); g.shakeAt(at, 700); R.chips(at, 18, [[0.45, 0.30, 0.20], [0.36, 0.24, 0.16], [0.50, 0.66, 0.28]], 620, 30); } if (past(K.up + 0.35)) { const q = this.legs[0], b = this.under(q, V3()); this.step(q, b.x, b.z, 0.42, 160); } if (past(K.up + 0.82)) { const q = this.legs[1], b = this.under(q, V3()); this.step(q, b.x, b.z, 0.42, 160); } if (t < K.shake) this.rl += 2.4 * D2 * Math.sin((t - K.up) * 7) * dt * 5 * (1 - u * 0.6); }
      // it shakes itself as a hen does, from end to end: straw, dust, a shingle or two
      if (t > K.shake && t < K.shake + 0.8) { const k = Math.sin(Math.PI * (t - K.shake) / 0.8); this.rl = 6.5 * D2 * Math.sin(t * 38) * k; this.tw = 5 * D2 * Math.sin(t * 38 + 1.2) * k; if (past(K.shake + 0.02)) R.loud('S_HutShake', at.clone().setY(at.y + 700), 1.5, 1); if (Math.random() < dt * 60) { const a = V3(this.p.x + rnd(-650, 650), at.y + rnd(700, 1900), this.p.z + rnd(-650, 650)); R.chips(a, 1, [[0.88, 0.75, 0.44], [0.54, 0.33, 0.26], [0.72, 0.48, 0.28]], 520, 34); } } else this.tw *= Math.exp(-dt * 9);
      // and who was that? Its front down, both windows on whoever is nearest
      if (t > K.look && t < K.crouch) { const Ps = R.players(), n = Ps.sort((a, b) => a.distanceToSquared(this.p) - b.distanceToSquared(this.p))[0], k = sst(K.look, K.look + 0.4, t) * (1 - sst(K.crouch - 0.35, K.crouch, t)); if (n) { const a = wrap(Math.atan2(-(n.x - this.p.x), -(n.z - this.p.z)) - this.yaw); this.lk = (this.lk || 0) + (clamp(a, -0.8, 0.8) * k - (this.lk || 0)) * Math.min(1, dt * 7); } this.pt = 15 * D2 * k; this.rl = 9 * D2 * k * Math.sin((t - K.look) * 2.6); if (past(K.look + 0.45)) R.loud('S_HutCluck', at.clone().setY(at.y + 800), 1.5, 1); } else this.lk = (this.lk || 0) * Math.exp(-dt * 5);
      if (past(K.hop)) { this.fr = this.p.clone(); this.to = R.w(...this.o.hop); this.to.y = 0; this.y0 = this.yaw; this.y1 = Math.atan2(-(this.to.x - this.p.x), -(this.to.z - this.p.z)); this.h0 = this.h; R.loud('S_HutHop', at, 1.7, 1); g.fx.dust(at, DUST, 700); this.iron.visible = false; }
      if (t >= K.hop && t < K.land) { const u = (t - K.hop) / (K.land - K.hop); this.p.lerpVectors(this.fr, this.to, u); this.yaw = this.y0 + wrap(this.y1 - this.y0) * ease(u * 1.6); const a = this.gy(this.fr.x, this.fr.z), b = this.gy(this.to.x, this.to.z), y = mix(a, b, u); this.air = 4 * u * (1 - u) * 1150; this.h = mix(this.h0, 620, u) + this.air + y - this.gy(this.p.x, this.p.z); this.pt = mix(-14, 12, u) * D2; this.rl = 5 * D2 * Math.sin(t * 24) * (1 - u); for (const q of this.legs) { this.under(q, q.f); q.f.y = this.gy(this.p.x, this.p.z) + this.h - 760 + 220 * Math.sin(Math.PI * u) - 120 * u; q.yaw = this.yaw; q.lift = 30 * Math.sin(Math.PI * u); } }
      if (past(K.land)) { this.air = 0; for (const q of this.legs) { this.under(q, q.f); q.lift = 0; q.u = -1; } R.loud('S_HutLand', this.p.clone().setY(200), 1.8, 1); g.shakeAt(this.p, 1500); g.fx.dust(this.p.clone().setY(this.gy(this.p.x, this.p.z) + 40), DUST, 900); } if (t >= K.land && t < K.off) { const u = (t - K.land) / (K.off - K.land); this.h = mix(620, UPH, back(u)) - 180 * Math.sin(Math.PI * Math.min(1, u * 1.8)) * (u < 0.56 ? 1 : 0); }
      if (t >= K.off) { this.st = 'walk'; this.t = 0; }
    } else if (this.st === 'walk') {
      const to = R.w(...this.o.sit), dx = to.x - this.p.x, dz = to.z - this.p.z, d = Math.hypot(dx, dz); this.v += ((d > 260 ? 860 : 0) - this.v) * Math.min(1, dt * 2.2); const w = Math.atan2(-dx, -dz); if (d > 80) this.yaw += clamp(wrap(w - this.yaw), -0.9 * dt, 0.9 * dt); const f = V3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); this.p.addScaledVector(f, this.v * dt); this.gait(dt); bob = 1; if (d < 200 || t > 14) { this.st = 'seat'; this.t = 0; this.y0 = this.yaw; }
    } else if (this.st === 'seat') { this.v *= Math.exp(-dt * 4); this.yaw = this.y0 + wrap(this.o.face - this.y0) * ease(t / 1.6); this.gait(dt, t < 1.8); if (t > 2.4) { this.st = 'far'; this.t = 0; } }
    // it looks over the maize with one window and then the other, as a hen does: a quick turn, then still; now and then it ducks and comes up again
    else if (this.st === 'far') {
      const n = R.players()[0]; if ((this.lkT = (this.lkT || 0) - dt) <= 0) { this.lkT = rnd(0.9, 2.6); const a = n ? clamp(wrap(Math.atan2(-(n.x - this.p.x), -(n.z - this.p.z)) - this.yaw), -0.6, 0.6) : 0; this.lkG = a + rnd(-0.22, 0.22); this.rlG = rnd(-7, 7) * D2; this.ptG = rnd(2, 11) * D2; if (Math.random() < 0.22) this.dkT = 1.1; }
      const e = Math.min(1, dt * 11); this.lk = (this.lk || 0) + ((this.lkG || 0) - (this.lk || 0)) * e; this.rl += dt * 5 * this.rl + ((this.rlG || 0) - this.rl) * e; this.pt += dt * 5 * this.pt + ((this.ptG || 0) - this.pt) * e; this.dkT = Math.max(0, (this.dkT || 0) - dt); this.h = UPH + 10 * Math.sin(this.t * 1.7) - 230 * Math.sin(Math.PI * clamp(this.dkT / 1.1, 0, 1)) ** 2;
    }
    void bob; for (const q of this.legs) if (q.u >= 0) { q.u += dt / q.T; const u = Math.min(1, q.u), e = ease(u); q.f.lerpVectors(q.a, q.b, e); q.f.y += Math.sin(Math.PI * u) ** 0.8 * q.H; q.yaw = q.y0 + wrap(q.y1 - q.y0) * e; q.lift = 34 * Math.sin(Math.PI * Math.min(1, u * 1.2)); if (q.u >= 1) { q.u = -1; q.f.copy(q.b); q.lift = 0; const at = q.f.clone(); R.loud('S_HutStep', at, 1.2, rnd(0.94, 1.06)); g.shakeAt(at, 420); g.fx.dust(at, DUST, 260); } }
    this.pose();
  }
  // one foot after the other; the house goes down on the one that has come down, and its front goes forward and back like a hen's head
  gait(dt, on = true) {
    const T = 0.62, moving = this.v > 60 || on; this.ph += dt / T * (moving ? 1 : 0); const i = Math.floor(this.ph) % 2, u = this.ph % 1; if (on && this.lastI !== i) { this.lastI = i; const q = this.legs[i], tgt = this.under(q, V3(), this.v * T * 0.95); if (tgt.distanceTo(q.f) > 60) this.step(q, tgt.x, tgt.z, T * 0.82, 300); }
    const k = clamp(this.v / 700, 0, 1), s = i ? 1 : -1; this.h = UPH - 60 + 74 * Math.sin(Math.PI * u) * k; this.pt = (3 + 7 * Math.cos(u * 6.283)) * k * D2; this.rl = -s * 4.6 * Math.sin(Math.PI * u) * k * D2;
  }
  pose() {
    const B = this.B, y = this.gy(this.p.x, this.p.z) + this.h; B.position.set(this.p.x, y, this.p.z); B.rotation.set(-this.pt, this.yaw + (this.lk || 0) + this.tw, this.rl, 'YXZ'); B.updateMatrix(); const show = this.st !== 'sit'; this.win.scale.setScalar(1);
    for (const q of this.legs) {
      const hip = V3(q.e * H_.hip[0], H_.hip[2], H_.hip[1]).applyMatrix4(B.matrix), an = q.f.clone(); an.y += 18 + q.lift * 1.6; const d = an.clone().sub(hip), l1 = H_.l1, l2 = H_.l2; let l = clamp(d.length(), Math.abs(l1 - l2) + 20, (l1 + l2) * 0.995); d.normalize(); const c = Math.cos(this.yaw), s = Math.sin(this.yaw), pole = V3(q.e * 0.22 * c + s, 0.05, -q.e * 0.22 * s + c), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), u = (l1 * l1 + l * l - l2 * l2) / (2 * l), k = hip.clone().addScaledVector(d, u).addScaledVector(n, Math.sqrt(Math.max(0, l1 * l1 - u * u))); if (d.length() * l < an.distanceTo(hip) - 1) an.copy(hip).addScaledVector(d, l);
      const set = (G, a, b) => { const Y = a.clone().sub(b).normalize(), Z = n.clone().addScaledVector(Y, -n.dot(Y)).normalize(), X = Y.clone().cross(Z); G.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); G.position.copy(a); }; set(q.th, hip, k); set(q.sh, k, an); q.th.visible = q.sh.visible = show; q.ft.position.copy(an); q.ft.position.y -= 14; q.ft.rotation.set(q.lift * D2 * 0.7, q.yaw, 0, 'YXZ');
    }
    if (this.iron.visible) { const a = this.legs[1].ft.position; this.iron.position.set(a.x, a.y + 96, a.z); this.iron.rotation.y = this.legs[1].yaw - 0.8; }
  }
}
