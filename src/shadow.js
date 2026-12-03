// The sun's shadows (NOTES 199), for places under the open sky. One depth map from the sun over the ground ahead of the
// eye; every lit surface looks itself up in it and falls into the shaded step where something stands between it and
// the sun. Sprites, lights and the sky cast nothing.
import * as THREE from 'three';
import { G } from './render.js';

const SIZE = 2048, DIST = 9000;
// Two maps (NOTES 203): a close one for crisp shadows round the player and a wide one for the distance, so the shadows
// never stop at a visible line. The wide one is redrawn less often.
const CASC = [{ span: 1500, every: 2, phase: 0 }, { span: 7000, every: 6, phase: 1 }];
export const SunShadow = {
  on: false, top: 760, base: 0, frame: 0, mat: null, hid: [], casc: null,
  update(R, scene, camera) {
    if (!this.on) { if (G.lx.value.y !== 0) G.lx.value.y = 0; this.str = 0; this.still = 0; return; }
    // (NOTES 204) The sun eases to a place's own angle over the first moments there (env.js blends the air), and the
    // shadows used to be seen sliding across the ground with it. They now stay out until the sun has stood still for a
    // quarter of a second and the place's ground level is known, then come up softly over about half a second.
    { const sunNow = G.sunDir.value, now = performance.now(), dt = Math.min(0.1, (now - (this.tLast || now)) / 1000); this.tLast = now;
      if (!this.sunPrev) this.sunPrev = sunNow.clone();
      const moved = this.sunPrev.angleTo(sunNow) > 0.0006 || this.basePrev !== this.base; this.sunPrev.copy(sunNow); this.basePrev = this.base;
      if (moved) { this.still = 0; this.str = 0; if (this.casc) for (const c of this.casc) c.drawn = false; } else this.still = (this.still || 0) + dt;
      this.str = this.still > 0.25 ? Math.min(1, (this.str || 0) + dt * 2) : 0; }
    if (!this.casc) {
      this.casc = CASC.map((c) => { const rt = new THREE.WebGLRenderTarget(SIZE, SIZE, { depthBuffer: true }); rt.depthTexture = new THREE.DepthTexture(SIZE, SIZE); rt.depthTexture.type = THREE.UnsignedIntType;
        return Object.assign({ rt, cam: new THREE.OrthographicCamera(-c.span, c.span, c.span, -c.span, 10, DIST * 2), drawn: false }, c); });
      this.cam = this.casc[0].cam;
      // the caster pass: depth only, and nothing higher than uTop (a canopy over a whole place would put all of it in shade)
      this.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, uniforms: { uTop: { value: 1e9 } },
        vertexShader: `varying float vY; void main() { vec4 p = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            p = instanceMatrix * p;
          #endif
          vec4 w = modelMatrix * p; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: 'uniform float uTop; varying float vY; void main() { if (vY > uTop) discard; gl_FragColor = vec4(1.0); }' });
    }
    const qk = (this.q || 0) >= 1 ? 2 : 1;   /* (NOTES 210) a notch down in quality: each map is redrawn half as often */
    const f = this.frame++, todo = this.still > 0.2 ? this.casc.filter((c) => !c.drawn || f % (c.every * qk) === c.phase % (c.every * qk)) : []; if (!todo.length) { G.lx.value.y = this.ready && this.casc.every((c) => c.drawn) ? this.str * (this.max === undefined ? 1 : this.max) : 0; return; }
    const sun = G.sunDir.value; this.mat.uniforms.uTop.value = this.base + this.top;   // nothing above this height casts, measured in the world, not along the sun's slant
    const hid = this.hid; hid.length = 0;
    scene.traverseVisible((m) => { if (!(m.isMesh || m.isPoints || m.isLine)) return; const u = m.material && m.material.uniforms; if (!u || !u.sunDir || u.map || (u.uGlow && u.uGlow.value > 0) || m.userData.noShadow) { hid.push(m); } });
    for (const m of hid) m.visible = false;
    const om = scene.overrideMaterial, ac = R.autoClear, tgt = R.getRenderTarget(), y0 = G.lx.value.y;
    G.lx.value.y = 0; scene.overrideMaterial = this.mat; R.autoClear = true;
    for (const c of todo) {
      // centred on the eye (not on where it looks: turning must not change what casts), at a fixed ground level, and moved
      // only in whole texels of its own grid, so a shadow's edge stays put as the player walks (NOTES 202)
      const at = camera.position.clone(); at.y = this.base; const C = c.cam;
      C.position.copy(at).addScaledVector(sun, DIST); C.up.set(0, 1, 0); C.lookAt(at); C.updateMatrixWorld();
      { const e = C.matrixWorld.elements, Rx = new THREE.Vector3(e[0], e[1], e[2]), Uy = new THREE.Vector3(e[4], e[5], e[6]), tx = (2 * c.span) / SIZE;
        const da = Math.round(at.dot(Rx) / tx) * tx - at.dot(Rx), db = Math.round(at.dot(Uy) / tx) * tx - at.dot(Uy);
        at.addScaledVector(Rx, da).addScaledVector(Uy, db); C.position.copy(at).addScaledVector(sun, DIST); C.updateMatrixWorld(); }
      C.updateProjectionMatrix(); R.setRenderTarget(c.rt); R.render(scene, C); c.drawn = true;
      const k = this.casc.indexOf(c); (k ? G.shMat2 : G.shMat).value.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse); (k ? G.shMap2 : G.shMap).value = c.rt.depthTexture;
      G.shRev.value = C.projectionMatrix.elements[10] > 0 ? 1 : 0;
    }
    R.setRenderTarget(tgt); R.autoClear = ac; scene.overrideMaterial = om; for (const m of hid) m.visible = true;
    this.ready = this.casc.every((c) => c.drawn); G.lx.value.y = this.ready ? this.str * (this.max === undefined ? 1 : this.max) : 0;
  },
};
if (typeof window !== 'undefined') window.__sunShadow = SunShadow;
