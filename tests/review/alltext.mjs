// alltext.mjs SRC OUT.json : every piece of English in the source that a player could read, with where it stands
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire('/opt/node-tools/node_modules/'); const acorn = require('acorn');
const [, , SRC, OUT] = process.argv, out = [];
const human = (t) => { const s = t.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\$\{\}/g, ' ').trim(); if (s.length < 3) return false; if (/gl_|vec[234]|mat[34]|uniform |varying |#ifdef|#define|float |smoothstep|precision |texture2D/.test(t)) return false; if (/^[MmLlHhVvCcSsQqAaZz0-9 .,-]+$/.test(s)) return false;
  if (/[{;]\s*[a-z-]+\s*:/.test(t) && /px|rgba?\(|var\(--|flex|grid|absolute/.test(t)) return false; if (/^(rgba?|hsla?)\(/.test(s) || /^#[0-9a-f]{3,8}$/i.test(s)) return false; if (/^[\w.-]+$/.test(s) && !/^[A-Z][a-z]+$/.test(s)) return false; if (/px |px"|sans-serif|serif|ease-|cubic-bezier|translate\(|rotate\(/.test(s)) return false; return /[A-Za-z]{2}/.test(s) && (/\s/.test(s) || /^[A-Z][a-z]{2,}[.!?]?$/.test(s) || /^[A-Z]{3,}$/.test(s)); };
for (const f of fs.readdirSync(SRC).filter((q) => q.endsWith('.js')).sort()) {
  const code = fs.readFileSync(path.join(SRC, f), 'utf8'); let ast; try { ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true }); } catch (e) { console.error(f, e.message); continue; }
  const walk = (n, key, up) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { for (const q of n) walk(q, key, up); return; } if (!n.type) return;
    if (n.type === 'ImportDeclaration' || n.type === 'ExportAllDeclaration') return;
    if (n.type === 'Literal' && typeof n.value === 'string') { if (human(n.value)) out.push({ f, l: n.loc.start.line, a: n.start, b: n.end, k: key || '', up: up || '', t: n.value }); return; }
    if (n.type === 'TemplateLiteral') { const t = n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? '${}' : '')).join(''); if (human(t)) out.push({ f, l: n.loc.start.line, a: n.start, b: n.end, k: key || '', up: up || '', t, tpl: 1 }); for (const e of n.expressions) walk(e, key, up); return; }
    if (n.type === 'Property') { const k = n.key.name || n.key.value; walk(n.value, k, up); return; }
    if (n.type === 'CallExpression') { const c = n.callee, nm = c.type === 'MemberExpression' ? (c.property.name || '') : c.name || ''; walk(n.callee, key, up); for (const a of n.arguments) walk(a, key, nm); return; }
    for (const k in n) { if (k === 'type' || k === 'loc' || k === 'start' || k === 'end') continue; const v = n[k]; if (v && typeof v === 'object') walk(v, n.type === 'AssignmentExpression' && n.left && n.left.property ? n.left.property.name : key, up); } };
  walk(ast.body, '', ''); }
fs.writeFileSync(OUT, JSON.stringify(out)); const by = {}; for (const o of out) by[o.f] = (by[o.f] || 0) + 1; console.log(out.length, Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
