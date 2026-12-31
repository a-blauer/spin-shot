// (NOTES 599) The Siren in the studio (sirenfilm.py): the body of the fight (boss_siren.js), acts one after another. window.__play({ acts: [[name, how long, v ahead, v to his left, turn/s, u]], ts, views: [[yaw, distance, eye, at, fov]], w, h, items })
import * as THREE from 'three';
import { G, toonMaterial, Atlas } from '../../src/render.js';
import { setParts } from '../../src/puppet.js';
import { loadFolk, LODF, folkMaterial } from '../../src/folk.js';
import { bodies3dInit, bodies3dBegin, bodies3dEnd } from '../../src/body3d.js';
import { Diva } from '../../src/boss_siren.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } G.lx.value.y = 0; };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false; const scene = new THREE.Scene(); let grid = null;
window.__stage = (gcol, line) => { const g = new THREE.PlaneGeometry(60000, 60000), m = new THREE.Mesh(g, toonMaterial({ color: gcol })); m.rotation.x = -Math.PI / 2; scene.add(m); grid = new THREE.Group(); for (let i = -20; i <= 20; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(6000, 0.5, 4), toonMaterial({ color: line })); q.position.set(0, 0.3, i * 150); grid.add(q); } scene.add(grid); };
window.__play = async (o) => {
  if (!Atlas.tex.x) { const d = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1); d.needsUpdate = true; Atlas.meta = new Proxy({}, { get: () => ({ atlas: 'x', u0: 0, v0: 0, u1: 1, v1: 1 }) }); Atlas.tex.x = d; setParts([]); bodies3dInit(scene); } await loadFolk("seasir");
  const B = { time: 0, hurtT: 0, feet: V3(0, 0, 0), yaw3: 0, baseScale: o.scale || 1.3, rootMatrix: () => new THREE.Matrix4() }, Q = new Diva(B); if (o.items) Q.items = o.items; if (o.phase) Q.phase = o.phase; if (o.anchor) Q.anchor = V3(...o.anchor); if (o.stage) Q.stage = { from: V3(...o.stage[0]), to: V3(...o.stage[1]) }; Q.floor = () => 0; Q.look = o.look ? V3(...o.look) : null; const dt = 1 / 60, w = o.w || 420, h = o.h || 340, V = o.views, nc = o.cols || o.ts.length, nr = Math.ceil(o.ts.length / nc); R.setSize(w * nc, h * V.length * nr); R.setScissorTest(true); R.autoClear = false; let t = 0, k = 0, at = 0; const log = [], P = B.feet;
  if (o.inside) { const M = folkMaterial(); M.fragmentShader = M.fragmentShader.replace('if (!gl_FrontFacing) { n = -n; col *= 0.62; }', 'if (!gl_FrontFacing) { gl_FragColor = vec4(1.0, 0.0, 1.0, 1.0); return; }'); M.needsUpdate = true; }
  for (let i = 0; i < 50; i++) { B.time += dt; Q.set(null); Q.tick(dt); if (Q.g && i === 0) Q.g.t = 1; }
  for (const [c, T] of o.ts.entries()) {
    while (t < T - 1e-6) { t += dt; at += dt; while (k < o.acts.length - 1 && at > o.acts[k][1]) { at -= o.acts[k][1]; k++; } const [n, d, v = 0, sd = 0, tr = 0, u = 0] = o.acts[k]; B.time += dt; B.yaw3 += tr * dt; const f = V3(Math.sin(B.yaw3), 0, Math.cos(B.yaw3)); P.addScaledVector(f, v * dt); P.x += f.z * sd * dt; P.z -= f.x * sd * dt; if (o.follow) Q.look = P.clone().add(V3(...o.follow)); if (o.alt) Q.alt = o.alt; void d; Q.set(n ? { n, t: at, u } : null); Q.tick(dt); }
    grid.position.set(P.x, 0, Math.round(P.z / 150) * 150); if (o.lod !== undefined) LODF.v = o.lod; if (o.trace) log.push(o.trace.map((q) => Q.spot(q).toArray().map((x) => Math.round(x))));
    bodies3dBegin(null); Q.wear(scene, null, {}); bodies3dEnd(); scene.updateMatrixWorld(true);
    V.forEach(([yaw, dist, eh, ath, fov = 34], j) => { const a = B.yaw3 * (o.fix ? 0 : 1) + yaw, H = 340, ev = P.clone(), cam = new THREE.PerspectiveCamera(fov, w / h, 5, 100000), l = ev.clone().add(V3(0, ath * H, 0)); cam.position.set(ev.x + Math.sin(a) * dist * H, eh * H, ev.z + Math.cos(a) * dist * H); cam.lookAt(l); cam.updateMatrixWorld(); if (G.camPos) G.camPos.value.copy(cam.position); const X = (c % nc) * w, Y = (V.length * nr - 1 - j - Math.floor(c / nc) * V.length) * h; R.setViewport(X, Y, w, h); R.setScissor(X, Y, w, h); R.setClearColor(o.bg || 0x86a8b8); R.clear(); R.render(scene, cam); });
  }
  window.__cap = Q; return log;
};
// what she is made of just now, for the map (tools/menu_art/sirply.py): her bones, her fans, the cord
window.__mesh = () => { const Q = window.__cap, D = new Float32Array(23 * 12), out = { body: null, items: [] }; Q.g.write(D, 0, Q.rootS); out.body = Array.from(D); scene.traverse((o) => { if (!o.isMesh || !o.visible || !o.geometry.getAttribute('color') || o.isInstancedMesh || (o.material.uniforms && o.material.uniforms.uBones)) return; const P = o.geometry.getAttribute('position'), C = o.geometry.getAttribute('color'), I = o.geometry.index, v = V3(), pos = [], col = []; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); pos.push(+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)); col.push(C.getX(i), C.getY(i), C.getZ(i)); } out.items.push({ pos, col, idx: I ? Array.from(I.array) : pos.filter((_, i) => i % 3 === 0).map((_, i) => i) }); }); return out; };
window.__ready = 1;
