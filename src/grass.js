// The turf (NOTES 364): tufts of grass and wild flowers over every lawn, meadow and wood floor. Nothing is placed by hand:
// when a place is first shown its ground is drawn once from straight above (only what lies within a hand of the floor, flat
// colours, no light), and wherever that picture is green, and the walking grid is open, tufts are sown in the ground's own
// colour. So paths, floors, water, beds and yards stay bare, and a tuft always matches the turf it stands on.
// Drawn in square tiles (culled by the camera), thinner past TILE_FAR, sunk into the ground past the shader's far edge.
import * as THREE from 'three';
import { toonMaterial, G as UNI } from './render.js';

const RES = 1024, TILE = 1300, NEAR = 2300, FAR = 4400;
let capMat = null, matG = null, matP = null, geoG = null, geoF = null, geoP = null;
const BARE = new Set(['hold', 'cata']);   // stone floors from wall to wall: nothing is strewn there
const DRY = new Set(['sporefall', 'abbey', 'garden', 'root']);   // dead country: dry stalks stand in the bare earth
// one tuft: five bent blades. color.r how far up the blade, color.b 1 for leaf (0 for a flower's head, coloured in the shader)
function tuft(flower) {
  const pos = [], col = [], nor = [], idx = [], B = flower ? 3 : 6; let sd = flower ? 5 : 1; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; R(); R();
  for (let i = 0; i < B; i++) {
    const a = (i / B) * Math.PI * 2 + R() * 0.8, r = R() * 9, L = (flower ? 0.75 : 0.62) + R() * 0.38, w = 1.9 + R() * 1.1, lean = 0.22 + R() * 0.5, ca = Math.cos(a), sa = Math.sin(a), bx = ca * r, bz = sa * r, b0 = pos.length / 3;
    const P = (t, s) => { const o = lean * t * t * 20, y = L * t * (1 - lean * 0.25 * t), ww = w * (1 - t * 0.92) * s; pos.push(bx + ca * o - sa * ww, y, bz + sa * o + ca * ww); col.push(t, 0, 1); nor.push(ca, 0.4, sa); };
    P(0, -1); P(0, 1); P(0.55, -1); P(0.55, 1); P(1, 0); idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2, b0 + 2, b0 + 3, b0 + 4);
  }
  if (flower) for (let i = 0; i < 2; i++) { const a = i * 2.6 + 0.4, hx = Math.cos(a) * 5, hz = Math.sin(a) * 5, hy = 0.8 + i * 0.16, b0 = pos.length / 3, S = 3.4;
    pos.push(hx, hy + 0.03, hz); col.push(1, 0, 0); nor.push(0, 1, 0); for (let k = 0; k < 6; k++) { const t = (k / 6) * Math.PI * 2; pos.push(hx + Math.cos(t) * S, hy, hz + Math.sin(t) * S); col.push(1, 0, 0); nor.push(0, 1, 0); idx.push(b0, b0 + 1 + ((k + 1) % 6), b0 + 1 + k); }
    pos.push(hx - 0.4, 0, hz, hx + 0.4, 0, hz); col.push(0, 0, 1, 1, 0, 1); nor.push(0, 1, 0, 0, 1, 0); idx.push(b0, b0 + 7, b0 + 8); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
// a few loose stones (NOTES 371): two broken lumps with flat tops and a couple of chips by them, flat shaded, open underneath
function grit() {
  const pos = [], nor = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let sd = 77; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; R(); R();
  const tri = (p, q, r) => { a.fromArray(q).sub(b.fromArray(p)); c.fromArray(r).sub(b); a.cross(c).normalize(); pos.push(...p, ...q, ...r); for (let i = 0; i < 3; i++) nor.push(a.x, a.y, a.z); };
  for (const [x, z, r, h, top] of [[0, 0, 7.4, 5.2, 0.62], [13, 5, 4.6, 3.4, 0.55], [-9, 9, 2.6, 2, 0], [5, -12, 2, 1.5, 0]]) {
    const n = top ? 5 : 4, lo = [], hi = [], t0 = R() * 6; for (let i = 0; i < n; i++) { const t = t0 - (i / n) * Math.PI * 2 + (R() - 0.5) * 0.5, k = r * (0.8 + R() * 0.4); lo.push([x + Math.cos(t) * k, -0.6, z + Math.sin(t) * k]); hi.push([x + Math.cos(t) * k * top + (R() - 0.5), h * (0.85 + R() * 0.3), z + Math.sin(t) * k * top + (R() - 0.5)]); }
    if (!top) { for (let i = 0; i < n; i++) tri(lo[i], lo[(i + 1) % n], [x, h, z]); continue; }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(lo[i], lo[j], hi[j]); tri(lo[i], hi[j], hi[i]); } for (let i = 1; i < n - 1; i++) tri(hi[0], hi[i], hi[i + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(pos.map(() => 1), 3)); return g;
}
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export class Turf {
  constructor(game) { this.g = game; this.places = new Map(); this.cur = null; this.root = new THREE.Group(); game.scene.add(this.root); this.dens = 1; }
  // the ground of a place from above: [cx, cz] its middle, half sizes, y0 its floor. -> Uint8Array RGBA
  capture(cx, cz, hx, hz, y0) {
    const R = this.g.renderer, scene = this.g.scene;
    if (!capMat) capMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: true, vertexShader: `varying vec3 vC; varying float vY; void main() { vec4 p = vec4(position, 1.0); vC = color;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vC *= instanceColor;
        #endif
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * p; }`, fragmentShader: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }' });
    capMat.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], uv1: [0, 0] };
    const rt = new THREE.WebGLRenderTarget(RES, RES, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), cam = new THREE.OrthographicCamera(-hx, hx, hz, -hz, 1, 60);
    cam.position.set(cx, y0 + 21, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, y0 - 100, cz); cam.updateMatrixWorld();   // from 20 above the floor down: what stands on it is cut through at the foot
    const hid = []; scene.traverseVisible((m) => { if (!(m.isMesh || m.isPoints || m.isLine || m.isSprite)) return; if (!m.isInstancedMesh || !(m.userData.chunk >= 0) || (m.material.uniforms && m.material.uniforms.map)) hid.push(m); }); for (const m of hid) m.visible = false;
    const om = scene.overrideMaterial, ac = R.autoClear, tg = R.getRenderTarget(), cc = new THREE.Color(), ca = R.getClearAlpha(); R.getClearColor(cc);
    scene.overrideMaterial = capMat; R.autoClear = true; R.setClearColor(0x000000, 0); R.setRenderTarget(rt); R.render(scene, cam);
    const px = new Uint8Array(RES * RES * 4); R.readRenderTargetPixels(rt, 0, 0, RES, RES, px);
    R.setRenderTarget(tg); scene.overrideMaterial = om; R.autoClear = ac; R.setClearColor(cc, ca); for (const m of hid) m.visible = true; rt.dispose(); return px;
  }
  sow(key, cx, cz, hx, hz, y0, opt = {}) {
    const g = this.g, TR = opt.terrain || null, pic = TR ? TR.pixels() : null, px = pic ? pic.px : this.capture(cx, cz, hx, hz, y0), step = opt.step || 47, tiles = new Map(), C = new THREE.Color();
    const at = pic ? (x, z) => { const u = Math.floor((x - cx + pic.X) / (2 * pic.X) * pic.w), v = Math.floor((z - cz + pic.Y) / (2 * pic.Y) * pic.h); return u < 1 || v < 1 || u >= pic.w - 1 || v >= pic.h - 1 || TR.slope(x - cx, z - cz) > 0.62 || (TR.land && !TR.land(x - cx, z - cz)) ? -1 : (v * pic.w + u) * 4; } : (x, z) => { const u = Math.floor(((x - cx + hx) / (2 * hx)) * RES), v = Math.floor(((cz + hz - z) / (2 * hz)) * RES); if (u < 1 || v < 1 || u >= RES - 1 || v >= RES - 1) return -1; return (v * RES + u) * 4; };
    const turf = (i) => { if (i < 0 || px[i + 3] < 128) return false; const r = px[i], G = px[i + 1], b = px[i + 2]; return G > r * 1.03 && G > b * 1.22 && G > 44; };
    let n = 0;
    for (let z = cz - hz + step; z < cz + hz; z += step) for (let x = cx - hx + step; x < cx + hx; x += step) {
      const h1 = hash(x * 0.013, z * 0.017), h2 = hash(z * 0.011 + 3, x * 0.019), X = x + (h1 - 0.5) * step * 1.1, Z = z + (h2 - 0.5) * step * 1.1;
      // meadows and mown places: the turf comes in drifts, thick here and thin there
      const drift = Math.sin(X * 0.0031 + Z * 0.0017) + Math.sin(Z * 0.0043 - X * 0.0023 + 1.3) + Math.sin((X + Z) * 0.0091) * 0.5; if (hash(X, Z) > 0.62 + drift * 0.16) continue;
      const i = at(X, Z); if (!turf(i) || !turf(at(X + 16, Z)) || !turf(at(X - 16, Z)) || !turf(at(X, Z + 16)) || !turf(at(X, Z - 16))) continue;
      if (!opt.nonav) { const [ix, iy] = g.cellOf(X, Z); if (g.navValid(ix, iy) && !g.navFree(ix, iy) && Math.abs(X - cx) < opt.px && Math.abs(Z - cz) < opt.pz) { const f = hash(X * 3.1, Z * 1.7); if (f > 0.5) continue; } }
      const fl = hash(X * 0.7, Z * 0.9) < (opt.flowers ?? 0.03) * (drift > 0.4 ? 3 : 0.6), k = Math.floor(X / TILE) + ',' + Math.floor(Z / TILE) + (fl ? 'f' : 'g'); let T = tiles.get(k); if (!T) tiles.set(k, (T = { fl, L: [] }));
      T.L.push(X, Z, px[i] / 255, px[i + 1] / 255, px[i + 2] / 255, h1, h2); n++;
    }
    // bare earth: loose stones, and dry stalks in dead country. Only where the ground is one even tone for a pace all round, so never on setts, planks or flags
    if (!opt.bare) { const st = 88, even = (X, Z) => { const o = at(X, Z); if (o < 0 || px[o + 3] < 128 || turf(o)) return -1; let m = 0; for (const [dx, dz] of [[24, 0], [-24, 0], [0, 24], [0, -24], [15, 15], [-15, -15], [40, -9], [-40, 9]]) { const i = at(X + dx, Z + dz); if (i < 0 || px[i + 3] < 128) return -1; m = Math.max(m, Math.abs(px[i] - px[o]), Math.abs(px[i + 1] - px[o + 1]), Math.abs(px[i + 2] - px[o + 2])); } return m > 16 ? -1 : o; };
      for (let z = cz - hz + st; z < cz + hz; z += st) for (let x = cx - hx + st; x < cx + hx; x += st) {
        const h1 = hash(x * 0.021 + 5, z * 0.013), h2 = hash(z * 0.019 + 8, x * 0.011), X = x + (h1 - 0.5) * st, Z = z + (h2 - 0.5) * st, drift = Math.sin(X * 0.0047 - Z * 0.0021) + Math.sin(Z * 0.0061 + X * 0.0033 + 2) + Math.sin((X - Z) * 0.013) * 0.6; if (hash(X, Z) > 0.3 + drift * 0.17) continue;
        const i = even(X, Z); if (i < 0 || (opt.wet && px[i + 2] > px[i] * 0.98)) continue; if (Math.abs(X - cx) < opt.px && Math.abs(Z - cz) < opt.pz) { const [ix, iy] = g.cellOf(X, Z); if (g.navValid(ix, iy) && !g.navFree(ix, iy)) continue; }   /* not on water or under things */
        const dry = opt.dry && hash(X * 1.9, Z * 0.7) < 0.62, k = Math.floor(X / TILE) + ',' + Math.floor(Z / TILE) + (dry ? 'g' : 'p'), l = (px[i] + px[i + 1] + px[i + 2]) / 765, sh = dry ? 1.1 + h2 * 0.5 : 1.04 + h1 * 0.36, q = dry ? 0.1 : 0.55;
        let T = tiles.get(k); if (!T) tiles.set(k, (T = { p: !dry, L: [] })); T.L.push(X, Z, (px[i] / 255 * (1 - q) + l * q + (dry ? 0.05 : 0.02)) * sh, (px[i + 1] / 255 * (1 - q) + l * q + (dry ? 0.03 : 0.015)) * sh, (px[i + 2] / 255 * (1 - q) + l * q + 0.01) * sh, h1, h2); n++;
      } }
    if (!matG) { matG = toonMaterial({ double: true, vcol: true, surface: true, grass: true }); geoG = tuft(false); geoF = tuft(true); geoP = grit(); matP = toonMaterial({ vcol: true, surface: true }); }
    const grp = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(); grp.userData.tiles = [];
    for (const T of tiles.values()) { const L = T.L, c = L.length / 7, m = new THREE.InstancedMesh(T.p ? geoP : T.fl ? geoF : geoG, T.p ? matP : matG, c), ord = Array.from({ length: c }, (_, i) => i).sort((a, b) => hash(a, 7) - hash(b, 7));   // shuffled, so a thinner tile is thinner all over
      let mx = 0, mz = 0; ord.forEach((o, j) => { const i = o * 7, hgt = (opt.tall || 24) * (0.6 + 0.75 * L[i + 5]) * (T.fl ? 1.15 : 1), s = 0.8 + L[i + 6] * 0.7; Q.setFromAxisAngle(U, L[i + 5] * 40); if (T.p) { const u = 0.55 + L[i + 5] * L[i + 6] * 1.7; S.set(u, u * (0.8 + L[i + 6] * 0.4), u); } else S.set(s, hgt, s); M.compose(P.set(L[i], (TR ? TR.H(L[i], L[i + 1]) : y0) - 0.5, L[i + 1]), Q, S); m.setMatrixAt(j, M); const v = 0.92 + L[i + 6] * 0.16; m.setColorAt(j, C.setRGB(L[i + 2] * v, L[i + 3] * v, L[i + 4] * v, THREE.NoColorSpace)); mx += L[i]; mz += L[i + 1]; });
      m.userData.noShadow = true; m.computeBoundingSphere(); m.userData.at = [mx / c, mz / c]; m.userData.full = c; m.userData.far = T.p ? 2700 : FAR; m.matrixAutoUpdate = false; grp.add(m); grp.userData.tiles.push(m); }
    grp.userData.n = n; this.root.add(grp); this.places.set(key, grp); return grp;
  }
  // which place is shown, and how thick its near and far tiles are for this eye. lv: the quality notch (0 best .. 4 none)
  tick(cam, lv = 0) {
    const g = this.g, w = g.world, inV = !!(g.villageRT && g.villageRT.on), D = g.descent, A = !inV && D && D.A ? D.A() : null;
    const key = inV ? 'v' : A && A.dest && A.turf !== false && !(A.dest.behemoth && A.dest.behemoth !== 'sisters') ? 'a' + D.arena : '';   /* nothing grows where the Behemoths are kept, but on Bloom's half of the crown */ if (lv >= 4 || !key) { this.root.visible = false; return; } this.root.visible = true;
    if (key !== this.cur) { this.cur = key; for (const [k, G] of [...this.places]) { G.visible = k === key; if (k !== key && k !== 'v') { for (const m of G.userData.tiles || []) m.dispose(); this.root.remove(G); this.places.delete(k); } }
      if (!this.places.has(key)) { this.wait = 2; } }
    if (!this.places.has(key)) { if (this.wait-- > 0) return;   // after the place's own pieces are up
      try { if (inV) this.sow(key, g.villageRT.A.c[0], g.villageRT.A.c[1], 5200, 5200, 0, { px: 1e9, pz: 1e9, nonav: true, bare: true, flowers: 0.05, tall: 22 }); else this.sow(key, A.c[0], A.c[1], A.hx + 1500, A.hy + 1500, 0, { px: A.hx, pz: A.hy, bare: BARE.has(A.dest.key), dry: DRY.has(A.dest.key), wet: A.dest.key !== 'caves' && A.dest.key !== 'mine', terrain: A.terrain || null, ...(A.turf || {}) }); } catch (e) { console.warn('turf', e); this.places.set(key, new THREE.Group()); }
    }
    const G = this.places.get(key), T = G.userData.tiles; if (!T) return; const k = [1, 0.75, 0.5, 0.28][lv] ?? 1, cx = cam.position.x, cz = cam.position.z;
    for (const m of T) { const d = Math.hypot(m.userData.at[0] - cx, m.userData.at[1] - cz); m.visible = d < m.userData.far + TILE * 0.7; if (m.visible) m.count = Math.ceil(m.userData.full * k * (d < NEAR ? 1 : 0.55)); }
  }
  dispose() { for (const G of this.places.values()) for (const m of G.userData.tiles || []) m.dispose(); this.places.clear(); }
}
void UNI;
