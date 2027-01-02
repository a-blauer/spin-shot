// (NOTES 373) What a creature with a modifier wears, as real shapes on its own surface (they were flat pictures pinned to it):
// ice growing out of it, boils about to burst, tongues of flame, beads of blood circling, a coin or a bolt over its head, a
// skin of light round a shielded one. One instanced mesh for each kind of thing, filled every frame like the bodies.
import * as THREE from 'three';
import { toonMaterial, G as UNI } from './render.js';
import { BILLOWS } from './fxsolid.js';
import { FT } from './fxmat.js';
import { SORTS } from './sorts.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _z = new THREE.Vector3(), _u = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0);
let SCENE = null, SETS = {}, EYE = null;
const near = (x, y, z) => (EYE ? Math.min(1, Math.max(0, (Math.hypot(x - EYE.x, y - EYE.y, z - EYE.z) - 55) / 90)) : 1);   // right in front of the eye these shrink away, as the body thins out
// ---- shapes, each flat shaded with its colours in its corners
function build(fn) {
  const pos = [], nor = [], col = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const tri = (p, q, r, k, k2 = k, k3 = k) => { a.fromArray(q).sub(b.fromArray(p)); c.fromArray(r).sub(b); a.cross(c).normalize(); pos.push(...p, ...q, ...r); col.push(...k, ...k2, ...k3); for (let i = 0; i < 3; i++) nor.push(a.x, a.y, a.z); };
  fn(tri); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
const ring = (cx, cy, z, r, n, off = 0, lean = [0, 0]) => Array.from({ length: n }, (_, i) => { const t = ((i + off) / n) * 6.2832; return [cx + Math.cos(t) * r + lean[0] * z, cy + Math.sin(t) * r + lean[1] * z, z]; });
const SHAPES = {
  ice: () => build((T) => { for (const [x, y, r, h, lx, ly] of [[0, 0, 0.2, 1.15, 0.05, 0.1], [0.24, 0.05, 0.14, 0.72, 0.42, -0.05], [-0.2, 0.13, 0.13, 0.62, -0.4, 0.3], [-0.05, -0.23, 0.12, 0.5, 0, -0.5]]) { const A = ring(x, y, -0.12, r * 0.85, 5, 0, [lx, ly]), B = ring(x, y, h * 0.62, r, 5, 0, [lx, ly]), tip = [x + lx * h, y + ly * h, h], lo = [0.42, 0.68, 0.86], hi = [0.8, 0.95, 1]; for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; T(A[i], A[j], B[j], lo, lo, hi); T(A[i], B[j], B[i], lo, hi, hi); T(B[i], B[j], tip, hi, hi, [1, 1, 1]); } } }),
  boil: () => { const g = new THREE.IcosahedronGeometry(0.5, 1).toNonIndexed(), P = g.attributes.position, c = []; for (let i = 0; i < P.count; i++) { P.setZ(i, P.getZ(i) * 0.8 + 0.18); const h = P.getZ(i); c.push(1, h > 0.4 ? 0.86 : h > 0.15 ? 0.42 : 0.16, h > 0.4 ? 0.5 : 0.06); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g; },
  bud: () => { const g = SHAPES.boil(), c = g.attributes.color, P = g.attributes.position; for (let i = 0; i < c.count; i++) { const h = P.getZ(i); c.setXYZ(i, h > 0.4 ? 0.9 : 0.36, h > 0.4 ? 1 : 0.62, h > 0.4 ? 0.62 : 0.16); } return g; },
  bead: () => { const g = new THREE.IcosahedronGeometry(0.5, 1).toNonIndexed(), c = [], P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setY(i, y * 1.25 + (y > 0.3 ? 0.25 : 0)); c.push(0.72, 0.03, 0.08); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g; },
  shard: () => build((T) => { const R = ring(0, 0, 0, 0.2, 4), a = [0, 0, 0.62], b = [0, 0, -0.5], lo = [0.4, 0.16, 0.78], hi = [0.8, 0.58, 1]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; T(R[i], R[j], a, lo, lo, hi); T(R[j], R[i], b, hi, hi, lo); } }),
  coin: () => build((T) => { const n = 16, A = ring(0, 0, 0.07, 0.5, n), B = ring(0, 0, -0.07, 0.5, n), Ai = ring(0, 0, 0.07, 0.39, n), Bi = ring(0, 0, -0.07, 0.39, n), Af = ring(0, 0, 0.035, 0.37, n), Bf = ring(0, 0, -0.035, 0.37, n), g = [0.95, 0.7, 0.2], d = [0.62, 0.4, 0.1], h = [1, 0.88, 0.45]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; T(B[i], B[j], A[j], d); T(B[i], A[j], A[i], d); T(A[i], A[j], Ai[j], h); T(A[i], Ai[j], Ai[i], h); T(B[j], B[i], Bi[i], h); T(B[j], Bi[i], Bi[j], h); T(Ai[i], Ai[j], Af[j], d); T(Ai[i], Af[j], Af[i], d); T(Bi[j], Bi[i], Bf[i], d); T(Bi[j], Bf[i], Bf[j], d); T(Af[i], Af[j], [0, 0, 0.035], g); T(Bf[j], Bf[i], [0, 0, -0.035], g); }
    for (const s of [1, -1]) { const z = 0.075 * s, S = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.1 : 0.25, t = (i / 10) * 6.2832 + 1.5708; return [Math.cos(t) * r, Math.sin(t) * r, 0.03 * s]; }); for (let i = 0; i < 10; i++) { const j = (i + 1) % 10; if (s > 0) T(S[i], S[j], [0, 0, z], h); else T(S[j], S[i], [0, 0, z], h); } } }),
  bolt: () => build((T) => { const P = [[0.1, 0.75], [-0.3, 0.02], [-0.04, 0.02], [-0.14, -0.7], [0.3, 0.16], [0.05, 0.16], [0.26, 0.75]], f = [1, 0.86, 0.25], d = [0.85, 0.5, 0.08], tris = [[0, 1, 2], [0, 2, 5], [0, 5, 6], [2, 3, 4], [2, 4, 5]], z = 0.08; for (const [a, b, c] of tris) { T([...P[a], z], [...P[b], z], [...P[c], z], f); T([...P[c], -z], [...P[b], -z], [...P[a], -z], f); } for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; T([...P[i], z], [...P[i], -z], [...P[j], -z], d); T([...P[i], z], [...P[j], -z], [...P[j], z], d); } }),
  bubble: () => new THREE.IcosahedronGeometry(1, 4),
};
const GLOW = { boil: 0.55, bud: 0.4, shard: 0.5, bolt: 0.6, ice: 0.12, coin: 0.55 };
function bubbleMat() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uRnd: UNI.rnd, uT: FT }, vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vW; void main() { vP = position; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(instanceMatrix) * position); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `precision highp sampler3D; uniform sampler3D uRnd; uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vW;
      float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
      void main() { float f = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))); float a = abs(svn(vP * 2.6 + vec3(0.0, uT * 0.5, uT * 0.2)) * 2.0 - 1.0), v = smoothstep(0.14, 0.02, a), sweep = smoothstep(0.1, 0.0, abs(fract(vP.y * 0.5 - uT * 0.35) - 0.5));
        float rim = smoothstep(0.45, 1.0, f); vec3 c = mix(vec3(0.25, 0.62, 1.0), vec3(0.85, 0.97, 1.0), rim * 0.7 + v * 0.5); gl_FragColor = vec4(c, clamp(0.07 + rim * 0.62 + v * 0.34 * (0.4 + rim) + sweep * 0.12, 0.0, 0.85)); }` });
}
function set(type) {
  let S = SETS[type]; if (S) return S; S = SETS[type] = { n: 0, cap: 0, mesh: null, geo: SHAPES[type](), mat: type === 'bubble' ? bubbleMat() : toonMaterial({ vcol: true, instanced: true, glow: GLOW[type] || 0 }) }; grow(S, type === 'bubble' ? 12 : 48); return S;
}
function grow(S, cap) { const old = S.mesh, m = new THREE.InstancedMesh(S.geo, S.mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.renderOrder = 4; m.userData.noShadow = true; if (old) { m.instanceMatrix.array.set(old.instanceMatrix.array); SCENE.remove(old); old.dispose(); } S.mesh = m; S.cap = cap; SCENE.add(m); }
function put(type, m) { const e = m.elements, k = type === 'bubble' ? 1 : near(e[12], e[13], e[14]); if (k <= 0.03) return; if (k < 1) m.scale(_s.set(k, k, k)); const S = set(type); if (S.n >= S.cap) { if (S.cap > 700) return; grow(S, S.cap * 2); } m.toArray(S.mesh.instanceMatrix.array, S.n++ * 16); }

export const Affix = {
  // (NOTES 616) every sign there is, behind the loading screen: each was made when the first creature that wears it came into the picture
  ahead() { if (SCENE) for (const k in SHAPES) set(k); },
  init(scene) { for (const k in SETS) { const m = SETS[k].mesh; if (m.parent) m.parent.remove(m); m.dispose(); } SETS = {}; SCENE = scene; },
  begin(eye) { EYE = eye; for (const k in SETS) SETS[k].n = 0; if (BILLOWS.cur) BILLOWS.cur.rewind(); },
  end() { for (const k in SETS) { const S = SETS[k]; S.mesh.count = S.n; S.mesh.visible = S.n > 0; if (S.n) { S.mesh.instanceMatrix.clearUpdateRanges(); S.mesh.instanceMatrix.addUpdateRange(0, S.n * 16); S.mesh.instanceMatrix.needsUpdate = true; } } if (BILLOWS.cur) BILLOWS.cur.flush(); },
};
// places on a part's own surface, far from each other, facing out: found once for a part
export function spots(K, role) {
  if (K.spots) return K.spots; const g = K.geo, P = g.attributes.position, N = g.attributes.normal; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, H = Math.max(1, b.max.y - b.min.y), C = [], p = new THREE.Vector3(), n = new THREE.Vector3(), st = Math.max(1, Math.floor(P.count / 700)), arm = role !== 'Body' && role !== 'Head';
  for (let i = 0; i < P.count; i += st) { p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i).normalize(); const v = (p.y - b.min.y) / H; if (role === 'Head' ? n.y < 0.15 || v < 0.45 : arm ? v < 0.3 || n.y < -0.2 : v < 0.28 || n.y < -0.35) continue; C.push([p.clone(), n.clone()]); }
  const out = []; if (C.length) { let f0 = C[0], fs = -9; for (const c of C) { const v = c[1].z + (1 - Math.abs((c[0].y - b.min.y) / H - 0.66)) * 0.8; if (v > fs) { fs = v; f0 = c; } } out.push(f0); const want = arm ? 2 : role === 'Head' ? 3 : 8; while (out.length < want) { let best = null, bd = -1; for (const c of C) { let d = 1e9; for (const o of out) d = Math.min(d, c[0].distanceToSquared(o[0])); if (d > bd) { bd = d; best = c; } } if (!best || bd < 9) break; out.push(best); } }
  const W = Math.min(b.max.x - b.min.x, H, (b.max.z - b.min.z) * 1.3); return (K.spots = out.map(([q, m]) => ({ p: q, n: m, w: W })));
}
// B: the Body3D, posed; mats(P): that part's matrix in the world (shared, use it at once)
export function drawAffixes(B, mats, add, spr) {
  const T = B.time, sd = B.seed || 0, s = B.baseScale, has = (k) => B.mods.includes(k), wear = has('Frozen') || has('Volatile') || has('Splitting') || has('Blazing');
  const H = B.heightCm || 180, at = B.feet, beat = 0.5 + 0.5 * Math.sin(T * 9 + sd); let head = null, body = null, i = 0, peak = -1e9;
  for (let k = 0; k < B.parts.length; k++) {
    const P = B.parts[k], K = B.kind[k]; if (!K || !P.visible || P.fly) continue; const M = mats(P);
    if (P.role === 'Head') { head = _u.setFromMatrixPosition(M).clone(); if (!K.geo.boundingBox) K.geo.computeBoundingBox(); head.y = _p.set(0, K.geo.boundingBox.max.y, 0).applyMatrix4(M).y; } if (P.role === 'Body') { body = _p.setFromMatrixPosition(M).clone(); if (!K.geo.boundingBox) K.geo.computeBoundingBox(); peak = _p.set(0, K.geo.boundingBox.max.y, 0).applyMatrix4(M).y; }
    if (!wear || P.role.startsWith('Leg') || P.role.startsWith('Wing') || P.role === 'Tail') continue;
    for (const S of spots(K, P.role)) { const j = i++, hh = Math.abs(Math.sin(j * 12.9898 + sd * 78.233)) ; _q.setFromUnitVectors(Z, S.n);
      const lay = (type, z) => { _m.compose(S.p, _q, _s.set(z, z, z)); _m.premultiply(M); put(type, _m); };
      if (has('Frozen')) lay('ice', Math.max(7, S.w * (0.26 + 0.2 * hh)));
      if (has('Volatile') && j % 4 !== 3) lay('boil', Math.max(7, S.w * (0.24 + 0.16 * hh)) * (0.85 + 0.35 * (0.5 + 0.5 * Math.sin(T * 9 + sd + j))));
      if (has('Splitting') && j % 2 === 1) lay('bud', Math.max(5, S.w * (0.16 + 0.14 * hh)) * (0.7 + 0.5 * Math.abs(Math.sin(T * 2.2 + j * 1.7))));
      if (has('Blazing') && BILLOWS.cur && j % 2 === 1 && S.n.z < 0.7) { const t = (T * 1.7 + j * 0.37 + sd) % 1; _p.copy(S.p).applyMatrix4(M); _p.y += t * 34 * s; const d = EYE ? _p.distanceTo(EYE) : 1e4; if (d > 120) BILLOWS.cur.now(_p, Math.min(d * 0.16, (46 - 20 * t) * s * (0.7 + 0.5 * hh) * Math.min(1.7, S.w / 26)), (j * 0.37 + sd) % 1, T * 1.4 + j, t * 0.75, [1, 0.56, 0.16], 0.9 - 0.4 * t); }
    }
  }
  const c = body || _p.set(at.x, at.y + H * 0.5, at.z).clone(), top = head ? head.setY(Math.max(head.y, peak)) : c.clone().setY(Math.max(c.y, peak)), R = Math.max(26, (B.bodyR || 40) * 1.25);
  const orbit = (type, n, speed, z, r, bob) => { for (let k = 0; k < n; k++) { const a = T * speed + (k / n) * 6.2832 + sd; _p.set(c.x + Math.cos(a) * r, c.y + Math.sin(a * 1.6 + k) * bob, c.z + Math.sin(a) * r); _q.setFromAxisAngle(UP, -a + (type === 'shard' ? 0 : 0.5)); _m.compose(_p, _q, _s.set(z, z, z)); put(type, _m); } };
  if (has('Vampiric')) orbit('bead', 5, 2.2, 11 * s, R, H * 0.12);
  if (has('Darting')) orbit('shard', 4, 3.4, 26 * s, R * 1.1, H * 0.1);
  if (has('Gilded')) { _q.setFromAxisAngle(UP, T * 2.6 + sd); _m.compose(_p.set(top.x, top.y + 30 * s + Math.sin(T * 3) * 4 * s, top.z), _q, _s.setScalar(38 * s)); put('coin', _m); }
  if (has('Hasted')) { _q.setFromAxisAngle(UP, Math.sin(T * 2.2 + sd) * 0.7 + B.yaw3); _m.compose(_p.set(top.x, top.y + 34 * s, top.z), _q, _s.setScalar((32 + 3 * Math.sin(T * 22)) * s)); put('bolt', _m); }
  if (has('Shielded') && B.shieldOn) { const r = Math.max(R * 1.45, H * 0.6); _q.identity(); _m.compose(_p.set(at.x, at.y + H * 0.5, at.z), _q, _s.set(r, Math.max(r, H * 0.64), r)); put('bubble', _m); }
  if (has('Blazing')) spr(at.x, at.y + 14 * s, at.z, 150 * s, 60 * s, 1, 0.4, 0.05, 0.5 + Math.sin(T * 9) * 0.12); if (has('Volatile')) spr(c.x, c.y, c.z, (100 + beat * 50) * s, (100 + beat * 50) * s, 1, 0.16, 0.06, 0.35 + beat * 0.3);
}
SORTS.push(() => { const g = SHAPES.bolt(); return [bubbleMat(), toonMaterial({ vcol: true, instanced: true, glow: 0.5 }), toonMaterial({ vcol: true, instanced: true })].map((m) => new THREE.InstancedMesh(g, m, 1)); });
