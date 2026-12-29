// (NOTES 566) The Engineer's arms (the user: "the tesla coil ability is just floating. I wanted his turrets to extend out of his back like bionic extensions, and come into frame on the side of the
// screen so its not too obstructive visually"). The models are gear_models.js armParts. Here: how two links reach for a place (BackArm), how one comes into your own view from behind you and swings as
// you turn (ViewArm), and how they stand on a teammate's back (ghostArm).
import * as THREE from 'three';
import { armParts, armPack, ARM1, ARM2, LINK, vmat, C } from './gear_models.js';
import { ballLightning } from './spell_fx.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), M4 = new THREE.Matrix4();
const L1 = ARM1 * LINK, L2 = ARM2 * LINK, y_ = V3(), z_ = V3(), x_ = V3(), a_ = V3(), b_ = V3(), d_ = V3(), p_ = V3(), t_ = V3();
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const back = (t, s = 1.9) => { t = clamp(t, 0, 1) - 1; return 1 + (s + 1) * t * t * t + s * t * t; };   // comes a little past where it belongs, and settles

// what feeds it: a belt of cartridges to the turret, a cable with copper rings to the coil. Along the outside of the bend, laid new whenever the arm moves
const SN = 7;
class Feed {
  constructor(belt) {
    const R = this.R = [], M = belt ? 21 : 9; for (let m = 0; m < M; m++) for (const [t, r, c] of belt ? [[0, 1.5, C.brassL], [0.7, 1.5, C.brassL], [0.7, 0.95, 0x3a3226], [1, 0.95, 0x3a3226]] : [[0, 0.95, 0x2b4a44], [0.82, 0.95, 0x2b4a44], [0.82, 1.35, C.copL], [1, 1.35, C.copL]]) R.push([(m + t) / M, r, c]);
    const n = R.length * SN, col = new Float32Array(n * 3), ix = [], g = this.geo = new THREE.BufferGeometry(); this.belt = belt; this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); const c0 = new THREE.Color();
    R.forEach((q, i) => { c0.set(q[2]); for (let j = 0; j < SN; j++) { const k = (i * SN + j) * 3; col[k] = c0.r; col[k + 1] = c0.g; col[k + 2] = c0.b; } });
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < SN; j++) { const a = i * SN + j, b = i * SN + (j + 1) % SN, c = a + SN, d = b + SN; ix.push(a, b, c, b, d, c); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, vmat(belt ? 'm' : 'c')); this.mesh.frustumCulled = false; this.C = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, () => V3()), false, 'centripetal');
  }
  lay(X) {   // X: across the bend
    const w = this.belt ? 1.5 : 1; let was = -1; this.R.forEach(([t, r], i) => { if (t !== was) { was = t; this.C.getPoint(t, p_); this.C.getTangent(t, t_); b_.copy(X).addScaledVector(t_, -X.dot(t_)).normalize(); a_.copy(b_).cross(t_); }
      for (let j = 0; j < SN; j++) { const h = (j / SN) * Math.PI * 2, c = Math.cos(h), s = Math.sin(h), k = (i * SN + j) * 3; this.pos[k] = p_.x + b_.x * c * r * w + a_.x * s * r; this.pos[k + 1] = p_.y + b_.y * c * r * w + a_.y * s * r; this.pos[k + 2] = p_.z + b_.z * c * r * w + a_.z * s * r; this.nor[k] = b_.x * c + a_.x * s; this.nor[k + 1] = b_.y * c + a_.y * s; this.nor[k + 2] = b_.z * c + a_.z * s; } });
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}

// an arm between two places. S: its shoulder, W: its wrist, pole: where the elbow leans; all in its own group's axes. The hand is turned by whoever holds it
export class BackArm {
  constructor(kind) { this.kind = kind; Object.assign(this, armParts(kind)); this.E = V3(); this.feed = new Feed(kind !== 'coil'); this.g.add(this.feed.mesh); if (kind === 'coil') { this.ball = ballLightning(3.3); this.ball.position.y = 26; this.hand.add(this.ball); } }
  frame(node, at, to, inside) { y_.copy(to).sub(at).normalize(); z_.copy(inside).sub(at); z_.addScaledVector(y_, -z_.dot(y_)).normalize(); x_.copy(y_).cross(z_); node.position.copy(at); node.quaternion.setFromRotationMatrix(M4.makeBasis(x_, y_, z_)); }
  solve(S, W, pole) {
    d_.copy(W).sub(S); let d = d_.length(); const far = L1 + L2 - 0.6, near = Math.abs(L1 - L2) + 3; if (d > far) { S = p_.copy(W).addScaledVector(d_, -far / d).clone(); d = far; } else if (d < near) d = near; d_.normalize();
    const e = clamp((L1 * L1 - L2 * L2 + d * d) / (2 * d), -L1, L1), h = Math.sqrt(Math.max(0, L1 * L1 - e * e)); a_.copy(pole).sub(S); a_.addScaledVector(d_, -a_.dot(d_)).normalize(); const E = this.E.copy(S).addScaledVector(d_, e).addScaledVector(a_, h);
    this.frame(this.up, S, E, W); this.frame(this.fore, E, W, S); const Qu = this.up.quaternion, Qf = this.fore.quaternion, X = V3(1, 0, 0).applyQuaternion(Qu);
    const on = (Q, at, y, z, o) => o.set(0, y * LINK, z * LINK).applyQuaternion(Q).add(at), A = on(Qu, S, 9, 5.6, V3()), B = on(Qf, E, 13, 5.4, V3());
    for (const [n, at, to] of [[this.ram, A, B], [this.piston, B, A]]) { y_.copy(to).sub(at).normalize(); z_.copy(X).cross(y_); n.position.copy(at); n.quaternion.setFromRotationMatrix(M4.makeBasis(X, y_, z_)); }
    const P = this.feed.C.points; on(Qu, S, 4, -8.4, P[0]); on(Qu, S, 20, -7.4, P[1]); on(Qu, S, 36, -8.6, P[2]); P[3].copy(E).sub(S).normalize().sub(z_.copy(W).sub(E).normalize()).normalize().multiplyScalar(11.5 * LINK).add(E); on(Qf, E, 10, -8.2, P[4]); on(Qf, E, 24, -7, P[5]); on(Qf, E, 37, -4.4, P[6]); this.feed.lay(X); return this;
  }
}

// ---- in your own view. It lives where the gun in your hands is drawn (viewmodel.js scene: the eye at 0, x right, y up, -z ahead; 80 degrees across whatever the screen), so it never lags or goes into a wall
const HALF = Math.tan(40 * Math.PI / 180), SIZE = 0.26;
// a place in the world, as this scene would have it (its angles are not the world camera's)
export function toView(game, p, out = V3()) { const cam = game.camera, k = HALF / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect); out.copy(p).sub(cam.position).applyQuaternion(qi_.copy(cam.quaternion).invert()); out.x *= k; out.y *= k; return out.multiplyScalar(0.31); }
const qi_ = new THREE.Quaternion(), qa_ = new THREE.Quaternion(), qb_ = new THREE.Quaternion();
export const viewArm = (game, kind, side) => { const V = game.vm, L = V.backArms || (V.backArms = {}), A = L[kind] || (L[kind] = new ViewArm(game, kind, side)); A.game = game; return A; };
class ViewArm {
  // side: 1 your right, -1 your left
  constructor(game, kind, side) {
    this.game = game; this.side = side; this.arm = new BackArm(kind); this.root = this.arm.g; this.root.scale.setScalar(SIZE); this.root.visible = false; game.vm.scene.add(this.root);
    this.w = V3(); this.v = V3(); this.out = false; this.t = 0; this.off = 9; this.sw = [0, 0, 0, 0]; this.yaw = this.pitch = null; this.kick = 0; this.S = V3(); this.W = V3(); this.P = V3();
  }
  call() { if (!this.root.visible) { this.t = 0; this.hid(this.w); this.v.set(0, 0, 0); this.yaw = null; } this.out = true; this.off = 0; }
  drop() { if (this.out) { this.out = false; this.off = 0; } }
  put() { this.out = false; this.off = 9; this.root.visible = false; }   // gone at once
  hid(o) { return o.set(this.side * 47, -3, -31); }   // where the wrist is before it comes into view
  get up() { return this.root.visible && this.out && this.t > 0.3; }
  // where its wrist belongs: at the side, about as high as your eye. x: how far out. Down the sights it moves over
  tick(dt, P, x, y = 0) {
    const G = this.game, vm = G.vm, asp = vm && vm.camera ? vm.camera.aspect : 1.78, hh = HALF / asp * 44, aim = vm && vm.aimA || 0, sd = this.side; if (this.out) this.t += dt; else this.off += dt;
    if (!this.out && this.off > 0.5) { this.root.visible = false; return false; } this.root.visible = !P.dead && !(vm && vm.scoped);
    // it swings behind as you turn, sinks as you jump and rises as you fall
    if (this.yaw === null) { this.yaw = P.yaw; this.pitch = P.pitch; } let dy = P.yaw - this.yaw; dy -= Math.round(dy / (2 * Math.PI)) * 2 * Math.PI; const r = 1 / Math.max(dt, 0.004), wy = clamp(dy * r, -7, 7), wp = clamp((P.pitch - this.pitch) * r, -5, 5); this.yaw = P.yaw; this.pitch = P.pitch;
    const q = this.sw, spd = P.vel ? Math.hypot(P.vel.x, P.vel.z) : 0, bob = Math.min(1, spd / 700); for (const [i, to] of [[0, wy * 0.62], [2, -wp * 0.5 - clamp((P.vel ? P.vel.y : 0) * 0.0016, -1.6, 1.6)]]) { q[i + 1] += ((to - q[i]) * 95 - q[i + 1] * 11) * dt; q[i] = clamp(q[i] + q[i + 1] * dt, -4.5, 4.5); }
    const T = G.time, to = this.out ? p_.set(sd * (x + 4.6 * aim), y * hh + 0.05 * hh - 0.6 * aim, -43) : this.hid(p_), k = this.out ? 105 : 150, c = this.out ? 13.5 : 24;
    const st = Math.min(dt, 0.033), n = st > 0.017 ? 2 : 1; for (let i = 0; i < n; i++) { const h = st / n; this.v.x += ((to.x - this.w.x) * k - this.v.x * c) * h; this.v.y += ((to.y - this.w.y) * k - this.v.y * c) * h; this.v.z += ((to.z - this.w.z) * k - this.v.z * c) * h; this.w.addScaledVector(this.v, h); }
    this.kick = Math.max(0, this.kick - dt * 7);
    const W = this.W.copy(this.w); W.x += q[0] + 0.22 * Math.sin(T * 1.3 + sd) + 0.16 * bob * Math.sin(T * 8.4); W.y += q[2] + 0.3 * Math.sin(T * 1.9 + sd * 2) + 0.22 * bob * Math.sin(T * 16.8); W.z += this.kick * 1.1;
    const S = this.S.set(W.x + sd * 9 - q[0] * 0.7, W.y + 1.2 - q[2] * 0.7, W.z + 2.8), pole = this.P.set(W.x + sd * 12, W.y + 40, W.z);   // (its shoulder is out of the picture, at your side)
    this.arm.solve(S.multiplyScalar(1 / SIZE), W.clone().multiplyScalar(1 / SIZE), pole.multiplyScalar(1 / SIZE)); this.arm.hand.position.copy(W).multiplyScalar(1 / SIZE); return true;
  }
  // where a thing on it is in the world: d away from your eye on the line to it, or this side of a wall that is nearer
  world(o, d = 60) { this.root.updateMatrixWorld(true); const G = this.game, e = G.camera.position, w = G.vm.toWorld(o, d), r = w.clone().sub(e).normalize(), h = G.phys.raycast(e, r, d); return h ? w.copy(e).addScaledVector(r, Math.max(14, h.distance - 10)) : w; }
}

// the coil in its hand: the claws open and shut, what is between them glows, and the hand turns to what it is after. o: 0 to 1, how far it is out; dir: where it points (its own axes), kick: it has just let go
export function clawTick(A, dt, time, o, dir, kick) {
  const f = 1 - ss(0.55, 0.95, o), open = -0.62 * f + 0.1 + 0.05 * Math.sin(time * 1.7) + 0.42 * kick; for (let i = 0; i < 5; i++) A.claws[i].rotation.x = open + 0.05 * Math.sin(time * 2.3 + i * 1.26);
  y_.set(0, 1, 0); qa_.setFromUnitVectors(y_, a_.copy(dir).normalize()); A.hand.quaternion.slerp(qa_, 1 - Math.exp(-dt * 11)); A.ball.scale.setScalar((1 + 0.05 * Math.sin(time * 2.1) + 0.5 * kick) * Math.max(0.02, ss(0.6, 0.9, o)));
}

// ---- on a teammate. Everything in the axes of the body it stands on: the gnome faces +z, his left is +x (net.js ghostGear)
export const PACK = 1.35; const packAt = V3(0, 45, -27), K = 2;   // the pack on his back; how large the arms are beside him: a hand's breadth clear of the hat's brim
export function ghostArm(kind) {
  const A = new BackArm(kind), sd = kind === 'coil' ? 1 : -1, S = V3(sd * 14.5, 8, 0).multiplyScalar(PACK).add(packAt).multiplyScalar(1 / K), g = new THREE.Group(); g.add(A.g); A.g.scale.setScalar(K); const W = V3(), Wh = V3(sd * 21, 74, -40), at = V3(), pole = V3(sd * 90, 150, -30), dir = V3(); let o = 0;
  g.userData.tick = (dt, time, want, pitch) => {
    o = clamp(o + (want ? dt * 2.4 : -dt * 3.4), 0, 1); const e = back(o, 1.1), wob = o * 1.6; at.set(sd * 74, 120, 32); W.copy(Wh).lerp(at, e); W.y += 26 * Math.sin(Math.PI * Math.min(1, o)) * (1 - o) + wob * Math.sin(time * 1.7 + sd); W.x += wob * Math.sin(time * 1.2 + sd * 2);
    A.solve(S, W.clone().multiplyScalar(1 / K), pole); A.hand.position.copy(W).multiplyScalar(1 / K); g.visible = o > 0.01;
    if (A.claws) { dir.set(-sd * 0.12, 0.18 + Math.sin(pitch || 0), 1); clawTick(A, dt, time, o, dir, 0); } else { A.hand.rotation.y = Math.PI; A.tur.yawG.rotation.y = 0.35 * Math.sin(time * 0.9) * o; A.tur.head.rotation.x = clamp(pitch || 0, -0.8, 0.8) - 1.1 * (1 - ss(0.5, 0.9, o)); if (A.tur.barrel.userData.spin) A.tur.barrel.userData.spin.rotation.z += dt * 5; }
    return o > 0.01 || want;
  };
  g.userData.arm = A; return g;
}
export const ghostPack = () => { const g = armPack(); g.position.copy(packAt); g.scale.setScalar(PACK); return g; };
// where the muzzle, or what glows in the claws, is on your back, in the world: what a teammate sees a shot leave from
const HAND = { gun: V3(-39, 157, 52), coil: V3(69, 171, 86) };
export function onBack(P, kind) { const h = HAND[kind], s = Math.sin(P.yaw), c = Math.cos(P.yaw); return V3(P.pos.x - s * h.z - c * h.x, P.pos.y - 95 + h.y, P.pos.z - c * h.z + s * h.x); }
