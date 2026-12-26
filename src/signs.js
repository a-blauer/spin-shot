// (NOTES 508) What a boss is suffering from, under its bar: one sign for each thing that is on it, with a ring that runs out as it does, how many times over it is on, and the
// piece of its health that is as good as gone at the end of the bar. The host knows; everyone else is told (net.js).
import { sym } from './symbols.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const SIGN = { venom: ['venom', '#7fe04a'], blood: ['drop', '#f0453a'], burn: ['flame', '#ff9a2e'], cold: ['snow', '#9fe4ff'], shock: ['bolt', '#ffe45c'], weak: ['weak', '#d9a6ff'] };
// [what, how much longer, how many times over, the damage still to come], for each thing on it
export function signsOf(E, now) {
  if (E.remote) { const L = E.signs || [], a = now - (E.signsT || 0); const out = L.map(([k, t, n, d]) => [k, Math.max(0, t - a), n, d * clamp(1 - a / Math.max(0.1, t), 0, 1)]).filter((q) => q[1] > 0); if (E.shockT > now && !out.some((q) => q[0] === 'shock')) out.push(['shock', E.shockT - now, 1, 0]); return out; }
  const out = [], K = { venom: [0, 0, 0], blood: [0, 0, 0] }; if (E.bleedT > 0) for (const [d, t, v] of E.bleeds || [[E.bleedDps, E.bleedT, 0]]) { const q = K[v ? 'venom' : 'blood']; q[0] = Math.max(q[0], t); q[1]++; q[2] += d * t; }
  for (const k of ['venom', 'blood']) if (K[k][1]) out.push([k, ...K[k]]); if (E.burnT > 0) out.push(['burn', E.burnT, 1, E.burnDps * E.burnT * (E.armorK != null ? Math.min(1, E.armorK) : 1)]); if (E.slowT > 0 && E.slowAmt > 0.04) out.push(['cold', E.slowT, 1, 0]); if (E.shockT > now) out.push(['shock', E.shockT - now, 1, 0]); if (E.weakN > 0 && now - (E.weakT || -99) < 8) out.push(['weak', 8 - (now - E.weakT), E.weakN, 0]); return out;
}
// for the wire, and off it
export const pack = (E, now) => signsOf(E, now).map(([k, t, n, d]) => [k, Math.round(t * 10) / 10, n, Math.round(d)]);
export function unpack(E, L, now) { if (!Array.isArray(L)) return; E.signs = L.slice(0, 8).filter((q) => Array.isArray(q) && SIGN[q[0]]).map((q) => [q[0], clamp(+q[1] || 0, 0, 60), clamp(q[2] | 0, 0, 999), Math.max(0, +q[3] || 0)]); E.signsT = now; }
// in their place: x its left end, y the middle of the row. Each one comes in with a small jump, and gives a start when more of the same lands on it
const seen = new Map();
export function drawSigns(H, B, L, x, y, S, a, dt) {
  const g = H.g, r = 17 * S; if (seen.b !== B) { seen.clear(); seen.b = B; } for (const [k, t, n] of L) { let q = seen.get(k); if (!q) seen.set(k, (q = { in: 0, T: t, n, hit: 1 })); if (t > q.T || t > q.t + 0.2) { q.T = t; } if (n > q.n) q.hit = 1; q.n = n; q.t = t; q.on = true; } let i = 0;
  for (const [k, q] of seen) { q.in = clamp(q.in + (q.on ? dt * 6 : -dt * 5), 0, 1); q.hit = Math.max(0, q.hit - dt * 5); if (!q.on && q.in <= 0) { seen.delete(k); continue; } const c = x + r + i++ * 48 * S, [kind, col] = SIGN[k], s = (q.in < 1 ? 1.35 * q.in * (2 - q.in) - 0.35 * q.in ** 3 : 1) * (1 + 0.16 * q.hit), m = clamp((q.on ? q.t : 0) / Math.max(0.1, q.T), 0, 1);
    g.save(); g.globalAlpha = a * clamp(q.in * 1.6, 0, 1); g.beginPath(); g.arc(c, y, r * 1.12 * s, 0, 7); g.fillStyle = 'rgba(36,24,14,0.86)'; g.fill(); g.lineWidth = 3.6 * S * s; g.strokeStyle = 'rgba(120,92,58,0.55)'; g.beginPath(); g.arc(c, y, r * 1.12 * s, 0, 7); g.stroke(); g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(c, y, r * 1.12 * s, -Math.PI / 2, -Math.PI / 2 + 6.2832 * m); g.stroke(); g.restore();
    sym(g, kind, c, y, r * 0.60 * s, col, a * clamp(q.in * 1.6, 0, 1)); if (q.n > 1) H.tx('' + q.n, c + r * 0.98, y + r * 1.10, 15, '#fff4d8', 'center', { head: true, a: a * q.in }); q.on = false; }
}
// how much of its bar is as good as gone, and in which colour
export function coming(B, L) { let d = 0, m = 0, col = ''; for (const [k, , , x] of L) { d += x; if (x > m) { m = x; col = SIGN[k][1]; } } return d > 0 ? [clamp(d / Math.max(1, B.maxHealth), 0, 1), col] : null; }
