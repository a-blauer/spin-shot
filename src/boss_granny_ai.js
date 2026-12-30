// (NOTES 579) What Granny Gulp does, in the yard behind her house (her body: boss_granny.js). She has a bottle for everything. Which one she takes off her belt tells you what is next: green is gas, yellow is air, blue is legs, red is fire.
//   GraLadle   close by: the ladle, across and back and from above, each time where you are by then
//   GraToss    one purple bottle after another, each to where you will be; what was in it lies there for a while
//   GraSow     she sows, and it comes up at once: carrots, radishes, leeks, as big as you are
//   GraBelch   green. It wants out again: a cloud that turns after you
//   GraBall    yellow. Round as a ball: up, and down on you, and again; then all the air goes out of her at once
//   GraCall    three knocks with the ladle, and over the fence they come
//   GraStilts  (second third) blue. Long legs, and each foot comes down on you
//   GraHic     (second third) red. Hiccups, with fire in them
// In the last third she drinks two at a time: where the ball comes down fire goes out from it, where the long legs step the gas stays.
import * as THREE from 'three';
import { V3, clamp, flat, ground, near, foe, ahead, facing, nextGid, face, mark, yawOf, stride } from './bosskit.js';
import { LOOKS, TICKS } from './floorlooks.js';
import { PRIM, shapeId, geoLook } from './world.js';
import { toonMaterial } from './render.js';
import * as PG from './props_granny.js';

const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isGranny ? E.puppet.actor : null), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const RED = [1, 0.30, 0.12], LIME = [0.52, 0.86, 0.20], PURPLE = [0.62, 0.22, 0.80], SOIL = [0.62, 0.46, 0.30], len = (v) => Math.hypot(v.x, v.z), dirOf = (h) => V3(Math.sin(h), 0, Math.cos(h)), left = (d) => V3(d.z, 0, -d.x), rnd = (a, b) => a + Math.random() * (b - a);
// p, or the nearest place to it that is in the yard, m from its edge (the yard is round: rules_granny.js round_)
const inside = (E, p, m = 0) => { const R = rule(E); if (!R || !R.round_) return p.clone(); const [cx, cz, r] = R.round_(), x = p.x - cx, z = p.z - cz, l = Math.hypot(x, z), q = r - m; return l > q ? V3(cx + x / l * q, p.y, cz + z / l * q) : p.clone(); };
const gy = (E, x, z) => (E.game.groundZ ? E.game.groundZ(x, z) : E.game.zoneZ(x, z));
const carry = (E, x, z, up = 0) => { E.collides = false; E.pos.set(x, gy(E, x, z) + E.half + up, z); E.vel.set(0, 0, 0); E.stop(); E.airUp = up > 8; }, down = (E) => { E.collides = true; E.airUp = false; E.vel.set(0, 0, 0); E.stop(); };
const voice = (E, n, v = 1, p = 1) => E.game.audio.playAt(n, E.pos, v, p);
const who = (E, i) => { const L = near(E); return L.length ? (i ? L[i % L.length] : foe(E)) : E.game.player; };
const to = (E, P) => V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z);
const lob = (E, from, at, tm, kind, r) => { const g = 1700; E.game.projectiles.spawn({ hostile: true, pos: from.clone(), vel: V3((at.x - from.x) / tm, (at.y + r * 0.7 - from.y) / tm + 0.5 * g * tm, (at.z - from.z) / tm), gravity: g, damage: 0, splash: 0, life: tm + 0.05, kind, color: [1, 0.7, 0.9], radius: r }); };
const spot = (E, n) => { const Q = actor(E); return Q ? Q.spot(n) : E.pos.clone().add(V3(0, 120, 0)); };
// what was in the bottle stays where it broke
const spill = (E, at, t, r, k, life, col) => { (E.spills || (E.spills = [])).push({ at: at.clone(), t, r, k, life, col }); };
// a tongue of fire out of her, or out from under her: a lane
const jet = (E, a, d, L, w, delay, k, gid = 0) => mark(E, a.clone().addScaledVector(d, L / 2 + 60), L / 2, delay, k, gid, 43, { kind: 1, w, yaw: yawOf(d) }, RED);
// she drinks. Returns true once it is down
function drink(E, S, t, c, v) { const P = who(E, 0); E.stop(); if (E.collides === false) down(E); if (t < 0.9) face(E, flat(to(E, P))); E.act = { n: 'gulp' + c, t: t * v, v }; if (S.gp !== c && t * v > 0.2) { S.gp = c; voice(E, 'S_GraGulp', 1.2, 0.95 + 0.1 * Math.random()); } return t * v > 0.98; }
const HIT = [0.74, 0.70, 0.66];
export const GRANNY_MOVES = {
  GraLadle(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1; if (S.i === undefined) { S.i = 0; S.st = 0; const [a, b] = Math.random() < 0.5 ? ['spoonA', 'spoonB'] : ['spoonB', 'spoonA']; S.L = ph === 1 ? [a, b] : ph === 2 ? [a, b, 'spoonC'] : [a, b, a, 'spoonC']; if (E.collides === false) down(E); voice(E, 'S_GraYell', 0.9, 1); }
    const t = T - S.st, n = S.L[S.i], c = n === 'spoonC', H = HIT[ph - 1] + (c ? 0.08 : 0), P = who(E, S.i);
    if (!S.mk) { const p = ahead(E, P, H - t, c ? 0.4 : S.i % 2 ? 0.5 : 0.1, 260); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); face(E, S.d); if (t > 0.07) { S.mk = true; S.sw = false; const l = len(to(E, P)), go = clamp(l - (c ? 230 : 320), 0, 340); S.go = go / (H - t); const at = E.pos.clone().addScaledVector(S.d, go); if (c) mark(E, at.addScaledVector(S.d, clamp(l - go, 130, 240)), 215, H - t, 1.15, 0, 41, null, RED); else mark(E, at, 430, H - t, 0.9, nextGid(), 34, { kind: 2, half: 0.92, yaw: yawOf(S.d), dir: n === 'spoonA' ? 1 : -1 }, RED); } } else face(E, S.d);
    if (S.mk && t < H - 0.03 && S.go > 30) stride(E, S.d, S.go); else E.stop(); E.act = { n, t: Math.max(0, t - (H - 0.42)) }; if (S.mk && !S.sw && t > H - 0.10) { S.sw = true; voice(E, 'S_LadleSwing', 1.2, c ? 0.85 : 0.95 + 0.1 * Math.random()); }
    if (t > H + (c ? 0.34 : 0.20)) { if (S.i < S.L.length - 1 && len(to(E, P)) < 1100) { S.i++; S.st = T; S.mk = false; } else C.done(); }
  },
  GraToss(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, n = 2 + ph, each = [0.66, 0.60, 0.60][ph - 1], t0 = 0.15; E.stop(); if (E.collides === false) down(E); if (S.i === undefined) S.i = 0; const P = who(E, S.i), k = Math.max(0, T - t0), i = Math.floor(k / each), q = (k - i * each) / each * 0.62; face(E, flat(to(E, P))); E.act = { n: 'tossP', t: T < t0 ? 0 : q, v: 0.62 / each };
    if (T >= t0 && S.i === i && q > 0.40 && i < n) { S.i++; const f = 0.88 + 0.08 * (i % 2), from = spot(E, 'hand'), one = (at, d) => { const p = ground(E, inside(E, at, 80)); mark(E, p, 200, f + d, 0.85, 0, 40, null, PURPLE); lob(E, from, p, f + d, 'BrewP', 27); spill(E, p, f + d + 0.02, [132, 132, 112][ph - 1], 0.34, [2.3, 2.6, 2.0][ph - 1], PURPLE); }, a = ahead(E, P, f, i % 2 ? 0.65 : 0.25, 420); one(a, 0); if (ph > 2 && i % 2) { const b = Math.random() * 6.283; one(a.clone().add(V3(Math.cos(b) * 600, 0, Math.sin(b) * 600)), 0.18); } voice(E, 'S_BottleThrow', 1, 0.92 + 0.16 * Math.random()); }
    if (i >= n) C.done();
  },
  // out of her apron, in a wide bow. Where a seed falls something comes up, and it does not wait until you have gone
  GraSow(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, n = ph > 2 ? 3 : 2, each = 0.86; E.stop(); if (E.collides === false) down(E); if (S.i === undefined) { S.i = 0; } const i = Math.min(n - 1, Math.floor(T / each)), t = T - i * each, P = who(E, i); face(E, flat(to(E, P))); E.act = { n: 'sow', t }; if (S.i === i && t > 0.36) {
      S.i++; voice(E, 'S_SeedThrow', 1.1, 0.95 + 0.1 * Math.random()); const a = ahead(E, P, 0.9, 0.5, 420), v = V3(a.x - E.pos.x, 0, a.z - E.pos.z), l = clamp(len(v), 380, 2300), h = Math.atan2(v.x, v.z), from = spot(E, 'hand'), m = 2 + ph; for (let k = -m; k <= m; k++) { const w = 330 / l, d = dirOf(h + k * w + (i % 2 ? w * 0.5 : 0)), at = E.pos.clone().addScaledVector(d, l + (k % 2 ? 170 : -60)), q = inside(E, at, 90); if (q.distanceTo(at) > 60) continue; const f = 0.86 + 0.05 * Math.abs(k), g = ground(E, q); mark(E, g, 150, f, 0.95, 0, 46, null, LIME); if (k % 2 === 0) lob(E, from, g, f - 0.18, 'Clod', 11); } }
    if (T > n * each + 0.1) C.done();
  },
  GraBelch(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, v = [1, 1.12, 1.25][ph - 1]; if (S.b === undefined) { if (drink(E, S, T, 'G', v)) { S.b = T; S.n = 0; } return; } const t = T - S.b, L = [1.9, 2.3, 2.7][ph - 1], w = [0.80, 1.0, 1.2][ph - 1], P = who(E, 0); E.stop(); const b = Math.atan2(to(E, P).x, to(E, P).z); if (S.h === undefined) S.h = b; else S.h += clamp(wrap(b - S.h), -w * dt, w * dt); face(E, dirOf(S.h), 3000); E.act = { n: 'burp', t, u: L };
    if (!S.y && t > 0.02) { S.y = true; voice(E, 'S_GraTummy', 1.1, 1); } if (!S.go && t > 0.34) { S.go = true; voice(E, 'S_GraBelch', 1.6, 1); }
    if (t > 0.05 && t < L - 0.35 && t > S.n * 0.2) { S.n++; mark(E, E.pos.clone(), 1080, 0.46, 0.30, 0, 45, { kind: 2, half: 0.27, yaw: yawOf(dirOf(S.h)), r0: 60 }, LIME); } if (t > L + 0.22) C.done();
  },
  GraBall(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (!S.m) { const two = ph > 2; if (!S.g1) { if (drink(E, S, T, 'Y', two ? 1.35 : 1.05)) { S.g1 = T; if (!two) { S.m = 'puff'; S.st = T; } } return; } if (drink(E, S, T - S.g1, 'R', 1.5)) { S.m = 'puff'; S.st = T; } else return; }
    const t = T - S.st, P = who(E, S.n || 0), HI = 620, f = facing(E), land = () => { down(E); E.pos.y = gy(E, E.pos.x, E.pos.z) + E.half; voice(E, 'S_GraBounce', 1.5, 0.94 + 0.12 * Math.random()); if (ph > 2) { const a0 = Math.random() * 6.283; for (let i = 0; i < 4; i++) jet(E, E.pos, dirOf(a0 + i * 1.5708), 760, 62, 0.60, 0.7, 0); } };
    if (S.m === 'puff') { if (!S.pf) { S.pf = true; voice(E, 'S_GraPuff', 1.3, 1); } carry(E, E.pos.x, E.pos.z, HI * clamp((t - 0.12) / 0.5, 0, 1) ** 1.5); face(E, flat(to(E, P))); E.act = { n: 'puff', t }; if (t > 0.62) { S.m = 'bob'; S.st = T; S.n = 0; } return; }
    if (S.m === 'bob') { const v = to(E, P), l = len(v), go = Math.min(l, 900 * dt), d = flat(v), p = inside(E, E.pos.clone().addScaledVector(d, go), 330); carry(E, p.x, p.z, HI + 24 * Math.sin(t * 9)); face(E, d); E.act = { n: 'bob', t }; if (t > 0.55 || (l < 60 && t > 0.2)) { S.m = 'fall'; S.st = T; mark(E, E.pos.clone(), 290, 0.64, 1.15, 0, 42, null, RED); voice(E, 'S_GraYell', 1, 1.15); } return; }
    if (S.m === 'fall') { const u = clamp((t - 0.34) / 0.30, 0, 1); carry(E, E.pos.x, E.pos.z, (HI + 40 * Math.sin(Math.min(1, t / 0.34) * Math.PI)) * (1 - u * u)); E.act = t < 0.32 ? { n: 'bob', t: 0.6 + t } : { n: 'fall', t: t - 0.32 }; if (u >= 1) { land(); S.m = 'up'; S.st = T; } return; }
    if (S.m === 'up') { E.act = { n: 'splat', t }; E.stop(); if (S.n >= 1 + ph) { if (t > 0.16) { S.m = 'air'; S.st = T; S.a = E.pos.clone(); S.w = Math.random() * 6.283; voice(E, 'S_GraWhizz', 1.5, 1); } return; } if (t > 0.10) { S.n++; S.T = [0.98, 0.92, 0.88][ph - 1]; const Q = who(E, S.n), a = ahead(E, Q, S.T, 0.5, 430), v = V3(a.x - E.pos.x, 0, a.z - E.pos.z), l = Math.min(len(v), 1500), q = inside(E, E.pos.clone().addScaledVector(flat(v), l), 330); S.a = E.pos.clone(); S.b = q; S.m = 'hop'; S.st = T; mark(E, q, 300, S.T, 1.1, 0, 42, null, RED); } return; }
    if (S.m === 'hop') { const u = clamp(t / S.T, 0, 1); face(E, flat(to(E, P))); carry(E, S.a.x + (S.b.x - S.a.x) * u, S.a.z + (S.b.z - S.a.z) * u, 4 * u * (1 - u) * 560); E.act = { n: 'bounce', t, u: S.T }; if (u >= 1) { land(); S.m = 'up'; S.st = T; } return; }
    // all the air at once: round and round over your head, and down where nobody is
    const u = clamp(t / 1.05, 0, 1), r = 460 * Math.sin(Math.PI * u), a = S.w + t * 9, p = inside(E, S.a.clone().add(V3(Math.sin(a) * r + (Math.sin(t * 17)) * 60 * (1 - u), 0, Math.cos(a) * r)), 260); face(E, V3(Math.cos(a), 0, -Math.sin(a)), 3000); void f; carry(E, p.x, p.z, 520 * Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 - 0.25 * Math.abs(Math.sin(t * 14)))); E.act = { n: 'whizz', t }; if (u >= 1) { down(E); G.fx.dust(E.feet(), SOIL, 200); voice(E, 'S_GraLand', 1.1, 1); E.ballAt = G.time + 9; E.bossTimer = Math.min(E.bossTimer, 0.35); C.done(); }
  },
  GraCall(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E); E.stop(); if (E.collides === false) down(E); face(E, flat(to(E, foe(E)))); E.act = { n: 'call', t: T }; if (S.k === undefined) { S.k = 0; S.i = 0; } if (S.k < 3 && T > 0.21 + S.k * 0.34) { S.k++; voice(E, 'S_GraKnock', 1.4, 0.92 + 0.06 * S.k); G.fx.dust(spot(E, 'bowl').setY(E.feet().y + 10), SOIL, 90); if (S.k === 1) voice(E, 'S_GraYell', 1.3, 0.9); }
    const n = 2 + ph; if (S.i < n && T > 0.95 + S.i * 0.16) { const i = S.i++, P = who(E, i); if (R && R.hopIn) R.hopIn(P.pos, ph > 1 && i === 0); else { const g = ground(E, E.pos.clone().add(V3(rnd(-400, 400), 0, rnd(-400, 400)))); g.y += 90; G.spawnEnemy(E.boss.minion, g, false, -1, 1, 0.8, 0, false); } } if (T > 1.75) { E.callAt = G.time + 24; C.done(); }
  },
  GraStilts(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (!S.m) { const two = ph > 2; if (!S.g1) { if (drink(E, S, T, 'B', two ? 1.35 : 1.1)) { S.g1 = T; if (!two) { S.m = 'up'; S.st = T; } } return; } if (drink(E, S, T - S.g1, 'G', 1.5)) { S.m = 'up'; S.st = T; } else return; } const t = T - S.st;
    if (S.m === 'up') { E.stop(); if (!S.y) { S.y = true; voice(E, 'S_GraLegs', 1.4, 1); } face(E, flat(to(E, who(E, 0)))); E.act = { n: 'stilt', t }; if (t > 0.45) { S.m = 'go'; S.st = T; S.i = -1; const d = facing(E), s = E.bodyScale * 17, l = left(d); S.ft = [E.pos.clone().addScaledVector(l, s), E.pos.clone().addScaledVector(l, -s)]; S.c = E.pos.clone(); S.sd = Math.random() < 0.5 ? 1 : 0; } return; }
    if (S.m === 'go') {
      const each = [0.7, 0.66, 0.60][ph - 1], n = 4 + ph, i = Math.floor(t / each), P = who(E, i); if (i >= n) { S.m = 'dn'; S.st = T; voice(E, 'S_GraShort', 1.2, 1); return; }
      if (S.i !== i) { S.i = i; S.sd = 1 - S.sd; S.c0 = E.pos.clone(); const q = S.ft[1 - S.sd], p = ahead(E, P, each, 0.5, 400), v = V3(p.x - q.x, 0, p.z - q.z), l = clamp(len(v), 120, 860), at = inside(E, q.clone().addScaledVector(flat(v), l), 130); S.ft[S.sd] = at; S.c = V3((at.x + q.x) / 2, 0, (at.z + q.z) / 2); mark(E, at, 190, each - 0.04, 1.1, 0, 44, null, RED); if (ph > 2) spill(E, ground(E, at), each, 128, 0.34, 1.9, LIME); voice(E, 'S_GraCreak', 0.7, 0.9 + 0.2 * Math.random()); }
      const u = clamp((t - i * each) / (each - 0.04), 0, 1), e = u * u * (3 - 2 * u); carry(E, S.c0.x + (S.c.x - S.c0.x) * e, S.c0.z + (S.c.z - S.c0.z) * e); face(E, flat(to(E, P))); E.act = { n: S.sd ? 'stepR' : 'stepL', t: t - i * each }; return;
    }
    E.act = { n: 'short', t }; E.stop(); if (t > 0.34) { down(E); E.legsAt = G.time + 9; C.done(); }
  },
  GraHic(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, n = 3 + ph; if (S.b === undefined) { if (drink(E, S, T, 'R', 1.15)) { S.b = T; S.i = 0; S.st = T; } return; } const t = T - S.st, H = [0.6, 0.56, 0.50][ph - 1], P = who(E, S.i); E.stop();
    if (!S.mk) { const p = ahead(E, P, H - t, 0.35, 260); S.d = flat(V3(p.x - E.pos.x, 0, p.z - E.pos.z)); face(E, S.d, 3000); if (t > 0.08) { S.mk = true; jet(E, E.pos, S.d, 1450, 92, H - t, 0.95, 0); if (ph > 2) for (const e of [-1, 1]) { const a = Math.atan2(S.d.x, S.d.z) + e * 0.42; jet(E, E.pos, dirOf(a), 1250, 70, H - t + 0.05, 0.7, 0); } } } else face(E, S.d, 3000);
    E.act = { n: 'hic', t: Math.max(0, t - (H - 0.40)) }; if (!S.y && t > H - 0.05) { S.y = true; voice(E, 'S_GraHic', 1.5, 0.92 + 0.16 * Math.random()); } if (t > H + 0.14) { if (++S.i >= n) C.done(); else { S.st = T; S.mk = S.y = false; } }
  },
};
export function grannyPick(E, dist, ph, kids, add) {
  const T = E.game.time, d = len(to(E, foe(E))), close = d < 520, far = d > 1300; void dist; add('GraLadle', close ? 4.4 : d < 760 ? 1.8 : 0); add('GraToss', close ? 1 : far ? 2.8 : 2.6); add('GraSow', close ? 1 : 2); add('GraBelch', close ? 1.8 : far ? 0.5 : 2.6); if (!(E.ballAt > T)) add('GraBall', E.ballAt ? 2.6 : 4); if (!(E.callAt > T) && kids < 5) add('GraCall', E.callAt ? 2 : 1); if (ph > 1) { if (!(E.legsAt > T)) add('GraStilts', E.legsAt ? 2.6 : 5); add('GraHic', close ? 1.6 : 2.6); }
}
// what of a hit she feels. Her head most; round as a ball she is mostly air
export function grannyHit(E, dmg, dir, role) { void dir; if (role === 'Head' || role === 'Hat') { E.hitMark = 'crit'; return dmg * 1.4; } return dmg; }
// every machine, every frame
export function grannyTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, a = E.act, n = a ? a.n : '', R = rule(E); if (!B || !B.feet) return; if (!Q.marks) Q.marks = () => { const L = G.hazards.list; for (let i = L.length - 1; i >= 0; i--) if (L[i].kind === 'Marker' && L[i].look === 44 && L[i].age < 0.2) return L[i]; return null; };
  if (!E.remote) { if (E.phaseT > 0 && E.collides === false) down(E); if (E.spills) { for (const q of E.spills) { q.t -= dt; if (q.t <= 0) { const H = G.hazards.fire(q.at, E.attackDamage * q.k, q.r, q.life, q.col); if (H) H.label = E.boss.name; } } E.spills = E.spills.filter((q) => q.t > 0); } }
  // in over the maize
  if (n === 'enter') { const p = R && R.perch ? R.perch(E) : null, t = a.t, f = E.feet(); if (p) { const u = clamp(t / 1.75, 0, 1), e = u * (2 - u), w = clamp((t - 1.75) / 0.75, 0, 1), r = 330 * Math.sin(Math.PI * w), g = t * 9; Q.shift.set((p.x - f.x) * (1 - e) + Math.sin(g) * r, t < 1.75 ? (p.y - f.y) * (1 - e) + 560 * e + 40 * Math.sin(t * 5) : 560 * (1 - w) + 240 * Math.sin(Math.PI * w), (p.z - f.z) * (1 - e) + Math.cos(g) * r); } else Q.shift.set(0, 0, 0); for (const [x, s, v] of [[0.05, 'S_GraYell', 1.4], [1.75, 'S_GraWhizz', 1.5], [2.5, 'S_GraLand', 1.4], [2.8, 'S_GraWho', 1.4]]) if (t > x && !(E.entD >= x)) { E.entD = x; G.audio.playAt(s, E.pos, v, 1); if (x === 2.5) { G.shakeAt(E.pos, 700); G.fx.dust(E.feet(), SOIL, 420); } } } else if (Q.shift.lengthSq() > 0) Q.shift.set(0, 0, 0);
  // her shoes, when she walks
  const g = Q.g; if (g) for (const [, x, y, z, k] of g.steps.splice(0)) if (k < 1.2) G.audio.playAt('S_GraStep', V3(x, y + 8, z), 0.45 * k, 0.94 + 0.12 * Math.random());
  // the gas
  if (n === 'burp' && a.t > 0.34 && a.t < (a.u || 1.9)) { E.gsT = (E.gsT || 0) + dt; const m = Q.spot('mouth'), f = facing(E); while (E.gsT > 0.013) { E.gsT -= 0.013; const w = rnd(-0.24, 0.24), d = V3(f.x * Math.cos(w) - f.z * Math.sin(w), 0, f.z * Math.cos(w) + f.x * Math.sin(w)), v = rnd(1500, 2700), y = rnd(0.10, 0.24); G.fx.add({ pos: m.clone().addScaledVector(d, 20), vel: V3(d.x * v, -v * y, d.z * v), drag: 2.0, life: rnd(0.6, 0.95), size0: rnd(40, 70), size1: rnd(240, 390), c0: [0.60, 0.92, 0.22, 0.62], c1: [0.42, 0.70, 0.16, 0], fadeOut: 0.5, tex: 'FX_Puff', mist: true }); } }
  if (n === 'whizz' || (n === 'enter' && a.t > 1.75 && a.t < 2.5)) { E.gsT = (E.gsT || 0) + dt; const m = Q.spot('mouth'), f = facing(E); while (E.gsT > 0.02) { E.gsT -= 0.02; G.fx.add({ pos: m.clone(), vel: V3(-f.x * 300 + rnd(-90, 90), rnd(-160, 60), -f.z * 300 + rnd(-90, 90)), drag: 1.5, life: rnd(0.35, 0.6), size0: rnd(26, 44), size1: rnd(90, 150), c0: [1, 0.98, 0.90, 0.6], c1: [1, 1, 0.96, 0], tex: 'FX_Puff', mist: true }); } }
  // hic: a tongue of fire, as far as the lane goes
  if (n === 'hic') { if (a.t >= 0.39 && !(E.hcD)) { E.hcD = true; const m = Q.spot('mouth'), f = facing(E), fan = (E.phase || 1) > 2 ? [0, -0.42, 0.42] : [0]; for (const w of fan) { const d = V3(f.x * Math.cos(w) - f.z * Math.sin(w), 0, f.z * Math.cos(w) + f.x * Math.sin(w)); tongue(G, m, d, w ? 1200 : 1400); } G.fx.flash(m.clone().addScaledVector(f, 60), [1, 0.62, 0.24], 420, 0.16, true); } else if (a.t < 0.3) E.hcD = false; } else E.hcD = false;
  if ((n === 'fall' || n === 'bounce') && (E.wnT = (E.wnT || 0) - dt) <= 0 && a.t > 0.3) { E.wnT = 0.03; const p = E.pos.clone(); G.fx.add({ pos: p.add(V3(rnd(-200, 200), rnd(60, 260), rnd(-200, 200))), vel: V3(0, 500, 0), drag: 1, life: 0.24, size0: 16, size1: 5, c0: [1, 1, 0.92, 0.55], c1: [1, 1, 0.92, 0], tex: 'FX_Disc' }); }
  E.wasN = n;
}
function tongue(G, m, d, L) { const n = 26; for (let i = 0; i < n; i++) { const u = i / n, v = L * (1.6 + 2.6 * u); G.fx.add({ pos: m.clone().addScaledVector(d, 30 + 60 * u), vel: V3(d.x * v + rnd(-90, 90), -210 * (1 - u) + rnd(-60, 60), d.z * v + rnd(-90, 90)), drag: 3.2, life: rnd(0.34, 0.6), size0: rnd(50, 90), size1: rnd(130, 210), c0: [1, 0.80, 0.32, 1], c1: [0.95, 0.26, 0.05, 0], tex: i % 3 ? 'FX_Flame' : 'FX_Puff', glow: 1 }); } }
// ================================================================ how it looks where it lands. 40 a bottle; 41 the ladle from above; 42 all of her; 43 fire along a lane; 44 a foot; 45 gas (seen coming out of her); 46 what she has sown
const dirt = (G, p, n, v, s = 1) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-0.2, 0.2); G.fx.add({ pos: p.clone().add(V3(Math.cos(a) * 50 * s, 12, Math.sin(a) * 50 * s)), vel: V3(Math.cos(a) * v, v * rnd(0.7, 1.5), Math.sin(a) * v), gravity: 1500, life: 0.6, size0: 15 * s, size1: 8, c0: [0.44, 0.29, 0.18, 1], c1: [0.32, 0.20, 0.12, 0], tex: 'FX_Puff', mist: true }); } };
LOOKS[40] = { hit(G, H) { const p = H.pos.clone().add(V3(0, 30, 0)); G.audio.playAt('S_BottleBreak', H.pos, 1.2, 0.92 + 0.16 * Math.random()); for (let i = 0; i < 12; i++) { const a = rnd(0, 6.283), v = rnd(180, 520); G.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * v, rnd(220, 560), Math.sin(a) * v), gravity: 1500, life: rnd(0.4, 0.7), size0: rnd(26, 52), size1: 12, c0: i % 3 ? [0.78, 0.36, 0.96, 1] : [0.94, 0.78, 1, 1], c1: [0.55, 0.18, 0.74, 0], tex: i % 3 ? 'FX_Drop' : 'FX_Shard' }); } G.fx.flash(p, [0.76, 0.34, 1], H.radius * 1.5, 0.14); G.fx.add({ pos: p.clone(), vel: V3(0, 60, 0), life: 0.45, size0: H.radius * 0.9, size1: H.radius * 1.7, c0: [0.74, 0.40, 0.92, 0.5], c1: [0.6, 0.26, 0.8, 0], tex: 'FX_Puff', mist: true }); } };
LOOKS[41] = { hit(G, H) { G.audio.playAt('S_LadleHit', H.pos, 1.3, 1); G.fx.dust(H.pos.clone().add(V3(0, 14, 0)), SOIL, H.radius * 1.3); dirt(G, H.pos, 10, 300); } };
LOOKS[42] = { hit(G, H) { G.fx.dust(H.pos.clone().add(V3(0, 16, 0)), SOIL, H.radius * 1.6); dirt(G, H.pos, 16, 420, 1.6); G.shakeAt(H.pos, 520); } };
LOOKS[43] = { hit(G, H) { const q = H.sh, y = q ? q.yaw : 0, n = Math.round(H.radius / 90); for (let i = 0; i < n; i++) { const u = (i / Math.max(1, n - 1) * 2 - 1) * H.radius * 0.92; G.fx.add({ pos: H.pos.clone().add(V3(Math.cos(y) * u, 14, Math.sin(y) * u)), vel: V3(rnd(-30, 30), rnd(120, 260), rnd(-30, 30)), life: rnd(0.4, 0.75), size0: rnd(90, 130), size1: 40, c0: [1, 0.76, 0.30, 1], c1: [0.95, 0.24, 0.05, 0], tex: 'FX_Flame', glow: 1 }); } G.audio.playAt('S_GraFire', H.pos, 0.9, 0.94 + 0.12 * Math.random()); } };
LOOKS[44] = { hit(G, H) { G.audio.playAt('S_StiltStep', H.pos, 1.3, 0.94 + 0.12 * Math.random()); G.fx.dust(H.pos.clone().add(V3(0, 14, 0)), SOIL, H.radius * 1.2); dirt(G, H.pos, 9, 300); G.shakeAt(H.pos, 260); } };
LOOKS[45] = { hit() {}, top: 330 };
// up it comes: a carrot, a radish or a leek, with a shower of earth; it stands there, and then the ground takes it back
const CROP = [], MATS = {};
const crop = (i) => { const [k, b] = i % 3 === 0 ? PG.carrot(i) : i % 3 === 1 ? PG.radish(i) : PG.leek(i), g = PRIM.GEOS[shapeId(k, b)]; const l = geoLook(g, true), q = JSON.stringify(l); return new THREE.Mesh(g, MATS[q] || (MATS[q] = toonMaterial({ vcol: true, double: true, ...l }))); };
LOOKS[46] = { hit(G, H) { const i = Math.abs(Math.round(H.pos.x * 0.7 + H.pos.z * 1.3)) % 97, m = crop(i); m.position.copy(H.pos); m.rotation.set(rnd(-0.16, 0.16), Math.random() * 6.28, rnd(-0.16, 0.16)); m.scale.setScalar(0.01); G.scene.add(m); CROP.push({ m, t: 0, y: H.pos.y, s: (i % 3 === 2 ? 0.62 : 0.9) * rnd(0.92, 1.1), L: rnd(2.4, 3.2) }); G.audio.playAt('S_CropUp', H.pos, 1.0, 0.86 + 0.28 * Math.random()); dirt(G, H.pos, 9, 330); G.fx.dust(H.pos.clone().add(V3(0, 10, 0)), SOIL, H.radius); } };
TICKS.push({ tick(G, dt) { for (let i = CROP.length - 1; i >= 0; i--) { const q = CROP[i]; q.t += dt; const u = clamp(q.t / 0.13, 0, 1), e = u < 1 ? u * (2 - u) * 1.16 : 1 + 0.16 * Math.exp(-(q.t - 0.13) * 11) * Math.cos((q.t - 0.13) * 34), w = clamp((q.t - q.L) / 0.5, 0, 1); q.m.scale.set(q.s * (0.8 + 0.2 * e), q.s * e, q.s * (0.8 + 0.2 * e)); q.m.position.y = q.y - 620 * q.s * w * w; if (w >= 1) { q.m.removeFromParent(); CROP.splice(i, 1); } } }, clear() { for (const q of CROP.splice(0)) q.m.removeFromParent(); } });
