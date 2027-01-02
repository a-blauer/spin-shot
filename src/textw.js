// (NOTES 615) How wide a text is, remembered. The display measured every text of every picture anew, a hundred of them, and each answer is a thing of its own in the browser's memory:
// every 14 seconds the big sweep that takes them away held the game up for a moment, in town as in a fight. Most texts are the same from one picture to the next.
const F = new Map(); let n = 0;
const forget = () => { F.clear(); n = 0; };
if (typeof document !== 'undefined' && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', forget);      // (a font that has just come is not as wide as the one that stood in for it)
// g: the canvas, its font set to `font` already
export function textWide(g, font, str) {
  let M = F.get(font); if (!M) F.set(font, M = new Map()); let w = M.get(str); if (w !== undefined) return w;
  if (++n > 5000) { forget(); F.set(font, M = new Map()); n = 1; } w = g.measureText(str).width; M.set(str, w); return w;
}
if (typeof window !== 'undefined') window.__textWide = { F, forget, get n() { return n; } };      // tests
