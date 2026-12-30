// (NOTES 569) The goblins' boars, without the goblins. Knock a rider off and his boar stands there; open a pen and it is full of them. Get on one with F: it gallops the way you walk, a good deal
// faster than you, over whoever is in front of it, and your gun is as free as ever. Shift: it puts its head down and charges. Space: it jumps. Tents, fences and walls of stakes go down before it
// (o.ram). It minds being shot at and it minds running into people; when it has had enough it throws you and is gone, and there is another. A herd of them follows whoever rides.
//
// Whoever rides one moves it on his own machine and tells the others ten times a second; the rest are the host's. Whom they run down is the host's to say.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { Body3D } from './body3d.js';

export const SC = 1.16, SADDLE = 98 * SC, RUN = 1330, CHARGE = 2050, GRIT = 100;
const HALF = 90, R0 = 58, G0 = 2300, TAU = Math.PI * 2, ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), fwd = (y) => V3(Math.sin(y), 0, Math.cos(y)), BR = [[0.40, 0.30, 0.24], [0.62, 0.48, 0.36], [0.30, 0.24, 0.22]];
export class Boars {
  // o: { n: how many there may be; ram(B, at, v): what it runs into gives way, true if something did; wild: how many of those the riders leave may stand about; bumps(): [x, y, r] what the herd goes round }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.mine = null; this.trT = 0; const g = Ru.g; this.L = Array.from({ length: o.n }, (_, i) => this.make(i)); this.herd = null;
    g.carry = (Q, dt) => this.hold(Q, dt); g.letGo = (Q) => this.jump(Q); g.actorDraw = (B) => this.draw(B); g.seatFor = (P) => this.seatOf(P); g.mountHit = (Q, n) => this.hurt(Q, n);
    this.use = { type: 'Quest', pos: V3(), useRadius: 340, enabled: true, near: null, isUsable: () => !!this.pickOne(), prompt: () => (this.mine ? (this.t - this.t0 < 5 ? '[F] Get off   [Shift] Charge   [Space] Jump' : '') : '[F] Ride the boar'), q: { usable: () => !!this.pickOne(), prompt: () => '', use: (P) => (this.mine ? this.leave(P, 420) : this.mount(P, this.near)) } }; g.mech.objs.push(this.use);
  }
  off() { const g = this.R.g; g.carry = g.letGo = g.actorDraw = g.seatFor = g.mountHit = null; g.mountBar = null; const L = g.mech.objs, i = L.indexOf(this.use); if (i >= 0) L.splice(i, 1); if (g.player.focus === this.use) g.player.focus = null; g.audio.loop && g.audio.loop('S_Stampede', 0); }
  make(i) { const B = { i, st: '', p: V3(), v: V3(), yaw: 0, sp: 0, up: 0, vy: 0, hp: GRIT, by: 0, t: 0, hit: new Map(), home: null, go: null, cap: V3(), ch: 0, hoof: 0, body: new Body3D('Boar', SC, [1, 1, 1], [1, 0.4, 0.2], 0), k: Math.random() }; B.body.yaw3 = 0; return B; }
  gy(x, z) { const T = this.R.A.terrain; let y = T.H(x, z); const h = this.R.g.phys.raycastDown(V3(x, y + 200, z), 260, true); if (h && h.normal.y > 0.7 && h.point.y > y && h.point.y < y + 60) y = h.point.y; return y; }
  free() { return this.L.find((B) => !B.st); }
  own(B) { return B === this.mine || (this.R.host && !B.by); }

  // ---- one more of them. st: 'pen' it can't be got at, 'free' stands about, 'herd' runs with the others, 'team' is where it is put, 'bolt' it is off
  put(st, x, y, yaw = 0, sp = 0) { const B = this.free(); if (!B) return null; this.stand(B, st, x, y, yaw, sp); if (this.R.host) this.R.cue('boar', [B.i, st, Math.round(x), Math.round(y), Math.round(yaw * 100) / 100, Math.round(sp)]); return B; }
  stand(B, st, x, y, yaw, sp = 0) { const p = this.R.w(x, y); B.p.set(p.x, this.gy(p.x, p.z), p.z); B.st = st; B.yaw = yaw; B.sp = sp; B.v.copy(fwd(yaw)).multiplyScalar(sp); B.up = 0; B.vy = 0; B.hp = GRIT; B.by = 0; B.t = 0; B.ch = 0; B.home = [x, y]; B.go = null; B.to = null; B.body.yaw3 = yaw; B.body.visible = true; B.hit.clear(); }
  turn(B, st) { B.st = st; B.t = 0; B.go = null; if (this.R.host) this.R.cue('boar', [B.i, st, Math.round(B.p.x - this.R.A.c[0]), Math.round(B.p.z - this.R.A.c[1]), Math.round(B.yaw * 100) / 100, Math.round(B.sp)]); }
  // a rider is off his boar (kin.js): it is anybody's now, or if there are enough of those it is off
  take(E) { const [x, y] = this.R.loc(E.pos), n = this.L.filter((B) => B.st === 'free').length, yaw = E.puppet.yaw3 || 0, sp = Math.hypot(E.vel.x, E.vel.z); E.remove = true; E.dead = true; E.puppet.visible = false; const B = this.put(n < (this.o.wild || 3) ? 'free' : 'bolt', x, y, yaw, Math.min(700, sp)); if (B) B.wild = true; }
  gone(B) { const at = B.p.clone().add(V3(0, 50, 0)); if (B.st) this.R.g.fx.dust(at, [0.72, 0.5, 0.36], 150); B.st = ''; B.by = 0; }

  // ================================================================ on its back
  pickOne() { if (this.mine) { this.use.pos.copy(this.R.g.player.pos); return this.mine; } const Q = this.R.g.player; let b = null, bd = 330; if (!Q.dead && !Q.downed) for (const B of this.L) { if ((B.st !== 'free' && B.st !== 'herd') || B.by) continue; const d = Math.hypot(B.p.x - Q.pos.x, B.p.z - Q.pos.z); if (d < bd && Math.abs(B.p.y + HALF - Q.pos.y) < 260) { bd = d; b = B; } } this.near = b; if (b) this.use.pos.set(b.p.x, b.p.y + 90, b.p.z); return b; }
  mount(Q, B) {
    if (!B || this.mine || B.by || Q.dead || Q.downed) return; this.mine = B; B.by = 'me'; B.t = 0; this.t0 = this.t; this.sent = 0; this.from = Q.pos.clone(); B.cap.set(B.p.x, B.p.y + HALF + 1, B.p.z); B.ch = 0; const R = this.R, me = String(R.g.net.me || 'me'); if (Q.sliding) Q.endSlide(); if (Q.grappling) Q.endGrapple(false); R.g.audio.play('S_SaddleUp', 0.9, 1); R.g.audio.play('S_BoarGrunt', 0.8, 1.1); if (R.host) R.cue('bon', [B.i, me]); else R.ask(['bon', B.i, me]);
  }
  seatOf(P) { const id = String(P.peer); for (const B of this.L) if (B.st && B.by === id) return V3(B.p.x - Math.sin(B.yaw) * 14, B.p.y + SADDLE + 20 + this.bob(B), B.p.z - Math.cos(B.yaw) * 14); return null; }
  bob(B) { const g = B.body.gait; return g ? clamp((g.P[20] || 0) * g.leg * SC, -30, 40) : 0; }
  hurt(Q, n) { const B = this.mine; if (!B) return n; B.hp -= clamp(n / Math.max(1, Q.maxHealth) * 130, 3, 16); B.flinch = 0.3; if ((this.sq || 0) < this.t) { this.sq = this.t + 1.4; this.R.g.audio.play('S_BoarSqueal', 0.5, 1.1); } return n * 0.55; }
  jump(Q) { const B = this.mine; if (!B) return false; if (B.up < 6 && B.vy <= 0) { B.vy = 830; B.up = 6; this.R.g.audio.play('S_BoarGrunt', 0.7, 1.25); } return true; }
  // the rider's own machine: how it goes. It turns where you walk; the faster it is the wider it turns
  hold(Q, dt) {
    const B = this.mine; if (!B) return false; const R = this.R, g = R.g; if (Q.dead || Q.downed || !B.st) { this.leave(Q, 0); return false; }
    const d = Q.inputDir(), w = Math.min(1, d.length()); if (Q.dashT > 0) { Q.dashT = 0; B.ch = 0.62; if (w > 0.1) B.yaw += clamp(ang(Math.atan2(d.x, d.z) - B.yaw), -0.9, 0.9); g.audio.play('S_BoarSqueal', 0.7, 1.05); Q.fovKick += 9; }
    B.ch = Math.max(0, B.ch - dt); let want = 0; if (w > 0.1) { const q = ang(Math.atan2(d.x, d.z) - B.yaw), m = (B.sp < 260 ? 6.5 : 4.4 - 2.0 * clamp(B.sp / RUN, 0, 1)) * dt * (B.ch > 0 ? 0.5 : 1); B.yaw += clamp(q, -m, m); want = RUN * w * clamp(1.25 * Math.cos(q) + 0.1, 0.12, 1); }
    const tired = B.hp < 22 ? 0.72 : 1, top = B.ch > 0 ? CHARGE : want * tired; B.sp += clamp(top - B.sp, -(B.ch > 0 ? 9000 : w > 0.1 ? 1900 : 1500) * dt, (B.ch > 0 ? 9000 : 1750) * dt);
    this.step(B, dt, true); B.hp -= dt * (B.ch > 0 ? 3 : 0.9) * clamp(B.sp / 500, 0, 1); B.flinch = Math.max(0, (B.flinch || 0) - dt);
    const u = clamp((this.t - this.t0) / 0.22, 0, 1), e = u * u * (3 - 2 * u), y = B.p.y + 140 + this.bob(B) * 0.55, x = B.p.x - Math.sin(B.yaw) * 20, z = B.p.z - Math.cos(B.yaw) * 20; if (u < 1 && this.from) Q.pos.set(this.from.x + (x - this.from.x) * e, this.from.y + (y - this.from.y) * e + 60 * Math.sin(Math.PI * u), this.from.z + (z - this.from.z) * e); else Q.pos.set(x, Q.pos.y + (y - Q.pos.y) * Math.min(1, dt * 22), z);
    Q.vel.set(B.v.x, 0, B.v.z); Q.grounded = true; Q.timeSinceJump = 0.3; Q.sliding = false; Q.wallRunning = false; Q.airJumps = 0; Q.fovKick = Math.max(Q.fovKick || 0, B.sp / 300); g.mountBar = { f: clamp(B.hp / GRIT, 0, 1), name: 'Boar' };
    if (B.hp <= 0) { this.leave(Q, 640, true); return true; }
    if ((this.sent -= dt) <= 0) { this.sent = 0.1; const m = [B.i, Math.round(B.p.x - R.A.c[0]), Math.round(B.p.z - R.A.c[1]), Math.round(B.yaw * 100) / 100, Math.round(B.sp), Math.round(B.up), B.ch > 0 ? 1 : 0]; if (R.host) R.cue('bat', m); else R.ask(['bat', ...m]); } return true;
  }
  leave(Q, up, thrown = false) {
    const B = this.mine; if (!B) return; this.mine = null; B.by = 0; const R = this.R, g = R.g; g.mountBar = null; if (up) { const s = V3(Math.cos(B.yaw), 0, -Math.sin(B.yaw)).multiplyScalar(thrown ? 0 : 260); Q.vel.set(B.v.x * 0.55 + s.x, up, B.v.z * 0.55 + s.z); Q.grounded = false; Q.launchedT = 0.08; Q.airJumps = 0; Q.timeSinceJump = 0; } if (thrown) { g.audio.play('S_BoarSqueal', 1, 0.9); Q.addShake(0.3); }
    const spent = thrown || B.hp < 12, m = [B.i, Math.round(B.p.x - R.A.c[0]), Math.round(B.p.z - R.A.c[1]), Math.round(B.yaw * 100) / 100, Math.round(B.sp), spent ? 1 : 0]; if (R.host) R.cue('boff', m); else { R.ask(['boff', ...m]); this.off_(B, m); }
  }
  off_(B, a) { B.by = 0; B.t = 0; B.go = null; B.st = a[5] ? 'bolt' : this.herd ? 'herd' : 'free'; B.home = [+a[1] || 0, +a[2] || 0]; }

  // ================================================================ how one gets along. solid: it minds walls (the one you ride, and those that stand about)
  step(B, dt, solid) {
    const R = this.R, g = R.g; B.v.copy(fwd(B.yaw)).multiplyScalar(B.sp);
    if (solid) {
      // what stands in its way goes down, if it comes fast enough
      if (B.sp > 520 && this.o.ram && (B === this.mine || R.host)) { const at = V3(B.p.x + B.v.x / B.sp * 105, B.p.y, B.p.z + B.v.z / B.sp * 105); if (this.o.ram(B, at, B.sp)) { B.sp *= B.ch > 0 ? 0.97 : 0.9; B.hp -= 1.5; } }
      const c = B.cap; if (Math.hypot(c.x - B.p.x, c.z - B.p.z) > 90) c.set(B.p.x, B.p.y + HALF + 1, B.p.z); c.y = B.p.y + B.up + HALF + 14; const x0 = c.x, z0 = c.z; g.phys.moveCapsule(c, V3(B.v.x, 0, B.v.z), dt, R0, HALF, { stepHeight: 60, wasGrounded: B.up < 8 }); const mx = c.x - x0, mz = c.z - z0, l = B.sp * dt, got = l > 0.01 ? (mx * B.v.x + mz * B.v.z) / (B.sp * l) : 1;
      if (l > 1 && got < 0.45) { if (B.sp > 700 && (B.wt || 0) < this.t) { B.wt = this.t + 0.5; R.loud('S_BoarHit', B.p, 0.8, 0.8); if (B === this.mine) g.player.addShake(0.12); } B.sp *= Math.max(0.25, 1 - dt * 9 * (1 - got)); B.stuck = (B.stuck || 0) + dt; } else B.stuck = 0; B.p.x = c.x; B.p.z = c.z;
    } else { B.p.x += B.v.x * dt; B.p.z += B.v.z * dt; }
    const y = this.gy(B.p.x, B.p.z), old = B.p.y; if (B.up > 0 || B.vy > 0) { B.vy -= G0 * dt; const h = old + B.up + B.vy * dt - y; if (h <= 0) { B.up = 0; if (B.vy < -420) { R.loud('S_BoarHoof', B.p, 1, 0.8); g.fx.dust(B.p.clone().add(V3(0, 12, 0)), [0.76, 0.54, 0.38], 120); } B.vy = 0; } else B.up = h; } else if (old - y > 26 && B.sp > 300) { B.up = old - y; B.vy = 0; } B.p.y = y;
  }
  // the ones nobody rides: they stand about, go a few steps, look at you. The host's
  graze(B, dt) {
    const R = this.R; B.t += dt; if (B.st === 'team') { B.sp = 0; return; }
    if (B.st === 'bolt') { const P = R.players()[0]; if (!B.go) { const a = P ? Math.atan2(B.p.x - P.x, B.p.z - P.z) : B.yaw; B.go = a + rnd(-0.7, 0.7); } B.yaw += clamp(ang(B.go - B.yaw), -5 * dt, 5 * dt); B.sp += (1150 - B.sp) * Math.min(1, dt * 2.5); this.step(B, dt, true); if (B.stuck > 0.25) { B.go += 1.3; B.stuck = 0; } if (B.t > 3.2) { this.gone(B); R.cue('boar', [B.i, '', 0, 0, 0, 0]); } return; }
    if (B.t < 1.3 && B.sp > 60 && !B.go) { B.sp *= Math.exp(-dt * 1.6); this.step(B, dt, true); return; }
    B.wait = (B.wait === undefined ? rnd(1, 4) : B.wait) - dt; if (!B.go && B.wait <= 0) { const r = B.st === 'pen' ? 300 : 420; for (let i = 0; i < 6 && !B.go; i++) { const a = rnd(0, TAU), d = rnd(120, r), x = B.home[0] + Math.cos(a) * d, y = B.home[1] + Math.sin(a) * d, p = R.w(x, y); if (this.o.inPen && B.st === 'pen' ? this.o.inPen(B, x, y) : R.D.openAt(p.x, p.z)) B.go = [p.x, p.z]; } B.wait = rnd(2.5, 6.5); B.gt = 0; }
    if (Array.isArray(B.go)) { B.gt += dt; const dx = B.go[0] - B.p.x, dz = B.go[1] - B.p.z, d = Math.hypot(dx, dz); if (d < 40 || B.gt > 4 || B.stuck > 0.5) { B.go = null; B.stuck = 0; } else { B.yaw += clamp(ang(Math.atan2(dx, dz) - B.yaw), -3 * dt, 3 * dt); B.sp += (190 - B.sp) * Math.min(1, dt * 4); this.step(B, dt, true); return; } } else B.go = null; B.sp *= Math.exp(-dt * 5); if (B.sp > 8) this.step(B, dt, true); else { B.sp = 0; B.v.set(0, 0, 0); if (B.up > 0) this.step(B, dt, false); }
  }
  // ---- the herd: after whoever rides, or round the way it knows (herd.at(s): [x, y] s along it); each has a place of its own behind the first, keeps off the others, and goes round what stands
  lead() { let b = null; for (const B of this.L) if (B.st && B.by && (!b || B === this.mine)) b = B; return b; }
  flock(B, dt, n, k) {
    const R = this.R, H = this.herd, c = R.A.c, Ld = this.lead(); let tx, tz, v; const row = 1 + Math.floor(k / 3), col = (k % 3) - 1;
    if (Ld) { const f = fwd(Ld.yaw), s = [f.z, -f.x]; tx = Ld.p.x - f.x * (row * 230) + s[0] * col * 190; tz = Ld.p.z - f.z * (row * 230) + s[1] * col * 190; const d = Math.hypot(tx - B.p.x, tz - B.p.z), a = (tx - B.p.x) * f.x + (tz - B.p.z) * f.z; v = clamp(Ld.sp + a * 1.5, 160, 1900); if (d > 1500) v = 1750; if (Ld.sp < 90 && d < 260) v = 0; }
    else { const s = H.s - row * 240, p = H.at(s), q = H.at(s + 330), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; tx = c[0] + q[0] - (q[1] - p[1]) / l * col * 190; tz = c[1] + q[1] + (q[0] - p[0]) / l * col * 190; v = clamp(H.v + (Math.hypot(tx - B.p.x, tz - B.p.z) - 330) * 0.9, 220, 1800); }
    let dx = tx - B.p.x, dz = tz - B.p.z, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; for (const A of this.L) { if (A === B || !A.st || A.st === 'pen') continue; const ax = B.p.x - A.p.x, az = B.p.z - A.p.z, d = Math.hypot(ax, az); if (d < 175 && d > 1) { const w = (175 - d) / 175 * 1.5; dx += ax / d * w; dz += az / d * w; } }
    if (this.o.bumps) for (const [bx, by, r] of this.o.bumps()) { const ax = B.p.x - c[0] - bx, az = B.p.z - c[1] - by, d = Math.hypot(ax, az), q = r + 260; if (d < q && d > 1) { const w = (q - d) / 260 * 2.2, side = (-az * dx + ax * dz) > 0 ? 1 : -1; dx += ax / d * w - az / d * side * w * 0.6; dz += az / d * w + ax / d * side * w * 0.6; } }
    B.yaw += clamp(ang(Math.atan2(dx, dz) - B.yaw), -4.2 * dt, 4.2 * dt); B.sp += clamp(v - B.sp, -2200 * dt, 1900 * dt); this.step(B, dt, false); if (B.sp < 20) B.sp = 0; if (R.host && this.o.ram && B.sp > 520 && (B.rt = (B.rt || 0) - dt) <= 0) { B.rt = 0.05; this.o.ram(B, V3(B.p.x + B.v.x * 0.07, B.p.y, B.p.z + B.v.z * 0.07), B.sp, true); }
    // whatever came out of it: nobody runs through a wall
    if (H.keep) { const [x, y] = R.loc(B.p), q = H.keep(x, y); if (q) { const p = R.w(q[0], q[1]); B.p.x = p.x; B.p.z = p.z; B.p.y = this.gy(p.x, p.z); } }
  }

  // ================================================================ whom it runs down (the host)
  crush(B) {
    const R = this.R; if (B.sp < 460 || B.up > 130) return; const f = fwd(B.yaw), hot = B.ch > 0; for (const E of R.g.enemies) {
      if (E.dead || E.remote || E.isBoss || E.burrowed || E.mount) continue; const ex = E.pos.x - B.p.x, ez = E.pos.z - B.p.z, a = ex * f.x + ez * f.z, s = Math.abs(ex * f.z - ez * f.x); if (a < -70 || a > 150 + E.radius || s > 72 + E.radius || Math.abs(E.pos.y - E.half - B.p.y) > 190 || (B.hit.get(E.id) || 0) > this.t) continue;
      B.hit.set(E.id, this.t + 0.6); const big = E.ai === 'Brute', o = (ex * f.z - ez * f.x) > 0 ? 1 : -1, n = V3(f.x * 0.8 + f.z * o * 0.5, 0.7, f.z * 0.8 - f.x * o * 0.5).normalize(), k = clamp(B.sp / 1150, 0.45, 1.5) * (hot ? 1.4 : 1) * (big ? 0.24 : 1); R.smash(E, k, n, B.by && B.by !== 'me' ? B.by : null); if (!E.dead && !big) E.applyKnock(V3(f.x * B.sp * 0.6 + f.z * o * 300, 420, f.z * B.sp * 0.6 - f.x * o * 300)); else if (big && !E.dead) { E.staggerT = Math.max(E.staggerT || 0, 0.5); }
      const [x, y] = R.loc(E.pos); if ((B.st_ || 0) < this.t) { B.st_ = this.t + 0.08; R.cue('btr', [B.i, Math.round(x), Math.round(y), big ? 1 : 0]); }
    }
    if (B.hit.size > 90) B.hit.clear();
  }

  // ================================================================ the wire
  asked(a) { const B = this.L[a[1] | 0]; if (!B) return false; if (a[0] === 'bon') { if (!B.by && (B.st === 'free' || B.st === 'herd')) { B.by = String(a[2] || 'x').slice(0, 60); B.t = 0; B.at = this.t; } this.R.cue('bon', [B.i, B.by]); return true; } if (a[0] === 'bat') { if (B.by && B.by !== 'me') { this.heard(B, a.slice(1)); this.R.cue('bat', a.slice(1)); } return true; } if (a[0] === 'boff') { this.heard(B, a.slice(1)); this.off_(B, a.slice(1)); this.R.cue('boff', a.slice(1)); return true; } return false; }
  heard(B, a) { const c = this.R.A.c; B.to = V3(c[0] + (+a[1] || 0), 0, c[1] + (+a[2] || 0)); B.yaw = +a[3] || 0; B.sp = clamp(+a[4] || 0, 0, 2400); if (a[5] > 8 && B.up < 4) { B.up = +a[5]; B.vy = 300; } B.ch = a[6] ? 0.2 : 0; B.ht = this.t; }
  cued(kind, a) {
    if (!Array.isArray(a)) return false; const R = this.R, B = this.L[a[0] | 0]; if (!B) return kind === 'boar';
    if (kind === 'boar') { if (!R.host) { if (!a[1]) { if (B !== this.mine) this.gone(B); } else if (B !== this.mine) { const new_ = !B.st; if (new_ || a[1] === 'pen' || a[1] === 'team') this.stand(B, String(a[1]), +a[2] || 0, +a[3] || 0, +a[4] || 0, +a[5] || 0); else { B.st = String(a[1]); B.t = 0; this.heard(B, [0, a[2], a[3], a[4], a[5]]); } } } return true; }
    if (kind === 'bon') { const me = String(R.g.net.me || 'me'), id = String(a[1]); if (B !== this.mine) { B.by = id === me && !R.host ? 0 : id; B.at = this.t; R.loud('S_SaddleUp', B.p, 0.8, 1); } else if (id !== me && !R.host) { this.mine = null; R.g.mountBar = null; B.by = id; } return true; }
    if (kind === 'bat') { if (B !== this.mine && !R.host) this.heard(B, a); return true; }
    if (kind === 'boff') { if (B !== this.mine) { if (!R.host) this.heard(B, a); this.off_(B, a); if (R.host && B.st === 'bolt') B.t = 0; } return true; }
    if (kind === 'btr') { const at = R.w(+a[1] || 0, +a[2] || 0, 50); R.loud('S_BoarHit', at, a[3] ? 1 : 0.62, a[3] ? 0.8 : rnd(0.95, 1.2)); if (!a[3] && Math.random() < 0.4) R.loud('S_GobDie', at, 0.7, rnd(0.95, 1.15)); for (let i = 0; i < 6; i++) R.g.fx.add({ pos: at.clone().add(V3(rnd(-40, 40), rnd(-20, 40), rnd(-40, 40))), vel: V3(rnd(-300, 300), rnd(120, 420), rnd(-300, 300)), gravity: 1000, life: rnd(0.35, 0.6), size0: rnd(24, 54), size1: 70, rot: rnd(0, 360), c0: [0.80, 0.58, 0.42, 0.5], c1: [0.80, 0.58, 0.42, 0], tex: 'FX_Smoke' }); if (B === this.mine) { B.hp -= a[3] ? 5 : 1.1; const P = R.g.player; P.hitMarker = 0.16; P.hitScale = 1.1; } return true; }
    return false;
  }

  // ================================================================ every frame, on every machine
  frame(dt) {
    this.t += dt; const R = this.R, g = R.g, cam = g.camera.position; if (this.herd && !this.lead()) this.herd.s += this.herd.v * dt; else if (this.herd && this.herd.near) this.herd.s = this.herd.near(this.lead().p); let k = 0, loud = 0;
    for (const B of this.L) {
      if (!B.st) continue; const m = B === this.mine;
      if (!m) { if (B.by) { if (R.host && this.t - (B.ht || B.at || 0) > 4) { B.by = 0; this.turn(B, this.herd ? 'herd' : 'free'); } this.step(B, dt, false); if (B.to) { B.to.x += B.v.x * dt; B.to.z += B.v.z * dt; const q = Math.min(1, dt * 7), far = Math.hypot(B.to.x - B.p.x, B.to.z - B.p.z) > 800; B.p.x += (B.to.x - B.p.x) * (far ? 1 : q); B.p.z += (B.to.z - B.p.z) * (far ? 1 : q); } }
        else if (B.st === 'herd' && this.herd) this.flock(B, dt, 0, k++); else if (B.st === 'team') B.v.copy(fwd(B.yaw)).multiplyScalar(B.sp); else if (R.host) { const g0 = B.go, s0 = B.sp; this.graze(B, dt); if (B.st && B.go && B.go !== g0 && Array.isArray(B.go)) R.cue('bgo', [B.i, Math.round(B.go[0] - R.A.c[0]), Math.round(B.go[1] - R.A.c[1])]); void s0; } else this.graze(B, dt); }
      if (R.host && (B.by || B.st === 'herd' || B.st === 'bolt')) this.crush(B);
      // how it looks and sounds
      const at = V3(B.p.x, B.p.y + B.up, B.p.z), d = cam.distanceTo(at); B.body.tick(dt, at, { vel: B.v, grounded: B.up < 6, speedRef: 700, faceToward: V3(at.x + Math.sin(B.yaw) * 400, at.y, at.z + Math.cos(B.yaw) * 400), stagger: false, windup: 0, lunge: 0, sink: 0 }); if (m) B.body.yaw3 = B.yaw;
      if (B.sp > 260 && B.up < 6) { B.hoof -= dt * B.sp / 330; if (B.hoof <= 0) { B.hoof = 1; if (d < 3600) R.loud('S_BoarHoof', at, clamp(B.sp / 1500, 0.2, 0.75) * (m ? 0.7 : B.st === 'herd' ? 0.5 : 1), rnd(0.88, 1.1)); if (B.sp > 600 && d < 4600) { const f = fwd(B.yaw); for (let i = 0; i < (m ? 1 : 2); i++) g.fx.add({ pos: V3(at.x - f.x * (m ? 150 : 60) + rnd(-40, 40), at.y + 14, at.z - f.z * (m ? 150 : 60) + rnd(-40, 40)), vel: V3(-f.x * 120 + rnd(-80, 80), rnd(60, 170), -f.z * 120 + rnd(-80, 80)), drag: 1.2, life: rnd(0.6, 1.1), size0: rnd(40, 80), size1: rnd(120, 220), rot: rnd(0, 360), rotVel: rnd(-60, 60), c0: [0.84, 0.62, 0.45, 0.42], c1: [0.84, 0.62, 0.45, 0], fadeOut: 0.4, tex: 'FX_Smoke' }); } } }
      if (B.st === 'herd' && B.sp > 500) loud = Math.max(loud, clamp(1.25 - d / 4200, 0, 1)); if ((B.gr = (B.gr === undefined ? rnd(2, 9) : B.gr) - dt) <= 0) { B.gr = rnd(4, 11); if (d < 2600) R.loud('S_BoarGrunt', at, 0.55, rnd(0.9, 1.15)); }
      if (m && B.hp < 22 && (B.pant = (B.pant || 0) - dt) <= 0) { B.pant = 0.7; g.audio.play('S_BoarGrunt', 0.5, 1.3); }
    }
    if (g.audio.loop) g.audio.loop('S_Stampede', loud * 0.55);
  }
  draw(Q) { for (const B of this.L) if (B.st && B.body.feet) B.body.draw(Q.creature, Q.fx, Q.add, true); }
  // where to go for one: the nearest that can be ridden
  nearest(p) { let b = null, bd = 1e9; for (const B of this.L) if (B.st === 'free' && !B.by) { const d = Math.hypot(B.p.x - p.x, B.p.z - p.z); if (d < bd) { bd = d; b = B; } } return b; }
}
void BR;
