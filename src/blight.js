// The Blight: the mold the gnomes are hired to clear out. Its creatures are sculpted (tools/sculpt_blight.mjs) rather
// than raised from painted art, and shipped in blight.json: per creature, a set of parts on pivots that the 3D body rig
// (body3d.js) animates like any other. Every vertex carries a fixed colour plus how much of its STRAIN's three colours
// (cap, flesh, glow) shows there, so one sculpt is every strain: a strain is three colours per creature, set per instance.
import * as THREE from 'three';
import { G as UNI, LXU, LX_GLSL } from './render.js';
import { getParts } from './puppet.js';
import { smoothPart } from './blight_smooth.js';
import { Book, BOOK_GLSL } from './ledger.js';

// Strains: each sector the mold has reached grows its own. cap = the caps and hides, flesh = stalks and gills,
// glow = eyes, pores and veins (unshaded).
export const STRAINS = [
  { id: 'toad', name: 'Toadstool', cap: 0xa4432a, flesh: 0xe2d8c0, glow: 0xc4ff58 },
  { id: 'rust', name: 'Rustcap', cap: 0xc4782c, flesh: 0xdac9a6, glow: 0xffd24e },
  { id: 'mire', name: 'Mirecap', cap: 0x3e6c4c, flesh: 0xcfd3b4, glow: 0x6effd2 },
  { id: 'shade', name: 'Nightshade', cap: 0x56367c, flesh: 0xd0c4da, glow: 0xe27cff },
  { id: 'char', name: 'Char', cap: 0x2a2326, flesh: 0x8e7e76, glow: 0xff5a22 },
  { id: 'mould', name: 'Blue Mold', cap: 0x4a7898, flesh: 0xe8e5d4, glow: 0xffd640 },   // (NOTES 506) what grows on a dinner nobody ate
];
const rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
export const strainRGB = (i) => { const S = STRAINS[((i % STRAINS.length) + STRAINS.length) % STRAINS.length]; return [rgb(S.cap), rgb(S.flesh), rgb(S.glow)]; };

export const BLIGHT = new Map();   // creature name -> { height, beast, parts: [{ role, pivot, off, size, geo }] }
export const isBlight = (name) => BLIGHT.has(name);

// Load and decode every creature, and enter their parts in the rig's table (so Puppet finds them like painted ones).
let loading = null;
const BOSSLOAD = new Map();
// a boss's sculpt, fetched on its own (they are big); resolves when it is in BLIGHT
// (NOTES 473) a body made here and not fetched: its hit shapes are plain geometry, each in the frame of its own joint (boss_lamp.js). parts: [{ role,
// at: where that joint is when it stands, geos }]
const MADE = new Map(); export const madeHere = (name, make) => MADE.set(name, make);
export function addBlight(name, K) {
  if (BLIGHT.has(name)) return; const PARTS = getParts(), parts = K.parts.map((q, layer) => { const P = [], N = [], I = []; for (const g of q.geos) { const n = P.length / 3, p = g.attributes.position, m = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(m.getX(i), m.getY(i), m.getZ(i)); } for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + n); }
    const g = new THREE.BufferGeometry(), c = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(c * 3).fill(90), 3, true)); g.setAttribute('aW', new THREE.BufferAttribute(new Uint8Array(c * 3), 3, true)); g.setAttribute('aAo', new THREE.BufferAttribute(new Uint8Array(c).fill(255), 1, true)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()), up = q.role === 'Body' || q.role === 'Head';
    const size = [Math.max(s.x, s.z), up ? s.y * 0.8 : Math.min(60, s.y)]; if (PARTS) PARTS.push({ creature: name, role: q.role, tex: 'FX_Disc', pivot: q.at.slice(), offset: [0, 0], size, layer, sculpted: true }); return { role: q.role, pivot: q.at, off: [0, 0], size, geo: g, tris: I.length / 3, far: null, farTris: 0, proxy: 1 }; });
  BLIGHT.set(name, { height: K.height, beast: K.beast, lean: K.lean ?? 1, reach: K.reach ?? 1, parts });
}
export function loadBlightBoss(name) {
  if (!BLIGHT.has(name) && MADE.has(name)) MADE.get(name)();
  if (BLIGHT.has(name)) return Promise.resolve();
  if (!BOSSLOAD.has(name)) BOSSLOAD.set(name, decodeFile('bl_' + name + '.json'));
  return BOSSLOAD.get(name);
}
export const blightPending = (name) => BOSSLOAD.has(name) && !BLIGHT.has(name);
export function loadBlight(url = 'blight.json') {
  if (loading) return loading;
  loading = decodeFile(url);
  return loading;
}
const NO_SMOOTH = typeof location !== 'undefined' && /[?&]smooth=0/.test(location.search);   // ?smooth=0 to compare
// one packed mesh (a part's, or its far version) into a geometry
function geoFrom(pt, buf, flat) {
  let o = 0; const take = (T, n, bytes) => { const a = new T(buf, o, n); o += Math.ceil((n * bytes) / 4) * 4; return a; };
  const pos = take(Int16Array, pt.v * 3, 2), nor = pt.z >= 3 ? take(Int8Array, pt.v * 2, 1) : take(Int8Array, pt.v * 3, 1), col = take(Uint8Array, pt.v * 3, 1), w = take(Uint8Array, pt.v * 3, 1), ao = take(Uint8Array, pt.v, 1), idx = pt.i32 ? take(Uint32Array, pt.i, 4) : take(Uint16Array, pt.i, 2);
  if (pt.z >= 2) for (let i = 3; i < pos.length; i++) pos[i] += pos[i - 3];   // positions stored as running differences
  if (pt.z >= 3) { let hw = 0; for (let i = 0; i < idx.length; i++) { if (idx[i] === 0) idx[i] = hw++; else idx[i] = hw - idx[i]; } }   // indices: how far back from the next new vertex
  else if (pt.z >= 2) for (let i = 1; i < idx.length; i++) idx[i] += idx[i - 1];
  let N3 = nor;
  if (pt.z >= 3) { N3 = new Int8Array(pt.v * 3); for (let q = 0; q < pt.v; q++) { let x = nor[q * 2] / 127, y = nor[q * 2 + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const ox = x; x = (1 - Math.abs(y)) * Math.sign(ox || 1); y = (1 - Math.abs(ox)) * Math.sign(y || 1); } const l = Math.hypot(x, y, z) || 1; N3[q * 3] = Math.round(x / l * 127); N3[q * 3 + 1] = Math.round(y / l * 127); N3[q * 3 + 2] = Math.round(z / l * 127); } }
  const g = new THREE.BufferGeometry(), P = new Float32Array(pt.v * 3); for (let i = 0; i < P.length; i++) P[i] = pos[i] / 16;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const SN = NO_SMOOTH || flat ? null : smoothPart(P, idx, col, w);   // a Blender-made part (flat) keeps its facets   // blight_smooth.js: lumps, ragged paint and facets taken out
  g.setAttribute('normal', SN ? new THREE.BufferAttribute(SN, 3) : new THREE.BufferAttribute(N3, 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3, true));
  g.setAttribute('aW', new THREE.BufferAttribute(w, 3, true));
  g.setAttribute('aAo', new THREE.BufferAttribute(ao, 1, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
  return g;
}
function decodeFile(url) {
  const unpack = async (pt) => { const bin = atob(pt.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    if (!pt.z) return u8.buffer;
    return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); };
  return fetch(url).then((r) => (r.ok ? r.json() : null)).then(async (j) => {
    if (!j || !j.creatures) return;
    const PARTS = getParts();
    for (const [name, K] of Object.entries(j.creatures)) {
      const bufs = await Promise.all(K.parts.map(unpack)), fars = await Promise.all(K.parts.map((pt) => (pt.far ? unpack(pt.far) : null)));
      const parts = K.parts.map((pt, layer) => {
        const g = geoFrom(pt, bufs[layer], pt.flat), far = fars[layer] ? geoFrom(pt.far, fars[layer], pt.flat) : null;   // the far mesh: NOTES 106
        if (PARTS) PARTS.push({ creature: name, role: pt.role, tex: 'FX_Disc', pivot: [pt.pivot[0], pt.pivot[1], pt.pivot[2]], offset: pt.off, size: pt.size, layer, sculpted: true });
        return { role: pt.role, pivot: pt.pivot, off: pt.off, size: pt.size, geo: g, tris: pt.i / 3, far, farTris: pt.far ? pt.far.i / 3 : 0, eyes: pt.eyes, teeth: pt.teeth, joint: pt.joint, proxy: pt.proxy };
      });
      BLIGHT.set(name, { height: K.height, beast: K.beast, lean: K.lean ?? 1, reach: K.reach ?? 1, parts });
    }
  }).catch((e) => { console.warn(url, e); });
}

// The material: lit in the world's two bands like everything else, the strain mixed in per instance, the glow unshaded.
let MAT = null;
// (NOTES 606) One of them is drawn whole: all its parts are one mesh, each corner knows its part (aN.w), and looks up in the book (ledger.js) where that part is and how far it is bent.
// A creature's place in the book: its tint and how much it flashes, a status's glow, the strain's three colours; then four dots for each part: the rows of its matrix, and its joint
export const HEAD = 5;
const PART_GLSL = /* glsl */`
      attribute vec4 aN; ${BOOK_GLSL}
      // from the part's own room into the world. (NOTES 365) a knee or an elbow: b is where the joint is (up, forward), how far it is bent, and the way the lower limb runs with its softness packed in
      void part(int s, inout vec3 p, inout vec3 n) {
        int o = s + ${HEAD} + int(aN.w * 32767.0 + 0.5) * 4; vec4 x = bk(o), y = bk(o + 1), z = bk(o + 2), b = bk(o + 3);
        if (b.z != 0.0) { float k = floor(b.w * 0.01), da = b.w - k * 100.0 - 10.0; vec2 q = p.yz - b.xy; float t = smoothstep(-k, k, dot(q, vec2(cos(da), sin(da)))), a = b.z * t, c = cos(a), s = sin(a); mat2 R = mat2(c, s, -s, c); p.yz = b.xy + R * q; n.yz = R * n.yz; }
        n /= max(vec3(dot(vec3(x.x, y.x, z.x), vec3(x.x, y.x, z.x)), dot(vec3(x.y, y.y, z.y), vec3(x.y, y.y, z.y)), dot(vec3(x.z, y.z, z.z), vec3(x.z, y.z, z.z))), vec3(1e-9));
        n = normalize(vec3(dot(x.xyz, n), dot(y.xyz, n), dot(z.xyz, n)) + vec3(0.0, 1e-12, 0.0)); p = vec3(dot(x, vec4(p, 1.0)), dot(y, vec4(p, 1.0)), dot(z, vec4(p, 1.0)));
      }`;
// its shadow: the same, with no colours to it (folk.js draws it, with the others')
let SHM = null; export const blightShadow = (top) => SHM || (SHM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, uniforms: { uBook: Book.u, uTop: top }, vertexShader: `varying float vY; ${PART_GLSL} void main() { vec3 p = position, n = aN.xyz; part(mine(), p, n); vY = p.y; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, fragmentShader: 'uniform float uTop; varying float vY; void main() { if (vY > uTop) discard; gl_FragColor = vec4(1.0); }' }));
// the parts put together into one: pick says which mesh of each part. at: where each part's corners begin, for other lists of triangles on the same corners (wholeIndex)
export function wholeOf(list, pick) {
  const V = list.map(pick), at = []; let nv = 0; for (const g of V) { at.push(nv); nv += g.attributes.position.count; } const P = new Float32Array(nv * 3), N = new Int16Array(nv * 4), C = new Uint8Array(nv * 4), A = new Uint8Array(nv * 4), by = (x) => Math.max(0, Math.min(255, x + 0.5));
  V.forEach((g, part) => { const a = g.attributes, n = a.position.count, p = a.position.array, nr = a.normal.array, nk = nr instanceof Int8Array ? 32767 / 127 : 32767, c = a.color.array, ck = c instanceof Uint8Array ? 1 : 255, w = a.aW && a.aW.array, wk = w instanceof Uint8Array ? 1 : 255, o = a.aAo && a.aAo.array, ok = o instanceof Uint8Array ? 1 : 255, v = at[part];
    P.set(n * 3 === p.length ? p : p.subarray(0, n * 3), v * 3);
    for (let i = 0; i < n; i++) { const t = i * 3, q = (v + i) * 4; N[q] = nr[t] * nk; N[q + 1] = nr[t + 1] * nk; N[q + 2] = nr[t + 2] * nk; N[q + 3] = part; C[q] = by(c[t] * ck); C[q + 1] = by(c[t + 1] * ck); C[q + 2] = by(c[t + 2] * ck); if (w) { A[q] = by(w[t] * wk); A[q + 1] = by(w[t + 1] * wk); A[q + 2] = by(w[t + 2] * wk); } A[q + 3] = o ? by(o[i] * ok) : 255; } });
  return { at, nv, position: new THREE.BufferAttribute(P, 3), aN: new THREE.BufferAttribute(N, 4, true), aCol: new THREE.BufferAttribute(C, 4, true), aWt: new THREE.BufferAttribute(A, 4, true) };
}
export function wholeIndex(W, I) { let n = 0, k = 0; for (const q of I) n += q.count; const X = new (W.nv > 65535 ? Uint32Array : Uint16Array)(n); I.forEach((q, part) => { const a = q.array, v = W.at[part]; for (let i = 0; i < q.count; i++) X[k++] = a[i] + v; }); return new THREE.BufferAttribute(X, 1); }
// How the sculpted creatures are drawn, so they can be brought in line with the rest of the game's look:
//   x clean    0..1  the sculpt's painted detail simplified to a few flat tones, its shading darkness lifted, colour richer
//   y facet    0/1   lit by its flat faces, like the world's low-poly props, instead of smoothly
//   z outline  0..1  a dark line round the silhouette (an inverted hull drawn behind it)
//   w bands    0..1  a second, darker shadow step (three-tone cel light) instead of the single soft edge
export const BLIGHT_STYLE = { value: new THREE.Vector4(1, 0, 0, 0) };   // the clean look is the game's look
export const STYLES = { current: [0, 0, 0, 0], clean: [1, 0, 0, 0], faceted: [1, 1, 0, 0], outlined: [1, 0, 1, 0], cel: [1, 0, 1, 1], toon: [1, 1, 1, 0] };
export function setBlightStyle(name) { const v = STYLES[name] || STYLES.clean; BLIGHT_STYLE.value.set(...v); if (OUTLINE) OUTLINE.visible = v[2] > 0; }
if (typeof location !== 'undefined') { const m = /[?&]bstyle=(\w+)/.exec(location.search); if (m) setBlightStyle(m[1]); }
let OUTLINE = null;
// the outline: each part again, pushed out along its normals by a few pixels' worth, drawn back faces only, in dark
export function blightOutlineMaterial() {
  if (OUTLINE) return OUTLINE;
  OUTLINE = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { bStyle: BLIGHT_STYLE, fogColor: UNI.fogColor, fogParams: UNI.fogParams },
    vertexShader: /* glsl */`
      uniform vec4 bStyle; attribute vec3 color; attribute vec3 aW; attribute vec3 iCap; attribute vec3 iFlesh; varying vec3 vW; varying vec3 vBase;
      void main() {
        mat3 im = mat3(instanceMatrix); vec3 n = normalize(mat3(modelMatrix) * (im * normal));
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
        float d = distance(w.xyz, cameraPosition);
        w.xyz += n * bStyle.z * clamp(d * 0.0028, 0.6, 9.0);
        vW = w.xyz; vBase = color + aW.x * iCap + aW.y * iFlesh;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform vec4 bStyle; uniform vec3 fogColor; uniform vec4 fogParams; varying vec3 vW; varying vec3 vBase;
      void main() {
        if (bStyle.z <= 0.0) discard;
        float dist = distance(vW, cameraPosition); if (dist < 32.0) discard;
        vec3 c = vBase * 0.16 + vec3(0.02, 0.015, 0.02);
        float f = clamp(1.0 - exp(-max(dist - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w;
        gl_FragColor = vec4(mix(c, fogColor, f), 1.0);
      }`,
  });
  OUTLINE.visible = BLIGHT_STYLE.value.z > 0;
  return OUTLINE;
}
export function blightMaterial() {
  if (MAT) return MAT;
  MAT = new THREE.ShaderMaterial({
    uniforms: { ...LXU, uBook: Book.u, sunDir: UNI.sunDir, litTint: UNI.litTint, shadowTint: UNI.shadowTint, fogColor: UNI.fogColor, fogParams: UNI.fogParams, spriteTint: UNI.spriteTint, bStyle: BLIGHT_STYLE, uGrade: UNI.grade },
    vertexShader: /* glsl */`
      uniform vec4 bStyle; attribute vec4 aCol; attribute vec4 aWt; ${PART_GLSL}
      varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying vec2 vWt; varying vec3 vCap; varying vec3 vFlesh; varying float vGlow; varying float vAo; varying vec4 vTint; varying vec3 vGlowC; varying vec4 vStat;
      void main() {
        int s = mine(); vec3 lp = position, ln = aN.xyz; part(s, lp, ln); vW = lp; vN = ln;
        vCol = aCol.rgb; vWt = aWt.xy; vTint = bk(s); vStat = bk(s + 1); vCap = bk(s + 2).rgb; vFlesh = bk(s + 3).rgb; vGlowC = bk(s + 4).rgb; vGlow = aWt.z; vAo = mix(aWt.w, 1.0, bStyle.x * 0.32);
        gl_Position = projectionMatrix * viewMatrix * vec4(lp, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 fogColor; uniform vec4 fogParams; uniform vec3 spriteTint; uniform vec4 bStyle; uniform vec4 uGrade;
      ${LX_GLSL}
      varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying vec2 vWt; varying vec3 vCap; varying vec3 vFlesh; varying float vGlow; varying float vAo; varying vec4 vTint; varying vec3 vGlowC; varying vec4 vStat;
      // snap to n flat steps, per pixel, each step easing into the next (no hard contour line, no triangle-shaped edges)
      float snapSoft(float x, float n) { float y = x * n, k = floor(y), t = y - k, e = max(0.22, fwidth(y)); return (k + smoothstep(0.5 - e, 0.5 + e, t)) / n; }
      void main() {
        // clean: the paint's many tones of cap and flesh snapped to a few, the fixed colours posterised; done here per
        // pixel so the borders run smooth across the triangles instead of following them
        vec2 wq = mix(vWt, vec2(snapSoft(vWt.x, 4.0), snapSoft(vWt.y, 4.0)), bStyle.x);
        float L = max(dot(vCol, vec3(0.3, 0.55, 0.15)), 1e-4); vec3 cq = mix(vCol, vCol * snapSoft(L, 8.0) / L, bStyle.x * step(0.06, L));
        vec3 vBase = cq + wq.x * vCap + wq.y * vFlesh;
        float dist = distance(vW, cameraPosition);
        // right up against the eye it thins out to nothing instead of filling the view
        if (dist < 32.0) { float keep = smoothstep(12.0, 32.0, dist); vec2 q = floor(mod(gl_FragCoord.xy, 4.0)); float th = (q.x * 4.0 + mod(q.y * 2.0 + q.x * 3.0, 4.0) + 0.5) / 16.0; if (keep < fract(th + q.y * 0.25)) discard; }
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        if (bStyle.y > 0.5) { vec3 fn = normalize(cross(dFdx(vW), dFdy(vW))); n = dot(fn, n) < 0.0 ? -fn : fn; }   // faceted
        vec3 base = vBase * vAo;
        if (bStyle.x > 0.0) { float l = dot(base, vec3(0.3, 0.55, 0.15)); base = mix(base, max(mix(vec3(l), base, 1.3) * 1.08, 0.0), bStyle.x); }   // richer, a touch lighter
        // the room's air in them too, at half the strength the walls get: they belong to the room but still stand out of it
        if (uGrade.w > 0.0) { vec3 k = fogColor / max(1e-3, max(fogColor.r, max(fogColor.g, fogColor.b))); const vec3 W3 = vec3(0.299, 0.587, 0.114); base = mix(base, k * (dot(base, W3) / max(dot(k, W3), 1e-3)), uGrade.x * 0.5); }
        float ndl = dot(n, sunDir), band = smoothstep(-0.1, 0.16, ndl);   // a soft edge to the shadow, so small dents in a sculpt do not tear it into ragged patches
        vec3 c = mix(base * shadowTint.rgb, base * litTint.rgb, band);
        if (bStyle.w > 0.0) c *= mix(1.0, mix(0.78, 1.0, smoothstep(-0.45, -0.35, ndl)), bStyle.w * (1.0 - band));   // a deeper step in the shadow
        float top = clamp((n.y - 0.55) / 0.35, 0.0, 1.0); c *= mix(1.0, litTint.a, top * band);
        c *= mix(shadowTint.a, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
        if (uArt.x > 0.5) c = artLight(base, n, ndl, band, litTint.rgb * mix(1.0, litTint.a, top), shadowTint.rgb * shadowTint.a, normalize(cameraPosition - vW), 1.0);
        // a little dark at grazing angles, so the round edge reads against the room
        vec3 vd = normalize(cameraPosition - vW); float rim = 1.0 - clamp(abs(dot(n, vd)), 0.0, 1.0);
        c *= 1.0 - smoothstep(0.7, 1.0, rim) * 0.32 * (1.0 - bStyle.x);
        c += base * (lxLocal(n, vW) + lxBounce(n, band, fogColor));   // the room's lamps light them as they light the room (NOTES 198)
        c += lxRim(n, vW, base, litTint.rgb);   // a rim of light so it stands off the room (NOTES 199)
        c *= vTint.rgb * spriteTint;
        // the glow: the strain's own light, not shaded
        c = mix(c, vGlowC * 1.15, clamp(vGlow, 0.0, 1.0));
        // a status on it (burning, chilled, bleeding, shocked): its colour comes up around the edge and a little across it
        c = mix(c, vStat.rgb, clamp(vStat.a * (0.2 + 0.8 * smoothstep(0.3, 0.92, rim)), 0.0, 1.0));
        vec3 fc = vStat.a > 0.01 ? min(vStat.rgb * 1.1 + 0.08, vec3(1.0)) : vec3(1.0, 0.98, 0.92);   // a hit flashes it in its status's colour
        c = mix(c, mix(c * 1.35 + fc * 0.34, fc, smoothstep(0.12, 0.7, rim)), clamp(vTint.a, 0.0, 1.0) * (vStat.a > 0.01 ? 0.8 : 1.0));   // (NOTES 373) brightest at the edge; the body still shows inside it
        float f = clamp(1.0 - exp(-max(dist - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w * (1.0 - vGlow * 0.5);
        gl_FragColor = vec4(mix(c, fogColor, f), 1.0);
      }`,
  });
  return MAT;
}
