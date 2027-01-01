// (NOTES 612) What Lord Marrow does with his hands (marrow.js), one function to a gesture: a is the arm, q how many seconds after the blow (less than 0: before it). Places are the world's. And the shadows he makes with both of them
// before the moon (PUP): told in the animal's own measures (x to its left, y up, z ahead, in units of a hand as it was carved), so that the same words move his hands up there and the shadow down here (marrow_shade.js).
import * as THREE from 'three';
import { POSE, mix } from './marrow.js';
const { sin, cos, max, min, abs, PI } = Math, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => max(a, min(b, x)), ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t, UP = V3(0, 1, 0), _a = V3(), _b = V3(), _f = V3();
export const PALM = 620, TIPL = 1352, FLOOR = 82;      // from his wrist to the middle of his hand, to the tip of his first finger; how high the wrist is when the hand lies flat
// up from the floor by a: the hand points along f and is tipped by the angle k (fingers up)
const aimed = (a, f, k) => { a.d.set(f.x * cos(k), sin(k), f.z * cos(k)); a.u.set(-f.x * sin(k), cos(k), -f.z * sin(k)); };
export const HAND = {
  // at the edge of the field, doing nothing: now and then a finger taps
  rest(a, p, f, t) { a.w.copy(p); a.w.y += 10 * sin(t * 1.3 + a.i * 2); aimed(a, f, 0.10); const k = (t * 0.9 + a.i * 1.7) % 5, c = POSE.rest.c.map((q) => q.slice()); if (k < 1.1) for (let i = 1; i < 5; i++) { const u = (k - 0.10 * (4 - i)) * 2.1 % 1; if (u > 0) c[i][0] -= 26 * sin(min(1, u) * PI); } a.c = { c, sp: 0.25, op: 0.3 }; a.q = 2.2; },
  // the flat of it. p: where its middle comes down; f: which way the fingers point; s0: where the wrist was when it started down
  swat(a, q, p, f, H) {
    _a.copy(p).addScaledVector(f, -PALM).setY(p.y + FLOOR);
    if (q < -0.19) { const k = ss((q + 0.95) / 0.5); a.w.copy(_a).addScaledVector(f, -140 * k); a.w.y += 760 + 330 * k; aimed(a, f, 0.25 + 0.50 * k); a.c = mix(POSE.rest, POSE.up, k); a.q = 3.4; a.cq = 1.3; H.s = null; }
    else if (q < 0) { const u = (q + 0.19) / 0.19, e = u * u * u; if (!H.s) H.s = { w: H.W.clone() }; a.w.copy(H.s.w).lerp(_a, e); aimed(a, f, lerp(0.75, 0.0, u * u)); a.c = mix(POSE.up, POSE.flat, u); a.q = 0; a.cq = 2.4; }
    else if (q < 0.34) { a.w.copy(_a); a.w.y += 5 * sin(q * 60) * Math.exp(-q * 12); aimed(a, f, 0); a.c = POSE.flat; a.q = 0; a.cq = 2.4; } else { const k = ss((q - 0.34) / 0.4); a.w.copy(_a); a.w.y += 420 * k; aimed(a, f, 0.35 * k); a.c = mix(POSE.flat, POSE.rest, k); a.q = 3; }
  },
  // one finger, straight down. far: how far he has to reach (it slants then)
  poke(a, q, p, f, H, s, top) {
    let k = 0.16; for (let i = 0; i < 7; i++) { _a.copy(p).addScaledVector(f, -TIPL * sin(k)); _a.y += TIPL * cos(k); if (_a.distanceTo(s) < top) break; k += 0.13; } const up = q < -0.13 ? 1 : q < 0 ? 1 - ((q + 0.13) / 0.13) ** 2 : q < 0.10 ? 0 : ss((q - 0.10) / 0.22); a.w.copy(_a); a.w.y += 400 * up + (q >= 0 && q < 0.1 ? -14 : 0); a.w.addScaledVector(f, -60 * up); a.d.set(f.x * sin(k), -cos(k), f.z * sin(k)); a.u.set(f.x * cos(k), sin(k), f.z * cos(k)); a.c = POSE.poke; a.q = q > -0.13 && q < 0.10 ? 0 : 4.6; a.cq = 2; void H;
  },
  // four nails through the turf, toward himself: from p0 to p1 between q 0 and D
  scratch(a, q, p0, p1, H, D) {
    _f.copy(p0).sub(p1).setY(0).normalize(); const u = clamp(q / D, 0, 1), e = ss(u), up = q < -0.12 ? 1 : q < 0 ? 1 - ((q + 0.12) / 0.12) ** 2 : q < D ? 0 : ss((q - D) / 0.3), k = 0.62; _a.copy(p0).lerp(p1, e); a.w.copy(_a).addScaledVector(_f, -700); a.w.y += 610 + 430 * up; a.d.set(_f.x * cos(k), -sin(k), _f.z * cos(k)); a.u.set(_f.x * sin(k), cos(k), _f.z * sin(k)); a.c = mix(POSE.claw, POSE.up, 0.35 * up); a.q = q < -0.12 || q > D ? 3.8 : 0; a.cq = 2;
  },
  // the whole arm flat on the floor, from the elbow e along the angle g: he brushes the crumbs off
  brush(a, e, g, up, len) { a.e = (a.e_ ||= V3()).copy(e); a.e.y += up * 220; _f.set(sin(g), 0, cos(g)); a.w.copy(e).addScaledVector(_f, len); a.w.y = e.y - 40 + up * 520; aimed(a, _f, 0.10 * up); a.c = mix(POSE.edge, POSE.up, up * 0.6); a.cq = 1.4; },
  // in between two ribs along f: how far in (0..1), and shut or open
  reach(a, q, p, f, H, D) {
    const inn = q < -0.16 ? 0.12 * ss((q + 0.9) / 0.5) : q < 0 ? lerp(0.12, 1, ((q + 0.16) / 0.16) ** 1.6) : q < D ? 1 : 1 - ss((q - D) / 0.55); _a.copy(p).addScaledVector(f, -PALM - 2500 * (1 - inn)); a.w.copy(_a); a.w.y += 250; aimed(a, f, -0.16); a.c = q < -0.05 ? mix(POSE.rest, POSE.grab, ss((q + 0.8) / 0.3)) : mix(POSE.grab, POSE.grip, ss((q + 0.05) / 0.10)); a.q = q > -0.16 && q < D ? 0 : 5; a.cq = 2.6;
  },
};

// ================================================================ the shadows. Each gives both hands: p where the wrist is, d which way it points, u its back, c its joints; eyes: where the two lights are
const H2 = (r, l, eyes, h = 0) => ({ h: [r, l], eyes, lift: h }), P = (p, d, u, c) => ({ p: V3(...p), d: V3(...d), u: V3(...u), c }), five = (f, sp, op, sw = null) => ({ c: [0, 1, 2, 3, 4].map(f), sp, op, sw });
export const PUP = {
  // a hound's head: one hand over the other, the fingers are its teeth, the thumbs its ears. o: how wide its mouth is (0..1)
  wolf(t, o = 0.5) { const a = 0.05 + 0.62 * o, b = 0.03 + 0.34 * o, tr = 1.6 * sin(t * 23) * o; return H2(P([0, 9, 0], [0, sin(a), cos(a)], [0, cos(a), -sin(a)], five((i) => (i ? [-3 + tr, 15 + 2 * i, 30] : [-26, -6, -10]), 0.35, -1.15)), P([0, -9, 0], [0, -sin(b), cos(b)], [0, -cos(b), -sin(b)], five((i) => (i ? [-2 + tr, 12 + 2 * i, 28] : [-18, 4, 6]), 0.30, -0.6)), [[15, 30, 34], [-15, 30, 34]], 62); },
  // a bird: the thumbs together are its head, the fingers its feathers. w: where the wings are in their beat (turns); g: how much they beat
  bird(t, w, g = 1) { const f = sin(w * 2 * PI) * g, v = cos(w * 2 * PI) * g, e = 0.16 + 0.55 * f, c = five((i) => (i ? [-8 - 22 * v - 6 * f, 6 - 8 * v, 4 - 6 * v] : [6, 8, 6]), 1.5, 0.25); return H2(P([-7, 0, 0], [-0.90 * cos(e), sin(e), 0.30], [sin(e), cos(e), 0], c), P([7, 0, 0], [0.90 * cos(e), sin(e), 0.30], [-sin(e), cos(e), 0], c), [[9, 7, 46], [-9, 7, 46]], 0); },
  // a spider: eight fingers, and it walks on them. w: where it is in its step (turns); s: how far it strides; r: reared up (0..1)
  spider(t, w, s = 1, r = 0) {
    const leg = (i, e) => { const ph = (w + (i % 2 ? 0 : 0.5) + (e > 0 ? 0.25 : 0) + i * 0.06) * 2 * PI, lift = max(0, sin(ph)) * s, fr = i < 2 ? r : 0; return [[-30 - 20 * lift - 50 * fr, 66 + 10 * lift - 26 * fr, 34 - 14 * fr], 16 * cos(ph) * s + [0, 17, 6, -6, -17][i]]; }, mk = (e) => { const L = [1, 2, 3, 4].map((i) => leg(i, e)); return { c: [[16 + 8 * sin(t * 9 + e), 22, 18], ...L.map((q) => q[0])], sp: 0.9, op: 0.35, sw: [6, ...L.map((q) => q[1])] }; }; const k = -0.10 + 0.50 * r, dn = -0.26 + 0.10 * r;
    return H2(P([-9, 0, 0], [-0.86, dn, 0.26 + k], [dn * 1.1, 1, -k], mk(1)), P([9, 0, 0], [0.86, dn, 0.26 + k], [-dn * 1.1, 1, -k], mk(-1)), [[8, 7, 17], [-8, 7, 17]], 58);
  },
  // a rabbit: two fingers are its ears. The other hand, shut, is the rest of it
  rabbit(t, h = 0) { const e = 6 * sin(t * 5) + 26 * h; return H2(P([0, 10, 12], [0, 0.94, 0.28 - 0.5 * h], [0, 0.30, -0.95], { c: [[26, 40, 30], [-10 - e, 8, 6], [-16 - e * 0.8, 10, 8], [86, 96, 60], [88, 96, 60]], sp: 0.7, op: 1.0, sw: [0, 6, -5, 0, 0] }), P([3, 22, -30], [0, -0.25, 1], [0, 1, 0.25], POSE.fist), [[13, 66, 38], [-13, 66, 38]], 40); },
};
void UP; void _b; void abs;
