// The sun's shadows (NOTES 199), for places under the open sky. One depth map from the sun over the ground ahead of the
// eye; every lit surface looks itself up in it and falls into the shaded step where something stands between it and
// the sun. Sprites, lights and the sky cast nothing.
import * as THREE from 'three';
import { G } from './render.js';

const SIZE = 2048, DIST = 9000;
// Two maps (NOTES 203): a close one for crisp shadows round the player and a wide one for the distance, so the shadows
// never stop at a visible line. The wide one is redrawn less often.
// (NOTES 614) the close one in every second picture, a third of the wide one in each of the others: every picture has as much to do
const CASC = [{ span: 1500 }, { span: 7000 }], PARTS = 3, _at = new THREE.Vector3(), _rx = new THREE.Vector3(), _uy = new THREE.Vector3();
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
// (NOTES 615) a material of its own for each sort of thing (one, many, many in colors of their own; with and without normals): with one for all of them three.js worked out its program anew at every change, four times a picture
const sortOf = (m, g) => (m.isInstancedMesh ? (m.instanceColor ? 2 : 1) : 0) + (g.attributes.normal ? 0 : 3);
const NONE = [], STAGE = new THREE.Scene(); STAGE.matrixAutoUpdate = STAGE.matrixWorldAutoUpdate = false; STAGE.updateMatrixWorld = () => {};
export const SunShadow = {
  // (NOTES 614) what casts, and by which shape: it was looked for, hidden and shown again three times over in every picture. wide: small things left out, big shapes by their coarse ones. What throws no shadow takes what hangs on it along, as before.
  // (Stand-ins made with Object.create are out of the question: a thing that has one is slow from then on, and so is all of three.js that sees many of them: 3 ms a picture.)
  cast(scene, wide, L, Ge) {
    let made = 0, n = 0;      // (NOTES 615) the lists are written over, not emptied: an emptied one grows anew from nothing, five steps of it in every picture
    const walk = (m) => { if (!m.visible) return; if (m.isMesh || m.isPoints || m.isLine || m.isSprite) { if (m.isSprite) return;      /* (NOTES 590) a teammate's name threw a shadow */
        const u = m.material && m.material.uniforms, g0 = m.geometry, D = m.userData; if (!u || !u.sunDir || u.map || (u.uGlow && u.uGlow.value > 0) || D.noShadow || flat(g0)) return; let g = D.shade || g0;      // (NOTES 444) a creature's shadow is cast by its coarsest mesh
        if (wide && m.isInstancedMesh && D.chunk >= 0 && g0.index && g0.boundingSphere) { const U = g0.userData; if (U.shape && g0.boundingSphere.radius < 28) return; if (g0.index.count >= 900) { if (U.coarse === undefined && made < (this.pace || 6)) { made++; U.coarse = coarse(g0, U.leaf ? Math.min(170, g0.boundingSphere.radius * 0.135) : 15); } if (U.coarse) g = U.coarse; } }
        L[n] = m; Ge[n++] = g; }
      const C = m.children; for (let k = 0; k < C.length; k++) walk(C[k]); };
    walk(scene); L.length = Ge.length = n; return L;
  },
  // the sun's camera over the eye (not over where it looks: turning must not change what casts), at a fixed ground level, moved only in whole texels of its own grid, so that a shadow's edge stays put as the player walks (NOTES 202)
  aim(C, span, eye) {
    const sun = G.sunDir.value, at = _at.copy(eye); at.y = this.base; C.position.copy(at).addScaledVector(sun, DIST); C.up.set(0, 1, 0); C.lookAt(at); C.updateMatrixWorld();
    const e = C.matrixWorld.elements, Rx = _rx.set(e[0], e[1], e[2]), Uy = _uy.set(e[4], e[5], e[6]), tx = (2 * span) / SIZE, da = Math.round(at.dot(Rx) / tx) * tx - at.dot(Rx), db = Math.round(at.dot(Uy) / tx) * tx - at.dot(Uy);
    at.addScaledVector(Rx, da).addScaledVector(Uy, db); C.position.copy(at).addScaledVector(sun, DIST); C.updateMatrixWorld(); C.updateProjectionMatrix();
  },
  // some of what casts, into a map; the last of them brings the creatures (extra). Each is drawn by itself (what hangs on it is in the row too) and by the shape it casts with
  lay(R, rt, C, L, Ge, clear, last) {
    const ac = R.autoClear, B = this.was || (this.was = []), n = L.length; for (let i = 0; i < n; i++) { const m = L[i], g = Ge[i], j = i * 3; B[j] = m.geometry; B[j + 1] = m.children; B[j + 2] = m.material; m.geometry = g; m.children = NONE; m.material = this.mats[sortOf(m, g)]; }
    R.setRenderTarget(rt); R.autoClear = clear; STAGE.children = L; try { R.render(STAGE, C); } finally { STAGE.children = NONE; for (let i = 0; i < n; i++) { const m = L[i]; m.geometry = B[i * 3]; m.children = B[i * 3 + 1]; m.material = B[i * 3 + 2]; } }
    if (last && this.extra.length) { R.autoClear = false; for (const f of this.extra) f(R, C, this.mat.uniforms.uTop.value); } R.autoClear = ac;
  },
  tell(c, C, rt) { const k = this.casc.indexOf(c); (k ? G.shMat2 : G.shMat).value.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse); (k ? G.shMap2 : G.shMap).value = rt.depthTexture; G.shRev.value = C.projectionMatrix.elements[10] > 0 ? 1 : 0; c.drawn = true; },
  // all of a map in one go
  whole(R, scene, eye, c) { this.aim(c.cam, c.span, eye); this.cast(scene, c.span > 3000, this.row, this.geo); this.lay(R, c.rt, c.cam, this.row, this.geo, true, true); this.tell(c, c.cam, c.rt); if (c.span > 3000) this.sl.k = 0; },
  // the wide map, a third of it at a time, into a second one that takes its place when it is done: it was all of it in every sixth picture, two hundred things more to draw than in the others
  part(R, scene, eye, c) {
    const S = this.sl; if (S.k === 0) { this.aim(S.cam, c.span, eye); this.cast(scene, true, S.L, S.Ge); } const Q = this.rowP, Ge = this.geoP; let n = 0;
    for (let i = S.k; i < S.L.length; i += PARTS) { const m = S.L[i]; let r = m; if (!r.visible) continue; while (r.parent) r = r.parent; if (r === scene) { Q[n] = m; Ge[n++] = S.Ge[i]; } } Q.length = Ge.length = n;      // (gone since)
    this.lay(R, c.back, S.cam, Q, Ge, S.k === 0, S.k === PARTS - 1); if (++S.k < PARTS) return; S.k = 0; const was = c.rt; c.rt = c.back; c.back = was; this.tell(c, S.cam, c.rt);
  },
  extra: [],      // (NOTES 569) who draws his own shadows, with a material of his own: fn(renderer, camera, top) (folk.js)
  on: false, top: 760, base: 0, frame: 0, mat: null, casc: null, sl: null, row: [], geo: [], rowP: [], geoP: [],
  make() {
      const map = () => { const rt = new THREE.WebGLRenderTarget(SIZE, SIZE, { depthBuffer: true }); rt.depthTexture = new THREE.DepthTexture(SIZE, SIZE); rt.depthTexture.type = THREE.UnsignedIntType;
        return rt; };
      this.casc = CASC.map((c) => Object.assign({ rt: map(), back: c.span > 3000 ? map() : null, cam: new THREE.OrthographicCamera(-c.span, c.span, c.span, -c.span, 10, DIST * 2), drawn: false }, c));
      this.sl = { k: 0, L: [], Ge: [], cam: this.casc[1].cam.clone() };
      this.cam = this.casc[0].cam;
      // the caster pass: depth only, and nothing higher than uTop (a canopy over a whole place would put all of it in shade)
      this.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, uniforms: { uTop: { value: 1e9 } },
        vertexShader: `varying float vY; void main() { vec4 p = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            p = instanceMatrix * p;
          #endif
          vec4 w = modelMatrix * p; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: 'uniform float uTop; varying float vY; void main() { if (vY > uTop) discard; gl_FragColor = vec4(1.0); }' });
      this.mats = Array.from({ length: 6 }, () => { const m = this.mat.clone(); m.uniforms = this.mat.uniforms; return m; });
  },
  // (NOTES 553, 560) all six of its programs drawn with once, behind the loading screen (warm.js): one thing, many, many in colours of their own; each with and without normals
  first(R) {
    if (this.was1) return; this.was1 = true; if (!this.casc) this.make(); const S = new THREE.Scene(), c = this.casc[0], T = R.getRenderTarget(), G2 = [0, 1].map(() => new THREE.PlaneGeometry(10, 10)); G2[1].deleteAttribute('normal');
    for (const g of G2) for (const k of [0, 1, 2]) { const M = this.mats[k + (g.attributes.normal ? 0 : 3)], m = k ? new THREE.InstancedMesh(g, M, 1) : new THREE.Mesh(g, M); if (k) m.setMatrixAt(0, new THREE.Matrix4()); if (k > 1) m.setColorAt(0, new THREE.Color(1, 1, 1)); m.frustumCulled = false; S.add(m); }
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
    const f = this.frame++ % (2 * qk), [near, wide] = this.casc, due = this.still > 0.2 ? (!near.drawn || !wide.drawn ? 1 : f === 0 ? 2 : f === qk ? 3 : 0) : 0; if (!due) { G.lx.value.y = this.ready && near.drawn && wide.drawn ? this.str * (this.max === undefined ? 1 : this.max) : 0; return; }
    this.mat.uniforms.uTop.value = this.base + this.top;   // nothing above this height casts, measured in the world, not along the sun's slant
    const tgt = R.getRenderTarget(), eye = camera.position; G.lx.value.y = 0; scene.updateMatrixWorld();
    if (due === 1) { for (const c of this.casc) if (!c.drawn) this.whole(R, scene, eye, c); } else if (due === 2) this.whole(R, scene, eye, near); else this.part(R, scene, eye, wide);
    R.setRenderTarget(tgt);
    this.ready = this.casc.every((c) => c.drawn); G.lx.value.y = this.ready ? this.str * (this.max === undefined ? 1 : this.max) : 0;
  },
};
if (typeof window !== 'undefined') window.__sunShadow = SunShadow;
