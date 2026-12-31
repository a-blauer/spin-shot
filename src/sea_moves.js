// (NOTES 584) How the seafolk move. Those on two legs have a style of their own like the goblins (folk_moves.js STYLE); three of them have no legs like ours and put their own bones in place:
// the Eel, who slides (EelGait), the Pincher on six legs in two sets that take turns (CrabGait), the Jelly, who floats and pulls what hangs from it along behind (JellyGait). And the Puffer swells (PuffGait).
import * as THREE from 'three';
import { FOLK, NB } from './folk.js';
import { TR, HD, JAW, EAR, AF, AB, RAG, UP, FWD, LF, LB, STEP, SIDE, ease, eout } from './folk_moves.js';      // (only used while the game runs: the two files need each other)
const D2R = Math.PI / 180, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const set = (o, at, ...v) => { for (let i = 0; i < v.length; i++) o[at + i] = v[i]; }, add = (o, at, ...v) => { for (let i = 0; i < v.length; i++) o[at + i] += v[i]; };
// a fish looks about in jerks: it holds, and then it is somewhere else
const jerk = (G, every = 1.1, seed = 0) => { const a = (G.t + G.k) / every, i = Math.floor(a), f = min(1, (a - i) * every / 0.09), h = (n) => { const x = sin((n + seed) * 127.1 + 3.3) * 43758.5; return (x - Math.floor(x)) * 2 - 1; }; return mix(h(i - 1), h(i), f); };
export const seaStyles = (BASE) => ({
  // bent forward, the spear low beside him, quick flat feet; jaws that click, head in jerks. He stabs with a hop
  Finling: { ...BASE, step: [0.92, 1.50], duty: [0.55, 0.40], lift: [0.26, 0.54], bob: [2.4, 6], sway: 8, twist: 9, wide: 3, stoop: [11, 33], ears: 1.2,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph * 2); set(o, AF, -26 + s * 12, 10, 17, -66 + c * 7, mix(46, 72, r)); set(o, AB, -58 - s * 22, 20, -12, -46 - c * 9, 0); o[JAW] += 8 + 8 * c; o[HD + 2] += 7 * jerk(G, 0.6); },
    stand(o, G) { const t = G.t, b = sin(t * 2.7 + G.k), h = G.pat(2.6, 0.3); set(o, AF, -16 + b * 3, 16, 18, -50, 30 + 4 * b); set(o, AB, -44 - b * 4, 16, -12, -58 - 12 * h, 0); add(o, HD, 4 * jerk(G, 0.8, 5), 30 * jerk(G, 0.9), 12 * jerk(G, 0.7, 9)); o[JAW] += 5 + 18 * h * abs(sin(t * 15)); o[EAR] += 22 * h; },
    wind(o, G, p) { set(o, AF, mix(-34, 20, p), -12, 18, mix(-66, -108, p), mix(44, 68, p)); set(o, AB, -40, 24, -20, -70, 0); add(o, TR, -9 * p, 24 * p, 0); o[UP] -= 0.20 * p; o[JAW] += 26 * p; o[FWD] -= 5 * p; o[EAR] += 26 * p; },
    hit(o, G, h) { const k = eout(h / 0.08), b = ease((h - 0.14) / 0.4); set(o, AF, mix(20, -74, k), mix(-12, -14, k), 6, mix(-108, -8, k), mix(68, 78, k)); set(o, AB, 26 * k, 0, -26, -40, 0); add(o, TR, mix(-9, 25, k) * (1 - b * 0.5), mix(24, -22, k) * (1 - b), 0); o[UP] += 0.30 * sin(Math.PI * min(1, h / 0.24)); o[FWD] += 17 * k * (1 - b); o[JAW] += 36 * (1 - b); } },
  // a ball on two feet: it rolls from one to the other, his fins going like a humming bird's
  Puffer: { ...BASE,
    swim(o, G, t, d) { const f = G.t * (d ? 17 : 8) + G.k, lg = G.leg || 30; G.spin = ((d ? 34 : 12) - G.swA * 0.45) * ease(G.swK); G.tl = [0, 22 * sin(f * 1.4)]; G.toe = 26; o[HD] = 0; o[HD + 1] = 0; o[TR] = 3 * sin(f * 0.5); o[TR + 2] = 5 * sin(f * 0.37); o[EAR + 1] = 34 * sin(G.t * 34) + 8; set(o, LF, (0.05 + 0.34 * sin(f)) * lg, 0.10 * lg); set(o, LB, (0.05 - 0.34 * sin(f)) * lg, 0.10 * lg); if (!d) o[JAW] = 3; },
    step: [0.95, 1.45], duty: [0.60, 0.44], lift: [0.22, 0.46], bob: [3, 8], sway: 15, twist: 14, wide: 1, stoop: [-3, 6], ears: 0.4,
    run(o, G, r) { o[JAW] += 5 * abs(sin(G.ph)); }, stand(o, G) { add(o, HD, 0, 12 * jerk(G, 1.6), 0); }, extra(o, G, S, r, w) { o[EAR + 1] += 24 * sin(G.t * 27) + 8; o[HD] *= 0.3; },
    wind(o, G, p) { add(o, TR, -16 * p, 0, 5 * sin(G.t * 46) * p); o[UP] -= 0.16 * p; }, hit(o, G, h) { const k = eout(h / 0.1), b = ease((h - 0.2) / 0.4); add(o, TR, mix(-16, 26, k) * (1 - b), 0, 0); o[FWD] += 20 * k * (1 - b); } },
  // upright and heavy; the gun arm stays where it points, the claw opens and shuts by itself, the feelers wave
  Harpooner: { ...BASE, step: [0.78, 1.12], duty: [0.64, 0.52], lift: [0.18, 0.32], bob: [3, 6], sway: 7, twist: 6, stoop: [2, 9], ears: 0.8, wide: 2,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, 2 + s * 5, -4, 4, c * 4, 0); set(o, AB, -30 - s * 24, 6, -10, -20 - max(0, -c) * 14, -16 - 12 * sin(G.t * 9)); },
    stand(o, G) { const t = G.t, b = sin(t * 1.6 + G.k), h = G.pat(2.4, 0.35); set(o, AF, b * 2, 3 * b, 3, 0, 0); set(o, AB, -44 + b * 4, 10, -8, -26, -26 * h * abs(sin(t * 11))); add(o, HD, 0, 14 * jerk(G, 1.7), 0); },
    extra(o, G, S, r, w) { o[EAR] += 10 * sin(G.t * 1.7 + G.k); o[EAR + 1] += 9 * sin(G.t * 1.2) + 5 * sin(G.t * 2.9); o[JAW] += 7 + 7 * sin(G.t * 8); },
    wind(o, G, p) { set(o, AF, 3 * p, -2, 2, -2 * p, 0); set(o, AB, -30, 30 * p, -14, -64 * p, -30 * p); add(o, TR, 6 * p, -8 * p, 0); o[UP] -= 0.10 * p; o[LF] += 10 * p; o[LB] -= 12 * p; o[JAW] += 14 * p; },
    hit(o, G, h) { const k = eout(h / 0.06), b = ease((h - 0.10) / 0.5); set(o, AF, mix(3, -13, k) * (1 - b), 0, 4, mix(-2, -12, k) * (1 - b), 0); set(o, AB, 10 * k, 20, -22, -40, -34 * (1 - b)); add(o, TR, mix(6, -13, k) * (1 - b), 12 * k * (1 - b), 0); o[FWD] -= 15 * k * (1 - b); o[JAW] += 24 * (1 - b); } },
  // a mouth that walks: every step goes through all of him, the lamp swings before him. He opens up, and shuts it
  Angler: { ...BASE, step: [0.98, 1.30], duty: [0.66, 0.56], lift: [0.20, 0.30], bob: [6, 11], sway: 11, twist: 10, stoop: [0, 7], ears: 0.6, wide: 2,
    prop: (o, G, up) => { const L = G.lampS || (G.lampS = [0, 0, 0, 0]), dt = 0.016; const want = -o[TR] * 0.8 + 10 * sin(G.ph * 2) * G.st; L[1] += ((want - L[0]) * 60 - L[1] * 5) * dt; L[0] = clamp(L[0] + L[1] * dt, -30, 34); const w2 = -o[TR + 2] * 1.2; L[3] += ((w2 - L[2]) * 50 - L[3] * 4) * dt; L[2] = clamp(L[2] + L[3] * dt, -30, 30); return [L[0] + 4 * sin(G.t * 1.7), L[2] + 5 * sin(G.t * 1.1), up, 1, 0, 0]; },
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -2 - s * 20, 16, 17, -24 + c * 6, 0); set(o, AB, -2 + s * 20, -16, -17, -24 - c * 6, 0); o[JAW] += 6 * abs(c); },
    stand(o, G) { const t = G.t, b = sin(t * 1.2 + G.k), h = G.pat(4.7, 0.35); set(o, AF, -10 + b * 3 - 20 * h, 10 * h, 10, -20 - 30 * h, 0); set(o, AB, -10 + b * 3, 0, -10, -20, 0); add(o, HD, 0, 10 * jerk(G, 2.2), 0); o[JAW] += 5 + 6 * b + 8 * h; },
    wind(o, G, p) { set(o, AF, mix(-14, -70, p), -34 * p, 34 * p, mix(-22, -40, p), 0); set(o, AB, mix(-14, -70, p), 34 * p, -34 * p, mix(-22, -40, p), 0); add(o, TR, -22 * p, 0, 0); add(o, HD, -16 * p, 0, 0); o[JAW] += 30 * p; o[UP] += 0.04 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.30) / 0.45); set(o, AF, mix(-70, -50, k), mix(-34, 30, k), mix(34, 4, k), mix(-40, -50, k), 0); set(o, AB, mix(-70, -50, k), mix(34, -30, k), mix(-34, -4, k), mix(-40, -50, k), 0); add(o, TR, mix(-22, 34, k) * (1 - b * 0.7), 0, 0); add(o, HD, mix(-16, 6, k) * (1 - b), 0, 0); o[JAW] += mix(30, -26, eout((h - 0.05) / 0.07)) * (1 - b); o[FWD] += 26 * k * (1 - b); o[UP] -= 0.14 * k * (1 - b); } },
  // low and long: his back level when he runs, the saw behind him, his tail steering
  Sharkman: { ...BASE,
    // in the water he is a shark: arms out like fins, the saw trailing, legs and tail together from side to side
    swim(o, G, t, d) { const f = G.t * (d ? 15 : 6.2) + G.k, s = sin(f), lg = G.leg || 88; G.tl = [-80, -26 * sin(f - 1.1)]; G.lr = 13 * sin(f - 0.8); G.toe = 66; o[TR] = 0; o[TR + 2] = 9 * s; o[HD] = -58; o[HD + 2] = -11 * s; o[HD + 1] = 0; set(o, LF, -0.10 * lg, -0.08 * lg); set(o, LB, -0.10 * lg, -0.08 * lg); if (!d) { set(o, AF, 8, 8, 26 + 4 * s, 30, 86); set(o, AB, -14, -8, -44 + 4 * s, 22, 0); o[JAW] = 7 + 5 * sin(f * 0.7); } else { set(o, AF, -165, -8, 6, 31, 86); set(o, AB, 14, 0, -26, -12, 0); } },
    step: [1.05, 1.72], duty: [0.56, 0.36], lift: [0.18, 0.46], bob: [2.4, 6.5], sway: 5, twist: 12, stoop: [6, 32], ears: 0, wide: 2,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -12 + s * 7, 6, 27, -106 + 3 * sin(G.ph * 2), -20); set(o, AB, -26 - s * 42, 0, -10, -54 - max(0, -c) * 24, 0); },
    stand(o, G) { const t = G.t, b = sin(t * 1.7 + G.k); set(o, AF, -4 + b * 2, 8, 27, -98, -6); set(o, AB, -14 + b * 3, 8, -10, -34, 0); add(o, HD, 0, 26 * sin(t * 0.9 + G.k), 6 * sin(t * 0.7)); o[JAW] += 4 + 4 * b; },
    wind(o, G, p) { set(o, AF, mix(-34, -128, p), mix(-10, 46, p), 30 * p, mix(-60, -74, p), -30 * p); set(o, AB, -30, 30 * p, -20, -70 * p, 0); add(o, TR, -8 * p, 40 * p, 0); add(o, HD, 0, -30 * p, 0); o[UP] -= 0.14 * p; o[JAW] += 20 * p; o[LF] -= 8 * p; o[LB] += 10 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.20) / 0.42); set(o, AF, mix(-128, -46, k), mix(46, -76, k), mix(30, 8, k), mix(-74, -8, k), mix(-30, 66, k)); set(o, AB, mix(-30, 34, k), 0, -30, -40, 0); add(o, TR, mix(-8, 20, k) * (1 - b * 0.5), mix(40, -46, k) * (1 - b), 0); add(o, HD, 0, mix(-30, 34, k) * (1 - b), 0); o[JAW] += 32 * (1 - b); o[FWD] += 18 * k * (1 - b); o[LF] += mix(-8, 14, k) * (1 - b); o[LB] += mix(10, -10, k) * (1 - b); } },
  // her dress hides her feet; she glides, the staff going ahead of her, her hair a beat behind. Casting: staff up, the free hand calling
  Brinewitch: { ...BASE, step: [0.66, 0.95], bob: [1, 2], sway: 6, twist: 5, stoop: [6, 14], ears: 0.9,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -14 + s * 8, 26, 11, 4 + c * 5, 4 - s * 9); set(o, AB, 4 - s * 10, 0, -8, 14, 0); },
    stand(o, G) { const t = G.t, b = sin(t * 1.3 + G.k); set(o, AF, -8 + b * 2, 26, 10, 0, 6 - b * 2); set(o, AB, -14 + b * 7, 10 * sin(t * 0.9), -10, 4 + 8 * sin(t * 1.4), 0); add(o, HD, 0, sin(t * 0.6 + G.k) * 14, 9 * sin(t * 0.8)); },
    cast(o, G, t) { const k = ease(t / 0.28), d = eout((t - 0.66) / 0.10), b = ease((t - 0.95) / 0.35), a = G.t * 5; set(o, AF, mix(-62 * k, -30, d) + 4 * sin(a), 20, 16 * k, mix(-18 * k, 14, d), mix(16 * k, 4, d)); set(o, AB, -118 * k + 9 * sin(a * 1.8) + 70 * d * (1 - b), 30 * k, -30 * k, -24 + 14 * cos(a * 1.8), 0); add(o, TR, -13 * k + 27 * d * (1 - b), 5 * sin(a), 4 * cos(a)); add(o, HD, -15 * k + 10 * d, 0, 9 * sin(a * 1.4)); o[JAW] += 16 * k + 12 * abs(sin(a * 2.2)); o[UP] += 0.05 * k - 0.12 * d * (1 - b); },
    wind(o, G, p) { set(o, AF, -44 * p, -6, 14 * p, -24 * p, 24 * p); set(o, AB, -40 * p, 24 * p, -30 * p, -20 * p, 0); add(o, TR, -14 * p, 0, 0); add(o, HD, -16 * p, 0, 8 * p * sin(G.t * 15)); o[JAW] += 26 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.2) / 0.4); set(o, AF, mix(-44, -60, k), -10, 4, mix(-24, 10, k), mix(24, 58, k)); set(o, AB, mix(-40, -54, k), mix(24, -10, k), -14, 0, 0); add(o, TR, mix(-14, 17, k) * (1 - b), 0, 0); o[JAW] += 26 * (1 - b); } },
  // the three with a gait of their own: arms, head and jaw as with the others, the rest below
  Eel: { ...BASE,
    // all of him one wave (the tail: EelGait), the arms laid back
    swim(o, G, t, d) { const f = G.t * (d ? 14 : 6.6) + G.k; G.wv = f; G.spin = (82 - G.swA) * ease(G.swK); G.spinH = 84; o[TR] = 0; o[TR + 2] = (d ? 7 : 13) * sin(f + 0.9); o[HD] = -56; o[HD + 2] = -(d ? 8 : 15) * sin(f + 0.5); o[HD + 1] = 0; if (!d) { set(o, AF, 10 + 5 * sin(f), 0, 18, 26, 0); set(o, AB, 10 - 5 * sin(f), 0, -18, 26, 0); o[JAW] = 9 + 5 * sin(f * 0.6); } else { set(o, AF, -146, 10, 18, -18, 0); set(o, AB, -146, -10, -18, -18, 0); } },
    step: [1.0, 1.6], bob: [0, 0], sway: 0, twist: 0, stoop: [0, 12], ears: 0,
    run(o, G, r) { const s = sin(G.ph); set(o, AF, -34 + s * 6, -10, 16, -30, 0); set(o, AB, -34 - s * 6, 10, -16, -30, 0); o[JAW] += 10; }, stand(o, G) { const t = G.t, b = sin(t * 1.5 + G.k); set(o, AF, -14 + b * 6, -8, 10, -24 + 8 * sin(t * 2.3), 0); set(o, AB, -14 - b * 6, 8, -10, -24 - 8 * sin(t * 2.3), 0); add(o, HD, 6 * sin(t * 1.1), 12 * sin(t * 0.7 + G.k), 0); o[JAW] += 9 + 6 * b; },
    extra(o, G, S, r, w) { o[TR + 2] += 9 * sin(G.ph + 1.2) * w + 4 * sin(G.t * 1.4 + G.k); o[HD + 2] += -7 * sin(G.ph + 0.6) * w; o[HD + 1] += -8 * sin(G.ph) * w; o[SIDE] = 0; },
    wind(o, G, p) { const f = G.t * 40; set(o, AF, -126 * p, 20 * p, 34 * p, -30 * p + 6 * sin(f) * p, 0); set(o, AB, -126 * p, -20 * p, -34 * p, -30 * p - 6 * sin(f) * p, 0); add(o, TR, -15 * p, 0, 0); add(o, HD, -10 * p, 5 * sin(f * 0.8) * p, 0); o[JAW] += 24 * p; },
    hit(o, G, h) { const k = eout(h / 0.09), b = ease((h - 0.22) / 0.4); set(o, AF, mix(-126, -72, k), mix(20, -12, k), mix(34, 6, k), mix(-30, -4, k), 0); set(o, AB, mix(-126, -72, k), mix(-20, 12, k), mix(-34, -6, k), mix(-30, -4, k), 0); add(o, TR, mix(-15, 26, k) * (1 - b), 0, 0); add(o, HD, mix(-10, -14, k) * (1 - b), 0, 0); o[JAW] += 34 * (1 - b); } },
  Pincher: { ...BASE, bob: [0, 0], sway: 0, twist: 0, stoop: [0, 0], ears: 0,
    run(o, G) { set(o, AF, 0, 0, 0, 0, 0); set(o, AB, 0, 0, 0, 0, 0); }, stand(o, G) { const t = G.t, h = G.pat(2.7, 0.3); set(o, AF, 3 * sin(t * 1.2 + G.k), 0, 0, 0, 0); set(o, AB, -8 * h + 3 * sin(t * 1.7), 10 * h, 0, 0, 26 * h * abs(sin(t * 12))); }, 
    wind(o, G, p) { set(o, AF, 10 * p, 34 * p, 0, 0, 12 * p); set(o, AB, -34 * p, -30 * p, 0, -20 * p, 34 * p); add(o, TR, -9 * p, 0, 0); }, hit(o, G, h) { const k = eout(h / 0.08), b = ease((h - 0.16) / 0.4); set(o, AF, mix(10, 0, k), mix(34, 6, k), 0, 0, 0); set(o, AB, mix(-34, 6, k) * (1 - b), mix(-30, 26, k) * (1 - b), 0, mix(-20, 22, k) * (1 - b), mix(34, -2, eout((h - 0.05) / 0.05)) * (1 - b)); add(o, TR, mix(-9, 9, k) * (1 - b), 0, 0); o[FWD] += 22 * k * (1 - b); } },
  Hoarder: { ...BASE, bob: [0, 0], sway: 0, twist: 0, stoop: [0, 0], ears: 0, run(o, G) { const c = sin(G.t * 21); set(o, AF, -30 + 14 * c, 20, 0, -10, 16 * abs(c)); set(o, AB, -30 - 14 * c, 20, 0, -10, 16 * abs(c)); }, stand(o, G) { const t = G.t, h = G.pat(2.1, 0.4); set(o, AF, -6 * h, 8 * h, 0, 0, 22 * h * abs(sin(t * 13))); set(o, AB, 3 * sin(t * 1.7), 0, 0, 0, 0); }, wind(o, G, p) { add(o, TR, -9 * p, 0, 0); }, hit() {} },
  Jelly: { ...BASE, bob: [0, 0], sway: 0, twist: 0, stoop: [0, 0], ears: 0, run() {}, stand() {}, wind(o, G, p) { o[RAG] = 30 * p; }, hit() {} },
});
// ---------------------------------------------------------------- what they are in the middle of, by name (kin_sea.js)
// how steeply he goes up or down is worked out from where he has been, so that it is the same on every machine. G.spin lays him flat (folk_moves.js bones), swK is how far he has got with that, tl where the tail goes, lr both legs to one side, toe the feet
const swimPose = (o, G, t, d) => {
  const B = G.B, y = B.feet ? B.feet.y : 0, v = G.sp * (B.baseScale || 1), dt = min(0.1, max(0.004, G.t - (G.swT ?? G.t - 0.016))), lg = G.leg || 40; if (!(G.swK > 0)) { G.swK = 0.01; G.swY = y; G.swA = 0; G.swT = G.t; } else if (dt > 0.0041) { const vy = (y - G.swY) / dt; G.swY = y; G.swT = G.t; G.swA += (clamp(Math.atan2(vy, max(v, 160)) / D2R, -58, 58) - G.swA) * min(1, dt * 6); G.swK = min(1, G.swK + dt * 3.4); }
  const f = G.t * (d ? 21 : 9.5) + G.k, s = sin(f), c = cos(f); G.seat = 0; G.spin = (78 - G.swA) * ease(G.swK); G.spinH = 72; G.toe = 58; G.tl = [-76, 16 * sin(f * 0.5)]; o[STEP] = 0; o[UP] = 0; o[SIDE] = 0; o[TR] = 4 * s; o[TR + 1] = 0; o[TR + 2] = 0; o[HD] = -52 + 5 * s; o[HD + 1] = 4 * c; o[HD + 2] = 0; o[EAR] = 24; o[RAG] = 14;
  set(o, LF, (-0.24 + 0.40 * s) * lg, (-0.10 + 0.16 * max(0, c)) * lg); set(o, LB, (-0.24 - 0.40 * s) * lg, (-0.10 + 0.16 * max(0, -c)) * lg);
  const a = f * 0.42, st = (q) => { const u = (q / TAU) % 1; return u < 0.42 ? mix(-164, 26, ease(u / 0.42)) : mix(26, -164, ease((u - 0.42) / 0.58)); }; if (d) { set(o, AF, -170, 0, 8, 44, 86); set(o, AB, 24 + 6 * s, 0, -12, -10, 0); o[JAW] = 26 + 6 * abs(s); } else { set(o, AF, -58 + 6 * s, 0, 14, -58, 84); set(o, AB, st(a + 23), 0, -16, -22, 0); o[JAW] = 8 + 6 * c; } };
export const seaStances = {
  throw(o, G, t) { const Y = G.S; if (t < 0.42) { const p = ease(t / 0.32); Y.wind(o, G, p); add(o, TR, -7 * p, 16 * p, 0); o[FWD] -= 6 * p; o[LF] += 14 * p; o[LB] -= 10 * p; } else { Y.hit(o, G, t - 0.42); o[FWD] += 8 * (1 - ease((t - 0.6) / 0.2)); } },
  aim(o, G, t) { const p = ease(t / 0.3); G.S.wind(o, G, p); const k = ease((t - 0.45) / 0.4), w = sin(G.t * 47) * k; o[TR + 2] += 0.9 * w; o[AF] += 1.1 * w; },
  shot(o, G, t) { G.S.hit(o, G, t); },
  gulp(o, G, t) { const p = ease(t / 0.32), q = ease((t - 0.3) / 0.25), w = sin(G.t * 39) * q; set(o, AF, mix(-10, 8, p), 44 * p, 46 * p, mix(-20, -34, p), 0); set(o, AB, mix(-10, 8, p), -44 * p, -46 * p, mix(-20, -34, p), 0); add(o, TR, -16 * p + 13 * q + 0.8 * w, 0, 1.2 * w); add(o, HD, -18 * p + 4 * q, 0, 0); o[JAW] += 42 * p + 1.6 * w; o[EAR] -= 24 * p; o[EAR + 1] += 20 * p + 7 * w; o[UP] -= 0.07 * p; o[LF] += 14 * p; o[LB] -= 14 * p; },
  bite(o, G, t) { G.S.hit(o, G, t); },
  saw(o, G, t) { const Y = G.S; if (t < 0.44) Y.wind(o, G, ease(t / 0.30)); else Y.hit(o, G, t - 0.44); },
  // and back the other way: from across his body, out and round
  sawb(o, G, t) { const p = ease(t / 0.30), h = t - 0.44, k = eout(h / 0.10), b = ease((h - 0.20) / 0.42); if (h < 0) { set(o, AF, mix(-46, -62, p), mix(-60, -86, p), 6, mix(-20, -64, p), 40); set(o, AB, 20 * p, 0, -30, -50, 0); add(o, TR, 6 * p, -44 * p, 0); add(o, HD, 0, 36 * p, 0); o[UP] -= 0.14 * p; o[JAW] += 20 * p; o[LF] += 10 * p; o[LB] -= 8 * p; } else { set(o, AF, mix(-62, -74, k), mix(-86, 66, k), mix(6, 26, k), mix(-64, -6, k), mix(40, 58, k)); set(o, AB, mix(20, -40, k), 20 * k, -26, -44, 0); add(o, TR, mix(6, 14, k) * (1 - b * 0.5), mix(-44, 46, k) * (1 - b), 0); add(o, HD, 0, mix(36, -34, k) * (1 - b), 0); o[JAW] += 32 * (1 - b); o[FWD] += 16 * k * (1 - b); } },
  charge(o, G, t) { const p = ease(t / 0.25), s = sin(G.ph); add(o, TR, 13 * p, 0, 0); add(o, HD, -12 * p, 7 * s, 0); set(o, AF, mix(o[AF], 34 + 8 * s, p), 12 * p, mix(o[AF + 2], 44, p), mix(o[AF + 3], -26, p), 24 * p); o[JAW] += 26 * p; },
  // the spear under his arm, the point ahead of him, and off at a sprint
  rush(o, G, t) { const p = ease(t / 0.22), b = sin(G.ph * 2); add(o, TR, 15 * p, 8 * p, 0); add(o, HD, -17 * p, -8 * p, 0); set(o, AF, mix(o[AF], 8 + 5 * b, p), mix(o[AF + 1], -10, p), mix(o[AF + 2], 14, p), mix(o[AF + 3], -70, p), mix(o[AF + 4], 47 - 3 * b, p)); set(o, AB, o[AB] * (1 + 0.5 * p), o[AB + 1], o[AB + 2] - 12 * p, mix(o[AB + 3], -40, p), 0); o[JAW] += 24 * p; o[EAR] -= 14 * p; },
  sting(o) { o[RAG] = 30; },
  // in the boat (boats.js): at the oars, all of them in time (t is where in the stroke they are); and the one in the bow, who has nothing to pull and says so
  row(o, G, t) { const s = sin(t), c = cos(t), p = 0.5 + 0.5 * s; G.seat = 2; o[STEP] = 0; set(o, AF, mix(-34, -84, p), -10, 6, mix(-104, -10, p), 0); set(o, AB, mix(-34, -84, p), 10, -6, mix(-104, -10, p), 0); o[TR] = mix(-16, 30, p); o[TR + 1] = 0; o[TR + 2] = 0; o[HD] = mix(4, -30, p); o[HD + 1] = 10 * sin(G.t * 0.7 + G.k); o[JAW] = 5 + 16 * max(0, c); o[UP] = 0; },
  // up out of the water like a flying fish: stretched out, arms ahead, and down on his feet
  // (NOTES 594) down a rope off a mast: both hands on it, the legs swinging behind; the feet go forward as the deck comes up
  slide(o, G, t) { const w = sin(G.t * 7.4 + (G.k || 0)), d = ease((t - 0.86) / 0.26); G.seat = 0; o[STEP] = 0; set(o, AF, -168 + 50 * d, 0, 7, -10 - 6 * w, 0); set(o, AB, -168 + 50 * d, 0, -7, -10 + 6 * w, 0); o[TR] = -16 + 9 * w + 30 * d; o[HD] = 14 - 5 * w; set(o, LF, -44 + 12 * w - 20 * d, 58 - 40 * d); set(o, LB, -14 - 14 * w - 20 * d, 66 - 44 * d); o[JAW] = 16; },
  leap(o, G, t) { const k = ease((t - 0.5) / 0.2), d = ease((t - 0.92) / 0.24), s = sin(G.t * 24); G.seat = 0; o[STEP] = 0; set(o, AF, mix(-60, -152, k) + 80 * d, 0, 14 + 5 * s, -14, 0); set(o, AB, mix(-60, -152, k) + 80 * d, 0, -14 - 5 * s, -14, 0); o[TR] = mix(10, 34, k) - 30 * d; o[HD] = -mix(10, 34, k) + 14 * d; set(o, LF, mix(0, -34, k) + 44 * d, 20 * k); set(o, LB, mix(0, -26, k) + 30 * d, 26 * k); o[JAW] = 12 + 18 * k; },
  // (NOTES 596) swimming: laid out flat, the way he is going; the legs beat, the back goes with them, and his arms come through one after the other. Those who have a way of their own (STYLE.swim) do it that way
  swim(o, G, t) { swimPose(o, G, t, 0); if (G.S.swim) G.S.swim(o, G, t, 0); },
  // (NOTES 599) on a bench in the theatre: straight up, hands on his knees, all eyes for the stage; and the other way round: on his knees on the seat, both arms over the back of it, with his mouth open
  seat(o, G, t) { G.seat = 3; const b = sin(G.t * 1.6 + G.k); set(o, AF, -34 + b * 2, -8, 8, -44, 20); set(o, AB, -36 - b * 2, 8, -8, -42, 0); o[TR] = 2 + b * 2; o[TR + 1] = 0; o[TR + 2] = 0; o[HD] = -6; o[HD + 1] = 8 * sin(G.t * 0.7 + G.k); o[HD + 2] = 0; o[JAW] = 6; o[UP] = 0; },
  peek(o, G, t) { G.seat = 4; const b = sin(G.t * 5 + G.k); o[STEP] = 0; set(o, AF, -66 + b, -16, 12, -58, 24); set(o, AB, -70 - b, 16, -12, -56, 0); o[TR] = 15 + b; o[TR + 1] = 0; o[TR + 2] = 0; o[HD] = -20; o[HD + 1] = 5 * sin(G.t * 2.3 + G.k); o[HD + 2] = 6 * sin(G.t * 1.1 + G.k); o[JAW] = 24 + 4 * b; o[EAR] += 26; o[UP] = 0; },
  // before he comes at you he stops, draws himself together like a spring and opens his mouth
  coil(o, G, t) { const k = ease(t / 0.2), w = sin(G.t * 44) * k; swimPose(o, G, t, 0); if (G.S.swim) G.S.swim(o, G, t, 0); const lg = G.leg || 40; G.spin *= 1 - 0.45 * k; G.spin += 1.4 * w; if (G.B.creature !== 'Puffer') { set(o, AF, mix(o[AF], -36, k), -10 * k, 22, mix(o[AF + 3], -78, k), mix(o[AF + 4], 118, k)); set(o, AB, mix(o[AB], -96, k), 26 * k, -20, mix(o[AB + 3], -40, k), 0); } set(o, LF, 0.10 * lg * k, 0.52 * lg * k); set(o, LB, -0.05 * lg * k, 0.40 * lg * k); o[JAW] = 8 + 30 * k; o[HD] += 20 * k; o[EAR] += 20 * k; },
  // straight at you, all of him one line, mouth open
  dart(o, G, t) { swimPose(o, G, t, 1); if (G.S.swim) G.S.swim(o, G, t, 1); },
  jeer(o, G, t) { const a = G.t * 7 + G.k, h = max(0, sin(a)); set(o, AF, -146 + 20 * sin(a * 2), 0, 20, -26 - 22 * h, 0); set(o, AB, -36 + 10 * sin(a), 10, -24, -40, 0); o[UP] += 0.05 * h; o[TR] = -4 + 7 * h; o[HD] = -8; o[HD + 1] = 12 * sin(a * 0.4); o[JAW] = 14 + 20 * h; o[STEP] = 0; },
  // blown up, arms and legs drawn in, and over and over like a ball
  bowl(o, G, t) { const p = ease(t / 0.40); G.spin = t < 0.48 ? -16 * p : (t - 0.48) * 760; G.spinH = 62 + 19.8 * (G.puff || 0); G.drop = 15 * p; o[STEP] *= 1 - p; o[TR] = 6 * p; set(o, AF, mix(o[AF], -30, p), 0, 44 * p, -60 * p, 0); set(o, AB, mix(o[AB], -30, p), 0, -44 * p, -60 * p, 0); set(o, LF, 30 * p, 8); set(o, LB, 30 * p, 8); o[JAW] = 4; },
  whizz(o, G, t) { const f = t * 40; o[JAW] += 3; set(o, LF, 14 * sin(f), 16 + 8 * cos(f)); set(o, LB, -14 * sin(f), 16 - 8 * cos(f)); o[STEP] = 0; add(o, TR, -26, 0, 14 * sin(t * 17)); },
};
// ---------------------------------------------------------------- their own bones
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _a = new THREE.Matrix4(), _b = new THREE.Matrix4();
const about = (out, on, p, rx, ry, rz) => { _e.set(rx * D2R, ry * D2R, rz * D2R, 'YXZ'); out.makeRotationFromQuaternion(_q.setFromEuler(_e)); out.setPosition(p[0], p[1], p[2]).multiply(_a.makeTranslation(-p[0], -p[1], -p[2])); if (on) out.premultiply(on); return out; };      // turned about a point (degrees), on what carries it
const lay = (out, on, p, rx, ry) => { _e.set(rx * D2R, ry * D2R, 0, 'XYZ'); out.makeRotationFromQuaternion(_q.setFromEuler(_e)); out.setPosition(p[0], p[1], p[2]).multiply(_a.makeTranslation(-p[0], -p[1], -p[2])); if (on) out.premultiply(on); return out; };      // to the side first, then down
const axis = (out, on, p, n, a) => { out.makeRotationFromQuaternion(_q.setFromAxisAngle(n, a * D2R)); out.setPosition(p.x, p.y, p.z).multiply(_a.makeTranslation(-p.x, -p.y, -p.z)); if (on) out.premultiply(on); return out; };
export const seaGaits = (Gait) => {
class EelGait extends Gait {
  feet() {}
  bones(frame) {
    if (this.key === frame && !this.B.go && this.M) return this.M; const M = super.bones(frame), o = this.P, w = min(1, this.st), A = 8 + 26 * w, ph = this.ph + this.t * 0.9, q = FOLK.get('Eel').at.LegFront, p = q.p, J = q.j; if (this.B.go) return M;
    if (this.swK > 0) { const K = ease(this.swK), f = this.wv || 0, S = this.stn === 'dart' ? 0.7 : 1, SP = this.spin ? this.sp_ : null; lay(M[13], SP, p, -55 * K, K * S * 22 * sin(f - 0.4)); lay(M[14], M[13], J[0], -32 * K, K * S * 34 * sin(f - 1.3)); lay(M[15], M[14], J[1], -4 * K, K * S * 40 * sin(f - 2.3)); return M; }      // (in the water the tail goes on from his back in one line)
    about(M[13], null, p, 0, A * 0.55 * sin(ph), 0); about(M[14], M[13], J[0], 0, A * sin(ph - 1.2), 0); about(M[15], M[14], J[1], 2 * (1 - w), A * 1.25 * sin(ph - 2.4), 0); const up = o[UP] * 0; void up; return M;
  }
}
// ---- six legs: while one set stands the other goes on to where it will be needed, whichever way that is
const clawOf = (L) => L.map(([s, e, w, k, l]) => { const X = (q) => new THREE.Vector3(q[0] * s, q[1], q[2]), f = X(l).normalize(), u = new THREE.Vector3(0, 1, 0).addScaledVector(f, -f.y).normalize(), x = u.clone().cross(f), W = X(w); return { e: X(e), x, h: W.clone().addScaledVector(f, k * 0.96).addScaledVector(u, k * 0.20) }; });      // where a claw turns: its elbow, and the joint of its moving finger (sea_kit.py claw)
// per crab: its claws, the middle of its body, its eyes, how high its hips are
const CRABS = { Pincher: { claw: clawOf([[1, [58, 56, 40], [46, 56, 56], 33, [-0.92, 0.10, 0.34]], [-1, [60, 60, 34], [62, 56, 50], 17, [-0.30, 0.10, 0.95]]]), mid: [0, 56, 0], head: [0, 60, 26], eye: [10, 70, 27], hip: 58 }, Hoarder: { claw: clawOf([[1, [45, 46, 34], [44, 44, 48], 21, [-0.55, 0.12, 0.8]], [-1, [45, 48, 32], [48, 46, 46], 15, [-0.30, 0.10, 0.95]]]), mid: [0, 44, 0], head: [0, 48, 28], eye: [9, 52, 28], hip: 46, lid: [0, 79, -29] } };
class CrabGait extends Gait {
  rig() { this.leg = 62; this.legs_ = {}; this.fw = 0; this.sw = 0; this.lean = [0, 0, 0, 0]; return this.legs_; }
  feet() {}
  tick(dt, S) {
    super.tick(dt, S); const y = this.B.yaw3 || 0, v = S.vel, s = this.B.baseScale || 1, f = (v.x * sin(y) + v.z * cos(y)) / s, a = (v.x * cos(y) - v.z * sin(y)) / s; this.fw += (f - this.fw) * min(1, dt * 9); this.sw += (a - this.sw) * min(1, dt * 9); const sp = Math.hypot(this.fw, this.sw);
    this.run_ = clamp(sp / 60, 0, 1); this.strd = clamp(sp * 0.13, 18, 62); this.cy = ((this.cy || 0) + dt * max(sp / (2 * this.strd), this.turn_ ? 1.6 : 0)) % 1; const dy = Math.atan2(sin(y - (this.y0 ?? y)), cos(y - (this.y0 ?? y))); this.y0 = y; this.turn_ = abs(dy) > 0.6 * dt; this.dy = (this.dy || 0) + (clamp(dy / max(dt, 0.004), -4, 4) - (this.dy || 0)) * min(1, dt * 8);
    const L = this.lean; L[1] += ((this.fw * 0.016 - L[0]) * 120 - L[1] * 13) * dt; L[0] += L[1] * dt; L[3] += ((-this.sw * 0.016 - L[2]) * 120 - L[3] * 13) * dt; L[2] += L[3] * dt;
  }
  bones(frame) {
    const B = this.B; if (!this.legs_) this.rig(); if (this.key === frame && !B.go && this.M) return this.M; this.key = frame; if (!this.F) this.F = FOLK.get(B.creature);      /* (somebody may aim at it before its first step) */ const M = this.M || (this.M = Array.from({ length: NB }, () => new THREE.Matrix4())), o = this.P, t = this.t, w = this.run_ || 0, c = this.cy || 0, sp = Math.hypot(this.fw, this.sw) || 1, dx = this.sw / sp, dz = this.fw / sp, st = this.strd || 0, move = max(w, this.turn_ ? 0.5 : 0), K = CRABS[B.creature], CLAW = K.claw;
    const bob = 3.4 * abs(sin(c * TAU)) * w + 1.6 * sin(t * 1.7 + this.k) * (1 - w) - 16 * (o[UP] < -0.05 ? -o[UP] * 2 : 0), P = K.mid; M[0].makeTranslation(o[FWD] * 0, bob, o[FWD]); about(M[1], M[0], P, o[TR] + this.lean[0] + 1.5 * sin(t * 1.3), 0, this.lean[2] + 2.4 * sin(c * TAU) * w); if (this.hurt > 0.01) M[1].multiply(_b.makeRotationX(-0.16 * this.hurt)); M[2].copy(M[1]);
    about(M[3], M[2], K.head, o[HD] * 0.12, o[HD + 1] * 0.2, 0); M[4].copy(M[3]); for (const [b, s] of [[5, 1], [6, -1]]) about(M[b], M[2], [s * K.eye[0], K.eye[1], K.eye[2]], 7 * sin(t * 1.9 + s) + 9 * this.hurt, 13 * sin(t * 1.3 + s * 2), s * (-6 * sin(t * 2.3 + s * 1.7) - 5 * w));
    for (const [b, k] of [[13, 0], [16, 0.5]]) {      // a set of three: it stands (its feet stay where they are while he goes on), then it is lifted over
      let u = (c + k) % 1, x, z, y, r = 0; if (u < 0.56) { const v = u / 0.56; x = z = 0.5 - v; y = 0; } else { const v = (u - 0.56) / 0.44, e = ease(v); x = z = e - 0.5; y = sin(Math.PI * v) * 15; r = 4 * sin(Math.PI * v); } const yw = -this.dy * 5 * (x * 2) * (1 - w * 0.6);
      about(M[b], null, [0, K.hip, 0], r * dz, yw, -r * dx); M[b].premultiply(_b.makeTranslation(x * st * dx * move, y * move, z * st * dz * move)); if (move < 1) M[b].elements[13] += bob * 0; M[b + 1].copy(M[b]); M[b + 2].copy(M[b]);
    }
    for (const [i, b, at, s] of [[0, 7, AF, 1], [1, 10, AB, -1]]) { const q = this.F.at[i ? 'ArmBack' : 'ArmFront'].p, C = CLAW[i], g = this.guard === undefined ? 1 : this.guard; about(M[b], M[2], q, o[at] + (i ? 0 : 5 * sin(t * 1.4) * (1 - w) - 7 * w), o[at + 1] * s, 0); axis(M[b + 1], M[b], C.e, C.x, -o[at + 3]); void g; axis(M[b + 2], M[b + 1], C.h, C.x, -(o[at + 4] + (i ? 7 + 6 * sin(t * 3.1) : 3 + 3 * sin(t * 1.1)))); }
    if (K.lid) about(M[19], M[1], K.lid, -(3 + 16 * w * abs(sin(c * TAU * 2)) + 26 * this.hurt + 3 * sin(t * 1.3)), 0, 0); else M[19].copy(M[1]); M[20].copy(M[2]); M[21].copy(M[1]); M[22].copy(M[2]); return M;
  }
}
// ---- it beats like a heart: draws itself together and shoots up, opens and sinks. What hangs from it comes after, joint by joint
class JellyGait extends Gait {
  rig() { this.leg = 80; this.legs_ = {}; this.dr = [0, 0, 0, 0]; this.bt = Math.random() * 3; return this.legs_; }
  feet() {}
  tick(dt, S) { super.tick(dt, S); const y = this.B.yaw3 || 0, v = S.vel, s = this.B.baseScale || 1, f = (v.x * sin(y) + v.z * cos(y)) / s, a = (v.x * cos(y) - v.z * sin(y)) / s, D = this.dr; D[0] += (clamp(f / 9, -46, 46) - D[0]) * min(1, dt * 3.2); D[1] += (clamp(a / 9, -46, 46) - D[1]) * min(1, dt * 3.2); this.bt += dt * (0.62 + min(1, Math.hypot(f, a) / 400) * 0.5 + (this.P[RAG] > 5 ? 1.2 : 0)); }
  // how far it is drawn together: quickly shut, slowly open
  beat() { const u = (this.bt || 0) % 1; return u < 0.26 ? ease(u / 0.26) : 1 - ease((u - 0.26) / 0.62); }
  bones(frame) {
    const B = this.B; if (!this.legs_) this.rig(); if (this.key === frame && !B.go && this.M) return this.M; this.key = frame; if (!this.F) this.F = FOLK.get(B.creature);      /* (somebody may aim at it before its first step) */ const M = this.M || (this.M = Array.from({ length: NB }, () => new THREE.Matrix4())), t = this.t, k = this.beat(), D = this.dr, F = FOLK.get('Jelly'), sw = this.P[RAG] / 30, up = 9 * sin((this.bt % 1) * TAU - 0.9) + 3 * sin(t * 0.8 + this.k);
    M[0].makeTranslation(0, up, 0); about(M[1], M[0], [0, 90, 0], D[0] * 0.34 - 10 * this.hurt + 4 * sin(t * 0.9 + this.k), 0, -D[1] * 0.34 + 4 * sin(t * 0.7)); M[1].multiply(_a.makeTranslation(0, 84, 0)); const r = 1 - 0.13 * k + 0.16 * sw, h = 1 + 0.12 * k - 0.06 * sw; M[1].multiply(_b.makeScale(r, h, r)); M[1].multiply(_a.makeTranslation(0, -84, 0)); for (const b of [2, 3, 4, 5, 6, 19, 20, 21, 22]) M[b].copy(M[1]);
    let i = 0; for (const [n, b] of [['ArmFront', 7], ['ArmBack', 10], ['LegFront', 13], ['LegBack', 16]]) { const q = F.at[n], p = q.p, J = q.j, f = t * 1.7 + i * 1.6, sx = p[0] > 0 ? 1 : -1, sz = p[2] > 0 ? 1 : -1, o = 11 * (1 - k) - 6 * k + 24 * sw; i++; about(M[b], M[0], [p[0], p[1], p[2]], D[0] * 0.5 - sz * o + 5 * sin(f), 0, -D[1] * 0.5 + sx * o + 5 * cos(f)); about(M[b + 1], M[b], J[0], D[0] * 0.42 + sz * 5 * (1 - k) + 9 * sin(f - 0.9), 0, -D[1] * 0.42 - sx * 5 * (1 - k) + 9 * cos(f - 0.9)); about(M[b + 2], M[b + 1], J[1], D[0] * 0.3 + 13 * sin(f - 1.8), 0, -D[1] * 0.3 + 13 * cos(f - 1.8)); }
    return M;
  }
}
// ---- he swells: everything but his legs grows about his middle (puff: 0 to 1, told by his windup or by the word 'puff')
class PuffGait extends Gait {
  tick(dt, S) { super.tick(dt, S); const X = S.stance, p = X && X.n === 'puff' ? ease(X.t / 0.85) : X && X.n === 'bowl' ? 0.86 * ease(X.t / 0.42) : X && X.n === 'whizz' ? max(0.12, 0.95 - X.t * 0.75) : 0; this.puff = (this.puff || 0) + (p - (this.puff || 0)) * min(1, dt * 14); }
  bones(frame) {
    if (this.key === frame && !this.B.go && this.M) return this.M; const M = super.bones(frame), p = this.puff || 0; if (this.B.go) return M; const k = 1 + 0.52 * p + (p > 0.02 ? 0.035 * sin(this.t * 38) * p : 0.012 * sin(this.t * 2.2)), up = 38 * (k - 1);
    _b.copy(M[1]).multiply(_a.makeTranslation(0, 62 + up, 0)).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(_a.makeTranslation(0, -62, 0)).multiply(new THREE.Matrix4().copy(M[1]).invert()); for (const b of [1, 2, 3, 4, 5, 6, 19, 20, 21, 22]) M[b].premultiply(_b); return M;
  }
}
return { Eel: EelGait, Pincher: CrabGait, Hoarder: CrabGait, Jelly: JellyGait, Puffer: PuffGait };
};
