// (NOTES 490) The cages of Copperdeep's great shaft. Four of them go up and down it on ropes over the four wheels, and the horde rides in them: a bell
// rings and a lamp comes on where the next will land, it comes up over the kerb with eight or nine of them behind the bars, the gate drops, and they
// leap out. On its crown is the brake, red and lit, which is all that holds it to the rope: shoot that, at any moment there is something of it to be
// seen, and it goes back down with everybody in it.
//
// The host fills them and says what each does next (up, open, back, fall); everyone moves them by the same clock.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { R } from './mapkit.js';
import * as X from './props_shaft.js';
import { B } from './ch4_mine.js';

const { LAND, CR, CW, CH, SR, HF, BRAKE } = X, RAD = Math.PI / 180, LOW = -2400, UP = 4.1, STAY = 2.3, BACK = 2.2, REST = 7, HOP = 0.62, DUST = [0.6, 0.5, 0.42];
export class Cages {
  constructor(Ru) {
    this.R = Ru; this.next = 1.2; this.last = -1; this.spin = 0;
    this.C = LAND.map((d, i) => {
      const a = d * RAD, H = new THREE.Group(); H.position.copy(Ru.abs(B.x + Math.cos(a) * CR, B.y + Math.sin(a) * CR, LOW)); H.quaternion.copy(R(0, d + 90, 0).quat3()); Ru.root.add(H);
      Ru.piece(X.cageBody(), H); const gate = new THREE.Group(); gate.position.set(0, 6, -CW); H.add(gate); Ru.piece(X.cageGate(), gate); const K = new THREE.Group(); K.position.y = BRAKE.z; H.add(K); const Q = X.brake(); Ru.piece(Q[0], K); const lamp = Ru.piece(Q[1], K, 0, 0, 0, 0, 1, 1);
      const W = new THREE.Group(); W.position.copy(Ru.abs(B.x + Math.cos(a) * CR, B.y + Math.sin(a) * CR, HF.wheel)); W.quaternion.copy(R(0, d + 90, 0).quat3()); Ru.root.add(W); const wheel = Ru.piece(X.sheave(), W); const rope = Ru.piece(X.rope(), W);
      const T = Ru.target({ x: B.x + Math.cos(a) * CR, y: B.y + Math.sin(a) * CR, r: 185, h: 330, hp: 3, col: [1, 0.6, 0.3] }); T.cage = i;
      const [bx, by] = [B.x + Math.cos(a + 17.5 * RAD) * (SR + 300), B.y + Math.sin(a + 17.5 * RAD) * (SR + 300)];
      return { i, d, a, H, gate, K, lamp, wheel, rope, T, st: 'down', t: rnd(0, 3), z: LOW, v: 0, in: [], bell: Ru.abs(bx, by, 330), base: Ru.abs(B.x + Math.cos(a) * CR, B.y + Math.sin(a) * CR, 0), out: V3(Math.cos(a), 0, Math.sin(a)), side: V3(-Math.sin(a), 0, Math.cos(a)) };
    });
  }
  off() { for (const E of this.R.g.enemies) if (E.cg) { E.cg = null; E.heldT = 0; } }

  // ================================================================ what everyone is told
  go([i, st]) {
    const c = this.C[i | 0], Ru = this.R; if (!c) return; c.st = st; c.t = 0; c.z0 = c.z; c.v0 = 0;
    if (st === 'up') { c.z = LOW; Ru.loud('S_CageBell', c.bell, 1.2, 1); Ru.loud('S_Winder', c.base, 0.9, 1); }
    else if (st === 'open') { Ru.loud('S_CageGate', c.base, 1.1, rnd(0.95, 1.05)); Ru.g.shakeAt(c.base, 500); }
    else if (st === 'fall') { Ru.loud('S_CageSnap', c.K.getWorldPosition(V3()), 1.4, 1); Ru.g.shakeAt(c.base, 900); c.boom = false; const p = c.K.getWorldPosition(V3()); Ru.g.fx.flash(p, [1, 0.7, 0.3], 520, 0.14, true); Ru.chips(p, 12, [[0.76, 0.23, 0.15], [0.85, 0.64, 0.24], [0.4, 0.4, 0.45]], 760, 34); }
  }
  hit(T, at) { this.C[T.cage].jolt = 1; this.R.g.fx.sparks(at, V3(0, 1, 0), [1, 0.75, 0.35], 6); }
  broke(T) { const c = this.C[T.cage]; if (this.R.host && (c.st === 'up' || c.st === 'open')) this.R.cue('cage', [c.i, 'fall']); }

  // ================================================================ the host
  // fill one and send it up
  send(c, n) {
    const Ru = this.R, slots = []; for (let k = 0; k < 9; k++) slots.push([(k % 3 - 1) * 185 + rnd(-26, 26), (Math.floor(k / 3) - 1) * 185 + rnd(-26, 26)]); slots.sort(() => Math.random() - 0.5);
    c.in = []; Ru.set(c.T, 0); Ru.cue('cage', [c.i, 'up']);
    Ru.burst(Math.min(9, n), c.base, { rate: 60, emerge: 0.01, where: () => c.base.clone().setY(c.base.y + LOW + 100), each: (E) => {
      if (E.ai === 'Flyer' || E.anchored || E.isBoss || E.radius > 120 || !slots.length || (c.st !== 'up' && c.st !== 'open')) { const p = Ru.g.pickSpawn(false); if (p) { E.pos.copy(p); E.pos.y += E.half + 6; E.emerge = E.emergeDur = 0.5; } return; }
      const [u, v] = slots.pop(); E.emerge = 0; E.cg = { c, u, v, w: rnd(-0.6, 0.6), at: rnd(0.3, 1.15) }; E.heldT = Ru.g.time + 0.5; c.in.push(E); this.hold(E); } });
  }
  hold(E) { const q = E.cg, c = q.c; E.heldT = this.R.g.time + 0.25; E.grounded = false; E.vel.set(0, 0, 0); E.pos.copy(c.base).addScaledVector(c.out, -q.v).addScaledVector(c.side, q.u); E.pos.y = c.base.y + c.z + E.half + 2; E.yaw = Math.atan2(c.out.x, c.out.z) + q.w; }
  run(dt, on) {
    const Ru = this.R, g = Ru.g;
    for (const c of this.C) {
      c.in = c.in.filter((E) => !E.dead && !E.remove && E.cg);
      for (const E of c.in) {
        const q = E.cg; if (q.hop) { /* over the kerb and down */ q.hop.t += dt; const k = clamp(q.hop.t / HOP, 0, 1), y = q.hop.to.y + E.half + 2; E.heldT = g.time + 0.2; E.pos.set(q.hop.from.x + (q.hop.to.x - q.hop.from.x) * k, q.hop.from.y + (y - q.hop.from.y) * k + 4 * q.hop.h * k * (1 - k), q.hop.from.z + (q.hop.to.z - q.hop.from.z) * k); if (k >= 1) { E.cg = null; E.heldT = 0; E.grounded = true; if (Math.random() < 0.5) g.fx.dust(q.hop.to.clone().setY(q.hop.to.y + 10), DUST, 60); } continue; }
        this.hold(E); if (c.st === 'open' && c.t > q.at) { const to = c.base.clone().addScaledVector(c.out, rnd(740, 1180)).addScaledVector(c.side, q.u * 1.7 + rnd(-160, 160)); q.hop = { t: 0, h: rnd(150, 290), from: E.pos.clone(), to }; if (Math.random() < 0.3) Ru.loud('S_Snarl', E.pos, 0.6, rnd(0.8, 1.2)); }
      }
      if (c.st === 'up' && c.t >= UP) Ru.cue('cage', [c.i, 'open']);
      else if (c.st === 'open' && c.t > STAY) { Ru.set(c.T, 1); Ru.cue('cage', [c.i, 'back']); }
      else if (c.st === 'fall' && c.t > 0.85 && c.in.length) { for (const E of c.in) { if (E.cg && E.cg.hop) continue; E.cg = null; E.heldT = 0; Ru.smash(E, 40, V3(0, 1, 0)); } c.in = c.in.filter((E) => E.cg); }
      else if ((c.st === 'back' && c.t > BACK) || (c.st === 'fall' && c.t > REST)) { c.st = 'down'; c.t = 0; }
    }
    if (!on) return; if ((this.next -= dt) > 0) return; const L = this.C.filter((c) => c.st === 'down' && c.i !== this.last && c.t > 0.6); if (!L.length) return;
    const room = g.outMax - g.spawned; if (room < 3) return; const c = L[Math.floor(Math.random() * L.length)]; this.last = c.i; this.next = rnd(3.6, 5); this.send(c, Math.max(6, Ru.auto(9)));
  }

  // ================================================================ everyone
  frame(dt, free) {
    const Ru = this.R, g = Ru.g; let go = 0;
    for (const c of this.C) {
      c.t += dt; const z = c.z; if (c.st === 'up') c.z = LOW * (1 - clamp(c.t / UP, 0, 1)) ** 1.55; else if (c.st === 'open') c.z = -10 * Math.exp(-c.t * 7) * Math.sin(c.t * 24); else if (c.st === 'back') c.z = (LOW - 200) * ease(clamp(c.t / BACK, 0, 1)); else if (c.st === 'fall') { c.z = Math.max(-4000, (c.z0 || 0) - 2100 * c.t * c.t); if (!c.boom && c.t > 1.15) { c.boom = true; Ru.loud('S_CageCrash', c.base.clone().setY(c.base.y - 900), 1.5, rnd(0.94, 1.06)); g.shakeAt(c.base, 900); if (g.player.pos.distanceTo(c.base) < 7000) for (let k = 0; k < 12; k++) g.fx.add({ pos: c.base.clone().add(V3(rnd(-300, 300), rnd(-500, -80), rnd(-300, 300))), vel: V3(rnd(-120, 120), rnd(520, 1250), rnd(-120, 120)), gravity: 120, drag: 0.8, life: rnd(1.2, 2.2), size0: rnd(160, 260), size1: rnd(420, 640), c0: [0.62, 0.53, 0.46, 0.55], c1: [0.42, 0.37, 0.34, 0], fadeIn: 0.08, tex: 'FX_Puff' }); } }
      const v = dt > 0 ? (c.z - z) / dt : 0; if (c.st !== 'fall') go += Math.abs(v); c.H.position.y = c.base.y + c.z; c.H.visible = c.z > -3900 && c.st !== 'down'; const live = (c.st === 'up' || c.st === 'open') && c.T.st === 0;
      /* its gate, its brake, the wheel over it and the rope between */ const o = c.st === 'open' ? ease(clamp((c.t - 0.06) / 0.26, 0, 1)) : c.st === 'back' ? 1 - ease(clamp(c.t / 0.5, 0, 1)) : c.st === 'fall' ? (c.gt || 0) : 0; if (c.st !== 'fall') c.gt = o; c.gate.rotation.x = -o * 1.62;
      c.jolt = Math.max(0, (c.jolt || 0) - dt * 5); c.K.scale.setScalar(1 + 0.1 * c.jolt); const sway = c.st === 'up' ? 0.012 * Math.sin(c.t * 5) : 0; c.H.rotation.z = sway; c.lamp.material.uniforms.uGlow.value = live ? 1.1 + 0.5 * Math.sin(Ru.t * 9) : 0.15;
      c.wheel.rotation.x += v * dt / HF.wr; { const top = c.st === 'fall' ? Math.min(0, -340 - 200 * Math.sin(c.t * 14) * Math.exp(-c.t * 3)) : c.st === 'down' ? -3600 : c.z + BRAKE.z + 360 - HF.wheel; c.rope.position.set(0, top, HF.wr - 8); c.rope.scale.set(20, Math.max(1, -top), 20); }
      c.T.pos.set(c.base.x, c.base.y + c.z + BRAKE.z + 150, c.base.z); c.T.shut = !live || c.z < -1250;
      /* somebody is coming: the lamp and the bell */ if (c.st === 'up') { if (Math.random() < dt * 30) g.fx.glowAt(c.bell, [1, 0.62, 0.24], 230 + 90 * Math.sin(Ru.t * 12), 0.1); if (Math.floor(c.t / 0.62) !== Math.floor((c.t - dt) / 0.62) && c.t < 2.4) Ru.loud('S_CageBell', c.bell, 0.8, 1); if (c.z > -700 && Math.random() < dt * 14) g.fx.dust(c.base.clone().add(V3(rnd(-330, 330), rnd(-60, 20), rnd(-330, 330))), DUST, 70); }
    }
    this.speed = free ? 2600 : go; this.spin += this.speed * dt / 400;
  }
  state() { return this.C.map((c) => c.st + ':' + Math.round(c.t * 10)).join(','); }
  put(s) { String(s).split(',').forEach((q, i) => { const c = this.C[i], [st, t] = q.split(':'); if (c && st) { c.st = st; c.t = (+t || 0) / 10; c.z0 = 0; c.boom = true; } }); }
}
