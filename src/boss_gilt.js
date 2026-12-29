// (NOTES 507) The Gilded King: he came to rob the dragon and turned to gold, crown and boots and all, and he has not let go of it since. He is cracked through at every joint,
// and what holds him together is the Blight. Here is his body and how he moves it (what he does with it is boss_gilt_ai.js).
//
// He is stiff parts, not skin (tools/blender/beh_gilt.py -> public/beh_gilt.json): one to a bone, and fourteen pieces of gold that come off him one by one.
// Lengths are his own, 2.7 units each, in the frame of E.feet(): x to his left, y up, z ahead; 212 from his soles to the cross on his crown. What he does, position by position,
// and what the channels are: giltposes.js. How he walks: giltwalk.js.
import * as THREE from 'three';
import { stone, stoneMat } from './stone.js';
import { addBlight, madeHere } from './blight.js';
import { V3, clamp, lerp, fresh } from './bosskit.js';
import { Alive } from './alive.js';
import { Sure } from './limbs.js';
import { Gait, Loose } from './giltwalk.js';
import { A, REST, MOOD, CH, FEET, EASE } from './giltposes.js';

const D2R = Math.PI / 180, M4 = () => new THREE.Matrix4(); export const S3 = 2.7, HEAD = 150, PLATES = 14;
const BONES = ['hips', 'chest', 'head', 'hat', 'upa', 'loa', 'upb', 'lob', 'tha', 'sha', 'fta', 'thb', 'shb', 'ftb', 'mal', 'stool', 'sprout'], BI = Object.fromEntries(BONES.map((b, i) => [b, i])), PV = { hips: [0, 58, 0], chest: [0, 72, 0], head: [0, 112, 1], hat: [0, 147, 2] };
const ON = ['chest', 'chest', 'chest', 'hips', 'hips', 'head', 'chest', 'chest', 'upa', 'upb', 'lob', 'loa', 'chest', 'chest'];           // what each piece of gold lies on
const _e = new THREE.Euler(), _m = M4(), _n = M4(), _x = V3(), _y = V3(), _z = V3(), _p = V3(), rot = (o, p, y, r) => o.makeRotationFromEuler(_e.set(p * D2R, y * D2R, r * D2R, 'YXZ'));
// a part turned about its own joint c (where that is at rest), the joint now at p, its own up along y and its front along z
const stood = (o, y, z, c, p) => { _y.copy(y).normalize(); _z.copy(z).addScaledVector(_y, -z.dot(_y)); if (_z.lengthSq() < 1e-5) _z.set(_y.z, _y.x, _y.y).addScaledVector(_y, -(_y.z * _y.x + _y.x * _y.y + _y.y * _y.z)); _z.normalize(); return o.makeBasis(_x.crossVectors(_y, _z), _y, _z).setPosition(p).multiply(_n.makeTranslation(-c.x, -c.y, -c.z)); };
function limb(s0, t, a, b, pole, K = null, C = null, dt = 0, v = undefined) { if (K && dt > 0) t = K.at(V3().copy(t), C, dt, a + b, v); const d = V3().copy(t).sub(s0), l0 = d.length() || 1, L = clamp(l0, Math.abs(a - b) + 1, a + b - 0.2); d.divideScalar(l0); if (K && dt > 0) K.aim(d, C, dt); const n = V3().copy(pole).addScaledVector(d, -pole.dot(d)); if (n.lengthSq() < 1e-4) n.set(d.y, d.z, d.x).addScaledVector(d, -(d.y * d.x + d.z * d.y + d.x * d.z)); n.normalize(); if (K && dt > 0) K.way(n, d, C, dt); const c = (a * a + L * L - b * b) / (2 * a * L), q = Math.sqrt(Math.max(0, 1 - c * c)); return [V3().copy(s0).addScaledVector(d, a * c).addScaledVector(n, a * q), V3().copy(s0).addScaledVector(d, L), n]; }
// a joint under his robe or his collar goes a little way towards what the limb reaches for, when that is too far: at most `most`
const give = (j, to, L, most) => { const d = V3().copy(to).sub(j), l = d.length(); if (l > L) j.addScaledVector(d, Math.min(l - L, most) / l); return j; }, _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion();
const SH = [V3(-39, 100, 1), V3(39, 100, 1)], EL = [V3(-40, 73, 1), V3(40, 73, 1)], HP = [V3(-17, 56, 0), V3(17, 56, 0)], KN = [V3(-17, 34, 0), V3(17, 34, 0)], AN = [V3(-17, 12, 0), V3(17, 12, 0)], ZERO = V3();

export class Gilded {
  // B: whoever has him: { time, hurtT, feet, yaw3 }
  constructor(B) { this.B = B; this.isGilt = true; this.Q = { swing: { cut1: [0.55, 0.86], cut2: [0.27, 0.6], slam: [0.55, 0.68], hurl: [0.4, 1.25], stroke: [0.5, 0.78], breach: [0, 1] }, tip: [168, 70] }; this.cur = {}; for (const c of CH) this.cur[c] = REST[c].slice(); this.from = null; this.n = ''; this.t = 0; this.mix = 1; this.turn = 0.46; this.bm = BONES.map(() => M4()); this.pm = Array.from({ length: PLATES }, () => M4()); this.off = new Set(); this.gait = new Gait(S3); this.crown = new Loose(2.7, 0.16, 15); this.mood = 0; this.bare = 0; this.sits = false; this.mal = true; this.look = null; this.malW = null;   /* his hammer, when it is out of his hands: where it is in the world (kingworks.js) */ this.ready = false; this.span = 900; this.jig = 0; this.lk = 0; this.stepped = null;
    // (NOTES 555) his eyes stay on you through his blows as well, and all that gold comes after him
    this.alive = new Alive({ bd: [3.8, 0.56, 1.4, 6], tr: [3.8, 0.55, 1.4], hd: [3, 0.5, 1.1] }, { h: 126, z: 12, yaw: 74, up: 26, down: 36, f: 2.4, off: { dive: 0, swim: 0, breach: 0.2, rise: 0.6, gives: 0, off: 0.3, roar: 0.3, bald: 0.2, enter: 0, still: 0, sit: 0, die: 0 } }); }
  set(act) { const n = act ? act.n : ''; if (fresh(this, act)) { this.from = {}; for (const c of CH) this.from[c] = this.cur[c].slice(); this.from.bd[4] -= 360 * Math.round(this.from.bd[4] / 360); this.from.ml[3] -= 360 * Math.round(this.from.ml[3] / 360); this.mix = 0; this.n = n; } this.t = act ? act.t : 0; const t = this.t; if (n === 'hurl') this.mal = t < 1.24; else if (n === 'fetch') this.mal = t >= 0.8; else if (n) this.mal = true; }
  // on his way, or standing: what is under everything else he does
  base(c) {
    const f = FEET[c], g = this.gait; if (f !== undefined) return g.cur[f].slice(); const m = clamp(this.mood, 0, 2), i = Math.min(1, Math.floor(m)), a = MOOD[i][c], b = MOOD[i + 1][c], S = a.map((v, q) => lerp(v, b[q], m - i)); if (c === 'gr' || c === 'mf') return S;
    const T = this.B.time || 0, k = g.k, j = g.j, o = 1 - j, side = g.side * j, dip = g.dip * j, tu = g.turn * j, late = Math.cos(2 * (g.ph - 1.12 * Math.PI)) * j, br = Math.sin(T * 1.9) * o, sway = Math.sin(T * 0.66) * (1.25 - 0.25 * Math.sin(T * 0.66) ** 2) * o, low = Math.max(0, m - 1);
    if (c === 'bd') { S[0] += 6.2 * side + 3.4 * sway; S[1] += -3.4 * j - 3.1 * dip + 0.6 * br; S[3] += 3 * k + 1.2 * dip; S[4] += 10 * tu; S[5] += -6.6 * side - 2.0 * sway; }
    else if (c === 'tr') { S[0] += 2 * k + 2.4 * late + 1.5 * br; S[1] += -(18 - 5 * m) * tu; S[2] += 3.4 * side + 1.4 * sway; }
    else if (c === 'hd') { S[0] += -3 * k - 3.4 * late - 1.2 * br; S[1] += (8 - 4 * m) * tu; S[2] += 2.6 * side + 0.5 * sway; }
    else if (c === 'ml') { if (m < 1.02) { S[1] += -1.4 * late + 0.8 * br; S[3] += 3 * tu; S[4] += (3.6 * late + 2.0 * side) * (1 - 0.4 * m); } if (low > 0) { const h = S[1] - 3.4 * j - 3.1 * dip - 6 * low; S[4] = lerp(S[4], -Math.asin(clamp((h - 21) / 170, -0.5, 0.6)) / D2R - (7 + 3 * k + 1.2 * dip) * 0.97, low); S[3] += 5 * tu * low; } }
    else if (c === 'hb') { S[0] += -7 * Math.max(0, tu) + 2 * k; S[1] += 4 * Math.abs(tu) + 0.8 * br; S[2] += (22 + 4 * low) * tu; }
    return S;
  }
  // does the movement he is in say where this foot is?
  own(c) { const K = A[this.n]; if (!K) return false; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= this.t) i++; return !!(K[i][1][c] || (K[i + 1] && K[i + 1][1][c])); }
  sample(c) {
    const K = A[this.n]; if (!K) return this.base(c); const at = (k) => k[1][c] || this.base(c), t = this.t; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice();
    const T = Math.max(0.001, q[0] - p[0]), u = clamp((t - p[0]) / T, 0, 1), a = at(p), b = at(q); if (q[2]) { const w = EASE[q[2]](u); return a.map((v, j) => v + (b[j] - v) * w); }
    const o = i && !p[2] ? K[i - 1] : null, r = K[i + 2] && !K[i + 2][2] ? K[i + 2] : null, O = o && at(o), R = r && at(r), u2 = u * u, u3 = u2 * u, go = (d0, d1) => (d0 * d1 <= 0 ? 0 : Math.sign(d0) * Math.min(3 * Math.abs(d0), 3 * Math.abs(d1), Math.abs(d0 + d1) / 2));
    return a.map((v, j) => { const d = (b[j] - v) / T, m0 = O ? go((v - O[j]) / Math.max(0.001, p[0] - o[0]), d) : 0, m1 = R ? go(d, (R[j] - b[j]) / Math.max(0.001, r[0] - q[0])) : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * T * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * T * m1; });
  }
  sure(k, v, w) { const K = this.K || (this.K = {}); return K[k] || (K[k] = new Sure(v, w)); }
  tick(dt) {
    this.dts = dt;   // (NOTES 558) for the limbs: limbs.js Sure
    const B = this.B, C = this.cur, g = this.gait, F = B.feet || ZERO, y = B.yaw3 || 0; g.st = C.st; g.tick(dt, F.x, F.z, y, { tw: C.tw[0] * C.bd[4] * D2R, quick: !!A[this.n] }); this.stepped = g.down;
    this.mix = Math.min(1, this.mix + dt / 0.14); const k = EASE.s(this.mix); for (const c of CH) { const foot = FEET[c] !== undefined, own = !foot || this.own(c), S = this.sample(c); if (this.from && k < 1 && own) for (let j = 0; j < S.length; j++) S[j] = lerp(this.from[c][j], S[j], k); C[c] = S; if (foot && own) g.pin(FEET[c], S, F.x, F.z, y); }
    // what hits him rings: he shakes, stiff, and stops
    { const q = Math.max(0, B.hurtT || 0); this.jig += dt * 60; const s = Math.sin(this.jig); C.tr[2] += s * q * 3.4; C.hd[2] -= s * q * 5; C.bd[5] += s * q * 1.2; }
    // his eyes are on you, whatever the rest of him does: his head comes round, not all at once
    this.alive.springs(C, dt, this.n); if (this.n !== 'still' && this.n !== 'sit' && !this.lock && this.held_ === undefined) { this.alive.look(this, dt, [[C.bd[3], C.bd[4], C.bd[5]], C.tr], C.hd); this.lk = 0; this.hy = undefined; }
    else if (this.look && !this.lock) { const f = B.feet; if (f) { const a = Math.atan2(this.look.x - f.x, this.look.z - f.z) - y, st = this.n === 'still' || this.n === 'sit', to = clamp(Math.atan2(Math.sin(a), Math.cos(a)) / D2R, st ? -100 : -62, st ? 100 : 62); this.hy = this.hy === undefined ? to : this.hy + clamp(to - this.hy, -dt * 420, dt * 420); this.lk = Math.min(1, this.lk + dt * 5); const w = st ? 1 : EASE.s(this.lk); C.hd[1] = lerp(C.hd[1], this.hy - (st ? 0 : C.bd[4] + C.tr[1]), w); } } else { this.lk = 0; if (this.held_ !== undefined) C.hd[1] = this.held_; else this.hy = undefined; }
    // his crown is only set on: it is always a little late
    if (this.n !== 'still' && this.n !== 'sit') { C.ht[0] += this.crown.y; C.ht[1] += this.crown.x; C.ht[2] -= this.crown.z; }
    this.ready = false; this.solve(); { const h = V3(0, 150, 0).applyMatrix4(this.bm[2]), c = Math.cos(y), s = Math.sin(y), w = V3(F.x / S3 + h.x * c + h.z * s, (F.y || 0) / S3 + h.y, F.z / S3 - h.x * s + h.z * c); this.crown.tick(dt, w, 0.5); const q = this.crown; void q; }
  }
  solve() {
    if (this.ready) return; this.ready = true; const C = this.cur, m = this.bm, P = (b) => PV[b], joint = (o, par, b, r) => { const c = P(b); o.copy(par).multiply(_m.makeTranslation(c[0], c[1], c[2])).multiply(rot(_n, r[0], r[1], r[2])).multiply(_m.makeTranslation(-c[0], -c[1], -c[2])); };
    { const c = P('hips'), b = C.bd; m[0].makeTranslation(c[0] + b[0], c[1] + b[1], c[2] + b[2]).multiply(rot(_n, b[3], b[4], b[5])).multiply(_m.makeTranslation(-c[0], -c[1], -c[2])); } joint(m[1], m[0], 'chest', C.tr); joint(m[2], m[1], 'head', C.hd); joint(m[3], m[2], 'hat', [C.ht[2] || 0, 0, C.ht[1]]); if (C.ht[0]) m[3].multiply(_m.makeTranslation(0, C.ht[0], 0)); m[BI.sprout].copy(m[2]);
    // the mallet goes with his hips, or with his chest
    const M = m[BI.mal], l = C.ml, az = l[3] * D2R, el = l[4] * D2R, d = V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), z = V3(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el)); if (l[5]) z.applyAxisAngle(d, -l[5] * D2R); const y = d.clone().negate(), x = V3().crossVectors(y, z); M.makeBasis(x, y, z).setPosition(l[0] + d.x * -C.gp[0], l[1] + d.y * -C.gp[0], l[2] + d.z * -C.gp[0]); { const f = clamp(C.mf[0], 0, 1); if (f <= 0) M.premultiply(m[0]); else if (f >= 1) M.premultiply(m[1]); else { _n.copy(M).premultiply(m[1]); M.premultiply(m[0]); M.decompose(_p, _q0, _y); _n.decompose(_z, _q1, _y); M.makeRotationFromQuaternion(_q0.slerp(_q1, f)).setPosition(_p.lerp(_z, f)); } }
    // dragged behind him it lies on the gold, however his hips go up and down
    if (!A[this.n] && this.mood > 1) { const w = Math.min(1, this.mood - 1) * EASE.s(this.mix), a = V3(0, -C.gp[0], 0).applyMatrix4(M), h = V3(0, -HEAD, 0).applyMatrix4(M), L = a.distanceTo(h), dy = clamp(lerp(h.y, 19, w) - a.y, -L * 0.9, L * 0.9), k = Math.sqrt(L * L - dy * dy) / (Math.hypot(h.x - a.x, h.z - a.z) || 1), e = V3((h.x - a.x) * k, dy, (h.z - a.z) * k).divideScalar(L), y1 = e.clone().negate(), z1 = V3().setFromMatrixColumn(M, 2); z1.addScaledVector(y1, -z1.dot(y1)).normalize(); M.makeBasis(V3().crossVectors(y1, z1), y1, z1).setPosition(a.addScaledVector(e, -C.gp[0])); }
    if (this.mal === false) M.makeScale(1e-4, 1e-4, 1e-4);
    // arms: a hand on the shaft, or where it is told to be
    const ci = m[1], shaft = V3(0, 1, 0).transformDirection(M); for (const i of [0, 1]) { const on = i ? C.gr[0] : this.mal === false ? 0 : 1 - (HANDS[this.n] ? HANDS[this.n](this.t) : 0), free = V3(...(i ? C.hb : C.ha)).applyMatrix4(ci), to = V3(0, -C.gp[i], 0).applyMatrix4(M).lerp(free, 1 - on), s0 = give(SH[i].clone().applyMatrix4(ci), to, 53.4, 17), pole = V3(i ? 0.7 : -0.7, -0.45, -0.75).transformDirection(ci), [e, h] = limb(s0, to, 27, 27, pole, this.sure('a' + i), ci, this.dts, on > 0.9 ? 42 : 14), u = V3().copy(s0).sub(e), v = V3().copy(e).sub(h), f = V3(0, 0, 1).transformDirection(ci); stood(m[i ? BI.upb : BI.upa], u, this.sure('u' + i).twist(f, u, ci, this.dts), SH[i], s0); let k = V3(i ? -0.3 : 0.3, 0, 1).transformDirection(ci); if (on > 0.5) { k = shaft.clone(); if (k.dot(f) < 0) k.negate(); } stood(m[i ? BI.lob : BI.loa], v, this.sure('w' + i).twist(k, v, ci, this.dts), EL[i], e); }
    // legs: with him, or on feet of their own
    const G = C.lg[0]; for (const i of [0, 1]) { const F = i ? C.fl : C.fr, a = V3(F[0], F[1], F[2]), r = AN[i].clone().applyMatrix4(m[0]); a.lerp(r, G); const h = give(HP[i].clone().applyMatrix4(m[0]), a, 43.2, 40), f = V3(0, 0, 1).transformDirection(m[0]), [k, e, n] = limb(h, a, 22, 22, f, this.sure('l' + i), m[0], this.dts); void n; stood(m[i ? BI.thb : BI.tha], V3().copy(h).sub(k), f, HP[i], h); stood(m[i ? BI.shb : BI.sha], V3().copy(k).sub(e), f, KN[i], k); const o = m[i ? BI.ftb : BI.fta], Y = this.fy || (this.fy = [F[4], F[4]]), dy = F[4] - Y[i], most = Math.max(4, 1100 * (this.dts || 0)); Y[i] += clamp(dy - 360 * Math.round(dy / 360), -most, most); const yw = Y[i] * (i ? 1 : -1); rot(_n, -F[3], yw, 0); o.copy(_n); if (G > 0) { _m.extractRotation(m[0]); const q0 = new THREE.Quaternion().setFromRotationMatrix(o), q1 = new THREE.Quaternion().setFromRotationMatrix(_m); o.makeRotationFromQuaternion(q0.slerp(q1, G)); } o.setPosition(e).multiply(_m.makeTranslation(-AN[i].x, -AN[i].y, -AN[i].z)); }
    m[BI.stool].makeTranslation(0, 0, -4);   // what he sits on stays where it is
    for (let i = 0; i < PLATES; i++) this.pm[i].copy(m[BI[ON[i]]]);
  }
  matrix(Q, out) { const R = ROLE[Q.role]; if (!R) return false; this.solve(); out.copy(this.bm[BI[R[0]]]).multiply(_m.makeTranslation(...R[1])); if (Q.role === 'Hat' && this.bare) out.multiply(_m.makeScale(1, 0.5, 1)); return true; }
  flex() { return 0; }
  at(b, x = 0, y = 0, z = 0, root = null, out = V3()) { this.solve(); const S = SPOT[b]; out.set(x, y, z); if (S) out.add(S[1]); out.applyMatrix4(this.bm[BI[S ? S[0] : b]]); return root ? out.applyMatrix4(root) : out; }
  // where his hammer is, in his own frame
  hammer() { this.solve(); return this.bm[BI.mal]; }
  mouth(root, out) { return this.at('mouth', 0, 0, 0, root, out); }
  held(l, out) { return this.at('mal', 0, -l, 0, this.B.rootMatrix(), out); }

  // ---- what is drawn: a mesh to a bone
  dress(scene) {
    const D = (this.d = { scene, on: false }); stone('gilt').then((Q) => { if (!Q || this.d !== D) return; D.mat = stoneMat(0xffffff); D.G = Q; D.pts = Q.points; D.m = BONES.map((b) => { const q = new THREE.Mesh(Q[b], D.mat); q.matrixAutoUpdate = false; q.frustumCulled = false; q.visible = false; scene.add(q); return q; }); D.p = Array.from({ length: PLATES }, (_, i) => { const q = new THREE.Mesh(Q['pl' + i], D.mat); q.matrixAutoUpdate = false; q.frustumCulled = false; q.visible = false; scene.add(q); return q; }); }); return D;
  }
  get dressed() { return !!(this.d && this.d.m); }
  show(on) { const D = this.d; if (!D) return; D.on = on && !!D.m; if (!D.m) return; D.m.forEach((q, i) => { const b = BONES[i]; q.visible = D.on && !(this.gone && this.gone.has(b)) && (b === 'stool' ? this.sits : b === 'sprout' ? this.bare > 0.01 : b === 'hat' ? !this.bare : b === 'mal' ? this.mal !== false || !!this.malW : true); }); D.p.forEach((q, i) => { q.visible = D.on && !this.off.has(i) && !(this.gone && this.gone.has(ON[i])) && !(ON[i] === 'hat' && this.bare); }); }
  wear(scene, root, o = {}) {
    const D = this.d || this.dress(scene); if (!D.m) return false; this.solve(); D.m.forEach((q, i) => { q.matrix.multiplyMatrices(root, this.bm[i]); if (BONES[i] === 'mal' && this.malW) q.matrix.copy(this.malW); if (BONES[i] === 'sprout') { const k = this.bare; q.matrix.multiply(_m.makeTranslation(0, 141, 0)).multiply(_n.makeScale(0.6 + 0.4 * k, k, 0.6 + 0.4 * k)).multiply(_m.makeTranslation(0, -141, 0)); } q.matrixWorldNeedsUpdate = true; }); D.p.forEach((q, i) => { q.matrix.multiplyMatrices(root, this.pm[i]); q.matrixWorldNeedsUpdate = true; });
    const u = D.mat.uniforms; if (o.tint) u.uColor.value.setRGB(o.tint[0], o.tint[1], o.tint[2]); u.uGlow.value = o.flash ? 0.5 : 0; this.show(true); return true;
  }
  undress() { const D = this.d; if (!D) return; this.d = null; if (!D.m) return; for (const q of [...D.m, ...D.p]) q.removeFromParent(); D.mat.dispose(); }
}
// when his right hand has let go of the hammer, which stands by him or is on its way
const HANDS = { peg: (t) => clamp(t / 0.12, 0, 1) * clamp((1.9 - t) / 0.2, 0, 1), bald: (t) => clamp(t / 0.12, 0, 1) * clamp((1.7 - t) / 0.2, 0, 1) };
const SPOT = { mouth: ['head', V3(0, 110, 40)], eyes: ['head', V3(0, 139, 32)], hand: ['lob', V3(40, 46, 1)], handR: ['loa', V3(-40, 46, 1)], face: ['mal', V3(0, -HEAD, 58)], head: ['mal', V3(0, -HEAD, 0)], top: ['head', V3(0, 150, 0)], tip: ['hat', V3(0, 205, 0)] };
export const ownParts = () => ({ BONES, ON, BI });

// ================================================================== his body, for whatever is shot at him
const ROLE = { Body: ['chest', [0, 90, 2]], Neck: ['hips', [0, 56, 0]], Head: ['head', [0, 132, 4]], Hat: ['hat', [0, 158, -2]], ArmUpR: ['upa', [-40, 100, 1]], ArmLoR: ['loa', [-40, 73, 1]], ArmUpL: ['upb', [40, 100, 1]], ArmLoL: ['lob', [40, 73, 1]], LegFront: ['fta', [-17, 12, 0]], LegBack: ['ftb', [17, 12, 0]] };
const egg = (x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(1, 14, 10); g.scale(a, b, c); g.translate(x, y, z); return g; }, cyl = (r0, r1, a, b, x = 0, z = 0) => { const g = new THREE.CylinderGeometry(r1, r0, b - a, 12, 1); g.translate(x, (a + b) / 2, z); return g; }, bx = (w, t, d, x, y, z) => { const g = new THREE.BoxGeometry(w, t, d); g.translate(x, y, z); return g; };
const HITS = () => [['Body', [cyl(42, 34, -19, 14), cyl(34, 20, 14, 24)]], ['Neck', [cyl(47, 39, -17, 16)]], ['Head', [egg(0, 0, 0, 35, 34, 37), cyl(20, 27, -64, -18, 0, 26)]], ['Hat', [cyl(43, 38, -18, 2, 0, 0), cyl(38, 5, 2, 52, 0, -8)]], ['ArmUpR', [cyl(12, 13, -27, 4)]], ['ArmUpL', [cyl(12, 13, -27, 4)]], ['ArmLoR', [cyl(13, 11, -38, 0)]], ['ArmLoL', [cyl(13, 11, -38, 0)]], ['LegFront', [cyl(14, 13, -6, 40), bx(27, 18, 56, 0, -4, 10)]], ['LegBack', [cyl(14, 13, -6, 40), bx(27, 18, 56, 0, -4, 10)]]];
export function giltBody() { addBlight('B_Gilt', { height: 206, beast: false, lean: 0, reach: 1, parts: HITS().map(([role, geos]) => ({ role, at: ROLE[role][1], geos })) }); }
madeHere('B_Gilt', giltBody); void ZERO;
