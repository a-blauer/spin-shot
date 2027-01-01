// (NOTES 611) How those of the Candle Cathedral move (tools/blender/wax_*.py).
//   Waxling    a candle on two stumps: it waddles, its arms wide, whatever hangs off it swinging, and its flame lies back as it runs
//   Chorister  small steps under a long gown, the book held out before him; when he sings all of him goes up and his mouth is a hole
//   Gargoyle   stone: on his knuckles and his short legs; in the air on wings that only hold (GargGait: the wings are bones 21 and 22)
import * as THREE from 'three';
import { TR, HD, JAW, AF, AB, UP, FWD, LF, LB, STEP } from './folk_moves.js';
const { sin, cos, min, max, abs } = Math, TAU = Math.PI * 2, D2R = Math.PI / 180, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, eout = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;
const set = (o, i, a, b, c, d, e) => { o[i] = a; o[i + 1] = b; o[i + 2] = c; o[i + 3] = d; o[i + 4] = e; }, add = (o, i, a, b, c) => { o[i] += a; o[i + 1] += b; o[i + 2] += c; };
export const waxStyle = (BASE) => ({
  Waxling: { ...BASE, step: [0.95, 1.75], duty: [0.58, 0.42], lift: [0.30, 0.62], bob: [3, 8], sway: 13, twist: 9, stoop: [-3, 6], ears: 0, wide: 3, flame: 1,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph), w = sin(G.ph * 2 + 0.6); set(o, AF, -34 - 26 * r + 7 * w, 10 * c, 26 + 9 * s, -16 + 9 * w, 14 * sin(G.t * 8 + G.k)); set(o, AB, -34 - 26 * r - 7 * w, 10 * c, -26 + 9 * s, -16 - 9 * w, 14 * sin(G.t * 8 + G.k + 2)); o[HD] -= 6 * r; o[HD + 2] += 7 * s; o[JAW] += 10 + 7 * w; },
    stand(o, G) { const t = G.t, b = sin(t * 1.9 + G.k), q = G.pat(3.9, 0.3); set(o, AF, -12 + 5 * b - 40 * q, 0, 22 + 5 * b, -18 - 20 * q, 12 * q * sin(t * 12)); set(o, AB, -12 - 5 * b, 0, -22 + 5 * b, -18, 0); add(o, HD, 3 * b, 15 * sin(t * 0.8 + G.k), 9 * sin(t * 0.7 + G.k)); o[TR + 2] += 4 * sin(t * 1.2 + G.k); o[JAW] += 5 + 4 * b; },
    wind(o, G, p) { set(o, AF, mix(-60, -168, p), 0, mix(26, 46, p), mix(-16, -24, p), -18 * p); set(o, AB, mix(-60, -168, p), 0, mix(-26, -46, p), mix(-16, -24, p), -18 * p); add(o, TR, -15 * p, 0, 4 * p * G.sd); o[HD] -= 8 * p; o[JAW] += 30 * p; o[UP] += 0.05 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.2) / 0.4); set(o, AF, mix(-168, -62, k), mix(0, -44, k), mix(46, -4, k), mix(-24, -30, k), mix(-18, 30, k)); set(o, AB, mix(-168, -62, k), mix(0, 44, k), mix(-46, 4, k), mix(-24, -30, k), mix(-18, 30, k)); add(o, TR, mix(-15, 27, k) * (1 - b), 0, 0); o[FWD] += 15 * k * (1 - b); o[JAW] += 30 * (1 - b); } },
  Chorister: { ...BASE, step: [0.72, 1.20], duty: [0.60, 0.46], lift: [0.12, 0.26], bob: [1.6, 4.5], sway: 4, twist: 4, stoop: [-2, 9], ears: 0,
    run(o, G, r) { const c = cos(G.ph * 2); set(o, AF, 2 + 3 * c, 0, 0, -3 * c, 0); set(o, AB, 2 + 3 * c, 0, 0, -3 * c, 0); o[HD + 2] += 5 * sin(G.ph); o[JAW] += 7 * abs(sin(G.t * 7 + G.k)); },
    stand(o, G) { const t = G.t, b = sin(t * 1.5 + G.k); set(o, AF, 2 * b, 0, 0, -2 * b, 0); set(o, AB, 2 * b, 0, 0, -2 * b, 0); add(o, HD, 8 + 3 * b, 9 * sin(t * 0.7 + G.k), 4 * sin(t * 0.9 + G.k)); },
    wind(o, G, p) { set(o, AF, 10 * p, 0, 0, -6 * p, 0); set(o, AB, 10 * p, 0, 0, -6 * p, 0); add(o, TR, -7 * p, 0, 0); o[HD] -= 8 * p; o[UP] -= 0.08 * p; o[JAW] += 6 * p; },
    hit(o, G, h) { const k = eout(h / 0.09), b = ease((h - 0.34) / 0.4), v = sin(G.t * 44); set(o, AF, mix(10, -16, k) * (1 - b), 0, 0, 4 * k * (1 - b), 0); set(o, AB, mix(10, -16, k) * (1 - b), 0, 0, 4 * k * (1 - b), 0); add(o, TR, mix(-7, -9, k) * (1 - b), 0, 0); o[HD] += mix(-8, -22, k) * (1 - b) + v * 0.8 * (1 - b); o[UP] += mix(-0.08, 0.10, k) * (1 - b); o[JAW] += (38 + 2 * v) * k * (1 - b); } },
  // on his knuckles: one fist, then the other, the whole of him rolling over it; the wings stay folded and clap once in a while. He rises on his short legs, both fists go up, and down they come
  Gargoyle: { ...BASE, step: [0.90, 1.50], duty: [0.62, 0.44], lift: [0.20, 0.40], bob: [3, 9], sway: 8, twist: 11, stoop: [0, 5], ears: 0.6, wide: 2, wings: 1,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, s * 30 - 6 * r, 0, 2 + 4 * max(0, c), -max(0, c) * 30, 0); set(o, AB, -s * 30 - 6 * r, 0, -2 - 4 * max(0, -c), -max(0, -c) * 30, 0); o[HD] -= 5 * r; o[HD + 2] += 5 * sin(G.ph + 0.9); o[JAW] += 6 + 6 * abs(s); },
    stand(o, G) { const t = G.t, b = sin(t * 1.2 + G.k), q = G.pat(4.7, 0.3); set(o, AF, 1.5 * b, 0, 1, 0, 0); set(o, AB, -1.5 * b, 0, -1, 0, 0); add(o, HD, 4 + 4 * b - 12 * q, 20 * sin(t * 0.55 + G.k), 12 * q * G.sd); o[JAW] += 4 + 16 * q; G.clap = q; },
    wind(o, G, p) { set(o, AF, -162 * p, 0, 26 * p, -34 * p, 0); set(o, AB, -162 * p, 0, -26 * p, -34 * p, 0); add(o, TR, -40 * p, 0, 4 * p * G.sd); o[HD] += 26 * p; o[UP] += 0.16 * p; o[JAW] += 24 * p; G.spread = p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.34) / 0.45); set(o, AF, mix(-162, -22, k) * (1 - b), 0, mix(26, 2, k) * (1 - b), mix(-34, -2, k) * (1 - b), 0); set(o, AB, mix(-162, -22, k) * (1 - b), 0, mix(-26, -2, k) * (1 - b), mix(-34, -2, k) * (1 - b), 0); add(o, TR, mix(-40, 15, k) * (1 - b), 0, 0); o[HD] += mix(26, -16, k) * (1 - b); o[UP] += mix(0.16, -0.13, k) * (1 - b); o[FWD] += 12 * k * (1 - b); o[JAW] += 32 * (1 - b); G.spread = (1 - k) + 0.3 * k * (1 - b); } },
});
export const waxStances = {
  // it comes up out of what has run down: first a lump, then the arms, then the rest of it pulls itself up
  rise(o, G, t) { const k = ease(t / 0.9), s = sin(G.t * 7 + G.k); set(o, AF, mix(-150, -40, k) + 14 * s * (1 - k), 0, mix(50, 26, k), -20, 0); set(o, AB, mix(-150, -40, k) - 14 * s * (1 - k), 0, mix(-50, -26, k), -20, 0); add(o, TR, 0, 0, 12 * s * (1 - k)); o[HD] = -14 * (1 - k); o[JAW] = 22 * (1 - k) + 6; },
  // the whole row at once: up on their toes, heads back
  sing(o, G, t) { const k = ease(t / 0.3), v = sin(G.t * 40), w = sin(G.t * 2.4 + G.k); set(o, AF, -12 * k + 2 * w, 0, 0, 4 * k, 0); set(o, AB, -12 * k + 2 * w, 0, 0, 4 * k, 0); add(o, TR, -7 * k, 3 * w, 4 * w); o[HD] = -18 * k + 0.7 * v; o[HD + 2] = 6 * w; o[UP] += 0.06 * k; o[JAW] = (30 + 7 * sin(G.t * 6.2 + G.k) + 1.5 * v) * k; },
  // down off the roof: body flat, head up, fists forward, the legs trailing
glide(o, G, t) { const k = ease(t / 0.3), w = sin(G.t * 2.3 + G.k); G.seat = 0; o[STEP] = 0; set(o, AF, -66 * k, -6, 14 * k, -20 * k, 0); set(o, AB, -66 * k, 6, -14 * k, -20 * k, 0); o[TR] = 26 * k + 3 * w; o[TR + 2] = 5 * w; o[HD] = -30 * k; o[LF] = -40 * k; o[LB] = -32 * k; o[JAW] = 16 + 8 * w; G.soar = k; },
  // on his ledge, as they left him: nothing of him moves but what is behind his eyes
  perch(o, G, t) { o.fill(0); G.still = 1; o[HD] = 6; void t; },
};
export const waxGaits = (Gait) => {
  class WaxlingGait extends Gait {
    pose(P) { if (P.role === 'Ears' && this.S.flame) { const o = this.P, t = this.t; return [-(this.ear[0] - 4) * 1.3 - 0.55 * (o[TR] + o[HD]) + 6 * sin(t * 11.3 + this.k) + 3 * sin(t * 17.9), 6 * sin(t * 9.1) + 4 * sin(t * 15.3 + this.k), o[UP] * this.leg, 1, 0, 0]; } return super.pose(P); }
  }
  // two wings on bones 21 and 22, turned about his shoulder blades: folded back when he walks, up and wide when he strikes, flat and wide when he comes down off the roof
  class GargGait extends Gait {
    make(S, r) { this.clap = 0; this.spread = 0; this.soar = 0; this.still = 0; super.make(S, r); }
    tick(dt, S) {
      super.tick(dt, S); const W = this.wg || (this.wg = [[22, 0], [6, 0]]), o = this.soar, v = S.vel ? S.vel.y / (this.B.baseScale || 1) : 0, fl = o > 0.5 ? 9 * sin(this.t * 3.1) + clamp(-v * 0.03, -10, 22) : 0, ck = this.clap > 0 ? this.clap * 16 * sin(this.t * 15) : 0, st = this.st || 0;
      const back_ = this.still ? 0 : mix(mix(30 + 6 * st * sin(this.ph * 2), -6, clamp(this.spread, 0, 1)), -16, o) + ck, out = this.still ? 0 : mix(mix(9, -8, clamp(this.spread, 0, 1)), -44 + fl, o), h = min(dt, 0.05); for (const [i, w] of [[0, back_], [1, out]]) { const q = W[i]; q[1] += ((w - q[0]) * 170 - q[1] * 19) * h; q[0] += q[1] * h; }
    }
    bones(frame) {
      if (this.key === frame && !this.B.go && this.M) return this.M; const M = super.bones(frame); if (this.B.go || !this.wg) return M; const J = this.F.J, a = this.wg[0][0], b = this.wg[1][0];
      for (const [i, p, s] of [[21, J.rag, 1], [22, J.cape, -1]]) { M[i].makeRotationFromEuler(_eu.set(0, s * a * D2R, s * b * D2R, 'ZYX')); const e = M[i].elements; e[12] = p[0] - (e[0] * p[0] + e[4] * p[1] + e[8] * p[2]); e[13] = p[1] - (e[1] * p[0] + e[5] * p[1] + e[9] * p[2]); e[14] = p[2] - (e[2] * p[0] + e[6] * p[1] + e[10] * p[2]); M[i].premultiply(M[2]); } return M;
    }
  }
  const _eu = new THREE.Euler();
  return { Waxling: WaxlingGait, Gargoyle: GargGait };
};
void TAU;
