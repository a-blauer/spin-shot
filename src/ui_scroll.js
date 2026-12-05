// (NOTES 325) A menu that draws itself again after a click kept jumping back to the top. keepScroll(root, draw) notes how
// far every scrolled box inside root is scrolled, runs draw (which replaces root's contents), then scrolls each box that
// is there again by the same class and order back to where it was.
export function keepScroll(root, draw) {
  if (!root) return draw();
  const key = (e) => `${e.tagName}.${e.className}`, seen = new Map(), was = [];
  for (const e of [root, ...root.querySelectorAll('*')]) { if (e.scrollTop > 0 || e.scrollLeft > 0) { const k = key(e), n = seen.get(k) || 0; was.push([k, n, e.scrollTop, e.scrollLeft]); } seen.set(key(e), (seen.get(key(e)) || 0) + 1); }
  const r = draw();
  if (was.length) { const count = new Map(), now = new Map();
    for (const e of [root, ...root.querySelectorAll('*')]) { const k = key(e), n = count.get(k) || 0; count.set(k, n + 1); now.set(k + '#' + n, e); }
    for (const [k, n, t, l] of was) { const e = now.get(k + '#' + n); if (e) { e.scrollTop = t; e.scrollLeft = l; } } }
  return r;
}
