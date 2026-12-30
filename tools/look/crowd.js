// (NOTES 578) The goblins who sit in the stands of the Bowl: the game's own goblins (folk.js) in a pose, frozen: what crowd.py makes small. window.__bake(name, stance, t, lod, skin, cloth) -> { pos, col, idx }
import * as THREE from 'three';
import { Atlas } from '../../src/render.js';
import { setParts } from '../../src/puppet.js';
import { loadFolk, FOLK, NB } from '../../src/folk.js';
import { Body3D, bodies3dInit } from '../../src/body3d.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
window.__bake = async (name, stance, T, lod, skin, cloth, yaw = 0) => {
  if (!Atlas.tex.x) { const d = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1); Atlas.meta = new Proxy({}, { get: () => ({ atlas: 'x', u0: 0, v0: 0, u1: 1, v1: 1 }) }); Atlas.tex.x = d; setParts([]); bodies3dInit(new THREE.Scene()); } for (const q of ['gob1', 'gob2', 'gob3', ...(window.__sets || [])]) await loadFolk(q);
  const B = new Body3D(name, 1, [1, 1, 1], null, 0); B.visible = true; B.yaw3 = yaw; B.seed = 1; B.amp = 1; B.gait.k = 3; B.gait.t = 1; const dt = 1 / 60; for (let t = 0; t < T; t += dt) { B.tick(dt, V3(), { vel: V3(), grounded: true, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, frenzy: 0, speedRef: 300, stance: stance ? { n: stance, t } : null }); B.yaw3 = yaw; }
  const D = new Float32Array(NB * 12); B.gait.write(D, 0, new THREE.Matrix4()); const S = FOLK.get(name).skins[lod], P = S.position.array, C = S.color.array, W = S.aW.array, Bi = S.aBi.array, Bw = S.aBw.array, n = P.length / 3, sk = rgb(skin), cl = rgb(cloth), pos = [], col = [];
  for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2]; for (let j = 0; j < 4; j++) { const w = Bw[i * 4 + j] / 255; if (!w) continue; const o = Bi[i * 4 + j] * 12; x += w * (D[o] * a + D[o + 1] * b + D[o + 2] * c + D[o + 3]); y += w * (D[o + 4] * a + D[o + 5] * b + D[o + 6] * c + D[o + 7]); z += w * (D[o + 8] * a + D[o + 9] * b + D[o + 10] * c + D[o + 11]); }
    pos.push(x, y, z); const q = W[i * 4] / 255, kd = Math.floor(W[i * 4 + 1] / 40 + 0.5), dy = kd === 1 || kd > 3.5 ? sk : kd === 2 ? cl : [0, 0, 0]; col.push(...[0, 1, 2].map((m) => Math.min(1, C[i * 4 + m] / 255 + dy[m] * q))); }
  return { pos, col, idx: Array.from(S.index.array), n, tris: S.index.count / 3, kinds: [...new Set(Array.from(W).filter((_, i) => i % 4 === 1))], lods: FOLK.get(name).skins.map((q) => q.tris) };
};
window.__ready = 1;
