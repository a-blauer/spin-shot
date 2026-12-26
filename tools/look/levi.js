// The Leviathan in the studio (look.py with SRC=this file). WHAT: pose | film. o: { L: {yw, jaw, ...}, way: 'line' | 'ring' | 'pillar' | 'roof', walk: speed, t: seconds run before the picture, hands, tail }
// Everything is in the game's units, the floor at 0, a gnome beside it for its size ({"gnome":[x,z]}).
import * as THREE from 'three';
import { G, toonMaterial } from '../../src/render.js';
import { Levi, H0, Z } from '../../src/levi.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false;
const scene = new THREE.Scene(); let floor = null;
window.__stage = (gcol) => { floor = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), toonMaterial({ color: gcol })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1; scene.add(floor); };
const gnome = () => { const g = new THREE.Group(), m = (c) => toonMaterial({ color: c }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(38, 60, 4, 10), m(0x3a6a9a)); b.position.y = 72; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(30, 14, 10), m(0xe0b090)); h.position.y = 142; g.add(h); const c = new THREE.Mesh(new THREE.ConeGeometry(32, 70, 12), m(0xb83a30)); c.position.y = 190; g.add(c); return g; };
const PR = 240, VH = 3000, UP = V3(0, 1, 0);
// ways to lie: along a line, in a ring, up a pillar at the middle and on under a vault
const WAY = {
  line: (u) => [V3(0, H0, u), UP], ring: (u) => { const r = 930, a = u / r; return [V3(Math.sin(a) * r, H0, Math.cos(a) * r), UP]; },
  pillar: (u) => { const c = 620, r0 = PR + H0, y0 = H0, z0 = -(r0 + c); if (u < 0) return [V3(0, y0, z0 + u), UP]; const q = c * Math.PI / 2; if (u < q) { const a = u / c; return [V3(0, y0 + c - Math.cos(a) * c, z0 + Math.sin(a) * c), V3(0, Math.cos(a), -Math.sin(a))]; } return [V3(0, y0 + c + u - q, -r0), V3(0, 0, -1)]; },
};
const ground = (p, n) => { if (window.O.way === 'pillar') { const d = Math.hypot(p.x, p.z), wall = d < PR + H0 * 1.6 && n.y < 0.7; if (wall) { const o = V3(p.x / d, 0, p.z / d); return { p: V3(o.x * PR, Math.max(0, p.y), o.z * PR), n: o }; } } return { p: V3(p.x, 0, p.z), n: UP }; };
window.O = {};
window.__make = async (what, o = {}) => {
  window.O = o; const Q = (window.Q = new Levi(scene, { ground })); for (let i = 0; i < 600 && !Q.dressed; i++) await new Promise((f) => setTimeout(f, 25)); if (!Q.dressed) return ['it did not dress']; if (o.gnome) for (const [x, z] of o.gnome) { const g = gnome(); g.position.set(x, 0, z); scene.add(g); }
  if (o.way === 'pillar') { const m = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR, VH, 12), toonMaterial({ color: 0x8a7a6a })); m.position.y = VH / 2; scene.add(m); }
  const W = WAY[o.way || 'line']; window.RUN = { t: 0, u: o.u0 || 0, start() { this.t = 0; this.u = o.u0 || 0; Q.lay(W, this.u, 26); Q.spr = {}; Object.assign(Q.L, { yw: 0, pt: 0, rl: 0, rise: 0, jaw: 0.05, gf: 0.7, low: 0, ty: 0, tp: 0, tz: 1.2, tuck: 0, hz: 1.1 }); }, go(t) { while (this.t < t - 1e-6) { const dt = Math.min(1 / 60, t - this.t); this.t += dt; if (o.walk) { this.u += o.walk * dt; const [p, n] = W(this.u); Q.go(p, n); } for (const [a, L] of o.keys || [[0, o.L || {}]]) if (this.t >= a) Object.assign(Q.L, L); if (o.fat !== undefined) Q.fat = (k) => 1 + 0.5 * Math.exp(-((k - (this.t * 3 - 1)) ** 2) / 1.2); if (o.glow !== undefined) Q.glow = o.glow; Q.tick(dt, 3 + this.t); } } };
  RUN.start(); RUN.go(o.t ?? 1.5); return [Q.R.length, Q.head.elements.slice(12, 15).map(Math.round)];
};
const shoot = (v, w, h, X0, Y0, bg) => { const [yaw, d, eh, x = 0, y = 360, z = 0, fov = 60] = v, c = new THREE.PerspectiveCamera(fov, w / h, 5, 100000); const o = window.O.follow ? Q.head.elements : null, ox = o ? o[12] : 0, oz = o ? o[14] : 0; c.position.set(ox + x + Math.sin(yaw) * d, eh, oz + z + Math.cos(yaw) * d); c.lookAt(ox + x, y, oz + z); R.setViewport(X0, Y0, w, h); R.setScissor(X0, Y0, w, h); R.render(scene, c); };
window.__film = (f, v0, cols, w, h, bg = 0x101828) => { const ts = f.ts, rows = Math.ceil(ts.length / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); R.setClearColor(bg); RUN.start(); ts.forEach((t, i) => { RUN.go(t); shoot(v0, w, h, (i % cols) * w, (rows - 1 - Math.floor(i / cols)) * h, bg); }); return [ts.length]; };
window.__shoot = (views, cols, w, h, bg = 0x101828) => { const rows = Math.ceil(views.length / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); R.setClearColor(bg); views.forEach((v, i) => shoot(v, w, h, (i % cols) * w, (rows - 1 - Math.floor(i / cols)) * h, bg)); return [R.info.render.triangles]; };
window.__ready = true;
