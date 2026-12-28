// (NOTES 364) Many small still pieces drawn as one: every plain painted piece under a group is baked into a single mesh per kind
// of paint (its place and colour go into the corners). Only for things none of whose pieces move or change on their own.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { thin } from './lod.js';
export function bakeStatic(root, opt = {}) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), buckets = new Map(), gone = [];
  root.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.children.length || m.userData.keep || !m.geometry.attributes.normal) return; for (let p = m; p && p !== root.parent; p = p.parent) if (!p.visible || (p !== root && p.userData.apart)) return;
    const u = m.material && m.material.uniforms; if (!u || !u.uColor || !u.sunDir || u.map || m.material.transparent) return;
    const D = m.material.defines || {}, k = [u.uGlow.value, m.material.side, D.LX_RIM ? 1 : 0, D.LX_SURF ? 1 : 0, m.renderOrder].join('|'); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(m); });
  for (const [k, L] of buckets) { if (L.length < 2) continue; const [glow, side, rim, surf, ro] = k.split('|').map(Number); let n = 0; for (const m of L) n += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0; const any = (k2) => L.some((m) => m.geometry.attributes[k2]), cut = any('aCut') ? new Int16Array(n * 4) : null, mat_ = any('aMat') ? new Uint8Array(n * 4) : null;   /* (NOTES 526) the marks of the tool go with them */
    for (const m of L) { M.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(M); const G = m.geometry, P = G.attributes.position, N = G.attributes.normal, I = G.index, c = m.material.uniforms.uColor.value, C = m.material.vertexColors ? G.attributes.color : null, flip = M.determinant() < 0, cnt = I ? I.count : P.count;
      for (let i = 0; i < cnt; i++) { const j0 = flip ? i - (i % 3) + [0, 2, 1][i % 3] : i, j = I ? I.getX(j0) : j0; v.fromBufferAttribute(P, j).applyMatrix4(M); pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z; { const q = o / 3 * 4, A = G.attributes.aCut, B = G.attributes.aMat; if (cut && A) for (let e = 0; e < 4; e++) cut[q + e] = A.array[j * 4 + e]; if (mat_ && B) for (let e = 0; e < 4; e++) mat_[q + e] = B.array[j * 4 + e]; } v.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z; col[o] = c.r * (C ? C.getX(j) : 1); col[o + 1] = c.g * (C ? C.getY(j) : 1); col[o + 2] = c.b * (C ? C.getZ(j) : 1); o += 3; }
      gone.push(m); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (cut) g.setAttribute('aCut', new THREE.BufferAttribute(cut, 4)); if (mat_) g.setAttribute('aMat', new THREE.BufferAttribute(mat_, 4));
    if (opt.thin && n > 6000) g.setIndex(thin(g, opt.thin));
    const mat = toonMaterial({ glow, vcol: true, rim: !!rim, surface: !!surf }); mat.side = side; if (opt.material) opt.material(mat, glow); const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = ro; root.add(mesh); }
  for (const m of gone) m.removeFromParent(); return root;
}
