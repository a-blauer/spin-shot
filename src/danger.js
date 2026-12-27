// (NOTES 476) What is about to land on the place you stand in. Looking up at a boss you do not see the floor under you, and the marks are on the
// floor; so the display (hud_play.js drawDanger) puts a soft light along the bottom of the screen for as long as you stand in one, stronger the
// sooner it lands, and in a boss fight an arrow at the sight says which way is out. No words, no sound. Two kinds of mark are asked: the Behemoths' and the pike's (beh.js Mark: discs, lanes, pieces of a disc;
// red to get out of, yellow to jump), and everybody else's (entities.js Hazards.marker: discs, and since NOTES 516 the same shapes).
import { LOOKS } from './floorlooks.js';
export const LIVE = new Set();   // the marks of beh.js that are on the floor now
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), R = { k: 0, x: 0, jump: false, left: 9, f: 0 }, O = { d: 0, x: 0, z: 0 };

// how far inside a mark a place is, (dx, dz) from its middle, and which way the nearest way out lies (O). Less than nothing: outside
export const EDGE = O;
export function inside(m, dx, dz) {
  if (m.kind === 3) { const p = m.G.position; O.x = O.z = 0; return m.test(p.x + dx, p.z + dz) ? 60 : -99; }   // (NOTES 505) one that stops at whatever stands in its way
  const c = Math.cos(m.yaw), s = Math.sin(m.yaw), u = dx * c + dz * s, v = dz * c - dx * s;
  if (m.kind === 1) { const a = m.r - Math.abs(u), b = m.w - Math.abs(v); if (b < a) { O.d = b; O.x = -s * Math.sign(v || 1); O.z = c * Math.sign(v || 1); } else { O.d = a; O.x = c * Math.sign(u || 1); O.z = s * Math.sign(u || 1); } return O.d; }
  const q = Math.hypot(u, v) || 1; O.d = m.r - q; O.x = dx / q; O.z = dz / q;
  if (m.r0 && q - m.r0 < O.d) { O.d = q - m.r0; O.x = -dx / q; O.z = -dz / q; }
  if (m.kind === 2) { const an = Math.atan2(v, u), e = (m.half - Math.abs(an)) * q; if (e < O.d) { const n = an >= 0 ? 1 : -1; O.d = e; O.x = (-s * u - c * v) / q * n; O.z = (c * u - s * v) / q * n; } }
  return O.d;
}
// k: 0 nothing, to 1, now. x: on which side of you the worst of it is, -1 left to 1 right (away from there is out). jump: it is to be jumped.
// left: seconds until it lands. f: how much of its warning is over, 0 to 1
export function underfoot(g) {
  const P = g.player; if (!P || P.dead) return null; const feet = P.pos.y - 90, cy = Math.cos(P.yaw), sy = Math.sin(P.yaw); let best = 9; R.k = 0;
  const take = (left, d, ox, oz, jump, f) => { if (left >= best) return; best = left; R.left = left; R.f = f; const t = clamp(1 - left / 1.4, 0, 1); R.k = (0.42 + 0.58 * t * t) * clamp(d / 80, 0.25, 1); R.x = clamp(-(ox * cy - oz * sy), -1, 1) * clamp(1.15 - d / 700, 0.2, 1); R.jump = jump; };
  for (const m of LIVE) {
    const p = m.G.position, up = feet - p.y; if (up > 420 || up < -260) continue; const d = inside(m, P.pos.x - p.x, P.pos.z - p.z); if (d < -20) continue; const { x, z } = O, left = m.life - m.age;
    if (m.jump) { const F = g.descent && g.descent.raid, bar = F && F.bar !== undefined ? F.bar : 9; if (up > 95) continue; const n = left > 0 ? Math.min(left + 0.35, bar) : bar; if (left > 0 || bar < 0.75) take(n, d + 60, x, z, true, clamp(1 - n / 1.2, 0, 1)); }
    else if (left > 0) take(left, d + 20, x, z, false, m.age / m.life); else if (m.tail > 0.7 && m.age < m.life + m.tail - 0.2) take(0.35, d + 20, x, z, false, 1);
  }
  for (const H of g.hazards.list) if (H.kind === 'Marker' && !H.done && H.age < H.delay && !(H.sh && H.damage <= 0)) { const dx = P.pos.x - H.pos.x, dz = P.pos.z - H.pos.z, q = Math.hypot(dx, dz) || 1, K = LOOKS[H.look] || 0; if (q > H.radius + 30 || P.pos.y > H.pos.y + (K.top || 400) || P.pos.y < H.pos.y - 200) continue; if (H.sh) { const d = inside(H.sh, dx, dz); if (d < -20) continue; const { x, z } = O; take(H.delay - H.age, d + 20, x, z, !!K.jump, H.age / H.delay); continue; } take(H.delay - H.age, H.radius + 30 - q, dx / q, dz / q, !!K.jump, H.age / H.delay); }   // (NOTES 507) a low one is jumped
  return best < 9 ? R : null;
}

// (NOTES 484) The way out of it, for the arrow at the sight in a boss fight (hud_play.js drawWay): the shortest way to a place that nothing is about to
// land on and that nothing burns, not through a wall. The way it said last, and the way you are running already, count as a little shorter, so that it
// keeps to one. x, z: which way. left, f: as above. jump: stay, and jump. null: you stand well where you are, or there is no way out of it
const SP = [], W = { x: 0, z: 0, f: 0, left: 0, jump: false }, was = { t: -9, x: 0, z: 0, ok: false }, PAD = 36, FAR = 2000, GO = 45, TAU = Math.PI * 2; let sn = 0;
const lay = (k, x, z, r, w, r0, half, yaw, m = null) => { const q = SP[sn] || (SP[sn] = {}); sn++; q.k = k; q.m = m; q.x = x; q.z = z; q.r = r; q.w = w; q.r0 = r0; q.half = half; q.c = Math.cos(yaw); q.s = Math.sin(yaw); };
const covered = (x, z) => {
  for (let i = 0; i < sn; i++) {
    const q = SP[i], dx = x - q.x, dz = z - q.z; if (q.k === 3) { if (q.m.test(x, z)) return true; continue; } if (q.k === 1) { if (Math.abs(dx * q.c + dz * q.s) < q.r + PAD && Math.abs(dz * q.c - dx * q.s) < q.w + PAD) return true; continue; }
    const d2 = dx * dx + dz * dz; if (d2 > (q.r + PAD) ** 2 || (q.r0 > PAD && d2 < (q.r0 - PAD) ** 2)) continue;
    if (q.k === 2 && Math.abs(Math.atan2(dz * q.c - dx * q.s, dx * q.c + dz * q.s)) > q.half + PAD / Math.max(60, Math.sqrt(d2))) continue; return true;
  } return false;
};
export function wayOut(g, D) {
  const P = g.player, B = g.boss; if (!P || P.dead || !((B && !B.dead && !B.emerging) || (g.descent && g.descent.raid))) { was.ok = false; return null; } const px = P.pos.x, pz = P.pos.z, feet = P.pos.y - 90;
  if (!D && !g.hazards.list.some((H) => H.kind === 'Fire' && !H.done && Math.hypot(px - H.pos.x, pz - H.pos.z) < H.radius && Math.abs(feet - H.pos.y) < 60)) { was.ok = false; return null; }
  W.f = D ? D.f : 1; W.left = D ? D.left : 0; W.jump = !!D && D.jump; if (W.jump) { was.ok = false; return W; }
  if (!was.ok || g.time - was.t > 0.12 || g.time < was.t) {
    sn = 0; for (const m of LIVE) { if (m.jump) continue; const p = m.G.position, up = feet - p.y; if (up > 420 || up < -260 || (m.age >= m.life && !(m.tail > 0.7 && m.age < m.life + m.tail - 0.2))) continue; lay(m.kind, p.x, p.z, m.r, m.w, m.r0, m.half, m.yaw, m); }
    for (const H of g.hazards.list) if (!H.done && !(H.kind === 'Marker' && (LOOKS[H.look] && LOOKS[H.look].jump || H.sh && H.damage <= 0)) && (H.kind === 'Marker' ? H.age < H.delay && P.pos.y < H.pos.y + 400 && P.pos.y > H.pos.y - 200 : H.kind === 'Fire' && Math.abs(feet - H.pos.y) < 120)) { const q = H.kind === 'Marker' && H.sh; if (q) lay(q.kind, H.pos.x, H.pos.z, q.r, q.w, q.r0, q.half, q.yaw); else lay(0, H.pos.x, H.pos.z, H.radius, 0, 0, 0, 0); }
    const v = Math.hypot(P.vel.x, P.vel.z), N = g.navBlock && g.navW, open = (x, z) => !N || g.navFree(Math.floor((x - g.navOX) / g.navCell), Math.floor((z - g.navOY) / g.navCell)); let best = 1e9, bx = 0, bz = 0;
    for (let wall = 1; wall >= 0 && best > 1e8; wall--) for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU, x = Math.cos(a), z = Math.sin(a), more = (was.ok ? 70 * (1 - x * was.x - z * was.z) : 0) + (v > 150 ? 45 * (1 - (x * P.vel.x + z * P.vel.z) / v) : 0);
      for (let d = GO; d < FAR && d - GO + more < best; d += GO) { const u = px + x * d, w = pz + z * d; if (wall && d > 90 && !open(u, w)) break; if (covered(u, w)) continue; let lo = d - GO, hi = d; for (let k = 0; k < 4; k++) { const m = (lo + hi) / 2; if (covered(px + x * m, pz + z * m)) lo = m; else hi = m; } if (hi + more < best) { best = hi + more; bx = x; bz = z; } break; }
    }
    was.t = g.time; was.ok = best < 1e8; was.x = bx; was.z = bz;
  }
  if (!was.ok) return null; W.x = was.x; W.z = was.z; return W;
}
