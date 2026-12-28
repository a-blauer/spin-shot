// (NOTES 541) The streak a thrown thing leaves on its way: a flat ribbon through where it has just been, turned to the eye, that thins out and is gone in a moment.
import * as THREE from 'three';
import { SORTS } from './sorts.js';
const N = 18, W = new THREE.Vector3(), D = new THREE.Vector3(), S = new THREE.Vector3();
export class Swish {
  // P: what flies (gone when P.done); at(v): puts its place into v; w: how wide; life: seconds; heat(): 0 to 1
  constructor(scene, cam, P, at, w = 20, life = 0.24, heat = null) {
    Object.assign(this, { scene, cam, P, at, w, life, heat, H: [] }); const g = new THREE.BufferGeometry(), I = []; this.p = new Float32Array(N * 6); this.u = new Float32Array(N * 4); for (let i = 0; i < N - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(this.u, 2)); g.setIndex(I);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uH: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vU; uniform float uH; void main() { float e = abs(vU.y * 2.0 - 1.0), k = 1.0 - vU.x; vec3 c = mix(mix(vec3(1.0, 0.90, 0.66), vec3(1.0, 0.62, 0.22), uH), vec3(1.0, 0.98, 0.90), smoothstep(0.55, 0.30, e)); float a = smoothstep(1.0, 0.86, e) * smoothstep(0.0, 0.8, k) * (0.62 + 0.25 * uH); gl_FragColor = vec4(c * a, a * 0.8); }' }));
    this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 11; scene.add(this.m);
  }
  tick(dt) {   // false: it is over, and has cleared up after itself
    const H = this.H; for (const h of H) h.t += dt; while (H.length && H[H.length - 1].t > this.life) H.pop();
    if (!this.P.done) { const p = this.at(new THREE.Vector3()); if (!H.length || H[0].p.distanceToSquared(p) > 9) H.unshift({ t: 0, p }); else H[0].t = 0; } else if (H.length < 2) { this.dispose(); return false; }
    const n = H.length; if (n < 2) { this.m.visible = false; return true; }
    for (let i = 0; i < N; i++) { const s = i / (N - 1) * (n - 1), k = Math.min(n - 2, Math.floor(s)), f = s - k; W.copy(H[k].p).lerp(H[k + 1].p, f); D.copy(H[Math.max(0, k - (f < 0.5 ? 1 : 0))].p).sub(H[Math.min(n - 1, k + (f < 0.5 ? 1 : 2))].p); S.copy(this.cam.position).sub(W).cross(D); if (S.lengthSq() < 1e-6) S.set(0, 1, 0); const age = Math.min(1, (H[k].t + (H[k + 1].t - H[k].t) * f) / this.life); S.setLength(this.w * 0.5 * Math.pow(1 - age, 0.7) * Math.min(1, W.distanceTo(this.cam.position) / 800));   /* (close to the eye it is no wider in the view than further off: it was a pane of glass before your hand) */
      this.p.set([W.x + S.x, W.y + S.y, W.z + S.z, W.x - S.x, W.y - S.y, W.z - S.z], i * 6); this.u.set([age, 0, age, 1], i * 4); }
    this.m.geometry.attributes.position.needsUpdate = this.m.geometry.attributes.uv.needsUpdate = true; this.m.visible = true; if (this.heat) this.m.material.uniforms.uH.value = this.heat(); return true;
  }
  dispose() { this.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
SORTS.push(() => [new Swish({ add() {} }, null, {}, null).m]);
