// (NOTES 456) Chapter 2, the Wildwood: what each of its maps does with the horde you put down.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, TAU, rnd, clamp } from './rules_journey.js';
import { shape } from './propkit.js';
import { OldOne } from './oldone.js';
import { Shafts } from './shafts.js';
import * as W from './props_wild.js';
import { PATH, OAK, GORGE, HOLD, BIRCH, GATE, WILLOW, RING, MOOT, OAKWAY, mid, wide } from './ch2_wood.js';

const lerp = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), BRIAR = [[0.2, 0.15, 0.2], [0.32, 0.24, 0.3], [0.76, 0.24, 0.32], [0.14, 0.1, 0.13]], LEAFC = [[0.5, 0.66, 0.24], [0.66, 0.78, 0.34], [0.85, 0.66, 0.26]];

// ================================================================== the Sleeping Wood
// Three trees that were asleep, each pegged down with briars. The share of the horde that is down snaps them, one by one.
const CUT = [0, 0.26, 0.31, 0.67, 1], ARCS = [[1230, 640, 640], [1010, 760, 760], [800, 900, 820], [590, 960, 760], [380, 930, 720], [170, 960, 740], [-20, 1040, 780], [-830, 1130, 820], [-1000, 1290, 900], [-1190, 1360, 930], [-1390, 1360, 930], [-1590, 1260, 880]], NAMED = ['the oak', 'the birch', 'the willow'];
export class SleepingWood extends Journey {
  build() {
    this.fr = 0; this.k = 0; this.oakSt = 0; this.stT = 0; this.nextStomp = [4, 3]; this.fallen = []; this.done = [false, false, false]; this.free_ = [-1, -1, -1]; this.mote = 0;
    // the oak, on its back right across the lane; what blocks the way is it
    const oak = new OldOne(this, 0, OAK.x, OAK.y, OAK.a, 'lie'), birch = new OldOne(this, 1, BIRCH.x, BIRCH.y, BIRCH.a, 'up'), willow = new OldOne(this, 2, WILLOW.x, WILLOW.y, WILLOW.a, 'sit'); this.ones = [oak, birch, willow]; this.ones.forEach((O, i) => { O.onStep = (x, y, hard) => this.stepped(i, x, y, hard); });
    this.openOak = this.wall(0, OAK.y, 3300, 880, 900, 0); 
    { const up = [-1, 1].map((e) => this.block(BIRCH.x + e * 385, BIRCH.y - 40, 170, 210, 800)), T1 = this.solid(BIRCH.x, BIRCH.y, 330, 260, 1700, 700); this.openBirch = () => { for (const f of up) f(); T1.enabled = false; }; }   // you can run between its legs
    { const up = [this.block(WILLOW.x, WILLOW.y, 520, 380, 2300), ...[-1, 1].map((e) => this.block(WILLOW.x + e * 385, WILLOW.y - 560, 170, 210, 700))]; this.openWillow = () => { for (const f of up) f(); }; }
    this.openGate = this.wall(GATE.x, GATE.y, GATE.w, 260, GATE.h, 0);
    // ---- the briars
    this.vines = [[], [], []]; const o = V3(this.A.c[0], 0, this.A.c[1]);
    ARCS.forEach(([x, H, s], i) => { const G = new THREE.Group(), y0 = OAK.y - s, z0 = this.gh(OAK.x + 0, y0), q = 40 * Math.sin(i * 2.1), px = clamp(x + 0, -1700, 1500); G.position.copy(this.abs(px, y0, this.gh(px, y0))); this.root.add(G); const zf = this.gh(px, OAK.y + s) - this.gh(px, y0), g0 = this.gh(OAK.x, OAK.y) - this.gh(px, y0); void z0; const m = this.piece(W.briar('arc' + i, [[0, 0, -30], [q * 0.4, s * 0.1, H * 0.46 + g0 * 0.4], [q, s * 0.5, H * 0.95 + g0], [q * 0.6, s, H + 20 + g0], [-q * 0.5, s * 1.5, H * 0.95 + g0], [-q, s * 1.9, H * 0.46 + (g0 + zf) * 0.5], [0, s * 2, zf - 30]], 33, i + 1, { thorns: 22, roses: i % 3 === 1 ? 2 : i % 4 === 0 ? 1 : 0, M: 34 }), G); const V = { G, m, arc: 1, t: -1, st: [], at: () => this.abs(px, OAK.y, this.gh(px, OAK.y) + H) }; this.vines[0].push(V);
      for (const e of [0, 1]) { const q = this.piece(W.stake(i % 3 + 1), this.root); q.position.copy(this.w(px, OAK.y + (e ? s : -s), -14)); V.st.push(q); } });
    const line = (k, i, A, bx, by) => { const G = new THREE.Group(); G.position.copy(this.w(bx, by, 150)); this.root.add(G); const L = 1000; this.piece(W.briar('line' + i % 4, Array.from({ length: 7 }, (_, j) => { const t = j / 6; return [t * L, 26 * Math.sin(j * 1.7 + i), -90 * Math.sin(t * Math.PI) * (0.4 + 0.5 * (i % 3) / 2)]; }), 27, i % 4 + 1, { thorns: 20, roses: i % 4 < 2 ? 1 : 0, M: 26 }), G); const q = this.piece(W.stake(i % 3 + 1), this.root); q.position.copy(this.w(bx, by, -14)); this.vines[k].push({ G, A, t: -1, at: A, st: [q] }); };
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26, d = 900 + 130 * (i % 3), e = Math.cos(a) > 0 ? 1 : -1, J = i % 3, A = J === 0 ? () => birch.handAt(e > 0 ? 0 : 1) : J === 1 ? () => birch.up.localToWorld(V3(-e * 380, 2050, Math.sin(a) < 0 ? 200 : -200)) : () => birch.up.localToWorld(V3(-e * 330, 1260, Math.sin(a) < 0 ? 260 : -260)); line(1, i, A, BIRCH.x + Math.cos(a) * d, BIRCH.y + Math.sin(a) * d * 0.86); }
    for (let i = 0; i < 10; i++) { const a = -Math.PI + (i + 0.5) / 10 * Math.PI, d = 960 + 120 * (i % 3), e = Math.cos(a) > 0 ? 1 : -1, J = i % 3, A = J === 0 ? () => willow.handAt(e > 0 ? 0 : 1) : J === 1 ? () => willow.up.localToWorld(V3(-e * 380, 1950, 220)) : () => willow.up.localToWorld(V3(-e * 330, 1300, 300)); line(2, i, A, WILLOW.x + Math.cos(a) * d, WILLOW.y + Math.sin(a) * d * 0.8); }
    // ---- the gate of briar, and its two halves when it is torn
    { const G = new THREE.Group(); G.position.copy(this.w(GATE.x, GATE.y)); this.root.add(G); this.gateM = this.piece(W.briarWall(GATE.w, GATE.h, 3), G); this.halves = [-1, 1].map((e) => { const H = new THREE.Group(); G.add(H); this.piece(W.briarWall(GATE.w, GATE.h, 3, e), H); H.visible = false; return H; }); this.gateT = -1; }
    // ---- the bridge: where it lies, where it goes, and what it is when it is up
    { const S = (this.span = new THREE.Group()); this.root.add(S); this.L = GORGE.y1 - GORGE.y0 + 40; this.piece(W.span(this.L, GORGE.w), S); this.sp0 = { p: this.abs(120, -520, GORGE.bed + 160), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.42, 0.3, 0.34)) }; this.sp1 = { p: this.abs(0, GORGE.y0 - 20, GORGE.z - 26), q: new THREE.Quaternion() }; S.position.copy(this.sp0.p); S.quaternion.copy(this.sp0.q);
      this.deckB = this.solid(0, 0, GORGE.w, 760, 60); this.deckB.box.min.y = GORGE.z - 70; this.deckB.box.max.y = GORGE.z; this.deckB.enabled = false; this.rails = [-1, 1].map((e) => { const d = this.solid(e * (GORGE.w + 12), 0, 20, 760, 60); d.box.min.y = GORGE.z - 60; d.box.max.y = GORGE.z + 900; d.enabled = false; return d; });
      this.ends = [-1, 1].map((e) => { const d = this.solid(0, e * 742, GORGE.w + 60, 30, 1200, -200); return d; }); this.navG = this.shut(0, 0, GORGE.w + 130, 800); }
    // ---- light through the leaves, and what drifts in it
    { const L = []; for (let i = 0; i < 38; i++) { const y = -11300 + i * 570; if (Math.abs(y) < 900) continue; const x = mid(y) + (((i * 37) % 100) / 100 - 0.5) * wide(y) * 1.5, r = 150 + ((i * 53) % 100) * 1.7; L.push({ p: this.w(x, y, -10), r, h: 2300, tilt: [-1250, 420], a: 0.13 + 0.07 * ((i * 29) % 10) / 10 }); } this.sh = new Shafts(this.root, L, [1, 0.84, 0.46]); }
    // (NOTES 468) the knot each of the three is held by: the briars snap as the horde goes down, all but the last, and that one hangs on this
    [[-260, OAK.y - 1130], [BIRCH.x - 40, BIRCH.y - 1080], [WILLOW.x, WILLOW.y - 1160]].forEach(([x, y], k) => this.bud({ at: [0.26, 0.66, 0.94][k], last: k === 2, p: this.w(x, y, -6), s: 1.5, where: ['by the oak', 'by the birch', 'by the willow'][k], then: `Then shoot the knot that holds ${NAMED[k]}.`, ready: () => k === 0 || (k === 1 ? this.oakSt >= 5 : this.gateT > 4), done: () => this.cue('free', k) })); this.after = 'They are all awake.';
    this.lastFr = 0; this.spot = this.ones[0]; void o;
  }
  // ---- how far along each of the three is
  prog(k) { if (this.done[k]) return 1; const s = this.share(); if (k === 0) return clamp(s / CUT[1], 0, 1); if (k === 1) return clamp((s - CUT[2]) / (0.66 - CUT[2]), 0, 1); return this.cx ? Math.max(0.6, 1 - 0.4 * this.budLeft() / Math.max(1, this.n0 || 1)) : clamp((s - CUT[3]) / (0.8 - CUT[3]), 0, 1) * 0.6; }
  // ---- the host
  run(dt) {
    for (const k of [0, 1, 2]) { if (this.done[k] || k > this.k || (k === 1 && this.oakSt < 5)) continue; const V = this.vines[k], want = Math.floor(this.prog(k) * (V.length - 1) + 1e-6), gone = V.filter((v) => v.t >= 0).length; if (gone < want) { this.snapT = (this.snapT || 0) - dt; if (this.snapT <= 0) { this.snapT = 0.22; const L = V.map((v, i) => i).filter((i) => V[i].t < 0); this.cue('snap', [k, L[(gone * 5) % L.length]]); } } }
    // (NOTES 464) the oak sees to the bridge by himself: up, over to the gorge, into it, and up with the bridge, wherever anybody is
    if (this.oakSt === 2) { const [x, y] = OAKWAY[OAKWAY.length - 1]; if (Math.hypot(this.ones[0].x - x, this.ones[0].y - y) < 90) this.cue('oak', 3); }
    if (this.k === 2 && this.gateT < 0 && this.free_[1] > 0 && this.ones[1].st === 'up' && Math.abs(this.ones[1].y - (GATE.y - 640)) < 60 && this.ones[1].v < 20) this.cue('tear', 0);
    // and those that are up put a foot down where the crowd is
    this.ones.forEach((O, i) => { if (i > 1 || O.st !== 'up' || this.free_[i] < 7 || (i === 0 && (this.oakSt !== 2 || (this.stomps || 0) > 2 || this.st2)) || (i === 1 && this.gateT >= 0 && this.gateT < 5)) return; if ((this.nextStomp[i] -= dt) > 0) return; this.nextStomp[i] = 1; const at = this.w(O.x, O.y), c = this.thick(at, 1350); if (!c) return; this.nextStomp[i] = i ? 4.2 : 3.4; const [x, y] = this.loc(c); this.cue('stomp', [i, Math.round(x), Math.round(y)]); });
  }
  // where they stand thickest within r of a place
  thick(at, r) { const L = this.g.enemies.filter((E) => !E.dead && !E.isBoss && E.ai !== 'Flyer' && !(E.emerge > 0.2) && Math.hypot(E.pos.x - at.x, E.pos.z - at.z) < r), Ps = this.players(); let best = null, bn = 1; for (const E of L) { if (Ps.some((p) => Math.hypot(p.x - E.pos.x, p.z - E.pos.z) < 330)) continue; let n = 0; for (const F of L) if (Math.hypot(F.pos.x - E.pos.x, F.pos.z - E.pos.z) < 380) n++; if (n > bn) { bn = n; best = E.pos; } } return best; }
  spawnBias(x, z) { const y = z - this.A.c[1]; return this.oakSt < 5 ? (y > OAK.y && this.k ? 0.4 : 0) : this.gateT < 0 ? (y > 700 ? 0.6 : -0.3) : (y > GATE.y ? 0.7 : -0.8); }
  endReady() { return this.gateT > 4 && this.players().some((p) => p.z - this.A.c[1] > GATE.y + 200); }
  cxTick() { if (this.every('in', 2.1)) this.rush(20, 7); if (this.every('side', 3.2)) for (const [x, y] of [[-2100, 8400], [2100, 8400]]) this.burst(this.size(5), this.w(x, y), { rate: 14, r0: 60, r1: 320, emerge: 0.35 }); }
  // on the way: over the bridge to the birch, and through the gate to the willow
  past(y) { return this.players().some((p) => p.z - this.A.c[1] > y); }
  afar() { return this.k === 1 ? this.oakSt >= 5 && !this.done[1] && !this.past(900) : this.gateT > 4 && !this.done[2] && !this.past(GATE.y + 200); }
  capK() { return 1.2; }
  fillK() { return 1; }
  crowdK() { return 1.2; }
  spawnD() { return 2500; }
  bot() { if (this.k === 0) return this.w(0, OAK.y - 2600); if (this.oakSt < 5) return this.w(0, -2900); if (this.gateT < 0) return this.w(0, 2700); return this.w(0, 7500); }
  // ---- everyone
  cued(kind, a) {
    if (kind === 'snap') return this.snap(a[0] | 0, a[1] | 0);
    if (kind === 'free') return this.free(a | 0);
    if (kind === 'oak') { this.oakSt = a | 0; this.stT = 0; this.jump = null; return; }
    if (kind === 'tear') { this.gateT = 0; return; }
    if (kind === 'stomp') { const O = this.ones[a[0] | 0]; if (O && !(a[0] | 0)) this.st2 = { x: +a[1], y: +a[2], t: 0 }; else if (O) O.stomp(+a[1], +a[2]); return; }
    super.cued(kind, a);
  }
  snap(k, i, now = false) { const v = this.vines[k][i]; if (!v || v.t >= 0) return; v.t = now ? 9 : 0; if (now) { v.G.visible = false; for (const q of v.st) q.visible = false; return; } const p = v.at(), g = this.g; v.side = Math.random() < 0.5 ? -1 : 1; this.chips(p, 12, BRIAR, 720, 30); g.fx.dust(p, [0.3, 0.24, 0.28], 170); g.fx.flash(p, [1, 0.72, 0.4], 420, 0.2, true); this.loud('S_HitWall', p, 1, 1.35); this.loud('S_SwingBig', p, 0.8, 1.2); this.loud('S_Groan1', p, 0.5, 0.35); g.shakeAt(p, 420); const O = this.ones[k]; O.lid = Math.max(0.3, 1 - this.vines[k].filter((q) => q.t >= 0).length / this.vines[k].length * 0.75); O.jolt = 1; }
  free(k, now = false) {
    if (this.done[k]) return; this.done[k] = true; this.free_[k] = now ? 9 : 0; this.k = Math.min(2, k + 1); const O = this.ones[k], g = this.g; this.vines[k].forEach((_, i) => this.snap(k, i, now)); O.lid = 0.1; O.lean = O.roll = O.twist = 0;
    if (k === 0) { if (!now) { O.wake(); this.oakSt = 1; } this.openOak(); } else if (k === 1) { this.openBirch(); if (!now) O.stretch = 2.6; } else { this.openWillow(); if (!now) O.wake(); }
    if (now) return; const at = O.headAt(); this.leaves(at, 60); g.audio.play('S_Phase', 0.5); g.audio.play('S_BossRoar', 0.55, 0.42); g.shakeAt(at, 1500); if (this.host) this.each(this.w(O.x, O.y), 1000, (E) => { const q = E.pos.clone().sub(this.w(O.x, O.y)).setY(0).normalize(); this.smash(E, 0.8, q); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(560).add(V3(0, 420, 0))); });
    if (k < 2) this.reached(k ? 'The birch is awake' : 'The oak is awake'); else g.banner('THE WILLOW IS AWAKE', [1, 0.82, 0.4], 3);
  }
  stepped(i, x, y, hard) { const g = this.g, at = this.w(x, y, 10), O = this.ones[i]; if (O.fly !== null) return; g.fx.dust(at, [0.44, 0.36, 0.24], hard ? 420 : 150); g.shakeAt(at, hard ? 1100 : 420); this.loud('S_Stomp', at, hard ? 1.2 : 0.6, hard ? 0.5 : 0.62); if (hard) { this.loud('S_Slam', at, 1, 0.6); this.chips(at, 14, [[0.4, 0.3, 0.2], [0.5, 0.42, 0.24], ...LEAFC], 760, 34); } if (this.host) this.each(at, hard ? 430 : 190, (E, d) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, hard ? (d < 330 ? 1 : 0.6) : 0.7, q); if (!E.dead && !E.isBoss) E.applyKnock(q.multiplyScalar(hard ? 560 : 340).add(V3(0, hard ? 460 : 260, 0))); }); }
  leaves(at, n, r = 700) { for (let i = 0; i < n; i++) { const c = LEAFC[i % 3], a = Math.random() * TAU, d = Math.random() * r; this.g.fx.add({ pos: V3(at.x + Math.cos(a) * d, at.y + rnd(-200, 800), at.z + Math.sin(a) * d), vel: V3(rnd(-160, 160), rnd(-60, 200), rnd(-160, 160)), gravity: 190, drag: 1.1, life: rnd(2.2, 4.4), size0: rnd(12, 26), size1: 12, rot: Math.random() * 360, rotVel: rnd(-260, 260), c0: [...c, 1], fadeOut: 0.6, tex: 'FX_Disc' }); } }

  // ---- how it looks
  frame(dt) {
    const g = this.g, P = g.player, [oak, birch, willow] = this.ones, T = this.t; this.stT += dt; for (const k of [0, 1, 2]) if (this.free_[k] >= 0) this.free_[k] += dt; if (this.gateT >= 0) this.gateT += dt;
    // the oak
    if (this.oakSt === 1 && oak.st === 'up' && this.free_[0] > 7.4) { this.oakSt = 2; this.stT = 0; }
    if (this.oakSt === 2) { const Ls = this.way || (this.way = { P: [[oak.x, oak.y], ...OAKWAY], i: 1 }), L = Ls.P.length - 1, [wx, wy] = Ls.P[Ls.i]; oak.nod = 0.05; if (Ls.i < L && Math.hypot(oak.x - wx, oak.y - wy) < 260) Ls.i++;
      if (this.st2) { const q = this.st2; q.t += dt; oak.stop(); if (!q.did && oak.v < 60 && oak.stomp(q.x, q.y)) { q.did = true; this.stomps = (this.stomps || 0) + 1; } if (q.t > (q.did ? 2.6 : 1.2)) this.st2 = null; }   // a foot down on the way, where they stand thickest, and on he goes
      else oak.go(Ls.P[Ls.i][0], Ls.P[Ls.i][1], 540); }
    if (this.oakSt === 3) { const t = this.stT, [x0, y0] = this.jump || (this.jump = [oak.x, oak.y]); oak.stop(); this.st2 = null; if (t < 0.9) { oak.drop = 300 * ease(t / 0.6); oak.lean = 0.5 * ease(t / 0.6); const a = oak.a; oak.a = a + Math.atan2(Math.sin(-a), Math.cos(-a)) * Math.min(1, dt * 5); } else if (t < 2.15) { const u = (t - 0.9) / 1.25; oak.drop = lerp(60, 120, u); oak.lean = 0.1; oak.x = lerp(x0, HOLD.x, u); oak.y = lerp(y0, HOLD.y, ease(u)); oak.fly = lerp(GORGE.z, GORGE.bed, u * u) + 560 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (1 - u * 0.5); }
      else { if (oak.fly !== null) { oak.fly = null; oak.base = undefined; oak.spr.base = { x: GORGE.bed, v: 0 }; oak.spr.drop = { x: 470, v: 0 }; const at = this.w(HOLD.x, HOLD.y, 60); g.fx.dust(at, [0.6, 0.66, 0.62], 900); this.chips(at, 34, [[0.7, 0.86, 0.84], [0.5, 0.72, 0.7], [0.46, 0.44, 0.36]], 1500, 42); g.shakeAt(at, 2600); this.loud('S_Explosion', at, 1.1, 0.4); this.loud('S_Splat', at, 1.3, 0.5); this.loud('S_Tide', at, 1.2, 0.8); } oak.drop = 0; oak.lean = 0; if (t > 2.7) oak.go(HOLD.x, HOLD.y, 100, Math.PI / 2); if (t > 4.3) { this.oakSt = 4; this.stT = 0; } } }
    if (this.oakSt === 4) this.lift(this.stT);
    if (this.oakSt >= 5) { oak.drop = 0; oak.lean = 0.06; oak.look = null; oak.lid = 0.15; oak.nod = 0.1 * Math.max(0, Math.sin(T * 0.37) - 0.7); }
    // the birch: it pulls at them until they go, then goes through the gate like washing
    if (!this.done[1]) { const s = this.vines[1].filter((v) => v.t >= 0).length / 12, w = Math.max(0, Math.sin(T * 0.8)) * (0.4 + s); birch.roll = 0.1 * Math.sin(T * 2.3) * w; birch.twist = 0.32 * Math.sin(T * 1.7) * w; birch.lean = 0.05 + 0.12 * Math.sin(T * 1.1) * w; birch.lid = 0.55 - 0.4 * s; birch.cross = 1; for (const i of [0, 1]) { const e = i ? 1 : -1; birch.hold[i] = { p: birch.at(e * (1120 + 90 * Math.sin(T * 5 + i) * w), 980 + 260 * w * Math.max(0, Math.sin(T * 1.9 + i * 2)), 120), d: birch.dir(e * 0.8, -0.6, 0.1), n: birch.dir(0, -0.4, 0.9), rate: 6 }; } }
    else { birch.cross = Math.max(0, (birch.cross || 0) - dt); if (this.free_[1] < 0.3) birch.hold = [null, null]; if (this.gateT < 0 && this.free_[1] > 3 && !birch.want && Math.abs(birch.y - (GATE.y - 640)) > 60) birch.go(0, GATE.y - 640, 430, 0); if (this.gateT >= 0) this.tear(this.gateT); }
    if (this.gateT > 4.4) { const S = [[0, GATE.y + 420], [-1300, 7050], [-1750, 8250], [-1300, 7050], [1300, 7050], [1750, 8250], [1300, 7050]]; if (!birch.want && !birch.jobs.length && birch.feet.every((f) => f.k >= 1)) { this.bi = this.bi === undefined ? 0 : this.bi; const [x, y] = S[Math.min(this.bi, S.length - 1)]; if (Math.hypot(birch.x - x, birch.y - y) > 90) birch.go(x, y, 400); else if (this.bi < 2 || (this.bw = (this.bw || 0) + dt) > 11) { this.bw = 0; this.bi = this.bi >= 6 ? 1 : this.bi + 1; } } }
    // the willow
    if (!this.done[2]) { const s = this.vines[2].filter((v) => v.t >= 0).length / 10; willow.lid = 1 - 0.7 * s; } else if (this.free_[2] > 5.5) { willow.lid = 0.05; for (const i of [0, 1]) { const e = i ? 1 : -1; willow.hold[i] = { p: willow.at(e * 1280, 1750 + 40 * Math.sin(T * 1.3 + i), 340), d: willow.dir(e * 0.75, 0.5, 0.35), n: willow.dir(0, 0.8, 0.5), rate: 3 }; } if ((this.pt_ = (this.pt_ || 0) - dt) <= 0) { this.pt_ = 0.16; this.leaves(willow.headAt(), 3, 1300); } }
    for (const O of this.ones) { O.jolt = Math.max(0, (O.jolt || 0) - dt * 2); if (O.pos0 === undefined) O.pos0 = 1; const far = this.w(O.x, O.y).distanceTo(P.pos); O.root.visible = !!O.rig && far < 11000; O.acc = (O.acc || 0) + dt; const n = far > 11000 ? 60 : far > 4200 ? (O.v > 30 || O.hold[0] ? 2 : 3) : 1; if ((O.fc = (O.fc || 0) + 1) % n === 0) { O.tick(Math.min(0.1, O.acc)); O.acc = 0; } }   // (far off, every other frame does)
    this.place(dt); this.keepOff(); this.sh.tick(dt);
    // dust and pollen in the light
    if ((this.mote -= dt) <= 0) { this.mote = 0.09; const a = Math.random() * TAU, d = rnd(200, 1400), at = P.pos.clone().add(V3(Math.cos(a) * d, rnd(0, 520), Math.sin(a) * d)); g.fx.add({ pos: at, vel: V3(rnd(-26, 26), rnd(-14, 20), rnd(-26, 26)), life: rnd(3, 6), size0: rnd(3, 7), size1: 3, c0: [1, 0.9, 0.55, 0.75], c1: [1, 0.9, 0.55, 0], fadeOut: 1.4, tex: 'FX_Glow', kind: 'add', glow: 1.1 }); if (Math.random() < 0.2) this.leaves(at.setY(at.y + 700), 1, 60); }
  }
  // the briars: taut while they hold; when one goes, it whips over and dies
  place(dt) {
    for (const k of [0, 1, 2]) for (const v of this.vines[k]) { if (v.t > 3.2) { if (v.G.visible || v.st[0].visible) { v.G.visible = false; for (const q of v.st) q.visible = false; } continue; } if (v.t >= 0) v.t += dt; const u = v.t < 0 ? 0 : ease(v.t / 0.8), z = v.t < 0 ? 0 : ease((v.t - 0.7) / 0.9), y = ease((v.t - 1.4) / 1.6); if (v.t >= 0) { if (z >= 1) v.G.visible = false; for (const q of v.st) { q.scale.setScalar(Math.max(0.01, 1 - 0.8 * y)); if (q.y0 === undefined) q.y0 = q.position.y; q.position.y = q.y0 - 60 * y; } }
      if (v.arc) { const s = this.ones[0]; void s; v.G.rotation.x = v.t < 0 ? 0 : -1.5 * u; v.G.position.y -= v.t < 0 ? 0 : dt * (150 * u + 500 * z); v.G.scale.setScalar(Math.max(0.01, 1 - 0.25 * u - 0.6 * z)); }
      else { const A = v.A(), B = v.G.position, d = A.clone().sub(B), L = d.length(); if (v.t < 0) v.last = d.clone(); const dir = (v.last || d).clone().normalize(); if (v.t >= 0) dir.lerp(V3(dir.x, 0.02, dir.z).normalize(), u).normalize(); v.G.quaternion.setFromUnitVectors(V3(1, 0, 0), dir); v.G.scale.set((v.t < 0 ? L : (v.last || d).length() * (1 - 0.3 * u)) / 1000 * (1 - 0.6 * z), 1 - 0.8 * z, 1 - 0.8 * z); if (v.t >= 0) v.G.position.y -= dt * (120 * u + 160 * z); } }
  }
  // nobody stands where one of them has its foot
  keepOff() { const P = this.g.player; if (P.dead) return; for (const O of this.ones) { if (O.st !== 'up' || O.fly !== null) continue; for (const f of O.feet) { if (f.z > 240) continue; const [px, py] = this.loc(P.pos), dx = px - f.x, dy = py - f.y, d = Math.hypot(dx, dy); if (d < 270 && P.pos.y < this.gh(f.x, f.y) + 800) { const k = (270 - d) * 0.4 / (d || 1); P.pos.x += dx * k; P.pos.z += dy * k; } } } }
  // the span: down to it, hands under it, up with it and there it stays
  lift(t) {
    const O = this.ones[0], S = this.span, g = this.g, u = ease((t - 1.35) / 1.9), T1 = 3.5; O.drop = lerp(0, 560, ease(t / 1.1)) * (1 - ease((t - 1.35) / 1.7)); O.lean = lerp(0, 0.85, ease(t / 1.1)) * (1 - ease((t - 1.35) / 1.7)) + 0.06; O.look = S.position.clone();
    if (t > 1.35) { S.position.lerpVectors(this.sp0.p, this.sp1.p, u); S.position.y += 260 * Math.sin(Math.PI * u) * (1 - u * 0.4); S.quaternion.slerpQuaternions(this.sp0.q, this.sp1.q, ease((t - 1.35) / 1.7)); }
    this.grip(ease(t / 1.1)); if (this.once('gr', t > 1.35)) { this.loud('S_Groan1', S.position, 1, 0.35); this.loud('S_Chain', S.position, 1, 0.5); this.chips(S.position, 16, [[0.5, 0.4, 0.28], [0.6, 0.62, 0.5]], 600, 30); } if (t > T1) this.bridged();
  }
  once(k, c) { const K = this.did || (this.did = {}); if (!c || K[k]) return false; K[k] = 1; return true; }
  grip(k = 1) { const O = this.ones[0], S = this.span; for (const i of [0, 1]) O.hold[i] = () => ({ p: S.localToWorld(V3(-GORGE.w * 0.75, -205, this.L * (i ? 0.34 : 0.66))), d: O.dir(0, 0.12, 1), n: V3(0, 1, 0), rate: k < 1 ? 6 : 0 }); }
  bridged(now = false) { if (this.oakSt >= 5) return; this.oakSt = 5; const O = this.ones[0], g = this.g; this.span.position.copy(this.sp1.p); this.span.quaternion.copy(this.sp1.q); this.grip(1); this.deckB.enabled = true; for (const r of this.rails) r.enabled = true; for (const e of this.ends) e.enabled = false; this.navG(); if (this.T_) this.T_.deck.on = true; O.look = null; if (now) return; for (const e of [-1, 1]) { const at = this.abs(0, e * 740, GORGE.z); g.fx.dust(at, [0.6, 0.56, 0.44], 420); this.chips(at, 12, [[0.56, 0.42, 0.28], [0.6, 0.58, 0.5]], 520, 28); } this.loud('S_Slam', this.abs(0, 0, GORGE.z), 1.3, 0.6); g.shakeAt(this.abs(0, 0, GORGE.z), 1800); this.reached('The bridge is up'); }
  // the gate of briar, pulled apart by the two ends of it
  tear(t, now = false) {
    const O = this.ones[1], G = this.halves, w = ease((t - 1.5) / 0.9); if (!now && t < 3.6) { const z = this.gh(GATE.x, GATE.y); for (const i of [0, 1]) { const e = i ? 1 : -1, r = ease(t / 1.1); O.hold[i] = { p: this.abs(e * lerp(150, 1010, w), GATE.y - 40 - 200 * w, z + lerp(520, 760, w)).lerp(O.at(e * 840, 900, 200), 1 - r), d: O.dir(e * lerp(0.1, 0.7, w), 0.1, lerp(1, 0.5, w)), n: O.dir(-e, 0, 0.2), rate: 9 }; } O.lean = lerp(0, 0.34, ease(t / 1.1)) - 0.5 * w * (1 - ease((t - 2.6) / 0.9)); O.drop = 160 * ease(t / 1.1) * (1 - w); O.twist = 0.1 * Math.sin(t * 34) * seg(t, 1.0, 1.5) * (1 - w); if (this.once('t0', t > 1.1)) { this.loud('S_Groan1', O.headAt(), 1.1, 0.4); this.loud('S_BossRoar', O.headAt(), 0.7, 0.5); } } else { O.hold = [null, null]; O.lean = O.drop = O.twist = 0; }
    if (this.once('t1', t > 1.55 || now)) { this.gateM.visible = false; for (const h of G) h.visible = true; this.openGate(); if (!now) { const g = this.g; for (let k = -3; k <= 3; k++) { const p = this.w(GATE.x + k * 230, GATE.y, 260 + 90 * Math.abs(k)); g.fx.dust(p, [0.3, 0.24, 0.28], 260); this.chips(p, 10, BRIAR, 900, 36); } const at = this.w(GATE.x, GATE.y, 300); this.loud('S_Explosion', at, 1.2, 0.7); this.loud('S_HitWall', at, 1.3, 0.6); g.shakeAt(at, 2000); if (this.host) this.each(at, 760, (E) => { const q = E.pos.clone().sub(at).setY(0).normalize(); this.smash(E, 1, q); }); this.reached('The way to the Moot is open'); } }
    G.forEach((h, i) => { const e = i ? 1 : -1, d = ease((t - 2.2) / 3); h.position.x = e * 330 * w; h.rotation.y = -e * 0.5 * w; h.rotation.z = -e * 0.34 * w; h.position.y = -420 * d; h.scale.setScalar(1 - 0.3 * d); });
  }
  mark() { const P = this.g.player.pos, b = this.budMark(); if (b) return b; if (this.k && this.oakSt < 5) return null; const t = this.k === 0 ? this.w(0, OAK.y, 700) : this.gateT < 0 ? this.w(0, this.done[1] ? GATE.y : BIRCH.y, 900) : this.w(0, WILLOW.y - 300, 900); return P.distanceTo(t) > 2800 ? { pos: t, at: this.bot(), text: this.k === 0 ? 'The oak' : this.gateT < 0 ? (this.done[1] ? 'The gate' : 'The birch') : 'The willow' } : null; }
  panel() {
    const k = this.k; if (k && this.oakSt < 5) { const f = this.bridgeK(); return { title: 'GOAL', text: this.oakSt < 2 ? 'The oak is getting up' : 'The oak is putting up the bridge', prog: `${Math.floor(f * 100)}%`, frac: f, how: 'He does it by himself. Hold them off.' }; }
    if (k === 1 && !this.done[1] && this.loc(this.g.player.pos)[1] < 900) return { title: 'GOAL', text: 'Cross the bridge', prog: '', frac: 0, how: '' };
    if (this.done[1] && this.gateT < 4) return { title: 'GOAL', text: 'The birch is opening the gate', prog: '', frac: 0, how: 'It does it by itself. Hold them off.' };
    if (this.gateT >= 4 && !this.cx && !this.done[2] && this.loc(this.g.player.pos)[1] < GATE.y + 200) return { title: 'GOAL', text: 'Go through the gate to the willow', prog: '', frac: 0, how: '' };
    return this.budPanel();
  }
  // how far he is with the bridge: getting up, walking there, down into it, up with it
  bridgeK() { const O = this.ones[0], t = this.stT; if (this.oakSt < 2) return 0.2 * clamp(this.free_[0] / 7.4, 0, 1); if (this.oakSt === 2) { const Ls = this.way; if (!Ls) return 0.2; let d = Math.hypot(O.x - Ls.P[Ls.i][0], O.y - Ls.P[Ls.i][1]), T = 0; for (let i = 1; i < Ls.P.length; i++) { const l = Math.hypot(Ls.P[i][0] - Ls.P[i - 1][0], Ls.P[i][1] - Ls.P[i - 1][1]); T += l; if (i > Ls.i) d += l; } return 0.2 + 0.5 * clamp(1 - d / T, 0, 1); } return this.oakSt === 3 ? 0.7 + 0.15 * clamp(t / 4.3, 0, 1) : 0.85 + 0.14 * clamp(t / 3.5, 0, 1); }
  dbg() { return ['k' + this.k, 'oak' + this.oakSt, Math.round(this.ones[0].x) + ',' + Math.round(this.ones[0].y), 'gate' + this.gateT.toFixed(1), this.vines.map((V) => V.filter((v) => v.t >= 0).length).join('/')].join(' '); }
  extra() { return [Math.round((this.fr || 0) * 1000), this.k, this.oakSt, this.gateT >= 0 ? 1 : 0, this.vines.map((V) => V.map((v) => (v.t >= 0 ? 1 : 0)).join('')), Math.round(this.ones[0].x), Math.round(this.ones[0].y), Math.round(this.ones[1].x), Math.round(this.ones[1].y), this.done.map((d) => (d ? 1 : 0)).join('')]; }
  extraSync(a) {
    if (!Array.isArray(a)) return; this.fr = (+a[0] || 0) / 1000; if (this.t < 1.5) return; const D = String(a[9] || '000'); (a[4] || []).forEach((S, k) => String(S).split('').forEach((c, i) => { if (c === '1' && this.vines[k][i] && this.vines[k][i].t < 0 && (this.lag = (this.lag || 0) + 1) > 40) this.snap(k, i, true); }));
    // somebody who came late, or missed it: things as they are now
    for (const k of [0, 1, 2]) if (D[k] === '1' && !this.done[k] && (this.miss = (this.miss || 0) + 1) > 8) { this.free(k, true); const O = this.ones[k]; if (O.st !== 'up') { O.st = 'up'; O.a = k ? O.a : Math.PI / 2; O.stood(); } }
    if ((a[2] | 0) >= 5 && this.oakSt < 5 && this.done[0] && (this.miss2 = (this.miss2 || 0) + 1) > 24) { const O = this.ones[0]; O.stop(); O.x = HOLD.x; O.y = HOLD.y; O.a = Math.PI / 2; O.fly = null; O.st = 'up'; O.feet.forEach((f, i) => Object.assign(f, O.home(i), { k: 1, z: 0, p: 0 })); O.spr = {}; this.bridged(true); }
    if (a[3] && this.gateT < 0 && this.done[1] && (this.miss3 = (this.miss3 || 0) + 1) > 24) { this.gateT = 9; this.tear(9, true); }
    if (this.oakSt === 2 && Math.hypot(this.ones[0].x - a[5], this.ones[0].y - a[6]) > 1200) { this.ones[0].x = +a[5]; this.ones[0].y = +a[6]; }
  }
  dispose() { for (const O of this.ones) O.dispose(); if (this.T_ && this.T_.deck) this.T_.deck.on = false; super.dispose(); }
}
addRules({
  wood: { rule: SleepingWood, name: 'The Old Ones', line: 'Three old trees are tied down with briars. Clear the horde, then shoot the knot that holds each of them. Awake, they clear the way for you.', goal: null, piece: ['The last briars', 'The last of them are coming.', '%'] },
});
void PATH; void RING; void MOOT; void shape;
