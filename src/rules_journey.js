// (NOTES 446) The chapters' maps go somewhere, and it is the fighting that takes them there. A Journey is a level's rule whose one
// objective moves with the share of the horde that is down: nothing to fetch, nowhere to stand and wait. share() is that share, 0 to
// 1, never going back; each map says what it does with it (rules_ch1.js: a ram that rolls, a wall that falls, banners that rise).
// The host counts; everyone else is told (extra), and plays the same thing by the same numbers.
import * as THREE from 'three';
import { LevelRule, V3, TAU } from './rules.js';
import { V, R } from './mapkit.js';
import { PRIM, shapeId } from './world.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export class Journey extends LevelRule {
  get T_() { return this.A.terrain; }
  // the level's own frame, z above the ground
  w(x, y, z = 0) { const T = this.A.terrain; return V3(this.A.c[0] + x, (T ? T.h(x, y) : 0) + z, this.A.c[1] + y); }
  abs(x, y, z) { return V3(this.A.c[0] + x, z, this.A.c[1] + y); }
  gh(x, y) { return this.A.terrain ? this.A.terrain.h(x, y) : 0; }
  solid(x, y, hx, hy, h, z0 = 0) { const g = this.gh(x, y), b = new THREE.Box3(this.abs(x - hx, y - hy, g + z0), this.abs(x + hx, y + hy, g + z0 + h)), d = this.g.phys.addDoor(b); this.solids.push(d); return d; }
  // a sculpted piece on `parent` (its own frame), or in the level at a height of its own
  piece(pair, parent, x = 0, y = 0, z = 0, yaw = 0, s = 1, glow = 0) { const m = new THREE.Mesh(PRIM.GEOS[shapeId(pair[0], pair[1])], this.mat(glow)); m.position.copy(V(x, y, z).to3()); m.quaternion.copy(R(0, yaw, 0).quat3()); m.scale.setScalar(s); parent.add(m); return m; }
  // (NOTES 451) whoever walks with something (a ram, a shield) stands on the ground under their own feet, not at its height. H: their
  // group, a child of the thing's
  afoot(H) { const T = this.A.terrain, m = H.parent; if (!T) return; m.updateWorldMatrix(true, false); const e = m.matrixWorld.elements, x = H.position.x, z = H.position.z, wx = e[0] * x + e[8] * z + e[12], wy = e[1] * x + e[9] * z + e[13], wz = e[2] * x + e[10] * z + e[14]; H.position.y = (T.H(wx, wz) - wy) / (e[5] || 1); }
  // the share of the horde that is down
  share() { return this.fr || 0; }
  count() { const g = this.g; if (this.host && g.toSpawn > 0) this.fr = Math.max(this.fr || 0, Math.min(1, g.killed / g.toSpawn)); return this.fr || 0; }
  // shut the walking grid over a turned box (level's frame); gives back how to open it
  shut(x, y, hw, hd, yaw = 0) { const g = this.g, L = [], c = Math.cos(yaw / 57.2958), s = Math.sin(yaw / 57.2958), r = Math.hypot(hw, hd) + 60, [ax, ay] = g.cellOf(this.A.c[0] + x - r, this.A.c[1] + y - r), [bx, by] = g.cellOf(this.A.c[0] + x + r, this.A.c[1] + y + r);
    for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) { if (!g.navValid(i, j)) continue; const [wx, wz] = g.cellCenter(i, j), u = wx - this.A.c[0] - x, v = wz - this.A.c[1] - y; if (Math.abs(u * c + v * s) <= hw + 28 && Math.abs(-u * s + v * c) <= hd + 28) { const k = j * g.navW + i; g.navBlock[k] = Math.min(250, g.navBlock[k] + 1); L.push(k); } }
    g.narrowDirty = true; g.flowTimer = 0; let on = true; const f = () => { if (!on) return; on = false; for (const k of L) g.navBlock[k] = Math.max(0, g.navBlock[k] - 1); g.narrowDirty = true; g.flowTimer = 0; }; (this.off = this.off || []).push(f); return f; }
  // a turned wall that stops bodies and shots: a row of boxes along it. Gives back how to take it down
  wall(x, y, w, d, h, yaw = 0, n = 0) { const c = Math.cos(yaw / 57.2958), s = Math.sin(yaw / 57.2958); n = n || Math.max(1, Math.ceil(w / 150)); const L = []; for (let i = 0; i < n; i++) { const u = -w / 2 + (i + 0.5) * w / n, k = w / n / 2; L.push(this.solid(x + c * u, y + s * u, Math.abs(c) * k + Math.abs(s) * d / 2, Math.abs(s) * k + Math.abs(c) * d / 2, h, -60)); } const open = this.shut(x, y, w / 2, d / 2, yaw); return () => { for (const q of L) q.enabled = false; open(); }; }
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
  tick(dt) { this.count(); super.tick(dt); }
}
export { rnd, clamp, TAU, V3 };
