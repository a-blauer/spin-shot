// The sun's shadows (NOTES 199), for places under the open sky. One depth map from the sun over the ground ahead of the
// eye; every lit surface looks itself up in it and falls into the shaded step where something stands between it and
// the sun. Sprites, lights and the sky cast nothing.
import * as THREE from 'three';
import { G } from './render.js';

const SIZE = 2048, SPAN = 1500, DIST = 5000;
export const SunShadow = {
  on: false, top: 760, frame: 0, rt: null, cam: null, mat: null, hid: [],
  update(R, scene, camera) {
    if (!this.on) { if (G.lx.value.y !== 0) G.lx.value.y = 0; return; }
    if (!this.rt) {
      this.rt = new THREE.WebGLRenderTarget(SIZE, SIZE, { depthBuffer: true }); this.rt.depthTexture = new THREE.DepthTexture(SIZE, SIZE); this.rt.depthTexture.type = THREE.UnsignedIntType;
      this.cam = new THREE.OrthographicCamera(-SPAN, SPAN, SPAN, -SPAN, 10, DIST * 2);
      this.mat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    }
    if (this.frame++ % 2) return;                                   // every other frame is plenty for a shadow
    const sun = G.sunDir.value, fwd = camera.getWorldDirection(new THREE.Vector3()); fwd.y = 0; if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, -1); fwd.normalize();
    const at = camera.position.clone().addScaledVector(fwd, SPAN * 0.62); at.y = Math.min(at.y, camera.position.y) - 100;
    const C = this.cam; C.position.copy(at).addScaledVector(sun, DIST); C.up.set(0, 1, 0); C.lookAt(at); C.updateMatrixWorld();
    C.near = Math.max(10, DIST - (this.top - at.y) / Math.max(0.2, sun.y));   // nothing higher than `top` casts: a canopy over the whole village would put all of it in shade
    // keep the map still on its own grid as the eye moves, so shadow edges do not crawl
    const inv = C.matrixWorld.clone().invert(), p = at.clone().applyMatrix4(inv), tx = (2 * SPAN) / SIZE; p.x = Math.round(p.x / tx) * tx; p.y = Math.round(p.y / tx) * tx; const snapped = p.applyMatrix4(C.matrixWorld);
    C.position.add(snapped.sub(at)); C.updateMatrixWorld(); C.updateProjectionMatrix();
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
