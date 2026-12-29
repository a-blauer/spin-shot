// (NOTES 565) What the hands do in a reload, kind by kind. The user: "really refine the reloads again. The six shooter's bullets just float into place for example … we want them to feel very smooth and stylish."
// The rules: whatever is brought to the gun is in a hand until it is in the gun; the hand is never away without the gun doing something; every push, slap and click moves the gun; a hand comes from
// below on the left and never stands between you and what it does for long.
//
// Each kind: { gun: the gun's own path, rows as in reload_moves.js (or C -> rows); plan(C): once, as it begins -> a Plan: the left hand's keys and what it holds; tick(C): every frame, for the parts of the
// gun, the sounds and the blows }. C is made by viewmodel.js. Times run from 0 to 1 over the reload; lengths are the gun's own: [forward, right, up].
import * as THREE from 'three';
import { hand, holding, mixShape, moved, tilt, U3, SHAPE, LS, graspOf, palmOf } from './loadhand.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a);
const shape = (a) => (typeof a === 'string' ? SHAPE[a] : a), LOOSE = mixShape('rest', 'flat', 0.35);
const shaped = (P, a) => ({ k: P.k, q: P.q, a: shape(a), v: P.v });
const nudge = (P, d) => ({ k: P.k.clone().add(U3(d)), q: P.q, a: P.a, v: P.v });
// where the hand is out of sight, at the belt: below the view on the left (in the view, whatever the gun does)
const BELT = (a = 'half', x = -9, up = -46) => hand([34, x, up], [0.55, 0.35, -0.75], [0.35, 0.9, 0.2], a, true);

class Plan {
  constructor(C) { this.C = C; this.keys = []; this.hold = []; this.warp = null; this.back = 0.955; }
  k(t, P, a) { this.keys.push({ t, k: P.k, q: P.q, a: shape(a || P.a), v: !!P.v }); return this; }
  rest(...ts) { for (const t of ts) this.k(t, this.C.rest); return this; }
  // off the gun: the hand opens, drops away and is out of sight at t1
  leave(t0, t1, a = 'half', x = -9) { this.rest(0, t0); this.k(t0 + (t1 - t0) * 0.2, this.off(0.9), mixShape(this.C.rest.a, LOOSE, 0.6)); this.k(t0 + (t1 - t0) * 0.42, this.off(4.4, [-1, -0.6, -1.6]), LOOSE); return this.k(t1, BELT(a, x)); }
  // the hand of the gun, away from it by d the way its palm does not face (so that open fingers never go through what they let go of), and by e
  off(d, e = [0, 0, 0]) { const R = this.C.rest, n = V3(0, 0, 1).applyQuaternion(R.q); return { k: R.k.clone().addScaledVector(n, d).add(U3(e)), q: R.q, a: R.a, v: R.v }; }
  // back on the gun: it comes up open from below and closes
  home(t0, t1) { const R = this.C.rest; this.k(t0, this.off(4.2, [-1, -0.6, -1.4]), LOOSE); this.k(t0 + (t1 - t0) * 0.62, this.off(0.5), mixShape(R.a, LOOSE, 0.55)); this.rest(t1, 1); this.back = Math.min(0.985, t1 + 0.004); return this; }
  held(I, t0, t1, o) { this.hold.push(Object.assign({ node: I.node, t0, t1, g: I.g, c: I.mid }, o)); return this; }
}
// a thing the hand brings: where it belongs on the gun, how big it is, how it is held
class Item {
  constructor(C, node, home) { this.C = C; this.node = node; this.home = home || C.home.clone(); this.G = C.solid(node); this.mid = this.G.mid; }
  grip(f, n, at, o) { const c = V3(...at); if (o && o.back) c.addScaledVector(V3(...f).normalize(), -o.back); this.g = graspOf(this.G, f, n, c.toArray(), o); return this; }
  // the pose of the hand when the thing is off its place by d, turned by r about its middle
  at(d = [0, 0, 0], r = null, a = null) { const p = this.home.clone().add(U3(d)); if (r) p.add(this.mid).sub(this.mid.clone().applyQuaternion(r)); return holding(this.g, p, r, a); }
}
const arr = (v) => [-v.z, v.x, v.y];   // the gun's axes -> [forward, right, up]
const add3 = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const bump = (x, a, b, c, d) => { const s = (p, q) => { const t = Math.min(1, Math.max(0, (x - p) / (q - p))); return t * t * (3 - 2 * t); }; return s(a, b) * (1 - s(c, d)); };

export const RELOADS = {
  // ================================================================ a six-shooter
  // thrown open with the wrist, the palm on the rod and the brass falls, six fresh ones pressed in off a loader and the loader flicked away, a brush of the palm sets the cylinder going, shut, and once round
  revolver: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.04, 0, 1, -1.4, -6, 6, -16], [0.105, 1, -3, 2, 14, -18, 66], [0.15, -2, -2.6, -0.4, 32, -14, 52], [0.185, -3, -2.2, -4, 40, -12, 46], [0.23, -2, -3.4, -0.4, 25, -6, 50], [0.33, 1.6, -6, 1.2, 5, 14, 52], [0.42, 2, -6.6, 0.4, -2, 20, 54], [0.468, 4, -6.2, -0.8, 1, 20, 56], [0.53, 1.6, -5.8, 0.6, 6, 17, 56], [0.6, 1.4, -4.4, 2.2, 13, 2, 60], [0.65, 1.4, -3, 3, 16, -8, 52], [0.69, 1.5, 1.6, 2.2, 6, 4, -24], [0.76, 1, 0, 2.2, 4, 0, -5], [0.9, 0, 0, -0.9, -5, 0, 2], [1, 0, 0, 0, 0, 0, 0]],
    swing: [0, -5.2, -1.6],
    plan(C) {
      const S = this.swing, P = new Plan(C), I = new Item(C, C.A.mag, C.cyl.clone().add(U3(S)));
      I.grip(C.dir(0.46, [0.84, 0.5, 0.12]), C.dir(0.46, [-0.25, 0.3, 0.9]), [-4.6, 0, -2.6], { back: 2.2, palm: 0.1, open: 'cup' });
      const top = [3, S[1], S[2] + 6.6], rod = (d) => hand([16.5 + d, S[1] - 0.6, S[2] + 7], [-0.12, 0.93, 0.34], [-1, -0.1, 0.12], 'flat');
      P.rest(0, 0.02).k(0.06, hand([6, -12, 3], [0.55, 0.45, 0.7], [0.1, 0.98, 0.1], 'open')).k(0.115, rod(10)).k(0.16, rod(1.5)).k(0.183, rod(-1.6)).k(0.215, nudge(rod(3), [0, -6, -6]), 'half').k(0.28, BELT('claw')).k(0.3, BELT(I.g.a));
      const press = [...I.g.a.slice(0, 9), 1.2, 0.6, 0.2]; I.g.a = [...I.g.a.slice(0, 9), 0.9, -0.3, 0.6];   // between the fingers and the side of the thumb; then the thumb goes behind it and pushes
      P.k(0.372, I.at([-15, -10, -5], tilt(-10, 24, 0))).k(0.418, I.at([-7.6, -0.8, -0.4], tilt(-2, 5, 0))).k(0.44, I.at([-4.6, -0.1, 0], tilt(0, 1, 0)), press).k(0.468, I.at(), press).k(0.497, I.at([0, 0, 0], tilt(0, 0, -34)), press).k(0.532, I.at([-8, -3, 1], tilt(4, 14, -20)));
      // tossed up off the palm, over your shoulder; the hand drops from under it and comes up on the far side
      P.k(0.553, nudge(I.at([-8, -4, 0], tilt(4, 14, -20)), C.dir(0.55, [-0.5, -2.4, -4.6])), 'open').k(0.59, hand([-4, -14.5, 2.4], [0.4, 0.55, 0.7], [0.6, 0.75, -0.1], mixShape('rest', 'open', 0.5))).k(0.614, hand(add3(top, C.dir(0.61, [-0.5, -8.6, 7])), C.dir(0.61, [0.25, 0.95, -0.1]), C.dir(0.61, [0.1, -0.1, -1]), mixShape('flat', 'rest', 0.4))).k(0.652, hand(add3(top, C.dir(0.65, [-0.5, -10, -3])), C.dir(0.65, [0.25, 0.9, -0.36]), C.dir(0.65, [0, -0.36, -0.93]), mixShape('flat', 'rest', 0.6))).k(0.71, BELT('rest', -11)).k(0.86, BELT('rest', -11)).home(0.92, 0.96);
      return P.held(I, 0.29, 0.536);
    },
    tick(C) {
      const { T, A, sstep, now, play, jolt, vm } = C, open = sstep(0.07, 0.115, T) * (1 - sstep(0.655, 0.688, T)), S = this.swing;
      if (A.cyl) A.cyl.position.add(U3(S).multiplyScalar(open * (1 + 0.1 * bump(T, 0.1, 0.12, 0.125, 0.16))));
      const rod = bump(T, 0.155, 0.183, 0.19, 0.22); if (A.rims) { A.rims.visible = T < 0.184 || T >= 0.497; A.rims.position.add(U3([-3 * rod, 0, 0])); }
      now(0.03, () => play('S_Switch', 0.45, 1.5)); now(0.1, () => { play('S_Rack', 0.55, 1.6); jolt(-0.4); });
      now(0.178, () => { play('S_ShellDrop', 0.95); play('S_Blunt', 0.3, 1.8); jolt(0.7); const p = A.cyl ? A.cyl.position.clone() : V3(); for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3 + 0.5; C.brass(p.clone().add(U3([-5, Math.cos(w) * 2.4, Math.sin(w) * 2.4])), 0.86, 3.7, V3(Math.cos(w) * 9 + rnd(-8, 0), Math.sin(w) * 8 - 6, rnd(34, 60))); } });
      if (A.loaderRounds) A.loaderRounds.visible = T < 0.497; if (A.mag) A.mag.visible = T > 0.29 && T < 0.536;
      now(0.42, () => play('S_ShellIn', 0.45, 1.5)); now(0.462, () => { play('S_ShellIn', 0.95); jolt(0.8); }); now(0.49, () => play('S_Rack', 0.4, 2));
      now(0.536, () => { vm.throwOff(A.mag, V3(-64, 104, 34), V3(9, 3, 6), 0.8, 330); play('S_Switch', 0.4, 1.3); });
      if (T > 0.62 && T < 0.88) { vm.cylFree = true; vm.cylTarget -= C.dt * 30 * (1 - sstep(0.66, 0.88, T) * 0.75); }
      now(0.624, () => play('S_Chain', 0.45, 1.7)); now(0.672, () => { play('S_Rack', 0.85, 1.35); jolt(1); });
      C.toss(0.705, 0.89); if (T >= 0.88) C.lockCyl(); now(0.92, () => play('S_Rack', 0.35, 1.9));
    },
  },

  // ================================================================ a magazine
  mag: {
    // out: how the old one goes (flick: flung out sideways by the wrist, whip: nose thrown up and it slides out by itself, knock: the fresh one sweeps it out). twirl: turns of the fresh one in the fingers.
    // rap: knocked on the side of the gun to settle the rounds. slap: the palm drives it the last bit
    style: {
      'Tesla Coil': { out: 'flick', twist: 55, slap: true },
      Copperhead: { out: 'whip', twirl: 1, spin: true }, Rustler: { out: 'flick', twirl: 1 }, 'Long Rider': { out: 'knock', slap: true }, Lawman: { out: 'flick', rap: true, slap: true },
    },
    rows: {
      flick: [[0, 0, 0, 0, 0, 0, 0], [0.04, -1.5, 1, -1.5, -6, 5, -16], [0.1, 0, -4.5, 4.5, 20, -17, 62], [0.155, -2, -3.5, 2.6, 15, -10, 40], [0.26, -3, -2, 0.6, 12, -7, 29], [0.335, -2.2, -2.2, 1, 15, -9, 33], [0.42, -2, -2.5, -0.2, 18, -11, 36], [0.468, -1, -2, 3.8, 9, -8, 27], [0.53, -1.6, -1.8, 0.4, 13, -8, 28], [0.565, -1, -1.4, 4, 6, -6, 22]],
      whip: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0.5, -1.5, -9, 2, -8], [0.11, -1, -2, 6, 42, -12, 30], [0.18, 0, -3, 7, 27, -14, 40], [0.3, 1, -4, 7.4, 15, -14, 50], [0.42, 1, -4.4, 8, 13, -14, 57], [0.468, 1, -3.4, 11.4, 8, -9, 42], [0.54, 0.4, -2, 6, 8, -6, 26]],
      knock: [[0, 0, 0, 0, 0, 0, 0], [0.04, -1, 0.6, -1.2, -4, 3, -9], [0.105, -2, -3, 3.4, 17, -11, 38], [0.165, -2.4, -2.4, 1.8, 13, -8, 32], [0.215, -2.6, -2.6, 1.2, 15, -9, 36], [0.25, -0.4, -2.4, 3.2, 8, -3, 28], [0.33, -2.2, -2.8, 1.6, 13, -8, 33], [0.41, -2, -2.4, 0, 18, -9, 35], [0.468, -1, -2, 4, 8, -8, 27], [0.53, -1.6, -1.8, 0.6, 13, -8, 28], [0.565, -1, -1.4, 4.2, 6, -6, 22]],
      rack: [[0.645, -1.6, -1.2, 1, 8, -3, 14], [0.7, -4, -1, 0.6, 12, -2, 9], [0.735, -0.2, -0.4, 1.4, 5, 0, 4]],
      none: [],
      done: [[0.86, 0.5, 0.3, -0.6, -3, 1.5, -5], [0.94, 0, 0, 0.2, 0.6, 0, 1], [1, 0, 0, 0, 0, 0, 0]],
    },
    gun(C) { const s = C.S, R = this.rows; return C.rows || (C.rows = [...R[s.out], ...(C.rack ? R.rack : []), ...R.done]); },
    plan(C) {
      const f = C.f, s = C.S = Object.assign({ out: 'flick', slap: f.charge === 'slap' }, this.style[C.name]), P = new Plan(C), I = new Item(C, C.A.mag), md = f.magDir || [-3, -9, -28], low = V3(...md).normalize().toArray(), G = I.G, lo = arr(G.lo), hi = arr(G.hi);
      C.low = low; C.rack = C.empty && ['handle', 'slide'].includes(f.charge) ? f.charge : null; const L = (d, o, r) => I.at(add3(o || [0, 0, 0], low, d), r);
      // taken as a bottle is, from in front and below: the palm on its front edge, the fingers round the far side, the thumb along the near one. You see the magazine, not the back of a hand
      const fr = G.edge('front', lo[2] + 2.6); I.grip([0.2, 0.7, 0.68], [-0.74, 0.62, 0.1], [fr, -0.6, lo[2] + 2.6], { open: 'claw', back: 1.2 });
      if (s.out === 'knock') { P.leave(0.015, 0.088).k(0.1, BELT(I.g.a)).k(0.165, L(12, [-10, -7, 0], tilt(-26, 10, 0))).k(0.215, L(10, [-9, -1, 0], tilt(-16, 4, 0))).k(0.252, L(9, [8, -2.4, 2], tilt(-4, 0, 0))).k(0.33, I.at(C.dir(0.33, [3, -13, 2]), tilt(-14, 8, 4))).k(0.405, L(9.6, [0, -1, -0.2], tilt(-9, 0, 0))).k(0.468, I.at()); }
      else { P.leave(0.015, 0.115).k(0.14, BELT(I.g.a)); if (s.rap) P.k(0.235, I.at(C.dir(0.235, [-1, -16, -3]), tilt(-24, 14, 8))).k(0.335, L(11, [4, -1.1, 5.4], tilt(-12, 0, 0))).k(0.41, L(10.5, [0, -0.8, 0], tilt(-8, 0, 0))); else P.k(0.225, I.at(C.dir(0.225, [-1, -17, -4]), tilt(-22, 14, 8))).k(0.305, I.at(C.dir(0.305, [2, -13.5, 4.6]), tilt(-12, 8, 4))).k(0.4, L(9.4, [0, -1.6, 0], tilt(-9, 0, 0))); P.k(0.468, I.at()); }
      if (s.twist) { P.keys.length -= 2; P.k(0.41, L(9.6, [0, -1, 0], tilt(-7, -s.twist, 0))).k(0.457, L(0.8, null, tilt(0, -s.twist * 0.9, 0))).k(0.482, I.at()); }
      P.k(0.488, I.at()); let t = 0.5;
      if (s.slap) { const b = add3(arr(I.home), [(lo[0] + hi[0]) / 2 + low[0] * 4, 0, lo[2] - 0.2]), pm = (d) => hand(add3(b, low, d), [0.93, 0.25, 0.2], low.map((v) => -v), 'flat'); P.k(0.532, pm(8.4)).k(0.562, pm(2.3)).k(0.578, pm(2.5)); t = 0.6; }
      if (C.rack === 'handle') { const c = C.spot('charge'), hook = (b, a) => hand([c[0] + 1.8 - b, c[1] - 3.4, c[2] - 6.2], [0.3, 0.4, 0.86], [-0.86, 0.45, 0.2], a); C.pull = 5.5; P.k(t + 0.035, nudge(hook(0, LOOSE), [3, -3, -2])).k(0.655, hook(0, 'half')).k(0.7, hook(5.5, 'half')).k(0.716, hook(6, mixShape('half', LOOSE, 0.6))).k(0.77, nudge(hook(4, 'rest'), [0, -5, -6])).home(0.85, 0.9); }
      else if (C.empty && f.charge === 'bolt') P.home(t + 0.05, t + 0.11);
      else { if (!C.rack) P.warp = [[0, 0], [0.62, 0.565], [1, 1]]; P.home(t + 0.12, t + 0.2); }
      if (s.spin) { P.keys.length -= 3; P.k(0.64, BELT('rest', -11)).k(0.85, BELT('rest', -11)).home(0.92, 0.965); P.warp = null; }
      return P.held(I, s.out === 'knock' ? 0.09 : 0.13, 0.492, s.twirl ? { turn: (x) => { const w = C.sstep(0.205, 0.36, x); return w > 0 && w < 1 ? tilt(-360 * s.twirl * w, 0, 0) : null; } } : null);
    },
    tick(C) {
      const { T, A, sstep, now, play, jolt, vm, S: s, low } = C, M = A.mag, kn = s.out === 'knock', tO = kn ? 0.236 : 0.1;
      now(0.03, () => play('S_Switch', 0.35, 1.3));
      if (kn) { C.at0(() => { vm.dropOld(); const c = vm.oldMag = M.clone(true); c.visible = true; c.position.copy(C.home); c.rotation.set(0, 0, 0); vm.gun.add(c); }); if (vm.oldMag) { const k = sstep(0.208, tO, T); vm.oldMag.position.copy(C.home).addScaledVector(U3(low), 4.5 * k); vm.oldMag.rotation.x = 0.4 * k; } }
      now(tO, () => {
        if (kn) { if (vm.oldMag) { vm.oldMag.updateMatrixWorld(true); vm.throwOff(vm.oldMag, V3(-52, 12, -64), V3(-10, 2, 3), 0.8, 330); vm.dropOld(); } }
        else vm.throwOff(M, s.out === 'whip' ? V3(-14, -58, 16) : V3(-120, 38, -18), s.out === 'whip' ? V3(3.4, 1, 2) : V3(3, 1.5, 12), 0.8, 330);
        play('S_MagOut', 0.8, kn ? 1 : 1.12); jolt(-0.5);
      });
      M.visible = kn ? T >= 0.095 : T < tO || T >= 0.13; if (!kn && T < tO) M.position.addScaledVector(U3(low), 7 * sstep(0.065, tO, T));
      now(0.2, () => play('S_Switch', 0.3, 1.5)); if (s.rap) now(0.335, () => { play('S_ShellIn', 0.6, 0.8); jolt(0.35); });
      now(0.465, () => { play('S_MagIn', 0.95); jolt(1); }); if (s.slap) now(0.56, () => { play('S_MagIn', 0.6, 0.78); play('S_Blunt', 0.25, 1.6); jolt(0.85); });
      if (C.rack === 'handle') { const p = bump(T, 0.655, 0.7, 0.714, 0.735); if (A.charge) A.charge.position.add(U3([-C.pull * p, 0, 0])); now(0.69, () => play('S_Rack', 0.8)); now(0.733, () => { play('S_Rack', 0.5, 1.4); jolt(0.7); }); }
      if (C.rack === 'slide') { const k = 1 - sstep(0.53, 0.545, T); for (const n of ['slide']) if (A[n]) A[n].position.add(U3([-3.4 * k, 0, 0])); now(0.538, () => { play('S_Rack', 0.65, 1.4); jolt(0.6); }); }
      if (s.spin) C.toss(0.66, 0.875); if (C.empty && C.f.charge === 'bolt') C.finish(0.6, 0.9);
      if (C.f.hiss) now(0.09, () => { play('S_Flame', 0.32, 2.3); C.vapour(3); });   // the air let out of the line
      if (C.vents && C.f.reload === 'cell') { if (!kn && T < tO && A.mag) A.mag.rotation.y = -0.9 * sstep(0.04, tO, T); now(0.11, () => { play('S_Flame', 0.4, 1.6); C.vapour(3, -1); }); C.emit = (e) => (T < 0.1 ? e : T < 0.56 ? 0.12 : e + 1.1 * (1 - sstep(0.56, 0.85, T))); now(0.482, () => play('S_Rack', 0.5, 1.7)); now(0.57, () => { play('S_PowerUp', 0.35, 1.6); jolt(0.5); }); }
    },
  },

  // ================================================================ rounds pushed in one by one
  // a handful at once: they lie across the fingers, the thumb pushes the first in through the gate and the next rolls up behind it. The hand stays at the port, it does not go away between them
  shell: {
    gun(C) {
      if (C.rows) return C.rows; const f = C.f, lever = f.charge === 'lever', n = C.n = f.shells || 3, a = C.a = 0.2, b = C.b = lever ? 0.7 : C.empty ? 0.72 : 0.8, len = C.len = (b - a) / n, belly = !f.gate;
      const P = belly ? [[-2, -5, 9, 13, -18, 112], [-2.4, -4.6, 8, 10, -16, 106]] : [[-1, -2.4, 7.4, 15, -14, 34], [-1.4, -2, 6.6, 12, -12, 29]];
      const R = [[0, 0, 0, 0, 0, 0, 0], [0.04, 0, 0.6, -1.4, -5, 3, -9], [0.12, ...P[0]], [a - 0.005, ...P[1]]];
      for (let i = 0; i < n; i++) { const t = a + i * len; R.push([t + 0.5 * len, ...P[1].map((v, k) => v + [0, 0, -0.5, 1, 0, 2][k])], [t + 0.68 * len, ...P[1].map((v, k) => v + [1.2, 0.2, 1.7, -3, 1.5, -5][k])], [t + 0.98 * len, ...P[1]]); }
      if (lever) R.push([b + 0.045, -1.4, -1.2, 6, 14, -6, 16], [0.81, -3.4, -1, 8.4, 33, -1, 12], [0.86, -2, -0.4, 3, 14, 0, 6], [0.9, 0.6, 0, -2.6, -8, 1, 0]); else R.push([b + 0.06, -1, -1.4, 3.8, 7, -5, 18]);
      R.push(...(lever ? [[0.95, 0, 0, 0.4, 1, 0, 0]] : [[0.93, 0.4, 0.3, -0.5, -2, 1.5, -4]]), [1, 0, 0, 0, 0, 0, 0]); return C.rows = R;
    },
    plan(C) {
      const f = C.f, P = new Plan(C), M = C.A.mag, I = new Item(C, M), gate = f.gate || (f.port ? [f.port[0], f.port[1], f.port[2] + 0.6] : add3(arr(C.home), [0, 0, -3.6])), G = I.G, r = Math.max(G.hi.x, G.hi.y), tail = -G.hi.z, nose = -G.lo.z, L = nose - tail; I.home = U3(gate);
      // the round lies across the fingers, the palm under it, the thumb on its base
      const to = C.dir(0.4, f.gate ? [0, 0.93, 0.36] : [0, 0.8, 0.6]); I.grip(to, palmOf([1, 0, 0], to), [tail + 1.2, 0, -r], { back: 5.2, open: 'flat', shut: 'cup', once: true, thumb0: [0.1, 0, 0.2], thumb1: [0.95, 0.1, 0.5] });
      // the rest of them: the same, further down toward the palm
      const y = V3(0, 1, 0).applyQuaternion(I.g.q), n = V3(0, 0, -1).applyQuaternion(I.g.q), step = 2 * r + 0.25; C.more = []; for (let i = 1; i < C.n; i++) { const m = M.clone(true); m.visible = false; C.vm.gun.add(m); C.extra.push(m); C.more.push(m); }
      const all = [M, ...C.more], { a, len } = C, side = f.gate ? [-0.4, -2.2, 0.3] : [0, 0, -2.4], away = (d, back) => I.at([-back + side[0] * d, side[1] * d, side[2] * d]);
      P.leave(0.015, 0.1).k(0.12, BELT(I.g.a)).k(a - 0.035, nudge(away(2.4, L * 0.55), [-2, -2, -2]));
      const push = (x, i) => C.sstep(a + (i + 0.46) * len, a + (i + 0.7) * len, x), thumb = mixShape(I.g.a, I.g.a, 1); thumb[9] += 0.12; thumb[11] = Math.max(-0.1, thumb[11] - 0.35);
      for (let i = 0; i < C.n; i++) { const t = a + i * len; P.k(t + 0.26 * len, away(1.1, L * 0.62)).k(t + 0.46 * len, away(0, L * 0.5)).k(t + 0.7 * len, away(0, L * 0.1), thumb).k(t + 0.92 * len, away(i === C.n - 1 ? 2.2 : 1.4, L * 0.45)); }
      const end = C.b; P.k(end + 0.055, C.f.charge === 'lever' ? BELT('rest', -11) : hand([42, -3, -24], [0.62, 0.2, 0.75], [0.25, 0.92, 0.2], 'rest', true));
      if (C.f.charge === 'lever') P.k(0.86, BELT('rest', -11)).home(0.92, 0.965); else P.home(end + 0.1, end + 0.13);
      all.forEach((node, i) => P.hold.push({ node, t0: 0.11, t1: a + (i + 0.72) * len, g: I.g, c: I.mid, slide: (x) => {   // how far down the hand it lies, and how far the thumb has pushed it
        let slot = i; for (let q = 0; q < i; q++) slot -= C.sstep(a + (q + 0.74) * len, a + (q + 1.12) * len, x); const v = y.clone().multiplyScalar(-step * slot).addScaledVector(n, 0.95 * Math.min(1, slot) + 0.4 * Math.max(0, slot - 1)); const s = push(x, i) * L * 0.62; return [-v.z + s, v.x, v.y]; } }));
      return P;
    },
    tick(C) {
      const { T, A, now, play, jolt, a, len, vm } = C, all = [A.mag, ...C.more], lever = C.f.charge === 'lever';
      all.forEach((m, i) => { m.visible = T > 0.11 && T < a + (i + 0.72) * len; now(a + (i + 0.62) * len, () => { play('S_ShellIn', 0.78, 0.95 + i * 0.07); jolt(0.45); }); });
      now(0.03, () => play('S_Switch', 0.3, 1.3)); now(a - 0.06, () => play('S_ShellIn', 0.3, 1.8));
      if (lever) {   // worked one-handed: the gun is swung up, its own weight throws the lever open, and it is snapped shut on the way down (NOTES 420)
        C.lever(bump(T, 0.765, 0.81, 0.83, 0.88)); now(0.8, () => { play('S_Rack', 0.6, 1.2); if (C.empty && !vm.cycShell) { vm.cycShell = true; vm.ejectShell(); } }); now(0.875, () => { play('S_Rack', 0.75, 1.4); jolt(0.9); });
      } else if (C.empty) { const x = C.b + 0.135; C.finish(x, Math.min(0.995, x + 0.135)); }
    },
  },

  // ================================================================ a gun that breaks open
  // it falls open and the hulls jump out smoking; two fresh ones between the fingers, in together, a thumb behind them; the palm claps it shut from below
  break: {
    gun(C) { return C.f.big ? this.heave : this.quick; },
    quick: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0, -1.6, -8, 3, -8], [0.115, -2, -1, 3, 14, -14, 24], [0.17, -5, -1, 5, 21, -14, 22], [0.28, -2.4, -1.6, 2.4, 8, -15, 28], [0.4, -1.5, -1.6, 2, 7, -17, 31], [0.462, -0.6, -1.4, 0.6, 2, -17, 31], [0.53, -2, -1.4, 1.2, 4, -15, 27], [0.6, -1.4, -0.6, 4.6, 16, -5, 6], [0.625, 0, 0, 5.8, 22, -3, 2], [0.73, 0, 0, 1.6, 8, 0, -5], [0.86, 0, 0, -0.9, -3.5, 0, 1.5], [1, 0, 0, 0, 0, 0, 0]],
    heave: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0, -2, -7, 3, -8], [0.12, -2, -1, 3.6, 17, -14, 22], [0.18, -5, -1, 5.4, 26, -15, 21], [0.28, -2.6, -1.6, 1, 9, -16, 27], [0.4, -2, -1.6, 1.4, 7, -17, 29], [0.462, -0.8, -1.4, -0.8, 2, -17, 29], [0.54, -2.4, -1.4, -0.6, 3, -15, 26], [0.61, -1.6, -0.6, 3.4, 12, -7, 9], [0.645, 0.4, 0, 6, 22, -4, 4], [0.76, 0, 0, 1.6, 7, 0, -3], [0.88, 0, 0, -1.2, -4, 0, 1.4], [1, 0, 0, 0, 0, 0, 0]],
    open(C, x) { const b = C.shut; return -44 * C.sstep(0.07, 0.125, x) * (1 - C.sstep(b - 0.05, b, x)) - 5 * bump(x, 0.125, 0.15, 0.15, 0.22) + 3 * bump(x, b, b + 0.012, b + 0.012, b + 0.06); },
    plan(C) {
      C.shut = C.f.big ? 0.65 : 0.632; const P = new Plan(C), B = C.A.barrels, piv = B.userData.rest, I = new Item(C, C.A.mag), Q = (x) => tilt(this.open(C, x)), onB = (H, x) => { const q = Q(x); return { k: H.k.clone().sub(piv).applyQuaternion(q).add(piv), q: q.multiply(H.q), a: H.a }; };
      // held from the left by their brass, two fingers under and the thumb over
      const G = I.G, tail = -G.hi.z, r = G.hi.y; const q0 = Q(0.4), to = C.dir(0.45, [0.3, 0.9, 0.3], q0); I.grip(to, palmOf([1, 0, 0], to), [tail + 1, -r * 0.3, -1.6], { back: 5, open: 'flat', shut: 'cup', once: true, thumb0: [0.1, 0, 0.2], thumb1: [0.95, 0.1, 0.5] });
      const at = (d, a) => { const h = holding(I.g, C.home.clone().add(U3(d))), k = h.k.clone().sub(piv).applyQuaternion(q0).add(piv); return { k, q: q0.clone().multiply(h.q), a: a || h.a }; }, L = C.f.big ? 13 : 8;
      P.rest(0, 0.03); for (const t of [0.075, 0.1, 0.125]) P.k(t, onB(C.rest, t)); P.k(0.165, nudge(onB(C.rest, 0.15), [-2, -4, -5]), mixShape(C.rest.a, 'open', 0.5)).k(0.22, BELT('half')).k(0.24, BELT(I.g.a));
      P.k(0.335, at([-L - 5, -8, 1])).k(0.4, at([-L, -0.6, 0.4])).k(0.462, at([0, 0, 0])).k(0.48, at([-0.4, -0.6, -0.2]), mixShape(I.g.a, 'rest', 0.5)).k(0.53, nudge(at([-3, -6, -3]), [2, -5, -5]), 'rest');
      const clap = (x, d) => { const h = onB(C.rest, x); return { k: h.k.clone().add(U3([0, -0.4 * d, -d])), q: h.q, a: mixShape(C.rest.a, 'flat', 0.75) }; };
      P.k(C.shut - 0.06, clap(C.shut - 0.06, 4.5)); for (const d of [0.04, 0.02, 0.004]) P.k(C.shut - d, clap(C.shut - d, 0.4)); P.k(C.shut + 0.05, C.rest); P.rest(C.shut + 0.06, 1); P.back = C.shut + 0.055;
      return P.held(I, 0.23, 0.47);
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C, ang = this.open(C, T), q = tilt(ang), piv = A.barrels.userData.rest, home = C.home.clone().sub(piv).applyQuaternion(q).add(piv), big = C.f.big; C.rx('barrels', ang);
      A.mag.position.copy(home); A.mag.quaternion.copy(q); A.mag.visible = T < 0.145 || T >= 0.23;
      now(0.05, () => play('S_Switch', 0.5, 1.1)); now(0.115, () => { play('S_Rack', 0.6, big ? 0.6 : 0.8); jolt(-0.4); });
      now(0.145, () => { play('S_HullDrop', 0.9); jolt(-0.6); for (const s of [-1, 1]) C.hull(home.clone().add(U3([1, s * (big ? 2.6 : 2), 0])), big ? 1.95 : 1.6, big ? 7.4 : 5.5, big ? null : 0xB0262C, V3(s * 8 + 40, 88 + rnd(0, 18), 58 + rnd(0, 14)), q); const p = vm.toWorld(vm.eject, 60); vm.game.fx.puff(p, [0.75, 0.73, 0.7], 18, 0.5, vm.game.player.vel); });
      now(0.4, () => play('S_ShellIn', 0.4, 1.4)); now(0.455, () => { play('S_ShellIn', 0.85); jolt(0.6); }); now(0.475, () => play('S_ShellIn', 0.6, 1.15));
      now(C.shut - 0.008, () => { play('S_Rack', 0.95, big ? 0.7 : 0.9); play('S_Blunt', 0.3, 1.4); jolt(big ? 1.6 : 1.25); });
    },
  },

  // ================================================================ a tank along its left side
  // unclipped and slung away, a full one snapped in with the flat of the arm behind it. Then the valve is opened and it lights (Hellfire Hose), or the beam is worked until the oil comes (Gusher)
  tank: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0.6, -1.4, -4, 3, -9], [0.1, -2, -2.4, 4.4, 12, -13, 42], [0.15, -2, -3.4, 6.4, 16, -16, 54], [0.23, -2.4, -2.4, 3, 10, -12, 40], [0.36, -2, -2.8, 3.6, 13, -14, 47], [0.44, -2, -2.6, 1.4, 10, -12, 42], [0.485, -0.6, -1, 4.8, 6, -7, 31], [0.57, -1.4, -1.2, 2, 8, -8, 24], [0.72, -0.8, -0.6, 1.4, 5, -4, 11], [0.89, 0.4, 0.3, -0.7, -2.8, 1.3, -4], [1, 0, 0, 0, 0, 0, 0]],
    plan(C) {
      const P = new Plan(C), I = new Item(C, C.A.mag), r = 2.1, A = C.A;
      // the palm on its outer side, the fingers over the top, the thumb under it
      I.grip([0.32, 0.12, 0.94], [0.05, 1, 0], [1.6, -r, 0.4], { open: 'claw' }); const open = mixShape(I.g.a, 'open', 0.6);
      P.rest(0, 0.012).k(0.045, nudge(C.rest, [-3, -6, 0]), 'open').k(0.082, I.at([0, -1.6, 0]), open).k(0.1, I.at()).k(0.12, I.at([-0.4, -3, 1.2])).k(0.15, I.at(C.dir(0.15, [-2, -14, -4]), tilt(0, -12, 0))).k(0.178, I.at(C.dir(0.178, [-4, -26, -15]), tilt(4, -22, -10)), open).k(0.208, BELT('half')).k(0.222, BELT(I.g.a));
      P.k(0.29, I.at(C.dir(0.29, [3, -16, -8]), tilt(-12, 8, -12))).k(0.375, I.at(C.dir(0.375, [1.6, -10, 1]), tilt(-4, 3, -5))).k(0.445, I.at([0.6, -3.6, 0.8])).k(0.485, I.at()).k(0.505, I.at([0, 0.2, 0]));
      P.held(I, 0.098, 0.153); P.held(I, 0.214, 0.51);
      if (C.f.pumps) {   // a fist on the front end of the beam, down and up and down again
        const L = A.lever.userData.rest, a = C.a = 0.6, b = C.b = 0.86, n = C.f.pumps, fist = (x) => { const q = C.beam(x) * Math.PI / 180, c = arr(L), at = [c[0] + 11.5 * Math.cos(q) - 1.4 * Math.sin(q), c[1] - 0.4, c[2] + 11.5 * Math.sin(q) + 1.4 * Math.cos(q) + 1.9]; return hand(at, [0.2, 0.92, -0.3], [0.1, -0.28, -0.95], 'grip'); };
        C.beam = (x) => { const v = (x - a) / (b - a); return v > 0 && v < 1 ? -17 * Math.sin(v * n * Math.PI * 2) : 0; };
        P.k(0.555, nudge(fist(a), [2, -5, 2]), 'open').k(a - 0.008, fist(a)); for (let i = 1; i <= n * 4; i++) P.k(a + (b - a) * i / (n * 4), fist(a + (b - a) * i / (n * 4))); P.home(0.905, 0.955);
      } else {   // the valve on top: taken over its rim and turned
        const v = C.spot('valve'), on = (w) => hand([v[0] - 0.6, v[1] - 1, v[2] + 2.9], [0.3 - 0.9 * w, 0.95 - 0.5 * w, -0.1], [0.05, -0.1, -1], mixShape('claw', 'cup', 0.4)), th = [0.35, 0.8, 0.4];
        P.k(0.56, nudge(on(-0.5), [-1, -4, 3]), 'open').k(0.6, on(-0.5)).k(0.655, on(0.5)).k(0.675, nudge(on(0.35), [0, 0, 1.6]), 'rest').k(0.695, on(-0.3)).k(0.75, on(0.7)).k(0.79, nudge(on(0.5), [-1, -4, 1]), 'rest').home(0.86, 0.93); void th;
      }
      return P;
    },
    tick(C) {
      const { T, A, now, play, jolt, vm, sstep } = C, M = A.mag, f = C.f;
      M.visible = T < 0.153 || T > 0.214; now(0.097, () => play('S_Switch', 0.6, 0.8)); now(0.118, () => { play('S_MagOut', 0.9, 0.7); jolt(-0.5); });
      now(0.153, () => vm.throwOff(M, V3(-170, -10, -10), V3(1.2, 2.6, 6), 0.75, 330));
      now(0.445, () => play('S_Switch', 0.5, 0.7)); now(0.48, () => { play('S_MagIn', 1, 0.7); jolt(1.3); });
      if (f.pumps) {
        const { a, b } = C, ang = C.beam(T); C.rx('lever', ang); if (ang) { const k = -ang / 17; C.push([0, 0, -1.6 * k], [-3 * k, 0, 0], 1); }
        for (let i = 0; i < f.pumps; i++) now(a + (b - a) * (i + 0.2) / f.pumps, () => { play('S_ShellIn', 0.85, 0.5 + i * 0.08); jolt(-0.6); });
        now(a + (b - a) * (f.pumps - 0.45) / f.pumps, () => C.spill());
      } else {
        if (A.valve) A.valve.rotation.y = Math.PI * 1.7 * (0.5 * sstep(0.6, 0.655, T) + 0.5 * sstep(0.695, 0.75, T)); now(0.115, () => C.vapour(3)); for (const t of [0.61, 0.635, 0.705, 0.73]) now(t, () => play('S_Chain', 0.35, 1.3 + t));
        C.emit = (e) => (T < 0.1 ? e : T < 0.77 ? 0.05 : e + 1.6 * (1 - sstep(0.77, 0.95, T))); now(0.775, () => { C.lick(); jolt(0.6); });
      }
    },
  },

  // ================================================================ a lantern
  // its door is thumbed open and the dead jar hops out, one with a live wisp in it goes in, and the door is clapped shut
  lamp: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0.6, -1.4, -5, 3, -10], [0.1, -3, -3, 4.6, 14, -14, 38], [0.15, -2, -4.6, 7, 21, -18, 60], [0.21, -4, -3.4, 3.4, 12, -13, 42], [0.33, -5, -3, 2.2, 10, -12, 40], [0.42, -5, -3.2, 2.8, 13, -14, 47], [0.475, -4, -2, 3.4, 9, -11, 38], [0.53, -4.6, -2.4, 1.6, 10, -12, 40], [0.585, -3, -1.2, 3.8, 6, -8, 28], [0.7, -1.4, -0.8, 1.6, 7, -4, 14], [0.86, 0.4, 0.3, -0.7, -3, 1.4, -4], [1, 0, 0, 0, 0, 0, 0]],
    door(C, x) { return 112 * C.sstep(0.055, 0.105, x) * (1 - C.sstep(0.545, 0.592, x)) + 9 * Math.sin(x * 60) * bump(x, 0.1, 0.12, 0.13, 0.2); },
    plan(C) {
      const P = new Plan(C), I = new Item(C, C.A.mag), D = C.A.door.userData.rest, dc = arr(D), sp = C.spot('door'), w = [sp[1] - dc[1], sp[2] - dc[2]];
      I.grip([0.35, 0.1, 0.93], [0, 1, 0.05], [-2, -4.2, -0.4], { open: 'claw' });
      // the flat of the fingers on the door, wherever it has swung to (w: its middle, off its hinge)
      const on = (x, off = 0) => { const a = this.door(C, x) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), r = w[0] * c - w[1] * n, u = w[0] * n + w[1] * c, N = [0, c, n]; return hand([19, dc[1] + r - N[1] * (1.9 + off), dc[2] + u - N[2] * (1.9 + off)], [0.4, -0.9 * n, 0.9 * c], N, mixShape('flat', 'rest', 0.5)); };
      P.rest(0, 0.012).k(0.05, on(0.05, 1)).k(0.066, on(0.066)).k(0.085, on(0.085)).k(0.104, on(0.104, 0.6)).k(0.15, nudge(on(0.12, 5), [-4, -4, -6]), 'rest').k(0.19, BELT('half')).k(0.21, BELT(I.g.a));
      P.k(0.305, I.at([-1, -18, -7], tilt(-10, 14, -12))).k(0.385, I.at([-1, -11, 3.4], tilt(-4, 4, -8))).k(0.43, I.at([-0.3, -5.4, 2.2], tilt(0, 0, -5))).k(0.472, I.at(), mixShape(I.g.a, 'flat', 0.35)).k(0.492, I.at([0, -0.6, 0]), 'flat');
      P.k(0.535, on(0.53, 1.4)).k(0.553, on(0.553)).k(0.57, on(0.57)).k(0.592, on(0.592)).k(0.612, on(0.612, 0.2)).home(0.7, 0.77);
      return P.held(I, 0.2, 0.474);
    },
    tick(C) {
      const { T, A, now, play, jolt, vm, sstep } = C, M = A.mag, a = this.door(C, T); if (A.door) A.door.rotation.z = a * Math.PI / 180;
      M.visible = T < 0.152 || T > 0.2; if (T < 0.152) { const k = sstep(0.112, 0.152, T); M.position.add(U3([0, -7 * k, 4 * k])); }
      now(0.055, () => play('S_Switch', 0.6, 1.4)); now(0.152, () => { vm.throwOff(M, V3(-104, 74, 6), V3(4, 1, 6), 0.8, 330); play('S_MagOut', 0.6, 1.5); });
      now(0.468, () => { play('S_MagIn', 0.8, 1.25); jolt(0.8); }); now(0.588, () => { play('S_Rack', 0.7, 1.6); play('S_Blunt', 0.2, 1.7); jolt(0.8); }); now(0.61, () => play('S_PowerUp', 0.35, 1.7));
      C.emit = (e) => (T < 0.152 ? Math.max(0.05, 1 - sstep(0, 0.05, T)) : (T > 0.6 ? Math.max(e, 0.9) : 0.95 + 0.12 * Math.sin(T * 70)) + 1.1 * bump(T, 0.55, 0.63, 0.66, 0.92));
    },
  },

  // ================================================================ a saw
  // what is left on the arbor pulled off by its knob and slung away, a fresh pack slid on, the flat of the hand on the knob, and it runs up
  saw: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0.6, -1.6, -5, 3, -8], [0.12, -7, -3, 4.4, 14, -19, 28], [0.18, -10, -3.4, 3, 10, -22, 34], [0.29, -11, -3, 1, 7, -20, 28], [0.4, -11, -3.6, 2, 9, -23, 34], [0.47, -9.6, -1.6, 1.4, 6, -19, 27], [0.505, -10.4, -2.4, 0.8, 8, -20, 30], [0.545, -8.8, -0.8, 3.2, 4, -16, 22], [0.62, -7, -1.6, 1.2, 8, -14, 20], [0.7, -3.4, -1, 2.6, 10, -6, 8], [0.8, -1, -0.4, 1.4, 6, -1, 0], [0.9, 0.5, 0.3, -0.7, -3, 1.4, -4], [1, 0, 0, 0, 0, 0, 0]],
    plan(C) {
      const P = new Plan(C), I = new Item(C, C.A.mag), k = [0, arr(I.G.lo)[1], 0]; I.G = C.solid(C.A.knob); I.grip([0.4, 0.1, 0.9], [0, 1, 0.05], [0, 0, 0], { back: 3.4, palm: 1.2, open: 'claw' });
      { const o = C.A.knob.userData.rest; I.g.k.add(o); I.mid = V3(0, 0, 0); } void k; const open = mixShape(I.g.a, 'open', 0.55), slap = (d) => { const p = I.at([0, -d, 0]); return { k: p.k.clone().add(U3([0, -1.2, -1.5])), q: p.q, a: SHAPE.flat }; };
      if (C.empty) P.leave(0.015, 0.11).k(0.17, BELT('half')); else { P.rest(0, 0.012).k(0.07, I.at([0, -2.6, 0]), open).k(0.1, I.at()).k(0.13, I.at([0, -8, 0.4])).k(0.158, I.at([-3, -19, 2], tilt(0, -10, 10))).k(0.18, I.at([-6, -26, -2], tilt(0, -14, 14)), open).k(0.21, BELT('half')); P.held(I, 0.098, 0.16); }
      P.k(0.222, BELT(I.g.a)).k(0.32, I.at([-6, -18, -9], tilt(-8, 18, -10))).k(0.395, I.at([-1, -11.5, -0.6], tilt(-2, 5, -2))).k(0.43, I.at([0, -7.2, 0])).k(0.472, I.at()).k(0.485, I.at()); P.held(I, 0.215, 0.488); if (C.empty) P.warp = [[0, 0], [0.1, 0.15], [0.41, 0.468], [1, 1]];
      P.k(0.52, slap(7.5)).k(0.545, slap(-0.4)).k(0.56, slap(0)).k(0.62, nudge(slap(5), [-2, 0, -6]), 'rest').home(0.72, 0.79); return P;
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C, M = A.mag; M.visible = (C.empty ? T > 0.215 : T < 0.16 || T > 0.215);
      if (!C.empty) { now(0.1, () => play('S_Switch', 0.5, 0.9)); now(0.12, () => play('S_MagOut', 0.8, 1.1)); now(0.16, () => vm.throwOff(M, V3(-150, 34, -30), V3(16, 1, 3), 0.8, 330)); }
      now(0.41, () => play('S_Blade', 0.4, 1.6)); now(0.468, () => { play('S_MagIn', 0.9, 1.1); jolt(0.8); }); now(0.543, () => { play('S_ShellIn', 0.85, 0.8); play('S_Blunt', 0.3, 1.5); jolt(1); }); C.finish(0.6, 0.84);
    },
  },

  // ================================================================ a deck of knives
  // the spent cassette is swept off the top with the edge of the hand, a fresh one spun on the fingertips and slapped down, and five new blades spring into the mouth
  deck: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 4, 0.4, -3.4, -5, 4, -8], [0.1, 6, -1.4, -2.6, 14, -12, 34], [0.18, 6, -1, -3.6, 13, -11, 24], [0.3, 6, -0.8, -4, 10, -10, 18], [0.42, 6, -1, -3.4, 14, -12, 24], [0.5, 6, -1, -5.4, 8, -11, 20], [0.545, 6, -1, -2, 15, -11, 24], [0.66, 6, -1, -2.6, 17, -12, 28], [0.8, 4, -0.8, -2.2, 11, -7, 14], [0.92, 1, 0, -1, -2.5, 1, -4], [1, 0, 0, 0, 0, 0, 0]],
    plan(C) {
      const P = new Plan(C), D = C.A.deck, I = new Item(C, D, D.userData.rest.clone()), top = arr(I.home), hi = arr(I.G.hi); void hi;
      // from the left, the palm over it: the thumb on its back end, the fingers round the front
      I.grip([0.55, 0.8, 0], [0, -0.12, -1], [0.4, 0, 2.8], { back: 3.2, palm: 0.7, open: 'cup' });
      const sweep = (d, u) => hand([top[0] + 0.6, top[1] + d, top[2] + 2.2 + u], [0.55, 0.62, 0.56], [0.25, -0.88, 0.4], 'flat');
      P.rest(0, 0.012).k(0.055, nudge(sweep(1, 5), [-1, -2, 3])).k(0.085, sweep(3.4, 0.4)).k(0.108, sweep(-1, 0)).k(0.13, sweep(-9, 0.6)).k(0.18, BELT('half')).k(0.2, BELT('cup'));
      // on the fingertips, palm up, going round; then turned over and slapped on
      const tip = (d) => { const p = add3(top, d); return hand(p, C.dir(0.32, [0.55, 0.45, 0.7]), C.dir(0.32, [-0.55, -0.1, 0.83]), mixShape('claw', 'cup', 0.5)); }; void tip;
      P.k(0.21, BELT(I.g.a)).k(0.31, I.at(C.dir(0.31, [1, -17, -8]), tilt(-10, 0, -20))).k(0.395, I.at(C.dir(0.395, [0, -10, 0]), tilt(-4, 0, -10))).k(0.455, I.at([0, -1.2, 5], tilt(6, 0, 0))).k(0.5, I.at()).k(0.522, I.at([0, 0, 0.3]), mixShape(I.g.a, 'flat', 0.6)).k(0.58, nudge(I.at([0, -4, 3]), [0, -2, 0]), 'rest').home(0.72, 0.79);
      return P.held(I, 0.205, 0.506, { turn: (x) => { const w = C.sstep(0.23, 0.42, x); return w > 0 && w < 1 ? tilt(0, 360 * w, 0) : null; } });
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C, D = A.deck; if (D) D.visible = T < 0.104 || T > 0.205;
      now(0.104, () => { if (D) vm.throwOff(D, V3(-150, 44, -16), V3(2, 7, 9), 0.75, 320); play('S_Switch', 0.8, 0.8); play('S_Blunt', 0.25, 1.7); jolt(-0.4); if (!C.empty) for (let i = 0; i < 3; i++) vm.fling(C.knife(), [1, 1, 1], 0xC9CED8, 0.1, D.userData.rest.clone(), V3(rnd(-120, -60), rnd(30, 90), rnd(-20, 10)), V3(rnd(-4, 4), rnd(10, 22), rnd(-4, 4)), 0.8, 230); });
      for (const t of [0.26, 0.32, 0.38]) now(t, () => play('S_Rack', 0.22, 2.1)); now(0.496, () => { play('S_MagIn', 0.85, 1.2); play('S_Blunt', 0.25, 1.5); jolt(1); });
      if (A.mag) A.mag.visible = C.empty ? T > 0.6 : (T < 0.09 || T > 0.6); now(0.605, () => { vm.cardT = 0.09; for (let i = 0; i < 5; i++) setTimeout(() => play('S_Rack', 0.3, 1.8 + i * 0.1), i * 35); });
    },
  },

  // ================================================================ a lever, a stack and three reels
  // the lever hauled like a gambler's, the reels go round; under them the spent stack is pulled and dropped, a fresh one pushed up, and the reels stop one by one
  charge: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0.5, -1.4, -4, 4, -8], [0.1, -1.6, -1, 3, 8, -20, 26], [0.17, -5, -1, 0.4, 15, -23, 22], [0.225, -2, -1, 3, 5, -20, 28], [0.33, -2, -1.4, 3.6, 8, -22, 40], [0.39, -2.4, -1.8, 5, 12, -22, 46], [0.48, -2, -1, 1, 6, -20, 32], [0.58, -2, -1, 0, 9, -22, 36], [0.635, -0.8, -0.8, 4.4, 3, -18, 27], [0.76, -1.2, -0.6, 1.6, 6, -10, 14], [0.9, 0.4, 0.3, -0.8, -2.5, 1, -4], [1, 0, 0, 0, 0, 0, 0]],
    haul: (C, x) => 66 * (C.sstep(0.095, 0.175, x) * (1 - C.sstep(0.195, 0.24, x)) - 0.16 * bump(x, 0.225, 0.25, 0.25, 0.3)),
    plan(C) {
      const P = new Plan(C), M = C.A.mag, I = new Item(C, M), lo = arr(I.G.lo), L = arr(C.A.lever.userData.rest), G = C.solid(C.A.lever), ln = G.hi.y;
      const knob = (x, off = 0) => { const a = this.haul(C, x) * Math.PI / 180; return hand([L[0] - ln * Math.sin(a) - 1.2, L[1] - 3.6 - off, L[2] + ln * Math.cos(a) - 3.2], [0.2, 0.5, 0.85], [0.1, 0.86, -0.5], 'grip'); };
      const fr = I.G.edge('front', lo[2] + 2.2); I.grip([0.2, 0.7, 0.68], [-0.74, 0.62, 0.1], [fr, -0.6, lo[2] + 2.4], { open: 'claw', back: 1.2 }); const open = mixShape(I.g.a, 'open', 0.5);
      P.rest(0, 0.012).k(0.07, knob(0.07, 1), 'open').k(0.092, knob(0.092)); for (const t of [0.12, 0.147, 0.175, 0.193]) P.k(t, knob(t)); P.k(0.225, nudge(knob(0.18), [-1, -3, -1]), 'open');
      P.k(0.3, I.at([0.6, -1.4, -0.6]), open).k(0.325, I.at()).k(0.35, I.at([-0.4, -1, -4])).k(0.385, I.at([-2, -10, -13], tilt(-10, 0, 10))).k(0.41, I.at([-5, -17, -18], tilt(-16, 0, 18)), open).k(0.445, BELT('half')).k(0.46, BELT(I.g.a));
      P.k(0.525, I.at(C.dir(0.525, [-1, -13, -6]), tilt(-18, 10, 6))).k(0.582, I.at([-0.6, -1.4, -8.4], tilt(-6, 0, 0))).k(0.632, I.at()).k(0.65, I.at([0, 0, 0.2])).home(0.77, 0.85); P.held(I, 0.323, 0.392); return P.held(I, 0.452, 0.655);
    },
    tick(C) {
      const { T, A, now, play, jolt, vm, dt } = C, M = A.mag; C.rx('lever', this.haul(C, T)); vm.reelA = vm.reelA || [0, 0, 0]; const stop = [0.69, 0.76, 0.83];
      for (let i = 0; i < 3; i++) if (T > 0.16 && T < stop[i]) vm.reelA[i] += dt * 1400; for (let i = 0; i < 3; i++) now(stop[i], () => { play('S_Chain', 0.35, 1 + i * 0.15); jolt(0.3); vm.reelA[i] = Math.round(vm.reelA[i] / 120) * 120; vm.reelSpin = Math.round(vm.reelA[i] / 120); });
      now(0.1, () => play('S_Rack', 0.8, 0.7)); now(0.17, () => { play('S_Rack', 0.5, 1); jolt(-0.6); }); now(0.24, () => play('S_Rack', 0.45, 1.5)); now(0.335, () => play('S_MagOut', 0.8)); M.visible = T < 0.392 || T > 0.452;
      now(0.392, () => vm.throwOff(M, V3(-120, 6, -20), V3(3, 1, 8), 0.75, 330)); now(0.628, () => { play('S_MagIn', 0.85, 0.9); jolt(1); }); now(0.832, () => { play('S_PowerUp', 0.4, 1.3); jolt(0.7); vm.emitP = 1.5; });
    },
  },

  // ================================================================ from the muzzle
  // the gun is drawn back and its mouth swung to the hand; the round is carried round to the front of it, run in and driven home, and the hand gives it a last knock
  muzzle: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 1, 1, -2, -6, 6, -5], [0.13, -9, -2.2, 3.4, 13, -38, 12], [0.22, -10, -1.8, 2, 9, -37, 8], [0.31, -10, -1.8, 2.8, 12, -39, 10], [0.38, -11.6, -1.8, 2.2, 10, -38, 9], [0.43, -14.4, -1.6, 3.4, 13, -37, 12], [0.5, -10.6, -1.8, 2.4, 9, -37, 8], [0.545, -9, -1.6, 0.6, 5, -35, 6], [0.62, -7, -1.4, 3, 12, -27, 2], [0.76, -3, -0.8, 3, 8, -10, -5], [0.9, 0.6, 0.3, -1.4, -4, 2, 2], [1, 0, 0, 0, 0, 0, 0]],
    plan(C) {
      const P = new Plan(C), M = C.A.mag, I = new Item(C, M), boom = C.name === 'Boomtown', lo = arr(I.G.lo), dan = !boom, t = 0.36, at = boom ? [8, 0, -5.2] : [2.4, 0, -3.8]; void lo;
      // carried from underneath: the palm up below it, the fingers up its far side, the thumb up the near one
      const f = C.dir(t, [0.3, 0.86, 0.3]); I.grip(f, C.dir(t, [-0.12, -0.3, 0.95]), at, { open: 'claw', back: 1.6 }); const V = (x, d) => C.dir(x, d);
      if (C.empty) {
        P.leave(0.015, 0.1).k(0.125, BELT(I.g.a)).k(0.215, I.at(add3([17, 0, 0], V(0.215, [2, -9, -15])), tilt(-14, 26, -14))).k(0.3, I.at([18, -0.6, -0.8], tilt(-3, 4, -4))).k(0.345, I.at([13, 0, 0])).k(0.43, I.at([0, 0, 0], tilt(0, 0, dan ? 0 : -24))).k(0.455, I.at([0, 0, 0], dan ? null : tilt(0, 0, 0)));
        P.held(I, 0.115, 0.46);
      } else { P.leave(0.015, 0.09, 'open').k(0.15, nudge(I.at(), V(0.15, [0, -4, -5])), mixShape(I.g.a, 'open', 0.5)).k(0.19, I.at()).k(0.27, I.at([11, 0, 0.4], tilt(0, 0, 40))).k(0.335, I.at([12.4, 0, 0.4], tilt(0, 0, 70))).k(0.43, I.at()).k(0.455, I.at()); P.held(I, 0.188, 0.46); }
      // a knock with the flat of the hand: on the nose of the bundle, on the flank of the rocket
      const n = boom ? [9, -5.6, 1] : [9.2, 0, 0], N = boom ? [0, 1, -0.1] : [-1, 0.1, 0], F = boom ? [0.35, 0.05, 0.93] : V(0.54, [0.1, 0.55, 0.83]), H = arr(I.home), hit = (d) => hand(add3(add3(H, n), N, -2.3 - d), F, N, 'flat');
      P.k(0.5, hit(9)).k(0.54, hit(0)).k(0.558, hit(0.3)).k(0.63, nudge(hit(5), V(0.63, [-4, -3, -8])), 'rest').home(0.79, 0.86); return P;
    },
    tick(C) {
      const { T, A, now, play, jolt } = C, boom = C.name === 'Boomtown'; if (A.mag) A.mag.visible = C.empty ? T > 0.115 : true;
      now(0.2, () => play('S_Switch', 0.35, 1.2)); if (C.empty) now(0.34, () => play('S_Switch', 0.5, 0.9)); else now(0.2, () => play('S_MagOut', 0.4, 0.8));
      now(0.35, () => play('S_Chain', 0.25, 0.7)); now(0.425, () => { play('S_MagIn', 0.95, 0.8); jolt(1.2); }); if (boom) now(0.455, () => play('S_Rack', 0.5, 0.8)); now(0.538, () => { play('S_Blunt', 0.5, 0.9); play('S_ShellIn', 0.6, 0.6); jolt(0.9); }); now(0.88, () => { play('S_Rack', 0.5, 0.7); jolt(0.4); });
    },
  },

  // ================================================================ a blunderbuss
  // a bag of powder and shot down the bell, the ramrod drawn, two strokes, and back where it lives. In a hurry the rod stays and the barrel is thumped instead
  ram: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 1, -2, -6, 5, -5], [0.14, -12, 3, 1, 14, -37, 14], [0.25, -13, 4.4, -1.6, 19, -40, 11], [0.34, -13.4, 4.4, -2.6, 16, -38, 13], [0.43, -13, 4.6, -1, 20, -40, 10], [0.515, -15.6, 4.6, -3.2, 15, -37, 14], [0.57, -13, 4.6, -1, 20, -40, 10], [0.635, -16, 4.6, -3.6, 14, -37, 15], [0.715, -11.6, 3.6, 0.6, 18, -34, 9], [0.83, -3, 0.6, 3, 7, -8, -6], [0.92, 0.6, 0.3, -1.6, -5, 2, 1], [1, 0, 0, 0, 0, 0, 0]],
    plan(C) {
      const P = new Plan(C), M = C.A.mag, I = new Item(C, M), R = C.A.rod, quick = C.quick = C.dur < 1.05 || !R, H = arr(I.home), mouth = add3(H, [17, -0.6, 1.6]);
      I.grip(C.dir(0.22, [0.35, 0.86, 0.12]), C.dir(0.22, [-0.24, -0.1, 0.96]), [-0.4, 0, -2.6], { back: 3.4, open: 'flat', shut: 'cup', once: true });
      const away = (d, r) => I.at(add3(add3(mouth, H, -1), d), r); P.leave(0.015, 0.095).k(0.115, BELT(I.g.a)).k(0.19, away(C.dir(0.19, [0, -11, -10]), tilt(-10, 0, -16))).k(0.25, away(C.dir(0.25, [2, -4, 1]))).k(0.29, away([0.4, -0.6, 1.4], tilt(0, 30, 50)), mixShape(I.g.a, 'flat', 0.3)).k(0.315, away([0.6, -1.4, 2], tilt(0, 40, 70)), mixShape(I.g.a, 'flat', 0.7)); P.held(I, 0.105, 0.295);
      if (quick) { const h = (d) => hand([25, -5 - d, 8.4], [0.35, 0.1, 0.93], [0, 1, 0], 'flat'); P.k(0.42, h(6)).k(0.5, h(0)).k(0.52, h(0.3)).home(0.78, 0.86); return P; }
      const rr = arr(R.userData.rest), J = new Item(C, R, R.userData.rest.clone()), g = C.solid(R), nose = arr(g.lo)[0]; void nose; const bz = H[2] - 3.4 + 0.2, fr = C.dir(0.45, [0.1, 0.86, 0.5]);
      J.grip(fr, palmOf([1, 0, 0], fr), [arr(g.hi)[0] + 26, 0, arr(g.mid)[2] - 0.6], { back: 3, open: 'claw' }); void rr;
      const A = C.Q = [[0.365, [0, 0, 0]], [0.415, [24, 0, 0]], [0.455, [34, 0, bz]], [0.515, [8, 0, bz]], [0.572, [30, 0, bz]], [0.635, [7, 0, bz]], [0.688, [34, 0, bz]], [0.722, [25, 0, 0]], [0.768, [0, 0, 0]]];
      P.k(0.345, nudge(J.at(), C.dir(0.35, [0, -2, -3])), LOOSE); for (const [t, d] of A) P.k(t, J.at(d)); P.held(J, 0.362, 0.772); P.home(0.83, 0.88); return P;
    },
    tick(C) {
      const { T, A, now, play, jolt } = C, M = A.mag, H = arr(C.home), fall = Math.pow(C.sstep(0.295, 0.38, T), 1.3);
      if (M) { M.visible = T > 0.105 && T < 0.39; if (T >= 0.295) M.position.copy(U3(add3(add3(H, [17, -0.6, 2.8]), [-18, 0.6, -2.8], fall))); }
      now(0.15, () => play('S_Switch', 0.35, 1.2)); now(0.37, () => { play('S_ShellIn', 0.8, 0.55); jolt(0.4); });
      if (!C.quick) { now(0.37, () => play('S_Chain', 0.3, 1.5)); now(0.512, () => { play('S_ShellIn', 0.85, 0.7); jolt(0.9); }); now(0.632, () => { play('S_MagIn', 0.8, 0.7); jolt(1.1); }); now(0.766, () => play('S_Rack', 0.4, 1.5)); } else now(0.498, () => { play('S_Blunt', 0.6, 0.8); jolt(1.2); });
      now(0.9, () => { play('S_Rack', 0.7, 1.25); jolt(0.4); });
    },
  },

  // ================================================================ a drum of six grenades
  // swung out, emptied over the shoulder, fed all at once from a ring, set turning with the fingertips and flicked shut
  sixer: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.04, 0, 1, -2, -6, 6, -14], [0.105, -2, -2, 3, 14, -18, 42], [0.17, -6, -2, 4.4, 42, -14, 28], [0.23, -4, -2.4, 3, 28, -8, 34], [0.33, -1, -5, 1.4, 4, 8, 38], [0.42, -0.6, -5.4, 0.4, -2, 12, 40], [0.475, 1.2, -5, -2.6, 1, 12, 41], [0.545, -1, -4.4, 1.6, 8, 8, 42], [0.62, -1.6, -3, 2.6, 13, -4, 42], [0.68, -1.4, -2, 2.8, 14, -10, 38], [0.725, 0.8, 1.4, 1.6, 4, 2, -16], [0.81, -0.5, 0.4, 1.4, 3, 0, 2], [0.91, 0.3, 0, -0.9, -3.5, 0, 1.4], [1, 0, 0, 0, 0, 0, 0]],
    swing: [1.5, -13, -3.4],
    plan(C) {
      const S = this.swing, P = new Plan(C), I = new Item(C, C.A.mag, C.cyl.clone().add(U3(S))), c = add3(arr(C.cyl), S);
      I.grip(C.dir(0.47, [0.84, 0.5, 0.12]), C.dir(0.47, [-0.25, 0.3, 0.9]), [-13, 0, -1.5], { back: 2.4, open: 'cup' });
      P.leave(0.015, 0.11, 'claw').k(0.2, BELT('claw')).k(0.215, BELT(I.g.a)).k(0.325, I.at(C.dir(0.325, [-13, -9, -8]), tilt(-10, 20, -40))).k(0.415, I.at([-14, -0.8, -0.3], tilt(-1, 3, -18))).k(0.475, I.at()).k(0.505, I.at([0, 0, 0], tilt(0, 0, -30))).k(0.55, I.at([-16, -6, 2], tilt(5, 14, -20)));
      const brush = (t, d) => hand(add3(c, C.dir(t, d)), C.dir(t, [0.3, 0.92, -0.2]), C.dir(t, [0.05, -0.2, -0.97]), mixShape('flat', 'rest', 0.5));
      P.k(0.6, brush(0.6, [2, -12, 9.6])).k(0.645, brush(0.645, [2, -14, -1])).k(0.7, BELT('rest', -11)).home(0.84, 0.91); return P.held(I, 0.205, 0.552);
    },
    tick(C) {
      const { T, A, sstep, now, play, jolt, vm } = C, open = sstep(0.07, 0.125, T) * (1 - sstep(0.69, 0.728, T)), S = this.swing; if (A.cyl) A.cyl.position.add(U3(S).multiplyScalar(open * (1 + 0.06 * bump(T, 0.11, 0.13, 0.135, 0.17)))); if (A.rims) A.rims.visible = T < 0.165 || T >= 0.505;
      now(0.03, () => play('S_Switch', 0.45, 1.1)); now(0.115, () => { play('S_Rack', 0.6, 0.9); jolt(-0.5); });
      now(0.165, () => { play('S_HullDrop', 1, 0.8); jolt(-0.9); const p = A.cyl.position.clone(); for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3 + Math.PI / 2; C.hull(p.clone().add(U3([-9, Math.cos(w) * 5.4, Math.sin(w) * 5.4])), 2.1, 5, null, V3(Math.cos(w) * 16 - 14, rnd(16, 34), rnd(54, 84))); } });
      if (A.loaderRounds) A.loaderRounds.visible = T < 0.505; if (A.mag) A.mag.visible = T > 0.205 && T < 0.552;
      now(0.42, () => play('S_ShellIn', 0.45, 1.1)); now(0.47, () => { play('S_MagIn', 0.95, 0.75); jolt(1); }); now(0.5, () => play('S_Rack', 0.45, 1.4)); now(0.552, () => { vm.throwOff(A.mag, V3(-90, 34, 24), V3(5, 3, 8), 0.8, 330); play('S_Switch', 0.4, 1.1); });
      if (T > 0.612 && T < 0.82) { vm.cylFree = true; vm.cylTarget -= C.dt * 24 * (1 - sstep(0.64, 0.82, T) * 0.8); } for (let i = 0; i < 4; i++) now(0.615 + i * 0.024, () => play('S_Rack', 0.32, 1.7 + i * 0.12));
      now(0.722, () => { play('S_Rack', 0.95, 0.8); jolt(1.4); }); if (T >= 0.82) C.lockCyl();
    },
  },

  // ================================================================ a clip from above
  // it jumps out by itself with a ring; eight fresh rounds are pressed down with the thumb, and the hand is snatched away before the bolt bites it
  clip: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0.4, -1.6, -7, 3, -6], [0.1, -2, -1, 4.6, 24, -8, -2], [0.18, -3, -2, 1.4, 14, -14, 6], [0.3, -3, -2.4, 0, 8, -17, 14], [0.4, -3, -2.2, 1, 9, -17, 16], [0.48, -3, -2, -3.4, 3, -15, 12], [0.56, -1.4, -1.2, 2.6, 13, -9, 4], [0.66, -1, -0.6, 0.8, 6, -4, 4], [0.8, 0.6, 0.3, -0.8, -3.4, 1.4, -4], [0.92, 0, 0, 0.2, 0.7, 0, 1], [1, 0, 0, 0, 0, 0, 0]],
    plan(C) {
      const P = new Plan(C), I = new Item(C, C.A.mag), f = C.dir(0.42, [0.55, 0.8, -0.1]);
      // held by its flanks from the left and above: the fingers round its nose, the thumb on top
      I.grip(f, C.dir(0.42, [0.1, 0.1, -1]), [0.2, -0.6, 1.2], { back: 5.4, palm: 2.6, open: 'cup' });
      P.leave(0.012, 0.095).k(0.12, BELT(I.g.a)).k(0.225, I.at(C.dir(0.225, [1, -15, -8]), tilt(-22, 6, -10))).k(0.32, I.at([0, -5, 8.6], tilt(-20, 0, -8))).k(0.4, I.at([0, 0, 4.6], tilt(-4, 0, 0))).k(0.43, I.at([0, 0, 3.6])).k(0.482, I.at()).k(0.492, I.at([0, 0, 0.1])).k(0.525, nudge(I.at([0, 0, 0]), C.dir(0.52, [2, -7, 5])), 'open').home(0.68, 0.75);
      return P.held(I, 0.105, 0.495);
    },
    tick(C) {
      const { T, A, sstep, now, play, jolt, vm, empty } = C, M = A.mag, t0 = empty ? 0.03 : 0.085; if (A.slide) A.slide.position.add(U3([-5.6 * (T < 0.45 ? sstep(empty ? 0 : 0.045, empty ? 0.01 : 0.08, T) : 1 - sstep(0.528, 0.548, T)), 0, 0]));
      if (M) M.visible = T < t0 ? !empty : T > 0.105; now(t0, () => { if (!empty) vm.throwOff(M, V3(-26, 118, 12), V3(-9, 2, 4)); else if (A.husk) { A.husk.visible = true; vm.throwOff(A.husk, V3(26, 112, 6), V3(-12, 3, 6)); } play('S_Coin', 0.5, 2.1); play('S_ShellDrop', 0.5, 1.7); jolt(-0.5); }); if (A.husk) A.husk.visible = false;   // the ring everyone knows
      now(0.2, () => play('S_Switch', 0.35, 1.4)); now(0.4, () => play('S_ShellIn', 0.5, 1.3)); now(0.478, () => { play('S_MagIn', 0.9, 1.15); jolt(0.9); }); now(0.542, () => { play('S_Rack', 0.95, 1.05); jolt(-1); });
    },
  },

  // ================================================================ two magazines taped together
  // drawn down, rolled over in the fingers, and the full one pushed home: nothing is thrown away
  taped: {
    gun(C) { return C.rows || (C.rows = [[0, 0, 0, 0, 0, 0, 0], [0.045, -1, 0.8, -1.4, -5, 4, -12], [0.12, -1, -3, 4.2, 15, -13, 38], [0.19, -2.6, -2.2, 1.8, 11, -9, 32], [0.3, -2.2, -2.8, 2.8, 15, -12, 40], [0.4, -2.6, -2.5, 0.4, 18, -10, 34], [0.455, -0.8, -2, 4.6, 8, -8, 27], [0.52, -1.6, -1.8, 0.6, 12, -7, 27], [0.553, -1, -1.4, 4, 6, -6, 22], ...RELOADS.mag.rows[C.empty ? 'rack' : 'none'], ...RELOADS.mag.rows.done]); },
    plan(C) {
      const P = new Plan(C), I = new Item(C, C.A.mag), H = arr(I.home), D = C.dir(0.25, [0, -13, 1]); I.grip([0.2, 0.7, 0.68], [-0.74, 0.62, 0.1], [I.G.edge('front', -7.2), -1.2, -7.2], { open: 'claw', back: 1.2 }); const loose = mixShape(I.g.a, 'open', 0.35);
      P.rest(0, 0.015).k(0.06, nudge(I.at(), [2, -5, -2]), 'open').k(0.092, I.at()).k(0.115, I.at([-0.3, -0.6, -3])).k(0.2, I.at(add3(D, [0, 0, -3]), tilt(-10, 0, 10))).k(0.27, I.at(add3(D, [1, 0, 2]), tilt(-14, 0, -8)), loose).k(0.34, I.at(add3(D, [0.6, 3, -2]), tilt(-10, 0, 6))).k(0.405, I.at([-0.6, -0.4, -7], tilt(-5, 0, 0))).k(0.452, I.at()).k(0.47, I.at()); P.held(I, 0.09, 0.476, { turn: (x) => { const w = C.sstep(0.195, 0.345, x); return w > 0 ? tilt(0, 0, -180 * w) : null; } });
      const low = [-0.12, -0.05, -1], pm = (d) => hand(add3([H[0] - 0.6, H[1] + 1.5, H[2] - 13.4], low, d), [0.93, 0.25, 0.2], low.map((v) => -v), 'flat'); P.k(0.52, pm(8)).k(0.55, pm(2.3)).k(0.566, pm(2.5));
      if (C.empty) { const c = C.spot('charge'), hook = (b, a) => hand([c[0] + 1.8 - b, c[1] - 3.4, c[2] - 6.2], [0.3, 0.4, 0.86], [-0.86, 0.45, 0.2], a); P.k(0.625, nudge(hook(0, LOOSE), [3, -3, -2])).k(0.655, hook(0, 'half')).k(0.7, hook(5.5, 'half')).k(0.716, hook(6, mixShape('half', LOOSE, 0.6))).k(0.77, nudge(hook(4, 'rest'), [0, -5, -6])).home(0.85, 0.9); } else { P.warp = [[0, 0], [0.62, 0.565], [1, 1]]; P.home(0.8, 0.88); }
      return P;
    },
    tick(C) {
      const { T, A, now, play, jolt } = C; now(0.1, () => play('S_MagOut', 0.8, 1.05)); now(0.235, () => play('S_Switch', 0.4, 1.5)); now(0.3, () => play('S_ShellIn', 0.3, 1.6)); now(0.45, () => { play('S_MagIn', 0.95, 1.05); jolt(1); }); now(0.548, () => { play('S_MagIn', 0.6, 0.78); play('S_Blunt', 0.25, 1.6); jolt(0.85); });
      if (C.empty) { const p = bump(T, 0.655, 0.7, 0.714, 0.735); if (A.charge) A.charge.position.add(U3([-5.5 * p, 0, 0])); now(0.69, () => play('S_Rack', 0.8)); now(0.733, () => { play('S_Rack', 0.5, 1.4); jolt(0.7); }); }
    },
  },

  // ================================================================ a belt out of a box
  // the cover thrown up, the empty box taken off and slung, a full one hung on, the belt patted into its tray, the cover beaten shut and the handle hauled
  box: {
    gun(C) { return C.rows || (C.rows = [[0, 0, 0, 0, 0, 0, 0], [0.03, 0, 0.6, -1.6, -3, 3, -8], [0.085, -2, -1.4, 3, 5, -19, 36], [0.14, -2, -1, 1.4, 3, -18, 30], [0.2, -2, -0.4, 4.4, 8, -19, 45], [0.27, -2.4, -0.6, 2, 5, -16, 30], [0.37, -2, -1.4, 2.2, 6, -19, 37], [0.445, -2, -1.2, 0, 7, -19, 38], [0.48, -2, -1, 4, 3, -17, 31], [0.56, -2, -1, 2.4, 5, -17, 34], [0.62, -1.6, -0.8, 3.4, 8, -15, 30], [0.645, -1.4, -0.8, -1.4, -3, -14, 28], ...(C.empty ? [[0.71, -2, -1, 2, 5, -9, 22], [0.77, -5, -1, 1.2, 10, -6, 16], [0.81, -0.4, -0.6, 2, 4, -4, 12]] : [[0.74, -2, -1, 1.8, 4, -9, 18]]), [0.9, 0.4, 0.3, -0.7, -2.6, 1, -4], [0.96, 0, 0, 0.2, 0.6, 0, 0.6], [1, 0, 0, 0, 0, 0, 0]]); },
    lid: (C, x) => -58 * C.sstep(0.075, 0.115, x) * (1 - C.sstep(0.605, 0.642, x)) - 9 * bump(x, 0.11, 0.13, 0.13, 0.17) - 5 * bump(x, 0.2, 0.22, 0.22, 0.27),
    plan(C) {
      const P = new Plan(C), I = new Item(C, C.A.mag), H = arr(C.A.cover.userData.rest);
      // the palm under it, the thumb up its near side
      const f = C.dir(0.36, [0.3, 0.9, 0.25]); I.grip(f, C.dir(0.36, [-0.12, -0.25, 0.96]), [0, -3.4, -10], { open: 'claw', back: 1.4 });
      // the fingers under the near edge of the cover (or the palm on top of it), wherever it has swung to
      const on = (x, top = 0, off = 0) => { const a = this.lid(C, x) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), l = -13, z = top ? 1.6 : -0.4, N = top ? [n, 0, -c] : [-n * 0.8, 0.3, c * 0.8]; return hand([H[0] + l * c - z * n - N[0] * (2.3 + off), top ? -1.6 : -4.4, H[2] + l * n + z * c - N[2] * (2.3 + off)], top ? [0.5, 0.85, -0.1] : [0.45, 0.75, 0.45], N, top ? mixShape('flat', 'rest', 0.3) : 'rest'); };
      P.rest(0, 0.01).k(0.05, on(0.05, 0, 3), LOOSE).k(0.072, on(0.072)).k(0.09, on(0.09)).k(0.105, on(0.105, 0, 0.5)).k(0.135, nudge(I.at(), C.dir(0.135, [0, -5, -5])), LOOSE).k(0.165, I.at()).k(0.185, I.at([0, -1.4, -1.6])).k(0.215, I.at(C.dir(0.215, [-1, -16, 2]), tilt(0, 0, -8))).k(0.24, I.at(C.dir(0.24, [-3, -30, -5]), tilt(0, 0, -16)), mixShape(I.g.a, 'open', 0.4)).k(0.27, BELT('half')).k(0.285, BELT(I.g.a));
      P.k(0.345, I.at(C.dir(0.345, [1, -19, -1]), tilt(-10, 12, -8))).k(0.415, I.at(C.dir(0.415, [0, -9, 2]), tilt(-4, 3, -3))).k(0.478, I.at()).k(0.495, I.at()); P.held(I, 0.163, 0.217); P.held(I, 0.28, 0.5);
      // the belt laid in its tray with the fingertips, twice
      const pat = (d) => hand([6.4, -10.4 - d, 7.6 + d * 0.4], [0.5, 0.45, 0.74], [-0.05, 0.86, -0.5], mixShape('flat', 'rest', 0.4)); P.k(0.535, pat(2.4)).k(0.55, pat(0)).k(0.565, pat(1.5)).k(0.578, pat(0));
      P.k(0.602, on(0.6, 1, 1.5)).k(0.622, on(0.622, 1)).k(0.642, on(0.642, 1)).k(0.655, on(0.655, 1, 0.3));
      if (C.empty) { const c = C.spot('charge'), hook = (b, a) => hand([c[0] + 1.8 - b, c[1] - 3.6, c[2] - 6], [0.3, 0.4, 0.86], [-0.86, 0.45, 0.2], a); P.k(0.7, nudge(hook(0, LOOSE), [2, -3, -2])).k(0.722, hook(0, 'half')).k(0.77, hook(5.5, 'half')).k(0.783, hook(6, mixShape('half', LOOSE, 0.6))).home(0.88, 0.93); } else P.home(0.82, 0.9);
      return P;
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C, M = A.mag; C.rx('cover', this.lid(C, T)); M.visible = T < 0.217 || T > 0.28;
      now(0.075, () => play('S_Rack', 0.5, 1.5)); now(0.112, () => play('S_Switch', 0.5, 0.8)); now(0.18, () => { play('S_MagOut', 0.8, 0.85); jolt(-0.4); }); now(0.217, () => vm.throwOff(M, V3(-130, 4, -18), V3(2.5, 1, 6), 0.75, 330));
      now(0.36, () => play('S_Chain', 0.35, 1.1)); now(0.474, () => { play('S_MagIn', 0.9, 0.85); jolt(1); }); now(0.55, () => play('S_ShellIn', 0.4, 1.5)); now(0.578, () => play('S_ShellIn', 0.4, 1.3)); now(0.638, () => { play('S_Rack', 0.9, 0.75); play('S_Blunt', 0.35, 1.2); jolt(1.4); });
      if (C.empty) { const p = bump(T, 0.722, 0.77, 0.784, 0.806); if (A.charge) A.charge.position.add(U3([-5.5 * p, 0, 0])); now(0.76, () => play('S_Rack', 0.85, 0.9)); now(0.804, () => { play('S_Rack', 0.55, 1.2); jolt(0.8); }); }
    },
  },

  // ================================================================ a drum on top
  // twisted loose, lifted off and slung away, the next one hooked over and turned home, set going round with the flat of the hand; and a turn of the crank
  drumtop: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.035, 4, -0.6, -4.6, -3, -10, 12], [0.09, 6, -1, -5, 3, -18, 28], [0.15, 6, -1.4, -3, 0, -20, 34], [0.24, 6, -0.8, -5, 2, -17, 24], [0.36, 6, -1.2, -3.6, 4, -19, 31], [0.44, 6, -1, -6.4, -1, -19, 28], [0.48, 6, -1, -3.8, 3, -19, 31], [0.56, 6, -1, -5, 1, -18, 27], [0.7, 6, -1, -4.4, 2, -19, 28], [0.87, 5, -0.8, -3.8, 2, -15, 22], [0.95, 1.4, 0, -1.6, -1.5, -3, 3], [1, 0, 0, 0, 0, 0, 0]],
    plan(C) {
      const P = new Plan(C), I = new Item(C, C.A.mag), H = arr(I.home); I.grip([0.05, 0.62, 0.78], [-0.93, 0.32, -0.1], [4.6, -0.9, -0.4], { open: 'claw', back: 1.4 }); const open = mixShape(I.g.a, 'open', 0.4);
      P.rest(0, 0.01).k(0.05, nudge(I.at(), C.dir(0.05, [0, -4, -4])), LOOSE).k(0.075, I.at([0, -0.6, 0]), open).k(0.085, I.at()).k(0.12, I.at([0, 0, 0], tilt(-32, 0, 0))).k(0.138, I.at([0, -1, 1.6], tilt(-34, 0, 0))).k(0.17, I.at(C.dir(0.17, [-1, -13, 2]), tilt(-30, -8, 0))).k(0.195, I.at(C.dir(0.195, [-4, -27, -6]), tilt(-24, -14, 0)), open).k(0.217, BELT('half')).k(0.228, BELT(I.g.a));
      P.k(0.29, I.at(C.dir(0.29, [2, -17, -8]), tilt(-10, 14, -8))).k(0.38, I.at(C.dir(0.395, [1, -8, 4]), tilt(10, 4, -4))).k(0.445, I.at([0, -0.6, 1.4], tilt(32, 0, 0))).k(0.462, I.at([0, 0, 0], tilt(30, 0, 0))).k(0.487, I.at()); P.held(I, 0.083, 0.172); P.held(I, 0.222, 0.492);
      const flat = (u, off) => hand([H[0] - 2.4, H[1] - 5.2 - off, H[2] + u], [0.35, -0.1, 0.93], [0, 1, 0.05], 'flat'); P.k(0.52, flat(4.5, 1.6)).k(0.535, flat(3, 0)).k(0.575, flat(-6.5, 0)).k(0.6, flat(-10, 2.4), LOOSE).home(0.665, 0.7); return P;
    },
    tick(C) {
      const { T, A, now, play, jolt, vm, sstep } = C, M = A.mag; M.visible = T < 0.172 || T > 0.222; if (A.wheel) { const k = sstep(0.532, 0.76, T); A.wheel.rotation.x = -Math.PI * 4 * k * (2 - k); }   // on its own axle (NOTES 540)
      now(0.1, () => play('S_Switch', 0.6, 0.8)); now(0.135, () => { play('S_MagOut', 0.8, 0.9); jolt(-0.4); }); now(0.172, () => vm.throwOff(M, V3(-150, 30, -14), V3(1.5, 9, 3), 0.75, 330));
      now(0.46, () => { play('S_MagIn', 0.9, 0.85); jolt(1); }); now(0.485, () => play('S_Rack', 0.5, 1.2)); now(0.54, () => play('S_Chain', 0.45, 1.4));
      if (T > 0.76 && T < 0.95) { vm.crankA = (vm.crankA || 0) + C.dt * 620; vm.spinSpeed = Math.max(vm.spinSpeed, 500); } now(0.78, () => play('S_Rack', 0.7, 0.9)); now(0.88, () => play('S_Rack', 0.4, 1.6));
    },
  },

  // ================================================================ a box on top
  // rocked forward off its lug and slung away, the next hooked in at the front, rocked back and slapped flat, and the big wooden handle hauled
  topbox: {
    gun(C) { return C.rows || (C.rows = [[0, 0, 0, 0, 0, 0, 0], [0.04, 0, 0.6, -2, -4, 3, -6], [0.09, -2, -1, -3.4, 4, -12, 10], [0.15, -2.6, -1, -1.6, 11, -14, 16], [0.21, -3, -0.6, -4.4, 5, -13, 10], [0.33, -3, -1, -5, 2, -15, 14], [0.42, -3, -1.2, -3.8, 8, -15, 18], [0.485, -3, -1, -6.2, 2, -14, 13], [0.53, -3, -1, -4.4, 5, -13, 15], [0.565, -3, -1, -7.6, -2, -12, 11], [0.61, -2.6, -1, -2.8, 5, -12, 16], ...(C.empty ? [[0.68, -3, -1, -2.4, 7, -12, 18], [0.735, -6.4, -1, -2, 12, -11, 20], [0.775, -1.4, -0.6, -0.4, 4, -8, 12]] : []), [0.88, 0.4, 0.2, -0.9, -3, 1, -4], [0.95, 0, 0, 0.2, 0.6, 0, 0.6], [1, 0, 0, 0, 0, 0, 0]]); },
    plan(C) {
      const P = new Plan(C), I = new Item(C, C.A.mag), H = arr(I.home); I.grip([0.6, 0.08, 0.8], [0, 1, 0], [-1, -2.3, 5], { open: 'claw' }); const open = mixShape(I.g.a, 'open', 0.4);
      P.rest(0, 0.012).k(0.05, nudge(I.at(), C.dir(0.05, [1, -4, -4])), LOOSE).k(0.08, I.at([0, -0.5, 0]), open).k(0.092, I.at()).k(0.14, I.at([2.6, 0, 1.4], tilt(-26, 0, 0))).k(0.175, I.at(C.dir(0.175, [1, -11, 5]), tilt(-24, -8, -6))).k(0.2, I.at(C.dir(0.2, [-3, -26, -1]), tilt(-16, -14, -12)), open).k(0.235, BELT('half')).k(0.25, BELT(I.g.a));
      P.k(0.33, I.at(C.dir(0.33, [2, -16, -8]), tilt(-22, 12, -8))).k(0.41, I.at([4, -1.6, 7.4], tilt(-32, 0, 0))).k(0.445, I.at([2.6, 0, 2.2], tilt(-26, 0, 0))).k(0.488, I.at()).k(0.5, I.at()); P.held(I, 0.09, 0.178); P.held(I, 0.24, 0.505);
      const top = (d) => hand([H[0] - 2.4, H[1] - 0.8, H[2] + 15.2 + d], [0.42, 0.9, -0.1], [0, 0, -1], 'flat'); P.k(0.54, top(5)).k(0.567, top(0)).k(0.58, top(0.3));
      if (C.empty) { const c = [2, -7, 9.8], hook = (b, a) => hand([c[0] + 1.6 - b, c[1] - 1.6, c[2] - 4.6], [0.25, 0.3, 0.92], [-0.93, 0.2, 0.2], a); P.k(0.64, nudge(hook(0, LOOSE), [3, -3, -1])).k(0.672, hook(0, 'grip')).k(0.735, hook(6, 'grip')).k(0.75, hook(6.4, mixShape('grip', LOOSE, 0.6))).home(0.86, 0.92); } else P.home(0.76, 0.85);
      return P;
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C, M = A.mag; M.visible = T < 0.178 || T > 0.24; now(0.11, () => play('S_Rack', 0.4, 1.2)); now(0.178, () => { vm.throwOff(M, V3(-150, 40, -6), V3(5, 1, 3), 0.75, 330); play('S_MagOut', 0.95, 0.75); });
      now(0.44, () => play('S_Rack', 0.4, 1.3)); now(0.485, () => { play('S_MagIn', 1, 0.72); jolt(0.9); }); now(0.565, () => { play('S_ShellIn', 0.9, 0.6); play('S_Blunt', 0.35, 1.2); jolt(1.2); });
      if (C.empty) { const p = bump(T, 0.672, 0.735, 0.75, 0.772); if (A.charge) A.charge.position.add(U3([-6 * p, 0, 0])); now(0.72, () => play('S_Rack', 0.9, 0.8)); now(0.77, () => { play('S_Rack', 0.6, 1.1); jolt(0.9); }); }
    },
  },

  // ================================================================ a crossbow
  // two fingers over the string, hauled back onto the nut; a bolt off the quiver, rolled between the fingers and laid in the groove
  bow: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.05, 1, 0, -1.4, -5, 3, -6], [0.14, 0, -1, 2, 10, -14, 18], [0.27, -3.6, -1, 1.4, 14, -17, 24], [0.4, -5, -1, 1.4, 11, -16, 22], [0.455, -1.6, -1, 3, 14, -16, 25], [0.6, -3, -1, 1.4, 9, -15, 20], [0.74, -2.6, -1, 0.8, 8, -14, 20], [0.8, -2, -1, 2.6, 11, -11, 16], [0.92, 0.4, 0, -0.8, -3, 1, -4], [1, 0, 0, 0, 0, 0, 0]],
    draw: (C, x) => C.sstep(0.125, 0.4, x),
    plan(C) {
      const P = new Plan(C), Q = C.A.quarrel, I = new Item(C, Q, Q.userData.rest.clone()), B = C.vm.bowStr;
      // on the near half of the string, a little off its middle
      const on = (x, d = [0, 0, 0]) => { const m = arr(B.rest.clone().lerp(B.nut, this.draw(C, x))), tp = arr(B.tips[0].x < 0 ? B.tips[0] : B.tips[1]), k = 4.6 / Math.max(6, Math.abs(tp[1] - m[1])); return hand(add3(add3(m, tp.map((v, i) => (v - m[i]) * k)), [1.5 + d[0], -1 + d[1], -6.4 + d[2]]), [0.12, 0.3, 0.95], [-0.96, 0.05, 0.12], 'claw'); };
      if (B) { P.rest(0, 0.012).k(0.07, on(0.07, [3, -2, -2]), LOOSE).k(0.11, on(0.11)); for (const t of [0.16, 0.21, 0.26, 0.31, 0.36, 0.4]) P.k(t, on(t)); P.k(0.425, on(0.42, [1, -1, 0]), LOOSE); }
      I.grip([0.78, 0.1, 0.62], [-0.05, 1, -0.12], [-10.4, -0.9, -0.2], { back: 5, palm: 1.2, open: 'cup' });
      P.k(0.485, BELT('half')).k(0.5, BELT(I.g.a)).k(0.6, I.at(C.dir(0.595, [2, -12, -6]), tilt(-12, 12, 0))).k(0.695, I.at([-3, -1.6, 4], tilt(-5, 2, 0))).k(0.775, I.at()).k(0.79, I.at([0, 0, 0.1])).home(0.87, 0.925); return P.held(I, 0.49, 0.8, { turn: (x) => { const w = C.sstep(0.53, 0.7, x); return w > 0 && w < 1 ? tilt(0, 0, 360 * w) : null; } });
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C; if (vm.bowStr) vm.setBow(this.draw(C, T)); if (A.quarrel) A.quarrel.visible = T > 0.49;
      now(0.13, () => play('S_Chain', 0.3, 0.8)); now(0.395, () => { play('S_Rack', 0.7, 1.2); jolt(0.7); }); now(0.57, () => play('S_Switch', 0.25, 1.8)); now(0.772, () => { play('S_ShellIn', 0.7, 1.3); jolt(0.5); });
    },
  },

  // ================================================================ a pair of dice
  // shaken in the hand, thrown into the cup, the palm clapped over its mouth and the cup shaken
  dice: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0.6, -1.4, -6, 3, -6], [0.13, -8, -3, -7, 30, -14, 8], [0.26, -9, -3.6, -10, 38, -16, 10], [0.39, -9, -4, -11, 42, -16, 12], [0.47, -9, -3.6, -9, 41, -16, 11], [0.565, -9, -3.8, -12.4, 45, -16, 12], [0.61, -8.8, -3.8, -10, 42, -16, 13], [0.65, -9.6, -3.8, -11.4, 38, -16, 14], [0.688, -8.4, -3, -5.4, 47, -14, 6], [0.725, -9.4, -4.4, -12, 37, -18, 18], [0.762, -8.4, -3, -5.4, 47, -14, 6], [0.8, -8.8, -4, -10, 38, -16, 14], [0.875, -2, -0.6, 1.4, 10, -2, 2], [0.94, 0.6, 0.3, -1.2, -5, 1.6, -2], [1, 0, 0, 0, 0, 0, 0]],
    plan(C) {
      const P = new Plan(C), t0 = 0.23, t1 = 0.385, H = add3(arr(C.home), C.dir(0.3, [-3, -17, -3])), cup = mixShape('cup', 'half', 0.35), at = (t, d, a) => hand(add3(H, C.dir(t, d)), C.dir(0.3, [0.62, 0.7, 0.25]), C.dir(0.3, [-0.12, 0.05, 0.99]), a || cup); C.cupAt = cup;
      P.leave(0.012, 0.1, 'cup').k(0.115, BELT(cup)).k(0.2, at(0.2, [0, 0, -1]));
      const n = 7; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, s = i % 2 ? 1 : -1; P.k(t, at(t, [0.7 * s, 1.1 * s, 1.7 * s])); }   // the rattle
      P.k(0.418, at(0.418, [-1.5, -2, -3.4])).k(0.452, at(0.452, [2.4, 2, 3.4]), mixShape('cup', 'flat', 0.5)).k(0.5, at(0.5, [3.4, 3, 2.2]), 'flat');
      const lid = (d) => hand([37.6 + d, 0, 7.4], C.dir(0.7, [0.3, 0.92, 0.2]), [-1, 0, 0], mixShape('flat', 'rest', 0.35)); P.k(0.585, nudge(lid(5), C.dir(0.585, [0, -11, -1]))).k(0.625, nudge(lid(5), C.dir(0.625, [0, -4, 0]))).k(0.655, lid(0)).k(0.8, lid(0)).k(0.83, nudge(lid(5), C.dir(0.83, [0, -4, -2])), 'rest').home(0.885, 0.945);   // the palm is its lid
      const die = (i) => ({ node: C.A['die' + i], g: { k: U3([0, 0, 0]).add(V3(i ? 1.9 : -2.1, i ? 1 : 2.4, 4.6 + i * 0.4)), q: new THREE.Quaternion() }, c: V3(), t0: 0.105, t1: 0.45 + i * 0.012, keep: true });
      // they lie in the hand's hollow, and jump about in it while it is shaken
      for (let i = 0; i < 2; i++) { const h = die(i), on = (x) => bump(x, t0 - 0.02, t0 + 0.02, t1, t1 + 0.03); h.slide = (x) => [0.5 * Math.sin(x * 190 + i * 2) * on(x), 0.6 * Math.sin(x * 160 + i) * on(x), 0]; h.turn = (x) => tilt(200 * Math.sin(x * 60 + i * 2) * on(x) * 0.25, 160 * Math.cos(x * 47 + i) * on(x) * 0.25, 40 * i); P.hold.push(h); } return P;
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C;
      for (let i = 0; i < 2; i++) { const g = A['die' + i]; if (!g) continue; const a = 0.45 + i * 0.012, b = 0.565 + i * 0.04; if (T < 0.105) { g.visible = !C.empty; continue; } g.visible = true; if (T < a) continue; const rest = g.userData.rest; const h = C.plan.hold[i], F = { p: h.lp || rest, q: h.lq || new THREE.Quaternion() };
        const w = Math.min(1, (T - a) / (b - a)); g.position.copy(F.p).lerp(rest, w).add(U3(C.dir(0.5, [4, 0, 8]).map((v) => v * 4 * w * (1 - w)))); if (w < 1) { g.quaternion.copy(F.q).slerp(new THREE.Quaternion(), w); g.quaternion.premultiply(tilt(-360 * w, 0, 360 * w * (i ? 1 : -1))); } }
      for (let i = 0; i < 4; i++) now(0.24 + i * 0.042, () => play('S_ShellIn', 0.35, 1.7 + (i % 2) * 0.25)); now(0.452, () => play('S_Switch', 0.3, 1.6)); now(0.565, () => { play('S_ShellIn', 0.8, 1.35); jolt(0.4); }); now(0.605, () => { play('S_ShellIn', 0.85, 1.15); jolt(0.5); }); now(0.65, () => { play('S_Blunt', 0.3, 1.5); jolt(0.5); }); [0.672, 0.694, 0.716, 0.742, 0.764, 0.79].forEach((t, i) => now(t, () => play('S_ShellIn', i % 3 === 1 ? 0.42 : 0.55, 1.45 + (i % 3) * 0.16))); void vm;
    },
  },

  // ================================================================ a pair of pistols
  // both are thrown straight up and drop their empty magazines as they go; the hands dive to the belt and come up with two fresh ones, and the pistols are caught on them: the palms drive the magazines
  // in and the hands close round the grips. The right hand does what the left one does, mirrored
  twin: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, -1, 0, -3.6, -13, 0, 0], [0.1, 1, 0, 5, 15, 0, 0], [0.17, 0, 0, 2, 4, 0, 0], [0.32, -1, 0, 4, 6, 0, 0], [0.47, -1, 0, 6, 12, 0, 0], [0.525, -1, 0, 5, 14, 0, 0], [0.56, -2, 0, 9, 2, 0, 0], [0.63, -1, 0, 3, 6, 0, 0], [0.71, 0, 0, 3.2, 9, 0, 0], [0.79, 0, 0, 1.4, 4, 0, 0], [0.9, 0, 0, -0.9, -4, 0, 0], [1, 0, 0, 0, 0, 0, 0]],
    up: 0.1, down: 0.525,
    plan(C) {
      const { up, down } = this, vm = C.vm, A = C.A, P = new Plan(C), tw = arr(A.twin.userData.rest), I = new Item(C, A.mag2, A.mag2.userData.rest.clone().add(A.twin.userData.rest)), lo = arr(I.G.lo), hi = arr(I.G.hi); void tw;
      // the magazine stands up out of the fist, its foot on the palm
      I.grip([0.5, 0.42, 0.75], [-0.42, 0.55, 0.3], [(lo[0] + hi[0]) / 2 + 0.6, -0.8, lo[2] + 1.6], { open: 'claw', back: 1 });
      const home = I.home.clone(), open = mixShape(C.rest.a, 'open', 0.55), rows = (R, mir) => {
        I.home = mir ? A.mag.userData.rest.clone() : home; const V = (d, r) => vm.inView(this.gun, down, I.at(d, r), mir); P.keys = []; P.k(0, R).k(0.085, R).k(up + 0.004, R, open).k(0.13, nudge(vm.inView(this.gun, up, R, mir), [1, 0, 3.4]), 'open').k(0.21, BELT('claw', -10, -46)).k(0.235, BELT(I.g.a, -10, -46));
        P.k(0.32, V([-3, -5, -11], tilt(-14, 14, -16))).k(0.41, V([0.6, -1.4, -9.4], tilt(-4, 4, -4))).k(0.48, V([0.2, 0, -7.4])).k(down, I.at()).k(down + 0.02, I.at()).k(down + 0.045, nudge(I.at(), [2, -1.4, -2.4]), open).k(down + 0.078, R).k(1, R); return P.keys; };
      const left = rows(C.rest, false), right = rows(C.restR, true); I.home = home; P.keys = left; P.right = right; P.back = down + 0.08; P.hold.push({ node: A.mag2, t0: 0.225, t1: down + 0.012, g: I.g, c: I.mid }); P.holdR = [{ node: A.mag, t0: 0.225, t1: down + 0.012, g: Object.assign({}, I.g, { k: I.g.k.clone() }), c: I.mid }]; return P;
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C, { up, down } = this, w = (T - up) / (down - up); C.fly = w > 0 && w < 1 ? { h: 13 * 4 * w * (1 - w), a: -2 * Math.PI * (w < 0.5 ? w - 0.045 * Math.sin(2 * Math.PI * w) : w - 0.045 * Math.sin(2 * Math.PI * w)) } : null;
      now(0.09, () => play('S_Switch', 0.55, 1.3)); const out = up + 0.018; for (const [n, sd] of [['mag', 1], ['mag2', -1]]) if (A[n]) { now(out, () => vm.throwOff(A[n], V3(46 * sd, 30, 6), V3(3, 1, -7 * sd), 0.8, 330)); A[n].visible = T < out || T > 0.225; }
      now(out, () => play('S_MagOut', 0.85, 1.1)); now(0.3, () => play('S_Switch', 0.3, 1.6)); now(down - 0.004, () => { play('S_MagIn', 1); play('S_Blunt', 0.35, 1.5); jolt(1.3); }); now(down + 0.016, () => play('S_MagIn', 0.7, 1.12));
      if (C.empty) for (const [n, a] of [['slide', 0.66], ['slide2', 0.715]]) { if (A[n]) A[n].position.add(U3([-3.4 * (1 - C.sstep(a, a + 0.03, T)), 0, 0])); now(a + 0.01, () => { play('S_Rack', 0.6, 1.4 + a - 0.66); jolt(n === 'slide' ? 0.45 : -0.45); }); }
    },
  },

  // ================================================================ a stack of chips
  // the cap of the tube flips open, a fresh stack is dropped in from above like a croupier's, and the cap is patted shut
  chips: {
    gun: [[0, 0, 0, 0, 0, 0, 0], [0.045, 0, 0.4, -1.8, -6, 3, 9], [0.11, 4, 2, 1.4, 9, -8, -40], [0.19, 5, 3, -0.6, 4, -10, -48], [0.33, 5, 3.4, -0.4, 4, -10, -50], [0.455, 5.6, 5, -2.2, 1, -9, -45], [0.52, 5, 3.6, -0.4, 4, -10, -47], [0.592, 5, 4.8, -1.8, 1, -8, -40], [0.7, 1.4, 1, 1, 5, -2, -10], [0.88, 0.4, 0.2, -0.7, -2.4, 1, 3], [1, 0, 0, 0, 0, 0, 0]],
    lid: (C, x) => 112 * C.sstep(0.07, 0.12, x) * (1 - C.sstep(0.553, 0.594, x)) + 8 * Math.sin(x * 70) * bump(x, 0.11, 0.13, 0.13, 0.24),
    plan(C) {
      const P = new Plan(C), M = C.A.mag, I = new Item(C, M, M.userData.rest.clone()), L = arr(C.A.lid.userData.rest);
      { const f = C.dir(0.4, [0.62, 0.3, 0.6]); I.grip(f, [0, 0, -1], [0, 0, 8.7], { back: 3.4, palm: 0.9, open: 'cup' }); }
      P.leave(0.012, 0.115).k(0.135, BELT(I.g.a)).k(0.255, I.at(C.dir(0.255, [1, -20, -7]), tilt(-6, 0, 10))).k(0.35, I.at([0, 1.4, 12], tilt(0, 0, 4))).k(0.4, I.at([0, 0, 8.4])).k(0.458, I.at()).k(0.475, I.at([0, 0, 0.6]), mixShape(I.g.a, 'open', 0.45));
      const on = (x, off) => { const a = this.lid(C, x) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), l = 3, z = 0.7; return hand([L[0] + l * c - z * n + n * (2.3 + off), -1.4, L[2] + l * n + z * c + c * (2.3 + off)], C.dir(0.57, [0.62, 0.3, 0.6]), [n, 0, -c], mixShape('flat', 'rest', 0.3)); };
      P.k(0.53, on(0.6, 6)).k(0.575, on(0.585, 0.6)).k(0.594, on(0.6, 0)).k(0.615, on(0.6, 0.3)).home(0.74, 0.83); return P.held(I, 0.125, 0.465);
    },
    tick(C) {
      const { T, A, now, play, jolt, vm } = C, M = A.mag; if (A.lid) A.lid.rotation.x = this.lid(C, T) * Math.PI / 180; M.visible = T < 0.1 || T > 0.125;
      now(0.075, () => play('S_Switch', 0.5, 1.6)); now(0.1, () => { play('S_Coin', 0.45, 1.5); const col = [0xC8302A, 0xF2F2F2, 0x1F7A4A, 0x2A5AC8]; for (let i = 0; i < (C.empty ? 1 : 4); i++) vm.fling(1, [4.7, 0.9, 4.7], col[i], 0.05, M.userData.rest.clone().add(V3(0, 9 + i, 0)), V3(rnd(-150, -90), rnd(50, 90), rnd(-10, 24)), V3(rnd(-9, 9), rnd(-3, 3), rnd(-9, 9)), 0.5, 560); });
      for (let i = 0; i < 4; i++) now(0.405 + i * 0.016, () => play('S_Coin', 0.22, 1.7 + i * 0.12)); now(0.455, () => { play('S_MagIn', 0.7, 1.4); jolt(0.7); }); now(0.592, () => { play('S_Rack', 0.55, 1.7); jolt(0.6); });
    },
  },
};
RELOADS.cell = RELOADS.mag;
void LS; void moved;
