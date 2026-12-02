// The sun's shadows (NOTES 199), for places under the open sky. One depth map from the sun over the ground ahead of the
// eye; every lit surface looks itself up in it and falls into the shaded step where something stands between it and
// the sun. Sprites, lights and the sky cast nothing.
import * as THREE from 'three';
import { G } from './render.js';

const SIZE = 2048, SPAN = 1500, DIST = 5000;
export const SunShadow = {
  on: false, top: 760, base: 0, frame: 0, rt: null, cam: null, mat: null, hid: [],
  update(R, scene, camera) {
    if (!this.on) { if (G.lx.value.y !== 0) G.lx.value.y = 0; return; }
    if (!this.rt) {
      this.rt = new THREE.WebGLRenderTarget(SIZE, SIZE, { depthBuffer: true }); this.rt.depthTexture = new THREE.DepthTexture(SIZE, SIZE); this.rt.depthTexture.type = THREE.UnsignedIntType;
      this.cam = new THREE.OrthographicCamera(-SPAN, SPAN, SPAN, -SPAN, 10, DIST * 2);
      // the caster pass: depth only, and nothing higher than uTop (a canopy over a whole place would put all of it in shade)
      this.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, uniforms: { uTop: { value: 1e9 } },
        vertexShader: `varying float vY; void main() { vec4 p = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            p = instanceMatrix * p;
          #endif
          vec4 w = modelMatrix * p; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: 'uniform float uTop; varying float vY; void main() { if (vY > uTop) discard; gl_FragColor = vec4(1.0); }' });
    }
    if (this.frame++ % 2) return;                                   // every other frame is plenty for a shadow
    // The map is centred on the eye (not on where it looks: turning must not change what casts) and moves only in whole
    // texels of its own grid, so a shadow's edge stays put as the player walks (NOTES 202: shadows slid about and whole
    // areas went dark and light with the player's position).
    const sun = G.sunDir.value, at = camera.position.clone(); at.y = this.base;
    const C = this.cam; C.position.copy(at).addScaledVector(sun, DIST); C.up.set(0, 1, 0); C.lookAt(at); C.near = 10; C.updateMatrixWorld();
    { const e = C.matrixWorld.elements, Rx = new THREE.Vector3(e[0], e[1], e[2]), Uy = new THREE.Vector3(e[4], e[5], e[6]), tx = (2 * SPAN) / SIZE;
      const da = Math.round(at.dot(Rx) / tx) * tx - at.dot(Rx), db = Math.round(at.dot(Uy) / tx) * tx - at.dot(Uy);
      at.addScaledVector(Rx, da).addScaledVector(Uy, db); C.position.copy(at).addScaledVector(sun, DIST); C.updateMatrixWorld(); }
    C.updateProjectionMatrix();
    this.mat.uniforms.uTop.value = this.base + this.top;            // nothing above this height casts, measured in the world, not along the sun's slant
    const hid = this.hid; hid.length = 0;
    scene.traverseVisible((m) => { if (!(m.isMesh || m.isPoints || m.isLine)) return; const u = m.material && m.material.uniforms; if (!u || !u.sunDir || u.map || (u.uGlow && u.uGlow.value > 0) || m.userData.noShadow) { hid.push(m); } });
    for (const m of hid) m.visible = false;
    const om = scene.overrideMaterial, ac = R.autoClear, tgt = R.getRenderTarget();
    G.lx.value.y = 0; scene.overrideMaterial = this.mat; R.autoClear = true; R.setRenderTarget(this.rt); R.render(scene, C);
    R.setRenderTarget(tgt); R.autoClear = ac; scene.overrideMaterial = om; for (const m of hid) m.visible = true;
    G.shRev.value = C.projectionMatrix.elements[10] > 0 ? 1 : 0; G.shMap.value = this.rt.depthTexture; G.shMat.value.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse); G.lx.value.y = 1;
  },
};
if (typeof window !== 'undefined') window.__sunShadow = SunShadow;
