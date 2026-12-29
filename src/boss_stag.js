// (NOTES 459) The Grafted Stag. The old stag of the Wildwood, with the two Sisters grafted into him: Bloom's half in moss and flower, Wither's
// half grey hide, bare ribs and dead wood, sewn together with roots. All through the level he stands in the middle of the great oak, held
// there by his own antlers, which have grown up through it to the hives (rules_oak.js). When the last is cut loose they come off him, he grows
// a new pair, and he is loose too.
//   His green side is thick with moss. On the grey one there is nothing over his heart but his ribs. If a charge takes him into the honey, or
//   his antlers into the wall, he is a while getting out. At two thirds and at one third he grafts himself to the floor: two knots come up
//   and feed him until they are shot out, and then his antlers are stuck in the ground.
//
// He is one boned skin (tools/blender/beh_stag.py, rigged.js), as the toad is (boss_toad.js). The same bones carry the stag he was
// (beh_hart.json, hart: true), who is what is left when it is over.
//   Channels, in the sculpt's centimetres and degrees, from his feet: rt the whole of him [pitch, ahead, up]   bd body [pitch, yaw, roll, x, y, z]
//   ch chest on hips   nk n2 hd the two lengths of his neck, and his head on it [pitch, yaw, roll]   jw how far his mouth is open
//   al ar his antlers [how big, how far back]   tl tail [pitch, yaw]   ff/hh a front, a hind foot: the last joint of it [out, up, ahead, toes back,
//   turned, (hind) how the shank leans] (fl fr hl hr one of them)   ey lids 0..1
import * as THREE from 'three';
import { frandRange } from './data.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { loadRig, Rigged } from './rigged.js';
import { bend, frame, ik, Sure, pair } from './limbs.js';
import { V3, clamp, lerp, flat, ground, facing, say, near, blow, spikes, nextGid, AMBER, fresh, foe, ahead, toward, yawOf, mark, room, stride, drawn, drawRate } from './bosskit.js';
import { Alive } from './alive.js';
import * as P2 from './props_oak.js';

const D2R = Math.PI / 180, TAU = Math.PI * 2, M4 = () => new THREE.Matrix4();
export const BIG = 3.4;                                                         // the game's units to a centimetre of him
const J0 = 0.24, base = { pel: [0, 138, -58], che: [0, 134, 16], sp: [0, 136, -22], n1: [0, 150, 44], n2: [0, 184, 70], hd: [0, 215, 88], tl: [0, 150, -92], fs: [24, 118, 34], fk: [25, 62, 38], ff: [26, 17, 32], ft: [26, 5, 46], hh: [20, 136, -64], hs: [30, 98, -40], hk: [27, 57, -86], hf: [28, 17, -78], ht: [28, 5, -64] };
const JS = { ...base, jw: [0, 205.08, 102.88], al: [11.16, 234.84, 86.76], eye: [15.6, 221.8, 107.8], er: 7.9, muz: [0, 201, 165] }, JH = { ...base, jw: [0, 207, 100], al: [9, 231, 87], eye: [12.6, 220.5, 104], er: 6.4, muz: [0, 204, 152] };
const of = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), minus = (a, b) => V3(a[0] - b[0], a[1] - b[1], a[2] - b[2]), LEN = [of(base.fs, base.fk), of(base.fk, base.ff), of(base.hh, base.hs), of(base.hs, base.hk)], SHANK = V3(0, base.hk[1] - base.hf[1], base.hk[2] - base.hf[2]);
const EASE = { s: (t) => t * t * (3 - 2 * t), i: (t) => t * t * t, q: (t) => t * t, o: (t) => 1 - (1 - t) ** 3, l: (t) => t, b: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
const REST = { rt: [0, 0, 0], bd: [0, 0, 0, 0, 0, 0], ch: [0, 0, 0], nk: [0, 0, 0], n2: [0, 0, 0], hd: [2, 0, 0], jw: [3], al: [1, 0], ar: [1, 0], tl: [0, 0], ff: [26, 17, 32, 0, 0], hh: [28, 17, -78, 0, 0, 0], ey: [0.1] };
const CH = ['rt', 'bd', 'ch', 'nk', 'n2', 'hd', 'jw', 'al', 'ar', 'tl', 'fl', 'fr', 'hl', 'hr', 'ey'], PAIR = { fl: 'ff', fr: 'ff', hl: 'hh', hr: 'hh' };

// ================================================================== the poses
// head down, antlers out in front of him like a rake
const LOW = { bd: [7, 0, 0, 0, -12, -4], ch: [4, 0, 0], nk: [40, 0, 0], n2: [26, 0, 0], hd: [16, 0, 0], jw: [8], ff: [28, 17, 42, 0, 6], hh: [30, 17, -84, 0, 0, 0], ey: [0.35] };
const REAR = { bd: [-50, 0, 0, 0, 34, -34], ch: [-8, 0, 0], nk: [8, 0, 0], n2: [10, 0, 0], hd: [26, 0, 0], jw: [26], fl: [24, 150, 62, 70, 0], fr: [22, 168, 54, 80, 0], hh: [32, 17, -66, 0, 0, 0], tl: [-30, 0], ey: [0] };
const DOWN = { bd: [15, 0, 0, 0, -20, 10], ch: [8, 0, 0], nk: [24, 0, 0], n2: [6, 0, 0], hd: [4, 0, 0], jw: [14], ff: [32, 17, 58, 0, 8], hh: [30, 17, -80, 0, 0, 0], ey: [0.5] };
const CR = { bd: [-4, 0, 0, 0, -32, -10], ch: [4, 0, 0], nk: [18, 0, 0], n2: [6, 0, 0], hd: [2, 0, 0], ff: [28, 17, 36, 0, 6], hh: [32, 17, -52, 0, 0, 10], ey: [0.3] };
const UPW = { bd: [-26, 0, 0, 0, 14, 16], ch: [-8, 0, 0], nk: [-6, 0, 0], n2: [-4, 0, 0], hd: [12, 0, 0], ff: [22, 96, 60, 90, 0], hh: [26, 6, -150, 60, 0, -10], tl: [-40, 0] };
const FLY = { bd: [2, 0, 0, 0, 6, 6], ch: [2, 0, 0], nk: [4, 0, 0], n2: [0, 0, 0], hd: [4, 0, 0], ff: [20, 84, 52, 100, 0], hh: [24, 66, -112, 80, 0, -20], tl: [-20, 0] };
const RCH = { bd: [16, 0, 0, 0, 0, 0], ch: [6, 0, 0], nk: [4, 0, 0], n2: [-4, 0, 0], hd: [-6, 0, 0], ff: [28, 14, 78, -10, 4], hh: [26, 52, -46, 40, 0, 10] };
const HELD = { bd: [-2, 0, 0, 0, -4, 0], ch: [-2, 0, 0], nk: [-9, 0, 0], n2: [-3, 0, 0], hd: [14, 0, 0], jw: [2], al: [0, 0], ar: [0, 0], ff: [33, 17, 30, 0, 8], hh: [37, 17, -74, 0, 6, 0], ey: [0.72], tl: [4, 0] };
const LIE = { bd: [2, 0, 4, 0, -92, 0], ch: [0, 6, 0], nk: [14, 10, 0], n2: [4, 6, 0], hd: [6, 4, 0], jw: [0], fl: [26, 8, 16, 96, 0], fr: [24, 8, 40, 90, 0], hl: [44, 8, -20, 60, 10, -78], hr: [40, 8, -34, 60, 10, -78], ey: [0.6], tl: [6, 0] };
const FLAT = { ...LIE, bd: [3, 0, 10, 0, -96, 0], nk: [58, 14, 0], n2: [30, 12, 6], hd: [-30, 8, 12], jw: [10], ey: [1] };
const PETAL = { bd: [-4, 0, 0, 0, -6, -6], ch: [0, 0, 0], nk: [10, 0, 0], n2: [16, 0, 0], hd: [4, 0, 0], jw: [48], ff: [32, 17, 40, 0, 6], ey: [0.3] };
const DUG = { bd: [15, 0, 0, 0, -36, 4], ch: [8, 0, 0], nk: [54, 0, 0], n2: [32, 0, 0], hd: [30, 0, 0], jw: [22], ff: [38, 17, 52, 0, 14], hh: [36, 17, -66, 0, 8, 0], ey: [0.6] };
// (NOTES 497) and as he was: nose to them; back from them; up at the blossom; down on one knee; at the grass; and who is there
const NOSE = { bd: [7, 0, 0, 0, -8, 5], ch: [3, 0, 0], nk: [38, 0, 0], n2: [2, 0, 0], hd: [-20, 0, 0], ff: [27, 17, 40, 0, 4], ey: [0.62] };
const BACK = { bd: [-7, 0, 0, 0, 3, -14], ch: [-4, 0, 0], nk: [-24, 0, 0], n2: [-14, 0, 0], hd: [2, 0, 0], jw: [9], ey: [0], tl: [-26, 0] };
const KNEE = { bd: [18, 0, 0, 0, -31, 6], ch: [6, 0, 0], nk: [36, 0, 0], n2: [8, 0, 0], hd: [-20, 0, 0], fl: [29, 17, 86, -12, 4], fr: [25, 13, -2, 82, 0], hh: [28, 17, -80, 0, 0, 4], ey: [0.9], tl: [8, 0] };
const GRASS = { bd: [12, 0, 0, 0, -18, 4], ch: [4, 0, 0], nk: [70, 0, 0], n2: [10, 0, 0], hd: [-26, 0, 0], fl: [28, 17, 50, -4, 6], fr: [27, 17, 14, 6, 0], ey: [0.35], tl: [4, 0] };
const SOFT = { walk: 0.4, touch: 0.4, gaze: 0.6, bow: 0.5, graze: 0.6, see: 0.5, start: 0.1 };
export const LEAP_UP = 0.4, LEAP_T = 0.98, LEAP_H = 270;
const A = {
  held: [[0, HELD]],
  touch: [[0, {}], [0.7, NOSE], [1.6, { ...NOSE, hd: [-23, 0, 3], ey: [0.8] }], [2.6, NOSE]],
  start: [[0, NOSE], [0.18, BACK, 'o'], [0.8, { ...BACK, nk: [-20, 6, 0] }], [1.5, { nk: [-16, 0, 0], n2: [-8, 0, 0], ey: [0] }]],
  gaze: [[0, { nk: [-16, 0, 0], n2: [-8, 0, 0], ey: [0] }], [0.7, { nk: [-26, 0, 0], n2: [-16, 0, 0], hd: [-20, 0, 0], ey: [0] }], [1.4, { nk: [-26, 10, 0], n2: [-16, 6, 0], hd: [-20, 6, 0], ey: [0] }], [2.1, { nk: [-20, -8, 0], n2: [-12, -4, 0], hd: [-14, -6, 0], ey: [0.05] }]],
  bow: [[0, {}], [1.0, KNEE], [2.1, { ...KNEE, hd: [-14, 0, 0] }], [2.9, { nk: [10, 0, 0], ey: [0.3] }], [3.5, {}]],
  graze: [[0, {}], [1.1, GRASS], ...[0, 1, 2, 3, 4].flatMap((i) => { const y = [5, -7, -2, 8, 0][i], t = 1.5 + i * 1.0; return [[t, { ...GRASS, nk: [70, y, 0], hd: [-24, y * 0.6, 0], jw: [12] }], [t + 0.16, { ...GRASS, nk: [68, y, 0], hd: [-33, y * 0.6, 4], jw: [2] }, 'q'], [t + 0.6, { ...GRASS, nk: [70, y, 0], hd: [-26, y * 0.6, 0], jw: [7], tl: [4, i % 2 ? 24 : -20] }]]; }), [6.4, GRASS], [7.2, { nk: [20, 0, 0], ey: [0.1] }]],
  see: [[0, { nk: [20, 0, 0], ey: [0.1] }], [0.5, { nk: [-14, 0, 0], n2: [-6, 0, 0], hd: [2, 0, 0], jw: [2], ey: [0] }], [1.1, { nk: [-14, 0, 0], n2: [-6, 0, 0], hd: [2, 0, 5], jw: [8], tl: [0, 26] }], [1.4, { nk: [-14, 0, 0], n2: [-6, 0, 0], hd: [2, 0, 5], jw: [2], tl: [0, -24] }], [1.8, { nk: [-14, 0, 0], n2: [-6, 0, 0], hd: [2, 0, -4], jw: [7] }], [2.6, { nk: [-10, 0, 0], n2: [-4, 0, 0], jw: [2] }], [3.2, {}]],
  // the last of them comes away, and he feels it
  jerk: [[0, HELD], [0.14, { ...HELD, bd: [-6, 5, 5, 3, 4, -8], nk: [-20, 12, 0], n2: [-10, 8, 0], hd: [-4, 6, 10], jw: [34], ey: [0], fl: [36, 32, 36, 20, 8] }, 'o'], [0.4, { ...HELD, bd: [4, -5, -4, -3, -8, 4], nk: [6, -12, 0], n2: [2, -8, 0], hd: [18, -6, -8], jw: [22], ey: [0.1] }], [0.7, { ...HELD, bd: [-3, 3, 2, 0, 0, -3], nk: [-14, 6, 0], jw: [10], ey: [0.3] }], [1.3, HELD]],
  charge0: [[0, {}], [0.2, { ...LOW, fr: [28, 44, 30, 40, 0] }, 'o'], [0.34, { ...LOW, fr: [28, 17, 4, 10, 0] }, 'q'], [0.52, { ...LOW, bd: [8, 0, 0, 0, -14, -8], fr: [28, 46, 34, 40, 0] }, 'o'], [0.66, { ...LOW, bd: [9, 0, 0, 0, -16, -12], fr: [28, 17, 2, 10, 0] }, 'q'], [0.92, { ...LOW, bd: [4, 0, 0, 0, -26, -26], hh: [32, 17, -62, 0, 0, 8] }]],
  skid: [[0, { ...LOW, ff: [30, 17, 86, -8, 6], hh: [32, 17, -30, 0, 0, 14] }], [0.2, { bd: [-13, 0, 0, 0, -26, -10], ch: [-4, 0, 0], nk: [16, 0, 0], n2: [6, 0, 0], hd: [0, 0, 0], ff: [32, 17, 84, -10, 8], hh: [34, 17, -22, 0, 0, 22], jw: [16] }, 'o'], [0.7, {}]],
  // he has it stuck in something
  stuck: [[0, DUG], ...[0.45, 1.35, 2.25, 3.15, 4.05].flatMap((t) => [[t, { ...DUG, bd: [12, 7, 6, 4, -34, -10], nk: [50, 8, 0], hd: [26, 8, 10], fl: [40, 17, 60, 0, 16] }], [t + 0.42, { ...DUG, bd: [15, -7, -6, -4, -38, 2], nk: [56, -8, 0], hd: [32, -8, -10], jw: [34], fr: [40, 17, 62, 0, 16] }]]), [99, DUG]],
  // his whole neck goes round with it: across, and back
  sweep: [[0, {}], [0.3, { bd: [6, -20, -4, 0, -12, -8], ch: [3, -14, 0], nk: [38, -34, 0], n2: [22, -22, 0], hd: [14, -10, -8], fr: [32, 17, 48, 0, 10], ey: [0.2] }, 'o'], [0.4, { bd: [7, 0, 0, 0, -14, 4], ch: [4, 0, 0], nk: [42, 0, 0], n2: [24, 0, 0], hd: [16, 0, 0], ff: [34, 17, 54, 0, 8] }, 'q'], [0.5, { bd: [6, 24, 5, 0, -12, 6], ch: [3, 16, 0], nk: [38, 38, 0], n2: [22, 26, 0], hd: [12, 14, 10], fl: [34, 17, 58, 0, 10], ey: [0.1] }, 'o'], [0.74, { bd: [6, 26, 6, 0, -14, 2], ch: [3, 18, 0], nk: [40, 42, 0], n2: [22, 28, 0], hd: [10, 16, 12] }], [0.86, { bd: [7, 0, 0, 0, -14, 8], nk: [42, 0, 0], n2: [24, 0, 0], hd: [16, 0, 0], ff: [34, 17, 56, 0, 8] }, 'q'], [0.96, { bd: [2, -22, -6, 0, -6, 6], ch: [0, -14, 0], nk: [22, -36, 0], n2: [8, -24, 0], hd: [0, -12, -12], jw: [20] }, 'o'], [1.18, { bd: [0, -18, -4, 0, -4, 0], nk: [12, -28, 0], n2: [4, -18, 0], hd: [0, -8, -6] }], [1.55, {}]],
  // up on his hind legs, and down with all of him on the front ones
  stomp: [[0, {}], [0.16, { ...CR }, 'o'], [0.5, REAR, 'o'], [0.66, { ...REAR, bd: [-56, 0, 0, 0, 40, -40], fl: [24, 172, 50, 80, 0], fr: [22, 156, 62, 70, 0], jw: [34] }], [0.76, DOWN, 'q'], [0.84, { ...DOWN, bd: [17, 0, 0, 0, -25, 12] }], [1.05, DOWN], [1.4, {}]],
  // both hind feet, straight out behind him
  kick: [[0, {}], [0.2, { bd: [14, 0, 0, 0, -8, 8], nk: [16, 20, 0], n2: [6, 16, 0], hd: [4, 20, 0], hh: [26, 60, -58, 50, 0, 10], ff: [30, 17, 44, 0, 4], ey: [0.1] }, 'o'], [0.31, { bd: [28, 0, 0, 0, 4, 20], ch: [-10, 0, 0], nk: [20, 10, 0], hd: [0, 10, 0], hh: [20, 128, -206, 96, 0, -34], ff: [32, 17, 40, 0, 4], jw: [24] }, 'l'], [0.46, { bd: [26, 0, 0, 0, 2, 18], ch: [-10, 0, 0], nk: [20, 6, 0], hh: [20, 120, -200, 90, 0, -30], ff: [32, 17, 40, 0, 4], jw: [18] }], [0.68, { ...CR, bd: [2, 0, 0, 0, -16, 0] }], [1.0, {}]],
  bound: [[0, {}], [LEAP_UP - 0.1, CR, 'o'], [LEAP_UP, { ...CR, bd: [-10, 0, 0, 0, -26, 0] }], [LEAP_UP + 0.12, UPW, 'l'], [LEAP_UP + 0.24, UPW], [LEAP_UP + 0.56, FLY], [LEAP_UP + LEAP_T - 0.1, RCH], [LEAP_UP + LEAP_T, { ...RCH, ff: [30, 17, 66, 0, 6], hh: [28, 24, -52, 10, 0, 10] }, 'l'], [LEAP_UP + LEAP_T + 0.1, DOWN, 'o'], [LEAP_UP + LEAP_T + 0.24, { ...DOWN, bd: [6, 0, 0, 0, -30, 4] }], [LEAP_UP + LEAP_T + 0.6, {}]],
  // Bloom's: petals, out of him like a fire hose
  petals: [[0, {}], [0.36, { bd: [-12, 0, 0, 0, 2, -14], ch: [-4, 0, 0], nk: [-26, 0, 0], n2: [-14, 0, 0], hd: [-12, 0, 0], jw: [14], ey: [0.6], ff: [32, 17, 38, 0, 6] }, 'o'], [0.52, PETAL, 'q'], ...Array.from({ length: 16 }, (_, i) => [0.62 + i * 0.1, { ...PETAL, bd: [-4 + (i % 2) * 1.4, 0, 0, 0, -6, -6 - (i % 2) * 2], hd: [4 + (i % 2) * 2, 0, 0], jw: [44 + (i % 3) * 5] }]), [2.5, {}]],
  // Wither's: three times he throws his head, and what is on it
  tines: [[0, {}], ...[0, 1, 2].flatMap((i) => { const t = i * 0.5; return [[t + 0.26, { bd: [-3, 16, 5, 0, -4, -8], ch: [0, 10, 0], nk: [6, 34, 0], n2: [4, 24, 0], hd: [4, 18, 16], ff: [31, 17, 38, 0, 6], ey: [0.2] }, 'o'], [t + 0.36, { bd: [5, -8, -3, 0, -8, 6], ch: [2, -6, 0], nk: [26, -12, 0], n2: [16, -10, 0], hd: [12, -8, -10], ff: [32, 17, 48, 0, 6], jw: [18], ar: [0.86, -8] }, 'l'], [t + 0.44, { bd: [4, -10, -3, 0, -8, 4], nk: [24, -14, 0], n2: [14, -10, 0], hd: [10, -8, -10], jw: [10] }]]; }), [1.85, {}]],
  // he puts them in the floor, and they take
  graft: [[0, {}], [0.34, { ...REAR, bd: [-34, 0, 0, 0, 20, -20], nk: [-10, 0, 0], hd: [6, 0, 0] }, 'o'], [0.54, DUG, 'q'], [0.62, { ...DUG, bd: [17, 0, 0, 0, -42, 6] }], [0.8, DUG], ...Array.from({ length: 24 }, (_, i) => [1.2 + i * 0.45, i % 2 ? DUG : { ...DUG, bd: [13, 0, 0, 0, -30, 0], jw: [8], ey: [0.9] }]), [99, DUG]],
  roar: [[0, CR], [0.4, { bd: [-20, 0, 0, 0, 6, -14], ch: [-6, 0, 0], nk: [-26, 0, 0], n2: [-20, 0, 0], hd: [-26, 0, 0], jw: [46], ff: [34, 17, 40, 0, 8], ey: [0] }, 'b'], [0.7, { bd: [-17, 4, 3, 0, 4, -12], ch: [-6, 0, 0], nk: [-24, 7, 0], n2: [-18, 6, 0], hd: [-22, 6, 5], jw: [40], ff: [34, 17, 40, 0, 8] }], [1.0, { bd: [-20, -4, -3, 0, 6, -14], ch: [-6, 0, 0], nk: [-26, -7, 0], n2: [-20, -6, 0], hd: [-26, -6, -5], jw: [46], ff: [34, 17, 40, 0, 8] }], [1.3, DOWN, 'q'], [1.65, {}]],
  // the stumps of the old ones go, and he grows himself a pair for fighting with
  enter: [[0, HELD], [0.4, { ...HELD, bd: [2, -9, -7, -4, -8, 2], nk: [12, -26, 0], n2: [6, -18, 0], hd: [16, -10, -14], ey: [0.1], fl: [40, 17, 40, 0, 12] }], [0.72, { ...HELD, bd: [0, 9, 7, 4, -6, 0], nk: [10, 28, 0], n2: [4, 20, 0], hd: [12, 12, 16], ey: [0], fr: [40, 17, 42, 0, 12], jw: [14] }], [1.04, { ...HELD, ...CR, al: [0, 0], ar: [0, 0], nk: [44, 0, 0], n2: [24, 0, 0], hd: [14, 0, 0], jw: [6], ey: [0.8] }], [1.36, { ...HELD, ...REAR, al: [0.1, 0], ar: [0.1, 0], bd: [-30, 0, 0, 0, 18, -20], nk: [-26, 0, 0], n2: [-18, 0, 0], hd: [-20, 0, 0], jw: [44] }, 'o'], [1.62, { ...REAR, al: [0.55, 14], ar: [0.4, 14], jw: [50] }], [1.98, { ...REAR, bd: [-54, 0, 0, 0, 38, -38], al: [1.12, 0], ar: [1.12, 0], jw: [44] }, 'b'], [2.12, DOWN, 'q'], [2.3, { ...DOWN, bd: [17, 0, 0, 0, -25, 12] }], [2.6, { bd: [-16, 0, 0, 0, 4, -10], nk: [-22, 0, 0], n2: [-16, 0, 0], hd: [-22, 0, 0], jw: [44], ff: [34, 17, 42, 0, 8], ey: [0] }, 'o'], [3.1, { bd: [-14, 0, 0, 0, 2, -8], nk: [-20, 0, 0], n2: [-14, 0, 0], hd: [-18, 0, 0], jw: [38], ff: [34, 17, 42, 0, 8] }], [3.5, {}]],
  die: [[0, { bd: [-10, 6, 10, 4, 0, -8], nk: [-20, 14, 0], n2: [-10, 10, 0], hd: [-14, 8, 14], jw: [44], ey: [0], fr: [44, 17, 50, 0, 16] }], [0.5, { bd: [10, -8, -12, -6, -10, 4], nk: [20, -16, 0], n2: [8, -10, 0], hd: [6, -8, -16], jw: [30], ey: [0.2], fl: [46, 17, 60, 0, 18] }, 'o'], [0.95, { ...LIE, bd: [26, 0, 6, 0, -54, 20], hh: [34, 17, -70, 0, 6, 0], fl: [28, 8, 34, 96, 0], fr: [26, 8, 50, 90, 0], nk: [18, 8, 0], jw: [22] }, 'q'], [1.4, { ...LIE, bd: [4, 0, 8, 0, -94, 6], jw: [12] }, 'q'], [1.8, FLAT], [9, FLAT]],
  // and as he was: he gets up, looks about him, thanks them, and goes
  wake: [[0, FLAT], [0.8, FLAT], [1.5, { ...LIE, ey: [0.4] }], [2.0, { ...LIE, nk: [4, -14, 0], hd: [2, -14, 6], ey: [0.05] }], [2.5, { ...LIE, bd: [20, 0, 0, 0, -52, 14], hh: [32, 17, -64, 0, 6, 0], fl: [28, 8, 30, 90, 0], fr: [28, 17, 56, 10, 0], nk: [20, 0, 0], ey: [0.1] }], [3.0, { bd: [0, 0, 0, 0, -6, 0], nk: [6, 0, 0], ey: [0.05] }], [3.35, { nk: [-8, 0, 0], hd: [4, 0, 10], ey: [0.1] }], [3.6, { nk: [-8, 0, 0], hd: [4, 0, -10] }], [3.85, { nk: [-6, 0, 0], hd: [2, 0, 6] }], [4.4, {}], [5.0, { bd: [8, 0, 0, 0, -10, 2], nk: [42, 0, 0], n2: [18, 0, 0], hd: [-6, 0, 0], ey: [0.7], fr: [28, 30, 26, 60, 0] }], [5.7, { bd: [8, 0, 0, 0, -10, 2], nk: [44, 0, 0], n2: [18, 0, 0], hd: [-6, 0, 0], ey: [0.8], fr: [28, 30, 26, 60, 0] }], [6.3, {}]],
};
// (NOTES 497) at a walk: one foot after another, each one still on the ground while he goes over it. u: how far through a stride. STRIDE: how far a stride takes him, in his own centimetres
const STEP = 28, DOWNT = 0.64, FOOT = { hl: 0, fl: 0.25, hr: 0.5, fr: 0.75 };
export const STRIDE = (2 * STEP) / DOWNT;
function amble(c, u) {
  const a = u * TAU, n = Math.sin(a * 2 + 1.2);
  if (FOOT[c] !== undefined) { const f = c[0] === 'f', p = (((u + FOOT[c]) % 1) + 1) % 1, z = f ? 33 : -78; if (p < DOWNT) { const q = p / DOWNT; return f ? [24, 17, z + STEP - 2 * STEP * q, -6 + 22 * q * q, 2] : [26, 17, z + STEP - 2 * STEP * q, -6 + 26 * q * q, 2, 0]; } const q = (p - DOWNT) / (1 - DOWNT), s = q * q * (3 - 2 * q), h = Math.sin(Math.PI * q ** 0.85); return f ? [25, 17 + 27 * h, z - STEP + 2 * STEP * s, 16 * (1 - q) + 56 * h * (1 - 0.6 * q) - 6 * q, 2] : [27, 17 + 21 * h, z - STEP + 2 * STEP * s, 20 * (1 - q) + 40 * h * (1 - 0.6 * q) - 6 * q, 2, 0]; }
  if (c === 'bd') return [0.8 * n, 1.6 * Math.sin(a), 1.8 * Math.sin(a + 0.4), 1.6 * Math.sin(a + 0.4), -3.5 + 2.2 * Math.cos(a * 2 + 0.6), 0]; if (c === 'ch') return [0, -2.4 * Math.sin(a), 0]; if (c === 'nk') return [9 + 4.5 * n, 0, 0]; if (c === 'n2') return [2 + 2 * n, 0, 0]; if (c === 'hd') return [2 - 4.5 * n, 0, 0]; if (c === 'tl') return [5 * Math.sin(a), 14 * Math.sin(a)]; return (REST[PAIR[c] || c]).slice();
}
// at a run: hind feet together, front feet together, his back going like a bow. u: how far through a stride
const RUN = 0.44;
function gallop(c, u, low = 1) {
  const a = u * TAU, s = Math.sin(a), k = Math.cos(a), L = (n) => (low ? LOW[n] || REST[n] : REST[n]); if (c === 'bd') { const b = L('bd'); return [b[0] * 0.6 + 8 * Math.sin(a + 0.7), 0, 2 * s, 0, b[4] * 0.5 + 7 * Math.cos(2 * a), 4 * s]; } if (c === 'ch') return [-9 * k + 3, 0, 0]; if (c === 'nk') { const b = L('nk'); return [b[0] - 6 * Math.sin(a + 0.7), 0, 0]; } if (c === 'n2' || c === 'hd') { const b = L(c); return [b[0] + 3 * k, 0, 0]; }
  if (c === 'hl' || c === 'hr') { const q = a + (c === 'hl' ? 0.32 : 0); return [27, 17 + 38 * Math.max(0, -Math.sin(q)), -80 + 72 * Math.cos(q), 70 * Math.max(0, -Math.sin(q)), 0, 0]; }
  if (c === 'fl' || c === 'fr') { const q = a - 2.9 + (c === 'fr' ? 0.4 : 0); return [25, 17 + 46 * Math.max(0, -Math.sin(q)), 40 + 66 * Math.cos(q), 84 * Math.max(0, -Math.sin(q)), 0]; }
  if (c === 'tl') return [-34 + 8 * k, 0]; if (c === 'jw') return [16 + 6 * k]; return (REST[PAIR[c] || c]).slice();
}
const BONES = ['pel', 'chest', 'neck1', 'neck2', 'head', 'jaw', 'antL', 'antR', 'tail', 'fuL', 'flL', 'fhL', 'fuR', 'flR', 'fhR', 'huL', 'hmL', 'hlL', 'hhL', 'huR', 'hmR', 'hlR', 'hhR'];
const ROLE = { Rump: 0, Body: 1, Neck: 2, Nape: 3, Head: 4, Jaw: 5, AntlerL: 6, AntlerR: 7, ArmUpL: 9, ArmLoL: 10, HandL: 11, ArmUpR: 12, ArmLoR: 13, HandR: 14, ThighL: 15, ShinL: 16, ShankL: 17, FootL: 18, ThighR: 19, ShinR: 20, ShankR: 21, FootR: 22 };
const X1 = V3(), Y1 = V3(), Z1 = V3(), _e = new THREE.Euler(), _m = M4(), _p = V3(), HOOF = Math.atan2(12, 14) / D2R, BP = [0, 134, -20];
const pointed = (m, at, z) => { Z1.copy(z).normalize(); Y1.set(0, 1, 0).addScaledVector(Z1, -Z1.y).normalize(); X1.crossVectors(Y1, Z1); return m.makeBasis(X1, Y1, Z1).setPosition(at); };
const side = (p, e) => V3(p[0] * e, p[1], p[2]), turn = (o, x, y, z) => o.makeRotationFromEuler(_e.set(x * D2R, y * D2R, z * D2R, 'YXZ'));
const BIND = {};
function bindMats(hart) {
  const key = hart ? 'h' : 's'; if (BIND[key]) return BIND[key]; const J = hart ? JH : JS, at = (p, e = 1) => M4().makeTranslation(p[0] * e, p[1], p[2]), L = [at(J.pel), at(J.che), at(J.n1), at(J.n2), at(J.hd), at(J.jw).multiply(M4().makeRotationX(J0)), at(J.al, -1), at(J.al), at(J.tl)];
  for (const e of [-1, 1]) { const [a, b, c, t] = ['fs', 'fk', 'ff', 'ft'].map((k) => side(J[k], e)), n = bend(a, b, c); L.push(frame(M4(), a, b, n), frame(M4(), b, c, n), pointed(M4(), c, t.sub(c))); }
  for (const e of [-1, 1]) { const [a, b, c, d, t] = ['hh', 'hs', 'hk', 'hf', 'ht'].map((k) => side(J[k], e)), n = bend(a, b, c); L.push(frame(M4(), a, b, n), frame(M4(), b, c, n), frame(M4(), c, d, n), pointed(M4(), d, t.sub(d))); }
  return (BIND[key] = { L, I: L.map((m) => m.clone().invert()) });
}

// ------------------------------------------------------------------ the pose, and where it puts every bone
export class Stag {
  // B: whoever has him: { time, walk, stride, hurtT }. hart: as he was
  constructor(B, hart = false) { this.B = B; this.isStag = true; this.hart = hart; this.J = hart ? JH : JS; this.cur = {}; for (const c of CH) this.cur[c] = REST[PAIR[c] || c].slice(); this.from = null; this.n = ''; this.t = 0; this.mix = 1; this.turn = 0.42; this.bm = BONES.map(() => M4()); this.ready = false; this.blink = 2; this.look = null; bindMats(hart);
    // (NOTES 555) his neck comes after his body and his head after that; and it is turned to you, over his shoulder if it must be, but not while he has his antlers down
    this.alive = hart ? null : new Alive({ bd: [4.6, 0.66, 1.4], ch: [4.4, 0.64, 1.4], nk: [3.7, 0.55, 1.2], n2: [3.4, 0.52, 1.1], hd: [3.3, 0.54, 1.1], tl: [2.4, 0.35, 1, 2] }, { h: 222, z: 95, yaw: 44, up: 30, down: 40, f: 2.4, off: { run: 0.2, lope: 0.3, sweep: 0, bound: 0.5, tines: 0.45, graft: 0.9, stuck: 0, skid: 0.6, roar: 0.25, enter: 0, die: 0 } }); }
  set(act) { const n = act ? act.n : ''; if (fresh(this, act)) { this.from = {}; for (const c of CH) this.from[c] = this.cur[c].slice(); this.mix = 0; this.n = n; } this.t = act ? act.t : 0; this.way = act ? act.w : undefined; }
  // stood there, breathing, an ear out for you; or at a trot, his feet going in pairs across
  base(c) {
    const S = REST[PAIR[c] || c].slice(), B = this.B, T = B.time || 0, st = Math.min(1.1, B.stride || 0), br = Math.sin(T * 1.9), w = (B.walk || 0) * 1.15;
    if (c === 'bd') { S[4] += br * 0.7 + Math.abs(Math.sin(w)) * 5 * st - 2 * st; S[0] += Math.sin(w * 2) * 1.6 * st; S[1] += Math.sin(w) * 3 * st; } else if (c === 'nk') { S[0] += -br * 1.1 + st * 8 + Math.sin(w * 2 + 0.6) * 3 * st; S[1] += Math.sin(T * 0.5) * 7 * (1 - st); } else if (c === 'n2') S[1] += Math.sin(T * 0.5 + 0.4) * 6 * (1 - st); else if (c === 'hd') { S[0] += br * 0.8 - Math.sin(w * 2 + 0.6) * 3 * st; S[2] += Math.sin(T * 0.37) * 3; } else if (c === 'tl') S[1] += Math.sin(T * 7) * 14 * Math.max(0, Math.sin(T * 0.7));
    else if (PAIR[c] && st > 0.02) { const k = c === 'fl' || c === 'hr' ? w : w + Math.PI, a = c[0] === 'f' ? 27 : 25; S[2] += -Math.sin(k) * a * st; S[1] += Math.max(0, Math.cos(k)) * 20 * st; S[3] += Math.max(0, Math.cos(k)) * 46 * st; }
    return S;
  }
  sample(c) {
    if (this.n === 'walk') return amble(c, this.t); if (this.n === 'start' && this.way !== undefined && (c in FOOT)) return amble(c, this.way); if (this.n === 'run') return gallop(c, (this.t / RUN) % 1); if (this.n === 'lope') return gallop(c, (this.t / 0.5) % 1, 0); const K = A[this.n]; if (!K) return this.base(c); const P = PAIR[c], at = (k) => k[1][c] || (P && k[1][P]) || this.base(c), t = this.t; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice();
    const u = EASE[q[2] || 's'](clamp((t - p[0]) / Math.max(0.001, q[0] - p[0]), 0, 1)), a = at(p), b = at(q); return a.map((v, j) => v + (b[j] - v) * u);
  }
  sure(k, v, w) { const K = this.K || (this.K = {}); return K[k] || (K[k] = new Sure(v, w)); }
  tick(dt) {
    this.dts = dt;   // (NOTES 558) for the limbs: limbs.js Sure
    const B = this.B; this.mix = Math.min(1, this.mix + dt / (SOFT[this.n] || 0.13)); const k = EASE.s(this.mix), C = this.cur; for (const c of CH) { const s = this.sample(c); if (this.from && k < 1) for (let j = 0; j < s.length; j++) s[j] = lerp(this.from[c][j], s[j], k); C[c] = s; }
    if (this.alive) { this.alive.springs(C, dt, this.n); this.alive.look(this, dt, [C.bd, C.ch], C.hd, [[C.nk, 0.32, 0.24], [C.n2, 0.24, 0.2]]); }
    if (this.n === 'bound') { const u = (this.t - LEAP_UP) / LEAP_T, H = this.rise || LEAP_H; C.rt[2] = u > 0 && u < 1 ? H * 4 * u * (1 - u) : 0; } else if (this.n !== 'hop') C.rt[2] = 0;
    if (this.n === 'see' && this.turnTo !== undefined) { const y = clamp(this.turnTo, -1.35, 1.35) / D2R * Math.sin(Math.PI * clamp(this.t / 3.2, 0, 1)) ** 0.5; C.ch[1] += y * 0.12; C.nk[1] += y * 0.4; C.n2[1] += y * 0.24; C.hd[1] += y * 0.2; }
    const h = Math.max(0, B.hurtT || 0); C.bd[0] -= h * 3; C.nk[0] -= h * 5; C.hd[0] -= h * 4; this.ready = false; if ((this.blink -= dt) < 0) this.blink = 2.4 + Math.random() * 4;
  }
  solve() {
    if (this.ready) return; this.ready = true; const C = this.cur, J = this.J, m = this.bm, b = C.bd, R0 = turn(M4(), b[0], b[1], b[2]), body = R0.clone().setPosition(BP[0] + b[3], BP[1] + b[4], BP[2] + b[5]), on = (M, p, o) => minus(p, o).applyMatrix4(M);
    m[0].copy(R0).setPosition(on(body, J.pel, BP)); const chR = R0.clone().multiply(turn(M4(), ...C.ch)), spM = chR.clone().setPosition(on(body, J.sp, BP)); m[1].copy(chR).setPosition(on(spM, J.che, J.sp)); const nR = chR.clone().multiply(turn(M4(), ...C.nk)); m[2].copy(nR).setPosition(on(m[1], J.n1, J.che)); const oR = nR.clone().multiply(turn(M4(), ...C.n2)); m[3].copy(oR).setPosition(on(m[2], J.n2, J.n1)); const hR = oR.clone().multiply(turn(M4(), ...C.hd)); m[4].copy(hR).setPosition(on(m[3], J.hd, J.n2));
    m[5].copy(m[4]).multiply(_m.makeTranslation(0, J.jw[1] - J.hd[1], J.jw[2] - J.hd[2])).multiply(_m.makeRotationX(C.jw[0] * D2R)); for (const [i, c, e] of [[6, 'al', -1], [7, 'ar', 1]]) { const k = Math.max(0.002, C[c][0]); m[i].copy(m[4]).multiply(_m.makeTranslation(J.al[0] * e, J.al[1] - J.hd[1], J.al[2] - J.hd[2])).multiply(turn(_m, -C[c][1], 0, 0)).multiply(_m.makeScale(k, k, k)); } m[8].copy(m[0]).multiply(_m.makeTranslation(0, J.tl[1] - J.pel[1], J.tl[2] - J.pel[2])).multiply(turn(_m, C.tl[0], C.tl[1], 0));
    for (let i = 0; i < 2; i++) {
      const e = i ? 1 : -1, f = C[i ? 'fr' : 'fl'], s = on(m[1], [J.fs[0] * e, J.fs[1], J.fs[2]], J.che), [k, t, n] = ik(s, V3(f[0] * e, f[1], f[2]), LEN[0], LEN[1], V3(0.1 * e, 0.2, 1), this.sure('f' + i, 9), m[1], this.dts), o = 9 + i * 3; pair(m[o], m[o + 1], s, k, t, n); turn(m[o + 2], HOOF + f[3], f[4] * e, 0).setPosition(t);
      const g = C[i ? 'hr' : 'hl'], h = on(m[0], [J.hh[0] * e, J.hh[1], J.hh[2]], J.pel), q = V3(g[0] * e, g[1], g[2]), a = Math.atan2(q.z - h.z + 14, Math.max(20, h.y - q.y)), th = -a * 0.8 + g[5] * D2R, up = V3(-e, SHANK.y * Math.cos(th) - SHANK.z * Math.sin(th), SHANK.y * Math.sin(th) + SHANK.z * Math.cos(th)), [k2, t2, n2] = ik(h, q.clone().add(up), LEN[2], LEN[3], V3(0.25 * e, 0.2, 1), this.sure('h' + i, 9), m[0], this.dts), ft = t2.clone().sub(up), w = 15 + i * 4; pair(m[w], m[w + 1], h, k2, t2, n2); frame(m[w + 2], t2, ft, n2); turn(m[w + 3], HOOF + g[3], g[4] * e, 0).setPosition(ft);
    }
  }
  matrix(P, out) { const b = ROLE[P.role]; if (b === undefined) return false; this.solve(); const I = P._stag || (P._stag = bindMats(false).I[b].clone().multiply(M4().makeTranslation(P.rest[0] + P.off[0], P.rest[1] + P.off[1], P.rz || 0))); out.multiplyMatrices(this.bm[b], I); return true; }
  flex() { return 0; }
  at(b, x, y, z, root, out = V3()) { this.solve(); return out.set(x, y, z).applyMatrix4(this.bm[b]).applyMatrix4(root); }
  muzzle(root, out) { const J = this.J; return this.at(4, 0, J.muz[1] - J.hd[1], J.muz[2] - J.hd[2], root, out); }
  heart(root, out) { return this.at(1, 17, -8, -20, root, out); }
  crown(e, root, out) { const J = this.J; return this.at(4, J.al[0] * e, J.al[1] - J.hd[1], J.al[2] - J.hd[2], root, out); }
  tine(root, out) { return this.at(7, 52, 96, 10, root, out); }

  // ---- what is drawn
  dress(scene) {
    const D = (this.d = { scene, G: new THREE.Group() }), G = D.G, J = this.J; G.matrixAutoUpdate = false; scene.add(G); D.m0 = toonMaterial({ vcol: true, double: true }); D.m1 = toonMaterial({ vcol: true, double: true, glow: 0.4 }); D.m2 = toonMaterial({ vcol: true, double: true, glow: 1.3 });
    const put = (pair, par, m = D.m0) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const q = new THREE.Mesh(g, m); q.frustumCulled = false; par.add(q); return q; };
    D.hd = new THREE.Group(); D.hd.matrixAutoUpdate = false; G.add(D.hd); D.eyes = [-1, 1].map((e) => { const kind = this.hart ? 2 : e < 0 ? 0 : 1, q = new THREE.Group(); q.position.set(e * J.eye[0], J.eye[1] - J.hd[1], J.eye[2] - J.hd[2]); q.scale.setScalar(J.er / 7.9); D.hd.add(q); const ball = new THREE.Group(); q.add(ball); put(P2.stagEye(kind), ball); put(P2.stagIris(kind), ball, kind === 1 ? D.m2 : D.m1); if (kind !== 1) put(P2.stagShine(), ball, D.m2); const lid = put(P2.stagLid(kind), q); return { e, q, ball, lid }; });
    if (!this.hart) { D.ch = new THREE.Group(); D.ch.matrixAutoUpdate = false; G.add(D.ch); D.heart = new THREE.Group(); D.heart.position.set(15, -8, -20); D.ch.add(D.heart); put(P2.stagHeart(), D.heart, D.m2); }
    G.visible = false; loadRig(this.hart ? 'hart' : 'stag').then((R) => { if (!R || !this.d) return; try { const rg = new Rigged(R); rg.bind(bindMats(this.hart).L); scene.add(rg.mesh); rg.mesh.visible = false; D.rig = rg; } catch (err) { console.warn('the stag could not be fitted', err); } }); return D;
  }
  get dressed() { return !!(this.d && this.d.rig); }
  show(on) { const D = this.d; if (!D) return; D.G.visible = D.on = on && !!D.rig; if (D.rig) D.rig.mesh.visible = D.on; }
  wear(scene, root, o = {}) {
    const D = this.d || this.dress(scene); if (!D.rig) return false; this.solve(); const W = this.W || (this.W = BONES.map(() => M4())); for (let i = 0; i < W.length; i++) W[i].multiplyMatrices(root, this.bm[i]); D.rig.pose(W);
    for (const m of [D.rig.mesh.material, D.m0]) { if (o.tint) m.uniforms.uColor.value.setRGB(o.tint[0], o.tint[1], o.tint[2]); const h = m.uniforms.uHurt; if (h) { const g = o.glow; if (o.flash) h.value.set(1, 0.96, 0.86, 0.72); else if (g) h.value.set(g[0], g[1], g[2], -g[3]); else h.value.set(0, 0, 0, 0); } }
    const T = this.B.time || 0; if (D.heart) { const k = Math.max(0, Math.sin(T * 5.2)) ** 6 + 0.6 * Math.max(0, Math.sin(T * 5.2 - 0.9)) ** 6; D.heart.scale.setScalar(1 + 0.22 * k); D.ch.matrix.copy(W[1]); D.ch.matrixWorldNeedsUpdate = true; const u = D.rig.mesh.material.uniforms; if (u.uLamp) { u.uLamp.value.set(13, 124, -8, 0.16 + 0.3 * k); u.uLampC.value.set(0.8, 1.15, 0.24, 34); } }
    D.hd.matrix.copy(W[4]); D.hd.matrixWorldNeedsUpdate = true; const bl = this.blink < 0.14 ? 1 : 0, lid = Math.max(this.cur.ey[0], bl), at = this.look; _m.copy(W[4]).invert();
    for (const E of D.eyes) { let x = 0, y = E.e * 0.9; if (at) { _p.copy(at).applyMatrix4(_m).sub(E.q.position).normalize(); x = clamp(-Math.asin(clamp(_p.y, -1, 1)), -0.5, 0.6); y = clamp(Math.atan2(_p.x, _p.z), E.e > 0 ? 0.35 : -1.35, E.e > 0 ? 1.35 : -0.35); } E.ball.rotation.set(x, y, 0, 'YXZ'); E.lid.rotation.set(lerp(-0.7, 0.95, clamp(lid, 0, 1)), E.e * 0.9, 0, 'YXZ'); }
    return true;
  }
  undress() { const D = this.d; if (!D) return; this.d = null; D.G.removeFromParent(); if (D.rig) { D.rig.mesh.removeFromParent(); D.rig.dispose(); } for (const m of [D.m0, D.m1, D.m2]) m.dispose(); }
}

// ================================================================== the fight
const PINK = [1, 0.62, 0.78], BONE = [0.94, 0.9, 0.78], rule = (E) => (E.game.descent && E.game.descent.rule) || null, gy = (E, x, z) => (E.game.groundZ ? E.game.groundZ(x, z) : E.game.zoneZ(x, z));
const carry = (E, x, z, y = null) => { E.collides = false; E.pos.set(x, (y === null ? gy(E, x, z) : y) + E.half, z); E.vel.set(0, 0, 0); E.stop(); };
const setDown = (E) => { E.collides = true; E.airUp = false; E.stop(); };
const stand = (E, p) => { const R = rule(E); return R && R.stand ? R.stand(p) : p; }, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isStag ? E.puppet.actor : null);
const aim = (E, d, r = 3000) => { E.aimAt = E.pos.clone().addScaledVector(d, r); };
const rot = (d, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return V3(d.x * c + d.z * s, 0, d.z * c - d.x * s); };
// how far he could run along d before the ground stops or drops, and what it is that stops him
const clearRun = (E, d, max) => { const y0 = E.feet().y, R = rule(E); let y = y0; for (let s = 150; s < max; s += 90) { const x = E.pos.x + d.x * s, z = E.pos.z + d.z * s, g = gy(E, x, z); if (R && R.wallAt && R.wallAt(x, z)) return [s, 'wall']; if (g - y > 150) return [s, 'wall']; if (y - g > 170) return [s - 60, 'edge']; y = g; } return [max, '']; };
export const STAG_MOVES = {
  // he paws the ground, and then he comes: straight, and a long way; and he is on you again as soon as he has turned (NOTES 461: nothing holds him)
  StagCharge(E, dt, C, S) {
    const T = E.bossT, G = E.game, FAST = 2400, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st, W = S.n ? 0.62 : 0.92;
    if (!S.go) {
      E.stop(); E.act = { n: 'charge0', t: t + (0.92 - W) }; if (t < W - 0.36 || !S.d) { S.d = toward(E, foe(E), W - t + Math.min(0.55, C.To.length() / 2700), 0.8); aim(E, S.d, 4000); if (!S.snort) { S.snort = true; G.audio.playAt('S_Groan1', E.pos, 1, 1.15); } } else if (!S.mk) { S.mk = true; [S.len, S.why] = clearRun(E, S.d, 3000); const n = Math.max(2, Math.floor((S.len - 180) / 250)); for (let i = 0; i < n; i++) blow(E, E.pos.clone().addScaledVector(S.d, 280 + i * 250), 200, 0.36 + i * 0.1, 0, AMBER); G.audio.playAt('S_Chain', E.pos, 0.8, 0.5); }
      if (t > W) { S.go = T; S.gone = 0; S.who = new Set(); G.audio.playAt('S_Dash', E.pos, 1.3, 0.5); G.audio.playAt('S_StagRoar', E.pos, 0.8, 1.15); } return;
    }
    const q = T - S.go; if (!S.end) {
      E.act = { n: 'run', t: q }; aim(E, S.d, 4000); const v = FAST * clamp(0.4 + q / 0.2, 0, 1), s = v * dt; S.gone += s; const x = E.pos.x + S.d.x * s, z = E.pos.z + S.d.z * s; carry(E, x, z); E.airUp = true; if ((S.w = (S.w || 0) - dt) <= 0) { S.w = 0.11; G.fx.dust(E.feet().addScaledVector(S.d, -120), [0.52, 0.4, 0.28], 210); G.audio.playAt('S_Stomp', E.pos, 0.8, 1.2); G.shakeAt(E.pos, 260); }
      for (const P of near(E)) { if (S.who.has(P)) continue; const dx = P.pos.x - x, dz = P.pos.z - z, f = dx * S.d.x + dz * S.d.z, r = dx * S.d.z - dz * S.d.x; if (f > -240 && f < 470 && Math.abs(r) < 215 && P.pos.y - 90 < E.feet().y + 300 && P.pos.y + 90 > E.feet().y - 60) { S.who.add(P); P.receiveDamage(E.attackDamage * 1.1, E, true); if (P.applyKnockback) P.applyKnockback(V3(S.d.x * 520 + S.d.z * Math.sign(r || 1) * 640, 640, S.d.z * 520 - S.d.x * Math.sign(r || 1) * 640)); G.audio.playAt('S_Slam', P.pos, 1, 0.8); } }
      if (S.gone >= S.len - (S.why === 'wall' ? 330 : 200)) { S.end = T; S.wall = S.why === 'wall'; } return;
    }
    // off the wall, or round on his heels, and straight into the next thing
    const z = T - S.end; E.act = { n: 'skid', t: z }; if (!S.bump) { S.bump = true; if (S.wall) { G.audio.playAt('S_HitWall', E.pos, 1.1, 0.6); G.shakeAt(E.pos, 600); G.fx.dust(E.feet().addScaledVector(S.d, 300), [0.52, 0.4, 0.28], 300); } } if (z < 0.3) { const v = S.wall ? -420 : 900; carry(E, E.pos.x + S.d.x * v * (0.3 - z) * dt / 0.3, E.pos.z + S.d.z * v * (0.3 - z) * dt / 0.3); } else setDown(E); if (z > 0.14) aim(E, flat(C.To));   /* (NOTES 555) and round to you at once */
    if (z > 0.36) { if (S.n < ph - 1 && Math.hypot(C.To.x, C.To.z) > 620) { S.n++; S.st = T; S.go = S.end = S.mk = S.d = S.snort = S.bump = S.wall = null; return; } const r = Math.hypot(C.To.x, C.To.z), f = facing(E), w = flat(C.To), behind = f.x * w.x + f.z * w.z < -0.2; E.ownNext = r < 760 ? (behind ? 'StagKick' : 'StagSweep') : r < 1500 ? 'StagStomp' : 'StagBound'; E.bossTimer = 0.05; C.done(); }
  },
  // his antlers, across the front of him and back, and he comes in with them (NOTES 547: aimed late, led, held back now and then, as the Gatekeeper's blows are)
  StagSweep(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.k = 0; S.most = 1 + ph; }
    const q = T - S.st, back = S.k % 2 > 0, a = back ? 0.76 : 0.3, h = back ? 0.9 : 0.44, t = drawn(S, q, a, h, [0.56, 0.52, 0.48][ph - 1], S.k ? 0.5 : 1); E.act = { n: 'sweep', t, v: drawRate(S, q) };
    if (!S.on) { const P = foe(E); S.d = toward(E, P, S.th - q, 0.7); aim(E, S.d); if (q >= S.tm) { S.on = true; const w = S.th - q, p = ahead(E, P, w, 0.7), go = room(E, S.d, clamp(Math.hypot(p.x - E.pos.x, p.z - E.pos.z) - 430, 0, 420)); S.v = go / Math.max(0.1, w - 0.03); mark(E, E.pos.clone().addScaledVector(S.d, go), 610, w, 0.85, nextGid(), 31, { kind: 2, half: 1.22, yaw: yawOf(S.d), dir: back ? -1 : 1 }); } }
    if (S.on && q < S.th - 0.02 && S.v > 40) stride(E, S.d, S.v); else E.stop();
    if (!S.sw && t > a) { S.sw = true; G.audio.playAt('S_SwingBig', E.pos, 1.3, back ? 0.8 : 0.7); }
    if (q > S.th + 0.1 && S.k + 1 < S.most && Math.hypot(C.To.x, C.To.z) < 1150) { S.k++; S.st = T - (back ? 0.12 : 0.56); S.th = undefined; S.on = S.sw = false; return; } if (q > S.th + (back ? 0.5 : 0.75)) C.done();
  },
  // up, and down on both front feet; and the roots go on from there
  StagStomp(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, t = drawn(S, T, 0.64, 0.76, [0.66, 0.62, 0.58][ph - 1]); E.stop(); E.act = { n: 'stomp', t, v: drawRate(S, T) };
    if (!S.on) { S.d = toward(E, foe(E), S.th - T + 0.15, 0.8); aim(E, S.d); if (!S.sd) { S.sd = true; G.audio.playAt('S_StagRoar', E.pos, 0.8, 1.3); } if (T >= S.tm) { S.on = true; const w = S.th - T; blow(E, E.pos.clone().addScaledVector(S.d, 330), 330, w, 1.1, AMBER); const L = ph > 1 ? [-40, -14, 14, 40] : [-28, 0, 28]; L.forEach((a, j) => { const d = rot(S.d, a); for (let i = 0; i < 6 + ph; i++) spikes(E, E.pos.clone().addScaledVector(d, 640 + i * 175), 118, w + 0.08 + i * 0.09, 0.75, j); }); } }
    if (!S.hit && T >= S.th) { S.hit = true; G.audio.playAt('S_Slam', E.pos, 1.4, 0.5); G.shakeAt(E.pos, 1000); G.fx.dust(E.feet().addScaledVector(S.d, 260), [0.52, 0.4, 0.28], 420); } if (T > S.th + 0.55) C.done();
  },
  // you are behind him
  StagKick(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.stop(); E.act = { n: 'kick', t: T }; if (!S.on) { S.on = true; S.d = facing(E).negate(); aim(E, S.d, -3000); const g = nextGid(); blow(E, E.pos.clone().addScaledVector(S.d, 420), 235, 0.36, 1.05, AMBER, g); blow(E, E.pos.clone().addScaledVector(S.d, 700), 190, 0.4, 0.9, AMBER, g); }
    if (!S.hit && T > 0.3) { S.hit = true; G.audio.playAt('S_SwingBig', E.pos, 1.3, 0.8); } if (T > 0.95) C.done();
  },
  // over whatever is in between, and down on top of you. It does not matter which floor you are on
  StagBound(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st, land = LEAP_UP + LEAP_T, Q = actor(E); E.act = { n: 'bound', t };
    const L = near(E), P = L[S.n % Math.max(1, L.length)] || G.player, warn = [0.66, 0.62, 0.58][ph - 1], land1 = (k) => { const v = ahead(E, P, land - t, 0.8, 800), to = V3(v.x - S.a.x, 0, v.z - S.a.z), l = to.length(); if (l > 3600) to.multiplyScalar(3600 / l); const q = stand(E, V3(S.a.x + to.x, 0, S.a.z + to.z)); if (k >= 1 || !S.b) S.b = V3(q.x, 0, q.z); else { S.b.x += (q.x - S.b.x) * k; S.b.z += (q.z - S.b.z) * k; } S.b.y = gy(E, S.b.x, S.b.z); S.d = flat(V3(S.b.x - S.a.x + 0.01, 0, S.b.z - S.a.z)); };
    if (!S.on) { aim(E, flat(C.To)); if (t > LEAP_UP - 0.12) { S.on = true; S.a = E.feet(); land1(1); G.audio.playAt('S_Groan1', E.pos, 1, 1.05); } else { E.stop(); return; } }
    if (!S.mk) { land1(1 - Math.exp(-dt * 7)); aim(E, S.d, 4000); if (t >= land - warn) { S.mk = true; blow(E, S.b, 370, land - t, 1.15, AMBER); } }
    if (Q) Q.rise = LEAP_H + Math.max(0, S.b.y - S.a.y) * 0.14; E.act.r = Math.round(S.b.y - S.a.y); if (t > LEAP_UP && !S.up) { S.up = true; G.audio.playAt('S_SwingBig', E.pos, 1.2, 0.6); G.fx.dust(E.feet(), [0.52, 0.4, 0.28], 320); } const u = clamp((t - LEAP_UP) / LEAP_T, 0, 1); if (u > 0 && u < 1) { carry(E, lerp(S.a.x, S.b.x, u), lerp(S.a.z, S.b.z, u), lerp(S.a.y, S.b.y, u)); E.airUp = true; } else setDown(E);
    if (u >= 1 && !S.hit) { S.hit = true; E.pos.y = S.b.y + E.half; const p = E.feet(); G.audio.playAt('S_Slam', p, 1.4, 0.5); G.shakeAt(p, 1000); G.fx.dust(p, [0.52, 0.4, 0.28], 420); }
    if (S.n < ph - 1 && t > land + 0.32) { S.n++; S.st = T - 0.04; S.on = S.up = S.hit = S.mk = false; S.b = null; return; } if (t > land + 0.62) C.done();
  },
  // Bloom's: petals like knives, a whole gale of them, and he turns his head with you in it
  StagPetals(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.stop(); E.act = { n: 'petals', t: T }; const To = flat(C.To); if (!S.d) { const f = facing(E), s = Math.sign(f.x * To.z - f.z * To.x) || 1; S.s = s; S.d = rot(To, s * 34); S.a = Math.atan2(S.d.x, S.d.z); G.audio.playAt('S_Groan2', E.pos, 1, 1.2); for (let i = 0; i < 6; i++) blow(E, E.pos.clone().addScaledVector(S.d, 420 + i * 210), 60 + i * 16, 0.55, 0, PINK); }
    if (T > 0.55 && T < 2.2) { const want = Math.atan2(To.x, To.z), d = Math.atan2(Math.sin(want - S.a), Math.cos(want - S.a)), step = (0.86 + 0.12 * (E.phase || 1)) * dt; S.a += clamp(d, -step, step); if ((S.w = (S.w || 0) - dt) <= 0) { S.w = 0.18; G.audio.playAt('S_Wings', E.pos, 0.8, 1.5); } } aim(E, V3(Math.sin(S.a), 0, Math.cos(S.a))); if (T > 2.5) C.done();
  },
  // Wither's: the points off his own antler, three at a throw
  StagTines(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); E.act = { n: 'tines', t: T }; const d = flat(C.To); aim(E, d); S.i = S.i || 0;
    if (S.i < 3 && T > 0.34 + S.i * 0.5) { const L = near(E), P = L[S.i % Math.max(1, L.length)] || G.player, v = P.vel || V3(), i = S.i++, from = E.feet().addScaledVector(d, 190).add(V3(0, 720, 0)), n = 3 + ph, sp = 1800, to = P.pos.clone().add(V3(0, -20, 0)), tm = from.distanceTo(to) / sp; to.x += v.x * tm * (i % 2 ? 0.95 : 0.6); to.z += v.z * tm * (i % 2 ? 0.95 : 0.6); for (let j = 0; j < n; j++) { const a = (j - (n - 1) / 2) * 7, q = to.clone().sub(from), h = rot(q, a); h.y = q.y; h.normalize(); G.projectiles.spawn({ hostile: true, pos: from.clone(), vel: h.multiplyScalar(sp), gravity: 0, damage: E.attackDamage * 0.42, splash: 0, life: 3, kind: 'Tine', color: BONE, radius: 24 }); } G.audio.playAt('S_SwingBig', E.pos, 1.1, 1.4); G.audio.playAt('S_Blade', E.pos, 0.8, 0.7 + i * 0.06); }
    if (T > 1.8) C.done();
  },
  // he puts his antlers in the floor, and they take: two knots come up, and he feeds. Shoot them out and he cannot get loose again
  StagGraft(E, dt, C, S) {
    const T = E.bossT, G = E.game, R = rule(E), ph = E.phase || 1; E.stop(); E.act = { n: 'graft', t: T }; if (!R || !R.knotUp) { if (T > 1.2) C.done(); return; } if (!S.d) { S.d = flat(C.To); aim(E, S.d); blow(E, E.pos.clone().addScaledVector(S.d, 300), 300, 0.54, 1, AMBER); }
    if (!S.in && T > 0.54) { S.in = true; G.audio.playAt('S_Slam', E.pos, 1.3, 0.45); G.shakeAt(E.pos, 900); R.knotUp(E); say(E, 'HE IS GRAFTED TO THE FLOOR', PINK); } if (!S.in) return;
    if ((S.rt = (S.rt === undefined ? 0.7 : S.rt) - dt) <= 0 && T < 7.4) { S.rt = [1.0, 0.9, 0.78][ph - 1]; for (const P of near(E)) { const at = ahead(E, P, 0.7, 0.8), g = nextGid(); blow(E, at, 190, 0.7, 0.7, AMBER, g, 3); for (let i = 0; i < 2 + ph; i++) { const a = i / (2 + ph) * 6.283 + T; blow(E, at.clone().add(V3(Math.cos(a) * 330, 0, Math.sin(a) * 330)), 125, 0.8, 0.6, AMBER, g, 3); } } }
    const n = R.knotsLeft(); if (T > 1.2 && n > 0) { E.health = Math.min(E.maxHealth, E.health + E.maxHealth * 0.0065 * n * dt); E.graftT = G.time + 0.2; } if (T > 1.2 && n === 0) { say(E, 'CUT LOOSE'); G.audio.playAt('S_Gib', E.pos, 1.3, 0.6); C.done(); return; } if (T > 8) { R.knotDown(); C.done(); }
  },
};
export function stagPick(E, dist, ph, kids, add) {
  const close = dist < 560, far = dist > 1300, f = facing(E), P = E.game.net.targetOf(E), d = P ? flat(P.pos.clone().sub(E.pos)) : f, back = f.x * d.x + f.z * d.z < -0.25, dy = P ? Math.abs(P.pos.y - 90 - E.feet().y) : 0; if (dy > 320) { add('StagBound', 5); add('StagTines', 1); return; } if (back && close) { add('StagKick', 6); add('StagBound', 1.4); return; }
  add('StagSweep', close ? 3.4 : 0); add('StagStomp', close ? 2 : far ? 1 : 2.4); add('StagCharge', far ? 2.6 : close ? 0.3 : 1.8); add('StagBound', far ? 2.2 : 1.2); add('StagPetals', far ? 0.6 : close ? 1 : 2.4); add('StagTines', close ? 0.6 : 2.2);
}
// what of a hit he feels
export function stagHit(E, dmg, dir, role) {
  const T = E.game.time, Q = actor(E); if (E.graftT > T) { E.hitMark = 'shield'; if (!(E.xSay > T)) { E.xSay = T + 3; say(E, 'SHOOT THE KNOTS', PINK); } return dmg * 0.55; } if (role === 'Head' || role === 'Jaw') return dmg * 1.15; if (role && role.startsWith('Antler')) return dmg * 0.6;
  if (role === 'Body' || role === 'Rump') { const B = E.puppet, y = B && B.yaw3 !== undefined ? B.yaw3 : E.yaw, r = dir ? -(dir.x * Math.cos(y) - dir.z * Math.sin(y)) / (Math.hypot(dir.x, dir.z) || 1) : 0; if (r > 0.3 && role === 'Body') { E.hitMark = 'crit'; return dmg * 1.5; } if (r < -0.3) { E.hitMark = 'shield'; return dmg * 0.75; } } void Q; return dmg * 0.95;
}
// every machine, every frame: the gale out of his mouth and its own player in it; the light behind his ribs
export function stagTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || !B.feet || E.dead) return; const G = E.game, P = G.player, a = E.act; Q.look = P.eye ? P.eye() : P.pos; if (!E.remote && E.bossAttack < 0 && E.collides === false) setDown(E); if (E.remote && a && a.n === 'bound' && a.r) Q.rise = LEAP_H + Math.max(0, a.r) * 0.14; if (!E.remote && (E.phase || 1) !== (E.phSeen || 1)) { E.phSeen = E.phase || 1; E.graftDue = true; } if (E.graftDue && !E.remote && !(E.phaseT > 0) && E.bossAttack < 0 && !(E.exposedT > 0)) { E.graftDue = false; if (E.queue) E.queue.length = 0; E.ownNext = 'StagGraft'; E.bossTimer = 0.15; }
  const y = B.yaw3, f = V3(Math.sin(y), 0, Math.cos(y)); if (a && a.n === 'petals' && a.t > 0.55 && a.t < 2.2) {
    const m = Q.muzzle(B.rootMatrix(), _p).clone(); for (let i = 0; i < 3; i++) { const w = rot(f, frandRange(-8.5, 8.5)), c = i % 3 ? [0.96, 0.56, 0.7, 1] : [1, 0.84, 0.88, 1], sp = frandRange(1300, 1900); G.fx.add({ pos: m.clone().add(V3(frandRange(-30, 30), frandRange(-30, 30), frandRange(-30, 30))), vel: w.multiplyScalar(sp).add(V3(0, frandRange(-560, -240), 0)), drag: 0.5, life: 0.85, size0: frandRange(20, 34), c0: c, inner: [1, 0.9, 0.92], chip: i === 2 && Math.random() < 0.4 ? 5 : 4, tex: 'FX_Shard' });   /* (NOTES 523) petals: they were round spots of pink */ }
    if (!P.dead && (E.petT = (E.petT || 0) - dt) <= 0) { const dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, l = Math.hypot(dx, dz) || 1, c = (dx * f.x + dz * f.z) / l; if (l < 1500 && l > 120 && c > Math.cos((9 + 40 / (l / 100 + 1)) * D2R) && Math.abs(P.pos.y - 90 - B.feet.y) < 420) { E.petT = 0.24; P.receiveDamage(E.attackDamage * 0.24, E, true); if (P.applyKnockback) P.applyKnockback(V3(f.x * 260, 60, f.z * 260)); G.audio.playAt('S_HitFlesh', P.pos, 0.6, 1.5); } }
  }
  if (!P.dead && Q.cur.rt[2] < 30 && !(a && a.n === 'run')) { const dx = P.pos.x - B.feet.x, dz = P.pos.z - B.feet.z, u = dx * f.x + dz * f.z, v = dx * f.z - dz * f.x, U = clamp(u, -190, 170), r = Math.hypot(u - U, v), R0 = 135; if (r < R0 && P.pos.y - 90 < B.feet.y + 330) { const k = Math.min(R0 - r, 900 * dt) / (r || 1), pu = (u - U) * k, pv = (v || 1) * k; P.pos.x += f.x * pu + f.z * pv; P.pos.z += f.z * pu - f.x * pv; } }
  if (a && a.n === 'enter' && a.t < 2.2) { const R = rule(E); if (R && R.stagYaw !== undefined) B.yaw3 = R.stagYaw; }
  if (Q.dressed) { Q.heart(B.rootMatrix(), _p); G.fx.halo(_p, [0.7, 1, 0.25], 210, 0.5); }
}
void ground; void _p;
