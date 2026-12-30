// (NOTES 573) What a place gives back of a sound. Not one hall for the whole game: hills answer late and dull, tree trunks scatter, a street slaps, a cistern
// hangs on for seconds. Each is worked out here, once, the first time you are there: a few first answers (when, how loud), then many small ones that come thicker
// and get darker, the high ones dying first.
//   taps: [seconds, how loud]   lo, hi: how long the low and the high of it last (s)   thick: how many small answers a second at first   dark: Hz it begins with   wet: how much of it all
const KIND = {
  open:    { taps: [[0.11, 0.5], [0.19, 0.35], [0.34, 0.3], [0.52, 0.2]], lo: 0.5, hi: 0.15, thick: 260, dark: 2200, wet: 0.14 },
  forest:  { taps: [[0.023, 0.3], [0.041, 0.35], [0.066, 0.3], [0.09, 0.3], [0.14, 0.25], [0.21, 0.2]], lo: 0.75, hi: 0.3, thick: 420, dark: 3600, wet: 0.24 },
  marsh:   { taps: [[0.012, 0.4], [0.24, 0.25]], lo: 0.4, hi: 0.15, thick: 200, dark: 2600, wet: 0.13 },
  sky:     { taps: [[0.6, 0.3]], lo: 0.35, hi: 0.1, thick: 120, dark: 1500, wet: 0.07 },
  canyon:  { taps: [[0.16, 0.6], [0.29, 0.45], [0.45, 0.35], [0.7, 0.25]], lo: 1.3, hi: 0.3, thick: 300, dark: 2400, wet: 0.26 },
  street:  { taps: [[0.016, 0.6], [0.029, 0.5], [0.044, 0.4], [0.071, 0.35], [0.102, 0.3]], lo: 0.6, hi: 0.35, thick: 900, dark: 4600, wet: 0.28 },
  court:   { taps: [[0.036, 0.6], [0.062, 0.45], [0.098, 0.4], [0.15, 0.3]], lo: 1.1, hi: 0.5, thick: 700, dark: 4200, wet: 0.28 },
  hall:    { taps: [[0.018, 0.5], [0.031, 0.5], [0.047, 0.4], [0.074, 0.35]], lo: 1.9, hi: 0.85, thick: 1500, dark: 4800, wet: 0.32 },
  cistern: { taps: [[0.028, 0.5], [0.051, 0.5], [0.083, 0.4], [0.13, 0.3]], lo: 2.9, hi: 1.1, thick: 1300, dark: 3600, wet: 0.34 },
  cave:    { taps: [[0.013, 0.5], [0.037, 0.4], [0.059, 0.5], [0.104, 0.3], [0.17, 0.3]], lo: 1.6, hi: 0.5, thick: 1100, dark: 3200, wet: 0.34 },
  crypt:   { taps: [[0.007, 0.6], [0.013, 0.5], [0.021, 0.5], [0.034, 0.4]], lo: 1.1, hi: 0.5, thick: 1900, dark: 4200, wet: 0.32 },
  shed:    { taps: [[0.014, 0.5], [0.026, 0.5], [0.039, 0.4], [0.061, 0.3]], lo: 1.1, hi: 0.6, thick: 1300, dark: 5600, wet: 0.28 },
  station: { taps: [[0.024, 0.5], [0.045, 0.45], [0.073, 0.4], [0.12, 0.3]], lo: 1.5, hi: 0.7, thick: 1000, dark: 4800, wet: 0.28 },
  oak:     { taps: [[0.009, 0.6], [0.017, 0.5], [0.028, 0.4]], lo: 0.65, hi: 0.2, thick: 1700, dark: 2600, wet: 0.30 },
  bones:   { taps: [[0.011, 0.5], [0.024, 0.45], [0.043, 0.4], [0.07, 0.3]], lo: 0.95, hi: 0.22, thick: 1200, dark: 2400, wet: 0.30 },
};
export const PLACE = { kingsroad: 'open', wood: 'forest', depot: 'open', mine: 'cave', gate: 'court', reed: 'marsh', sporefall: 'sky', market: 'station', caves: 'cave', abbey: 'hall', wards: 'street', bough: 'forest', brew: 'shed', hold: 'hall', garden: 'bones', keep: 'hall',
  oak: 'oak', iron: 'shed', cata: 'crypt', root: 'bones', court: 'court', pit: 'bones', web: 'station', crown: 'forest', cistern: 'cistern', redroad: 'canyon' };
export function spaceOf(ctx, kind) {
  const K = KIND[kind] || KIND.open, sr = ctx.sampleRate, n = Math.floor(sr * Math.min(2.6, Math.max(K.lo * 0.95, K.taps[K.taps.length - 1][0] + 0.15))), b = ctx.createBuffer(2, n, sr); let s = 7919 * (Object.keys(KIND).indexOf(kind) + 2);
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c), a = new Float32Array(n), h = new Float32Array(n);
    for (const [t, g] of K.taps) { const i = Math.floor(sr * t * (1 + (rnd() - 0.5) * 0.06)); if (i < n) for (let k = 0; k < 26 && i + k < n; k++) a[i + k] += g * (rnd() - 0.35) * Math.exp(-k / 9) * 1.6; }   // no wall is quite flat
    let t = K.taps[0][0] * 0.6; while (t < n / sr) { const i = Math.floor(t * sr), v = (rnd() < 0.5 ? -1 : 1) * (0.35 + 0.65 * rnd()) * 0.30; a[i] += v * Math.exp(-6.9 * t / K.lo); h[i] += v * Math.exp(-6.9 * t / K.hi); t += -Math.log(1 - rnd() * 0.999) / (K.thick * (1 + 5 * Math.min(1, t / 0.25))); }
    // the low of it and the high of it, each dying in its own time
    let l1 = 0, l2 = 0, q = 0, e = 0; for (let i = 0; i < n; i++) { const f = K.dark * (0.35 + 0.65 * Math.exp(-i / sr / (K.lo * 0.4))), k = 1 - Math.exp(-6.2832 * f / sr); l1 += k * (a[i] - l1); l2 += k * (h[i] - l2); q += 0.09 * (l1 - q); d[i] = q + (l2 - q * 0.6); e += d[i] * d[i]; }
    e = K.wet * 0.55 / Math.sqrt(e + 1e-9); for (let i = 0; i < n; i++) d[i] *= e * (i > n - 2000 ? (n - i) / 2000 : 1);
  }
  return b;
}
