// (NOTES 448) The bosses made for the chapters. The older ones share one kit of moves and one way of moving their limbs; these have
// their own. An Actor holds a boss's body: a few numbers (how the trunk is bent, where each hand is and what it holds) that go from key
// to key as a move plays, with the arms worked out from where the hands are. OWN holds what the same moves do to you.
//   E.act = { n, t }: the move being played and how far in. The host sets it; teammates are told (net.js) and play it from there.
// Lengths are the sculpt's own centimetres (tools/blender/b_*.py), in the body's frame: x its right... (x > 0 is the key hand), y up,
// z forward. Angles in degrees: yaw turns, pitch tips forward, roll leans.
import { Skarn } from './boss_skarn.js';
import { Granny } from './boss_granny.js';
import { GRANNY_MOVES, grannyPick, grannyTick, grannyHit } from './boss_granny_ai.js';
 import { Captain } from './boss_captain.js'; import { CAPTAIN_MOVES, captainPick, captainTick, captainHit, captainStand } from './boss_captain_ai.js'; 
import { Tallow } from './boss_tallow.js'; import { TALLOW_MOVES, tallowPick, tallowTick, tallowHit, tallowStand } from './boss_tallow_ai.js';
import { Headless } from './boss_knight.js'; import { KNIGHT_MOVES, knightPick, knightTick, knightHit, knightStand, knightWalk, offWay } from './boss_knight_ai.js';
import { Diva } from './boss_siren.js'; import { SIREN_MOVES, sirenPick, sirenTick, sirenHit, sirenStand } from './boss_siren_ai.js';
import { SKARN_MOVES, skarnPick, skarnTick, skarnHit, skarnWalk } from './boss_skarn_ai.js';
import * as THREE from 'three';
import { DATA, frandRange, lin } from './data.js';
import { SORTS } from './sorts.js';

import { V3, clamp, lerp, flat, ground, facing, say, near, blow, stride, spikes, nextGid, AMBER, fresh, veer } from './bosskit.js';
import { KING, KING_MOVES, kingPick, hollowHit, kingGlow } from './boss_king.js';
import { Toad, TOAD_MOVES, toadPick, toadHit, toadTick } from './boss_toad.js';
import { Stag, STAG_MOVES, stagPick, stagHit, stagTick } from './boss_stag.js';
import { Lamplighter, LAMP_MOVES, lampPick, lampHit, lampTick } from './boss_lamp.js';
import { Gaffer, GAF_MOVES, gafferPick, gafferHit, gafferTick } from './boss_gaffer.js';
import { Mouldwarp } from './boss_mole.js';
import { Gilded } from './boss_gilt.js';
import { GILT_MOVES, giltPick, giltHit, giltTick } from './boss_gilt_ai.js';
import { MOLE_MOVES, molePick, moleHit, moleTick } from './boss_mole_ai.js';
import { Rootworm, WORM_MOVES, wormPick, wormTick } from './boss_worm.js';
import { GATE_MOVES, keyFly, keyMoves, KM } from './boss_gate.js';
import { Alive } from './alive.js';

const D2R = Math.PI / 180;
const EASE = { s: (t) => t * t * (3 - 2 * t), i: (t) => t * t * t, o: (t) => 1 - (1 - t) ** 3, l: (t) => t, b: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };

// ================================================================== poses
// one pose: tr trunk [pitch, yaw, roll], hd head [pitch, yaw, roll], dr the gate [x, y, z, yaw, pitch, roll], ky the key (the same, at the
// fist, its length along z), rt [the whole body's pitch, forward]. A key that leaves one out goes to where it would be standing still.
const CH = ['tr', 'hd', 'dr', 'ky', 'rt'];
const GK = {
  // the gate held square in front, the key low and ready
  guard: [[0, {}]],
  enter: [[0, { tr: [18, 0, 0], dr: [-4, 100, 84, 0, 8, 0], ky: [66, 96, 50, -14, 34, 0], hd: [-10, 0, 0] }], [1.5, { tr: [14, 0, 0], dr: [-4, 100, 84, 0, 6, 0] }], [2.0, { tr: [-16, -14, 0], hd: [-22, 0, 0], dr: [-74, 104, 40, -60, -6, 0], ky: [96, 150, 20, 30, -58, 0] }, 'o'], [3.0, { tr: [-18, 14, 0], hd: [-26, 8, 0], dr: [-76, 108, 38, -62, -8, 0], ky: [98, 158, 16, 34, -66, 0] }], [3.5, {}, 's']],
  // (NOTES 451) drawn back and low, heaved up, held a moment over the head, and then the whole of him comes down with it: the swing is a
  // fifth of a second with a place for every part of the arc, where it had been two frames of one
  smash: [[0, {}], [0.26, { tr: [14, 14, 0], hd: [-8, -10, 0], dr: [-50, 98, 60, -34, 0, 0], ky: [88, 78, -18, 8, 30, 0], rt: [1, -6] }, 'o'], [0.62, { tr: [-20, 22, -6], hd: [10, -14, 0], dr: [-72, 100, 38, -60, 0, 0], ky: [76, 232, 6, 6, -114, 0], rt: [-2, -12] }], [0.82, { tr: [-30, 24, -8], hd: [14, -16, 0], dr: [-74, 100, 34, -62, 0, 0], ky: [70, 240, -44, 6, -152, 0], rt: [-3, -18] }], [0.88, { tr: [-12, 14, -4], hd: [2, -8, 0], dr: [-74, 98, 32, -64, 0, 0], ky: [64, 258, 24, 4, -100, 0], rt: [-1, -4] }, 'l'], [0.93, { tr: [12, 2, 0], hd: [-10, 0, 0], dr: [-76, 96, 30, -66, 0, 0], ky: [54, 220, 96, 0, -50, 0], rt: [1, 12] }, 'l'], [0.98, { tr: [36, -10, 4], hd: [-22, 5, 0], dr: [-78, 92, 28, -68, 0, 0], ky: [44, 138, 142, -4, -6, 0], rt: [3, 26] }, 'l'], [1.02, { tr: [50, -14, 6], hd: [-30, 8, 0], dr: [-78, 90, 26, -68, 0, 0], ky: [38, 70, 140, -6, 19, 0], rt: [4, 32] }, 'l'], [1.1, { tr: [45, -12, 6], hd: [-26, 6, 0], dr: [-78, 92, 28, -68, 0, 0], ky: [38, 88, 138, -6, 8, 0], rt: [3, 28] }, 'o'], [1.22, { tr: [49, -14, 6], hd: [-28, 7, 0], dr: [-78, 90, 28, -66, 0, 0], ky: [38, 70, 138, -6, 19, 0], rt: [4, 28] }], [1.75, { tr: [46, -12, 5], hd: [-24, 5, 0], dr: [-76, 90, 30, -64, 0, 0], ky: [39, 70, 136, -6, 18, 0], rt: [3, 24] }], [2.0, { tr: [14, 4, 0], hd: [-6, 0, 0], ky: [64, 92, 56, -6, 8, 0], rt: [1, 6] }], [2.4, {}]],
  // round behind him, and then all the way across in front of him, the hand going round in a circle and the trunk with it
  sweep: [[0, {}], [0.5, { tr: [6, 58, 5], hd: [0, -46, 0], dr: [-60, 104, 48, -38, 0, 0], ky: [108, 112, -36, 138, 0, 0], rt: [1, -8] }, 'o'], [0.72, { tr: [6, 66, 6], hd: [0, -52, 0], dr: [-60, 104, 46, -40, 0, 0], ky: [102, 114, -50, 152, 0, 0], rt: [1, -10] }], [0.79, { tr: [13, 38, 3], hd: [-4, -30, 0], dr: [-72, 102, 34, -60, 0, 0], ky: [120, 100, 12, 94, 3, 0], rt: [2, 4] }, 'l'], [0.85, { tr: [20, 8, 0], hd: [-8, -6, 0], dr: [-82, 100, 14, -84, 0, 0], ky: [92, 90, 82, 36, 6, 0], rt: [3, 14] }, 'l'], [0.91, { tr: [22, -22, -3], hd: [-8, 16, 0], dr: [-88, 100, 0, -98, 0, 0], ky: [26, 86, 120, -22, 6, 0], rt: [3, 18] }, 'l'], [0.98, { tr: [19, -48, -5], hd: [-6, 36, 0], dr: [-90, 102, -8, -106, 0, 0], ky: [-32, 90, 100, -78, 4, 0], rt: [2, 16] }, 'l'], [1.1, { tr: [14, -62, -6], hd: [-4, 46, 0], dr: [-90, 104, -12, -110, 0, 0], ky: [-54, 100, 60, -118, 0, 0], rt: [1, 10] }, 'o'], [1.35, { tr: [12, -60, -5], hd: [-4, 44, 0], dr: [-88, 104, -8, -106, 0, 0], ky: [-50, 102, 60, -114, 0, 0], rt: [1, 8] }], [1.9, {}]],
  // and back the other way, rising
  sweep2: [[0, { tr: [14, -62, -6], hd: [-4, 46, 0], dr: [-90, 104, -12, -110, 0, 0], ky: [-54, 100, 60, -118, 0, 0], rt: [1, 8] }], [0.3, { tr: [16, -70, -6], hd: [-4, 52, 0], dr: [-88, 100, -14, -112, 0, 0], ky: [-56, 78, 44, -138, 8, 0], rt: [2, 2] }, 'o'], [0.38, { tr: [18, -40, -4], hd: [-6, 30, 0], dr: [-90, 102, -4, -102, 0, 0], ky: [-28, 82, 100, -74, 6, 0], rt: [2, 14] }, 'l'], [0.45, { tr: [16, -6, 0], hd: [-6, 4, 0], dr: [-86, 102, 8, -90, 0, 0], ky: [44, 94, 118, -8, -2, 0], rt: [2, 18] }, 'l'], [0.52, { tr: [8, 26, 3], hd: [-4, -20, 0], dr: [-76, 104, 26, -70, 0, 0], ky: [108, 116, 62, 56, -12, 0], rt: [1, 14] }, 'l'], [0.62, { tr: [0, 52, 5], hd: [-2, -40, 0], dr: [-66, 106, 38, -54, 0, 0], ky: [118, 134, 0, 106, -22, 0], rt: [0, 6] }, 'o'], [0.85, { tr: [0, 50, 5], hd: [-2, -40, 0], dr: [-64, 106, 40, -50, 0, 0], ky: [116, 134, 2, 104, -22, 0], rt: [0, 4] }], [1.35, {}]],
  // (NOTES 533) the same blow begun from the other side: drawn round over the gate, and away with it, rising
  sweepB: [[0, {}], [0.44, { tr: [10, -58, -5], hd: [0, 44, 0], dr: [-88, 100, -10, -108, 0, 0], ky: [-54, 94, 54, -122, 2, 0], rt: [1, -8] }, 'o'], [0.66, { tr: [12, -68, -6], hd: [0, 52, 0], dr: [-88, 100, -14, -112, 0, 0], ky: [-56, 84, 42, -140, 6, 0], rt: [1, -12] }], [0.73, { tr: [18, -40, -4], hd: [-6, 30, 0], dr: [-90, 102, -4, -102, 0, 0], ky: [-28, 82, 100, -74, 6, 0], rt: [2, 14] }, 'l'], [0.8, { tr: [16, -6, 0], hd: [-6, 4, 0], dr: [-86, 102, 8, -90, 0, 0], ky: [44, 94, 118, -8, -2, 0], rt: [2, 18] }, 'l'], [0.87, { tr: [8, 26, 3], hd: [-4, -20, 0], dr: [-76, 104, 26, -70, 0, 0], ky: [108, 116, 62, 56, -12, 0], rt: [1, 14] }, 'l'], [0.97, { tr: [0, 52, 5], hd: [-2, -40, 0], dr: [-66, 106, 38, -54, 0, 0], ky: [118, 134, 0, 106, -22, 0], rt: [0, 6] }, 'o'], [1.2, { tr: [0, 50, 5], hd: [-2, -40, 0], dr: [-64, 106, 40, -50, 0, 0], ky: [116, 134, 2, 104, -22, 0], rt: [0, 4] }], [1.7, {}]],
  // the key, still in the floor from the blow before, torn out of it sideways: to his key hand, or over to the other side. Its end stays down all the way
  ripR: [[0, { tr: [48, -14, 6], hd: [-26, 6, 0], dr: [-78, 90, 28, -66, 0, 0], ky: [38, 70, 138, -6, 19, 0], rt: [4, 26] }], [0.13, { tr: [44, -24, 8], hd: [-26, 26, 0], dr: [-80, 90, 24, -70, 0, 0], ky: [24, 66, 134, -20, 20, 0], rt: [4, 18] }, 'o'], [0.19, { tr: [38, 6, 0], hd: [-22, 4, 0], dr: [-78, 92, 26, -68, 0, 0], ky: [66, 62, 124, 18, 19, 0], rt: [4, 22] }, 'l'], [0.26, { tr: [30, 38, -6], hd: [-16, -20, 0], dr: [-74, 96, 32, -62, 0, 0], ky: [110, 64, 78, 64, 18, 0], rt: [3, 16] }, 'l'], [0.36, { tr: [22, 56, -8], hd: [-10, -36, 0], dr: [-68, 100, 38, -54, 0, 0], ky: [122, 78, 18, 106, 8, 0], rt: [2, 6] }, 'o'], [0.58, { tr: [18, 54, -6], hd: [-8, -36, 0], dr: [-66, 102, 40, -52, 0, 0], ky: [118, 88, 14, 108, 4, 0], rt: [2, 2] }], [1.05, {}]],
  ripL: [[0, { tr: [48, -14, 6], hd: [-26, 6, 0], dr: [-78, 90, 28, -66, 0, 0], ky: [38, 70, 138, -6, 19, 0], rt: [4, 26] }], [0.13, { tr: [46, 2, 0], hd: [-26, -12, 0], dr: [-76, 90, 30, -64, 0, 0], ky: [54, 66, 134, 10, 20, 0], rt: [4, 18] }, 'o'], [0.19, { tr: [38, -26, 4], hd: [-20, 14, 0], dr: [-84, 92, 18, -78, 0, 0], ky: [4, 62, 130, -36, 19, 0], rt: [4, 22] }, 'l'], [0.26, { tr: [30, -52, 6], hd: [-14, 34, 0], dr: [-88, 96, 4, -96, 0, 0], ky: [-42, 64, 94, -82, 18, 0], rt: [3, 16] }, 'l'], [0.36, { tr: [22, -64, 6], hd: [-8, 46, 0], dr: [-90, 100, -8, -106, 0, 0], ky: [-56, 78, 52, -120, 8, 0], rt: [2, 6] }, 'o'], [0.58, { tr: [18, -62, 5], hd: [-6, 44, 0], dr: [-90, 102, -10, -108, 0, 0], ky: [-54, 88, 48, -122, 4, 0], rt: [2, 2] }], [1.05, {}]],
  // the key let go at the end of a swing (where it is then: boss_gate.js keyFly), the hand held out after it, and home into it
  cast: [[0, {}], [0.48, { tr: [4, 60, 5], hd: [0, -48, 0], dr: [-58, 104, 50, -36, 0, 0], ky: [106, 116, -38, 140, -2, 0], rt: [0, -10] }, 'o'], [0.62, { tr: [4, 66, 5], hd: [0, -52, 0], dr: [-58, 104, 48, -38, 0, 0], ky: [102, 118, -50, 152, -4, 0], rt: [0, -12] }], [0.72, { tr: [20, 4, 0], hd: [-10, -4, 0], dr: [-78, 102, 24, -76, 0, 0], ky: [86, 84, 92, 20, 2, 0], rt: [2, 18] }, 'l'], [0.86, { tr: [22, -24, -3], hd: [-12, 16, 0], dr: [-84, 102, 12, -88, 0, 0], ky: [30, 92, 112, -30, 0, 0], rt: [2, 16] }, 'o'], [1.18, { tr: [18, -18, -2], hd: [-12, 12, 0], dr: [-84, 102, 12, -88, 0, 0], ky: [34, 100, 112, -20, 0, 0], rt: [2, 10] }], [1.72, { tr: [2, 16, 2], hd: [-6, -8, 0], dr: [-72, 104, 32, -60, 0, 0], ky: [70, 104, 92, 4, 0, 0], rt: [0, 0] }, 's'], [1.84, { tr: [-6, 36, 3], hd: [-4, -20, 0], dr: [-64, 104, 42, -48, 0, 0], ky: [104, 108, -6, 70, 0, 0], rt: [-1, -14] }, 'o'], [2.2, {}]],
  // down on his hams with nothing in his hand, and off
  leap0: [[0, { tr: [22, -10, -2], hd: [-12, 8, 0], dr: [-70, 98, 30, -60, 0, 0], ky: [40, 90, 100, -10, 10, 0], rt: [2, 10] }], [0.2, { tr: [44, 0, 0], hd: [-26, 0, 0], dr: [-34, 70, 60, -14, 20, 0], ky: [70, 70, 10, 30, 30, 0], rt: [10, 0] }, 'o'], [0.3, { tr: [40, 0, 0], hd: [-22, 0, 0], dr: [-30, 72, 60, -10, 20, 0], ky: [70, 74, 10, 30, 26, 0], rt: [10, 4] }]],
  // the gate itself, drawn in to his chest and shoved
  bash: [[0, {}], [0.3, { tr: [-14, -12, 0], hd: [4, 8, 0], dr: [-6, 100, 56, 0, 12, 0], ky: [84, 104, -20, 20, 24, 0], rt: [-6, -20] }, 'o'], [0.42, { tr: [-16, -12, 0], hd: [6, 8, 0], dr: [-6, 100, 52, 0, 14, 0], ky: [84, 104, -24, 20, 24, 0], rt: [-7, -24] }], [0.5, { tr: [26, 8, 0], hd: [-16, 0, 0], dr: [-2, 112, 116, 0, -14, 0], ky: [90, 100, -30, 30, 20, 0], rt: [13, 34] }, 'l'], [0.72, { tr: [22, 6, 0], hd: [-14, 0, 0], dr: [-2, 110, 112, 0, -12, 0], ky: [88, 100, -26, 28, 20, 0], rt: [10, 28] }, 'o'], [1.15, {}]],
  // the key set in the floor like a pole; over the top of it with the gate under him; and down on the gate
  vault0: [[0, {}], [0.26, { tr: [-14, 10, 0], hd: [-6, 0, 0], dr: [-64, 104, 46, -48, 0, 0], ky: [52, 222, 58, 0, 80, 0], rt: [-5, -16] }, 'o'], [0.44, { tr: [36, 0, 0], hd: [-18, 0, 0], dr: [-58, 92, 48, -42, 0, 0], ky: [40, 122, 114, 0, 90, 0], rt: [8, 10] }, 'i'], [0.62, { tr: [44, 0, 0], hd: [-24, 0, 0], dr: [-54, 82, 52, -34, 0, 0], ky: [40, 104, 112, 0, 90, 0], rt: [12, 0] }]],
  vault: [[0, { tr: [30, 0, 0], hd: [-12, 0, 0], dr: [-30, 74, 62, -10, 20, 0], ky: [58, 92, 60, 0, 60, 0], rt: [14, 0] }], [0.2, { tr: [4, 0, 0], hd: [6, 0, 0], dr: [-8, 48, 60, 0, 58, 0], ky: [90, 158, 0, 24, -70, 0], rt: [-18, 0] }, 'o'], [0.5, { tr: [30, 0, 0], hd: [10, 0, 0], dr: [-2, 24, 48, 0, 58, 0], ky: [94, 172, -14, 30, -100, 0], rt: [4, 0] }, 's'], [0.72, { tr: [44, 0, 0], hd: [0, 0, 0], dr: [0, 36, 54, 0, 44, 0], ky: [92, 156, -14, 30, -84, 0], rt: [6, 0] }]],
  vault1: [[0, { tr: [54, 0, 0], hd: [-14, 0, 0], dr: [0, 50, 60, 0, 34, 0], ky: [92, 100, -10, 40, -16, 0], rt: [6, -4] }], [0.09, { tr: [64, 0, 0], hd: [-24, 0, 0], dr: [0, 58, 63, 0, 24, 0], ky: [94, 84, -6, 44, 4, 0], rt: [7, -4] }, 'o'], [0.34, { tr: [50, 6, 0], hd: [-22, 0, 0], dr: [-4, 48, 62, 0, 38, 0], ky: [94, 92, -4, 44, 6, 0], rt: [5, -2] }], [0.6, { tr: [16, 10, 0], hd: [-10, 0, 0], dr: [-12, 84, 80, 0, 16, 0], ky: [88, 90, 6, 20, 12, 0], rt: [2, 0] }, 's'], [0.9, {}]],
  // the key set in the floor like a lock, and turned
  lock: [[0, {}], [0.36, { tr: [-16, 8, 0], hd: [6, 0, 0], dr: [-66, 104, 44, -50, 0, 0], ky: [50, 216, 62, 0, 82, 0], rt: [-4, -8] }, 'o'], [0.5, { tr: [-18, 8, 0], hd: [8, 0, 0], dr: [-66, 104, 44, -50, 0, 0], ky: [50, 224, 58, 0, 84, 0], rt: [-5, -10] }], [0.62, { tr: [30, 0, 0], hd: [-6, 0, 0], dr: [-72, 96, 34, -60, 0, 0], ky: [42, 128, 108, 0, 90, 0], rt: [7, 12] }, 'i'], [0.8, { tr: [28, 0, 0], hd: [-4, 0, 0], ky: [42, 132, 108, 0, 90, 0], dr: [-72, 96, 34, -60, 0, 0], rt: [6, 10] }], ...[1.0, 1.55, 2.1].flatMap((t, i) => [[t, { tr: [30, i % 2 ? 16 : -16, i % 2 ? -5 : 5], hd: [-16, 0, 0], dr: [-72, 96, 34, -60, 0, 0], ky: [42, 126, 108, 0, 90, i % 2 ? 0 : 95], rt: [7, 12] }, 'b'], [t + 0.35, { tr: [28, i % 2 ? 12 : -12, 0], hd: [-10, 0, 0], dr: [-72, 96, 34, -60, 0, 0], ky: [42, 130, 108, 0, 90, i % 2 ? 0 : 95], rt: [6, 10] }]]), [2.95, {}]],
  stuck: [[0, { tr: [36, 0, 0], hd: [6, 0, 0], dr: [-52, 84, 72, -34, 10, 16], ky: [60, 70, 56, -10, 40, 0], rt: [8, 10] }], [0.4, { tr: [40, 6, 6], hd: [16, 0, 8], dr: [-60, 78, 66, -46, 14, 24], ky: [62, 66, 52, -6, 46, 0], rt: [6, 4] }, 'o'], [99, { tr: [40, 6, 6], hd: [16, 0, 8], dr: [-60, 78, 66, -46, 14, 24], ky: [62, 66, 52, -6, 46, 0], rt: [6, 4] }]],
  knock: [[0, {}], ...[0.28, 0.62, 0.96].flatMap((t) => [[t, { tr: [-4, 22, 0], hd: [-6, -10, 0], dr: [-16, 104, 80, 14, 0, 0], ky: [92, 128, 48, -26, -10, 0] }, 'o'], [t + 0.12, { tr: [6, -8, 0], hd: [-6, 0, 0], dr: [-18, 104, 82, 10, 3, 0], ky: [66, 122, 74, -72, -4, 0] }, 'i']]), [1.5, { tr: [-20, 0, 0], hd: [-26, 0, 0], dr: [-60, 112, 56, -40, -6, 0], ky: [90, 170, 40, 20, -70, 0] }, 'o'], [2.1, {}]],
  heave: [[0, {}], [0.45, { tr: [40, -8, 0], hd: [-22, 0, 0], dr: [-74, 94, 34, -60, 0, 0], ky: [46, 84, 116, -4, 24, 0], rt: [6, 6] }, 's'], [0.75, { tr: [46, -8, 0], hd: [-24, 0, 0], dr: [-74, 92, 34, -60, 0, 0], ky: [46, 74, 114, -4, 31, 0], rt: [6, 2] }], [0.98, { tr: [-22, 10, 0], hd: [-10, 0, 0], dr: [-76, 108, 30, -64, 0, 0], ky: [64, 200, 84, 0, -62, 0], rt: [-6, 0] }, 'b'], [1.5, { tr: [-14, 8, 0], hd: [-8, 0, 0], dr: [-74, 106, 34, -60, 0, 0], ky: [64, 190, 78, 0, -54, 0], rt: [-3, 0] }], [2.0, {}]],
  roar: [[0, { tr: [26, 0, 0], hd: [10, 0, 0], dr: [-30, 92, 70, -10, 0, 0], ky: [64, 90, 50, 0, 30, 0], rt: [4, 0] }], [0.45, { tr: [-22, 0, 0], hd: [-30, 0, 0], dr: [-84, 122, 30, -72, -10, 0], ky: [104, 168, 22, 50, -50, 0], rt: [-6, 0] }, 'b'], [1.2, { tr: [-20, 0, 0], hd: [-28, 0, 0], dr: [-86, 124, 28, -74, -10, 0], ky: [106, 172, 20, 54, -54, 0], rt: [-6, 0] }], [1.6, {}]],
};
// what each of them is: its poses (A), how it stands (S), in which of them what it holds is placed from the floor up and not by the
// trunk (free), its arm from shoulder to elbow to grip, where on the off hand's thing that hand is, and which swings cut the air (from, to)
const SPEC = { B_Tallow: { make: (B) => new Tallow(B) }, B_Knight: { make: (B) => new Headless(B) },  B_Captain: { make: (B) => new Captain(B) }, B_Siren: { make: (B) => new Diva(B) },  B_Granny: { make: (B) => new Granny(B) }, B_Skarn: { make: (B) => new Skarn(B) }, B_Gilt: { make: (B) => new Gilded(B) }, B_Mouldwarp: { make: (B) => new Mouldwarp(B) }, B_Rootworm: { make: (B) => new Rootworm(B) }, B_Gaffer: { make: (B) => new Gaffer(B) }, B_Lamplight: { make: (B) => new Lamplighter(B) }, B_OldToad: { make: (B) => new Toad(B) }, B_GraftStag: { make: (B) => new Stag(B) }, B_HollowKing: KING, B_Gatekeeper: { spr: { tr: [4.4, 0.6, 1.5], hd: [3.6, 0.55, 1.2] }, eye: { yaw: 68, up: 34, down: 34, off: { enter: 0.5, roar: 0.3, stuck: 0.2, vault: 0.7, die: 0 } }, A: GK, arm: [48, 66], hand: [-8, 4, -20], free: (n) => FREE.has(n), swing: { smash: [0.82, 1.06], sweep: [0.72, 1.12], sweepB: [0.66, 1.0], sweep2: [0.3, 0.66], ripR: [0.13, 0.4], ripL: [0.13, 0.4], cast: [0.62, 0.74] }, tip: [146, 36], S: { tr: [3, 0, 0], hd: [0, 0, 0], dr: [-14, 99, 78, 4, 0, 0], ky: [76, 88, 24, -8, 14, 0], rt: [0, 0] } } };
// with no gate left to hold, the off hand has nothing to do but swing: where the fist goes instead
const FIST = [-80, 98, 22];
// (NOTES 451) in these the key's place is given from the floor up, square with the world, whatever the trunk over it is doing: carried
// in the trunk's own frame, a blow with his whole back in it ended with the key pointing straight down through the floor
const FREE = new Set(['smash', 'sweep', 'sweepB', 'sweep2', 'ripR', 'ripL', 'cast', 'lock', 'heave', 'vault0']), _K = new THREE.Matrix4(), _I = new THREE.Matrix4(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _one = new THREE.Vector3(1, 1, 1);

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _a = V3(), _b = V3(), _c = V3(), _x = V3(), _n = V3(), _T = new THREE.Matrix4();
export class Actor {
  constructor(B) { this.B = B; const Q = (this.Q = SPEC[B.creature]); this.A = Q.A; this.S = Q.S; this.CH = Object.keys(Q.S); this.cur = {}; for (const c of this.CH) this.cur[c] = this.S[c].slice(); this.from = null; this.n = ''; this.t = 0; this.turn = 0.3; this.mix = 1; this.shake = 0; this.kf = 0; this.look = null; this.M = { kb: new THREE.Matrix4(), tr: new THREE.Matrix4(), dr: new THREE.Matrix4(), ky: new THREE.Matrix4(), ArmFront: [new THREE.Matrix4(), 0], ArmBack: [new THREE.Matrix4(), 0] }; this.hold = 1;
    const R = (r) => { const P = B.parts.find((p) => p.role === r); return P ? V3(P.rest[0], P.rest[1], P.rz || 0) : V3(); }; this.R = { Body: R('Body'), Head: R('Head'), ArmFront: R('ArmFront'), ArmBack: R('ArmBack'), Key: R('Key'), Plate: R('Plate0') }; this.alive = Q.spr ? new Alive(Q.spr, { h: this.R.Head.y + 16, z: this.R.Head.z, ...Q.eye }) : null; }
  set(act) { const n = act ? act.n : ''; if (fresh(this, act)) { this.from = {}; for (const c of this.CH) { const f = (this.from[c] = this.cur[c].slice()), y = c === 'rt' || c === 'ht' || f.length < 4 && c === 'dr' ? -1 : c === 'tr' || c === 'hd' ? 1 : c === 'cr' ? 4 : 3; if (y >= 0) f[y] -= 360 * Math.round(f[y] / 360); }   /* what has been spun goes on from where it is, not back round the way it came */ this.mix = 0; this.n = n; } this.t = act ? act.t : 0; this.q = act && act.q ? act.q : null; this.u = act ? act.u || 0 : 0; this.span = this.q ? 4200 : 0; }   /* q: the key is out of his hand (boss_gate.js) */
  // the pose at rest, breathing and walking
  base(c, B) {
    const S = this.S[c].slice(); if (this.Q.base) return this.Q.base(c, S, B); const T = B.time || 0, st = Math.min(1.1, B.stride || 0), sw = Math.sin(B.walk), cw = Math.cos(B.walk), br = Math.sin(T * 1.5);
    if (c === 'tr') { S[0] += br * 1.2 + Math.abs(cw) * 3 * st; S[1] += -sw * 7 * st; S[2] += cw * 3.4 * st; } else if (c === 'hd') { S[0] += -br * 1.4 - Math.abs(cw) * 2 * st; S[1] += sw * 6 * st + Math.sin(T * 0.6) * 5 * (1 - st); S[2] += -cw * 2.5 * st; }
    else if (c === 'dr') { S[1] += br * 1.1 + Math.abs(sw) * 3 * st; S[5] += cw * 2.2 * st; } else if (c === 'ky') { S[1] += br * 1.3; S[2] += -sw * 12 * st; S[4] += -sw * 9 * st + br * 1.5; }
    return S;
  }
  sample(c, B) {
    const K = this.A[this.n]; if (!K) return this.base(c, B); const t = this.t, at = (k) => (k[1][c] ? k[1][c] : this.base(c, B)); let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice();
    const u = EASE[q[2] || 's'](clamp((t - p[0]) / Math.max(0.001, q[0] - p[0]), 0, 1)), a = at(p), b = at(q); return a.map((v, j) => v + (b[j] - v) * u);
  }
  tick(dt) {
    const B = this.B; this.mix = Math.min(1, this.mix + dt / 0.16); const k = EASE.s(this.mix); for (const c of this.CH) { const s = this.sample(c, B); if (this.from && k < 1) for (let j = 0; j < s.length; j++) s[j] = lerp(this.from[c][j], s[j], k); this.cur[c] = s; }
    if (this.alive) { this.alive.springs(this.cur, dt, this.n); this.alive.look(this, dt, [this.cur.tr], this.cur.hd); }   // (NOTES 555)
    this.kf += ((this.Q.free(this.n) ? 1 : 0) - this.kf) * Math.min(1, dt * 16); this.kw = this.q ? 1 : Math.max(0, (this.kw || 0) - dt / 0.12); const h = Math.max(0, B.hurtT || 0); this.cur.tr[0] -= h * 5; this.cur.hd[0] -= h * 9; this.ready = false; const bare = B.plates === 0 ? 1 : 0; this.hold += ((bare ? 0 : 1) - this.hold) * Math.min(1, dt * 4);
  }
  // everything's place, from the pose
  solve() {
    if (this.ready) return; this.ready = true; const C = this.cur, M = this.M, H = this.R.Body, rot = (o, p, y, r) => o.makeRotationFromEuler(_e.set(p * D2R, y * D2R, r * D2R, 'YXZ'));
    rot(M.tr, C.tr[0], C.tr[1], C.tr[2]); M.tr.setPosition(_a.copy(H).sub(_b.copy(H).applyMatrix4(M.tr)));
    for (const [k, c] of [['dr', C.dr], ['ky', C.ky]]) { rot(M[k], c[4] || 0, c[3] || 0, c[5] || 0); M[k].setPosition(c[0], c[1], c[2]); }
    // the key in the body's frame: with the trunk, or square with the world
    M.kb.copy(M.tr).multiply(M.ky); if (this.kf > 0.001) { _q1.setFromRotationMatrix(M.kb); _q2.setFromRotationMatrix(M.ky); _a.setFromMatrixPosition(M.kb).lerp(_b.setFromMatrixPosition(M.ky), this.kf); _K.compose(_a, _q1.slerp(_q2, this.kf), _one); M.kb.copy(_K); }
    if (this.kw > 0) this.away();
    // the off hand: on the grip behind the gate, or free
    _c.fromArray(this.Q.hand).applyMatrix4(M.dr); if (this.hold < 1) { const w = Math.sin(this.B.walk) * Math.min(1, this.B.stride || 0); _c.lerp(_b.set(FIST[0] - Math.max(0, -this.cur.tr[0]) * 0.6, FIST[1] + Math.max(0, -this.cur.tr[0]) * 2.4, FIST[2] + w * 26 + this.cur.tr[0] * 0.8), 1 - this.hold); }
    this.reach('ArmBack', _c, -1); this.reach('ArmFront', _c.setFromMatrixPosition(M.kb).applyMatrix4(_I.copy(M.tr).invert()), 1);
  }
  // (NOTES 533) the key where it has flown to, as it lies in the body's frame; and for a moment, as he catches it, on its way into his hand
  away() {
    const M = this.M, R = this.B.rootMatrix(), W = this.W || (this.W = new THREE.Matrix4()); if (this.q) { const h = _a.setFromMatrixPosition(M.kb).applyMatrix4(R), [x, z, y, yw, pt] = keyFly(this.q, this.u, h), s = R.getMaxScaleOnAxis(), y0 = this.floor ? this.floor(x, z) : h.y - 100 * s; W.makeRotationFromEuler(_e.set(pt, yw, 0, 'YXZ')); _b.set(0, 0, 1).applyMatrix4(W).multiplyScalar(-KM * s); W.scale(_c.set(s, s, s)); W.setPosition(x + _b.x, y0 + y + _b.y, z + _b.z); }
    _K.copy(_I.copy(R).invert()).multiply(W); if (this.kw >= 1) { M.kb.copy(_K); return; } _a.setFromMatrixPosition(M.kb); _b.setFromMatrixPosition(_K); _q1.setFromRotationMatrix(M.kb); _q2.setFromRotationMatrix(_T.extractRotation(_K)); const k = EASE.s(this.kw); M.kb.compose(_a.lerp(_b, k), _q1.slerp(_q2, k), _one);
  }
  // shoulder to hand: how far the elbow is bent and which way the whole arm points, the elbow out and behind
  reach(role, to, s) {
    const S = this.R[role], [a, b] = this.Q.arm, D = _a.copy(to).sub(S), d = clamp(D.length(), 24, a + b - 1.5), f = -Math.acos(clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1)); D.normalize();
    const w = _b.set(0, -a - b * Math.cos(f), -b * Math.sin(f)).normalize(), n = _n.crossVectors(_x.set(1, 0, 0), w); _m.makeBasis(_x, w, n).transpose();
    const pole = _q0.set(s * 0.75, -0.35, -0.8), nn = pole.addScaledVector(D, -pole.dot(D)).normalize(), xx = _x.crossVectors(D, nn); const O = this.M[role]; O[0].makeBasis(xx, D, nn).multiply(_m); O[0].setPosition(S); O[1] = f;
  }
  // the place of one part, in the body's frame. False: it moves as every creature's does (the legs)
  matrix(P, out) {
    const r = P.role; if (r === 'LegFront' || r === 'LegBack') return false; this.solve(); const M = this.M;
    if (r === 'Body') { out.copy(M.tr).multiply(_T.makeTranslation(this.R.Body.x, this.R.Body.y, this.R.Body.z)); }
    else if (r === 'Head') { const C = this.cur.hd, H = this.R.Head; out.copy(M.tr).multiply(_T.makeRotationFromEuler(_e.set(C[0] * D2R, C[1] * D2R, C[2] * D2R, 'YXZ')).setPosition(H)); }
    else if (r === 'Key') out.copy(M.kb); else if (r.startsWith('Plate')) out.copy(M.tr).multiply(M.dr); else if (M[r]) out.copy(M.tr).multiply(M[r][0]); else if (this.Q.part) return this.Q.part(this, P, out); else return false;
    out.multiply(_T.makeTranslation(P.off[0], P.off[1], 0)); return true;
  }
  spins(n) { return this.Q.free(n) === false && n === 'whirl'; }   // (NOTES 555) round and round as he goes, his feet can come round to you unseen, so that he does not end it with his back to you
  // which way his face looks, in the world
  eyes(out) { this.solve(); const C = this.cur.hd; _T.copy(this.M.tr).multiply(_K.makeRotationFromEuler(_e.set(C[0] * D2R, C[1] * D2R, C[2] * D2R, 'YXZ'))); _K.copy(this.B.rootMatrix()).multiply(_T); return out.set(_K.elements[8], _K.elements[9], _K.elements[10]).normalize(); }
  // a point of what is in the key hand, in the world: z along it (tip 148, its collar 50)
  held(z, out) { this.solve(); return out.set(0, 0, z).applyMatrix4(this.M.kb).applyMatrix4(this.B.rootMatrix()); }
  flex(P) { if (P.role === 'ArmFront' || P.role === 'ArmBack') { this.solve(); return this.M[P.role][1]; } return undefined; }
}
const _q0 = V3();
export const actorFor = (B) => { const Q = SPEC[B.creature]; return !Q ? null : Q.make ? Q.make(B) : new Actor(B); };

// ================================================================== the fight
// (NOTES 451) the path a swing has cut through the air: a ribbon between two points of the weapon, gone in a sixth of a second
const TN = 18;
class Trail {
  constructor(scene) { this.p = new Float32Array(TN * 6); this.a = new Float32Array(TN * 2); this.L = []; const g = (this.g = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aA', new THREE.BufferAttribute(this.a, 1)); const ix = []; for (let i = 0; i < TN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NormalBlending, vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.97, 0.86), vA), vA * 0.82); }' })); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.userData.noShadow = true; this.m.visible = false; scene.add(this.m); }
  add(tip, hilt, dt, on) {
    this.at = performance.now(); TRAILS.add(this); this.go(tip, hilt, dt, on);
  }
  go(tip, hilt, dt, on) {
    for (const q of this.L) q.k -= dt / 0.2; while (this.L.length && this.L[this.L.length - 1].k <= 0) this.L.pop(); if (on) { this.L.unshift({ t: tip.clone(), h: hilt.clone(), k: 1 }); if (this.L.length > TN) this.L.pop(); }
    const n = this.L.length; this.m.visible = n > 1; if (n < 2) return; for (let i = 0; i < TN; i++) { const q = this.L[Math.min(i, n - 1)], j = i * 6; this.p[j] = q.t.x; this.p[j + 1] = q.t.y; this.p[j + 2] = q.t.z; this.p[j + 3] = q.h.x; this.p[j + 4] = q.h.y; this.p[j + 5] = q.h.z; const k = Math.max(0, q.k); this.a[i * 2] = k; this.a[i * 2 + 1] = k * 0.12; } this.g.attributes.position.needsUpdate = this.g.attributes.aA.needsUpdate = true;
  }
  drop() { this.gone = true; TRAILS.delete(this); this.m.removeFromParent(); this.g.dispose(); this.m.material.dispose(); }
}
// (NOTES 607) who dies in the middle of a blow is not moved any more, and his streak stood in the air for good (for a friend most of all). What nobody has touched for a moment fades by itself (each picture: body3d.js)
const TRAILS = new Set(); let trAt = 0;
export function trailsTidy() { const now = performance.now(), dt = Math.min(0.1, (now - trAt) / 1000); trAt = now; for (const T of TRAILS) if (now - T.at > 90) { T.go(null, null, dt, false); if (!T.L.length) T.drop(); } }
SORTS.push(() => [new Trail({ add() {} }).m]);
function trailTick(E, dt) {
  const B = E.puppet; if (!B || !B.actor || !B.feet || !B.actor.held) return; const Q = B.actor.Q, W = E.act && Q.swing[E.act.n], on = (!!W && E.act.t > W[0] && E.act.t < W[1]) || !!(E.act && E.act.q && keyMoves(E.act.q, E.act.u || 0)); if (E.trail && E.trail.gone) E.trail = null; if (!on && !E.trail) return;
  if (!E.trail) { E.trail = new Trail(E.game.scene); E.trail.off = 0; } B.actor.ready = false; E.trail.add(B.actor.held(Q.tip[0], _a), B.actor.held(Q.tip[1], _b), dt, on); E.trail.off = on ? 0 : E.trail.off + dt; if (E.trail.off > 1 || E.dead) { E.trail.drop(); E.trail = null; }
}
// down on the ground again, after having been in the air
const downAgain = (E, y) => { E.collides = true; E.airUp = false; E.pos.y = (y ?? ground(E, E.pos).y) + E.half; E.vel.set(0, 0, 0); };
export const OWN = {
  // ---- the Gatekeeper (his blows: boss_gate.js)
  // the key turned in the floor: iron comes up under you, three times over. Keep moving
  KeyTurn(E, dt, C, S) {
    const T = E.bossT, G = E.game, n = 3; E.act = { n: 'lock', t: T }; E.stop(); if (!S.on) { S.on = true; S.d = flat(C.To); S.i = 0; E.aimAt = E.pos.clone().addScaledVector(S.d, 1000); }
    if (!S.set && T > 0.62) { S.set = true; const p = E.pos.clone().addScaledVector(S.d, 160); G.audio.playAt('S_Slam', p, 1, 0.6); G.fx.dust(p.setY(G.zoneZ(p.x, p.z) + 10), [0.62, 0.56, 0.46], 170); G.shakeAt(p, 500); S.p0 = p.clone(); }
    // (NOTES 555) the key stands in the floor, and he goes round it, to where he has you before him. He stood there with his back to whoever had walked past him
    if (S.p0 && T < 2.5) { const P = near(E)[0] || G.player; S.d = veer(S.d, V3(P.pos.x - S.p0.x, 0, P.pos.z - S.p0.z), dt * 1.7); E.aimAt = E.pos.clone().addScaledVector(S.d, 1000); const x = S.p0.x - S.d.x * 160 - E.pos.x, z = S.p0.z - S.d.z * 160 - E.pos.z, l = Math.hypot(x, z); if (l > 5) stride(E, V3(x / l, 0, z / l), Math.min(300, l * 9)); }
    if (S.i < n && T > 0.92 + S.i * 0.55) { S.i++; G.audio.playAt('S_Chain', E.pos, 1.2, 0.7); G.audio.playAt('S_HitWall', E.pos, 0.8, 0.45); const ph = E.phase || 1; for (const P of near(E)) { const v = P.vel || V3(), sp = Math.hypot(v.x, v.z), dir = sp > 60 ? V3(v.x / sp, 0, v.z / sp) : V3(0, 0, 0); for (let q = 0; q < (ph > 1 ? 3 : 2); q++) spikes(E, V3(P.pos.x + dir.x * q * 260 + (sp > 60 ? 0 : (q - 0.5) * 240 * (q ? 1 : 0)), 0, P.pos.z + dir.z * q * 260), 150, 0.72 + q * 0.07, 0.8, S.i); } }
    if (T > 2.75) { if ((E.phase || 1) > 2) E.ownNext = 'GateVault'; C.done(); }
  },
  // (NOTES 461) the key set in the floor like a pole, and over it: up, the gate swung in under his feet, and down on it on top of you. The key comes
  // round after it. Later on iron comes up where you are running to
  GateVault(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, UPT = 0.62, AIR = 0.74, land = UPT + AIR;
    if (T < UPT) { E.stop(); E.act = { n: 'vault0', t: T }; if (!S.on) { S.on = true; G.audio.playAt('S_Attack', E.pos, 1, 0.6); } if (!S.stuck && T > 0.44) { S.stuck = true; const p = E.feet().addScaledVector(flat(C.To), 190); G.audio.playAt('S_Slam', p, 0.9, 0.7); G.fx.dust(p, [0.62, 0.56, 0.46], 150); }
      if (!S.b) { const d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(d, 2000); if (T > UPT - 0.16) { const P = G.net.targetOf ? G.net.targetOf(E) || G.player : G.player, v = P.vel || V3(), to = V3(P.pos.x + v.x * 0.5 - E.pos.x, 0, P.pos.z + v.z * 0.5 - E.pos.z), l = to.length(), D = G.descent; if (l > 2600) to.multiplyScalar(2600 / l); S.a = E.feet(); for (const k of [1, 0.88, 0.75, 0.6, 0.42, 0.2, 0]) { const x = S.a.x + to.x * k, z = S.a.z + to.z * k; if (k && D && D.openAt && !D.openAt(x, z)) continue; S.b = ground(E, V3(x, 0, z)); break; } S.d = flat(V3(S.b.x - S.a.x + 0.01, 0, S.b.z - S.a.z)); blow(E, S.b, 345, land - T, 1.25, AMBER); } } return; }
    if (T < land) { const u = (T - UPT) / AIR; if (!S.up) { S.up = true; G.audio.playAt('S_SwingBig', E.pos, 1.3, 0.55); G.fx.dust(E.feet(), [0.62, 0.56, 0.46], 260); } E.act = { n: 'vault', t: u * 0.72 }; E.aimAt = E.pos.clone().addScaledVector(S.d, 2000); E.collides = false; E.airUp = true; E.pos.set(S.a.x + (S.b.x - S.a.x) * u, S.a.y + (S.b.y - S.a.y) * u + 2480 * u * (1 - u) + E.half, S.a.z + (S.b.z - S.a.z) * u); E.vel.set(0, 0, 0); E.stop(); return; }
    const z = T - land; E.act = { n: 'vault1', t: z }; if (!S.hit) { S.hit = true; downAgain(E, S.b.y); G.audio.playAt('S_Slam', E.pos, 1.4, 0.45); G.audio.playAt('S_HitWall', E.pos, 1.2, 0.45); G.shakeAt(E.pos, 1200); G.fx.dust(E.feet(), [0.62, 0.56, 0.46], 480); if (ph > 1) for (const P of near(E)) { const v = P.vel || V3(), sp = Math.hypot(v.x, v.z), d = sp > 60 ? V3(v.x / sp, 0, v.z / sp) : flat(P.pos.clone().sub(E.pos)); for (let q = 0; q < ph; q++) spikes(E, V3(P.pos.x + d.x * (180 + q * 250), 0, P.pos.z + d.z * (180 + q * 250)), 145, 0.62 + q * 0.09, 0.75, 1); } }
    E.stop(); if (z > 0.55) { const r = Math.hypot(C.To.x, C.To.z); E.ownNext = r < 760 ? 'KeySweep' : r < 1300 ? 'KeySmash' : 'KeyThrow'; E.bossTimer = 0.05; C.done(); }
  },
  // it beats on the gate with the key, and what is left of the guard answers
  GateKnock(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'knock', t: T }; E.stop(); const k = Math.floor((T - 0.05) / 0.34); if (k >= 1 && k <= 3 && S.k !== k) { S.k = k; G.audio.playAt('S_HitWall', E.pos, 1.3, 0.38); G.audio.playAt('S_Bell', E.pos, 0.5, 0.6); G.shakeAt(E.pos, 260); }
    if (!S.go && T > 1.3) { S.go = true; G.audio.playAt('S_BossRoar', E.pos, 1, 0.8); const n = 4 + 2 * (E.phase || 1); for (let i = 0; i < n; i++) { const at = G.findFreeLocationNear(E.pos, 260, 780); if (!at) continue; const K = G.spawnEnemy(i % 3 ? E.boss.minion : E.boss.guard ?? E.boss.minion, at.add(V3(0, 90, 0)), false, -1, 1, 0.7, 0, false); if (K) K.frenzyT = 5; } }
    if (T > 2.1) C.done();
  },
  // paving, dug up on the end of the key and thrown
  GateHeave(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'heave', t: T }; E.stop(); if (!S.a) { S.a = true; S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 1000); }
    if (!S.dig && T > 0.45) { S.dig = true; const p = E.pos.clone().addScaledVector(S.d, 260); p.y = G.zoneZ(p.x, p.z) + 20; G.fx.dust(p, [0.62, 0.55, 0.46], 200); G.audio.playAt('S_HitWall', p, 1, 0.55); }
    if (S.dig && !S.go) { S.d = veer(S.d, C.To, dt * 2.4); E.aimAt = E.pos.clone().addScaledVector(S.d, 1000); }   // (NOTES 555) with it on the end of the key he comes round to where you are now
    if (!S.go && T > 0.9) { S.go = true; G.audio.playAt('S_Slam', E.pos, 1, 0.8); const from = E.pos.clone().addScaledVector(S.d, 230).add(V3(0, 120, 0)), n = 3 + (E.phase || 1); let i = 0; for (const P of near(E)) for (let j = 0; j < (i ? 2 : n); j++, i++) { const v = P.vel || V3(), at = ground(E, V3(P.pos.x + v.x * 0.7 + (j ? frandRange(-420, 420) : 0), 0, P.pos.z + v.z * 0.7 + (j ? frandRange(-420, 420) : 0))), fl = 1.05 + j * 0.09, vel = at.clone().sub(from).divideScalar(fl); vel.y = ((at.y - from.y) + 0.5 * 980 * 1.6 * fl * fl) / fl; G.projectiles.spawn({ hostile: true, pos: from.clone(), vel, gravity: 1.6, damage: 0, splash: 0, life: fl + 0.05, kind: 'Stone', color: lin(0.7, 0.62, 0.5), radius: 34 }); blow(E, at, 175, fl, 0.8, AMBER); } }
    if (T > 1.95) C.done();
  },
};
Object.assign(OWN, TALLOW_MOVES, KNIGHT_MOVES,  CAPTAIN_MOVES, SIREN_MOVES,  GRANNY_MOVES, GATE_MOVES, KING_MOVES, TOAD_MOVES, STAG_MOVES, LAMP_MOVES, GAF_MOVES, WORM_MOVES, MOLE_MOVES, GILT_MOVES, SKARN_MOVES);
export const OWN_MOVES = Object.keys(OWN);
export function ownAttack(E, name, dt, C) { if (E.bossStep === 0) { E.bossStep = 1; E.sv = {}; } const f = OWN[name]; if (!f) return false; f(E, dt, C, E.sv); return true; }
// what it does next, by how far off you are
export function ownPick(E, dist) {
  const ph = E.phase || 1, L = [], H = E.ownHist || (E.ownHist = []), pick = (n) => { H.unshift(n); H.length = Math.min(H.length, 3); return (E.lastOwn = n); }, add = (n, w) => { if (w > 0 && H[0] !== n) L.push([n, w * (H[1] === n ? 0.35 : H[2] === n ? 0.7 : 1)]); }, kids = E.game.aliveCount ? E.game.aliveCount() : 0;   // (NOTES 451) never the same twice running, and seldom one of the last three
  if (E.ownNext) { const n = E.ownNext; E.ownNext = null; return pick(n); }
  if (E.boss.art === 'Gatekeeper') { const near_ = dist < 520, far = dist > 950, gate = gateLeft(E).plates > 0; add('KeySmash', near_ ? 3 : far ? 0 : 2); add('KeySweep', near_ ? 3 : far ? 0 : 1); add('GateBash', gate && dist < 430 ? 3 : 0); add('GateVault', far ? 3 : near_ ? 0.4 : 1.8); add('KeyThrow', dist > 380 && dist < 1500 ? (near_ ? 1 : 2.6) : 0); add('KeyTurn', near_ ? 0.9 : 2.2); add('GateKnock', kids < 9 && !(E.knockAt > E.game.time) ? 1.8 : 0); if (ph > 1) add('GateHeave', near_ ? 0.8 : 2.6); }
   if (E.boss.art === 'Eightfinger') captainPick(E, dist, ph, kids, add); else if (E.boss.art === 'Siren') sirenPick(E, dist, ph, kids, add); else if (E.boss.art === 'Headless') knightPick(E, dist, ph, kids, add); else if (E.boss.art === 'Tallow') tallowPick(E, dist, ph, kids, add);
  if (E.boss.art === 'Granny') grannyPick(E, dist, ph, kids, add); else if (E.boss.art === 'Skarn') skarnPick(E, dist, ph, kids, add); else if (E.boss.art === 'HollowKing') kingPick(E, dist, ph, kids, add); else if (E.boss.art === 'OldToad') toadPick(E, dist, ph, kids, add); else if (E.boss.art === 'GraftStag') stagPick(E, dist, ph, kids, add); else if (E.boss.art === 'Lamplighter') lampPick(E, dist, ph, kids, add); else if (E.boss.art === 'Gaffer') gafferPick(E, dist, ph, kids, add); else if (E.boss.art === 'Mouldwarp') molePick(E, dist, ph, kids, add); else if (E.boss.art === 'Gilded') giltPick(E, dist, ph, kids, add); else if (E.boss.art === 'Rootworm') wormPick(E, dist, ph, kids, add);
  if (!L.length) return pick(E.boss.attacks[0]); let r = Math.random() * L.reduce((a, q) => a + q[1], 0); for (const [n, w] of L) if ((r -= w) <= 0) { if (n === 'GateKnock' || n === 'KingCall' || n === 'ToadCroak' || n === 'LampCall' || n === 'GafCall') E.knockAt = E.game.time + 16; return pick(n); } return pick(L[0][0]);
}
// how close it wants to be
export const ownStand = (E) => ({ Gatekeeper: 300, HollowKing: 420, OldToad: 620, GraftStag: 640, Lamplighter: 760, Mouldwarp: 560, Gilded: 520,  Eightfinger: captainStand(E), Siren: sirenStand(E), Headless: knightStand(E), Tallow: tallowStand(E),  Granny: 460, Skarn: 0, Gaffer: 1e5, Rootworm: 1e5 })[E.boss.art] || 260;
// how close is too close: he is walked into (the stag is long, and narrow)
export const ownTouch = (E) => ( E.boss.art === 'Eightfinger' || E.boss.art === 'Tallow' ? 150 : E.boss.art === 'Siren' ? ((E.phase || 1) > 1 ? 300 : 150) :  E.boss.art === 'GraftStag' ? 270 : E.boss.art === 'Lamplighter' ? 150 : E.boss.art === 'Mouldwarp' ? 300 : E.boss.art === 'Gilded' ? 190 : E.boss.art === 'Granny' ? 170 : E.boss.art === 'Gaffer' || E.boss.art === 'Rootworm' || E.boss.art === 'Skarn' || E.boss.art === 'Headless' ? -1 : 110 * E.bodyScale + 120);
// does it stay where it came in until it has finished coming in?
export const ownWaits = (E) =>  E.boss.art === 'Headless' || E.boss.art === 'Tallow' || E.boss.art === 'Eightfinger' || E.boss.art === 'Siren' ||  E.boss.art === 'Granny' || E.boss.art === 'Skarn' || E.boss.art === 'HollowKing' || E.boss.art === 'OldToad' || E.boss.art === 'GraftStag' || E.boss.art === 'Lamplighter' || E.boss.art === 'Gaffer' || E.boss.art === 'Rootworm' || E.boss.art === 'Mouldwarp' || E.boss.art === 'Gilded';
// every frame, on every screen: between moves it only stands, reels or changes
export function ownTick(E, dt) {
  trailTick(E, dt);  if (E.boss.art === 'Eightfinger') captainTick(E, dt); if (E.boss.art === 'Siren') sirenTick(E, dt); if (E.boss.art === 'Headless') knightTick(E, dt); if (E.boss.art === 'Tallow') tallowTick(E, dt);  if (E.boss.art === 'Granny') grannyTick(E, dt); else if (E.boss.art === 'Skarn') skarnTick(E, dt); else if (E.boss.art === 'HollowKing') kingGlow(E, dt); else if (E.boss.art === 'OldToad') toadTick(E, dt); else if (E.boss.art === 'GraftStag') stagTick(E, dt); else if (E.boss.art === 'Lamplighter') lampTick(E, dt); else if (E.boss.art === 'Gaffer') gafferTick(E, dt); else if (E.boss.art === 'Mouldwarp') moleTick(E, dt); else if (E.boss.art === 'Gilded') giltTick(E, dt); else if (E.boss.art === 'Rootworm') wormTick(E, dt);
  if (E.remote) { if (E.act) { E.act.t += dt * (E.act.v ?? 1); if (E.act.u !== undefined) E.act.u += dt; } return; }   // v: how fast the move is played just now (he holds a blow back, NOTES 533)
  if (E.boss.art === 'Gatekeeper' && E.bossAttack < 0 && E.collides === false) downAgain(E);
  if (E.phaseT > 0) { const rn = E.boss.art === 'Gilded' && E.phase > 2 ? 'bald' : E.boss.art === 'Headless' ? (E.phase > 2 ? 'fix' : 'unhorse') : E.boss.art === 'Tallow' ? (E.phase > 2 ? 'blaze' : 'grow') : 'roar'; if (E.act?.n !== rn) { E.act = { n: rn, t: 0 }; if (rn === 'unhorse') E.act.r = offWay(E); if (E.phase > 2 && E.boss.mech === 'gate') doorHurt(E, 1e12); } E.act.t += dt; E.aimAt = null; return; }
  if (E.exposedT > 0) { if (E.act?.n !== 'stuck') E.act = { n: 'stuck', t: 0 }; E.act.t += dt; E.aimAt = E.aimAt || E.pos.clone().addScaledVector(facing(E), 1000); return; }
  if (E.enterT > 0) { E.enterT -= dt; E.act = { n: 'enter', t: Math.max(0, (E.enterL || 3.5) - E.enterT) }; return; }
  if (E.bossAttack < 0) { E.act = null; E.aimAt = null; }
}
// ---- the gate it hides behind. It takes what is shot into it, a length of it goes with every quarter, and then there is no gate
export const gateLeft = (E) => { const M = E.mx || (E.mx = { t: 0, n: 0 }); if (M.gate === undefined) { M.gate = M.gate0 = E.maxHealth * 0.3; M.plates = 4; } return M; };
export function doorHurt(E, n) {
  const G = E.game, M = gateLeft(E); if (M.plates <= 0) return; M.gate = Math.max(0, M.gate - n); const want = M.gate <= 0 ? 0 : Math.ceil(M.gate / M.gate0 * 4 - 1e-6);
  if (want < M.plates) { M.plates = want; dropPlates(E, want); say(E, want ? 'THE GATE SPLITS' : 'THE GATE IS GONE'); }
}
export function dropPlates(E, n) { const G = E.game, at = E.puppet.shed ? E.puppet.shed(n) : null, p = at || E.pos; G.audio.playAt('S_ShieldBreak', p, 1, 0.7); G.audio.playAt('S_HitWall', p, 1, 0.6); G.fx.dust(p, [0.6, 0.48, 0.34], 170); const fx = G.fx; for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283; fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * 320, 260 + Math.random() * 260, Math.sin(a) * 320), grav: 900, life: 0.9, size0: 26, size1: 14, c0: [0.56, 0.38, 0.24, 1], c1: [0.4, 0.28, 0.18, 0], tex: 'FX_Puff' }); } }
// what of a hit gets past it
export function gateHit(E, dmg, dir, role) {
  const M = gateLeft(E); if (M.plates <= 0) return dmg; if (role && role.startsWith('Plate')) { doorHurt(E, dmg); E.hitMark = 'shield'; return dmg * 0.08; }
  if (role) return dmg; const f = facing(E), d = dir && dir.lengthSq() > 0 ? -(dir.x * f.x + dir.z * f.z) / (Math.hypot(dir.x, dir.z) || 1) : 0; if (d > 0.35) { doorHurt(E, dmg * 0.6); return dmg * 0.4; } return dmg;   // a blast from in front: the gate takes the best part of it
}
// (NOTES 577) one that goes about by itself between two moves
export const ownWalk = (E, dt, P) => { if (E.boss.art === 'Headless') return knightWalk(E, dt, P); if (E.boss.art !== 'Skarn') return false; skarnWalk(E, dt, P); return true; };
 export { captainHit, sirenHit, knightHit, tallowHit };
export { grannyHit, skarnHit, hollowHit, toadHit, stagHit, lampHit, gafferHit, moleHit, giltHit };
void DATA; void _q;
