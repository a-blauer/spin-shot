// (NOTES 377) The Works' rules. The Ironworks: molten iron.
import * as THREE from 'three';
import { LevelRule, addRules, V3, TAU, D2R, ease } from './rules.js';
import { shapeB as shape, wob } from './propkit.js';
import { V } from './mapkit.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// ================================================================== The Ironworks: molten iron
const RUNS = [[[-2750, -620], [-2100, -760], [-1400, -640], [-700, -820], [0, -700], [500, -860]], [[-2750, -300], [-1900, 200], [-1100, 60], [-500, 520], [200, 420], [900, 900], [1500, 860]], [[-1400, -640], [-1200, -1500], [-600, -2000], [-100, -2700], [-300, -3500]], [[200, 420], [300, 1300], [-300, 2100], [-500, 3000], [100, 3700]]], WID = 78, DRY = 17, POUR = 13, FLOW = 1100;
const chan = (pts, hot) => { const P = []; for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 60)); for (let i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); } P.push(pts[pts.length - 1]);
  for (let it = 0; it < 6; it++) for (let i = 1; i < P.length - 1; i++) P[i] = [(P[i - 1][0] + P[i][0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + P[i][1] * 2 + P[i + 1][1]) / 4];
  return ['rlchan|' + (hot ? 1 : 0) + pts.flat().join(','), shape((G) => { const at = (i, e, z) => { const [x, y] = P[i], [xa, ya] = P[Math.max(0, i - 1)], [xb, yb] = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(xb - xa, yb - ya) || 1; return [x - (yb - ya) / L * e, y + (xb - xa) / L * e, z]; }, N = P.length - 1;
    const strip = (es, zs, cols) => { for (let j = 0; j < es.length - 1; j++) { const b = G.n; for (let i = 0; i <= N; i++) for (const q of [j, j + 1]) { const w = 1 + 0.06 * wob(i * 0.9, q); G.v(...at(i, es[q] * w, zs[q]), typeof cols[j] === 'function' ? cols[j](i, q) : cols[j]); } for (let i = 0; i < N; i++) { const a = b + i * 2; G.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } };
    if (hot) { const c = (i, q) => { const w = wob(i * 0.55, q * 2.1); return w > 0.45 ? 0xffd060 : w > 0.05 ? 0xff9420 : w > -0.45 ? 0xf86410 : 0xc83408; }; strip([-WID, -WID * 0.6, -WID * 0.2, WID * 0.2, WID * 0.6, WID], [5.4, 6.4, 7, 7, 6.4, 5.4], [c, c, c, c, c]); }
    else strip([-WID - 34, -WID - 16, -WID - 4, -WID, 0, WID, WID + 4, WID + 16, WID + 34], [3.4, 15, 15, 4.4, 4.6, 4.4, 15, 15, 3.4], [0x3a342e, 0x5a4e42, 0x2a2622, 0x1c1816, 0x1c1816, 0x2a2622, 0x5a4e42, 0x3a342e]); }), P]; };
class Molten extends LevelRule {
  build() { this.L = RUNS.map((R0, k) => { const C = chan(R0, false), H = chan(R0, true); this.put(C, 0, 0); const m = this.put(H, 0, 0, 0, 0, 1, { glow: 1.1 }); m.visible = false; const P = C[2], S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, S, m, len: S[S.length - 1], late: k < 2 ? 0 : 1.6 }; }); this.pt = DRY - 9; this.burnT = 0; }
  rest() { return this.D.nightmare ? 9 : DRY; }
  // ---- (NOTES 413) the set piece: the ladles tip. The channels run and do not stop, and iron comes down out of the gantries
  cxDur() { return 24; }
  cxTick(t) { if (this.ph !== 2) this.go(2); this.pt = Math.min(this.pt, POUR - 3); if (this.every('in', 2.4)) this.rush(15, 6); if (t > 0.8 && t < 22.5 && this.every('pour', 0.62)) this.strike('molten', Math.random() < 0.7 ? this.crowd(420) : this.around(380, 1300), 250, 1.35); }
  run(dt) { if (this.cx) { /* cxTick keeps it running */ } else if (this.ph === 0 && this.pt > this.rest()) this.go(1); else if (this.ph === 1 && this.pt > 2) this.go(2); else if (this.ph === 2 && this.pt > POUR) this.go(0);
    if (this.ph !== 2) return; this.sc = (this.sc || 0) - dt; if (this.sc > 0) return; this.sc = 0.15;
    for (const E of this.g.enemies) { if (E.dead || E.ai === 'Flyer' || E.burrowed || E.isBoss) continue; if (this.t < (E.moltT || 0) || !this.over(E.pos, 20) || E.pos.y - E.half > 60) continue; E.moltT = this.t + 5; E.applyBurn(E.maxHealth * (E.elite || E.champion ? 0.03 : 0.085), 6); this.score(1); E.frenzyT = Math.max(E.frenzyT || 0, 6); this.g.fx.fireBurst(E.feet(), 90); this.loud('S_Flame', E.pos, 0.5, 1.2); } }
  fillK() { return this.ph === 2 ? 1.6 : 1; }
  phase(ph) { const g = this.g; if (ph === 1) { g.audio.play('S_Flame', 0.9, 0.5); g.hud.toast('The furnace is tapped. Mind the channels.', '#ff9a4a'); } if (ph === 2) g.audio.play('S_Tide', 0.8, 0.6); if (ph === 0) for (const R1 of this.L) R1.m.visible = false; }
  hud() { return this.ph === 0 ? { text: 'Next pour', prog: `${Math.max(0, Math.ceil(this.rest() - this.pt))} s`, frac: Math.min(1, this.pt / this.rest()) } : { text: 'Molten iron', prog: `${Math.max(0, Math.ceil(this.ph === 1 ? POUR : POUR - this.pt))} s`, frac: this.ph === 1 ? 1 : 1 - this.pt / POUR, how: 'It sets them on fire. You too: jump it' }; }
  head(R1) { return Math.max(0, (this.pt - R1.late) * FLOW); }
  over(p, m) { const [x, y] = this.loc(p); for (const R1 of this.L) { const h = this.head(R1); for (let i = 0; i < R1.P.length && R1.S[i] <= h; i++) if (Math.abs(R1.P[i][0] - x) < 130 && Math.hypot(R1.P[i][0] - x, R1.P[i][1] - y) < WID + m) return true; } return false; }
  frame(dt) { const g = this.g, P = g.player;
    if (this.ph === 1 && Math.random() < dt * 20) { const R1 = this.L[0], p = R1.P[Math.floor(Math.random() * R1.P.length)]; g.fx.sparks(this.w(p[0], p[1], 10), V3(0, 1, 0), [1, 0.6, 0.2], 3); }
    if (this.ph !== 2) return;
    for (const R1 of this.L) { const h = this.head(R1), left = POUR - this.pt; R1.m.visible = h > 0; let i = 0; while (i < R1.S.length - 1 && R1.S[i] < h) i++; const N = R1.P.length - 1, q = R1.m.geometry; void q;
      this.draw(R1, i); R1.m.material.uniforms.uGlow.value = (0.6 + 0.12 * Math.sin(this.t * 5)) * Math.min(1, left / 2.2); const near = Math.max(1, i);
      if (i < N) { const p = this.w(R1.P[i][0], R1.P[i][1], 14); if (Math.random() < dt * 40) { g.fx.sparks(p, V3(0, 1, 0), [1, 0.7, 0.25], 4); g.fx.glowAt(p, [1, 0.5, 0.15], 260, 0.2); } }
      for (let k = 0; k < 2; k++) if (Math.random() < dt * 22) { const p = R1.P[Math.floor(Math.random() * near)], w = this.w(p[0] + rnd(-50, 50), p[1] + rnd(-50, 50), 10); if (Math.hypot(w.x - P.pos.x, w.z - P.pos.z) > 2600) continue; g.fx.add({ pos: w, vel: V3(rnd(-20, 20), rnd(120, 260), rnd(-20, 20)), life: rnd(0.4, 0.8), size0: rnd(26, 60), size1: 12, c0: [1, 0.8, 0.35, 1], c1: [1, 0.3, 0.05, 0], tex: 'FX_Flame', glow: 1 }); } }
    this.burnT -= dt; if (!P.dead && this.burnT <= 0 && P.pos.y < 130 && this.over(P.pos, -14)) { this.burnT = 0.4; P.receiveDamage(this.dmg(0.35), null, false, 0, 0, true, 'Molten iron'); g.fx.fireBurst(V3(P.pos.x, P.pos.y - 85, P.pos.z), 70); } }
  // only as much of the run as the iron has reached: five strips across, each drawn from its start
  draw(R1, i) { const g0 = R1.m.geometry; if (!R1.own) { R1.own = g0.clone(); const N = R1.P.length - 1, src = g0.index.array, out = new src.constructor(src.length); for (let k = 0, o = 0; k < N; k++) for (let j = 0; j < 5; j++) for (let q = 0; q < 6; q++) out[o++] = src[(j * N + k) * 6 + q]; R1.own.setIndex(new THREE.BufferAttribute(out, 1)); R1.m.geometry = R1.own; } R1.own.setDrawRange(0, i * 30); }
  dispose() { super.dispose(); for (const R1 of this.L) if (R1.own) R1.own.dispose(); }
}

addRules({
  iron: { rule: Molten, name: 'Molten iron', line: 'Creatures that cross the iron catch fire and charge.', goal: [60, 'Set them alight on the iron', 1], piece: ['The ladles tip', 'Iron falls where the rings are.'] },
});
void ease;
