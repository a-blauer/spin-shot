// (NOTES 458) The rangers' owls: two to a deck, sat up on their posts. They watch whoever is nearest, blink, turn their heads too far.
// When a deck is going they take the rangers off it; when somebody falls they are there before the ground is.
// They are all drawn together, a part at a time (Flock): an owl itself is only where its parts are.
import * as THREE from 'three';
import { PRIM, shapeId } from './world.js';
import * as B from './props_bough.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const FEET = 184;   // from the middle of it to the bar under its feet
export class Flock {
  // R: the level's rule (its materials); n: how many owls there can be
  constructor(R, n) {
    const mk = (pair, glow = 0) => { const m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(pair[0], pair[1])], R.mat(glow), n); m.frustumCulled = false; m.count = 0; if (glow) m.userData.noShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); R.root.add(m); return m; };
    this.M = { body: mk(B.owlBody()), lamp: mk(B.owlLamp(), 1.4), head: mk(B.owlHead()), lids: mk(B.owlLids()), fold: mk(B.owlFolded()), a1: mk(B.owlWing(0, 1)), b1: mk(B.owlWing(1, 1)), a2: mk(B.owlWing(0, -1)), b2: mk(B.owlWing(1, -1)) }; this.f = V3(0, 0, 0);
  }
  draw(L, cam) {
    const M = this.M; for (const k in M) M[k].count = 0; if (!cam) return; cam.getWorldDirection(this.f); const e = cam.position;
    for (const O of L) { if (O.gone) continue; const p = O.G.position, dx = p.x - e.x, dy = p.y - e.y, dz = p.z - e.z, d = Math.hypot(dx, dy, dz); if (d > 9500 || (d > 1500 && (dx * this.f.x + dy * this.f.y + dz * this.f.z) / d < 0.2)) continue; O.G.updateMatrixWorld(true); for (const k in O.N) { if (!O.show[k]) continue; const m = M[k]; m.setMatrixAt(m.count++, O.N[k].matrixWorld); } }
    for (const k in M) if (M[k].count) M[k].instanceMatrix.needsUpdate = true;
  }
}
export class Owl {
  constructor(R, seed = 1) {
    const g = (p, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); p.add(o); return o; };
    this.G = g(R.root); this.B = g(this.G); this.H = g(this.B, 8, 112, 0); this.W = [1, -1].map((s) => { const a = g(this.G, 0, 40, s * 58), b = g(a, 0, 0, s * 184); return { s, a, b }; });
    this.N = { body: this.B, lamp: this.B, fold: this.B, head: this.H, lids: this.H, a1: this.W[0].a, b1: this.W[0].b, a2: this.W[1].a, b2: this.W[1].b }; this.show = { body: true, lamp: true, head: true, fold: true, lids: false, a1: false, b1: false, a2: false, b2: false };
    this.k = 0; this.t = seed * 3.7; this.blink = 1 + seed % 3; this.look = 0; this.lookT = 0; this.nod = 0; this.path = null; this.yaw = 0; this.bank = 0; this.busy = false; this.on = null; this.flap = 1; this.load = null; this.pose();
  }
  // sat on a bar at p (its top), facing yaw (radians, about y). on(): where the bar is now, if it moves
  sit(p, yaw, on = null) { this.home = [p.clone(), yaw]; this.path = null; this.busy = false; this.k = 0; this.yaw = yaw; this.on = this.on0 = on; this.G.position.copy(p).add(V3(0, FEET, 0)); this.pose(); }
  // along these places, in this long; then done(). o.heavy: how hard it works; o.keep: goes on hanging where it got to
  go(pts, dur, o = {}, done = null) { this.path = { c: new THREE.CatmullRomCurve3(pts, false, 'centripetal'), t: 0, dur, o, done }; this.busy = true; this.on = null; }
  pose() {
    const k = this.k, b = this.B, f = this.flap, S = this.show; b.rotation.z = -k * (this.load ? 0.5 : 1.0); this.H.rotation.z = k * (this.load ? 0.42 : 0.86) + this.nod; this.H.rotation.y = this.look * (1 - k * 0.7); S.fold = k < 0.5; S.a1 = S.b1 = S.a2 = S.b2 = k >= 0.5; this.G.rotation.set(0, this.yaw, 0); b.rotation.x = this.bank * k;
    if (k >= 0.5) { const a = Math.sin(this.t * f * 6.283), c = Math.sin(this.t * f * 6.283 - 1.0), s = this.glide || 0; for (const q of this.W) { q.a.rotation.x = -q.s * lerp(0.12 + 0.62 * a, 0.2, s) + this.bank * 0.6; q.b.rotation.x = -q.s * lerp(0.1 + 0.62 * c, -0.06, s); q.a.rotation.y = q.s * 0.12 * k; } }
  }
  tick(dt, eye) {
    if (this.gone) return; this.t += dt; const P = this.path, G = this.G;
    if (P) {
      P.t += dt; const u = clamp(P.t / P.dur, 0, 1), e = P.o.ease === 'out' ? 1 - (1 - u) ** 2 : P.o.ease === 'in' ? u * u : P.o.ease === 'both' ? u * u * (3 - 2 * u) : u, p = P.c.getPoint(e), d = P.c.getTangent(clamp(e, 0.001, 0.999)); G.position.copy(p); this.k = Math.min(1, this.k + dt * 5);
      if (Math.hypot(d.x, d.z) > 0.15) { const w = Math.atan2(-d.z, d.x), a = turn(this.yaw, w); this.bank += (clamp(a * 1.6, -0.7, 0.7) - this.bank) * Math.min(1, dt * 6); this.yaw += a * Math.min(1, dt * 7); } this.flap = P.o.heavy ? 3.2 : 2.2; this.glide = clamp((-d.y - 0.12) * 3, 0, 1) * (P.o.heavy ? 0.2 : 1);
      if (u >= 1) { const f = P.done; this.path = null; if (f) f(); else if (!P.o.keep) this.busy = false; }
    } else if (!this.busy && this.home) { this.k = Math.max(0, this.k - dt * 4); this.bank *= Math.max(0, 1 - dt * 5); if (this.on) { const m = this.on(); if (m) G.position.copy(m).add(V3(0, FEET, 0)); } this.yaw += turn(this.yaw, this.home[1]) * Math.min(1, dt * 5);
      const to = Math.atan2(-(eye.z - G.position.z), eye.x - G.position.x), a = turn(this.yaw, to), d = Math.hypot(eye.x - G.position.x, eye.z - G.position.z); if ((this.lookT -= dt) <= 0) { this.lookT = 0.5 + Math.random() * 1.6; this.want = d < 2600 ? clamp(a, -2.5, 2.5) : (Math.random() - 0.5) * 3; this.nodW = Math.random() < 0.3 ? 0.18 : -0.06 * clamp((G.position.y + 100 - eye.y) / 400, -1, 1); }
      this.look += ((this.want || 0) - this.look) * Math.min(1, dt * 9); this.nod += ((this.nodW || 0) - this.nod) * Math.min(1, dt * 7); }
    else this.k = 1;
    if ((this.blink -= dt) < 0) { this.show.lids = this.blink > -0.13; if (this.blink < -0.13) { this.show.lids = false; this.blink = 2.2 + Math.random() * 4; } }
    this.pose();
  }
}
