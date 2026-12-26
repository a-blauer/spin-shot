// (NOTES 499) What a blast out of the hand looks like: a curved front of air that races out over the ground, torn along its top, with the dust
// it drags along lying in streaks behind it. The hold-Q abilities used to throw a row of coloured puffs across the whole screen (they came out
// as a belt of fireballs), and a glow so big that the ground cut it off in a straight line.
//   wall   the front: stands up from the ground, bright at its lip, thin inside, so what is behind it can be seen
//   fan    the ground it has been over
// Both are flat nets bent in the shader (angle, height or distance) and laid on the ground that is there. Up to six at once, taken in turn.
import * as THREE from 'three';
import { G } from './render.js';
import { FT, TERR, TU } from './fxmat.js';

const N = /* glsl */`precision highp sampler3D; uniform sampler3D uRnd; uniform float uT;
  float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }`;
const net = (nx, ny) => { const g = new THREE.PlaneGeometry(1, 1, nx, ny); g.translate(0, 0.5, 0); g.userData.keep = true; return g; };
const WALL = net(64, 8), FAN = net(64, 7);
const VS = (fan) => N.replace('precision highp sampler3D;', '') + TERR + /* glsl */`uniform float uR, uH, uArc, uYaw, uFold, uSeed; varying vec2 vU; varying float vA;
  void main() { float v = position.y; vU = vec2(position.x * 2.0, v); vA = position.x * uArc; float a = uYaw + vA;
    ${fan ? 'float r = uR * mix(0.12, 1.0, v), y = 4.0;' : 'float r = uR * (1.0 - 0.13 * v * v) * (1.0 + (svn(vec3(vA * 5.0 + uSeed, v * 1.7, uT * 2.4)) - 0.5) * 0.09 + uFold * sin(vA * 13.0 + uT * 30.0) * 0.03), y = v * uH - 6.0;'}
    vec4 w = modelMatrix * vec4(sin(a) * r, y, cos(a) * r, 1.0); w.y += lay(w.xz); gl_Position = projectionMatrix * viewMatrix * w; }`;
const HEAD = N + /* glsl */`uniform vec3 uC; uniform float uK, uSeed, uAll, uFold; varying vec2 vU; varying float vA; vec3 mx() { return uC / max(0.25, max(uC.r, max(uC.g, uC.b))); }`;
const FW = HEAD + /* glsl */`
  void main() { float v = vU.y, side = mix(smoothstep(1.0, 0.6, abs(vU.x)), 1.0, uAll);
    float n = 0.62 * svn(vec3(vA * 6.5 + uSeed, v * 1.1 - uT * 4.2, uSeed)) + 0.38 * svn(vec3(vA * 17.0 - uSeed, v * 2.4 - uT * 8.0, uSeed + 4.0));
    float e = (0.22 + 0.92 * n) * (0.3 + 0.7 * side) - v; if (e < 0.0 || side < 0.02) discard;
    float rim = smoothstep(0.115, 0.075, e), foot = smoothstep(0.2, 0.12, v + 0.1 * n), ln = v * 5.0 + n * 1.6 - uT * 5.0 + uFold * vA * 2.0, line = smoothstep(0.17, 0.11, abs(fract(ln) - 0.5)) * smoothstep(0.04, 0.12, e);
    vec3 m = mx(), c = mix(mix(m * m, m, 0.55), mix(m, vec3(1.0), 0.72), clamp(rim * 0.55 + foot + line * 0.8, 0.0, 1.0));
    float a = (0.26 + 0.42 * rim + 0.5 * foot + 0.3 * line) * side * pow(1.0 - uK, 0.75) * smoothstep(0.0, 0.07, uK); gl_FragColor = vec4(c * a * 1.12, a * 0.78); }`;
const FF = HEAD + /* glsl */`
  void main() { float v = vU.y, side = mix(smoothstep(1.0, 0.66, abs(vU.x)), 1.0, uAll);
    float s = 0.6 * svn(vec3(vA * 15.0 + uSeed, v * 1.5 - uT * 2.6, uSeed + 2.0)) + 0.4 * svn(vec3(vA * 37.0, v * 2.4 - uT * 4.0, uSeed + 7.0)), st = smoothstep(0.52, 0.58, s) * v * v, fr = smoothstep(0.9, 0.96, v - 0.06 * s) * 0.9, rp = uFold * smoothstep(0.2, 0.12, abs(fract(v * 5.0 - uT * 3.0 + s * 0.5) - 0.5)) * v * 0.6;
    float a = clamp(st * 0.5 + fr + rp, 0.0, 1.0) * side * pow(1.0 - uK, 1.1); if (a < 0.01) discard; vec3 m = mx(); gl_FragColor = vec4(mix(m, vec3(1.0), 0.45 + 0.3 * fr) * a, a * 0.7); }`;

// a ring of light that flies the way it faces and opens out as it goes: a thin torn line, threads drawn in toward the middle, broken arcs inside it
const FR = HEAD.replace('varying vec2 vU; varying float vA;', 'varying vec2 vQ;') + /* glsl */`
  void main() { float r = length(vQ), a = atan(vQ.y, vQ.x) + (1.0 - r) * 2.4 * uFold; vec2 d = vec2(cos(a), sin(a)); float n = svn(vec3(d * 2.6 + uSeed, uT * 2.0)), R = 0.86 + (n - 0.5) * 0.07;
    float ln = smoothstep(0.05, 0.012, abs(r - R)), th = smoothstep(0.55, 0.64, svn(vec3(d * 9.0 + uSeed, r * 2.2 + uT * 3.4))) * smoothstep(0.42, 0.86, r) * step(r, R) * 0.55, ar = smoothstep(0.03, 0.008, abs(r - 0.68)) * smoothstep(0.5, 0.56, svn(vec3(d * 1.7 - uSeed, uT * 1.3 + 9.0))) * 0.8, ha = smoothstep(0.24, 0.0, abs(r - R)) * 0.2;
    float v = clamp(ln + th + ar, 0.0, 1.0), k = pow(1.0 - uK, 0.8) * smoothstep(0.0, 0.1, uK); vec3 m = mx(); gl_FragColor = vec4((mix(m, vec3(1.0), ln * 0.6) * v + m * ha) * k * 1.1, (v * 0.7 + ha * 0.3) * k); }`;
const RING = (() => { const g = new THREE.PlaneGeometry(2, 2); g.userData.keep = true; return g; })(), FACE = new THREE.Vector3(0, 0, 1);

export class Waves {
  constructor(scene) {
    const mk = (geo, fan) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: fan, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uRnd: G.rnd, uT: FT, ...TU, uC: { value: new THREE.Vector3(1, 1, 1) }, uK: { value: 0 }, uR: { value: 1 }, uH: { value: 1 }, uArc: { value: 1 }, uYaw: { value: 0 }, uAll: { value: 0 }, uFold: { value: 0 }, uSeed: { value: 0 } }, vertexShader: VS(fan), fragmentShader: fan ? FF : FW });
      const M = new THREE.Mesh(geo, m); M.frustumCulled = false; M.visible = false; M.renderOrder = fan ? 2 : 5; M.userData.noShadow = true; scene.add(M); return M; };
    this.L = [0, 1, 2, 3, 4, 5].map(() => ({ w: mk(WALL, false), f: mk(FAN, true), t: 9, T: 1 })); this.i = 0;
    this.R = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uRnd: G.rnd, uT: FT, uC: { value: new THREE.Vector3(1, 1, 1) }, uK: { value: 0 }, uAll: { value: 1 }, uFold: { value: 0 }, uSeed: { value: 0 } }, vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FR });
      const M = new THREE.Mesh(RING, m); M.frustumCulled = false; M.visible = false; M.renderOrder = 6; M.userData.noShadow = true; scene.add(M); return { M, t: 9, T: 1 }; }); this.j = 0;
  }
  // p: where it starts; d: the way it goes; r0 to r1 across, over `dist`
  ring(p, d, r0, r1, dist, life, delay, c, fold = 1) { const q = this.R[this.j = (this.j + 1) % this.R.length], u = q.M.material.uniforms; Object.assign(q, { t: -delay, T: life, p: p.clone(), d: d.clone(), r0, r1, dist, sp: Math.random() < 0.5 ? 1 : -1 }); q.M.quaternion.setFromUnitVectors(FACE, d); q.M.visible = false; u.uC.value.set(c[0], c[1], c[2]); u.uFold.value = fold; u.uSeed.value = Math.random() * 30; }
  // at: on the ground; yaw as the game has it (sin, cos); reach; arc in degrees; o: { life, h (how high it stands), delay, fold, from }
  add(at, yaw, reach, arc, c, o = {}) {
    const q = this.L[this.i = (this.i + 1) % this.L.length]; q.t = -(o.delay || 0); q.T = o.life || 0.42; q.reach = reach; q.h = o.h || 170; q.from = o.from ?? 60;
    for (const M of [q.w, q.f]) { const u = M.material.uniforms; M.position.copy(at); M.visible = false; u.uC.value.set(c[0], c[1], c[2]); u.uArc.value = Math.min(360, arc) * Math.PI / 180; u.uYaw.value = yaw; u.uAll.value = arc >= 360 ? 1 : 0; u.uFold.value = o.fold || 0; u.uSeed.value = Math.random() * 30; }
  }
  update(dt) {
    for (const q of this.R) { if (q.t > q.T) { q.M.visible = false; continue; } q.t += dt; const k = q.t / q.T; q.M.visible = k > 0 && k < 1; if (!q.M.visible) continue; const e = 1 - Math.pow(1 - k, 1.7); q.M.position.copy(q.p).addScaledVector(q.d, q.dist * e); q.M.scale.setScalar(q.r0 + (q.r1 - q.r0) * e); q.M.rotateZ(q.sp * dt * 2.4); q.M.material.uniforms.uK.value = k; }
    for (const q of this.L) { if (q.t > q.T) { if (q.w.visible) q.w.visible = q.f.visible = false; continue; } q.t += dt; const k = Math.min(1, q.t / q.T), on = q.t > 0 && k < 1; q.w.visible = q.f.visible = on; if (!on) continue;
      const r = q.from + (q.reach - q.from) * (1 - Math.pow(1 - k, 2.2)), h = q.h * (0.45 + 0.55 * Math.min(1, k * 3)); for (const M of [q.w, q.f]) { const u = M.material.uniforms; u.uK.value = k; u.uR.value = r; u.uH.value = h; } }
  }
}
