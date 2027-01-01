// (NOTES 605) How the dead and the Candleheads move. Bones are loose: a skeleton throws its arms about, its head comes a beat after the rest, its teeth never stop. The cult shuffles under its robes, the flame on
// every head leaning back from where he is going (WaxGait). The Headpitcher takes his head off with his own hand (PitcherGait), the monk's pot hangs from its chain and swings (CenserGait), the Mourner has no feet
// (GhostGait), and on the Pallbearer's shoulder rides a coffin with somebody in it.
import * as THREE from 'three';
import { FOLK, NB } from './folk.js';
import { TR, HD, JAW, EAR, AF, AB, RAG, UP, FWD, LF, LB, STEP, SIDE, ease, eout } from './folk_moves.js';      // (only used while the game runs: the two files need each other)
const D2R = Math.PI / 180, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const set = (o, at, ...v) => { for (let i = 0; i < v.length; i++) o[at + i] = v[i]; }, add = (o, at, ...v) => { for (let i = 0; i < v.length; i++) o[at + i] += v[i]; };
// teeth that chatter: a short burst, now and then
const chat = (G, f = 1) => G.pat(1.9 / f, 0.42) * abs(sin(G.t * 34 + G.k));
// a head that is only laid on: it comes a beat after the step
const loll = (o, G, k = 1) => { o[HD] += k * 7 * sin(G.ph * 2 + 1.1) * G.st; o[HD + 2] += k * 11 * sin(G.ph + 1.0) * G.st; };
export const boneStyles = (BASE) => ({
  // a puppet whose strings somebody else pulls: knees up, one arm flung about, the sickle over his shoulder
  Rattler: { ...BASE, step: [0.96, 1.56], duty: [0.55, 0.40], lift: [0.30, 0.62], bob: [3, 8.5], sway: 10, twist: 14, wide: 2.5, stoop: [5, 21], ears: 0,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -44 + s * 20 - 14 * r, 4, 20 + 8 * c, -66 + c * 14, -8 + s * 12); set(o, AB, -22 - s * 66, 8 * c, -20 - 14 * max(0, c), -30 - 34 * max(0, -c), 18 * s); },
    extra(o, G, S, r, w) { loll(o, G, 1); o[JAW] += 4 + 12 * max(0, sin(G.ph * 2 + 0.3)) * w + 9 * chat(G); },
    stand(o, G) { const t = G.t, b = sin(t * 2.1 + G.k), h = G.pat(3.7, 0.28), q = G.pat(5.3, 0.2); set(o, AF, -14 + b * 3 - 30 * h, 6, 14, -46 - 24 * h, 4 + 10 * h * sin(t * 13)); set(o, AB, -12 - b * 4, 6, -10, -30 - 8 * b, 0); add(o, HD, 3 * b, 24 * sin(t * 0.9 + G.k), 20 * q * G.sd); o[TR + 2] += 4 * sin(t * 1.1 + G.k); },
    wind(o, G, p) { set(o, AF, mix(-44, -158, p), mix(4, 26, p), mix(20, 34, p), mix(-66, -92, p), mix(-8, -34, p)); set(o, AB, mix(-22, -58, p), 20 * p, -26, -44, 0); add(o, TR, -16 * p, 24 * p, 8 * p); add(o, HD, 8 * p, -18 * p, 0); o[JAW] += 26 * p; o[UP] -= 0.10 * p; o[LF] -= 8 * p; o[LB] += 9 * p; },
    hit(o, G, h) { const k = eout(h / 0.085), b = ease((h - 0.17) / 0.42); set(o, AF, mix(-158, -28, k), mix(26, -36, k), mix(34, 2, k), mix(-92, -6, k), mix(-34, 48, k)); set(o, AB, mix(-58, 42, k), 0, -34, -30, 0); add(o, TR, mix(-16, 33, k) * (1 - b * 0.5), mix(24, -32, k) * (1 - b), mix(8, -8, k) * (1 - b)); add(o, HD, mix(8, -18, k), mix(-18, 18, k), 14 * k * (1 - b)); o[JAW] += mix(26, 4, k); o[FWD] += 15 * k * (1 - b); o[LF] += 14 * k * (1 - b); o[LB] -= 12 * k * (1 - b); } },
  // a dog: nose down when it has nothing to do, all of it stretched out when it runs, jaws first
  BoneHound: { ...BASE, four: 1, step: [0.92, 1.78], duty: [0.56, 0.26], lift: [0.22, 0.38], bob: [2.5, 10], sway: 2, twist: 2, stoop: [0, 2], ears: 1.1,
    run(o, G, r) { o[JAW] += 6 + 10 * abs(sin(G.ph)); }, extra(o, G, S, r, w) { o[JAW] += 5 * chat(G, 1.6) * (1 - r); o[RAG] += 16 * sin(G.ph + 0.6) * w * r + 10 * (1 - w); o[HD] -= 6 * r * w; },
    stand(o, G) { const t = G.t, h = G.pat(4.1, 0.45), q = G.pat(6.7, 0.2); add(o, HD, 4 + sin(t * 1.9 + G.k) * 3 + 30 * h, sin(t * 0.9 + G.k) * 18 + 10 * h * sin(t * 7), 14 * q * G.sd); o[JAW] += 7 + 4 * sin(t * 6.1); },
    wind(o, G, p) { add(o, HD, 12 * p, 0, 10 * p * G.sd); o[TR] += 9 * p; o[UP] -= 0.16 * p; o[JAW] += 10 * p; o[FWD] -= 9 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.16) / 0.4), sn = h > 0.07 ? 1 - ease((h - 0.07) / 0.04) : 1; add(o, HD, mix(12, -26, k) * (1 - b), 0, mix(10, -14, k) * G.sd * (1 - b)); o[TR] += mix(9, -12, k) * (1 - b); o[JAW] += 30 * sn; o[FWD] += 26 * k * (1 - b); o[UP] += 0.10 * k * (1 - b); } },
  // long and absent-minded: he looks where his arms have got to
  Headpitcher: { ...BASE, step: [1.05, 1.52], duty: [0.60, 0.44], lift: [0.22, 0.46], bob: [3, 7], sway: 8, twist: 11, wide: 1.5, stoop: [9, 22], ears: 0,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -4 + s * 46, 0, 10, -8 - max(0, c) * 30, 16 * s); set(o, AB, -4 - s * 46, 0, -10, -8 - max(0, -c) * 30, -16 * s); },
    extra(o, G, S, r, w) { if (!(G.hh > 0)) loll(o, G, 0.9); o[JAW] += 3 + 5 * chat(G, 0.7); },
    stand(o, G) { const t = G.t, b = sin(t * 1.5 + G.k), h = G.pat(4.7, 0.35); set(o, AF, 2 + b * 4 - 62 * h, 14 * h, 6 + 6 * h, -6 - 74 * h, 0); set(o, AB, 2 - b * 4, 0, -6, -8, 0); add(o, HD, 2 + 10 * h, 10 * sin(t * 0.6 + G.k), 15 * sin(t * 0.5 + G.k)); },
    wind(o, G, p) { set(o, AF, 62 * p, -6 * p, 14, -20 * p, 20 * p); set(o, AB, -60 * p, 16 * p, -10, -24 * p, 0); add(o, TR, 12 * p, 22 * p, 0); o[LF] -= 12 * p; o[LB] += 12 * p; o[UP] -= 0.12 * p; },
    hit(o, G, h) { const k = eout(h / 0.13), b = ease((h - 0.2) / 0.4); set(o, AF, mix(62, -96, k), -8, mix(14, 4, k), mix(-20, -4, k), mix(20, -20, k)); set(o, AB, mix(-60, 34, k), 0, -16, -24, 0); add(o, TR, mix(12, 38, k) * (1 - b * 0.6), mix(22, -16, k) * (1 - b), 0); o[FWD] += 12 * k * (1 - b); o[LF] += 16 * k * (1 - b); o[LB] -= 18 * k * (1 - b); } },
  // behind his lid, heavy, one step after the other; the sword comes over the top of it
  GraveGuard: { ...BASE, step: [0.74, 1.06], duty: [0.64, 0.53], lift: [0.18, 0.28], bob: [3, 6], sway: 7, twist: 5, stoop: [2, 9], wide: 2.5, ears: 0,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -8 + s * 14, 4, 14, -26 + c * 6, 20 + 6 * s); set(o, AB, -2 + 2 * c, 0, 0, 2 * s, 0); },
    extra(o, G, S, r, w) { o[JAW] += 3 + 5 * chat(G, 0.6); o[HD] += 3 * sin(G.ph * 2 + 0.9) * w; },
    stand(o, G) { const t = G.t, b = sin(t * 1.6 + G.k), h = G.pat(4.4, 0.35); set(o, AF, -4 + b * 2 - 46 * h, 2 - 30 * h, 12, -14 - 40 * h, 30 - 30 * h + 14 * h * max(0, sin(t * 11))); set(o, AB, b * 1.5, 0, 0, 0, 0); add(o, HD, 0, 16 * sin(t * 0.7 + G.k), 0); },
    wind(o, G, p) { set(o, AF, mix(-8, -152, p), 12 * p, 22, mix(-26, -64, p), mix(20, -18, p)); set(o, AB, 8 * p, 0, 0, -6 * p, 0); add(o, TR, -11 * p, 16 * p, 0); add(o, HD, 6 * p, -12 * p, 0); o[JAW] += 18 * p; o[FWD] -= 6 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.20) / 0.45); set(o, AF, mix(-152, -42, k), mix(12, -16, k), mix(22, 4, k), mix(-64, -6, k), mix(-18, 62, k)); set(o, AB, mix(8, 16, k) * (1 - b), 0, mix(0, -26, k) * (1 - b), 0, 0); add(o, TR, mix(-11, 27, k) * (1 - b * 0.6), mix(16, -18, k) * (1 - b), 0); add(o, HD, mix(6, -12, k), 0, 0); o[JAW] += 26 * (1 - b); o[FWD] += 15 * k * (1 - b); } },
  // he runs from you with his mouth open and his sack ringing; standing, he counts
  Moneybones: { ...BASE, step: [0.92, 1.62], duty: [0.54, 0.38], lift: [0.32, 0.58], bob: [3, 8], sway: 6, twist: 8, stoop: [6, 24], ears: 0, wide: 1.5,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, 4 * c, 0, 0, 5 * s, 0); set(o, AB, -28 - s * 44, 0, -12, -56 - max(0, -c) * 20, 0); o[HD + 1] += 46 * G.pat(2.3, 0.4) * G.sd; },
    extra(o, G, S, r, w) { loll(o, G, 0.5); o[JAW] += 6 + 14 * w * abs(sin(G.ph)) + 6 * chat(G); },
    stand(o, G) { const t = G.t; set(o, AF, 0, 0, 0, 0, 0); set(o, AB, -66 + 7 * sin(t * 6), 20, -6, -44, 10 * sin(t * 6 + 1)); add(o, HD, 12, sin(t * 1.9 + G.k) * 34, 0); },
    prop: (o, G, up) => [7 * sin(G.ph * 2 + 0.8) * G.st, 4 * sin(G.ph + 0.5) * G.st, up + 1.6 * abs(sin(G.ph)) * G.st, 1, 0, 0], wind: BASE.wind, hit: BASE.hit },
  // ---------------------------------------------------------------- the cult
  // short steps under a long hem, the knife up beside his ear, the other hand already on your collar
  Candlehead: { ...BASE, step: [0.74, 1.16], duty: [0.60, 0.46], lift: [0.14, 0.30], bob: [2, 5.5], sway: 9, twist: 9, stoop: [5, 17], ears: 0, flame: 1,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -30 + s * 9 - 16 * r, 6, 16, -34 + c * 7, -6 + s * 8); set(o, AB, -34 - s * 8 - 14 * r, 14, -6, 6 + c * 8, 10 * sin(G.t * 9)); o[JAW] += 6 + 5 * c; },
    stand(o, G) { const t = G.t, b = sin(t * 1.9 + G.k), h = G.pat(4.3, 0.3); set(o, AF, -6 + b * 3, 4, 8, -8 + b * 3, 8 * h * sin(t * 12)); set(o, AB, -4 - b * 3 - 20 * h, 10, -6, -6 - 10 * h, 0); add(o, HD, 2 * b, 16 * sin(t * 0.8 + G.k), 9 * sin(t * 0.6 + G.k)); o[JAW] += 4 + 4 * b + 10 * h; },
    wind(o, G, p) { set(o, AF, mix(-30, -136, p), mix(6, 20, p), 26, mix(-34, -60, p), mix(-6, -30, p)); set(o, AB, mix(-34, -62, p), 20, -8, 4, 0); add(o, TR, -13 * p, 18 * p, 0); add(o, HD, 6 * p, -14 * p, 0); o[JAW] += 24 * p; o[UP] -= 0.06 * p; },
    hit(o, G, h) { const k = eout(h / 0.09), b = ease((h - 0.17) / 0.42); set(o, AF, mix(-136, -26, k), mix(20, -26, k), mix(26, 2, k), mix(-60, -2, k), mix(-30, 54, k)); set(o, AB, mix(-62, 20, k), 0, -22, -20, 0); add(o, TR, mix(-13, 30, k) * (1 - b * 0.5), mix(18, -24, k) * (1 - b), 0); add(o, HD, mix(6, -14, k), mix(-14, 12, k), 0); o[JAW] += 28 * (1 - b); o[FWD] += 13 * k * (1 - b); } },
  // he walks as if somebody carried his train; the book stays level, the free hand leads a choir that is not there
  Chanter: { ...BASE, step: [0.62, 0.90], duty: [0.64, 0.54], lift: [0.10, 0.18], bob: [0.8, 2], sway: 4, twist: 3, stoop: [3, 9], ears: 0,
    run(o, G, r) { const s = sin(G.ph); set(o, AF, 10 + s * 6, 0, 6, 8, 0); set(o, AB, 1.5 * s, 0, 0, 0, 0); o[HD] += 10; },
    extra(o, G, S, r, w) { o[JAW] += 5 + 6 * abs(sin(G.t * 2.3 + G.k)) * abs(sin(G.t * 5.1)); },
    stand(o, G) { const t = G.t * 1.25 + G.k; set(o, AF, -4 + 15 * sin(t), 9 * sin(t * 0.5), 6, 12 * sin(t + 0.7), 14 * sin(t + 1.3)); set(o, AB, 1.5 * sin(t), 0, 0, 0, 0); add(o, HD, 10 + 3 * sin(t), -12 + 9 * sin(t * 0.23), 3 * sin(t * 0.5)); },
    cast(o, G, t) { const k = ease(t / 0.3), a = G.t * 5.4; set(o, AF, mix(0, -38, k) + 9 * sin(a), 10 * cos(a), 10, mix(0, 14, k), 20 * sin(a + 0.8)); set(o, AB, -14 * k + 2 * sin(a), 0, 0, -6 * k, 0); add(o, TR, -11 * k, 4 * sin(a * 0.5), 3 * sin(a * 0.5)); o[HD] = -20 * k; o[HD + 2] = 5 * sin(a * 0.5); o[JAW] = 20 + 10 * abs(sin(a)); o[UP] += 0.05 * k; },
    wind(o, G, p) { set(o, AF, -34 * p, 10 * p, 14 * p, -14 * p, -20 * p); add(o, TR, -9 * p, 0, 0); o[HD] -= 12 * p; o[JAW] += 20 * p; }, hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.2) / 0.4); set(o, AF, mix(-34, 30, k), 0, 6, mix(-14, 24, k), mix(-20, 40, k)); add(o, TR, mix(-9, 15, k) * (1 - b), 0, 0); o[JAW] += 22 * (1 - b); } },
  // he rolls from one side of his belly to the other; the pot goes its own way
  CenserMonk: { ...BASE, step: [0.78, 1.06], duty: [0.64, 0.54], lift: [0.12, 0.22], bob: [3, 6], sway: 12, twist: 9, stoop: [-2, 5], ears: 0, wide: 2, flame: 1,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, 2 + s * 12, 8, 8, -4 + c * 5, 0); set(o, AB, 20 - s * 22, 0, -10, -6, 0); },
    extra(o, G, S, r, w) { o[JAW] += 3 + 4 * sin(G.t * 1.7); },
    stand(o, G) { const t = G.t, b = sin(t * 1.5 + G.k); set(o, AF, 4 + 9 * sin(t * 2.2), 8, 8, -4, 0); set(o, AB, 24 + b * 3, 18, -4, -34, 0); add(o, HD, 0, 12 * sin(t * 0.6 + G.k), 4 * b); },
    wind(o, G, p) { const a = G.t * 15; set(o, AF, mix(4, -78, p) + 10 * sin(a) * p, 8 + 14 * cos(a) * p, 16, -10, 0); set(o, AB, -30 * p, 20, -24 * p, -20, 0); add(o, TR, -11 * p, 16 * p, 6 * sin(a) * p); o[JAW] += 18 * p; },
    hit(o, G, h) { const k = eout(h / 0.13), b = ease((h - 0.24) / 0.45); set(o, AF, mix(-78, -14, k), mix(8, -22, k), 8, 0, 0); set(o, AB, mix(-30, 26, k), 0, -22, -18, 0); add(o, TR, mix(-11, 21, k) * (1 - b), mix(16, -20, k) * (1 - b), 0); o[FWD] += 12 * k * (1 - b); o[JAW] += 20 * (1 - b); } },
  // one step and then the next, each heard; the coffin nods on his shoulder. It goes up over his hat and comes down in front of him, lid and all
  Pallbearer: { ...BASE, step: [0.98, 1.22], duty: [0.67, 0.58], lift: [0.17, 0.25], bob: [6, 10], sway: 9, twist: 7, stoop: [5, 11], ears: 0.3, wide: 1.5,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, 2 * c, 0, 0, 2 * s, 2 * s); set(o, AB, -2 - s * 26, 0, -6, -10 - max(0, -c) * 16, 0); },
    stand(o, G) { const t = G.t, b = sin(t * 1.1 + G.k), h = G.pat(5.1, 0.3); set(o, AF, b, 0, 0, 0, b); set(o, AB, b * 2 - 118 * h, 26 * h, -6 - 6 * h, -10 - 62 * h, 0); add(o, HD, 2 + 4 * h, 12 * sin(t * 0.5 + G.k), 4 * b); },
    wind(o, G, p) { set(o, AF, -96 * p, 8 * p, 4 * p, 26 * p, 78 * p); set(o, AB, -148 * p, 34 * p, -6, -34 * p, 0); add(o, TR, -21 * p, 0, 0); add(o, HD, 10 * p, 0, 0); o[JAW] += 20 * p; o[UP] += 0.05 * p; o[LF] += 16 * p; o[LB] -= 12 * p; },
    hit(o, G, h) { const k = eout(h / 0.12), b = ease((h - 0.34) / 0.5); set(o, AF, mix(-96, -16, k), mix(8, -6, k), 0, mix(26, 20, k), mix(78, 118, k)); set(o, AB, mix(-148, -52, k), mix(34, 30, k), 0, mix(-34, -12, k), 0); add(o, TR, mix(-21, 44, k) * (1 - b * 0.7), 0, 0); add(o, HD, mix(10, -28, k) * (1 - b * 0.6), 0, 0); o[UP] -= 0.17 * k * (1 - b); o[JAW] += 30 * (1 - b); o[FWD] += 20 * k * (1 - b); o[LF] += 16 * (1 - b); o[LB] -= 16 * (1 - b); } },
  // she hangs in the air like a coat on a hook; hands that open and shut. The wail: her head goes back, her arms out
  Mourner: { ...BASE, bob: [0, 0], sway: 0, twist: 0, stoop: [0, 0], ears: 0,
    run(o, G, r) { const s = sin(G.t * 2.1 + G.k); set(o, AF, -36 + 6 * s, 4, 8, 8 + 5 * s, 10 * s); set(o, AB, -36 - 6 * s, -4, -8, 8 - 5 * s, -10 * s); o[JAW] += 6; },
    stand(o, G) { const t = G.t, s = sin(t * 1.3 + G.k); set(o, AF, -6 + 9 * s, 0, 6, 10 + 8 * s, 14 * sin(t * 1.3 + 1)); set(o, AB, -6 - 9 * s, 0, -6, 10 - 8 * s, -14 * sin(t * 1.3 + 1)); add(o, HD, 8 + 4 * s, 10 * sin(t * 0.7), 8 * sin(t * 0.9 + G.k)); o[JAW] += 3 + 3 * s; },
    extra(o, G, S, r, w) { o[RAG] += -26 * w + 8 * sin(G.t * 1.9 + G.k); o[TR] += 13 * w; },
    wind(o, G, p) { set(o, AF, -104 * p, -24 * p, 46 * p, -10 * p, 30 * p); set(o, AB, -104 * p, 24 * p, -46 * p, -10 * p, 30 * p); add(o, TR, -19 * p, 0, 0); o[HD] -= 15 * p; o[JAW] += 30 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.2) / 0.45); set(o, AF, mix(-104, -74, k), mix(-24, 22, k), mix(46, 2, k), mix(-10, 20, k), 0); set(o, AB, mix(-104, -74, k), mix(24, -22, k), mix(-46, -2, k), mix(-10, 20, k), 0); add(o, TR, mix(-19, 30, k) * (1 - b), 0, 0); o[FWD] += 26 * k * (1 - b); o[JAW] += 34 * (1 - b); } },
});
// ---------------------------------------------------------------- what they are in the middle of, by name (kin_bone.js)
const HEADOFF = 0.34, HEADGO = 0.98;      // (when his head leaves his neck, when it leaves his hand: kin_bone.js has the same)
export const boneStances = {
  // he takes his head off (t 0.34), swings it back, bowls it (0.98), feels about for it where it was, and takes the next one out of the bag (2.1 to 2.7)
  behead(o, G, t) {
    const up = ease(t / 0.26), off = ease((t - HEADOFF) / 0.22), back = ease((t - 0.52) / 0.24), go = eout((t - 0.86) / 0.14), rest = ease((t - 1.22) / 0.3), bag = ease((t - 1.95) / 0.22), on = ease((t - 2.28) / 0.28); G.hh = t < HEADOFF ? 0 : t < HEADGO ? 1 : t < 2.14 ? 2 : t < 2.58 ? 3 : 0; G.hu = G.hh === 1 ? off : on;
    let a = [mix(-20, -142, up), mix(0, -26, up), mix(8, -14, up), mix(-20, -84, up), 0]; const A = (b, k) => { a = a.map((x, i) => mix(x, b[i], k)); }; A([-88, -10, 10, -34, 0], off); A([74, -4, 14, -10, 18], back); A([-104, -10, 2, -4, -22], go); const g = sin(G.t * 9); A([-116 + 16 * g, -20 + 10 * cos(G.t * 7), 4, -78 + 14 * g, 0], rest * (1 - bag)); A([-10, 0, 8, -12, 0], bag); set(o, AF, ...a);
    let b = [-24, 8, -8, -22, 0]; const B = (q, k) => { b = b.map((x, i) => mix(x, q[i], k)); }; B([-64, 16, -10, -24, 0], back * (1 - go)); B([30, 0, -18, -20, 0], go * (1 - rest)); B([-112 - 16 * g, 22, -4, -82 - 12 * g, 0], rest); B([34, -10, -12, -62, 0], bag); B([-138, 30, 10, -92, 0], on); B([-10, 0, -8, -12, 0], ease((t - 2.64) / 0.2)); set(o, AB, ...b);
    o[TR] += 14 * back * (1 - go) + 36 * go * (1 - rest) - 6 * off * (1 - back); o[TR + 1] += 24 * back * (1 - go) - 18 * go * (1 - rest) + 9 * rest * (1 - bag) * sin(G.t * 3); o[UP] -= 0.13 * back * (1 - rest); o[STEP] *= 0.2; o[LF] += mix(0, 18, back) * (1 - rest); o[LB] -= mix(0, 20, back) * (1 - rest); if (G.hh === 1) o[JAW] = 20; if (G.hh === 3) o[JAW] = 6 + 16 * abs(sin(G.t * 22));
  },
  // the pot goes round twice over his head, and the smoke flies out of it
  swing(o, G, t) { const p = ease(t / 0.3), a = t * 11, b = ease((t - 1.05) / 0.4); set(o, AF, mix(4, -128, p) * (1 - b) + 10 * sin(a) * p, 12 * cos(a) * p, 10, -12 * p, 0); set(o, AB, -34 * p * (1 - b), 10, -26 * p, -16, 0); add(o, TR, -7 * p + 4 * sin(a), 8 * cos(a), 5 * sin(a)); o[JAW] += 16 * p; G.whirl = p * (1 - b); G.wha = a; },
  // her head back, arms out, everything she has
  // he reaches into himself, pulls out a rib, and throws it over his shoulder's worth of swing: the free hand does it, the sickle hangs
  rib(o, G, t) {
    const a = ease(t / 0.16), b = ease((t - 0.20) / 0.17), c = eout((t - 0.44) / 0.09), e = ease((t - 0.60) / 0.24);
    set(o, AB, mix(mix(mix(-22, -46, a), -158, b), 34, c), mix(mix(mix(0, 52, a), -14, b), 18, c), mix(mix(mix(-18, 6, a), -34, b), -18, c), mix(mix(mix(-30, -112, a), -78, b), -8, c), mix(mix(0, -30, b), 34, c)); set(o, AF, mix(-30, 14, a), 6, 22, -26, 0);
    add(o, TR, mix(mix(12 * a, -17 * b, b), 30, c) * (1 - e), mix(mix(14 * a, -28 * b, b), 30, c) * (1 - e), -6 * b * (1 - c)); add(o, HD, mix(20 * a * (1 - b), -14, c), -10 * b * (1 - e), 9 * sin(t * 30) * (1 - b) * a); o[JAW] += 10 * a + 24 * b * (1 - e); o[FWD] += mix(-7 * b, 15, c) * (1 - e); o[LF] += mix(-9 * b, 14, c) * (1 - e); o[LB] += mix(9 * b, -13, c) * (1 - e); o[UP] -= 0.05 * a;
  },
  // down on all fours: the hands come down first, then he gallops, back flat, skull up, both arms reaching out together and both legs coming through under him
  four(o, G, t) {
    const a = ease(t / 0.26), r = ease((t - 0.24) / 0.14), g = sin(G.ph * 2), h = cos(G.ph * 2); set(o, AF, mix(-30, -94, a) - 34 * g * r, mix(4, 2, a), 10, mix(-60, -30, a) - 20 * max(0, h) * r, -12 * a); set(o, AB, mix(-22, -84, a) - 40 * sin(G.ph * 2 - 0.5) * r, 0, -10, mix(-30, -14, a) - 26 * max(0, cos(G.ph * 2 - 0.5)) * r, 16 * a);
    o[TR] = mix(o[TR], 74 - 9 * h * r, a); o[TR + 1] *= 1 - 0.8 * a; o[TR + 2] *= 1 - 0.8 * a; o[HD] = mix(o[HD], -62 + 9 * h * r, a); o[UP] -= (0.20 - 0.07 * max(0, -g) * r) * a; o[FWD] -= 10 * a; o[JAW] += 12 * a + 12 * abs(h) * r; o[RAG] += 24 * r;
  },
  // he has seen you: the knife goes up over his head, the other hand out for your collar, and he runs as nobody in a robe should
  zeal(o, G, t) {
    const a = ease(t / 0.24), r = ease((t - 0.36) / 0.16), s = sin(G.ph * 2); set(o, AF, mix(-30, -152, a) + 8 * s * r, mix(6, 22, a), mix(16, 36, a), mix(-34, -14, a) + 10 * s * r, mix(-6, 30, a)); set(o, AB, mix(-34, -96, a * (0.35 + 0.65 * r)) + 6 * s * r, mix(14, 8, a), -4, mix(6, -8, a), 12 * sin(G.t * 13)); add(o, TR, mix(-16 * a, 22, r), 6 * s * r, 0); add(o, HD, mix(10 * a, -24, r), 0, 5 * s * r); o[JAW] += 20 * a + 16 * r; o[UP] -= 0.08 * a * (1 - r); o[FWD] += 6 * r;
  },
  wail(o, G, t) { const k = ease(t / 0.35), a = sin(G.t * 41); set(o, AF, -58 * k, -40 * k, 52 * k, 16 * k, 40 * k + 2 * a); set(o, AB, -58 * k, 40 * k, -52 * k, 16 * k, 40 * k - 2 * a); o[TR] = -14 * k + 0.8 * a; o[HD] = -16 * k; o[HD + 2] = 1.5 * a; o[JAW] = 38 * k + 2 * a; },
  // down on its haunches, and then all of it in the air
  pounce(o, G, t) { const k = ease(t / 0.3); if (t < 0.34) { G.S.wind(o, G, k); o[UP] -= 0.06 * k; return; } const u = t - 0.34; G.S.hit(o, G, min(0.13, u)); o[TR] += mix(-22, 20, ease(u / 0.5)); o[STEP] *= 0.15; o[LF] += 26 * (1 - ease((u - 0.3) / 0.25)); o[LB] -= 30 * (1 - ease((u - 0.3) / 0.25)); o[JAW] += 26; },
  // the coffin goes up, hangs there, and comes down (1.1)
  slam(o, G, t) { if (t < 0.98) { const k = ease(t / 0.62); G.S.wind(o, G, k); add(o, TR, -5 * k * sin(t * 20) * 0.2, 0, 0); return; } G.S.hit(o, G, t - 0.98); },
  // out of the ground: first the hands, then the head, then the rest of him climbs after
  grave(o, G, t) { const k = ease((t - 0.5) / 0.8), s = sin(G.t * 9 + G.k); set(o, AF, mix(-172, -40, k) + 9 * s * (1 - k), 0, 14, mix(-30, -50, k), 0); set(o, AB, mix(-172, -30, k) - 9 * s * (1 - k), 0, -14, mix(-20, -40, k), 0); add(o, TR, mix(-6, 16, sin(Math.PI * k)), 10 * s * (1 - k), 0); o[HD] = mix(-24, 4, k); o[HD + 1] = 20 * s * (1 - k); o[JAW] = 10 + 16 * abs(s); },
};
// ---------------------------------------------------------------- those with something of their own
const _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _v = new THREE.Vector3();
const about = (out, on, p, rx, ry, rz) => { out.makeRotationFromEuler(_eu.set(rx * D2R, ry * D2R, rz * D2R, 'YXZ')); const e = out.elements; e[12] = p[0] - (e[0] * p[0] + e[4] * p[1] + e[8] * p[2]); e[13] = p[1] - (e[1] * p[0] + e[5] * p[1] + e[9] * p[2]); e[14] = p[2] - (e[2] * p[0] + e[6] * p[1] + e[10] * p[2]); if (on) out.premultiply(on); return out; }, _eu = new THREE.Euler();
export const boneGaits = (Gait) => {
  // the flame on his head: it lags behind him and never stands quite still
  class WaxGait extends Gait {
    pose(P) { if (P.role === 'Ears' && this.S.flame) { const o = this.P, t = this.t; return [-(this.ear[0] - 4) * 1.15 - 0.55 * (o[TR] + o[HD]) + 5 * sin(t * 11.3 + this.k) + 3 * sin(t * 17.9), 5 * sin(t * 9.1) + 4 * sin(t * 15.3 + this.k), o[UP] * this.leg, 1, 0, 0]; } return super.pose(P); }
  }
  // his head in his hand, gone, or another one on its way up
  class PitcherGait extends Gait {
    make(S, r) { this.hh = 0; super.make(S, r); }
    bones(frame) {
      if (this.key === frame && !this.B.go && this.M) return this.M; const M = super.bones(frame); if (!this.hh || this.B.go) return M; const F = this.F, h = F.at.Head.p;
      if (this.hh === 2) { const e = M[2].elements, x = e[0] * h[0] + e[4] * h[1] + e[8] * h[2] + e[12], y = e[1] * h[0] + e[5] * h[1] + e[9] * h[2] + e[13], z = e[2] * h[0] + e[6] * h[1] + e[10] * h[2] + e[14]; for (const b of [3, 4]) { M[b].makeScale(0, 0, 0); M[b].setPosition(x, y, z); } return M; }
      // held: its middle where the palm is, and it looks the way the hand goes. between the two it is carried over from his neck (hu 0 to 1), or back onto it
      const arm = this.hh === 1 ? M[9] : M[12], at = F.at[this.hh === 1 ? 'ArmFront' : 'ArmBack'], w = at.j[1], sx = this.hh === 1 ? 1 : -1, u = this.hh === 1 ? this.hu : 1 - this.hu; _n.copy(arm).multiply(_m.makeTranslation(w[0] - sx * 4, w[1] - 17, w[2] + 12)); _q1.setFromRotationMatrix(M[3]); _q2.setFromRotationMatrix(_n); _p1.set(h[0], h[1] + 19, h[2] + 4).applyMatrix4(M[3]); _p2.setFromMatrixPosition(_n); _p1.lerp(_p2, u); _q1.slerp(_q2, u); M[3].compose(_p1, _q1, _one).multiply(_m.makeTranslation(-h[0], -h[1] - 19, -h[2] - 4)); const J = F.J.jaw, a = this.P[JAW] * D2R, c = cos(a), s = sin(a), e = M[4].identity().elements; e[5] = c; e[6] = s; e[9] = -s; e[10] = c; e[13] = J[1] - (c * J[1] - s * J[2]); e[14] = J[2] - (s * J[1] + c * J[2]); M[4].premultiply(M[3]); return M;
    }
  }
  const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1);
  // a pot on a chain: it hangs down whatever his hand does, swings after it, and goes round when he whirls it
  class CenserGait extends WaxGait {
    make(S, r) { this.whirl = 0; super.make(S, r); }
    tick(dt, S) { super.tick(dt, S); const L = this.ch || (this.ch = [0, 0, 0, 0]), y = this.B.yaw3 || 0, s = this.B.baseScale || 1, fz = (S.vel.x * sin(y) + S.vel.z * cos(y)) / s, o = this.P; const want = -fz * 0.055 + 16 * sin(this.ph) * this.st + 13 * sin(this.t * 2.2 - 0.9) * (1 - this.st) - (this.ht < 0.4 ? 60 * (1 - this.ht / 0.4) : 0), w2 = 9 * sin(this.ph * 0.5) * this.st + 5 * sin(this.t * 1.7); dt = min(dt, 0.05); L[1] += ((want - L[0]) * 46 - L[1] * 3.2) * dt; L[0] = clamp(L[0] + L[1] * dt, -80, 80); L[3] += ((w2 - L[2]) * 40 - L[3] * 3) * dt; L[2] = clamp(L[2] + L[3] * dt, -40, 40); void o; }
    bones(frame) {
      if (this.key === frame && !this.B.go && this.M) return this.M; const M = super.bones(frame); if (this.B.go) return M; const p = this.F.at.Prop.p, L = this.ch || [0, 0, 0, 0]; _v.set(p[0], p[1], p[2]).applyMatrix4(M[9]); let rx = L[0], rz = L[2]; if (this.whirl > 0) { const k = this.whirl * 96; rx = mix(rx, k * cos(this.wha), this.whirl); rz = mix(rz, k * sin(this.wha), this.whirl); }
      M[20].makeRotationFromEuler(_eu.set(-rx * D2R, 0, rz * D2R, 'XYZ')); M[20].multiply(_m.makeTranslation(-p[0], -p[1], -p[2])); const e = M[20].elements; e[12] += _v.x; e[13] += _v.y; e[14] += _v.z; return M;
    }
  }
  // no feet: she hangs a hand's breadth over the ground, rises and sinks, and what trails below her comes after
  class GhostGait extends Gait {
    rig() { this.leg = 80; this.legs_ = {}; return this.legs_; }
    feet(o) { const t = this.t; o[UP] += (9 + 6 * sin(t * 1.5 + this.k) + 3 * sin(t * 2.7)) / this.leg; o[TR + 2] += 3 * sin(t * 0.9 + this.k); }
  }
  return { Candlehead: WaxGait, Chanter: WaxGait, CenserMonk: CenserGait, Headpitcher: PitcherGait, Mourner: GhostGait };
};
