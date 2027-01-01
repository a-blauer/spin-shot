// triangles of a module's shapes at the cells of a list of steps: node lodnode.mjs MODULE '[[2200,3.5],[4800,9],[9500,20]]' [min triangles]
import { build } from '/home/claude/dmh-web/node_modules/esbuild/lib/main.js';
import fs from 'fs';
const mod = process.argv[2], steps = JSON.parse(process.argv[3]), lo = +(process.argv[4] || 700);
fs.writeFileSync('/home/claude/dmh-web/src/_lodnode_entry.js', `export * as M from './${mod}.js'; export { lodGeo } from './lod.js'; export * as THREE from 'three';`);
try { await build({ entryPoints: ['/home/claude/dmh-web/src/_lodnode_entry.js'], bundle: true, format: 'esm', outfile: '/tmp/h39/_ln.mjs', logLevel: 'error', platform: 'node', loader: { '.json': 'json' } }); } finally { fs.unlinkSync('/home/claude/dmh-web/src/_lodnode_entry.js'); }
globalThis.window = globalThis.window || globalThis; globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} };
const { M, lodGeo, THREE } = await import('/tmp/h39/_ln.mjs?' + Date.now()); let T = 0;
for (const [n, f] of Object.entries(M)) { if (typeof f !== 'function') continue; const seen = new Set(); for (let k = 0; k < 8; k++) { let p; try { p = f(k); } catch (e) { break; } if (!Array.isArray(p) || typeof p[1] !== 'function' || seen.has(p[0])) break; seen.add(p[0]); let o; try { o = p[1](); } catch (e) { continue; } const t = o.idx.length / 3; if (t < lo) continue;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3)); g.setIndex(o.idx); g.computeVertexNormals(); const t0 = performance.now(); lodGeo(g, steps); const ms = performance.now() - t0; T += ms;
  console.log(p[0].padEnd(18), String(Math.round(t)).padStart(6), o.lod ? 'has ' + JSON.stringify(o.lod) : '', '->', g.userData.lod.slice(1).map((x) => x[0] + ':' + Math.round(x[2] / 3)).join(' '), ms.toFixed(0) + 'ms'); } }
console.log('ms', T.toFixed(0));
