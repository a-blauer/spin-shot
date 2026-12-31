// (NOTES 596) Under water everybody can swim. You: a jump goes more than twice as high and you sink slowly; jump again anywhere in the water and it is a stroke, up and the way you push, as often as you like; hold it and you hardly sink at
// all; hold the slide key and you go down like a stone. Currents carry whoever is in them (o.flow). They: whoever of the seafolk can swim comes over the roofs, swims round you when you are up in the water, darts through you and bites;
// when you are on the ground it comes down as well and fights on its feet. The horde is the host's as ever: a swimmer is held (Enemy.heldT) and moved here, its pose is the word 'swim' or 'dart' (sea_moves.js), and that goes over the wire.
//   new Swim(rule, { top, astray(x, y): how far off the map a place is, and which way is back, flow(p, out): the current at a place (world), balls(): [{ p, r }] what floats about and is to be kept clear of, maxY(): how far along the way is open (world z) })   frame(dt)   start(E, at, v)   off()
import * as THREE from 'three';
import { stance } from './kin.js';
import { WATER } from './body3d.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.random, rnd = (a, b) => a + R() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
// who can, how fast against their run, how far round you they go, how fast they come at you and how often; dive: how many times, before they land, they come down on somebody who stands on the ground
const CAN = { Finling: { k: 1.18, r: 470, dart: 1500, cd: [1.7, 3.3], cuts: 1.3, dive: () => (R() < 0.25 ? 0 : R() < 0.6 ? 1 : 2) }, Sharkman: { k: 1.30, r: 620, dart: 1750, cd: [1.9, 3.2], cuts: 1.6, dive: () => (R() < 0.5 ? 5 : 3) }, Eel: { k: 1.05, r: 540, dart: 1450, cd: [2.6, 4.2], cuts: 1.15, dive: () => (R() < 0.6 ? 2 : 1) }, Puffer: { k: 0.95, r: 420, dart: 900, cd: [3.5, 6], dive: () => 0 } };
const HIGH = 270, CELL = 100, _a = V3(), _b = V3(), _f = V3();
export class Swim {
  constructor(Ru, o) {
    this.R = Ru; this.o = o; const g = (this.g = Ru.g); this.L = []; this.t = 0; this.top = o.top; this.pf = V3(); this.sT = -9; this.roofs = new Map(); g.carry = (P, dt) => this.pre(P, dt); g.air = (P, dt) => this.air(P, dt); g.letGo = (P) => this.stroke(P); g.gravK = 0.34; g.water = this; WATER.k = 1;
  }
  off() { const g = this.g; g.carry = g.air = g.letGo = g.water = null; g.gravK = undefined; WATER.k = 0; const P = g.player; P.vel.sub(this.pf); this.pf.set(0, 0, 0); for (const E of this.L) this.free(E); this.L = []; }
  // ================================================================ you. Before anything else in your step the current is taken out of your speed again, and put back in once you have had your say
  pre(P) { P.vel.sub(this.pf); return false; }
  air(P, dt) {
    const In = P.input || {}, g = this.g; P.wallRunCd = Math.max(P.wallRunCd, 0.2);
    if ((!P.grounded || P.launchedT > 0) && !P.slamming && P.dashT <= 0 && !P.grappling) {
      P.vel.y += 980 * P.gravityScale * dt * 0.58; const down = In.slideHeld && P.timeSinceJump > 0.15; if (down) P.vel.y += (-1300 - P.vel.y) * Math.min(1, dt * 5); else { const T = In.jumpHeld && P.timeSinceJump > 0.3 ? -160 : this.dive ? -860 : -600; if (P.vel.y < T) P.vel.y += (T - P.vel.y) * Math.min(1, dt * (In.jumpHeld ? 5 : 3)); }
      if ((this.bub = (this.bub || 0) - dt) <= 0) { this.bub = down ? 0.05 : 0.22; g.fx.add({ pos: P.pos.clone().add(V3(rnd(-36, 36), rnd(-80, -20), rnd(-36, 36))), vel: V3(rnd(-20, 20), rnd(90, 190), rnd(-20, 20)), life: rnd(0.8, 1.5), size0: rnd(5, 11), size1: rnd(7, 14), c0: [0.86, 1, 1, 0.55], c1: [0.9, 1, 1, 0], tex: 'FX_Bubble', kind: 'sprite' }); }
    }
    // the sea has an end: out over the reef the water pushes you back, and nobody gets out through the top
    const f = this.flowAt(P.pos, _f); this.pf.lerp(f, Math.min(1, dt * 3.2)); if (P.slamming || P.dashT > 0 || P.grappling) this.pf.y = Math.max(0, this.pf.y); P.vel.add(this.pf); if (P.grounded) this.dive = false;
    // the houses in their bubbles are soft: you slide off them; and the nets hold
    if (this.o.balls) for (const b of this.o.balls()) { _a.subVectors(P.pos, b.p); const d = _a.length(), r = b.r + 46; if (d < r && d > 1) { _a.multiplyScalar(1 / d); P.pos.addScaledVector(_a, (r - d) * Math.min(1, dt * 14)); const vn = P.vel.dot(_a); if (vn < 140) P.vel.addScaledVector(_a, Math.min(900, 140 - vn)); if (vn < -260) { b.hit && b.hit(_a, -vn); } } }
    const my = this.o.maxY ? this.o.maxY() : 1e9; if (P.pos.z > my) { P.pos.z = Math.max(my, P.pos.z - 1400 * dt); if (P.vel.z > 0) P.vel.z = 0; }
    if (P.pos.y > this.top - 130) { P.pos.y = this.top - 130; if (P.vel.y > 0) P.vel.y = 0; }
  }
  stroke(P) {
    if (P.dead || P.inMenu() || P.grappling || P.wallRunning || P.grounded || P.timeSinceGrounded < 0.15) return false; const T = this.g.time; if (T - this.sT < 0.24) return true; this.sT = T;
    const In = P.inputDir(), hv = Math.hypot(P.vel.x, P.vel.z), jm = (1 + P.stat('JumpPower')) * Math.sqrt(P.body.jump); if (In.lengthSq() > 1e-4) { In.normalize(); const s = Math.max(hv, P.maxWalk * 1.12); P.vel.x += (In.x * s - P.vel.x) * 0.8; P.vel.z += (In.z * s - P.vel.z) * 0.8; }
    P.vel.y = Math.max(P.vel.y * 0.35, 0) + 640 * jm; P.timeSinceJump = 0; P.slAir = true; P.fovKick += 2; P.play('S_SwimStroke', 0.75, 1, 0.08);
    for (let i = 0; i < 7; i++) this.g.fx.add({ pos: P.pos.clone().add(V3(rnd(-50, 50), -70 + rnd(-24, 10), rnd(-50, 50))), vel: V3(rnd(-110, 110), rnd(-160, 40), rnd(-110, 110)), drag: 2, gravity: -260, life: rnd(0.5, 1.0), size0: rnd(8, 18), size1: rnd(10, 22), c0: [0.88, 1, 1, 0.7], c1: [0.9, 1, 1, 0], tex: 'FX_Bubble', kind: 'sprite' }); return true;
  }
  // the current at a place
  flowAt(p, out) {
    out.set(0, 0, 0); if (this.o.flow) this.o.flow(p, out); const [x, y] = this.R.loc(p), [a, b] = this.o.astray(x, y); out.x += clamp(a * 2.6, -1900, 1900); out.z += clamp(b * 2.6, -1900, 1900); return out;
  }
  // ================================================================ them
  swims(E) { const n = E.stance && E.stance.n; return n === 'swim' || n === 'dart' || n === 'coil'; }
  floor(p) { return this.R.T_.H(p.x, p.z); }
  // a few bubbles after each of them, on every machine (their stance says that they swim)
  trail(dt) { const g = this.g, c = g.camera.position; for (const E of g.enemies) { if (E.dead || !E.stance) continue; const n = E.stance.n; if (n !== 'swim' && n !== 'dart') continue; if ((E.bubT = (E.bubT || R()) - dt) > 0 || E.pos.distanceToSquared(c) > 9e6) continue; E.bubT = n === 'dart' ? 0.035 : rnd(0.25, 0.7); const z = rnd(5, 12) * (n === 'dart' ? 1.4 : 1); g.fx.add({ pos: V3(E.pos.x + rnd(-26, 26), E.pos.y + rnd(-10, 26), E.pos.z + rnd(-26, 26)), vel: V3(rnd(-20, 20), rnd(70, 150), rnd(-20, 20)), life: rnd(0.7, 1.4), size0: z, size1: z * 1.3, c0: [0.88, 1, 1, 0.7], c1: [0.9, 1, 1, 0], tex: 'FX_Bubble', kind: 'sprite' }); } }
  // how high the roofs are over a place: from the surface down, square by square, once each
  roof(x, z) { const i = Math.floor(x / CELL), j = Math.floor(z / CELL), k = i * 100003 + j; let h = this.roofs.get(k); if (h === undefined) { const q = this.g.phys.raycastDown(_b.set((i + 0.5) * CELL, this.top - 60, (j + 0.5) * CELL), this.top + 3000, true); h = q ? q.point.y : this.R.T_.H(x, z); this.roofs.set(k, h); } return h; }
  open(x, z) { const [a, b] = this.g.cellOf(x, z); return this.g.navFree(a, b) && this.roof(x, z) - this.R.T_.H(x, z) < 60; }
  can(E) { return CAN[E.def.model]; }
  start(E, at = null, v = null) {
    if (E.sw) return E.sw; const G = this.g; if (at) E.pos.copy(at); const S = (E.sw = { v: v ? v.clone() : V3(E.vel.x, 260, E.vel.z), m: 'go', t: 0, a: R() * TAU, w: rnd(0.5, 0.95) * (R() < 0.5 ? -1 : 1), h: rnd(-110, 150), r: rnd(0.8, 1.2), cd: rnd(0.5, 1.8), dv: at ? (CAN[E.def.model] || CAN.Finling).dive() : 0, dt: 0, c: CAN[E.def.model] || CAN.Finling, s: R() * 9 }); this.L.push(E); E.emerge = 0; E.collides = false; E.grounded = false; E.launched = 0; if (E.k) { E.k.t = -1; E.k.rush = 0; E.k.b = -1; } E.windup = E.windT = 0; stance(E, 'swim'); E.heldT = G.time + 0.3; return S;
  }
  free(E, land = false) { if (!E.sw) return; const v = E.sw.v; E.sw = null; E.heldT = 0; E.heldV = null; E.collides = true; E.grounded = false; E.vel.copy(v).multiplyScalar(0.5); E.launched = land ? 0 : 0.05; E.attackCd = Math.max(E.attackCd || 0, 0.35); if (E.k) { E.k.cd = Math.max(E.k.cd || 0, 0.8); E.k.rc = Math.max(E.k.rc || 0, 1.2); } if (E.stance && (E.stance.n === 'swim' || E.stance.n === 'dart' || E.stance.n === 'coil')) stance(E, ''); }
  frame(dt) {
    this.t += dt; this.trail(dt); if (!this.R.host) return; const g = this.g, P0 = g.player; let far = 0;
    // who takes off: whoever is far away, or has you over his head
    if ((this.scan = (this.scan || 0) - dt) <= 0) { this.scan = 0.2; const max = 40; for (const E of g.enemies) { if (this.L.length >= max) break; if (E.dead || E.sw || E.isBoss || E.anchored || E.burrowed || E.remote || E.mount || E.flung || E.emerge > 0 || !this.can(E) || !E.grounded || E.heldT > g.time || E.rootT > g.time || E.staggerT > 0.1 || E.windup > 0 || (E.k && (E.k.t >= 0 || E.k.rush > 0 || E.k.b >= 0 || E.k.fly))) continue; const T = g.net.targetOf(E); if (!T || T.dead) continue; const hi = T.pos.y - 90 - this.R.T_.H(T.pos.x, T.pos.z), d = Math.hypot(T.pos.x - E.pos.x, T.pos.z - E.pos.z); if (((hi > HIGH || !this.open(T.pos.x, T.pos.z)) && d < 3000 && R() < 0.5) || (d > 1500 && R() < 0.22) || E.stuck > 1) this.start(E, null, V3(E.vel.x * 0.6, rnd(380, 560), E.vel.z * 0.6)); else far += d > 1500 ? 1 : 0; } } void far; void P0;
    const L = this.L; for (let i = L.length - 1; i >= 0; i--) { const E = L[i]; if (E.dead || E.remove || !E.sw) { if (E.sw && E.dead) E.sw = null; L.splice(i, 1); } }
    const balls = this.o.balls ? this.o.balls() : []; for (const E of L.slice()) this.move(E, E.sw, dt, balls);
  }
  move(E, S, dt, balls) {
    const g = this.g, c = S.c, T = g.net.targetOf(E), H = this.R.T_; S.t += dt; E.heldT = g.time + 0.3; E.grounded = false; E.collides = false; if (E.staggerT > 0) E.staggerT -= dt;   /* (nothing else does while it is held) */ const p = E.pos; if (!T || T.dead) { S.v.multiplyScalar(1 - Math.min(1, dt)); p.addScaledVector(S.v, dt); return; }
    const slow = (E.slowT > 0 ? 1 - Math.min(0.8, E.slowAmt || 0) : 1) * (E.frenzyT > 0 ? 1.3 : 1), sp = E.baseSpeed * c.k * slow, fl = H.H(T.pos.x, T.pos.z), hi = T.pos.y - 90 - fl, dx = T.pos.x - p.x, dz = T.pos.z - p.z, d = Math.hypot(dx, dz), high = hi > HIGH - 60; let want = _a.set(0, 0, 0), max = sp, acc = 3.4, blind = false;
    if (E.staggerT > 0 || E.rootT > g.time) { want.set(0, -50, 0); max = 60; if (S.m === 'dart' || S.m === 'ready') { S.m = 'go'; stance(E, 'swim'); } }
    else if (S.m === 'ready') { want.set(-dx, 60, -dz).setLength(sp * 0.35); if (S.t > 0.42) { S.m = 'dart'; S.t = 0; S.hit = false; const v = T.vel || _b.set(0, 0, 0), q = clamp(p.distanceTo(T.pos) / c.dart, 0, 0.5) * 0.5; S.to = V3(T.pos.x + v.x * q, T.pos.y - 6 + v.y * q * 0.5, T.pos.z + v.z * q).sub(p).normalize(); stance(E, 'dart'); g.audio.playAt(E.def.model === 'Sharkman' ? 'S_SharkDart' : 'S_FinDart', p, 0.8, rnd(0.94, 1.08)); } }
    else if (S.m === 'dart') { want.copy(S.to).multiplyScalar(c.dart * slow); max = c.dart; acc = 9; if (!S.hit && p.distanceTo(T.pos) < 118 + (E.radius || 40)) { S.hit = true; T.receiveDamage(E.attackDamage * (c.cuts || 1), E, true); T.applyKnockback(S.to.clone().multiplyScalar(330)); g.audio.playAt(E.def.model === 'Sharkman' ? 'S_ShaSaw' : 'S_FinBite', p, 0.9, rnd(0.94, 1.08)); } if (S.t > 0.78 || (S.t > 0.2 && this.roof(p.x + S.to.x * 160, p.z + S.to.z * 160) > p.y - 20)) { S.m = 'go'; S.t = 0; S.a = Math.atan2(S.v.z, S.v.x); S.cd = rnd(...c.cd) * (high ? 1 : 0.6); if (!high) S.dv--; stance(E, 'swim'); } }
    else if (S.m === 'down') { if (high || S.t > 4) { S.m = 'go'; S.t = 0; } else { want.set(S.to.x - p.x, S.to.y - p.y, S.to.z - p.z); const l = want.length(); want.multiplyScalar(sp * 1.7 / (l || 1)); max = sp * 1.5; const f = H.H(p.x, p.z); if (p.y - E.half < f + 70 && this.open(p.x, p.z)) { this.drop(E); return; } if (l < 60) { S.m = 'go'; S.t = 0; } } }
    else {
      // round you, at your height; or down to the ground somewhere near you
      const hid = !high && !this.open(T.pos.x, T.pos.z), over = !high && (S.dv > 0 || hid) && d < 1500; if (over && !hid && (S.dt += dt) > 16) S.dv = 0;   /* hid: he stands where nobody walks, behind a house. They come at him from above for as long as he does */
      if (hid && (!S.po || (S.pt -= dt) <= 0)) { S.pt = rnd(1.5, 2.6); S.po = null; for (let i = 0; i < 10 && !S.po; i++) { const a = R() * 6.283, r = rnd(240, 640), x = T.pos.x + Math.cos(a) * r, z = T.pos.z + Math.sin(a) * r; if (this.roof(x, z) < T.pos.y + 40) S.po = [x, z, rnd(150, 420)]; } } else if (!hid) S.po = null;   /* behind a house there is no room to go round him: each takes a place in the gap with him */
      if (high || over) { S.a += S.w * dt; const r = c.r * S.r * (over ? 0.9 : 1), Q = S.po, x = Q ? Q[0] : T.pos.x + Math.cos(S.a) * r, z = Q ? Q[1] : T.pos.z + Math.sin(S.a) * r, y = T.pos.y + (Q ? Q[2] : over ? 330 + S.h * 0.5 : S.h) + 40 * Math.sin(this.t * 1.7 + S.s); want.set(x - p.x, y - p.y, z - p.z); const l = want.length(); want.multiplyScalar(sp * clamp(l / 260, 0.45, d > 1300 ? 1.35 : 1.1) / (l || 1)); S.cd -= dt; if (S.cd <= 0 && d < 1150 && Math.abs(T.pos.y - p.y) < 560) { const yw = T.yaw || 0; if (-dx * -Math.sin(yw) - dz * -Math.cos(yw) < -0.3 * d && R() < 0.7) { S.cd = 0.5; S.w = Math.abs(S.w) * (R() < 0.5 ? -1 : 1) * 1.02; blind = true; } if (!blind) { const n = this.L.reduce((q, F) => q + (F.sw && F.sw !== S && (F.sw.m === 'dart' || F.sw.m === 'ready') ? 1 : 0), 0); if (n < 7 && E.myTurn(T, 'fin', 0.17) && E.canSee(T.pos)) { S.m = 'ready'; S.t = 0; stance(E, 'coil'); g.audio.playAt('S_FinCoil', p, 0.7, E.def.model === 'Sharkman' ? 0.72 : rnd(0.94, 1.1)); } else S.cd = rnd(0.15, 0.4); } } }
      else if (d < 900) { let k = null; for (let i = 0; i < 6 && !k; i++) { const a = Math.atan2(-dz, -dx) + rnd(-1.1, 1.1), r = rnd(300, 560), x = T.pos.x + Math.cos(a) * r, z = T.pos.z + Math.sin(a) * r; if (this.open(x, z)) k = V3(x, H.H(x, z) + E.half + 6, z); } if (k) { S.m = 'down'; S.t = 0; S.to = k; } want.set(dx, 0, dz).setLength(sp * 0.5); }
      else { const l = d || 1, wv = Math.sin(this.t * 1.1 + S.s) * 0.35, q = Math.max(sp * 1.25, Math.min(1250, 520 + (d - 900) * 0.55) * slow); max = Math.max(max, q); want.set(dx / l - dz / l * wv, 0, dz / l + dx / l * wv).setLength(q); want.y = clamp((fl + 560 + S.h * 2.2 - p.y) * 1.2, -q * 0.6, q * 0.6); }      // (from far off they are faster than anybody runs)
    }
    // clear of roofs and of each other, and of what floats
    if (S.m !== 'down') { let top = -1e9; const v = S.v, l = Math.hypot(v.x, v.z) || 1; for (const q of [0, 130, 300, 480]) top = Math.max(top, this.roof(p.x + v.x / l * q, p.z + v.z / l * q)); const y0 = top + (S.m === 'dart' ? 60 : 120) + E.half * 0.5; if (p.y < y0) want.y = Math.max(want.y, Math.min(sp * 1.1, (y0 - p.y) * 3)); }
    for (const F of this.L) { if (F === E) continue; const x = p.x - F.pos.x, y = p.y - F.pos.y, z = p.z - F.pos.z, q = x * x + y * y + z * z; if (q < 16900 && q > 1) { const k = (130 - Math.sqrt(q)) * 3.2 / Math.sqrt(q); want.x += x * k; want.y += y * k * 0.6; want.z += z * k; } }
    for (const b of balls) { const q = p.distanceTo(b.p); if (q < b.r + 150) want.add(_b.copy(p).sub(b.p).multiplyScalar(sp * 1.6 * (1 - Math.max(0, q - b.r) / 150) / (q || 1))); }
    const m = max * (S.m === 'dart' ? 1 : 1.5), wl = want.length(); if (wl > m) want.multiplyScalar(m / wl); S.v.lerp(want, Math.min(1, dt * acc)); this.flowAt(p, _f); p.addScaledVector(S.v, dt).addScaledVector(_f, dt * 0.85); const f = H.H(p.x, p.z) + E.half + 4; if (p.y < f) { p.y = f; if (S.v.y < 0) S.v.y = 0; if (S.m === 'down' && this.open(p.x, p.z)) { this.drop(E); return; } } if (p.y > this.top - 150) p.y = this.top - 150; const my = this.o.maxY ? this.o.maxY() : 1e9; if (p.z > my - 40 && p.z < my + 500) { p.z = my - 40; if (S.v.z > 0) S.v.z *= -0.3; }
    E.heldV = [S.v.x, S.v.z]; E.swV = S.v.y; E.groundY = f - E.half - 4;
  }
  drop(E) { this.free(E, true); const G = this.g; G.fx.dust(E.feet(), [0.78, 0.72, 0.56], 60); }
}
