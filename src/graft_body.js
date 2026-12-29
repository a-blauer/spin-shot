// (NOTES 470) The bodies of the two Graft Sisters: how each is put together and how she carries herself. What she does is the fight's
// (graftsisters.js). One boned skin each (tools/blender/beh_sister.py, which has the same joints); she goes on six roots, which are worked
// out here: each has a place on the ground it holds till she has gone too far from it, and then it steps.
//   who: 0 Bloom, 1 Wither. Places in her own frame are x, up, ahead, in her own measures: she was drawn twice the size she now is
//   (NOTES 476), and Z is what one of those is on the ground. at() and rel() go between the two.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { loadRig, Rigged } from './rigged.js';
import { softGlow, V3, TAU, clamp, lerp, ss, eout, ein } from './beh.js';
import { bend, frame, ik, pair } from './limbs.js';
import * as K from './props_graft.js';

export const Z = 0.36, S = 10 * Z;   // the sculpt is in tenths of her own measures
// the joints as she was sculpted
export const JS = [
  { hip: [0, 100, 0], waist: [0, 122, 0], chest: [0, 146, 1], neck: [0, 176, 3], head: [0, 196, 7], jaw: [0, 195.5, 11], crown: [0, 222, -2], hair: [17, 206, -4], sh: [33, 166, 1], el: [54, 131, 6], wr: [64, 93, 22], kn: [69, 67, 31], L1: 18, th: 11, jr: 0.42, eye: [8, 211.6, 23.2], bulb: 60 },
  { hip: [0, 106, 0], waist: [0, 130, -2], chest: [0, 160, 0], neck: [0, 192, 2], head: [0, 222, 8], jaw: [0, 224, 13], crown: [0, 250, 0], hair: [10, 238, -4], sh: [32, 184, 0], el: [59, 137, 6], wr: [70, 83, 22], kn: [75, 58, 31], L1: 25, th: 8, jr: 0.36, eye: [6.7, 239.4, 17.2], bulb: 62 },
];
const BONES = ['hip', 'waist', 'chest', 'neck', 'head', 'jaw', 'crown', 'hairL', 'hairR', 'uaL', 'faL', 'haL', 'fgL', 'ftL', 'thL', 'uaR', 'faR', 'haR', 'fgR', 'ftR', 'thR', 'skF', 'skB', 'skL', 'skR'];
const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a)), T4 = (p) => new THREE.Matrix4().makeTranslation(p[0], p[1], p[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dist = (a, b) => Math.hypot(...sub(a, b));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _v = V3(), _s = V3(S, S, S), UP = V3(0, 1, 0);
// the hand as it was sculpted: along it, across it, out of its back
const handOf = (J, e) => { const w = V3(J.wr[0] * e, J.wr[1], J.wr[2]), k = V3(J.kn[0] * e, J.kn[1], J.kn[2]), D = k.clone().sub(w).normalize(), X = V3(0, 0, 1).addScaledVector(D, -D.z).normalize(), N = D.clone().cross(X).multiplyScalar(e); return { w, k, D, X, N, L: w.distanceTo(k) }; };

// ---------------------------------------------------------------- roots bent along a curve: all of them one mesh
export class Roots {
  constructor(par, pair, n, mat) {
    const g0 = PRIM.GEOS[shapeId(pair[0], pair[1])], P = g0.attributes.position, N = g0.attributes.normal, C = g0.attributes.color, V = (this.V = P.count); this.n = n; this.t = new Float32Array(V); this.o = new Float32Array(V * 2); this.no = new Float32Array(V * 3);
    for (let i = 0; i < V; i++) { this.t[i] = clamp(P.getY(i) / 1000, 0, 1); this.o[i * 2] = P.getX(i); this.o[i * 2 + 1] = P.getZ(i); this.no[i * 3] = N.getX(i); this.no[i * 3 + 1] = N.getY(i); this.no[i * 3 + 2] = N.getZ(i); }
    const g = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array(V * n * 3), 3); this.nrm = new THREE.BufferAttribute(new Float32Array(V * n * 3), 3); this.pos.setUsage(THREE.DynamicDrawUsage); this.nrm.setUsage(THREE.DynamicDrawUsage); const col = new Float32Array(V * n * 3), ix = [], I = g0.index;
    for (let k = 0; k < n; k++) { for (let i = 0; i < V; i++) { col[(k * V + i) * 3] = C.getX(i); col[(k * V + i) * 3 + 1] = C.getY(i); col[(k * V + i) * 3 + 2] = C.getZ(i); } for (let i = 0; i < I.count; i++) ix.push(I.getX(i) + k * V); }
    g.setAttribute('position', this.pos); g.setAttribute('normal', this.nrm); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(V3(), 1e6); this.m = new THREE.Mesh(g, mat); this.m.frustumCulled = false; par.add(this.m); this.F = Array.from({ length: 22 }, () => ({ p: V3(), x: V3(), y: V3(), z: V3() }));
  }
  // root k along the curve a b c d, w how thick. (Every one of them is bent anew each frame, so this is written out plainly: which two rings a
  // point lies between, and how far, never changes and is worked out once)
  set(k, a, b, c, d, w = 1) {
    const F = this.F, M = F.length - 1, V = this.V; if (!this.j) { this.j = new Uint8Array(V); this.q = new Float32Array(V); for (let i = 0; i < V; i++) { const s = this.t[i] * M, j = Math.min(M - 1, Math.floor(s)); this.j[i] = j; this.q[i] = s - j; } this.R = new Float32Array((M + 1) * 12); }
    const R = this.R, f = F[0]; let X = 0, Y = 0, Z = 0; for (let i = 0; i <= M; i++) {
      const t = i / M, u = 1 - t, k0 = u * u * u, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t, d0 = u * u, d1 = 2 * u * t, d2 = t * t, o = i * 12; let yx = (b.x - a.x) * d0 + (c.x - b.x) * d1 + (d.x - c.x) * d2, yy = (b.y - a.y) * d0 + (c.y - b.y) * d1 + (d.y - c.y) * d2, yz = (b.z - a.z) * d0 + (c.z - b.z) * d1 + (d.z - c.z) * d2, l = Math.sqrt(yx * yx + yy * yy + yz * yz); if (l < 1e-3) { yx = 0; yy = -1; yz = 0; l = 1; } yx /= l; yy /= l; yz /= l;
      if (!i) { X = -yz; Y = 0; Z = yx; if (X * X + Z * Z < 1e-3) { X = 1; Z = 0; } } const e = X * yx + Y * yy + Z * yz; X -= e * yx; Y -= e * yy; Z -= e * yz; const m = Math.sqrt(X * X + Y * Y + Z * Z) || 1; X /= m; Y /= m; Z /= m;
      R[o] = a.x * k0 + b.x * k1 + c.x * k2 + d.x * k3; R[o + 1] = a.y * k0 + b.y * k1 + c.y * k2 + d.y * k3; R[o + 2] = a.z * k0 + b.z * k1 + c.z * k2 + d.z * k3; R[o + 3] = X; R[o + 4] = Y; R[o + 5] = Z; R[o + 6] = yx; R[o + 7] = yy; R[o + 8] = yz; R[o + 9] = Y * yz - Z * yy; R[o + 10] = Z * yx - X * yz; R[o + 11] = X * yy - Y * yx; }
    void f; const P = this.pos.array, Q = this.nrm.array, off = this.o, no = this.no, J = this.j, qq = this.q; for (let i = 0, h = k * V * 3; i < V; i++, h += 3) {
      const A = J[i] * 12, B = A + 12, q = qq[i], p = 1 - q, x = off[i * 2] * w, z = off[i * 2 + 1] * w, i3 = i * 3, nx = no[i3], ny = no[i3 + 1], nz = no[i3 + 2];
      const x0 = R[A + 3] * p + R[B + 3] * q, x1 = R[A + 4] * p + R[B + 4] * q, x2 = R[A + 5] * p + R[B + 5] * q, z0 = R[A + 9] * p + R[B + 9] * q, z1 = R[A + 10] * p + R[B + 10] * q, z2 = R[A + 11] * p + R[B + 11] * q;
      P[h] = R[A] * p + R[B] * q + x0 * x + z0 * z; P[h + 1] = R[A + 1] * p + R[B + 1] * q + x1 * x + z1 * z; P[h + 2] = R[A + 2] * p + R[B + 2] * q + x2 * x + z2 * z; Q[h] = x0 * nx + R[A + 6] * ny + z0 * nz; Q[h + 1] = x1 * nx + R[A + 7] * ny + z1 * nz; Q[h + 2] = x2 * nx + R[A + 8] * ny + z2 * nz; }
    this.pos.needsUpdate = this.nrm.needsUpdate = true;
  }
}

export class GraftSister {
  // ground(x, z): how high it is there
  constructor(par, who, ground = () => 0) {
    this.k = who; this.J = JS[who]; this.ground = ground; this.root = new THREE.Group(); par.add(this.root); this.x = 0; this.z = 0; this.a = 0; this.h = 420; this.spr = {}; this.L = { f: 0, s: 0, y: 0, hip: 0, bk: 0, sd: 0, jaw: 0, hx: 0, hy: 0, eye: 0, hz: 0.8, cr: 0 }; this.look = null; this.limp = 0; this.air = 0; this.legR = (who ? 1330 : 1230) * Z; this.fan = null; this.glow = 0;
    const J = this.J, grp = (p, at) => { const q = new THREE.Group(); q.rotation.order = 'YXZ'; q.position.set(...at); p.add(q); return q; }; this.B = {}; this.G = grp(this.root, [0, 0, 0]); this.G.scale.setScalar(S); const B = this.B;
    B.hip = grp(this.G, J.hip); B.waist = grp(B.hip, sub(J.waist, J.hip)); B.chest = grp(B.waist, sub(J.chest, J.waist)); B.neck = grp(B.chest, sub(J.neck, J.chest)); B.head = grp(B.neck, sub(J.head, J.neck)); B.jaw = grp(B.head, sub(J.jaw, J.head)); B.crown = grp(B.head, sub(J.crown, J.head)); for (const [n, e] of [['hairL', -1], ['hairR', 1]]) B[n] = grp(B.head, sub([J.hair[0] * e, J.hair[1], J.hair[2]], J.head)); for (const n of ['skF', 'skB', 'skL', 'skR']) B[n] = grp(B.hip, [0, 0, 0]);
    this.lag = { crown: [0.34, 5], hairL: [0.9, 5.5], hairR: [0.9, 5.5], skF: [0.62, 6], skB: [0.62, 6], skL: [0.62, 6], skR: [0.62, 6] }; for (const n in this.lag) this.lag[n].q = null;
    this.A1 = dist(J.sh, J.el) * S; this.A2 = dist(J.el, J.wr) * S; this.arms = [-1, 1].map((e, i) => ({ i, e, m: Object.fromEntries(['ua', 'fa', 'ha', 'fg', 'ft', 'th'].map((n) => [n, new THREE.Matrix4()])), p: null, d: V3(0, -1, 0), n: V3(e, 0, 0), cu: 0.35, sp: 0, want: null, H: handOf(J, e) }));
    this.mats = BONES.map((n) => { const a = n.match(/^(ua|fa|ha|fg|ft|th)([LR])$/); return a ? this.arms[a[2] === 'L' ? 0 : 1].m[a[1]] : B[n].matrixWorld; });
    const mt = (this.mat = toonMaterial({ vcol: true, rim: true })); mt.userData.keep = true; if (!who) mt.uniforms.uColor.value.setRGB(1.12, 0.82, 0.77); this.legs = Array.from({ length: 6 }, (_, i) => { const e = i % 2 ? 1 : -1, r = Math.floor(i / 2); return { i, e, a: e * [0.62, 1.5, 2.42][r], p: null, from: V3(), to: V3(), t: 1, d: 0.3, lift: 0 }; }); this.roots = new Roots(this.root, K.leg(who), 6, mt);
    this.light(); loadRig(who ? 'wither' : 'bloom').then((D) => { if (!D || !this.root) return; const R = new Rigged(D); R.bind(this.bindMats()); if (!who) R.mesh.material.uniforms.uColor.value.copy(mt.uniforms.uColor.value); this.root.add(R.mesh); this.rig = R; if (this.last) this.rig.pose(this.mats); R.mesh.visible = this.shown !== false; });
  }
  // her eyes, and what glows in her
  light() {
    const J = this.J, q = (pair, m) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; return new THREE.Mesh(g, m); }, H = this.B.head, gm = (c) => { const m = toonMaterial({ vcol: true, double: true, glow: c }); m.userData.keep = true; return m; }; this.eyes = [-1, 1].map((e) => { const E = new THREE.Group(); E.position.set(...sub([J.eye[0] * e, J.eye[1], J.eye[2]], J.head)); E.rotation.y = e * (this.k ? 0.2 : 0.3); E.scale.set(e, 1, 1); H.add(E); E.add(q(K.eye(this.k), this.eyeMat || (this.eyeMat = gm(1.5)))); const h = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), softGlow(this.k ? [0.75, 0.95, 0.15] : [1, 0.35, 0.6])); h.scale.setScalar(this.k ? 11 : 9); h.position.z = 1; E.add(h); return { E, h }; });
    if (this.k) { this.core = new THREE.Mesh(new THREE.SphereGeometry(7.2, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffc040 })); this.core.position.set(0, 3, 2); this.B.chest.add(this.core); this.halo = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), softGlow([1, 0.66, 0.16])); this.halo.scale.setScalar(26); this.halo.position.copy(this.core.position); this.B.chest.add(this.halo); }
  }
  bindMats() {
    const J = this.J, L = [T4(J.hip), T4(J.waist), T4(J.chest), T4(J.neck), T4(J.head), T4(J.jaw).multiply(_m.makeRotationX(J.jr)).clone(), T4(J.crown), T4([-J.hair[0], J.hair[1], J.hair[2]]), T4(J.hair)];
    for (const e of [-1, 1]) { const P = (k) => V3(J[k][0] * e, J[k][1], J[k][2]), s = P('sh'), el = P('el'), w = P('wr'), n = bend(s, el, w), H = handOf(J, e), M = () => new THREE.Matrix4(), ha = frame(M(), H.w, H.k, H.N), at = (x, y, z) => ha.clone().multiply(T4([x, y, z])); L.push(frame(M(), s, el, n), frame(M(), el, w, n), ha, at(0, H.L, 0), at(0, H.L + J.L1 * 0.995, -J.L1 * 0.0995), at(-e * J.th, H.L * 0.3, -2)); }
    for (let i = 0; i < 4; i++) L.push(T4(J.hip)); return L;
  }
  show(v) { this.shown = v; this.root.visible = v; }
  sp(k, want, hz, dt, damp = 0.72) { const q = this.spr[k] || (this.spr[k] = { x: want, v: 0 }), w = hz * TAU; let n = Math.max(1, Math.min(4, Math.ceil(dt / 0.012))); const h = dt / n; while (n-- > 0) { q.v += (w * w * (want - q.x) - 2 * damp * w * q.v) * h; q.x += q.v * h; } return q.x; }
  // a place, or a direction, as she would say it: to her side, up, ahead (up is from the ground)
  at(x, y, z) { const c = Math.cos(this.a), s = Math.sin(this.a); return V3(this.x + (c * x + s * z) * Z, this.ground(this.x, this.z) + y * Z, this.z + (c * z - s * x) * Z); }
  dir(x, y, z) { const c = Math.cos(this.a), s = Math.sin(this.a); return V3(c * x + s * z, y, -s * x + c * z); }
  off(x, y, z) { return this.dir(x * Z, y * Z, z * Z); }   // so far to her side, up and ahead, as a step in the world
  rel(px, pz) { const dx = (px - this.x) / Z, dz = (pz - this.z) / Z, c = Math.cos(this.a), s = Math.sin(this.a); return [c * dx - s * dz, s * dx + c * dz]; }
  // a place on her: a bone, and where from its joint, in the sculpt's units
  on(b, x = 0, y = 0, z = 0) { return this.B[b].localToWorld(V3(x, y, z)); }
  // ---------------------------------------------------------------- every frame
  tick(dt, time) {
    const L = this.L, B = this.B, J = this.J, hz = L.hz, br = Math.sin(time * (this.k ? 1.3 : 0.9) + this.k), f = this.sp('f', L.f, hz, dt), s = this.sp('s', L.s, hz, dt), y = this.sp('y', L.y, hz, dt), hip = this.sp('hip', L.hip, hz, dt), bk = this.sp('bk', L.bk, hz, dt), sd = this.sp('sd', L.sd, hz, dt), lp = this.sp('lp', this.limp, 1.2, dt, 0.8), al = 1 - lp;
    const gy = this.ground(this.x, this.z); this.G.rotation.y = this.a; this.G.position.set(this.x, gy, this.z).add(this.off(sd, this.h + hip + br * 14 * al, bk)); if (this.G.position.y < gy - J.hip[1] * S + 260 * Z) this.G.position.y = gy - J.hip[1] * S + 260 * Z;
    B.hip.rotation.set(f * 0.22, y * 0.25, s * 0.35); B.waist.rotation.set(f * 0.38 + br * 0.012 * al, y * 0.35, s * 0.35); B.chest.rotation.set(f * 0.4 + br * 0.02 * al, y * 0.4, s * 0.3); this.G.updateMatrixWorld(true);
    // where she looks: the neck takes a third of it, the head the rest
    { const hw = _v.setFromMatrixPosition(B.head.matrixWorld).clone(), T = this.look, v = T ? T.clone().sub(hw).applyQuaternion(B.chest.getWorldQuaternion(_q).invert()) : V3(0, 0, 1), aw = Math.atan2(v.x, v.z), as = Math.abs(aw) > 2.4 && this.ovr && Math.sign(aw) !== this.ovr ? this.ovr * Math.PI : (this.ovr = Math.sign(aw) || 1, aw), yw = this.sp('hy', clamp(as, -1.15, 1.15) * al + L.hy, 1.0, dt, 0.85), pt = this.sp('hx', clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.9, 0.8) * al + L.hx + lp * 0.75, 1.0, dt, 0.85), rl = this.sp('hr', (this.k ? 0.16 : 0.08) * Math.sin(time * 0.43 + this.k * 2) * al + lp * 0.35, 0.8, dt, 0.85); B.neck.rotation.set(pt * 0.38, yw * 0.4, rl * 0.4); B.head.rotation.set(pt * 0.62, yw * 0.6, rl * 0.6 - s * 0.35); }
    const jw = this.sp('jaw', L.jaw + lp * 0.35, 3.4, dt, 0.6); B.jaw.rotation.x = J.jr * 0 + clamp(jw, -0.05, 1.3) * (this.k ? 0.95 : 0.8) + (this.k ? 0.02 * Math.sin(time * 9) * L.jaw : 0); this.G.updateMatrixWorld(true);
    // what hangs from her comes after her: held upright, and late
    for (const n in this.lag) { const g = this.lag[n], b = B[n], par = b.parent.getWorldQuaternion(_q), up = n[0] === 'c' ? par.clone() : _q2.setFromAxisAngle(UP, this.a).clone(); if (!g.q) g.q = up.clone(); g.q.slerp(up, 1 - Math.exp(-dt * g[1])); const loc = par.clone().invert().multiply(g.q); b.quaternion.identity().slerp(loc, g[0]); if (n[0] === 's') { const w = 0.05 * Math.sin(time * 1.7 + 'FBLR'.indexOf(n[2]) * 1.6) * al, o = 0.10 + this.sp('sk', this.flare || 0, 1.6, dt, 0.5); if (n === 'skF') b.rotateX(-o - w); else if (n === 'skB') b.rotateX(o + w); else if (n === 'skL') b.rotateZ(-o - w); else b.rotateZ(o + w); } else if (n[0] === 'h') b.rotateX(0.05 * Math.sin(time * 1.3 + (n === 'hairL' ? 0 : 1.7))); else b.rotateZ(0.02 * Math.sin(time * 0.8)); }
    this.G.updateMatrixWorld(true); this.reach(dt, time, lp); this.walk(dt, time); if (this.rig) this.rig.pose(this.mats); this.last = true;
    // eyes and heart
    const ey = this.sp('eye', this.k ? 0.55 + 0.45 * L.eye : L.eye, 3, dt, 0.7) * al, bl = this.k ? 1 : Math.sin(time * 0.7) > 0.985 ? 0.15 : 1; for (const { E, h } of this.eyes) { const v = clamp(ey, 0, 1.2); E.visible = v > (this.k ? 0.2 : 0.03); E.scale.y = Math.max(0.02, this.k ? 0.7 + 0.3 * v : v * bl); E.scale.z = 1; if (this.k) { E.scale.x = Math.sign(E.scale.x) * (0.7 + 0.3 * v); E.scale.z = 0.7 + 0.3 * v; } h.material.uniforms.a.value = 0.55 * v * (0.85 + 0.15 * Math.sin(time * 7)); } if (this.core) { const p = 1 + (0.08 + 0.12 * this.glow) * Math.sin(time * (4 + 6 * this.glow)); this.core.scale.setScalar(Math.max(0.01, p * al * (0.8 + 0.3 * this.glow))); this.halo.material.uniforms.a.value = al * (0.3 + 0.5 * this.glow); }
  }
  // ---------------------------------------------------------------- her arms
  // where a hand is when it has nothing to do: held out from the gown, the fingers down, swaying
  rest(A, time) { const e = A.e, k = this.k, br = Math.sin(time * 1.1 + e + k), w = this.pace || 0, sw = Math.sin((this.gait || 0) + (e > 0 ? Math.PI : 0)) * w, by = this.h + (this.spr.hip ? this.spr.hip.x : 0); return { p: this.at(e * (k ? 820 : 760) + e * 60 * w, by + (k ? 1000 : 1080) + br * 26 + 60 * Math.abs(sw), (k ? 420 : 380) + sw * 340 + 160 * Math.max(0, this.spr.f ? this.spr.f.x : 0)), d: this.dir(e * 0.35, -0.9, 0.35), n: this.dir(e * 0.8, 0.25, 0.3), rate: 5, cu: 0.32 + 0.1 * Math.sin(time * 1.7 + e) }; }
  reach(dt, time, lp) {
    for (const A of this.arms) {
      const J = this.J, sh = this.on('chest', J.sh[0] * A.e, J.sh[1] - J.chest[1], J.sh[2] - J.chest[2]), W = lp > 0.6 && !A.want ? { p: sh.clone().add(this.off(A.e * 260, -(this.A1 + this.A2) * 0.86 / Z, 160)), d: V3(0, -1, 0), n: this.dir(A.e, 0, 0.1), rate: 7, cu: 0.5 } : A.want || this.rest(A, time), k = W.rate >= 60 ? 1 : 1 - Math.exp(-(W.rate || 5) * dt); if (!A.p) A.p = W.p.clone(); if (this.carry) A.p.add(this.carry); A.p.lerp(W.p, k); A.d.lerp(W.d, k); if (A.d.lengthSq() < 1e-4) A.d.copy(W.d); A.d.normalize(); A.n.lerp(W.n, k); if (A.n.lengthSq() < 0.01) A.n.copy(W.n); A.cu += ((W.cu ?? 0.3) - A.cu) * Math.min(1, dt * (W.cuR || 9)); A.want = null;
      const full = (this.A1 + this.A2) * 0.985, D = sh.distanceTo(A.p), st = clamp(D / full, 1, W.st || 1.45), pole = this.dir(A.e * 0.85, W.pole ?? -0.25, -0.62), [el, wr, n] = ik(sh, A.p, this.A1 * st, this.A2 * st, pole), m = A.m, sc = V3(S * (1 / Math.sqrt(st)), S * st, S * (1 / Math.sqrt(st))); pair(m.ua, m.fa, sh, el, wr, n); m.ua.scale(sc); m.fa.scale(sc); frame(m.ha, wr, wr.clone().addScaledVector(A.d, 100), A.n).scale(_s); const H = A.H, cu = A.cu, e = A.e; m.fg.copy(m.ha).multiply(T4([0, H.L, 0])).multiply(_m.makeRotationX(0.12 - 1.35 * cu)); m.ft.copy(m.fg).multiply(T4([0, J.L1 * 0.995, -J.L1 * 0.0995])).multiply(_m.makeRotationX(0.3 - 1.55 * cu)); m.th.copy(m.ha).multiply(T4([-e * J.th, H.L * 0.3, -2])).multiply(_m.makeRotationX(0.15 - 0.9 * cu)); A.s = sh; A.el = el; A.w = wr; A.t = wr.clone().addScaledVector(A.d, (H.L + J.L1 * 1.6) * S);
    } this.carry = null;
  }
  // ---------------------------------------------------------------- her roots
  // where root q would stand if she stood still
  home(q, lead = 0) { const f = this.fan, a = f ? f(q) : { a: this.a + q.a, r: this.legR * (this.spread || 1) }, x = this.x + Math.sin(a.a) * a.r + (this.vx || 0) * lead, z = this.z + Math.cos(a.a) * a.r + (this.vz || 0) * lead; return V3(x, this.ground(x, z), z); }
  plant() { for (const q of this.legs) { q.p = this.home(q); q.t = 1; } }
  walk(dt, time) {
    const px = this.px ?? this.x, pz = this.pz ?? this.z; this.vx = lerp(this.vx || 0, (this.x - px) / Math.max(dt, 1e-3), Math.min(1, dt * 10)); this.vz = lerp(this.vz || 0, (this.z - pz) / Math.max(dt, 1e-3), Math.min(1, dt * 10)); if (Math.hypot(this.x - px, this.z - pz) > 700) { this.vx = this.vz = 0; for (const q of this.legs) q.p = null; } this.px = this.x; this.pz = this.z; const v = Math.hypot(this.vx, this.vz); this.pace = lerp(this.pace || 0, clamp(v / 900, 0, 1), Math.min(1, dt * 5)); this.gait = (this.gait || 0) + dt * (3 + v * 0.009);
    const bulb = (a, y = 0) => this.on('hip', Math.sin(a) * 15, this.J.bulb - this.J.hip[1] + 6 + y, Math.cos(a) * 15), C = this.on('hip', 0, 0, 0), air = this.air, busy = this.legs.filter((q) => q.t < 1).length;
    for (const q of this.legs) {
      const want = this.home(q, 0.18); if (!q.p) { q.p = want.clone(); q.t = 1; } if (air > 0) { const w = V3(C.x + (want.x - this.x) * 0.52, C.y - (760 + 120 * Math.sin(time * 9 + q.i * 2)) * Z, C.z + (want.z - this.z) * 0.52); q.p.lerp(w, Math.min(1, dt * 14)); q.t = 1; q.y = q.p.y; } else {
        if (q.t >= 1) { const far = Math.hypot(q.p.x - want.x, q.p.z - want.z); q.p.y = lerp(q.p.y, this.ground(q.p.x, q.p.z), Math.min(1, dt * 20)); if (far > (this.stride || 330) * Z * 1.25 && (busy < 3 || far > 900 * Z) && !(this.held && this.held(q))) { q.from.copy(q.p); q.t = 0; q.d = clamp(0.34 - v * 0.00008, 0.17, 0.34); q.h = clamp(far * 0.42, 160 * Z, 460 * Z); } }
        if (q.t < 1) { q.t = Math.min(1, q.t + dt / q.d); const u = ss(q.t); q.p.lerpVectors(q.from, want, u); q.p.y = lerp(q.from.y, want.y, u) + Math.sin(u * Math.PI) * q.h; if (q.t >= 1 && this.step) this.step(q); } }
      const o = V3(q.p.x - C.x, 0, q.p.z - C.z), r = o.length() || 1; o.divideScalar(r); const an = Math.atan2(o.x, o.z) - this.a, A = bulb(an), ky = (Math.max(160, Math.min(C.y / Z - 640, 760)) + (q.t < 1 ? 160 : 0)) * Z; const b1 = A.clone().addScaledVector(o, r * 0.34).setY(lerp(A.y, q.p.y + ky, 0.62)), b2 = V3(q.p.x, 0, q.p.z).addScaledVector(o, -r * 0.13).setY(q.p.y + ky), b3 = q.p.clone().add(V3(0, -30 * Z, 0)); this.roots.set(q.i, A, b1, b2, b3, (this.k ? 1.18 : 1.4) * Z);
      // where it goes, for what hits it and who walks into it: four points of the same curve
      q.c = [0, 0.36, 0.7, 1].map((t) => { const u = 1 - t; return V3().addScaledVector(A, u * u * u).addScaledVector(b1, 3 * u * u * t).addScaledVector(b2, 3 * u * t * t).addScaledVector(b3, t * t * t); });
    }
  }
  // ---------------------------------------------------------------- what a shot can hit: capsules, given to f(a, b, r)
  form(f0) { const o = (b, x, y, z) => this.on(b, x, y, z), k = this.k, f = (a, b, r, w) => f0(a, b, r * Z, w); f(o('hip', 0, 0, 0), o('chest', 0, 12, 0), k ? 210 : 280); f(o('head', 0, -2, 0), o('head', 0, 20, 0), k ? 190 : 330, 'head'); f(o('hip', 0, -60, 0), o('hip', 0, -20, 0), k ? 480 : 560); f(o('crown', 0, 10, -4), o('crown', 0, 70, -4), k ? 230 : 420); for (const A of this.arms) if (A.w) { f(A.s, A.el, k ? 90 : 150); f(A.el, A.w, k ? 90 : 160); f(A.w, A.t, k ? 130 : 170); } for (const q of this.legs) if (q.c) { const R = k ? [84, 70, 46] : [118, 92, 58]; for (let i = 0; i < 3; i++) f(q.c[i], q.c[i + 1], R[i]); } }
  heart() { return this.on('chest', 0, 6, 0); }
  wound() { return this.on('chest', 0, this.k ? 2 : 2, this.k ? -19 : -25); }
  back() { return this.on('chest', 0, 0, -100).sub(this.on('chest', 0, 0, 0)).normalize(); }
  dispose() { if (this.rig) this.rig.dispose(); this.root = null; }
}
export { norm, eout, ein };
