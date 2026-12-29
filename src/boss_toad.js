// (NOTES 457) Grandfather Toad, who has had the pool at Reedwick to himself since the Blight dammed it. As big as a house, a lily pad for a
// hat, and most of what the village ever lost hung about him. He sits on the dam all through the level; when the pool is all that is left
// he comes down off it. He does not walk if he can help it: he leaps, he slides on his belly, and his tongue is longer than the street.
//   His back is all hide; his throat is soft, and softest when it is blown up. And the pike has waited a long time for him.
//
// He is one boned skin (tools/blender/beh_toad.py, rigged.js), not a set of parts. Toad works out from the pose where every bone is, for
// whoever has him: the creature (body3d.js, through bossact.js), or the level itself while he sits on the dam and when he goes (rules_reed.js).
//   Channels, in the sculpt's centimetres and degrees, from his feet: rt the whole of him [pitch, ahead, up]   tr trunk [pitch, yaw, roll,
//   x, y, z]   ch chest on hips   hd head on chest   jw how far his mouth is open   sac how big his throat is   sq [tall, long]   ha/ft
//   both hands, both feet [out, up, ahead, toes down, turned out] (hl hr fl fr one of them)   ey lids 0..1   es eyes sunk 0..1
//   tg tongue [how long, turned, hanging 0..1]
import * as THREE from 'three';
import { frandRange } from './data.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { loadRig, Rigged } from './rigged.js';
import { bend, frame, ik, Sure, pair } from './limbs.js';
import { V3, clamp, lerp, flat, ground, facing, say, near, blow, stride, nextGid, AMBER, fresh, foe, ahead, toward, face, drawn, drawRate, veer } from './bosskit.js';
import { Alive } from './alive.js';
import * as P2 from './props_reed.js';

const D2R = Math.PI / 180, M4 = () => new THREE.Matrix4(), JAW0 = 0.5, TW = 0.24;
export const BIG = 2.8;                                                         // the game's units to a centimetre of him
const J = { hip: [0, 58, -52], che: [0, 64, -6], neck: [0, 92, 32], jaw: [0, 84, 30], sac: [0, 74, 40], sh: [52, 70, 26], el: [95, 60, 22], wr: [139, 38, 30], ht: [176, 26, 40], hp: [48, 58, -52], kn: [104, 68, -76], an: [150, 46, -112], tt: [206, 26, -148] };
const of = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), minus = (a, b) => V3(a[0] - b[0], a[1] - b[1], a[2] - b[2]), LEN = [of(J.sh, J.el), of(J.el, J.wr), of(J.hp, J.kn), of(J.kn, J.an)];
const EASE = { s: (t) => t * t * (3 - 2 * t), i: (t) => t * t * t, q: (t) => t * t, o: (t) => 1 - (1 - t) ** 3, l: (t) => t, b: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
const REST = { rt: [0, 0, 0], tr: [-11, 0, 0, 0, -24, -2], ch: [-9, 0, 0], hd: [16, 0, 0], jw: [0], sac: [0.62], sq: [1, 1], ha: [70, 9, 56, 0, -24], ft: [78, 10.5, -50, 0, 40], ey: [0.12], es: [0], tg: [0, 0, 0] }, CH = ['rt', 'tr', 'ch', 'hd', 'jw', 'sac', 'sq', 'hl', 'hr', 'fl', 'fr', 'ey', 'es', 'tg'], PAIR = { hl: 'ha', hr: 'ha', fl: 'ft', fr: 'ft' };

// ================================================================== the poses
const CR = { tr: [-3, 0, 0, 0, -23, -10], ch: [3, 0, 0], hd: [2, 0, 0], sq: [0.84, 1.03], ha: [66, 9, 50, 0, -26], ft: [72, 10.5, -54, 0, 42], sac: [0.95], ey: [0.3] };   // gathered to spring
const UPW = { tr: [-40, 0, 0, 0, 12, 18], ch: [-8, 0, 0], hd: [26, 0, 0], sq: [1.03, 1.16], ha: [54, 34, 44, 46, -12], ft: [46, 0, -134, 74, 12], sac: [0.6], ey: [0.1] };
const FLY = { tr: [-12, 0, 0, 0, 2, 8], ch: [0, 0, 0], hd: [10, 0, 0], sq: [0.98, 1.1], ha: [66, 18, 62, 30, -16], ft: [62, 8, -124, 62, 18], sac: [0.6], ey: [0] };
const RCH = { tr: [9, 0, 0, 0, 0, 0], ch: [2, 0, 0], hd: [-8, 0, 0], sq: [1.02, 1.02], ha: [68, -14, 74, -18, -14], ft: [78, -4, -30, -12, 36], sac: [0.7], ey: [0] };
const DOWN = { tr: [-1, 0, 0, 0, -31, 0], ch: [8, 0, 0], hd: [0, 0, 0], sq: [0.66, 1.1], ha: [86, 9, 56, 0, 12], ft: [90, 10.5, -46, 0, 54], jw: [18], sac: [1.35], ey: [0.7], es: [0.8] };   // he has landed, and gone on landing
const BACK = { tr: [-20, 0, 0, 0, -4, 0], sq: [1.05, 0.98], sac: [0.8] };
const BELLY = { tr: [5, 0, 0, 0, -28, 18], ch: [1, 0, 0], hd: [-14, 0, 0], sq: [0.84, 1.14], ha: [86, 12, -34, 24, 152], ft: [48, 17, -178, 80, 5], jw: [26], sac: [0.95], ey: [0.35] };
const OPEN = { tr: [-10, 0, 0, 0, -9, 12], ch: [0, 0, 0], hd: [6, 0, 0], jw: [62], sac: [0.6], ha: [68, 9, 54, 0, -24], ey: [0.4] };
const TL = 520;   // how long his tongue is
export const LEAP_UP = 0.44, LEAP_T = 0.88, LEAP_H = 250;
const A = {
  sit: [[0, {}]],
  leap: [[0, {}], [0.3, CR, 'o'], [LEAP_UP - 0.02, { ...CR, tr: [0, 0, 0, 0, -26, -14], sq: [0.78, 1.04] }], [LEAP_UP + 0.1, UPW, 'l'], [LEAP_UP + 0.2, UPW], [LEAP_UP + 0.5, FLY], [LEAP_UP + LEAP_T - 0.08, RCH], [LEAP_UP + LEAP_T, { ...RCH, ha: [76, 6, 66, 0, 0], ft: [86, 8, -40, 0, 46] }, 'l'], [LEAP_UP + LEAP_T + 0.08, DOWN, 'o'], [LEAP_UP + LEAP_T + 0.24, DOWN], [LEAP_UP + LEAP_T + 0.5, BACK], [LEAP_UP + LEAP_T + 0.8, {}]],
  // his mouth opens, and there it is
  lash: [[0, {}], [0.34, { tr: [-1, 0, 0, 0, -17, -18], ch: [5, 0, 0], hd: [0, 0, 0], jw: [6], ey: [0.5], sac: [1.15], ha: [68, 9, 50, 0, -26] }, 'o'], [0.56, { tr: [1, 0, 0, 0, -19, -22], ch: [6, 0, 0], hd: [-2, 0, 0], jw: [11], ey: [0.55], sac: [1.3], ha: [68, 9, 50, 0, -26] }], [0.62, { ...OPEN, jw: [56], tg: [80, 0, 0] }, 'l'], [0.74, { ...OPEN, tg: [TL, 0, 0] }, 'o'], [0.84, { ...OPEN, tg: [TL, 0, 0] }]],
  // it has gone into the mud at the far end, and it will not come out
  lash1: [[0, { ...OPEN, tg: [TL, 0, 0] }], ...[0.22, 0.62, 1.02].flatMap((t) => [[t, { ...OPEN, tr: [-20, 4, 3, 0, -6, -20], jw: [46], ey: [0.9], tg: [TL, 0, 0], ha: [74, 9, 66, 0, -10] }, 'o'], [t + 0.2, { ...OPEN, tr: [-8, -3, -3, 0, -10, 14], jw: [54], ey: [0.3], tg: [TL, 0, 0] }]]), [1.42, { ...OPEN, tr: [-24, 0, 0, 0, -4, -24], jw: [40], tg: [TL, 0, 0] }, 'o'], [1.56, { ...OPEN, tr: [-30, 0, 0, 0, -6, -30], jw: [54], tg: [0, 0, 0] }, 'i'], [1.72, { tr: [-16, 0, 0, 0, -12, -10], jw: [0], es: [1], sac: [1.2], ey: [1] }, 'o'], [2.1, {}]],
  // somebody is on the end of it
  lash2: [[0, { ...OPEN, tg: [TL, 0, 0] }], [0.4, { ...OPEN, tr: [-22, 0, 0, 0, -6, -16], tg: [96, 0, 0] }, 'q'], [0.5, { tr: [-20, 0, 0, 0, -6, -10], jw: [22], tg: [0, 0, 0] }, 'l'], [0.6, { tr: [-18, 0, 0, 0, -8, -6], jw: [4] }]],
  // up on his hind legs, and down flat on what is in front of him
  flop: [[0, {}], [0.36, { tr: [-50, 0, 0, 0, 12, -8], ch: [-12, 0, 0], hd: [22, 0, 0], ha: [88, 112, 34, -34, 30], sq: [1.1, 0.95], jw: [22], sac: [0.7], ft: [80, 10.5, -50, 0, 46] }, 'o'], [0.56, { tr: [-55, 0, 0, 0, 14, -12], ch: [-12, 0, 0], hd: [24, 0, 0], ha: [94, 120, 26, -40, 36], sq: [1.13, 0.94], jw: [26], sac: [0.7], ft: [80, 10.5, -50, 0, 46] }], [0.7, { rt: [0, 26, 0], tr: [5, 0, 0, 0, -31, 22], ch: [6, 0, 0], hd: [-6, 0, 0], ha: [108, 9, 74, 0, 42], sq: [0.62, 1.18], jw: [30], sac: [1.6], ft: [82, 12, -96, 34, 36], ey: [1], es: [1] }, 'q'], [0.95, { rt: [0, 26, 0], tr: [4, 0, 0, 0, -30, 22], ch: [6, 0, 0], hd: [-4, 0, 0], ha: [108, 9, 74, 0, 42], sq: [0.66, 1.16], jw: [22], sac: [1.3], ft: [82, 12, -96, 34, 36], ey: [0.6] }], [1.3, { ...BACK, rt: [0, 10, 0] }], [1.6, {}]],
  // his throat goes up like a sail, three times, and what lives in the water comes when it is called
  croak1: [[0, {}], [0.6, { tr: [-24, 0, 0, 0, -10, -4], ch: [-10, 0, 0], hd: [8, 0, 0], sac: [1.7], sq: [1.05, 0.99], ey: [0.6] }], [0.95, { tr: [-25, 0, 0, 0, -10, -5], ch: [-10, 0, 0], hd: [6, 0, 0], sac: [1.78], sq: [1.06, 0.99], ey: [0.7] }], [1.08, { tr: [-9, 0, 0, 0, -20, 6], hd: [4, 0, 0], sac: [0.95], sq: [0.93, 1.03], jw: [28] }, 'o'], [1.6, {}]],
  croak: [[0, {}], ...[0, 1, 2].flatMap((i) => { const t = i * 0.95; return [[t + 0.46, { tr: [-25, 0, 0, 0, -8, -4], ch: [-10, 0, 0], hd: [6, 0, 0], sac: [1.72], sq: [1.05, 0.99], ey: [0.65], ha: [66, 9, 58, 0, -12] }, 's'], [t + 0.64, { tr: [-26, 0, 0, 0, -8, -5], ch: [-10, 0, 0], hd: [4, 0, 0], sac: [1.8], sq: [1.06, 0.99], ey: [0.75], ha: [66, 9, 58, 0, -12] }], [t + 0.74, { tr: [-9, 0, 0, 0, -15, 8], ch: [2, 0, 0], hd: [2, 0, 0], sac: [0.95], sq: [0.92, 1.04], jw: [30], ey: [0.2], ha: [66, 9, 58, 0, -12] }, 'o'], [t + 0.95, { sac: [0.8] }]]; }), [3.2, {}]],
  // he shakes himself, and what grows on his back goes off
  shake: [[0, {}], [0.24, { ...CR, sac: [0.7] }, 'o'], ...Array.from({ length: 11 }, (_, i) => [0.32 + i * 0.085, { tr: [-12 + (i % 3) * 2, i % 2 ? 9 : -9, i % 2 ? 12 : -12, 0, -10, -2], hd: [10, i % 2 ? -10 : 10, i % 2 ? -7 : 7], sq: [1 + 0.04 * (i % 2), 1], ey: [0.9], ha: [72, 9, 54, 0, -14], ft: [78, 10.5, -54, 0, 44] }]), [1.4, { tr: [-16, 0, 0, 0, -8, 0] }], [1.8, {}]],
  // both hind feet, straight out behind him
  kick: [[0, {}], [0.24, { tr: [12, 0, 0, 0, -12, 10], ch: [-8, 0, 0], hd: [16, 20, 0], ha: [74, 9, 66, 0, -10], ft: [66, 12, -44, 10, 30], ey: [0.2] }, 'o'], [0.34, { tr: [26, 0, 0, 0, 8, 18], ch: [-10, 0, 0], hd: [10, 10, 0], ha: [78, 9, 66, 0, -4], ft: [44, 46, -176, 86, 2] }, 'l'], [0.5, { tr: [24, 0, 0, 0, 6, 18], ch: [-10, 0, 0], hd: [10, 10, 0], ha: [78, 9, 66, 0, -4], ft: [44, 40, -172, 80, 2] }], [0.72, { ...CR }], [1.05, {}]],
  slide0: [[0, {}], [0.36, { tr: [3, 0, 0, 0, -24, -18], ch: [3, 0, 0], hd: [-3, 0, 0], sq: [0.85, 1.06], ha: [72, 9, 60, 0, -14], ft: [66, 10.5, -58, 0, 30], ey: [0.45], jw: [6] }, 'o'], [0.78, { tr: [5, 0, 0, 0, -26, -34], ch: [4, 0, 0], hd: [-6, 0, 0], sq: [0.82, 1.04], ha: [74, 9, 64, 0, -10], ft: [68, 10.5, -60, 0, 34], ey: [0.55], jw: [10], sac: [1.2] }]],
  slide: [[0, BELLY], [0.12, BELLY], [0.24, { ...BELLY, tr: [3, 0, 3, 0, -27, 18] }], [0.36, { ...BELLY, tr: [6, 0, -3, 0, -28, 18] }], [0.48, { ...BELLY, tr: [3, 0, 3, 0, -27, 18] }], [0.6, { ...BELLY, tr: [6, 0, -3, 0, -28, 18] }], [0.72, { ...BELLY, tr: [3, 0, 3, 0, -27, 18] }], [0.84, { ...BELLY, tr: [6, 0, -3, 0, -28, 18] }], [0.96, { ...BELLY, tr: [3, 0, 3, 0, -27, 18] }], [1.2, BELLY]],
  slide1: [[0, BELLY], [0.26, { tr: [-8, 0, 0, 0, -18, -6], ch: [0, 0, 0], hd: [8, 0, 0], sq: [0.9, 0.98], ha: [98, 9, 74, 0, 20], ft: [92, 10.5, -30, 0, 50], ey: [0.8] }, 'o'], [0.7, {}]],
  // whoever is nearest, off the ground and down his throat; then out again
  gulp: [[0, {}], ...[[-36, 0], [30, 1], [-8, 2]].flatMap(([y, i]) => { const t = 0.18 + i * 0.42; return [[t, { tr: [-8, y * 0.4, 0, 0, -10, 2], hd: [6, y * 0.5, 0], jw: [50], sac: [0.6 + i * 0.35], tg: [40, 0, 0], ha: [68, 9, 54, 0, -20] }, 'o'], [t + 0.08, { tr: [-8, y * 0.4, 0, 0, -10, 6], hd: [2, y * 0.5, 0], jw: [58], sac: [0.6 + i * 0.35], tg: [240, y * 0.1, 0], ha: [68, 9, 54, 0, -20] }, 'l'], [t + 0.2, { tr: [-14, y * 0.4, 0, 0, -9, -4], hd: [10, y * 0.5, 0], jw: [44], sac: [0.75 + i * 0.35], tg: [0, 0, 0], ha: [68, 9, 54, 0, -20] }, 'l'], [t + 0.3, { tr: [-12, y * 0.3, 0, 0, -12, -4], hd: [14, y * 0.4, 0], jw: [0], sac: [0.95 + i * 0.35], es: [1], ey: [1], ha: [68, 9, 54, 0, -20] }, 'o']]; }), [1.5, { tr: [-18, 0, 0, 0, -8, -4], hd: [18, 0, 0], jw: [0], sac: [1.75], ey: [0.6] }]],
  spit: [[0, { tr: [-22, 0, 0, 0, -6, -8], hd: [12, 0, 0], sac: [1.75], ey: [0.6] }], ...Array.from({ length: 5 }, (_, i) => { const t = 0.2 + i * 0.3, s = 1.7 - i * 0.24; return [[t, { tr: [-30, 0, 0, 0, -6, -16], ch: [-6, 0, 0], hd: [2, 0, 0], jw: [4], sac: [s], es: [0.6], ey: [0.8] }, 'o'], [t + 0.09, { tr: [-14, 0, 0, 0, -10, 12], ch: [2, 0, 0], hd: [-12, 0, 0], jw: [46], sac: [s - 0.3], ey: [0.2] }, 'l']]; }).flat(), [1.9, { tr: [-16, 0, 0, 0, -10, 0], sac: [0.6] }], [2.2, {}]],
  roar: [[0, CR], [0.4, { tr: [-44, 0, 0, 0, 6, 0], ch: [-12, 0, 0], hd: [14, 0, 0], jw: [64], sac: [1.9], ha: [84, 60, 62, 10, 10], sq: [1.09, 0.98], ey: [0] }, 'b'], [0.7, { tr: [-41, 0, 3, 0, 4, 0], ch: [-12, 0, 0], hd: [10, 6, 3], jw: [60], sac: [1.7], ha: [84, 54, 62, 10, 10], sq: [1.07, 0.98] }], [1.0, { tr: [-44, 0, -3, 0, 6, 0], ch: [-12, 0, 0], hd: [14, -6, -3], jw: [64], sac: [1.9], ha: [84, 60, 62, 10, 10], sq: [1.09, 0.98] }], [1.3, { ...DOWN, jw: [10] }, 'q'], [1.6, {}]],
  // sat back on himself with his tongue out
  stuck: [[0, { ...DOWN }], [0.4, { tr: [-28, 0, 7, 0, -14, -14], ch: [-6, 0, 0], hd: [24, 6, -12], jw: [34], tg: [58, 14, 1], ey: [0.62], sac: [1.5], ha: [88, 9, 40, 0, 24], ft: [98, 10.5, -30, 0, 60] }, 'o'], [99, { tr: [-28, 0, 7, 0, -14, -14], ch: [-6, 0, 0], hd: [24, 6, -12], jw: [34], tg: [58, 14, 1], ey: [0.62], sac: [1.5], ha: [88, 9, 40, 0, 24], ft: [98, 10.5, -30, 0, 60] }]],
  // down off the dam: the last of it is the landing of any leap
  enter: [[0, { ...BACK, sac: [1.9], ey: [0.3] }], [0.3, { sac: [0.9] }], [0.62, CR, 'o'], [0.78, { ...CR, sq: [0.78, 1.04] }], [0.88, UPW, 'l'], [1.1, UPW], [1.45, FLY], [1.8, RCH], [1.9, { ...RCH, ha: [76, 6, 66, 0, 0], ft: [86, 8, -40, 0, 46] }, 'l'], [1.98, DOWN, 'o'], [2.2, DOWN], [2.5, { tr: [-46, 0, 0, 0, 6, 0], ch: [-12, 0, 0], hd: [16, 0, 0], jw: [64], sac: [2], ha: [86, 62, 62, 10, 10], sq: [1.1, 0.98], ey: [0] }, 'b'], [3.0, { tr: [-42, 0, 0, 0, 4, 0], ch: [-12, 0, 0], hd: [12, 0, 0], jw: [58], sac: [1.8], ha: [86, 56, 62, 10, 10], sq: [1.08, 0.98], ey: [0] }], [3.5, {}]],
  // it goes out of him, and he goes over
  die: [[0, { tr: [-30, 0, 8, 0, -6, -6], hd: [10, 0, 0], jw: [50], sac: [1.9], ey: [0] }], [0.35, { tr: [-40, 6, 14, 4, 2, -8], hd: [16, 0, 10], jw: [58], sac: [2.3], ey: [0], ha: [90, 60, 40, 10, 20] }, 'o'], [0.8, { tr: [-30, -4, -10, -4, -4, -8], hd: [20, 0, -12], jw: [40], sac: [1.6], ey: [0.5], ha: [92, 40, 44, 10, 30] }], [1.2, { tr: [3, 0, 9, 6, -31, 6], ch: [8, 0, 0], hd: [-8, 0, 12], jw: [20], sac: [0.5], ey: [1], es: [0.7], sq: [0.6, 1.16], ha: [112, 9, 46, 0, 62], ft: [100, 11, -64, 0, 70], tg: [54, 24, 1] }, 'q'], [1.34, { tr: [1, 0, 7, 6, -28, 6], ch: [7, 0, 0], hd: [-6, 0, 12], jw: [22], sac: [0.6], ey: [1], es: [0.7], sq: [0.66, 1.13], ha: [112, 9, 46, 0, 62], ft: [100, 11, -64, 0, 70], tg: [54, 24, 1] }], [1.5, { tr: [3, 0, 9, 6, -31, 6], ch: [8, 0, 0], hd: [-8, 0, 12], jw: [20], sac: [0.5], ey: [1], es: [0.7], sq: [0.61, 1.16], ha: [112, 9, 46, 0, 62], ft: [100, 11, -64, 0, 70], tg: [54, 24, 1] }]],
};
// where he starts from when he comes down: how far behind where he lands, and how far up (ch2_reed.js: SEAT, and the middle of ISLE)
export const PERCH = [1660 / BIG, 696 / BIG];

const BONES = ['hip', 'chest', 'head', 'jaw', 'sac', 'upL', 'loL', 'haL', 'upR', 'loR', 'haR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR'], ROLE = { Rump: 0, Body: 1, Head: 2, Jaw: 3, Throat: 4, ArmUpL: 5, ArmLoL: 6, HandL: 7, ArmUpR: 8, ArmLoR: 9, HandR: 10, ThighL: 11, ShinL: 12, FootL: 13, ThighR: 14, ShinR: 15, FootR: 16 };
const X1 = V3(), Y1 = V3(), Z1 = V3(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = M4(), _p = V3(), _s = V3(1, 1, 1);
const pointed = (m, at, z) => { Z1.copy(z).normalize(); Y1.set(0, 1, 0).addScaledVector(Z1, -Z1.y).normalize(); X1.crossVectors(Y1, Z1); return m.makeBasis(X1, Y1, Z1).setPosition(at); };
const side = (p, e) => V3(p[0] * e, p[1], p[2]), turn = (o, x, y, z) => o.makeRotationFromEuler(_e.set(x * D2R, y * D2R, z * D2R, 'YXZ'));
let BIND = null;
function bindMats() {
  if (BIND) return BIND; const at = (p) => M4().makeTranslation(p[0], p[1], p[2]), jaw = at(J.jaw).multiply(M4().makeRotationX(JAW0)), d = minus(J.sac, J.jaw), L = [at(J.hip), at(J.che), at(J.neck), jaw, jaw.clone().multiply(M4().makeTranslation(d.x, d.y, d.z))];
  for (const K of [['sh', 'el', 'wr', 'ht'], ['hp', 'kn', 'an', 'tt']]) for (const e of [-1, 1]) { const [a, b, c, t] = K.map((k) => side(J[k], e)), n = bend(a, b, c); L.push(frame(M4(), a, b, n), frame(M4(), b, c, n), pointed(M4(), c, t.sub(c))); }
  return (BIND = { L, I: L.map((m) => m.clone().invert()) });
}
const POLE_A = [0.9, 0.4, -0.22], POLE_L = [0.6, 0.6, 0.5];

// ------------------------------------------------------------------ the pose, and where it puts every bone
export class Toad {
  // B: whoever has him: { time, walk, stride, hurtT }
  constructor(B) { this.B = B; this.isToad = true; this.cur = {}; for (const c of CH) this.cur[c] = REST[PAIR[c] || c].slice(); this.from = null; this.n = ''; this.t = 0; this.mix = 1; this.turn = 0.3; this.bm = BONES.map(() => M4()); this.ready = false; this.hat = { a: 0, v: 0 }; this.blink = 2; this.look = null; this.lastUp = 0; bindMats(); this.loc = {};
    // (NOTES 555) he shakes a little when he comes to rest, as a bag of water does; and his head comes round after you as far as a toad's can
    this.alive = new Alive({ tr: [3.1, 0.5, 1.4], ch: [3.1, 0.55, 1.3], hd: [2.7, 0.5, 1.1], sq: [2.7, 0.34, 1.2, 0], sac: [2.6, 0.4, 1, 0] }, { h: 120, z: 40, yaw: 38, up: 24, down: 24, f: 2, off: { lash: 0, lash2: 0, gulp: 0.2, spit: 0.8, croak: 0.6, enter: 0, roar: 0.2, stuck: 0, slide: 0.4, die: 0 } }); }
  set(act) { const n = act ? act.n : ''; if (fresh(this, act)) { this.from = {}; for (const c of CH) this.from[c] = this.cur[c].slice(); this.mix = 0; this.n = n; } this.t = act ? act.t : 0; }
  // sat there: breathing, his throat going, a look about; or, when he must, on his way on all fours
  base(c) {
    const S = REST[PAIR[c] || c].slice(), B = this.B, T = B.time || 0, st = Math.min(1.1, B.stride || 0), br = Math.sin(T * 1.7), w = B.walk || 0;
    if (c === 'tr') { S[0] += br * 0.9 + st * 3; S[1] += Math.sin(w) * 7 * st; S[2] += Math.cos(w) * 4 * st; S[4] += Math.abs(Math.cos(w)) * 5 * st; } else if (c === 'hd') { S[0] -= br * 0.9; S[1] += (Math.sin(T * 0.45) * 5) * (1 - st) - Math.sin(w) * 6 * st; } else if (c === 'sq') { S[0] += br * 0.012; } else if (c === 'sac') S[0] += 0.13 * Math.max(0, Math.sin(T * 9.5)) ** 2 * (0.6 + 0.4 * Math.sin(T * 0.9));
    else if (PAIR[c] && st > 0.02) { const k = c === 'hl' || c === 'fr' ? w : w + Math.PI, a = c[0] === 'h' ? 24 : 28; S[2] += -Math.sin(k) * a * st; S[1] += Math.max(0, Math.cos(k)) * 13 * st; S[3] += Math.max(0, Math.cos(k)) * 22 * st; }
    return S;
  }
  sample(c) {
    const K = A[this.n]; if (!K) return this.base(c); const P = PAIR[c], at = (k) => k[1][c] || (P && k[1][P]) || this.base(c), t = this.t; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice();
    const u = EASE[q[2] || 's'](clamp((t - p[0]) / Math.max(0.001, q[0] - p[0]), 0, 1)), a = at(p), b = at(q); return a.map((v, j) => v + (b[j] - v) * u);
  }
  sure(k, v, w) { const K = this.K || (this.K = {}); return K[k] || (K[k] = new Sure(v, w)); }
  tick(dt) {
    this.dts = dt;   // (NOTES 558) for the limbs: limbs.js Sure
    const B = this.B; this.mix = Math.min(1, this.mix + dt / 0.14); const k = EASE.s(this.mix), C = this.cur; for (const c of CH) { const s = this.sample(c); if (this.from && k < 1) for (let j = 0; j < s.length; j++) s[j] = lerp(this.from[c][j], s[j], k); C[c] = s; }
    this.alive.springs(C, dt, this.n); this.alive.look(this, dt, [C.tr, C.ch], C.hd);
    // in the air: a true arc, and his feet stay where they pushed off from for as long as his legs reach
    { let u = -1; if (this.n === 'leap') u = (this.t - LEAP_UP) / LEAP_T; else if (this.n === 'enter') u = (this.t - 0.82) / 1.08; if (this.n === 'enter') { const v = clamp(u, 0, 1); C.rt[1] = -PERCH[0] * (1 - v); C.rt[2] = Math.max(0, PERCH[1] * (1 - v) + 4 * 190 * v * (1 - v)); } else if (this.n === 'leap') C.rt[2] = u > 0 && u < 1 ? LEAP_H * 4 * u * (1 - u) : 0; if (u > 0 && u < 0.12) for (const f of ['fl', 'fr']) C[f][1] -= Math.min(60, C.rt[2] - this.lastUp) * (1 - u / 0.12); if (u <= 0) this.lastUp = C.rt[2]; }
    const h = Math.max(0, B.hurtT || 0); C.tr[0] -= h * 4; C.hd[0] -= h * 6; C.sq[0] *= 1 - h * 0.03; this.ready = false; void dt;
    // the hat is only sat on him: it is a little late for everything
    { const H = this.hat, up = C.tr[4] * 0.9 + C.rt[2] * 0.4 - C.tr[0] * 0.5, v = this.pu === undefined ? 0 : (up - this.pu) / Math.max(dt, 0.004); this.pu = up; H.v += (clamp(-v * 0.02, -9, 9) * 40 - H.a * 160 - H.v * 11) * Math.min(dt, 0.04); H.a = clamp(H.a + H.v * Math.min(dt, 0.04), -9, 22); }
    if ((this.blink -= dt) < 0) this.blink = 2.2 + Math.random() * 4;
  }
  solve() {
    if (this.ready) return; this.ready = true; const C = this.cur, m = this.bm, L = this.loc, tr = C.tr, ky = C.sq[0], kz = C.sq[1], kx = 1 / Math.sqrt(Math.max(0.2, ky * kz)), S = M4().makeScale(kx, ky, kz), hipR = turn(M4(), tr[0], tr[1], tr[2]), hip = V3(J.hip[0] + tr[3], J.hip[1] + tr[4], J.hip[2] + tr[5]), hipS = hipR.clone().setPosition(hip).multiply(S);
    m[0].copy(hipS); const cheR = hipR.clone().multiply(turn(M4(), ...C.ch)), che = minus(J.che, J.hip).applyMatrix4(hipS), cheS = cheR.clone().setPosition(che).multiply(S); m[1].copy(cheS);
    // the head keeps its size whatever he is sat like
    const neck = minus(J.neck, J.che).applyMatrix4(cheS), hdR = cheR.clone().multiply(turn(M4(), ...C.hd)), j = C.jw[0] * D2R; hdR.setPosition(neck); m[2].copy(hdR).multiply(_m.makeRotationX(-j * 0.36)); m[3].copy(hdR).multiply(_m.makeTranslation(0, J.jaw[1] - J.neck[1], J.jaw[2] - J.neck[2])).multiply(_m.makeRotationX(j * 0.64));
    { const d = minus(J.sac, J.jaw), k = C.sac[0]; m[4].copy(m[3]).multiply(_m.makeTranslation(d.x, d.y + (k > 1 ? (k - 1) * 3 : 0), d.z + Math.max(0, k - 1) * 5)).multiply(_m.makeScale(k, k * (k > 1 ? 1.08 : 1), k)); }
    for (let f = 0; f < 2; f++) for (let i = 0; i < 2; i++) {
      const e = i ? 1 : -1, c = C[(f ? 'f' : 'h') + (i ? 'r' : 'l')], s = f ? minus(J.hp, J.hip) : minus(J.sh, J.che); s.x *= e; s.applyMatrix4(f ? hipS : cheS); const pole = V3(...(f ? POLE_L : POLE_A)); pole.x *= e; const [k, t, n] = ik(s, V3(c[0] * e, c[1], c[2]), LEN[f * 2], LEN[f * 2 + 1], pole, this.sure('l' + f + i), f ? hipR : cheR, this.dts), o = 5 + f * 6 + i * 3;
      pair(m[o], m[o + 1], s, k, t, n); turn(m[o + 2], c[3], c[4] * e, 0).setPosition(t);
    }
    L.x = 0;
  }
  // a part to be hit (body3d.js): the bone it goes with
  matrix(P, out) { const b = ROLE[P.role]; if (b === undefined) return false; this.solve(); const I = P._toad || (P._toad = bindMats().I[b].clone().multiply(M4().makeTranslation(P.rest[0] + P.off[0], P.rest[1] + P.off[1], P.rz || 0))); out.multiplyMatrices(this.bm[b], I); return true; }
  flex() { return 0; }
  // a place on him, in the world: a bone, and where from it
  at(b, x, y, z, root, out = V3()) { this.solve(); return out.set(x, y, z).applyMatrix4(this.bm[b]).applyMatrix4(root); }
  throat(root, out) { return this.at(4, 0, -13, 16, root, out); }
  mouth(root, out) { return this.at(3, 0, 8, 42, root, out); }

  // ---- what is drawn. root: the matrix his feet stand in; o: { flash, tint, glow }; look: what his eyes are on
  dress(scene) {
    const D = (this.d = { scene, G: new THREE.Group() }), G = D.G; G.matrixAutoUpdate = false; scene.add(G); D.m0 = toonMaterial({ vcol: true, double: true }); D.m1 = toonMaterial({ vcol: true, double: true, glow: 0.42 }); D.m2 = toonMaterial({ vcol: true, double: true, glow: 1.3 });
    const put = (pair, par, m = D.m0, k = 1) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const q = new THREE.Mesh(g, m); q.scale.setScalar(k); q.frustumCulled = false; par.add(q); return q; };
    D.hd = new THREE.Group(); D.hd.matrixAutoUpdate = false; G.add(D.hd);
    D.eyes = [-1, 1].map((e) => { const q = new THREE.Group(); q.position.set(e * 42, 127 - J.neck[1], 47 - J.neck[2]); D.hd.add(q); const ball = new THREE.Group(); q.add(ball); put(P2.toadEye(), ball); put(P2.toadIris(), ball, D.m1); const gl = put(P2.toadEyeGlow(), ball, D.m2), lid = put(P2.toadLid(), q); return { e, q, ball, gl, lid }; });
    D.hat = new THREE.Group(); D.hd.add(D.hat); { const h = new THREE.Group(); h.scale.setScalar(1 / BIG); D.hat.add(h); D.pad = h; put(P2.toadHat(), h); const f = new THREE.Group(); f.position.set(70, 1, -30); f.rotation.set(-0.25, 0, -0.35); h.add(f);   /* (NOTES 489) it lies on the pad: it hung a hand above it */ put(P2.lotus(66, 0), f); put(P2.lotusGlow(66), f, D.m2); }
    // the tongue: a rope of it, and the club on the end
    { const N = (D.N = 13), S = (D.S = 8), g = new THREE.BufferGeometry(), ix = [], n = (N + 5) * S, col = new Float32Array(n * 3); D.tp = new THREE.BufferAttribute(new Float32Array(n * 3), 3); D.tn = new THREE.BufferAttribute(new Float32Array(n * 3), 3); D.tp.setUsage(THREE.DynamicDrawUsage); D.tn.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < N + 4; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; ix.push(a, b, a + S, b, b + S, a + S); } for (let i = 0; i < n; i++) { const k = Math.floor(i / S) >= N ? 1 : 0; col.set(k ? [0.9, 0.42, 0.44] : [0.8, 0.3, 0.36], i * 3); } g.setAttribute('position', D.tp); g.setAttribute('normal', D.tn); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(ix); D.tg = new THREE.Mesh(g, toonMaterial({ vcol: true, double: true })); D.tg.frustumCulled = false; D.tg.visible = false; scene.add(D.tg); }
    G.visible = false; loadRig('toad').then((R) => { if (!R || !this.d) return; try { const rg = new Rigged(R); rg.bind(bindMats().L); scene.add(rg.mesh); rg.mesh.visible = false; D.rig = rg; } catch (err) { console.warn('the toad could not be fitted', err); } });
    return D;
  }
  get dressed() { return !!(this.d && this.d.rig); }
  show(on) { const D = this.d; if (!D) return; D.G.visible = D.on = on && !!D.rig; if (D.rig) D.rig.mesh.visible = D.on; if (!D.on) D.tg.visible = false; }
  wear(scene, root, o = {}) {
    const D = this.d || this.dress(scene); if (!D.rig) return false; this.solve(); const W = this.W || (this.W = BONES.map(() => M4())); for (let i = 0; i < W.length; i++) W[i].multiplyMatrices(root, this.bm[i]); D.rig.pose(W);
    for (const m of [D.rig.mesh.material, D.m0, D.tg.material]) { if (o.tint) m.uniforms.uColor.value.setRGB(o.tint[0], o.tint[1], o.tint[2]); const h = m.uniforms.uHurt; if (h) { const g = o.glow; if (o.flash) h.value.set(1, 0.96, 0.86, 0.72); else if (g) h.value.set(g[0], g[1], g[2], -g[3]); else h.value.set(0, 0, 0, 0); } }
    { const u = D.rig.mesh.material.uniforms.uLamp, k = clamp((this.cur.sac[0] - 0.95) / 0.7, 0, 1.3); u.value.set(0, 50.7, 41.8, k * (0.5 + 0.08 * Math.sin((this.B.time || 0) * 11))); D.rig.mesh.material.uniforms.uLampC.value.set(1.5, 0.72, 0.2, 52); }
    D.hd.matrix.copy(W[2]); D.hd.matrixWorldNeedsUpdate = true; const C = this.cur, bl = this.blink < 0.15 ? 1 : 0, lid = Math.max(C.ey[0], bl), sink = C.es[0], at = this.look; _m.copy(W[2]).invert();
    for (const E of D.eyes) { E.q.position.y = 127 - J.neck[1] - sink * 7; E.q.position.z = 47 - J.neck[2] - sink * 4; let x = -0.05, y = E.e * 0.34; if (at) { _p.copy(at).applyMatrix4(_m).sub(E.q.position).normalize(); x = clamp(-Math.asin(clamp(_p.y, -1, 1)), -0.5, 0.6); y = clamp(Math.atan2(_p.x, _p.z), E.e > 0 ? -0.35 : -1, E.e > 0 ? 1 : 0.35); } E.ball.rotation.set(x, y, 0); E.lid.rotation.set(lerp(-0.62, 1.2, clamp(lid, 0, 1)), E.e * 0.2, 0); E.gl.visible = lid < 0.6; }
    D.hat.position.set(0, 145 - J.neck[1] + Math.max(0, this.hat.a) - sink * 3, 34 - J.neck[2]); D.hat.rotation.set(0.15 - this.hat.a * 0.012, 0, 0.1); D.hat.visible = !this.bare;
    this.lick(root); return true;
  }
  // where the end of it is
  tipAt(root, out = V3()) { const C = this.cur, D = C.tg, len = D[0], a = D[1] * D2R, k = this.mouth(root), e = root.elements, sc = Math.hypot(e[0], e[1], e[2]), fx = e[8] / sc, fz = e[10] / sc, d = Math.hypot(fx, fz) || 1, s = Math.sin(a), c = Math.cos(a), ux = (fx * c + fz * s) / d, uz = (fz * c - fx * s) / d, L = len * sc, y0 = e[13], h = D[2]; out.set(k.x + ux * L * lerp(1, 0.42, h), lerp(lerp(k.y, y0 + 74, clamp(len / 330, 0, 1)), k.y - L * 0.72, h), k.z + uz * L * lerp(1, 0.42, h)); return out; }
  lick(root) {
    const D = this.d, len = this.cur.tg[0]; if (len < 3) { D.tg.visible = false; return; } D.tg.visible = true; const a = this.mouth(root), b = this.tipAt(root), N = D.N, S = D.S, sc = BIG, T = this.B.time || 0, p = D.tp.array, n = D.tn.array, back = this.at(3, 0, 6, 8, root), dir = b.clone().sub(a).normalize(), sX = V3(dir.z, 0, -dir.x).normalize(), uY = V3().crossVectors(dir, sX).negate(); if (uY.y < 0) uY.negate(); const far = a.distanceTo(b), hang = this.cur.tg[2], w = clamp(far / 900, 0, 1) * (1 - hang) * 26, c1 = a.clone().lerp(b, 0.5); c1.y += lerp(-18, 40, hang) * sc * 0.4; const q = V3();
    for (let i = 0; i < N + 5; i++) {
      const head = i >= N, u = head ? 1 : i / (N - 1); if (u < 0.12) q.copy(back).lerp(a, u / 0.12); else { const v = (u - 0.12) / 0.88, iv = 1 - v; q.set(iv * iv * a.x + 2 * iv * v * c1.x + v * v * b.x, iv * iv * a.y + 2 * iv * v * c1.y + v * v * b.y, iv * iv * a.z + 2 * iv * v * c1.z + v * v * b.z); q.addScaledVector(sX, Math.sin(v * 9 - T * 40) * w * v * iv); }
      let r = lerp(9, 5.4, u) * sc * (1 + 1.25 * clamp(1 - u / 0.3, 0, 1) ** 2), ry = r * 0.62;   /* (NOTES 558) broad where it comes out of the one in his mouth */ if (head) { const k = i - N, R = [6, 13, 15, 10, 0.4][k] * sc, z = [-9, -3, 6, 13, 16][k] * sc; q.addScaledVector(dir, z); r = R; ry = R * 0.6; }
      for (let j = 0; j < S; j++) { const t = j / S * 6.2832, cx = Math.cos(t), sy = Math.sin(t), o = (i * S + j) * 3; p[o] = q.x + sX.x * cx * r + uY.x * sy * ry; p[o + 1] = q.y + sX.y * cx * r + uY.y * sy * ry; p[o + 2] = q.z + sX.z * cx * r + uY.z * sy * ry; n[o] = sX.x * cx + uY.x * sy; n[o + 1] = sX.y * cx + uY.y * sy; n[o + 2] = sX.z * cx + uY.z * sy; }
    }
    D.tp.needsUpdate = D.tn.needsUpdate = true;
  }
  undress() { const D = this.d; if (!D) return; this.d = null; D.G.removeFromParent(); D.tg.removeFromParent(); D.tg.geometry.dispose(); if (D.rig) { D.rig.mesh.removeFromParent(); D.rig.dispose(); } for (const m of [D.m0, D.m1, D.m2, D.tg.material]) m.dispose(); }
}
void TW; void _q; void _s;

// ================================================================== the fight
const WET = [0.7, 0.86, 0.72], GREEN = [0.72, 1, 0.34], rule = (E) => (E.game.descent && E.game.descent.rule) || null, SPLASH = 5;
const splash = (E, at, k) => { const R = rule(E); if (R && R.splash) R.splash(at, k); else E.game.fx.dust(at, [0.5, 0.44, 0.34], 200 * k); };
// carried through the air, or along on his belly: nothing small is in his way
const carry = (E, x, z) => { const G = E.game, y = (G.groundZ ? G.groundZ(x, z) : G.zoneZ(x, z)) + E.half; E.collides = false; E.pos.set(x, y, z); E.vel.set(0, 0, 0); E.stop(); };
const setDown = (E) => { E.collides = true; E.airUp = false; E.stop(); };
// where he may come down: on the floor of the pool, not in what is round it
const stand = (E, p) => { const R = rule(E); return R && R.stand ? R.stand(p) : p; };
const inLine = (E, P, d, r, w) => { const x = P.pos.x - E.pos.x, z = P.pos.z - E.pos.z, f = x * d.x + z * d.z; return f > 60 && f < r && Math.abs(x * d.z - z * d.x) < w && P.pos.y < E.feet().y + 420; };
const LASH = 0.72, REACH = TL * BIG + 160;
// where he is going to come down: where you will be by then, on the floor of the pool, not more than so far off. k: how much of the way the place moves there now (1 at first)
const landing = (E, S, P, t, k = 1) => { const to = ahead(E, P, t, 0.8, 760), d = V3(to.x - S.a.x, 0, to.z - S.a.z), L = d.length(); if (L > 1950) d.multiplyScalar(1950 / L); const q = stand(E, V3(S.a.x + d.x, 0, S.a.z + d.z)); if (k >= 1 || !S.b) S.b = V3(q.x, 0, q.z); else { S.b.x += (q.x - S.b.x) * k; S.b.z += (q.z - S.b.z) * k; } S.d = flat(V3(S.b.x - S.a.x + 0.01, 0, S.b.z - S.a.z)); };
// one of the toadstools off his back, thrown to land by somebody in tm seconds, r from where he will be by then
const stool = (E, P, i, tm, rad, r) => {
  const G = E.game, v = P.vel || V3(), a = i * 2.4 + Math.random(), at = ground(E, V3(P.pos.x + v.x * tm * 0.82 + Math.cos(a) * r, 0, P.pos.z + v.z * tm * 0.82 + Math.sin(a) * r)), from = E.feet().add(V3(frandRange(-90, 90), 470, frandRange(-90, 90)));
  blow(E, at, rad, tm, 0.8, GREEN, 0, 6); G.projectiles.spawn({ hostile: true, pos: from, vel: V3((at.x - from.x) / tm, (at.y + 20 - from.y) / tm + 0.5 * 1700 * tm, (at.z - from.z) / tm), gravity: 1700, damage: 0, splash: 0, life: tm + 0.05, kind: 'Orb', color: [0.86, 0.34, 0.18], radius: 34 }); G.audio.playAt('S_Spit', from, 0.8, frandRange(0.7, 0.9));
};
export const TOAD_MOVES = {
  // the tongue, straight out along a line. Whoever it gets comes back with it, and he is already up on his hind legs
  // (NOTES 547) he was the easiest of them all: whatever he did, he did to where you had been a second before. Now he turns with you with his
  // mouth shut, leads you, and may wait; out it comes two, three, four times running; and a leap bends after you till he is over the top of it
  ToadLash(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); if (S.st === undefined) { S.st = 0; S.n = 1; S.most = 1 + ph; }
    if (!S.out) {
      const q = T - S.st, t = drawn(S, q, 0.58, LASH, [0.58, 0.54, 0.5][ph - 1], S.n > 1 ? 0.5 : 1); E.act = { n: 'lash', t: q < S.th ? Math.min(t, LASH - 0.005) : LASH, v: drawRate(S, q) };
      if (!S.on) { S.d = toward(E, foe(E), S.th - q, 0.85); face(E, S.d, 3000); if (!S.sd) { S.sd = true; G.audio.playAt('S_Groan1', E.pos, 0.9, 1.3); } if (q >= S.tm) { S.on = true; for (let i = 0; i < 9; i++) blow(E, E.pos.clone().addScaledVector(S.d, 330 + i * 150), 92, S.th - q, 0, WET); } }
      if (q < S.th) return; S.out = T; S.hit = near(E).some((P) => inLine(E, P, S.d, REACH, 118)); G.audio.playAt('S_SwingBig', E.pos, 1.2, 1.5); return;
    }
    const q = T - S.out; if (q < 0.12) { E.act = { n: 'lash', t: LASH + q }; return; } E.act = { n: 'lash2', t: q - 0.12 };
    if (S.hit) { if (q > 0.68) { E.ownNext = 'ToadFlop'; E.bossTimer = 0; C.done(); } return; }
    if (!S.mud) { S.mud = true; splash(E, E.pos.clone().addScaledVector(S.d, REACH - 120), 1.2); }
    if (S.n < S.most && q > 0.44) { S.n++; S.st = T - 0.2; S.th = undefined; S.on = S.out = S.mud = S.sd = false; return; } if (q > 0.74) C.done();
  },
  // up, and down on top of where you will be. Once or twice; then twice; then three times running
  ToadLeap(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; S.most = ph > 1 ? ph : Math.random() < 0.45 ? 2 : 1; } const t = T - S.st, land = LEAP_UP + LEAP_T, warn = [0.64, 0.6, 0.56][ph - 1]; E.act = { n: 'leap', t };
    const L = near(E), P = L[S.n % Math.max(1, L.length)] || G.player;
    if (!S.on) { face(E, flat(C.To), 3000); if (t > LEAP_UP - 0.14) { S.on = true; S.a = E.pos.clone(); landing(E, S, P, land - t); G.audio.playAt('S_Groan1', E.pos, 1, 0.9); } else { E.stop(); return; } }
    if (!S.mk) { landing(E, S, P, land - t, 1 - Math.exp(-dt * 7)); face(E, S.d, 4000); if (t >= land - warn) { S.mk = true; blow(E, S.b, 415, land - t, 1.15, AMBER, 0, SPLASH); } }
    if (S.mk) face(E, flat(C.To), 3000);   // (NOTES 555) where he comes down is settled: on the way there he turns to where you are now, and he does not land with his back to you
    if (t > LEAP_UP && !S.up) { S.up = true; G.audio.playAt('S_SwingBig', E.pos, 1.2, 0.6); splash(E, E.pos, 1.8); } const u = clamp((t - LEAP_UP) / LEAP_T, 0, 1); if (u > 0 && u < 1) { carry(E, lerp(S.a.x, S.b.x, u), lerp(S.a.z, S.b.z, u)); E.airUp = true; } else setDown(E);
    if (u >= 1 && !S.hit) { S.hit = true; const p = E.feet(); G.audio.playAt('S_Slam', p, 1.4, 0.45); G.shakeAt(p, 1100); const R = rule(E); if (R && R.landed) R.landed(E); for (let i = 0; i < 2 + ph; i++) stool(E, L[i % Math.max(1, L.length)] || P, i, 0.85, 175, i ? frandRange(200, 480) : 0); }
    if (S.n < S.most - 1 && t > land + 0.3) { S.n++; S.st = T - 0.06; S.on = S.up = S.hit = S.mk = false; return; } if (t > land + 0.6) { if (Math.hypot(C.To.x, C.To.z) < 720 && Math.random() < 0.55) { E.ownNext = 'ToadFlop'; E.bossTimer = 0.05; } C.done(); }
  },
  // he goes up, and he comes down
  ToadFlop(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, t = drawn(S, T, 0.56, 0.69, [0.6, 0.56, 0.52][ph - 1], 0.8); E.act = { n: 'flop', t, v: drawRate(S, T) }; E.stop();
    if (!S.on) { S.d = toward(E, foe(E), S.th - T, 0.6); face(E, S.d, 3000); if (!S.sd) { S.sd = true; G.audio.playAt('S_Groan1', E.pos, 1, 0.8); } if (T >= S.tm) { S.on = true; blow(E, E.pos.clone().addScaledVector(S.d, 340), 440, S.th - T, 1.2, AMBER, 0, SPLASH); } }
    if (!S.hit && T >= S.th) { S.hit = true; G.audio.playAt('S_Slam', E.pos, 1.3, 0.5); G.shakeAt(E.pos, 900); } if (T > S.th + 0.7) C.done();
  },
  // three croaks, and the water is full of them. Put enough into that throat while it is up and it goes down the wrong way
  ToadCroak(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.act = { n: 'croak', t: T }; E.stop(); E.aimAt = null; if (!S.on) { S.on = true; S.h = E.health; S.k = 0; }
    if (S.h - E.health > E.maxHealth * 0.085) { say(E, 'CHOKED'); G.audio.playAt('S_Gib', E.pos, 1.2, 0.6); C.done(); E.ownNext = 'ToadLeap'; E.bossTimer = 0.3; return; }
    if (S.k < 3 && T > S.k * 0.95 + 0.66) { S.k++; G.audio.playAt('S_BossRoar', E.pos, 1, 0.62 + 0.04 * S.k); G.audio.playAt('S_Tide', E.pos, 0.7, 0.6); G.shakeAt(E.pos, 520); const n = 2 + ph, R = rule(E), W = DATA_LEAPERS(G); for (let i = 0; i < n; i++) { const at = (R && R.spot && R.spot(650, 1700)) || G.findFreeLocationNear(E.pos, 500, 1200); if (!at) continue; const Q = G.spawnEnemy(W[(i + S.k) % W.length] ?? E.boss.minion, at.clone().add(V3(0, 90, 0)), false, -1, 1, 0.7, 0, false); if (Q) { Q.frenzyT = 5; if (R && R.born) R.born(Q); } } }
    if (T > 3.2) C.done();
  },
  // his toadstools, all at once: a ring of marks round everybody
  ToadShake(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.act = { n: 'shake', t: T }; E.stop(); if (!S.on) { S.on = true; S.i = 0; G.audio.playAt('S_Chain', E.pos, 0.8, 0.5); } const n = 7 + ph * 2;
    if (S.i < n && T > 0.44 + S.i * 0.075) { const L = near(E), i = S.i++; stool(E, L[i % Math.max(1, L.length)] || G.player, i, 1.1, 205, i < L.length ? 0 : i % 4 ? frandRange(230, 580) : frandRange(0, 180)); }
    if (T > 1.8) C.done();
  },
  // you are behind him, and he knows
  ToadKick(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'kick', t: T }; E.stop(); if (!S.on) { S.on = true; S.d = facing(E).negate(); E.aimAt = E.pos.clone().addScaledVector(S.d, -3000); const g = nextGid(); blow(E, E.pos.clone().addScaledVector(S.d, 470), 270, 0.42, 1.1, AMBER, g, SPLASH); blow(E, E.pos.clone().addScaledVector(S.d, 800), 220, 0.46, 0.9, AMBER, g, SPLASH); }
    if (!S.hit && T > 0.36) { S.hit = true; G.audio.playAt('S_SwingBig', E.pos, 1.3, 0.8); G.shakeAt(E.pos, 420); } if (T > 1) C.done();
  },
  // down on his belly and across the pool with you in front of him. If it carries him out over the edge he comes straight back up out of it
  ToadSlide(E, dt, C, S) {
    const T = E.bossT, G = E.game, W = 0.8, FAST = 2350, T0 = S.st || 0; if (!S.go) { E.stop(); E.act = { n: 'slide0', t: T - T0 }; if (T - T0 < W - 0.34 || !S.d) { S.d = toward(E, foe(E), 0.3 + Math.min(0.5, C.To.length() / 2400), 0.8); face(E, S.d, 4000); } else if (!S.mk) { S.mk = true; for (let i = 0; i < 8; i++) blow(E, E.pos.clone().addScaledVector(S.d, 300 + i * 260), 215, 0.3 + i * 0.1, 0, AMBER); G.audio.playAt('S_Tide', E.pos, 1, 1.2); }
      if (T - T0 > W) { S.go = T; S.who = new Set(); S.from = E.pos.clone(); G.audio.playAt('S_Dash', E.pos, 1.3, 0.5); splash(E, E.pos, 2); } return; }
    const q = T - S.go, R = rule(E); if (!S.end) {
      E.act = { n: 'slide', t: q }; const v = FAST * clamp(0.35 + q / 0.14, 0, 1) * (q > 0.72 ? Math.max(0.25, 1 - (q - 0.72) / 0.4) : 1), x = E.pos.x + S.d.x * v * dt, z = E.pos.z + S.d.z * v * dt, deep = R && R.depth ? R.depth({ x, z }) > 150 : false; if (!R || !R.solidAt || !R.solidAt(x, z)) carry(E, x, z); else S.end = T; E.airUp = true; if ((S.w = (S.w || 0) - dt) <= 0) { S.w = 0.07; splash(E, E.pos.clone().addScaledVector(S.d, 200), 1.1); }
      for (const P of near(E)) { if (S.who.has(P)) continue; const dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, f = dx * S.d.x + dz * S.d.z, r = dx * S.d.z - dz * S.d.x; if (f > -260 && f < 420 && Math.abs(r) < 262 && P.pos.y - 90 < E.feet().y + 260) { S.who.add(P); P.receiveDamage(E.attackDamage * 1.05, E, true); if (P.applyKnockback) P.applyKnockback(V3(S.d.x * 620 + S.d.z * Math.sign(r || 1) * 760, 520, S.d.z * 620 - S.d.x * Math.sign(r || 1) * 760)); G.audio.playAt('S_Slam', P.pos, 1, 0.8); } }
      if (deep) { S.end = T; S.sunk = true; } else if (q > 1.1) S.end = T; return; }
    setDown(E); const z = T - S.end; E.act = { n: 'slide1', t: z }; if (z > 0.3 && !S.sunk && (E.phase || 1) > 2 && !S.again) { S.again = true; S.st = T - 0.18; S.go = S.end = S.mk = S.d = null; return; } if (z > (S.sunk ? 0.3 : 0.5)) { E.ownNext = S.sunk || C.To.length() > 900 ? 'ToadLeap' : null; if (E.ownNext) E.bossTimer = 0.1; C.done(); }
  },
  // three of his own down his throat, and back out at you
  ToadGulp(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); if (!S.on) { S.on = true; S.i = 0; S.n = 0; S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 3000); }
    if (!S.spit) { S.d = veer(S.d, C.To, dt * 1.1); E.aimAt = E.pos.clone().addScaledVector(S.d, 3000); E.act = { n: 'gulp', t: T }; const Y = [-32, 27, -8]; if (S.i < 3 && T > 0.3 + S.i * 0.42) { const a = Y[S.i++] * D2R, d = V3(S.d.x * Math.cos(a) + S.d.z * Math.sin(a), 0, S.d.z * Math.cos(a) - S.d.x * Math.sin(a)); G.audio.playAt('S_SwingBig', E.pos, 0.9, 1.7); let q = 0; for (const K of G.enemies) { if (q > 1 || K.dead || K === E || K.isBoss || K.ai === 'Flyer') continue; const x = K.pos.x - E.pos.x, z = K.pos.z - E.pos.z, f = x * d.x + z * d.z; if (f > 40 && f < 980 && Math.abs(x * d.z - z * d.x) < 190) { q++; S.n++; K.lastHitExplosive = true; K.noPay = true; K.takeHit(1e9, K.pos, d.clone().negate(), false); } } G.audio.playAt('S_Gib', E.pos, 0.8, 0.7); } if (T > 1.5) { S.spit = T; S.k = 0; } return; }
    const q = T - S.spit, n = Math.min(5, 3 + ph); E.act = { n: 'spit', t: q }; if (S.k < n && q > 0.27 + S.k * 0.3) { const L = near(E), P = L[S.k % Math.max(1, L.length)] || G.player, v = P.vel || V3(), i = S.k++, at = ground(E, V3(P.pos.x + v.x * (i % 2 ? 0.78 : 0.5) + frandRange(-60, 60), 0, P.pos.z + v.z * (i % 2 ? 0.78 : 0.5) + frandRange(-60, 60))), from = E.feet().addScaledVector(S.d, 270).add(V3(0, 300, 0)), tm = 0.85; G.audio.playAt('S_Spit', from, 1.2, 0.5); G.projectiles.spawn({ hostile: true, pos: from, vel: V3((at.x - from.x) / tm, (at.y + 30 - from.y) / tm + 0.5 * 1500 * tm, (at.z - from.z) / tm), gravity: 1500, damage: 0, splash: 0, life: tm + 0.05, kind: 'Orb', color: [0.5, 0.62, 0.26], radius: 46 }); blow(E, at, 235, tm, 0.85, GREEN, 0, 6); void i; }
    if (!S.turn && q > 0.2) { S.turn = true; } S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 3000); if (q > 2.1) C.done();
  },
};
let LP = null; const DATA_LEAPERS = (G) => LP || (LP = [G.enemyOfAI('Leaper'), G.enemyOfAI('Leaper'), G.enemyOfAI('Walker')].filter((i) => i >= 0));
export function toadPick(E, dist, ph, kids, add) {
  const close = dist < 640, far = dist > 1350, f = facing(E), P = E.game.net.targetOf(E), d = P ? flat(P.pos.clone().sub(E.pos)) : f, back = f.x * d.x + f.z * d.z < -0.25; if (back && close) { add('ToadKick', 6); add('ToadLeap', 1.4); return; }
  add('ToadFlop', close ? 3.2 : 0); add('ToadLash', close ? 0.7 : far ? 1.4 : 3); add('ToadLeap', far ? 3.4 : close ? 1.4 : 2); add('ToadCroak', kids < 12 && !(E.knockAt > E.game.time) ? 2.2 : 0); add('ToadShake', close ? 0.8 : 2); add('ToadGulp', kids > 2 ? (close ? 0.8 : 1.8) : 0.4); if (ph > 1) add('ToadSlide', close ? 1 : 2.8);
}
// what of a hit he feels
export function toadHit(E, dmg, dir, role) {
  const B = E.puppet, up = B && B.actor && B.actor.cur ? B.actor.cur.sac[0] : 0.6, T = E.game.time; if (role === 'Throat') { if (up > 1.15) E.hitMark = 'crit'; return dmg * (up > 1.15 ? 1.65 : 1.2); }
  if (E.exposedT > 0 || E.tongued > T) return dmg * 1.1; if (role === 'Jaw' || role === 'Head') return dmg; if (!role) return dmg * 0.85; if (role === 'Body' || role === 'Rump') { E.hitMark = 'shield'; return dmg * 0.65; } return dmg * 0.85;
}
// every machine, every frame: the light in his throat, and its own player on the end of his tongue
export function toadTick(E, dt) {
  const B = E.puppet, Q = B && B.actor; if (!Q || !Q.isToad || !B.feet || E.dead) return; if (!E.remote && E.bossAttack < 0 && E.collides === false) setDown(E); const G = E.game, P = G.player, a = E.act; Q.look = P.eye ? P.eye() : P.pos;
  if (a && a.n === 'lash' && a.t >= LASH && !E.licked) { E.licked = true; const y = B.yaw3, d = V3(Math.sin(y), 0, Math.cos(y)); if (!P.dead && inLine(E, P, d, REACH, 105)) { const L = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z), v = Math.min(2700, 260 + Math.max(0, L - 420) * 1.42); P.receiveDamage(E.attackDamage * 0.5, E, true); if (P.applyKnockback) P.applyKnockback(V3(-d.x * v, 330, -d.z * v)); G.audio.playAt('S_Splat', P.pos, 1, 0.7); G.shakeAt(P.pos, 320); } } else if (!a || a.n !== 'lash' || a.t < LASH - 0.1) E.licked = false;
  // he is a wall of toad: you do not walk into him
  if (!P.dead && Q.cur.rt[2] < 34) { const dx = P.pos.x - B.feet.x, dz = P.pos.z - B.feet.z, r = Math.hypot(dx, dz) || 1, R0 = 236; if (r < R0 && P.pos.y - 90 < B.feet.y + 380) { const k = Math.min(R0 - r, 900 * dt) / r; P.pos.x += dx * k; P.pos.z += dz * k; } }
  if (a && a.n === 'enter' && a.t < 2) { const R = rule(E); if (R && R.toadYaw !== undefined) B.yaw3 = R.toadYaw; }
  { const k = Q.cur.sac[0]; if (k > 0.85 && Q.dressed) { Q.throat(B.rootMatrix(), _p); G.fx.halo(_p, [1, 0.72, 0.3], 330 * (k - 0.75)); } }
}
