// (NOTES 446) The chapters' maps go somewhere, and it is the fighting that takes them there. A Journey is a level's rule whose one
// objective moves with the share of the horde that is down: nothing to fetch, nowhere to stand and wait. share() is that share, 0 to
// 1, never going back; each map says what it does with it (rules_ch1.js: a ram that rolls, a wall that falls, banners that rise).
// The host counts; everyone else is told (extra), and plays the same thing by the same numbers.
import * as THREE from 'three';
import { LevelRule, V3, TAU } from './rules.js';
import { V, R } from './mapkit.js';
import { PRIM, shapeId, lookOf } from './world.js';
import { Knot, goldHit } from './knots.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export class Journey extends LevelRule {
  get T_() { return this.A.terrain; }
  // the level's own frame, z above the ground
  w(x, y, z = 0) { const T = this.A.terrain; return V3(this.A.c[0] + x, (T ? T.h(x, y) : 0) + z, this.A.c[1] + y); }
  abs(x, y, z) { return V3(this.A.c[0] + x, z, this.A.c[1] + y); }
  gh(x, y) { return this.A.terrain ? this.A.terrain.h(x, y) : 0; }
  solid(x, y, hx, hy, h, z0 = 0, soft = false) { const g = this.gh(x, y), b = new THREE.Box3(this.abs(x - hx, y - hy, g + z0), this.abs(x + hx, y + hy, g + z0 + h)), d = this.g.phys.addDoor(b, soft); this.solids.push(d); return d; }
  // a sculpted piece on `parent` (its own frame), or in the level at a height of its own
  piece(pair, parent, x = 0, y = 0, z = 0, yaw = 0, s = 1, glow = 0) { const g = PRIM.GEOS[shapeId(pair[0], pair[1])], m = new THREE.Mesh(g, this.mat(glow, glow ? {} : { ...(g.userData.gold ? { gold: true } : {}), ...lookOf(g.userData.shape), ...(g.userData.grain ? { grain: 1 } : {}), ...(g.userData.cut ? { cut: 1 } : {}) })); m.position.copy(V(x, y, z).to3()); m.quaternion.copy(R(0, yaw, 0).quat3()); m.scale.setScalar(s); parent.add(m); return m; }
  // (NOTES 451) whoever walks with something (a ram, a shield) stands on the ground under their own feet, not at its height. H: their
  // group, a child of the thing's
  afoot(H) { const T = this.A.terrain, m = H.parent; if (!T) return; m.updateWorldMatrix(true, false); const e = m.matrixWorld.elements, x = H.position.x, z = H.position.z, wx = e[0] * x + e[8] * z + e[12], wy = e[1] * x + e[9] * z + e[13], wz = e[2] * x + e[10] * z + e[14]; H.position.y = (T.H(wx, wz) - wy) / (e[5] || 1); }
  // the share of the horde that is down
  share() { return this.fr || 0; }
  count() { const g = this.g; if (this.host && g.toSpawn > 0) this.fr = Math.max(this.fr || 0, Math.min(1, (g.hordeK || 0) / g.toSpawn)); return this.fr || 0; }
  // shut the walking grid over a turned box (level's frame); gives back how to open it
  shut(x, y, hw, hd, yaw = 0) { const g = this.g, L = [], c = Math.cos(yaw / 57.2958), s = Math.sin(yaw / 57.2958), r = Math.hypot(hw, hd) + 60, [ax, ay] = g.cellOf(this.A.c[0] + x - r, this.A.c[1] + y - r), [bx, by] = g.cellOf(this.A.c[0] + x + r, this.A.c[1] + y + r);
    for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) { if (!g.navValid(i, j)) continue; const [wx, wz] = g.cellCenter(i, j), u = wx - this.A.c[0] - x, v = wz - this.A.c[1] - y; if (Math.abs(u * c + v * s) <= hw + 28 && Math.abs(-u * s + v * c) <= hd + 28) { const k = j * g.navW + i; g.navBlock[k] = Math.min(250, g.navBlock[k] + 1); L.push(k); } }
    g.narrowDirty = true; g.flowTimer = 0; let on = true; const f = () => { if (!on) return; on = false; for (const k of L) g.navBlock[k] = Math.max(0, g.navBlock[k] - 1); g.narrowDirty = true; g.flowTimer = 0; }; (this.off = this.off || []).push(f); return f; }
  // a turned wall that stops bodies and shots: a row of boxes along it. Gives back how to take it down
  wall(x, y, w, d, h, yaw = 0, n = 0, soft = false) { const c = Math.cos(yaw / 57.2958), s = Math.sin(yaw / 57.2958); n = n || Math.max(1, Math.ceil(w / 150)); const L = []; for (let i = 0; i < n; i++) { const u = -w / 2 + (i + 0.5) * w / n, k = w / n / 2; L.push(this.solid(x + c * u, y + s * u, Math.abs(c) * k + Math.abs(s) * d / 2, Math.abs(s) * k + Math.abs(c) * d / 2, h, -60, soft)); } const open = this.shut(x, y, w / 2, d / 2, yaw); return () => { for (const q of L) q.enabled = false; open(); }; }
  // a stage of the way is behind you: the bonus a goal used to pay (beats.js)
  reached(text) { const B = this.D.beats; if (text) this.cue('say', text); if (this.host && B) { B.pays++; B.payOut(); } }
  cued(kind, a) { if (kind === 'say') { this.g.banner(String(a).slice(0, 60).toUpperCase(), [1, 0.82, 0.4], 3); this.g.audio.play('S_Win', 0.6); } }
  get goalOn() { return false; }      // the journey is the goal
  endReady() { return true; }         // may the last fifth's set piece begin (beats.js)
  // (NOTES 450) a long map spreads the same horde thin: more of them out at once, and nearer to you
  // (NOTES 462) but not let out faster: for somebody who puts them down as they come these levels had lasted half as long as the old
  capK() { return 1.15; }
  fillK() { return 0.9; }
  crowdK() { return 1.12; }
  spawnD() { return 2200; }
  spawnBias() { return 0; }           // how much better a place is for the next of them (game.pickSpawn)
  mark() { return null; }             // { pos, text }: what to find, for the screen
  splinters(at, n, cols, spd = 520, sz = 26) { this.chips(at, n, cols, spd, sz); }

  // ================================================================ (NOTES 468) the steps of the way
  // Every map tells its way in the same steps, and says what each is: so many of the horde down; then a knot of the Blight (knots.js) lies
  // open, is shot, and what it held gives way; then on to the next place. The panel names only what moves it on. knots: in order (build()).
  //   at     the share of the horde that has to be down
  //   where  'on the gate': the panel says where to shoot         then   the small line while there is still fighting to do
  //   ready  () => true once it may open (a ram that has got there)   wait   () => what to say if they are down and it is not ready
  //   done   what its going does (the host: a cue)                last   it ends the level: it opens in the set piece
  bud(o) { const K = new Knot(this, o), L = this.buds || (this.buds = []); K.i = L.length; L.push(K); return K; }
  get budNow() { const L = this.buds; if (L) for (const K of L) if (!K.gone) return K; return null; }
  get budLit() { const K = this.budNow; return K && K.lit ? K : null; }
  // how many more have to go down for this step (settled when it begins, so that it only ever goes down); everyone but the host is told
  stepAt() { const K = this.budNow; return K ? K.at : 1; }
  get stepKey() { const K = this.budNow; return K ? K.i : -1; }
  budLeft() { if (!this.host) return this.told ? this.told[0] | 0 : 0; const g = this.g, a = this.stepAt(); return a > 0 ? Math.max(0, (a < 1 && this.stK === this.stepKey ? this.goalK : Math.ceil(a * g.toSpawn)) - (g.hordeK || 0)) : 0; }
  // and how many may be out by now: those, and a few more to have about you while you shoot. What belongs to the next step waits for it, and it
  // waits for you: while you are still on your way there (afar) only a few come
  afar() { return false; }
  outMax() {
    const g = this.g, K = this.budNow, a = this.stepAt(), m = Math.max(12, Math.round(g.toSpawn * 0.08)); if (!this.steps || this.D.endless || this.cx || this.stK !== this.stepKey) return Infinity;
    if (this.afar()) return (this.goal0 || 0) + Math.round(m * 1.7); return a >= 1 || (K && K.o.last) ? Infinity : this.goalK + m;
  }
  budRun() {
    const K = this.budNow, id = this.stepKey; if (this.stK !== id) { this.stK = id; this.goal0 = Math.min(this.goalK || 0, this.g.hordeK || 0); this.goalK = Math.ceil(this.stepAt() * this.g.toSpawn); this.n0 = 1; } const n = this.budLeft(); this.n0 = Math.max(this.n0 || 1, n);
    if (!K || !K.shut || !this.on || n > 0 || (K.o.last && !this.cx) || (K.o.ready && !K.o.ready())) return; K.T.hp0 = (K.o.hp || 9) * (1 + 0.5 * (this.D.more || 0)); this.set(K.T, 0);
  }
  changed(T, old, arg, live) { if (T.knot) T.knot.turned(T.st, old, live); }
  struck(T, dir, at, dmg) { if (T.knot) T.knot.hit(at); else super.struck(T, dir, at, dmg); if (T.gold) goldHit(this, T, at); }
  // the panel, and the mark on the screen, for the step there is
  budPanel() {
    { const B = this.g.boss; if (this.bossWas && (!B || B.dead || B.remove)) return null; }   // (NOTES 473) he is beaten: there is nothing more to tell
    const K = this.budNow, n = this.budLeft(), n0 = this.host ? this.n0 || 1 : (this.told && this.told[1]) || 1;
    if (K && K.lit) { const q = K.life(); return { title: 'GOAL', text: `Shoot the glowing knot${K.o.where ? ' ' + K.o.where : ''}`, prog: `${Math.max(1, Math.ceil(q * 100))}%`, frac: 1 - q, how: '' }; }
    if (K && n <= 0) { const w = K.o.wait && K.o.wait(); if (w) return { title: 'GOAL', prog: '', frac: 1, how: '', ...w }; }
    return { title: 'GOAL', text: 'Clear the horde', prog: n > 0 ? `${n} left` : '', frac: clamp(1 - n / n0, 0, 1), how: K ? K.o.then || '' : this.after || '' };
  }
  budMark() { const K = this.budLit; return K ? { pos: K.T.pos, at: K.front(), up: 185 * K.s, text: 'Shoot this', kind: 'shoot', frac: K.life() } : null; }
  // the set piece that ends a level: its horde is counted from the moment it begins, so the number of them only goes down
  get steps() { return !!this.buds; }
  startPiece() { if (this.steps) { const g = this.g, D = this.D, r = this.auto(20), n = Math.max(r * 3, Math.round(r * (this.rushes || 14) - Math.max(0, g.toSpawn - g.spawned))); g.toSpawn += n; D.stageN += n; D.beats.fed = (D.beats.fed || 0) + n; this.n0 = 0; this.stK = undefined; } super.startPiece(); }
  flood(n, at, o = {}) { if (!this.steps) return super.flood(n, at, o); if (!this.host || this.g.aliveCount() > Math.min(300, this.g.capNow() * 1.25)) return 0; return this.burst(n, at, o); }
  cxRun(dt) {
    if (!this.steps) return super.cxRun(dt); const K = this.budNow, n = this.budLeft(), t = this.cx ? this.cx.t : 0; this.cxp = [n, Math.max(1, this.n0 || 1)]; this.cxTick && this.cxTick(t);
    if (this.D.endless && !K) return t > 24 ? 'won' : ''; return K ? '' : t > 3 && ((this.buds || []).some((q) => q.o.last) || this.g.toSpawn - (this.g.hordeK || 0) <= Math.max(3, this.g.toSpawn * 0.03)) ? 'won' : '';
  }
  state() { const s = super.state(), K = this.budNow; s[6] = [this.budLeft(), Math.round(this.n0 || 1), K ? Math.round(clamp(K.T.hp / K.T.hp0, 0, 1) * 100) : 0]; return s; }
  sync(a) { super.sync(a); if (Array.isArray(a) && Array.isArray(a[6]) && !this.host) this.told = a[6]; }
  tick(dt) { this.count(); if (this.g.boss && !this.g.boss.dead) this.bossWas = true; if (this.host && this.steps) this.budRun(); super.tick(dt); if (this.buds) for (const K of this.buds) K.tick(dt); }
}
export { rnd, clamp, TAU, V3 };
