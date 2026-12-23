// (NOTES 279) A level in three beats: the horde, then an event, then the finale.
//   1. the horde: what a level always was (descent.js, game.tickRound)
//   2. an event, one of four, picked at random by the host when the horde is down:
//        squad    an elite squad comes in together: put them all down
//        hold     a ring on the ground: stand in it until it fills, while the horde keeps coming
//        carrier  a spore carrier runs: catch it before it gets away (it flees, and goes after 45 s)
//        surge    weak creatures pour in from every side for 30 s, without a break
//      Done well (all but a carrier that got away), it pays every player a spore bonus.
//   3. the finale: on a boss level the boss; on any other a last rush of the horde with a champion.
// Endless (NOTES 270) has no objectives: an elite squad or a swarm surge comes every few stretches, alongside the horde.
// The host runs it; teammates get its state in the descent's state (index 17) for the panel, the banner and the bonus.
import * as THREE from 'three';
import { DATA, AFFIX, randInt, HEAVY, levelK } from './data.js';
import { sporesFor } from './mods.js';
import { Meta } from './meta.js';
import { V } from './mapkit.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const EVENTS = {
  squad: { name: 'Elite squad', text: 'Elites came in together. Put them all down.' },
  hold: { name: 'Hold the ground', text: 'Stand in the ring until it fills. The horde keeps coming.' },
  carrier: { name: 'Spore carrier', text: 'A carrier runs with a sack of spores. Catch it before it gets away.' },
  surge: { name: 'Swarm surge', text: 'Weak enemies pour in from every side. Last 30 seconds.' },
};
const KINDS = ['squad', 'hold', 'carrier', 'surge'], ENDLESS_KINDS = ['squad', 'surge'];
export const HOLD_T = 30, HOLD_LIMIT = 90, HOLD_R = 450, CARRIER_T = 45, SURGE_T = 30, ENDLESS_EVERY = 3;   // (NOTES 362) a hold not filled in 90 s is missed
// what a finished event pays each player: a tenth of a level horde's spores at this power
export const bonusOf = (power) => Math.round(sporesFor({}, power) * 585 * levelK(power) * 0.1);

export class Beats {
  constructor(D) { this.D = D; this.g = D.g; this.reset(); }
  reset() { this.phase = 0; this.kind = ''; this.t = 0; this.a = 0; this.b = 0; this.done = false; this.ok = false; this.seq = (this.seq || 0) + 1; this.list = []; this.at = null; this.spawnT = 0; this.carrier = null; this.paidSeq = -1; this.endT = 0; this.seenSeq = -1; }
  more() { return this.g.net.role === 'host' ? this.g.net.ghosts.size : 0; }
  power() { return (this.D.level && this.D.level.power) || 1; }
  // the host, from game.endRound: the horde (or the event, or the finale's rush) is down. true: the level goes on here;
  // false: on to the boss, or the clear
  hordeOver() {
    const D = this.D; if (!D.level || D.isRaid() || D.endless) return false;
    if (this.phase === 0) { this.start(this.force || KINDS[randInt(0, KINDS.length - 1)]); this.phase = 1; return true; }
    if (this.phase === 1) { if (!this.done) return true; this.phase = 2; this.kind = ''; if (D.isBossRoom()) return false; this.finale(); return true; }
    if (this.phase === 2 && !D.isBossRoom()) this.phase = 3;
    return false;
  }
  // the finale of a level without a boss: a last rush, an eighth of the horde again, with a champion for each player
  finale() {
    const g = this.g, D = this.D, n = Math.max(12, Math.round((D.lapN || 300) * 0.12));
    g.toSpawn += n; D.stageN += n; g.spawnTimer = Math.min(g.spawnTimer, 0.5);
    for (let i = 0; i <= this.more(); i++) D.champion();
    g.banner('THE LAST OF THEM', [1, 0.45, 0.2], 3); g.audio.play('S_Phase', 0.8); g.hud.toast('One last rush. Clear it and the portal home opens.', '#ffb070');
  }
  start(kind) {
    const g = this.g, D = this.D, P = g.player; this.kind = kind; this.t = 0; this.a = 0; this.b = 0; this.done = false; this.ok = false; this.seq++; this.list = []; this.spawnT = 1; this.carrier = null; this.endT = 0; this.fed = 0; this.pour = 0;
    if (kind === 'squad') {
      const n = 3 + Math.floor(this.power() / 5) + 2 * this.more(), loc = g.pickSpawn(false) || P.pos.clone(), kinds = this.heavy();
      for (let i = 0; i < n && kinds.length; i++) {
        const a = (i / n) * 6.283, at = loc.clone().add(V3(Math.cos(a) * 160, 0, Math.sin(a) * 160)), [cx, cy] = g.cellOf(at.x, at.z);
        const pool = [AFFIX.Armored, AFFIX.Shielded, AFFIX.Vampiric, AFFIX.Hasted, AFFIX.Blazing, AFFIX.Frozen, AFFIX.Volatile];
        const E = g.spawnEnemy(kinds[i % kinds.length], g.navFree(cx, cy) ? at : loc.clone(), true, -1, 1.15, 1.1, 1 << pool[randInt(0, pool.length - 1)], false);
        if (E) { E.squad = true; this.list.push(E); }
      }
      this.b = this.list.length;
    } else if (kind === 'hold') {
      let best = null, bs = -1e9;
      for (let k = 0; k < 10; k++) { const s = D.spotRandom(); if (!s) continue; const p = V(s[0], s[1], 0).to3(), d = Math.hypot(p.x - P.pos.x, p.z - P.pos.z), sc = -Math.abs(d - 1500); if (sc > bs) { bs = sc; best = p; } }
      this.at = best || P.pos.clone(); { const gy = g.fx.groundY(V3(this.at.x, 1500, this.at.z), 4000); this.at.y = gy > -1e8 ? gy : P.pos.y - 90; }
      D.zone(this.at.x, this.at.z, HOLD_R, 0x8affc1, this.at.y + 6, 0.4, 9999);
    } else if (kind === 'carrier') {
      const loc = g.pickSpawn(false) || P.pos.clone(), kinds = this.heavy();
      const E = kinds.length ? g.spawnEnemy(kinds[0], loc, true, -1, 1.25, 4, 1 << AFFIX.Hasted, false) : null;
      if (E) { E.carrier = true; E.squad = true; this.carrier = E; this.list.push(E); }
      else { this.done = true; this.ok = false; }
    }
    g.banner(EVENTS[kind].name.toUpperCase(), [0.55, 1, 0.65], 3); g.audio.play('S_Phase', 0.7); g.hud.toast(EVENTS[kind].text, '#8affc1');
  }
  // the kinds an elite squad and a carrier are made from: the level's heavier crowd
  heavy() { const R = this.D.roster, E = DATA.enemies; if (!R) return [];
    const L = (R.h || []).concat(R.m || [], R.o || [], R.f || []).filter((i) => E[i] && !E[i].boss && E[i].ai !== 'Gilded' && E[i].ai !== 'Flyer');
    return L.filter((i) => HEAVY.includes(E[i].ai)).concat(L.filter((i) => !HEAVY.includes(E[i].ai))); }
  // one more of the horde, through the ordinary spawner (swarm: a swarm of six)
  trickle(swarm) { const g = this.g, n = swarm ? 6 : 1; g.toSpawn += n; this.D.stageN += n; this.fed = (this.fed || 0) + n; if (swarm) g.forceSwarm = (g.forceSwarm || 0) + 1; }
  tick(dt) {   // the host
    const g = this.g, D = this.D; if (!this.kind || this.done) { if (this.done && D.endless && (this.endT -= dt) < 0) this.kind = ''; return; }
    this.t += dt; const k = levelK(this.power());
    if (this.kind === 'squad') {
      this.a = this.list.filter((E) => E.dead).length;
      if ((this.spawnT -= dt) < 0) { this.spawnT = 2.5; this.trickle(false); }
      if (this.a >= this.b) this.finish(true);
    } else if (this.kind === 'hold') {
      const ps = (g.player.dead ? [] : [g.player.pos]).concat(g.net.alivePositions ? g.net.alivePositions() : []), r2 = HOLD_R * HOLD_R;
      if (ps.some((p) => (p.x - this.at.x) ** 2 + (p.z - this.at.z) ** 2 < r2)) this.a = Math.min(HOLD_T, this.a + dt);
      this.b = HOLD_T;
      if ((this.spawnT -= dt) < 0) { this.spawnT = Math.max(0.5, 1.4 / k); this.trickle(Math.random() < 0.15); }
      if (this.a >= HOLD_T) { D.zones = D.zones.filter((Z) => Z[6] < 9000); this.finish(true); }
      else if (this.t >= HOLD_LIMIT) { D.zones = D.zones.filter((Z) => Z[6] < 9000); g.hud.toast('The ring faded.', '#ff9a8a'); this.finish(false); }   /* (NOTES 362) */
    } else if (this.kind === 'carrier') {
      const C = this.carrier; this.a = Math.max(0, CARRIER_T - this.t); this.b = CARRIER_T;
      if ((this.spawnT -= dt) < 0) { this.spawnT = 2; this.trickle(false); }
      if (C && C.dead) this.finish(true);
      else if (this.t >= CARRIER_T) { if (C && !C.dead) { g.enemyEscaped(C); g.hud.toast('The carrier got away.', '#ff9a8a'); } this.finish(false); }
    } else if (this.kind === 'surge') {
      this.a = Math.max(0, SURGE_T - this.t); this.b = SURGE_T;
      // (NOTES 393) one at a time, all the time, from wherever creatures come from: no lines of six, no waiting list. Whatever is
      // out when the clock runs down simply fights on; nothing has to be cleared for the level to move on
      this.pour = Math.min(4, (this.pour || 0) + dt * 5.5 * Math.sqrt(k) * (1 + 0.6 * this.more()));
      while (this.pour >= 1) { this.pour -= 1; if (g.aliveCount() < g.capNow() * 0.95) g.spawnWeak(); }
      if (this.t >= SURGE_T) this.finish(true);
    }
  }
  finish(ok) {
    const g = this.g; this.done = true; this.ok = ok; this.endT = 4;
    { const cut = Math.max(0, Math.min(g.toSpawn - g.spawned, this.fed || 0)); g.toSpawn -= cut; this.D.stageN -= cut; this.fed = 0; g.forceSwarm = 0; }   // (NOTES 393) what the event still had on its way does not come: the level goes straight on
    if (ok) { g.banner(`${EVENTS[this.kind].name.toUpperCase()}: DONE`, [0.6, 1, 0.6], 2.6); this.pay(); }
    g.audio.play(ok ? 'S_Upgrade' : 'S_Deny', 0.7);
  }
  // each player, once per event done well: the spore bonus
  pay() { if (this.paidSeq === this.seq || this.g.range) return; this.paidSeq = this.seq; Meta.bump('events');   // (NOTES 286)
    const n = bonusOf(this.D.depth || this.power()), P = this.g.player;
    Meta.addSpores(n); P.sporesRun = (P.sporesRun || 0) + n; this.g.hud.toast(`Event bonus: +${n.toLocaleString()} spores`, '#c8f5a0'); }
  // endless: a squad or a surge every few stretches, alongside the horde (no objectives there)
  endlessStretch(s) { if (this.kind || s <= 0 || s % ENDLESS_EVERY) return; this.start(ENDLESS_KINDS[(s / ENDLESS_EVERY) % 2]); }
  state() { return [this.phase, KINDS.indexOf(this.kind), Math.round(this.a * 10) / 10, Math.round(this.b * 10) / 10, this.done ? 1 : 0, this.ok ? 1 : 0, this.seq, Math.round(this.t)]; }
  sync(d) {   // a teammate
    if (!Array.isArray(d)) return; const g = this.g, kind = KINDS[d[1] | 0] || '', seq = d[6] | 0;
    this.phase = d[0] | 0; this.a = +d[2] || 0; this.b = +d[3] || 0; if (d[7] != null) this.t = +d[7] || 0;
    if (kind && seq !== this.seenSeq && !d[4]) { this.seenSeq = seq; g.banner(EVENTS[kind].name.toUpperCase(), [0.55, 1, 0.65], 3); g.hud.toast(EVENTS[kind].text, '#8affc1'); }
    this.kind = kind; this.done = !!d[4]; this.ok = !!d[5];
    if (this.done && this.ok && this.paidSeq !== seq) { this.seq = seq; this.pay(); }
  }
  // the panel at the top right while an event is on
  hud() {
    if (!this.kind) return null; const E = EVENTS[this.kind], k = this.kind;
    if (this.done) return { title: 'EVENT', text: this.ok ? `${E.name}: done` : `${E.name}: missed`, how: this.ok ? `+${bonusOf(this.D.depth || this.power()).toLocaleString()} spores` : '' };
    if (k === 'squad') return { title: 'EVENT', text: E.name, prog: `${this.a | 0} of ${this.b | 0} down`, frac: this.b ? this.a / this.b : 0, how: 'Put them all down' };
    if (k === 'hold') return { title: 'EVENT', text: E.name, prog: `${Math.floor(this.b ? 100 * this.a / this.b : 0)}%  -  ${Math.max(0, Math.ceil(HOLD_LIMIT - this.t))} s left`, frac: this.b ? this.a / this.b : 0, how: 'Stand in the green ring' };
    if (k === 'carrier') return { title: 'EVENT', text: E.name, prog: `${Math.ceil(this.a)} s`, frac: this.b ? this.a / this.b : 0, how: 'Catch it before it gets away' };
    return { title: 'EVENT', text: E.name, prog: `${Math.ceil(this.a)} s`, frac: this.b ? this.a / this.b : 0, how: 'Last it out' };
  }
  // how far through the level, for the progress bar: the horde, the event, the finale
  frac() { return this.phase >= 1 && this.kind && this.b ? (this.kind === 'squad' || this.kind === 'hold' ? this.a / this.b : 1 - this.a / this.b) : this.phase >= 1 && (!this.kind || this.done) ? 1 : 0; }
}
