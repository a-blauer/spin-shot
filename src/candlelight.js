// (NOTES 611) What the windows of the Candle Cathedral throw on its floor: the moon stands on one side of it (ch8_candle.js MOONWAY), and its light falls through the glass, color by color, across the nave; you can see the way it comes, in the dust.
// Two shapes for the whole church, added to what is there: no lamp, no shadow. And the crown that hangs over the choir on three chains.
import * as THREE from 'three';
import * as P from './props_church.js';
import { FLOOR, NAVE0, SCREENY, MOONWAY } from './ch8_candle.js';

const S_ = (w) => ((w & 255) / 255) ** 2.2, rgb = (h) => [S_(h >> 16), S_(h >> 8), S_(h)], GL = { nave: [680, 2400, 3020, 400] };
const VS = 'attribute vec4 aC; attribute float aS; varying vec4 vC; varying vec3 vW; void main() { vC = aC; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', mk = (o, fs) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 1 }, uT: { value: 0 } }, vertexShader: VS, fragmentShader: fs, ...o });
const floorMat = () => mk({ polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }, 'varying vec4 vC; varying vec3 vW; uniform float uK; void main() { gl_FragColor = vec4(vC.rgb, clamp(0.30 * uK, 0.0, 0.6)); }');
const shaftMat = () => mk({ blending: THREE.AdditiveBlending }, 'varying vec4 vC; varying vec3 vW; uniform float uK; uniform float uT; void main() { float a = sin(vW.x * 0.0062 + uT * 0.21) * sin(vW.y * 0.0049 - uT * 0.16) * sin(vW.z * 0.0071 + uT * 0.12), c = distance(cameraPosition, vW), d = (0.78 + 0.5 * a) * smoothstep(60.0, 460.0, c) * (1.0 - 0.97 * smoothstep(1800.0, 4600.0, c)); gl_FragColor = vec4(vC.rgb * vC.a * uK * 0.30 * d, 1.0); }');
// every window on the moon's side: where it is in the level, what its glass is (P.glass), how deep in the wall
function windows() {
  const L = []; for (let i = 0; i < 6; i++) { const y = NAVE0 + (i + 0.5) * P.BAY, k = i % 3; L.push({ x: -P.NAVE.x, y, g: P.CW, k, h: 0 }); L.push({ x: -P.NAVE.wall, y, g: P.AW, k: (k + 1) % 3, h: 0 }); }
  for (let i = 0; i < 4; i++) { const y = SCREENY + 190 + (i + 0.5) * P.CHOIR.w, k = (i * 2) % 3; for (const j of [0, 1]) L.push({ x: -2950, y: y + (j ? 300 : -300), g: P.CL, k: (k + j) % 3, h: 0 }); } return L;
}
export class WindowLight {
  constructor(Ru) {
    this.R = Ru; const c = Ru.A.c, pos = [], col = [], sh = [], idx = [], d = MOONWAY, loc = [d[1], -d[0], d[2]], Z = FLOOR + 30, vert = (x, y, z, r, a, s) => { pos.push(c[0] + x, z, c[1] + y); col.push(r[0], r[1], r[2], a); sh.push(s); return pos.length / 3 - 1; };
    for (const W of windows()) {
      // its front looks to +x here (the map turns it by 90): what is (lx, ly) in its own frame is (x - ly, y + lx) in the level
      const [w, zs, hs, rise] = W.g, to = (q) => [W.x - q[1], W.y + q[0]]; let R = 0, G = 0, B = 0, n = 0;
      for (const [q, h] of P.glassFall(w, zs, hs, rise, W.k, loc, 30)) { const r = rgb(h); R += r[0]; G += r[1]; B += r[2]; n++; const mx = q.reduce((a, p) => a + p[0], 0) / q.length, my = q.reduce((a, p) => a + p[1], 0) / q.length, V = q.map((p) => { const [x, y] = to([mx + (p[0] - mx) * 0.96, my + (p[1] - my) * 0.96]); return vert(x, y, Z, r, 1, 0); }); for (let i = 1; i + 1 < V.length; i++) idx.push(V[0], V[i], V[i + 1]); }
      // the way it comes: a few sheets from side to side of the window down to the floor; each so faint that only all of them together are light
      const m = [R / n, G / n, B / n].map((v) => 0.5 * v + 0.25 * (R + G + B) / n / 1.5), K = 7, t = (z) => (z - 30) / -loc[2]; for (let i = 0; i < K; i++) { const u = (i / (K - 1) - 0.5) * w * 0.86, top = hs + rise * (1 - Math.abs(u) / (w / 2)) * 0.8, f = (1 - 0.55 * Math.abs(i / (K - 1) - 0.5) * 2), at = (z, k) => { const q = t(z) * k, [x, y] = to([u + loc[0] * q, loc[1] * q]); return [x, y, z + loc[2] * q]; }, N = 5, L = []; for (let j = 0; j <= N; j++) { const k = j / N, a = f * (0.9 * (1 - k) ** 0.7 + 0.06); const A = at(top, k), b = at(zs, k); L.push([vert(A[0], A[1], A[2] + FLOOR, m, a * 0.52, 1), vert(b[0], b[1], b[2] + FLOOR, m, a * 0.52, 1)]); } for (let j = 0; j < N; j++) idx.push(L[j][0], L[j][1], L[j + 1][1], L[j][0], L[j + 1][1], L[j + 1][0]); }
    }
    const o = Ru.root.position, geo = (q) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', P3); g.setAttribute('aC', C4); g.setAttribute('aS', S1); g.setIndex(q); return g; }, P3 = new THREE.Float32BufferAttribute(pos, 3), C4 = new THREE.Float32BufferAttribute(col, 4), S1 = new THREE.Float32BufferAttribute(sh, 1), fl = [], up = []; for (let i = 0; i < idx.length; i += 3) (sh[idx[i]] ? up : fl).push(idx[i], idx[i + 1], idx[i + 2]);
    this.L = [[fl, floorMat()], [up, shaftMat()]].map(([q, mt], i) => { const m = new THREE.Mesh(geo(q), mt); m.frustumCulled = false; m.userData.noShadow = true; m.renderOrder = 3 + i; m.position.set(-o.x, -o.y, -o.z); Ru.root.add(m); Ru.own.push(mt); return m; });
  }
  tick(dt, k = 1) { for (const m of this.L) { const u = m.material.uniforms; u.uT.value += dt; u.uK.value = k; } }
  dispose() { for (const m of this.L) m.geometry.dispose(); }
}
void GL;
