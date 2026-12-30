// (NOTES 578) Tiny, the troll in the goblins' fighting pit: how he moves. He is carved in tools/blender/gob_tiny.py, one whole shape on 23 bones (folk.js draws it); here is what puts the bones in their places. As with the
// wolf (wolf.js) his feet and his knuckles are in the world: what stands stays exactly where it stands while the rest of him goes over it. He goes on all fours like a great ape, and gets up on his hind legs to hit, to
// throw, to beat his chest, or to hold a gate up. Everything else is a number with a weight of its own: a move only says where it should be, and it gets there like something heavy does.
//   B      the body it belongs to: feet (where he stands), yaw3 (which way), baseScale
//   tick(dt, { vel, stance: { n, t }, look })    stance: what he is doing; look: a place in the world that he looks at
//   floor  (x, z) => how high the ground is there
// Degrees. Pitch: his front end goes down. Units: the model's own (300: about as tall as he is on all fours); +x is his left, +z ahead.
import * as THREE from 'three';
import { NB } from './folk.js';
const D2R = Math.PI / 180, R2D = 180 / Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, eout = (t) => { t = 1 - clamp(t, 0, 1); return 1 - t * t * t; }, ein = (t) => { t = clamp(t, 0, 1); return t * t * t; }, sst = (a, b, x) => ease((x - a) / (b - a)), wrap = (a) => Math.atan2(sin(a), cos(a)), frac = (x) => x - Math.floor(x);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// the joints as they were carved
const WAIST = V3(0, 112, -44), HIPS = V3(0, 78, -62), HEAD = V3(0, 214, 82), JAW = V3(0, 218, 104), EAR = [V3(33, 226, 98), V3(-33, 226, 98)];
export const COLLAR = V3(0, 278, 50), BACK = V3(0, 250, -30), CHEST = V3(0, 170, 88);
const limb = (b, on, s, J) => { const r = J.map(([x, y, z]) => V3(x * s, y, z)), d = r[2].clone().sub(r[0]).normalize(), n = r[1].clone().sub(r[0]); n.addScaledVector(d, -n.dot(d)).normalize(); return { b, on, r, l1: r[0].distanceTo(r[1]), l2: r[1].distanceTo(r[2]), e: r[3].clone().sub(r[2]), n, s, q: new THREE.Quaternion().setFromUnitVectors(r[3].clone().sub(r[2]).normalize(), r[2].clone().sub(r[1]).normalize()) }; };
const ARM = [[90, 206, 40], [124, 122, 14], [110, 40, 62], [112, -38, 80]], LEG = [[36, 78, -62], [58, 52, -26], [52, 20, -58], [57, 0, -42]];
export const LIMBS = [limb(7, 2, 1, ARM), limb(10, 2, -1, ARM), limb(13, 1, 1, LEG), limb(16, 1, -1, LEG)];
// (he is carved with his arms and legs held away from him, folk.py's spread: 40 degrees about the shoulder, 7 about the hip. This takes that back)
for (const [i, L] of LIMBS.entries()) L.U = new THREE.Matrix4().makeTranslation(L.r[0].x, L.r[0].y, L.r[0].z).multiply(new THREE.Matrix4().makeRotationZ(-(i < 2 ? 40 : 7) * D2R * L.s)).multiply(new THREE.Matrix4().makeTranslation(-L.r[0].x, -L.r[0].y, -L.r[0].z));
// where each of them stands when he stands (contact with the ground), and when in the stride it comes down: walking, running
const STAND = [[126, 0, 122], [-126, 0, 122], [60, 0, -46], [-60, 0, -46]], ORDER = [[0.27, 0.77, 0, 0.5], [0.42, 0.52, 0, 0.09]];
const CH = { h: [2.6, 0.8], z: [3.0, 0.85], bp: [2.5, 0.78], br: [2.4, 0.75], by: [2.6, 0.8], hp: [2.6, 0.75], hy: [2.2, 0.8], hr: [2.4, 0.75], cp: [2.7, 0.74], cy: [2.5, 0.76], cr: [2.6, 0.74], dp: [3.2, 0.66], dy: [2.9, 0.72], dr: [2.9, 0.62], jaw: [6, 0.75], ear: [4.4, 0.4], rag: [2.0, 0.3] };
const KEYS = Object.keys(CH);
// a hand or a foot that is not on the ground: where its knuckles (its sole) are, in his own frame; a: how it is tipped; f: 1 it goes on in the line of his arm
const at = (G, i, x, y, z, a = 0, f = 1) => { const q = G.own[i]; q[0] = x; q[1] = y; q[2] = z; q[3] = a; q[4] = f; };
const both = (G, x, y, z, a, f) => { at(G, 0, x, y, z, a, f); at(G, 1, -x, y, z, a, f); };
const up = (o, G, k) => { G.up = max(G.up, k); o.bp = -46 * k; o.h = 8 * k; o.z = 6 * k; o.hp = 12 * k; o.cp = -4 * k; o.dp = 34 * k; };      // on his hind legs
export const TINY = {
  // both fists, over his head and down in front of him. They land at 0.82
  slam(o, G, t) { const a = ease(t / 0.55), b = ein((t - 0.60) / 0.22), c = ease((t - 1.15) / 0.55), k = a * (1 - b); up(o, G, k); o.bp = mix(-52 * a, 17, b) * (1 - c); o.h = mix(12 * a, -30, b) * (1 - c); o.z = mix(-6 * a, 24, b) * (1 - c); o.cp = mix(-14 * a, 13, b) * (1 - c); o.dp = mix(20 * a, -14, b) * (1 - c); o.jaw = mix(18 * a, 38, b) * (1 - c); o.ear = -30 * a * (1 - c); const w = sin(t * 34) * 2 * a * (1 - b);
    G.up = b < 1 ? a : 1 - c; both(G, mix(mix(112, 60, a), 62, b), mix(mix(30, 440, a), 0, b) + w, mix(mix(110, -50, a), 262, b), mix(-14 * a, 0, b), 1 - 0.25 * b); G.snap = b > 0 ? 4 : 1; if (b >= 1) { G.up = 1 - c; } },
  // the back of one hand along the floor, from far out on that side to the other. It is in front of him at 0.62
  swipe(o, G, t) { const s = G.sd, a = ease(t / 0.42), b = ease((t - 0.46) / 0.32), c = ease((t - 0.92) / 0.5), i = s > 0 ? 0 : 1; o.by = 0; o.cy = mix(34 * a, -40, b) * s * (1 - c); o.hy = mix(12 * a, -16, b) * s * (1 - c); o.cr = mix(-12 * a, 8, b) * s * (1 - c); o.bp = mix(-9 * a, 7, b) * (1 - c); o.h = -14 * a * (1 - c); o.dy = mix(-18 * a, 14, b) * s * (1 - c); o.dp = 6 * a * (1 - c); o.jaw = (10 * a + 26 * b) * (1 - c); G.arm[i] = c < 1 ? a * (1 - c) : 0; const w = mix(1.35, -0.5, b), r = mix(235, 330, sin(Math.PI * b) * 0.7 + 0.3 * b);
    at(G, i, sin(w) * r * s + 20 * s, mix(120 * a, 24, ease((t - 0.44) / 0.10)), cos(w) * r * 0.86 + 24, -18, 0.9); G.snap = b > 0 && c <= 0 ? 4 : 1; },
  // he takes something that is in front of him (0.36), holds it up to have a look at it, and away with it (1.06)
  toss(o, G, t) { const s = G.sd, i = s > 0 ? 0 : 1, a = ease(t / 0.34), b = ease((t - 0.42) / 0.40), d = eout((t - 1.0) / 0.13), c = ease((t - 1.30) / 0.5), k = b * (1 - c); up(o, G, 0.75 * k); G.up = 0; o.bp = mix(mix(8 * a, -34, b), 4, d) * (1 - c); o.h = mix(-20 * a, 6, b) * (1 - c); o.cy = mix(mix(-8 * a, 30, b), -34, d) * s * (1 - c); o.cp = mix(8 * a, 0, b) * (1 - c); o.dp = mix(-8 * a, 22, b) * (1 - c); o.dy = -10 * b * s * (1 - c); o.jaw = mix(6 * a, 34, d) * (1 - c);
    G.arm[i] = max(a, 0) * (1 - c); G.arm[1 - i] = 0.95 * k; at(G, 1 - i, -128 * s, 118, 70, 0, 0.8); const l = ease((t - 0.74) / 0.22), hx = mix(mix(mix(mix(112, 30, a), 92, b), 176, l), 34, d), hy = mix(mix(mix(mix(20, 30, a), 296, b), 420, l), 214, d), hz = mix(mix(mix(mix(110, 262, a), 196, b), -120, l), 318, d); at(G, i, hx * s, hy, hz, 0, 1); G.snap = d > 0 && c <= 0 ? 4 : 2; },
  // up he gets, and drums on his chest with both fists; and then he lets them all hear it
  beat(o, G, t) { const k = ease(t / 0.45) * (1 - ease((t - 2.15) / 0.5)), r = ease((t - 1.35) / 0.25) * k, f = (t - 0.42) * 15.5, a = max(0, sin(f)) ** 0.7, b = max(0, -sin(f)) ** 0.7, q = k * (1 - r); up(o, G, k); G.up = k; o.dp = mix(28, -8, r) * k; o.jaw = mix(12 + 8 * (a + b), 48, r) * k; o.cp = -8 * r * k + 3 * (a + b) * q; o.dr = 6 * (a - b) * q; o.cr = 4 * (b - a) * q; o.cy = 7 * (b - a) * q;
    at(G, 0, mix(mix(128, 40, a), 292, r), mix(mix(222, 246, a), 292, r), mix(mix(128, 2, a), -10, r), -10, 1); at(G, 1, -mix(mix(128, 40, b), 292, r), mix(mix(222, 246, b), 292, r), mix(mix(128, 2, b), -10, r), -10, 1); G.snap = 3; },
  // on all fours, his head out and his mouth open as far as it goes
  roar(o, G, t) { const a = ease(t / 0.3), b = ease((t - 0.35) / 0.2), c = ease((t - 1.5) / 0.4), w = sin(t * 38) * 2.2 * b * (1 - c); o.bp = (-7 * a + 13 * b) * (1 - c); o.h = (8 * a - 22 * b) * (1 - c); o.dp = (16 * a - 32 * b) * (1 - c) + w; o.jaw = (10 * a + 42 * b) * (1 - c); o.cp = 7 * b * (1 - c); o.ear = -34 * b * (1 - c); o.cr = w; },
  // at the end of his chain: everything he has against it, and it holds
  strain(o, G, t) { const k = ease(t / 0.3), w = sin(t * 19) * 1.6 * k; o.bp = 6 * k; o.h = -26 * k; o.z = 20 * k; o.cp = -11 * k + w; o.dp = -30 * k; o.dr = 9 * sin(t * 3.1) * k; o.jaw = (24 + 9 * sin(t * 7)) * k; o.ear = -30 * k; o.hp = -9 * k; const f = t * 4.6; G.arm[0] = k * 0.9; G.arm[1] = k * 0.9; at(G, 0, 92, 66 + 34 * max(0, sin(f)), 178 + 34 * cos(f), -30, 0.8); at(G, 1, -92, 66 + 34 * max(0, -sin(f)), 178 - 34 * cos(f), -30, 0.8); },
  // it stops him in the middle of it: his head stays where it is, the rest goes on
  yank(o, G, t) { const k = ease(t / 0.07) * (1 - ease((t - 0.42) / 0.5)); o.bp = -26 * k; o.h = 10 * k; o.z = -30 * k; o.dp = 30 * k; o.cp = -10 * k; o.jaw = 40 * k; o.ear = 28 * k; G.arm[0] = G.arm[1] = k; at(G, 0, 150, 176, 120, 0, 0.9); at(G, 1, -150, 176, 120, 0, 0.9); G.snap = 5; },
  // he has sat down. It is not a good evening
  sit(o, G, t) { const k = ease(t / 0.7), b = sin(G.t * 1.5); o.h = -30 * k; o.bp = -30 * k; o.z = -6 * k; o.hp = -20 * k; o.cp = 24 * k + 1.5 * b; o.dp = 16 * k + 2 * b; o.dr = 8 * k; o.jaw = 5; o.ear = -16 * k; G.arm[0] = G.arm[1] = k; at(G, 0, 66, 34, 74, 6, 0.4); at(G, 1, -92, 30, 62, 6, 0.4); at(G, 2, 74, 6, 26, -14, 0); at(G, 3, -74, 6, 26, -14, 0); G.legs = k; },
  // what is gone from round his neck: he feels for it, first with one hand and then with the other
  feel(o, G, t) { const k = ease(t / 0.4) * (1 - ease((t - 1.7) / 0.4)), l = ease((t - 0.9) / 0.3); o.bp = -24 * k; o.h = -6 * k; o.hp = 6 * k; o.cp = 4 * k; o.dp = 24 * k; o.dr = mix(16, -16, l) * k; o.jaw = 13 * k; o.ear = 18 * k; G.arm[0] = k * (1 - l * 0.7); G.arm[1] = k * l; const w = 7 * sin(t * 12); at(G, 0, 62, 236 + w, 84, 0, 1); at(G, 1, -62, 236 - w, 84, 0, 1); },
  // his head on one side: and who are you?
  ask(o, G, t) { const k = ease(t / 0.4) * (1 - ease((t - 1.5) / 0.4)); o.h = -12 * k; o.dr = 21 * k; o.dp = 6 * k; o.ear = 16 * k; o.jaw = 8 * k; o.cp = 4 * k; },
  // shoulder first, through whatever that is
  ram(o, G, t) { const k = ease(t / 0.18); o.h = -24 * k; o.bp = 9 * k; o.cy = -30 * k; o.cr = 14 * k; o.dy = 22 * k; o.dp = 12 * k; o.jaw = 22 * k; o.ear = -40 * k; },
  // under it, and up with it; and there he stands (k: how high, 0 to 1, as the rule has it)
  hold(o, G, t, u) { const h = u === undefined ? ease((t - 0.5) / 0.9) : u, a = ease(t / 0.45), w = sin(t * 27) * 1.2 * h; o.bp = mix(4 * a, -48, h); o.h = mix(-30 * a, 10, h); o.hp = 13 * h; o.cp = -6 * h; o.dp = mix(-6 * a, 30, h) + w; o.jaw = 16 * a + 6 * sin(t * 5) * h; o.ear = -20 * a; G.up = a; both(G, 104 + w, mix(24, 352, h), mix(118, 30, h), -30, 0.75); },
  // goodbye, with a hand as big as a door
  wave(o, G, t) { const k = ease(t / 0.4); o.bp = -28 * k; o.h = 0; o.hp = 8 * k; o.dp = 20 * k; o.dr = 10 * sin(t * 4) * k; o.cr = -8 * k; o.jaw = 12 * k; o.ear = 14 * k; G.arm[0] = k; at(G, 0, 150 + 44 * sin(t * 8), 338, 40, 0, 1); },
  // struck: he pulls away from it
  flinch(o, G, t) { const k = ease(t / 0.08) * (1 - ease((t - 0.3) / 0.4)); o.dy = 26 * k * G.sd; o.dr = 16 * k * G.sd; o.cr = 7 * k * G.sd; o.jaw = 24 * k; o.ear = -30 * k; },
};
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _n = V3(), _x = V3(), _y = V3(), _z = V3(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _w = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const turnAt = (out, on, p, pitch, yaw, roll) => { _e.set(pitch * D2R, yaw * D2R, roll * D2R, 'YXZ'); out.makeRotationFromEuler(_e); _a.copy(p).applyMatrix4(out); out.setPosition(p.x - _a.x, p.y - _a.y, p.z - _a.z); if (on) out.premultiply(on); return out; };
const lay = (out, r0, r1, n0, a, b, n) => { _y.copy(r1).sub(r0).normalize(); _z.copy(n0).addScaledVector(_y, -n0.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z).transpose(); _y.copy(b).sub(a).normalize(); _z.copy(n).addScaledVector(_y, -n.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m2.makeBasis(_x, _y, _z).multiply(_m); _d.copy(r0).applyMatrix4(_m2); out.copy(_m2).setPosition(a.x - _d.x, a.y - _d.y, a.z - _d.z); return out; };

export class TinyGait {
  constructor(B) {
    this.B = B; this.t = Math.random() * 9; this.ph = 0; this.P = new Float32Array(32); this.kids = {}; this.leg = 100; this.k = 0; this.spin = 0; this.ear = [0, 0, 0, 0]; this.rag = [0, 0]; this.S = { four: 1 }; this.c = {}; this.o = {}; for (const k of KEYS) { this.c[k] = [0, 0]; this.o[k] = 0; }
    this.F = LIMBS.map(() => ({ x: 0, y: 0, z: 0, a: 0, u: -1, T: 0.3, sx: 0, sy: 0, sz: 0, p: 0 })); this.own = LIMBS.map(() => [0, 0, 0, 0, 0]); this.arm = [0, 0]; this.ak = [0, 0]; this.upK = 0; this.lgK = 0; this.has = false; this.sp = 0; this.tv = 0; this.lk = [0, 0]; this.sd = 1; this.steps = []; this.floor = null; this.key = -1; this.cur = LIMBS.map((L, i) => [...STAND[i], 0, 0]); this.tip = LIMBS.map(() => V3());
  }
  under(i, out) { const B = this.B, s = B.baseScale || 1, r = STAND[i], c = cos(B.yaw3 || 0), q = sin(B.yaw3 || 0), z = r[2] + (this.o.z || 0) * 0.3; return out.set(B.feet.x + (r[0] * c + z * q) * s, 0, B.feet.z + (-r[0] * q + z * c) * s); }
  tick(dt, S) {
    const B = this.B, s = B.baseScale || 1, yaw = B.yaw3 || 0, v = Math.hypot(S.vel.x, S.vel.z), A = S.stance, n = A ? A.n : '', o = this.o; this.t += dt; this.key = -1; if (!B.feet) return; if (n !== this.nm) { this.nm = n; if (A && A.sd) this.sd = A.sd; else if (n !== 'wave') this.sd = Math.random() < 0.5 ? 1 : -1; }
    this.sp += (v - this.sp) * min(1, dt * 7); const dy = this.y0 === undefined ? 0 : wrap(yaw - this.y0); this.y0 = yaw; if (dt > 0) this.tv += (clamp(dy / dt, -4, 4) - this.tv) * min(1, dt * 6); const spd = this.sp / s, w = sst(20, 110, spd), r = sst(330, 560, spd), f = mix(0.62 + spd / 520, 1.15 + spd / 1500, r), duty = mix(0.62, 0.36, r); this.run = r; this.ph += f * dt * w; const ph = this.ph;
    // ---- at rest and on the move: his shoulders go up and down with his hands, his behind with his feet
    const br = sin(this.t * 1.55), wk = w * (1 - r), g = cos(TAU * (ph - 0.80)) * r; for (const k of KEYS) o[k] = 0; this.arm[0] = this.arm[1] = 0; this.up = 0; this.legs = 0; this.snap = 1; for (const q of this.own) q[4] = 1;
    o.h = 24 + br * 1.8 * (1 - w) - 8 * w + wk * 3.5 * cos(TAU * 2 * ph) + r * 13 * cos(TAU * (ph - 0.30)); o.bp = 13 * g; o.cp = br * 1.2 * (1 - w) + 6 * r * cos(TAU * (ph - 0.62)); o.hp = -13 * g; o.cr = -wk * 6.5 * sin(TAU * (ph + 0.02)); o.hr = wk * 6 * sin(TAU * ph); o.cy = wk * 7 * cos(TAU * ph) + clamp(this.tv * 10, -22, 22); o.hy = -wk * 5 * cos(TAU * ph) - clamp(this.tv * 6, -12, 12); o.br = clamp(-this.tv * spd * 0.014, -13, 13);
    o.dp = -4 + br * 1.6 * (1 - w) - o.bp * 0.55 + 3 * w; o.dy = -o.cy * 0.7; o.dr = -o.cr * 0.5; o.jaw = 3 + 3 * max(0, sin(this.t * 1.55 + 1)) + r * 12; o.ear = -16 * r + 7 * (1 - w) * max(0, sin(this.t * 0.9)) ** 6; o.rag = 16 * r + 5 * wk * cos(TAU * 2 * ph);
    const M = TINY[n]; if (M) { const q = { ...o }; for (const k of KEYS) this.o[k] = 0; M(o, this, A.t, A.u); if (w > 0.05) for (const k of KEYS) o[k] += q[k] * 0.6 * w; }
    if (S.look) { const dx = S.look.x - B.feet.x, dz = S.look.z - B.feet.z, d = Math.hypot(dx, dz), a = clamp(wrap(Math.atan2(dx, dz) - yaw) * R2D, -78, 78), e = clamp(-Math.atan2(S.look.y - (B.feet.y + 215 * s), max(120, d)) * R2D, -30, 42), k = n === 'slam' || n === 'beat' ? 0.35 : 1; this.lk[0] += (a * k - this.lk[0]) * min(1, dt * 5); this.lk[1] += (e * k - this.lk[1]) * min(1, dt * 5); } else { this.lk[0] *= Math.exp(-dt * 4); this.lk[1] *= Math.exp(-dt * 4); }
    o.dy += this.lk[0] * 0.72; o.cy += this.lk[0] * 0.14; o.dp += this.lk[1] * 0.75; if (B.hurtT > 0) { o.dr += 9 * B.hurtT * this.sd; o.jaw += 14 * B.hurtT; }
    const h = min(dt, 0.05), m = max(1, Math.ceil(h / 0.008)), e = h / m; for (const k of KEYS) { const q = this.c[k], W = CH[k][0] * TAU * (this.snap > 1 ? min(2.7, 1 + this.snap * 0.34) : 1), z = CH[k][1]; for (let i = 0; i < m; i++) { q[1] += (W * W * (o[k] - q[0]) - 2 * z * W * q[1]) * e; q[0] += q[1] * e; } }
    const kk = min(1, dt * (this.snap > 2 ? 26 : 13)); this.upK += (this.up - this.upK) * kk; this.lgK += (this.legs - this.lgK) * min(1, dt * 6); for (let i = 0; i < 2; i++) this.ak[i] += (max(this.arm[i], this.up) - this.ak[i]) * kk;
    this.feet(dt, S, f, duty, w, r);
  }
  // how much a limb is his own: 1 it is where he holds it, 0 it is where it stands
  mine(i) { return i < 2 ? max(this.ak[i], this.upK) : this.lgK; }
  feet(dt, S, f, duty, w, r) {
    const B = this.B, s = B.baseScale || 1, moving = this.sp > 24 * s, gy = this.floor || (() => B.feet.y), hi = mix(24, 52, r) * s; let ups = 0; for (const F of this.F) if (F.u >= 0) ups++; if (!this.has) { this.has = true; for (let i = 0; i < 4; i++) { const F = this.F[i], t = this.under(i, _a); F.x = t.x; F.z = t.z; F.y = gy(t.x, t.z); F.u = -1; } }
    for (let i = 0; i < 4; i++) {
      const F = this.F[i], p = frac(this.ph + mix(ORDER[0][i], ORDER[1][i], r)), t = this.under(i, _a), far = Math.hypot(F.x - t.x, F.z - t.z); if (this.mine(i) > 0.55) { F.u = -1; F.free = true; F.x = t.x; F.z = t.z; F.y = gy(t.x, t.z); F.a = 0; F.p = p; continue; }
      if (F.free) { F.free = false; F.u = -1; const q = this.cur[i], c = cos(B.yaw3 || 0), n = sin(B.yaw3 || 0); if (i < 2 && Math.hypot(q[0] - STAND[i][0], q[2] - STAND[i][2]) < 190) { F.x = B.feet.x + (q[0] * c + q[2] * n) * s; F.z = B.feet.z + (-q[0] * n + q[2] * c) * s; F.y = gy(F.x, F.z); } this.down(i, F, 1); }
      if (F.u < 0) { const go = moving ? (p >= duty && F.p < duty) || far > 210 * s : far > 42 * s && ups < 1; if (go) { F.u = 0; F.T = moving ? max(0.14, (1 - duty) / f) : 0.34; F.sx = F.x; F.sy = F.y; F.sz = F.z; ups++; } }
      if (F.u >= 0) {
        F.u += dt / F.T; const left = max(0, 1 - F.u) * F.T, k = moving ? left + duty / f * 0.5 : left, tx = t.x + S.vel.x * k, tz = t.z + S.vel.z * k, u = min(1, F.u), q = ease(u); F.x = mix(F.sx, tx, q); F.z = mix(F.sz, tz, q); const y1 = gy(tx, tz); F.y = mix(F.sy, y1, q) + sin(Math.PI * u) ** 0.85 * hi * (moving ? 1 : 0.8); F.a = (i < 2 ? 34 : 26) * sin(Math.PI * min(1, u * 1.35)) * (moving ? 1 : 0.6); if (F.u >= 1) { F.u = -1; F.y = y1; F.a = 0; this.down(i, F, 0.6 + 0.7 * r); }
      } else { F.y = gy(F.x, F.z); const v = moving ? clamp((p / duty - 0.72) / 0.28, 0, 1) : 0; F.a = (i < 2 ? 20 : 26) * v ** 1.6; } F.p = p;
    }
  }
  down(i, F, k) { this.steps.push([i, F.x, F.y, F.z, k]); if (this.steps.length > 8) this.steps.shift(); }
  bones(frame) {
    if (this.key === frame && this.M) return this.M; this.key = frame; const B = this.B, s = B.baseScale || 1, M = this.M || (this.M = Array.from({ length: NB }, () => new THREE.Matrix4())), c = this.c, g = (k) => c[k][0], yaw = B.yaw3 || 0, C = cos(yaw), Q = sin(yaw), A = B.feet || _c.set(0, 0, 0);
    turnAt(M[0], null, HIPS, g('bp'), g('by'), g('br')); M[0].elements[13] += g('h'); M[0].elements[14] += g('z'); turnAt(M[1], M[0], WAIST, g('hp'), g('hy'), g('hr')); turnAt(M[2], M[0], WAIST, g('cp'), g('cy'), g('cr')); turnAt(M[3], M[2], HEAD, g('dp'), g('dy'), g('dr') - g('br') * 0.5); turnAt(M[4], M[3], JAW, clamp(g('jaw'), -4, 52), 0, 0);
    for (let e = 0; e < 2; e++) turnAt(M[5 + e], M[3], EAR[e], 0, (e ? 1 : -1) * -g('ear'), (e ? -1 : 1) * g('ear') * 0.4); M[19].copy(M[1]); M[20].copy(M[2]); M[22].copy(M[2]); turnAt(M[21], M[1], V3(0, 88, -56), g('rag') - g('hp') * 0.5 - g('bp') * 0.4, 0, -g('hr') * 0.5);
    for (let i = 0; i < 4; i++) {
      const L = LIMBS[i], F = this.F[i], a = _c.copy(L.r[0]).applyMatrix4(M[L.on]).clone(), own = this.mine(i), q = this.own[i], dx = (F.x - A.x) / s, dz = (F.z - A.z) / s, P = this.cur[i]; P[0] = mix(dx * C - dz * Q, q[0], own); P[1] = mix((F.y - A.y) / s, q[1], own); P[2] = mix(dx * Q + dz * C, q[2], own); const an = mix(F.a, q[3], own), fw = own * q[4];
      // which way the joint in the middle goes: elbows out and back, knees out and ahead
      if (i < 2) _n.set(L.s * mix(0.62, 1.0, own), mix(0.1, -0.25, own), mix(-0.9, -0.35, own)); else _n.set(L.s * 0.62, 0.1, 1); _n.transformDirection(M[L.on]); const pole = _n.clone(), p = V3(P[0], P[1], P[2]), k = V3(), m = V3(), n = V3(), hq = new THREE.Quaternion().setFromAxisAngle(_x.set(1, 0, 0), an * D2R), E = V3(), up_ = hq.clone();
      // two bones from a to k, bent towards the pole: where the joint is (m), and k itself if it is out of his reach
      const solve = (l2) => { const d = _b.copy(k).sub(a), lim = (L.l1 + l2) * 0.995, lo = abs(L.l1 - l2) + 8; let D = d.length(); if (D > lim || D < lo) { const D1 = clamp(D, lo, lim); k.copy(a).addScaledVector(d, D1 / max(D, 0.01)); D = D1; } d.normalize(); n.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); const u = (L.l1 * L.l1 + D * D - l2 * l2) / (2 * D); m.copy(a).addScaledVector(d, u).addScaledVector(n, Math.sqrt(max(0, L.l1 * L.l1 - u * u))); };
      // the hand: upright on its knuckles, or going on in the line of his forearm (then the two of them are one long bone)
      E.copy(L.e).applyQuaternion(hq); if (fw > 0.01) { const le = L.e.length(); k.copy(p); solve(L.l2 + le); _b.copy(k).sub(m).normalize(); E.lerp(_b.multiplyScalar(le), fw).setLength(le); }
      k.copy(p).sub(E); solve(L.l2); lay(M[L.b + 1], L.r[1], L.r[2], L.n, m, k, n); if (fw > 0.01) { _q.setFromRotationMatrix(M[L.b + 1]).multiply(L.q).multiply(up_); hq.copy(up_).slerp(_q, fw); }
      lay(M[L.b], L.r[0], L.r[1], L.n, a, m, n); const pw = M[L.b + 2]; pw.makeRotationFromQuaternion(hq); _a.copy(L.r[2]).applyMatrix4(pw); pw.setPosition(k.x - _a.x, k.y - _a.y, k.z - _a.z); this.tip[i].copy(L.r[3]).applyMatrix4(pw); for (let j = 0; j < 3; j++) M[L.b + j].multiply(L.U);
    }
    return M;
  }
  // his knuckles (0 left, 1 right) and the soles of his feet (2, 3), in the world
  hand(i, root, out) { this.bones(this.key < 0 ? 0 : this.key); return out.copy(this.tip[i]).applyMatrix4(root); }
  // a place on him, in the world: b the bone, p where it was carved (not for his arms and legs: hand())
  on(b, p, root, out) { return out.copy(p).applyMatrix4(this.bones(this.key < 0 ? 0 : this.key)[b]).applyMatrix4(root); }
  pose() { return [0, 0, 0, 1, 0, 0]; } flex() { return 0; } flex2() { return 0; } trunk() { return [0, 0, 0]; }
  matrix(P, out, frame) { const M = this.bones(frame), r = P.role, b = r === 'Body' ? 2 : r === 'Head' ? 3 : r === 'Ears' ? 3 : r === 'ArmFront' ? 7 : r === 'ArmBack' ? 10 : r === 'LegFront' ? 13 : r === 'LegBack' ? 16 : 1; return out.copy(M[b]).multiply(_m.makeTranslation(P.rest[0] + P.off[0], P.rest[1] + P.off[1], P.rz || 0)); }
  write(D, o, root) { const M = this.bones(this.key < 0 ? 0 : this.key); for (let b = 0; b < NB; b++) { const e = _w.multiplyMatrices(root, M[b]).elements, i = o + b * 12; D[i] = e[0]; D[i + 1] = e[4]; D[i + 2] = e[8]; D[i + 3] = e[12]; D[i + 4] = e[1]; D[i + 5] = e[5]; D[i + 6] = e[9]; D[i + 7] = e[13]; D[i + 8] = e[2]; D[i + 9] = e[6]; D[i + 10] = e[10]; D[i + 11] = e[14]; } }
}
void ein;
