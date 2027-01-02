// (NOTES 569) The Red Road: what happens there. The goblins ride boars, and everything of theirs is made of sticks. A pen by the road is full of boars: shoot its padlock, get on one, and ride it through
// the wall of stakes. On the bridge stands their war wagon: shoot the padlock on its harness and its team bolts, wagon and all, over the edge. In the yard where they hold their races is the big pen: the
// whole herd comes out of it, and whoever rides has it behind him. Three times into the dwarves' gate, and the gate is open.
import { G as U } from './render.js';
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Boars, RUN } from './boars.js';
import { Lock } from './locks.js';
import * as B from './props_gob.js';
import * as D from './props_dwarf.js';
import { flames } from './village_camp.js';
import { STAKES, WAGON, PEN, YARD, GATE, FALLS, RAILS, TOWERS, FIRES, POTS, RIM0, RIM1, BW, RIVER, WAY, RUN_, edge, land } from './ch6_red.js';

const DG = 57.2958, AT = [0.32, 0.64, 0.94], WOOD = [[0.54, 0.38, 0.25], [0.44, 0.30, 0.20], [0.80, 0.68, 0.48]], CLOTH = [[0.72, 0.24, 0.18], [0.90, 0.82, 0.64], [0.22, 0.50, 0.47]], ROCK = [[0.70, 0.62, 0.52], [0.58, 0.50, 0.42], [0.42, 0.36, 0.33]];
const turnAt = (x, y, a, u, v) => { const c = Math.cos(a / DG), s = Math.sin(a / DG); return [x + u * c - v * s, y + u * s + v * c]; }, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
// where along the herd's way the gate is
const RUNWAY = (() => { const L = RUN_; let g = 0, bd = 1e9; for (let s = 0; s < L.L; s += 40) { const q = L.at(s), d = Math.hypot(q[0], q[1] - 10080); if (d < bd) { bd = d; g = s; } } return { L, gate: g }; })();
const HERD = 14, WG = { a: 1150, edge: BW + 40 };

export class RedRoad extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.go1 = 0; this.leg = 0; this.rams = 0; this.ramT = -9; this.flung = []; this.spare = new Map(); this.towers = new Set();
    // ---- what can be ridden down
    this.falls = FALLS.map(([p, x, y, a, s, r, h], i) => ({ i, key: p()[0], x, y, a, r, h, on: true, kind: h > 170 && r > 150 ? 'tent' : 'junk', open: this.block(x, y, r * 0.66, r * 0.66, h) }));
    RAILS.forEach(([x, y, a, L, k]) => this.falls.push({ i: this.falls.length, key: B.fence(L, k)[0], x, y, a, r: 60, L, h: 170, on: true, kind: 'rail', open: this.wall(x, y, L, 34, 190, a, 2) }));
    this.off.push(() => { for (const f of this.back || []) f(); });
    { const was = U.mist.value.clone(); U.mist.value.set(-60, 900, 1700, 1.25); this.off.push(() => U.mist.value.copy(was)); }      // (NOTES 613) the same haze over the ground, but it goes on thickening a long way down: on the walls of the gorge it began with a line
    // ---- the wall of stakes: seven lengths of it, three of them give
    this.stk = Array.from({ length: 7 }, (_, i) => { const G = this.group((i - 3) * 552, STAKES.y + 30 * Math.sin(i * 2), 0, 4 * (wv(i) - 0.5)); G.position.y = this.gh((i - 3) * 552, STAKES.y) - 8; this.piece(B.stakes(560, i), G); return { G, x: (i - 3) * 552 }; }); this.stumps = [2, 3, 4].map((i) => { const S = this.stk[i], m = this.piece(B.stumps(560, i), this.root); m.position.copy(S.G.position); m.visible = false; return m; });
    this.w0 = [this.wall(-1520, STAKES.y, 1200, 110, 900, 0, 4), this.wall(1520, STAKES.y, 1200, 110, 900, 0, 4)]; this.w1 = this.wall(0, STAKES.y, 1860, 110, 900, 0, 6);
    // ---- the pens' gates: two leaves, and a padlock where they meet
    this.pens = PEN.map(([x, y, w, d, a]) => { const [px, py] = turnAt(x, y, a, 0, -d), G = this.group(px, py, 0, a); G.position.y = this.gh(px, py); const L = [-1, 1].map((e) => { const Q = new THREE.Group(); Q.position.set(e * 214, 0, 0); G.add(Q); this.piece(B.penLeaf(-e, e > 0 ? 1 : 0), Q); return { Q, e }; }); void w; return { G, L, x: px, y: py, a, t: -1, open: this.wall(px, py, 440, 50, 260, a, 3) }; });
    // ---- the wagon, its wheels, its harness, and what stands to either side of it
    { const G = (this.wag = this.group(WAGON.x, WAGON.y, 0, 0)); G.position.y = this.gh(WAGON.x, WAGON.y); this.wagB = new THREE.Group(); G.add(this.wagB); this.piece(B.wagon(), this.wagB); this.wheels = B.AXLES.flatMap(([x, r], k) => [-1, 1].map((e) => { const Q = new THREE.Group(); Q.position.set(x, r, e * B.WW); this.wagB.add(Q); this.piece(B.wagonWheel(k), Q); return { Q, r }; })); this.wagT = -1;
      this.side = [[-1130, 90, 5], [1140, 150, 6]].map(([x, dy, k]) => { const q = this.piece(B.stakes(560, k), this.root); q.position.copy(this.w(x, WAGON.y + dy, -6)); return { q, x, y: WAGON.y + dy }; }); this.w2 = this.wall(0, WAGON.y, 2 * BW + 60, 560, 1000, 0, 10);
      const [px, py] = [BW - 20, (RIM0 + RIM1) / 2 + 1.5 * 1025]; this.par = this.piece(D.parapet(880, 6), this.root); this.par.position.copy(this.abs(px, py, 0)); this.par.rotation.y = -Math.PI / 2; this.parS = this.solid(px, py, 55, 512, 200, -60); }
    // ---- the dwarves' gate
    this.leaves = [-1, 1].map((e) => { const Q = new THREE.Group(); Q.position.copy(this.abs(e * 950, GATE.y + 400, 0)); this.root.add(Q); this.piece(D.gateLeaf(-e), Q); return { Q, e, a: 0, v: 0, to: 0 }; }); this.patch = [[-420, 620, 0, 6], [380, 980, 1, -9], [30, 330, 2, 4]].map(([x, z, k, r]) => { const q = this.piece(B.stakes(560, 7 + k), this.root); q.position.copy(this.abs(x, GATE.y + 330, z)); q.rotation.set(0, 0, (90 + r) / DG); q.scale.setScalar(k === 2 ? 1.5 : 1.25); return q; }); this.w3 = this.wall(0, GATE.y + 400, 1960, 120, 2100, 0, 6);
    // ---- the boars
    this.boars = new Boars(this, { n: 24, wild: 3, ram: (Q, at, v) => this.ram(Q, at, v), inPen: (Q, x, y) => { const P = PEN[Q.pen || 0], [u, v] = turnAt(0, 0, -P[4], x - P[0], y - P[1]); return Math.abs(u) < P[2] - 90 && Math.abs(v) < P[3] - 90; }, bumps: () => (this.k === 2 ? [[YARD[0], YARD[1], 420], [-1900, 9450, 420], [1900, 9450, 420]] : []) }); this.off.push(() => this.boars.off());
    if (this.host) { for (let i = 0; i < 5; i++) { const [x, y] = turnAt(PEN[0][0], PEN[0][1], PEN[0][4], -360 + i * 180, 90 * (i % 2 ? 1 : -1.4)), Q = this.boars.put('pen', x, y, i * 1.3); if (Q) Q.pen = 0; } for (let i = 0; i < 4; i++) this.boars.put('team', ...this.teamAt(i), Math.PI / 2); }
    // ---- the steps
    const pen = (i) => { const P = this.pens[i], n = V3(Math.sin(P.a / DG), 0, -Math.cos(P.a / DG)), at = this.w(P.x, P.y, 176).addScaledVector(n, 34); return { as: Lock, p: at, n, s: 1.75, chains: 4, stand: this.w(P.x + n.x * 900, P.y + n.z * 900, 90) }; };
    this.bud({ at: AT[0], ...pen(0), where: 'on the boar pen', then: 'Then shoot the padlock on the boar pen.', done: () => this.cue('pen', 0) });
    this.bud({ at: AT[1], as: Lock, p: this.w(560, WAGON.y - 344, 250), n: V3(0, 0, -1), s: 2.0, chains: 5, stand: this.w(560, WAGON.y - 1300, 90), ready: () => this.k >= 1, where: 'on the war wagon', then: 'Then shoot the padlock on the war wagon.', done: () => this.cue('wagon') });
    this.bud({ at: AT[2], last: true, ...pen(1), s: 2.0, where: 'on the big boar pen', then: 'Then shoot the padlock on the big boar pen.', done: () => this.cue('herd') }); this.after = '';
  }
  teamAt(i) { return [WAGON.x + 900 + (i >> 1) * 260, WAGON.y + (i % 2 ? 78 : -78)]; }

  // ================================================================ where people are: 0 the canyon, 1 the bridge, 2 the yard
  part(y) { return y < STAKES.y ? 0 : y < WAGON.y + 200 ? 1 : 2; }
  place(p) { return this.part(this.loc(p)[1]); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed() || this.leg === 1; }
  endReady() { return this.k === 2 && this.players().some((p) => this.loc(p)[1] > 2900); }
  spawnD() { return 2300; }
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (this.leg === 1) return this.w(0, STAKES.y - 300, 90); if (w < k) return this.w(0, [STAKES.y + 300, WAGON.y + 500][w], 90); return this.w(...[[-300, -8600], [0, -2600], [900, 5000]][k], 90); }
  holdOpen() { return this.won && this.t - this.wonT < 4 ? 'The portal home opens in a moment.' : ''; }
  behind() { return this.leg !== 1 && this.place(this.g.player.pos) < this.k; }
  mark() {
    const g = this.g, P = g.player, me = this.boars.mine; if (this.leg === 1 && !me) { const b = this.boars.nearest(P.pos); if (b) return { pos: b.p.clone().add(V3(0, 240, 0)), at: b.p, text: 'Ride a boar' }; }
    if (this.leg === 1) return { pos: this.w(0, STAKES.y, 520), at: this.w(0, STAKES.y - 400, 90), text: 'Ride through' };
    if (this.leg === 3 && !this.won) { if (me) return { pos: this.w(0, GATE.y + 400, 900), at: this.w(0, GATE.y, 90), text: 'Ram the gate' }; const b = this.boars.nearest(P.pos); if (b && b.p.distanceTo(P.pos) < 3200) return { pos: b.p.clone().add(V3(0, 240, 0)), at: b.p, text: 'Ride a boar' }; return { pos: this.w(0, GATE.y + 400, 900), at: this.w(0, GATE.y, 90), text: 'Gate' }; }
    if (this.behind()) { const w = this.place(P.pos); return { pos: this.w(0, [STAKES.y, WAGON.y][w], 420), at: this.w(0, [STAKES.y, WAGON.y][w] + 500, 90), text: w ? 'Cross the bridge' : 'Go through' }; } return this.budMark();
  }
  panel() {
    if (this.leg === 1) return { title: 'GOAL', text: 'Ride a boar through the wall', prog: '', frac: 0, how: this.boars.mine ? 'Shift makes it charge.' : 'Get on with F.' };
    if (this.leg === 3) return { title: 'GOAL', text: this.won ? 'The gate is open' : 'Ram the gate with the herd', prog: `${Math.min(3, this.rams)}/3`, frac: this.rams / 3, how: this.won ? '' : 'The herd follows whoever rides a boar.' };
    if (this.behind()) return { title: 'GOAL', text: this.k === 1 ? 'Go on to the bridge' : 'Cross the bridge', prog: '', frac: 0, how: '' };
    const P = this.budPanel(); if (P && P.text === 'Kill all enemies' && this.t - this.go1 < 34) P.how = ['Shoot a rider off his boar and you can ride it.', 'Riding into tents and fences breaks them. Fewer enemies come out.', 'Riding into tents and fences breaks them. Fewer enemies come out.'][this.k]; return P;
  }
  boarsOk() { let n = 0; for (const E of this.g.enemies) if (!E.dead && E.mount) n++; return n < 4 + (this.D.more || 0) && this.g.enemies.length < 170; }

  // ================================================================ the horde: some of it comes out of the tents that still stand
  spawnAt(fly) {
    if (fly || this.won || Math.random() > 0.42) return null; const Ps = this.players(), p = Ps[Math.floor(Math.random() * Ps.length)]; if (!p) return null; const [px, py] = this.loc(p), k = this.part(py), L = this.falls.filter((f) => f.on && f.kind === 'tent' && this.part(f.y) === k && k === Math.min(2, this.k)).filter((f) => { const d = Math.hypot(f.x - px, f.y - py); return d > 700 && d < 3000; }); if (!L.length) return null;
    const f = L[Math.floor(Math.random() * L.length)], [x, y] = turnAt(f.x, f.y, f.a, rnd(-40, 40), -f.r - 90), q = this.w(x, y); return this.D.openAt(q.x, q.z) ? q : null;
  }
  // a slinger up on every tower somebody comes near, once
  guards() { const Ps = this.players(); TOWERS.forEach(([x, y, , k], i) => { if (this.towers.has(i) || this.part(y) !== Math.min(2, this.k) || !Ps.some((p) => { const [a, b] = this.loc(p); return Math.hypot(a - x, b - y) < 3000; })) return; this.towers.add(i); const d = this.g.data.enemies.findIndex((E) => E.folk && E.model === 'Slinger'), H = [560, 640, 500][k], E = d >= 0 && this.g.spawnEnemy(d, this.abs(x, y, this.gh(x, y) + H + 120), false, -1, 1, 1, 0, false); if (E) { E.anchored = true; E.emerge = 0; E.noLoot = true; } }); }

  // ================================================================ what a boar runs into. True: something gave way
  ram(Q, at, v, herd = false) {
    const [x, y] = this.loc(at); let hit = false;
    for (const f of this.falls) { if (!f.on || Math.abs(f.x - x) > 500 || Math.abs(f.y - y) > 500) continue; if (f.kind === 'rail') { const [u, w] = turnAt(0, 0, -f.a, x - f.x, y - f.y); if (Math.abs(u) > f.L / 2 + 30 || Math.abs(w) > 60 || Q.up > 60) continue; } else if (Math.hypot(f.x - x, f.y - y) > f.r * 0.86 + 40) continue; hit = true; this.down(f.i, Q.yaw, v); }
    if (herd) return hit;
    if (this.leg === 1 && Math.abs(x) < STAKES.hit && Math.abs(y - STAKES.y) < 170 && v > 560) { hit = true; if (this.host) this.cue('breach', Math.round(x)); else if (!this.asked1) { this.asked1 = true; this.ask(['breach', Math.round(x)]); } }
    if (this.leg === 3 && !this.won && Math.abs(x) < 960 && y > GATE.y + 250 && v > 560 && this.t - this.ramT > 2.2) { this.ramT = this.t; if (this.host) this.cue('ram', this.rams + 1); else this.ask(['ram']); if (Q === this.boars.mine) { const P = this.g.player; P.addShake(0.3); P.fovKick -= 6; if (this.rams >= 3 || (!this.host && this.rams === 2)) Q.sp *= 0.8; else { Q.yaw += Math.PI + rnd(-0.5, 0.5); Q.sp = 420; Q.ch = 0; } } }
    return hit;
  }
  down(i, yaw, v, live = true) { const f = this.falls[i]; if (!f || !f.on) return; f.on = false; f.open(); (this.back = this.back || []).push(this.lift(f.key, f.x, f.y)); if (live) this.crash(f, yaw, v); if (live) { if (this.host) this.cue('down', [i, Math.round(yaw * 100) / 100, Math.round(v)]); else this.ask(['down', i, Math.round(yaw * 100) / 100, Math.round(v)]); } }
  // a piece of the level itself is taken out of it (and comes back when the level goes)
  lift(key, x, y) { const c = this.A.c, un = [], M = new THREE.Matrix4(); for (const m of this.g.world.chunkMeshes || []) { if (!m.isInstancedMesh || m.geometry.userData.shape !== key) continue; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); const e = M.elements; if (Math.hypot(e[12] - c[0] - x, e[14] - c[1] - y) > 6) continue; const old = M.clone(); e[0] = e[1] = e[2] = e[4] = e[5] = e[6] = e[8] = e[9] = e[10] = 0; m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; un.push(() => { m.setMatrixAt(i, old); m.instanceMatrix.needsUpdate = true; }); } } return () => { for (const f of un) f(); }; }
  crash(f, yaw, v) {
    const at = this.w(f.x, f.y, f.h * 0.4), d = V3(Math.sin(yaw), 0, Math.cos(yaw)), n = f.kind === 'tent' ? 7 : f.kind === 'rail' ? 3 : 4; this.loud(f.kind === 'tent' ? 'S_ClothRip' : 'S_DoorHit', at, 1.1, rnd(0.85, 1.05)); this.loud('S_DoorBreak', at, f.kind === 'tent' ? 1 : 0.7, rnd(0.9, 1.15)); this.g.fx.dust(at, [0.78, 0.56, 0.40], f.r * 1.5); this.chips(at, f.kind === 'tent' ? 14 : 8, f.kind === 'tent' ? [...WOOD, ...CLOTH] : WOOD, 520, 26);
    for (let i = 0; i < n; i++) this.toss(i % 3, at.clone().add(V3(rnd(-1, 1) * f.r * 0.7, rnd(-40, 90), rnd(-1, 1) * f.r * 0.7)), d.clone().multiplyScalar(v * rnd(0.35, 0.8)).add(V3(rnd(-260, 260), rnd(320, 760), rnd(-260, 260))), rnd(0.5, 0.85));
  }
  // a stake in the air
  toss(k, p, v, s = 1) { if (this.flung.length > 46) { const o = this.flung.shift(); o.m.visible = false; this.spare.get(o.k).push(o.m); } const P = this.spare.get(k) || this.spare.set(k, []).get(k), m = P.pop() || this.piece(B.stake(k), this.root); m.visible = true; m.scale.setScalar(s); m.position.copy(p); m.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); this.flung.push({ m, k, v, w: V3(rnd(-9, 9), rnd(-4, 4), rnd(-9, 9)), t: 0, s }); }
  flyTick(dt) { const T = this.T_; for (const o of this.flung) { o.t += dt; const p = o.m.position; if (!o.rest) { o.v.y -= 1700 * dt; p.addScaledVector(o.v, dt); o.m.rotation.x += o.w.x * dt; o.m.rotation.y += o.w.y * dt; o.m.rotation.z += o.w.z * dt; const y = T.H(p.x, p.z) + 24 * o.s; if (p.y < y && o.v.y < 0) { p.y = y; if (o.v.y < -300) { o.v.y *= -0.32; o.v.x *= 0.5; o.v.z *= 0.5; o.w.multiplyScalar(0.45); } else { o.rest = true; o.m.rotation.set(Math.PI / 2 + rnd(-0.1, 0.1), rnd(0, 6.28), 0); } } } else if (o.t > 9) p.y -= 14 * dt; if (o.t > 13 || p.y < RIVER - 60) { o.m.visible = false; this.spare.get(o.k).push(o.m); o.done = true; } } if (this.flung.some((o) => o.done)) this.flung = this.flung.filter((o) => !o.done); }

  // ================================================================ what everyone is told
  extra() { return [this.k, this.leg, this.rams, this.won ? 1 : 0, this.falls.filter((f) => !f.on).map((f) => f.i)]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; const k = a[0] | 0, s = a[1] | 0; for (const i of a[4] || []) if (this.falls[i] && this.falls[i].on) { const f = this.falls[i]; f.on = false; f.open(); (this.back = this.back || []).push(this.lift(f.key, f.x, f.y)); } if (s >= 1 || k > 0) this.penOpen(0, false); if (s > 1 || k > 0) this.breach(0, false); if (k > 1) this.wagonGo(false); if (s === 3) this.herdGo(false); this.rams = a[2] | 0; if (a[3]) this.finish(false); }
  asked(a) { if (!Array.isArray(a)) return; if (this.boars.asked(a)) return; if (a[0] === 'breach' && this.leg === 1) this.cue('breach', +a[1] || 0); else if (a[0] === 'ram' && this.leg === 3 && !this.won && this.t - (this.ramH || -9) > 2) { this.ramH = this.t; this.cue('ram', this.rams + 1); } else if (a[0] === 'down') { const f = this.falls[a[1] | 0]; if (f && f.on) { f.on = false; f.open(); (this.back = this.back || []).push(this.lift(f.key, f.x, f.y)); this.crash(f, +a[2] || 0, clamp(+a[3] || 0, 0, 2400)); this.cue('down', a.slice(1)); } } }
  cued(kind, a) {
    if (kind === 'bgo') { const Q = this.boars.L[a[0] | 0]; if (Q && !this.host) { const p = this.w(+a[1] || 0, +a[2] || 0); Q.go = [p.x, p.z]; Q.gt = 0; } return; } if (this.boars.cued(kind, a)) return;
    if (kind === 'down') { const f = this.falls[a[0] | 0]; if (f && f.on) { f.on = false; f.open(); (this.back = this.back || []).push(this.lift(f.key, f.x, f.y)); this.crash(f, +a[1] || 0, +a[2] || 0); } return; }
    if (kind === 'pen') { this.penOpen(0, true); return; } if (kind === 'breach') { this.breach(+a || 0, true); if (this.host) this.reached(''); return; } if (kind === 'wagon') { this.wagonGo(true); if (this.host) this.reached(''); return; } if (kind === 'herd') { this.herdGo(true); return; }
    if (kind === 'ram') { this.rammed(a | 0); return; } if (kind === 'end') { this.finish(true); if (this.host) this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); return; } super.cued(kind, a);
  }

  // ---- the first pen is open, and there are boars to ride
  penOpen(i, live) {
    const P = this.pens[i]; if (P.t >= 0) return; P.t = live ? 0 : 9; P.open(); if (i === 0 && this.leg < 1) this.leg = 1; this.stT = this.t; if (live) { this.loud('S_BoarSqueal', this.w(P.x, P.y, 100), 1.3, 0.9); this.loud('S_DoorHit', this.w(P.x, P.y, 100), 1.2, 0.8); }
    if (this.host && i === 0) { const T = [[1200, -7050], [500, -6600], [-500, -6900], [1500, -6450], [-100, -7700]]; let n = 0; for (const Q of this.boars.L) if (Q.st === 'pen') { const [x, y] = T[n++ % T.length], p = this.w(x, y); this.boars.turn(Q, 'free'); Q.home = [x, y]; const g0 = this.w(P.x + 260, P.y), g1 = this.w(P.x - 200, P.y + 40 * (n % 3 - 1)); Q.out = [[g0.x, g0.z], [g1.x, g1.z], [p.x, p.z]]; Q.wt0 = 0.25 * n; } }
  }
  breach(x, live) {
    if (this.k > 0) return; this.k = 1; this.leg = 0; this.go1 = this.t; this.w1(); this.stk.forEach((S, i) => { if (i >= 2 && i <= 4) S.G.visible = false; }); for (const m of this.stumps) m.visible = true; if (!live) return;
    const at = this.w(x, STAKES.y, 180); this.loud('S_StakesBreak', at, 1.8, 1); this.loud('S_GobPanic', at, 1.2, 1); this.g.shakeAt(at, 900); for (const S of this.stk.slice(2, 5)) { const p = S.G.position.clone().add(V3(0, 170, 0)); this.g.fx.dust(p, [0.78, 0.56, 0.40], 420); this.chips(p, 12, WOOD, 760, 34); for (let i = 0; i < 9; i++) this.toss(i % 3, p.clone().add(V3((i - 4) * 58, rnd(-60, 80), rnd(-20, 20))), V3(rnd(-300, 300), rnd(480, 1050), rnd(500, 1250)), rnd(0.8, 1.15)); }
  }
  // ---- the wagon goes, and takes the wall of the bridge with it
  wagonGo(live) { if (this.wagT >= 0) return; this.wagT = live ? 0 : 99; if (!live) { this.wag.visible = false; this.par.visible = false; for (const S of this.side) S.q.visible = false; this.wagOff(); return; } this.loud('S_BoarSqueal', this.w(900, WAGON.y, 100), 1.6, 0.95); this.loud('S_GobPanic', this.w(0, WAGON.y, 300), 1.4, 1); this.loud('S_GobPanic', this.w(-300, WAGON.y, 300), 1.2, 1.15); }
  wagOff() { if (this.k > 1) return; this.k = 2; this.go1 = this.t; this.w2(); this.parS.enabled = false; }
  wagonTick(dt) {
    if (this.wagT < 0 || this.wagT > 20) return; const t0 = this.wagT, t = (this.wagT += dt), G = this.wag, past = (q) => t0 < q && t >= q; const T = Math.max(0, t - 0.35), x = WAGON.x + 0.5 * WG.a * T * T, v = WG.a * T, over = x - WG.edge;
    // the team: off to its left as soon as it has the wagon rolling, round the end of it and over the far bank
    this.boars.L.filter((Q) => Q.st === 'team' || Q.wg).forEach((Q, i) => { if (Q.st !== 'team') return; const u = Math.max(0, t - 0.1 * (i >> 1)); Q.sp = Math.min(1250, 900 * u); const a = u < 0.55 ? Math.PI / 2 : Math.PI / 2 - Math.min(1, (u - 0.55) / 0.5) * (Math.PI / 2 + 0.12 * (i % 2 ? 1 : -1)); Q.yaw = a; Q.p.x += Math.sin(a) * Q.sp * dt; Q.p.z += Math.cos(a) * Q.sp * dt; const [px] = this.loc(Q.p); if (px > BW - 150) Q.p.x -= px - (BW - 150); Q.p.y = this.boars.gy(Q.p.x, Q.p.z); if (u > 2.1 && this.host) { this.boars.turn(Q, 'free'); Q.home = [[-500, 500], [500, 650], [-900, 300], [900, 450]][i % 4]; } });
    if (past(0.42)) { const S = this.side[1]; S.q.visible = false; this.burstAt(this.w(S.x, S.y, 170), 8); } if (past(0.55)) { const S = this.side[0]; S.q.visible = false; this.burstAt(this.w(S.x, S.y, 170), 8); }
    const roll = clamp((x - WAGON.x), 0, 1e9), tip = over > 0 ? Math.min(2.3, (this.tipT = (this.tipT || 0) + dt) ** 2 * 1.5) : 0, fall = this.tipT ? 0.5 * 1500 * Math.max(0, this.tipT - 0.18) ** 2 : 0; G.position.x = this.A.c[0] + Math.min(x, WG.edge + 1500); G.position.y = this.gh(Math.min(x, BW - 60), WAGON.y) - fall + 6 * Math.sin(t * 31) * clamp(v / 700, 0, 1) * (tip ? 0 : 1); this.wagB.rotation.z = -tip + (tip ? 0 : 0.03 * Math.sin(t * 19) * clamp(v / 500, 0, 1)); this.wagB.rotation.x = tip * 0.16; for (const w of this.wheels) w.Q.rotation.z = -roll / w.r;
    if (v > 60 && !tip && (this.rumT = (this.rumT || 0) - dt) <= 0) { this.rumT = 0.13; this.loud('S_DoorHit', G.position, clamp(v / 900, 0.2, 1), 0.6); this.g.fx.dust(G.position.clone().add(V3(-500, 30, rnd(-300, 300))), [0.78, 0.6, 0.45], 260); }
    if (x + 760 > BW - 40 && !this.parD) { this.parD = true; this.par.visible = false; const p = this.w(BW, WAGON.y, 60); this.loud('S_StakesBreak', p, 2, 0.8); this.loud('S_Explosion', p, 0.8, 0.7); this.g.shakeAt(p, 1300); this.chips(p, 26, ROCK, 900, 46); this.g.fx.dust(p, [0.76, 0.66, 0.54], 600); this.wagOff(); }
    if (fall > 0 && G.position.y < RIVER + 120 && !this.splash) { this.splash = true; const p = this.abs(WG.edge + 700, WAGON.y, RIVER + 40); this.loud('S_StakesBreak', this.g.player.pos.clone().lerp(p, 0.5), 1.6, 0.7); this.loud('S_RiverSplash', this.g.player.pos.clone().lerp(p, 0.4), 1.4, 0.6); for (let i = 0; i < 30; i++) this.g.fx.add({ pos: p.clone().add(V3(rnd(-400, 400), 0, rnd(-300, 300))), vel: V3(rnd(-400, 400), rnd(700, 2300), rnd(-400, 400)), gravity: 1500, life: rnd(1.2, 2.2), size0: rnd(120, 260), size1: rnd(300, 520), c0: [0.80, 0.94, 0.92, 0.7], c1: [0.80, 0.94, 0.92, 0], tex: 'FX_Smoke' }); G.visible = false; }
  }
  burstAt(p, n) { this.loud('S_StakesBreak', p, 1.2, 1.1); this.g.fx.dust(p, [0.78, 0.56, 0.40], 320); this.chips(p, 10, WOOD, 620, 30); for (let i = 0; i < n; i++) this.toss(i % 3, p.clone().add(V3((i - n / 2) * 60, rnd(-60, 80), 0)), V3(rnd(-300, 300), rnd(420, 900), rnd(300, 900)), rnd(0.7, 1.05)); }

  // ---- the whole herd
  herdGo(live) {
    if (this.leg === 3) return; this.penOpen(1, live); this.leg = 3; this.go1 = this.t; const H = RUNWAY; this.boars.herd = { s: 0, v: RUN * 0.94, at: (s) => { const q = H.L.at(((s % H.L.L) + H.L.L) % H.L.L); return [q[0], q[1]]; }, near: (p) => { const [x, y] = this.loc(p); return H.L.near(x, y).s; }, keep: (x, y) => { let q = null; if (y > GATE.y + 250 && !this.won) q = [clamp(x, -900, 900), GATE.y + 250]; const e = edge(y, x) - 170; if (Math.abs(x) > e) q = [Math.sign(x) * e, q ? q[1] : y]; return q; } };
    if (live) { this.loud('S_GobHorn', this.g.player.pos.clone().add(V3(600, 400, 900)), 1.4, 1); this.loud('S_BoarSqueal', this.w(...PEN[1].slice(0, 2), 100), 1.8, 0.8); this.g.shakeAt(this.w(...PEN[1].slice(0, 2), 0), 700); }
    if (this.host) { const P = PEN[1]; for (let i = 0; i < HERD; i++) { const [x, y] = turnAt(P[0], P[1], P[4], -480 + (i % 5) * 240, 260 - Math.floor(i / 5) * 230); this.boars.put('herd', x, y, -Math.PI / 2, 300); } this.boars.put('free', this.pens[1].x - 500, this.pens[1].y - 700, -1.2); this.boars.put('free', this.pens[1].x - 500, this.pens[1].y + 700, -1.8); }
  }
  rammed(n) {
    this.rams = Math.max(this.rams, n); this.ramH = this.t; const p = this.w(0, GATE.y + 380, 500), last = this.rams >= 3; this.loud('S_StakesBreak', p, 1.8, last ? 0.75 : 0.95); this.loud('S_Explosion', p, 0.9, 0.6); this.g.shakeAt(p, last ? 1900 : 1200); this.chips(p, 16, [...WOOD, ...ROCK], 820, 38); for (const e of [-1, 1]) this.g.fx.dust(this.w(e * 420, GATE.y + 300, 120), [0.76, 0.64, 0.52], 520);
    const q = this.patch[this.rams - 1]; if (q) { q.visible = false; for (let i = 0; i < 8; i++) this.toss(i % 3, q.position.clone().add(V3(rnd(-260, 260), rnd(-60, 60), -30)), V3(rnd(-300, 300), rnd(300, 700), rnd(-900, -300)), 1); } for (const L of this.leaves) { L.to = last ? 1.5 : 0.035 * this.rams; L.v += last ? 5 : 1.6; } if (last && this.host) this.cue('end');
  }
  finish(live) { if (this.won) return; this.won = true; this.wonT = this.t; this.leg = 3; this.w3(); for (const q of this.patch) q.visible = false; for (const L of this.leaves) { L.to = 1.5; if (!live) L.a = 1.5; } if (live) { this.g.audio.play('S_Win', 0.8); this.loud('S_DoorBreak', this.w(0, GATE.y + 400, 400), 2, 0.5); } if (this.boars.herd) this.boars.herd.v *= 0.7; }
  // the level is over when the gate is
  cxRun(dt) { const r = super.cxRun(dt); return r === 'won' && !this.won ? '' : r; }
  cxTick() { if (this.won) return; if (this.every('in', 3.2)) this.burst(this.size(8), this.players()[0] || this.w(0, 6000), { rate: 12, emerge: 0.5, where: () => this.spawnAt(false) || this.g.pickSpawn(false), each: (E) => { E.frenzyT = 5; } }); }

  // ================================================================ the host
  run(dt) {
    this.count(); this.budRun(); if ((this.gdT = (this.gdT || 0) - dt) <= 0) { this.gdT = 0.7; this.guards(); }
    // out of the pen they go at a trot, to where they will be found
    for (const Q of this.boars.L) if (Q.out && Q.out.length && Q.st === 'free' && !Q.by) { const [ox, oz] = Q.out[0], dx = ox - Q.p.x, dz = oz - Q.p.z, d = Math.hypot(dx, dz); if (d < 90 || Q.t > 11) { Q.out.shift(); if (!Q.out.length || Q.t > 11) { Q.out = null; Q.sp = Math.min(Q.sp, 420); } } else if ((Q.wt0 = (Q.wt0 || 0) - dt) > 0) Q.sp = 0; else { const a = Math.atan2(dx, dz); Q.yaw += clamp(Math.atan2(Math.sin(a - Q.yaw), Math.cos(a - Q.yaw)), -4 * dt, 4 * dt); Q.sp += (760 - Q.sp) * Math.min(1, dt * 3); } }
    // nobody rides: after a while one of them does it by itself
    if (this.leg === 1 && this.t - this.stT > 50 && !this.selfB && !this.boars.mine) { const p = this.w(0, STAKES.y - 1500), b = this.boars.nearest(p); if (b) { this.selfB = b; b.out = null; } } if (this.selfB && this.leg === 1) { const b = this.selfB; if (b.by || b.st !== 'free') this.selfB = null; else { const p = this.w(clamp(this.loc(b.p)[0] * 0.5, -500, 500), STAKES.y), a = Math.atan2(p.x - b.p.x, p.z - b.p.z); b.go = [p.x, p.z]; b.gt = 0; b.yaw = a; b.sp = Math.min(1300, b.sp + 1500 * dt); if (Math.hypot(p.x - b.p.x, p.z - b.p.z) < 200) this.cue('breach', 0); } } else this.selfB = null;
    // a pen that has been let out is never empty for long: there is always one to ride
    if (this.k < 2 && (this.leg === 1 || this.k > 0) && (this.moreT = (this.moreT || 0) - dt) <= 0) { this.moreT = 5; const n = this.boars.L.filter((Q) => Q.st === 'free').length; if (n < 2 && this.leg === 1) { const P = this.pens[0], Q = this.boars.put('free', P.x, P.y, -Math.PI / 2, 400); if (Q) { const p = this.w(900, -6900); Q.home = [900, -6900]; Q.out = [[p.x, p.z]]; } } }
    // the herd by itself: every time round it runs into the gate
    if (this.leg === 3 && !this.won && this.boars.herd && !this.boars.lead()) { const H = this.boars.herd, s = H.s % RUNWAY.L.L, a = (this.hs || 0) % RUNWAY.L.L; if (a < RUNWAY.gate && s >= RUNWAY.gate && this.t - this.go1 > 3) this.cue('ram', this.rams + 1); this.hs = H.s; } else if (this.boars.herd) this.hs = this.boars.herd.s;
  }
  frame(dt) {
    const g = this.g, c = g.camera.position; this.boars.frame(dt); this.flyTick(dt); this.wagonTick(dt); if (!this.host && this.leg === 1 && this.t - (this.go1 || 0) > 9999) this.leg = 1;
    for (const P of this.pens) if (P.t >= 0 && P.t < 3) { P.t += dt; const u = ease(clamp(P.t / 0.45, 0, 1)), o = 1.9 * u + 0.12 * Math.sin(P.t * 9) * Math.exp(-P.t * 2.4); for (const L of P.L) L.Q.rotation.y = -L.e * o; } else if (P.t >= 3) for (const L of P.L) L.Q.rotation.y = -L.e * 1.9;
    for (const L of this.leaves) { L.v += ((L.to - L.a) * (this.won ? 9 : 70) - L.v * (this.won ? 3.2 : 9)) * dt; L.a = clamp(L.a + L.v * dt, -0.01, 1.60); L.Q.rotation.y = L.e * L.a; }
    // fires, and what comes up from the pots
    for (const [i, [x, y]] of FIRES.entries()) this.flame(x, y, 40, 1, c, dt, i); for (const [i, [x, y, k]] of POTS.entries()) { this.flame(x, y, 24, 0.6, c, dt, i + 20); const p = this.w(x, y, 205); if (p.distanceToSquared(c) < 9e6 && Math.random() < dt * 5) g.fx.add({ pos: p.add(V3(rnd(-50, 50), 0, rnd(-50, 50))), vel: V3(rnd(-10, 30), rnd(60, 130), rnd(-10, 10)), drag: 0.3, life: rnd(1.2, 2), size0: rnd(20, 40), size1: rnd(70, 120), rot: rnd(0, 360), c0: k ? [0.6, 1, 0.35, 0.35] : [0.95, 0.9, 0.85, 0.28], c1: k ? [0.5, 0.95, 0.3, 0] : [0.95, 0.9, 0.85, 0], fadeIn: 0.2, fadeOut: 0.7, tex: 'FX_Smoke' }); }
  }
  // the fire itself is a carved one that licks about; sparks and smoke go up from it
  flame(x, y, z, s, c, dt, i) {
    const p = this.w(x, y, z), d = p.distanceToSquared(c); const F = this.fires || (this.fires = []); let f = F[i]; if (!f) { f = F[i] = { G: new THREE.Group(), L: [0, 1, 2].map((k) => null) }; f.G.position.copy(this.w(x, y, z - 26)); this.root.add(f.G); f.L = [[46, 104, 1, 0], [34, 78, 2, 2.2], [26, 60, 3, 4.1]].map(([r, h, k, a]) => { const [kk, b] = flames(r, h, k), m = this.piece([kk, b], f.G, 0, 0, 0, a * 57, s, 1.15); m.userData.noShadow = true; return { m, a }; }); f.G.position.y = this.gh(x, y) + z - 34; }
    f.G.visible = d < 6.4e7; if (d > 2.6e7) return; const T = this.t, fx = this.g.fx; f.L.forEach((q, k) => { const u = T * (5.2 + k * 1.3) + i * 2.1 + k * 1.7; q.m.scale.set(s * (1 + 0.10 * Math.sin(u * 1.3)), s * (1 + 0.20 * Math.sin(u) + 0.08 * Math.sin(u * 2.7)), s * (1 + 0.10 * Math.cos(u * 1.1))); q.m.rotation.y = q.a + 0.35 * Math.sin(u * 0.6); q.m.rotation.z = 0.10 * Math.sin(u * 0.9); });
    if (Math.random() < dt * 5) fx.add({ pos: p.clone().add(V3(rnd(-20, 20), 50 * s, rnd(-20, 20))), vel: V3(rnd(-10, 60), rnd(140, 320), rnd(-30, 30)), drag: 0.2, life: rnd(0.9, 1.9), size0: rnd(4, 8), size1: 2, c0: [1, 0.72, 0.3, 1], c1: [1, 0.35, 0.1, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 }); if (Math.random() < dt * 2.2) fx.add({ pos: p.clone().add(V3(0, 130 * s, 0)), vel: V3(rnd(20, 70), rnd(110, 190), rnd(-16, 16)), drag: 0.05, life: rnd(3, 5), size0: rnd(50, 90) * s, size1: rnd(240, 380) * s, rot: rnd(0, 360), rotVel: rnd(-20, 20), c0: [0.42, 0.36, 0.36, 0.20], c1: [0.55, 0.48, 0.46, 0], fadeIn: 0.5, fadeOut: 1.6, tex: 'FX_Smoke' });
  }
}
void land; void WAY; void RIM0;
addRules({ redroad: { rule: RedRoad, name: 'The Red Road', line: 'Kill all enemies, then shoot the padlock.', goal: null, piece: ['Final wave', 'Kill them all, then let the whole herd out.'] } });
