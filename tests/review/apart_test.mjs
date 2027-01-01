import { apart, SX, SZ } from '/tmp/perf/wt/src/apart.js';
const SEP_NEXT = [[1, -1], [1, 0], [1, 1], [0, 1]];
function old(L, dt) { const k12 = Math.min(1, dt * 12);
  const pair = (A, B) => { const fly = A.ai === 'Flyer' && B.ai === 'Flyer', dx = B.pos.x - A.pos.x, dz = B.pos.z - A.pos.z, rr = fly ? 235 : (A.radius + B.radius) * 0.9; if (Math.abs(B.pos.y - A.pos.y) > (fly ? 150 : A.half + B.half)) return; const d2 = dx * dx + dz * dz; if (d2 >= rr * rr || d2 < 1e-4) return; const d = Math.sqrt(d2), push = (rr - d) * 0.5 * (fly ? k12 * 0.22 : k12), nx = dx / d, nz = dz / d; const wa = A.isBoss ? 0.1 : B.isBoss ? 1.9 : 1, wb = 2 - wa; A.sepX -= nx * push * wa; A.sepZ -= nz * push * wa; B.sepX += nx * push * wb; B.sepZ += nz * push * wb; };
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) pair(L[i], L[j]); }
let worst = 0, n0 = 0;
for (let t = 0; t < 60; t++) { const n = 3 + Math.floor(Math.random() * 400), R = 400 + Math.random() * 6000, L = []; for (let i = 0; i < n; i++) { const big = Math.random() < 0.04; L.push({ ai: Math.random() < 0.1 ? 'Flyer' : 'Walker', isBoss: big && Math.random() < 0.3, radius: big ? 120 + Math.random() * 120 : 20 + Math.random() * 80, half: 50 + Math.random() * 90, pos: { x: 60000 + (Math.random() - 0.5) * R, y: Math.random() < 0.1 ? 300 : Math.random() * 40, z: -120000 + (Math.random() - 0.5) * R }, sepX: 0, sepZ: 0 }); }
  old(L, 1 / 60); apart(L, n, 1 / 60); for (let i = 0; i < n; i++) { const e = Math.hypot(SX[i] - L[i].sepX, SZ[i] - L[i].sepZ); if (e > worst) worst = e; if (L[i].sepX || L[i].sepZ) n0++; } }
console.log('worst difference', worst, 'pushed', n0);
