// (NOTES 475) The smithy. A bellows as big as a cottage fills, with a long creak; then it comes down, and blows the whole length of the smithy into the
// mouth of the forge, and takes with it whatever is not behind an anvil. The horde goes into the fire. You can lean against it, or let it carry you;
// but do not go in after them. By the level's clock, till the knot on the nozzle is gone: then the wind goes out of it, and the fire with it, and the
// way on is through the forge.
import * as THREE from 'three';
import { ease } from './rules.js';
import { V3, rnd, clamp } from './rules_journey.js';
import { fire, gust } from './hotfx.js';
import { FORGE, BELL, LANE, ANVILS } from './ch3_cinder.js';
import * as S from './props_smith.js';

const { BEL, FG } = S, T = 11, FULL = 5.4, WARN = 4.5, BLOW = 5.7, END = 8.9, lerp = (a, b, t) => a + (b - a) * t;
export class Blast {
  constructor(Ru) {
    const O = Ru.abs(0, 0, 0), root = Ru.root; this.R = Ru; this.stop = null; this.k = 0; this.up = 0.35; this.p = -1; this.bT = 0; this.cT = 0; this.fk = 0.8;
    const at = (m, x, y, z = 0) => { m.position.set(O.x + x, O.y + z, O.z + y); root.add(m); return m; }, grp = (x, y, z = 0) => at(new THREE.Group(), x, y, z);
    this.B = grp(...BELL); this.skin = Ru.piece(S.bellowsSkin(), this.B, 0, 0, BEL.z + 34); this.top = new THREE.Group(); this.top.position.y = BEL.z + 34; this.B.add(this.top); Ru.piece(S.bellowsTop(), this.top);
    this.bed = [1, 0].map((h) => { const P = S.forgeBed(h), H = grp(...FORGE), a = Ru.piece(P[0], H, 0, 0, 0, 90), b = Ru.piece(P[1], H, 0, 0, 0, 90, 1, 1.1); H.visible = !!h; void a; return { H, b }; });
    // four sheets of fire across the arch, one behind another
    this.F = [-300, -110, 100, 290].map((d, i) => { const m = fire(2 * FG.r - 60, FG.s + FG.r - 130, { arch: [FG.s - 60], seed: i * 2.7 + 1 }); m.rotation.y = Math.PI / 2; at(m, FORGE[0] + d, FORGE[1], 40); return m; });
    this.W = [-1050, -560, -90, 420, 930].map((d, i) => { const m = gust(6300, 900, i * 1.9 + 1); at(m, -650, FORGE[1] + d, 470); return m; });
  }
  off() { for (const m of [...this.F, ...this.W]) { m.material.dispose(); m.geometry.dispose(); } }
  halt() { if (this.stop === null) this.stop = this.R.ck; }
  // where it is in its round; how hard it blows at (x, y): 0 to 1
  get phase() { return this.stop === null ? (((this.R.ck + 3) % T) + T) % T : 99; }
  force(x, y) { if (this.k < 0.02 || x < LANE[0] - 60 || x > FORGE[0] + 200) return 0; const u = (x - LANE[0]) / (LANE[1] - LANE[0]), w = 820 + 620 * clamp(u, 0, 1), d = Math.abs(y - FORGE[1]); let f = clamp((w - d) / 260, 0, 1) * (1.06 - 0.2 * u); for (const [ax, ay] of ANVILS) { const s = x - ax; if (s > 60 && s < 1250 && Math.abs(y - ay) < 390 - s * 0.14) f *= 0.08 + 0.5 * clamp((s - 700) / 550, 0, 1); } return f * this.k; }
  tick(dt) {
    const Ru = this.R, g = Ru.g, P = g.player, p = this.phase, was = this.p; this.p = p; const [px, py] = Ru.loc(P.pos), near = py > 900 || px > 1500, live = this.stop === null, dn = live ? 0 : Ru.ck - this.stop;
    // the bellows
    const want = !live ? Math.max(0.1, 0.62 - dn * 0.3) : p < FULL ? lerp(0.3, 1, ease(p / FULL)) : p < BLOW ? 1 : p < END ? lerp(1, 0.3, ease((p - BLOW) / (END - BLOW))) : 0.3; this.up += (want - this.up) * Math.min(1, dt * 12); this.skin.scale.y = this.up; this.top.position.y = BEL.z + 34 + BEL.up * 0.06 * this.up; this.top.rotation.z = -Math.atan(BEL.up * 0.94 * this.up / BEL.l);
    this.k = live && p > BLOW && p < END + 0.4 ? clamp((p - BLOW) / 0.22, 0, 1) * clamp((END + 0.4 - p) / 0.5, 0, 1) : 0;
    if (near && live) {
      if (was < 0.4 && p >= 0.4 && was >= 0) Ru.loud('S_BellowsIn', this.B.position, 1, rnd(0.95, 1.05)); if (was < WARN && p >= WARN) Ru.loud('S_Groan1', this.B.position, 0.7, 1.5); if (was < BLOW && p >= BLOW) { Ru.loud('S_BellowsOut', Ru.abs(-3400, FORGE[1], 400), 1.5, rnd(0.95, 1.05)); Ru.loud('S_ForgeRoar', Ru.abs(...FORGE, 700), 1.2, 1); }
      // it is about to: dust and cinders are drawn in at the nozzle
      if (p > WARN && p < BLOW && Math.random() < dt * 26) { const a = Ru.abs(-3700 + rnd(200, 800), FORGE[1] + rnd(-420, 420), rnd(60, 620)), b = Ru.abs(-3760, FORGE[1], 350); g.fx.add({ pos: a, vel: b.sub(a).multiplyScalar(2.2), life: 0.4, size0: 34, size1: 10, c0: [0.8, 0.8, 0.84, 0.5], c1: [0.8, 0.8, 0.84, 0.1], tex: 'FX_Puff' }); }
    }
    for (const m of this.W) { m.visible = near && this.k > 0.02; m.material.uniforms.uK.value = this.k; }
    if (this.k > 0 && near) { if ((this.bT -= dt) <= 0) { this.bT = 0.03; for (let i = 0; i < 2; i++) { const y = FORGE[1] + rnd(-1200, 1200), q = Ru.abs(-3500 + rnd(0, 5000), y, rnd(20, 700)); g.fx.add({ pos: q, vel: V3(rnd(1900, 2700), rnd(-60, 160), rnd(-80, 80)), life: rnd(0.5, 0.9), size0: rnd(14, 30), size1: 10, c0: [1, 0.72, 0.3, 1], c1: [1, 0.4, 0.1, 0.6], tex: 'FX_Puff', glow: 1 }); } } }
    // the fire
    const f = live ? 0.66 + 0.06 * Math.sin(Ru.t * 1.7) + 0.5 * this.k : Math.max(0, 0.7 - dn * 0.32); this.fk += (f - this.fk) * Math.min(1, dt * 7); for (const [i, m] of this.F.entries()) { m.visible = near && this.fk > 0.03; m.material.uniforms.uK.value = Math.min(1.2, this.fk * (1 + 0.06 * i)); m.material.uniforms.uBlow.value = 60 + 460 * this.k; } if (!live) { const c = dn > 1.9; this.bed[0].H.visible = !c; this.bed[1].H.visible = c; this.bed[0].b.material.uniforms.uGlow.value = 1.1 * clamp(1.4 - dn * 0.7, 0.1, 1); }
    if (near && this.fk > 0.1 && (this.cT -= dt) <= 0) { this.cT = 0.12; for (const e of [-1, 1]) g.fx.glowAt(Ru.abs(FORGE[0] + e * 560, FORGE[1] + rnd(-300, 300), 700), [1, 0.46, 0.14], (1500 + 900 * this.k) * this.fk, 0.2); }
    // on you: along the floor, or off your feet
    if (!P.dead && this.k > 0) { const F = this.force(px, py); if (F > 0.02 && P.pos.y - 90 < 900) { const hold = P.grounded ? 560 : 260; g.phys.moveCapsule(P.pos, V3(hold * F, 0, 0), dt, 42, 90, { stepHeight: 64, wasGrounded: P.grounded }); if (!P.grounded) P.vel.x += 900 * F * dt; } }
    if (!P.dead && live && this.fk > 0.3 && Math.abs(py - FORGE[1]) < FG.r + 40 && Math.abs(px - FORGE[0]) < FG.d / 2 + 90 + 260 * this.k && P.pos.y - 90 < 1500 && (this.fT || 0) < Ru.t) { this.fT = Ru.t + 0.5; P.receiveDamage(Ru.dmg(0.8), null, false, 0, 0, false, 'The forge'); const s = px < FORGE[0] ? -1 : 1; P.applyKnockback(V3(s * 760, 260, 0)); Ru.loud('S_IronHiss', P.pos, 0.8, 1); }
  }
  // ---- the host: it takes the horde with it, the light ones off their feet, and into the fire
  run(dt) {
    if (this.k <= 0) return; const Ru = this.R, g = Ru.g; for (const E of g.enemies) { if (E.dead || E.remote || E.isBoss || E.burrowed || E.anchored || E.heldT > g.time) continue; const [x, y] = Ru.loc(E.pos), F = this.force(x, y); if (F < 0.05) continue; const heavy = E.elite || E.bodyScale > 1.35, fly = E.ai === 'Flyer', v = (heavy ? 520 : fly ? 1250 : 980) * F;
      if (x > FORGE[0] - FG.d / 2 - 120 && Math.abs(y - FORGE[1]) < FG.r - 20) { Ru.smash(E, heavy ? 1.2 : 2, V3(1, 0.4, 0)); Ru.cue('forge', [Math.round(E.pos.z - Ru.A.c[1])]); if (!E.dead) E.applyKnock(V3(-500, 300, 0)); continue; }
      if (fly) { E.pos.x += v * dt; continue; } if (!heavy && E.grounded && F > 0.4 && (E.gustT || 0) < Ru.t) { E.gustT = Ru.t + rnd(0.5, 1); E.launch(V3(rnd(760, 1080), rnd(240, 420), (FORGE[1] - y) * 0.16 + rnd(-120, 120))); continue; } if (E.grounded) { const q = E.pos.clone(); q.x += v * dt + 30; if (Ru.D.openAt(q.x, q.z)) E.pos.x += v * dt; } }
  }
  fed(a) { const Ru = this.R, g = Ru.g, p = Ru.abs(FORGE[0] - 420, +a[0] || FORGE[1], 260); if (p.distanceTo(g.player.pos) > 7000) return; g.fx.flash(p, [1, 0.55, 0.16], 420, 0.2, false); for (let i = 0; i < 6; i++) g.fx.add({ pos: p.clone().add(V3(rnd(-40, 80), rnd(-140, 160), rnd(-90, 90))), vel: V3(rnd(-420, 60), rnd(160, 520), rnd(-160, 160)), drag: 1, life: rnd(0.4, 0.8), size0: 130, size1: 40, c0: [1, 0.72, 0.26, 1], c1: [1, 0.3, 0.06, 1], fadeOut: 0.3, tex: 'FX_Flame', glow: 1 }); if ((this.fs || 0) < Ru.t) { this.fs = Ru.t + 0.14; Ru.loud('S_ForgeFed', p, 0.8, rnd(0.9, 1.2)); } }
}
