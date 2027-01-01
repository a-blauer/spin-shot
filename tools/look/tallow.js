// (NOTES 611) Father Tallow in the studio (tallowfilm.py): the body of the fight (boss_tallow.js), acts one after another. window.__play({ acts: [[name, how long, v ahead, v to his left, turn/s, r]], ts, views: [[yaw, distance, eye, at, fov]], w, h, look, seat: [x, y, z, yaw], four })
import * as THREE from 'three';
import { G, toonMaterial, Atlas } from '../../src/render.js';
import { setParts } from '../../src/puppet.js';
import { loadFolk, LODF } from '../../src/folk.js';
import { bodies3dInit, bodies3dBegin, bodies3dEnd } from '../../src/body3d.js';
import { Tallow, packR } from '../../src/boss_tallow.js';
import { TSZ } from '../../src/tallow.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); window.__pack = packR;
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } G.lx.value.y = 0; };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false; const scene = new THREE.Scene(); let grid = null;
window.__stage = (gcol, line) => { const g = new THREE.PlaneGeometry(60000, 60000), m = new THREE.Mesh(g, toonMaterial({ color: gcol })); m.rotation.x = -Math.PI / 2; scene.add(m); grid = new THREE.Group(); for (let i = -20; i <= 20; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(6000, 0.5, 4), toonMaterial({ color: line })); q.position.set(0, 0.3, i * 150); grid.add(q); } scene.add(grid); };
window.__play = async (o) => { try { return await window.__play0(o); } catch (e) { console.error(e.stack.split('\n').slice(0, 6).join(' | ')); return 'ERR'; } };
window.__play0 = async (o) => {
  if (!Atlas.tex.x) { const d = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1); d.needsUpdate = true; Atlas.meta = new Proxy({}, { get: () => ({ atlas: 'x', u0: 0, v0: 0, u1: 1, v1: 1 }) }); Atlas.tex.x = d; setParts([]); bodies3dInit(scene); } await loadFolk('wax2');
  const B = { time: 0, hurtT: 0, feet: V3(0, 0, 0), yaw3: 0, baseScale: TSZ, parts: [], rootMatrix: () => new THREE.Matrix4() }, Q = new Tallow(B); Q.floor = () => 0; if (o.seat) Q.seat = { p: V3(o.seat[0], o.seat[1], o.seat[2]), yaw: o.seat[3] }; if (o.four) Q.four = true; if (o.fire) Q.fire = o.fire; window.__Q = Q; Q.look = o.look ? V3(...o.look) : null; const dt = 1 / 60, w = o.w || 420, h = o.h || 340, V = o.views, nc = o.cols || o.ts.length, nr = Math.ceil(o.ts.length / nc); R.setSize(w * nc, h * V.length * nr); R.setScissorTest(true); R.autoClear = false; let t = 0, k = 0, at = 0; const log = [], P = B.feet;
  for (let i = 0; i < 40; i++) { B.time += dt; Q.set(null); Q.tick(dt); }
  for (const [c, T] of o.ts.entries()) {
    while (t < T - 1e-6) { t += dt; at += dt; while (k < o.acts.length - 1 && at > o.acts[k][1]) { at -= o.acts[k][1]; k++; } const [n, d, v = 0, sd = 0, tr = 0, r = 0] = o.acts[k]; B.time += dt; B.yaw3 += tr * dt; const f = V3(Math.sin(B.yaw3), 0, Math.cos(B.yaw3)); P.addScaledVector(f, v * dt); P.x += f.z * sd * dt; P.z -= f.x * sd * dt; Q.set(n ? { n, t: at, r } : null); if (o.each) (o.fn ||= new Function('Q', 't', 'at', 'n', 'B', 'V3', 'dt', o.each))(Q, t, at, n, B, V3, dt); Q.tick(dt); if (o.trace) log.push([+t.toFixed(3), ...['head', 'hand0', 'hand1', 'brow'].flatMap((q) => Q.spot(q).toArray().map(Math.round))]); }
    grid.position.set(P.x, 0, Math.round(P.z / 150) * 150); if (o.lod !== undefined) LODF.v = o.lod;
    bodies3dBegin(null); Q.wear(scene, null, {}); bodies3dEnd(); scene.updateMatrixWorld(true); const cx = c % nc, cy = Math.floor(c / nc);
    V.forEach(([yaw, dist, eh, ath, fov = 34], j) => { const a = B.yaw3 * (o.fix ? 0 : 1) + yaw, H = 300, ev = o.at ? V3(...o.at) : P.clone().setY(0), cam = new THREE.PerspectiveCamera(fov, w / h, 5, 100000), l = ev.clone().add(V3(0, ath * H, 0)), row = cy * V.length + j; cam.position.set(ev.x + Math.sin(a) * dist * H, eh * H, ev.z + Math.cos(a) * dist * H); cam.lookAt(l); cam.updateMatrixWorld(); if (G.camPos) G.camPos.value.copy(cam.position); R.setViewport(cx * w, (V.length * nr - 1 - row) * h, w, h); R.setScissor(cx * w, (V.length * nr - 1 - row) * h, w, h); R.setClearColor(0x3a2c34); R.clear(); R.render(scene, cam); });
  }
  return o.trace ? log : 1;
};
window.__ready = 1;
