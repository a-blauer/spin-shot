// (NOTES 507) The Gilded King: he came to rob the dragon and turned to gold, crown and boots and all, and he has not let go of it since. He is cracked through at every joint,
// and what holds him together is the Blight. Here is his body and how he moves it (what he does with it is boss_gilt_ai.js).
//
// He is stiff parts, not skin (tools/blender/beh_gilt.py -> public/beh_gilt.json): one to a bone, and fourteen pieces of gold that come off him one by one.
// Lengths are his own, 2.7 units each, in the frame of E.feet(): x to his left, y up, z ahead; 212 from his soles to the cross on his crown. Angles in degrees. Channels:
//   rt what the creature's own matrix wants [pitch, ahead, up]   bd his hips [x, y, z off their place, pitch, yaw, roll]   tr the chest on them [pitch, yaw, roll]   hd the head on that
//   ht his crown [lifted, rolled]   ml the hammer [where his right hand has it: x, y, z; which way the shaft points down to its head: about, up; the head turned about the shaft]
//   gp how far from the end of the shaft his right hand is, and his left   gr is the left one on it   ha hb a free hand, in the frame of his chest   fr fl ankles [x, y, z, toes up, turned out]
//   lg his legs in one piece with him 1, or feet of their own 0
import * as THREE from 'three';
import { stone, stoneMat } from './stone.js';
import { addBlight, madeHere } from './blight.js';
import { V3, clamp, lerp } from './bosskit.js';

const D2R = Math.PI / 180, M4 = () => new THREE.Matrix4(); export const S3 = 2.7, HEAD = 150, PLATES = 14;
const BONES = ['hips', 'chest', 'head', 'hat', 'upa', 'loa', 'upb', 'lob', 'tha', 'sha', 'fta', 'thb', 'shb', 'ftb', 'mal', 'stool', 'sprout'], BI = Object.fromEntries(BONES.map((b, i) => [b, i])), PV = { hips: [0, 58, 0], chest: [0, 72, 0], head: [0, 112, 1], hat: [0, 147, 2] };
const ON = ['chest', 'chest', 'chest', 'hips', 'hips', 'head', 'chest', 'chest', 'upa', 'upb', 'lob', 'loa', 'chest', 'chest'];           // what each piece of gold lies on
const EASE = { s: (t) => t * t * (3 - 2 * t), i: (t) => t * t * t, q: (t) => t * t, o: (t) => 1 - (1 - t) ** 3, l: (t) => t, b: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
const REST = { rt: [0, 0, 0], bd: [0, 0, 0, 0, 0, 0], tr: [0, 0, 0], hd: [0, 0, 0], ht: [0, 0], ml: [-54, 76, 16, 0, -90, 0], gp: [93, 62], gr: [0], ha: [-46, 52, 18], hb: [47, 53, 12], fr: [-17, 12, 0, 0, 6], fl: [17, 12, 0, 0, 6], lg: [1] }, CH = Object.keys(REST);
const mv = (...K) => { const on = {}; return K.map(([t, o, e]) => { for (const c in o) if (o[c] === null) delete on[c]; else on[c] = o[c]; return [t, { ...on }, e]; }); }, both = { gr: [1] };
const A = {
  // as he has stood since then; and as he sits, on four coins, with his hammer by him
  still: [[0, { ...REST, lg: [1] }]],
  sit: [[0, { bd: [0, -13, -4, -4, 0, 0], tr: [6, 0, 0], hd: [10, 0, 0], fr: [-16, 11, 36, 0, 8], fl: [18, 11, 33, 0, 10], lg: [0], ha: [-24, 62, 38], hb: [24, 60, 40], gr: [0], ml: [-56, 89, 22, 0, -90, 0] }]],
  // he has been standing there all the time. His head comes round first
  enter: mv([0, { ...REST, hd: [0, -62, 0] }], [0.7, {}], [0.82, { hd: [0, -40, 2] }, 'o'], [1.1, {}], [1.2, { hd: [2, -16, -3] }, 'o'], [1.42, {}], [1.54, { hd: [6, 0, 0] }, 'o'], [1.9, { tr: [0, 0, 0], ml: REST.ml, bd: [0, 0, 0, 0, 0, 0] }], [2.02, { bd: [0, 7, 0, 0, 0, 0], tr: [-10, 0, 0], ml: [-52, 118, 20, 0, -88, 0] }, 'o'], [2.2, { bd: [0, 0, 0, 0, 0, 0], tr: [8, 0, 0], ml: [-52, 80, 26, 0, -84, 0] }, 'i'], [2.5, { tr: [2, 0, 0], hd: [-6, 0, 0] }], [2.9, { tr: [-8, 8, 0], hd: [-14, 0, 9] }, 's'], [3.3, {}], [3.5, null_()]),
  // a stroke: the stone under his boot, back over his shoulder with both hands, and through it
  stroke: mv([0, { ...both }], [0.3, { ml: [-26, 96, 24, 0, -112, 0], gp: [66, 42], tr: [10, -8, 0], hd: [16, 6, 0], lg: [0], fl: [13, 30, 40, 24, 0], bd: [0, -2, -6, 4, 0, 0] }, 's'], [0.55, { ml: [-30, 100, 4, 0, -168, 0], tr: [16, -20, -4], hd: [10, 16, 0], fl: [17, 13, 16, 0, 6] }, 'o'], [0.9, { ml: [-30, 104, -2, 0, -196, 0], tr: [18, -26, -5], hd: [8, 20, 0] }], [0.97, { ml: [-22, 88, 18, 0, -130, 0], tr: [20, -8, 0], hd: [12, 6, 0] }, 'l'], [1.02, { ml: [-18, 86, 30, 0, -78, 0], tr: [16, 10, 2], hd: [8, -4, 0] }, 'l'], [1.12, { ml: [-14, 96, 38, 0, -6, 0], tr: [-2, 26, 4], hd: [-4, -16, 0], bd: [0, 0, 4, -4, 0, 0] }, 'l'], [1.3, { ml: [-12, 104, 34, 0, 26, 0], tr: [-8, 30, 5], hd: [-8, -18, 4] }, 'o'], [1.6, { ...REST, lg: null }, 's']),
  // the same again, sooner
  again: mv([0, { ...both, ml: [-12, 104, 34, 0, 26, 0], gp: [66, 42], tr: [-8, 30, 5], hd: [-8, -18, 4], lg: [0], fr: REST.fr, fl: [17, 13, 16, 0, 6] }], [0.34, { ml: [-30, 104, -2, 0, -194, 0], tr: [18, -26, -5], hd: [8, 20, 0] }, 's'], [0.46, { ml: [-30, 104, -2, 0, -198, 0] }], [0.53, { ml: [-22, 88, 18, 0, -130, 0], tr: [20, -8, 0], hd: [12, 6, 0] }, 'l'], [0.58, { ml: [-18, 86, 30, 0, -78, 0], tr: [16, 10, 2] }, 'l'], [0.68, { ml: [-14, 96, 38, 0, -6, 0], tr: [-2, 26, 4], hd: [-4, -16, 0] }, 'l'], [0.86, { ml: [-12, 104, 34, 0, 26, 0], tr: [-8, 30, 5], hd: [-8, -18, 4] }, 'o'], [1.15, { ...REST, lg: null }, 's']),
  // flat round him at the height of a gnome's shins, he with it
  sweep: mv([0, { ...both }], [0.42, { ml: [-34, 60, -12, -122, -13, 90], gp: [40, 14], bd: [0, -9, 0, 4, 44, 0], tr: [12, 34, 0], hd: [2, -60, 0], fr: [-22, 12, -4, 0, 16], fl: [22, 12, 4, 0, 16], lg: [0] }, 's'], [0.66, { ml: [-36, 60, -14, -130, -13, 90], tr: [12, 38, 0] }], [0.74, { bd: [0, -10, 0, 6, -20, 0], tr: [14, 0, 0], ml: [-12, 57, 30, -60, -14, 90], hd: [2, 0, 0], lg: [1] }, 'l'], [0.92, { bd: [0, -10, 0, 6, -200, 0], tr: [14, -10, 0], ml: [4, 57, 34, -38, -14, 90] }, 'l'], [1.12, { bd: [0, -9, 0, 4, -376, 0], ml: [8, 58, 32, -30, -14, 90] }, 'l'], [1.3, { bd: [0, -4, 0, 2, -400, 0], tr: [8, -24, 0], hd: [0, 30, 0], ml: [14, 62, 26, 6, -20, 90] }, 'o'], [1.65, { ...REST, bd: [0, 0, 0, 0, -360, 0], lg: null }, 's']),
  // over his head and down
  chop: mv([0, { ...both }], [0.34, { ml: [-20, 128, -4, 0, 112, 0], gp: [30, 4], tr: [-20, 6, 0], hd: [18, 0, 0], bd: [0, 3, -4, -6, 0, 0] }, 'o'], [0.52, { ml: [-20, 132, -10, 0, 128, 0], tr: [-26, 6, 0], bd: [0, 5, -6, -8, 0, 0] }], [0.58, { ml: [-12, 118, 24, 0, 60, 0], tr: [-4, 2, 0], hd: [4, 0, 0] }, 'l'], [0.63, { ml: [-8, 74, 44, 0, -18, 0], tr: [34, 0, 0], hd: [-22, 0, 0], bd: [0, -8, 6, 8, 0, 0] }, 'l'], [0.84, { ml: [-8, 73, 44, 0, -19, 0], tr: [33, 0, 0] }], [1.1, { ...REST }, 's']),
  // a ring out of the gold with his left hand, over his shoulder and away
  toss: mv([0, {}], [0.22, { hb: [40, 26, 34], tr: [30, 16, -8], hd: [-10, -8, 0], bd: [0, -8, 0, 6, 0, 0] }, 's'], [0.42, { hb: [48, 122, -26], tr: [-14, 34, 6], hd: [4, -26, 0], bd: [0, 2, -4, -6, 0, 0] }, 'o'], [0.54, { hb: [30, 118, 46], tr: [18, -18, -4], hd: [-10, 10, 0], bd: [0, -2, 5, 6, 0, 0] }, 'l'], [0.72, { hb: [16, 78, 52], tr: [20, -22, -4] }, 'o'], [0.95, { hb: null, tr: [0, 0, 0], hd: [0, 0, 0], bd: [0, 0, 0, 0, 0, 0] }, 's']),
  // down, and up, and down on somebody
  hop: mv([0, {}], [0.3, { bd: [0, -14, 0, 14, 0, 0], tr: [16, 0, 0], hd: [-20, 0, 0], ml: [-50, 66, 26, 0, -78, 0] }, 's'], [0.4, { bd: [0, 3, 0, -8, 0, 0], tr: [-14, 0, 0], hd: [10, 0, 0], ml: [-44, 128, 18, 0, -60, 0] }, 'l'], [0.75, { bd: [0, 0, 0, 10, 0, 4], tr: [-4, 0, 0], hd: [18, 0, 0] }], [1.0, { bd: [0, 0, 0, -6, 0, 0], tr: [10, 0, 0], ml: [-46, 120, 24, 0, -70, 0] }], [1.06, { bd: [0, -15, 0, 8, 0, 0], tr: [24, 0, 0], hd: [-20, 0, 0], ml: [-52, 72, 26, 0, -86, 0] }, 'l'], [1.24, { bd: [0, -12, 0, 6, 0, 0] }], [1.5, { ...REST }, 's']),
  // the sceptre, out of the gold and up on end, and over it goes
  peg: mv([0, { ha: [-10, 40, 44], hb: [10, 52, 44], gr: [0], ml: [-70, 74, -20, 0, -90, 0], gp: [93, 0], tr: [34, 0, 0], hd: [-16, 0, 0], bd: [0, -10, 0, 6, 0, 0], lg: [0] }], [0.4, { ha: [-12, 46, 42], hb: [12, 60, 42], tr: [28, 0, 0], bd: [0, -14, -2, 8, 0, 0] }, 's'], [0.75, { ha: [-10, 62, 40], hb: [10, 78, 40], tr: [-10, 0, 0], hd: [-14, 0, 0], bd: [0, 2, -3, -6, 0, 0] }, 'o'], [1.15, { bd: [0, -8, 2, 4, 0, 0], tr: [4, 0, 0], ha: [-10, 52, 40], hb: [10, 66, 40] }, 's'], [1.3, { ha: [-12, 118, 40], hb: [12, 126, 40], tr: [-16, 0, 0], hd: [-24, 0, 0], bd: [0, 6, 4, -8, 0, 0] }, 'l'], [1.6, { ha: [-20, 122, 36], hb: [22, 126, 36] }], [2.0, { ...REST, lg: null }, 's']),
  // something in him gives
  roar: mv([0, { tr: [18, 0, 0], hd: [20, 0, 0], bd: [0, -6, 0, 6, 0, 0] }], [0.4, { tr: [-16, 14, 6], hd: [-18, 0, -14], bd: [0, 2, 0, -6, 0, 5] }, 'b'], [0.7, { tr: [-14, -16, -7], hd: [-14, 0, 16], bd: [0, 0, 0, -4, 0, -6] }, 's'], [1.0, { tr: [-18, 14, 6], hd: [-20, 0, -12], bd: [0, 3, 0, -6, 0, 5] }, 's'], [1.35, { tr: [10, 0, 0], hd: [8, 0, 0], bd: [0, -4, 0, 4, 0, 0] }, 's'], [1.7, { ...REST, lg: null }, 's']),
};
function null_() { return { bd: null, tr: null, hd: null, ml: null, gp: null, gr: null, ha: null, hb: null, fr: null, fl: null, lg: null, ht: null, rt: null }; }
export const POSES = Object.keys(A);

const _e = new THREE.Euler(), _m = M4(), _n = M4(), _x = V3(), _y = V3(), _z = V3(), _p = V3(), rot = (o, p, y, r) => o.makeRotationFromEuler(_e.set(p * D2R, y * D2R, r * D2R, 'YXZ'));
// a part turned about its own joint c (where that is at rest), the joint now at p, its own up along y and its front along z
const stood = (o, y, z, c, p) => { _y.copy(y).normalize(); _z.copy(z).addScaledVector(_y, -z.dot(_y)); if (_z.lengthSq() < 1e-5) _z.set(_y.z, _y.x, _y.y).addScaledVector(_y, -(_y.z * _y.x + _y.x * _y.y + _y.y * _y.z)); _z.normalize(); return o.makeBasis(_x.crossVectors(_y, _z), _y, _z).setPosition(p).multiply(_n.makeTranslation(-c.x, -c.y, -c.z)); };
function limb(s0, t, a, b, pole) { const d = V3().copy(t).sub(s0), l0 = d.length() || 1, L = clamp(l0, Math.abs(a - b) + 1, a + b - 0.2); d.divideScalar(l0); const n = V3().copy(pole).addScaledVector(d, -pole.dot(d)); if (n.lengthSq() < 1e-4) n.set(d.y, d.z, d.x).addScaledVector(d, -(d.y * d.x + d.z * d.y + d.x * d.z)); n.normalize(); const c = (a * a + L * L - b * b) / (2 * a * L), q = Math.sqrt(Math.max(0, 1 - c * c)); return [V3().copy(s0).addScaledVector(d, a * c).addScaledVector(n, a * q), V3().copy(s0).addScaledVector(d, L), n]; }
const SH = [V3(-39, 100, 1), V3(39, 100, 1)], EL = [V3(-40, 73, 1), V3(40, 73, 1)], HP = [V3(-17, 56, 0), V3(17, 56, 0)], KN = [V3(-17, 34, 0), V3(17, 34, 0)], AN = [V3(-17, 12, 0), V3(17, 12, 0)], ZERO = V3();

export class Gilded {
  // B: whoever has him: { time, walk, stride, hurtT, feet?, yaw3? }
  constructor(B) { this.B = B; this.isGilt = true; this.Q = { swing: { stroke: [0.94, 1.2], again: [0.5, 0.76], sweep: [0.68, 1.18], chop: [0.54, 0.66] }, tip: [150, 60] }; this.cur = {}; for (const c of CH) this.cur[c] = REST[c].slice(); this.from = null; this.n = ''; this.t = 0; this.mix = 1; this.turn = 0.42; this.bm = BONES.map(() => M4()); this.pm = Array.from({ length: PLATES }, () => M4()); this.off = new Set(); this.legs = 0; this.bare = 0; this.sits = false; this.mal = true; this.look = null; this.ready = false; this.span = 900; this.jig = 0; this.eye = 0; }
  set(act) { const n = act ? act.n : ''; if (n !== this.n) { this.from = {}; for (const c of CH) this.from[c] = this.cur[c].slice(); this.from.bd[4] -= 360 * Math.round(this.from.bd[4] / 360); this.from.ml[4] -= 360 * Math.round((this.from.ml[4] + 90) / 360); this.mix = 0; this.n = n; } this.t = act ? act.t : 0; }
  // standing, he stands: nothing in him moves. On his way he goes like a man on a chess board, all of him at once; and when his legs have come loose, like something that has only seen people walk
  base(c) {
    const S = REST[c].slice(), B = this.B, st = Math.min(1.1, B.stride || 0), w = B.walk || 0, T = B.time || 0, L = this.legs, h = Math.abs(Math.sin(w)), tk = Math.sin(w), tick = (k) => { const q = (T * 0.9 + k) % 3.1; return q < 0.09 ? q / 0.09 : q < 0.5 ? 1 : q < 0.58 ? 1 - (q - 0.5) / 0.08 : 0; };
    if (c === 'lg') S[0] = 1 - L * clamp(st * 2, 0, 1); if (!L) { if (c === 'bd') { S[1] += h * 17 * st; S[3] += (8 * Math.cos(w * 2) + 2) * st; S[5] += tk * 11 * st; } else if (c === 'hd') { S[2] += -tk * 6 * st; S[1] += 9 * tick(1) * (1 - st); } else if (c === 'ml') { S[1] += h * 15 * st; S[2] += 6 * st; S[5] += tk * 4 * st; S[4] += 6 * h * st; } else if (c === 'hb') { S[1] += h * 8 * st; S[0] += 3 * h * st; } return S; }
    const k = st, a = Math.sin(w), b = Math.cos(w); if (c === 'bd') { S[0] += a * 5 * k; S[1] += (Math.abs(b) * 5 - 3) * k; S[3] += 6 * k; S[4] += -b * 12 * k; S[5] += -a * 9 * k + 2.5 * tick(0) * (1 - k); }
    else if (c === 'tr') { S[0] += 5 * k + 3 * tick(1.2) * (1 - k); S[1] += b * 18 * k; S[2] += a * 6 * k; } else if (c === 'hd') { S[1] += -b * 8 * k + (14 * tick(1) - 12 * tick(2.4)) * (1 - k); S[2] += a * 11 * k + (this.bare ? 13 * tick(0.4) : 0) * (1 - k); S[0] += -6 * k; }
    else if (c === 'fr' || c === 'fl') { const q = w + (c === 'fr' ? 0 : Math.PI), u = Math.max(0, -Math.sin(q)); S[1] += u * 13 * k; S[2] += Math.cos(q) * 19 * k; S[3] += (u * 26 - 6 * Math.max(0, Math.cos(q))) * k; }
    else if (c === 'ml') { const to = [-24, 92, 14, 14, 152, 0]; for (let i = 0; i < 6; i++) S[i] = lerp(i === 4 ? 270 : S[i], to[i], k); if (k < 0.01) S[4] = -90; else if (S[4] > 180 && k < 0.5) S[4] = lerp(270, 152, k); S[1] += Math.abs(b) * 3 * k; } else if (c === 'gp') { S[0] = lerp(93, 62, k); } else if (c === 'hb') { S[0] += 3 * k; S[1] += 6 * k; S[2] += -b * 26 * k; }
    return S;
  }
  sample(c) {
    const K = A[this.n]; if (!K) return this.base(c); const at = (k) => k[1][c] || this.base(c), t = this.t; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice();
    const T = Math.max(0.001, q[0] - p[0]), u = clamp((t - p[0]) / T, 0, 1), a = at(p), b = at(q); if (q[2]) { const w = EASE[q[2]](u); return a.map((v, j) => v + (b[j] - v) * w); }
    const o = i && !p[2] ? K[i - 1] : null, r = K[i + 2] && !K[i + 2][2] ? K[i + 2] : null, O = o && at(o), R = r && at(r), u2 = u * u, u3 = u2 * u, go = (d0, d1) => (d0 * d1 <= 0 ? 0 : Math.sign(d0) * Math.min(3 * Math.abs(d0), 3 * Math.abs(d1), Math.abs(d0 + d1) / 2));
    return a.map((v, j) => { const d = (b[j] - v) / T, m0 = O ? go((v - O[j]) / Math.max(0.001, p[0] - o[0]), d) : 0, m1 = R ? go(d, (R[j] - b[j]) / Math.max(0.001, r[0] - q[0])) : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * T * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * T * m1; });
  }
  tick(dt) {
    const B = this.B, C = this.cur; this.mix = Math.min(1, this.mix + dt / 0.14); const k = EASE.s(this.mix); for (const c of CH) { const S = this.sample(c); if (this.from && k < 1) for (let j = 0; j < S.length; j++) S[j] = lerp(this.from[c][j], S[j], k); C[c] = S; }
    // what hits him rings: he shakes, stiff, and stops
    { const q = Math.max(0, B.hurtT || 0); this.jig += dt * 60; const s = Math.sin(this.jig); C.tr[2] += s * q * 5; C.hd[2] -= s * q * 7; C.bd[5] += s * q * 1.6; C.ht[1] += s * q * 5; }
    if (this.look && (!A[this.n] || this.n === 'still' || this.n === 'sit') && !this.lock) { const f = B.feet, y = B.yaw3 || 0; if (f) { const a = Math.atan2(this.look.x - f.x, this.look.z - f.z) - y, to = clamp(Math.atan2(Math.sin(a), Math.cos(a)) / D2R, -100, 100); this.hy = this.hy === undefined ? to : this.hy + clamp(to - this.hy, -dt * 420, dt * 420); C.hd[1] = this.hy; } } else if (this.held_ !== undefined) C.hd[1] = this.held_; else this.hy = undefined; this.ready = false;
  }
  solve() {
    if (this.ready) return; this.ready = true; const C = this.cur, m = this.bm, P = (b) => PV[b], joint = (o, par, b, r) => { const c = P(b); o.copy(par).multiply(_m.makeTranslation(c[0], c[1], c[2])).multiply(rot(_n, r[0], r[1], r[2])).multiply(_m.makeTranslation(-c[0], -c[1], -c[2])); };
    { const c = P('hips'), b = C.bd; m[0].makeTranslation(c[0] + b[0], c[1] + b[1], c[2] + b[2]).multiply(rot(_n, b[3], b[4], b[5])).multiply(_m.makeTranslation(-c[0], -c[1], -c[2])); } joint(m[1], m[0], 'chest', C.tr); joint(m[2], m[1], 'head', C.hd); joint(m[3], m[2], 'hat', [0, 0, C.ht[1]]); if (C.ht[0]) m[3].multiply(_m.makeTranslation(0, C.ht[0], 0)); m[BI.sprout].copy(m[2]);
    // the mallet goes with his hips
    const M = m[BI.mal], l = C.ml, az = l[3] * D2R, el = l[4] * D2R, d = V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), z = V3(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el)); if (l[5]) z.applyAxisAngle(d, -l[5] * D2R); const y = d.clone().negate(), x = V3().crossVectors(y, z); M.makeBasis(x, y, z).setPosition(l[0] + d.x * -C.gp[0], l[1] + d.y * -C.gp[0], l[2] + d.z * -C.gp[0]).premultiply(m[0]);
    if (this.mal === false) M.makeScale(1e-4, 1e-4, 1e-4);
    // arms: a hand on the shaft, or where it is told to be
    const ci = m[1], shaft = V3(0, 1, 0).transformDirection(M); for (const i of [0, 1]) { const on = i ? C.gr[0] : this.mal === false ? 0 : 1 - (this.n === 'peg' ? 1 : 0), free = V3(...(i ? C.hb : C.ha)).applyMatrix4(ci), to = V3(0, -C.gp[i], 0).applyMatrix4(M).lerp(free, 1 - on), s0 = SH[i].clone().applyMatrix4(ci), pole = V3(i ? 0.7 : -0.7, -0.45, -0.75).transformDirection(ci), [e, h] = limb(s0, to, 27, 27, pole), u = V3().copy(s0).sub(e), v = V3().copy(e).sub(h), f = V3(0, 0, 1).transformDirection(ci); stood(m[i ? BI.upb : BI.upa], u, f, SH[i], s0); if (on > 0.5) { const k = shaft.clone(); if (k.dot(f) < 0) k.negate(); stood(m[i ? BI.lob : BI.loa], v, k, EL[i], e); } else stood(m[i ? BI.lob : BI.loa], v, V3(i ? -0.3 : 0.3, 0, 1).transformDirection(ci), EL[i], e); }
    // legs: with him, or on feet of their own
    const G = C.lg[0]; for (const i of [0, 1]) { const F = i ? C.fl : C.fr, a = V3(F[0], F[1], F[2]), r = AN[i].clone().applyMatrix4(m[0]); a.lerp(r, G); const h = HP[i].clone().applyMatrix4(m[0]), f = V3(0, 0, 1).transformDirection(m[0]), [k, e, n] = limb(h, a, 22, 22, f); void n; stood(m[i ? BI.thb : BI.tha], V3().copy(h).sub(k), f, HP[i], h); stood(m[i ? BI.shb : BI.sha], V3().copy(k).sub(e), f, KN[i], k); const o = m[i ? BI.ftb : BI.fta], yw = F[4] * (i ? 1 : -1); rot(_n, -F[3], yw, 0); o.copy(_n); if (G > 0) { _m.extractRotation(m[0]); const q0 = new THREE.Quaternion().setFromRotationMatrix(o), q1 = new THREE.Quaternion().setFromRotationMatrix(_m); o.makeRotationFromQuaternion(q0.slerp(q1, G)); } o.setPosition(e).multiply(_m.makeTranslation(-AN[i].x, -AN[i].y, -AN[i].z)); }
    m[BI.stool].makeTranslation(0, 0, -4);   // what he sits on stays where it is
    for (let i = 0; i < PLATES; i++) this.pm[i].copy(m[BI[ON[i]]]);
  }
  matrix(Q, out) { const R = ROLE[Q.role]; if (!R) return false; this.solve(); out.copy(this.bm[BI[R[0]]]).multiply(_m.makeTranslation(...R[1])); if (Q.role === 'Hat' && this.bare) out.multiply(_m.makeScale(1, 0.5, 1)); return true; }
  flex() { return 0; }
  at(b, x = 0, y = 0, z = 0, root = null, out = V3()) { this.solve(); const S = SPOT[b]; out.set(x, y, z); if (S) out.add(S[1]); out.applyMatrix4(this.bm[BI[S ? S[0] : b]]); return root ? out.applyMatrix4(root) : out; }
  mouth(root, out) { return this.at('mouth', 0, 0, 0, root, out); }
  held(l, out) { return this.at('mal', 0, -l, 0, this.B.rootMatrix(), out); }

  // ---- what is drawn: a mesh to a bone
  dress(scene) {
    const D = (this.d = { scene, on: false }); stone('gilt').then((Q) => { if (!Q || this.d !== D) return; D.mat = stoneMat(0xffffff); D.G = Q; D.pts = Q.points; D.m = BONES.map((b) => { const q = new THREE.Mesh(Q[b], D.mat); q.matrixAutoUpdate = false; q.frustumCulled = false; q.visible = false; scene.add(q); return q; }); D.p = Array.from({ length: PLATES }, (_, i) => { const q = new THREE.Mesh(Q['pl' + i], D.mat); q.matrixAutoUpdate = false; q.frustumCulled = false; q.visible = false; scene.add(q); return q; }); }); return D;
  }
  get dressed() { return !!(this.d && this.d.m); }
  show(on) { const D = this.d; if (!D) return; D.on = on && !!D.m; if (!D.m) return; D.m.forEach((q, i) => { const b = BONES[i]; q.visible = D.on && !(this.gone && this.gone.has(b)) && (b === 'stool' ? this.sits : b === 'sprout' ? this.bare > 0.01 : b === 'hat' ? !this.bare : b === 'mal' ? this.mal !== false : true); }); D.p.forEach((q, i) => { q.visible = D.on && !this.off.has(i) && !(this.gone && this.gone.has(ON[i])) && !(ON[i] === 'hat' && this.bare); }); }
  wear(scene, root, o = {}) {
    const D = this.d || this.dress(scene); if (!D.m) return false; this.solve(); D.m.forEach((q, i) => { q.matrix.multiplyMatrices(root, this.bm[i]); if (BONES[i] === 'sprout') { const k = this.bare; q.matrix.multiply(_m.makeTranslation(0, 141, 0)).multiply(_n.makeScale(0.6 + 0.4 * k, k, 0.6 + 0.4 * k)).multiply(_m.makeTranslation(0, -141, 0)); } q.matrixWorldNeedsUpdate = true; }); D.p.forEach((q, i) => { q.matrix.multiplyMatrices(root, this.pm[i]); q.matrixWorldNeedsUpdate = true; });
    const u = D.mat.uniforms; if (o.tint) u.uColor.value.setRGB(o.tint[0], o.tint[1], o.tint[2]); u.uGlow.value = o.flash ? 0.5 : 0; this.show(true); return true;
  }
  undress() { const D = this.d; if (!D) return; this.d = null; if (!D.m) return; for (const q of [...D.m, ...D.p]) q.removeFromParent(); D.mat.dispose(); }
}
const SPOT = { mouth: ['head', V3(0, 110, 40)], eyes: ['head', V3(0, 139, 32)], hand: ['lob', V3(40, 46, 1)], handR: ['loa', V3(-40, 46, 1)], face: ['mal', V3(0, -HEAD, 58)], head: ['mal', V3(0, -HEAD, 0)], top: ['head', V3(0, 150, 0)], tip: ['hat', V3(0, 205, 0)] };
export const ownParts = () => ({ BONES, ON, BI });

// ================================================================== his body, for whatever is shot at him
const ROLE = { Body: ['chest', [0, 90, 2]], Neck: ['hips', [0, 56, 0]], Head: ['head', [0, 132, 4]], Hat: ['hat', [0, 158, -2]], ArmUpR: ['upa', [-40, 100, 1]], ArmLoR: ['loa', [-40, 73, 1]], ArmUpL: ['upb', [40, 100, 1]], ArmLoL: ['lob', [40, 73, 1]], LegFront: ['fta', [-17, 12, 0]], LegBack: ['ftb', [17, 12, 0]] };
const egg = (x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(1, 14, 10); g.scale(a, b, c); g.translate(x, y, z); return g; }, cyl = (r0, r1, a, b, x = 0, z = 0) => { const g = new THREE.CylinderGeometry(r1, r0, b - a, 12, 1); g.translate(x, (a + b) / 2, z); return g; }, bx = (w, t, d, x, y, z) => { const g = new THREE.BoxGeometry(w, t, d); g.translate(x, y, z); return g; };
const HITS = () => [['Body', [cyl(42, 34, -19, 14), cyl(34, 20, 14, 24)]], ['Neck', [cyl(47, 39, -17, 16)]], ['Head', [egg(0, 0, 0, 35, 34, 37), cyl(20, 27, -64, -18, 0, 26)]], ['Hat', [cyl(43, 38, -18, 2, 0, 0), cyl(38, 5, 2, 52, 0, -8)]], ['ArmUpR', [cyl(12, 13, -27, 4)]], ['ArmUpL', [cyl(12, 13, -27, 4)]], ['ArmLoR', [cyl(13, 11, -38, 0)]], ['ArmLoL', [cyl(13, 11, -38, 0)]], ['LegFront', [cyl(14, 13, -6, 40), bx(27, 18, 56, 0, -4, 10)]], ['LegBack', [cyl(14, 13, -6, 40), bx(27, 18, 56, 0, -4, 10)]]];
export function giltBody() { addBlight('B_Gilt', { height: 206, beast: false, lean: 0, reach: 1, parts: HITS().map(([role, geos]) => ({ role, at: ROLE[role][1], geos })) }); }
madeHere('B_Gilt', giltBody); void ZERO;
