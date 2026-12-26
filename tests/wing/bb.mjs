import * as D from '/home/claude/dmh-web/src/props_dragon.js';
import * as Q from '/home/claude/dmh-web/src/props_wing.js';
const M = { D, Q };
for (const e of process.argv.slice(2)) { const [m, f, ...a] = e.split(','); const pr = M[m][f](...a.map(Number)); const g = typeof pr[1] === 'function' ? pr[1]() : pr[1]; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < g.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], g.pos[i]); hi[i % 3] = Math.max(hi[i % 3], g.pos[i]); } console.log(e, lo.map(Math.round), hi.map(Math.round), (g.idx ? g.idx.length / 3 : g.pos.length / 9) | 0); }
console.log('FL', D.FL);
