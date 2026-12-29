// (NOTES 503) Old Mouldwarp's fight (his body is boss_mole.js), at the First King's feet, and nobody in it but him and you.
//   With his own hands: the spade flat down ahead of him; the claws, if you stand too near; the sack once round at arm's length, and things fly out of it;
//   a coffin kicked along the floor; his lantern brought down over his head like a whip, and what it leaves burning; earth and old bones thrown at you.
//   With what he knows: he digs graves under you, and he goes down one and comes up by another (its light shows which).
//   With what he took: thorns in a row, lightning, seven swords. Each goes with its crown. At two thirds the top one falls off him, at one third the
//   next, and whoever picks it up has it for a while (crowns.js). What is left to him he does faster, and one thing straight after another.
// His nose is the soft part of him, from first to last.
import * as THREE from 'three';
import { frandRange } from './data.js';
import { V3, clamp, lerp, flat, ground, facing, near, blow, nextGid, stride, AMBER } from './bosskit.js';
import { ST, CROWN } from './crowns.js';

const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isMole ? E.puppet.actor : null), aim = (E, d, r = 2600) => { E.aimAt = E.pos.clone().addScaledVector(d, r); };
const who = (E, S) => { const L = near(E); return L[(S.n || 0) % Math.max(1, L.length)] || E.game.player; }, to = (E, P, k = 0) => { const v = P.vel || V3(); return V3(P.pos.x + v.x * k - E.pos.x, 0, P.pos.z + v.z * k - E.pos.z); }, rot = (d, a) => { const c = Math.cos(a), s = Math.sin(a); return V3(d.x * c + d.z * s, 0, d.z * c - d.x * s); };
const EARTHC = [0.36, 0.27, 0.19], BONE = [0.86, 0.8, 0.66], GOLD = [1, 0.78, 0.3], GHOST = [0.35, 0.62, 1], UP = V3(0, 1, 0), S3 = 3;
// is a place on the floor he fights on, clear of the king in the middle and of the wall
const inPit = (E, p, m = 0) => { const R = rule(E); if (!R || !R.pit) return true; const o = R.pit(), l = Math.hypot(p.x - o.x, p.z - o.z); return l > o.r0 + m && l < o.r1 - m; };
const pitted = (E, p, m = 0) => { const R = rule(E); if (!R || !R.pit) return p; const o = R.pit(), dx = p.x - o.x, dz = p.z - o.z, l = Math.hypot(dx, dz) || 1, q = clamp(l, o.r0 + m, o.r1 - m); return V3(o.x + dx / l * q, p.y, o.z + dz / l * q); };
// how far along d there is floor
const runOut = (E, p, d, far) => { let l = 0; while (l < far) { const q = p.clone().addScaledVector(d, l + 120); if (!inPit(E, q, 60)) break; l += 120; } return l; };
const lob = (E, from, at, fl, kind, col, r = 30) => { const v = at.clone().sub(from).divideScalar(fl); v.y = ((at.y - from.y) + 0.5 * 980 * 1.6 * fl * fl) / fl; E.game.projectiles.spawn({ hostile: true, pos: from.clone(), vel: v, gravity: 1.6, damage: 0, splash: 0, life: fl + 0.04, kind, color: col, radius: r }); };
// which of the crowns he still has on
const has = (E, i) => { const R = rule(E), c = R && R.cr && R.cr.C[i]; return c ? c.st === ST.mole : (E.phase || 1) <= [3, 2, 1][i]; };

export const MOLE_MOVES = {
  // the spade. He goes in with it; and later on he goes after you with it
  MolSpade(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.act = { n: 'spade', t }; if (t < 0.42) { S.d = flat(to(E, who(E, {}), 0.3)); aim(E, S.d); } if (t < 0.98 && t > 0.3) { const l = Math.hypot(to(E, who(E, {})).x, to(E, who(E, {})).z); stride(E, S.d, l > 620 && inPit(E, E.pos.clone().addScaledVector(S.d, 300), 60) ? Math.min(760, l * 0.8) : 120); } else E.stop();
    if (!S.mk && t > 0.42) { S.mk = true; const g = nextGid(), step = 300; [430, 720, 1000].forEach((r, i) => blow(E, E.pos.clone().addScaledVector(S.d, r + step * 0.6), 205 - i * 12, 1.0 - t, 1.2, AMBER, g)); G.audio.playAt('S_SwingBig', E.pos, 1, 0.7); }
    if (!S.hit && t > 1.0) { S.hit = true; const Q = actor(E), p = Q ? ground(E, Q.at('bladeMid', 0, 0, 0, E.puppet.rootMatrix())) : E.pos.clone().addScaledVector(S.d, 700); G.audio.playAt('S_SpadeHit', p, 1.4, 0.95 + 0.1 * Math.random()); G.shakeAt(p, 900); G.fx.dust(p, [0.6, 0.6, 0.56], 380); }
    if (S.n < ph - 1 && t > 1.36) { S.n++; S.st = T; S.mk = S.hit = false; return; } if (t > 1.95) C.done();
  },
  // two swipes of the claws, one from either side
  MolRake(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, A1 = 0.6, A2 = 1.14; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.act = { n: 'rake', t: t < A1 ? t * 0.52 / A1 : t < A2 ? 0.52 + (t - A1) * 0.36 / (A2 - A1) : 0.88 + t - A2, v: t < A1 ? 0.52 / A1 : t < A2 ? 0.36 / (A2 - A1) : 1 }; if (t < 0.04 || !S.d) { S.d = flat(to(E, who(E, {}), 0.4)); aim(E, S.d); } if (t > 0.25 && t < 1.1 && Math.hypot(C.To.x, C.To.z) > 350) stride(E, S.d, 380); else E.stop();
    // (NOTES 555) the second swipe is aimed when the first has gone by, and he turns into it; they were both laid down at once, and the second fell where nobody was. (NOTES 559) Each is seen 0.55 s before it lands,
    // and the second only when the first is over: with 0.42 s, and the marks of both on the floor at once, nobody who goes by the marks got out of either
    for (const [j, e, w, at] of [[0, -1, 0.02, A1], [1, 1, 0.61, A2]]) if ((S.mk || 0) === j && t > w) { S.mk = j + 1; const f = (S.d = flat(to(E, who(E, {}), 0.4))), g = nextGid(); aim(E, f); for (let i = 0; i < 3; i++) blow(E, E.pos.clone().addScaledVector(f, 380 * Math.max(0, at - Math.max(t, 0.25) - 0.03)).addScaledVector(rot(f, e * (0.12 + 0.34 * i)), 380 + 20 * i), 190, at - t, 0.85, AMBER, g); }
    for (const [i, at] of [[1, A1 - 0.02], [2, A2 - 0.02]]) if ((S.k || 0) < i && t > at) { S.k = i; G.audio.playAt('S_SwingBig', E.pos, 1, 1.1 + 0.1 * i); G.audio.playAt('S_Blade', E.pos, 0.8, 0.7); G.shakeAt(E.pos, 360); } if (ph > 2 && S.n < 1 && t > 1.3) { S.n++; S.st = T; S.mk = 0; S.k = 0; return; } if (t > 1.53) C.done();
  },
  // the sack, once round, and what is in it goes everywhere
  MolSack(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.act = { n: 'sack', t: T }; if (T < 0.6) { S.d = flat(to(E, who(E, {}), 0.3)); aim(E, S.d); } if (T > 0.35 && T < 0.95) stride(E, S.d, 430); else E.stop();
    if (!S.mk && T > 0.3) { S.mk = true; S.H = blow(E, E.pos.clone().addScaledVector(S.d, 210), 600, 1.18 - T, 1.15, AMBER); } if (!S.go && T > 0.92) { S.go = true; G.audio.playAt('S_SackSwing', E.pos, 1.4, 1); }
    const n = 7 + 3 * ph; S.k = S.k || 0; while (S.k < n && T > 1.0 + 0.42 * S.k / n) { const a = Math.atan2(S.d.x, S.d.z) + S.k / n * Math.PI * 2 + (ph > 1 ? 0.2 * (S.k % 2) : 0), d = V3(Math.sin(a), 0, Math.cos(a)); S.k++; G.projectiles.spawn({ hostile: true, pos: E.pos.clone().addScaledVector(d, 330).setY(ground(E, E.pos).y + 118), vel: d.multiplyScalar(820 + 90 * ph), gravity: 0, damage: E.attackDamage * 0.42, splash: 0, life: 3.2, kind: 'Loot', color: GOLD, radius: 26 }); if (S.k % 3 === 0) G.audio.playAt('S_Coins', E.pos, 0.6, 1 + 0.2 * Math.random()); }
    if (T > 2.15) C.done();
  },
  // a coffin, stood on end and kicked; more of them later, one after another
  MolCoffin(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E); if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.stop(); E.act = { n: 'coffin', t }; if (t < 0.6) { S.d = flat(to(E, who(E, S), 0.55)); aim(E, S.d); }
    if (!S.mk && t > 0.6) { S.mk = true; const V = 1750, g = nextGid(), fan = ph > 2 ? [-0.34, 0, 0.34] : [0]; S.L = fan.map((a) => { const d = rot(S.d, a), L = Math.min(3400, runOut(E, E.pos, d, 3600)); for (let r = 520; r < L + 60; r += 275) blow(E, E.pos.clone().addScaledVector(d, r), 168, 1.05 + (r - 300) / V - t, 1.1, AMBER, g); return [d, L]; }); if (R && R.cue) R.cue('cofup', [E.id, S.L.length]); G.audio.playAt('S_LidOff', E.pos, 0.9, 1.5); }
    if (!S.go && t > 1.05) { S.go = true; G.audio.playAt('S_CoffinKick', E.pos, 1.4, 0.95 + 0.1 * Math.random()); G.shakeAt(E.pos, 600); if (R && R.cue) for (const [d, L] of S.L) R.cue('cof', [Math.round(E.pos.x - R.A.c[0]), Math.round(E.pos.z - R.A.c[1]), Math.round(d.x * 1000), Math.round(d.z * 1000), Math.round(L)]); }
    if (S.n < ph - 1 && ph < 3 && t > 1.45) { S.n++; S.st = T; S.mk = S.go = false; return; } if (t > 1.85) C.done();
  },
  // his lantern on the end of his tail, over his head and down; corpse-light runs on from where it struck
  MolLamp(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.act = { n: 'lamp', t }; if (t < 0.5) { S.d = flat(to(E, who(E, S), 0.4)); aim(E, S.d); } const l = Math.hypot(to(E, who(E, S)).x, to(E, who(E, S)).z); if (t > 0.2 && t < 0.9 && l > 700 && inPit(E, E.pos.clone().addScaledVector(S.d, 260), 60)) stride(E, S.d, Math.min(620, l - 650)); else E.stop();
    if (!S.mk && t > 0.5) { S.mk = true; S.p = E.pos.clone().addScaledVector(S.d, 760); blow(E, S.p, 255, 0.95 - t, 1.15, GHOST, 0, 16); }
    if (!S.hit && t > 0.95) { S.hit = true; const p = ground(E, S.p); G.audio.playAt('S_LampLash', p, 1.4, 0.95 + 0.1 * Math.random()); G.shakeAt(p, 700); G.fx.flash(p.clone().add(V3(0, 80, 0)), GHOST, 700, 0.3, true); S.i = 0; }
    if (S.hit) { const n = 2 + ph; while (S.i < n && t > 1.0 + 0.09 * S.i) { for (const a of ph > 1 ? [-0.42, 0.42] : [0]) { const q = S.p.clone().addScaledVector(rot(S.d, a), 210 + 225 * S.i); if (inPit(E, q, 20)) { const H = G.hazards.fire(ground(E, q), E.attackDamage * 0.34, 118, 3.2 + 0.5 * ph, [0.24, 0.52, 1]); if (H) H.label = E.boss.name; } } S.i++; } }
    if (ph > 2 && S.n < 1 && t > 1.4) { S.n++; S.st = T; S.mk = S.hit = false; return; } if (t > 1.75) C.done();
  },
  // earth, stones and somebody's bones, over his head at you
  MolFling(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.stop(); E.act = { n: 'fling', t }; if (t < 0.6) aim(E, flat(to(E, who(E, S), 0.5)));
    if (!S.go && t > 0.78) { S.go = true; const Q = actor(E), from = Q ? Q.at('blade', 0, 0, 0, E.puppet.rootMatrix()).clone() : E.pos.clone().add(V3(0, 420, 0)); G.audio.playAt('S_SwingBig', E.pos, 1.1, 0.9); G.audio.playAt('S_MoleDig', E.pos, 0.6, 1.6); let i = 0; for (const P of near(E)) { const v = P.vel || V3(), n = i ? 3 : 4 + ph; for (let j = 0; j < n; j++, i++) { const a = Math.random() * 6.283, r = j ? 170 + 330 * Math.sqrt(Math.random()) : 0, fl = 0.85 + 0.075 * j, at = ground(E, pitted(E, V3(P.pos.x + v.x * 0.75 + Math.cos(a) * r, 0, P.pos.z + v.z * 0.75 + Math.sin(a) * r), 40)); lob(E, from, at, fl, j % 3 === 1 ? 'Bone' : 'Clod', j % 3 === 1 ? BONE : EARTHC, 34); blow(E, at, 155, fl, 0.8, AMBER); } } }
    if (S.n < ph - 1 && t > 1.25) { S.n++; S.st = T; S.go = false; return; } if (t > 1.7) C.done();
  },
  // graves: one under you, and a few more for later
  MolGrave(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); E.act = { n: 'grave', t: T }; if (T < 0.4 || T > 0.95) aim(E, flat(to(E, who(E, S))));
    if (!S.go && T > 0.55) { S.go = true; G.audio.playAt('S_SpadeHit', E.pos, 1.2, 0.85); G.shakeAt(E.pos, 700); const L = [], R = rule(E), old = R && R.graves ? R.graves.open() : []; for (const P of near(E)) { const v = P.vel || V3(); L.push(pitted(E, V3(P.pos.x + v.x * 0.45, 0, P.pos.z + v.z * 0.45), 200)); } const P0 = who(E, S).pos; for (let k = 0; k < 40 && L.length < 3 + ph; k++) { const a = Math.random() * 6.283, r = frandRange(520, 1500), p = V3(P0.x + Math.cos(a) * r, 0, P0.z + Math.sin(a) * r); if (inPit(E, p, 220) && L.every((q) => q.distanceTo(p) > 560) && old.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > 520) && Math.hypot(E.pos.x - p.x, E.pos.z - p.z) > 460) L.push(p); } L.forEach((p, i) => blow(E, p, 235, 0.95 + 0.06 * i, i ? 0.9 : 1.05, AMBER, 0, 14)); }
    if (!S.fl && T > 0.95) { S.fl = true; const p = E.pos.clone().addScaledVector(facing(E), -260); G.fx.dust(p.clone().add(V3(0, 200, 0)), EARTHC, 320); const R = rule(E); if (R && R.chips) R.chips(p.clone().add(V3(0, 260, 0)), 16, [EARTHC, [0.28, 0.21, 0.15], [0.44, 0.34, 0.24]], 900, 60); } if (T > 1.85) C.done();
  },
  // down, and up somewhere else: out of an open grave by you if there is one. Its light goes blue first
  MolDive(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E); E.stop(); if (S.st === undefined) { S.st = 0; S.n = 0; S.z0 = E.pos.y; } const t = T - S.st, fl = ground(E, E.pos).y + E.half, sink = (k) => { E.collides = false; E.airUp = true; E.grounded = false; E.vel.set(0, 0, 0); E.pos.y = fl - k * 1000; };
    if (t < 0.55) { E.act = { n: 'grave', t: t }; } else if (t < 1.35) { const u = (t - 0.55) / 0.8; E.act = { n: 'grave', t: 0.55 }; E.drill = u * u * 13; sink(Math.max(0, u - 0.16) ** 1.7); if (!S.a) { S.a = true; if (R && R.cue) R.cue('dig', [Math.round(E.pos.x - R.A.c[0]), Math.round(E.pos.z - R.A.c[1]), 0]); } }
    else if (t < 2.45) { sink(1); if (!S.at) { const P = who(E, S), v = P.vel || V3(), q = V3(P.pos.x + v.x * 0.5, 0, P.pos.z + v.z * 0.5), L = (R && R.graves ? R.graves.open() : []).filter((o) => Math.hypot(o.x - q.x, o.z - q.z) < 1500 && Math.hypot(o.x - E.pos.x, o.z - E.pos.z) > 500).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z)); S.at = L.length ? V3(L[0].x, 0, L[0].z) : pitted(E, q, 330); S.at.y = ground(E, S.at).y; blow(E, S.at, 360, 2.45 - t, 1.25, GHOST, 0, 15); if (R && R.cue) R.cue('glow', [Math.round(S.at.x - R.A.c[0]), Math.round(S.at.z - R.A.c[1])]); } if (t > 1.7) { E.pos.x = S.at.x; E.pos.z = S.at.z; } }
    else { const u = clamp((t - 2.45) / 0.34, 0, 1), y = ground(E, S.at).y + E.half; E.drill = 0; E.pos.set(S.at.x, y - 900 * (1 - u) ** 2 + 90 * Math.sin(Math.PI * u), S.at.z); E.vel.set(0, 0, 0); E.act = { n: 'rise', t: t - 2.45 }; aim(E, flat(to(E, who(E, S)))); if (!S.out) { S.out = true; if (R && R.cue) R.cue('dig', [Math.round(S.at.x - R.A.c[0]), Math.round(S.at.z - R.A.c[1]), 1]); if (E.puppet) E.puppet.yaw3 = Math.atan2(to(E, who(E, S)).x, to(E, who(E, S)).z); } if (u >= 1) { E.collides = true; E.airUp = false; E.pos.y = y; } if (t > 2.9) { if (ph > 2 && S.n < 1) { S.n++; S.st = T; S.a = S.at = S.out = null; return; } E.ownNext = Math.random() < 0.5 ? 'MolRake' : ph > 1 && Math.random() < 0.5 ? 'MolSack' : 'MolSpade'; E.bossTimer = Math.min(E.bossTimer, 0.12); C.done(); } }
  },
  // he smells where you are; and one of the crowns he has on does the rest
  MolCrown(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); E.act = { n: 'sniff', t: Math.min(T, 1.45) }; if (S.k === undefined) { const L = [0, 1, 2].filter((i) => has(E, i)), M = L.filter((i) => i !== E.lastCrown); S.k = (M.length ? M : L)[Math.floor(Math.random() * Math.max(1, (M.length ? M : L).length))] ?? 0; E.lastCrown = S.k; S.gid = nextGid(); } const P = who(E, S), D = CROWN[S.k], look = 11 + S.k; aim(E, flat(to(E, P)));
    if (!S.a && T > 0.55) { S.a = true; const Q = actor(E), p = Q ? Q.at('crown', 0, 26, 0, E.puppet.rootMatrix()) : E.pos; G.fx.flash(p, D.col, 420, 0.6, true); G.audio.playAt('S_CrownUse', E.pos, 1.2, 0.8); }
    const at = (x, z, r, dl, k) => { const p = V3(x, 0, z); if (inPit(E, p, 10)) blow(E, p, r, dl, k, D.col, S.gid, look); };
    if (S.k === 0) {   // rows of them, from him to you and past you; on both sides as well when he is angry
      const n = ph > 1 ? 2 : 1; S.i = S.i || 0; while (S.i < n && T > 0.95 + 0.75 * S.i) { const d = flat(to(E, P, 0.35)), g = nextGid(); for (const a of ph > 2 ? [-0.36, 0, 0.36] : S.i ? [-0.2, 0.2] : [0]) { const q = rot(d, a); for (let j = 0; j < 12; j++) { const p = E.pos.clone().addScaledVector(q, 380 + j * 235); if (!inPit(E, p, 10)) break; const H = blow(E, p, 150, 0.6 + j * 0.055, 1.0, D.col, g, look); void H; } } S.i++; } if (T > (n > 1 ? 2.4 : 1.7)) C.done(); return;
    }
    if (S.k === 1) {   // five strikes with you in the middle, and then where those were not
      S.i = S.i || 0; const n = 2 + (ph > 1 ? 1 : 0); while (S.i < n && T > 0.95 + 0.72 * S.i) { const v = P.vel || V3(), x = P.pos.x + v.x * 0.5, z = P.pos.z + v.z * 0.5, a0 = S.i % 2 ? Math.PI / 4 : 0; S.gid = nextGid(); if (!(S.i % 2)) at(x, z, 200, 0.85, 1.05); for (let j = 0; j < 4; j++) { const a = a0 + j * Math.PI / 2; at(x + Math.cos(a) * 420, z + Math.sin(a) * 420, 200, 0.85, 1.05); if (S.i % 2) at(x + Math.cos(a) * 840, z + Math.sin(a) * 840, 200, 0.95, 1.05); } S.i++; } if (T > 1.1 + 0.72 * n) C.done(); return;
    }
    // seven swords, one after another, each where you are when it is let go
    S.i = S.i || 0; while (S.i < 7 && T > 0.95 + 0.27 * S.i) { const v = P.vel || V3(); S.gid = nextGid(); at(P.pos.x + v.x * 0.42 + frandRange(-60, 60), P.pos.z + v.z * 0.42 + frandRange(-60, 60), 165, 0.8, 0.95); S.i++; } if (T > 3.1) C.done();
  },
};
export function molePick(E, dist, ph, kids, add) {
  const G = E.game, T = G.time, P = G.net.targetOf ? G.net.targetOf(E) || G.player : G.player, d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z), close = d < 640, far = d > 1450, R = rule(E), n = R && R.graves ? R.graves.open().length : 0; void dist; void kids;
  add('MolRake', close ? 3 : 0); add('MolSack', close ? 2.6 : d < 900 ? 1.2 : 0); add('MolSpade', close ? 2 : far ? 0.6 : 2.6); add('MolLamp', close ? 0.6 : far ? 1 : 2.4); add('MolCoffin', close ? 0.5 : 2.4); add('MolFling', close ? 0.5 : 2.2); if (n < 3) add('MolGrave', 2.2); if (!(E.diveAt > T)) add('MolDive', far ? 4 : n > 1 ? 2.2 : 0.9); if (!(E.crownAt > T)) add('MolCrown', 3);
}
// what of a hit he feels: his nose most of all; and what is on his head is iron and gold
export function moleHit(E, dmg, dir, role) { if (role === 'Neck') { E.hitMark = 'crit'; return dmg * 1.55; } if (role === 'Hat') { E.hitMark = 'shield'; return dmg * 0.45; } return dmg * 0.95; }
// every machine, every frame
const _p = V3();
export function moleTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, P = G.player, a = E.act, T = G.time, R = rule(E); Q.look = P.dead ? null : P.pos;
  if (!E.remote) { const m = E.bossAttack >= 0 ? E.attackName() : ''; if (m === 'MolDive') E.diveAt = T + 11; if (m === 'MolCrown') E.crownAt = T + 9; if (m !== 'MolDive' && E.collides === false) { E.collides = true; E.airUp = false; E.pos.y = ground(E, E.pos).y + E.half; } }
  Q.pick = 2; if (R && R.cr) Q.crowns = a && a.n === 'enter' ? (a.t < 0.3 ? 2 : 3) : R.cr.C.filter((c) => c.st === ST.mole).length; Q.drill = a && a.n === 'grave' && a.t >= 0.54 && (E.drill || 0) > 0 ? E.drill : E.remote && a && a.n === 'grave' && a.t >= 0.54 ? (E.drR = (E.drR || 0) + dt * 14) : (E.drR = 0);
  if (!B.feet) return; const y0 = G.zoneZ(B.feet.x, B.feet.z), up = B.feet.y > y0 - 200;
  // his feet; and the light of his lantern, on the floor by him
  if (up) { const w = Math.floor((B.walk || 0) / Math.PI); if ((B.stride || 0) > 0.3 && w !== E.stp) { E.stp = w; G.audio.playAt('S_MoleStep', B.feet, 0.8, 0.92 + 0.16 * Math.random()); G.shakeAt(B.feet, 220); G.fx.dust(B.feet.clone().add(V3(0, 14, 0)), [0.5, 0.5, 0.47], 120); } if (Math.random() < dt * 6) { const l = Q.at('lamp', 0, 0, 0, B.rootMatrix(), _p); G.fx.add({ pos: l.clone(), vel: V3(frandRange(-16, 16), frandRange(-60, -20), frandRange(-16, 16)), drag: 0.4, life: 0.9, size0: 16, size1: 3, c0: [0.4, 0.7, 1, 0.9], c1: [0.2, 0.45, 1, 0], tex: 'FX_Glow', add: true }); } }
  // there is no walking through him
  if (up && !P.dead) { const dx = P.pos.x - B.feet.x, dz = P.pos.z - B.feet.z, d = Math.hypot(dx, dz), r = 270 * (B.baseScale || S3) / S3; if (d < r && P.pos.y < B.feet.y + 680) { const k = d > 1 ? r / d : 1; P.pos.x = B.feet.x + (d > 1 ? dx : r) * k; P.pos.z = B.feet.z + dz * k; } }
  void a; void lerp; void THREE; void UP;
}
