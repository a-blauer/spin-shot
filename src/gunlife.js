// (NOTES 539) How a gun lives in the hands. A shot used to push the gun, the hands and both arms about as one stiff block, by a degree or so, and at rest nothing moved but a slow bob. Now a gun is held by somebody:
//   - a shot throws the gun up and back in two pictures; the arms give, bring it back, go a hair past the mark and settle. Never twice the same way;
//   - in a run of shots it wanders: it rides back and up in the arms and leans about a little, and sinks back when the trigger is let go;
//   - at rest he breathes, and now and then shifts his grip; walking sideways the gun leans, setting off it lags, stopping it swings through;
//   - the wrists bend: the forearms stay with the body while the gun and the hand on it turn (viewmodel.js gunArm, poseSupArm);
//   - of a pair of pistols each has an arm of its own, and they are not held alike.
// All of it is the picture of the gun only: where you aim and the view itself know nothing of it, and down the sights the front of the gun stays on the mark whatever happens behind it (viewmodel.js lockF).
// Channels: [forward, right, up, nose up, nose right, roll], in the gun's own measure and degrees.
const N6 = () => [0, 0, 0, 0, 0, 0], R1 = () => Math.random() * 2 - 1, cl = (x, a, b) => Math.max(a, Math.min(b, x));
// a slow restless curve, never quite repeating
const drift = (t, a, b, c) => Math.sin(t * a) * 0.6 + Math.sin(t * b + 1.3) * 0.3 + Math.sin(t * c + 4.1) * 0.2;

// one gun in one hand
class Held {
  constructor(side = 1) { this.s = side; this.t = N6(); this.tv = N6(); this.g = N6(); this.gv = N6(); this.w = N6(); this.wv = N6(); this.to = N6(); this.run = 0; this.next = 0; this.wob = [0, 0]; this.dir = 1; this.ph = Math.random() * 40; }
  still() { for (const a of [this.t, this.tv, this.g, this.gv, this.w, this.wv, this.to]) a.fill(0); this.run = 0; }
  // K: how hard (0.05 a hose, 3 a cannon); f: the gun's own feel (guns.js); aim 0..1; pair: one of two pistols
  shot(K, f, aim, continuous, pair) {
    const k = K ** 0.7, h = 1 - aim, w = this.wob; w[0] = cl(w[0] * -0.35 + R1() * 0.85, -1, 1); w[1] = cl(w[1] * 0.3 + R1() * 0.8, -1, 1);
    let up = Math.max(continuous ? 0 : 1.8, 6.4 * k * f.rise) * (0.82 + 0.36 * Math.random()), back = 3.4 * k * f.pos; back = 9.5 * Math.tanh(back / 9.5);
    const yaw = (0.4 + 1.5 * k * f.side) * w[0], roll = (1 + 3.2 * k * f.side) * w[1];
    const A = pair ? [-back * 1.25, 0.5 * this.s, 0.5 * k, up * 1.45, this.s * (1.8 + 1.4 * w[0]), this.s * (6 + 3 * w[1])] : [-back, 0.35 * k * w[0], 0.22 * k * f.rise, up, yaw, roll];
    const M = [0.55 * h + 0.45, 0.12 + 0.88 * h, 0.2 + 0.8 * h, (pair ? 0.55 : 0.42) * aim + h, 0.14 + 0.86 * h, 0.34 + 0.66 * h];   // down the sights it still comes back into the shoulder, but hardly turns
    for (let i = 0; i < 6; i++) { const a = A[i] * M[i], x = this.t[i]; this.t[i] = x + a / (1 + Math.max(0, x * Math.sign(a)) / (1.5 * Math.abs(a) + 0.01)); this.tv[i] *= 0.4; }   // shots on top of one another add less and less
    this.run = Math.min(1, this.run + (continuous ? 0.04 : 0.17)); this.since = 0;
  }
  // a push from outside (the other pistol going off, a hand slapped home): as it is, without a jump
  push(A) { for (let i = 0; i < 6; i++) this.tv[i] += A[i]; }
  tick(dt, f, aim, hose) {
    this.since = (this.since || 0) + dt; const wa = cl(Math.sqrt(f.k || 220) * 0.95, 9, 20), za = f.twin || (f.k || 220) < 260 ? 0.52 : 0.6, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, wg = 62, zg = 0.8;
    if (this.since > 0.16) this.run *= Math.exp(-5 * dt);
    if ((this.next -= dt) <= 0) { this.next = 0.13 + Math.random() * 0.17; const r = this.run * (1 - aim * 0.85) * (hose ? 1.3 : 1), W = Math.min(1.5, 0.75 + 0.3 * (f.weight || 1)); this.to = [-(0.9 + 0.6 * Math.random()) * r, 0.5 * R1() * r, 0.25 * R1() * r, (0.6 + 1.2 * Math.random()) * r * W, 1.5 * R1() * r * W, 2.8 * R1() * r * W]; }
    for (let q = 0; q < n; q++) for (let i = 0; i < 6; i++) {
      this.tv[i] += (-wa * wa * this.t[i] - 2 * za * wa * this.tv[i]) * h; this.t[i] += this.tv[i] * h;
      this.wv[i] += (81 * (this.to[i] - this.w[i]) - 2 * 0.72 * 9 * this.wv[i]) * h; this.w[i] += this.wv[i] * h;
      this.gv[i] += (wg * wg * (this.t[i] - this.g[i]) - 2 * zg * wg * this.gv[i]) * h; this.g[i] += this.gv[i] * h;
    }
  }
}

const ZERO = N6(), PAIR = [[0, 0.4, 0.3, 0.5, -2, 6], [-1.4, -0.6, -0.9, 1.6, 3, -9]];   // how two guns are held that are not a pair by nature
export class GunLife {
  constructor() { this.R = new Held(1); this.L = new Held(-1); this.t = Math.random() * 50; this.lean = N6(); this.lv = N6(); this.v0 = [0, 0]; this.quiet = 0; this.fid = null; this.nextFid = 5; this.outR = N6(); this.outL = N6(); }
  reset() { this.R.still(); this.L.still(); this.fid = null; this.quiet = 0; }
  shot(K, f, aim, continuous, left) {
    const pair = !!f.twin, H = left ? this.L : this.R; H.shot(K, f, aim, continuous, pair); this.quiet = 0; this.fid = null;
    if (pair) (left ? this.R : this.L).push([0, 0, -5, -26 * (1 - aim * 0.7), (left ? 1 : -1) * 14 * (1 - aim), 0]);   // the shoulders turn with it: the other one dips
  }
  // the second gun of Dual Wield, or the golden revolver: it kicks for itself, and the one in the right hand only feels it
  shot2(K, f2, aim) { this.L.shot(K, f2, aim, false, true); this.R.push([0, 0, -4, -20 * (1 - aim * 0.7), -10 * (1 - aim), 0]); this.quiet = 0; this.fid = null; }
  // In: { dual: the second gun's feel, if there is one; vx, vz: over the ground, sideways and forward; ground, aim: down the sights 0..1; free: nothing else is going on in the hands }
  tick(dt, f, In) {
    this.t += dt; const t = this.t, a = In.aim, h = 1 - a; this.R.tick(dt, f, a, In.hose); if (f.twin || In.dual) this.L.tick(dt, f.twin ? f : In.dual, a, f.twin && In.hose);
    // the body it hangs on: leaning into a step to the side, left behind when he sets off, swinging through when he stops
    { const k = 1 / Math.max(dt, 1e-3), ax = cl((In.vx - this.v0[0]) * k, -6000, 6000), az = cl((In.vz - this.v0[1]) * k, -6000, 6000); this.v0 = [In.vx, In.vz]; const x = cl(In.vx / 640, -1.3, 1.3), g = In.ground ? 1 : 0.5, W = [-az * 0.00016 * h, -x * 0.5 * h * g - ax * 0.00008 * h, -Math.abs(x) * 0.25 * h * g, az * 0.0004 * h, x * 0.7 * h * g, x * 3.2 * h * g + ax * 0.0003 * h];
      const n = Math.max(1, Math.ceil(dt * 120)), q = dt / n; for (let j = 0; j < n; j++) for (let i = 0; i < 6; i++) { this.lv[i] += (90 * (W[i] - this.lean[i]) - 2 * 0.62 * 9.5 * this.lv[i]) * q; this.lean[i] += this.lv[i] * q; } }
    // left alone for a while he shifts his grip: a dip and a turn, over in a second, and dropped at once when there is something to do
    this.quiet = In.free && Math.abs(In.vx) + Math.abs(In.vz) < 90 && a < 0.05 ? this.quiet + dt : 0;
    if (this.quiet > this.nextFid && !this.fid) { const k = Math.floor(Math.random() * 3); this.fid = { t: 0, d: [0.95, 1.25, 1][k], k, s: Math.random() < 0.5 ? -1 : 1 }; this.nextFid = this.quiet + 5 + Math.random() * 6; }
    if (!this.quiet) this.nextFid = 4 + Math.random() * 4;
    let F = ZERO; if (this.fid) { const q = this.fid; if (!this.quiet) q.out = (q.out || 0) + dt * 9; q.t += dt; const u = q.t / q.d; if (u >= 1 || q.out >= 1) this.fid = null; else { const b = Math.sin(Math.PI * u), e = b * b * (1 - (q.out || 0)), w = Math.sin(Math.PI * 2 * u) * (1 - (q.out || 0)); F = q.k === 0 ? [-0.6 * e, 0, -1.7 * e, -4 * e + 1.2 * w, 1.5 * q.s * e, 6 * q.s * e] : q.k === 1 ? [1.2 * e, -1.4 * e, 1.1 * e, 5 * e, -9 * e, -17 * e] : [0, 0, 1.4 * w, -3.4 * w, 0, 3 * q.s * w]; } }
    // breathing: slow and never even; the wrist follows the chest a little late
    const br = h * (In.ground ? 1 : 0.4), I = [0, 0.16 * drift(t, 0.61, 1.13, 1.9) * br, 0.3 * drift(t, 1.42, 2.31, 0.53) * br, 0.55 * drift(t - 0.45, 1.42, 2.31, 0.53) * br, 0.5 * drift(t, 0.73, 1.27, 2.1) * br, 0.9 * drift(t, 0.57, 0.97, 1.7) * br];
    const out = (o, H, s) => { for (let i = 0; i < 6; i++) o[i] = H.g[i] + H.w[i] + this.lean[i] + F[i] + I[i]; return o; };
    out(this.outR, this.R); const H2 = f.hold2 || (In.dual ? PAIR : null), hk = 1 - 0.6 * a; if (H2) for (let i = 0; i < 6; i++) this.outR[i] += H2[0][i] * hk; if (f.twin || In.dual) { const t2 = t * 0.93 + 17; out(this.outL, this.L); const J = [0.25 * drift(t2, 0.5, 1.2, 2.2) * br, 0, 0.34 * drift(t2, 1.31, 2.2, 0.47) * br, 0.8 * drift(t2, 1.12, 1.9, 0.61) * br, 0.6 * drift(t2, 0.67, 1.4, 2.3) * br, 1.1 * drift(t2, 0.49, 1.03, 1.6) * br]; for (let i = 0; i < 6; i++) this.outL[i] += J[i] + (H2 ? H2[1][i] * hk : 0); }
    return this;
  }
}
