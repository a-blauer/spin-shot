// Local light (NOTES 198). Lamps, fires and anything else that glows light what is near them, in two steps like the
// sun. The world records a light for each glowing thing as it is built (world.js AddInstance); flashes (a muzzle, an
// explosion) are added as they happen. Each frame the eight that matter most to the eye are handed to the shaders.
import * as THREE from 'three';
import { G } from './render.js';

const MAXL = 8, LAMPS = 6, FAR0 = 1700, FAR1 = 2400;   // of the eight places in the shaders six are for what stays lit, two for flashes
export const Lights = {
  flashes: [],
  // a glowing thing of this size (its longest side, world units) and colour, in this chunk
  record(world, p, size, c, ch) {
    if (size < 9 || size > 340) return;                      // a stud is not a lamp; a pool or a lit wall is not one either
    const mx = Math.max(c.r, c.g, c.b); if (mx < 0.3) return;
    const L = world.lights || (world.lights = []);
    for (const q of L) if (q.ch === ch && q.p.distanceToSquared(p) < 110 * 110) { if (size > q.size) { q.size = size; q.p.copy(p); q.c.copy(c).multiplyScalar(1 / mx); } q.n++; return; }   // the panes of one lantern are one light
    L.push({ p: p.clone(), c: c.clone().multiplyScalar(1 / mx), size, ch, n: 1 });
  },
  // a short light at a point: a muzzle flash, an explosion
  flash(p, color, rad = 420, pow = 0.8, dur = 0.07) { if (this.flashes.length < 24) this.flashes.push({ p: p.clone(), c: color.isColor ? color.clone() : new THREE.Color().setHex(color, THREE.NoColorSpace), rad, pow, t: 0, dur }); },
  update(world, cam) {
    const now = performance.now(), dt = Math.min(0.1, (now - (this.last || now)) / 1000); this.last = now;
    const P = G.lxPos.value, C = G.lxCol.value, eye = cam.position, fwd = cam.getWorldDirection(new THREE.Vector3()), at = eye.clone().addScaledVector(fwd, 320), shown = world.lxShown === undefined ? -1 : world.lxShown, pick = [];
    const want = [], fl = [];
    for (let i = this.flashes.length - 1; i >= 0; i--) { const f = this.flashes[i]; f.t += dt; if (f.t >= f.dur) { this.flashes.splice(i, 1); continue; } const k = 1 - f.t / f.dur; fl.push({ p: f.p, c: f.c, rad: f.rad, pow: f.pow * k, score: f.p.distanceTo(at) - f.rad * k }); }
    for (const q of world.lights || []) {
      if (!(q.ch < 0 || shown < 0 || world.shows(q.ch, shown))) continue;
      // (NOTES 490) one that a level has set down itself (terrakit.js light) says how wide and how strong it is and from how far it is seen, and goes before the little ones
      const d = q.p.distanceTo(eye), f1 = q.far || FAR1, f0 = q.far ? q.far * 0.66 : FAR0; if (d > f1) continue;
      const fade = 1 - Math.min(1, Math.max(0, (d - f0) / (f1 - f0)));     // gone before it can be dropped from the eight
      want.push({ q, p: q.p, c: q.c, rad: q.rad || Math.min(640, 240 + q.size * 7), pow: (q.pow || Math.min(0.5, 0.24 + q.size / 200)) * fade, score: q.top ? -2e9 : q.p.distanceTo(at) * (q.rad ? 0.25 : 1) });
    }
    // (NOTES 533) which lamps are drawn changes as you turn. One comes up and goes down over a third of a second: it used to be there or gone from one picture to the next, and the walls by a row of lamps jumped
    want.sort((a, b) => a.score - b.score); want.length = Math.min(want.length, LAMPS);
    { const S = this.slots || (this.slots = Array.from({ length: LAMPS }, () => ({ q: null, w: null, k: 0 }))), e0 = this.eye0 || (this.eye0 = new THREE.Vector3(1e9, 0, 0)), jump = this.wld !== world || e0.distanceToSquared(eye) > 3.6e5; e0.copy(eye); this.wld = world;
      for (const s of S) { const i = s.q ? want.findIndex((w) => w.q === s.q) : -1; if (i >= 0) { s.w = want.splice(i, 1)[0]; s.k = jump ? 1 : Math.min(1, s.k + dt / 0.35); } else if (s.q) { s.k = jump ? 0 : s.k - dt / 0.3; if (s.k <= 0) { s.k = 0; s.q = s.w = null; } } }
      for (const s of S) if (!s.q && want.length) { s.w = want.shift(); s.q = s.w.q; s.k = jump ? 1 : Math.min(1, dt / 0.35); }
      for (const s of S) if (s.w) pick.push({ p: s.w.p, c: s.w.c, rad: s.w.rad, pow: s.w.pow * s.k }); }
    fl.sort((a, b) => a.score - b.score); for (const f of fl) if (pick.length < MAXL) pick.push(f);
    // what reaches the eye itself, for the gun and the hands (drawn in their own space): colour, and the way it comes from
    const ec = G.lxEye.value.set(0, 0, 0), ed = new THREE.Vector3(), tmp = new THREE.Vector3();
    for (let i = 0; i < Math.min(MAXL, pick.length); i++) { const q = pick[i], d = q.p.distanceTo(eye), a = Math.max(0, 1 - d / (q.rad * 1.15)); if (a <= 0) continue; const k = a * a * q.pow; ec.x += q.c.r * k; ec.y += q.c.g * k; ec.z += q.c.b * k; ed.addScaledVector(tmp.copy(q.p).sub(eye).normalize(), k); }
    { const sum = ec.x * 0.45 + ec.y * 0.45 + ec.z * 0.45; ec.multiplyScalar(1 / (1 + sum * 1.6)); if (ed.lengthSq() > 1e-8) G.lxEyeDir.value.copy(ed.normalize().applyQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()).invert())); }
    for (let i = 0; i < MAXL; i++) { const q = pick[i]; if (!q) { P[i].set(0, -1e6, 0, 1); C[i].set(0, 0, 0); continue; } P[i].set(q.p.x, q.p.y, q.p.z, q.rad); C[i].set(q.c.r * q.pow, q.c.g * q.pow, q.c.b * q.pow); }
  },
};
