// (NOTES 475) The Gaffer. The foreman of the Cinderworks, who has grown into the travelling crane: a boiler in a waistcoat, on four chains, with a hook
// for one hand and a grab for the other, and what is going to drive the engine shut up in his chest, behind a round window. That is the soft part of
// him, and it can be shot from first to last. He never comes down to the floor, but for once in a while on top of you.
//   He swings the hook along the floor. He drops the grab on you, and does not care who else is under it. He goes after you with a ladle, pouring. He
//   blows red-hot rivets out of his pipe. He shakes the roof, and what is stowed up there comes down, and stands in the floor to be got behind. He
//   blows his whistle, and the next shift slides down the chains. And he lets go of the winch.
//
// Rigid pieces on bones (props_gaffer.js). Lengths are his own centimetres, three units each, in the frame of E.feet(): x to his hook hand, y up, z
// ahead; the middle of his chest is 100 up. There is no floor in it: this.gy says where that is.
//   bd the body [x, y, z, pitch, yaw, roll]   hd head [pitch, yaw, roll]   jw [jaw open, eyes narrowed]   hr hl wrists, from the middle of his chest
//   hk the hook [chain let out, x, y, z, how far it is there and not hanging]   gb the grab [the same, and how wide open]   sp [ladle on for the grab, tipped]
import * as THREE from 'three';
import { frandRange } from './data.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { addBlight, madeHere } from './blight.js';
import { frame, ik, Sure, pair } from './limbs.js';
import { V3, clamp, lerp, flat, ground, facing, near, blow, nextGid, AMBER, fresh } from './bosskit.js';
import { Alive } from './alive.js';
import { rod } from './hotfx.js';
import * as P2 from './props_gaffer.js';

const D2R = Math.PI / 180, TAU = Math.PI * 2, M4 = () => new THREE.Matrix4(), GD = P2.GD, EASE = { s: (t) => t * t * (3 - 2 * t), i: (t) => t * t * t, q: (t) => t * t, o: (t) => 1 - (1 - t) ** 3, l: (t) => t, b: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
export const S3 = 3, MID = 100, LOW = 950, TALL = 4700;   // how far the middle of him hangs over the floor as a rule, and to get over the engine
const REST = { rt: [0, 0, 0], bd: [0, 0, 0, 5, 0, 0], hd: [0, 0, 0], jw: [0.06, 0.12], hr: [196, -40, 58], hl: [-196, -40, 58], hk: [54, 0, 0, 0, 0], gb: [50, 0, 0, 0, 0, 0.3], sp: [0, 0], fx: [0, 1] };
const CH = Object.keys(REST), WIDE = { hr: [236, 96, 20], hl: [-236, 96, 20] };
const A = {
  // he has the plates up out of the way; lets himself down; a finger to his hat; and a word with you
  enter: [[0, { bd: [0, 0, 0, 24, 0, 0], hd: [18, 0, 0], hr: [150, -150, 90], hl: [-150, -150, 90], gb: [60, 0, 0, 0, 0, 0], jw: [0, 0.6] }], [0.5, { bd: [0, 0, 0, 26, 0, 0], hd: [18, 0, 0], hr: [150, -156, 90], hl: [-150, -156, 90], gb: [60, 0, 0, 0, 0, 0], jw: [0, 0.8] }], [0.8, { bd: [0, 0, 0, -8, 0, 0], hd: [-14, 0, 0], hr: [150, 190, 40], hl: [-150, 190, 40], jw: [0.6, 0.5] }, 'o'], [1.5, { bd: [0, 0, 0, -8, 0, 0], hd: [-20, 0, 0], hr: [156, 200, 30], hl: [-156, 200, 30], jw: [0.2, 0.2] }], [2.1, { bd: [0, 0, 0, 6, 0, 0], hl: [-92, 176, 96], gb: [30, 0, 0, 0, 0, 0.9], hd: [0, 0, 0] }], [2.45, { bd: [0, 0, 0, 14, 0, 0], hl: [-86, 186, 104], gb: [30, 0, 0, 0, 0, 0.5], hd: [22, 0, -8], jw: [0, 0.7] }], [2.8, { bd: [0, 0, 0, -10, 0, 0], ...WIDE, hd: [-18, 0, 0], jw: [1, 0], fx: [1, 1.6] }, 'b'], [3.3, { bd: [0, 0, 0, -12, 0, 3], ...WIDE, hd: [-20, 6, 4], jw: [1, 0], fx: [1, 1.8] }], [3.6, {}]],
  roar: [[0, { bd: [0, -10, 0, 20, 0, 0], hd: [20, 0, 0], jw: [0, 0.7] }], [0.4, { bd: [0, 14, 0, -14, 0, 0], ...WIDE, hd: [-22, 0, 0], jw: [1, 0], fx: [1, 1.8] }, 'b'], [0.8, { bd: [0, 14, 0, -14, 10, 4], ...WIDE, hd: [-22, 10, 4], jw: [1, 0], fx: [1, 1.8] }], [1.2, { bd: [0, 14, 0, -14, -10, -4], ...WIDE, hd: [-22, -10, -4], jw: [1, 0], fx: [1, 1.8] }], [1.7, {}]],
  // round behind him with the hook, and through along the floor (where it goes: hookAt)
  hook: [[0, {}], [0.34, { bd: [0, 6, 0, -4, 34, 6], hr: [170, 60, -140], hk: [70, 0, 0, 0, 0], hd: [2, -26, 0], hl: [-150, 40, 110], jw: [0.3, 0.5] }, 'o'], [0.72, { bd: [0, 10, 0, -8, 46, 8], hr: [150, 110, -170], hk: [96, 0, 0, 0, 0], hd: [2, -36, 0], hl: [-140, 50, 120], jw: [0.4, 0.4] }], [0.9, { bd: [0, 0, 6, 22, 8, 0], hr: [120, -40, 120], hd: [-10, -8, 0], hl: [-210, 30, -20], jw: [0.9, 0] }, 'q'], [1.25, { bd: [0, 0, 8, 18, -34, -4], hr: [30, 60, 190], hd: [-10, 24, 0], hl: [-226, 60, -60], jw: [0.6, 0] }], [1.7, {}]],
  // up with the other, and the grab goes out over you and hangs there; and drops (where: act.r)
  grab: [[0, {}], [0.36, { bd: [0, 4, 0, -4, -18, -4], hl: [-150, 176, 90], hr: [220, -20, 0], gb: [40, 0, 0, 0, 0, 1], hd: [-6, 8, 0] }, 'o'], [0.95, { bd: [0, 4, 0, 4, -14, -4], hl: [-110, 170, 150], hr: [220, -20, 0], gb: [40, 0, 0, 0, 0, 1], hd: [12, 8, 0], jw: [0.2, 0.5] }], [1.12, { bd: [0, -6, 0, 18, -10, -2], hl: [-100, 60, 170], hr: [220, 0, -30], gb: [40, 0, 0, 0, 0, 1], hd: [16, 6, 0], jw: [0.6, 0.2] }, 'q'], [1.3, { bd: [0, -6, 0, 18, -10, -2], hl: [-100, 56, 170], hr: [220, 0, -30], gb: [40, 0, 0, 0, 0, 0], hd: [16, 6, 0] }], [1.7, { gb: [40, 0, 0, 0, 0, 0.1] }], [2, {}]],
  // the ladle on in place of it, held out and tipped, for as long as it lasts
  pour: [[0, {}], [0.4, { bd: [0, 4, 0, 8, -12, 0], hl: [-120, 40, 160], hr: [200, 20, -30], sp: [1, 0], hd: [10, 4, 0], jw: [0.3, 0.4] }, 'o'], [0.7, { bd: [0, 4, 0, 10, -12, 0], hl: [-110, 60, 170], hr: [200, 20, -30], sp: [1, 1], hd: [14, 4, 0], jw: [0.4, 0.3] }], [4.3, { bd: [0, 4, 0, 10, -12, 0], hl: [-110, 60, 170], hr: [200, 20, -30], sp: [1, 1], hd: [14, 4, 0], jw: [0.4, 0.3] }], [4.5, { bd: [0, 4, 0, 4, -8, 0], hl: [-140, 40, 130], hr: [200, 0, 0], sp: [1, 0] }], [4.9, { sp: [1, 0] }], [5, {}]],
  // a deep breath, and out through the pipe
  puff: [[0, {}], [0.34, { bd: [0, 6, -6, -14, 0, 0], hd: [-22, 0, 0], jw: [0.25, 0], hr: [210, 10, -20], hl: [-210, 10, -20], fx: [0, 1.5] }, 'o'], [0.46, { bd: [0, -4, 10, 18, 0, 0], hd: [10, 0, 0], jw: [1, 0.7], hr: [206, 10, -50], hl: [-206, 10, -50] }, 'q'], [0.66, { bd: [0, -4, 10, 18, 0, 0], hd: [12, 0, 0], jw: [0.9, 0.7], hr: [206, 10, -50], hl: [-206, 10, -50] }], [0.95, {}]],
  // both hands up into the roof, and shakes it
  parts: [[0, {}], [0.36, { bd: [0, 16, 0, -12, 0, 0], hr: [150, 230, 10], hl: [-150, 230, 10], hd: [-30, 0, 0], jw: [0.5, 0], gb: [20, 0, 0, 0, 0, 0.1], hk: [20, 0, 0, 0, 0] }, 'o'], ...[0.52, 0.68, 0.84, 1.0, 1.16].map((t, i) => [t, { bd: [0, i % 2 ? 22 : 2, 0, -12, i % 2 ? 9 : -9, i % 2 ? 6 : -6], hr: [150, i % 2 ? 240 : 206, 10], hl: [-150, i % 2 ? 206 : 240, 10], hd: [-30, i % 2 ? 10 : -10, 0], jw: [0.9, 0], gb: [20, 0, 0, 0, 0, 0.1], hk: [20, 0, 0, 0, 0], fx: [0.6, 1.3] }]), [1.6, {}]],
  // the cord of the whistle on his back, three pulls
  call: [[0, {}], [0.3, { bd: [0, 6, 0, -8, 0, 0], hl: [-96, 210, -30], hd: [-16, -10, 0], hr: [220, 40, 20], jw: [0.2, 0.3] }, 'o'], ...[0.5, 0.8, 1.1].flatMap((t) => [[t, { bd: [0, 0, 0, -4, 0, 0], hl: [-96, 150, -20], hd: [-20, -10, 0], hr: [226, 60, 20], jw: [0.7, 0], fx: [1, 1.5] }, 'q'], [t + 0.17, { bd: [0, 6, 0, -8, 0, 0], hl: [-96, 206, -30], hd: [-16, -10, 0], hr: [220, 40, 20], jw: [0.3, 0.2], fx: [0.2, 1.2] }]]), [1.7, {}]],
  // off with the brake: up, a look down between his boots he has not got, and the whole of him
  slam: [[0, {}], [0.5, { bd: [0, 0, 0, 14, 0, 0], ...WIDE, hd: [30, 0, 0], jw: [0.3, 0.6] }, 'o'], [0.82, { bd: [0, 0, 0, 10, 0, 0], hr: [230, 130, 0], hl: [-230, 130, 0], hd: [34, 0, 0], jw: [0.9, 0.2] }], [1.02, { bd: [0, 0, 0, 0, 0, 0], hr: [190, 210, -20], hl: [-190, 210, -20], hd: [10, 0, 0], jw: [1, 0] }, 'q'], [1.12, { bd: [0, -12, 0, 6, 0, 0], hr: [230, -60, 40], hl: [-230, -60, 40], hd: [24, 0, 0], jw: [0.2, 0.9] }, 'o'], [1.5, { bd: [0, -8, 0, 8, 0, 2], hr: [226, -60, 50], hl: [-226, -60, 50], hd: [16, 0, 0], jw: [0.4, 0.4] }], [2.2, {}]],
  // at work: something heavy on both hooks; a hammer; and waving somebody on
  carry: [[0, { bd: [0, 0, 0, 12, 0, 0], hd: [26, 0, 0], hr: [118, -128, 50], hl: [-118, -128, 50], gb: [40, 0, 0, 0, 0, 0], jw: [0, 0.4] }]],
  hammer: [0, 0.3, 0.42, 0.5, 0.8, 1.1, 1.22, 1.3, 1.6, 1.9, 2.02, 2.1, 2.5].map((t, i) => [t, i % 4 === 1 ? { bd: [0, 4, 0, 4, 20, 4], hr: [150, 130, 60], hk: [16, 0, 0, 0, 0], hd: [24, -10, 0], hl: [-150, -60, 90] } : { bd: [0, -4, 0, 24, -6, 0], hr: [110, -110, 130], hk: [16, 0, 0, 0, 0], hd: [28, -4, 0], hl: [-150, -70, 90], jw: [0.2, 0.6] }, i % 4 === 2 ? 'q' : 's']),
  shoo: [[0, {}], [0.3, { hr: [180, 60, 130], bd: [0, 0, 0, 14, -10, 0], hd: [16, 0, 0], jw: [0.8, 0.5] }], ...[0.6, 0.9, 1.2, 1.5].map((t, i) => [t, { hr: [i % 2 ? 150 : 200, i % 2 ? 90 : 40, 150], bd: [0, 0, 0, 14, i % 2 ? 0 : -14, 0], hd: [16, i % 2 ? -6 : 6, 0], jw: [i % 2 ? 0.9 : 0.3, 0.5], fx: [0.4, 1.2] }]), [1.9, {}]],
  // beaten. He knows it; and there is one job left to finish. He takes what is in his chest out, and holds it down to its place; and then the chains go
  die: [[0, { bd: [0, 0, -6, -18, 10, 10], ...WIDE, hd: [-26, 0, 14], jw: [1, 0], fx: [1, 2] }], [0.5, { bd: [0, -6, 0, 10, -14, -12], hr: [220, -20, 60], hl: [-180, 90, 60], hd: [14, 10, -12], jw: [0.6, 0.4], fx: [0.6, 0.8] }, 'o'], [1.1, { bd: [0, 0, 0, 16, 0, 0], hd: [20, 0, 0], jw: [0.2, 0.7], fx: [0.3, 1.3] }], [2.7, { bd: [0, 0, 0, 20, 0, 0], hd: [26, 0, 0], hr: [92, -30, 150], hl: [-92, -30, 150], gb: [20, 0, 0, 0, 0, 0.7], hk: [20, 0, 0, 0, 0], jw: [0.1, 0.8], fx: [0, 1.8] }], [3.7, { bd: [0, -20, 0, 34, 0, 0], hd: [34, 0, 0], hr: [80, -150, 130], hl: [-80, -150, 130], gb: [20, 0, 0, 0, 0, 0.7], hk: [20, 0, 0, 0, 0], jw: [0.1, 0.8], fx: [0, 1.8] }], [4.2, { bd: [0, -10, 0, 8, 0, 0], hd: [-6, 0, 0], jw: [0.7, 0], hr: [200, -10, 40], hl: [-200, -10, 40], fx: [0.4, 0.4] }], [4.7, { bd: [0, 0, -10, -22, 8, 22], hd: [-30, 0, 20], hr: [180, 190, 60], hl: [-190, 160, 40], jw: [1, 0], fx: [0.8, 0.3] }, 'q'], [5.6, { bd: [0, 0, -20, -64, 10, 34], hd: [-24, 14, 24], hr: [170, 150, 90], hl: [-190, 130, 80], jw: [0.8, 0.3], fx: [0, 0.1] }], [20, { bd: [0, 0, -20, -72, 10, 38], hd: [-10, 20, 26], hr: [190, 60, 80], hl: [-200, 50, 70], jw: [0.5, 1], fx: [0, 0] }]],
};
export const STRIKE = [0.84, 1.26];   // the hook goes along the floor between these
const BONES = ['bod', 'hed', 'jaw', 'upR', 'foR', 'haR', 'upL', 'foL', 'haL', 'hok', 'grb', 'c0', 'c1', 'c2', 'spn', 'apr', 'bal', 'wat'], BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
const ROLE = { Body: 'bod', Head: 'bod', Neck: 'hed', Hat: 'hed', ArmUpR: 'upR', ArmLoR: 'foR', HandR: 'hok', ArmUpL: 'upL', ArmLoL: 'foL', HandL: 'grb' };
const _e = new THREE.Euler(), _m = M4(), _n = M4(), _p = V3(), _q = new THREE.Quaternion(), turn = (o, x, y, z) => o.makeRotationFromEuler(_e.set(x * D2R, y * D2R, z * D2R, 'YXZ')), tr = (x, y, z) => _n.makeTranslation(x, y, z), UP = V3(0, 1, 0);
export function gafferBody() { addBlight('B_Gaffer', { height: 420, beast: false, lean: 0, reach: 1, parts: P2.HITS().map(([role, at, L]) => ({ role, at, geos: L.map((g) => (g.index ? g : g)) })) }); }
madeHere('B_Gaffer', gafferBody);
// where the hook is, u of the way through its stroke, in his own frame: from behind him, along the floor (y there), out ahead and up
const hookAt = (u, gy, o) => o.set(lerp(120, -40, u) + 60 * Math.sin(u * Math.PI), gy + 50 + 330 * Math.abs(2 * u - 0.86) ** 2.6, -90 + 930 * u), hookU = (r) => (r / S3 + 90) / 930;

// ------------------------------------------------------------------ the pose, and where it puts every bone
export class Gaffer {
  constructor(B) { this.B = B; this.isGaffer = true; this.cur = {}; for (const c of CH) this.cur[c] = REST[c].slice(); this.from = null; this.n = ''; this.t = 0; this.r = 0; this.mix = 1; this.turn = 0.3; this.bm = BONES.map(() => M4()); this.ready = false; this.gy = -220; this.sw = { x: 0, z: 0, vx: 0, vz: 0, ux: 0, uz: 0, on: false }; this.lines = []; this.lugs = [V3(), V3(), V3(), V3()]; this.wr = [V3(), V3()]; this.look = null; this.core = 1; this.spill = 0;
    // (NOTES 555) everything about him is heavy and hangs: he goes on a little when the crane has stopped; and his head turns to you whatever his hands are at
    this.alive = new Alive({ bd: [2.6, 0.42, 1.3, 0], hd: [2.6, 0.45, 1], hr: [3.4, 0.5, 1.5, 0], hl: [3.4, 0.5, 1.5, 0] }, { h: MID + GD.neck[2] + 50, z: GD.neck[1] + 40, yaw: 78, up: 30, down: 40, f: 2.3, off: { slam: 0.6, parts: 0.35, puff: 0.7, enter: 0.4, roar: 0.4, brake: 0.3, die: 0 } }); }
  set(act) { const n = act ? act.n : ''; if (fresh(this, act)) { this.from = {}; for (const c of CH) this.from[c] = this.cur[c].slice(); this.mix = 0; this.n = n; this.back = 0; this.hkF = this.hkP ? this.hkP.clone() : null; this.gbF = this.gbP ? this.gbP.clone() : null; } this.t = act ? act.t : 0; if (act && act.r !== undefined) this.r = act.r; }
  base(c) { const S = REST[c].slice(), T = this.B.time || 0, br = Math.sin(T * 1.7); if (c === 'bd') { S[1] += br * 3; S[4] = Math.sin(T * 0.5) * 5; S[5] = Math.sin(T * 0.83) * 2.4; } else if (c === 'hd') { S[0] += -br * 2; S[1] = Math.sin(T * 0.5 + 0.7) * 6; } else if (c === 'hr') { S[1] += Math.sin(T * 1.7 + 0.6) * 5; S[2] += Math.sin(T * 0.9) * 8; } else if (c === 'hl') { S[1] += Math.sin(T * 1.7 + 1.5) * 5; S[2] += Math.sin(T * 0.9 + 2) * 8; } else if (c === 'jw') S[0] += Math.max(0, Math.sin(T * 0.7)) * 0.05; else if (c === 'gb') S[5] += Math.sin(T * 1.1) * 0.12; return S; }
  sample(c) { const K = A[this.n]; if (!K) return this.base(c); const at = (k) => k[1][c] || this.base(c), t = this.t; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice(); const u = EASE[q[2] || 's'](clamp((t - p[0]) / Math.max(0.001, q[0] - p[0]), 0, 1)), a = at(p), b = at(q); return a.map((v, j) => v + (b[j] - v) * u); }
  sure(k, v, w) { const K = this.K || (this.K = {}); return K[k] || (K[k] = new Sure(v, w)); }
  tick(dt) {
    this.dts = dt; this.back = Math.min(1, (this.back ?? 1) + dt / 0.42);   // (NOTES 558) for the limbs: limbs.js Sure
    const B = this.B; this.mix = Math.min(1, this.mix + dt / 0.18); const k = EASE.s(this.mix), C = this.cur; for (const c of CH) { const s = this.sample(c); if (this.from && k < 1) for (let j = 0; j < s.length; j++) s[j] = lerp(this.from[c][j], s[j], k); C[c] = s; } this.alive.springs(C, dt, this.n); const h = Math.max(0, B.hurtT || 0); C.bd[3] -= h * 4; C.hd[0] -= h * 7;
    // he hangs, and is late for everything the crane does
    const S = this.sw, f = B.feet; if (f) { const q = Math.min(dt, 0.033), kx = 1 / Math.max(dt, 1e-3); if (!S.on || Math.hypot(f.x - S.px, f.z - S.pz) > 900) { S.on = true; S.ux = S.uz = 0; } else { const vx = (f.x - S.px) * kx, vz = (f.z - S.pz) * kx, ax = clamp((vx - S.ux) * kx, -3600, 3600), az = clamp((vz - S.uz) * kx, -3600, 3600); S.ux += (vx - S.ux) * Math.min(1, dt * 12); S.uz += (vz - S.uz) * Math.min(1, dt * 12); S.vx += (-ax * 0.0042 - S.x * 15 - S.vx * 1.5) * q; S.vz += (-az * 0.0042 - S.z * 15 - S.vz * 1.5) * q; S.x = clamp(S.x + S.vx * q, -0.42, 0.42); S.z = clamp(S.z + S.vz * q, -0.42, 0.42); } S.px = f.x; S.pz = f.z; const y = B.yaw3 || 0, sx = S.x * Math.cos(y) - S.z * Math.sin(y), sz = S.x * Math.sin(y) + S.z * Math.cos(y); C.bd[3] += -sz * 50; C.bd[5] += sx * 50; this.sx = sx; this.sz = sz; } this.alive.look(this, dt, [[C.bd[3], C.bd[4], C.bd[5]]], C.hd); this.ready = false;
  }
  solve() {
    if (this.ready) return; this.ready = true; const C = this.cur, m = this.bm, b = C.bd, T = this.B.time || 0, gy = this.gy, sx = this.sx || 0, sz = this.sz || 0;
    turn(m[0], b[3], b[4], b[5]).setPosition(b[0], MID + b[1], b[2]); m[1].copy(m[0]).multiply(tr(0, GD.neck[2], GD.neck[1])).multiply(turn(_m, C.hd[0], C.hd[1], C.hd[2])); m[2].copy(m[1]).multiply(tr(0, 12, 0)).multiply(turn(_m, 24 * C.jw[0], 0, 0));
    // the arms: the wrists are said square with the world, whatever the trunk is doing
    const hands = [C.hr, C.hl], yw = turn(M4(), 0, b[4] * 0.6, 0); for (const [i, e] of [[0, 1], [1, -1]]) { const s = V3(e * GD.sh[0], GD.sh[2], GD.sh[1]).applyMatrix4(m[0]), h = V3(...hands[i]).applyMatrix4(yw).add(V3(b[0], MID + b[1], b[2])), [k, t, n] = ik(s, h, GD.up, GD.fore, V3(e * 0.8, -0.7, -0.6), this.sure('a' + i), m[0], this.dts), o = 3 + i * 3; pair(m[o], m[o + 1], s, k, t, n); m[o + 2].copy(m[o + 1]).setPosition(t); this.wr[i].copy(t); }
    // the hook: hanging from his wrist, or on its way along the floor
    const hang = (w, len, o) => o.set(w.x - sx * len * 0.9, w.y - len, w.z - sz * len * 0.9), H = hang(this.wr[0], C.hk[0], V3()); if (this.n === 'hook') { const u = (this.t - STRIKE[0]) / (STRIKE[1] - STRIKE[0]), k = u < -0.3 ? 0 : u < 0 ? EASE.s((u + 0.3) / 0.3) : u < 1 ? 1 : EASE.s(clamp(1 - (u - 1) / 0.9, 0, 1)); if (k > 0) H.lerp(hookAt(clamp(u, 0, 1), gy, _p), k); this.sweep = u > 0 && u < 1; } else this.sweep = false; if (this.hkF && this.back < 1) H.lerpVectors(this.hkF, H, EASE.s(this.back)); (this.hkP || (this.hkP = V3())).copy(H); /* (NOTES 558) from wherever it was when the last blow was done: thrown a second time it was back in his hand at once, from fifteen metres off */ this.hung(m[9], H, this.wr[0], T * 0.4);
    // the grab, or the ladle: hanging; or out over a place on the floor (r ahead)
    const G = hang(this.wr[1], C.gb[0], V3()), r = this.r / S3; if (this.n === 'grab') { const t = this.t, up = 330, y = t < 0.95 ? up : t < 1.08 ? lerp(up, 112, EASE.q((t - 0.95) / 0.13)) : t < 1.35 ? 112 : lerp(112, 420, EASE.s((t - 1.35) / 0.5)), k = EASE.s(clamp((t - 0.28) / 0.3, 0, 1)) * (t > 1.6 ? 1 - EASE.s(clamp((t - 1.6) / 0.4, 0, 1)) : 1); G.lerp(_p.set(0, gy + y, r), k); } if (this.n === 'pour') { const t = this.t, k = EASE.s(clamp((t - 0.2) / 0.5, 0, 1)) * (t > 4.5 ? 1 - EASE.s(clamp((t - 4.5) / 0.4, 0, 1)) : 1); G.lerp(_p.set(0, gy + 250, r - 26), k); } if (this.gbF && this.back < 1) G.lerpVectors(this.gbF, G, EASE.s(this.back)); (this.gbP || (this.gbP = V3())).copy(G); this.hung(m[10], G, this.wr[1], 0);
    for (let i = 0; i < 3; i++) m[11 + i].copy(m[10]).multiply(turn(_m, 0, i * 120, 0)).multiply(tr(26, -44, 0)).multiply(turn(_m, 0, 0, 46 * C.gb[5] - 6)); m[14].copy(m[10]).multiply(tr(0, -20, 0)).multiply(turn(_m, 74 * C.sp[1], 0, 0));
    // the apron, the watch, the weight under him
    m[15].copy(m[0]).multiply(tr(0, -118, 98)).multiply(turn(_m, -b[3] * 0.8 - 6 + 5 * Math.sin(T * 1.9), 0, 0)); m[16].makeTranslation(m[0].elements[12] - sx * 150, m[0].elements[13] - 150, m[0].elements[14] - sz * 150); m[17].copy(m[0]).multiply(tr(-54, -56, 118)).multiply(turn(_m, 96 - b[3] + 8 * Math.sin(T * 2.3), 0, 10 * Math.sin(T * 1.7)));
  }
  hung(o, at, from, yaw) { const d = _p.copy(from).sub(at); const l = d.length() || 1; _q.setFromUnitVectors(UP, d.divideScalar(l)); o.makeRotationFromQuaternion(_q).multiply(turn(_m, 0, yaw * 57, 0)).setPosition(at); }
  matrix(P, out) { const b = ROLE[P.role]; if (b === undefined) return false; this.solve(); out.copy(this.bm[BI[b]]); return true; }
  flex() { return 0; }
  at(b, x, y, z, root, out = V3()) { this.solve(); return out.set(x, y, z).applyMatrix4(this.bm[BI[b]]).applyMatrix4(root); }
  mouth(root, out) { return this.at('jaw', P2.EMBER[0], P2.EMBER[2], P2.EMBER[1], root, out); }
  // where his chains are fast to him; and the runs of chain he has out himself (the crane draws them all: crane.js)
  rig(root) { this.solve(); GD.lugs.forEach((q, i) => this.at('bod', q[0], q[2] + 12, q[1], root, this.lugs[i])); const L = this.lines; L.length = 0; for (const [i, b] of [[0, 'hok'], [1, 'grb']]) { L.push([this.at(b, 0, 6, 0, root), this.wr[i].clone().applyMatrix4(root), 0.42]); } L.push([this.at('bal', 0, 6, 0, root), this.at('bod', 0, -132, 0, root), 0.36]); return this; }

  // ---- what is drawn
  dress(scene) {
    const D = (this.d = { scene, G: new THREE.Group(), b: [] }), G = D.G; G.matrixAutoUpdate = false; scene.add(G); D.m0 = toonMaterial({ vcol: true, double: true }); D.m1 = toonMaterial({ vcol: true, double: true, glow: 1.2 }); D.m2 = toonMaterial({ vcol: true, double: true, glow: 1.4 }); D.m3 = toonMaterial({ vcol: true, double: true, glow: 1.2 });
    for (let i = 0; i < BONES.length; i++) { const g = new THREE.Group(); g.matrixAutoUpdate = false; G.add(g); D.b.push(g); } const put = (pair, b, m = D.m0) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const q = new THREE.Mesh(g, m); q.frustumCulled = false; D.b[BI[b]].add(q); return q; };
    put(P2.chest(), 'bod'); D.core = put(P2.core(), 'bod', D.m1); put(P2.head(), 'hed'); D.eye = put(P2.eyes(), 'hed', D.m2); put(P2.jaw(), 'jaw'); for (const s of ['R', 'L']) { put(P2.upArm(), 'up' + s); put(P2.foreArm(), 'fo' + s); } put(P2.hook(), 'hok'); D.gh = put(P2.grabHead(), 'grb'); D.cl = [0, 1, 2].map((i) => put(P2.claw(), 'c' + i)); { const Q = P2.spoon(); D.sp = [put(Q[0], 'spn'), put(Q[1], 'spn', D.m3)]; } put(P2.apron(), 'apr'); put(P2.ballast(), 'bal'); put(P2.watch(), 'wat'); D.rod = rod(); scene.add(D.rod); G.visible = false; return D;
  }
  get dressed() { return !!this.d; }
  show(on) { const D = this.d; if (D) { D.G.visible = D.on = on; if (!on) D.rod.visible = false; } }
  wear(scene, root, o = {}) {
    const D = this.d || this.dress(scene), C = this.cur, T = this.B.time || 0; this.solve(); D.G.matrix.copy(root); D.G.matrixWorldNeedsUpdate = true; for (let i = 0; i < BONES.length; i++) { D.b[i].matrix.copy(this.bm[i]); D.b[i].matrixWorldNeedsUpdate = true; }
    if (o.tint) D.m0.uniforms.uColor.value.setRGB(o.tint[0], o.tint[1], o.tint[2]); const h = D.m0.uniforms.uHurt; if (h) { const g = o.glow; if (o.flash) h.value.set(1, 0.96, 0.86, 0.72); else if (g) h.value.set(g[0], g[1], g[2], -g[3]); else h.value.set(0, 0, 0, 0); }
    const fk = 0.9 + 0.1 * Math.sin(T * 5) + 0.05 * Math.sin(T * 17), li = this.core; D.core.visible = li > 0; D.m1.uniforms.uGlow.value = 0.62 * fk * Math.max(0.3, C.fx[1]) * li; D.m1.uniforms.uColor.value.setScalar(0.5 + 0.5 * li); const lt = this.out ? Math.max(0, 1 - this.out) : 1; D.m2.uniforms.uGlow.value = 1.1 * lt * (0.9 + 0.1 * Math.sin(T * 23)); D.m2.uniforms.uColor.value.setScalar(0.15 + 0.85 * lt); const nr = 1 - 0.86 * C.jw[1]; D.eye.scale.set(1, nr, 1); D.eye.position.y = 62 * (1 - nr);
    const L = C.sp[0] > 0.5; D.gh.visible = !L; for (const q of D.cl) q.visible = !L; for (const q of D.sp) q.visible = L; const po = L && C.sp[1] > 0.75 && this.n === 'pour'; D.rod.visible = po && D.on !== false; if (po) { const a = this.at('spn', 0, -26, 50, root, _p), y = root.elements[13] + this.gy * S3 * (root.elements[5] / S3 || 1); D.rod.position.set(a.x, y, a.z); const l = Math.max(10, a.y - y); D.rod.scale.set(74, l, 74); D.rod.material.uniforms.uL.value = l; } return true;
  }
  undress() { const D = this.d; if (!D) return; this.d = null; D.G.removeFromParent(); D.rod.removeFromParent(); D.rod.material.dispose(); D.rod.geometry.dispose(); for (const m of [D.m0, D.m1, D.m2, D.m3]) m.dispose(); }
}

// ================================================================== the fight
const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isGaffer ? E.puppet.actor : null), aim = (E, d, r = 3000) => { E.aimAt = E.pos.clone().addScaledVector(d, r); }, pose = (n, t, r) => (r === undefined ? { n, t } : { n, t, r }), who = (E, S) => { const L = near(E); return L[(S.n || 0) % Math.max(1, L.length)] || E.game.player; };
const to = (E, P, k = 0) => { const v = P.vel || V3(); return V3(P.pos.x + v.x * k - E.pos.x, 0, P.pos.z + v.z * k - E.pos.z); };
export const GAF_MOVES = {
  // the hook, along the floor through where you are; later on, again and again
  GafHook(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.stop(); E.act = pose('hook', t); if (t < 0.42) { const P = who(E, S), q = to(E, P, 0.42); S.d = flat(q); aim(E, S.d); const l = Math.hypot(q.x, q.z); E.hgo = l > 1700 ? { x: P.pos.x - S.d.x * 1300, z: P.pos.z - S.d.z * 1300, sp: 1.5 } : { x: E.pos.x, z: E.pos.z }; }
    else if (!S.mk) { S.mk = true; E.hgo = { x: E.pos.x, z: E.pos.z }; const g = nextGid(), n = 8; for (let i = 0; i < n; i++) { const r = 330 + i * 295; blow(E, E.pos.clone().addScaledVector(S.d, r), 175, STRIKE[0] + (STRIKE[1] - STRIKE[0]) * hookU(r) - t, 1.05, AMBER, g); } G.audio.playAt('S_ChainUp', E.pos, 1, 0.8); }
    if (!S.go && t > STRIKE[0]) { S.go = true; G.audio.playAt('S_SwingBig', E.pos, 1.4, 0.6); G.audio.playAt('S_HookGo', E.pos, 1.2, 0.96 + 0.08 * Math.random()); const R = rule(E); if (R && R.bowl) R.bowl(E.pos, S.d, 2500, 190); }
    if (S.n < ph && t > 1.42) { S.n++; S.st = T; S.mk = S.go = false; return; } if (t > 1.75) { E.hgo = null; C.done(); }
  },
  // the grab: out over you, and with you while you run; and down
  GafGrab(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E); if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.stop(); const P = who(E, S);
    if (!S.lock) { const q = to(E, P, 0.3), l = clamp(Math.hypot(q.x, q.z), 420, 2600), d = flat(q); S.r = S.r === undefined ? l : S.r + clamp(l - S.r, -1500 * dt, 1500 * dt); aim(E, d); E.hgo = l > 1900 ? { x: P.pos.x - d.x * 1300, z: P.pos.z - d.z * 1300, sp: 1.4 } : { x: E.pos.x, z: E.pos.z }; if (t > 0.52) { S.lock = true; E.hgo = { x: E.pos.x, z: E.pos.z }; const f = facing(E); S.at = E.pos.clone().addScaledVector(f, S.r); aim(E, f); blow(E, S.at, 300, 1.08 - t, 1.25, AMBER); G.audio.playAt('S_ChainUp', S.at, 1, 1.2); } } E.act = pose('grab', t, S.r);
    if (!S.hit && t > 1.08 && S.at) { S.hit = true; G.audio.playAt('S_GrabHit', S.at, 1.3, 0.94 + 0.1 * Math.random()); G.shakeAt(S.at, 800); if (R && R.squash) R.squash(S.at, 280); } if (S.n < ph && t > 1.55) { S.n++; S.st = T; S.lock = S.hit = false; S.at = null; return; } if (t > 1.95) { E.hgo = null; C.done(); }
  },
  // the ladle: a rod of iron that comes along the floor after you, slower than you run. What it leaves behind burns
  GafPour(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); const P = who(E, S); if (!S.p) { const q = to(E, P), l = Math.hypot(q.x, q.z), d = flat(q); S.p = E.pos.clone().addScaledVector(d, clamp(l - 700, 420, 1500)); S.l = 0; E.pourAt = G.time; }
    const g = V3(P.pos.x - S.p.x, 0, P.pos.z - S.p.z), l = Math.hypot(g.x, g.z); if (T > 0.75 && T < 4.3 && l > 20) S.p.addScaledVector(g, Math.min(1, (430 + 60 * ph) * dt / l)); const q = V3(S.p.x - E.pos.x, 0, S.p.z - E.pos.z), r = Math.hypot(q.x, q.z), d = flat(q); aim(E, d); E.hgo = { x: S.p.x - d.x * 760, z: S.p.z - d.z * 760, sp: 1 }; E.act = pose('pour', T, clamp(r, 200, 2400));
    if (T > 0.72 && T < 4.3) { if ((S.l -= dt) <= 0) { S.l = 0.17; const at = ground(E, S.p), H = G.hazards.fire(at, E.attackDamage * 0.5, 130, 3.6 + ph * 0.6, [1, 0.42, 0.08]); if (H) H.label = E.boss.name; } if ((S.s = (S.s || 0) - dt) <= 0) { S.s = 0.7; G.audio.playAt('S_IronPour', S.p, 1, 1.1); } } if (T > 4.9) { E.hgo = null; C.done(); }
  },
  // rivets, red hot, out of his pipe: a fan of them, and another between
  GafPuff(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, Q = actor(E); if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.stop(); E.act = pose('puff', t); if (t < 0.4) aim(E, flat(to(E, who(E, S), 0.25)));
    if (!S.go && t > 0.44) { S.go = true; const P = who(E, S), from = Q ? Q.mouth(E.puppet.rootMatrix(), V3()).clone() : E.pos.clone(), n = 5 + 2 * ph, v0 = P.vel || V3(), w0 = (S.n % 2 ? 0.8 : 0.35) * Math.min(1, P.pos.distanceTo(from) / 1250), d0 = P.pos.clone().add(V3(v0.x * w0, -30, v0.z * w0)).sub(from), l = d0.length(), off = S.n % 2 ? 0.5 : 0; G.audio.playAt('S_RivetPuff', from, 1.3, 0.95 + 0.1 * Math.random()); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2 + off) * (11 - ph) * D2R, v = d0.clone().divideScalar(l), c = Math.cos(a), s = Math.sin(a); v.set(v.x * c + v.z * s, v.y, v.z * c - v.x * s).multiplyScalar(1180 + 70 * ph); G.projectiles.spawn({ hostile: true, pos: from.clone(), vel: v, gravity: 0, damage: E.attackDamage * 0.42, splash: 0, life: 4, kind: 'Rivet', color: [1, 0.5, 0.14], radius: 26 }); } }
    if (S.n < ph && t > 0.74) { S.n++; S.st = T; S.go = false; return; } if (t > 1) C.done();
  },
  // he shakes the roof, and what is stowed up there comes down (the rule says what, and has it stand there)
  GafParts(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E); E.stop(); E.act = pose('parts', T); if (R && R.drop && T > 0.5) { S.i = S.i || 0; while (S.i < 5 + 2 * ph && T > 0.5 + S.i * 0.12) { const L = near(E), i = S.i++, P = L[(i >> 1) % Math.max(1, L.length)] || G.player, v = P.vel || V3(), k = i % 4 === 2 ? 0.35 : 0.8; R.drop(E, 1, V3(P.pos.x + v.x * k, 0, P.pos.z + v.z * k), i % 2 ? 380 : 0, i % 2 ? 1050 : 40); } } if (!S.go && T > 0.5) { S.go = true; G.audio.playAt('S_ChainUp', E.pos, 1.3, 0.6); G.shakeAt(E.pos, 500); if (R && R.drop) void 0; else for (const P of near(E)) for (let i = 0; i < 4 + ph; i++) { const a = Math.random() * TAU, l = i ? frandRange(260, 1100) : 0; blow(E, P.pos.clone().add(V3(Math.cos(a) * l, 0, Math.sin(a) * l)), 210, 1.1 + i * 0.13, 0.9, AMBER); } } if (T > Math.max(1.6, 0.62 + (5 + 2 * ph) * 0.12)) C.done();
  },
  // his whistle, and the next shift down the chains
  GafCall(E, dt, C, S) {
    const T = E.bossT, G = E.game, R = rule(E), ph = E.phase || 1; E.stop(); E.act = pose('call', T); const k = T > 1.1 ? 3 : T > 0.8 ? 2 : T > 0.5 ? 1 : 0; if (k && S.k !== k) { S.k = k; G.audio.playAt('S_Hooter', E.pos, 1.2, k === 3 ? 0.9 : 1.02); } if (!S.go && T > 1.1) { S.go = true; if (R && R.shift) R.shift(5 + 3 * ph); else for (let i = 0; i < 4 + 2 * ph; i++) { const at = G.findFreeLocationNear(E.pos, 500, 1300); if (at) G.spawnEnemy(E.boss.minion, at.add(V3(0, 90, 0)), false, -1, 1, 0.7, 0, false); } } if (T > 1.7) C.done();
  },
  // off with the brake. Up, over you, and down with the whole of him; and up again at once
  GafSlam(E, dt, C, S) {
    const T = E.bossT, G = E.game, P = who(E, S), R = rule(E); E.stop(); E.act = pose('slam', T); if (T < 0.52) { const v = P.vel || V3(); E.hgo = { x: P.pos.x + v.x * 0.45, z: P.pos.z + v.z * 0.45, y: 1750, sp: 2.4, snap: true }; if (!S.a) { S.a = true; G.audio.playAt('S_ChainUp', E.pos, 1.2, 0.9); } } else if (!S.at) { S.at = V3(E.pos.x, 0, E.pos.z); E.hgo = { x: S.at.x, z: S.at.z, y: 1800 }; blow(E, S.at, 440, 1.02 - T, 1.35, AMBER); }
    else if (T < 1.02) E.hgo = { x: S.at.x, z: S.at.z, y: T < 0.84 ? 1850 : lerp(1850, 560, EASE.q((T - 0.84) / 0.18)), hard: T > 0.84 }; else if (T < 1.4) { E.hgo = { x: S.at.x, z: S.at.z, y: 560, hard: true }; if (!S.hit) { S.hit = true; const p = ground(E, S.at); G.audio.playAt('S_GafferDown', p, 1.5, 1); G.shakeAt(p, 1300); G.fx.dust(p, [0.5, 0.44, 0.4], 520); if (R && R.squash) R.squash(p, 460); } } else E.hgo = null; if (T > 2.1) { E.hgo = null; C.done(); }
  },
};
export function gafferPick(E, dist, ph, kids, add) {
  const T = E.game.time, d = Math.hypot(E.game.player.pos.x - E.pos.x, E.game.player.pos.z - E.pos.z), close = d < 700, far = d > 2000; void dist; add('GafHook', far ? 1.4 : 3); add('GafGrab', 2.4); add('GafPuff', far ? 3 : close ? 1 : 2); add('GafSlam', close ? 3 : 1.3); if (!(E.pourAt > T - 13)) add('GafPour', 2 + 0.4 * ph); if (!(E.partsAt > T)) add('GafParts', ph > 1 ? 2.6 : 1.4); if (kids < 8 && !(E.knockAt > T)) add('GafCall', 1.8);
}
// what of a hit he feels: his hat is cast iron, and the window is glass
export function gafferHit(E, dmg, dir, role) { if (role === 'Head') { E.hitMark = 'crit'; return dmg * 1.45; } if (role === 'Hat') { E.hitMark = 'shield'; return dmg * 0.4; } return dmg * 0.95; }
// ---- where he hangs (the host). Everything he does is said as a place to be over (E.hgo) and how high; and this gets him there, the way a crane goes
function hoist(E, dt) {
  const G = E.game, R = rule(E), H = E.hg || (E.hg = { x: E.pos.x, z: E.pos.z, y: E.pos.y, vx: 0, vz: 0, vy: 0 }), ph = E.phase || 1, g0 = E.hgo; let gx, gz, y = null, sp = 1; const O = R && R.A && R.A.c ? R.A.c : [H.x, H.z];
  if (g0) { gx = g0.x; gz = g0.z; sp = g0.sp || 1; if (g0.y !== undefined) y = g0.y; } else { const P = G.net.targetOf(E) || G.player, dx = H.x - P.pos.x, dz = H.z - P.pos.z, l = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz) + 0.32 * Math.sin(G.time * 0.37), r = clamp(l, 1000, 1350); gx = P.pos.x + Math.sin(a) * r; gz = P.pos.z + Math.cos(a) * r; }
  if (R && R.hang) { const q = R.hang(H, gx, gz); gx = q[0]; gz = q[1]; y = y === null ? q[2] : Math.max(y, g0 && g0.hard ? y : q[2] > 1500 ? q[2] : y); } if (y === null) y = LOW;
  if (g0 && g0.snap) { const k = Math.min(1, dt * 7); H.x += (gx - H.x) * k; H.z += (gz - H.z) * k; H.vx = H.vz = 0; } else { const V = (720 + 90 * ph) * sp, dx = gx - H.x, dz = gz - H.z, l = Math.hypot(dx, dz), v = Math.min(V, l * 2.2), wx = l > 1 ? dx / l * v : 0, wz = l > 1 ? dz / l * v : 0, a = 2300 * sp * dt, ex = wx - H.vx, ez = wz - H.vz, e = Math.hypot(ex, ez), k = e > a ? a / e : 1; H.vx += ex * k; H.vz += ez * k; H.x += H.vx * dt; H.z += H.vz * dt; }
  if (g0 && g0.hard) { H.y = y; H.vy = 0; } else { const v = clamp((y - H.y) * 3.4, E.enterT > 0 ? -3200 : -1700, 2300); H.vy += clamp(v - H.vy, -7000 * dt, 6000 * dt); H.y += H.vy * dt; } const fl = G.zoneZ(H.x, H.z); E.pos.set(H.x, fl + H.y, H.z); E.vel.set(0, 0, 0); E.collides = false; E.airUp = true; E.grounded = false; void O;
}
// every machine, every frame
export function gafferTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (E.dead) return; const G = E.game, P = G.player, R = rule(E), a = E.act, T = G.time; E.airUp = true; E.collides = false; if (!E.remote) { if (E.enterT > 0 && R && R.lead) E.hgo = R.lead(E, 3.5 - E.enterT); else if (E.enterT > 0) E.hgo = { x: E.pos.x, z: E.pos.z }; else if (E.phaseT > 0) E.hgo = { x: E.hg ? E.hg.x : E.pos.x, z: E.hg ? E.hg.z : E.pos.z, y: 1250 }; else if (E.bossAttack < 0) E.hgo = null; hoist(E, dt); if (E.bossAttack >= 0 && a && a.n === 'parts') E.partsAt = T + 12; }
  if (!Q || !B.feet) return; Q.gy = (G.zoneZ(B.feet.x, B.feet.z) - B.feet.y) / S3; const root = B.rootMatrix();
  // smoke from the pipe, steam from the pipes up his back when he is loud, the ladle's light, sparks off the hook where it goes along the floor
  if ((E.smT = (E.smT || 0) - dt) <= 0) { E.smT = 0.14; const m = Q.mouth(root, _p); G.fx.add({ pos: m.clone(), vel: V3(frandRange(-20, 20), frandRange(60, 110), frandRange(-20, 20)), drag: 0.4, life: 1.3, size0: 22, size1: 80, c0: [0.5, 0.47, 0.46, 0.4], c1: [0.55, 0.52, 0.52, 0], tex: 'FX_Smoke' }); }
  if (Q.cur.fx[0] > 0.3 && Math.random() < dt * 60 * Q.cur.fx[0]) for (const e of [-1, 1]) G.fx.add({ pos: Q.at('bod', e * 36, 160, -146, root), vel: V3(frandRange(-90, 90), frandRange(620, 980), frandRange(-90, 90)), drag: 1.2, life: 0.8, size0: 60, size1: 260, c0: [0.92, 0.92, 0.94, 0.6], c1: [0.95, 0.95, 0.96, 0], tex: 'FX_Smoke' });
  if (Q.sweep) { const h = Q.at('hok', 0, -120, 0, root); if (h.y < G.zoneZ(h.x, h.z) + 160) { G.fx.sparks(h, V3(0, 1, 0), [1, 0.7, 0.3], 5); G.fx.dust(h.setY(G.zoneZ(h.x, h.z) + 10), [0.5, 0.44, 0.4], 120); } }
  if (a && a.n === 'pour' && a.t > 0.72 && a.t < 4.3) { const s = Q.at('spn', 0, -26, 50, root), y = G.zoneZ(s.x, s.z); G.fx.halo(V3(s.x, y + 60, s.z), [1, 0.6, 0.2], 700); if ((E.poT = (E.poT || 0) - dt) <= 0) { E.poT = 0.07; G.fx.sparks(V3(s.x, y + 20, s.z), V3(0, 1, 0), [1, 0.6, 0.2], 3); } if (!P.dead && Math.hypot(P.pos.x - s.x, P.pos.z - s.z) < 86 && (E.poH || 0) < T) { E.poH = T + 0.4; P.receiveDamage(E.attackDamage * 0.55, E, true); } }
  // he is as broad as a cart, and when he is down there is no walking into him
  if (!P.dead && B.feet.y < G.zoneZ(B.feet.x, B.feet.z) + 420) { const dx = P.pos.x - B.feet.x, dz = P.pos.z - B.feet.z, d = Math.hypot(dx, dz), r = 450; if (d < r && P.pos.y < E.pos.y + 700) { const k = d > 1 ? r / d : 1; P.pos.x = B.feet.x + (d > 1 ? dx : r) * k; P.pos.z = B.feet.z + dz * k; } }
}
