// (NOTES 455) The Keepbreaker, the first chapter's Behemoth: what had its arm through the Keep. A giant of root that has got up with
// the castle on it, loose in the castle's own court. It is in there with you: it walks, and you fight round its feet.
// (NOTES 461) It can be hurt anywhere, all the time, and the inside of its mouth takes the most: no sacs to shoot, no lying down open.
//   - Most of the time its mouth hangs open. It shuts it to charge and to bite.
//   - The crews on the walls knock two storeys off the tower on its back as it weakens. At a third of its life it pulls off what is left
//     of it and uses that.
// Where it stands (B: x, y, which way it faces), each foot and each hand are placed by the move being played, by the move's own clock, so
// every machine has it in the same place. The skin is one boned mesh (tools/blender/beh_keep.py); the castle on it is props_giant.js.
// (NOTES 485) It stands there at less than half the size it was made at, so that there is room round it and its head is not in the clouds: Z is what
// one of its own measures is on the ground. at(), off() and rel() go between the two: joints, poses and how far it reaches are in its own; where it
// stands, where its feet are, and the marks on the floor are in the court's.
import * as THREE from 'three';
import { DATA } from './data.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId, lookOf } from './world.js';
import { loadRig, Rigged } from './rigged.js';
import { Fight, softGlow, V3, TAU, clamp, rnd, ss, lerp, eout, ein, seg, rayCap, nearCaps } from './beh.js';
import * as G_ from './props_giant.js';
import * as C from './props_castle.js';
import { shape } from './propkit.js';
import { bend, frame, ik, pair, carry } from './limbs.js';
import { gnome } from './rules_ch1.js';
import { animateCharacter } from './character.js';

export const COURT = { R: 3700, wall: 3990, walk: 2650, trebs: [[-4620, -1500], [4620, -1500]], from: [0, 5450] };
export const walkable = (x, y) => Math.hypot(x, y) < COURT.R;
// the joints as it was sculpted (beh_keep.py): shoulder, elbow, wrist, knuckles; hip, knee, ankle; the waist and the neck
const J = { sh: [1180, 3060, 40], el: [1960, 2230, -100], wr: [2560, 1130, 320], tip: [2790, 560, 440], hp: [470, 1760, 0], kn: [650, 1000, 200], an: [670, 250, -40], pel: [0, 1800, 0], waist: [0, 2080, 0], neck: [0, 2960, 880], tow: [0, 3330, -600] };
const of = (a, b) => V3(...a).distanceTo(V3(...b)), A1 = of(J.sh, J.el), A2 = of(J.el, J.wr), L1 = of(J.hp, J.kn), L2 = of(J.kn, J.an);
const PH = { rise: 0, fight: 1, dead: 6 }, GAP = [0.5, 0.38, 0.28], HOLD = [0.6, 0.5, 0.42], TEMPO = [1.02, 1.1, 1.2], HIDE = 0.9, MOUTH = 1.15;   // HIDE, MOUTH: how much of a hit gets through its body, and into its mouth (where it counts as one to the head as well)
const STONEC = [0.74, 0.68, 0.56], EARTH = [0.46, 0.38, 0.29], LIT = [1, 0.72, 0.28];
const FOOT = [[462, -345, 480, 600], [610, -60, 340, 205], [330, -640, -330, 345], [455, 470, 770, 330], [330, 760, 1080, 230]];   // a foot as blocks: half its width, from, to (ahead), how high
const JAW = (q) => -1.42 + q * 2.5;   // the drawbridge: 0 shut, 0.57 straight out, 1 hanging open
const Z = 0.45, Q3 = (x, y, z) => V3(x * Z, y * Z, z * Z), HITS = { step: 330, fist: 430, stomp: 480, bite: 400, lump: 390, body: 520, club: 400, leap: 690, rock: 335, clap: 250, ball: 235 };   // Q3: a step of its own, in the world. HITS: how far round it each blow hurts, in the court's
const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a)), side = (i) => (i ? 1 : -1);
const _o = V3(), _d = V3(), _m4 = new THREE.Matrix4(), ZZ = V3(Z, Z, Z);

export class Keepbreaker extends Fight {
  constructor(g, D) {
    super(g, D); this.B = { x: COURT.from[0], y: COURT.from[1], a: Math.PI }; this.L = { f: 0.2, s: 0, y: 0, hz: 0.6, hip: -60, bk: 0, sd: 0, jaw: 0.25 }; this.look = this.w(0, 0, 200); this.kneel = 0; this.sty = 3; this.club = false; this.hat = true; this.dieT = 7.6; this.time2 = 0; this.crewT = 0; this.out = 1; this.build();
  }
  bossIdx() { return DATA.bosses.findIndex((b) => b.raid && b.name === 'The Keepbreaker'); }
  bossE() { const b = this.g.boss; return b && b.boss && b.boss.raid ? b : null; }

  // ---------------------------------------------------------------- what it is
  piece(pair, parent, x = 0, y = 0, z = 0, mat = null) { const g = PRIM.GEOS[shapeId(pair[0], pair[1])], w = lookOf(pair[0]).wall; g.userData.keep = true; const m = new THREE.Mesh(g, mat || (w ? this.matW[w] : this.mat0)); m.position.set(x, z, y); parent.add(m); return m; }   // places are the shapes' own: x, y ahead, z up
  build() {
    this.madeAhead([0, 1, 2, 3, 4, 5].map((i) => G_.gChunk(i))); const S = this.root; this.mat0 = toonMaterial({ vcol: true, double: true }); this.matG = toonMaterial({ vcol: true, double: true, glow: 1.35 }); this.mat0.userData.keep = this.matG.userData.keep = true; this.matW = [null, 1, 2].map((w) => { if (!w) return null; const m = toonMaterial({ vcol: true, double: true, wall: w }); m.userData.keep = true; return m; });   // (NOTES 522) what is built of squared stone, drawn as the castle's own walls are
   
    const grp = (par) => { const q = new THREE.Group(); q.rotation.order = 'YXZ'; par.add(q); return q; };
    this.pel = grp(S); this.pel.scale.setScalar(Z); this.chest = grp(this.pel); this.chest.position.set(0, J.waist[1] - J.pel[1], 0); this.head = grp(this.chest); this.head.position.set(0, J.neck[1] - J.waist[1], J.neck[2]);
    // the head: a gatehouse
    { const H = this.head, W = G_.HEADW; this.piece(G_.gHead(), H); this.piece(G_.gFlag(), H); this.teeth = grp(H); this.teeth.position.set(W.teeth[0], W.teeth[2], W.teeth[1]); this.piece(G_.gTeeth(), this.teeth); this.jaw = grp(H); this.jaw.position.set(W.hinge[0], W.hinge[2], W.hinge[1]); this.piece(G_.gJaw(), this.jaw);
      this.eyes = [0, 1].map((i) => { const [x, y, z] = W.eyes[i], m = this.piece(G_.gEyes(side(i)), H, x, y + 22, z, toonMaterial({ vcol: true, double: true, glow: 1.7 })); return m; }); this.throat = this.piece(G_.gThroat(), H, W.throat[0], W.throat[1], W.throat[2], toonMaterial({ vcol: true, double: true, glow: 1.4 }));
      this.links = [-1, 1].map(() => { const m = this.piece(G_.gLink(), H); return m; }); this.maw = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), softGlow([1, 0.5, 0.12])); this.maw.position.set(0, -40, 300); this.maw.scale.set(300, 330, 300); H.add(this.maw); }
    // the tower on its back
    { const T = (this.tow = grp(this.chest)); T.position.set(J.tow[0], J.tow[1] - J.waist[1], J.tow[2]); this.st = [0, 1, 2].map((k) => { const q = grp(T); q.position.y = k * G_.TOW.h; this.piece(G_.gStorey(k), q); this.piece(G_.gStoreyLit(k), q, 0, 0, 0, this.matG); return q; }); this.hatG = grp(T); this.hatG.position.y = 3 * G_.TOW.h + 30; this.piece(G_.gHat(), this.hatG); this.rim = [0, 1, 2].map((k) => { const m = this.piece(k ? G_.gBreak(k - 1) : G_.gStump(), T, 0, 0, k * G_.TOW.h - 12); m.visible = false; return m; });
    }
    // walls on its shoulders, turrets on its arms, stones on its fists, foundations round its shins, the king's banner at its belt
    this.pads = [-1, 1].map((e) => { const q = grp(this.chest); q.position.set(e * J.sh[0], J.sh[1] - J.waist[1], J.sh[2]); const L = []; for (const [yaw, x, y, z, tilt] of [[1.0, 300, 230, 300, 0.42], [1.0 + 1.25, 330, 240, -330, 0.42]]) { const p = grp(q); p.position.set(e * x, y, z); p.rotation.set(0, 0, -e * tilt); const m = this.piece(G_.gWall(e > 0 ? 1 : 3), p); m.rotation.y = e * yaw; L.push(m); } if (e > 0) { const b = this.piece(C.wallBanner(330, 860, C.CC.teal, 5), q, e * 640, 120, 300); b.rotation.y = -0.5; b.rotation.z = -0.12; } return q; });
    this.arms = [0, 1].map((i) => { const mk = () => { const q = new THREE.Object3D(); q.matrixAutoUpdate = false; S.add(q); return q; }, A = { i, e: side(i), up: mk(), lo: mk(), hand: mk(), p: null, d: V3(0, -1, 0), n: V3(-side(i), 0, 0), want: null, rate: 6 }; const c = this.piece(G_.gCuff(430), A.lo); c.position.set(0, 1130, 0); c.rotation.x = Math.PI; for (let k = 0; k < 4; k++) { const w = k === 1 || k === 2 ? 1 : 0.92, m = this.piece(G_.gKnuckle(k), A.hand); m.position.set(-390 + 260 * k, 740 * w, -250); m.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(0, 0.5, -0.86).normalize()); } return A; });
    this.legs = [0, 1].map((i) => { const mk = () => { const q = new THREE.Object3D(); q.matrixAutoUpdate = false; S.add(q); return q; }, G = { i, e: side(i), th: mk(), sh: mk(), ft: mk(), k: V3(), n: V3() }; const b = this.piece(G_.gBoot(), G.sh); b.position.set(0, L2 - 90, 0); b.rotation.x = Math.PI; return G; });
    this.apron = grp(this.pel); this.apron.position.set(0, 170, 610); this.piece(G_.gApron(), this.apron);
    this.feet = [0, 1].map((i) => { const [x, y] = this.home(i); return { x, y, a: this.B.a, z: 0, p: 0 }; });
    // the tower in its fist, when it comes to that: along the thumb's side of the hand, the foot of it nearest
    { const K = (this.clubG = grp(this.arms[1].hand)); K.visible = false; K.position.set(0, 430, 60); K.rotation.set(0, 0, Math.PI / 2); this.piece(['gclubh', G_shapeRoot], K, 0, 0, 0); for (const k of [0, 1]) { const q = grp(K); q.position.y = 560 + k * G_.TOW.h; this.piece(G_.gStorey(k), q); } this.piece(G_.gBreak(1), K, 0, 0, 560 + 2 * G_.TOW.h - 12); }
    this.rainAs = { name: 'Falling stone', col: STONEC }; this.ball = () => { const o = new THREE.Group(); this.piece(G_.gChunk(Math.floor(rnd(0, 6))), o).scale.setScalar(0.8); return o; };
    const own = [this.pel, ...this.arms.flatMap((A) => [A.up, A.lo, A.hand]), ...this.legs.flatMap((Q) => [Q.th, Q.sh, Q.ft])], show = (v) => { for (const o of own) o.visible = v; }; show(false);
    loadRig('keep').then((D) => { if (!this.root) return; show(true); if (!D) return; const Rg = new Rigged(D); Rg.bind(this.bindMats()); S.add(Rg.mesh); this.rig = Rg; });
    this.battery(); this.front(); this.pose(0.016, 0);
  }
  // the bones as they stood when it was sculpted
  bindMats() {
    const m4 = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), L = [m4(...J.pel), m4(...J.waist), m4(...J.neck)];
    for (const e of [-1, 1]) { const P = (k) => V3(J[k][0] * e, J[k][1], J[k][2]), s = P('sh'), el = P('el'), w = P('wr'), n = bend(s, el, w), a = new THREE.Matrix4(), b = new THREE.Matrix4(), h = new THREE.Matrix4(); frame(a, s, el, n); frame(b, el, w, n); frame(h, w, P('tip'), V3(-e, 0, 0.12)); L.push(a, b, h); }
    for (const e of [-1, 1]) { const P = (k) => V3(J[k][0] * e, J[k][1], J[k][2]), h = P('hp'), k = P('kn'), an = P('an'), n = bend(h, k, an), a = new THREE.Matrix4(), b = new THREE.Matrix4(); frame(a, h, k, n); frame(b, k, an, n); L.push(a, b, m4(an.x, an.y, an.z)); } return L;
  }
  mats() { const L = [this.pel.matrixWorld, this.chest.matrixWorld, this.head.matrixWorld]; for (const A of this.arms) L.push(A.up.matrix, A.lo.matrix, A.hand.matrix); for (const Q of this.legs) L.push(Q.th.matrix, Q.sh.matrix, Q.ft.matrix); return L; }

  // ---------------------------------------------------------------- how it stands
  // a place, or a direction, given as it would be told by the giant itself: to its side, up, ahead
  at(x, y, z, B = this.B) { const c = Math.cos(B.a), s = Math.sin(B.a); x *= Z; z *= Z; return this.w(B.x + c * x + s * z, B.y - s * x + c * z, y * Z); }
  off(x, y, z) { return this.dir(x * Z, y * Z, z * Z); }   // so far to its side, up and ahead, as a step in the world
  dir(x, y, z, a = this.B.a) { const c = Math.cos(a), s = Math.sin(a); return V3(c * x + s * z, y, -s * x + c * z); }
  // and back: how far to its side, and ahead, somewhere is
  rel(x, y, B = this.B) { const dx = (x - B.x) / Z, dy = (y - B.y) / Z, c = Math.cos(B.a), s = Math.sin(B.a); return [c * dx - s * dy, s * dx + c * dy]; }
  home(i, B = this.B) { const c = Math.cos(B.a), s = Math.sin(B.a), x = side(i) * 640 * Z, z = -40 * Z; return [B.x + c * x + s * z, B.y - s * x + c * z]; }
  pose(dt, time) {
    const L = this.L, B = this.B, K = this.kneel, br = Math.sin(time * 1.1), hz = L.hz, f = this.sp('f', L.f, hz, dt), s = this.sp('s', L.s, hz, dt), y = this.sp('y', L.y, hz, dt), hip = this.sp('hip', L.hip, hz, dt), bk = this.sp('bk', L.bk, hz, dt), sd = this.sp('sd', L.sd, hz, dt);
    this.pel.position.copy(this.at(sd, lerp(J.pel[1] + hip + br * 12, 870, K) - (this.sink || 0) + (this.lift || 0), bk - 250 * K)); this.pel.rotation.set((0.04 + f * 0.2) * (1 - K) + 0.1 * K, B.a + y * 0.35, s * 0.4);
    this.chest.rotation.set(f * 0.8 * (1 - K) + K * 0.98 + br * 0.014 + (this.flat || 0), y * 0.65 * (1 - K * 0.6), s * 0.6); this.pel.updateMatrixWorld(true);
    { const hw = V3().setFromMatrixPosition(this.head.matrixWorld), v = this.look.clone().sub(hw).applyQuaternion(this.chest.getWorldQuaternion(new THREE.Quaternion()).invert()), yw = this.sp('hy', clamp(this.shoulder('k', Math.atan2(v.x, v.z)), -0.85, 0.85), 1.1, dt, 0.8), pt = this.sp('hx', clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)) * 0.88 + (L.hx || 0), -1.05, 0.92), 1.1, dt, 0.8); this.head.rotation.set(pt, yw, Math.sin(time * 0.6) * 0.03 - s * 0.3); }
    const jw = this.sp('jaw', L.jaw, 3.2, dt, 0.6); this.jaw.rotation.x = JAW(jw); this.jw = jw; this.teeth.position.y = G_.HEADW.teeth[2] + 40 + jw * 540;
    this.apron.rotation.x = this.sp('ap', clamp(-f * 0.2 - this.pel.rotation.x + (this.stepping ? 0.12 * Math.sin(time * 5) : 0.03 * Math.sin(time * 1.4)), -1.3, 0.6) + K * -0.9, 0.9, dt, 0.35); this.apron.rotation.z = 0.05 * Math.sin(time * 1.1);
    this.kick = Math.max(0, (this.kick || 0) - dt * 5); this.tow.rotation.x = -0.21 - 0.12 * this.kick * this.kick + this.sp('tow', this.club ? 0 : K > 0.6 ? 0.92 : 0, 0.75, dt, 0.5); this.pel.updateMatrixWorld(true);
    // chains from the wall over the gate to the end of the drawbridge
    this.links.forEach((m, i) => { const e = side(i), a = V3(e * 285, 250, 566), b = V3(e * 208, 30, 600).applyEuler(this.jaw.rotation).add(this.jaw.position), d = b.clone().sub(a), l = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.divideScalar(l)); m.scale.set(1, l / 600, 1); });
    this.limbs(dt, time);
  }
  limbs(dt, time) {
    for (const A of this.arms) {
      const sh = this.chest.localToWorld(V3(A.e * J.sh[0], J.sh[1] - J.waist[1], J.sh[2])), W = A.want || this.restOf(A, time); carry(A, W, W.rate || A.rate, dt); A.want = null;
      const pole = V3(A.e * 0.75, 0.05, -0.66).applyQuaternion(this.chest.getWorldQuaternion(new THREE.Quaternion())), [el, wr, n] = ik(sh, A.p, A1 * Z, A2 * Z, pole); pair(A.up.matrix, A.lo.matrix, sh, el, wr, n); frame(A.hand.matrix, wr, wr.clone().addScaledVector(A.d, 600 * Z), A.n); for (const o of [A.up, A.lo, A.hand]) o.matrix.scale(ZZ); A.w = wr; A.s = sh; A.el = el;
      // the wall on the shoulder gives way to a raised arm
      const q = this.pads[A.i], v = el.clone().sub(sh).normalize().applyQuaternion(this.chest.getWorldQuaternion(new THREE.Quaternion()).invert()), r0 = V3(A.e * 0.47, -0.87, -0.1).normalize(); q.quaternion.identity().slerp(new THREE.Quaternion().setFromUnitVectors(r0, v), 0.34);
    }
    this.legs.forEach((Q, i) => { const F = this.feet[i], hp = this.pel.localToWorld(V3(Q.e * J.hp[0], J.hp[1] - J.pel[1], 0)), K = this.kneel, an = this.w(F.x, F.y, (250 + F.z - (this.sink || 0)) * Z); if (K > 0) an.lerp(this.at(Q.e * 620, 230 - (this.sink || 0), -700), K);
      const pole = this.dir(Q.e * 0.3, -0.3 * K, 0.95), [kn, ank, n] = ik(hp, an, L1 * Z, L2 * Z, pole); pair(Q.th.matrix, Q.sh.matrix, hp, kn, ank, n); Q.ft.matrix.makeRotationFromEuler(new THREE.Euler(F.p + K * 0.95, F.a, 0, 'YXZ')).setPosition(ank); for (const o of [Q.th, Q.sh, Q.ft]) o.matrix.scale(ZZ); Q.k.copy(kn); Q.n.copy(n); Q.h = hp; Q.an = ank; });
    for (const o of [...this.arms.flatMap((A) => [A.up, A.lo, A.hand]), ...this.legs.flatMap((Q) => [Q.th, Q.sh, Q.ft])]) { o.matrixWorldNeedsUpdate = true; o.updateMatrixWorld(true); }
  }
  // where a hand is when it has nothing to do: hanging before it like an ape's, swinging as it walks; on the ground when it is down
  restOf(A, time) {
    const e = A.e, K = this.kneel, st = this.stepping || 0, sw = Math.sin((this.gait || 0) + (A.i ? Math.PI : 0)) * st, br = Math.sin(time * 1.1 + e);
    if (this.club && A.i === 1 && K < 0.5) return { p: this.at(e * 1750, 1500 + br * 40 + 160 * st, 900 + sw * 300), d: this.dir(e * 0.3, -0.55, 0.75), n: this.dir(-0.55, -0.7, -0.45), rate: 5 };
    const p = this.at(e * (1640 + 40 * st), 1120 + br * 26 + Math.abs(sw) * 90, 620 + sw * 760), q = this.at(e * 1330, 640 - Math.max(0, (this.sink || 0) - 900) * 1.4, 1480); return { p: p.lerp(q, K), d: this.dir(0, -1, 0.22 * (1 - K) + sw * 0.25), n: this.dir(-e, 0, 0.1), rate: 5 };
  }

  // ---------------------------------------------------------------- the crews on the walls, and the end wall of the keep it comes through
  battery() {
    this.tr = COURT.trebs.map(([x, y], i) => { const G = new THREE.Group(), T = this.A.terrain, z = T ? T.h(x, y) : 0; G.position.copy(this.w(x, y, z)); G.rotation.y = Math.atan2(-(0 - y), 0 - x); this.root.add(G); this.piece(C.trebFrame(), G); const A = new THREE.Group(); A.position.set(0, C.TREB_H, 0); G.add(A); this.piece(C.trebArm(), A); const S = new THREE.Group(); S.position.set(648, -6, 0); A.add(S); this.piece(C.sling(), S); const B = this.piece(C.trebBox(), G), stone = this.piece(C.shotStone(), S, 0, 0, -205); stone.scale.setScalar(1.25);
      const crew = [[430, -150, 0], [330, 190, 1]].map(([u, v, k], j) => { const c = gnome(i * 2 + j), H = new THREE.Group(); H.position.set(u, 0, v); H.rotation.y = j ? 0.4 : -0.4; H.add(c); G.add(H); return { c, H, t: i * 1.3 + j * 2, k }; }); return { G, A, S, B, stone, crew, a: -0.62, t: 99, i, x, y, z }; });
    this.stones = [];
  }
  shoot(i, to, k) { const T = this.tr[i]; T.t = 0; T.let = false; T.job = { to, k }; }
  battle(dt) {
    for (const T of this.tr) { T.t += dt; const t = T.t, was = T.a; T.a = t < 0.55 ? lerp(-0.62, 1.75, ein(t / 0.55, 2.2)) : t < 1.1 ? lerp(1.75, 1.35, ss((t - 0.55) / 0.55)) : t < 4.2 ? lerp(1.35, -0.62, ss((t - 1.4) / 2.8)) : -0.62; void was; T.A.rotation.z = -T.a + 0; T.S.rotation.z = t < 0.55 ? lerp(0.6, -1.2, t / 0.55) : t < 4.2 ? lerp(-0.4, 0.6, seg(t, 0.6, 3.8)) : 0.6; T.B.position.copy(V3(-230, 0, 0).applyAxisAngle(V3(0, 0, 1), T.A.rotation.z)).add(T.A.position); T.stone.visible = t > 3.6 || (t < 0.44 && !T.let);
      if (T.job && !T.let && t > 0.42) { T.let = true; const from = T.S.getWorldPosition(V3()), m = this.piece(C.shotStone(), this.root); m.scale.setScalar(1.3); this.stones.push({ m, from, to: T.job.to, k: T.job.k, t: 0 }); this.g.audio.playAt('S_SwingBig', from, 1.2, 0.5); T.job = null; }
      const near = this.g.player.pos.distanceTo(T.G.position) < 5200; for (const H of T.crew) { H.H.visible = near; if (!near) continue; H.t += dt; animateCharacter(H.c, H.t, 0, { preview: true, rest: true }); const r = H.c.userData.rig, k = this.won ? 1 : ss(1 - Math.abs(t - 0.5) / 0.5) * 0.9; if (r) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.7 + 0.35 * Math.sin(H.t * 9), k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.5 + 0.35 * Math.sin(H.t * 9 + 1), k); } H.c.position.y = this.won ? 9 * Math.abs(Math.sin(H.t * 6)) : 0; } }
    this.stones = this.stones.filter((Q) => { Q.t += dt; const u = Math.min(1, Q.t / 1.05), to = typeof Q.to === 'function' ? Q.to() : Q.to; Q.m.position.copy(Q.from).lerp(to, u); Q.m.position.y += Math.sin(u * Math.PI) * 1300; Q.m.rotation.set(Q.t * 5, Q.t * 3, 0); if (u < 1) return true; this.root.remove(Q.m); this.g.fx.dust(to, STONEC, 420); this.chips(to.clone(), 14, [STONEC, [0.6, 0.54, 0.44]], 900, 44); this.g.audio.playAt('S_Explosion', to, 1.2, 0.5); this.g.audio.playAt('S_HitWall', to, 1.2, 0.45); this.g.shakeAt(to, 900); if (Q.k === 'last' && this.host) this.tell('sty', Math.max(1, this.sty - 1)); return false; });
  }
  // the wall across the ruin of the keep: it stands until it is walked through
  front() { const q = (this.wallG = new THREE.Group()); q.position.copy(this.w(0, COURT.wall + 60, 0)); this.root.add(q); this.lumps = []; for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { const p = new THREE.Group(); p.position.set((i - 2) * 520, 250 + k * 500, 0); q.add(p); this.piece(C.chunk(522, 502, 260, i * 4 + k + 1), p); this.lumps.push({ p, x: (i - 2) * 520, z: 250 + k * 500 }); } }
  breach() { if (!this.wallG.visible) return; this.wallG.visible = false; const g = this.g; for (const Q of this.lumps) for (let i = 0; i < 2; i++) { const o = new THREE.Group(), m = this.piece(G_.gChunk(Math.floor(rnd(0, 6))), o), v = V3(rnd(-900, 900) + Q.x * 0.5, rnd(200, 1300), -rnd(500, 2300)), w = V3(rnd(-3, 3), rnd(-2, 2), rnd(-3, 3)); m.scale.setScalar(rnd(0.8, 1.35)); o.position.copy(this.wallG.position).add(Q.p.position).add(V3(rnd(-130, 130), rnd(-130, 130), 0)); o.rotation.set(rnd(-0.5, 0.5), rnd(-0.6, 0.6), rnd(-0.4, 0.4)); this.tumble(o, v, w, rnd(3.2, 4.6)); } for (const x of [-900, 0, 900]) this.thud(x, COURT.wall - 260, 900, STONEC, 1.6); this.loud('S_Explosion', 0, 3700, 1.4, 0.4); }
  // something of the castle's come loose: it falls, rolls, lies a moment and is gone into the ground
  tumble(o, v, w, life = 4) { const fl = 40; o.traverse((q) => { if (q.geometry) q.geometry.userData.keep = true; }); this.bit(life, o, (q, dt) => { if (q.rest) { if (q.t > life - 1) o.position.y -= dt * 420; return; } v.y -= 2300 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; const inside = Math.hypot(...this.loc(o.position)) < 4300; if (inside && o.position.y < fl && v.y < 0) { o.position.y = fl; if (v.y < -500 && !q.n) { q.n = 1; const [x, y] = this.loc(o.position); this.g.fx.dust(this.w(x, y, 20), STONEC, 200); this.g.audio.playAt('S_HitWall', o.position, 0.7, 0.6); this.g.shakeAt(o.position, 260); } v.y *= -0.24; v.x *= 0.55; v.z *= 0.55; w.multiplyScalar(0.5); if (Math.abs(v.y) < 160) q.rest = true; } }); }
  rubble(at, n, spd, r = 300) { spd *= 0.66; r *= Z; for (let i = 0; i < n; i++) { const o = new THREE.Group(); this.piece(G_.gChunk(i % 6), o).scale.setScalar(rnd(0.5, 0.75)); o.position.copy(at).add(V3(rnd(-r, r), rnd(-r, r) * 0.6, rnd(-r, r))); o.rotation.set(rnd(0, 6), rnd(0, 6), 0); this.tumble(o, V3(rnd(-1, 1) * spd, rnd(0.1, 1) * spd, rnd(-1, 1) * spd), V3(rnd(-4, 4), rnd(-3, 3), rnd(-4, 4)), rnd(3, 4.6)); } }

  // (NOTES 555) how much of its eyes you have, whatever its hands are at: all, but for what it does with its head itself (the bite, the coals, the run), and when it spins
  gaze() { let k = 1; for (const { k: n, t, d } of this.mv) { if ((n === 'm_bite' && t < 1.3) || (n === 'm_spew' && t < 2.95) || (n === 'm_charge' && !d.end) || (n === 'm_whirl' && t > 1.45 && t < 2.8)) return 0; if (n === 'm_leap' && t < 1.42) k = 0.5; } return k; }
  toward_() { const E = this.eyes3 && this.eyes3.a; if (!E || this.ph !== PH.fight) return 0; const [lx, lz] = this.rel(...this.loc(E)); return 0.42 * clamp(this.shoulder('c', Math.atan2(lx, lz)), -1, 1); }

  // ---------------------------------------------------------------- every frame, on every machine
  animate(dt, time) {
    const L = this.L; this.time2 = time; if (!this.mv.length) { L.f = 0.24 + 0.02 * Math.sin(time * 0.5); L.s = 0.03 * Math.sin(time * 0.43); L.y = 0.06 * Math.sin(time * 0.3) + this.toward_(); L.hz = 0.7; L.hip = -70; L.bk = 0; L.sd = 0; L.hx = 0; L.jaw = 0.78 + 0.06 * Math.sin(time * 1.1); const P = this.g.player; if (this.ph === PH.rise && this.t < 0.9) { L.f = 0; L.y = L.s = 0; L.jaw = 0; this.look.copy(this.at(0, 2900, 6000)); } else this.look.lerp(P.pos, Math.min(1, dt * 2)); }
    if (this.ph === PH.dead) for (const F of this.feet) { F.z = Math.max(0, F.z - dt * 1600); F.p *= 1 - Math.min(1, dt * 6); }
    this.kneel = this.ph === PH.dead ? ein(seg(this.t, 1.3, 2.3), 1.8) : 0;
    if (this.ph === PH.dead) this.dying(dt, time); if (this.ph === PH.rise) this.entrance(dt);
    this.stepping = Math.max(0, (this.stepping || 0) - dt * 3); if (this.has('m_walk')) this.stepping = 1; if (this.ph === PH.fight) this.eyesOn(this.look, dt, this.gaze(), this.B.x, this.B.y); this.pose(dt, time); this.battle(dt); if (this.rig) this.rig.pose(this.mats());
    const hot = this.sp('hot', this.mv.some((M) => M.k !== 'm_walk') || this.club ? 1 : 0, 1.4, dt, 1), gone = this.ph === PH.dead ? seg(this.t, 1.6, 3) : 0; const wake = this.ph === PH.rise ? ss(seg(this.t, 0.85, 1.25)) : 1; this.eyes.forEach((m) => { const bl = Math.sin(time * 0.8) > 0.988 ? 0.12 : 1; m.visible = wake > 0.04; m.scale.set(1, bl * (1 + 0.14 * hot) * (1 - gone * 0.94) * wake, 1); m.material.uniforms.uColor && m.material.uniforms.uColor.value.setRGB(1, 1 - 0.42 * hot, 1 - 0.7 * hot); }); this.throat.scale.setScalar(Math.max(0.01, (0.9 + 0.08 * Math.sin(time * 7)) * (1 - gone) * wake));
    { const q = this.sp('maw', this.spew ? 1 : 0.42, 2, dt, 1) * clamp(this.jw * 1.3, 0, 1) * (1 - gone) * wake; this.maw.material.uniforms.a.value = Math.max(0, q * (1 + 0.16 * Math.sin(time * 6))); this.maw.visible = q > 0.02; }
    this.crowd_(dt);
    { const E = this.bossE(); if (E) { E.raidShape = (o, d, m, x) => this.shape(o, d, m, x); E.near = (p, o) => nearCaps((f) => this.caps(f), p, o); } }
  }
  tick(dt) { super.tick(dt); const E = this.bossE(); if (E) { E.armorK = HIDE; E.weakK = MOUTH; } this.push(dt); }
  // (NOTES 461) into its mouth? How far along the ray the gate stands open for it, or null: through the arch, and over the drawbridge
  maw_(o, d, max, ex) {
    if (this.jw < 0.3 || this.ph !== PH.fight) return null; ex /= Z; max /= Z; const H = this.head, I = _m4.copy(H.matrixWorld).invert(), p = _o.copy(o).applyMatrix4(I), v = _d.copy(d).transformDirection(I), fz = 545; if (v.z > -0.12 || p.z < fz) return null;   /* all of it in the head's own measures */
    const t = (fz - p.z) / v.z; if (t > max) return null; const x = p.x + v.x * t, y = p.y + v.y * t, top = 250 - Math.max(0, Math.abs(x) - 90) ** 2 / 95; if (Math.abs(x) > 232 + ex || y > top + ex || y < -372 - ex) return null;
    const a = JAW(this.jw), c = Math.cos(a), s = Math.sin(a), py = p.y - G_.HEADW.hinge[2], pz = p.z - G_.HEADW.hinge[1], q = py * c + pz * s, w = v.y * c + v.z * s; if (Math.abs(w) > 1e-4) { const k = -q / w; if (k > 0 && k < t) { const zz = -(py + v.y * k) * s + (pz + v.z * k) * c, xx = p.x + v.x * k; if (zz > 0 && zz < 650 - ex && Math.abs(xx) < 240) return null; } } return t * Z;
  }
  // every limb of it, f(from, to, how thick, 'head'): what is shot at and what a blast reaches
  caps(f) {
    const at = (G, x, y, z) => G.localToWorld(V3(x, y, z)); for (const A of this.arms) { if (!A.w) return; f(A.s, A.el, 340 * Z); f(A.el, A.w, 430 * Z); f(A.w, A.w.clone().addScaledVector(A.d, 560 * Z), 520 * Z); } for (const Q of this.legs) { f(Q.h, Q.k, 400 * Z); f(Q.k, Q.an, 340 * Z); }
    f(at(this.pel, 0, 0, 0), at(this.chest, 0, 350, 0), 660 * Z); f(at(this.chest, -420, 660, -60), at(this.chest, 420, 660, -60), 720 * Z);
    if (this.club) { f(at(this.tow, 0, 200, 0), at(this.tow, 0, 260, 0), 480 * Z); f(at(this.clubG, 0, 700, 0), at(this.clubG, 0, 560 + 2 * G_.TOW.h - 300, 0), 600 * Z); } else f(at(this.tow, 0, 200, 0), at(this.tow, 0, this.sty * G_.TOW.h - 200, 0), 640 * Z);
    f(at(this.head, 0, -100, 340), at(this.head, 0, 420, 340), 540 * Z, 'head');
  }
  shape(o, d, max, ex) {
    if (this.ph === PH.rise && this.t < 2) return null; for (const A of this.arms) if (!A.w) return null; let best = null, H = null; const E = this.bossE(), add = (a, b, r) => { const t = rayCap(o, d, a, b, r + ex, best === null ? max : best); if (t !== null && (best === null || t < best)) best = t; };
    this.caps((a, b, r, w) => { if (w) H = [a, b, r]; else add(a, b, r); });
    const m = this.maw_(o, d, best === null ? max : best, ex); if (m !== null) { if (E) { E.rayRole = 'Head'; E.rayY = o.y + d.y * m; } return m; }
    if (H) add(...H); return best;
  }
  // you cannot stand in it: its feet are two blocks with toes out in front, and its hands, arms, head and the tower are as thick as they look
  push(dt) {
    const P = this.g.player; if (P.dead || !this.arms[0].w || (this.ph === PH.rise && this.t < 2) || (this.ph === PH.dead && this.t > 3.6)) return; const B = [], L = [], at = (G, x, y, z) => G.localToWorld(V3(x, y, z));
    for (const F of this.feet) if (this.kneel < 0.5 && F.z < 170) for (const [w, z0, z1, top] of FOOT) B.push([F.x, F.y, F.a, w * Z, z0 * Z, z1 * Z, (top + F.z) * Z]);
    for (const Q of this.legs) L.push([Q.k, Q.an, 385], [Q.an.clone().lerp(Q.k, 0.5), Q.an, 478]); for (const A of this.arms) L.push([A.el, A.w, 470], [A.w, A.w.clone().addScaledVector(A.d, 520 * Z), 590]); L.push([at(this.head, 0, -60, 250), at(this.head, 0, 380, 250), 560]); if (this.kneel > 0.4) for (const Q of this.legs) L.push([Q.h, Q.k, 480]);
    if (this.club) L.push([at(this.clubG, 0, 700, 0), at(this.clubG, 0, 560 + 2 * G_.TOW.h - 200, 0), 640]); for (const q of L) q[2] *= Z; this.shove(dt, L, B);
  }
  // what is under it when it comes down goes under, its own side too
  crush(x, y, r) { if (!this.host) return; const at = this.w(x, y, 60); for (const Z of this.g.enemies) if (!Z.dead && !Z.isBoss && !Z.raidHeart && Math.hypot(Z.pos.x - at.x, Z.pos.z - at.z) < r) { Z.lastHitExplosive = true; Z.takeHit(1e9, at, V3(0, 1, 0), false); } }
  crowd_(dt) { void dt; }
  chest_() { return this.chest.localToWorld(V3(0, 500, 0)); }

  // ---------------------------------------------------------------- its moves
  tempo(k) { return k === 'm_walk' || k === 'm_tear' || k === 'm_scream' || k === 'm_rain' ? 1 : TEMPO[this.act - 1]; }
  // a foot coming down
  step_(x, y, hard = 0.6) { this.thud(x, y, 250, EARTH, hard * 0.8); this.hitDisc(x, y, HITS.step, 0.55, 'The Keepbreaker’s foot', 620, 260); this.crush(x, y, HITS.step); }
  // walking. p: from x, y, facing; to x, y, facing; how many steps; how long each takes
  m_walk0(M) { const p = M.p; M.d.n = -1; if (Math.hypot(this.B.x - p[0], this.B.y - p[1]) > 500) { this.B.x = p[0]; this.B.y = p[1]; this.B.a = p[2]; this.feet.forEach((F, i) => { [F.x, F.y] = this.home(i); F.a = this.B.a; }); } M.d.k0 = this.rel(p[3], p[4])[0] > 0 ? 1 : 0; }
  m_walk(M, dt) {
    const [x0, y0, a0, x1, y1, a1, n, st] = M.p, t = M.t, L = this.L, da = norm(a1 - a0), path = (s) => ({ x: lerp(x0, x1, s), y: lerp(y0, y1, s), a: a0 + da * s }), S = clamp(t / (n * st), 0, 1), u0 = S - Math.sin(S * TAU) * 0.07; Object.assign(this.B, path(u0)); this.gait = (t / st) * Math.PI;
    const k = Math.min(n - 1, Math.floor(t / st)), foot = (j) => (j + M.d.k0) % 2, aim = (j) => { const q = path(j >= n - 2 ? 1 : (j + 1.55) / n); return [...this.home(foot(j), q), q.a]; };
    if (k !== M.d.n) { for (let j = Math.max(0, M.d.n); j < k; j++) this.plant(M, foot(j), aim(j)); M.d.n = k; const F = this.feet[foot(k)]; M.d.f = { x: F.x, y: F.y, a: F.a }; M.d.hit = false; const [tx, ty] = aim(k); if (Math.hypot(tx, ty) < 4200) this.disc(tx, ty, HITS.step, st * 0.86, { tail: 0.12 }); }
    { const F = this.feet[foot(k)], u = clamp((t - k * st) / st / 0.86, 0, 1), [tx, ty, ta] = aim(k), q = ss(u); F.x = lerp(M.d.f.x, tx, q); F.y = lerp(M.d.f.y, ty, q); F.a = M.d.f.a + norm(ta - M.d.f.a) * q; F.z = Math.sin(Math.PI * Math.min(1, u ** 0.85)) * 460; F.p = 0.5 * Math.sin(u * Math.PI) * (u < 0.5 ? 1 : -0.7); if (u >= 1 && !M.d.hit) { M.d.hit = true; F.z = 0; F.p = 0; this.step_(tx, ty, 0.55); } L.sd = side(1 - foot(k)) * 130; L.s = side(1 - foot(k)) * -0.06; L.y = side(foot(k)) * -0.13; }
    L.f = 0.3; L.hip = -90 - 60 * Math.abs(Math.cos(this.gait)); L.hz = 1.3; L.jaw = 0.78; L.hx = 0; L.bk = 0; this.look.lerp(this.g.player.pos, Math.min(1, dt * 2)); if (t >= n * st) { Object.assign(this.B, path(1)); this.B.a = norm(this.B.a); this.feet.forEach((F, i) => { [F.x, F.y] = this.home(i); F.a = this.B.a; F.z = F.p = 0; }); M.done = true; }
  }
  plant(M, i, [x, y, a]) { const F = this.feet[i]; F.x = x; F.y = y; F.a = a; F.z = F.p = 0; if (!M.d.hit) this.step_(x, y, 0.55); M.d.hit = false; }
  // a fist on you, and there it stays a moment. p: which, x, y, how long it is caught
  m_fist0(M) { const [i, x, y] = M.p; M.d.mk = this.disc(x, y, HITS.fist, 1.12); M.d.two = this.mv.some((Q) => Q !== M && Q.k === 'm_fist' && Q.p[0] !== i); this.loud('S_Groan1', x, y, 1, 0.4); this.g.audio.playAt('S_Attack', this.chest_(), 1, 0.45); }
  m_fist(M) {
    const [i, x, y, hold] = M.p, A = this.arms[i], t = M.t, L = t > 1.14 && this.mv.some((Q) => Q !== M && Q.k === 'm_fist' && Q.t < t) ? {} : this.L, e = A.e, [lx, lz] = this.rel(x, y), aim = clamp(Math.atan2(lx - e * 700, Math.max(300, lz)), -0.8, 0.8), dn = this.w(x, y, 0); if (t < 2) this.look.copy(dn); L.bk = 0;
    const hit = dn.clone().add(Q3(0, 640, 0)), top = this.at(e * 1150, 4850, -350), far = clamp((Math.hypot(lx, lz) - 1200) / 1500, 0, 1);
    if (t < 0.72) { const u = eout(t / 0.72, 2.2); if (!M.d.from) M.d.from = A.p.clone(); A.want = { p: M.d.from.clone().lerp(top, u).add(this.off(e * 700 * Math.sin(u * Math.PI), 0, 0)), d: this.dir(0, lerp(-1, 0.9, u), -0.3 * u), n: this.dir(-e, 0, 0.1), rate: 60, rq: 9 }; L.f = -0.2 * u; L.y = aim * 0.5 - e * -0.32 * u; L.s = e * 0.1 * u; L.hz = 1; L.hip = -40; L.jaw = 0.85; if (M.d.two) { L.f = 0.5; L.hip = -260; L.y *= 0.6; } }
    else if (t < 0.98) { const u = (t - 0.72) / 0.26; A.want = { p: top.clone().add(this.off(0, 160 * u, -160 * u)), d: this.dir(0, 0.9, -0.45), n: this.dir(-e, 0, 0.1), rate: 60 }; L.f = M.d.two ? 0.42 : -0.27; L.y = aim * 0.6 + e * 0.32 * (M.d.two ? 0.5 : 1); }
    else if (t < 1.14) { const u = ein((t - 0.98) / 0.16, 2); A.want = { p: top.clone().add(this.off(0, 160, -160)).lerp(hit, u), d: this.dir(0, lerp(0.7, -1, u), 0.5 * (1 - u)), n: this.dir(-e, 0, 0.1), rate: 60 }; L.f = 0.95; L.y = aim - e * 0.1; L.hip = -300 - 420 * far; L.hz = 3.4; L.s = -e * 0.08; L.jaw = 0.9; }
    else if (t < 1.14 + hold) { A.want = { p: hit.clone().add(Q3(0, t > 1.5 ? 16 * Math.max(0, Math.sin(t * 17)) : 0, 0)), d: V3(0, -1, 0), n: this.dir(-e, 0, 0.1), rate: 60 }; L.f = 0.78 + 0.03 * Math.sin(t * 9); L.y = aim - e * 0.08; L.hip = -300 - 420 * far; L.hz = 1.2; L.jaw = 0.8; }
    else if (t < 1.75 + hold) { const u = (t - 1.14 - hold) / 0.61; A.want = { p: hit.clone().add(Q3(0, 700 * ein(u, 1.6), 0)).lerp(this.restOf(A, t).p, ein(u, 2)), d: V3(0, -1, 0), n: this.dir(-e, 0, 0.1), rate: 12 }; L.f = 0.3; L.y = 0; L.hip = -80; L.hz = 0.9; L.s = 0; } else { M.done = true; return; }
    if (this.on(M, 1.14)) { this.thud(x, y, 390, STONEC, 1.1); this.hitDisc(x, y, HITS.fist, 1.1, 'The Keepbreaker’s fist', 900, 300); this.crush(x, y, HITS.fist); }
  }
  // a foot lifted high over you and put down hard. p: which, x, y, how long
  m_stomp0(M) { const [, x, y] = M.p; M.d.mk = this.disc(x, y, HITS.stomp, 1.02); this.loud('S_Groan1', x, y, 1, 0.5); const F = this.feet[M.p[0]]; M.d.f = { x: F.x, y: F.y }; M.d.b = { ...this.B }; }
  m_stomp(M) {
    const [i, x, y, hold] = M.p, F = this.feet[i], e = side(i), t = M.t, L = this.L, f = M.d.f, b = M.d.b; if (t < 1.4) this.look.copy(this.w(x, y, 0)); L.hz = 1.1;
    if (t < 0.7) { const u = ss(t / 0.7); F.x = lerp(f.x, (f.x + x) / 2, u); F.y = lerp(f.y, (f.y + y) / 2, u); F.z = 1050 * u; F.p = -0.5 * u; L.sd = -e * 300; L.s = -e * -0.14; L.f = 0.05; L.hip = -20; L.jaw = 0.85; }
    else if (t < 0.88) { F.z = 1050 + 90 * (t - 0.7) / 0.18; L.f = -0.06; }
    else if (t < 1.02) { const u = ein((t - 0.88) / 0.14, 1.6); F.x = lerp((f.x + x) / 2, x, u); F.y = lerp((f.y + y) / 2, y, u); F.z = 1140 * (1 - u); F.p = -0.5 * (1 - u); L.f = 0.42; L.hip = -260; L.hz = 3; L.sd = 0; L.s = 0; }
    else if (t < 1.02 + hold) { F.x = x; F.y = y; F.z = 0; F.p = 0; L.f = 0.36 + 0.03 * Math.sin(t * 8); L.hip = -220; const u = ss((t - 1.02) / 0.42); const c = { a: b.a }; c.x = x - Math.cos(b.a) * e * 640 * Z; c.y = y + Math.sin(b.a) * e * 640 * Z; if (!M.d.c) { const mx = lerp(b.x, c.x, 0.55), my = lerp(b.y, c.y, 0.55); M.d.c = { x: mx, y: my }; } this.B.x = lerp(b.x, M.d.c.x, u); this.B.y = lerp(b.y, M.d.c.y, u); L.jaw = 0.8; }
    else if (t < 1.6 + hold) { if (!M.d.r) { M.d.r = this.feet.map((q) => ({ x: q.x, y: q.y })); } const u = (t - 1.02 - hold) / 0.58, o = this.feet[1 - i], [hx, hy] = this.home(1 - i), [gx, gy] = this.home(i), q = ss(u); o.x = lerp(M.d.r[1 - i].x, hx, q); o.y = lerp(M.d.r[1 - i].y, hy, q); o.z = Math.sin(u * Math.PI) * 240; F.x = lerp(M.d.r[i].x, gx, q); F.y = lerp(M.d.r[i].y, gy, q); F.z = Math.abs(gx - M.d.r[i].x) + Math.abs(gy - M.d.r[i].y) > 60 * Z ? Math.sin(u * Math.PI) * 160 : 0; L.f = 0.24; L.hip = -80; } else { for (const q of this.feet) q.z = 0; M.done = true; return; }
    if (this.on(M, 1.02)) { this.thud(x, y, 440, STONEC, 1.25); this.hitDisc(x, y, HITS.stomp, 1.1, 'The Keepbreaker’s foot', 950, 300); this.crush(x, y, HITS.stomp); }
  }
  // an arm dragged right round in front of it. p: which
  m_sweep0(M) { const e = side(M.p[0]); M.d.a = this.B.a; M.d.mk = this.cone(this.B.x, this.B.y, Math.PI / 2 - this.B.a, 1.28, 2760 * Z, 1.12, { r0: 760 * Z, tail: 0.75 }); void e; this.roar(0.7, 0.85); }
  m_sweep(M, dt) {
    const i = M.p[0], A = this.arms[i], e = A.e, t = M.t, L = this.L, a0 = e * 1.42, a1 = -e * 1.2, R = 1980, wp = (a, z) => this.at(Math.sin(a) * R, z, Math.cos(a) * R), od = (a) => this.dir(Math.sin(a), -0.12, Math.cos(a)), pn = (a) => this.dir(-e * Math.cos(a), 0, e * Math.sin(a)); this.look.copy(this.at(0, 200, 1800)); L.hz = 1.2; L.bk = 0;
    if (t < 0.8) { const u = eout(t / 0.8, 2.2); if (!M.d.from) M.d.from = A.p.clone(); A.want = { p: M.d.from.clone().lerp(wp(a0, 1500), u), d: od(a0), n: pn(a0), rate: 60, rq: 9 }; L.y = e * 0.75 * u; L.f = 0.3; L.s = e * 0.08; L.hip = -160 * u; L.jaw = 0.85; }
    else if (t < 1.12) { const u = (t - 0.8) / 0.32; A.want = { p: wp(a0 * (1 + 0.08 * u), lerp(1500, 430, ein(u, 2))), d: od(a0), n: pn(a0), rate: 60 }; L.y = e * 0.85; L.f = 0.6; L.hip = -420; }
    else if (t < 1.86) { const u = (t - 1.12) / 0.74, q = u * u * (3 - 2 * u), a = lerp(a0 * 1.08, a1, q); A.want = { p: wp(a, 430), d: od(a), n: pn(a), rate: 60 }; L.y = lerp(e * 0.8, -e * 0.62, q); L.f = 0.66; L.hip = -430; L.hz = 2.2; L.s = -e * 0.1; const M0 = this.my(), [lx, lz] = this.rel(M0.x, M0.y), r = Math.hypot(lx, lz), pa = Math.atan2(lx, lz), was = M.d.pa ?? a0 * 1.08; M.d.pa = a; if (!M.d.hit && r > 720 && r < 2800 && M0.feet < 620 * Z && (pa - was) * (pa - a) <= 0.02 && Math.abs(pa) < 1.5) { const s = this.at(Math.sin(pa - e * -0.5) * r, 0, Math.cos(pa - e * -0.5) * r), [sx, sy] = this.loc(s); M.d.hit = this.hurt(0.95, 'The Keepbreaker’s arm', sx, sy, 1150); }
      const w = this.loc(A.p); if (Math.random() < dt * 30) this.g.fx.dust(this.w(w[0], w[1], 20), STONEC, 150); if ((M.d.cr = (M.d.cr || 0) - dt) <= 0) { M.d.cr = 0.09; this.crush(w[0], w[1], 260); const m = this.loc(this.at(Math.sin(a) * 1250, 0, Math.cos(a) * 1250)); this.crush(m[0], m[1], 230); this.g.shakeAt(A.p, 300); } if (this.on(M, 1.14)) { this.loud('S_Slam', w[0], w[1], 1.1, 0.5); this.g.audio.playAt('S_SwingBig', A.p, 1.3, 0.4); } }
    else if (t < 2.5) { A.want = { p: wp(a1, 520 + 700 * ss((t - 1.86) / 0.6)), d: od(a1), n: pn(a1), rate: 9 }; L.y = -e * 0.5; L.f = 0.36; L.hip = -150; L.hz = 0.8; L.s = 0; } else M.done = true;
  }
  // its head down and straight across the court, through whatever is there. p: facing, x, y where it will end, whether that is the wall
  m_charge0(M) { const [a, x, y] = M.p; M.d.b = { ...this.B }; this.lane(this.B.x + Math.sin(a) * 140, this.B.y + Math.cos(a) * 140, x + Math.sin(a) * 420, y + Math.cos(a) * 420, HITS.body, RUN[0], { tail: 1 }); this.roar(1, 0.75); M.d.n = -1; }
  m_charge(M) {
    const [a1, x1, y1, wall] = M.p, t = M.t, L = this.L, b = M.d.b, D = Math.hypot(x1 - b.x, y1 - b.y), [T0, V] = RUN, T1 = T0 + D / V + 0.1, B = this.B; this.look.copy(this.w(x1 + Math.sin(a1) * 1500 * Z, y1 + Math.cos(a1) * 1500 * Z, 300 * Z)); L.bk = 0; L.s = 0; L.sd = 0;
    if (t < T0) { const u = ss(t / 0.52); B.a = b.a + norm(a1 - b.a) * u; L.f = 0.15 - 0.3 * u + 1.0 * ss((t - 0.42) / 0.3); L.hip = -60 - 420 * ss((t - 0.3) / 0.38); L.hz = 1.1; L.y = 0; L.hx = -0.55; L.jaw = 0.1; this.feet.forEach((F, i) => { const [hx, hy] = this.home(i), q = clamp(t / 0.52 * 2 - i, 0, 1); F.x = lerp(M.d['x' + i] ??= F.x, hx, ss(q)); F.y = lerp(M.d['y' + i] ??= F.y, hy, ss(q)); F.a = B.a; F.z = Math.sin(q * Math.PI) * 180; }); if (t > 0.54 && !M.d.s1) { M.d.s1 = true; this.step_(...this.home(0), 0.5); } }
    else if (t < T1) { const s = clamp((t - T0) * V / Math.max(1, D), 0, 1); B.x = lerp(b.x, x1, s); B.y = lerp(b.y, y1, s); B.a = a1; const st = 0.22, half = V * st / 2, ph = (t - T0) / st; this.gait = ph * Math.PI; this.stepping = 1; L.f = 0.86; L.hip = -430; L.hz = 2; L.hx = -0.6; L.jaw = 0.05; this.feet.forEach((F, i) => { const c = (ph + i) % 2, z = clamp(Math.min((t - T0) / 0.16, (T1 - t) / 0.16), 0, 1) * (c < 1 ? lerp(30 - half, 30 + half, ss(c)) : lerp(30 + half, 30 - half, c - 1)), [hx, hy] = this.home(i); F.x = hx + Math.sin(a1) * z; F.y = hy + Math.cos(a1) * z; F.a = a1; F.z = c < 1 ? Math.sin(c * Math.PI) * 380 : 0; F.p = c < 1 ? 0.5 * Math.sin(c * Math.PI) : 0; }); const n = Math.floor(ph); if (n !== M.d.n) { M.d.n = n; this.thud(...this.home(n % 2), 260, EARTH, 0.5); this.crush(B.x + Math.sin(a1) * 230, B.y + Math.cos(a1) * 230, 400); }
      const M0 = this.my(), [lx, lz] = this.rel(M0.x, M0.y); if (!M.d.hit && Math.abs(lx) < (HITS.body + 10) / Z && lz > -400 && lz < 1300 && M0.feet < 1300 * Z) M.d.hit = this.hurt(1.2, 'The Keepbreaker', B.x - Math.sin(a1) * 140 + Math.cos(a1) * (lx > 0 ? -190 : 190), B.y - Math.cos(a1) * 140 - Math.sin(a1) * (lx > 0 ? -190 : 190), 1400); }
    else { const z = t - T1, hold = wall ? 0.7 : 0.6; if (!M.d.end) { M.d.end = true; B.x = x1; B.y = y1; this.feet.forEach((F, i) => { [F.x, F.y] = this.home(i); F.a = a1; F.z = F.p = 0; }); if (wall) { const hx = x1 + Math.sin(a1) * 1300 * Z, hy = y1 + Math.cos(a1) * 1300 * Z; this.thud(hx, hy, 480, STONEC, 1.6); this.rubble(this.w(hx, hy, 700 * Z), 9, 900, 420); this.loud('S_Explosion', hx, hy, 1.4, 0.45); } else this.thud(x1, y1, 300, EARTH, 0.7); } L.f = wall ? lerp(0.62, 0.2, ss(z / 0.6)) : 0.3; L.s = 0; L.hip = wall ? lerp(-330, -80, ss(z / 0.6)) : -100; L.hz = 1.4; L.hx = 0; L.jaw = 0.8; if (z > hold) M.done = true; }
  }
  // it tears up the court and throws it. p: which hand, and about where to (x, y)
  // (NOTES 547) The user: it threw everything in one heap where you were standing, and if you kept moving it was no danger at all. Where the rocks were to
  // come down had been settled two seconds before they did. Now it settles that as it lets go (m_lumps, a move of its own)
  m_throw0() { this.g.audio.playAt('S_Attack', this.chest_(), 1, 0.55); }
  m_throw(M) {
    const p = M.p, A = this.arms[p[0]], e = A.e, t = M.t, L = this.L, [lx, lz] = this.rel(p[1], p[2]), aim = clamp(Math.atan2(lx, lz), -0.9, 0.9), low = this.at(e * 1000, 330, 1150), top = this.at(e * 1050, 4500, -500), rel = this.at(e * 500, 4300, 1100); this.look.copy(this.w(p[1], p[2], 0)); L.hz = 1.1; L.bk = 0;
    if (t < 0.45) { A.want = { p: (M.d.from ||= A.p.clone()).clone().lerp(low, eout(t / 0.45, 2)), d: this.dir(0, -1, 0.1), n: this.dir(-e, 0, 0.1), rate: 60, rq: 9 }; L.f = 0.85; L.hip = -430; L.y = -e * 0.15; } else if (t < 0.6) { A.want = { p: low, d: this.dir(0, -1, 0.1), n: this.dir(-e, 0, 0.1), rate: 60 }; if (this.on(M, 0.46)) { const [x, y] = this.loc(low); this.thud(x, y, 240, EARTH, 0.6); const o = (M.d.o = new THREE.Group()); this.piece(G_.gLump(), o).scale.setScalar(LUMP); this.root.add(o); } }
    else if (t < 1.0) { const u = ss((t - 0.6) / 0.4); A.want = { p: low.clone().lerp(top, u).add(this.off(e * 900 * Math.sin(u * Math.PI), 0, 0)), d: this.dir(0, lerp(-1, 0.8, u), -0.4 * u), n: this.dir(-e * (1 - u), 0, u), rate: 60 }; L.f = lerp(0.6, -0.28, u); L.hip = lerp(-300, -30, u); L.y = aim * 0.6 + e * 0.35 * u; L.jaw = 0.6; }
    else if (t < 1.14) { const u = ein((t - 1.0) / 0.14, 1.5); A.want = { p: top.clone().lerp(rel, u), d: this.dir(0, 0.8 - 0.5 * u, 0.9 * u), n: this.dir(0, -u, 1 - u), rate: 60 }; L.f = 0.6; L.y = aim - e * 0.2; L.hz = 3; L.jaw = 0.95; }
    else if (t < 1.6) { L.f = 0.5; L.y = aim * 0.6; } else { L.f = 0.28; L.y = 0; L.hip = -80; }
    const o = M.d.o; if (o && !M.d.go) o.position.copy(A.w || A.p).addScaledVector(A.d, 760 * Z); if (o && !M.d.go && t >= 1.12) { M.d.go = true; this.root.remove(o); } if (t > 1.95) M.done = true;
  }
  // the rocks in the air. p: which hand, then x, y of each place one lands. The first is the biggest, and nobody is hit by more than one of them
  m_lumps0(M) { const p = M.p; M.d.mk = []; for (let i = 0; i * 2 + 2 < p.length; i++) M.d.mk.push(this.disc(p[1 + i * 2], p[2 + i * 2], i ? HITS.rock : HITS.lump, LAND(i))); }
  m_lumps(M) {
    const p = M.p, t = M.t, A = this.arms[p[0] | 0] || this.arms[0], n = (p.length - 1) >> 1;
    if (!M.d.go && t >= 0.09) { M.d.go = true; const from = (A.w || A.p).clone().addScaledVector(A.d, 760 * Z); this.g.audio.playAt('S_SwingBig', from, 1.3, 0.45); for (let i = 0; i < n; i++) { const q = new THREE.Group(), m = this.piece(G_.gLump(), q); m.scale.setScalar((i ? 0.8 : 1) * LUMP); const to = this.w(p[1 + i * 2], p[2 + i * 2], 90), T = (LAND(i) - 0.09) / (M.v || 1), far = from.distanceTo(to); this.bit(T, q, (b) => { const u = Math.min(1, b.t / T); q.position.copy(from).lerp(to, u); q.position.y += Math.sin(u * Math.PI) * (330 + far * 0.08); q.rotation.set(b.t * 6, b.t * 4, 0); }); } }
    for (let i = 0; i < n; i++) if (this.on(M, LAND(i))) { const x = p[1 + i * 2], y = p[2 + i * 2], r = i ? HITS.rock : HITS.lump; this.thud(x, y, i ? 270 : 330, STONEC, i ? 0.7 : 1); if (!M.d.hit) M.d.hit = this.hitDisc(x, y, r, i ? 0.75 : 0.95, 'A thrown rock', 850); this.crush(x, y, r); this.rubble(this.w(x, y, 90), i ? 3 : 6, 900, 200); } if (t > LAND(n - 1) + 0.1) M.done = true;
  }
  // where they come down: where you will be, past that, where you are now, and to the sides. Going on is no good, and nor is stopping: get out sideways
  spread(n) {
    const Q = this.pick(); if (!Q) return []; const [x, y] = this.loc(Q.pos), v = this.paceOf(Q) || V3(), sp = Math.hypot(v.x, v.z), L = [], add = (u, w) => { if (walkable(u, w)) L.push(Math.round(u), Math.round(w)); };
    if (sp > 160) { const gx = v.x / sp, gy = v.z / sp, e = Math.random() < 0.5 ? 1 : -1, s = Math.min(sp, 900) * LAND(0) * 0.72; for (const [f, o] of [[s, 0], [s + 640, 0], [-70, 0], [s * 0.7, 580 * e], [s + 420, -640 * e], [s + 1150, 420 * e]].slice(0, n)) add(x + gx * f - gy * o, y + gy * f + gx * o); }
    else { const a = Math.random() * TAU; add(x, y); for (let i = 0; i < n - 1; i++) add(x + Math.cos(a + i * TAU / (n - 1)) * 600, y + Math.sin(a + i * TAU / (n - 1)) * 600); }
    for (const G of this.g.net.ghosts.values()) if (G !== Q && !G.dead && L.length < 20) add(...this.lead(G, LAND(1) * 0.9)); return L;
  }
  // (NOTES 547, 555) stones off its tower: each on where you will be when that one lands (beh.js rainOn), a little closer together than elsewhere
  rainOn(i, ok) { const Q = this.pick(); if (!Q) return null; for (let n = 0; n < 5; n++) { const [x, y] = this.lead(Q, 1.15 * (i % 2 ? 0.45 : 0.85)), a = Math.random() * TAU, r = i % 3 ? rnd(150, 900) : n * 120, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r; if (!ok || ok(u, v)) return [Math.round(u), Math.round(v)]; } return null; }
  // its head down on you, and the gate shut. p: x, y
  m_bite0(M) { const [x, y] = M.p, B = this.B, [lx, lz] = this.rel(x, y), d = Math.hypot(lx, lz) || 1; M.d.mk = this.disc(x, y, HITS.bite, 0.86); this.roar(0.6, 1.15); M.d.b = { ...B }; M.d.g = clamp(d - 1090, 0, 1100) * Z; M.d.u = [(x - B.x) / (d * Z), (y - B.y) / (d * Z)]; M.d.i = lx > 0 ? 1 : 0; M.d.f = this.feet.map((F) => ({ x: F.x, y: F.y })); }
  m_bite(M) { const [x, y] = M.p, t = M.t, L = this.L, [lx, lz] = this.rel(x, y), aim = clamp(Math.atan2(lx, lz), -0.8, 0.8); this.look.copy(this.w(x, y, 0)); L.s = 0; L.y = aim * 0.8;
    { const g = M.d.g, u = M.d.u, s = ss((t - 0.5) / 0.35), r = ss((t - 1.35) / 0.42), go = (F, f, q, h) => { F.x = f.x + u[0] * g * q; F.y = f.y + u[1] * g * q; F.z = g > 24 ? Math.sin(q * Math.PI) * h : 0; }; this.B.x = M.d.b.x + u[0] * g * s; this.B.y = M.d.b.y + u[1] * g * s; go(this.feet[M.d.i], M.d.f[M.d.i], s, 300); go(this.feet[1 - M.d.i], M.d.f[1 - M.d.i], r, 200); }
    if (t < 0.66) { const u = eout(t / 0.6, 2); L.f = 0.1 - 0.25 * u; L.hip = -30; L.bk = -140 * u; L.jaw = 0.3 + 0.75 * u; L.hz = 1.1; L.hx = -0.2; } else if (t < 0.86) { L.f = 1.32; L.hip = -640; L.bk = 260; L.hz = 3.6; L.jaw = 1.05; L.hx = 0.1; } else if (t < 1.35) { L.f = 1.22; L.jaw = 0; L.hz = 1.4; } else { L.f = 0.28; L.hip = -80; L.bk = 0; L.hz = 0.9; L.jaw = 0.8; L.hx = 0; if (t > 1.9) M.done = true; }
    if (this.on(M, 0.86)) { this.thud(x, y, 270, STONEC, 0.8); this.hitDisc(x, y, HITS.bite, 1, 'The Keepbreaker’s jaws', 700, 340); this.crush(x, y, HITS.bite); this.loud('S_Chain', x, y, 1.3, 0.6); this.loud('S_HitWall', x, y, 1.2, 0.5); } }
  // (NOTES 495) up off both feet, castle and all, and down on you. p: x, y where it lands, and which way it will face
  m_leap0(M) { const [x, y] = M.p; M.d.b = { ...this.B }; M.d.mk = this.disc(x, y, HITS.leap, 1.42); this.roar(0.8, 0.9); this.loud('S_Groan1', this.B.x, this.B.y, 1, 0.5); }
  m_leap(M) {
    const [x, y, a] = M.p, t = M.t, L = this.L, B = this.B, b = M.d.b, T0 = 0.74, T1 = 1.42, u = clamp((t - T0) / (T1 - T0), 0, 1), d1 = norm(a - b.a), H = 950 + 0.42 * Math.hypot(x - b.x, y - b.y), both = this.arms.filter((A) => !(this.club && A.i)); L.s = L.sd = L.bk = L.y = 0; L.hx = 0; this.look.copy(this.w(x, y, 100));
    if (t < T0) { const q = ss(t / 0.5); B.a = b.a + d1 * q; this.shuffle(M, { x: b.x, y: b.y, a }, 0.03, 0.52, d1 > 0 ? 0 : 1); L.f = lerp(0.24, 0.66, q); L.hip = -700 * ss((t - 0.12) / 0.45) + 500 * ss((t - 0.62) / 0.12); L.hz = 2.4; L.jaw = 0.15; for (const A of both) A.want = { p: this.at(A.e * 1750, 1250, -500 * q), d: this.dir(A.e * 0.2, -0.8, -0.5), n: this.dir(-A.e, 0, 0.1), rate: 11 }; }
    else if (t < T1) { B.a = a; B.x = lerp(b.x, x, u); B.y = lerp(b.y, y, u); this.lift = 4 * H * u * (1 - u); this.feet.forEach((F, i) => { [F.x, F.y] = this.home(i); F.a = a; F.z = this.lift + (i ? 340 : 220) * Math.sin(u * Math.PI); F.p = 0.45 * Math.sin(u * Math.PI); }); L.f = lerp(0.05, 0.6, u); L.hip = lerp(60, -120, u); L.hz = 3.4; L.jaw = 1; for (const A of both) A.want = { p: this.at(A.e * lerp(2000, 1450, u), this.lift + lerp(2900, 1500, u), lerp(300, 1000, u)), d: this.dir(A.e * 0.3 * (1 - u), lerp(0.5, -1, u), 0.3), n: this.dir(-A.e, 0, 0.1), rate: 14 }; if (this.on(M, T0 + 0.03)) { this.g.fx.dust(this.w(b.x, b.y, 30), STONEC, 460); this.chips(this.w(b.x, b.y, 60), 14, [STONEC, EARTH], 800, 40); this.g.audio.playAt('S_SwingBig', this.chest_(), 1.4, 0.4); this.g.shakeAt(this.w(b.x, b.y, 0), 700); } }
    else { if (!M.d.end) { M.d.end = true; this.lift = 0; B.x = x; B.y = y; B.a = a; this.feet.forEach((F, i) => { [F.x, F.y] = this.home(i); F.a = a; F.z = F.p = 0; }); this.thud(x, y, 660, STONEC, 1.7); this.rubble(this.w(x, y, 60), 11, 1000, 780); this.loud('S_Explosion', x, y, 1.3, 0.45); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.05); this.hitDisc(x, y, HITS.leap, 1.25, 'The Keepbreaker', 1150, 300); this.crush(x, y, HITS.leap); } const z = t - T1; L.f = lerp(0.75, 0.3, ss(z / 0.45)); L.hip = lerp(-620, -90, ss(z / 0.45)); L.hz = 2.6; L.jaw = 0.8; if (z < 0.2) for (const A of both) A.want = { p: this.at(A.e * 1500, 760, 1000), d: this.dir(0, -1, 0.1), n: this.dir(-A.e, 0, 0.1), rate: 16 }; if (z > 0.42) M.done = true; }
  }
  // the castle's own guns, up in what is left of the tower. It goes down on its hands to hold them steady. p: how many rounds, how far apart
  m_guns0() { this.roar(0.6, 1.15); this.g.audio.playAt('S_Chain', this.chest_(), 1.2, 0.7); this.settle(); }
  m_guns(M) { const [n, gap] = M.p, t = M.t, L = this.L; this.look.copy(this.g.player.pos); L.hz = 1.3; L.f = 0.6; L.hip = -330; L.s = L.y = L.bk = L.sd = 0; L.jaw = 0.12; for (const A of this.arms) A.want = { p: this.at(A.e * 1420, 660, 1180), d: this.dir(A.e * 0.15, -1, 0.1), n: this.dir(-A.e, 0, 0.1), rate: 9 }; if (t > 0.5 + n * gap + 0.45) { L.f = 0.24; L.hip = -70; M.done = true; } }
  // one round out of them. p: x, y, which of the windows
  m_ball0(M) { M.d.mk = this.disc(M.p[0], M.p[1], HITS.ball, 1.1); }
  m_ball(M) {
    const [x, y, k] = M.p, fx = this.g.fx; if (this.on(M, 0.3)) { const s = k % Math.max(1, this.sty), an = [-0.5, 0.45, 0, -0.9, 0.85][k % 5], r = G_.TOW.r[s] + 30, from = this.tow.localToWorld(V3(Math.sin(an) * r, s * G_.TOW.h + 330, Math.cos(an) * r)), out = this.tow.localToWorld(V3(Math.sin(an) * (r + 900), s * G_.TOW.h + 330, Math.cos(an) * (r + 900))).sub(from).normalize(), to = this.w(x, y, 40), T = 0.8 / (M.v || 1); this.kick = 1; fx.flash(from.clone(), [1, 0.75, 0.35], 620, 0.13, true); this.g.audio.playAt('S_Explosion', from, 1.1, 1.35 + 0.12 * Math.random()); this.g.audio.playAt('S_Slam', from, 0.9, 0.8); this.g.shakeAt(this.g.player.pos, 130);
      for (let i = 0; i < 6; i++) fx.add({ pos: from.clone().addScaledVector(out, 20 + 22 * i), vel: out.clone().multiplyScalar(rnd(160, 520)).add(V3(rnd(-60, 60), rnd(30, 120), rnd(-60, 60))), drag: 2.2, life: rnd(0.6, 1.3), size0: rnd(60, 100), size1: rnd(190, 300), c0: [0.9, 0.86, 0.8, 0.75], c1: [0.8, 0.77, 0.74, 0], tex: 'FX_Puff', rot: rnd(0, 6), rotSpeed: rnd(-1, 1) });
      const q = new THREE.Group(), m = this.piece(C.shotStone(), q); m.scale.setScalar(0.62); m.material = this.iron || (this.iron = (() => { const w = toonMaterial({ vcol: true, double: true }); w.uniforms.uColor.value.setRGB(0.34, 0.35, 0.4); w.userData.keep = true; return w; })()); this.bit(T, q, (b) => { const u = Math.min(1, b.t / T); q.position.copy(from).lerp(to, u); q.position.y += Math.sin(u * Math.PI) * 460; q.rotation.set(b.t * 7, b.t * 5, 0); if (Math.random() < 0.6) fx.add({ pos: q.position.clone(), vel: V3(rnd(-20, 20), rnd(0, 40), rnd(-20, 20)), life: 0.5, size0: 36, size1: 90, c0: [0.82, 0.8, 0.78, 0.5], c1: [0.8, 0.78, 0.76, 0], tex: 'FX_Puff' }); }); }
    if (this.on(M, 1.1)) { this.thud(x, y, 240, STONEC, 0.75); this.g.fx.flash(this.w(x, y, 60), [1, 0.7, 0.3], 420, 0.12, true); this.loud('S_Explosion', x, y, 0.9, 1.1); this.hitDisc(x, y, HITS.ball, 0.62, 'The castle’s guns', 560); this.crush(x, y, HITS.ball); this.rubble(this.w(x, y, 40), 2, 700, 120); M.done = true; }
  }
  // both hands together, with you between them. p: x, y
  m_clap0(M) { const [x, y] = M.p, a = this.B.a, c = Math.cos(a), s = Math.sin(a), l = 560; M.d.l = [x - c * l, y + s * l, x + c * l, y - s * l]; M.d.mk = this.lane(...M.d.l, HITS.clap, 1.0); this.roar(0.6, 1.0); this.loud('S_Groan1', x, y, 1, 0.6); }
  m_clap(M) {
    const [x, y] = M.p, t = M.t, L = this.L, [lx, lz] = this.rel(x, y), aim = clamp(Math.atan2(lx, lz), -0.6, 0.6), far = clamp((lz - 1200) / 1200, 0, 1); this.look.copy(this.w(x, y, 0)); L.bk = L.sd = L.s = 0; L.hz = 1.3;
    for (const A of this.arms) { const e = A.e, wide = this.at(lx * 0.4 + e * 2300, 1250, Math.max(500, lz * 0.72)), hit = this.at(lx + e * 300, 520, lz); if (!M.d['p' + A.i]) M.d['p' + A.i] = A.p.clone(); if (t < 0.6) { const u = eout(t / 0.6, 2.2); A.want = { p: M.d['p' + A.i].clone().lerp(wide, u), d: this.dir(e * 0.35, -0.35, 0.85), n: this.dir(-e, -0.2, 0), rate: 60 }; } else if (t < 0.84) { const u = (t - 0.6) / 0.24; A.want = { p: wide.clone().add(this.off(e * 170 * u, 60 * u, -60 * u)), d: this.dir(e * 0.35, -0.35, 0.85), n: this.dir(-e, -0.2, 0), rate: 60 }; } else if (t < 1.0) { const u = ein((t - 0.84) / 0.16, 1.7); A.want = { p: wide.clone().add(this.off(e * 170, 60, -60)).lerp(hit, u), d: this.dir(e * 0.35 * (1 - u), lerp(-0.35, -0.5, u), 0.85), n: this.dir(-e, -0.1, 0), rate: 60 }; } else if (t < 1.34) A.want = { p: hit, d: this.dir(0, -0.5, 0.85), n: this.dir(-e, -0.1, 0), rate: 60 }; }
    if (t < 0.84) { L.f = 0.1; L.hip = -60; L.y = aim * 0.6; L.jaw = 0.9; } else if (t < 1.34) { L.f = 0.9; L.hip = -330 - 320 * far; L.y = aim * 0.8; L.hz = 3.4; L.jaw = 1; } else { L.f = 0.3; L.hip = -80; L.y = 0; L.hz = 1; L.jaw = 0.8; if (t > 1.7) M.done = true; }
    if (this.on(M, 1.0)) { const [x0, y0, x1, y1] = M.d.l; for (const k of [0.2, 0.5, 0.8]) this.thud(lerp(x0, x1, k), lerp(y0, y1, k), 240, STONEC, 0.8); this.rubble(this.w(x, y, 160), 5, 900, 200); this.loud('S_HitWall', x, y, 1.4, 0.5); this.loud('S_Slam', x, y, 1.3, 0.6); this.hitLane(x0, y0, x1, y1, HITS.clap, 1.1, 'The Keepbreaker’s hands', 900, 420); for (const k of [0, 0.25, 0.5, 0.75, 1]) this.crush(lerp(x0, x1, k), lerp(y0, y1, k), 260); }
  }
  // it shakes itself like a wet dog, and the tower on its back sheds its stones
  rainFrom() { return this.club ? this.head.localToWorld(V3(rnd(-400, 400), 700, 300)) : this.tow.localToWorld(V3(rnd(-500, 500), this.sty * G_.TOW.h, rnd(-500, 500))); }
  m_rain(M) { const L = this.L; if (this.ph === PH.fight) { const k = Math.max(0, 1 - M.t / 1.9); L.f = 0.36; L.s = Math.sin(M.t * 15) * 0.16 * k; L.y = Math.sin(M.t * 15 + 1) * 0.2 * k; L.hz = 3.2; L.hip = -150;
      // (NOTES 558) while his stones come down he steps round to whoever he is after, who is somewhere else by then
      const B = this.B, D = M.d, A = this.live(M, 40, 1.65, () => { const P = this.watch(B.x, B.y); if (!P) return null; const [x, y] = this.loc(P.pos); return [clamp(norm(Math.atan2(x - B.x, y - B.y) - B.a), -1.5, 1.5)]; });
      if (A && Math.abs(A[0]) > 0.22) { D.rt ??= M.t; D.ra ??= B.a; const u = (M.t - D.rt) / 0.95; B.a = D.ra + A[0] * ss(u); this.shuffle(M, { x: B.x, y: B.y, a: D.ra + A[0] }, D.rt, D.rt + 0.95, A[0] > 0 ? 0 : 1); } } super.m_rain(M); }
  // ---- the last third: the tower off its back and in its hand
  m_tear0() { this.roar(1.2, 0.5); this.g.audio.play('S_Phase', 1); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.12); }
  m_tear(M, dt) {
    const t = M.t, A = this.arms[1], L = this.L, grab = () => this.chest.localToWorld(V3(420, 1500, -560)); L.hz = 1; L.s = 0; this.look.copy(this.g.player.pos);
    if (t < 0.9) { const u = eout(t / 0.9, 2); A.want = { p: (M.d.from ||= A.p.clone()).clone().lerp(grab(), u).add(this.off(900 * Math.sin(u * Math.PI), 900 * Math.sin(u * Math.PI), 0)), d: this.dir(-0.5, 0.2, -0.85), n: this.dir(-0.3, -0.9, 0.2), rate: 60, rq: 9 }; L.f = 0.5; L.y = 0.3; L.jaw = 0.8; }
    else if (t < 1.75) { A.want = { p: grab().add(Q3(rnd(-14, 14), rnd(-14, 14), 0)), d: this.dir(-0.5, 0.2, -0.85), n: this.dir(-0.3, -0.9, 0.2), rate: 60 }; L.f = 0.62 + 0.05 * Math.sin(t * 40); L.jaw = 0.8; if (Math.random() < dt * 20) { this.g.fx.dust(this.tow.localToWorld(V3(0, 60, 0)), STONEC, 160); this.g.shakeAt(this.g.player.pos, 260); } }
    else { if (!this.club) this.arm_(); const u = eout((t - 1.75) / 0.5, 2.4); A.want = { p: grab().lerp(this.at(1500, 4500, 500), u), d: this.dir(0.25, 0.95, 0.1), n: this.dir(-0.4, 0, -0.9), rate: 60 }; const Q = this.arms[0]; Q.want = { p: this.at(-2300, 2700, 400), d: this.dir(-0.8, 0.5, 0.2), n: this.dir(0, 0, 1), rate: 7 }; L.f = -0.24; L.y = -0.1; L.jaw = 1.1; L.hx = -0.35; if (this.on(M, 1.95)) { this.roar(1.3, 0.42); this.bellow(this.head.localToWorld(V3(0, -40, 700)), [0.82, 0.76, 0.66]); } if (t > 3.3) { L.hx = 0; M.done = true; } }
  }
  arm_() { this.club = true; for (const q of this.st) q.visible = false; this.hatG.visible = false; for (const m of this.rim) m.visible = false; this.rim[0].visible = true; this.clubG.visible = true; const at = this.tow.localToWorld(V3(0, 260, 0)); this.rubble(at, 10, 1100, 400); this.g.fx.dust(at, STONEC, 380); this.g.audio.playAt('S_Explosion', at, 1.4, 0.45); this.g.audio.playAt('S_HitWall', at, 1.3, 0.4); this.g.shakeAt(this.g.player.pos, 1100); }
  // the tower brought down along the ground in front of it. p: facing
  m_club0(M) { const a = M.p[0], B = this.B; M.d.a0 = B.a; M.d.mk = this.lane(B.x + Math.sin(a) * 650 * Z, B.y + Math.cos(a) * 650 * Z, B.x + Math.sin(a) * 3250 * Z, B.y + Math.cos(a) * 3250 * Z, HITS.club, 1.3); this.roar(0.8, 0.8); }
  m_club(M) {
    const a = M.p[0], t = M.t, L = this.L, A = this.arms[1], B = this.B, d1 = norm(a - M.d.a0); this.look.copy(this.at(0, 100, 1900)); L.bk = 0; if (t < 0.9) { B.a = M.d.a0 + d1 * ss(t / 0.8); this.shuffle(M, { x: B.x, y: B.y, a }, 0.04, 0.82, d1 > 0 ? 0 : 1); }
    const top = this.at(520, 4700, -250), hit = this.at(260, 700, 1150);
    if (t < 0.85) { const u = eout(t / 0.85, 2); A.want = { p: (M.d.from ||= A.p.clone()).clone().lerp(top, u).add(this.off(600 * Math.sin(u * Math.PI), 0, 0)), d: this.dir(0.1, 0.95, -0.2), n: this.dir(-1, 0, 0), rate: 60, rq: 7 }; L.f = -0.22 * u; L.hip = -30; L.y = 0.12; L.hz = 1; L.jaw = 0.85; }
    else if (t < 1.12) { A.want = { p: top.clone().add(this.off(0, 120, -180)), d: this.dir(0, 0.95, -0.4), n: this.dir(-1, 0, 0), rate: 60, rq: 14 }; L.f = -0.3; }
    else if (t < 1.3) { const u = ein((t - 1.12) / 0.18, 1.9); A.want = { p: top.clone().add(this.off(0, 120, -180)).lerp(hit, u), d: this.dir(0, lerp(0.95, -1, u), 0.7 * Math.sin(u * Math.PI)), n: this.dir(-1, 0, 0), rate: 60 }; L.f = 0.92; L.hip = -480; L.hz = 3.4; L.jaw = 0.95; }
    else if (t < 2.2) { A.want = { p: hit, d: this.dir(0, -1, 0), n: this.dir(-1, 0, 0), rate: 60 }; L.f = 0.8; L.hip = -440; L.hz = 1.2; L.jaw = 0.8; } else if (t < 2.7) { L.f = 0.3; L.hip = -80; L.hz = 0.9; L.y = 0; } else { M.done = true; return; }
    if (this.on(M, 1.3)) { for (const r of [500, 830, 1180]) { this.thud(B.x + Math.sin(a) * r, B.y + Math.cos(a) * r, 310, STONEC, 0.9); this.crush(B.x + Math.sin(a) * r, B.y + Math.cos(a) * r, 330); } this.rubble(this.w(B.x + Math.sin(a) * 1180, B.y + Math.cos(a) * 1180, 140), 7, 1000, 260); this.hitLane(B.x + Math.sin(a) * 650 * Z, B.y + Math.cos(a) * 650 * Z, B.x + Math.sin(a) * 3250 * Z, B.y + Math.cos(a) * 3250 * Z, HITS.club, 1.35, 'The tower', 1100); }
  }
  // and swung all the way round. Get in under it, or get out of its reach. p: which way
  m_whirl0(M) { const i = (M.d.i = M.p[0] > 0 ? 0 : 1), F = this.feet[i]; M.d.a0 = this.B.a; M.d.c = [F.x, F.y]; M.d.mk = this.mark(0, F.x, F.y, { r: WHIRL[1], r0: WHIRL[0], life: 1.45, tail: 1.2 }); this.roar(1, 0.65); this.hint('whirl', 'GET IN CLOSE, OR GET AWAY', 3, 2); }
  m_whirl(M, dt) {
    const w = M.p[0], t = M.t, L = this.L, A = this.arms[1], B = this.B; L.bk = 0; L.sd = 0; const grip = (z) => this.at(1500, z, 760), out = V3(); void out;
    if (t < 1.45) { const u = ss(t / 1.1); A.want = { p: (M.d.from ||= A.p.clone()).clone().lerp(grip(lerp(1500, 760, ss((t - 0.8) / 0.6))), u), d: this.dir(0.2, -0.95, 0.1), n: this.dir(-0.45, -0.1, -0.88 * 1), rate: 60, rq: 6 }; L.y = -w * 0.45 * u; L.f = 0.3; L.hip = -220 * u; L.hz = 1; L.jaw = 0.85; this.look.copy(this.g.player.pos); }
    else if (t < 2.65) { const u = (t - 1.45) / 1.2, q = u < 0.25 ? 2.2 * u * u / 0.5 * 0.5 : u; void q; const s = clamp(ss(u) * 0.35 + u * 0.65, 0, 1); B.a = M.d.a0 + w * s * TAU; { const i = M.d.i, h = this.home(i, { x: 0, y: 0, a: B.a }); B.x = M.d.c[0] - h[0]; B.y = M.d.c[1] - h[1]; const P = this.feet[i], O = this.feet[1 - i]; P.x = M.d.c[0]; P.y = M.d.c[1]; P.a = O.a = B.a; P.z = 0; [O.x, O.y] = this.home(1 - i); O.z = 330 * Math.sin(Math.PI * clamp(u, 0, 1)) ** 0.5; O.p = 0.3 * Math.sin(Math.PI * u); }   /* round on the one foot, the other off the ground */ A.want = { p: grip(760), d: this.dir(0.2, -0.95, 0.1), n: this.dir(-0.45, -0.1, -0.88), rate: 60 }; L.y = w * 0.3; L.f = 0.34; L.hz = 2; this.look.copy(this.at(0, 300, 2000));
      const M0 = this.my(), [cx, cy] = M.d.c, r = Math.hypot(M0.x - cx, M0.y - cy), tip = this.loc(this.clubG.localToWorld(V3(0, 1200, 0))), ta = Math.atan2(tip[0] - cx, tip[1] - cy), pa = Math.atan2(M0.x - cx, M0.y - cy); if (!M.d.hit && r > WHIRL[0] - 10 && r < WHIRL[1] + 20 && M0.feet < 900 * Z && Math.abs(norm(pa - ta)) < 0.34) M.d.hit = this.hurt(1.15, 'The tower', B.x, B.y, 1500); if ((M.d.cr = (M.d.cr || 0) - dt) <= 0) { M.d.cr = 0.07; for (const k of [700, 1200, 1700]) { const c = this.loc(this.clubG.localToWorld(V3(0, k, 0))); this.crush(c[0], c[1], 300); } this.g.fx.dust(this.w(tip[0], tip[1], 30), STONEC, 170); this.g.shakeAt(this.g.player.pos, 260); } if (this.on(M, 1.47) || this.on(M, 2.05)) this.g.audio.playAt('S_SwingBig', A.p, 1.4, 0.35); }
    else if (t < 3.3) { L.y = 0; L.f = 0.4; L.hip = -200; L.hz = 0.9; for (const F of this.feet) F.z = F.p = 0; if (this.on(M, 2.66)) B.a = norm(B.a); } else { L.hip = -80; M.done = true; }
  }
  // it stands up straight and bellows: the change of an act
  m_scream0() { this.roar(1.2, 0.45); this.g.audio.play('S_Phase', 1); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.12); }
  m_scream(M, dt) { const L = this.L, t = M.t; this.look.copy(this.g.player.pos); L.hz = 1.1; L.f = t < 0.45 ? 0.4 : t < 1.9 ? -0.26 : 0.3; L.hip = t < 0.45 ? -260 : -10; L.jaw = t > 0.4 && t < 1.9 ? 1.1 : 0.3; L.hx = t > 0.4 && t < 1.9 ? -0.3 : 0; L.s = 0; L.y = 0; for (const A of this.arms) if (t > 0.3 && t < 1.9 && !(this.club && A.i)) A.want = { p: this.at(A.e * 2350, 2500 + 40 * Math.sin(t * 40), 500), d: this.dir(A.e * 0.75, 0.6, 0.25), n: this.dir(0, 0.2, 1), rate: 8 }; if (t > 0.45 && t < 1.9) { if (Math.random() < dt * 12) this.g.shakeAt(this.g.player.pos, 300); if (this.on(M, 0.5) || this.on(M, 1.0) || this.on(M, 1.5)) this.bellow(this.head.localToWorld(V3(0, -40, 700)), [0.82, 0.76, 0.66]); } if (t > 2.3) M.done = true; }
  // hot coals out of its mouth, swept across the court: a jump clears them. p: which way it stands for it, which way they go
  m_spew0(M) { const [a] = M.p, B = this.B; M.d.a0 = B.a; M.d.mk = this.cone(B.x, B.y, Math.PI / 2 - a, 0.76, SPEW[1], 1.1, { r0: SPEW[0], tail: 1.8 }); this.roar(0.9, 0.62); this.g.audio.playAt('S_Groan1', this.chest_(), 1.2, 0.5); this.hint('spew', 'JUMP OVER THE COALS', 3, 2); }
  m_spew(M, dt) {
    const [a, w] = M.p, t = M.t, L = this.L, B = this.B, d1 = norm(a - M.d.a0), T0 = 1.12, T1 = 2.95, s = clamp((t - T0) / (T1 - T0), 0, 1), th = a + w * lerp(-0.7, 0.7, s), on = t > T0 && t < T1, R = 1100, to = this.w(B.x + Math.sin(th) * R, B.y + Math.cos(th) * R, 0); L.bk = 0; L.s = 0; L.sd = 0; this.spew = t < T1;
    if (t < 1) { B.a = M.d.a0 + d1 * ss(t / 0.7); this.shuffle(M, { x: B.x, y: B.y, a }, 0.04, 0.74, d1 > 0 ? 0 : 1); }
    for (const A of this.arms) if (t > 0.5 && t < T1 + 0.1 && !(this.club && A.i)) A.want = { p: this.at(A.e * 1720, 640, 760), d: this.dir(A.e * 0.1, -1, 0.05), n: this.dir(-A.e, 0, 0.1), rate: 7 };
    if (t < 0.8) { this.look.copy(this.at(0, 2600, 3000)); L.f = -0.16 * ss(t / 0.5); L.hip = -40; L.hz = 0.9; L.jaw = 1.05; L.hx = -0.35; } else if (t < T0) { this.look.copy(to); L.f = 0.6; L.hip = -300; L.hz = 1.6; L.jaw = 1.1; L.hx = 0; }
    else if (t < T1) { this.look.copy(to); L.f = 0.66 + 0.02 * Math.sin(t * 30); L.hip = -320; L.y = clamp(norm(th - a) * 0.7, -0.6, 0.6); L.hz = 1.5; L.jaw = 1.1; } else { L.f = 0.28; L.y = 0; L.hip = -80; L.hz = 0.9; L.jaw = 0.8; if (t > T1 + 0.45) { this.spew = false; M.done = true; return; } }
    if (!on) return; const from = this.head.localToWorld(V3(0, -90, 520)), fx = this.g.fx, n = Math.min(9, Math.ceil(dt * 200)); if (this.on(M, T0 + 0.01)) { this.g.audio.playAt('S_Flame', from, 1.5, 0.55); this.g.audio.playAt('S_StagRoar', from, 0.9, 0.5); } if ((M.d.fl = (M.d.fl || 0) - dt) <= 0) { M.d.fl = 0.42; this.g.audio.playAt('S_Flame', to, 1.2, 0.7); this.g.shakeAt(this.g.player.pos, 200); }
    for (let i = 0; i < n; i++) { const r = SPEW[0] + (SPEW[1] - SPEW[0]) * Math.random() ** 1.35, q = th + rnd(-0.035, 0.035), e = this.w(B.x + Math.sin(q) * r, B.y + Math.cos(q) * r, 20), T = 0.24 + r / 6000, v = e.clone().sub(from).divideScalar(T); v.y += 900 * T; const hot = Math.random(); fx.add({ pos: from.clone().add(V3(rnd(-34, 34), rnd(-34, 34), rnd(-34, 34))), vel: v, gravity: 1800, life: T, size0: rnd(30, 74), size1: rnd(44, 90), rot: rnd(0, 360), rotVel: rnd(-500, 500), c0: hot > 0.5 ? [2.2, 1.5, 0.6, 1] : [1.9, 0.75, 0.16, 1], c1: [1.5, 0.36, 0.06, 0.9], fadeOut: 0.1, tex: 'FX_Disc' });
      if (i % 3 === 0) fx.add({ pos: from.clone().add(V3(rnd(-26, 26), rnd(-26, 26), rnd(-26, 26))), vel: v.clone().multiplyScalar(rnd(0.5, 0.9)), gravity: 900, life: T * 1.1, size0: rnd(90, 140), size1: rnd(40, 80), rot: rnd(0, 360), c0: [1, 0.6, 0.18, 0.85], c1: [0.9, 0.2, 0.04, 0], fadeOut: 0.5, tex: 'FX_Flame' });
      if (i % 2 === 0) { const k = SPEW[0] + (SPEW[1] - SPEW[0]) * Math.random(), g_ = this.w(B.x + Math.sin(q) * k, B.y + Math.cos(q) * k, 10); fx.add({ pos: g_, vel: V3(rnd(-60, 60), rnd(160, 420), rnd(-60, 60)), life: rnd(0.45, 0.95), size0: rnd(70, 130), size1: rnd(20, 50), rot: rnd(-20, 20), c0: [1, 0.55, 0.14, 0.95], c1: [0.9, 0.16, 0.03, 0], fadeOut: 0.6, tex: 'FX_FlameUp' }); if (Math.random() < 0.4) this.chips(g_, 1, [[1, 0.5, 0.12], [0.24, 0.16, 0.12]], 420, 26); } }
    if ((M.d.cr = (M.d.cr || 0) - dt) <= 0) { M.d.cr = 0.1; for (const r of [600, 950, 1300, 1700]) this.crush(B.x + Math.sin(th) * r, B.y + Math.cos(th) * r, 200); }
    const M0 = this.my(), dx = M0.x - B.x, dy = M0.y - B.y, al = dx * Math.sin(th) + dy * Math.cos(th), ac = Math.abs(dx * Math.cos(th) - dy * Math.sin(th)); if (!M.d.hit && al > SPEW[0] - 20 && al < SPEW[1] - 20 && ac < 130 && M0.feet < 70) M.d.hit = this.hurt(0.85, 'Hot coals', M0.x - Math.cos(th) * w * 200, M0.y + Math.sin(th) * w * 200, 420);
  }

  // ---------------------------------------------------------------- the fight
  begin() { const E = this.bossOf('keep', () => this.chest_(), 10.5, { r: 900 * Z, h: 2600 * Z, emerge: 5.6 }); if (!E) return; this.go(PH.rise); this.g.audio.play('S_Phase', 0.9); }
  // it comes through the wall of the keep: four strides and a roar
  entrance(dt) {
    const t = this.t, L = this.L; if (t < 1.5) { if (Math.random() < dt * 9) this.g.shakeAt(this.g.player.pos, 340); if (Math.random() < dt * 14) this.g.fx.dust(this.w(rnd(-1200, 1200), COURT.wall - 180, rnd(100, 1500)), STONEC, 260); if (!this.e0 && t > 0.7) { this.e0 = true; this.thud(0, COURT.wall - 200, 700, STONEC, 1.1); this.loud('S_Slam', 0, 3800, 1.4, 0.35); } }
    if (t > 1.5 && !this.e1) { this.e1 = true; this.breach(); this.roar(1.2, 0.5); this.begin1('m_walk', 0, [COURT.from[0], COURT.from[1], Math.PI, 0, 2100, Math.PI, 8, 0.5]); }
    if (t > 5.5 && !this.e2) { this.e2 = true; this.begin1('m_scream', 0, []); } void L;
  }
  phase(ph) { const g = this.g;
    if (ph === PH.dead) { this.stop(); this.roar(1.3, 0.4); for (const m of this.marks) m.age = Math.max(m.age, m.life); } }
  told(k, a) { const g = this.g; if (k === 'ph') { if (!this.host) { this.ph = a | 0; this.t = 0; this.phase(this.ph); } }
    else if (k === 'crew') { this.shoot(0, () => this.tow.localToWorld(V3(0, this.sty * G_.TOW.h - 250, 0)), 'hit'); setTimeoutSafe(this, 0.35, () => this.shoot(1, () => this.tow.localToWorld(V3(0, this.sty * G_.TOW.h - 200, 0)), 'last')); }   // the crews on the walls find its tower
    else if (k === 'act') this.act = a | 0;
    else if (k === 'sty') this.lose(a | 0); }
  // a storey of the tower goes, and the hat with the first of them
  lose(n, now = false) { if (this.club || n >= this.sty) return; const at = this.tow.localToWorld(V3(0, n * G_.TOW.h + 300, 0)), w = this.tow.getWorldQuaternion(new THREE.Quaternion()); for (let k = n; k < 3; k++) this.st[k].visible = false; if (this.hat) { this.hat = false; this.hatG.visible = false; if (!now) { const o = this.hatG.clone(); o.visible = true; o.position.copy(this.hatG.getWorldPosition(V3())); o.quaternion.copy(w); o.rotation.order = 'YXZ'; const v = this.dir(rnd(-300, 300), 420, 560); let fl = false; this.bit(3.2, o, (q, dt) => { if (fl) return; v.y -= 2300 * dt; o.position.addScaledVector(v, dt); o.rotateX(dt * 1.6); if (o.position.y < 120) { fl = true; o.visible = false; const [x, y] = this.loc(o.position); this.thud(x, y, 330, [0.62, 0.24, 0.18], 1); for (let i = 0; i < 26; i++) this.chips(this.w(x, y, 120), 1, [[0.7, 0.23, 0.17], [0.61, 0.18, 0.14], [0.94, 0.9, 0.8]], 900, 46); } }); } }
    this.sty = n; this.rim.forEach((m, k) => { m.visible = k === n; }); if (now) return; this.rubble(at, 14, 1200, 460); this.g.fx.dust(at, STONEC, 430); this.g.audio.playAt('S_Explosion', at, 1.4, 0.4); this.g.shakeAt(this.g.player.pos, 900); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.1); this.roar(0.8, 0.95); }
  extra() { return [0, this.sty, this.club ? 1 : 0, Math.round(this.B.x), Math.round(this.B.y), Math.round(this.B.a * 100)]; }
  extraSync(d) { if (!Array.isArray(d)) return; if ((d[1] | 0) < this.sty && !this.stones.length) this.lose(Math.max(1, d[1] | 0), true); if (+d[2] && !this.club && !this.has('m_tear')) this.arm_(); if (!this.mv.length && this.ph !== PH.rise && Math.hypot(this.B.x - d[3], this.B.y - d[4]) > 60) { this.B.x = +d[3]; this.B.y = +d[4]; this.B.a = d[5] / 100; this.feet.forEach((F, i) => { [F.x, F.y] = this.home(i); F.a = this.B.a; }); } }
  rimSpot(r = COURT.R - 350) { for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, p = this.g.findFreeLocationNear(this.w(Math.cos(a) * r, Math.sin(a) * r, 0), 0, 300); if (p) return p.add(V3(0, 90, 0)); } return null; }
  run(dt) {
    const g = this.g, E = this.bossE(); if (!E) { if (this.ph !== PH.dead && this.ph !== PH.rise) this.go(PH.dead); return; }
    if (E.dead) { if (this.ph !== PH.dead) { this.clearAdds(); this.go(PH.dead); } return; } this.hp = E.health / E.maxHealth;
    for (const Z of g.enemies) { if (Z.dead || Z.raidHeart || Z.isBoss) continue; const [x, y] = this.loc(Z.pos); if (Math.hypot(x, y) > COURT.R + 120) { const a = Math.random() * TAU, r = 900 + Math.random() * 2300; Z.pos.copy(this.w(Math.cos(a) * r, Math.sin(a) * r, Z.half + 20)); Z.vel.set(0, 0, 0); } }
    if (this.ph === PH.rise) { if (this.t > 7.6) { this.go(PH.fight); this.cd = 0.3; this.hint('maw', 'SHOOT INTO ITS MOUTH', 6, 1); } return; }
    if (this.ph === PH.fight) {
      const due = this.hp < 0.5 ? 1 : this.hp < 0.83 ? 2 : 3; this.crewT -= dt; if (!this.club && due < this.sty && this.crewT <= 0) { this.crewT = 6; this.tell('crew', due); }
      if (this.mv.length) return;
      const act = this.hp > 0.66 ? 1 : this.hp > 0.33 ? 2 : 3; if (act > this.act) { this.tell('act', act); this.cast(act === 3 ? 'm_tear' : 'm_scream'); this.cd = 0.3; return; }
      this.cd -= dt; if (this.cd <= 0) this.next(); return; }
  }
  // it turns, or shifts, where it stands: first one foot and then the other. to: where the body will be when it has
  shuffle(M, to, t0, t1, first = 0) { const f0 = (M.d.f0 ||= this.feet.map((F) => ({ x: F.x, y: F.y, a: F.a }))), h = (t1 - t0) / 2; [first, 1 - first].forEach((i, k) => { const F = this.feet[i], q = ss(seg(M.t, t0 + k * h, t0 + (k + 1) * h)), [x, y] = this.home(i, to), far = Math.hypot(x - f0[i].x, y - f0[i].y) / Z; F.x = lerp(f0[i].x, x, q); F.y = lerp(f0[i].y, y, q); F.a = f0[i].a + norm(to.a - f0[i].a) * q; F.z = far > 40 ? Math.sin(q * Math.PI) * Math.min(300, 90 + far * 0.4) : 0; F.p = 0; }); }
  // both feet on the ground, wherever they had got to
  settle() { for (const F of this.feet) { F.z = 0; F.p = 0; } }
  // what next: by how far off somebody is and which way. If it cannot reach them it goes to them, or at them
  next() {
    const P = this.pick(); if (!P) { this.cd = 1; return; } const act = this.act, B = this.B, [x, y] = this.lead(P, 0.35), [lx, lz] = this.rel(x, y), d = Math.hypot(lx, lz), an = Math.atan2(lx, lz), free = [0, 1].filter((i) => !(this.club && i === 1)), R = Math.random, r = Math.round, W = []; this.n++; this.cd = GAP[act - 1]; const H = this.hist || (this.hist = []), add = (k, w) => { if (w > 0) W.push([k, k === 'walk' ? w * (H[0] === k ? 0.3 : 1) : w * (H[0] === k ? 0.04 : H[1] === k ? 0.3 : H[2] === k ? 0.6 : 1)]); };
    // (NOTES 495) out of its reach there is plenty it can do as well; and whatever has brought it to you is followed by a blow at once. It runs across the court only now and then
    const fr = Math.abs(an) < 0.95, two = free.length > 1, now = this.g.time, by = this.near && d < 2700; this.near = false; if (!by) { add('walk', fr && d < 2500 ? 0.2 : fr ? 0.9 : 1.6); if (d > 1500 && this.n > 2 && !(this.chAt > now)) add('charge', 0.9); if (d > 1700 && !(this.lpAt > now)) add('leap', fr ? 2.2 : 3.0); if (d > 1500 && !this.club && this.sty > 0 && fr) add('guns', 2.4); }
    if (fr && two) add('clap', d > 950 && d < 2350 ? 2.6 : 0);
    if (fr && free.length) { add('fist', d > 1050 && d < 2650 ? 3.4 : 0); add('sweep', d > 700 && d < 2500 && this.n > 1 ? 1.9 : 0); } if (fr && !by) add('throw', free.length && d > 1700 ? 1.6 : 0); add('bite', Math.abs(an) < 0.7 && d > 800 && d < 1950 ? 1.6 : 0); add('stomp', d < 1650 ? 3.2 : d < 2100 ? 1 : 0); add('spew', Math.abs(an) < 1.4 && d > 950 && d < 4200 && this.n > 3 ? 1.6 : 0); if (!by) add('rain', act > 1 ? 1.2 : this.n > 4 ? 0.7 : 0); if (this.club) { add('club', d > 700 && d < 3000 ? 3 : 0); add('whirl', d < 3000 ? 2.2 : 0); }
    let k = 'walk', s = R() * W.reduce((a, q) => a + q[1], 0); for (const [n, w] of W) if ((s -= w) <= 0) { k = n; break; } if (this.re && d > 1250) k = 'charge'; this.re = k === 'charge' && !this.re && act > 1 && R() < 0.6;   /* (NOTES 547) later on it may turn round and come straight back */ H.unshift(k); H.length = Math.min(H.length, 3); const hold = HOLD[act - 1]; if (k === 'charge' || k === 'leap' || k === 'walk') { this.near = true; this.cd = 0.06; }
    if (k === 'fist') { const i = free.length > 1 ? (lx > 0 ? 1 : 0) : free[0], [tx, ty] = this.reach(x, y); this.cast('m_fist', [i, r(tx), r(ty), hold]); if (free.length > 1 && (act > 1 || R() < 0.55)) this.later(0.6, () => { const Q = this.pick(); if (!Q || this.ph !== PH.fight) return; const [qx, qy] = this.lead(Q, 0.4), l = this.rel(qx, qy); if (Math.abs(Math.atan2(l[0], l[1])) > 1.1) return; const [ux, uy] = this.reach(qx, qy); this.cast('m_fist', [1 - i, r(ux), r(uy), hold]); }); }
    else if (k === 'sweep') this.cast('m_sweep', [free.length > 1 ? (R() < 0.5 ? 0 : 1) : free[0]]);
    else if (k === 'throw') { const i = free[Math.floor(R() * free.length)]; this.cast('m_throw', [i, r(x), r(y)]); this.later(1.03 / TEMPO[act - 1], () => { if (this.ph !== PH.fight || !this.has('m_throw')) return; const p = this.spread(2 + act); if (p.length) this.cast('m_lumps', [i, ...p]); }); }
    else if (k === 'bite') { const q = clamp(d, 950, 1700) / d; this.cast('m_bite', [r(B.x + (x - B.x) * q), r(B.y + (y - B.y) * q)]); }
    else if (k === 'stomp') { const i = lx > 0 ? 1 : 0, m = Math.min(d, 1180), q = m / (d || 1), sx = B.x + (x - B.x) * q, sy = B.y + (y - B.y) * q; this.cast('m_stomp', [i, r(sx), r(sy), hold]); }
    else if (k === 'clap') { const q = clamp(d, 1000, 2300) / d; this.cast('m_clap', [r(B.x + (x - B.x) * q), r(B.y + (y - B.y) * q)]); }
    else if (k === 'leap') { const [u, v] = this.lead(P, 0.85), m = Math.hypot(u, v), q = m > 2950 ? 2950 / m : 1; this.lpAt = now + (act > 1 ? 9 : 12); this.cast('m_leap', [r(u * q), r(v * q), Math.round(Math.atan2(u * q - B.x, v * q - B.y) * 1000) / 1000]); }
    else if (k === 'guns') { const n = 4 + act + (this.g.net.active ? 1 : 0), line = R() < 0.4, gap = line ? 0.13 : 0.34, e = R() < 0.5 ? 1 : -1; let c = null; this.cast('m_guns', [n, gap]); for (let i = 0; i < n; i++) this.later(0.42 + i * gap, () => { const Q = this.pick(); if (!Q || this.ph !== PH.fight || !this.has('m_guns')) return; let u, v; if (line) { if (!c) c = [...this.lead(Q, 0.85), Math.atan2(Q.pos.x - this.c[0] - B.x, Q.pos.z - this.c[1] - B.y)]; const o = e * (i - (n - 1) / 2) * 350; u = c[0] + Math.cos(c[2]) * o; v = c[1] - Math.sin(c[2]) * o; } else { [u, v] = this.lead(Q, i % 2 ? 0.55 : 0.98 / TEMPO[act - 1]); u += rnd(-70, 70); v += rnd(-70, 70); } if (walkable(u, v)) this.cast('m_ball', [r(u), r(v), i]); }); }
    else if (k === 'charge') { this.chAt = now + 17; const [cx, cy] = this.lead(P, (RUN[0] + Math.min(0.75, d * Z / RUN[1])) * 0.8 / TEMPO[act - 1]), a = Math.atan2(cx - B.x, cy - B.y), ex = Math.sin(a), ey = Math.cos(a), b = B.x * ex + B.y * ey, c = B.x * B.x + B.y * B.y - COURT.walk ** 2, T = Math.max(300, -b + Math.sqrt(Math.max(0, b * b - c))), wall = T > 700; this.cast('m_charge', [Math.round(a * 1000) / 1000, r(B.x + ex * T), r(B.y + ey * T), wall ? 1 : 0]); }
    else if (k === 'spew') this.cast('m_spew', [Math.round(Math.atan2(x - B.x, y - B.y) * 1000) / 1000, R() < 0.5 ? 1 : -1]);
    else if (k === 'rain') { const p = this.rainAt(6 + act * 2, walkable); if (p.length) this.cast('m_rain', p); }
    else if (k === 'club') this.cast('m_club', [Math.round(Math.atan2(x - B.x, y - B.y) * 1000) / 1000]); else if (k === 'whirl') this.cast('m_whirl', [R() < 0.5 ? 1 : -1]);
    else { const a = Math.atan2(x - B.x, y - B.y), go = Math.max(0, d - 1500) * Z, q = Math.min(go, 2600); let tx = B.x + Math.sin(a) * q, ty = B.y + Math.cos(a) * q; const m = Math.hypot(tx, ty); if (m > COURT.walk) { tx *= COURT.walk / m; ty *= COURT.walk / m; } const fa = Math.atan2(x - tx, y - ty), n = clamp(Math.ceil(Math.hypot(tx - B.x, ty - B.y) / (960 * Z)) + (Math.abs(norm(fa - B.a)) > 0.5 ? 1 : 0) + (Math.abs(norm(fa - B.a)) > 1.6 ? 1 : 0), 2, 7); this.cast('m_walk', [r(B.x), r(B.y), Math.round(B.a * 1000) / 1000, r(tx), r(ty), Math.round(fa * 1000) / 1000, n, act > 1 ? 0.38 : 0.42]); }
  }
  // the nearest a fist can come down to (x, y)
  reach(x, y) { const [lx, lz] = this.rel(x, y), d = Math.hypot(lx, lz) || 1, k = clamp(d, 1150, 2350) / d, [u, v] = this.loc(this.at(lx * k, 0, lz * k)); return [u, v]; }
  // its end: it goes down on its hands, and then all the root in it lets go, and the hill has it back. The gatehouse stays where it fell
  dying(dt, time) { const t = this.t, L = this.L; void time; L.hz = 0.9; L.y = 0; L.jaw = t < 1.4 ? 1.1 : 0.35; L.f = t < 1.3 ? -0.3 : 0.3; L.s = 0; L.hip = t < 1.3 ? 0 : -100; L.hx = t < 1.3 ? -0.4 : 0.3; this.look.copy(this.at(0, 200, 2600)); this.won = true;
    if (t < 1.3) for (const A of this.arms) A.want = { p: this.at(A.e * 2250, 2700 + 50 * Math.sin(t * 45), 300), d: this.dir(A.e * 0.7, 0.7, 0), n: this.dir(0, 0.2, 1), rate: 8 };
    if (t > 2.3 && !this.d1) { this.d1 = true; const [x, y] = this.loc(this.at(0, 0, 900)); this.thud(x, y, 760, STONEC, 2); this.rubble(this.at(0, 1400, 900), 16, 1200, 700); this.clubG.visible = false; }
    if (t > 3.1) { const s = ein(seg(t, 3.1, 7), 1.5); this.sink = 2900 * s; if (t < 6.6 && Math.random() < dt * 16) { const a = Math.random() * TAU, q = rnd(140, 700), [bx, by] = this.loc(this.at(0, 0, 500)); this.g.fx.dust(this.w(bx + Math.cos(a) * q, by + Math.sin(a) * q, 30), EARTH, 200); this.g.shakeAt(this.g.player.pos, 200); }
      if (!this.d2) { this.d2 = true; const o = new THREE.Group(); this.head.updateWorldMatrix(true, false); this.head.matrixWorld.decompose(o.position, o.quaternion, o.scale); this.root.add(o); for (const c of [...this.head.children]) o.add(c); this.fallen = { o, p: o.position.clone(), q: o.quaternion.clone() }; }
      { const F = this.fallen, u = ss(seg(t, 3.1, 4.0)), [x, y] = this.loc(F.p), to = this.w(x, y, 395 * Z), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, this.B.a + 0.2, 0.07)); F.o.position.copy(F.p).lerp(to, ein(u, 1.6)); F.o.quaternion.copy(F.q).slerp(q, u); if (u >= 1 && !this.d3) { this.d3 = true; this.thud(x, y, 380, STONEC, 1.1); } } } }
}
const WHIRL = [430, 1520];   // the tower swung round: from where to where it hurts
const SPEW = [380, 2050];   // from where to where the coals run
const LUMP = 0.6;   // the piece of the court it throws
const RUN = [0.8, 2900], LAND = (i) => 0.8 + i * 0.11;   // (NOTES 547) its charge: how long the warning (it was 1.05), how fast (it was 2000); when each rock lands after it has let go
const setTimeoutSafe = (F, t, fn) => F.bit(t, null, (b) => { if (b.t >= t - 0.001 && !b.go) { b.go = true; fn(); } });
// what is left of the root it was torn out by: the handle of the club
const G_shapeRoot = shape((G) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.tube([[Math.cos(a) * 60, Math.sin(a) * 60, -520], [Math.cos(a + 0.6) * 120, Math.sin(a + 0.6) * 120, -200], [Math.cos(a + 1.2) * 130, Math.sin(a + 1.2) * 130, 120], [Math.cos(a + 1.8) * 260, Math.sin(a + 1.8) * 260, 420], [Math.cos(a + 2.1) * 560, Math.sin(a + 2.1) * 560, 640], [Math.cos(a + 2.3) * 640, Math.sin(a + 2.3) * 640, 860]], (t) => 92 * (1 - t * 0.55), (t, u) => (Math.sin(u * 3 + t * 15) > 0.2 ? C.CC.rootL : C.CC.root), { S: 7, M: 20 }); } });

