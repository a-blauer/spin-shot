// (NOTES 551) High Noon: everyone it has picked wears a clock face, whose hand comes up to twelve; then the shots fall. One picture for all of them, seen through whatever stands before it.
import * as THREE from 'three';
import { SORTS } from './sorts.js';
const MAX = 24;
const VS = `attribute vec4 iC; attribute vec4 iP; varying vec2 v; varying vec4 p; void main() { p = iP; float q = 1.0 - iP.x, a = q * q * 2.6, s = iC.w * (1.0 + 2.4 * q * q); vec2 o = position.xy; v = o * 1.12; o = vec2(o.x * cos(a) - o.y * sin(a), o.x * sin(a) + o.y * cos(a)); vec4 c = viewMatrix * vec4(iC.xyz, 1.0); c.xy += o * s; gl_Position = projectionMatrix * c; }`;
const FS = `varying vec2 v; varying vec4 p;
  float seg2(vec2 q, vec2 a, vec2 b) { vec2 d = b - a; return length(q - a - d * clamp(dot(q - a, d) / dot(d, d), 0.0, 1.0)); }
  void main() {
    float r = length(v), w = fwidth(r) * 1.2, A = atan(v.x, v.y); if (A < 0.0) A += 6.28318; if (r > 1.1) discard;
    float ring = 1.0 - smoothstep(0.055, 0.055 + w, abs(r - 0.92)), rim = 1.0 - smoothstep(0.105, 0.105 + w, abs(r - 0.92));
    float k = floor(A / 0.523599 + 0.5), da = abs(A - k * 0.523599) * r, big = step(mod(k + 0.01, 3.0), 0.5), th = 0.030 + 0.016 * big, tick = (1.0 - smoothstep(th, th + w, da)) * step(0.60 - 0.09 * big, r) * step(r, 0.80), trim = (1.0 - smoothstep(th + 0.035, th + 0.035 + w, da)) * step(0.565 - 0.09 * big, r) * step(r, 0.835);
    float on = step(mod(k, 12.0) + 0.0001, p.y * 12.0 + 0.02); if (p.y > 0.985) on = 1.0;
    float h = p.y * 6.28318; vec2 H = vec2(sin(h), cos(h)); float hand = 1.0 - smoothstep(0.035, 0.035 + w, seg2(v, -H * 0.10, H * 0.54)), hd = 1.0 - smoothstep(0.075, 0.075 + w, seg2(v, -H * 0.10, H * 0.54)), up = 1.0 - smoothstep(0.045, 0.045 + w, seg2(v, vec2(0.0), vec2(0.0, 0.34))), hub = 1.0 - smoothstep(0.085, 0.085 + w, r);
    vec3 gold = vec3(1.0, 0.80, 0.30), pale = vec3(1.0, 0.95, 0.72), ink = vec3(0.16, 0.08, 0.02); float dark = max(max(rim, trim), hd), lit = max(max(ring, tick * mix(0.28, 1.0, on)), max(max(hand, up), hub));
    vec3 c = mix(ink, gold, lit); c = mix(c, pale, max(hand, hub) * 0.8); float a = max(max(dark * 0.9, lit), 0.20 * step(r, 0.92)); c = mix(c, vec3(1.0, 0.97, 0.86), p.z); a = max(a, p.z * (1.0 - smoothstep(0.55, 1.05, r)) * 0.8);
    a *= p.w; if (a < 0.01) discard; gl_FragColor = vec4(c, a); }`;
const make = () => {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const C = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), P = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); C.setUsage(THREE.DynamicDrawUsage); P.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iC', C); g.setAttribute('iP', P); g.instanceCount = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 60; m.visible = false; m.userData.noShadow = m.userData.keep = true; return m;
};
export class NoonMarks {
  constructor(scene) { this.m = make(); this.n = 0; scene.add(this.m); }
  begin() { this.n = 0; }
  // at: the middle of it; s: how wide; lock 0..1: it snaps on; hand 0..1: how far the hand has come; hit 0..1: white, at the shot; a: how solid
  put(at, s, lock, hand, hit = 0, a = 1) { if (this.n >= MAX) return; const g = this.m.geometry; g.attributes.iC.setXYZW(this.n, at.x, at.y, at.z, s); g.attributes.iP.setXYZW(this.n, lock, hand, hit, a); this.n++; }
  end() { const g = this.m.geometry; g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) g.attributes.iC.needsUpdate = g.attributes.iP.needsUpdate = true; }
  hide() { this.n = 0; this.end(); }
}
SORTS.push(() => { const m = make(); m.geometry.instanceCount = 1; return [m]; });
