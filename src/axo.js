// (NOTES 572) The Leviathan's body, made to move like an animal. It used to be laid along the way its neck had come, like a train on its rails, twice this size, and so it could only trail after itself.
// Now it stands on four feet: there is a middle of it that goes somewhere (x, z, yaw; y: how far it is off the ground), its shoulders and its hips each bend away from that by themselves, its feet stay where they were put
// down and are lifted in turn, its head goes to what it looks at, and its tail comes after everything else. Nothing here knows of the fight (leviathan.js): that puts numbers in W, and it goes there with weight.
//   Its measures are the model's own (tools/blender/beh_levi.py, levi_rig.js), Z of them to one of the world's.
//   W, all of it back at rest every frame (still()):   h how high its spine is over the floor (360 stands, 262 its belly is down)   pitch, roll of the whole   piv 0 about its middle, -1 its hips stay where they are, 1 its shoulders do
//     cy cp cr   its shoulders, bent from the middle: aside, up, rolled      hy hp hr   its hips the same      ny np nr nx   its neck and head: aside, up, laid over, and how far the neck is pulled out
//     look       a place in the world its head turns to, lk how much of that, lp how much of the up and down in it      jaw 0..1   gf gills 0 laid back .. 1 stood up      lid 0 shut .. 1 open, eye how bright   puff its throat   fat(k) how thick it is at joint k
//     ty tp tb   its tail, bent aside and up, all of it together, and up at its root only; tw how much it swims, tz how quick it is (hz), fl how near the floor it is let hang
//     feet       'walk' they step   'plant' they stay and are pulled along if it goes too far   'air' they are off the ground: ff fb how far ahead the front and the back ones reach (-1 .. 1), fs how wide   'belly' laid back along it
//     legs       the same for each of its feet by itself (front +x, front -x, back +x, back -x), if they are not all to do the same
//     hands[i]   a foot where a move wants it: { p, n, d, k, cu, sp }      hz how quick its body answers, nz its head      sway how much it swings as it goes
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { loadRig, Rigged } from './rigged.js';
import { ik, pair } from './limbs.js';
import { BONES, BIND, P } from './levi_rig.js';

export const Z = 0.5, TR = 0.86;            // how big it is drawn (it was 1.1), and how much of the length of its trunk is left
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M4 = () => new THREE.Matrix4(), Qt = () => new THREE.Quaternion(), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), frac = (x) => x - Math.floor(x);
const BI = Object.fromEntries(BONES.map((b, i) => [b, i])), BM = BIND.map((a) => M4().makeBasis(V3(a[0], a[1], a[2]), V3(a[3], a[4], a[5]), V3(a[6], a[7], a[8])).setPosition(a[9], a[10], a[11])), rel = (p, c) => BM[BI[p]].clone().invert().multiply(BM[BI[c]]);
const NH = P.HZ.length, HN = ['head', ...Array.from({ length: 9 }, (_, i) => 's' + i), ...Array.from({ length: 8 }, (_, i) => 't' + i)], HI = HN.map((n) => BI[n]);
const GP = P.HZ.map((z, i) => (i ? (P.HZ[i - 1] - z) * (i > 2 && i < 10 ? TR : 1) : 0));      // from each of its joints to the one before it
export const STAND = -P.FLOOR, BELLY = 262, LEN = 822 + GP.reduce((a, b) => a + b, 0), TAILL = GP.slice(10).reduce((a, b) => a + b, 0) + 180;
const prof = (d) => { const T = P.prof, z = -d; let i = 0; while (i < T.length - 2 && z < T[i + 1][0]) i++; const a = T[i], b = T[i + 1], t = clamp((a[0] - z) / (a[0] - b[0]), 0, 1); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; };
const RAD = P.HZ.map((z, i) => (i ? (prof(-z)[0] + (prof(-z)[1] + prof(-z)[2]) / 2) / 2 : 200)), LOW = P.HZ.map((z) => prof(-z)[2]);
const A5 = 130 * TR, A6 = 100 * TR, HALF = 805 * TR;      // from its middle to the joint before it and the one behind; to its shoulders, to its hips
const CB = { 5: 0.22, 4: 0.48, 3: 0.76, 2: 1 }, HB = { 6: 0.2, 7: 0.46, 8: 0.74, 9: 1 };       // how a bend is shared out
const TB = [0.46, 0.34, 0.20, 0, 0, 0, 0, 0], TY = [0.20, 0.17, 0.145, 0.125, 0.11, 0.095, 0.08, 0.075], DROOP = [-0.22, -0.13, -0.05, 0.06, 0.11, 0.11, 0.08, 0.06];
const LEGS = [['FR', 1, 'F'], ['FL', -1, 'F'], ['BR', 1, 'B'], ['BL', -1, 'B']].map(([n, e, q], i) => {
  const g = P.legs[q], o = (a) => V3(a[0] * e, a[1], a[2]), h = o(g.h), k = o(g.k), a = o(g.a), par = q === 'F' ? 's1' : 's8', inv = BM[BI[par]].clone().invert(), hb = BM[BI['h' + n]];
  return { i, n, e, q, j: q === 'F' ? 2 : 9, hip: h.clone().applyMatrix4(inv), foot: [e * (q === 'F' ? 500 : 480), q === 'F' ? 30 : 40], L1: h.distanceTo(k), L2: k.distanceTo(a), an: a.y - P.FLOOR, pole: V3().setFromMatrixColumn(BM[BI['l' + n]], 2), way: Math.atan2(BIND[BI['h' + n]][3], BIND[BI['h' + n]][5]), fr: [0, 1, 2, 3].map((j) => [BI[`f${n}${j}`], rel('h' + n, `f${n}${j}`)]), b: ['u', 'l', 'h'].map((c) => BI[c + n]) };
});
const OFF = [[0, 0.5, 0.5, 0], [0.10, 0, 0.60, 0.5]];                      // when each foot is lifted: at a walk crosswise, at a run the front ones together and then the back ones
const GILLS = [['R', 1], ['L', -1]].flatMap(([s, e]) => [0, 1, 2].map((k) => ({ s, e, k, a: BI[`g${s}${k}a`], b: BI[`g${s}${k}b`], ra: rel('head', `g${s}${k}a`), rb: rel(`g${s}${k}a`, `g${s}${k}b`), L: P.gillL[k] })));
const JR = rel('head', 'jaw'), CR = rel('s0', 'collar'), BR = rel('collar', 'bell');
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _x = V3(), _y = V3(), _z = V3(), _s = V3(), _m = M4(), _n = M4(), _q = Qt(), _r = Qt(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), UP = V3(0, 1, 0);
const turn = (q, y, p, r) => q.setFromEuler(_e.set(-p, y, r, 'YXZ'));      // aside (to +x), up, laid over
const zOf = (q, o) => o.set(0, 0, 1).applyQuaternion(q);
const basis = (m, p, up, f, k = Z) => { _z.copy(f).normalize(); _y.copy(up).addScaledVector(_z, -up.dot(_z)); if (_y.lengthSq() < 1e-6) _y.set(0, 0, 1).addScaledVector(_z, -_z.z); _y.normalize(); _x.crossVectors(_y, _z); m.makeBasis(_x, _y, _z); if (k !== 1) m.scale(_s.set(k, k, k)); return m.setPosition(p); };

export class Sp { constructor(x = 0) { this.x = x; this.v = 0; } to(w, hz, dt, z = 0.78) { const o = hz * TAU; let n = Math.max(1, Math.min(6, Math.ceil(dt / 0.008))); const h = dt / n; while (n--) { this.v += (o * o * (w - this.x) - 2 * z * o * this.v) * h; this.x += this.v * h; } return this.x; } set(x) { this.x = x; this.v = 0; return x; } }

// its eye: amber, a round pupil that goes to what it looks at, a wet light on it. at: where the pupil is; k how bright; w how wide its pupil
const eyeMat = () => new THREE.ShaderMaterial({ uniforms: { at: { value: new THREE.Vector2(0, 0) }, k: { value: 1 }, w: { value: 0.42 } }, vertexShader: 'varying vec3 o; varying float f; void main() { o = position; vec4 q = modelMatrix * vec4(position, 1.0); f = max(0.0, dot(normalize(mat3(modelMatrix) * normal), normalize(cameraPosition - q.xyz))); gl_Position = projectionMatrix * viewMatrix * q; }',
  fragmentShader: `uniform vec2 at; uniform float k; uniform float w; varying vec3 o; varying float f; void main() { vec2 p = o.xy - at; float r = length(p), a = atan(p.y, p.x), st = 0.5 + 0.5 * sin(a * 17.0 + 3.0 * sin(a * 5.0)); vec3 c = mix(vec3(1.0, 0.86, 0.36), vec3(0.96, 0.46, 0.08), smoothstep(w, 0.86, r)); c *= 0.86 + 0.22 * st * smoothstep(w, w + 0.2, r); c = mix(c, vec3(0.42, 0.10, 0.06), smoothstep(0.80, 0.90, r)); c = mix(vec3(0.05, 0.02, 0.05), c, smoothstep(w - 0.05, w + 0.03, r));
    c *= (0.62 + 0.38 * f) * k; float g = smoothstep(0.17, 0.12, length(o.xy - vec2(-0.26, 0.34))); c = mix(c, vec3(1.0, 0.98, 0.94) * min(1.2, 0.5 + 0.6 * k), g); gl_FragColor = vec4(c, 1.0); }` });

export class Axo {
  constructor(par, { step = null } = {}) {
    this.par = par; this.onStep = step; this.x = this.y = this.z = 0; this.yaw = 0; this.g = 0; this.time = 0; this.t0 = null; this.vx = this.vz = this.w = this.v = 0; this.run = 0; this.ph = 0; this.gone = false; this.fast = true; this.flinch = 0; this.shiver = 0; this.glow = 0; this.S = {}; this.crust = Array(8).fill(1);
    this.R = BONES.map(M4); this.G = HN.map(M4); this.q = HN.map(Qt); this.p = HN.map(() => V3()); this.K = HN.map(M4); this.dir = Array.from({ length: 8 }, () => ({ d: V3(0, 0, -1), v: V3() })); this.lag = V3(); this.bellS = { x: 0, z: 0, vx: 0, vz: 0 }; this.jw = 0; this.sq = { x: 0, v: 0 }; this.lids = 1; this.bl = 2;
    this.legs = LEGS.map((D) => ({ D, p: V3(), n: V3(0, 1, 0), from: V3(), u: 1, T: 0.2, air: 0, a: V3(), d: V3(0, 0, 1), h: V3(), k: V3(), an: V3(), at: V3(), wait: 0, last: 0, home: V3(), y: 0 }));
    this.W = {}; this.still(); loadRig('levi').then((D) => { if (!D || this.gone) return; this.dress(D); });
  }
  still() { Object.assign(this.W, { h: 340, pitch: 0, roll: 0, piv: 0, cy: 0, cp: 0, cr: 0, hy: 0, hp: 0, hr: 0, ny: 0, np: 0, nr: 0, nx: 0, look: null, lk: 1, lp: 1, jaw: 0.04, gf: 0.7, lid: 0.9, eye: 1, puff: 0, fat: null, ty: 0, tp: 0, tb: 0, tw: 1, tz: 1.5, fl: 1, feet: 'walk', legs: null, ff: 0, fb: 0, fs: 1, hands: null, hz: 2.4, nz: 2.8, jz: 3.4, sway: 1, breath: 1, pull: 330 }); return this.W; }
  // here it is, at once: nothing carried over from where it was
  put(x, z, yaw) { this.x = x; this.z = z; this.yaw = yaw; this.fast = true; }
  dress(D) {
    const R = (this.rig = new Rigged(D)); R.bind(BM); R.mesh.material.side = THREE.DoubleSide; this.par.add(R.mesh); this.lit = [];
    const main = [], A = [[], []]; for (let i = 0; i < D.idx.length; i += 3) { const m = Math.floor(D.tx[D.idx[i] * 4 + 2] / 256); (m >= 18 ? A[m - 18] : main).push(D.idx[i], D.idx[i + 1], D.idx[i + 2]); } R.geo.setIndex(main);
    A.forEach((L, i) => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, R.geo.attributes[k]); g.setIndex(L); g.boundingSphere = new THREE.Sphere(V3(), 1e6); const q = new THREE.Mesh(g, toonMaterial({ vcol: true, double: true, rim: !i, glow: i ? 0.9 : 0.02 })); q.frustumCulled = false; q.matrixAutoUpdate = false; if (i) q.userData.noShadow = true; this.par.add(q); this.lit.push(q); });
    // its eyes, and the lids over them
    const E = P.eye, r = E.r; this.eyes = [1, -1].map((e) => { const G = new THREE.Group(), o = V3(E.o[0] * e, E.o[1], E.o[2]), y = V3(E.y[0] * e, E.y[1], E.y[2]), x = V3().crossVectors(y, o); G.matrixAutoUpdate = false; const rest = M4().makeBasis(x, y, o).setPosition(E.at[0] * e, E.at[1], E.at[2]), b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), eyeMat()); b.scale.set(r, r * 0.94, r * 0.72); b.userData.noShadow = true; const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 18, 8, 0, TAU, 0, Math.PI / 2), toonMaterial({ color: 0xe6c8c8, rim: true, double: true })); lid.scale.set(1, 1, 0.80); G.add(b, lid); this.par.add(G); return { e, G, rest, b, lid, o, y, x }; });
    this.dressed = true; this.show(this.shown !== false);
  }
  show(v) { this.shown = v; if (this.rig) { this.rig.mesh.visible = v; for (const q of this.lit) q.visible = v; for (const q of this.eyes) q.G.visible = v; } }
  off() { this.gone = true; if (this.rig) { this.rig.mesh.removeFromParent(); for (const q of this.lit) { q.removeFromParent(); q.geometry.dispose(); q.material.dispose(); } for (const q of this.eyes) { q.G.removeFromParent(); q.b.geometry.dispose(); q.b.material.dispose(); q.lid.geometry.dispose(); q.lid.material.dispose(); } this.rig.dispose(); this.rig = null; } }
  sp(k, want, hz, dt, z = 0.78) { const S = this.S[k] || (this.S[k] = new Sp(want)); return this.fast ? S.set(want) : S.to(want, hz, dt, z); }

  // ---------------------------------------------------------------- every frame
  tick(dt, time) {
    const W = this.W, fast = this.fast; this.time = time; if (dt <= 0) return;
    // how fast it goes and turns, from where it was put
    if (fast || !this.t0) { this.t0 = [this.x, this.z, this.yaw]; this.y0 = this.y; this.vx = this.vz = this.w = 0; } this.mx = this.x - this.t0[0]; this.my = this.y - this.y0; this.mz = this.z - this.t0[1]; this.y0 = this.y; { const [x0, z0, a0] = this.t0, k = 1 - Math.exp(-dt * 14); this.vx += ((this.x - x0) / dt - this.vx) * k; this.vz += ((this.z - z0) / dt - this.vz) * k; this.w += (wrap(this.yaw - a0) / dt - this.w) * k; this.t0 = [this.x, this.z, this.yaw]; } this.v = Math.hypot(this.vx, this.vz);
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), along = this.vx * fx + this.vz * fz, walk = W.feet === 'walk'; this.along = along; const vf = Math.max(this.v, Math.abs(this.w) * 420), rw = walk ? ss((vf - 980) / 380) : 0; this.run += (rw - this.run) * Math.min(1, dt * 6); const run = this.run;
    const stride = lerp(400, 1020, clamp((vf - 250) / 1500, 0, 1)), f = walk && vf > 55 ? Math.min(3.6, vf / stride) : 0; this.f = f; this.ph += f * dt; this.duty = lerp(0.64, 0.42, run);
    const am = clamp(vf / 520, 0, 1) * W.sway * (walk ? 1 : 0), A = am * (1 - run), B = am * run, c0 = TAU * this.ph, hz = W.hz;
    // at a walk its shoulders and hips swing against each other; at a run it gathers itself up and stretches out
    const sy = A * 0.20 * Math.sin(c0 + 0.6), bob = A * 7 * Math.sin(2 * c0 + 0.4) + B * 34 * Math.sin(c0 + 1.9), flex = B * 0.30 * Math.sin(c0 - 0.5), nod = B * 0.13 * Math.sin(c0 + 0.3), lean = clamp(-this.w * clamp(along, -400, 1600) * 0.00022, -0.30, 0.30) * (walk ? 1 : 0), br = Math.sin(time * 1.9) * W.breath;
    { const S = this.sq; let n = Math.ceil(dt / 0.008); const h = dt / n; while (n--) { S.v += (-S.x * 900 - S.v * 15) * h; S.x += S.v * h; } S.x = clamp(S.x, -0.22, 0.22); }
    const H = this.sp('h', W.h, hz, dt) + bob, pitch = this.sp('pitch', W.pitch, hz, dt), roll = this.sp('roll', W.roll + lean, hz, dt), piv = this.sp('piv', W.piv, 3, dt, 1), bend = clamp(this.w * 0.16, -0.45, 0.45) * (walk ? 1 : 0);
    const cy = this.sp('cy', W.cy + bend, hz * 1.15, dt) + sy, cp = this.sp('cp', W.cp, hz * 1.15, dt) - flex * 0.8, cr = this.sp('cr', W.cr, hz * 1.15, dt) + A * 0.05 * Math.sin(c0 + 0.6), hy = this.sp('hy', W.hy - bend, hz * 0.86, dt) - sy * 1.05, hp = this.sp('hp', W.hp, hz * 0.86, dt) + flex, hr = this.sp('hr', W.hr, hz * 0.86, dt) - A * 0.06 * Math.sin(c0 + 0.6);
    this.flinch = Math.max(0, this.flinch - dt * 4); const Q = this.q, p = this.p, qr = turn(_r, this.yaw, pitch + nod, roll).clone(), at = (k, w, y, pi, r) => Q[k].copy(qr).multiply(turn(_q, y * w, pi * w, r * w));
    for (const k in CB) at(k, CB[k], cy, cp, cr); for (const k in HB) at(k, HB[k], hy, hp, hr);
    const mid = (a, b, o) => o.copy(zOf(a, _a)).add(zOf(b, _b)).normalize(), O = V3(0, 0, 0);
    p[5].copy(O).addScaledVector(mid(qr, Q[5], _c), A5 * Z); for (let k = 4; k >= 2; k--) p[k].copy(p[k + 1]).addScaledVector(mid(Q[k], Q[k + 1], _c), GP[k + 1] * Z); p[6].copy(O).addScaledVector(mid(qr, Q[6], _c), -A6 * Z); for (let k = 7; k <= 9; k++) p[k].copy(p[k - 1]).addScaledVector(mid(Q[k], Q[k - 1], _c), -GP[k] * Z);
    // where that is in the world: about its middle, or with its hips or its shoulders where they would be if it stood
    { const o = _d.set(0, 0, 0); if (piv < 0) o.set(-fx * HALF * Z, 0, -fz * HALF * Z).sub(p[9]).multiplyScalar(-piv); else if (piv > 0) o.set(fx * HALF * Z, 0, fz * HALF * Z).sub(p[2]).multiplyScalar(piv); o.x += this.x; o.z += this.z; o.y += this.g + this.y + H * Z; if (this.shiver) { o.x += (Math.random() - 0.5) * this.shiver; o.y += (Math.random() - 0.5) * this.shiver * 0.6; } for (let k = 2; k <= 9; k++) p[k].add(o); }
    this.neck(dt, time, br); this.tail(dt, time, A);
    const G = this.G, th = 1 + 0.012 * br, sq = this.sq.x; for (let k = 0; k < NH; k++) { G[k].makeRotationFromQuaternion(Q[k]).scale(_s.set(Z, Z, Z)).setPosition(p[k]); const m = this.K[k].copy(G[k]); if (k > 0) { let s = (k < 10 ? th : 1) * (W.fat ? W.fat(k) : 1); const t = k > 2 && k < 9 ? TR : k === 2 || k === 9 ? 0.93 : 1; m.scale(_s.set(s * (1 + sq * 0.8), s * (1 - sq), t)); } }
    const M = this.R; for (let k = 0; k < NH; k++) M[HI[k]].copy(this.K[k]); this.head = G[0]; this.mouth(dt, time); this.walk(dt, time, vf); this.hang(dt); for (let i = 1; i < 9; i++) { const m = M[BI['k' + i]].copy(G[i + 1]), s = this.crust[i - 1]; if (s !== 1) m.scale(_s.set(Math.max(s, 1e-4), Math.max(s, 1e-4), Math.max(s, 1e-4))); }
    this.fast = false; if (!this.rig || this.shown === false) return; this.rig.pose(M); this.lit[0].material.uniforms.uGlow.value = 0.03 + 0.75 * this.glow + 0.5 * this.flinch; this.lit[1].material.uniforms.uGlow.value = 0.34 * W.eye; this.eyesTick(dt);
  }
  // it has gone right over, up a wall and off it: on its back and laid over by half a turn is the same as on its feet and facing the other way
  flip() { this.yaw += Math.PI; if (this.t0) this.t0[2] += Math.PI; const p = this.S.pitch, r = this.S.roll; if (p) { p.x = Math.PI - p.x; p.v = -p.v; } if (r) r.x -= Math.PI; }
  // it lands, or something heavy does: it is squeezed flat and comes back
  thump(k = 1) { this.sq.v += 5.5 * k; }

  // ---------------------------------------------------------------- its neck and head: after its shoulders, and to what it looks at
  neck(dt, time, br) {
    const W = this.W, Q = this.q, p = this.p, q2 = Q[2]; let y = W.ny, pi = W.np + 0.012 * br; const nz = W.nz;
    // (which way that is, from between its shoulders, in their own frame: so its head stays on it while they swing)
    if (W.look && W.lk > 0) { _a.copy(W.look).sub(p[2]).applyQuaternion(_q.copy(q2).invert()); const d = Math.hypot(_a.x, _a.z); let ay = Math.atan2(_a.x, _a.z); if (this.sideOf && Math.abs(ay) > 2.2) ay = this.sideOf * Math.abs(ay); else this.sideOf = Math.sign(ay) || 1; y += clamp(ay, -1.30, 1.30) * W.lk; pi += clamp(Math.atan2(_a.y + 20, Math.max(260, d)), -0.62, 0.85) * W.lk * W.lp; }
    y = this.sp('ny', clamp(y, -1.55, 1.55), nz, dt, 0.85); pi = this.sp('np', clamp(pi, -1.25, 1.5), nz, dt, 0.82); const r = this.sp('nr', W.nr, nz * 0.9, dt, 0.7), nx = this.sp('nx', W.nx, nz * 1.6, dt, 0.7), fl = 0.03 * this.flinch;
    this.aimed = y; Q[1].copy(q2).multiply(turn(_q, y * 0.46, pi * 0.42 + fl, r * 0.35)); Q[0].copy(q2).multiply(turn(_q, y, pi + fl * 2 + 0.36 * this.jw, r)); const st = 1 + clamp(nx, -0.4, 0.6);
    p[1].copy(p[2]).addScaledVector(zOf(Q[1], _a).add(zOf(q2, _b)).normalize(), GP[2] * Z * st); p[0].copy(p[1]).addScaledVector(zOf(Q[1], _a).add(zOf(Q[0], _b)).normalize(), GP[1] * Z * st);
    // its chin does not go through the floor
    const lo = this.g + 26; let low = 1e9; for (const [dz, dy] of [[760, -120], [260, -190 - 170 * this.jw]]) low = Math.min(low, _a.set(0, dy * Z, dz * Z).applyQuaternion(Q[0]).y + p[0].y); if (low < lo) { const e = lo - low; p[0].y += e; p[1].y += e * 0.55; }
  }
  eyesTick(dt) {
    const W = this.W; this.bl -= dt; if (this.bl < -0.13) this.bl = 1.6 + Math.random() * 3.4; const w = this.sp('lid', W.lid, 7, dt, 0.8) * (this.bl < 0 ? 0.05 : 1) * (1 - 0.6 * this.flinch); this.lids = w;
    for (const E of this.eyes) { E.G.matrix.copy(this.G[0]).multiply(E.rest); E.lid.rotation.x = lerp(1.62, -0.78, clamp(w, 0, 1.1)); const u = E.b.material.uniforms; u.k.value = W.eye * (w < 0.1 ? 0.5 : 1); if (W.look) { _a.copy(W.look).applyMatrix4(_m.copy(E.G.matrix).invert()).normalize(); const k = Math.min(1, dt * 14), v = u.at.value; v.x += (clamp(_a.x * 0.62, -0.34, 0.34) - v.x) * k; v.y += (clamp(_a.y * 0.55, -0.30, 0.30) - v.y) * k; } E.G.matrixWorldNeedsUpdate = true; }
  }

  // ---------------------------------------------------------------- its tail: every length of it goes where the one before it went, a little later
  tail(dt, time, A) {
    const W = this.W, Q = this.q, p = this.p, S = this.dir, fast = this.fast; let bx = _x.set(1, 0, 0).applyQuaternion(Q[9]).clone(), by = _y.set(0, 1, 0).applyQuaternion(Q[9]).clone(), d = zOf(Q[9], V3()).negate(); const flat = clamp(by.y, 0, 1) * W.fl, ty = this.sp('ty', W.ty, W.tz * 1.5, dt, 0.9), tp = this.sp('tp', W.tp, W.tz * 1.5, dt, 0.9), tb = this.sp('tb', W.tb, W.tz * 1.6, dt, 0.85), sw = W.tw * (0.055 + 0.10 * A + 0.05 * this.run), wf = lerp(1.6, 5.4, clamp(this.v / 900, 0, 1)), dirs = []; this.tph = (this.tph || 0) + dt * wf;
    for (let j = 0; j < 8; j++) {
      const s = S[j], a = -ty * TY[j] + sw * Math.sin(this.tph - j * 0.72) * (0.55 + 0.1 * j), b = tp * TY[j] + tb * TB[j] + DROOP[j] * flat;      /* aside (to +x as it is seen from before it), up */
      const w = _c.copy(d).applyAxisAngle(by, a).applyAxisAngle(bx, b).normalize().clone(), hz = W.tz * (1.75 - 0.11 * j) * TAU;
      if (fast) { s.d.copy(w); s.v.set(0, 0, 0); } else { let n = Math.max(1, Math.min(5, Math.ceil(dt / 0.008))); const h = dt / n; while (n--) { s.v.addScaledVector(_b.copy(w).sub(s.d).multiplyScalar(hz * hz).addScaledVector(s.v, -1.25 * hz), h); s.d.addScaledVector(s.v, h); } s.d.normalize(); s.v.addScaledVector(s.d, -s.v.dot(s.d)); }
      const k = 10 + j, L = GP[k] * Z, y0 = this.g + LOW[k] * Z * 0.92 + 4, q = p[k].copy(p[k - 1]).addScaledVector(s.d, L); if (q.y < y0) { q.y = y0; s.d.copy(q).sub(p[k - 1]).normalize(); q.copy(p[k - 1]).addScaledVector(s.d, L); if (q.y < y0) q.y = y0; if (s.v.y < 0) s.v.y *= -0.12; }
      d = s.d.clone(); dirs.push(d); by.addScaledVector(d, -by.dot(d)).normalize(); bx.crossVectors(d, by); Q[k].setFromRotationMatrix(basis(_n, O0, by, _a.copy(d).negate(), 1));
    }
    for (let j = 0; j < 7; j++) { const k = 10 + j; _a.copy(dirs[j]).add(dirs[j + 1]).normalize().negate(); Q[k].setFromRotationMatrix(basis(_n, O0, _b.set(0, 1, 0).applyQuaternion(Q[k]), _a, 1)); }
  }

  // ---------------------------------------------------------------- its feet
  // where a foot belongs when it just stands: beside its shoulder or its hip, on the floor
  homeOf(D, o) { const q = this.p[D.j], f = zOf(this.q[D.j], _z), a = Math.hypot(f.x, f.z) > 0.25 ? Math.atan2(f.x, f.z) : this.yaw, c = Math.cos(a), s = Math.sin(a), [x, z] = D.foot; return o.set(q.x + (c * x + s * z) * Z * this.W.fs, this.g, q.z + (-s * x + c * z) * Z * this.W.fs); }
  walk(dt, time, vf) {
    const W = this.W, S = this.legs, M = this.R, f = this.f, duty = this.duty, off = OFF[this.run > 0.5 ? 1 : 0];
    for (const q of S) {
      const D = q.D, mode = W.legs ? W.legs[D.i] : W.feet, B = this.G[D.j], home = this.homeOf(D, q.home), h = q.h.copy(D.hip).applyMatrix4(B), fw = zOf(this.q[D.j], _z).clone(), up = _y.set(0, 1, 0).applyQuaternion(this.q[D.j]).clone(), sd = _x.set(1, 0, 0).applyQuaternion(this.q[D.j]).clone(), want = W.hands ? W.hands[D.i] : null;
      if (this.fast) { q.p.copy(home); q.u = 1; q.air = mode === 'air' || mode === 'belly' ? 1 : 0; q.y = 0; }
      const wa = mode === 'air' || mode === 'belly' ? 1 : 0; if (wa) { q.air = Math.min(1, q.air + dt * 9); q.p.copy(home); q.u = 1; q.y = 0; q.off = true; } else { q.air = Math.max(0, q.air - dt * 11); if (q.off && q.air < 0.3) { q.off = false; if (this.onStep) this.onStep(q.p, D.i, 900); } }
      if (!wa) {
        // the ground goes by under it: how fast, here
        const rx = home.x - this.x, rz = home.z - this.z, vx = this.vx + this.w * rz, vz = this.vz - this.w * rx, gap = Math.hypot(q.p.x - home.x, q.p.z - home.z), ph = frac(this.ph + off[D.i]), lift = mode === 'walk' && f > 0 && ph >= duty && q.last < duty; q.last = f > 0 ? ph : 0;
        const go = (T, hi) => { q.from.copy(q.p); q.u = 0; q.T = T; q.hi = hi; };
        if (q.u >= 1) {
          if (lift && gap > 16) go(clamp((1 - duty) / Math.max(f, 0.1), 0.11, 0.30), lerp(54, 92, this.run)); else if (mode === 'walk' && gap > 215) go(0.12, 60); else if (mode === 'walk' && f === 0 && gap > 34) { q.wait += dt; const mate = S[D.i ^ 1], other = S[D.i ^ 2]; if (q.wait > 0.10 + 0.05 * D.i && mate.u >= 1 && other.u >= 1) { q.wait = 0; go(0.22, 46); } } else q.wait = 0;
          if (mode === 'plant' && gap > W.pull) { q.p.lerp(home, 1 - W.pull / gap); if (this.onDrag) this.onDrag(q.p, D.i); }
        }
        if (q.u < 1) { q.u = Math.min(1, q.u + dt / q.T); const left = (1 - q.u) * q.T, ahead = left + (f > 0 ? Math.min(0.20, duty / f * 0.46) : 0), u = ss(q.u); _a.set(home.x + vx * ahead, this.g, home.z + vz * ahead); q.p.lerpVectors(q.from, _a, u); q.y = Math.sin(Math.PI * Math.min(1, q.u * 1.06)) * q.hi; if (q.u >= 1) { q.p.copy(_a); q.y = 0; if (this.onStep) this.onStep(q.p, D.i, vf); } }
      }
      // where the hand is after all
      const pt = _c.copy(q.p).clone(), n = q.n.set(0, 1, 0).clone(), wy = Math.atan2(fw.x, fw.z) + D.way * 0.9, face = _b.set(Math.sin(wy), 0, Math.cos(wy)).clone(); pt.y += Math.max(0, q.y); q.d.lerp(face, q.u < 1 || q.air > 0 ? Math.min(1, dt * 14) : this.fast ? 1 : Math.min(1, dt * 1.5)).normalize(); const d = q.d.clone(); let cu = q.u < 1 ? 0.42 * Math.sin(Math.PI * q.u) - 0.10 : 0, sp = 0;
      if (q.u < 1) { n.addScaledVector(face, 0.55 * Math.sin(Math.PI * q.u) * (q.u < 0.55 ? 1 : -0.5)).normalize(); }
      if (q.air > 0) {
        const F = D.q === 'F', r = F ? W.ff : W.fb, bl = mode === 'belly' ? 1 : 0, k = ss(q.air), dg = 16 * Math.sin(time * 9 + D.i * 1.7) * (1 - bl); const a = bl ? (F ? _a.set(D.e * 340, -150, -470) : _a.set(D.e * 290, -170, -500)) : _a.set(D.e * lerp(330, 300, Math.abs(r)), -210 + 60 * Math.abs(r) + dg, (F ? 60 : -40) + 380 * r); a.applyMatrix4(B); if (a.y < this.g + 8) a.y = this.g + 8; pt.lerp(a, k);
        if (bl) { n.lerp(_a.copy(sd).multiplyScalar(D.e * 0.7).addScaledVector(up, 0.7), k).normalize(); d.lerp(_a.copy(fw).multiplyScalar(-1).addScaledVector(sd, D.e * 0.25), k).normalize(); cu = lerp(cu, 0.12, k); } else { n.lerp(_a.copy(up).addScaledVector(fw, 0.8 * r), k).normalize(); d.lerp(_a.copy(fw).addScaledVector(up, -0.55 * (r >= 0 ? 1 : -0.6)).addScaledVector(sd, D.e * 0.35), k).normalize(); cu = lerp(cu, 0.30 - 0.45 * Math.max(0, r), k); sp = 0.8 * k; }
      }
      if (want) { q.hk = Math.min(want.k ?? 1, (q.hk || 0) + dt * 14); pt.lerp(want.p, q.hk); if (want.n) n.lerp(want.n, q.hk).normalize(); if (want.d) d.lerp(want.d, q.hk).normalize(); cu = lerp(cu, want.cu ?? 0, q.hk); sp = lerp(sp, want.sp ?? 0, q.hk); q.hw = pt.clone(); } else if (q.hk > 0) { q.hk = Math.max(0, q.hk - dt * 8); if (q.hw) pt.lerp(q.hw, ss(q.hk)); }
      // it does not get from one place to another between two pictures: whatever told it to be somewhere else at once, the difference is made up in a fifth of a second
      if (this.fast || !q.lp) { q.lp = pt.clone(); q.op = V3(); q.ov = V3(); q.nn = n.clone(); q.dd = d.clone(); } else { _a.copy(pt).sub(q.lp); const j = Math.min(_a.length(), Math.hypot(_a.x - this.mx, _a.y - this.my, _a.z - this.mz)); if (j > 34 + 0.35 * Math.hypot(this.mx, this.mz)) q.op.sub(_a).add(_b.set(this.mx, this.my, this.mz)); q.lp.copy(pt); const w = q.hk > 0.5 ? 34 : 24; let c = Math.max(1, Math.min(4, Math.ceil(dt / 0.009))); const h = dt / c; while (c--) { q.ov.addScaledVector(_b.copy(q.op).multiplyScalar(-w * w).addScaledVector(q.ov, -2 * w), h); q.op.addScaledVector(q.ov, h); } pt.add(q.op); if (pt.y < this.g + 6) pt.y = this.g + 6; const e = 1 - Math.exp(-dt * 22); n.copy(q.nn.lerp(n, e).normalize()); d.copy(q.dd.lerp(d, e).normalize()); }
      d.addScaledVector(n, -d.dot(n)).normalize(); const an = _a.copy(pt).addScaledVector(n, D.an * Z).clone(), pole = _b.copy(D.pole).applyQuaternion(this.q[D.j]).clone(), far = h.distanceTo(an) / ((D.L1 + D.L2) * Z), st = clamp(far * 1.02, 1, 1.22), [k, en, bn] = ik(h, an, D.L1 * Z * st, D.L2 * Z * st, pole); q.k.copy(k); q.an.copy(en); q.at.copy(en).addScaledVector(n, -D.an * Z);
      pair(M[D.b[0]], M[D.b[1]], h, k, en, bn); M[D.b[0]].scale(_s.set(Z, Z * st, Z)); M[D.b[1]].scale(_s.set(Z, Z * st, Z)); _x.crossVectors(d, n); M[D.b[2]].makeBasis(_x, d, n).scale(_s.set(Z, Z, Z)).setPosition(en);
      D.fr.forEach(([b, r], j) => { M[b].copy(M[D.b[2]]).multiply(r).multiply(_m.makeRotationFromEuler(_e.set(-cu * (1 + 0.08 * j), 0, sp * (j - 1.5) * -D.e * 0.16, 'YXZ'))); });
    }
  }

  // ---------------------------------------------------------------- its jaw and its gills, that trail after its head and never quite keep still
  mouth(dt, time) {
    const W = this.W, M = this.R, H = this.G[0], jw = (this.jw = Math.max(0, this.sp('jaw', W.jaw + 0.012 * Math.sin(time * 1.9), W.jz, dt, 0.66))); M[BI.jaw].copy(H).multiply(JR).multiply(_m.makeRotationX(jw * 0.98)); const pf = this.sp('puff', W.puff, 4, dt, 0.7); if (pf > 0.01) { M[BI.jaw].scale(_s.set(1 + 0.10 * pf, 1 + 0.35 * pf, 1)); this.K[1].scale(_s.set(1 + 0.34 * pf, 1 + 0.34 * pf, 1)); M[HI[1]].copy(this.K[1]); }
    const v = _a.setFromMatrixPosition(H), d = _b.copy(v).sub(this.lag); if (this.fast) this.lag.copy(v); this.lag.lerp(v, Math.min(1, dt * 8)); d.applyQuaternion(_q.copy(this.q[0]).invert()).multiplyScalar(1 / (420 * Z)); const dx = clamp(d.x, -0.9, 0.9), dy = clamp(d.y, -0.9, 0.9), dz = clamp(d.z, -0.4, 1);
    for (const g of GILLS) { const q = this.sp('g' + g.s + g.k, W.gf + 0.05 * Math.sin(time * (1.3 + 0.23 * g.k) + g.e * 1.3 + g.k * 2) + 0.12 * Math.max(0, Math.sin(time * 0.61 + g.k * 2.1 + g.e)) ** 9, 2.2 - 0.18 * g.k, dt, 0.42), fold = lerp(-0.92, 0.26, clamp(q, -0.15, 1.5)) - 0.75 * dz, s = 0.35 * dx * g.e;
      M[g.a].copy(H).multiply(g.ra).multiply(_m.makeRotationFromEuler(_e.set(fold - 0.4 * dy * (g.k === 0 ? 1 : 0.4), 0, s + 0.04 * Math.sin(time * 1.7 + g.k * 1.7 + g.e), 'YXZ'))); M[g.b].copy(M[g.a]).multiply(g.rb).multiply(_m.makeRotationFromEuler(_e.set(fold * 0.45 - 0.5 * dz + 0.07 * Math.sin(time * 2.3 + g.k * 1.3 + g.e * 0.6), 0, s * 1.2, 'YXZ'))); }
  }
  hang(dt) {
    const M = this.R, C = M[BI.collar].copy(this.G[1]).multiply(CR), B = this.bellS; _q.copy(this.q[1]); const down = _a.set(0, -1, 0).applyQuaternion(_q.invert()), wx = Math.atan2(-down.z, -down.y), wz = Math.atan2(down.x, -down.y); const h = Math.min(dt, 0.03); B.vx += ((wx - B.x) * 120 - B.vx * 3) * h; B.vz += ((wz - B.z) * 120 - B.vz * 3) * h; B.x = clamp(B.x + B.vx * h, -1.7, 1.7); B.z = clamp(B.z + B.vz * h, -1.7, 1.7);
    M[BI.bell].copy(C).multiply(BR).multiply(_m.makeRotationFromEuler(_e.set(-B.x, 0, B.z, 'YXZ')));
  }

  // ---------------------------------------------------------------- places on it
  on(b, x = 0, y = 0, z = 0) { return V3(x, y, z).applyMatrix4(this.R[BI[b]]); }
  snout(z = 820, y = 0) { return V3(0, y, z).applyMatrix4(this.G[0]); }
  maw() { return V3(0, -40, 520).applyMatrix4(this.G[0]); }
  mid(k) { return this.p[k].clone(); }
  fwd(k = 0) { return zOf(this.q[k], V3()); }
  tip() { return this.p[17].clone().addScaledVector(this.dir[7].d, 150 * Z); }
  // what of it can be touched: f(from, to, how thick, what it is)
  form(f) {
    const G = this.G, A = V3(), B = V3(); A.set(0, 20, 60).applyMatrix4(G[0]); B.set(0, 14, 640).applyMatrix4(G[0]); f(A, B, 235 * Z, 'Head'); if (this.jw > 0.2) { A.set(0, -60, 60).applyMatrix4(this.R[BI.jaw]); B.set(0, -80, 560).applyMatrix4(this.R[BI.jaw]); f(A, B, 165 * Z, 'Head'); }
    for (let k = 0; k < NH - 1; k++) f(A.copy(this.p[k]), B.copy(this.p[k + 1]), (RAD[k] + RAD[k + 1]) / 2 * Z * 1.04, k > 9 ? 'Tail' : 'Body');
    for (const g of GILLS) { A.setFromMatrixPosition(this.R[g.a]); B.set(0, g.L * 0.56, 0).applyMatrix4(this.R[g.b]); f(A, B, 128 * Z, 'Gill'); }
    for (const q of this.legs) { f(q.h, q.k, 112 * Z, 'Leg'); f(q.k, q.an, 88 * Z, 'Leg'); }
  }
}
const O0 = V3(0, 0, 0);
