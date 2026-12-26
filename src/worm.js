// (NOTES 490) The Great Rootworm, in the floor of the old deep. It goes about under the loose earth, and the earth stands up over it where it is; it
// comes after whoever it has heard, comes up under them jaws first, over in an arch, and down again a good way off. It does not care what it eats: lead
// it through the horde. It cannot come up through the old miners' flat stones; if you stand on one it goes right over you instead.
//
// WormBody is the worm itself, strung on the way its head has gone (the boss of the next level too). Worm is what it does here: the host says where it is
// making for and when it comes up, everyone plays that.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { Rigged, loadRig } from './rigged.js';
import * as W from './props_worm.js';
import { C, DEEP, SLABS } from './ch4_mine.js';

const GAP = 20, UP = V3(0, 1, 0), DUST = [0.46, 0.38, 0.36], EARTH = [[0.37, 0.29, 0.27], [0.29, 0.23, 0.22], [0.5, 0.4, 0.36], [0.43, 0.3, 0.21]];
export const WR = 250, STEP = 232;   // how thick it is (half), how far from one ring to the next (tools/blender/beh_worm.py has the same)
const HINGE = [[0, 110, 170], [-206, -84, 120], [206, -84, 120], [0, -24, -30]], M4 = () => new THREE.Matrix4();
const _m = M4(), _n = M4(), _f = V3(), _u = V3(), _p = V3(), _s = V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _a = V3(), _b = V3();
// (NOTES 493) The worm itself: one carved body on bones (public/beh_worm.json), strung along the way its head has gone. rep: how often the middle of it
// is laid again (1: fourteen rings, 2: twenty, 3: twenty-six). Its eyes, and the light in its sides, are beads that ride on it.
export class WormBody {
  constructor(Ru, { rep = 1, s = 1 } = {}) {
    this.R = Ru; this.s = s; this.n = 14 + 6 * (rep - 1); this.G = new THREE.Group(); this.G.visible = false; Ru.root.add(this.G); this.B = Array.from({ length: 5 + this.n }, M4); this.rest = this.B.map((_, i) => (i > 4 ? M4().makeTranslation(0, 0, -STEP * (i - 4)) : i ? M4().makeTranslation(...HINGE[i - 1]) : M4()));
    this.T = []; this.S = []; this.open = 0; this.out = 0; this.sd = V3(1, 0, 0); this.at = V3(); this.f = V3(0, 0, 1); this.len = STEP * s * (this.n + 2.6); this.lit = 1; this.look = null;
    loadRig('worm', rep).then((D) => { if (!D || Ru.gone) return; const rg = new Rigged(D); rg.bind(this.rest); this.G.add(rg.mesh); this.rig = rg; this.beads(D.points); });
  }
  beads(P) {
    const inst = (pair, n, glow) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; const m = new THREE.InstancedMesh(g, toonMaterial({ vcol: true, instanced: true, glow }), n); m.frustumCulled = false; m.geometry.userData.keep = true; m.userData.noShadow = true; this.G.add(m); return m; };
    this.eyes = []; for (const [x, y, z, r, a, b, c] of P.eye || []) for (const e of [1, -1]) this.eyes.push({ c: V3(x * e, y, z).sub(V3(...HINGE[0])), o: V3(a * e, b, c).normalize(), r }); this.eM = inst(W.eye(), this.eyes.length, 0.85);
    this.pits = []; const [px, py, pz, pr] = P.pit || [110, 200, -20, 26]; for (let i = 0; i < this.n - 2; i++) for (const e of [1, -1]) this.pits.push({ i, c: V3(px * e, py, pz), o: V3(px * e, py, 0).normalize(), r: pr }); this.pM = inst(W.bead(), this.pits.length + 1, 1.1);
  }
  // it begins afresh, along a way of its own: way(u) gives where its head is at u; from u0 back
  lay(way, u0, du) { this.T = []; this.S = []; let q = way(u0), l = 0; const sd = this.sd.clone(); for (let i = 1; i < 900 && l < this.len + 200; i++) { const p = way(u0 - du * i); l += p.distanceTo(q); q = p; this.T.push(p); this.S.push(sd); } this.at.copy(way(u0)); }
  // its head is here now, going that way
  go(p) { const L = this.T; this.f.copy(p).sub(this.at); if (this.f.lengthSq() < 0.01) this.f.set(0, 0, 1); this.f.normalize(); if (!L.length || L[0].distanceTo(this.at) > GAP) { L.unshift(this.at.clone()); this.S.unshift(this.sd.clone()); if (L.length > this.len / GAP + 60) { L.pop(); this.S.pop(); } } this.at.copy(p); }
  set(o, p, f, k, sd) { _u.crossVectors(f, sd).normalize(); _m.makeBasis(_a.crossVectors(_u, f).normalize(), _u, f); _q.setFromRotationMatrix(_m); o.compose(p, _q, _s.set(k, k, k)); }
  // every bone of it, from where its head is (this.at, looking this.f) back along the way it came (T, and which way is its side there, S)
  pose(gy, time) {
    const B = this.B, s = this.s, o = this.open, sh = o > 0.5 ? 0.03 * Math.sin(time * 23) : 0, L = this.T, S = this.S; this.set(B[0], this.at, this.f, s, this.sd);
    const J = (i, x, y, z = 0, dz = 0) => { const h = HINGE[i - 1]; B[i].multiplyMatrices(B[0], _n.makeRotationFromEuler(_e.set(x, y, z)).setPosition(h[0], h[1], h[2] + dz)); }; J(1, -(0.62 * o + sh), 0); J(2, 0.30 * o - sh, -(0.60 * o)); J(3, 0.30 * o + sh, 0.60 * o); J(4, 0.10 * Math.sin(time * 5) * o, 0.16 * Math.sin(time * 3.3) * o, 0.2 * Math.sin(time * 2.1), 190 * this.out);
    let i = 0, l = 0, a = this.at, b = L[0] || this.at, e = a.distanceTo(b); for (let k = 0; k < this.n; k++) { const d = STEP * s * (k + 1); while (l + e < d && i < L.length - 1) { l += e; i++; a = b; b = L[i]; e = a.distanceTo(b); } const t = e > 0 ? clamp((d - l) / e, 0, 1) : 0; _p.copy(a).lerp(b, t); const c = L[Math.min(L.length - 1, i + 6)] || b, h = i > 6 ? L[i - 6] : this.at; _f.copy(h).sub(c); if (_f.lengthSq() < 1) _f.copy(this.f); _f.normalize(); this.set(B[5 + k], _p, _f, s * (1 + 0.03 * Math.sin(time * 4.4 - k * 0.8)), S[i] || this.sd); }
    if (this.rig) this.rig.pose(B); this.shine(time);
  }
  shine(time) {
    if (!this.eM) return; const o = this.open, me = this.look || this.R.g.player.pos, H = this.B[1]; _n.copy(H).invert(); const v = _a.copy(me).applyMatrix4(_n);
    this.eyes.forEach((q, i) => { _b.copy(v).sub(q.c).normalize(); const f = _f.copy(q.o).lerp(_b, _b.dot(q.o) > 0.1 ? 0.45 : 0).normalize(), x = _u.set(0, 1, 0).addScaledVector(f, -f.y).normalize(), r = q.r * (1 + 0.08 * o); _m.makeBasis(_s.crossVectors(x, f).normalize(), x, f); const bl = this.lit * (Math.sin(time * 0.9 + 0.4) > 0.985 ? 0.12 : 1); _m.scale(_p.set(r, r * Math.max(0.1, bl), r * 0.86)).setPosition(q.c.x, q.c.y, q.c.z); this.eM.setMatrixAt(i, _m.premultiply(H)); }); this.eM.instanceMatrix.needsUpdate = true; this.eM.material.uniforms.uGlow.value = 0.35 + 0.55 * this.lit;
    this.pits.forEach((q, i) => { const k = 0.62 + 0.38 * Math.max(0, Math.sin(time * 3.2 - q.i * 0.62)), r = q.r * (0.75 + 0.35 * k) * (q.i > 9 + this.n - 14 ? 0.7 : 1); _q.setFromUnitVectors(_p.set(0, 0, 1), q.o); _m.compose(_f.copy(q.c).addScaledVector(q.o, -4), _q, _s.set(r, r, r * 0.6)); this.pM.setMatrixAt(i, _m.premultiply(this.B[5 + q.i])); }); _m.makeScale(66, 66, 26).setPosition(0, 0, -34); this.pM.setMatrixAt(this.pits.length, _m.premultiply(this.B[0])); this.pM.instanceMatrix.needsUpdate = true; this.pM.material.uniforms.uGlow.value = (0.75 + 0.5 * o + 0.12 * Math.sin(time * 7)) * this.lit;
  }
  off() { if (this.rig) this.rig.dispose(); for (const m of [this.eM, this.pM]) if (m) { m.material.dispose(); m.dispose(); } }
}

const V = 790, WARN = 0.95, FLY = 1.2, BITE = 430, HP = 11, AWAY = 11;
export class Worm {
  constructor(Ru) {
    this.R = Ru; this.B = new WormBody(Ru); this.st = 'off'; this.t = 0; this.p = [0, C.y + 1500]; this.a = 0; this.aim = [0, C.y]; this.wait = 1.6; this.toT = 0; this.hum = 0; this.mt = 0; this.md = 0;
    const inst = (k) => { const q = W.clods(k), m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(q[0], q[1])], toonMaterial({ vcol: true, double: true, instanced: true }), 44); m.count = 0; m.frustumCulled = false; m.geometry.userData.keep = true; Ru.root.add(m); return m; }; this.K = [0, 1, 2].map(inst); this.M = [];
    this.holes = [0, 1, 2, 3].map(() => { const m = Ru.piece(W.crater(330), Ru.root); m.visible = false; return { m, t: 99 }; }); this.hi = 0;
    const T = (this.T = Ru.target({ x: 0, y: 0, r: 250, h: 520, hp: HP, bulk: true, col: [1, 0.7, 0.35] })); T.worm = true; T.shut = true;
  }
  off() { this.B.off(); for (const m of this.K) { m.removeFromParent(); m.material.dispose(); m.dispose(); } }
  g(x, y) { return this.R.gh(x, y); }

  // ================================================================ what everyone is told
  told([st, ...a]) {
    const Ru = this.R, g = Ru.g;
    if (st === 'to') { this.aim = [a[0], a[1]]; return; }
    this.st = st; this.t = 0;
    if (st === 'dig') { this.p = [a[0], a[1]]; this.aim = [a[2], a[3]]; this.a = Math.atan2(a[2] - a[0], a[3] - a[1]); return; }
    if (st === 'up') { const [x, y, h, L] = a; this.p = [x, y]; this.a = h; this.L = L; this.H = 0.52 * L + 230; this.z0 = this.g(x, y); this.did = 0; const dx = Math.sin(h), dy = Math.cos(h); this.way = (u) => { const w = Ru.abs(x + dx * u, y + dy * u, this.z0 + 4 * this.H * (u / L) * (1 - u / L)); return w; }; this.B.sd.copy(UP).cross(V3(dx, 0, dy)).normalize(); this.B.lay(this.way, -150, 6); Ru.loud('S_WormRumble', Ru.abs(x, y, this.z0), 1.4, 1); g.shakeAt(Ru.abs(x, y, this.z0), 500); return; }
    if (st === 'out') { const y0 = C.y + C.R - 2300, y1 = C.y + C.R + 60, z = this.g(0, C.y + C.R - 900); this.way = (u) => Ru.abs(26 * Math.sin(u * 0.002), y0 + u, z - 620 + 1000 * ease(clamp(u / 1700, 0, 1))); this.wall = y1 - y0; this.B.sd.copy(UP).cross(V3(0, 0, 1)).normalize(); this.B.lay(this.way, -200, 16); this.did = 0; Ru.loud('S_WormRumble', Ru.abs(0, y0 + 900, z), 1.7, 0.85); return; }
    if (st === 'hurt') { const p = this.B.at.clone(); Ru.loud('S_WormRoar', p, 1.5, 1.35); g.fx.flash(p, [1, 0.7, 0.3], 900, 0.2, true); Ru.chips(p, 22, [[0.43, 0.3, 0.21], [0.79, 0.6, 0.38], [1, 0.65, 0.23]], 900, 40); g.player.behPay(6, p, this.paid = (this.paid || 0) + 1); this.st = 'flee'; this.u0 = Math.max(0, this.u || 0); }
  }
  hit(at) { this.R.g.fx.sparks(at, UP, [1, 0.75, 0.4], 5); }

  // ================================================================ the host
  stone(x, y, e = 0) { for (const s of SLABS) if (Math.hypot(x - s[0], y - s[1]) < s[2] + e) return s; return null; }
  inside(x, y, e = 520) { return Math.hypot(x - C.x, y - C.y) < C.R - e; }
  // who is it after: somebody down here; now and then where the horde is thickest
  prey() { const Ru = this.R, Ps = Ru.players().filter((p) => Ru.place(p) === 2); if (!Ps.length) return null; this.turn = (this.turn || 0) + 1; if (this.turn % 4 === 0) { const c = Ru.crowd(300, 3400); if (c) { const [x, y] = Ru.loc(c.pos || c); if (this.inside(x, y) && !this.stone(x, y, 120)) return { at: () => [x, y] }; } } const P = Ps[Math.floor(Math.random() * Ps.length)], me = Ru.g.player; return { at: () => { const v = P === me.pos ? me.vel : null, [x, y] = Ru.loc(P); return v ? [x + v.x * 0.55, y + v.z * 0.55] : [x, y]; } }; }
  run(dt, on) {
    const Ru = this.R; if (this.st === 'off' || this.st === 'wait') { if (!on) return; if ((this.wait -= dt) > 0) return; const Q = this.prey(); if (!Q) { this.wait = 0.6; return; } this.Q = Q; const [x, y] = this.fit(...Q.at()); Ru.cue('worm', ['dig', ...this.p.map(Math.round), Math.round(x), Math.round(y)]); return; }
    if (this.st === 'away') { if (this.t > AWAY && on) { Ru.set(this.T, 0); this.st = 'wait'; this.wait = 0.4; } return; }
    if (this.st === 'dig') {
      if (!on) { this.st = 'wait'; return; } const [tx, ty] = this.Q.at(), S = this.stone(tx, ty, 40), [x, y] = this.fit(tx, ty), d = Math.hypot(x - this.p[0], y - this.p[1]);
      if ((this.toT -= dt) <= 0) { this.toT = 0.28; if (Math.hypot(x - this.aim[0], y - this.aim[1]) > 50) Ru.cue('worm', ['to', Math.round(x), Math.round(y)]); }
      if ((d < 170 && this.t > 0.8) || this.t > 7.5) this.leap(S, tx, ty);
      return;
    }
    if (this.st === 'up') {
      const [x, y] = this.p, X = x + Math.sin(this.a) * this.L, Y = y + Math.cos(this.a) * this.L; if (!(this.did & 4) && this.t >= WARN) { this.did |= 4; this.eat(x, y); } if (!(this.did & 8) && this.t >= WARN + FLY) { this.did |= 8; this.eat(X, Y); }
      if (this.t > WARN + FLY * 2 + 0.7) { this.p = [X, Y]; this.st = 'wait'; this.wait = rnd(0.5, 1.4); }
    }
  }
  // the place to make for: not off the floor of it, and beside a stone rather than on it
  fit(x, y) { const S = this.stone(x, y, 300); if (S) { let a = Math.atan2(this.p[0] - S[0], this.p[1] - S[1]); const r = S[2] + 400; for (let i = 0; i < 12; i++) { const b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5, u = S[0] + Math.sin(b) * r, v = S[1] + Math.cos(b) * r; if (this.inside(u, v)) return [u, v]; } } const d = Math.hypot(x - C.x, y - C.y), m = C.R - 620; return d > m ? [C.x + (x - C.x) * m / d, C.y + (y - C.y) * m / d] : [x, y]; }
  leap(S, tx, ty) {
    const Ru = this.R, [x, y] = this.p; let best = null, bs = -1e9; const a0 = S ? Math.atan2(S[0] - x, S[1] - y) : Math.hypot(tx - x, ty - y) > 60 ? Math.atan2(tx - x, ty - y) : this.a, L0 = S ? 2 * Math.hypot(S[0] - x, S[1] - y) : 1580;
    for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (S ? 0.06 : 0.38), L = clamp(L0 + (S ? (i % 3) * 90 : 0), 1300, 2300), u = x + Math.sin(a) * L, v = y + Math.cos(a) * L; const s = -i - (this.inside(u, v, 480) ? 0 : 100) - (this.stone(u, v, 330) ? 60 : 0); if (s > bs) { bs = s; best = [a, L, u, v]; } }
    const [a, L, u, v] = best, D = Ru.dmg(2.5), z = this.g(x, y), z2 = this.g(u, v); Ru.cue('worm', ['up', Math.round(x), Math.round(y), Math.round(a * 1000) / 1000, Math.round(L)]);
    Ru.g.hazards.marker(Ru.abs(x, y, z + 8), D, BITE, WARN, [1, 0.5, 0.2], 1); Ru.g.hazards.marker(Ru.abs(u, v, z2 + 8), D * 0.85, BITE, WARN + FLY, [1, 0.5, 0.2], 1);
  }
  eat(x, y) { const Ru = this.R, at = Ru.abs(x, y, this.g(x, y)); Ru.each(at, BITE + 20, (E, d) => { if (E.ai === 'Flyer' && E.pos.y > at.y + 900) return; const v = V3(E.pos.x - at.x, 0, E.pos.z - at.z).normalize(); v.y = 1.1; Ru.smash(E, d < BITE * 0.7 ? 12 : 5, v); if (!E.dead && !E.anchored) E.applyKnock(V3(v.x * 700, 700, v.z * 700)); }); }
  end() { this.R.cue('worm', ['out']); }

  // ================================================================ everyone
  hole(x, y) { const h = this.holes[this.hi++ % this.holes.length], z = this.g(x, y); h.t = 0; h.z = DEEP; h.m.visible = true; h.m.position.copy(this.R.abs(x, y, z)); h.m.rotation.y = rnd(0, 6); }
  spray(x, y, n, spd) { const Ru = this.R, g = Ru.g, at = Ru.abs(x, y, this.g(x, y) + 30); if (g.player.pos.distanceTo(at) > 8000) return; Ru.chips(at, n, EARTH, spd, 52); for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28); g.fx.add({ pos: at.clone().add(V3(Math.cos(a) * 160, 0, Math.sin(a) * 160)), vel: V3(Math.cos(a) * rnd(120, 420), rnd(200, 820), Math.sin(a) * rnd(120, 420)), gravity: 500, drag: 1.2, life: rnd(0.8, 1.5), size0: rnd(150, 240), size1: rnd(330, 520), c0: [...DUST, 0.7], c1: [...DUST, 0], fadeIn: 0.05, tex: 'FX_Puff', rotSpeed: rnd(-1, 1) }); } }
  frame(dt) {
    const Ru = this.R, g = Ru.g, B = this.B; this.t += dt; const T = this.T; T.shut = true; B.G.visible = false;
    if (this.st === 'dig') {
      const dx = this.aim[0] - this.p[0], dy = this.aim[1] - this.p[1], d = Math.hypot(dx, dy), h = Math.atan2(dx, dy); let e = h - this.a; e = Math.atan2(Math.sin(e), Math.cos(e)); this.a += clamp(e, -3.4 * dt, 3.4 * dt); const v = Math.min(V * Math.min(1, 0.35 + this.t), d / Math.max(dt, 0.001)) * (Math.abs(e) > 1 ? 0.55 : 1), wob = Math.sin(this.t * 5) * 0.22; this.p[0] += Math.sin(this.a + wob) * v * dt; this.p[1] += Math.cos(this.a + wob) * v * dt; if (d < 60) { this.p[0] += dx * Math.min(1, dt * 6); this.p[1] += dy * Math.min(1, dt * 6); }
      this.md += v * dt; if (this.md > 88 || (this.mt += dt) > 0.2) { this.md = 0; this.mt = 0; this.M.push({ x: this.p[0] + rnd(-26, 26), y: this.p[1] + rnd(-26, 26), t: 0, k: Math.floor(rnd(0, 3)), r: rnd(200, 260), h: rnd(0.8, 1.25), a: rnd(0, 6.28) }); if (this.M.length > 90) this.M.shift(); }
      const at = Ru.abs(this.p[0], this.p[1], this.g(...this.p) + 40); if (Math.random() < dt * 22) g.fx.dust(at.clone().add(V3(rnd(-150, 150), 0, rnd(-150, 150))), DUST, 130); if (Math.random() < dt * 14) Ru.chips(at, 2, EARTH, 420, 26); if ((this.hum -= dt) <= 0) { this.hum = 0.9; Ru.loud('S_WormDig', at, 1.1, rnd(0.92, 1.08)); g.shakeAt(at, 260); }
    } else if (this.st === 'up') {
      const [x, y] = this.p, L = this.L, X = x + Math.sin(this.a) * L, Y = y + Math.cos(this.a) * L, u = (this.u = (this.t - WARN) / FLY * L);
      if (this.t < WARN) { const at = Ru.abs(x + rnd(-300, 300), y + rnd(-300, 300), this.z0 + 20); if (Math.random() < dt * 40) g.fx.dust(at, DUST, 120); if (Math.random() < dt * 26) Ru.chips(at, 2, EARTH, 300 + 500 * this.t, 24); }
      if (u > -150) { B.go(this.way(u)); const k = u / L; B.open = k < 0.16 ? ease(clamp((k + 0.08) / 0.16, 0, 1)) : k < 0.42 ? 1 - ease(clamp((k - 0.2) / 0.16, 0, 1)) : k < 0.7 ? 0 : ease(clamp((k - 0.7) / 0.2, 0, 1)); B.G.visible = true; B.pose(this.z0, Ru.t);
        if (!(this.did & 1) && u > -20) { this.did |= 1; this.hole(x, y); this.spray(x, y, 26, 1100); Ru.loud('S_WormRoar', Ru.abs(x, y, this.z0 + 300), 1.6, rnd(0.95, 1.05)); g.shakeAt(Ru.abs(x, y, this.z0), 1500); } if (!(this.did & 2) && u > L - 40) { this.did |= 2; this.hole(X, Y); this.spray(X, Y, 22, 900); Ru.loud('S_WormDive', Ru.abs(X, Y, this.z0), 1.5, rnd(0.95, 1.05)); g.shakeAt(Ru.abs(X, Y, this.z0), 1300); }
        if (u > -40 && Math.random() < dt * 24) { const q = Math.random() < 0.5 ? [x, y] : [X, Y]; if (q[0] === x || u > L) g.fx.dust(Ru.abs(q[0] + rnd(-260, 260), q[1] + rnd(-260, 260), this.z0 + 20), DUST, 170); }
        T.pos.copy(B.at).addScaledVector(B.f, 160); T.shut = B.at.y < this.z0 - 120; }
    } else if (this.st === 'flee') {   /* it has had enough: on over and down, and quicker than it came */
      const u = this.u0 + this.t * 2.3 * this.L / FLY; if (u < this.L + B.len) { B.go(this.way(u)); B.open = this.t < 0.7 ? 1 : Math.max(0.1, 1 - (this.t - 0.7) * 3); B.G.visible = true; B.pose(this.z0, Ru.t); if (this.t < 1.2 && Math.random() < dt * 30) Ru.chips(B.at.clone().addScaledVector(B.f, -rnd(100, 900)), 2, [[0.48, 0.34, 0.24], [0.6, 0.44, 0.3], [0.79, 0.6, 0.38]], 520, 40); const X = this.p[0] + Math.sin(this.a) * this.L, Y = this.p[1] + Math.cos(this.a) * this.L; if (!(this.did & 2) && u > this.L - 40) { this.did |= 2; this.hole(X, Y); this.spray(X, Y, 22, 900); Ru.loud('S_WormDive', Ru.abs(X, Y, this.z0), 1.5, 1.1); g.shakeAt(Ru.abs(X, Y, this.z0), 1300); } } else { this.st = 'away'; this.t = 0; }
    } else if (this.st === 'out') {
      const u = this.t * 1950 - 200; if (u < this.wall + 1200 + B.len) { B.go(this.way(u)); B.open = u < this.wall - 900 ? 0.15 : u < this.wall + 200 ? 1 : 0.3; B.G.visible = true; B.pose(DEEP - 200, Ru.t); } const at = this.way(Math.min(u, this.wall)); if (u < this.wall && Math.random() < dt * 40) { g.fx.dust(at.clone().setY(DEEP + 40).add(V3(rnd(-300, 300), 0, rnd(-300, 300))), DUST, 220); Ru.chips(at.clone().setY(DEEP + 40), 3, EARTH, 700, 40); }
      if (!(this.did & 1) && u > 900) { this.did |= 1; Ru.loud('S_WormRoar', at, 1.8, 0.9); this.spray(0, C.y + C.R - 1300, 24, 1000); g.shakeAt(at, 1800); } if (!(this.did & 2) && u > this.wall - 420) { this.did |= 2; Ru.through(true); }
      if (Ru.host && u > 700 && u < this.wall + 2400) for (const E of g.enemies) { if (E.dead || E.remote || E.isBoss) continue; const [ex, ey] = Ru.loc(E.pos), hy = C.y + C.R - 2300 + u; if (Math.abs(ex) < 420 && ey < hy + 200 && ey > hy - 2600) Ru.smash(E, 14, V3(Math.sign(ex) || 1, 0.8, 0.4)); }
    }
    /* the earth over it: it stands up, and goes down again */ const n = [0, 0, 0]; for (const m of this.M) { m.t += dt; const u = clamp(m.t / 0.16, 0, 1), d = clamp((m.t - 0.75) / 1.5, 0, 1), h = u * (2 - u) * (1 - d * d) * m.h; if (h < 0.02) { m.gone = d >= 1; continue; } if (n[m.k] >= 44) continue; _q.setFromAxisAngle(UP, m.a); this.K[m.k].setMatrixAt(n[m.k]++, _m.compose(_p.copy(Ru.abs(m.x, m.y, this.g(m.x, m.y) - 70 * (1 - h))), _q, _s.set(m.r, m.r * h, m.r))); } if (this.M.some((m) => m.gone)) this.M = this.M.filter((m) => !m.gone); this.K.forEach((K, k) => { K.count = n[k]; K.visible = n[k] > 0; K.instanceMatrix.needsUpdate = true; });
    for (const h of this.holes) { if (h.t > 90) continue; h.t += dt; const k = h.t < 0.25 ? h.t / 0.25 : 1, q = clamp((h.t - 6) / 2, 0, 1); h.m.scale.set(0.5 + 0.5 * k, k, 0.5 + 0.5 * k); if (q > 0) h.m.scale.y = Math.max(0.02, 1 - q); if (q >= 1) { h.m.visible = false; h.t = 99; } }
  }
}
