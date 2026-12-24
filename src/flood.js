// (NOTES 457) Water that lies over real ground and can rise and fall. One sheet over a whole place; the shader (render.js LX_FLOOD) looks up
// the ground under it, so it is thin and clear over a shelf, dark over a hole, and has its pale edge wherever it meets the land, at any level.
//   level       how high it stands (world y). depth(wx, wz): how deep it is there (under 0: dry)
//   ripple(p)   a ring going out from a place: something has stepped in it, or come up out of it
import * as THREE from 'three';
import { toonMaterial, G } from './render.js';

export class Flood {
  constructor(root, T, level, { tone = [1, 1, 1] } = {}) {
    this.T = T; this.level = level; const m = (this.mat = toonMaterial({ surface: true, flood: true })), U = m.uniforms; T.floor(); this.R = Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, 0)); this.n = 0; this.live = []; this.flow = 26;
    U.uBed = { value: T.ht }; U.uBedB = { value: new THREE.Vector4(T.cx - T.X, T.cy - T.Y, 2 * T.X / T.nx, 1) }; U.uLvl = { value: level }; U.uTop = G.skyTop; U.uRip = { value: this.R }; U.uTone = { value: new THREE.Vector4(...tone, 0) }; m.uniforms.uColor.value.setRGB(1, 1, 1);
    const g = new THREE.PlaneGeometry(2 * T.X, 2 * T.Y, 8, 14); g.rotateX(-Math.PI / 2); const q = (this.mesh = new THREE.Mesh(g, m)); q.position.set(T.cx, level, T.cy); q.renderOrder = 0.8; q.frustumCulled = false; q.userData.noShadow = true; root.add(q);
  }
  depth(x, z) { return this.level - this.T.H(x, z); }
  // the top of whatever is there, water or land
  top(x, z) { return Math.max(this.level, this.T.H(x, z)); }
  ripple(x, z, r = 120, life = 1.1) { const i = this.n = (this.n + 1) % 16; this.R[i].set(x, z, 0, r); this.live[i] = life; }
  // (the game's marks, dust and splashes lie on it: game.zoneZ, fxmat.js)
  // flow: how fast it goes north
  tick(dt) { this.mat.uniforms.uTone.value.w += this.flow * dt; G.terrL.value = this.level; for (let i = 0; i < 16; i++) { const R = this.R[i]; if (R.w > 0) { R.z += dt / this.live[i]; if (R.z >= 1) R.w = 0; } } this.mesh.position.y = this.level; this.mat.uniforms.uLvl.value = this.level; }
  dispose() { G.terrL.value = -1e9; this.mesh.geometry.dispose(); this.mat.dispose(); }
}
