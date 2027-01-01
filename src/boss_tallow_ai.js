// (NOTES 611) What Father Tallow does in the choir of the Candle Cathedral (his body: tallow.js, boss_tallow.js).
//   TalFlick     holds up a hand and flicks the fire off its fingers, one after the other, each where you are going by then; where it lands it burns on for a while
//   TalReach     his arm goes out along the floor like a whip, and the other one, and the first again. Step aside
//   TalPour      both hands up, and wax comes down off the vault where you are; what sets is a stump one can stand behind
//   TalLights    snaps his fingers, and the great lights come swinging down on their chains, one after the other, to where you are going
//   TalClap      you are under his beard: both hands together round whatever is there
//   TalMelt      he is a puddle with a crown on it, and comes after you, and gets up where you are
//   TalPlay      he goes to his organ and plays: the keys that turn red burn. Three phrases, and he comes back
//   TalToccata   (near the end) a hand comes down, and another, and another, as fast as he can play
// At 60 % of his health he leaves his hands at the organ, where they go on by themselves, and grows two more. At 25 % everything that burns on him flares up.
// His crown and his head take the most. The fire behind a gnome who runs over the keys hurts him too (keys.js singe).
// What the level has to offer (rules_candle.js): hold(x, y, m) where he may be; seat: his place at the organ; phrase(kind, E): keys turn red; nextDrop(p, used), cue drop: the lights; stump(x, y). Without it he goes anywhere and plays nothing.
import * as THREE from 'three';
import { V3, clamp, flat, near, foe, ahead, nextGid, face, mark, yawOf } from './bosskit.js';
import { LOOKS } from './floorlooks.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { shape } from './propkit.js';
import { flames } from './props_hollow.js';
import { KINDS } from './flykinds.js';
import { packR } from './boss_tallow.js';
import { FLICK, REACHT, CLAPT, GRAB, SINK, SNAP, POUR, TOCT } from './tallow.js';

const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isTallow ? E.puppet.actor : null), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + (b - a) * Math.random(), len = (v) => Math.hypot(v.x, v.z), dirOf = (h) => V3(Math.sin(h), 0, Math.cos(h)), DEG = 57.2958;
const FIRE = [1, 0.46, 0.12], WAXY = [0.95, 0.80, 0.50], RED = [1, 0.30, 0.10];
const inside = (E, p, m = 0) => { const R = rule(E); if (!R || !R.hold) return p.clone(); const [x, y] = R.loc(p), q = R.hold(x, y, m); return p.clone().add(V3(q[0] - x, 0, q[1] - y)); };
const gy = (E, x, z) => (E.game.groundZ ? E.game.groundZ(x, z) : E.game.zoneZ(x, z)), to = (E, P) => V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z), voice = (E, n, v = 1, p = 1) => E.game.audio.playAt(n, E.pos, v, p);
const carry = (E, x, z) => { E.collides = false; E.pos.set(x, gy(E, x, z) + E.half, z); E.vel.set(0, 0, 0); E.stop(); }, down = (E) => { E.collides = true; E.vel.set(0, 0, 0); E.stop(); };
const who = (E, i) => { const L = near(E); return L.length ? (i ? L[i % L.length] : foe(E)) : E.game.player; };
// a lane that fills as the hand comes along it
function runway(E, a, d, L, w, t0, v, k, look) { const g = nextGid(), n = Math.max(1, Math.round(L / 300)), s = L / n; for (let i = 0; i < n; i++) mark(E, a.clone().addScaledVector(d, s * (i + 0.5)), s / 2 + 6, t0 + s * (i + 0.5) / v, k, g, look, { kind: 1, w, yaw: yawOf(d) }, RED); return g; }

export const TALLOW_MOVES = {
  TalFlick(E, dt, C, S) {
    const T = E.bossT, N = (E.phase || 1) > 1 ? 2 : 1, L = FLICK[0] + FLICK[1] * 5 + 0.42; if (S.h === undefined) { S.h = Math.random() < 0.5 ? 1 : 0; S.n = 0; S.k = 0; S.st = 0; voice(E, 'S_TalHum', 0.9, rnd(0.96, 1.04)); } const t = T - S.st, P = who(E, S.n * 5 + S.k), Q = actor(E); E.stop(); face(E, flat(to(E, P))); E.act = { n: 'flick', t, r: S.h };
    if (S.k < 5 && t >= FLICK[0] + S.k * FLICK[1]) {
      const f = [1, 2, 3, 4, 0][S.k], p = Q && Q.last ? Q.tip(S.h * 5 + f) : E.pos.clone().add(V3(0, 120, 0)), V = 1380, d0 = Math.hypot(P.pos.x - p.x, P.pos.z - p.z), a = ahead(E, P, d0 / V, 0.45, 300); a.y = gy(E, a.x, a.z) + 46; const v = a.sub(p).setLength(V); S.k++;
      E.game.projectiles.spawn({ hostile: true, pos: p, vel: v, gravity: 0, damage: E.attackDamage * 0.40, splash: 0, life: 2.6, kind: 'Wick', color: FIRE, radius: 24, owner: E }); E.game.audio.playAt('S_TalFlick', p, 1, 0.94 + 0.05 * S.k); }
    if (t >= L) { S.n++; if (S.n >= N) return C.done(); S.h = 1 - S.h; S.k = 0; S.st = T; }
  },
  TalReach(E, dt, C, S) {
    const T = E.bossT, N = 1 + (E.phase || 1), [W, go, stay, home] = REACHT, all = W + go + stay + home * 0.55; if (S.st === undefined) { S.st = 0; S.n = 0; S.s = Math.random() < 0.5 ? 1 : 0; S.r = 0; } const t = T - S.st, P = who(E, S.n); E.stop();
    if (!S.m) { face(E, flat(to(E, P))); E.act = { n: 'reach', t, r: S.s }; if (t >= 0.10) { const p = ahead(E, P, W + go * 0.7 - 0.10, 0.45, 320), d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)), L = clamp(Math.hypot(p.x - E.pos.x, p.z - E.pos.z) + 190, 520, 1650); S.m = true; S.d = d; S.r = packR(Math.atan2(d.x, d.z) * DEG, L, S.s); runway(E, E.pos.clone().addScaledVector(d, 90), d, L - 90, 84, W - 0.10, (L - 90) / go, 0.95, 92); voice(E, 'S_TalDraw', 1, rnd(0.94, 1.06)); } return; }
    face(E, S.d, 3000); E.act = { n: 'reach', t, r: S.r }; if (!S.go && t >= W) { S.go = true; voice(E, 'S_TalWhip', 1.2, rnd(0.95, 1.05)); }
    if (t >= all) { S.n++; if (S.n >= N) return C.done(); S.st = T; S.m = S.go = false; S.s = 1 - S.s; }
  },
  TalPour(E, dt, C, S) {
    const T = E.bossT, N = 2 + (E.phase || 1); E.stop(); E.act = { n: 'pour', t: T, r: N }; if (S.k === undefined) { S.k = 0; voice(E, 'S_TalChant', 1.1, rnd(0.97, 1.03)); } const P = who(E, S.k); face(E, flat(to(E, P)));
    if (S.k < N && T >= POUR[0] + S.k * POUR[1] - 0.30) { const p = inside(E, ahead(E, P, 0.95, 0.42, 400), 60); mark(E, p, 185, 0.95, 1.0, 0, 91, null, RED); const R = rule(E); if (R && R.stump) { const [x, y] = R.loc(p); R.stump(x, y, 0.95); } E.game.audio.playAt('S_WaxPour', p, 1, rnd(0.94, 1.06)); S.k++; }
    if (T >= POUR[0] + POUR[1] * N + 0.25) C.done();
  },
  TalLights(E, dt, C, S) {
    const T = E.bossT, R = rule(E), N = 2 + ((E.phase || 1) > 1 ? 1 : 0); E.stop(); E.act = { n: 'lights', t: T, r: N }; const P = who(E, S.k || 0); face(E, flat(to(E, P))); if (S.k === undefined) { S.k = 0; S.used = new Set(); voice(E, 'S_TalHa', 1, 1); }
    if (S.k < N && T >= SNAP[0] + S.k * SNAP[1]) { const at = inside(E, ahead(E, P, 1.15, 0.45, 420), 120), i = R && R.nextDrop ? R.nextDrop(at, S.used) : -1; S.used.add(i); mark(E, at, 310, 1.15, 1.15, 0, 93, null, RED); if (i >= 0) { const [x, y] = R.loc(at); R.cue('drop', [i, 115, Math.round(x), Math.round(y)]); } E.game.audio.playAt('S_TalSnap', E.pos, 1.3, rnd(0.96, 1.06)); S.k++; }
    if (T >= SNAP[0] + SNAP[1] * N + 0.3) C.done();
  },
  TalClap(E, dt, C, S) {
    const T = E.bossT; E.stop(); E.act = { n: 'clap', t: T }; const P = who(E, 0); if (T < CLAPT - 0.2) face(E, flat(to(E, P))); if (!S.m) { S.m = true; mark(E, E.pos, 335, CLAPT, 1.05, 0, 94, null, RED); voice(E, 'S_TalHa', 1, 0.9); } if (T >= CLAPT + 0.62) C.done();
  },
  // down into the floor, after you, and up again
  TalMelt(E, dt, C, S) {
    const T = E.bossT, N = (E.phase || 1) > 1 ? 2 : 1, V = (E.phase || 1) > 2 ? 1010 : 900; if (S.m === undefined) { S.m = 'sink'; S.st = 0; S.n = 0; voice(E, 'S_TalMelt', 1.2, 1); } const t = T - S.st, P = who(E, S.n); E.act = { n: S.m, t };
    if (S.m === 'sink') { E.stop(); if (t >= SINK) { S.m = 'slide'; S.st = T; const d = flat(to(E, P)); S.h = Math.atan2(d.x, d.z); S.v = 300; } return; }
    if (S.m === 'slide') { const p = ahead(E, P, 0.35, 0.6, 260), q = wrap(Math.atan2(p.x - E.pos.x, p.z - E.pos.z) - S.h), l = len(to(E, P)); S.h += clamp(q, -2.7 * dt, 2.7 * dt); S.v = Math.min(V, S.v + 1500 * dt); const d = dirOf(S.h), v = S.v * clamp(1.15 - 0.5 * Math.abs(q), 0.45, 1), c = inside(E, E.pos.clone().addScaledVector(d, v * dt), 190); carry(E, c.x, c.z); face(E, d, 2600); if ((l < 210 && t > 0.9) || t > 3.3) { S.m = 'up'; S.st = T; mark(E, inside(E, E.pos.clone().addScaledVector(d, 60), 60), 268, GRAB, 1.15, 0, 94, null, RED); voice(E, 'S_TalRise', 1.3, 1); } return; }
    face(E, flat(to(E, P))); E.stop(); if (t >= GRAB + 0.72) { down(E); S.n++; if (S.n >= N) return C.done(); S.m = 'sink'; S.st = T; voice(E, 'S_TalMelt', 1.1, 1.06); }
  },
  // to his organ, three phrases, and back to you
  TalPlay(E, dt, C, S) {
    const T = E.bossT, R = rule(E), A = R && R.seat; if (!A) return C.done(); const SW = V3(A.p.x, 0, A.p.z); if (S.m === undefined) { S.m = 'sink'; S.st = 0; voice(E, 'S_TalMelt', 1.2, 1); } const t = T - S.st, P = who(E, 0), N = (E.phase || 1) > 2 ? 4 : 3;
    if (S.m === 'sink') { E.stop(); E.act = { n: 'sink', t }; if (t >= SINK) { S.m = 'go'; S.st = T; S.v = 300; } return; }
    if (S.m === 'go' || S.m === 'back') { const at = S.m === 'go' ? SW : S.to, d = V3(at.x - E.pos.x, 0, at.z - E.pos.z), l = len(d); S.v = Math.min(1700, S.v + 2600 * dt); const s = Math.min(l, S.v * clamp(l / 260, 0.25, 1) * dt), q = l > 1 ? d.divideScalar(l) : V3(0, 0, 1); carry(E, E.pos.x + q.x * s, E.pos.z + q.z * s); E.act = { n: 'slide', t }; face(E, q, 2600); if (l < 14 || t > 4) { if (S.m === 'go') { S.m = 'play'; S.k = 0; S.next = T + 0.75; } else { S.m = 'up'; mark(E, E.pos, 268, GRAB, 1.15, 0, 94, null, RED); voice(E, 'S_TalRise', 1.3, 1); } S.st = T; } return; }
    if (S.m === 'play') { E.stop(); carry(E, SW.x, SW.z); face(E, dirOf(A.yaw), 2600); E.act = { n: t < 0.5 ? 'seat' : 'play', t }; if (T >= S.next) { if (S.k >= N) { S.m = 'sink2'; S.st = T; voice(E, 'S_TalMelt', 1.1, 1.06); return; } S.next = T + R.phrase(E, S.k, false) + 0.35; S.k++; } return; }
    if (S.m === 'sink2') { E.act = { n: 'sink', t }; if (t >= SINK) { const d = flat(to(E, P)), l = len(to(E, P)); S.to = inside(E, E.pos.clone().addScaledVector(d, Math.max(500, l - 380)), 260); S.m = 'back'; S.st = T; S.v = 300; } return; }
    E.act = { n: 'up', t }; face(E, flat(to(E, P))); if (t >= GRAB + 0.72) { down(E); C.done(); }
  },
  TalToccata(E, dt, C, S) {
    const T = E.bossT, N = 9; E.stop(); if (S.k === undefined) { S.k = 0; S.Q = []; S.st = T; S.n0 = 0; voice(E, 'S_TalLaugh', 1.3, 1.05); } const P0 = who(E, 0); face(E, flat(to(E, P0)));
    if (S.k < N && T >= 0.30 + S.k * TOCT) { const P = who(E, S.k), p = inside(E, ahead(E, P, 0.95, 0.42, 340), 40), d = V3(p.x - E.pos.x, 0, p.z - E.pos.z), l = clamp(len(d), 60, 1900); mark(E, p, 182, 0.95, 0.95, 0, 95, null, RED); S.Q.push({ at: T + 0.95, r: packR(Math.atan2(d.x, d.z) * DEG, l, S.k % 2) }); S.k++; }
    while (S.Q.length && T > S.Q[0].at + 0.02) { S.Q.shift(); } const q = S.Q[0]; E.act = q ? { n: 'toccata', t: clamp(TOCT - (q.at - T), 0, TOCT + 0.02), r: q.r } : { n: 'toccata', t: TOCT, r: 0 }; if (S.k >= N && !S.Q.length) C.done();
  },
};
// what he does next
export function tallowPick(E, dist, ph, kids, add) {
  const G = E.game, T = G.time, R = rule(E), close = dist < 430; add('TalClap', close ? 4.5 : 0); add('TalFlick', close ? 1.2 : 3.4); add('TalReach', dist < 1500 ? 3.0 : 0.8); add('TalPour', close ? 1 : 2.5); add('TalLights', E.litAt > T ? 0 : 2.4); add('TalMelt', dist > 700 ? 3.4 : 1.5); if (R && R.seat && ph < 2) add('TalPlay', E.playAt > T ? 0 : 3.6); if (ph > 2) add('TalToccata', E.tocAt > T ? 0 : 4);
}
export const tallowStand = () => 640;
export function tallowHit(E, dmg, dir, role) { void dir; if (role === 'Head' || role === 'Hood') { E.hitMark = 'crit'; return dmg * 1.4; } return dmg; }

const SND = { flick: [], clap: [[CLAPT - 0.02, 'S_TalClap', 1.5, 1]], lights: [], up: [[GRAB, 'S_TalGrab', 1.4, 1]], grow: [[0.05, 'S_TalHm', 1.2, 1], [0.64, 'S_TalPopOff', 1.4, 1], [1.0, 'S_TalHm', 1, 1.12], [1.7, 'S_TalHm', 1, 1.2], [2.14, 'S_TalShake', 1.1, 1], [2.50, 'S_TalPop', 1.6, 1], [2.72, 'S_TalLaugh', 1.5, 1]], blaze: [[0.0, 'S_TalLaugh', 1.6, 0.92], [0.12, 'S_KeyBurst', 1.5, 0.8]], turn: [[0.06, 'S_OrgBreak', 1.5, 1], [0.62, 'S_TalNeck', 1.3, 1], [1.35, 'S_TalHm', 1.2, 0.95], [2.3, 'S_TalLaugh', 1.6, 1]], reach: [], toccata: [] };
const _p = V3(0, 0, 0);
const lick = (G, p, s = 1) => G.fx.add({ pos: V3(p.x + rnd(-9, 9) * s, p.y + rnd(-6, 8) * s, p.z + rnd(-9, 9) * s), vel: V3(rnd(-26, 26), rnd(70, 190), rnd(-26, 26)), life: rnd(0.24, 0.45), size0: rnd(26, 46) * s, size1: 6, c0: [1, 0.66, 0.24, 1], c1: [1, 0.26, 0.06, 1], tex: 'FX_FlameUp', glow: 1 });
// every machine, every frame
export function tallowTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, P = G.player, a = E.act, n = a ? a.n : '', t = a ? a.t : 0, R = rule(E), ph = E.phase || 1; if (!B || !B.feet) return; if (!Q.floor) Q.floor = (x, z) => gy(E, x, z); if (R && R.seat && !Q.seat) Q.seat = R.seat.hands || null; const T_ = foe(E); Q.look = (T_ && T_.pos) || P.pos; if (ph > 1 && !Q.four && n !== 'grow' && !(E.phaseT > 0)) { Q.four = true; Q.grown = true; } Q.fire += ((ph > 2 ? 1.5 : 1) - Q.fire) * Math.min(1, dt * 2); if (R && R.tallowIs) R.tallowIs(E, Q, dt);
  if (n === 'enter' && R && R.seat) { const u = clamp((t - 2.2) / 0.8, 0, 1), y = R.seat.yaw + Math.PI * u * u * (3 - 2 * u); B.yaw3 = E.yaw = wrap(y); const g = clamp((t - 3.0) / 1.2, 0, 1), z = R.seat.p.z - 300 * g * g * (3 - 2 * g); E.pos.set(R.seat.p.x, gy(E, R.seat.p.x, z) + E.half, z); E.vel.set(0, 0, 0); }
  if (!E.remote) {
    const m = E.bossAttack >= 0 ? E.attackName() : ''; if (m === 'TalPlay' && E.plN !== m) E.playAt = G.time + 24; if (m === 'TalLights' && E.plN !== m) E.litAt = G.time + 13; if (m === 'TalToccata' && E.plN !== m) E.tocAt = G.time + 15; E.plN = m; if (!m && !(E.enterT > 0) && E.collides === false) down(E);
    if (E.phaseT > 0 && E.collides === false) { const c = inside(E, E.pos, 120); E.pos.x = c.x; E.pos.z = c.z; down(E); } if (ph > 1 && !(E.phaseT > 0) && R && R.phrase && !(E.enterT > 0)) { E.phrT = (E.phrT ?? 2.5) - dt; if (E.phrT <= 0) E.phrT = R.phrase(E, 0, true) + (ph > 2 ? 2.4 : 3.6); }
  }
  if ((n === 'grow' || n === 'blaze') && E.wasN !== n) G.hazards.list.forEach((H) => { if (H.kind === 'Marker') { H.damage = 0; H.age = Math.max(H.age, H.life - 0.02); } });      // what he had begun comes to nothing
  { const K = SND[n === 'enter' ? 'turn' : n]; if (n !== E.sdN || t < E.sdT - 0.1) { E.sdN = n; E.sdT = -1; } if (K) for (const [w, s, v, p] of K) if (t >= w && E.sdT < w) G.audio.playAt(s, Q.spot(/Ha|Hm|Laugh|Neck/.test(s) ? 'head' : 'chest'), v, p * rnd(0.97, 1.03)); E.sdT = t; } E.wasN = n;
  Q.glow(G); E.fxT = (E.fxT || 0) + dt; if (E.fxT > 0.05) { E.fxT = 0; if (Q.W && Q.last) { if (Math.random() < 0.5 * Q.fire) lick(G, Q.spot('brow', _p).add(V3(rnd(-40, 40), 10, rnd(-40, 40))), 0.7 * Q.fire); if (Q.melt > 0.6) { const F = B.feet; for (let i = 0; i < 2; i++) { const g = rnd(0, 6.283), r = rnd(60, 150); lick(G, _p.set(F.x + Math.cos(g) * r, F.y + 16, F.z + Math.sin(g) * r), 1); } G.fx.add({ pos: V3(F.x + rnd(-90, 90), F.y + 8, F.z + rnd(-90, 90)), vel: V3(0, 0, 0), life: 1.6, size0: rnd(50, 90), size1: 30, rot: rnd(0, 360), c0: [0.86, 0.72, 0.44, 0.55], c1: [0.7, 0.54, 0.3, 0], fadeOut: 0.8, tex: 'FX_Disc', flat: true }); } if (Q.far && Q.far.k > 0.1) { lick(G, Q.spot('palm' + Q.far.i, _p), 1.1); } else if (Math.random() < 0.3) { const i = Math.random() < 0.5 ? 0 : 1; if (Q.ho[i]) G.fx.add({ pos: Q.spot('palm' + i, _p).clone(), vel: V3(rnd(-20, 20), -20, rnd(-20, 20)), gravity: 900, life: 0.6, size0: 7, size1: 5, c0: [...WAXY, 1], c1: [...WAXY, 1], tex: 'FX_Disc' }); } } }
  // ---- nobody walks through him
  if (P.dead || P.downed || n === 'enter' || Q.melt > 0.5) return; const F = B.feet, dx = P.pos.x - F.x, dz = P.pos.z - F.z, d = Math.hypot(dx, dz), r = 104; if (d < r && Math.abs(P.pos.y - 90 - F.y) < 320) { const k = d > 1 ? r / d : 1, w = Math.min(1, dt * 16); P.pos.x += (F.x + (d > 1 ? dx : r) * k - P.pos.x) * w; P.pos.z += (F.z + dz * k - P.pos.z) * w; }
}
// ================================================================ what flies, and what lands
const wick = ['h9wick', shape((G) => { flames(G, 66, 27, 4, 0.7, [0xffb648, 0xff9230, 0xffd060], 0xff5a10); G.place(0, { z: -20 }); })];
KINDS.Wick = { glow: 150, set: {}, make(Q, g, D) { const m = new THREE.Mesh(PRIM.GEOS[shapeId(wick[0], wick[1])], toonMaterial({ vcol: true, double: true, glow: 1.0 })); m.rotation.x = -Math.PI / 2; m.scale.setScalar(D / 46); m.userData.noShadow = true; Q.fl = m; g.add(m); }, turn(Q) { const v = Q.vel, h = Math.hypot(v.x, v.z); Q.group.rotation.set(-Math.atan2(v.y, h), Math.atan2(v.x, v.z), 0, 'YXZ'); },
  tick(G, Q, dt) { Q.sk = (Q.sk || 0) + dt; while (Q.sk > 0.03) { Q.sk -= 0.03; lick(G, Q.pos, 0.9); } }, end(G, Q, at) { const p = (at || Q.pos).clone(), y = G.zoneZ(p.x, p.z); G.audio.playAt('S_WickHit', p, 0.9, rnd(0.92, 1.08)); for (let i = 0; i < 9; i++) { const g = rnd(0, 6.283), v = rnd(120, 330); G.fx.add({ pos: p.clone(), vel: V3(Math.cos(g) * v, rnd(120, 360), Math.sin(g) * v), gravity: 1100, life: rnd(0.35, 0.7), size0: rnd(8, 16), size1: 5, c0: [...WAXY, 1], c1: [0.7, 0.5, 0.25, 1], tex: 'FX_Disc', glow: 0.4 }); } G.fx.flash(p, FIRE, 150, 0.14, true);
    if (Q.hostile !== false && G.net.role !== 'client' && p.y - y < 130) G.hazards.fire(V3(p.x, y, p.z), (Q.damage || 20) * 0.35, 84, 1.6, FIRE); } };
const disc = (H, n, fn) => { for (let i = 0; i < n; i++) { const a = i * 2.399, r = H.radius * 0.9 * Math.sqrt((i + 0.5) / n); fn(H.pos.clone().add(V3(Math.cos(a) * r, 10, Math.sin(a) * r)), i); } }, along = (H, fn) => { const q = H.sh, y = q ? q.yaw : 0; for (let i = 0; i < 5; i++) { const u = (i / 4 - 0.5) * 2 * H.radius; fn(H.pos.clone().add(V3(Math.cos(y) * u, 10, Math.sin(y) * u)), i); } }, splash = (G, p, n, v, s = 20) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), q = rnd(0.3, 1) * v; G.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * q, rnd(0.5, 1.5) * v, Math.sin(a) * q), gravity: 1500, life: rnd(0.45, 0.85), size0: rnd(0.6, 1.3) * s, size1: s * 0.4, c0: [...WAXY, 1], c1: [0.8, 0.62, 0.34, 1], tex: 'FX_Disc' }); } };
// (the column of it that comes down is the level's: rules_candle.js mound)
LOOKS[91] = { top: 260, hit(G, H) { const p = H.pos.clone().add(V3(0, 20, 0)); G.audio.playAt('S_WaxLand', p, 1.3, rnd(0.94, 1.06)); splash(G, p, 22, 420, 26); G.fx.dust(p, [0.9, 0.78, 0.5], H.radius); G.shakeAt(p, 260); } };
LOOKS[92] = { top: 200, hit(G, H) { along(H, (p) => { splash(G, p, 2, 260, 16); G.fx.dust(p, [0.62, 0.54, 0.44], 100); }); } };
LOOKS[93] = { top: 300, hit(G, H) { const p = H.pos.clone().add(V3(0, 26, 0)); G.audio.playAt('S_WheelCrash', p, 1.6, rnd(0.95, 1.05)); G.shakeAt(p, 620); disc(H, 14, (q) => { G.fx.dust(q, [0.5, 0.46, 0.42], 150); G.fx.sparks(q, V3(0, 1, 0), [1, 0.72, 0.34], 4); }); if (G.net.role !== 'client') G.hazards.fire(H.pos.clone(), (H.damage || 30) * 0.30, 220, 2.6, FIRE); } };
LOOKS[94] = { top: 320, hit(G, H) { const p = H.pos.clone().add(V3(0, 30, 0)); disc(H, 22, (q) => { lick(G, q, 1.7); }); splash(G, p, 14, 480, 22); G.fx.flash(p, FIRE, 420, 0.16, true); G.shakeAt(p, 300); } };
LOOKS[95] = { top: 240, hit(G, H) { const p = H.pos.clone().add(V3(0, 20, 0)); G.audio.playAt('S_TalSlam', p, 1.3, rnd(0.9, 1.12)); disc(H, 10, (q) => lick(G, q, 1.3)); G.fx.dust(p, [0.6, 0.5, 0.4], 170); splash(G, p, 8, 360, 18); G.shakeAt(p, 220); } };

