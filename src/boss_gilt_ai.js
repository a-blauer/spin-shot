// (NOTES 507, 516) What the Gilded King does, in the middle of the hoard under her paw, and nobody in it but him and you (his body is boss_gilt.js, what he does with it giltposes.js).
//   GltCombo  his hammer: round from the one side, back from the other, and over his head and down on you. He walks into it
//   GltHurl   round and round with it at the height of your shins (jump), and it flies; and he after it, in one jump, and out of the gold with it
//   GltStroke the hoard does as he says: a great stone rolls to his feet, and he drives it down a line and once off the edge of the place; two of them, and three
//   GltHoops  the big rings, flat, one after another: stand in the middle of one, or get right out of it
//   GltSwim   into the gold, head first; round you under it, with only his crown out; and up out of it and over the place where you are, once, twice, three times
//   GltPeg    the sceptre comes to him, both arms round it, two steps under the weight of it, and over it goes
//   GltTop    when his crown is off he has a use for it as well: he drives it over the gold, and it goes round the place like a top for a while
// By thirds of him he does more of each and waits less. The gold comes off him a piece at a time, and he is softer without it.
import { V3, clamp, flat, ground, near, blow as lay, nextGid, stride } from './bosskit.js';
import { frandRange } from './data.js';
import { LOOKS } from './floorlooks.js';
import { spray } from './hoardworks.js';
import { PLATES } from './boss_gilt.js';
import { WAY, BREACH } from './giltposes.js';

const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isGilt ? E.puppet.actor : null), aim = (E, d, r = 2600) => { E.aimAt = E.pos.clone().addScaledVector(d, r); };
const who = (E, S) => { const L = near(E); return L[(S.n || 0) % Math.max(1, L.length)] || E.game.player; }, to = (E, P, k = 0) => { const v = P.vel || V3(); return V3(P.pos.x + v.x * k - E.pos.x, 0, P.pos.z + v.z * k - E.pos.z); }, len = (v) => Math.hypot(v.x, v.z), left = (d) => V3(d.z, 0, -d.x);
const RED = [0.92, 0.06, 0.05];   // on gold an amber mark is not seen
const DUST = [0.86, 0.68, 0.36], GOLD = [1, 0.86, 0.5], UP = V3(0, 1, 0), num = (v) => Math.round(v), WALK = [620, 690, 780];
const court = (E) => { const R = rule(E); return R && R.court ? R.court : null; }, loc = (E, p) => { const R = rule(E); return R ? R.loc(p) : [p.x, p.z]; };
const put = (E, p, m = 0) => { const C = court(E); if (!C) return p.clone(); const [x, y] = loc(E, p); return p.clone().add(V3(clamp(x, C[0] + m, C[2] - m) - x, 0, clamp(y, C[1] + m, C[3] - m) - y)); };
// a mark of a shape: a lane from a to b, w to either side; a piece of a disc before him; a ring to stand in the middle of
const blow = (E, at, r, delay, k, col, gid = 0, look = 1, sh = null) => { const H = E.game.hazards.marker(ground(E, at), E.attackDamage * k, r, Math.max(0.05, delay), col, look, sh); if (H) { H.label = E.boss.name; if (gid) H.gid = gid; } return H; }, yawOf = (d) => Math.atan2(d.z, d.x);
const lane = (E, a, b, w, delay, k, gid, look, o = {}) => { const d = V3(b.x - a.x, 0, b.z - a.z), l = len(d); return blow(E, a.clone().lerp(b, 0.5), l / 2, delay, k, RED, gid, look, { kind: 1, w, yaw: yawOf(d), ...o }); };
// a way a ball goes from p along d: over the gold and once off the edge of the place, in straight pieces. [[from, to, how far along it begins]]
const path = (E, p, d0, L) => { const C = court(E), out = []; if (!C) return [[p.clone(), p.clone().addScaledVector(d0, L), 0]]; const m = 95, [px, py] = loc(E, p), o = V3(p.x - px, 0, p.z - py); let x = clamp(px, C[0] + m + 1, C[2] - m - 1), y = clamp(py, C[1] + m + 1, C[3] - m - 1), dx = d0.x, dz = d0.z, s = 0; for (let b = 0; b < 2 && s < L; b++) { const tx = dx > 0 ? (C[2] - m - x) / dx : dx < 0 ? (C[0] + m - x) / dx : 1e9, ty = dz > 0 ? (C[3] - m - y) / dz : dz < 0 ? (C[1] + m - y) / dz : 1e9, t = Math.min(tx, ty, L - s), x1 = x + dx * t, y1 = y + dz * t; out.push([V3(x + o.x, p.y, y + o.z), V3(x1 + o.x, p.y, y1 + o.z), s]); s += t; x = x1; y = y1; if (tx < ty) dx = -dx; else dz = -dz; } return out; };
// the rings and the sceptre stand in his way as they do in yours: he does not come down on them
const inWay = (E, peg = true) => { const R = rule(E); return R && R.things ? R.things(peg) : []; };
const clear = (E, p, m = 0) => { const q = put(E, p, m), [x, y] = loc(E, q); for (const [a, b, r] of inWay(E)) { const dx = x - a, dy = y - b, d = Math.hypot(dx, dy) || 1; if (d < r + 112) { q.x += dx / d * (r + 112 - d); q.z += dy / d * (r + 112 - d); break; } } return put(E, q, m); };
// a step into a blow, up to v, and not over the edge of the place
const step = (E, d, v) => { const p = E.pos.clone().addScaledVector(d, 220), q = put(E, p, 100); if (v < 20 || q.distanceTo(p) > 40) { E.stop(); return; } stride(E, d, v); };
// off the ground, or under it: he is where he is put
const fly = (E, x, y, z) => { E.collides = false; E.airUp = true; E.vel.set(0, 0, 0); E.stop(); E.pos.set(x, y + E.half, z); }, down = (E, p) => { E.collides = true; E.airUp = false; E.vel.set(0, 0, 0); E.stop(); const g = ground(E, p || E.pos); E.pos.set(g.x, g.y + E.half, g.z); };
// the stones that lie there for him, the nearest first; not one that would have to come over you
const stoneFor = (E, P) => { const R = rule(E), B = R && R.balls; if (!B) return null; const f = (q) => { const l = Math.hypot(q.p.x - E.pos.x, q.p.z - E.pos.z), ax = E.pos.x - q.p.x, az = E.pos.z - q.p.z, u = clamp(((P.pos.x - q.p.x) * ax + (P.pos.z - q.p.z) * az) / (ax * ax + az * az || 1), 0, 1), d = Math.hypot(q.p.x + ax * u - P.pos.x, q.p.z + az * u - P.pos.z); return l + (d < 260 ? 1500 : 0); }; return B.L.filter((q) => q.show && !q.by && q !== B.mine && !(q.foe > 0) && (!R.ballIn || R.ballIn(q))).map((q) => [q, f(q)]).filter((o) => o[1] < 5200).sort((a, b) => a[1] - b[1]).map((o) => o[0])[0] || null; };
const BV = 2700, REACH = 430;   // how fast a stone goes off his hammer; how far before him it lies when he hits it

export const GILT_MOVES = {
  // his hammer, one blow into the next. Each has its own mark, laid where he will be standing when it comes: he walks into all of them
  GltCombo(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (!S.L) { const r = Math.random(); S.L = ph === 1 ? (r < 0.5 ? ['cut1', 'slam'] : ['cut1', 'cut2']) : ph === 2 ? (r < 0.5 ? ['cut1', 'cut2', 'slam'] : ['slam', 'cut1', 'cut2']) : r < 0.5 ? ['cut1', 'cut2', 'cut1', 'slam'] : ['cut1', 'cut2', 'slam', 'slam']; S.i = 0; S.st = 0; }
    const n = S.L[S.i], K = { cut1: [0.645, 0.97, 360], cut2: [0.385, 0.72, 260], slam: [0.65, 0.86, 620] }[n], t = T - S.st, P = who(E, S), turn = n === 'cut2' ? 0.06 : 0.24; E.act = { n, t };
    if (t < turn || !S.d) { S.d = flat(to(E, P, 0.3)); aim(E, S.d); }
    if (!S.mk && t >= turn - 0.02) { S.mk = true; S.hit = false; const l = len(to(E, P, 0.35)), go = clamp(l - (n === 'slam' ? 520 : 400), 0, K[2]); S.v = go / Math.max(0.1, K[0] - t - 0.03); const at = put(E, E.pos.clone().addScaledVector(S.d, go), 100); if (n === 'slam') blow(E, put(E, at.clone().addScaledVector(S.d, 505)), 235, K[0] - t, 1.2, RED, 0, 22); else blow(E, at.addScaledVector(S.d, -40), 660, K[0] - t, 1.0, RED, 0, 21, { kind: 2, half: 1.32, yaw: yawOf(S.d), dir: n === 'cut1' ? 1 : -1 }); }
    if (S.mk && t < K[0] - 0.03) step(E, S.d, S.v); else E.stop();
    if (!S.hit && t > K[0] - 0.1) { S.hit = true; G.audio.playAt('S_HammerSwing', E.pos, 1.3, n === 'slam' ? 0.8 : 0.95 + 0.1 * Math.random()); }
    if (t > K[1]) { if (S.i < S.L.length - 1 && len(to(E, P)) < 1700) { S.i++; S.st = T; S.mk = false; S.d = null; return; } if (t > K[1] + 0.3) C.done(); }
  },
  // round and round, jump it twice; then it flies, and he goes after it
  GltHurl(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E); if (S.st === undefined) { S.st = -1; S.d = flat(to(E, who(E, S), 0.3)); }
    if (S.st < 0) {
      E.act = { n: 'hurl', t: T }; const P = who(E, S); if (!S.mk) { S.mk = true; const v = 330, g = nextGid(); S.v = clamp((len(to(E, P)) - 300) * 0.8, 0, v); S.a = E.pos.clone(); aim(E, S.d); blow(E, put(E, S.a.clone().addScaledVector(S.d, S.v * 0.42), 100), 600, 0.72, 1.0, RED, 0, 21); S.g = g; }
      if (!S.m2 && T > 0.46) { S.m2 = true; const w = to(E, P, 0.5); S.d2 = flat(w); S.v2 = clamp((len(w) - 300) * 0.9, 0, 430); blow(E, put(E, E.pos.clone().addScaledVector(S.d, S.v * Math.max(0, 0.72 - T)).addScaledVector(S.d2, S.v2 * 0.28), 100), 600, 1.0 - T, 1.0, RED, S.g, 21); } if (S.m2 && T > 0.72 && T < 0.9) { S.d = S.d2; S.v = S.v2; aim(E, S.d); }   // (NOTES 555) the second round goes after you as well
      if (T > 0.3 && T < 1.05) step(E, S.d, S.v); else E.stop(); for (const h of [0.5, 0.78, 1.0]) if (T > h && !(S.w >= h)) { S.w = h; G.audio.playAt('S_HammerSwing', E.pos, 1.2, 0.85 + 0.25 * h); } if (T > 0.9) { const d = flat(to(E, P, 0.7)); S.d = d; aim(E, d); }
      if (!S.go && T >= 1.24) { S.go = true; const l = clamp(len(to(E, P, 0.8)), 620, 3400), fl = clamp(0.62 + l / 4200, 0.8, 1.25), q = put(E, E.pos.clone().addScaledVector(S.d, l), 460); S.d = flat(V3(q.x - E.pos.x, 0, q.z - E.pos.z)); S.q = q; S.land = T + fl; blow(E, q, 250, fl, 1.2, RED, 0, 26); const p = loc(E, q); if (R && R.cue) R.cue('mal', [num(p[0]), num(p[1]), num(fl * 100), num(Math.atan2(S.d.x, S.d.z) * 100), E.id]); G.audio.playAt('S_SwingBig', E.pos, 1.3, 0.7); }
      if (T > 1.56) { S.st = T; S.b = clear(E, S.q.clone().addScaledVector(S.d, -330).addScaledVector(left(S.d), 27), 220); S.a = E.pos.clone(); blow(E, S.b, 300, 0.8, 1.15, RED, 0, 24); S.a0 = ground(E, S.a).y; S.b0 = ground(E, S.b).y; } return;
    }
    const t = T - S.st; E.act = { n: 'fetch', t }; aim(E, S.d, 4000); if (t < 0.24) E.stop(); else if (t < 0.8) { const [u, h] = WAY.fetch(t); if (!S.up) { S.up = true; G.audio.playAt('S_GoldHop', E.pos, 1, 0.8); spray(G, E.feet(), 14, 420, { s: 24 }); } fly(E, S.a.x + (S.b.x - S.a.x) * u, S.a0 + (S.b0 - S.a0) * u + h, S.a.z + (S.b.z - S.a.z) * u); } else if (!S.dn) { S.dn = true; down(E, S.b); G.shakeAt(E.pos, 900); } else E.stop();
    if (!S.out && t > 0.94) { S.out = true; G.audio.playAt('S_PegOut', E.pos, 1, 1.15); if (R && R.cue) R.cue('malout', E.id); }
    if (t > (ph > 1 ? 1.12 : 1.36)) { if (ph > 1 && len(to(E, who(E, S))) < 1150) { E.ownNext = 'GltCombo'; E.bossTimer = Math.min(E.bossTimer, 0.05); } C.done(); }
  },
  // a stone rolls to him, he stands to it, and through it. The next one is on its way before he has done with the last
  GltStroke(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E), HIT = 0.6; E.stop(); const P = who(E, S);
    if (S.n === undefined) { S.n = 0; S.b = stoneFor(E, P); if (!S.b) { E.ownNext = Math.random() < 0.5 ? 'GltHoops' : 'GltHurl'; E.bossTimer = Math.min(E.bossTimer, 0.05); return C.done(); } S.hit = 0.44 + HIT; S.d = flat(to(E, P, 0.5)); G.audio.playAt('S_BallUp', E.pos, 1, 0.7); }
    const at = S.hit - T, q = HIT - at; if (at > 0.5) { S.d = flat(to(E, P, 0.35)); } if (S.go !== S.n) E.act = q < 0 ? { n: 'call', t: q + 0.44 } : { n: 'stroke', t: q }; else E.act = { n: 'stroke', t: HIT + T - S.hit };
    // he stands side on to the way it is to go, his left shoulder to you
    const f = V3(-S.d.z, 0, S.d.x); aim(E, f, 4000); const b = S.b;
    if (b && S.go !== S.n) { const s = E.pos.clone().addScaledVector(f, REACH), l = Math.max(0.05, at - 0.16), w = V3(s.x - b.p.x, 0, s.z - b.p.z), v = Math.min(4600, len(w) / l), d = flat(w); b.foe = 1; b.v.set(d.x * v, 0, d.z * v); if (at < 0.16) { b.p.x = s.x; b.p.z = s.z; b.v.set(0, 0, 0); } if (R.balls && R.host) R.balls.tell(b); }
    if (b && !S.mk && at <= 0.52) { S.mk = true; const v = P.vel || V3(), s = E.pos.clone().addScaledVector(f, REACH), l = len(to(E, P)); S.d = flat(V3(P.pos.x + v.x * (at + l / BV) * 0.8 - s.x, 0, P.pos.z + v.z * (at + l / BV) * 0.8 - s.z)); const f1 = V3(-S.d.z, 0, S.d.x), s1 = E.pos.clone().addScaledVector(f1, REACH), g = nextGid(); if (E.puppet) aim(E, f1, 4000); for (const [p0, p1, s0] of path(E, s1, S.d, ph > 1 ? 6600 : 5200)) { const L = p0.distanceTo(p1), k = Math.max(1, Math.round(L / 560)); lane(E, p0, p1, 122, at + (s0 + L) / BV, 0, 0, 20, { wait: at + s0 / BV }); for (let i = 0; i < k; i++) lane(E, p0.clone().lerp(p1, i / k), p0.clone().lerp(p1, (i + 1) / k), 122, at + (s0 + (i + 0.5) / k * L) / BV, 1.05, g, 20, { hide: true }); } }
    if (b && S.go !== S.n && at <= 0) { S.go = S.n; b.v.set(S.d.x * BV, 0, S.d.z * BV); b.foe = 2; b.hit.clear(); if (R && R.balls && R.host) R.balls.tell(b, true); if (R && R.cue) R.cue('struck', b.i); G.shakeAt(E.pos, 420); S.next = null; }
    // another
    if (S.go === S.n && S.n < ph - 1 && T > S.hit + 0.12 && !S.next) { S.next = stoneFor(E, P) || 1; } if (S.next && S.next !== 1 && T > S.hit + 0.24) { S.n++; S.b = S.next; S.hit = T + 0.92; S.mk = false; S.next = null; return; } if (T > S.hit + 0.62) C.done();
  },
  // the rings, flat: the first on you, the next where you are going, and so on
  GltHoops(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, R = rule(E), n = 2 + ph, W = [0.74, 0.64, 0.54][ph - 1]; E.stop(); if (S.i === undefined) { S.i = 0; S.used = new Set(); } const k = Math.min(n - 1, Math.floor(T / W)), t = T - k * W; E.act = { n: 'ring', t }; const P0 = who(E, { n: k }); if (t < 0.3) aim(E, flat(to(E, P0, 0.2)));
    while (S.i < n && T > S.i * W + 0.03) { const i = S.i++, P = who(E, { n: i }), v = P.vel || V3(), L = R && R.hoops6 ? R.hoops6.filter((h) => h.on && !S.used.has(h.i)).sort((x, y) => x.far(E.pos) - y.far(E.pos)) : [], l = len(to(E, P)), fl = 0.4 + clamp(0.42 + l / 5200, 0.5, 0.95), q = i % 2 ? 0.75 : 0.35, a = Math.random() * 6.283, r = i ? 90 * Math.random() : 0, p = put(E, V3(P.pos.x + v.x * fl * q + Math.cos(a) * r, 0, P.pos.z + v.z * fl * q + Math.sin(a) * r), 60); if (!L.length) continue; blow(E, p, 345, fl, 0.95, RED, 0, 23, { kind: 0, r0: 238 }); S.used.add(L[0].i); const c = loc(E, p); R.cue('hoopup', [L[0].i, num(c[0]), num(c[1]), num(frandRange(-80, 80)), num(fl * 100), E.id]); void G; }
    if (T > n * W + 0.34) C.done();
  },
  // into the gold and round you under it, and up out of it over the place where you are
  GltSwim(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; const g = (p) => ground(E, p).y, DEEP = 640, FIN = ph > 2 ? 322 : 418; if (S.m === undefined) { S.m = 'dive'; S.st = 0; S.n = 0; const P = who(E, S), w = to(E, P), l = len(w), d = flat(w), e = Math.random() < 0.5 ? -1 : 1, s = left(d).multiplyScalar(e); S.e = e; S.d = flat(l > 1300 ? d : d.clone().multiplyScalar(0.25).add(s)); S.a = E.pos.clone(); S.b = put(E, S.a.clone().addScaledVector(S.d, 640), 160); S.d = flat(V3(S.b.x - S.a.x + 0.01, 0, S.b.z - S.a.z)); }
    const t = T - S.st, P = who(E, S);
    if (S.m === 'dive') { E.act = { n: 'dive', t }; aim(E, S.d, 4000); if (t < 0.34) { E.stop(); return; } const [u, h] = WAY.dive(t); if (!S.up) { S.up = true; G.audio.playAt('S_GoldHop', E.pos, 1, 0.8); spray(G, E.feet(), 14, 420, { s: 24 }); } const x = S.a.x + (S.b.x - S.a.x) * u, z = S.a.z + (S.b.z - S.a.z) * u; fly(E, x, g(V3(x, 0, z)) + h, z); if (t > 1.0) { S.m = 'swim'; S.st = T; S.T = [1.5, 1.2, 1.0][ph - 1]; } return; }
    // round you, only his crown out. Then it goes under
    if (S.m === 'swim') { E.act = { n: 'swim', t }; const w = to(E, P), l = len(w) || 1, d = flat(w), s = left(d).multiplyScalar(S.e), k = clamp((l - 820) / 500, -1, 1), v = 1250 * clamp(t / 0.3, 0, 1); let q = flat(s.clone().multiplyScalar(1 - Math.abs(k) * 0.8).addScaledVector(d, k)); let p = E.pos.clone().addScaledVector(q, v * dt), c = put(E, p, 160); if (c.distanceTo(p) > 1) { S.e = -S.e; p = c; } S.h = S.h ? S.h.lerp(q, Math.min(1, dt * 6)) : q; aim(E, flat(S.h), 4000); const y = t > S.T ? (t - S.T) / 0.24 : 0; fly(E, p.x, g(p) - (DEEP + (FIN - DEEP) * clamp(t / 0.35, 0, 1)) - (DEEP - FIN) * y, p.z); if (y >= 1) { S.m = 'up'; S.st = T; } return; }
    // up out of it, over you and in again. The way he goes is marked before he comes
    if (S.m === 'up') {
      if (!S.k) { S.k = true; const v = P.vel || V3(), m = put(E, V3(P.pos.x + v.x * 0.5, 0, P.pos.z + v.z * 0.5), 60); let d = flat(V3(m.x - E.pos.x, 0, m.z - E.pos.z)); S.a = put(E, m.clone().addScaledVector(d, -760), 130); S.b = put(E, m.clone().addScaledVector(d, 760), 130); if (S.a.distanceTo(S.b) < 1000) { d = left(d); S.a = put(E, m.clone().addScaledVector(d, -760), 130); S.b = put(E, m.clone().addScaledVector(d, 760), 130); } S.d = flat(V3(S.b.x - S.a.x, 0, S.b.z - S.a.z)); S.w = [0.62, 0.5, 0.42][ph - 1]; lane(E, S.a, S.b, 165, S.w + BREACH * 0.46, 1.2, 0, 27); G.audio.playAt('S_CoinSlide', S.a, 1.2, 0.7); }
      aim(E, S.d, 4000); if (t < S.w) { E.act = { n: 'breach', t: 0 }; fly(E, S.a.x, g(S.a) - DEEP, S.a.z); if (E.puppet) E.puppet.yaw3 = Math.atan2(S.d.x, S.d.z); return; } const q = t - S.w; E.act = { n: 'breach', t: q }; const [u, h] = WAY.breach(q), x = S.a.x + (S.b.x - S.a.x) * u, z = S.a.z + (S.b.z - S.a.z) * u; fly(E, x, g(V3(x, 0, z)) + h, z); if (!S.bang) { S.bang = true; G.audio.playAt('S_GoldHop', S.a, 1.2, 0.6); G.shakeAt(S.a, 700); }
      if (q >= BREACH) { S.n++; S.k = S.bang = false; S.st = T; if (S.n >= ph) S.m = 'out'; } return;
    }
    // and out
    if (!S.o) { S.o = true; const w = to(E, P), l = len(w), d = flat(w); S.p = clear(E, l > 900 ? E.pos.clone().addScaledVector(d, Math.min(700, l - 640)) : l < 420 ? E.pos.clone().addScaledVector(d, -260) : E.pos.clone(), 200); if (E.puppet) E.puppet.yaw3 = Math.atan2(P.pos.x - S.p.x, P.pos.z - S.p.z); }
    aim(E, flat(to(E, P))); if (t < 0.18) { E.act = { n: 'rise', t: 0 }; fly(E, S.p.x, g(S.p) - DEEP, S.p.z); return; } const q = t - 0.18; E.act = { n: 'rise', t: q }; if (q < 0.42) fly(E, S.p.x, g(S.p) + WAY.rise(q)[1], S.p.z); else if (!S.dn) { S.dn = true; down(E, S.p); G.audio.playAt('S_GoldLand', E.pos, 1, 1.1); G.shakeAt(E.pos, 500); } else E.stop(); if (q > 0.86) C.done();
  },
  // the sceptre: up out of the gold and to him, wherever it stands
  GltPeg(E, dt, C, S) {
    const T = E.bossT, G = E.game, R = rule(E), Q = R && R.peg; if (S.on === undefined) { if (!Q || Q.busy || Q.lay) { E.ownNext = 'GltHurl'; E.bossTimer = Math.min(E.bossTimer, 0.05); return C.done(); } S.on = true; if (R.cue) R.cue('pegin', E.id); }
    const t = T, P = who(E, S); E.act = { n: 'peg', t }; if (t < 1.0) { S.d = flat(to(E, P, 0.5)); aim(E, S.d); } if (t > 0.72 && t < 1.14) step(E, S.d, 420); else E.stop();
    if (!S.go && t > 1.0) { S.go = true; const l = clamp(len(to(E, P, 0.4)), 620, 2800), a = put(E, E.pos.clone().addScaledVector(S.d, l - 330), 60), b = put(E, a.clone().addScaledVector(S.d, 680), 60), fl = 0.95; lane(E, a, b, 165, 1.27 - t + fl + 0.12, 1.35, 0, 25); const p = loc(E, a), q = loc(E, b); if (R.cue) R.cue('pegup', [num(p[0]), num(p[1]), num(q[0]), num(q[1]), num((1.27 - t) * 100), num(fl * 100), E.id]); G.audio.playAt('S_GiltLaugh', E.pos, 0.8, 1); }
    if (t > 1.86) C.done();
  },
  // his crown: it comes rolling, and he drives it like a stone; but it does not lie down where it stops
  GltTop(E, dt, C, S) {
    const T = E.bossT, G = E.game, R = rule(E), HIT = 0.6; E.stop(); const P = who(E, S); if (S.hit === undefined) { if (!R || !R.top || R.top.on) return C.done(); S.hit = 0.5 + HIT; S.d = flat(to(E, P, 0.4)); S.f = V3(-S.d.z, 0, S.d.x); const s = loc(E, E.pos.clone().addScaledVector(S.f, REACH)); R.cue('topin', [num(s[0]), num(s[1]), num((S.hit - 0.1) * 100)]); G.audio.playAt('S_GiltLaugh', E.pos, 0.9, 1); }
    const at = S.hit - T, q = HIT - at; E.act = q < 0 ? { n: 'call', t: Math.min(0.42, q + 0.5) } : { n: 'stroke', t: q }; aim(E, S.f, 4000); if (!S.go && at <= 0) { S.go = true; const s = E.pos.clone().addScaledVector(S.f, REACH), d = flat(V3(P.pos.x - s.x, 0, P.pos.z - s.z)), p = loc(E, s); R.cue('topgo', [num(p[0]), num(p[1]), num(d.x * 1000), num(d.z * 1000)]); G.shakeAt(E.pos, 420); }
    if (T > S.hit + 0.5) C.done();
  },
};
export function giltPick(E, dist, ph, kids, add) {
  const G = E.game, T = G.time, P = G.net.targetOf ? G.net.targetOf(E) || G.player : G.player, d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z), close = d < 720, far = d > 1700, R = rule(E); void dist; void kids;
  add('GltCombo', close ? 4 : d < 1150 ? 2.4 : 0); add('GltHurl', close ? 1.4 : far ? 2 : 2.4); if (stoneFor(E, P)) add('GltStroke', close ? 0.7 : 2.6); add('GltHoops', close ? 0.7 : far ? 1.4 : 2.4); if (!(E.swimAt > T)) add('GltSwim', close ? 1.4 : far ? 3.6 : 2); if (R && R.peg && !R.peg.busy && !R.peg.lay && !(E.pegAt > T)) add('GltPeg', close ? 0.7 : 2.2); if (ph > 2 && R && R.top && !R.top.on && !(E.topAt > T)) add('GltTop', 3);
}
// what of a hit he feels: his face most; the more of his gold is gone, the softer he is
export function giltHit(E, dmg, dir, role) { const n = Math.min(PLATES, E.offN || 0); void dir; if (role === 'Head') { E.hitMark = 'crit'; return dmg * (1.35 + 0.02 * n); } if (role === 'Hat') return dmg * (0.8 + 0.02 * n); return dmg * (0.88 + 0.022 * n); }
// every machine, every frame
const COINS = (G, p, n, v, s = 24, spread = 60) => spray(G, p, n, v, { s, spread });
export function giltTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, P = G.player, a = E.act, T = G.time, R = rule(E), ph = E.phase || 1, n = a ? a.n : '';
  if (!E.remote) {
    const m = E.bossAttack >= 0 ? E.attackName() : ''; if (m === 'GltPeg') E.pegAt = T + 13; if (m === 'GltSwim') E.swimAt = T + 8; if (m === 'GltTop') E.topAt = T + 20;
    if (E.collides === false && (E.phaseT > 0 || (m !== 'GltHurl' && m !== 'GltSwim'))) down(E); if (E.bossAttack < 0 && !(E.enterT > 0) && !(E.phaseT > 0)) E.bossMoveOverride = WALK[ph - 1];
  }
  // his gold: a piece of it for every fourteenth part of him; and how he carries himself, by his thirds
  const f = clamp(E.health / Math.max(1, E.maxHealth), 0, 1), want = Math.min(PLATES, Math.floor((1 - f) * (PLATES + 1.6))); E.offN = want; if (R && R.shed) R.shed(E, Q, want, f); Q.mood += clamp(ph - 1 - Q.mood, -dt * 1.8, dt * 1.8); Q.look = !P.dead && !a ? P.pos : null; if (!B || !B.feet) return;
  const F = B.feet, fl = G.zoneZ(F.x, F.z), at = () => V3(F.x, fl + 14, F.z), yw = B.yaw3 || 0, hd = V3(Math.sin(yw), 0, Math.cos(yw));
  // a foot of his comes down
  if (Q.stepped !== null && Q.stepped !== undefined) { const q = Q.gait.F[Q.stepped], k = Q.gait.k, p = V3(q.x, fl + 10, q.z); G.audio.playAt('S_GoldStep', p, 0.45 + 0.4 * k, 0.92 + 0.16 * Math.random()); if (k > 0.3) { G.fx.dust(p, DUST, 70); COINS(G, p, 4, 240, 20, 30); } Q.stepped = null; }
  // the hammer, dragged: it ploughs the gold up
  if (Q.mood > 1.5 && !a && Q.gait.k > 0.4 && (E.drT = (E.drT || 0) - dt) <= 0) { E.drT = 0.06; const p = Q.at('head', (Math.random() - 0.5) * 20, 0, (Math.random() - 0.5) * 110, B.rootMatrix()); p.y = fl + 12; COINS(G, p, 2, 260, 22, 20); if ((E.drS = (E.drS || 0) - 0.06) <= 0) { E.drS = 0.42; G.audio.playAt('S_CoinSlide', p, 0.45, 0.8 + 0.1 * Math.random()); } }
  // under it: his crown goes through the gold like a fin, and throws it up to both sides
  if (n === 'swim' && a.t > 0.12 && F.y > fl - 520) { if ((E.wkT = (E.wkT || 0) - dt) <= 0) { E.wkT = 0.045; const s = V3(hd.z, 0, -hd.x); for (const e of [-1, 1]) COINS(G, at().addScaledVector(s, e * 70).addScaledVector(hd, 60), 2, 380, 26, 30); G.fx.dust(at(), DUST, 130); } if ((E.wkS = (E.wkS || 0) - dt) <= 0) { E.wkS = 0.24; G.audio.playAt('S_CoinSlide', at(), 1.0, 0.75 + 0.2 * Math.random()); } }
  // in, and out
  { const u = F.y + 150 < fl; if (E.sunk !== undefined && u !== E.sunk && (n === 'dive' || n === 'breach' || n === 'rise' || n === 'roar' || n === 'bald')) { const p = at(); COINS(G, p, 34, 820, 34, 130); COINS(G, p, 16, 480, 26, 60); G.fx.dust(p, DUST, 330); G.audio.playAt('S_CoinRain', p, 1.3, 0.8 + 0.15 * Math.random()); if (u) G.audio.playAt('S_GoldLand', p, 1, 0.75); G.shakeAt(p, 620); } E.sunk = u; }
  // there is no walking through him
  if (!P.dead && n !== 'breach' && n !== 'dive' && n !== 'fetch') { const dx = P.pos.x - F.x, dz = P.pos.z - F.z, d = Math.hypot(dx, dz), r = n === 'swim' ? 150 : 172; if (d < r && P.pos.y < F.y + 600 && P.pos.y > F.y - 40) { const k = d > 1 ? r / d : 1; P.pos.x = F.x + (d > 1 ? dx : r) * k; P.pos.z = F.z + dz * k; } }
}
// how his blows look where they land. 20 a stone going by; 21 the hammer, flat; 22 the hammer, down; 23 a ring; 24 himself; 25 the sceptre; 26 the hammer out of the air; 27 himself, over you
const clods = (G, at, n, v, s = 26) => spray(G, at, n, v, { s, spread: 44, up: 1 }), along = (H, f) => { const q = H.sh, y = q ? q.yaw : 0; for (let i = 0; i < 9; i++) { const u = (i / 4 - 1) * H.radius * 0.92; f(H.pos.clone().add(V3(Math.cos(y) * u, 0, Math.sin(y) * u))); } };
LOOKS[20] = { top: 235, hit(G, H) { clods(G, H.pos, 5, 380, 20); } };
LOOKS[21] = { top: 188, jump: true, hit(G, H) { const q = H.sh; for (let i = 0; i < 14; i++) { const a = q ? q.yaw + (i / 13 * 2 - 1) * q.half : i / 14 * 6.283; clods(G, H.pos.clone().add(V3(Math.cos(a) * H.radius * 0.8, 0, Math.sin(a) * H.radius * 0.8)), 1, 260, 18); } } };
LOOKS[22] = { hit(G, H) { G.fx.dust(H.pos.clone().add(V3(0, 20, 0)), DUST, H.radius * 1.2); clods(G, H.pos, 20, 720, 40); G.audio.playAt('S_HammerDown', H.pos, 1.3, 0.95 + 0.1 * Math.random()); const R = G.descent && G.descent.rule; if (R && R.divot) R.divot(H.pos, 0.8); } };
LOOKS[23] = { hit(G, H) { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, p = H.pos.clone().add(V3(Math.cos(a) * 296, 8, Math.sin(a) * 296)); clods(G, p, 1, 300, 22); if (i % 3 === 0) G.fx.dust(p, DUST, 90); } G.audio.playAt('S_RingIn', H.pos, 1, 0.95 + 0.12 * Math.random()); } };
LOOKS[24] = { hit(G, H) { G.fx.dust(H.pos.clone().add(V3(0, 20, 0)), DUST, H.radius * 1.3); clods(G, H.pos, 22, 640, 36); G.audio.playAt('S_GoldLand', H.pos, 1.3, 0.95 + 0.1 * Math.random()); G.fx.sparks(H.pos.clone().add(V3(0, 40, 0)), UP, GOLD, 8); const R = G.descent && G.descent.rule; if (R && R.divot) R.divot(H.pos, 1); } };
LOOKS[25] = { hit(G, H) { along(H, (p) => { G.fx.dust(p.add(V3(0, 20, 0)), DUST, 150); clods(G, p, 5, 520, 30); }); } };
LOOKS[26] = { hit(G, H) { LOOKS[22].hit(G, H); G.fx.sparks(H.pos.clone().add(V3(0, 40, 0)), UP, GOLD, 10); G.shakeAt(H.pos, 900); } };
LOOKS[27] = { hit() {} };
