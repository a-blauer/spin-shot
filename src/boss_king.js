// (NOTES 453) The Hollow King, at the end of the Keep. The old king's robes, got up on a stalk of root, with nobody in them. He does not
// walk: he hangs a little off the floor and leans the way he goes. The robes take most of what is shot into them; what is alive in him is
// the light in his chest, and he is easily hurt while the crown is off his head.
//   Poses are the sculpt's own centimetres (tools/blender/b_hollowking.py), played by bossact.js. His own channels beside the shared ones:
//   dr where the off hand is   cr the crown [off his head 0..1, x, y, z, turned, tipped]   ht how big the heart is   rt[2] how high he hangs
import * as THREE from 'three';
import { frandRange, lin } from './data.js';
import { V3, clamp, flat, ground, say, near, blow, stride, nextGid, AMBER } from './bosskit.js';

const D2R = Math.PI / 180, PI = Math.PI;
const GRIP = [66, 124, 42, 0, -84, 0];   // the sceptre carried upright, like a staff
// ---- the crown's own way when it is thrown: straight out along the floor, and home round one side in a wide curve
const C0 = 0.9, C1 = 1.55, C2 = 2.6;
export function crownAt(t, side) {
  if (t < C1) { const u = clamp((t - C0) / (C1 - C0), 0, 1), v = 1 - (1 - u) ** 1.6; return [6 * (1 - u), 168 - 128 * Math.min(1, u * 2.4), 110 + 530 * v]; }
  const u = clamp((t - C1) / (C2 - C1), 0, 1), a = PI * (u * 0.7 + u * u * 0.3); return [side * 300 * Math.sin(a), 40 + 290 * Math.max(0, (u - 0.72) / 0.28) ** 2, 4 + 636 * (Math.cos(a) + 1) / 2];
}
const crown = (side) => [[0, {}], [0.34, { tr: [8, 0, 0], hd: [14, 8, 4], dr: [-22, 258, 22], rt: [0, 0, 26] }, 'o'], [0.42, { tr: [8, 0, 0], hd: [14, 8, 4], dr: [-22, 258, 22], rt: [0, 0, 26], cr: [0, 0, 262, 4, 0, 0] }], [0.7, { tr: [-6, -44, 4], hd: [-4, 34, 0], dr: [-104, 196, -28], rt: [0, -8, 34], cr: [1, -64, 204, -92, 0, 24] }, 'o'], [0.8, { tr: [-8, -50, 5], hd: [-4, 38, 0], dr: [-104, 200, -34], rt: [0, -10, 36], cr: [1, -58, 210, -100, -20, 26] }], [C0, { tr: [16, 28, 0], hd: [-10, -20, 0], dr: [-44, 168, 88], rt: [2, 14, 24], cr: [1, 6, 168, 110, 120, 0] }, 'l'],
  ...Array.from({ length: 13 }, (_, i) => { const t = C0 + (i + 1) / 13 * (C2 - C0), p = crownAt(t, side), k = Math.max(0, 1 - i / 6); return [t, { tr: [6 + 14 * k, 34 * k, 0], hd: [-6, -24 * k + (t > C1 ? side * 26 * Math.sin((t - C1) * 3) : 0), 0], dr: [-56 - 10 * k, 124 + 30 * k, 52 + 20 * k], rt: [0, 10 * k, 26], cr: [1, ...p, 120 + 1320 * (i + 1) / 13, 0], ht: [1.25] }, 'l']; }),
  [C2 + 0.24, { tr: [4, 0, 0], hd: [8, 0, 0], rt: [0, 0, 24], cr: [0, 0, 262, 4, 1440, 0], dr: [-74, 140, 34] }, 'i'], [C2 + 0.6, {}]];
// the robes with nothing in them
const HEAP = { tr: [72, 0, 6], hd: [40, 0, 0], dr: [-50, 100, 30], ky: [70, 60, 58, 18, -22, 0], rt: [0, 0, -152], ht: [0.7] };
const HK = {
  guard: [[0, {}]],
  // the robes lie in a heap with the crown hung in the air over them. Something fills them; they are drawn up; the crown comes down
  enter: [[0, { tr: [72, 0, 8], hd: [40, 0, 0], dr: [-50, 100, 30], ky: [70, 60, 60, 20, -20, 0], rt: [0, 0, -150], cr: [1, 0, 400, 20, 0, 0], ht: [0.2] }], [1.0, { tr: [70, 0, 6], hd: [40, 0, 0], dr: [-50, 100, 30], ky: [70, 60, 60, 16, -24, 0], rt: [0, 0, -120], cr: [1, 0, 392, 20, 140, 0], ht: [0.5] }], [1.7, { tr: [48, -8, 0], hd: [36, 0, 0], dr: [-52, 100, 34], ky: [66, 96, 56, 0, -70, 0], rt: [0, 0, 10], cr: [1, 0, 380, 14, 260, 0], ht: [1.5] }, 's'], [2.25, { tr: [-20, 0, 0], hd: [4, 0, 0], dr: [-112, 176, 16], ky: [72, 150, 30, 0, -86, 0], rt: [-3, 0, 64], cr: [1, 0, 352, -14, 340, 0], ht: [1.3] }, 'b'], [2.6, { tr: [-14, 0, 0], hd: [-4, 0, 0], dr: [-108, 170, 20], ky: [72, 146, 32, 0, -86, 0], rt: [-2, 0, 56], cr: [0, 0, 262, 4, 360, 0], ht: [1.1] }, 'i'], [2.75, { tr: [-8, 0, 0], hd: [8, 0, 0], dr: [-104, 166, 22], ky: [72, 142, 34, 0, -86, 0], rt: [0, 0, 44], cr: [0, 0, 262, 4, 360, 0] }, 'o'], [3.5, {}, 's']],
  // the sceptre over his head and down on the floor in front of him; the thorns run on from where it lands
  strike: [[0, {}], [0.3, { tr: [8, 16, 0], hd: [-6, -10, 0], dr: [-62, 130, 46], ky: [84, 116, 0, 10, -60, 0], rt: [0, -8, 24] }, 'o'], [0.68, { tr: [-20, 14, 0], hd: [8, -8, 0], dr: [-70, 160, 60], ky: [66, 258, -8, 4, -136, 0], rt: [-2, -10, 60], ht: [1.2] }], [0.84, { tr: [-26, 16, 0], hd: [12, -10, 0], dr: [-74, 164, 60], ky: [62, 264, -20, 4, -154, 0], rt: [-3, -14, 66], ht: [1.25] }], [0.92, { tr: [14, 4, 0], hd: [-10, 0, 0], dr: [-78, 140, 20], ky: [58, 236, 82, 0, -60, 0], rt: [1, 8, 36] }, 'l'], [0.99, { tr: [48, -6, 0], hd: [-28, 4, 0], dr: [-84, 120, -20], ky: [48, 112, 118, 0, 40, 0], rt: [4, 24, 4] }, 'l'], [1.08, { tr: [43, -5, 0], hd: [-24, 4, 0], dr: [-82, 122, -14], ky: [48, 118, 116, 0, 35, 0], rt: [3, 20, 6] }, 'o'], [1.2, { tr: [46, -6, 0], hd: [-26, 4, 0], dr: [-82, 120, -16], ky: [48, 112, 116, 0, 40, 0], rt: [4, 20, 4] }], [1.55, { tr: [44, -5, 0], hd: [-22, 3, 0], dr: [-80, 122, -10], ky: [48, 113, 114, 0, 39, 0], rt: [3, 18, 5] }], [2.05, {}]],
  // two cuts, across and back
  swing: [[0, {}], [0.4, { tr: [4, 60, 4], hd: [0, -48, 0], dr: [-74, 128, 48], ky: [104, 150, -30, 140, -4, 0], rt: [0, -8, 28] }, 'o'], [0.56, { tr: [4, 68, 5], hd: [0, -52, 0], dr: [-74, 128, 46], ky: [98, 152, -46, 154, -4, 0], rt: [0, -10, 28] }], [0.62, { tr: [10, 40, 2], hd: [-4, -30, 0], dr: [-80, 128, 34], ky: [102, 134, 12, 96, 2, 0], rt: [1, 4, 22] }, 'l'], [0.68, { tr: [16, 8, 0], hd: [-8, -6, 0], dr: [-86, 128, 14], ky: [78, 122, 72, 38, 4, 0], rt: [2, 14, 18] }, 'l'], [0.74, { tr: [18, -22, -2], hd: [-8, 16, 0], dr: [-92, 132, 0], ky: [26, 116, 100, -20, 4, 0], rt: [2, 18, 16] }, 'l'], [0.81, { tr: [16, -48, -4], hd: [-6, 36, 0], dr: [-96, 136, -8], ky: [-28, 120, 82, -76, 2, 0], rt: [2, 16, 18] }, 'l'], [0.92, { tr: [12, -62, -5], hd: [-4, 46, 0], dr: [-98, 138, -10], ky: [-48, 126, 50, -114, 0, 0], rt: [1, 10, 20] }, 'o'], [1.08, { tr: [13, -68, -5], hd: [-4, 50, 0], dr: [-98, 138, -10], ky: [-50, 120, 40, -134, 4, 0], rt: [1, 4, 20] }], [1.15, { tr: [15, -40, -4], hd: [-6, 30, 0], dr: [-94, 134, 0], ky: [-26, 122, 86, -74, 2, 0], rt: [2, 14, 20] }, 'l'], [1.22, { tr: [13, -6, 0], hd: [-6, 4, 0], dr: [-88, 130, 14], ky: [42, 130, 98, -8, -4, 0], rt: [2, 18, 22] }, 'l'], [1.29, { tr: [6, 26, 3], hd: [-4, -20, 0], dr: [-80, 130, 28], ky: [98, 146, 46, 56, -12, 0], rt: [1, 14, 26] }, 'l'], [1.4, { tr: [0, 52, 5], hd: [-2, -40, 0], dr: [-74, 130, 40], ky: [106, 162, -14, 106, -20, 0], rt: [0, 6, 30] }, 'o'], [1.6, { tr: [0, 50, 5], hd: [-2, -40, 0], dr: [-74, 130, 40], ky: [104, 162, -12, 104, -20, 0], rt: [0, 4, 30] }], [2.05, {}]],
  // the robes flung out, round and round, and the sceptre with them. (Here it is carried by the trunk.)
  whirl: [[0, {}], [0.5, { tr: [4, 58, 4], hd: [0, -40, 0], dr: [-128, 176, 6], ky: [128, 172, 8, 88, 0, 0], rt: [0, 0, 20] }, 'o'], [0.62, { tr: [4, 62, 4], hd: [0, -40, 0], dr: [-128, 176, 6], ky: [128, 172, 8, 88, 0, 0], rt: [0, 0, 20] }], [0.95, { tr: [6, -60, 0], hd: [0, 0, 0], dr: [-132, 184, 4], ky: [132, 176, 8, 90, 2, 0], rt: [0, 0, 30] }, 'i'], [2.45, { tr: [6, -960, 0], hd: [0, 0, 0], dr: [-132, 184, 4], ky: [132, 176, 8, 90, 2, 0], rt: [0, 0, 30] }, 'l'], [2.85, { tr: [2, -1080, 0], hd: [0, 0, 0], dr: [-92, 140, 30], ky: [96, 140, 40, 40, -40, 0], rt: [0, 0, 26] }, 'o'], [3.1, { tr: [2, -1080, 0], ky: [66, 124, 42, 0, -84, 0] }]],
  // the robes go down in a heap, the crown after them; the heap goes over the floor with the crown riding on it; and he is up out of it, sceptre first
  sink: [[0, {}], [0.16, { tr: [-12, 0, 0], hd: [10, 0, 0], dr: [-110, 178, 14], ky: [74, 150, 32, 0, -84, 0], rt: [-2, 0, 50], ht: [1.4] }, 'o'], [0.4, { ...HEAP, rt: [0, 0, -112], cr: [1, 0, 250, 8, 60, 0] }, 'i'], [0.56, { ...HEAP, cr: [1, 0, 112, 6, 150, 0] }, 'i']],
  slide: Array.from({ length: 14 }, (_, i) => [i * 0.11, { ...HEAP, tr: [74, 0, i % 2 ? 7 : -7], cr: [1, i % 2 ? 9 : -9, i % 2 ? 122 : 108, 12, 150 + i * 46, i % 2 ? 14 : -10] }, i ? 's' : undefined]),
  rise: [[0, { ...HEAP, cr: [1, 0, 112, 6, 0, 0] }], [0.32, { ...HEAP, rt: [0, 0, -132], cr: [1, 0, 96, 6, 60, 0], ht: [1.7] }, 'o'], [0.38, { tr: [36, -6, 0], hd: [-14, 0, 0], dr: [-84, 116, -20], ky: [48, 100, 118, 0, 44, 0], rt: [3, 6, -56], cr: [1, 0, 180, 12, 90, 0], ht: [1.6] }, 'l'], [0.45, { tr: [0, 6, 0], hd: [2, 0, 0], dr: [-100, 160, 0], ky: [58, 216, 92, 0, -48, 0], rt: [0, 0, 44], cr: [1, 0, 300, 6, 180, 0], ht: [1.6] }, 'l'], [0.54, { tr: [-26, 14, 0], hd: [12, -6, 0], dr: [-114, 192, 12], ky: [66, 260, -10, 4, -138, 0], rt: [-3, 0, 96], cr: [1, 0, 344, 4, 270, 0], ht: [1.5] }, 'o'], [0.72, { tr: [-20, 20, 0], hd: [10, -10, 0], dr: [-104, 176, 22], ky: [76, 240, -20, 40, -110, 0], rt: [-2, 0, 78], cr: [0, 0, 262, 4, 360, 0], ht: [1.2] }]],
  crownR: crown(1), crownL: crown(-1),
  // up under the roof of his own hall with his arms out, and the light goes out of him in handfuls
  lights: [[0, {}], [0.6, { tr: [-14, 0, 0], hd: [12, 0, 0], dr: [-112, 210, 12], ky: [108, 206, 14, 28, -72, 0], rt: [-2, 0, 104], ht: [1.5] }, 's'], ...Array.from({ length: 7 }, (_, i) => [[0.9 + i * 0.4, { tr: [-17, 0, 0], hd: [16, 0, 0], dr: [-114, 214, 8], ky: [110, 210, 10, 28, -74, 0], rt: [-3, -6, 108], ht: [1.75] }, 'i'], [1.0 + i * 0.4, { tr: [-6, 0, 0], hd: [10, 0, 0], dr: [-112, 206, 20], ky: [108, 202, 22, 28, -68, 0], rt: [-1, 8, 104], ht: [1.05] }, 'o']]).flat(), [3.7, { tr: [-8, 0, 0], hd: [6, 0, 0], dr: [-108, 196, 22], ky: [104, 194, 24, 28, -70, 0], rt: [-1, 0, 90] }], [4.2, {}]],
  // the sceptre held up and shaken at the roof
  drop: [[0, {}], [0.42, { tr: [-16, 6, 0], hd: [-22, 0, 0], dr: [-78, 136, 40], ky: [60, 262, 4, 0, -94, 0], rt: [-2, 0, 56], ht: [1.2] }, 'o'], ...[0.6, 0.9, 1.2].flatMap((t) => [[t, { tr: [-10, 6, 0], hd: [-24, 0, 0], dr: [-78, 132, 42], ky: [60, 238, 12, 0, -90, 0], rt: [-1, 0, 46], ht: [1.2] }, 'o'], [t + 0.12, { tr: [-18, 6, 0], hd: [-26, 0, 0], dr: [-80, 140, 38], ky: [60, 266, 4, 0, -95, 0], rt: [-2, 0, 60], ht: [1.4] }, 'i']]), [1.6, { tr: [-14, 6, 0], hd: [-20, 0, 0], dr: [-78, 136, 40], ky: [60, 258, 6, 0, -93, 0], rt: [-1, 0, 54] }], [2.1, {}]],
  // three knocks of the staff on the floor, as is done when a king wants somebody
  call: [[0, {}], ...[0.32, 0.7, 1.08].flatMap((t) => [[t, { tr: [-4, 4, 0], hd: [-6, 0, 0], ky: [66, 152, 44, 0, -86, 0], dr: [-62, 118, 34], rt: [0, 0, 20] }, 'o'], [t + 0.12, { tr: [10, 4, 0], hd: [6, 0, 0], ky: [62, 98, 46, 0, -88, 0], dr: [-60, 112, 34], rt: [0, 0, -6] }, 'i']]), [1.6, { tr: [-18, 0, 0], hd: [6, 0, 0], dr: [-112, 184, 24], ky: [70, 130, 38, 0, -86, 0], rt: [-2, 0, 50], ht: [1.4] }, 'o'], [2.3, {}]],
  roar: [[0, { tr: [34, 0, 0], hd: [24, 0, 0], dr: [-50, 120, 50], ky: [58, 110, 60, 0, -70, 0], rt: [2, 0, 10], ht: [0.8] }], [0.45, { tr: [-24, 0, 0], hd: [10, 0, 0], dr: [-122, 200, 6], ky: [116, 196, 12, 40, -62, 0], rt: [-4, 0, 80], ht: [1.7] }, 'b'], [1.2, { tr: [-21, 0, 0], hd: [12, 0, 0], dr: [-124, 204, 4], ky: [118, 200, 10, 42, -64, 0], rt: [-4, 0, 84], ht: [1.5] }], [1.6, {}]],
  // spent: hung on the sceptre with everything showing
  stuck: [[0, { tr: [20, 0, 0], hd: [10, 0, 0], dr: [-60, 110, 40], ky: [64, 118, 74, 0, -80, 0], rt: [2, 0, 14], ht: [1.2] }], [0.4, { tr: [40, 0, 7], hd: [22, 0, 10], dr: [-54, 104, 52], ky: [60, 100, 92, 0, -78, 0], rt: [2, 0, 0], ht: [1.45] }, 'o'], [99, { tr: [40, 0, 7], hd: [22, 0, 10], dr: [-54, 104, 52], ky: [60, 100, 92, 0, -78, 0], rt: [2, 0, 0], ht: [1.45] }]],
};
{ const O = 0.52, W = HK.swing.filter(([t]) => t >= 0.4 && t <= 1.08); HK.rise.push(...W.map(([t, c, e]) => [t + O, c, e]), [2.1, {}]); }   // and straight into the first cut of the swing
const _e = new THREE.Euler(), _t = new THREE.Matrix4(), _h = new THREE.Matrix4(), _p = V3(), _p2 = V3(), _s = V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), HOME = {};
const rest = (P) => HOME[P.role] || (HOME[P.role] = V3(P.rest[0], P.rest[1], P.rz || 0));
export const KING = {
  A: HK, arm: [46, 58], hand: [0, 0, 0], tip: [152, 60], free: (n) => n !== 'whirl', swing: { strike: [0.84, 1.03], swing: [0.56, 1.42], whirl: [0.66, 2.7], rise: [0.34, 1.6] },
  S: { tr: [3, 0, 0], hd: [0, 0, 0], dr: [-62, 114, 30], ky: GRIP, rt: [0, 0, 26], cr: [0, 0, 262, 4, 0, 0], ht: [1] },
  // at rest he hangs and stirs; going, he leans into it and the arms come after
  base(c, S, B) {
    const T = B.time || 0, st = Math.min(1.2, B.stride || 0), a = Math.sin(T * 1.25), b = Math.sin(T * 0.8 + 1);
    if (c === 'tr') { S[0] += a * 1.8 + st * 13; S[1] += b * 4; S[2] += Math.sin(T * 0.95) * 2.4; } else if (c === 'hd') { S[0] -= a * 2.4 + st * 11; S[1] += Math.sin(T * 0.55) * 7 * (1 - st * 0.6); S[2] += b * 3; }
    else if (c === 'dr') { S[0] -= b * 4; S[1] += a * 4 + st * 6; S[2] -= st * 26 - b * 4; } else if (c === 'ky') { S[1] += a * 3 - st * 4; S[2] += st * 12; S[4] += b * 2.4 + st * 16; } else if (c === 'rt') S[2] += Math.sin(T * 1.7) * 7;
    else if (c === 'ht') S[0] += 0.05 * Math.max(0, Math.sin(T * 5.2)) ** 2; return S;
  },
  // the parts that are only his
  part(A, P, out) {
    const M = A.M, C = A.cur, B = A.B, T = B.time || 0;
    if (P.role === 'Heart') { const k = C.ht[0]; out.copy(M.tr).multiply(_t.makeTranslation(rest(P).x, rest(P).y, rest(P).z)).multiply(_t.makeScale(k, k, k)); }
    else if (P.role === 'Tail') { out.copy(M.tr).multiply(_t.makeRotationFromEuler(_e.set((9 * Math.sin(T * 1.6) - C.tr[0] * 0.55 + Math.min(1, B.stride || 0) * 16) * D2R, 0, (7 * Math.sin(T * 1.1 + 0.6) - C.tr[2] * 0.6) * D2R, 'YXZ')).setPosition(rest(P))); }
    else if (P.role === 'Crown') {
      const k = clamp(C.cr[0], 0, 1), H = A.R.Head, h = C.hd; _h.copy(M.tr).multiply(_t.makeRotationFromEuler(_e.set(h[0] * D2R, h[1] * D2R, h[2] * D2R, 'YXZ')).setPosition(H)).multiply(_t.makeTranslation(rest(P).x - H.x, rest(P).y - H.y, rest(P).z - H.z));
      if (k > 0.001) { _h.decompose(_p, _q, _s); _q2.setFromEuler(_e.set(C.cr[5] * D2R, C.cr[4] * D2R, 0, 'YXZ')); _p.lerp(_p2.set(C.cr[1], C.cr[2], C.cr[3]), k); _h.compose(_p, _q.slerp(_q2, k), _s); } out.copy(_h);
    } else return false;
    out.multiply(_t.makeTranslation(P.off[0], P.off[1], 0)); return true;
  },
};
export const bareHead = (E) => !!E.act && (E.act.n === 'crownR' || E.act.n === 'crownL') && E.act.t > 0.5 && E.act.t < C2 + 0.2;

// ================================================================== what the moves do
const GOLD = [1, 0.78, 0.3], LIGHT = [0.62, 1, 0.34];
const shove = (E, P, k, d, v, up = 380) => { P.receiveDamage(E.attackDamage * k, E, true); if (P.applyKnockback) P.applyKnockback(d.clone().multiplyScalar(v).add(V3(0, up, 0))); E.game.audio.playAt('S_Slam', P.pos, 1, 0.9); };
// a row of thorns coming up one after another, along d from r0 out
const thorns = (E, at, d, r0, n, delay, gid, k = 0.8) => { for (let i = 0; i < n; i++) blow(E, at.clone().addScaledVector(d, r0 + i * 185), 125 + i * 3, delay + i * 0.055, k, AMBER, gid, 3); };
const turned = (d, a) => V3(d.x * Math.cos(a) + d.z * Math.sin(a), 0, d.z * Math.cos(a) - d.x * Math.sin(a));
export const KING_MOVES = {
  // the sceptre on the floor, and thorns out from it in three rows (then five)
  KingStrike(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.act = { n: 'strike', t };
    if (!S.on) { S.on = true; S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 1500); const gid = nextGid(), g2 = nextGid(); blow(E, E.pos.clone().addScaledVector(S.d, 370), 200, 1.0, 1.1, AMBER, gid); const w = ph > 1 ? [-2, -1, 0, 1, 2] : [-1, 0, 1]; for (const a of w) thorns(E, E.pos, turned(S.d, a * (ph > 1 ? 0.34 : 0.4)), a ? 480 : 620, a ? 5 : 6, 1.08 + Math.abs(a) * 0.05, g2); G.audio.playAt('S_Attack', E.pos, 1, 0.7); }
    if (t > 0.82 && t < 1.0) stride(E, S.d, 520); else E.stop();
    if (!S.sw && t > 0.84) { S.sw = true; G.audio.playAt('S_SwingBig', E.pos, 1.2, 0.8); } if (!S.hit && t > 0.99) { S.hit = true; const p = E.pos.clone().addScaledVector(S.d, 370); G.audio.playAt('S_Slam', p, 1.1, 0.65); G.audio.playAt('S_Bell', p, 0.5, 0.5); G.shakeAt(p, 800); }
    if (S.n < ph - 1 && t > 1.35) { S.n++; S.st = T - 0.25; S.on = S.hit = S.sw = false; E.aimAt = null; return; } if (t > 1.95) C.done();
  },
  // close: across, and back again
  KingSwing(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'swing', t: T }; const arc = (from, step, at) => { const a0 = Math.atan2(S.d.x, S.d.z), gid = nextGid(); for (let i = 0; i < 7; i++) { const a = a0 + from + i * step; blow(E, E.pos.clone().add(V3(Math.sin(a) * 340, 0, Math.cos(a) * 340)), 160, at + i * 0.026, 0.85, AMBER, gid); } };
    if (!S.on) { S.on = true; S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 1400); arc(1.2, -0.4, 0.63); G.audio.playAt('S_Attack', E.pos, 1, 0.8); } if (!S.two && T > 0.72) { S.two = true; S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 1400); arc(-1.2, 0.4, 0.42); }
    if (T > 0.56 && T < 0.8) stride(E, S.d, 560); else if (T > 1.08 && T < 1.34) stride(E, S.d, 640); else E.stop(); if (!S.a && T > 0.6) { S.a = true; G.audio.playAt('S_SwingBig', E.pos, 1.2, 0.9); } if (!S.b && T > 1.13) { S.b = true; G.audio.playAt('S_SwingBig', E.pos, 1.2, 1); } if (T > 1.95) C.done();
  },
  // round and round and after you. Keep out of its reach till it is over
  KingWhirl(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'whirl', t: T }; if (!S.on) { S.on = true; S.d = flat(C.To); S.at = new Map(); G.audio.playAt('S_BossRoar', E.pos, 0.8, 1.2); blow(E, E.pos, 400, 0.9, 0, AMBER); } E.aimAt = null; if (T < 0.7 || T > 2.6) { E.stop(); if (T > 3.1) C.done(); return; }
    const w = flat(C.To); S.d.lerp(w, Math.min(1, dt * 2.6)); S.d = flat(S.d); stride(E, S.d, 430 + 70 * (E.phase || 1)); if ((S.w = (S.w || 0) - dt) <= 0) { S.w = 0.6; G.audio.playAt('S_SwingBig', E.pos, 0.9, 1.1); } if (Math.random() < dt * 30) G.fx.dust(E.feet().add(V3(frandRange(-150, 150), 10, frandRange(-150, 150))), [0.6, 0.54, 0.45], 80);
    for (const P of near(E)) { if (S.at.get(P) > T) continue; const dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, r = Math.hypot(dx, dz); if (r < 395 && P.pos.y - 90 < E.feet().y + 380) { S.at.set(P, T + 0.75); shove(E, P, 0.75, V3(dx / (r || 1), 0, dz / (r || 1)), 900); } }
  },
  // (NOTES 460) he lets the robes drop. They come over the floor after you, the crown riding on them, and he is up out of them under your feet with the
  // sceptre, and cuts across where you have gone. Later on thorns come up round him as well, and at the last he does it again at once
  KingFall(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st, arc = (d, from, step, at) => { const a0 = Math.atan2(d.x, d.z), gid = nextGid(); for (let i = 0; i < 7; i++) { const a = a0 + from + i * step; blow(E, E.pos.clone().add(V3(Math.sin(a) * 340, 0, Math.cos(a) * 340)), 160, at + i * 0.026, 0.85, AMBER, gid); } };
    if (!S.go) { E.stop(); E.act = { n: 'sink', t }; if (!S.on) { S.on = true; E.aimAt = null; S.d = flat(C.To); G.audio.playAt('S_Unfit', E.pos, 1.1, 0.6); G.audio.playAt('S_Energy', E.pos, 0.8, 0.5); } if (t > 0.42 && !S.th) { S.th = true; G.audio.playAt('S_Slam', E.pos, 0.7, 1.1); G.fx.dust(E.feet(), [0.6, 0.54, 0.45], 240); } if (t > 0.56) { S.go = T; S.d = flat(C.To); } return; }
    if (!S.up) {
      const q = T - S.go, w = flat(C.To), r = Math.hypot(C.To.x, C.To.z); S.d.lerp(w, Math.min(1, dt * (5 + ph))); S.d = flat(S.d); E.act = { n: 'slide', t: q }; stride(E, S.d, (1250 + 130 * ph) * clamp(0.35 + q / 0.2, 0, 1)); if (Math.random() < dt * 34) G.fx.dust(E.feet().add(V3(frandRange(-90, 90), 8, frandRange(-90, 90))), [0.6, 0.54, 0.45], 70); if (Math.random() < dt * 26) G.fx.puff(E.feet().add(V3(frandRange(-60, 60), 50, frandRange(-60, 60))), LIGHT, 30, 0.5); if ((S.w = (S.w || 0) - dt) <= 0) { S.w = 0.24; G.audio.playAt('S_Dash', E.pos, 0.5, 0.6); }
      if (r < 190 || q > 1.35) { S.up = T; E.stop(); S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 1500); const g2 = nextGid(); blow(E, E.pos, 320, 0.44, 1.05, AMBER, nextGid()); if (ph > 1) for (let i = 0; i < 6; i++) thorns(E, E.pos, turned(S.d, (i + 0.5) / 6 * PI * 2), 430, ph > 2 ? 5 : 4, 0.6, g2, 0.7); G.audio.playAt('S_Attack', E.pos, 1, 0.8); }
      return;
    }
    const z = T - S.up; E.act = { n: 'rise', t: z }; if (!S.a && z > 0.42) { S.a = true; G.audio.playAt('S_SwingBig', E.pos, 1.3, 0.75); G.audio.playAt('S_Fit', E.pos, 0.8, 0.8); G.shakeAt(E.pos, 700); G.fx.dust(E.feet(), [0.6, 0.54, 0.45], 330); }
    if (!S.b && z > 0.78) { S.b = true; S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 1400); arc(S.d, 1.2, -0.4, 0.38); } if (z > 1.02 && z < 1.32) stride(E, S.d, 900); else E.stop(); if (!S.c && z > 1.12) { S.c = true; G.audio.playAt('S_SwingBig', E.pos, 1.2, 0.95); }
    if (ph > 2 && S.n < 1 && z > 1.62) { S.n++; S.st = T; S.go = S.up = S.on = S.th = S.a = S.b = S.c = null; return; } if (z > 2.0) C.done();
  },
  // the crown, out along the floor and home round one side. While it is gone there is nothing on his head
  KingCrown(E, dt, C, S) {
    const T = E.bossT, G = E.game, k = E.bodyScale; if (!S.side) { S.side = Math.random() < 0.5 ? 1 : -1; S.st = 0; S.n = 0; } const t = T - S.st; E.act = { n: S.side > 0 ? 'crownR' : 'crownL', t }; E.stop();
    const at = (q) => { const [x, , z] = crownAt(q, S.side), y = crownAt(q, S.side)[1]; return V3(E.pos.x + (S.d.x * z + S.d.z * x) * k, y * k, E.pos.z + (S.d.z * z - S.d.x * x) * k); };
    if (!S.on) { S.on = true; S.d = flat(C.To); S.h = [new Set(), new Set()]; E.aimAt = E.pos.clone().addScaledVector(S.d, 2000); G.audio.playAt('S_Unfit', E.pos, 1, 0.7); }
    if (!S.mk && t > 0.4) { S.mk = true; for (let i = 0; i < 5; i++) { const q = C0 + 0.05 + i * 0.12; blow(E, at(q), 110, q - t, 0, GOLD); } for (let i = 0; i < 7; i++) { const q = C1 + 0.12 + i * 0.105; blow(E, at(q), 110, q - t, 0, GOLD); } }
    if (!S.go && t > C0 - 0.06) { S.go = true; G.audio.playAt('S_Dash', E.pos, 1.2, 0.8); }
    if (t > C0 && t < C2 - 0.2) { const p = at(t), H = S.h[t < C1 ? 0 : 1]; if ((S.w = (S.w || 0) - dt) <= 0) { S.w = 0.12; G.audio.playAt('S_Blade', p, 0.6, 1.1); } if (Math.random() < dt * 30) G.fx.sparks(V3(p.x, E.feet().y + 40, p.z), V3(0, 1, 0), [1, 0.8, 0.4], 2);
      for (const P of near(E)) { if (H.has(P)) continue; if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 175 && P.pos.y - 90 < E.feet().y + 230) { H.add(P); shove(E, P, 0.85, flat(P.pos.clone().sub(p)), 520, 320); } } }
    if (!S.home && t > C2 + 0.2) { S.home = true; G.audio.playAt('S_Fit', E.pos, 1.2, 0.8); if ((E.phase || 1) > 2 && !S.n) { S.n = 1; S.st = T + 0.05 - 0; S.side = -S.side; S.on = S.mk = S.go = S.home = false; return; } } if (t > C2 + 0.6) C.done();
  },
  // light, thrown in fans: the next one comes between where the last ones went
  KingLights(E, dt, C, S) {
    const T = E.bossT, G = E.game, n = 4 + (E.phase || 1); E.act = { n: 'lights', t: T }; E.stop(); S.i = S.i || 0; if (!S.on) { S.on = true; G.audio.playAt('S_Energy', E.pos, 1.2, 0.5); }
    if (S.i < n && T > 0.95 + S.i * 0.4) { const j = S.i++, from = E.feet().add(V3(0, 235 * E.bodyScale, 0)); G.audio.playAt('S_Plasma', E.pos, 1, 0.6); G.fx.flash(from, LIGHT, 420, 0.18, true); for (const P of near(E)) { const to = P.pos.clone().add(V3(0, -20, 0)); if (P.vel) to.addScaledVector(V3(P.vel.x, 0, P.vel.z), j % 2 ? 0.45 : 0.15); const d = to.sub(from).normalize(), m = near(E).length > 1 ? 2 : 3; for (let i = -m; i <= m; i++) { const a = (i + (j % 2 ? 0.5 : 0)) * 0.15; const v = d.clone().applyAxisAngle(V3(0, 1, 0), a); G.projectiles.spawn({ hostile: true, pos: from.clone().addScaledVector(v, 60), vel: v.multiplyScalar(1350), gravity: 0, damage: E.attackDamage * 0.42, splash: 0, life: 4, kind: 'Orb', color: lin(...LIGHT), radius: 22 }); } } }
    if (T > 1.35 + n * 0.4) C.done();
  },
  // the roof of the hall, a light at a time
  KingDrop(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, n = 3 + ph * 2; E.act = { n: 'drop', t: T }; E.stop(); if (!S.on) { S.on = true; S.i = 0; S.d = flat(C.To); E.aimAt = null; } if (T > 0.6 && S.k !== Math.floor((T - 0.6) / 0.3) && T < 1.4) { S.k = Math.floor((T - 0.6) / 0.3); G.audio.playAt('S_Chain', E.pos, 1.3, 0.8); }
    if (S.i < n && T > 0.7 + S.i * 0.17) { const L = near(E), P = L[S.i % L.length], v = P.vel || V3(), i = S.i++, a = Math.random() * 6.283, r = i < L.length ? 0 : frandRange(260, 640); blow(E, V3(P.pos.x + v.x * 0.7 + Math.cos(a) * r, 0, P.pos.z + v.z * 0.7 + Math.sin(a) * r), 215, 1.25, 1, AMBER, 0, 4); }
    if (T > 2.1) C.done();
  },
  // he knocks for his household
  KingCall(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'call', t: T }; E.stop(); const k = Math.floor((T - 0.06) / 0.38); if (k >= 1 && k <= 3 && S.k !== k) { S.k = k; G.audio.playAt('S_HitWall', E.pos, 1.2, 0.55); G.audio.playAt('S_Bell', E.pos, 0.8, 0.45); G.shakeAt(E.pos, 300); }
    if (!S.go && T > 1.35) { S.go = true; G.audio.playAt('S_BossRoar', E.pos, 1, 0.9); const n = 4 + 2 * (E.phase || 1); for (let i = 0; i < n; i++) { const at = G.findFreeLocationNear(E.pos, 300, 900); if (!at) continue; const K = G.spawnEnemy(i % 3 ? E.boss.minion : E.boss.guard ?? E.boss.minion, at.add(V3(0, 90, 0)), false, -1, 1, 0.7, 0, false); if (K) K.frenzyT = 5; } } if (T > 2.3) C.done();
  },
};
export function kingPick(E, dist, ph, kids, add) {
  const close = dist < 560, far = dist > 1050; add('KingSwing', close ? 3.2 : far ? 0 : 0.8); add('KingWhirl', close ? 2.2 : far ? 0.4 : 1.4); add('KingStrike', far ? 1.6 : close ? 1 : 2.4); add('KingFall', far ? 3.2 : close ? 1 : 2.4); add('KingCrown', dist > 420 && dist < 1500 ? 2.4 : 0.5); add('KingCall', kids < 9 && !(E.knockAt > E.game.time) ? 1.8 : 0); if (ph > 1) { add('KingLights', close ? 0.8 : 2.4); add('KingDrop', 2); }
}
// what of a hit is felt: not all of what goes into the robes. (With his crown off, it is.)
export function hollowHit(E, dmg, dir, role) {
  if (role === 'Heart') { if (!(E.xHeart > E.game.time)) { E.xHeart = E.game.time + 1.2; say(E, 'THE HEART', [1, 0.8, 0.35]); } return dmg * 1.6; }
  if (E.exposedT > 0 || bareHead(E)) return dmg * 1.1; if (role === 'Head') return dmg; if (!role) return dmg * 0.8;
  if (!(E.xSay > E.game.time)) { E.xSay = E.game.time + 2.2; say(E, 'ARMORED', [0.78, 0.76, 0.74]); } return dmg * 0.72;
}
// the light in him, seen from across the hall; every screen, every frame (ownTick)
export function kingGlow(E, dt) {
  const B = E.puppet; if (!B || !B.actor || !B.feet || E.dead || (E.glowT = (E.glowT || 0) - dt) > 0) return; E.glowT = 0.07; const P = B.parts.find((q) => q.role === 'Heart'); if (!P) return; B.partMatrix(P, _h).premultiply(B.rootMatrix()); _p.setFromMatrixPosition(_h);
  const k = B.actor.cur.ht[0]; E.game.fx.glowAt(_p, LIGHT, 190 * k * k + 26 * Math.sin((B.time || 0) * 5.2), 0.11);
}
void ground;
