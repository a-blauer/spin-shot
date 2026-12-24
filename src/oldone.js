// (NOTES 456) The Old Ones: the trees of the Wildwood that walk. An oak, a birch and a willow, each as tall as a house on a house, with
// a face under the boughs, a hut in them and somebody living in it. They were asleep when the briar came, and it has them pegged down.
// The rule of the level (rules_ch2.js) says what each is to do; this is how it does it: lies and breathes, gets up the way anything
// that size would, walks with its feet planted, puts one down hard on what is under it, holds what it is given to hold.
// The body is one boned skin (tools/blender/old_one.py) for all three; the crown, the eyes and the hut are props_wild.js.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { loadRig, Rigged } from './rigged.js';
import { bend, frame, ik } from './limbs.js';
import * as W from './props_wild.js';
import { gnome } from './rules_ch1.js';
import { animateCharacter } from './character.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), Q4 = () => new THREE.Quaternion(), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// the joints as it was sculpted (old_one.py)
const J = { sh: [440, 1990, -10], el: [1090, 1600, -60], wr: [1560, 1000, 170], tip: [1720, 660, 260], hp: [265, 930, 0], kn: [350, 540, 90], an: [385, 170, 0], pel: [0, 930, 0], waist: [0, 1130, 0] };
const of = (a, b) => V3(...a).distanceTo(V3(...b)), A1 = of(J.sh, J.el), A2 = of(J.el, J.wr), L1 = of(J.hp, J.kn), L2 = of(J.kn, J.an), HALF = 385, ANK = 170, UP = V3(0, 1, 0), EX = V3(1, 0, 0);
const qx = (a) => Q4().setFromAxisAngle(EX, a), SIDE = Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, -1, 0), V3(0, 0, -1), V3(1, 0, 0))), eu = (x, y, z) => Q4().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
// the bark of each: the oak as it was painted; the birch white, its moss gone gold; the willow grey-green
const COATS = [null,
  (r, g, b) => { const L = 0.3 * r + 0.59 * g + 0.11 * b, k = ss((L - 0.12) / 0.4), pink = r > g * 1.32 && r > 0.5; if (pink) return [r, g, b]; if (g > r * 1.06 && g > b * 1.2) return [lerp(0.5, 0.88, k), lerp(0.4, 0.74, k), lerp(0.14, 0.36, k)]; return [lerp(0.24, 0.95, k), lerp(0.2, 0.91, k), lerp(0.18, 0.82, k)]; },
  (r, g, b) => { const L = 0.3 * r + 0.59 * g + 0.11 * b, k = ss((L - 0.1) / 0.42), pink = r > g * 1.32 && r > 0.5; if (pink) return [r * 0.95, g, b]; if (g > r * 1.06 && g > b * 1.2) return [lerp(0.34, 0.72, k), lerp(0.46, 0.82, k), lerp(0.24, 0.5, k)]; return [lerp(0.24, 0.66, k), lerp(0.24, 0.66, k), lerp(0.18, 0.52, k)]; }];
const coat = (D, kind) => { if (!COATS[kind]) return D; const k = '_coat' + kind; if (D[k]) return D[k]; const C = new Float32Array(D.C.length); for (let i = 0; i < C.length; i += 3) { const [r, g, b] = COATS[kind](D.C[i], D.C[i + 1], D.C[i + 2]); C[i] = r; C[i + 1] = g; C[i + 2] = b; } return (D[k] = { ...D, C }); };
const RISE = 6.6;

export class OldOne {
  // R: the level's rule. kind 0 oak, 1 birch, 2 willow. x, y, a: where, and which way it faces (for one lying down, which way its feet are)
  constructor(R, kind, x, y, a, st = 'lie') {
    Object.assign(this, { R, kind, x, y, a, st, t: kind * 3.1, tt: 0, v: 0, lean: 0, drop: 0, roll: 0, twist: 0, nod: 0, lid: st === 'up' ? 0.25 : 1, want: null, spr: {}, hold: [null, null], fly: null, sat: st === 'sit', look: null, gait: 0, onStep: null, jobs: [], shown: true, blink: 2 }); this.feet = [0, 1].map((i) => ({ ...this.home(i), z: 0, p: 0, k: 1 }));
    const S = (this.root = new THREE.Group()); R.root.add(S); this.m0 = toonMaterial({ vcol: true, double: true }); this.mG = toonMaterial({ vcol: true, double: true, glow: 1.25 });
    const grp = (par) => { const q = new THREE.Group(); par.add(q); return q; }, put = (pair, par, px = 0, py = 0, pz = 0, m = this.m0) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const q = new THREE.Mesh(g, m); q.position.set(px, pz, py); par.add(q); return q; };   // places as the shapes have them: x to its side, y ahead, z up
    this.put = put; this.pel = new THREE.Object3D(); this.tr = grp(S); this.up = grp(this.tr); this.up.position.y = -J.waist[1]; this.crown = grp(this.up); this.crown.position.y = 2480; this.mL = toonMaterial({ vcol: true, double: true, leaf: true, own: true, surface: true }); { const c = put(W.oldCrown(kind), this.crown, 0, 0, -2480, this.mL), g = c.geometry; if (!g.attributes.aKind) g.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); put(W.oldFringe(kind), this.crown, 0, 0, -2480); }
    this.eyes = [-1, 1].map((e) => { const q = grp(this.up); q.position.set(e * 180, 1965, 392); const ball = grp(q); put(W.oldEye(), ball); const gl = put(W.oldEyeGlow(), ball, 0, 0, 0, this.mG); const lid = put(W.oldLid(kind), q); const b = put(W.oldBrow(kind), this.up, e * 205, 400, 2120); b.scale.x = e; b.rotation.z = -e * 0.12; return { q, ball, lid, b, e, gl }; });
    { const h = (this.hut = grp(this.up)), [hx, hy, hz, ry] = [[330, 330, 2490, 0.55], [-340, 300, 2470, -0.6], [300, 380, 2560, 0.5]][kind]; h.position.set(hx, hz, hy); h.rotation.y = ry; put(W.oldHut(kind), h); put(W.oldHutGlow(), h, 0, 0, 0, this.mG); this.folk = grp(h); this.folk.position.set(60, 8, 178); this.gn = gnome(kind * 2 + 1); this.folk.add(this.gn); this.gt = kind; }
    this.arms = [0, 1].map((i) => ({ i, e: i ? 1 : -1, up: new THREE.Matrix4(), lo: new THREE.Matrix4(), hand: new THREE.Matrix4(), p: null, d: V3(0, -1, 0), n: V3(0, 0, 1) })); this.legs = [0, 1].map((i) => ({ i, e: i ? 1 : -1, th: new THREE.Matrix4(), sh: new THREE.Matrix4(), ft: new THREE.Matrix4() }));
    S.visible = false; loadRig('old').then((D) => { if (!D || R.gone) return; const Rg = new Rigged(coat(D, kind)); Rg.bind(this.bind()); S.add(Rg.mesh); this.rig = Rg; S.visible = true; }); this.tick(0.016);
  }
  bind() {
    const m4 = (p) => new THREE.Matrix4().makeTranslation(...p), L = [m4(J.pel), m4(J.waist)];
    for (const e of [-1, 1]) { const P = (k) => V3(J[k][0] * e, J[k][1], J[k][2]), s = P('sh'), el = P('el'), w = P('wr'), n = bend(s, el, w), a = new THREE.Matrix4(), b = new THREE.Matrix4(), h = new THREE.Matrix4(); frame(a, s, el, n); frame(b, el, w, n); frame(h, w, P('tip'), V3(-e * 0.55, 0, 0.83)); L.push(a, b, h); }
    for (const e of [-1, 1]) { const P = (k) => V3(J[k][0] * e, J[k][1], J[k][2]), h = P('hp'), k = P('kn'), an = P('an'), n = bend(h, k, an), a = new THREE.Matrix4(), b = new THREE.Matrix4(); frame(a, h, k, n); frame(b, k, an, n); L.push(a, b, m4([an.x, an.y, an.z])); } return L;
  }
  // ---- places, told from where it stands: x to its side, y up from the ground there, z ahead
  gh(x, y) { return this.R.gh(x, y); }
  at(x, y, z) { const c = Math.cos(this.a), s = Math.sin(this.a), mx = this.x + c * x + s * z, my = this.y - s * x + c * z; return this.R.abs(mx, my, this.base + y); }
  dir(x, y, z) { const c = Math.cos(this.a), s = Math.sin(this.a); return V3(c * x + s * z, y, -s * x + c * z); }
  home(i, x = this.x, y = this.y, a = this.a) { const e = i ? 1 : -1, c = Math.cos(a), s = Math.sin(a); return { x: x + c * e * HALF, y: y - s * e * HALF, a }; }
  sp(k, want, hz, dt, damp = 0.8) { const S = this.spr[k] || (this.spr[k] = { x: want, v: 0 }), w = hz * TAU; let n = Math.min(4, Math.ceil(dt / 0.012)); const h = dt / n; while (n--) { S.v += (w * w * (want - S.x) - 2 * damp * w * S.v) * h; S.x += S.v * h; } return S.x; }
  headAt() { return this.up.localToWorld(V3(0, 1950, 560)); }
  handAt(i) { return this.arms[i].w || this.at(i ? 900 : -900, 900, 200); }

  // ---- what it can be told
  // to walk to a place, and stop there facing a (or the way it came)
  go(x, y, v = 430, a = null) { this.want = { x, y, v, a }; }
  stop() { this.want = null; }
  wake() { this.st = 'rise'; this.tt = 0; }
  // a foot up, and down hard at (x, y)
  stomp(x, y) { if (this.st !== 'up' || this.jobs.length) return false; const c = Math.cos(this.a), s = Math.sin(this.a), dx = x - this.x, dy = y - this.y, side = c * dx - s * dy, i = side > 0 ? 1 : 0, F = this.feet[i]; if (this.feet.some((f) => f.k < 1)) return false; const d = Math.hypot(x - F.x, y - F.y), k = Math.min(1, 700 / (d || 1)); Object.assign(F, { x0: F.x, y0: F.y, a0: F.a, x1: F.x + (x - F.x) * k, y1: F.y + (y - F.y) * k, a1: this.a, k: 0, T: 1.15, h: 620, hard: 1 }); return true; }

  // ---- how it stands, one way and another
  P(p, q, tq, h, f) { return { p, q, tq, h, f }; }
  hands(L) { return L.map(([p, d, n]) => ({ p, d, n })); }
  // on its side, its face to whoever is on its right hand: one arm out under its head, the other over in front of it, its knees drawn up
  lie() { const br = Math.sin(this.t * 0.9), Y = Q4().setFromAxisAngle(UP, this.a), q = Y.clone().multiply(SIDE).multiply(eu(0, -0.2, 0)).multiply(Q4().setFromAxisAngle(V3(0, 0, 1), 0.075)); return this.P(this.at(0, 440 + 6 * br, 0), q, eu(0.05 + 0.02 * br, 0.02 * br, 0.03), this.hands([[this.at(640, 100 + 10 * br, -330), this.dir(0.55, -0.12, 0.8), this.dir(0.1, -1, 0)], [this.at(560, 70, -1560), this.dir(0.75, 0.05, -0.6), this.dir(0, 1, 0.1)]]), [{ p: this.at(420, 330, 470), q: q.clone().multiply(qx(0.35)) }, { p: this.at(250, 120, 640), q: q.clone() }]); }
  sitUp() { const Y = Q4().setFromAxisAngle(UP, this.a); return this.P(this.at(0, 360, 0), Y.clone().multiply(qx(-0.24)), qx(0.24), this.hands([-1, 1].map((e) => [this.at(e * 800, 150, -330), this.dir(e * 0.3, -0.3, -0.9), this.dir(0, -1, 0)])), [-1, 1].map((e) => ({ p: this.at(e * 340, ANK, 660), q: Y.clone().multiply(qx(-0.2)) }))); }
  // on a bank, its hands on its knees
  sit() { const br = Math.sin(this.t * 0.9), Y = Q4().setFromAxisAngle(UP, this.a); return this.P(this.at(0, 430, 0), Y.clone().multiply(qx(-0.06)), qx(0.16 + 0.02 * br), this.hands([-1, 1].map((e) => [this.at(e * 400, 700 + 8 * br, 430), this.dir(-e * 0.1, -0.5, 0.86), this.dir(0, -0.86, -0.5)])), [-1, 1].map((e) => ({ p: this.at(e * 380, ANK, 560), q: Y.clone() }))); }
  crouch() { const Y = Q4().setFromAxisAngle(UP, this.a); return this.P(this.at(0, 600, 330), Y.clone().multiply(qx(0.55)), qx(0.3), this.hands([-1, 1].map((e) => [this.at(e * 620, 170, 980), this.dir(-e * 0.2, -0.35, 0.9), this.dir(0, -1, 0.2)])), [-1, 1].map((e) => ({ p: this.at(e * HALF, ANK, 430), q: Y.clone() }))); }
  stand(dt) {
    const F = this.feet, br = Math.sin(this.t * 1.1 + this.kind), R = this.R, g = F.map((f) => this.gh(f.x, f.y)), lo = Math.min(g[0], g[1]) * 0.7 + Math.max(g[0], g[1]) * 0.3; const fl = this.fly !== null; if (fl) { this.base = this.fly; this.spr.base = { x: lo, v: 0 }; } else this.base = this.sp('base', lo, 2.2, dt, 1);
    const lift = F[0].k < 1 ? 0 : F[1].k < 1 ? 1 : -1, bx = this.x, by = this.y, sway = this.sp('sway', lift < 0 ? 0 : (lift ? -1 : 1) * 78, 1.1, dt, 0.9), drop = this.sp('drop', this.drop + 40 + (this.v > 30 ? 40 * Math.abs(Math.cos(this.gait)) : 0), 1.3, dt), lean = this.sp('lean', this.lean + 0.03 + this.v * 0.00022, 0.9, dt), roll = this.sp('roll', this.roll + (lift < 0 ? 0 : (lift ? 1 : -1) * 0.045), 0.9, dt), tw = this.sp('tw', this.twist, 0.9, dt); void bx; void by; void R;
    const sw = this.v > 30 ? Math.sin(this.gait) * clamp(this.v / 300, 0, 1) : 0, pel = this.at(sway, 930 - drop + 8 * br, -lean * 260); return this.P(pel, eu(lean * 0.4, this.a + tw * 0.3, roll), eu(lean * 0.7 + 0.014 * br + this.sp('nod', this.nod, 1, dt), tw * 0.7, -roll * 1.2),
      this.hands([-1, 1].map((e) => [this.at(e * (840 + 30 * br), 880 - drop * 0.6 + 14 * br + 60 * Math.abs(sw), 190 + e * sw * 460), this.dir(e * 0.12, -1, 0.24 + e * sw * 0.3), this.dir(-e * 0.6, 0, 0.8)])), F.map((f, i) => ({ p: R.abs(f.x, f.y, (fl ? this.fly : g[i]) + ANK + f.z), q: eu(f.p, f.a, 0) })));
  }
  up2(dt, k) { const p = this.stand(dt); p.tq.multiply(qx(-0.2 * k)); p.h = this.hands([-1, 1].map((e) => [this.at(e * 780, 2780, -80), this.dir(e * 0.3, 1, -0.1), this.dir(-e, 0, 0.2)])); return p; }   // a stretch
  mix(a, b, k) { const o = this.P(a.p.clone().lerp(b.p, k), a.q.clone().slerp(b.q, k), a.tq.clone().slerp(b.tq, k), a.h.map((h, i) => ({ p: h.p.clone().lerp(b.h[i].p, k), d: h.d.clone().lerp(b.h[i].d, k).normalize(), n: h.n.clone().lerp(b.h[i].n, k) })), a.f.map((f, i) => ({ p: f.p.clone().lerp(b.f[i].p, k), q: f.q.clone().slerp(b.f[i].q, k) }))); return o; }

  // ---- every frame, on every machine
  tick(dt) {
    this.t += dt; this.tt += dt; if (this.st !== 'up') { const h = this.gh(this.x, this.y); this.base = (this.base === undefined ? h : lerp(this.base, h, Math.min(1, dt * 6))) + 0; } let P;
    if (this.st === 'lie') P = this.lie(); else if (this.st === 'sit') P = this.sit();
    else if (this.st === 'rise') { const t = this.sat ? this.tt + 1.9 : this.tt, up = () => (this.sat ? this.sit() : this.sitUp()); if (t < 0.6) P = this.lie(); else if (t < 2.0) P = this.mix(this.lie(), this.sitUp(), ss((t - 0.6) / 1.4)); else if (t < 2.5) P = up(); else if (t < 3.7) { const k = ss((t - 2.5) / 1.2); P = this.mix(up(), this.crouch(), k); [0, 1].forEach((i) => { P.f[i].p.y += 130 * Math.sin(Math.PI * seg(t, 2.5 + i * 0.5, 3.1 + i * 0.5)); }); }
      else { const c = this.crouch(); this.stood(); this.st = 'up'; this.from = c; this.ft = 0; this.stretch = 2.9; P = c; } }
    if (this.st === 'up') { this.walk(dt); P = this.stand(dt); if (this.stretch > 0) { this.stretch -= dt; const k = ss(seg(this.stretch, 0, 0.8)) * ss(seg(2.0 - this.stretch, 0, 0.8)); if (k > 0) P = this.mix(P, this.up2(0.0001, 1), k); } if (this.from) { this.ft += dt; const k = ss(this.ft / 1.15); if (k >= 1) this.from = null; else { const f = P.f; P = this.mix(this.from, P, k); P.f = f; } } }
    this.pose(P, dt);
  }
  // it is on its feet: from here on they are planted
  stood() { const c = Math.cos(this.a), s = Math.sin(this.a); this.x += s * 430; this.y += c * 430; void c; this.feet = [0, 1].map((i) => ({ ...this.home(i), z: 0, p: 0, k: 1 })); this.spr = {}; this.base = undefined; this.base = this.gh(this.x, this.y); this.spr.drop = { x: 330, v: 0 }; }
  walk(dt) {
    const w = this.want, F = this.feet; let vx = 0, vy = 0;
    if (w) { const dx = w.x - this.x, dy = w.y - this.y, d = Math.hypot(dx, dy); if (d > 30) { const a = Math.atan2(dx, dy), da = norm(a - this.a), v = w.v * clamp(d / 420, 0.24, 1) * clamp(1.25 - Math.abs(da), 0.05, 1); this.v += (v - this.v) * Math.min(1, dt * 2.4); this.a = norm(this.a + clamp(da, -0.85 * dt, 0.85 * dt)); vx = Math.sin(this.a) * this.v; vy = Math.cos(this.a) * this.v; if (Math.abs(da) > 1.2) vx = vy = 0; const st = Math.min(this.v * dt, d); this.x += dx / d * st * clamp(1.25 - Math.abs(da), 0, 1); this.y += dy / d * st * clamp(1.25 - Math.abs(da), 0, 1); }
      else { this.v = 0; const a = w.a; if (a === null || Math.abs(norm(a - this.a)) < 0.02) { this.want = null; if (w.done) w.done(); } else this.a = norm(this.a + clamp(norm(a - this.a), -0.9 * dt, 0.9 * dt)); } } else this.v += (0 - this.v) * Math.min(1, dt * 4);
    this.gait += dt * (this.v > 20 ? Math.PI / 0.62 : 0);
    for (let i = 0; i < 2; i++) { const f = F[i]; if (f.k >= 1) continue; f.k = Math.min(1, f.k + dt / f.T); const h = f.hard, k = f.k, u = h ? ss(seg(k, 0, 0.56)) * 0.5 + 0.5 * seg(k, 0.7, 0.84) ** 1.6 : ss(k); f.x = lerp(f.x0, f.x1, u); f.y = lerp(f.y0, f.y1, u); f.a = f.a0 + norm(f.a1 - f.a0) * u; f.z = h ? f.h * (k < 0.7 ? ss(k / 0.56) : 1 - seg(k, 0.7, 0.84) ** 2) : Math.sin(Math.PI * k ** 0.86) * f.h; f.p = h ? 0.4 * (k < 0.7 ? ss(k / 0.4) : 1 - seg(k, 0.7, 0.84)) : 0.42 * Math.sin(k * Math.PI) * (k < 0.5 ? 1 : -0.6); if (h && k >= 0.84 && !f.hit) { f.hit = 1; f.z = 0; if (this.onStep) this.onStep(f.x, f.y, 1); } if (f.k >= 1) { f.z = f.p = 0; if (!h && this.onStep) this.onStep(f.x, f.y, 0); f.hard = f.hit = 0; } }
    if (F[0].k >= 1 && F[1].k >= 1 && this.fly === null) { const T = 0.62, e = [0, 1].map((i) => { const h = this.home(i, this.x + vx * T * 0.5, this.y + vy * T * 0.5); return Math.hypot(h.x - F[i].x, h.y - F[i].y) + 260 * Math.abs(norm(h.a - F[i].a)); }), i = Math.abs(e[0] - e[1]) < 6 ? (this.last ? 0 : 1) : e[0] > e[1] ? 0 : 1; if (e[i] > (this.v > 60 ? 130 : 90)) { const h = this.home(i, this.x + vx * T * 1.35, this.y + vy * T * 1.35); Object.assign(F[i], { x0: F[i].x, y0: F[i].y, a0: F[i].a, x1: h.x, y1: h.y, a1: h.a, k: 0, T, h: 150 + Math.min(220, this.v * 0.4) }); this.last = i; } }
    if (this.fly !== null) this.feet.forEach((f, i) => { const h = this.home(i); f.x = h.x; f.y = h.y; f.a = h.a; f.k = 1; f.z = 0; });
  }
  pose(P, dt) {
    const pel = this.pel; pel.position.copy(P.p); pel.quaternion.copy(P.q); pel.updateMatrixWorld(true); const T = this.tr; T.position.copy(V3(0, J.waist[1] - J.pel[1], 0).applyMatrix4(pel.matrixWorld)); T.quaternion.copy(P.q).multiply(P.tq); T.updateMatrixWorld(true);
    const inT = (v) => v.applyQuaternion(T.quaternion);
    for (const A of this.arms) { const s = T.localToWorld(V3(A.e * J.sh[0], J.sh[1] - J.waist[1], J.sh[2])), H0 = this.hold[A.i], H = typeof H0 === 'function' ? H0() : H0, w = H || P.h[A.i], k = H && H.rate ? 1 - Math.exp(-H.rate * dt) : 1 - Math.exp(-(this.st === 'up' ? 7 : 26) * dt); if (!A.p) { A.p = w.p.clone(); A.d.copy(w.d); A.n.copy(w.n); } A.p.lerp(w.p, k); A.d.lerp(w.d, k).normalize(); A.n.lerp(w.n, k); if (A.n.lengthSq() < 0.01) A.n.copy(w.n); const [el, wr, n] = ik(s, A.p, A1, A2, inT(V3(A.e * 0.55, this.st === 'lie' ? -0.1 : 0.3, -0.75))); frame(A.up, s, el, n); frame(A.lo, el, wr, n); frame(A.hand, wr, wr.clone().addScaledVector(A.d, 400), A.n); A.w = wr; }
    this.legs.forEach((Q, i) => { const hp = V3(Q.e * J.hp[0], 0, 0).applyMatrix4(pel.matrixWorld), f = P.f[i], fw = V3(Q.e * 0.2, 0.12, 1).applyQuaternion(this.st === 'up' ? eu(0, this.feet[i].a, 0) : P.q).add(V3(0, this.st === 'up' ? 0 : this.st === 'lie' ? 0.15 : 0.6, 0)), [kn, an, n] = ik(hp, f.p, L1, L2, fw); frame(Q.th, hp, kn, n); frame(Q.sh, kn, an, n); Q.ft.makeRotationFromQuaternion(f.q).setPosition(an); Q.an = an; Q.kn = kn; });
    if (this.rig) this.rig.pose([pel.matrixWorld, T.matrixWorld, ...this.arms.flatMap((A) => [A.up, A.lo, A.hand]), ...this.legs.flatMap((Q) => [Q.th, Q.sh, Q.ft])]); this.face(dt);
  }
  face(dt) {
    const lid = this.sp('lid', this.lid, 1.6, dt, 0.8), P = this.R.g.player.pos, at = this.look || P; if ((this.blink -= dt) < 0) this.blink = 2.4 + Math.random() * 3.4; const bl = this.blink < 0.16 ? 1 : 0;
    for (const E of this.eyes) { const v = lid > 0.85 ? V3(0, -0.3, 1) : E.q.worldToLocal(at.clone()).normalize(); E.ball.rotation.set(clamp(-Math.asin(clamp(v.y, -1, 1)), -0.45, 0.45), clamp(Math.atan2(v.x, v.z), -0.55, 0.55), 0); const k = Math.max(lid, bl); E.lid.rotation.x = lerp(-0.5, 1.3, clamp(k, -0.2, 1)); E.gl.visible = k < 0.5; E.b.rotation.z = -E.e * (0.12 + 0.22 * (this.cross || 0)); E.b.position.y = 2120 + 26 * (1 - lid) - 30 * (this.cross || 0); }
    this.crown.rotation.z = 0.02 * Math.sin(this.t * 0.8 + this.kind); this.crown.rotation.x = 0.016 * Math.sin(this.t * 0.63);
    const near = P.distanceTo(this.tr.position) < 5200 && this.st !== 'lie'; this.folk.visible = near; if (near) { this.gt += dt; animateCharacter(this.gn, this.gt, 0, { preview: true, rest: true }); const r = this.gn.userData.rig; if (r) { const w = Math.sin(this.gt * 0.7) > -0.2 ? 1 : 0; r.armR.rotation.x = -2.6 * w; r.armR.rotation.z = w * (0.3 * Math.sin(this.gt * 8)); } }
  }
  dispose() { if (this.rig) this.rig.dispose(); this.m0.dispose(); this.mL.dispose(); this.mG.dispose(); }
}
export { RISE };
