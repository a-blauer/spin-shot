// (NOTES 470, 476) The Graft Sisters, the second chapter's Behemoth: Bloom, who makes everything grow, and Wither, who takes it. They have
// grafted themselves to each other in the crown of the great oak, and they fight you in three ways, by thirds of the one bar they share:
//   1  back to back over the middle, held together by a braid of roots. They turn, and whoever faces you fights you; the other one helps from behind
//   2  torn apart, and about the floor on foot, with the cord still between them: one is after you, the other keeps her distance and helps
//   3  the one that was hurt the most goes down, and her sister gets her up again. From there on both are after you, and do things as a pair
// They never leap and never lie open. They can be hurt anywhere, all the time; Bloom's face and Wither's heart take the most.
//   red on the floor   get out of it        yellow   jump it        gold   shoot it
// Every blow is a move with a clock of its own (beh.js), so every machine has them standing in the same place and doing the same thing.
// Their bodies are graft_body.js, drawn at nearly three times the size they are (Z: with their heads that high you never saw the floor you stood on);
// what they grow and throw is props_graft.js; the crown is ch2_crown.js.
import * as THREE from 'three';
import { DATA } from './data.js';
import { toonMaterial, G as U } from './render.js';
import { PRIM, shapeId, lookOf } from './world.js';
import { Fight, Sac, V3, TAU, clamp, rnd, ss, lerp, eout, ein, seg, YEL, rayCap, nearCaps } from './beh.js';
import { GraftSister, Roots, Z } from './graft_body.js';
import { CROWN, headsOf, whiteHead } from './props_crown.js';
import { BOUGHS, isBloom } from './ch2_crown.js';
import { Hart, SisterTree, TREE, warm } from './crown_end.js';
import * as K from './props_graft.js';

const PH = { rise: 0, fight: 1, dead: 6 }, HIDE = 0.9, WEAK = 1.15, GAP = [0.45, 0.35, 0.25], TEMPO = [1, 1.07, 1.15], WHO = ['Sister Bloom', 'Sister Wither'];
const PETAL = [0.94, 0.5, 0.6], LEAFY = [0.42, 0.5, 0.24], ASH = [0.62, 0.6, 0.57], BONE = [0.84, 0.78, 0.66], WOODY = [0.5, 0.38, 0.3], DARK = [0.26, 0.22, 0.2], COLS = [[PETAL, [1, 0.72, 0.76], LEAFY], [ASH, BONE, DARK]];
// JOIN: how far each stands from the middle when they are held together (SEAT: asleep, as one tree). H: how high their hips are carried, in their own measures. NEAR, FAR: how far a hand comes
// (NOTES 485) and smaller again. K5: what was measured on the floor when Z was a half (how far they stand apart, how far an arm sweeps, how much of the floor a gown takes) times this
const K5 = Z / 0.5, JOIN = 345 * K5, SEAT = 100 * K5, HJ = 430, HW = [380, 380], LOW = -330, NEAR = 430 * K5, FAR = 1420 * K5, HAND = 300, norm = (a) => Math.atan2(Math.sin(a), Math.cos(a)), side = (i) => (i ? 1 : -1), r0 = Math.round, r3 = (x) => Math.round(x * 1000) / 1000;
export const walkable = (x, y) => Math.hypot(x, y) < CROWN.R - 60;
const shp = (p) => { const g = PRIM.GEOS[shapeId(p[0], p[1])]; g.userData.keep = true; return g; }, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(), _p = V3(), _e = new THREE.Euler(), UP = V3(0, 1, 0);

// how high your feet have to be to be clear of what covers the floor
const LOWH = 85;
// (NOTES 496) what a hand leaves in the air behind it as it goes round: a band from the tips of the fingers to some way up the arm, gone in a third of a second
const SWN = 26;
class Swish {
  constructor(root, col) { this.p = new Float32Array(SWN * 6); this.a = new Float32Array(SWN * 4); this.L = []; const g = (this.g = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aA', new THREE.BufferAttribute(this.a, 2)); const ix = []; for (let i = 0; i < SWN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Vector3(...col) } }, vertexShader: 'attribute vec2 aA; varying vec2 v; void main(){ v = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 col; varying vec2 v; void main(){ float y = v.y * 5.0, i = floor(y), f = abs(fract(y) - 0.5), n = 0.45 + 0.55 * fract(sin(i * 12.99 + col.y * 40.0) * 43758.5453), a = clamp((v.x - (1.0 - n)) / n, 0.0, 1.0), w = 0.44 * sqrt(a), st = a > 0.0 ? smoothstep(w, w - 0.09, f) * min(1.0, a * 4.0) : 0.0, b = 0.42 * v.x * (1.0 - 0.7 * v.y); gl_FragColor = vec4(mix(col, vec3(1.0, 0.98, 0.94), st * 0.6 * v.x), max(st * 0.92, b) * (1.0 - smoothstep(0.93, 1.0, v.x) * 0.75)); }' })); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.userData.noShadow = true; this.m.visible = false; root.add(this.m); }
  add(tip, up, dt, on) {
    for (const q of this.L) q.k -= dt / 0.4; while (this.L.length && this.L[this.L.length - 1].k <= 0) this.L.pop(); this.w = (this.w || 0) + dt; if (on && this.L.length && this.w < 0.0155) { const q = this.L[0]; q.t.copy(tip); q.h.copy(up); q.k = 1; } else if (on) { this.w = 0; this.L.unshift({ t: tip.clone(), h: up.clone(), k: 1 }); if (this.L.length > SWN) this.L.pop(); }
    const n = this.L.length; this.m.visible = n > 1; if (n < 2) return; for (let i = 0; i < SWN; i++) { const q = this.L[Math.min(i, n - 1)], j = i * 6, k = Math.max(0, q.k); this.p[j] = q.t.x; this.p[j + 1] = q.t.y; this.p[j + 2] = q.t.z; this.p[j + 3] = q.h.x; this.p[j + 4] = q.h.y; this.p[j + 5] = q.h.z; this.a[i * 4] = this.a[i * 4 + 2] = k; this.a[i * 4 + 1] = 0; this.a[i * 4 + 3] = 1; } this.g.attributes.position.needsUpdate = this.g.attributes.aA.needsUpdate = true;
  }
  drop() { this.m.removeFromParent(); this.g.dispose(); this.m.material.dispose(); }
}

// things that come up through the floor all over it: briar, or bones. They burst out, stand a moment, and go back
class Crop {
  constructor(root, pairs, cap = 110, deep = 470) { this.L = []; this.n = 0; this.cap = cap; this.deep = deep; const mat = toonMaterial({ vcol: true, double: true, rim: true, cut: 1 }); this.M = pairs.map((p) => { const m = new THREE.InstancedMesh(shp(p), mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; root.add(m); return m; }); }
  add(at, s = 1, life = 0.6, wait = 0) { this.L.push({ at, s, life, t: -wait, a: rnd(0, TAU), v: this.n++ % this.M.length, k: rnd(-0.12, 0.12), j: rnd(-0.12, 0.12) }); }
  tick(dt) {
    const c = this.M.map(() => 0); this.L = this.L.filter((q) => { q.t += dt; if (q.t < 0) return true; if (q.t > q.life + 0.34) return false; const M = this.M[q.v]; if (c[q.v] >= this.cap) return true; const u = q.t < 0.13 ? eout(q.t / 0.13, 2) * 1.1 : q.t < 0.26 ? lerp(1.1, 1, (q.t - 0.13) / 0.13) : q.t > q.life ? 1 - ein((q.t - q.life) / 0.34, 1.6) : 1;
      _m.compose(_p.set(q.at.x, q.at.y - (1 - u) * this.deep * q.s, q.at.z), _q.setFromEuler(_e.set(q.k, q.a, q.j)), _s.set(q.s, q.s * (0.7 + 0.3 * u), q.s)); M.setMatrixAt(c[q.v]++, _m); return true; });
    this.M.forEach((m, i) => { m.count = c[i]; m.visible = c[i] > 0; m.instanceMatrix.needsUpdate = true; });
  }
}

export class GraftSisters extends Fight {
  constructor(g, D) {
    super(g, D); this.dieT = 12.5; this.mode = 1; this.U = [{ x: 0, y: 0, a: Math.PI / 2 }, { x: 0, y: 0, a: 0 }]; this.H = -300; this.join = SEAT; this.lead2 = 0; this.top = 0; this.dmgd = [0, 0]; this.ov = [null, null]; this.slot = [{ cd: 0.4, n: 0 }, { cd: 2.6, n: 0 }]; this.bothT = 9; this.reapT = 0; this.bAt = Array.from({ length: 5 }, () => V3(0, -900, 0)); this.taut = 0; if (g.audio.preload) g.audio.preload(['S_Bloom', 'S_Wither', 'S_Briar', 'S_Bones', 'S_Cord', 'S_Petal', 'S_StagCall']); this.build();
    // the air of the place: mist below the edge, and the moon
    this.off = () => { U.mist.value.set(120, 260, 2600, 0.55); U.moon.value.set(0, 1, 0, 0); }; this.air();
  }
  air() { U.mist.value.set(-260, 1500, 1700, 1.5); const k = 2.7; U.moon.value.set(0.47 * k, 0.46 * k, 0.75 * k, 1); }
  dispose() { if (this.off) this.off(); for (const q of this.swish || []) q.drop(); if (this.e) { this.e.tree.dispose(); this.e.hart.dispose(); const L = this.g.world && this.g.world.lights, i = L ? L.indexOf(this.e.lamp) : -1; if (i >= 0) L.splice(i, 1); } super.dispose(); }
  bossIdx() { return DATA.bosses.findIndex((b) => b.raid && b.name === 'The Graft Sisters'); }
  bossE() { const b = this.g.boss; return b && b.boss && b.boss.raid ? b : null; }

  // ---------------------------------------------------------------- what they are
  // (a crown of blossom is painted as the ones in the world are: in petals, not as one smooth lump)
  matOf(g) { if (g.userData.grain) return this.matB || (this.matB = toonMaterial({ vcol: true, double: true, ...lookOf(g.userData.shape), grain: 1 })); return g.userData.leaf ? this.matL || (this.matL = toonMaterial({ vcol: true, double: true, surface: true, leaf: true })) : this.mat0; }
  mesh(pair, par, mat = null) { const g = shp(pair), m = new THREE.Mesh(g, mat || this.matOf(g)); par.add(m); return m; }
  build() {
    this.madeAhead(K.handPalm(), [360, 400, 390, 340, 300].map((l) => K.handFinger(l)), K.openRose(300), K.bud()); this.spares((q) => { this.mesh(K.greatBough(), q); this.mesh(whiteHead(), q); }); const S = this.root; this.mat0 = toonMaterial({ vcol: true, double: true, rim: true, cut: 1 }); this.matG = toonMaterial({ vcol: true, double: true, glow: 1.35 }); this.mat0.userData.keep = this.matG.userData.keep = true;
    this.si = [0, 1].map((k) => { const Q = new GraftSister(S, k, () => 0); Q.fan = (q) => this.stand(k, q); Q.step = (q) => this.stepped(Q, q); return Q; });
    this.strands = new Roots(S, K.strand(), 9, this.mat0); this.snap = new Array(9).fill(1);
    this.cord = new Roots(S, K.cord(), 3, this.mat0); this.cordG = new Roots(S, K.cordGlow(), 1, this.matG); this.cord.m.visible = this.cordG.m.visible = false;
    this.crop = [new Crop(S, [K.briarLow(0), K.briarLow(1), K.briarLow(2)], 130, 120), new Crop(S, [K.boneLow(0), K.boneLow(1), K.boneLow(2)], 130, 130), new Crop(S, [K.boneClump(0), K.boneClump(1), K.boneClump(2)], 60)];   // (NOTES 496) those that cover the floor are low enough to jump; what Wither reaps stands as tall as it did
    this.swish = [0, 1, 2, 3].map((i) => new Swish(S, i < 2 ? [1, 0.55, 0.7] : [0.86, 0.84, 0.74]));
    this.sacs = this.bAt.map((_, i) => new Sac(this, i, { at: () => this.bAt[i], r: 104, hp: 1.1, skin: 0xa8465e })); for (const Q of this.sacs) { const m = this.mesh(K.openRose(285), Q.G); m.scale.setScalar(1 / 104); m.position.y = -1.14; Q.h.visible = false; }   /* (NOTES 523) her own petals stand round it: it needs no skin */
    this.place(0.016); for (const Q of this.si) Q.plant(); this.animate(0.016, 0);
  }
  // where a leg of hers stands. She has her own six; while the two are held together none of them is behind her, where the braid is
  stand(k, q) { const Q = this.si ? this.si[k] : null; return { a: (Q ? Q.a : 0) + q.e * (this.mode === 1 ? [0.5, 1.26, 2.05] : [0.62, 1.5, 2.42])[Math.floor(q.i / 2)], r: (k ? 1260 : 1180) * Z }; }
  stepped(Q, q) { if (this.ph !== PH.fight && this.ph !== PH.rise) return; const g = this.g, d = g.player.pos.distanceTo(q.p); if (d > 3000) return; if (Math.random() < 0.5) g.fx.dust(q.p.clone().add(V3(0, 12, 0)), Q.k ? ASH : WOODY, 70); const now = g.time || 0; if (now - (this.stepT || 0) > 0.09) { this.stepT = now; g.audio.playAt('S_Step' + Math.floor(Math.random() * 4), q.p, 0.85, 0.5); } if (d < 600) g.shakeAt(q.p, 100); }

  // ---------------------------------------------------------------- where they are
  unit(k) { return this.mode === 2 ? this.U[k] : this.U[0]; }
  turned(k) { return this.mode === 1 ? k * Math.PI : 0; }          // which way she looks, from the way the two of them do
  frame(k) { const c = this.unit(k), a = c.a + this.turned(k), j = this.mode === 1 ? this.join : 0; return { x: c.x + Math.sin(a) * j, y: c.y + Math.cos(a) * j, a, h: this.mode === 1 ? this.H : HW[k] }; }
  // where she stands once she has turned to look along a
  facing(k, a) { const c = this.unit(k), j = this.mode === 1 ? JOIN : 0; return [r0(c.x + Math.sin(a) * j), r0(c.y + Math.cos(a) * j)]; }
  place() { for (const k of [0, 1]) { const F = this.ov[k] || this.frame(k), Q = this.si[k]; Q.x = this.c[0] + F.x; Q.z = this.c[1] + F.y; Q.a = F.a; Q.h = F.h; this.ov[k] = null; } }
  at2(k) { const Q = this.si[k]; return [Q.x - this.c[0], Q.z - this.c[1]]; }
  busy(k) { return this.mv.some((M) => M.d.who && M.d.who.includes(k)); }
  // (NOTES 555) a slow turn after whom she watches, for the moves in which she stands and lets something fall for seconds
  turnTo(M, k, dt, rate = 1.1) { if (this.newest(M, k) && (this.mode === 2 || !this.mv.some((Q) => Q !== M && Q.d.who && Q.d.who.length))) this.veer(M.d, k, dt, rate); }
  aside(k) { const [x, y] = this.at2(k), P = this.watch(x, y, 350, 'eye_' + (k ? 'w' : 'b')); if (!P) return 0; const [px, py] = this.loc(P.pos); return norm(Math.atan2(px - x, py - y) - this.turned(k) - this.unit(k).a); }
  veer(D, k, dt, rate) { const d = this.aside(k), w = D.w = (D.w || 0) + clamp(clamp(d * 2.2, -rate, rate) - (D.w || 0), -dt * 3, dt * 3); this.unit(k).a += w * dt; }
  // with nothing to do she comes round to you as well, once you are well to one side of her: the two of them in one body turn with whichever has you more in front of her
  idle(dt) {
    for (const k of [0, 1]) { const Q = this.si[k]; if (this.mode === 2 ? this.busy(k) : k || this.mv.some((M) => M.d.who && M.d.who.length)) { if (Q.idle) Q.idle.w = 0; Q.come = false; continue; } const j = this.mode === 2 || Math.abs(this.aside(0)) <= Math.abs(this.aside(1)) ? k : 1, d = Math.abs(this.aside(j)); if (d > 0.6) Q.come = true; else if (d < 0.12) Q.come = false; const D = Q.idle || (Q.idle = {}); if (Q.come) this.veer(D, j, dt, this.mode === 2 ? 0.9 : 0.6); else if (D.w) { D.w *= Math.max(0, 1 - dt * 5); this.unit(j).a += D.w * dt; if (Math.abs(D.w) < 0.004) D.w = 0; } }
  }
  newest(M, k) { return !this.mv.some((Q) => Q !== M && Q.d.who && Q.d.who.includes(k) && Q.id > M.id); }       // of two blows at once, the later one has her body
  // she turns for a blow. a: which way she is to look
  face(M, k, a, t1 = 0.6) { if (!this.newest(M, k)) return; const c = this.unit(k), to = a - this.turned(k); if (M.d.fa !== a) { M.d.ft = M.d.fa === undefined ? 0 : M.t; M.d.fa = a; M.d.a0 = c.a; M.d.da = norm(to - c.a); } c.a = M.d.a0 + M.d.da * ss((M.t - M.d.ft) / t1); }

  // (NOTES 555) how much of sister k's eyes you have, whatever her hands are at: all, unless the two of them look at each other (the dance, helping her up), or she looks where she is going (round and round, down)
  gaze(k) { for (const { k: n, t, d, p } of this.mv) if (d.who && d.who.includes(k) && (n === 'm_waltz' || (n === 'm_raise' && t < p[1] + 1.7) || (n === 'm_tear' && t < 1.75) || (n === 'm_sit' && t < 1.1) || (n === 'm_spin' && t > 1 && t < 4.95))) return 0; return 1; }

  // ---------------------------------------------------------------- every frame, on every machine
  animate(dt, time) {
    if (this.ph !== PH.dead) this.air();   // (every frame: the level before this one takes its own moon down with it, and may do so after this one has come up)
    const P = this.g.player, rise = this.ph === PH.rise, asleep = rise ? 1 - ss(seg(this.t, 1.1, 2.9)) : 0, dead = this.ph === PH.dead;
    this.H = rise ? lerp(-300, HJ, ss(seg(this.t, 0.9, 3.0))) : HJ; this.join = rise ? lerp(SEAT, JOIN, ss(seg(this.t, 1.0, 3.0))) : JOIN; this.place();   // (they come up out of the floor as one tree, and move apart as far as the braid lets them)
    for (const k of [0, 1]) { const Q = this.si[k], L = Q.L; Q.limp = dead ? 0 : asleep > 0 ? asleep * 0.92 : this.down === k ? 1 : 0;
      if (!this.busy(k)) { const b = Math.sin(time * 0.5 + k * 2); L.f = 0.07 + 0.03 * b; L.s = 0.035 * Math.sin(time * 0.43 + k); L.y = 0.07 * Math.sin(time * 0.31 + k); L.hz = 0.8; L.hip = 0; L.bk = 0; L.sd = 0; L.hx = 0; L.hy = 0; L.jaw = 0.04; L.eye = k ? 0.5 : 0; Q.glow = 0; Q.flare = 0; if (!Q.look) Q.look = P.pos.clone(); Q.look.lerp(P.pos, Math.min(1, dt * 2)); }
      // asleep: folded up over each other's middle, and only their two crowns to be seen, like one tree
      if (asleep > 0.02) for (const A of Q.arms) A.want = { p: Q.at(-A.e * 190, Q.h + 1500, 330), d: Q.dir(-A.e * 0.8, 0.5, 0.25), n: Q.dir(0, 0, 1), rate: asleep > 0.98 ? 60 : 3, cu: 0.5 };
      if (this.ph === PH.rise && this.t < 0.05) L.eye = 0; }
    if (dead) this.dying(dt, time); else if (this.ph === PH.rise) this.entrance(dt);
    if (this.ph === PH.fight && !dead && !(this.down >= 0)) this.idle(dt);
    if (this.ph === PH.fight) for (const k of [0, 1]) { const Q = this.si[k]; if (!Q.look) Q.look = P.pos.clone(); this.eyesOn(Q.look, dt, this.gaze(k), ...this.at2(k), k ? 'w' : 'b'); }
    for (const Q of this.si) Q.tick(dt, time); this.graft(dt, time); for (const c of this.crop) c.tick(dt); { const E = this.bossE(); if (E) { E.raidShape = (o, d, m, x) => this.shape(o, d, m, x); E.near = (p, o) => nearCaps((f) => { for (const Q of this.si) if (Q.last) Q.form(f); }, p, o); } }
  }
  // what holds them together: nine roots across their backs, and when those have torn, one long cord on the floor
  graft(dt, time) {
    const A = this.si[0], B = this.si[1], on = this.mode === 1 && this.ph !== PH.dead; this.strands.m.visible = on; this.cord.m.visible = this.mode === 2 && this.ph !== PH.dead;
    // each of the nine comes out of its own place on one back, winds in among the others, and goes in at its own place on the other's: a hawser of roots, sagging a little. Pulled tight it is straight, and thin
    if (on) { const M = A.on('chest', 0, -12, -12).lerp(B.on('chest', 0, -8, -11), 0.5), f = V3(Math.cos(A.a), 0, -Math.sin(A.a)); for (let i = 0; i < 9; i++) { const row = Math.floor(i / 3), s = (i % 3) - 1, w = this.snap[i], a = A.on('chest', s * 15, [-34, -10, 14][row], -13), b = B.on('chest', -s * 13, [-30, -6, 18][row], -11); if (w <= 0) { this.strands.set(i, a, a, a, a, 0.001); continue; }
      const e = w < 1 ? 1 - w : 0, z = i * 2.4 + 0.12 * Math.sin(time * 1.3 + i), r = 78 * K5 * (1 - 0.6 * e), at = (q) => M.clone().addScaledVector(f, Math.cos(q) * r).add(V3(0, Math.sin(q) * r - ((1 - e) * 66 + 7 * Math.sin(time * 1.1)) * K5, 0)); this.strands.set(i, a, at(z), at(z + 2.3), b, (0.98 - 0.42 * e) * K5 * (1 + 0.16 * (((i * 5) % 3) - 1))); } }
    if (this.cord.m.visible) { const T = (this.taut += ((this.pull ? 1 : 0) - this.taut) * Math.min(1, dt * 6)), a = A.on('chest', 0, 0, -20), b = B.on('chest', 0, 0, -20), da = b.clone().sub(a).setY(0), D = da.length() || 1; da.divideScalar(D); const g = (q, e) => { const v = V3(q.x, 34, q.z).addScaledVector(da, e * Math.min(420, D * 0.3)); return v; }, p = this.hold ? this.hold[0] : g(a, 1), q = this.hold ? this.hold[1] : g(b, -1), n = V3(-da.z, 0, da.x), w = (1 - T) * Math.min(700, D * 0.25), M = q.clone().sub(p);
      this.cord.set(0, a, a.clone().addScaledVector(da, 60).setY(a.y * 0.55), p.clone().addScaledVector(da, -110).setY(p.y + 150 * (1 - T)), p); this.cord.set(1, p, p.clone().addScaledVector(M, 0.33).addScaledVector(n, w * Math.sin(time * 0.7)).setY(lerp(26, p.y, T)), p.clone().addScaledVector(M, 0.67).addScaledVector(n, -w * Math.cos(time * 0.6)).setY(lerp(26, q.y, T)), q); this.cord.set(2, q, q.clone().addScaledVector(da, 110).setY(q.y + 150 * (1 - T)), b.clone().addScaledVector(da, -60).setY(b.y * 0.55), b);
      const lit = Math.max(T, this.lit = (this.lit || 0) + ((this.act === 3 ? 1 : 0) - (this.lit || 0)) * Math.min(1, dt * 1.4)); this.cordG.m.visible = lit > 0.2; if (lit > 0.2) { const k = lit * (1 + 0.12 * Math.sin(time * (T > 0.3 ? 19 : 5))), n0 = p.clone().addScaledVector(M, 0.33).addScaledVector(n, w * Math.sin(time * 0.7)).setY(lerp(26, p.y, T)), n1 = p.clone().addScaledVector(M, 0.67).addScaledVector(n, -w * Math.cos(time * 0.6)).setY(lerp(26, q.y, T)); this.cordG.set(0, p, n0, n1, q, 1.35 * k); } } else this.cordG.m.visible = false;
  }
  tick(dt) { super.tick(dt); const E = this.bossE(); if (E) { E.armorK = HIDE; E.weakK = WEAK; } this.push(dt); }

  // ---------------------------------------------------------------- shots. Anything of either of them; her face, or the heart in the other one's ribs, counts as one to the head
  shape(o, d, max, ex) {
    if (this.ph === PH.rise && this.t < 1) return null; let best = null, who = 0, weak = false; const E = this.bossE();
    for (const k of [0, 1]) { const Q = this.si[k]; if (!Q.last) continue; let near = null; Q.form((a, b, r, w) => { const t = rayCap(o, d, a, b, r + ex, max); if (t === null) return; if (near === null || t < near) near = t; if (best === null || t < best) { best = t; who = k; weak = w === 'head' && !k; } });
      // the heart: its light goes out through the ribs, so whatever would have hit those has hit it. Not through her back
      if (k && near !== null) { const h = Q.heart(), t = rayCap(o, d, h, h, 100 * K5 + ex * 0.4, max); if (t !== null && t - near < 420 * Z && best !== null && t - best < 420 * Z && Q.back().dot(d) > -0.25) { best = Math.min(best, near); who = 1; weak = true; } } }
    if (best === null) return null; this.top = who; if (E) { E.rayRole = weak ? 'Head' : 'Body'; E.rayY = o.y + d.y * best; } return best;
  }
  // nobody stands in them: gown, arms, head, and each leg where it comes to the floor
  push(dt) {
    const P = this.g.player; if (P.dead) return; const L = []; if (this.ph === PH.dead && this.t > 3) { if (this.e && this.e.on) { this.shove(dt, this.e.tree.body(this.w(this.e.C.x, this.e.C.y, 0), this.e.fa)); return; } }
    const hi = P.pos.y + 320; for (const Q of this.si) { if (!Q.last) continue; Q.form((a, b, r) => { if (Math.min(a.y, b.y) - r < hi) L.push([a, b, r * 0.96]); }); const h = Q.h + (Q.spr.hip ? Q.spr.hip.x : 0); if (h < 140) L.push([V3(Q.x, 0, Q.z), V3(Q.x, 420 * Z, Q.z), lerp(1010, 760, clamp((h + 300) / 440, 0, 1)) * Z]); }
    if (this.mode === 1 && this.ph === PH.fight) { const c = this.U[0]; L.push([this.w(c.x, c.y, 60), this.w(c.x, c.y, 700 * K5), 170 * K5]); }   // nor between them, under the braid
    this.shove(dt, L);
  }
  crush(x, y, r) { if (!this.host) return; const at = this.w(x, y, 60); for (const Z of this.g.enemies) if (!Z.dead && !Z.isBoss && !Z.raidHeart && Math.hypot(Z.pos.x - at.x, Z.pos.z - at.z) < r) { Z.lastHitExplosive = true; Z.takeHit(1e9, at, V3(0, 1, 0), false); } }
  // how each of them sounds, and what comes off her
  cry(k, vol = 1, pitch = 1) { this.g.audio.playAt(k ? 'S_Wither' : 'S_Bloom', this.si[k].on('head'), vol, pitch, 0.06); }
  shed(k, at, n = 12, spd = 600, sz = 34) { this.chips(at, n, COLS[k], spd, sz, k ? [0, 1, 0] : [4, 4, 5]); }
  land(k, x, y, r, big = 1) { this.thud(x, y, r, k ? ASH : WOODY, big); this.shed(k, this.w(x, y, 40), Math.round(14 * big), 700, 40); }

  // ---------------------------------------------------------------- their moves
  tempo(k) { return /^m_(go|tear|fall|scream|sow)$/.test(k) ? 1 : TEMPO[this.act - 1]; }
  // on foot. p: which of them (2: the two as one), from x, y, facing; to x, y, facing; how long
  m_go0(M) { const p = M.p, c = p[0] === 2 ? this.U[0] : this.U[p[0]]; M.d.who = p[0] === 2 ? [0, 1] : [p[0]]; if (Math.hypot(c.x - p[1], c.y - p[2]) > 700) { c.x = p[1]; c.y = p[2]; c.a = p[3]; } M.d.f = { ...c }; }
  m_go(M) { const [k, , , , x, y, a, T] = M.p, c = k === 2 ? this.U[0] : this.U[k], f = M.d.f, u = clamp(M.t / T, 0, 1), s = u - Math.sin(u * TAU) / TAU * 0.55; c.x = lerp(f.x, x, s); c.y = lerp(f.y, y, s); c.a = f.a + norm(a - f.a) * ss(Math.min(1, u * 1.3)); for (const j of M.d.who) this.stroll(j, M.t); if (u >= 1) M.done = true; }
  stroll(j, t) { const Q = this.si[j], L = Q.L; L.f = 0.2; L.hz = 1; L.hip = 26 * Math.sin(t * 7); L.s = 0.05 * Math.sin(t * 3.6); L.y = 0.09 * Math.sin(t * 3.6 + 1); L.sd = 0; L.bk = 0; L.jaw = 0.04; L.eye = 0.7; if (Q.look) Q.look.lerp(this.g.player.pos, 0.05); }
  // a hand brought down flat. p: whose, which hand, x, y, which way she turns for it, how long it lies there
  m_slam0(M) { const [k, , x, y] = M.p; M.d.who = [k]; M.d.mk = this.disc(x, y, HAND, 1.05); this.cry(k, 0.5, 1.1); this.loud('S_SwingBig', x, y, 0.5, 0.6); }
  m_slam(M) {
    const [k, i, x, y, a, hold] = M.p, Q = this.si[k], A = Q.arms[i], e = A.e, t = M.t, own = this.newest(M, k), L = own ? Q.L : {}, T = 1.05, to = this.w(x, y, 0); this.face(M, k, a, 0.55); const [lx, lz] = Q.rel(to.x, to.z), r = Math.hypot(lx, lz) || 1, u = V3(to.x - Q.x, 0, to.z - Q.z).normalize(), far = clamp((r - 900) / 1700, 0, 1), aim = clamp(Math.atan2(lx, lz), -0.9, 0.9), jn = this.mode === 1 ? 0.85 : 1, ST = 3.6;
    const top = Q.at(e * 640, Q.h + 2420, -260), over = Q.at(lx * 0.45 + e * 200, Q.h + 1900, lz * 0.45), hit = to.clone().addScaledVector(u, -230 * Z).setY(104 * Z), up = Q.dir(e * 0.2, 1, -0.15), bk = Q.dir(0, 0.15, -1); if (own && Q.look) Q.look.lerp(to, 0.2); L.sd = 0; L.bk = 0; L.eye = 1; L.hx = 0;
    if (t < 0.66) { const q = eout(t / 0.66, 2.2); A.want = { p: (M.d.from ||= A.p.clone()).clone().lerp(top, q).add(Q.off(e * 420 * Math.sin(q * Math.PI), 0, 120 * Math.sin(q * Math.PI))), d: up, n: bk, rate: 60, cu: 0.12, st: 1.6 }; L.f = -0.16 * q; L.y = aim * 0.5 + e * 0.34 * q; L.s = -e * 0.08 * q; L.hip = 70 * q; L.hz = 1.1; L.jaw = 0.25; Q.flare = 0.12; }
    else if (t < 0.9) { const q = (t - 0.66) / 0.24; A.want = { p: top.clone().add(Q.off(0, 90 * q, -110 * q)), d: up, n: bk, rate: 60, cu: 0.06, st: 1.7 }; L.f = -0.2; L.y = aim * 0.6 + e * 0.38; L.hip = 80; }
    else if (t < T) { const q = ein((t - 0.9) / 0.15, 1.7), s = V3().copy(top).lerp(over, Math.min(1, q * 2)).lerp(hit, q * q); A.want = { p: s, d: up.clone().lerp(u, q).normalize(), n: bk.clone().lerp(UP, q).normalize(), rate: 60, cu: 0.05, st: ST }; L.f = (0.42 + 0.5 * far) * jn; L.y = aim * 0.8 - e * 0.12; L.hip = -230 - 430 * far; L.hz = 3.6; L.jaw = 0.55; }
    else if (t < T + hold) { A.want = { p: hit, d: u, n: UP, rate: 60, cu: lerp(0.05, 0.42, ss((t - T) / 0.3)), st: ST }; L.f = (0.46 + 0.5 * far) * jn; L.y = aim * 0.8 - e * 0.1; L.hip = -250 - 430 * far; L.hz = 1.4; L.jaw = 0.2; }
    else if (t < T + hold + 0.5) { const q = (t - T - hold) / 0.5, R = Q.rest(A, t); A.want = { p: hit.clone().lerp(R.p, ss(q)).add(V3(0, 420 * Z * Math.sin(q * Math.PI), 0)), d: u.clone().lerp(R.d, q).normalize(), n: UP.clone().lerp(R.n, q).normalize(), rate: 60, cu: 0.35, st: ST - 1.6 * q }; L.f = 0.16; L.y = 0; L.hip = -60; L.hz = 1; L.s = 0; Q.flare = 0; } else { M.done = true; return; }
    if (this.on(M, T)) { this.land(k, x, y, 320, 0.9); this.hitDisc(x, y, HAND, 1, WHO[k] + '’s hand', 850); this.crush(x, y, HAND); }
  }
  // an arm dragged right round in front of her along the floor: jump it. p: whose, which hand, which way she faces
  m_rake0(M) { const [k, , a] = M.p, F = this.facing(k, a); M.d.who = [k]; M.d.mk = this.cone(F[0], F[1], Math.PI / 2 - a, 1.42, 2840 * Z, 1.12, { r0: 640 * Z, col: YEL, tail: 0.8 }); this.cry(k, 0.6, 0.8); this.hint('rake', 'JUMP OVER HER ARM', 3, 2); }
  m_rake(M, dt) {
    const [k, i, a] = M.p, Q = this.si[k], A = Q.arms[i], e = A.e, t = M.t, L = Q.L, jn = this.mode === 1 ? 0.85 : 1, th0 = e * 1.5, th1 = -e * 1.4, R = 2200, wp = (h, y) => Q.at(Math.sin(h) * R, y, Math.cos(h) * R), od = (h) => Q.dir(Math.sin(h), -0.02, Math.cos(h)), bk = (h) => Q.dir(e * Math.cos(h), 0.25, -e * Math.sin(h)); this.face(M, k, a, 0.6); Q.look = Q.at(0, 200, 1900); L.sd = 0; L.bk = 0; L.eye = 1; L.hx = 0;
    if (t < 0.72) { const q = eout(t / 0.72, 2); A.want = { p: (M.d.from ||= A.p.clone()).clone().lerp(wp(th0, 1250), q), d: od(th0), n: bk(th0), rate: 60, cu: 0.15, st: 2.6 }; L.y = e * 0.62 * q; L.f = 0.2 * jn; L.hip = -120 * q; L.hz = 1.1; L.jaw = 0.2; }
    else if (t < 1.12) { const q = (t - 0.72) / 0.4; A.want = { p: wp(th0 * (1 + 0.05 * q), lerp(1250, 96, ein(q, 1.8))), d: od(th0), n: bk(th0), rate: 60, cu: 0.1, st: 3.2 }; L.y = e * 0.72; L.f = 0.62 * jn; L.hip = -520; L.hz = 1.4; }
    else if (t < 1.98) { const q = (t - 1.12) / 0.86, s = q * q * (3 - 2 * q), h = lerp(th0 * 1.05, th1, s); A.want = { p: wp(h, 96), d: od(h), n: bk(h), rate: 60, cu: 0.08, st: 3.2 }; L.y = lerp(e * 0.7, -e * 0.6, s); L.f = 0.66 * jn; L.hip = -540; L.hz = 2.2; L.jaw = 0.5;
      const W = this.my(), p = this.w(W.x, W.y), [lx, lz] = Q.rel(p.x, p.z), r = Math.hypot(lx, lz), pa = Math.atan2(lx, lz), was = M.d.pa ?? th0 * 1.05; M.d.pa = h; if (r > 640 && r < 2840 && Math.abs(pa) < 1.6) this.bar = Math.min(this.bar, Math.max(0, (h - pa) * e) / 3.4); if (!M.d.hit && r > 640 && r < 2820 && W.feet < 105 && (pa - was) * (pa - h) <= 0.02 && Math.abs(pa) < 1.6) { const s2 = this.loc(Q.at(Math.sin(pa + e * 0.5) * r, 0, Math.cos(pa + e * 0.5) * r)); M.d.hit = this.hurt(0.85, WHO[k] + '’s arm', s2[0], s2[1], 950); }
      if ((M.d.cr = (M.d.cr || 0) - dt) <= 0) { M.d.cr = 0.05; for (const q2 of [900, 1600, 2400]) { const [cx, cy] = this.loc(Q.at(Math.sin(h) * q2, 0, Math.cos(h) * q2)); this.crush(cx, cy, 210); if (Math.random() < 0.6) this.g.fx.dust(this.w(cx, cy, 20), k ? ASH : WOODY, 90); } this.shed(k, wp(h, 60).addScaledVector(od(h), 150), 2, 420, 20); } if (this.on(M, 1.14)) { this.g.audio.playAt('S_SwingBig', A.p, 1.3, 0.45); this.g.shakeAt(A.p, 500); } }
    else if (t < 2.5) { const q = (t - 1.98) / 0.52; A.want = { p: wp(th1, 96 + 800 * ss(q)), d: od(th1), n: bk(th1), rate: 9, cu: 0.3, st: 2.4 }; L.y = -e * 0.3; L.f = 0.2; L.hip = -120; L.hz = 0.9; L.jaw = 0.05; } else M.done = true;
  }
  // Bloom: briar comes up in rows, spread out from her; and then again in the gaps between. p: x, y it comes from, which way, how many times
  rows(M, s) { const [x, y, a] = M.d.A[s], n = s % 2 ? 4 : 5; return Array.from({ length: n }, (_, j) => { const b = a + (j - (n - 1) / 2) * 0.4, ux = Math.sin(b), uy = Math.cos(b), q = x * ux + y * uy, R = Math.min(4300, -q + Math.sqrt(Math.max(0, q * q - (x * x + y * y) + (CROWN.R - 40) ** 2))); return R > 700 ? [x + ux * 320, y + uy * 320, x + ux * R, y + uy * R, R - 320] : null; }).filter(Boolean); }
  m_briar0(M) { M.d.who = [0]; M.d.mk = []; M.d.A = [M.p.slice(0, 3)]; this.cry(0, 0.7); this.hint('briar', 'JUMP OVER THE THORNS', 3, 2); this.sowRow(M, 0, 1.25); }
  // (NOTES 555) the next wave: where she looks by then, which is after you, as far as she can turn in the time
  briarOn(M, s) { const [x, y, a] = M.d.A[s - 1], P = this.pick(); if (!P) return [x, y, a]; const c = this.unit(0), [u, v] = this.lead(P, 0.6, 0.5), b = a + clamp(norm(Math.atan2(u - c.x, v - c.y) - a), -0.85, 0.85); return [...this.facing(0, b), b]; }
  sowRow(M, s, life) { (M.d.L ||= [])[s] = this.rows(M, s); for (const [x0, y0, x1, y1] of M.d.L[s]) M.d.mk.push(this.lane(x0, y0, x1, y1, 140, life, { tail: 0.12, col: YEL })); }
  m_briar(M) {
    const [, , , n] = M.p, Q = this.si[0], t = M.t, L = Q.L, T = 1.25, G2 = 1.0, end = T + (n - 1) * G2; for (let s = 1; s < n; s++) if (!M.d.A[s] && M.d.A[s - 1]) { const A = this.live(M, s, T + (s - 1) * G2 + 0.02, () => this.briarOn(M, s)); if (A) { M.d.A[s] = A; this.sowRow(M, s, Math.max(0.3, T + s * G2 - t)); } } this.face(M, 0, M.d.A[M.d.A.length - 1][2], 0.6); Q.look = Q.at(0, 300, 2600); L.eye = 1; L.sd = L.s = L.y = 0; L.bk = 0; L.hx = 0;
    { const w = t < T ? t / T : ((t - T) % G2) / G2, last = t > end; L.f = last ? 0.12 : lerp(0.5, -0.12, ss((w - 0.45) / 0.5)) * (this.mode === 1 ? 0.85 : 1); L.hip = last ? 0 : lerp(-260, 40, ss((w - 0.45) / 0.5)); L.hz = 1.5; L.jaw = last ? 0.05 : 0.2; Q.flare = 0.3 * (1 - ss((t - end) / 0.4)); for (const A of Q.arms) { const u = ss((w - 0.42) / 0.5); A.want = last ? null : { p: Q.at(A.e * lerp(560, 900, u), lerp(Q.h + 420, Q.h + 1900, u), lerp(980, 520, u)), d: Q.dir(A.e * 0.3, lerp(-0.4, 0.9, u), 0.7), n: Q.dir(0, -lerp(0.6, -0.1, u), -0.6), rate: 13, cu: lerp(0.7, 0.1, u), st: 1.5 }; } }
    for (let s = 0; s < n; s++) { const h = T + s * G2; if (this.on(M, h)) { const D = M.d.L[s]; if (!D) continue; let hit = false; for (const [x0, y0, x1, y1, len] of D) { const m = Math.max(3, Math.round(len / 235)); for (let j = 0; j < m; j++) { const u = (j + 0.5) / m, z = 26 * Math.sin(j * 2.3 + s); this.crop[0].add(this.w(lerp(x0, x1, u) + z, lerp(y0, y1, u) - z), rnd(0.85, 1.1), 0.42, u * 0.09); } if (!hit) hit = this.hitLane(x0, y0, x1, y1, 135, 0.85, 'Bloom’s briar', 520, LOWH); for (const u of [0.15, 0.4, 0.65, 0.9]) this.crush(lerp(x0, x1, u), lerp(y0, y1, u), 200); this.shed(0, this.w(lerp(x0, x1, 0.4), lerp(y0, y1, 0.4), 60), 7, 640, 32); } this.g.audio.playAt('S_Briar', this.g.player.pos, 1, 0.95, 0.05); this.g.shakeAt(this.g.player.pos, 420); } }
    { const s = Math.max(0, Math.ceil((t - T) / G2)), D = s < n && M.d.L[s]; if (D) { const me = this.my(); if (D.some(([x0, y0, x1, y1]) => { const dx = x1 - x0, dy = y1 - y0, u = clamp(((me.x - x0) * dx + (me.y - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(me.x - x0 - dx * u, me.y - y0 - dy * u) < 170; })) this.bar = Math.min(this.bar, T + s * G2 - t); } }   // when to jump
    if (t > end + 0.75) M.done = true;
  }
  // Bloom: heads of flowers come down out of her crown, shut, one after another. p: x, y, x, y...
  m_petals0(M) { M.d.who = [0]; this.drop0(M); this.cry(0, 0.5, 1.15); }
  m_petals(M, dt) {
    const t = M.t, Q = this.si[0], L = Q.L, end = M.d.end; L.eye = 1; if (t > 0.3 && t < end - 0.2) this.turnTo(M, 0, dt); if (this.newest(M, 0)) { const u = ss(t / 0.5) * (1 - ss((t - end + 0.5) / 0.5)); L.f = -0.2 * u; L.hip = 60 * u; L.hz = 1.4; L.s = 0.1 * Math.sin(t * 9) * u; L.y = 0.12 * Math.sin(t * 9 + 1) * u; L.jaw = 0.12; L.hx = -0.35 * u; Q.flare = 0.22 * u; for (const A of Q.arms) A.want = u > 0.1 ? { p: Q.at(A.e * 980, Q.h + 2300 + 60 * Math.sin(t * 9), 180), d: Q.dir(A.e * 0.35, 0.95, 0.1), n: Q.dir(0, 0.1, -1), rate: 7, cu: 0.15, st: 1.4 } : null; }
    this.dropping(M); if (t > end + 0.35) M.done = true;
  }
  m_drop0(M) { this.drop0(M); }
  m_drop(M) { this.dropping(M); if (M.t > M.d.end + 0.1) M.done = true; }
  drop0(M) { const p = M.p; M.d.b = []; for (let i = 0; i < p.length; i += 2) M.d.b.push([p[i], p[i + 1], 1.45 + i * 0.1, null]); M.d.end = 1.35 + p.length * 0.1; }
  // (NOTES 555) in a whole shower of them each one is aimed when it lets go up there (beh.js rainOn), not all at the start
  dropping(M) {
    const t = M.t, Q = this.si[0], v = M.v || 1; M.d.b.forEach((b, i) => {
      if (!b[3] && t > b[2] - 1.25) {
        if (i && M.k === 'm_petals') { const at = this.live(M, i, b[2] - 1.25, () => this.rainOn(i, walkable) || [b[0], b[1]]); if (!at && t < b[2] - 0.95) return; if (at) { b[0] = at[0]; b[1] = at[1]; } }
        const T = Math.max(0.3, b[2] - t); b[3] = 1; this.disc(b[0], b[1], 330, T); const o = new THREE.Group(), s = Q.on('crown', rnd(-30, 30), 40, rnd(-20, 20)), e = this.w(b[0], b[1], 150), sp = rnd(-3, 3); this.mesh(K.bud(), o); this.bit(T / v, o, (q) => { const u = Math.min(1, q.t * v / T), y = u < 0.45 ? lerp(s.y, 2900, eout(u / 0.45, 2)) : lerp(2900, e.y, ein((u - 0.45) / 0.55, 1.7)), w = ss(u * 1.15); o.position.set(lerp(s.x, e.x, w), y, lerp(s.z, e.z, w)); o.rotation.set(0.25 * Math.sin(q.t * 5), q.t * sp, 0.2 * Math.sin(q.t * 4)); o.scale.setScalar(0.5 + 0.5 * Math.min(1, u * 2.4)); }); }
      if (b[3] === 1 && t >= b[2]) { b[3] = 2; const at = this.w(b[0], b[1], 40), o = new THREE.Group(); this.mesh(K.openRose(300), o); o.position.copy(this.w(b[0], b[1], 4)); o.rotation.y = rnd(0, 6); this.bit(1.5, o, (q) => { const u = q.t < 0.16 ? eout(q.t / 0.16, 2) : 1 - ein((q.t - 1.05) / 0.45, 2); o.scale.set(Math.max(0.01, u), Math.max(0.01, u * (q.t < 0.16 ? 1.6 : 1)), Math.max(0.01, u)); }); this.shed(0, at, 16, 760, 36); this.g.fx.dust(at, [0.9, 0.55, 0.6], 170); this.g.shakeAt(at, 300); this.loud('S_Petal', b[0], b[1], 1, 0.9); this.hitDisc(b[0], b[1], 330, 0.75, 'A falling blossom', 600); this.crush(b[0], b[1], 330); } });
  }
  // Wither: her hands go down into the floor, and hands come up out of it under your feet, one after another. Keep moving. p: how long
  m_hands0(M) { M.d.who = [1]; this.cry(1, 0.7); }
  m_hands(M) { const T = M.p[0], Q = this.si[1], L = Q.L, t = M.t; if (this.newest(M, 1)) { const u = ss(t / 0.55) * (1 - ss((t - T) / 0.5)); L.f = lerp(0.08, this.mode === 1 ? 0.75 : 0.85, u); L.hip = -560 * u; L.hz = 1.6; L.s = 0; L.y = 0.03 * Math.sin(t * 13) * u; L.eye = 1; L.jaw = 0.5 * u; L.hx = -0.45 * u; Q.look.lerp(this.g.player.pos, 0.08); Q.glow = u; for (const A of Q.arms) A.want = u > 0.05 ? { p: Q.at(A.e * 520, lerp(700, 40, u) + 14 * Math.sin(t * 21 + A.i * 2) * u, 1080), d: Q.dir(A.e * 0.1, -1, 0.15), n: Q.dir(0, 0.2, 1), rate: 10, cu: 0.2, st: 2.4 } : null; if (this.on(M, 0.5)) for (const A of Q.arms) { const [x, y] = this.loc(A.p); this.land(1, x, y, 200, 0.6); } } if (t > T + 0.55) M.done = true; }
  // one of those hands. p: x, y
  m_grab0(M) { M.d.mk = this.disc(M.p[0], M.p[1], 290, 0.96, { tail: 0.1 }); const o = (M.d.o = new THREE.Group()); this.mesh(K.handPalm(), o); M.d.f = [-0.95, -0.32, 0.32, 0.95, 2.7].map((a, i) => { const q = new THREE.Group(), f = new THREE.Group(); q.position.set(Math.sin(a) * 140, 8, Math.cos(a) * 140); q.rotation.y = a; o.add(q); q.add(f); this.mesh(K.handFinger([360, 400, 390, 340, 300][i]), f); return f; }); o.position.copy(this.w(M.p[0], M.p[1], -560)); o.rotation.y = rnd(0, 6); this.root.add(o); this.loud('S_HitWall', M.p[0], M.p[1], 0.35, 0.55); }
  m_grab(M) {
    const [x, y] = M.p, t = M.t, o = M.d.o, T = 0.96, up = t < T - 0.06 ? 0 : t < T + 0.07 ? eout((t - T + 0.06) / 0.13, 2) : t < T + 0.62 ? 1 : 1 - ein((t - T - 0.62) / 0.35, 1.6), cl = t < T + 0.05 ? 0 : ss((t - T - 0.05) / 0.15); o.position.y = lerp(-560, 6, up); for (let i = 0; i < 5; i++) M.d.f[i].rotation.x = lerp(0.62, i < 4 ? -0.34 : -0.42, cl); if (t < T && Math.random() < 0.25) this.g.fx.dust(this.w(x + rnd(-160, 160), y + rnd(-160, 160), 16), ASH, 70);
    if (this.on(M, T)) { this.land(1, x, y, 300, 0.7); this.loud('S_Bones', x, y, 0.8, 1.15); this.hitDisc(x, y, 290, 0.8, 'A hand from the ground', 420); this.crush(x, y, 290); } if (t > T + 1.0) M.done = true; if (M.done) this.root.remove(o);
  }
  // Wither: she pulls a dead bough out of the air over her head and brings it down along the floor. p: from x, y, which way
  m_bough0(M) { const [x, y, a] = M.p; M.d.who = [1]; M.d.mk = this.lane(x + Math.sin(a) * 330, y + Math.cos(a) * 330, x + Math.sin(a) * 3050, y + Math.cos(a) * 3050, 230, 1.4); const o = (M.d.o = new THREE.Group()); this.mesh(K.greatBough(), o); this.root.add(o); o.visible = false; this.cry(1, 0.8, 0.85); }
  m_bough(M) {
    const [x, y, a] = M.p, Q = this.si[1], L = Q.L, t = M.t, o = M.d.o, T = 1.4, jn = this.mode === 1 ? 0.85 : 1; this.face(M, 1, a, 0.7); Q.look = Q.at(0, 200, 2300); L.eye = 1; L.sd = L.s = L.y = 0; L.bk = 0; L.hx = 0; let tilt = 0.32, g = 1, mid;
    if (t < 0.9) { const q = eout(t / 0.8, 2); mid = Q.at(0, lerp(Q.h + 1500, Q.h + 2700, q), lerp(420, -120, q)); g = clamp((t - 0.12) / 0.7, 0.02, 1); L.f = lerp(0.3, -0.24, q) * jn; L.hip = lerp(-160, 70, q); L.hz = 1.2; L.jaw = 0.3; tilt = lerp(-0.1, 0.32, q); } else if (t < 1.18) { mid = Q.at(0, Q.h + 2720, -170); L.f = -0.27 * jn; tilt = 0.36; }
    else if (t < T) { const q = ein((t - 1.18) / 0.22, 2); mid = Q.at(0, lerp(Q.h + 2720, 330, q), lerp(-170, 1120, Math.sin(q * 1.571))); tilt = lerp(0.36, -1.571, q); L.f = 0.9 * jn; L.hip = -520; L.hz = 3.6; L.jaw = 0.6; } else { mid = Q.at(0, 330, 1120); tilt = -1.571; L.f = 0.86 * jn; L.hip = -520; L.hz = 1.4; L.jaw = 0.2; }
    if (t < 2.05) for (const A of Q.arms) A.want = { p: mid.clone().add(Q.off(A.e * 150, A.e * 70, 0)), d: Q.dir(-A.e * 0.55, Math.cos(tilt) * 0.5, -Math.sin(tilt) * 0.8 + 0.2), n: Q.dir(A.e, 0.2, 0), rate: t < 0.25 ? 14 : 60, cu: 0.62, st: 3 }; else if (t < 2.5) { L.f = 0.14; L.hip = -40; L.hz = 1; }
    o.visible = t > 0.12 && t < 2.6; if (o.visible) { const v = Q.dir(0, Math.cos(tilt), -Math.sin(tilt)), s = t > 2.05 ? 1 - (t - 2.05) / 0.5 : 1; o.position.copy(mid); o.quaternion.setFromUnitVectors(UP, v); o.scale.set(0.6 * g * Math.max(0.02, s), 0.75 * Math.min(1, g * 1.02), 0.6 * g * Math.max(0.02, s)); if (t > 2.05) o.position.y -= 160 * (t - 2.05) / 0.5; }
    if (this.on(M, T)) { for (const r of [560, 1120, 1680, 2240, 2800]) { const u = x + Math.sin(a) * r, v = y + Math.cos(a) * r; if (Math.hypot(u, v) > CROWN.R) continue; this.land(1, u, v, 320, 0.7); this.crush(u, v, 320); } this.hitLane(x + Math.sin(a) * 330, y + Math.cos(a) * 330, x + Math.sin(a) * 3050, y + Math.cos(a) * 3050, 230, 1.2, 'A dead branch', 1000); }
    if (this.on(M, 2.05)) for (let i = 0; i < 12; i++) { const r = 480 + 215 * i, u = x + Math.sin(a) * r, v = y + Math.cos(a) * r; this.shed(1, this.w(u, v, 80), 5, 480, 34); this.g.fx.dust(this.w(u, v, 50), ASH, 130); } if (t > 2.7) { this.root.remove(o); M.done = true; }
  }
  // both, and all the floor: every other slice of it breaks out in briar, and then the ones between in bones. p: which way it is laid, how many
  // times; and when they are apart, how long it takes them to come together back to back in the middle for it, and which way Bloom stands
  slices(M, s) { return [0, 1, 2, 3].map((j) => M.p[0] + (j * 2 + (s % 2)) * TAU / 8); }
  m_wheel0(M) { M.d.who = [0, 1]; M.d.mk = []; const c = this.mode === 2 ? { x: 0, y: 0 } : this.U[0]; M.d.c = [c.x, c.y]; this.cry(0, 0.9); this.cry(1, 0.9); if (!M.p[2]) this.wedge(M, 0, 1.75); this.hint('wheel', 'JUMP, OR GET INTO THE GAPS', 3, 2); }
  wedge(M, s, life) { for (const a of this.slices(M, s)) M.d.mk.push(this.cone(M.d.c[0], M.d.c[1], Math.PI / 2 - a, TAU / 16 - 0.015, CROWN.R + 150, life, { r0: 560, tail: 0.15, col: YEL })); }
  m_wheel(M) {
    const T0 = M.p[2] || 0, n = M.p[1], T = T0 + 1.75, G2 = 1.35, end = T + (n - 1) * G2, [cx, cy] = M.d.c, t = M.t; if (t < T0) { for (const k of [0, 1]) { const b = M.p[3] + k * Math.PI; this.walkTo(M, k, cx + Math.sin(b) * JOIN, cy + Math.cos(b) * JOIN, b, t / T0); } return; } if (T0 && this.on(M, T0)) this.wedge(M, 0, 1.75);
    const s0 = clamp(Math.ceil((t - T) / G2), 0, n - 1), w = clamp(1 - (T + s0 * G2 - t) / (s0 ? G2 : 1.75), 0, 1);
    for (const k of [0, 1]) { const Q = this.si[k], L = Q.L, mine = s0 % 2 === k && t < end, u = mine ? ss((w - 0.1) / 0.5) : 0, dn = mine ? ein((w - 0.86) / 0.14, 2) : 0; L.eye = 1; L.f = mine ? lerp(-0.22 * u, 0.5, dn) : 0.1; L.hip = mine ? 90 * u - 420 * dn : -60; L.hz = dn > 0 ? 3.2 : 1.2; L.s = L.y = 0; L.jaw = mine ? 0.5 * u : 0.1; L.hx = -0.2 * u; Q.glow = u; Q.flare = 0.25 * u; Q.look = Q.at(0, 900, 3000); for (const A of Q.arms) A.want = mine ? { p: Q.at(A.e * lerp(1250, 1000, dn), lerp(Q.h + 1500 + 800 * u, 320, dn), lerp(120, 760, dn)), d: Q.dir(A.e * 0.7, lerp(0.7, -0.6, dn), 0.3), n: Q.dir(0, lerp(0.2, 1, dn), lerp(-1, 0.3, dn)), rate: 13, cu: 0.1, st: 2.4 } : null; }
    for (let s = 0; s < n; s++) { const h = T + s * G2, k = s % 2; if (s && this.on(M, h - G2 + 0.02)) this.wedge(M, s, G2 - 0.02); if (!this.on(M, h)) continue; const me = this.my(), pr = Math.hypot(me.x - cx, me.y - cy), pa = Math.atan2(me.x - cx, me.y - cy); let hit = false;
      for (const a of this.slices(M, s)) { for (let j = 0; j < 22; j++) { const r = 640 + 3120 * Math.sqrt((j + 0.5) / 22), b = a + (((j * 0.618) % 1) - 0.5) * (TAU / 8 - 260 / r), x = cx + Math.sin(b) * r, y = cy + Math.cos(b) * r; if (Math.hypot(x, y) > CROWN.R - 40) continue; this.crop[k].add(this.w(x, y), rnd(0.95, 1.35), 0.55, (r - 540) / 3160 * 0.14); if (j % 4 === 0) this.shed(k, this.w(x, y, 60), 4, 700, 34); } if (Math.abs(norm(pa - a)) < TAU / 16 - 0.012 && pr > 560 && me.feet < LOWH) hit = true; if (this.host) for (const Z of this.g.enemies) { if (Z.dead || Z.isBoss || Z.raidHeart) continue; const [zx, zy] = this.loc(Z.pos), zr = Math.hypot(zx - cx, zy - cy); if (zr > 560 && Math.abs(norm(Math.atan2(zx - cx, zy - cy) - a)) < TAU / 16) { Z.lastHitExplosive = true; Z.takeHit(1e9, Z.pos, V3(0, 1, 0), false); } } }
      if (hit) this.hurt(1, k ? 'Wither’s bones' : 'Bloom’s briar', cx, cy, 600); this.g.shakeAt(this.g.player.pos, 900); this.g.audio.playAt('S_Explosion', this.g.player.pos, 0.6, 0.6); this.g.audio.playAt(k ? 'S_Bones' : 'S_Briar', this.g.player.pos, 1.3, 0.8); }
    if (t < end) { const me = this.my(), pa = Math.atan2(me.x - cx, me.y - cy); if (Math.hypot(me.x - cx, me.y - cy) > 520 && this.slices(M, s0).some((a) => Math.abs(norm(pa - a)) < TAU / 16 + 0.03)) this.bar = Math.min(this.bar, T + s0 * G2 - t); }
    if (t > end + 0.7) M.done = true;
  }
  // both, joined: they wind themselves up the wrong way round, all four hands drawn back; set a claw each in the floor; and let go. One arm of each comes round after the body like
  // a scythe, low along the floor, the other is flung up over them, and the gowns stand out. Then down go the hands to stop it; they go on past, and come back. p: which way, and where
  // to (x, y). Only the two low arms hurt: half a turn apart, so that there is time to come down from one jump before the next (four of them could not all be jumped)
  m_spin0(M) { M.d.who = [0, 1]; const c = this.U[0]; M.d.a0 = c.a; M.d.f = [c.x, c.y]; M.d.mk = this.mark(0, c.x, c.y, { r: 1600 * K5, r0: 420 * K5, life: 1.5, tail: 3.4, col: YEL }); this.cry(0, 0.8, 0.8); this.cry(1, 0.8, 0.8); this.hint('spin', 'JUMP OVER THEIR ARMS', 3, 2); }
  m_spin(M, dt) {
    const w = M.p[0], t = M.t, T = 1.5, S = 3.4, E = T + S, c = this.U[0], z = clamp(t - T, 0, S), om = 2.42, BACK = 0.62, run = om * (z < 0.5 ? z * z : z - 0.25), z2 = t - E, over = t < E ? 0 : 0.3 * (1 - Math.exp(-z2 * 9)) - 0.3 * ss((z2 - 0.28) / 0.5), back = t < T ? -BACK * ss((t - 0.12) / 0.95) : -BACK * (1 - ss(z / 0.35));
    c.a = M.d.a0 + w * (back + run + over); const now = t < T || t > E ? 0 : z < 0.5 ? om * z * 2 : om;
    // (NOTES 555) three times on the way they make up their minds anew where to: it is you they are after, not where you were. Slower than you run
    { const D = M.d, G = D.G || (D.G = [M.p[1], M.p[2]]); for (let j = 1; j < 4; j++) { const A = D.n === j ? null : j > (D.n || 0) && this.live(M, j, T + 0.75 * j, () => { const P = this.watch(c.x, c.y); return P ? this.toward(...this.lead(P, 0.5), 0, 1500) : null; }); if (A) { D.n = j; G[0] = A[0]; G[1] = A[1]; } }
      const e = ss(z / 0.6) * (1 - ss((z - S + 0.7) / 0.7)), dx = G[0] - c.x, dy = G[1] - c.y, l = Math.hypot(dx, dy) || 1, sp = Math.min(590, l * 1.8) * e, q = Math.min(1, dt * 3.5); D.vx = lerp(D.vx || 0, dx / l * sp, q); D.vy = lerp(D.vy || 0, dy / l * sp, q); if (t > T && t < E + 0.4) { c.x += D.vx * dt; c.y += D.vy * dt; } const p = this.w(c.x, c.y); M.d.mk.G.position.x = p.x; M.d.mk.G.position.z = p.z; }
    const wind = ss(t / 1.0), go = ss((t - T) / 0.28) * (1 - ss((t - E + 0.1) / 0.25)), up = ss((t - E - 0.42) / 0.5), dig = ss((t - T + 0.34) / 0.16) * (1 - ss((t - T) / 0.12)), beat = run * 4;
    // how far a hand is behind the arm it belongs to: drawn right back at first; and flung out, it still comes after
    const lag = t < T ? lerp(0.1, 0.98, wind) : 0.3 + 0.68 * Math.exp(-z * 6.5) - (t > E ? 0.3 * ss(z2 / 0.2) : 0), reach = t < T ? lerp(0.86, 0.66, wind) : lerp(0.66, 1, 1 - Math.exp(-z * 7)) - (t > E ? 0.12 * ss(z2 / 0.3) : 0);
    for (const k of [0, 1]) { const Q = this.si[k], L = Q.L, sw = Math.sin(beat + k * Math.PI); L.eye = 1; L.sd = L.bk = 0; L.hx = -0.12 * go;
      L.y = w * (t < T ? -0.62 * wind : lerp(-0.62, 0.4, go) + 0.07 * sw * go + (t > E ? 0.34 * Math.exp(-(((z2 - 0.16) / 0.16) ** 2)) : 0)) * (1 - up); L.f = lerp(0.12, 0.5, wind) * (1 - go) + (0.2 + 0.06 * sw) * go; L.f = t > E ? lerp(0.52, 0.08, up) : L.f; L.s = w * (t < T ? 0.16 * wind : -0.24 * go) * (1 - up); L.hip = (t < T ? -430 * wind - 120 * dig : lerp(-550, -330 + 95 * Math.abs(sw), ss(z / 0.4))) * (1 - up); L.hz = t < T ? 1.5 : t > E ? 1.9 : 2.6; L.jaw = lerp(0.12, 0.7, Math.max(dig, go)) * (1 - up);
      Q.flare = t < T ? 0.12 * wind : clamp(0.95 * go + 0.06 * sw, 0, 1); Q.glow = 0.7 * Math.max(dig, go); Q.look = t < T ? Q.at(-w * 900 * wind, 500, 1700) : t < E ? Q.at(w * 1500, 260, 1150) : Q.at(0, 700, 2200);
      for (const A of Q.arms) { const e = A.e, lo = e * w > 0, stop = t > E ? ss(z2 / 0.16) : 0, top = (1620 + 130 * sw) * K5, h = Q.a + e * (lo ? 0.785 : 1.05) - w * lag * (lo ? 1 : 0.55), R = 1270 * K5 * reach * (lo ? 1 : lerp(lerp(1, 0.52, go), 0.95, stop)), d = V3(Math.sin(h), 0, Math.cos(h)), tan = V3(d.z * w, 0, -d.x * w), y = t < T ? lerp(lerp(700, 1500, wind) * K5, lo ? 30 : 1500 * K5, dig) : lo ? 30 + 12 * Math.abs(sw) : lerp(top, 40, stop), P = V3(this.c[0] + c.x + d.x * R, y, this.c[1] + c.y + d.z * R), key = 'f' + k + A.i;
        if (t < E + 0.42) A.want = { p: t < 0.5 ? (M.d[key] ||= A.p.clone()).clone().lerp(P, eout(t / 0.5, 2)) : P, d: d.clone().addScaledVector(tan, t < T ? -0.35 * (1 - dig) : -0.42).addScaledVector(UP, t < T ? lerp(0.5, lo ? -0.45 : 0.7, dig) : lo ? -0.14 : lerp(0.85, -0.5, stop)).normalize(), n: t < T ? V3(-d.z * w, 0.4, d.x * w) : tan.clone().multiplyScalar(-1).addScaledVector(UP, 0.45), rate: 60, cu: t < T ? lerp(0.05, lo ? 0.5 : 0.1, dig) : t > E ? 0.5 : lo ? 0.16 : 0.05, st: 3.4, pole: lerp(-0.25, lo ? 0.55 : -0.1, go) };
        // what it leaves behind it in the air, and on the floor
        const tip = A.p ? A.p.clone().addScaledVector(A.d || d, 330 * K5) : P, sh = Q.on('chest', 0, 0, 0); this.swish[k * 2 + A.i].add(lo ? tip.clone().setY(22) : tip.clone(), lo ? tip.clone().lerp(sh, 0.16).setY(128) : tip.clone().lerp(sh, 0.2), dt, go > 0.35);   // the low ones no higher than you have to jump
        if (this.on(M, lo ? T - 0.18 : E + 0.15)) { const [x, y0] = this.loc(P); this.land(k, x, y0, 200, 0.6); this.loud('S_HitWall', x, y0, 0.6, 0.8); }
        if (t > (lo ? E : E + 0.15) && t < E + 0.42 && Math.random() < dt * 40) { this.shed(k, tip.clone().setY(30), 2, 520, 30); this.g.fx.dust(tip.clone().setY(20), k ? ASH : WOODY, 150); }
        if (now > 0 && lo) { const me = this.my(), pr = Math.hypot(me.x - c.x, me.y - c.y), pa = Math.atan2(me.x - c.x, me.y - c.y), ah = norm(pa - h) * w, kh = 'h' + key, was = M.d[kh]; M.d[kh] = ah; if (pr > 420 * K5 && pr < 1600 * K5 && ah > 0) this.bar = Math.min(this.bar, ah / Math.max(0.6, now)); if (was !== undefined && was > 0 && was < 0.9 && ah <= 0) { if (pr < 3200 * K5) this.g.audio.playAt('S_SwingBig', tip, 1.1, 0.62 + 0.08 * k); if (pr > 420 * K5 && pr < 1590 * K5 && me.feet < 105 && !(M.d.cd > 0)) { M.d.cd = 0.7; this.hurt(0.7, WHO[k] + '’s arm', me.x - Math.cos(h) * w * 200, me.y + Math.sin(h) * w * 200, 800); } }
          if ((M.d.cr = (M.d.cr || 0) - dt / 4) <= 0) { M.d.cr = 0.045; for (const r of [450, 740, 1030]) this.crush(c.x + Math.sin(h) * r, c.y + Math.cos(h) * r, 210); const fx = this.g.fx, f = tip.clone().setY(24); fx.dust(f, k ? ASH : WOODY, 105); for (let q = 0; q < 2; q++) { const a = rnd(0.35, 1), o = tip.clone().lerp(sh, 1 - a), v = tan.clone().multiplyScalar(rnd(260, 620)).addScaledVector(d, rnd(120, 420)); v.y = rnd(120, 520); fx.add({ pos: o.setY(Math.max(30, o.y * 0.5)), vel: v, gravity: 420, drag: 1.1, life: rnd(0.7, 1.4), size0: rnd(26, 46), size1: rnd(14, 24), rot: rnd(0, 360), rotVel: rnd(-420, 420), c0: [...COLS[k][Math.floor(rnd(0, 3))], 1], fadeOut: 0.4, tex: 'FX_Disc' }); } } } } }
    M.d.cd = (M.d.cd || 0) - dt; if (this.on(M, T + 0.02)) { this.cry(0, 1, 1.15); this.cry(1, 1, 1.1); this.g.shakeAt(this.g.player.pos, 420); } if (t > E + 0.95) { c.a = norm(c.a); M.done = true; }
  }
  // down on whoever has got in underneath. p: whose gown it is (2: both)
  m_sit0(M) { const k = M.p[0], c = k === 2 ? this.U[0] : this.U[k]; M.d.who = k === 2 ? [0, 1] : [k]; M.d.c = [c.x, c.y]; M.d.r = k === 2 ? 540 : 320; M.d.mk = this.disc(c.x, c.y, M.d.r, 1.0); this.cry(k === 1 ? 1 : 0, 0.6, 0.9); }
  m_sit(M) { const t = M.t, T = 1.0, [x, y] = M.d.c; for (const k of M.d.who) { const Q = this.si[k], L = Q.L, dn = -(Q.h + 460); L.eye = 1; L.f = 0; L.s = L.y = 0; L.sd = L.bk = 0; Q.flare = t < T ? 0.35 : 0.1; Q.look.lerp(this.w(x, y, 0), 0.1); if (t < 0.84) { L.hip = 200 * ss(t / 0.6); L.hz = 1.2; } else if (t < T + 0.5) { L.hip = dn; L.hz = 4; L.jaw = 0.4; } else { L.hip = 0; L.hz = 0.9; L.jaw = 0.05; } for (const A of Q.arms) if (t < T + 0.4) A.want = { p: Q.at(A.e * 1200, Q.h + (t < 0.84 ? 1900 : 700), 100), d: Q.dir(A.e, 0.4, 0), n: Q.dir(0, 1, 0), rate: 7, cu: 0.1, st: 1.4 }; } if (this.on(M, T)) { this.land(M.d.who[0], x, y, M.d.r, 1.4); if (M.d.who[1]) this.shed(1, this.w(x, y, 60), 20, 900, 36); this.hitDisc(x, y, M.d.r, 1.2, M.p[0] === 1 ? 'Sister Wither' : M.p[0] ? 'The Graft Sisters' : 'Sister Bloom', 1200); this.crush(x, y, M.d.r); } if (t > 2.1) M.done = true; }
  // a scream. p: whose (2: both)
  m_scream0(M) { M.d.who = M.p[0] === 2 ? [0, 1] : [M.p[0]]; for (const k of M.d.who) this.cry(k, 1.2, 0.9); this.g.audio.play('S_Phase', 1); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.1); }
  m_scream(M, dt) { const t = M.t; for (const k of M.d.who) this.wail(k, t, dt, 1.5); if (this.on(M, 0.4) || this.on(M, 0.9)) for (const k of M.d.who) this.bellow(this.si[k].on('head', 0, 0, 20), k ? [0.7, 0.68, 0.62] : [0.96, 0.6, 0.68], 26, 0.5); if (t > 1.9) M.done = true; }
  wail(k, t, dt, T) { const Q = this.si[k], L = Q.L, u = ss(t / 0.35) * (1 - ss((t - T) / 0.35)); L.eye = 1; L.f = -0.3 * u; L.hip = 90 * u; L.hz = 1.3; L.jaw = 1.15 * u; L.hx = -0.25 * u; L.s = 0.03 * Math.sin(t * 38) * u; L.y = 0; Q.glow = u; Q.flare = 0.45 * u; if (Q.look) Q.look.lerp(this.g.player.pos, 0.08); for (const A of Q.arms) A.want = u > 0.05 ? { p: Q.at(A.e * 1330, Q.h + 1750 + 26 * Math.sin(t * 40 + A.i), 260), d: Q.dir(A.e * 0.8, 0.55, 0.3), n: Q.dir(0, 0.3, -1), rate: 9, cu: 0.05, st: 1.4 } : null; if (u > 0.5 && Math.random() < dt * 14) this.shed(k, Q.on('crown', rnd(-40, 40), 20, 0), 3, 500, 34); if (u > 0.5 && Math.random() < dt * 10) this.g.shakeAt(this.g.player.pos, 260); }

  // ---------------------------------------------------------------- apart: what the two of them do with the cord between them
  walkTo(M, k, x, y, a, u) { const c = this.U[k], f = (M.d['w' + k] ||= { ...c }), s = u - Math.sin(u * TAU) / TAU * 0.55; c.x = lerp(f.x, x, s); c.y = lerp(f.y, y, s); c.a = f.a + norm(a - f.a) * ss(Math.min(1, u * 1.25)); this.stroll(k, M.t); }
  // they go to the two sides of the floor, pull it tight, and walk it round. Jump it as it comes. p: which way Bloom stands, which way round, how long it takes them to get there
  m_cord0(M) { M.d.who = [0, 1]; this.cry(1, 0.6, 1.2); }
  m_cord(M, dt) {
    const [a, w, T0] = M.p, t = M.t, R = 2700, H0 = 1.15, T1 = T0 + H0, S = 4.1, om = 1.02, z = clamp(t - T1, 0, S), th = w * om * (z < 0.7 ? z * z / 1.4 : z - 0.35), post = (k, q) => { const b = a + k * Math.PI + q; return [Math.sin(b) * R, Math.cos(b) * R, b + Math.PI]; };
    if (t < T0) { for (const k of [0, 1]) { const [x, y, f] = post(k, 0); this.walkTo(M, k, x, y, f, t / T0); } return; }
    if (this.on(M, T0) || !M.d.mk) { const [x0, y0] = post(0, 0), [x1, y1] = post(1, 0); M.d.mk = this.lane(x0 * 0.87, y0 * 0.87, x1 * 0.87, y1 * 0.87, 74, H0, { col: YEL, tail: 0.15 }); this.hint('cord', 'JUMP OVER THE ROPE', 4, 2); this.loud('S_Chain', 0, 0, 1.2, 0.5); }
    const live = t > T1 && t < T1 + S; this.pull = t < T1 + S; const hold = []; for (const k of [0, 1]) { const Q = this.si[k], c = this.U[k], L = Q.L, [x, y, f] = post(k, th), e = (k ? 1 : 1) * w; c.x = x; c.y = y; c.a = f - w * 0.55 * ss((t - T0) / 0.6) * (1 - ss((t - T1 - S) / 0.4)); L.eye = 1; L.f = 0.42; L.s = -w * 0.16; L.y = w * 0.3; L.hip = -330; L.hz = 1.3; L.jaw = live ? 0.35 : 0.1; L.sd = L.bk = 0; Q.look = this.w(0, 0, 300); Q.flare = live ? 0.25 : 0; const inn = V3(-Math.sin(f + Math.PI), 0, -Math.cos(f + Math.PI)), p = this.w(x, y, lerp(240, 62, ss((t - T0) / 0.7))).addScaledVector(inn, 460 * K5); hold.push(p);
      Q.arms.forEach((A) => { const near = A.e === (e > 0 ? 1 : -1); if (t < T1 + S + 0.1) A.want = near ? { p: p.clone().addScaledVector(inn, -85 * K5).setY(p.y + 16), d: inn.clone(), n: UP.clone(), rate: t < T0 + 0.5 ? 9 : 60, cu: 0.85, st: 3 } : { p: Q.at(A.e * 1150, Q.h + 1500 + 60 * Math.sin(t * 3), 260), d: Q.dir(A.e * 0.8, 0.5, 0.3), n: Q.dir(0, 0.6, -0.6), rate: 5, cu: 0.15 }; }); }
    this.hold = t < T1 + S + 0.15 ? hold : null;
    if (live) { const me = this.my(), pr = Math.hypot(me.x, me.y), pa = Math.atan2(me.x, me.y); for (const k of [0, 1]) { const ah = norm(pa - (a + k * Math.PI + th)) * w, was = M.d['h' + k]; M.d['h' + k] = ah; if (pr < 2390 && pr > 60 && ah > 0) this.bar = Math.min(this.bar, ah / om); if (was !== undefined && was > 0 && was < 0.9 && ah <= 0 && pr < 2350 && me.feet < 88 && !(M.d.cd > 0)) { M.d.cd = 0.8; const b = a + k * Math.PI + th; this.hurt(0.75, 'The cord', me.x - Math.cos(b) * w * 200, me.y + Math.sin(b) * w * 200, 700); } }
      M.d.cd = (M.d.cd || 0) - dt; if ((M.d.cr = (M.d.cr || 0) - dt) <= 0) { M.d.cr = 0.07; for (let r = -2100; r <= 2100; r += 350) { const x = Math.sin(a + th) * r, y = Math.cos(a + th) * r; this.crush(x, y, 210); if (Math.random() < 0.35) this.g.fx.dust(this.w(x, y, 14), [0.9, 0.72, 0.36], 80); } } if ((M.d.hu = (M.d.hu || 0) - dt) <= 0) { M.d.hu = 0.62; const r = clamp(me.x * Math.sin(a + th) + me.y * Math.cos(a + th), -2200, 2200); this.loud('S_Cord', Math.sin(a + th) * r, Math.cos(a + th) * r, 0.9, 1); } }
    if (t > T1 + S + 0.45) { this.pull = false; this.hold = null; for (const c of this.U) c.a = norm(c.a); M.done = true; }
  }
  // they take each other by one hand and dance round the floor, turning, the other arm flung out. In the middle, or out by the edge, is where
  // not to be danced on. p: where they start, which way round, how long it takes them to meet, and which of them is on which side
  m_waltz0(M) { M.d.who = [0, 1]; this.cry(0, 0.7, 1.2); this.hint('waltz', 'GET TO THE MIDDLE, OR THE EDGE', 4, 2); }
  m_waltz(M, dt) {
    const [a0, w, T0, sw] = M.p, t = M.t, RO = 1900, HB = 880 * K5, T1 = T0 + 0.5, S = 5.2, z = clamp(t - T1, 0, S), ang = a0 + w * 0.72 * (z < 1 ? z * z / 2 : z - 0.5), C = [Math.sin(ang) * RO, Math.cos(ang) * RO], tu = w * -2.6 * (z < 1 ? z * z / 2 : z - 0.5), ph = a0 + sw * Math.PI / 2 + tu, G = 335 * K5;
    if (!M.d.mk && t > T0 - 1.1) M.d.mk = this.mark(0, 0, 0, { r: RO + HB, r0: RO - HB, life: 1.6, tail: S });
    if (t < T0) { for (const k of [0, 1]) { const b = a0 + sw * Math.PI / 2 + k * Math.PI; this.walkTo(M, k, Math.sin(a0) * RO + Math.sin(b) * G, Math.cos(a0) * RO + Math.cos(b) * G, b + Math.PI, t / T0); } return; }
    for (const k of [0, 1]) { const Q = this.si[k], c = this.U[k], L = Q.L, b = ph + k * Math.PI; c.x = C[0] + Math.sin(b) * G; c.y = C[1] + Math.cos(b) * G; c.a = b + Math.PI; const u = ss((t - T0) / 0.5) * (1 - ss((t - T1 - S) / 0.3)); L.eye = k ? 1 : 0; L.f = -0.05 + 0.1 * Math.sin(z * 5.2 + k); L.s = 0.12 * Math.sin(z * 2.6); L.y = 0; L.hip = 90 * Math.sin(z * 5.2); L.hz = 1.4; L.jaw = 0.1; L.sd = L.bk = 0; Q.flare = 0.75 * u; Q.look = this.si[1 - k].on('head'); for (const A of Q.arms) A.want = u < 0.1 ? null : A.e === 1 ? { p: Q.at(20, Q.h + 1290, 650), d: Q.dir(-0.15, 0.1, 1), n: Q.dir(0, k ? 1 : -1, 0), rate: 14, cu: 0.6, st: 1.7 } : { p: Q.at(A.e * 1330, Q.h + 1050 + 90 * Math.sin(z * 5.2 + k), -430), d: Q.dir(A.e * 0.85, 0.05, -0.35), n: Q.dir(0, 1, -0.2), rate: 9, cu: 0.12, st: 1.9 }; }
    if (t > T1 && t < T1 + S) { const me = this.my(), d = Math.hypot(me.x - C[0], me.y - C[1]); if (d < HB && me.feet < 700 && !(M.d.cd > 0)) { M.d.cd = 1.1; this.hurt(1, 'The Graft Sisters', C[0], C[1], 1300); } M.d.cd = (M.d.cd || 0) - dt; if ((M.d.cr = (M.d.cr || 0) - dt) <= 0) { M.d.cr = 0.08; this.crush(C[0], C[1], HB - 40); for (let i = 0; i < 2; i++) { const b = rnd(0, TAU); this.shed(i, this.w(C[0] + Math.sin(b) * 700 * K5, C[1] + Math.cos(b) * 700 * K5, 260 * K5), 1, 460, 26); this.g.fx.dust(this.w(C[0] + Math.sin(b) * 700 * K5, C[1] + Math.cos(b) * 700 * K5, 20), WOODY, 100); } this.g.shakeAt(this.w(C[0], C[1]), 260); }
      if (this.host && (M.d.dr = (M.d.dr ?? 0.5) - dt) <= 0) { M.d.dr = 0.7; const p = []; for (const P of this.up()) { const [x, y] = this.lead(P, 0.5, 0.45); if (walkable(x, y)) p.push(r0(x), r0(y)); } if (p.length) this.cast('m_drop', p); } if (this.on(M, T1 + 0.05) || this.on(M, T1 + 1.7) || this.on(M, T1 + 3.4)) this.loud('S_SwingBig', C[0], C[1], 1.1, 0.4); }
    if (t > T1 + S + 0.4) { for (const c of this.U) c.a = norm(c.a); M.done = true; }
  }
  // Bloom: she sows. Five buds, gold in the middle. Shoot them before her sister comes to reap. p: x, y of each
  m_sow0(M) { M.d.who = [0]; this.cry(0, 0.6, 1.25); for (let i = 0; i * 2 + 1 < M.p.length && i < 5; i++) this.bAt[i].copy(this.w(M.p[i * 2], M.p[i * 2 + 1], 128)); this.hint('sow', 'SHOOT THE BUDS BEFORE WITHER GETS THEM', 6, 2); }
  m_sow(M) {
    const t = M.t, Q = this.si[0], L = Q.L, T = 0.75; L.eye = 1; L.s = L.y = 0; L.hz = 1.5; L.f = t < T ? lerp(0.1, 0.5, ss(t / 0.5)) : t < 1.5 ? -0.25 : 0.08; L.hip = t < T ? -260 * ss(t / 0.5) : 0; L.jaw = 0.15; Q.flare = t > T ? 0.4 * (1 - ss((t - 1.2) / 0.5)) : 0; if (t < 1.6) for (const A of Q.arms) A.want = t < T ? { p: Q.at(A.e * 260, Q.h + 760, 760), d: Q.dir(-A.e * 0.5, -0.2, 0.8), n: Q.dir(0, -1, 0.2), rate: 9, cu: 0.6 } : { p: Q.at(A.e * 1250, Q.h + 1850, 420), d: Q.dir(A.e * 0.7, 0.6, 0.5), n: Q.dir(0, -0.4, -1), rate: 16, cu: 0.05, st: 1.4 };
    if (this.on(M, T)) { const from = Q.at(0, Q.h + 1000, 700); for (let i = 0; i * 2 + 1 < M.p.length && i < 5; i++) { const o = new THREE.Group(), to = this.bAt[i].clone(), m = this.mesh(K.bud(), o); m.scale.setScalar(0.62); this.bit(0.85, o, (q) => { const u = q.t / 0.85; o.position.copy(from).lerp(to, u); o.position.y += 1500 * Math.sin(u * Math.PI); o.rotation.set(q.t * 7, q.t * 3 + i, 0); }); } this.loud('S_SwingBig', ...this.at2(0), 1, 0.9); }
    if (this.on(M, T + 0.85)) for (let i = 0; i * 2 + 1 < M.p.length && i < 5; i++) { this.shed(0, this.bAt[i], 8, 420, 28); this.loud('S_Petal', M.p[i * 2], M.p[i * 2 + 1], 0.8, 1.3); if (this.host) this.sacs[i].grow(); } for (const S of this.sacs) S.open = true; if (t > 1.9) M.done = true;
  }
  // Wither: and she reaps what her sister sowed. p: which of the buds
  m_reap0(M) { M.d.who = [1]; M.d.mk = M.p.map((i) => this.disc(this.bAt[i].x - this.c[0], this.bAt[i].z - this.c[1], 640, 1.7)); this.cry(1, 0.9, 1.1); }
  m_reap(M) {
    const t = M.t, T = 1.7, Q = this.si[1], L = Q.L, u = ss(t / 0.8), c = seg(t, T - 0.14, T); M.p.forEach((i, j) => { if (!this.sacs[i].alive && t < T && !M.d['x' + j]) { M.d['x' + j] = 1; M.d.mk[j].age = Math.max(M.d.mk[j].age, M.d.mk[j].life); } }); L.eye = 1; L.f = lerp(-0.22 * u, 0.4, c); L.hip = lerp(80 * u, -240, c); L.s = L.y = 0; L.hz = c > 0 ? 3.4 : 1.2; L.jaw = 0.5 * u; L.hx = -0.2 * u; Q.glow = u; if (t < T + 0.4) for (const A of Q.arms) A.want = { p: Q.at(A.e * lerp(1000, 420, c), Q.h + lerp(1300 + 900 * u, 900, c), lerp(420, 900, c)), d: Q.dir(-A.e * 0.2, lerp(1, 0.3, c), 0.4), n: Q.dir(A.e * 0.3, 0, lerp(-1, -0.3, c)), rate: 12, cu: lerp(0.1, 1, c), st: 1.7 };
    if (this.on(M, T)) { let hit = false; M.p.forEach((i, j) => { if (M.d['x' + j] || !this.sacs[i].alive) return; const x = this.bAt[i].x - this.c[0], y = this.bAt[i].z - this.c[1]; for (let n = 0; n < 9; n++) { const a = n * 2.4, r = n ? 150 + 400 * Math.sqrt(n / 9) : 0; this.crop[2].add(this.w(x + Math.cos(a) * r, y + Math.sin(a) * r), n ? rnd(0.8, 1.1) : 1.5, 0.6, r / 640 * 0.08); } this.land(1, x, y, 560, 0.9); this.loud('S_Bones', x, y, 1.1, 0.85); this.crush(x, y, 640); if (!hit) hit = this.hitDisc(x, y, 640, 0.9, 'Exploding buds', 700); if (this.host) { this.sacs[i].drop(); } }); } if (t > T + 0.8) M.done = true;
  }

  // ---------------------------------------------------------------- how they come apart, and how the one gets the other up again
  m_tear0(M) { M.d.who = [0, 1]; M.d.c = { ...this.U[0] }; this.cry(0, 1.2, 0.95); this.cry(1, 1.2, 0.95); this.g.audio.play('S_Phase', 1); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.12); }
  m_tear(M, dt) {
    const t = M.t, T = 1.75;
    if (t < T) { const u = ss(t / 1.3), sh = Math.sin(t * 46) * u; for (const k of [0, 1]) { const Q = this.si[k], L = Q.L; L.eye = 1; L.f = 0.62 * u + 0.03 * sh; L.hip = -430 * u; L.hz = 1.5; L.jaw = 0.7 * u; L.s = 0.05 * sh; L.y = 0; Q.glow = u; Q.look = Q.at(0, 400, 2400); for (const A of Q.arms) A.want = { p: Q.at(A.e * 640, 96, 1500 + 20 * sh), d: Q.dir(A.e * 0.15, -0.05, 1), n: UP.clone(), rate: 9, cu: lerp(0.1, 0.6, u), st: 3 }; }
      for (let i = 0; i < 9; i++) { const s = 0.62 + i * 0.125; this.snap[i] = t > s ? 0 : clamp((s - t) / 0.4 + 0.35, 0.35, 1); if (this.on(M, s)) { const p = this.si[0].on('chest', ((i % 3) - 1) * 14, [-34, -10, 14][Math.floor(i / 3)], -20); this.shed(0, p, 6, 700, 30); this.shed(1, p, 6, 700, 30); this.g.audio.playAt('S_HitWall', p, 0.9, 0.9 + 0.05 * i); this.g.shakeAt(this.g.player.pos, 240); } } return; }
    if (!M.d.go) { M.d.go = [this.frame(0), this.frame(1)]; this.mode = 2; this.snap.fill(0); this.U = M.d.go.map((f) => ({ x: f.x, y: f.y, a: f.a })); const p = this.w(M.d.c.x, M.d.c.y, 780 * K5); for (const k of [0, 1]) this.shed(k, p, 40, 1100, 40); this.g.fx.dust(p, [0.8, 0.6, 0.55], 420); this.g.audio.playAt('S_Explosion', p, 1.3, 0.5); this.g.shakeAt(this.g.player.pos, 1100); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.1); }
    const q = clamp((t - T) / 1.25, 0, 1), z = eout(q, 1.8); for (const k of [0, 1]) { const f = M.d.go[k], c = this.U[k], back = ss((t - T - 1.15) / 0.8); c.x = f.x + Math.sin(f.a) * 850 * z; c.y = f.y + Math.cos(f.a) * 850 * z; c.a = f.a + (k ? -1 : 1) * Math.PI * back; this.ov[k] = { x: c.x, y: c.y, a: c.a, h: lerp(HJ, HW[k], ss((t - T) / 1.1)) }; if (t < T + 1.9) { const L = this.si[k].L; this.stroll(k, t); L.f = 0.62 * (1 - q) + 0.1; L.s = 0.16 * Math.sin(t * 6 + k) * (1 - q); L.hz = 1.1; } else this.wail(k, t - T - 1.9, dt, 0.9); } if (this.on(M, T + 1.95)) for (const k of [0, 1]) { this.cry(k, 1.1, 1); this.bellow(this.si[k].on('head', 0, 0, 20), k ? [0.7, 0.68, 0.62] : [0.96, 0.6, 0.68], 26, 0.5); } if (t > T + 3.2) { for (const c of this.U) c.a = norm(c.a); M.done = true; }
  }
  // the last third. The one that was hurt the most goes down; her sister comes to her, takes her by both hands and gets her up, and from then on
  // the cord between them is alight. p: which of them goes down, how long it takes the other to get to her, and which way each looks after it
  m_raise0(M) { const d = M.p[0]; M.d.who = [0, 1]; M.d.f = [{ ...this.U[0] }, { ...this.U[1] }]; this.cry(d, 1.2, 0.7); this.g.audio.play('S_Phase', 0.9); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.12); }
  m_raise(M, dt) {
    const [d, T1] = M.p, c = 1 - d, t = M.t, D = this.si[d], C = this.si[c], fd = M.d.f[d], fc = M.d.f[c], UD = this.U[d], UC = this.U[c], a = Math.atan2(fd.x - fc.x, fd.y - fc.y), go = Math.hypot(fd.x - fc.x, fd.y - fc.y) - 660 * K5, UPT = T1 + 0.45, END = UPT + 1.15;
    if (t < END) {
      const u = seg(t, 0.35, T1), v = u - Math.sin(u * TAU) / TAU * 0.6, up = ss(seg(t, UPT, UPT + 0.95)), L = D.L, st = ss(seg(t, 0, 0.9)); UC.x = fc.x + Math.sin(a) * go * v; UC.y = fc.y + Math.cos(a) * go * v; UC.a = fc.a + norm(a - fc.a) * ss(t / 0.7); UD.x = fd.x; UD.y = fd.y; UD.a = fd.a + norm(a + Math.PI - fd.a) * ss(seg(t, 0.15, 1.2));
      const h = lerp(lerp(HW[d], LOW, ein(seg(t, 0.3, 1.1), 1.6)), HW[d], up); this.ov[d] = { x: UD.x, y: UD.y, a: UD.a, h }; this.down = t > 0.5 && t < UPT ? d : undefined; if (this.on(M, 1.1)) this.land(d, UD.x, UD.y, 340, 1);
      L.f = t < UPT ? 0.5 * Math.sin(st * Math.PI) - 0.1 : lerp(0.3, -0.1, up); L.s = 0.2 * Math.sin(t * 5) * (1 - seg(t, 0.7, 1.4)); L.y = 0; L.hz = 1.1; L.hip = 0; L.jaw = 0.6 * (1 - st); L.eye = t < UPT ? 1 - st : up; D.glow = up; D.flare = 0.4 * up; if (t > UPT - 0.2) D.look = C.on('head');
      if (t > 0.35 && t < T1) this.stroll(c, t); else { const K2 = C.L; K2.eye = 1; K2.f = t < 0.35 ? -0.1 : lerp(0.62, -0.12, up); K2.hip = t < 0.35 ? 0 : lerp(-300, 0, up); K2.hz = 1.5; K2.s = K2.y = 0; K2.jaw = t < 0.35 ? 0.5 : 0.15; } C.look = D.on('head'); C.glow = up;
      if (t > T1 - 0.35) { const y = lerp(330, 1500, up); for (const A of C.arms) A.want = { p: C.at(A.e * lerp(240, 330, up), y, 600), d: C.dir(-A.e * 0.1, lerp(-0.2, 0.5, up), 0.9), n: C.dir(0, 1, 0.2), rate: 9, cu: 0.55, st: 2.6 }; for (const A of D.arms) A.want = { p: D.at(A.e * lerp(240, 330, up), y, 600), d: D.dir(-A.e * 0.1, lerp(-0.2, 0.5, up), 0.9), n: D.dir(0, -1, 0.2), rate: 7, cu: 0.55, st: 2.6 }; }
      if (this.on(M, UPT + 0.55)) { const m = this.w((UC.x + UD.x) / 2, (UC.y + UD.y) / 2, 760 * K5); for (const k of [0, 1]) this.shed(k, m, 30, 1000, 36); this.g.fx.add({ pos: m, life: 0.7, size0: 300, size1: 1500, c0: [1, 0.86, 0.5, 0.8], c1: [1, 0.6, 0.4, 0], fadeIn: 0.08, tex: 'FX_Glow', kind: 'add', glow: 1.3 }); this.g.audio.playAt('S_Explosion', m, 0.8, 0.8); this.loud('S_Cord', UD.x, UD.y, 1.2, 0.8); this.g.shakeAt(this.g.player.pos, 500); }
      return; }
    const q = t - END; for (const k of [0, 1]) { const U0 = this.U[k], a1 = M.p[2 + k], b = (M.d['e' + k] ??= U0.a); U0.a = b + norm(a1 - b) * ss(q / 0.55); { const f = (M.d['g' + k] ??= [U0.x, U0.y]), e = 330 * K5 * ss(q / 1.1) * (k === c ? -1 : 1); U0.x = f[0] + Math.sin(a) * e; U0.y = f[1] + Math.cos(a) * e; } if (q > 0.25) this.wail(k, q - 0.25, dt, 1.05); } if (this.on(M, END + 0.35)) for (const k of [0, 1]) { this.cry(k, 1.2, 0.95); this.bellow(this.si[k].on('head', 0, 0, 20), k ? [0.7, 0.68, 0.62] : [0.96, 0.6, 0.68], 18, 0.5); }
    if (q > 1.75) { for (const U0 of this.U) U0.a = norm(U0.a); M.done = true; }
  }

  // ---------------------------------------------------------------- the fight
  begin() { warm(); const E = this.bossOf('sisters', () => this.si[this.top].heart(), 10.5, { r: 310 * K5, h: 1200 * K5, emerge: 4.6 }); if (!E) return; this.go(PH.rise); this.g.audio.play('S_Phase', 0.9); }
  // what looked like a tree gets up
  entrance(dt) {
    const t = this.t; if (t < 3 && Math.random() < dt * (6 + 8 * t)) { const k = Math.random() < 0.5 ? 0 : 1; this.shed(k, this.si[k].on('crown', rnd(-60, 60), rnd(0, 50), rnd(-20, 20)), 2, 260, 28); } if (t > 0.3 && t < 3 && Math.random() < dt * 8) this.g.shakeAt(this.g.player.pos, 300);
    if (t > 0.9 && !this.e0) { this.e0 = true; this.loud('S_Groan1', 0, 0, 1.2, 0.4); this.loud('S_Slam', 0, 0, 1.2, 0.4); this.thud(0, 0, 420, WOODY, 1); } if (t > 3.05 && !this.e1) { this.e1 = true; this.begin1('m_scream', 0, [2]); }
  }
  stop(...ks) { for (const M of this.mv) if ((!ks.length || ks.includes(M.k)) && M.d.o && M.d.o.isObject3D) this.root.remove(M.d.o); super.stop(...ks); }
  phase(ph) { if (ph === PH.dead) { this.stop(); this.pull = false; this.hold = null; this.cry(0, 1.2, 0.7); this.cry(1, 0.8, 0.7); for (const m of this.marks) m.age = Math.max(m.age, m.life); if (this.host) for (const S of this.sacs) S.drop(); } if (ph === PH.fight) this.hint('weak', 'SHOOT BLOOM’S FACE AND WITHER’S HEART', 7, 1); }
  told(k, a) { if (k === 'ph') { if (!this.host) { this.ph = a | 0; this.t = 0; this.phase(this.ph); } } else if (k === 'act') this.act = a | 0; else if (k === 'pop') { const S = this.sacs[a | 0]; if (S) S.burst(); } }
  extra() { const f = (c) => [r0(c.x), r0(c.y), r0(c.a * 100)]; return [this.mode, 0, ...f(this.U[0]), ...f(this.U[1])]; }
  extraSync(d) {
    if (!Array.isArray(d)) return; if (this.mv.some((M) => M.d.who && M.d.who.length)) return; const m = d[0] | 0; if (this.ph === PH.fight && m !== this.mode && (m === 1 || m === 2)) { this.mode = m; this.snap.fill(m === 1 ? 1 : 0); for (const Q of this.si) for (const q of Q.legs) q.p = null; } if (this.ph === PH.rise) return; this.U.forEach((c, i) => { const q = 2 + i * 3; if (Math.hypot(c.x - d[q], c.y - d[q + 1]) > 60 || Math.abs(norm(c.a - d[q + 2] / 100)) > 0.1) { c.x = +d[q] || 0; c.y = +d[q + 1] || 0; c.a = (+d[q + 2] || 0) / 100; } });
  }
  rimSpot(r = CROWN.R - 330) { for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, p = this.g.findFreeLocationNear(this.w(Math.cos(a) * r, Math.sin(a) * r, 0), 0, 300); if (p) return p.add(V3(0, 90, 0)); } return null; }
  run(dt) {
    const g = this.g, E = this.bossE(); if (!E) { if (this.ph !== PH.dead && this.ph !== PH.rise) this.go(PH.dead); return; } if (E.dead) { if (this.ph !== PH.dead) { this.clearAdds(); this.go(PH.dead); } return; }
    this.hp = E.health / E.maxHealth; { const was = this.lastH ?? E.health; if (E.health < was) this.dmgd[this.top] += was - E.health; this.lastH = E.health; }
    for (const Z of g.enemies) { if (Z.dead || Z.raidHeart || Z.isBoss) continue; const [x, y] = this.loc(Z.pos); if (Math.hypot(x, y) > CROWN.R + 130) { const a = Math.random() * TAU, r = 1300 + Math.random() * 2000; Z.pos.copy(this.w(Math.cos(a) * r, Math.sin(a) * r, Z.half + 20)); Z.vel.set(0, 0, 0); } }
    if (this.ph === PH.rise) { if (this.t > 4.95 && !this.e2) { this.e2 = true; const P = this.pick(), [x, y] = P ? this.loc(P.pos) : [0, -1]; this.cast('m_go', [2, 0, 0, r3(this.U[0].a), 0, 0, r3(Math.atan2(x, y) + (x < 0 ? Math.PI : 0)), 1.1]); } if (this.t > 6.3) { this.go(PH.fight); this.slot[0].cd = 0.3; this.slot[1].cd = 4.5; } return; }
    if (this.ph !== PH.fight) return; this.watchSacs();
    const act = this.hp > 0.66 ? 1 : this.hp > 0.33 ? 2 : 3, body = this.mv.some((M) => M.d.who && M.d.who.length);
    if (act > this.act) { if (body || this.q.length) return; const n = this.act + 1; this.tell('act', n); if (n === 2) { this.cast('m_tear', []); this.bothT = 9; this.lead2 = Math.random() < 0.5 ? 0 : 1; } else { for (const S of this.sacs) S.drop(); this.reapT = 0; this.pairs = ['wheel']; this.bothT = 0.3; const [A, C] = this.U, P = this.pick(), [x, y] = P ? this.loc(P.pos) : [0, 0]; this.cast('m_raise', [this.dmgd[0] >= this.dmgd[1] ? 0 : 1, Math.round(clamp(Math.hypot(A.x - C.x, A.y - C.y) / 1300, 1.2, 2.6) * 100) / 100, r3(Math.atan2(x - A.x, y - A.y)), r3(Math.atan2(x - C.x, y - C.y))]); } this.slot = [{ cd: 0.3, n: 0 }, { cd: 1.6, n: 0 }]; return; }
    if (this.reapT > 0) { this.reapT -= dt; const L = this.sacs.filter((S) => S.alive).map((S) => S.i); if (!L.length && this.reapT < 9.5) this.reapT = 0; else if (this.reapT <= 0) { if (this.busy(1)) this.reapT = 0.1; else this.cast('m_reap', L); } }
    if (this.mode === 2) this.apart(dt); else this.together(dt);
  }
  // ---- what next
  near(c, L = this.up()) { let b = null, m = 1e9; for (const P of L) { const [x, y] = this.loc(P.pos), d = Math.hypot(x - c.x, y - c.y); if (d < m) { m = d; b = P; } } return [b, m]; }
  // the nearest a hand can come down to (x, y): from her own feet, wherever she will be standing by then
  reach(c, x, y) { const j = this.mode === 1 ? JOIN : 0, dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy) || 1, k = clamp(d, j + NEAR, j + FAR) / d; let u = c.x + dx * k, v = c.y + dy * k; const m = Math.hypot(u, v); if (m > CROWN.R - 120) { u *= (CROWN.R - 120) / m; v *= (CROWN.R - 120) / m; } return [r0(u), r0(v)]; }
  draw(S, W) { const L = W.filter((q) => q[1] > 0).map(([k, w]) => [k, k === S.last ? w * 0.2 : k === S.last2 ? w * 0.55 : w]); let s = Math.random() * L.reduce((a, q) => a + q[1], 0), k = L.length ? L[0][0] : null; for (const [n, w] of L) if ((s -= w) <= 0) { k = n; break; } S.last2 = S.last; S.last = k; S.n++; return k; }
  slam(k, x, y, hold = 0.5) { const c = this.unit(k), e = Math.random() < 0.5 ? 0 : 1, i = this.arm = this.arm === undefined ? e : 1 - this.arm, [u, v] = this.reach(c, x, y); this.cast('m_slam', [k, i, u, v, r3(Math.atan2(u - c.x, v - c.y)), hold]); }
  // (NOTES 571) what they raise, sow and drop comes up near you, not under the foot you are about to put down: the hands a hand's breadth or two off, and a little further apart in time
  get leadK() { return 0.66; }
  get rainK() { return 0.45; }
  chase(n, gap) { gap += 0.07; for (let i = 0; i < n; i++) this.later(0.55 + i * gap, () => { if (this.ph !== PH.fight) return; for (const P of this.up()) { let [x, y] = this.lead(P, 0.3, 0.45); if (i) { const a = rnd(0, TAU), r = rnd(0, 130); x += Math.cos(a) * r; y += Math.sin(a) * r; } if (walkable(x, y)) this.cast('m_grab', [r0(x), r0(y)]); } }); }
  heads(n) { return this.rainAt(n, walkable); }
  // the two of them held together: whoever faces somebody fights them, and the other helps
  together(dt) {
    if (this.mv.some((M) => M.d.who && M.d.who.length === 2)) return; const c = this.U[0], S = this.slot[0], H = this.slot[1], on = S.id && this.mv.some((M) => M.id === S.id), P = this.pick(); if (!P) return;
    H.cd -= dt; if (H.cd <= 0) { const k = on ? 1 - S.k : -1; if (k >= 0 && !this.busy(k) && !(S.big && on)) { H.cd = rnd(3.2, 4.6); if (k === 0) { const p = this.heads(6); if (p.length) this.cast('m_petals', p); } else { this.cast('m_hands', [2.3]); this.chase(5, 0.42); } } }
    if (on || this.mv.some((M) => M.k === 'm_slam')) return; S.cd -= dt; if (S.cd > 0) return; S.cd = GAP[0]; S.big = false;
    const [x, y] = this.lead(P, 0.35), dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy), a = Math.atan2(dx, dy), k = Math.abs(norm(a - c.a)) < Math.PI / 2 ? 0 : 1; if (this.busy(k)) { S.cd = 0.15; return; } S.k = k;
    const W = [['sit', d < 660 * K5 ? 7 : 0], ['slam', d > 520 * K5 && d < JOIN + FAR + 80 ? 3.6 : 0], ['rake', d > 520 * K5 && d < JOIN + 1400 * K5 && S.n > 0 ? 1.8 : 0], ['spin', S.n > 4 ? 1.4 : 0], ['wheel', S.n === 2 ? 60 : S.n > 5 ? 1.3 : 0], ['walk', d > 1400 ? 3.4 : S.n > 3 ? (d > 1000 ? 1.4 : 0.3) : 0]];
    if (k === 0) W.push(['briar', d > 700 ? 2.3 : 0.5], ['petals', 1.2]); else W.push(['hands', 1.9], ['bough', d > 800 ? 2.3 : 0]);
    const m = this.draw(S, W); S.id = this.mid + 1;
    if (m === 'sit') this.cast('m_sit', [2]); else if (m === 'slam') { const n = Math.random() < 0.5 ? 4 : 3; this.slam(k, x, y, 0.35); for (let i = 1; i < n; i++) this.later(i * 0.52, () => { const Q = this.pick(); if (!Q || this.ph !== PH.fight || this.mode !== 1) return; const [u, v] = this.lead(Q, 0.4); this.slam(k, u, v, 0.35); }); }
    else if (m === 'rake') this.cast('m_rake', [k, Math.random() < 0.5 ? 0 : 1, r3(a)]); else if (m === 'spin') { const [u, v] = this.toward(x, y, 0, 1500); this.cast('m_spin', [Math.random() < 0.5 ? 1 : -1, u, v]); } else if (m === 'wheel') this.cast('m_wheel', [r3(a + (Math.random() < 0.5 ? 1 : -1) * rnd(0.16, 0.36)), 2]);
    else if (m === 'briar') this.cast('m_briar', [...this.facing(0, a), r3(a), 2]); else if (m === 'petals') { const p = this.heads(8); if (p.length) this.cast('m_petals', p); }
    else if (m === 'hands') { this.cast('m_hands', [2.9]); this.chase(7, 0.38); } else if (m === 'bough') { this.cast('m_bough', [...this.facing(1, a), r3(a)]); S.big = true; }
    else if (m === 'walk') { this.shift(x, y); S.cd = 0.1; }
  }
  // the two held together, over the floor: so far towards (x, y), not nearer to it than keep, and not far from the middle
  toward(x, y, keep, most) { const c = this.U[0], a = Math.atan2(x - c.x, y - c.y), go = clamp(Math.hypot(x - c.x, y - c.y) - keep, 0, most); let u = c.x + Math.sin(a) * go, v = c.y + Math.cos(a) * go; const m = Math.hypot(u, v); if (m > 2100) { u *= 2100 / m; v *= 2100 / m; } return [r0(u), r0(v)]; }
  shift(x, y) { const c = this.U[0], a = Math.atan2(x - c.x, y - c.y), [u, v] = this.toward(x, y, 760, 1900), l = Math.hypot(u - c.x, v - c.y); if (l < 200) return; const t = Math.abs(norm(a - c.a)) < Math.PI / 2 ? a : a + Math.PI; this.cast('m_go', [2, r0(c.x), r0(c.y), r3(c.a), u, v, r3(t), Math.round(clamp(l / 1050, 0.6, 1.8) * 100) / 100]); }
  // one of them on foot, to within some way of (x, y); never into her sister, nor through where she is or where she is going
  walk(k, x, y, keep) {
    const c = this.U[k], a0 = Math.atan2(x - c.x, y - c.y), go = clamp(Math.hypot(x - c.x, y - c.y) - keep, -700, 2600), o = this.U[1 - k], W = this.mv.find((M) => M.k === 'm_go' && M.p[0] === 1 - k), O = [[o.x, o.y], ...(W ? [[W.p[4], W.p[5]]] : [])], CLR = 900 * K5; let best = null, score = -1e9;
    for (const da of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.4, -1.4]) for (const f of [1, 0.6]) { const g = go * f, a = a0 + da; let u = c.x + Math.sin(a) * g, v = c.y + Math.cos(a) * g; const m = Math.hypot(u, v); if (m > 3250) { u *= 3250 / m; v *= 3250 / m; } const dx = u - c.x, dy = v - c.y, l2 = dx * dx + dy * dy || 1; let clr = 1e9; for (const [ox, oy] of O) { const q = clamp(((ox - c.x) * dx + (oy - c.y) * dy) / l2, 0, 1); clr = Math.min(clr, Math.hypot(c.x + dx * q - ox, c.y + dy * q - oy)); }
      const sc = Math.min(clr, CLR) * 4 - Math.abs(Math.hypot(u - x, v - y) - keep) - Math.abs(da) * 200; if (sc > score) { score = sc; best = [u, v]; } }
    const [u, v] = best, l = Math.hypot(u - c.x, v - c.y); this.cast('m_go', [k, r0(c.x), r0(c.y), r3(c.a), r0(u), r0(v), r3(Math.atan2(x - u, y - v)), Math.round(clamp(l / 1500, 0.4, 1.9) * 100) / 100]);
  }
  // the two of them apart: one after you, the other keeping her distance and helping; in the last third both after you. Now and then something they do as a pair
  apart(dt) {
    if (this.mv.some((M) => M.d.who && M.d.who.length === 2)) return; this.bothT -= dt; const last = this.act === 3;
    if (this.bothT <= 0) { if (this.busy(0) || this.busy(1) || this.q.length) return; this.bothT = last ? rnd(7.5, 10) : rnd(10, 13); this.pair(); return; }
    for (const k of [0, 1]) { const S = this.slot[k], first = this.lead2 === k, lead = last || first; if (this.busy(k) || (S.id && this.mv.some((M) => M.id === S.id))) continue; S.cd -= dt; if (S.cd > 0) continue; if (this.bothT < 0.4) continue;
      const c = this.U[k], [P, d0] = lead ? [this.pick(), 0] : this.near(c); if (!P) continue; const [x, y] = this.lead(P, 0.35), d = lead ? Math.hypot(x - c.x, y - c.y) : d0, a = Math.atan2(x - c.x, y - c.y), o = this.U[1 - k], apart = Math.hypot(c.x - o.x, c.y - o.y); S.cd = first ? GAP[this.act - 1] : last ? rnd(0.4, 0.9) : rnd(0.8, 1.4);
      const jump = this.mv.some((M) => M.k === 'm_rake'), W = [['sit', d < 430 * K5 ? 7 : 0], ['slam', d > 330 * K5 && d < FAR + 60 ? (lead ? 3.6 : d < 800 ? 2 : 0) : 0], ['rake', d > 330 * K5 && d < 1400 * K5 && lead && S.n > 0 && !jump ? 2 : 0], ['walk', apart < 800 * K5 ? 6 : lead ? (d > 1100 ? 3.6 : d > 800 ? 0.9 : 0) : d < 1200 ? 1.6 : 0.2]];
      if (k === 0) W.push(['briar', lead ? 1.3 : 2.2], ['petals', lead ? 0.7 : 1.5], ['sow', !first && !this.reapT && !this.sacs.some((Q) => Q.alive) ? 2.6 : 0]); else W.push(['hands', lead ? 1 : 2.1], ['bough', d > 500 ? (lead ? 1.6 : 2) : 0]);
      const m = this.draw(S, W); S.id = this.mid + 1; if (first && S.n > 3) { S.n = 0; this.lead2 = 1 - k; }
      if (m === 'sit') this.cast('m_sit', [k]); else if (m === 'slam') { this.slam(k, x, y, 0.35); const n = !lead ? 1 : last ? 4 : 3; for (let i = 1; i < n; i++) this.later(i * (last ? 0.46 : 0.52), () => { const Q = this.pick(); if (!Q || this.ph !== PH.fight || this.mode !== 2 || this.has('m_raise')) return; const [u, v] = this.lead(Q, 0.4); this.slam(k, u, v, 0.35); }); }
      else if (m === 'rake') this.cast('m_rake', [k, Math.random() < 0.5 ? 0 : 1, r3(a)]); else if (m === 'briar') this.cast('m_briar', [r0(c.x), r0(c.y), r3(a), last ? 3 : 2]); else if (m === 'petals') { const p = this.heads(last ? 9 : 7); if (p.length) this.cast('m_petals', p); }
      else if (m === 'hands') { this.cast('m_hands', [2.6]); this.chase(last ? 7 : 6, 0.4); } else if (m === 'bough') this.cast('m_bough', [r0(c.x), r0(c.y), r3(a)]);
      else if (m === 'sow') { const p = [], b0 = Math.random() * TAU; for (let i = 0; i < 5; i++) { const b = b0 + i * TAU / 5, r = 1500 + 900 * (i % 2); p.push(r0(Math.sin(b) * r), r0(Math.cos(b) * r)); } this.cast('m_sow', p); this.reapT = 13; }
      else { if (apart < 800 * K5) { const b = Math.atan2(c.x - o.x, c.y - o.y); this.walk(k, c.x + Math.sin(b) * 1000, c.y + Math.cos(b) * 1000, 0); } else if (lead) this.walk(k, x, y, 620); else { const b = Math.atan2(c.x - x, c.y - y) + rnd(-0.6, 0.6); this.walk(k, x + Math.sin(b) * 1900, y + Math.cos(b) * 1900, 0); } S.cd = lead ? 0.1 : 0.5; } }
  }
  // what they do as a pair, each in its turn: the cord, the dance; in the last third all the floor in slices as well, and rows of briar with the dead bough across them
  pair() {
    if (!this.pairs || !this.pairs.length) this.pairs = this.act === 3 ? ['cross', 'cord', 'waltz', 'cross', 'wheel'] : ['cord', 'waltz']; const m = this.pairs.shift(), [A, B] = this.U, w = Math.random() < 0.5 ? 1 : -1, ab = Math.atan2(A.x - B.x, A.y - B.y), r2 = (x) => Math.round(x * 100) / 100, long = (P0, P1) => Math.max(Math.hypot(A.x - P0[0], A.y - P0[1]), Math.hypot(B.x - P1[0], B.y - P1[1])), at = (a, r, x = 0, y = 0) => [x + Math.sin(a) * r, y + Math.cos(a) * r];
    if (m === 'cord') this.cast('m_cord', [r3(ab), w, r2(clamp(long(at(ab, 2700), at(ab, -2700)) / 1300, 0.9, 2.6))]);
    else if (m === 'waltz') { const a = Math.atan2(A.x + B.x, A.y + B.y), C = at(a, 1900), sw = Math.sin(ab - a) >= 0 ? 1 : -1; this.cast('m_waltz', [r3(a), w, r2(clamp(long(C, C) / 1300, 1.1, 2.6)), sw]); }
    else if (m === 'wheel') { const P = this.pick(), [x, y] = P ? this.loc(P.pos) : [0, 1]; this.cast('m_wheel', [r3(Math.atan2(x, y) + w * rnd(0.16, 0.36)), 4, r2(clamp(long(at(ab, JOIN), at(ab, -JOIN)) / 1300, 0.8, 2.4)), r3(ab)]); }
    else { const go = (f) => () => { const P = this.pick(); if (!P || this.ph !== PH.fight || this.mode !== 2) return; f(...this.lead(P, 0.35)); }, bough = go((x, y) => { const c = this.U[1]; if (!this.busy(1)) this.cast('m_bough', [r0(c.x), r0(c.y), r3(Math.atan2(x - c.x, y - c.y))]); }); go((x, y) => { const c = this.U[0]; this.cast('m_briar', [r0(c.x), r0(c.y), r3(Math.atan2(x - c.x, y - c.y)), 4]); })(); this.slot[1].cd = 1.6; this.later(0.6, bough); this.later(3.6, bough); }
  }

  // ---------------------------------------------------------------- their end. They sit down back to back, as they were found; the stag comes down the
  // moonlight and touches them, and they go to wood: one tree with two trunks. Its blossom breaks out on every dead bough, and it gets light
  // where they will stand, and which way they will look: at you
  ends(keep = true) { if (this.en) return this.en; const [cx, cy] = this.c, [A, B] = this.si, C = this.mode === 2 ? { x: (A.x + B.x) / 2 - cx, y: (A.z + B.z) / 2 - cy } : { x: this.U[0].x, y: this.U[0].y }, m = Math.hypot(C.x, C.y); if (m > 2300) { C.x *= 2300 / m; C.y *= 2300 / m; } const [px, py] = this.loc(this.g.player.pos); const o = { C, fa: Math.atan2(px - C.x, py - C.y) }; if (keep) this.en = o; return o; }
  // what they leave behind lies in front of the tree, not in it
  lootAt(p) { const E = this.bossE(); if (E && !E.dead) return; const { C, fa } = this.ends(false), [x, y] = this.loc(p); if (Math.hypot(x - C.x, y - C.y) > 760) return; const n = (this.lootN = (this.lootN || 0) + 1) - 1, o = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 190, w = this.w(C.x + Math.sin(fa) * 880 + Math.cos(fa) * o, C.y + Math.cos(fa) * 880 - Math.sin(fa) * o, 0); p.set(w.x, Math.max(p.y, 60), w.z); }
  finale() {
    const [cx, cy] = this.c, F = [0, 1].map((k) => { const Q = this.si[k]; return { x: Q.x - cx, y: Q.z - cy, a: Q.a, h: Q.h }; }), one = 0, { C, fa } = this.ends();
    const e = (this.e = { F, C, a: F[one].a, one }); this.snap.fill(0); const S = this.root; e.tree = new SisterTree(this); { const m = U.moon.value, mo = Math.atan2(m.x, m.z), W = this.g.world; e.fa = fa; e.hart = new Hart(this, C, fa + (Math.sin(mo - fa) >= 0 ? 1 : -1) * 1.02, mo); e.lamp = { p: this.w(C.x + Math.sin(fa) * 640, C.y + Math.cos(fa) * 640, 760), c: new THREE.Color(0, 0, 0), size: 1500, ch: -1, n: 1 }; (W.lights = W.lights || []).push(e.lamp); }   // he comes to them from the side the moon is on; and a light on their faces, as from the blossom
    // the heads of white blossom, one on the end of every dead branch; the nearest to them first
    e.heads = BOUGHS.flatMap(([a, v]) => (isBloom(a) ? [] : headsOf(v).map(([x, y, z, R], i) => { const c = Math.cos(a / 57.2958), q = Math.sin(a / 57.2958), u = c * x - q * y, w = q * x + c * y; return { p: this.w(u, w, z + R * 0.1), s: R / 860, d: (Math.hypot(u - C.x, w - C.y) - 2000) / 2600 + 0.13 * (i % 3), a: a + i * 50 }; }))); const M = (e.M = new THREE.InstancedMesh(shp(whiteHead()), this.matOf(shp(whiteHead())), e.heads.length)); M.frustumCulled = false; M.count = 0; S.add(M);
    const env = this.g.env || (this.g.sky && this.g.sky.env); if (env) { const D = { sky: new THREE.Color(0x6f8fc4), fog: new THREE.Color(0xf2a884), lit: new THREE.Vector4(1.2, 1.0, 0.86, 1.06), shadow: new THREE.Vector4(0.52, 0.43, 0.54, 0.88) }; this.dawn = 0; env.mood = (Q) => { const k = this.dawn; Q.sky.lerp(D.sky, k); Q.fog.lerp(D.fog, k); Q.lit.lerp(D.lit, k); Q.shadow.lerp(D.shadow, k); }; const off = this.off; this.off = () => { env.mood = null; if (off) off(); }; }
  }
  dying(dt, time) {
    const t = this.t, g = this.g; if (!this.e) this.finale(); const e = this.e, C = e.C, TOUCH = 5.15, GO = 6.1, at = this.w(C.x, C.y, 0);
    if (t < GO + 0.12) for (const k of [0, 1]) { const Q = this.si[k], L = Q.L, f = e.F[k], a = e.a + (k === e.one ? 0 : Math.PI), u = ss(seg(t, 0.9, 3.0)), v = ss(seg(t, 1.8, 3.4)); this.ov[k] = { x: lerp(f.x, C.x + Math.sin(a) * SEAT, u), y: lerp(f.y, C.y + Math.cos(a) * SEAT, u), a: f.a + norm(a - f.a) * u, h: lerp(f.h, -300, ss(seg(t, 1.1, 3.0))) };
      Q.limp = 0.9 * v; L.eye = 1 - seg(t, 0.6, 2.2); L.f = t < 1 ? 0.22 * Math.sin(t * 9 + k) : 0.06; L.s = t < 1.4 ? 0.14 * Math.sin(t * 7 + k * 2) : 0.03; L.y = 0; L.hz = 0.9; L.hip = L.bk = L.sd = L.hx = L.hy = 0; L.jaw = t < 0.9 ? 0.5 : 0.03; Q.glow = 0; Q.flare = 0; Q.look = Q.at(0, 700, 2600); if (v > 0.02) for (const A of Q.arms) A.want = { p: Q.at(-A.e * 190, Q.h + 1500, 330), d: Q.dir(-A.e * 0.8, 0.5, 0.25), n: Q.dir(0, 0, 1), rate: 2.4 + 6 * v, cu: 0.5 }; }
    if (this.on2(3.0)) { this.thud(C.x, C.y, 560, WOODY, 0.9); this.cry(0, 0.5, 0.7); }
    e.hart.tick(dt, t, GO);
    if (t > TOUCH && t < GO && e.hart.st === 'touch') { const n = e.hart.nose(), u = (t - TOUCH) / (GO - TOUCH); for (let i = 0; i < 2; i++) if (Math.random() < dt * 60) g.fx.add({ pos: n.clone().add(V3(rnd(-50, 50), rnd(-50, 50), rnd(-50, 50))), vel: V3(rnd(-160, 160), rnd(40, 300), rnd(-160, 160)), drag: 1.4, life: 1.1, size0: 20 + 30 * u, size1: 4, c0: [1, 0.96, 0.84, 1], c1: [1, 0.72, 0.8, 0], tex: 'FX_Disc', kind: 'fx', glow: 1.4 }); if (Math.random() < dt * 24) g.fx.add({ pos: n, life: 0.4, size0: 120, size1: 260 + 460 * u, c0: [1, 0.93, 0.8, 0.5], c1: [1, 0.8, 0.8, 0], fadeIn: 0.1, tex: 'FX_Glow', kind: 'add', glow: 1.3 }); }   // where his nose is on them, it begins to glow
    if (this.on2(GO - 0.12)) { for (const [z, r] of [[300, 2300], [900, 3000]]) g.fx.add({ pos: at.clone().add(V3(0, z, 0)), life: 1.5, size0: r * 0.3, size1: r, c0: [1, 0.95, 0.84, 0.95], c1: [1, 0.86, 0.8, 0], fadeIn: 0.12, tex: 'FX_Glow', kind: 'add', glow: 1.6 }); g.audio.play('S_Win', 0.7, 0.8); g.shakeAt(g.player.pos, 500); }
    if (this.on2(GO)) { for (const Q of this.si) Q.show(false); for (const m of [this.strands.m, this.cord.m, this.cordG.m]) m.visible = false; e.on = true; for (let i = 0; i < 5; i++) { this.chips(at.clone().add(V3(0, 300 + i * 340, 0)), 26, [[1, 0.92, 0.92], [1, 1, 1], [0.94, 0.74, 0.78], WOODY], 1300, 42, [4, 4, 4, 1]); } g.fx.dust(at.clone().add(V3(0, 600, 0)), [1, 0.94, 0.92], 600); this.loud('S_Explosion', C.x, C.y, 0.8, 0.5); this.loud('S_Win', C.x, C.y, 1, 1); }
    if (e.on) { const u = clamp((t - GO) / 0.9, 0, 1), k = 1 - (1 - u) ** 3 * Math.cos(u * 7), w = lerp(0.45, 1, k) * TREE; e.tree.pose(at, e.fa, w, lerp(0.4, 1, k) * TREE, t); const q = 1 + 1.6 * Math.exp(-(t - GO) * 1.6); e.lamp.c.setRGB(1.0 * q * u, 0.78 * q * u, 0.70 * q * u); }
    if (t > GO) { let n = 0; for (const H of e.heads) { const u = clamp((t - GO - 0.25 - H.d) / 0.8, 0, 1); if (u <= 0) continue; if (!H.on) { H.on = 1; this.chips(H.p, 7, [[1, 0.95, 0.95], [1, 1, 1], [0.96, 0.78, 0.82]], 900, 50, [4]); if (n % 4 === 0) this.g.audio.playAt('S_Petal', H.p, 0.9, 1.4); } const s = H.s * (1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2); _m.compose(H.p, _q.setFromEuler(_e.set(0, H.a, 0)), _s.setScalar(Math.max(0.01, s))); e.M.setMatrixAt(n++, _m); } e.M.count = n; if (t < GO + 6) e.M.instanceMatrix.needsUpdate = true; }
    // white petals over everything, and the light coming up
    if (t > GO && t < GO + 9 && Math.random() < dt * 50) { const p = g.player.pos, q = V3(p.x + rnd(-1500, 1500), p.y + rnd(300, 1100), p.z + rnd(-1500, 1500)); g.fx.add({ pos: q, vel: V3(rnd(-60, 60), rnd(-130, -70), rnd(-60, 60)), drag: 0.02, life: rnd(4, 6), size0: 15, size1: 13, rot: rnd(0, 360), rotVel: rnd(-160, 160), c0: [1, 0.96, 0.96, 1], c1: [1, 0.94, 0.94, 0], fadeIn: 0.4, fadeOut: 1, tex: 'FX_Disc', kind: 'fx' }); }
    this.dawn = ss(seg(t, GO + 0.4, GO + 6)); U.moon.value.w = lerp(1, 0.3, this.dawn); void time; this.wt = t;
  }
  on2(at) { return (this.wt ?? -1) < at && this.t >= at; }
}
