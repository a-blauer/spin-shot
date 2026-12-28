// retext.mjs SRC PATCH : puts new words in the place of old ones. PATCH: "@file" lines, then LINE|KEY[#n]|NEW TEXT. In a template ${1}, ${2} ... stand for the old pieces of code, ${} for the next one
import fs from 'fs'; import { execFileSync } from 'child_process';
const [, , SRC, PATCH] = process.argv; execFileSync('node', ['/tmp/w33/alltext.mjs', SRC, '/tmp/w33/txt/now.json'], { stdio: 'pipe' }); const A = JSON.parse(fs.readFileSync('/tmp/w33/txt/now.json', 'utf8'));
const E = {}; let file = '', bad = 0, n = 0;
for (const raw of fs.readFileSync(PATCH, 'utf8').split('\n')) { const s = raw.replace(/\s+$/, ''); if (!s || s.startsWith('//')) continue; if (s[0] === '@') { file = s.slice(1).trim() + '.js'; continue; }
  const m = s.match(/^(\d+)\|([^|#]*)(?:#(\d+))?\|(.*)$/); if (!m) { console.log('?', s.slice(0, 80)); bad++; continue; } const L = A.filter((o) => o.f === file && o.l === +m[1] && (o.k || o.up) === m[2]), o = m[3] ? L[+m[3] - 1] : L.length === 1 ? L[0] : null;
  if (!o) { console.log('no', file, m[1], m[2], L.length, L.map((q) => q.t.slice(0, 50)).join(' / ')); bad++; continue; } (E[file] || (E[file] = [])).push([o, m[4]]); n++; }
if (bad) { console.log(bad, 'bad, nothing written'); process.exit(1); }
for (const f in E) { let code = fs.readFileSync(`${SRC}/${f}`, 'utf8'); E[f].sort((x, y) => y[0].a - x[0].a);
  for (const [o, t] of E[f]) { const was = code.slice(o.a, o.b), q = was[0]; let now;
    if (q === '`') { const ex = []; let i = 1, d = 0, st = -1; while (i < was.length - 1) { if (d === 0 && was[i] === '\\') { i += 2; continue; } if (d === 0 && was.startsWith('${', i)) { st = i; d = 1; i += 2; continue; } if (d > 0) { const c = was[i]; if (c === "'" || c === '"') { let j = i + 1; while (was[j] !== c) j += was[j] === '\\' ? 2 : 1; i = j + 1; continue; } if (c === '`') { let j = i + 1, e = 0; while (was[j] !== '`' || e) { if (was[j] === '\\') { j += 2; continue; } if (was.startsWith('${', j)) { e++; j += 2; continue; } if (was[j] === '}' && e) e--; j++; } i = j + 1; continue; } if (c === '{') d++; if (c === '}') { d--; if (!d) ex.push(was.slice(st, i + 1)); } } i++; }
      let k = 0; const used = new Set(); now = '`' + t.replace(/`/g, '\\`').replace(/\$\{(\d*)\}/g, (_, x) => { const w = x ? +x - 1 : k++; used.add(w); if (!ex[w]) { console.log('piece missing', f, o.l, t.slice(0, 60)); bad++; return '?'; } return ex[w]; }) + '`'; if (used.size < ex.length) console.log('left out', f, o.l, ex.filter((_, w) => !used.has(w)).join(' ').slice(0, 160)); }
    else if (q === "'" || q === '"') now = q + t.replace(/\\/g, '\\\\').split(q).join('\\' + q).replace(/\n/g, '\\n') + q; else { console.log('odd', f, o.l, was.slice(0, 40)); bad++; continue; }
    code = code.slice(0, o.a) + now + code.slice(o.b); }
  if (!bad) fs.writeFileSync(`${SRC}/${f}`, code); }
console.log(n, 'texts,', bad, 'bad');
