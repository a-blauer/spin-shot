// (NOTES 490) Copperdeep's powder. Four bays in the walls of the upper gallery, each stopped with three thicknesses of rock; before each stand nine
// kegs, and a cord runs from them to a red box out on the floor. Shoot the box and a spark goes along the cord; shoot the kegs and they go by
// themselves, sooner. Either way the bay goes up, with whatever is climbing out of it, and one thickness of the rock comes down. Then the miners on
// the gallery let the next nine down the chute.
//
// The host says what has been set off and when it goes; everyone plays the same thing from that.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { R } from './mapkit.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import * as P from './props_pit.js';
import { BAYS, FUSES } from './ch4_mine.js';

const { LAY, BW, CHARGE, CHUX, chuteAt, lerp } = P, SPARK = 2.2, FIZZ = 0.95, REST = 3.4, GAP = 0.5, ROLL = 1.5, HOP = 0.55, LOAD = 9 * GAP + ROLL + HOP, REACH = 1250, OUT = 520;
const ROCK = [[0.5, 0.36, 0.29], [0.4, 0.28, 0.23], [0.86, 0.5, 0.26], [0.3, 0.6, 0.52]], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = V3(), _s = V3(1, 1, 1), UP = V3(0, 1, 0), X = V3(1, 0, 0);
export class Powder {
  constructor(Ru) {
    this.R = Ru; const kg = P.keg(); this.K = new THREE.InstancedMesh(PRIM.GEOS[shapeId(kg[0], kg[1])], toonMaterial({ vcol: true, double: true, instanced: true }), 48); this.K.count = 0; this.K.frustumCulled = false; this.K.geometry.userData.keep = true; Ru.root.add(this.K); this.bits = [];
    for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) Ru.soon(() => { const q = P.plugBit(l, i); shapeId(q[0], q[1]); });   // (NOTES 553) the pieces it bursts into: made behind the loading screen, not as it blows
    this.B = BAYS.map((Q, i) => {
      const H = new THREE.Group(); H.position.copy(Ru.abs(Q.x, Q.y, 0)); H.quaternion.copy(R(0, Q.yaw, 0).quat3()); Ru.root.add(H);
      const rock = [0, 1, 2].map((l) => { const [x, y] = Q.at(0, LAY * (l + 0.5)); return { m: Ru.piece(P.plug(l), H), d: Ru.solid(x, y, LAY / 2, BW, P.BH + 60), open: Ru.shut(x, y, BW, LAY / 2, Q.yaw), gone: false }; });
      const [px, py] = Q.plunge, z = Ru.gh(px, py), C = new THREE.Group(); C.position.copy(Ru.abs(px, py, z)); C.quaternion.copy(R(0, Q.yaw, 0).quat3()); Ru.root.add(C); const hand = Ru.piece(P.plungeT(), C, 0, 0, 640), flag = Ru.piece(P.flag(Q.hue), C, 190, 0, 0); flag.rotation.z = 0;
      const T = Ru.target({ x: px, y: py, r: 135, h: 700, hp: 1, col: [1, 0.5, 0.2] }); T.powder = i; const [kx, ky] = Q.at(20, -170), KT = Ru.target({ x: kx, y: ky, r: 330, h: 560, hp: 3, col: [1, 0.5, 0.2] }); KT.powder = i; KT.kegs = true;
      return { i, Q, H, rock, C, hand, flag, box: T, kt: KT, st: 'ready', t: 9, dur: 1, left: 3, at: Ru.abs(...Q.at(0, -OUT), 0), mouth: Ru.abs(...Q.at(0, -60), 500), hiss: 0 };
    });
    this.spark = this.B.map(() => null);
  }
  off() { this.K.removeFromParent(); this.K.material.dispose(); this.K.dispose(); for (const b of this.bits) b.m.removeFromParent(); }

  // ================================================================ what everyone is told
  // the box or the kegs have been hit (st 1), or there is powder again (st 0)
  turned(T, live) {
    const b = this.B[T.powder]; if (T.st === 0) { if (b.st !== 'ready') { b.st = 'ready'; b.t = live ? 0 : 9; if (live) this.R.loud('S_Bell', b.C.position, 0.7, 1.5); } return; }
    if (b.st !== 'ready') return; if (!live) { b.st = 'gone'; b.t = 0; return; } b.st = 'lit'; b.t = 0; b.quick = !!T.kegs; b.dur = b.quick ? FIZZ : SPARK; b.hiss = 0;
    if (!b.quick) { this.R.loud('S_Handle', b.C.position, 1, 0.8); this.R.g.fx.sparks(b.C.position.clone().add(V3(0, 540, 0)), UP, [1, 0.8, 0.4], 8); }
    if (this.R.host) this.R.g.hazards.marker(b.at.clone().setY(8), this.R.dmg(2.1), REACH, b.dur, [1, 0.42, 0.12], 1);
  }
  hit(T, at) { this.R.g.fx.sparks(at, UP, [1, 0.72, 0.3], 5); if (!T.kegs) this.B[T.powder].jolt = 1; }
  // the host's word that it goes: which bay, and which thickness of the rock goes with it (-1: there is none left)
  boom([i, l]) {
    const b = this.B[i | 0], Ru = this.R, g = Ru.g; if (!b) return; b.st = 'gone'; b.t = 0; const near = g.player.pos.distanceTo(b.mouth), c = Math.cos(b.Q.yaw / 57.2958), s = Math.sin(b.Q.yaw / 57.2958);
    Ru.loud('S_PowderBoom', b.mouth, 1.6, rnd(0.92, 1.06)); g.shakeAt(b.mouth, 2100); g.fx.flash(b.mouth, [1, 0.72, 0.34], 1700, 0.22, true);
    const to = (u, v, z) => V3(u * c - v * s, z, u * s + v * c);   // the bay's way about, turned to the world's
    if (near < 9000) {
      for (let k = 0; k < 7; k++) { const p = b.mouth.clone().add(to(rnd(-560, 560), -rnd(60, 620), rnd(-380, 460))); g.fx.explosion(p, rnd(300, 520), [1, 0.62, 0.22], k > 1, false); }
      for (let k = 0; k < 16; k++) g.fx.add({ pos: b.mouth.clone().add(to(rnd(-620, 620), -rnd(0, 300), rnd(-460, 300))), vel: to(rnd(-420, 420), -rnd(500, 1500), rnd(60, 420)), gravity: -70, drag: 1.6, life: rnd(1.6, 3), size0: rnd(260, 420), size1: rnd(620, 980), c0: [0.62, 0.53, 0.46, 0.62], c1: [0.4, 0.35, 0.33, 0], fadeIn: 0.05, tex: 'FX_Puff', rotSpeed: rnd(-0.5, 0.5) });
      Ru.chips(b.mouth.clone().add(to(0, -300, 0)), 26, ROCK, 1300, 46);
    }
    if (l >= 0 && b.rock[l]) this.fall(b, l, true);
    if (Ru.host) { const at = b.at; Ru.each(at, REACH + 80, (E, d) => { if (E.ai === 'Flyer' && E.pos.y > 1500) return; const v = V3(E.pos.x - b.mouth.x, 0, E.pos.z - b.mouth.z).normalize(); v.y = 0.8; Ru.smash(E, lerp(9, 3, clamp(d / REACH, 0, 1)), v); if (!E.dead && !E.anchored) E.applyKnock(V3(v.x * 900, 560, v.z * 900)); }); }
  }
  fall(b, l, live) {
    const q = b.rock[l]; if (q.gone) return; q.gone = true; q.m.visible = false; q.d.enabled = false; q.open(); b.left = Math.min(b.left, 2 - l); if (!live) return;
    for (let i = 0; i < 9; i++) { const A = P.plugAt(l, i), m = this.R.piece(P.plugBit(l, i), b.H, A.x, A.y, A.z); this.bits.push({ m, t: 0, z: A.h * 0.62, v: V3(A.x * rnd(0.7, 1.5) + rnd(-160, 160), rnd(120, 760) + A.z * 0.35, -rnd(420, 1180) - l * 200), w: V3(rnd(-4, 4), rnd(-3, 3), rnd(-4, 4)), down: 0 }); }
  }

  // ================================================================ the host
  run(dt, on) {
    for (const b of this.B) {
      if (b.st === 'lit' && b.t >= b.dur) { const l = 3 - b.left; this.R.cue('boom', [b.i, l < 3 ? l : -1]); for (const T of [b.box, b.kt]) if (T.st !== 1) this.R.set(T, 1); }
      if (b.st === 'gone' && b.t > REST + LOAD && on) for (const T of [b.box, b.kt]) if (T.st !== 0) this.R.set(T, 0);
    }
  }

  // ================================================================ everyone
  keg(p, q) { if (this.n >= 48) return; this.K.setMatrixAt(this.n++, _m.compose(p, q, _s)); }
  frame(dt) {
    const Ru = this.R, g = Ru.g; this.n = 0;
    for (const b of this.B) {
      b.t += dt; const Q = b.Q, turn = -Q.yaw / 57.2958, W = (u, v, z) => { const [x, y] = Q.at(u, v); return _p.copy(Ru.abs(x, y, z)); };
      // the box: its handle, and the flag that is up while there is powder
      { const up = b.st === 'ready' ? clamp(b.t / 0.35, 0, 1) : b.st === 'lit' && b.quick ? 1 : 1 - clamp(b.t / 0.12, 0, 1); b.hand.position.y = 505 + 135 * ease(up) + (b.st === 'lit' && !b.quick ? 6 * Math.sin(b.t * 60) * Math.max(0, 0.3 - b.t) : 0); const f = b.st === 'ready' ? ease(clamp(b.t / 0.5, 0, 1)) : 1 - ease(clamp(b.t / 0.6, 0, 1)); b.flag.rotation.z = (1 - f) * 1.45; b.jolt = Math.max(0, (b.jolt || 0) - dt * 5); b.C.scale.setScalar(1 + 0.05 * b.jolt); }
      // the kegs: standing there; or on their way down the chute, one after the other, and over into their place
      if (b.st === 'ready' || b.st === 'lit') { const sh = b.st === 'lit' ? 1.6 : 0; for (const [u, v, z, a] of CHARGE) { _q.setFromAxisAngle(UP, turn - a / 57.2958); this.keg(W(u + sh * rnd(-2, 2), v + sh * rnd(-2, 2), z), _q); } }
      else if (b.st === 'gone' && b.t > REST) for (let i = 0; i < 9; i++) {
        const t = b.t - REST - i * GAP; if (t < 0) break; const [u, v, z, a] = CHARGE[i], e = Q.e, foot = [-420 * e, 0];
        if (t < ROLL) { const k = (t / ROLL) ** 1.35, [x, y, h] = chuteAt(k); W(foot[0] + e * x, y, h + 62); _q.setFromAxisAngle(UP, turn); _q2.setFromAxisAngle(V3(0, 0, 1), -e * (k * CHUX) / 74); _q.multiply(_q2); _q2.setFromAxisAngle(X, Math.PI / 2); _q.multiply(_q2); this.keg(_p, _q); if (t < dt * 1.5) Ru.loud('S_KegRoll', _p.clone(), 0.55, rnd(0.9, 1.1)); }
        else if (t < ROLL + HOP) { const k = (t - ROLL) / HOP, [x, y, h] = chuteAt(1); W(lerp(foot[0] + e * x, u, k), lerp(y, v, k), lerp(h + 40, z, k) + 330 * k * (1 - k) * 2); _q.setFromAxisAngle(UP, turn - a / 57.2958 * k); _q2.setFromAxisAngle(X, (1 - ease(k)) * Math.PI / 2); _q.multiply(_q2); this.keg(_p, _q); }
        else { _q.setFromAxisAngle(UP, turn - a / 57.2958); this.keg(W(u, v, z), _q); if (t - dt < ROLL + HOP) { Ru.loud('S_Knock', _p.clone(), 0.5, rnd(0.8, 1)); g.fx.dust(_p.clone().setY(_p.y + 10), [0.56, 0.44, 0.36], 60); } }
      }
      // the spark on its way along the cord; or the kegs fizzing by themselves
      if (b.st === 'lit') { const k = clamp(b.t / b.dur, 0, 1); let p; if (b.quick) p = W(rnd(-260, 280), rnd(-250, -120), rnd(40, 520)).clone(); else { const L = FUSES[b.i], [x, y] = L.at(L.L * k); p = Ru.abs(x, y, Ru.gh(x, y) + 26); } g.fx.halo(p, [1, 0.8, 0.4], b.quick ? 150 : 210, 0.6); for (let i = 0; i < 2; i++) g.fx.add({ pos: p.clone(), vel: V3(rnd(-190, 190), rnd(90, 420), rnd(-190, 190)), gravity: 900, life: rnd(0.2, 0.5), size0: rnd(9, 18), size1: 3, c0: [1, 0.82, 0.42, 1], glow: 1, tex: 'FX_Disc' }); if (Math.random() < dt * 24) g.fx.add({ pos: p.clone(), vel: V3(rnd(-20, 20), rnd(70, 130), rnd(-20, 20)), gravity: -30, life: rnd(0.6, 1.1), size0: 26, size1: 90, c0: [0.8, 0.76, 0.7, 0.4], c1: [0.6, 0.56, 0.52, 0], tex: 'FX_Puff' }); if ((b.hiss -= dt) <= 0) { b.hiss = 0.5; Ru.loud('S_Spark', p, 0.8, rnd(0.95, 1.1)); } }
    }
    this.K.count = this.n; this.K.instanceMatrix.needsUpdate = true; this.K.visible = this.n > 0;
    // the rock that has come down: it flies, turns over, lies there, and goes into the dust
    for (const q of this.bits) { q.t += dt; if (!q.down) { q.v.y -= 2300 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt; if (q.m.position.y < q.z) { q.m.position.y = q.z; if (q.v.y < -500) { q.v.set(q.v.x * 0.4, -q.v.y * 0.22, q.v.z * 0.4); q.w.multiplyScalar(0.4); g.fx.dust(q.m.getWorldPosition(V3()), [0.56, 0.44, 0.36], 170); } else { q.down = q.t; g.fx.dust(q.m.getWorldPosition(V3()), [0.56, 0.44, 0.36], 130); } } } else if (q.t > q.down + 1.6) { const k = clamp((q.t - q.down - 1.6) / 1.1, 0, 1); q.m.position.y = q.z - k * k * 420; if (k >= 1) { q.gone = true; q.m.removeFromParent(); } } }
    if (this.bits.some((q) => q.gone)) this.bits = this.bits.filter((q) => !q.gone);
  }
  // how much rock is left in each, for whoever comes later
  extra() { return this.B.map((b) => b.left).join(''); }
  put(s) { [...String(s)].forEach((c, i) => { const b = this.B[i]; if (b) for (let l = 0; l < 3 - (+c); l++) this.fall(b, l, false); }); }
}
