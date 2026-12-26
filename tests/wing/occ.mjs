import * as Q from '/home/claude/dmh-web/src/props_wing.js';
const L = process.argv.slice(2);
for (const e of L) {
  const [f, ...a] = e.split(','); const pr = Q[f](...a.map(Number)); const g = typeof pr[1] === 'function' ? pr[1]() : pr[1]; const pos = g.pos, idx = g.idx; const cell = 60, N = 24, M = Array.from({ length: N }, () => Array(N).fill('.'));
  const tri = idx ? idx.length / 3 : pos.length / 9, P = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (let t = 0; t < tri; t++) { const A = P(idx ? idx[t * 3] : t * 3), B = P(idx ? idx[t * 3 + 1] : t * 3 + 1), C = P(idx ? idx[t * 3 + 2] : t * 3 + 2); const n = Math.ceil(Math.max(Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2])) / 25) + 1; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, p = [0, 1, 2].map((k) => A[k] + (B[k] - A[k]) * u + (C[k] - A[k]) * v); if (p[2] < 30 || p[2] > 190) continue; const x = Math.floor(p[0] / cell) + N / 2, y = Math.floor(p[1] / cell) + N / 2; if (x >= 0 && y >= 0 && x < N && y < N) M[y][x] = '#'; } }
  console.log(e, 'x to the right, y up, cell 60'); for (let y = N - 1; y >= 0; y--) if (M[y].includes('#')) console.log(String((y - N / 2) * cell).padStart(5) + ' ' + M[y].join(''));
}
