// What an Armored Blight grows: bark. Not strapped-on plates but the fungus hardening over itself: the part's own surface, lifted a little off it.
import * as THREE from 'three';
import { C, fbm } from './sdf.js';

const SH_SEAM = C(0x140e0a), SH_A = C(0x3a3029), SH_B = C(0x463a2e), SH_C = C(0x2f2924), SH_RIM = C(0xa88a5c), SH_LIP = C(0x8c7552);

// ---- the carapace: the part's own surface, lifted a little off it and kept only where armour grows, coloured as bark
// split into plates (a jittered cell pattern) with dark seams between them and a paler lip where the bark ends.
const h3 = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
export function barkShell(geo, role, side, beast) {
  const isArm = role === 'ArmFront' || role === 'ArmBack', isBody = role === 'Body';
  if (!isArm && !isBody) return null;
  if (!geo.attributes.normal) geo.computeVertexNormals();
  geo.computeBoundingBox(); const b = geo.boundingBox, W = b.max.x - b.min.x, Hh = b.max.y - b.min.y, Dd = b.max.z - b.min.z;
  const P = geo.attributes.position, N = geo.attributes.normal, n = P.count;
  // smooth normals by position (the bake splits vertices along paint borders), so the lifted shell does not crack open
  const key = (i) => (Math.round(P.getX(i) * 4) + 8192) * 268435456 + (Math.round(P.getY(i) * 4) + 8192) * 16384 + Math.round(P.getZ(i) * 4) + 8192;
  const at = new Map(), own = new Int32Array(n), sum = []; for (let i = 0; i < n; i++) { const k = key(i); let j = at.get(k); if (j === undefined) { at.set(k, j = sum.length); sum.push(0, 0, 0); } own[i] = j; sum[j] += N.getX(i); sum[j + 1] += N.getY(i); sum[j + 2] += N.getZ(i); }
  const t = Math.max(1.2, Math.min(W, Hh) * 0.035), cell = Math.max(6, Math.min(W, Hh) * 0.28);
  // where the bark grows: 0 none .. 1 full; the edge of it is soft so the lip can be told apart
  const grow = (x, y, z, nx, ny, nz) => {
    const v = (y - b.min.y) / Math.max(1, Hh);
    if (beast && isBody) return Math.min(1, Math.max(0, (ny + 0.15) * 2.2)) * Math.min(1, Math.max(0, (v - 0.4) * 4));
    if (isBody) return Math.min(1, Math.max(0, (v - 0.36) * 5)) * Math.min(1, Math.max(0, (0.97 - v) * 8)) * (face ? 1 : Math.min(1, Math.max(0, (nz + 0.35) * 2.5)));   // a face on the body: bark all round it instead
    return Math.min(1, Math.max(0, (v - 0.62) * 5)) * Math.min(1, Math.max(0, (nx * side + ny + 0.3) * 2));   // an arm: a shoulder cap
  };
  // keep clear of the face: anything near a glowing eye or maw stays bare
  const AW = geo.attributes.aW, glow = [];
  if (AW) for (let i = 0; i < n; i += 2) if (AW.getZ(i) > 0.25) glow.push(P.getX(i), P.getY(i), P.getZ(i));
  const clear = Math.max(8, Math.min(W, Hh) * 0.13), face = glow.length > 0;
  const nearGlow = (x, y, z) => { for (let j = 0; j < glow.length; j += 3) { const dx = x - glow[j], dy = y - glow[j + 1], dz = z - glow[j + 2]; if (dx * dx + dy * dy + dz * dz < clear * clear) return true; } return false; };
  // (NOTES 542) only the corners that are kept are worked out, and only they go into the shape: it used to take a good part of a tenth of a second the first time an Armored creature came into the picture
  const put = new Int32Array(n).fill(-1), W0 = [], src = geo.index ? geo.index.array : null; let m = 0;
  for (let i = 0; i < n; i++) {
    const j = own[i], L = Math.sqrt(sum[j] * sum[j] + sum[j + 1] * sum[j + 1] + sum[j + 2] * sum[j + 2]) || 1, x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = grow(x, y, z, sum[j] / L, sum[j + 1] / L, sum[j + 2] / L);
    if (w > 0.5 && !nearGlow(x, y, z)) { put[i] = m++; W0.push(w); }
  }
  const idx = [], T = src ? src.length : n; for (let f = 0; f < T; f += 3) { const a = put[src ? src[f] : f], b2 = put[src ? src[f + 1] : f + 1], c = put[src ? src[f + 2] : f + 2]; if (a >= 0 && b2 >= 0 && c >= 0) idx.push(a, b2, c); }
  if (idx.length < 9) return null;
  const pos = new Float32Array(m * 3), nor = new Float32Array(m * 3), col = new Float32Array(m * 3);
  for (let i = 0; i < n; i++) {
    const o = put[i]; if (o < 0) continue; const j = own[i], L = Math.sqrt(sum[j] * sum[j] + sum[j + 1] * sum[j + 1] + sum[j + 2] * sum[j + 2]) || 1, nx = sum[j] / L, ny = sum[j + 1] / L, nz = sum[j + 2] / L, x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = W0[o];
    // plates: the nearest and next-nearest of a jittered lattice of cell centres; near the border between two, a seam
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell); let d1 = 1e18, d2 = 1e18, id = 0;
    for (let a2 = -1; a2 <= 1; a2++) for (let b2 = -1; b2 <= 1; b2++) for (let c2 = -1; c2 <= 1; c2++) {
      const X = cx + a2, Y = cy + b2, Z = cz + c2, dx = x - (X + h3(X, Y, Z)) * cell, dy = y - (Y + h3(Y, Z, X)) * cell, dz = z - (Z + h3(Z, X, Y)) * cell, d = dx * dx + dy * dy + dz * dz;
      if (d < d1) { d2 = d1; d1 = d; id = h3(X, Z, Y); } else if (d < d2) d2 = d;
    }
    const e = (Math.sqrt(d2) - Math.sqrt(d1)) / cell, seam = e < 0.07, edge = e < 0.16, lip = w < 0.7;
    // each plate stands at its own height, swelling toward its middle, so the plates read as separate scales
    const lift = t * (seam ? 0.55 : (0.85 + 0.5 * id) * (edge ? 0.8 + e : 1)), q = o * 3;
    pos[q] = x + nx * lift; pos[q + 1] = y + ny * lift; pos[q + 2] = z + nz * lift; nor[q] = nx; nor[q + 1] = ny; nor[q + 2] = nz;
    const base = id < 0.33 ? SH_A : id < 0.66 ? SH_B : SH_C, c = seam ? SH_SEAM : lip ? SH_LIP : edge ? SH_RIM : base, k = 0.9 + 0.2 * fbm(x * 0.08, y * 0.08, z * 0.08);
    col[q] = c[0] * k; col[q + 1] = c[1] * k; col[q + 2] = c[2] * k;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(idx); return out;
}
