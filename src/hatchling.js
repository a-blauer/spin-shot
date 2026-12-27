// (NOTES 511) The hatchling, and what he does: how he comes out of his egg, whom he keeps with, what he burns, how he drinks her fire and grows, how he flies the gnomes round
// inside her ribs, and where he lies down in the end. His body and how he moves it is drake.js; the level round him is rules_ribs.js.
//
// The host says where he is and what he burns ('w', 'br'); whatever goes by the clock (hatching, drinking, the ride, going home) begins with a cue and is then the same for everyone.
// Places are the level's own: x across, y the way you go, h over the ground. His yaw is drake.js's: 0 looks up the way (+y), and it grows to the left.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { Drake, sizeAt } from './drake.js';
import { breath } from './ribsworks.js';
import * as B from './props_ribs.js';
import { RY, END, DOOR, TAU, lerp, sst, top, wall, land, GATE, GLAND, NEST, TOWER } from './ribshape.js';
import { CAMP } from './ch5_ribs.js';

// what he is at each age. out, ahead: where beside you he runs; cool: seconds between two breaths; range, wide: how far and how broad he burns; rate: how much of an ordinary
// creature's health he burns off it in a second
const AG = [null,
  { out: 440, ahead: 120, max: 1180, turn: 6.5, cool: 3.2, dur: 1.5, range: 1250, wide: 175, rate: 1.8, hop: 300, clear: 190 },
  { out: 700, ahead: 170, max: 1300, turn: 4.2, cool: 3.4, dur: 1.8, range: 1800, wide: 250, rate: 1.7, hop: 400, clear: 340 },
  { out: 0, ahead: 1850, max: 1500, turn: 1.7, cool: 3.5, dur: 2.1, range: 3300, wide: 310, rate: 1.9, hop: 900, clear: 0 }];
const PULL = 0.34, HALF = 90, ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), UP = V3(0, 1, 0);
// what stands higher than he hops: he goes round it [x, y, r, up to]
const TALL = [[TOWER[0], TOWER[1], TOWER[2], 2300], [-3280, -3920, 440, 760], [CAMP[0], CAMP[1] - 380, 260, 460], [CAMP[0] + 220, CAMP[1] + 420, 220, 420]];
// ---- the ride: up one side of her and down the other, twice
const LOOP = [[2150, 5200, 470], [2350, 2300, 330], [2450, -700, 420], [2350, -3800, 330], [2050, -6900, 430], [1050, -8900, 860], [-900, -9000, 900], [-2050, -7200, 450], [-2450, -4300, 620], [-3000, -800, 430], [-2550, 2300, 330], [-2150, 4900, 430], [-1050, 6700, 860], [900, 6800, 900]];   // (NOTES 515) half as high as it was, and slower: the floor is what you throw at
export const LANDS = [-160, 7450];
export const REST = { x: -1180, y: 10560, yaw: 2.35 };

export class Whelp {
  constructor(Ru) {
    this.R = Ru; const d = (this.d = new Drake(Ru.root)); this.age = 1; this.x = NEST[0]; this.y = NEST[1]; this.h = 0; this.yaw = Math.PI; this.v = 0; this.tr = 0; this.vh = 0; this.sp = 0; this.mode = 'egg'; this.t = 0; this.side = -1; this.lk = Math.PI; this.sideT = 0; this.hopT = 0; this.cool = 2.5; this.br = null; this.turnsN = 0; this.whoN = 0; this.going = false; this.idle = 0; this.sent = 0; this.net = null; this.rock = 0; this.rockT = 2; this.crack = 0; this.nest = []; this.mine = null; this.ridden = new Set(); this.out = -9; this.tick = 0; this.fireT = 0;
    d.s = 1; d.show(false);
    // ---- the egg
    const G = (this.egg = new THREE.Group()); G.position.copy(Ru.w(NEST[0], NEST[1], 12)); Ru.root.add(G); this.bowl = Ru.piece(B.eggBowl(), G); this.caps = [0, 1, 2, 3, 4].map((k) => { const m = Ru.piece(B.eggCap(k), G); return { m, k, p: V3(), v: V3(), w: V3(), on: true }; }); this.lines = Ru.piece(B.eggCracks(), G, 0, 0, 0, 0, 1, 0.9); this.lines.visible = false; this.lines.userData.noShadow = true; this.emb = Ru.piece(B.nestEmbers(), Ru.root, 0, 0, 0, 0, 1, 0.5); this.emb.position.copy(Ru.w(NEST[0], NEST[1], 0)); this.emb.userData.noShadow = true;
    this.lift = (Q, dt) => this.hold(Q, dt); Ru.g.letGo = (Q) => this.jump(Q); Ru.g.seatFor = (P) => this.seatOf(P); this.place();
  }
  off() { const g = this.R.g; g.carry = null; g.letGo = null; g.seatFor = null; this.d.off(); if (this.lp) this.lp(); }
  get busy() { return this.mode !== 'walk'; }
  get size() { return sizeAt(this.d.s); }
  gh(x, y) { return this.R.gh(x, y); }
  free(x, y) { const g = this.R.g, [i, j] = g.cellOf(this.R.A.c[0] + x, this.R.A.c[1] + y); return g.navFree(i, j); }
  set(mode, t = 0) { this.mode = mode; this.t = t; const g = this.R.g; g.carry = mode === 'ride' ? this.lift : null; }   // (only while he flies you: with something to carry you the game does not look after somebody who has got outside)
  place() { const d = this.d; d.pos.set(this.R.A.c[0] + this.x, this.gh(this.x, this.y) + this.h, this.R.A.c[1] + this.y); d.yaw = this.yaw; }

  // ================================================================ the host
  // whom he keeps with: each of the party in turn, two breaths long
  folk() { const g = this.R.g, P = g.player, L = []; if (!P.dead && !P.downed) L.push({ id: 'me', pos: P.pos, yaw: P.yaw, pitch: P.pitch, eye: P.eyeZ || 60 }); if (g.net.ghosts) for (const [k, Q] of g.net.ghosts) if (Q && !Q.dead && Q.fresh && Q.pos) L.push({ id: k, pos: Q.pos, yaw: Q.yaw || 0, pitch: Q.pitch || 0, eye: 60 }); return L; }
  who() { const L = this.folk(); return L.length ? L[this.whoN % L.length] : null; }
  look(W) { const c = Math.cos(W.pitch); return V3(-Math.sin(W.yaw) * c, Math.sin(W.pitch), -Math.cos(W.yaw) * c); }
  // which side of you he is on, as you look: 1 your right
  sideOf(W) { const me = this.d.pos; return (me.x - W.pos.x) * Math.cos(W.yaw) - (me.z - W.pos.z) * Math.sin(W.yaw) >= 0 ? 1 : -1; }
  // where he is told to burn (NOTES 515): beside what you look at, on his own side, and not over your sights, where his fire used to be a good part of the time. A creature there, or else
  // the ground there
  aim(W, rng, near = true) {
    const R = this.R, g = R.g, ex = W.pos.x, ez = W.pos.z, me = this.d.pos, sd = this.sideOf(W), wide = AG[this.age].wide; let best = null;
    if (near) { const L = [], C = []; for (const E of g.enemies) { if (E.dead || E.burrowed || E.isBoss && E.dying) continue; const mx = E.pos.x - me.x, mz = E.pos.z - me.z; if (Math.hypot(mx, mz) > rng + 200) continue; L.push([mx, mz]); const dx = E.pos.x - ex, dz = E.pos.z - ez, d = Math.hypot(dx, dz); if (d < 60 || d > rng + 900 || Math.hypot(mx, mz) > rng) continue; const q = ang(W.yaw - Math.atan2(-dx, -dz)) * sd, lo = Math.max(0.13, wide / d); if (q < lo || q > lo + 0.68) continue; C.push([Math.abs(q - lo - 0.16) / 0.5 + d / 6000, E, mx, mz]); }
      // of those the line on which the most of them stand
      C.sort((a, b) => a[0] - b[0]); let bs = 1e9; for (const [s0, E, x, z] of C.slice(0, 26)) { const l2 = x * x + z * z || 1; let n = 0; for (const [a, b] of L) { const u = (a * x + b * z) / l2; if (u < 0 || u > 1.08) continue; if (Math.hypot(a - x * u, b - z * u) < wide * (this.age === 3 ? (u > 0.8 ? 1 : 0) : 0.35 + 0.75 * u) + 26) n++; } const s = s0 * 0.5 - Math.min(n, 14) * 0.15; if (s < bs) { bs = s; best = E; } } }
    if (best) return { p: V3(best.pos.x, best.pos.y - best.half * 0.4, best.pos.z), E: best };
    const a = W.yaw - sd * 0.42, l0 = clamp(this.age === 3 ? 1500 : 900, 300, rng), p = V3(ex - Math.sin(a) * l0, 0, ez - Math.cos(a) * l0), dx = p.x - me.x, dz = p.z - me.z, l = Math.hypot(dx, dz); if (l > rng) { p.x = me.x + dx / l * rng; p.z = me.z + dz / l * rng; } p.y = R.T_.H(p.x, p.z); return { p, E: null };
  }
  // would his fire run through the middle of your view on its way there
  across(W, p) { const m = this.mouth(), f = this.look(W), e = V3(W.pos.x, W.pos.y + W.eye, W.pos.z), w = AG[this.age].wide; for (let u = 0.1; u <= 1.001; u += 0.15) { const x = m.x + (p.x - m.x) * u - e.x, y = m.y + (p.y - m.y) * u - e.y, z = m.z + (p.z - m.z) * u - e.z, d = Math.hypot(x, y, z) || 1, k = (x * f.x + y * f.y + z * f.z) / d; if (k > 0 && Math.acos(Math.min(1, k)) < 0.10 + w * (0.3 + 0.6 * u) / d) return true; } return false; }
  // on the ride: along the floor before him, on the side that you are not looking to: that one is for your bombs (NOTES 515)
  sweep(W) { const p = this.path.C.getPointAt(this.pathU(Math.min(this.path.T, this.t + 0.95))), q = this.path.C.getTangentAt(clamp(this.pathU(this.t + 0.95), 0.001, 0.999)), l = Math.hypot(q.x, q.z) || 1, fx = q.x / l, fy = q.z / l, d = this.look(W), k = d.x * fx + d.z * fy, o = d.x * fy - d.z * fx, s = this.swS = k > -0.5 && Math.abs(o) > 0.12 ? (o > 0 ? -1150 : 1150) : this.swS || 1150, y = clamp(p.z - fx * s, -10300, 9200), w = wall(clamp(y, -10900, END)) - 150, x = clamp(p.x + fy * s, -w, w); return this.R.w(x, y, 10); }
  // somebody who comes too near to one of the party
  guard(W, rng) { let b = null, bd = 1e9; const me = this.d.pos; for (const E of this.R.g.enemies) { if (E.dead || E.burrowed || E.emerge > 0) continue; const d = Math.hypot(E.pos.x - W.pos.x, E.pos.z - W.pos.z); if (d < bd && d < 1500 && Math.hypot(E.pos.x - me.x, E.pos.z - me.z) < rng && !this.across(W, E.pos)) { bd = d; b = E; } } return b ? { p: V3(b.pos.x, b.pos.y - b.half * 0.4, b.pos.z), E: b } : null; }
  crowd(p, r) { let n = 0; for (const E of this.R.g.enemies) if (!E.dead && !E.burrowed && Math.hypot(E.pos.x - p.x, E.pos.z - p.z) < r) n++; return n; }

  hostTick(dt) {
    const R = this.R, W = this.who(); if (this.mode === 'walk' && W && R.g.phase === 'Round') {
      const A = AG[this.age]; if (this.age < 3) this.run(dt, W, A); else this.soar(dt, W, A);
      if (!this.br) { this.cool -= dt * (R.D.cleared ? 0 : 1); if (this.cool <= 0 && this.d.rig) { const q = this.aim(W, A.range), m = q.E || (this.cool < -1.6 && this.guard(W, A.range)); if (m && R.on) { const T = q.E ? q : m; if (this.age === 3 || this.crowd(T.p, 700) > 0) this.fire(T.p, A.dur, T !== q); } } }
    } else if (this.mode === 'walk') this.v = 0;
    if (this.mode === 'ride' && !this.br && this.t > 2.6 && this.t < this.path.T - 3.2) { this.cool -= dt; if (this.cool <= 0) { const w = this.rider(); if (w) this.fire(this.sweep(w), 1.5, false); } }
    if (this.br) this.burn(dt); if (R.g.net.active && (this.sent -= dt) <= 0) { this.sent = 0.12; if (this.mode === 'walk' || this.br) { const b = this.br, c = R.A.c; R.cue('w', [this.mode === 'walk' ? 1 : 0, Math.round(this.x), Math.round(this.y), Math.round(this.h), Math.round(this.yaw * 100), ...(b ? [Math.round(b.to.x - c[0]), Math.round(b.to.y), Math.round(b.to.z - c[1])] : [])]); } }
  }
  rider() { const L = this.folk().filter((W) => (W.id === 'me' ? this.mine && this.mine.u >= 1 : this.ridden.has(W.id))); return L.length ? L[this.whoN % L.length] : this.who(); }
  fire(p, dur, guard) { const c = this.R.A.c; this.R.cue('br', [Math.round(dur * 100), Math.round(p.x - c[0]), Math.round(p.y), Math.round(p.z - c[1])]); if (this.br) this.br.guard = guard; }
  // while it lasts it goes where you look
  burn(dt) {
    const R = this.R, b = this.br, A = AG[this.age], ride = this.mode === 'ride', W = ride ? this.rider() : this.who(); if (!b || b.wall) return;
    if (W && (this.aimT = (this.aimT || 0) - dt) <= 0) { this.aimT = 0.1; const q = ride ? { p: this.sweep(W) } : b.guard ? this.guard(W, A.range) : this.aim(W, A.range); if (q) b.goal = q.p; } if (b.t < PULL) return;
    if ((this.tick -= dt) > 0) return; this.tick = 0.1; const m = this.mouth(), w = A.wide * (ride ? 1.4 : 1), dx = b.to.x - m.x, dy = b.to.y + 40 - m.y, dz = b.to.z - m.z, L2 = dx * dx + dy * dy + dz * dz || 1; for (const E of R.g.enemies) { if (E.dead || E.burrowed || E.remote) continue; const ex = E.pos.x - m.x, ey = E.pos.y - m.y, ez = E.pos.z - m.z, u = clamp((ex * dx + ey * dy + ez * dz) / L2, 0, 1.06), d = Math.hypot(ex - dx * u, (ey - dy * u) * 0.7, ez - dz * u); if (d > w * (0.35 + 0.75 * u) + E.radius * 0.6) continue; R.singe(E, A.rate * 0.1 * (ride ? 2 : 1), V3(dx, 0, dz).normalize(), W && W.id !== 'me' ? W.id : null, 'breath'); }
  }

  // ---- on his feet: he keeps beside you, a little ahead, and never in front of your gun. What lies in his way he flutters over
  tall(x, y, m = 0) { for (const [a, b, r, h] of this.talls()) if (h > this.h + 60 && Math.hypot(x - a, y - b) < r + m) return true; return false; }
  talls() { if (this.tk !== this.R.k) { this.tk = this.R.k; this.tl = this.age === 3 ? TALL.concat(GLAND.map(([x, y]) => [x, y, 330, 9000])) : TALL; } return this.tl; }
  ok(x, y) { const k = this.R.k; return land(x, y) && y < (k < 3 ? GATE[k] - 260 : DOOR) && !this.tall(x, y, 130); }
  // round what is too high; dx, dy: which way he wants to go
  steer(dx, dy, rad) { for (const [a, b, r, h] of this.talls()) { if (h < this.h + 60) continue; const qx = this.x - a, qy = this.y - b, m = Math.hypot(qx, qy) || 1, R0 = r + rad; if (m > R0 + 520) continue; const nx = qx / m, ny = qy / m, i = -(dx * nx + dy * ny); if (i > 0) { const w = 1 - sst(R0 + 60, R0 + 520, m); let tx = -ny, ty = nx; if (tx * dx + ty * dy < 0) { tx = -tx; ty = -ty; } dx += (nx * i + tx * i * 1.3) * w; dy += (ny * i + ty * i * 1.3) * w; } if (m < R0) { this.x += nx * (R0 - m) * 0.2; this.y += ny * (R0 - m) * 0.2; } } const l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
  turnTo(want, rate, dt) { const e = ang(want - this.yaw); this.tr += (clamp(e * 5, -rate, rate) - this.tr) * Math.min(1, dt * 9); this.yaw += this.tr * dt; return e; }
  run(dt, W, A) {
    const R = this.R, [px, py] = R.loc(W.pos), k = R.k; this.lk += ang(W.yaw - this.lk) * (1 - Math.exp(-dt * 1.8)); const fx = -Math.sin(this.lk), fy = -Math.cos(this.lk), rx = Math.cos(this.lk), ry = -Math.sin(this.lk), spot = (s, a) => [px + fx * A.ahead * a + rx * A.out * s, py + fy * A.ahead * a + ry * A.out * s];
    // where he is as you look this moment: ah ahead of you, sd to your right. Whichever side of your line of sight he is on is his side; he does not cross it in front of you
    const c = Math.cos(W.yaw), q0 = Math.sin(W.yaw), X = this.x - px, Y = this.y - py, ah = -X * q0 - Y * c, sd = X * c - Y * q0; if (ah > -80 && Math.abs(sd) > 60) this.side = sd > 0 ? 1 : -1;
    let t = null; for (const [e, a] of [[this.side, 1], [this.side * 0.92, -1.8], [this.side * 0.4, -3.6], [-this.side, 1], [-this.side * 0.92, -1.8]]) { const p = spot(e, a); if (this.ok(...p)) { t = p; break; } } if (!t) t = spot(this.side * 0.3, -3); let [tx, ty] = t;
    if (((tx - px) * c - (ty - py) * q0) * sd < 0 && ah > -160) { const e = sd > 0 ? 1 : -1; tx = px + q0 * 430 + c * e * 240; ty = py + c * 430 - q0 * e * 240; }   // over to the other side: round behind you
    ty = clamp(ty, -10700, (k < 3 ? GATE[k] : DOOR) - 300); { const w = (ty > END ? 2300 : wall(ty)) - 260; tx = clamp(tx, -w, w); }
    const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy) || 1; this.going = this.going ? d > 100 : d > 330 + (this.br ? 500 : 0); let v = 0, want = this.yaw, rate = A.turn;
    if (this.br) { const [bx, by] = this.R.loc(this.br.to); want = Math.atan2(bx - this.x, by - this.y); if (d > 900) v = 500; } else if (this.going) { v = clamp(d * 2.8, 240, A.max * lerp(1, 1.7, sst(500, 1300, d))); const [ux, uy] = this.steer(dx / d, dy / d, 120); want = Math.atan2(ux, uy); } else { const E = this.foe(); want = E ? Math.atan2(E.pos.x - this.d.pos.x, E.pos.z - this.d.pos.z) : Math.atan2(fx, fy); rate *= 0.55; if (Math.abs(ang(want - this.yaw)) < 0.35) want = this.yaw; }
    const e = this.turnTo(want, rate, dt); v *= Math.max(this.br ? 1 : 0.12, Math.cos(clamp(e, -1.5, 1.5))); this.v += (v - this.v) * (1 - Math.exp(-dt * (v > this.v ? 4.5 : 8))); this.x += Math.sin(this.yaw) * this.v * dt; this.y += Math.cos(this.yaw) * this.v * dt; this.aside(dt, W, A);
    { const w = wall(clamp(this.y, -10900, END)) - 120; this.x = clamp(this.x, -w, w); }
    // over it, or a long way behind: his wings
    const q = 110 + this.v * 0.25; if (!this.free(this.x, this.y) || !this.free(this.x + Math.sin(this.yaw) * q, this.y + Math.cos(this.yaw) * q)) this.hopT = 0.35; else this.hopT -= dt; const far = d > 1900, hw = far ? 420 : this.hopT > 0 ? A.hop : 0; this.vh += (clamp((hw - this.h) * 5, -760, 980) - this.vh) * Math.min(1, dt * 8); this.h = Math.max(0, this.h + this.vh * dt); if (this.h <= 0) this.vh = Math.max(0, this.vh);
  }
  // (NOTES 515) you turned, and there he is before your gun: while there is something to shoot at he skips out of anybody's way, on his wings, to the side that is nearer
  aside(dt, W, A) {
    let far = 0, nx = this.kx || 0, ny = this.ky || 0; for (const Q of this.folk()) { const [qx, qy] = this.R.loc(Q.pos), c = Math.cos(Q.yaw), q = Math.sin(Q.yaw), X = this.x - qx, Y = this.y - qy, a = -X * q - Y * c, s = X * c - Y * q, w = a * 0.88 + A.clear - Math.abs(s); if (a < -A.clear * 0.6 || a > 2000 || w <= far) continue; far = w; const e = (Math.abs(s) > 30 ? s : this.side) >= 0 ? 1 : -1; nx = c * e * 0.75 + q * 0.66; ny = -q * e * 0.75 + c * 0.66; }   // the short way out: aside and back to your flank
    const go = far > 0 && this.crowd(W.pos, 2300) > 0; if (go) { this.kx = nx; this.ky = ny; } this.sk = (this.sk || 0) + ((go ? clamp(far * 5.5, 260, 1950) : 0) - (this.sk || 0)) * (1 - Math.exp(-dt * (go ? 14 : 9))); if (this.sk < 5) { this.sk = 0; return; } this.x += (this.kx || 0) * this.sk * dt; this.y += (this.ky || 0) * this.sk * dt; if (this.sk > 520) this.hopT = Math.max(this.hopT, 0.22);
  }
  foe() { if ((this.foeT = (this.foeT || 0) - 0.016) <= 0 || !this.foeE || this.foeE.dead) { this.foeT = 0.4; let b = null, bd = 1700; for (const E of this.R.g.enemies) { if (E.dead || E.burrowed) continue; const q = Math.hypot(E.pos.x - this.d.pos.x, E.pos.z - this.d.pos.z); if (q < bd) { bd = q; b = E; } } this.foeE = b; } return this.foeE; }
  // ---- on his wings: round and round over what lies ahead of you
  soar(dt, W, A) {
    const [px, py] = this.R.loc(W.pos); this.lk += ang(W.yaw - this.lk) * (1 - Math.exp(-dt * 0.8)); let cx = px - Math.sin(this.lk) * A.ahead, cy = py - Math.cos(this.lk) * A.ahead; const k = this.R.k, lim = (k < 3 ? GATE[k] : DOOR) - 1250; cy = clamp(cy, -9000, lim - 500); { const w = Math.max(200, wall(clamp(cy, -10900, END)) - 2300); cx = clamp(cx, -w, w); }
    const qx = this.x - cx, qy = this.y - cy, m = Math.hypot(qx, qy) || 1, r = 1250, a0 = Math.atan2(qy, qx), sg = this.turnsN, s = sg || (this.turnsN = Math.sin(this.yaw) * qy - Math.cos(this.yaw) * qx > 0 ? 1 : -1), a1 = a0 - s * clamp(0.75 - (m - r) / 2600, 0.12, 0.9), gx = cx + Math.cos(a1) * r, gy = cy + Math.sin(a1) * r; let dx = gx - this.x, dy = gy - this.y; if (this.br) { const [bx, by] = this.R.loc(this.br.to); const bd = Math.hypot(bx - this.x, by - this.y); if (bd > 700) { dx = bx - this.x; dy = by - this.y; } }
    { const l = Math.hypot(dx, dy) || 1, nx = this.x + dx / l * 700, ny = this.y + dy / l * 700, w = wall(clamp(ny, -10900, END)) - 1450; if (nx > w) dx -= (nx - w) * 2.2; if (nx < -w) dx += (-w - nx) * 2.2; if (ny > lim) dy -= (ny - lim) * 2.2; } const l = Math.hypot(dx, dy) || 1, [ux, uy] = this.steer(dx / l, dy / l, 900); this.turnTo(Math.atan2(ux, uy), A.turn, dt);
    const far = Math.hypot(px - this.x, py - this.y), v = clamp(1150 + (far - 1600) * 0.6, this.br ? 700 : 1050, 2500); this.v += (v - this.v) * (1 - Math.exp(-dt * 1.4)); this.x += Math.sin(this.yaw) * this.v * dt; this.y += Math.cos(this.yaw) * this.v * dt; { const w = wall(clamp(this.y, -10900, END)) - 500; this.x = clamp(this.x, -w, w); this.y = Math.min(this.y, lim + 500); }
    const hw = this.br ? 1480 : 1950 + 150 * Math.sin((this.R.t || 0) * 0.45);   /* (NOTES 515) twice as high as he was: over your head and not before your eyes */ this.vh += (clamp((hw - this.h) * 1.3, -760, 760) - this.vh) * Math.min(1, dt * 2.4); this.h = Math.max(260, this.h + this.vh * dt);
  }

  // ================================================================ what is by the clock
  // the way there: straight, or round the tower
  way(a, b) { const [tx, ty, r] = TALL[0], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, u = clamp(((tx - a[0]) * dx + (ty - a[1]) * dy) / L2, 0, 1), qx = a[0] + dx * u - tx, qy = a[1] + dy * u - ty, m = Math.hypot(qx, qy) || 1, out = r + 900; return u > 0.02 && u < 0.98 && m < out ? [a, [tx + qx / m * out, ty + qy / m * out, Math.max(a[2], b[2], 300)], b] : [a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), Math.max(a[2], b[2]) + 140 + Math.sqrt(L2) * 0.10], b]; }
  curve(L) { return new THREE.CatmullRomCurve3(L.map((q) => V3(q[0], q[2], q[1])), false, 'centripetal'); }
  here() { return [this.x, this.y, this.h, this.yaw].map((q, i) => Math.round(q * (i > 2 ? 100 : 1)) / (i > 2 ? 100 : 1)); }
  along(C, u, dt, k = 8) { const p = C.getPointAt(clamp(u, 0, 1)), q = C.getTangentAt(clamp(u, 0.001, 0.999)); const vx = (p.x - this.x) / Math.max(dt, 0.001), vy = (p.z - this.y) / Math.max(dt, 0.001); this.v += (Math.hypot(vx, vy) - this.v) * Math.min(1, dt * 10); this.vh = (p.y - this.h) / Math.max(dt, 0.001); this.x = p.x; this.y = p.z; this.h = p.y; const e = ang(Math.atan2(q.x, q.z) - this.yaw), w = clamp(e * k, -5, 5); this.tr += (w - this.tr) * Math.min(1, dt * 10); this.yaw += this.tr * dt; return q; }

  hatch(live) { if (!live) { this.set('walk'); this.broken(false); this.d.show(true); return; } this.set('hatch'); this.R.loud('S_EggCrack', this.egg.position, 1.3, 1); }
  broken(live) {
    if (this.open) return; this.open = true; this.lines.visible = false; const R = this.R, g = R.g, c = this.egg.position; for (const q of this.caps) { q.m.removeFromParent(); R.root.add(q.m); q.m.position.copy(c); if (!live) { q.m.visible = false; continue; } const a = (q.k + 0.5) / 5 * TAU; q.p.copy(c); q.v.set(Math.cos(a) * rnd(260, 420), rnd(620, 900), Math.sin(a) * rnd(260, 420)); q.w.set(rnd(-3, 3), rnd(-2, 2), rnd(-3, 3)); q.t = 0; }
    if (!live) return; const at = c.clone().add(V3(0, 330, 0)); R.loud('S_EggBreak', at, 1.7, 1); g.shakeAt(at, 900); R.chips(at, 26, [[0.25, 0.64, 0.59], [0.33, 0.72, 0.64], [0.98, 0.92, 0.76], [0.88, 0.63, 0.29]], 760, 34); g.fx.glowAt(at, [1, 0.66, 0.28], 1500, 0.7); for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), v = rnd(120, 620); g.fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * v, rnd(200, 900), Math.sin(a) * v), gravity: 420, drag: 0.9, life: rnd(0.8, 1.9), size0: rnd(9, 18), size1: 4, c0: [1, 0.86, 0.42, 1], c1: [1, 0.42, 0.10, 0], fadeOut: 0.6, glow: 1.2, tex: 'FX_Disc' }); }
  }
  // gland i has run out over the floor: he comes and drinks
  drink(i, a, live) { this.br = null; this.i = i; if (!live) { this.age = Math.min(3, i + 2); this.d.s = this.age; this.set('walk'); this.x = GLAND[i][0]; this.y = GLAND[i][1] - 700; return; } this.set('drink'); this.from = a; const s1 = Math.min(3, i + 2), k0 = sizeAt(Math.min(3, i + 1)); this.s0 = this.d.s; this.s1 = s1; const [gx, gy] = GLAND[i], back = 92 * k0 + 30, S = (this.spot = [gx, gy - back, 0]), L = this.way([a[0], a[1], a[2]], S); this.C = this.curve(L); this.T1 = clamp(this.C.getLength() / 1900, 0.8, 2.2); this.lit = this.sips = false; }
  // up on his back, twice round, and down again
  ride(a, live, t = 0) {
    this.br = null; this.set('ride', t); this.from = a; const [x0, y0, h0, , px, py] = a, l0 = LOOP[0], dx = l0[0] - px, dy = l0[1] - py, l = Math.hypot(dx, dy) || 1, by = [px - dx / l * 1000, py - dy / l * 1000]; by[1] = Math.min(by[1], GATE[2] - 1500); const L = [[x0, y0, Math.max(h0, 260)], [...by, 640], [px, py, 330], [lerp(px, l0[0], 0.55), lerp(py, l0[1], 0.55), 620]]; for (let r = 0; r < 2; r++) for (let i = 0; i < LOOP.length - (r ? 2 : 0); i++) L.push(LOOP[i]); L.push([-1350, 6250, 560], [-620, 6950, 230], [...LANDS, 0]);
    const C = this.curve(L); C.arcLengthDivisions = 1600; C.updateArcLengths(); const len = C.getLength(), N = 40, sp = (s) => { const e = len - s; return lerp(1150, 1800, sst(1400, 5200, s)) * lerp(0.16, 1, sst(-150, 3400, e)); }, tb = [0]; let s = 0, T = 0; const ds = len / (N * 40); while (s < len - 1 && T < 90) { const h = 0.02; for (let i = 0; i < 5 && s < len; i++) s += sp(s) * h; T += 0.1; tb.push(Math.min(1, s / len)); } void ds; this.path = { C, T, tb, len }; this.mine = null; this.ridden.clear(); this.cool = 0.4; if (!live) return; this.R.loud('S_DrakeRoar', this.d.pos, 1.6, 0.86);
  }
  pathU(t) { const L = this.path.tb, i = clamp(t / 0.1, 0, L.length - 1.001), k = Math.floor(i); return lerp(L[k], L[k + 1], i - k); }
  // the last wall is burning: he goes to lie down at the door
  home(a, live) { this.br = null; this.age = 3; this.d.s = 3; if (!live) { this.set('rest', 9); this.x = REST.x; this.y = REST.y; this.h = 0; this.yaw = REST.yaw; return; } this.set('home'); this.from = a; this.C = this.curve([[a[0], a[1], a[2]], [lerp(a[0], 300, 0.6), 8900, 420], [500, 9800, 330], [250, 10420, 150], [-420, 10760, 10], [REST.x, REST.y, 0]]); this.T1 = 4.2; }

  shows(dt) {
    const d = this.d, W = d.want, t = (this.t += dt), R = this.R; if (this.mode === 'egg') return;
    if (this.mode === 'hatch') {
      d.show(t > 1.0); this.x = NEST[0]; this.y = NEST[1]; const P = R.g.player.pos, to = this.toward || (this.toward = [clamp(P.x - R.A.c[0], -2600, 2600), clamp(P.z - R.A.c[1], -10000, -5400)]), yw = Math.atan2(to[0] - NEST[0], to[1] - NEST[1]);
      if (t < 1.0) { this.rock = 1; this.yaw = yw + 0.9; return; } if (!this.open) this.broken(true); const q = t - 1; this.h = 50 + 170 * ease(clamp((q - 0.2) / 0.7, 0, 1)); W.lie = q < 0.35 ? 1 : 0; W.rear = q > 0.45 && q < 2.3 ? 0.55 : 0; W.shake = q > 0.9 && q < 1.5 ? 1 : 0; W.lid = q < 0.6 ? 0.9 : 0.04; W.frill = q > 1.5 ? 1 : 0.2; W.spread = q > 1.6 && q < 2.4 ? 0.9 : 0.1; W.gx = q < 1.5 ? 0.7 * Math.sin(q * 4) : 0; W.up = q > 1.7 && q < 2.4 ? 0.35 : 0.05; W.jaw = q > 1.75 && q < 2.35 ? 0.8 : 0; W.brow = -0.8; this.yaw += ang(yw - this.yaw) * Math.min(1, dt * (q > 1.2 ? 6 : 0.5));
      if (q > 1.75 && !this.cried) { this.cried = true; R.loud('S_DrakeCry', d.pos, 1.5, 1.25); const m = this.mouth(); for (let i = 0; i < 9; i++) R.g.fx.add({ pos: m.clone(), vel: d.mouth(V3(), _d) && _d.clone().multiplyScalar(rnd(160, 420)).add(V3(rnd(-60, 60), rnd(40, 160), rnd(-60, 60))), life: rnd(0.3, 0.6), size0: 14, size1: rnd(50, 80), c0: [1, 0.8, 0.3, 1], c1: [1, 0.36, 0.06, 1], fadeOut: 0.3, tex: 'FX_Flame', glow: 1 }); }
      if (q > 2.5) { const j = clamp((q - 2.5) / 0.9, 0, 1), a = to[0] - NEST[0], b = to[1] - NEST[1], l = Math.hypot(a, b) || 1, D = Math.min(1950, l); this.x = NEST[0] + a / l * D * j; this.y = NEST[1] + b / l * D * j; this.h = lerp(220, 0, j) + 420 * Math.sin(Math.PI * j) * (1 - 0.3 * j); this.v = D / 0.9; W.air = j < 0.88 ? 1 : 0; W.flap = 1; W.rear = 0; if (j >= 1) { W.air = 0; W.lie = W.jaw = W.shake = 0; this.set('walk'); this.cool = 1.2; } }
      this.common(dt, true); return;
    }
    if (this.mode === 'drink') {
      const T1 = this.T1, G = R.gl[this.i], gate = GATE[this.i], u = t / T1; for (const k of ['rear', 'crouch', 'jaw', 'up', 'gx', 'puff', 'coil', 'spread', 'shake', 'lie']) W[k] = 0; W.frill = 0.5;
      if (u < 1) { this.along(this.C, ease(u), dt); W.air = this.h > 60 && u < 0.9 ? 1 : 0; W.flap = 1; this.common(dt); return; }
      const q = t - T1; this.v = 0; this.vh = 0; W.air = 0; W.flap = 0; { const k0 = sizeAt(d.s), [gx, gy] = GLAND[this.i]; this.h = 0; this.x = lerp(this.x, gx, Math.min(1, dt * 8)); this.y = lerp(this.y, gy - 92 * k0 - 30, Math.min(1, dt * 8)); } this.yaw += ang((q < 3.3 ? 0 : Math.atan2(0, 1)) - this.yaw) * Math.min(1, dt * 7);
      const drinks = q < 2.0; if (!this.sips) { this.sips = true; R.loud('S_DrakeDrink', d.pos, 1.3, [1.45, 1.1, 0.86][this.i]); } W.up = drinks ? 1.05 : 0; W.jaw = drinks ? 0.72 + 0.2 * Math.sin(q * 16) : 0; W.puff = q < 2.9 ? sst(0.2, 2.2, q) : 0; W.coil = drinks ? 0.35 : 0; W.brow = -0.4; W.lid = drinks ? 0.45 : 0.04; G.sip = drinks || t < 3 ? this.mouth().y : null; d.glow = 0.5 * sst(0.3, 2.2, q) * (1 - sst(3.4, 5.4, q));
      { const g0 = sst(1.7, 3.0, q), was = d.s; d.s = lerp(this.s0, this.s1, g0) + 0.10 * Math.sin(g0 * Math.PI * 3) * (1 - g0) * (this.s1 > this.s0 ? 1 : 0); d.swell = 0.06 * Math.sin(clamp(q / 3, 0, 1) * Math.PI * 5) * (1 - sst(2.4, 3.2, q)); if (was < this.s1 && q > 1.7 && !this.grew && this.s1 > this.s0) { this.grew = true; R.loud('S_DrakeGrow', d.pos, 1.4, [1.15, 0.9][this.i] || 0.8); } if (g0 > 0 && g0 < 1 && Math.random() < dt * 60) { const a = rnd(0, TAU), r = 60 * sizeAt(d.s); R.g.fx.add({ pos: d.pos.clone().add(V3(Math.cos(a) * r, rnd(20, 60 * sizeAt(d.s)), Math.sin(a) * r)), vel: V3(Math.cos(a) * 200, rnd(200, 700), Math.sin(a) * 200), gravity: 300, drag: 1, life: rnd(0.6, 1.4), size0: rnd(10, 22), size1: 5, c0: [1, 0.84, 0.36, 1], c1: [1, 0.36, 0.06, 0], fadeOut: 0.5, glow: 1.2, tex: 'FX_Disc' }); } if (q > 3) { this.age = Math.max(this.age, this.s1); d.swell = 0; } }
      if (q > 2.9 && q < 3.9) { W.rear = 1; W.spread = 1; W.jaw = q > 3.05 ? 1 : 0.1; W.frill = 1; W.up = 0.5; W.brow = 1; if (!this.roared) { this.roared = true; R.loud('S_DrakeRoar', d.pos, 1.8, [1.3, 1.0, 0.86][this.i]); R.g.shakeAt(d.pos, 1600); } }
      if (q > 3.9 && !this.lit) { this.lit = true; const to = R.abs(GLAND[this.i][0] * 0.5, gate - 60, this.gh(0, gate) + 560); this.br = { t: 0, dur: 2.0, to: to.clone(), goal: to, wall: true, n: 0 }; }
      if (q > 4.6 && R.walls[this.i].t < 0) { R.walls[this.i].burn(GLAND[this.i][0] * 0.5, this.gh(0, gate) + 560, true); R.wallLit(this.i); }
      if (q > 6.4) { G.sip = null; this.grew = this.roared = this.lit = false; this.br = null; for (const k of ['rear', 'crouch', 'jaw', 'up', 'gx', 'puff', 'coil', 'spread', 'shake']) W[k] = 0; d.glow = 0; d.s = this.s1; this.age = this.s1; this.cool = 1.5; this.turnsN = 0; this.set('walk'); if (this.i === 2) R.homeward(); } this.common(dt); return;
    }
    if (this.mode === 'ride') {
      const T = this.path.T, u = this.pathU(t), q = this.along(this.path.C, u, dt, 7); this.slope = Math.asin(clamp(q.y, -1, 1)); this.h = Math.max(this.h, 0); const g = this.h; W.air = t < T - 0.7 ? 1 : 0; W.flap = clamp(0.22 + this.slope * 1.4 + 0.22 * Math.sin(t * 0.7) + (t > T - 2.5 ? 0.6 : 0), 0.04, t < 2 || t > T - 2.5 ? 1 : 0.42); W.glide = clamp(1.05 - W.flap * 1.1, 0, 1); void g; W.dip = t > 1.2 && t < T - 2 ? 0.55 : 0; if (!this.br) W.coil = -0.5; this.common(dt); if (t >= T + 0.5) { W.dip = W.coil = 0; this.letAll(); this.set('walk'); this.cool = 2; this.turnsN = 0; this.vh = 0; } return;
    }
    if (this.mode === 'home') { const u = t / this.T1; if (u < 1) { this.along(this.C, 1 - (1 - u) ** 1.7, dt, 5); W.air = this.h > 40 ? 1 : 0; W.flap = u < 0.6 ? 0.8 : 0.3; W.glide = u > 0.6 ? 0.8 : 0; } else { this.v = 0; W.air = 0; this.h = 0; this.yaw += ang(REST.yaw - this.yaw) * Math.min(1, dt * 1.6); this.tr = 0; if (u > 1.35) this.set('rest'); } this.common(dt); return; }
    if (this.mode === 'rest') { if (t > 1.2 && !this.slept) { this.slept = true; R.loud('S_DrakeSleep', d.pos, 1.5, 0.9); } for (const k in d.want) W[k] = 0; W.frill = 0.15; W.v = 0; W.lie = 1; W.brow = -0.7; const P = R.g.player.pos, D = Math.hypot(P.x - d.pos.x, P.z - d.pos.z); this.nearT = clamp((this.nearT || 0) + (D < 900 ? dt : -dt * 0.4), 0, 3); W.lid = t > 2.6 && this.nearT < 1.2 ? 1 : 0.28; W.puff = 0.25 + 0.25 * Math.sin(t * 1.1); W.gx = -0.5; }
  }
  // his stride, his wings and his lean, from how he is moving. fixed: leave out what the show says itself
  common(dt, fixed) {
    const W = this.d.want, k = this.size; W.v = this.h < 60 ? this.v / k : 0; W.turn = this.tr; if (!fixed && this.mode === 'walk') { W.air = this.h > 26 || this.hopT > 0 ? 1 : 0; if (this.age === 3) { W.flap = clamp(0.42 + this.vh / 700 + (this.v < 1150 ? 0.25 : 0) + 0.35 * Math.sin(this.t * 0.8), 0.08, 1); W.glide = clamp(1.1 - W.flap * 1.5, 0, 1); } else { W.flap = 1; W.glide = 0; } }
    W.bank = this.h > 60 ? clamp(-this.tr * (0.30 + 0.10 * this.d.s), -0.95, 0.95) : 0; W.pitch = this.h > 60 ? clamp(Math.atan2(this.vh, Math.max(300, this.v)) * 0.8, -0.7, 0.7) : 0;
  }

  // ================================================================ his fire, on every screen
  mouth() { return this.d.mouth(this._m || (this._m = V3())); }
  flame(dt) {
    const b = this.br, W = this.d.want, R = this.R, g = R.g; if (!b) return; b.t += dt; b.to.lerp(b.goal, 1 - Math.exp(-dt * 7)); const t = b.t, on = t >= PULL && t < PULL + b.dur, d = this.d, h = d.head(V3()), dx = b.to.x - h.x, dy = b.to.y - h.y, dz = b.to.z - h.z; W.gx = clamp(ang(Math.atan2(dx, dz) - this.yaw), -1.5, 1.5); W.up = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -1.1, 1.1); W.jaw = on ? 0.92 : t < PULL ? 0.12 : 0.3; W.coil = t < PULL ? 0.95 : on ? -0.45 : 0; W.puff = t < PULL ? 1 : on ? 0.5 : 0; W.brow = 1; W.frill = 1; if (this.h < 40 && !b.wall) { W.crouch = 0.45; W.spread = 0.6; }
    if (on && d.rig) { const m = this.mouth(), k = clamp(d.s, 1, 3) + (b.wall ? 0.25 : 0); breath(g, m, b.to, Math.min(3, k), dt); if (!b.wall) { const [x, y] = R.loc(b.to); if (Math.abs(b.to.y - this.gh(x, y)) < 260 && (this.fireT -= dt) <= 0) { this.fireT = 0.09; R.mould.light(x, y, AG[this.age].wide * 0.9); } } if (!b.snd) { b.snd = true; R.loud('S_DrakeFire', m, 1.3, [0, 1.35, 1.08, 0.84][Math.round(clamp(d.s, 1, 3))]); } if (b.dur > 1.3 && t > PULL + 1.0 && !b.snd2) { b.snd2 = true; R.loud('S_DrakeFire', m, 1.1, [0, 1.3, 1.02, 0.8][Math.round(clamp(d.s, 1, 3))]); } }
    if (t > PULL + b.dur + 0.18) { this.br = null; for (const q of ['gx', 'up', 'jaw', 'coil', 'puff', 'crouch', 'spread']) W[q] = 0; W.brow = 0; W.frill = 0.5; this.cool = this.mode === 'ride' ? 3.1 : AG[this.age].cool; if (++this.brN % 2 === 0) this.whoN++; if (this.age === 3 && Math.random() < 0.3) this.turnsN = -this.turnsN; }
  }

  // ================================================================ on his back
  // who sits where: everybody by the order of their names, so that every screen has the same
  order() { const g = this.R.g, me = String(g.net.me || 'me'), L = [me, ...(g.net.ghosts ? [...g.net.ghosts.keys()] : [])].map(String).sort(); return (id) => Math.max(0, L.indexOf(id === 'me' ? me : String(id))); }
  // (they stand on him: sitting, one saw his neck and little else. The first right behind the neck, before the wings; the others behind the first)
  seat(n, out) { const s = this.d.seat(out, 2, [-20, 16, 46, 74][n % 4]); s.y += HALF - 4; return s; }
  seatOf(P) { if (this.mode !== 'ride' || !this.ridden.has(P.peer) || !this.d.rig) return null; return this.seat(this.order()(P.peer), V3()); }
  hold(Q, dt) {
    if (this.mode !== 'ride') { this.mine = null; return false; } this.step(dt); this.stepped = true; const R = this.R, T = this.path.T; let M = this.mine; if (Q.dead || Q.downed) { this.drop(); return false; }
    if (!M) { const near = Math.hypot(this.d.pos.x - Q.pos.x, this.d.pos.z - Q.pos.z); if (this.t < 1.05 || this.t > T - 7 || R.t < this.out || (this.t > 4 && near > 2600)) return false; M = this.mine = { u: 0, from: Q.pos.clone(), dur: clamp(Q.pos.distanceTo(this.d.pos) / 2600, 0.75, 1.8) }; R.g.audio.play('S_DrakeWing', 0.9, 1.1); const id = String(R.g.net.me || 'me'); if (R.host) R.cue('on', id); else R.ask(['on', id]); }
    if (this.t > T - 0.15) { const s = this.order()('me') % 2 ? 1 : -1; this.drop(); Q.vel.set(Math.cos(this.yaw) * 420 * s, 380, -Math.sin(this.yaw) * 420 * s); Q.grounded = false; Q.launchedT = 0.08; Q.airJumps = 0; return false; }
    M.u = Math.min(1, M.u + dt / M.dur); const s = this.seat(this.order()('me'), this._s || (this._s = V3())); if (M.u < 1) { const e = ease(M.u); Q.pos.lerpVectors(M.from, s, e); Q.pos.y += 260 * Math.sin(Math.PI * e) * (1 - e * 0.5); } else Q.pos.copy(s); Q.vel.set(0, 0, 0); Q.grounded = true; Q.timeSinceJump = 0.3; Q.sliding = Q.wallRunning = false; Q.dashT = 0; Q.airJumps = 0; Q.launchedT = 0; Q.fovKick = Math.max(Q.fovKick || 0, this.v / 330); return true;
  }
  drop() { if (!this.mine) return; this.mine = null; const R = this.R, id = String(R.g.net.me || 'me'); if (R.host) R.cue('off', id); else R.ask(['off', id]); }
  jump(Q) { if (this.mode !== 'ride' || !this.mine || this.mine.u < 1) return this.mode === 'ride' && !!this.mine; this.drop(); this.out = this.R.t + 4; Q.vel.set(Math.sin(this.yaw) * 900, 560, Math.cos(this.yaw) * 900); Q.grounded = false; Q.launchedT = 0.08; Q.airJumps = 0; Q.timeSinceJump = 0; return true; }
  letAll() { this.mine = null; this.ridden.clear(); }

  // (NOTES 515) you see through what of him is before your sights: on his back always, on the floor and under him while there is a fight and he is near
  clearView(dt) {
    const d = this.d, P = this.R.g.player; if (this.mode === 'ride' && this.mine) { d.through(this.mine.u >= 1 ? 1 : 0, 0.30, 0.62, 1e6, dt); return; }
    if ((this.seeT = (this.seeT || 0) - dt) <= 0) { this.seeT = 0.2; this.seeOn = this.mode === 'walk' && this.crowd(P.pos, 2600) > 0; } d.through(this.seeOn ? 1 : 0, 0.13, 0.36, [0, 900, 1500, 2600][this.age], dt);
  }

  // ================================================================ every frame
  // (while you ride he has to have moved before you do: hold() then calls this first)
  step(dt) {
    this.shows(dt); const d = this.d, W = d.want;
    if (this.mode === 'walk') { this.t += 0; if (!this.R.host) this.follow(dt); if (!this.br) { W.jaw = 0; W.crouch = W.rear = W.spread = W.puff = W.coil = W.lie = W.shake = 0; W.lid = 0.04; W.frill = 0.5; const E = this.foe(), P = this.R.g.player.pos, h = d.pos; let to = null; if (E && this.v < 900) { to = E.pos; W.brow = 0.8; } else if (this.idle > 0) { to = P; W.brow = -0.7; } else W.brow = 0; this.idle -= dt; if (this.idle < -4) this.idle = rnd(1.5, 3); if (to) { W.gx = clamp(ang(Math.atan2(to.x - h.x, to.z - h.z) - this.yaw), -1.1, 1.1); W.up = clamp(Math.atan2(to.y - h.y - this.size * 90, Math.hypot(to.x - h.x, to.z - h.z)), -0.6, 0.5); } else { W.gx = clamp(this.tr * 0.25, -0.5, 0.5); W.up = 0; } } this.common(dt); }
    this.flame(dt); this.place(); d.pose(dt);
  }
  // a guest: to where the host says he is
  follow(dt) { const n = this.net; if (!n) return; n.t += dt; const px = n.x + n.vx * Math.min(0.25, n.t), py = n.y + n.vy * Math.min(0.25, n.t), k = 1 - Math.exp(-dt * 9), x0 = this.x, y0 = this.y, h0 = this.h; this.x += (px - this.x) * k; this.y += (py - this.y) * k; this.h += (n.h - this.h) * k; const e = ang(n.yaw - this.yaw), w = e * k; this.yaw += w; this.tr += (w / Math.max(dt, 0.001) - this.tr) * Math.min(1, dt * 6); this.v += (Math.hypot(this.x - x0, this.y - y0) / Math.max(dt, 0.001) - this.v) * Math.min(1, dt * 8); this.vh += ((this.h - h0) / Math.max(dt, 0.001) - this.vh) * Math.min(1, dt * 6); this.hopT = this.h > 40 ? 0.1 : 0; }
  frame(dt) {
    if (!this.stepped) this.step(dt); this.stepped = false; this.clearView(dt); const R = this.R, g = R.g, T = g.time || 0; this.brN = this.brN || 0;
    // the egg: it stirs, more and more
    if (this.mode === 'egg' || (this.mode === 'hatch' && !this.open)) { const k = this.mode === 'hatch' ? 1 : clamp(R.stir || 0, 0, 1); this.rockT -= dt * (0.6 + 2.4 * k); if (this.rockT < 0) { this.rockT = rnd(1.2, 2.2); this.rock = 0.35 + 0.65 * k; this.rA = rnd(0, TAU); if (Math.hypot(g.player.pos.x - this.egg.position.x, g.player.pos.z - this.egg.position.z) < 3600) R.loud('S_EggKnock', this.egg.position, 0.7 + 0.5 * k, rnd(0.9, 1.1)); if (k > 0.35) { this.lines.visible = true; R.chips(this.egg.position.clone().add(V3(0, 340, 0)), 4, [[0.33, 0.72, 0.64], [0.98, 0.92, 0.76]], 300, 16); } } this.rock *= Math.exp(-dt * (this.mode === 'hatch' ? 0 : 2.2)); const a = this.rock * 0.085 * Math.sin(T * 19), c = this.rA || 0; this.egg.rotation.set(Math.cos(c) * a, 0, Math.sin(c) * a); this.lines.material.uniforms.uGlow.value = 0.4 + 0.7 * k * (0.6 + 0.4 * Math.sin(T * 7)); }
    // what flew off it
    if (this.open) for (const q of this.caps) { if (!q.m.visible || q.t === undefined) continue; q.t += dt; const m = q.m, gy = R.T_.H(q.p.x, q.p.z); if (q.t < 2.4) { q.v.y -= 1700 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < gy - 250) { q.p.y = gy - 250; q.v.set(q.v.x * 0.4, Math.abs(q.v.y) * 0.25, q.v.z * 0.4); q.w.multiplyScalar(0.3); } m.position.copy(q.p); m.rotation.x += q.w.x * dt; m.rotation.y += q.w.y * dt; m.rotation.z += q.w.z * dt; } else if (q.t > 7) { m.position.y -= dt * 60; if (q.t > 14) m.visible = false; } }
    // his wings can be heard
    { const W = this.d.c; if (this.d.on && W.air > 0.5 && W.flap > 0.25) { const f = this.d.fp; if ((this.fp0 || 0) > f) R.loud('S_DrakeWing', this.d.pos, clamp(0.35 + 0.35 * (this.d.s - 1), 0.3, 1.1) * W.flap, [0, 1.7, 1.25, 0.9][Math.round(clamp(this.d.s, 1, 3))]); this.fp0 = f; } }
    this.emb.material.uniforms.uGlow.value = this.open ? 0.25 + 0.1 * Math.sin(T * 3) : 0.5 + 0.2 * Math.sin(T * 2.3);
  }

  // ================================================================ said to everyone
  state() { return [this.mode === 'egg' ? 0 : 1, this.age, this.mode === 'ride' ? [this.from, Math.round(this.t * 10) / 10] : 0, ...this.here()]; }
  restore(a) { if (!Array.isArray(a) || !a[0]) return; this.hatch(false); this.age = clamp(a[1] | 0, 1, 3); this.d.s = this.age; this.x = +a[3] || 0; this.y = +a[4] || 0; this.h = +a[5] || 0; this.yaw = +a[6] || 0; if (Array.isArray(a[2])) this.ride(a[2][0], false, +a[2][1] || 0); }
  cued(kind, a) {
    if (kind === 'w') { if (this.R.host) return true; const n = this.net, x = +a[1] || 0, y = +a[2] || 0; this.net = { x, y, h: +a[3] || 0, yaw: (+a[4] || 0) / 100, t: 0, vx: n ? clamp((x - n.x) / 0.12, -3000, 3000) : 0, vy: n ? clamp((y - n.y) / 0.12, -3000, 3000) : 0 }; if (a.length > 5 && this.br && !this.br.wall) this.br.goal = V3(this.R.A.c[0] + (+a[5] || 0), +a[6] || 0, this.R.A.c[1] + (+a[7] || 0)); return true; }
    if (kind === 'br') { const p = V3(this.R.A.c[0] + (+a[1] || 0), +a[2] || 0, this.R.A.c[1] + (+a[3] || 0)); this.br = { t: 0, dur: clamp((+a[0] || 100) / 100, 0.3, 4), to: p, goal: p.clone() }; return true; }
    if (kind === 'hatch') { this.hatch(true); return true; } if (kind === 'on') { if (String(a) !== String(this.R.g.net.me || 'me')) this.ridden.add(this.key(a)); return true; } if (kind === 'off') { this.ridden.delete(this.key(a)); return true; } return false;
  }
  key(id) { const L = this.R.g.net.ghosts; if (L) for (const k of L.keys()) if (String(k) === String(id)) return k; return id; }
}
const _d = V3(); void UP; void HALF; void RY; void top;
