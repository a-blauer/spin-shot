// (NOTES 596) The nets the seafolk have hung across their streets, from the top of the sea to the bottom, so that nothing gets out: a curtain of knotted rope that bellies in the current. Let go at the foot, a house that floats up takes it along.
//   new SeaNet(rule, { y, w: half as wide, z0: its foot, top })   lift(h: how high the house has risen)   tick(dt)   up: true when the way is clear   off()
import * as THREE from 'three';
import { G as UNI } from './render.js';
export class SeaNet {
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = Math.random() * 9; this.h = 0; const H = o.top - o.z0, P = new THREE.PlaneGeometry(o.w * 2, H, 60, 26); P.translate(0, H / 2, 0); this.u = { t: { value: 0 }, h: { value: 0 }, H: { value: H }, top: { value: o.topY }, hit: { value: new THREE.Vector4(0, 0, 0, -9) }, fogColor: UNI.fogColor, fogParams: UNI.fogParams };
    const m = (this.mesh = new THREE.Mesh(P, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, extensions: { derivatives: true },
      vertexShader: `uniform float t; uniform float h; uniform float H; varying vec2 q; varying vec3 vP; varying float s; void main() { vec3 p = position; q = p.xy; float v = p.y / H, ph = p.x * 0.0016; float pull = max(0.0, h - abs(p.x) * 0.55), far = smoothstep(0.0, 1500.0, pull); p.x *= 1.0 - 0.42 * far * (1.0 - v);
          p.z += (170.0 * sin(3.1416 * v) + 70.0 * sin(ph * 3.0 + t * 0.55) * sin(3.1416 * v) + 34.0 * sin(ph * 7.0 - t * 0.8 + v * 5.0) * (0.25 + v)) * (1.0 - 0.6 * far) - far * 260.0 * (1.0 - v); p.y += pull; s = 0.82 + 0.18 * cos(ph * 3.0 + t * 0.55); vec4 w = modelMatrix * vec4(p, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform vec3 fogColor; uniform vec4 fogParams; uniform float top; uniform float t; varying vec2 q; varying vec3 vP; varying float s;
        void main() { if (vP.y > top) discard; const float C = 150.0; vec2 g = vec2(q.x + q.y, q.x - q.y) / (C * 1.41421); vec2 px = max(fwidth(g) * C, vec2(0.001)), d = (0.5 - abs(fract(g) - 0.5)) * C; float w = 3.6; vec2 l = smoothstep(w + px, w - px * 0.5, d) * min(vec2(1.0), (2.0 * w) / px * 0.75 + 0.02); l = mix(l, vec2(0.0), 0.0); float a = max(l.x, l.y), kn = smoothstep(11.0 + px.x, 11.0 - px.x, length(d)) * min(1.0, 14.0 / px.x);
          float foot = smoothstep(16.0, 11.0, q.y); a = max(max(a, kn), foot); if (a < 0.02) discard; vec3 c = mix(vec3(0.71, 0.63, 0.45), vec3(0.88, 0.80, 0.60), max(l.x * step(0.5, fract(q.x * 0.045 + q.y * 0.045)), kn * 0.7)) * s; c = mix(c, vec3(0.36, 0.48, 0.27), 0.55 * step(0.86, fract(sin(dot(floor(g), vec2(12.9, 78.2))) * 43758.5)));
          float dd = distance(cameraPosition, vP), f = clamp(1.0 - exp(-max(dd - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0); gl_FragColor = vec4(mix(c, fogColor, f * 0.9), a * (1.0 - 0.45 * f)); }` }))); m.position.copy(Ru.abs(0, o.y, o.z0)); m.renderOrder = 4; m.frustumCulled = false; m.userData.noShadow = true; Ru.root.add(m);
  }
  lift(h) { this.h = Math.max(this.h, h); }
  get up() { return this.h > 1500; }
  tick(dt) { this.t += dt; this.u.t.value = this.t; this.u.h.value = this.h; this.mesh.visible = this.h < 9500; }
  off() { this.R.root.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
