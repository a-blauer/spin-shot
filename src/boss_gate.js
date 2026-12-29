// (NOTES 533) What the Gatekeeper does with his key and his gate: his blows. (How he stands and moves, and the rest of what he does, is in bossact.js.)
// The user: they were much too easy to see coming and to step out of. Each was aimed when he began to draw back, a full second before it landed, and took the same time every time.
//   He goes on turning with you while he draws back, and leads you. He may hold it up there a moment longer. Only when he has made up his mind is the place marked, about half a second before it lands; from then on he does not turn, and he steps into it.
//   One blow goes into the next, two of them at first and up to four in his last third, and which comes next is settled only when the last has landed, by where you have got to:
//     smash    over his head and down. The key is in the floor then, and he may tear it out sideways, along the floor, to the side you stepped to (ripR, ripL: jump it)
//     sweep    round from his key hand; or from over his gate (sweepB); and back the other way (sweep2)
//     GateBash the gate in your face
//   The key thrown goes out along the floor, hangs there spinning, you do not know how long, and comes home by way of where you are. Or it stays where it struck, upright in the floor, and he comes over after it with the gate under his feet, and swings as he pulls it out.
import { V3, clamp, flat, ground, near, stride, nextGid, AMBER, veer } from './bosskit.js';
import { LOOKS } from './floorlooks.js';

const who = (E) => near(E)[0] || E.game.player, len = (v) => Math.hypot(v.x, v.z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), yawOf = (d) => Math.atan2(d.z, d.x);
const to = (E, P, k = 0) => { const v = P.vel || V3(); return V3(P.pos.x + v.x * k - E.pos.x, 0, P.pos.z + v.z * k - E.pos.z); }, off = (d, a) => { const b = Math.atan2(d.x, d.z) + a; return V3(Math.sin(b), 0, Math.cos(b)); };
const aim = (E, d) => { E.aimAt = E.pos.clone().addScaledVector(d, 1600); }, open = (E, p) => { const D = E.game.descent; return !(D && D.openAt) || D.openAt(p.x, p.z); }, gate = (E) => !E.mx || E.mx.plates === undefined || E.mx.plates > 0;
const mark = (E, at, r, delay, k, gid, look = 1, sh = null) => { const H = E.game.hazards.marker(ground(E, at), E.attackDamage * k, r, Math.max(0.05, delay), AMBER, look, sh); if (H) { H.label = E.boss.name; if (gid) H.gid = gid; } return H; };
// how far along d he can step, up to l, and still stand somewhere
const room = (E, d, l) => { for (const k of [1, 0.7, 0.4]) if (open(E, E.pos.clone().addScaledVector(d, l * k))) return l * k; return 0; };
const EARTH = [0.62, 0.56, 0.46], arc = (H, f) => { const q = H.sh; for (let i = 0; i < 9; i++) { const a = q ? q.yaw + (i / 8 * 2 - 1) * q.half * 0.94 : i / 9 * 6.283; f(H.pos.clone().add(V3(Math.cos(a) * H.radius * 0.8, 14, Math.sin(a) * H.radius * 0.8)), i); } };
// what is seen where they land: 31 the key going by; 32 the key torn along the floor (jump it)
LOOKS[31] = { hit(G, H) { arc(H, (p, i) => { if (i % 2 === 0) G.fx.dust(p, EARTH, 90); }); } };
LOOKS[32] = { top: 176, jump: true, hit(G, H) { arc(H, (p) => { G.fx.dust(p, EARTH, 130); for (let i = 0; i < 3; i++) G.fx.add({ pos: p.clone(), vel: V3((Math.random() - 0.5) * 420, 260 + Math.random() * 380, (Math.random() - 0.5) * 420), gravity: 1100, life: 0.8, size0: 26, size1: 10, c0: [0.6, 0.54, 0.45, 1], c1: [0.45, 0.4, 0.33, 0.2], tex: 'FX_Puff' }); }); G.audio.playAt('S_HitWall', H.pos, 1.1, 0.7, 0.1); } };

// a: where in its pose the strike begins, h where it lands, e from where the next can start, end; step how far he goes into it, at how far before him it should land; off where a blow that follows another begins (he is half way there already)
const BLOW = {
  smash: { a: 0.82, h: 1.0, e: 1.2, end: 1.95, step: 460, at: 440, off: 0.3 }, sweep: { a: 0.72, h: 0.85, e: 1.08, end: 1.62, step: 400, at: 400, off: 0.42, dir: 1 }, sweepB: { a: 0.66, h: 0.79, e: 1.0, end: 1.5, step: 400, at: 400, off: 0.34, dir: -1 },
  sweep2: { a: 0.3, h: 0.44, e: 0.66, end: 1.16, step: 340, at: 400, off: 0.04, dir: -1 }, ripR: { a: 0.13, h: 0.23, e: 0.42, end: 0.95, step: 0, at: 0, off: 0, rip: 1 }, ripL: { a: 0.13, h: 0.23, e: 0.42, end: 0.95, step: 0, at: 0, off: 0, rip: -1 },
};
const MARK = [0.64, 0.6, 0.56], QUICK = [1.1, 1.3, 1.45], MOST = [2, 3, 4], GOES = [0.75, 0.84, 0.88], third = (E) => (E.phase || 1) - 1;
function begin(E, S, n, first) {
  const K = BLOW[n], ph = third(E), o = first ? 0 : K.off, r = Math.random(), hold = K.rip ? 0 : first ? (r < 0.42 ? 0 : r < 0.78 ? 0.18 + 0.2 * Math.random() : 0.42 + 0.2 * Math.random()) : r < 0.6 ? 0 : 0.14 + 0.2 * Math.random();
  S.b = n; S.st = E.bossT; S.off = o; S.th = Math.max(MARK[ph] + 0.04, (K.a - o) / QUICK[ph] + K.h - K.a) + hold; S.tr = S.th - (K.h - K.a); S.dr = S.tr - hold; S.tm = S.th - MARK[ph]; S.mk = S.sw = S.hd = false; S.v = 0; if (!K.rip) S.d = null; E.game.audio.playAt('S_Attack', E.pos, first ? 1 : 0.7, 0.5 + 0.2 * Math.random());
}
// where you are when a blow has landed says what comes after it
function follow(E, S) {
  const ph = third(E), P = who(E); if (S.n >= MOST[ph] || P.dead || Math.random() > GOES[ph]) return null; const v = to(E, P, 0.15), l = len(v), a = wrap(Math.atan2(v.x, v.z) - Math.atan2(S.d.x, S.d.z)), L = [], add = (n, w) => L.push([n, w]); if (l > 1150) return null;
  if (S.b === 'smash') { if (Math.abs(a) > 0.2 && Math.abs(a) < 1.9 && l < 740) add(a > 0 ? 'ripR' : 'ripL', 5); add('sweepB', 1.5); add('smash', 1.1); } else if (S.b === 'sweep' || S.b === 'ripL') { add('sweep2', 3); add('smash', 1.7); } else { add('smash', 2.2); add('sweep', 2.2); }
  if (gate(E) && l < 470 && S.b !== 'smash') add('bash', 1.3); let r = Math.random() * L.reduce((s, q) => s + q[1], 0); for (const [n, w] of L) if ((r -= w) <= 0) return n; return L[0][0];
}
function string(E, S, C, first) {
  const T = E.bossT, G = E.game, P = who(E); if (!S.b) { S.n = 1; begin(E, S, first, !E.ownQuick); E.ownQuick = false; }
  const K = BLOW[S.b], t = T - S.st, ph = third(E), draw = t < S.dr, held = !draw && t < S.tr, ta = draw ? S.off + (K.a - S.off) * t / S.dr : held ? K.a - 0.012 + 0.012 * Math.sin(T * 38) : K.a + t - S.tr;
  E.act = { n: S.b, t: ta, v: draw ? (K.a - S.off) / S.dr : held ? 0 : 1 };
  if (!S.d || (t < S.tm && !K.rip)) { S.d = flat(to(E, P, (S.th - t) * 0.55)); aim(E, S.d); }   // he turns with you, and leads you
  if (!S.mk && t >= S.tm) {   // he has made up his mind
    S.mk = true; const w = S.th - t, gid = nextGid(), soft = S.n > 1 ? 0.8 : 1, go = K.step ? room(E, S.d, clamp(len(to(E, P, w * 0.55)) - K.at, 0, K.step)) : 0, at = E.pos.clone().addScaledVector(S.d, go); S.v = go / Math.max(0.1, w - 0.03);
    if (S.b === 'smash') [[430, 205], [705, 172], ...(ph > 0 ? [[950, 155]] : []), ...(ph > 1 ? [[1190, 145]] : [])].forEach(([r, q], i) => mark(E, at.clone().addScaledVector(S.d, r), q, w + i * 0.07, (i ? 0.8 : 1) * soft, gid));
    else if (K.rip) mark(E, E.pos, 600, w, 0.65, gid, 32, { kind: 2, half: 0.92, yaw: yawOf(off(S.d, K.rip * 0.95)), dir: -K.rip }); else mark(E, at, 560, w, 0.86 * soft, gid, 31, { kind: 2, half: 1.22, yaw: yawOf(S.d), dir: K.dir });
  }
  if (S.mk && t < S.th - 0.02 && S.v > 40) stride(E, S.d, S.v); else E.stop();
  if (!S.sw && t > S.tr) { S.sw = true; G.audio.playAt('S_Dash', E.pos, 1.2, S.b === 'smash' ? 0.42 : 0.52 + 0.08 * Math.random()); }
  if (!S.hd && t > S.th) { S.hd = true; const p = E.pos.clone().addScaledVector(S.d, 380); if (S.b === 'smash') { G.audio.playAt('S_Slam', p, 1.2, 0.55); G.audio.playAt('S_HitWall', p, 1, 0.5); G.shakeAt(p, 1000); } else G.shakeAt(E.pos, K.rip ? 620 : 420); }
  if (t > S.th + K.e - K.h) {
    if (S.nx === null || S.nx === undefined) { S.nx = E.tryNext || follow(E, S) || ''; if (S.nx === 'bash') { E.ownNext = 'GateBash'; E.bossTimer = 0.02; C.done(); return; } if (S.nx) { S.n++; const n = S.nx; S.nx = null; begin(E, S, n, false); return; } }
    if (S.nx === '') aim(E, flat(to(E, P)));   // (NOTES 555) nothing comes after it: he straightens up and turns to where you are
    if (ta > K.end) { if (len(to(E, P)) > 1150 && Math.random() < 0.4) { E.ownNext = Math.random() < 0.6 ? 'KeyThrow' : 'GateVault'; E.bossTimer = Math.min(E.bossTimer, 0.2); } C.done(); }
  }
}

// ---- the key in the air. q: where it was let go, where it gets to, the point its way home bends to, how long it hangs there (hundredths of a second), 1 if it stays there upright in the floor. Everybody works its place out from the same numbers (net.js sends them)
export const OUT = 0.36, HOME = 0.56, KM = 70;   // KM: how far along it its middle is, in the sculpt's centimetres
const ez = (u) => u * u * (1.6 - 0.6 * u);
export function keyFly(q, u, hand, E) {   // [its middle x, z, how high over the floor, yaw, pitch], in the world
  const [ax, az, fx, fz, cx, cz, hc, stay] = q, hang = hc / 100;
  if (u < OUT) { const k = 1 - (1 - u / OUT) ** 1.7; return [ax + (fx - ax) * k, az + (fz - az) * k, 84, -38 * u, 0]; }
  if (stay) { const w = Math.max(0, 1 - (u - OUT) / 0.5); return [fx, fz, 96, Math.atan2(fx - ax, fz - az), 1.30 + 0.16 * w * Math.sin((u - OUT) * 46)]; }
  if (u < OUT + hang) return [fx, fz, 84 + 10 * Math.sin((u - OUT) * 9), -38 * u, 0];
  const s = ez(Math.min(1, (u - OUT - hang) / HOME)), a = (1 - s) ** 2, b = 2 * s * (1 - s), c = s * s; return [fx * a + cx * b + hand.x * c, fz * a + cz * b + hand.z * c, 84 + 60 * c, -38 * u, 0];
}
export const keyMoves = (q, u) => u < OUT || (!q[7] && u < OUT + q[4 + 2] / 100 + HOME);

export const GATE_MOVES = {
  KeySmash(E, dt, C, S) { string(E, S, C, 'smash'); },
  KeySweep(E, dt, C, S) { if (!S.f) S.f = Math.random() < 0.5 ? 'sweep' : 'sweepB'; string(E, S, C, S.f); },
  // close in: the gate, in your face. Something mostly comes straight after it
  GateBash(E, dt, C, S) {
    const T = E.bossT, G = E.game, P0 = who(E), HIT = [0.78, 0.74, 0.7][third(E)], LOCK = 0.18; E.act = T < HIT - 0.08 ? { n: 'bash', t: T * 0.42 / (HIT - 0.08), v: 0.42 / (HIT - 0.08) } : { n: 'bash', t: 0.42 + T - HIT + 0.08, v: 1 };
    if (T < LOCK || !S.d) { S.d = flat(to(E, P0, 0.3)); aim(E, S.d); } if (!S.on) { S.on = true; S.hits = new Set(); G.audio.playAt('S_Attack', E.pos, 0.9, 0.8); }
    if (!S.mk && T >= LOCK) { S.mk = true; S.go = room(E, S.d, clamp(len(to(E, P0, 0.25)) - 150, 120, 520)); S.v = S.go / 0.2; const L = S.go + 330; mark(E, E.pos.clone().addScaledVector(S.d, L / 2), L / 2, HIT - T, 0, 0, 1, { kind: 1, w: 160, yaw: yawOf(S.d) }); }
    if (T > HIT - 0.12 && T < HIT + 0.1) { stride(E, S.d, S.v); for (const P of near(E)) { if (S.hits.has(P)) continue; const dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, f = dx * S.d.x + dz * S.d.z, r = Math.abs(dx * S.d.z - dz * S.d.x); if (f > -40 && f < 330 && r < 185 && P.pos.y < E.pos.y + E.half) { S.hits.add(P); P.receiveDamage(E.attackDamage * 0.7, E, true); if (P.applyKnockback) P.applyKnockback(S.d.clone().multiplyScalar(1150).add(V3(0, 380, 0))); G.audio.playAt('S_HitWall', P.pos, 1, 0.7); G.audio.playAt('S_Slam', P.pos, 1, 0.9); } } } else { E.stop(); if (T > HIT + 0.12) aim(E, flat(to(E, P0))); }
    if (T > HIT + 0.3) { if (Math.random() < 0.8) { const l = len(to(E, P0)); E.ownNext = l < 700 ? 'KeySweep' : l < 1200 ? 'KeySmash' : 'KeyThrow'; E.ownQuick = l < 1200; E.bossTimer = 0.02; } C.done(); }
  },
  KeyThrow(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = third(E), P = who(E);
    if (!S.on) { S.on = true; const r = Math.random(), hold = r < 0.45 ? 0 : 0.14 + 0.32 * Math.random(); S.dr = 0.62 / QUICK[ph]; S.tr = Math.max(0.5, S.dr + hold); S.go = S.tr + 0.1; S.tm = S.go - 0.42; S.stay = Math.random() < [0.3, 0.42, 0.5][ph] ? 1 : 0; S.hang = S.stay ? 0 : 0.24 + 0.4 * Math.random(); S.h = [new Set(), new Set()]; G.audio.playAt('S_Attack', E.pos, 1, 0.75); }
    // drawn back, and let go
    if (T < S.go) {
      E.stop(); const d = T < S.dr, h = !d && T < S.tr; E.act = { n: 'cast', t: d ? 0.62 * T / S.dr : h ? 0.61 + 0.012 * Math.sin(T * 38) : 0.62 + T - S.tr, v: d ? 0.62 / S.dr : h ? 0 : 1 };
      if (T < S.tm || !S.d) { S.d = flat(to(E, P, (S.go - T) * 0.8 + 0.2)); aim(E, S.d); }
      else if (!S.mk) { S.mk = true; const l = clamp(len(to(E, P, 0.5)) + 280, 760, 1650); let f = null; for (const k of [1, 0.85, 0.7, 0.55, 0.4]) { const p = E.pos.clone().addScaledVector(S.d, l * k); if (open(E, p) || k === 0.4) { f = p; break; } } S.f = f; const a = E.pos.clone().addScaledVector(S.d, 190), L = f.distanceTo(a); mark(E, a.lerp(f, 0.5), L / 2 + 90, S.go + OUT * 0.7 - T, 0, 0, 1, { kind: 1, w: 170, yaw: yawOf(S.d) }); }
      return;
    }
    const u = T - S.go, R = Math.round; if (!S.q) { const a = E.pos.clone().addScaledVector(S.d, 210); S.q = [R(a.x), R(a.z), R(S.f.x), R(S.f.z), R(S.f.x), R(S.f.z), R(S.hang * 100), S.stay]; G.audio.playAt('S_Dash', E.pos, 1.3, 0.45); }
    const hand = E.pos.clone().addScaledVector(S.d, 150), hang = S.q[6] / 100, back = OUT + hang, H = S.h[u < back ? 0 : 1];
    if (keyMoves(S.q, u)) {
      const [x, z] = keyFly(S.q, u, hand); if ((S.w = (S.w || 0) - dt) <= 0) { S.w = 0.13; G.audio.playAt('S_Blade', V3(x, E.pos.y, z), 0.6, 0.6); } if (Math.random() < dt * 34) G.fx.dust(V3(x, G.zoneZ(x, z) + 20, z), EARTH, 70);
      for (const Q of near(E)) { if (H.has(Q)) continue; const dx = Q.pos.x - x, dz = Q.pos.z - z; if (Math.hypot(dx, dz) < 195 && Q.pos.y - 90 < G.zoneZ(x, z) + 240) { H.add(Q); Q.receiveDamage(E.attackDamage * (u < back ? 0.86 : 0.75), E, true); if (Q.applyKnockback) Q.applyKnockback(flat(V3(dx, 0, dz)).multiplyScalar(420).add(V3(0, 360, 0))); G.audio.playAt('S_Slam', Q.pos, 1, 1); } }
    }
    if (!S.stay) {
      if (u > OUT * 0.6 && !S.bk) { S.d = veer(S.d, to(E, P), dt * 1.5); aim(E, S.d); }   // (NOTES 555) he comes round after you while it hangs out there
      E.stop(); E.act = u < OUT ? { n: 'cast', t: 0.72 + 0.4 * u / OUT, v: 0.4 / OUT, q: S.q, u } : u < back ? { n: 'cast', t: 1.18, v: 0, q: S.q, u } : u < back + HOME ? { n: 'cast', t: 1.24 + 0.48 * (u - back) / HOME, v: 0.48 / HOME, q: S.q, u } : { n: 'cast', t: 1.72 + u - back - HOME, v: 1 };
      if (!S.bk && u > back - 0.17) {   // and home by way of where you are
        S.bk = true; const v = P.vel || V3(), w = 0.17 + HOME * 0.62, g = V3(P.pos.x + v.x * w * 0.7, 0, P.pos.z + v.z * w * 0.7), m = V3((S.f.x + hand.x) / 2, 0, (S.f.z + hand.z) / 2), b = g.sub(m).multiplyScalar(2); if (len(b) > 2200) b.multiplyScalar(2200 / len(b)); S.q[4] = R(m.x + b.x); S.q[5] = R(m.z + b.z); G.audio.playAt('S_Unfit', V3(S.f.x, E.pos.y, S.f.z), 1, 0.6);
        for (let i = 1; i <= 9; i++) { const k = i / 10, [x, z] = keyFly(S.q, back + HOME * k, hand); mark(E, V3(x, 0, z), 165, back + HOME * k - u, 0, 0); }
      }
      if (!S.ct && u > back + HOME) { S.ct = true; G.audio.playAt('S_HitWall', E.pos, 0.9, 0.9); } if (u > back + HOME + 0.34) { const l = len(to(E, P)); if (ph > 0 && l < 900) { E.ownNext = 'KeySweep'; E.ownQuick = true; E.bossTimer = 0.02; } C.done(); }
      return;
    }
    // it stays where it struck, and he comes after it
    const CR = 0.26, AIR = 0.66, a0 = u - OUT; if (!S.st && a0 >= 0) { S.st = true; const p = V3(S.f.x, 0, S.f.z); G.audio.playAt('S_HitWall', p.setY(E.pos.y), 1.2, 0.6); G.fx.dust(ground(E, p), EARTH, 200); G.shakeAt(p, 420); S.a = E.feet(); S.b = ground(E, S.f.clone().addScaledVector(S.d, -130)); mark(E, S.b, 330, CR + AIR, 1.15, 0); }
    if (a0 < 0) { E.stop(); E.act = { n: 'cast', t: 0.72 + 0.4 * u / OUT, v: 0.4 / OUT, q: S.q, u }; return; }
    if (a0 < CR) { E.stop(); E.act = { n: 'leap0', t: a0, v: 1, q: S.q, u }; aim(E, S.d); return; }
    if (a0 < CR + AIR) { const k = (a0 - CR) / AIR; if (!S.up) { S.up = true; G.audio.playAt('S_SwingBig', E.pos, 1.3, 0.6); G.fx.dust(E.feet(), EARTH, 240); } E.act = { n: 'vault', t: k * 0.72, v: 0.72 / AIR, q: S.q, u }; aim(E, S.d); E.collides = false; E.airUp = true; E.pos.set(S.a.x + (S.b.x - S.a.x) * k, S.a.y + (S.b.y - S.a.y) * k + 1900 * k * (1 - k) + E.half, S.a.z + (S.b.z - S.a.z) * k); E.vel.set(0, 0, 0); E.stop(); return; }
    const z = a0 - CR - AIR; if (!S.dn) { S.dn = true; E.collides = true; E.airUp = false; E.pos.y = S.b.y + E.half; E.vel.set(0, 0, 0); G.audio.playAt('S_Slam', E.pos, 1.4, 0.5); G.audio.playAt('S_HitWall', E.pos, 1.1, 0.5); G.shakeAt(E.pos, 1100); G.fx.dust(E.feet(), EARTH, 440); }
    E.stop(); E.act = { n: 'vault1', t: z, v: 1, ...(z < 0.16 ? { q: S.q, u } : {}) }; if (z > 0.24) { E.ownNext = len(to(E, P)) < 1100 ? 'KeySweep' : 'KeySmash'; E.ownQuick = true; E.bossTimer = 0.02; C.done(); }
  },
};
