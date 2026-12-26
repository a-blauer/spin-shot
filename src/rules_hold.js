// (NOTES 501) The Old Hold: what happens in it. The Blight has one of the two stone kings who play here and has tied the other's hand, so his men are yours to
// move (men.js): the gate hall, where the guards stand, and the greatest of them takes the doors down; the strong room, where the hares are, and the great
// coin that shuts it; and the King's Table, where the red men play against you. The day that was led down through Glimmer Caves comes in behind you and goes
// on through every door you open.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { V, R } from './mapkit.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { PRIM, shapeId } from './world.js';
import { stone, stoneMat } from './stone.js';
import { tube } from './lightroad.js';
import { Men } from './men.js';
import { StoneKing } from './stonekings.js';
import * as K from './props_kings.js';
import { A, B, C, TOP, BAYS, POSTS, HILL, part } from './ch4_hold.js';

const E = 57.2958, { SQ } = K, sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), lerp = (a, b, t) => a + (b - a) * t, AT = [0.34, 0.67, 0.94], wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
const C3 = (h) => new THREE.Color(h), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), GOLDC = [[0.9, 0.68, 0.25], [1, 0.82, 0.42], [0.78, 0.55, 0.18]], OAKC = [[0.46, 0.29, 0.18], [0.36, 0.22, 0.13], [0.86, 0.64, 0.26]], IV = [[0.82, 0.76, 0.62], [0.7, 0.64, 0.5]], DUST = [0.6, 0.52, 0.42];
// the air of it: the gate hall by its fires; the strong room before the day comes in, and after; the board, and the end of it
const M1 = { sky: C3(0x0c0a08), fog: C3(0x4b4338), lit: V4(1.06, 1.0, 0.91, 1.03), shadow: V4(0.5, 0.48, 0.54, 0.88) }, M2 = { sky: C3(0x0c0a08), fog: C3(0x5c4a2e), lit: V4(1.12, 1.03, 0.85, 1.04), shadow: V4(0.53, 0.47, 0.48, 0.88) }, M3 = { sky: C3(0x0a090c), fog: C3(0x3b3638), lit: V4(1.05, 1.0, 0.95, 1.03), shadow: V4(0.46, 0.44, 0.54, 0.88) }, M4 = { sky: C3(0x1a1610), fog: C3(0x80704e), lit: V4(1.2, 1.12, 0.96, 1.05), shadow: V4(0.55, 0.52, 0.55, 0.88) };
const COIN = { a0: 90, a1: 124, r: K.GRV, s: 1.25, z: 930, T: 2.6 }, DOORY = A.y1 - 20, CAP = { i: 3, j: 8, s: 1.5 };
export class OldHold extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.sayT = 2.5; this.mix = [1, 0, 0, 0]; const env = g.env || (g.sky && g.sky.env);
    if (env) env.mood = (M) => { [M1, M2, M3, M4].forEach((Q, i) => { const q = this.mix[i]; if (q > 0.004) { M.sky.lerp(Q.sky, q); M.fog.lerp(Q.fog, q); M.lit.lerp(Q.lit, q); M.shadow.lerp(Q.shadow, q); } }); }; this.off.push(() => { if (env) env.mood = null; });
    const grp = (x, y, z, yaw = 0) => { const G = new THREE.Group(); G.position.copy(this.abs(x, y, z)); G.rotation.y = -yaw / E; this.root.add(G); return G; }; this.grp = grp; this.halls = [[], [], []];
    // ---- what is carved and stands still
    const at = (a, r) => [B.x + Math.cos(a / E) * r, B.y + Math.sin(a / E) * r]; { const L0 = [], L1 = [], P0 = [], fire = []; BAYS.forEach((y, i) => { for (const e of [-1, 1]) { const k = (i + (e > 0 ? 1 : 0)) % 2, q = [e * (K.W1 - 30), y, 300, 90 * e, 2.3]; (k ? L1 : L0).push(q); fire.push([q, k ? [206, 596, 116] : [0, 300, 236], k ? 1 : 1.7]); } }); POSTS.forEach((y) => { for (const e of [-1, 1]) P0.push([e * (K.W1 - 120), y, 0, 90 * e, 1]); }); this.carved('elder0', L0, 0); this.carved('elder1', L1, 0); this.carved('post', P0, 0);
      const P1 = [], S1 = []; for (let i = 0; i < 12; i++) { const a = i * 30 - 75, [x, y] = at(a, B.R - 110); P1.push([x, y, B.z, a + 90 - 180 + 180, 1]); } for (const a of [0, 60, 180, 240]) { const [x, y] = at(a, B.R - 14); S1.push([x, y, B.z + 1130, a + 90, 1]); } this.spouts = S1; this.carved('post', P1, 1); this.carved('spout', S1, 1);
      const P2 = []; for (const e of [-1, 1]) for (const f of [-1, 1]) { P2.push([e * (K.W3 - 220), C.y + f * 2260, C.z, 90 * e, 1.83]); P2.push([f * 1330, C.y + e * (K.W3 - 220), C.z, e > 0 ? 180 : 0, 1.83]); } this.carved('post', P2, 2);
      this.fires = new Fires(this, [...fire.map(([[x, y, z, yaw, s], p, k]) => { const a = -yaw / E, u = p[0] * s, v = p[2] * s; return { p: this.abs(x + u * Math.cos(a) + v * Math.sin(a), y - u * Math.sin(a) + v * Math.cos(a), z + p[1] * s), s: k, h: 0 }; }), ...[-1, 1].flatMap((f) => [[-300, 0], [-100, 60], [110, 10], [310, 50]].map(([u, v]) => ({ p: this.abs(f * K.HEARTH.x + u, C.y0 - 90 - v, C.z + 190), s: 1.9, h: 2 })))]); }
    // ---- the men, on their squares
    const men = [[1, 2], [4, 1], [6, 3], [2, 4], [5, 5], [0, 6], [4, 7], [1, 9], [6, 9]].map(([i, j]) => ({ b: 'a', i, j, yaw: 0, part: 0 })); men.push({ b: 'a', i: CAP.i, j: CAP.j, s: CAP.s, bound: true, yaw: 0, part: 0 });
    for (const [a, r] of [[20, 1980], [80, 2060], [140, 1980], [200, 2020], [262, 2100], [320, 1980]]) { const [x, y] = at(a, r); men.push({ x, y, kind: 'hare', yaw: a + 90, part: 1 }); }
    men.push(...[[6, 1], [5, 3], [7, 5], [5, 6], [6, 8]].map(([i, j]) => ({ b: 'c', i, j, yaw: 90, part: 2 })), ...[[7, 2], [3, 7]].map(([i, j]) => ({ b: 'c', i, j, kind: 'hare', yaw: 90, part: 2 })), ...[[1, 1], [2, 3], [0, 5], [2, 6], [1, 8]].map(([i, j]) => ({ b: 'c', i, j, red: true, yaw: -90, part: 2 })), { b: 'c', i: 4, j: 4, kind: 'king', yaw: 0, part: 2 });
    this.men = new Men(this, { a: A, c: C }, men); this.off.push(() => this.men.off()); this.cap = this.men.M[9]; this.cap.st = 'stay'; this.cap.gt = -1; this.king = this.men.M[this.men.M.length - 1]; this.king.st = 'stay'; this.king.gt = -1; this.men.on = (m) => m.part === this.k && !this.won;
    // ---- the doors of the gate hall, the coin in the strong room, the door to the tombs
    this.door = { H: grp(0, DOORY, 0), t: -1, bits: [], open: this.wall(0, DOORY + 60, 1560, 160, 2000, 0, 4) }; this.door.m = this.piece(K.doors(), this.door.H);
    this.coin = { G: grp(0, 0, 0), t: -1, a: COIN.a0, open: this.wall(0, B.y + B.R - 330, 2100, 420, 1500, 0, 6), ch: [-1, 1].map((e) => { const q = grp(e * 590, B.y + COIN.r, B.z, 0); this.piece(K.chock(), q); return q; }) }; stone('coin').then((Q) => { if (!Q || this.gone) return; const m = (this.coin.m = new THREE.Mesh(Q.all, stoneMat())); this.own.push(m.material); m.scale.setScalar(COIN.s); this.coin.G.add(m); }); this.piece(K.groove(COIN.a0 - 4, COIN.a1 + 4), this.root).position.copy(this.abs(B.x, B.y, B.z)); this.roll(0);
    this.tomb = { t: -1, L: [-1, 1].map((e) => { const q = grp(e * K.TD.w, C.y1 - 30, C.z); this.piece(K.tombLeaf(e), q, -e * K.TD.w); stone('tomb').then((Q) => { if (!Q || this.gone) return; const m = new THREE.Mesh(Q[e < 0 ? 'l' : 'r'], stoneMat()); this.own.push(m.material); m.position.set(-e * K.TD.w / 2, 0, -40); m.rotation.y = Math.PI; q.add(m); }); return { e, q }; }), open: this.wall(0, C.y1 + 40, 1560, 160, 2000, 0, 4) };
    // ---- the two who play
    this.reds = new StoneKing(this, this.abs(-(K.W3 + 420), C.y, C.z + K.AP.y), Math.PI / 2, true); this.ours = new StoneKing(this, this.abs(K.W3 + 420, C.y, C.z + K.AP.y), -Math.PI / 2, false); this.tie = grp(K.W3 + 420, C.y, C.z + K.AP.y, 90); { const Q = K.tie(); this.tieM = [this.piece(Q[0], this.tie), this.piece(Q[1], this.tie, 0, 0, 0, 0, 1, 0.9)]; }
    // ---- the day, from the door behind you as far as it can get
    this.ray = tube(24, [1, 0.88, 0.62], 0.26); this.root.add(this.ray); this.halo = tube(120, [1, 0.82, 0.5], 0.085); this.root.add(this.halo); this.rayTo = DOORY - 30; this.rayY = this.rayTo;
    this.rain = new Rain(this, this.spouts);
    // ---- the steps
    { const c = grp(this.cap.x, this.cap.y, 0); this.capG = c; this.bud({ at: AT[0], on: c, p: V3(0, 560, -300), n: V3(0, 0.12, -1), s: 1.7, stand: this.abs(this.cap.x, this.cap.y - 1500, 90), where: 'on the great guard', then: 'Then shoot the knot on the great guard, and he takes the doors down.', done: () => this.cue('cap') }); }
    this.bud({ at: AT[1], on: this.coin.G, p: V3(-60, -330, 130), n: V3(0, 0.05, 1), s: 1.8, stand: this.abs(0, B.y + 1700, 90), where: 'on the great coin', then: 'Then shoot the knot on the great coin, and it rolls out of the way.', done: () => this.cue('coin') });
    this.bud({ at: AT[2], last: true, on: this.tie, p: V3(650, 560, 760), n: V3(0, 0.1, 1), s: 2, stand: this.abs(K.W3 - 1900, C.y - 640, 90), where: 'on the stone king\u2019s hand', then: 'Then shoot the knot that ties the stone king\u2019s hand.', done: () => this.cue('end') }); this.after = 'The way down is open.';
  }
  // a carved thing in many places: [x, y, z, which way it looks, how big], in the hall h
  carved(name, L, h) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V3(0, 1, 0), H = new THREE.Group(); this.root.add(H); this.halls[h].push(H); stone(name).then((Q) => { if (!Q || this.gone) return; const mat = stoneMat(); this.own.push(mat); const M = new THREE.InstancedMesh(Q.all, mat, L.length); L.forEach(([x, y, z, yaw, s], i) => { M.setMatrixAt(i, m4.compose(this.abs(x, y, z), q.setFromAxisAngle(up, -yaw / E), V3(s, s, s))); }); M.instanceMatrix.needsUpdate = true; M.computeBoundingSphere(); H.add(M); }); }
  // ---- where people are: 0 the gate hall, 1 the strong room, 2 the board
  place(p) { const y = this.loc(p)[1]; return Math.max(0, part(0, y) - 1); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  spawnD() { return 2500; }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.abs(0, w ? 7600 : -2400, 90); return this.abs(...[[0, -10600], [0, 200], [-400, 10000]][k], 90); }
  holdOpen() { return this.won && this.tomb.t < 1.6 ? 'The portal home opens when the door to the tombs does.' : ''; }
  behind() { return this.place(this.g.player.pos) < this.k; }
  mark() { if (this.behind()) { const w = this.place(this.g.player.pos); return { pos: this.abs(0, w ? B.y + B.R - 60 : A.y1, w ? B.z + 900 : 1200), at: this.abs(0, w ? 7600 : -2400, 90), text: w ? 'On to the King\u2019s Table' : 'Through the doors' }; } return this.budMark(); }
  panel() { if (this.behind()) { const w = this.place(this.g.player.pos); return { title: 'GOAL', text: w ? 'Go on to the King\u2019s Table' : 'Go on to the strong room', prog: '', frac: 0, how: w ? 'The great coin has rolled out of the way.' : 'The doors are down.' }; } return this.budPanel(); }
  roomy(x, y) { if (this.k === 1) { return Math.hypot(x - B.x, y - B.y) < 2850; } return true; }

  // ================================================================ the horde
  // in the strong room a good many of them dig themselves out of the gold; in the hall of the board they come over the rail of the galleries
  spawnAt(fly) {
    if (fly) return null; const Ps = this.players(); if (this.k === 1 && Math.random() < 0.45) { const L = HILL.map((q, i) => [q, i]).filter(([q]) => Ps.every((p) => { const [x, y] = this.loc(p); return Math.hypot(x - q[0], y - q[1]) > 1300; })); if (!L.length) return null; const [q, i] = L[Math.floor(Math.random() * L.length)], a = rnd(0, 6.283), r = rnd(0, 420); this.pend = { dig: i }; const x = q[0] + (B.x - q[0]) * 0.24 + Math.cos(a) * r, y = q[1] + (B.y - q[1]) * 0.24 + Math.sin(a) * r; return this.w(x, y, 0); }
    if (this.k === 2 && Math.random() < 0.34) { const f = Math.random() < 0.5 ? -1 : 1, e = Math.random() < 0.5 ? -1 : 1; this.pend = { rail: e }; return this.abs(f * rnd(2000, 4200), C.y + e * (K.W3 - 260), C.z); } return null;
  }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.ai === 'Flyer' || E.anchored || E.isBoss) return;
    if (b.dig !== undefined) { E.emerge = 0; E.launch(V3(rnd(-240, 240), rnd(420, 640), rnd(-240, 240))); this.cue('dig', [Math.round(E.pos.x - this.A.c[0]), Math.round(E.pos.z - this.A.c[1])]); return; }
    if (E.radius > 130) return; E.emerge = 0; E.pos.y = this.abs(0, 0, C.z + K.GAL.z + 230).y + E.half; E.launch(V3(rnd(-160, 160), rnd(120, 300), -b.rail * rnd(620, 1000)));
  }
  lootAt() {}
  cxTick() { if (this.every('in', 2.6)) this.burst(this.size(9), this.players()[0] || this.abs(0, C.y, C.z), { rate: 14, emerge: 0.5, where: () => this.g.pickSpawn(false), each: (E) => { E.frenzyT = 5; } }); }

  // ================================================================ what everyone is told
  struck(T, dir, at, dmg) { if (T.man !== undefined) this.men.hit(T, at, dmg); else super.struck(T, dir, at, dmg); }
  broke(T, dir) { if (T.man !== undefined) this.men.broke(T, dir); else super.broke(T, dir); }
  changed(T, old, arg, live) { if (T.man === undefined) super.changed(T, old, arg, live); }
  extra() { return [this.tomb.t >= 0 ? 3 : this.k, this.men.state()]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; this.men.put(a[1]); if (a[0] > 0) this.doorsDown(false); if (a[0] > 1) this.rolled(false); if (a[0] > 2) this.finish(false); this.k = Math.max(this.k, Math.min(2, a[0] | 0)); }
  cued(kind, a) {
    if (kind === 'man') { this.men.told(a); return; } if (kind === 'king') { this.reds.point(this.abs(+a[1] || 0, +a[2] || 0, C.z + 300), 1.0); this.loud('S_KingMove', this.reds.G.position, 0.8, 1); return; }
    if (kind === 'dig') { const p = this.w(+a[0] || 0, +a[1] || 0, 30); if (this.g.player.pos.distanceTo(p) < 6000) { this.chips(p, 9, GOLDC, 620, 26); this.loud('S_Coins', p, 0.7, rnd(0.9, 1.15)); } return; }
    if (kind === 'cap') { this.doorsDown(true); if (this.host) this.reached(''); return; } if (kind === 'coin') { this.rolled(true); if (this.host) this.reached(''); return; }
    if (kind === 'end') { this.won = true; this.wonT = this.t; this.finish(true); if (this.host) this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); return; }
    super.cued(kind, a);
  }
  // the great guard is loose: down the hall, through the doors, and on into the middle of the strong room
  doorsDown(live) {
    const m = this.cap; if (m.gt >= 0) return; this.k = Math.max(this.k, 1); m.free = true; if (m.roots) m.roots.visible = false; if (m.open) { m.open(); m.open = null; } m.gt = live ? 0 : 99; m.y0 = m.y; m.hit = new Set(); m.fx = m.x; m.fy = m.y; m.dx = 0; m.dy = 1; m.s0 = 0; if (!live) { this.smashed(false); this.men.mov(m, B.x, B.y, B.z); this.men.settle(m); return; }
    const p = m.H.position; this.loud('S_Crumble', p, 1.1, 1.1); this.loud('S_ManGo', p, 1.5, 0.7); this.g.shakeAt(p, 1400); for (let i = 0; i < 16; i++) this.chips(p.clone().add(V3(rnd(-330, 330), rnd(60, 700), rnd(-330, 330))), 3, [[0.42, 0.27, 0.19], [0.33, 0.21, 0.15], [0.36, 0.24, 0.52]], 620, 44);
  }
  smashed(live) {
    const D = this.door, g = this.g; if (D.t >= 0) return; D.t = live ? 0 : 99; D.m.visible = false; D.open(); this.rayTo = B.y + COIN.r - 90; if (!live) return; const at = this.abs(0, DOORY, 700); this.loud('S_DoorsDown', at, 1.8, 1); this.loud('S_Explosion', at, 0.9, 0.6); g.shakeAt(at, 3200);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { const [x, z] = K.doorAt(c, r), m = this.piece(K.doorBit(c, r), D.H, x, 0, z), k = c * 4 + r; D.bits.push({ m, v: V3(x * 1.1 + rnd(-160, 160), rnd(120, 620) + (r < 2 ? 120 : 0), rnd(900, 2100)), w: V3(rnd(-5, 5), rnd(-4, 4), rnd(-5, 5)), z: 70 + 50 * wv(k), t: 0, down: 0 }); }
    for (let i = 0; i < 16; i++) g.fx.dust(at.clone().add(V3(rnd(-700, 700), rnd(-640, 600), rnd(-60, 400))), DUST, rnd(180, 340)); for (let i = 0; i < 10; i++) this.chips(at.clone().add(V3(rnd(-600, 600), rnd(-500, 600), 0)), 5, OAKC, 1100, 46);
  }
  // the coin rolls off along the wall
  rolled(live) { const Q = this.coin; if (Q.t >= 0) return; this.k = Math.max(this.k, 2); Q.t = live ? 0 : 99; Q.hit = new Set(); Q.open(); this.rayTo = C.y1 - 60; if (!live) { this.roll(1); this.coinStop(); return; } const p = Q.G.position; this.loud('S_CoinRoll', p, 1.7, 1); this.loud('S_ManStop', p, 1.2, 0.7); this.g.shakeAt(p, 1500); for (let i = 0; i < 14; i++) this.chips(p.clone().add(V3(rnd(-700, 700), rnd(-900, 200), -120)), 3, i % 2 ? GOLDC : [[0.42, 0.27, 0.19], [0.36, 0.24, 0.52]], 620, 40); }
  roll(k) { const Q = this.coin, u = COIN.a0 + (COIN.a1 - COIN.a0) * k, R1 = 800 * COIN.s; Q.a = u; Q.G.position.copy(this.abs(B.x + Math.cos(u / E) * COIN.r, B.y + Math.sin(u / E) * COIN.r, B.z + COIN.z)); Q.G.rotation.set(0, -(u + 90) / E, (u - COIN.a0) / E * COIN.r / R1, 'YXZ'); }
  coinStop() { const u = COIN.a1, x = B.x + Math.cos(u / E) * COIN.r, y = B.y + Math.sin(u / E) * COIN.r; this.wall(x, y, 1700, 300, 1700, u - 90, 7); }
  // the stone king's way out: over the floor, down the stair behind the last door, and in under the arch at its foot, where he waits against the light
  kingZ(y) { return C.z - clamp((y - C.y1 - 191) * 0.69, 0, 740); }
  // his hand is loose
  finish(live) {
    if (this.tomb.t >= 0 || this.fin) return; this.fin = { t: live ? 0 : 99 }; this.tieM.forEach((m) => { m.visible = false; }); this.ours.free = true; this.ours.lit = 1; this.rayTo = C.y1 - 60; const Kg = this.king; if (Kg.open) { Kg.open(); Kg.open = null; }
    if (!live) { this.men.M.forEach((m) => { if (m.red) { m.st = 'gone'; m.H.visible = false; m.D.enabled = m.D2.enabled = false; } }); this.reds.dead = 9; this.men.mov(Kg, 0, C.y1 + 1330, this.kingZ(C.y1 + 1330)); this.tomb.t = 99; this.rayTo = C.y1 + 1560; this.tomb.open(); return; }
    const p = this.tie.localToWorld(V3(650, 620, 640)); this.loud('S_Crumble', p, 1.4, 0.9); this.loud('S_KingMove', this.ours.G.position, 1.3, 0.9); this.g.shakeAt(p, 1600); for (let i = 0; i < 20; i++) this.chips(this.tie.localToWorld(V3(650 + rnd(-300, 300), rnd(60, 1100), rnd(300, 800))), 4, [[0.42, 0.27, 0.19], [0.33, 0.21, 0.15], [0.36, 0.24, 0.52]], 760, 50);
  }

  // ================================================================ the host
  run(dt) { this.men.run(dt, this.k === 2 && !this.won && this.players().some((p) => this.place(p) === 2) ? (this.cx ? 2.6 : 4.4) : 0); }

  // ================================================================ everyone
  frame(dt) {
    const g = this.g, w = this.place(g.player.pos), y = this.loc(g.player.pos)[1], c = Math.min(1, dt * 1.3), D = this.door, Q = this.coin, m = this.cap, op = [true, D.t >= 0, Q.t >= 0], see = (h) => op[h] && Math.abs(h - w) < 2 && (h === w || h < 2 || w > 0); this.halls.forEach((L, h) => L.forEach((q) => { q.visible = see(h); }));
    const end = this.fin ? clamp((this.fin.t - 1.2) / 2.5, 0, 1) : 0, want = [w === 0 ? 1 : 0, w === 1 ? 1 : 0, w === 2 ? 1 - end : 0, w === 2 ? end : 0]; for (let i = 0; i < 4; i++) this.mix[i] += (want[i] - this.mix[i]) * c;
    if (this.sayT > 0 && this.on && (this.sayT -= dt) <= 0 && g.tip) g.tip('stoneMen', 'Shoot a stone guard and he slides away from you, over whatever is in his way.'); if (this.k === 1 && w === 1 && !this.said1) { this.said1 = true; if (g.tip) g.tip('stoneHares', 'Shoot a stone hare and it leaps onto the thickest of the horde.'); } if (this.k === 2 && w === 2 && !this.said2) { this.said2 = true; if (g.tip) g.tip('stoneReds', 'The red guards slide at you along your row. The floor shows it first.'); }
    this.men.frame(dt, (q) => see(q === m && m.gt >= 0 ? Math.min(w, 1) : q.part)); this.reds.show(see(2)); this.ours.show(see(2)); this.reds.tick(dt); this.ours.tick(dt); this.tie.visible = see(2); Q.G.visible = see(1) || w === 2; for (const q of Q.ch) q.visible = Q.t < 0.6; this.fires.frame(dt, see); this.rain.frame(dt, see(1));
    // the great guard on his way
    if (m.gt >= 0 && m.gt < 90) {
      m.gt += dt; const end_ = B.y - m.y0, s = Math.min(end_, m.gt < 0.5 ? 2600 * m.gt * m.gt : 650 + (m.gt - 0.5) * 2600), was = m.s0, yy = m.y0 + s; this.men.mov(m, m.x, yy, this.gh(0, yy)); if (this.host) this.men.over(m, was, s); m.s0 = s; const p = m.H.position; if (D.t < 0 && yy > DOORY - 330) this.smashed(true); for (let i = 0; i < 2; i++) if (Math.random() < dt * 22) g.fx.dust(p.clone().add(V3((i ? 1 : -1) * 290, 26, -260)), DUST, 130);
      if (Math.floor(s / 700) !== Math.floor(was / 700)) { this.loud('S_ManGo', p, 1.1, 0.72); g.shakeAt(p, 700); } if (s >= end_) { m.gt = 99; m.i = -9; m.j = -9; this.men.settle(m); if (this.host) this.men.clear(m); this.loud('S_ManStop', p, 1.5, 0.7); g.shakeAt(p, 1600); m.knock = 1.4; for (let i = 0; i < 14; i++) g.fx.dust(p.clone().add(V3(rnd(-420, 420), 20, rnd(-420, 420))), DUST, 300); }
    } if (m.gt < 0 && this.budNow && this.budNow.lit && this.buds[0] === this.budNow) m.jolt = Math.max(m.jolt, 0.18);
    // what is left of the doors
    if (D.t >= 0 && D.bits.length) { D.t += dt; for (const q of D.bits) { q.t += dt; if (!q.down) { q.v.y -= 1900 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt; const z = this.gh(q.m.position.x, DOORY + q.m.position.z) + q.z; if (q.m.position.y < z) { q.m.position.y = z; if (q.v.y < -500 && !q.b) { q.b = 1; q.v.y *= -0.28; q.v.x *= 0.5; q.v.z *= 0.5; q.w.multiplyScalar(0.4); } else q.down = q.t; if (q.b === 1) { q.b = 2; const p = q.m.getWorldPosition(V3()); g.fx.dust(p, DUST, 240); this.loud('S_WoodDrop', p, 0.6, rnd(0.8, 1.2)); } } } else if (q.t > q.down + 1.6) { const k = clamp((q.t - q.down - 1.6) / 1.2, 0, 1); q.m.position.y -= dt * 90; if (k >= 1) { q.gone = true; q.m.removeFromParent(); } } } if (D.bits.some((q) => q.gone)) D.bits = D.bits.filter((q) => !q.gone); }
    // the coin
    if (Q.t >= 0 && Q.t < 90) {
      Q.t += dt; const t = Q.t - 0.55, k = t <= 0 ? 0 : clamp(t / COIN.T, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), a0 = Q.a; for (const q of Q.ch) q.position.y = this.abs(0, 0, B.z).y - 260 * ease(clamp(Q.t / 0.45, 0, 1)); this.roll(e); if (t > 0 && k < 1) { const p = Q.G.position.clone(); p.y = this.abs(0, 0, B.z).y + 20; if (Math.random() < dt * 40) g.fx.dust(p, DUST, 200); if (Math.random() < dt * 30) g.fx.sparks(p, V3(rnd(-1, 1), 1, rnd(-1, 1)), [1, 0.8, 0.4], 4); if (Math.floor(Q.t * 5) !== Math.floor((Q.t - dt) * 5)) g.shakeAt(p, 420);
        if (this.host) for (const E1 of g.enemies) { if (E1.dead || E1.isBoss || Q.hit.has(E1)) continue; const [x, yy] = this.loc(E1.pos), r = Math.hypot(x - B.x, yy - B.y), an = (Math.atan2(yy - B.y, x - B.x) * E + 360) % 360; if (Math.abs(r - COIN.r) < 150 + E1.radius && an > a0 - 9 && an < Q.a + 12) { Q.hit.add(E1); this.smash(E1, 4, V3(-Math.sin(an / E), 0.5, Math.cos(an / E))); } } }
      if (k >= 1) { Q.t = 99; this.coinStop(); this.loud('S_ManStop', Q.G.position, 1.4, 0.66); g.shakeAt(Q.G.position, 1300); }
    }
    // the end of the game
    if (this.fin && this.fin.t < 90) {
      const F = this.fin, t0 = F.t; F.t += dt; const past = (t) => t0 < t && F.t >= t, Kg = this.king; if (past(0.7)) { this.ours.point(this.abs(0, C.y + 1200, C.z + 300), 3.2); this.loud('S_KingMove', this.ours.G.position, 1.2, 1); }
      if (past(1.3)) { Kg.gt = 0; Kg.y0 = Kg.y; this.loud('S_ManGo', Kg.H.position, 1.2, 0.9); } if (Kg.gt >= 0 && Kg.st !== 'gone') { Kg.gt += dt; const L = C.y1 + 1330 - Kg.y0, s = Math.min(L, Kg.gt < 0.6 ? 900 * Kg.gt * Kg.gt : 324 + (Kg.gt - 0.6) * 1300), yy = Kg.y0 + s, on = s < L; this.men.mov(Kg, 0, yy, this.kingZ(yy)); Kg.st = 'stay'; if (on && Math.random() < dt * 30) g.fx.dust(Kg.H.position.clone().add(V3(rnd(-200, 200), 20, -200)), DUST, 150); if (this.host) this.each(Kg.H.position, 330, (E1) => { if (!E1.isBoss && !E1.kg) { E1.kg = 1; this.smash(E1, 1.5, V3(0, 0.5, 1)); } }); if (!on) { Kg.gt = -2; this.loud('S_ManStop', Kg.H.position, 0.8, 0.8); } }
      if (past(3.4)) this.rayTo = C.y1 + 1560; if (past(2.1)) { this.tomb.t = 0; this.tomb.open(); this.loud('S_TombDoor', this.abs(0, C.y1, C.z + 700), 1.5, 1); } if (past(2.6)) { this.reds.dead = 0.01; this.loud('S_Crumble', this.reds.G.position, 1.4, 0.7); } this.men.M.filter((q) => q.red).forEach((q, i) => { if (past(2.7 + i * 0.24)) this.men.crumble(q); }); if (F.t > 9) F.t = 99;
    }
    { const T = this.tomb; if (T.t >= 0) { T.t = Math.min(99, T.t + dt); const k = ease(clamp(T.t / 1.9, 0, 1)); for (const { e, q } of T.L) q.rotation.y = e * k * 1.42; if (T.t < 2 && Math.random() < dt * 30) g.fx.dust(this.abs(rnd(-700, 700), C.y1 - 40, C.z + 30), DUST, 150); } }
    // the day: how far it gets, and what it falls on
    { this.rayY += (this.rayTo - this.rayY) * Math.min(1, dt * 1.6); const y0 = -16430, za = 1880, sl = -0.0672, p0 = this.abs(0, y0, za), y1 = this.rayY, z1 = za + (y1 - y0) * sl, p1 = this.abs(0, y1, z1), L = p0.distanceTo(p1); for (const [q, r] of [[this.ray, 24], [this.halo, 110]]) { q.position.copy(p0); q.lookAt(p1); q.scale.set(r, r, L); q.material.uniforms.l.value = L; q.material.uniforms.t.value = this.t; } if (Math.random() < 0.9) g.fx.glowAt(p1.clone().add(V3(0, 0, -30)), [1, 0.86, 0.55], 270 + 30 * Math.sin(this.t * 3), 0.1); }
    void y; void TOP;
  }
}

// ---------------------------------------------------------------- fires that burn all the time, in bowls and on hearths: a few solid tongues to each
class Fires {
  constructor(Ru, L) { this.R = Ru; this.L = L; const p = K.tongue(), N = L.length * 5; this.m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(p[0], p[1])], Ru.mat(1), N); this.m.frustumCulled = false; this.m.userData.noShadow = true; this.m.count = 0; Ru.root.add(this.m); this.M4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.sn = 0; }
  frame(dt, see) {
    const g = this.R.g, t = this.R.t, P = g.player.pos; let n = 0; this.L.forEach((F, k) => { if (!see(F.h)) return; for (let i = 0; i < 5; i++) { const s = k * 7 + i, a = i / 5 * 6.283 + k, r = i ? 34 * F.s : 0, f = 0.78 + 0.22 * Math.sin(t * (7 + wv(s) * 5) + s) + 0.12 * Math.sin(t * 17 + s * 2), h = F.s * (i ? 0.72 : 1.05) * f; this.M4.compose(V3(F.p.x + Math.cos(a) * r, F.p.y - 8, F.p.z + Math.sin(a) * r), this.q.setFromEuler(this.e.set(0.16 * Math.sin(t * 4 + s), a, 0.16 * Math.cos(t * 3.3 + s * 1.3))), V3(F.s * (i ? 0.8 : 1), h, F.s * (i ? 0.8 : 1))); this.m.setMatrixAt(n++, this.M4); } if (P.distanceTo(F.p) < 3600 && Math.random() < dt * 1.6) g.fx.add({ pos: F.p.clone().add(V3(rnd(-40, 40), 120 * F.s, rnd(-40, 40))), vel: V3(rnd(-30, 30), rnd(160, 300), rnd(-30, 30)), gravity: 0, drag: 0.4, life: rnd(0.8, 1.6), size0: 12, size1: 3, c0: [1, 0.7, 0.3, 1], c1: [1, 0.35, 0.1, 0], tex: 'FX_Glow', add: true }); }); this.m.count = n; this.m.instanceMatrix.needsUpdate = true;
    if ((this.sn -= dt) <= 0) { this.sn = rnd(1.1, 2.2); let b = null, bd = 2600; for (const F of this.L) if (see(F.h)) { const d = P.distanceTo(F.p); if (d < bd) { bd = d; b = F; } } if (b) this.R.loud('S_FireCrackle', b.p, 0.5, rnd(0.9, 1.15)); }
  }
}
// ---------------------------------------------------------------- the coins that run out of the mouths in the strong room's wall
class Rain {
  constructor(Ru, S) { this.R = Ru; const p = K.oneCoin(); this.N = 26; this.S = S.map(([x, y, z, yaw]) => { const a = -yaw / E; return { p: Ru.abs(x, y, z), f: V3(Math.sin(a), 0, Math.cos(a)), r: V3(Math.cos(a), 0, -Math.sin(a)) }; }); this.m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(p[0], p[1])], Ru.mat(0), this.N * S.length); this.m.frustumCulled = false; this.m.userData.noShadow = true; Ru.root.add(this.m); this.M4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.sn = 0; }
  frame(dt, on) {
    this.m.visible = on; if (!on) return; const t = this.R.t; let n = 0; this.S.forEach((S, k) => { for (let i = 0; i < this.N; i++) { const s = k * 50 + i, T = 1.05, u = ((t / T + i / this.N + wv(s) * 0.02) % 1) * T, side = (wv(s * 3) - 0.5) * 250, v0 = 300 + 60 * wv(s * 5), d = u < 0.2 ? 330 + u / 0.2 * 170 : 500 + (u - 0.2) * v0, z = u < 0.2 ? -262 + 14 * wv(s) : -262 - 0.5 * 1500 * (u - 0.2) ** 2; this.M4.compose(V3(S.p.x + S.f.x * d + S.r.x * side, S.p.y + z, S.p.z + S.f.z * d + S.r.z * side), this.q.setFromEuler(this.e.set(u * 9 + s, s, u * 7 * (wv(s) - 0.5))), ONE1); this.m.setMatrixAt(n++, this.M4); } }); this.m.instanceMatrix.needsUpdate = true;
    if ((this.sn -= dt) <= 0) { this.sn = rnd(0.28, 0.5); let b = null, bd = 2800; for (const S of this.S) { const d = this.R.g.player.pos.distanceTo(S.p); if (d < bd) { bd = d; b = S; } } if (b) this.R.loud('S_Coins', b.p.clone().addScaledVector(b.f, 700).setY(b.p.y - 700), 0.34, rnd(0.85, 1.25)); }
  }
}
const ONE1 = new THREE.Vector3(1, 1, 1); void V; void R; void lerp; void sst; void SQ; void IV;
addRules({ hold: { rule: OldHold, name: 'The Old Hold', line: 'Shoot the stone men and they move. Clear the horde, then shoot the knot.', goal: null, piece: ['The King\u2019s Table', 'The red king plays faster now.', '%'] } });
