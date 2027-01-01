// (NOTES 569) The folk of the other realms: the goblins (chapter 6) and the seafolk (chapter 7). Each is one whole shape (tools/blender/folk.py, folk_whole.py): "when modeling our
// enemies they need to be whole shapes rather than overlapping objects" (the player, 2026-12-29). So it is one mesh that bends, not parts on pivots like the older horde: its bones
// lie in a texture, a row of them for each creature in the picture, and all of one kind are drawn at once, in four steps of detail. folk_moves.js says where the bones are.
// Its parts are still there for what asks for them (body3d.js: what is shot at, the marks of a modifier), but they are not drawn. A set is a file, folk_gob1.json and so on,
// fetched when a level that has them in it is entered. What a creature wears comes in several colours: its skin and its cloth are dyed as it is born (DYES).
import * as THREE from 'three';
import { G as UNI, LXU, LX_GLSL } from './render.js';
import { CARVE2, CARVE1S, SKIN3, HIDE3, WAX3 } from './carve2.js';
import { getParts } from './puppet.js';
import { BLIGHT } from './blight.js';
import { SunShadow } from './shadow.js';
import { Book, BOOK_GLSL, bookMesh } from './ledger.js';

const rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
// skin, cloth: one of each is picked for each creature. sap: what comes out of it when it is hit
const DYES = {
  gob: { skin: [0x6f9a46, 0x5f8e4a, 0x7f9a40, 0x528a58, 0x7c9450, 0x648a3c], cloth: [0x9a4a32, 0x7c5a34, 0x5e6a4a, 0x8a6a2e, 0x5c4a66, 0x3e5a62, 0x86402e], eye: 0xffc83a, sap: 0x7aa03c },
  bon: { skin: [0xe6d8b2, 0xd8c69a, 0xeee2c4, 0xccb88c], cloth: [0x7a3038, 0x4a5a3a, 0x6a4a7a, 0x8a5a2a], eye: 0xffa03a, sap: 0xd8c8a0 },      // (NOTES 605) the dead: what comes out of them is dust and splinters
  cul: { skin: [0xc8a488, 0xa87e62, 0xd8b898, 0x8a6650], cloth: [0x8e2430, 0x7a1e2c, 0x9c3a2a, 0x6c2440], eye: 0xffc050, sap: 0xe8d4a0 },      // and the Candleheads
  gho: { skin: [0xe4dfe8, 0xdbe4ec, 0xefe4de, 0xd6e0e6], cloth: [0xc8607e, 0x4f9c86, 0x5a86c8, 0xcf8a4a, 0x9a5aa8, 0xc9a63e], eye: 0x66e6f2, sap: 0xbfeaff },      // (NOTES 609) the guests of the winter ball: what comes out of them is light
  wax: { skin: [0xe9d9ac, 0xe2c27c, 0xa83830, 0xdfc796], cloth: [0x8e2430, 0x7a1e2c, 0x9c3a2a], eye: 0xffb040, sap: 0xf0dca8 },      // (NOTES 611) what lives in the Candle Cathedral: wax, and a few who were hewn for its roof
  sea: { skin: [0x4a8a8c, 0x3e7a94, 0x5a9a86, 0x4a6e96, 0x6a8aa0], cloth: [0x8a5a3a, 0x4a5a72, 0x7a6a42, 0x5a4a5e], eye: 0x9affe8, sap: 0x3a9aa0 },
};
const SETS = new Map(), DYE = (set) => DYES[set.slice(0, 3)];      // set (gob1, gob2, sea1 ...: a file) -> its promise
export const FOLK = new Map();   // creature -> { set, kids, J, spread, at (its joints), geos }
export const isFolk = (name) => FOLK.has(name);
export const isSea = (name) => { const F = FOLK.get(name); return !!F && F.set.startsWith('sea'); };
export function dyeOf(name) { const F = FOLK.get(name), D = { ...DYE(F.set), ...(F.dye || {}) }, pick = (L) => rgb(L[Math.floor(Math.random() * L.length)]), k = 0.92 + Math.random() * 0.16; return [pick(D.skin).map((x) => Math.min(1, x * k)), pick(D.cloth), rgb(DYE(F.set).eye)]; }
export const ghostOf = (name) => (FOLK.get(name) || {}).ghost || 0;      // (NOTES 609) how far up from the ground it comes apart
export const sapOf = (name) => rgb(DYE(FOLK.get(name).set).sap);

const unzip = (b64) => { const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); };
const taker = (buf) => { let o = 0; return (T, n) => { const a = new T(buf, o, n); o += Math.ceil(a.byteLength / 4) * 4; return a; }; }, undo = (A, k) => { for (let i = k; i < A.length; i++) A[i] += A[i - k]; return A; }, ahead = (I) => { let hw = 0; for (let i = 0; i < I.length; i++) { if (I[i] === 0) I[i] = hw++; else I[i] = hw - I[i]; } return I; };
function skinOf(L, buf, grain = 1) {      // folk_pack.mjs pack(), the other way
  const v = L.v, take = taker(buf), P = undo(take(Int16Array, v * 3), 3), N = take(Int8Array, v * 2), C = take(Uint8Array, v * 3), D = take(Uint8Array, v * 2), T = undo(take(Int16Array, v * 4), 4), Bi = take(Uint8Array, v * 4), Bw = take(Uint8Array, v * 4), I = ahead(take(Uint16Array, L.i));
  const F = new Float32Array(v * 3); for (let i = 0; i < F.length; i++) F[i] = P[i] / 32; const M = new Int8Array(v * 4); for (let q = 0; q < v; q++) { let x = N[q * 2] / 127, y = N[q * 2 + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const ox = x; x = (1 - Math.abs(y)) * (ox < 0 ? -1 : 1); y = (1 - Math.abs(ox)) * (y < 0 ? -1 : 1); } const l = Math.hypot(x, y, z) || 1; M[q * 4] = Math.round(x / l * 127); M[q * 4 + 1] = Math.round(y / l * 127); M[q * 4 + 2] = Math.round(z / l * 127); }
  const col = new Uint8Array(v * 4), dw = new Uint8Array(v * 4); for (let q = 0; q < v; q++) { col[q * 4] = C[q * 3]; col[q * 4 + 1] = C[q * 3 + 1]; col[q * 4 + 2] = C[q * 3 + 2]; dw[q * 4] = D[q * 2]; dw[q * 4 + 1] = D[q * 2 + 1]; if (D[q * 2 + 1] >= 160) for (let a = 0; a < 3; a++) T[q * 4 + a] = Math.round(P[q * 3 + a] / grain); }
  return { position: new THREE.BufferAttribute(F, 3), normal: new THREE.BufferAttribute(M, 4, true), color: new THREE.BufferAttribute(col, 4, true), aW: new THREE.BufferAttribute(dw, 4), aTex: new THREE.BufferAttribute(T, 4), aBi: new THREE.BufferAttribute(Bi, 4), aBw: new THREE.BufferAttribute(Bw, 4, true), index: new THREE.BufferAttribute(I, 1), tris: L.i / 3 };
}
function hitOf(L, buf) { const take = taker(buf), P = undo(take(Int16Array, L.v * 3), 3), I = ahead(take(Uint16Array, L.i)), F = new Float32Array(L.v * 3); for (let i = 0; i < F.length; i++) F[i] = P[i] / 32; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(F, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(F.length).fill(0.4), 3)); g.computeBoundingSphere(); return g; }
export function loadFolk(set) {
  if (!SETS.has(set)) SETS.set(set, fetch('folk_' + set + '.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(async (j) => { const PARTS = getParts(), L_ = Object.values(j.creatures).flatMap((K) => [...K.parts.map((p) => p.hit), ...K.lods]), bufs = new Map(); (await Promise.all(L_.map((q) => unzip(q.b64)))).forEach((b, i) => { bufs.set(L_[i], b); L_[i].b64 = ''; });      // (all at once: one after another each waited for the next frame)
    let t0 = performance.now(); for (const [name, K] of Object.entries(j.creatures)) { if (performance.now() - t0 > 30) { await new Promise((q) => setTimeout(q, 0)); t0 = performance.now(); }
      const parts = [], at = {}; for (const [layer, p] of K.parts.entries()) { const geo = hitOf(p.hit, bufs.get(p.hit)); if (PARTS) PARTS.push({ creature: name, role: p.role, tex: 'FX_Disc', pivot: p.pivot, offset: p.off, size: p.size, layer, sculpted: true }); at[p.role] = { p: p.pivot, j: p.at }; parts.push({ role: p.role, pivot: p.pivot, off: p.off, size: p.size, geo, tris: geo.index.count / 3, joint: p.joint, flap: p.flap || 0 }); }
      const skins = []; for (const q of K.lods) skins.push(skinOf(q, bufs.get(q), K.grain)); FOLK.set(name, { set, kids: K.kids || {}, dye: K.dye, ghost: K.ghost || 0, J: K.J, spread: K.spread || {}, at, skins, four: K.beast }); BLIGHT.set(name, { height: K.height, beast: K.beast, lean: K.lean ?? 1, reach: K.reach ?? 1, folk: set, parts }); }
  }).catch((e) => { console.warn('folk_' + set, e); SETS.delete(set); }));
  return SETS.get(set);
}
export const folkReady = (set) => [...FOLK.values()].some((q) => q.set === set);

// ------------------------------------------------------------------------------------------------ the bones of all who are in the picture
export const NB = 23; const TX = NB * 3 + 4;      // three dots of the book to a bone (the rows of its matrix), and four more to a creature: its tint and how much it flashes, its skin, its cloth, its rim
const BONE_GLSL = /* glsl */`
      attribute vec4 aBi; attribute vec4 aBw; ${BOOK_GLSL}
      void bone(float b, float w, int s, inout mat3x4 M) { int o = s + int(b + 0.5) * 3; M[0] += w * bk(o); M[1] += w * bk(o + 1); M[2] += w * bk(o + 2); }
      mat3x4 bones(int s) { mat3x4 M = mat3x4(0.0); bone(aBi.x, aBw.x, s, M); if (aBw.y > 0.0) bone(aBi.y, aBw.y, s, M); if (aBw.z > 0.0) bone(aBi.z, aBw.z, s, M); if (aBw.w > 0.0) bone(aBi.w, aBw.w, s, M); return M; }`;
let MAT = null, SHM = null;
export function folkMaterial() {
  if (MAT) return MAT;
  MAT = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    uniforms: { ...LXU, uBook: Book.u, sunDir: UNI.sunDir, litTint: UNI.litTint, shadowTint: UNI.shadowTint, fogColor: UNI.fogColor, fogParams: UNI.fogParams, spriteTint: UNI.spriteTint, uGrade: UNI.grade, uRnd: UNI.rnd, uSurf: UNI.surf },
    vertexShader: /* glsl */`
      attribute vec3 color; attribute vec4 aW; attribute vec4 aTex; ${BONE_GLSL}
      varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vK; varying vec4 vTint; varying vec3 vRaw; varying vec4 vStat; varying vec4 vT; varying vec4 vGh; varying float vNr;
      void main() {
        int s = mine(); mat3x4 M = bones(s); s += ${NB * 3}; vec4 p = vec4(position, 1.0); vW = vec3(dot(M[0], p), dot(M[1], p), dot(M[2], p)); vN = normalize(vec3(dot(M[0].xyz, normal), dot(M[1].xyz, normal), dot(M[2].xyz, normal)));
        float kd = floor(aW.y / 40.0 + 0.5); vK = kd; vRaw = color; vCol = color + (kd == 1.0 || kd > 3.5 ? bk(s + 1).rgb : kd == 2.0 ? bk(s + 2).rgb : vec3(0.0)) * (aW.x / 255.0);      // kd: 0 as it is painted, 1 skin, 2 cloth, 3 lit by itself, 4 skin that is one whole surface, 5 hide that is, 6 wax
        vTint = bk(s); vStat = bk(s + 3); vNr = bk(s + 2).a; vGh = vec4(position, bk(s + 1).a); vT = kd > 3.5 ? vec4(aTex.xyz * 0.03125, aTex.w * 0.01) : vec4(aTex.xy * 0.03125, aTex.z, aTex.w * 0.01);
        gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 fogColor; uniform vec4 fogParams; uniform vec3 spriteTint; uniform vec4 uGrade;
      ${LX_GLSL}
      uniform highp sampler3D uRnd; float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
      varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vK; varying vec4 vTint; varying vec3 vRaw; varying vec4 vStat; varying vec4 vT; varying vec4 vGh; varying float vNr; uniform vec4 uSurf;
      void main() {
        float dist = distance(vW, cameraPosition);
        if (dist < max(32.0, vNr)) { float keep = vNr > 0.5 ? mix(0.14, 1.0, smoothstep(vNr * 0.35, vNr, dist)) : smoothstep(12.0, 32.0, dist);   /* (NOTES 612) vNr: a giant's hand that comes down round you thins out from farther away, so that it doesn't put your lights out */ vec2 q = floor(mod(gl_FragCoord.xy, 4.0)); float th = (q.x * 4.0 + mod(q.y * 2.0 + q.x * 3.0, 4.0) + 0.5) / 16.0; if (keep < fract(th + q.y * 0.25)) discard; }   // right up against the eye it thins out
        float gEdge = 0.0; if (vGh.w > 0.5) {   // (NOTES 609) a ghost: below the knee it comes apart into wisps that drift up through it; and all of it does when it comes or goes
          float up = floor(vGh.w), here = fract(vGh.w), k = max(1.0 - smoothstep(0.0, 1.0, vGh.y / up), 1.0 - here * 1.002), w = svn(vec3(vGh.x * 0.085, vGh.y * 0.040 - uSurf.w * 0.55, vGh.z * 0.085)) * 0.66 + svn(vec3(vGh.x * 0.21, vGh.y * 0.10 - uSurf.w * 1.1, vGh.z * 0.21) + 7.0) * 0.34, cut = k * 1.06 - 0.03 - w; if (cut > 0.0) discard; gEdge = smoothstep(-0.13, 0.0, cut) * step(0.002, k); }
        vec3 n = normalize(vN), col = vCol; if (!gl_FrontFacing) { n = -n; col *= 0.62; } float chn = 0.0, glow = step(2.5, vK) * step(vK, 3.5);
        if (vK > 5.5) {
${WAX3}
        } else if (vK > 4.5) {
${HIDE3}
        } else if (vK > 3.5) {
${SKIN3}
        } else { float mt = floor(vT.z / 256.0 + 0.001), sd = floor(vT.z - mt * 256.0 + 0.5), ed = abs(vT.w); vec2 q = vT.xy, fw = fwidth(q); float px = max(fw.x, fw.y * 0.2), fine = 1.0 - smoothstep(0.22, 0.62, px), broad = 1.0 - smoothstep(0.8, 2.4, px);
          if (broad > 0.0) {
${CARVE2}
${CARVE1S} } }
        vec3 base = col;
        if (uGrade.w > 0.0) { vec3 k = fogColor / max(1e-3, max(fogColor.r, max(fogColor.g, fogColor.b))); const vec3 W3 = vec3(0.299, 0.587, 0.114); base = mix(base, k * (dot(base, W3) / max(dot(k, W3), 1e-3)), uGrade.x * 0.35); }   // the place's air in them, less than the walls get: they belong to it but still stand out
        float ndl = dot(n, sunDir), band = smoothstep(-0.1, 0.16, ndl), top = clamp((n.y - 0.55) / 0.35, 0.0, 1.0); vec3 vd = normalize(cameraPosition - vW), c = mix(base * shadowTint.rgb, base * litTint.rgb, band);
        c *= mix(1.0, litTint.a, top * band); c *= mix(shadowTint.a, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
        if (uArt.x > 0.5) c = artLight(base, n, ndl, band, litTint.rgb * mix(1.0, litTint.a, top), shadowTint.rgb * shadowTint.a, vd, 1.0);
        float rim = 1.0 - clamp(abs(dot(n, vd)), 0.0, 1.0); c += base * (lxLocal(n, vW) + lxBounce(n, band, fogColor)); c += lxRim(n, vW, base, litTint.rgb); c += vec3(1.0, 0.96, 0.88) * chn * (0.35 + 0.65 * band); if (uSea.x > 0.0) c += base * litTint.rgb * seaNet(vW, n, sunDir) * band * (1.0 - glow);   // (NOTES 596)
        c *= vTint.rgb * spriteTint; c = mix(c, vRaw * 1.1, glow * 0.72);
        if (vGh.w > 0.5) { float lu = dot(c, vec3(0.3, 0.59, 0.11)), f = 1.0 - clamp(abs(dot(n, vd)), 0.0, 1.0); c = mix(c, vec3(0.56, 0.86, 1.0) * (0.22 + 0.95 * lu), 0.34 * (1.0 - glow)); c += vec3(0.34, 0.66, 0.88) * (0.07 + 0.62 * f * f * f) * (1.0 - glow) + vec3(0.42, 0.84, 1.0) * gEdge * 0.85; c *= 0.86; float gm = max(c.r, max(c.g, c.b)); if (gm > 0.7) c *= (0.7 + (gm - 0.7) / (1.0 + (gm - 0.7) * 2.4)) / gm; }      // light through it, most at its edges
        c = mix(c, vStat.rgb, clamp(vStat.a * (0.2 + 0.8 * smoothstep(0.3, 0.92, rim)), 0.0, 1.0)); vec3 fc = vStat.a > 0.01 ? min(vStat.rgb * 1.1 + 0.08, vec3(1.0)) : vec3(1.0, 0.98, 0.92);
        c = mix(c, mix(c * 1.35 + fc * 0.34, fc, smoothstep(0.12, 0.7, rim)), clamp(vTint.a, 0.0, 1.0) * (vStat.a > 0.01 ? 0.8 : 1.0));
        float f = clamp(1.0 - exp(-max(dist - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w * (1.0 - glow * 0.5); gl_FragColor = vec4(mix(c, uSea.x > 0.0 ? mix(fogColor, uSeaC, smoothstep(-0.05, 0.95, -vd.y)) : fogColor, f), 1.0);
      }`,
  });
  SHM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, uniforms: { uBook: Book.u, uTop: SHTOP }, vertexShader: `varying float vY; ${BONE_GLSL} void main() { mat3x4 M = bones(mine()); vec4 p = vec4(position, 1.0); vec3 w = vec3(dot(M[0], p), dot(M[1], p), dot(M[2], p)); vY = w.y; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`, fragmentShader: 'uniform float uTop; varying float vY; void main() { if (vY > uTop) discard; gl_FragColor = vec4(1.0); }' });
  return MAT;
}

// ------------------------------------------------------------------------------------------------ the meshes: four to a kind, and one for its shadow
let SCENE = null; const KIND = new Map(); export const SH = new THREE.Scene(); SH.matrixWorldAutoUpdate = false;      // (SH: what throws the creatures' shadows, the folk's and the others')
function meshOf(S, mat, scene, shadow) { const g = new THREE.InstancedBufferGeometry(); for (const k of shadow ? ['position', 'aBi', 'aBw'] : ['position', 'normal', 'color', 'aW', 'aTex', 'aBi', 'aBw']) g.setAttribute(k, S[k]); g.setIndex(S.index); const m = bookMesh(g, mat); scene.add(m); return { g, m, n: 0, L: [], tris: S.tris }; }
function kind(name) { let K = KIND.get(name); if (K) return K; const F = FOLK.get(name); folkMaterial(); K = { L: F.skins.map((S) => meshOf(S, MAT, SCENE, false)), S: meshOf(F.skins[3], SHM, SH, true) }; KIND.set(name, K); return K; }
export function folkInit(scene) { for (const K of KIND.values()) for (const Q of [...K.L, K.S]) { if (Q.m.parent) Q.m.parent.remove(Q.m); Q.g.dispose(); } KIND.clear(); SCENE = scene; }
let N = 0; export function folkBegin() { N = 0; for (const K of KIND.values()) { for (const Q of K.L) Q.n = 0; K.S.n = 0; } }
export const LODF = { v: -1 };      // the studio looks at one step of detail (tools/look/folk.js)
export function folkDraw(B, root, lod, tint, flash, stat, shadow = true) {
  if (LODF.v >= 0) lod = LODF.v;
  const K = kind(B.creature), s = Book.take(TX), A = Book.data, D = B.strainC; B.gait.write(A, s * 4, root); let o = (s + NB * 3) * 4; N++;
  A[o++] = tint[0]; A[o++] = tint[1]; A[o++] = tint[2]; A[o++] = flash; A[o++] = D[0][0]; A[o++] = D[0][1]; A[o++] = D[0][2]; A[o++] = B.gh ? B.gh + 0.999 * (B.here === undefined ? 1 : B.here) : 0; A[o++] = D[1][0]; A[o++] = D[1][1]; A[o++] = D[1][2]; A[o++] = B.near || 0; if (stat) { A[o] = stat[0]; A[o + 1] = stat[1]; A[o + 2] = stat[2]; A[o + 3] = stat[3]; } else A[o] = A[o + 1] = A[o + 2] = A[o + 3] = 0;
  const Q = K.L[lod]; Q.L[Q.n++] = s; if (shadow) K.S.L[K.S.n++] = s;
}
const shut = (Q) => { Q.g.instanceCount = Q.n; Q.m.visible = Q.n > 0; if (Q.n) Book.list(Q.m, Q.L, Q.n); };
export function folkEnd() { for (const K of KIND.values()) { for (const Q of K.L) shut(Q); shut(K.S); } }
export function folkStats() { let calls = 0, tris = 0; for (const K of KIND.values()) for (const Q of K.L) if (Q.n) { calls++; tris += Q.tris * Q.n; } return { calls, tris, n: N }; }
// their shadows: the sun's pass draws everything with one material that knows nothing of bones, so they are drawn after it with their own (shadow.js)
export const SHTOP = { value: 1e9 }; SunShadow.extra.push((R, cam, top) => { if (!Book.n) return; SHTOP.value = top; R.render(SH, cam); });
// made ahead, behind the loading screen
export function folkAhead(name) { if (SCENE) kind(name); }
export const folkIn = (sets) => [...FOLK.keys()].filter((n) => sets.includes(FOLK.get(n).set));      // (NOTES 613) everybody who came with these files: a giant is no creature of the level's list, and his shadow was made when he first moved near
// and what throws their shadows, the folk's and the others': each drawn once, into a shadow picture nobody will see, so that its program and its shape are on the card
export function shadowsAhead(R) {
  if (!SunShadow.casc || !SH.children.length) return; const c = SunShadow.casc[0], T = R.getRenderTarget(), back = SH.children.map((m) => [m, m.visible, m.geometry.instanceCount]); for (const [m] of back) { m.visible = true; m.geometry.instanceCount = 1; }
  R.setRenderTarget(c.rt); R.render(SH, c.cam); R.setRenderTarget(T); c.drawn = false; for (const [m, v, n] of back) { m.visible = v; m.geometry.instanceCount = n; }
}
