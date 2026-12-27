// (NOTES 519) Level 25: the shape of her mouth. It is the bare skull that lies on her own back in levels 21 and 22, from inside, and as wide as a last stand needs it.
// x across (+x on your left), y the way you look when you come up out of her neck, z up; the gold lies about 0. The lower jaw is a bow round the front and both sides: rim(s) gives a place
// on it by its length, from the corner on your right round the front to the corner on your left. The upper one is made shut, in the same frame, and turns about HINGE (jawworks.js).
export const TAU = Math.PI * 2, DG = 57.2958, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wv = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const W = 4700, YF = 6200, YB = -5200, YM = 1200, YS = -2600, RS = -2350;   // half as wide as it is; the front; the wall behind; where it begins to round, in front and behind; where the teeth begin
export const HINGE = [0, -3750, 1020], GAPE = 27 / DG, RIMZ = 236, NECK = 900;      // about where she opens, how far; how high her jaw stands over the gold; the hole you come out of
export const half = (y) => (y >= YF || y <= YB ? 0 : y > YM ? W * Math.sqrt(1 - ((y - YM) / (YF - YM)) ** 2.2) : y > YS ? W : W * Math.sqrt(1 - ((YS - y) / (YS - YB)) ** 2.6));
// all the way round, and the part of it that has teeth
const poly = (() => { const L = [], fr = (x) => YM + (YF - YM) * Math.max(0, 1 - (x / W) ** 2) ** (1 / 2.2), bk = (x) => YS - (YS - YB) * Math.max(0, 1 - (x / W) ** 2) ** (1 / 2.6); for (let i = 0; i <= 24; i++) L.push([-W, lerp(YS, YM, i / 24)]); for (let i = 1; i < 160; i++) { const a = Math.PI * (1 - i / 160), x = W * Math.cos(a); L.push([x, fr(x)]); } for (let i = 0; i <= 24; i++) L.push([W, lerp(YM, YS, i / 24)]); for (let i = 1; i < 120; i++) { const a = Math.PI * i / 120, x = W * Math.cos(a); L.push([x, bk(x)]); } return L; })();
const cum = (() => { const c = [0]; for (let i = 1; i <= poly.length; i++) { const a = poly[i - 1], b = poly[i % poly.length]; c.push(c[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return c; })();
const S0 = (() => { let i = 0; while (poly[i][1] < RS) i++; return cum[i]; })(), S1 = (() => { let i = 184; while (poly[i][1] > RS) i++; return cum[i]; })();
export const RL = S1 - S0;   // how long the jaw is, corner to corner
export const round = (s) => { const T = cum[cum.length - 1]; s = ((s % T) + T) % T; let a = 0, b = cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (cum[m] <= s) a = m; else b = m; } const p = poly[a], q = poly[(a + 1) % poly.length], t = (s - cum[a]) / (cum[a + 1] - cum[a] || 1), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return { x: lerp(p[0], q[0], t), y: lerp(p[1], q[1], t), nx: dy / l, ny: -dx / l }; };   // n: inward
export const rim = (s) => { const R = round(S0 + clamp(s, 0, RL)), e = 40, a = round(S0 + clamp(s - e, 0, RL)), b = round(S0 + clamp(s + e, 0, RL)), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return { x: R.x, y: R.y, nx: dy / l, ny: -dx / l }; };
// how far inside a place is: over 0 inside, under 0 out; and beside which place of the jaw
export const depth = (x, y) => { let b = 1e18; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dx = q[0] - p[0], dy = q[1] - p[1], u = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1), d = (x - p[0] - dx * u) ** 2 + (y - p[1] - dy * u) ** 2; if (d < b) b = d; } const d = Math.sqrt(b); return y < YF && y > YB && Math.abs(x) < half(y) ? d : -d; };
export const beside = (x, y) => { let b = 1e18, s = 0; for (let i = 0; i <= 200; i++) { const q = i / 200 * RL, p = rim(q), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < b) { b = d; s = q; } } return { s, d: Math.sqrt(b) }; };
// ---- her teeth: [where along the jaw, how long, how thick], below and above. The great ones stand a little to either side of the front; toward the corners they get small
export const NT = 34;
const size = (i, up) => { const e = Math.abs(2 * (i + (up ? 0 : 0.5)) / (up ? NT : NT) - 1), k = Math.min(i, NT - (up ? 0 : 1) - i), big = Math.exp(-(((e - 0.24) / 0.055) ** 2)), l = lerp(720, 400, sst(0.25, 1, e)) * (0.86 + 0.3 * wv(k * 3 + (up ? 7 : 0))) + (up ? 760 : 640) * big + (k % 3 === 1 ? 170 : 0) * (1 - e * 0.6); return [l * (up ? 1.12 : 0.92), up ? (92 + l * 0.125) * 1.06 : 84 + l * 0.100]; };
export const LOW = Array.from({ length: NT }, (_, i) => { const [l, r] = size(i, false); return { i, s: (i + 0.5) / NT * RL, l, r }; });
export const TOP = Array.from({ length: NT - 1 }, (_, i) => { const [l, r] = size(i + 1, true); return { i, s: (i + 1) / NT * RL, l, r }; });
export const TOUT = 164;   // how far out from the line of the gold her lower teeth stand
// how far the bone swells inward round one of them, so that it has room in it
export const bulge = (s) => { let b = 0; for (const t of LOW) b = Math.max(b, clamp(t.r * 1.06 - TOUT + 26, 0, 130) * Math.exp(-(((s - t.s) / (t.r * 1.25)) ** 4))); return b; };
export const OUT = 78;   // how much farther out the upper row stands
// a place in the closed skull's frame, as she gapes by a (radians): the same for the eyes, the fangs and whatever hangs on her
export const gape = ([x, y, z], a) => { const dy = y - HINGE[1], dz = z - HINGE[2], c = Math.cos(a), s = Math.sin(a); return [x, HINGE[1] + dy * c - dz * s, HINGE[2] + dy * s + dz * c]; };
// ---- the roof of her mouth, shut: how high it is at (x, y); r how far out, 0 the middle line, 1 over the teeth
export const roofMid = (y) => { const L = [[-5200, 2500], [-4200, 3150], [-3000, 3500], [-1500, 3350], [0, 2950], [1500, 2480], [3000, 2080], [4400, 1760], [5400, 1480], [6200, 1180]]; for (let i = 1; i < L.length; i++) if (y <= L[i][0]) { const t = (y - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), u = t * t * (3 - 2 * t); return lerp(L[i - 1][1], L[i][1], lerp(t, u, 0.5)); } return L[L.length - 1][1]; };
export const ROOFZ = 1000;   // where the vault begins, over the bone the teeth stand in
// her eyes and her nostrils: holes in it, [x, y, half as wide, half as long]
export const EYE = [3560, -1750, 830, 1050], NOSE = [900, 4350, 420, 640];
// ---- the gold she lies on
const H2 = (x, y, s, k) => Math.sin(x / s * 2.1 + k) * Math.cos(y / s * 1.7 + k * 1.7) * 0.6 + Math.sin((x + y) / s * 1.3 + k * 2.3) * 0.4;
export const MOUND = [0, 650, 1500, 300];   // the heap in the middle with your banner on it
export const DUNES = [MOUND, [-2700, -900, 1100, 170], [2650, 3150, 1150, 190], [-2300, 3700, 1000, 150], [2500, -1900, 1000, 150]];
export const inner = (x, y) => { let z = 34 * H2(x, y, 1900, 1) + 13 * H2(x, y, 700, 4); for (const [a, b, r, h] of DUNES) { const d = Math.hypot(x - a, y - b) / r; z += h * (1 - sst(0.12, 1, d)); } return z; };
export const ground = (x, y, d = depth(x, y)) => {
  let z = inner(x, y); z = lerp(26, z, sst(80, 900, d)); z = lerp(10, z, sst(500, 1500, Math.hypot(x, y + 4600)));
  if (d < 0) { const o = -d, k = sst(-2900, -1700, y); z = lerp(z, -760, sst(120, 900, o)); z = lerp(z, -1250, sst(900, 2500, o)); z += sst(2600, 6400, o) * (2050 + 620 * H2(x, y, 5200, 2) + 240 * H2(x, y, 1700, 5)); z += 60 * H2(x, y, 900, 6) * sst(400, 1500, o); void k; }
  return z;
};
