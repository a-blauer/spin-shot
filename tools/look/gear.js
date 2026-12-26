// A studio for what the classes send out (src/gear_models.js): each thing in cells of its own. See look.py; opt: {"L":["owl()", ...]}; views: [which, yaw, distance, eye height, look at height, fov]
import * as THREE from 'three';
import { G, toonMaterial } from '../../src/render.js';
import * as X from '../../src/gear_models.js';
import { mortarModel } from '../../src/turret.js';
import * as Y from '../../src/spell_fx.js';
import { FT } from '../../src/fxmat.js';
Object.assign(window, X, Y, { mortarModel, FT }); FT.value = 3.7; window.THREE_ = THREE; window.X = X;
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false;
const scene = new THREE.Scene(); let O = [], ground = null;
window.__stage = (gcol) => { const m = toonMaterial({ color: gcol }); ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), m); ground.rotation.x = -Math.PI / 2; ground.position.y = -400; scene.add(ground); };
window.__make = async (what, o) => { const out = []; for (const e of o.L) { const [ex, pose] = Array.isArray(e) ? e : [e, null], m = (0, eval)('(' + ex + ')'); if (pose) (0, eval)('(' + pose + ')')(m); m.visible = false; scene.add(m); O.push(m); let t = 0, d = 0; m.traverse((q) => { if (q.isMesh) { d++; t += q.geometry.index ? q.geometry.index.count / 3 : q.geometry.attributes.position.count / 3; } }); const by = []; m.traverse((q) => { if (q.isMesh && q.geometry.index) by.push(Math.round(q.geometry.index.count / 3)); }); out.push(ex.slice(0, 24) + ' ' + d + ' meshes ' + t + ' tris ' + by.join(' ')); } return out; };
window.__shoot = (views, cols, w, h, bg = 0x9db8c4) => { const n = views.length, rows = Math.ceil(n / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); R.setClearColor(bg);
  views.forEach((v, i) => { const [k, yaw, d, eh, y = 0, fov = 30] = v, c = new THREE.PerspectiveCamera(fov, w / h, 0.5, 20000); O.forEach((q, j) => { q.visible = j === k; }); c.position.set(Math.sin(yaw) * d, eh, Math.cos(yaw) * d); c.lookAt(0, y, 0); const X0 = (i % cols) * w, Y0 = (rows - 1 - Math.floor(i / cols)) * h; R.setViewport(X0, Y0, w, h); R.setScissor(X0, Y0, w, h); R.render(scene, c); }); return [R.info.render.triangles]; };
window.__ready = true;
