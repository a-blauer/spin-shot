// (NOTES 607) What the Headless Knight does on the square under the tower (his body, his horse and his head: boss_knight.js).
// On the horse:
//   HdlPass      past you at a gallop with the sword out, and round, and past you again. Where he has ridden green fire stays on the stones: low enough to jump
//   HdlLeap      the horse gathers itself, and is on the spot you were running to
//   HdlHead      he throws his head. It bounces after you, laughing, three times or four, and goes back to his hand
//   HdlEmbers    round you at a gallop, his head whirled by its handle over his shoulder, and what flies off it flies at you
//   HdlClose     you are next to him: the fore hooves for who is in front, the hind ones for who is behind, the sword for who is on his right
// At half of his health the horse has had enough, and throws him off. On his feet:
//   HdlCuts      from the right, from the left, and straight down; each one turned to where you are by then
//   HdlBowl      he bowls his head at you. It rolls after you and snaps: jump. When it has run out it lies somewhere and shouts for him, and he goes to look for it and hits at whatever is in his way, which is mostly nothing
//   HdlHunt      he holds it up, it laughs, and riders of smoke come over the square, one way after another, each of them through where you are by then
//   HdlPlunge    the sword down into the stones, and cracks with green fire in them run out to you
// Near the end he puts his head on (the wrong way round, at first), and has both hands for his sword:
//   HdlDash      the point of it at you, and he comes after it
// Where he may go is the level's to say (rules_clock.js hold); without one he goes anywhere.
import * as THREE from 'three';
import { V3, clamp, flat, ground, near, foe, ahead, facing, nextGid, face, mark, yawOf, stride } from './bosskit.js';
import { LOOKS, TICKS } from './floorlooks.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { shape } from './propkit.js';
import { flames, SOUL } from './props_hollow.js';
import { KINDS } from './flykinds.js';
import { SIZE, KZ, LEAP, LOOSE, ROLL, CUT, SLAM, SWEEP, REAR, OFF, FALL, KICK, PLUNGE, FIX, HR } from './boss_knight.js';

const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isKnight ? E.puppet.actor : null), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + (b - a) * Math.random();
const RED = [1, 0.30, 0.12], DUST = [0.46, 0.48, 0.56], GLOW = [0.34, 1, 0.56], HOOF = 94 * SIZE / 2.05, len = (v) => Math.hypot(v.x, v.z), dirOf = (h) => V3(Math.sin(h), 0, Math.cos(h)), left = (d) => V3(d.z, 0, -d.x), FLAIL = 0.90;
// p, or the nearest place to it he may be, m from the edge
const inside = (E, p, m = 0) => { const R = rule(E); if (!R || !R.hold) return p.clone(); const [x, y] = R.loc(p), q = R.hold(x, y, m); return p.clone().add(V3(q[0] - x, 0, q[1] - y)); };
const gy = (E, x, z) => (E.game.groundZ ? E.game.groundZ(x, z) : E.game.zoneZ(x, z)), to = (E, P) => V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z);
const carry = (E, x, z, up = 0) => { E.collides = false; E.pos.set(x, gy(E, x, z) + E.half + up, z); E.vel.set(0, 0, 0); E.stop(); E.airUp = up > 8; }, down = (E) => { E.collides = true; E.airUp = false; E.vel.set(0, 0, 0); E.stop(); };
const voice = (E, n, v = 1, p = 1) => E.game.audio.playAt(n, E.pos, v, p);
const who = (E, i) => { const L = near(E); return L.length ? (i ? L[i % L.length] : foe(E)) : E.game.player; };
// what he shouts when it is not in his hand
export const words = () => ['S_KniSay', 'S_KniSayB', 'S_KniSayC'][Math.floor(Math.random() * 3)];
const spot = (E, n) => { const Q = actor(E); return Q ? Q.spot(n) : E.pos.clone().add(V3(0, 160, 0)); };
// ---- what is done with his head is said to everybody, so that it is in the same place for all of them: hop x y z (how long, in hundredths; how high), home, take (it is in his hand), say (how long, in tenths)
export function headDo(Q, k, a) {
  if (!Q) return; if (k === 'hop') Q.hop(a[0], a[1], a[2], Math.max(0.05, a[3] / 100), a[4] || 0, a[5] || 9); else if (k === 'home') Q.home((a[0] || 40) / 100, a[1] ?? 140); else if (k === 'take') Q.catchIt(0.12); else if (k === 'say' && Q.k) Q.k.say = (a[0] || 10) / 10;
}
const tell = (E, k, ...a) => { const R = rule(E), L = a.map((v) => Math.round(v)); if (R && R.headGo) R.headGo(k, L); else headDo(actor(E), k, L); };
const hopTo = (E, p, T, H = 0, spin = 9) => tell(E, 'hop', p.x, p.y + HR * 1.1, p.z, T * 100, H, spin);
// ---- at a gallop towards a place: he turns as fast as a horse can, he gets up to speed and slows down
function gallop(E, S, dt, at, v, turn = 3.6) {
  if (S.h === undefined) { const f = facing(E); S.h = Math.atan2(f.x, f.z); S.v = S.v || 0; } const q = wrap(Math.atan2(at.x - E.pos.x, at.z - E.pos.z) - S.h); S.h += clamp(q, -turn * dt, turn * dt); S.v += clamp(v - S.v, -3200 * dt, 3000 * dt);
  const d = dirOf(S.h), c = inside(E, E.pos.clone().addScaledVector(d, S.v * dt), 230); carry(E, c.x, c.z); face(E, d, 2600); return d;
}
const round = (E, P, r, s, on = 0.5) => { const a = Math.atan2(E.pos.x - P.pos.x, E.pos.z - P.pos.z) + s * on; return inside(E, V3(P.pos.x + Math.sin(a) * r, 0, P.pos.z + Math.cos(a) * r), 330); };
// a way something will come, marked before it does: in pieces, each of them lands when it is there
function runway(E, a, d, L, w, off, t0, v, k, look, head = HOOF) { const g = nextGid(), n = Math.max(1, Math.round(L / 330)), s = L / n, o = left(d).multiplyScalar(off); for (let i = 0; i < n; i++) mark(E, a.clone().addScaledVector(d, s * (i + 0.5)).add(o), s / 2 + 6, t0 + Math.max(0, s * (i + 0.45) - head) / v, k, g, look, { kind: 1, w, yaw: yawOf(d) }, RED); return g; }
// how long a lane from a along d can be, before it leaves the square
const room = (E, a, d, L, m = 210) => { for (; L > 500; L -= 90) { const e = a.clone().addScaledVector(d, L); if (inside(E, e, m).distanceTo(e) < 5) break; } return L; };
const low = (E) => E.health < E.maxHealth * 0.76;

export const KNIGHT_MOVES = {
  // past you, with you on his right, where the sword is
  HdlPass(E, dt, C, S) {
    const T = E.bossT, V = 2150, W0 = 0.52, N = low(E) ? 3 : 2; if (S.st === undefined) { S.st = 0; S.n = 0; S.m = 'turn'; S.v = 320; } const t = T - S.st, P = who(E, S.n), q0 = to(E, P), l = len(q0);
    if (S.m === 'turn') {
      E.act = null; const q = flat(q0), f = facing(E), c = f.x * q.x + f.z * q.z, far = l > 860, max = S.n ? 1.6 : 1.2; let at = P.pos; if (!far && t < max * 0.6) at = inside(E, E.pos.clone().addScaledVector(q, -1000), 330);
      gallop(E, S, dt, at, far ? 640 : 1350, 5.4); if ((c > 0.94 && far && t > (S.n ? 0.25 : 0.4)) || t > max) {
        const p = ahead(E, P, W0 + l / V, 0.4, 360), d0 = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)), Q = p.addScaledVector(left(d0), 140); S.d = flat(V3(Q.x - E.pos.x, 0, Q.z - E.pos.z)); S.a = E.pos.clone(); S.near = len(V3(Q.x - S.a.x, 0, Q.z - S.a.z)); S.L = room(E, S.a, S.d, Math.min(3000, S.near + 820));
        S.m = 'set'; S.st = T; S.gone = 0; S.cut = 0; runway(E, S.a, S.d, S.L + 110, 176, -88, W0, V, 1.0, 80); voice(E, S.n ? 'S_KniYell' : 'S_KniLaugh', 1, rnd(0.95, 1.05)); } return;
    }
    const v = S.m === 'set' ? 170 * (1 - t / W0) : V * clamp(0.45 + t / 0.14, 0, 1); if (S.m === 'set' && t >= W0) { S.m = 'run'; S.st = T; E.game.fx.dust(E.feet(), DUST, 260); return; }
    S.gone += v * dt; carry(E, S.a.x + S.d.x * S.gone, S.a.z + S.d.z * S.gone); face(E, S.d, 4000); S.v = v; S.h = Math.atan2(S.d.x, S.d.z);
    if (!S.cut && S.m === 'run' && S.gone > S.near - V * SWEEP) S.cut = T; E.act = S.cut ? { n: 'sweep', t: Math.min(0.88, T - S.cut) } : S.m === 'set' ? { n: 'paw', t } : { n: 'ride', t };
    if (S.m === 'run' && S.gone >= S.L) { S.n++; S.v = 1250; if (S.n >= N) { E.bossTimer = Math.min(E.bossTimer, 0.5); return C.done(); } S.m = 'turn'; S.st = T; }
  },
  HdlLeap(E, dt, C, S) {
    const T = E.bossT; if (S.st === undefined) { S.st = 0; S.n = 0; S.m = 'low'; S.most = low(E) ? 3 : 2; } const t = T - S.st, P = who(E, S.n), w = S.n ? 0.40 : 0.62;
    if (S.m === 'low') {
      E.stop(); if (E.collides === false) down(E); E.act = { n: 'gather', t }; const p = ahead(E, P, w - t + LEAP, 0.5, 440); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); face(E, S.d); if (!S.gr) { S.gr = true; voice(E, 'S_HrsSnort', 1, 1); }
      if (t >= w - 0.10) { const l = clamp(len(V3(p.x - E.pos.x, 0, p.z - E.pos.z)), 420, 1700); S.a = E.pos.clone(); const at = inside(E, S.a.clone().addScaledVector(S.d, l), 130); S.d = flat(V3(at.x - S.a.x, 0, at.z - S.a.z)); S.b = inside(E, at.clone().addScaledVector(S.d, -HOOF), 200); S.ya = S.a.y - E.half; S.yb = gy(E, S.b.x, S.b.z); mark(E, at, 268, 0.10 + LEAP, 1.15, 0, 81, null, RED); S.m = 'go'; S.w = t; } return;
    }
    if (S.m === 'go') { E.stop(); face(E, S.d, 4000); E.act = { n: 'gather', t }; if (t > S.w + 0.10) { S.m = 'air'; S.st = T; E.game.fx.dust(E.feet(), DUST, 240); } return; }
    if (S.m === 'air') { const u = clamp(t / LEAP, 0, 1), L = S.a.distanceTo(S.b), x = S.a.x + (S.b.x - S.a.x) * u, z = S.a.z + (S.b.z - S.a.z) * u, h = 4 * u * (1 - u) * (150 + 0.12 * L) + S.ya + (S.yb - S.ya) * u - gy(E, x, z); face(E, S.d, 4000); carry(E, x, z, Math.max(0, h)); E.act = { n: 'leap', t: Math.min(t, LEAP) }; if (u >= 1) { S.m = 'down'; S.st = T; down(E); E.pos.set(S.b.x, S.yb + E.half, S.b.z); E.game.shakeAt(E.pos, 620); } return; }
    E.stop(); E.act = { n: 'land', t }; if (t > 0.34) { if (len(to(E, P)) < 560 && !S.cl) { S.cl = true; E.ownNext = 'HdlClose'; E.bossTimer = Math.min(E.bossTimer, 0.15); return C.done(); } if (S.n < S.most - 1) { S.n++; S.m = 'low'; S.st = T; S.gr = false; } else if (t > 0.5) C.done(); }
  },
  // there it goes
  HdlHead(E, dt, C, S) {
    const T = E.bossT, N = low(E) ? 5 : 4, FT = 0.62, BT = 0.53; if (S.s === undefined) { S.s = Math.random() < 0.5 ? 1 : -1; S.v = 420; S.i = -1; voice(E, 'S_KniLaugh', 1.1, 1); } const P = who(E, Math.max(0, S.i));
    gallop(E, S, dt, round(E, P, 980, S.s), T < 0.6 ? 620 : 1000, 3.8); E.act = T < 0.9 ? { n: 'hurl', t: T } : { n: 'ride', t: T };
    const go = (i, tm) => { const p = ahead(E, P, tm, i % 2 ? 0.5 : 0.25, 420), g = ground(E, inside(E, p, 40)); S.i = i; S.next = T + tm; S.p = g; mark(E, g, 205, tm, 0.85, 0, 85, null, RED); hopTo(E, g, tm, i ? 330 : 190, 11); };
    if (S.i < 0 && T > LOOSE) { voice(E, 'S_HeadThrow', 1, 1); go(0, FT); return; }
    if (S.i >= 0 && !S.back && T >= S.next) { if (S.i < N - 1) go(S.i + 1, BT); else { S.back = T; tell(E, 'home', 62, 260); } } if (S.back && T > S.back + 0.72) { E.hdAt = E.game.time + 12; C.done(); }
  },
  HdlEmbers(E, dt, C, S) {
    const T = E.bossT, G = E.game, n = low(E) ? 8 : 6, each = low(E) ? 0.36 : 0.42, t0 = 0.55; if (S.s === undefined) { const f = facing(E), P = foe(E), d = flat(to(E, P)); S.s = f.x * d.z - f.z * d.x > 0 ? 1 : -1; S.i = 0; S.v = 420; tell(E, 'say', 9); voice(E, 'S_KniYell', 1, 1.08); } const P = who(E, S.i);
    gallop(E, S, dt, round(E, P, 900, S.s), 1150, 4.0); E.act = { n: 'spin', t: T };
    if (S.i < n && T > t0 + S.i * each) { const i = S.i++, from = spot(E, 'head'), sp = 1650, a = ahead(E, P, from.distanceTo(P.pos) / sp, [0.2, 0.55, 0.45][i % 3], 420), at = V3(a.x, P.pos.y - 30, a.z), tm = Math.max(0.14, from.distanceTo(at) / sp), g = 380; G.projectiles.spawn({ hostile: true, who: E.boss.name, pos: from, vel: at.sub(from).divideScalar(tm).add(V3(0, 0.5 * g * tm, 0)), gravity: g, damage: E.attackDamage * 0.5, splash: 0, life: 4, kind: 'Ember', color: GLOW, radius: 30 }); voice(E, 'S_EmberGo', 0.9, rnd(0.92, 1.08)); }
    if (T > t0 + n * each + 0.1) C.done();
  },
  // next to him there is no good side; but it shows which one it is going to be
  HdlClose(E, dt, C, S) {
    const T = E.bossT; if (E.collides === false) down(E); if (S.st === undefined) { S.st = 0; S.i = 0; S.N = low(E) ? 3 : 2; } const t = T - S.st, P = who(E, 0), q = to(E, P), l = len(q);
    if (!S.w) { const f = facing(E), a = (q.x * f.x + q.z * f.z) / (l || 1), r = (-q.x * f.z + q.z * f.x) / (l || 1); S.w = a < -0.30 ? 'kick' : r > 0.45 ? 'hew' : 'rear'; S.f = f; S.mk = false; S.sd = 0; }
    E.stop(); const next = () => { if (S.i < S.N - 1 && l < 800) { S.i++; S.st = T; S.w = ''; } else C.done(); };
    if (S.w === 'rear') {      // up, and down on you
      const M = REAR - 0.47; E.act = { n: 'rear', t }; if (t < M) { const p = ahead(E, P, REAR - t, 0.35, 260); S.f = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); } face(E, S.f); if (!S.mk && t >= M) { S.mk = true; mark(E, E.pos.clone(), 560, REAR + 0.03 - t, 1.1, nextGid(), 82, { kind: 2, half: 0.62, yaw: yawOf(S.f) }, RED); } if (t > 0.35 * REAR && l > 380 && t < REAR - 0.1) stride(E, S.f, Math.min(330, l - 300)); if (t > REAR + 0.42) next(); return;
    }
    if (S.w === 'kick') {      // hind hooves out behind him
      const H = 0.60; face(E, S.f); E.act = { n: 'kick', t: Math.max(0, t - (H - KICK)) }; if (!S.mk && t > 0.13) { S.mk = true; const b = Math.atan2(-S.f.x, -S.f.z), w = b + clamp(wrap(Math.atan2(q.x, q.z) - b), -0.5, 0.5); mark(E, E.pos.clone().addScaledVector(S.f, -60), 430, H - t, 1.0, nextGid(), 82, { kind: 2, half: 0.62, yaw: yawOf(dirOf(w)) }, RED); } if (t > H + 0.34) next(); return;
    }
    const H = 0.62; face(E, S.f); E.act = { n: 'hew', t: Math.max(0, t - (H - SWEEP)) }; if (!S.mk && t > 0.15) { S.mk = true; const r = Math.atan2(-S.f.z, S.f.x), w = r + clamp(wrap(Math.atan2(q.x, q.z) - r), -0.5, 0.7); mark(E, E.pos.clone(), 470, H - t, 1.0, nextGid(), 83, { kind: 2, half: 0.95, yaw: yawOf(dirOf(w)), dir: -1 }, RED); } if (t > H + 0.36) next();
  },
  // ================================ on his feet
  HdlCuts(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1; if (E.collides === false) down(E); if (S.st === undefined) { S.st = 0; S.i = 0; S.L = ph > 2 ? ['cutA', 'cutB', 'cutA', 'cutC'] : ['cutA', 'cutB', 'cutC']; } const t = T - S.st, n = S.L[S.i], P = who(E, 0), H = (S.i ? 0.60 : 0.70) + (n === 'cutC' ? 0.08 : 0), hit = n === 'cutC' ? SLAM : CUT, q = to(E, P), l = len(q), R = 412, GO = 248;
    if (!S.mk) { const p = ahead(E, P, H - t, 0.4, 280); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); if (t > 0.12) { S.mk = true; S.go = clamp(l - 290, 0, GO) / Math.max(0.1, H - 0.06 - t); const at = E.pos.clone().addScaledVector(S.d, clamp(l - 290, 0, GO)); if (n === 'cutC') mark(E, at.addScaledVector(S.d, 300), 310, H - t, 1.2, nextGid(), 87, { kind: 1, w: 112, yaw: yawOf(S.d) }, RED); else mark(E, at, R, H - t, 0.85, nextGid(), 83, { kind: 2, half: 1.0, yaw: yawOf(S.d), dir: n === 'cutA' ? 1 : -1 }, RED); } }
    face(E, S.d); if (S.mk && t < H - 0.06 && S.go > 30) stride(E, S.d, S.go); else E.stop(); E.act = { n, t: Math.max(0, t - (H - hit)) };
    if (t > H + (n === 'cutC' ? 0.42 : 0.16)) { if (S.i < S.L.length - 1 && l < 1000) { S.i++; S.st = T; S.mk = false; } else C.done(); }
  },
  HdlBowl(E, dt, C, S) {
    const T = E.bossT, G = E.game, LONG = 3.1, ST = 0.20; if (S.m === undefined) { S.m = 'swing'; S.st = 0; if (E.collides === false) down(E); voice(E, 'S_KniLaugh', 1, 0.95); } const t = T - S.st, P = who(E, 0);
    if (S.m === 'swing') {
      E.stop(); E.act = { n: 'bowl', t }; if (t < ROLL - 0.34) { const p = ahead(E, P, 0.5, 0.4, 320); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); } face(E, S.d); if (!S.mk && t >= ROLL - 0.34) { S.mk = true; mark(E, E.pos.clone().addScaledVector(S.d, 620), 520, 0.50, 0, 0, 1, { kind: 1, w: 62, yaw: yawOf(S.d) }, RED); }
      if (t > ROLL) { S.m = 'roll'; S.st = T; S.a = Math.atan2(S.d.x, S.d.z); S.p = ground(E, spot(E, 'head')); S.n = 0; S.v = 1180; voice(E, 'S_HeadThrow', 1, 0.85); tell(E, 'say', 32); } return;
    }
    if (S.m === 'roll') {      // in short straight pieces, each of them turned a little to where you are
      E.stop(); E.act = t < 0.5 ? { n: 'bowl', t: ROLL + t } : { n: 'grope', t: t - 0.5 }; if (t >= S.n * ST) { S.n++; const want = Math.atan2(P.pos.x - S.p.x, P.pos.z - S.p.z), e = t > LONG - 0.7; S.v = e ? S.v * 0.62 : 1060; if (!e) S.a += clamp(wrap(want - S.a), -0.42, 0.42); const p = S.p.clone().addScaledVector(dirOf(S.a), S.v * ST), c = inside(E, p, 90); if (c.distanceTo(p) > 12) S.a = Math.atan2(P.pos.x - c.x, P.pos.z - c.z); S.p = ground(E, c); hopTo(E, S.p, ST, 0, clamp(S.v / 62, 2, 17)); }
      if (t > LONG) { S.m = 'lost'; S.st = T; S.b = -1; tell(E, 'say', 60); } return;
    }
    if (S.m === 'lost') {      // where are you? Here! Where?
      const d = V3(S.p.x - E.pos.x, 0, S.p.z - E.pos.z), l = len(d), b = Math.floor(t / FLAIL); if (l < 130 || t > 6.5) { S.m = 'pick'; S.st = T; return; } const w = flat(d); stride(E, w, 330); E.act = { n: 'flail', t }; if (b !== S.b) { S.b = b; const a = Math.atan2(w.x, w.z) + rnd(-0.5, 0.5); face(E, dirOf(a)); mark(E, E.pos.clone().addScaledVector(w, 120), 400, FLAIL * 0.5, 0.8, 0, 83, { kind: 2, half: 1.15, yaw: yawOf(dirOf(a)), dir: b % 2 ? -1 : 1 }, RED); } return;
    }
    E.stop(); face(E, flat(V3(S.p.x - E.pos.x + 1, 0, S.p.z - E.pos.z))); E.act = { n: 'pick', t }; if (!S.got && t > 0.38) { S.got = true; tell(E, 'take'); } if (t > 0.85) { E.bowlAt = G.time + 17; C.done(); }
  },
  HdlHunt(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, N = ph > 2 ? 5 : 4, W = 0.80, V = 2300, each = ph > 2 ? 0.50 : 0.56; E.stop(); if (E.collides === false) down(E); face(E, flat(to(E, foe(E)))); E.act = { n: ph > 2 ? 'plunge' : 'hoist', t: ph > 2 ? Math.min(T, 1.2) : T }; if (!S.i) S.i = 0; if (!S.y && T > 0.3) { S.y = true; voice(E, 'S_KniLaugh', 1.5, 0.86); tell(E, 'say', 17); S.a = Math.random() * 6.283; }
    if (S.y && S.i < N && T > 0.55 + S.i * each) { const i = S.i++, P = who(E, i), a = S.a + i * 2.2 + rnd(-0.3, 0.3), d = dirOf(a), c = ahead(E, P, W + 0.35, 0.35, 360); let L0 = 300; for (; L0 < 2600; L0 += 90) { const e = c.clone().addScaledVector(d, -L0); if (inside(E, e, 20).distanceTo(e) > 5) break; } let L1 = 300; for (; L1 < 2600; L1 += 90) { const e = c.clone().addScaledVector(d, L1); if (inside(E, e, 20).distanceTo(e) > 5) break; } const s = c.clone().addScaledVector(d, -L0), L = L0 + L1; runway(E, s, d, L, 124, 0, W, V, 0.9, 86); const R = rule(E); if (R && R.huntGo) R.huntGo([s.x, s.z, a * 100, L, W * 100, V].map(Math.round)); }
    if (T > 0.55 + N * each + 0.55) { E.huntAt = G.time + 15; C.done(); }
  },
  HdlPlunge(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, N = 2, V = 1900; if (E.collides === false) down(E); if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st, P = who(E, S.n); E.stop(); E.act = { n: 'plunge', t };
    if (!S.mk) { const p = ahead(E, P, 0.7, 0.35, 320); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); if (t > 0.12) { S.mk = true; const at = E.pos.clone().addScaledVector(S.d, 110), a = Math.atan2(S.d.x, S.d.z), K = ph > 2 ? [0, -0.30, 0.30, -0.62, 0.62] : S.n ? [0, -0.34, 0.34, -0.70, 0.70] : [0, -0.36, 0.36]; for (const k of K) { const d = dirOf(a + k); runway(E, at, d, room(E, at, d, k ? 1500 : 1900, 20), 66, 0, PLUNGE - t, V, 0.85, 84, 60); } } } face(E, S.d);
    if (t > (S.n < N - 1 ? 1.15 : 1.5)) { if (S.n < N - 1) { S.n++; S.st = T; S.mk = false; } else C.done(); }
  },
  HdlDash(E, dt, C, S) {
    const T = E.bossT, V = 2500, W0 = 0.56; if (S.m === undefined) { S.m = 'set'; S.st = 0; if (E.collides === false) down(E); voice(E, 'S_KniYell', 1.1, 0.92); } const t = T - S.st, P = who(E, 0), l = len(to(E, P));
    if (S.m === 'set') { E.stop(); E.act = { n: 'lunge', t: Math.min(t, 0.42) }; if (!S.mk) { const p = ahead(E, P, W0 - t + l / V, 0.4, 320); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); if (t > 0.10) { S.mk = true; S.a = E.pos.clone(); S.L = room(E, S.a, S.d, clamp(l + 380, 800, 1900), 130); runway(E, S.a, S.d, S.L + 260, 104, 0, W0 - t, V, 1.05, 80, 300); } } face(E, S.d); if (t > W0) { S.m = 'run'; S.st = T; S.gone = 0; E.game.fx.dust(E.feet(), DUST, 200); } return; }
    if (S.m === 'run') { S.gone = Math.min(S.L, S.gone + V * clamp(0.5 + t / 0.08, 0, 1) * dt); carry(E, S.a.x + S.d.x * S.gone, S.a.z + S.d.z * S.gone); face(E, S.d, 4000); E.act = { n: 'lunge', t: 0.42 + t }; if (S.gone >= S.L) { S.m = 'end'; S.st = T; down(E); E.game.fx.dust(E.feet(), DUST, 160); } return; }
    E.stop(); E.act = { n: 'lunge', t: 1.2 }; if (t > 0.18) { if (l < 520) E.ownNext = 'HdlCuts'; E.bossTimer = Math.min(E.bossTimer, 0.3); C.done(); }
  },
};
// what he does next: by how far off you are, and what he has done lately
export function knightPick(E, dist, ph, kids, add) {
  const T = E.game.time, d = len(to(E, foe(E))), close = d < 560, far = d > 1300; void dist; void kids;
  if (ph < 2) { add('HdlClose', close ? 5 : 0); add('HdlPass', close ? 1.6 : 3.2); add('HdlLeap', close ? 0.8 : far ? 2.6 : 2.3); add('HdlEmbers', close ? 0.8 : 2.2); if (!(E.hdAt > T)) add('HdlHead', E.hdAt ? 2.6 : 4.5); return; }
  add('HdlCuts', close ? 4.6 : d < 900 ? 2.4 : 0.5); add('HdlPlunge', close ? 1.5 : 2.8); if (!(E.huntAt > T)) add('HdlHunt', E.huntAt ? 2.4 : 5); if (ph < 3 && !(E.bowlAt > T)) add('HdlBowl', E.bowlAt ? 2.8 : 6); if (ph > 2) add('HdlDash', close ? 0.6 : 3.2);
}
export const knightStand = (E) => ((E.phase || 1) > 1 ? 330 : 0);
// between two moves, on the horse: round you, one way and then the other. On his feet he walks at you like anybody
export function knightWalk(E, dt, P) {
  if ((E.phase || 1) > 1) return false; const S = E.prowl || (E.prowl = { s: 1, t: 0, r: 860 }), d = to(E, P), l = len(d) || 1, q = d.divideScalar(l); if (E.collides === false) down(E); if ((S.t -= dt) <= 0) { S.t = 1.8 + 2 * Math.random(); if (Math.random() < 0.4) S.s = -S.s; S.r = 720 + 340 * Math.random(); }
  const k = clamp((l - S.r) / 440, -1, 1), w = left(q).multiplyScalar(S.s * (1 - 0.75 * Math.abs(k))).addScaledVector(q, k), at = E.pos.clone().addScaledVector(flat(w), 380), c = inside(E, at, 280); if (c.distanceTo(at) > 70) { S.s = -S.s; S.t = 1.8; } const go = flat(V3(c.x - E.pos.x, 0, c.z - E.pos.z)), f = facing(E), m = clamp(0.35 + 0.65 * (f.x * go.x + f.z * go.z), 0.25, 1);
  E.moveToward(go, 1); E.bossMoveOverride = (l > 1500 ? 1100 : 470) * m; face(E, go, 2600); return true;
}
// what of a hit he feels: his head most, wherever it is; the horse little
export function knightHit(E, dmg, dir, role) { void dir; if (role === 'Head') { E.hitMark = 'crit'; return dmg * 1.5; } if (role && /^(Snout|Crest|Body|Haunch|Fo|Hi|Tail)/.test(role)) return dmg * 0.75; return dmg * 1.1; }
// where he will come down when the horse throws him: ahead of it, or to the side, wherever there is room
export function offWay(E) { const f = facing(E), a = Math.atan2(f.x, f.z); for (const k of [0, 0.5, -0.5, 1.1, -1.1, 1.7, -1.7, 2.6, 3.14]) { const p = E.pos.clone().addScaledVector(dirOf(a + k), 430); if (inside(E, p, 160).distanceTo(p) < 5) return Math.round((a + k) * 57.2958); } return Math.round(a * 57.2958); }

const SND = { gather: [[0.02, 'S_HrsSnort', 0.8, 0.9]], leap: [[0.0, 'S_HrsLeap', 1.2, 1]], land: [[0.0, 'S_HrsLand', 1.3, 1]], rear: [[0.05, 'S_HrsNeigh', 1.3, 1.05], [REAR, 'S_HrsLand', 1.3, 1.08]], kick: [[0.02, 'S_HrsSnort', 1, 1.1], [0.34, 'S_HrsKick', 1.3, 1]], sweep: [[0.20, 'S_SwSwing', 1.3, 0.95]], hew: [[0.0, 'S_KniOof', 1, 1], [0.20, 'S_SwSwing', 1.3, 1]], hurl: [[LOOSE - 0.14, 'S_SwSwing', 0.9, 1.3]],
  unhorse: [[0.05, 'S_HrsNeigh', 1.5, 0.92], [0.5, 'S_KniOof', 1.1, 1.1], [OFF - 0.05, 'S_KniFall', 1.5, 1], [OFF + FALL, 'S_KniClank', 1.7, 1], [1.95, 'S_HrsNeigh', 1.3, 1.15], [2.45, 'S_KniOof', 1, 0.9]], cutA: [[CUT - 0.14, 'S_SwSwing', 1.3, 1]], cutB: [[CUT - 0.14, 'S_SwSwing', 1.3, 1.08]], cutC: [[SLAM - 0.16, 'S_SwSwing', 1.4, 0.86], [SLAM, 'S_SwStone', 1.4, 1]], bowl: [[ROLL - 0.16, 'S_SwSwing', 0.9, 1.2]], pick: [[0.38, 'S_HeadCatch', 1.1, 1]],
  plunge: [[PLUNGE - 0.16, 'S_SwSwing', 1.2, 0.8], [PLUNGE, 'S_SwStone', 1.7, 0.9]], lunge: [[0.42, 'S_SwSwing', 1.4, 0.9]], fix: [[0.06, 'S_KniSay', 1, 1], [FIX[0], 'S_HeadCatch', 1.2, 0.8], [0.9, 'S_KniSayC', 1.1, 1.05], [1.45, 'S_KniOof', 1, 1.1], [FIX[2] - 0.05, 'S_NeckCrack', 1.6, 1], [2.12, 'S_KniLaugh', 1.5, 0.9]] };
const V0 = V3(0, 0, 0), _p = V3(0, 0, 0), _q = V3(0, 0, 0);
const fire = (G, p, s = 1, v = null) => G.fx.add({ pos: V3(p.x + rnd(-9, 9) * s, p.y + rnd(-8, 8) * s, p.z + rnd(-9, 9) * s), vel: V3((v ? v.x : 0) * 0.3 + rnd(-30, 30), rnd(70, 190), (v ? v.z : 0) * 0.3 + rnd(-30, 30)), life: rnd(0.28, 0.5), size0: rnd(34, 56) * s, size1: 8, c0: [0.44, 1, 0.64, 1], c1: [0.10, 0.62, 0.36, 1], tex: 'FX_FlameUp', glow: 1 });
// every machine, every frame
export function knightTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, P = G.player, a = E.act, n = a ? a.n : '', t = a ? a.t : 0, R = rule(E), ph = E.phase || 1; if (!B || !B.feet) return; if (!Q.floor) Q.floor = (x, z) => gy(E, x, z); if (R && R.stable && !Q.away) Q.away = R.stable(); Q.ready = ph > 2; if (R && R.knightIs) R.knightIs(E, Q, dt);
  if (!E.remote) {
    const m = E.bossAttack >= 0 ? E.attackName() : ''; if (E.phaseT > 0 && E.collides === false && n !== 'unhorse') down(E); if (ph > 1 && !m && !(E.phaseT > 0)) { E.bossMoveOverride = ph > 2 ? 520 : 430; if (E.collides === false) down(E); }
    // thrown off: he is where he comes down. And the moves of the first part are over
    if (n === 'unhorse' && t > OFF + FALL * 0.6 && Q.fall && !E.offed) { E.offed = true; const p = Q.fall.to; E.pos.set(p.x, gy(E, p.x, p.z) + E.half, p.z); E.vel.set(0, 0, 0); face(E, dirOf(Q.fall.yaw)); E.radius = 84; down(E); E.aimAt = null; } if (E.offed && n === 'unhorse' && Q.fall) face(E, dirOf(Q.fall.yaw));
  }
  // whatever he was doing with his head, it comes back to him when the next part of the fight begins
  if ((n === 'unhorse' || n === 'fix') && E.wasN !== n) { if (Q.head === 'free') Q.home(0.36, 120); G.hazards.list.forEach((H) => { if (H.kind === 'Marker') { H.damage = 0; H.age = Math.max(H.age, H.life - 0.02); } }); if (R && R.thir) R.thir.hunt.length = 0; }   /* and what he had begun comes to nothing */
  if (n === 'fix') { if (t >= FIX[0] && Q.head !== 'neck') { Q.back = 1; Q.wearIt(0.10); } if (Q.head === 'neck') Q.back = clamp(1 - (t - FIX[1]) / (FIX[2] - FIX[1]), 0, 1); } else if (ph > 2 && Q.head !== 'neck' && n !== 'unhorse') { Q.back = 0; Q.wearIt(0.01); } else if (ph > 2) Q.back = 0;
  E.ftT = ph > 1 && !Q.foot && n !== 'unhorse' && !(E.phaseT > 0) ? (E.ftT || 0) + dt : 0; if (E.ftT > 0.7) { Q.foot = true; if (!Q.ho) Q.gone = true; }   /* whoever comes in late has not seen him fall */
  if (n === 'enter') { if (R && R.rideIn) R.rideIn(E, Q, t, dt); } else if (Q.shift.lengthSq() > 0) { Q.shift.set(0, 0, 0); if (R && R.rodeIn) R.rodeIn(E, Q); }
  // ---- what there is to hear
  { const K = SND[n]; if (n !== E.sdN || t < E.sdT - 0.1) { E.sdN = n; E.sdT = -1; } if (K) for (const [w, s, v, p] of K) if (t >= w && E.sdT < w) G.audio.playAt(s, /^S_(Head|NeckC|KniS|KniL)/.test(s) ? Q.spot('head') : Q.ho && Q.W && /^S_Hrs/.test(s) ? Q.W.feet : E.pos, v, p * rnd(0.97, 1.03)); E.sdT = t; }
  // ---- the feet of both, and the fire at the horse's
  const g = Q.g, k = Q.k, run = clamp((len(Q.ho && Q.ho.vel ? Q.ho.vel : Q.vel) - 500) / 1000, 0, 1); if (g && !Q.gone) for (const [i, x, y, z, f] of g.steps.splice(0)) { _p.set(x, y + 8, z); G.audio.playAt('S_HrsStep', _p, (0.34 + 0.5 * run) * f, rnd(0.92, 1.08)); if (run > 0.2 || f > 1) { G.fx.dust(_p, DUST, 50 + 50 * run); for (let j = 0; j < 2; j++) fire(G, _p, 0.8, V0); G.fx.sparks(_p, V3(0, 1, 0), [0.6, 1, 0.75], 2); } void i; }
  if (k && Q.foot) for (const [i, x, y, z, f] of k.steps.splice(0)) { _p.set(x, y + 6, z); G.audio.playAt('S_KniStep', _p, 0.55 * f, rnd(0.92, 1.08)); G.fx.dust(_p, DUST, 44); void i; } else if (k) k.steps.length = 0;
  if (Q.head !== 'neck' && !Q.quiet) G.fx.halo(Q.spot('head', _p), GLOW, 300, 0.34, 0.16);   /* so that one always sees where it is */
  E.fxT = (E.fxT || 0) + dt; const ck = E.fxT > 0.045; if (ck) { E.fxT = 0; if (Q.head !== 'neck') fire(G, Q.spot('neck', _p), 0.62, Q.vel); if (!Q.gone && run > 0.15) { fire(G, Q.spot('mane', _p), 0.9, Q.vel); if (Math.random() < 0.6) fire(G, Q.spot('tail', _p), 0.9, Q.vel); } if (Q.head === 'free' || n === 'spin') { Q.spot('head', _p); fire(G, _p, 1.15, Q.hvel); fire(G, _p, 0.8, Q.hvel); } }
  if (Q.fell) { Q.fell = false; G.shakeAt(E.pos, 520); G.fx.dust(Q.fall.to.clone().add(V3(0, 20, 0)), DUST, 300); G.fx.sparks(Q.fall.to.clone().add(V3(0, 60, 0)), V3(0, 1, 0), [1, 0.86, 0.6], 16); }
  if (Q.bounced) { Q.bounced = 0; const v = Q.hvel ? len(Q.hvel) : 0; if (Q.leg === null || v < 3000) { const p = Q.hw; if (!Q.rolls) G.audio.playAt('S_KHeadHit', p, 1, rnd(0.92, 1.1)); } } Q.rolls = n === 'bowl' || n === 'grope';
  if (Q.rolls && Q.head === 'free' && (E.rlT = (E.rlT || 0) - dt) <= 0) { E.rlT = 0.16; G.audio.playAt('S_KHeadRoll', Q.hw, 0.8, rnd(0.94, 1.08)); } if (n === 'flail' && (E.cyT = (E.cyT || 0) - dt) <= 0) { E.cyT = rnd(0.9, 1.3); G.audio.playAt(words(), Q.hw, 1.3, rnd(0.95, 1.12)); }
  E.wasN = n;
  // ---- each machine sees to its own player: the head when it rolls (jump), and no walking through a horse or through him
  if (P.dead || P.downed) return; const fl = gy(E, P.pos.x, P.pos.z), ft = P.pos.y - 90 - fl;
  if (Q.head === 'free' && Q.rolls && !(E.hdHit > G.time)) { const dx = P.pos.x - Q.hw.x, dz = P.pos.z - Q.hw.z; if (Math.hypot(dx, dz) < 92 && ft < 66 && Q.hvel && len(Q.hvel) > 350) { E.hdHit = G.time + 0.8; P.receiveDamage(E.attackDamage * 0.85, { pos: Q.hw.clone(), label: E.boss.name, isHaz: true }, false, 0, 0, false, E.boss.name); G.audio.playAt('S_HeadBite', Q.hw, 1.3, 1); const v = Q.hvel, s = len(v) || 1; if (P.applyKnockback) P.applyKnockback(V3(v.x / s * 420, 360, v.z / s * 420)); } }
  if (n !== 'leap' && n !== 'enter' && n !== 'unhorse') { const y = B.yaw3 || 0, fx = Math.sin(y), fz = Math.cos(y), F = B.feet, m = !Q.foot, dx = P.pos.x - F.x, dz = P.pos.z - F.z, f = m ? clamp(dx * fx + dz * fz, -150, 200) : 0, cx = F.x + fx * f, cz = F.z + fz * f, ex = P.pos.x - cx, ez = P.pos.z - cz, d = Math.hypot(ex, ez), r = m ? 112 : 96; if (d < r && Math.abs(P.pos.y - 90 - F.y) < 260) { const c = d > 1 ? r / d : 1, w = Math.min(1, dt * 18); P.pos.x += (cx + (d > 1 ? ex : r) * c - P.pos.x) * w; P.pos.z += (cz + ez * c - P.pos.z) * w; } }
}
void _q; void KZ;

// ================================================================ green fire that stays on the stones: a low hedge of it along a line. Jump
const LINES = [], MAX = 260, STEP = 74, TOP = 62; let HG = null; const _m = new THREE.Matrix4(), _r = new THREE.Quaternion(), _s = V3(0, 0, 0), _up = V3(0, 1, 0);
const hedge = () => ['h8hedge', shape((G) => { for (const [x, y, h, r, k] of [[-22, 5, 84, 21, 0.4], [6, -8, 104, 25, 1.9], [27, 7, 70, 18, 3.1]]) { const f = G.n; flames(G, h, r, 3, k, SOUL, 0x1f9a58); G.place(f, { x, y }); } })];
function hedgeMesh(G) { if (!HG || HG.parent !== G.scene) { if (HG) HG.removeFromParent(); HG = new THREE.InstancedMesh(PRIM.GEOS[shapeId(...hedge())], toonMaterial({ vcol: true, double: true, glow: 1.15 }), MAX); HG.frustumCulled = false; HG.count = 0; HG.userData.noShadow = true; HG.instanceMatrix.setUsage(THREE.DynamicDrawUsage); G.scene.add(HG); } return HG; }
export function fireLine(G, p, yaw, half, T, dmg, label) { hedgeMesh(G); if (LINES.length > 46) LINES.shift(); const dx = Math.cos(yaw), dz = Math.sin(yaw), n = Math.max(1, Math.round(half * 2 / STEP)), L = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, x = p.x + dx * half * u, z = p.z + dz * half * u; L.push([x, G.groundZ ? G.groundZ(x, z) : p.y, z, yaw + rnd(-0.25, 0.25) + (i % 2 ? Math.PI : 0), rnd(0.85, 1.15), rnd(0, 6)]); } LINES.push({ x: p.x, y: p.y, z: p.z, dx, dz, half, t: 0, T, dmg, label, L }); }
TICKS.push({
  tick(G, dt) {
    if (!LINES.length && !(HG && HG.count)) return; const m = hedgeMesh(G), P = G.player; let n = 0;
    for (let i = LINES.length - 1; i >= 0; i--) { const Q = LINES[i]; Q.t += dt; if (Q.t > Q.T) { LINES.splice(i, 1); continue; } const k = Math.min(1, Q.t / 0.14) * Math.min(1, (Q.T - Q.t) / 0.45); for (const q of Q.L) { if (n >= MAX) break; const w = k * q[4] * (0.84 + 0.20 * Math.sin(Q.t * 11 + q[5]) + 0.10 * Math.sin(Q.t * 23 + q[5] * 2)); _r.setFromAxisAngle(_up, -q[3]); m.setMatrixAt(n++, _m.compose(_p.set(q[0], q[1] - 8, q[2]), _r, _s.set(0.9 + 0.1 * k, Math.max(0.02, w), 0.9 + 0.1 * k))); }
      if (Math.random() < dt * 3) { const q = Q.L[Math.floor(Math.random() * Q.L.length)]; G.fx.add({ pos: V3(q[0], q[1] + 50, q[2]), vel: V3(rnd(-20, 20), rnd(90, 180), rnd(-20, 20)), life: rnd(0.4, 0.8), size0: rnd(7, 13), size1: 2, c0: [0.5, 1, 0.7, 1], c1: [0.2, 0.8, 0.45, 0], tex: 'FX_Disc', glow: 0.45 }); }
      if (!P.dead && !P.downed && Q.t > 0.16 && Q.t < Q.T - 0.3 && !(G.hedgeT > G.time)) { const x = P.pos.x - Q.x, z = P.pos.z - Q.z, u = clamp(x * Q.dx + z * Q.dz, -Q.half, Q.half), d = Math.hypot(x - Q.dx * u, z - Q.dz * u), ft = P.pos.y - 90 - Q.y; if (d < 52 && ft < TOP && ft > -70) { G.hedgeT = G.time + 0.7; P.receiveDamage(Q.dmg, { pos: V3(P.pos.x, Q.y, P.pos.z), label: Q.label, isHaz: true }, false, 0, 0, false, Q.label); G.audio.playAt('S_Flame', P.pos, 0.8, 1.3); } } }
    m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
  },
  clear() { LINES.length = 0; if (HG) { HG.count = 0; } },
});
// ================================================================ how it looks where it lands. 80 the way he has ridden (the fire stays); 81 the horse; 82 hooves; 83 the sword, round; 84 a crack; 85 his head; 86 a rider of smoke; 87 the sword, straight down
const along = (H, f, n = 3, w = 0) => { const q = H.sh, y = q ? q.yaw : 0; for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n * 2 - 1) * H.radius, s = rnd(-w, w); f(V3(H.pos.x + Math.cos(y) * u - Math.sin(y) * s, H.pos.y + 12, H.pos.z + Math.sin(y) * u + Math.cos(y) * s)); } };
const arc = (H, n, f, r = 0.74) => { const q = H.sh, y = q ? q.yaw : 0, h = q ? q.half : 3.14; for (let i = 0; i < n; i++) { const a = y + (i / (n - 1) * 2 - 1) * h * 0.92; f(V3(H.pos.x + Math.cos(a) * H.radius * r, H.pos.y + 14, H.pos.z + Math.sin(a) * H.radius * r)); } };
const puffs = (G, p, n, v, c = [0.44, 1, 0.64], s = 50) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, w = v * rnd(0.5, 1); G.fx.add({ pos: p.clone().add(V3(Math.cos(a) * 30, rnd(6, 30), Math.sin(a) * 30)), vel: V3(Math.cos(a) * w, rnd(120, 340), Math.sin(a) * w), drag: 2, life: rnd(0.3, 0.55), size0: rnd(0.7, 1.2) * s, size1: 8, c0: [...c, 1], c1: [0.10, 0.62, 0.36, 1], tex: 'FX_FlameUp', glow: 1 }); } };
LOOKS[80] = { hit(G, H) { along(H, (p) => G.fx.dust(p, DUST, 110), 2, 90); fireLine(G, H.pos, H.sh ? H.sh.yaw : 0, H.radius, 4.0, H.damage * 0.4, H.label); } };
LOOKS[81] = { hit(G, H) { const p = H.pos.clone().add(V3(0, 14, 0)); G.fx.dust(p, DUST, H.radius * 1.5); puffs(G, p, 16, 620); G.fx.sparks(p, V3(0, 1, 0), [1, 0.86, 0.6], 14); } };
LOOKS[82] = { hit(G, H) { arc(H, 7, (p) => G.fx.dust(p, DUST, 120)); arc(H, 4, (p) => puffs(G, p, 2, 120), 0.5); } };
LOOKS[83] = { hit(G, H) { arc(H, 9, (p) => { G.fx.sparks(p, V3(0, 1, 0), [1, 0.9, 0.7], 2); G.fx.dust(p, DUST, 70); }); } };
LOOKS[84] = { hit(G, H) { along(H, (p) => puffs(G, p, 2, 90, [0.44, 1, 0.64], 66), 3, 24); G.audio.playAt('S_CrackRun', H.pos, 0.5, rnd(0.9, 1.15)); fireLine(G, H.pos, H.sh ? H.sh.yaw : 0, H.radius, 1.5, H.damage * 0.4, H.label); } };
LOOKS[85] = { hit(G, H) { const p = H.pos.clone().add(V3(0, 16, 0)); G.fx.dust(p, DUST, H.radius * 1.2); puffs(G, p, 11, 480); G.audio.playAt('S_KHeadHit', H.pos, 1.3, rnd(0.86, 1)); } };
LOOKS[86] = { hit(G, H) { along(H, (p) => G.fx.add({ pos: p.add(V3(0, 30, 0)), vel: V3(rnd(-50, 50), rnd(60, 150), rnd(-50, 50)), drag: 1.2, life: rnd(0.5, 0.9), size0: rnd(70, 110), size1: 170, rot: rnd(0, 360), c0: [0.14, 0.20, 0.20, 0.6], c1: [0.10, 0.16, 0.15, 0], fadeOut: 0.7, tex: 'FX_Smoke' }), 3, 80); } };
LOOKS[87] = { hit(G, H) { along(H, (p) => { G.fx.dust(p, DUST, 110); G.fx.sparks(p, V3(0, 1, 0), [1, 0.9, 0.7], 3); }, 5, 20); puffs(G, H.pos.clone().add(V3(0, 14, 0)), 6, 200); } };
// what flies off his head when he whirls it: a ball of green fire with a tail
KINDS.Ember = { glow: 150, set: {}, make(Q, g, D) { const m = new THREE.Mesh(PRIM.GEOS[shapeId(...['h8ember', shape((G) => { flames(G, 62, 25, 3, 0.7, SOUL, 0x1f9a58); G.place(0, { z: -20 }); })])], toonMaterial({ vcol: true, double: true, glow: 1.2 })); m.rotation.x = -Math.PI / 2; m.scale.setScalar(D / 46); m.userData.noShadow = true; Q.fl = m; g.add(m); }, turn(Q, dt) { const v = Q.vel, h = Math.hypot(v.x, v.z); Q.group.rotation.set(-Math.atan2(v.y, h), Math.atan2(v.x, v.z), 0, 'YXZ'); void dt; },
  tick(G, Q, dt) { Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.028) { Q.sk -= 0.028; G.fx.add({ pos: Q.pos.clone().add(V3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9))), vel: V3(Q.vel.x * 0.12 + rnd(-30, 30), rnd(20, 110), Q.vel.z * 0.12 + rnd(-30, 30)), life: rnd(0.25, 0.45), size0: rnd(30, 48), size1: 6, c0: [0.44, 1, 0.64, 1], c1: [0.10, 0.62, 0.36, 1], tex: 'FX_FlameUp', glow: 1 }); } },
  end(G, Q, at) { const p = at || Q.pos; puffs(G, p.clone ? p.clone() : p, 7, 260); G.audio.playAt('S_EmberHit', p, 0.8, rnd(0.9, 1.1)); } };
