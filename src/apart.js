// (NOTES 606) Keeping a crowd apart: who pushes whom, and how far. It was done with lists of lists made anew for every step, the greatest heap of rubbish in the game (a quarter of a megabyte a picture with a full screen, and the clearing up was
// felt as a hitch). Now it is plain numbers in rows that stay: each creature's cell in a coarse grid (a cell wider than any two ordinary ones side by side), chained together through NEXT
const HB = 2048, HEAD = new Int32Array(HB), CS = 240; let CAP = 0, X, Y, Z, R, H, F, CX, CZ, NEXT; export let SX, SZ;
function room(n) { if (n <= CAP) return; CAP = Math.max(256, n * 2); const f = () => new Float64Array(CAP), i = () => new Int32Array(CAP); X = f(); Y = f(); Z = f(); R = f(); H = f(); SX = f(); SZ = f(); F = i(); CX = i(); CZ = i(); NEXT = i(); }
const slot = (x, z) => ((Math.imul(x, 73856093) ^ Math.imul(z, 19349663)) >>> 7) & (HB - 1);
let K = 0, BIG = 0;
function pair(a, b) {
  const fly = F[a] & F[b] & 1, dy = Y[b] - Y[a]; if ((dy < 0 ? -dy : dy) > (fly ? 150 : H[a] + H[b])) return; const dx = X[b] - X[a], dz = Z[b] - Z[a], rr = fly ? 235 : (R[a] + R[b]) * 0.9, d2 = dx * dx + dz * dz; if (d2 >= rr * rr || d2 < 1e-4) return;   // (NOTES 423) flyers give each other air
  const d = Math.sqrt(d2), push = (rr - d) * 0.5 * (fly ? K * 0.22 : K) / d, wa = F[a] & 2 ? 0.1 : F[b] & 2 ? 1.9 : 1, wb = 2 - wa; SX[a] -= dx * push * wa; SZ[a] -= dz * push * wa; SX[b] += dx * push * wb; SZ[b] += dz * push * wb;
}
function cell(a, x, z) { for (let b = HEAD[slot(x, z)]; b >= 0; b = NEXT[b]) if (CX[b] === x && CZ[b] === z) pair(a, b); }
// L: the n that are about. Afterwards SX, SZ say how far each is to be moved
export function apart(L, n, dt) {
  room(n); K = Math.min(1, dt * 12); BIG = 0;
  for (let i = 0; i < n; i++) { const E = L[i], p = E.pos; X[i] = p.x; Y[i] = p.y; Z[i] = p.z; R[i] = E.radius; H[i] = E.half; F[i] = (E.ai === 'Flyer' ? 1 : 0) | (E.isBoss ? 2 : 0); SX[i] = SZ[i] = 0; }
  if (n <= 24) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pair(i, j); return; }
  HEAD.fill(-1); for (let i = 0; i < n; i++) { if (R[i] > 108) { F[i] |= 4; BIG++; continue; } const x = CX[i] = Math.floor(X[i] / CS), z = CZ[i] = Math.floor(Z[i] / CS), h = slot(x, z); NEXT[i] = HEAD[h]; HEAD[h] = i; }
  // each with those further down its own chain, and with the cells after its own, so that each two meet once; the few big ones (bosses, giants) with everyone
  for (let i = 0; i < n; i++) { if (F[i] & 4) { for (let j = 0; j < n; j++) if (j !== i && (!(F[j] & 4) || j > i)) pair(i, j); continue; } const x = CX[i], z = CZ[i]; for (let b = NEXT[i]; b >= 0; b = NEXT[b]) if (CX[b] === x && CZ[b] === z) pair(i, b); cell(i, x + 1, z - 1); cell(i, x + 1, z); cell(i, x + 1, z + 1); cell(i, x, z + 1); }
}
