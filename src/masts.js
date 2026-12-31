// (NOTES 594) The masts of the Drowned Fleet. A mast is as thick as a gnome's house and as high as a church; it stands in a ring of iron with thick rope wound round its foot. Shoot the rope through, and it comes down away from
// whoever shot, over everything that stands there; where it hits the deck it breaks into its lengths, and those roll off and take some more along. While it stands, the seafolk come down its ropes out of the basket.
// The host counts the hits and says which way it goes; the rest every machine works out from the time since. Over the wire: mf [which, the way it falls * 100]
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { goldHit } from './knots.js';
import * as F from './props_fleet.js';
import { V } from './mapkit.js';
import { stance } from './kin.js';

const FOOT = F.MAST.foot, LOG = F.MAST.log, N = F.MAST.logs, NEST = F.MAST.nest, CRACK = 0.85, FALL = 1.25, LEN = 4700, HALF = 330, WOOD = [[0.58, 0.44, 0.30], [0.72, 0.58, 0.42], [0.46, 0.34, 0.23], [0.86, 0.78, 0.62]], CLOTH = [[0.84, 0.78, 0.62], [0.76, 0.70, 0.54]], ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const _v = V3(), _q = new THREE.Quaternion(), _a = V3(), UP = V3(0, 1, 0), ROPES = [38, 142, 218, 322], OUT = 1780, HANG = Math.atan2(1235, NEST + 190);
export class Masts {
  // o: { at: [[x, y, part, how its yards are turned]], on(part) → may it be shot now, land(x, y) → how far inside the rail a place is, bare: numbers of those that are only stumps }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.L = o.at.map(([x, y, part, yw = 0, late = 0], i) => {
      const M = { i, x, y, part, late, st: 0, t: 0, dir: 0, hit: new Set(), logs: [], ropes: [] }, G = (M.G = Ru.group(x, y, 0, 0)); G.position.y = Ru.abs(0, 0, Ru.gh(x, y)).y; M.foot = Ru.piece(F.mastFoot(0), G); M.stump = Ru.piece(F.mastFoot(1), G); M.stump.visible = false;
      const U = (M.up = new THREE.Group()); U.position.y = FOOT; G.add(U); for (let k = 0; k < N; k++) Ru.piece(F.mastLog(k, 0), U, 0, 0, (k + 0.5) * LOG, k * 67); Ru.piece(F.mastTop(), U, 0, 0, N * LOG); Ru.piece(F.nest(), U, 0, 0, NEST - FOOT); for (const [k, z] of F.MAST.yard.entries()) Ru.piece(F.yard(k), U, 0, 0, z - FOOT + 1150 - k * 60, yw + (k ? 9 : -6)); for (const a of [30, 150, 270]) { const c = Math.cos(a / 57.2958) * 540, s = Math.sin(a / 57.2958) * 540; Ru.piece(F.shellLamp(), U, c, s, NEST - FOOT + 300, a + 90); Ru.piece(F.shellLampGlow(), U, c, s, NEST - FOOT + 300, a + 90, 1, 1.0); }
      // the ropes they slide down by, from the basket's rim to the deck
      for (const a0 of ROPES) { const a = (a0 + yw) / 57.2958, r1 = OUT, ax = x + Math.cos(a) * 545, ay = y + Math.sin(a) * 545, bx = x + Math.cos(a) * r1, by = y + Math.sin(a) * r1; if (o.land(bx, by) < 260 || (late && o.clear && o.clear(bx, by))) continue; const Q = new THREE.Group(); Q.rotation.order = 'YXZ'; Ru.root.add(Q); Ru.piece(F.slideRope(), Q); Q.position.copy(Ru.abs(ax, ay, Ru.gh(x, y) + NEST + 190)); Q.rotation.y = -a; const cl = Ru.piece(F.cleat(), Q, r1 - 545, 0, -NEST - 190); M.ropes.push({ Q, cl, at: [bx, by], a: Ru.abs(ax, ay, Ru.gh(x, y) + NEST + 60), b: Ru.abs(bx, by, Ru.gh(bx, by)) }); }
      M.body = Ru.solid(x, y, 205, 205, 2600, -40); M.free = Ru.shut(x, y, 250, 250); M.T = Ru.target({ x, y, z0: 60, r: 262, h: 330, hp: 10, gold: 1, mast: i, col: [1, 0.86, 0.55] }); M.T.pos.y += Ru.gh(x, y); M.T.hp0 = M.T.hp = 10 * (1 + 0.5 * (Ru.D.more || 0)); M.rope = Ru.piece(F.lashing(), G); if (late) { M.keep = 3; M.rope.visible = false; } return M;
    });
  }
  // may this one be shot at? (rules: ready(T))
  open(T) { const M = this.L[T.mast]; return !!M && M.st === 0 && !M.keep && this.o.on(M.part); }
  // the Captain is there: the last masts may be cut too, and the ropes that come down where he fights are let go of and hang (at(x, y): one that has to go)
  free(at) { for (const M of this.L) { if (M.keep === 3) { M.keep = 0; if (!M.st) M.rope.visible = true; } for (const Q of M.ropes) if (!Q.go && at(...Q.at)) { Q.go = 1; Q.gt = 0; this.R.root.attach(Q.cl); } } }
  standing(part) { return this.L.filter((M) => M.st === 0 && M.part === part); }
  // the host: it is shot through; dir: the way the shot went
  cut(T, dir) { const M = this.L[T.mast]; if (!M || M.st) return; this.R.cue('mf', [M.i, Math.round(Math.atan2(dir.x, dir.z) * 100)]); }
  cued(kind, a) { if (kind !== 'mf') return false; if (Array.isArray(a)) this.fell(this.L[a[0] | 0], (+a[1] || 0) / 100, true); return true; }
  // a: the way it falls, atan2(x, z). live: it is seen to (0: it lies already, for whoever comes in later)
  fell(M, a, live) {
    if (!M || M.st) return; M.st = 1; M.t = 0; M.dir = a; M.T.shut = true; M.T.st = 1; M.hit.clear(); M.rope.visible = false; if (!live) { this.down(M, false); return; }
    const p = M.G.position.clone().add(V3(0, 230, 0)), R = this.R; R.loud('S_MastCrack', p, 1.7, 1); R.chips(p, 14, WOOD, 620, 34); for (let i = 0; i < 5; i++) R.g.fx.sparks(p, V3(rnd(-1, 1), rnd(0, 1), rnd(-1, 1)).normalize(), [1, 0.86, 0.55], 7);
  }
  // it lies: the lengths come apart
  down(M, live) {
    const R = this.R, g = R.g, dx = Math.sin(M.dir), dz = Math.cos(M.dir), y0 = M.G.position.y; M.st = 2; M.t = 0; M.up.visible = false; M.foot.visible = false; M.stump.visible = true; for (const Q of M.ropes) { Q.Q.visible = false; if (Q.go) Q.cl.visible = true; } M.body.box.max.y = y0 + FOOT + 60; if (!live) { M.st = 3; if (M.bridge) this.o.bridge(M, false); return; }
    if (M.bridge) this.o.bridge(M, true); const at = (s, h = 40) => V3(M.G.position.x + dx * s, y0 + h, M.G.position.z + dz * s); R.loud('S_MastCrash', at(2300), 2.0, 1); g.shakeAt(at(1500), 90); for (let i = 0; i < 9; i++) { const p = at(520 + i * 500 + rnd(-60, 60)); if (this.o.land(...R.loc(p)) < -200) continue; g.fx.dust(p, [0.62, 0.55, 0.44], 320); R.chips(p, 7, i > 5 ? CLOTH : WOOD, 900, 40); }
    for (let k = M.bridge ? 3 : 0; k < N; k++) { const Q = new THREE.Group(); R.root.add(Q); const m = R.piece(F.mastLog(k, 1), Q), s = 300 + (k + 0.5) * LOG, e = k % 2 ? 1 : -1; m.quaternion.setFromUnitVectors(UP, V3(0, 0, 1)); const L = { Q, m, r: 234 - k * 11, p: at(s, 234 - k * 11), v: V3(-dz * e, 0, dx * e).multiplyScalar(rnd(520, 980)).addScaledVector(V3(dx, 0, dz), rnd(-40, 240)), vy: rnd(260, 520), e, sp: 0, yaw: M.dir, w: rnd(-0.24, 0.24), t: 0, end: rnd(1.9, 3.1), hit: new Set() }; Q.position.copy(L.p); M.logs.push(L); }
    // whoever stood under it
    if (R.host) for (const E of g.enemies.slice()) { if (E.dead || E.boat) continue; const X = E.pos.x - M.G.position.x, Z = E.pos.z - M.G.position.z, s = X * dx + Z * dz, c = Math.abs(X * dz - Z * dx); if (s < 120 || s > LEN || c > HALF + (E.radius || 40) || E.pos.y > y0 + 700) continue; M.hit.add(E); if (E.isBoss && this.o.boss) this.o.boss(E, V3(dx, 0.2, dz)); else R.smash(E, E.ai === 'Brute' ? 0.55 : 1.3, V3(dx, 0.2, dz)); }
  }
  // (nobody is hurt by one of ours; whoever stands under it is pushed aside)
  shove(M) { const P = this.R.g.player, dx = Math.sin(M.dir), dz = Math.cos(M.dir); if (P.dead) return; const X = P.pos.x - M.G.position.x, Z = P.pos.z - M.G.position.z, s = X * dx + Z * dz, c = X * dz - Z * dx; if (s < 0 || s > LEN || Math.abs(c) > HALF + 60 || P.pos.y > M.G.position.y + 900) return; const k = c < 0 ? -1 : 1; P.applyKnockback(V3(dz * k * 900, 330, -dx * k * 900)); }
  frame(dt) {
    this.t += dt; const R = this.R, g = R.g; for (const M of this.L) {
      for (const Q of M.ropes) if (Q.go && Q.gt < 6 && Q.Q.visible) { Q.gt += dt; const k = Q.gt * 1.9; Q.Q.rotation.z = -HANG * (1 - Math.cos(k) * Math.exp(-Q.gt * 0.55)); }
      if (M.st === 0) { const T = M.T; M.up.rotation.z = 0.0035 * Math.sin(this.t * 0.7 + M.i * 2) + 0.012 * (T.jolt || 0) * Math.sin(this.t * 60); continue; }
      if (M.st === 1) { M.t += dt; const u = (M.t - CRACK) / FALL, th = u <= 0 ? 0.030 * ease(M.t / CRACK) + 0.006 * Math.sin(M.t * 47) * Math.min(1, M.t * 4) : 0.030 + (Math.PI / 2 + 0.012) * Math.min(1, u) ** 2.5; _a.set(Math.cos(M.dir), 0, -Math.sin(M.dir)); M.up.quaternion.setFromAxisAngle(_a, th); if (u > 0 && !M.go) { M.go = true; R.loud('S_MastFall', M.G.position.clone().add(V3(0, 900, 0)), 1.6, 1); for (const Q of M.ropes) Q.Q.visible = false; } if (u > 0.72 && !M.sh) { M.sh = true; this.shove(M); } if (u >= 1) this.down(M, true); continue; }
      if (M.st === 2) { M.t += dt; let n = 0; for (const L of M.logs) if (L.Q.visible) { n++; this.roll(L, dt, M); } if (!n) M.st = 3; }
    }
    void g;
  }
  roll(L, dt, M) {
    const R = this.R, g = R.g, T = R.T_; L.t += dt; L.v.multiplyScalar(Math.exp(-dt * 0.55)); L.p.addScaledVector(L.v, dt); L.vy -= 2300 * dt; L.p.y += L.vy * dt; const f = T.H(L.p.x, L.p.z) + L.r; if (L.p.y < f) { L.p.y = f; if (L.vy < -260) { R.loud('S_LogBump', L.p, 0.8, rnd(0.9, 1.12)); g.fx.dust(L.p.clone().setY(f - L.r + 20), [0.6, 0.53, 0.42], 170); } L.vy = L.vy < -240 ? -L.vy * 0.34 : 0; } L.yaw += L.w * dt; const side = L.v.x * Math.cos(L.yaw) - L.v.z * Math.sin(L.yaw); L.sp += side / L.r * dt;
    L.Q.position.copy(L.p); _q.setFromAxisAngle(UP, L.yaw); L.Q.quaternion.copy(_q); L.Q.rotateZ(-L.sp); const [x, y] = R.loc(L.p), edge = this.o.land(x, y);
    if (R.host) { const ux = Math.sin(L.yaw), uz = Math.cos(L.yaw); for (const E of g.enemies) { if (E.dead || M.hit.has(E) || E.pos.y > L.p.y + 320) continue; const X = E.pos.x - L.p.x, Z = E.pos.z - L.p.z, s = Math.abs(X * ux + Z * uz), c = Math.abs(X * uz - Z * ux); if (s < LOG / 2 + 30 && c < L.r + (E.radius || 40)) { M.hit.add(E); R.smash(E, E.ai === 'Brute' ? 0.35 : 1.1, L.v.clone().setY(200).normalize()); } } }
    const P = g.player, near = !P.dead && Math.hypot(P.pos.x - L.p.x, P.pos.z - L.p.z) < L.r + 330; if (L.t > L.end || edge < 330 || near) this.crumble(L);
  }
  crumble(L) { const R = this.R, g = R.g, ux = Math.sin(L.yaw), uz = Math.cos(L.yaw); L.Q.visible = false; R.loud('S_LogBreak', L.p, 1.0, rnd(0.92, 1.1)); for (let i = -1; i <= 1; i++) { const p = L.p.clone().add(V3(ux * i * 250, 0, uz * i * 250)); R.chips(p, 6, WOOD, 700, 42); g.fx.dust(p, [0.62, 0.55, 0.44], 230); } R.root.remove(L.Q); }

  // ---- the host: a place on a rope for the next of the horde, not over anybody's head; null: some other way
  slide(p, k) { let b = null, bd = 1e9; for (const M of this.L) { if (M.st || M.part > k || M.keep === 2) continue; for (const Q of M.ropes) { if (Q.go) continue; if (this.t - (Q.used || -9) < 0.5) continue; const d = Math.hypot(Q.b.x - p.x, Q.b.z - p.z); if (d < 760 || d > 3600) continue; const s = Math.abs(d - 1300) + rnd(0, 700); if (s < bd) { bd = s; b = { M, Q }; } } } if (b) b.Q.used = this.t; return b; }
  ride(E, s) { const Q = s.Q, a = Q.a.clone(), b = Q.b.clone(), h = E.half; a.y += h - 40; b.y += h + 4; const j = V3(rnd(-26, 26), 0, rnd(-26, 26)); E.emerge = 0; E.collides = false; E.grounded = false; E.pos.copy(a); E.flung = { t: 0, T: rnd(1.0, 1.2), a, b: b.add(j), H: null, arc: -70 }; E.heldT = this.R.g.time + 1.5; stance(E, 'slide'); E.onMast = s.M; }
  // whoever is still on the ropes of a falling mast comes down with it
  shake() { for (const E of this.R.g.enemies) if (E.onMast) { if (!E.flung || E.dead) { E.onMast = null; continue; } if (E.onMast.st) { E.onMast = null; E.flung = null; E.collides = true; E.heldT = 0; E.launch(V3(rnd(-300, 300), 100, rnd(-300, 300))); stance(E, 'toss'); this.R.smash(E, 1.3, V3(0, -1, 0)); } } }
  struck(T, at) { goldHit(this.R, T, at); if (Math.random() < 0.5) this.R.chips(at.clone(), 2, [[0.8, 0.7, 0.5]], 260, 14); }
  state() { return this.L.map((M) => (M.st ? Math.round(M.dir * 100) + 1000 : 0)); }
  restore(a) { if (Array.isArray(a)) a.slice(0, this.L.length).forEach((d, i) => { if (+d) this.fell(this.L[i], (+d - 1000) / 100, false); }); }
}
void V; void _v;
