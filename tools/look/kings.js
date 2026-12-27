import * as THREE from 'three';
import { G, toonMaterial } from '../../src/render.js';
import { PRIM, shapeId } from '../../src/world.js';
import * as X from '../../src/props_kings.js';
import { stone, stoneMat } from '../../src/stone.js';
import { V, R as RR } from '../../src/mapkit.js';
import * as T from '../../src/props_tomb.js';
import * as C from '../../src/props_cistern.js';
import * as Y from '../../src/props_plot.js';
import * as D from '../../src/props_dragon.js';
import * as H from '../../src/props_hoard.js';
import * as W from '../../src/props_wing.js';
import * as B from '../../src/props_ribs.js';
import * as K from '../../src/props_bombs.js';
window.X = X; window.T = T; window.C = C; window.Y = Y; window.D = D; window.H = H; window.W = W; window.B = B; window.K = K; window.THREE_ = THREE;
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false;
const scene = new THREE.Scene(); const M0 = toonMaterial({ vcol: true, double: true }), M1 = toonMaterial({ vcol: true, double: true, glow: 1.0 }), M2 = toonMaterial({ vcol: true, double: true, gold: true });
window.__stage = (gcol) => { const m = toonMaterial({ color: gcol }); const g = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), m); g.rotation.x = -Math.PI / 2; g.position.y = -1; scene.add(g); };
const geo = (p) => PRIM.GEOS[shapeId(p[0], p[1])];
// L: [[expression giving a piece or a pair, x, y, z, yaw, scale, glow?], ...] in the maps' own frame (y the way you go, z up)
window.__make = async (what, o) => { let t = 0, L = null; for (const [nm, c, sc = 1, x = 0, y = 0, z = 0, yaw = 0, only] of o.S || []) { const Q = await stone(nm); for (const b of Object.keys(Q)) if ((!only || only === b) && Q[b] && Q[b].isBufferGeometry) { const q = new THREE.Mesh(Q[b], stoneMat(c)); q.scale.setScalar(sc); q.position.copy(V(x, y, z).to3()); q.quaternion.copy(RR(0, yaw, 0).quat3()); scene.add(q); t += Q[b].index.count / 3; } }   // S: carved stone, [name, tint, scale, x, y, z, yaw]
  for (const [e, x = 0, y = 0, z = 0, yaw = 0, s = 1, gl = 0] of o.L || []) { const Q = (0, eval)('(' + e + ')'), pr = typeof Q[0] === 'string' ? [[Q, gl]] : [[Q[0], 0], [Q[1], 1]]; for (const [q, g] of pr) { const gq = geo(q), m = new THREE.Mesh(gq, g ? M1 : gq.userData.gold ? M2 : M0); m.position.set(x, z, y); m.rotation.y = -yaw * Math.PI / 180; m.scale.setScalar(s); scene.add(m); t += m.geometry.index ? m.geometry.index.count / 3 : 0; } } return [L, t]; };
window.__shoot = (views, cols, w, h, bg = 0x101828) => { const n = views.length, rows = Math.ceil(n / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); R.setClearColor(bg);
  views.forEach((v, i) => { const [yaw, d, eh, x = 0, y = 300, z = 0, fov = 60] = v, c = new THREE.PerspectiveCamera(fov, w / h, 5, 100000); c.position.set(x + Math.sin(yaw) * d, eh, z - Math.cos(yaw) * d); c.lookAt(x, y, z); const X0 = (i % cols) * w, Y0 = (rows - 1 - Math.floor(i / cols)) * h; R.setViewport(X0, Y0, w, h); R.setScissor(X0, Y0, w, h); R.render(scene, c); }); return [R.info.render.triangles]; };
window.__ready = true;
