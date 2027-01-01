// (NOTES 607) Time stands still. Level 37's clocks do it (cuckoo.js), and everybody's machine does it at the same moment: whatever fights you stops where it is, in the middle of a step or a jump; what it has thrown hangs in
// the air, and so does everything else that was in the air; marks on the floor do not run out, nobody new comes. You, your friends and whatever you fire go on.
// What you hit meanwhile does not fall: the damage is kept, a spark stays where each shot went in, and when time goes on all of it lands (land), the nearest first and the rest within a third of a second of it.
//   E.haltK 1: held       E.haltSum what you have done to it since      E.haltBy who hit it last (a friend's name on the net, or nothing: this machine)
import * as THREE from 'three';
import { G as U } from './render.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rn = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const COLD = [0.66, 0.80, 1.10], RIM = [0.42, 0.66, 1, 0.45], DONE = [0.20, 0.24, 0.36], GOLD = [1, 0.70, 0.22, 1], AMBER = [1, 0.74, 0.30];
// how the place looks meanwhile: its colours gone, all but the lights
const LOOK = { lit: new THREE.Vector4(0.84, 0.98, 1.20, 1.0), sh: new THREE.Vector4(0.40, 0.48, 0.70, 0.9), fog: new THREE.Color(0x8fa6c4), sky: new THREE.Color(0x4a628c), spr: new THREE.Color(0.86, 0.94, 1.06), sat: 0.10, air: 0.30 };
const dueNow = (E) => !E.dead && E.health <= 1.001;

export class Halt {
  constructor(g) { this.g = g; this.t = 0; this.T = 5; this.k = 0; this.lost = 0; this.Q = []; this.n = 0; this.was = null; this.sparks = 0; }
  get on() { return this.t > 0; }
  // all of it, at once. T: how long; live: not for one who comes in while it lasts
  start(T, live = true) {
    const g = this.g; if (this.Q.length) this.land(1e9); this.T = T; this.t = T; this.beat = 0; this.sparks = 0; for (const E of g.enemies) this.hold(E); const fx = g.fx; for (const L of [fx.parts, fx.puffs && fx.puffs.list, fx.chips && fx.chips.list]) if (L) for (const P of L) P.hang = true;
    if (!this.was) this.was = U.grade.value.clone(); if (live) { g.audio.duck(0.22, Math.max(0.1, T - 0.2)); this.n++; }
  }
  hold(E) {
    if (E.haltK) return; E.haltK = 1; E.haltSum = 0; E.haltBy = null; E.haltHead = false; E.haltHp = E.holdHp || 0; if (!E.dead) E.holdHp = Math.max(1, E.holdHp || 0); const B = E.puppet; if (!B) return; E.haltV = E.vel ? E.vel.clone() : null; E.haltTint = B.tint; E.haltRim = B.statusGlow; if (E.dead) return;
    const t = B.tint || [1, 1, 1]; B.tint = [t[0] * COLD[0], t[1] * COLD[1], t[2] * COLD[2]]; B.statusGlow = RIM;
  }
  // a hit on one that is held (player.js, instead of a number): a spark that stays there
  mark(E, dealt, at, big) {
    E.haltSum += dealt; const fx = this.g.fx; if (this.sparks < 150) { this.sparks++; fx.add({ pos: at.clone(), vel: V3(rn(-90, 90), rn(60, 260), rn(-90, 90)), gravity: 700, life: 0.45, size0: big ? 44 : 27, size1: 4, rot: rn(0, 360), c0: [1, 0.80, 0.36, 1], c1: [1, 0.46, 0.12, 0], tex: 'FX_Star', glow: 1 }); const P = fx.parts[fx.parts.length - 1]; if (P) P.hang = true; }
  }
  // what of it fights on, and what is done for, seen at a glance
  look(E, dt) {
    const B = E.puppet; if (!B) return; if (B.flashT > 0) B.flashT -= dt; if (B.flashCd > 0) B.flashCd -= dt; if (E.haltDue || !dueNow(E)) return; E.haltDue = true; B.tint = DONE; B.statusGlow = GOLD;
  }
  free(E) { E.haltK = 0; E.haltDue = false; E.holdHp = E.haltHp || 0; const B = E.puppet; if (B) { B.tint = E.haltTint || [1, 1, 1]; B.statusGlow = E.haltRim || null; } E.haltTint = E.haltRim = null; if (E.vel && !E.remote) { const l = E.vel.length(); if (l > 1150) E.vel.multiplyScalar(1150 / l); } }
  // time goes on. What was hit feels it now, the near ones first
  end() {
    const g = this.g, p = g.player.pos; this.t = 0; for (const L of [g.fx.parts, g.fx.puffs && g.fx.puffs.list, g.fx.chips && g.fx.chips.list]) if (L) for (const P of L) P.hang = false;
    for (const E of g.enemies) if (E.haltK) { if (E.haltSum > 0 || (dueNow(E) && !E.remote)) this.Q.push(E); else this.free(E); } this.Q.sort((a, b) => a.pos.distanceToSquared(p) - b.pos.distanceToSquared(p)); this.each = this.Q.length / 0.3;
  }
  land(dt) {
    let n = Math.max(1, Math.ceil(this.each * dt)); const g = this.g; while (this.Q.length && n-- > 0) {
      const E = this.Q.shift(), due = dueNow(E), sum = E.haltSum || 0, by = E.haltBy, at = E.pos.clone().add(V3(0, E.half * 0.3 || 30, 0)), dir = E.lastHitDir && E.lastHitDir.lengthSq() > 0.01 ? E.lastHitDir.clone().normalize() : V3(0, 1, 0), head = !!E.haltHead; this.free(E); if (E.remove) continue;
      if (sum >= 0.5) g.hud.floater(at.clone().add(V3(0, E.half * 0.6 || 50, 0)), `${Math.round(sum)}`, AMBER, clamp(0.95 + sum / 9000, 1.05, 1.5)); if (E.dead) continue;
      g.fx.sparks(at, dir.clone().negate(), AMBER, due ? 7 : 3); if (E.puppet) E.puppet.hurt(1);
      if (!due || E.remote) { if (!E.remote && E.rocked) E.rocked(dir, sum * 0.5); continue; }
      // the host: it has been dead for some time, it only did not know
      if (by) { E._netHit = by; E.takeHit(3, at, dir, head); E._netHit = null; } else g.player.dealDamage(E, 3, at, dir, head, 0, true); if (!E.dead) { E.netKiller = by; E.health = 0; E.kill(g.player, head); }
    }
  }
  // dt: real time. Once a picture, after everything else (game.js step)
  tick(dt) {
    if (this.t > 0) { this.lost += dt; this.t -= dt; for (const E of this.g.enemies) if (E.haltK) this.look(E, dt); if (this.t <= 0) this.end(); } else if (this.Q.length) this.land(dt);
    const on = this.t > 0; this.k = clamp(this.k + (on ? dt * 8 : -dt * 3.2), 0, 1); const G = U.grade.value, k = this.k * this.k * (3 - 2 * this.k); if (!this.was) return; if (k <= 0) { G.copy(this.was); this.was = null; return; }
    G.x = this.was.x + (LOOK.air - this.was.x) * k; G.y = this.was.y + (LOOK.sat - this.was.y) * k; U.litTint.value.lerp(LOOK.lit, k * 0.85); U.shadowTint.value.lerp(LOOK.sh, k * 0.8); U.fogColor.value.lerp(LOOK.fog, k * 0.7); U.skyTop.value.lerp(LOOK.sky, k * 0.6); U.spriteTint.value.lerp(LOOK.spr, k * 0.7);
  }
  off() { if (this.t > 0) this.end(); while (this.Q.length) this.land(1e9); this.k = 0; if (this.was) { U.grade.value.copy(this.was); this.was = null; } }
}
