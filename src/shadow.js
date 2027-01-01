// The sun's shadows (NOTES 199), for places under the open sky. One depth map from the sun over the ground ahead of the
// eye; every lit surface looks itself up in it and falls into the shaded step where something stands between it and
// the sun. Sprites, lights and the sky cast nothing.
import * as THREE from 'three';
import { G } from './render.js';

const SIZE = 2048, DIST = 9000;
// Two maps (NOTES 203): a close one for crisp shadows round the player and a wide one for the distance, so the shadows
// never stop at a visible line. The wide one is redrawn less often.
const CASC = [{ span: 1500, every: 2, phase: 0 }, { span: 7000, every: 6, phase: 1 }];
// (NOTES 372) what casts into the wide map is drawn coarse there: corners gathered to a grid (a few of the map's own texels,
// wider for leaf), triangles that fall flat dropped. Made a few at a time, the first times a shape is needed; kept with it.
function coarse(geo, cell) {
  const P = geo.getAttribute('position'), I = geo.index; if (!P || !I) return null; const map = new Map(), id = new Uint32Array(P.count), pos = [], cnt = [];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = (Math.round(x / cell) + 512) * 1048576 + (Math.round(y / cell) + 512) * 1024 + (Math.round(z / cell) + 512); let j = map.get(k); if (j === undefined) { j = cnt.length; map.set(k, j); pos.push(0, 0, 0); cnt.push(0); } id[i] = j; pos[j * 3] += x; pos[j * 3 + 1] += y; pos[j * 3 + 2] += z; cnt[j]++; }
  for (let j = 0; j < cnt.length; j++) for (let a = 0; a < 3; a++) pos[j * 3 + a] /= cnt[j];
  const idx = [], seen = new Set(), n = geo.userData.lod ? geo.userData.lod[0][2] : Math.min(I.count, geo.drawRange.count); for (let i = 0; i < n; i += 3) { const a = id[I.getX(i)], b = id[I.getX(i + 1)], c = id[I.getX(i + 2)]; if (a === b || b === c || a === c) continue; const lo = Math.min(a, b, c), hi = Math.max(a, b, c), k = lo * 4398046511 + hi * 65537 + (a + b + c); if (seen.has(k)) continue; seen.add(k); idx.push(a, b, c); }
  if (idx.length > n * 0.7) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.boundingSphere = geo.boundingSphere ? geo.boundingSphere.clone() : null; if (!g.boundingSphere) g.computeBoundingSphere(); return g;
}
// setts, flags, paths and mats lie on the ground: nothing of theirs falls on anything (NOTES 372)
const flat = (g) => { const U = g.userData; if (!U.shape) return false; if (U.flat === undefined) { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; U.flat = b.max.y - b.min.y < 16 && Math.max(b.max.x - b.min.x, b.max.z - b.min.z) > 90; } return U.flat; };
export const SunShadow = {
  // before the wide map is drawn: small things out, big shapes swapped for their coarse ones; returns how to put it all back
  thin(scene) {
    const back = []; let made = 0;
    scene.traverseVisible((m) => { if (!m.isInstancedMesh || !(m.userData.chunk >= 0)) return; const g = m.geometry, U = g.userData; if (!g.index || !g.boundingSphere) return;
      if (U.shape && g.boundingSphere.radius < 28) { back.push([m, null]); m.visible = false; return; }
      if (g.index.count < 900) return; if (U.coarse === undefined) { if (made >= (this.pace || 6)) return; made++; U.coarse = coarse(g, U.leaf ? Math.min(170, g.boundingSphere.radius * 0.135) : 15); }
      if (U.coarse) { back.push([m, g]); m.geometry = U.coarse; } });
    return () => { for (const [m, g] of back) if (g) m.geometry = g; else m.visible = true; };
  },
  extra: [],      // (NOTES 569) who draws his own shadows, with a material of his own: fn(renderer, camera, top) (folk.js)
  on: false, top: 760, base: 0, frame: 0, mat: null, hid: [], casc: null,
  make() {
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
  },
  // (NOTES 553, 560) all six of its programs drawn with once, behind the loading screen (warm.js): one thing, many, many in colours of their own; each with and without normals
  first(R) {
    if (this.was1) return; this.was1 = true; if (!this.casc) this.make(); const S = new THREE.Scene(), c = this.casc[0], T = R.getRenderTarget(), G2 = [0, 1].map(() => new THREE.PlaneGeometry(10, 10)); G2[1].deleteAttribute('normal');
    for (const g of G2) for (const k of [0, 1, 2]) { const m = k ? new THREE.InstancedMesh(g, this.mat, 1) : new THREE.Mesh(g, this.mat); if (k) m.setMatrixAt(0, new THREE.Matrix4()); if (k > 1) m.setColorAt(0, new THREE.Color(1, 1, 1)); m.frustumCulled = false; S.add(m); }
    R.setRenderTarget(c.rt); R.render(S, c.cam); R.setRenderTarget(T); c.drawn = false; for (const m of S.children) if (m.dispose) m.dispose(); for (const g of G2) g.dispose();
  },
  update(R, scene, camera) {
    if (!this.on) { if (G.lx.value.y !== 0) G.lx.value.y = 0; this.str = 0; this.still = 0; return; }
    // (NOTES 204) The sun eases to a place's own angle over the first moments there (env.js blends the air), and the
    // shadows used to be seen sliding across the ground with it. They now stay out until the sun has stood still for a
    // quarter of a second and the place's ground level is known, then come up softly over about half a second.
    { const sunNow = G.sunDir.value, now = performance.now(), dt = Math.min(0.1, (now - (this.tLast || now)) / 1000); this.tLast = now;
      if (!this.sunPrev) this.sunPrev = sunNow.clone();
      const moved = this.sunPrev.angleTo(sunNow) > 0.0006 || this.basePrev !== this.base; this.sunPrev.copy(sunNow); this.basePrev = this.base;
      if (this.jump > 0) { this.jump--; this.still = Math.max(this.still || 0, 1); this.str = 1; if (this.casc && this.jump === 2) for (const c of this.casc) c.drawn = false; }   /* (NOTES 609) another place in the blink of an eye (rules_mirror.js): its shadows are there with it */
      else if (moved) { this.still = 0; this.str = 0; if (this.casc) for (const c of this.casc) c.drawn = false; } else this.still = (this.still || 0) + dt;
      this.str = this.still > 0.25 ? Math.min(1, (this.str || 0) + dt * 2) : 0; }
    if (!this.casc) this.make();
    const qk = (this.q || 0) >= 1 ? 2 : 1;   /* (NOTES 210) a notch down in quality: each map is redrawn half as often */
    const f = this.frame++, todo = this.still > 0.2 ? this.casc.filter((c) => !c.drawn || f % (c.every * qk) === c.phase % (c.every * qk)) : []; if (!todo.length) { G.lx.value.y = this.ready && this.casc.every((c) => c.drawn) ? this.str * (this.max === undefined ? 1 : this.max) : 0; return; }
    const sun = G.sunDir.value; this.mat.uniforms.uTop.value = this.base + this.top;   // nothing above this height casts, measured in the world, not along the sun's slant
    const hid = this.hid; hid.length = 0;
    scene.traverseVisible((m) => { if (m.isSprite) { hid.push(m); return; }   /* (NOTES 590) a teammate's name threw a shadow */ if (!(m.isMesh || m.isPoints || m.isLine)) return; const u = m.material && m.material.uniforms; if (!u || !u.sunDir || u.map || (u.uGlow && u.uGlow.value > 0) || m.userData.noShadow || flat(m.geometry)) { hid.push(m); } });
    for (const m of hid) m.visible = false;
    // (NOTES 444) a creature's shadow is cast by its coarsest mesh: the crowd used to be drawn again, as fine as on the screen, for each map
    const sw = this.sw || (this.sw = []); sw.length = 0; scene.traverseVisible((m) => { const s = m.userData.shade; if (s && s !== m.geometry) sw.push(m, m.geometry); }); for (let i = 0; i < sw.length; i += 2) sw[i].geometry = sw[i].userData.shade;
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
      C.updateProjectionMatrix(); const back = c.span > 3000 ? this.thin(scene) : null; R.setRenderTarget(c.rt); R.render(scene, C); if (this.extra.length) { R.autoClear = false; for (const f of this.extra) f(R, C, this.mat.uniforms.uTop.value); R.autoClear = true; } if (back) back(); c.drawn = true;
      const k = this.casc.indexOf(c); (k ? G.shMat2 : G.shMat).value.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse); (k ? G.shMap2 : G.shMap).value = c.rt.depthTexture;
      G.shRev.value = C.projectionMatrix.elements[10] > 0 ? 1 : 0;
    }
    R.setRenderTarget(tgt); R.autoClear = ac; scene.overrideMaterial = om; for (const m of hid) m.visible = true; for (let i = 0; i < sw.length; i += 2) sw[i].geometry = sw[i + 1];
    this.ready = this.casc.every((c) => c.drawn); G.lx.value.y = this.ready ? this.str * (this.max === undefined ? 1 : this.max) : 0;
  },
};
if (typeof window !== 'undefined') window.__sunShadow = SunShadow;
