// (NOTES 448) The bosses made for the chapters. The older ones share one kit of moves and one way of moving their limbs; these have
// their own. An Actor holds a boss's body: a few numbers (how the trunk is bent, where each hand is and what it holds) that go from key
// to key as a move plays, with the arms worked out from where the hands are. OWN holds what the same moves do to you.
//   E.act = { n, t }: the move being played and how far in. The host sets it; teammates are told (net.js) and play it from there.
// Lengths are the sculpt's own centimetres (tools/blender/b_*.py), in the body's frame: x its right... (x > 0 is the key hand), y up,
// z forward. Angles in degrees: yaw turns, pitch tips forward, roll leans.
import * as THREE from 'three';
import { DATA, frandRange, lin } from './data.js';

const D2R = Math.PI / 180, V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const flat = (v) => { const d = Math.hypot(v.x, v.z) || 1; return V3(v.x / d, 0, v.z / d); };
const EASE = { s: (t) => t * t * (3 - 2 * t), i: (t) => t * t * t, o: (t) => 1 - (1 - t) ** 3, l: (t) => t, b: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };

// ================================================================== poses
// one pose: tr trunk [pitch, yaw, roll], hd head [pitch, yaw, roll], dr the gate [x, y, z, yaw, pitch, roll], ky the key (the same, at the
// fist, its length along z), rt [the whole body's pitch, forward]. A key that leaves one out goes to where it would be standing still.
const CH = ['tr', 'hd', 'dr', 'ky', 'rt'];
const GK = {
  // the gate held square in front, the key low and ready
  guard: [[0, {}]],
  enter: [[0, { tr: [18, 0, 0], dr: [-4, 100, 84, 0, 8, 0], ky: [66, 96, 50, -14, 34, 0], hd: [-10, 0, 0] }], [1.5, { tr: [14, 0, 0], dr: [-4, 100, 84, 0, 6, 0] }], [2.0, { tr: [-16, -14, 0], hd: [-22, 0, 0], dr: [-74, 104, 40, -60, -6, 0], ky: [96, 150, 20, 30, -58, 0] }, 'o'], [3.0, { tr: [-18, 14, 0], hd: [-26, 8, 0], dr: [-76, 108, 38, -62, -8, 0], ky: [98, 158, 16, 34, -66, 0] }], [3.5, {}, 's']],
  smash: [[0, {}], [0.62, { tr: [-20, 16, -5], hd: [8, -10, 0], dr: [-70, 98, 40, -58, 0, 0], ky: [58, 232, -10, 0, -122, 0], rt: [-3, -6] }, 'o'], [0.82, { tr: [-24, 18, -6], hd: [10, -12, 0], dr: [-72, 98, 38, -60, 0, 0], ky: [58, 238, -18, 0, -134, 0], rt: [-4, -10] }], [0.95, { tr: [40, -12, 6], hd: [-24, 6, 0], dr: [-76, 92, 30, -66, 0, 0], ky: [38, 92, 78, -4, 26, 0], rt: [9, 16] }, 'i'], [1.05, { tr: [37, -11, 6], hd: [-22, 6, 0], dr: [-76, 92, 30, -66, 0, 0], ky: [38, 96, 78, -4, 22, 0], rt: [8, 14] }], [1.75, { tr: [34, -9, 5], hd: [-20, 4, 0], dr: [-76, 90, 30, -64, 0, 0], ky: [40, 94, 76, -4, 24, 0], rt: [7, 12] }], [2.3, {}]],
  sweep: [[0, {}], [0.55, { tr: [6, 50, 4], hd: [0, -40, 0], dr: [-62, 104, 46, -40, 0, 0], ky: [104, 112, -18, 128, 10, 0], rt: [2, -4] }, 'o'], [0.72, { tr: [6, 56, 4], hd: [0, -46, 0], dr: [-62, 104, 44, -42, 0, 0], ky: [102, 112, -26, 136, 10, 0], rt: [2, -6] }], [0.9, { tr: [20, 0, 0], hd: [-8, 0, 0], dr: [-78, 100, 22, -76, 0, 0], ky: [54, 92, 84, 8, 16, 0], rt: [5, 12] }, 'i'], [1.02, { tr: [18, -50, -4], hd: [-6, 36, 0], dr: [-86, 100, 2, -96, 0, 0], ky: [-8, 100, 88, -84, 12, 0], rt: [4, 10] }, 'l'], [1.35, { tr: [14, -58, -4], hd: [-4, 42, 0], dr: [-86, 100, 0, -98, 0, 0], ky: [-14, 104, 84, -96, 10, 0], rt: [3, 8] }, 'o'], [1.9, {}]],
  rush0: [[0, {}], [0.4, { tr: [22, 0, 0], hd: [-16, 0, 0], dr: [-2, 96, 66, 0, 4, 0], ky: [78, 104, -20, 26, 28, 0], rt: [-4, -22] }, 'o'], [0.8, { tr: [30, 0, 0], hd: [-20, 0, 0], dr: [-2, 94, 60, 0, 6, 0], ky: [80, 104, -26, 30, 30, 0], rt: [-5, -30] }]],
  rush: [[0, { tr: [30, 0, 0], hd: [-20, 0, 0], dr: [-2, 100, 82, 0, -14, 0], ky: [80, 104, -26, 30, 30, 0], rt: [14, 8] }]],
  bump: [[0, { tr: [44, 0, 0], hd: [-30, 0, 0], dr: [-2, 112, 92, 0, -18, 0], ky: [70, 130, 30, 40, -30, 0], rt: [12, 16] }], [0.35, { tr: [12, 0, 0], dr: [-2, 116, 90, 0, -24, 0] }, 'o'], [0.8, {}]],
  stuck: [[0, { tr: [36, 0, 0], hd: [6, 0, 0], dr: [-52, 84, 72, -34, 10, 16], ky: [60, 70, 56, -10, 40, 0], rt: [8, 10] }], [0.4, { tr: [40, 6, 6], hd: [16, 0, 8], dr: [-60, 78, 66, -46, 14, 24], ky: [62, 66, 52, -6, 46, 0], rt: [6, 4] }, 'o'], [99, { tr: [40, 6, 6], hd: [16, 0, 8], dr: [-60, 78, 66, -46, 14, 24], ky: [62, 66, 52, -6, 46, 0], rt: [6, 4] }]],
  knock: [[0, {}], ...[0.28, 0.62, 0.96].flatMap((t) => [[t, { tr: [-4, 22, 0], hd: [-6, -10, 0], dr: [-16, 104, 80, 14, 0, 0], ky: [92, 128, 48, -26, -10, 0] }, 'o'], [t + 0.12, { tr: [6, -8, 0], hd: [-6, 0, 0], dr: [-18, 104, 82, 10, 3, 0], ky: [66, 122, 74, -72, -4, 0] }, 'i']]), [1.5, { tr: [-20, 0, 0], hd: [-26, 0, 0], dr: [-60, 112, 56, -40, -6, 0], ky: [90, 170, 40, 20, -70, 0] }, 'o'], [2.1, {}]],
  heave: [[0, {}], [0.45, { tr: [40, -8, 0], hd: [-22, 0, 0], dr: [-74, 94, 34, -60, 0, 0], ky: [40, 78, 74, -4, 50, 0], rt: [6, 6] }, 's'], [0.75, { tr: [46, -8, 0], hd: [-24, 0, 0], dr: [-74, 92, 34, -60, 0, 0], ky: [40, 74, 72, -4, 58, 0], rt: [6, 2] }], [0.98, { tr: [-22, 10, 0], hd: [-10, 0, 0], dr: [-76, 108, 30, -64, 0, 0], ky: [58, 196, 58, 0, -66, 0], rt: [-6, 0] }, 'b'], [1.5, { tr: [-14, 8, 0], hd: [-8, 0, 0], dr: [-74, 106, 34, -60, 0, 0], ky: [60, 186, 56, 0, -58, 0], rt: [-3, 0] }], [2.0, {}]],
  roar: [[0, { tr: [26, 0, 0], hd: [10, 0, 0], dr: [-30, 92, 70, -10, 0, 0], ky: [64, 90, 50, 0, 30, 0], rt: [4, 0] }], [0.45, { tr: [-22, 0, 0], hd: [-30, 0, 0], dr: [-84, 122, 30, -72, -10, 0], ky: [104, 168, 22, 50, -50, 0], rt: [-6, 0] }, 'b'], [1.2, { tr: [-20, 0, 0], hd: [-28, 0, 0], dr: [-86, 124, 28, -74, -10, 0], ky: [106, 172, 20, 54, -54, 0], rt: [-6, 0] }], [1.6, {}]],
};
const ACTS = { B_Gatekeeper: GK };
const STAND = { B_Gatekeeper: { tr: [3, 0, 0], hd: [0, 0, 0], dr: [-14, 99, 78, 4, 0, 0], ky: [76, 88, 24, -8, 14, 0], rt: [0, 0] } };
// with no gate left to hold, the off hand has nothing to do but swing: where the fist goes instead
const FIST = [-80, 98, 22];

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _a = V3(), _b = V3(), _c = V3(), _x = V3(), _n = V3(), _T = new THREE.Matrix4();
export class Actor {
  constructor(B) { this.B = B; this.A = ACTS[B.creature]; this.S = STAND[B.creature]; this.cur = {}; for (const c of CH) this.cur[c] = this.S[c].slice(); this.from = null; this.n = ''; this.t = 0; this.turn = 0.3; this.mix = 1; this.shake = 0; this.M = { tr: new THREE.Matrix4(), dr: new THREE.Matrix4(), ky: new THREE.Matrix4(), ArmFront: [new THREE.Matrix4(), 0], ArmBack: [new THREE.Matrix4(), 0] }; this.hold = 1;
    const R = (r) => { const P = B.parts.find((p) => p.role === r); return P ? V3(P.rest[0], P.rest[1], P.rz || 0) : V3(); }; this.R = { Body: R('Body'), Head: R('Head'), ArmFront: R('ArmFront'), ArmBack: R('ArmBack'), Key: R('Key'), Plate: R('Plate0') }; }
  set(act) { const n = act ? act.n : ''; if (n !== this.n) { this.from = {}; for (const c of CH) this.from[c] = this.cur[c].slice(); this.mix = 0; this.n = n; } this.t = act ? act.t : 0; }
  // the pose at rest, breathing and walking
  base(c, B) {
    const S = this.S[c].slice(), T = B.time || 0, st = Math.min(1.1, B.stride || 0), sw = Math.sin(B.walk), cw = Math.cos(B.walk), br = Math.sin(T * 1.5);
    if (c === 'tr') { S[0] += br * 1.2 + Math.abs(cw) * 3 * st; S[1] += -sw * 7 * st; S[2] += cw * 3.4 * st; } else if (c === 'hd') { S[0] += -br * 1.4 - Math.abs(cw) * 2 * st; S[1] += sw * 6 * st + Math.sin(T * 0.6) * 5 * (1 - st); S[2] += -cw * 2.5 * st; }
    else if (c === 'dr') { S[1] += br * 1.1 + Math.abs(sw) * 3 * st; S[5] += cw * 2.2 * st; } else if (c === 'ky') { S[1] += br * 1.3; S[2] += -sw * 12 * st; S[4] += -sw * 9 * st + br * 1.5; }
    return S;
  }
  sample(c, B) {
    const K = this.A[this.n]; if (!K) return this.base(c, B); const t = this.t, at = (k) => (k[1][c] ? k[1][c] : this.base(c, B)); let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1]; if (!q) return at(p).slice();
    const u = EASE[q[2] || 's'](clamp((t - p[0]) / Math.max(0.001, q[0] - p[0]), 0, 1)), a = at(p), b = at(q); return a.map((v, j) => v + (b[j] - v) * u);
  }
  tick(dt) {
    const B = this.B; this.mix = Math.min(1, this.mix + dt / 0.16); const k = EASE.s(this.mix); for (const c of CH) { const s = this.sample(c, B); if (this.from && k < 1) for (let j = 0; j < s.length; j++) s[j] = lerp(this.from[c][j], s[j], k); this.cur[c] = s; }
    const h = Math.max(0, B.hurtT || 0); this.cur.tr[0] -= h * 5; this.cur.hd[0] -= h * 9; this.ready = false; const bare = B.plates === 0 ? 1 : 0; this.hold += ((bare ? 0 : 1) - this.hold) * Math.min(1, dt * 4);
  }
  // everything's place, from the pose
  solve() {
    if (this.ready) return; this.ready = true; const C = this.cur, M = this.M, H = this.R.Body, rot = (o, p, y, r) => o.makeRotationFromEuler(_e.set(p * D2R, y * D2R, r * D2R, 'YXZ'));
    rot(M.tr, C.tr[0], C.tr[1], C.tr[2]); M.tr.setPosition(_a.copy(H).sub(_b.copy(H).applyMatrix4(M.tr)));
    for (const [k, c] of [['dr', C.dr], ['ky', C.ky]]) { rot(M[k], c[4], c[3], c[5]); M[k].setPosition(c[0], c[1], c[2]); }
    // the off hand: on the grip behind the gate, or free
    _c.set(-8, 4, -20).applyMatrix4(M.dr); if (this.hold < 1) { const w = Math.sin(this.B.walk) * Math.min(1, this.B.stride || 0); _c.lerp(_b.set(FIST[0] - Math.max(0, -this.cur.tr[0]) * 0.6, FIST[1] + Math.max(0, -this.cur.tr[0]) * 2.4, FIST[2] + w * 26 + this.cur.tr[0] * 0.8), 1 - this.hold); }
    this.reach('ArmBack', _c, -1); this.reach('ArmFront', _c.setFromMatrixPosition(M.ky), 1);
  }
  // shoulder to hand: how far the elbow is bent and which way the whole arm points, the elbow out and behind
  reach(role, to, s) {
    const S = this.R[role], a = 48, b = 66, D = _a.copy(to).sub(S), d = clamp(D.length(), 24, a + b - 1.5), f = -Math.acos(clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1)); D.normalize();
    const w = _b.set(0, -a - b * Math.cos(f), -b * Math.sin(f)).normalize(), n = _n.crossVectors(_x.set(1, 0, 0), w); _m.makeBasis(_x, w, n).transpose();
    const pole = _q0.set(s * 0.75, -0.35, -0.8), nn = pole.addScaledVector(D, -pole.dot(D)).normalize(), xx = _x.crossVectors(D, nn); const O = this.M[role]; O[0].makeBasis(xx, D, nn).multiply(_m); O[0].setPosition(S); O[1] = f;
  }
  // the place of one part, in the body's frame. False: it moves as every creature's does (the legs)
  matrix(P, out) {
    const r = P.role; if (r === 'LegFront' || r === 'LegBack') return false; this.solve(); const M = this.M;
    if (r === 'Body') { out.copy(M.tr).multiply(_T.makeTranslation(this.R.Body.x, this.R.Body.y, this.R.Body.z)); }
    else if (r === 'Head') { const C = this.cur.hd, H = this.R.Head; out.copy(M.tr).multiply(_T.makeRotationFromEuler(_e.set(C[0] * D2R, C[1] * D2R, C[2] * D2R, 'YXZ')).setPosition(H)); }
    else if (r === 'Key') out.copy(M.tr).multiply(M.ky); else if (r.startsWith('Plate')) out.copy(M.tr).multiply(M.dr); else if (M[r]) out.copy(M.tr).multiply(M[r][0]); else return false;
    out.multiply(_T.makeTranslation(P.off[0], P.off[1], 0)); return true;
  }
  flex(P) { if (P.role === 'ArmFront' || P.role === 'ArmBack') { this.solve(); return this.M[P.role][1]; } return undefined; }
}
const _q0 = V3();
export const actorFor = (B) => (ACTS[B.creature] ? new Actor(B) : null);

// ================================================================== the fight
const ground = (E, at) => { const G = E.game, z = G.zoneZ(at.x, at.z); return V3(at.x, z, at.z); };
const facing = (E) => { const y = E.puppet && E.puppet.yaw3 !== undefined ? E.puppet.yaw3 : E.yaw; return V3(Math.sin(y), 0, Math.cos(y)); };
const say = (E, text, col = [1, 0.85, 0.4]) => E.game.hud.floater(E.pos.clone().add(V3(0, E.half * 0.7, 0)), text, col, 1.5);
const near = (E) => [E.game.player, ...E.game.net.ghosts.values()].filter((T) => !T.dead);
// a place where a blow is going to land: 1 as the look, stone and dust instead of fire
const blow = (E, at, r, delay, k, col, gid = 0) => { const H = E.game.hazards.marker(ground(E, at), E.attackDamage * k, r, delay, col, 1); if (H) { H.label = E.boss.name; if (gid) H.gid = gid; } };
const AMBER = [1, 0.62, 0.22];
let GID = 7e5;

export const OWN = {
  // ---- the Gatekeeper
  KeySmash(E, dt, C, S) {
    const T = E.bossT, G = E.game; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.act = { n: 'smash', t }; E.stop();
    if (!S.on) { S.on = true; S.d = flat(C.To); const gid = ++GID; blow(E, E.pos.clone().addScaledVector(S.d, 330), 190, 0.93, 1.15, AMBER, gid); blow(E, E.pos.clone().addScaledVector(S.d, 590), 165, 1.0, 1.0, AMBER, gid); if ((E.phase || 1) > 2) blow(E, E.pos.clone().addScaledVector(S.d, 830), 150, 1.08, 0.9, AMBER, gid); E.aimAt = E.pos.clone().addScaledVector(S.d, 1000); G.audio.playAt('S_Attack', E.pos, 1, 0.5); }
    if (!S.hit && t > 0.94) { S.hit = true; const p = E.pos.clone().addScaledVector(S.d, 380); G.audio.playAt('S_Slam', p, 1.2, 0.55); G.audio.playAt('S_HitWall', p, 1, 0.5); G.shakeAt(p, 900); }
    if ((E.phase || 1) > 2 && !S.n && t > 1.3) { S.n = 1; S.st = T; S.on = S.hit = false; S.d = null; E.aimAt = null; return; }   // the last act: up again and down a second time
    if (t > 2.2) C.done();
  },
  KeySweep(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'sweep', t: T }; E.stop();
    if (!S.on) { S.on = true; S.d = flat(C.To); const a0 = Math.atan2(S.d.x, S.d.z), gid = ++GID; for (let i = 0; i < 7; i++) { const a = a0 + (1.15 - i * 0.383), at = E.pos.clone().add(V3(Math.sin(a) * 350, 0, Math.cos(a) * 350)); blow(E, at, 150, 0.8 + i * 0.035, 0.95, AMBER, gid); } E.aimAt = E.pos.clone().addScaledVector(S.d, 1000); G.audio.playAt('S_Attack', E.pos, 1, 0.65); }
    if (!S.hit && T > 0.86) { S.hit = true; G.audio.playAt('S_Dash', E.pos, 1.2, 0.5); G.shakeAt(E.pos, 420); }
    if (T > 1.85) C.done();
  },
  // it puts the gate in front of it and runs at you. Let it go past, or into a wall
  GateRush(E, dt, C, S) {
    const T = E.bossT, G = E.game;
    if (!S.go) { E.stop(); E.act = { n: 'rush0', t: T }; if (!S.say) { S.say = true; G.audio.playAt('S_BossRoar', E.pos, 1, 1.1); } S.d = flat(C.To); E.aimAt = null; if (T > 0.85) { S.go = T; S.last = E.pos.clone(); S.lt = 0; S.hits = new Set(); } return; }
    const t = T - S.go; E.act = { n: 'rush', t }; { const a = Math.atan2(S.d.x, S.d.z), w = Math.atan2(C.To.x, C.To.z); let q = w - a; q = Math.atan2(Math.sin(q), Math.cos(q)); const k = clamp(q, -0.55 * dt, 0.55 * dt); S.d = V3(Math.sin(a + k), 0, Math.cos(a + k)); }
    E.aimAt = E.pos.clone().addScaledVector(S.d, 1000); E.moveToward(S.d, 1); { const v = 1420 * clamp(0.25 + t / 0.3, 0, 1); E.bossMoveOverride = v; E.vel.x = S.d.x * v; E.vel.z = S.d.z * v; } S.lt += dt; if (Math.random() < dt * 26) G.fx.dust(E.feet(), [0.6, 0.52, 0.42], 90);
    for (const P of near(E)) { if (S.hits.has(P)) continue; const dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, f = dx * S.d.x + dz * S.d.z, r = Math.abs(dx * S.d.z - dz * S.d.x); if (f > -60 && f < 250 && r < 175 && P.pos.y < E.pos.y + E.half) { S.hits.add(P); P.receiveDamage(E.attackDamage * 1.35, E, true); if (P.applyKnockback) P.applyKnockback(S.d.clone().multiplyScalar(1250).add(V3(0, 520, 0))); G.audio.playAt('S_Slam', P.pos, 1, 0.8); } }
    if (S.lt > 0.14) { S.lt = 0; const m = E.pos.distanceTo(S.last); S.last.copy(E.pos); if (m < 70 && t > 0.45) S.wall = true; }
    if (S.wall || t > 1.75) { E.bossMoveOverride = 0; E.stop(); if (S.wall) { G.shakeAt(E.pos, 1100); G.audio.playAt('S_Slam', E.pos, 1.2, 0.5); G.audio.playAt('S_HitWall', E.pos, 1.1, 0.45); G.fx.dust(E.pos.clone().addScaledVector(S.d, 160), [0.66, 0.6, 0.5], 330); doorHurt(E, E.maxHealth * 0.07); }
      if (S.wall || !S.hits.size) { E.exposedT = S.wall ? 3.6 : 2.4; say(E, S.wall ? 'STUNNED' : 'OFF BALANCE'); } C.done(); }
  },
  // it beats on the gate with the key, and what is left of the guard answers
  GateKnock(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'knock', t: T }; E.stop(); const k = Math.floor((T - 0.05) / 0.34); if (k >= 1 && k <= 3 && S.k !== k) { S.k = k; G.audio.playAt('S_HitWall', E.pos, 1.3, 0.38); G.audio.playAt('S_Bell', E.pos, 0.5, 0.6); G.shakeAt(E.pos, 260); }
    if (!S.go && T > 1.3) { S.go = true; G.audio.playAt('S_BossRoar', E.pos, 1, 0.8); const n = 4 + 2 * (E.phase || 1); for (let i = 0; i < n; i++) { const at = G.findFreeLocationNear(E.pos, 260, 780); if (!at) continue; const K = G.spawnEnemy(i % 3 ? E.boss.minion : E.boss.guard ?? E.boss.minion, at.add(V3(0, 90, 0)), false, -1, 1, 0.7, 0, false); if (K) K.frenzyT = 5; } }
    if (T > 2.1) C.done();
  },
  // paving, dug up on the end of the key and thrown
  GateHeave(E, dt, C, S) {
    const T = E.bossT, G = E.game; E.act = { n: 'heave', t: T }; E.stop(); if (!S.a) { S.a = true; S.d = flat(C.To); E.aimAt = E.pos.clone().addScaledVector(S.d, 1000); }
    if (!S.dig && T > 0.45) { S.dig = true; const p = E.pos.clone().addScaledVector(S.d, 260); p.y = G.zoneZ(p.x, p.z) + 20; G.fx.dust(p, [0.62, 0.55, 0.46], 200); G.audio.playAt('S_HitWall', p, 1, 0.55); }
    if (!S.go && T > 0.9) { S.go = true; G.audio.playAt('S_Slam', E.pos, 1, 0.8); const from = E.pos.clone().addScaledVector(S.d, 230).add(V3(0, 120, 0)), n = 3 + (E.phase || 1); let i = 0; for (const P of near(E)) for (let j = 0; j < (i ? 2 : n); j++, i++) { const v = P.vel || V3(), at = ground(E, V3(P.pos.x + v.x * 0.7 + (j ? frandRange(-420, 420) : 0), 0, P.pos.z + v.z * 0.7 + (j ? frandRange(-420, 420) : 0))), fl = 1.05 + j * 0.09, vel = at.clone().sub(from).divideScalar(fl); vel.y = ((at.y - from.y) + 0.5 * 980 * 1.6 * fl * fl) / fl; G.projectiles.spawn({ hostile: true, pos: from.clone(), vel, gravity: 1.6, damage: 0, splash: 0, life: fl + 0.05, kind: 'Stone', color: lin(0.7, 0.62, 0.5), radius: 34 }); blow(E, at, 175, fl, 0.8, AMBER); } }
    if (T > 1.95) C.done();
  },
};
export const OWN_MOVES = Object.keys(OWN);
export function ownAttack(E, name, dt, C) { if (E.bossStep === 0) { E.bossStep = 1; E.sv = {}; } const f = OWN[name]; if (!f) return false; f(E, dt, C, E.sv); return true; }
// what it does next, by how far off you are
export function ownPick(E, dist) {
  const ph = E.phase || 1, L = [], add = (n, w) => { if (w > 0 && !(E.lastOwn === n && Math.random() < 0.75)) L.push([n, w]); }, kids = E.game.aliveCount ? E.game.aliveCount() : 0;
  if (E.boss.art === 'Gatekeeper') { if (dist < 620) { add('KeySmash', 3); add('KeySweep', dist < 480 ? 3 : 1); } add('GateRush', dist > 620 ? 4 : 1.2); add('GateKnock', kids < 9 ? 2 : 0); if (ph > 1) add('GateHeave', dist > 480 ? 3 : 1); }
  if (!L.length) return E.boss.attacks[0]; let r = Math.random() * L.reduce((a, q) => a + q[1], 0); for (const [n, w] of L) if ((r -= w) <= 0) return (E.lastOwn = n); return (E.lastOwn = L[0][0]);
}
// how close it wants to be
export const ownStand = (E) => (E.boss.art === 'Gatekeeper' ? 300 : 260);
// every frame, on every screen: between moves it only stands, reels or changes
export function ownTick(E, dt) {
  if (E.remote) { if (E.act) E.act.t += dt; return; }
  if (E.phaseT > 0) { if (E.act?.n !== 'roar') { E.act = { n: 'roar', t: 0 }; if (E.phase > 2) doorHurt(E, 1e12); } E.act.t += dt; E.aimAt = null; return; }
  if (E.exposedT > 0) { if (E.act?.n !== 'stuck') E.act = { n: 'stuck', t: 0 }; E.act.t += dt; E.aimAt = E.aimAt || E.pos.clone().addScaledVector(facing(E), 1000); return; }
  if (E.enterT > 0) { E.enterT -= dt; E.act = { n: 'enter', t: 3.5 - E.enterT }; return; }
  if (E.bossAttack < 0) { E.act = null; E.aimAt = null; }
}
// ---- the gate it hides behind. It takes what is shot into it, a length of it goes with every quarter, and then there is no gate
export const gateLeft = (E) => { const M = E.mx || (E.mx = { t: 0, n: 0 }); if (M.gate === undefined) { M.gate = M.gate0 = E.maxHealth * 0.3; M.plates = 4; } return M; };
export function doorHurt(E, n) {
  const G = E.game, M = gateLeft(E); if (M.plates <= 0) return; M.gate = Math.max(0, M.gate - n); const want = M.gate <= 0 ? 0 : Math.ceil(M.gate / M.gate0 * 4 - 1e-6);
  if (want < M.plates) { M.plates = want; dropPlates(E, want); say(E, want ? 'THE GATE SPLITS' : 'THE GATE IS GONE'); }
}
export function dropPlates(E, n) { const G = E.game, at = E.puppet.shed ? E.puppet.shed(n) : null, p = at || E.pos; G.audio.playAt('S_ShieldBreak', p, 1, 0.7); G.audio.playAt('S_HitWall', p, 1, 0.6); G.fx.dust(p, [0.6, 0.48, 0.34], 170); const fx = G.fx; for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283; fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * 320, 260 + Math.random() * 260, Math.sin(a) * 320), grav: 900, life: 0.9, size0: 26, size1: 14, c0: [0.56, 0.38, 0.24, 1], c1: [0.4, 0.28, 0.18, 0], tex: 'FX_Puff' }); } }
// what of a hit gets past it
export function gateHit(E, dmg, dir, role) {
  const M = gateLeft(E); if (M.plates <= 0) return dmg; if (role && role.startsWith('Plate')) { doorHurt(E, dmg); if (!(E.xSay > E.game.time)) { E.xSay = E.game.time + 1.4; say(E, 'BLOCKED', [0.75, 0.75, 0.78]); } return dmg * 0.08; }
  if (role) return dmg; const f = facing(E), d = dir && dir.lengthSq() > 0 ? -(dir.x * f.x + dir.z * f.z) / (Math.hypot(dir.x, dir.z) || 1) : 0; if (d > 0.35) { doorHurt(E, dmg * 0.6); return dmg * 0.4; } return dmg;   // a blast from in front: the gate takes the best part of it
}
void DATA; void _q;
