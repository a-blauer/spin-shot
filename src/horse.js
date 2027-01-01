// (NOTES 607) Cinder, the Headless Knight's horse of bones: how he moves. His body is carved in tools/blender/bon_horse.py, one whole skin on 23 bones (folk.js draws it); here is what puts the bones in their places. The way of
// doing it is the wolf's (wolf.js): his feet are in the world and not in him, walk, trot and gallop are three orders of setting them down, and everything else is a number with a weight of its own. But a horse is stiff in the
// back, folds his fore legs forward at the knee and his hind legs back at the hock, and does with his neck what a wolf does with his spine.
//   tick(dt, { vel, stance: { n, t, u, T }, grounded, look })     floor (x, z) => how high the ground is there
// Degrees. Pitch: his front end goes down. Units: the model's own (150 to the top of his back); +x is his left, +z ahead.
import * as THREE from 'three';
import { NB } from './folk.js';
const D2R = Math.PI / 180, R2D = 180 / Math.PI, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, clamp = (x, a, b) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, eout = (t) => { t = 1 - clamp(t, 0, 1); return 1 - t * t * t; }, sst = (a, b, x) => ease((x - a) / (b - a)), wrap = (a) => Math.atan2(sin(a), cos(a)), frac = (x) => x - Math.floor(x);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// the joints as they were carved
const WAIST = V3(0, 128, -14), MID = V3(0, 112, -6), NECK = V3(0, 136, 42), HEAD = V3(0, 184, 90), JAW = V3(0, 180.3, 87), EAR = [V3(7.5, 204, 84), V3(-7.5, 204, 84)], TAIL = [V3(0, 124, -82), V3(0, 117, -104), V3(0, 94, -121)];
export const SEAT = V3(0, 147, -12), MOUTH = V3(0, 136, 142), HOOVES = [V3(20, 2, 46), V3(-20, 2, 46), V3(18, 2, -54), V3(-18, 2, -54)];
// a leg: the bone it begins with, what it hangs on, its four joints (the top of it, knee or hock, fetlock, tip of the hoof), which way its middle joint bends
const leg = (b, on, s, J, pole) => { const r = J.map(([x, y, z]) => V3(x * s, y, z)), d = r[2].clone().sub(r[0]).normalize(), n = r[1].clone().sub(r[0]); n.addScaledVector(d, -n.dot(d)).normalize(); return { b, on, r, l1: r[0].distanceTo(r[1]), l2: r[1].distanceTo(r[2]), e: r[3].clone().sub(r[2]), n, pole, s }; };
const FORE = [[19, 98, 36], [20, 54, 42], [20, 16, 37], [20, 0, 46]], HIND = [[17, 102, -48], [18, 52, -72], [18, 15, -62], [18, 0, -54]];
export const LEGS = [leg(7, 2, 1, FORE, 1), leg(10, 2, -1, FORE, 1), leg(13, 1, 1, HIND, -1), leg(16, 1, -1, HIND, -1)];
// when in the stride each foot comes down: walking, at a trot, at a gallop
const ORDER = [[0.25, 0.75, 0, 0.5], [0.5, 1.0, 0, 0.5], [0.52, 0.66, 0, 0.13]];
const CH = { h: [3.2, 0.72], z: [3.8, 0.85], bp: [3.2, 0.7], br: [2.8, 0.72], by: [3.0, 0.8], hp: [3.2, 0.7], hy: [2.4, 0.75], hr: [3.0, 0.7], cp: [3.2, 0.72], cy: [2.6, 0.78], cr: [3.2, 0.7], np: [3.0, 0.60], ny: [2.6, 0.72], dp: [3.8, 0.60], dy: [3.4, 0.7], dr: [3.6, 0.6], jaw: [7, 0.75], ear: [5, 0.42], eo: [5, 0.5], tp: [2.0, 0.45], ty: [1.9, 0.4] };
const KEYS = Object.keys(CH);
// ---------------------------------------------------------------- what he does. Each says, for its time t, where his numbers should be (o), and who carries him (G.air: his feet are his own; G.up: the fore feet)
const paws = (G, i, x, y, z, a = 0) => { const q = G.own[i]; q[0] = x; q[1] = y; q[2] = z; q[3] = a; };
const flyPose = (G, k, u) => {      // off the ground: k 0 stretched out long, 1 everything under him
  const f = mix(104, 58, k), b = mix(-138, -42, k), w = sin(G.t * 9) * 3; paws(G, 0, 20, mix(54, 42, k) + w, f, mix(20, 74, k)); paws(G, 1, -20, mix(46, 34, k) - w, f - 14, mix(28, 80, k)); paws(G, 2, 18, mix(52, 30, k) - w, b, mix(86, 30, k)); paws(G, 3, -18, mix(60, 36, k) + w, b + 10, mix(92, 38, k)); void u;
};
export const MOVES = {
  // his haunches go down under him, his forehand is light, his ears are back: he is about to jump
  gather(o, G, t) { const k = ease(t / 0.30), w = sin(t * 26) * ease((t - 0.2) / 0.15); o.h = -24 * k; o.z = -16 * k; o.bp = -13 * k; o.hp = 9 * k; o.np = 8 * k; o.dp = 12 * k + 2 * w; o.jaw = 12 * k; o.ear = -30 * k; o.tp = -20 * k; o.ty = 18 * w; G.hold = 1; },
  // in the air: u goes from 0 to 1
  leap(o, G, t, u) { const a = ease(u / 0.4), b = ease((u - 0.55) / 0.4); G.air = 1; flyPose(G, mix(mix(0.9, 0.35, a), 0.55, b), u); if (b > 0) { paws(G, 0, 20, mix(G.own[0][1], 8, b), mix(G.own[0][2], 78, b), mix(G.own[0][3], -6, b)); paws(G, 1, -20, mix(G.own[1][1], 3, b), mix(G.own[1][2], 68, b), mix(G.own[1][3], -4, b)); } o.h = 0; o.bp = mix(-30, 24, ease((u - 0.12) / 0.76)); o.hp = 8 * a - 14 * b; o.cp = -6 * a + 8 * b; o.np = mix(-10, 30, ease(u / 0.5)) - 26 * b; o.dp = mix(10, -12, a) + 22 * b; o.jaw = 24; o.ear = -34; o.tp = mix(20, -40, u); void t; },
  land(o, G, t) { const k = 1 - ease((t - 0.06) / 0.34), s = 1 - ease(t / 0.12); o.h = -30 * k; o.bp = 14 * k; o.hp = -10 * k; o.cp = 5 * k; o.np = 26 * k; o.dp = -12 * k; o.jaw = 34 * s; o.ear = -30; o.tp = 26 * k; G.snap = 3; },
  // up on his hind legs, treading the air; T: how long
  rear(o, G, t, u, T = 1.5) { const k = ease(t / 0.36) * (1 - ease((t - T + 0.24) / 0.24)), w = t * 11; G.up = k; o.bp = -52 * k; o.h = 12 * k; o.z = -22 * k; o.hp = 12 * k; o.cp = -5 * k; o.np = 14 * k; o.dp = 30 * k; o.jaw = (26 + 9 * sin(t * 23)) * k; o.ear = -40 * k; o.tp = -24 * k; o.dr = 7 * sin(t * 7) * k; paws(G, 0, 19, 150 + 18 * sin(w), 74 + 16 * cos(w), 86 + 30 * sin(w)); paws(G, 1, -19, 150 - 18 * sin(w), 74 - 16 * cos(w), 86 - 30 * sin(w)); },
  // head down between his knees, hind legs out behind him, once and again: whoever sits on him does not for long
  buck(o, G, t) { const p = t / 0.52, i = min(2, Math.floor(p)), f = p - i, on = t < 1.56 ? 1 : 0, u = sin(Math.PI * clamp(f / 0.9, 0, 1)) * on, d = sin(Math.PI * clamp((f - 0.5) / 0.5, 0, 1)) * on; o.bp = 30 * u - 14 * d; o.hp = 16 * u; o.h = 16 * u; o.np = 44 * u - 10 * d; o.dp = 14 * u; o.jaw = 30 * u + 8; o.ear = -44; o.tp = -50 * u; o.br = 9 * u * (i % 2 ? 1 : -1); G.kickK = u; paws(G, 2, 18, 84, -118, 104); paws(G, 3, -18, 78, -124, 108); },
  // he scrapes the stones with one foot, his head low
  paw(o, G, t) { const k = ease(t / 0.22), f = frac(t / 0.46), u = f < 0.45 ? ease(f / 0.45) : 1 - ease((f - 0.45) / 0.5); o.h = -5 * k; o.bp = 5 * k; o.np = 36 * k + 3 * sin(t * 13.6); o.dp = -4 * k; o.jaw = 8 + 8 * u; o.ear = -30 * k; o.cr = -4 * k; o.ty = 20 * sin(t * 9) * k; G.hold = 1; G.paw = k; paws(G, 0, 19, 6 + 26 * u, mix(18, 74, u), mix(60, 10, u)); },
  // his head goes up and back, and out it comes
  neigh(o, G, t) { const a = ease(t / 0.3), c = ease((t - 1.15) / 0.3), w = sin(t * 31) * a * (1 - c); o.h = 5 * a * (1 - c); o.bp = -6 * a * (1 - c); o.np = -20 * a * (1 - c) + 1.4 * w; o.dp = -26 * a * (1 - c) + 2.4 * w; o.dr = 8 * sin(t * 9) * a * (1 - c); o.jaw = (34 + 8 * w) * a * (1 - c); o.ear = -36 * a * (1 - c); o.tp = -24 * a; },
  // all four feet against it
  skid(o, G, t) { const k = 1 - ease((t - 0.3) / 0.3); o.h = -24 * k; o.z = -18 * k; o.bp = -13 * k; o.hp = 10 * k; o.np = -14 * k; o.dp = 26 * k; o.jaw = 24 * k; o.ear = -24 * k; o.tp = 30 * k; G.hold = t < 0.36 ? 1 : 0; G.brace = k; },
  // nose down to the stones, something there is taken between the teeth, and up with it
  bite(o, G, t) { const k = ease(t / 0.36) * (1 - ease((t - 0.62) / 0.4)); o.h = -14 * k; o.bp = 12 * k; o.np = 38 * k; o.dp = 2 * k; o.jaw = 30 * ease(t / 0.3) * (1 - ease((t - 0.38) / 0.1)) + 10 * ease((t - 0.44) / 0.1); o.ear = 16; o.tp = -16 * k; G.hold = 1; },
  // something between his teeth, which he is proud of
  proud(o, G, t) { o.np = -12; o.dp = 14 + 3 * sin(t * 5); o.dr = 6 * sin(t * 2.3); o.jaw = 17 + 3 * max(0, sin(t * 7)); o.ear = 14; o.tp = -36; o.ty = 24 * sin(t * 6); G.add = { jaw: 0 }; },
  reel(o, G, t) { const k = ease(t / 0.08) * (1 - ease((t - 0.35) / 0.4)); o.h = -12 * k; o.np = 20 * k; o.ny = 24 * k * G.sd; o.dr = 22 * k * G.sd; o.cr = 9 * k * G.sd; o.jaw = 30 * k; o.ear = -44 * k; o.tp = -20 * k; G.snap = 2; },
};
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _n = V3(), _x = V3(), _y = V3(), _z = V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _w = new THREE.Matrix4();
const turnAt = (out, on, p, pitch, yaw, roll) => { _e.set(pitch * D2R, yaw * D2R, roll * D2R, 'YXZ'); out.makeRotationFromEuler(_e); _a.copy(p).applyMatrix4(out); out.setPosition(p.x - _a.x, p.y - _a.y, p.z - _a.z); if (on) out.premultiply(on); return out; };
// a bone that went from r0 to r1, bent the way n0, now goes from a to b, bent the way n
const lay = (out, r0, r1, n0, a, b, n) => { _y.copy(r1).sub(r0).normalize(); _z.copy(n0).addScaledVector(_y, -n0.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z).transpose(); _y.copy(b).sub(a).normalize(); _z.copy(n).addScaledVector(_y, -n.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m2.makeBasis(_x, _y, _z).multiply(_m); _d.copy(r0).applyMatrix4(_m2); out.copy(_m2).setPosition(a.x - _d.x, a.y - _d.y, a.z - _d.z); return out; };

export class HorseGait {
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
    const br = sin(this.t * 1.5), g = cos(TAU * (ph - 0.87)) * r2, tr = w * (1 - r2); for (const k of KEYS) o[k] = 0; this.hold = 0; this.add = {}; this.air = 0; this.up = 0; this.snap = 1; this.brace = 0; this.lie = 0; this.paw = 0; this.kickK = 0;
    o.h = -1.5 + br * 0.5 * (1 - w) - 2.5 * w + tr * mix(1.2, 4.4, r1) * cos(TAU * 2 * ph + 0.8) + r2 * 7 * cos(TAU * (ph - 0.30)); o.bp = -8.5 * r2 * cos(TAU * (ph - 0.16)); o.cp = 4 * g; o.hp = -8 * g; o.hr = tr * 2.4 * sin(TAU * ph); o.cr = -tr * 2 * sin(TAU * ph); o.hy = tr * 2 * cos(TAU * ph);
    o.br = clamp(-this.tv * this.sp * 0.011, -20, 20); o.cy = clamp(this.tv * 9, -20, 20); o.hy += clamp(-this.tv * 6, -14, 14);
    o.np = -3 + br * 1.6 + 9 * w * (1 - r2) + 27 * r2 + 11 * r2 * cos(TAU * (ph - 0.05)) + tr * mix(4, 1.5, r1) * cos(TAU * 2 * ph); o.dp = 4 * (1 - w) - 6 * r2 - 5 * r2 * cos(TAU * (ph - 0.1)) + 5 * max(0, sin(this.t * 0.9)) ** 8 * (1 - w) * sin(this.t * 17); o.jaw = -6 + w * 6 + r2 * (12 + 6 * sin(this.t * 12)); o.ear = -26 * r2 - 6 * w; o.tp = mix(mix(4, -14, w), -46, r2) + 9 * g; o.ty = (1 - w) * 11 * sin(this.t * 2.3) + tr * 8 * sin(TAU * ph);
    this.sd = this.sd || 1; const M = MOVES[n]; if (M) { const q = { ...o }; for (const k of KEYS) this.o[k] = 0; M(o, this, A.t, A.u || 0, A.T); const k = 1; void k; for (const c of ['cy', 'br']) o[c] += q[c] * 0.4; if (n === 'land' || n === 'skid') o.br += q.br * 0.5; }
    // ---- what he looks at: neck and head share the way there
    if (S.look && !this.lie) { const dx = S.look.x - B.feet.x, dz = S.look.z - B.feet.z, d = Math.hypot(dx, dz), a = clamp(wrap(Math.atan2(dx, dz) - yaw) * R2D, -84, 84), e = clamp(-Math.atan2(S.look.y - (B.feet.y + 184 * s), max(120, d)) * R2D, -40, 40), k = n === 'neigh' || n === 'buck' || n === 'proud' ? 0.1 : n === 'paw' || n === 'rear' ? 0.5 : 1; this.lk[0] += (a * k - this.lk[0]) * min(1, dt * 8); this.lk[1] += (e * k - this.lk[1]) * min(1, dt * 7); } else { this.lk[0] *= Math.exp(-dt * 5); this.lk[1] *= Math.exp(-dt * 5); }
    o.ny += this.lk[0] * 0.52 - o.cy * 0.5; o.dy += this.lk[0] * 0.44; o.np += this.lk[1] * 0.25; o.dp += this.lk[1] * 0.45;
    // ---- everything after its own weight
    if (B.hurtT > 0) { o.np += 14 * B.hurtT; o.dr += 14 * B.hurtT * this.sd; o.jaw += 16 * B.hurtT; } const h = min(dt, 0.05), m = max(1, Math.ceil(h / 0.008)), e = h / m; for (const k of KEYS) { const q = this.c[k], W = CH[k][0] * TAU * (this.snap > 1 ? min(2.6, 1 + this.snap * 0.3) : 1), z = CH[k][1]; for (let i = 0; i < m; i++) { q[1] += (W * W * (o[k] - q[0]) - 2 * z * W * q[1]) * e; q[0] += q[1] * e; } }
    { const T = this.tl, want = [this.c.ty[0] - this.tv * 9, this.c.tp[0]]; for (let j = 0; j < 2; j++) { const Q = T[j], W = 2.0 * TAU, D = T[j + 2]; for (let i = 0; i < m; i++) { Q[1] += (W * W * (want[j] - Q[0]) - 2 * 0.35 * W * Q[1]) * e; Q[0] += Q[1] * e; D[1] += (W * W * 0.8 * (Q[0] - D[0]) - 2 * 0.3 * W * D[1]) * e; D[0] += D[1] * e; } } }
    this.airK += ((S.grounded === false && !M ? 1 : this.air) - this.airK) * min(1, dt * 14); if (S.grounded === false && !M) flyPose(this, 0.6, 0); this.upK = this.up; this.feet(dt, S, f, duty, w, r1, r2);
  }
  // ---- the feet. Each stands (u < 0) or is on its way (u from 0 to 1)
  feet(dt, S, f, duty, w, r1, r2) {
    const B = this.B, s = B.baseScale || 1, moving = this.sp > 40 && !this.hold, gy = this.floor || (() => B.feet.y), hi = mix(mix(17, 30, r1), 40, r2) * s; let up = 0; for (const F of this.F) if (F.u >= 0) up++;
    if (!this.has) { this.has = true; for (let i = 0; i < 4; i++) { const F = this.F[i], t = this.under(i, _a); F.x = t.x; F.z = t.z; F.y = gy(t.x, t.z); F.u = -1; } }
    for (let i = 0; i < 4; i++) {
      const F = this.F[i], off = mix(mix(ORDER[0][i], ORDER[1][i], r1), ORDER[2][i], r2), p = frac(this.ph + off), t = this.under(i, _a), far = Math.hypot(F.x - t.x, F.z - t.z); if (this.airK > 0.5 || (this.upK > 0.3 && i < 2)) { F.u = 1; F.x = t.x; F.z = t.z; F.y = gy(t.x, t.z); F.sx = F.x; F.sy = F.y; F.sz = F.z; F.a = 0; F.free = true; continue; }
      if (F.free) { F.free = false; F.u = -1; F.x = t.x; F.z = t.z; F.y = gy(t.x, t.z); this.down(i, F, 1); }
      if (F.u < 0) { const go = moving ? p >= duty && F.p < duty || far > 150 * s : far > (this.hold ? 60 : 24) * s && up < 2; if (go) { F.u = 0; F.T = moving ? max(0.10, (1 - duty) / f) : 0.24; F.sx = F.x; F.sy = F.y; F.sz = F.z; up++; } }
      if (F.u >= 0) {
        F.u += dt / F.T; const left = max(0, 1 - F.u) * F.T, k = moving ? left + duty / f * 0.5 : left, tx = t.x + S.vel.x * k, tz = t.z + S.vel.z * k, u = min(1, F.u), q = ease(u); F.x = mix(F.sx, tx, q); F.z = mix(F.sz, tz, q); const y1 = gy(tx, tz); F.y = mix(F.sy, y1, q) + sin(Math.PI * u) ** 0.85 * hi * (moving ? 1 : 0.7); F.a = mix(mix(34, 84, r2) * sin(Math.PI * min(1, u * 1.4)), -10 * (0.4 + 0.6 * r2), ease((u - 0.6) / 0.35)) * (moving ? 1 : 0.5); if (F.u >= 1) { F.u = -1; F.y = y1; F.a = 0; this.down(i, F, r2); }
      } else { F.y = gy(F.x, F.z); const v = moving ? clamp((p / duty - 0.7) / 0.3, 0, 1) : 0; F.a = 34 * v ** 1.6 * (0.4 + 0.6 * r2); if (this.brace) { F.x += (t.x - F.x) * min(1, dt * 6); F.z += (t.z - F.z) * min(1, dt * 6); } }
      F.p = p;
    }
  }
  down(i, F, k) { this.steps.push([i, F.x, F.y, F.z, k]); if (this.steps.length > 8) this.steps.shift(); }      // who asks (dust, a sound) takes them out again
  // ---- all his bones, in his own frame
  bones(frame) {
    if (this.key === frame && this.M) return this.M; this.key = frame; const B = this.B, s = B.baseScale || 1, M = this.M || (this.M = Array.from({ length: NB }, () => new THREE.Matrix4())), c = this.c, ad = this.add || {}, g = (k) => c[k][0] + (ad[k] || 0), yaw = B.yaw3 || 0, C = cos(yaw), Q = sin(yaw), at = B.feet || _c.set(0, 0, 0);
    // the whole of him: about his middle, or about his hips when he rears, or down on his side
    const pv = _b.copy(MID); if (this.upK > 0) pv.lerp(_n.set(0, 84, -56), this.upK); turnAt(M[0], null, pv, g('bp'), g('by'), g('br')); M[0].elements[13] += g('h') + (this.lie ? 0 : 0); M[0].elements[14] += g('z');
    turnAt(M[1], M[0], WAIST, g('hp'), g('hy'), g('hr')); turnAt(M[2], M[0], WAIST, g('cp'), g('cy'), g('cr')); turnAt(M[20], M[2], NECK, g('np'), g('ny'), g('dr') * 0.35); turnAt(M[3], M[20], HEAD, g('dp') - (g('np') + g('cp') + g('bp')) * 0.52, g('dy'), g('dr') * 0.65 - g('br') * 0.6); turnAt(M[4], M[3], JAW, clamp(g('jaw'), -12, 46), 0, 0);
    for (let e = 0; e < 2; e++) turnAt(M[5 + e], M[3], EAR[e], g('ear'), 0, (e ? 1 : -1) * (clamp(-g('ear'), 0, 40) * 0.5 - 6) + g('eo')); const T = this.tl; turnAt(M[19], M[1], TAIL[0], T[1][0] - g('hp') * 0.5, T[0][0] * 0.6, 0); turnAt(M[21], M[19], TAIL[1], T[3][0] * 0.45, T[2][0] * 0.55, 0); turnAt(M[22], M[21], TAIL[2], T[3][0] * 0.5, T[2][0] * 0.65, 0);
    for (let i = 0; i < 4; i++) {
      const L = LEGS[i], F = this.F[i], a = _c.copy(L.r[0]).applyMatrix4(M[L.on]).clone(), own = max(this.airK, i < 2 ? this.upK : 0, i === 0 ? this.paw || 0 : 0, i > 1 ? this.kickK || 0 : 0), dx = (F.x - at.x) / s, dz = (F.z - at.z) / s; let x = dx * C - dz * Q, y = (F.y - at.y) / s, z = dx * Q + dz * C, an = F.a; if (this.lie) { x = mix(x, L.r[3].x * 0.7, this.lie); z = mix(z, L.r[3].z * 1.1, this.lie); }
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

