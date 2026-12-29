// sounds.mjs [SRC] : every sound the code names (S_…) has to be in public/audio or in one of the packs.  node tests/sounds.mjs /home/claude/hotfix/src
import fs from 'node:fs'; import path from 'node:path';
const src = process.argv[2] || 'src', pub = [path.join(src, '../public/audio'), 'public/audio', 'docs/audio'].find((d) => fs.existsSync(d));
const have = new Set(fs.readdirSync(pub).map((f) => f.replace(/\.mp3$/, ''))); const missing = new Map(); let named = 0; const all = {};
for (const f of fs.readdirSync(src)) if (/\.js(on)?$/.test(f)) all[f] = fs.readFileSync(path.join(src, f), 'utf8');
const packs = Object.entries(all).find(([, s]) => /PACKS\s*=/.test(s)); const inPack = new Set(); for (const s of Object.values(all)) for (const m of s.matchAll(/["']?(S_\w+)["']?\s*:\s*\[\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\]/g)) inPack.add(m[1]);
for (const [f, s] of Object.entries(all)) for (const m of s.matchAll(/['"`](S_[A-Za-z0-9_]+)['"`]/g)) { named++; const n = m[1]; if (have.has(n) || inPack.has(n)) continue; if (/^\s*\+/.test(s.slice(m.index + m[0].length, m.index + m[0].length + 3)) && [...have, ...inPack].some((q) => q.startsWith(n))) continue;   /* 'S_Step' + k */  if (!missing.has(n)) missing.set(n, new Set()); missing.get(n).add(f + ':' + (s.slice(0, m.index).split('\n').length)); }
for (const [n, w] of missing) console.log(n, [...w].slice(0, 4).join(' '));
console.log(`${named} sounds named, ${inPack.size} in packs, ${missing.size} missing`); process.exitCode = missing.size ? 1 : 0;
