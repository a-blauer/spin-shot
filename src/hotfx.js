// (NOTES 475) Iron that runs, and fire that stands in a sheet. Both are worked out in the shader and drawn in a few flat tones, like everything else here.
//   iron   white when it comes, then yellow, orange, red, and dark; a skin on it that breaks up and goes along with it. Run down a channel in slugs
//          (channel), or let into a shape in the sand (mould), which it fills from its gate
//   fire   a sheet of it w wide: hot at the foot, torn along the top
import * as THREE from 'three';
import { G } from './render.js';
import { FT } from './fxmat.js';

const N = /* glsl */`precision highp sampler3D; uniform sampler3D uRnd; uniform float uT; varying vec3 vW;
  float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }`;
// how hot (1 white, 0 cold) to a colour, in steps with soft joins
const RAMP = /* glsl */`vec3 iron(float h, float n) { float q = h + (n - 0.5) * (0.12 + 0.5 * h * (1.4 - h)); vec3 c = mix(vec3(0.17, 0.18, 0.205), vec3(0.235, 0.245, 0.27), smoothstep(0.35, 0.7, n)); c = mix(c, vec3(0.30, 0.075, 0.05), smoothstep(0.10, 0.17, q)); c = mix(c, vec3(0.68, 0.14, 0.045), smoothstep(0.26, 0.32, q)); c = mix(c, vec3(0.95, 0.31, 0.06), smoothstep(0.44, 0.50, q)); c = mix(c, vec3(1.0, 0.56, 0.12), smoothstep(0.62, 0.67, q)); c = mix(c, vec3(1.0, 0.80, 0.32), smoothstep(0.80, 0.85, q)); return mix(c, vec3(1.0, 0.95, 0.72), smoothstep(0.98, 1.04, q)); }
  float skin(vec2 p, vec2 flow) { vec2 q = p * 0.0058 - flow * uT; q += 0.55 * vec2(svn(vec3(q * 1.5, uT * 0.11)), svn(vec3(q * 1.5 + 7.0, uT * 0.13))); return 0.62 * svn(vec3(q * 1.7, uT * 0.12)) + 0.38 * svn(vec3(q * 4.6 + 3.0, uT * 0.22)); }`;
const VS = /* glsl */`varying vec3 vW; varying vec2 vQ; void main() { vQ = position.xy; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const base = (o) => ({ uRnd: G.rnd, uT: FT, ...o });

// ---- a shape in the sand. kind 0 a wheel (n spokes), 1 a gear (n teeth). Is (x, y), in shares of its radius, iron?
export function inMould(kind, n, x, y, pad = 0) { const r = Math.hypot(x, y); if (r > 1 + pad) return false; const s = Math.PI * 2 / n, a = Math.atan2(y, x); if (kind === 0) { if (r > 0.79 - pad || r < 0.245 + pad) return true; const q = ((a + s / 2) % s + s) % s - s / 2; return Math.abs(q) * r < 0.062 + pad; } if (r < 0.13 - pad) return false; return r < 0.86 + pad || ((a / s) % 1 + 1) % 1 < 0.56; }
const QUAD = (() => { const g = new THREE.PlaneGeometry(2.16, 2.16); g.computeBoundingSphere(); return g; })();
export function mould(kind, n, r, gate) {
  const m = new THREE.ShaderMaterial({ transparent: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: base({ uHot: { value: 1 }, uFill: { value: 0 }, uGate: { value: new THREE.Vector2(gate[0], gate[1]) }, uN: { value: n } }), defines: { KIND: kind }, vertexShader: VS,
    fragmentShader: N + RAMP + /* glsl */`uniform float uHot, uFill, uN; uniform vec2 uGate; varying vec2 vQ;
      void main() { vec2 p = vQ; float r = length(p), a = atan(p.y, p.x), s = 6.2831853 / uN, e;
      #if KIND == 0
        float q = mod(a + s * 0.5, s) - s * 0.5, sp = 0.062 - abs(q) * r; e = max(min(1.0 - r, r - 0.79), max(0.245 - r, r > 0.2 && r < 0.9 ? sp : -1.0));
      #else
        float t = fract(a / s); e = min(max(0.86 - r, min(1.0 - r, (0.28 - abs(t - 0.28)) * s * r)), r - 0.13);
      #endif
        if (e < 0.0) discard; float d = length(p - uGate) * 0.5, nn = svn(vec3(vW.xz * 0.02, 1.0)); if (d > uFill * 1.08 + (nn - 0.5) * 0.10) discard; float n = skin(vW.xz, vec2(0.0));
        float h = uHot * (0.86 + 0.2 * smoothstep(0.0, 0.07, e)) + 0.12 * smoothstep(0.16, 0.0, uFill * 1.08 - d) * step(uFill, 0.98); vec3 c = iron(h, n); c = mix(c, c * 1.5 + 0.03, smoothstep(0.028, 0.012, e) * smoothstep(0.3, 0.1, uHot)); gl_FragColor = vec4(c, 1.0); }` });
  const M = new THREE.Mesh(QUAD, m); M.rotation.x = -Math.PI / 2; M.scale.set(r, r, 1); M.renderOrder = 1; M.userData.noShadow = true; return M;
}
// ---- a channel: pts [x, y, z, w] in the level's frame (z up). Up to three slugs of iron in it at once: uSl[i] = (tail, head), along it. river: always full, uHot
export function channel(pts, river = false) {
  const pos = [], aS = [], aE = [], idx = [], K = 6; let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; for (let j = 0; j <= K; j++) { const e = j / K * 2 - 1; pos.push(p[0] - uy * e * p[3], p[2], p[1] + ux * e * p[3]); aS.push(s); aE.push(e); } } for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, c = a + K + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1)); g.setAttribute('aE', new THREE.Float32BufferAttribute(aE, 1)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, defines: river ? { RIVER: 1 } : {}, uniforms: base({ uSl: { value: [0, 1, 2].map(() => new THREE.Vector2(-1, -1)) }, uHot: { value: 1 }, uEnd: { value: 0 } }), vertexShader: /* glsl */`attribute float aS; attribute float aE; varying float vS; varying float vE; varying vec3 vW; void main() { vS = aS; vE = aE; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: N + RAMP + /* glsl */`uniform vec2 uSl[3]; uniform float uHot, uEnd; varying float vS; varying float vE;
      void main() { float e = abs(vE), w = svn(vec3(vS * 0.013, vE * 2.0, 4.0));
      #ifdef RIVER
        float edge = 0.86 + 0.14 * svn(vec3(vS * 0.006, vE > 0.0 ? 3.0 : 9.0, uT * 0.12)); if (e > edge) discard; vec2 q = vec2(vS * 0.0042 - uT * 0.34 * smoothstep(0.2, 0.9, uHot), vE * 2.1); q += 0.5 * vec2(svn(vec3(q * 1.4, uT * 0.12)), svn(vec3(q * 1.4 + 5.0, uT * 0.1))); float n = 0.6 * svn(vec3(q * 1.8, uT * 0.1)) + 0.4 * svn(vec3(q * 5.0, uT * 0.2)); float h = uHot * (1.04 - 0.42 * smoothstep(0.55, 1.0, e / edge)) + 0.05; vec3 c = iron(h, n); float cr = smoothstep(0.035, 0.0, abs(n - 0.5)) * smoothstep(0.55, 0.15, uHot) * uEnd; gl_FragColor = vec4(mix(c, vec3(0.86, 0.22, 0.05), cr * 0.8), 1.0);
      #else
        float h = 0.0, k = 0.0; for (int i = 0; i < 3; i++) { vec2 S = uSl[i]; if (S.y <= 0.0) continue; float hd = S.y - 90.0 * e * e - 60.0 * w; if (vS > hd) continue; if (vS > S.x) { h = max(h, 1.06 - 0.3 * e * e); k = 1.0; } else { float t = (S.x - vS) / 2600.0; if (t < 1.0 && e < 1.0 - 0.5 * t) { h = max(h, 0.62 * (1.0 - t)); k = 1.0; } } }
        if (k < 0.5 || h < 0.1) discard; float n = 0.6 * svn(vec3(vS * 0.010 - uT * 2.6, vE * 1.6, uT * 0.3)) + 0.4 * svn(vec3(vS * 0.027 - uT * 5.0, vE * 3.0, uT * 0.5)); gl_FragColor = vec4(iron(h, n), 1.0);
      #endif
      }` });
  const M = new THREE.Mesh(g, m); M.renderOrder = 1; M.userData.noShadow = true; M.userData.L = s; M.frustumCulled = false; return M;
}
// ---- a sheet of fire along x, its foot at 0: w wide, h high; arch: its top follows a round arch (half as wide as it is). seed: so that no two are alike
export function fire(w, h, o = {}) {
  const nx = Math.max(6, Math.round(w / 160)), g = new THREE.PlaneGeometry(1, 1, nx, 6); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5, top = o.arch ? Math.max(0.12, o.arch[0] / h + (1 - o.arch[0] / h) * Math.sqrt(Math.max(0, 1 - u * u))) : 1; p.setXYZ(i, u * w / 2, v * h * top, 0); } g.computeBoundingSphere(); }
  const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: base({ uK: { value: 1 }, uSeed: { value: o.seed || 0 }, uBlow: { value: 0 }, uH: { value: h } }), vertexShader: /* glsl */`varying vec2 vU; varying vec3 vW; varying float vX; uniform float uBlow, uH; void main() { vU = uv; vX = position.x; vec3 p = position; p.z += uBlow * uv.y * uv.y; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: N + /* glsl */`uniform float uK, uSeed, uH; varying vec2 vU; varying float vX;
      void main() { float x = vX * 0.0052, y = vU.y * uH * 0.0021, t = uT * 1.25; float n = 0.62 * svn(vec3(x * 1.7 + uSeed * 3.1, y * 2.2 - t * 2.1, uSeed + t * 0.35)) + 0.38 * svn(vec3(x * 4.3 - uSeed, y * 4.4 - t * 4.0, uSeed + 5.0 + t * 0.7)); float side = smoothstep(0.0, 0.07, min(vU.x, 1.0 - vU.x)); float f = n * 1.08 + (1.0 - vU.y / max(0.05, uK)) * 0.86 - 0.86 - (1.0 - side) * 0.5; if (f < 0.0) discard;
        vec3 c = mix(vec3(0.80, 0.20, 0.05), vec3(1.0, 0.44, 0.09), smoothstep(0.07, 0.11, f)); c = mix(c, vec3(1.0, 0.70, 0.20), smoothstep(0.24, 0.28, f)); c = mix(c, vec3(1.0, 0.90, 0.52), smoothstep(0.44, 0.49, f)); gl_FragColor = vec4(c, smoothstep(0.0, 0.025, f) * 0.97); }` });
  const M = new THREE.Mesh(g, m); M.renderOrder = 4; M.userData.noShadow = true; return M;
}
// ---- paint, thrown down: a splash with a torn edge that is wet and shines, and goes dull and shrinks as it dries. uK 0 to 1 how far out it has got, uDry 0 to 1
const SPL = (() => { const g = new THREE.PlaneGeometry(2.5, 2.5); g.computeBoundingSphere(); return g; })();
export function splash() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: base({ uC: { value: new THREE.Color() }, uK: { value: 0 }, uDry: { value: 0 }, uSeed: { value: 0 } }), vertexShader: VS,
    fragmentShader: N + /* glsl */`uniform vec3 uC; uniform float uK, uDry, uSeed; varying vec2 vQ;
      void main() { float r = length(vQ), a = atan(vQ.y, vQ.x); vec2 d = vQ / max(r, 1e-3); float lobe = 0.70 + 0.20 * svn(vec3(d * 2.3, uSeed)) + 0.24 * pow(svn(vec3(d * 5.6, uSeed + 4.0)), 2.0); float e = lobe * uK - r;
        vec2 q = vQ * 4.6 + uSeed, qi = floor(q); float dot_ = -1.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = qi + vec2(float(i), float(j)), h = fract(sin(vec2(dot(g, vec2(127.1, 311.7)), dot(g, vec2(269.5, 183.3)))) * 43758.5453); vec2 o = q - (g + 0.5 + 0.6 * (h - 0.5)); float R = 0.10 + 0.24 * h.x * h.x; if (length((g + 0.5) - uSeed) / 4.6 < 1.18 * uK) dot_ = max(dot_, R - length(o)); }
        e = max(e, dot_ * 0.22); if (e < 0.0) discard; float n = svn(vec3(vW.xz * 0.011, uSeed)); vec3 c = uC * (0.93 + 0.12 * n); c = mix(c * 0.66, c, smoothstep(0.0, 0.035, e)); float wet = 1.0 - uDry; vec2 w = vW.xz * 0.0075; float s = svn(vec3(w * vec2(1.0, 2.6), uSeed + 9.0)); c = mix(c, mix(uC, vec3(1.0), 0.72), smoothstep(0.66, 0.70, s) * smoothstep(0.05, 0.1, e) * wet); float gone = smoothstep(0.0, 0.25, uDry * 1.3 - svn(vec3(vW.xz * 0.02, uSeed + 2.0)) - (1.0 - uDry) * 0.4); gl_FragColor = vec4(mix(c, c * 0.8, uDry), 0.97 * (1.0 - gone)); }` });
  const M = new THREE.Mesh(SPL, m); M.rotation.x = -Math.PI / 2; M.renderOrder = 1.5; M.userData.noShadow = true; M.visible = false; return M;
}
// ---- wind: streaks going along x in an upright sheet, w by h. uK how hard it blows
export function gust(w, h, seed = 0) {
  const g = new THREE.PlaneGeometry(w, h, 1, 1); g.computeBoundingSphere(); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: base({ uK: { value: 0 }, uSeed: { value: seed }, uW: { value: w } }), vertexShader: /* glsl */`varying vec2 vU; varying vec3 vW; void main() { vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: N + /* glsl */`uniform float uK, uSeed, uW; varying vec2 vU; void main() { float x = vU.x * uW * 0.0011 - uT * 3.4, y = vU.y * 9.0; y += 0.35 * sin(vU.x * 7.0 + uSeed * 2.0 + uT * 1.3); float l = floor(y), f = fract(y) - 0.5, h = fract(sin(l * 91.7 + uSeed * 13.1) * 43758.5), n = svn(vec3(x * (0.8 + 0.7 * h) + h * 40.0, l * 0.7, uSeed)); float s = smoothstep(0.60, 0.72, n) * smoothstep(0.12, 0.03, abs(f) / (0.4 + n)); float a = s * uK * smoothstep(0.0, 0.08, vU.x) * smoothstep(1.0, 0.86, vU.x); if (a < 0.02) discard; gl_FragColor = vec4(mix(vec3(0.86, 0.9, 0.96), vec3(1.0, 0.72, 0.4), smoothstep(0.7, 1.0, vU.x)), a * 0.46); }` });
  const M = new THREE.Mesh(g, m); M.renderOrder = 5; M.userData.noShadow = true; M.visible = false; return M;
}
// ---- iron falling: a rod of it, 1 high and 1 across, the foot at 0; uv.y goes with its real length (uL)
export function rod() {
  const g = new THREE.CylinderGeometry(0.5, 0.42, 1, 12, 6, true); g.translate(0, 0.5, 0); const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: base({ uL: { value: 1 } }), vertexShader: /* glsl */`varying vec2 vQ; varying vec3 vW; uniform float uL, uT; void main() { vQ = vec2(uv.x, position.y * uL); vec3 p = position; p.xz *= 1.0 + 0.16 * sin(p.y * uL * 0.02 + uT * 30.0); vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`.replace('varying vec3 vW; uniform', 'varying vec3 vW; uniform'),
    fragmentShader: N + RAMP + /* glsl */`varying vec2 vQ; void main() { float n = 0.6 * svn(vec3(vQ.x * 6.0, vQ.y * 0.008 + uT * 5.0, 1.0)) + 0.4 * svn(vec3(vQ.x * 13.0, vQ.y * 0.02 + uT * 9.0, 4.0)); gl_FragColor = vec4(iron(1.02, n), 1.0); }` });
  const M = new THREE.Mesh(g, m); M.userData.noShadow = true; M.visible = false; return M;
}
