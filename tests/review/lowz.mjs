// bbox.mjs MODULE "expr;expr" : centre and radius of each shape (from /home/claude/dmh-web)
import { pathToFileURL } from 'url'; globalThis.window = globalThis.window || { addEventListener() {} }; globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} };
const X = await import(pathToFileURL(process.cwd() + '/src/' + process.argv[2] + '.js')); const out = [];
for (const e of process.argv[3].split(';')) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of e.split('+')) { const q = p.split('@'); let o; try { o = new Function('X', 'return X.' + q[0])(X); } catch (er) { out.push([0, 0, 300, String(er)]); continue; } let S = o[1]; if (typeof S === 'function') S = S(); const P = S.pos || S.out?.().pos; for (let i = 0; i < P.length; i += 3) for (let c = 0; c < 3; c++) { const v = P[i + c] + (+q[1 + c] || 0); lo[c] = Math.min(lo[c], v); hi[c] = Math.max(hi[c], v); } }
  out.push([lo[2], hi[2], (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2]); }
console.log(JSON.stringify(out));
