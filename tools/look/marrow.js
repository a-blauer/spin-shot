// (NOTES 612) Lord Marrow in the studio (marrowfilm.py): his head and arms (src/marrow.js). window.__play({ each: 'code run every step, (Q, t, V3, POSE, mix, dt, X)', ts: [times], views: [[eye x, y, z, at x, y, z, fov]], w, h, cols, pre: seconds before })
import * as THREE from 'three';
import { G, toonMaterial, Atlas } from '../../src/render.js';
import { setParts } from '../../src/puppet.js';
import { loadFolk, folkDraw } from '../../src/folk.js';
import { Body3D, bodies3dInit, bodies3dBegin, bodies3dEnd } from '../../src/body3d.js';
import * as MA from '../../src/marrow.js';
import * as MV from '../../src/marrow_moves.js';
import * as SH from '../../src/marrow_shade.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } G.lx.value.y = 0; };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false; const scene = new THREE.Scene(); let bgc = 0x9db8c4;
window.__stage = (gcol, line) => { const g = new THREE.PlaneGeometry(60000, 60000), m = new THREE.Mesh(g, toonMaterial({ color: gcol })); m.rotation.x = -Math.PI / 2; scene.add(m); const grid = new THREE.Group(); for (let i = -10; i <= 10; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(6000, 0.5, 8), toonMaterial({ color: line })); q.position.set(0, 0.3, i * 500); grid.add(q); } scene.add(grid); };
window.__play = async (o) => { try { return await window.__play0(o); } catch (e) { console.error(e.stack.split('\n').slice(0, 6).join(' | ')); return 'ERR'; } };
window.__play0 = async (o) => {
  const d = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1); d.needsUpdate = true; Atlas.meta = new Proxy({}, { get: () => ({ atlas: 'x', u0: 0, v0: 0, u1: 1, v1: 1 }) }); Atlas.tex.x = d; setParts([]); bodies3dInit(scene); await loadFolk('bonmar'); scene.background = new THREE.Color(o.bg ?? bgc);
  const Q = new MA.Marrow(scene); if (!Q.make(Body3D)) return 'no body'; window.__Q = Q; const X = { MV, MA, SH, THREE, scene, Body3D, folkDraw }, dt = 1 / 60, w = o.w || 480, h = o.h || 360, V = o.views, nc = o.cols || o.ts.length, nr = Math.ceil(o.ts.length / nc), f = new Function('Q', 't', 'V3', 'POSE', 'mix', 'dt', 'X', o.each || ''); R.setSize(w * nc, h * nr * V.length); R.setScissorTest(true);
  Q.H.p.set(0, 460, 3010); for (const a of Q.A) { const e = a.i ? -1 : 1; a.s.set(e * 1450, -150, 3500); a.w.set(e * 1900, 260, 1900); a.d.set(-e * 0.3, -0.1, -1); } let t = -(o.pre ?? 1.5); const step = () => { Q.still(); Q.H.look = V3(0, 150, 0); f(Q, t, V3, MA.POSE, MA.mix, dt, X); Q.tick(dt); t += dt; };
  for (const [c, T] of o.ts.entries()) {
    while (t < T - 1e-6) step(); const cx = c % nc, cy = Math.floor(c / nc);
    V.forEach(([ex, ey, ez, ax, ay, az, fov = 50], j) => { const cam = new THREE.PerspectiveCamera(fov, w / h, 5, 100000), row = cy * V.length + j; cam.position.set(ex, ey, ez); cam.lookAt(ax, ay, az); cam.updateMatrixWorld(); if (G.camPos) G.camPos.value.copy(cam.position); bodies3dBegin(null); Q.draw(folkDraw, o.lod ? V3(0, 0, o.lod) : cam.position, [1, 1, 1], 0); if (X.draw) X.draw(cam.position); bodies3dEnd(); scene.updateMatrixWorld(true); const yy = (V.length * nr - 1 - row) * h; R.setViewport(cx * w, yy, w, h); R.setScissor(cx * w, yy, w, h); R.render(scene, cam); });
  }
  return o.trace ? JSON.stringify(Q.caps().map(([a, b, r, n]) => [a, b].map((p) => p.toArray().map(Math.round)).concat([Math.round(r), n]))) : 1;
};
window.__ready = 1;
