// (NOTES 606) What the graphics card has to be told about each creature in the picture: where its parts are, its colours, whether it is hit or burning. It used to be told part by part, seven little lists for each part of each kind in
// each of its four steps of detail: with a full screen over six hundred messages a picture, and that, not the drawing, was what made a crowd slow. Now it is all written one after another into one picture of numbers, sent once; the
// creatures are drawn whole (body3d.js, folk.js), all of a kind at the same step of detail in one go, and each looks up its own place in it
import * as THREE from 'three';

const W = 1024;      // numbers lie four to a dot, this many dots to a row
export const Book = {
  n: 0, rows: 0, data: new Float32Array(0), tex: null, u: { value: null },
  begin() { this.n = 0; },
  // room for so many dots, one after another: where they begin. (data may be another array afterwards: fetch it after this)
  take(k) { const a = this.n; this.n = a + k; if (this.n > this.rows * W) this.grow(); return a; },
  grow() {
    const rows = Math.max(12, Math.ceil(this.n / W * 1.35 / 4) * 4), d = new Float32Array(W * rows * 4); d.set(this.data); this.data = d; this.rows = rows; if (this.tex) this.tex.dispose();
    const t = new THREE.DataTexture(d, W, rows, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; this.tex = t; this.u.value = t;
  },
  // who is drawn with one mesh: their places in the book, listed in the book as well. The mesh carries where its list begins as its own place in the world: that is the one number three.js sends along with each thing it draws
  list(m, L, n) { const o = this.take((n + 3) >> 2), D = this.data; for (let i = 0; i < n; i++) D[o * 4 + i] = L[i]; m.matrixWorld.elements[12] = m.matrix.elements[12] = o * 4; },
  end() { if (!this.n || !this.tex) return; const t = this.tex, r = Math.ceil(this.n / W); t.clearUpdateRanges(); if (r * 3 < this.rows) for (let i = 0; i < r; i++) t.addUpdateRange(i * W * 4, W * 4); t.needsUpdate = true; },      // (little in it: only the rows that are used)
};
Book.grow();
export const BOOK_GLSL = /* glsl */`
      uniform highp sampler2D uBook; vec4 bk(int i) { return texelFetch(uBook, ivec2(i & ${W - 1}, i >> ${Math.log2(W)}), 0); }
      int mine() { int a = int(modelMatrix[3].x + 0.5) + gl_InstanceID; return int(bk(a >> 2)[a & 3] + 0.5); }`;
// a mesh that is drawn so
export function bookMesh(geo, mat, shadow = false) {
  const m = new THREE.Mesh(geo, mat); geo.instanceCount = 0; if (!geo.boundingSphere || geo.boundingSphere.radius < 1e6) geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
  m.frustumCulled = false; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.renderOrder = 3; m.userData.noShadow = true; m.userData.book = true; m.visible = false; return m;
}
