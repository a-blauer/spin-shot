import * as Q from '/home/claude/dmh-web/src/props_wing.js';
const L = process.argv.slice(2);
for (const e of L) {
  const [f, ...a] = e.split(','); const pr = Q[f](...a.map(Number)); const g = pr[1] && pr[1].pos ? pr[1] : (typeof pr[1] === 'function' ? pr[1]() : pr[1]);
  const pos = g.pos || (g.attributes && g.attributes.position.array) || g; const n = pos.length / 3; const S = Array.from({ length: 24 }, () => [0, 0, 0]);
  for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; const r = Math.hypot(x, y), s = Math.floor(((Math.atan2(y, x) * 57.2958 + 360) % 360) / 15); if (z > 8 && z < 60) S[s][0] = Math.max(S[s][0], r); if (z >= 60 && z < 190) S[s][1] = Math.max(S[s][1], r); if (z >= 190 && z < 300) S[s][2] = Math.max(S[s][2], r); }
  console.log(e, S.map((q, i) => i * 15 + ':' + q.map((v) => Math.round(v)).join('/')).join(' '));
}
