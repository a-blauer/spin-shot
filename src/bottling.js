// (NOTES 474) The line, in the bottling hall. Two belts, always moving, and they take whatever stands on them along. On the first go the bottles,
// as tall as a house and as broad as a door: something to get behind, till it is shot, and then it goes off like one. Now and then what comes
// out of the wall is not a bottle but a tray of them. The second runs the other way, under the two presses that stamp the caps; they stamp
// anything. All of it is driven by the engine at the far end, and stops when that does.
//
// Everything here follows from the belts' clock (bk), which is the level's own (rules_brew.js ck) until the engine goes; so it is in the same place
// for everyone. The host says what each place on the belt holds and who of the horde is hit; each machine minds its own player.
import * as THREE from 'three';
import { ease } from './rules.js';
import { V3, rnd, clamp } from './rules_journey.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import * as B from './props_brew.js';
import { BELTA, BELTB, BX, BZ, PRESSX } from './ch3_brew.js';

const VA = 300, VB = 380, GAP = 1150, N = 8, LAP = GAP * N, S = 0.62, BR = B.BOT * S, BH = 1890, TP = 3.2, UP = B.PRESS.up, WARN = 1.75, FALL = 2.12, HIT = 2.24, HOLD = 2.62, GLASSC = [[[0.42, 0.24, 0.11], [0.58, 0.36, 0.16], [0.96, 0.9, 0.78]], [[0.18, 0.4, 0.24], [0.3, 0.55, 0.36], [0.96, 0.9, 0.78]], [[0.5, 0.3, 0.13], [0.64, 0.42, 0.2], [0.96, 0.9, 0.78]]], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3(), UPV = V3(0, 1, 0);
export class Line {
  constructor(Ru) {
    this.R = Ru; this.bk = 0; this.stop = null; this.meT = 0; this.sndT = 0;
    // the slats, which are what is seen to move
    this.sl = [BELTA, BELTB].map((y) => { const m = Ru.piece(B.slats(9000), Ru.root); m.position.copy(Ru.abs(0, y, 14)); return m; });
    // eight places on the first belt. st: 0 a bottle, 1 one that has been shot, 2 a tray of them
    const inst = (make, cap) => [0, 1, 2].map((k) => { const p = make(k), m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(p[0], p[1])], toonMaterial({ vcol: true, double: true, instanced: true }), cap); m.count = 0; m.frustumCulled = false; m.geometry.userData.keep = true; Ru.root.add(m); return m; });
    this.bot = inst(B.bottle, N); this.stp = inst(B.stump, N); this.tr = [0, 1, 2].map((k) => { const m = Ru.piece(B.tray(k), Ru.root); m.visible = false; return m; });
    this.P = Array.from({ length: N }, (_, i) => { const T = Ru.target({ x: 0, y: BELTA, r: BR + 6, h: BH, hp: 1.5, bulk: true, col: [1, 0.95, 0.8] }), d = Ru.g.phys.addDoor(new THREE.Box3(V3(0, -9e4, 0), V3(1, -9e4 + 1, 1))); d.soft = true; Ru.solids.push(d); const q = { i, T, d, x: 0, lap: -1, on: [], j: 0, w: rnd(-0.06, 0.06) }; T.line = q; T.st = i % 4 === 3 ? 1 : 0; return q; });
    // the presses
    this.W = PRESSX.map((x, i) => { const G = new THREE.Group(); G.position.copy(Ru.abs(x, BELTB, UP)); Ru.root.add(G); Ru.piece(B.pressRam(), G); const at = Ru.abs(x, BELTB, 0), d = Ru.g.phys.addDoor(new THREE.Box3(V3(at.x - 490, at.y - 40, at.z - 490), V3(at.x + 490, at.y + 1300, at.z + 490))); d.soft = true; d.enabled = false; Ru.solids.push(d); return { i, x, G, at, d, p: -1, z: UP }; });
  }
  off() { for (const m of [...this.bot, ...this.stp]) { m.removeFromParent(); m.material.dispose(); m.dispose(); } for (const E of this.R.g.enemies) if (E.ride) { E.ride = null; E.heldT = 0; } }
  get run_() { return this.stop === null ? 1 : Math.exp(-(this.R.ck - this.stop) / 0.7); }   // how fast it goes: 1, and to nothing once the engine is gone
  halt() { if (this.stop === null) this.stop = this.R.ck; }
  // where place i is: how many times it has been round, and its x. They come in at +x and go out at -x
  place(i) { const s = i * GAP + VA * this.bk, lap = Math.floor(s / LAP); return [lap, LAP / 2 - (s - lap * LAP)]; }
  // ---- everyone
  tick(dt) {
    const Ru = this.R, g = Ru.g, P = g.player, [px, py] = Ru.loc(P.pos), near = py > -600, go = this.run_; this.bk = this.stop === null ? Ru.ck : this.stop + 0.7 * (1 - Math.exp(-(Ru.ck - this.stop) / 0.7));
    for (const [m, v] of [[this.sl[0], -VA], [this.sl[1], VB]]) { const q = v * this.bk; m.position.x = Ru.A.c[0] + (((q % 720) + 720) % 720) - 360; m.visible = near; }
    const n = [0, 0, 0], k2 = [0, 0, 0]; let tn = 0; for (const m of this.tr) m.visible = false;
    for (const q of this.P) {
      const [lap, x] = this.place(q.i); if (lap !== q.lap) { const first = q.lap < 0; q.lap = lap; q.x = x; if (Ru.host && !first) this.fill(q); } const T = q.T, w = Ru.abs(x, BELTA, BZ + 9), c = (q.i * 5 + ((lap % 3) + 3) * 2) % 3, show = near && Math.abs(x) < BX + 330; q.x = x; q.c = c; q.j = Math.max(0, q.j - dt * 5);
      T.pos.set(w.x, w.y + BH / 2, w.z); T.shut = Math.abs(x) > BX - 40; const e = BR * 0.84, hh = T.st === 0 ? BH : T.st === 1 ? 330 : 0; if (hh && Math.abs(x) < BX + 200) { q.d.box.min.set(w.x - e, w.y - 40, w.z - e); q.d.box.max.set(w.x + e, w.y + hh, w.z + e); q.d.enabled = true; } else q.d.enabled = false;
      if (show && T.st < 2) { const M = T.st ? this.stp[c] : this.bot[c], C = T.st ? k2 : n; _q.setFromAxisAngle(UPV, q.i * 1.9 + lap); if (q.j) _q.multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), 0.05 * q.j * Math.sin(Ru.t * 40))); _m.compose(_p.set(w.x, w.y, w.z), _q, _s.set(S, S, S)); M.setMatrixAt(C[c]++, _m); } else if (show && tn < 3) { const m = this.tr[tn++]; m.visible = true; m.position.set(w.x, w.y, w.z); }
      if (hh) this.shoveMe(w, BR + 34, hh);
    }
    for (const k of [0, 1, 2]) { this.bot[k].count = n[k]; this.stp[k].count = k2[k]; this.bot[k].visible = n[k] > 0; this.stp[k].visible = k2[k] > 0; if (n[k]) this.bot[k].instanceMatrix.needsUpdate = true; if (k2[k]) this.stp[k].instanceMatrix.needsUpdate = true; }
    for (const W of this.W) this.press(W, dt, near);
    // a belt takes you with it
    if (near && !P.dead && P.grounded && P.pos.y - 90 < 160 && go > 0.05) { const v = Math.abs(py - BELTA) < B.BELT ? -VA : Math.abs(py - BELTB) < B.BELT ? VB : 0; if (v && Math.sign(v) * px < BX - 70) P.pos.x += v * go * dt; }
    if (near && go > 0.3 && (this.sndT -= dt) <= 0) { this.sndT = 1.55; for (const y of [BELTA, BELTB]) if (Math.abs(py - y) < 3200) Ru.loud('S_Belt', Ru.abs(clamp(px, -3600, 3600), y, 60), 0.5, y === BELTA ? 1 : 0.9); }
  }
  shoveMe(w, r, h) { const P = this.R.g.player; if (P.dead || P.pos.y - 90 > w.y + h) return; const dx = P.pos.x - w.x, dz = P.pos.z - w.z, d = Math.hypot(dx, dz); if (d < r && d > 0.01) { P.pos.x += dx / d * (r - d); P.pos.z += dz / d * (r - d); } }
  // a press: up, a hiss and a shudder, down, and slowly up again
  press(W, dt, near) {
    const Ru = this.R, g = Ru.g, P = g.player, p = (((this.bk + W.i * TP / 2) % TP) + TP) % TP, was = W.p; W.p = p; let z = UP; if (this.stop !== null && Ru.ck - this.stop > 0.4) { W.z += (UP - W.z) * Math.min(1, dt * 2); W.G.position.y = W.at.y + W.z; W.d.enabled = false; return; }
    if (p >= FALL && p < HIT) z = UP * (1 - ((p - FALL) / (HIT - FALL)) ** 2); else if (p >= HIT && p < HOLD) z = 22 * Math.exp(-(p - HIT) * 9) * Math.abs(Math.sin((p - HIT) * 34)); else if (p >= HOLD) z = UP * ease((p - HOLD) / (TP - HOLD)); else if (p >= WARN) z = UP + 9 * Math.sin(p * 90); W.z = z + 50; W.G.position.y = W.at.y + W.z; W.G.visible = near;
    const inIt = Math.abs(P.pos.x - W.at.x) < 535 && Math.abs(P.pos.z - W.at.z) < 535 && P.pos.y - 90 < 420; W.d.enabled = p >= HIT && p < HOLD + 0.1 && !inIt; if (was < 0 || this.stop !== null) return;
    if (was < WARN && p >= WARN && near) Ru.loud('S_PressHiss', W.at, 0.8, rnd(0.95, 1.05));
    if (was < HIT && p >= HIT) { if (near) { Ru.loud('S_PressHit', W.at, 1.2, rnd(0.94, 1.04)); g.shakeAt(W.at, 330); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.fx.dust(V3(W.at.x + a * 470, W.at.y + 40, W.at.z + b * 470), [0.72, 0.7, 0.66], 110); if (Math.random() < 0.8) Ru.chips(W.at.clone().add(V3(480, 120, 0)), 3, [[0.8, 0.64, 0.26], [0.62, 0.22, 0.16], [0.86, 0.84, 0.76]], 520, 44); }
      if (inIt && !P.dead) { const dz = P.pos.z - W.at.z; if (Ru.bite(W.at, 800, Ru.dmg(1.7), 'The cap press', 0)) P.applyKnockback(V3(120, 380, (Math.sign(dz) || 1) * 980)); }
      if (Ru.host) for (const E of g.enemies) { if (E.dead || E.remote || E.ai === 'Flyer' || E.burrowed || E.pos.y - E.half > W.at.y + 700) continue; const dx = E.pos.x - W.at.x, dz = E.pos.z - W.at.z; if (Math.abs(dx) > 500 + E.radius * 0.5 || Math.abs(dz) > 500 + E.radius * 0.5) continue; Ru.smash(E, 1.3, V3(0, -1, 0)); if (!E.dead && !E.isBoss) E.applyKnock(V3(dx * 0.4, 260, (Math.sign(dz) || 1) * 620)); } }
  }
  // ---- somebody has shot one
  hit(T, at) { const Ru = this.R, q = T.line; q.j = 1; Ru.chips(at, 2, GLASSC[q.c || 0], 260, 9); Ru.loud('S_HitWall', at, 0.55, rnd(1.7, 2.1)); }
  turned(T, live) {
    if (T.st !== 1 || !live) return; const Ru = this.R, g = Ru.g, q = T.line, c = GLASSC[q.c || 0], w = T.pos.clone(); w.y -= BH / 2 - 60; Ru.loud('S_GlassSmash', w, 1.3, rnd(0.85, 1.1)); g.shakeAt(w, 260); for (let i = 0; i < 34; i++) { const a = Math.random() * 6.283, k = c[i % 3], s = rnd(26, 74), v = rnd(260, 900); g.fx.add({ pos: V3(w.x + Math.cos(a) * BR * 0.7, w.y + rnd(80, 1700), w.z + Math.sin(a) * BR * 0.7), vel: V3(Math.cos(a) * v, rnd(120, 700), Math.sin(a) * v), gravity: 1500, life: rnd(0.8, 1.5), size0: s, size1: s * 0.8, rot: Math.random() * 360, rotVel: rnd(-700, 700), groundY: w.y - 60, bounce: 0.25, c0: [k[0], k[1], k[2], 1], fadeOut: 0.25, tex: 'FX_Shard' }); } g.fx.dust(w, [1, 0.95, 0.82], 360); g.fx.dust(w.clone().setY(w.y + 700), [1, 0.93, 0.76], 300);
    for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283; g.fx.add({ pos: w.clone().add(V3(0, rnd(100, 1200), 0)), vel: V3(Math.cos(a) * rnd(160, 620), rnd(80, 620), Math.sin(a) * rnd(160, 620)), gravity: 1300, life: rnd(0.5, 1), size0: rnd(50, 130), size1: 30, rot: Math.random() * 360, c0: i % 3 ? [1, 0.95, 0.82, 0.9] : [0.95, 0.66, 0.24, 0.9], c1: [1, 0.9, 0.7, 0], fadeOut: 0.35, tex: 'FX_Puff' }); }
    if (Ru.host) Ru.each(w, 520, (E, d) => { if (E.ai === 'Flyer' && E.pos.y > w.y + 1500) return; const v = V3(E.pos.x - w.x, 0, E.pos.z - w.z).normalize(); v.y = 0.5; Ru.smash(E, d < 380 ? 0.95 : 0.6, v); if (!E.dead && !E.isBoss) E.applyKnock(V3(v.x * 520, 320, v.z * 520)); });
  }
  // ---- the host: what comes out of the wall next
  fill(q) { const Ru = this.R; if (this.stop !== null) { Ru.set(q.T, 1); return; } const tray = Ru.k === 2 && Ru.crossed() && Ru.on && (q.i + q.lap) % (Ru.cx ? 2 : 3) === 0 && this.P.every((o) => o === q || !o.on.length || o.on.length < 3 || Ru.cx); if (tray) { Ru.set(q.T, 2); this.load(q, Ru.auto(Ru.cx ? 8 : 6)); } else Ru.set(q.T, 0); }
  load(q, n) { const Ru = this.R; Ru.burst(Math.min(9, n), Ru.abs(BX, BELTA, 0), { rate: 60, emerge: 0.01, where: () => Ru.abs(4500, BELTA, 60), each: (E) => { if (E.ai === 'Flyer' || E.anchored) { E.pos.copy(Ru.abs(BX - 300, BELTA, 900)); return; } const i = q.on.length; E.emerge = 0; E.ride = q; q.on.push({ E, ox: -330 + (i % 3) * 330 + rnd(-50, 50), oy: -270 + Math.floor(i / 3) * 270 + rnd(-40, 40), at: rnd(2500, -1800), w: rnd(-0.7, 0.7) }); E.heldT = Ru.g.time + 0.5; E.pos.copy(Ru.abs(q.x, BELTA, 60 + E.half)); } }); }
  run(dt) {
    const Ru = this.R, g = Ru.g, go = this.run_;
    for (const q of this.P) if (q.on.length) q.on = q.on.filter((r) => { const E = r.E; if (E.dead || E.remove) { E.ride = null; return false; } const x = q.x + r.ox; if ((q.x < r.at || E.health < E.maxHealth * 0.55 || q.x < -BX + 500 || (go < 0.3 && this.stop !== null)) && Math.abs(x) < BX - 60) { this.jump(E); return false; } E.heldT = g.time + 0.25; E.grounded = true; E.pos.copy(Ru.abs(x, BELTA + r.oy, BZ + 42 + E.half)); E.yaw = -Math.PI / 2 + r.w; return true; });
    // whoever is standing on a belt, or in the way of a bottle
    if (go > 0.05) for (const E of g.enemies) { if (E.dead || E.remote || E.isBoss || E.ride || E.bub || E.ai === 'Flyer' || E.anchored || E.burrowed) continue; const x = E.pos.x - Ru.A.c[0], y = E.pos.z - Ru.A.c[1], a = Math.abs(y - BELTA) < B.BELT + 20; if (!a && Math.abs(y - BELTB) > B.BELT + 20) continue; if (!E.grounded || E.pos.y - E.half > 180) continue; const v = a ? -VA : VB; if (Math.sign(v) * x < BX - 90) E.pos.x += v * go * dt; if (a) for (const q of this.P) { if (q.T.st > 1 || Math.abs(q.x - x) > 420) continue; const w = q.T.pos, dx = E.pos.x - w.x, dz = E.pos.z - w.z, d = Math.hypot(dx, dz) || 1, m = BR + E.radius * 0.8; if (d < m) { E.pos.x += dx / d * (m - d) * 0.5; E.pos.z += dz / d * (m - d) * 0.5; } } }
  }
  jump(E) { const Ru = this.R, Ps = Ru.players(), p = Ps.length ? Ps[Math.floor(Math.random() * Ps.length)] : null; E.ride = null; E.heldT = 0; let s = Math.random() < 0.5 ? 1 : -1; if (p) { const y = Ru.loc(p)[1] - BELTA; if (Math.abs(y) > 300) s = Math.sign(y); } E.grounded = false; E.launch(V3(rnd(-260, 160), rnd(560, 760), s * rnd(620, 860))); E.yaw = s > 0 ? 0 : Math.PI; E.over = 1; if (Math.random() < 0.4) Ru.loud('S_Snarl', E.pos, 0.6, rnd(0.8, 1.2)); }
}
