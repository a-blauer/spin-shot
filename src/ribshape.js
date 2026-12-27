// (NOTES 511) The shape of level 23: the inside of her ribs. One place for what the map (ch5_ribs.js), its pieces (props_ribs.js), the things that burn (ribsworks.js), the
// hatchling (hatchling.js) and the rules (rules_ribs.js) all have to agree on. Map frame: x across (+x on your left), y the way you go, z up.
export const DG = 57.2958, TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const START = -10900, NR = 13, RY = (i) => -9600 + 1600 * i, END = 9600, DOOR = 11500;       // thirteen pairs of ribs; the last wall is at the last pair, her heart behind it
const swell = (y) => Math.sin(Math.PI * clamp((y + 12400) / 24800, 0, 1));
export const half = (y) => lerp(3750, 4850, swell(y)), top = (y) => lerp(3900, 5300, swell(y));   // how far out her ribs stand, how high the spine is
// a rib: pair i, side e; t from its foot (0, in the ground) to the spine (1). They lean back toward the way you came
export const rib = (i, e, t) => { const y0 = RY(i), a = lerp(-15, 86, t) / DG, W = half(y0) * 1.07, H = top(y0), c = Math.max(0, Math.cos(a)), s = Math.sin(a); return [e * W * c ** 0.80, y0 - 720 * Math.sign(s) * Math.abs(s) ** 1.5, H * Math.sign(s) * Math.abs(s) ** 0.94]; };
export const ribR = (t) => lerp(330, 175, sst(0, 1, t)) * (1 + 0.30 * Math.exp(-(((t - 0.13) / 0.05) ** 2)));
// the skin of her between two pairs, i and i + 1: u along (0..1), t up; it hangs in a little
export const skin = (i, e, u, t) => { const a = rib(i, e, t), b = rib(i + 1, e, t), k = Math.sin(Math.PI * u), n = 110 * k * Math.sin(Math.PI * clamp(t, 0, 1)); return [lerp(a[0], b[0], u) - e * n, lerp(a[1], b[1], u), lerp(a[2], b[2], u) - n * 0.5]; };
export const wall = (y) => half(y) - 190;                                                             // as far out as anybody can walk
export const land = (x, y) => y > START + 60 && y < DOOR - 420 && Math.abs(x) < (y > END ? lerp(wall(END), 2300, sst(END, END + 1500, y)) : wall(y)) - 30;
// where the ways are shut: walls of mould stretched between a pair of ribs
export const GATE = [RY(3), RY(8), RY(12)], partOf = (y) => (y > GATE[0] ? 1 : 0) + (y > GATE[1] ? 1 : 0) + (y > GATE[2] ? 1 : 0);
export const GLAND = [[250, GATE[0] - 900], [-200, GATE[1] - 950], [0, GATE[2] - 1000]];               // her fire: an amber sac hung before each
// the nest with the egg in it, and the tower she once swallowed
export const NEST = [0, -7700, 1250], TOWER = [-1050, -700, 520];
export const CART = [1050, 7430, -12];                                                                  // the bombardier's cart: where, turned (satchel.js)
// the fields of old mould: x, y, half as wide, half as deep, turned
export const FIELDS = [
  [-2650, -8900, 900, 760, 0.3], [2500, -9000, 1000, 620, -0.2], [2750, -6500, 860, 1150, 0.1], [-2650, -6250, 960, 1000, -0.2], [300, -5600, 900, 420, 0],
  [2500, -3300, 1200, 860, 0.25], [-2750, -2900, 1000, 1000, 0], [1500, -500, 1300, 980, -0.3], [-3100, 800, 900, 1050, 0.1], [2950, 1700, 1050, 900, 0], [-700, 1700, 1250, 640, 0.1],
  [2500, 4500, 1300, 860, 0.2], [-2300, 4800, 1350, 900, -0.2], [300, 6300, 1300, 640, 0.05], [-2900, 7300, 950, 1000, 0.1], [2700, 7600, 1050, 980, -0.1],
];
// how thick it lies: 0..1
export const fluff = (x, y) => { let v = 0; for (let i = 0; i < FIELDS.length; i++) { const [cx, cy, a, b, r] = FIELDS[i], dx = x - cx, dy = y - cy, c = Math.cos(r), s = Math.sin(r), u = (dx * c + dy * s) / a, w = (-dx * s + dy * c) / b, th = Math.atan2(w, u), rag = 1 + 0.10 * Math.sin(th * 3 + i) + 0.07 * Math.sin(th * 5 - i * 2) + 0.05 * Math.sin(th * 9 + i * 3); v = Math.max(v, sst(1.04, 0.78, Math.hypot(u, w) / rag)); } return v; };
