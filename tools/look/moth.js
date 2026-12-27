// (NOTES 518) The Mother Mold in the studio (look.py with SRC=this file). OPT: {"pose":"sit|stand|knit|walk|…","t":2} or a film {"film":{"pose":"walk","ts":[…],"vs":[[yaw,dist,eye,x,y,z,fov],…]}}. She looks down +z; a gnome stands at `gnome`
import * as THREE from 'three';
import { G, toonMaterial } from '../../src/render.js';
import { Moth, K } from '../../src/moth_body.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PO = { studio(scene, M) { void scene; return { start() {}, frame(o) { M.rest(); const T = M.T; T.look = V3(0, 150, 1800); if (o.pose === 'stand') { T.sit = 0; T.hip.set(0, 560, 0); } else { T.sit = 1; T.hip.set(0, 400, 0); } T.yaw = 0; }, after() {} }; } };
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false;
const scene = new THREE.Scene();
window.__stage = () => { const f = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), toonMaterial({ color: 0x6a4634 })); f.rotation.x = -Math.PI / 2; f.position.y = -1; scene.add(f); const m = toonMaterial({ color: 0x7e5844 }); for (let i = -20; i < 40; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(8000, 2, 8), m); q.position.set(0, 0, i * 200); scene.add(q); } };
const gnome = () => { const g = new THREE.Group(), m = (c) => toonMaterial({ color: c }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(38, 60, 4, 10), m(0x3a6a9a)); b.position.y = 72; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(30, 14, 10), m(0xe0b090)); h.position.y = 142; g.add(h); const c = new THREE.Mesh(new THREE.ConeGeometry(32, 70, 12), m(0xb83a30)); c.position.y = 190; g.add(c); return g; };
window.__make = async (what, o = {}) => {
  if (o.gnome) { const q = gnome(); q.position.set(o.gnome[0], 0, o.gnome[1]); scene.add(q); }
  const M = (window.M = new Moth(scene, { low: !!o.low })); for (let i = 0; i < 400 && !M.ready; i++) await new Promise((f) => setTimeout(f, 25)); if (!M.ready) return ['she did not come'];
  const W = (window.W = PO.studio(scene, M)); window.RUN = { t: 0, o: {}, start(o) { this.o = o; this.t = 0; W.start(o); M.snap(); W.frame(o, 0, 0); M.tick(1 / 60, 0); }, go(t) { while (this.t < t - 1e-6) { const dt = Math.min(1 / 60, t - this.t); this.t += dt; W.frame(this.o, this.t, dt); M.tick(dt, this.t); W.after(this.o, this.t, dt); M.flushYarn(this.t); } } };
  if (!o.film) { RUN.start(o); RUN.go(o.t || 1); } return [what, o.pose || '', o.t || 0];
};
const cam = (v, w, h) => { const [yaw, d, eh, x = 0, y = 500, z = 0, fov = 50] = v, F = window.RUN && RUN.o.follow ? M.hip.p : V3(0, 0, 0), c = new THREE.PerspectiveCamera(fov, w / h, 5, 100000); c.position.set(F.x + x + Math.sin(yaw) * d, eh, F.z + z + Math.cos(yaw) * d); c.lookAt(F.x + x, y, F.z + z); return c; };
window.__film = (f, v0, cols, w, h, bg = 0x101828) => { const vs = f.vs || [v0], ts = f.ts, C = f.cols || ts.length, rows = vs.length * Math.ceil(ts.length / C); R.setPixelRatio(1); R.setSize(w * C, h * rows, true); R.setScissorTest(true); R.setClearColor(bg); RUN.start(f);
  ts.forEach((t, i) => { RUN.go(t); vs.forEach((v, j) => { const r = Math.floor(i / C) * vs.length + j, X0 = (i % C) * w, Y0 = (rows - 1 - r) * h; R.setViewport(X0, Y0, w, h); R.setScissor(X0, Y0, w, h); R.render(scene, cam(v, w, h)); }); }); return [ts.length]; };
window.__shoot = (views, cols, w, h, bg = 0x101828) => { const n = views.length, rows = Math.ceil(n / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); R.setClearColor(bg); views.forEach((v, i) => { const X0 = (i % cols) * w, Y0 = (rows - 1 - Math.floor(i / cols)) * h; R.setViewport(X0, Y0, w, h); R.setScissor(X0, Y0, w, h); R.render(scene, cam(v, w, h)); }); console.warn('tris ' + R.info.render.triangles + ' calls ' + R.info.render.calls); return [R.info.render.triangles]; };
window.__ready = true;
