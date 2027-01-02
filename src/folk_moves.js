// (NOTES 569) How the folk move (folk.js). Not the one walk the horde has: a creature has a style of its own (STYLE), and its feet are worked out from the ground: a foot that
// stands stays where it stands while the body goes over it, then swings through, and hip and knee follow from that (legs()). Everything else is a pose, a short list of numbers:
// what running does, what standing about does, the wind-up, the blow and what comes after it, each blended into the next. Ears and rags are on springs.
// Degrees throughout. Pitch turns down toward its front (an arm: minus is up), yaw to its left, roll toward its left hand; elbow, knee, jaw and wrist by the way they bend.
import * as THREE from 'three';
import { FOLK, NB } from './folk.js';
import { six } from './six.js';
import { WolfGait } from './wolf.js';
import { HorseGait } from './horse.js';
import { KnightGait } from './knight.js';
import { TinyGait } from './tiny.js';
import { GrannyGait } from './granny.js';
import { CapGait } from './captain.js';
import { SirGait, MawGait } from './siren.js';
import { ClatGait } from './clatter.js';
import { KingGait } from './king.js';
import { seaStyles, seaGaits, seaStances } from './sea_moves.js';
import { boneStyles, boneGaits, boneStances } from './bone_moves.js';
import { ghostStyle, ghostGaits, ghostStances } from './ghost_moves.js';   // (NOTES 609)
import { TalGait, HandGait } from './tallow.js';
import { waxStyle, waxGaits, waxStances } from './wax_moves.js';   // (NOTES 611)
const D2R = Math.PI / 180, R2D = 180 / Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, eout = (t) => { t = 1 - clamp(t, 0, 1); return 1 - t * t * t; }, ein = (t) => { t = clamp(t, 0, 1); return t * t * t; };
// where each number lives in a pose
export const TR = 0, HD = 3, JAW = 6, EAR = 7, AF = 9, AB = 14, RAG = 19, UP = 20, FWD = 21, LF = 22, LB = 24, STEP = 26, SIDE = 27, SPLAY = 28, N = 29;
const TROT = { LegFront: 0, ArmBack: 0.02, LegBack: 0.5, ArmFront: 0.52 }, GALLOP = { LegFront: 0, LegBack: 0.10, ArmBack: 0.44, ArmFront: 0.54 };      // where in the stride each foot of a four-legged one comes down
const poseOf = () => new Float32Array(N), copy = (o, a) => { o.set(a); return o; }, blend = (o, a, w) => { for (let i = 0; i < N; i++) o[i] += (a[i] - o[i]) * w; return o; };
const set = (o, at, ...v) => { for (let i = 0; i < v.length; i++) o[at + i] = v[i]; };
const add = (o, at, ...v) => { for (let i = 0; i < v.length; i++) o[at + i] += v[i]; };
const _m1 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _a = new THREE.Matrix4();
// (NOTES 614) the turns of a body's bones, written out: where one is worked out on another (both without a slant in the last row), 23 to a creature in every picture. They were put together from four whole matrices each, in functions made anew for every body
// turned about a point p: pitch, roll, .., .., .., yaw (a), and moved forward and up
const round = (out, on, p, a, fwd = 0, dy = 0) => {
  const X = a[0] * D2R, Y = a[5] * D2R, Z = a[1] * D2R, ca = Math.cos(X), b = Math.sin(X), c = Math.cos(Y), d = Math.sin(Y), ce = Math.cos(Z), f = Math.sin(Z), x = p[0], y = p[1], z = p[2], q = out.elements;
  const a0 = c * ce + d * f * b, a1 = ca * f, a2 = c * f * b - d * ce, a4 = d * ce * b - c * f, a5 = ca * ce, a6 = d * f + c * ce * b, a8 = ca * d, a9 = -b, a10 = ca * c, tx = x - (a0 * x + a4 * y + a8 * z), ty = y + dy - (a1 * x + a5 * y + a9 * z), tz = z + fwd - (a2 * x + a6 * y + a10 * z);
  if (!on) { q[0] = a0; q[1] = a1; q[2] = a2; q[4] = a4; q[5] = a5; q[6] = a6; q[8] = a8; q[9] = a9; q[10] = a10; q[12] = tx; q[13] = ty; q[14] = tz; q[3] = q[7] = q[11] = 0; q[15] = 1; return out; }
  const e = on.elements, e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10];
  q[0] = e0 * a0 + e4 * a1 + e8 * a2; q[1] = e1 * a0 + e5 * a1 + e9 * a2; q[2] = e2 * a0 + e6 * a1 + e10 * a2; q[4] = e0 * a4 + e4 * a5 + e8 * a6; q[5] = e1 * a4 + e5 * a5 + e9 * a6; q[6] = e2 * a4 + e6 * a5 + e10 * a6; q[8] = e0 * a8 + e4 * a9 + e8 * a10; q[9] = e1 * a8 + e5 * a9 + e9 * a10; q[10] = e2 * a8 + e6 * a9 + e10 * a10;
  const u = e[12], v = e[13], w = e[14]; q[12] = e0 * tx + e4 * ty + e8 * tz + u; q[13] = e1 * tx + e5 * ty + e9 * tz + v; q[14] = e2 * tx + e6 * ty + e10 * tz + w; q[3] = q[7] = q[11] = 0; q[15] = 1; return out; };
// an elbow, a knee, a jaw: about a line across, at y, z
const hinge = (out, on, y, z, a) => { const c = Math.cos(a), s = Math.sin(a), e = on.elements, q = out.elements, ty = y - (c * y - s * z), tz = z - (s * y + c * z), e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10];
  q[0] = e[0]; q[1] = e[1]; q[2] = e[2]; q[4] = e4 * c + e8 * s; q[5] = e5 * c + e9 * s; q[6] = e6 * c + e10 * s; q[8] = e8 * c - e4 * s; q[9] = e9 * c - e5 * s; q[10] = e10 * c - e6 * s; q[12] = e4 * ty + e8 * tz + e[12]; q[13] = e5 * ty + e9 * tz + e[13]; q[14] = e6 * ty + e10 * tz + e[14]; q[3] = q[7] = q[11] = 0; q[15] = 1; return out; };
// an ear, a wing: about a line fore and aft, at x, y
const flapAt = (out, on, x, y, a) => { const c = Math.cos(a), s = Math.sin(a), e = on.elements, q = out.elements, tx = x - (c * x - s * y), ty = y - (s * x + c * y), e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6];
  q[0] = e0 * c + e4 * s; q[1] = e1 * c + e5 * s; q[2] = e2 * c + e6 * s; q[4] = e4 * c - e0 * s; q[5] = e5 * c - e1 * s; q[6] = e6 * c - e2 * s; q[8] = e[8]; q[9] = e[9]; q[10] = e[10]; q[12] = e0 * tx + e4 * ty + e[12]; q[13] = e1 * tx + e5 * ty + e[13]; q[14] = e2 * tx + e6 * ty + e[14]; q[3] = q[7] = q[11] = 0; q[15] = 1; return out; };
const rotAt = (out, x, y, z, p, yw, r) => { _e.set(p * D2R, yw * D2R, r * D2R, 'YXZ'); _q.setFromEuler(_e); out.makeRotationFromQuaternion(_q); const e = out.elements; e[12] = x; e[13] = y; e[14] = z; return out; };

// ------------------------------------------------------------------------------------------------ styles
// step: how long a stride is, in legs, walking and running; duty: how long a foot stands; lift: how high it swings; bob, sway, twist: what the trunk does; stoop: how far it leans, standing and running
const BASE = { step: [0.85, 1.35], duty: [0.62, 0.46], lift: [0.16, 0.42], bob: [2.2, 6.5], sway: 6, twist: 10, stoop: [6, 20], ears: 1, wide: 0,
  run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -24 + s * 34, 0, 8, -52 - 18 * r, 0); set(o, AB, -24 - s * 34, 0, -8, -52 - 18 * r, 0); add(o, AF, 0, 0, 0, max(0, c) * -14, 0); add(o, AB, 0, 0, 0, max(0, -c) * -14, 0); },
  stand(o, G) { const t = G.t, b = sin(t * 2.1 + G.k); set(o, AF, -6 + b * 2.4, 0, 6 + b, -18, 0); set(o, AB, -6 + sin(t * 2.1 + G.k + 0.5) * 2.4, 0, -6 - b, -18, 0); },
  wind(o, G, p) { set(o, AF, mix(-30, -150, p), mix(0, 10, p), 18, mix(-40, -96, p), -12 * p); set(o, AB, -40 * p, 0, -24 * p, -46, 0); add(o, TR, -16 * p, 18 * p, 6 * p); add(o, HD, 6 * p, -14 * p, 0); o[JAW] = 14 * p; o[UP] -= 0.10 * p; },
  hit(o, G, h) { const k = eout(h / 0.09), b = ease((h - 0.16) / 0.42); set(o, AF, mix(-150, -22, k), mix(10, -22, k), mix(18, 4, k), mix(-96, -4, k), mix(-12, 66, k)); set(o, AB, mix(-40, 26, k), 0, -28, -40, 0); add(o, TR, mix(-16, 30, k) * (1 - b * 0.5), mix(18, -24, k) * (1 - b), mix(6, -6, k) * (1 - b)); add(o, HD, mix(6, -14, k), mix(-14, 12, k), 0); o[JAW] = mix(14, 34, k) * (1 - b); o[FWD] += 10 * k * (1 - b); },
};
export const STYLE = {
  // the club over his shoulder as he runs, a bow-legged roll; he takes it back behind his ear and brings it down with his whole back
  Basher: { ...BASE, step: [0.80, 1.22], sway: 9, wide: 2.5, stoop: [5, 17],
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -46 + s * 9 - 14 * r, -10, 12, -104 + c * 5, 10 + s * 5); set(o, AB, -20 - s * 44, 0, -10, -48 - max(0, -c) * 26, 0); },
    stand(o, G) { const t = G.t, b = sin(t * 1.9 + G.k), tap = max(0, sin(t * 3.4 + G.k * 2)) * G.pat(3.1, 0.35); set(o, AF, -30 + b * 2 - tap * 10, -26, 8, -58 - tap * 20, 6 + tap * 14); set(o, AB, -34 + b * 2, 32, -4, -52, 0); add(o, HD, 2, sin(t * 0.7 + G.k) * 16, sin(t * 0.9 + G.k) * 6); } },
  // all legs: quick little steps, arms out in front of him, the fork held like a spear; he stabs with a hop
  Nipper: { ...BASE, step: [0.95, 1.55], duty: [0.55, 0.40], lift: [0.24, 0.56], bob: [2.4, 6], sway: 9, wide: 3, stoop: [10, 30], ears: 1.35,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph * 2); set(o, AF, -62 + s * 8, -18, 10, -62 + c * 8, 20 + s * 6); set(o, AB, -78 - s * 14, 26, -8, -40 - c * 10, 0); o[JAW] += 10 + 7 * c; },
    stand(o, G) { const t = G.t, b = sin(t * 3.1 + G.k), h = G.pat(2.3, 0.3); set(o, AF, -34 + b * 3, -10, 10, -44, 10); set(o, AB, -40 - b * 4 - 30 * h, 20, -8, -60 - 20 * h, 0); add(o, HD, 0, sin(t * 1.3 + G.k) * 22, sin(t * 1.7 + G.k) * 10); o[JAW] += 4 + 16 * h * abs(sin(t * 14)); o[UP] += 0.05 * h * abs(sin(t * 9)); },
    wind(o, G, p) { set(o, AF, mix(-40, 6, p), -10, 20, mix(-60, -112, p), mix(10, 62, p)); set(o, AB, -30, 20, -20, -80, 0); add(o, TR, -10 * p, 22 * p, 0); o[UP] -= 0.20 * p; o[JAW] += 22 * p; o[FWD] -= 5 * p; },
    hit(o, G, h) { const k = eout(h / 0.08), b = ease((h - 0.14) / 0.4); set(o, AF, mix(6, -70, k), mix(-10, -14, k), 6, mix(-112, -6, k), mix(62, 74, k)); set(o, AB, 24 * k, 0, -26, -40, 0); add(o, TR, mix(-10, 26, k) * (1 - b * 0.5), mix(22, -20, k) * (1 - b), 0); o[UP] += 0.30 * sin(Math.PI * min(1, h / 0.24)); o[FWD] += 16 * k * (1 - b); o[JAW] += 34 * (1 - b); } },
  // upright, leaning back a little, the sling hanging or going round over his head; he lets it go with a long step
  Slinger: { ...BASE, step: [0.80, 1.25], sway: 4, twist: 13, stoop: [4, 15],
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -30 + s * 20, 0, 16, -30 + c * 6, -20); set(o, AB, -26 - s * 36, 0, -6, -56 - max(0, -c) * 16, 0); },
    stand(o, G) { const t = G.t, a = t * 7.5; set(o, AF, -40 + 12 * sin(a), 6 + 12 * cos(a), 18, -34, 20 * sin(a + 1)); set(o, AB, -28 + sin(t * 1.7) * 3, 14, -8, -46, 0); add(o, HD, 0, sin(t * 0.8 + G.k) * 12, 0); },
    wind(o, G, p) { const a = G.t * 21; set(o, AF, -150 + 16 * sin(a) * p, 10 + 26 * cos(a) * p, 26, -26, 30 * sin(a + 1) * p); set(o, AB, -64 * p, 8, -6, -18, 0); add(o, TR, -14 * p, 20 * p, 0); add(o, HD, 8 * p, -16 * p, 0); o[LF] -= 8 * p; o[LB] += 9 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.18) / 0.4); set(o, AF, mix(-150, -28, k), mix(10, -34, k), mix(26, 2, k), mix(-26, -10, k), mix(0, 50, k)); set(o, AB, mix(-64, 28, k), 0, -14, -34, 0); add(o, TR, mix(-14, 24, k) * (1 - b), mix(20, -26, k) * (1 - b), 0); add(o, HD, 0, mix(-16, 14, k) * (1 - b), 0); o[LF] += mix(-8, 10, k) * (1 - b); o[LB] += mix(9, -8, k) * (1 - b); o[JAW] += 20 * (1 - b); } },
  // a ton of him: slow, rolling, each foot set down hard, the wheel on his shoulder; both arms go up and the whole of him comes down behind it
  Lump: { ...BASE, step: [0.95, 1.25], duty: [0.66, 0.56], lift: [0.16, 0.26], bob: [5, 9], sway: 10, twist: 12, stoop: [2, 9], ears: 0.6, wide: 1.5,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -34 + s * 12, -12, 8, -76 + c * 4, 6); set(o, AB, -10 - s * 30, 0, -8, -26 - max(0, -c) * 14, 0); },
    stand(o, G) { const t = G.t, b = sin(t * 1.3 + G.k), h = G.pat(5.2, 0.3); set(o, AF, -20 + b * 2, -8, 6, -54, 4); set(o, AB, -10 - 26 * h + b * 2, 34 * h, -6, -22 - 58 * h + 8 * h * sin(t * 12), 0); add(o, HD, 0, sin(t * 0.5 + G.k) * 14, 0); },
    wind(o, G, p) { set(o, AF, mix(-34, -158, p), mix(-10, -12, p), 14, mix(-70, -44, p), -14 * p); set(o, AB, mix(-10, -146, p), mix(0, 16, p), -10, mix(-26, -50, p), 0); add(o, TR, -20 * p, 0, 0); add(o, HD, 10 * p, 0, 0); o[UP] += 0.05 * p; o[JAW] += 22 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.26) / 0.5); set(o, AF, mix(-158, -34, k), -14, mix(14, 0, k), mix(-44, -4, k), mix(-14, 58, k)); set(o, AB, mix(-146, -40, k), 16, 0, mix(-50, -10, k), 0); add(o, TR, mix(-20, 40, k) * (1 - b * 0.7), 0, 0); add(o, HD, mix(10, -26, k) * (1 - b * 0.6), 0, 0); o[UP] -= 0.16 * k * (1 - b); o[JAW] += 30 * (1 - b); } },
  // on foot he runs with the lance under his arm, its point first
  Lancer: { ...BASE, step: [0.82, 1.28], sway: 7, wide: 3, stoop: [5, 18],
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, 4 + s * 7, -8, 6, -62 + c * 4, 58); set(o, AB, -22 - s * 38, 0, -8, -50 - max(0, -c) * 20, 0); },
    stand(o, G) { const t = G.t, b = sin(t * 1.9 + G.k); set(o, AF, -14 + b * 2, 0, 12, -36, -46); set(o, AB, -34 + b * 2, 24, -6, -58, 0); add(o, HD, 0, sin(t * 0.8 + G.k) * 16, 0); },
    wind(o, G, p) { set(o, AF, 34 * p, -10, 10, mix(-62, -78, p), mix(58, 42, p)); add(o, TR, -6 * p, 26 * p, 0); o[FWD] -= 6 * p; o[UP] -= 0.08 * p; o[JAW] += 14 * p; },
    hit(o, G, h) { const k = eout(h / 0.09), b = ease((h - 0.16) / 0.4); set(o, AF, mix(34, -62, k), -12, 4, mix(-78, -6, k), mix(42, 66, k)); set(o, AB, 20 * k, 0, -20, -40, 0); add(o, TR, mix(-6, 18, k) * (1 - b), mix(26, -28, k) * (1 - b), 0); o[FWD] += 14 * k * (1 - b); o[JAW] += 26 * (1 - b); } },
  // bent double, arms trailing behind him, the ends of his headband flying; two cuts, one with each hand, out of one turn of his back
  Slicer: { ...BASE, step: [1.0, 1.62], duty: [0.56, 0.38], lift: [0.20, 0.48], bob: [2, 5], sway: 4, twist: 8, stoop: [14, 38], ears: 1.2,
    run(o, G, r) { const s = sin(G.ph); set(o, AF, 34 + s * 8, 0, 22, -14, -20); set(o, AB, 34 - s * 8, 0, -22, -14, -20); },
    stand(o, G) { const t = G.t, b = sin(t * 2.4 + G.k); set(o, AF, -36 + b * 4, -20, 14, -70, 0); set(o, AB, -20 - b * 4, 14, -18, -62, 0); add(o, HD, 0, sin(t * 1.1 + G.k) * 10, 0); o[LF] += 7; o[LB] -= 8; },
    wind(o, G, p) { set(o, AF, mix(-30, -118, p), 34 * p, 40 * p, -52, -20 * p); set(o, AB, mix(-20, -20, p), 46 * p, -10, mix(-60, -96, p), 0); add(o, TR, -4 * p, 34 * p, 0); o[UP] -= 0.16 * p; add(o, HD, 0, -24 * p, 0); },
    hit(o, G, h) { const k = eout(h / 0.08), k2 = eout((h - 0.09) / 0.10), b = ease((h - 0.26) / 0.34); set(o, AF, mix(-118, -44, k), mix(34, -58, k), mix(40, 6, k), mix(-52, -8, k), mix(-20, 40, k)); set(o, AB, mix(-20, -78, k2), mix(46, -34, k2), mix(-10, -24, k2), mix(-96, -10, k2), mix(0, 30, k2)); add(o, TR, 14 * k * (1 - b), mix(34, -40, k) * (1 - b) + 22 * k2 * (1 - b), 0); add(o, HD, 0, mix(-24, 24, k) * (1 - b), 0); o[FWD] += 14 * k * (1 - b); } },
  // behind his door: his hands never leave the bars, so all of it is his back and his legs. He pulls it in, and throws himself and it at you
  Doorman: { ...BASE, step: [0.72, 1.02], duty: [0.64, 0.52], sway: 8, twist: 5, stoop: [3, 11], wide: 2,
    run(o, G, r) {}, stand(o, G) { const h = G.pat(4.1, 0.35); add(o, HD, -4 - 10 * h, sin(G.t * 0.9 + G.k) * 18, 0); o[UP] += 0.10 * h; },
    prop: (o, G, up) => [G.kick ? -G.kick * 8 : 0, 0, up + abs(sin(G.ph)) * 2 * G.st, 1, 0, 0],
    wind(o, G, p) { add(o, TR, -15 * p, 12 * p * G.sd, 0); o[FWD] -= 9 * p; o[UP] -= 0.12 * p; add(o, HD, 8 * p, 0, 0); o[JAW] += 12 * p; },
    hit(o, G, h) { const k = eout(h / 0.09), b = ease((h - 0.18) / 0.42); add(o, TR, mix(-15, 20, k) * (1 - b), mix(12, -10, k) * G.sd * (1 - b), 0); o[FWD] += mix(-9, 26, k) * (1 - b); o[UP] += mix(-0.12, 0.10, k) * (1 - b); add(o, HD, mix(8, -14, k) * (1 - b), 0, 0); o[JAW] += 28 * (1 - b); } },
  // both sticks on the drum all the time: a march when he walks, a roll when he makes the rest run
  Drummer: { ...BASE, step: [0.72, 1.05], duty: [0.62, 0.50], sway: 9, twist: 5, stoop: [-4, 6], wide: 2,
    beat(o, G, sp, k) { const t = G.t * sp, a = max(0, sin(t)) ** 2, b = max(0, -sin(t)) ** 2; set(o, AF, -34 * k * a - 4, 0, 6, -22 * a * k, -26 * a * k + 8); set(o, AB, -34 * k * b - 4, 0, -6, -22 * b * k, -26 * b * k + 8); o[HD] += 5 * abs(sin(t)); o[JAW] += 6; },
    run(o, G, r) { this.beat(o, G, 9, 1); }, stand(o, G) { this.beat(o, G, G.roll > 0 ? 26 : 7, G.roll > 0 ? 0.8 : 1); },
    extra(o, G, S, r, w) { if (G.roll > 0) { this.beat(o, G, 30, 0.75); o[JAW] = 30; add(o, HD, -14, 0, 8 * sin(G.t * 10)); } },
    wind(o, G, p) { set(o, AF, -120 * p, 0, 20, -60 * p, 0); set(o, AB, -120 * p, 0, -20, -60 * p, 0); add(o, TR, -10 * p, 0, 0); o[JAW] += 20 * p; }, hit(o, G, h) { const k = eout(h / 0.09), b = ease((h - 0.2) / 0.4); set(o, AF, mix(-120, -20, k), -10, 4, mix(-60, -6, k), 30 * k); set(o, AB, mix(-120, -20, k), 10, -4, mix(-60, -6, k), 30 * k); add(o, TR, mix(-10, 22, k) * (1 - b), 0, 0); o[FWD] += 14 * k * (1 - b); o[JAW] += 26 * (1 - b); } },
  // both arms up, the bomb over his head: it wobbles, and he runs after it
  Boomer: { ...BASE, step: [0.88, 1.42], duty: [0.56, 0.42], bob: [2.6, 7], sway: 9, twist: 4, stoop: [2, 9], ears: 1.3, wide: 2.5,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph * 2); set(o, AF, s * 6, 0, 4 + c * 3, c * 5, 0); set(o, AB, s * 6, 0, -4 - c * 3, c * 5, 0); o[JAW] += 14 + 8 * c; }, stand(o, G) { const s = sin(G.t * 2.6 + G.k); set(o, AF, s * 3, 0, 3 * s, 0, 0); set(o, AB, s * 3, 0, 3 * s, 0, 0); o[JAW] += 8 + 6 * sin(G.t * 9); add(o, HD, 0, sin(G.t * 1.2 + G.k) * 14, 0); },
    prop: (o, G, up) => [6 * sin(G.ph) * G.st + 3 * sin(G.t * 2.6 + G.k), 5 * cos(G.ph) * G.st, up + 2.2 * abs(sin(G.ph)) * G.st, 1, 0, 10 * sin(G.t * 1.3)],
    wind(o, G, p) { set(o, AF, 16 * p, 0, 0, 0, 0); set(o, AB, 16 * p, 0, 0, 0, 0); add(o, TR, -14 * p, 0, 0); o[UP] -= 0.16 * p; o[JAW] += 30 * p; }, hit(o, G, h) { const k = eout(h / 0.1), b = ease((h - 0.2) / 0.4); set(o, AF, mix(16, -60, k) * (1 - b), 0, 0, 0, 0); set(o, AB, mix(16, -60, k) * (1 - b), 0, 0, 0, 0); add(o, TR, mix(-14, 26, k) * (1 - b), 0, 0); o[UP] += 0.12 * k * (1 - b); o[JAW] += 34; } },
  // his robe hides his feet; the staff goes ahead of him and comes down every other step. Casting: staff up, the free hand out and open
  Hexer: { ...BASE, step: [0.70, 1.0], sway: 5, twist: 5, stoop: [8, 16], ears: 0.8,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -12 + s * 10, -8, 4, 6 + c * 5, -s * 10); set(o, AB, 6 - s * 12, 0, -8, 16, 0); },
    stand(o, G) { const t = G.t, b = sin(t * 1.5 + G.k); set(o, AF, -4 + b * 2, -4, 2, 2, 2 - b * 2); set(o, AB, 2 + b * 5, 6 * sin(t * 1.1), -6, 6, 0); add(o, HD, 0, sin(t * 0.7 + G.k) * 14, 6 * sin(t * 0.9)); },
    wind(o, G, p) { set(o, AF, -40 * p, -6, 14 * p, -24 * p, 24 * p); set(o, AB, -30 * p, 24 * p, -30 * p, -20 * p, 0); add(o, TR, -14 * p, 0, 0); add(o, HD, -16 * p, 0, 8 * p * sin(G.t * 18)); o[JAW] += 24 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.2) / 0.4); set(o, AF, mix(-40, -58, k), -10, 4, mix(-24, 10, k), mix(24, 58, k)); set(o, AB, mix(-30, -50, k), mix(24, -10, k), -14, 0, 0); add(o, TR, mix(-14, 16, k) * (1 - b), 0, 0); o[JAW] += 24 * (1 - b); } },
  // short legs, long arms, the spade in both worlds: over the shoulder when he walks, first when he comes up
  Digger: { ...BASE, step: [0.78, 1.18], sway: 9, wide: 3, stoop: [8, 20],
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -36 + s * 8, -14, 14, -88 + c * 5, -30); set(o, AB, -14 - s * 40, 0, -10, -44 - max(0, -c) * 22, 0); },
    stand(o, G) { const t = G.t, b = sin(t * 1.7 + G.k); set(o, AF, -14 + b * 2, -6, 8, -40, -40); set(o, AB, -16 + b * 2, 10, -8, -36, 0); add(o, HD, 0, sin(t * 0.8 + G.k) * 16, 0); },
    wind(o, G, p) { set(o, AF, mix(-36, -146, p), 0, 20, mix(-88, -70, p), mix(-30, 0, p)); set(o, AB, -90 * p, 22 * p, -10, -50, 0); add(o, TR, -18 * p, 14 * p, 0); o[JAW] += 16 * p; }, hit(o, G, h) { return BASE.hit(o, G, h); } },
  // on tiptoe, looking back over his shoulder, the sack bouncing behind him
  Swiper: { ...BASE, step: [0.95, 1.55], duty: [0.54, 0.40], lift: [0.30, 0.52], bob: [3, 7], sway: 5, stoop: [10, 24], ears: 1.2,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -30 + s * 40, 0, 10, -60 - max(0, c) * 20, 0); set(o, AB, 2 * c, 0, 0, 4 * s, 0); o[HD + 1] += 34 * G.pat(2.7, 0.35); },
    stand(o, G) { const t = G.t; set(o, AF, -56 + 6 * sin(t * 5), -24, 6, -60, 0); set(o, AB, 0, 0, 0, 0, 0); add(o, HD, 0, sin(t * 2.1 + G.k) * 40, 0); }, wind: BASE.wind, hit: BASE.hit },
  // three of them: each sways a little later than the one under him (the coat bends from the hips up), and the arms do what the middle one thinks a gentleman does
  TallFella: { ...BASE, step: [1.15, 1.65], duty: [0.66, 0.56], lift: [0.16, 0.30], bob: [2, 4], sway: 9, twist: 4, stoop: [-2, 4], ears: 1, wide: 2,
    run(o, G, r) { const s = sin(G.ph), c = cos(G.ph); set(o, AF, -8 + s * 14, 0, 12, -10, s * -14); set(o, AB, 2 - s * 26, 0, -14, -22, 0); },
    stand(o, G) { const t = G.t, h = G.pat(4.3, 0.4); set(o, AF, -4, 0, 6, -4, 4); set(o, AB, 4 - 96 * h, -20 * h, -10 - 22 * h, -14 - 80 * h, 0); add(o, HD, 0, sin(t * 0.8 + G.k) * 18, 0); },
    extra(o, G, S, r, w) { o[RAG] += 13 * sin(G.ph - 0.9) * w + 5 * sin(G.t * 1.3 + G.k) + 7 * sin(G.t * 2.9); o[HD] += 6 * sin(G.ph - 1.7) * w; o[TR + 2] += 5 * sin(G.t * 1.9 + G.k); },
    wind(o, G, p) { set(o, AF, -120 * p, 0, 20, -30, 0); set(o, AB, -120 * p, 0, -20, -30, 0); add(o, TR, -9 * p, 0, 0); o[JAW] += 20 * p; o[RAG] -= 16 * p; }, hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.2) / 0.5); set(o, AF, mix(-120, -30, k), -12, 0, 0, 30 * k); set(o, AB, mix(-120, -30, k), 12, 0, 0, 0); add(o, TR, mix(-9, 12, k) * (1 - b), 0, 0); o[RAG] += mix(-16, 26, k) * (1 - b); o[JAW] += 24 * (1 - b); } },
  // in the air on his belly. The wings beat down hard and come up folded; between beats he hangs
  Flapper: { ...BASE, fly: 1, ears: 0.7,
    air(o, G, S, v) { const t = G.t, w = t * (5.2 + 4.6 * G.flp), b = sin(w), dn = cos(w), k = 0.35 + 0.65 * G.flp; set(o, AF, -4 - 10 * dn * k, 0, 6 + b * 30 * k, 26 * max(0, -dn) * -k + 10 * b * k, 0); set(o, AB, -4 - 10 * dn * k, 0, -(6 + b * 30 * k), 26 * max(0, -dn) * -k + 10 * b * k, 0); o[UP] = -b * 0.06 * k; o[TR] = -10 + 26 * G.fw - G.rise * 30; o[TR + 2] = G.bank; o[HD] = -o[TR] * 0.8; o[HD + 1] = 10 * sin(t * 0.9 + G.k); o[JAW] = 6 + 6 * sin(t * 3); o[LF] = 6 * sin(t * 2.2); o[LB] = 6 * sin(t * 2.2 + 0.8); } },
  // four legs: a trot, then a gallop, hind feet together, fore feet together, the whole wedge of him rocking; he hooks upward with his tusks
  Boar: { ...BASE, four: 1, step: [0.80, 1.30], duty: [0.58, 0.30], lift: [0.20, 0.34], bob: [2, 8], sway: 2, twist: 2, stoop: [0, 2], ears: 0,
    run(o, G, r) {}, stand(o, G) { const t = G.t, h = G.pat(3.7, 0.4); add(o, HD, 10 + sin(t * 1.4 + G.k) * 4 + 16 * h, sin(t * 0.7 + G.k) * 14, 0); o[JAW] += 6 * h * abs(sin(t * 11)); },
    wind(o, G, p) { add(o, HD, 30 * p, 14 * p * G.sd, 8 * p * G.sd); o[TR] += 7 * p; o[UP] -= 0.10 * p; o[JAW] += 10 * p; },
    hit(o, G, h) { const k = eout(h / 0.10), b = ease((h - 0.18) / 0.4); add(o, HD, mix(30, -44, k) * (1 - b), mix(14, -26, k) * G.sd * (1 - b), mix(8, -20, k) * G.sd * (1 - b)); o[TR] += mix(7, -9, k) * (1 - b); o[JAW] += 28 * (1 - b); o[FWD] += 14 * k * (1 - b); } },
};

Object.assign(STYLE, seaStyles(BASE), boneStyles(BASE), ghostStyle, waxStyle(BASE));   // (NOTES 584) the seafolk, (605) the dead and the Candleheads

// what one of them is in the middle of, told by name (kin.js: S.stance = { n, t }) and laid over all the rest. seat: he sits, his legs do not walk; spin: how far his whole body has
// turned over (degrees); order: what goes over the wire is the place in ST
export const ST = ['', 'ride', 'couch', 'lift', 'hurl', 'held', 'flee', 'cast', 'roll', 'cheer', 'toss', 'push', 'sit', 'light', 'wave', 'cower', 'doze', 'puff', 'gulp', 'saw', 'charge', 'aim', 'throw', 'whizz', 'sting', 'shot', 'bite', 'sawb', 'row', 'jeer', 'leap', 'rush', 'bowl', 'slide', 'swim', 'dart', 'coil', 'seat', 'peek', 'behead', 'swing', 'wail', 'grave', 'pounce', 'slam', 'rib', 'zeal', 'four', 'rise', 'glide', 'perch', 'sing'];
export const STANCES = {
  // on a boar: the lance held high as he goes, his free hand on the horn of the saddle
  ride(o, G, t) { G.seat = 1; const b = sin(G.t * 9 + G.k); set(o, AF, -26 + 4 * b, 0, 16, -44, -34); set(o, AB, -34, 22, -6, -34 + 4 * b, 0); o[TR] = 6 + 3 * b; o[TR + 1] = 0; o[TR + 2] = 3 * sin(G.t * 4.5); o[HD] = -4 - 3 * b; o[UP] = 0; o[JAW] = 6 + 5 * abs(b); },
  // and down it comes: under his arm, its point ahead of the boar's tusks
  couch(o, G, t) { G.seat = 1; const b = sin(G.t * 12 + G.k), k = ease(t / 0.35); set(o, AF, mix(-26, 6, k), mix(0, -10, k), 12, mix(-44, -66, k), mix(-34, 62, k) + 2 * b); set(o, AB, -40, 24, -6, -40, 0); o[TR] = mix(6, 26, k) + 2 * b; o[TR + 1] = 8 * k; o[TR + 2] = 0; o[HD] = -mix(4, 20, k); o[HD + 1] = -8 * k; o[UP] = 0; o[JAW] = 26 * k; },
  // the ogre with a goblin over his head, and what he does with him
  lift(o, G, t) { const k = ease(t / 0.42), d = sin(Math.PI * min(1, t / 0.42)); set(o, AB, mix(-20, -168, k) + 40 * d, mix(0, 12, k), mix(-8, -4, k), mix(-20, -14, k) - 30 * d, 0); add(o, TR, 34 * d - 12 * k, 0, 4 * k); add(o, HD, -20 * d - 8 * k, 14 * k, 0); o[UP] -= 0.20 * d; o[JAW] += 14 * k; },
  hurl(o, G, t) { const k = eout(t / 0.14), b = ease((t - 0.28) / 0.4); set(o, AB, mix(-176, -40, k), mix(12, 18, k), -4, mix(-14, -4, k), 0); add(o, TR, mix(-18, 34, k) * (1 - b), mix(-18, 24, k) * (1 - b), 0); add(o, HD, mix(4, -20, k) * (1 - b), 0, 0); o[JAW] += 32 * (1 - b); o[FWD] += 14 * k * (1 - b); },
  held(o, G, t) { const f = G.t * 15; G.seat = 0; o[STEP] = 0; set(o, LF, 12 + 10 * sin(f), 14 + 8 * cos(f)); set(o, LB, 12 - 10 * sin(f), 14 - 8 * cos(f)); set(o, AF, -120 + 36 * sin(f * 0.8), 0, 40, -36, 0); set(o, AB, -120 - 36 * sin(f * 0.8), 0, -40, -36, 0); o[TR] = -6; o[HD] = -14; o[HD + 1] = 24 * sin(f * 0.4); o[JAW] = 30; },
  // scared out of his wits: arms over his head, looking back
  flee(o, G, t) { const s = sin(G.t * 17 + G.k), c = sin(G.t * 13 + G.k); set(o, AF, -156 + 14 * s, 0, 24 + 10 * c, -34 + 16 * c, 0); set(o, AB, -156 - 14 * c, 0, -24 + 10 * s, -34 + 16 * s, 0); add(o, TR, -8, 0, 0); o[HD] = 4; o[HD + 1] = 46 * G.pat(1.3, 0.45) * G.sd; o[JAW] = 32; },
  // the staff goes round over his head, the open hand calls something up
  cast(o, G, t) { if (G.S.cast) { G.S.cast(o, G, t); return; } const k = ease(t / 0.3), a = G.t * 7; set(o, AF, mix(-10, -96, k) + 10 * sin(a), 8 * cos(a), 18, -34, 30 + 10 * cos(a)); set(o, AB, mix(0, -84, k) + 8 * sin(a * 1.7), 24, -24, -26 + 12 * cos(a * 1.7), 0); add(o, TR, -12 * k, 8 * sin(a), 0); o[HD] = -14 * k; o[HD + 2] = 8 * sin(a); o[JAW] = 14 + 16 * abs(sin(a * 1.3)); o[UP] += 0.03 * k; },
  // head over heels: he tucks himself in and comes up running
  roll(o, G, t) { const u = min(1, t / 0.52); G.spin = 360 * ease(u) * (u < 1 ? 1 : 0); const k = sin(Math.PI * min(1, u * 1.05)); set(o, AF, mix(-30, -70, k), 0, 10, mix(-50, -110, k), 0); set(o, AB, mix(-30, -70, k), 0, -10, mix(-50, -110, k), 0); o[TR] = mix(o[TR], 58, k); o[HD] = mix(o[HD], 34, k); o[UP] -= 0.34 * k; o[STEP] *= 1 - k; set(o, LF, 10 * k, 26 * k); set(o, LB, 10 * k, 26 * k); },
  cheer(o, G, t) { const a = G.t * 8.5 + G.k * 7, h = max(0, sin(a)), b = max(0, cos(a * 0.5)); set(o, AF, -150 + 24 * sin(a * 2), 0, 22, -30 - 26 * h, 0); set(o, AB, -150 - 24 * sin(a * 2 + 1), 0, -22, -30 - 26 * b, 0); o[UP] += 0.16 * h; set(o, LF, 0, 0); set(o, LB, 0, 0); G.hop = h; add(o, HD, -10, 12 * sin(a * 0.5), 6 * sin(a)); o[JAW] = 14 + 18 * h; },
  // thrown through the air: he goes over and over
  toss(o, G, t) { STANCES.held(o, G, t); G.spin = t * 620; },
  push(o, G, t) { const s = sin(G.t * 6 + G.k); set(o, AF, -82, -4, 6, -14 + 6 * s, 0); set(o, AB, -82, 4, -6, -14 - 6 * s, 0); add(o, TR, 26 + 3 * s, 0, 0); o[HD] = -22; o[JAW] += 10; },
  sit(o, G, t) { G.seat = 2; const b = sin(G.t * 1.7 + G.k); set(o, AF, -30 + b * 2, -14, 6, -60, 0); set(o, AB, -26 - b * 2, 14, -6, -56, 0); o[TR] = 14 + b * 2; o[HD] = -10; o[HD + 1] = 18 * sin(G.t * 0.7 + G.k); },
  // asleep where he sits: everything hangs, and the whole of him goes up and down with it
  doze(o, G, t) { G.seat = 2; const b = sin(G.t * 1.16); set(o, AF, -14 + b * 3, -12, 4, -22, 0); set(o, AB, -10 + b * 3, 12, -4, -26, 0); o[TR] = 20 + b * 5; o[TR + 1] = 0; o[TR + 2] = 5; o[HD] = 26 + b * 4; o[HD + 1] = 10; o[HD + 2] = 9; o[JAW] = 10 + 10 * max(0, b); o[UP] = 0.012 * b; },
  // he holds it out, watches the fuse, and does not run
  light(o, G, t) { const k = ease(t / 0.2), a = sin(G.t * 34); add(o, TR, -10 * k + 2 * a, 0, 3 * a); o[UP] += -0.10 * k + 0.02 * a; o[JAW] = 34; o[HD] = -34 * k; o[HD + 2] = 5 * a; },
  wave(o, G, t) { const a = G.t * 10; set(o, AB, -158, 0, -16 + 26 * sin(a), -20, 0); o[HD + 1] = 10 * sin(a * 0.3); o[JAW] = 14; },
  cower(o, G, t) { const k = ease(t / 0.2), a = sin(G.t * 26); set(o, AF, -112 * k, -30, 16, -120 * k, 0); set(o, AB, -112 * k, 30, -16, -120 * k, 0); add(o, TR, 30 * k + a, 0, a); o[HD] = 26 * k; o[UP] -= 0.26 * k; o[JAW] = 10 + 6 * a; },
};

Object.assign(STANCES, seaStances, boneStances, ghostStances, waxStances);

// ------------------------------------------------------------------------------------------------ one creature
export class Gait {
  constructor(B) {
    this.B = B; this.S = STYLE[B.creature] || STYLE.Basher; this.k = Math.random() * 30; this.t = Math.random() * 20; this.ph = Math.random() * TAU; this.P = poseOf(); this.Q = poseOf(); this.W = poseOf(); this.wt = -1; this.ht = 9; this.r = 0; this.st = 0; this.ear = [0, 0, 0, 0]; this.rag = [0, 0]; this.yell = 0; this.sp = 0; this.hurt = 0; this.legs_ = null; this.tb = new THREE.Matrix4(); this.hb = new THREE.Matrix4(); this.kids = (FOLK.get(B.creature) || {}).kids || {}; this.sd = Math.random() < 0.5 ? 1 : -1; this.pats = {}; this.key = -1; this.keyG = -1.5; this.hold = false; this.M = null; this.leg = 60;      /* (until rig() has measured them) */
  }
  pat(every, len) { return ease(min(((this.t + this.k) % every) / 0.25, (len * every - ((this.t + this.k) % every)) / 0.25)); }      // something done now and then: 1 while it lasts
  // the legs as they were carved: hip, knee, ankle seen from the side, how long, how they stood
  rig() {
    const B = this.B, L = {}; for (let i = 0; i < B.parts.length; i++) { const P = B.parts[i], K = B.kind[i]; if (!K || !(P.role.startsWith('Leg') || (this.S.four && P.role.startsWith('Arm'))) || !K.joint) continue; const J = K.joint, H = [P.rest[1], P.rz], Kn = [P.rest[1] + P.off[1] + J[0], P.rz + J[1]], A = [Kn[0] + cos(J[2]) * J[3], Kn[1] + sin(J[2]) * J[3]], l1 = Math.hypot(Kn[0] - H[0], Kn[1] - H[1]), l2 = J[3], bd = B.parts.find((q) => q.role === 'Body'); L[P.role] = { H, A, l1, l2, a0: Math.atan2(Kn[1] - H[1], H[0] - Kn[0]), b0: Math.atan2(A[1] - Kn[1], Kn[0] - A[0]), p: 0, k: 0, f: 0, oy: 0, oz: 0, dy: P.rest[1] - bd.rest[1], dz: P.rz - (bd.rz || 0) }; }
    this.leg = max(20, ...Object.values(L).map((q) => q.l1 + q.l2)); this.legs_ = L; return L;
  }
  tick(dt, S) {
    const B = this.B, s = B.baseScale || 1, Y = this.S, v = Math.hypot(S.vel.x, S.vel.z) / s, st = min(1.2, B.stride || 0); this.t += dt; if (!this.legs_) this.rig();
    this.sp += (v - this.sp) * min(1, dt * 9); this.st = st; const r = this.r += (ease((this.sp / this.leg - 2.6) / 3.4) - this.r) * min(1, dt * 7);      // 0 walks, 1 runs
    const duty = mix(Y.duty[0], Y.duty[1], r), len = mix(Y.step[0], Y.step[1], r) * this.leg; this.duty = duty; this.len = min(len, max(0.12, this.sp * duty / 0.9) + this.sp * 0.02); const f = this.sp * duty / max(this.len, 1); this.ph = (this.ph + TAU * min(f, 5) * dt) % (TAU * 64); B.walk = this.ph;
    // the blow: from the moment it takes back to the moment it lands, and what comes after
    if (S.windup > 0.5) { if (this.wt < 0) { this.wt = 0; this.sd = Math.random() < 0.5 ? 1 : -1; this.at = (this.at || 0) + 1; } this.wt += dt; } if (S.lunge > 0.5 && !this.lu) { this.ht = 0; this.wt = -1; } this.lu = S.lunge > 0.5; if (S.windup < 0.5 && this.wt >= 0 && this.wt > 0.1) this.wt = this.lu ? -1 : max(-1, this.wt - dt * 6); this.ht += dt; this.hurt = B.hurtT || 0;
    // ears and rags: they trail behind what they hang on
    { const E = this.ear, o = this.P, up = (o[UP] || 0) * this.leg, vy = dt > 0 ? (up - (this.up0 ?? up)) / max(dt, 0.004) : 0; this.up0 = up; const air = S.grounded === false && !S.flying ? clamp(-(S.vel.y || 0) / 14, -50, 60) : 0, gp = 8 + r * 26 + this.hurt * 26, gf = clamp(-vy * 0.42, -26, 26) + 5 * sin(this.t * 1.3 + this.k) * (1 - st) - r * 8 - air * 0.8; E[2] += ((gp - E[0]) * 130 - E[2] * 11) * dt; E[0] += E[2] * dt; E[3] += ((gf - E[1]) * 210 - E[3] * 9) * dt; E[1] = clamp(E[1] + E[3] * dt, -62, 62);
      const R = this.rag, g = -r * 26 + 10 * sin(this.ph * 2) * st + clamp(vy * 0.3, -14, 14) + air * 0.6; R[1] += ((g - R[0]) * 90 - R[1] * 9) * dt; R[0] = clamp(R[0] + R[1] * dt, -58, 58); }
    this.make(S, r);
  }
  // the pose of this moment
  make(S, r) {
    if (this.S.fly) { const o = this.P, v = S.vel, sp = Math.hypot(v.x, v.z), B = this.B, vz = v.x * sin(B.yaw3) + v.z * cos(B.yaw3), vx = v.x * cos(B.yaw3) - v.z * sin(B.yaw3), dt = 0.016; o.fill(0); this.fw = (this.fw || 0) + (clamp(vz / 620, -0.5, 1) - (this.fw || 0)) * 0.08; this.bank = (this.bank || 0) + (clamp(-vx / 14, -34, 34) - (this.bank || 0)) * 0.08; this.rise = (this.rise || 0) + (clamp((v.y || 0) / 500, -1, 1) - (this.rise || 0)) * 0.10; this.flp = (this.flp ?? 0.6) + (clamp(0.45 + this.rise * 1.1 + (sp < 200 ? 0.3 : 0), 0.05, 1) - (this.flp ?? 0.6)) * 0.08; this.S.air(o, this, S, sp); if (this.hurt > 0.01) { o[TR] -= 20 * this.hurt; o[JAW] += 24 * this.hurt; } o[EAR] = 20 + 22 * this.fw + this.ear[0] * 0.3; o[EAR + 1] = this.ear[1] * this.S.ears + 6 * sin(this.t * 9) * this.fw; o[RAG] = -34 * this.fw + 12 * sin(this.t * 7); this.key = -1; return; }
    const Y = this.S, o = this.P, q = this.Q, st = this.st, w = ease(st / 0.35), s = sin(this.ph), c = cos(this.ph), t = this.t; o.fill(0); q.fill(0); this.air = this.B.airK || 0;
    Y.stand(o, this); o[STEP] = w; if (w > 0.001) { Y.run(q, this, r); for (let i = AF; i < AB + 5; i++) o[i] = mix(o[i], q[i], w); for (let i = HD; i < JAW; i++) o[i] = mix(o[i], q[i], w); }
    const bob = mix(Y.bob[0], Y.bob[1], r) / this.leg; o[UP] += w * bob * (r > 0.5 ? abs(cos(this.ph + 0.5)) * 1.3 - 0.75 : -abs(c) * 0.9) + (1 - w) * (sin(t * 1.9 + this.k) * 0.008 - 0.02);
    o[TR] += mix(Y.stoop[0], Y.stoop[1], r * w) + w * sin(this.ph * 2 + 0.4) * 2.5 + (1 - w) * sin(t * 1.9 + this.k) * 1.6; o[TR + 1] += -s * Y.twist * w; o[TR + 2] += s * Y.sway * w * (1 - 0.4 * r) + (1 - w) * sin(t * 0.8 + this.k) * 2.5; o[SIDE] += s * Y.sway * 0.28 * w;
    if (Y.four) { const a = sin(this.ph + 0.9); o[TR] += w * a * mix(1.5, 9, r); o[UP] += w * r * 0.05 * (1 + cos(this.ph - 0.6)); o[HD] += w * (-a * mix(1, 9, r) + 8 * r); }
    o[HD] += (Y.four ? 0 : -o[TR] * 0.72 - 4) + w * cos(this.ph * 2) * 3; o[HD + 1] += -o[TR + 1] * 0.8; o[HD + 2] += -o[TR + 2] * 0.7;
    if (Y.extra) Y.extra(o, this, S, r, w);
    if (this.wt >= 0) { const p = ease(this.wt / 0.24); copy(q, o); Y.wind(q, this, p); blend(o, q, ease(this.wt / 0.10)); } else if (this.ht < 0.62) { copy(q, o); Y.hit(q, this, this.ht); blend(o, q, 1 - ease((this.ht - 0.24) / 0.38)); }
    if (this.air > 0.02) { copy(q, o); const f = t * 13; q[STEP] = 0; set(q, LF, 10 + 8 * sin(f), 12 + 7 * cos(f)); set(q, LB, 10 - 8 * sin(f), 12 - 7 * cos(f)); set(q, AF, -110 + 30 * sin(f * 0.9), 0, 46, -30, 0); set(q, AB, -110 - 30 * sin(f * 0.9), 0, -46, -30, 0); q[TR] = 4; q[HD] = -8; q[JAW] = 24; blend(o, q, this.air); }
    if (this.hurt > 0.01) { const h = this.hurt * (this.B.hurtSide || 1); o[TR] -= 15 * this.hurt; o[TR + 1] += 12 * h; o[HD] -= 10 * this.hurt; o[HD + 2] += 12 * h; o[JAW] += 22 * this.hurt; o[AF] -= 16 * this.hurt; o[AB] -= 16 * this.hurt; }
    this.seat = 0; this.spin = 0; this.hop = 0; this.spinH = 0; this.drop = 0; this.toe = 0; this.lr = 0; this.tl = null; { const X = S.stance, f = X && STANCES[X.n]; if (f) { copy(q, o); f(q, this, X.t, r); blend(o, q, ease(X.t / 0.14)); this.stn = X.n; } else this.stn = ''; }
    if (this.swK > 0 && this.stn !== 'swim' && this.stn !== 'dart' && this.stn !== 'coil') { this.swK = max(0, this.swK - 0.06); if (!this.spin) { this.spin = 78 * ease(this.swK); this.spinH = 72; } }      // (NOTES 596) up on his feet again after a swim
    if (this.yell > 0) { this.yell -= 0.016; o[JAW] = max(o[JAW], 30 * min(1, this.yell * 5)); }
    if (o[JAW] > 8 && !Y.four) o[HD] -= (o[JAW] - 8) * 0.55;   // (NOTES 588) who opens his mouth wide lifts his head: the jaw does not go down into his collar
    o[EAR] += this.ear[0]; o[EAR + 1] += this.ear[1] * Y.ears; o[RAG] += this.rag[0]; this.feet(o); this.key = -1;
  }
  // hip and knee from where the foot is
  feet(o) {
    const L = this.legs_, d = this.duty, sp = this.len, Y = this.S, lift = mix(Y.lift[0], Y.lift[1], this.r) * this.leg, st = o[STEP];
    if (this.seat) { const b = 5 * sin(this.t * 9 + this.k); o[SPLAY] = this.seat > 1 ? 14 : 36; for (const [n, q] of Object.entries(L)) { q.p = this.seat > 3 ? 8 : this.seat > 1 ? -84 : -58 + b; q.k = this.seat > 3 ? 112 : this.seat > 2 ? 82 : this.seat > 1 ? 62 : 74 - b; q.f = this.seat > 3 ? 34 : -6; q.oy = q.oz = 0; } return; }
    for (const [n, q] of Object.entries(L)) { const sd = n.endsWith('Front') ? 1 : -1, at = sd > 0 ? LF : LB; if (Y.four) { const p = o[TR] * D2R, C = cos(p), S = sin(p); q.oy = q.dy * C - q.dz * S - q.dy; q.oz = q.dy * S + q.dz * C - q.dz; } let u = (this.ph / TAU + (Y.four ? mix(TROT[n], GALLOP[n], this.r) : sd > 0 ? 0 : 0.5)) % 1; if (u < 0) u += 1; let z, y, f;
      if (u < d) { const v = u / d; z = mix(0.5, -0.5, v) * sp; y = 0; f = v < 0.12 ? -16 * (1 - v / 0.12) * this.r : v > 0.72 ? 38 * ((v - 0.72) / 0.28) ** 1.4 : 0; if (v > 0.72) y = 0.10 * this.leg * ((v - 0.72) / 0.28) ** 2 * (0.4 + 0.6 * this.r); }      // it stands; the heel comes up at the end
      else { const v = (u - d) / (1 - d), e = ease(v); z = mix(-0.5, 0.5, e) * sp; y = sin(Math.PI * min(1, v * 0.92 + 0.06)) * lift + 0.10 * this.leg * (1 - v) ** 2 * (0.4 + 0.6 * this.r); f = mix(38, -18 * (0.3 + 0.7 * this.r), ease(v * 1.15)); }
      z = z * st + o[at]; y = y * st + o[at + 1]; f *= st; const hy = q.H[0] + q.oy + o[UP] * this.leg, ty = q.A[0] + y - hy, tz = q.A[1] + z - q.H[1] - q.oz; let D = Math.hypot(ty, tz); const lim = (q.l1 + q.l2) * 0.995, D1 = clamp(D, abs(q.l1 - q.l2) * 1.05, lim), g = Math.atan2(tz, -ty), a = g + Math.acos(clamp((q.l1 * q.l1 + D1 * D1 - q.l2 * q.l2) / (2 * q.l1 * D1), -1, 1)), b = g - Math.acos(clamp((q.l2 * q.l2 + D1 * D1 - q.l1 * q.l1) / (2 * q.l2 * D1), -1, 1));
      q.p = (q.a0 - a) * R2D; q.k = (q.b0 - b) * R2D - q.p; q.f = f + (this.toe || 0) - q.p - q.k; }
  }
  // ---- what body3d.js asks
  pose(P) {
    const o = this.P, up = o[UP] * this.leg;
    switch (P.role) {
      case 'LegFront': case 'LegBack': if (this.S.fly) return six(o[P.role === 'LegFront' ? LF : LB], 0, up, 1, 0, 0);   /* falls through */ case (this.S.four ? 'ArmFront' : '-'): case (this.S.four ? 'ArmBack' : '-'): { const q = this.legs_ && this.legs_[P.role]; if (this.S.four) return six(q ? q.p : 0, 0, up + (q ? q.oy : 0), 1, q ? q.oz : 0, 0); return six(q ? q.p : 0, (P.role === 'LegFront' ? 1 : -1) * o[SPLAY] + (this.lr || 0), up, 1, 0, (P.role === 'LegFront' ? 1 : -1) * (this.S.wide || 0) * 2 + (P.role === 'LegFront' ? 1 : -1) * o[SPLAY] * 0.5); }
      case 'ArmFront': return six(o[AF], o[AF + 2], up, 1, 0, o[AF + 1]);
      case 'ArmBack': return six(o[AB], o[AB + 2], up, 1, 0, o[AB + 1]);
      case 'Head': return six(o[HD], o[HD + 2], up, 1, 0, o[HD + 1]);
      case 'Ears': return six(o[EAR], 0, up, 1, 0, 0);
      case 'Tail': return six(o[RAG] * 0.4, 0, up, 1, 0, 14 * sin(this.t * 3 + this.k) + 12 * sin(this.ph) * this.st);
      case 'Prop': if (this.S.prop) return this.S.prop(o, this, up); return six(0, 0, up, 1, 0, 0);
      default: return six(0, 0, up, 1, 0, 0);
    }
  }
  flex(P) { const o = this.P; if (this.S.fly && P.role.startsWith('Leg')) return 0; if (this.S.four && P.role.startsWith('Arm')) return (this.legs_ ? this.legs_[P.role].k : 0) * D2R; switch (P.role) { case 'LegFront': case 'LegBack': return (this.legs_ && this.legs_[P.role] ? this.legs_[P.role].k : 0) * D2R; case 'ArmFront': return o[AF + 3] * D2R; case 'ArmBack': return o[AB + 3] * D2R; case 'Head': return o[JAW] * D2R; case 'Ears': return o[EAR + 1] * D2R; case 'Body': case 'Tail': return o[RAG] * D2R; default: return 0; } }
  flex2(P) { if (this.B.go || this.S.fly) return 0; const o = this.P; if (this.S.four && P.role.startsWith('Arm')) return (this.legs_ ? this.legs_[P.role].f : 0) * D2R; switch (P.role) { case 'LegFront': case 'LegBack': return (this.legs_ && this.legs_[P.role] ? this.legs_[P.role].f : 0) * D2R; case 'ArmFront': return o[AF + 4] * D2R; case 'ArmBack': return o[AB + 4] * D2R; default: return 0; } }
  trunk() { const o = this.P; return six(o[TR], o[TR + 1], o[TR + 2], 0, 0, 0); }
  // ---- the bones (folk_whole.py BONES), in the creature's own frame, worked out once a frame. The trunk turns in two places, the hips and the middle of the back; head and arms
  // hang on the back, legs on the hips' height alone, so a foot that stands is not moved by what the shoulders do
  // (NOTES 614) worked out already, for this picture? (One that falls was worked out anew for each of its eight parts: with sixty of them going down at once that was the most of the picture.) hold: far back in the crowd, every second picture will do
  same(frame) { const g = this.B.go; return !!this.M && ((this.key === frame && this.keyG === (g ? g.t : -1)) || (this.hold && !g)); }
  bones(frame) {
    if (this.same(frame)) return this.M; if (!this.legs_) this.rig();      /* (drawn or aimed at before its first step: without this its height was not a number) */ const B = this.B, go = !!B.go; this.key = frame; this.keyG = go ? B.go.t : -1; const F = this.F || (this.F = FOLK.get(B.creature)), J = F.J, M = this.M || (this.M = Array.from({ length: NB }, () => new THREE.Matrix4())), R = this.R_ || (this.R_ = Object.fromEntries(B.parts.map((P) => [P.role, P]))), o = this.P, At = F.at;
    const body = B.pose(R.Body), up = body[2], t = B.trunk(), four = !!this.S.four, k = four ? 0 : 0.42;
    const V = this.v_ || (this.v_ = [0, 0, 0, 0, 0, 0]); M[0].makeTranslation(0, up, 0); let SP = null; if (this.spin && !go) { const h = this.spinH || (B.heightCm || 150) / (B.baseScale || 1) * 0.38; SP = (this.sp_ || (this.sp_ = new THREE.Matrix4())).makeRotationX(this.spin * D2R).premultiply(_a.makeTranslation(0, h - this.drop, 0)).multiply(_a.makeTranslation(0, -h, 0)); M[0].premultiply(SP); } V[0] = t[0] * (four ? 1 : k); V[1] = t[2] * (four ? 1 : k); V[5] = t[1] * (four ? 1 : k); round(M[1], M[0], J.body, V);
    if (four) M[2].copy(M[1]); else { V[0] = t[0] * (1 - k); V[1] = t[2] * (1 - k); V[5] = t[1] * (1 - k); round(M[2], M[1], J.spine, V); }
    if (R.Head) { round(M[3], M[2], At.Head.p, B.pose(R.Head)); if (J.jaw) hinge(M[4], M[3], J.jaw[1], J.jaw[2], this.flex(R.Head)); else M[4].copy(M[3]); } else { M[3].copy(M[2]); M[4].copy(M[2]); }
    if (R.Ears) { const a = B.pose(R.Ears), f = go ? 0 : this.flex(R.Ears), e = J.ear || At.Ears.p; round(_m1, M[3], At.Ears.p, a); flapAt(M[5], _m1, e[0], e[1], f); flapAt(M[6], _m1, -e[0], e[1], -f); }
    for (let li = 0; li < 4; li++) { const LI = LIMBS[li], r = LI[0], b = LI[1], sd = LI[2], P = R[r]; if (!P) continue; const q = At[r], a = B.pose(P), leg = r.startsWith('Leg') || four, fl = P.flapped === undefined ? (P.flapped = !!(B.kind[B.parts.indexOf(P)] || {}).flap) : P.flapped; round(M[b], leg ? SP : M[2], q.p, a, leg ? a[4] || 0 : 0, leg ? a[2] : 0);      // (the legs carry their own height)
      
      if (!q.j) { M[b + 1].copy(M[b]); M[b + 2].copy(M[b]); continue; } const f = B.flex(P); if (fl) { flapAt(M[b + 1], M[b], q.j[0][0], q.j[0][1], go ? 0 : f * sd); M[b + 2].copy(M[b + 1]); } else { hinge(M[b + 1], M[b], q.j[0][1], q.j[0][2], f); const f2 = this.flex2(P); if (f2) hinge(M[b + 2], M[b + 1], q.j[1][1], q.j[1][2], f2); else M[b + 2].copy(M[b + 1]); } }
    if (R.Tail) { if (this.tl && !go) { const p = At.Tail.p; _e.set(this.tl[0] * D2R, this.tl[1] * D2R, 0, 'XYZ'); M[19].makeRotationFromQuaternion(_q.setFromEuler(_e)); M[19].setPosition(p[0], p[1] + up, p[2]).multiply(_a.makeTranslation(-p[0], -p[1], -p[2])); M[19].premultiply(M[1]); } else round(M[19], M[1], At.Tail.p, B.pose(R.Tail)); } if (R.Prop) { const on = F.kids.Prop, a = B.pose(R.Prop); round(M[20], on === 'Head' ? M[3] : on === 'ArmFront' ? M[9] : on === 'ArmBack' ? M[12] : M[2], At.Prop.p, a, a[4] || 0, 0); }
    const g = go ? 0 : o[RAG] * D2R; hinge(M[21], M[1], J.rag[1], J.rag[2], g); hinge(M[22], M[2], J.cape[1], J.cape[2], g); if (g && R.Tail) { hinge(_m1, M[19], At.Tail.p[1], At.Tail.p[2], g * 0.5); M[19].copy(_m1); }
    return M;
  }
  // a part of him, for what is shot at and for the marks he wears: its middle, on the bone it hangs on
  matrix(P, out, frame) {
    const M = this.bones(frame), r = P.role, b = r === 'Body' ? 2 : r === 'Head' ? 3 : r === 'Ears' ? 3 : r === 'ArmFront' ? 7 : r === 'ArmBack' ? 10 : r === 'LegFront' ? 13 : r === 'LegBack' ? 16 : r === 'Tail' ? 19 : 20; return out.copy(M[b]).multiply(_a.makeTranslation(P.rest[0] + P.off[0], P.rest[1] + P.off[1], P.rz || 0));
  }
  // all of them into the texture, in the world. The arms were held away from the body while it was made one: that turn is taken back here
  write(D, o, root) {
    const M = this.bones(FR.n), B = this.B, F = this.F, X = F.X || (F.X = turned(F)), R = this.R_; let gone = null; for (const P of B.parts) if (P.fly || !P.visible) (gone || (gone = {}))[P.role] = P;
    if (!gone) { const r = root.elements, r0 = r[0], r1 = r[1], r2 = r[2], r4 = r[4], r5 = r[5], r6 = r[6], r8 = r[8], r9 = r[9], r10 = r[10], r12 = r[12], r13 = r[13], r14 = r[14];      // (NOTES 614) written out, straight into its place
      for (let b = 0; b < NB; b++) { const e = M[b].elements, x = X[b], i = o + b * 12, e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10], e12 = e[12], e13 = e[13], e14 = e[14];
        let a0 = r0 * e0 + r4 * e1 + r8 * e2, a1 = r0 * e4 + r4 * e5 + r8 * e6, a3 = r0 * e12 + r4 * e13 + r8 * e14 + r12, b0 = r1 * e0 + r5 * e1 + r9 * e2, b1 = r1 * e4 + r5 * e5 + r9 * e6, b3 = r1 * e12 + r5 * e13 + r9 * e14 + r13, c0 = r2 * e0 + r6 * e1 + r10 * e2, c1 = r2 * e4 + r6 * e5 + r10 * e6, c3 = r2 * e12 + r6 * e13 + r10 * e14 + r14;
        if (x) { const q = x.elements, x0 = q[0], x1 = q[1], x4 = q[4], x5 = q[5], x12 = q[12], x13 = q[13]; let t = a0; a3 += t * x12 + a1 * x13; a0 = t * x0 + a1 * x1; a1 = t * x4 + a1 * x5; t = b0; b3 += t * x12 + b1 * x13; b0 = t * x0 + b1 * x1; b1 = t * x4 + b1 * x5; t = c0; c3 += t * x12 + c1 * x13; c0 = t * x0 + c1 * x1; c1 = t * x4 + c1 * x5; }      /* (that turn is about z) */
        D[i] = a0; D[i + 1] = a1; D[i + 2] = r0 * e8 + r4 * e9 + r8 * e10; D[i + 3] = a3; D[i + 4] = b0; D[i + 5] = b1; D[i + 6] = r1 * e8 + r5 * e9 + r9 * e10; D[i + 7] = b3; D[i + 8] = c0; D[i + 9] = c1; D[i + 10] = r2 * e8 + r6 * e9 + r10 * e10; D[i + 11] = c3; } return; }
    for (let b = 0; b < NB; b++) { const q = _w.multiplyMatrices(root, M[b]); if (X[b]) q.multiply(X[b]); if (gone) { const r = ROLE[b], P = gone[r]; if (P) { const p = F.at[r].p; if (P.fly) { const s = B.baseScale; q.compose(P.fly.p, P.fly.q, _s1.set(s, s, s)); q.multiply(_a.makeTranslation(-p[0], -p[1], -p[2])); if (X[b]) q.multiply(X[b]); } else { _a.copy(M[r === 'Head' || r === 'Ears' ? 2 : b]).premultiply(root); const e = _a.elements, x = e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], y = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], z = e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]; q.makeScale(0, 0, 0); q.elements[12] = x; q.elements[13] = y; q.elements[14] = z; } } }
      const e = q.elements, i = o + b * 12; D[i] = e[0]; D[i + 1] = e[4]; D[i + 2] = e[8]; D[i + 3] = e[12]; D[i + 4] = e[1]; D[i + 5] = e[5]; D[i + 6] = e[9]; D[i + 7] = e[13]; D[i + 8] = e[2]; D[i + 9] = e[6]; D[i + 10] = e[10]; D[i + 11] = e[14]; }
  }
}
const LIMBS = [['ArmFront', 7, 1], ['ArmBack', 10, -1], ['LegFront', 13, 1], ['LegBack', 16, -1]], FR = { n: 0 }, _w = new THREE.Matrix4(), _s1 = new THREE.Vector3();
const ROLE = ['Body', 'Body', 'Body', 'Head', 'Head', 'Ears', 'Ears', 'ArmFront', 'ArmFront', 'ArmFront', 'ArmBack', 'ArmBack', 'ArmBack', 'LegFront', 'LegFront', 'LegFront', 'LegBack', 'LegBack', 'LegBack', 'Tail', 'Prop', 'Body', 'Body'];
const turned = (F) => { const X = []; for (const [r, b, sd] of LIMBS) { const a = (F.spread[r] || 0) * sd * D2R, q = F.at[r]; if (!a || !q) continue; const m = new THREE.Matrix4().makeRotationZ(-a); m.premultiply(new THREE.Matrix4().makeTranslation(q.p[0], q.p[1], q.p[2])); m.multiply(new THREE.Matrix4().makeTranslation(-q.p[0], -q.p[1], -q.p[2])); X[b] = X[b + 1] = X[b + 2] = m; } return X; };
export const folkFrame = (n) => { FR.n = n; };
let SEA = null;
export const gaitFor = (B) => (!FOLK.has(B.creature) ? null : B.creature === 'Grimtooth' ? new WolfGait(B) : B.creature === 'Cinder' ? new HorseGait(B) : B.creature === 'Knight' ? new KnightGait(B) : B.creature === 'Tallow' ? new TalGait(B) : /^TalHand/.test(B.creature) ? new HandGait(B) : /^Mar(Head|Arm)/.test(B.creature) ? new ClatGait(B) : B.creature === 'Tiny' ? new TinyGait(B) : B.creature === 'Granny' ? new GrannyGait(B) : B.creature === 'King' ? new KingGait(B) : B.creature === 'Captain' ? new CapGait(B) : B.creature === 'Siren' ? new SirGait(B) : B.creature === 'Maw' ? new MawGait(B) : /^Clatter/.test(B.creature) ? new ClatGait(B) : new ((SEA || (SEA = { ...seaGaits(Gait), ...boneGaits(Gait), ...ghostGaits(Gait), ...waxGaits(Gait) }))[B.creature] || Gait)(B));
