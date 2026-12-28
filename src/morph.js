// (NOTES 537) A menu draws itself again after every click. It used to throw its whole page away and write a new one: every picture went blank and came back one by one, and the page
// had to be laid out from nothing. morph(root, html) writes the new page beside the old one and carries over only what is different: what has not changed is not touched, so its pictures
// stay, boxes stay scrolled where they are, and a click costs a hundredth of what it did.
//   - Two pieces are the same one if they have the same id, or the same data-key, -id, -k, -page...; pieces without any are matched in their order.
//   - A canvas is left as it is (but for its data-), and so is a picture that somebody filled in later (an img with a data-k and no src in the new page).
//   - Handlers belong in onclick and the like, not addEventListener: a piece that stays would get another one with every click.
const KEYS = ['data-key', 'data-slot', 'data-id', 'data-k', 'data-page', 'data-t', 'data-gun', 'data-lv', 'data-shape', 'data-start', 'data-body', 'data-tab', 'data-c'];
function keyOf(n) { if (n.nodeType !== 1) return ''; if (n.id) return '#' + n.id; let k = ''; for (const a of KEYS) { const v = n.getAttribute(a); if (v !== null) k += a + v + '|'; } return k && n.tagName + k; }
const alike = (a, b) => a.nodeType === b.nodeType && (a.nodeType !== 1 || (a.tagName === b.tagName && a.namespaceURI === b.namespaceURI));
function one(a, b) {
  if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.onclick) a.onclick = null; if (a.oninput) a.oninput = null; if (a.onchange) a.onchange = null;   // the page that has been drawn puts its own on
  if (a.tagName === 'CANVAS') { for (const { name, value } of [...b.attributes]) if (name.startsWith('data-') && a.getAttribute(name) !== value) a.setAttribute(name, value); return; } const late = a.tagName === 'IMG' && b.hasAttribute('data-k') && !b.hasAttribute('src');
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value && !(late && name === 'class')) a.setAttribute(name, value);
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(late && (name === 'src' || name === 'style'))) a.removeAttribute(name);
  if (a.tagName === 'INPUT') { const v = b.getAttribute('value'); if (v !== null && a !== document.activeElement && a.value !== v) a.value = v; if (a.type === 'checkbox') a.checked = b.hasAttribute('checked'); return; }
  if (a.tagName === 'TEXTAREA' || b.hasAttribute('data-stay')) return;   // data-stay: what is in it was put there by hand and stays
  kids(a, b);
}
function kids(A, B) {
  const now = [...B.childNodes], old = [...A.childNodes]; if (!now.length) { if (old.length) A.textContent = ''; return; }
  const keyed = new Map(), used = new Set(), plain = []; for (const n of old) { const k = keyOf(n); if (!k) plain.push(n); else if (!keyed.has(k)) keyed.set(k, n); }
  let at = A.firstChild, i = 0; for (const b of now) {
    const k = keyOf(b); let a = null; if (k) { a = keyed.get(k); if (a && used.has(a)) a = null; } else { while (i < plain.length && !alike(plain[i], b)) i++; a = plain[i++] || null; }
    if (a && alike(a, b)) { used.add(a); if (a === at) at = at.nextSibling; else A.insertBefore(a, at); one(a, b); } else A.insertBefore(b, at);
  }
  for (const n of old) if (!used.has(n)) n.remove();
}
const T = typeof document !== 'undefined' ? document.createElement('template') : null;
export function morph(root, html) { if (!root.firstChild || window.__noMorph) { root.innerHTML = html; return; } T.innerHTML = html; kids(root, T.content); T.innerHTML = ''; }   // (__noMorph: tests draw it both ways and compare)
