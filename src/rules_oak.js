// (NOTES 459) The Humming Oak. The Sisters have grafted themselves into the old stag of the wood and set him down in the middle of the
// great oak, and his antlers have grown up through it and got a hold of the four hives. By the share of the horde that is down the graft
// on the next hive opens: there is something soft in it. Shoot that out, and the whole of that antler comes down; the bees are loose, and
// some of them go with every player from then on; what grew across the way lets go of it. Round the inside of the wall and up, hive by
// hive. When the last is free there is nothing holding him any more.
//   a hive    shut (the graft is closed on it), open (the graft can be hurt), free
//   a graft   counts its health in ordinary creatures. Left alone, the bees behind it get through it by themselves
//   a spring  a toadstool at the foot of each floor: step on it and it puts you back up there
// The horde comes up over the edge of the way and out of the holes in the wall, or, when you are down in the middle, off the edge above.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, TAU, rnd, clamp } from './rules_journey.js';
import { V, R } from './mapkit.js';
import { PRIM, shapeId } from './world.js';
import { G as U } from './render.js';
import { animateCharacter, buildCharacter, compactCharacter } from './character.js';
import { DEFAULT_LOOK } from './cosmetics.js';
import { Bees } from './bees.js';
import { Shafts } from './shafts.js';
import { Stag, BIG } from './boss_stag.js';
import { HOMES } from './ch2_oak.js';
import * as P from './props_oak.js';

const { at, sOf, lift, NESTS, RIM, WR, MID, nestAt, limbMid, whose } = P, lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), D2R = Math.PI / 180;
export const OPEN = [0.14, 0.34, 0.55, 0.76], HP = [9, 10, 11, 14], BARS = [103, 175, 247]; const { HOLES, HOLEZ } = P;
const WOODS = [[0.62, 0.42, 0.24], [0.42, 0.28, 0.16], [0.76, 0.56, 0.34]], BONES = [[0.84, 0.79, 0.7], [0.64, 0.59, 0.5], [0.93, 0.9, 0.82]], PETALS = [[0.89, 0.48, 0.6], [0.96, 0.7, 0.77], [0.7, 0.28, 0.42]], HONEY = [[1, 0.77, 0.28], [0.95, 0.62, 0.12], [1, 0.88, 0.55]];
const KEEPERS = [{ beard: 'long', outfit: 'mechanic', haircol: 'snow' }, { body: 'f', beard: 'none', stache: 'none', hair: 'braids', outfit: 'lumber', tone: 't2', haircol: 'ginger' }, { beard: 'round', outfit: 'drifter', tone: 't3', haircol: 'black' }, { beard: 'forked', outfit: 'mechanic', tone: 't4', haircol: 'grey' }], keeper = (i) => compactCharacter(buildCharacter(Object.assign({}, DEFAULT_LOOK, { hat: 'none' }, KEEPERS[i % KEEPERS.length]), { hands: ['half', 'half'] }));
const _hp = new THREE.Vector3(), FLIGHT = 1.5, NAMES = ['the first hive', 'the second hive', 'the third hive', 'the queen’s hive'];

export class Hum extends Journey {
  build() {
    const g = this.g, A = this.A; this.off = this.off || []; this.fr = 0; this.nf = 0; this.no = 0; this.lx = []; this.credit = true; this.falls = []; this.fly = null; const moon = U.moon.value.w; U.moon.value.set(0.2, 0.9, -0.3, 0.55); void moon;
    g.carry = (Q, dt) => this.hold(Q, dt); this.off.push(() => { g.carry = null; U.moon.value.w = 0; const W = g.world; if (W && W.lights) W.lights = W.lights.filter((q) => !this.lx.includes(q)); });
    this.solidM = this.mat(0, { surface: true, leaf: true }); const light = (p, size, c) => { const q = { p: p.clone(), c: new THREE.Color(c.r, c.g, c.b), size, ch: -1, n: 1 }; (g.world.lights = g.world.lights || []).push(q); this.lx.push(q); return q; };
    this.bees = new Bees(this);
    // ---- the four hives, and what has a hold of them
    this.hv = NESTS.map((s, k) => {
      const N = nestAt(k), big = k === 3 ? 1 : 0, kind = k < 2 ? 0 : 1, H = { k, N, st: 0, t: 0, kind, big, sw: 0 }, G = (H.G = new THREE.Group()); G.position.copy(this.abs(...N.p)); G.quaternion.copy(R(0, N.yaw, 0).quat3()); this.root.add(G);
      H.old = this.mesh(P.nest(big, 0), G); H.live = this.mesh(P.nest(big, 1), G); H.glow = this.piece(P.nestGlow(big), G, 0, 0, 0, 0, 1, 1.25); H.live.visible = H.glow.visible = false;
      H.grip = this.mesh(P.grip(kind, big), G); H.out = at(1, s).slice(0, 2).map((q) => -q); H.door = this.abs(...at(N.r - N.R * 1.2, s, N.z));
      // the graft: six petals, or six fingers, shut over the thing in the middle
      const B = (H.bud = new THREE.Group()); B.position.set(N.R * 1.09 + 34, 0, 0); G.add(B); this.mesh(kind ? P.clawBase(180) : P.budBase(180), B); H.leaf = Array.from({ length: 6 }, (_, i) => { const a = new THREE.Group(), b = new THREE.Group(); a.rotation.x = i / 6 * TAU + 0.2; a.add(b); B.add(a); this.mesh(kind ? P.claw(180) : P.budPetal(180), b); return b; }); H.core = this.piece(P.budCore(180, kind), B, 0, 0, 0, 0, 1, 0.9); if (big) B.scale.setScalar(1.24);
      H.lamp = light(this.abs(...at(N.r - N.R * 1.2 - 260, s, N.z - 60)), 1, { r: 1, g: 0.66, b: 0.24 }); H.eye = light(this.abs(...at(N.r - N.R * 1.2 - 200, s, N.z)), 1, kind ? { r: 0.66, g: 0.9, b: 0.2 } : { r: 1, g: 0.4, b: 0.62 });
      // the antler, in its three lengths
      H.limb = [0, 1, 2].map((q) => { const m = new THREE.Group(); m.position.copy(this.abs(...limbMid(k, q))); this.root.add(m); this.mesh(P.limb(k, q), m); return m; });
      const p = at(N.r - N.R * 1.09 - 60, s); H.T = this.target({ x: p[0], y: p[1], z0: P.DOOR[k] - 200 * (big ? 1.24 : 1) - (this.gh(p[0], p[1]) - lift(s)), r: 190 * (big ? 1.24 : 1), h: 400 * (big ? 1.24 : 1), hp: HP[k], bulk: 1, gold: 1, shut: true, k, col: kind ? [0.8, 1, 0.3] : [1, 0.6, 0.8] });
      // where its honey goes: a pool under it, and over the edge, down to the middle of the tree
      const [px, py] = at(N.r - N.R * 0.9, s), e = s + (k === 3 ? -9 : 9), [ex, ey] = at(RIM - 330, e); H.pool = this.w(px, py); H.foot = this.w(ex, ey); H.hon = new THREE.Group(); this.root.add(H.hon); H.hon.visible = false; const hm = (this.hm = this.hm || this.mat(0.16)), put = (pr, x, y, z, yaw = 0, sx = 1) => { const m = this.mesh(pr, H.hon, hm); m.position.copy(this.abs(x, y, z)); m.quaternion.copy(R(0, yaw, 0).quat3()); m.scale.setScalar(sx); m.userData.noShadow = true; return m; };
      H.pm = put(P.honeyPool(360, k), px, py, this.gh(px, py)); { const zb = N.z - 0.6 * 660 * (big ? 1.22 : 1), zf = this.gh(px, py), [fx, fy] = at(N.r - N.R * 0.5, s); H.f1 = put(P.honeyFall(Math.round((zb - zf + 90) / 20) * 20, 46, k), fx, fy, zf + 6, N.yaw); } { const [qx, qy] = at(RIM - 118, e), z = lift(e); H.f2 = put(P.honeyFall(Math.round((z - 6) / 20) * 20, 88, k + 4), qx, qy, 6, e + 90); H.fm = put(P.honeyPool(330, k + 5), ex, ey, this.gh(ex, ey)); H.run = this.stream(k, s, e, N.r - N.R * 0.9 - 250, H.hon, hm); }
      // the way back up
      const [sx, sy] = at(2150, s - (k === 3 ? -4 : 4)), sg = (H.spr = this.group3(this.w(sx, sy), N.yaw + 180)); this.mesh(P.spring(170), sg); this.piece(P.springGlow(170), sg, 0, 0, 0, -90, 1, 0.9); sg.scale.setScalar(0.001); H.sprK = 0; H.sprA = 0; return H;
    });
    // ---- what has grown across the way, after each of the first three
    this.bar = BARS.map((s, n) => { const kind = n < 1 ? 0 : n > 1 ? 1 : 2, L = Array.from({ length: 6 }, (_, i) => { const r = RIM - 110 + 240 + 480 * i, [x, y] = at(r, s), G = this.group3(this.w(x, y), s); this.mesh(P.briar(kind === 2 ? (i < 3 ? 0 : 1) : kind, 1 + (i + n) % 3), G); return G; }), [x, y] = at(RIM + 1300, s); return { s, L, t: -1, open: this.wall(x, y, 2980, 130, 1000, s - 90) }; });
    // ---- the light that comes in
    this.shafts = new Shafts(this.root, [[36, 1500], [112, 2050], [186, 2500], [256, 3000], [348, 1700]].map(([s, z]) => { const [x, y] = at(WR - 700, s), f = this.w(...at(3500, s)); void x; void y; const top = this.abs(...at(WR - 70, s, z)), h = Math.hypot(top.y - f.y, WR - 70 - 3500); return { p: f, r: 330, h, tilt: [(top.x - f.x) * h / Math.max(1, top.y - f.y), (top.z - f.z) * h / Math.max(1, top.y - f.y)], a: 0.2, col: [0.5, 0.68, 1] }; }).concat([{ p: this.abs(0, -200, 0), r: 1500, h: 7400, tilt: [600, -500], a: 0.13, col: [0.46, 0.6, 1] }]), [0.5, 0.68, 1]); if (this.shafts.L) for (const q of this.shafts.L) q.on = 1;
    this.folkBuild(); void V; void A;
    // ---- him, in the middle of it, held up by his own antlers
    if (this.g.audio.preload) this.g.audio.preload(['S_BeesOut', 'S_StagRoar', 'S_StagCall']);
    this.stagYaw = Math.PI; this.sb = { time: 2, walk: 0, stride: 0, hurtT: 0 }; this.stag = new Stag(this.sb); this.sm = new THREE.Matrix4(); this.sAt = this.w(0, 0); this.sYaw = Math.PI; this.sSt = 'held'; this.sT = 0; this.jk = 9; this.stir = 0; this.kn = []; this.dieT = 11.6;
    this.stag.set({ n: 'held', t: 0 }); this.stag.mix = 1; this.stag.tick(0.01); this.pose(this.stag, this.sAt, this.sYaw); this.bonds = [[11, 0], [14, 1], [18, 0], [22, 1]].map(([b, kind], i) => { const p = this.stag.at(b, 0, 0, 0, this.sm), m = this.group3(V3(p.x, this.T_.H(p.x, p.z) - 4, p.z), i * 80); this.mesh(P.bond(i, kind), m); return m; });
  }
  mesh(pair, parent, m = this.solidM) { const q = new THREE.Mesh(PRIM.GEOS[shapeId(pair[0], pair[1])], m); parent.add(q); return q; }
  group3(p, yaw) { const G = new THREE.Group(); G.position.copy(p); G.quaternion.copy(R(0, yaw, 0).quat3()); this.root.add(G); return G; }
  // the honey between the pool and the edge, lying on the ground
  stream(k, s, e, r0, G, m) { const N = 16, g = new THREE.BufferGeometry(), ps = [], cl = [], ix = []; for (let i = 0; i <= N; i++) { const t = i / N, r = lerp(r0, RIM - 60, t), q = lerp(s, e, t * t * (3 - 2 * t)) + 1.2 * Math.sin(t * 9 + k), w = (58 + 16 * Math.sin(t * 13 + k)) / r / D2R; for (let j = 0; j <= 4; j++) { const v = j / 4 * 2 - 1, [x, y] = at(r, q + v * w), z = this.gh(x, y) + 9 * (1 - v * v) + 3, p = this.abs(x, y, z); ps.push(p.x, p.y, p.z); const c = j === 0 || j === 4 ? [0.56, 0.3, 0.04] : j === 2 && i % 3 ? [0.94, 0.68, 0.24] : [0.82, 0.5, 0.07]; cl.push(...c); } } for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; ix.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(ix); g.computeVertexNormals(); const q = new THREE.Mesh(g, m); q.userData.noShadow = true; G.add(q); this.off.push(() => g.dispose()); return q; }
  // where somebody is: how far round, and on the way (true) or down in the middle
  spot(p) { const x = p.x - this.A.c[0], y = p.z - this.A.c[1], r = Math.hypot(x, y), s = sOf(x, y); return { r, s, up: r > RIM - 40 && lift(s) > 250 && p.y > lift(s) - 200 }; }
  // how far round the way is open: to the next thing grown across it
  get reach() { return this.nf < 3 ? BARS[this.nf] : 334; }
  // ================================================================ the host
  run(dt) {
    // (NOTES 468) enough of them down, and the graft on the next hive lies open; and nothing but a shot gets through it (left alone it used to come loose by itself)
    const n = this.nf; if (n < 4 && this.no === n && this.stK === this.stepKey && this.budLeft() <= 0) this.cue('open', n);
    this.stray(dt); this.mire(dt);
  }
  changed(T, old, arg, live) { if (T.st === 1 && T.k !== undefined) this.free(T.k, !live); }
  cued(kind, i) {
    super.cued(kind, i); const g = this.g; if (kind === 'knot') { this.knots(i); return; } if (kind === 'knotoff') { this.knotsAway(); return; } if (kind === 'fell') { this.stagFell(i); return; } if (kind === 'storm') { this.loud('S_BeesOut', this.w(0, 0), 1.3, 0.85); this.bees.rage(this.w(0, 0), 1700, 1300, 64); return; } if (kind === 'calm') { this.bees.calm(); return; } if (kind !== 'open') return; const H = this.hv[i | 0]; if (!H || H.st) return; H.st = 1; H.t = 0; H.T.shut = false; this.no = Math.max(this.no, (i | 0) + 1); g.banner('Shoot the glowing graft', [1, 0.78, 0.35], 2.4); g.audio.play('S_RoundStart', 0.5, 0.8); this.loud('S_Splat', H.door, 1.4, 0.55); this.loud('S_Groan2', H.door, 1.2, 0.6); if (this.stag) this.stir = 0.6;
  }
  // it is through: the hive is loose
  free(k, quiet = false) {
    const H = this.hv[k], g = this.g; if (!H || H.st === 2) return; for (let j = 0; j < k; j++) if (this.hv[j].st < 2) this.free(j, true); H.st = 2; H.t = quiet ? 99 : 0; H.T.shut = true; H.T.st = 1; this.nf = Math.max(this.nf, k + 1); this.no = Math.max(this.no, k + 1);
    H.old.visible = false; H.live.visible = H.glow.visible = H.hon.visible = true; H.grip.visible = H.bud.visible = false; const out = V3(H.out[0], 0, H.out[1]); this.bees.open(H.door, out, quiet); if (!quiet) this.loud('S_BeesOut', H.door, 1.3, 1); if (k < 3) this.part(k, quiet); if (k > 2) for (let j = 0; j < 3; j++) this.part(j, true);
    if (quiet) { H.limb[1].visible = H.limb[2].visible = false; return; }
    this.reached('The hive is loose'); this.loud('S_Gib', H.door, 1.4, 0.6); this.loud('S_Explosion', H.door, 0.7, 0.6); g.audio.play('S_Door', 0.8, 0.4); g.audio.play('S_Wings', 0.7, 1.6); g.shakeAt(H.door, 700); g.fx.flash(H.door, H.kind ? [0.8, 1, 0.3] : [1, 0.6, 0.8], 520, 0.4, false);
    this.chips(H.door, 26, H.kind ? BONES : PETALS, 620, 34); this.chips(H.door, 20, HONEY, 420, 26); for (let i = 0; i < 5; i++) { const a = (i / 5 - 0.5) * 3, p = H.G.localToWorld(V3(Math.cos(a) * H.N.R * 1.1, 160, Math.sin(a) * H.N.R * 1.1)); this.chips(p, 7, H.kind ? BONES : WOODS, 380, 38); }
    for (const q of [2, 1]) { const G = H.limb[q], a = P.limbAt(k, P.CUT[q]), b = P.limbAt(k, P.CUT[q + 1]), d = V3(b[0] - a[0], b[2] - a[2], b[1] - a[1]), L = d.length(); d.divideScalar(L); this.falls.push({ G, k, q, d, L, d0: d.clone(), v: V3(-H.out[0] * (q > 1 ? -120 : 60), q > 1 ? 160 : 90, -H.out[1] * (q > 1 ? -120 : 60)), w: V3(-d.z, 0, d.x).normalize().multiplyScalar(q > 1 ? 0.34 : -0.42), t: q > 1 ? -0.1 : -0.42 }); }
    if (this.stag) this.stir = 1.4;
  }
  // what grew across the way draws back into the ground
  part(n, quiet = false) { const B = this.bar[n]; if (!B || B.t >= 0) return; B.t = quiet ? 9 : 0; B.open(); if (quiet) for (const G of B.L) G.visible = false; else { const p = this.w(...at(MID, B.s)); this.loud('S_Chain', p, 1.2, 0.5); this.loud('S_Groan1', p, 1, 0.7); } }

  // ---- the horde: up over the edge of the way, out of the holes in the wall; and off the edge above, when you are down in the middle
  spawnAt(fly) {
    if (fly) return null; const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], q = this.spot(p), top = this.reach - 3, u = Math.random(), me = this.g.player, f = me.pos === p ? me.forward() : null, seen = (w) => f && ((w.x - p.x) * f.x + (w.z - p.z) * f.z) / (Math.hypot(w.x - p.x, w.z - p.z) || 1) > 0.86 && Math.hypot(w.x - p.x, w.z - p.z) < 1200;
    if (q.up || q.s > 26 && q.s < 60 && q.r > RIM) {
      if (u < 0.42) { const L = HOLES.filter((s) => { const d = Math.abs(s - q.s); return s < top && d > 7 && d < 42; }); if (L.length) { const s = L[Math.floor(Math.random() * L.length)], [x, y] = at(WR - 190, s); const w = this.abs(x, y, lift(s) + HOLEZ - 60); if (!seen(w)) { this.pend = { kind: 'hole', s, w }; return w; } } }
      if (u < 0.86) { const r = this.rim(p, q); if (r) { this.pend = r; return V3(r.x - r.nx * 120, r.top - 300, r.z - r.nz * 120); } } return null;
    }
    if (this.nf > 0 && u < 0.62) { const hi = Math.min(top, 330), lo = 44; for (let i = 0; i < 8; i++) { const s = rnd(lo, hi), [x, y] = at(RIM + 40, s), w = this.abs(x, y, lift(s) + 60), d = Math.hypot(w.x - p.x, w.z - p.z); if (d < 700) continue; this.pend = { kind: 'drop', s, w }; return w; } } return null;
  }
  // a place on the edge of the way near somebody, not in his face: { x, z, nx, nz: the way in, top }
  rim(p, q = this.spot(p)) {
    const me = this.g.player, f = me.pos === p ? me.forward() : null; let best = null, bs = -1e9; for (let i = 0; i < 18; i++) { const s = q.s + (Math.random() < 0.5 ? -1 : 1) * rnd(5, 40); if (s < 40 || s > this.reach - 4) continue; const [x, y] = at(RIM - 6, s), w = this.abs(x, y, lift(s)), d = Math.hypot(w.x - p.x, w.z - p.z); if (d < 620) continue; const [ix, iy] = at(RIM + 330, s), o = this.abs(ix, iy, 0); if (!this.D.openAt(o.x, o.z)) continue; const back = f ? ((w.x - p.x) * f.x + (w.z - p.z) * f.z) / (d || 1) : 1; if (back < -0.35 && d < 1300) continue; const v = -Math.abs(d - 1250) / 900 + back * 0.4 + Math.random() * 1.3; if (v > bs) { bs = v; const [a, b] = at(1, s); best = { kind: 'rim', x: w.x, z: w.z, nx: a, nz: b, top: this.T_.H(o.x, o.z), s }; } } return best;
  }
  born(E) {
    let r = this.pend; this.pend = null; if (r) { this.was = r; this.wasT = this.t; } else if (this.was && this.t - this.wasT < 0.02) r = { ...this.was, more: true }; if (!r || E.ai === 'Flyer' || E.anchored || E.isBoss) return;
    if (r.kind === 'rim') { if (r.more) { const q = rnd(-160, 160); r.x -= r.nz * q; r.z += r.nx * q; } this.climb(E, r); return; }
    const [a, b] = at(1, r.s), j = r.more ? rnd(-90, 90) : 0; E.emerge = 0; E.stuckT = E.lostT = 0; E.grounded = false; E.over = 2.4; E.pos.set(r.w.x - b * j, r.w.y + E.half, r.w.z + a * j); if (r.kind === 'hole') { E.collides = false; (this.climbs = this.climbs || []).push({ E, hole: 0.3 }); } const v = r.kind === 'hole' ? rnd(560, 820) : rnd(320, 620); E.launch(V3(-a * v, r.kind === 'hole' ? rnd(180, 320) : rnd(260, 420), -b * v)); E.yaw = Math.atan2(-a, -b); if (Math.random() < 0.35) this.loud('S_Snarl', r.w, 0.5, rnd(0.8, 1.2));
  }
  climb(E, r) {
    const top = r.top, G0 = 1568, up = rnd(170, 260), rise = 430, v = Math.sqrt(2 * G0 * (rise + up)), t1 = (v - Math.sqrt(2 * G0 * up)) / G0, T = (v + Math.sqrt(2 * G0 * up)) / G0, out = E.radius + rnd(60, 110), inn = rnd(280, 460); E.emerge = 0; E.stuckT = E.lostT = E.cutT = 0; E.collides = false; E.grounded = false; E.pos.set(r.x - r.nx * out + r.nz * rnd(-30, 30), top - rise + E.half, r.z - r.nz * out - r.nx * rnd(-30, 30)); E.over = 2.6; E.launch(V3(0, v, 0)); E.yaw = Math.atan2(r.nx, r.nz); (this.climbs = this.climbs || []).push({ E, nx: r.nx, nz: r.nz, top, a: (out - E.radius * 0.7) / t1 * 0.7, b: (inn + out) / (T - t1) }); if (Math.random() < 0.3) this.loud('S_Snarl', V3(r.x, top, r.z), 0.5, rnd(0.8, 1.2));
  }
  // whoever is on another floor than everybody they could go for comes the short way: down off the edge, or up over it
  stray(dt) {
    if ((this.strT = (this.strT || 0) - dt) > 0) return; this.strT = 0.2; const g = this.g, Ps = this.players().map((p) => [p, this.spot(p)]); if (!Ps.length) return;
    for (const E of g.enemies) { if (E.over) { if (E.grounded || (E.over -= 0.2) <= 0) E.over = 0; continue; } if (E.dead || E.remote || E.isBoss || E.anchored || E.ai === 'Flyer' || E.burrowed || !E.grounded || E.windup > 0 || E.emerge > 0) { continue; } const [cx, cy] = g.cellOf(E.pos.x, E.pos.z), way = g.navFree(cx, cy) ? g.navDist[cy * g.navW + cx] : 0; if (way < 420) { E.cutT = 0; continue; }   /* (ten to a pace of 100: he can walk it) */
      if ((E.cutT = (E.cutT || 0) + 0.2) < 1 + (E.id % 7) * 0.22) continue; E.cutT = 0; const q = this.spot(E.pos); let b = null, d = 1e18; for (const [p, k] of Ps) { const l = p.distanceToSquared(E.pos); if (l < d) { d = l; b = [p, k]; } }
      if (q.up) { const s = q.s, [a, c] = at(1, s), h = Math.max(100, E.pos.y), T = (560 + Math.sqrt(560 * 560 + 2 * 1568 * h)) / 1568, v = Math.max(200, (q.r - rnd(1900, 2300)) / T); E.over = 3; E.launch(V3(-a * v, 560, -c * v)); } else if (b[1].up) { const r = this.rim(b[0], b[1]); if (r) this.climb(E, r); } }
  }
  // honey is not easy to walk in
  mire(dt) { if ((this.mrT = (this.mrT || 0) - dt) > 0) return; this.mrT = 0.3; for (const H of this.hv) { if (H.st < 2 || H.t < 2) continue; for (const [p, r] of [[H.pool, 380], [H.foot, 340]]) this.each(p, r, (E) => { if (!E.isBoss && E.ai !== 'Flyer' && !E.burrowed && E.grounded && Math.abs(E.pos.y - E.half - p.y) < 160) E.applySlow(0.55, 0.5); }); } }
  // is he stood in it
  stuckIn(p, more = 0) { const q = this.spot(p.y ? p : V3(p.x, this.T_.H(p.x, p.z), p.z)); return this.hv.some((H) => H.st === 2 && (q.up ? Math.hypot(p.x - H.pool.x, p.z - H.pool.z) < 300 + more : Math.hypot(p.x - H.foot.x, p.z - H.foot.z) < 330 + more)); }
  dispose() { super.dispose(); if (this.stag) this.stag.undress(); if (this.hart) this.hart.undress(); }

  // ================================================================ everyone
  frame(dt) {
    const g = this.g, me = g.player; this.fn = (this.fn || 0) + 1; if (this.climbs && this.climbs.length) this.climbs = this.climbs.filter((C) => { const E = C.E; if (E.dead || E.remove) return false; if (C.hole) { if ((C.hole -= dt) > 0) return true; E.collides = true; return false; } E.outT = 0; const f = E.pos.y - E.half, low = E.vel.y > 0 && f < C.top + 26; E.vel.x = C.nx * (low ? C.a : C.b); E.vel.z = C.nz * (low ? C.a : C.b); if (low) return true; E.collides = true; return false; });
    this.bees.tick(dt); this.shafts.tick(dt); for (const H of this.hv) this.hiveTick(H, dt, me); for (const B of this.bar) this.barTick(B, dt); this.falls = this.falls.filter((F) => this.fallTick(F, dt)); this.folk(dt); this.stagFrame(dt);
  }
  hiveTick(H, dt, me) {
    const t = this.t; H.t += dt; const far = me.pos.distanceToSquared(H.G.position) > 5.2e7; H.jolt = Math.max(0, (H.jolt || 0) - dt * 5); if (H.T.jolt) { H.jolt = 1; H.T.jolt = 0; }
    if (H.st < 2) {
      const want = H.st ? 1 : 0; H.o = (H.o || 0) + (want - (H.o || 0)) * Math.min(1, dt * 5); const br = Math.sin(t * (H.st ? 5.2 : 1.6) + H.k), o = H.o, q = H.kind ? lerp(-0.12, 0.95, o) : lerp(-0.5, 0.62, o); H.leaf.forEach((b, i) => { b.rotation.z = q + 0.05 * br + 0.04 * Math.sin(t * 2.1 + i * 2) * (1 - o * 0.5); }); const k = lerp(0.72, 1.12, o) * (1 + 0.06 * br * (H.st ? 1 : 0.4) + H.jolt * 0.12); H.core.scale.setScalar(k); H.bud.rotation.z = 0.03 * br; H.eye.size = H.st ? 420 + 80 * br : 1; if (H.st && !far && Math.random() < dt * 5) this.g.fx.add({ pos: H.door.clone().add(V3(rnd(-90, 90), rnd(-90, 90), rnd(-90, 90))), vel: V3(rnd(-60, 60), rnd(-40, 80), rnd(-60, 60)), drag: 0.6, life: 1.1, size0: 14, size1: 4, c0: H.kind ? [0.8, 1, 0.3, 1] : [1, 0.6, 0.8, 1], c1: H.kind ? [0.5, 0.7, 0.1, 0] : [0.9, 0.3, 0.6, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 }); return;
    }
    const a = Math.min(1, H.t / 2.4), e = 1 - (1 - a) ** 3; H.lamp.size = 760 * e * (1 + 0.05 * Math.sin(t * 2 + H.k)); H.eye.size = 1; H.G.rotation.z = H.t < 3 ? 0.05 * Math.exp(-H.t * 1.6) * Math.sin(H.t * 9) : 0; const w = sst(0.4, 3.4, H.t); H.pm.scale.set(Math.max(0.02, w), 1, Math.max(0.02, w)); const d = sst(0.2, 1.2, H.t); H.f1.scale.set(d, 1, d); const r = sst(2.2, 4, H.t); H.run.visible = r > 0.02; H.f2.visible = H.fm.visible = H.t > 3.8; const z = sst(3.8, 6.5, H.t); H.fm.scale.set(Math.max(0.02, z), 1, Math.max(0.02, z)); const y = sst(3.8, 4.5, H.t); H.f2.scale.set(y, 1, y);
    // the spring
    if (H.sprK < 1) { H.sprK = Math.min(1, H.sprK + dt / 0.9); const u = H.sprK, c = 1.9; H.spr.scale.setScalar(Math.max(0.001, 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2)); } else { H.sprA = Math.max(0, H.sprA - dt * 2.2); const q = H.sprA, s = 1 + 0.34 * Math.sin(q * 16) * q; H.spr.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); const p = H.spr.position; if (!this.fly && !me.dead && !me.downed && me.grounded && Math.hypot(me.pos.x - p.x, me.pos.z - p.z) < 175 && me.pos.y < p.y + 330) this.spring(H, me); }
  }
  spring(H, me) { const s = clamp(H.N.s + (H.k === 3 ? 4 : -4), 0, 330), [tx, ty] = at(RIM + 760, s), to = this.w(tx, ty, 96); this.fly = { a: me.pos.clone(), b: to, t: 0, dur: lerp(1.15, FLIGHT + 0.25, lift(H.N.s) / 2180), top: to.y + 320 }; H.sprA = 1; me.sliding = false; this.g.audio.play('S_JumpPad', 0.9, 1); me.fovKick = Math.max(me.fovKick || 0, 9); }
  // (NOTES 466) up first, on the inner side of the rim, and over it only once you are above it: the way had led straight through the ledge
  arc(F, u, out) { const K = 0.6, e = clamp((u - 0.3) / 0.7, 0, 1), h = e * e * (3 - 2 * e), y = u < K ? F.a.y + (F.top - F.a.y) * (1 - (1 - u / K) ** 2) : F.top - (F.top - F.b.y) * ((u - K) / (1 - K)) ** 2; return out.set(lerp(F.a.x, F.b.x, h), y, lerp(F.a.z, F.b.z, h)); }
  hold(Q, dt) { const F = this.fly; if (!F) return false; if (Q.dead || Q.downed) { this.fly = null; return false; } F.t += dt; const u = Math.min(1, F.t / F.dur), p = this.arc(F, u, _hp); Q.vel.set((F.b.x - F.a.x) / F.dur, 0, (F.b.z - F.a.z) / F.dur); Q.pos.copy(p); Q.grounded = false; Q.timeSinceJump = 0.3; Q.sliding = Q.wallRunning = false; Q.dashT = 0; if (u >= 1) { this.fly = null; Q.vel.multiplyScalar(0.5); Q.vel.y = -200; Q.launchedT = 0; Q.airJumps = 0; } return true; }
  barTick(B, dt) { if (B.t < 0 || B.t > 4) return; B.t += dt; B.L.forEach((G, i) => { const k = clamp((B.t - 0.35 - 0.16 * Math.abs(i - 2.5)) / 0.95, 0, 1); G.scale.set(1 + 0.12 * Math.sin(k * 3), Math.max(0.001, 1 - k * k), 1); G.rotation.x = (i % 2 ? 0.12 : -0.12) * k; if (k > 0 && !G.said) { G.said = true; this.chips(G.position.clone().add(V3(0, 240, 0)), 9, i % 2 ? PETALS : WOODS, 380, 30); this.g.fx.dust(G.position, [0.5, 0.38, 0.24], 260); } G.visible = k < 1; }); }
  // a length of antler on its way down
  fallTick(F, dt) {
    F.t += dt; if (F.t < 0) { F.G.position.x += rnd(-3, 3); F.G.position.z += rnd(-3, 3); return true; } F.v.y -= 1050 * dt; F.G.position.addScaledVector(F.v, dt); const a = F.w.length() * dt, q = new THREE.Quaternion().setFromAxisAngle(F.w.clone().normalize(), a * (1 + F.t * 1.6)); F.G.quaternion.premultiply(q); F.d.applyQuaternion(q);
    const T = this.T_, p = F.G.position; let hit = null; for (const e of [-0.5, -0.2, 0.2, 0.5]) { const w = p.clone().addScaledVector(F.d, F.L * e); if (w.y - T.H(w.x, w.z) < 70) hit = w; } if (!hit && F.t < 4) return true; F.G.visible = false; const g = this.g, at0 = hit || p.clone(); this.loud('S_Slam', at0, 1.6, 0.42); this.loud('S_Explosion', at0, 0.6, 0.5); g.shakeAt(at0, 1500);
    for (let i = 0; i < 9; i++) { const w = p.clone().addScaledVector(F.d, F.L * (i / 8 - 0.5)), y = T.H(w.x, w.z), n = V3(w.x, Math.max(y + 60, Math.min(w.y, y + 500)), w.z); this.chips(n, 7, F.k < 2 ? (i % 2 ? PETALS : WOODS) : BONES, 560, 54); g.fx.dust(V3(w.x, y, w.z), F.k < 2 ? [0.5, 0.36, 0.26] : [0.6, 0.56, 0.5], 420); if (this.host) this.each(w, 210, (E) => { if (E.isBoss || E.ai === 'Flyer' || Math.abs(E.pos.y - y) > 460) return; const d = V3(E.pos.x - w.x, 0, E.pos.z - w.z).normalize(); this.smash(E, 1, d.setY(0.5)); }); } return false;
  }
  // ================================================================ him
  bossIn() { for (let k = 0; k < 4; k++) if (this.hv[k].st < 2) this.free(k, true); this.cue('calm'); return this.w(0, 0); }
  stagFrame(dt) {
    const g = this.g, Q = this.stag, B = this.sb, E = g.boss && g.boss.boss && g.boss.boss.art === 'GraftStag' ? g.boss : null; if (!Q) return; this.sT += dt; B.time += dt; this.knotTick(dt);
    if (E && !E.dead) { if (this.sSt === 'held' && E.puppet && E.puppet.actor && E.puppet.feet && (E.puppet.actor.dressed || (E.act && E.act.t > 0.5))) { this.sSt = 'loose'; this.lT = this.t; Q.show(false); this.loud('S_StagRoar', this.sAt, 0.9, 1.2); } if (this.sSt === 'loose') { this.foe = E; this.waking(E.act && E.act.n === 'enter' ? E.act.t : 9); } }
    if (this.foe && this.sSt === 'loose' && this.host && (this.foe.dead || this.foe.remove)) { const F = this.foe, p = F.puppet && F.puppet.feet ? F.puppet.feet : F.pos; this.cue('fell', [Math.round(p.x), Math.round(p.z), Math.round((F.puppet ? F.puppet.yaw3 : 0) * 100) / 100]); }
    if (this.sSt === 'loose') return; if (this.sSt === 'end') { this.endTick(dt); return; }
    if (this.stir > 0) { this.jk = 0; this.stir = 0; if (this.nf) this.loud('S_StagRoar', this.sAt, 0.7, 1.25); else this.loud('S_Groan1', this.sAt, 1, 1.1); } this.jk += dt; const far = this.sAt.distanceTo(g.player.pos) > 5600; if (far && (this.fn % 2)) return; Q.set(this.jk < 1.3 ? { n: 'jerk', t: this.jk } : { n: 'held', t: 0 }); Q.tick(far ? dt * 2 : dt); Q.look = g.player.pos; this.pose(Q, this.sAt, this.sYaw); Q.wear(this.root, this.sm); Q.show(true);
  }
  pose(Q, p, yaw, pitch = 0, k = 1) { this.sm.compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')), V3(BIG * k, BIG * k, BIG * k)); Q.seen = 0; }
  // the stumps go, and what he has instead comes out of his head
  waking(t) {
    const D = (this.wk = this.wk || {}), g = this.g, top = (e) => this.w(...P.CROWN.slice(0, 2).map((v, i) => (i ? v : v * e)), 700); if (t > 0.35 && !D.a) { D.a = true; this.loud('S_Door', this.sAt, 1.4, 0.4); g.shakeAt(this.sAt, 500); } if (t > 1.02 && !D.b) { D.b = true; for (const H of this.hv) H.limb[0].visible = false; for (const e of [-1, 1]) { this.chips(top(e), 22, e > 0 ? WOODS : BONES, 620, 44); this.chips(top(e), 12, e > 0 ? PETALS : BONES, 520, 34); } this.loud('S_Explosion', this.sAt, 1, 0.6); this.loud('S_Gib', this.sAt, 1.2, 0.5); g.shakeAt(this.sAt, 1200); }
    if (t > 1.6 && !D.c) { D.c = true; this.loud('S_StagRoar', this.sAt, 1.3, 0.8); } if (t > 2.1 && !D.d) { D.d = true; this.loud('S_Slam', this.sAt, 1.4, 0.45); g.shakeAt(this.sAt, 1300); g.fx.dust(this.sAt, [0.52, 0.4, 0.28], 620); for (const m of this.bonds || []) { this.chips(m.position.clone().add(V3(0, 90, 0)), 6, WOODS, 420, 30); m.visible = false; } }
  }
  // ---- for him to ask (boss_stag.js): what stops him, where he may come down, and the two knots he feeds through
  wallAt(x, z) { const u = x - this.A.c[0], v = z - this.A.c[1], q = Math.hypot(u, v); if (q > WR - 330) return true; if (q < RIM + 200) return false; if (this.hv.some((H) => Math.hypot(u - H.N.p[0], v - H.N.p[1]) < H.N.R + 90)) return true; return HOMES.some(([hx, hy, w]) => Math.hypot(u - hx, v - hy) < w + 90); }
  stand(p) {
    let u = p.x - this.A.c[0], v = p.z - this.A.c[1]; const s = sOf(u, v), up = lift(s) > 160; let q = Math.min(Math.hypot(u, v), WR - 620); if (up && q > RIM - 260 && q < RIM + 330) q = q > RIM ? RIM + 330 : RIM - 260; [u, v] = at(q, s); for (const H of this.hv) { const d = Math.hypot(u - H.N.p[0], v - H.N.p[1]); if (d < H.N.R + 220) [u, v] = at(H.N.r - H.N.R - 260, s); }
    const w = this.abs(u, v, 0); if (this.D.openAt(w.x, w.z)) return w; for (let r = 120; r < 900; r += 120) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + r, x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r; if (this.D.openAt(x, z) && !this.wallAt(x, z)) return V3(x, 0, z); } return this.w(0, -900);
  }
  knotUp(E) { const f = V3(Math.sin(E.puppet ? E.puppet.yaw3 : 0), 0, Math.cos(E.puppet ? E.puppet.yaw3 : 0)), a = []; for (const e of [1, -1]) { let b = null; for (let i = 0; i < 40 && !b; i++) { const q = e * rnd(0.9, 2.3), r = rnd(620, 1080), x = E.pos.x + (f.x * Math.cos(q) + f.z * Math.sin(q)) * r, z = E.pos.z + (f.z * Math.cos(q) - f.x * Math.sin(q)) * r; if (this.D.openAt(x, z) && !this.wallAt(x, z) && Math.abs(this.T_.H(x, z) - E.feet().y) < 220 && !this.stuckIn(V3(x, 0, z), 120)) b = [x, z]; } if (!b) b = [E.pos.x + e * 420, E.pos.z + 420]; a.push(Math.round(b[0]), Math.round(b[1])); } this.cue('knot', [...a, Math.round(E.pos.x), Math.round(E.pos.z), 6 + 2 * (E.phase || 1)]); }
  knotsLeft() { return this.kn.filter((K) => K.T.st === 0).length; }
  knotDown() { this.cue('knotoff'); }
  knots(a) {
    this.knotsAway(true); this.loud('S_Splat', V3(a[0], 0, a[1]), 1.2, 0.6); [0, 1].forEach((kind) => { const p = V3(+a[kind * 2] || 0, 0, +a[kind * 2 + 1] || 0); p.y = this.T_.H(p.x, p.z); const [lx, ly] = this.loc(p), dx = (+a[4] || 0) - p.x, dz = (+a[5] || 0) - p.z, L = Math.hypot(dx, dz) || 1, yaw = Math.atan2(-(p.z - this.g.player.pos.z), -(p.x - this.g.player.pos.x)) / D2R, G = this.group3(p, yaw), B = new THREE.Group(); G.add(B); B.position.y = 26; B.rotation.z = 1.05; B.scale.setScalar(0.72); this.mesh(kind ? P.clawBase(180) : P.budBase(180), B); const leaf = Array.from({ length: 6 }, (_, i) => { const u = new THREE.Group(), v = new THREE.Group(); u.rotation.x = i / 6 * TAU + 0.2; u.add(v); B.add(u); this.mesh(kind ? P.claw(180) : P.budPetal(180), v); return v; }), core = this.piece(P.budCore(180, kind), B, 0, 0, 0, 0, 1, 0.9); G.scale.setScalar(0.01);
      const roots = []; for (let i = 0; i < Math.floor((L - 240) / 170); i++) { const t = (110 + i * 170) / L, x = p.x + dx * t + 30 * Math.sin(i * 2.1), z = p.z + dz * t + 30 * Math.cos(i * 1.7), m = this.group3(V3(x, this.T_.H(x, z) - 6, z), Math.atan2(dz, dx) / D2R); this.mesh(P.rootArc(i % 3, kind), m); m.scale.setScalar(0.01); roots.push(m); }
      const T = this.target({ x: lx, y: ly, z0: -10, r: 150, h: 300, hp: +a[6] || 8, bulk: 1, gold: 1, col: kind ? [0.8, 1, 0.3] : [1, 0.6, 0.8] }); this.kn.push({ G, B, leaf, core, roots, T, kind, t: 0, p }); });
  }
  knotsAway(quiet) { for (const K of this.kn) { if (K.T.st === 0) K.T.st = 2; K.T.shut = true; K.G.removeFromParent(); for (const m of K.roots) m.removeFromParent(); } if (quiet) this.kn = []; else this.kn = []; }
  knotTick(dt) { for (const K of this.kn) { K.t += dt; const a = clamp(K.t / 0.5, 0, 1), c = 1.7, u = 1 + (c + 1) * (a - 1) ** 3 + c * (a - 1) ** 2, on = K.T.st === 0; if (!on && !K.gone) { K.gone = K.t; const q = K.p.clone().add(V3(0, 130, 0)); this.chips(q, 24, K.kind ? BONES : PETALS, 620, 34); this.chips(q, 8, WOODS, 420, 34); this.loud('S_Gib', q, 1.3, 0.7); this.g.fx.flash(q, K.kind ? [0.8, 1, 0.3] : [1, 0.6, 0.8], 380, 0.3, false); } const z = K.gone ? Math.max(0.001, 1 - (K.t - K.gone) / 0.25) : u; K.G.scale.setScalar(Math.max(0.001, z)); K.G.visible = z > 0.02; K.roots.forEach((m, i) => { const w = clamp((K.t - 0.05 * (K.roots.length - i)) / 0.3, 0, 1), y = K.gone ? Math.max(0.001, 1 - (K.t - K.gone - i * 0.04) / 0.3) : w; m.scale.setScalar(Math.max(0.001, Math.min(1, y))); m.visible = y > 0.02; }); K.jolt = Math.max(0, (K.jolt || 0) - dt * 5); if (K.T.jolt) { K.jolt = 1; K.T.jolt = 0; } const o = clamp((K.t - 0.55) / 0.35, 0, 1), br = Math.sin(this.t * 6 + K.kind), q = K.kind ? lerp(-0.12, 0.95, o) : lerp(-0.5, 0.62, o); K.leaf.forEach((b, i) => { b.rotation.z = q + 0.05 * br + 0.04 * Math.sin(this.t * 2.6 + i * 2); }); K.core.scale.setScalar(lerp(0.7, 1.1, o) * (1 + 0.09 * br + 0.14 * K.jolt)); if (K.t > 1.2 && on && Math.random() < dt * 9) { const f = this.foe && this.foe.pos; if (f) { const v = f.clone().sub(K.p).setY(0); this.g.fx.add({ pos: K.p.clone().add(V3(rnd(-40, 40), 60, rnd(-40, 40))), vel: v.multiplyScalar(1 / 0.9).add(V3(0, 160, 0)), grav: 340, life: 0.9, size0: 22, size1: 10, c0: K.kind ? [0.8, 1, 0.3, 1] : [1, 0.6, 0.8, 1], c1: K.kind ? [0.6, 0.8, 0.2, 0] : [1, 0.4, 0.7, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 }); } } } }
  // ---- and when it is over. He is down; the bees go over him; and when they lift there is only the stag
  stagFell(a) {
    const g = this.g, x = +a[0] || 0, z = +a[1] || 0, F = this.foe, Q = this.stag; this.knotsAway(true); this.sSt = 'end'; this.sT = 0; this.sAt = V3(x, this.T_.H(x, z), z); this.sYaw = +a[2] || 0; if (F && F.puppet) { if (F.puppet.actor && F.puppet.actor.cur) for (const c in Q.cur) Q.cur[c] = F.puppet.actor.cur[c].slice(); F.puppet.visible = false; if (F.puppet.actor && F.puppet.actor.show) F.puppet.actor.show(false); F.remove = true; } Q.from = null; Q.n = ''; Q.set({ n: 'die', t: 0 }); this.ed = {}; this.loud('S_StagRoar', this.sAt, 1.2, 0.7); g.shakeAt(this.sAt, 700);
    this.hb = { time: 0, walk: 0, stride: 0, hurtT: 0 }; this.hart = new Stag(this.hb, true); this.hart.dress(this.root); this.bees.calm(); this.bees.rage(this.sAt, 560, 620, 84);
  }
  endTick(dt) {
    const g = this.g, D = this.ed, t = this.sT, Q = this.stag, H = this.hart, SWAP = 3.1, UP = SWAP + 5.6; if (t > 1.35 && !D.a) { D.a = true; this.loud('S_Slam', this.sAt, 1.3, 0.5); g.shakeAt(this.sAt, 700); g.fx.dust(this.sAt, [0.52, 0.4, 0.28], 460); }
    if (t < SWAP) { Q.set({ n: 'die', t }); Q.tick(dt); Q.look = null; this.pose(Q, this.sAt, this.sYaw); Q.wear(this.root, this.sm); Q.show(true); if (t > 2 && Math.random() < dt * 30) { const p = this.sAt.clone().add(V3(rnd(-260, 260), rnd(60, 300), rnd(-260, 260))); this.chips(p, 2, Math.random() < 0.5 ? PETALS : BONES, 260, 26); } return; }
    if (!D.b) { D.b = true; Q.show(false); Q.undress(); const f = V3(Math.sin(this.sYaw), 0, Math.cos(this.sYaw)); for (let i = -2; i < 3; i++) for (const e of [-1, 1]) { const p = this.sAt.clone().addScaledVector(f, i * 110).add(V3(f.z * e * 70, 130, -f.x * e * 70)); this.chips(p, 9, e > 0 ? BONES : PETALS, 520, 32); } this.loud('S_Gib', this.sAt, 1, 0.8); this.loud('S_Win', this.sAt, 0.9, 0.7); g.fx.flash(this.sAt.clone().add(V3(0, 160, 0)), [1, 0.9, 0.6], 900, 0.7, true); if (this.bees.storm) this.bees.storm.r0 = 1500; }
    if (!H.dressed) return; this.hb.time += dt; const w = t - SWAP; let at0 = this.sAt, yaw = this.sYaw, pit = 0; const me = g.player.pos;
    if (t < UP) { H.set({ n: 'wake', t: w }); if (w > 3) { const q = Math.atan2(me.x - at0.x, me.z - at0.z), d = Math.atan2(Math.sin(q - yaw), Math.cos(q - yaw)); yaw = this.sYaw += d * Math.min(1, dt * 2.2); } H.look = me; }
    else { // up the light, and out
      const u = clamp((t - UP) / 5.2, 0, 1), e = u * u * 0.55 + u * 0.45, c = this.A.c, x0 = this.sAt.x - c[0], z0 = this.sAt.z - c[1], a0 = Math.atan2(z0, x0), r0 = Math.max(420, Math.hypot(x0, z0)), path = (v) => { const a = a0 + v * 7.4, r = lerp(r0, 340, sst(0, 0.55, v)); return V3(c[0] + Math.cos(a) * r, this.sAt.y + 7900 * v ** 1.25, c[1] + Math.sin(a) * r); }; at0 = path(e); const q = path(e + 0.006), d = q.clone().sub(at0); yaw = Math.atan2(d.x, d.z); if (u < 0.08) yaw = this.sYaw + Math.atan2(Math.sin(yaw - this.sYaw), Math.cos(yaw - this.sYaw)) * u / 0.08; pit = -Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.8 * sst(0, 0.1, u); H.set({ n: 'lope', t: t - UP }); H.look = null; if (!D.c) { D.c = true; this.loud('S_StagCall', at0, 1, 1); g.audio.play('S_Win', 0.6, 0.8); if (this.shafts.L) { const L = this.shafts.L[this.shafts.L.length - 1]; L.a *= 2.6; } } if (u > 0.985) { H.show(false); return; }
      if (Math.random() < dt * 60) g.fx.add({ pos: at0.clone().add(V3(rnd(-90, 90), rnd(0, 60), rnd(-90, 90))), vel: V3(rnd(-40, 40), rnd(-70, -10), rnd(-40, 40)), drag: 0.4, life: 2.2, size0: 22, size1: 6, c0: [1, 0.92, 0.7, 1], c1: [0.7, 0.8, 1, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 });
    }
    H.tick(dt); this.pose(H, at0, yaw, pit, 0.92); H.wear(this.root, this.sm); H.show(true);
  }

  // ---- the keepers: two to a floor. They come out when their bees do
  folkBuild() {
    const hat = (c, i) => { const r = c.userData.rig, h = r && (r.hat || r.head); if (!h) return; const m = this.mesh(P.strawHat(i), h); m.position.set(0, P.HATY, 0); }; this.crew = [];
    [[82, 66.5, 4620], [82, 97.5, 4640], [154, 138, 4560], [154, 169.5, 4620], [306, 283, 4440], [306, 329, 4460], [0, 9, 4550], [0, -8, 4500]].forEach(([n, s, r0], i) => { const c = keeper(i), H = new THREE.Group(), k = NESTS.indexOf(n); H.add(c); this.root.add(H); hat(c, i); const s1 = k < 0 ? s : n + (i % 2 ? 6.5 : -6.5), r1 = k < 0 ? r0 : 3900; H.visible = k < 0; this.crew.push({ c, H, k, i, t: i * 1.3, st: k < 0 ? 2 : 0, u: 0, a: [r0, s], b: [r1, s1] }); const Q = this.crew[i]; this.walkTo(Q, k < 0 ? 1 : 0, k < 0 ? 0 : null); });
  }
  walkTo(Q, u, yaw = null) { const r = lerp(Q.a[0], Q.b[0], u), s = lerp(Q.a[1], Q.b[1], u), [x, y] = at(r, s), p = this.w(x, y); Q.H.position.copy(p); if (yaw !== null) { Q.H.rotation.y = Math.atan2(-x, -y) + Math.PI; } }
  folk(dt) {
    const me = this.g.player.pos; for (const Q of this.crew) { const H = this.hv[Q.k]; if (Q.st === 0) { if (H && H.st === 2 && H.t > 2.6 + 0.5 * (Q.i % 2)) { Q.st = 1; Q.u = 0; Q.H.visible = true; this.walkTo(Q, 0); } continue; } Q.t += dt; const far = Q.H.position.distanceTo(me); Q.c.visible = far < 3800; let mv = 0; if (Q.st === 1) { const L = Math.hypot(Q.a[0] - Q.b[0], (Q.a[1] - Q.b[1]) * D2R * 4200), o = Q.H.position.clone(); Q.u = Math.min(1, Q.u + dt * 260 / L); this.walkTo(Q, Q.u); const d = Q.H.position.clone().sub(o); if (d.lengthSq() > 0.01) Q.H.rotation.y = Math.atan2(d.x, d.z) + Math.PI; mv = 260; if (Q.u >= 1) { Q.st = 2; const w = H.door; Q.H.rotation.y = Math.atan2(w.x - Q.H.position.x, w.z - Q.H.position.z) + Math.PI; } } if (!Q.c.visible) continue; animateCharacter(Q.c, Q.t, mv, { preview: true, rest: true }); const r = Q.c.userData.rig; if (!r || Q.st !== 2) continue;
      const w = Math.sin(Q.t * (Q.k < 0 ? 1.1 : 2.3) + Q.i), up = Q.k < 0 ? sst(0.2, 0.7, w) : 1; r.armR.rotation.x = lerp(r.armR.rotation.x, -2.2 + 0.3 * Math.sin(Q.t * 6 + Q.i), up); if (Q.k >= 0) { r.armL.rotation.x = lerp(r.armL.rotation.x, -1.3 + 0.25 * w, 1); if (far < 2600 && (Q.p = (Q.p || 0) - dt) < 0) { Q.p = 0.5; const p = Q.H.position.clone().add(V3(0, 150, 0)).add(V3(-Math.sin(Q.H.rotation.y) * 70, 0, -Math.cos(Q.H.rotation.y) * 70)); this.g.fx.add({ pos: p, vel: V3(rnd(-20, 20), rnd(60, 100), rnd(-20, 20)), drag: 0.4, life: 2.2, size0: 20, size1: 90, c0: [0.92, 0.9, 0.86, 0.5], c1: [0.9, 0.88, 0.84, 0], tex: 'FX_Smoke', kind: 'fx' }); } } }
  }

  // ---- the last of it, down in the middle
  endReady() { return this.nf > 3; }
  // (NOTES 468) told in the same steps as every map (rules_journey.js): what is shot here are the grafts on the hives
  get steps() { return true; }
  get stepKey() { const H = this.hv[Math.min(3, this.nf)]; return this.nf * 2 + (H.st === 1 ? 1 : 0); }
  stepAt() { return this.nf > 3 ? 1 : this.hv[this.nf].st === 1 ? 0 : OPEN[this.nf]; }
  outMax() { return this.nf < 4 && this.hv[this.nf].st === 1 && !this.D.endless ? Math.ceil(OPEN[this.nf] * this.g.toSpawn) + Math.max(12, Math.round(this.g.toSpawn * 0.08)) : super.outMax(); }
  cxTick() { if (this.every('drop', 1.9)) this.burst(this.size(20), this.w(0, -1200), { rate: 18, emerge: 0.01, where: () => { const s = rnd(60, 326), [x, y] = at(RIM + 40, s); this.pend = { kind: 'drop', s, w: this.abs(x, y, lift(s) + 60) }; return this.pend.w.clone(); }, each: (E) => { this.pend = this.pend || this.was; this.born(E); E.frenzyT = 7; } }); if (this.cx && this.cx.t > 1 && !this.bees.storm) this.cue('storm'); }
  bot() { if (this.nf > 3) return this.w(0, -1500); const s = Math.min(NESTS[this.nf], this.reach - 14), [x, y] = at(MID - 200, s); return this.w(x, y); }
  mark() { const n = this.nf, q = this.spot(this.g.player.pos), K = this.kn.find((k) => k.T.st === 0 && k.t > 0.6); if (K) return { pos: K.p.clone().add(V3(0, 170, 0)), up: 180, text: 'Shoot this', kind: 'shoot', frac: clamp(K.T.hp / K.T.hp0, 0, 1) }; if (n > 3) return q.up ? { pos: this.abs(0, -100, 700), text: 'Go down to the stag' } : null; const H = this.hv[n]; if (H.st === 1) return { pos: H.door, up: 250, text: 'Shoot this', kind: 'shoot', frac: clamp(H.T.hp / H.T.hp0, 0, 1) }; return Math.abs(q.s - H.N.s) > 26 || q.r < RIM ? { pos: H.door.clone().add(V3(0, 60, 0)), text: n > 2 ? 'The queen’s hive' : 'The next hive' } : null; }
  panel() {
    if (this.foe && !this.foe.dead && this.sSt === 'loose') { const k = this.knotsLeft(); return { title: 'GOAL', text: 'The Grafted Stag', prog: '', frac: 1 - clamp(this.foe.health / this.foe.maxHealth, 0, 1), how: k ? 'He has rooted himself and is healing. Shoot the two knots that feed him.' : this.t - (this.lT || 0) < 18 ? 'His grey side is the soft one: shoot what beats behind his ribs.' : '' }; } if (this.sSt === 'end') return { title: 'GOAL', text: 'The stag is free', prog: '100%', frac: 1 };
    const n = this.nf; if (n > 3) { this.after = 'All four hives are free. The stag is next.'; return this.budPanel(); }
    const H = this.hv[n]; if (H.st === 1) { const f = clamp(1 - H.T.hp / H.T.hp0, 0, 1); return { title: 'GOAL', text: `Shoot the glowing graft on ${NAMES[n]}`, prog: `${Math.max(1, Math.ceil((1 - f) * 100))}%`, frac: f, how: '' }; }
    this.after = `Then shoot the graft on ${NAMES[n]}, and the bees are free.`; return this.budPanel();
  }
  get k() { return this.nf * 10 + this.no; }
  dbg() { return ['f' + this.nf, 'o' + this.no, 'hp' + (this.hv[Math.min(3, this.nf)].T.hp || 0).toFixed(1), 'bees' + this.bees.L.length].join(' '); }
  extra() { const H = this.hv[Math.min(3, this.nf)]; return [Math.round((this.fr || 0) * 1000), this.nf, this.no, Math.round((H.T.hp / H.T.hp0) * 100)]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.fr = (+a[0] || 0) / 1000; const f = a[1] | 0, o = a[2] | 0, H = this.hv[Math.min(3, this.nf)]; if (f === this.nf && o === this.no && H.st === 1) H.T.hp = H.T.hp0 * (a[3] | 0) / 100; const late = this.t < 3 || (this.miss = f > this.nf || o > this.no ? (this.miss || 0) + 1 : 0) > 6; if (!late) return; for (let k = 0; k < f; k++) this.free(k, true); if (o > this.no && o <= 4) { const Q = this.hv[o - 1]; if (Q.st === 0) { Q.st = 1; Q.t = 0; Q.T.shut = false; } this.no = o; } }
}
addRules({ oak: { rule: Hum, name: 'The hives', line: 'The stag’s antlers hold the four hives. Clear the horde, then shoot the graft on each hive to free the bees. They fight for you.', goal: null, piece: ['Down the hollow', 'The last of them are coming, down where he lies.', '%'] } });
