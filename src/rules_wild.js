// (NOTES 377) The Wildwood's rules. Old Oak Woods: cracked oaks. Bogwater Fen: the old pike (rules_pike.js). Lantern Lake:
// the great lanterns. Ranger's Ridge: the alarm bells.
import * as THREE from 'three';
import { LevelRule, addRules, V3, TAU, D2R, ease } from './rules.js';
import { shapeB as shape, wob } from './propkit.js';
import { alarmBell } from './dest_props_ridge.js';
import { Bog } from './rules_pike.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// ================================================================== Lantern Lake: the great lanterns
const LAMPS = [[-900, -2100], [1250, -1900], [2700, -1300], [-2700, -1200], [0, -3700], [-3350, 900], [3150, 900], [-2500, 3100], [900, 3650], [2500, 2700], [150, 700]];
const RED = 0xe0503a, GOLD = 0xf6d04a;
// a festival lantern as tall as two gnomes on a stone foot: lacquered frame, paper drums, gilt caps
const bigLamp = () => ['rlamp', shape((G) => {
  G.lathe([[74, -6], [74, 16], [62, 18], [62, 34], [52, 36], [44, 44], [0, 44]], (k) => [0x8a8a80, 0x969688, 0x7e7e74, 0x969688, 0x8a8a80, 0x7e7e74][k], 8);
  G.lathe([[30, 44], [34, 54], [58, 58], [62, 66], [50, 70]], (k) => (k < 2 ? 0x2e2220 : 0xd8b04a), 12); G.lathe([[52, 236], [64, 240], [60, 250], [34, 262], [14, 270], [10, 286], [0, 288]], (k) => (k < 2 ? 0xd8b04a : 0x2e2220), 12);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; G.tube([[Math.cos(a) * 52, Math.sin(a) * 52, 66], [Math.cos(a) * 71, Math.sin(a) * 71, 110], [Math.cos(a) * 76, Math.sin(a) * 76, 153], [Math.cos(a) * 71, Math.sin(a) * 71, 196], [Math.cos(a) * 53, Math.sin(a) * 53, 238]], 3.4, 0x2e2220, { S: 5, M: 10 }); G.tube([[Math.cos(a) * 60, Math.sin(a) * 60, 244], [Math.cos(a) * 86, Math.sin(a) * 86, 252], [Math.cos(a) * 94, Math.sin(a) * 94, 266]], 3, 0xd8b04a, { S: 5 }); }
  for (const z of [110, 196]) G.lathe([[73, z - 3], [76, z - 3], [76, z + 3], [73, z + 3]], 0x2e2220, 20, [0, 0, 0], [1, 1], true);
})];
const bigPaper = () => ['rlampp', shape((G) => { G.lathe([[48, 68], [60, 86], [69, 116], [72, 153], [69, 190], [60, 220], [48, 238]], (k) => (k === 2 || k === 3 ? GOLD : RED), 24); })];
class Lamps extends LevelRule {
  build() { for (const [x0, y0] of LAMPS) { const at = this.clear(x0, y0, 800); if (!at || this.T.some((T) => Math.hypot(T.x - at[0], T.y - at[1]) < 700)) continue;
      const T = this.target({ x: at[0], y: at[1], r: 78, h: 290, hp: 1, col: [1, 0.8, 0.4] }); T.m = this.put(bigLamp(), T.x, T.y, 0, T.i * 25); T.p = this.put(bigPaper(), T.x, T.y, 0, T.i * 25, 1, { glow: 1.1 }); T.k = 1; this.solid(T.x, T.y, 62, 62, 250); } }
  broke(T) { this.set(T, 1); const at = T.pos.clone().setY(20); let i = 0; const n = this.size(24);
    this.burst(n, at, { rate: 20, emerge: 0.7, where: () => { const a = (i++) * 2.4 + Math.random(), d = rnd(900, 1500); const x = at.x + Math.cos(a) * d, z = at.z + Math.sin(a) * d; return this.D.openAt(x, z) ? V3(x, 10, z) : this.g.findFreeLocationNear(at, 700, 1500); }, each: (E) => { E.frenzyT = 6; } }); }
  // ---- (NOTES 413) the set piece: every lantern goes up by itself, one after another, and rockets come down on the crowd
  cxDur() { return 24; }
  cxTick(t) { if (this.every('lamp', 2.7)) { const Ps = this.players(), L = this.T.filter((T) => T.st === 0).map((T) => [Math.min(...Ps.map((q) => Math.hypot(q.x - T.pos.x, q.z - T.pos.z))) + Math.random() * 700, T]).sort((a, b) => a[0] - b[0]); if (L.length && !this.T.some((T) => T.st === 1)) this.broke(L[0][1]); }
    if (t > 0.8 && this.every('rkt', 0.42)) this.strike('rocket', Math.random() < 0.8 ? this.crowd(380) : this.around(450, 1500), 260, 0.95); if (this.every('in', 2.6)) this.rush(14, 6); }
  run() { const T0 = this.g.time; this.credit = true; for (const T of this.T) { const a = this.t - T.at;
      if (T.st === 1) { if (!this.lure || this.lure.T !== T) { const p = T.pos.clone().setY(90); this.lure = { T, pos: p, r: 3400, until: T0 + 5, target: { pos: p, vel: V3(0, 0, 0), dead: false, fresh: true, body: null, lastSwingStart: -9, receiveDamage() {}, applyKnockback() {}, eye: () => p.clone() } }; }
        if (a > (this.cx ? 2.4 : 5)) { this.set(T, 2); this.each(T.pos, 620, (E, d) => { this.smash(E, d < 420 ? 1 : 0.6, E.pos.clone().sub(T.pos).setY(0).normalize()); if (!E.dead && !E.isBoss) E.applyKnock(E.pos.clone().sub(T.pos).setY(0).normalize().multiplyScalar(650).add(V3(0, 420, 0))); }); this.lure = null; } }
      if (T.st === 2 && a > (this.cx ? 8 : 24)) this.set(T, 0); } }
  changed(T, old, a, live) { const g = this.g;
    if (T.st === 1 && live) { this.loud('S_PowerUp', T.pos, 1, 0.8); g.fx.flash(T.pos, [1, 0.8, 0.35], 900, 0.5, true); g.fx.ring(T.pos.clone().setY(8), 1200, [1, 0.75, 0.3], 0.9); }
    if (T.st === 2 && live) { g.fx.explosion(T.pos, 600, [1, 0.6, 0.2]); g.fx.ring(T.pos.clone().setY(8), 700, [1, 0.7, 0.3], 0.5); this.chips(T.pos, 14, [[0.88, 0.32, 0.22], [0.96, 0.82, 0.3], [0.18, 0.13, 0.12]], 560, 24); this.loud('S_Explosion', T.pos, 1.2, 0.8); g.shakeAt(T.pos, 600); this.bite(T.pos.clone().setY(0), 440, this.dmg(1), 'Bursting lantern', 600); }
    T.p.visible = T.st !== 2; if (T.st === 0) T.k = 0; }
  frame(dt) { const g = this.g; for (const T of this.T) { T.k = Math.min(1, T.k + dt / 1.5); const a = this.t - T.at;
      if (T.st === 0) { T.p.scale.set(1, T.k, 1); T.p.position.y = (1 - T.k) * 68; T.p.material.uniforms.uGlow.value = (0.95 + 0.14 * Math.sin(this.t * 5 + T.i) + 0.08 * Math.sin(this.t * 13 + T.i)) * T.k; }
      else if (T.st === 1) { const k = a / 5, sw = 1 + 0.05 * Math.sin(this.t * (12 + 40 * k)) * (0.3 + k); T.p.scale.set(sw * (1 + 0.15 * k), 1, sw * (1 + 0.15 * k)); T.p.material.uniforms.uGlow.value = 1.5 + k; if ((T.fx = (T.fx || 0) - dt) <= 0) { T.fx = 0.12; g.fx.glowAt(T.pos, [1, 0.7, 0.3], 900 + 500 * k, 0.2); } if ((T.r2 = (T.r2 || 0) - dt) <= 0) { T.r2 = 0.8 - 0.5 * k; g.fx.ring(T.pos.clone().setY(8), 600, [1, 0.6 - 0.3 * k, 0.25], 0.5); } } } }
}

// ================================================================== Ranger's Ridge: the alarm bells
const BELLS = [[-520, -4100], [620, -1350], [-620, 750], [700, 2500], [-900, 3900]];
class Bells extends LevelRule {
  build() { for (const [x0, y0] of BELLS) { const at = this.clear(x0, y0, 700); if (!at) continue; const T = this.target({ x: at[0], y: at[1], r: 62, h: 230, z0: 190, hp: 1, col: [1, 0.85, 0.45] }); T.m = this.put(alarmBell(), T.x, T.y, 0, 90, 1.45); T.sw = 0; for (const s of [-1, 1]) this.solid(T.x + s * 101, T.y, 14, 14, 420); } this.rung = -99; this.n = 0; }
  took(T, n, dir, at, dmg) { if (this.t - (T.lastTook || -9) < 0.5) return; T.lastTook = this.t; super.took(T, n, dir, at, dmg); }
  // ---- (NOTES 413) the set piece: the rangers answer the bells with volleys, a row at a time, across the thick of the crowd
  cxStart() { this.g.audio.play('S_Bell', 1, 0.62); }
  cxTick(t) { if (this.every('in', 1.9)) this.rush(20, 8); if (t < 1 || t > 22.5 || !this.every('vol', 1.15)) return; const c = this.crowd(560) || this.around(700, 1300); if (!c) return; const a = Math.random() * Math.PI, dx = Math.cos(a), dz = Math.sin(a); for (let k = -2; k <= 2; k++) { const p = V3(c.x + dx * k * 300, 0, c.z + dz * k * 300); if (this.near(p, 330)) continue; this.strike('arrows', p, 230, 1.15 + (k + 2) * 0.07); } }
  hurt(T) { if (!this.on || this.t - this.rung < 3) return; this.rung = this.t; this.n++; this.cue('ring', T.i); this.score(1); const g = this.g;
    for (const E of g.enemies) if (!E.dead && !E.isBoss) E.frenzyT = Math.max(E.frenzyT || 0, 7);
    this.burst(this.size(36), T.pos, { rate: 22, emerge: 0.8, where: () => g.pickSpawn(false), each: (E) => { E.frenzyT = 9; } }); }
  cued(kind, i) { const T = this.T[i | 0]; if (kind !== 'ring' || !T) return; T.sw = 1; T.swT = 0; const g = this.g; g.audio.play('S_Bell', 1, 0.62); this.loud('S_Bell', T.pos, 1.4, 0.5); for (const k of [0, 1, 2]) g.fx.ring(T.pos.clone().setY(8 + k), 700 + k * 700, [1, 0.8, 0.35], 0.7 + k * 0.35); g.fx.flash(T.pos, [1, 0.85, 0.4], 420, 0.3, true); g.banner('THE HORDE HEARS YOU', [1, 0.75, 0.3], 1.8); g.player.addShake(0.5); }
  frame(dt) { for (const T of this.T) { if (T.sw <= 0) { if (Math.random() < dt * 0.4) this.g.fx.flash(T.pos.clone().add(V3(rnd(-20, 20), rnd(-40, 20), rnd(-20, 20))), [1, 0.9, 0.5], 50, 0.35, false); continue; } T.swT += dt; T.sw = Math.max(0, 1 - T.swT / 3.5); T.m.rotation.x = Math.sin(T.swT * 9) * 0.09 * T.sw; } }
}

addRules({
  fen: { rule: Bog, name: 'The old pike', line: 'Shoot the pike’s fin and it charges you. It eats all in its way. Step aside.', goal: [30, 'Feed them to the pike', 1], piece: ['The bog heaves', 'It throws them up, and the pike leaps for them. Keep off the red.'] },
  lake: { rule: Lamps, name: 'Festival lanterns', line: 'Shoot a lantern. The horde runs to it, then it blows.', goal: [60, 'Catch them with the lanterns', 1], piece: ['Fireworks', 'Every lantern goes up, and the rockets with them.'] },
  ridge: { rule: Bells, name: 'Alarm bells', line: 'Shoot a bell to call a wave. Ring it as often as you dare.', goal: [7, 'Ring the bells'], piece: ['The rangers answer', 'Arrows fall where the rings are.'] },
});
