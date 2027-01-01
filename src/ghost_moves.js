// (NOTES 609) How the guests of the winter ball move (tools/blender/gho_*.py): all of them to one waltz. Its clock is waltz.js.
//   SkirtGait   a skirt hangs on six bones: it flares out when she turns, trails when she goes, and comes round after her when she stops
//   the others have legs, and the steps that go with it; below the knee there is nothing of them (folk.js)
import * as THREE from 'three';
import { WALTZ } from './waltz.js';
import { TR, HD, JAW, EAR, AF, AB, RAG, UP, FWD, LF, LB, STEP, SIDE, SPLAY } from './folk_moves.js';

const { sin, cos, min, max, abs } = Math, TAU = Math.PI * 2, D2R = Math.PI / 180, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, eout = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3, back = (t) => { t = clamp(t, 0, 1); return 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
const set = (o, i, a, b, c, d, e) => { o[i] = a; o[i + 1] = b; o[i + 2] = c; o[i + 3] = d; o[i + 4] = e; }, add = (o, i, a, b, c) => { o[i] += a; o[i + 1] += b; o[i + 2] += c; };
// how high they are in the bar: down on the first beat, up on the other two
export const rise = (u) => { const a = u * 3; return a < 1 ? -cos(a * Math.PI) * 0.5 - 0.5 + 0.9 * ease(a) : 0.9 * (1 - ease((a - 2) / 1)) - 1 * ease((a - 2.2) / 0.8) * 0.0; };
const BASE = { step: [0.9, 1.15], duty: [0.62, 0.50], lift: [0.10, 0.20], bob: [0, 0], sway: 2, twist: 3, stoop: [0, 2], ears: 0 };
export const ghostStyle = {
  // one arm out with the fan, the other holding her skirt; her head on one side
  Belle: { ...BASE, sway: 0, twist: 0,
    stand(o, G) { const t = G.t, s = sin(t * 1.6 + G.k), f = sin(t * 7.5); set(o, AF, -6 + 3 * s, 10, 4, -24 + 5 * f, 10 * f); set(o, AB, 4 - 3 * s, 0, -8, 6, 0); add(o, HD, 2 + 2 * s, 12 * sin(t * 0.6 + G.k), 7 * sin(t * 0.8)); },
    run(o, G) { const u = WALTZ.u * TAU + G.k; set(o, AF, -14 + 5 * sin(u), 12, 10, -26, 8 * sin(u + 1)); set(o, AB, -10 + 5 * sin(u + 2), 0, -30, -14, 6 * sin(u)); add(o, HD, -5, 9 * sin(u), 6 * cos(u)); },
    wind(o, G, p) { set(o, AF, -62 * p, -58 * p, 42 * p, -70 * p, -18 * p); set(o, AB, 20 * p, 0, -34 * p, -10, 0); add(o, TR, -6 * p, 34 * p, 0); o[HD + 1] -= 26 * p; o[UP] += 0.05 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.22) / 0.4); set(o, AF, mix(-62, -72, k), mix(-58, 46, k), mix(42, 6, k), mix(-70, -8, k), mix(-18, 24, k)); set(o, AB, mix(20, -18, k), 0, -36, -14, 0); add(o, TR, mix(-6, 10, k) * (1 - b), mix(34, -38, k) * (1 - b), 0); o[FWD] += 12 * k * (1 - b); o[HD + 1] += 20 * k * (1 - b); } },
  // the sword hand low before him, the other behind his back; he bows a little to everybody
  Beau: { ...BASE, step: [0.8, 1.05], lift: [0.14, 0.24], twist: 5, wide: 1,
    stand(o, G) { const t = G.t, s = sin(t * 1.5 + G.k), b = G.pat(6.5, 0.2); set(o, AF, -8 + 3 * s, 0, 8, -36, 6 * s); set(o, AB, 34, 30, -6, -70, 0); add(o, TR, 26 * b, 0, 0); add(o, HD, 4 * s + 10 * b, 10 * sin(t * 0.5 + G.k), 3 * s); set(o, AF, mix(-8 + 3 * s, 20, b), mix(0, -24, b), mix(8, 34, b), mix(-36, -60, b), 0); },
    run(o, G, r) { const s = sin(G.ph); set(o, AF, -34 + 5 * s, 5, 0, 7, 12 - 4 * s); set(o, AB, 30 - 8 * s, 26, -10, -66, 0); },
    wind(o, G, p) { set(o, AF, mix(-34, 26, p), mix(5, -14, p), 12 * p, mix(7, -48, p), mix(12, 20, p)); set(o, AB, -70 * p, 10, -34 * p, -24 * p, -20 * p); add(o, TR, -7 * p, -36 * p, 0); o[HD + 1] += 30 * p; o[UP] -= 0.14 * p; o[LF] += 16 * p; o[LB] -= 20 * p; },
    hit(o, G, h) { const k = eout(h / 0.08), b = ease((h - 0.26) / 0.4); set(o, AF, mix(26, -105, k), mix(-14, -22, k), mix(12, -5, k), mix(-48, 82, k), mix(20, 8, k)); set(o, AB, mix(-70, 48, k), 10, mix(-34, -30, k), mix(-24, -14, k), 0); add(o, TR, mix(-7, 22, k) * (1 - b), mix(-36, 30, k) * (1 - b), 0); o[HD] -= 18 * k * (1 - b); o[FWD] += 26 * k * (1 - b); o[LF] += 44 * k * (1 - b); o[LB] -= 40 * k * (1 - b); o[UP] -= 0.17 * k * (1 - b); } },
  // as straight as a candle; the tray rides on his fingertips whatever the rest of him does
  Footman: { ...BASE, step: [0.7, 0.95], lift: [0.12, 0.2], sway: 1, twist: 2, stoop: [-4, -2], wide: 1,
    stand(o, G) { const t = G.t, s = sin(t * 1.3 + G.k); set(o, AF, s, 0, 2, s, -s * 2); set(o, AB, 30, 34, -6, -78, 0); add(o, HD, -6, 14 * sin(t * 0.4 + G.k), 0); },
    run(o, G) { const s = sin(G.ph); set(o, AF, 2 * s, 0, 2, -2 * s, 0); set(o, AB, 28 - 4 * s, 32, -8, -76, 0); },
    wind(o, G, p) { set(o, AF, 24 * p, -40 * p, 30 * p, -20 * p, -30 * p); set(o, AB, -40 * p, 0, -40 * p, -20, 0); add(o, TR, -8 * p, 40 * p, 0); o[HD + 1] -= 34 * p; },
    hit(o, G, h) { const k = eout(h / 0.11), b = ease((h - 0.26) / 0.4); set(o, AF, mix(24, -40, k), mix(-40, 50, k), mix(30, 20, k), mix(-20, 30, k), 0); set(o, AB, mix(-40, 20, k), 0, mix(-40, -24, k), -20, 0); add(o, TR, mix(-8, 12, k) * (1 - b), mix(40, -40, k) * (1 - b), 0); o[FWD] += 14 * k * (1 - b); } },
  // she does not walk, she arrives. Both hands on her skirts; whatever is on her head is carried level
  Duchess: { ...BASE, sway: 0, twist: 0,
    stand(o, G) { const t = G.t, s = sin(t * 1.1 + G.k), f = sin(t * 6); set(o, AF, -4 + 2 * s, 0, 8, -6, 0); set(o, AB, -4 - 2 * s, 0, -8, -6 + 4 * f, 0); add(o, HD, 1.5 * s, 9 * sin(t * 0.45 + G.k), 2 * s); },
    run(o, G) { const u = WALTZ.u * TAU; set(o, AF, -12 + 4 * sin(u), 0, 18, -10, 0); set(o, AB, -12 - 4 * sin(u), 0, -18, -10, 0); add(o, HD, -2, 5 * sin(u), 2 * cos(u)); },
    wind(o, G, p) { set(o, AF, -20 * p, -30 * p, 74 * p, -20 * p, 0); set(o, AB, -20 * p, 30 * p, -74 * p, -20 * p, 0); add(o, TR, -5 * p, 46 * p, 0); o[HD + 1] -= 40 * p; o[UP] += 0.05 * p; },
    hit(o, G, h) { const k = eout(h / 0.16), b = ease((h - 0.3) / 0.5); set(o, AF, -20, mix(-30, 20, k), mix(74, 60, k), -12, 0); set(o, AB, -20, mix(30, -20, k), mix(-74, -60, k), -12, 0); add(o, TR, 4 * (1 - b), mix(46, -60, k) * (1 - b), 0); } },
  // a picture that hangs on nothing; he leans out of it (TR is his back here, not the frame's: FrameGait)
  Portrait: { ...BASE, sway: 0, twist: 0,
    stand(o, G) { const t = G.t, s = sin(t * 1.3 + G.k), b = G.pat(5.5, 0.22); set(o, AF, -6 + 4 * s - 50 * b, 0, 4, -10 - 52 * b, 8 * b); set(o, AB, 2 * s, 0, 0, 2 * s, 0); add(o, TR, 2 + 3 * s - 8 * b, 12 * sin(t * 0.5 + G.k), 0); add(o, HD, 3 * s - 14 * b, 16 * sin(t * 0.6), 3 * sin(t * 0.9)); },
    run(o, G) { const s = sin(G.t * 2 + G.k); set(o, AF, -22 + 5 * s, 0, 8, -22, 0); set(o, AB, 3 * s, 0, 0, 3 * s, 0); add(o, TR, 12, 6 * s, 0); add(o, HD, -6, 0, 3 * s); },
    wind(o, G, p) { set(o, AF, -150 * p, -20 * p, 20 * p, -60 * p, -20 * p); set(o, AB, 4 * p, 0, 0, 0, 0); add(o, TR, -18 * p, -30 * p, 0); o[HD] += 8 * p; o[HD + 1] += 20 * p; },
    hit(o, G, h) { const k = eout(h / 0.12), b = ease((h - 0.3) / 0.5); set(o, AF, mix(-150, -36, k), mix(-20, 16, k), mix(20, 4, k), mix(-60, -6, k), mix(-20, 26, k)); set(o, AB, 4, 0, 0, 0, 0); add(o, TR, mix(-18, 38, k) * (1 - b), mix(-30, 24, k) * (1 - b), 0); o[HD] -= 16 * k * (1 - b); } },
};
export const ghostStances = {
  // she hides behind the fan, kisses her fingers, and blows it over to you (it leaves at 0.62)
  kiss(o, G, t) { const a = ease(t / 0.26), b = ease((t - 0.44) / 0.18), c = ease((t - 0.95) / 0.3); set(o, AB, mix(mix(-10, -111, a), -141, b), mix(mix(0, 2, a), 11, b), mix(mix(-20, 49, a), 28, b), mix(mix(-10, 24, a), 49, b), mix(mix(0, -62, a), -9, b)); set(o, AF, 10 * a, 0, 30 * a, -30, 0); add(o, TR, (-7 * a + 20 * b) * (1 - c), 0, 0); add(o, HD, (-8 * a + 4 * b) * (1 - c), 0, 9 * a * (1 - c)); o[FWD] += 8 * b * (1 - c); },
  // down in the knees, and then all of him behind the point (0.40)
  lunge(o, G, t) { if (t < 0.40) { const k = ease(t / 0.30); G.S.wind(o, G, k); return; } G.S.hit(o, G, t - 0.40); },
  // the tray goes back behind him and away (0.58); he waits for it with his hand up, and has it again
  tray(o, G, t) {
    const a = ease(t / 0.34), b = eout((t - 0.46) / 0.13), c = ease((t - 0.85) / 0.35), d = ease((t - (G.B.trayT || 2.2) + 0.15) / 0.15), e = ease((t - (G.B.trayT || 2.2) - 0.05) / 0.3);
    let q = [0, 0, 2, 0, 0]; const A = (w, k) => { q = q.map((x, i) => mix(x, w[i], k)); }; A([46, -64, 34, -34, -26], a); A([-64, 62, 16, 26, 20], b); A([-90, -28, 23, 44, 14], c); A([-74, -26, 20, 30, 30], d); A([0, 0, 2, 0, 0], e); set(o, AF, ...q); set(o, AB, mix(30, -30, a * (1 - c)), 24, -24 * a * (1 - c) - 6, mix(-78, -30, a * (1 - c)), 0);
    add(o, TR, (-5 * a + 16 * b) * (1 - c), (44 * a - 92 * b) * (1 - c), 0); add(o, HD, -6, (-36 * a + 74 * b) * (1 - c), 0); o[FWD] += 14 * b * (1 - c); o[LF] += 16 * b * (1 - c); o[LB] -= 14 * b * (1 - c);
  },
  // a deep curtsy, so that the ship looks at you; each of its guns kicks (0.7, and every 0.24 after that)
  broadside(o, G, t) { const k = ease(t / 0.5), e = ease((t - 1.75) / 0.45), w = k * (1 - e), n = t - 0.70, j = n > 0 && n < 0.98 ? max(0, 1 - ((n % 0.24) / 0.16)) : 0; set(o, AF, 16 * w, 0, mix(8, 62, w), -14, 0); set(o, AB, 16 * w, 0, mix(-8, -62, w), -14, 0); add(o, TR, 30 * w - 5 * j, 0, 0); o[HD] += 12 * w - 9 * j; o[UP] -= 0.30 * w; G.low = w; },
  // he rears up out of his picture with the goblet over his head, and it goes (0.55)
  toss(o, G, t) { if (t < 0.55) { G.S.wind(o, G, ease(t / 0.42)); return; } G.S.hit(o, G, t - 0.55); },
  // round once, her skirts out flat (the blow at 0.55)
  whirl(o, G, t) { const k = ease(t / 0.35), e = ease((t - 0.95) / 0.35); set(o, AF, -14 * k, 0, mix(8, 84, k * (1 - e)), -8, 0); set(o, AB, -14 * k, 0, mix(-8, -84, k * (1 - e)), -8, 0); G.flareK = k * (1 - e); add(o, TR, 4 * k * (1 - e), 0, 0); },
  // they bow before they go (rules_mirror.js, the end)
  bow(o, G, t) { const k = ease(t / 0.9) * (1 - ease((t - 2.0) / 0.8)); set(o, AF, mix(-8, 26, k), mix(0, -40, k), mix(8, 26, k), mix(-30, -74, k), 0); set(o, AB, 24 * k, 0, mix(-8, -40, k), -14, 0); add(o, TR, 42 * k, 0, 0); o[HD] += 12 * k; o[UP] -= 0.06 * k; },
};
const CHEST = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20, 22], _z4 = [0, 0, 0, 0], _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _eu = new THREE.Euler();
const about = (out, on, p, rx, ry, rz) => { out.makeRotationFromEuler(_eu.set(rx * D2R, ry * D2R, rz * D2R, 'YXZ')); const e = out.elements; e[12] = p[0] - (e[0] * p[0] + e[4] * p[1] + e[8] * p[2]); e[13] = p[1] - (e[1] * p[0] + e[5] * p[1] + e[9] * p[2]); e[14] = p[2] - (e[2] * p[0] + e[6] * p[1] + e[10] * p[2]); return out.premultiply(on); };
export const ghostGaits = (Gait) => {
  // the waltz in all of them: they go up and down with it, and lean into the turn
  class GuestGait extends Gait {
    feet(o) { const u = WALTZ.u, w = this.st > 0.3 ? 1 : this.st / 0.3; o[UP] += (rise(u) * 9 * w + (1 - w) * 2.5 * sin(this.t * 1.6 + this.k)) / this.leg; o[TR + 2] += 4.5 * w * sin((u + (this.B.turnS > 0 ? 0 : 0.5)) * TAU); if (this.legs_ && Object.keys(this.legs_).length && !this.S.noleg) super.feet(o); }
  }
  class SkirtGait extends GuestGait {
    make(S, r) { this.flareK = 0; this.low = 0; super.make(S, r); }
    rig() { super.rig(); this.leg = 78; this.legs_ = {}; return this.legs_; }
    tick(dt, S) {
      super.tick(dt, S); dt = min(dt, 0.05); const B = this.B, y = B.yaw3 || 0, s = B.baseScale || 1, fz = (S.vel.x * sin(y) + S.vel.z * cos(y)) / s, fx = (S.vel.x * cos(y) - S.vel.z * sin(y)) / s, Q = this.sk || (this.sk = { y, a: new Float32Array(8) }), A = Q.a; let dy = Math.atan2(sin(y - Q.y), cos(y - Q.y)) / max(dt, 0.004); Q.y = y; dy = clamp(dy, -9, 9);
      const go = (i, want, k, c) => { A[i + 1] += ((want - A[i]) * k - A[i + 1] * c) * dt; A[i] = clamp(A[i] + A[i + 1] * dt, -46, 46); }; go(0, clamp(fz * 0.050, -20, 30) + 2.5 * sin(this.t * 1.9 + this.k), 70, 6.5); go(2, clamp(-fx * 0.050, -24, 24) + 2.0 * sin(this.t * 1.4), 70, 6.5); go(4, min(26, abs(dy) * 4.6) + 30 * this.flareK + 11 * this.low, 46, 6); go(6, clamp(-dy * 5.5, -34, 34), 38, 5);
    }
    bones(frame) {
      if (this.key === frame && !this.B.go && this.M) return this.M; const M = super.bones(frame), A = this.sk ? this.sk.a : null; if (!A || this.B.go) return M; const J = this.F.J, p = [0, J.rag[1], J.rag[2]], q = this.F.at.LegFront, kn = q.j[0], a = A[0], r = A[2], f = A[4], w = A[6];
      about(M[21], M[1], p, a - f * 0.9, w * 0.7, r * 0.5); about(M[22], M[1], p, a + f, w * 0.7, r * 0.5); about(M[13], M[1], p, a * 0.5, w * 0.7, r + f); about(M[14], M[13], kn, a * 0.28, w * 0.35, r * 0.45 + f * 0.30); about(M[16], M[1], p, a * 0.5, w * 0.7, r - f); about(M[17], M[16], [-kn[0], kn[1], kn[2]], a * 0.28, w * 0.35, r * 0.45 - f * 0.30); M[15].copy(M[14]); M[18].copy(M[17]); void _m; void _n; return M;
    }
  }
  // the frame swings as if it had a nail behind it, tips forward when it goes, and he bends out of it at the belt
  class FrameGait extends Gait {
    rig() { this.leg = 80; this.legs_ = {}; return this.legs_; }
    feet(o) { const t = this.t; o[UP] += (5 * sin(t * 1.5 + this.k) + 2 * sin(t * 2.7)) / this.leg; }
    tick(dt, S) {
      super.tick(dt, S); dt = min(dt, 0.05); const B = this.B, y = B.yaw3 || 0, s = B.baseScale || 1, fz = (S.vel.x * sin(y) + S.vel.z * cos(y)) / s, fx = (S.vel.x * cos(y) - S.vel.z * sin(y)) / s, A = this.sw || (this.sw = new Float32Array(4)), go = (i, want, k, c) => { A[i + 1] += ((want - A[i]) * k - A[i + 1] * c) * dt; A[i] = clamp(A[i] + A[i + 1] * dt, -40, 40); };
      go(0, clamp(fz * 0.036, -16, 20) + 3 * sin(this.t * 1.1 + this.k), 30, 3); go(2, clamp(-fx * 0.05, -24, 24) + 5 * sin(this.t * 1.7 + this.k), 26, 2.2);
    }
    trunk() { const A = this.sw || _z4; return this.B.go ? super.trunk() : [A[0], 0, A[2]]; }
    bones(frame) {
      if (this.key === frame && !this.B.go && this.M) return this.M; const M = super.bones(frame); if (this.B.go) return M; const o = this.P, J = this.F.J, L = about(_m, M[1], [J.spine[0], J.spine[1], J.spine[2]], o[TR], o[TR + 1], o[TR + 2]); _n.copy(M[2]).invert().premultiply(L); for (const b of CHEST) M[b].premultiply(_n); return M;      // (what hangs on his back comes with it)
    }
  }
  return { Portrait: FrameGait, Belle: SkirtGait, Duchess: SkirtGait, Beau: GuestGait, Footman: GuestGait };
};
void JAW; void EAR; void RAG; void STEP; void SIDE; void SPLAY; void back;
