// (NOTES 516) How the Gilded King walks. A foot stands in the world where it was put down and does not move from there; when he has gone far enough past it, it is picked up, heel
// first, carried round and set down on its heel ahead of him. So it does not slide, however fast he goes, turns or is pushed; and when he stands and only turns, he steps round after
// himself. What his body does over them (the drop as a foot takes his weight, the shift over the leg that stands, the roll, the hips going with the leg) goes by the same phase.
//   ph   where in a pair of steps he is: his right foot is off the ground from 0 on, his left from PI on, each for `air` of it
//   k    how much he is on his way, 0 standing to 1; j the same, but it counts stepping on the spot as well
//   cur  his two ankles in his own frame and units: [x, y, z, toes up, turned out]
import * as THREE from 'three';

const PI = Math.PI, TAU = PI * 2, D2R = PI / 180, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (t) => t * t * (3 - 2 * t);
const ANK = 12, BALL = 22, HEEL = 14;   // how high his ankle is over the sole; how far ahead of it the ball of his foot is, and how far behind it the heel

export class Gait {
  // S: how much one of his units is in the world; W: how far out his feet stand; out: how far they turn out, in degrees
  constructor(S, W = 19, out = 9) { this.S = S; this.W = W; this.out = out; this.ph = 0; this.air = 0.8 * PI; this.k = this.j = 0; this.vx = this.vz = 0; this.w = 0; this.on = false; this.at = null; this.yaw = 0; this.rate = 0; this.lift = 1; this.down = null; this.st = [0, 0, 0]; this.F = [0, 1].map(() => ({ x: 0, z: 0, yw: 0, up: false, fx: 0, fz: 0, fy: 0, p: 0, y: ANK, sh: 0 })); this.cur = [[-W, ANK, 0, 0, out], [W, ANK, 0, 0, out]]; }
  // where a foot belongs. st: a movement has him stand otherwise: [how far ahead his right foot is, his left, how much wider]; he steps there
  home(i, x, z, yaw) { const t = this.st, s = (i ? 1 : -1) * (this.W + t[2]) * this.S, a = t[i] * this.S, c = Math.cos(yaw), n = Math.sin(yaw); return [x + c * s + n * a, z - n * s + c * a]; }
  turned(i, yaw) { return yaw + (i ? 1 : -1) * this.out * D2R; }
  // both feet under him, here and now
  reset(x, z, yaw) { this.at = { x, z }; this.yaw = yaw; this.vx = this.vz = this.w = 0; this.on = false; this.k = this.j = 0; this.F.forEach((f, i) => { [f.x, f.z] = this.home(i, x, z, yaw); f.yw = this.turned(i, yaw); f.up = false; f.p = 0; f.y = ANK; f.sh = 0; }); this.lay(x, z, yaw); }
  // a foot is where a movement of his has put it: it goes on from there
  pin(i, C, x, z, yaw) { const f = this.F[i], c = Math.cos(yaw), s = Math.sin(yaw); f.x = x + (C[0] * c + C[2] * s) * this.S; f.z = z + (C[2] * c - C[0] * s) * this.S; f.yw = yaw + (i ? 1 : -1) * C[4] * D2R; f.up = false; f.p = 0; f.y = ANK; f.sh = 0; this.on = false; this.cur[i] = C.slice(); }
  tick(dt, x, z, yaw, o = {}) {
    const own = yaw; yaw += o.tw || 0;   // when he spins, his feet go round with his hips and not with the way he faces
    if (!this.at || Math.hypot(x - this.at.x, z - this.at.z) > 260) { this.reset(x, z, own); return; }
    if (!(dt > 0)) return; const S = this.S, q = 1 - Math.exp(-dt * 11), ix = (x - this.at.x) / dt, iz = (z - this.at.z) / dt; this.vx += (ix - this.vx) * q; this.vz += (iz - this.vz) * q; this.w += (wrap(yaw - this.yaw) / dt - this.w) * q; this.at.x = x; this.at.z = z; this.yaw = yaw; this.down = null;
    const sp = Math.hypot(this.vx, this.vz), moving = sp > 46, spin = Math.abs(this.w), E = this.F.map((f, i) => { const h = this.home(i, x, z, yaw); return { d: Math.hypot(f.x - h[0], f.z - h[1]) / S, a: Math.abs(wrap(f.yw - this.turned(i, yaw))), b: (f.x - h[0]) * this.vx + (f.z - h[1]) * this.vz }; }), off = (e) => e.d > 11 || e.a > 0.42;
    this.air = PI * lerp(0.8, 1.02, clamp((sp - 620) / 700, 0, 1)); this.rate = (moving ? clamp(1.62 + sp / 430, 2.1, 4.3) : clamp((o.quick ? 3.6 : 2.5) + spin * 0.8, 2.5, 7)); if (spin > 3) this.rate = Math.max(this.rate, spin * 0.95);
    if (!this.on && (moving || off(E[0]) || off(E[1]))) { const i = moving ? (E[0].b <= E[1].b ? 0 : 1) : (E[0].d + E[0].a * 20 >= E[1].d + E[1].a * 20 ? 0 : 1); this.on = true; this.ph = i * PI; }
    if (this.on) {
      const a = this.ph, b = a + this.rate * PI * dt, n = Math.floor(b / PI + 1e-9);
      if (n > Math.floor(a / PI + 1e-9) && !moving) { const i = n & 1, e = E[i], u = E[1 - i]; if (e.d < 5 && e.a < 0.16) { if (off(u)) this.ph = b + PI; else { this.on = false; this.ph = (n * PI) % TAU; } } else this.ph = b; } else this.ph = b;   // standing: a foot that is where it should be is not picked up again
      this.ph = ((this.ph % TAU) + TAU) % TAU;
    }
    this.k += (clamp((sp - 30) / 330, 0, 1) - this.k) * (1 - Math.exp(-dt * 8)); this.j += ((this.on ? Math.max(this.k, 0.5) : this.k) - this.j) * (1 - Math.exp(-dt * 9)); const R = this.rate * PI, K = Math.max(this.k, 0.35);
    this.F.forEach((f, i) => {
      const p = (((this.ph - i * PI) % TAU) + TAU) % TAU, fly = this.on && p < this.air;
      if (fly) {
        if (!f.up) { f.up = true; f.fx = f.x; f.fz = f.z; f.fy = f.yw; } const u = clamp(p / this.air, 0, 1), left = (this.air - p) / R, stay = (TAU - this.air) / R, go = left + stay * 0.5, y1 = yaw + this.w * (left + stay * 0.35), h = this.home(i, x + this.vx * go, z + this.vz * go, y1), s = sm(clamp(u * 1.04, 0, 1));
        f.x = lerp(f.fx, h[0], s); f.z = lerp(f.fz, h[1], s); f.yw = f.fy + wrap(this.turned(i, y1) - f.fy) * s; f.p = u < 0.1 ? -34 * K : lerp(-34, 17, sm(clamp((u - 0.1) / 0.68, 0, 1))) * K; f.lift = (4.5 + 7.5 * K) * Math.sin(PI * u ** 0.82) * this.lift;
      } else { if (f.up) { f.up = false; this.down = i; } f.lift = 0; if (!this.on) f.p *= Math.exp(-dt * 16); else { const s = clamp((p - this.air) / (TAU - this.air), 0, 1); f.p = s < 0.2 ? 17 * K * (1 - s / 0.2) : s > 0.62 ? -34 * K * ((s - 0.62) / 0.38) ** 1.6 : 0; } }
      // over the ball of the foot, heel up; over the heel, toes up
      const a = Math.abs(f.p) * D2R, c = Math.cos(a), n = Math.sin(a); if (f.p < 0) { f.y = ANK * c + BALL * n; f.sh = BALL * (1 - c) + ANK * n; } else { f.y = ANK * c + HEEL * n; f.sh = HEEL * (c - 1) - ANK * n; }
    });
    this.lay(x, z, own);
  }
  lay(x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw), S = this.S; this.F.forEach((f, i) => { const dx = (f.x - x) / S, dz = (f.z - z) / S, a = wrap(f.yw - yaw), h = f.sh || 0; this.cur[i] = [dx * c - dz * s + Math.sin(a) * h, f.y + (f.lift || 0), dx * s + dz * c + Math.cos(a) * h, f.p, a / D2R * (i ? 1 : -1)]; }); }
  // ---- what the rest of him does over his feet. All of it a number to add; k is how much
  // the hips: over the leg that stands, down as a foot takes the weight, up as the other passes it, rolled to the leg that stands, turned with the leg that goes
  get side() { return Math.sin(this.ph + 0.1 * PI); }                    // 1: all on his left leg; -1: on his right
  get dip() { return Math.cos(2 * (this.ph - 0.97 * PI)); }              // 1: at his lowest, a foot has just taken the weight; -1: at his highest
  get turn() { return Math.cos(this.ph - 0.8 * PI); }                    // 1: his right leg is as far ahead as it gets; -1: his left
}

// something that is only set on: a weight on a spring, lagging behind whatever it is on. x, z: how far it leans; y: how far it is up
export class Loose {
  constructor(hz, damp, max) { this.w = hz * TAU; this.d = damp; this.max = max; this.x = this.z = this.y = 0; this.vx = this.vz = this.vy = 0; this.p = null; this.v = new THREE.Vector3(); }
  // p: where it is carried now; k: how much of being jerked about it feels
  tick(dt, p, k = 1) { if (!this.p || !(dt > 0)) { this.p = p.clone(); return; } const v = p.clone().sub(this.p).divideScalar(dt), far = p.distanceTo(this.p) > 60; if (far) { this.p.copy(p); this.v.set(0, 0, 0); return; } const a = v.clone().sub(this.v).divideScalar(dt); this.v.copy(v); this.p.copy(p); const cap = 2600; a.clampScalar(-cap, cap); let n = Math.max(1, Math.min(4, Math.ceil(dt / 0.009))); const h = dt / n; while (n--) { for (const c of ['x', 'z']) { const q = 'v' + c; this[q] += (-this.w * this.w * this[c] - 2 * this.d * this.w * this[q] + a[c] * k) * h; this[c] = clamp(this[c] + this[q] * h, -this.max, this.max); } this.vy += (-this.w * this.w * 1.4 * this.y - 2 * this.d * this.w * this.vy - a.y * k * 0.6) * h; this.y += this.vy * h; if (this.y < 0) { this.y = 0; this.vy = Math.abs(this.vy) * 0.3; } if (this.y > 9) { this.y = 9; this.vy = Math.min(0, this.vy); } } }
}
