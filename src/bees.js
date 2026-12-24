// (NOTES 459) The bees of the great oak. Each hive that is cut loose sends some of its own to every player: they keep out at the sides of
// what you are looking at, and every few seconds one of them picks something near you, goes for it and stings. The rest stay about the
// door of their hive. All of them are drawn in two calls (bodies, wings).
//   The host counts the stings (a seventh of what an ordinary creature has; very little to anything big). Everybody else's bees go through
//   the same motions and do no harm.
import * as THREE from 'three';
import { V3, TAU } from './rules.js';
import { PRIM, shapeId } from './world.js';
import * as O from './props_oak.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const MAX = 260, EACH = 6, HOME = 13, REACH = 1050, D = V3(), A = V3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), W = new THREE.Matrix4(), S = V3(1, 1, 1), E3 = new THREE.Euler(0, 0, 0, 'YXZ'), NIL = new THREE.Matrix4().makeScale(0, 0, 0);
let WG = null;
export class Bees {
  constructor(Ru) {
    this.Ru = Ru; this.L = []; this.t = 0; this.hives = []; this.tg = new Map(); this.storm = null; this.stung = 0; const [b, w] = [O.bee(), O.beeWings()], bg = PRIM.GEOS[shapeId(b[0], b[1])]; if (!WG) { WG = PRIM.GEOS[shapeId(w[0], w[1])].clone(); WG.translate(0, -13, 0); WG.userData.keep = true; }
    this.b = new THREE.InstancedMesh(bg, Ru.mat(0.3), MAX); this.w = new THREE.InstancedMesh(WG, Ru.mat(0.5), MAX); for (const m of [this.b, this.w]) { m.frustumCulled = false; m.count = 0; m.userData.noShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); Ru.root.add(m); }
  }
  // the players there are: this machine's own, and the others' ghosts
  folk() { const g = this.Ru.g, L = [{ k: 0, P: g.player, pos: g.player.pos, dead: g.player.dead }]; if (g.net.ghosts) for (const [k, q] of g.net.ghosts) if (q && q.pos) L.push({ k: 'g' + k, P: q, pos: q.pos, dead: q.dead }); return L; }
  // a hive is open. p its door, d the way it faces. quiet: it has been for a while
  open(p, d, quiet = false) { const H = { p: p.clone(), d: d.clone().normalize(), n: this.hives.length }; this.hives.push(H); for (let i = 0; i < HOME; i++) this.add({ home: H, d: quiet ? 0 : i * 0.03 }); for (const F of this.folk()) for (let i = 0; i < EACH; i++) this.add({ who: F.k, from: H, d: quiet ? 0 : 0.1 + i * 0.08, n: i }); }
  add(o) { if (this.L.length >= MAX) return null; const H = o.home || o.from, b = Object.assign({ p: H ? H.p.clone().add(V3(rnd(-60, 60), rnd(-60, 60), rnd(-60, 60))) : V3(), v: H ? H.d.clone().multiplyScalar(rnd(700, 1200)).add(V3(rnd(-260, 260), rnd(-120, 420), rnd(-260, 260))) : V3(), a: rnd(0, TAU), w: rnd(0.8, 1.3), cd: rnd(1.5, 6), m: 0, tgt: null, yaw: 0, s: rnd(0.66, 0.86), t: 0, d: 0 }, o); this.L.push(b); return b; }
  // someone new, or late: he has his bees with him
  fill(F, n) { const have = this.L.filter((b) => b.who === F.k).length, want = this.hives.length * EACH; for (let i = have; i < want && n > 0; i++, n--) { const b = this.add({ who: F.k, from: this.hives[i % this.hives.length], n: i % EACH }); if (!b) return; b.p.copy(F.pos).add(V3(rnd(-400, 400), 300, rnd(-400, 400))); } }
  // what is near a player that can be stung, looked for four times a second
  near(F) { let T = this.tg.get(F.k); if (!T) this.tg.set(F.k, (T = { t: 0, L: [] })); if (T.t > this.t) return T.L; T.t = this.t + 0.25; T.L = this.Ru.g.enemies.filter((E) => !E.dead && !E.burrowed && !(E.emerge > 0.2) && E.pos.distanceToSquared(F.pos) < REACH * REACH && Math.abs(E.pos.y - F.pos.y) < 700); return T.L; }
  sting(E, b) {
    const R = this.Ru, g = R.g; E.beeT = g.time + 0.3; if (g.player.pos.distanceToSquared(E.pos) < 2.2e6) { g.fx.add({ pos: b.p.clone(), vel: V3(0, 60, 0), life: 0.16, size0: 26, size1: 6, c0: [1, 0.86, 0.4, 1], c1: [1, 0.6, 0.1, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 }); if (this.t - this.stung > 0.12) { this.stung = this.t; g.audio.playAt('S_HitFlesh', b.p, 0.35, rnd(1.7, 2.1)); } }
    if (!R.host) return; const k = E.isBoss ? 0.00022 : E.elite ? 0.05 : 0.15, Q = E.isBoss && E.puppet, f = Q && [Q.flashT, Q.flashCd]; E.takeHit(Math.max(1, E.maxHealth * k), b.p.clone(), b.v.clone().normalize(), false); if (Q) [Q.flashT, Q.flashCd] = f;   /* (or he would be white from end to end of the fight) */ if (!E.dead && !E.isBoss) E.staggerT = Math.max(E.staggerT || 0, 0.18);
  }
  tick(dt) {
    dt = Math.min(dt, 0.05); this.t += dt; const g = this.Ru.g, T = this.t, F = this.folk(), by = new Map(F.map((f) => [f.k, f])); if (this.hives.length && (this.ft = (this.ft || 0) - dt) <= 0) { this.ft = 0.6; for (const f of F) if (!f.dead) this.fill(f, 6); }
    const yaw = g.player.yaw || 0; let n = 0;
    for (let i = 0; i < this.L.length; i++) {
      const b = this.L[i]; b.t += dt; if (b.t < b.d) continue; const f = b.who !== undefined ? by.get(b.who) : null; if (b.who !== undefined && !f) { this.L.splice(i--, 1); continue; }
      let k = 7, dr = 3.4, top = 1250; if (b.m === 1) {
        const E = b.tgt; if (!E || E.dead || b.t - b.at > 1.6) { b.m = 0; b.tgt = null; b.cd = rnd(3.5, 7.5); } else { A.copy(E.pos); A.y += E.half * 0.35; D.subVectors(A, b.p); const l = D.length() || 1; if (l < 60 + E.radius * 0.5) { this.sting(E, b); b.m = 0; b.tgt = null; b.cd = rnd(4, 8) / (this.storm ? 1.5 : 1); b.v.set(b.v.x * -0.25 + rnd(-200, 200), 520, b.v.z * -0.25 + rnd(-200, 200)); } else { D.multiplyScalar(1650 / l); b.v.lerp(D, Math.min(1, dt * 9)); } }
      }
      if (b.m === 0) {
        if (f) {
          // out at the sides of what he is looking at, and a little behind
          const y0 = f.P.yaw !== undefined ? f.P.yaw : 0, e = b.n % 2 ? 1 : -1, az = y0 + e * (0.62 + 0.21 * (b.n % EACH) + 0.24 * Math.sin(T * 0.7 * b.w + b.a)), r = 360 + 150 * Math.sin(b.a * 3) + 60 * Math.sin(T * 1.3 * b.w + b.a * 2); A.set(f.pos.x - Math.sin(az) * r, f.pos.y + 70 + 110 * Math.sin(b.a * 5) + 34 * Math.sin(T * 2.3 * b.w + b.a), f.pos.z - Math.cos(az) * r);
          if (!f.dead && !f.P.downed && (b.cd -= dt) <= 0) { const L = this.near(f); if (L.length) { b.tgt = L[Math.floor(Math.random() * L.length)]; if (b.tgt.beeT > g.time && Math.random() < 0.6) b.tgt = null; else { b.m = 1; b.at = b.t; } } if (!b.tgt) b.cd = rnd(0.4, 1.2); } if (b.t < b.d + 1.1) { k = 2.2; dr = 1.4; }
        } else if (b.st) { const c = b.st, a = b.a + T * (0.55 + 900 / c.r0) * 0.6, u = (b.w * 7 + T * 0.09) % 1, r = c.r0 * (1.15 - 0.62 * u) + 60 * Math.sin(T + b.a); A.set(c.p.x + Math.cos(a) * r, c.p.y + 160 + c.h * (1 - u), c.p.z + Math.sin(a) * r); k = 9; dr = 3.6; top = 1700; if (u < 0.05) b.p.lerp(A, 0.2); if ((b.cd -= dt) <= 0) { const f0 = F[Math.floor(Math.random() * F.length)], L = this.near(f0); if (L.length) { b.tgt = L[Math.floor(Math.random() * L.length)]; b.m = 1; b.at = b.t - 0.4; } b.cd = rnd(2, 5); } }
        else { const H = b.home, r = 240 + 330 * Math.abs(Math.sin(b.a * 7)), q = b.a + T * 0.9 * b.w * (b.n % 2 ? -1 : 1); A.set(H.p.x + H.d.x * (260 + r * 0.6 * Math.cos(q)) - H.d.z * r * Math.sin(q), H.p.y + 90 + 200 * Math.sin(T * 0.8 * b.w + b.a * 3), H.p.z + H.d.z * (260 + r * 0.6 * Math.cos(q)) + H.d.x * r * Math.sin(q)); if (b.t < b.d + 0.9) { k = 2; dr = 1.2; } }
        D.subVectors(A, b.p); if (D.lengthSq() > 9e6) { b.p.lerp(A, 0.5); } b.v.addScaledVector(D, k * dt); b.v.multiplyScalar(Math.max(0, 1 - dr * dt)); b.v.x += rnd(-520, 520) * dt; b.v.y += rnd(-520, 520) * dt; b.v.z += rnd(-520, 520) * dt; const l = b.v.length(); if (l > top) b.v.multiplyScalar(top / l);
      }
      b.p.addScaledVector(b.v, dt); const sp = Math.hypot(b.v.x, b.v.z); if (sp > 30) { const y = Math.atan2(-b.v.z, b.v.x); b.yaw += Math.atan2(Math.sin(y - b.yaw), Math.cos(y - b.yaw)) * Math.min(1, dt * 10); }
      if (n >= MAX) continue; E3.set(0, b.yaw, clamp(b.v.y / 1500, -0.6, 0.6) + (b.m === 1 ? -0.1 : 0.12)); Q.setFromEuler(E3); { const c = g.camera ? g.camera.position : g.player.pos, q = b.p.distanceTo(c); S.setScalar(b.s * clamp((q - 150) / 330, 0.001, 1)); }   /* (never a bee right in your eye) */ M.compose(b.p, Q, S); this.b.setMatrixAt(n, M); W.makeTranslation(0, 13, 0); M.multiply(W); W.makeScale(1, Math.sin(T * 110 * b.w + i) * 1.5, 1); M.multiply(W); this.w.setMatrixAt(n, M); n++;
    }
    this.b.count = this.w.count = n; this.b.instanceMatrix.needsUpdate = this.w.instanceMatrix.needsUpdate = true; void yaw; void NIL;
  }
  // all of them at once, coming down round a place in a funnel
  rage(p, r0, h, n) { if (this.storm) return; const c = (this.storm = { p: p.clone(), r0, h }); for (let i = 0; i < n; i++) { const b = this.add({ st: c, from: this.hives[i % Math.max(1, this.hives.length)], d: i * 0.02 }); if (!b) break; } }
  calm() { this.storm = null; this.L = this.L.filter((b) => !b.st); }
}
