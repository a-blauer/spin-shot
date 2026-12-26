// (NOTES 492) What grows in the second of the Glimmer Caves, and wherever the Great Rootworm has spat. The floor lights up in a line, and a comb of
// crystal comes up out of it as fast as you can say so, and throws whoever stood there. It stays a while, and nobody gets through it. Shoot it and it
// goes off like a window with a stone through it: away from you, through everything behind it. The light bursts it as well.
//
// The host says where (cue 'grow': a line of them) and when one goes (its target); everyone plays the same from that.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import * as X from './props_glim.js';

const N = 22, WARN = 1.05, STEP = 0.075, STAY = 13, ROSE = [1, 0.5, 0.72], GAP = 300, FAR = 1250, CONE = Math.cos(0.62);
export class Growth {
  constructor(Ru) {
    this.R = Ru; this.L = []; this.at = 0; for (let i = 0; i < N; i++) { const H = new THREE.Group(); Ru.root.add(H); H.visible = false; const Q = X.spur(i % 4), m = Ru.piece(Q[0], H), l = Ru.piece(Q[1], H, 0, 0, 0, 0, 1, 0.8), T = Ru.target({ x: 0, y: 0, r: 165, h: 360, hp: 1.1, bulk: true, col: ROSE }); T.spur = i; T.shut = true; this.L.push({ i, H, m, l, T, st: 'off', t: 0, d: 0, x: 0, y: 0, yaw: 0, s: 1, open: null }); }
  }
  off() { for (const c of this.L) if (c.open) c.open(); }
  // ---- what everyone is told: a line of n from x, y on, turned a (in hundredths, sin to x); the first of them is number k
  grow([k, x, y, a, n, warn]) { a = (+a || 0) / 100; for (let i = 0; i < (n | 0); i++) { const c = this.L[(k + i) % N], u = i * GAP; if (c.open) { c.open(); c.open = null; } c.x = x + Math.sin(a) * u; c.y = y + Math.cos(a) * u; c.st = 'seam'; c.t = 0; c.d = (+warn || WARN) + i * STEP; c.a = a; c.s = 0.92 + 0.2 * ((k * 7 + i * 5) % 9) / 9; c.H.visible = false; c.T.shut = true; c.T.st = 0; c.T.hp = c.T.hp0; c.H.position.copy(this.R.w(c.x, c.y, 0)); c.H.rotation.y = a - Math.PI / 2; c.T.pos.copy(c.H.position); c.T.pos.y += 180; } }
  // ---- the host: one line of them, where it may be; gives back how many came of it
  line(x, y, a, n, dmg = 1.3, warn = WARN) { const Ru = this.R; let m = 0; for (; m < n; m++) if (!Ru.growOk(x + Math.sin(a) * m * GAP, y + Math.cos(a) * m * GAP)) break; if (!m) return 0; const k = this.at; this.at = (this.at + m) % N; Ru.cue('grow', [k, Math.round(x), Math.round(y), Math.round(a * 100), m, warn]); const D = Ru.dmg(dmg), gid = 8.1e5 + k; for (let i = 0; i < m; i++) { const H = Ru.g.hazards.marker(Ru.w(x + Math.sin(a) * i * GAP, y + Math.cos(a) * i * GAP, 6), D, 185, warn + i * STEP, ROSE, 0); if (H) { H.gid = gid; H.label = 'Growing crystal'; } } return m; }
  free() { return this.L.filter((c) => c.st === 'off').length; }
  // it goes, away from whoever did it (dir), or all round if there is nobody to go away from
  burst(c, dir, his) { const Ru = this.R, at = c.H.position; if (c.st !== 'up') return; c.st = 'gone'; c.t = 0; if (!Ru.host) return; const v = V3(dir.x, 0, dir.z), all = v.lengthSq() < 0.01; if (!all) v.normalize(); Ru.each(at, all ? 700 : FAR, (E, d) => { const u = V3(E.pos.x - at.x, 0, E.pos.z - at.z); u.divideScalar(Math.max(1, d)); if (!all && d > 210 && u.dot(v) < CONE) return; if (Math.abs(E.pos.y - at.y) > 700) return; const w = all ? u : u.lerp(v, 0.5).normalize(); w.y = 0.45; Ru.smash(E, clamp(1.35 - d / (all ? 1100 : 1900), 0.55, 1.2), w); if (!E.dead && !E.anchored && !E.isBoss) E.applyKnock(V3(w.x * 520, 320, w.z * 520)); }); if (Ru.burstBoss && !his) Ru.burstBoss(at, v, all); }
  broke(T, dir) { const c = this.L[T.spur]; if (c.st !== 'up') { this.R.set(T, 0); return; } this.R.set(T, 1, [Math.round(dir.x * 100) / 100, Math.round(dir.z * 100) / 100]); }
  turned(T, arg, live) { const c = this.L[T.spur]; if (T.st !== 1 || !live) return; const d = Array.isArray(arg) ? V3(+arg[0] || 0, 0, +arg[1] || 0) : V3(), Ru = this.R; this.burst(c, d, Array.isArray(arg) && !!arg[2]); c.H.visible = false; c.T.shut = true; if (c.open) { c.open(); c.open = null; } const p = c.H.position.clone().add(V3(0, 170, 0)); Ru.shards(p, 20, d.lengthSq() > 0.01 ? d.clone().setY(0.16) : null, 1500, ROSE); Ru.loud('S_GemBurst', p, 1.2, rnd(0.92, 1.1)); Ru.g.fx.flash(p, [1, 0.7, 0.85], 620, 0.14, true); if (d.lengthSq() > 0.01) for (let i = 0; i < 9; i++) { const a = Math.atan2(d.x, d.z) + rnd(-0.55, 0.55), s = rnd(1700, 2600); Ru.g.fx.add({ mode: 'streak', pos: p.clone().add(V3(rnd(-60, 60), rnd(-110, 90), rnd(-60, 60))), vel: V3(Math.sin(a) * s, rnd(-60, 160), Math.cos(a) * s), drag: 1.4, life: rnd(0.3, 0.55), size0: 12, size1: 3, stretch: 5, c0: [1, 0.86, 0.94, 1], c1: [1, 0.5, 0.75, 0], fadeOut: 0.4, glow: 1.4, tex: 'FX_Spark', kind: 'add' }); } }
  // the light has gone over these
  lit(at, from, reach, a, s) { for (const c of this.L) { if (c.st !== 'up' || c.T.st) continue; const dx = c.H.position.x - from.x, dz = c.H.position.z - from.z, d = Math.hypot(dx, dz); if (d > reach) continue; let u = Math.atan2(dx, dz) - a; u -= 6.283185 * Math.floor(u / 6.283185); if (u <= s) this.R.set(c.T, 1, [Math.round(dx / d * 100) / 100, Math.round(dz / d * 100) / 100]); } void at; }
  frame(dt) {
    const Ru = this.R, g = Ru.g, fx = g.fx, me = g.player.pos; let snap = 0;
    for (const c of this.L) {
      if (c.st === 'off') continue; c.t += dt; const p = c.H.position, near = me.distanceTo(p) < 5200;
      if (c.st === 'seam') { if (near && Math.random() < dt * 26) { const r = rnd(-140, 140); fx.add({ pos: V3(p.x + Math.sin(c.a) * r + rnd(-30, 30), p.y + 8, p.z + Math.cos(c.a) * r + rnd(-30, 30)), vel: V3(rnd(-30, 30), rnd(120, 420), rnd(-30, 30)), life: rnd(0.3, 0.6), size0: rnd(12, 24), size1: 2, c0: [1, 0.7, 0.85, 1], c1: [1, 0.4, 0.7, 0], glow: 1.5, tex: 'FX_Spark', kind: 'add' }); }
        if (c.t >= c.d) { c.st = 'up'; c.t = 0; c.H.visible = true; c.T.shut = false; c.T.st = 0; c.T.hp = c.T.hp0; if (near && !snap++) { Ru.loud('S_GemGrow', p, 1, rnd(0.92, 1.12)); g.shakeAt(p, 380); } if (near) Ru.shards(p.clone().add(V3(0, 40, 0)), 5, null, 520, ROSE); c.open = Ru.wall(c.x, c.y, X.SPUR.w - 30, 130, 340, 90 - c.a * 57.2958, 2);
          if (Ru.host) Ru.each(p, 190, (E) => { if (E.ai === 'Flyer' || E.isBoss) return; const v = V3(E.pos.x - p.x, 0, E.pos.z - p.z); if (v.lengthSq() < 1) v.set(rnd(-1, 1), 0, rnd(-1, 1)); v.normalize(); v.y = 1; Ru.smash(E, 1.1, v); if (!E.dead && !E.anchored) E.applyKnock(V3(v.x * 520, 760, v.z * 520)); }); } }
      else if (c.st === 'up') { const k = clamp(c.t / 0.17, 0, 1), over = k < 1 ? ease(k) * 1.12 : 1 + 0.12 * Math.exp(-(c.t - 0.17) * 14) * Math.cos((c.t - 0.17) * 30), out = clamp((c.t - STAY) / 0.8, 0, 1); c.H.scale.set(c.s, Math.max(0.02, c.s * over * (1 - 0.0 * out)), c.s); c.H.position.y = Ru.gh(c.x, c.y) - 430 * out * out; c.l.material.uniforms.uGlow.value = 0.5 + 0.6 * Math.exp(-c.t * 3) + 0.12 * Math.sin(Ru.t * 3 + c.i); if (out > 0 && c.open) { c.open(); c.open = null; c.T.shut = true; if (near) { fx.dust(p.clone().setY(Ru.gh(c.x, c.y) + 20), [0.6, 0.5, 0.6], 150); Ru.loud('S_GemSink', p, 0.5, rnd(0.9, 1.1)); } } if (out >= 1) { c.st = 'off'; c.H.visible = false; } }
      else if (c.st === 'gone' && c.t > 0.4) { c.st = 'off'; c.H.visible = false; if (Ru.host) c.T.st = 1; }
    }
  }
}
