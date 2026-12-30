// The Leviathan in the studio (look.py with SRC=this file), as it goes now (src/axo.js). o: { js: run every step with (t, Q its body, W what it is asked, dt, S a place to keep things, ss, lerp, clamp, V3),
// t: seconds before the picture, film: { ts: [...], n }, follow: 1 the camera goes with it (2: and turns with it), gnome: [[x, z], ...] }. The view: yaw, how far, eye height, x, y, z, fov
import * as THREE from 'three';
import { G, toonMaterial } from '../../src/render.js';
import { Axo } from '../../src/axo.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false;
const scene = new THREE.Scene();
window.__stage = (gcol) => { const floor = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), toonMaterial({ color: gcol })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1; scene.add(floor); const m = toonMaterial({ color: 0x55604e }); for (let i = -30; i <= 30; i++) for (const q of [0, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(q ? 4 : 12000, q ? 12000 : 4), m); b.rotation.x = -Math.PI / 2; b.position.set(q ? i * 200 : 0, 0.5, q ? 0 : i * 200); scene.add(b); } };
const gnome = () => { const g = new THREE.Group(), m = (c) => toonMaterial({ color: c }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(38, 60, 4, 10), m(0x3a6a9a)); b.position.y = 72; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(30, 14, 10), m(0xe0b090)); h.position.y = 142; g.add(h); const c = new THREE.Mesh(new THREE.ConeGeometry(32, 70, 12), m(0xb83a30)); c.position.y = 190; g.add(c); return g; };
window.O = {};
window.__make = async (what, o = {}) => {
  window.O = o; const steps = []; const Q = (window.Q = new Axo(scene, { step: (p, i, v) => steps.push([+RUN.t.toFixed(2), i]) })); for (let i = 0; i < 600 && !Q.dressed; i++) await new Promise((f) => setTimeout(f, 25)); if (!Q.dressed) return ['it did not dress']; if (o.gnome) for (const [x, z] of o.gnome) { const g = gnome(); g.position.set(x, 0, z); scene.add(g); }
  const F = new Function('t', 'Q', 'W', 'dt', 'S', 'ss', 'lerp', 'clamp', 'V3', o.js || ''); let S = {};
  window.RUN = { t: 0, start() { this.t = 0; S = {}; Q.S = {}; Q.y = 0; Q.put(0, 0, 0); }, go(t) { while (this.t < t - 1e-6) { const dt = Math.min(1 / 60, t - this.t); this.t += dt; const W = Q.still(); F(this.t, Q, W, dt, S, ss, lerp, clamp, V3); Q.tick(dt, 3 + this.t); } } };
  RUN.start(); RUN.go(o.t ?? 1); return [Q.R.length, Q.p[0].toArray().map(Math.round), steps.length];
};
const shoot = (v, w, h, X0, Y0) => { const [yaw, d, eh, x = 0, y = 160, z = 0, fov = 60] = v, c = new THREE.PerspectiveCamera(fov, w / h, 5, 100000), f = window.O.follow || 0, ox = f ? Q.x : 0, oz = f ? Q.z : 0, a = yaw + (f > 1 ? Q.yaw : 0); c.position.set(ox + x + Math.sin(a) * d, eh, oz + z + Math.cos(a) * d); c.lookAt(ox + x, y, oz + z); R.setViewport(X0, Y0, w, h); R.setScissor(X0, Y0, w, h); R.render(scene, c); };
window.__film = (f, v0, cols, w, h, bg = 0x101828) => { const ts = f.ts || Array.from({ length: f.n }, (_, i) => (f.t0 || 0) + i * f.dt), rows = Math.ceil(ts.length / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); R.setClearColor(bg); RUN.start(); ts.forEach((t, i) => { RUN.go(t); shoot(v0, w, h, (i % cols) * w, (rows - 1 - Math.floor(i / cols)) * h); }); return [ts.length]; };
window.__shoot = (views, cols, w, h, bg = 0x101828) => { const rows = Math.ceil(views.length / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); R.setClearColor(bg); views.forEach((v, i) => shoot(v, w, h, (i % cols) * w, (rows - 1 - Math.floor(i / cols)) * h)); return [R.info.render.triangles]; };
window.__ready = true;
