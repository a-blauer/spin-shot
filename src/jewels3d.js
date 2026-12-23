// (NOTES 410) Jewelry you can see. The pieces come from tools/menu_art/jewelry.py (--mesh): one file, ui/jewels_3d.json, few
// triangles, their colours in the vertices. Here they are fitted to a finger or hung on a chest or a beard.
//   In the file a ring is drawn in its own units: x along the knuckles, y out from the back of the hand, z toward the
//   finger's root, the hole half a unit wide round the origin. A necklace is only what hangs from it, its loop at y -0.5.
import * as THREE from 'three';
import { JEWEL } from './jewels.js';

let HEAD = null, BUF = null, D0 = 0, going = null;
const GEO = new Map(), RAW = new Map(), after = [];
export const loadJewels = (url = 'ui/jewels_3d.json') => going || (going = fetch(url).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then((j) => {   // (JSON with the bytes as base64: a .bin is not served to everyone who has the link)
  const t = atob(j.d), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); HEAD = j.h; BUF = u.buffer; D0 = 0; for (const f of after.splice(0)) f();
}).catch((e) => { console.warn('jewels', e); }));
export const jewelsReady = () => !!HEAD, onJewels = (f) => { if (HEAD) f(); else after.push(f); };
function raw(id) {
  if (!HEAD || !HEAD[id]) return null; if (RAW.has(id)) return RAW.get(id);
  const [off, nv, ni, lo, sc] = HEAD[id], up = (n) => (n + 3) & ~3; let o = D0 + off; const q = new Uint16Array(BUF, o, nv * 3); o += up(nv * 6); const c = new Uint8Array(BUF, o, nv * 4); o += up(nv * 4); const n8 = new Int8Array(BUF, o, nv * 3); o += up(nv * 3); const idx = new Uint16Array(BUF, o, ni);
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), C = new THREE.Color();
  for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = lo[k] + q[i * 3 + k] * sc; nor[i * 3 + k] = n8[i * 3 + k] / 127; } const g = 1 + 0.3 * (c[i * 4 + 3] / 255); C.setRGB(Math.min(1, c[i * 4] / 255 * g), Math.min(1, c[i * 4 + 1] / 255 * g), Math.min(1, c[i * 4 + 2] / 255 * g), THREE.SRGBColorSpace); col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; }
  const R = { pos, nor, col, idx }; RAW.set(id, R); return R;
}
const make = (R, fn) => { const p = R.pos.slice(), v = [0, 0, 0]; for (let i = 0; i < p.length; i += 3) { v[0] = p[i]; v[1] = p[i + 1]; v[2] = p[i + 2]; fn(v); p[i] = v[0]; p[i + 1] = v[1]; p[i + 2] = v[2]; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(R.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(R.col, 3)); g.setIndex(new THREE.BufferAttribute(R.idx, 1)); return g; };
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// a ring for a finger of radius r whose neighbours are `gap` away: the band is squeezed to sit between them, what is on top keeps its shape
// slim: seen from close by (the thumb of a hand on a gun): a thinner, narrower band and a smaller top
export function ringGeo(id, r, gap, slim = false) {
  const key = `${id}|${r.toFixed(2)}|${gap.toFixed(2)}|${slim ? 1 : 0}`; if (GEO.has(key)) return GEO.get(key); const R = raw(id), B = JEWEL[id]; if (!R || !B) return null;
  const s = r / 0.5, big = B.f > 1, sx = big ? gap / 1.43 : Math.min(s, gap * 0.53 / 0.76), top = big ? sx * 1.12 : Math.min(s, Math.max(sx, gap * 0.98)), Y = 0.72;
  const g = make(R, slim ? (v) => { const h = Math.hypot(v[0], v[1]), k = ss(0.62, 0.84, v[1]), q = h > 0.5 ? (0.5 + (h - 0.5) * 0.6) / h : 1, t = s * 0.6, y0 = (0.5 + (Y - 0.5) * 0.6) * s; const x = v[0] * q * s, y = v[1] * q * s; v[0] = x + (v[0] * t - x) * k; v[2] *= s * 0.56 + (t - s * 0.56) * k; v[1] = y + (y0 + (v[1] - Y) * t - y) * k; } : (v) => { const k = ss(0.6, 0.8, v[1]); v[0] *= big ? sx : sx + (top - sx) * k; v[2] *= s * 0.84 + (top - s * 0.84) * k; v[1] = v[1] <= Y ? v[1] * s : Y * s + (v[1] - Y) * top; }); GEO.set(key, g); return g;
}
export function pendantGeo(id, k) { const key = `${id}|p|${k.toFixed(2)}`; if (GEO.has(key)) return GEO.get(key); const R = raw(id); if (!R) return null; const g = make(R, (v) => { v[0] *= k; v[1] = (v[1] + 0.5) * k; v[2] = (v[2] - 0.12) * k * 0.8; }); GEO.set(key, g); return g; }
// which finger each worn ring goes on: [{ id, at, f }], at 0 to 3 the right hand from the index finger to the little one, 4 to 7 the left.
// Big rings first, where there is room side by side; one that cannot be placed whole goes on what is left.
export function fingerPlan(ids) {
  const free = Array(8).fill(true), out = [], L = ids.filter((id) => JEWEL[id] && JEWEL[id].k === 'ring').map((id, i) => ({ id, i, f: JEWEL[id].f }));
  const put = (q, at) => { for (let k = 0; k < q.f; k++) free[at + k] = false; out.push({ id: q.id, i: q.i, at, f: q.f }); };
  for (const q of L.filter((x) => x.f > 1).sort((a, b) => b.f - a.f)) { const at = (q.f === 3 ? [0, 4, 1, 5] : [1, 5, 0, 4, 2, 6]).find((a) => Math.floor(a / 4) === Math.floor((a + q.f - 1) / 4) && Array.from({ length: q.f }, (_, k) => free[a + k]).every(Boolean)); if (at !== undefined) put(q, at); else { const a = free.findIndex(Boolean); if (a >= 0) put({ ...q, f: 1 }, a); } }
  for (const q of L.filter((x) => x.f === 1)) { const at = [2, 6, 1, 5, 0, 4, 3, 7].find((a) => free[a]); if (at !== undefined) put(q, at); }
  return out.sort((a, b) => a.at - b.at);
}
export const necksOf = (ids) => ids.filter((id) => JEWEL[id] && JEWEL[id].k === 'neck');
