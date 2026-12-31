// (NOTES 584) The harbor's guns. Nine of them, brass, each on a ring of iron so that it turns all the way round, and each with a gnome who loads it. Walk up, press F, and it is yours: it points where you look, a ring on the water
// shows where the ball will come down, and held on a boat it reckons for itself where the boat will be by then. A ball takes a boat in one, throws whatever stands near it into the air, and knocks a hole in a warship.
// Any step away, a jump, or F again, and you are off it. The one who fires moves himself (game.carry, as in flings.js); the ball flies on every machine; the host says what it did.
// Over the wire: hg on [gun, who], off [gun, who], go [gun, x, y, z, how long in the air, which boat or -1, who]
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { toonMaterial } from './render.js';
import { gnome } from './rules_ch1.js';
import { animateCharacter } from './character.js';
import * as H from './props_harbor.js';

const DG = 57.2958, UP = H.GUN.up, BACK = 214, STAND = 142, SPEED = 8200, LOAD = 1.35, FAR = 9600, SPLASH = 390, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), look = (Q, o) => { const y = Q.yaw || 0, p = Q.pitch || 0, c = Math.cos(p); return o.set(-Math.sin(y) * c, Math.sin(p), -Math.cos(y) * c); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
// where things stand round one, in its own frame (it looks to -y): the heap of balls, the keg, the gnome
export const NEAR = { balls: [262, 60, 0], keg: [-268, 84], gnome: [236, -92] };
const spot = (e, x, y) => { const c = Math.cos(e.a0), s = Math.sin(e.a0); return [e.x + x * c - y * s, e.y + x * s + y * c]; };
export class HarborGuns {
  // o: { guns: [[x, y, turn]], sea, boats, ship() → the warship or null, on(i) → may it be used, splash(at) → told wherever a ball comes down }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.me = null; this.balls = []; const g = Ru.g, z = (x, y) => Ru.gh(x, y);
    this.E = o.guns.map(([x, y, a], i) => {
      const e = { i, x, y, a0: a / DG, a: a / DG, to: a / DG, p: 0.02, pt: 0.02, load: 1, t: 9, rec: 0, by: 0, k: i * 1.7, st: 'idle', fear: 0 }; const G = (e.G = new THREE.Group()); G.position.copy(Ru.abs(x, y, z(x, y))); Ru.root.add(G); Ru.piece(H.gunRail(), G); const S = (e.S = new THREE.Group()); G.add(S); Ru.piece(H.gunBase(), S); const B = (e.B = new THREE.Group()); B.position.set(0, UP, 0); S.add(B); Ru.piece(H.gunBarrel(), B);
      const put = (p, [u, v, w = 0], yaw) => { const [qx, qy] = spot(e, u, v), Q = new THREE.Group(); Q.position.copy(Ru.abs(qx, qy, z(qx, qy))); Q.rotation.y = -(e.a0 + yaw / DG); Ru.root.add(Q); Ru.piece(p, Q); return Q; void w; }; e.heap = put(H.gunBalls(), NEAR.balls, 90); put(H.keg(i), NEAR.keg, 20); e.ball = Ru.piece(H.cannonball(), Ru.root); e.ball.visible = false; return e;
    });
    // the gnomes: one is made in each of the first pictures, not all at once
    for (const e of this.E) Ru.soon(() => { const c = gnome(e.i + 1, true), Q = new THREE.Group(), [x, y] = spot(e, ...NEAR.gnome); Q.position.copy(Ru.abs(x, y, z(x, y))); Q.add(c); Ru.root.add(Q); e.H = Q; e.c = c; Q.rotation.y = e.hy = this.toward(e, e.x, e.y, x, y); });
    { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 56), toonMaterial({ color: 0xffc25a, glow: 1.1, double: true })), d = new THREE.Mesh(new THREE.RingGeometry(0, 0.09, 18), m.material); m.rotation.x = d.rotation.x = -Math.PI / 2; this.ring = new THREE.Group(); this.ring.add(m, d); this.ring.visible = false; this.rmat = m.material; Ru.root.add(this.ring); Ru.own.push(m.geometry, d.geometry, m.material); m.userData.noShadow = d.userData.noShadow = true; m.renderOrder = d.renderOrder = 5; }
    this.hold_ = (Q, dt) => this.hold(Q, dt); this.go_ = (Q) => this.jump(Q);
    this.use = { type: 'Quest', pos: V3(), useRadius: 380, enabled: true, near: null, isUsable: () => !!this.pick(), prompt: () => (this.me ? (this.me.t < 3.2 ? '[F] Step away' : '') : '[F] Use the cannon'), q: { usable: () => !!this.pick(), prompt: () => '', use: (P) => (this.me ? this.leave(P) : this.get(P, this.near)) } }; g.mech.objs.push(this.use);
  }
  off() { const g = this.R.g, L = g.mech.objs, i = L.indexOf(this.use); if (i >= 0) L.splice(i, 1); if (g.player.focus === this.use) g.player.focus = null; if (g.carry === this.hold_) g.carry = null; if (g.letGo === this.go_) g.letGo = null; if (g.player.held === this) { g.player.held = null; g.player.heldFire = false; } }
  toward(e, x, y, x0, y0) { return Math.atan2(x - x0, y - y0) + Math.PI; }
  id() { return String(this.R.g.net.me || 'me'); }
  tell(m) { const R = this.R; if (R.host) R.cue('hg', m); else R.ask(['hg', ...m]); }

  // ================================================================ getting on it, and off
  pick() {
    const Q = this.R.g.player; if (this.me) { this.use.pos.copy(Q.pos); return this.me.e; } let b = null, bd = 1e9; if (!Q.dead && !Q.downed && !this.R.g.carry) for (const e of this.E) { if (e.by || !this.o.on(e.i)) continue; const p = e.G.position, d = Math.hypot(p.x - Q.pos.x, p.z - Q.pos.z); if (d < 380 && d < bd && Math.abs(p.y + 91 - Q.pos.y) < 260) { bd = d; b = e; } }
    this.near = b; if (b) this.use.pos.copy(b.G.position).setY(b.G.position.y + 120); return b;
  }
  get(P, e) {
    if (!e || this.me || P.dead || P.downed || e.by) return; const g = this.R.g; if (P.sliding) P.endSlide(); if (P.grappling) P.endGrapple(false); this.me = { e, t: 0, from: P.pos.clone(), free: 0, aim: null }; e.by = this.id(); g.carry = this.hold_; g.letGo = this.go_; P.held = this; this.tell(['on', e.i, this.id()]); g.audio.play('S_GunGrip', 0.8, 1); e.a = wrap(e.a);
  }
  leave(P, push = null) {
    const M = this.me; if (!M) return; const g = this.R.g, e = M.e; this.me = null; e.by = 0; if (g.carry === this.hold_) g.carry = null; if (g.letGo === this.go_) g.letGo = null; if (P.held === this) { P.held = null; P.heldFire = false; } this.ring.visible = false; this.tell(['off', e.i, this.id()]); P.airJumps = 0; P.timeSinceJump = 0; P.grounded = false; if (push) P.vel.copy(push);
    // down off the step, on the side the land is
    const s = Math.sin(e.a), c = Math.cos(e.a), q = this.R.w(e.x - s * 330, e.y + c * 330, 91), [hx, hy] = [e.x - Math.sin(e.a0) * 330, e.y + Math.cos(e.a0) * 330]; const h = this.R.w(hx, hy, 91), ok = this.R.D.openAt(q.x, q.z); M.to = ok ? q : h; const v = M.to.clone().sub(P.pos).setY(0); P.vel.set(v.x * 2.2, push ? push.y : 90, v.z * 2.2);
  }
  jump(Q) { if (!this.me) return false; this.leave(Q, V3(0, 380, 0)); return true; }

  // ================================================================ where it points
  // what the middle of the view is on: a boat or the ship (then the place it will have reached), the ground, the water
  aim(Q, e) {
    const g = this.R.g, R = this.R, c = _a.copy(Q.eye ? Q.eye() : Q.pos), d = look(Q, _d), sea = this.o.sea, y0 = sea.u.y0.value; let t = d.y < -0.004 ? Math.min(FAR, (y0 - c.y) / d.y) : FAR, on = null; const w = g.phys.raycast(c, d, t); if (w && w.distance > 260) t = w.distance;
    for (let s = 300; s < Math.min(t, 6000); s += 120) { const x = c.x + d.x * s, z = c.z + d.z * s, [lx, ly] = R.loc(_b.set(x, 0, z)), h = R.gh(lx, ly); if (h > y0 + 60 && c.y + d.y * s < h + 6) { t = s; break; } }
    let best = 1; for (const b of this.o.boats.L) { if (!this.o.boats.busy(b)) continue; _b.copy(b.p).setY(b.p.y + 30).sub(c); const a = _b.dot(d); if (a < 260 || a > t + 700) continue; const o = _b.addScaledVector(d, -a).length() / (215 + a * 0.030); if (o < best) { best = o; on = b; } }
    const S = this.o.ship && this.o.ship(), st = S && !on ? S.ray(c, d) : 0; if (st > 0 && st < t + 200) { const p = c.clone().addScaledVector(d, st); return { p, S, T: clamp(p.distanceTo(e.G.position) / SPEED, 0.12, 1.3), hot: true }; }
    if (on) { let T = 0.4; const p = V3(); for (let i = 0; i < 3; i++) { this.o.boats.lead(on, T, p); T = clamp(p.distanceTo(e.G.position) / SPEED, 0.12, 1.3); } return { p, b: on, T, hot: true }; }
    const p = c.clone().addScaledVector(d, t), [lx, ly] = R.loc(p), gy = R.gh(lx, ly); p.y = gy > y0 + 60 && Math.abs(p.y - gy) < 260 ? gy : Math.max(p.y, sea.h(p.x, p.z)); return { p, T: clamp(p.distanceTo(e.G.position) / SPEED, 0.12, 1.3), wet: p.y < y0 + 90 };
  }
  // how high the ball goes over the straight line, and with that how far the barrel is up
  arc(d) { return Math.min(460, d * 0.034); }
  point(e, p) { const q = e.G.position, dx = p.x - q.x, dz = p.z - q.z, l = Math.max(260, Math.hypot(dx, dz)); e.to = Math.atan2(dx, -dz); e.pt = clamp(Math.atan2(p.y + 20 - q.y - UP + 4 * this.arc(l) * 0.86, l), -0.42, 0.5); }
  muzzle(e, out) { return out.set(0, 0, -250).applyMatrix4(e.B.matrixWorld); }

  // ---- his own machine: he stands behind it, and it goes round with him
  hold(Q, dt) {
    const M = this.me; if (!M) return false; const e = M.e, R = this.R, g = R.g; if (Q.dead || Q.downed) { this.leave(Q); return false; } M.t += dt; if (Q.held !== this) Q.held = this;
    const d = Q.inputDir ? Q.inputDir() : V3(), w = d.length(); if (w < 0.1) M.free += dt; else if (M.free > 0.1 || M.t > 0.9) { this.leave(Q); return false; }
    M.aim = this.aim(Q, e); this.point(e, M.aim.p); const a = wrap(e.to - e.a); e.a = wrap(e.a + clamp(a, -7 * dt, 7 * dt) + a * Math.min(1, dt * 9) * (Math.abs(a) < 0.5 ? 1 : 0)); if (Math.abs(wrap(e.to - e.a)) < 0.004) e.a = e.to;
    const s = Math.sin(e.a), c = Math.cos(e.a), p = e.G.position, u = ease(M.t / 0.26), x = p.x - s * BACK, z = p.z + c * BACK, y = p.y + STAND + 91 - 8 * e.rec; Q.pos.set(M.from.x + (x - M.from.x) * u, M.from.y + (y - M.from.y) * u + 46 * Math.sin(Math.PI * u), M.from.z + (z - M.from.z) * u); Q.vel.set(0, 0, 0); Q.grounded = true; Q.timeSinceJump = 0.3; Q.sliding = false; Q.wallRunning = false; Q.airJumps = 0; Q.dashT = 0;
    if (Q.heldFire && e.load >= 1 && M.t > 0.3 && Math.abs(wrap(e.to - e.a)) < 0.12) { const q = M.aim; this.tell(['go', e.i, Math.round(q.p.x - R.A.c[0]), Math.round(q.p.z - R.A.c[1]), Math.round(q.p.y), Math.round(q.T * 100) / 100, q.b ? q.b.i : -1, this.id()]); if (!R.host) this.fire(e, q.p.clone(), q.T, q.b ? q.b.i : -1, this.id()); Q.addShake && Q.addShake(0.10); Q.fovKick = Math.max(Q.fovKick || 0, 3); } return true;
  }
  // bottom right, in place of the gun
  hud(X, x, y, S, C) { const e = this.me && this.me.e, k = e ? e.load : 1; X.tx('Cannon', x, y - 10 * S, 40, C.cream, 'right', { head: true }); X.tx(k >= 1 ? 'Left click to fire' : 'Loading', x, y + 26 * S, 17, C.dim, 'right'); }

  // ================================================================ a shot, on every machine
  fire(e, p, T, b, by) {
    const R = this.R, g = R.g; e.load = 0; e.t = 0; e.rec = 1; e.st = 'load'; if (!this.me || this.me.e !== e) { this.point(e, p); e.a = e.to; } this.pose(e, 0); const m = this.muzzle(e, V3()), n = p.clone().sub(m).normalize(), mine = by === this.id(), far = m.distanceToSquared(g.camera.position);
    R.loud('S_HarborGun', m, mine ? 1.3 : 1.5, rnd(0.95, 1.05)); g.fx.flash(m, [1, 0.78, 0.38], 420, 0.12, true); if (!mine) g.shakeAt(m, 240);
    if (far < 1.6e8) { for (let i = 0; i < 13; i++) { const v = rnd(200, 1500) * (1 - i / 16), q = n.clone().multiplyScalar(v).add(V3(rnd(-90, 90), rnd(-20, 110), rnd(-90, 90))); g.fx.add({ pos: m.clone().addScaledVector(n, mine ? 150 + i * 22 : i * 16), vel: q, drag: 3.0, life: rnd(0.7, 1.5), size0: rnd(50, 90), size1: rnd(170, 300), rot: rnd(0, 360), rotVel: rnd(-40, 40), c0: [0.94, 0.93, 0.90, 0.72], c1: [0.86, 0.87, 0.88, 0], fadeOut: 0.7, tex: 'FX_Puff', mist: true }); } g.fx.sparks(m, n, [1, 0.75, 0.3], 12); }
    const B = { t: 0, T, a: m, b: p.clone(), h: this.arc(m.distanceTo(p)), boat: b, by, m: this.pool ? this.pool.pop() : null }; if (!B.m) { B.m = R.piece(H.cannonball(), R.root); } B.m.visible = true; B.m.scale.setScalar(1.25); this.balls.push(B);
  }
  // it comes down
  down(B) {
    const R = this.R, g = R.g, at = B.b.clone(), S = this.o.ship && this.o.ship(), boat = B.boat >= 0 ? this.o.boats.L[B.boat] : null, hit = boat && this.o.boats.busy(boat) ? boat : null; if (hit) { at.copy(hit.p); at.y += 40; } const [x, y] = R.loc(at), wet = !hit && at.y < this.o.sea.u.y0.value + 150 && R.gh(x, y) < this.o.sea.u.y0.value; const ship = S && S.near(at, 120);
    if (wet && !ship) { this.o.boats.column(at, 1.15); R.loud('S_SeaSplash', at, 1.6, rnd(0.8, 0.95)); } else { g.fx.explosion(at.clone().add(V3(0, 50, 0)), SPLASH * 0.86, [1, 0.72, 0.34], false, false); R.loud('S_BallHit', at, 1.5, rnd(0.94, 1.06)); if (!hit && !ship) { g.fx.dust(at, [0.66, 0.64, 0.58], 420); R.chips(at.clone().add(V3(0, 30, 0)), 10, [[0.62, 0.62, 0.58], [0.5, 0.5, 0.47]], 760, 30); } } g.shakeAt(at, 420); if (this.o.splash) this.o.splash(at);
    if (!R.host) return; if (ship) S.hit(at, B.by); for (const b of hit ? [hit, ...this.o.boats.near(at, 90)] : this.o.boats.near(at, SPLASH * 0.62)) if (b.tgt && b.tgt.st === 0) { b.by = B.by === this.id() ? null : B.by; R.set(b.tgt, 1); }
    const by = B.by === this.id() ? null : B.by; R.each(at, SPLASH, (E, d) => { if (E.boat || Math.abs(E.pos.y - at.y) > 420) return; const n = V3(E.pos.x - at.x, 0, E.pos.z - at.z).normalize(), k = 1.25 - 0.75 * d / SPLASH; R.smash(E, E.isBoss ? 1 : (E.ai === 'Brute' || E.radius > 90 ? 0.42 : 1) * k, n, by); if (!E.dead && !E.isBoss && E.radius < 100) E.launch(n.multiplyScalar(620).add(V3(0, 460, 0))); });
  }

  // ================================================================ what is told
  asked(a) {
    if (a[0] !== 'hg') return false; const m = a.slice(1), e = this.E[m[1] | 0]; if (!e) return true; if (m[0] === 'go') { m[2] = clamp(+m[2] || 0, -16e3, 16e3); m[3] = clamp(+m[3] || 0, -24e3, 24e3); m[4] = clamp(+m[4] || 0, -900, 3000); m[5] = clamp(+m[5] || 0.3, 0.1, 1.4); if (this.t - (e.shotT || -9) < LOAD * 0.7) return true; e.shotT = this.t; } this.R.cue('hg', m); return true;
  }
  cued(kind, m) {
    if (kind !== 'hg') return false; if (!Array.isArray(m)) return true; const e = this.E[m[1] | 0]; if (!e) return true;
    if (m[0] === 'on') { const id = String(m[2]); if (this.me && this.me.e === e && id !== this.id()) { this.leave(this.R.g.player); } e.by = id; if (id !== this.id()) this.R.loud('S_GunGrip', e.G.position, 0.7, 1); } else if (m[0] === 'off') { if (String(m[2]) === String(e.by)) e.by = 0; } else if (m[0] === 'go') { if (String(m[7]) === this.id() && !this.R.host) return true; this.fire(e, V3(this.R.A.c[0] + (+m[2] || 0), +m[4] || 0, this.R.A.c[1] + (+m[3] || 0)), +m[5] || 0.4, m[6] | 0, String(m[7])); } return true;
  }

  // ================================================================ every frame
  pose(e, dt) {
    e.p += (e.pt - e.p) * Math.min(1, dt * 14); e.rec = Math.max(0, e.rec - dt * 2.1); const r = e.rec > 0.86 ? (1 - e.rec) / 0.14 : ease(e.rec / 0.86); e.S.rotation.y = -e.a; e.B.rotation.x = e.p + 0.05 * r; e.B.position.set(0, UP, 46 * r); if (!dt) e.S.updateMatrixWorld(true);
  }
  // the gnome: hands over his ears, a ball out of the heap, into the muzzle with it. When they come too near he makes himself small
  mate(e, dt) {
    const g = this.R.g, r = e.c.userData.rig, d2 = e.H.position.distanceToSquared(g.camera.position); e.c.visible = d2 < 1.7e7; if (!r || !e.c.visible) return; e.k += dt; if ((e.fq = (e.fq || 0) - dt) <= 0) { e.fq = 0.3; e.near = g.enemies.some((E) => !E.dead && !E.boat && Math.hypot(E.pos.x - e.H.position.x, E.pos.z - e.H.position.z) < 520); }
    const t = e.t, busy = t < LOAD, scared = !busy && e.near && !e.by; e.fear = clamp(e.fear + (scared ? 1 : -1) * dt * 4, 0, 1); animateCharacter(e.c, e.k, 0, { preview: true, rest: true }); const face = (x, y) => { const [gx, gy] = this.R.loc(e.H.position), w = this.toward(e, x, y, gx, gy); e.hy += wrap(w - e.hy) * Math.min(1, dt * 9); e.H.rotation.y = e.hy; };
    if (busy) {
      const ears = t < 0.34 ? ease(t / 0.05) * (1 - ease((t - 0.24) / 0.10)) : 0, lift = ease((t - 0.36) / 0.2), bend = Math.sin(Math.PI * clamp((t - 0.30) / 0.36, 0, 1)), go = ease((t - 0.86) / 0.12); const [bx, by] = spot(e, ...NEAR.balls), m = this.muzzle(e, _c), [mx, my] = this.R.loc(m); if (t > 0.30 && t < 0.62) face(bx, by); else face(mx, my);
      if (ears) { r.armL.rotation.x = r.armR.rotation.x = -2.55 * ears; r.armL.rotation.z = 0.62 * ears; r.armR.rotation.z = -0.62 * ears; r.body.rotation.x = 0.22 * ears; } if (t >= 0.30) { const x = -0.5 - 1.0 * lift - 0.9 * go; r.armL.rotation.x = r.armR.rotation.x = x; r.armL.rotation.z = 0.16; r.armR.rotation.z = -0.16; r.body.rotation.x = 0.62 * bend - 0.16 * lift * (1 - go) + 0.30 * go; }
      const B = e.ball; B.visible = t > 0.44 && t < 1.16; if (B.visible) { const h = e.H.position, f = V3(-Math.sin(e.hy), 0, -Math.cos(e.hy)), a = _a.set(h.x + f.x * 58, h.y + 46 + 62 * lift, h.z + f.z * 58); if (t < 0.92) B.position.copy(a); else { const u = clamp((t - 0.92) / 0.22, 0, 1); B.position.lerpVectors(a, m, u); B.position.y += 150 * u * (1 - u); } if (t - dt < 1.12 && t >= 1.12) this.R.loud('S_GunLoad', m, this.me && this.me.e === e ? 1 : 0.7, rnd(0.95, 1.05)); }
    } else if (this.R.won) { e.ball.visible = false; const a = e.k * 7.4 + e.i, h = Math.max(0, Math.sin(a)); r.armL.rotation.x = -2.75 + 0.35 * Math.sin(a * 2); r.armR.rotation.x = -2.75 - 0.35 * Math.sin(a * 2); r.armL.rotation.z = -0.28; r.armR.rotation.z = 0.28; r.body.position.y += 16 * h; const p = g.player.pos, [px, py] = this.R.loc(p); face(px, py);
    } else { e.ball.visible = false; const [gx, gy] = this.R.loc(e.H.position); if (e.by) { const m = this.muzzle(e, _c), [mx, my] = this.R.loc(m); face(mx, my); } else face(e.x - 0.2 * (e.x - gx), e.y + 0.2 * (gy - e.y)); }
    const f = e.fear; if (f > 0) { const s = 0.05 * Math.sin(e.k * 31); r.body.position.y -= 24 * f; r.legL.rotation.x = -1.25 * f; r.legR.rotation.x = -1.15 * f; r.armL.rotation.x += (-2.75 + s - r.armL.rotation.x) * f; r.armR.rotation.x += (-2.75 - s - r.armR.rotation.x) * f; r.armL.rotation.z += (0.55 - r.armL.rotation.z) * f; r.armR.rotation.z += (-0.55 - r.armR.rotation.z) * f; r.body.rotation.x = 0.44 * f + s; r.head.rotation.x = 0.40 * f; }
  }
  frame(dt) {
    this.t += dt; const g = this.R.g; for (const e of this.E) {
      e.t += dt; if (e.load < 1) e.load = Math.min(1, e.t / LOAD); if (e.by && e.by !== this.id()) { const Q = g.net.ghosts && g.net.ghosts.get ? g.net.ghosts.get(e.by) : null; if (!Q || Q.dead) { e.by = 0; } else if (Q.yaw !== undefined && e.t > 0.25) e.a += wrap(Math.atan2(-Math.sin(Q.yaw), Math.cos(Q.yaw)) - e.a) * Math.min(1, dt * 9); }
      const near = e.G.position.distanceToSquared(g.camera.position); if (near < 4e7) { this.pose(e, dt); if (e.c) this.mate(e, dt); } }
    this.balls = this.balls.filter((B) => { B.t += dt; const u = clamp(B.t / B.T, 0, 1), b = B.boat >= 0 ? this.o.boats.L[B.boat] : null; if (b && this.o.boats.busy(b) && u > 0.5) B.b.copy(b.p).setY(b.p.y + 30); B.m.position.lerpVectors(B.a, B.b, u); B.m.position.y += 4 * u * (1 - u) * B.h; B.m.rotation.x += dt * 9; if ((B.w = (B.w || 0) - dt) <= 0) { B.w = 0.016; g.fx.add({ pos: B.m.position.clone(), vel: V3(0, 10, 0), life: 0.42, size0: 46, size1: 12, c0: [0.95, 0.95, 0.93, 0.62], c1: [0.9, 0.9, 0.9, 0], tex: 'FX_Puff', mist: true }); } if (u < 1) return true; B.m.visible = false; (this.pool || (this.pool = [])).push(B.m); this.down(B); return false; });
    // the ring where it would come down
    const M = this.me, q = M && M.aim; this.ring.visible = !!q && M.t > 0.2; if (this.ring.visible) { const boat = q.b, r = boat ? 330 : q.S ? 150 : 190; this.ring.position.copy(q.p); this.ring.position.y = q.S ? q.p.y : boat || q.wet ? this.o.sea.h(q.p.x, q.p.z) + 34 : q.p.y + 12; this.rs = (this.rs || r) + (r - (this.rs || r)) * Math.min(1, dt * 14); const s = this.rs * (1 + 0.05 * Math.sin(this.t * 7)) * (M.e.load < 1 ? 0.8 + 0.2 * M.e.load : 1); this.ring.scale.set(s, 1, s); this.rmat.uniforms.uColor.value.setHex(M.e.load < 1 ? 0xb8a890 : q.hot ? 0xff7a3a : 0xffd27a); this.ring.rotation.set(0, 0, 0); if (q.S) { const v = _a.copy(q.p).sub(g.camera.position); this.ring.rotation.set(Math.PI / 2, 0, 0); this.ring.rotation.order = 'YXZ'; this.ring.rotation.y = Math.atan2(v.x, v.z); this.ring.position.addScaledVector(v.normalize(), -40); } }
  }
}
