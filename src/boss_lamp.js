// (NOTES 473) The Lamplighter. The lamp on the end of Platform One, that got up and went on with the work after everybody had gone. He is as tall
// as eleven gnomes, on two iron shafts, with a railway coat on, and his head hangs from the end of his neck: the lantern, and the light in it.
// That is the soft part of him, and all through the fight it can be shot; nothing else has to happen first.
//   What he does is a lamplighter's work (NOTES 473; made harder and less regular in 478). The lamps of the hall are his: he lights them two at a
//   time, from where he stands, and a line of flame runs across the floor from the one to the other, comes and goes, for as long as both of them
//   burn. And he can go out in one place and come out of any lamp that burns, swinging. Shoot a lamp out and its line is gone, he cannot come out
//   of it, and what is in it comes down burning on whoever stands under it. (rules_halt.js has the lamps.)
//   He draws on the floor with his pole, and where he has drawn the gas comes up and catches: jump it. He puts things out, with a brass snuffer
//   the size of a hut, now quick, now held a moment. He turns the gas on, and sets it off, cloud after cloud. He swings his ladder round him an
//   inch off the ground, either way: jump that. He throws the lanterns off his belt. He opens his mouth: get behind something.
//
// He is rigid pieces on bones (props_lamp.js), so there is nothing to load. Lengths are his own centimetres, angles degrees, in the frame of his feet:
// x to his key hand, y up, z ahead.
//   rt whole [pitch, ahead, up]   pv hips [x, y, z, pitch, yaw, roll]   ch trunk on hips   nk neck on trunk   ln lantern, over and above how it hangs
//   mo [mouth open, eyes narrowed]   hr hl hands [x, y, z]   po pole [tipped ahead, turned, leant]   pg how far up it he holds it   tw the other hand on it too
//   fr fl ankles [x, y, z, toe up, turned]   ld ladder [0 on his back .. 1 in his hands, x, y, z, turned, tipped]   ho the free hand open   fx [flame, blue]
import * as THREE from 'three';
import { frandRange } from './data.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { addBlight, madeHere } from './blight.js';
import { frame, ik, Sure, pair } from './limbs.js';
import { V3, clamp, lerp, flat, ground, facing, near, blow, nextGid, AMBER, fresh } from './bosskit.js';
import { Alive } from './alive.js';
import * as P2 from './props_lamp.js';

const D2R = Math.PI / 180, TAU = Math.PI * 2, M4 = () => new THREE.Matrix4(), DM = P2.DIM, EASE = { s: (t) => t * t * (3 - 2 * t), i: (t) => t * t * t, q: (t) => t * t, o: (t) => 1 - (1 - t) ** 3, l: (t) => t, b: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
const REST = { rt: [0, 0, 0], pv: [0, 268, 0, 0, 0, 0], ch: [16, 0, 0], nk: [-6, 0, 0], ln: [0, 0, 0], mo: [0.2, 0.15], hr: [82, 236, 58], hl: [-66, 214, 34], po: [2, 0, -4], pg: [-22], tw: [0], fr: [25, 30, 12, 0, 6], fl: [-25, 30, -10, 0, -6], ld: [0, 0, 150, 90, 0, 0], ho: [0], fx: [1, 0] };
const CH = Object.keys(REST), DUTY = 0.56;   // (DUTY: how much of a stride a foot is on the ground)
// ================================================================== the poses
const STOOP = { pv: [0, 222, -10, 18, 0, 0], ch: [40, 0, 0], nk: [-14, 0, 0] }, TALL = { pv: [0, 274, 0, -6, 0, 0], ch: [-14, 0, 0], nk: [-16, 0, 0] };
const DRAW0 = { pv: [0, 236, -8, 10, 26, 0], ch: [28, 24, 0], hr: [118, 210, -20], hl: [64, 150, 40], tw: [1], po: [112, 70, 0], pg: [30], ln: [0, 14, 0], fr: [38, 30, -34, 0, 24], fl: [-28, 30, 40, 0, -4] };
const HOLD = { ld: [1, 0, 150, 92, 0, 0], hr: [30, 150, 92], hl: [-30, 150, 92] };
const A = {
  // he has the last lamp of the hall alight when you come in, and turns round
  enter: [[0, { pv: [0, 274, 0, 0, 0, 0], ch: [-8, 0, 0], nk: [-20, 0, 0], hr: [54, 330, 70], po: [16, 0, 0], pg: [-60], mo: [0, 0.7] }], [0.7, { pv: [0, 274, 0, 0, 0, 0], ch: [-8, 0, 0], nk: [-20, 0, 0], hr: [54, 336, 74], po: [18, 0, 0], pg: [-60], mo: [0, 0.7] }], [1.1, { ch: [10, 46, 0], nk: [-4, 30, 0], ln: [0, 40, 0], mo: [0, 0.4] }, 'o'], [1.7, { ch: [18, 30, 0], nk: [4, 20, 0], ln: [10, 30, 0], mo: [0.1, 0] }], [2.2, { ...TALL, hr: [110, 330, 10], hl: [-116, 300, 30], ho: [1], mo: [1, 0], fx: [2, 0], ln: [-24, 0, 0] }, 'b'], [2.9, { ...TALL, hr: [114, 336, 8], hl: [-120, 306, 28], ho: [1], mo: [1, 0], fx: [2.2, 0], ln: [-28, 0, 6] }], [3.5, {}]],
  roar: [[0, { ...STOOP, mo: [0, 0.6] }], [0.45, { ...TALL, hr: [116, 330, 10], hl: [-120, 306, 24], ho: [1], mo: [1, 0], fx: [2.2, 0], ln: [-26, 0, 0] }, 'b'], [0.8, { ...TALL, ch: [-16, 8, 3], hr: [118, 336, 8], hl: [-124, 312, 22], ho: [1], mo: [1, 0], fx: [2.6, 0], ln: [-28, 10, 6] }], [1.2, { ...TALL, ch: [-16, -8, -3], hr: [118, 336, 8], hl: [-124, 312, 22], ho: [1], mo: [1, 0], fx: [2.4, 0], ln: [-28, -10, -6] }], [1.7, {}]],
  // the wick of the pole along the floor, from one side of him right round to the other
  draw: [[0, {}], [0.34, DRAW0, 'o'], [0.46, { ...DRAW0, ch: [30, 30, 0] }], [0.86, { pv: [0, 226, 4, 16, -24, 0], ch: [34, -40, 0], hr: [-34, 176, 92], hl: [-86, 130, 34], tw: [1], po: [112, -76, 0], pg: [30], ln: [0, -20, 0], fr: [30, 30, 44, 0, -10], fl: [-34, 30, -20, 0, -30] }, 's'], [1.1, { pv: [0, 230, 4, 14, -22, 0], ch: [30, -38, 0], hr: [-34, 190, 88], hl: [-86, 142, 34], tw: [1], po: [106, -78, 0], pg: [30], ln: [0, -20, 0], fr: [30, 30, 44, 0, -10], fl: [-34, 30, -20, 0, -30] }], [1.5, {}]],
  // the head of the pole up over him, and down: what is on it covers a hut
  snuff: [[0, {}], [0.3, { pv: [0, 272, -10, -6, 0, 0], ch: [-12, 0, 0], nk: [6, 0, 0], hr: [42, 372, -6], hl: [6, 320, -14], tw: [1], po: [-34, 0, 0], pg: [-30], ln: [8, 0, 0], fr: [28, 30, 44, 0, 6], fl: [-28, 30, -34, 0, -8], mo: [0.6, 0] }, 'o'], [0.5, { pv: [0, 274, -14, -8, 0, 0], ch: [-14, 0, 0], nk: [8, 0, 0], hr: [42, 380, -12], hl: [6, 326, -22], tw: [1], po: [-42, 0, 0], pg: [-30], ln: [8, 0, 0], fr: [28, 30, 44, 0, 6], fl: [-28, 30, -34, 0, -8], mo: [0.8, 0] }], [0.62, { pv: [0, 214, 30, 26, 0, 0], ch: [44, 0, 0], nk: [-24, 0, 0], hr: [30, 140, 128], hl: [2, 150, 70], tw: [1], po: [84, 0, 0], pg: [-60], fr: [30, 30, 74, 0, 6], fl: [-30, 30, -60, -20, -8], mo: [0.3, 0.4] }, 'q'], [0.82, { pv: [0, 210, 30, 27, 0, 0], ch: [45, 0, 0], nk: [-24, 0, 0], hr: [30, 136, 128], hl: [2, 146, 70], tw: [1], po: [85, 0, 0], pg: [-60], fr: [30, 30, 74, 0, 6], fl: [-30, 30, -60, -20, -8], mo: [0.2, 0.5] }], [1.15, {}]],
  // a lantern off the belt, over his shoulder and away; and the next
  lob: [[0, {}], [0.16, { ch: [24, -16, 0], hl: [-44, 268, 26], pv: [0, 262, 0, 4, -8, 0], ho: [0] }, 'o'], [0.36, { ch: [2, -40, -4], hl: [-96, 372, -52], pv: [0, 268, -8, -2, -14, 0], ln: [0, 22, 0], ho: [0], fl: [-28, 30, -34, 0, -20], fr: [28, 30, 30, 0, 4] }, 's'], [0.46, { ch: [30, 26, 4], hl: [-30, 300, 128], pv: [0, 260, 10, 8, 12, 0], ln: [0, -10, 0], ho: [1], fl: [-28, 30, -34, -10, -20], fr: [28, 30, 30, 0, 4] }, 'q'], [0.62, { ch: [30, 28, 4], hl: [-18, 240, 116], pv: [0, 258, 8, 8, 12, 0], ho: [1], fl: [-28, 30, -34, 0, -20], fr: [28, 30, 30, 0, 4] }], [0.8, {}]],
  // the ladder off his back, down low, and round with it, twice in a second and a half
  ladder: [[0, {}], [0.3, { ...STOOP, ld: [1, 0, 330, -30, 0, 60], hr: [30, 340, -20], hl: [-30, 340, -20], ch: [4, 0, 0] }, 'o'], [0.62, { pv: [0, 196, -6, 22, 0, 0], ch: [46, -10, 0], nk: [-30, 0, 0], ld: [1, 0, 34, 104, 78, 0], hr: [26, 48, 96], hl: [-26, 48, 96], fr: [42, 30, 30, 0, 20], fl: [-42, 30, -10, 0, -20], mo: [0.5, 0.2] }], [0.84, { pv: [0, 192, -6, 22, 0, 0], ch: [47, -14, 0], nk: [-30, 0, 0], ld: [1, 0, 30, 104, 78, 0], hr: [26, 44, 96], hl: [-26, 44, 96], fr: [42, 30, 30, 0, 20], fl: [-42, 30, -10, 0, -20], mo: [0.8, 0] }], [2.6, { pv: [0, 192, -6, 22, 0, 0], ch: [47, -14, 0], nk: [-30, 0, 0], ld: [1, 0, 30, 104, 78, 0], hr: [26, 44, 96], hl: [-26, 44, 96], fr: [42, 30, 30, 0, 20], fl: [-42, 30, -10, 0, -20], mo: [0.8, 0] }], [2.95, { ...STOOP, ld: [1, 0, 320, -30, 0, 50], hr: [30, 330, -20], hl: [-30, 330, -20], ch: [6, 0, 0] }], [3.3, {}]],
  // bent double with his face down among you, and the gas full on
  breath: [[0, {}], [0.5, { pv: [0, 264, -24, -4, 0, 0], ch: [-20, 0, 0], nk: [-20, 0, 0], ln: [-30, 0, 0], mo: [0.1, 0.8], fx: [0.4, 0], hr: [96, 250, 10], hl: [-92, 240, 10], ho: [1] }, 'o'], [0.72, { pv: [0, 214, 26, 24, 0, 0], ch: [44, 0, 0], nk: [24, 0, 0], ln: [2, 0, 0], mo: [1, 0], fx: [2.6, 0], hr: [96, 200, 24], hl: [-94, 190, 24], ho: [1], fr: [34, 30, 50, 0, 10], fl: [-34, 30, -44, 0, -10] }, 'q'], ...Array.from({ length: 11 }, (_, i) => [0.95 + i * 0.2, { pv: [0, 214 + (i % 2) * 3, 26, 24, 0, 0], ch: [44 + (i % 2) * 2, 0, 0], nk: [24, 0, 0], ln: [2 + (i % 2) * 4, 0, 0], mo: [0.86 + (i % 2) * 0.14, 0], fx: [2.6, 0], hr: [96, 200, 24], hl: [-94, 190, 24], ho: [1], fr: [34, 30, 50, 0, 10], fl: [-34, 30, -44, 0, -10] }]), [3.4, {}]],
  // up on his toes with the pole, to a lamp
  light: [[0, {}], [0.4, { pv: [0, 274, 6, -4, 0, 0], ch: [-10, 0, 0], nk: [-10, 0, 0], ln: [-18, 0, 0], hr: [44, 372, 84], po: [26, 0, 0], pg: [-40], mo: [0, 0.5] }, 'o'], [0.75, { pv: [0, 274, 8, -4, 0, 0], ch: [-11, 0, 0], nk: [-10, 0, 0], ln: [-20, 0, 4], hr: [42, 378, 92], po: [30, 0, 0], pg: [-40], mo: [0.3, 0.3], fx: [1.6, 0] }], [1.1, {}]],
  // in on himself, down to the flame of him, and gone; and out of a lamp somewhere else with the snuffer already on its way down
  step: [[0, {}], [0.3, { pv: [0, 150, -10, 26, 0, 0], ch: [54, 0, 0], nk: [26, 0, 0], ln: [20, 0, 0], hr: [58, 190, 60], hl: [-46, 150, 70], pg: [-40], mo: [0.2, 0.9], fx: [2.6, 0] }, 'q'], [1.0, { pv: [0, 150, -10, 26, 0, 0], ch: [54, 0, 0], nk: [26, 0, 0], ln: [20, 0, 0], hr: [42, 330, 10], hl: [6, 290, 10], tw: [1], po: [-34, 0, 0], pg: [-30], mo: [0.6, 0], fx: [2.6, 0] }], [1.18, { pv: [0, 274, -14, -8, 0, 0], ch: [-14, 0, 0], nk: [8, 0, 0], hr: [42, 380, -12], hl: [6, 326, -22], tw: [1], po: [-42, 0, 0], pg: [-30], ln: [8, 0, 0], fr: [28, 30, 44, 0, 6], fl: [-28, 30, -34, 0, -8], mo: [1, 0], fx: [2.4, 0] }, 'o'], [1.36, { pv: [0, 214, 30, 26, 0, 0], ch: [44, 0, 0], nk: [-24, 0, 0], hr: [30, 98, 126], hl: [2, 118, 70], tw: [1], po: [100, 0, 0], pg: [18], fr: [30, 30, 74, 0, 6], fl: [-30, 30, -60, -20, -8], mo: [0.3, 0.4] }, 'q'], [1.56, { pv: [0, 210, 30, 27, 0, 0], ch: [45, 0, 0], nk: [-24, 0, 0], hr: [30, 96, 126], hl: [2, 116, 70], tw: [1], po: [100, 0, 0], pg: [18], fr: [30, 30, 74, 0, 6], fl: [-30, 30, -60, -20, -8], mo: [0.3, 0.4] }], [1.95, {}]],
  // the foot of the pole on the floor, twice: open the taps
  tap: [[0, {}], [0.2, { hr: [84, 306, 56], po: [0, 0, -4], ch: [4, 0, 0], pv: [0, 274, 0, -2, 0, 0], mo: [0.5, 0] }, 'o'], [0.32, { hr: [84, 214, 60], po: [2, 0, -4], ch: [22, 4, 0], pv: [0, 262, 2, 2, 0, 0], mo: [0.2, 0] }, 'q'], [0.46, { hr: [84, 306, 56], po: [0, 0, -4], ch: [4, 0, 0], pv: [0, 274, 0, -2, 0, 0], mo: [0.5, 0] }, 'o'], [0.58, { hr: [84, 212, 60], po: [2, 0, -4], ch: [24, 4, 0], pv: [0, 260, 2, 3, 0, 0], mo: [0.9, 0], fx: [1.8, 0] }, 'q'], [0.9, { hr: [84, 216, 60], hl: [-100, 280, 40], ho: [1], ch: [10, 0, 0], mo: [0.9, 0], fx: [1.8, 0] }], [1.3, {}]],
  call: [[0, {}], [0.4, { ...TALL, hr: [70, 420, 10], po: [0, 0, -30], pg: [-40], hl: [-100, 280, 30], ho: [1], mo: [0.7, 0], fx: [1.8, 0] }, 'o'], ...[0.7, 0.95, 1.2, 1.45].map((t, i) => [t, { ...TALL, hr: [70 + (i % 2 ? -22 : 22), 424, 10], po: [0, 0, i % 2 ? 26 : -34], pg: [-40], hl: [-100, 280, 30], ho: [1], mo: [0.8, 0], fx: [2, 0], ln: [-10, 0, i % 2 ? 10 : -10] }]), [1.8, {}]],
  // his light goes: down on his knees, the neck of him over, and out
  die: [[0, { ...TALL, hr: [110, 320, -10], hl: [-116, 300, -10], ho: [1], mo: [1, 0], fx: [2.6, 0.2], ln: [-30, 0, 14] }], [0.5, { pv: [0, 250, -20, -10, 10, 6], ch: [-6, 14, 8], nk: [10, 0, 0], hr: [96, 230, 30], hl: [-80, 250, 40], ho: [1], mo: [0.8, 0.2], fx: [1.2, 0.3], ln: [0, 0, -20] }, 'o'], [1.1, { pv: [0, 140, -34, 14, 6, 4], ch: [34, 8, 6], nk: [30, 0, 0], hr: [70, 70, 90], hl: [-64, 80, 80], ho: [1], mo: [0.4, 0.5], fx: [0.7, 0.5], fr: [30, 30, 30, 0, 14], fl: [-34, 24, -74, 50, -10] }, 'q'], [1.7, { pv: [4, 96, -40, 22, 4, 10], ch: [48, 6, 10], nk: [44, 0, 6], hr: [80, 24, 100], hl: [-60, 24, 96], ho: [1], mo: [0.1, 0.8], fx: [0.25, 0.6], fr: [36, 30, 20, 0, 24], fl: [-34, 20, -110, 60, -14], ln: [10, 0, 0] }, 'q'], [2.4, { pv: [8, 78, -44, 30, 4, 16], ch: [56, 6, 14], nk: [52, 0, 10], hr: [92, 14, 104], hl: [-58, 14, 100], ho: [1], mo: [0, 1], fx: [0, 1], fr: [40, 30, 12, 0, 30], fl: [-36, 18, -118, 64, -16], ln: [16, 10, 0] }, 's'], [9, { pv: [8, 78, -44, 30, 4, 16], ch: [56, 6, 14], nk: [52, 0, 10], hr: [92, 14, 104], hl: [-58, 14, 100], ho: [1], mo: [0, 1], fx: [0, 1], fr: [40, 30, 12, 0, 30], fl: [-36, 18, -118, 64, -16], ln: [16, 10, 0] }]],
};
export const LADR = [0.84, 2.6];   // the ladder is going round between these, twice; a full turn of it is this long
export const STEP = [0.3, 0.62, 1.0, 1.36];   // the step through the light: he folds up; he is somewhere else; he comes out; the snuffer is down
const laddering = (n) => n === 'ladder' || n === 'ladder2';
const BONES = ['pel', 'chest', 'neck', 'lan', 'upR', 'foR', 'haR', 'upL', 'foL', 'haL', 'thR', 'shR', 'ftR', 'thL', 'shL', 'ftL', 'pole', 'bell', 'lad', 'tlR', 'tlL', 'scf'], BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
const ROLE = { Rump: 0, Body: 1, Neck: 2, Head: 3, ArmUpR: 4, ArmLoR: 5, HandR: 6, ArmUpL: 7, ArmLoL: 8, HandL: 9, ThighR: 10, ShinR: 11, FootR: 12, ThighL: 13, ShinL: 14, FootL: 15 };
const _e = new THREE.Euler(), _m = M4(), _n = M4(), _p = V3(), _q = new THREE.Quaternion(), X1 = V3(), Y1 = V3(), Z1 = V3(), turn = (o, x, y, z) => o.makeRotationFromEuler(_e.set(x * D2R, y * D2R, z * D2R, 'YXZ')), tr = (x, y, z) => _n.makeTranslation(x, y, z);
export function lampBody() { addBlight('B_Lamplight', { height: 560, beast: false, lean: 0, reach: 1, parts: P2.HITS().map(([role, at, L]) => ({ role, at, geos: L })) }); }
madeHere('B_Lamplight', lampBody);

// ------------------------------------------------------------------ the pose, and where it puts every bone
export class Lamplighter {
  constructor(B) { this.B = B; this.isLamp = true; this.cur = {}; for (const c of CH) this.cur[c] = REST[c].slice(); this.from = null; this.n = ''; this.t = 0; this.mix = 1; this.turn = 0.3; this.bm = BONES.map(() => M4()); this.ready = false; this.sw = { x: 0, z: 0, vx: 0, vz: 0, px: 0, pz: 0, ax: 0, az: 0, on: false }; this.spin = 0; this.look = null; this.lit = 1; this.st = 0; this.sp = 0; this.gk = 0; this.fell = 0; this.fold = 0;
    // (NOTES 555) his lantern hangs on its hook and turns to you, wherever the rest of him is facing; but not while he breathes out of it
    this.alive = new Alive({ pv: [4.2, 0.6, 1.4, 0], ch: [4, 0.58, 1.4], nk: [3.1, 0.5, 1.1] }, { h: 420, z: 30, yaw: 34, up: 18, down: 22, f: 2.2, off: { breath: 0, ladder: 0, ladder2: 0, step: 0, enter: 0, roar: 0.4, goes: 0.5, die: 0 } }); }
  set(act) { const n = act ? act.n : ''; if (fresh(this, act)) { this.from = {}; for (const c of CH) this.from[c] = this.cur[c].slice(); this.mix = 0; this.n = n; } this.t = act ? act.t : 0; }
  // half a stride, by how fast he is going
  half() { return 26 + 56 * Math.min(1.1, this.st); }
  // stood there with his weight on the pole; or going along, a leg at a time, like something on stilts
  base(c) {
    const S = REST[c].slice(), B = this.B, T = B.time || 0, st = this.st, br = Math.sin(T * 1.5), w = this.gk * TAU, sn = Math.sin(w), cs = Math.cos(w), A2 = this.half();
    if (c === 'pv') { S[1] += br * 1.6 - 16 * st + Math.abs(cs) * 15 * st; S[0] += sn * 7 * st; S[4] = cs * 9 * st; S[5] = sn * 3 * st; S[3] = 4 * st; } else if (c === 'ch') { S[0] += br * 1.4 + 5 * st; S[1] = -cs * 12 * st + Math.sin(T * 0.43) * 6 * (1 - st); S[2] = -sn * 2 * st; } else if (c === 'nk') { S[0] += -br * 1.2; S[1] = Math.sin(T * 0.43 + 0.6) * 7 * (1 - st); } else if (c === 'ln') { S[1] = Math.sin(T * 0.43 + 0.9) * 8 * (1 - st); } else if (c === 'hl') { S[2] += cs * 34 * st; S[1] += Math.max(0, cs) * 14 * st; S[0] -= 6 * st; } else if (c === 'hr') { S[1] += Math.max(0, sn) * 18 * st; S[2] += sn * 26 * st; } else if (c === 'po') S[0] += -sn * 9 * st;
    else if (c === 'fr' || c === 'fl') { const u = this.gk + (c === 'fr' ? 0 : 0.5), k = u - Math.floor(u), on = Math.min(1, st * 3.2), z = k < DUTY ? A2 * (1 - 2 * k / DUTY) : lerp(-A2, A2, EASE.s((k - DUTY) / (1 - DUTY))), q = k < DUTY ? 0 : Math.sin(Math.PI * (k - DUTY) / (1 - DUTY)); S[2] = lerp(S[2], z, on); S[1] += q * 52 * on; S[3] = q * -30 * on; S[0] *= 1 - 0.16 * on; }
    return S;
  }
  sample(c) { const K = A[this.n]; if (!K) return this.base(c); const at = (k) => k[1][c] || this.base(c), t = this.t; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice(); const u = EASE[q[2] || 's'](clamp((t - p[0]) / Math.max(0.001, q[0] - p[0]), 0, 1)), a = at(p), b = at(q); return a.map((v, j) => v + (b[j] - v) * u); }
  sure(k, v, w) { const K = this.K || (this.K = {}); return K[k] || (K[k] = new Sure(v, w)); }
  tick(dt) {
    this.dts = dt;   // (NOTES 558) for the limbs: limbs.js Sure
    const B = this.B, f0 = B.feet; if (f0) { let ds = 0; if (this.fx0 !== undefined) { const y = B.yaw3 || 0; ds = (f0.x - this.fx0) * Math.sin(y) + (f0.z - this.fz0) * Math.cos(y); if (Math.abs(ds) > 220) ds = 0; } this.fx0 = f0.x; this.fz0 = f0.z; this.sp += (ds / Math.max(dt, 1e-3) - this.sp) * Math.min(1, dt * 7); this.st = clamp(Math.abs(this.sp) / 360, 0, 1.15); if (this.st < 0.04) this.st = 0; const a = this.gk; this.gk += ds / (B.baseScale || 3) / (2 * this.half()) * DUTY; if (this.st > 0.12 && !this.n) { if (Math.floor(this.gk) !== Math.floor(a)) this.fell = 1; else if (Math.floor(this.gk + 0.5) !== Math.floor(a + 0.5)) this.fell = -1; } }
    this.mix = Math.min(1, this.mix + dt / 0.16); const k = EASE.s(this.mix), C = this.cur; for (const c of CH) { const s = this.sample(c); if (this.from && k < 1) for (let j = 0; j < s.length; j++) s[j] = lerp(this.from[c][j], s[j], k); C[c] = s; }
    { const L = this.alive; L.springs(C, dt, this.n); L.look(this, dt, [[C.pv[3], C.pv[4], C.pv[5]], C.ch], C.nk); if (L.on && L.w > 0.01) C.ln[1] = lerp(C.ln[1], clamp(L.a.y, -120, 120) - 0.8 * (C.pv[4] + C.ch[1] + C.nk[1]), L.w); }
    const h = Math.max(0, B.hurtT || 0); C.ch[0] -= h * 5; C.nk[0] -= h * 7; this.fold = this.n === 'step' ? (this.t < STEP[0] ? 0 : this.t < STEP[0] + 0.12 ? EASE.q((this.t - STEP[0]) / 0.12) : this.t < STEP[2] ? 1 : this.t < STEP[2] + 0.2 ? 1 - EASE.b((this.t - STEP[2]) / 0.2) : 0) : 0;
    if (laddering(this.n) && this.t > LADR[0] && this.t < LADR[1]) { const u = (this.t - LADR[0]) / (LADR[1] - LADR[0]); this.spin = (this.n === 'ladder2' ? 1 : -1) * TAU * 2 * (u < 0.12 ? u * u / 0.24 : u - 0.06) / 0.94; } else this.spin = 0; this.ready = false; this.solve();
    // the lantern on its hook: it hangs, and it is late for everything
    const S = this.sw, f = B.feet, sc = 1 / (B.baseScale || 3), y = (B.yaw3 || 0) + this.spin, H = _p.setFromMatrixPosition(this.bm[3]), wx = (f ? f.x : 0) * sc + H.x * Math.cos(y) + H.z * Math.sin(y), wz = (f ? f.z : 0) * sc - H.x * Math.sin(y) + H.z * Math.cos(y); if (!S.on || Math.hypot(wx - S.px, wz - S.pz) > 260) { S.on = true; S.ux = S.uz = 0; } else { const vx = (wx - S.px) / Math.max(dt, 1e-3), vz = (wz - S.pz) / Math.max(dt, 1e-3), ax = clamp((vx - S.ux) / Math.max(dt, 1e-3), -5200, 5200), az = clamp((vz - S.uz) / Math.max(dt, 1e-3), -5200, 5200); S.ux = vx; S.uz = vz; const q = Math.min(dt, 0.033); S.vx += (-ax * 0.0095 * 1 - S.x * 34 - S.vx * 2.6) * q; S.vz += (-az * 0.0095 - S.z * 34 - S.vz * 2.6) * q; S.x = clamp(S.x + S.vx * q, -0.85, 0.85); S.z = clamp(S.z + S.vz * q, -0.85, 0.85); } S.px = wx; S.pz = wz; this.ready = false;
  }
  solve() {
    if (this.ready) return; this.ready = true; const C = this.cur, m = this.bm, b = C.pv, wind = Math.sin((this.B.time || 0) * 2.1) * 3, st = this.st, spin = this.spin ? M4().makeRotationY(this.spin) : null;
    turn(m[0], b[3], b[4], b[5]).setPosition(b[0], b[1], b[2]); m[1].copy(m[0]).multiply(tr(0, DM.belt, 0)).multiply(turn(_m, ...C.ch)); m[2].copy(m[1]).multiply(tr(DM.neck[0], DM.neck[2], DM.neck[1])).multiply(turn(_m, ...C.nk));
    // it hangs straight down whatever his neck does, and faces the way his neck does
    { const H = V3(DM.hook[0], DM.hook[2], DM.hook[1]).applyMatrix4(m[2]), e = m[2].elements, yw = Math.atan2(-e[2], e[0]) / D2R, S = this.sw, y = (this.B.yaw3 || 0) + this.spin, sx = S.x * Math.cos(y) - S.z * Math.sin(y), sz = S.x * Math.sin(y) + S.z * Math.cos(y); m[3].makeRotationX(-sz).multiply(_m.makeRotationZ(sx)).multiply(turn(_n, C.ln[0], yw * 0.8 + C.ln[1], C.ln[2])).setPosition(H); }
    // the ladder: across his back; or in his two hands
    const L = C.ld, back = M4().copy(m[1]).multiply(tr(0, 44, -34)).multiply(turn(_m, 0, 0, 24)); { const out = turn(M4(), 0, L[4], 0).multiply(turn(_m, 90 - L[5] * 1, 0, 0)).setPosition(L[1], L[2], L[3]); this.mixM(m[18], back, out, clamp(L[0], 0, 1)); }
    // arms: the key hand, which has the pole; the other
    const sh = (e) => V3(e * DM.sh[0], DM.sh[2], 0).applyMatrix4(m[1]), stow = clamp(L[0] * 1.4, 0, 1), hr = V3(...C.hr), po = turn(M4(), C.po[0], C.po[1], 0).multiply(turn(_m, 0, 0, C.po[2])).setPosition(hr).multiply(tr(0, -C.pg[0], 0));
    if (stow > 0) { const onb = M4().copy(m[1]).multiply(tr(6, 20, -30)).multiply(turn(_m, 0, 0, -28)); this.mixM(m[16], po, onb, EASE.s(stow)); } else m[16].copy(po);
    const hands = [hr.clone(), V3(...C.hl)]; if (C.tw[0] > 0 && stow < 0.5) hands[1].lerp(V3(0, C.pg[0] - 58, 0).applyMatrix4(m[16]), C.tw[0]); if (L[0] > 0.4) for (const [i, e] of [[0, 1], [1, -1]]) hands[i].lerp(V3(e * 21, L[2] < 100 ? -96 : 0, 0).applyMatrix4(m[18]), clamp((L[0] - 0.4) / 0.5, 0, 1));
    for (const [i, e] of [[0, 1], [1, -1]]) { const s = sh(e), [k, t, n] = ik(s, hands[i], DM.up, DM.fore, V3(e * 0.9, -0.5, -0.55), this.sure('a' + i), m[1], this.dts), o = 4 + i * 3; pair(m[o], m[o + 1], s, k, t, n); const grip = L[0] > 0.5 ? X1.setFromMatrixColumn(m[18], 1) : i && C.tw[0] < 0.5 ? null : X1.setFromMatrixColumn(m[16], 1); Z1.copy(t).sub(k).normalize(); if (grip) { X1.normalize(); Z1.addScaledVector(X1, -Z1.dot(X1)).normalize(); Y1.crossVectors(Z1, X1); m[o + 2].makeBasis(X1, Y1, Z1).setPosition(t); } else { Y1.set(0, 1, 0.1).addScaledVector(Z1, -Z1.y).normalize(); X1.crossVectors(Y1, Z1).normalize(); Y1.crossVectors(Z1, X1); m[o + 2].makeBasis(X1, Y1, Z1).setPosition(t); } }
    for (const [i, e] of [[0, 1], [1, -1]]) { const f = C[i ? 'fl' : 'fr'], h = V3(e * 19, -4, 0).applyMatrix4(m[0]), [k, t, n] = ik(h, V3(f[0], f[1], f[2]), DM.thigh, DM.shin, V3(e * 0.22, 0.1, 1)), o = 10 + i * 3; pair(m[o], m[o + 1], h, k, t, n); turn(m[o + 2], f[3], f[4], 0).setPosition(t); }
    // the snuffer hangs from the head of the pole, mouth down
    { const H = V3(P2.SNUFF[0], P2.SNUFF[2], P2.SNUFF[1]).applyMatrix4(m[16]), S = this.sw; m[17].makeRotationX(-S.z * 0.5 + 0.04 * wind).multiply(_m.makeRotationZ(S.x * 0.5)).setPosition(H); }
    for (const [i, e] of [[0, 1], [1, -1]]) m[19 + i].copy(m[0]).multiply(tr(e * 14, DM.belt + 4, -17)).multiply(turn(_m, -b[3] * 0.8 - 6 - 20 * st + wind * (0.6 + 0.3 * e), 0, e * (4 + wind * 0.5))); m[21].copy(m[1]).multiply(tr(-16, DM.neck[2] + 4, 12)).multiply(turn(_m, -C.ch[0] * 0.9 - 14 * st + wind * 2, 0, 6 + wind * 1.4));
    if (spin) for (const q of m) q.premultiply(spin);
    if (this.fold > 0.001 || this.fold < -0.001) { const k = Math.max(0.012, 1 - this.fold), w = Math.max(0.012, 1 - this.fold * 0.96); _m.makeScale(w, k, w).setPosition(0, 300 * (1 - k), 0); for (const q of m) q.premultiply(_m); }   // drawn in to the height of his lantern: what hits him goes by the same bones, and there is nothing of him to hit
  }
  // between two places for the same thing
  mixM(o, a, b, k) { if (k <= 0) return o.copy(a); if (k >= 1) return o.copy(b); const p = V3(), q = new THREE.Quaternion(), s = V3(), r = V3(); a.decompose(p, q, s); b.decompose(r, _q, s); return o.compose(p.lerp(r, k), q.slerp(_q, k), s.set(1, 1, 1)); }
  matrix(P, out) { const b = ROLE[P.role]; if (b === undefined) return false; this.solve(); out.copy(this.bm[b]); return true; }
  flex() { return 0; }
  at(b, x, y, z, root, out = V3()) { this.solve(); return out.set(x, y, z).applyMatrix4(this.bm[BI[b]]).applyMatrix4(root); }
  mouth(root, out) { return this.at('lan', 0, P2.MOUTHZ, 34, root, out); }
  wick(root, out) { return this.at('pole', 0, DM.pole[0] + 14, 0, root, out); }

  // ---- what is drawn
  dress(scene) {
    const D = (this.d = { scene, G: new THREE.Group(), b: [] }), G = D.G; G.matrixAutoUpdate = false; scene.add(G); D.m0 = toonMaterial({ vcol: true, double: true }); D.m1 = toonMaterial({ vcol: true, double: true, glow: 1.0 }); D.m2 = toonMaterial({ vcol: true, double: true, glow: 1.5 }); D.m3 = toonMaterial({ vcol: true, double: true, glow: 0.9 });
    for (let i = 0; i < BONES.length; i++) { const g = new THREE.Group(); g.matrixAutoUpdate = false; G.add(g); D.b.push(g); } const put = (pair, b, m = D.m0) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const q = new THREE.Mesh(g, m); q.frustumCulled = false; (typeof b === 'string' ? D.b[BI[b]] : b).add(q); return q; };
    put(P2.pelvis(), 'pel'); put(P2.beltGlow(), 'pel', D.m3); put(P2.trunk(), 'chest'); put(P2.neck(), 'neck'); put(P2.scarf(), 'scf'); put(P2.lantern(), 'lan'); D.gl = put(P2.glass(), 'lan', D.m1); D.eye = put(P2.eyes(), 'lan', D.m2); D.mo = put(P2.mouth(), 'lan', D.m2); const f = new THREE.Group(); f.position.set(0, -10, 0); D.b[BI.lan].add(f); D.fl = f; put(P2.flame(0), f, D.m2); const w = new THREE.Group(); w.position.set(0, DM.pole[0] + 10, 0); D.b[BI.pole].add(w); D.wk = w; put(P2.flame(0), w, D.m2);
    for (const s of ['R', 'L']) { put(P2.upArm(), 'up' + s); put(P2.foreArm(), 'fo' + s); put(P2.thigh(), 'th' + s); put(P2.shin(s === 'L' ? 1 : 0), 'sh' + s); put(P2.foot(s === 'L' ? 1 : 0), 'ft' + s); put(P2.tail(s === 'R' ? 1 : -1), 'tl' + s); } D.hr = put(P2.hand(0), 'haR'); D.h0 = put(P2.hand(0), 'haL'); D.h1 = put(P2.hand(1), 'haL'); put(P2.pole(), 'pole'); put(P2.snuffer(), 'bell'); put(P2.ladder(), 'lad'); G.visible = false; return D;
  }
  get dressed() { return !!this.d; }
  show(on) { const D = this.d; if (D) D.G.visible = D.on = on; }
  wear(scene, root, o = {}) {
    const D = this.d || this.dress(scene), C = this.cur, T = this.B.time || 0; this.solve(); D.G.matrix.copy(root); D.G.matrixWorldNeedsUpdate = true; for (let i = 0; i < BONES.length; i++) { D.b[i].matrix.copy(this.bm[i]); D.b[i].matrixWorldNeedsUpdate = true; }
    if (o.tint) D.m0.uniforms.uColor.value.setRGB(o.tint[0], o.tint[1], o.tint[2]); const h = D.m0.uniforms.uHurt; if (h) { const g = o.glow; if (o.flash) h.value.set(1, 0.96, 0.86, 0.72); else if (g) h.value.set(g[0], g[1], g[2], -g[3]); else h.value.set(0, 0, 0, 0); }
    const li = this.lit, fk = 0.86 + 0.1 * Math.sin(T * 13) + 0.07 * Math.sin(T * 31 + 1), F = C.fx[0]; D.h0.visible = C.ho[0] < 0.5 || C.tw[0] > 0.5 || C.ld[0] > 0.5; D.h1.visible = !D.h0.visible; D.m1.uniforms.uGlow.value = 0.8 * li * fk * (0.7 + 0.3 * F); D.m2.uniforms.uGlow.value = 1.2 * li * (0.9 + 0.12 * F); D.m3.uniforms.uGlow.value = 0.8 * li; D.m1.uniforms.uColor.value.setScalar(0.25 + 0.75 * li); D.m2.uniforms.uColor.value.setScalar(0.12 + 0.88 * li); D.m3.uniforms.uColor.value.setScalar(0.3 + 0.7 * li);
    const op = 0.16 + 1.5 * C.mo[0], nr = 1 - 0.86 * C.mo[1]; D.mo.scale.set(1 + 0.06 * C.mo[0], op, 1); D.mo.position.y = P2.MOUTHZ * (1 - op) - 6 * C.mo[0]; D.eye.scale.set(1, nr, 1); D.eye.position.y = -72 * (1 - nr); const s = li * F * fk; D.fl.scale.set(0.8 * Math.sqrt(s) + 0.001, 0.95 * s + 0.001, 0.8 * Math.sqrt(s) + 0.001); D.wk.scale.setScalar((0.5 + 0.12 * F) * li * fk + 0.001); D.wk.rotation.y = T * 3; D.fl.rotation.y = T * 2.2; const e = this.bm[BI.pole].elements; D.wk.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(e[1], e[5], e[9]).normalize()); return true;
  }
  undress() { const D = this.d; if (!D) return; this.d = null; D.G.removeFromParent(); for (const m of [D.m0, D.m1, D.m2, D.m3]) m.dispose(); }
}

// ================================================================== the fight
const GOLD = [1, 0.78, 0.36], rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isLamp ? E.puppet.actor : null), aim = (E, d, r = 3000) => { E.aimAt = E.pos.clone().addScaledVector(d, r); };
const rot = (d, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return V3(d.x * c + d.z * s, 0, d.z * c - d.x * s); }, pose = (n, t) => ({ n, t });
// how far off the head of the pole comes down, by which hold he takes on it: near, middling, far
const HOLDS = [[96, 783], [18, 1014], [-60, 1236]]; HOLDS.forEach(([pg], i) => { A['snuff' + i] = A.snuff.map(([t, p, e]) => [t, p.pg ? { ...p, pg: [t > 0.55 ? pg : p.pg[0]], ...(t > 0.55 && t < 1 ? { hr: [30, 98, 126], hl: [2, 118, 70], po: [100, 0, 0] } : {}) } : p, ...(e ? [e] : [])]); });
const LAD = { ld: [1, 0, 34, 214, 0, -12.6] }; A.ladder = A.ladder.map(([t, p, e]) => [t, p.ld && t > 0.5 && t < 2.7 ? { ...p, ...LAD } : p, ...(e ? [e] : [])]); A.ladder2 = A.ladder;
// his own lines on the floor; without a level's rule to draw them, blows laid along where they would have been
const lines = (E, c, L) => { const R = rule(E); if (R && R.gasLines) { R.gasLines(c, L, E.attackDamage * 0.62); return; } for (const q of L) for (let r = q.r0 + 120; r < q.r1; r += 260) blow(E, c.clone().add(V3(Math.sin(q.a) * r, 0, Math.cos(q.a) * r)), 110, (q.draw || 0.35) + (q.hold || 0.45), 0.6, AMBER, 0, 0); };
const own = (E, C, a = 0.3, b = 0.95) => { C.done(); E.bossTimer = frandRange(a, b) * [1, 0.72, 0.5][(E.phase || 1) - 1]; };   // done, and how soon the next of them comes: never the same wait twice
const led = (E, n, k) => { const L = near(E), P = L[n % Math.max(1, L.length)] || E.game.player, v = P.vel || V3(); return V3(P.pos.x + v.x * k, P.pos.y, P.pos.z + v.z * k); };
export const LAMP_MOVES = {
  // he draws on the floor, and what he has drawn catches: a fan of it toward you; the spokes of a wheel, that go round; or bars right across where you are, every other one and then the rest
  LampDraw(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); E.act = pose('draw', T); if (!S.d) { S.d = flat(C.To); aim(E, S.d); G.audio.playAt('S_Fuse', E.pos, 1, 0.8); const K = ['fan', 'bars', ...(ph > 1 ? ['wheel'] : [])].filter((k) => k !== E.drew); S.k = E.drew = K[Math.floor(Math.random() * K.length)]; }
    if (!S.go) { S.d = flat(led(E, 0, 0.35).sub(E.pos)); aim(E, S.d); }   // (NOTES 555) he goes on turning with you till he draws
    if (!S.go && T > 0.46) { S.go = true; const a0 = Math.atan2(S.d.x, S.d.z), c = ground(E, E.pos), L = []; if (S.k === 'wheel') { const n = ph > 2 ? 5 : 4, w = (Math.random() < 0.5 ? -1 : 1) * (0.44 + 0.08 * ph); for (let i = 0; i < n; i++) L.push({ a: a0 + 0.4 + i * TAU / n, r0: 150, r1: 3300, draw: 0.4, hold: 0.7, burn: 5.2, w }); } else if (S.k === 'fan') { const n = 3 + 2 * Math.min(2, ph), s = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) { const o = s * (i - (n - 1) / 2) * 20 * D2R; L.push({ a: a0 + o, r0: 160, r1: 3300, draw: 0.3 + 0.09 * i, hold: 0.5, burn: 2.4, w: 0 }); } }
      else { const m = ground(E, led(E, 0, 0.75)), a = a0 + (Math.random() < 0.5 ? 1 : -1) * frandRange(0.5, 1.1), u = V3(Math.sin(a), 0, Math.cos(a)), v = V3(u.z, 0, -u.x), n = ph > 1 ? 6 : 5, gap = 300; for (let i = 0; i < n; i++) { const q = m.clone().addScaledVector(v, (i - (n - 1) / 2) * gap).addScaledVector(u, -1500), late = i % 2 ? 0.85 : 0; lines(E, ground(E, q), [{ a, r0: 0, r1: 3000, draw: 0.35, hold: 0.55 + late, burn: 1.5, w: 0 }]); } }
      if (L.length) lines(E, c, L); G.audio.playAt('S_SwingBig', E.pos, 1, 0.8); }
    if (T > 1.35) own(E, C);
  },
  // the snuffer, on whoever is nearest, and then again: at once, or held up there a moment first
  LampSnuff(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; S.m = ph + (Math.random() < 0.5 ? 1 : 0); } const t = T - S.st; E.stop();
    if (!S.d) { const to = led(E, S.n, 0.4).sub(E.pos).setY(0), r = to.length(); S.w = [0, 0, 0.24, 0.46][Math.floor(Math.random() * 4)]; S.d = flat(to); S.h = r < 870 ? 0 : r < 1095 ? 1 : 2; aim(E, S.d); }
    const IN = 0.62 + S.w; E.act = pose('snuff' + S.h, t < 0.5 ? t : t < 0.5 + S.w ? 0.5 - 0.02 * Math.sin((t - 0.5) * 40) : t - S.w); if (t < 0.34 + S.w * 0.6) { S.d = flat(led(E, S.n, 0.35).sub(E.pos)); aim(E, S.d); } else if (!S.mk) { S.mk = true; S.at = E.pos.clone().addScaledVector(S.d, HOLDS[S.h][1]); blow(E, S.at, 285, IN - t + 0.02, 1.2, AMBER); G.audio.playAt('S_SwingBig', E.pos, 1.1, 0.66); }
    if (!S.hit && t > IN) { S.hit = true; G.audio.playAt('S_Snuff', S.at, 1.3, 0.94 + 0.1 * Math.random()); G.shakeAt(S.at, 800); } if (S.n < S.m && t > IN + 0.3) { S.n++; S.st = T; S.d = null; S.mk = S.hit = false; return; } if (t > IN + 0.5) own(E, C);
  },
  // round him with the ladder, an inch off the floor, twice, one way or the other (lampTick finds out who did not jump)
  LampLadder(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.stop(); if (!S.k) S.k = Math.random() < 0.5 ? 'ladder' : 'ladder2'; E.act = pose(S.k, T); if (!S.d) { S.d = flat(C.To); aim(E, S.d); G.audio.playAt('S_Chain', E.pos, 1, 0.7); for (let i = 0; i < 12; i++) blow(E, E.pos.clone().add(V3(Math.sin(i / 12 * TAU) * 720, 0, Math.cos(i / 12 * TAU) * 720)), 230, LADR[0], 0, GOLD); }
    if (T > 0.7) aim(E, flat(C.To));   // it goes right round him, whichever way he stands: he comes round to you as he swings it
    const n = Math.floor((T - LADR[0]) / 0.44); if (T > LADR[0] && T < LADR[1] && n !== S.n) { S.n = n; G.audio.playAt('S_SwingBig', E.pos, 1.2, 0.8 + 0.1 * (n % 2)); G.fx.dust(E.feet(), [0.6, 0.54, 0.46], 220); } if (T > 3.1) own(E, C);
  },
  // the lanterns off his belt: on you, in a row across the way you are going, or all round you
  LampLob(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.act = pose('lob', t); aim(E, flat(C.To));
    if (!S.go && t > 0.45) { S.go = true; const L = near(E), P = L[S.n % Math.max(1, L.length)] || G.player, v = P.vel || V3(), from = E.feet().addScaledVector(facing(E), 260).add(V3(0, 960, 0)), k = 2 + ph, how = Math.floor(Math.random() * 3), sp = Math.hypot(v.x, v.z), go = sp > 120 ? V3(v.x / sp, 0, v.z / sp) : flat(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z)), r0 = Math.random() * TAU; G.audio.playAt('S_SwingBig', E.pos, 1, 1.2);
      for (let i = 0; i < k; i++) { const at = V3(P.pos.x, 0, P.pos.z); if (how === 0) { const a = i ? Math.random() * TAU : 0, r = i ? frandRange(230, 520) : 0; at.x += v.x * 0.8 + Math.sin(a) * r; at.z += v.z * 0.8 + Math.cos(a) * r; } else if (how === 1) { const o = (i - (k - 1) / 2) * 290, d = 260 + sp * 0.75; at.x += go.x * d + go.z * o; at.z += go.z * d - go.x * o; } else { const a = r0 + i * TAU / k, r = i === 0 ? 0 : 360; at.x += v.x * 0.5 + Math.sin(a) * r; at.z += v.z * 0.5 + Math.cos(a) * r; }
        const to = ground(E, at), fl = 0.95 + i * 0.1, vel = to.clone().sub(from).divideScalar(fl); vel.y = ((to.y - from.y) + 0.5 * 980 * 1.6 * fl * fl) / fl; G.projectiles.spawn({ hostile: true, pos: from.clone(), vel, gravity: 1.6, damage: 0, splash: 0, life: fl + 0.05, kind: 'Lamp', color: [1, 0.7, 0.3], radius: 34 }); blow(E, to, 180, fl, 0.8, AMBER, 0, 0); (E.pools = E.pools || []).push([G.time + fl, to]); } }
    if (S.n < ph && t > 0.6) { S.n++; S.st = T; S.go = false; return; } if (t > 0.8) own(E, C);
  },
  // his face down among you with the mouth of it open, and the gas full on, from one side round to the other; and later on, now and then, half way and back
  LampBreath(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); E.act = pose('breath', T); if (!S.d) { S.d = true; const To = flat(C.To), f = facing(E); S.s = Math.sign(f.x * To.z - f.z * To.x) || (Math.random() < 0.5 ? 1 : -1); S.a = Math.atan2(To.x, To.z) + S.s * 58 * D2R; G.audio.playAt('S_LampRoar', E.pos, 1, 1.25); }
    // (NOTES 555) it comes round after you, past you, and back: heavy to swing, but it does not go off to where you are not
    if (T > 0.72 && T < 3.1) { const w = led(E, 0, 0.25).sub(E.pos), q = Math.atan2(w.x, w.z) - S.a, m = 0.98 + 0.1 * ph; S.v = S.v === undefined ? -S.s * m : S.v + (clamp(Math.atan2(Math.sin(q), Math.cos(q)) * 4, -m, m) - S.v) * (1 - Math.exp(-dt * 2.4)); S.a += S.v * dt; } aim(E, V3(Math.sin(S.a), 0, Math.cos(S.a))); if (T > 3.35) own(E, C);
  },
  // up with the pole, from where he stands: a spark off it to each of two lamps, and the floor between them
  LampLight(E, dt, C, S) {
    const T = E.bossT, R = rule(E); if (!R || !R.lightPair) { C.done(); return; } E.stop(); if (!S.d || T > 0.66) { S.d = flat(C.To); aim(E, S.d); } E.act = pose('light', T); if (!S.go && T > 0.62) { S.go = true; R.lightPair(E); E.lightAt = E.game.time + 7; } if (T > 0.95) own(E, C, 0.15, 0.6);
  },
  // out here, and in out of a lamp near one of you, with the snuffer coming down
  LampStep(E, dt, C, S) {
    const T = E.bossT, G = E.game, R = rule(E); E.stop(); if (!S.on) { S.on = true; const q = R && R.stepLamp ? R.stepLamp(E, led(E, Math.floor(Math.random() * 4), 0.3)) : null; if (!q) { C.done(); E.stepAt = G.time + 4; E.bossTimer = 0.05; return; } S.q = q; E.stepAt = G.time + 8; aim(E, flat(C.To)); }
    E.act = pose('step', T); const { i, at } = S.q; if (!S.gone && T > STEP[1]) { S.gone = true; E.pos.set(at.x, at.y + E.half, at.z); E.vel.set(0, 0, 0); S.d = flat(led(E, 0, 0.3).sub(E.pos)); aim(E, S.d); E.puppet && (E.puppet.yaw3 = Math.atan2(S.d.x, S.d.z)); }
    if (S.gone && !S.mk && T > STEP[1] + 0.08) { S.mk = true; S.d = flat(led(E, 0, 0.35).sub(E.pos)); aim(E, S.d); S.to = E.pos.clone().addScaledVector(S.d, HOLDS[1][1]); const g = nextGid(), left = STEP[3] - T + 0.02; blow(E, S.to, 300, left, 1.2, AMBER, g); blow(E, E.pos, 300, left, 0.9, AMBER, g); }
    if (!S.hit && T > STEP[3]) { S.hit = true; G.audio.playAt('S_Snuff', S.to, 1.3, 0.9); G.shakeAt(S.to, 900); } if (T > 1.8) { own(E, C, 0.05, 0.3); void i; }
  },
  // the taps opened: a cloud of gas on everybody, more of them between, and one sets off the next, outward from him
  LampLeak(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); E.act = pose('tap', T); if (!S.d) { S.d = flat(C.To); aim(E, S.d); } else if (T > 0.62) aim(E, flat(C.To)); const k = T > 0.32 ? (T > 0.58 ? 2 : 1) : 0; if (k !== (S.k || 0)) { S.k = k; G.audio.playAt('S_LampStep', E.pos, 1.2, 1.1 + 0.2 * k); }
    // (NOTES 555) one cloud after another, every other one on whoever is there by then, and each goes off its own second after: they lay where he had been when the taps were opened, and the last went off three seconds later
    if (T > 0.58) { const L = S.L || (S.L = []), n = 4 + 3 * ph, M = near(E).length || 1; if (!S.g) S.g = nextGid(); while (L.length < n && T > 0.58 + L.length * 0.13) { let g = null; for (let i = 0; i < 12; i++) { const k = L.length, p = led(E, k, i ? 0.5 : 0.95); let q; if (k < M || (k % 2 === 0 && i < 1)) q = p; else if (k % 3 === 0) { const u = frandRange(0.3, 0.85); q = V3(E.pos.x + (p.x - E.pos.x) * u + frandRange(-260, 260), 0, E.pos.z + (p.z - E.pos.z) * u + frandRange(-260, 260)); } else { const a = Math.random() * TAU, r = frandRange(300, 820); q = V3(p.x + Math.sin(a) * r, 0, p.z + Math.cos(a) * r); } g = ground(E, q); if (L.every((o) => Math.hypot(o.x - g.x, o.z - g.z) > 210)) break; } L.push(g); blow(E, g, 290, 1.12, 0.95, AMBER, S.g, 7); } S.go = L.length >= n; }
    if (S.go && T > 1.35) own(E, C);
  },
  // he shakes the light at the ticket windows, and they come out of them
  LampCall(E, dt, C, S) {
    const T = E.bossT, G = E.game, R = rule(E), ph = E.phase || 1; E.stop(); E.act = pose('call', T); if (!S.go && T > 0.7) { S.go = true; G.audio.playAt('S_Bell', E.pos, 1, 1.3); if (R && R.windows) R.windows(4 + 3 * ph); else for (let i = 0; i < 4 + 2 * ph; i++) { const at = G.findFreeLocationNear(E.pos, 500, 1300); if (at) G.spawnEnemy(E.boss.minion, at.add(V3(0, 90, 0)), false, -1, 1, 0.7, 0, false); } } if (T > 1.6) own(E, C);
  },
};
export function lampPick(E, dist, ph, kids, add) {
  const close = dist < 620, far = dist > 1500, R = rule(E), T = E.game.time, pairs = R && R.pairs ? R.pairs() : 9, burning = R && R.badLamps ? R.badLamps() : 0;
  add('LampSnuff', far ? 0 : close ? 1.8 : 3); add('LampLadder', dist < 900 ? 3 : 0); add('LampDraw', far ? 2.4 : 2); add('LampLob', close ? 0.8 : 2.2); add('LampBreath', dist < 1500 ? 1.8 : 0.8); add('LampLeak', 2.3); if (pairs < ph && !(E.lightAt > T)) add('LampLight', 4.5); if (burning && !(E.stepAt > T)) add('LampStep', far ? 6 : 2.4); if (kids < 8 && !(E.knockAt > T)) add('LampCall', 1.5);
}
// what of a hit he feels: the lantern is glass
export function lampHit(E, dmg, dir, role) { if (role === 'Head') { E.hitMark = 'crit'; return dmg * 1.45; } return dmg * 0.92; }
// every machine, every frame: his feet; the ladder going round; the gas out of his mouth; and the one player who is this machine's to mind
export function lampTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || !B.feet || E.dead) return; const G = E.game, P = G.player, a = E.act, T = G.time; if (E.pools) E.pools = E.pools.filter(([t, at]) => { if (T < t) return true; if (!E.remote) { const H = G.hazards.fire(at, E.attackDamage * 0.24, 150, 3.4 + (E.phase || 1) * 0.6); if (H) H.label = E.boss.name; } G.audio.playAt('S_Gas', at, 0.8, 1.2); return false; });
  if (!E.remote) E.xRate = 1.25;
  if (Q.fell) { const p = Q.at(Q.fell > 0 ? 'ftR' : 'ftL', 0, -28, 0, B.rootMatrix()).clone(); Q.fell = 0; G.audio.playAt('S_LampStep', p, 1, 0.94 + 0.1 * Math.random()); G.fx.dust(p, [0.66, 0.58, 0.46], 100); G.shakeAt(p, 170); }
  const root = B.rootMatrix(); if (a && laddering(a.n) && a.t > LADR[0] && a.t < LADR[1] && !P.dead) {
    const y = B.yaw3 + Q.spin, dx = P.pos.x - B.feet.x, dz = P.pos.z - B.feet.z, r = Math.hypot(dx, dz), an = Math.atan2(dx, dz), d = Math.atan2(Math.sin(an - y), Math.cos(an - y)), was = E.ladD; E.ladD = d; if (was !== undefined && r > 200 && r < 1080 && Math.abs(d - was) < 1.6 && was * d <= 0 && P.pos.y - 90 < B.feet.y + 74 && P.pos.y - 90 > B.feet.y - 120) { P.receiveDamage(E.attackDamage * 0.95, E, true); if (P.applyKnockback) P.applyKnockback(V3(-Math.cos(y) * 620, 420, Math.sin(y) * 620)); G.audio.playAt('S_Slam', P.pos, 1, 1.1); }
  } else E.ladD = undefined;
  if (a && a.n === 'breath' && a.t > 0.72 && a.t < 3.1) {
    const m = Q.mouth(root, _p).clone(), f = V3(Math.sin(B.yaw3), 0, Math.cos(B.yaw3)); for (let i = 0; i < 5; i++) { const w = rot(f, frandRange(-10, 10)), sp = frandRange(1500, 2100), hot = i % 3; G.fx.puffs.add({ pos: m.clone().add(V3(frandRange(-24, 24), frandRange(-24, 24), frandRange(-24, 24))), vel: w.multiplyScalar(sp).add(V3(0, frandRange(-(m.y - B.feet.y) * 1.3, -(m.y - B.feet.y) * 0.5), 0)), drag: 0.6, life: frandRange(0.62, 0.86), size0: frandRange(44, 74), size1: frandRange(150, 260), c0: [0.7, 0.26, 0.08, 1], c1: [0.55, 0.2, 0.08, 1], hot: hot ? [1, 0.55, 0.16] : [1, 0.72, 0.28], heat: frandRange(1.05, 1.35), cool: 1.35 }); }
    if ((E.brS = (E.brS || 0) - dt) <= 0) { E.brS = 0.22; G.audio.playAt('S_Flame', m, 1, 0.7); } if (!P.dead && (E.brT = (E.brT || 0) - dt) <= 0) { const dx = P.pos.x - m.x, dz = P.pos.z - m.z, l = Math.hypot(dx, dz) || 1, c = (dx * f.x + dz * f.z) / l; if (l < 1700 && c > Math.cos((13 + 60 / (l / 60 + 1)) * D2R) && Math.abs(P.pos.y - 90 - B.feet.y) < 360 && G.phys.lineOfSight(m, P.pos)) { E.brT = 0.22; P.receiveDamage(E.attackDamage * 0.24, E, true); if (P.applyKnockback) P.applyKnockback(V3(f.x * 220, 40, f.z * 220)); } }
  }
}
