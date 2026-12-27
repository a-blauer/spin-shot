// (NOTES 518) The shape of level 24: her heart from inside. One place for what the map (ch5_heart.js), its pieces (props_heart.js), what moves in it (heartworks.js) and the fight
// (mothermold.js) all have to agree on. Map frame: x across (+x on your left), y the way you go, z up; the ember in the middle at 0.
export const DG = 57.2958, TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const HR = 3700, NF = 24, WALK = 3500;                                   // how far out the wall stands at its foot, how many folds it has, how far out anybody can walk
// the wall from its foot to the crown of the vault: how far out, how high
const PF = [[3700, -90], [3775, 420], [3760, 940], [3610, 1500], [3300, 2040], [2800, 2520], [2100, 2920], [1200, 3190], [0, 3290]];
export const wallP = (t) => { const n = PF.length - 1, f = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, P = (k) => PF[clamp(k, 0, n)], c = (a, b, q, d) => 0.5 * (2 * b + (q - a) * u + (2 * a - 5 * b + 4 * q - d) * u * u + (3 * b - a - 3 * q + d) * u * u * u); return [0, 1].map((k) => c(P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k])); };
export const wallR = (z) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (wallP(m)[1] < z) a = m; else b = m; } return wallP(a)[0]; };
export const foldIn = (u, t) => lerp(300, 90, t) * Math.abs(Math.sin(u * Math.PI)) ** 0.62;      // a fold swells in between two seams (u 0 and 1)
export const bowl = (x, y) => 130 * sst(2750, 3700, Math.hypot(x, y));                            // the floor comes up to the wall
// the two doors, each a ring with three leaves in it: the one you came by, and the one that goes up her neck
export const DOOR_R = 1130, DOOR_Z = 930, DW = 1100, NECK = 2700, OUT = [0, 4650];
export const inHall = (x, y, m = 0) => Math.hypot(x, y) < WALK - m;
export const inNeck = (x, y, m = 0) => y > 0 && y < HR + NECK - 500 && Math.abs(x) < 640 - m;
// her strings: from a mound at the wall up into the vault. [angle, how far out the foot is, how high it starts], and where it ends
export const STRINGS = Array.from({ length: 8 }, (_, i) => { const a = (22.5 + 45 * i) / DG, r1 = 1350 + 260 * ((i * 5) % 3 - 1); return { a, r0: 3330, z0: 520, r1, z1: 3010, foot: [Math.cos(a) * 3330, Math.sin(a) * 3330], top: [Math.cos(a + 0.12 * (i % 2 ? 1 : -1)) * r1, Math.sin(a + 0.12 * (i % 2 ? 1 : -1)) * r1] }; });
export const EMBER = 330;
