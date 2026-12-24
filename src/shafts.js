// (NOTES 456) Light that comes down through a roof: leaves, a hole in a cave, a window. A tall cone of it, brightest at the top, soft at
// its edges, with nothing to stand in it but dust.
import * as THREE from 'three';
const GEO = new THREE.CylinderGeometry(0.62, 1, 1, 22, 1, true); GEO.translate(0, 0.5, 0); GEO.userData.keep = true;
const mat = (c, a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(...c) }, a: { value: a }, t: { value: 0 } },
  vertexShader: 'varying float h; varying float f; varying float d; varying vec2 u; void main() { h = uv.y; u = uv; vec4 w = modelMatrix * vec4(position, 1.0); vec3 n = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); vec3 e = cameraPosition - w.xyz; d = length(e); f = abs(dot(n, normalize(vec3(e.x, 0.0, e.z) + 1e-5))); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 col; uniform float a; uniform float t; varying float h; varying float f; varying float d; varying vec2 u; void main() { float s = 0.72 + 0.28 * sin(u.x * 38.0 + t * 0.16) * sin(u.x * 17.0 - t * 0.11 + 2.0); gl_FragColor = vec4(col * a * s * pow(f, 1.7) * (0.12 + 0.88 * h) * smoothstep(0.0, 0.12, h) * smoothstep(1.0, 0.86, h) * smoothstep(120.0, 900.0, d), 1.0); }' });
// L: [{ p: its foot (a world place), r: how wide there, h: how tall, tilt: [x, z] how far its head leans over, a: how bright }]
export class Shafts {
  constructor(root, L, col = [1, 0.86, 0.5]) { this.G = new THREE.Group(); root.add(this.G); this.L = L.map((q) => { const m = new THREE.Mesh(GEO, mat(q.col || col, 0)); m.position.copy(q.p); m.scale.set(q.r, q.h, q.r); const d = new THREE.Vector3(q.tilt[0], q.h, q.tilt[1]).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); m.userData.noShadow = true; m.renderOrder = 4; this.G.add(m); return { m, a: q.a ?? 0.2, k: q.k ?? 1, on: q.on ?? 1 }; }); this.t = 0; }
  tick(dt) { this.t += dt; for (const q of this.L) { q.k += (q.on - q.k) * Math.min(1, dt * 0.9); const u = q.m.material.uniforms; u.t.value = this.t; u.a.value = q.a * q.k; q.m.visible = q.k > 0.01; } }
}
