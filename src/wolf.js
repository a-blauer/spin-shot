// (NOTES 577) Grimtooth, the giant wolf: how he moves. His body is carved in tools/blender/gob_wolf.py, one whole shape on 23 bones (folk.js draws it); here is what puts the bones in their places.
//
// His feet are in the world, not in him: a foot that stands stays exactly where it stands while the rest of him goes over it, and is taken up when its turn in the stride comes, to be put down where he
// will be by then. Walk, trot and gallop are three orders of doing that. Hips and chest bend against each other at the waist: in a gallop he gathers himself up and throws himself out long again.
// Everything else (how high he carries himself, neck, head, jaw, ears, tail) is a number that has a weight of its own: a move only says where it should be (MOVES), and it gets there like something heavy does.
//   B      the body it belongs to: feet (where he stands), yaw3 (which way), baseScale
//   tick(dt, { vel, stance: { n, t }, grounded, look })    stance: what he is doing; look: a place in the world that he looks at
//   floor  (x, z) => how high the ground is there
// Degrees. Pitch: his front end goes down. Units: the model's own (150 to the top of his back); +x is his left, +z ahead.
import * as THREE from 'three';
import { FOLK, NB } from './folk.js';
const D2R = Math.PI / 180, R2D = 180 / Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, eout = (t) => { t = 1 - clamp(t, 0, 1); return 1 - t * t * t; }, ein = (t) => { t = clamp(t, 0, 1); return t * t * t; }, sst = (a, b, x) => ease((x - a) / (b - a)), wrap = (a) => Math.atan2(sin(a), cos(a)), frac = (x) => x - Math.floor(x);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// the joints as they were carved
const WAIST = V3(0, 104, -12), MID = V3(0, 104, -8), NECK = V3(0, 112, 48), HEAD = V3(0, 140, 86), JAW = V3(0, 127, 98), EAR = [V3(12.5, 158, 90), V3(-12.5, 158, 90)], TAIL = [V3(0, 107, -74), V3(0, 99, -102), V3(0, 86, -130)];
export const SEAT = V3(0, 137, -9), MOUTH = V3(0, 121, 146), LONG = 150;
// a leg: the bone it begins with, what it hangs on, its four joints (hip, knee, hock, tip of the paw), which way its middle joint bends
const leg = (b, on, s, J, pole) => { const r = J.map(([x, y, z]) => V3(x * s, y, z)), d = r[2].clone().sub(r[0]).normalize(), n = r[1].clone().sub(r[0]); n.addScaledVector(d, -n.dot(d)).normalize(); return { b, on, r, l1: r[0].distanceTo(r[1]), l2: r[1].distanceTo(r[2]), e: r[3].clone().sub(r[2]), n, pole, s }; };
const FORE = [[20, 100, 36], [22, 66, 26], [22, 28, 36], [22, 0, 46]], HIND = [[16, 104, -50], [21, 67, -30], [21, 35, -65], [21, 0, -52]];
export const LEGS = [leg(7, 2, 1, FORE, -1), leg(10, 2, -1, FORE, -1), leg(13, 1, 1, HIND, 1), leg(16, 1, -1, HIND, 1)];
// when in the stride each foot comes down: walking, at a trot, at a gallop
const ORDER = [[0.25, 0.75, 0, 0.5], [0.5, 1.0, 0, 0.5], [0.48, 0.60, 0, 0.10]];
// what can be told, and how quickly each goes where it is told: times a second it could swing, and how much of the swing is swallowed (1: none is left)
const CH = { h: [3.6, 0.72], z: [4.2, 0.85], bp: [3.8, 0.7], br: [3.2, 0.72], by: [3.4, 0.8], hp: [3.6, 0.7], hy: [2.6, 0.75], hr: [3.4, 0.7], cp: [3.8, 0.72], cy: [3.0, 0.78], cr: [3.8, 0.7], np: [3.4, 0.62], ny: [3.0, 0.75], dp: [4.4, 0.62], dy: [4.0, 0.7], dr: [4.0, 0.6], jaw: [7, 0.75], ear: [5, 0.42], eo: [5, 0.5], tp: [2.4, 0.5], ty: [2.2, 0.42] };
const KEYS = Object.keys(CH);
// ---------------------------------------------------------------- what he does. Each says, for its time t, where his numbers should be (o), and who carries him (G.air: his feet are his own; G.up: the fore feet)
const paws = (G, i, x, y, z, a = 0) => { const q = G.own[i]; q[0] = x; q[1] = y; q[2] = z; q[3] = a; };      // a foot that is not on the ground: where its tip is, in his own frame, and how the paw hangs
const flyPose = (G, k, u) => {      // off the ground: k 0 stretched out long, 1 everything under him
  const f = mix(96, 52, k), b = mix(-128, -44, k), w = sin(G.t * 9) * 3; paws(G, 0, 22, mix(56, 34, k) + w, f, mix(-46, 20, k)); paws(G, 1, -22, mix(48, 28, k) - w, f - 10, mix(-40, 26, k)); paws(G, 2, 20, mix(58, 30, k) - w, b, mix(76, 10, k)); paws(G, 3, -20, mix(64, 34, k) + w, b + 8, mix(82, 16, k)); void u;
};
export const MOVES = {
  // down in front, his hindquarters up and moving from side to side: he is about to jump
  crouch(o, G, t) { const k = ease(t / 0.28), w = sin(t * 21) * ease((t - 0.25) / 0.15); o.h = -34 * k; o.z = -14 * k; o.bp = 9 * k; o.hp = 9 * k; o.cp = 5 * k; o.hy = 7 * w; o.np = 34 * k; o.dp = -46 * k; o.jaw = 6 + 5 * sin(t * 30) * k; o.ear = -36 * k; o.tp = 26 * k; o.ty = 24 * w; G.hold = 1; },
  // in the air: u goes from 0 to 1
  leap(o, G, t, u) { const a = ease(u / 0.4), b = ease((u - 0.55) / 0.4); G.air = 1; flyPose(G, mix(mix(0.55, 0, a), 0.72, b), u); if (b > 0) { paws(G, 0, 22, mix(G.own[0][1], 14, b), mix(G.own[0][2], 84, b), mix(G.own[0][3], -30, b)); paws(G, 1, -22, mix(G.own[1][1], 8, b), mix(G.own[1][2], 76, b), mix(G.own[1][3], -24, b)); } o.h = 0; o.bp = mix(-24, 22, ease((u - 0.1) / 0.8)); o.hp = 10 * a - 22 * b; o.cp = -8 * a + 12 * b; o.np = mix(4, 14, b); o.dp = -o.bp * 0.7; o.jaw = 12 + 34 * b; o.ear = -40; o.tp = mix(-10, 34, u); },
  // he comes down: his fore legs take it, his hind legs come in after
  land(o, G, t) { const k = 1 - ease((t - 0.06) / 0.34), s = 1 - ease(t / 0.12); o.h = -40 * k; o.bp = 16 * k; o.hp = -12 * k; o.cp = 6 * k; o.np = 30 * k; o.dp = -18 * k; o.jaw = 40 * s; o.ear = -30; o.tp = 30 * k; G.snap = 3; },
  // neck and shoulders drawn back, and then all of it goes forward with the jaws open, and they shut
  bite(o, G, t) { const a = ease(t / 0.24), b = eout((t - 0.24) / 0.10), c = ease((t - 0.52) / 0.3); o.z = mix(-22 * a, 44, b) * (1 - c); o.h = mix(-14 * a, -20, b) * (1 - c); o.bp = mix(-6 * a, 10, b) * (1 - c); o.cp = mix(-8 * a, 10, b) * (1 - c); o.np = mix(-26 * a, 42, b) * (1 - c); o.dp = mix(12 * a, -34, b) * (1 - c); o.dr = mix(16 * a, -14, b) * (1 - c) * G.sd; o.jaw = t < 0.35 ? 52 * a : 52 * (1 - eout((t - 0.35) / 0.06)); o.ear = -42 * (1 - c); o.tp = 18; G.snap = b > 0 && c <= 0 ? 4 : 1; },
  // jaws low and to one side, across in front of him, to the other: what he runs through goes flying
  gore(o, G, t) { const a = ease(t / 0.2), b = eout((t - 0.2) / 0.14), c = ease((t - 0.5) / 0.25); o.h = -10 * a * (1 - c); o.np = 34 * a * (1 - c); o.cy = mix(-16 * a, 18, b) * (1 - c) * G.sd; o.ny = mix(-34 * a, 40, b) * (1 - c) * G.sd; o.dr = mix(-24 * a, 26, b) * (1 - c) * G.sd; o.dp = -30 * a * (1 - c); o.jaw = 30 * a * (1 - c); o.ear = -38; G.snap = b > 0 ? 3 : 1; },
  // his chest fills, his head goes up and back, and out it comes
  howl(o, G, t) { const a = ease(t / 0.4), b = ease((t - 0.4) / 0.3), c = ease((t - 2.1) / 0.35), w = sin(t * 13) * b * (1 - c); o.h = (-16 * a + 8 * b) * (1 - c); o.bp = -9 * b * (1 - c); o.cp = -7 * b * (1 - c); o.np = mix(26 * a, -44, b) * (1 - c); o.dp = mix(10 * a, -38, b) * (1 - c) + w; o.jaw = (24 * b + 2 * w) * (1 - c); o.ear = -46 * a * (1 - c); o.tp = mix(-14, 12, b); },
  // a wet dog: it begins at his nose and goes through him to the tip of his tail
  shake(o, G, t) { const k = ease(t / 0.12) * (1 - ease((t - 0.85) / 0.25)), f = t * 40; o.h = -8 * k; o.np = 12 * k; o.jaw = 4 * k; const a = G.add; a.dr = 36 * k * sin(f); a.ny = 13 * k * sin(f - 0.5); a.cr = 17 * k * sin(f - 1.0); a.hr = 18 * k * sin(f - 2.0); a.eo = 40 * k * sin(f + 1); o.ty = 46 * k * sin(t * 24 - 3.0); },      // (too quick for his springs: it is laid on after them)
  // all four feet against it
  skid(o, G, t) { const k = 1 - ease((t - 0.3) / 0.3); o.h = -28 * k; o.z = -20 * k; o.bp = -11 * k; o.hp = -14 * k; o.np = -6 * k; o.dp = 16 * k; o.jaw = 12; o.ear = 24 * k; o.tp = 34 * k; G.hold = t < 0.36 ? 1 : 0; G.brace = k; },
  // up on his hind legs, treading the air
  rear(o, G, t, u, T = 1.5) { const k = ease(t / 0.34) * (1 - ease((t - T + 0.3) / 0.3)), w = t * 10; G.up = k; o.bp = -46 * k; o.h = 16 * k; o.z = -30 * k; o.hp = 10 * k; o.cp = -6 * k; o.np = -4 * k; o.dp = 40 * k; o.jaw = (30 + 8 * sin(t * 24)) * k; o.ear = -40 * k; o.tp = -20 * k; o.dr = 8 * sin(t * 7) * k; paws(G, 0, 20, 118 + 16 * sin(w), 72 + 12 * cos(w), 40 + 24 * sin(w)); paws(G, 1, -20, 118 - 16 * sin(w), 72 - 12 * cos(w), 40 - 24 * sin(w)); },
  // something in his jaws that he will not give back: thrown from side to side
  worry(o, G, t) { const f = t * 15, k = ease(t / 0.15); o.h = -14 * k; o.np = 16 * k; o.ny = 38 * k * sin(f); o.dr = 28 * k * sin(f + 0.7); o.cy = 10 * k * sin(f - 0.5); o.hy = -9 * k * sin(f - 0.9); o.jaw = 13; o.ear = -30 * k; o.ty = 30 * k * sin(f - 1.6); o.tp = 24 * k; G.snap = 3; },
  // nose to the ground, going about it slowly
  stalk(o, G, t) { const k = ease(t / 0.4); o.h = -18 * k; o.np = 36 * k; o.dp = -40 * k; o.cp = 4 * k; o.ear = -26 * k; o.jaw = 7 + 3 * sin(t * 17); o.tp = -14 * k; },
  // his whole back end down, ears up, his head first on one side and then on the other: is that for him?
  beg(o, G, t) { const k = ease(t / 0.26), a = clamp(sin(t * 5.2) * 3, -1, 1); o.h = -22 * k; o.bp = -24 * k; o.hp = -16 * k; o.np = 2 * k; o.dp = 6 * k; o.dr = 19 * a * k; o.ear = 16 * k; o.eo = 8 * k; o.jaw = 13 + 7 * sin(t * 19); o.ty = 40 * k * sin(t * 17); o.tp = -34 * k; o.hy = 5 * k * sin(t * 17 - 0.6); G.hold = 1; G.snap = 2; },
  sit(o, G, t) { const k = ease(t / 0.5); o.h = -20 * k; o.bp = -30 * k; o.hp = -14 * k; o.np = 10 * k; o.dp = 24 * k; o.jaw = 16 + 5 * sin(t * 9); o.ty = 26 * k * sin(t * 6); G.hold = 1; },
  // struck: he flinches away from it
  reel(o, G, t) { const k = ease(t / 0.08) * (1 - ease((t - 0.35) / 0.4)); o.h = -16 * k; o.np = 26 * k; o.ny = 30 * k * G.sd; o.dr = 26 * k * G.sd; o.cr = 12 * k * G.sd; o.jaw = 34 * k; o.ear = -44 * k; o.tp = -20 * k; G.snap = 2; },
  // the end of him: his fore legs go, then the rest, and over on his side
  die(o, G, t) { const a = ease(t / 0.5), b = ease((t - 0.45) / 0.6); o.h = -52 * a - 16 * b; o.bp = 16 * a * (1 - b); o.np = 30 * a - 16 * b; o.dp = -20 * a + 14 * b; o.br = 74 * b * G.sd; o.jaw = 26 * a - 10 * b; o.ear = -40 * a; o.tp = -26 * a; G.hold = 1; G.lie = b; },
};
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _n = V3(), _x = V3(), _y = V3(), _z = V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _w = new THREE.Matrix4();
const turnAt = (out, on, p, pitch, yaw, roll) => { _e.set(pitch * D2R, yaw * D2R, roll * D2R, 'YXZ'); out.makeRotationFromEuler(_e); _a.copy(p).applyMatrix4(out); out.setPosition(p.x - _a.x, p.y - _a.y, p.z - _a.z); if (on) out.premultiply(on); return out; };
// a bone that went from r0 to r1, bent the way n0, now goes from a to b, bent the way n
const lay = (out, r0, r1, n0, a, b, n) => { _y.copy(r1).sub(r0).normalize(); _z.copy(n0).addScaledVector(_y, -n0.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z).transpose(); _y.copy(b).sub(a).normalize(); _z.copy(n).addScaledVector(_y, -n.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m2.makeBasis(_x, _y, _z).multiply(_m); _d.copy(r0).applyMatrix4(_m2); out.copy(_m2).setPosition(a.x - _d.x, a.y - _d.y, a.z - _d.z); return out; };

export class WolfGait {
  constructor(B) {
    this.B = B; this.t = Math.random() * 9; this.ph = Math.random(); this.P = new Float32Array(32); this.kids = {}; this.leg = 100; this.k = 0; this.spin = 0; this.ear = [0, 0, 0, 0]; this.rag = [0, 0]; this.S = { four: 1 };
    this.c = {}; this.o = {}; for (const k of KEYS) { this.c[k] = [0, 0]; this.o[k] = 0; } this.F = LEGS.map(() => ({ x: 0, y: 0, z: 0, a: 0, u: -1, T: 0.3, sx: 0, sy: 0, sz: 0, p: 0 })); this.own = LEGS.map(() => [0, 0, 0, 0]); this.has = false; this.sp = 0; this.tv = 0; this.lk = [0, 0]; this.sd = 1; this.airK = 0; this.upK = 0; this.tl = [[0, 0], [0, 0], [0, 0], [0, 0]]; this.steps = []; this.floor = null; this.key = -1;
  }
  // where a foot belongs under him as he stands now, in the world
  under(i, out) { const B = this.B, s = B.baseScale || 1, r = LEGS[i].r[3], c = cos(B.yaw3 || 0), q = sin(B.yaw3 || 0), z = r.z + (this.o.z || 0) * 0.35; return out.set(B.feet.x + (r.x * c + z * q) * s, 0, B.feet.z + (-r.x * q + z * c) * s); }
  tick(dt, S) {
    const B = this.B, s = B.baseScale || 1, yaw = B.yaw3 || 0, v = Math.hypot(S.vel.x, S.vel.z), A = S.stance, n = A ? A.n : '', o = this.o; this.t += dt; this.key = -1; if (!B.feet) return; if (n !== this.nm) { this.nm = n; if (n !== 'land') this.sd = Math.random() < 0.5 ? 1 : -1; }
    this.sp += (v - this.sp) * min(1, dt * 9); const dy = this.y0 === undefined ? 0 : wrap(yaw - this.y0); this.y0 = yaw; if (dt > 0) this.tv += (clamp(dy / dt, -5, 5) - this.tv) * min(1, dt * 7);
    const w = sst(30, 170, this.sp), r1 = sst(330, 560, this.sp), r2 = sst(620, 860, this.sp), f = mix(mix(1.15, 2.05, r1), 1.85 + this.sp / 2700, r2), duty = mix(mix(0.64, 0.47, r1), 0.31, r2); this.run = r2; this.ph += f * dt * w; const ph = this.ph;
    // ---- at rest and on the move
    const br = sin(this.t * 1.9), g = cos(TAU * (ph - 0.87)) * r2, tr = w * (1 - r2); for (const k of KEYS) o[k] = 0; this.hold = 0; this.add = {}; this.air = 0; this.up = 0; this.snap = 1; this.brace = 0; this.lie = 0;
    o.h = -3 + br * 0.9 * (1 - w) - 5 * w + tr * 2.6 * cos(TAU * 2 * ph + 0.8) + r2 * 6 * cos(TAU * 2 * (ph - 0.36)); o.bp = -8 * r2 * cos(TAU * (ph - 0.2)); o.cp = 11 * g + br * 0.5; o.hp = -15 * g; o.hr = tr * 3 * sin(TAU * ph); o.cr = -tr * 2.6 * sin(TAU * ph); o.hy = tr * 3 * cos(TAU * ph);
    o.br = clamp(-this.tv * this.sp * 0.011, -20, 20); o.cy = clamp(this.tv * 9, -20, 20); o.hy += clamp(-this.tv * 6, -14, 14);
    o.np = -10 + br * 1.4 + 24 * w * (1 - r2) + 22 * r2 - 5 * g; o.dp = 6 * (1 - w) - 10 * w; o.jaw = -9 + w * (14 + 5 * sin(this.t * 12)) + (1 - w) * 5 * max(0, sin(this.t * 4.2)); o.ear = -20 * r2 - 6 * w; o.tp = mix(mix(-16, 2, w), 20, r2) + 8 * g; o.ty = (1 - w) * 11 * sin(this.t * 2.3) + tr * 8 * sin(TAU * ph);
    this.sd = this.sd || 1; const M = MOVES[n]; if (M) { const q = { ...o }; for (const k of KEYS) this.o[k] = 0; M(o, this, A.t, A.u || 0, A.T); const k = 1; void k; for (const c of ['cy', 'br']) o[c] += q[c] * 0.4; if (n === 'land' || n === 'skid') o.br += q.br * 0.5; }
    // ---- what he looks at: neck and head share the way there
    if (S.look && !this.lie) { const dx = S.look.x - B.feet.x, dz = S.look.z - B.feet.z, d = Math.hypot(dx, dz), a = clamp(wrap(Math.atan2(dx, dz) - yaw) * R2D, -84, 84), e = clamp(-Math.atan2(S.look.y - (B.feet.y + 135 * s), max(120, d)) * R2D, -40, 40), k = n === 'worry' || n === 'shake' || n === 'howl' || n === 'die' ? 0.1 : n === 'gore' ? 0.4 : 1; this.lk[0] += (a * k - this.lk[0]) * min(1, dt * 8); this.lk[1] += (e * k - this.lk[1]) * min(1, dt * 7); } else { this.lk[0] *= Math.exp(-dt * 5); this.lk[1] *= Math.exp(-dt * 5); }
    o.ny += this.lk[0] * 0.52 - o.cy * 0.5; o.dy += this.lk[0] * 0.44; o.np += this.lk[1] * 0.35; o.dp += this.lk[1] * 0.55;
    // ---- everything after its own weight
    if (B.hurtT > 0) { o.np += 14 * B.hurtT; o.dr += 14 * B.hurtT * this.sd; o.jaw += 16 * B.hurtT; } const h = min(dt, 0.05), m = max(1, Math.ceil(h / 0.008)), e = h / m; for (const k of KEYS) { const q = this.c[k], W = CH[k][0] * TAU * (this.snap > 1 ? min(2.6, 1 + this.snap * 0.3) : 1), z = CH[k][1]; for (let i = 0; i < m; i++) { q[1] += (W * W * (o[k] - q[0]) - 2 * z * W * q[1]) * e; q[0] += q[1] * e; } }
    { const T = this.tl, want = [this.c.ty[0] - this.tv * 9, this.c.tp[0]]; for (let j = 0; j < 2; j++) { const Q = T[j], W = 2.0 * TAU, D = T[j + 2]; for (let i = 0; i < m; i++) { Q[1] += (W * W * (want[j] - Q[0]) - 2 * 0.35 * W * Q[1]) * e; Q[0] += Q[1] * e; D[1] += (W * W * 0.8 * (Q[0] - D[0]) - 2 * 0.3 * W * D[1]) * e; D[0] += D[1] * e; } } }
    this.airK += ((S.grounded === false && !M ? 1 : this.air) - this.airK) * min(1, dt * 14); if (S.grounded === false && !M) flyPose(this, 0.6, 0); this.upK = this.up; this.feet(dt, S, f, duty, w, r1, r2);
  }
  // ---- the feet. Each stands (u < 0) or is on its way (u from 0 to 1)
  feet(dt, S, f, duty, w, r1, r2) {
    const B = this.B, s = B.baseScale || 1, moving = this.sp > 40 && !this.hold, gy = this.floor || (() => B.feet.y), hi = mix(mix(15, 21, r1), 34, r2) * s; let up = 0; for (const F of this.F) if (F.u >= 0) up++;
    if (!this.has) { this.has = true; for (let i = 0; i < 4; i++) { const F = this.F[i], t = this.under(i, _a); F.x = t.x; F.z = t.z; F.y = gy(t.x, t.z); F.u = -1; } }
    for (let i = 0; i < 4; i++) {
      const F = this.F[i], off = mix(mix(ORDER[0][i], ORDER[1][i], r1), ORDER[2][i], r2), p = frac(this.ph + off), t = this.under(i, _a), far = Math.hypot(F.x - t.x, F.z - t.z); if (this.airK > 0.5 || (this.upK > 0.3 && i < 2)) { F.u = 1; F.x = t.x; F.z = t.z; F.y = gy(t.x, t.z); F.sx = F.x; F.sy = F.y; F.sz = F.z; F.a = 0; F.free = true; continue; }
      if (F.free) { F.free = false; F.u = -1; F.x = t.x; F.z = t.z; F.y = gy(t.x, t.z); this.down(i, F, 1); }
      if (F.u < 0) { const go = moving ? p >= duty && F.p < duty || far > 150 * s : far > (this.hold ? 60 : 24) * s && up < 2; if (go) { F.u = 0; F.T = moving ? max(0.10, (1 - duty) / f) : 0.24; F.sx = F.x; F.sy = F.y; F.sz = F.z; up++; } }
      if (F.u >= 0) {
        F.u += dt / F.T; const left = max(0, 1 - F.u) * F.T, k = moving ? left + duty / f * 0.5 : left, tx = t.x + S.vel.x * k, tz = t.z + S.vel.z * k, u = min(1, F.u), q = ease(u); F.x = mix(F.sx, tx, q); F.z = mix(F.sz, tz, q); const y1 = gy(tx, tz); F.y = mix(F.sy, y1, q) + sin(Math.PI * u) ** 0.85 * hi * (moving ? 1 : 0.7); F.a = mix(mix(20, 62, r2) * sin(Math.PI * min(1, u * 1.5)), -18 * (0.4 + 0.6 * r2), ease((u - 0.55) / 0.4)) * (moving ? 1 : 0.5); if (F.u >= 1) { F.u = -1; F.y = y1; F.a = 0; this.down(i, F, r2); }
      } else { F.y = gy(F.x, F.z); const v = moving ? clamp((p / duty - 0.7) / 0.3, 0, 1) : 0; F.a = 34 * v ** 1.6 * (0.4 + 0.6 * r2); if (this.brace) { F.x += (t.x - F.x) * min(1, dt * 6); F.z += (t.z - F.z) * min(1, dt * 6); } }
      F.p = p;
    }
  }
  down(i, F, k) { this.steps.push([i, F.x, F.y, F.z, k]); if (this.steps.length > 8) this.steps.shift(); }      // who asks (dust, a sound) takes them out again
  // ---- all his bones, in his own frame
  bones(frame) {
    if (this.key === frame && this.M) return this.M; this.key = frame; const B = this.B, s = B.baseScale || 1, M = this.M || (this.M = Array.from({ length: NB }, () => new THREE.Matrix4())), c = this.c, ad = this.add || {}, g = (k) => c[k][0] + (ad[k] || 0), yaw = B.yaw3 || 0, C = cos(yaw), Q = sin(yaw), at = B.feet || _c.set(0, 0, 0);
    // the whole of him: about his middle, or about his hips when he rears, or down on his side
    const pv = _b.copy(MID); if (this.upK > 0) pv.lerp(_n.set(0, 60, -52), this.upK); turnAt(M[0], null, pv, g('bp'), g('by'), g('br')); M[0].elements[13] += g('h') + (this.lie ? 0 : 0); M[0].elements[14] += g('z');
    turnAt(M[1], M[0], WAIST, g('hp'), g('hy'), g('hr')); turnAt(M[2], M[0], WAIST, g('cp'), g('cy'), g('cr')); turnAt(M[20], M[2], NECK, g('np'), g('ny'), g('dr') * 0.35); turnAt(M[3], M[20], HEAD, g('dp') - (g('np') + g('cp') + g('bp')) * 0.72, g('dy'), g('dr') * 0.65 - g('br') * 0.6); turnAt(M[4], M[3], JAW, clamp(g('jaw'), -11, 60), 0, 0);
    for (let e = 0; e < 2; e++) turnAt(M[5 + e], M[3], EAR[e], g('ear'), 0, (e ? 1 : -1) * (clamp(-g('ear'), 0, 40) * 0.5 - 6) + g('eo')); const T = this.tl; turnAt(M[19], M[1], TAIL[0], T[1][0] - g('hp') * 0.5, T[0][0] * 0.6, 0); turnAt(M[21], M[19], TAIL[1], T[3][0] * 0.45, T[2][0] * 0.55, 0); turnAt(M[22], M[21], TAIL[2], T[3][0] * 0.5, T[2][0] * 0.65, 0);
    for (let i = 0; i < 4; i++) {
      const L = LEGS[i], F = this.F[i], a = _c.copy(L.r[0]).applyMatrix4(M[L.on]).clone(), own = max(this.airK, i < 2 ? this.upK : 0), dx = (F.x - at.x) / s, dz = (F.z - at.z) / s; let x = dx * C - dz * Q, y = (F.y - at.y) / s, z = dx * Q + dz * C, an = F.a; if (this.lie) { x = mix(x, L.r[3].x * 0.7, this.lie); z = mix(z, L.r[3].z * 1.1, this.lie); }
      if (own > 0.001) { const q = this.own[i], P = _a.set(q[0], q[1], q[2]); if (i < 2 && this.upK > 0.3 && this.airK < 0.5) { P.set(q[0], q[1], q[2]); } x = mix(x, P.x, own); y = mix(y, P.y, own); z = mix(z, P.z, own); an = mix(an, q[3], own); }
      // from the tip of the paw to the joint above it, and then hip and knee
      const ca = cos(an * D2R), sa = sin(an * D2R), k = _b.set(x - L.e.x, y - (L.e.y * ca - L.e.z * sa), z - (L.e.y * sa + L.e.z * ca)).clone(), d = k.clone().sub(a); let D = d.length(); const lim = (L.l1 + L.l2) * 0.996, lo = abs(L.l1 - L.l2) + 4; if (D > lim || D < lo) { const D1 = clamp(D, lo, lim); k.copy(a).addScaledVector(d, D1 / max(D, 0.01)); D = D1; } d.normalize();
      _n.set(L.s * 0.10, 0, L.pole).transformDirection(M[L.on]); _n.addScaledVector(d, -_n.dot(d)).normalize(); const n = _n.clone(), q = (L.l1 * L.l1 + D * D - L.l2 * L.l2) / (2 * D), m = a.clone().addScaledVector(d, q).addScaledVector(n, Math.sqrt(max(0, L.l1 * L.l1 - q * q)));
      lay(M[L.b], L.r[0], L.r[1], L.n, a, m, n); lay(M[L.b + 1], L.r[1], L.r[2], L.n, m, k, n); const pw = M[L.b + 2]; pw.makeRotationX(an * D2R); _a.copy(L.r[2]).applyMatrix4(pw); pw.setPosition(k.x - _a.x, k.y - _a.y, k.z - _a.z);
    }
    return M;
  }
  // a place on him, in the world: b the bone, p where it was carved
  on(b, p, root, out) { return out.copy(p).applyMatrix4(this.bones(this.key < 0 ? 0 : this.key)[b]).applyMatrix4(root); }
  // ---- what body3d.js asks of a gait
  pose() { return [0, 0, 0, 1, 0, 0]; } flex() { return 0; } flex2() { return 0; } trunk() { return [0, 0, 0]; }
  matrix(P, out, frame) { const M = this.bones(frame), r = P.role, b = r === 'Body' ? 2 : r === 'Head' ? 3 : r === 'Ears' ? 3 : r === 'ArmFront' ? 7 : r === 'ArmBack' ? 10 : r === 'LegFront' ? 13 : r === 'LegBack' ? 16 : r === 'Tail' ? 19 : 20; return out.copy(M[b]).multiply(_m.makeTranslation(P.rest[0] + P.off[0], P.rest[1] + P.off[1], P.rz || 0)); }
  write(D, o, root) { const M = this.bones(this.key < 0 ? 0 : this.key); for (let b = 0; b < NB; b++) { const e = _w.multiplyMatrices(root, M[b]).elements, i = o + b * 12; D[i] = e[0]; D[i + 1] = e[4]; D[i + 2] = e[8]; D[i + 3] = e[12]; D[i + 4] = e[1]; D[i + 5] = e[5]; D[i + 6] = e[9]; D[i + 7] = e[13]; D[i + 8] = e[2]; D[i + 9] = e[6]; D[i + 10] = e[10]; D[i + 11] = e[14]; } }
}
void FOLK; void ein;
