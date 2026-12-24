// (NOTES 377) The Wildwood's rules. Old Oak Woods: cracked oaks. Drowned Reedwick: rules_reed.js. Highbough:
// rules_bough.js. Ranger's Ridge: the alarm bells.
import * as THREE from 'three';
import { LevelRule, addRules, V3, TAU, D2R, ease } from './rules.js';
import { shapeB as shape, wob } from './propkit.js';
import { alarmBell } from './dest_props_ridge.js';

const rnd = (a, b) => a + Math.random() * (b - a);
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
  ridge: { rule: Bells, name: 'Alarm bells', line: 'Shoot a bell to call a wave. Ring it as often as you dare.', goal: [7, 'Ring the bells'], piece: ['The rangers answer', 'Arrows fall where the rings are.'] },
});
