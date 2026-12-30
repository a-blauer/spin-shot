// (NOTES 577) Skarn, the goblin chief, on the back of his wolf: how he moves. His body is one whole shape on 23 bones (tools/blender/gob_skarn.py); here is where the bones go.
//
// He sits in the saddle, which is a place on the wolf (wolf.js SEAT), and everything he does is written in his own frame from there: hips, back, head, where each hand is and which way what it holds points.
// Elbows and knees follow from that. A move is a list of positions with their times (A); between two of them everything goes on a smooth curve, and then it has a weight and comes a little late (alive.js).
//   hp  his seat in the saddle: x y z, pitch yaw roll        tr  his back: pitch yaw roll       hd  his head: pitch yaw roll      jw  his jaw
//   cl  the hand with the cleaver: x y z                      cd  the way the cleaver points: round (0 ahead, 90 to his left, 180 behind), up, and its turn about itself
//   fr  the other hand: x y z                                 fd  the way its fist lies: round, up                                on  how much that hand is on the horn of the saddle
//   ft  his feet: 1 in the stirrups, 0 where fl and fb say    fl fb  left and right foot: x y z
//   tw  how far his back turns to whoever he looks at (0..1)
// Degrees; lengths are his own (164 from his soles to the top of his helmet). +x is his left, +z ahead.
import * as THREE from 'three';
import { FOLK, NB } from './folk.js';
import { Gait } from './folk_moves.js';
import { Alive, follow } from './alive.js';
import { Sure } from './limbs.js';

const D2R = Math.PI / 180, R2D = 180 / Math.PI, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(sin(a), cos(a));
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const KS = 0.72;                                    // how big he is next to his wolf
export const SIT = V3(0, 43, -3);                          // the place under him that is on the saddle
const HORN = V3(-4, 69, 28), STIR = [V3(45.5, 25, 5), V3(-45.5, 25, 5)];
// his joints as they were carved
const HIPS = V3(0, 56, -3), SPINE = V3(0, 77.3, -1.4), HEAD = V3(0, 108, 6), JAW = V3(0, 113, 10), EAR = [20.4, 125.9], RAG = V3(0, 56, -3), CAPE = V3(0, 103, -2.2);
const ARM = [[V3(28, 95, 0), V3(42, 72, -6), V3(42, 50, 12)], [V3(-28, 95, 0), V3(-42, 73, -4), V3(-41, 53, 13)]], LEG = [[V3(11, 47, -3), V3(18, 28, 8), V3(16, 10, -3)], [V3(-11, 47, -3), V3(-18, 28, 8), V3(-16, 10, -3)]];
export const HAFT = [V3(0.02, 0.22, 0.97).normalize(), V3(1, 0.05, 0.2).normalize()];
const off = (J) => { const d = J[2].clone().sub(J[0]).normalize(), n = J[1].clone().sub(J[0]); return n.addScaledVector(d, -n.dot(d)).normalize(); }, AN = ARM.map(off), LN = LEG.map(off), L = (J) => [J[0].distanceTo(J[1]), J[1].distanceTo(J[2])], AL = ARM.map(L), LL = LEG.map(L);
export const LOW = ARM.map((J) => J[2].clone().sub(J[1]).normalize());
const CHS = ['hp', 'tr', 'hd', 'jw', 'cl', 'cd', 'fr', 'fd', 'on', 'ft', 'fl', 'fb', 'tw'];
const SIT0 = { hp: [0, 0, 0, 0, 0, 0], tr: [6, 0, 0], hd: [-3, 0, 0], jw: [4], cl: [47, 66, 18], cd: [24, 58, 0], fr: [-36, 74, 26], fd: [70, 8], on: [1], ft: [1], fl: [45, 25, 5], fb: [-45, 25, 5], tw: [0.25] };
const RUN0 = { hp: [0, 0, 3, 9, 0, 0], tr: [20, 0, 0], hd: [-16, 0, 0], jw: [12], cl: [50, 68, -16], cd: [150, 14, 0], fr: [-36, 74, 26], fd: [70, 8], on: [1], ft: [1], fl: [45, 25, 5], fb: [-45, 25, 5], tw: [0.3] };
// ---------------------------------------------------------------- what he does: [time, { ... }, how it gets there: i starts slowly, o ends slowly, b goes past it and back]. {} is how he sits anyway
export const A = {
  // the cleaver out over the wolf's ears, at you: it is about to jump
  point: [[0, {}], [0.22, { hp: [0, 3, 4, 10, 0, 0], tr: [18, -10, 0], hd: [-16, 0, 0], jw: [20], cl: [26, 98, 50], cd: [-4, 10, 0], tw: [0.6] }, 'b'], [0.62, { hp: [0, 3, 5, 12, 0, 0], tr: [22, -12, 0], hd: [-18, 0, 0], jw: [26], cl: [24, 97, 53], cd: [-4, 6, 0], tw: [0.6] }], [9, { hp: [0, 3, 5, 12, 0, 0], tr: [22, -12, 0], hd: [-18, 0, 0], jw: [26], cl: [24, 97, 53], cd: [-4, 6, 0], tw: [0.6] }]],
  // and off it goes: he is thrown back, up out of the saddle, the cleaver over his head
  fly: [[0, {}], [0.10, { hp: [0, 2, -4, -8, 0, 0], tr: [-20, 0, 0], hd: [4, 0, 0], jw: [32], cl: [36, 118, -16], cd: [170, 62, 0] }, 'o'], [0.34, { hp: [0, 7, -3, -6, 0, 0], tr: [-14, 8, 0], hd: [-6, 0, 0], jw: [36], cl: [30, 134, -8], cd: [178, 46, 0] }], [0.62, { hp: [0, 6, 1, 4, 0, 0], tr: [-6, 6, 0], hd: [-10, 0, 0], jw: [38], cl: [28, 134, 2], cd: [180, 66, 0] }], [9, { hp: [0, 6, 1, 4, 0, 0], tr: [-6, 6, 0], hd: [-10, 0, 0], jw: [38], cl: [28, 134, 2], cd: [180, 66, 0] }]],
  // down: he folds over the horn of the saddle, and the cleaver comes down beside the wolf's neck
  slam: [[0, { tr: [4, 6, 0], cl: [28, 130, 22], cd: [0, 70, 0], jw: [38] }], [0.08, { hp: [0, -3, 5, 16, 0, 0], tr: [40, -12, 0], hd: [-26, 6, 0], jw: [34], cl: [40, 62, 46], cd: [6, -28, 0] }, 'o'], [0.26, { hp: [0, -2, 4, 14, 0, 0], tr: [36, -10, 0], hd: [-24, 4, 0], jw: [18], cl: [41, 62, 44], cd: [8, -24, 0] }], [0.6, {}]],
  // he holds on while the wolf bites and pulls
  brace: [[0, {}], [0.2, { hp: [0, 0, -4, -8, 0, 0], tr: [-8, 6, 0], hd: [0, 0, 0], jw: [14], cl: [48, 84, -4], cd: [60, 60, 0] }], [0.36, { hp: [0, -1, 5, 14, 0, 0], tr: [28, -8, 0], hd: [-20, 0, 0], jw: [30], cl: [50, 70, 24], cd: [40, 30, 0] }, 'o'], [0.8, {}]],
  // on his left: back behind him, and round, low, his whole arm out
  cutL: [[0, {}], [0.20, { hp: [0, 1, 0, 4, 10, -6], tr: [6, 34, -12], hd: [-6, 10, 8], jw: [16], cl: [56, 84, -30], cd: [176, 18, 0], on: [1] }], [0.31, { hp: [4, 0, 1, 6, 0, -12], tr: [16, 12, -24], hd: [-14, 8, 14], jw: [36], cl: [70, 62, 6], cd: [98, -16, 0] }, 'i'], [0.42, { hp: [2, 0, 3, 8, -8, -6], tr: [20, -30, -12], hd: [-16, 20, 8], jw: [34], cl: [38, 72, 50], cd: [10, 2, 0] }], [0.58, { tr: [16, -26, -6], hd: [-12, 16, 4], jw: [18], cl: [26, 84, 48], cd: [-20, 22, 0] }], [0.86, {}]],
  // on his right: up over the wolf's neck, and down across it
  cutR: [[0, {}], [0.20, { hp: [0, 2, 0, 2, 8, 6], tr: [-8, 30, 8], hd: [-4, -12, -6], jw: [16], cl: [44, 122, 2], cd: [130, 58, 0], on: [0.6] }], [0.32, { hp: [-3, 1, 2, 8, -10, 12], tr: [18, -22, 22], hd: [-14, -6, -12], jw: [36], cl: [-4, 92, 48], cd: [-52, 14, 0], on: [0.3] }, 'i'], [0.42, { hp: [-3, 0, 3, 10, -14, 10], tr: [28, -40, 20], hd: [-18, 6, -10], jw: [32], cl: [-24, 66, 40], cd: [-104, -22, 0], on: [0.2] }], [0.58, { tr: [22, -32, 12], hd: [-14, 6, -6], jw: [18], cl: [-16, 74, 42], cd: [-90, 6, 0], on: [0.6] }], [0.90, {}]],
  // a hatchet from his back, behind his ear, and away
  throw: [[0, {}], [0.13, { tr: [2, -10, -4], hd: [-6, 8, 0], fr: [-24, 116, -22], fd: [160, 60], on: [0], jw: [10], tw: [1], cl: [48, 72, 14], cd: [40, 40, 0] }], [0.25, { hp: [0, 1, -1, -2, -8, 0], tr: [-10, -30, 6], hd: [-2, 24, 0], fr: [-48, 128, -16], fd: [150, 30], on: [0], jw: [18], tw: [1], cl: [44, 86, 30], cd: [10, 34, 0] }], [0.35, { hp: [0, 1, 2, 6, 8, 0], tr: [18, 24, -8], hd: [-12, -18, 0], fr: [-16, 108, 52], fd: [20, 40], on: [0], jw: [34], tw: [1], cl: [52, 74, -8], cd: [110, 24, 0] }, 'i'], [0.45, { hp: [0, 0, 2, 6, 8, 0], tr: [24, 30, -8], hd: [-14, -20, 0], fr: [4, 72, 46], fd: [0, -30], on: [0], jw: [24], tw: [1], cl: [54, 70, -14], cd: [130, 20, 0] }], [0.62, { tw: [1], on: [0] }]],
  // the horn: up to his lips, a deep breath, and all of it out
  horn: [[0, {}], [0.30, { tr: [-10, 0, 0], hd: [-8, 0, 0], fr: [-14, 104, 40], fd: [0, 10], on: [0], cl: [56, 84, 10], cd: [70, 50, 0], jw: [8] }], [0.48, { hp: [0, 0, -2, -4, 0, 0], tr: [-18, 0, 0], hd: [-14, 0, 0], fr: [-7, 113, 40], fd: [0, 26], on: [0], cl: [60, 92, 6], cd: [80, 58, 0], jw: [2] }], [0.62, { hp: [0, 1, 1, 2, 0, 0], tr: [-6, 0, 0], hd: [-26, 0, 0], fr: [-7, 114, 40], fd: [0, 40], on: [0], cl: [64, 100, 8], cd: [84, 62, 0], jw: [2] }, 'b'], [1.45, { hp: [0, 1, 2, 4, 0, 0], tr: [2, 0, 0], hd: [-30, 0, 0], fr: [-7, 113, 41], fd: [0, 42], on: [0], cl: [62, 98, 10], cd: [80, 60, 0], jw: [2] }], [1.75, {}]],
  // a bomb out of the bag behind him, over his shoulder
  drop: [[0, {}], [0.14, { tr: [0, -34, 6], hd: [0, 10, 0], fr: [-46, 62, -22], fd: [90, 0], on: [0], jw: [10], tw: [0] }], [0.28, { tr: [-4, -20, 4], hd: [-4, 0, 0], fr: [-44, 124, 4], fd: [90, 20], on: [0], jw: [26], tw: [0] }], [0.40, { hp: [0, 1, 0, 2, 0, 0], tr: [8, -30, 6], hd: [2, -24, 0], fr: [-50, 108, -44], fd: [140, 10], on: [0], jw: [36], tw: [0] }, 'i'], [0.60, {}]],
  // a bone, for the wolf to see; and there it goes
  bone: [[0, {}], [0.26, { tr: [-4, -20, 4], hd: [6, 6, 0], fr: [-46, 60, -20], fd: [90, 0], on: [0], jw: [10] }], [0.48, { hp: [0, 2, 0, 0, 0, 0], tr: [-8, 0, 0], hd: [4, 0, 0], fr: [-34, 138, 22], fd: [90, 10], on: [0], jw: [24], tw: [0.5] }, 'b'], [0.60, { hp: [0, 2, 0, 0, 0, 2], tr: [-8, 6, 3], hd: [4, 0, 4], fr: [-24, 140, 26], fd: [70, 24], on: [0], jw: [30], tw: [0.6] }], [0.72, { hp: [0, 2, 0, 0, 0, -2], tr: [-8, -6, -3], hd: [4, 0, -4], fr: [-42, 138, 22], fd: [110, -4], on: [0], jw: [24], tw: [0.8] }], [0.90, { hp: [0, 2, -2, -4, -8, 0], tr: [-20, -30, 6], hd: [2, 26, 0], fr: [-48, 130, -26], fd: [150, 20], on: [0], jw: [18], tw: [1] }], [1.02, { hp: [0, 2, 3, 8, 8, 0], tr: [22, 26, -6], hd: [-16, -20, 0], fr: [-12, 112, 54], fd: [20, 30], on: [0], jw: [38], tw: [1] }, 'i'], [1.16, { tr: [26, 28, -6], hd: [-18, -22, 0], fr: [6, 78, 46], fd: [0, -20], on: [0], jw: [34], tw: [1] }], [1.45, {}]],
  // the wolf has seen it: both hands on the horn, and hold on
  cling: [[0, {}], [0.12, { hp: [0, 6, -8, -14, 0, 0], tr: [-32, 0, 0], hd: [22, 0, 0], jw: [38], cl: [54, 112, -20], cd: [150, 50, 0], ft: [0.4], fl: [40, 34, 30], fb: [-40, 34, 30] }, 'o'], [0.42, { hp: [0, 2, 4, 12, 0, 0], tr: [34, 0, 0], hd: [-22, 0, 0], jw: [30], cl: [30, 74, 38], cd: [30, 40, 0] }], [9, { hp: [0, 2, 4, 12, 0, 0], tr: [34, 0, 0], hd: [-22, 0, 0], jw: [30], cl: [30, 74, 38], cd: [30, 40, 0] }]],
  // shaken: the wolf has the bone and will not let go of it
  rattle: [[0, { on: [1], jw: [30], tr: [10, 0, 0], cl: [56, 104, 0], cd: [80, 60, 0] }], [9, { on: [1], jw: [30], tr: [10, 0, 0], cl: [56, 104, 0], cd: [80, 60, 0] }]],
  // behind the wolf by one foot, on his back
  drag: [[0, { ft: [0], fl: [16, 12, 2], fb: [-34, 30, 16], jw: [38], tr: [-10, 0, 0], hd: [18, 0, 0], cl: [58, 120, 8], cd: [60, 40, 0], fr: [-54, 122, 6], fd: [90, 30], on: [0], tw: [0], hp: [0, 0, 0, 0, 0, 0] }], [99, { ft: [0], fl: [16, 12, 2], fb: [-34, 30, 16], jw: [38], tr: [-10, 0, 0], hd: [18, 0, 0], cl: [58, 120, 8], cd: [60, 40, 0], fr: [-54, 122, 6], fd: [90, 30], on: [0], tw: [0], hp: [0, 0, 0, 0, 0, 0] }]],
  // up again, hand over hand
  climb: [[0, { ft: [0], fl: [16, 12, 2], fb: [-30, 26, 14], jw: [30], tr: [30, 0, 0], hd: [-20, 0, 0], cl: [40, 112, 34], cd: [30, 40, 0], fr: [-22, 120, 40], fd: [80, 10], on: [0], tw: [0] }], [0.22, { ft: [0], fl: [20, 14, 12], fb: [-34, 34, 24], jw: [24], tr: [34, 0, 0], hd: [-22, 0, 0], cl: [48, 92, 30], cd: [40, 50, 0], fr: [-10, 90, 40], fd: [80, 0], on: [0.5], tw: [0] }], [0.55, { ft: [0.7], hp: [0, 5, 0, 0, 0, 0], tr: [12, 0, 0], hd: [-6, 0, 0], jw: [18], cl: [52, 96, 6], cd: [80, 60, 0], on: [1] }], [0.85, {}]],
  // on his feet in the stirrups, cleaver and fist in the air
  roar: [[0, {}], [0.28, { hp: [0, 0, 0, 8, 0, 0], tr: [26, 0, 0], hd: [6, 0, 0], jw: [8], cl: [44, 66, 34], cd: [0, 30, 0], fr: [-40, 68, 34], fd: [80, 0], on: [0], tw: [0.6] }], [0.56, { hp: [0, 5, 2, -6, 0, 0], tr: [-20, 0, 0], hd: [-14, 0, 0], jw: [44], cl: [46, 142, 4], cd: [80, 78, 0], fr: [-50, 134, 8], fd: [90, 20], on: [0], tw: [0.6] }, 'b'], [1.30, { hp: [0, 5, 2, -4, 0, 0], tr: [-16, 0, 0], hd: [-12, 0, 0], jw: [40], cl: [48, 141, 6], cd: [70, 74, 0], fr: [-52, 132, 10], fd: [90, 20], on: [0], tw: [0.6] }], [1.62, { hp: [0, 3, 4, 10, 0, 0], tr: [18, -10, 0], hd: [-16, 0, 0], jw: [30], cl: [26, 98, 50], cd: [-4, 8, 0], on: [1], tw: [0.8] }], [2.1, {}]],
  // between two things: the cleaver goes round once in his hand, he spits, he scratches himself under the helmet
  twirl: [[0, {}], [0.18, { cl: [52, 78, 22], cd: [30, 20, 0], jw: [12] }], [0.32, { cl: [52, 82, 22], cd: [90, -20, 0], jw: [16] }], [0.44, { cl: [52, 82, 20], cd: [180, 0, 0] }], [0.56, { cl: [50, 78, 20], cd: [270, 60, 0] }], [0.74, { cl: [47, 66, 18], cd: [384, 58, 0], jw: [4] }]],
  scratch: [[0, {}], [0.3, { fr: [-22, 122, 26], fd: [60, 60], on: [0], hd: [10, 8, 16] }], ...[0.42, 0.52, 0.62, 0.72, 0.82].map((t, i) => [t, { fr: [-22 + (i % 2) * 5, 124 + (i % 2) * 5, 24], fd: [60, 60], on: [0], hd: [10, 8, 16 + (i % 2) * 5] }]), [1.2, {}]],
  // ---- the end of him: off, on his backside on the ground, and what the wolf makes of that
  off: [[0, { jw: [40], tr: [-14, 0, 10], hd: [-10, 0, 0], cl: [62, 118, 0], cd: [90, 60, 0], fr: [-60, 122, 10], fd: [90, 40], on: [0], ft: [0], fl: [30, 26, 30], fb: [-26, 40, 34], tw: [0] }], [0.6, { jw: [40], tr: [-20, 0, -8], hd: [-6, 0, 0], cl: [60, 126, 8], cd: [90, 50, 0], fr: [-58, 112, 20], fd: [90, 40], on: [0], ft: [0], fl: [24, 40, 36], fb: [-34, 28, 30], tw: [0] }], [9, { on: [0], ft: [0], fl: [24, 40, 36], fb: [-34, 28, 30] }]],
  // he sits there, legs out; he looks round; he sees who is standing over him; both hands up
  plop: [[0, { hp: [0, -38, 0, -8, 0, 0], tr: [18, 0, 0], hd: [18, 0, 0], jw: [30], cl: [52, 50, 6], cd: [80, -10, 0], fr: [-50, 48, 4], fd: [90, 0], on: [0], ft: [0], fl: [24, 14, 42], fb: [-24, 14, 42], tw: [0] }], [0.10, { hp: [0, -42, 0, -8, 0, 0], tr: [34, 0, 0], hd: [26, 0, 0], jw: [12], cl: [54, 46, 6], cd: [80, -10, 0], fr: [-52, 44, 4], fd: [90, 0], on: [0], ft: [0], fl: [26, 12, 41], fb: [-26, 12, 41], tw: [0] }, 'o'], [0.45, { hp: [0, -40, 0, -10, 0, 0], tr: [4, 0, 0], hd: [6, 24, 10], jw: [16], cl: [50, 46, 10], cd: [70, -6, 0], fr: [-22, 108, 22], fd: [60, 50], on: [0], ft: [0], fl: [26, 12, 41], fb: [-26, 12, 41], tw: [0] }], [0.95, { hp: [0, -40, 0, -10, 0, 0], tr: [2, 0, 0], hd: [2, -30, -6], jw: [10], cl: [50, 46, 10], cd: [70, -6, 0], fr: [-24, 104, 22], fd: [60, 50], on: [0], ft: [0], fl: [26, 12, 41], fb: [-26, 12, 41], tw: [0] }], [1.20, { hp: [0, -40, 0, -14, 0, 0], tr: [-14, 0, 0], hd: [-22, 0, 0], jw: [6], cl: [48, 64, 26], cd: [70, 20, 0], fr: [-46, 66, 26], fd: [90, 30], on: [0], ft: [0], fl: [26, 12, 41], fb: [-26, 12, 41], tw: [0] }, 'b'], [1.45, { hp: [0, -40, -3, -18, 0, 0], tr: [-16, 0, 0], hd: [-20, 0, 0], jw: [30], cl: [42, 98, 34], cd: [90, 60, 0], fr: [-42, 98, 36], fd: [90, 50], on: [0], ft: [0], fl: [24, 22, 36], fb: [-26, 12, 41], tw: [0] }], [9, { hp: [0, -40, -3, -18, 0, 0], tr: [-16, 0, 0], hd: [-20, 0, 0], jw: [30], cl: [42, 98, 34], cd: [90, 60, 0], fr: [-42, 98, 36], fd: [90, 50], on: [0], ft: [0], fl: [24, 22, 36], fb: [-26, 12, 41], tw: [0] }]],
  // by the seat of his trousers
  hang: [[0, { hp: [0, 0, 0, 0, 0, 0], tr: [52, 0, 0], hd: [-34, 0, 0], jw: [36], cl: [36, 48, 44], cd: [20, -40, 0], fr: [-34, 50, 46], fd: [80, 0], on: [0], ft: [0], fl: [16, 8, -26], fb: [-16, 12, -18], tw: [0] }], [99, { hp: [0, 0, 0, 0, 0, 0], tr: [52, 0, 0], hd: [-34, 0, 0], jw: [36], cl: [36, 48, 44], cd: [20, -40, 0], fr: [-34, 50, 46], fd: [80, 0], on: [0], ft: [0], fl: [16, 8, -26], fb: [-16, 12, -18], tw: [0] }]],
};
const EASE = { i: (u) => u * u, o: (u) => 1 - (1 - u) * (1 - u), s: (u) => u * u * (3 - 2 * u), b: (u) => { const c = 1.9, q = u - 1; return 1 + (c + 1) * q * q * q + c * q * q; } };
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _x = V3(), _y = V3(), _z = V3(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _e = new THREE.Euler();
const turnAt = (out, on, p, pitch, yaw, roll) => { _e.set(pitch * D2R, yaw * D2R, roll * D2R, 'YXZ'); out.makeRotationFromEuler(_e); _a.copy(p).applyMatrix4(out); out.setPosition(p.x - _a.x, p.y - _a.y, p.z - _a.z); if (on) out.premultiply(on); return out; };
const lay = (out, r0, r1, n0, a, b, n) => { _y.copy(r1).sub(r0).normalize(); _z.copy(n0).addScaledVector(_y, -n0.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z).transpose(); _y.copy(b).sub(a).normalize(); _z.copy(n).addScaledVector(_y, -n.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m2.makeBasis(_x, _y, _z).multiply(_m); _d.copy(r0).applyMatrix4(_m2); out.copy(_m2).setPosition(a.x - _d.x, a.y - _d.y, a.z - _d.z); return out; };
// a thing with its long side along h0 and its front along f0 at rest (about p0), now along h and f, at p
const hold = (out, h0, f0, p0, h, f, p) => { _y.copy(h0); _z.copy(f0).addScaledVector(_y, -f0.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z).transpose(); _y.copy(h); _z.copy(f).addScaledVector(_y, -f.dot(_y)); if (_z.lengthSq() < 1e-4) _z.set(0, 1, 0).addScaledVector(_y, -_y.y); _z.normalize(); _x.crossVectors(_y, _z); _m2.makeBasis(_x, _y, _z).multiply(_m); _d.copy(p0).applyMatrix4(_m2); return out.copy(_m2).setPosition(p.x - _d.x, p.y - _d.y, p.z - _d.z); };
const way = (az, el, out) => out.set(sin(az * D2R) * cos(el * D2R), sin(el * D2R), cos(az * D2R) * cos(el * D2R));

export class SkarnGait extends Gait {
  constructor(B) {
    super(B); this.F = FOLK.get('Skarn'); this.R_ = {}; this.n = ''; this.at = 0; this.cur = {}; for (const c of CHS) this.cur[c] = SIT0[c].slice(); this.from = null; this.mix = 1; this.k = 0; this.rk = Math.random() * 9; this.bob = {}; this.sway = {}; this.flap = [{}, {}]; this.cape = {}; this.swing = {}; this.bounce = 0; this.leanS = 0; this.held = {}; this.noise = 0; this.look = null; this.S_ = { a: [new Sure(20, 20), new Sure(20, 20)], l: [new Sure(14, 14), new Sure(14, 14)] };
    this.alive = new Alive({ hp: [3.4, 0.6, 1.1, 0], tr: [3.6, 0.56, 1.3], hd: [3.4, 0.55, 1.0], cl: [5.2, 0.7, 1.7, 0], cd: [5.2, 0.66, 1.7, 2], fr: [5.2, 0.7, 1.7, 0], fd: [5, 0.7, 1.4, 2] }, {});
  }
  // the move he is in (n) and how far (t). quick: he goes over into it in so many seconds
  set(n, t) { n = A[n] ? n : ''; if (n !== this.n || t < this.at - 0.2) { this.from = {}; for (const c of CHS) this.from[c] = this.raw ? this.raw[c].slice() : this.cur[c].slice(); this.from.cd[0] = wrap(this.from.cd[0] * D2R) * R2D; this.mix = 0; this.n = n; } this.at = t; }
  base(c) { const k = this.k, a = SIT0[c], b = RUN0[c]; return a.map((v, j) => mix(v, b[j], k)); }
  sample(c) {
    const K = A[this.n]; if (!K) return this.base(c); const at = (k) => k[1][c] || this.base(c), t = this.at; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice();
    const T = max(0.001, q[0] - p[0]), u = clamp((t - p[0]) / T, 0, 1), a = at(p), b = at(q); if (q[2]) { const w = EASE[q[2]](u); return a.map((v, j) => v + (b[j] - v) * w); }
    const o = i && !p[2] ? K[i - 1] : null, r = K[i + 2] && !K[i + 2][2] ? K[i + 2] : null, O = o && at(o), R = r && at(r), u2 = u * u, u3 = u2 * u, go = (d0, d1) => (d0 * d1 <= 0 ? 0 : Math.sign(d0) * min(3 * Math.abs(d0), 3 * Math.abs(d1), Math.abs(d0 + d1) / 2));
    return a.map((v, j) => { const d = (b[j] - v) / T, m0 = O ? go((v - O[j]) / max(0.001, p[0] - o[0]), d) : 0, m1 = R ? go(d, (R[j] - b[j]) / max(0.001, r[0] - q[0])) : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * T * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * T * m1; });
  }
  // S: { run: 0..1 how fast the wolf goes, y: how high the saddle is (his own lengths), a: how the saddle tips [pitch, yaw, roll], look: { yaw, pitch } to whoever he looks at, seen from the saddle, or null, hurt }
  ride(dt, S) {
    this.t += dt; this.dt_ = dt; this.k += (S.run - this.k) * min(1, dt * 5); const C = this.cur, T = this.t, sit = this.n !== 'drag' && this.n !== 'hang' && this.n !== 'plop' && this.n !== 'off'; this.mix = min(1, this.mix + dt / 0.13); const w = EASE.s(this.mix); const raw = this.raw || (this.raw = {});
    for (const c of CHS) { const v = this.sample(c); if (this.from && w < 1) for (let j = 0; j < v.length; j++) v[j] = mix(this.from[c][j], v[j], w); raw[c] = v; C[c] = v.slice(); }
    // he breathes; he goes with the saddle, but not as fast as it does: it drops away under him and comes up again
    const br = sin(T * 1.7 + this.rk); C.tr[0] += br * 1.1; C.hd[0] -= br * 0.8; C.cl[1] += br * 0.7; C.hd[2] += 3 * sin(T * 0.6 + this.rk) * (1 - this.k);
    if (sit) { const y = S.y || 0, f = follow(this.bob, y, dt, 2.6, 0.42, 0.25), d = clamp(f - y, -7, 9); this.bounce = d; C.hp[1] += d > 0 ? d : d * 0.6; C.tr[0] += -d * 1.5 - (S.a ? S.a[0] * 0.62 : 0); C.hd[0] += d * 0.9 + (S.a ? S.a[0] * 0.12 : 0); C.tr[2] -= S.a ? S.a[2] * 0.7 : 0; C.cl[1] -= d * 1.1; C.cd[1] -= d * 1.2; }
    else { const f = this.noise += dt * 15; if (this.n === 'drag') { C.cl[0] += 9 * sin(f); C.cl[1] += 10 * sin(f * 0.8 + 1); C.cl[2] += 12 * sin(f * 1.1); C.fr[0] += 9 * sin(f * 0.9 + 2); C.fr[1] += 12 * sin(f * 1.05); C.fr[2] += 12 * sin(f * 0.85 + 3); C.fb[0] += 6 * sin(f * 0.7); C.fb[1] += 9 * sin(f * 0.9); C.fb[2] += 8 * sin(f * 0.8 + 2); C.hd[1] += 16 * sin(f * 0.5); C.tr[2] += 8 * sin(f * 0.45); C.jw[0] += 6 * sin(f * 1.3); }
      if (this.n === 'hang') { C.fl[1] += 9 * sin(f); C.fl[2] += 14 * sin(f + 1); C.fb[1] += 9 * sin(f + 3); C.fb[2] += 14 * sin(f + 4); C.cl[0] += 9 * sin(f * 0.8); C.cl[2] += 8 * sin(f * 0.9); C.fr[1] += 10 * sin(f * 0.85 + 2); C.hd[1] += 18 * sin(f * 0.4); C.jw[0] += 8 * sin(f * 1.1); } }
    if (S.shake) { const f = T * 34; C.tr[2] += 12 * S.shake * sin(f); C.hd[2] -= 16 * S.shake * sin(f + 0.8); C.hd[1] += 12 * S.shake * sin(f * 0.9); C.hp[5] += 6 * S.shake * sin(f); C.jw[0] += 10 * S.shake; }
    // whoever he looks at: his back turns some of the way, his head the rest
    if (S.look) { const yw = clamp(S.look[0], -150, 150), t1 = clamp(yw * C.tw[0], -88, 88); C.hp[4] += t1 * 0.22; C.tr[1] += t1 * 0.78; const left = clamp(yw - C.hp[4] - C.tr[1], -76, 76); C.hd[1] = left + C.hd[1] * 0.15; C.hd[0] = mix(C.hd[0], clamp(-S.look[1] - C.tr[0] - C.hp[3], -44, 40), 0.7); }
    if (S.hurt > 0) { C.tr[0] -= 9 * S.hurt; C.hd[2] += 14 * S.hurt; C.jw[0] += 18 * S.hurt; }
    this.alive.springs(C, dt, this.n);
    // ears, rags, the pelt: they come after
    const vy = dt > 0 ? clamp(((S.wy || 0) - (this.wy0 ?? S.wy ?? 0)) / max(dt, 0.004), -900, 900) : 0; this.wy0 = S.wy || 0; const run = this.k; for (let e = 0; e < 2; e++) follow(this.flap[e], clamp(-vy * 0.05, -30, 30) - run * 16 + 5 * sin(T * 1.3 + e), dt, 4.2, 0.32, 0.4); follow(this.cape, clamp(-vy * 0.05, -26, 30) - run * 20, dt, 2.4, 0.34, 0.2); follow(this.swing, run * -22 + clamp(-vy * 0.03, -14, 14) + (sit ? 0 : 20 * sin(this.noise * 0.7)), dt, 2.8, 0.36, 0.2); this.key = -1; this.P[20] = 0;
  }
  bones(frame) {
    if (this.key === frame && this.M) return this.M; this.key = frame; const C = this.cur, M = this.M || (this.M = Array.from({ length: NB }, () => new THREE.Matrix4())), h = C.hp, dt = this.dt_ || 0; M[0].identity();
    turnAt(M[1], null, HIPS, h[3], h[4], h[5]); M[1].elements[12] += h[0]; M[1].elements[13] += h[1]; M[1].elements[14] += h[2]; turnAt(M[2], M[1], SPINE, C.tr[0], C.tr[1], C.tr[2]); turnAt(M[3], M[2], HEAD, C.hd[0], C.hd[1], C.hd[2]); turnAt(M[4], M[3], JAW, clamp(C.jw[0], -2, 48), 0, 0);
    for (let e = 0; e < 2; e++) { const s = e ? -1 : 1, a = (this.flap[e].y || 0) * s * D2R, c = cos(a), q = sin(a), E = M[5 + e].identity().elements, x = s * EAR[0], y = EAR[1]; E[0] = c; E[1] = q; E[4] = -q; E[5] = c; E[12] = x - (c * x - q * y); E[13] = y - (q * x + c * y); M[5 + e].premultiply(M[3]); }
    // the arms: from the shoulder to where the hand is told to be; the elbow down and out. The hand with the cleaver as the cleaver points
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, J = ARM[i], [l1, l2] = AL[i], b = 7 + i * 3, sh = J[0].clone().applyMatrix4(M[2]), t = V3(...(i ? C.fr : C.cl)).applyMatrix4(M[2]); if (i && C.on[0] > 0) t.lerp(HORN, ease(C.on[0])); const K = this.S_.a[i]; if (dt > 0) K.at(t, M[2], dt, l1 + l2);
      const d = t.clone().sub(sh); let D = d.length() || 1; d.divideScalar(D); if (D > l1 + l2 - 0.6) { const over = min(D - (l1 + l2 - 0.6), 9); sh.addScaledVector(d, over); D = min(D - over, l1 + l2 - 0.6); } D = max(D, 12);      // a shoulder gives a little
      const n = V3(s * 0.75, -0.62, -0.55).transformDirection(M[2]).addScaledVector(d, 0); n.addScaledVector(d, -n.dot(d)).normalize(); if (dt > 0) K.way(n, d, M[2], dt); const q = (l1 * l1 + D * D - l2 * l2) / (2 * D), m = sh.clone().addScaledVector(d, q).addScaledVector(n, Math.sqrt(max(0, l1 * l1 - q * q))), w = sh.clone().addScaledVector(d, D);
      lay(M[b], J[0], J[1], AN[i], sh, m, n); lay(M[b + 1], J[1], J[2], AN[i], m, w, n); const f = w.clone().sub(m).normalize(), H = i ? way(C.fd[0], C.fd[1], V3()) : way(C.cd[0], C.cd[1], V3()); if (i) { if (C.on[0] > 0) H.lerp(_c.set(0.95, 0.1, 0.2), ease(C.on[0])).normalize(); } H.transformDirection(i && C.on[0] > 0.5 ? M[1] : M[2]); hold(M[b + 2], HAFT[i], LOW[i], J[2], H, f, w); if (!i && C.cd[2]) M[b + 2].premultiply(turnAbout(w, H, C.cd[2]));
    }
    // the legs: over the saddle and into the stirrups, or wherever they are
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, J = LEG[i], [l1, l2] = LL[i], b = 13 + i * 3, hj = J[0].clone().applyMatrix4(M[1]), t = V3(...(i ? C.fb : C.fl)), in_ = ease(C.ft[0]); if (in_ > 0) t.lerp(STIR[i], in_); const d = t.clone().sub(hj); let D = d.length() || 1; d.divideScalar(D); D = clamp(D, 10, (l1 + l2) * 0.995); const n = V3(s * 0.55, 0.35, 1).transformDirection(M[1]); n.addScaledVector(d, -n.dot(d)).normalize(); if (dt > 0) this.S_.l[i].way(n, d, M[1], dt);
      const q = (l1 * l1 + D * D - l2 * l2) / (2 * D), m = hj.clone().addScaledVector(d, q).addScaledVector(n, Math.sqrt(max(0, l1 * l1 - q * q))), a = hj.clone().addScaledVector(d, D); lay(M[b], J[0], J[1], LN[i], hj, m, n); lay(M[b + 1], J[1], J[2], LN[i], m, a, n); const F = M[b + 2]; if (in_ > 0.5) { _e.set(8 * D2R, s * 16 * D2R, s * 10 * D2R, 'YXZ'); F.makeRotationFromEuler(_e); _a.copy(J[2]).applyMatrix4(F); F.setPosition(a.x - _a.x, a.y - _a.y, a.z - _a.z); } else { F.copy(M[b + 1]); }
    }
    M[19].copy(M[1]); M[20].copy(M[2]); hinge(M[21], M[1], RAG, this.swing.y || 0); hinge(M[22], M[2], CAPE, this.cape.y || 0); return M;
  }
  flex() { return 0; } flex2() { return 0; } trunk() { return [0, 0, 0]; } pose() { return [0, 0, 0, 1, 0, 0]; }
  // a place on him in the world: b the bone, p where it was carved
  on(b, p, root, out) { return out.copy(p).applyMatrix4(this.bones(this.key < 0 ? 0 : this.key)[b]).applyMatrix4(root); }
}
const hinge = (out, on, p, a) => { a *= D2R; const c = cos(a), s = sin(a), e = out.identity().elements; e[5] = c; e[6] = s; e[9] = -s; e[10] = c; e[13] = p.y - (c * p.y - s * p.z); e[14] = p.z - (s * p.y + c * p.z); return out.premultiply(on); };
const _t = new THREE.Matrix4(), _t2 = new THREE.Matrix4(), turnAbout = (p, ax, deg) => _t.makeTranslation(p.x, p.y, p.z).multiply(_t2.makeRotationAxis(ax, deg * D2R)).multiply(_t2.makeTranslation(-p.x, -p.y, -p.z));
export const GRIP = [V3(42, 38.6, 14.4), V3(-41, 48.1, 22.8)], EDGE = V3(43.8, 57.3, 100.4);      // where his fists close; the end of the cleaver
void _b;
