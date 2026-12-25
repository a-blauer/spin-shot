// (NOTES 474) The turner, in the malt loft: a girder on two rails with eight iron screws hanging from it. It goes from one end of the floor to the
// other, waits, rings its bell, and comes back, for ever. Only four of the screws are let down at a time (their lamps are lit), and before each
// run they are changed about, so there is always a way through and it is never the same one. Whatever is under a screw is turned with the malt.
//
// Where it is follows from the level's clock (rules_brew.js ck), so everyone has it in the same place. The host says who of the horde is hit; each
// machine minds its own player.
import * as THREE from 'three';
import { ease } from './rules.js';
import { V3, rnd, clamp } from './rules_journey.js';
import * as M from './props_malt.js';
import { LOFT, SWEEP } from './ch3_brew.js';

const lerp = (a, b, t) => a + (b - a) * t, VEL = 480, WAIT = 3, RAMP = 0.9, LEN = SWEEP[1] - SWEEP[0], GO = LEN / VEL + RAMP, LEG = WAIT + GO, R = M.TURN.r, X = M.TURN.x, PAT = [[0, 2, 5, 7], [1, 3, 4, 6], [0, 3, 5, 6], [1, 2, 4, 7], [0, 2, 4, 6], [1, 3, 5, 7], [0, 1, 4, 6], [2, 3, 5, 7]];
const has = (n, i) => PAT[((n % 8) + 8) % 8].includes(i);
export class Turner {
  constructor(Ru) {
    this.R = Ru; const G = (this.G = new THREE.Group()); G.position.copy(Ru.abs(0, SWEEP[1], LOFT)); Ru.root.add(G); const C = M.carriage(); this.body = Ru.piece(C[0], G); Ru.piece(C[1], G, 0, 0, 0, 0, 1, 1); this.hit = new Map(); this.meT = 0; this.fxT = 0; this.sndT = 0; this.a = 0; this.y = SWEEP[1]; this.said = -1; this.dir = -1; this.v = 0;
    this.S = X.map((x, i) => { const H = new THREE.Group(); H.position.x = x; G.add(H); const m = Ru.piece(M.auger(), H), l = Ru.piece(M.turnLamp(), G, x, 0, 0, 0, 1, 1); return { i, H, m, l, k: 0, a: i }; });
  }
  // where it is at a time: which run it is on, how far into it, how far along
  at(t) { const n = Math.floor(t / LEG), u = t - n * LEG, q = u - WAIT, a = VEL / RAMP; let s, v; if (q <= 0) { s = 0; v = 0; } else if (q < RAMP) { s = 0.5 * a * q * q; v = a * q; } else if (q < GO - RAMP) { s = VEL * (q - RAMP / 2); v = VEL; } else { const e = GO - q; s = LEN - 0.5 * a * e * e; v = a * e; } const dn = n % 2 === 0; return { n, u, v, dir: dn ? -1 : 1, y: dn ? SWEEP[1] - s : SWEEP[0] + s }; }
  tick(dt) {
    const Ru = this.R, g = Ru.g, P = g.player, t = Math.max(0, Ru.ck), Q = this.at(t), [px, py] = Ru.loc(P.pos), near = py < -3000; this.y = Q.y; this.dir = Q.dir; this.v = Q.v; this.G.visible = py < -1200; this.G.position.z = Ru.A.c[1] + Q.y; if (Ru.host) this.mince(Q); if (!this.G.visible) return;
    for (const S of this.S) { const a = has(Q.n, S.i), b = Q.n > 0 && has(Q.n - 1, S.i), k = a && b ? 1 : a ? ease(clamp((Q.u - 1.3) / 0.8, 0, 1)) : b ? 1 - ease(clamp((Q.u - 0.4) / 0.7, 0, 1)) : 0; S.k = k; S.on = a && k > 0.9; S.H.position.y = lerp(700, 0, k); S.H.scale.y = lerp(0.53, 1, k); S.a += dt * (S.i % 2 ? -1 : 1) * k * (Q.v > 1 ? 10 : 2.4); S.m.rotation.y = S.a; const w = a && Q.u > 1.1 ? 1 : 0; S.l.material.uniforms.uGlow.value = w ? 0.75 + 0.35 * Math.sin(Ru.t * 7 + S.i) : 0; }
    this.G.position.y = LOFT + (Q.v > 1 ? 3 * Math.sin(Ru.t * 31) : 0); if (!near) return;
    // the bell before it goes, the screws coming down, the noise of it
    const id = Q.n * 4 + (Q.u > WAIT - 0.12 ? 3 : Q.u > 2.1 ? 2 : Q.u > 1.3 ? 1 : 0); if (id !== this.said) { this.said = id; const p = Ru.abs(clamp(px, -4000, 4000), Q.y, LOFT + 900); if (id % 4 === 1) Ru.loud('S_ScrewDown', p, 0.9, rnd(0.95, 1.05)); else if (id % 4 >= 2) Ru.loud('S_TurnBell', Ru.abs(610, Q.y, LOFT + 2400), 1, id % 4 === 2 ? 1 : 1.06); }
    if (Q.v > 60 && (this.sndT -= dt) <= 0) { this.sndT = 1.0; Ru.loud('S_Turner', Ru.abs(clamp(px, -4000, 4000), Q.y, LOFT + 500), 0.9, 0.94 + 0.08 * Math.random()); }
    if (Q.v > 60 && Math.abs(py - Q.y) < 6500 && (this.fxT -= dt) <= 0) { this.fxT = 0.07; const L = this.S.filter((S) => S.on), S = L[Math.floor(Math.random() * L.length)]; if (S) { const p = Ru.abs(X[S.i] + rnd(-200, 200), Q.y + Q.dir * R * rnd(0.3, 0.8), LOFT); Ru.grains.spray(p, 120, 2, 260, 520, V3(0, 0, Q.dir * 200)); if (Math.random() < 0.5) g.fx.dust(p, [0.86, 0.7, 0.42], 90); } }
    // you, if you are under one
    if (!P.dead && Ru.t > this.meT && P.pos.y - 90 < LOFT + 520) for (const S of this.S) { if (!S.on && S.k < 0.8) continue; const dx = px - X[S.i], dy = py - Q.y, d = Math.hypot(dx, dy); if (d > R * 0.82 + 30) continue; this.meT = Ru.t + 1; if (Ru.bite(Ru.abs(X[S.i], Q.y, LOFT + 40), R + 60, Ru.dmg(1.05), 'The turner', 0)) { P.applyKnockback(V3((Math.sign(dx) || 1) * 520, 460, Q.dir * 420)); Ru.loud('S_Mince', P.pos, 1, 1.1); Ru.grains.spray(P.pos, 100, 8, 340, 560); } break; }
  }
  mince(Q) {
    const Ru = this.R, g = Ru.g, now = Ru.t; if (this.hit.size > 160) this.hit.clear();
    for (const E of g.enemies) {
      if (E.dead || E.remote || E.burrowed || E.ai === 'Flyer' || E.emerge > 0.35 || E.pos.y - E.half > LOFT + 620 || E.pos.y < LOFT - 200) continue; const x = E.pos.x - Ru.A.c[0], y = E.pos.z - Ru.A.c[1], dy = y - Q.y; if (Math.abs(dy) > 640) continue;
      for (const S of this.S) { const dx = x - X[S.i]; if (Math.abs(dx) > 480 || !has(Q.n, S.i)) continue; const d = Math.hypot(dx, dy);
        if (S.k > 0.85 && d < R * 0.84 + E.radius * 0.55) { if (now < (this.hit.get(E.id) || 0)) break; this.hit.set(E.id, now + 0.75); const w = V3(dx / (d || 1), 0.8, Q.dir * 0.6); Ru.smash(E, 1.06, w); Ru.cue('mince', [Math.round(x), Math.round(y)]); if (!E.dead && !E.isBoss) E.applyKnock(V3((Math.sign(dx) || 1) * 460, 420, Q.dir * 320)); break; }
        // some of them see it coming
        if (Q.v > 100 && dy * Q.dir > 0 && Math.abs(dx) < R + 30 && E.tnN !== Q.n * 8 + S.i) { E.tnN = Q.n * 8 + S.i; if (Math.random() < 0.38 && E.grounded) { E.dartT = 0.36; E.dartDir = V3(Math.sign(dx) || 1, 0, 0); } } }
    }
  }
  minced(a) { const Ru = this.R, p = Ru.abs(+a[0] || 0, +a[1] || 0, LOFT + 60); if (Ru.g.player.pos.distanceTo(p) > 6000) return; if (Ru.t > (this.mT || 0)) { this.mT = Ru.t + 0.09; Ru.loud('S_Mince', p, 0.8, rnd(0.85, 1.15)); } Ru.grains.spray(p, 90, 4, 420, 700); }
}
