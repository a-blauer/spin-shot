// (NOTES 475) The casting floor. Every ten seconds the furnace taps itself: white iron comes down the spout, goes off along its channel at a run, and
// turns aside into two of the seven shapes in the sand. It lies there white, then orange, then red, and burns whatever steps in it; and when it is
// dark a chain comes down out of the roof and takes the casting up. The sand between a wheel's spokes stays sand: stand there if you like.
//   And the great tap, that never stops: a river of iron across the way on, until the knot on it is gone; then it skins over, and you walk across.
//
// All of it goes by the level's clock (Ru.ck), so it is in the same place for everyone. The host sees to the horde; each machine minds its own player.
import * as THREE from 'three';
import { ease } from './rules.js';
import { V3, rnd, clamp } from './rules_journey.js';
import { mould, channel, inMould, fire } from './hotfx.js';
import { RUN, MOULDS, RIVER, RIV, RIVW } from './ch3_cinder.js';
import * as C from './props_cinder.js';
import * as E_ from './props_engine.js';
import { shape } from './propkit.js';

const VEL = 1250, EVERY = 10, SLUG = 2.3, FILL = 2.1, HOT = 3.6, COOL = 7.5, LIFT = 3.4, FIRST = 3, PAIRS = [[4, 1], [6, 0], [5, 3], [2, 4], [1, 6], [0, 5], [3, 2]], IRON = [1, 0.56, 0.16];
const lens = (() => { const L = [0]; for (let i = 1; i < RUN.length; i++) L.push(L[i - 1] + Math.hypot(RUN[i][0] - RUN[i - 1][0], RUN[i][1] - RUN[i - 1][1], RUN[i][2] - RUN[i - 1][2])); return L; })();
// where s along the run is
const on = (s) => { let i = 1; while (i < RUN.length - 1 && lens[i] < s) i++; const a = RUN[i - 1], b = RUN[i], t = clamp((s - lens[i - 1]) / Math.max(1, lens[i] - lens[i - 1]), 0, 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
// a chain long enough to reach the roof, its hook at the origin; coarse, there is a lot of it
export const longChain = () => ['pochain', shape((G) => { for (let i = 0; i < 46; i++) { const m = G.n; G.box(-30, 0, 0, 9, 9, 62, C.CC.iron); G.box(30, 0, 0, 9, 9, 62, C.CC.iron); G.box(0, 0, 58, 34, 9, 9, C.CC.ironL); G.box(0, 0, -58, 34, 9, 9, C.CC.ironD); G.place(m, { z: 190 + i * 112, yaw: i % 2 ? 90 : 0 }); } G.tube([[0, 0, 130], [0, 0, 70], [44, 0, 30], [40, 0, -20], [0, 0, -40], [-42, 0, -16]], (t) => 17 - 9 * t, C.CC.steel, { S: 7, M: 14 }); })];
export class Pour {
  constructor(Ru) {
    const root = Ru.root, O = Ru.abs(0, 0, 0); this.R = Ru; this.stop = null; this.t0 = 0; this.burnT = 0; this.sT = 0; this.hT = 0; this.hit = new Map(); this.dead = -1;
    const put = (m, x = 0, y = 0, z = 0) => { m.position.set(O.x + x, O.y + z, O.z + y); root.add(m); return m; };
    this.run = put(channel(RUN)); this.riv = put(channel(RIVER, true)); this.riv.material.uniforms.uHot.value = 1;
    this.M = MOULDS.map((q, i) => { const m = put(mould(q.kind, q.n, q.r, q.g), q.x, q.y, 13), b = put(channel([[q.gx, q.gy, 12, 60], [q.x + q.g[0] * q.r * 1.3, q.y + q.g[1] * q.r * 1.3, 12, 62], [q.x + q.g[0] * q.r * 0.9, q.y + q.g[1] * q.r * 0.9, 12, 66]])); m.visible = b.visible = false; const H = new THREE.Group(); H.position.set(O.x + q.x, O.y, O.z + q.y); H.visible = false; root.add(H); const T = new THREE.Group(); H.add(T); const c = q.kind === 0 ? Ru.piece(E_.drv(), T) : Ru.piece(C.patGear(0, q.r * 0.96), T); if (q.kind === 0) { c.quaternion.set(0, 0, 0, 1); c.rotation.set(0, 0, Math.PI / 2); } else { c.rotation.set(-Math.PI / 2, 0, 0); c.position.set(0, 0, q.r * 0.96); } c.material.uniforms.uColor.value.setRGB(q.kind ? 0.36 : 0.52, q.kind ? 0.38 : 0.5, q.kind ? 0.6 : 0.52); const ch = Ru.piece(longChain(), H, 0, 0, 0); return { ...q, i, m, b, H, T, ch, p: Ru.abs(q.x, q.y, 0), at: null, hot: 0, fill: 0, was: 9, lit: 0 }; });
    // the fire that stands along the river's banks: it is what keeps you off it
    this.F = []; for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const m = put(fire(1500, 420, { seed: i * 3 + e + 5 }), -4030 + i * 1420, RIV + e * (RIVW - 60), 6); this.F.push(m); } this.fk = 1;
    // where it falls off the end of each spout: a bright rod of it, and the splash
    this.sp = [];
  }
  off() { const F = (m) => { m.material.dispose(); if (!m.geometry.userData.keep) m.geometry.dispose(); }; for (const m of [this.run, this.riv, ...this.F]) F(m); for (const q of this.M) { q.m.material.dispose(); F(q.b); } }
  halt() { if (this.stop === null) { this.stop = this.R.ck; } }
  dam() { if (this.dead < 0) this.dead = 0; }
  // the nth time it taps, and what each shape is doing: at (since the iron got to it), or null
  state(q) { const ck = this.stop === null ? this.R.ck : Math.max(this.R.ck, 0); let best = null; const n0 = Math.floor((ck - FIRST) / EVERY); for (let n = Math.max(0, n0 - 4); n <= n0; n++) { const T0 = FIRST + n * EVERY; if (this.stop !== null && T0 > this.stop) break; if (!PAIRS[n % PAIRS.length].includes(q.i)) continue; const at = ck - T0 - (q.s + 320) / VEL; if (at > 0 && at < FILL + HOT + COOL + LIFT + 1) best = at; } return best; }
  // is there iron at (x, y) hot enough to burn, and how hot
  heat(x, y, pad = 0) {
    for (const q of this.M) { if (q.hot < 0.3) continue; const u = (x - q.x) / q.r, v = (y - q.y) / q.r; if (Math.abs(u) < 1.1 && Math.abs(v) < 1.1 && inMould(q.kind, q.n, u, v, pad / q.r) && Math.hypot(u - q.g[0], v - q.g[1]) / 2 < q.fill * 1.06) return q.hot; }
    for (const [t, h] of this.slugs || []) { let i = 4; while (i < RUN.length && lens[i] < t - 60) i++; for (; i < RUN.length && lens[i - 1] < h; i++) { const a = RUN[i - 1], b = RUN[i], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1); if (Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k) < 86 + pad) return 1; } }
    if (this.dead < 0 && Math.abs(y - RIV) < RIVW + pad && x > -4640 && x < -1700) return 1; return 0;
  }
  tick(dt) {
    const Ru = this.R, g = Ru.g, P = g.player, [px, py] = Ru.loc(P.pos), ck = Ru.ck, near = py < 5200 && px < 3600, U = this.run.material.uniforms.uSl.value, n0 = Math.floor((ck - FIRST) / EVERY); this.slugs = [];
    for (let k = 0; k < 3; k++) { const n = n0 - k, T0 = FIRST + n * EVERY, u = ck - T0; if (n < 0 || (this.stop !== null && T0 > this.stop)) { U[k].set(-1, -1); continue; } const far = Math.max(...PAIRS[n % PAIRS.length].map((i) => this.M[i].s)) + 40, h = Math.min(far, u * VEL), t = Math.min(far + 3000, (u - SLUG) * VEL); if (t > far + 2700) { U[k].set(-1, -1); continue; } U[k].set(t, h); if (t < far) this.slugs.push([Math.max(0, t), h]); if (k === 0 && u < 0.3 && this.lastN !== n && near) { this.lastN = n; Ru.loud('S_Tap', Ru.abs(-5950, 700, 700), 1.1, rnd(0.94, 1.05)); } }
    this.run.visible = near && U.some((q) => q.y > 0);
    // light and sparks go along with the front of it
    if (near && this.slugs.length) { const sp = (this.sT -= dt) <= 0; if (sp) this.sT = 0.05; for (const [t, h] of this.slugs) { const [x, y, z] = on(h - 40), p = Ru.abs(x, y, z + 30), d = p.distanceTo(P.pos); if (d < 6000) { g.fx.halo(p, IRON, 620); if (sp && Math.random() < 0.6) g.fx.sparks(p, V3(rnd(-0.6, 0.6), 1, rnd(-0.6, 0.6)), IRON, 2); } for (let s = h - 900; s > Math.max(400, t) && s > h - 4000; s -= 900) { const [a, b, c] = on(s), w = Ru.abs(a, b, c + 24); if (w.distanceTo(P.pos) < 4200) g.fx.halo(w, IRON, 420, 0.3); } } }
    for (const q of this.M) this.shape(q, dt, near);
    this.river(dt, near);
    // whoever is on it. A hop off the floor clears it
    if (near && !P.dead && (this.burnT -= dt) <= 0 && P.pos.y - 90 < 52) { const h = this.heat(px, py, 8); if (h > 0) { this.burnT = 0.45; P.receiveDamage(Ru.dmg(0.75), null, false, 0, 0, false, 'Molten iron'); P.applyKnockback(V3(0, 430, 0)); Ru.loud('S_IronHiss', P.pos, 0.8, 1.2); } }
  }
  shape(q, dt, near) {
    const Ru = this.R, g = Ru.g, at = this.state(q), was = q.was; q.was = at === null ? 99 : at; q.at = at; if (at === null) { q.hot = q.fill = 0; q.m.visible = q.b.visible = q.H.visible = false; return; }
    q.fill = clamp(at / FILL, 0, 1); q.hot = at < FILL + HOT ? 1 : Math.max(0, 1 - (at - FILL - HOT) / COOL); const u = q.m.material.uniforms, up = at - FILL - HOT - COOL; u.uFill.value = q.fill; u.uHot.value = q.hot; q.m.visible = near && up < 0.9; { const S = q.b.material.uniforms.uSl.value[0], h = (at + 320 / VEL) * VEL; S.set(h - SLUG * VEL, Math.min(q.b.userData.L, h)); q.b.visible = near && h - SLUG * VEL < 2900; }
    if (near) {
      if (at < was || was > 90) { Ru.loud('S_IronPour', q.p, 0.9, rnd(0.94, 1.06)); q.sm = 0; } const d = q.p.distanceTo(g.player.pos);
      if (d < 6000 && q.hot > 0.12) g.fx.halo(q.p.clone().setY(q.p.y + 60), [1, 0.3 + 0.3 * q.hot, 0.06 + 0.14 * q.hot], (300 + 900 * q.hot) * (0.5 + 0.5 * q.fill)); if (d < 6000 && (q.lit -= dt) <= 0 && q.hot > 0.12) { q.lit = 0.12; if (q.hot > 0.5 && Math.random() < 0.5) { const a = Math.random() * 6.283, r = q.r * Math.sqrt(Math.random()); g.fx.sparks(V3(q.p.x + Math.cos(a) * r, q.p.y + 20, q.p.z + Math.sin(a) * r), V3(0, 1, 0), IRON, 2); } }
      if (d < 5000 && at > FILL && q.hot < 0.75 && q.hot > 0 && Math.random() < dt * 7) { const a = Math.random() * 6.283, r = q.r * Math.sqrt(Math.random()); g.fx.add({ pos: V3(q.p.x + Math.cos(a) * r, q.p.y + 14, q.p.z + Math.sin(a) * r), vel: V3(rnd(-20, 20), rnd(110, 220), rnd(-20, 20)), drag: 0.4, life: rnd(1.1, 1.9), size0: 60, size1: 200, c0: [0.62, 0.56, 0.54, 0.34], c1: [0.7, 0.66, 0.66, 0], tex: 'FX_Smoke' }); }
    }
    // the chain comes down for it, and it goes up, tipping over on its edge
    const H = q.H; H.visible = near && up > -1.3 && up < LIFT; if (!H.visible) return; const down = ease(clamp((up + 1.3) / 1.2, 0, 1)), go = Math.max(0, up - 0.35), z = go * go * 900 + go * 260, tip = ease(clamp(go / 1.1, 0, 1)) * Math.PI / 2; q.ch.position.y = up < 0.35 ? 70 + 4600 * (1 - down) : 70 + z + q.r * Math.sin(tip); q.T.visible = up > 0; q.T.position.y = 34 + z; q.T.rotation.set(0, q.i, 0); q.T.rotation.order = 'YXZ'; q.T.rotation.x = -tip; q.ch.visible = true;
    if (was < FILL + HOT + COOL && at >= FILL + HOT + COOL && near) { Ru.loud('S_ChainUp', q.p, 0.9, rnd(0.95, 1.05)); g.fx.dust(q.p, [0.3, 0.26, 0.24], q.r * 0.9); }
  }
  river(dt, near) {
    const Ru = this.R, g = Ru.g, U = this.riv.material.uniforms; if (this.dead >= 0) this.dead += dt; const D = this.dead, h = D < 0 ? 1 : Math.max(0, 1 - D / 3.6); U.uHot.value = h; U.uEnd.value = D < 0 ? 0 : clamp((D - 1.5) / 2, 0, 1) * Math.max(0.35, 1 - D / 60); this.riv.visible = near; this.fk += ((D < 0 ? 1 : 0) - this.fk) * Math.min(1, dt * 2.4);
    for (const m of this.F) { m.visible = near && this.fk > 0.04; m.material.uniforms.uK.value = this.fk; } if (!near || h < 0.05) return;
    for (const x of [-4500, -3700, -2900, -2100]) g.fx.halo(Ru.abs(x, RIV, 50), IRON, 1000 * h, 0.34); if ((this.hT -= dt) <= 0) { this.hT = 0.1; for (let i = 0; i < 2; i++) { const x = rnd(-4700, -1900), p = Ru.abs(x, RIV + rnd(-RIVW, RIVW) * 0.8, 50); if (Math.random() < 0.5 * h) g.fx.sparks(p, V3(rnd(-0.4, 0.4), 1, rnd(-0.4, 0.4)), IRON, 2); } if ((this.rv = (this.rv || 0) - 0.1) <= 0) { this.rv = 2.1; Ru.loud('S_IronRiver', Ru.abs(clamp(Ru.loc(g.player.pos)[0], -4600, -2000), RIV, 60), 0.8 * h, 1); } }
    if (D > 0.4 && D < 3.2 && Math.random() < dt * 40) { const p = Ru.abs(rnd(-4600, -1900), RIV + rnd(-RIVW, RIVW), 20); g.fx.add({ pos: p, vel: V3(rnd(-30, 30), rnd(160, 340), rnd(-30, 30)), drag: 0.4, life: rnd(1, 2), size0: 90, size1: 330, c0: [0.8, 0.78, 0.76, 0.42], c1: [0.84, 0.82, 0.82, 0], tex: 'FX_Smoke' }); }
  }
  // ---- the host: whoever of the horde is standing in it. The first of it takes them; after that it burns
  run_(dt) {
    if ((this.eT = (this.eT || 0) - dt) > 0) return; this.eT = 0.14; const Ru = this.R, T = Ru.t; if (!this.slugs || (!this.slugs.length && !this.M.some((q) => q.hot > 0.3))) return;
    for (const E of Ru.g.enemies) { if (E.dead || E.remote || E.ai === 'Flyer' || E.burrowed || E.isBoss || E.heldT > Ru.g.time) continue; const [x, y] = Ru.loc(E.pos); if (y > RIV || x > 2200 || E.pos.y - E.half > 60) continue; const h = this.heat(x, y, 0); if (!h) continue; if ((this.hit.get(E.id) || 0) > T) continue; this.hit.set(E.id, T + 0.9); Ru.smash(E, h > 0.95 ? 0.7 : 0.34, V3(0, 1, 0)); this.nk = (this.nk || 0) + (E.dead ? 1 : 0); Ru.cue('burn', [Math.round(E.pos.x - Ru.A.c[0]), Math.round(E.pos.z - Ru.A.c[1])]); if (!E.dead) E.applyKnock(V3(rnd(-160, 160), 360, rnd(-160, 160))); }
  }
  burnt(a) { const Ru = this.R, g = Ru.g, p = Ru.abs(+a[0] || 0, +a[1] || 0, 40); if (p.distanceTo(g.player.pos) > 5200) return; g.fx.flash(p, [1, 0.5, 0.14], 240, 0.16, false); for (let i = 0; i < 4; i++) g.fx.add({ pos: p.clone().add(V3(rnd(-30, 30), rnd(0, 40), rnd(-30, 30))), vel: V3(rnd(-60, 60), rnd(160, 320), rnd(-60, 60)), life: rnd(0.4, 0.7), size0: 70, size1: 26, c0: [1, 0.7, 0.25, 1], c1: [1, 0.3, 0.06, 1], fadeOut: 0.3, tex: 'FX_Flame', glow: 1 }); if ((this.bs = (this.bs || 0)) < Ru.t) { this.bs = Ru.t + 0.12; Ru.loud('S_IronHiss', p, 0.55, rnd(0.9, 1.3)); } }
}
