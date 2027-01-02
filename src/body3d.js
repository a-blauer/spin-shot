// Enemies in the round.
//
// Every creature in the game is drawn as a set of flat painted parts (a body, a head, arms, legs, a tail, wings, whatever
// it is holding). This turns each of those parts into a solid:
//
//  SCULPTING  The part's silhouette is read off the art. For every point inside it we work out how far it is from the
//             edge and how wide the limb is at that point, and raise the surface to a round cross-section: an arm becomes
//             a tube, a belly becomes a dome, a blade stays thin. The same is done on the back, so the two shells meet at
//             the outline. The big forms come first and nothing is added that the outline does not already say.
//  PAINTING   The front keeps the painted art exactly. The back cannot (it would show a second face), so it is painted in
//             the art's own colour blocks: every vertex takes the average colour of the art around it, which keeps the
//             shirt a shirt and the hair hair, and loses the features. Light then falls on the forms in the same two
//             bands as the rest of the world.
//  RIGGING    The parts hang on the pivots they always had, but now in depth: legs swing fore and aft, arms come up and
//             reach forward, the body leans into a run and goes over backwards when it dies, and the whole thing turns
//             to face whoever it is after instead of always facing you.
//  COST       Each part of each kind of creature is one instanced mesh, so a room of sixty enemies of eight kinds is some
//             sixty draw calls and no per-frame geometry work; a creature is two to four thousand triangles.
import { SORTS } from './sorts.js';
import { actorFor, trailsTidy } from './bossact.js';
import * as THREE from 'three';
import { thin, Eye } from './lod.js';
import { Atlas, G as UNI, toonMaterial, LXU, LX_GLSL, sprite, Cam } from './render.js';
import { Affix, drawAffixes, spots } from './affix3d.js';
import { barkShell } from './blight_gear.js';
import { Puppet, getParts } from './puppet.js';
import { BLIGHT, blightMaterial, blightShadow, strainRGB, wholeOf, wholeIndex, HEAD } from './blight.js';
import { Book, bookMesh } from './ledger.js';
import { isFolk, isSea, dyeOf, ghostOf, folkInit, folkBegin, folkDraw, folkEnd, folkStats, folkAhead, SH, SHTOP } from './folk.js';
import { six } from './six.js';
import { gaitFor, folkFrame } from './folk_moves.js';

const D2R = Math.PI / 180;
const DEPTH = { Body: 0.82, Head: 1.0, ArmFront: 1.0, ArmBack: 1.0, LegFront: 1.0, LegBack: 1.0, Tail: 0.85, WingFront: 0.14, WingBack: 0.14, Prop: 0.4 };

// ------------------------------------------------------------------------------------------------ sculpting a part
const _cv = typeof document !== 'undefined' ? document.createElement('canvas') : null;
function sculpt(D, role, soft = 0) {
  const m = Atlas.meta[D.tex], tex = Atlas.tex[m.atlas], img = tex && tex.image;
  const W = D.size[0], H = D.size[1];
  const RW = Math.max(10, Math.min(56, Math.round(W / 2.2))), RH = Math.max(10, Math.min(56, Math.round(H / 2.2)));
  let px = null;
  if (img && _cv) {
    _cv.width = RW; _cv.height = RH; const c = _cv.getContext('2d', { willReadFrequently: true }); c.clearRect(0, 0, RW, RH);
    const iw = img.width, ih = img.height;
    try { c.drawImage(img, m.u0 * iw, m.v0 * ih, (m.u1 - m.u0) * iw, (m.v1 - m.v0) * ih, 0, 0, RW, RH); px = c.getImageData(0, 0, RW, RH).data; } catch (e) { px = null; }
  }
  const N = RW * RH, inside = new Uint8Array(N), d = new Float32Array(N);
  for (let i = 0; i < N; i++) inside[i] = px ? (px[i * 4 + 3] > (soft ? 20 : 110) ? 1 : 0) : 1;
  // distance to the outline, in cm (two-pass chamfer); the picture's own border counts as outline
  const sx = W / RW, sy = H / RH, BIG = 1e6, diag = Math.hypot(sx, sy);
  for (let i = 0; i < N; i++) d[i] = inside[i] ? BIG : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= RW || y >= RH ? 0 : d[y * RW + x]);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x; if (!inside[i]) continue; d[i] = Math.min(d[i], at(x - 1, y) + sx, at(x, y - 1) + sy, at(x - 1, y - 1) + diag, at(x + 1, y - 1) + diag); }
  for (let y = RH - 1; y >= 0; y--) for (let x = RW - 1; x >= 0; x--) { const i = y * RW + x; if (!inside[i]) continue; d[i] = Math.min(d[i], at(x + 1, y) + sx, at(x, y + 1) + sy, at(x + 1, y + 1) + diag, at(x - 1, y + 1) + diag); }
  // how wide the form is here: every point takes the height of the ridge it runs down from
  const r = Float32Array.from(d), order = Array.from({ length: N }, (_, i) => i).filter((i) => inside[i]).sort((a, b) => d[b] - d[a]);
  for (const i of order) { const x = i % RW, y = (i / RW) | 0; let best = r[i];
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const X = x + ox, Y = y + oy; if (X < 0 || Y < 0 || X >= RW || Y >= RH) continue; const j = Y * RW + X; if (d[j] > d[i] && r[j] > best) best = r[j]; }
    r[i] = best; }
  const k = DEPTH[role] ?? 0.6, cap = Math.min(W, H) * 0.5;
  const height = (i) => { if (!inside[i]) return 0; const R = Math.min(r[i], cap), q = Math.min(d[i], R); return Math.sqrt(Math.max(0, R * R - (R - q) * (R - q))) * k; };
  const hf = new Float32Array(N); for (let i = 0; i < N; i++) hf[i] = height(i);
  // one pass of smoothing keeps the facets broad
  const hs = Float32Array.from(hf);
  for (let y = 1; y < RH - 1; y++) for (let x = 1; x < RW - 1; x++) { const i = y * RW + x; if (inside[i]) hs[i] = (hf[i] * 4 + hf[i - 1] + hf[i + 1] + hf[i - RW] + hf[i + RW]) / 8; }
  const sampleH = (u, v) => { const X = Math.max(0, Math.min(RW - 1, u * RW - 0.5)), Y = Math.max(0, Math.min(RH - 1, v * RH - 0.5)), x0 = X | 0, y0 = Y | 0, x1 = Math.min(RW - 1, x0 + 1), y1 = Math.min(RH - 1, y0 + 1), fx = X - x0, fy = Y - y0;
    return (hs[y0 * RW + x0] * (1 - fx) + hs[y0 * RW + x1] * fx) * (1 - fy) + (hs[y1 * RW + x0] * (1 - fx) + hs[y1 * RW + x1] * fx) * fy; };
  // the colour blocks of the art, for the back
  let ar = 0.5, ag = 0.5, ab = 0.5, an = 0;
  if (px) { for (let i = 0; i < N; i++) if (inside[i]) { ar += px[i * 4]; ag += px[i * 4 + 1]; ab += px[i * 4 + 2]; an++; } if (an) { ar /= an * 255; ag /= an * 255; ab /= an * 255; } }
  const blockColour = (u, v) => { if (!px) return [ar, ag, ab]; const cx = Math.round(u * RW - 0.5), cy = Math.round(v * RH - 0.5), R = 3; let rr = 0, gg = 0, bb = 0, n = 0;
    for (let oy = -R; oy <= R; oy++) for (let ox = -R; ox <= R; ox++) { const X = cx + ox, Y = cy + oy; if (X < 0 || Y < 0 || X >= RW || Y >= RH) continue; const j = Y * RW + X; if (!inside[j]) continue; rr += px[j * 4]; gg += px[j * 4 + 1]; bb += px[j * 4 + 2]; n++; }
    return n ? [rr / n / 255, gg / n / 255, bb / n / 255] : [ar, ag, ab]; };

  // The mesh. A grid is laid over the picture and the outline is cut through it cell by cell (marching squares), so the
  // edge of the solid is a clean run of short straight facets that follows the art, and the front and back shells meet
  // exactly on it: a closed form with no painted edge to fall apart when it is seen from the side.
  const nx = Math.max(4, Math.min(16, Math.round(W / 7))), ny = Math.max(4, Math.min(16, Math.round(H / 7)));
  const pos = [], uv = [], nor = [], col = [], side = [], idx = [];
  const [u0, v0, u1, v1] = m.gl || (m.gl = [m.u0, 1 - m.v1, m.u1, 1 - m.v0]);
  // how much of the art covers the neighbourhood of a grid point (0..1)
  const cover = (u, v) => { const cx = u * RW - 0.5, cy = v * RH - 0.5, R = Math.max(1, Math.round(RW / nx * 0.5)), Ry = Math.max(1, Math.round(RH / ny * 0.5)); let n = 0, t = 0;
    for (let oy = -Ry; oy <= Ry; oy++) for (let ox = -R; ox <= R; ox++) { const X = Math.round(cx + ox), Y = Math.round(cy + oy); t++; if (X >= 0 && Y >= 0 && X < RW && Y < RH && inside[Y * RW + X]) n++; } return n / t; };
  const F = new Float32Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) F[j * (nx + 1) + i] = cover(i / nx, j / ny) - (soft ? 0.12 : 0.42);
  let zmax = 0; const seen = new Map();
  const vert = (key, u, v, rim, s) => {
    const kk = key + (s ? 'b' : 'f'); let id = seen.get(kk); if (id !== undefined) return id;
    const h = rim ? 0 : Math.max(sampleH(u, v), 0.6); zmax = Math.max(zmax, h);
    const e = 0.5 / Math.max(nx, ny), gx = (sampleH(u + e, v) - sampleH(u - e, v)) / (2 * e * W), gy = (sampleH(u, v - e) - sampleH(u, v + e)) / (2 * e * H), zz = rim ? 0.25 : 1, L = Math.hypot(gx, gy, zz) || 1;
    id = pos.length / 3;
    pos.push((u - 0.5) * W, (0.5 - v) * H, s ? -h : h); uv.push(u0 + (u1 - u0) * u, v1 + (v0 - v1) * v);
    nor.push(-gx / L, -gy / L, (s ? -zz : zz) / L); const c = blockColour(u, v); col.push(c[0], c[1], c[2]); side.push(s);
    seen.set(kk, id); return id;
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], f = C.map(([a, b]) => F[b * (nx + 1) + a]);
    if (f[0] < 0 && f[1] < 0 && f[2] < 0 && f[3] < 0) continue;
    for (let s = 0; s < 2; s++) {
      const poly = [];
      for (let k = 0; k < 4; k++) { const A = C[k], B = C[(k + 1) & 3], fa = f[k], fb = f[(k + 1) & 3];
        if (fa >= 0) poly.push(vert(A[0] + ',' + A[1], A[0] / nx, A[1] / ny, false, s));
        if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb), x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, lo = (A[0] + A[1] * 100 < B[0] + B[1] * 100) ? A : B, hi = lo === A ? B : A;
          poly.push(vert('e' + lo[0] + ',' + lo[1] + '>' + hi[0] + ',' + hi[1], x / nx, y / ny, true, s)); } }
      for (let k = 1; k + 1 < poly.length; k++) { if (s) idx.push(poly[0], poly[k], poly[k + 1]); else idx.push(poly[0], poly[k + 1], poly[k]); }
    }
  }
  // Art too fine or too faint to raise a form from (a crackle of lightning, a glassy wing): try again reading fainter
  // paint as solid, and if there is still nothing, it stays a flat painted card that turns with the body.
  if (!idx.length && !soft) return sculpt(D, role, 1);
  if (!idx.length) {
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push((u - 0.5) * W, (0.5 - v) * H, 0); uv.push(u0 + (u1 - u0) * u, v1 + (v0 - v1) * v); nor.push(0, 0, 1); col.push(ar, ag, ab); side.push(2); }
    idx.push(0, 3, 1, 1, 3, 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  g.setIndex(idx);
  return { geo: g, thick: zmax, tris: idx.length / 3 };
}

// ------------------------------------------------------------------------------------------------ the material
const MATS = new Map();
function material(atlas) {
  if (MATS.has(atlas)) return MATS.get(atlas);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...LXU, map: { value: Atlas.tex[atlas] }, sunDir: UNI.sunDir, fogColor: UNI.fogColor, fogParams: UNI.fogParams, spriteTint: UNI.spriteTint },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      attribute float aSide; attribute vec4 iTint; attribute vec4 iStat; attribute vec3 color;
      varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vSide; varying vec4 vTint; varying vec4 vStat;
      void main() {
        vec4 p = instanceMatrix * vec4(position, 1.0);
        vec4 w = modelMatrix * p; vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vUv = uv; vCol = color; vSide = aSide; vTint = iTint; vStat = iStat;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D map; uniform vec3 sunDir; uniform vec3 fogColor; uniform vec4 fogParams; uniform vec3 spriteTint;
      ${LX_GLSL}
      varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vSide; varying vec4 vTint; varying vec4 vStat;
      void main() {
        vec4 t = texture2D(map, vUv);
        // the front is the painting; the back is its colour blocks, and so is any sliver of the solid the painting does not reach
        if (vSide > 1.5 && t.a < 0.3) discard;   // a flat card keeps its painted edge
        vec3 base = vSide > 1.5 ? t.rgb : mix(vCol, t.rgb, smoothstep(0.3, 0.6, t.a) * (1.0 - step(0.5, vSide)));
        // right up against the eye it thins out to nothing instead of filling the view (a solid body can be stood inside; a cut-out could not)
        float dist = distance(vW, cameraPosition);
        if (dist < 32.0) { float keep = smoothstep(12.0, 32.0, dist); vec2 q = floor(mod(gl_FragCoord.xy, 4.0)); float th = (q.x * 4.0 + mod(q.y * 2.0 + q.x * 3.0, 4.0) + 0.5) / 16.0; if (keep < fract(th + q.y * 0.25)) discard; }
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        // two bands of light, as on everything else, held closer together so the painted colours stay the painted colours
        float ndl = dot(n, sunDir), band = smoothstep(-0.05, 0.1, ndl);
        vec3 c = base * mix(vec3(0.70, 0.72, 0.82), vec3(1.03, 1.02, 0.99), band);
        c *= mix(0.9, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
        // a little of the outline's dark at grazing angles, so the round edge reads against the room
        vec3 vd = normalize(cameraPosition - vW); float rim = 1.0 - clamp(abs(dot(n, vd)), 0.0, 1.0);
        c *= 1.0 - smoothstep(0.72, 1.0, rim) * 0.35;
        c += base * (lxLocal(n, vW) + lxBounce(n, band, fogColor));   // lit by the room's lamps (NOTES 198)
        c += lxRim(n, vW, base, vec3(1.0, 0.98, 0.94));   // a rim of light so it stands off the room (NOTES 199)
        c *= vTint.rgb * spriteTint;
        c = mix(c, vStat.rgb, clamp(vStat.a * (0.2 + 0.8 * smoothstep(0.3, 0.92, rim)), 0.0, 1.0));   // a status on it (enemies.js animate)
        vec3 fc = vStat.a > 0.01 ? min(vStat.rgb * 1.1 + 0.08, vec3(1.0)) : vec3(1.0, 0.98, 0.92);
        c = mix(c, mix(c * 1.35 + fc * 0.34, fc, smoothstep(0.12, 0.7, rim)), clamp(vTint.a, 0.0, 1.0) * (vStat.a > 0.01 ? 0.8 : 1.0));   /* (NOTES 373) the flash burns at the edge; the body still shows inside it */
        float f = clamp(1.0 - exp(-max(dist - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w;
        gl_FragColor = vec4(mix(c, fogColor, f), 1.0);
      }`,
  });
  MATS.set(atlas, m); return m;
}

// ------------------------------------------------------------------------------------------------ the batches
// one instanced mesh for each part of each kind of creature
const KINDS = new Map();   // creature -> [{ mesh, tint, n, cap, D }]
let SCENE = null, PARTS = null;
export function bodies3dInit(scene, parts) {
  for (const list of KINDS.values()) { if (list.whole) for (const Q of [...list.whole.Q, list.whole.S]) if (Q.m.parent) Q.m.parent.remove(Q.m); for (const K of list) { if (!K) continue; if (K.shellM && K.shellM.parent) K.shellM.parent.remove(K.shellM); if (!K.mesh) continue; if (K.mesh.parent) K.mesh.parent.remove(K.mesh); K.mesh.geometry.dispose(); } }
  KINDS.clear(); MATS.clear(); SCENE = scene; folkInit(scene); PARTS = parts || getParts(); Affix.init(scene);
  if (EYES) { for (const m of EYES.parts) { if (m.parent) m.parent.remove(m); m.dispose(); } EYES = null; } if (EYEF) { if (EYEF.m.parent) EYEF.m.parent.remove(EYEF.m); EYEF.m.dispose(); EYEF = null; }
  if (HOLES) { if (HOLES.m.parent) HOLES.m.parent.remove(HOLES.m); HOLES.m.dispose(); HOLES = null; } if (WXH) { if (WXH.m.parent) WXH.m.parent.remove(WXH.m); WXH.m.dispose(); WXH = null; } if (PUDS) { if (PUDS.m.parent) PUDS.m.parent.remove(PUDS.m); PUDS.m.dispose(); PUDS = null; }
  if (TEETH) { if (TEETH.mesh.parent) TEETH.mesh.parent.remove(TEETH.mesh); TEETH.mesh.dispose(); TEETH = null; }
}
// Eyes (the redrawn Blight): not part of the sculpt, which can only colour its corners and so blurs anything small, but
// small meshes set in each socket, each one flat colour so its edges stay sharp. They used to be big scowling cartoon eyes
// (a lit ball cut along an angry lid, a dark rim, a slit pupil); now they are embers sunk in the face (NOTES 101): a small
// almond of light in the strain's glow, unshaded, set in a dark hollow, with no lid line and no pupil. One instanced mesh
// each.
let EYES = null;
// (NOTES 373) the hole a creature climbs out of: broken earth heaped round a dark pit, clods lying about. One mesh, one call.
let HOLES = null, WXH = null; const ofWax = (c) => c === 'Waxling' || c === 'Chorister';      // (NOTES 611) those of the Candle Cathedral come up out of wax
function holeMesh(wax = false) {
  const pos = [], col = [], nor = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let sd = 5; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; R(); R();
  const E = wax ? [[0.86, 0.76, 0.50], [0.76, 0.64, 0.38], [0.93, 0.85, 0.62]] : [[0.33, 0.235, 0.16], [0.25, 0.17, 0.115], [0.4, 0.29, 0.2]], tri = (p, q, r, k, k2 = k, k3 = k) => { a.fromArray(q).sub(b.fromArray(p)); c.fromArray(r).sub(b); a.cross(c).normalize(); const f = a.y < 0 ? -1 : 1; pos.push(...p, ...(f < 0 ? r : q), ...(f < 0 ? q : r)); col.push(...k, ...(f < 0 ? k3 : k2), ...(f < 0 ? k2 : k3)); for (let i = 0; i < 3; i++) nor.push(a.x * f, a.y * f, a.z * f); };
  const n = 15, pit = [], lip = [], out = []; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + (R() - 0.5) * 0.2, P = (r, y) => [Math.cos(t) * r, y, Math.sin(t) * r]; pit.push(P(0.34 + R() * 0.05, 0.012)); lip.push(P(0.45 + R() * 0.07, 0.05 + R() * 0.075)); out.push(P(0.6 + R() * 0.16, 0.004)); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, k = E[i % 3], D = wax ? [0.55, 0.34, 0.12] : [0.035, 0.022, 0.018], M = wax ? [0.74, 0.56, 0.26] : [0.12, 0.08, 0.055]; tri([0, 0.01, 0], pit[i], pit[j], D); tri(pit[i], lip[i], lip[j], M); tri(pit[i], lip[j], pit[j], M); tri(lip[i], out[i], out[j], k); tri(lip[i], out[j], lip[j], E[(i + 1) % 3]); }
  for (let i = 0; i < 11; i++) { const t = R() * 6.283, d = 0.5 + R() * 0.36, x = Math.cos(t) * d, z = Math.sin(t) * d, r = 0.03 + R() * 0.045, y = 0.02 + (d < 0.6 ? 0.06 : 0), k = E[i % 3], Q = [0, 1, 2, 3].map((q) => [x + Math.cos(t + q * 1.57 + R() * 0.5) * r, y - 0.02, z + Math.sin(t + q * 1.57 + R() * 0.5) * r]), T = [x + (R() - 0.5) * r, y + r * (0.9 + R() * 0.6), z + (R() - 0.5) * r]; for (let q = 0; q < 4; q++) tri(Q[q], Q[(q + 1) % 4], T, k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.InstancedMesh(g, toonMaterial({ vcol: true, surface: true, double: true }), 48); m.frustumCulled = false; m.count = 0; m.userData.noShadow = true; SCENE.add(m); return m;
}
// (NOTES 584) ... and the seafolk's: no earth, a pool that wells up through the stones, with a rim of foam round it and bubbles in it
let PUDS = null;
function poolMesh() {
  const pos = [], col = [], nor = [], ix = []; let sd = 11; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; R(); R();
  const n = 30, put = (x, y, z, c, u) => { pos.push(x, y, z); col.push(...c); const l = Math.hypot(...u); nor.push(u[0] / l, u[1] / l, u[2] / l); return pos.length / 3 - 1; };
  const DEEP = [0.055, 0.25, 0.33], POOL = [0.13, 0.46, 0.53], EDGE = [0.36, 0.74, 0.76], FOAM = [0.86, 0.96, 0.95], W = Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832; return 0.53 + 0.024 * Math.sin(t * 2 + 1) + 0.013 * Math.sin(t * 5 + 2.2); });
  const ring = (r, y, c, a, b) => W.map((w, i) => { const t = i / n * 6.2832, k = w * r; return put(Math.cos(t) * k, y, Math.sin(t) * k, c, [Math.cos(t) * a, b, Math.sin(t) * a]); }), sew = (p, q) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; ix.push(p[i], q[j], q[i], p[i], p[j], q[j]); } };
  const mid = put(0, 0.012, 0, DEEP, [0, 1, 0]), a = ring(0.55, 0.012, DEEP, 0, 1), b = ring(0.92, 0.012, POOL, 0, 1), c = ring(0.96, 0.016, EDGE, -0.4, 1), d = ring(1.0, 0.034, FOAM, -0.5, 1), e = ring(1.055, 0.036, FOAM, 0.5, 1), f = ring(1.10, 0.018, FOAM, 1.4, 1), g = ring(1.13, 0.002, EDGE, 1, 1);
  for (let i = 0; i < n; i++) ix.push(mid, a[(i + 1) % n], a[i]); sew(a, b); sew(b, c); sew(c, d); sew(d, e); sew(e, f); sew(f, g);
  const dome = (x, z, r, y) => { const rows = 3, m = 9, L = []; for (let k = 0; k <= rows; k++) { const q = k / rows * 1.5708; L.push(Array.from({ length: k === rows ? 1 : m }, (_, i) => { const t = i / m * 6.2832, h = Math.cos(q); return put(x + Math.cos(t) * r * h, y + Math.sin(q) * r * 0.86, z + Math.sin(t) * r * h, k > 1 ? [0.95, 1, 1] : [0.56, 0.86, 0.88], [Math.cos(t) * h, Math.sin(q) + 0.01, Math.sin(t) * h]); })); } for (let k = 0; k < rows; k++) for (let i = 0; i < m; i++) { const j = (i + 1) % m, A = L[k], B = L[k + 1]; if (k === rows - 1) ix.push(A[i], B[0], A[j]); else { ix.push(A[i], B[i], B[j]); ix.push(A[i], B[j], A[j]); } } };
  for (let i = 0; i < 9; i++) { const t = i * 2.4 + R(), r = i < 5 ? 0.12 + 0.26 * R() : 0.55 + 0.05 * R(); dome(Math.cos(t) * r, Math.sin(t) * r, 0.022 + 0.034 * R(), i < 5 ? 0.008 : 0.03); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(ix);
  const m = new THREE.InstancedMesh(G, toonMaterial({ vcol: true, double: true }), 48); m.frustumCulled = false; m.count = 0; m.userData.noShadow = true; SCENE.add(m); return m;
}
function eyeMats(list) {
  if (!list || !list.length) return null;
  return list.map((e) => { const o = new THREE.Vector3(...e.out).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), o);
    const c = new THREE.Vector3(...e.at).addScaledVector(o, e.r * 0.1); return new THREE.Matrix4().compose(c, q, new THREE.Vector3(-(e.s || 1) * e.r, e.r, e.r)); });   // local +x toward the nose on both sides
}
function eyeMesh(geo, mat, cap) { const m = new THREE.InstancedMesh(geo, mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; return m; }
// an almond: a flattened ball pinched toward both corners, its inner corner (local +x, the nose side) a little low
function almond(g, sx, sy, sz, slant) {
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, x * sx, (y * (1 - 0.55 * x * x) - slant * x) * sy, z * sz); }
  g.computeVertexNormals(); return g;
}
function eyes() {
  if (EYES) return EYES;
  const ember = almond(new THREE.SphereGeometry(1, 12, 7), 0.56, 0.4, 0.4, 0.05); ember.translate(0, -0.03, 0.14);
  const hollow = almond(new THREE.SphereGeometry(1, 12, 7), 0.74, 0.58, 0.3, 0.03); hollow.translate(0, -0.01, -0.14);
  const side = THREE.DoubleSide, lit = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, side }), dark = new THREE.MeshBasicMaterial({ color: 0x1e130d, fog: false, side });
  EYES = { n: 0, cap: 64, parts: [eyeMesh(ember, lit, 64), eyeMesh(hollow, dark, 64)] };
  EYES.parts[0].instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(64 * 3), 3); EYES.parts[0].instanceColor.setUsage(THREE.DynamicDrawUsage);
  EYES.parts[1].instanceMatrix = EYES.parts[0].instanceMatrix; for (const m of EYES.parts) SCENE.add(m);
  return EYES;
}
// (NOTES 444) far off: the ember alone, with a third of the sides
let EYEF = null;
function eyesFar() { if (EYEF && EYEF.n < EYEF.cap) return EYEF; const old = EYEF, cap = old ? old.cap * 2 : 128, g = old ? old.m.geometry : almond(new THREE.SphereGeometry(1, 7, 4), 0.62, 0.46, 0.4, 0.05); if (!old) g.translate(0, -0.03, 0.14);
  const m = eyeMesh(g, old ? old.m.material : new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), cap); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  if (old) { m.instanceMatrix.array.set(old.m.instanceMatrix.array); m.instanceColor.array.set(old.m.instanceColor.array); SCENE.remove(old.m); old.m.dispose(); } SCENE.add(m); return (EYEF = { n: old ? old.n : 0, cap, m }); }
function growEyes() {
  const E = EYES, cap = E.cap * 2;
  E.parts = E.parts.map((old, i) => { const m = eyeMesh(old.geometry, old.material, cap); m.instanceMatrix.array.set(old.instanceMatrix.array);
    if (i === 0) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.instanceColor.array.set(old.instanceColor.array); }
    SCENE.remove(old); old.dispose(); SCENE.add(m); return m; });
  E.parts[1].instanceMatrix = E.parts[0].instanceMatrix; E.cap = cap;
}
// the outermost points of a part in 26 directions: enough to lay a body on the floor any way up
function hullPoints(geo) {
  const p = geo.getAttribute('position'), out = [], a = p.array, st = Math.max(1, Math.floor(p.count / 2500));
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { if (!x && !y && !z) continue; let b = -1, m = -1e9; for (let i = 0; i < p.count; i += st) { const d = p.getX(i) * x + p.getY(i) * y + p.getZ(i) * z; if (d > m) { m = d; b = i; } } if (b >= 0 && !out.includes(b)) out.push(b); }
  return out.map((i) => new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)));
}
// how a body goes down: the many-legged and the shelled on their backs, beasts on their sides, the rooted and the robed in a heap
const OVER = new Set(['Cogspider', 'Creeper', 'B_Devourer', 'B_Carapace']), SIDE = new Set(['B_Barkhide', 'B_Reaper', 'B_BroodMother']), HEAP = new Set(['B_MirrorQueen', 'B_HollowKing', 'WeepingWidow', 'BogToadstool', 'BoilerPuff', 'GlowwormLurker', 'B_Toad']);
function deathWay(b, c) { return !b.sculpted ? 'fall' : OVER.has(c) ? 'over' : HEAP.has(c) ? 'heap' : b.beast || SIDE.has(c) ? 'side' : b.parts.some((P) => P.role === 'LegFront') ? 'fall' : b.leanK === 0 ? 'heap' : 'air'; }
// the lowest points of a part (a band at the bottom of it, thinned to a few) for keepOnFloor()
function contactPoints(geo) {
  const P = geo.attributes.position, n = P.count; let lo = Infinity; for (let i = 0; i < n; i++) lo = Math.min(lo, P.getY(i));
  const L = []; for (let i = 0; i < n; i++) if (P.getY(i) < lo + 4) L.push(i);
  const out = [], st = Math.max(1, Math.floor(L.length / 24)); for (let k = 0; k < L.length; k += st) { const i = L[k]; out.push(new THREE.Vector3(P.getX(i), P.getY(i), P.getZ(i))); }
  return out;
}
// teeth: the same idea, a cone per tooth along the lips, shaded like the rest of the body
function toothMats(list) {
  if (!list || !list.length) return null;
  const up = new THREE.Vector3(0, 1, 0);
  return list.map((t) => { const a = new THREE.Vector3(...t.a), b = new THREE.Vector3(...t.b), d = b.clone().sub(a), L = d.length(); return new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), new THREE.Vector3(t.r, L, t.r * 0.7)); });
}
let TEETH = null;
function teeth() {
  if (TEETH) return TEETH;
  const g = new THREE.ConeGeometry(1, 1, 10, 1); g.translate(0, 0.5, 0);   // base at 0, tip at +1
  const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.set([0.95, 0.91, 0.8], i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  TEETH = { n: 0, cap: 128, mesh: eyeMesh(g, toonMaterial({ vcol: true, instanced: true }), 128) }; SCENE.add(TEETH.mesh); return TEETH;
}
function growTeeth() { const T = TEETH, old = T.mesh, cap = T.cap * 2, m = eyeMesh(old.geometry, old.material, cap); m.instanceMatrix.array.set(old.instanceMatrix.array); SCENE.remove(old); old.dispose(); SCENE.add(m); T.mesh = m; T.cap = cap; }
const _eye = new THREE.Matrix4();
// the Armored Blight's bark (blight_gear.js), on the part's own surface: made once for a part, and kept with its shape for the next game
let BARKM = null; const barkMat = () => BARKM || (BARKM = toonMaterial({ vcol: true, instanced: true }));
function barkOf(K, P, beast) {
  if (K.shell !== undefined) return K.shell; const side = P.rest[0] < 0 || P.role === 'ArmBack' ? -1 : 1, U = K.geo.userData, L = U.bark || (U.bark = {}), k = P.role + side + (beast ? 'b' : '');
  return (K.shell = k in L ? L[k] : (L[k] = barkShell(K.geo, P.role, side, beast)));
}
// (NOTES 542) what of a creature is made when it first comes into the picture, made ahead (behind the loading screen, main.js loadLevel): its meshes, the boxes it is hit by, its bark for when it is Armored, the places the marks of its modifiers sit on
export function bodyAhead(creature) {
  if (!SCENE || !PARTS) return; if (isFolk(creature)) folkAhead(creature); const B = new Body3D(creature, 1, [1, 1, 1], [1, 1, 1], 0); if (!B.kind) return; if (!EYES) eyes(); if (!EYEF) eyesFar(); if (!TEETH) teeth(); if (!HOLES) HOLES = { m: holeMesh(), n: 0 }; if (isSea(creature) && !PUDS) PUDS = { m: poolMesh(), n: 0 }; if (ofWax(creature) && !WXH) WXH = { m: holeMesh(true), n: 0 };
  B.parts.forEach((P, i) => { const K = B.kind[i]; if (!K) return; barkOf(K, P, B.beast); if (!K.slices) K.slices = sliceBoxes(K.geo); spots(K, P.role); if (B.sculpted && !K.hull) K.hull = hullPoints(K.geo); if (B.sculpted && !K.contact) K.contact = contactPoints(K.geo); });
}
function makeMesh(K, cap) {   // (only what is raised from painted art is still drawn part by part)
  const old = K.mesh, mesh = new THREE.InstancedMesh(K.geo, material(K.atlas), cap);
  K.tint = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); K.tint.setUsage(THREE.DynamicDrawUsage); K.geo.setAttribute('iTint', K.tint);
  K.stat = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); K.stat.setUsage(THREE.DynamicDrawUsage); K.geo.setAttribute('iStat', K.stat);   // a status glow (draw)
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = 3;
  if (old) { mesh.instanceMatrix.array.set(old.instanceMatrix.array); K.tint.array.set(K.oldTint); K.stat.array.set(K.oldStat); SCENE.remove(old); old.dispose(); }   // growing mid-frame keeps what was already queued
  K.oldTint = K.tint.array; K.oldStat = K.stat.array; K.mesh = mesh; K.cap = cap; SCENE.add(mesh);
}
// (NOTES 606) a sculpted creature is drawn whole: all its parts in one mesh, one for each of the four steps of detail, and one for its shadow (the coarsest). Made once and kept, as its parts are; each game's scene only borrows them
const WHOLE = new Map();
function wholeFor(creature, list, BL) {
  let W = WHOLE.get(creature); if (!W || W.of !== BL) {
    const A = wholeOf(list, (K) => K.geo), B = list.some((K) => K.far) ? wholeOf(list, (K) => (K.far || K).geo) : A, far = (K) => (K.far || K).geo.index, mat = blightMaterial();
    const mk = (V, pick, m, shade) => { const g = new THREE.InstancedBufferGeometry(); for (const k of shade ? ['position', 'aN'] : ['position', 'aN', 'aCol', 'aWt']) g.setAttribute(k, V[k]); const I = typeof pick === 'function' ? wholeIndex(V, list.map(pick)) : pick; g.setIndex(I); return { g, m: bookMesh(g, m), n: 0, L: [], tris: I.count / 3 }; };
    const L = [mk(A, (K) => K.geo.index, mat)]; if (B === A) L.push(L[0], L[0], L[0]); else { L.push(mk(B, far, mat)); L.push(list.some((K) => K.vfar) ? mk(B, (K) => (K.vfar ? K.vfar.geo.index : far(K)), mat) : L[1]); L.push(list.some((K) => K.dot) ? mk(B, (K) => (K.dot ? K.dot.geo.index : K.vfar ? K.vfar.geo.index : far(K)), mat) : L[2]); }
    W = { of: BL, L, Q: [...new Set(L)], S: mk(B, L[3].g.index, blightShadow(SHTOP), true) }; WHOLE.set(creature, W);
  }
  for (const Q of W.Q) if (Q.m.parent !== SCENE) SCENE.add(Q.m); if (W.S.m.parent !== SH) SH.add(W.S.m); list.whole = W;
}
// (NOTES 607) one of each, never seen: where all the enemies are folk (folk.js), the first body drawn this way is the boss's, and the picture stood still as he came
SORTS.push(() => { const g = (L) => { const q = new THREE.InstancedBufferGeometry(); for (const [k, n] of L) q.setAttribute(k, new THREE.BufferAttribute(new Float32Array(3 * n), n)); q.setIndex([0, 1, 2]); return q; }; return [bookMesh(g([['position', 3], ['aN', 3], ['aCol', 3], ['aWt', 4]]), blightMaterial()), bookMesh(g([['position', 3], ['aN', 3]]), blightShadow(SHTOP), true)]; });
function kindFor(creature) {
  let list = KINDS.get(creature); if (list) return list;
  list = [];
  const BL = BLIGHT.get(creature);   // sculpted, not raised from art
  if (BL && BL.folk) { for (const pt of BL.parts) list.push({ geo: pt.geo, thick: 0, tris: pt.tris, atlas: 'blight', folk: true, n: 0, joint: pt.joint || undefined, flap: pt.flap }); KINDS.set(creature, list); return list; }      // (NOTES 569) the folk are drawn whole (folk.js): their parts are only what is shot at
  if (BL) { for (const pt of BL.parts) { const K = { geo: pt.geo, thick: 0, tris: pt.tris, atlas: 'blight', blight: true, n: 0, eyes: eyeMats(pt.eyes), teeth: toothMats(pt.teeth) };
      if (pt.far && !(WHOLE.get(creature) || {}).L) { K.far = { geo: pt.far, tris: pt.farTris };   // its far mesh (NOTES 106)
        // and one for the far distance (NOTES 365): the far mesh with its corners drawn together, about the size of a dot out there
        const F = pt.far, A = F.attributes, t = thin({ attributes: { position: A.position }, index: F.index }, Math.max(3.4, (BL.height || 200) / 42)); if (t.length && t.length < F.index.count * 0.8) { const g = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'color', 'aW', 'aAo']) g.setAttribute(a, A[a]); g.setIndex(t); g.boundingSphere = F.boundingSphere; K.vfar = { geo: g, tris: t.length / 3 }; }
        // (NOTES 444) and the coarsest: at the back of a crowd, and for every creature's shadow
        const t2 = thin({ attributes: { position: A.position }, index: F.index }, Math.max(6, (BL.height || 200) / 23)); if (t2.length && t2.length < F.index.count * 0.6) { const g = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'color', 'aW', 'aAo']) g.setAttribute(a, A[a]); g.setIndex(t2); g.boundingSphere = F.boundingSphere; K.dot = { geo: g, tris: t2.length / 3 }; } }
      if (pt.joint) K.joint = pt.joint; if (pt.proxy) K.proxy = true;
      list.push(K); } wholeFor(creature, list, BL); KINDS.set(creature, list); return list; }
  for (const D of PARTS) { if (D.creature !== creature) continue; const m = Atlas.meta[D.tex]; if (!m || !Atlas.tex[m.atlas]) { list.push(null); continue; }
    const S = sculpt(D, D.role), K = { geo: S.geo, thick: S.thick, tris: S.tris, atlas: m.atlas, n: 0 }; makeMesh(K, 24); list.push(K); }
  if (list.length) KINDS.set(creature, list); return list;   // (NOTES 586) nobody knows it yet: ask again next time
}
let FRAME = 0;   // counts drawn frames: a creature's hit shapes are posed once a frame
const FRUST = new THREE.Frustum(), _pv = new THREE.Matrix4(), _sph = new THREE.Sphere(), CAMP = new THREE.Vector3();
let FRUST_ON = false;
let FAR_D = 1200;   // past this (cm from the camera) a creature is drawn with its far mesh, about a third of the triangles
if (typeof window !== 'undefined') window.__setFarD = (d) => { FAR_D = d; };   // a test hook: compare the two meshes
export function bodies3dBegin(cam) {   // with the camera: creatures wholly outside its view are not drawn, far ones drawn coarser
  FRUST_ON = !!cam; if (cam) { FRUST.setFromProjectionMatrix(_pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); CAMP.copy(cam.position); }
  Affix.begin(cam ? cam.position : null); folkBegin(); FRAME++; folkFrame(FRAME); Book.begin(); for (const list of KINDS.values()) { if (list.whole) { for (const Q of list.whole.Q) Q.n = 0; list.whole.S.n = 0; } for (const K of list) if (K) { K.n = 0; if (K.shellM) K.shellN = 0; } } if (HOLES) HOLES.n = 0; if (WXH) WXH.n = 0; if (PUDS) PUDS.n = 0; if (EYES) EYES.n = 0; if (EYEF) EYEF.n = 0; if (TEETH) TEETH.n = 0; }
const SKINS = new Set();   // (NOTES 457) the boned skins that are drawn in place of some creatures' parts, each by whoever moves it (boss_toad.js)
export function bodies3dEnd() {
  for (const S of SKINS) { const on = S.seen === FRAME; S.show(on); if (!on && FRAME - S.seen > 200) { S.undress(); SKINS.delete(S); } }
  Affix.end(); folkEnd(); trailsTidy();
  if (HOLES) { HOLES.m.count = HOLES.n; HOLES.m.visible = HOLES.n > 0; if (HOLES.n) HOLES.m.instanceMatrix.needsUpdate = true; } if (WXH) { WXH.m.count = WXH.n; WXH.m.visible = WXH.n > 0; if (WXH.n) WXH.m.instanceMatrix.needsUpdate = true; } if (PUDS) { PUDS.m.count = PUDS.n; PUDS.m.visible = PUDS.n > 0; if (PUDS.n) PUDS.m.instanceMatrix.needsUpdate = true; }
  if (TEETH) { TEETH.mesh.count = TEETH.n; if (TEETH.n) TEETH.mesh.instanceMatrix.needsUpdate = true; }
  if (EYEF) { EYEF.m.count = EYEF.n; if (EYEF.n) { send(EYEF.m.instanceMatrix, EYEF.n); send(EYEF.m.instanceColor, EYEF.n); } }
  if (EYES) { for (const m of EYES.parts) m.count = EYES.n; if (EYES.n) { send(EYES.parts[0].instanceMatrix, EYES.n); send(EYES.parts[0].instanceColor, EYES.n); } }
  for (const list of KINDS.values()) for (const K of list) if (K && K.shellM) { K.shellM.count = K.shellN; if (K.shellN) K.shellM.instanceMatrix.needsUpdate = true; }
  for (const list of KINDS.values()) if (list.whole) { for (const Q of list.whole.Q) shut(Q); shut(list.whole.S); } else for (const K of list) if (K && K.mesh) { K.mesh.count = K.n; K.mesh.visible = K.n > 0; if (K.n) { send(K.mesh.instanceMatrix, K.n); send(K.tint, K.n); send(K.stat, K.n); } }      // only what is in use is sent to the card, not the whole of each list (NOTES 444)
  Book.end();
  // how near a creature must be for its finest mesh, and its second: the nearest few get them, however packed it is
  DL.sort((a, b) => a - b); const kk = Eye.k; NEAR = settle(NEAR, FAR_D / kk, DL[Math.round(NEAR_N / kk)], 420); MID = settle(MID, FAR_D * 2.3 / kk, DL[Math.round(MID_N / kk)], 900); LOW = settle(LOW, 9000 / kk, DL[Math.round(LOW_N / kk)], 1500); DL.length = 0;
}
const shut = (Q) => { Q.g.instanceCount = Q.n; Q.m.visible = Q.n > 0; if (Q.n) Book.list(Q.m, Q.L, Q.n); };
const send = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; };
// (NOTES 444) with a crowd on the screen the creatures were four fifths of everything drawn. The finest mesh goes to the nearest
// NEAR_N, the next to MID_N, the next to LOW_N, the coarsest to the rest; with fewer about, the distances are what they were.
const NEAR_N = 14, MID_N = 46, LOW_N = 110, DL = []; let NEAR = 1200, MID = 2760, LOW = 9000;
const settle = (now, far, d, least) => { const want = d === undefined ? far : Math.max(least, Math.min(far, d)); return now + (want - now) * (want < now ? 0.2 : 0.04); };
export function bodies3dStats() { const fs = folkStats(); let calls = fs.calls, tris = fs.tris, kinds = 0, near = fs.n, far = 0; for (const list of KINDS.values()) { kinds++; const W = list.whole; if (W) for (const Q of W.Q) { if (Q.n) { calls++; tris += Q.tris * Q.n; if (Q === W.L[0]) near += Q.n; else far += Q.n; } } else for (const K of list) if (K && K.n) { calls++; tris += K.tris * K.n; near += K.n; } } return { calls, tris, kinds, near, far }; }

// ------------------------------------------------------------------------------------------------ one creature
let DRAWING = null, DRAWN = 0, STAMP = 0, TB_OK = false; const _pm = new THREE.Matrix4(), POSE = [0, 0, 0, 1, 0, 0];   // the creature being drawn, and whether _b holds its trunk's turn
const _root = new THREE.Matrix4(), _b = new THREE.Matrix4(), _m = new THREE.Matrix4(), _a = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), _fq = new THREE.Quaternion();
const _ro = new THREE.Vector3(), _rd = new THREE.Vector3();
// a part's surface in small boxes: its triangles sorted into a grid of cells (six along its longest side, three along the
// next) by where their middles fall, each cell boxed round whole triangles. A shot tests the boxes, then the triangles in
// any box it passes through: exact, and only a few dozen triangles a shot.
function sliceBoxes(geo, NA = 6, NB = 3) {
  const p = geo.getAttribute('position'), ix = geo.getIndex(), nT = ix ? ix.count / 3 : p.count / 3;
  geo.computeBoundingBox(); const bb = geo.boundingBox, sz = bb.getSize(new THREE.Vector3());
  const order = ['x', 'y', 'z'].sort((a, b) => sz[b] - sz[a]), A = order[0], Bx = order[1];
  const sa = sz[A] / NA || 1, sb = sz[Bx] / NB || 1, cells = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Vector3();
  for (let t = 0; t < nT; t++) {
    const i0 = ix ? ix.getX(t * 3) : t * 3, i1 = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, i2 = ix ? ix.getX(t * 3 + 2) : t * 3 + 2;
    a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1); c.fromBufferAttribute(p, i2); m.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    const ia = Math.min(NA - 1, Math.max(0, Math.floor((m[A] - bb.min[A]) / sa))), ib = Math.min(NB - 1, Math.max(0, Math.floor((m[Bx] - bb.min[Bx]) / sb)));
    const key = ia * NB + ib; let C = cells.get(key); if (!C) cells.set(key, (C = { box: new THREE.Box3(), tri: [] }));
    C.box.expandByPoint(a); C.box.expandByPoint(b); C.box.expandByPoint(c); C.tri.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  }
  return [...cells.values()].map(({ box: B, tri }) => ({ min: B.min, max: B.max, tri: new Float32Array(tri), c: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => new THREE.Vector3(k & 1 ? B.max.x : B.min.x, k & 2 ? B.max.y : B.min.y, k & 4 ? B.max.z : B.min.z)) }));
}
// the nearest of a cell's triangles a ray meets within [0, tMax] (both faces), or -1
function rayTris(T, o, d, tMax) {
  let best = -1;
  for (let k = 0; k < T.length; k += 9) {
    const e1x = T[k + 3] - T[k], e1y = T[k + 4] - T[k + 1], e1z = T[k + 5] - T[k + 2], e2x = T[k + 6] - T[k], e2y = T[k + 7] - T[k + 1], e2z = T[k + 8] - T[k + 2];
    const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-12) continue; const inv = 1 / det, tx = o.x - T[k], ty = o.y - T[k + 1], tz = o.z - T[k + 2];
    const u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) * inv; if (v < 0 || u + v > 1) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t >= 0 && t <= tMax && (best < 0 || t < best)) best = t;
  }
  return best;
}
const interpTo = (cur, tgt, dt, speed) => cur + (tgt - cur) * Math.min(1, dt * speed);

const BEASTS = new Set('TimberWolf Lion CinderHound Rat Bullfrog Skitterling Webspinner Scarab Scorpion TwinHound BroodMother Ironhide Carapace Toad Hydra Snapvine Devourer'.split(' '));
// creatures with a broad cap or a round body over the shoulders: their wind-up raises the arms out to the side
const CAPPED = new Set(['Rotcap', 'Inkcap', 'B_BroodMother', 'Sporeling', 'Puffball', 'Shelfshield']);
// (NOTES 596) k 1: we are under water (swim.js), and who dies does not fall
export const WATER = { k: 0 };
export class Body3D extends Puppet {
  constructor(creature, scale, tint, aura, auraSize) {
    super(creature, scale, tint, aura, auraSize); this.creature = creature; this.yaw3 = Math.random() * 6.283; this.form();
  }
  // (NOTES 586) A body can be asked for before the file its creature is in has come (a level makes its boars while it is built, and the goblins' file is read after that). It has nothing to show until then, and takes its shape
  // with the first tick after. It used to stay without one for good, and because an empty list was remembered for its kind, everything of that kind made later was drawn as a few white discs
  wake() { this.late = false; this.cut(this.creature); this.form(); }
  form() {
    const creature = this.creature, scale = this.baseScale;
    this.is3D = true; this.facing = 1; this.beast = BEASTS.has(creature) || !!(BLIGHT.get(creature) && BLIGHT.get(creature).beast); this.sculpted = BLIGHT.has(creature); this.leanK = BLIGHT.has(creature) ? BLIGHT.get(creature).lean : 1; this.reachK = BLIGHT.has(creature) ? BLIGHT.get(creature).reach ?? 1 : 1; this.capped = CAPPED.has(creature); this.nod = creature === 'B_MirrorQueen' ? 0.3 : 1; this.deathWay = deathWay(this, creature); this.strainC = strainRGB(0); this.hasLegs = this.parts.some((q) => q.role === 'LegFront' || q.role === 'LegBack');
    this.kind = SCENE && PARTS ? kindFor(creature) : null;
    this.jointed = !!(this.sculpted && this.kind && this.kind.some((K) => K && K.joint));
    if (!this.kind || !this.kind.some(Boolean)) { this.is3D = false; this.kind = null; this.late = !BLIGHT.has(creature); return; }   // no art to sculpt from: stay a cut-out
    const B = this.parts.find((p) => p.role === 'Body') || this.parts[0];
    this.bodyR = Math.max(18, B.size[0] * 0.42) * scale;
    if (creature === 'B_Barkhide' || creature === 'B_Gatekeeper') this.plates = 4;
    if (isFolk(creature)) { this.folk = true; this.strainC = dyeOf(creature); this.gait = gaitFor(this); this.gh = ghostOf(creature); this.here = 1; }
    this.actor = actorFor(this);   // (NOTES 448) a boss of the chapters moves by its own poses (bossact.js)
  }
  setStrain(i) { if (this.folk) return; if (this.creature === 'B_Furnace') i = 4; this.strain = i; this.strainC = strainRGB(i); }   // the Furnace burns: it is Char whatever stretch it turns up in
  // ---- hit shapes: the drawn body itself. Each part's surface is cut into small boxes (sliceBoxes), in the part's own frame, so a shot hits what it is seen to hit, limb by limb (and the head is the Head part).
  // Posed once a frame; hitBound() is the upright cylinder round all of it, for a cheap first test.
  hitReady() { return this.is3D && !!this.feet && !!this.kind; }
  hitPose() {
    const key = FRAME + this.feet.x * 7.1 + this.feet.y * 3.3 + this.feet.z * 1.7 + this.yaw3 + (this.deathT || 0);
    if (this._hk === key && this._hs) return this._hs;
    this._hk = key; this.rootMatrix(); if (this.sculpted) this.keepOnFloor();
    const hs = this._hs || (this._hs = []); hs.length = 0; let r = 0, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < this.parts.length; i++) {
      const P = this.parts[i], K = this.kind[i]; if (!K || !P.visible || P.fly) continue;
      if (!K.slices) K.slices = sliceBoxes(K.geo);
      if (!K.round) { const B = new THREE.Box3(); for (const b of K.slices) for (const c of b.c) B.expandByPoint(c); K.round = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => new THREE.Vector3(q & 1 ? B.max.x : B.min.x, q & 2 ? B.max.y : B.min.y, q & 4 ? B.max.z : B.min.z)); }   // (NOTES 463) the bound goes by the part's own box: a tenth of the work
      const M = (this._hm || (this._hm = []))[i] || (this._hm[i] = new THREE.Matrix4()), I = (this._hi || (this._hi = []))[i] || (this._hi[i] = new THREE.Matrix4());
      this.partMatrix(P, M); M.premultiply(_root); I.copy(M).invert();
      const sc = Math.cbrt(Math.abs(M.determinant())) || 1, J = K.joint, an = J && !K.flap ? this.flex(P) : 0;
      if (Math.abs(an) > 0.04) {   // (NOTES 365) bent at its joint: the boxes past the joint are hit where the bend has put them
        if (!K.lowed) { K.lowed = true; const cy = Math.cos(J[2]), cz = Math.sin(J[2]); for (const b of K.slices) b.low = ((b.min.y + b.max.y) / 2 - J[0]) * cy + ((b.min.z + b.max.z) / 2 - J[1]) * cz > 0; }
        const j = 100 + i, ML = this._hm[j] || (this._hm[j] = new THREE.Matrix4()), IL = this._hi[j] || (this._hi[j] = new THREE.Matrix4()); _a.makeRotationX(an); const e = _a.elements; e[13] = J[0] - (e[5] * J[0] + e[9] * J[1]); e[14] = J[1] - (e[6] * J[0] + e[10] * J[1]); ML.copy(M).multiply(_a); IL.copy(ML).invert();
        for (const mm of [M, ML]) for (const c of K.round) { _v.copy(c).applyMatrix4(mm); r = Math.max(r, Math.hypot(_v.x - this.feet.x, _v.z - this.feet.z)); y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); }
        hs.push({ role: P.role, M, I, sc, K, low: false }, { role: P.role, M: ML, I: IL, sc, K, low: true }); continue;
      }
      for (const c of K.round) { _v.copy(c).applyMatrix4(M); r = Math.max(r, Math.hypot(_v.x - this.feet.x, _v.z - this.feet.z)); y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); }
      hs.push({ role: P.role, M, I, sc, K });
    }
    this._hb = { r, y0, y1 }; return hs;
  }
  hitBound() { this.hitPose(); return this._hb; }
  // the nearest part a ray meets: { t, role } (t along d, as d is given), or null. pad widens every box (world units)
  rayParts(o, d, maxT, pad = 0, only = null) {
    const hs = this.hitPose(); let best = null;
    for (const h of hs) { if (only && h.role !== only) continue;
      _ro.copy(o).applyMatrix4(h.I); _rd.copy(o).add(d).applyMatrix4(h.I).sub(_ro);   // the ray in the part's frame (same t)
      const p = pad / h.sc;
      for (const b of h.K.slices) {
        if (h.low !== undefined && b.low !== h.low) continue;
        let t0 = 0, t1 = best ? best.t : maxT, ok = true;
        for (const ax of ['x', 'y', 'z']) {
          const lo = b.min[ax] - p, hi = b.max[ax] + p, oo = _ro[ax], dd = _rd[ax];
          if (Math.abs(dd) < 1e-9) { if (oo < lo || oo > hi) { ok = false; break; } continue; }
          let a = (lo - oo) / dd, c = (hi - oo) / dd; if (a > c) { const q = a; a = c; c = q; }
          if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) { ok = false; break; }
        }
        if (!ok || (best && t0 >= best.t)) continue;
        if (pad > 0) { best = { t: t0, role: h.role }; continue; }   // a broad shot (a projectile's size, a flame): the box will do
        const t = rayTris(b.tri, _ro, _rd, best ? best.t : maxT); if (t >= 0) best = { t, role: h.role };
      }
    }
    return best;
  }
  // (NOTES 468) a boss: what the shot is drawn to touch, and only if it touches nothing the wider test. With the wide boxes alone the ribs stood
  // before the King's heart from every side, and no bullet ever found it. weak: a part that is hit from a little beside it too, and between the ribs, as long as you stand before him; not through his back
  rayBoss(o, d, maxT, pad, weak) {
    const a = this.rayParts(o, d, maxT, 0), w = weak && (!a || a.role !== weak) ? this.rayParts(o, d, maxT, Math.max(12, pad * 0.6), weak) : null; if (w && (!a || a.t > w.t - (d.x * Math.sin(this.yaw3) + d.z * Math.cos(this.yaw3) < 0.1 ? 55 : 0))) return w;
    return a || (pad > 0 ? this.rayParts(o, d, maxT, pad) : null);
  }
  // a sculpted part knocked off: it flies on its own (spinning, falling, bouncing on the floor) and lies where it lands
  fling(P, at, vel) {
    if (!this.feet) return;   // hit before it was ever drawn: nothing placed yet to throw
    this.rootMatrix(); this.partMatrix(P, _m); _m.premultiply(_root); const q = new THREE.Quaternion(); _m.decompose(_v, q, _s);
    const ax = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    // (NOTES 533) which way it is thinnest: that way up it lies when it has come to rest (a plank of the gate used to stay standing on its end)
    const K = this.kind && this.kind[this.parts.indexOf(P)], g = K && K.geo; let thin = null, hull = null; if (g) { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, e = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], i = e.indexOf(Math.min(...e)); thin = new THREE.Vector3(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0); hull = K.hull || (K.hull = hullPoints(g)); }
    P.fly = { p: at.clone(), v: vel.clone(), q, ax, w: 6 + Math.random() * 8, rest: false, y0: this.feet.y, thin, hull, down: 0 };
  }
  drawMods(fx, add) { if (!this.is3D) super.drawMods(fx, add); }   // a solid body wears them as shapes (affix3d.js), once it is posed
  drawHole(w, fxBatch) {
    if (!this.is3D || !SCENE) { super.drawHole(w, fxBatch); return; }
    if (isSea(this.creature) && !WATER.k) { if (!PUDS) PUDS = { m: poolMesh(), n: 0 }; if (PUDS.n < 48) { _q.setFromAxisAngle(_v.set(0, 1, 0), (this.seed || 0) * 6.3); PUDS.m.setMatrixAt(PUDS.n++, _m.compose(_p.set(this.feet.x, this.groundY + 1.5, this.feet.z), _q, _s.set(w, w * 1.4, w))); _s.set(1, 1, 1); } return; }
    if (!HOLES) HOLES = { m: holeMesh(), n: 0 }; const wx = ofWax(this.creature); if (wx && !WXH) WXH = { m: holeMesh(true), n: 0 }; const Hn = wx ? WXH : HOLES; if (Hn.n >= 48) return;
    _q.setFromAxisAngle(_v.set(0, 1, 0), (this.seed || 0) * 6.3); Hn.m.setMatrixAt(Hn.n++, _m.compose(_p.set(this.feet.x, this.groundY + 1, this.feet.z), _q, _s.set(w, w, w))); _s.set(1, 1, 1);
  }
  // (NOTES 370) Old Barkhide's shelves break off from the back forward: n are left on, the rest go flying
  shed(n) {
    if (this.plates === undefined || n >= this.plates) return null; let at = null; this.rootMatrix();
    for (const P of this.parts) { const k = P.role.startsWith('Plate') ? +P.role.slice(5) : -1; if (k < n || P.fly) continue; at = this.partWorld(P); const s = Math.random() < 0.5 ? -1 : 1; this.fling(P, at, new THREE.Vector3(this.right.x * s * 420, 760, this.right.z * s * 420)); }
    this.plates = n; return at;
  }
  flyTick(dt) {
    if (!this.feet) return;
    for (const P of this.parts) { const F = P.fly; if (!F || F.rest) continue;
      F.v.y -= 2100 * dt; F.p.addScaledVector(F.v, dt); if (F.w > 0) F.q.premultiply(_q.setFromAxisAngle(F.ax, F.w * dt));
      let off = Infinity; if (F.thin) { _v.copy(F.thin).applyQuaternion(F.q); if (_v.y < 0) _v.negate(); off = 1 - _v.y; if (F.down && off > 1e-5) { _q.setFromUnitVectors(_v, _s.set(0, 1, 0)); _q.slerp(_fq.identity(), 1 - Math.min(1, dt * 9)); F.q.premultiply(_q); } }
      let low = -Math.min(P.size[0], P.size[1]) * 0.25 * this.baseScale; if (F.hull) { low = 1e9; for (const h of F.hull) { _v.set(h.x + P.off[0], h.y + P.off[1], h.z).applyQuaternion(F.q); if (_v.y < low) low = _v.y; } low *= this.baseScale; } _s.set(1, 1, 1);
      const floor = this.actor && this.actor.floor ? this.actor.floor(F.p.x, F.p.z) : F.y0;
      if (F.p.y + low < floor) { F.p.y = floor - low; F.down++; if (Math.abs(F.v.y) < 140) { F.v.set(0, 0, 0); F.w = 0; if (!F.thin || off < 0.0006 || F.down > 90) F.rest = true; } else { F.v.y *= -0.32; F.v.x *= 0.55; F.v.z *= 0.55; F.w *= 0.4; } } }
  }
  // (NOTES 411) shoved by a shot: k is how heavy it was. The whole body gives along it and tips, and springs back upright.
  jolt(dx, dz, k) {
    if (this.dying) return; const L = Math.hypot(dx, dz); if (L < 0.01) return; const J = this.jo || (this.jo = { x: 0, z: 0, vx: 0, vz: 0 }), m = Math.max(0.7, Math.min(5, Math.pow((this.heightCm || 150) / 160, 1.4))), v = 520 * k / m, V = Math.min(720 / m, Math.hypot(J.vx, J.vz) * 0.6 + v);
    J.vx = J.vx * 0.4 + dx / L * v; J.vz = J.vz * 0.4 + dz / L * v; const n = Math.hypot(J.vx, J.vz); if (n > V) { J.vx *= V / n; J.vz *= V / n; }
  }
  tick(dt, feet, S) {
    if (this.late && BLIGHT.has(this.creature)) this.wake();
    super.tick(dt, feet, S);
    if (!this.is3D) return;
    if (this.jo) { const J = this.jo, h = Math.min(0.05, dt); J.vx -= (J.x * 420 + J.vx * 20) * h; J.vz -= (J.z * 420 + J.vz * 20) * h; J.x += J.vx * h; J.z += J.vz * h; if (Math.abs(J.x) + Math.abs(J.z) + Math.abs(J.vx) + Math.abs(J.vz) < 0.5) this.jo = null; }
    if (this.sculpted) this.flyTick(dt);
    if (this.gait && !this.dying) this.gait.tick(dt, S);
    // it faces what it is after (or the way it is going, if that is somewhere else), and takes a moment to come round
    let want = this.yaw3;
    const T = S && S.faceToward;
    if (T) { const dx = T.x - feet.x, dz = T.z - feet.z; if (dx * dx + dz * dz > 1) want = Math.atan2(dx, dz); }
    let d = want - this.yaw3; d -= 6.283185307179586 * Math.round(d / 6.283185307179586);
    if (this.actor && !this.dying) this.actor.tick(dt);
    const step = (S && S.stagger ? 1.2 : this.dying ? 0 : 6.5) * (this.actor ? this.actor.turn * (this.actor.spins && this.actor.spins(this.actor.n) ? 3.4 : 1.15) : 1) * dt;
    if (this.actor && dt > 0) { const m = step / dt; this.turnV = (this.turnV || 0) + (Math.max(-m, Math.min(m, d * 9)) - (this.turnV || 0)) * (1 - Math.exp(-dt * 13)); this.yaw3 += this.turnV * dt; }   /* (NOTES 555) a boss gets under way and comes to rest as something heavy does; it turned like a hand on a clock */ else this.yaw3 += Math.max(-step, Math.min(step, d));
    // the flat extras that ride on the body (auras, modifier gear, shadows) sit in the plane it faces
    this.toCam.set(Math.sin(this.yaw3), 0, Math.cos(this.yaw3)); this.right.set(Math.cos(this.yaw3), 0, -Math.sin(this.yaw3));
    const sp = Math.sqrt(S.vel.x * S.vel.x + S.vel.z * S.vel.z);
    this.leanF = interpTo(this.leanF || 0, Math.min(1, sp / Math.max(S.speedRef || 200, 1)), dt, 5);
    { const w = S && S.windup || 0; if (w > 0.05 && !this._wound) { this._wound = true; this.hand = Math.random() < 0.5 ? 1 : -1; } else if (w <= 0.01 && this.lunge < 0.1) this._wound = false; }   // which hand it strikes with, picked afresh each time
    if (this.dying) { if (this.deathRate) { this.deathT -= dt * (1 - this.deathRate); dt *= this.deathRate; }   // a boss goes down slowly
      if (this.gh > 0) { this.here = Math.max(0, 1 - this.deathT / 0.85); this.feet = feet.clone(); this.feet.y += 70 * this.deathT * this.deathT; }   /* (NOTES 609) a ghost does not fall: it comes apart, going up */ else { if (!this.go) this.letGo(_v.set(0, 0, 0), {}); this.goTick(dt); this.feet = feet.clone().add(this.go.off); } }
  }
  // ---- (NOTES 397) going down. A body used to stop dead, swing over stiff as a board in a third of a second and lie there.
  // Now it is let go of. It is thrown by what hit it, or its own run carries it on over its feet; it tips slowly and then
  // fast, as anything tall does, away from the shot; its arms, legs and head are loose weights on springs that start from
  // where the walk had them, trail behind, flop when it lands and come to rest somewhere different every time.
  startDeath(dir, o = {}) {
    if (this.dying) return; if (this.actor && this.feet) { this.rootMatrix(); for (const P of this.parts) if ((P.role === 'Key' || P.role === 'Crown' || P.role.startsWith('Plate')) && !P.fly) { const a = Math.random() * 6.283; this.fling(P, this.partWorld(P), new THREE.Vector3(Math.cos(a) * 260, 420, Math.sin(a) * 260)); } }
    if (this.is3D && this.feet) this.letGo(dir, o); super.startDeath(dir);
  }
  letGo(dir, o) {
    const S = this.S || {}, vx = S.vel ? S.vel.x : 0, vz = S.vel ? S.vel.z : 0, fx = Math.sin(this.yaw3), fz = Math.cos(this.yaw3), R = Math.random, rr = (a, b) => a + R() * (b - a), way = this.deathWay;
    let dx = dir.x, dz = dir.z; const L = Math.hypot(dx, dz); if (L > 0.05) { dx /= L; dz /= L; } else { const a = R() * 6.283; dx = Math.sin(a); dz = Math.cos(a); }
    const run = Math.hypot(vx, vz), h = this.heightCm || 150, m = Math.max(0.6, Math.min(3, h / 170)), fwd = dx * fx + dz * fz, rt = dx * fz - dz * fx, big = !!this.deathRate, push = o.push ?? 1;
    const trip = way === 'fall' && fwd < 0 && run > 150 && R() < 0.42;   // on the run and hit from in front: as often as not it goes on over its own feet
    const f = way === 'side' || way === 'over' ? (Math.abs(rt) > 0.12 ? Math.sign(rt) : R() < 0.5 ? 1 : -1) : trip || fwd > 0 ? -1 : 1, k = (trip ? 60 : rr(230, 400)) * push / m;
    if (this.gait) this.gait.key = -1;
    const pose = this.parts.map((P) => { const q = this.pose(P), J = this.jointed ? this.flex(P) / D2R : 0; return [q[0], q[1], J, q[5] || 0, q[2], q[3], q[4] || 0]; });
    this.go = { f, rt, way, trip, th: 0, w: (trip ? rr(1.7, 2.4) : rr(1.3, 2.1)) * (big ? 0.5 : 1), lim: way === 'over' ? rr(150, 178) : way === 'side' ? rr(78, 90) : rr(82, 89), n: 0, e: 0, ev: 0, h, off: new THREE.Vector3(), v: new THREE.Vector3(dx * k + vx * (trip ? 0.95 : 0.4), (way === 'over' ? rr(330, 430) : trip ? 70 : rr(110, 230) * push) / m, dz * k + vz * (trip ? 0.95 : 0.4)), room: o.room ?? 240, yv: rt * -2.4 + rr(-1.3, 1.3), t0: [((this.leanF || 0) * 9 + this.lunge * 8 - this.windup * 8) * (this.leanK ?? 1), (this.bodyRot || 0) * 0.45, this.offX || 0, this.lunge * 7 - this.windup * 6], t: 0, L: pose.map((p, i) => this.slack(this.parts[i], p, f, way, fwd)), tk: { a: this.trunk().slice(), v: [fwd * 260 * push, rt * 200 * push, rt * -160 * push], g: [f * rr(-14, 4), rr(-14, 14), rr(-10, 10)] } };
    if (big) { this.go.v.multiplyScalar(0.25); this.go.yv *= 0.3; this.go.tk.v = [0, 0, 0]; }
  }
  // where a loose part will come to rest, and how it is thrown to begin with: angles are pitch, roll, the joint's bend, yaw
  slack(P, p, f, way, fwd) {
    const R = Math.random, rr = (a, b) => a + R() * (b - a), s = P.role.endsWith('Back') ? -1 : 1, x = Math.sign(P.rest[0] + P.off[0]) || s, a = p.slice(0, 4); let g, v = [rr(-90, 90), rr(-60, 60), 0, rr(-40, 40)];
    const arm = P.role.startsWith('Arm'), leg = P.role.startsWith('Leg'), wing = P.role.startsWith('Wing');
    if (way === 'over' && (arm || leg)) { g = [rr(-10, 10), -x * rr(22, 46), 30, 0]; v = [rr(-200, 200), x * rr(60, 240), 0, 0]; }
    else if (leg) { g = way === 'side' ? [rr(-34, 34), s * rr(-6, 14), rr(24, 64), 0] : f > 0 ? [rr(-30, 3), s * rr(4, 22), rr(6, 60), 0] : [rr(-10, 16), s * rr(4, 16), rr(4, 46), 0]; v = [rr(40, 220) * f, s * rr(0, 90), rr(160, 420), 0]; if (way !== 'side' && f > 0) g[0] = g[2] * -0.55 + rr(-5, 5); }   // the knees go first
    else if (arm && this.beast) { g = [rr(-38, 38), s * rr(-6, 14), rr(20, 64), 0]; v = [rr(-220, 220), rr(-60, 60), rr(100, 300), 0]; }
    else if (arm) { const up = R() < 0.55; g = f > 0 ? [up ? -rr(150, 184) : -rr(-6, 20), s * (up ? rr(-10, 46) : rr(18, 66)), rr(0, 34), 0] : [up ? -rr(150, 178) : rr(-4, 18), s * (up ? rr(-6, 44) : rr(10, 50)), up ? rr(4, 60) : rr(0, 14), 0]; v = [-rr(180, 520), s * rr(60, 320), rr(-160, 120), 0]; }
    else if (P.role === 'Head') { g = [f > 0 ? rr(-24, 6) : rr(-30, -4), rr(-34, 34), 0, rr(-20, 20)]; v = [fwd * -330 + rr(-60, 60), rr(-200, 200), 0, rr(-120, 120)]; }
    else if (wing) { g = [0, s * rr(2, 30), 0, s * rr(10, 34)]; v = [0, s * -rr(100, 300), 0, 0]; }
    else if (P.role === 'Tail') { g = [rr(0, 24), 0, 0, rr(-40, 40)]; v = [0, 0, 0, rr(-300, 300)]; }
    else if (P.role === 'Body') { g = [0, 0, 0, 0]; v = [0, 0, 0, 0]; }
    else { g = [a[0] * 0.3 + rr(-12, 12), a[1] * 0.3 + rr(-10, 10), 0, a[3]]; v = [rr(-140, 140), rr(-90, 90), 0, 0]; }
    return { a, g, v, p, k: arm ? rr(38, 62) : leg ? rr(60, 90) : 55, c: arm ? rr(5, 7.5) : 7.5 };
  }
  goTick(dt) {
    const G = this.go; dt = Math.min(dt, 0.05); for (let n = dt > 0.02 ? 2 : 1, q = dt / n, i = 0; i < n; i++) { G.t += q; this.goStep(G, q); }
  }
  goStep(G, dt) {
    // thrown along, and stopped by the ground
    const O = G.off, V = G.v; if (WATER.k) { V.y += (105 + 40 * Math.sin(this.seed || 0) - V.y) * Math.min(1, dt * 1.7); const q = Math.exp(-1.5 * dt); V.x *= q; V.z *= q; O.addScaledVector(V, dt); G.lim = 176; G.way = 'over'; } else { V.y -= 1500 * dt; O.addScaledVector(V, dt); }      // (NOTES 596) in the sea: slowly over on its back, and up
    if (O.y <= 0) { O.y = 0; if (V.y < 0) V.y = V.y < -130 ? -V.y * 0.24 : 0; const sp = Math.hypot(V.x, V.z), d = (G.n ? 1500 : 760) * dt; if (sp > 0) { const q = Math.max(0, sp - d) / sp; V.x *= q; V.z *= q; } G.yv *= Math.exp(-(G.n ? 9 : 3) * dt); }
    { const d = Math.hypot(O.x, O.z); if (d > G.room) { O.x *= G.room / d; O.z *= G.room / d; V.x = V.z = 0; } }
    this.yaw3 += G.yv * dt;
    // tipping over its feet: slow to start, quick at the end, one small bounce
    let kick = 0; const lim = G.lim * D2R;
    if (G.way === 'heap') { G.ev += ((1 - G.e) * 85 - G.ev * 8.5) * dt; G.e += G.ev * dt; if (!G.n && G.e > 0.94) { G.n = 1; kick = 1; } }
    else if (G.way === 'air') { const o = G.e; G.e = Math.min(1, G.e + dt / 0.45); if (o < 1 && G.e >= 1) { G.n = 1; kick = 0.8; } }
    else if (!(G.n && G.w === 0)) {
      if (WATER.k) G.w = Math.min(G.w, 1.9); G.w += (WATER.k ? 2.2 : G.way === 'over' ? 26 : (1900 / Math.max(90, G.h)) * Math.sin(Math.max(0.14, Math.min(1.45, G.th))) * (G.w < 0 ? 1.6 : 1)) * dt; G.th += G.w * dt;
      if (G.th >= lim) { G.th = lim; kick = Math.min(1.3, Math.abs(G.w) / 5); if (G.w > 1.6 && G.n < 2) { G.w *= G.n ? -0.12 : -0.2; } else G.w = 0; G.n++; }
      G.e = G.th / lim;
    }
    if (kick > 0.15 && G.n === 1) { this.thud = kick; }
    for (const Q of G.L) { if (G.way === 'fall' && G.n && Q.under > 6) Q.v[0] -= Math.cos(Q.a[0] * D2R) * G.f * Math.min(60, Q.under) * 60 * dt;   // pressed up by the floor
      if (kick > 0.1) { Q.v[0] += (Math.random() - 0.6) * 420 * kick; Q.v[1] += (Math.random() - 0.5) * 300 * kick; Q.v[2] += (Math.random() - 0.3) * 260 * kick; }
      const c = Q.c * (G.n ? 1.7 : 1), k = Q.k * Math.min(1, 0.25 + G.t * 1.6); for (let j = 0; j < 4; j++) { Q.v[j] += ((Q.g[j] - Q.a[j]) * k - Q.v[j] * c) * dt; Q.a[j] += Q.v[j] * dt; } if (Q.a[2] < 0) { Q.a[2] = 0; Q.v[2] *= -0.3; } if (Q.a[2] > 120) { Q.a[2] = 120; Q.v[2] = 0; } }
    { const T = G.tk; if (kick > 0.1) T.v[0] += G.f * 90 * kick; for (let j = 0; j < 3; j++) { T.v[j] += ((T.g[j] - T.a[j]) * 90 - T.v[j] * (G.n ? 14 : 8)) * dt; T.a[j] += T.v[j] * dt; } }
  }
  // where each part is: [pitch (fore and aft, about its pivot), roll (in the plane of the art), lift, scale, push forward]
  // (NOTES 365) how far a part's own joint is bent, in radians: a knee folds back as the leg comes through and gives under the
  // weight of a wind-up; an elbow is cocked on the wind-up and snaps straight into the blow; both go slack in death
  flex(P) {
    if (this.actor && !this.go) { const f = this.actor.flex(P); if (f !== undefined) return f; }
    if (this.go) { const Q = this.go.L[this.parts.indexOf(P)]; if (Q) return (P.role.startsWith('Arm') && !this.beast ? -1 : 1) * Math.abs(Q.a[2]) * D2R; }
    if (this.gait) return this.gait.flex(P);
    const S = this.S || {}, sw = Math.sin(this.walk), cw = Math.cos(this.walk), st = Math.min(1.2, this.stride || 0), side = P.role === 'ArmBack' || P.role === 'LegBack' ? -1 : 1, A = this.dying ? Math.min(1, this.deathT / 0.34) : 0, L = Math.min(1, this.lunge), W = this.windup;
    let a = 0;
    if (P.role === 'LegFront' || P.role === 'LegBack') {
      a = 5 + Math.max(0, side * cw) * 58 * st + Math.max(0, -side * sw) * 8 * st + W * 26 * (1 - L) + L * (side * (this.hand || 1) > 0 ? 4 : 30) + this.hurtT * 14; if (!S.grounded && !S.flying) a = 30 + side * 22; if (S.flying) a = 40;
      return (a * (1 - A) + (38 + side * 22) * A) * D2R;
    }
    if (this.beast) { a = Math.max(0, -side * cw) * 62 * st + W * 40 * (1 - L) + L * 10; return (a * (1 - A) + (40 + side * 18) * A) * D2R; }   // a forelimb is a leg: the wrist folds back
    const main = side === (this.hand || 1) ? 1 : 0.45, rk = this.reachK ?? 1;
    a = 14 + Math.sin((this.time || 0) * 1.7 + P.phase) * 5 * (this.idle || 0) + (this.reach || 0) * rk * (26 - side * sw * 16) + Math.max(0, side * sw) * 26 * st * (1 - rk);
    a = a * (1 - W) + 78 * main * W; a = a * (1 - L) + 4 * L; a += this.hurtT * 30; if (this.dig > 0.01) a = a * (1 - this.dig) + (30 + Math.sin((this.time || 0) * 14 + P.phase) * 26) * this.dig;
    return -(a * (1 - A) + (34 + side * 20) * A) * D2R;
  }
  // the trunk: it twists against the stride, coils back on a wind-up and unwinds into the blow, gives to a hit. The head and arms go with it.
  trunk() {
    if (this.go) return this.go.tk.a;
    if (this.gait) return this.gait.trunk();
    const st = Math.min(1.2, this.stride || 0), sw = Math.sin(this.walk), cw = Math.cos(this.walk), T = this.time || 0, L = Math.min(1, this.lunge), W = this.windup * (1 - L), h = this.hand || 1, q = this._tk || (this._tk = [0, 0, 0]), k = this.beast ? 0.3 : this.capped ? 0.75 : 1;
    q[0] = (Math.abs(cw) * 4 * st + Math.sin(T * 1.6 + (this.seed || 0)) * 1.6 * (this.idle || 0) - W * 15 + L * 21 - this.hurtT * 17) * k;
    q[1] = (-sw * 9 * st + h * W * 22 - h * L * 24 + this.hurtT * 15 * (this.hurtSide || 1) + Math.sin(T * 0.6 + (this.seed || 0)) * 4 * (this.idle || 0)) * k;
    q[2] = (this.bodyRot || 0) * 0.2 + h * (W * 7 - L * 6) * k; if (this.dying) { const A = Math.min(1, this.deathT / 0.34); q[0] = q[0] * (1 - A) + (this.fall || 1) * -10 * A; q[1] *= 1 - A; }
    return q;
  }
  pose(P) {
    if (this.go) { const G = this.go, Q = G.L[this.parts.indexOf(P)]; if (Q) { const d = Math.exp(-7 * G.t), a = Q.a, tw = G.way === 'over' && P.role !== 'Head' && P.role !== 'Body' ? Math.sin(G.t * 26 + P.phase * 5) * 9 * Math.exp(-2.6 * G.t) : 0; return six(a[0], a[1] + tw, Q.p[4] * d, 1 + (Q.p[5] - 1) * d, Q.p[6], a[3]); } }
    if (this.gait) return this.gait.pose(P);
    const S = this.S || {}, sw = Math.sin(this.walk), cw = Math.cos(this.walk), st = Math.min(1.2, this.stride || 0), T = this.time, amp = this.amp || 1;
    const side = (P.role === 'ArmBack' || P.role === 'LegBack' || P.role === 'WingBack') ? -1 : 1;
    let pitch = 0, roll = 0, oz = 0, sc = 1, fwd = 0, yaw = 0;
    switch (P.role) {
      case 'LegFront': case 'LegBack': {
        if (this.dying && this.deathWay === 'over') { const x = P.rest[0] + P.off[0]; roll = -Math.sign(x || side) * 34 * Math.min(1, this.deathT / 0.7); break; }   // legs up, folding in
        if (S.flying) { pitch = 14 + Math.sin(T * 2 + P.phase) * 8; break; }
        pitch = side * sw * 27 * Math.min(st, 1.1) * Math.min(amp, 1.15); oz = Math.max(0, side * cw) * 9 * st;
        if (P.splay === undefined) P.splay = this.beast && P.size[0] > P.size[1] * 0.75 && Math.abs(P.off[0]) > 10;
        if (P.splay) { yaw = pitch * 0.85 * Math.sign(P.off[0]) * -1; pitch *= 0.15; oz *= 1.5; roll = Math.sign(P.off[0]) * Math.max(0, side * cw) * 16 * st; break; }   // a leg that stands out to the side sweeps, it does not swing
        if (this.jointed) { pitch -= Math.max(0, side * cw) * 20 * st + 9 * st + this.windup * 14 * (1 - Math.min(1, this.lunge)); oz *= 0.45; if (this.dying) pitch += side * -26 * Math.min(1, this.deathT / 0.34); }
        roll = side * Math.sin(T * 0.8 + this.seed) * 2 * (this.idle || 0);
        { const k = this.airK >= 0 ? this.airK : S.grounded ? 0 : 1; pitch += (side * 22 - pitch) * k; }
        break;
      }
      case 'ArmFront': case 'ArmBack': {
        if (this.dying && this.deathWay === 'over') { const x = P.rest[0] + P.off[0]; roll = -Math.sign(x || side) * 34 * Math.min(1, this.deathT / 0.7); break; }
        const rk = this.reachK ?? 1, reach = (this.reach || 0) * rk, idle = this.idle || 0;
        // hanging at rest and swaying; up and groping forward on the chase; right back on the wind-up, then down hard
        pitch = -(reach * (58 + side * sw * 16 * amp + Math.sin(T * 2.3 + P.phase) * 6)) + Math.sin(T * 1.7 + P.phase) * 5 * idle + this.twitch * side * 12 * idle;
        if (rk < 1) pitch += -side * sw * 22 * Math.min(st, 1.1) * Math.min(amp, 1.15) * (1 - rk);   // heavy arms (creature.reach < 1) swing with the stride instead
        if (this.beast) {   // four-footed and many-legged things: the front limbs are legs, so they stride, rear a little, then swipe
          const L = Math.min(1, this.lunge);
          pitch = -side * sw * 24 * Math.min(st, 1.1) + Math.sin(T * 1.7 + P.phase) * 3 * idle;
          pitch = pitch * (1 - this.windup) + -42 * this.windup; pitch = pitch * (1 - L) + -78 * L;
          roll = side * (this.windup * -8 + L * 4); oz = Math.max(0, -side * cw) * 7 * st;
          if (this.dig > 0.01) pitch = pitch * (1 - this.dig) - (60 + Math.sin(T * 14 + P.phase) * 20) * this.dig;
          sc = 1 + L * 0.1; break;
        }
        // back and overhead on the wind-up, then chopped down in front of the body (never swung behind it)
        // (under a broad cap or round a big puffball the arm comes up and out to the side, never up through the cap)
        { const L = Math.min(1, this.lunge), main = !this.jointed || side === (this.hand || 1) ? 1 : 0.4, top = (this.capped ? -96 : this.jointed ? -128 : -150) * main; pitch = pitch * (1 - this.windup) + top * this.windup; pitch = pitch * (1 - L) + -46 * L; }
        roll = side * (Math.sin(T * 0.9 + P.phase * 2 + this.seed) * 6 * idle - this.windup * (this.capped ? 44 : 22) + this.lunge * 8);
        // a crawler's arms are drawn already down on the ground, splayed: they are its legs. They paw along in a short
        // stride and rise into the strike; they are never swung up off the ground (that bent them back over the body)
        if (S.crawler && !this.hasLegs) { const L = Math.min(1, this.lunge); pitch = -side * sw * 18 * Math.min(st, 1.1) * (1 - this.windup) - 30 * this.windup * (1 - L) - 40 * L; roll = side * (Math.max(0, side * cw) * 6 * st - this.windup * 8); oz = Math.max(0, -side * cw) * 6 * st; }
        if (S.flying) pitch = -20 + Math.sin(T * 3 + P.phase) * 12 - this.windup * 60 + this.lunge * 40;
        if (this.dig > 0.01) { pitch = pitch * (1 - this.dig) - (165 + Math.sin(T * 14 + P.phase) * 18) * this.dig; }
        sc = 1 + this.lunge * 0.18;
        break;
      }
      case 'Head': roll = Math.sin(T * 1.3 + P.phase) * 3 + (Math.sin(T * 0.55 + this.seed) * 7 + this.twitch * 14) * (this.idle || 0) - sw * 5 * st + this.hurtT * 10 * (this.hurtSide || 1);
        pitch = (-this.windup * 14 + this.lunge * 18 + this.hurtT * -16) * (this.nod ?? 1) + Math.sin(T * 0.7 + this.seed) * 4 * (this.idle || 0); oz = Math.abs(cw) * 3 * st; sc = 1 + this.lunge * 0.06; break;
      case 'Body': if (!this.jointed) roll = this.bodyRot * 0.25; break;
      case 'WingFront': case 'WingBack': { if (this.dying) { const A = Math.min(1, this.deathT / 0.4); roll = side * (-20 + 38 * A); yaw = side * 24 * A; fwd = -6; break; }   // (NOTES 366) a big creature beats its wings slowly, down hard and up soft
        const big = (this.heightCm || 100) > 220, w = T * (big ? 4.6 : 11), f = big ? Math.sin(w + 0.45 * Math.sin(w)) : Math.sin(w); roll = -side * (f * 30 - 6); yaw = side * ((big ? 6 : 20) + (big ? Math.cos(w) * 9 : f * 16)); fwd = -6; break; }
      case 'Plate0': case 'Plate1': case 'Plate2': case 'Plate3': break;   // shelves grown to the back: they go where the trunk goes
      case 'Tail': yaw = Math.sin(T * 3.5 + P.phase) * 22 + sw * 16 * st; pitch = 12 + Math.sin(T * 2 + P.phase) * 6; fwd = -8; break;
      default: roll = side * (Math.sin(T * 1.4 + P.phase) * 4 + sw * 6 * st - this.windup * 16 + this.lunge * 10); pitch = -this.windup * 50 + this.lunge * 60 - (this.reach || 0) * 20; fwd = 4; break;
    }
    const O = POSE; O[0] = pitch; O[1] = roll; O[2] = oz; O[3] = sc; O[4] = fwd; O[5] = yaw; return O;      // (one list for all: whoever asks reads it at once)
  }
  rootMatrix() {
    const f = this.feet, s = this.baseScale;
    // the lean into a run, the lunge and the wind-up tip it about its feet (not for a creature rooted in or dragging along the floor: leanK 0)
    let pitch = ((this.leanF || 0) * 9 + this.lunge * 8 - this.windup * 8 - this.hurtT * 11) * (this.leanK ?? 1), roll = this.bodyRot * 0.45, drop = 0;

    if (this.actor && !this.dying) { const r = this.actor.cur.rt; pitch = r[0] + (this.leanF || 0) * 2 - this.hurtT * 2; roll = 0; }
    if (this.gait && !this.dying) { pitch = 0; roll = 0; }
    let sqH = 1, sqW = 1, e = 0;
    if (this.dying && this.go) {   // (NOTES 366, 397) each goes down its own way: over on its back or face, over on its side, down in a heap, or out of the air
      const G = this.go, th = G.th / D2R, d = Math.exp(-5 * G.t), way = G.way; e = G.e; pitch = G.t0[0] * d; roll = G.t0[1] * d; drop = this.deathT > 1.3 && !this.deathRate ? (this.deathT - 1.3) * 150 : 0;
      if (way === 'side') { roll += G.f * -th; pitch += 6 * e; }
      else if (way === 'over') roll += G.f * -th;
      else if (way === 'heap') { sqH = 1 - 0.58 * e; sqW = 1 + 0.2 * e; roll += G.f * 9 * e; pitch += 7 * e; }
      else if (way === 'air') { roll += G.f * -46 * e + Math.sin(G.t * 9) * 16 * (1 - e); pitch += 30 * Math.sin(Math.min(1, e) * Math.PI) + 8 * e; const q = Math.max(0, e - 0.6) * 2.5; sqH = 1 - 0.2 * q; sqW = 1 + 0.1 * q; }
      else { pitch += G.f * -th; roll += G.rt * -20 * Math.sin(Math.min(1.57, G.th)); }
    }
    let jx = 0, jz = 0; if (this.jo && !this.dying) { const J = this.jo, sy = Math.sin(this.yaw3), cy = Math.cos(this.yaw3); jx = J.x; jz = J.z; pitch += (J.x * sy + J.z * cy) * 1.15 * (this.leanK ?? 1); roll -= (J.x * cy - J.z * sy) * 1.15 * (this.leanK ?? 1); }
    const tip = this.dying ? null : this.tip; if (tip) pitch += tip.a;   // (NOTES 511) on the side of something: head first down one of her ribs (ribsworks.js Runners)
    _e.set(pitch * D2R, this.yaw3, roll * D2R, 'YXZ'); _q.setFromEuler(_e);
    _p.set(f.x + jx, f.y + (this.dying ? 0 : this.gait ? -(this.sink || 0) * this.heightCm * 1.05 : (this.offZ || 0) * s), f.z + jz); if (tip) { _p.x += tip.x; _p.y += tip.y; }
    if (this.gait) _s.set(s * sqW, s * sqH, s * sqW); else _s.set(s * this.sqX * sqW, s * this.sqZ * sqH, s * this.sqX * sqW);
    _root.compose(_p, _q, _s);
    // the waddle's side-to-side shift, and the lunge thrown forward
    { const G = this.dying && this.go, d = G ? Math.exp(-6 * G.t) : 1; _a.makeTranslation(G ? G.t0[2] * d : this.gait ? this.gait.P[27] : this.offX || 0, this.actor && !G ? this.actor.cur.rt[2] || 0 : 0, G ? G.t0[3] * d : this.actor ? this.actor.cur.rt[1] : this.gait ? this.gait.P[21] : this.lunge * 7 - this.windup * 6); } _root.multiply(_a);
    if (this.dying) {   // it lies on the floor, whatever way up it is
      const G = this.go; let low = 1e9, lb = 1e9, lh = 1e9;
      if (this.sculpted && this.kind) for (let i = 0; i < this.parts.length; i++) { const P = this.parts[i], K = this.kind[i]; if (!K || !P.visible || P.fly) continue; if (!K.hull) K.hull = hullPoints(K.geo); if (!K.hullN) { const H = K.hullN = new Float32Array(K.hull.length * 3); K.hull.forEach((v, j) => { H[j * 3] = v.x; H[j * 3 + 1] = v.y; H[j * 3 + 2] = v.z; }); } _m.multiplyMatrices(_root, this.local(P)); const q = _m.elements, H = K.hullN, q1 = q[1], q5 = q[5], q9 = q[9], q13 = q[13]; let l = 1e9; for (let j = 0; j < H.length; j += 3) { const y = q1 * H[j] + q5 * H[j + 1] + q9 * H[j + 2] + q13; if (y < l) l = y; } if (G) G.L[i].low = l; low = Math.min(low, l); if (P.role === 'Body') lb = l; else if (P.role === 'Head') lh = l; }
      let up = low < 1e8 ? f.y - low : 0; const k = Math.min(1, Math.max(0, e * e));
      if (G && G.way === 'fall' && lb < 1e8) { const t = Math.min(up, Math.max(f.y - lb + 5 * s, lh < 1e8 ? (f.y - lh) * 0.75 : -1e9)); up += (t - up) * k; }   // down, it is the trunk that lies on the floor: a limb caught under it gives (goStep), it does not prop the body up
      up = up > 0 ? up : up * k; if (G) for (const Q of G.L) Q.under = Math.max(0, f.y - (Q.low === undefined ? 1e9 : Q.low + up)); _root.elements[13] += up - drop;
    }
    return _root;
  }
  partMatrix(P, out) {
    if (this.actor && !this.go && this.actor.matrix(P, out)) return out;
    if (this.gait) return this.gait.matrix(P, out, FRAME);
    // its pivot, turned (yaw, pitch, roll), its size, and out to its middle: (NOTES 606) written out, not put together from four matrices
    { const O = this.pose(P), sc = O[3], x = O[0] * D2R, y = (O[5] || 0) * D2R, z = O[1] * D2R, a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z), q = out.elements, u = P.off[0], v = P.off[1];
      q[0] = (c * e + d * f * b) * sc; q[1] = a * f * sc; q[2] = (c * f * b - d * e) * sc; q[3] = 0; q[4] = (d * e * b - c * f) * sc; q[5] = a * e * sc; q[6] = (d * f + c * e * b) * sc; q[7] = 0; q[8] = a * d * sc; q[9] = -b * sc; q[10] = a * c * sc; q[11] = 0;
      q[12] = P.rest[0] + q[0] * u + q[4] * v; q[13] = P.rest[1] + O[2] + q[1] * u + q[5] * v; q[14] = O[4] + (P.rz || 0) + q[2] * u + q[6] * v; q[15] = 1; }
    if (this.jointed && P.role !== 'LegFront' && P.role !== 'LegBack' && !(this.beast && (P.role === 'ArmFront' || P.role === 'ArmBack'))) {   // carried by the trunk, about its own pivot (the hips)
      let B = this._bp; if (B === undefined) B = this._bp = this.parts.find((q) => q.role === 'Body') || null;
      if (B && DRAWING === this && TB_OK) out.premultiply(_b);
      else if (B) { TB_OK = DRAWING === this; const t = this.trunk(); _e.set(t[0] * D2R, t[1] * D2R, t[2] * D2R, 'YXZ'); _b.makeRotationFromEuler(_e); const x = B.rest[0], y = B.rest[1], z = B.rz || 0, e = _b.elements; e[12] = x - (e[0] * x + e[4] * y + e[8] * z); e[13] = y - (e[1] * x + e[5] * y + e[9] * z); e[14] = z - (e[2] * x + e[6] * y + e[10] * z); out.premultiply(_b); }
    }
    return out;
  }
  // a part in the creature's own room. While it is being drawn each is worked out once: the floor is asked with it, then it is drawn, then the marks it wears are put on it
  local(P) { if (DRAWING !== this) { this.partMatrix(P, _pm); return _pm; } const M = P.ml || (P.ml = new THREE.Matrix4()); if (P.mk !== STAMP) { P.mk = STAMP; this.partMatrix(P, M); } return M; }
  // the head of its place in the book (blight.js HEAD): tint and flash, a status's glow, the strain's three colours
  page(D, o, t, flash, sg) {
    const c = this.strainC; D[o] = t[0]; D[o + 1] = t[1]; D[o + 2] = t[2]; D[o + 3] = flash; if (sg) { D[o + 4] = sg[0]; D[o + 5] = sg[1]; D[o + 6] = sg[2]; D[o + 7] = sg[3]; } else D[o + 4] = D[o + 5] = D[o + 6] = D[o + 7] = 0;
    for (let k = 0; k < 3; k++) { const q = o + 8 + k * 4, C = c[k]; D[q] = C[0]; D[q + 1] = C[1]; D[q + 2] = C[2]; D[q + 3] = 0; }
  }
  // the flat-rig helpers the rest of the game uses (where the head is, where a limb is) answer from the solid
  partTransform(P, outC, outX, outY) {
    if (!this.is3D) return super.partTransform(P, outC, outX, outY);
    this.rootMatrix(); this.partMatrix(P, _m); _m.premultiply(_root);
    outC.setFromMatrixPosition(_m); const e = _m.elements;
    outX.set(e[0], e[1], e[2]).multiplyScalar(P.size[0]); outY.set(e[4], e[5], e[6]).multiplyScalar(P.size[1]);
  }
  draw(batch, fxBatch, addBatch, alive) {
    super.draw(batch, fxBatch, addBatch, alive);
    if (!this.is3D || !this.visible || !this.feet || !this.S) return;
    let far = false, vfar = false, dot = false;
    if (FRUST_ON && !this.dying) { const h = this.heightCm || 200; _sph.center.set(this.feet.x, this.feet.y + h * 0.5, this.feet.z); if (this.actor && this.actor.shift) { _sph.center.add(this.actor.shift); _sph.center.y += this.actor.alt || 0; }   /* (NOTES 594) where it is drawn, not where it stands: on his way in on a rope he was not to be seen by whoever stood where he would land */ _sph.radius = (this.actor && this.actor.span) || h * 0.8 + 140; if (!FRUST.intersectsSphere(_sph)) return;
      const d = _sph.center.distanceTo(CAMP), dn = d - h; DL.push(dn); far = dn > NEAR; vfar = d - h * 2 > MID; dot = d - h * 2 > LOW; }   // a big creature switches later
    const flash = this.flashT > 0 ? this.flashK : 0, t = this.tint, sg = this.statusGlow || this.rimC;   // a status lights the body's edge in its colour (enemies.js animate)
    // far back in a crowd the limbs are worked out for every second picture, half of them in one, half in the next; where it is, for every one
    const still = dot && !this.dying && !this.actor && this.stamp && (FRAME + (this.fl4 ?? (this.fl4 = Math.floor(Math.random() * 4)))) & 1; STAMP = this.stamp = still ? this.stamp : ++DRAWN; DRAWING = this; TB_OK = false; this.rootMatrix();
    if (this.folk) { if (this.gait.same) this.gait.hold = !!still; folkDraw(this, _root, dot ? 3 : vfar ? 2 : far ? 1 : 0, t, flash, sg); if (alive && !this.dying && this.mods && this.mods.length && !vfar) { const L = this._glowSpr || (this._glowSpr = sprite('FX_Glow')); drawAffixes(this, (P) => _m.multiplyMatrices(_root, this.local(P)), addBatch, (x, y, z, w, h, r, g, b, a) => addBatch.pushBasis(L, _p.set(x, y, z), Cam.right, Cam.up, w, h, r, g, b, a, 0, 0, 1.6)); } DRAWING = null; return; }
    if (this.sculpted) this.keepOnFloor(far);
    let worn = false; if (this.actor && this.actor.wear && !this.go) { const Q = this.actor; worn = Q.wear(SCENE, _root, { flash, tint: t, glow: sg, lod: dot ? 3 : vfar ? 2 : far ? 1 : 0 }); if (Q.d) { Q.seen = FRAME; SKINS.add(Q); } }
    const W = this.kind.whole, np = W ? Math.max(this.parts.length, this.kind.length) : 0, slot = W ? Book.take(HEAD + np * 4) : 0, D = Book.data; if (W) this.page(D, slot * 4, t, flash, sg); let o = (slot + HEAD) * 4; if (W) for (let i = this.parts.length; i < np; i++) D.fill(0, o + i * 16, o + i * 16 + 16);
    for (let i = 0; i < this.parts.length; i++, o += 16) {
      const P = this.parts[i], K0 = this.kind[i]; if (!K0 || (!P.visible && !P.fly) || (worn && K0.proxy)) { if (W) D.fill(0, o, o + 16); continue; }      // (all its corners in one spot: nothing is drawn)
      const K = K0; if (!W && K.n >= K.cap) makeMesh(K, K.cap * 2);
      if (P.fly) { const b = this.baseScale; _m.compose(P.fly.p, P.fly.q, _s.set(b, b, b)); _a.makeTranslation(P.off[0], P.off[1], 0); _m.multiply(_a); }
      else _m.multiplyMatrices(_root, this.local(P));
      if (W) { const e = _m.elements, J = K0.joint; D[o] = e[0]; D[o + 1] = e[4]; D[o + 2] = e[8]; D[o + 3] = e[12]; D[o + 4] = e[1]; D[o + 5] = e[5]; D[o + 6] = e[9]; D[o + 7] = e[13]; D[o + 8] = e[2]; D[o + 9] = e[6]; D[o + 10] = e[10]; D[o + 11] = e[14];
        if (J && !P.fly) { D[o + 12] = J[0]; D[o + 13] = J[1]; D[o + 14] = this.flex(P); D[o + 15] = Math.max(2, Math.round(J[3] * 0.22)) * 100 + J[2] + 10; } else D[o + 12] = D[o + 13] = D[o + 14] = D[o + 15] = 0; }
      else { _m.toArray(K.mesh.instanceMatrix.array, K.n * 16); const a = K.tint.array, o4 = K.n * 4, sa = K.stat.array; a[o4] = t[0]; a[o4 + 1] = t[1]; a[o4 + 2] = t[2]; a[o4 + 3] = flash; if (sg) { sa[o4] = sg[0]; sa[o4 + 1] = sg[1]; sa[o4 + 2] = sg[2]; sa[o4 + 3] = sg[3]; } else sa[o4 + 3] = 0; K.n++; }
      if (K0.eyes) { const E = eyes(), g0 = this.strainC[2], dim = this.dying ? Math.max(0.12, 1 - this.deathT * 2.5) : 1, gr = g0[0] * dim, gg = g0[1] * dim, gb = g0[2] * dim;   // eyes go out as it dies
        if (vfar && !this.dying) { for (const M of K0.eyes) { const F = eyesFar(); _eye.multiplyMatrices(_m, M); _eye.toArray(F.m.instanceMatrix.array, F.n * 16); const c = F.m.instanceColor.array, q = F.n * 3; c[q] = Math.min(1, gr * 1.15 + flash); c[q + 1] = Math.min(1, gg * 1.15 + flash); c[q + 2] = Math.min(1, gb * 1.15 + flash); F.n++; } }
        else for (const M of K0.eyes) { if (E.n >= E.cap) growEyes(); _eye.multiplyMatrices(_m, M); if (FRUST_ON) { const e = _eye.elements, d = Math.hypot(e[12] - CAMP.x, e[13] - CAMP.y, e[14] - CAMP.z); if (d < 95) { const k = Math.max(0, (d - 38) / 57); if (k < 0.05) continue; _eye.scale(_v.set(k, k, k)); } }   /* the body thins out this near the eye, and so do these */ _eye.toArray(E.parts[0].instanceMatrix.array, E.n * 16);   /* both parts read this one list */
          { const c = E.parts[0].instanceColor.array, q = E.n * 3, fl = flash * dim; c[q] = Math.min(1, gr * 1.15 + fl); c[q + 1] = Math.min(1, gg * 1.15 + fl); c[q + 2] = Math.min(1, gb * 1.15 + fl); } E.n++; } }
      if (K0.teeth && !far) { const T = teeth(); for (const M of K0.teeth) { if (T.n >= T.cap) growTeeth(); _eye.multiplyMatrices(_m, M); _eye.toArray(T.mesh.instanceMatrix.array, T.n * 16); T.n++; } }
    }
    if (W) { const Q = W.L[dot ? 3 : vfar ? 2 : far ? 1 : 0]; Q.L[Q.n++] = slot; W.S.L[W.S.n++] = slot; }
    if (alive && !this.dying && this.mods && this.mods.includes('Armored')) this.drawBark();
    if (alive && !this.dying && this.mods && this.mods.length && !vfar) { const L = this._glowSpr || (this._glowSpr = sprite('FX_Glow')); drawAffixes(this, (P) => _m.multiplyMatrices(_root, this.local(P)), addBatch, (x, y, z, w, h, r, g, b, a) => addBatch.pushBasis(L, _p.set(x, y, z), Cam.right, Cam.up, w, h, r, g, b, a, 0, 0, 1.6)); }
    DRAWING = null;
  }
  // Nothing goes through the floor: a limb swung back, the body leant into a run or a lunge can carry a foot (or a paw,
  // a fist, a tendril) below the ground. Each part's lowest points are found once; every frame, if any of them would be
  // under the floor, the whole creature is lifted that much, as a body really rises over a straightened leg.
  keepOnFloor(far = false) {
    const S = this.S || {};
    if (this.gait || this.dying || S.flying || (S.sink || 0) > 0.001 || S.grounded === false || !this.feet) return;
    if (far && this._low !== undefined && ((FRAME + (this.fl4 ?? (this.fl4 = Math.floor(Math.random() * 4)))) & 3)) { if (this._low < 0) { _a.makeTranslation(0, Math.min(-this._low, (this.heightCm || 200) * 0.25), 0); _root.premultiply(_a); } return; }
    const fy = this.feet.y; let low = 0;
    for (let i = 0; i < this.parts.length; i++) {
      const P = this.parts[i], K = this.kind[i]; if (!K || !P.visible || P.fly || P.role === 'Body' || P.role === 'Head' || (this.actor && !P.role.startsWith('Leg'))) continue;
      if (!K.contact) K.contact = contactPoints(K.geo);
      if (!K.contact.length) continue;
      _m.multiplyMatrices(_root, this.local(P));
      const J = K.joint, an = J ? this.flex(P) : 0, cs = Math.cos(an), sn = Math.sin(an), e = _m.elements, C = K.contact;
      for (let k = 0; k < C.length; k++) { const v = C[k]; let y = v.y, z = v.z; if (an) { const p = y - J[0], q = z - J[1]; y = J[0] + p * cs - q * sn; z = J[1] + p * sn + q * cs; } const h = e[1] * v.x + e[5] * y + e[9] * z + e[13] - fy; if (h < low) low = h; }
    }
    this._low = low; if (low < 0) { _a.makeTranslation(0, Math.min(-low, (this.heightCm || 200) * 0.25), 0); _root.premultiply(_a); }
  }
  // Armored: bark plates and shelves on this creature's own surface (anchors worked out once per kind and part)
  drawBark() {
    for (let i = 0; i < this.parts.length; i++) {
      const P = this.parts[i], K = this.kind[i]; if (!K || !P.visible || P.fly) continue;
      if (!barkOf(K, P, this.beast)) continue;
      _m.multiplyMatrices(_root, this.local(P));
      {
        if (!K.shellM || K.shellN >= K.shellCap) { const cap = K.shellM ? K.shellCap * 2 : 16, old = K.shellM, m = new THREE.InstancedMesh(K.shell, barkMat(), cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.renderOrder = 3; if (old) { m.instanceMatrix.array.set(old.instanceMatrix.array); SCENE.remove(old); old.dispose(); } K.shellM = m; K.shellCap = cap; K.shellN = K.shellN || 0; SCENE.add(m); }
        _m.toArray(K.shellM.instanceMatrix.array, K.shellN * 16); K.shellN++;
      }
    }
  }
}

// for checking the whole bestiary: what was sculpted for a creature, part by part
export function bodies3dAudit(creature) {
  if (!SCENE || !PARTS) return null; const list = kindFor(creature), defs = PARTS.filter((D) => D.creature === creature);
  return defs.map((D, i) => { const K = list[i]; if (!K) return { role: D.role, missing: true };
    const p = K.geo.getAttribute('position').array; let bad = 0; for (let k = 0; k < p.length; k++) if (!Number.isFinite(p[k])) bad++;
    return { role: D.role, tris: K.tris, thick: +K.thick.toFixed(1), w: +D.size[0].toFixed(0), h: +D.size[1].toFixed(0), bad }; });
}

// for checking hit shapes against the bodies drawn: one creature's posed surface in world space, part by part (sampled)
export function bodyPoints(B, per = 300) {
  if (!B || !B.is3D || !B.kind || !B.feet) return null; B.rootMatrix(); if (B.sculpted) B.keepOnFloor();
  const out = [];
  for (let i = 0; i < B.parts.length; i++) {
    const P = B.parts[i], K = B.kind[i]; if (!K || !P.visible || P.fly) continue;
    B.partMatrix(P, _m); _m.premultiply(_root); const p = K.geo.getAttribute('position'), step = Math.max(1, Math.floor(p.count / per));
    for (let k = 0; k < p.count; k += step) { _v.fromBufferAttribute(p, k).applyMatrix4(_m); out.push([P.role, _v.x, _v.y, _v.z]); }
  }
  return out;
}
// for checking hit shapes: what a ray from o along d meets first on the drawn body, and which part (null: nothing)
const _rc = new THREE.Raycaster(), _rcMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
export function bodyRay(B, o, d, far = 1e5) {
  if (!B || !B.is3D || !B.kind || !B.feet) return null; B.rootMatrix(); if (B.sculpted) B.keepOnFloor();
  if (!B._rcM) B._rcM = []; let best = null; _rc.set(o, d); _rc.far = far;
  for (let i = 0; i < B.parts.length; i++) {
    const P = B.parts[i], K = B.kind[i]; if (!K || !P.visible || P.fly) continue;
    const M = B._rcM[i] || (B._rcM[i] = new THREE.Mesh(K.geo, _rcMat)); M.matrixAutoUpdate = false;
    B.partMatrix(P, _m); _m.premultiply(_root); M.matrix.copy(_m); M.matrixWorld.copy(_m);
    const h = _rc.intersectObject(M, false)[0]; if (h && (!best || h.distance < best.t)) best = { t: h.distance, role: P.role, y: h.point.y };
  }
  return best;
}
if (typeof window !== 'undefined') window.__Body3D = Body3D;
if (typeof window !== 'undefined') window.__bodyRay = bodyRay;
if (typeof window !== 'undefined') window.__bodyPoints = bodyPoints;
