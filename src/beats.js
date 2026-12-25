// (NOTES 279, 413) A level's shape: the horde, its own goal beside it (rules.js score), its own set piece, and the end.
//   the goal       runs the whole time and is met by fighting with what the level gives you. Nothing waits for it. Met, it
//                  pays every player a bonus and brings on the level's set piece at once; then it starts again, longer.
//   the set piece  one per level, no two alike (each rule's cx...). It comes when the goal is met, and always once more
//                  when a fifth of the horde is left, so a level ends on it. Lasted out or won, it pays a bonus too.
//   the end        on a boss level the boss, on any other the way home.
// It used to be one of four events drawn at random (an elite squad, a ring to hold, a runner, a surge) and the same last
// rush on every level.
// Endless: no goals; the set piece comes round every few stretches.
// The host runs it; teammates get its state in the descent's state (index 17) for the panel, the banner and the bonus.
import { levelK } from './data.js';
import { sporesFor } from './mods.js';
import { Meta } from './meta.js';

export const ENDLESS_EVERY = 3, LAST_FIFTH = 0.8;
// what a goal met, or a set piece won, pays each player: a share of a level horde's spores at this power
export const bonusOf = (power) => Math.round(sporesFor({}, power) * 585 * levelK(power) * 0.06);

export class Beats {
  constructor(D) { this.D = D; this.g = D.g; this.reset(); }
  reset() { this.phase = 0; this.on = false; this.done = false; this.ok = false; this.ended = false; this.t = 0; this.a = 0; this.b = 1; this.seq = 0; this.pays = 0; this.got = 0; this.fed = 0; this.lastAt = -1; this.doneAt = -99; }
  get rule() { return this.D.rule; }
  more() { return this.g.net.role === 'host' ? this.g.net.ghosts.size : 0; }
  power() { return (this.D.level && this.D.level.power) || 1; }
  // ---- the host
  // game.tickRound: a fifth of the horde left and nothing on: the set piece that ends the level
  endDue() { const g = this.g; return !this.ended && !this.on && !!this.rule && g.toSpawn > 0 && g.spawned >= g.toSpawn * LAST_FIFTH && (!this.rule.endReady || this.rule.endReady()); }
  ending() {
    const g = this.g, D = this.D; this.ended = true; this.phase = 1;
    if (!D.isBossRoom()) for (let i = 0; i <= this.more(); i++) D.champion();
    if (this.lastAt >= g.toSpawn * 0.55) { this.done = true; return; }   // it has only just been
    this.start();
  }
  // game.endRound: the horde is down. true: the level goes on here; false: on to the boss, or the clear
  hordeOver() {
    const D = this.D; if (!D.level || D.isRaid() || D.endless) return false;
    if (this.on) return true;
    if (!this.ended && this.rule) { if (this.rule.steps && this.rule.endReady && !this.rule.endReady()) return true; this.ending(); return true; }   // (NOTES 468) there is still a step to do before the last
    this.phase = 2; return false;
  }
  start() { const r = this.rule; if (!r) return; this.on = true; this.done = false; this.ok = false; this.t = 0; this.a = 0; this.b = 1; this.seq++; this.fed = 0; r.startPiece(); this.say(); }
  goalMet() { this.g.banner('GOAL MET', [0.75, 1, 0.55], 2); this.pays++; this.payOut(); if (!this.on && !this.ended) this.start(); }
  tick(dt) {
    if (!this.on) return; this.t += dt; const r = this.rule, w = r ? r.cxRun(dt) : 'over'; if (r) [this.a, this.b] = r.cxp;
    if (w || (this.t > 50 && !(r && r.steps))) this.finish(w === 'won');   // (NOTES 468) a level told in steps ends when its last step is done, not by a clock
  }
  finish(ok) {
    const g = this.g; this.on = false; this.done = true; this.ok = ok; this.doneAt = g.time; this.lastAt = g.spawned;
    { const cut = Math.max(0, Math.min(g.toSpawn - g.spawned, this.fed || 0)); g.toSpawn -= cut; this.D.stageN -= cut; this.fed = 0; }   // (NOTES 393) what it still had on its way does not come
    if (this.rule) this.rule.stopPiece(ok); if (ok) { this.pays++; this.payOut(); } g.audio.play(ok ? 'S_Upgrade' : 'S_Deny', 0.7);
  }
  endlessStretch(s) { if (!this.on && s > 0 && s % ENDLESS_EVERY === 0) this.start(); }
  // ---- everyone
  say() { const C = this.rule && this.rule.cxn; if (!C) return; const g = this.g; g.banner(C[0].toUpperCase(), [1, 0.72, 0.35], 3); g.audio.play('S_Phase', 0.75); g.hud.toast(C[1], '#ffd08a'); }
  payOut() { if (this.g.range) return; for (; this.got < this.pays; this.got++) { Meta.bump('events');   // (NOTES 286)
      const n = bonusOf(this.D.depth || this.power()), P = this.g.player; Meta.addSpores(n); P.sporesRun = (P.sporesRun || 0) + n; this.g.hud.toast(`Bonus: +${n.toLocaleString()} spores`, '#c8f5a0'); } }
  state() { return [this.phase, this.on ? 1 : 0, Math.round(this.a * 10) / 10, Math.round(this.b * 10) / 10, this.done ? 1 : 0, this.pays, this.seq, Math.round(this.t), this.ok ? 1 : 0, this.ended ? 1 : 0]; }
  sync(d) {   // a teammate
    if (!Array.isArray(d)) return; const seq = d[6] | 0, was = this.on; this.phase = d[0] | 0; this.on = !!d[1]; this.a = +d[2] || 0; this.b = +d[3] || 1; this.t = +d[7] || 0; this.done = !!d[4]; this.ok = !!d[8]; this.ended = !!d[9];
    if (this.on && seq !== this.seq) this.say(); if (was && !this.on) this.doneAt = this.g.time; this.seq = seq;
    if ((d[5] | 0) > this.pays) { this.pays = Math.min(9, d[5] | 0); this.payOut(); }
  }
  // the panel at the top right while the set piece is on, and for a moment after
  hud() {
    const C = this.rule && this.rule.cxn; if (!C || this.rule.steps) return null;
    if (this.on) { const f = Math.max(0, Math.min(1, this.a / (this.b || 1))); return { title: C[0], text: C[1], prog: C[2] === '%' ? `${Math.ceil(f * 100)}%` : C[2] === 'n' ? `${this.a | 0} of ${this.b | 0}` : `${Math.ceil(this.a)} s`, frac: f }; }
    if (this.done && this.g.time - this.doneAt < 4) return { title: C[0], text: this.ok ? 'Done' : 'Over', how: this.ok ? `+${bonusOf(this.D.depth || this.power()).toLocaleString()} spores` : '' };
    return null;
  }
  // how far through the piece that ends the level, for the progress bar
  frac() { if (!this.ended) return 0; if (!this.on) return this.done ? 1 : 0; const C = this.rule && this.rule.cxn, f = Math.max(0, Math.min(1, this.a / (this.b || 1))); return C && C[2] === 'n' ? f : 1 - f; }
}
