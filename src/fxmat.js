// (NOTES 368) Materials for the effects that hang about: a ball of something bright in flight, a patch of ground on fire or
// under bile, the mark where a blow is about to land, the wall of a shockwave, and the flash at a gun's muzzle. All are worked
// out in the shader from the shared block of random numbers (G.rnd) and one clock, so none needs a picture.
import * as THREE from 'three';
import { G } from './render.js';
import { SORTS } from './sorts.js';
export const FT = { value: 0 };
const N = /* glsl */`precision highp sampler3D; uniform sampler3D uRnd; uniform float uT; uniform vec3 uC;
  float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }`;
const U = (c, o = {}) => Object.assign({ uRnd: G.rnd, uTerr: G.terr, uTerrB: G.terrB, uTerrL: G.terrL, uT: FT, uC: { value: new THREE.Vector3(c[0], c[1], c[2]) } }, o);
// (NOTES 446) laid on ground with height: every corner of it moves with the ground under it
export const TERR = /* glsl */`uniform highp sampler2D uTerr; uniform vec4 uTerrB; uniform float uTerrL;   // (NOTES 457) uTerrL: the top of the water, where there is any
  vec2 terrS(vec2 p) { vec2 g = (p - uTerrB.xy) / uTerrB.z, i = floor(g), f = g - i; ivec2 k = clamp(ivec2(i), ivec2(0), textureSize(uTerr, 0) - 2); float a = max(uTerrL, texelFetch(uTerr, k, 0).r), b = max(uTerrL, texelFetch(uTerr, k + ivec2(1, 0), 0).r), c = max(uTerrL, texelFetch(uTerr, k + ivec2(0, 1), 0).r), d = max(uTerrL, texelFetch(uTerr, k + ivec2(1, 1), 0).r); return vec2(f.x > f.y ? a + (b - a) * f.x + (d - b) * f.y : a + (d - c) * f.x + (c - a) * f.y, max(max(a, b), max(c, d)) - min(min(a, b), min(c, d))); }
  float terrY(vec2 p) { return terrS(p).x; }
  // (NOTES 591) along a slope or up a step, but not over an edge: where the ground is that much higher or lower it is another floor, and the mark goes on as flat as it lies. On a bridge or past the rim of a deck
  // it was drawn out to the bottom of the wood or up to the deck beside it, a sheet of fire a hundred paces high (the user: "elements on the bridges glitched and became giant pillars of fire")
  float lay(vec2 p) { if (uTerrB.w < 0.5) return 0.0; vec2 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz, h = terrS(p), h0 = terrS(c); float d = h.x - h0.x; return max(h.y, h0.y) > 2.6 * uTerrB.z || abs(d) > 1.2 * distance(p, c) + 90.0 ? 0.0 : d; }`;
export const TU = { uTerr: G.terr, uTerrB: G.terrB, uTerrL: G.terrL };
const FLOOR = TERR + /* glsl */`varying vec2 vQ; varying vec3 vW; void main() { vQ = position.xy; vec4 w = modelMatrix * vec4(position, 1.0); w.y += lay(w.xz); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const DISC = (() => { const pos = [0, 0, 0], idx = [], R = 6, S = 40; for (let r = 1; r <= R; r++) for (let i = 0; i < S; i++) { const a = i / S * Math.PI * 2; pos.push(Math.cos(a) * r / R, Math.sin(a) * r / R, 0); } for (let i = 0; i < S; i++) idx.push(0, 1 + i, 1 + (i + 1) % S); for (let r = 1; r < R; r++) for (let i = 0; i < S; i++) { const a = 1 + (r - 1) * S + i, b = 1 + (r - 1) * S + (i + 1) % S; idx.push(a, a + S, b, b, a + S, b + S); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(idx); return g; })();   // in rings, so it can lie along a slope
const orbs = new Map(), ORB = new THREE.IcosahedronGeometry(0.5, 4);
// a ball of light: white at the heart, its colour toward the edge, darker threads crawling over it
export function orbMesh(c, d) {
  const k = c.map((v) => v.toFixed(2)).join(); let m = orbs.get(k);
  if (!m) { m = new THREE.ShaderMaterial({ uniforms: U(c), vertexShader: N + /* glsl */`varying vec3 vN; varying vec3 vP; varying vec3 vW; void main() { vP = position; float n = svn(position * 5.0 + vec3(0.0, uT * 2.5, uT)); vec4 w = modelMatrix * vec4(position * (0.86 + 0.3 * n), 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * position); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: N + /* glsl */`varying vec3 vN; varying vec3 vP; varying vec3 vW; void main() { vec3 V = normalize(cameraPosition - vW); float f = max(0.0, dot(normalize(vN), V)); float a = abs(svn(vP * 7.0 + vec3(uT * 1.7, -uT * 2.3, uT)) * 2.0 - 1.0), th = smoothstep(0.2, 0.02, a); float h = f + (svn(vP * 4.0 - uT * 1.5) - 0.5) * 0.45;
      vec3 mx = uC / max(0.25, max(uC.r, max(uC.g, uC.b))); vec3 c = mix(mx * mx * 0.75, mx * 1.05, smoothstep(0.15, 0.45, h)); c = mix(c, mix(mx, vec3(1.0), 0.8) * 1.35, smoothstep(0.6, 0.95, h)); c = mix(c, vec3(1.0) * 1.3, th * 0.6 * smoothstep(0.1, 0.5, f)); gl_FragColor = vec4(c, 1.0); }` }); orbs.set(k, m); }
  const M = new THREE.Mesh(ORB, m); M.scale.setScalar(d * 1.12); M.userData.noShadow = true; return M;
}
// ground on fire (or under something that eats at you: goo). r in the mesh's scale
export function poolMesh(c, r, goo) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, defines: goo ? { GOO: 1 } : Math.min(...c) > Math.max(...c) * 0.7 ? { STEAM: 1 } : {}, uniforms: U(c, { uK: { value: 1 } }), vertexShader: FLOOR, fragmentShader: N + /* glsl */`uniform float uK; varying vec2 vQ; varying vec3 vW;
    void main() { float r = length(vQ); vec2 d = vQ / max(r, 1e-3); float edge = (0.84 + 0.2 * svn(vec3(d * 2.6, uT * 0.25)) - 0.06 * svn(vec3(d * 9.0, uT * 0.9))) * uK; if (r > edge) discard; float in_ = 1.0 - r / edge; vec3 mx = uC / max(0.25, max(uC.r, max(uC.g, uC.b)));
      #ifdef GOO
        // (NOTES 473) a slow swirl, and round bubbles that swell and burst (they were crooked scraps of the noise's own contours)
        vec2 q = vW.xz * 0.0145, w = vW.xz * 0.010; w += 0.9 * vec2(svn(vec3(w * 1.6, uT * 0.16)), svn(vec3(w * 1.6 + 5.0, uT * 0.13))); float a = svn(vec3(w * 2.3, uT * 0.2)), ring = 0.0, dot_ = 0.0; vec2 qi = floor(q);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = qi + vec2(float(i), float(j)), h = fract(sin(vec2(dot(g, vec2(127.1, 311.7)), dot(g, vec2(269.5, 183.3)))) * 43758.5453); float ph = fract(uT * (0.22 + 0.3 * h.x) + h.y * 7.0), R = (0.16 + 0.24 * h.y) * sqrt(ph), on = step(0.35, h.x) * step(ph, 0.93); vec2 o = q - (g + 0.5 + 0.34 * (h - 0.5)); float l = length(o); ring = max(ring, on * smoothstep(R * 0.55, R * 0.9, l) * step(l, R)); dot_ = max(dot_, on * smoothstep(R * 0.24, R * 0.12, length(o + R * vec2(0.36, 0.36)))); }
        vec3 c = mx * (0.26 + 0.42 * smoothstep(0.2, 0.8, a)); c = mix(c, mx * 0.95, ring * 0.75); c = mix(c, mix(mx, vec3(1.0), 0.6), dot_ * 0.8); c = mix(mx * 0.95, c, smoothstep(0.0, 0.07, in_)); gl_FragColor = vec4(c, 0.94);
      #elif defined(STEAM)
        // (NOTES 474) scalding steam lies on the ground: a low white drift, thin in places, with a wet dark floor under it (it was drawn as burning ground, in white)
        vec2 w = vW.xz * 0.0075; w += 0.9 * vec2(svn(vec3(w * 1.5 - uT * 0.22, uT * 0.2)), svn(vec3(w * 1.5 + 5.0 + uT * 0.17, uT * 0.24))); float a = svn(vec3(w * 2.4, uT * 0.35)) * 0.65 + svn(vec3(w * 5.6, uT * 0.6)) * 0.35, k = smoothstep(0.30, 0.68, a), soft = smoothstep(0.0, 0.16, in_); vec3 c = mix(vec3(0.17, 0.19, 0.22), mix(vec3(0.62, 0.68, 0.74), mx, k), smoothstep(0.12, 0.5, k)); gl_FragColor = vec4(c, soft * mix(0.42, 0.86, k));
      #else
        // (NOTES 473) a crust of cinders, cell by cell, the fire showing in the cracks between them and brighter where it draws; a burning rim. It was
        // blotches on a square grid with a white line round them
        vec2 q = vW.xz * 0.0125; q += 0.7 * vec2(svn(vec3(q * 1.7, uT * 0.10)), svn(vec3(q * 1.7 + 9.0, uT * 0.12))); vec2 qi = floor(q), qf = q - qi; float f1 = 9.0, f2 = 9.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), h = fract(sin(vec2(dot(qi + g, vec2(127.1, 311.7)), dot(qi + g, vec2(269.5, 183.3)))) * 43758.5453); vec2 o = g + 0.5 + 0.36 * sin(uT * 0.5 + 6.2831 * h) - qf; float l = dot(o, o); if (l < f1) { f2 = f1; f1 = l; } else if (l < f2) f2 = l; }
        float e = sqrt(f2) - sqrt(f1), draw = svn(vec3(vW.xz * 0.008, uT * 0.8)), rim = smoothstep(0.24, 0.0, in_); e -= 0.10 * draw + 0.30 * rim * (0.6 + 0.6 * svn(vec3(d * 7.0, uT * 2.4)));
        vec3 c = mix(vec3(0.17, 0.085, 0.06), vec3(0.085, 0.045, 0.04), smoothstep(0.15, 0.5, e)); vec3 hot = pow(mx, vec3(1.9)); c = mix(c, hot * hot * 0.5, smoothstep(0.30, 0.07, e)); c = mix(c, hot * 0.95, smoothstep(0.12, 0.02, e)); c = mix(c, mix(hot, mx, 0.75) * 1.05, smoothstep(0.02, -0.10, e)); c = mix(c, mix(mx, vec3(1.0, 0.8, 0.35), 0.4) * 1.08, smoothstep(-0.12, -0.26, e)); gl_FragColor = vec4(c, mix(0.96, 0.86, in_));
      #endif
    }` });
  const M = new THREE.Mesh(DISC, m); M.rotation.x = -Math.PI / 2; M.position.y = 4; M.scale.set(r, r, 1); M.renderOrder = 2; M.userData.ownMat = true; M.userData.noShadow = true; return M;
}
// (NOTES 613) uO: how much of it there is where several lie one over the other (entities.js): six of them made a white floor
// where a blow is about to land: a field that fills from the middle, a bright front, a turning toothed rim. It is full when it falls.
export function markMesh(c, r, sh = null) {
  if (sh) return shapedMark(c, r, sh);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: U(c, { uK: { value: 0 }, uR: { value: r }, uO: { value: 1 } }), vertexShader: FLOOR, fragmentShader: N + /* glsl */`uniform float uK; uniform float uR; uniform float uO; varying vec2 vQ; varying vec3 vW;
    void main() { float r = length(vQ), px = 1.0 / uR, an = atan(vQ.y, vQ.x) / 6.28318; vec3 mx = uC / max(0.3, max(uC.r, max(uC.g, uC.b))); float n = svn(vec3(vW.xz * 0.03, uT * 1.2));
      float fill = smoothstep(uK + 2.0 * px, uK - 2.0 * px, r), front = smoothstep(16.0 * px, 0.0, abs(r - uK)); float rim = smoothstep(1.0 - 13.0 * px, 1.0 - 10.0 * px, r); float teeth = step(0.5, fract(an * floor(6.28318 * uR / 90.0) + uT * 0.5)) * step(1.0 - 34.0 * px, r) * step(r, 1.0 - 20.0 * px); float spoke = smoothstep(0.42, 0.5, abs(fract((r * uR - uT * 90.0) / 90.0) - 0.5)) * 0.16;
      float hot = smoothstep(0.75, 1.0, uK) * (0.5 + 0.5 * sin(uT * 40.0)); float a = (0.2 + spoke + fill * (0.24 + 0.14 * n)) * uO; vec3 col = mx * (0.75 + 0.35 * fill); float hard = max(rim, max(teeth, front * 0.9)); col = mix(col, mix(mx, vec3(1.0), 0.35 + 0.4 * hot) * 1.15, hard); a = max(a, hard * (0.5 + 0.5 * uO)); float deep = step(max(uC.g, uC.b) * 8.0, uC.r); a = max(a, deep * (0.44 + spoke + 0.30 * fill)); col = mix(col, vec3(0.62, 0.03, 0.04) * (0.72 + 0.5 * fill), deep * (1.0 - hard)); gl_FragColor = vec4(col, min(1.0, a + hot * 0.12)); }` });   /* a deep red one is for a floor that is gold (NOTES 507) */
  const M = new THREE.Mesh(DISC, m); M.rotation.x = -Math.PI / 2; M.position.y = 5; M.scale.set(r, r, 1); M.renderOrder = 2; M.userData.ownMat = true; M.userData.noShadow = true; return M;
}
// (NOTES 516) the same for a mark of another shape: a disc with a hole in it, a lane, a piece of a disc. It fills along itself, or round itself, the way the blow comes
const SHEET = (() => { const g = new THREE.PlaneGeometry(2, 2, 24, 8); g.userData.keep = true; return g; })();
function shapedMark(c, r, sh) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: U(c, { uK: { value: 0 }, uR: { value: r }, uS: { value: new THREE.Vector4(sh.kind, sh.kind === 1 ? sh.w : sh.r0, sh.half, sh.dir || 0) }, uO: { value: 1 } }), vertexShader: FLOOR, fragmentShader: N + /* glsl */`uniform float uK; uniform float uR; uniform float uO; uniform vec4 uS; varying vec2 vQ; varying vec3 vW;
    void main() { float d, f, w, al; if (uS.x > 0.5 && uS.x < 1.5) { vec2 p = vQ * vec2(uR, uS.y); d = min(uR - abs(p.x), uS.y - abs(p.y)); f = (p.x + uR) / (2.0 * uR); w = 2.0 * uR; al = abs(p.x) + 90.0; }
      else { float q = length(vQ) * uR, an = atan(vQ.y, vQ.x); d = uR - q; if (uS.y > 0.0) d = min(d, q - uS.y); f = (q - uS.y) / (uR - uS.y); w = uR - uS.y; al = q; if (uS.x > 1.5) { d = min(d, (uS.z - abs(an)) * q); if (abs(uS.w) > 0.5) { f = 0.5 + 0.5 * uS.w * an / uS.z; w = 2.0 * uS.z * q; } } }
      if (d < 0.0) discard; vec3 mx = uC / max(0.3, max(uC.r, max(uC.g, uC.b))); float n = svn(vec3(vW.xz * 0.03, uT * 1.2)), fill = step(f, uK), front = smoothstep(16.0, 0.0, abs(f - uK) * w), rim = smoothstep(13.0, 10.0, d), spoke = smoothstep(0.42, 0.5, abs(fract((al - uT * 90.0) / 90.0) - 0.5)) * 0.16;
      float hot = smoothstep(0.75, 1.0, uK) * (0.5 + 0.5 * sin(uT * 40.0)); float a = (0.2 + spoke + fill * (0.24 + 0.14 * n)) * uO; vec3 col = mx * (0.75 + 0.35 * fill); float hard = max(rim, front * 0.9); col = mix(col, mix(mx, vec3(1.0), 0.35 + 0.4 * hot) * 1.15, hard); a = max(a, hard * (0.5 + 0.5 * uO)); float deep = step(max(uC.g, uC.b) * 8.0, uC.r); a = max(a, deep * (0.44 + spoke + 0.30 * fill)); col = mix(col, vec3(0.62, 0.03, 0.04) * (0.72 + 0.5 * fill), deep * (1.0 - hard)); gl_FragColor = vec4(col, min(1.0, a + hot * 0.12)); }` });
  const M = new THREE.Mesh(sh.kind === 1 ? SHEET : DISC, m); M.rotation.set(-Math.PI / 2, 0, -sh.yaw); M.position.y = 5; M.scale.set(r, sh.kind === 1 ? sh.w : r, 1); M.renderOrder = 2; M.userData.ownMat = true; M.userData.noShadow = true; return M;
}
// the wall of a shockwave: hot at the foot, torn along the top
export function waveMat(c) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U(c, { uK: { value: 1 } }), vertexShader: /* glsl */`varying float vH; varying vec3 vW; void main() { vH = position.y + 0.5; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: N + /* glsl */`uniform float uK; varying float vH; varying vec3 vW; void main() { float n = svn(vec3(vW.x * 0.03, vW.y * 0.02 - uT * 3.0, vW.z * 0.03)), top = 0.45 + 0.55 * n; float a = smoothstep(top, top - 0.4, vH) * (0.35 + 0.65 * (1.0 - vH)); vec3 mx = uC / max(0.3, max(uC.r, max(uC.g, uC.b))); vec3 c = mix(mx * 1.1, vec3(1.25), smoothstep(0.2, 0.02, vH) * 0.75); gl_FragColor = vec4(c, min(1.0, a * 1.3) * uK); }` });
}
// the flash at a muzzle. star: seen down the barrel, uneven spikes round a white heart; flame: along the barrel, a tongue that tears
export function flashMat(kind) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uRnd: G.rnd, uT: { value: 0 }, uC: { value: new THREE.Vector3() }, tint: { value: new THREE.Vector4(1, 1, 1, 1) }, glow: { value: 0.8 } }, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: N + (kind === 'star' ? /* glsl */`uniform vec4 tint; varying vec2 vUv; void main() { vec2 p = vUv * 2.0 - 1.0; float r = length(p), an = atan(p.y, p.x); float s = 0.0; for (int i = 0; i < 2; i++) { float k = i == 0 ? 5.0 : 8.0; float q = an / 6.28318 * k + uT * (3.1 + float(i)); float id = mod(floor(q), k); float len = (i == 0 ? 0.62 : 0.42) + 0.38 * svn(vec3(id * 3.7 + 0.5, uT * 13.0, float(i) * 5.0)); float w = abs(fract(q) - 0.5) * 2.0; s = max(s, 1.0 - (r / len + w * w * (0.55 + 1.1 * r))); }
        s = max(s, 0.52 - r * 1.15); if (s < 0.02) discard; vec3 c = mix(tint.rgb * vec3(1.0, 0.5, 0.16), tint.rgb * vec3(1.15, 0.92, 0.5), smoothstep(0.04, 0.22, s)); c = mix(c, vec3(1.45, 1.4, 1.25), smoothstep(0.24, 0.5, s)); gl_FragColor = vec4(c, smoothstep(0.02, 0.07, s) * tint.a); }`
    : /* glsl */`uniform vec4 tint; varying vec2 vUv; void main() { float x = vUv.x, y = abs(vUv.y * 2.0 - 1.0); float n = svn(vec3(x * 5.0 - uT * 9.0, vUv.y * 5.0, uT * 7.0)), prof = 0.9 * pow(max(0.0, 1.0 - x), 0.6) * smoothstep(-0.05, 0.22, x) * (0.6 + 0.65 * n); float s = prof - y; if (s < 0.0) discard; vec3 c = mix(tint.rgb * vec3(1.0, 0.42, 0.1), tint.rgb * vec3(1.15, 0.85, 0.38), smoothstep(0.03, 0.22, s)); c = mix(c, vec3(1.4, 1.35, 1.2), smoothstep(0.28, 0.6, s + (0.3 - x) * 0.6)); gl_FragColor = vec4(c, smoothstep(0.0, 0.06, s) * tint.a); }`) });
}
{ const at = (m) => new THREE.Mesh(DISC, m), c = [1, 0.4, 0.1]; SORTS.push(() => [orbMesh(c, 10), poolMesh(c, 10), poolMesh(c, 10, true), poolMesh([1, 1, 1], 10), markMesh(c, 10), markMesh(c, 10, { kind: 1, w: 5, r0: 0, half: 0, yaw: 0 }), at(waveMat(c)), at(flashMat('star')), at(flashMat('flame'))]); }
