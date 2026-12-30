// (NOTES 578) Tiny: what he does. How he moves is tiny.js; the pit he does it in is rules_bowl.js. He is nobody's enemy and nobody's friend: he has had enough, and whatever comes within reach of his chain gets it,
// goblins or you. What he is going to hit is marked on the floor for you. Meat he likes better than hitting things. And when the irons are off him he knows who that was.
//
// The host thinks for him; where he is and what he has begun is told to the others (cue: 'tp' where he stands, 'ta' what he does), and every machine plays it by the same clock.
import * as THREE from 'three';
import { Body3D } from './body3d.js';
import { isFolk, loadFolk } from './folk.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { COLLAR, CHEST } from './tiny.js';
import { stance } from './kin.js';
import * as P from './props_bowl.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, R = Math.random, rnd = (a, b) => a + R() * (b - a), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const SZ = 1.8, CHAIN = 780;      // how big he is; how far from the middle his feet can get
// how long each of the things he does takes, and when in it it lands
export const ACTS = { slam: [1.72, 0.82], swipe: [1.42, 0.60], toss: [1.85, 1.06], beat: [2.75, 0.5], roar: [1.95, 0.42], strain: [2.2, 9], yank: [0.95, 0.05], sit: [1e9, 9], feel: [2.15, 9], ask: [2.0, 9], ram: [1e9, 9], hold: [1e9, 9], wave: [2.4, 9], flinch: [0.7, 9], eat: [2.1, 0.5] };
const AHEAD = 262 * SZ, BLOW = 290, ARC = 600, HALF = 1.02;      // where his fists come down, how wide; the swing of his arm: how far out, half the angle
const DUST = [0.80, 0.58, 0.44];
export class Tiny {
  constructor(Ru, x, y) {
    this.R = Ru; this.p = Ru.w(x, y); this.p0 = this.p.clone(); this.post = Ru.w(0, 0); this.yaw = Math.PI; this.v = V3(); this.sp = 0; this.act = null; this.mode = 'idle'; this.t = 0; this.cd = 1; this.to = null; this.spare = 0; this.look = null; this.held = null; this.mad = 0; this.told = null; this.last = ''; this.beatT = rnd(6, 10); this.vis = true;
    this.B = null; loadFolk('gobtiny'); this.T = Ru.target({ x, y, r: 170, h: 480, hp: 1e9, col: [0.72, 0.68, 0.62] }); this.T.tiny = true;
    // the chain: points on a rope, a link drawn between each two
    this.N = 18; this.L = 66; this.pt = Array.from({ length: this.N }, (_, i) => ({ p: this.post.clone().add(V3((this.p.x - this.post.x) * i / 17, 60, (this.p.z - this.post.z) * i / 17)), o: null })); for (const q of this.pt) q.o = q.p.clone(); this.free = false; const g = PRIM.GEOS[shapeId(...P.link())]; this.cm = new THREE.InstancedMesh(g, toonMaterial({ vcol: true, instanced: true }), this.N); this.cm.frustumCulled = false; this.cm.userData.keep = true; Ru.root.add(this.cm);
  }
  off() { this.cm.removeFromParent(); this.cm.material.dispose(); this.cm.dispose(); this.drop(); }
  get g() { return this.R.g; }
  get f() { return V3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  // a place on him, in the world. (b: the bone; 2 his chest)
  on(b, p, out = V3()) { const B = this.B; if (!B || !B.gait || !B.gait.on) return out.copy(this.p).add(V3(0, 400, 0)); return out.copy(p).applyMatrix4(B.gait.bones(B.gait.key < 0 ? 0 : B.gait.key)[b]).applyMatrix4(this.root()); }
  hand(i, out = V3()) { const B = this.B; if (!B || !B.gait || !B.gait.hand) return out.copy(this.p).add(V3(0, 200, 0)); return B.gait.hand(i, this.root(), out); }
  root() { const m = this.m_ || (this.m_ = new THREE.Matrix4()); return m.makeRotationY(this.yaw).scale(V3(SZ, SZ, SZ)).setPosition(this.p.x, this.p.y, this.p.z); }
  // ================================================================ the host: what now
  begin(n, sd = 0) { this.R.cue('ta', [n, Math.round(this.p.x - this.R.A.c[0]), Math.round(this.p.z - this.R.A.c[1]), Math.round(this.yaw * 100) / 100, sd || (R() < 0.5 ? 1 : -1)]); }
  start(a) { const [n, x, y, yw, sd] = a; if (!this.R.host) { const q = this.R.w(+x || 0, +y || 0); if (q.distanceTo(this.p) > 260) this.p.copy(q); this.yaw = +yw || 0; } if (!ACTS[n]) { this.act = null; return; } this.act = { n, t: 0, sd, hit: false }; this.last = n; const g = this.R; if (n === 'slam' || n === 'swipe' || n === 'toss') g.loud('S_TinyGrunt', this.p, 1.3, rnd(0.94, 1.06)); if (n === 'ask') g.loud('S_TinyHuh', this.p, 1.3, 1); if (n === 'feel') g.loud('S_TinySniff', this.p, 1.1, 0.9); if (n === 'strain') g.loud('S_ChainTaut', this.p, 0.9, 0.9); }
  // who is there to be hit: the nearest of them, and you a little later than you deserve
  find(friend) {
    const g = this.g, L = this.R.players(), me = friend && L.length ? L.reduce((a, b) => (b.distanceTo(this.p) < a.distanceTo(this.p) ? b : a)) : null; let b = null, bd = 1e9; const reach = (p) => friend || Math.hypot(p.x - this.post.x, p.z - this.post.z) < CHAIN + 560;
    for (const E of g.enemies) { if (E.dead || E.isBoss || E.burrowed || E.flung || E.heldT > g.time || E.emerge > 0.3 || E.ai === 'Flyer' || !reach(E.pos)) continue; if (friend && (!this.R.near(E.pos, 1900) || !this.R.his(E.pos))) continue; const d = Math.hypot(E.pos.x - this.p.x, E.pos.z - this.p.z) + (friend ? 0.5 * Math.hypot(E.pos.x - me.x, E.pos.z - me.z) : 0); if (d < bd) { bd = d; b = { p: E.pos, E }; } }
    if (!friend && this.spare <= 0) for (const p of L) { const d = Math.hypot(p.x - this.p.x, p.z - this.p.z) + 240; if (d < bd && reach(p)) { bd = d; b = { p, me: true }; } } return b;
  }
  think(dt) {
    const Ru = this.R, g = this.g; this.cd -= dt; this.spare -= dt; this.beatT -= dt; this.go = null; if (this.act) { const A = this.act; if (A.t > ACTS[A.n][0]) { this.act = null; this.cd = Math.max(this.cd, this.mode === 'friend' ? rnd(1.0, 1.9) : rnd(0.25, 0.7)); } return; } if (this.mode === 'idle' || this.mode === 'gate') { this.idle(dt); return; } if (this.mode === 'script') return;
    const fr = this.mode === 'friend', M = fr ? null : Ru.meatFor(this); if (M) { const d = Math.hypot(M.x - this.p.x, M.z - this.p.z); this.to = V3(M.x, 0, M.z); if (d < AHEAD + 90) { if (this.facing(this.to) < 0.4) { this.meatI = M.i; this.begin('slam'); this.spare = 3.4; } else this.go = { p: this.to, turn: true }; } else this.go = { p: this.to, run: d > 700 }; return; }
    const Q = this.find(fr); if (!Q) { if (fr) this.keep(); else this.idle(dt, true); return; } this.to = Q.p; const d = Math.hypot(Q.p.x - this.p.x, Q.p.z - this.p.z), a = this.facing(Q.p); if (this.beatT < 0 && this.cd <= 0 && d > 600) { this.beatT = rnd(13, 20); this.begin(R() < 0.55 ? 'beat' : 'roar'); return; }
    // how many of them are in front of him; what suits
    if (d > 620 || a > 0.55) { this.go = { p: Q.p, run: d > 900, turn: d < 560 }; if (!fr) this.pull(dt, d); return; } if (this.cd > 0) { this.go = { p: Q.p, turn: true }; return; } let n = 0, near = null, nd = 1e9; const f = this.f; for (const E of g.enemies) { if (E.dead || E.isBoss || E.ai === 'Flyer') continue; const x = E.pos.x - this.p.x, z = E.pos.z - this.p.z, l = Math.hypot(x, z); if (l < 640 && (x * f.x + z * f.z) / (l || 1) > 0.35) { n++; if (l < 430 && E.radius < 70 && !E.elite && l < nd) { nd = l; near = E; } } }
    if (Q.me) this.spare = rnd(3.5, 6); const r = R(); this.begin(near && r < 0.26 && this.last !== 'toss' ? 'toss' : (n >= 3 && this.last !== 'swipe') || (d < 330 && r < 0.75) ? 'swipe' : 'slam'); if (this.act && this.act.n === 'toss') this.act.E = near;
  }
  facing(p) { return Math.abs(wrap(Math.atan2(p.x - this.p.x, p.z - this.p.z) - this.yaw)); }
  // nothing within reach: to the end of the chain, as near to them as it lets him, and tears at it
  idle(dt, want) {
    const Ps = this.R.players(); this.idT = (this.idT || 0) - dt; let q = null; if (want && Ps.length) { const g = this.g; let bd = 1e9; for (const p of [...Ps, ...g.enemies.filter((E) => !E.dead && E.ai !== 'Flyer').slice(0, 40).map((E) => E.pos)]) { const d = Math.hypot(p.x - this.p.x, p.z - this.p.z); if (d < bd) { bd = d; q = p; } } }
    if (q) { const x = q.x - this.post.x, z = q.z - this.post.z, l = Math.hypot(x, z) || 1, e = V3(this.post.x + x / l * (CHAIN - 14), 0, this.post.z + z / l * (CHAIN - 14)); this.to = q; if (Math.hypot(e.x - this.p.x, e.z - this.p.z) > 90) { this.go = { p: e, run: true }; this.pull(dt, 900); } else if (this.facing(q) > 0.3) this.go = { p: q, turn: true }; else if (this.cd <= 0) { this.cd = rnd(0.8, 2.2); this.begin(R() < 0.6 ? 'strain' : R() < 0.5 ? 'roar' : 'beat'); } return; }
    // before you come: up and down, up and down
    if (this.idT <= 0) { this.idT = rnd(3.5, 6); const a = rnd(0, 6.28); this.id = V3(this.post.x + Math.cos(a) * 560, 0, this.post.z + Math.sin(a) * 560); } if (this.id && Math.hypot(this.id.x - this.p.x, this.id.z - this.p.z) > 100) this.go = { p: this.id };
  }
  // he runs into the end of it
  pull(dt, d) { const l = Math.hypot(this.p.x - this.post.x, this.p.z - this.post.z); if (this.free || l < CHAIN - 6 || this.sp < 560) return; const f = this.f; if (((this.p.x - this.post.x) * f.x + (this.p.z - this.post.z) * f.z) / l < 0.5) return; void d; this.begin('yank'); }
  keep() { const P0 = this.R.players()[0]; if (!P0) return; const d = Math.hypot(P0.x - this.p.x, P0.z - this.p.z); this.to = P0; if (d > 760) this.go = { p: P0, run: d > 1300 }; else if (this.facing(P0) > 0.7) this.go = { p: P0, turn: true }; else if (this.beatT < 0) { this.beatT = rnd(9, 15); this.begin('beat'); } }
  // ================================================================ every machine: where he goes, and what comes of what he does
  move(dt) {
    const Ru = this.R, A = this.act, G = this.go, own = this.drive; this.drive = false; let want = 0; if (Ru.host) {
      if (G && !A) { const dx = G.p.x - this.p.x, dz = G.p.z - this.p.z, w = Math.atan2(dx, dz), q = wrap(w - this.yaw), tr = (G.turn ? 3.0 : G.run ? 2.6 : 2.3) * dt; this.yaw = wrap(this.yaw + clamp(q, -tr, tr)); if (!G.turn) want = (G.run ? G.v || 1020 : 330) * clamp(1.15 - Math.abs(q) * 0.9, 0.12, 1); }
      else if (A && this.to && (A.n === 'slam' || A.n === 'swipe' || A.n === 'toss') && A.t < ACTS[A.n][1] - 0.42) { const q = wrap(Math.atan2(this.to.x - this.p.x, this.to.z - this.p.z) - this.yaw); this.yaw = wrap(this.yaw + clamp(q, -1.5 * dt, 1.5 * dt)); }
      if (!own) this.sp += clamp(want - this.sp, -2600 * dt, 1500 * dt); const f = this.f, k_ = own ? 0 : this.sp * dt, x = this.p.x + f.x * k_, z = this.p.z + f.z * k_; this.p.x = x; this.p.z = z; if (!this.free) { const dx = x - this.post.x, dz = z - this.post.z, l = Math.hypot(dx, dz); if (l > CHAIN) { this.p.x = this.post.x + dx / l * CHAIN; this.p.z = this.post.z + dz / l * CHAIN; } if (l < 330 && this.mode !== 'script') { this.p.x = this.post.x + dx / (l || 1) * 330; this.p.z = this.post.z + dz / (l || 1) * 330; } } else Ru.within(this.p, this.mode);
      if (Ru.g.net.active && (this.tpT = (this.tpT || 0) - dt) <= 0) { this.tpT = 0.13; Ru.cue('tp', [Math.round(this.p.x - Ru.A.c[0]), Math.round(this.p.z - Ru.A.c[1]), Math.round(this.yaw * 100) / 100, Math.round(this.sp)]); }
    } else if (this.told) { const [x, y, w, s] = this.told, q = Ru.w(x, y); this.sp += (s - this.sp) * Math.min(1, dt * 8); const k = Math.min(1, dt * 7); this.p.x += (q.x - this.p.x) * k; this.p.z += (q.z - this.p.z) * k; this.yaw = wrap(this.yaw + wrap(w - this.yaw) * Math.min(1, dt * 9)); }
    this.p.y = Ru.T_.H(this.p.x, this.p.z); if (dt > 0) { this.v.copy(this.p).sub(this.p0).divideScalar(dt); this.v.y = 0; } this.p0.copy(this.p);
  }
  tellAt(a) { if (!this.R.host) this.told = a; }
  frame(dt) {
    const Ru = this.R, g = this.g; this.t += dt; if (!this.vis) return; if (Ru.host && dt > 0) this.think(dt); this.move(dt); const A = this.act; if (A) { const t0 = A.t; A.t += dt; this.happen(A, t0, A.t); if (!Ru.host && A.t > ACTS[A.n][0]) this.act = null; }
    if (!this.B) { if (!isFolk('Tiny')) return; this.B = new Body3D('Tiny', SZ, [1, 1, 1], null, 0); this.B.visible = true; this.B.yaw3 = this.yaw; if (this.B.gait) this.B.gait.floor = (x, z) => Ru.T_.H(x, z); }
    const B = this.B; B.yaw3 = this.yaw; B.tick(dt, this.p, { vel: this.v, grounded: true, stagger: false, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, digging: 0, frenzy: 0, speedRef: 600, look: this.look || this.gaze(), stance: A ? { n: A.n === 'eat' ? 'feel' : A.n, t: A.t, sd: A.sd, u: A.n === 'hold' ? this.lift || 0 : undefined } : null }); B.yaw3 = this.yaw;
    this.T.pos.copy(this.p).add(V3(0, 250, 0)); if (B.gait && B.gait.steps) for (const [i, x, y, z, k] of B.gait.steps.splice(0)) { const at = V3(x, y, z), d = at.distanceTo(g.player.pos); if (d > 5200) continue; Ru.loud('S_TinyStep', at, (i < 2 ? 0.62 : 0.8) * k, rnd(0.92, 1.08)); if (d < 2600) g.fx.dust(at.clone().add(V3(0, 12, 0)), DUST, 70 + 70 * k); if (k > 0.9 && d < 1400) g.shakeAt(at, 130 * k); }
    this.shove(dt); this.rope(dt);
  }
  gaze() { if (this.to) return this._l ? this._l.set(this.to.x, this.p.y + 120, this.to.z) : (this._l = V3(this.to.x, 120, this.to.z)); return null; }
  // nobody walks through him
  shove(dt) { const P0 = this.g.player; if (P0.dead || this.g.carry) return; const dx = P0.pos.x - this.p.x, dz = P0.pos.z - this.p.z, l = Math.hypot(dx, dz), r = 150; if (l < r && P0.pos.y < this.p.y + 520) { const k = (r - l) / (l || 1) * Math.min(1, dt * 14); P0.pos.x += dx * k; P0.pos.z += dz * k; } }
  // ---- the moments in what he does. t0 was the last frame
  happen(A, t0, t) {
    const Ru = this.R, g = this.g, past = (x) => t0 < x && t >= x, f = this.f, n = A.n, H = ACTS[n][1], fr = this.mode === 'friend' || this.mode === 'script';
    if (n === 'slam') { const at = V3(this.p.x + f.x * AHEAD, 0, this.p.z + f.z * AHEAD); if (past(0.38) && Ru.host && !fr) { at.y = Ru.T_.H(at.x, at.z); A.at = at; const M = g.hazards.marker(at, Ru.blow() * 1.7, BLOW, H - 0.38, [1, 0.62, 0.25], 1); if (M) M.label = 'Tiny'; } if (past(H)) { const c = A.at || at; c.y = Ru.T_.H(c.x, c.z); Ru.loud('S_TinySlam', c, 1.8, rnd(0.95, 1.05)); g.shakeAt(c, 760); g.fx.dust(c.clone().add(V3(0, 20, 0)), DUST, 420); for (let i = 0; i < 9; i++) { const a = i * 0.7 + R(); g.fx.add({ pos: c.clone().add(V3(Math.cos(a) * 90, 30, Math.sin(a) * 90)), vel: V3(Math.cos(a) * rnd(200, 620), rnd(260, 620), Math.sin(a) * rnd(200, 620)), gravity: 1500, life: rnd(0.6, 1.1), size0: rnd(16, 34), size1: 10, rot: rnd(0, 360), rotVel: rnd(-400, 400), c0: [0.72, 0.50, 0.38, 1], tex: 'FX_Disc', kind: 'sprite', fadeOut: 0.3 }); } if (Ru.host) { this.hitAll(c, BLOW + 20, 1.25, 900); if (this.meatI !== undefined && this.meatI !== null) { Ru.eaten(this.meatI, c); this.meatI = null; } } } }
    else if (n === 'swipe') { const y1 = this.yaw; if (past(0.20) && Ru.host && !fr) { const M = g.hazards.marker(V3(this.p.x, Ru.T_.H(this.p.x, this.p.z), this.p.z), Ru.blow() * 1.35, ARC, H - 0.20, [1, 0.62, 0.25], 1, { kind: 2, half: HALF, yaw: y1, dir: A.sd > 0 ? -1 : 1 }); if (M) M.label = 'Tiny'; } if (past(0.44)) Ru.loud('S_TinySwipe', this.p, 1.4, rnd(0.94, 1.06)); if (past(H) && Ru.host) this.hitAll(this.p, ARC, 1.1, 1250, (E) => { const x = E.pos.x - this.p.x, z = E.pos.z - this.p.z; return Math.abs(wrap(Math.atan2(x, z) - y1)) < HALF + 0.12; }, A.sd); if (t > 0.42 && t < 0.86 && (A.d = (A.d || 0) - 1) <= 0) { A.d = 2; g.fx.dust(this.hand(A.sd > 0 ? 0 : 1).setY(this.p.y + 20), DUST, 150); } }
    else if (n === 'toss') { const i = A.sd > 0 ? 0 : 1; if (past(0.36) && Ru.host) { let E = A.E; if (!E || E.dead || E.pos.distanceTo(this.p) > 640) { E = null; let bd = 560; for (const Q of g.enemies) { if (Q.dead || Q.isBoss || Q.elite || Q.radius > 70 || Q.ai === 'Flyer' || Q.heldT > g.time) continue; const x = Q.pos.x - this.p.x, z = Q.pos.z - this.p.z, l = Math.hypot(x, z); if (l < bd && (x * f.x + z * f.z) / (l || 1) > 0.3) { bd = l; E = Q; } } } if (E) { this.held = E; E.collides = false; stance(E, 'held'); g.audio.playAt('S_GobPanic', E.pos, 1, 1.15); } }
      const E = this.held; if (E && Ru.host) { if (E.dead) this.held = null; else { E.heldT = g.time + 0.25; const h = this.hand(i); h.y -= 20; E.pos.lerp(h, Math.min(1, 0.35 + t * 0.5)); if (past(H)) { this.held = null; Ru.thrown(E, this.p.clone().add(V3(0, 420, 0)), this.f); } } } if (past(H - 0.02)) Ru.loud('S_TinySwipe', this.p, 1.2, 1.2); }
    else if (n === 'beat') { for (let k = 0; k < 6; k++) if (past(0.52 + k * 0.2027)) Ru.loud('S_TinyBeat', this.p, 1.1, k % 2 ? 1.04 : 0.96); if (past(1.45)) { Ru.loud('S_TinyRoar', this.p, 1.7, rnd(0.95, 1.05)); Ru.roared(this.p, 0.7); g.shakeAt(this.p, 300); } }
    else if (n === 'roar') { if (past(0.36)) { Ru.loud('S_TinyRoar', this.p, 1.8, rnd(0.93, 1.03)); Ru.roared(this.p, 1); g.shakeAt(this.p, 360); } }
    else if (n === 'yank') { if (past(0.03)) { Ru.loud('S_ChainYank', this.p, 1.5, 1); Ru.loud('S_TinyHurt', this.p, 1.2, 1); this.sp *= -0.25; g.shakeAt(this.p, 320); g.fx.sparks(this.post.clone().add(V3(0, 180, 0)), V3(0, 1, 0), [1, 0.85, 0.5], 9); if (Ru.stands) Ru.laugh(); } }
    else if (n === 'strain') { if ((A.c = (A.c || 0) - 0.016) <= 0) { A.c = 0.5; Ru.loud('S_ChainRattle', this.p, 0.7, rnd(0.9, 1.1)); } }
    else if (n === 'eat') { if (past(0.3)) Ru.loud('S_TinyEat', this.p, 1.2, 1); }
  }
  hitAll(at, r, k, push, ok = null, sd = 0) {
    const Ru = this.R, g = this.g; Ru.each(at, r, (E) => { if (E.isBoss || E.flung || (ok && !ok(E)) || E.pos.y > at.y + 460) return; const d = V3(E.pos.x - this.p.x, 0, E.pos.z - this.p.z).normalize(); if (sd) d.set(d.x * 0.5 - d.z * sd * 0.86, 0, d.z * 0.5 + d.x * sd * 0.86).normalize(); const big = E.radius > 70; Ru.smash(E, big ? 0.42 : k, d); if (!E.dead) { if (big) E.staggerT = Math.max(E.staggerT || 0, 0.6); else E.launch(d.multiplyScalar(push * rnd(0.6, 1)).add(V3(0, rnd(420, 700), 0))); } }); void g;
  }
  drop() { const E = this.held; if (E && !E.dead) { E.heldT = 0; E.collides = true; stance(E, ''); } this.held = null; }
  // ================================================================ the chain: from the block to his neck, over his back and along the floor
  unchain() { this.free = true; const a = this.pt; a[a.length - 1].fall = true; }
  rope(dt) {
    const a = this.pt, n = a.length, h = Math.min(0.033, dt), g = -1500 * h * h, k0 = V3(this.post.x, this.post.y + 190, this.post.z), T = this.R.T_; if (dt <= 0) return; const far = this.g.player.pos.distanceToSquared(this.post) > 5e7; this.cm.visible = !far; if (far) return; for (let i = 0; i < n; i++) { const q = a[i], x = q.p.x, y = q.p.y, z = q.p.z; q.p.x += (x - q.o.x) * 0.965; q.p.y += (y - q.o.y) * 0.965 + g; q.p.z += (z - q.o.z) * 0.965; q.o.set(x, y, z); }
    const e = this.free ? null : this.on(2, COLLAR); for (let it = 0; it < 14; it++) { a[0].p.copy(k0); if (e) a[n - 1].p.copy(e); for (let i = 1; i < n; i++) { const p = a[i - 1].p, q = a[i].p, dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, d = Math.hypot(dx, dy, dz) || 1, s = (d - this.L) / d * 0.5; if (d < this.L && i < n - 1) continue; const wa = i === 1 ? 0 : 1, wb = e && i === n - 1 ? 0 : 1, w = 2 / (wa + wb || 1); p.x += dx * s * wa * w; p.y += dy * s * wa * w; p.z += dz * s * wa * w; q.x -= dx * s * wb * w; q.y -= dy * s * wb * w; q.z -= dz * s * wb * w; } for (let i = 1; i < n; i++) { const q = a[i].p, y = T.H(q.x, q.z) + 14; if (q.y < y) { q.y = y; a[i].o.x += (q.x - a[i].o.x) * 0.3; a[i].o.z += (q.z - a[i].o.z) * 0.3; } } }
    const m = new THREE.Matrix4(), u = V3(), s = V3(1, 1, 1), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(); for (let i = 0; i < n - 1; i++) { u.copy(a[i + 1].p).sub(a[i].p); const l = u.length() || 1; u.divideScalar(l); q.setFromUnitVectors(V3(0, 1, 0), u); q2.setFromAxisAngle(V3(0, 1, 0), i % 2 ? 1.571 : 0); q.multiply(q2); m.compose(a[i].p.clone().add(a[i + 1].p).multiplyScalar(0.5), q, s); this.cm.setMatrixAt(i, m); } this.cm.count = n - 1; this.cm.instanceMatrix.needsUpdate = true;
  }
  // with the rest of the creatures (game.actorDraw)
  draw(b) { if (this.B && this.vis) this.B.draw(b.batch || b, b.fx || b, b.add || b, true); }
}
void lerp; void ease; void CHEST;
