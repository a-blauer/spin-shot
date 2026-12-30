// (NOTES 577) The engines Flingtown is named after. The small ones stand about: get in with F and it throws you to where you are looking (a ring on the ground shows where that is). The great ones throw whoever
// sits in the spoon over a gorge. And on the hills around stand those that throw goblins over to you: each of them has a mark where he will come down, and can be shot on his way.
//
// Whoever is thrown is moved by his own machine (game.carry), the others see him fly by his place as they always do. The arms are everybody's: who got in where, and when it goes, is told (cue, ask).
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { toonMaterial } from './render.js';
import { defOf, stance } from './kin.js';
import * as X from './props_fling.js';

const DG = 57.2958, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), look = (Q) => V3(-Math.sin(Q.yaw), 0, -Math.cos(Q.yaw));
// how an arm goes, in degrees: where it lies, where it stops, where whoever is in it leaves it; how long it takes to get there; how long before it is down again
const SMALL = { rest: -17, stop: 74, off: 46, up: 0.15, back: 0.9, sit: 0.30, len: X.SEAT_, ax: X.SAX, seat: 34 }, GREAT = { rest: -23.5, stop: 80, off: 56, up: 0.30, back: 2.2, sit: 0.95, len: X.ARM_, ax: X.AXLE, seat: 26 };
export class Flings {
  // o: { small: [[x, y, turn]], great: [{ x, y, a, to: [x, y], T, h }], lobs: [[x, y, z, turn]], may(x, y): may one land there }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.me = null; this.out = []; const g = Ru.g;
    this.E = [...o.small.map(([x, y, a], i) => this.make(i, SMALL, x, y, a, null)), ...o.great.map((q, i) => this.make(o.small.length + i, GREAT, q.x, q.y, q.a, q))]; this.nS = o.small.length;
    this.lobs = o.lobs.map(([x, y, z, a]) => { const G = Ru.group(x, y, 0, a); G.position.copy(Ru.abs(x, y, z + X.AXLE)); const A = new THREE.Group(); G.add(A); Ru.piece(X.berthaArm(), A); return { G, A, k: GREAT, an: GREAT.rest, v: 0, st: 0, t: 0, cd: 0, x, y, z: z + X.AXLE }; });
    { const m = new THREE.Mesh(new THREE.RingGeometry(104, 126, 40), toonMaterial({ color: 0xffc25a, glow: 1.1, double: true })), d = new THREE.Mesh(new THREE.RingGeometry(0, 26, 16), m.material); m.rotation.x = d.rotation.x = -Math.PI / 2; this.ring = new THREE.Group(); this.ring.add(m, d); this.ring.visible = false; Ru.root.add(this.ring); Ru.own.push(m.geometry, d.geometry, m.material); m.userData.noShadow = d.userData.noShadow = true; }
    this.hold_ = (Q, dt) => this.hold(Q, dt); this.go_ = (Q) => this.letGo(Q);
    this.use = { type: 'Quest', pos: V3(), useRadius: 260, enabled: true, near: null, isUsable: () => !!this.pickOne(), prompt: () => (this.near && this.near.k === GREAT ? '[F] Climb in' : '[F] Launch yourself'), q: { usable: () => !!this.pickOne(), prompt: () => '', use: (P) => this.get(P, this.near) } }; g.mech.objs.push(this.use);
  }
  off() { const g = this.R.g, L = g.mech.objs, i = L.indexOf(this.use); if (i >= 0) L.splice(i, 1); if (g.player.focus === this.use) g.player.focus = null; if (g.carry === this.hold_) g.carry = null; if (g.letGo === this.go_) g.letGo = null; }
  make(i, k, x, y, a, q) {
    const Ru = this.R, G = Ru.group(x, y, 0, a), base = V3(0, 0, 0); if (k === SMALL) Ru.piece(X.flingerBase(i), G); const A = new THREE.Group(); A.position.set(0, k.ax, 0); G.add(A); Ru.piece(k === SMALL ? X.flingerArm() : X.berthaArm(), A); G.position.y = Ru.gh(x, y); void base;
    return { i, k, x, y, a: a / DG, a0: a / DG, G, A, q, an: k.rest, v: 0, st: 0, t: 0, by: 0, on: k === SMALL };
  }
  // where the seat is, in the world: an: how far the arm is up. Its spoon lies behind it (-y of the level) and comes over the top
  seat(e, an, out = V3()) { const r = an / DG, y = e.k.len * Math.sin(r), z = -e.k.len * Math.cos(r), c = Math.cos(e.a), s = Math.sin(e.a), up = e.k.seat; const zz = z + up * Math.sin(r), yy = y + up * Math.cos(r); const p = e.G.position; return out.set(p.x - s * zz, p.y + e.k.ax + yy, p.z + c * zz); }
  // the one you stand by. A great one only when it is let loose (on), and only if nobody is in it
  pickOne() { if (this.me) return null; const Q = this.R.g.player; let b = null, bd = 1e9; if (!Q.dead && !Q.downed && !this.R.g.carry) for (const e of this.E) { if (!e.on || e.by || e.st) continue; const p = this.seat(e, e.k.rest), d = Math.hypot(p.x - Q.pos.x, p.z - Q.pos.z); if (d < (e.k === GREAT ? 330 : 240) && d < bd && Math.abs(p.y - Q.pos.y) < 260) { bd = d; b = e; } } this.near = b; if (b) this.seat(b, b.k.rest, this.use.pos).add(V3(0, 40, 0)); return b; }
  // where he would come down: along the way he looks, as far as he looks, not past what can be stood on
  aim(Q, e) { const d = look(Q), p0 = e.G.position, up = Q.pos.y + 55 - p0.y, pt = Q.pitch || 0; let l = pt < -0.03 ? clamp(up / Math.tan(-pt), 640, 2350) : 2350; const [x0, y0] = [e.x, e.y]; for (; l > 420; l -= 80) { const x = x0 + d.x * l, y = y0 + d.z * l; if (this.o.may(x, y, x0, y0)) return { x, y, l, d }; } return null; }
  get(P, e) {
    if (!e || this.me || P.dead || P.downed || e.by || e.st) return; const g = this.R.g; if (P.sliding) P.endSlide(); if (P.grappling) P.endGrapple(false); this.me = { e, t: 0, ph: 0, from: P.pos.clone() }; e.by = 'me'; g.carry = this.hold_; g.letGo = this.go_; this.tell('sit', e, P.yaw); g.audio.play(e.k === GREAT ? 'S_BigWind' : 'S_FlingWind', 0.9, 1); P.fovKick = Math.max(P.fovKick || 0, 0);
  }
  tell(n, e, yaw = 0) { const m = [n, e.i, Math.round(yaw * 100) / 100, String(this.R.g.net.me || 'me')]; if (this.R.host) this.R.cue('fl', m); else this.R.ask(['fl', ...m]); }
  // out of it before it goes, or out of the air: he keeps what speed he has. Nobody jumps off over a gorge
  letGo(Q) { const M = this.me; if (!M) return false; if (M.e.k === GREAT) return true; if (M.ph === 0) { this.end(Q); M.e.by = 0; this.tell('no', M.e); return true; } if (M.t < 0.25) return true; const v = M.v || V3(); this.end(Q); Q.vel.set(v.x, Math.min(300, v.y), v.z); Q.grounded = false; Q.launchedT = 0.08; return true; }
  end(Q) { const g = this.R.g; if (g.carry === this.hold_) g.carry = null; if (g.letGo === this.go_) g.letGo = null; this.me = null; Q.airJumps = 0; Q.timeSinceJump = 0; }
  // ---- his own machine: in the seat, up with the arm, through the air, down
  hold(Q, dt) {
    const M = this.me; if (!M) return false; const e = M.e, k = e.k, g = this.R.g; if (Q.dead || Q.downed) { this.end(Q); e.by = 0; return false; } M.t += dt; Q.sliding = false; Q.wallRunning = false; Q.vel.set(0, 0, 0); Q.grounded = false; Q.timeSinceJump = 0.3; Q.dashT = 0;
    if (M.ph === 0) {
      const p = this.seat(e, e.an).add(V3(0, 92, 0)), u = ease(M.t / Math.min(0.28, k.sit)); Q.pos.lerpVectors(M.from, p, u); Q.pos.y += 50 * Math.sin(Math.PI * u) * (1 - u); if (k === SMALL) M.at = this.aim(Q, e) || M.at;
      if (M.t >= k.sit) { if (k === SMALL && !M.at) { this.end(Q); e.by = 0; this.tell('no', e); return false; } M.ph = 1; M.t = 0; if (k === SMALL) { const w = Math.atan2(-M.at.d.x, M.at.d.z); e.a = w; } this.loose(e); this.tell('go', e, e.a); g.audio.play(k === GREAT ? 'S_BigFling' : 'S_Fling', 1, 1); Q.addShake(k === GREAT ? 0.22 : 0.1); } return true;
    }
    if (M.ph === 1) {      // with the arm, till it lets him go
      const p = this.seat(e, e.an).add(V3(0, 92, 0)); Q.pos.copy(p); if (e.an < k.off && e.st === 1) return true; M.ph = 2; M.t = 0; M.a = p.clone(); const q = k === GREAT ? e.q.to : [M.at.x, M.at.y]; M.b = this.R.w(q[0], q[1], k === GREAT ? 150 : 95); const d = M.a.distanceTo(M.b); M.T = k === GREAT ? e.q.T : clamp(0.62 + d / 2900, 0.85, 1.5); M.h = k === GREAT ? e.q.h : clamp(140 + d * 0.13, 200, 460); M.last = p.clone(); e.by = 0; return true;
    }
    const u = clamp(M.t / M.T, 0, 1), at = (w) => V3(M.a.x + (M.b.x - M.a.x) * w, M.a.y + (M.b.y - M.a.y) * w + 4 * w * (1 - w) * M.h, M.a.z + (M.b.z - M.a.z) * w), p = at(u); if (dt > 0) M.v = p.clone().sub(M.last).divideScalar(dt); M.last = p.clone(); Q.pos.copy(p); Q.fovKick = Math.max(Q.fovKick || 0, 7 * Math.sin(Math.PI * u)); if ((M.w = (M.w || 0) - dt) <= 0) { M.w = 0.32; g.audio.play('S_WindRush', 0.35, 1 + 0.4 * u); }
    if (u >= 1) { const v = M.v || V3(), s = Math.hypot(v.x, v.z) || 1; this.end(Q); Q.vel.set(v.x / s * 520, 0, v.z / s * 520); Q.grounded = true; const f = V3(p.x, p.y - 88, p.z); this.landed(f, k === GREAT); const [x, y] = this.R.loc(f); this.tell2(['down', Math.round(x), Math.round(y), k === GREAT ? 1 : 0]); g.audio.play(k === GREAT ? 'S_StrawLand' : 'S_FlingLand', 1, 1); Q.addShake(0.12); return false; } return true;
  }
  tell2(m) { if (this.R.host) { this.hitAt(m); this.R.cue('fl', m); } else this.R.ask(['fl', ...m]); }
  // he comes down among them: whoever is under him feels it, the rest are knocked away
  hitAt(m) { const g = this.R.g, p = this.R.w(+m[1] || 0, +m[2] || 0), r = 300; for (const E of g.enemies) { if (E.dead || E.isBoss || E.flung) continue; const d = Math.hypot(E.pos.x - p.x, E.pos.z - p.z); if (d > r || Math.abs(E.pos.y - p.y) > 260) continue; const n = V3(E.pos.x - p.x, 0, E.pos.z - p.z).normalize(); E.takeHit(E.maxHealth * (E.elite || E.radius > 70 ? 0.18 : 0.6) * clamp(1.2 - d / r, 0.4, 1), E.pos.clone(), n, false); if (!E.dead && E.radius < 80) E.launch(n.multiplyScalar(560).add(V3(0, 380, 0))); } }
  landed(p, big) { const g = this.R.g; g.fx.dust(p.clone().add(V3(0, 20, 0)), [0.78, 0.56, 0.44], big ? 420 : 260); if (big) for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28); g.fx.add({ pos: p.clone().add(V3(Math.cos(a) * 60, 40, Math.sin(a) * 60)), vel: V3(Math.cos(a) * rnd(120, 420), rnd(260, 620), Math.sin(a) * rnd(120, 420)), gravity: 620, drag: 0.8, life: rnd(0.9, 1.7), size0: rnd(14, 30), size1: 8, rot: rnd(0, 360), rotVel: rnd(-300, 300), c0: [0.82, 0.66, 0.34, 1], c1: [0.72, 0.56, 0.28, 0], tex: 'FX_Puff', mist: true }); } }
  loose(e) { e.st = 1; e.t = 0; e.v = 0; }
  // ================================================================ what is told
  asked(a) { if (a[0] !== 'fl') return false; const m = a.slice(1); if (m[0] === 'down') { m[1] = clamp(+m[1] || 0, -9e3, 9e3); m[2] = clamp(+m[2] || 0, -15e3, 15e3); this.hitAt(m); this.landed(this.R.w(m[1], m[2]), !!m[3]); this.R.cue('fl', m); return true; } this.cued('fl', m); this.R.cue('fl', m); return true; }
  cued(kind, m) {
    if (kind === 'lob') { this.throwArm(m | 0); return true; } if (kind !== 'fl' || !Array.isArray(m)) return kind === 'fl'; if (m[0] === 'down') { if (!this.R.host) this.landed(this.R.w(+m[1] || 0, +m[2] || 0), !!m[3]); return true; }
    const e = this.E[m[1] | 0]; if (!e || String(m[3]) === String(this.R.g.net.me || 'me')) return true; if (m[0] === 'sit') { e.by = String(m[3]); e.byT = this.t; this.R.loud(e.k === GREAT ? 'S_BigWind' : 'S_FlingWind', e.G.position, 0.9, 1); } else if (m[0] === 'no') e.by = 0; else if (m[0] === 'go') { e.by = 0; if (e.k === SMALL) e.a = +m[2] || 0; this.loose(e); this.R.loud(e.k === GREAT ? 'S_BigFling' : 'S_Fling', e.G.position, 1.2, 1); } return true;
  }
  // ================================================================ the ones that throw goblins. The host: one of them comes flying to a place of the level. T: how long he is in the air
  // (o: which kind; not from the horde's own count)
  from(at) { const [x, y] = this.R.loc(at), L = this.lobs.map((q, i) => ({ q, i, d: Math.hypot(q.x - x, q.y - y) })).filter((r) => r.q.cd <= 0 && r.d < 8200).sort((a, b) => a.d - b.d); return L.length ? L[Math.floor(Math.random() * Math.min(3, L.length))] : null; }
  // a creature that has just been made is one that was thrown
  send(E, at, j, T, dmg = 0.75) { const q = this.lobs[j], p = V3(this.R.A.c[0] + q.x, q.z + 640, this.R.A.c[1] + q.y), g = this.R.g; q.cd = 0.7; E.emerge = 0; E.pos.copy(p); E.heldT = g.time + T + 0.05; E.collides = false; const gr = at.clone(); gr.y = g.zoneZ(at.x, at.z); const H = g.hazards.marker(gr, E.attackDamage * dmg, 165, T, [1, 0.62, 0.25], 1); if (H) H.label = 'Thrown goblin'; E.flung = { t: 0, T, a: p, b: gr.clone().add(V3(0, E.half + 4, 0)), H }; stance(E, 'toss'); this.out.push(E); this.R.cue('lob', j); if (Math.random() < 0.7) g.audio.playAt('S_GobPanic', gr, 0.7, rnd(0.95, 1.2)); return E; }
  lob(at, T, model = null) { const r = this.from(at); if (!r) return null; const g = this.R.g, d = defOf(model || ['Nipper', 'Nipper', 'Basher', 'Basher', 'Slicer'][Math.floor(Math.random() * 5)]); if (d < 0) return null; const p = V3(this.R.A.c[0] + r.q.x, r.q.z + 640, this.R.A.c[1] + r.q.y), E = g.spawnEnemy(d, p, false, -1, 1, 1, 0, false); return E ? this.send(E, at, r.i, T) : null; }
  throwArm(j) { const q = this.lobs[j]; if (!q) return; q.st = 1; q.t = 0; q.v = 0; const p = q.G.position, c = this.R.g.player.pos; if (p.distanceTo(c) < 9000) this.R.loud('S_BigFling', p, 0.9, rnd(0.9, 1.1)); }
  // ================================================================ every frame: the arms, the ring
  arm(e, dt) {
    const k = e.k; e.t += dt; if (e.cd > 0) e.cd -= dt; if (e.st === 1) { const w = (k.stop - k.rest) / k.up; e.v += w * 14 * dt; e.v = Math.min(e.v, w * 1.7); e.an += e.v * dt; if (e.an >= k.stop) { e.an = k.stop; e.st = 2; e.t = 0; e.v = 0; } }
    else if (e.st === 2) { e.an = k.stop - 7 * Math.exp(-e.t * 5) * Math.abs(Math.sin(e.t * 17)); if (e.t > 0.55) { e.st = 3; e.t = 0; e.a1 = e.an; } } else if (e.st === 3) { const u = ease(e.t / k.back); e.an = e.a1 + (k.rest - e.a1) * u; if (e.t >= k.back) { e.st = 0; e.an = k.rest; } }
    e.A.rotation.x = e.an / DG;
  }
  frame(dt) {
    this.t += dt; const g = this.R.g, Q = g.player; for (const e of this.E) { if (e.st) this.arm(e, dt); else { const sit = e.by && e.by !== 'me' ? 0 : 0; void sit; e.A.rotation.x = e.an / DG; } if (e.by && e.by !== 'me' && this.t - (e.byT || 0) > 3) e.by = 0; if (e.k === SMALL) { if (this.me && this.me.e === e && this.me.ph === 0) { const w = Math.atan2(-look(Q).x, look(Q).z), q = wrap(w - e.a); e.a += clamp(q, -14 * dt, 14 * dt); } const y = -e.a; if (Math.abs(e.G.rotation.y - y) > 1e-4) e.G.rotation.y = y; } }
    for (const q of this.lobs) { if (q.st) this.arm(q, dt); else { q.cd = Math.max(0, q.cd - dt); q.A.rotation.x = q.an / DG; } }
    if (this.out.length) this.out = this.out.filter((E) => { if (E.dead || E.remove) return false; if (E.flung) return true; stance(E, ''); return false; });
    // what comes through the air leaves a streak behind it: you see it against the evening sky
    if ((this.trT = (this.trT || 0) - dt) <= 0) { this.trT = 0.045; for (const E of g.enemies) if (!E.dead && E.stance && E.stance.n === 'toss' && E.pos.y - g.zoneZ(E.pos.x, E.pos.z) > 170) g.fx.add({ pos: E.pos.clone(), vel: V3(rnd(-12, 12), rnd(-6, 24), rnd(-12, 12)), drag: 0.6, life: 0.7, size0: 84 + E.radius, size1: 26, c0: [0.96, 0.90, 0.82, 0.75], c1: [0.96, 0.86, 0.78, 0], tex: 'FX_Puff', mist: true }); }
    // where he would come down
    const e = this.me ? (this.me.ph === 0 && this.me.e.k === SMALL ? this.me.e : null) : this.near && this.near.k === SMALL && this.pickOne() === this.near ? this.near : null, w = e ? this.aim(Q, e) : this.me && this.me.ph && this.me.e.k === SMALL ? this.me.at : null; this.ring.visible = !!w; if (w) { this.ring.position.copy(this.R.w(w.x, w.y, 9)); const s = 1 + 0.06 * Math.sin(this.t * 6); this.ring.scale.set(s, 1, s); }
  }
}
