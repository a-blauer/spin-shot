// (NOTES 609) A picture that breaks like glass. take() draws what you see (without what is in your hands) into a picture; go() puts that picture back in front of everything, in pieces: cracks run out from where the shot went,
// and then the pieces come loose, the ones at the middle first, turn over and fall towards you, and what is behind them is somewhere else (mirrors.js, rules_mirror.js).
import * as THREE from 'three';

const wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, TAU = Math.PI * 2;
export const BREAK_T = 0.95;
// the pieces: rings and spokes, every corner shared by its neighbours, so that the picture is whole until it is not
function pieces() {
  const pos = [], cen = [], rn = [], ed = [], rings = [0, 0.085, 0.20, 0.38, 0.66, 1.05, 1.6, 2.4, 3.6], N = [9, 9, 9, 18, 18, 18, 18, 18, 18], P = (r, i) => { const n = N[r]; i = ((i % n) + n) % n; if (r === 0) return [0.02 * (wv(3) - 0.5), 0.02 * (wv(4) - 0.5)]; const a = (i + 0.34 * (wv(r * 17 + i * 3.1) - 0.5)) / n * TAU + 0.12 * Math.sin(r * 1.7), q = rings[r] * (1 + 0.20 * (wv(r * 31 + i * 7.3) - 0.5)); return [Math.cos(a) * q, Math.sin(a) * q]; };
  let k = 0; const put = (L) => { const c = L.reduce((s, p) => [s[0] + p[0] / L.length, s[1] + p[1] / L.length], [0, 0]), q = [wv(k * 1.3), wv(k * 2.9 + 1), wv(k * 5.3 + 2), wv(k * 7.1 + 3)]; k++; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; for (const [p, e] of [[a, 0], [b, 0], [c, 1]]) { pos.push(p[0], p[1], 0); cen.push(c[0], c[1]); rn.push(...q); ed.push(e); } } };
  for (let r = 0; r < rings.length - 1; r++) { const n = N[r], m = N[r + 1], t = m / n; for (let i = 0; i < n; i++) { if (r === 0) { put([P(0, 0), P(1, i), P(1, i + 1)]); continue; } const L = [P(r, i)]; for (let j = 0; j <= t; j++) L.push(P(r + 1, i * t + j)); L.push(P(r, i + 1)); if (wv(r * 9 + i * 3.7) > 0.45 && L.length === 4) { const [a, b, c, d] = L; if (i % 2) { put([a, b, c]); put([a, c, d]); } else { put([a, b, d]); put([b, c, d]); } } else put(L); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('cen', new THREE.Float32BufferAttribute(cen, 2)); g.setAttribute('rn', new THREE.Float32BufferAttribute(rn, 4)); g.setAttribute('ed', new THREE.Float32BufferAttribute(ed, 1)); return g;
}
export class Shatter {
  constructor(g) {
    this.g = g; this.t = -1; this.rt = null;
    this.m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { tex: { value: null }, T: { value: 0 }, A: { value: 1.7 }, H: { value: new THREE.Vector2() } },
      vertexShader: `attribute vec2 cen; attribute vec4 rn; attribute float ed; uniform float T, A; uniform vec2 H; varying vec2 vU; varying float vE, vF, vD;
        void main() { float dl = length(cen), t = max(0.0, T - 0.10 - dl * 0.085); vD = dl;
          vec3 l = vec3(position.xy - cen, 0.0), ax = normalize(vec3(cos(rn.y * 6.28), sin(rn.y * 6.28), 0.35 * (rn.x - 0.5))); float an = t * (2.4 + 6.5 * rn.x), c = cos(an), s = sin(an); vec3 q = l * c + cross(ax, l) * s + ax * dot(ax, l) * (1.0 - c);
          vec2 o = cen / max(dl, 0.02); vec3 P = vec3(cen, 0.0) + q + vec3(o * (0.25 + 1.5 * rn.z) * t, 0.0) - vec3(0.0, 2.6 * t * t, 0.0); P.z += t * (0.9 + 2.2 * rn.w) + t * t * 1.5;
          float w = max(0.12, 1.0 - P.z * 0.40); vU = (vec2(position.x / A, position.y) + H) * 0.5 + 0.5; vE = ed; vF = abs(c + 0.2 * s); vec2 S = (P.xy + vec2(H.x * A, H.y)) / w; gl_Position = vec4(S.x / A, S.y, 0.0, 1.0); }`,
      fragmentShader: `uniform sampler2D tex; uniform float T; varying vec2 vU; varying float vE, vF, vD;
        void main() { if (vU.x < 0.0 || vU.x > 1.0 || vU.y < 0.0 || vU.y > 1.0) discard; vec3 c = texture2D(tex, vU).rgb; float run = smoothstep(0.0, 0.10, T - vD * 0.045), e = (1.0 - smoothstep(0.0, 0.085, vE)) * run; c *= 0.72 + 0.34 * vF; c = mix(c, vec3(0.80, 0.95, 1.0), e * 0.75); c += vec3(0.10, 0.15, 0.18) * smoothstep(0.985, 1.0, vF) * step(0.13, T - vD * 0.085);
          gl_FragColor = vec4(c, 1.0 - smoothstep(${(BREAK_T * 0.66).toFixed(3)}, ${BREAK_T.toFixed(3)}, T)); }` });
    this.q = new THREE.Mesh(pieces(), this.m); this.q.frustumCulled = false; this.q.renderOrder = 1e5; this.q.visible = false; this.q.userData.noShadow = true; g.scene.add(this.q);
  }
  // what is on the screen now, without the gun: the sprites of the last frame are still laid out for it
  take() {
    const g = this.g, R = g.renderer; if (!R) return false; const k = [0.8, 0.7, 0.6, 0.5, 0.5][g.perfLv || 0] || 0.7, w = Math.max(8, Math.round(R.domElement.width * k)), h = Math.max(8, Math.round(R.domElement.height * k)); if (!this.rt || this.rt.width !== w || this.rt.height !== h) { if (this.rt) this.rt.dispose(); this.rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, samples: (g.perfLv || 0) < 2 ? 4 : 0 }); }
    const to = R.getRenderTarget(), ac = R.autoClear; this.q.visible = false; R.autoClear = false; R.setRenderTarget(this.rt); R.clear(); R.render(g.scene, g.camera); R.setRenderTarget(to); R.autoClear = ac; this.m.uniforms.tex.value = this.rt.texture; this.m.uniforms.A.value = R.domElement.width / Math.max(1, R.domElement.height); return true;
  }
  // at: the place in the world that was shot; what is behind you or far to one side breaks from the edge nearest to it
  go(at = null) { const c = this.g.camera, H = this.m.uniforms.H.value; H.set(0, 0.05); if (at) { const p = at.clone().project(c), b = at.clone().applyMatrix4(c.matrixWorldInverse).z > 0; if (b) H.set(p.x > 0 ? -0.9 : 0.9, 0); else H.set(Math.max(-0.95, Math.min(0.95, p.x)), Math.max(-0.8, Math.min(0.8, p.y))); } this.t = 0; this.m.uniforms.T.value = 0; this.q.visible = true; }
  frame(dt) { if (this.t < 0) return; this.t += dt; this.m.uniforms.T.value = this.t; if (this.t > BREAK_T) { this.t = -1; this.q.visible = false; } }
  dispose() { this.g.scene.remove(this.q); this.q.geometry.dispose(); this.m.dispose(); if (this.rt) this.rt.dispose(); }
}
