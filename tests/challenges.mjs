// Every challenge has to give spores and a piece of clothing, the piece has to exist and be given once, and what it counts has to be counted somewhere.
// node tests/challenges.mjs [src]   (needs esbuild: run it from the folder that has node_modules)
import { execSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const src = path.resolve(process.argv[2] || 'src'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ch-')), nm = process.argv[3] || '/home/claude/dmh-web';
fs.writeFileSync(tmp + '/a.mjs', `import { ACHIEVEMENTS } from '${src}/meta.js'; import { COSMETICS } from '${src}/cosmetics.js'; export { ACHIEVEMENTS, COSMETICS };`);
execSync(`npx esbuild ${tmp}/a.mjs --bundle --format=esm --platform=node --outfile=${tmp}/b.mjs --log-level=error`, { cwd: nm, stdio: 'inherit' });
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.window = globalThis; globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {}, body: {} }; globalThis.addEventListener = () => {}; globalThis.location = { search: '', hash: '' };
const { ACHIEVEMENTS, COSMETICS } = await import(tmp + '/b.mjs'), all = fs.readdirSync(src).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(src + '/' + f, 'utf8')).join('\n'), seen = new Map(), bad = [];
for (const A of ACHIEVEMENTS) { if (!(A.spores > 0)) bad.push(A.id + ' gives no spores'); if (!A.cos || !A.cos.length) bad.push(A.id + ' gives no clothes');
  for (const c of A.cos || []) { const [sl, id] = c.split(':'); if (!(COSMETICS[sl] || []).some((I) => I.id === id)) bad.push(`${A.id}: no such piece ${c}`); if (seen.has(c)) bad.push(`${c} given twice: ${seen.get(c)}, ${A.id}`); seen.set(c, A.id); }
  if (!new RegExp(`(bump|best)\\('${A.stat}'|stats\\.${A.stat} = `).test(all)) bad.push(`${A.id}: nothing counts ${A.stat}`); }
for (const sl in COSMETICS) for (const I of COSMETICS[sl]) if (I.ch && !ACHIEVEMENTS.some((A) => A.id === I.ch)) bad.push(`${sl}:${I.id} belongs to no challenge (${I.ch})`);
{ const by = {}; for (const A of ACHIEVEMENTS) (by[A.stat + '/' + A.need] = by[A.stat + '/' + A.need] || []).push(A.id); for (const k in by) if (by[k].length > 1) bad.push(`the same twice, ${k}: ${by[k].join(', ')}`); }
console.log(ACHIEVEMENTS.length, 'challenges'); console.log(bad.length ? bad.join('\n') : 'all give spores and a piece of clothing of their own');
