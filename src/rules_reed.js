// (NOTES 457) Drowned Reedwick: what the horde you put down does to the water. The Blight has dammed the river and has to keep mending the
// dam; the fewer of them there are, the more of it runs away. So the level of the lake goes by the share of the horde that is down:
// every creature is a finger's width off it, and three times on the way a root gives and it goes with a rush, taking whoever is standing
// in it along. The village comes up out of it a street at a time.
//   deep     more than WADE: nothing walks there. You can swim it, but it is the old pike's (pike.js)
//   shallow  the horde comes up out of it, all round you
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, TAU, rnd, clamp } from './rules_journey.js';
import { PRIM, shapeId } from './world.js';
import { V, R } from './mapkit.js';
import { G } from './render.js';
import { Flood } from './flood.js';
import { Pike, SWIM, wetMat } from './pike.js';
import * as P from './props_reed.js';
import { LV, WADE, WAY, DAM, ISLE, SEAT, POOL, HOMES, STAND } from './ch2_reed.js';
import { Toad, BIG } from './boss_toad.js';

const lerp = (a, b, t) => a + (b - a) * t, tab = (T, x) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < x) i++; const a = T[i], b = T[i + 1]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); };
const CUT = [0.3, 0.6, 0.8], SAID = ['The middle street is clear', 'The lower street is clear', 'Only the pool is left'], DROP = [0.88, 0.95, 0.9], BARK = [[0.23, 0.17, 0.17], [0.36, 0.27, 0.25], [0.5, 0.44, 0.3]];
const inWay = (x, y) => y > DAM.y - 330 || HOMES.some(([k, hx, hy, , s]) => Math.hypot(x - hx, y - hy) < (k === 's' ? s * 0.78 : k === 'b' ? s * 0.6 : 250) + 150) || STAND.some(([a, b]) => Math.hypot(x - a, y - b) < 400);
const DISC = (() => { const g = new THREE.CircleGeometry(1, 40); g.rotateX(-Math.PI / 2); g.userData.keep = true; return g; })();
// what the evening comes to by the time the pool is dry
const LATE = { sky: new THREE.Color(0x24386a), fog: new THREE.Color(0x8a7c84), lit: new THREE.Vector4(1.04, 0.92, 0.86, 1.04), shadow: new THREE.Vector4(0.42, 0.52, 0.76, 0.95) };
export class Reed extends Journey {
  build() {
    const g = this.g, T = this.T_, A = this.A; this.fr = 0; this.k = 0; this.level = LV[0][1]; this.rushT = -1; this.pools = []; this.credit = true; this.surge = 0; this.wt = 0; this.F = new Flood(this.root, T, this.level, { tone: [1.12, 1, 0.88] }); g.waterY = this.level;
    g.wade = (x, z) => { const d = this.level - T.H(x, z); return d > WADE + 14 ? this.level - WADE - 14 : null; };
    // what is too deep to walk is shut, the shallowest first to open again
    { const L = (this.wet = []); for (let y = -A.hy + 50; y < A.hy; y += 100) for (let x = -A.hx + 50; x < A.hx; x += 100) { const [i, j] = g.cellOf(A.c[0] + x, A.c[1] + y); if (!g.navValid(i, j)) continue; const [wx, wz] = g.cellCenter(i, j), h = T.H(wx, wz); if (h < this.level - WADE) { const k = j * g.navW + i; g.navBlock[k] = Math.min(250, g.navBlock[k] + 1); L.push([h, k]); } } L.sort((a, b) => b[0] - a[0]); this.wi = 0; g.narrowDirty = true; g.flowTimer = 0; (this.off = this.off || []).push(() => { for (let i = this.wi; i < L.length; i++) g.navBlock[L[i][1]] = Math.max(0, g.navBlock[L[i][1]] - 1); this.wi = L.length; g.narrowDirty = true; }); }
    const roots = [0, 1, 2].map((i) => { const L = tab(LV, CUT[i] - 0.05) - 4; let e = -7000; for (let q = -7000; q <= ISLE.y; q += 100) { const x = WAY.at(WAY.near(0, q).s)[0]; if (L - this.gh(x, q) < WADE - 6) e = q; else break; } const y = Math.min(e - 260, ISLE.y - 900), x0 = WAY.at(WAY.near(0, y).s)[0]; let x = x0, bs = 1e9; for (const o of [330, -330, 430, -430, 240, -240, 560, -560, 0]) { const d = L - this.gh(x0 + o, y), v = (inWay(x0 + o, y) ? 900 : 0) + Math.max(0, d - 60) * 4 + Math.max(0, -d - 40) + Math.abs(Math.abs(o) - 330) * 0.3; if (v < bs) { bs = v; x = x0 + o; } } return [x, y]; }), byRoot = (x, y, r) => roots.some(([a, b]) => Math.hypot(x - a, y - b) < r || (Math.abs(x - a) < 260 && y > b && y < b + 1500));
    // ---- what floats: lily pads by the bunch, their flowers, boats on their ropes, net floats. All of it settles where the water leaves it
    let sd = 11; const rr = (a, b) => { sd = (sd * 16807) % 2147483647; return a + sd / 2147483647 * (b - a); }; this.beds = [];
    const bed = (pair, L, glow = 0) => { const m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(pair[0], pair[1])], this.mat(glow), L.length); m.frustumCulled = false; if (glow) m.userData.noShadow = true; this.root.add(m); this.beds.push({ m, L, down: new Uint8Array(L.length) }); return L; }, spots = [];
    for (let t = 0; t < 1900 && spots.length < 120; t++) { const x = rr(-4000, 4000), y = rr(-7300, 6600), gz = this.gh(x, y), d = this.level - gz; if (d < 60 || inWay(x, y) || Math.hypot((x - POOL.x) / POOL.a, (y - POOL.y) / POOL.b) < 0.93 || (y > -7400 && y < -2700 && WAY.near(x, y).d < 1250) || byRoot(x, y, 900) || spots.some((q) => Math.hypot(q.x - x, q.y - y) < 330)) continue; spots.push({ x, y, g: gz, dr: 4, s: rr(0.6, 1.35), yaw: rr(0, 6.28), ph: rr(0, 6.28) }); }
    for (let k = 0; k < 3; k++) bed(P.lily(200, k + 1), spots.filter((_, i) => i % 3 === k)); { const L = spots.filter((_, i) => i % 3 !== 1).map((q) => ({ ...q, x: q.x + 60 * q.s * Math.cos(q.yaw), y: q.y + 60 * q.s * Math.sin(q.yaw), s: q.s * rr(0.7, 1.1), up: 9 })); for (let k = 0; k < 3; k++) { const Q = L.filter((_, i) => i % 3 === k); bed(P.lotus(80, k), Q); bed(P.lotusGlow(80), Q, 1.3); } }
    const boat = (pair, L, dr) => bed(pair, L.filter(([x, y]) => !byRoot(x, y, 640)).map(([x, y, yaw, s = 1]) => ({ x, y, g: this.gh(x, y), dr, s, yaw: yaw / 57.3, ph: x, rock: 1 }))); for (let k = 0; k < 4; k++) boat(P.rowBoat(330, k), [[-1480, -5150, 40], [1900, -6050, 100], [-1900, -3000, 20], [2200, -3200, 150], [-820, 660, 70], [960, -930, 200], [-2650, 1120, 10], [820, 1180, 140], [-3300, -1250, 100], [2950, 800, 60], [-700, 2700, 50], [1700, 2900, 120], [-2500, 4200, 30], [2600, 5400, 80], [-1700, 6200, 100], [1500, 6500, 10]].filter((_, i) => i % 4 === k), 16);
    for (let k = 0; k < 3; k++) boat(P.coracle(110, k), [[1250, -6950, 0], [-2100, -5700, 60], [2250, -4600, 90], [-760, -380, 0], [2450, -200, 40], [-1250, 2150, 200], [900, 2520, 10], [-1300, 3400, 80], [2050, 3700, 120]].filter((_, i) => i % 3 === k), 12); for (let k = 0; k < 2; k++) boat(P.buoy(k), [[-2100, -6950, 0], [2250, -5300, 90], [-2300, -4150, 180], [2400, -2650, 30], [-1000, 3000, 0], [1200, 3300, 90], [0, 3900, 45], [-2300, 5200, 0], [2300, 4300, 0]].filter((_, i) => i % 2 === k), 4);
    this.ride(0, true);
    // ---- the middle of the dam
    { const G = (this.dam = new THREE.Group()); G.position.copy(this.abs(0, DAM.y, DAM.z)); this.root.add(G); this.piece(P.damWall(DAM.w * 1.08, DAM.h, 2), G); this.piece(P.damGlow(DAM.w, DAM.h, 2), G, 0, 0, 0, 0, 1, 1.2); this.damT = -1;
      const st = (this.seat = this.piece(P.toadSeat(), this.root)); st.position.copy(this.abs(SEAT.x, SEAT.y + 40, SEAT.z)); this.logs = []; this.openDam = this.block(0, DAM.y + 40, DAM.w * 0.5, 130, 1500); }
    // ---- and who is sat on it, watching you come
    { const a = this.w(0, 1000), b = this.w(0, 0); this.toadYaw = Math.atan2(b.x - a.x, b.z - a.z); this.tb = { time: 3, walk: 0, stride: 0, hurtT: 0 }; this.toad = new Toad(this.tb); this.tr = new THREE.Matrix4(); this.tAt = this.abs(SEAT.x, SEAT.y, SEAT.z); this.tYaw = this.toadYaw; this.tSt = 'sat'; this.tt = 0; this.croakT = 9; this.dieT = 8.2; }
    { const env = g.env || (g.sky && g.sky.env); this.lateK = 0; if (env) { env.mood = (T) => { const k = this.lateK; T.sky.lerp(LATE.sky, k); T.fog.lerp(LATE.fog, k); T.lit.lerp(LATE.lit, k); T.shadow.lerp(LATE.shadow, k); }; (this.off = this.off || []).push(() => { env.mood = null; G.moon.value.w = 0; }); } }
    // (NOTES 468) the dam is held by three great roots, and each comes ashore where the water stands when it is that root's turn
    roots.forEach(([x, y], i) => { this.bud({ at: CUT[i], p: this.w(x, y, -8), s: 1.5, run: 900, where: 'at the edge of the water', then: 'Then shoot the knot at the edge of the water. It holds one of the dam’s roots.', done: () => this.cue('surge', i) }); }); this.after = 'The dam is breaking.';
    this.K = new Pike(this); this.back = 6; this.side = Math.random() < 0.5 ? 1 : -1; this.swT = 0; this.T0 = this.target({ x: 0, y: 0, r: 125, h: 300, hp: 3, col: [1, 0.55, 0.3] }); this.T0.shut = true;
  }
  top(x, z) { return Math.max(this.level, this.T_.H(x, z)); }
  // ---- the pool, for the one whose it is (boss_toad.js): where he may stand, and what stops him
  inPool(x, z) { const [lx, ly] = this.loc({ x, z }); return Math.hypot((lx - POOL.x) / POOL.a, (ly - POOL.y) / POOL.b); }
  stand(p) { const [lx, ly] = this.loc(p), dx = (lx - POOL.x) / POOL.a, dy = (ly - POOL.y) / POOL.b, e = Math.hypot(dx, dy); if (e <= 0.84) return p; const k = 0.84 / e, q = this.w(POOL.x + dx * k * POOL.a, POOL.y + dy * k * POOL.b); return V3(q.x, 0, q.z); }
  solidAt(x, z) { const [lx, ly] = this.loc({ x, z }); return ly < 3150 || ly > DAM.y - 520 || Math.abs(lx) > this.A.hx - 420 || inWay(lx, ly); }
  depth(p) { return this.level - this.T_.H(p.x, p.z); }
  // ---- how high it stands
  want(s = this.share()) { if (this.low) return -232; let z = tab(LV, s); for (let i = 0; i < CUT.length; i++) if (s >= CUT[i] - 0.05 && this.k <= i) z = Math.max(z, tab(LV, CUT[i] - 0.05) - 4); return z; }   // (it hangs there until the root that holds the dam has been shot, and then it goes with a rush)
  water(dt) {
    const g = this.g, w = this.want(), old = this.level; if (this.t < 1.2 && !this.host) this.level = w; const v = this.surge > 0 ? 62 : 16; this.level = Math.max(w, this.level - v * dt); if (this.surge > 0) this.surge -= dt; g.waterY = this.level; this.F.level = this.level;
    const L = this.wet, top = this.level - WADE; if (this.wi < L.length && L[this.wi][0] >= top && (this.navT = (this.navT || 0) - dt) <= 0) { this.navT = 0.7; while (this.wi < L.length && L[this.wi][0] >= top) { const k = L[this.wi++][1]; g.navBlock[k] = Math.max(0, g.navBlock[k] - 1); } g.narrowDirty = true; g.flowTimer = 0; } void old;
  }
  // everything that floats, at the height of the water or on the bottom
  ride(dt, all = false) { if (!all && ((this.rt = (this.rt || 0) + 1) & 1)) return; const M = this._M || (this._M = new THREE.Matrix4()), q = this._Q || (this._Q = new THREE.Quaternion()), e = this._E || (this._E = new THREE.Euler()), p = V3(), s = V3(), t = this.t, c = this.A.c, eye = this.g.player.pos;
    for (const B of this.beds) { B.L.forEach((f, i) => { const X = c[0] + f.x, Z = c[1] + f.y; if (!all && Math.abs(X - eye.x) + Math.abs(Z - eye.z) > 6500) return; const y0 = this.level - f.dr, down = f.g >= y0 - 2, b = down ? 0 : Math.sin(t * 1.1 + f.ph) * (f.rock ? 5 : 2); if (down && B.down[i] && !all) return; B.down[i] = down ? 1 : 0; p.set(X, (down ? f.g : y0 + b) + (f.up || 0), Z); const k = f.rock ? (down ? 0.16 * Math.sin(f.ph * 3) : 0.04 * Math.sin(t * 0.9 + f.ph)) : 0; q.setFromEuler(e.set(k, -f.yaw + (down ? 0 : 0.05 * Math.sin(t * 0.3 + f.ph)), k * 0.6, 'YXZ')); M.compose(p, q, s.setScalar(f.s)); B.m.setMatrixAt(i, M); }); B.m.instanceMatrix.needsUpdate = true; } }

  // ---- the host
  run(dt) {
    if (this.tSt === 'end' || this.tSt === 'hat') return; 
    const K = this.K; if (K.swimming) this.steer(dt); else if (K.act === 'under' && !this.cx && (this.back -= dt) <= 0) { this.back = 1; this.rise(); }
    // those that have ended up in the deep are the pike's
    if ((this.wt -= dt) <= 0) { this.wt = 0.4; for (const E of this.g.enemies) if (!E.dead && !E.isBoss && E.ai !== 'Flyer' && !E.piked && this.depth(E.pos) > WADE + 60 && E.pos.y - E.half < this.level - 60) { this.cue('gone', [Math.round(E.pos.x), Math.round(E.pos.z)]); this.smash(E, 1); } }
  }
  deep(x, z) { const [lx, ly] = this.loc({ x, z }), A = this.A; return Math.abs(lx) < A.hx - 160 && ly > -7500 && ly < DAM.y - 420 && this.level - this.T_.H(x, z) > 112 && !inWay(lx, ly); }
  steer(dt) {
    const K = this.K, H = K.H, Ps = this.players(); if (!Ps.length) return; let P = Ps[0], d = 1e9; for (const q of Ps) { const e = Math.hypot(q.x - H.x, q.z - H.z); if (e < d) { d = e; P = q; } }
    if (this.tSt === 'end' || this.tSt === 'hat') { this.away(30); return; } if (d > (this.tSt === 'down' ? 4200 : 3600)) { this.away(1); return; } const dx = (P.x - H.x) / (d || 1), dz = (P.z - H.z) / (d || 1), rad = clamp((d - 1250) / 420, -1, 1), tx = -dz * this.side * (1 - Math.abs(rad) * 0.75) + dx * rad, tz = dx * this.side * (1 - Math.abs(rad) * 0.75) + dz * rad, want = Math.atan2(tx, tz) + 0.35 * Math.sin(this.t * 0.7);
    if ((this.look = (this.look || 0) - dt) <= 0) { this.look = 0.12; let best = null; for (const o of [0, 0.35, -0.35, 0.75, -0.75, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3, 3]) { const a = want + o, sx = Math.sin(a), sz = Math.cos(a); let ok = true; for (const s of [200, 360, 540, 720]) if (!this.deep(H.x + sx * s, H.z + sz * s)) { ok = false; break; } if (ok) { best = a; break; } } if (best === null) { this.away(1.2); return; } this.way = best; }
    let e = (this.way ?? want) - K.h; e = Math.atan2(Math.sin(e), Math.cos(e)); K.h += clamp(e, -dt * 1.7, dt * 1.7); if (K.tt > 0.6 && !this.deep(H.x + Math.sin(K.h) * 300, H.z + Math.cos(K.h) * 300) && !this.deep(H.x + Math.sin(K.h) * 200, H.z + Math.cos(K.h) * 200)) { this.side *= -1; this.away(1.2); return; }
    // somebody has got into its water
    if ((this.bold = (this.bold || 0) - dt) <= 0) { const Q = Ps.find((q) => this.depth(q) > WADE + 30); if (Q) { this.bold = 5; this.rushAt(Q); return; } }
    if (this.g.net.active && (this.swT -= dt) <= 0) { this.swT = 0.25; this.g.net.emit('rl', { c: ['sw', [Math.round(H.x), Math.round(H.z), Math.round(K.h * 100) / 100]] }); }
  }
  away(t) { this.back = t; this.cue('dn'); }
  rise() { const Ps = this.players(); if (!Ps.length) return; const P = Ps[Math.floor(Math.random() * Ps.length)], me = this.g.player, f = P === me.pos ? me.forward() : null;
    for (let k = 0; k < 60; k++) { const a = f && k < 30 ? Math.atan2(f.x, f.z) + rnd(-1.1, 1.1) : Math.random() * TAU, d = rnd(900, 3000), x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; const h = a + this.side * -Math.PI / 2; let ok = true; for (const s of [-200, 0, 200, 420, 640]) if (!this.deep(x + Math.sin(h) * s, z + Math.cos(h) * s)) { ok = false; break; } if (!ok) continue; this.way = h; this.cue('up', [Math.round(x), Math.round(z), Math.round(h * 100) / 100]); return; } this.back = 1.2; this.side *= -1; }
  // ---- the fin
  struck(T, dir, at) { super.struck(T, dir, at); if (T.knot) return; this.loud('S_HitFlesh', at, 0.9, 0.8); this.K.hitT = 1; this.spray(T.pos.clone().setY(this.level), 4); }
  broke(T, dir) { if (T.knot) return super.broke(T, dir); T.hp = T.hp0; if (this.cx || !this.K.swimming) return; const H = this.K.H, Ps = this.players(); if (!Ps.length) return; let P = null, bs = -1e9; for (const q of Ps) { const dx = q.x - H.x, dz = q.z - H.z, d = Math.hypot(dx, dz) || 1, s = -(dx * dir.x + dz * dir.z) / d * 2 - d / 6000; if (s > bs) { bs = s; P = q; } } this.rushAt(P); }
  rushAt(P) { const H = this.K.H, dx = P.x - H.x, dz = P.z - H.z, d = Math.hypot(dx, dz) || 1, r = this.lane(H.x, H.z, dx / d, dz / d, d); this.back = this.D.nightmare ? 2.4 : 3.4; if (!r) { this.away(1.4); return; } this.cue('go', [H.x, H.z, H.x + dx / d * r.L, H.z + dz / d * r.L].map(Math.round).concat(r.back ? 1 : 0)); }
  // out that way: into deep water on the far side of whoever it is, or up the land as far as it can get
  lane(x, z, ux, uz, d) { let land = 0; for (let s = 60; s <= 3300; s += 60) { const X = x + ux * s, Z = z + uz * s, [lx, ly] = this.loc({ x: X, z: Z }), dp = this.depth({ x: X, z: Z }); if (Math.abs(lx) > this.A.hx - 150 || Math.abs(ly) > this.A.hy - 150 || (s > 240 && inWay(lx, ly))) return s - 360 > 640 ? { L: s - 360, back: true } : null; if (dp < 56) land += 60; if (dp > 118 && s > d + 240 && s > 700) return { L: s + 130, back: false }; if (land > (this.tSt === 'down' ? 1800 : 1180) || (s > d + 420 && dp < 90)) return { L: Math.max(700, s), back: true }; } return { L: 3000, back: true }; }
  // ---- the horde comes up out of the shallows round about
  spot(r0, r1, only = false) { const Ps = this.players(), g = this.g, me = g.player, f = only && !me.dead ? me.forward().setY(0).normalize() : null; if (!Ps.length) return null; const P = Ps[Math.floor(Math.random() * Ps.length)], dry = []; for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, d = rnd(r0, r1), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (!this.D.openAt(x, z) || Ps.some((q) => Math.hypot(q.x - x, q.z - z) < r0 * 0.9)) continue; if (f) { const dx = x - me.pos.x, dz = z - me.pos.z, e = Math.hypot(dx, dz) || 1; if (e < 2600 && (dx * f.x + dz * f.z) / e < -0.3) continue; } const [i, j] = g.cellOf(x, z); if (!(g.navDist[j * g.navW + i] < 1e8)) continue; const dp = this.depth({ x, z }), p = V3(x, g.groundZ(x, z) + 6, z); if (dp > 14 && (z > P.z - 500 || k > 24)) return p; dry.push(p); } return only ? null : dry[0] || null; }
  // (NOTES 547) never right beside you or behind your back, as everywhere else: a third of them came up within 14 m and a fifth behind you, and that was what made this level so hard
  spawnAt(fly) { if (fly) return null; const p = this.spot(1450, 2700, true); return p ? p.add(V3(0, 90, 0)) : null; }
  born(E) { if (E.ai === 'Flyer' || E.anchored || E.isBoss) return; if (this.depth(E.pos) > 12) this.hop(E); }
  hop(E) { const T = this.g.net.targetOf(E).pos, d = V3(T.x - E.pos.x, 0, T.z - E.pos.z).normalize(); E.emerge = 0; E.pos.y = this.T_.H(E.pos.x, E.pos.z) + E.half + 2; E.launch(d.multiplyScalar(rnd(260, 480)).add(V3(0, rnd(560, 800), 0))); }
  spawnBias(x, z) { const P = this.players()[0]; return P ? 0.5 * clamp((z - P.z) / 1600, -1, 1) : 0; }
  // ---- the toad: on the dam till he is wanted; then he is the level's boss (boss_toad.js); then this again, for his end
  bossIn() { return this.w(ISLE.x, ISLE.y); }
  toadTick(dt) {
    const g = this.g, Q = this.toad, B = this.tb, E = g.boss && g.boss.boss && g.boss.boss.art === 'OldToad' ? g.boss : null; if (!Q) return; this.tt += dt; B.time += dt;
    if (E && !E.dead) { if (this.tSt === 'sat' && E.puppet && E.puppet.actor && E.puppet.feet && (E.puppet.actor.dressed || (E.act && E.act.t > 0.5))) { this.tSt = 'down'; this.tt = 0; Q.show(false); this.loud('S_BossRoar', this.tAt, 1.1, 0.6); } if (this.tSt === 'down') { this.foe = E; if (this.host && E.act && E.act.n === 'enter' && E.act.t > 1.9 && !this.cameDown) this.cue('down'); } }
    if (this.foe && this.tSt === 'down' && this.host && (this.foe.dead || this.foe.remove)) { const F = this.foe, p = F.puppet && F.puppet.feet ? F.puppet.feet : F.pos; this.cue('fetch', [Math.round(p.x), Math.round(p.z), Math.round((F.puppet ? F.puppet.yaw3 : 0) * 100) / 100]); }
    if (this.tSt === 'down' || this.tSt === 'gone') return;
    if (this.tSt === 'sat') { if ((this.croakT -= dt) <= 0) { this.croakT = rnd(9, 15); Q.act0 = { n: 'croak1', t: 0 }; } const A0 = Q.act0; if (A0) { A0.t += dt; if (A0.t >= 1 && !A0.said) { A0.said = true; const d = this.tAt.distanceTo(g.player.pos), k = clamp(1.25 - d / 13000, 0.12, 0.9); g.audio.play('S_BossRoar', 0.42 * k, 0.5); g.audio.play('S_Groan1', 0.5 * k, 0.42); } if (A0.t > 1.7) Q.act0 = null; } Q.set(Q.act0); }
    else { this.endTick(dt); if (this.tSt === 'hat') return; }
    const far = this.tSt === 'sat' && this.tAt.distanceTo(g.player.pos) > 5200; this.tn = (this.tn || 0) + 1; if (far && this.tn % 3) return; Q.tick(far ? dt * 3 : dt); if (this.tSt === 'gone') return;
    Q.look = this.tSt === 'sat' ? g.player.pos : null; this.tr.compose(this.tAt, new THREE.Quaternion().setFromEuler(new THREE.Euler(this.tPit || 0, this.tYaw, this.tRol || 0, 'YXZ')), V3(BIG, BIG, BIG)); Q.seen = 0; Q.wear(this.root, this.tr); Q.show(true);
    if (Q.dressed) { const k = Q.cur.sac[0]; if (k > 0.85) g.fx.halo(Q.throat(this.tr, V3()), [1, 0.66, 0.26], 460 * (k - 0.75)); }
  }
  // he is down. What has been going round and round him all evening comes in for him, and has him by the leg
  fetch(a) {
    const g = this.g, x = +a[0] || 0, z = +a[1] || 0, F = this.foe; this.tSt = 'end'; this.tt = 0; this.tAt = V3(x, this.T_.H(x, z), z); this.tYaw = +a[2] || 0; const Q = this.toad; if (F && F.puppet) { if (F.puppet.actor && F.puppet.actor.cur) for (const c in Q.cur) Q.cur[c] = F.puppet.actor.cur[c].slice(); F.puppet.visible = false; if (F.puppet.actor && F.puppet.actor.show) F.puppet.actor.show(false); F.remove = true; } Q.from = null; Q.n = ''; Q.set({ n: 'die', t: 0 }); this.did9 = {};
    const [lx, ly] = this.loc(this.tAt); let best = null, bd = 1e9; for (let k = 0; k < 40; k++) { const q = k / 40 * TAU; for (const e of [1.12, 1.18, 1.24]) { const px = POOL.x + Math.cos(q) * POOL.a * e, py = POOL.y + Math.sin(q) * POOL.b * e; if (inWay(px, py) || Math.abs(px) > this.A.hx - 260) continue; const d = Math.hypot(px - lx, py - ly); if (d > 1050 && d < bd && this.gh(px, py) < -330) { bd = d; best = [px, py]; } } }
    this.from9 = best ? this.w(best[0], best[1]) : null; g.audio.play('S_BossRoar', 0.7, 0.45); g.shakeAt(this.tAt, 700); this.loud('S_Slam', this.tAt, 1.2, 0.5);
  }
  endTick(dt) {
    const g = this.g, K = this.K, D = this.did9, Q = this.toad, t = this.tt; Q.set({ n: 'die', t }); if (t > 1.12 && !D.fell) { D.fell = true; this.splash(this.tAt, 2.4); this.loud('S_Slam', this.tAt, 1.3, 0.45); g.shakeAt(this.tAt, 700); }
    if (!D.go && t > 1.0) { D.go = true; const f = this.from9; if (f) { const dx = this.tAt.x - f.x, dz = this.tAt.z - f.z, d = Math.hypot(dx, dz) || 1, L = d - 430; K.go([f.x, f.z, f.x + dx / d * L, f.z + dz / d * L, 1]); K.L.hit = true; K.L.stay = 0.75; const at0 = this.tAt.clone(), ux = dx / d, uz = dz / d; K.L.got = (q, sink) => { if (q < 0) return; const s = K.L.s - L; if (!D.got) { D.got = true; this.loud('S_Gib', at0, 1.3, 0.5); this.loud('S_BossRoar', at0, 0.8, 0.8); g.shakeAt(at0, 800); } const w = q < 0.75 ? Math.sin(q * 26) * 22 : 0; this.tAt.set(at0.x + ux * s - uz * w, at0.y - sink * 1.05, at0.z + uz * s + ux * w); this.tAt.y = Math.min(this.tAt.y, this.T_.H(this.tAt.x, this.tAt.z) + 10 > at0.y ? at0.y - sink * 1.05 : at0.y - sink * 1.05); this.tRol = q < 0.75 ? Math.sin(q * 26) * 0.06 : 0.1 * Math.min(1, q - 0.75); if (q > 0.75 && Math.random() < 0.5) this.spray(V3(this.tAt.x + rnd(-200, 200), this.level, this.tAt.z + rnd(-200, 200)), 2); }; } else D.sank = t; }
    if (!D.sank && D.got && K.act === 'under') { D.sank = t; }
    if (D.sank && !D.hat) { D.hat = t; this.tSt = 'hat'; Q.bare = true; Q.show(false); const h = (this.hat = new THREE.Group()), p = this.from9 ? V3(this.from9.x, 0, this.from9.z).lerp(this.tAt.clone().setY(0), 0.12) : this.tAt; h.position.set(p.x, this.level - 60, p.z); this.root.add(h); this.piece(P.toadHat(), h); const f = this.piece(P.lotus(66, 0), h, 72, 30, 26); f.rotation.set(-0.25, 0, -0.35); this.piece(P.lotusGlow(66), h, 72, 30, 26, 0, 1, 1.3); this.splash(V3(p.x, 0, p.z), 1.5); }
    if (D.hat && !D.burst && t > D.hat + 0.7) { D.burst = true; this.burstDam(); }
  }
  // with nobody left to mend it, the middle of it goes; what water there is goes after it, and there is the way on
  burstDam() {
    const g = this.g, at = this.abs(0, DAM.y, 60); this.damT = 0; g.audio.play('S_Explosion', 0.9, 0.5); g.audio.play('S_Tide', 1, 0.55); g.audio.play('S_Groan1', 0.7, 0.35); g.shakeAt(g.player.pos, 1100); this.surge = 5; this.low = true; if (this.openDam) { this.openDam(); this.openDam = null; }
    const y0 = this.abs(0, 0, 0).y; for (let i = 0; i < 18; i++) { const m = this.piece(P.damLog([440, 580, 720][i % 3], 1 + i % 4), this.root); m.position.copy(this.abs(rnd(-DAM.w * 0.5, DAM.w * 0.5), DAM.y + rnd(-140, 60), rnd(-60, 560))); const v = this.w(0, 1).sub(this.w(0, 0)).setY(0).normalize(); this.logs.push({ m, v: v.multiplyScalar(rnd(700, 1700)).add(V3(rnd(-420, 420), rnd(300, 1100), 0)), w: V3(rnd(-4, 4), rnd(-2, 2), rnd(-4, 4)), t: 0 }); m.rotation.set(rnd(-1, 1), rnd(0, 6), rnd(-1, 1)); } void y0;
    for (let i = 0; i < 9; i++) g.fx.dust(at.clone().add(V3(rnd(-520, 520), rnd(-100, 460), rnd(-160, 160))), [0.4, 0.34, 0.27], 320);
  }
  damTick(dt) {
    if (this.damT < 0) return; const G = this.dam, t = (this.damT += dt), k = Math.min(1, t / 0.95), sgn = Math.sign(this.w(0, 1).z - this.w(0, 0).z) || 1; if (G.visible) { G.rotation.x = sgn * 1.45 * k * k; G.position.y = this.abs(0, 0, DAM.z).y - 520 * k ** 3; this.seat.position.y -= dt * (300 + 2200 * t); this.seat.rotation.x -= sgn * dt * 1.2; if (t > 1.4) { G.visible = false; this.seat.visible = false; } }
    for (const L of this.logs) { if (L.done) continue; L.t += dt; L.v.y -= 1500 * dt; L.m.position.addScaledVector(L.v, dt); L.m.rotation.x += L.w.x * dt; L.m.rotation.y += L.w.y * dt; L.m.rotation.z += L.w.z * dt; const y = this.top(L.m.position.x, L.m.position.z); if (L.m.position.y < y - 10 && L.v.y < 0) { if (!L.hit) { L.hit = true; this.splash(L.m.position, 1.4); } L.v.multiplyScalar(0.3); L.v.y = 0; L.w.multiplyScalar(0.1); L.m.position.y = y - 10; if (L.t > 2.4) { L.done = true; } } }
    if (t < 5 && Math.random() < dt * 34) { const p = this.abs(rnd(-500, 500), DAM.y + rnd(-300, 500), 0); p.y = this.level; this.spray(p, 5, 1.6); if (Math.random() < 0.3) this.F.ripple(p.x, p.z, 260, 1); }
  }
  // into the deep with him: the pike has been waiting for just that
  sunk(E) { this.nip(E.pos); }
  nip(p) { const [lx, ly] = this.loc(p), K = this.K; let best = null, bs = 1e9; for (let k = 0; k < 48; k++) { const q = k / 48 * TAU, e = 1.18, px = POOL.x + Math.cos(q) * POOL.a * e, py = POOL.y + Math.sin(q) * POOL.b * e, d = Math.hypot(px - lx, py - ly); if (d < 700 || d > 1700 || inWay(px, py) || this.gh(px, py) > -330) continue; const s = Math.abs(d - 1000); if (s < bs) { bs = s; best = [px, py]; } } if (!best || K.act === 'go' || K.act === 'leap') return; const f = this.w(best[0], best[1]), dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz) || 1; this.back = 6; this.cue('go', [f.x, f.z, f.x + dx / d * (d + 260), f.z + dz / d * (d + 260)].map(Math.round).concat(1)); }
  smash(E, k, dir) { if (!E.isBoss || !E.boss.own) return super.smash(E, k, dir); if (E.dead || E.nipT > this.t) return; E.nipT = this.t + 3; E.bossAttack = -1; E.airUp = false; E.bossTimer = Math.min(E.bossTimer || 0, 0.45); /* (NOTES 555) it costs him a twentieth of his health and what he was about to do; he does not sit there stunned for three seconds any more */ this.g.hud.floater(E.pos.clone().add(V3(0, E.half * 0.7, 0)), 'BITTEN', [1, 0.85, 0.4], 1.6); this.loud('S_Gib', E.pos, 1.3, 0.55); E._role = 'Jaw'; E.takeHit(E.maxHealth * 0.05, E.pos, dir || V3(0, 0, 1), false); E._role = null; }
  landed(E) { void E; }
  endReady() { return this.k >= 3 && this.level < -120; }
  cxTick() { if (this.every('in', 2)) this.rush(20, 7); }
  // the farthest anyone can walk: the water's edge
  edge() { let y = -7000; for (let q = -7000; q <= ISLE.y; q += 150) { const x = WAY.at(WAY.near(0, q).s)[0]; if (this.level - this.gh(x, q) < WADE - 6) y = q; else break; } return y; }
  bot() { const y = clamp(this.edge() - 700, -7600, 4900), x = WAY.at(WAY.near(0, y).s)[0]; return this.w(x, y); }
  // ---- everyone
  cued(kind, a) {
    const K = this.K, L = Array.isArray(a) ? a : null;
    if (kind === 'surge') return this.rootGoes(a | 0); if (kind === 'down') { if (!this.cameDown) { this.cameDown = true; const p = this.w(ISLE.x, ISLE.y); this.splash(p, 3); this.loud('S_Slam', p, 1.4, 0.45); this.g.shakeAt(p, 1300); if (this.host) this.each(p, 520, (E) => { if (E.isBoss) return; const q = E.pos.clone().sub(p).setY(0).normalize(); this.smash(E, 1, q); }); } return; }
    if (kind === 'fetch' && L) { if (this.tSt !== 'end' && this.tSt !== 'hat') this.fetch(L); return; }
    if (kind === 'gone' && L) { const p = V3(+L[0] || 0, 0, +L[1] || 0); this.splash(p, 1.6); return; }
    if (kind === 'sw' && L) { if (this.host) return; if (K.act !== 'swim' && K.act !== 'dive' && K.act !== 'go' && K.act !== 'leap') K.up(L); K.goal = { x: +L[0] || 0, z: +L[1] || 0, h: +L[2] || 0, t: 0 }; if (Math.hypot(K.goal.x - K.H.x, K.goal.z - K.H.z) > 900 && K.act === 'swim') K.up(L); return; }
    if (kind === 'up' && L) { K.goal = null; K.up(L); this.splash(V3(+L[0] || 0, 0, +L[1] || 0), 1.4); this.loud('S_Tide', V3(+L[0] || 0, 0, +L[1] || 0), 0.9, 1); return; }
    if (kind === 'dn') return K.down(); if (kind === 'go' && L) return K.go(L); if (kind === 'leap' && L) return K.leap(L);
    super.cued(kind, a);
  }
  // one of the great roots in the dam gives: a crack from up the valley, and the water goes out from under everybody
  rootGoes(i, now = false) {
    if (this.k > i) return; this.k = i + 1; if (now) return; const g = this.g, at = this.abs(0, DAM.y, 200); this.surge = 3.2; g.audio.play('S_Explosion', 0.55, 0.42); g.audio.play('S_Tide', 0.9, 0.7); g.audio.play('S_Groan1', 0.4, 0.4); g.shakeAt(g.player.pos, 520); void at;
    if (this.host) { for (const E of g.enemies) { if (E.dead || E.isBoss || E.ai === 'Flyer' || this.depth(E.pos) < 22) continue; if (Math.random() < 0.5) this.smash(E, 1); else E.applyKnock(V3(rnd(-80, 80), 300, rnd(420, 720))); } this.reached(SAID[i]); }
  }
  // ---- how it looks
  frame(dt) {
    const g = this.g, fx = g.fx, K = this.K, P = g.player; this.water(dt); this.lateK += (clamp(this.share() * 1.15, 0, 1) - this.lateK) * Math.min(1, dt * 0.5); { const k = clamp((this.lateK - 0.5) / 0.45, 0, 1), a = this.md || (this.md = this.w(420, 1000).sub(this.w(0, 0)).setY(0).normalize()), e = 0.16 + 0.2 * k; G.moon.value.set(a.x * Math.cos(e), Math.sin(e), a.z * Math.cos(e), ease(k)); }   /* the moon comes up over the dam as the light goes */ void fx; this.F.flow = 26 + (this.surge > 0 ? 620 * Math.min(1, this.surge) : 0); this.F.tick(dt); this.ride(dt); if (this.host && !this.on && K.swimming) this.cue('dn'); K.tick(dt); const T = this.T0; T.shut = !(K.swimming && K.y > SWIM - 90); if (!T.shut) { K.fin(T.pos); T.pos.y -= 40; }
    // whoever goes through it leaves rings; you, some spray
    if (!P.dead) { const d = this.depth(P.pos), sp = Math.hypot(P.vel.x, P.vel.z); if (d > 6 && P.pos.y - 90 < this.level + 4 && sp > 60 && (this.stepT = (this.stepT || 0) - dt * sp / 420) <= 0) { this.stepT = 0.34; this.F.ripple(P.pos.x, P.pos.z, 130, 1.1); this.loud('S_Splat', P.pos, 0.22, rnd(1.3, 1.6)); const f = V3(P.vel.x, 0, P.vel.z).normalize(); this.spray(V3(P.pos.x + f.x * 40, this.level, P.pos.z + f.z * 40), 3, 0.5); } }
    if ((this.rp = (this.rp || 0) - dt) <= 0) { this.rp = 0.09; const L = g.enemies; for (let k = 0; k < 5 && L.length; k++) { const E = L[Math.floor(Math.random() * L.length)]; if (E.dead || E.ai === 'Flyer') continue; const d = this.depth(E.pos); if (d < 6 || E.pos.y - E.half > this.level || E.pos.distanceTo(P.pos) > 2200) continue; this.F.ripple(E.pos.x, E.pos.z, 60 + E.radius * 1.4, 0.9); if (Math.random() < 0.5) this.spray(V3(E.pos.x, this.level, E.pos.z), 1, 0.5); break; } }
    for (const E of g.enemies) if (!E.dead && !E.wetted && E.life < 0.5) { E.wetted = true; if (E.ai !== 'Flyer' && this.depth(E.pos) > 10) this.splash(E.pos, 1); }
    if (this.t > 14 && K.swimming && K.H.distanceToSquared(P.pos) < 6e6) g.tip('reedPike', 'Shoot the pike’s fin to make it charge. It eats everything in its way, so step aside.');
    this.tickPools(dt); this.toadTick(dt); this.damTick(dt); if (this.hat) { const y = this.top(this.hat.position.x, this.hat.position.z); this.hat.position.y += (y + 6 + 5 * Math.sin(this.t * 1.7) - this.hat.position.y) * Math.min(1, dt * 3); this.hat.rotation.set(0.07 * Math.sin(this.t * 1.3), this.t * 0.12, 0.06 * Math.sin(this.t * 1.1 + 1)); }
  }
  eats(E) { return !E.isBoss && this.K.eats(E); }
  gulp(E, n) { this.loud(n % 2 ? 'S_Splat' : 'S_Gib', E.pos, 0.8, rnd(0.6, 0.85)); this.spray(E.pos.clone().setY(this.top(E.pos.x, E.pos.z) + 40), 5); if (n % 3 === 0) this.chips(E.pos, 3, [[0.55, 0.62, 0.3], [0.86, 0.8, 0.62]], 420, 16); }
  spray(p, n, k = 1) { const fx = this.g.fx; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(60, 340) * k, w = Math.random(); fx.add({ pos: V3(p.x, p.y + 8, p.z), vel: V3(Math.cos(a) * s, rnd(260, 640) * Math.sqrt(k), Math.sin(a) * s), gravity: 1500, life: rnd(0.4, 0.8), size0: rnd(10, 26), size1: 8, c0: [0.62 + 0.3 * w, 0.62 + 0.28 * w, 0.52 + 0.32 * w, 0.95], tex: 'FX_Disc' }); } }
  splash(p, k = 1) { const fx = this.g.fx, y = this.top(p.x, p.z); this.F.ripple(p.x, p.z, 150 * k, 1.1 + 0.2 * k); for (let i = 0; i < 12 * k; i++) { const a = Math.random() * TAU, s = rnd(80, 300) * k, w = Math.random(); fx.add({ pos: V3(p.x, y + 8, p.z), vel: V3(Math.cos(a) * s, rnd(300, 640) * Math.sqrt(k), Math.sin(a) * s), gravity: 1300, life: rnd(0.6, 1), size0: rnd(14, 34), size1: 10, c0: [0.6 + 0.32 * w, 0.62 + 0.3 * w, 0.54 + 0.34 * w, 1], tex: 'FX_Disc' }); }
    if (k >= 1.4) for (let i = 0; i < 5 * k; i++) { const a = Math.random() * TAU, s = rnd(60, 220) * k, w = Math.random(); fx.add({ pos: V3(p.x + Math.cos(a) * 60, y + 20, p.z + Math.sin(a) * 60), vel: V3(Math.cos(a) * s, rnd(260, 620) * Math.sqrt(k), Math.sin(a) * s), gravity: 1300, life: rnd(0.5, 0.85), size0: rnd(40, 80), size1: rnd(100, 170), rot: Math.random() * 360, c0: [0.72 + 0.22 * w, 0.72 + 0.22 * w, 0.64 + 0.28 * w, 0.85], fadeOut: 0.5, tex: 'FX_Puff' }); } this.loud('S_Splat', p, Math.min(1, 0.5 * k), rnd(0.6, 0.9)); }
  // dark water welling up at a place, t seconds before something comes out of it
  pool(x, z, t, r) { const free = this.pm || (this.pm = []), m = free.pop() || (() => { const q = new THREE.Mesh(DISC, wetMat('varying vec2 q; varying float ed; void main() { vec4 w = modelMatrix * vec4(position, 1.0); q = w.xz; ed = length(position.xz) * 1.02; gl_Position = projectionMatrix * viewMatrix * w; }', 'varying float ed;', 'gl_FragColor = water(q, ed + (1.0 - a) * 1.4, t);')); q.renderOrder = 1; q.userData.noShadow = true; this.root.add(q); this.pa = (this.pa || []).concat(q); return q; })(); m.visible = true; const y = this.top(x, z); m.position.set(x, y + 7, z); this.pools.push({ m, p: V3(x, y, z), t: 0, T: t, r }); }
  tickPools(dt) { const fx = this.g.fx; for (const Q of this.pools) { Q.t += dt; const u = Q.m.material.uniforms, k = Math.min(1, Q.t / Q.T); u.t.value = this.t; u.a.value = Q.t < Q.T + 0.5 ? Math.min(1, Q.t / 0.2) : 1 - (Q.t - Q.T - 0.5) / 0.8; Q.m.scale.setScalar(Q.r * (0.35 + 0.65 * ease(k)) * (1 + 0.03 * Math.sin(Q.t * 9))); if (Q.t < Q.T && Math.random() < dt * (14 + 26 * k)) { const a = Math.random() * TAU, d = Math.random() * Q.r * 0.75 * (0.4 + 0.6 * k), s = rnd(14, 34); fx.add({ pos: Q.p.clone().add(V3(Math.cos(a) * d, 12, Math.sin(a) * d)), vel: V3(0, rnd(40, 130), 0), life: 0.45, size0: s * 0.4, size1: s, c0: [0.7, 0.76, 0.66, 1], tex: 'FX_Disc' }); } if (Q.t > Q.T + 1.3) { Q.m.visible = false; this.pm.push(Q.m); Q.gone = true; } } if (this.pools.some((Q) => Q.gone)) this.pools = this.pools.filter((Q) => !Q.gone); }
  mark() { if (this.tSt === 'end' || this.tSt === 'hat') return null; const P = this.g.player.pos, b = this.budMark(); if (b) return b; if (this.tSt === 'down' && this.foe && !this.foe.dead) return this.foe.pos.distanceTo(P) > 2400 ? { pos: this.foe.pos.clone().add(V3(0, 420, 0)), text: 'Grandfather Toad' } : null; const y = this.edge(), x = WAY.at(WAY.near(0, y).s)[0], [, py] = this.loc(P); return y - py > 2300 ? { pos: this.w(x, y, 260), text: 'Edge of the water' } : null; }
  panel() { if (this.tSt === 'down' && this.foe && !this.foe.dead) return { title: 'GOAL', text: 'Grandfather Toad', prog: '', frac: 1 - clamp(this.foe.health / this.foe.maxHealth, 0, 1), how: this.tt > 18 ? '' : 'Shoot his throat when it swells up. The pike bites him if he gets in its way.' }; return this.budPanel(); }
  dbg() { return ['k' + this.k, 'lvl' + Math.round(this.level), 'edge' + this.edge(), 'pike ' + this.K.act].join(' '); }
  extra() { const K = this.K; return [Math.round((this.fr || 0) * 1000), this.k, Math.round(this.level), K && K.swimming ? [Math.round(K.H.x), Math.round(K.H.z), Math.round(K.h * 100) / 100] : 0]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.fr = (+a[0] || 0) / 1000; if (this.t < 2) this.level = Math.min(this.level, +a[2]); if ((a[1] | 0) > this.k && (this.t < 3 || (this.miss = (this.miss || 0) + 1) > 6)) { this.miss = 0; for (let i = this.k; i < (a[1] | 0); i++) this.rootGoes(i, true); } if (Array.isArray(a[3]) && this.K.act === 'under' && this.K.tt > 1) this.K.up(a[3]); }
  dispose() { const g = this.g; g.waterY = undefined; g.wade = null; super.dispose(); this.F.dispose(); this.K.dispose(); if (this.toad) this.toad.undress(); for (const m of this.pa || []) m.material.dispose(); for (const B of this.beds) B.m.dispose(); }
}
addRules({
  reed: { rule: Reed, name: 'The dam', line: 'The Blight has blocked the river. Kill the enemies, then shoot the knots that hold the dam to lower the water.', goal: null, piece: ['Final wave', 'Kill them to reach the pool.', '%'] },
});
void V; void R; void DROP; void BARK;
