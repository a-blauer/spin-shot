// The Great Rootworm in the studio (look.py with SRC=this file): WHAT is a way to lie: arch | straight | rear | bend; {"open":0..1,"rep":1,"y":height}
import * as THREE from 'three';
import { G, toonMaterial } from '../../src/render.js';
import { WormBody } from '../../src/wormbody.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement); THREE.ColorManagement.enabled = false;
const scene = new THREE.Scene();
window.__stage = (gcol) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), toonMaterial({ color: gcol })); g.rotation.x = -Math.PI / 2; scene.add(g); };
const WAYS = { straight: (y) => (u) => V3(0, y, u), arch: () => (u) => V3(0, 4 * 1080 * ((u + 900) / 1640) * (1 - (u + 900) / 1640), u), bend: (y) => (u) => V3(500 * Math.sin(u / 620), y, u * 0.86), rear: (y) => (u) => { const k = Math.max(0, Math.min(1, (u + 900) / 900)); return V3(0, y + 760 * k * k * (3 - 2 * k), u * (1 - 0.45 * k)); } };
window.__make = async (what, o = {}) => { const Ru = { root: scene, gone: false, g: { player: { pos: o.eye ? V3(...o.eye) : V3(600, 160, 2600) } } }, B = new WormBody(Ru, { rep: o.rep || 1, s: o.s || 1 }), w = WAYS[what](o.y || 210); for (let i = 0; i < 400 && !B.eM; i++) await new Promise((f) => setTimeout(f, 25)); B.sd.set(1, 0, 0); if (what === 'bend') B.sd.set(1, 0, 0); B.lay(w, o.u || 0, 12); B.go(w((o.u || 0) + 12)); if (o.f) B.f.set(...o.f).normalize(); B.open = o.open || 0; B.out = o.out || 0; B.G.visible = true; B.pose(0, o.t || 1); return [B.n, B.rig ? B.rig.D.n : 0]; };
window.__shoot = (views, cols, w, h, bg = 0x101828) => { const n = views.length, rows = Math.ceil(n / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); R.setClearColor(bg);
  views.forEach((v, i) => { const [yaw, d, eh, x = 0, y = 300, z = 0, fov = 60] = v, c = new THREE.PerspectiveCamera(fov, w / h, 5, 100000); c.position.set(x + Math.sin(yaw) * d, eh, z + Math.cos(yaw) * d); c.lookAt(x, y, z); const X0 = (i % cols) * w, Y0 = (rows - 1 - Math.floor(i / cols)) * h; R.setViewport(X0, Y0, w, h); R.setScissor(X0, Y0, w, h); R.render(scene, c); }); return [R.info.render.triangles]; };
window.__ready = true;
