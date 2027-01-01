// (NOTES 578) The goblins who sit in the stands of the Bowl: the game's own goblins (folk.js) in a pose, frozen: what crowd.py makes small. window.__bake(name, stance, t, lod, skin, cloth) -> { pos, col, idx }
import * as THREE from 'three';
import { Atlas } from '../../src/render.js';
import { setParts } from '../../src/puppet.js';
import { loadFolk, FOLK, NB } from '../../src/folk.js';
import { Body3D, bodies3dInit } from '../../src/body3d.js';
import * as TR from '../../src/props_throne.js';
import { fistShape } from '../../src/goldfist.js';
import { HEADS } from '../../src/king.js';
import { Headless, SIZE } from '../../src/boss_knight.js';
import { Tallow } from '../../src/boss_tallow.js';
import { TSZ, CROWN, SHOULD } from '../../src/tallow.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
// (NOTES 607) the headless knight on his horse, in the middle of one of the things they do (stance: its name, T: how far into it)
const ride = async (stance, T, lod) => {
  await loadFolk('bon2'); const B = { time: 0, hurtT: 0, feet: V3(), yaw3: 0, baseScale: SIZE, parts: [] }, Q = new Headless(B), dt = 1 / 60; Q.floor = () => 0; Q.look = V3(0, 300, 3000); for (let i = 0; i < 40; i++) Q.tick(dt); for (let t = 0; t < T; t += dt) { Q.set({ n: stance, t }); Q.tick(dt); } const pos = [], col = [], idx = [];
  for (const [name, g, root] of [['Cinder', Q.g, Q.rootH], ['Knight', Q.k, Q.rootK]]) { const D = new Float32Array(NB * 12); g.write(D, 0, root); const S = FOLK.get(name).skins[lod], P = S.position.array, C = S.color.array, Bi = S.aBi.array, Bw = S.aBw.array, n = P.length / 3, o0 = pos.length / 3; for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2]; for (let j = 0; j < 4; j++) { const w = Bw[i * 4 + j] / 255; if (!w) continue; const o = Bi[i * 4 + j] * 12; x += w * (D[o] * a + D[o + 1] * b + D[o + 2] * c + D[o + 3]); y += w * (D[o + 4] * a + D[o + 5] * b + D[o + 6] * c + D[o + 7]); z += w * (D[o + 8] * a + D[o + 9] * b + D[o + 10] * c + D[o + 11]); } pos.push(x, y, z); col.push(C[i * 4] / 255, C[i * 4 + 1] / 255, C[i * 4 + 2] / 255); } for (const k of S.index.array) idx.push(o0 + k); }
  return { pos, col, idx, n: pos.length / 3, tris: idx.length / 3, kinds: [], lods: [] };
};
// (NOTES 611) Father Tallow with every wick of him lit
const wax = async (stance, T, lod) => {
  await loadFolk('wax2'); const B = { time: 0, hurtT: 0, feet: V3(), yaw3: 0, baseScale: TSZ, parts: [] }, Q = new Tallow(B), dt = 1 / 60; Q.floor = () => 0; for (let i = 0; i < 60; i++) Q.tick(dt); for (let t = 0; t < T; t += dt) { Q.set(stance ? { n: stance, t } : null); Q.tick(dt); } const pos = [], col = [], idx = [];
  for (const [name, g, root] of [['Tallow', Q.g, Q.root], ['TalHandL', Q.h[0], Q.hr[0]], ['TalHandR', Q.h[1], Q.hr[1]]]) { const D = new Float32Array(NB * 12); g.write(D, 0, root); const S = FOLK.get(name).skins[lod], P = S.position.array, C = S.color.array, Bi = S.aBi.array, Bw = S.aBw.array, n = P.length / 3, o0 = pos.length / 3; for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2]; for (let j = 0; j < 4; j++) { const w = Bw[i * 4 + j] / 255; if (!w) continue; const o = Bi[i * 4 + j] * 12; x += w * (D[o] * a + D[o + 1] * b + D[o + 2] * c + D[o + 3]); y += w * (D[o + 4] * a + D[o + 5] * b + D[o + 6] * c + D[o + 7]); z += w * (D[o + 8] * a + D[o + 9] * b + D[o + 10] * c + D[o + 11]); } pos.push(x, y, z); col.push(C[i * 4] / 255, C[i * 4 + 1] / 255, C[i * 4 + 2] / 255); } for (const k of S.index.array) idx.push(o0 + k); }
  const fire = (p, r, h) => { const o = pos.length / 3; for (const [y, w, c] of [[0, 0.5, [1, 0.72, 0.28]], [0.3, 1, [1, 0.62, 0.16]], [1, 0, [1, 0.42, 0.08]]]) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; pos.push(p.x + Math.cos(a) * r * w, p.y + h * y, p.z + Math.sin(a) * r * w); col.push(...c); } for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const a = o + j * 5 + i, b = o + j * 5 + (i + 1) % 5; idx.push(a, a + 5, b, b, a + 5, b + 5); } };
  for (const q of CROWN) fire(Q.g.on(3, V3(...q), Q.root, V3()), 11, 46); for (const q of SHOULD) fire(Q.g.on(2, V3(...q), Q.root, V3()), 8, 34); for (const a of [0, 1]) for (let f = 0; f < 5; f++) fire(Q.h[a].tip(f, Q.hr[a], V3()), 7, 30);
  return { pos, col, idx, n: pos.length / 3, tris: idx.length / 3, kinds: [], lods: [] };
};
window.__bake = async (name, stance, T, lod, skin, cloth, yaw = 0) => {
  if (name === 'Ride13') { if (!Atlas.tex.x) { const d = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1); Atlas.meta = new Proxy({}, { get: () => ({ atlas: 'x', u0: 0, v0: 0, u1: 1, v1: 1 }) }); Atlas.tex.x = d; setParts([]); bodies3dInit(new THREE.Scene()); } return ride(stance, T, lod); }
  if (name === 'Tallow') { if (!Atlas.tex.x) { const d = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1); Atlas.meta = new Proxy({}, { get: () => ({ atlas: 'x', u0: 0, v0: 0, u1: 1, v1: 1 }) }); Atlas.tex.x = d; setParts([]); bodies3dInit(new THREE.Scene()); } return wax(stance, T, lod); }
  if (!Atlas.tex.x) { const d = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1); Atlas.meta = new Proxy({}, { get: () => ({ atlas: 'x', u0: 0, v0: 0, u1: 1, v1: 1 }) }); Atlas.tex.x = d; setParts([]); bodies3dInit(new THREE.Scene()); } for (const q of ['gob1', 'gob2', 'gob3', ...(window.__sets || [])]) await loadFolk(q);
  const B = new Body3D(name, 1, [1, 1, 1], null, 0); B.visible = true; B.yaw3 = yaw; B.seed = 1; B.amp = 1; B.gait.k = 3; B.gait.t = 1; const dt = 1 / 60; for (let t = 0; t < T; t += dt) { B.tick(dt, V3(), { vel: V3(), grounded: true, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, frenzy: 0, speedRef: 300, stance: stance ? { n: stance, t } : null }); B.yaw3 = yaw; }
  const D = new Float32Array(NB * 12); B.gait.write(D, 0, new THREE.Matrix4()); const S = FOLK.get(name).skins[lod], P = S.position.array, C = S.color.array, W = S.aW.array, Bi = S.aBi.array, Bw = S.aBw.array, n = P.length / 3, sk = rgb(skin), cl = rgb(cloth), pos = [], col = [];
  for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2]; for (let j = 0; j < 4; j++) { const w = Bw[i * 4 + j] / 255; if (!w) continue; const o = Bi[i * 4 + j] * 12; x += w * (D[o] * a + D[o + 1] * b + D[o + 2] * c + D[o + 3]); y += w * (D[o + 4] * a + D[o + 5] * b + D[o + 6] * c + D[o + 7]); z += w * (D[o + 8] * a + D[o + 9] * b + D[o + 10] * c + D[o + 11]); }
    pos.push(x, y, z); const q = W[i * 4] / 255, kd = Math.floor(W[i * 4 + 1] / 40 + 0.5), dy = kd === 1 || kd > 3.5 ? sk : kd === 2 ? cl : [0, 0, 0]; col.push(...[0, 1, 2].map((m) => Math.min(1, C[i * 4 + m] / 255 + dy[m] * q))); }
  const idx = Array.from(S.index.array);
  if (name === 'King' && !window.__bare) {      // (NOTES 580) with his crown on his head and his mace in his hand, as big as they are when he is at his biggest
    const G = B.gait, I = new THREE.Matrix4(), M4 = () => new THREE.Matrix4(), s = 4.4, v = V3(), put = (pair, M) => { const q = pair[1](), o = pos.length / 3; for (let i = 0; i < q.pos.length; i += 3) { v.set(q.pos[i], q.pos[i + 2], q.pos[i + 1]).applyMatrix4(M); pos.push(v.x, v.y, v.z); col.push(q.col[i], q.col[i + 1], q.col[i + 2]); } for (const k of q.idx) idx.push(o + k); }; G.bones(1);
    put(TR.crown(), M4().copy(G.M[3]).multiply(M4().makeTranslation(0, 170, HEADS.CROWN.z - 3)).multiply(M4().makeRotationY(Math.PI)).multiply(M4().makeScale(1 / s, 1 / s, 1 / s)));
    const h = G.hand(1, I, V3()), d = G.haft(1, I, V3()).normalize(), z = V3(0, 0, 1).addScaledVector(d, -d.z).normalize(), x = d.clone().cross(z), M = M4().makeBasis(x, d, z).setPosition(h.x, h.y, h.z).multiply(M4().makeScale(1 / s, 1 / s, 1 / s)); for (const q of [TR.maceShaft(), TR.maceGem(), fistShape()]) put(q, M);
  }
  return { pos, col, idx, n, tris: S.index.count / 3, kinds: [...new Set(Array.from(W).filter((_, i) => i % 4 === 1))], lods: FOLK.get(name).skins.map((q) => q.tris) };
};
window.__ready = 1;
