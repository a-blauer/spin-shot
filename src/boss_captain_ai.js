// (NOTES 594) What Captain Eightfinger does, on the deck of his flagship (his body: boss_captain.js). He thinks little of you: at first he fights with two arms, drinks with the third and does nothing with the fourth.
//   CapCut      close by: the cutlass across, back, and from above, each time where you are by then
//   CapShoot    pistols: one shot after the other, each aimed anew. An empty one goes back into the coat, and out comes the next
//   CapJet      you are too close: a cloud of ink, and he is gone backwards. The ink bursts where he stood
//   CapRum      a bottle, high up over your head, and he shoots it: burning rum comes down in a dozen places
//   CapAnchor   (second third) round and round over his head, then out to where you will be, and home again across the deck
//   CapSlap     (second third) two of the arms he stands on, flat on the deck, one after the other
//   CapPipe     (last third) he whistles for a wave: the whole ship leans, what is loose rolls, and you slide; he has suckers. (The rule does it: rules_fleet.js heel)
// A mast that comes down on him takes a good piece out of him, and that is all it does.
import * as THREE from 'three';
import { V3, clamp, flat, ground, near, foe, ahead, facing, nextGid, face, mark, yawOf, stride } from './bosskit.js';
import { LOOKS } from './floorlooks.js';
import { CUT, FIRE, SHOT, SLAP, SHOOT } from './captain_moves.js';
import { WHIRL, CAST, HAUL } from './boss_captain.js';

const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isCaptain ? E.puppet.actor : null), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a), len = (v) => Math.hypot(v.x, v.z), dirOf = (h) => V3(Math.sin(h), 0, Math.cos(h));
const RED = [1, 0.30, 0.12], INK = [0.42, 0.32, 0.62], FLAME = [1, 0.52, 0.14], DECK = [0.60, 0.50, 0.40];
const inside = (E, p, m = 0) => { const R = rule(E); if (!R || !R.round_) return p.clone(); const [cx, cz, r] = R.round_(), x = p.x - cx, z = p.z - cz, l = Math.hypot(x, z), q = r - m; return l > q ? V3(cx + x / l * q, p.y, cz + z / l * q) : p.clone(); };
const gy = (E, x, z) => (E.game.groundZ ? E.game.groundZ(x, z) : E.game.zoneZ(x, z)), down = (E) => { E.collides = true; E.airUp = false; E.vel.set(0, 0, 0); E.stop(); };
const voice = (E, n, v = 1, p = 1) => E.game.audio.playAt(n, E.pos, v, p), who = (E, i) => { const L = near(E); return L.length ? (i ? L[i % L.length] : foe(E)) : E.game.player; }, to = (E, P) => V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z);
const spot = (E, n) => { const Q = actor(E); return Q ? Q.spot(n) : E.pos.clone().add(V3(0, 120, 0)); };
// a ball out of a pistol in hand i, at where P will be when it gets there
function fire(E, i, P, k = 0.5) {
  const G = E.game, m = spot(E, 'muzzle' + i), v = 1550, d = Math.hypot(P.pos.x - m.x, P.pos.z - m.z), a = ahead(E, P, d / v, k, 330); a.y = P.pos.y + 10; const w = a.sub(m); w.y = clamp(w.y, -0.5 * d, 0.5 * d); w.normalize(); const V = w.clone().multiplyScalar(v); G.projectiles.spawn({ hostile: true, pos: m.clone(), vel: V, gravity: 0, damage: E.attackDamage * 0.5, splash: 0, life: 1.9, kind: 'CapBall', color: [1, 0.72, 0.36], radius: 22, owner: E, name: E.boss.name }); }

// how far ahead of a running gnome each shot is aimed: every third one well, the others short of it
const HIT = [0.72, 0.68, 0.63], LEAD = [0.2, 0.48, 0.8];
export const CAPTAIN_MOVES = {
  CapCut(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1; if (S.i === undefined) { S.i = 0; S.st = 0; S.L = ph === 1 ? ['cutA', 'cutB'] : ph === 2 ? ['cutA', 'cutB', 'cutC'] : ['cutA', 'cutB', 'cutA', 'cutC']; if (E.collides === false) down(E); }
    const t = T - S.st, n = S.L[S.i], c = n === 'cutC', H = HIT[ph - 1] + (c ? 0.10 : 0) - (S.i ? 0.10 : 0), P = who(E, S.i);
    // he looks where you are going till shortly before; then the place is marked, and he goes with it
    if (!S.mk) { const p = ahead(E, P, H - t, c ? 0.4 : S.i % 2 ? 0.45 : 0.15, 260); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); face(E, S.d); if (t > (S.i ? 0.03 : 0.12)) { S.mk = true; S.sw = false; const l = len(to(E, P)), go = clamp(l - (c ? 250 : 340), 0, 400); S.go = go / (H - t); const at = E.pos.clone().addScaledVector(S.d, go); if (c) mark(E, at.addScaledVector(S.d, clamp(l - go, 150, 280)), 215, H - t, 1.15, 0, 60, null, RED); else mark(E, at, 470, H - t, 0.9, nextGid(), 34, { kind: 2, half: 0.92, yaw: yawOf(S.d), dir: n === 'cutA' ? 1 : -1 }, RED); } } else face(E, S.d);
    if (S.mk && t < H - 0.03 && S.go > 30) stride(E, S.d, S.go); else E.stop(); E.act = { n, t: Math.max(0, t - (H - CUT)) };
    if (t > H + (c ? 0.36 : 0.20)) { if (S.i < S.L.length - 1 && len(to(E, P)) < 1150) { S.i++; S.st = T; S.mk = false; } else C.done(); }
  },
  CapShoot(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, two = ph > 1, n = [3, 5, 7][ph - 1], each = two ? SHOT * 0.62 : SHOT * 1.02, t0 = 0.14; if (S.i === undefined) { S.i = 0; if (E.collides === false) down(E); } const P = who(E, S.i), k = Math.max(0, T - t0), v = to(E, P), l = len(v); face(E, flat(v));
    // he keeps his distance, and goes round you a little while he shoots
    if (S.sd === undefined) S.sd = Math.random() < 0.5 ? 1 : -1; if (rule(E) && rule(E).leaning && rule(E).leaning()) S.sd = 0; const d = flat(v), side = V3(d.z * S.sd, 0, -d.x * S.sd), w = side.addScaledVector(d, clamp((l - 900) / 500, -0.8, 0.8)), q = inside(E, E.pos.clone().addScaledVector(w, 240), 260); if (q.distanceTo(E.pos.clone().addScaledVector(w, 240)) > 60) S.sd = -S.sd; else if (S.sd) stride(E, flat(w), 210); else E.stop(); face(E, flat(v));
    if (two) { E.act = { n: 'shotB', t: k, u: each * (n - 1) + FIRE }; if (T >= t0 && S.i < n && k > S.i * each + FIRE) { const h = S.i % 2 ? 2 : 1; S.i++; fire(E, h, P, LEAD[S.i % 3]); } if (k > each * (n - 1) + SHOT + 0.05) C.done(); }
    else { const i = Math.floor(k / each); E.act = i < n ? { n: 'shotR', t: T < t0 ? 0.001 : (k - i * each) / each * SHOT } : null; if (T >= t0 && i < n && S.i === i && k - i * each > FIRE * each / SHOT) { S.i++; fire(E, 1, P, LEAD[i % 3]); } if (i >= n) C.done(); }
  },
  CapJet(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, W = 0.26, L = 0.62; if (!S.a) { const P = foe(E), d = flat(to(E, P)); S.a = E.pos.clone(); let best = null, bs = -1e9; for (let i = -4; i <= 4; i++) { const h = Math.atan2(-d.x, -d.z) + i * 0.3, q = inside(E, E.pos.clone().addScaledVector(dirOf(h), 1150), 330), s = len(q.clone().sub(E.pos)) - Math.abs(i) * 60 - (E.game.descent && E.game.descent.openAt && !E.game.descent.openAt(q.x, q.z) ? 900 : 0); if (s > bs) { bs = s; best = q; } } S.b = best; if (E.collides === false) down(E); }
    face(E, flat(to(E, foe(E)))); E.act = { n: 'jet', t: T }; if (T < W) { E.stop(); return; }
    if (!S.go) { S.go = true; mark(E, S.a, 290, 0.52, 0.75, 0, 57, null, INK); }
    const u = clamp((T - W) / L, 0, 1), e = 1 - (1 - u) * (1 - u); if (u < 1) { E.collides = false; const x = S.a.x + (S.b.x - S.a.x) * e, z = S.a.z + (S.b.z - S.a.z) * e; E.pos.set(x, gy(E, x, z) + E.half + 84 * Math.sin(Math.PI * Math.min(1, u * 1.08)), z); E.vel.set(0, 0, 0); E.stop(); E.airUp = u < 0.94; } else { if (!S.dn) { S.dn = true; down(E); G.fx.dust(E.feet(), DECK, 160); if (ph > 1) E.ownNext = 'CapShoot'; E.bossTimer = Math.min(E.bossTimer, 0.3); } E.stop(); } if (T > W + L + 0.18) { E.jetAt = G.time + rnd(9, 13); C.done(); }
  },
  CapRum(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, n = ph > 2 ? 2 : 1 + (ph > 1 ? 1 : 0), each = 1.34; E.stop(); if (S.i === undefined) { S.i = 0; if (E.collides === false) down(E); } const i = Math.min(n - 1, Math.floor(T / each)), t = T - i * each, P = who(E, i); face(E, flat(to(E, P))); E.act = { n: 'rum', t };
    if (S.i === i * 2 && t > 0.33) { S.i++; const m = spot(E, 'hand2'), a = inside(E, ahead(E, P, 0.7, 0.4, 330), 120), f = SHOOT - 0.33, g = 1500; S.up = V3(a.x, gy(E, a.x, a.z) + 640, a.z); G.projectiles.spawn({ hostile: true, pos: m.clone(), vel: V3((S.up.x - m.x) / f, (S.up.y - m.y) / f + 0.5 * g * f, (S.up.z - m.z) / f), gravity: g, damage: 0, splash: 0, life: f + 0.02, kind: 'CapRum', color: [0.5, 1, 0.5], radius: 30 }); if (actor(E)) actor(E).sky = S.up; }
    if (S.i === i * 2 + 1 && t > SHOOT) { S.i++; const N = [7, 8, 10][ph - 1], c = ahead(E, P, 0.75, 0.45, 380), a0 = Math.random() * 6.283; for (let j = 0; j < N; j++) { const r = j ? (j < 5 ? rnd(230, 330) : rnd(430, 640)) : 0, a = a0 + j * 2.4, p = ground(E, inside(E, c.clone().add(V3(Math.sin(a) * r, 0, Math.cos(a) * r)), 60)), f = 0.66 + 0.035 * j; mark(E, p, 122, f, 0.7, 0, 58, null, FLAME); (E.spills || (E.spills = [])).push({ at: p.clone(), t: f + 0.02, r: 92, k: 0.30, life: [1.5, 1.8, 2.0][ph - 1], col: FLAME }); drop(G, S.up, p, f); } }
    if (T > n * each + 0.05) C.done();
  },
  CapAnchor(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, n = ph > 2 ? 2 : 1; if (S.i === undefined) { S.i = 0; S.st = 0; S.m = 'whirl'; if (E.collides === false) down(E); } const t = T - S.st, P = who(E, S.i), L = S.i ? WHIRL * 0.72 : WHIRL;
    if (S.m === 'whirl') { face(E, flat(to(E, P))); E.act = { n: 'whirl', t }; if (!S.w) { S.w = true; mark(E, E.pos.clone(), 330, Math.min(0.62, L - 0.1), 0.7, 0, 34, { kind: 2, half: 3.14159, yaw: 0, dir: 1, r0: 120 }, RED); } const v = to(E, P), l = len(v); if (l > 700) stride(E, flat(v), 190); else E.stop(); face(E, flat(v)); if (t > L) { S.m = 'cast'; S.st = T; S.w = false; const a = ahead(E, P, CAST, 0.5, 420), w = V3(a.x - E.pos.x, 0, a.z - E.pos.z), r = clamp(len(w), 330, 1900); S.at = ground(E, inside(E, E.pos.clone().addScaledVector(flat(w), r), 90)); mark(E, S.at, 235, CAST, 1.15, 0, 61, null, RED); } return; }
    if (S.m === 'cast') { E.stop(); face(E, V3(S.at.x - E.pos.x, 0, S.at.z - E.pos.z)); E.act = { n: 'cast', t }; if (t > CAST + 0.24 && !S.hl) { S.hl = true; const w = V3(E.pos.x - S.at.x, 0, E.pos.z - S.at.z), l = len(w), d = flat(w); mark(E, S.at.clone().addScaledVector(d, l / 2 - 60), Math.max(80, l / 2 - 90), 0.42, 0.8, 0, 62, { kind: 1, w: 92, yaw: yawOf(d) }, RED); } if (t > CAST + 0.60) { S.m = 'haul'; S.st = T; S.hl = false; } return; }
    E.stop(); face(E, V3(S.at.x - E.pos.x, 0, S.at.z - E.pos.z)); E.act = { n: 'haul', t }; if (t > HAUL) { if (++S.i < n) { S.m = 'whirl'; S.st = T; } else { E.ancAt = G.time + rnd(7, 11); C.done(); } }
  },
  CapSlap(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, n = ph > 2 ? 5 : 4, each = [0.78, 0.76, 0.70][ph - 1]; E.stop(); if (S.i === undefined) { S.i = -1; S.sd = Math.random() < 0.5 ? 1 : 0; if (E.collides === false) down(E); } const i = Math.floor(T / each), t = T - i * each, P = who(E, i); if (i >= n) { C.done(); return; }
    if (S.i !== i) { S.i = i; S.mk = false; } if (!S.mk) { const a = ahead(E, P, SLAP - t, i % 2 ? 0.55 : 0.2, 330); S.h = Math.atan2(a.x - E.pos.x, a.z - E.pos.z); if (t > 0.10) { S.mk = true; const d = dirOf(S.h); mark(E, E.pos.clone().addScaledVector(d, 60 + LANE / 2), LANE / 2, SLAP - t, 0.95, 0, 59, { kind: 1, w: 78, yaw: yawOf(d) }, RED); } } face(E, dirOf(S.h)); E.act = { n: (i + S.sd) % 2 ? 'slapL' : 'slapR', t: Math.min(t, 1.2), u: S.h };
  },
  CapPipe(E, dt, C, S) {
    const T = E.bossT, R = rule(E); E.stop(); if (!S.a) { S.a = true; if (E.collides === false) down(E); } face(E, flat(to(E, foe(E)))); E.act = { n: 'pipe', t: T }; if (!S.p && T > 0.5) { S.p = true; if (R && R.callWave) R.callWave(); } if (T > 1.35) { E.waveAt = E.game.time + 27; C.done(); }
  },
};
export const LANE = 930;
export function captainPick(E, dist, ph, kids, add) {
  const T = E.game.time, d = len(to(E, foe(E))), close = d < 560, far = d > 1250, R = rule(E), lean = !!(R && R.leaning && R.leaning()); void dist; void kids; add('CapCut', close ? 4.6 : d < 850 ? 2 : 0); add('CapShoot', close ? 0.8 : far ? 3.6 : 2.8); if (!(E.jetAt > T)) add('CapJet', d < 420 ? 3.4 : 0); add('CapRum', close ? 0.9 : 2.4);
  if (ph > 1) { if (!(E.ancAt > T)) add('CapAnchor', E.ancAt ? 2.8 : 6); add('CapSlap', close ? 2.6 : d < 1050 ? 2.6 : 0.5); } if (ph > 2 && !(E.waveAt > T) && !lean) add('CapPipe', E.waveAt ? 5 : 40);
}
// how near he comes of his own accord. While the ship leans he stays where his suckers are
export const captainStand = (E) => { const R = E.game && rule(E); return R && R.leaning && R.leaning() ? 1e5 : 640; };
export function captainHit(E, dmg, dir, role) { void dir; if (role === 'Head' || role === 'Bag') { E.hitMark = 'crit'; return dmg * 1.35; } return dmg; }
// what is heard of him, by what he does and how far in he is: every machine for itself. [when, what, how loud, how high, how often]
const SND = { cutA: [[0.04, 'S_CapYell', 1, 1, 0.6], [CUT - 0.10, 'S_CapSwing', 1.25, 1]], cutB: [[CUT - 0.10, 'S_CapSwing', 1.25, 1.06]], cutC: [[0.04, 'S_CapYell', 1.1, 0.92, 0.7], [CUT - 0.10, 'S_CapSwing', 1.35, 0.82]], shotR: [[0.05, 'S_CapCock', 0.9, 1]], shotB: [[0.02, 'S_CapCock', 1, 0.95]], jet: [[0.01, 'S_CapSuck', 1.1, 1], [0.26, 'S_CapJet', 1.5, 1]], rum: [[0.30, 'S_CapToss', 1.2, 1]], whirl: [[0.02, 'S_CapYell', 1.1, 0.9], [0.05, 'S_CapWhirl', 1.3, 1]], cast: [[0.01, 'S_CapYell', 1.2, 1.05], [0.76, 'S_CapChain', 1.2, 1]], haul: [[0.0, 'S_CapHaul', 1.3, 1]], slapL: [[0.03, 'S_CapYell', 1, 0.88, 0.34], [SLAP - 0.12, 'S_CapSwing', 1.1, 0.6]], slapR: [[0.03, 'S_CapYell', 1, 0.86, 0.34], [SLAP - 0.12, 'S_CapSwing', 1.1, 0.62]], pipe: [[0.02, 'S_CapSuck', 1.2, 0.9], [0.5, 'S_CapPipe', 1.8, 1]], roar: [[0.06, 'S_CapYell', 1.5, 1]] };
// every machine, every frame
export function captainTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, a = E.act, n = a ? a.n : '', R = rule(E); if (!B || !B.feet) return; Q.phase = E.phase || 1; if (!Q.markOf) Q.markOf = (look, old = 0.25) => { const L = G.hazards.list; for (let i = L.length - 1; i >= 0; i--) if (L[i].kind === 'Marker' && L[i].look === look && L[i].age < old) return L[i]; return null; };
  if (!E.remote) { if (E.phaseT > 0 && E.collides === false) down(E); if (E.spills) { for (const q of E.spills) { q.t -= dt; if (q.t <= 0) { const H = G.hazards.fire(q.at, E.attackDamage * q.k, q.r, q.life, q.col); if (H) H.label = E.boss.name; } } E.spills = E.spills.filter((q) => q.t > 0); } }
  Q.alt = Math.max(0, E.pos.y - E.half - gy(E, E.pos.x, E.pos.z)); if (Q.alt < 6 || n !== 'jet') Q.alt = n === 'enter' ? Q.alt : 0; if (Q.alt > 0 && B.feet) { /* the puppet's feet are already up there */ Q.shift.set(0, -Q.alt, 0); } else if (n !== 'enter' && Q.shift.lengthSq() > 0) Q.shift.set(0, 0, 0);
  if (n === 'enter') { if (R && R.capEnter) R.capEnter(E, Q, a.t, dt); } else if (E.wasN === 'enter' && R && R.capEntered) R.capEntered(E, Q);
  // where his arms come down when he walks
  const g = Q.g; if (g) for (const [, x, y, z, k] of g.steps.splice(0)) G.audio.playAt('S_CapStep', V3(x, y + 8, z), 0.42 * k + 0.1, 0.9 + 0.2 * Math.random());
  // the ink trail while he shoots backwards; the bottle at his beak
  if (n === 'jet' && a.t > 0.26 && a.t < 0.82) { E.ikT = (E.ikT || 0) + dt; const m = Q.spot('siphon'), f = facing(E); while (E.ikT > 0.012) { E.ikT -= 0.012; const v = rnd(500, 1150); G.fx.add({ pos: m.clone(), vel: V3(f.x * v + rnd(-120, 120), rnd(-220, 40), f.z * v + rnd(-120, 120)), drag: 2.2, life: rnd(0.6, 1.1), size0: rnd(24, 40), size1: rnd(130, 230), c0: [0.12, 0.09, 0.19, 0.92], c1: [0.17, 0.13, 0.26, 0], fadeOut: 0.5, tex: 'FX_Puff', mist: true }); } }
  { const K = SND[n], t = a ? a.t : 0; if (n !== E.sdN || t < E.sdT - 0.1) { E.sdN = n; E.sdT = -1; } if (K) for (const [w, s, v, p, c] of K) if (t >= w && E.sdT < w && (c === undefined || Math.random() < c)) voice(E, n === 'roar' && E.phase > 2 ? 'S_CapRage' : s, v, p * (0.97 + 0.06 * Math.random())); if (n === 'jet' && t >= 0.26 && E.sdT < 0.26) cloud(G, Q.spot('siphon').clone(), facing(E));
    // his bottle goes over the rail
    if (n === 'roar' && E.phase === 2 && t >= 0.42 && E.sdT < 0.42) { const f = facing(E), r = V3(f.z, 0, -f.x); G.projectiles.spawn({ ghost: true, pos: Q.spot('hand2').clone(), vel: V3(r.x * 900 + f.x * 300, 780, r.z * 900 + f.z * 300), gravity: 1500, damage: 0, splash: 0, life: 2.6, kind: 'CapRum', color: [0.5, 1, 0.5], radius: 30 }); } E.sdT = t; }
  E.wasN = n;
}
// the cloud of ink he leaves
export function cloud(G, m, f) { for (let i = 0; i < 26; i++) { const a = rnd(0, 6.283), v = rnd(90, 420); G.fx.add({ pos: m.clone().add(V3(rnd(-40, 40), rnd(-30, 60), rnd(-40, 40))), vel: V3(Math.cos(a) * v + f.x * 260, rnd(-60, 200), Math.sin(a) * v + f.z * 260), drag: 2.6, life: rnd(0.8, 1.5), size0: rnd(70, 120), size1: rnd(220, 340), c0: [0.11, 0.08, 0.18, 0.95], c1: [0.18, 0.14, 0.27, 0], fadeOut: 0.55, tex: 'FX_Puff', mist: true }); } }
// one burning drop on its way down
function drop(G, from, p, f) { const g = 1300; G.projectiles.spawn({ hostile: true, pos: from.clone(), vel: V3((p.x - from.x) / f, (p.y - from.y) / f + 0.5 * g * f, (p.z - from.z) / f), gravity: g, damage: 0, splash: 0, life: f, kind: 'CapFire', color: [1, 0.6, 0.2], radius: 26 }); }
// ================================================================ how it looks where it lands. 57 ink; 58 burning rum; 59 an arm, flat; 60 the cutlass from above; 61 the anchor; 62 the anchor on its way home
const planks = (G, p, n, v, s = 1) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-0.2, 0.2); G.fx.add({ pos: p.clone().add(V3(Math.cos(a) * 46 * s, 12, Math.sin(a) * 46 * s)), vel: V3(Math.cos(a) * v, v * rnd(0.7, 1.6), Math.sin(a) * v), gravity: 1700, life: rnd(0.5, 0.8), size0: 18 * s, size1: 10, c0: i % 3 ? [0.62, 0.46, 0.30, 1] : [0.80, 0.66, 0.46, 1], c1: [0.50, 0.36, 0.24, 0], tex: 'FX_Shard' }); } };
LOOKS[57] = { hit(G, H) { const p = H.pos.clone().add(V3(0, 40, 0)); G.audio.playAt('S_CapInk', H.pos, 1.2, 0.95 + 0.1 * Math.random()); for (let i = 0; i < 20; i++) { const a = rnd(0, 6.283), v = rnd(160, 620); G.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * v, rnd(160, 620), Math.sin(a) * v), gravity: 1500, life: rnd(0.5, 0.9), size0: rnd(30, 60), size1: rnd(16, 26), c0: [0.13, 0.10, 0.22, 1], c1: [0.16, 0.12, 0.28, 0], tex: 'FX_Drop' }); } const R = G.descent && G.descent.rule; if (R && R.ink) R.ink(H.pos); } };
LOOKS[58] = { hit(G, H) { G.audio.playAt('S_CapFire', H.pos, 0.7, 0.9 + 0.25 * Math.random(), 0.05); for (let i = 0; i < 6; i++) G.fx.add({ pos: H.pos.clone().add(V3(rnd(-60, 60), 14, rnd(-60, 60))), vel: V3(rnd(-60, 60), rnd(140, 330), rnd(-60, 60)), life: rnd(0.35, 0.6), size0: rnd(70, 110), size1: 30, c0: [1, 0.76, 0.30, 1], c1: [0.95, 0.24, 0.05, 0], tex: 'FX_Flame', glow: 1 }); } };
LOOKS[59] = { hit(G, H) { const y = H.sh ? H.sh.yaw : 0, n = 7; G.audio.playAt('S_CapSlap', H.pos, 1.5, 0.94 + 0.12 * Math.random()); for (let i = 0; i < n; i++) { const u = (i / (n - 1) * 2 - 1) * H.radius * 0.94, p = H.pos.clone().add(V3(Math.cos(y) * u, 10, Math.sin(y) * u)); G.fx.dust(p, DECK, 120); if (i % 2) planks(G, p, 5, 260, 0.8); } G.shakeAt(H.pos, 380); } };
LOOKS[60] = { hit(G, H) { G.audio.playAt('S_CapChop', H.pos, 1.3, 1); G.fx.dust(H.pos.clone().add(V3(0, 14, 0)), DECK, H.radius * 1.2); planks(G, H.pos, 11, 340); } };
LOOKS[61] = { hit(G, H) { G.audio.playAt('S_CapAnchor', H.pos, 1.6, 1); G.fx.dust(H.pos.clone().add(V3(0, 16, 0)), DECK, H.radius * 1.5); planks(G, H.pos, 18, 460, 1.4); G.shakeAt(H.pos, 520); } };
LOOKS[62] = { hit() {} };
void SHOT; void wrap; void THREE;
