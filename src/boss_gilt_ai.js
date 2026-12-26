// (NOTES 507) What the Gilded King does, in the middle of the hoard under her paw, and nobody in it but him and you (his body is boss_gilt.js).
//   With the great stones that lie about: a stroke of his hammer, and one goes down a line, and once off the edge of the place; two of them, and three, when he is angry.
//   With the hammer: flat round him, to be jumped; over his head and down, where you stand, and again. With what stands in the gold: the rings, out and thrown at you, and
//   where they come down they stay; the sceptre, picked up and tossed like a tree trunk. With all of himself, and that is a great deal: up, and down on you.
//   And he stands still, for as long as you look at him.
// At two thirds his legs crack loose and he walks; at one third his crown goes, and what was in him comes up. The gold comes off him a piece at a time, and he is softer without it.
import { V3, clamp, flat, ground, facing, near, blow, nextGid, stride } from './bosskit.js';
import { frandRange } from './data.js';
import { LOOKS } from './floorlooks.js';
import { spray } from './hoardworks.js';
import { S3, PLATES } from './boss_gilt.js';

const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isGilt ? E.puppet.actor : null), aim = (E, d, r = 2600) => { E.aimAt = E.pos.clone().addScaledVector(d, r); };
const who = (E, S) => { const L = near(E); return L[(S.n || 0) % Math.max(1, L.length)] || E.game.player; }, to = (E, P, k = 0) => { const v = P.vel || V3(); return V3(P.pos.x + v.x * k - E.pos.x, 0, P.pos.z + v.z * k - E.pos.z); }, rot = (d, a) => { const c = Math.cos(a), s = Math.sin(a); return V3(d.x * c + d.z * s, 0, d.z * c - d.x * s); }, len = (v) => Math.hypot(v.x, v.z);
const RED = [0.92, 0.06, 0.05];   // on gold an amber mark is not seen
const DUST = [0.86, 0.68, 0.36], GOLD = [1, 0.86, 0.5], UP = V3(0, 1, 0), num = (v) => Math.round(v);
const court = (E) => { const R = rule(E); return R && R.court ? R.court : null; }, loc = (E, p) => { const R = rule(E); return R ? R.loc(p) : [p.x, p.z]; };
const put = (E, p, m = 0) => { const C = court(E); if (!C) return p; const [x, y] = loc(E, p); return p.clone().add(V3(clamp(x, C[0] + m, C[2] - m) - x, 0, clamp(y, C[1] + m, C[3] - m) - y)); };
// a way a ball goes from p along d: over the gold and once off the edge of the place. [[place, how far along]]
const path = (E, p, d, L) => { const C = court(E), out = []; if (!C) { for (let s = 0; s < L; s += 60) out.push([p.clone().addScaledVector(d, s), s]); return out; } let [x, y] = loc(E, p), dx = d.x, dz = d.z, b = 0; const o = V3(p.x - x, 0, p.z - y), m = 95; for (let s = 0; s < L; s += 60) { out.push([V3(x + o.x, p.y, y + o.z), s]); x += dx * 60; y += dz * 60; if (x < C[0] + m || x > C[2] - m) { if (b++) break; dx = -dx; x = clamp(x, C[0] + m, C[2] - m); } if (y < C[1] + m || y > C[3] - m) { if (b++) break; dz = -dz; y = clamp(y, C[1] + m, C[3] - m); } } return out; };
const BV = 2700, STAND = [49, -386];   // how fast a ball goes off his mallet; where he stands to one: to the side, behind
// the balls that lie there for him, the nearest first: how far it is to where he would stand
const forHim = (E, d) => { const R = rule(E), B = R && R.balls; if (!B) return []; return B.L.filter((q) => q.show && !q.by && q !== B.mine && !(q.foe > 0) && (!R.ballIn || R.ballIn(q))).map((q) => { const s = V3(q.p.x + d.z * STAND[0] + d.x * STAND[1], 0, q.p.z - d.x * STAND[0] + d.z * STAND[1]), l = Math.hypot(s.x - E.pos.x, s.z - E.pos.z); return { q, s, l }; }).filter((o) => { const C = court(E); if (!C) return true; const [x, y] = loc(E, o.s); return x > C[0] + 60 && x < C[2] - 60 && y > C[1] + 60 && y < C[3] - 60 && inWay(E).every(([a, b, r]) => Math.hypot(x - a, y - b) > r + 70); }).sort((a, b) => a.l - b.l); };
// the rings and the sceptre stand in his way as they do in yours: he goes round them, and he does not come down on them
const inWay = (E, peg = true) => { const R = rule(E); return R && R.things ? R.things(peg) : []; };
const land = (E, p, m = 0) => { const q = put(E, p, m), [x, y] = loc(E, q); for (const [a, b, r] of inWay(E)) { const dx = x - a, dy = y - b, d = Math.hypot(dx, dy) || 1; if (d < r + 112) { q.x += dx / d * (r + 112 - d); q.z += dy / d * (r + 112 - d); break; } } return put(E, q, m); };
const round = (E, d, peg = true) => { const [x, y] = loc(E, E.pos); let s0 = null, near0 = 460; for (const [a, b, r] of inWay(E, peg)) { const u = (a - x) * d.x + (b - y) * d.z, s = (b - y) * d.x - (a - x) * d.z; if (u > -60 && u < near0 + r && Math.abs(s) < r + 118) { near0 = u - r; s0 = s; } } if (s0 === null) return d; const k = s0 > 0 ? -1.5 : 1.5; return flat(V3(d.x - d.z * k, 0, d.z + d.x * k)); };
const step = (E, d0, v) => { const d = round(E, d0), p = E.pos.clone().addScaledVector(d, 260), q = put(E, p, 120); if (q.distanceTo(p) > 40) { E.stop(); return false; } stride(E, d, v); return true; };

export const GILT_MOVES = {
  // a stroke. He goes to the ball that lies best for him, and puts it through where you are going to be
  GltStroke(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E); if (S.n === undefined) { S.n = 0; S.st = -1; S.gt = 0; }
    if (S.st < 0) { // on his way to it
      const P = who(E, S), d = flat(to(E, P, 0.5)), L = forHim(E, d); S.o = S.pick && L.find((o) => o.q === S.pick) || L[0]; if (!S.o || S.gt > 2.4 || (S.gt === 0 && S.o.l > 2300)) { if (S.n > 0) return C.done(); E.ownNext = Math.random() < 0.5 ? 'GltHoops' : 'GltHop'; E.bossTimer = Math.min(E.bossTimer, 0.05); return C.done(); }
      S.pick = S.o.q; S.gt += dt; E.act = null; const w = V3(S.o.s.x - E.pos.x, 0, S.o.s.z - E.pos.z), l = len(w); if (l > 46) { const v = Math.min((ph > 1 ? 1250 : 1050) + 120 * ph, l / Math.max(dt, 0.016)); stride(E, l > 340 ? round(E, flat(w)) : flat(w), v); E.aimAt = l > 420 ? null : E.pos.clone().addScaledVector(d, 2600); if (l > 420) aim(E, flat(w)); return; }
      E.stop(); S.st = T; S.d = d; S.first = S.n === 0; S.mk = S.go = false; aim(E, d); if (E.puppet) E.puppet.yaw3 = Math.atan2(d.x, d.z);
    }
    const t = T - S.st + (S.first ? 0 : 0.46), hit = 1.0, N = S.first ? 'stroke' : 'again'; E.stop(); E.act = { n: N, t: S.first ? t : T - S.st }; const b = S.pick; if (!b) return C.done(); aim(E, S.d);
    if (!S.mk && t > (S.first ? 0.34 : 0.5)) { S.mk = true; const P = who(E, S), l = len(to(E, P)); S.d = flat(V3(P.pos.x + (P.vel ? P.vel.x : 0) * (hit - t + l / BV) * 0.85 - b.p.x, 0, P.pos.z + (P.vel ? P.vel.z : 0) * (hit - t + l / BV) * 0.85 - b.p.z)); if (E.puppet) E.puppet.yaw3 = Math.atan2(S.d.x, S.d.z); const s = V3(b.p.x + S.d.z * STAND[0] + S.d.x * STAND[1], E.pos.y, b.p.z - S.d.x * STAND[0] + S.d.z * STAND[1]); E.pos.x = s.x; E.pos.z = s.z; aim(E, S.d);
      const fan = ph > 2 && S.n === 0 ? [0] : [0], g = nextGid(); void fan; S.L = path(E, b.p, S.d, ph > 1 ? 7200 : 6000); let last = -999; for (const [p, s0] of S.L) { if (s0 - last < 238 || s0 < 150) continue; last = s0; blow(E, p, 128, hit - t + s0 / BV, 1.05, RED, g, 20); } if (R && R.cue) R.cue('line', S.L.filter((_, i) => i % 4 === 0 || i === S.L.length - 1).slice(0, 34).flatMap(([p]) => { const q = loc(E, p); return [num(q[0]), num(q[1])]; }).concat([num((hit - t) * 100)])); }
    if (!S.go && t >= hit) { S.go = true; b.v.set(S.d.x * BV, 0, S.d.z * BV); b.foe = 2; b.hit.clear(); if (R && R.balls && R.host) R.balls.tell(b, true); if (R && R.cue) R.cue('struck', b.i); G.shakeAt(E.pos, 420); }
    if (t > hit + 0.42 && S.n < ph - 1) { S.n++; S.st = -1; S.gt = 0; S.pick = null; return; } if (t > hit + 0.75) C.done();
  },
  // flat round him, at the height of your shins: jump it
  GltSweep(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.act = { n: 'sweep', t }; if (t < 0.4) { S.d = flat(to(E, who(E, S), 0.2)); aim(E, S.d); } if (t < 0.7 && len(to(E, who(E, S))) > 330) step(E, S.d, 520); else E.stop();
    if (!S.mk && t > 0.1) { S.mk = true; S.H = blow(E, E.pos, 520, 0.84 - t, 1.1, RED, 0, 21); } if (S.H && t < 0.7) S.H.pos.copy(ground(E, E.pos)), S.H.group && S.H.group.position.copy(S.H.pos);
    if (!S.go && t > 0.68) { S.go = true; G.audio.playAt('S_HammerSwing', E.pos, 1.3, 0.9); } if (ph > 1 && S.n < ph - 1 && t > 1.42) { S.n++; S.st = T; S.mk = S.go = false; S.H = null; return; } if (t > 1.65) C.done();
  },
  // over his head and down on you; and after you, and down again
  GltChop(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st; E.act = { n: 'chop', t }; const P = who(E, {}), l = len(to(E, P)); if (t < 0.36) { S.d = flat(to(E, P, 0.25)); aim(E, S.d); } if (t < 0.56 && l > 440) step(E, flat(to(E, P)), Math.min(1250, (l - 400) * 3.4)); else E.stop();
    if (!S.mk && t > 0.2) { S.mk = true; const L = Math.min(430, Math.max(300, l)), at = l < 1100 ? E.pos.clone().addScaledVector(S.d, Math.max(430, Math.min(l, 430 + 1250 * 0.34))) : E.pos.clone().addScaledVector(S.d, 850); void L; S.p = put(E, at, 0); S.H = blow(E, S.p, 235, 0.63 - t, 1.2, RED, 0, 22); } if (S.p && t > 0.2 && t < 0.62) { const w = V3(S.p.x - E.pos.x, 0, S.p.z - E.pos.z), d = len(w); S.d = flat(w); aim(E, S.d); if (d > 440) stride(E, S.d, Math.min(1700, (d - 425) / Math.max(0.03, 0.6 - t))); else E.stop(); }
    if (S.n < ph && t > 0.86 && len(to(E, P)) < 2200) { S.n++; S.st = T; S.mk = false; S.p = null; return; } if (t > 1.1) C.done(); void G;
  },
  // the rings, one after another
  GltHoops(E, dt, C, S) {
    const T = E.bossT, ph = E.phase || 1, R = rule(E), n = 2 + ph, W = ph > 2 ? 0.52 : 0.62; E.stop(); if (S.i === undefined) { S.i = 0; S.used = new Set(); } const k = Math.min(n - 1, Math.floor(T / W)), t = T - k * W; E.act = { n: 'toss', t: Math.min(0.95, t * (T < n * W ? 1.0 : 1)) }; if (T < n * W) aim(E, flat(to(E, who(E, { n: k }), 0.3)));
    while (S.i < n && T > S.i * W + 0.2) { const i = S.i++, P = who(E, { n: i }), v = P.vel || V3(), fl = 0.34 + 0.72, a = Math.random() * 6.283, r = i ? 60 + 130 * Math.random() : 0, p = put(E, V3(P.pos.x + v.x * 0.72 + Math.cos(a) * r, 0, P.pos.z + v.z * 0.72 + Math.sin(a) * r), 160), L = R && R.hoops6 ? R.hoops6.filter((h) => h.on && !S.used.has(h.i)).sort((x, y) => x.far(E.pos) - y.far(E.pos)) : []; const g = ground(E, p); blow(E, g, 185, fl, 0.95, RED, 0, 23); if (L.length) { S.used.add(L[0].i); const q = loc(E, p); R.cue('hoopup', [L[0].i, num(q[0]), num(q[1]), num(frandRange(-80, 80)), num(fl * 100), E.id]); } }
    if (T > n * W + 0.4) C.done();
  },
  // up, and down on somebody
  GltHop(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st, UP0 = 0.34, FL = 0.66; E.act = { n: 'hop', t }; if (t < 0.3) { E.stop(); aim(E, flat(to(E, who(E, S), 0.4))); }
    if (!S.b && t > 0.24) { const P = who(E, S), v = P.vel || V3(), q = V3(P.pos.x + v.x * 0.66, 0, P.pos.z + v.z * 0.66), w = V3(q.x - E.pos.x, 0, q.z - E.pos.z), l = len(w), m = Math.min(l, 2300); S.a = E.pos.clone(); S.b = land(E, E.pos.clone().addScaledVector(flat(w), m), 220); S.b.y = ground(E, S.b).y + E.half; blow(E, S.b, 300, UP0 + FL - t, 1.2, RED, 0, 24); G.audio.playAt('S_GoldHop', E.pos, 1, 0.9); }
    if (S.b && t > UP0 && t < UP0 + FL) { const u = (t - UP0) / FL; E.collides = false; E.airUp = true; E.vel.set(0, 0, 0); E.pos.set(S.a.x + (S.b.x - S.a.x) * u, S.a.y + (S.b.y - S.a.y) * u + 620 * 4 * u * (1 - u), S.a.z + (S.b.z - S.a.z) * u); } else if (S.b && t >= UP0 + FL && !S.dn) { S.dn = true; E.collides = true; E.airUp = false; E.pos.copy(S.b); E.stop(); G.shakeAt(E.pos, 900); }
    if (S.n < ph - 1 && t > 1.26) { S.n++; S.st = T; S.b = null; S.dn = false; return; } if (t > 1.5) C.done();
  },
  // the sceptre: to it, both arms round it, up on end, and over
  GltPeg(E, dt, C, S) {
    const T = E.bossT, G = E.game, R = rule(E), Q = R && R.peg; if (S.st === undefined) { S.st = -1; S.gt = 0; } if (!Q || (Q.busy && S.st < 0)) return C.done();
    if (S.st < 0) { const p = R.abs(Q.x, Q.y, 0), d = flat(to(E, who(E, S))), s = V3(p.x - d.x * 118, 0, p.z - d.z * 118), w = V3(s.x - E.pos.x, 0, s.z - E.pos.z), l = len(w); S.gt += dt; if (S.gt > 2.2) return C.done(); E.act = null; if (l > 40) { stride(E, l > 300 ? round(E, flat(w), false) : flat(w), Math.min(1300, l / Math.max(dt, 0.016))); aim(E, l > 400 ? flat(w) : d); return; } S.st = T; E.stop(); if (R.cue) R.cue('pegin', E.id); }
    const t = T - S.st; E.stop(); E.act = { n: 'peg', t }; const P = who(E, S); if (t < 1.0) { S.d = flat(to(E, P, 0.5)); aim(E, S.d); }
    if (!S.go && t > 1.02) { S.go = true; const l = clamp(len(to(E, P, 0.4)), 700, 2600), a = put(E, E.pos.clone().addScaledVector(S.d, l - 330), 60), b = put(E, a.clone().addScaledVector(S.d, 660), 60), g = nextGid(), fl = 1.02; for (let i = 0; i < 4; i++) { const p = a.clone().lerp(b, i / 3); blow(E, p, 175, 1.3 - t + fl + 0.12 * i, 1.35, RED, g, 25); } const p = loc(E, a), q = loc(E, b); if (R.cue) R.cue('pegup', [num(p[0]), num(p[1]), num(q[0]), num(q[1]), num((1.3 - t) * 100), num(fl * 100), E.id]); G.audio.playAt('S_GiltLaugh', E.pos, 0.8, 1); }
    if (t > 2.0) C.done();
  },
  // he is gold. Gold does not move. It does not move as long as you look at it
  GltStill(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; E.stop(); E.act = { n: 'still', t: T }; if (S.u === undefined) { S.u = 0; S.at = 0; G.audio.playAt('S_GoldStop', E.pos, 1, 1); } const L = near(E), eye = (P) => { const w = V3(E.pos.x - P.pos.x, 0, E.pos.z - P.pos.z), d = len(w) || 1, y = P.yaw !== undefined ? P.yaw : 0; return (-Math.sin(y) * w.x - Math.cos(y) * w.z) / d; }, seen = L.some((P) => eye(P) > 0.42); S.u = seen ? 0 : S.u + dt;
    // nobody looks: he is nearer
    if (S.u > 0.32 && T > 0.5) { S.u = 0; const P = who(E, S), d = flat(V3(P.pos.x - E.pos.x, 0, P.pos.z - E.pos.z)), l = len(to(E, P)); if (l > 520) { const m = Math.min(l - 470, 900), p = land(E, E.pos.clone().addScaledVector(d, m), 160); E.pos.x = p.x; E.pos.z = p.z; E.pos.y = ground(E, E.pos).y + E.half; if (E.puppet) E.puppet.yaw3 = Math.atan2(d.x, d.z); aim(E, d); G.audio.playAt('S_GoldHop', E.pos, 0.35, 1.5); S.at++; } else S.near = true; }
    if (S.near || S.at > 3 || T > 2.5 + 0.5 * ph) { E.ownNext = len(to(E, who(E, S))) < 700 ? (Math.random() < 0.5 ? 'GltSweep' : 'GltChop') : 'GltHop'; E.bossTimer = Math.min(E.bossTimer, 0.05); C.done(); }
  },
};
export function giltPick(E, dist, ph, kids, add) {
  const G = E.game, T = G.time, P = G.net.targetOf ? G.net.targetOf(E) || G.player : G.player, d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z), close = d < 620, far = d > 1700, R = rule(E), L = forHim(E, flat(to(E, P))); void dist; void kids;
  add('GltStroke', L.length && L[0].l < 1900 ? (close ? 1.6 : 3.6) : L.length ? 1 : 0); add('GltSweep', close ? 3.4 : d < 900 ? 1.4 : 0); add('GltChop', close ? 2.4 : far ? 0.6 : 2.2); add('GltHoops', close ? 0.9 : 2.4); add('GltHop', close ? 0.8 : far ? 3 : 2); if (R && R.peg && !R.peg.busy && !(E.pegAt > T) && Math.hypot(R.A.c[0] + R.peg.x - E.pos.x, R.A.c[1] + R.peg.y - E.pos.z) < 2100) add('GltPeg', close ? 1 : 2.8); if (!(E.stillAt > T)) add('GltStill', 1.8);
}
// what of a hit he feels: his face most; the more of his gold is gone, the softer he is
export function giltHit(E, dmg, dir, role) { const n = Math.min(PLATES, E.offN || 0); void dir; if (role === 'Head') { E.hitMark = 'crit'; return dmg * (1.35 + 0.02 * n); } if (role === 'Hat') return dmg * (0.8 + 0.02 * n); return dmg * (0.88 + 0.022 * n); }
// every machine, every frame
export function giltTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, P = G.player, a = E.act, T = G.time, R = rule(E), ph = E.phase || 1;
  if (!E.remote) { const m = E.bossAttack >= 0 ? E.attackName() : ''; if (m === 'GltPeg') E.pegAt = T + 15; if (m === 'GltStill') E.stillAt = T + 20; if (m !== 'GltHop' && E.collides === false) { E.collides = true; E.airUp = false; E.pos.y = ground(E, E.pos).y + E.half; } }
  // his gold: a piece of it for every fourteenth part of him
  const f = clamp(E.health / Math.max(1, E.maxHealth), 0, 1), want = Math.min(PLATES, Math.floor((1 - f) * (PLATES + 1.6))); E.offN = want; if (R && R.shed) R.shed(E, Q, want, f); Q.legs += ((f < 0.667 ? 1 : 0) - Q.legs) * Math.min(1, dt * 3);
  Q.look = !P.dead && (!a || a.n === 'still') ? P.pos : null; const on = Q.n !== 'still';
  // a step of his is a clink
  if (B && B.feet && on) { const w = Math.floor((B.walk || 0) / Math.PI); if ((B.stride || 0) > 0.3 && w !== E.stp) { E.stp = w; G.audio.playAt('S_GoldStep', B.feet, 0.8, 0.94 + 0.14 * Math.random()); G.fx.dust(B.feet.clone().add(V3(0, 12, 0)), DUST, 90); } }
  // there is no walking through him
  if (B && B.feet && !P.dead) { const dx = P.pos.x - B.feet.x, dz = P.pos.z - B.feet.z, d = Math.hypot(dx, dz), r = 172; if (d < r && P.pos.y < B.feet.y + 600 && P.pos.y > B.feet.y - 40) { const k = d > 1 ? r / d : 1; P.pos.x = B.feet.x + (d > 1 ? dx : r) * k; P.pos.z = B.feet.z + dz * k; } }
  void facing; void S3; void UP; void ph;
}
// how his blows look where they land. 20 a ball going by; 21 the mallet, flat; 22 the mallet, down; 23 a hoop; 24 himself; 25 the peg
const clods = (G, at, n, v, s = 26) => spray(G, at, n, v, { s, spread: 44, up: 1 });
LOOKS[20] = { top: 235, hit(G, H) { clods(G, H.pos, 5, 380, 20); } };
LOOKS[21] = { top: 188, jump: true, hit(G, H) { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; clods(G, H.pos.clone().add(V3(Math.cos(a) * H.radius * 0.8, 0, Math.sin(a) * H.radius * 0.8)), 1, 260, 18); } } };
LOOKS[22] = { hit(G, H) { G.fx.dust(H.pos.clone().add(V3(0, 20, 0)), DUST, H.radius * 1.2); clods(G, H.pos, 20, 720, 40); G.audio.playAt('S_HammerDown', H.pos, 1.3, 0.95 + 0.1 * Math.random()); const R = G.descent && G.descent.rule; if (R && R.divot) R.divot(H.pos, 0.8); } };
LOOKS[23] = { hit(G, H) { G.fx.dust(H.pos.clone().add(V3(0, 16, 0)), DUST, H.radius * 0.8); clods(G, H.pos, 9, 420, 24); G.audio.playAt('S_RingIn', H.pos, 1, 0.95 + 0.12 * Math.random()); } };
LOOKS[24] = { hit(G, H) { G.fx.dust(H.pos.clone().add(V3(0, 20, 0)), DUST, H.radius * 1.3); clods(G, H.pos, 22, 640, 36); G.audio.playAt('S_GoldLand', H.pos, 1.3, 0.95 + 0.1 * Math.random()); G.fx.sparks(H.pos.clone().add(V3(0, 40, 0)), UP, GOLD, 8); const R = G.descent && G.descent.rule; if (R && R.divot) R.divot(H.pos, 1); } };
LOOKS[25] = { hit(G, H) { G.fx.dust(H.pos.clone().add(V3(0, 20, 0)), DUST, H.radius); clods(G, H.pos, 10, 520, 30); } };
