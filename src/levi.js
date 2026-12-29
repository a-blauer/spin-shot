// (NOTES 505) The Leviathan's body: how it lies along the way it has come, how it goes on its four legs over floors, up pillars and under vaults, and how it
// holds its head, its gills and its tail. Nothing here knows of the fight (leviathan.js), which moves it and says what it does to anybody.
//   Its measures are its own (tools/blender/beh_levi.py, levi_rig.js), Z of them to one of the world's. Its middle line is carried H0 over whatever it stands on.
//   go(p, up): its neck is here now, and that is away from what it stands on. The rest comes after it, along the same way.
//   L: how it holds itself, each followed by a spring:  yw pt rl its head turned aside, up, rolled   rise its breast lifted off   jaw 0..1   gf gills 0 laid back .. 1 stood up   low its belly to the floor 0..1
//      ty tp its tail aside, up (at its tip)   tz how fast the tail follows (hz)   tuck its legs laid along it 0..1   hz how fast all of it follows   wag how much it wags as it goes
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { loadRig, Rigged } from './rigged.js';
import { frame, ik, pair } from './limbs.js';
import { BONES, BIND, P } from './levi_rig.js';

export const Z = 1.1, H0 = -P.FLOOR * Z, LONG = 4090 * Z, HEAD = 830 * Z;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M4 = () => new THREE.Matrix4(), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const BI = Object.fromEntries(BONES.map((b, i) => [b, i])), BM = BIND.map((a) => M4().makeBasis(V3(a[0], a[1], a[2]), V3(a[3], a[4], a[5]), V3(a[6], a[7], a[8])).setPosition(a[9], a[10], a[11])), rel = (p, c) => BM[BI[p]].clone().invert().multiply(BM[BI[c]]);
const HD = P.HZ.map((z) => -z), NH = HD.length, HN = ['head', ...Array.from({ length: 9 }, (_, i) => 's' + i), ...Array.from({ length: 8 }, (_, i) => 't' + i)], HI = HN.map((n) => BI[n]), GAP = 26;
const YW = [0.27, 0.25, 0.20, 0.16, 0.12], PW = [0.34, 0.30, 0.18, 0.10, 0.08], RISE = [-0.52, -0.40, -0.10, 0.20, 0.42, 0.40], NF = 6;      // how a turn of its head, and the lifting of its breast, are shared out from its head back to its fifth joint
const prof = (d) => { const T = P.prof, z = -d; let i = 0; while (i < T.length - 2 && z < T[i + 1][0]) i++; const a = T[i], b = T[i + 1], t = clamp((a[0] - z) / (a[0] - b[0]), 0, 1); return [lerp(a[1], b[1], t), (lerp(a[2], b[2], t) + lerp(a[3], b[3], t)) / 2]; };
const RAD = HD.map((d, i) => (i ? (prof(d)[0] + prof(d)[1]) / 2 : 200) * Z);
const LEGS = [['FR', 1, 'F'], ['FL', -1, 'F'], ['BR', 1, 'B'], ['BL', -1, 'B']].map(([n, e, q], i) => {
  const g = P.legs[q], o = (a) => V3(a[0] * e, a[1], a[2]), h = o(g.h), k = o(g.k), a = o(g.a), par = q === 'F' ? 's1' : 's8', inv = BM[BI[par]].clone().invert(), hb = BM[BI['h' + n]];
  return { i, n, e, q, par, hip: h.clone().applyMatrix4(inv), foot: V3(a.x, P.FLOOR, a.z).applyMatrix4(inv), L1: h.distanceTo(k), L2: k.distanceTo(a), an: a.y - P.FLOOR, pole: V3().setFromMatrixColumn(BM[BI['l' + n]], 2), way: V3().setFromMatrixColumn(hb, 1), fr: [0, 1, 2, 3].map((j) => [BI[`f${n}${j}`], rel('h' + n, `f${n}${j}`)]), b: ['u', 'l', 'h'].map((c) => BI[c + n]) };
});
const GILLS = [['R', 1], ['L', -1]].flatMap(([s, e]) => [0, 1, 2].map((k) => ({ s, e, k, a: BI[`g${s}${k}a`], b: BI[`g${s}${k}b`], ra: rel('head', `g${s}${k}a`), rb: rel(`g${s}${k}a`, `g${s}${k}b`), L: P.gillL[k] })));
const JR = rel('head', 'jaw'), CR = rel('s0', 'collar'), BR = rel('collar', 'bell');
const _a = V3(), _b = V3(), _c = V3(), _x = V3(), _y = V3(), _z = V3(), _m = M4(), _n = M4(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _s = V3(), UP = V3(0, 1, 0);
const basis = (m, p, up, f, k = Z) => { _z.copy(f).normalize(); _y.copy(up).addScaledVector(_z, -up.dot(_z)); if (_y.lengthSq() < 1e-6) _y.set(_z.y, _z.z, _z.x).addScaledVector(_z, -(_z.y * _z.x + _z.z * _z.y + _z.x * _z.z)); _y.normalize(); _x.crossVectors(_y, _z); m.makeBasis(_x, _y, _z); if (k !== 1) m.scale(_s.set(k, k, k)); return m.setPosition(p); };

export class Levi {
  // ground(p, up): where a foot finds hold near p for a body whose up is that way: { p, n }
  constructor(par, { ground = null, step = null } = {}) {
    this.par = par; this.ground = ground || ((p) => ({ p: V3(p.x, 0, p.z), n: UP })); this.onStep = step; this.T = []; this.N = []; this.at = V3(0, H0, 0); this.up = V3(0, 1, 0); this.f = V3(0, 0, 1); this.back = 0; this.spr = {}; this.v = 0; this.phase = 0; this.time = 0;
    this.L = { yw: 0, pt: 0, rl: 0, rise: 0, jaw: 0.05, gf: 0.7, low: 0, ty: 0, tp: 0, tz: 1.2, tuck: 0, hz: 1.1, wag: 1, dang: 0 }; this.R = BONES.map(M4); this.F = HN.map(M4); this.G = HN.map(M4); this.crust = Array(8).fill(1); this.hands = [null, null]; this.look = null; this.glow = 0; this.eyes = 1; this.flinch = 0; this.shiver = 0; this.gone = false; this.fat = null;
    this.legs = LEGS.map((D) => ({ D, p: null, n: V3(0, 1, 0), from: V3(), fn: V3(0, 1, 0), to: V3(), tn: V3(0, 1, 0), t: 1, dur: 0.2, d: V3(0, 0, 1), k: V3(), an: V3(), h: V3() })); this.lag = V3(); this.bellS = { x: 0, z: 0, vx: 0, vz: 0 };
    loadRig('levi').then((D) => { if (!D || this.gone) return; this.dress(D); });
  }
  dress(D) {
    const R = (this.rig = new Rigged(D)); R.bind(BM); R.mesh.material.side = THREE.DoubleSide; this.par.add(R.mesh); this.lit = [];
    // the filaments of its gills, and its eyes and pits, are drawn in a light of their own: marked by what they are made of (beh_levi.py: 18, 19)
    const main = [], A = [[], []]; for (let i = 0; i < D.idx.length; i += 3) { const m = Math.floor(D.tx[D.idx[i] * 4 + 2] / 256); (m >= 18 ? A[m - 18] : main).push(D.idx[i], D.idx[i + 1], D.idx[i + 2]); } R.geo.setIndex(main);
    A.forEach((L, i) => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, R.geo.attributes[k]); g.setIndex(L); g.boundingSphere = new THREE.Sphere(V3(), 1e6); const q = new THREE.Mesh(g, toonMaterial({ vcol: true, double: true, rim: !i, glow: i ? 0.9 : 0.02 })); q.frustumCulled = false; q.matrixAutoUpdate = false; if (i) q.userData.noShadow = true; this.par.add(q); this.lit.push(q); }); this.dressed = true; this.show(this.shown !== false);
  }
  show(v) { this.shown = v; if (this.rig) { this.rig.mesh.visible = v; for (const q of this.lit) q.visible = v; } }
  off() { this.gone = true; if (this.rig) { this.rig.mesh.removeFromParent(); for (const q of this.lit) { q.removeFromParent(); q.geometry.dispose(); q.material.dispose(); } this.rig.dispose(); this.rig = null; } }
  sp(k, want, hz, dt, damp = 0.78) { const S = this.spr[k] || (this.spr[k] = { x: want, v: 0 }), w = hz * TAU; let n = Math.max(1, Math.min(4, Math.ceil(dt / 0.012))); const h = dt / n; while (n-- > 0) { S.v += (w * w * (want - S.x) - 2 * damp * w * S.v) * h; S.x += S.v * h; } return S.x; }

  // ---------------------------------------------------------------- the way it has come
  // way(u): [where its neck is, which way is up there] at u; it is laid along it from u0 back
  lay(way, u0, du) { this.T = []; this.N = []; const [p0, n0] = way(u0); let q = p0.clone(), l = 0; for (let i = 1; i < 2000 && l < LONG + 900; i++) { const [p, n] = way(u0 - du * i); l += p.distanceTo(q); q = p.clone(); this.T.push(q); this.N.push(n.clone()); } this.at.copy(p0); this.up.copy(n0); this.f.copy(p0).sub(this.T[0]).normalize(); for (const S of this.legs) S.p = null; this.back = 0; }
  go(p, up) { const d = p.distanceTo(this.at); if (d < 0.01) { this.up.copy(up).normalize(); return; } this.f.copy(p).sub(this.at).normalize(); if (!this.T.length || this.T[0].distanceTo(this.at) > GAP) { this.T.unshift(this.at.clone()); this.N.unshift(this.up.clone()); if (this.T.length > (LONG + 1600) / GAP) { this.T.pop(); this.N.pop(); } } this.at.copy(p); this.up.copy(up).normalize(); this.phase += d; this.ran = (this.ran || 0) + d; }
  // the frames of all its handles, straight off that way
  thread() {
    const T = this.T, N = this.N, m = T.length; let i = -1, l = -this.back, a = this.at, an = this.up, b = T[0] || this.at, bn = N[0] || this.up, e = a.distanceTo(b);      // (back: so far has it drawn itself in along its own way)
    for (let k = 0; k < NH; k++) { const d = HD[k] * Z; while (l + e < d && i < m - 2) { l += e; i++; a = T[i]; an = N[i]; b = T[i + 1]; bn = N[i + 1]; e = a.distanceTo(b); }
      const t = e > 0 ? (d - l) / e : 0; _a.copy(a).lerp(b, t); _b.copy(an).lerp(bn, clamp(t, 0, 1)); const A = i - 7 < 0 ? this.at : T[i - 7], C = T[Math.min(m - 1, i + 8)] || b; _c.copy(A).sub(C); if (_c.lengthSq() < 1) _c.copy(this.f); basis(this.F[k], _a, _b, _c); }
  }

  // ---------------------------------------------------------------- every frame
  tick(dt, time) {
    this.time = time; const L = this.L, hz = L.hz, moved = this.ran || 0; this.ran = 0; this.v += ((dt > 0 ? moved / dt : 0) - this.v) * Math.min(1, dt * 9); const low = this.sp('low', L.low, hz, dt), tuck = this.sp('tuck', L.tuck, 2.2, dt), yw = this.sp('yw', L.yw, hz, dt), pt = this.sp('pt', L.pt, hz, dt), rl = this.sp('rl', L.rl, hz, dt), rise = this.sp('rise', L.rise, hz * 0.9, dt), F = this.F, G = this.G; this.rise = rise; this.tk = tuck; this.dn = this.sp('dang', L.dang, 2, dt, 1); this.flinch = Math.max(0, this.flinch - dt * 4);
    this.thread(); const br = Math.sin(time * 1.15), am = clamp(this.v / 900, 0, 1) * 62 * Z * L.wag * (1 - 0.6 * tuck), ph = this.phase / (430 * Z) * Math.PI;
    for (let k = 0; k < NH; k++) { const m = F[k], w = k < 2 ? 0.25 * k : k > 11 ? 1.2 + 0.18 * (k - 11) : 1, o = am * w * Math.sin(ph - k * 0.62), y = -low * (H0 - 285 * Z) * (k > 11 ? Math.max(0.2, 1 - 0.1 * (k - 11)) : 1) + (k && k < 10 ? br * 5 : 0) + (this.shiver ? (Math.random() - 0.5) * this.shiver : 0); m.elements[12] += (m.elements[0] * o + m.elements[4] * y) / Z; m.elements[13] += (m.elements[1] * o + m.elements[5] * y) / Z; m.elements[14] += (m.elements[2] * o + m.elements[6] * y) / Z; }
    // its fore part: from the fifth joint forward each on the one behind it
    for (let k = NH - 1; k >= NF; k--) G[k].copy(F[k]);
    for (let k = NF - 1; k >= 0; k--) { const ny = YW[k] || 0, np = PW[k] || 0; _n.copy(F[k + 1]).invert().multiply(F[k]); _e.set(-(pt * np + rise * RISE[k] + (k === 0 ? 0.03 * this.flinch + 0.42 * (this.jw || 0) : k === 1 ? 0.10 * (this.jw || 0) : 0)), yw * ny + 0.012 * Math.sin(time * 0.9 + k), rl * (k < 3 ? 0.36 : 0)); G[k].copy(G[k + 1]).multiply(_m.makeRotationFromEuler(_e)).multiply(_n); }
    // its tail: the same the other way, each joint a little later than the one before it, so that it cracks
    { const ty = [], tp = []; for (let j = 0; j < 8; j++) { const w = 0.07 + 0.016 * j, f = L.tz * (1.25 - 0.075 * j); ty[j] = this.sp('ty' + j, L.ty * w, f, dt, 0.62); tp[j] = this.sp('tp' + j, L.tp * w, f, dt, 0.62); } for (let j = 0; j < 8; j++) { const k = 10 + j; _n.copy(F[k - 1]).invert().multiply(F[k]); _e.set(tp[j], ty[j] + 0.02 * Math.sin(time * 0.8 - j * 0.6) * (1 - clamp(this.v / 300, 0, 1)), 0); G[k].copy(G[k - 1]).multiply(_m.makeRotationFromEuler(_e)).multiply(_n); } }
    if (this.fat) for (let k = 1; k < NH; k++) { const s = this.fat(k); if (s !== 1) G[k].scale(_s.set(s, s, 1)); }
    const M = this.R; for (let k = 0; k < NH; k++) M[HI[k]].copy(G[k]); this.head = G[0];
    this.mouth(dt, time); this.walk(dt, time, tuck); this.hang(dt); for (let i = 1; i < 9; i++) { const m = M[BI['k' + i]].copy(G[i + 1]), s = this.crust[i - 1]; if (s !== 1) m.scale(_s.set(Math.max(s, 1e-4), Math.max(s, 1e-4), Math.max(s, 1e-4))); }
    if (this.rig && this.shown !== false) { this.rig.pose(M); this.lit[0].material.uniforms.uGlow.value = 0.02 + 0.75 * this.glow + 0.5 * this.flinch; this.lit[1].material.uniforms.uGlow.value = 0.34 * this.eyes; }
  }
  mouth(dt, time) {
    const L = this.L, M = this.R, H = this.G[0], jw = (this.jw = Math.max(0, this.sp('jaw', L.jaw + 0.012 * Math.sin(time * 1.15), 3.2, dt, 0.62))); M[BI.jaw].copy(H).multiply(JR).multiply(_m.makeRotationX(jw * 0.98));
    // the gills: laid back or stood up, all six of them twitching each in its own time, and trailing after the head
    const v = _a.setFromMatrixPosition(H), d = _b.copy(v).sub(this.lag); this.lag.lerp(v, Math.min(1, dt * 7)); _q.setFromRotationMatrix(_m.copy(H).scale(_s.set(1 / Z, 1 / Z, 1 / Z))).invert(); d.applyQuaternion(_q).multiplyScalar(1 / (420 * Z)); const dx = clamp(d.x, -0.9, 0.9), dy = clamp(d.y, -0.9, 0.9), dz = clamp(d.z, -0.4, 1);
    for (const g of GILLS) { const q = this.sp('g' + g.s + g.k, L.gf + 0.05 * Math.sin(time * (1.1 + 0.23 * g.k) + g.e * 1.3 + g.k * 2) + 0.10 * Math.max(0, Math.sin(time * 0.53 + g.k * 2.1 + g.e)) ** 9, 1.7 - 0.14 * g.k, dt, 0.5), fold = lerp(-0.92, 0.26, clamp(q, -0.1, 1.4)) - 0.75 * dz, s = 0.35 * dx * g.e;
      M[g.a].copy(H).multiply(g.ra).multiply(_m.makeRotationFromEuler(_e.set(fold - 0.4 * dy * (g.k === 0 ? 1 : 0.4), 0, s + 0.04 * Math.sin(time * 1.4 + g.k * 1.7 + g.e), 'YXZ'))); M[g.b].copy(M[g.a]).multiply(g.rb).multiply(_m.makeRotationFromEuler(_e.set(fold * 0.45 - 0.5 * dz + 0.07 * Math.sin(time * 1.9 + g.k * 1.3 + g.e * 0.6), 0, s * 1.2, 'YXZ'))); }
  }
  // the collar, and the bell under it
  hang(dt) {
    const M = this.R, C = M[BI.collar].copy(this.G[1]).multiply(CR), B = this.bellS; _q.setFromRotationMatrix(_m.copy(C).scale(_s.set(1 / Z, 1 / Z, 1 / Z))); const down = _a.set(0, -1, 0).applyQuaternion(_r.copy(_q).invert()), wx = Math.atan2(-down.z, -down.y), wz = Math.atan2(down.x, -down.y); const h = Math.min(dt, 0.03); B.vx += ((wx - B.x) * 60 - B.vx * 2.2) * h; B.vz += ((wz - B.z) * 60 - B.vz * 2.2) * h; B.x = clamp(B.x + B.vx * h, -1.7, 1.7); B.z = clamp(B.z + B.vz * h, -1.7, 1.7);
    M[BI.bell].copy(C).multiply(BR).multiply(_m.makeRotationFromEuler(_e.set(-B.x, 0, B.z, 'YXZ')));
  }
  // ---------------------------------------------------------------- its legs: a foot stays where it was put until the body has gone too far from it
  walk(dt, time, tuck) {
    const M = this.R, fast = clamp(this.v / 1500, 0, 1), REACH = 250 * Z * (1 + 0.5 * fast), S = this.legs;
    for (const q of S) {
      const D = q.D, B = this.G[D.par === 's1' ? 2 : 9], h = q.h.copy(D.hip).applyMatrix4(B), want = this.hands[D.i] || null, up = _y.setFromMatrixColumn(B, 1).normalize().clone(), fw = _z.setFromMatrixColumn(B, 2).normalize().clone(), sd = _x.setFromMatrixColumn(B, 0).normalize().clone();
      const home = _a.copy(D.foot).applyMatrix4(B).clone(); if (this.rise > 0.01 && D.q === 'F') home.copy(D.foot).applyMatrix4(this.F[2]); const gr = this.ground(home, up); let P_ = gr.p, N_ = gr.n, face = _b.copy(D.way).transformDirection(B).clone();
      if (!q.p) { q.p = P_.clone(); q.n.copy(N_); q.d.copy(face); q.t = 1; }
      const lift = D.q === 'F' ? Math.max(this.rise > 0.3 ? ss((this.rise - 0.3) / 0.4) : 0, this.dn) : 0, free = Math.max(want ? want.k : 0, lift, tuck);
      if (free < 0.5) {
        const off = q.p.distanceTo(P_), mate = S[D.i ^ 3], partner = S[D.i ^ 1]; if (q.t >= 1 && (off > REACH || (off > 60 * Z && this.v < 40 && !((q.idle = (q.idle || 0) + dt) < 0.5))) && (partner.t >= 1 || off > REACH * 1.9)) { void mate; q.idle = 0; q.from.copy(q.p); q.fn.copy(q.n); q.t = 0; q.dur = lerp(0.26, 0.13, fast); const ld = clamp(this.v * q.dur * 0.75, 0, 330 * Z) + (this.v > 60 ? 90 * Z : 0), g2 = this.ground(_c.copy(home).addScaledVector(fw, ld), up); q.to.copy(g2.p); q.tn.copy(g2.n); }
        if (q.t < 1) { q.t = Math.min(1, q.t + dt / q.dur); const u = ss(q.t); q.p.lerpVectors(q.from, q.to, u); q.n.lerpVectors(q.fn, q.tn, u).normalize(); q.p.addScaledVector(q.n, Math.sin(q.t * Math.PI) * 150 * Z); if (q.t >= 1) { q.p.copy(q.to); q.n.copy(q.tn); if (this.onStep) this.onStep(q.p, q.n, D.i, this.v); } }
        q.d.lerp(face, Math.min(1, dt * 8)).normalize(); q.free = 0;
      } else { q.t = 1; q.free = 1; }
      // where the hand is after all: on the ground, held up before it, laid along its side, or where a move wants it
      const p = _c.copy(q.p).clone(), n = q.n.clone(), d = q.d.clone(); let cu = 0.0, sp = 0;
      if (q.free) q.p.lerp(P_, Math.min(1, dt * 6)); else if (q.t < 1) cu = -0.25 * Math.sin(q.t * Math.PI);
      if (lift > 0) { const a = V3(D.e * 330, -330 + 40 * Math.sin(time * 1.7 + D.e), 250).applyMatrix4(this.G[2]); p.lerp(a, lift); n.lerp(_a.copy(fw).multiplyScalar(0.9).addScaledVector(up, 0.4), lift).normalize(); d.lerp(_a.copy(up).multiplyScalar(-0.8).addScaledVector(fw, 0.5), lift).normalize(); cu = lerp(cu, 0.5, lift); }
      if (tuck > 0.01) { const a = V3(D.e * (D.q === 'F' ? 330 : 270), -190, D.q === 'F' ? -520 : -470).applyMatrix4(B); p.lerp(a, tuck); n.lerp(_a.copy(sd).multiplyScalar(D.e), tuck).normalize(); d.lerp(_a.copy(fw).multiplyScalar(-1), tuck).normalize(); cu = lerp(cu, 0.25, tuck); }
      if (want) { p.lerp(want.p, want.k); if (want.n) n.lerp(want.n, want.k).normalize(); if (want.d) d.lerp(want.d, want.k).normalize(); cu = lerp(cu, want.cu ?? 0, want.k); sp = (want.sp ?? 0) * want.k; }
      d.addScaledVector(n, -d.dot(n)).normalize(); const an = _a.copy(p).addScaledVector(n, D.an * Z).clone(), pole = _b.copy(D.pole).transformDirection(B).clone(), [k, en, bn] = ik(h, an, D.L1 * Z, D.L2 * Z, pole); q.k.copy(k); q.an.copy(en); q.at = (q.at || V3()).copy(en).addScaledVector(n, -D.an * Z);
      pair(M[D.b[0]], M[D.b[1]], h, k, en, bn); M[D.b[0]].scale(_s.set(Z, Z, Z)); M[D.b[1]].scale(_s.set(Z, Z, Z)); _x.crossVectors(d, n); M[D.b[2]].makeBasis(_x, d, n).scale(_s.set(Z, Z, Z)).setPosition(en);
      D.fr.forEach(([b, r], j) => { M[b].copy(M[D.b[2]]).multiply(r).multiply(_m.makeRotationFromEuler(_e.set(-cu * (1 + 0.08 * j), 0, sp * (j - 1.5) * -D.e * 0.16, 'YXZ'))); });
    }
  }

  // ---------------------------------------------------------------- places on it
  on(b, x = 0, y = 0, z = 0) { return V3(x, y, z).applyMatrix4(this.R[BI[b]]); }
  snout(z = 820, y = 0) { return V3(0, y, z).applyMatrix4(this.G[0]); }
  maw() { return V3(0, -40, 520).applyMatrix4(this.G[0]); }
  mid(k) { return V3().setFromMatrixPosition(this.G[k]); }
  fwd(k = 0) { return V3().setFromMatrixColumn(this.G[k], 2).normalize(); }
  // what of it can be touched: f(from, to, how thick, what it is)
  form(f) {
    const G = this.G, A = V3(), B = V3(); A.set(0, 20, 60).applyMatrix4(G[0]); B.set(0, 14, 640).applyMatrix4(G[0]); f(A, B, 215 * Z, 'Head'); if (this.jw > 0.2) { A.set(0, -60, 60).applyMatrix4(this.R[BI.jaw]); B.set(0, -80, 560).applyMatrix4(this.R[BI.jaw]); f(A, B, 150 * Z, 'Head'); }
    for (let k = 0; k < NH - 1; k++) { A.setFromMatrixPosition(G[k]); B.setFromMatrixPosition(G[k + 1]); f(A, B, (RAD[k] + RAD[k + 1]) / 2 * 0.97, k > 9 ? 'Tail' : 'Body'); }
    for (const g of GILLS) { A.setFromMatrixPosition(this.R[g.a]); B.set(0, g.L * 0.56, 0).applyMatrix4(this.R[g.b]); f(A, B, 118 * Z, 'Gill'); }
    for (const q of this.legs) { f(q.h, q.k, 104 * Z, 'Leg'); f(q.k, q.an, 80 * Z, 'Leg'); }
  }
}
