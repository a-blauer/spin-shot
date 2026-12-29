// (NOTES 511) The hatchling: the dead dragon's last egg. Here is his body and how he moves it, and nothing else: whom he follows, what he burns and when he grows is the
// level's (rules_ribs.js, hatchling.js). One boned skin (tools/blender/beh_drake.py -> public/beh_drake.json, and his joints with it) for all three of his ages: while he
// is small his head is too big for him, his neck and his legs are short, and his wings and horns have yet to come.
//
// Lengths are his own centimetres in his own frame: x to his left as he stands (the model's +x), y up, z ahead. What is wanted of him goes into `want`; every channel gets
// there by itself, softly, so that anything may change at any moment:
//   v     how fast he runs (his own cm a second)       turn  how fast he turns (radians a second): he leans and his tail swings out
//   air   0 on his feet, 1 flying        flap  how hard his wings beat 0..1        glide  wings held out still 0..1      bank pitch  how he lies in the air (radians)
//   look  [yaw, pitch] where his head points, from where he faces (radians; pitch up is positive)
//   jaw   0..1    lid 0..1 shut    brow -1 kind .. 1 fierce    frill 0..1 spread      spread  0..1 how far his wings are open while he stands
//   crouch 0..1   rear 0..1 sits back on his haunches, breast up    coil -1..1 neck stretched out .. drawn back      lie 0..1 down on his belly, his head on the floor
//   puff  0..1 breast filled      shake 0..1      tilt  his head laid over to one side (radians)      wag 0..1 his tail beats from side to side      rear below 0: down in front, his hindquarters up      sit 0..1 on his haunches as a dog sits, his front feet on the ground
// (NOTES 554) What moves his weight goes a little past where it is going and settles (SPR); a foot that stands stays where it was put, however he turns over it, and is set down anew when it is too far from under him (plant); and he is
// never quite still: his weight goes from one side to the other
import * as THREE from 'three';
import { loadRig, Rigged } from './rigged.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q4 = () => new THREE.Quaternion(), M4 = () => new THREE.Matrix4(), TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const X = V3(1, 0, 0), Y = V3(0, 1, 0), Z = V3(0, 0, 1), rx = (a) => Q4().setFromAxisAngle(X, a), ry = (a) => Q4().setFromAxisAngle(Y, a), rz = (a) => Q4().setFromAxisAngle(Z, a);
// what grows and what does not: at one, two and three
const AGE = {
  size: [1.6, 2.9, 5.2], head: [1.42, 1.14, 0.98], eye: [1.16, 1.05, 0.94], neck: [0.60, 0.94, 1.16], leg: [0.66, 0.92, 1.0], girth: [1.12, 1.03, 1.0], tail: [0.66, 0.92, 1.12], wing: [0.46, 0.80, 1.26], horn: [0.26, 0.74, 1.2], paw: [1.14, 1.08, 1.0], frill: [0.9, 1.0, 1.1], snout: [0.84, 0.95, 1.04],
};
const aged = (k, s) => { const L = AGE[k], u = clamp(s - 1, 0, 2), i = u >= 1 ? 1 : 0; return lerp(L[i], L[i + 1], u - i); };
export const sizeAt = (s) => aged('size', s);
// a bone's own frame: y along it, x kept to the side it is given
const _y = V3(), _x = V3(), _z = V3();
const side = (m, p0, p1, xr) => { _y.copy(p1).sub(p0).normalize(); _x.copy(xr).addScaledVector(_y, -xr.dot(_y)).normalize(); _z.crossVectors(_x, _y); return m.makeBasis(_x, _y, _z).setPosition(p0); };
const face = (m, p0, p1, zr) => { _y.copy(p1).sub(p0).normalize(); _z.copy(zr).addScaledVector(_y, -zr.dot(_y)); if (_z.lengthSq() < 1e-8) _z.set(_y.y, _y.z, _y.x).addScaledVector(_y, -(_y.y * _y.x + _y.z * _y.y + _y.x * _y.z)); _z.normalize(); _x.crossVectors(_y, _z); return m.makeBasis(_x, _y, _z).setPosition(p0); };
// two bones from s to t; pole: the way the joint between them goes
const knee = (s, t, a, b, pole) => { const d = t.clone().sub(s), L = clamp(d.length(), Math.abs(a - b) + 1, (a + b) * 0.996); d.normalize(); const n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), c = (a * a + L * L - b * b) / (2 * a * L), q = Math.sqrt(Math.max(0, 1 - c * c)); return [s.clone().addScaledVector(d, a * c).addScaledVector(n, a * q), s.clone().addScaledVector(d, L)]; };
const REST = { v: 0, turn: 0, air: 0, flap: 0, glide: 0, bank: 0, pitch: 0, yaw: 0, up: 0, jaw: 0, lid: 0.06, brow: 0, frill: 0.5, spread: 0, crouch: 0, rear: 0, coil: 0, lie: 0, puff: 0, shake: 0, gx: 0, gy: 0, hop: 0, dip: 0, tilt: 0, wag: 0, sit: 0 };
const FAST = { v: 7, turn: 5, air: 4, flap: 5, glide: 4, bank: 3.4, pitch: 3.4, yaw: 8, up: 8, jaw: 14, lid: 22, brow: 6, frill: 9, spread: 7, crouch: 9, rear: 6, coil: 8, lie: 1.6, puff: 6, shake: 12, gx: 14, gy: 14, hop: 12, dip: 6, wag: 5 };
const SPR = { up: [3.2, 0.72], gx: [3.2, 0.72], tilt: [2.1, 0.58], rear: [1.6, 0.62], sit: [1.7, 0.58], crouch: [2.3, 0.5], coil: [2.5, 0.6], hop: [2.6, 0.55], spread: [2.1, 0.66], frill: [3.2, 0.5], puff: [1.8, 0.75], dip: [2.2, 0.62] };   // times a second it would swing, and how soon it stops (1: at once)
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// (NOTES 515) What of him comes between your eyes and what you are looking at is seen through: a hole in him round the middle of your view, its edge in dots. uSee: how much of it there is
// (0 none), from how far off the middle it closes and where he is whole (tangents of the angle), and how far away he may be for it
const seeThrough = (m) => { m.uniforms.uSee = { value: new THREE.Vector4(0, 0.2, 0.5, 1e6) }; m.fragmentShader = m.fragmentShader.replace('void main() {', `uniform vec4 uSee;
    void main() {
      if (uSee.x > 0.003) { vec3 sv = (viewMatrix * vec4(vW, 1.0)).xyz; float sk = 1.0 - uSee.x * (1.0 - smoothstep(uSee.y, uSee.z, length(sv.xy) / max(1.0, -sv.z))) * (1.0 - smoothstep(uSee.w * 0.8, uSee.w, -sv.z)); vec2 sa = mod(floor(gl_FragCoord.xy), 2.0), sb = mod(floor(gl_FragCoord.xy * 0.5), 2.0); if (sk < (4.0 * mod(2.0 * sa.x + 3.0 * sa.y, 4.0) + mod(2.0 * sb.x + 3.0 * sb.y, 4.0) + 0.5) / 16.0) discard; }`); };

export class Drake {
  constructor(root) {
    this.root = root; this.G = new THREE.Group(); root.add(this.G); this.pos = V3(); this.yaw = 0; this.s = 1; this.want = { ...REST }; this.c = { ...REST }; this.cv = {}; this.ft = [0, 1, 2, 3].map(() => ({ on: false, X: 0, Z: 0, A: 0, u: 1, fx: 0, fz: 0, fa: 0 })); this.t = 0; this.ph = 0; this.fp = 0; this.sw = 0; this.sv = 0; this.nextBlink = 2; this.blink = 0; this.glow = 0; this.on = true; this.rig = null; this.W = M4();
    this.ready = loadRig('drake').then((D) => { if (!D || this.gone) return false; this.build(D); return true; });
  }
  build(D) {
    const P = (this.P = {}), g = D.points, v = (a) => V3(a[0], a[1], a[2]); for (const k of ['hip', 'bel', 'che', 'n1', 'n2', 'n3', 'hd', 'nose', 'jw', 'mouth']) P[k] = v(g[k]); P.tl = g.tl.map(v); this.sides = [-1, 1].map((e) => { const S = { e }; for (const k of ['fu', 'fl', 'fp', 'hu', 'hl', 'hm', 'hp', 'wa', 'wf', 'ww', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'ho', 'fr', 'ey', 'eo', 'br']) S[k] = V3(g[k][0] * e, g[k][1], g[k][2]); return S; });
    const B = {}, T = (n, p) => (B[n] = M4().makeTranslation(p.x, p.y, p.z)); T('hip', P.hip); T('bel', P.bel); T('che', P.che); T('head', P.hd); T('jaw', P.jw); this.L = {};
    const along = (n, a, b) => { B[n] = side(M4(), a, b, X); this.L[n] = a.distanceTo(b); }; along('n1', P.n1, P.n2); along('n2', P.n2, P.n3); along('n3', P.n3, P.hd); for (let i = 0; i < 6; i++) along('t' + (i + 1), P.tl[i], P.tl[i + 1]);
    for (const S of this.sides) { const s = (S.s = S.e < 0 ? 'L' : 'R'); along('fu' + s, S.fu, S.fl); along('fl' + s, S.fl, S.fp); T('fp' + s, S.fp); along('hu' + s, S.hu, S.hl); along('hl' + s, S.hl, S.hm); along('hm' + s, S.hm, S.hp); T('hp' + s, S.hp); T('ho' + s, S.ho); T('fr' + s, S.fr); T('ld' + s, S.ey); T('ey' + s, S.ey); T('br' + s, S.br);
      // the wings: each length of them as it lies spread out, and as it lies folded along his side, both in the frame of his breast
      S.W = []; const w = (n, a, b, fold, zr) => { B[n + s] = face(M4(), a, b, Y); const q0 = Q4().setFromRotationMatrix(B[n + s]), q1 = Q4().setFromRotationMatrix(face(M4(), V3(), V3(fold[0] * S.e, fold[1], fold[2]), V3(zr[0] * S.e, zr[1], zr[2]))); S.W.push({ n: n + s, q0, q1, L: a.distanceTo(b) }); }, O = [1, 0.25, 0.05];
      w('wa', S.wa, S.wf, [0.24, 0.10, -0.965], [0.9, 0.4, 0.3]); w('wf', S.wf, S.ww, [0.10, 0.24, 0.965], O); w('a1', S.ww, S.a1, [0.06, -0.10, -0.99], O); w('a2', S.a1, S.a2, [-0.06, -0.20, -0.98], O); w('b1', S.ww, S.b1, [0.07, -0.20, -0.975], O); w('b2', S.b1, S.b2, [-0.06, -0.30, -0.95], O); w('c1', S.ww, S.c1, [0.06, -0.31, -0.95], O); w('c2', S.c1, S.c2, [-0.06, -0.42, -0.90], O);
      S.lidAx = V3().crossVectors(V3(0, 1, 0).addScaledVector(S.eo, -S.eo.y).normalize(), S.eo).normalize(); { const u = V3(-10.6 * S.e, 0, 21).normalize(); S.brAx = V3().crossVectors(u, Y).normalize(); } }
    this.B0 = B; this.names = D.bones; this.rig = new Rigged(D); this.rig.bind(D.bones.map((n) => B[n])); this.M = {}; for (const n of D.bones) this.M[n] = M4(); this.G.add(this.rig.mesh); this.rig.mesh.castShadow = true; seeThrough(this.rig.mesh.material); this.see = 0; this.R0 = {}; for (const n of D.bones) this.R0[n] = Q4().setFromRotationMatrix(B[n]);
    this.pose(0.0001); this.show(this.on);
  }
  show(on) { this.on = on; this.G.visible = on; }
  off() { this.gone = true; this.root.remove(this.G); if (this.rig) this.rig.dispose(); }
  get size() { return aged('size', this.s) * (1 + (this.swell || 0)); }
  // k: how much; a, b: the hole's inner and outer edge; far: he is whole from this far on
  through(k, a, b, far, dt) { if (!this.rig) return; this.see += (k - this.see) * (1 - Math.exp(-dt * (k > this.see ? 12 : 5))); this.rig.mesh.material.uniforms.uSee.value.set(this.see, a, b, far); }
  // how high the line of his back is over his feet, his own size counted in
  get tall() { return this.size * 74 * aged('leg', this.s) + 20; }

  // one step of time. Everything is worked out from the channels, so there is no order in which things have to happen
  pose(dt) {
    const C = this.c, W = this.want; this.t += dt; const t = this.t; { const kq = lerp(1.2, 0.84, clamp((this.s - 1) / 2, 0, 1)) * TAU, n = Math.max(1, Math.ceil(Math.min(dt, 0.1) * 130)), h = Math.min(dt, 0.1) / n; for (const k in REST) { const Q = SPR[k]; if (!Q) { C[k] += (W[k] - C[k]) * (1 - Math.exp(-dt * FAST[k])); continue; } const w = Q[0] * kq; let v = this.cv[k] || 0, x = C[k]; for (let i = 0; i < n; i++) { v += (w * w * (W[k] - x) - 2 * Q[1] * w * v) * h; x += v * h; } C[k] = x; this.cv[k] = v; } } if (!this.rig) return;
    // he blinks
    this.nextBlink -= dt; if (this.nextBlink < 0) { this.nextBlink = 1.6 + Math.random() * 3.4; this.blink = 0.16; } this.blink = Math.max(0, this.blink - dt); const lid = clamp(Math.max(C.lid, this.blink > 0 ? Math.sin(this.blink / 0.16 * Math.PI) : 0), 0, 1);
    const s = this.s, kH = aged('head', s), kN = aged('neck', s), kL = aged('leg', s), kG = aged('girth', s), kT = aged('tail', s), kW = aged('wing', s), kP = aged('paw', s), P = this.P, M = this.M, air = C.air, gd = 1 - air, lie = C.lie * gd;
    // ---- the stride: how far he has come decides where in it he is
    const v = C.v, st = lerp(62, 200, sst(40, 330, v)) * lerp(0.8, 1, (s - 1) / 2), run = sst(150, 300, v), go = sst(6, 40, v); this.ph = (this.ph + dt * v / st) % 1; const ph = this.ph, duty = lerp(0.60, 0.34, run), A = Math.min(st * duty, 78 * kL) * go, lift = lerp(11, 24, run) * kL * go;
    const foot = (o) => { const f = ((ph + o) % 1 + 1) % 1; if (f < duty) { const u = f / duty; return [A * (0.5 - u), 0, 0]; } const u = (f - duty) / (1 - duty), e = u * u * (3 - 2 * u); return [A * (e - 0.5), lift * Math.sin(Math.PI * u), -Math.sin(Math.PI * Math.min(1, u * 1.35)) * 0.9 * (u < 0.74 ? 1 : 0.0) * go + (u > 0.6 ? 0.25 * Math.sin((u - 0.6) / 0.4 * Math.PI) : 0)]; };
    const O = [[lerp(0, 0.50, run), lerp(0.5, 0.62, run)], [lerp(0.5, 0.0, run), lerp(0, 0.12, run)]];   // [front left, right], [hind left, right]: at a trot the corners go together; at a gallop first the hind ones, then the front
    const beat = Math.cos((ph + 0.16) * TAU) * run * go, bob = (go * (1 - run) * 2.4 * Math.cos(ph * TAU * 2 + 0.6) + run * 5.5 * Math.cos((ph + 0.42) * TAU)) * kL, breath = Math.sin(t * lerp(2.6, 1.2, (s - 1) / 2));
    // ---- the trunk
    const sits = Math.max(0, C.rear), sat = clamp(C.sit, 0, 1.15) * gd * (1 - lie), still = gd * (1 - lie) * (1 - sst(8, 60, v)), kt = lerp(1, 0.62, (s - 1) / 2), sway = still * (0.62 * Math.sin(t * 1.12 * kt) + 0.38 * Math.sin(t * 0.47 * kt + 1.7)); this.sway = sway; const stand = (16 * kP + 74 * kL), lowBy = (C.crouch * 0.42 + lie * 0.66) * 66 * kL, tip = C.rear * 0.72 * gd + sat * 0.50, shake = C.shake * Math.sin(t * 34) * 0.16;
    const fl = this.fp, wingUp = Math.sin(fl), qB = ry(C.yaw).multiply(rx(-C.pitch * air - tip + beat * 0.10 + 0.05 * C.crouch * gd - 0.02 * breath * gd)).multiply(rz(C.bank * air + shake - clamp(C.turn, -3, 3) * 0.075 * go * gd - sway * 0.034)), C0 = V3(0, 92, -10), c = V3(sway * 3.6 * kL, stand + 2 - Math.abs(sway) * 1.1 + bob * gd - lowBy + C.hop + air * wingUp * -5 * C.flap - C.rear * 0.72 * gd * 6 - sat * 21 * kL, -10 - tip * 26), flex = beat * 0.24 + air * 0.05 + tip * 0.25;
    const q = { bel: qB.clone(), hip: qB.clone().multiply(rx(flex * 0.8 - tip * 0.1)).multiply(ry(-clamp(C.turn, -2.5, 2.5) * 0.09 * gd + sway * 0.05 + C.wag * Math.sin(t * TAU * 2.6 * kt) * 0.055 * gd)), che: qB.clone().multiply(rx(-flex * 0.8 - tip * 0.12 - 0.05 * C.puff)).multiply(ry(clamp(C.turn, -2.5, 2.5) * 0.09)) }, p = {};
    p.bel = c.clone().add(P.bel.clone().sub(C0).applyQuaternion(q.bel)); p.hip = p.bel.clone().add(P.hip.clone().sub(P.bel).applyQuaternion(q.bel)); p.che = p.bel.clone().add(P.che.clone().sub(P.bel).applyQuaternion(q.bel));
    const swellB = 1 + 0.02 * breath + 0.13 * C.puff, set = (n, pp, qq, a = 1, b = a, e = a) => { M[n].compose(pp, qq, _s.set(a, b, e)); };
    set('hip', p.hip, q.hip, kG, kG, 1); set('bel', p.bel, q.bel, kG * (1 + 0.015 * breath), kG * (1 + 0.02 * breath), 1); set('che', p.che, q.che, kG * swellB, kG * swellB, 1);
    const on = (b, a, base) => { const d = a.clone().sub(P[base]); d.x *= kG; d.y *= kG; return d.applyQuaternion(q[b]).add(p[b]); };
    // a length of him along a line, stretched to its age: from here, turned so; gives back where it ends
    const line = (n, a, qq, k, r) => { const L = this.L[n]; M[n].compose(a, _q.copy(qq).multiply(this.R0[n]), _s.set(r, k, r)); return a.clone().add(_v.set(0, L * k, 0).applyQuaternion(_q)); };
    // ---- the neck and the head. The head looks where it is told; the neck gives a part of the way
    const aim = Q4().setFromEuler(_e.set(-(C.up + (gd < 0.5 ? 0 : 0)) + lie * 0.16, C.yaw + 0, shake * 1.4, 'YXZ')), nk = { up: C.up * 0.5 + 0.03 * breath * gd, coil: C.coil, dn: lie * 1.50 + C.crouch * 0.42 * gd + C.dip };
    { const y3 = C.gx * 0.62, L3 = [0.24, 0.36, 0.40], cl = [-0.55, 0.12, 0.62], fw = air * (0.92 - 0.5 * C.coil) + run * go * 0.34 * gd, dn = [nk.dn * 0.82 + fw * 0.62, nk.dn * 0.34 + fw * 0.36, nk.dn * -0.24 - fw * 0.02]; let a = on('che', P.n1, 'che'), qq = q.che.clone(); const kr = lerp(1.0, 1, 0); for (let i = 0; i < 3; i++) { qq = qq.multiply(ry(y3 * L3[i])).multiply(rz(C.tilt * 0.22 * L3[i])).multiply(rx(-(nk.up * L3[i]) + cl[i] * nk.coil * 0.8 + dn[i] - tip * -0.22)); a = line('n' + (i + 1), a, qq, kN, kr); } p.head = a; q.neck = qq; }
    const lk = Q4().setFromEuler(_e.set(-C.up + lie * 0.10 - air * C.pitch * 0.35, C.gx + C.yaw, shake * 1.6 + C.bank * air * 0.35 + C.tilt + sway * 0.03, 'YXZ')); q.head = lk; void aim; const kS = aged('snout', s), kB = lerp(1.05, 1, clamp(s - 1, 0, 1)); set('head', p.head, q.head, kH * kB, kH * kB, kH * kS); const hdp = (a) => { const d = a.clone().sub(P.hd); d.x *= kB; d.y *= kB; d.z *= kS; return d.multiplyScalar(kH).applyQuaternion(q.head).add(p.head); };
    set('jaw', hdp(P.jw), Q4().copy(q.head).multiply(rx(C.jaw * 0.62)), kH * kB, kH * kB, kH * kS); const kE = aged('eye', s), kO = aged('horn', s), kF = aged('frill', s);
    for (const S of this.sides) { const n = S.s, e = S.e; set('ho' + n, hdp(S.ho), q.head, kH * lerp(0.62, 1, clamp(kO, 0, 1)) * lerp(1, 1.1, sst(1, 1.2, kO)), kH * kO, kH * kO); set('fr' + n, hdp(S.fr), Q4().copy(q.head).multiply(ry(e * lerp(-0.62, 0.42, C.frill))).multiply(rz(e * lerp(-0.30, 0.10, C.frill))), kH * kF * lerp(0.86, 1, C.frill));
      set('ey' + n, hdp(S.ey), Q4().copy(q.head).multiply(ry(clamp(this.eyeX || 0, -0.32, 0.32))).multiply(rx(clamp(-(this.eyeY || 0), -0.25, 0.25))), kH * kE); set('ld' + n, hdp(S.ey), Q4().copy(q.head).multiply(Q4().setFromAxisAngle(S.lidAx, lid * 1.12 - 0.10)), kH * kE); set('br' + n, hdp(S.br), Q4().copy(q.head).multiply(Q4().setFromAxisAngle(S.brAx, 0.03 - 0.10 * C.brow)), kH * lerp(1, 1.04, kE - 1)); }
    // ---- the tail: it goes after him
    { const w = go * lerp(0.20, 0.10, run) + 0.05 + air * 0.05, a0 = lerp(-0.10, 0.30, go * run * gd) + air * -0.12 + tip * 1.05 + lie * -0.36; this.sv += ((-clamp(C.turn, -3, 3) * 0.55 - this.sw) * 40 - this.sv * 7) * Math.min(dt, 0.05); this.sw += this.sv * Math.min(dt, 0.05); let a = on('hip', P.tl[0], 'hip'), qq = q.hip.clone().multiply(rx(a0)); const f = t * lerp(1.7, 1.1, (s - 1) / 2) + ph * TAU; for (let i = 0; i < 6; i++) { const u = (i + 1) / 6; qq = qq.multiply(ry((Math.sin(f - i * 0.75) * w + this.sw * 0.30 + lie * 0.42 + C.wag * 0.30 * Math.sin(t * TAU * 2.6 * kt - i * 0.62)) * (0.45 + 0.75 * u))).multiply(rx((lie ? 0.075 * lie : 0) + (Math.sin(f * 1.3 - i * 0.8) * 0.045) + tip * 0.10 + air * Math.sin(fl - 0.8 - i * 0.55) * 0.06 * C.flap - beat * 0.05)); a = line('t' + (i + 1), a, qq, kT, lerp(1.02, 0.96, (s - 1) / 2)); } this.tip = a; }
    // ---- his legs. On the ground a foot is where it stands; in the air they hang back under him
    const bodyLat = V3(1, 0, 0).applyQuaternion(q.bel), fwd = V3(0, 0, 1).applyQuaternion(q.bel), upB = V3(0, 1, 0).applyQuaternion(q.bel);
    const wp = still * (1 - sst(0.05, 0.4, air));
    for (const S of this.sides) { const n = S.s, i = S.e < 0 ? 0 : 1, e = S.e;
      { const s0 = on('che', S.fu, 'che'), [z, y, toe] = foot(O[0][i]), wx = lerp(e * 22 * lerp(1.06, 1, (s - 1) / 2), e * 17, run * go), pf = this.plant(i, wx, 32, wp * (1 - sst(0.15, 0.5, sits)), dt, kL), G0 = V3(wx, 16 * kP + y, 32 + z), R0 = V3(wx, 16 * kP + 66 * kL, 40 + 6 * Math.sin(t * 5 + i * 3)), L0 = V3(e * 27, 15 * kP, 58), F0 = p.che.clone().addScaledVector(bodyLat, e * 17).addScaledVector(upB, -44 * kL).addScaledVector(fwd, 2); if (pf) { G0.x = lerp(G0.x, pf[0], wp); G0.y += pf[1] * wp; G0.z = lerp(G0.z, pf[2], wp); } const T = G0.lerp(L0, lie).lerp(R0, sits * gd).lerp(F0, air), [k, w] = knee(s0, T, this.L['fu' + n] * kL, this.L['fl' + n] * kL, fwd.clone().multiplyScalar(-1).addScaledVector(upB, air * 0.4)), tp = toe * gd + air * -1.15 + sits * gd * -0.7;
        side(M['fu' + n], s0, k, bodyLat).scale(_s.set(1, kL * s0.distanceTo(k) / (this.L['fu' + n] * kL), 1)); side(M['fl' + n], k, w, bodyLat).scale(_s.set(1, kL, 1)); set('fp' + n, w, Q4().slerpQuaternions(ry(C.yaw * 0.6 + (pf ? pf[3] * wp : 0)), q.bel, air).multiply(rx(-tp)), kP); }
      { const s0 = on('hip', S.hu, 'hip'), [z, y, toe] = foot(O[1][i]), wx = lerp(e * 24, e * 20, run * go), lean = lerp(0, -0.55, clamp(-toe, 0, 1)) + (z < -10 ? (-z - 10) * -0.008 : 0) + (lie + sat * 0.86) * 0.98, hz = -42 + (tip > 0 ? tip * 10 : 0) - 8 * sits + sat * 19, pf = this.plant(2 + i, wx + e * 7 * sat, hz, wp, dt, kL), B = (pf ? V3(lerp(wx + e * 7 * sat, pf[0], wp), 9 * kP + y + pf[1] * wp, lerp(hz + z, pf[2], wp)) : V3(wx, 9 * kP + y, hz + z)).lerp(V3(e * 33, 8 * kP, -20), lie).lerp(p.hip.clone().addScaledVector(bodyLat, e * 18).addScaledVector(upB, -40 * kL).addScaledVector(fwd, -58 * kL), air), hm = S.hm.clone().sub(S.hp); hm.x = 0; hm.multiplyScalar(kL).applyQuaternion(rx(-lean * gd - air * 1.25)).applyQuaternion(Q4().slerpQuaternions(_i, q.bel, air)).add(B); const [k, h] = knee(s0, hm, this.L['hu' + n] * kL, this.L['hl' + n] * kL, fwd.clone().addScaledVector(upB, 0.25)), end = B;
        side(M['hu' + n], s0, k, bodyLat).scale(_s.set(1, kL, 1)); side(M['hl' + n], k, h, bodyLat).scale(_s.set(1, kL, 1)); side(M['hm' + n], h, end, bodyLat).scale(_s.set(1, kL * h.distanceTo(end) / (this.L['hm' + n] * kL), 1)); set('hp' + n, end, Q4().slerpQuaternions(pf ? ry(pf[3] * wp) : _i, q.bel, air).multiply(rx(-toe * gd * -0.8 + air * 1.5)), kP); } }
    // ---- his wings. How fast they beat goes with his size
    { const hz = lerp(3.6, 1.15, (s - 1) / 2) * lerp(1, 1.25, C.flap * (1 - C.glide)); this.fp = (this.fp + dt * hz * TAU * (0.25 + 0.75 * clamp(C.flap, 0, 1)) * (air > 0.02 || C.flap > 0.02 ? 1 : 0)) % TAU; const fold = clamp(1 - Math.max(air, C.spread) * 1.05, 0, 1), fd = fold * fold * (3 - 2 * fold), k = C.flap * (1 - 0.75 * C.glide), a = Math.sin(this.fp) * 0.78 * k + 0.16 * (1 - k) + 0.10 * C.glide, lag = Math.sin(this.fp - 0.75) * 0.62 * k, lag2 = Math.sin(this.fp - 1.45) * 0.42 * k, up = Math.max(0, Math.cos(this.fp)) * k, sp = C.spread * gd, raise = sp * 0.55 + 0.04 * breath;
      for (const S of this.sides) { const e = S.e; let at = on('che', S.wa, 'che'); const o = [], tw = rx(-0.22 * k * Math.cos(this.fp) - 0.10 * C.glide), seg = (j, ang, base, len, r) => { const w = S.W[j], qs = rz(e * ang).multiply(_q2.copy(tw)).multiply(w.q0), f = clamp(fd + (j > 1 && !fold ? up * 0.10 : 0), 0, 1), qq = Q4().slerpQuaternions(qs, w.q1, f), wq = q.che.clone().multiply(qq); M[w.n].compose(base, wq, _s.set(r, len, r)); return base.clone().add(_v.set(0, w.L * len, 0).applyQuaternion(wq)); };
        const r = lerp(0.82, 1.06, (s - 1) / 2), A1 = a + raise, A2 = A1 * 0.55 + lag, A3 = A2 * 0.7 + lag2; at = seg(0, A1, at, kW, r); at = seg(1, A2, at, kW, r); for (const j of [2, 4, 6]) { const m = seg(j, A3, at, kW, r * 0.96); seg(j + 1, A3 + lag2 * 0.8, m, kW, r * 0.96); } o.push(at); S.wrist = at; } }
    // ---- and all of it to where he is
    this.p = p; this.q = q; const k = this.size; this.W.compose(this.pos, _q.setFromAxisAngle(Y, this.yaw), _s.set(k, k, k)); this.rig.mesh.matrix.copy(this.W); this.rig.mesh.matrixWorldNeedsUpdate = true; this.rig.pose(this.names.map((n) => M[n])); if (this.rig.mesh.material.uniforms.uGlow) this.rig.mesh.material.uniforms.uGlow.value = this.glow;
  }
  // a foot that stands: its place in his own frame, how high it is lifted, and how far it is turned from the way he faces. j: 0 1 the front ones, 2 3 the hind ones; hx, hz: where it belongs; w: how much he stands at all
  plant(j, hx, hz, w, dt, kL) {
    const F = this.ft[j], k = this.size; if (w < 0.04) { F.on = false; F.u = 1; return null; }
    const out = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return [this.pos.x + k * (x * c + z * s), this.pos.z + k * (z * c - x * s)]; }, c0 = Math.cos(this.yaw), s0 = Math.sin(this.yaw), inn = () => { const a = (F.X - this.pos.x) / k, b = (F.Z - this.pos.z) / k; return [a * c0 - b * s0, a * s0 + b * c0]; };
    if (!F.on) { [F.X, F.Z] = out(hx, hz, this.yaw); F.A = this.yaw; F.on = true; F.u = 1; } let [x, z] = inn(); const e = Math.hypot(hx - x, hz - z), da = wrap(this.yaw - F.A), A = this.ft[j ^ 1], B = this.ft[(3 - j) ^ 1], C = this.ft[3 - j];
    if (e > 46) { [F.X, F.Z] = out(hx, hz, this.yaw); F.A = this.yaw; F.u = 1; }   // (he was somewhere else a moment ago)
    else if (F.u >= 1 && (e > 6.5 || Math.abs(da) > 0.34) && A.u >= 0.8 && B.u >= 0.8 && (C.u >= 1 || C.u < 0.35)) { F.u = 0; F.fx = F.X; F.fz = F.Z; F.fa = F.A; }
    let y = 0; if (F.u < 1) { F.u = Math.min(1, F.u + dt / lerp(0.15, 0.25, clamp((this.s - 1) / 2, 0, 1))); const q = F.u * F.u * (3 - 2 * F.u), ya = this.yaw + clamp(this.c.turn, -3, 3) * 0.09, [X, Z] = out(hx, hz, ya); F.X = lerp(F.fx, X, q); F.Z = lerp(F.fz, Z, q); F.A = F.fa + wrap(ya - F.fa) * q; y = Math.sin(Math.PI * F.u) * (9 + Math.min(7, e * 0.5)) * kL; }
    [x, z] = inn(); return [x, y, z, clamp(wrap(F.A - this.yaw), -0.7, 0.7)];
  }
  // where his mouth is and which way it blows; where one sits on him (between the shoulders, behind the neck), and which way is up there
  mouth(out = V3(), dir = null) { if (!this.rig) return out.copy(this.pos); const kH = aged('head', this.s); out.copy(this.P.mouth).sub(this.P.hd); out.z *= aged('snout', this.s); out.multiplyScalar(kH).applyQuaternion(this.q.head).add(this.p.head).applyMatrix4(this.W); if (dir) dir.set(0, -0.06, 1).applyQuaternion(this.q.head).applyQuaternion(_q.setFromAxisAngle(Y, this.yaw)).normalize(); return out; }
  head(out = V3()) { return this.rig ? out.copy(this.p.head).applyMatrix4(this.W) : out.copy(this.pos); }
  seat(out = V3(), up = 0, back = 0) { if (!this.rig) return out.copy(this.pos); return out.set(0, 112 + up, 14 - back).sub(this.P.che).applyQuaternion(this.q.che).add(this.p.che).applyMatrix4(this.W); }
}
const _s = V3(), _v = V3(), _q = Q4(), _q2 = Q4(), _i = Q4(), _e = new THREE.Euler();
void sst;
