// (NOTES 368) Materials for the effects that hang about: a ball of something bright in flight, a patch of ground on fire or
// under bile, the mark where a blow is about to land, the wall of a shockwave, and the flash at a gun's muzzle. All are worked
// out in the shader from the shared block of random numbers (G.rnd) and one clock, so none needs a picture.
import * as THREE from 'three';
import { G } from './render.js';
export const FT = { value: 0 };
const N = /* glsl */`precision highp sampler3D; uniform sampler3D uRnd; uniform float uT; uniform vec3 uC;
  float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }`;
const U = (c, o = {}) => Object.assign({ uRnd: G.rnd, uTerr: G.terr, uTerrB: G.terrB, uTerrL: G.terrL, uT: FT, uC: { value: new THREE.Vector3(c[0], c[1], c[2]) } }, o);
// (NOTES 446) laid on ground with height: every corner of it moves with the ground under it
export const TERR = /* glsl */`uniform highp sampler2D uTerr; uniform vec4 uTerrB; uniform float uTerrL;   // (NOTES 457) uTerrL: the top of the water, where there is any
  float terrY(vec2 p) { vec2 g = (p - uTerrB.xy) / uTerrB.z, i = floor(g), f = g - i; ivec2 k = clamp(ivec2(i), ivec2(0), textureSize(uTerr, 0) - 2); float a = texelFetch(uTerr, k, 0).r, b = texelFetch(uTerr, k + ivec2(1, 0), 0).r, c = texelFetch(uTerr, k + ivec2(0, 1), 0).r, d = texelFetch(uTerr, k + ivec2(1, 1), 0).r; return max(uTerrL, f.x > f.y ? a + (b - a) * f.x + (d - b) * f.y : a + (d - c) * f.x + (c - a) * f.y); }
  float lay(vec2 p) { return uTerrB.w > 0.5 ? terrY(p) - terrY((modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz) : 0.0; }`;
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
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, defines: goo ? { GOO: 1 } : {}, uniforms: U(c, { uK: { value: 1 } }), vertexShader: FLOOR, fragmentShader: N + /* glsl */`uniform float uK; varying vec2 vQ; varying vec3 vW;
    void main() { float r = length(vQ); vec2 d = vQ / max(r, 1e-3); float edge = (0.84 + 0.2 * svn(vec3(d * 2.6, uT * 0.25)) - 0.06 * svn(vec3(d * 9.0, uT * 0.9))) * uK; if (r > edge) discard; float in_ = 1.0 - r / edge; vec3 p = vec3(vW.xz * 0.018, uT * 0.35), mx = uC / max(0.25, max(uC.r, max(uC.g, uC.b)));
      #ifdef GOO
        float a = svn(p * 1.3), b = svn(vec3(vW.xz * 0.055, uT * 0.8)); float bub = smoothstep(0.72, 0.8, b) - smoothstep(0.84, 0.9, b); vec3 c = mx * (0.32 + 0.4 * a); c = mix(c, mx * 1.15, bub); c += vec3(0.8, 0.9, 0.7) * smoothstep(0.86, 0.93, svn(vec3(vW.xz * 0.03, uT * 0.25 + 4.0))) * 0.5; c = mix(mx * 1.1, c, smoothstep(0.0, 0.07, in_)); gl_FragColor = vec4(c, 0.92);
      #else
        float a = abs(svn(p * 1.5) * 2.0 - 1.0), b = abs(svn(p * 3.6 + 7.0) * 2.0 - 1.0), t = 1.0 - (a * 0.62 + b * 0.38); t = t * 0.85 + 0.5 * smoothstep(0.16, 0.0, in_) + 0.12 * sin(uT * 9.0 + a * 12.0);   // cracks alight, and a burning rim
        vec3 c = mix(vec3(0.09, 0.06, 0.05), mx * mx * mx * 0.7, smoothstep(0.45, 0.62, t)); c = mix(c, mx * 1.2, smoothstep(0.62, 0.78, t)); c = mix(c, mix(mx, vec3(1.0, 0.95, 0.75), 0.75) * 1.4, smoothstep(0.82, 0.98, t)); gl_FragColor = vec4(c, mix(1.0, 0.8, in_));
      #endif
    }` });
  const M = new THREE.Mesh(DISC, m); M.rotation.x = -Math.PI / 2; M.position.y = 4; M.scale.set(r, r, 1); M.renderOrder = 2; M.userData.ownMat = true; M.userData.noShadow = true; return M;
}
// where a blow is about to land: a field that fills from the middle, a bright front, a turning toothed rim. It is full when it falls.
export function markMesh(c, r) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: U(c, { uK: { value: 0 }, uR: { value: r } }), vertexShader: FLOOR, fragmentShader: N + /* glsl */`uniform float uK; uniform float uR; varying vec2 vQ; varying vec3 vW;
    void main() { float r = length(vQ), px = 1.0 / uR, an = atan(vQ.y, vQ.x) / 6.28318; vec3 mx = uC / max(0.3, max(uC.r, max(uC.g, uC.b))); float n = svn(vec3(vW.xz * 0.03, uT * 1.2));
      float fill = smoothstep(uK + 2.0 * px, uK - 2.0 * px, r), front = smoothstep(16.0 * px, 0.0, abs(r - uK)); float rim = smoothstep(1.0 - 13.0 * px, 1.0 - 10.0 * px, r); float teeth = step(0.5, fract(an * floor(6.28318 * uR / 90.0) + uT * 0.5)) * step(1.0 - 34.0 * px, r) * step(r, 1.0 - 20.0 * px); float spoke = smoothstep(0.42, 0.5, abs(fract((r * uR - uT * 90.0) / 90.0) - 0.5)) * 0.16;
      float hot = smoothstep(0.75, 1.0, uK) * (0.5 + 0.5 * sin(uT * 40.0)); float a = 0.2 + spoke + fill * (0.24 + 0.14 * n); vec3 col = mx * (0.75 + 0.35 * fill); float hard = max(rim, max(teeth, front * 0.9)); col = mix(col, mix(mx, vec3(1.0), 0.35 + 0.4 * hot) * 1.15, hard); a = max(a, hard); gl_FragColor = vec4(col, min(1.0, a + hot * 0.12)); }` });
  const M = new THREE.Mesh(DISC, m); M.rotation.x = -Math.PI / 2; M.position.y = 5; M.scale.set(r, r, 1); M.renderOrder = 2; M.userData.ownMat = true; M.userData.noShadow = true; return M;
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
