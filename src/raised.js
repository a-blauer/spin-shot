// (NOTES 605) The dead who get up on your side: whoever goes down in the light of a grave lamp (gravelamps.js) lies still for half a second and climbs out again as one of yours, pale green, for ten seconds. They run at the
// nearest of the others and hit hard, and the others turn on them. Always a Rattler, whoever it was; a big one gives a Grave Guard. At most eight at once.
// The host thinks for them and says where they are, eight times a second; everybody draws them for himself.
import * as THREE from 'three';
import { Body3D } from './body3d.js';
import { isFolk } from './folk.js';
import { defOf } from './kin.js';
import { V3, rnd, clamp } from './rules_journey.js';

export const MOST = 8, STAY = 10, LIE = 0.5, CLIMB = 1.05;
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), GREEN = [0.34, 1, 0.58], RIM = [0.30, 1, 0.55, 0.85], BONE = [0.66, 0.96, 0.74], CLOTH = [0.16, 0.36, 0.28], IDLE = V3();
const KIND = [{ n: 'Rattler', sp: 860, wind: 0.24, cool: 0.62, k: 0.42, reach: 92, hp: 4, many: 1, half: 78 }, { n: 'GraveGuard', sp: 640, wind: 0.42, cool: 0.85, k: 0.75, reach: 140, hp: 9, many: 3, half: 100 }];
export class Raised {
  // o: { home(p) → may one of them go there }
  constructor(Ru, o = {}) { this.R = Ru; this.o = o; this.L = []; this.n = 0; this.nt = 0; }
  off() { for (const A of this.L) this.drop(A); this.L = []; }
  get live() { let n = 0; for (const A of this.L) if (A.st !== 'end') n++; return n; }
  // the host: this one has just died in the light. by: who lit it
  rise(E, by) { if (!this.R.host || this.live >= MOST) return false; const big = E.ai === 'Brute' || E.elite || E.champion || E.def.model === 'GraveGuard' ? 1 : 0, [x, y] = this.R.loc(E.pos); this.n = (this.n + 1) % 1000; this.R.cue('rup', [this.n, big, Math.round(x), Math.round(y), Math.round((E.puppet && E.puppet.yaw3 || 0) * 100) / 100, E.id ?? -1]); const A = this.L[this.L.length - 1]; if (A) A.by = by || null; return true; }
  body(k) { if (!isFolk(KIND[k].n)) return null; const d = defOf(KIND[k].n), D = d >= 0 && this.R.g.data ? this.R.g.data.enemies[d] : null, Q = new Body3D(KIND[k].n, D ? D.scale || 1 : 1, [1, 1, 1], null, 0); if (!Q.gait) return null; Q.strainC = [BONE, CLOTH, GREEN]; Q.statusGlow = RIM; return Q; }
  cued(kind, a) {
    if (kind === 'rup') { if (Array.isArray(a)) this.start(a); return true; }
    if (kind === 'rp') { if (Array.isArray(a) && !this.R.host) this.told(a); return true; }
    if (kind === 'rh') { const A = this.L.find((q) => q.id === a); if (A && !this.R.host) { A.hit = 0; A.w = 0; } return true; } return false;
  }
  start([id, k, x, y, yaw, was]) {
    const R = this.R, g = R.g, p = R.w(+x || 0, +y || 0); k = k ? 1 : 0; const A = { id, k, K: KIND[k], p, q: p.clone(), v: V3(), yaw: +yaw || 0, t: 0, st: 'lie', hp: KIND[k].hp, E: null, cd: rnd(0, 0.3), w: -1, hit: 9, B: null, seen: 0, was, stuck: 0 };
    A.tg = { pos: V3(p.x, p.y + A.K.half, p.z), vel: A.v, dead: false, fresh: true, body: g.player.body, lastSwingStart: -9, ally: A, eye: () => A.tg.pos.clone().add(V3(0, 40, 0)), receiveDamage: () => this.hurt(A), applyKnockback() {} }; this.L.push(A);
    for (let i = 0; i < 9; i++) { const a = rnd(0, 6.283), r = rnd(10, 60); g.fx.add({ pos: V3(p.x + Math.cos(a) * r, p.y + 14, p.z + Math.sin(a) * r), vel: V3(-Math.cos(a) * 30, rnd(60, 190), -Math.sin(a) * 30), drag: 0.6, life: rnd(0.5, 1), size0: rnd(9, 17), size1: 4, c0: [0.24, 0.92, 0.44, 1], c1: [0.12, 0.7, 0.34, 0], tex: 'FX_Disc', glow: 0.45 }); }
  }
  drop(A) { if (A.B) { A.B.visible = false; if (A.B.dispose) A.B.dispose(); A.B = null; } A.tg.dead = true; }
  hurt(A) { if (!this.R.host || A.st !== 'go') return; A.hp -= 1; if (A.B) A.B.hurt(0.4); if (A.hp <= 0) this.end(A); }
  end(A) { if (A.st === 'end') return; A.st = 'end'; A.t = 0; A.tg.dead = true; if (A.B && A.B.startDeath) A.B.startDeath(V3(A.v.x, 0, A.v.z).lengthSq() > 1 ? V3(A.v.x, 0, A.v.z).normalize() : V3(Math.sin(A.yaw), 0, Math.cos(A.yaw)), { room: 90, push: 0.7 }); const g = this.R.g, at = V3(A.p.x, A.p.y + 70, A.p.z); this.R.loud('S_SoulEnd', at, 0.55, rnd(0.92, 1.1)); for (let i = 0; i < 8; i++) g.fx.add({ pos: at.clone(), vel: V3(rnd(-60, 60), rnd(90, 260), rnd(-60, 60)), drag: 0.8, life: rnd(0.7, 1.3), size0: rnd(12, 22), size1: 4, c0: [0.24, 0.92, 0.44, 1], c1: [0.12, 0.7, 0.34, 0], tex: 'FX_Disc', glow: 0.45 }); }
  // what the host said: [id, x, y, turn, what he does], one after the other
  told(a) { for (let i = 0; i + 4 < a.length; i += 5) { const A = this.L.find((q) => q.id === a[i]); if (!A || A.st === 'end') continue; const p = this.R.w(+a[i + 1] || 0, +a[i + 2] || 0); A.seen = this.R.t; if (A.q.distanceToSquared(p) > 490000) A.p.copy(p); const dt = clamp(this.R.t - (A.at || this.R.t - 0.13), 0.06, 0.4); A.at = this.R.t; A.v.set((p.x - A.q.x) / dt, 0, (p.z - A.q.z) / dt); A.q.copy(p); A.yaw = (+a[i + 3] || 0) / 100; if (a[i + 4] === 2) this.end(A); } }
  // ---- the host: whom he goes for, and how he gets there
  pick(A) {
    let best = null, bs = 1e9; const g = this.R.g; for (const E of g.enemies) { if (E.dead || E.remove || E.burrowed || E.emerge > 0.3 || E.raidHeart) continue; const d = Math.hypot(E.pos.x - A.p.x, E.pos.z - A.p.z); if (d > 2300 || E.pos.y - A.p.y > 360) continue; let s = d + (E.ai === 'Flyer' ? 500 : 0); for (const Q of this.L) if (Q !== A && Q.E === E) s += 260; if (A.bad === E) s += 900; if (s < bs) { bs = s; best = E; } } return best;
  }
  way(A, dx, dz, dt) {
    const D = this.R.D, sp = A.K.sp; for (const a of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9]) { const s = A.hand < 0 ? -a : a, c = Math.cos(s), q = Math.sin(s), x = dx * c - dz * q, z = dx * q + dz * c; if (!D.openAt(A.p.x + x * 70, A.p.z + z * 70)) continue; if (a) { if (!A.hand) A.hand = Math.random() < 0.5 ? 1 : -1; } const k = Math.min(1, dt * 9); A.v.x += (x * sp - A.v.x) * k; A.v.z += (z * sp - A.v.z) * k; A.p.x += A.v.x * dt; A.p.z += A.v.z * dt; return Math.abs(a) < 1; } A.v.multiplyScalar(0.5); return false;
  }
  think(A, dt) {
    const g = this.R.g; if ((A.look = (A.look || 0) - dt) <= 0 || !A.E || A.E.dead || A.E.remove) { A.look = 0.35; if (A.w < 0) A.E = this.pick(A); } A.cd -= dt; const E = A.E; if (!E) { A.v.multiplyScalar(Math.exp(-dt * 8)); return; }
    const dx = E.pos.x - A.p.x, dz = E.pos.z - A.p.z, d = Math.hypot(dx, dz) || 1, r = A.K.reach + E.radius; if (A.w >= 0) { A.w += dt; A.v.multiplyScalar(Math.exp(-dt * 10)); A.yaw += clamp(ang(Math.atan2(dx, dz) - A.yaw), -9 * dt, 9 * dt); if (A.w > A.K.wind) this.blow(A); return; }
    if (d < r && A.cd <= 0) { A.w = 0; return; } if (d < r * 0.8) { A.v.multiplyScalar(Math.exp(-dt * 10)); A.yaw += clamp(ang(Math.atan2(dx, dz) - A.yaw), -9 * dt, 9 * dt); return; }
    const x0 = A.p.x, z0 = A.p.z; this.way(A, dx / d, dz / d, dt); const got = Math.hypot(A.p.x - x0, A.p.z - z0); if (got < A.K.sp * dt * 0.25) { A.stuck += dt; if (A.stuck > 0.8) { A.bad = E; A.E = null; A.stuck = 0; A.hand = -(A.hand || 1); } } else A.stuck = Math.max(0, A.stuck - dt); if (Math.hypot(A.v.x, A.v.z) > 60) A.yaw += clamp(ang(Math.atan2(A.v.x, A.v.z) - A.yaw), -11 * dt, 11 * dt);
    for (const Q of this.L) if (Q !== A && Q.st === 'go') { const ex = A.p.x - Q.p.x, ez = A.p.z - Q.p.z, l = Math.hypot(ex, ez); if (l < 84 && l > 0.1) { const k = (84 - l) / l * 0.4; if (this.R.D.openAt(A.p.x + ex * k, A.p.z + ez * k)) { A.p.x += ex * k; A.p.z += ez * k; } } } void g;
  }
  blow(A) {
    A.w = -1; A.hit = 0; A.cd = A.K.cool; const R = this.R, f = V3(Math.sin(A.yaw), 0, Math.cos(A.yaw)); let n = 0; for (const E of R.g.enemies) { if (E.dead || E.remove || E.burrowed) continue; const ex = E.pos.x - A.p.x, ez = E.pos.z - A.p.z, d = Math.hypot(ex, ez); if (d > A.K.reach + E.radius + 30 || (d > 40 && (ex * f.x + ez * f.z) / d < 0.25)) continue; R.smash(E, A.K.k, V3(f.x, 0.15, f.z), A.by); if (!E.dead && !E.isBoss && E.applyKnock) E.applyKnock(V3(f.x * 220, 90, f.z * 220)); if (++n >= A.K.many) break; }
    R.cue('rh', A.id); if (n) R.loud('S_BoneHit', A.p, 0.7, A.k ? 0.8 : rnd(0.95, 1.15));
  }
  // whom an enemy turns on instead of a player: one of these, if he is nearer
  lureFor(E) { let b = null, bd = 620; for (const A of this.L) { if (A.st !== 'go') continue; const d = Math.hypot(A.p.x - E.pos.x, A.p.z - E.pos.z); if (d < bd) { bd = d; b = A; } } if (!b) return null; for (const q of this.R.players()) if (Math.hypot(q.x - E.pos.x, q.z - E.pos.z) < bd * 0.8) return null; return b.tg; }
  frame(dt) {
    const R = this.R, g = R.g, host = R.host; if (!this.L.length) return;
    for (const A of this.L) {
      A.t += dt; if (A.st === 'lie') { if (A.t > LIE) { A.st = 'up'; A.t = 0; R.loud('S_SoulUp', A.p, 0.9, A.k ? 0.8 : rnd(0.94, 1.1)); const E = A.was >= 0 ? g.enemies.find((q) => q.id === A.was && q.dead) : null; if (E) E.remove = true; } else if (Math.random() < dt * 30) g.fx.add({ pos: V3(A.p.x + rnd(-40, 40), A.p.y + 10, A.p.z + rnd(-40, 40)), vel: V3(0, rnd(70, 160), 0), life: 0.6, size0: 12, size1: 4, c0: [0.24, 0.92, 0.44, 0.9], c1: [0.12, 0.7, 0.34, 0], tex: 'FX_Disc', glow: 0.45 }); continue; }
      if (A.st === 'up' && A.t > CLIMB) { A.st = 'go'; A.t = 0; } if (A.st === 'go') { if (host) { this.think(A, dt); if (A.t > STAY) this.end(A); } else { A.q.x += A.v.x * dt; A.q.z += A.v.z * dt; const k = Math.min(1, dt * 12); A.p.x += (A.q.x - A.p.x) * k; A.p.z += (A.q.z - A.p.z) * k; if (A.t > STAY + 1.5) this.end(A); } }
      A.hit += dt; const T = R.T_; A.p.y = T ? T.H(A.p.x, A.p.z) : 0; const h = g.phys.raycastDown(V3(A.p.x, A.p.y + 90, A.p.z), 110, true); if (h && h.normal.y > 0.7 && h.point.y > A.p.y) A.p.y = h.point.y; A.tg.pos.set(A.p.x, A.p.y + A.K.half, A.p.z);
      if (!A.B) { A.B = this.body(A.k); if (A.B) { const B = A.B; B.visible = true; B.yaw3 = A.yaw; B.feet = A.p.clone(); } }
      if (A.B) { const B = A.B, up = A.st === 'up' ? clamp(A.t / CLIMB, 0, 1) : 1, run = Math.hypot(A.v.x, A.v.z); B.tick(dt, V3(A.p.x, A.p.y, A.p.z), { vel: A.st === 'go' ? A.v : IDLE, grounded: true, stagger: false, flying: false, crawler: false, faceToward: null, windup: A.w >= 0 ? clamp(A.w / A.K.wind, 0.55, 1) : 0, lunge: A.hit < 0.25 ? 1 : 0, sink: 1 - up * up * (3 - 2 * up), digging: up < 1 ? 1 : 0, frenzy: 0, speedRef: A.K.sp, stance: A.st === 'up' ? { n: 'grave', t: A.t / CLIMB * 1.3 } : null }); if (A.st !== 'end') B.yaw3 = A.yaw; void run; }
      if (A.st === 'go' && Math.random() < dt * 5) g.fx.add({ pos: V3(A.p.x + rnd(-24, 24), A.p.y + rnd(30, 130), A.p.z + rnd(-24, 24)), vel: V3(0, rnd(30, 80), 0), life: 0.7, size0: 9, size1: 3, c0: [0.24, 0.92, 0.44, 0.9], c1: [0.12, 0.7, 0.34, 0], tex: 'FX_Disc', glow: 0.45 });
    }
    for (let i = this.L.length - 1; i >= 0; i--) { const A = this.L[i]; if (A.st === 'end' && A.t > 1.9) { this.drop(A); this.L.splice(i, 1); } }
    if (host && g.net.active && (this.nt -= dt) <= 0) { this.nt = 0.125; const m = []; for (const A of this.L) if (A.st === 'go' || (A.st === 'end' && A.t < 0.5)) { const [x, y] = R.loc(A.p); m.push(A.id, Math.round(x), Math.round(y), Math.round(A.yaw * 100), A.st === 'end' ? 2 : 1); } if (m.length) g.net.emit('rl', { c: ['rp', m] }); }
  }
  draw(b) { for (const A of this.L) if (A.B && A.B.visible && A.st !== 'lie') A.B.draw(b.batch || b, b.fx || b, b.add || b, A.st !== 'end'); }
}
