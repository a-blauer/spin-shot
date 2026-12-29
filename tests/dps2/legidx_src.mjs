import { DATA } from '/home/claude/dmh-web/src/data.js'; import { PERKS } from '/home/claude/dmh-web/src/perks.js';
console.log(JSON.stringify(DATA.weapons.map((w, i) => [i, w.legendOf, (PERKS[w.legendOf] || []).map((k) => k.name), w.out]).filter((q) => q[1] && !q[3]).map((q) => q.slice(0, 3))));
