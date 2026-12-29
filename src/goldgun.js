// (NOTES 551) The Gunslinger's golden revolver: Fan the Hammer and High Noon draw it with the left hand. Whatever that hand held goes down out of sight first (viewmodel.js goldK) and comes back once this one is in its
// holster again: you have two hands. It is drawn with a turn round the finger, kicks at every shot on its own springs, turns its cylinder and works its hammer, smokes, and goes away with two turns more.
import * as THREE from 'three';
const DR = Math.PI / 180, V3 = (x, y, z) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => cl((t - a) / (b - a || 1)), ss = (t) => t * t * (3 - 2 * t), out = (t, p = 3) => 1 - (1 - t) ** p, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
// where it is held, seen from your eye: right, up, toward you; nose up, nose to the right, roll (degrees)
const HIP = [-20, -47, -22, -58, 10, 0], LEVEL = [-14.6, -13.6, -35.5, 2.5, 4, -4], NOON = [-13.6, -14.6, -33, 68, 20, -12], SMOKE = [-13.6, -13.8, -33, 26, 8, -10];
const SIZE = 0.74, GUARD = V3(0, 0.9, -3), XA = V3(1, 0, 0), _a = V3(), _b = V3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion();
export const FAN0 = 0.27, FAN1 = 0.078, AWAY = 0.44;   // when Fan the Hammer's first shot falls, how far apart they are, and how long it takes to put it away

export class GoldGun {
  // B: what viewmodel.offBuild made (the gun, a fist round its grip, the arm, the muzzle, its flash); turn(p, y, r): degrees to a quaternion of the view's
  constructor(vm, B, turn) {
    Object.assign(this, B); this.vm = vm; this.turn = turn; this.cyl = B.m.getObjectByName('A_cyl'); this.ham = B.m.getObjectByName('A_hammer'); this.on = false; this.P = LEVEL.slice(); this.r = [0, 0, 0]; this.rv = [0, 0, 0]; this.k = [0, 0, 0]; this.kv = [0, 0, 0]; this.g.visible = false;
    this.an = B.an.clone().normalize();
  }
  // how: 'fan', 'noon' (held up beside your face for `at` seconds, then down) or 'snap' (High Noon without the wait); n: how many shots; gap: seconds between them
  draw(how, at, n, gap) {
    const again = this.on && !this.off; this.how = how; this.at = at; this.t = again ? 0.2 : 0; this.last = at + (n - 1) * gap; this.off = 0; this.on = true; this.n = 0; this.climb = this.climbTo = 0; this.cA = this.cT = this.cT || 0; this.spin = 0; this.hA = 0; this.cock = 0; this.fT = 0; this.gl = 0; this.seen = {}; this.ay = this.ap = 0; this.low = 0; this.dead = false;
    if (!again) { this.r = [0, 0, 0]; this.rv = [0, 0, 0]; this.k = [0, 0, 0]; this.kv = [0, 0, 0]; }
  }
  end() { if (this.on && !this.off) this.off = 1e-4; }
  hide() { this.on = false; this.off = 0; this.g.visible = false; }
  get up() { return this.on && !(this.off > AWAY * 0.7); }       // the left hand has it
  once(k, c) { if (!c || this.seen[k]) return false; this.seen[k] = true; return true; }
  // one shot. k: how hard; last: the last of them; to: how far the target lies off the middle of the view (radians right, up)
  shot(k = 1, last = false, to = null) {
    if (!this.on) return; this.n++; this.rv[0] += 1050 * k; this.rv[1] += rnd(-150, 150) * k; this.rv[2] += rnd(-1, 1) * 420 * k; this.kv[2] += 210 * k; this.kv[1] += 34 * k; this.climbTo = Math.min(13, this.climbTo + 2.1 * k); this.cT -= 60; this.hA = 0; this.cock = 0; this.fT = last ? 0.075 : 0.05; this.fK = (last ? 1.5 : 1.12) * (0.88 + Math.random() * 0.3); if (to) { this.ay = cl(to[0] / DR, -13, 13) * 0.75; this.ap = cl(to[1] / DR, -8, 9) * 0.75; } if (last) this.climbTo += 5;
    const F = this.fl; if (F) { const [star, flame, glow] = F, S = this.FS * this.fK; star.rotation.z = Math.random() * 6.28; star.material.uniforms.uT.value = flame.material.uniforms.uT.value = Math.random() * 60; star.scale.set(S * 1.35, S * 1.35, 1); flame.scale.set(S * 1.15, S * 0.46, 1); glow.scale.set(S * 3.4, S * 3.4, 1); }
  }
  muzzle() { this.g.updateMatrixWorld(true); return this.vm.toWorld(this.tip, 60); }
  tick(dt, busy) {
    if (!this.on) return; this.t += dt; if (this.off) this.off += dt; const t = this.t, A = this.at, vm = this.vm, G = vm.game, P = G.player, noon = this.how === 'noon', g = this.g; if (!this.off && t > this.last + (noon ? 0.42 : 0.15)) this.off = 1e-4;
    if (this.off > AWAY) { this.hide(); return; }
    // where it is held: drawn, raised or level, and away
    const up0 = 0.05, up1 = noon ? 0.32 : 0.23, u = out(seg(t, up0, up1), 2.6), down = noon ? out(seg(t, A - 0.09, A - 0.01), 2) : 1, o = this.off ? ss(cl(this.off / AWAY)) ** 1.35 : 0, sm = noon && !this.off ? ss(seg(t, this.last + 0.10, this.last + 0.30)) : 0, br = Math.sin(t * 5) * 0.25;
    for (let i = 0; i < 6; i++) { let v = lerp(HIP[i], noon ? lerp(NOON[i], LEVEL[i], down) : LEVEL[i], u); v = lerp(v, SMOKE[i], this.off && noon ? 1 - o : sm); this.P[i] = lerp(v, HIP[i] - (i === 3 ? 20 : 0), o); }
    if (noon && down < 1) { const w = seg(t, 0.5, A) ** 2; this.P[0] += (Math.random() - 0.5) * 0.14 * w; this.P[1] += br + (Math.random() - 0.5) * 0.14 * w; this.P[3] += 4 * w; }
    // its springs: it jumps, and is back before the next
    const st = (x, v, i, w, z) => { for (let q = 0; q < 2; q++) { const h = dt / 2; v[i] += (-w * w * x[i] - 2 * z * w * v[i]) * h; x[i] += v[i] * h; } }; for (let i = 0; i < 3; i++) { st(this.r, this.rv, i, 38, 0.42); st(this.k, this.kv, i, 34, 0.5); }
    this.climb += (this.climbTo - this.climb) * Math.min(1, dt * 26); this.climbTo *= Math.exp(-dt * (t > this.last ? 7 : 1.2)); const fade = Math.exp(-dt * (t > this.last ? 8 : 0)); this.ay *= fade; this.ap *= fade; this.yS = lerp(this.yS || 0, this.ay, Math.min(1, dt * 40)); this.pS = lerp(this.pS || 0, this.ap, Math.min(1, dt * 40));
    // the hand is wanted for something else for a moment (a grenade, a knife): it waits below
    this.low = busy ? Math.min(1, this.low + dt * 14) : Math.max(0, this.low - dt * 7); const lo = ss(this.low);
    g.position.set(this.P[0] + this.k[0], this.P[1] + this.k[1] - 34 * lo + this.climb * 0.05, this.P[2] + this.k[2]); g.quaternion.copy(this.turn(this.P[3] + this.r[0] + this.climb + this.pS, this.P[4] + this.r[1] + this.yS, this.P[5] + this.r[2])); g.scale.setScalar(SIZE);
    // the turns round the finger
    const s0 = this.off ? 720 * ss(cl(this.off / (AWAY * 0.8))) : -360 * (1 - out(seg(t, up0, up1 + 0.02), 2)); _q.setFromAxisAngle(XA, s0 * DR); this.m.quaternion.copy(_q); this.m.position.copy(GUARD).sub(_a.copy(GUARD).applyQuaternion(_q));
    // the cylinder runs free while you wait, and turns by one at each shot; the hammer falls, and the thumb draws it back
    if (noon && this.once('spin', t > 0.34)) this.spin = 1700; if (this.spin > 0) { this.cT -= this.spin * dt; this.spin = Math.max(0, this.spin - dt * 3100); if (this.spin === 0) this.cT = Math.round(this.cT / 60) * 60; this.cA = this.cT; } else this.cA += (this.cT - this.cA) * Math.min(1, dt * 42);
    if (this.cyl) this.cyl.rotation.z = this.cA * DR; const ck = t > (noon ? A - 0.32 : up1) && !this.off; this.cock = ck ? Math.min(1, this.cock + dt * 24) : Math.max(0, this.cock - dt * 9); if (this.ham) this.ham.rotation.x = 40 * DR * this.cock;
    // the forearm comes up from the same elbow, low on your left, and bends at the wrist no farther than a wrist does
    { const W = this.W, w = _a.copy(W).multiplyScalar(SIZE).applyQuaternion(g.quaternion).add(g.position), d = _b.set(-27, -46 - 10 * u, 2).sub(w).applyQuaternion(_p.copy(g.quaternion).invert()).normalize(), a = this.an.angleTo(d), mx = 0.75; if (a > mx) d.lerp(this.an, 1 - mx / a).normalize(); _q.setFromUnitVectors(this.an, d); this.arm.quaternion.copy(_q); this.arm.position.copy(W).sub(_a.copy(W).applyQuaternion(_q)); }
    // light on it as it comes level (or up), the fire at its mouth, and smoke afterwards
    const gleam = this.how === 'noon' ? t > 0.36 && t < 0.50 : t > up1 - 0.02 && t < up1 + 0.07, F = this.fl; this.fT = Math.max(0, this.fT - dt); if (F) { const fire = this.fT > 0; if (gleam && !fire) { const q = noon ? seg(t, 0.36, 0.50) : seg(t, up1 - 0.02, up1 + 0.07), S = this.FS * 0.95 * Math.sin(Math.PI * q); F[0].rotation.z = 0.5 + q; F[0].scale.set(S, S, 1); F[2].scale.set(S * 1.6, S * 1.6, 1); } F[0].visible = fire || gleam; F[1].visible = fire; F[2].visible = fire || gleam; }
    if (this.n && t > this.last - 0.02 && !busy && !vm.hidden && Math.random() < dt * 34 * (this.off ? 1 - o : 1)) { const q = this.muzzle(), v = P.vel; G.fx.add({ pos: q, vel: V3(rnd(-14, 14), rnd(50, 90), rnd(-14, 14)).add(v), drag: 1.5, gravity: -40, life: rnd(0.4, 0.7), size0: 2.4, size1: rnd(9, 14), rot: rnd(0, 360), rotVel: rnd(-60, 60), c0: [0.95, 0.92, 0.86, 0.55], c1: [0.8, 0.78, 0.74, 0], fadeOut: 0.7, tex: 'FX_Puff' }); }
    g.visible = t > up0 && lo < 0.98 && !vm.hidden && !vm.scoped;
  }
}
