// (NOTES 596) The Sunken City: what happens there. You sink into it from above. Everything the seafolk have pulled down of Gull Harbor hangs over their streets, a piece of quay with a house on it, each in a bubble of air that wants
// up, on a chain that a giant clam holds in its mouth. Two houses hang over the two gates; the nets that close the gates are tied to them. Enough of the seafolk down, the clam opens, its pearl is shot, it lets go: the house goes up
// with whoever lives there, takes the net along, and the way is open. In the court before the palace hangs the town hall, on four chains.
// What the water does with everybody: swim.js. The chimneys blow bubbles as big as a cart: shot, one falls in on itself and pulls in whoever is near; jumped on, it throws you up.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { gnome } from './rules_ch1.js';
import { animateCharacter } from './character.js';
import { Pearl } from './pearls.js';
import { Under } from './under.js';
import { Swim } from './swim.js';
import { Bubbles } from './bubbles.js';
import { Chains } from './chains.js';
import { SeaNet } from './seanet.js';
import { Shoals } from './shoals.js';
import { stance } from './kin.js';
import { bubbles } from './kin_sea.js';
import * as S from './props_sea.js';
import * as H from './props_harbor.js';
import * as K from './props_sunk.js';
import { crown } from './props_throne.js';
import { shapeId } from './world.js';
import { Body3D } from './body3d.js';
import { isFolk, loadFolk } from './folk.js';
import { SURF, G1, G2, IN, RING, HALL, KING, HOMES, MID, NETY, CLAMS, SUNK, astray, place, wide, WEED, VENTS, SQUARE, COURT } from './ch7_reef.js';
const DG = 57.2958, TAU = Math.PI * 2, AT = [0.30, 0.60, 0.70, 0.80, 0.90, 1], WHERE = ['behind the gate', 'behind the gate', 'in the court', 'in the court', 'in the court', 'in the court'], _a = V3(), _b = V3(), _c = V3();
// where they come from: from behind the houses, all along the streets. [x, y, how high over the ground, which part]
const RIM = [...HOMES.map((h) => [h.x + h.e * (h.r * 0.7 + 330), h.y, 260 + (h.w === 't' ? 420 : 160), place(h.y)]), ...[[-3000, -11600], [3000, -11600], [0, -12300]].map(([x, y]) => [x, y, 700, 0]), ...[[-2600, 11700], [2600, 11700]].map(([x, y]) => [x, y, 900, 2])];
const BR = 110, GROW = 1.5, RISE = 205, BTOP = 1650, SUCK = 470;      // the bubbles out of the chimneys: how big, how long they take to grow, how fast they rise, how high they get, how far they pull
export class SunkenCity extends Journey {
  build() {
    const g = this.g, top = this.abs(0, 0, SURF).y; this.off = this.off || []; this.credit = true; this.k = 0; this.go1 = 0; this.freed = [0, 0, 0, 0, 0, 0]; this.top = top;
    this.un = new Under(this, { top, reach: 9000, hi: 0x8fe0d6, mid: 0x2f9aa6, deep: 0x0c3a52, net: 0.55 }); this.off.push(() => this.un.off());
    this.sw = new Swim(this, { top, astray, flow: (p, out) => this.flow(p, out), balls: () => this.balls, maxY: () => this.maxY }); this.off.push(() => this.sw.off());
    for (const [x, y] of VENTS) this.un.string(x, y, 90, { n: 10, r: 9, h: 1500, w: 60 }); this.un.string(SQUARE[0], SQUARE[1], 800, { n: 34, r: 11, h: 1500, w: 80 }); for (let k = 0; k < 12; k++) { const L = WEED.filter(([, y], i) => i % 4 === k % 4 && (y < -3700 ? 0 : y < 4300 ? 1 : 2) === Math.floor(k / 4)); if (L.length) this.un.grow(S.kelp(900, k), L, 900, 120); } this.un.stream({ y: RING.y, rx: RING.rx, ry: RING.ry, w: RING.w * 0.8, v: RING.v, n: 260 });
    this.big = new Bubbles(this.root, 14, 14); this.sm = new Bubbles(this.root, 40, 5, 1); this.ch = new Chains(this, 330); this.off.push(() => { this.big.off(); this.sm.off(); this.ch.off(); });
    // ---- the nets, and what they hold shut
    this.nets = NETY.map((y, i) => { const N = new SeaNet(this, { y, w: 3400, z0: this.gh(0, y) - 60, top: SURF, topY: top }); this.off.push(() => N.off()); void i; return N; }); this.shutA = NETY.map((y) => this.wall(0, y, 3400, 90, 1500, 0, 0, true)); this.netA = [false, false];
    // ---- the houses that hang there
    this.B = SUNK.map(([hs, q, x, y, z, r, yaw, step, to], i) => this.house(i, hs, q, x, y, z, r, yaw, step, to)); { const [x, y] = HALL; this.H = this.house(9, null, 2, x, y, 1660, 1120, 0, 5, null); this.B.push(this.H); }
    // ---- the clams
    CLAMS.forEach(([x, y], i) => { const e = x ? Math.sign(x) * 0.42 : 0, n = V3(e, 0, -1).normalize(), l = 780; this.bud({ at: AT[i], last: i === 5, as: Pearl, s: i < 2 ? 1.7 : 1.5, k: i % 3, hp: i < 2 ? 9 : 10, p: this.w(x, y, 96), n, stand: this.w(x + n.x * l, y + n.z * l, 90), ready: () => this.k >= Math.min(2, i), where: WHERE[i], then: ['Then shoot the pearl behind the gate. It holds the house and the net.', 'Then shoot the pearl behind the gate. It holds the houses and the net.', 'Then shoot a pearl in the court. The four pearls hold the town hall.', '', '', ''][i], done: () => this.cue('free', i) }); }); this.after = 'Kill the rest of the enemies.';
    // ---- and one who has no business here
    this.soon(() => shapeId(...crown())); this.kg = { on: false, t: 0, hop: 0, s: 2, up: 0, v: 0 }; g.actorDraw = (b) => { const Q = this.kg; if (Q.B && Q.B.visible) Q.B.draw(b.batch || b, b.fx || b, b.add || b, true); }; this.off.push(() => { g.actorDraw = null; });
    // ---- the chimneys and their bubbles
    this.V = VENTS.map(([x, y], i) => { const T = this.target({ x, y, z0: 0, r: BR * 0.8, h: BR * 1.7, hp: 0.6, col: [0.8, 1, 1] }); T.st = 1; T.vent = i; T.pos.y = -9e4; return { T, i, p: this.w(x, y, 60), b: null, w: 1 + i * 0.75 % 6 }; });
    // ---- who lives here
    this.sh = new Shoals(this, { schools: [{ k: 0, n: 34, r: 190, v: 210, at: [[-1500, -8900, 420], [900, -9300, 520], [1700, -7800, 380], [700, -6600, 460], [-1300, -7000, 560]] }, { k: 1, n: 44, r: 240, v: 330, at: [[2500, -500, 520], [1700, 1900, 620], [-1400, 2100, 480], [-2500, -400, 700], [-1500, -2900, 520], [1600, -2950, 640]] }, { k: 2, n: 30, r: 170, v: 190, at: [[-900, 5300, 300], [-2500, 6900, 460], [-1200, 8700, 340], [1500, 8500, 420], [2500, 6500, 300], [800, 5200, 460]] }, { k: 3, n: 28, r: 180, v: 170, at: [[2900, -6400, 900], [3300, -8600, 1100], [1800, -9900, 800], [2000, -7600, 700]] }, { k: 1, n: 40, r: 260, v: 380, at: [[-3300, 4400, 1300], [-1000, 6000, 2700], [2900, 7400, 2900], [3600, 9600, 1700], [0, 10000, 2400], [-3000, 8300, 2600]] }], rays: [{ at: [[-2600, -9400, 1500], [600, -8200, 1900], [2900, -9500, 1600], [1200, -10900, 1800]], k: 1.1 }, { at: [[-3800, -1800, 1700], [-800, -3300, 1500], [3600, -1500, 1900], [2900, 1700, 1600], [-1500, 1500, 2000]], k: 1.25 }, { at: [[-3500, 9000, 1500], [-3300, 6000, 1900], [-2000, 5000, 1400], [-2100, 8800, 1700]], k: 1 }], whale: [[9500, -14000, 3000], [4200, -7600, 3350], [-1400, -2800, 3500], [-3600, 3600, 3450], [2200, 8600, 3500], [9000, 13500, 3000]], first: 9, every: 70 }); this.off.push(() => this.sh.off());
    this.col = this.un.column(HALL[0], HALL[1], 1250); this.gush = [this.un.column(CLAMS[0][0], CLAMS[0][1] + 60, 420, 200), this.un.column(CLAMS[1][0], CLAMS[1][1] + 60, 420, 200)];
    // ---- in from above
    { const P = g.player, n = 3150; if (!P.dead) { P.pos.y += n; P.pitch = -0.42; P.vel.set(0, 0, 0); this.sw.dive = true; P.invuln = Math.max(P.invuln || 0, 3); } }
  }
  // ================================================================ a house in its bubble
  house(i, hs, q, x, y, z, r, yaw, step, to) {
    const G = new THREE.Group(), gz = this.gh(x, y), B = { i, G, x, y, z0: gz + z, r, step, st: 0, h: 0, v: 0, t: 0, ph: i * 1.9, yaw: -yaw / DG, C: [], tx: 0, tz: 0, ax: 0, az: 0, men: [] }; G.rotation.order = 'YXZ'; this.root.add(G); const total = hs ? Math.max(...hs.map((k) => H.HOUSE[k][2])) : K.HALLH, fl = (B.fl = -(total - K.QUAYS[q][2]) / 2); B.q = q; this.piece(K.quay(q), G, 0, 0, fl);
    if (hs) { let u = -hs.reduce((a, k) => a + H.HOUSE[k][0] + 30, 0) / 2; for (const k of hs) { const w = H.HOUSE[k][0] + 30; this.piece(H.house(k), G, u + w / 2, 40, fl); this.piece(H.houseGlow(k), G, u + w / 2, 40, fl, 0, 1, 1).userData.noShadow = true; u += w; } } else { this.piece(K.hall(), G, 0, 60, fl); this.piece(K.hallGlow(), G, 0, 60, fl, 0, 1, 1).userData.noShadow = true; }
    B.p = this.abs(x, y, gz + z); B.b = this.big.add({ p: B.p, r, w: 0.012, a: 1 }); B.hit = (n, v) => { B.b.w = Math.min(0.05, B.b.w + v * 0.00003); if (!(B.sT > this.t)) { B.sT = this.t + 0.3; this.g.audio.playAt('S_BubBounce', this.g.player.pos, 0.6, 0.62); } }; if (!this.balls) this.balls = []; this.balls.push(B); this.pose(B, 0);
    // its chains: from the ring under it, or from the corners of the hall's quay
    if (hs) { const e = this.w(to[0], to[1], step < 2 && i < 2 ? 178 : -30); B.C.push({ i: step, c: this.ch.add({ a: e, b: B.ring, slack: 0.004 }) }); } else B.cor = [-1, 1, 1, -1].map((sx, j) => { const sy = j < 2 ? -1 : 1, p = V3(), [cx, cy] = CLAMS[2 + j]; const c = { l: V3(sx * 640, fl - 40, sy * 470), p }; c.p.copy(c.l).applyMatrix4(G.matrixWorld); B.C.push({ i: 2 + j, c: this.ch.add({ a: this.w(cx, cy, 170), b: p, slack: 0.012 }) }); return c; });
    // who lives there, at the edge, waving
    if (i < 2 || !hs) for (const [mx, my, k] of hs ? [[-K.QUAYS[q][0] / 2 + 90, -K.QUAYS[q][1] / 2 + 70, i * 3], [K.QUAYS[q][0] / 2 - 110, -K.QUAYS[q][1] / 2 + 60, i * 3 + 1]] : [[-420, -500, 5], [-130, -520, 6], [230, -510, 7], [560, -450, 8]]) this.soon(() => { const c = gnome(k, true), Q = new THREE.Group(); c.traverse((o) => { o.userData.noShadow = true; }); Q.position.set(mx, fl + 2, my); Q.rotation.y = Math.PI + (mx > 0 ? -0.3 : 0.3); Q.add(c); G.add(Q); B.men.push({ c, H: Q, t: k * 1.7 }); });
    return B;
  }
  pose(B, dt) {
    const t = this.t + B.ph, G = B.G; B.p.set(this.A.c[0] + B.x + 14 * Math.sin(t * 0.43), B.z0 + B.h + 22 * Math.sin(t * 0.61), this.A.c[1] + B.y + 12 * Math.sin(t * 0.37 + 1)); B.ax += (B.tx - B.ax) * Math.min(1, dt * 1.4); B.az += (B.tz - B.az) * Math.min(1, dt * 1.4); const w = B.st ? Math.exp(-0.25 * B.t) * 0.11 * Math.sin(B.t * 2.3) : 0; G.position.copy(B.p); G.rotation.set(0.022 * Math.sin(t * 0.52) + B.ax + w, B.yaw + 0.05 * Math.sin(t * 0.21) + (B.st ? 0.16 * B.t * Math.exp(-0.2 * B.t) : 0), 0.024 * Math.sin(t * 0.47 + 2) + B.az + w * 0.7); G.updateMatrixWorld(true); const f = K.ringAt(B.q) + B.fl; (B.ring = B.ring || V3()).set(0, f, 0).applyMatrix4(G.matrixWorld); if (B.cor) for (const c of B.cor) c.p.copy(c.l).applyMatrix4(G.matrixWorld);
  }
  // one of the clams has let go
  free(i, live) {
    if (this.freed[i]) return; this.freed[i] = 1; const g = this.g; if (!this.kg.on && !this.fin) { this.kg.on = true; loadFolk('gobking'); } if (this.host && live) this.reached(i < 2 ? '' : ''); for (const B of this.B) for (const q of B.C) if (q.i === i) { if (live) q.c.free(0); else q.c.on = false; }
    if (live) { const p = this.w(CLAMS[i][0], CLAMS[i][1], 160); this.loud('S_ChainGo', p, 1.5, 1); g.shakeAt(p, 260); }
    if (i < 2) { for (const B of this.B) if (B.step === i) { if (!live) { this.houseOut(B); continue; } B.st = 1; B.t = B.i < 2 ? 0 : -0.5 - 0.35 * B.i; } if (!live) { this.nets[i].lift(9999); this.through(i, false); } if (live) { this.loud('S_NetUp', this.w(0, NETY[i], 700), 1.3, 1); this.go1 = this.t; this.gush[i].go(); this.gs = [i, this.t + 3.2]; } }
    else { const L = [2, 3, 4, 5].filter((j) => !this.freed[j]), B = this.H; if (L.length) { let x = 0, y = 0; for (const j of L) { x += Math.sign(CLAMS[j][0]); y += j < 4 ? -1 : 1; } B.tx = clamp(y / L.length, -1, 1) * 0.13; B.tz = -clamp(x / L.length, -1, 1) * 0.13; B.lift = 70 * (4 - L.length); if (live) { B.b.w = 0.05; this.loud('S_HallCreak', B.p, 1.6, 0.9 + 0.08 * (4 - L.length)); for (const q of B.C) if (!q.c.O) q.c.jolt = 1; } for (const Q of this.B) if (Q.step === i) { if (live) { Q.st = 1; Q.t = -1; } else this.houseOut(Q); } } else this.end(live); }
  }
  // King Pipsqueak, who sailed off in his crown at the end of level 30 and drifted past the harbor in 31: here it has gone down with him. It sits fast between two rocks, and he in the last of his air. He goes up with the rush at the end
  kingTick(dt) {
    const Q = this.kg, g = this.g; if (!Q.on || Q.up > 6000) { if (Q.B) Q.B.visible = false; return; } Q.t += dt; if (!Q.m) { const [x, y] = KING, z = this.gh(x, y); Q.z = z; Q.p = this.abs(x, y, z + 40); Q.f = V3(); Q.c = V3(); Q.m = this.piece(crown(), this.root); Q.m.rotation.order = 'YXZ'; Q.m.scale.setScalar(1.5); Q.b = this.big.add({ p: Q.c, r: 420, w: 0.02, a: 1 }); Q.ball = { p: Q.c, r: 420, hit: () => { Q.b.w = 0.06; if (Q.hop <= 0) { Q.hop = 1.1; this.loud('S_KingWhee', Q.c, 1.3, 1.1); } } }; this.balls.push(Q.ball); }
    if (!Q.B && isFolk('King')) { Q.B = new Body3D('King', 1.0, [1, 1, 1], null, 0); Q.B.visible = true; }
    if (this.fin && this.fin.t > 2.0 && this.fin.t < 50) { Q.v = Math.min(820, Q.v + 330 * dt); if (!Q.up) this.loud('S_KingWhee', Q.c, 1.5, 0.95); Q.up += Q.v * dt; const i = this.balls.indexOf(Q.ball); if (i >= 0) this.balls.splice(i, 1); if (Q.p.y + Q.up > this.top + 500) { Q.up = 1e4; Q.m.visible = false; Q.b.a = 0; return; } } else if (this.fin && this.fin.t >= 50) { Q.up = 1e4; Q.m.visible = false; Q.b.a = 0; return; }
    const u = Math.min(1, Q.up / 300), T = this.t; Q.hop = Math.max(0, Q.hop - dt); Q.b.w += (0.02 - Q.b.w) * Math.min(1, dt * 1.2); const y = Q.p.y + Q.up + 14 * u * Math.sin(T * 1.7); Q.m.position.set(Q.p.x, y - 36 - 46 * (1 - u), Q.p.z); Q.m.rotation.set(0.20 * (1 - u) + 0.08 * u * Math.sin(T * 1.3), 0.14 + 0.5 * u * Math.sin(T * 0.6), -0.24 * (1 - u) + 0.08 * u * Math.sin(T * 1.7)); Q.c.set(Q.p.x, y + 170, Q.p.z);
    if (Q.B) { const c = g.player.pos; Q.f.set(Q.p.x, y + 74 - 40 * (1 - u) + 26 * Math.max(0, Math.sin(Q.hop * 9)) * (Q.hop > 0 ? 1 : 0), Q.p.z); Q.B.yaw3 = Math.atan2(c.x - Q.p.x, c.z - Q.p.z); const yw = Q.B.yaw3; Q.B.visible = Q.c.distanceToSquared(g.camera.position) < 8e7; if (Q.B.visible) { Q.B.tick(dt, Q.f, { vel: V3(), grounded: true, stagger: false, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, digging: 0, frenzy: 0, speedRef: 600, look: c, stance: { n: Q.hop > 0 || u > 0.5 ? 'held' : 'cheer', t: Q.t } }); Q.B.yaw3 = yw; } }
    if ((Q.s -= dt) <= 0) { Q.s = rnd(5, 9); if (Q.c.distanceToSquared(g.player.pos) < 1.4e7) this.loud('S_KingSqueak', Q.c, 1.1, rnd(0.92, 1.0)); }
  }
  // the net is up: the way is open
  through(i, live) { if (this.netA[i]) return; this.netA[i] = true; this.shutA[i](); this.k = Math.max(this.k, i + 1); if (live) { this.g.navRebuild && this.g.navRebuild(this.g.player.pos); } }
  get maxY() { return this.netA[0] ? (this.netA[1] ? 1e9 : this.A.c[1] + NETY[1] - 70) : this.A.c[1] + NETY[0] - 70; }
  rise(B, dt) {
    B.t += dt; if (B.t < 0) return; if (B.t - dt < 0 || (B.t < 0.1 && !B.said)) { B.said = true; if (B.i < 3 || B.i === 9) { this.loud('S_HouseUp', B.p, 1.7, B.i === 9 ? 0.8 : 1); this.loud('S_GnomeCheer', B.p, 1.1, 1); } }
    const big = B.i === 9, m = big ? 620 : 900; B.v = Math.min(m, B.v + (big ? 120 : 210) * dt * Math.min(1, 0.3 + B.t * 0.4)); B.h += B.v * dt; B.tx = B.tz = 0; B.b.w = 0.014 + 0.03 * Math.exp(-B.t * 0.5); if (B.i < 2) this.nets[B.i].lift(B.h * 1.25);
    if (Math.random() < dt * (big ? 34 : 16) && B.p.distanceToSquared(this.g.camera.position) < 6e7) { const a = Math.random() * TAU, r = B.r * 0.8 * Math.sqrt(Math.random()); this.g.fx.add({ pos: V3(B.p.x + Math.cos(a) * r, B.p.y - B.r * 0.9, B.p.z + Math.sin(a) * r), vel: V3(rnd(-40, 40), rnd(60, 220), rnd(-40, 40)), life: rnd(1.4, 2.6), size0: rnd(20, 60), size1: rnd(30, 80), c0: [0.88, 1, 1, 0.55], c1: [0.9, 1, 1, 0], tex: 'FX_Bubble', kind: 'sprite' }); }
    if (!B.out && B.p.y > this.top - B.r * 0.7) { B.out = true; if (B.t < 40) { this.un.ripple(B.p.x, B.p.z, B.r * 4.2); this.loud('S_SurfaceOut', B.p, 1.5, big ? 0.8 : 1); } } if (B.p.y > this.top + B.r * 1.5) this.houseOut(B);
  }
  houseOut(B) { B.st = 2; B.G.visible = false; B.b.a = 0; for (const q of B.C) q.c.on = false; const i = this.balls.indexOf(B); if (i >= 0) this.balls.splice(i, 1); }
  // ================================================================ where people are
  place(p) { return place(this.loc(p)[1]); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  spawnD() { return 1900; }
  capK() { return 1.5; } fillK() { return 1.2; } crowdK() { return 1.4; }
  holdOpen() { return this.fin && this.fin.t < 9.5 ? 'The town hall is on its way up. The portal home opens in front of the palace.' : ''; }
  gateMark(i) { return { pos: this.w(0, NETY[i], 420), at: this.w(0, NETY[i] + 300, 90), text: 'Go through the gate' }; }
  mark() { const w = this.place(this.g.player.pos); if (w < this.k && !this.fin) return this.gateMark(w); return this.budMark(); }
  panel() {
    if (this.fin) return null; const w = this.place(this.g.player.pos); if (w < this.k) return { title: 'GOAL', text: 'Go through the gate', prog: '', frac: 0, how: '' };
    const Q = this.budPanel(); if (Q && Q.text === 'Kill all enemies') { const t = this.t - this.go1; if (this.k === 0 && t < 26) Q.how = 'Press jump in the water to swim up. Hold slide to sink fast.'; else if (this.k === 0 && t < 44) Q.how = 'Shoot a big bubble: it pulls enemies in and hurts them. Jump on one to bounce.'; else if (this.k === 1 && t < 24) Q.how = 'The current around the market carries you along.'; }
    if (Q && this.k === 2 && this.budLit) { const n = [2, 3, 4, 5].filter((j) => !this.freed[j]).length; Q.how = n > 1 ? `${n} pearls still hold the town hall.` : 'This is the last pearl.'; } return Q;
  }
  // ================================================================ the water: a current round the market
  flow(p, out) { const [x, y] = this.loc(p), z = p.y - this.T_.H(p.x, p.z), u = x / RING.rx, v = (y - RING.y) / RING.ry, q = Math.hypot(u, v); if (q > 0.6 && q < 1.4 && z < 1500) { const l = Math.hypot(u / RING.rx, v / RING.ry), d = Math.abs(q - 1) * q / (l || 1e-9), k = clamp(1 - (d - RING.w * 0.6) / (RING.w * 0.4), 0, 1) * clamp((1500 - z) / 500, 0, 1); if (k > 0) { let tx = -v * RING.rx, ty = u * RING.ry; const t = Math.hypot(tx, ty) || 1; tx /= t; ty /= t; out.x += tx * RING.v * k; out.z += ty * RING.v * k; } } return out; }
  // ================================================================ the horde: over the roofs
  spawnAt() { return null; }
  // Whoever walks would be left behind here, the swimmers and the current are faster than they are: they dig out of the sand not far off, by preference where you are going, and one who has lost you digs in and comes up again
  people() { const g = this.g; return [g.player, ...g.net.ghosts.values()].filter((T) => T && T.pos && !T.dead); }
  dig(Ps) {
    const g = this.g, T = Ps[Math.floor(Math.random() * Ps.length)], v = T.vel, a0 = v && Math.hypot(v.x, v.z) > 200 ? Math.atan2(v.z, v.x) : Math.atan2(-Math.cos(T.yaw || 0), -Math.sin(T.yaw || 0));
    for (let i = 0; i < 26; i++) { const a = a0 + rnd(-1.3, 1.3) * (1 + i / 16), r = rnd(1050, 1700), x = T.pos.x + Math.cos(a) * r, z = T.pos.z + Math.sin(a) * r, [cx, cy] = g.cellOf(x, z); if (!g.navFree(cx, cy) || !(g.navDist[cy * g.navW + cx] < 1e8) || Ps.some((q) => Math.hypot(q.pos.x - x, q.pos.z - z) < 1000)) continue; const y = this.T_.H(x, z); if (!g.phys.overlapsCapsule(V3(x, y + 110, z), 44, 90)) return V3(x, y, z); }
    return null;
  }
  lost(dt) {
    if ((this.lostT = (this.lostT || 0) - dt) > 0 || !this.host || this.fin) return; this.lostT = 0.4; const g = this.g, Ps = this.people(); if (!Ps.length) return;
    for (const E of g.enemies) { if (E.dead || E.isBoss || E.anchored || E.remote || E.sw || E.emerge > 0 || E.windup > 0 || E.burrowed || !E.grounded || E.def.model === 'Hoarder' || (E.k && E.k.t >= 0) || this.sw.can(E)) continue; if (Ps.some((q) => q.pos.distanceToSquared(E.pos) < 6.8e6 || g.phys.lineOfSight(q.pos, E.pos))) continue; const p = this.dig(Ps); if (!p) return; E.pos.set(p.x, p.y + E.half + 2, p.z); E.vel.set(0, 0, 0); E.emerge = E.emergeDur = 1.2; E.pud = false; E.lostT = E.stuck = 0; return; }
  }
  born(E) { if (this.fin || E.isBoss || E.anchored) return; if (!this.sw.can(E)) { const Q = this.people(), p = !Q.length || E.ai === 'Flyer' || E.def.model === 'Hoarder' ? null : this.dig(Q); if (p) E.pos.set(p.x, p.y + E.half + 2, p.z); return; } const Ps = this.players(); if (!Ps.length) return; const e = this.rim(Ps[Math.floor(Math.random() * Ps.length)], Ps); if (!e) return; const [x, y, z] = e, p = this.w(x + rnd(-160, 160), y + rnd(-160, 160), z + rnd(-60, 200)), roof = this.sw.roof(p.x, p.z); p.y = Math.max(p.y, roof + E.half + 60); E.fromRim = true; this.sw.start(E, p, V3(-Math.sign(x) * 120, 300, 0)); }
  rim(p, Ps) {
    const [px, py] = this.loc(p), w = Math.min(this.k, this.place(p)), f = this.g.player, yw = f.yaw || 0, dx = -Math.sin(yw), dz = -Math.cos(yw); let best = null, bs = -1e9;
    for (let i = 0; i < 24; i++) { const e = RIM[Math.floor(Math.random() * RIM.length)], [x, y] = e; if (e[3] > this.k || Math.abs(e[3] - w) > (this.netA[Math.min(e[3], w)] ? 1 : 0)) continue; const d = Math.hypot(x - px, y - py); if (d > 5200 || !Ps.every((q) => { const [a, b] = this.loc(q); return Math.hypot(a - x, b - y) > 1100; })) continue; if (((x - px) * dx + (y - py) * dz) / d < -0.4 && d < 2000) continue; const s = -Math.abs(d - 1900) * 0.6 + rnd(0, 900); if (s > bs) { bs = s; best = e; } } return best;
  }
  // ================================================================ the bubbles out of the chimneys
  ready(T) { return T.vent !== undefined ? T.st === 0 && T.age > GROW * 0.6 : super.ready(T); }
  struck(T, dir, at, dmg) { if (T.vent !== undefined) { T.jolt = 1; return; } super.struck(T, dir, at, dmg); }
  broke(T, dir) { if (T.vent !== undefined) { this.set(T, 1, [Math.round(T.pos.x - this.A.c[0]), Math.round(T.pos.y), Math.round(T.pos.z - this.A.c[1])]); return; } super.broke(T, dir); }
  changed(T, old, arg, live) {
    if (T.vent === undefined) { super.changed(T, old, arg, live); return; } const v = this.V[T.vent]; if (T.st === 0) { v.t0 = this.t - (live ? 0 : rnd(1, 6)); if (!v.b) v.b = this.sm.add({ r: 1, w: 0.03 }); if (live && v.p.distanceToSquared(this.g.player.pos) < 9e6) this.loud('S_BubGrow', v.p, 0.7, rnd(0.92, 1.08)); return; }
    if (v.b) { this.sm.drop(v.b); v.b = null; } v.w = rnd(2.4, 5.5); if (live && Array.isArray(arg)) this.burst_(this.abs(+arg[0] || 0, +arg[2] || 0, +arg[1] || 0));
  }
  // it falls in on itself, and the water after it: whoever is near is dragged to where it was, and then it bangs
  burst_(p) {
    const g = this.g; this.loud('S_BubPop', p, 1.5, rnd(0.94, 1.06)); for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, u = rnd(-1, 1), c = Math.sqrt(1 - u * u), d = V3(Math.cos(a) * c, u, Math.sin(a) * c); g.fx.add({ pos: p.clone().addScaledVector(d, SUCK * rnd(0.5, 0.95)), vel: d.clone().multiplyScalar(-SUCK * 3.4), life: 0.22, size0: rnd(8, 20), size1: 5, c0: [0.8, 1, 1, 0.8], c1: [0.9, 1, 1, 0.2], tex: 'FX_Disc', kind: 'sprite' }); }
    this.pops = this.pops || []; this.pops.push({ p, t: 0 }); if (!this.host) return; for (const E of g.enemies) { if (E.dead || E.isBoss || E.anchored || E.burrowed) continue; const d = Math.hypot(E.pos.x - p.x, E.pos.z - p.z, (E.pos.y - p.y) * 0.6); if (d > SUCK + E.radius) continue; const q = p.clone().sub(E.pos); if (E.sw) E.sw.v.copy(q).multiplyScalar(4.2); else E.applyKnock(q.setY(0).normalize().multiplyScalar(Math.min(900, d * 2.2)).add(V3(0, 260, 0))); }
  }
  popTick(dt) { if (!this.pops) return; const g = this.g; this.pops = this.pops.filter((q) => { q.t += dt; if (q.t < 0.2) return true; g.fx.add({ pos: q.p.clone(), vel: V3(0, 0, 0), life: 0.2, size0: 150, size1: 560, c0: [0.85, 1, 1, 0.5], c1: [0.8, 1, 1, 0], tex: 'FX_Puff', kind: 'sprite' }); for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, u = rnd(-0.8, 1), c = Math.sqrt(Math.max(0, 1 - u * u)), v = rnd(260, 980), z = rnd(12, 46); g.fx.add({ pos: q.p.clone(), vel: V3(Math.cos(a) * c * v, u * v, Math.sin(a) * c * v), drag: 3.2, gravity: -320, life: rnd(0.7, 1.7), size0: z, size1: z * 1.25, c0: [0.88, 1, 1, 0.85], c1: [0.9, 1, 1, 0], tex: 'FX_Bubble', kind: 'sprite' }); } g.shakeAt(q.p, 180); if (this.host) for (const E of [...g.enemies]) { if (E.dead || E.anchored || E.burrowed) continue; const d = Math.hypot(E.pos.x - q.p.x, E.pos.z - q.p.z, (E.pos.y - q.p.y) * 0.5); if (d < SUCK * 0.86 + E.radius) this.smash(E, d < SUCK * 0.6 ? 1 : 0.6, E.pos.clone().sub(q.p).normalize()); } return false; }); }
  vents(dt) {
    const g = this.g, P = g.player, far = 2.2e7; for (const v of this.V) { const T = v.T; if (T.st === 1) { T.pos.y = -9e4; if (this.host && this.on && !this.fin && (v.w -= dt) <= 0) { if (this.near(v.p, 4200)) this.set(T, 0); else v.w = 1; } continue; }
      const t = (T.age = this.t - (v.t0 || 0)), gr = ease(t / GROW), u = Math.max(0, t - GROW), y = u * RISE * Math.min(1, 0.4 + u * 0.5), b = v.b; if (!b) continue; T.pos.set(v.p.x + 34 * Math.sin(this.t * 0.9 + v.i) * Math.min(1, u), v.p.y + BR * gr * 0.9 + y, v.p.z + 30 * Math.cos(this.t * 0.7 + v.i * 2) * Math.min(1, u)); T.jolt = Math.max(0, (T.jolt || 0) - dt * 4); b.p.copy(T.pos); b.r = BR * (0.15 + 0.85 * gr); b.sq = (b.sq || 0) * Math.exp(-6 * dt); b.k = (u > 0 ? 1 : 1 + 0.25 * Math.sin(Math.PI * gr)) * (1 - 0.35 * (b.sq || 0) * Math.cos((b.st || 0) * 22)); b.st = (b.st || 0) + dt; b.w = 0.03 + 0.05 * T.jolt + 0.05 * (b.sq || 0); b.a = v.p.distanceToSquared(g.camera.position) < 9e7 ? 1 : 0;
      if (y > BTOP && this.host) { this.set(T, 1, 0); continue; }
      // a player who comes down on one is thrown up
      if (!P.dead && gr > 0.9 && P.pos.distanceToSquared(T.pos) < far) { const dx = P.pos.x - T.pos.x, dz = P.pos.z - T.pos.z, h = Math.hypot(dx, dz), dy = P.pos.y - 90 - T.pos.y; if (h < BR + 34 && dy > -BR * 0.2 && dy < BR + 26 && P.vel.y < 60) { P.vel.y = 1120; P.grounded = false; P.launchedT = Math.max(P.launchedT || 0, 0.4); P.timeSinceJump = 0; P.slAir = true; b.sq = 1; b.st = 0; P.play('S_BubBounce', 0.9, 1, 0.06); bubbles(g, P.pos.clone().add(V3(0, -90, 0)), 0.8); } } }
  }
  // ================================================================ the end: the town hall goes up, and the water that rushes in after it takes the rest of them along
  end(live) { if (this.fin) return; this.fin = { t: live ? 0 : 99, r: 0, bell: 0 }; this.won = true; const B = this.H; B.st = 1; B.t = live ? -1.1 : 99; B.tx = B.tz = 0; for (const v of this.V) if (v.b) { this.sm.drop(v.b); v.b = null; v.T.st = 1; } if (live) this.loud('S_HallCreak', B.p, 1.8, 0.8); }
  finTick(dt) {
    const F = this.fin, g = this.g; F.t += dt; if (F.t > 60) return; const c = this.w(...HALL), P = g.player;
    if (F.t > 0.6 && F.bell < 5 && F.t > 0.6 + F.bell * 1.35) { F.bell++; this.loud('S_TownBell', this.H.p, 1.7, 1); }
    // the rush: it starts in the middle of the court and runs out to the walls
    if (F.t > 1.2) { if (!F.go) { F.go = true; this.col.go(); this.loud('S_UpRush', c, 1.8, 1); g.shakeAt(c, 520); } F.r = Math.min(9000, (F.t - 1.2) * 2300); if (this.host) for (const E of [...g.enemies]) { if (E.dead || E.swept) continue; if (Math.hypot(E.pos.x - c.x, E.pos.z - c.z) > F.r) continue; E.swept = F.t; if (E.sw) E.sw.v.set(rnd(-200, 200), 1300, rnd(-200, 200)); else { E.collides = false; E.heldT = 0; E.vel.set(rnd(-160, 160), 1200, rnd(-160, 160)); E.launched = 1.4; } } if (this.host) for (const E of [...g.enemies]) if (!E.dead && E.swept && F.t - E.swept > 0.32) this.smash(E, 4, V3(0, 1, 0));
      if (F.t > 7 && !F.calm) { F.calm = true; this.col.stop(); } }
    // and when it is quiet again somebody sings, up in the palace, and there is light behind the great window
    if (F.t > 7.2 && F.t < 16) { const q = this.abs(0, 10880 - 130, this.gh(0, 10300) + 1670); if (!F.sang) { F.sang = true; this.loud('S_SirenFar', q, 1.7, 1); } const k = ease((F.t - 7.2) / 1.6) * (1 - ease((F.t - 13.4) / 2.4)); g.fx.halo(q, [1, 0.80, 0.46], 1500 * (0.7 + 0.3 * k), 0.40 * k, 0.10); g.fx.halo(q, [1, 0.90, 0.68], 760, 0.30 * k, 0.05); } void P;
  }
  // ================================================================ what everyone is told
  extra() { return [this.freed.join('')]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; const s = String(a[0] || ''); for (let i = 0; i < 6; i++) if (s[i] === '1') this.free(i, false); }
  cued(kind, a) { if (kind === 'free') { this.free(clamp(a | 0, 0, 5), true); return; } super.cued(kind, a); }
  bot() { const K = this.budLit; if (K) return { at: K.front(), look: K.T.pos, shoot: true }; if (this.behind()) return { at: this.w(0, NETY[this.place(this.g.player.pos)] + 500, 90) }; return null; }
  frame(dt) {
    super.frame && super.frame(dt); const g = this.g, cam = g.camera.position; for (const B of this.B) { if (B.st === 2) continue; if (B.st === 1) this.rise(B, dt); else if (B.lift && B.h < B.lift) B.h = Math.min(B.lift, B.h + dt * 60); B.b.w += (0.012 - B.b.w) * Math.min(1, dt * 0.8); this.pose(B, dt); const near = B.p.distanceToSquared(cam) < 3.2e7; for (const M of B.men) { M.H.visible = near; if (near) this.wave_(M, dt, B.st === 1); } }
    for (let i = 0; i < 2; i++) { const N = this.nets[i]; N.tick(dt); if (!this.netA[i] && N.up) this.through(i, true); }
    if (this.gs && this.t > this.gs[1]) { this.gush[this.gs[0]].stop(); this.gs = null; } this.vents(dt); this.popTick(dt); if (this.fin) this.finTick(dt); this.big.tick(this.t); this.sm.tick(this.t); this.ch.tick(dt); this.sh.tick(dt); this.un.tick(dt, g.camera); this.sw.frame(dt); this.lost(dt); this.kingTick(dt);
  }
  wave_(M, dt, glad) { M.t += dt * (glad ? 1.4 : 1); animateCharacter(M.c, M.t, 0, { preview: true, rest: true }); const r = M.c.userData.rig, k = glad ? 1 : clamp((Math.sin(M.t * 0.7) - 0.1) * 2.5, 0, 1); if (r) { r.armR.rotation.x += (-2.7 + 0.35 * Math.sin(M.t * 9) - r.armR.rotation.x) * k; r.armR.rotation.z += (0.15 - r.armR.rotation.z) * k; r.armL.rotation.x += (-2.5 + 0.35 * Math.sin(M.t * 9 + 1) - r.armL.rotation.x) * k * 0.9; } M.c.position.y = 12 * k * Math.abs(Math.sin(M.t * 6)); }
}
void COURT; void MID; void wide; void G1; void G2; void IN; void stance; void _a; void _b; void _c;
addRules({ reef: { rule: SunkenCity, name: 'The Sunken City', line: 'Kill all enemies, then shoot the pearl.', goal: null, piece: ['The palace court', ''] } });
