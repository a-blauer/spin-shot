// (NOTES 490) Copperdeep Mine: what happens in it. Three places, each further down than the one before, and something of its own to fight with in each:
// the powder in the bays (powder.js), the cages in the great shaft (cages.js), and what lives under the floor of the old deep (worm.js). A knot on the
// powder wagon, which brings down the great face; one on the winding engine, whose weight lifts the way down; and the last on the roots in the deep.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { R } from './mapkit.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { buildCharacter, animateCharacter, compactCharacter } from './character.js';
import { DEFAULT_LOOK } from './cosmetics.js';
import { Shafts } from './shafts.js';
import { Powder } from './powder.js';
import { Cages } from './cages.js';
import { Worm } from './worm.js';
import * as P from './props_pit.js';
import * as X from './props_shaft.js';
import * as D from './props_deep.js';
import { A, B, C, DEEP, WAGON, WD, BAYS, WINA, WINR, PUMA, DOORW, DOORH } from './ch4_mine.js';

const { FW, FH, FC, FR, GZ, faceAt, wv, lerp } = P, sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), AT = [0.34, 0.67, 0.94];
const C3 = (h) => new THREE.Color(h), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d);
// the light of the shaft, with the day coming down it, and of the deep, where there is none
const DAY = { sky: C3(0xbfd8ea), fog: C3(0x8a7a70), lit: V4(1.14, 1.05, 0.93, 1.04), shadow: V4(0.58, 0.54, 0.6, 0.88) }, OLD = { sky: C3(0x0a0c12), fog: C3(0x34343e), lit: V4(1.06, 1.0, 1.02, 1.03), shadow: V4(0.56, 0.55, 0.64, 0.88) }, COLD = [0.22, 0.22, 0.42, 0.3, 1.3];
const ROCK = [[0.5, 0.36, 0.29], [0.4, 0.28, 0.23], [0.86, 0.5, 0.26], [0.3, 0.6, 0.52]];
const CREW = [{ hat: 'miner', beard: 'round', outfit: 'miner', haircol: 'ginger' }, { hat: 'miner', beard: 'long', outfit: 'miner', tone: 't1', haircol: 'grey' }, { body: 'f', hat: 'miner', beard: 'none', stache: 'none', hair: 'braids', outfit: 'miner', tone: 't2', haircol: 'black' }, { hat: 'miner', beard: 'forked', outfit: 'miner', tone: 't4', haircol: 'black' }];
const miner = (i) => compactCharacter(buildCharacter(Object.assign({}, DEFAULT_LOOK, CREW[i % CREW.length]), { hands: ['half', 'half'] }), true);
export class Copperdeep extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.mix = [0, 0]; const env = g.env || (g.sky && g.sky.env);
    if (env) env.mood = (M) => { [DAY, OLD].forEach((Q, i) => { const q = this.mix[i]; if (q > 0.004) { M.sky.lerp(Q.sky, q); M.fog.lerp(Q.fog, q); M.lit.lerp(Q.lit, q); M.shadow.lerp(Q.shadow, q); } }); }; this.off.push(() => { if (env) env.mood = null; });
    const grp = (x, y, z) => { const G = new THREE.Group(); G.position.copy(this.abs(x, y, z)); this.root.add(G); return G; };
    // ---- the upper gallery: the bays, the wagon, and the great face behind it
    this.powder = new Powder(this); this.off.push(() => this.powder.off());
    this.face = { H: grp(0, A.Y1, 0), t: -1, bits: [], open: this.wall(0, A.Y1 - WD + 300, 2 * FW + 40, 600, FH, 0, 5) }; this.face.m = this.piece(P.faceWall(), this.face.H);
    this.wag = { H: grp(WAGON[0], WAGON[1], P.RAILZ), free: this.block(WAGON[0], WAGON[1], 250, 540, 900) }; this.piece(P.wagon(), this.wag.H);
    // ---- the shaft: its cages, the winding engine and its four ropes, the pump, and the door in the north with the weight that lifts it
    this.cages = new Cages(this); this.off.push(() => this.cages.off()); const E = 57.2958, on = (a, r) => [B.x + Math.cos(a / E) * r, B.y + Math.sin(a / E) * r], turned = (x, y, z, yaw) => { const G = grp(x, y, z); G.quaternion.copy(R(0, yaw, 0).quat3()); return G; };
    { const [x, y] = on(WINA, WINR), H = turned(x, y, X.WIN.z, WINA - 90), D = new THREE.Group(); H.add(D); this.piece(X.winderDrum(), D); const rod = this.piece(X.winderRod(), H); this.win = { H, D, rod, a: 0, t: -1 }; const from = H.position.clone().add(V3(0, X.WIN.dr, 0)); X.LAND.forEach((d) => { const to = this.abs(...on(d, X.CR - 0), X.HF.wheel + X.HF.wr), v = to.clone().sub(from), m = this.piece(X.rope(), this.root); m.position.copy(from); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.clone().normalize()); m.scale.set(18, v.length(), 18); }); }
    { const [x, y] = on(PUMA, 3640), a = (PUMA - 90) / E, H = turned(x - Math.sin(a) * 60, y + Math.cos(a) * 60, X.PUMP.z + 50, PUMA - 90), J = new THREE.Group(); H.add(J); this.piece(X.beamArm(), J); this.pump = { H, J, t: 0, rods: [-1, 1].map((e) => ({ e, m: this.piece(X.beamRod(e < 0 ? 1560 : 760), H) })) }; }
    { const y = B.y + B.R; this.door = { H: grp(0, y - WD + 210, 0), t: -1, open: this.wall(0, y - WD + 260, 2 * DOORW + 60, 200, DOORH + 60, 0, 4) }; this.piece(X.downDoor(DOORW + 30, DOORH), this.door.H); const [wx, wy] = on(65, B.R - 560); this.wt = { G: grp(wx, wy, 1560), z: 1560, v: 0, down: false }; this.piece(X.weight(), this.wt.G); this.piece(X.chain(1500), this.wt.G, 0, 0, 200); }
    this.worm = new Worm(this); this.off.push(() => this.worm.off());
    // ---- the deep: the roots over its north wall, and the way through that there is behind them
    this.way = { H: grp(0, C.y + C.R - 60, DEEP), t: -1, open: this.wall(0, C.y + C.R + 60, 1500, 200, 1500, 0, 3) }; this.way.m = this.piece(D.rootWall(1500, 1500), this.way.H); this.way.plug = this.piece(D.caveWall(C.R + 330, 78, 102, 2050, 9), grp(C.x, C.y, DEEP)); { const Q = D.wormway(560, 1500), G = new THREE.Group(); G.position.set(0, 0, 60); this.way.H.add(G); this.piece(Q[0], G); this.piece(Q[1], G, 0, 0, 0, 0, 1, 1); G.visible = false; this.way.G = G; }
    // ---- the day, down the shaft
    this.shafts = new Shafts(this.root, [[0, 0, 1500, 0.13, 260, 900], [-420, 300, 620, 0.12, 700, 500], [560, -260, 480, 0.12, 300, 1100]].map(([x, y, r, a, u, v]) => ({ p: this.abs(B.x + x, B.y + y, -500), r, h: 8300, tilt: [u, v], a })), [1, 0.93, 0.8]); this.off.push(() => { for (const q of this.shafts.L) q.m.material.dispose(); });
    // ---- the miners, up on their boards
    this.folk = []; this.folkQ = []; this.fqT = 0; BAYS.forEach((Q, i) => { const [x, y] = Q.at(-1210 * Q.e, -398); this.folkQ.push([this.abs(x, y, GZ), Math.PI - Q.yaw / 57.2958 + Q.e * Math.PI / 2, i, i]); const [u, v] = Q.at(420 * Q.e, -400); this.folkQ.push([this.abs(u, v, GZ), Math.PI - Q.yaw / 57.2958 + 0.5 * (wv(i) - 0.5), i + 4, -1]); });
    for (const u of [-330, 20, 340]) { const a = (PUMA - 90) / 57.2958, [x, y] = [B.x + Math.cos(PUMA / 57.2958) * 3640, B.y + Math.sin(PUMA / 57.2958) * 3640]; this.folkQ.push([this.abs(x + Math.cos(a) * u + Math.sin(a) * 378, y + Math.sin(a) * u - Math.cos(a) * 378, 1440), Math.PI - a, u > 0 ? 9 : u < -100 ? 10 : 11, -2]); }
    // ---- the steps
    this.bud({ at: AT[0], on: this.wag.H, p: V3(0, 470, -500), n: V3(0, 0.22, -1), s: 1.7, stand: this.abs(0, WAGON[1] - 1500, 90), where: 'on the powder wagon', then: 'Then shoot the knot on the powder wagon, and the wall comes down.', done: () => this.cue('face') });
    this.bud({ at: AT[1], on: this.win.H, p: V3(-60, 120, -455), n: V3(0, 0.25, -1), s: 1.6, stand: this.abs(...on(WINA, 2300), 90), where: 'on the winding engine', then: 'Then shoot the knot on the winding engine, and the way down opens.', done: () => this.cue('gate') });
    this.bud({ at: AT[2], last: true, on: this.way.H, p: V3(0, 560, -300), n: V3(0, 0.12, -1), s: 2, stand: this.abs(0, C.y + C.R - 1500, 90), where: 'on the roots', then: 'Then shoot the knot on the roots.', done: () => this.cue('end') }); this.after = 'There is a way on now.';
  }
  // ---- where people are: 0 the upper gallery, 1 the shaft, 2 the deep
  place(p) { const y = this.loc(p)[1]; return y > 5300 ? 2 : y > A.Y1 + 300 ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  fillK() { return this.k === 1 ? 0.55 : 0.9; }   // most of what comes in at the shaft comes up it
  spawnD() { return 2400; }
  bars(D) { return (D.ai === 'Bloater' && Math.random() < 0.45) || (D.ai === 'Shield' && Math.random() < 0.65); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  bot() { const k = this.k, p = this.players()[0], w = p ? this.place(p) : 0; if (w < k) return this.abs(0, w ? 6400 : -6000, 90); return this.abs(...[[0, -11200], [0, -5200], [0, 8600]][k], 90); }
  holdOpen() { return this.won && this.way.t < 0 ? 'The portal home opens when the way through does.' : ''; }
  behind() { return this.place(this.g.player.pos) < this.k; }
  mark() { if (this.behind()) { const w = this.place(this.g.player.pos); return { pos: this.abs(0, w ? 2100 : A.Y1, 1100), at: this.abs(0, w ? 5600 : -6400, 90), text: w ? 'Down to the old deep' : 'Through the wall' }; } return this.budMark(); }
  panel() { if (this.behind()) { const w = this.place(this.g.player.pos); return { title: 'GOAL', text: w ? 'Go down to the old deep' : 'Go on to the great shaft', prog: '', frac: 0, how: w ? 'The gate is up.' : 'The wall is down.' }; } return this.budPanel(); }

  // ================================================================ the horde
  // in the gallery a good many of them dig themselves out of the rock in the bays, where the powder is
  spawnAt(fly) {
    if (fly || this.k || Math.random() > 0.5) return null; const Ps = this.players(), L = this.powder.B.filter((b) => b.left > 0 && (b.st === 'ready' || b.t > 1.5) && Ps.every((q) => Math.hypot(q.x - b.at.x, q.z - b.at.z) > 1100)); if (!L.length) return null;
    const b = L[Math.floor(Math.random() * L.length)], [x, y] = b.Q.at(b.Q.e * rnd(-240, 620), -rnd(330, 430)); this.pend = b; return this.abs(x, y, 0);
  }
  born(E) { const b = this.pend; this.pend = null; if (!b || E.ai === 'Flyer' || E.anchored || E.isBoss) return; const c = Math.cos(b.Q.yaw / 57.2958), s = Math.sin(b.Q.yaw / 57.2958), v = rnd(520, 900); E.emerge = 0; E.pos.y = E.half + rnd(60, 420); E.launch(V3(s * v + c * rnd(-160, 160), rnd(160, 420), -c * v + s * rnd(-160, 160))); this.cue('dig', [b.i, Math.round(E.pos.x - this.A.c[0]), Math.round(E.pos.z - this.A.c[1]), Math.round(E.pos.y)]); }
  // nothing that drops goes down the shaft: it lies on its edge
  lootAt(p) { const [x, y] = this.loc(p), dx = x - B.x, dy = y - B.y, d = Math.hypot(dx, dy), r = X.SR + 470; if (d >= r) return; const k = d > 1 ? r / d : 0, w = this.abs(B.x + (k ? dx * k : 0), B.y + (k ? dy * k : -r), 0); p.set(w.x, Math.max(p.y, w.y + 60), w.z); }
  cxTick() { if (this.every('in', 2.6)) this.burst(this.size(9), this.players()[0] || this.abs(0, C.y, DEEP), { rate: 14, emerge: 0.5, where: () => this.g.pickSpawn(false), each: (E) => { E.frenzyT = 5; } }); }
  smash(E, k, dir, by) { E.tame = true; super.smash(E, k, dir, by); if (!E.dead) E.tame = false; }   // what the powder bursts does not go off at you

  // ================================================================ what everyone is told
  changed(T, old, arg, live) { if (T.powder !== undefined) this.powder.turned(T, live); else if (T.cage === undefined && !T.worm) super.changed(T, old, arg, live); }
  broke(T, dir) { super.broke(T, dir); if (T.cage !== undefined) this.cages.broke(T); if (T.worm) this.cue('worm', ['hurt']); }
  struck(T, dir, at, dmg) { if (T.powder !== undefined) this.powder.hit(T, at); else if (T.cage !== undefined) this.cages.hit(T, at); else if (T.worm) this.worm.hit(at); else super.struck(T, dir, at, dmg); }
  extra() { return [this.way.t >= 0 ? 3 : this.k, this.powder.extra(), this.cages.state()]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; this.powder.put(a[1]); this.cages.put(a[2]); if (a[0] > 0) this.faceDown(false); if (a[0] > 1) this.gateUp(false); if (a[0] > 2) this.through(false); this.k = Math.max(this.k, Math.min(2, a[0] | 0)); }
  cued(kind, a) {
    if (kind === 'boom') { this.powder.boom(a); return; } if (kind === 'cage') { this.cages.go(a); return; } if (kind === 'worm') { this.worm.told(a); return; }
    if (kind === 'dig') { const p = this.abs(+a[1] || 0, +a[2] || 0, +a[3] || 90); if (this.g.player.pos.distanceTo(p) < 6500) { this.g.fx.dust(p, [0.56, 0.44, 0.36], 110); this.chips(p, 5, ROCK, 420, 24); } return; }
    if (kind === 'face') { this.faceDown(true); if (this.host) this.reached(''); return; }
    if (kind === 'gate') { this.gateUp(true); if (this.host) this.reached(''); return; }
    if (kind === 'end') { this.won = true; this.wonT = this.t; if (this.host) this.worm.end(); if (this.host) this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); return; }
    super.cued(kind, a);
  }
  // the wagon goes up, and the end wall of the hall with it
  faceDown(live) {
    const F = this.face, g = this.g; if (F.t >= 0) return; F.t = live ? 0 : 99; this.k = Math.max(this.k, 1); F.m.visible = false; F.open(); this.wag.free(); this.wag.H.visible = false; for (const [e, y, k, r, h] of [[-1, 60, 1, 380, 330], [1, 40, 2, 400, 360], [-1, -330, 3, 240, 160], [1, 420, 4, 260, 190]]) this.piece(P.rubble(k, 16, r, h), F.H, e * (r > 300 ? 2400 : 2280), y, 0, k * 60); if (!live) return;
    for (let r = 0; r < FR; r++) for (let c = 0; c < FC; c++) { const [x, z] = faceAt(c, r), m = this.piece(P.faceBit(c, r), F.H, x, 0, z), d = Math.hypot(x, z - 500); F.bits.push({ m, wait: 0.05 + d / 5200 + 0.12 * wv(c * 3 + r * 5), z: 190 + 60 * wv(c + r * 7), v: V3(x * 0.32 + rnd(-90, 90), rnd(60, 380), rnd(260, 1250) * (1 - 0.35 * Math.abs(x) / FW)), w: V3(rnd(-1.6, 1.6), rnd(-1.2, 1.2), rnd(-1.6, 1.6)), t: 0, down: 0 }); }
    const at = this.abs(0, WAGON[1], 500); this.loud('S_PowderBoom', at, 2, 0.7); this.loud('S_Explosion', at, 1.4, 0.5); g.shakeAt(at, 4200); g.fx.flash(at, [1, 0.76, 0.4], 3400, 0.4, true);
    for (let i = 0; i < 14; i++) g.fx.explosion(this.abs(rnd(-1500, 1500), WAGON[1] + rnd(-200, 800), rnd(120, 1700)), rnd(420, 820), [1, 0.62, 0.22], i > 1, false);
    for (let i = 0; i < 34; i++) { const x = rnd(-2500, 2500); g.fx.add({ pos: this.abs(x, A.Y1 + rnd(-420, 200), rnd(60, 1900) * Math.random()), vel: V3(rnd(-160, 160), rnd(40, 420), rnd(-620, 260)), gravity: -40, drag: 1.1, life: rnd(2, 4), size0: rnd(340, 560), size1: rnd(900, 1500), c0: [0.66, 0.55, 0.46, 0.66], c1: [0.46, 0.38, 0.34, 0], fadeIn: 0.06, tex: 'FX_Puff', rotSpeed: rnd(-0.4, 0.4) }); }
    if (this.host) this.each(at, 2300, (E, d) => { const v = V3(E.pos.x - at.x, 0, E.pos.z - at.z).normalize(); v.y = 0.8; this.smash(E, lerp(9, 3, d / 2300), v); });
  }

  // the winding engine is free: the drum runs off with its ropes, the weight comes down, and the door goes up
  gateUp(live) {
    const D = this.door; if (D.t >= 0) return; D.t = live ? 0 : 99; this.k = Math.max(this.k, 2); this.win.t = live ? 0 : 99; if (!live) { D.open(); D.gone = true; this.wt.z = 540; this.wt.down = true; return; } this.loud('S_Winder', this.win.H.position, 1.5, 1.5); this.loud('S_CageSnap', this.win.H.position, 1.3, 0.8); this.g.shakeAt(this.win.H.position, 1200);
    if (this.host) for (const c of this.cages.C) if (c.st === 'up' || c.st === 'open') this.cue('cage', [c.i, 'fall']);
  }

  // the worm has gone through the north wall, and the way it leaves is the way on
  through(live) {
    const Q = this.way, g = this.g; if (Q.t >= 0) return; Q.t = 0; Q.m.visible = false; Q.plug.visible = false; Q.G.visible = true; Q.open(); if (!live) return; const at = this.abs(0, C.y + C.R - 200, DEEP + 420); this.loud('S_Crumble', at, 1.6, 0.7); this.loud('S_Explosion', at, 1.2, 0.5); g.shakeAt(at, 3000);
    for (let i = 0; i < 26; i++) { const p = at.clone().add(V3(rnd(-900, 900), rnd(-300, 700), rnd(-120, 120))); this.chips(p, 4, i % 2 ? [[0.42, 0.27, 0.19], [0.33, 0.21, 0.15], [0.5, 0.33, 0.25]] : [[0.33, 0.27, 0.31], [0.25, 0.21, 0.25]], 1100, 60); if (i % 2) g.fx.dust(p, [0.44, 0.38, 0.38], 360); }
  }

  // ================================================================ the host
  run(dt) { this.powder.run(dt, this.k === 0 || this.players().some((p) => this.place(p) === 0)); this.cages.run(dt, this.k === 1 && this.crossed() && this.budLeft() > 0); if (!this.won) this.worm.run(dt, this.k === 2 && this.players().some((p) => this.place(p) === 2)); }

  // ================================================================ everyone
  frame(dt) {
    const g = this.g, w = this.place(g.player.pos), y = this.loc(g.player.pos)[1]; this.powder.frame(dt);
    this.mix[0] += ((w === 1 ? 1 - sst(3300, 5000, y) : 0) - this.mix[0]) * Math.min(1, dt * 1.4); this.mix[1] += ((w === 2 ? 1 : sst(3300, 5200, y)) - this.mix[1]) * Math.min(1, dt * 1.4);
    this.shade = this.mix[1] > 0.5 ? COLD : null;
    // the wall
    { const F = this.face; if (F.t >= 0 && F.bits.length) { F.t += dt; for (const q of F.bits) { if ((q.wait -= dt) > 0) continue; q.t += dt; if (!q.down) { q.v.y -= 1900 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt; if (Math.random() < dt * 5) g.fx.dust(q.m.getWorldPosition(V3()), [0.6, 0.5, 0.42], 260); if (q.m.position.y < q.z) { q.m.position.y = q.z; q.down = q.t; const p = q.m.getWorldPosition(V3()); g.fx.dust(p, [0.6, 0.5, 0.42], 420); this.chips(p, 4, ROCK, 620, 44); this.loud('S_Crumble', p, 0.6, rnd(0.8, 1.2)); } } else if (q.t > q.down + 1.2) { const k = clamp((q.t - q.down - 1.2) / 1.6, 0, 1); q.m.position.y = q.z - k * k * 620; if (k >= 1) { q.gone = true; q.m.removeFromParent(); } } } if (F.bits.some((q) => q.gone)) F.bits = F.bits.filter((q) => !q.gone); } }
    // the shaft
    { const W = this.win, wt = this.wt, D = this.door; if (W.t >= 0) W.t += dt; this.cages.frame(dt, W.t >= 0 && W.t < 3.5); W.a += (this.cages.speed * dt / X.WIN.dr) * (W.t >= 0 ? 1.6 : 1) + dt * 0.25; W.D.rotation.x = W.a; const cy = Math.cos(W.a) * 100, cz = Math.sin(W.a) * 100; W.rod.position.set(-745, cy, cz); W.rod.rotation.x = Math.asin((310 + cy) / 460);
      const p = this.pump; p.t += dt; const q = 0.2 * Math.sin(p.t * 1.5); p.J.rotation.z = q; for (const r of p.rods) r.m.position.set(r.e * X.PUMP.L * Math.cos(q), r.e * Math.sin(q) * X.PUMP.L, 0);
      if (D.t >= 0 && D.t < 90) { D.t += dt; if (!wt.down) { wt.v += 1500 * dt; wt.z -= wt.v * dt; if (wt.z <= 540) { wt.z = 540; wt.down = true; const at = wt.G.position.clone().setY(this.abs(0, 0, 0).y + 30); this.loud('S_Crumble', at, 1.2, 0.7); g.shakeAt(at, 900); g.fx.dust(at, [0.6, 0.5, 0.42], 420); } } const u = ease(clamp((D.t - 0.35) / 2.4, 0, 1)); D.H.position.y = u * (DOORH + 90) + (u < 1 ? 5 * Math.sin(this.t * 40) : 0); if (!D.said && D.t > 0.35) { D.said = true; this.loud('S_DoorUp', D.H.position, 1.3, 0.8); } if (u > 0.55 && !D.gone) { D.gone = true; D.open(); } if (u < 1 && Math.random() < dt * 26) g.fx.dust(D.H.position.clone().add(V3(rnd(-DOORW, DOORW), 20, -60)), [0.6, 0.5, 0.42], 130); } else if (D.t >= 90) D.H.position.y = DOORH + 90; wt.G.position.y = wt.z; }
    // the miners
    if (this.folkQ.length && (this.fqT -= dt) <= 0) { this.fqT = 0.18; const [p, yaw, i, bay] = this.folkQ.shift(), c = miner(i), H = new THREE.Group(); H.position.copy(p); H.rotation.y = yaw; H.add(c); this.root.add(H); this.folk.push({ c, H, t: i * 1.7, bay, yaw }); }
    // they push the kegs over the edge, hold their ears when it is about to go, and are pleased when it has gone
    for (const F of this.folk) { F.t += dt; const far = F.H.position.distanceTo(g.player.pos); F.H.visible = far < 5600; if (!F.H.visible) continue; animateCharacter(F.c, F.t, 0, { preview: true, rest: true }); const r = F.c.userData.rig; if (!r) continue; const b = F.bay >= 0 ? this.powder.B[F.bay] : this.powder.B.find((q) => q.H.position.distanceTo(F.H.position) < 2600), t = b ? b.t : 9, st = b ? b.st : '', ears = st === 'lit' ? sst(0, 0.3, t) : st === 'gone' ? 1 - sst(0.5, 0.9, t) : 0, glad = st === 'gone' ? sst(0.9, 1.2, t) * (1 - sst(2.8, 3.3, t)) : F.bay === -2 ? sst(0.2, 0.5, Math.sin(F.t * 0.8)) : 0, push = F.bay >= 0 && st === 'gone' && t > 3.3 && t < 8 ? 0.5 + 0.5 * Math.sin((t - 3.4) * 12.57) : 0, on = F.bay >= 0 && st === 'gone' && t > 3 && t < 8.2 ? 1 : 0;
      if (ears > 0) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.75, ears); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.75, ears); r.armR.rotation.z = lerp(r.armR.rotation.z, -0.5, ears); r.armL.rotation.z = lerp(r.armL.rotation.z, 0.5, ears); r.body.rotation.x = 0.35 * ears; } else if (glad > 0) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.9 + 0.25 * Math.sin(F.t * 9), glad); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.7 + 0.25 * Math.sin(F.t * 9 + 1), glad); r.body.rotation.x = 0; } else if (on) { r.armR.rotation.x = r.armL.rotation.x = -1.1 - 0.4 * push; r.body.rotation.x = 0.12 + 0.2 * push; } else r.body.rotation.x = 0; F.c.position.y = glad * 22 * Math.max(0, Math.sin(F.t * 8)); }
    this.shafts.tick(dt); this.worm.frame(dt);
  }
}
addRules({ mine: { rule: Copperdeep, name: 'Copperdeep Mine', line: 'Blow the bays, drop the cages, and go on down. Clear the horde, then shoot the knot.', goal: null, piece: ['The old deep', 'They come up out of the dark.', '%'] } });
