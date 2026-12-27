// A studio for the boned models (NOTES 487): the model itself, in the game's own material and a level's own light, on a plain ground,
// from as many sides as asked for, in one picture. Much quicker than going to the level. See look.py.
import { stone, stoneMat } from '../../src/stone.js';
import * as THREE from 'three';
import { G, toonMaterial } from '../../src/render.js';
import { loadRig, Rigged } from '../../src/rigged.js';
import { OldOne } from '../../src/oldone.js';
import { Stag } from '../../src/boss_stag.js';
import { Keepbreaker } from '../../src/keepbreaker.js';
import { Atlas, Cam } from '../../src/render.js';
import { setParts } from '../../src/puppet.js';
import { loadBlight, loadBlightBoss, BLIGHT } from '../../src/blight.js';
import { Body3D, bodies3dInit, bodies3dBegin, bodies3dEnd } from '../../src/body3d.js';
import { GraftSister } from '../../src/graft_body.js';
import { Flock, Owl } from '../../src/owl.js';
import { Drake } from '../../src/drake.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), Q = new URLSearchParams(location.search);
window.__light = (L) => { for (const k in L) { if (!G[k] || L[k] === null) continue; const v = G[k].value, s = L[k]; if (Array.isArray(s) && v && v.fromArray && !Array.isArray(s[0])) v.fromArray(s); else if (typeof s === 'number') G[k].value = s; } G.lx.value.y = 0; };
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(R.domElement);
THREE.ColorManagement.enabled = false;
const scene = new THREE.Scene(); let ground = null, U = null, root = null;
window.__stage = (gcol = 0x86a838, size = 60000) => { const m = toonMaterial({ color: gcol }); ground = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); ground.rotation.x = -Math.PI / 2; ground.position.y = -1; scene.add(ground); };
const stub = () => ({ root: scene, gone: false, g: { player: { pos: V3(0, 200, 3000) }, enemies: [] }, gh: () => 0, abs: (x, y, h) => V3(x, h, y), loc: (p) => [p.x, p.z], w: (x, y, h = 0) => V3(x, h, y) });
// what: old (kind 0..2, pose stand|lie|sit|sitUp|crouch|up2), stag, hart, or any rig by its name as it was sculpted
// the creatures of blight.json (and a boss's bl_B_*.json) as the game draws them, each on its own spot 4000 apart along x: they stand, or walk at `walk` of their stride
const nil = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : nil), apply: () => nil }); let CR = null;
window.__crowd = async (names, o = {}) => {
  if (!CR) { const d = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1); d.needsUpdate = true; Atlas.meta = new Proxy({}, { get: () => ({ atlas: 'x', u0: 0, v0: 0, u1: 1, v1: 1 }) }); Atlas.tex.x = d; setParts([]); await loadBlight(); bodies3dInit(scene); CR = []; }
  for (const n of names) { const [name, sc = 1, strain = 0] = n.split(':'); if (name.startsWith('B_') && !BLIGHT.has(name)) await loadBlightBoss(name); const B = new Body3D(name, +sc, [1, 1, 1], null, 0); B.setStrain(+strain); B.spot = V3(CR.length * 4000, 0, 0); B.nm = name; B.yaw3 = 0; CR.push(B); }
  for (let i = 0; i < 400 && CR.some((B) => B.actor && B.actor.dressed === false); i++) { __crowdTick(0.001, o); await new Promise((f) => setTimeout(f, 25)); } __crowdTick(o.t || 0.4, o); return CR.map((B) => B.nm + ' ' + Math.round(B.heightCm));
};
window.__crowdTick = (dt, o = {}) => { Cam.pos = Cam.pos || V3(0, 0, 0); let n = Math.max(1, Math.round(dt / 0.016)); while (n--) { for (const B of CR) { const w = o.walk || 0, S = { vel: V3(0, 0, 200 * w), grounded: !['Drifter', 'Lanternfly', 'CaveBat'].includes(B.nm), flying: ['Drifter', 'Lanternfly', 'CaveBat'].includes(B.nm), crawler: false, faceToward: null, windup: o.windup || 0, lunge: o.lunge || 0, sink: 0, frenzy: 0, speedRef: 200 }; Cam.pos.set(B.spot.x, 150, 100000); if (B.actor && B.actor.set && o.act) { B.actor.set({ n: o.act, t: o.at || 0 }); B.actor.from = null; B.actor.mix = 1; } B.tick(0.016, B.spot.clone().setY(S.flying ? 90 : 0), S); B.yaw3 = 0; } } bodies3dBegin(null); for (const B of CR) { B.visible = true; B.yaw3 = 0; B.draw(nil, nil, nil, true); } bodies3dEnd(); };
// one row to a creature: views [yaw, how far in heights, how high the eye in heights, which part of its height it looks at, fov?]
window.__crowdShoot = (views, cols, w, h, bg = 0x9db8c4) => { const L = CR.flatMap((B) => views.map((v) => [v, B])), n = L.length, rows = Math.ceil(n / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true);
  L.forEach(([v, B], i) => { const [yaw, d, eh, at = 0.5, fov = 40] = v, H = Math.max(B.heightCm, B.bodyR * 2.6), c = new THREE.PerspectiveCamera(fov, w / h, 2, 100000), lift = B.S && B.S.flying ? 90 : 0; c.position.set(B.spot.x + Math.sin(yaw) * d * H, eh * H + lift, Math.cos(yaw) * d * H); c.lookAt(B.spot.x, at * H + lift, 0); const X = (i % cols) * w, Y = (rows - 1 - Math.floor(i / cols)) * h; R.setViewport(X, Y, w, h); R.setScissor(X, Y, w, h); R.setClearColor(new THREE.Color().setHex(bg, THREE.NoColorSpace)); R.render(scene, c); }); };
window.__make = async (what, o = {}) => { if (o.lift) ground.position.y = -1 - o.lift;   // (a fish hangs below his own zero)
 
  if (what === 'drake' && !o.raw) { const L = o.list || [o]; U = []; for (const [i, q] of L.entries()) { const D = new Drake(scene); await D.ready; D.s = q.s || 1; D.pos.set(q.x || 0, q.y || 0, q.z || 0); D.yaw = q.yaw || 0; Object.assign(D.want, q.w || {}); Object.assign(D.c, q.w || {}); D.nextBlink = 99; D.eyeX = q.eyeX || 0; const n = Math.round((q.t || 0.5) / 0.02); for (let j = 0; j < n; j++) { D.pose(0.02); } if (q.ph !== undefined) { D.ph = q.ph; D.pose(0.0001); } if (q.fp !== undefined) { D.fp = q.fp; D.pose(0.0001); } U.push(D); } return [U[0].rig.D.n, U[0].rig.D.idx.length / 3]; }
  if (what === 'sister') { const q = (U = new GraftSister(scene, o.who || 0)); for (let i = 0; i < 400 && !q.rig; i++) await new Promise((f) => setTimeout(f, 25)); const m = Object.getOwnPropertyNames(Object.getPrototypeOf(q)).filter((k) => typeof q[k] === 'function'); if (o.L) Object.assign(q.L, o.L); for (let i = 0; i < 80; i++) { if (q.tick) q.tick(0.05, i * 0.05); else if (q.pose) q.pose(0.05, i * 0.05); } return [q.rig.D.n, q.rig.D.idx.length / 3, m.join(' ')]; }
  if (what === 'owl') { const R0 = { root: scene, mat: (g) => toonMaterial({ vcol: true, double: true, instanced: true, glow: g }) }, F = new Flock(R0, 4), W = new Owl(R0, 1); W.sit(V3(0, 300, 0), 0); W.G.updateMatrixWorld(true); F.draw([W], new THREE.PerspectiveCamera()); for (const k in F.M) F.M[k].count = 0; for (const k in W.N) if (W.show[k]) { const m = F.M[k]; m.setMatrixAt(m.count++, W.N[k].matrixWorld); m.instanceMatrix.needsUpdate = true; } return [0, 0]; }
  if (what === 'old') { const r = stub(), q = (U = new OldOne(r, o.kind || 0, 0, 0, o.a || 0, o.pose === 'lie' || o.pose === 'sit' ? o.pose : 'up')); for (let i = 0; i < 400 && !q.rig; i++) await new Promise((f) => setTimeout(f, 25)); q.lid = o.lid ?? 0; q.want = null; if (o.at) q.look = V3(...o.at);
    for (let i = 0; i < 60; i++) q.tick(0.05); if (o.pose && !['stand', 'lie', 'sit'].includes(o.pose)) { const P = o.pose === 'up2' ? q.up2(0.01, 1) : q[o.pose](); for (let i = 0; i < 60; i++) q.pose(P, 0.05); } if (o.bare) { q.crown.visible = false; } return [q.rig.D.n, q.rig.D.idx.length / 3]; }
  if (what === 'stag' || what === 'hart') { const q = (U = new Stag({ time: 1.3, walk: 0, stride: 0, hurtT: 0 }, what === 'hart')); q.dress(scene); for (let i = 0; i < 400 && !q.d.rig; i++) await new Promise((f) => setTimeout(f, 25)); q.set(o.n ? { n: o.n, t: o.t || 0 } : null); q.from = null; q.mix = 1; q.tick(0.001); const m = new THREE.Matrix4().makeRotationY(o.a || 0); if (o.s) m.scale(V3(o.s, o.s, o.s)); q.wear(scene, m); q.show(true); return [q.d.rig.D.n, q.d.rig.D.idx.length / 3]; }
  if (what === 'keep') { const r = stub(); Object.assign(r.g, { audio: { playAt() {} }, fx: { dust() {} }, shakeAt() {}, boss: null, camera: new THREE.PerspectiveCamera() }); const q = (U = Object.create(Keepbreaker.prototype)); Object.assign(q, { g: r.g, root: scene, B: { x: 0, y: 0, a: 0 }, L: { f: 0.2, s: 0, y: 0, hz: 0.6, hip: -60, bk: 0, sd: 0, jaw: 0.25 }, look: V3(0, 200, 5000), kneel: 0, sty: 3, club: false, hat: true, time2: 0, crewT: 0, out: 1, A: {}, w: r.w, loc: r.loc, spr: {}, battery() {}, front() {} }); q.build(); for (let i = 0; i < 400 && !q.rig; i++) await new Promise((f) => setTimeout(f, 25)); if (o.kneel) q.kneel = o.kneel; for (let i = 0; i < 80; i++) { q.pose(0.05, i * 0.05); q.pel.updateMatrixWorld(true); } q.rig.pose(q.mats()); if (o.bare) for (const c of scene.children) if (c !== ground && c !== q.rig.mesh) c.visible = false; return [q.rig.D.n, q.rig.D.idx.length / 3]; }
  if (o.parts) { let n = 0, t = 0; for (const [nm, c, sc = 1, x = 0, z = 0, yaw = 0, only] of o.parts) { const Q = await stone(nm); for (const b of Object.keys(Q)) if ((!only || only === b) && Q[b] && Q[b].isBufferGeometry) { const m = new THREE.Mesh(Q[b], stoneMat(c)); m.scale.setScalar(sc); m.position.set(x, 0, z); m.rotation.y = yaw; scene.add(m); n += Q[b].attributes.position.count; t += Q[b].index.count / 3; } } return [n, t]; }   // (NOTES 501) carved stone: '{"parts":[["man",16777215,1,x,z,yaw],...]}'
  const D = await loadRig(what), g = new Rigged(D); U = { rig: g }; scene.add(g.mesh); if (o.s) { g.mesh.matrix.makeScale(o.s, o.s, o.s); } return [D.n, D.idx.length / 3];
};
// views: [[yaw, distance, eye height, look x, look y, look z, fov?], ...]; yaw 0 is from ahead of it
window.__shoot = (views, cols, w, h, bg = 0x9db8c4) => {
  const n = views.length, rows = Math.ceil(n / cols); R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true);
  views.forEach((v, i) => { const [yaw, d, eh, x = 0, y = 1500, z = 0, fov = 73] = v, c = new THREE.PerspectiveCamera(fov, w / h, 5, 100000); c.position.set(x + Math.sin(yaw) * d, eh, z + Math.cos(yaw) * d); c.lookAt(x, y, z); const X = (i % cols) * w, Y = (rows - 1 - Math.floor(i / cols)) * h; R.setViewport(X, Y, w, h); R.setScissor(X, Y, w, h); R.setClearColor(new THREE.Color().setHex(bg, THREE.NoColorSpace)); R.render(scene, c); });
  return [R.info.render.triangles];
};
// a film on one sheet: act 'rise' (an Old One gets up), 'walk', or a move of the stag's by its name; n frames, dt apart; one view, which goes along with it
window.__film = (f, v, cols, w, h, bg = 0x9db8c4) => {
  const n = f.n || 8, rows = Math.ceil(n / cols), q = U; R.setPixelRatio(1); R.setSize(w * cols, h * rows, true); R.setScissorTest(true); if (f.act === 'rise') { q.st = 'rise'; q.tt = f.t0 || 0; q.sat = !!f.sat; } if (f.act === 'walk' && q.go) q.go(0, 1e6, f.v || 430);
  for (let i = 0; i < n; i++) { const k = i ? f.dt : f.act === 'walk' ? f.t0 || 1.5 : 0.001; if (q.isStag) { q.set({ n: f.act, t: (f.t0 || 0) + i * f.dt }); q.from = null; q.mix = 1; q.tick(0.001); q.wear(scene, new THREE.Matrix4().makeRotationY(0)); } else for (let t = 0; t < k; t += 0.05) q.tick(0.05);
    const [yaw, d, eh, x = 0, y = 1500, z = 0, fov = 73] = v, X0 = (q.x || 0), Z0 = (q.y || 0), c = new THREE.PerspectiveCamera(fov, w / h, 5, 100000); c.position.set(X0 + x + Math.sin(yaw) * d, eh, Z0 + z + Math.cos(yaw) * d); c.lookAt(X0 + x, y, Z0 + z); const X = (i % cols) * w, Y = (rows - 1 - Math.floor(i / cols)) * h; R.setViewport(X, Y, w, h); R.setScissor(X, Y, w, h); R.setClearColor(new THREE.Color().setHex(bg, THREE.NoColorSpace)); R.render(scene, c); }
};
window.__U = () => U; window.__THREE = THREE; window.__scene = scene; window.__ready = true;
