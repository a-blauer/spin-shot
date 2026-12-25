// (NOTES 476) What is about to land on the place you stand in. Looking up at a boss you do not see the floor under you, and the marks are on the
// floor; so the display (hud_play.js drawDanger) puts a soft light along the bottom of the screen for as long as you stand in one, stronger the
// sooner it lands. No words, no sound. Two kinds of mark are asked: the Behemoths' and the pike's (beh.js Mark: discs, lanes, pieces of a disc;
// red to get out of, yellow to jump), and everybody else's (entities.js Hazards.marker: discs).
export const LIVE = new Set();   // the marks of beh.js that are on the floor now
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), R = { k: 0, x: 0, jump: false }, O = { d: 0, x: 0, z: 0 };

// how far inside a mark a place is, (dx, dz) from its middle, and which way the nearest way out lies (O). Less than nothing: outside
function inside(m, dx, dz) {
  const c = Math.cos(m.yaw), s = Math.sin(m.yaw), u = dx * c + dz * s, v = dz * c - dx * s;
  if (m.kind === 1) { const a = m.r - Math.abs(u), b = m.w - Math.abs(v); if (b < a) { O.d = b; O.x = -s * Math.sign(v || 1); O.z = c * Math.sign(v || 1); } else { O.d = a; O.x = c * Math.sign(u || 1); O.z = s * Math.sign(u || 1); } return O.d; }
  const q = Math.hypot(u, v) || 1; O.d = m.r - q; O.x = dx / q; O.z = dz / q;
  if (m.r0 && q - m.r0 < O.d) { O.d = q - m.r0; O.x = -dx / q; O.z = -dz / q; }
  if (m.kind === 2) { const an = Math.atan2(v, u), e = (m.half - Math.abs(an)) * q; if (e < O.d) { const n = an >= 0 ? 1 : -1; O.d = e; O.x = (-s * u - c * v) / q * n; O.z = (c * u - s * v) / q * n; } }
  return O.d;
}
// k: 0 nothing, to 1, now. x: on which side of you the worst of it is, -1 left to 1 right (away from there is out). jump: it is to be jumped
export function underfoot(g) {
  const P = g.player; if (!P || P.dead) return null; const feet = P.pos.y - 90, cy = Math.cos(P.yaw), sy = Math.sin(P.yaw); let best = 9; R.k = 0;
  const take = (left, d, ox, oz, jump) => { if (left >= best) return; best = left; const t = clamp(1 - left / 1.4, 0, 1); R.k = (0.42 + 0.58 * t * t) * clamp(d / 80, 0.25, 1); R.x = clamp(-(ox * cy - oz * sy), -1, 1) * clamp(1.15 - d / 700, 0.2, 1); R.jump = jump; };
  for (const m of LIVE) {
    const p = m.G.position, up = feet - p.y; if (up > 420 || up < -260) continue; const d = inside(m, P.pos.x - p.x, P.pos.z - p.z); if (d < -20) continue; const { x, z } = O, left = m.life - m.age;
    if (m.jump) { const F = g.descent && g.descent.raid, bar = F && F.bar !== undefined ? F.bar : 9; if (up > 95) continue; if (left > 0) take(Math.min(left + 0.35, bar), d + 60, x, z, true); else if (bar < 0.75) take(bar, d + 60, x, z, true); }
    else if (left > 0) take(left, d + 20, x, z, false); else if (m.tail > 0.7 && m.age < m.life + m.tail - 0.2) take(0.35, d + 20, x, z, false);
  }
  for (const H of g.hazards.list) if (H.kind === 'Marker' && !H.done && H.age < H.delay) { const dx = P.pos.x - H.pos.x, dz = P.pos.z - H.pos.z, q = Math.hypot(dx, dz) || 1; if (q > H.radius + 30 || P.pos.y > H.pos.y + 400 || P.pos.y < H.pos.y - 200) continue; take(H.delay - H.age, H.radius + 30 - q, dx / q, dz / q, false); }
  return best < 9 ? R : null;
}
