// (NOTES 492, 493) The Great Rootworm's body: strung on the way its head has gone, by whoever moves it (worm.js in the floor of Copperdeep, boss_worm.js in the
// open in Glimmer Caves). It leans on nothing of the levels, so that the bosses may use it.
import * as THREE from 'three';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { Rigged, loadRig } from './rigged.js';
import * as W from './props_worm.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), GAP = 20;
export const WR = 250, STEP = 232;   // how thick it is (half), how far from one ring to the next (tools/blender/beh_worm.py has the same)
const HINGE = [[0, 110, 170], [-206, -84, 120], [206, -84, 120], [0, -24, -30]], M4 = () => new THREE.Matrix4();
const _m = M4(), _n = M4(), _f = V3(), _u = V3(), _p = V3(), _s = V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _a = V3(), _b = V3();
// (NOTES 493) The worm itself: one carved body on bones (public/beh_worm.json), strung along the way its head has gone. rep: how often the middle of it
// is laid again (1: fourteen rings, 2: twenty, 3: twenty-six). Its eyes, and the light in its sides, are beads that ride on it.
export class WormBody {
  constructor(Ru, { rep = 1, s = 1 } = {}) {
    this.R = Ru; this.s = s; this.n = 14 + 6 * (rep - 1); this.G = new THREE.Group(); this.G.visible = false; Ru.root.add(this.G); this.B = Array.from({ length: 5 + this.n }, M4); this.rest = this.B.map((_, i) => (i > 4 ? M4().makeTranslation(0, 0, -STEP * (i - 4)) : i ? M4().makeTranslation(...HINGE[i - 1]) : M4()));
    this.T = []; this.S = []; this.open = 0; this.out = 0; this.sd = V3(1, 0, 0); this.at = V3(); this.f = V3(0, 0, 1); this.len = STEP * s * (this.n + 2.6); this.lit = 1; this.fat = null; this.cut = 99; this.stir = 1; this.look = null;
    loadRig('worm', rep).then((D) => { if (!D || Ru.gone) return; const rg = new Rigged(D); rg.bind(this.rest); this.G.add(rg.mesh); this.rig = rg; this.beads(D.points); });
  }
  beads(P) {
    const inst = (pair, n, glow) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; const m = new THREE.InstancedMesh(g, toonMaterial({ vcol: true, instanced: true, glow }), n); m.frustumCulled = false; m.geometry.userData.keep = true; m.userData.noShadow = true; this.G.add(m); return m; };
    this.eyes = []; for (const [x, y, z, r, a, b, c] of P.eye || []) for (const e of [1, -1]) this.eyes.push({ c: V3(x * e, y, z).sub(V3(...HINGE[0])), o: V3(a * e, b, c).normalize(), r }); this.eM = inst(W.eye(), this.eyes.length, 0.85);
    this.pits = []; const [px, py, pz, pr] = P.pit || [110, 200, -20, 26]; for (let i = 0; i < this.n - 2; i++) for (const e of [1, -1]) this.pits.push({ i, c: V3(px * e, py, pz), o: V3(px * e, py, 0).normalize(), r: pr }); this.pM = inst(W.bead(), this.pits.length + 1, 1.1);
  }
  // it begins afresh, along a way of its own: way(u) gives where its head is at u; from u0 back
  lay(way, u0, du) { this.T = []; this.S = []; let q = way(u0), l = 0; const sd = this.sd.clone(); for (let i = 1; i < 900 && l < this.len + 200; i++) { const p = way(u0 - du * i); l += p.distanceTo(q); q = p; this.T.push(p); this.S.push(sd); } this.at.copy(way(u0)); }
  // its head is here now, going that way
  go(p) { const L = this.T; this.f.copy(p).sub(this.at); if (this.f.lengthSq() < 0.01) this.f.set(0, 0, 1); this.f.normalize(); if (!L.length || L[0].distanceTo(this.at) > GAP) { L.unshift(this.at.clone()); this.S.unshift(this.sd.clone()); if (L.length > this.len / GAP + 60) { L.pop(); this.S.pop(); } } this.at.copy(p); }
  set(o, p, f, k, sd) { _u.crossVectors(f, sd).normalize(); _m.makeBasis(_a.crossVectors(_u, f).normalize(), _u, f); _q.setFromRotationMatrix(_m); o.compose(p, _q, _s.set(k, k, k)); }
  // every bone of it, from where its head is (this.at, looking this.f) back along the way it came (T, and which way is its side there, S)
  pose(gy, time) {
    const B = this.B, s = this.s, o = this.open, sh = o > 0.5 ? 0.03 * Math.sin(time * 23) : 0, L = this.T, S = this.S; this.set(B[0], this.at, this.f, s, this.sd);
    const J = (i, x, y, z = 0, dz = 0) => { const h = HINGE[i - 1]; B[i].multiplyMatrices(B[0], _n.makeRotationFromEuler(_e.set(x, y, z)).setPosition(h[0], h[1], h[2] + dz)); }; J(1, -(0.62 * o + sh), 0); J(2, 0.30 * o - sh, -(0.60 * o)); J(3, 0.30 * o + sh, 0.60 * o); J(4, 0.10 * Math.sin(time * 5) * o, 0.16 * Math.sin(time * 3.3) * o, 0.2 * Math.sin(time * 2.1), 190 * this.out);
    let i = 0, l = 0, a = this.at, b = L[0] || this.at, e = a.distanceTo(b); for (let k = 0; k < this.n; k++) { const d = STEP * s * (k + 1); while (l + e < d && i < L.length - 1) { l += e; i++; a = b; b = L[i]; e = a.distanceTo(b); } const t = e > 0 ? clamp((d - l) / e, 0, 1) : 0; _p.copy(a).lerp(b, t); const c = L[Math.min(L.length - 1, i + 6)] || b, h = i > 6 ? L[i - 6] : this.at; _f.copy(h).sub(c); if (_f.lengthSq() < 1) _f.copy(this.f); _f.normalize(); this.set(B[5 + k], _p, _f, k >= this.cut ? 0.0004 : s * (1 + this.stir * 0.03 * Math.sin(time * 4.4 - k * 0.8) + (this.fat ? this.fat[k] || 0 : 0)), S[i] || this.sd); }
    if (this.rig) this.rig.pose(B); this.shine(time);
  }
  shine(time) {
    if (!this.eM) return; const o = this.open, me = this.look || this.R.g.player.pos, H = this.B[1]; _n.copy(H).invert(); const v = _a.copy(me).applyMatrix4(_n);
    this.eyes.forEach((q, i) => { _b.copy(v).sub(q.c).normalize(); const f = _f.copy(q.o).lerp(_b, _b.dot(q.o) > 0.1 ? 0.45 : 0).normalize(), x = _u.set(0, 1, 0).addScaledVector(f, -f.y).normalize(), r = q.r * (1 + 0.08 * o); _m.makeBasis(_s.crossVectors(x, f).normalize(), x, f); const bl = this.lit * (Math.sin(time * 0.9 + 0.4) > 0.985 ? 0.12 : 1); _m.scale(_p.set(r, r * Math.max(0.1, bl), r * 0.86)).setPosition(q.c.x, q.c.y, q.c.z); this.eM.setMatrixAt(i, _m.premultiply(H)); }); this.eM.instanceMatrix.needsUpdate = true; this.eM.material.uniforms.uGlow.value = 0.35 + 0.55 * this.lit;
    this.pits.forEach((q, i) => { const k = 0.62 + 0.38 * Math.max(0, Math.sin(time * 3.2 - q.i * 0.62)), r = q.r * (0.75 + 0.35 * k) * (q.i > 9 + this.n - 14 ? 0.7 : 1); _q.setFromUnitVectors(_p.set(0, 0, 1), q.o); _m.compose(_f.copy(q.c).addScaledVector(q.o, -4), _q, _s.set(r, r, r * 0.6)); this.pM.setMatrixAt(i, _m.premultiply(this.B[5 + q.i])); }); _m.makeScale(66, 66, 26).setPosition(0, 0, -34); this.pM.setMatrixAt(this.pits.length, _m.premultiply(this.B[0])); this.pM.instanceMatrix.needsUpdate = true; this.pM.material.uniforms.uGlow.value = (0.75 + 0.5 * o + 0.12 * Math.sin(time * 7)) * this.lit;
  }
  off() { if (this.rig) this.rig.dispose(); for (const m of [this.eM, this.pM]) if (m) { m.material.dispose(); m.dispose(); } }
}
