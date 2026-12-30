// (NOTES 577) What Skarn and Grimtooth do, in the yard at the top of Flingtown (their bodies: boss_skarn.js). The wolf is never still for long: between two moves he goes round you at a trot with his eyes on you.
//   SknPounce    he goes down in front, his tail end wriggling; and he is on the spot you were running to. And again; and he snaps at you from where he lands
//   SknRide      past you at a gallop, and the cleaver out on the side you are on; round on his heels, and past you again
//   SknHatchets  round and round you, and a hatchet every half a second, each one thrown at where you are by then
//   SknHorn      the horn, and the wolf howls with it; and over the wall come goblins, out of every catapult that is left
//   SknMaul      close by: jaws, cleaver, jaws, cleaver, turning after you all the time
//   SknBombs     (second third) round you again, but what he throws has a fuse
//   SknFetch     (second third) a bone, for the wolf to see: the way it flies is the way the wolf will go, and you are in it
//   SknDrag      (last third) he comes off, over the tail, with one foot in a rope and his bag of bombs open. The wolf has not noticed
// Where they may go is the level's to say (rules_fling.js yard); without one they go anywhere.
import { V3, clamp, flat, ground, near, foe, ahead, facing, nextGid, face, mark, yawOf, stride } from './bosskit.js';
import { LOOKS, TICKS } from './floorlooks.js';
import { thing } from './pickup3d.js';
import { LEAP, THROW, LOOSE, DROP, LET, TOSS } from './boss_skarn.js';

const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isSkarn ? E.puppet.actor : null), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V0 = V3(0, 0, 0);
const RED = [1, 0.30, 0.12], DUST = [0.80, 0.58, 0.40], PAWS = 150, len = (v) => Math.hypot(v.x, v.z), dirOf = (h) => V3(Math.sin(h), 0, Math.cos(h)), left = (d) => V3(d.z, 0, -d.x);
const yard = (E) => { const R = rule(E); return R && R.yard ? R.yard : null; }, loc = (E, p) => { const R = rule(E); return R && R.loc ? R.loc(p) : [p.x, p.z]; };
// p, or the nearest place to it that is in the yard, m from its edge
const inside = (E, p, m = 0) => { const C = yard(E); if (!C) return p.clone(); const [x, y] = loc(E, p); return p.clone().add(V3(clamp(x, C[0] + m, C[2] - m) - x, 0, clamp(y, C[1] + m, C[3] - m) - y)); };
const gy = (E, x, z) => (E.game.groundZ ? E.game.groundZ(x, z) : E.game.zoneZ(x, z));
const carry = (E, x, z, up = 0) => { E.collides = false; E.pos.set(x, gy(E, x, z) + E.half + up, z); E.vel.set(0, 0, 0); E.stop(); E.airUp = up > 8; }, down = (E) => { E.collides = true; E.airUp = false; E.vel.set(0, 0, 0); E.stop(); };
const voice = (E, n, v = 1, p = 1) => E.game.audio.playAt(n, E.pos, v, p);
// one of those who are there, another each time
const who = (E, i) => { const L = near(E); return L.length ? (i ? L[i % L.length] : foe(E)) : E.game.player; };
// ---- at a gallop towards a place: he turns as fast as he can and no faster, he gets up to speed and slows down. Where he goes nothing stops him but the edge of the yard
function gallop(E, S, dt, to, v, turn = 4) {
  if (S.h === undefined) { const f = facing(E); S.h = Math.atan2(f.x, f.z); S.v = S.v || 0; } const q = wrap(Math.atan2(to.x - E.pos.x, to.z - E.pos.z) - S.h); S.h += clamp(q, -turn * dt, turn * dt); S.v += clamp(v - S.v, -3600 * dt, 3600 * dt);
  const d = dirOf(S.h), p = E.pos.clone().addScaledVector(d, S.v * dt), c = inside(E, p, 230); carry(E, c.x, c.z); face(E, d, 2600); return d;
}
// round somebody, r off, to side s: the place to run to
const round = (E, P, r, s, on = 0.55) => { const a = Math.atan2(E.pos.x - P.pos.x, E.pos.z - P.pos.z) + s * on; return inside(E, V3(P.pos.x + Math.sin(a) * r, 0, P.pos.z + Math.cos(a) * r), 330); };
// a way he will run, marked before he comes: in pieces, each lands when he is there. v0, t0: how he goes until the run begins
function runway(E, a, d, L, w, off, t0, v, k, look) { const g = nextGid(), n = Math.max(1, Math.round(L / 330)), s = L / n, o = left(d).multiplyScalar(off); for (let i = 0; i < n; i++) mark(E, a.clone().addScaledVector(d, s * (i + 0.5)).add(o), s / 2 + 6, t0 + Math.max(0, s * (i + 0.45) - PAWS) / v, k, g, look, { kind: 1, w, yaw: yawOf(d) }, RED); return g; }
// whom he runs over (when the way he takes is not marked piece by piece): each of them once
function trample(E, S, k, d, reach = 300, wide = 112) { const f0 = E.feet().y; S.hit = S.hit || new Set(); for (const P of near(E)) { if (S.hit.has(P)) continue; const dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, f = dx * d.x + dz * d.z, r = dx * d.z - dz * d.x; if (f > -170 && f < reach && Math.abs(r) < wide && Math.abs(P.pos.y - 90 - f0) < 250) { S.hit.add(P); P.receiveDamage(E.attackDamage * k, E, true); if (P.applyKnockback) P.applyKnockback(V3(d.x * 420 + d.z * Math.sign(r || 1) * 520, 420, d.z * 420 - d.x * Math.sign(r || 1) * 520)); voice(E, 'S_BoarHit', 1, 0.8); } } }
// something out of his hand, so that it is there when the mark lands
const lob = (E, from, at, tm, kind, r) => { const g = 1700; E.game.projectiles.spawn({ hostile: true, pos: from.clone(), vel: V3((at.x - from.x) / tm, (at.y + r * 0.7 - from.y) / tm + 0.5 * g * tm, (at.z - from.z) / tm), gravity: g, damage: 0, splash: 0, life: tm + 0.05, kind, color: [1, 0.7, 0.35], radius: r }); };
const spot = (E, n) => { const Q = actor(E); return Q ? Q.spot(n) : E.pos.clone().add(V3(0, 160, 0)); };
const bomb = (E, from, at, tm, gid = 0) => { const p = ground(E, inside(E, at, 60)); mark(E, p, 205, tm, 0.75, gid, 28, null, RED); lob(E, from, p, tm, 'Bomb', 26); };

// how long from the moment he looks at you to the moment his jaws shut, by thirds
const JAWS = [0.62, 0.58, 0.54];
export const SKARN_MOVES = {
  // down in front, and over; and what he lands beside he snaps at
  SknPounce(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; S.m = 'low'; S.most = ph; } const t = T - S.st, P = who(E, S.n), w = (S.n ? 0.42 : 0.70) - 0.04 * ph;
    if (S.m === 'low') {
      E.stop(); if (S.n && E.collides === false) down(E); E.act = { n: 'crouch', t }; const p = ahead(E, P, w - t + LEAP, 0.55, 460); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); face(E, S.d); if (!S.gr) { S.gr = true; voice(E, 'S_WolfGrowl', 1, 1 + 0.06 * S.n); }
      if (t >= w - 0.10) { const l = clamp(len(V3(p.x - E.pos.x, 0, p.z - E.pos.z)), 360, 1700); S.a = E.pos.clone(); const to = inside(E, S.a.clone().addScaledVector(S.d, l), 130); S.d = flat(V3(to.x - S.a.x, 0, to.z - S.a.z)); S.b = inside(E, to.clone().addScaledVector(S.d, -PAWS), 200); S.ya = S.a.y - E.half; S.yb = gy(E, S.b.x, S.b.z); mark(E, to, 235, 0.10 + LEAP, 1.1, 0, 29, null, RED); S.m = 'go'; S.w = t; } return;
    }
    if (S.m === 'go') { E.stop(); face(E, S.d, 4000); E.act = { n: 'crouch', t }; if (t > S.w + 0.10) { S.m = 'air'; S.st = T; voice(E, 'S_WolfLeap', 1, 1); E.game.fx.dust(E.feet(), DUST, 240); } return; }
    if (S.m === 'air') { const u = clamp(t / LEAP, 0, 1), L = S.a.distanceTo(S.b), x = S.a.x + (S.b.x - S.a.x) * u, z = S.a.z + (S.b.z - S.a.z) * u, h = 4 * u * (1 - u) * (120 + 0.13 * L) + S.ya + (S.yb - S.ya) * u - gy(E, x, z); face(E, S.d, 4000); carry(E, x, z, Math.max(0, h)); E.act = { n: 'leap', t: Math.min(t, LEAP) }; if (u >= 1) { S.m = 'down'; S.st = T; down(E); E.pos.set(S.b.x, S.yb + E.half, S.b.z); E.game.shakeAt(E.pos, 620); } return; }
    // he is down. What he does with his jaws goes by where you are now
    const l = len(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z)); if (S.m === 'down') { E.stop(); E.act = { n: 'land', t }; if (t > 0.16) { if (l < 640) { S.m = 'jaws'; S.st = T; S.mk = false; } else if (S.n < S.most - 1) { S.n++; S.m = 'low'; S.st = T; S.gr = false; } else if (t > 0.42) C.done(); } return; }
    if (S.m === 'jaws') { const H = JAWS[ph - 1]; snap(E, S, t, P, H); if (t > H + 0.28) { if (S.n < S.most - 1) { S.n++; S.m = 'low'; S.st = T; S.gr = false; } else C.done(); } }
  },
  // past you, and past you again. The place he takes to turn is his own; the way he takes is marked half a second before
  SknRide(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, V = 2050, W0 = 0.46; if (S.st === undefined) { S.st = 0; S.n = 0; S.m = 'turn'; S.v = 260; } const t = T - S.st, P = who(E, S.n), to = V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z), l = len(to);
    if (S.m === 'turn') {      // round until he looks at you, and far enough off to come at you
      E.act = null; const q = flat(to), f = facing(E), c = f.x * q.x + f.z * q.z, room_ = l > 620, max = S.n ? 1.5 : 1.0; let aim_ = P.pos; if (!room_ && t < max * 0.55) aim_ = inside(E, E.pos.clone().addScaledVector(q, -900), 300);
      gallop(E, S, dt, aim_, room_ ? 560 : 1250, 6.4); if ((c > 0.93 && room_ && t > (S.n ? 0.2 : 0.35)) || t > max) {
        S.sd = Math.random() < 0.5 ? 1 : -1; const p = ahead(E, P, W0 + l / V, 0.4, 360), aim0 = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)), Q = p.addScaledVector(left(aim0), -150 * S.sd); S.d = flat(V3(Q.x - E.pos.x, 0, Q.z - E.pos.z)); S.a = E.pos.clone(); const far = Math.min(2900, len(V3(Q.x - S.a.x, 0, Q.z - S.a.z)) + 760); let L = far; for (; L > 500; L -= 90) { const e = S.a.clone().addScaledVector(S.d, L); if (inside(E, e, 210).distanceTo(e) < 5) break; } S.L = L; S.near = len(V3(Q.x - S.a.x, 0, Q.z - S.a.z));
        S.m = 'set'; S.st = T; S.gone = 0; S.cut = false; runway(E, S.a, S.d, S.L + 120, 172, 84 * S.sd, W0, V, 1.0, 30); voice(E, 'S_SkarnYell', 1, 0.95 + 0.1 * Math.random()); } return;
    }
    // he gathers himself, and goes
    const v = S.m === 'set' ? 180 * (1 - t / W0) : V * clamp(0.5 + (t - 0) / 0.12, 0, 1); if (S.m === 'set' && t >= W0) { S.m = 'run'; S.st = T; voice(E, 'S_WolfLeap', 0.9, 1.15); E.game.fx.dust(E.feet(), DUST, 260); return; }
    S.gone += v * dt; const x = S.a.x + S.d.x * S.gone, z = S.a.z + S.d.z * S.gone; carry(E, x, z); face(E, S.d, 4000); S.v = v; S.h = Math.atan2(S.d.x, S.d.z);
    if (!S.cut && S.m === 'run' && S.gone > S.near - V * 0.34) { S.cut = T; voice(E, 'S_AxeSwing', 1.2, 0.9); } E.act = S.cut ? { n: S.sd > 0 ? 'cutL' : 'cutR', t: Math.min(0.86, T - S.cut) } : S.m === 'set' ? { n: 'crouch', t: t * 0.8 } : { n: 'gallop', t };
    if (S.m === 'run' && S.gone >= S.L) { S.n++; S.v = 1300; if (S.n > ph) { E.bossTimer = Math.min(E.bossTimer, 0.5); return C.done(); } S.m = 'turn'; S.st = T; }
  },
  // round you, and one hatchet after another
  SknHatchets(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, n = 3 + 2 * ph, each = [0.66, 0.58, 0.50][ph - 1], t0 = 0.45; if (S.s === undefined) { const f = facing(E), P = foe(E), d = flat(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z)); S.s = f.x * d.z - f.z * d.x > 0 ? 1 : -1; S.i = 0; S.v = 500; voice(E, 'S_SkarnYell', 0.9, 1.1); }
    const P = who(E, S.i), k = Math.max(0, T - t0), i = Math.floor(k / each), q = (k - i * each) / each * THROW; gallop(E, S, dt, round(E, P, 840, S.s), 1250, 4.4); trample(E, S, 0.6, dirOf(S.h), 280, 90); E.act = T < t0 ? { n: 'gallop', t: T } : { n: 'throw', t: q };
    if (T >= t0 && S.i === i && q > LOOSE && i < n) { S.i++; if (S.i === Math.ceil(n / 2) && Math.random() < 0.6) S.turn = 0.5; const from = spot(E, 'hand'), sp = 1750, d0 = from.distanceTo(P.pos), a = ahead(E, P, d0 / sp, i % 2 ? 0.75 : 0.35, 420), at = V3(a.x, P.pos.y - 25, a.z), tm = Math.max(0.12, from.distanceTo(at) / sp), g = 420; G.projectiles.spawn({ hostile: true, who: E.boss.name, pos: from, vel: at.sub(from).divideScalar(tm).add(V3(0, 0.5 * g * tm, 0)), gravity: g, damage: E.attackDamage * 0.5, splash: 0, life: 4, kind: 'Hatchet', color: [1, 0.75, 0.4], radius: 30 }); voice(E, 'S_AxeThrow', 1, 0.95 + 0.1 * Math.random()); }
    if (S.turn > 0 && (S.turn -= dt) <= 0) S.s = -S.s; if (i >= n) C.done();
  },
  // and one with a fuse in it after another
  SknBombs(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, n = 3 + ph, each = [0.6, 0.6, 0.5][ph - 1], t0 = 0.35; if (S.s === undefined) { S.s = Math.random() < 0.5 ? 1 : -1; S.i = 0; S.v = 500; voice(E, 'S_SkarnLaugh', 1, 1); } const P = who(E, S.i), k = Math.max(0, T - t0), i = Math.floor(k / each), q = (k - i * each) / each * DROP;
    gallop(E, S, dt, round(E, P, 760, S.s), 1350, 4.6); trample(E, S, 0.6, dirOf(S.h), 280, 90); E.act = T < t0 ? { n: 'gallop', t: T } : { n: 'drop', t: q };
    if (T >= t0 && S.i === i && q > LET && i < n) { S.i++; const f = 0.92 + 0.08 * (i % 2), a = ahead(E, P, f, i % 2 ? 0.6 : 0.2, 420), from = spot(E, 'hand'); bomb(E, from, a, f); if (ph > 2) { const b = Math.random() * 6.283; bomb(E, from, a.clone().add(V3(Math.cos(b) * 380, 0, Math.sin(b) * 380)), f + 0.22); } voice(E, 'S_AxeThrow', 0.7, 0.8); } if (i >= n) C.done();
  },
  // the horn. Whoever is outside the wall and has something to throw, throws it
  SknHorn(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E); E.stop(); if (E.collides === false) down(E); E.act = { n: 'horn', t: T }; face(E, flat(V3(foe(E).pos.x - E.pos.x, 0, foe(E).pos.z - E.pos.z))); if (!S.a && T > 0.10) { S.a = true; voice(E, 'S_WolfGrowl', 0.8, 0.9); } if (!S.go && T > 0.62) { S.go = true; voice(E, 'S_SkarnHorn', 1.5, 1); } if (!S.how && T > 0.86) { S.how = true; voice(E, 'S_WolfHowl', 1.2, 1); }
    S.i = S.i || 0; const n = 2 + ph; if (S.i < n && T > 0.95 + S.i * 0.24) { const i = S.i++, P = who(E, i), a = Math.random() * 6.283, r = 300 + 260 * Math.random(), at = inside(E, V3(P.pos.x + Math.cos(a) * r, 0, P.pos.z + Math.sin(a) * r), 150); if (R && R.flingIn) R.flingIn(ground(E, at), 1.35, E); else { const g = ground(E, at); g.y += 90; G.spawnEnemy(E.boss.minion, g, false, -1, 1, 0.8, 0, false); } } if (T > 1.95) { E.hornAt = G.time + 24; C.done(); }
  },
  // jaws, cleaver, jaws, cleaver: each after you have moved
  SknMaul(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.i = 0; S.L = Math.random() < 0.6 ? ['jaws', 'cut', 'jaws', 'cut'] : ['cut', 'jaws', 'cut', 'jaws']; S.L.length = 1 + ph; } const t = T - S.st, P = who(E, 0), n = S.L[S.i], H = JAWS[ph - 1], end = H + (n === 'jaws' ? 0.17 : 0.24), CUT = H + 0.05; if (E.collides === false) down(E);
    if (n === 'jaws') snap(E, S, t, P, H); else {
      if (!S.mk) { const p = ahead(E, P, CUT - t, 0.35, 240), d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)), f = facing(E); if (t === 0 || S.sd === undefined) S.sd = f.z * d.x - f.x * d.z > 0 ? 1 : -1; const y = Math.atan2(d.x, d.z) - S.sd * 0.95; S.d = d; S.f = dirOf(y); face(E, S.f); if (t > 0.10) { S.mk = true; mark(E, E.pos.clone(), 440, CUT - t, 0.85, nextGid(), 34, { kind: 2, half: 1.0, yaw: yawOf(d), dir: S.sd, r0: 0 }, RED); voice(E, 'S_AxeSwing', 1.1, 0.95); } } else face(E, S.f);
      const go = clamp(len(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z)) - 300, 0, 200); if (t < CUT - 0.07 && go > 20) stride(E, S.f, go * 1.6); else E.stop(); E.act = { n: S.sd > 0 ? 'cutL' : 'cutR', t: Math.max(0, t - (CUT - 0.33)) };
    }
    if (t > end) { if (S.i < S.L.length - 1 && len(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z)) < 900) { S.i++; S.st = T; S.mk = false; S.sd = undefined; S.sn = false; } else C.done(); }
  },
  // is it for him? It is not. It goes past you, and he after it, and you are in the way
  SknFetch(E, dt, C, S) {
    const T = E.bossT, G = E.game, V = 2500, GO = 1.36; if (S.m === undefined) { S.m = 'show'; S.st = 0; } const t = T - S.st, P = foe(E), Q = actor(E);
    if (S.m === 'show') {
      E.stop(); if (E.collides === false) down(E); E.act = { n: 'bone', t }; if (!S.d || t < TOSS - 0.26) { const p = ahead(E, P, 0.5, 0.45, 360); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); } face(E, S.d); if (!S.y && t > 0.3) { S.y = true; voice(E, 'S_WolfWhine', 1, 1); } if (!S.y2 && t > 0.75) { S.y2 = true; voice(E, 'S_SkarnFetch', 1.2, 1); }
      if (!S.mk && t > TOSS - 0.22) { S.mk = true; S.a = E.pos.clone(); let L = clamp(len(V3(P.pos.x - S.a.x, 0, P.pos.z - S.a.z)) + 760, 1100, 2700); for (; L > 500; L -= 90) { const e = S.a.clone().addScaledVector(S.d, L); if (inside(E, e, 260).distanceTo(e) < 5) break; } S.L = L; runway(E, S.a, S.d, L + 160, 150, 0, GO - t + 0.10, V, 1.2, 30); }
      if (!S.go && t > TOSS) { S.go = true; const at = ground(E, S.a.clone().addScaledVector(S.d, S.L + PAWS + 90)), tm = GO - TOSS + 0.10 + S.L / V; at.y += 210; lob(E, spot(E, 'hand'), at, tm, 'Bone', 40); voice(E, 'S_AxeThrow', 1, 0.7); }
      if (t > GO) { S.m = 'run'; S.st = T; S.gone = 0; voice(E, 'S_WolfLeap', 1, 1.1); voice(E, 'S_WolfBark', 1, 1); G.fx.dust(E.feet(), DUST, 280); } return;
    }
    if (S.m === 'run') { const v = V * clamp(0.45 + t / 0.16, 0, 1); S.gone = Math.min(S.L, S.gone + v * dt); carry(E, S.a.x + S.d.x * S.gone, S.a.z + S.d.z * S.gone); face(E, S.d, 4000); E.act = { n: 'fetch', t }; if (S.gone >= S.L) { S.m = 'skid'; S.st = T; S.v = 900; voice(E, 'S_WolfBite', 1.1, 1); } return; }
    if (S.m === 'skid') { S.v = Math.max(0, S.v - 3000 * dt); const p = inside(E, E.pos.clone().addScaledVector(S.d, S.v * dt), 200); carry(E, p.x, p.z); face(E, S.d, 4000); E.act = { n: 'skid', t }; if (t > 0.34) { S.m = 'mine'; S.st = T; down(E); voice(E, 'S_WolfGrowl', 1.1, 1.2); } return; }
    // nobody takes it from him. But he comes round to you with it
    E.stop(); E.act = { n: 'worry', t }; if (t > 0.35) face(E, flat(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z))); void Q; if (t > 0.85) { E.fetchAt = G.time + 11; C.done(); }
  },
  // the wolf runs at whoever is there, as he likes; the goblin comes behind, and so does what falls out of his bag
  SknDrag(E, dt, C, S) {
    const T = E.bossT, G = E.game, LONG = 5.2; if (S.v === undefined) { S.v = 500; S.n = 0; S.w = 0.75; S.hits = 0; voice(E, 'S_SkarnYell', 1.2, 1.25); } const P = who(E, Math.floor(T / 1.6)), out = T > LONG;
    const p = ahead(E, P, 0.3, 0.5, 300), k = V3(p.x - E.pos.x, 0, p.z - E.pos.z), l = len(k); if (l < 330 || (S.past && l < 950)) { S.past = true; } else S.past = false; const to = S.past || out ? inside(E, E.pos.clone().addScaledVector(dirOf(S.h ?? 0), 900), 330) : p; gallop(E, S, dt, to, out ? 900 : 1480, S.past ? 3.2 : 2.3); const d = dirOf(S.h);
    if (!out) { if (T > 1.0) trample(E, S, 0.75, d, 300, 104); if ((S.cl = (S.cl || 0) - dt) <= 0) { S.cl = 0.9; S.hit = new Set(); } if (T > 0.55 && (S.mt = (S.mt || 0) - dt) <= 0) { S.mt = 0.14; mark(E, E.pos.clone().addScaledVector(d, 300 + S.v * 0.45), 128, 0.45, 0, 0, 1, null, RED); } }
    E.act = T < 0.36 ? { n: 'slip', t: T } : !out ? { n: 'drag', t: T - 0.36 } : { n: 'climb', t: T - LONG }; if (!out && T > S.w) { S.w += 0.36; const b = spot(E, 'back'); const at = ground(E, b); mark(E, at, 200, 0.95, 0.75, 0, 33, null, RED); } if (!S.la && T > 1.0) { S.la = true; voice(E, 'S_SkarnYell', 1.1, 1.4); } if (!S.lb && T > 2.9) { S.lb = true; voice(E, 'S_SkarnYell', 1.1, 1.3); }
    if (T > LONG + 0.85) { E.dragAt = G.time + 26; C.done(); }
  },
};
// his jaws, from the moment he looks at you to the moment they shut: at HIT. A step goes with it
function snap(E, S, t, P, HIT) {
  if (!S.mk) { const p = ahead(E, P, HIT - t, 0.4, 240); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); face(E, S.d); if (t > 0.10) { S.mk = true; S.sn = false; const l = len(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z)), go = clamp(l - 330, 0, 230); S.go = go / (HIT - t); mark(E, E.pos.clone().addScaledVector(S.d, go), 430, HIT - t, 0.9, 0, 35, { kind: 2, half: 0.56, yaw: yawOf(S.d) }, RED); } } else face(E, S.d);
  if (S.mk && t < HIT - 0.02 && S.go > 30) stride(E, S.d, S.go); else E.stop(); if (S.mk && !S.sn && t > HIT - 0.06) { S.sn = true; voice(E, 'S_WolfBite', 1.2, 0.95 + 0.1 * Math.random()); } E.act = { n: 'bite', t: Math.max(0, t - (HIT - 0.34)) };
}
// what he does next: by how far off you are, and what he has done lately
export function skarnPick(E, dist, ph, kids, add) {
  const T = E.game.time, P = foe(E), d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z), close = d < 520, far = d > 1300; void dist;
  add('SknMaul', close ? 4.2 : d < 700 ? 1.6 : 0); add('SknPounce', close ? 1.2 : far ? 2.6 : 3.2); add('SknRide', close ? 1.2 : far ? 2.6 : 2.6); add('SknHatchets', close ? 1 : far ? 1.8 : 2.4); if (!(E.hornAt > T) && kids < 5) add('SknHorn', E.hornAt ? 2.2 : ph > 1 ? 3 : 1.1);
  if (ph > 1) { add('SknBombs', close ? 1 : 2.2); if (!(E.fetchAt > T) && d > 420) add('SknFetch', far ? 2.4 : 3); } if (ph > 2 && !(E.dragAt > T)) add('SknDrag', E.dragAt ? 2.4 : 9);
}
// between two moves: round you, one way and then the other, a little nearer, a little further off. His feet are his own (enemies.js asks first)
export function skarnWalk(E, dt, P) {
  const S = E.prowl || (E.prowl = { s: 1, t: 0, r: 760 }), ph = E.phase || 1, d = V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z), l = len(d) || 1, q = d.divideScalar(l); if (E.collides === false) down(E); if ((S.t -= dt) <= 0) { S.t = 1.2 + 1.8 * Math.random(); if (Math.random() < 0.5) S.s = -S.s; S.r = 620 + 320 * Math.random(); }
  const k = clamp((l - S.r) / 420, -1, 1), w = left(q).multiplyScalar(S.s * (1 - 0.75 * Math.abs(k))).addScaledVector(q, k), at = E.pos.clone().addScaledVector(flat(w), 330), c = inside(E, at, 260); if (c.distanceTo(at) > 60) { S.s = -S.s; S.t = 1.6; } const to = flat(V3(c.x - E.pos.x, 0, c.z - E.pos.z)), f = facing(E), m = clamp(0.35 + 0.65 * (f.x * to.x + f.z * to.z), 0.25, 1);
  E.moveToward(to, 1); E.bossMoveOverride = (l > 1500 ? 1150 : [430, 500, 580][ph - 1]) * m; face(E, to, 2600);
}
// what of a hit he feels: the goblin all of it and more, his wolf not much
export function skarnHit(E, dmg, dir, role) { void dir; if (role === 'Head') { E.hitMark = 'crit'; return dmg * 1.4; } if (role === 'Rider') return dmg * 1.2; return dmg * 0.8; }
// every machine, every frame
export function skarnTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, P = G.player, a = E.act, n = a ? a.n : '', R = rule(E); if (!B || !B.feet) return; if (R && R.bossIs) R.bossIs(E, Q, dt);
  if (!E.remote) { const m = E.bossAttack >= 0 ? E.attackName() : ''; if (E.phaseT > 0 && E.collides === false) down(E); if (!m && E.prowl === undefined) E.prowl = { s: Math.random() < 0.5 ? 1 : -1, t: 1.5, r: 760 }; }
  if (n === 'enter') { const p = R && R.perch ? R.perch(E) : null, t = a.t; if (p) { const u = clamp((t - 1.72) / 0.7, 0, 1), f = E.feet(); Q.shift.set((p.x - f.x) * (1 - u), (p.y - f.y) * (1 - u) + 4 * u * (1 - u) * 190, (p.z - f.z) * (1 - u)); } for (const [x, s, v] of [[0.35, 'S_WolfHowl', 1.4], [1.72, 'S_WolfLeap', 1.1], [2.42, 'S_WolfLand', 1.3], [2.75, 'S_SkarnLaugh', 1.2]]) if (t > x && !(E.entD >= x)) { E.entD = x; G.audio.playAt(s, E.pos, v, 1); if (x === 2.42) { G.shakeAt(E.pos, 900); G.fx.dust(E.feet(), DUST, 420); } } } else if (Q.shift.lengthSq() > 0) Q.shift.set(0, 0, 0);
  // whom he looks at: you; but while there is a bone about, the bone
  Q.eye = n === 'bone' && a.t > 0.3 && a.t < TOSS + 0.05 ? Q.spot('hand', E.eyeB || (E.eyeB = V3(0, 0, 0))) : n === 'bone' || n === 'fetch' ? (E.eyeB || (E.eyeB = V3(0, 0, 0))).copy(E.pos).addScaledVector(facing(E), 900).add(V3(0, 60, 0)) : null;
  // his feet
  const g = Q.g; if (g) { for (const [i, x, y, z, k] of g.steps.splice(0)) { const p = V3(x, y + 8, z), run = g.run || 0; G.audio.playAt('S_WolfStep', p, (0.28 + 0.5 * run) * k, 0.92 + 0.16 * Math.random()); if (run > 0.4 || k > 1) { G.fx.dust(p, DUST, 60 + 60 * run); if (i > 1 && run > 0.5) for (let j = 0; j < 2; j++) G.fx.add({ pos: p.clone(), vel: V3((Math.random() - 0.5) * 260, 200 + 220 * Math.random(), (Math.random() - 0.5) * 260), gravity: 1500, life: 0.5, size0: 12, size1: 6, c0: [0.56, 0.36, 0.24, 1], c1: [0.4, 0.26, 0.18, 0], tex: 'FX_Puff', mist: true }); } } }
  if (n === 'land' && E.wasN === 'leap') { voiceAt(G, E, 'S_WolfLand', 1.1); G.fx.dust(E.feet().addScaledVector(facing(E), 150), DUST, 330); }
  if (n === 'worry' && (E.wrT = (E.wrT || 0) - dt) <= 0) { E.wrT = 0.21; voiceAt(G, E, 'S_WolfSnarl', 0.7, 0.9 + 0.2 * Math.random()); } if (n === 'crouch' && (E.wrT = (E.wrT || 0) - dt) <= 0) { E.wrT = 0.05; const p = E.feet().addScaledVector(facing(E), -110); G.fx.dust(p, DUST, 46); }
  if (Q.drag && Q.drag.hit) { Q.drag.hit = 0; G.audio.playAt('S_DragBump', Q.drag.p, 0.9, 0.9 + 0.2 * Math.random()); G.fx.dust(Q.drag.q.clone(), DUST, 130); } if (n === 'drag' && (E.dgT = (E.dgT || 0) - dt) <= 0 && Q.drag) { E.dgT = 0.05; G.fx.dust(Q.drag.q.clone().setY(Q.drag.q.y - 20), DUST, 70); }
  E.wasN = n;
  // there is no walking through a wolf
  if (!P.dead && n !== 'leap' && n !== 'enter') { const y = B.yaw3 || 0, fx = Math.sin(y), fz = Math.cos(y), F = B.feet, dx = P.pos.x - F.x, dz = P.pos.z - F.z, f = clamp(dx * fx + dz * fz, -150, 190), cx = F.x + fx * f, cz = F.z + fz * f, ex = P.pos.x - cx, ez = P.pos.z - cz, d = Math.hypot(ex, ez), r = 112; if (d < r && Math.abs(P.pos.y - 90 - F.y) < 260) { const k = d > 1 ? r / d : 1, m = Math.min(1, dt * 18); P.pos.x += (cx + (d > 1 ? ex : r) * k - P.pos.x) * m; P.pos.z += (cz + ez * k - P.pos.z) * m; } }
}
const voiceAt = (G, E, n, v = 1, p = 1) => G.audio.playAt(n, E.pos, v, p);

// ================================================================ how it looks where it lands. 28 a bomb out of the air; 29 the wolf; 30 the way he runs; 33 a bomb that has been lying there; 34 the cleaver, round; 35 his jaws
const bang = (G, H) => { const at = H.pos.clone().add(V3(0, 50, 0)); G.fx.explosion(at, H.radius * 1.05, [1, 0.62, 0.22], false, false); G.audio.playAt('S_GobBomb', H.pos, 1, 0.92 + 0.16 * Math.random()); };
LOOKS[28] = { hit: bang };
LOOKS[29] = { hit(G, H) { G.fx.dust(H.pos.clone().add(V3(0, 16, 0)), DUST, H.radius * 1.5); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; G.fx.add({ pos: H.pos.clone().add(V3(Math.cos(a) * 90, 12, Math.sin(a) * 90)), vel: V3(Math.cos(a) * 330, 260 + 220 * Math.random(), Math.sin(a) * 330), gravity: 1500, life: 0.6, size0: 16, size1: 8, c0: [0.56, 0.36, 0.24, 1], c1: [0.4, 0.26, 0.18, 0], tex: 'FX_Puff', mist: true }); } } };
LOOKS[30] = { hit(G, H) { const q = H.sh, y = q ? q.yaw : 0; for (let i = 0; i < 3; i++) { const u = (i / 2 * 2 - 1) * H.radius * 0.8, s = (Math.random() - 0.5) * 160; G.fx.dust(H.pos.clone().add(V3(Math.cos(y) * u - Math.sin(y) * s, 14, Math.sin(y) * u + Math.cos(y) * s)), DUST, 130); } } };
const arc = (H, n, f) => { const q = H.sh, y = q ? q.yaw : 0, h = q ? q.half : 3.14; for (let i = 0; i < n; i++) { const a = y + (i / (n - 1) * 2 - 1) * h * 0.9; f(H.pos.clone().add(V3(Math.cos(a) * H.radius * 0.72, 14, Math.sin(a) * H.radius * 0.72))); } };
LOOKS[34] = { hit(G, H) { arc(H, 7, (p) => G.fx.dust(p, DUST, 110)); } };
LOOKS[35] = { hit(G, H) { const q = H.sh, y = q ? q.yaw : 0, p = H.pos.clone().add(V3(Math.cos(y) * 300, 30, Math.sin(y) * 300)); G.fx.dust(p, DUST, 150); G.fx.sparks(p.clone().add(V3(0, 60, 0)), V3(0, 1, 0), [1, 0.95, 0.85], 6); } };
// a bomb that lies where it fell, its fuse burning down
const LIE = []; LOOKS[33] = { warn(G, H) { const o = thing('bomb'); o.scale.setScalar(38); o.position.copy(H.pos).add(V3(0, 18, 0)); o.rotation.set(Math.random() * 0.6, Math.random() * 6, Math.random() * 0.6); G.scene.add(o); LIE.push({ o, H, t: 0 }); }, hit: bang };
function lying(G, dt) { for (let i = LIE.length - 1; i >= 0; i--) { const Q = LIE[i]; Q.t += dt; if (Q.H.age >= Q.H.delay || Q.H.done || Q.t > 4) { Q.o.removeFromParent(); LIE.splice(i, 1); continue; } const k = Q.t / Q.H.delay; Q.o.scale.setScalar(38 * (1 + 0.10 * k * Math.abs(Math.sin(Q.t * (9 + 16 * k))))); if ((Q.f = (Q.f || 0) - dt) <= 0) { Q.f = 0.05; G.fx.sparks(Q.o.position.clone().add(V3(0, 30, 0)), V3(0, 1, 0), [1, 0.8, 0.4], 1); } } }
TICKS.push({ tick: lying, clear() { for (const Q of LIE) Q.o.removeFromParent(); LIE.length = 0; } });
void V0;
