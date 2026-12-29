// (NOTES 456) Limbs that reach: what the giants stand on and hold with (the Keepbreaker, the Old Ones). Two bones and where their end
// should be give the joint between them; a bone's frame has y along it.
import * as THREE from 'three';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// (NOTES 558) a giant's hand on its way to where the move wants it (W: p the place, d along the fingers, n out of its back, rate): it gets under way as softly as it comes to rest, and turns the short way round.
// It went off at full speed from one step to the next, and a hand that had to turn right over did that in one step as well, and with it whatever it held
const _w = new THREE.Matrix4(), _wq = new THREE.Quaternion(), _o = V3();
export function carry(A, W, rate, dt) {
  frame(_w, _o.set(0, 0, 0), W.d, W.n); _wq.setFromRotationMatrix(_w); if (!A.q) { A.q = _wq.clone(); A.q1 = _wq.clone(); A.p = W.p.clone(); A.p1 = W.p.clone(); }
  const soft = (r) => 1 - Math.exp(-r * 1.9 * dt), rq = W.rq || Math.min(rate, 22);   // rq: how fast it turns, if not as fast as it goes
  if (rate >= 60) { A.p.copy(W.p); A.p1.copy(W.p); } else { const k = soft(rate); A.p1.lerp(W.p, k); A.p.lerp(A.p1, k); }
  if (rq >= 60) { A.q.copy(_wq); A.q1.copy(_wq); } else { const k = soft(rq); A.q1.slerp(_wq, k); A.q.slerp(A.q1, k); }
  A.d.set(0, 1, 0).applyQuaternion(A.q); A.n.set(0, 0, 1).applyQuaternion(A.q);
}
// the way a limb bends: from the line between its ends out to its middle joint
export const bend = (a, m, b) => { const d = b.clone().sub(a).normalize(), v = m.clone().sub(a); return v.addScaledVector(d, -v.dot(d)).normalize(); };
// a bone's own frame: along it is y, and ref is kept on its z side
const _X = V3(), _Y = V3(), _Z = V3();
export function frame(m, p0, p1, ref) { _Y.copy(p1).sub(p0).normalize(); _Z.copy(ref).addScaledVector(_Y, -ref.dot(_Y)); if (_Z.lengthSq() < 1e-6) _Z.set(_Y.y, _Y.z, _Y.x).addScaledVector(_Y, -(_Y.y * _Y.x + _Y.z * _Y.y + _Y.x * _Y.z)); _Z.normalize(); _X.crossVectors(_Y, _Z); m.makeBasis(_X, _Y, _Z).setPosition(p0); return m; }
// (NOTES 558) both bones of a limb, s to k to t, bent towards n: by the hinge between them, which lies the same way however far the limb is folded up. By n alone a thigh turned over about itself, back to front, in one step as it came past n
const _H = V3(), _R = V3();
export function pair(a, b, s, k, t, n) { _H.copy(t).sub(s).cross(n); if (_H.lengthSq() < 1e-6) { frame(a, s, k, n); frame(b, k, t, n); return; } _H.normalize(); frame(a, s, k, _R.copy(k).sub(s).cross(_H).negate()); frame(b, k, t, _R.copy(t).sub(k).cross(_H).negate()); }
// two bones from s to t: where the joint is, where the end gets to, and which way it bends
// (NOTES 558) What keeps a limb from being somewhere else from one step to the next. A hand goes to where it is told as fast as a hand can and no faster (v: lengths of its own a second); an elbow that would flip
// over to its other side goes round (w: radians a second). C: the matrix of what the limb hangs on, in whose frame it is remembered; whoever has the limb keeps one of these for it
const _i = new THREE.Matrix4(), _q = V3(), _c = V3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion();
export class Sure {
  constructor(v = 14, w = 15) { this.v = v; this.w = w; this.p = null; this.n = null; this.d = null; this.sp = v; }
  at(t, C, dt, L, v = this.v) { _q.copy(t).applyMatrix4(_i.copy(C).invert()); if (!this.p) { this.p = _q.clone(); return t; } this.sp = v > this.v ? Math.min(v, this.sp + (v - this.v) * dt * 5) : v; const d = _q.distanceTo(this.p), m = this.sp * L * dt; if (d <= m) { this.p.copy(_q); return t; } this.p.lerp(_q, m / d); return t.copy(this.p).applyMatrix4(C); }
  // a hand turned to something else (a shaft, a sack) turns there, w radians a second at most. m: its matrix, changed
  spin(m, C, dt, w = 20) { const x = m.elements[12], y = m.elements[13], z = m.elements[14]; _qa.setFromRotationMatrix(C); _qb.copy(_qa).invert().multiply(_qc.setFromRotationMatrix(m)); if (this.r && dt > 0) { const a = this.r.angleTo(_qb), k = w * dt; if (a > k) _qb.copy(this.r.slerp(_qb, k / a)); } (this.r || (this.r = new THREE.Quaternion())).copy(_qb); return m.makeRotationFromQuaternion(_qa.multiply(_qb)).setPosition(x, y, z); }
  // which way the whole limb points: a hand that passes close by its own shoulder has it point the other way at once
  aim(d, C, dt, w = 24) { if (this.d) { _c.copy(this.d).transformDirection(C); const a = _c.angleTo(d), m = (this.sp > 30 ? 3 : 1) * w * dt; if (a > m) { _q.crossVectors(_c, d); if (_q.lengthSq() < 1e-6) _q.set(_c.y, _c.z, -_c.x).addScaledVector(_c, -(_c.y * _c.x + _c.z * _c.y - _c.x * _c.z)); d.copy(_c).applyAxisAngle(_q.normalize(), m).normalize(); } } (this.d || (this.d = V3())).copy(d).transformDirection(_i.copy(C).invert()); return d; }
  // a bone's own turn about itself: ref, whichever way it was told to face, as it lies across the bone (along u)
  twist(ref, u, C, dt) { const d = u.clone().normalize(), n = ref.clone().addScaledVector(d, -ref.dot(d)); if (n.lengthSq() < 1e-4) return this.n ? n.copy(this.n).transformDirection(C) : ref; return dt > 0 ? this.way(n.normalize(), d, C, dt) : n.normalize(); }
  way(n, d, C, dt) { if (this.n) { _c.copy(this.n).transformDirection(C).addScaledVector(d, -_c.dot(d)); if (_c.lengthSq() > 1e-3) { _c.normalize(); const x = _q.crossVectors(_c, n).dot(d), a = Math.atan2(x, _c.dot(n)), m = this.w * dt; if (Math.abs(a) > m) n.copy(_c).applyAxisAngle(d, Math.sign(a) * m).normalize(); } } (this.n || (this.n = V3())).copy(n).transformDirection(_i.copy(C).invert()); return n; }
}
export function ik(s, t, a, b, pole, K = null, C = null, dt = 0) { if (K && dt > 0) t = K.at(t.clone(), C, dt, a + b); const d = t.clone().sub(s), L = clamp(d.length(), Math.abs(a - b) + 10, a + b - 8); d.normalize(); if (K && dt > 0) K.aim(d, C, dt); const n = pole.clone().addScaledVector(d, -pole.dot(d)); if (n.lengthSq() < 1e-4) n.set(d.y, d.z, d.x).addScaledVector(d, -(d.y * d.x + d.z * d.y + d.x * d.z)); n.normalize(); if (K && dt > 0) K.way(n, d, C, dt); const c = (a * a + L * L - b * b) / (2 * a * L), q = Math.sqrt(Math.max(0, 1 - c * c)); return [s.clone().addScaledVector(d, a * c).addScaledVector(n, a * q), s.clone().addScaledVector(d, L), n]; }
