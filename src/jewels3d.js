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
export function ringGeo(id, r, gap) {
  const key = `${id}|${r.toFixed(2)}|${gap.toFixed(2)}`; if (GEO.has(key)) return GEO.get(key); const R = raw(id), B = JEWEL[id]; if (!R || !B) return null;
  const s = r / 0.5, big = B.f > 1, sx = big ? gap / 1.43 : Math.min(s, Math.max(r * 1.92, gap * 0.53 / 0.76))   /* (NOTES 486) never narrower than the finger in it */, top = big ? sx * 1.12 : Math.min(s, Math.max(sx, gap * 0.98)), Y = 0.72;
  const g = make(R, (v) => { const k = ss(0.6, 0.8, v[1]); v[0] *= big ? sx : sx + (top - sx) * k; v[2] *= s * 0.84 + (top - s * 0.84) * k; v[1] = v[1] <= Y ? v[1] * s : Y * s + (v[1] - Y) * top; }); GEO.set(key, g); return g;
}
export function pendantGeo(id, k) { const key = `${id}|p|${k.toFixed(2)}`; if (GEO.has(key)) return GEO.get(key); const R = raw(id); if (!R) return null; const g = make(R, (v) => { v[0] *= k; v[1] = (v[1] + 0.5) * k; v[2] = (v[2] - 0.12) * k * 0.8; }); GEO.set(key, g); return g; }
// (NOTES 412) the hoop a charm hangs from: a short fat band seen through its hole, two rims and a channel between them, all of one metal (at this size a coloured channel read as black); radius 1
const HOOP = { gold: 0xe39c20, silver: 0xb4c0cc, iron: 0x747b86, brass: 0xc08c2c, copper: 0xa9502c, twig: 0x7a4c28 };
export function hoopGeo(id) {
  const key = id + '|h'; if (GEO.has(key)) return GEO.get(key); const Q = JEWEL[id].look, C = new THREE.Color(), V = [], F = [], L = [], N = 26, c1 = HOOP[Q.metal] || HOOP.gold, w = 0.33;
  const sec = [[-w, 0, 2], [-w, 0, 1], [-w * 1.08, 0.2, 1], [-w * 0.98, 0.46, 1], [-w * 0.6, 0.5, 1], [-w * 0.46, 0.36, 0], [w * 0.46, 0.36, 0], [w * 0.6, 0.5, 1], [w * 0.98, 0.46, 1], [w * 1.08, 0.2, 1], [w, 0, 1], [w, 0, 2]], K = sec.length;   // [along the hole, out from it, colour: 0 the channel, 1 the rims, 2 the inside]
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; for (const [z, o, k] of sec) { const r = 0.76 + o * 0.66; V.push(Math.sin(a) * r, -Math.cos(a) * r, z); C.setHex(c1); if (k !== 1) C.multiplyScalar(k ? 0.75 : 0.85); L.push(C.r, C.g, C.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const q = (j + 1) % K, a = i * K + j, b = i * K + q; F.push(a, a + K, b, b, a + K, b + K); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L, 3)); g.setIndex(F); g.computeVertexNormals(); GEO.set(key, g); return g;
}
// which finger each worn ring goes on: [{ id, at, f }], at 0 to 3 the right hand from the index finger to the little one, 4 to 7 the left.
// Big rings first, where there is room side by side; one that cannot be placed whole goes on what is left.
// (NOTES 436) a piece can name its place, 'r_owl@6' (a finger as above; for an earring 0 or 1, which ear): those go where they say, the rest as before.
const split = (s) => { const [id, at] = String(s).split('@'), n = at === undefined || at === '' ? -1 : +at; return [id, Number.isInteger(n) ? n : -1]; };
export const spotFits = (at, f) => at >= 0 && at + f <= 8 && Math.floor(at / 4) === Math.floor((at + f - 1) / 4);
export function fingerPlan(ids) {
  const free = Array(8).fill(true), out = [], L = ids.map(split).filter(([id]) => JEWEL[id] && JEWEL[id].k === 'ring').map(([id, want], i) => ({ id, want, i, f: JEWEL[id].f }));
  const put = (q, at) => { for (let k = 0; k < q.f; k++) free[at + k] = false; out.push({ id: q.id, i: q.i, at, f: q.f }); };
  for (const q of L) if (spotFits(q.want, q.f) && Array.from({ length: q.f }, (_, k) => free[q.want + k]).every(Boolean)) { put(q, q.want); q.set = true; }
  for (const q of L.filter((x) => x.f > 1 && !x.set).sort((a, b) => b.f - a.f)) { const at = (q.f === 3 ? [0, 4, 1, 5] : [1, 5, 0, 4, 2, 6]).find((a) => Math.floor(a / 4) === Math.floor((a + q.f - 1) / 4) && Array.from({ length: q.f }, (_, k) => free[a + k]).every(Boolean)); if (at !== undefined) put(q, at); else { const a = free.findIndex(Boolean); if (a >= 0) put({ ...q, f: 1 }, a); } }
  for (const q of L.filter((x) => x.f === 1 && !x.set)) { const at = [2, 6, 1, 5, 0, 4, 3, 7].find((a) => free[a]); if (at !== undefined) put(q, at); }
  return out.sort((a, b) => a.at - b.at);
}
// what is in each ear: [the first ear's, the second's], null for none; and their places in the list of earrings
export const earPlan = (ids) => { const L = ids.map(split).filter(([id]) => JEWEL[id] && JEWEL[id].k === 'neck'), out = [null, null]; L.forEach(([id, want], i) => { if ((want === 0 || want === 1) && !out[want]) { out[want] = { id, i }; L[i][2] = 1; } }); L.forEach(([id, , set], i) => { if (set) return; const k = out.indexOf(null); if (k >= 0) out[k] = { id, i }; }); return out; };
export const necksOf = (ids) => earPlan(ids).map((q) => q && q.id);
