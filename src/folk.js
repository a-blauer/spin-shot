// (NOTES 569) The folk of the other realms: the goblins (chapter 6) and the seafolk (chapter 7). Each is one whole shape (tools/blender/folk.py, folk_whole.py): "when modeling our
// enemies they need to be whole shapes rather than overlapping objects" (the player, 2026-12-29). So it is one mesh that bends, not parts on pivots like the older horde: its bones
// lie in a texture, a row of them for each creature in the picture, and all of one kind are drawn at once, in four steps of detail. folk_moves.js says where the bones are.
// Its parts are still there for what asks for them (body3d.js: what is shot at, the marks of a modifier), but they are not drawn. A set is a file, folk_gob1.json and so on,
// fetched when a level that has them in it is entered. What a creature wears comes in several colours: its skin and its cloth are dyed as it is born (DYES).
import * as THREE from 'three';
import { G as UNI, LXU, LX_GLSL } from './render.js';
import { CARVE2, CARVE1S, SKIN3, HIDE3 } from './carve2.js';
import { getParts } from './puppet.js';
import { BLIGHT } from './blight.js';
import { SunShadow } from './shadow.js';

const rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
// skin, cloth: one of each is picked for each creature. sap: what comes out of it when it is hit
const DYES = {
  gob: { skin: [0x6f9a46, 0x5f8e4a, 0x7f9a40, 0x528a58, 0x7c9450, 0x648a3c], cloth: [0x9a4a32, 0x7c5a34, 0x5e6a4a, 0x8a6a2e, 0x5c4a66, 0x3e5a62, 0x86402e], eye: 0xffc83a, sap: 0x7aa03c },
  sea: { skin: [0x4a8a8c, 0x3e7a94, 0x5a9a86, 0x4a6e96, 0x6a8aa0], cloth: [0x8a5a3a, 0x4a5a72, 0x7a6a42, 0x5a4a5e], eye: 0x9affe8, sap: 0x3a9aa0 },
};
const SETS = new Map(), DYE = (set) => DYES[set.slice(0, 3)];      // set (gob1, gob2, sea1 ...: a file) -> its promise
export const FOLK = new Map();   // creature -> { set, kids, J, spread, at (its joints), geos }
export const isFolk = (name) => FOLK.has(name);
export const isSea = (name) => { const F = FOLK.get(name); return !!F && F.set.startsWith('sea'); };
export function dyeOf(name) { const F = FOLK.get(name), D = { ...DYE(F.set), ...(F.dye || {}) }, pick = (L) => rgb(L[Math.floor(Math.random() * L.length)]), k = 0.92 + Math.random() * 0.16; return [pick(D.skin).map((x) => Math.min(1, x * k)), pick(D.cloth), rgb(DYE(F.set).eye)]; }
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
      const skins = []; for (const q of K.lods) skins.push(skinOf(q, bufs.get(q), K.grain)); FOLK.set(name, { set, kids: K.kids || {}, dye: K.dye, J: K.J, spread: K.spread || {}, at, skins, four: K.beast }); BLIGHT.set(name, { height: K.height, beast: K.beast, lean: K.lean ?? 1, reach: K.reach ?? 1, folk: set, parts }); }
  }).catch((e) => { console.warn('folk_' + set, e); SETS.delete(set); }));
  return SETS.get(set);
}
export const folkReady = (set) => [...FOLK.values()].some((q) => q.set === set);

// ------------------------------------------------------------------------------------------------ the bones of all who are in the picture
export const NB = 23; const TX = 72, PER = 8, WID = TX * PER;      // three texels to a bone (the rows of its matrix), 72 to a creature, eight creatures to a row of the texture
const B_ = { n: 0, rows: 16, data: new Float32Array(WID * 16 * 4), tex: null, u: { value: null } };
function texFor(rows) { const old = B_.data; B_.rows = rows; B_.data = new Float32Array(WID * rows * 4); B_.data.set(old.subarray(0, Math.min(old.length, B_.data.length))); if (B_.tex) B_.tex.dispose(); const t = new THREE.DataTexture(B_.data, WID, rows, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; B_.tex = t; B_.u.value = t; }
const BONE_GLSL = /* glsl */`
      uniform highp sampler2D uBones; attribute vec4 aBi; attribute vec4 aBw;
      void bone(float b, float w, int s, inout mat3x4 M) { ivec2 o = ivec2((s & 7) * ${TX} + int(b + 0.5) * 3, s >> 3); M[0] += w * texelFetch(uBones, o, 0); M[1] += w * texelFetch(uBones, o + ivec2(1, 0), 0); M[2] += w * texelFetch(uBones, o + ivec2(2, 0), 0); }
      mat3x4 bones(float slot) { mat3x4 M = mat3x4(0.0); int s = int(slot + 0.5); bone(aBi.x, aBw.x, s, M); if (aBw.y > 0.0) bone(aBi.y, aBw.y, s, M); if (aBw.z > 0.0) bone(aBi.z, aBw.z, s, M); if (aBw.w > 0.0) bone(aBi.w, aBw.w, s, M); return M; }`;
let MAT = null, SHM = null;
export function folkMaterial() {
  if (MAT) return MAT; if (!B_.tex) texFor(B_.rows);
  MAT = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    uniforms: { ...LXU, uBones: B_.u, sunDir: UNI.sunDir, litTint: UNI.litTint, shadowTint: UNI.shadowTint, fogColor: UNI.fogColor, fogParams: UNI.fogParams, spriteTint: UNI.spriteTint, uGrade: UNI.grade, uRnd: UNI.rnd },
    vertexShader: /* glsl */`
      attribute vec3 color; attribute vec4 aW; attribute vec4 aTex; attribute vec4 iTint; attribute vec4 iCap; attribute vec3 iFlesh; attribute vec4 iStat; ${BONE_GLSL}
      varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vK; varying vec4 vTint; varying vec3 vRaw; varying vec4 vStat; varying vec4 vT;
      void main() {
        mat3x4 M = bones(iCap.w); vec4 p = vec4(position, 1.0); vW = vec3(dot(M[0], p), dot(M[1], p), dot(M[2], p)); vN = normalize(vec3(dot(M[0].xyz, normal), dot(M[1].xyz, normal), dot(M[2].xyz, normal)));
        float kd = floor(aW.y / 40.0 + 0.5); vK = kd; vRaw = color; vCol = color + (kd == 1.0 || kd > 3.5 ? iCap.rgb : kd == 2.0 ? iFlesh : vec3(0.0)) * (aW.x / 255.0);      // kd: 0 as it is painted, 1 skin, 2 cloth, 3 lit by itself, 4 skin that is one whole surface, 5 hide that is
        vTint = iTint; vStat = iStat; vT = kd > 3.5 ? vec4(aTex.xyz * 0.03125, aTex.w * 0.01) : vec4(aTex.xy * 0.03125, aTex.z, aTex.w * 0.01);
        gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 fogColor; uniform vec4 fogParams; uniform vec3 spriteTint; uniform vec4 uGrade;
      ${LX_GLSL}
      uniform highp sampler3D uRnd; float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
      varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vK; varying vec4 vTint; varying vec3 vRaw; varying vec4 vStat; varying vec4 vT;
      void main() {
        float dist = distance(vW, cameraPosition);
        if (dist < 32.0) { float keep = smoothstep(12.0, 32.0, dist); vec2 q = floor(mod(gl_FragCoord.xy, 4.0)); float th = (q.x * 4.0 + mod(q.y * 2.0 + q.x * 3.0, 4.0) + 0.5) / 16.0; if (keep < fract(th + q.y * 0.25)) discard; }   // right up against the eye it thins out
        vec3 n = normalize(vN), col = vCol; if (!gl_FrontFacing) { n = -n; col *= 0.62; } float chn = 0.0, glow = step(2.5, vK) * step(vK, 3.5);
        if (vK > 4.5) {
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
        c = mix(c, vStat.rgb, clamp(vStat.a * (0.2 + 0.8 * smoothstep(0.3, 0.92, rim)), 0.0, 1.0)); vec3 fc = vStat.a > 0.01 ? min(vStat.rgb * 1.1 + 0.08, vec3(1.0)) : vec3(1.0, 0.98, 0.92);
        c = mix(c, mix(c * 1.35 + fc * 0.34, fc, smoothstep(0.12, 0.7, rim)), clamp(vTint.a, 0.0, 1.0) * (vStat.a > 0.01 ? 0.8 : 1.0));
        float f = clamp(1.0 - exp(-max(dist - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w * (1.0 - glow * 0.5); gl_FragColor = vec4(mix(c, uSea.x > 0.0 ? mix(fogColor, uSeaC, smoothstep(-0.05, 0.95, -vd.y)) : fogColor, f), 1.0);
      }`,
  });
  SHM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, uniforms: { uBones: B_.u, uTop: { value: 1e9 } }, vertexShader: `attribute float iSlot; varying float vY; ${BONE_GLSL} void main() { mat3x4 M = bones(iSlot); vec4 p = vec4(position, 1.0); vec3 w = vec3(dot(M[0], p), dot(M[1], p), dot(M[2], p)); vY = w.y; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`, fragmentShader: 'uniform float uTop; varying float vY; void main() { if (vY > uTop) discard; gl_FragColor = vec4(1.0); }' });
  return MAT;
}

// ------------------------------------------------------------------------------------------------ the meshes: four to a kind, and one for its shadow
let SCENE = null; const KIND = new Map(), SH = new THREE.Scene(); SH.matrixWorldAutoUpdate = false;
const ATT = [['iTint', 4], ['iCap', 4], ['iFlesh', 3], ['iStat', 4]];
function growTo(Q, cap) { for (const [k, s] of Q.att) { const old = Q.g.attributes[k], a = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s); a.setUsage(THREE.DynamicDrawUsage); if (old) a.array.set(old.array); Q.g.setAttribute(k, a); } Q.cap = cap; }
function meshOf(S, mat, att, scene, shadow) { const g = new THREE.InstancedBufferGeometry(); for (const k of shadow ? ['position', 'aBi', 'aBw'] : ['position', 'normal', 'color', 'aW', 'aTex', 'aBi', 'aBw']) g.setAttribute(k, S[k]); g.setIndex(S.index); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 3; m.userData.noShadow = true; m.visible = false; const Q = { g, m, att, n: 0, cap: 0, tris: S.tris }; growTo(Q, 16); scene.add(m); return Q; }
function kind(name) { let K = KIND.get(name); if (K) return K; const F = FOLK.get(name); folkMaterial(); K = { L: F.skins.map((S) => meshOf(S, MAT, ATT, SCENE, false)), S: meshOf(F.skins[3], SHM, [['iSlot', 1]], SH, true) }; KIND.set(name, K); return K; }
export function folkInit(scene) { for (const K of KIND.values()) for (const Q of [...K.L, K.S]) { if (Q.m.parent) Q.m.parent.remove(Q.m); Q.g.dispose(); } KIND.clear(); SCENE = scene; }
export function folkBegin() { B_.n = 0; for (const K of KIND.values()) { for (const Q of K.L) Q.n = 0; K.S.n = 0; } }
export const LODF = { v: -1 };      // the studio looks at one step of detail (tools/look/folk.js)
export function folkDraw(B, root, lod, tint, flash, stat, shadow = true) {
  if (LODF.v >= 0) lod = LODF.v;
  const K = kind(B.creature), s = B_.n++; if (B_.n > B_.rows * PER) texFor(B_.rows * 2); B.gait.write(B_.data, s * TX * 4, root); const Q = K.L[lod]; if (Q.n >= Q.cap) growTo(Q, Q.cap * 2); const i = Q.n++, A = Q.g.attributes, a = A.iTint.array, c = A.iCap.array, f = A.iFlesh.array, t = A.iStat.array, o = i * 4, D = B.strainC;
  a[o] = tint[0]; a[o + 1] = tint[1]; a[o + 2] = tint[2]; a[o + 3] = flash; c[o] = D[0][0]; c[o + 1] = D[0][1]; c[o + 2] = D[0][2]; c[o + 3] = s; f[i * 3] = D[1][0]; f[i * 3 + 1] = D[1][1]; f[i * 3 + 2] = D[1][2]; if (stat) { t[o] = stat[0]; t[o + 1] = stat[1]; t[o + 2] = stat[2]; t[o + 3] = stat[3]; } else t[o + 3] = 0;
  if (shadow) { const S = K.S; if (S.n >= S.cap) growTo(S, S.cap * 2); S.g.attributes.iSlot.array[S.n++] = s; }
}
export function folkEnd() {
  let any = false; for (const K of KIND.values()) for (const Q of [...K.L, K.S]) { Q.g.instanceCount = Q.n; Q.m.visible = Q.n > 0; if (!Q.n) continue; any = true; for (const [k, s] of Q.att) { const a = Q.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, Q.n * s); a.needsUpdate = true; } }
  if (any && B_.tex) B_.tex.needsUpdate = true;
}
export function folkStats() { let calls = 0, tris = 0; for (const K of KIND.values()) for (const Q of K.L) if (Q.n) { calls++; tris += Q.tris * Q.n; } return { calls, tris, n: B_.n }; }
// their shadows: the sun's pass draws everything with one material that knows nothing of bones, so they are drawn after it with their own (shadow.js)
SunShadow.extra.push((R, cam, top) => { if (!B_.n || !SHM) return; SHM.uniforms.uTop.value = top; R.render(SH, cam); });
// made ahead, behind the loading screen
export function folkAhead(name) { if (SCENE) kind(name); }
// and the program their shadows are drawn with: once, into a shadow picture nobody will see
let SHDONE = false;
export function folkShadowAhead(R) {
  if (SHDONE || !SHM || !KIND.size || !SunShadow.casc) return; SHDONE = true; const K = [...KIND.values()][0].S, c = SunShadow.casc[0], T = R.getRenderTarget(), v = K.m.visible, n = K.g.instanceCount;
  K.m.visible = true; K.g.instanceCount = 1; R.setRenderTarget(c.rt); R.render(SH, c.cam); R.setRenderTarget(T); c.drawn = false; K.m.visible = v; K.g.instanceCount = n;
}
