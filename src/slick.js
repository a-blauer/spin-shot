// (NOTES 475) The paint shop. Pails go round overhead on a chain, brim full. Shoot one, and it tips over whatever is under it. And some of the horde have
// a pot on their heads: put one of those down and it goes over the rest. Whatever has paint on it goes sliding, round and round, and can do nothing till
// it has got its feet under it again; and it is that colour. You go faster on it. It dries.
//
// The chain goes by the level's clock. The host says which pail is tipped and who of the horde has a pot, and slides them; everyone paints.
import * as THREE from 'three';
import { ease } from './rules.js';
import { V3, rnd, clamp } from './rules_journey.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { splash } from './hotfx.js';
import { LOOP, onLoop } from './ch3_cinder.js';
import * as A from './props_paint.js';

const N = 18, SPEED = 230, CAP = 26, WET = 15, PAILR = 760, POTR = 430, SLIDE = 2.7, RGB = A.PNT.map((h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3(1, 1, 1), _e = new THREE.Euler();
const inst = (Ru, pair, cap) => { const m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(pair[0], pair[1])], toonMaterial({ vcol: true, double: true, instanced: true }), cap); m.count = 0; m.frustumCulled = false; m.geometry.userData.keep = true; Ru.root.add(m); return m; };
// what comes out of a pail when it goes over: a fat head, a tail that thins and wobbles, and what has come off it on the way
const gobGeo = (k) => {
  const P = [], N = [], I = [], blob = (cx, cz, R, n = 14, m = 10, f = () => 1) => { const b = P.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, [y, r] = R(j / m), q = r * f(a, j / m), k = Math.cos(a - 0.7) * 0.5 + 0.5, v = 0.7 + 0.36 * k * Math.min(1, 0.55 + j / m) + (k > 0.9 && j > 2 && j < m * 0.62 ? 0.55 : 0); P.push(cx + Math.cos(a) * q, y, cz + Math.sin(a) * q); N.push(v, v, v); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = b + j * n + i, c = b + j * n + (i + 1) % n; I.push(a, a + n, c, c, a + n, c + n); } };
  blob(0, 0, (t) => { const u = t / 0.34; return [t < 0.34 ? -1 + (1 - Math.cos(Math.PI / 2 * u)) : 0 + (t - 0.34) / 0.66 * 2.3, t < 0.34 ? Math.sin(Math.PI / 2 * u) : (1 - (t - 0.34) / 0.66) ** 1.15 * (0.9 + 0.1 * Math.cos(t * 24 + k))]; }, 22, 26, (a, t) => 1 + 0.09 * Math.sin(a * 2 + k * 2 + t * 5) + 0.05 * Math.sin(a * 5 - t * 9));
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, d = 0.5 + 0.4 * ((i * 0.618 + k * 0.3) % 1), y = 0.5 + i * 0.36, r = 0.25 - i * 0.02; blob(Math.cos(a) * d, Math.sin(a) * d, (t) => [y - r * 1.4 * Math.cos(Math.PI * t), r * Math.sin(Math.PI * t)], 10, 8); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(I); G.computeVertexNormals(); return G; };
export class Slick {
  constructor(Ru) {
    this.R = Ru; this.S = []; this.fall = []; this.pots = new Map(); this.who = new Map(); this.on = false; this.seed = 1;
    this.full = [0, 1, 2, 3, 4].map((k) => inst(Ru, A.pailHung(k), 5)); this.dry = [0, 1, 2, 3, 4].map((k) => inst(Ru, A.pailDry(k), 5)); this.tr = inst(Ru, A.trolley(), N); this.pt = [0, 1, 2, 3, 4].map((k) => inst(Ru, A.potLet(k), 26));
    this.pool = Array.from({ length: CAP }, () => { const m = splash(); Ru.root.add(m); return m; }); this.gob = [0, 1, 2].map((k) => { const m = new THREE.Mesh(gobGeo(k), toonMaterial({ glow: 0.12, vcol: true })); m.visible = false; m.userData.noShadow = true; Ru.root.add(m); return m; });
    // the rail, and what it hangs by. up: how far it has been got out of the way (null: it has not)
    { const G = (this.rail = new THREE.Group()), { x, r, y, z } = LOOP; G.position.copy(Ru.abs(0, 0, 0)); Ru.root.add(G); for (const e of [-1, 1]) { for (let i = 0; i < 4; i++) Ru.piece(A.chainRail(2 * y / 4), G, x + e * r, -y + (i + 0.5) * y / 2, z, 90); Ru.piece(A.chainBend(r, 0, Math.PI), G, x, e * y, z, e > 0 ? 0 : 180); } for (const s of [0.02, 0.1, 0.18, 0.26, 0.34, 0.43, 0.52, 0.6, 0.68, 0.76, 0.84, 0.93]) { const [u, v] = onLoop(s * LOOP.L); Ru.piece(A.hanger(6880 - z - 30), G, u, v, z + 40, 0); } this.up = null; }
    this.P = Array.from({ length: N }, (_, i) => { const T = Ru.target({ x: 0, y: 0, r: 250, h: 560, hp: 1.4, bulk: true, col: [1, 1, 1] }); T.pail = { i, T, c: (i * 2 + Math.floor(i / 5)) % 5, tip: -1, sw: 0, sv: 0, p: V3() }; return T.pail; });
  }
  off() { for (const m of [...this.full, ...this.dry, ...this.pt, this.tr]) { m.removeFromParent(); m.material.dispose(); m.dispose(); } for (const m of this.pool) m.material.dispose(); for (const m of this.gob) { m.geometry.dispose(); m.material.dispose(); } for (const E of this.R.g.enemies) if (E.slip) { E.slip = null; E.heldT = 0; } }
  col(c) { return RGB[c % 5]; }
  // ---- a splash on the floor: at p, r across, colour c. The horde that is in it goes sliding (the host)
  splat(p, r, c, quiet) {
    const Ru = this.R, g = Ru.g, k = this.S.length >= CAP ? this.S.shift() : null, m = k ? k.m : this.pool.find((q) => !q.visible); if (!m) return; const y = Ru.T_.H(p.x, p.z), u = m.material.uniforms; m.visible = true; m.position.set(p.x, y + 6 + (this.seed % 7) * 0.7, p.z); m.scale.set(r, r, 1); m.rotation.z = this.seed * 1.7; u.uC.value.setRGB(...this.col(c)); u.uSeed.value = (this.seed = (this.seed % 97) + 1) * 0.73; u.uK.value = 0; u.uDry.value = 0; this.S.push({ m, x: p.x, z: p.z, y, r: r * 0.86, c, t: 0 });
    const C = this.col(c), far = g.player.pos.distanceTo(p) > 6500; if (!far) { for (let i = 0; i < (r > 600 ? 26 : 12); i++) { const a = Math.random() * 6.283, v = rnd(0.3, 1) * r * 1.6; g.fx.add({ pos: V3(p.x, y + 30, p.z), vel: V3(Math.cos(a) * v, rnd(220, 640), Math.sin(a) * v), gravity: 1500, life: rnd(0.45, 0.85), size0: rnd(24, 60), size1: 16, c0: [...C, 1], c1: [...C, 1], fadeOut: 0.1, tex: 'FX_Puff' }); } if (!quiet) Ru.loud('S_PaintSplat', p, r > 600 ? 1.2 : 0.8, r > 600 ? rnd(0.84, 0.96) : rnd(1.1, 1.35)); }
    for (const E of g.enemies) { if (E.dead || E.isBoss || E.ai === 'Flyer' || E.burrowed) continue; if (Math.hypot(E.pos.x - p.x, E.pos.z - p.z) < r * 0.9 + E.radius * 0.5 && Math.abs(E.pos.y - E.half - y) < 260) this.take(E, p, c); }
  }
  take(E, p, c) { const Ru = this.R, g = Ru.g; this.who.set(E.id, { E, c, t: 0 }); if (E.remote || E.anchored || E.slip || E.heldT > g.time || (E.slipN || 0) > Ru.t) return; let a = Math.atan2(E.pos.z - p.z, E.pos.x - p.x) + rnd(-0.9, 0.9); const v = rnd(260, 560); E.emerge = 0; E.leaping = false; E.slip = { t: 0, T: rnd(SLIDE * 0.75, SLIDE * 1.2) * (E.elite ? 0.6 : 1), vx: Math.cos(a) * v, vz: Math.sin(a) * v, w: rnd(7, 13) * (Math.random() < 0.5 ? -1 : 1) }; E.heldT = g.time + 0.2; }
  // ---- the host
  run(dt) {
    const Ru = this.R, g = Ru.g; for (const E of g.enemies) {
      const s = E.slip; if (s && !E.remote) { if (E.dead) { E.slip = null; continue; } s.t += dt; if (s.t > s.T) { E.slip = null; E.heldT = 0; E.vel.set(0, 0, 0); E.slipN = Ru.t + 1.6; E.staggerT = 0.5; continue; } const k = 1 - 0.55 * s.t / s.T, x = E.pos.x + s.vx * k * dt, z = E.pos.z + s.vz * k * dt; if (Ru.D.openAt(x, E.pos.z)) E.pos.x = x; else s.vx *= -0.7; if (Ru.D.openAt(E.pos.x, z)) E.pos.z = z; else s.vz *= -0.7; E.pos.y = Ru.T_.H(E.pos.x, E.pos.z) + E.half * 0.86; E.vel.set(0, 0, 0); E.grounded = false; E.yaw += s.w * k * dt; E.heldT = g.time + 0.2; continue; }
      if (!this.S.length || E.dead || E.remote || E.isBoss || E.ai === 'Flyer' || E.slip || !E.grounded || (E.slipN || 0) > Ru.t || (E.slipQ || 0) > Ru.t) continue; E.slipQ = Ru.t + 0.2; for (const q of this.S) if (q.t > 0.4 && q.t < WET - 2 && Math.hypot(E.pos.x - q.x, E.pos.z - q.z) < q.r * 0.9) { if (Math.random() < 0.4) { this.take(E, V3(q.x + rnd(-200, 200), 0, q.z + rnd(-200, 200)), q.c); Ru.cue('slip', [E.id, q.c]); } break; } }
  }
  give(E) { const c = Math.floor(Math.random() * 5); this.R.cue('pot', [E.id, c]); }
  // it has gone down with its pot on: over goes the pot (every screen)
  fell(E) { const q = this.pots.get(E.id); if (!q) return; this.pots.delete(E.id); this.splat(E.pos, POTR, q.c); }
  tipped(T, live) { const q = T.pail; if (T.st === 1) { q.tip = live ? 0 : 9; q.at = this.R.t; if (live) { q.sv += rnd(3, 5) * (Math.random() < 0.5 ? -1 : 1); this.R.loud('S_PailTip', q.p, 1, rnd(0.94, 1.06)); } } else q.tip = -1; }
  hit(T) { const q = T.pail; q.sv += rnd(-2.4, 2.4); this.R.loud('S_Clank', q.p, 0.5, rnd(1.3, 1.7)); }
  tick(dt) {
    const Ru = this.R, g = Ru.g, P = g.player, [px, py] = Ru.loc(P.pos), up = this.up, gone = up !== null && up >= 4.2, lift = up === null ? 0 : 4400 * ease(clamp((up - 1.9) / 2.2, 0, 1)) ** 1.4, near = !gone && (px > -2400 || py > 3000), n = [0, 0, 0, 0, 0], d = [0, 0, 0, 0, 0]; let nt = 0;   /* they go up with their rail */
    for (const q of this.P) {
      const s = q.i * LOOP.L / N + SPEED * Ru.ck, [x, y, yaw] = onLoop(s), w = Ru.abs(x, y, LOOP.z - 260), T = q.T; q.p.copy(w); T.pos.set(w.x, w.y - 560, w.z); T.shut = !near || up !== null; w.y += lift; q.sv += (-q.sw * 26 - q.sv * 1.5) * dt; q.sw += q.sv * dt; if (q.tip >= 0) { const was = q.tip; q.tip += dt; if (was < 0.32 && q.tip >= 0.32 && was < 5) this.pour(q); if (Ru.host && up === null && Ru.t - q.at > 26) Ru.set(T, 0); }
      if (!near) continue; const over = q.tip < 0 ? 0 : q.tip < 0.34 ? ease(q.tip / 0.34) : q.tip < 1.3 ? 1 : Math.max(0, 1 - (q.tip - 1.3) / 0.8), t = Math.PI - yaw * Math.PI / 180; _q.setFromEuler(_e.set(0, t, q.sw * 0.5, 'YXZ')); _m.compose(w, _q, _s.set(1, 1, 1)); this.tr.setMatrixAt(nt++, _m);
      // tipping, it turns about the ears of its bail, 410 down
      _q.setFromEuler(_e.set(over * 2.5, t, q.sw, 'YXZ')); const M = q.tip >= 0.3 ? this.dry[q.c] : this.full[q.c], C = q.tip >= 0.3 ? d : n; _p.set(0, -408, 0).applyEuler(_e.set(0, t, q.sw, 'YXZ')).add(w); const o = V3(0, 408, 0).applyQuaternion(_q); _m.compose(_p.add(o), _q, _s); M.setMatrixAt(C[q.c]++, _m);
    }
    const put = (m, k) => { m.count = k; m.visible = k > 0; if (k) m.instanceMatrix.needsUpdate = true; }; put(this.tr, nt); for (let i = 0; i < 5; i++) { put(this.full[i], n[i]); put(this.dry[i], d[i]); }
    // the pots on their heads
    { const k = [0, 0, 0, 0, 0]; for (const [id, q] of this.pots) { const E = q.E && !q.E.remove ? q.E : (q.E = g.enemies.find((e) => e.id === id)); if (!E || E.dead) { if (!E && (q.n = (q.n || 0) + 1) > 200) this.pots.delete(id); continue; } if (k[q.c] >= 26 || !E.puppet) continue; const y = E.pos.y - E.half + (E.puppet.heightCm || E.half * 2) * 0.97, s = (0.8 + 0.34 * (E.bodyScale || 1)) * Math.min(1, Math.max(0.01, 1 - (E.emerge > 0 ? E.emerge : 0))); _q.setFromEuler(_e.set(0.1 * Math.sin(Ru.t * 7 + id), E.puppet.yaw3 || 0, 0.12 * Math.sin(Ru.t * 9 + id * 2), 'YXZ')); _m.compose(_p.set(E.pos.x, y - 26 * s, E.pos.z), _q, _s.set(s, s, s)); this.pt[q.c].setMatrixAt(k[q.c]++, _m); } for (let i = 0; i < 5; i++) put(this.pt[i], k[i]); }
    // what is on its way down
    this.fall = this.fall.filter((f) => { f.v += 1900 * dt; f.p.y -= f.v * dt; f.t += dt; const m = f.m, y = Ru.T_.H(f.p.x, f.p.z); if (m) { m.position.copy(f.p); const l = 1 + f.v / 900; m.scale.set(165 / Math.sqrt(l), 120 * l, 165 / Math.sqrt(l)); m.rotation.y += dt * 1.6; } if (f.p.y > y + 40) return true; if (m) m.visible = false; this.splat(V3(f.p.x, y, f.p.z), PAILR, f.c); return false; });
    // what is on the floor
    this.on = false; this.S = this.S.filter((q) => { q.t += dt; const u = q.m.material.uniforms; u.uK.value = 1 - Math.pow(1 - clamp(q.t / 0.26, 0, 1), 3); u.uDry.value = clamp((q.t - WET + 5) / 5, 0, 1); if (!P.dead && P.grounded && q.t < WET - 1 && Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < q.r) this.on = q; if (q.t < WET) return true; q.m.visible = false; return false; });
    // you skate on it, and it goes up at your heels
    if (this.on && Math.hypot(P.vel.x, P.vel.z) > 200 && (this.kt = (this.kt || 0) - dt) <= 0) { this.kt = 0.05; const C = this.col(this.on.c); g.fx.add({ pos: V3(P.pos.x + rnd(-20, 20), P.pos.y - 84, P.pos.z + rnd(-20, 20)), vel: V3(-P.vel.x * 0.2 + rnd(-80, 80), rnd(120, 260), -P.vel.z * 0.2 + rnd(-80, 80)), gravity: 1200, life: 0.45, size0: 18, size1: 8, c0: [...C, 1], c1: [...C, 1], fadeOut: 0.1, tex: 'FX_Puff' }); if ((this.ks = (this.ks || 0) - 1) <= 0) { this.ks = 7; Ru.loud('S_Squelch', P.pos, 0.4, rnd(0.9, 1.2)); } }
    // and they stay that colour for a while
    for (const [id, q] of this.who) { q.t += dt; const E = q.E; if (E.dead || E.remove || q.t > 14) { if (!E.dead && E.puppet && q.old) E.puppet.setTint(q.old); this.who.delete(id); continue; } if (!E.puppet) continue; if (!q.old) q.old = (E.look && E.look[0] ? E.look[0] : [1, 1, 1]).slice(); const C = this.col(q.c), k = 0.86 * Math.min(1, q.t * 6) * clamp((14 - q.t) / 3, 0, 1); E.puppet.setTint([0, 1, 2].map((i) => q.old[i] * (1 - k) + (0.18 + 1.35 * C[i]) * k)); }
  }
  pour(q) { const m = this.gob.find((o) => !o.visible) || null, C = this.col(q.c), p = q.p.clone(); p.y -= 470; if (m) { m.visible = true; m.material.uniforms.uColor.value.setRGB(...C); m.position.copy(p); } this.fall.push({ m, p, v: 120, c: q.c, t: 0 }); }
}
