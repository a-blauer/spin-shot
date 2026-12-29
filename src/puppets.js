// (NOTES 518, 550) What the Mother Mold grows in the last third of her fight: the four Behemoths you have beaten, once more, in mold. They are the very models of those fights with mold for their
// skin (moldy, mold.js): the Keepbreaker's two arms, that come up out of the floor; the Hive Mind's engine, out of one wall and into the other; the Leviathan, that swims through the hall; and the
// Graft Sisters, grown into one, head over heels. When and where each goes, and whom it hits, is the fight's (mothermold.js): it says every frame where the thing is; what it has said nothing
// about is not there.
import * as THREE from 'three';
import { part, stoneMat } from './stone.js';
import { moldy } from './mold.js';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { Levi } from './levi.js';
import { SORTS } from './sorts.js';
import { EN, CHIM, frames, boiler, cab, chimney, drv, sideRod } from './props_engine.js';
import * as K from './props_hive.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const _a = V3(), _b = V3(), _c = V3(), _q = new THREE.Quaternion();
// the Keepbreaker's arm in his own measure: elbow, the lowest of the fist, which way the elbow lies from it; how big it is drawn here
const ARM = { el: V3(1960, 2230, -100), at: V3(2690, 212, 480), s: 0.62 }, FA = Math.atan2(ARM.el.x - ARM.at.x, ARM.el.z - ARM.at.z);
const ES = 0.255, LS = 0.60, DS = 2.3;      // how big the engine, the Leviathan and the sisters are drawn
const glow = (c, r, a) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: a }, col: { value: new THREE.Color(...c) } }, vertexShader: 'varying float f; void main() { vec4 w = modelMatrix * vec4(position, 1.0); f = dot(normalize(mat3(modelMatrix) * normal), normalize(cameraPosition - w.xyz)); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform float a; uniform vec3 col; varying float f; void main() { gl_FragColor = vec4(col * a * pow(max(0.0, f), 2.4), 1.0); }' })); m.scale.setScalar(r); m.userData.noShadow = true; return m; };

SORTS.push(() => { const g = new THREE.PlaneGeometry(1, 1), k = { vcol: true, double: true }; return [new THREE.Mesh(g, moldy(toonMaterial({ ...k, carve: true }), 270, true)), new THREE.Mesh(g, moldy(toonMaterial({ ...k, glow: 0.02 }), 270)), new THREE.Mesh(g, moldy(toonMaterial({ ...k }), 620)), new THREE.Mesh(g, moldy(stoneMat(0xffffff, { double: true }), 330))]; });
export class Puppets {
  constructor(F) {
    this.F = F; this.root = new THREE.Group(); F.root.add(this.root); this.on = {}; this.caps = []; this.fallen = []; const grp = (p = this.root) => { const G = new THREE.Group(); G.rotation.order = 'YXZ'; p.add(G); return G; }; this.G = {}; for (const k of ['fist0', 'fist1', 'eng', 'sw', 'doll']) { this.G[k] = grp(); this.G[k].visible = false; }
    const carved = moldy(stoneMat(0xffffff, { double: true }), 330), hewn = moldy(toonMaterial({ vcol: true, double: true }), 620); this.mats = [carved, hewn];
    // ---- two arms: forearm and fist, his own; above the elbow they are roots (arm(), below)
    [['R', 1], ['L', -1]].forEach(([S, e], k) => part('keep', ['hand' + S, 'lo' + S]).then((Q) => { if (!Q || !this.root) return; const P = grp(this.G['fist' + k]); P.position.set(-ARM.at.x * e, -ARM.at.y, -ARM.at.z); P.add(new THREE.Mesh(Q.g, carved)); }));
    // ---- the engine; its mouth is open and there is fire in it
    { const E = grp(this.G.eng); E.scale.setScalar(ES); E.rotation.y = Math.PI; const pc = (P, par, x = 0, y = 0, z = 0, m = hewn) => { const g = PRIM.GEOS[shapeId(P[0], P[1])]; g.userData.keep = true; const o = new THREE.Mesh(g, m); o.position.set(x, z, y); par.add(o); return o; }, at = (x, y, z, par = E) => { const q = grp(par); q.position.set(x, z, y); return q; }; const lit = toonMaterial({ vcol: true, double: true, glow: 1.2 });
      pc(frames(), E); pc(boiler(false)[0], E); pc(cab()[0], E); pc(cab()[1], E, 0, 0, 0, lit); pc(K.belly()[0], E); const [hy, hz] = K.HV.hinge; { const s = K.snout(); pc(s[0], E); pc(s[1], E, 0, 0, 0, lit); } const C = (this.crown = at(0, hy, hz)); pc(K.crown(), C, 0, -hy, -hz); pc(K.teeth(-1), E); pc(K.teeth(1), C, 0, -hy, -hz); pc(chimney(), C, 0, CHIM[0] - hy, CHIM[1] - hz);
      this.wh = [0, 1, 2, 3, 4, 5].map((i) => { const e = i & 1 ? -1 : 1, q = at(e * EN.wx, EN.wy[i >> 1], EN.axle), w = grp(q); if (e < 0) q.rotation.y = Math.PI; pc(drv(), w); return { w, e }; }); this.rods = [1, -1].map((e) => ({ e, m: pc(sideRod(), E) }));
      for (const e of [-1, 1]) { const [x, y, z] = K.HV.eye, G = at(e * x, y - hy, z - hz, C); pc(K.eye()[1], G, 0, 0, 0, lit); const h = glow([1, 0.55, 0.16], 420, 0.8); h.position.set(0, 0, -110); G.add(h); const b = at(e * K.HV.brow[0], K.HV.brow[1] - hy, K.HV.brow[2] - hz, C); pc(K.brow(), b); } const f = glow([1, 0.42, 0.10], 1, 0.9); f.scale.set(800, 660, 950); f.position.set(0, hz - 60, -3500); E.add(f); }
    // ---- the Leviathan: its own body, that finds its own way to swim
    this.sw = grp(this.G.sw); this.sw.scale.setScalar(LS); this.sw.position.copy(F.w(0, 0, 0)); this.lv = new Levi(this.sw, {}); this.lv.show(false);
    // ---- the sisters, hem to hem: one stands on the other's gown, a head at either end
    { const G = this.G.doll; this.dm = [moldy(stoneMat(0xffffff, { double: true }), 74, false, 1.35), moldy(stoneMat(0xffffff, { double: true }), 74, false, 2.1)]; [['bloom', 1, 34, [33, 166, 1], [0, 196, 7]], ['wither', -1, 26, [32, 184, 0], [0, 222, 8]]].forEach(([name, e, y0, sh, hd], i) => { const P = grp(G); P.scale.setScalar(DS); if (e < 0) P.rotation.z = Math.PI; const add = (B, par, o) => part(name, B).then((Q) => { if (!Q || !this.root) return; const m = new THREE.Mesh(Q.g, this.dm[i]); m.position.set(-o[0], -o[1], -o[2]); par.add(m); });
        const o = [0, y0, 0]; add(['hip', 'waist', 'chest', 'neck', 'head', 'jaw', 'crown', 'hairL', 'hairR', 'skF', 'skB', 'skL', 'skR'], P, o); this.dl = this.dl || []; for (const s of [1, -1]) { const A = grp(P); A.position.set(sh[0] * s - o[0], sh[1] - o[1], sh[2] - o[2]); add(['ua', 'fa', 'ha', 'fg'].map((n) => n + (s > 0 ? 'L' : 'R')), A, [sh[0] * s, sh[1], sh[2]]); this.dl.push({ A, s, e }); const y = glow([1, 0.58, 0.14], 9, 1.1); y.position.set(8.5 * s, hd[1] + 7 - o[1], hd[2] + 17 - o[2]); P.add(y); } }); }
  }
  show(k) { this.G[k].visible = true; this.on[k] = true; return this.G[k]; }
  // arm k: the lowest of its fist at `at`, its elbow toward b, where on the floor it has come up; sq: how far it is squashed
  fist(k, at, b, sq = 0) {
    const e = k ? -1 : 1, G = this.show('fist' + k), F = this.F, yw = Math.atan2(b.x - at.x, b.z - at.z) - FA * e, s = ARM.s; G.position.copy(at); G.rotation.set(0, yw, 0); G.scale.set(s * (1 + sq * 0.4), s * (1 - sq), s * (1 + sq * 0.4)); const E = _a.set((ARM.el.x - ARM.at.x) * e, ARM.el.y - ARM.at.y, ARM.el.z - ARM.at.z).multiply(G.scale).applyAxisAngle(UP, yw).add(at).clone(), y0 = F.w(0, 0, 0).y;
    if (E.y > y0 - 40) { const d = V3(at.x - E.x, at.y + 560 * s - E.y, at.z - E.z).normalize(), h = clamp((E.y - y0) / 900, 0.15, 1.5), I = E.clone().addScaledVector(d, 170); F.rt.add([V3(b.x, y0 - 160, b.z), V3(b.x, y0 + 300 * h, b.z), V3(lerp(b.x, E.x, 0.45), y0 + Math.max(420 * h, (E.y - y0) * 0.92 + 160 * h), lerp(b.z, E.z, 0.45)), E.clone().addScaledVector(d, -150), I], 190, 150, { big: true, pt: 0.02, foot: 0.5, tw: k * 2.1 }); for (const w of [1, -1]) F.rt.add([V3(b.x + 150 * w, y0 - 120, b.z), V3(b.x + 110 * w, y0 + 340 * h, b.z + 60 * w), V3(lerp(b.x, E.x, 0.5) + 60 * w, y0 + (E.y - y0) * 0.86 + 100 * h, lerp(b.z, E.z, 0.5) - 60 * w), I], 70, 52, { pt: 0.02, foot: 0.4, tw: w }); }
    const p = (x, y, z) => V3((x - ARM.at.x) * e, y - ARM.at.y, z - ARM.at.z).multiplyScalar(s).applyAxisAngle(UP, yw).add(at); this.caps.push([p(2700, 520, 440), p(2660, 840, 420), 235, 'Pfist'], [p(2560, 1130, 320), E, 175, 'Pfist'], [E, V3(b.x, y0, b.z), 150, 'Pfist']);
  }
  // the engine: the middle of its front wheels at `at`, going toward yaw
  engine(at, yaw, v, dt, time) {
    const G = this.show('eng'); G.position.copy(at); G.position.y += 7 * Math.abs(Math.sin(time * 19)); G.rotation.set(0.012 * Math.sin(time * 23), yaw, 0.022 * Math.sin(time * 11)); const f = _a.set(Math.sin(yaw), 0, Math.cos(yaw)), p = (z, y) => V3().copy(at).addScaledVector(f, z).addScaledVector(UP, y), a = (this.ra = ((this.ra || 0) + v / (EN.r * ES) * dt) % TAU); for (const { w, e } of this.wh) w.rotation.x = -a * e; for (const { e, m } of this.rods) { const c = EN.crank, b = a + (e < 0 ? Math.PI / 2 : 0); m.position.set(e * (EN.wx + 130), EN.axle + Math.cos(b) * c, EN.wy[1] - Math.sin(b) * c); } this.crown.rotation.x = 0.16 + 0.10 * Math.sin(time * 13);
    this.caps.push([p(900, 480), p(-650, 500), 235, 'Pengine'], [p(-700, 520), p(-950, 520), 270, 'Pengine'], [p(860, 760), p(860, 760), 150, 'Pengine']);
  }
  // the Leviathan with its neck at p (on the floor it is `h` up), and on from there: call it every frame
  swim(p, h, dt, time, first) {
    this.show('sw'); const L = this.lv, q = _a.copy(p).sub(this.sw.position).divideScalar(LS); q.y = h / LS; if (!L.dressed) return; if (!this.lvm) { this.lvm = true; const m = moldy(toonMaterial({ vcol: true, carve: true, double: true }), 270, true); this.mats.push(m); L.rig.mesh.material = m; const g = moldy(toonMaterial({ vcol: true, double: true, glow: 0.02 }), 270); this.mats.push(g); L.lit[0].material = g; } if (first) { L.T = []; L.N = []; L.at.copy(q); L.phase = 0; } L.show(true); L.L.gf = 0.9; L.L.jaw = 0.25 + 0.2 * Math.sin(time * 5); L.L.wag = 1; L.go(q, UP); L.tick(dt, time);
    const T = L.T, at = (d) => { let l = 0, a = L.at; for (const b of T) { const e = a.distanceTo(b); if (l + e >= d) return _b.copy(a).lerp(b, (d - l) / (e || 1)).multiplyScalar(LS).add(this.sw.position).clone(); l += e; a = b; } return _b.copy(a).multiplyScalar(LS).add(this.sw.position).clone(); }, hd = _c.copy(L.f).multiplyScalar(620 * LS).add(L.at).multiplyScalar(1); hd.copy(L.at).addScaledVector(L.f, 640).multiplyScalar(LS).add(this.sw.position); let a = hd.clone(); for (let i = 0; i < 8; i++) { const b = at(i * 560); this.caps.push([a, b, i < 5 ? 190 : 110, 'Pswim']); a = b; }
  }
  // the sisters: their middle at `at`, looking toward yaw, turned by a like the sails of a mill
  dollAt(at, yaw, a) { const G = this.show('doll'); G.position.copy(at); G.quaternion.setFromAxisAngle(UP, yaw).multiply(_q.setFromAxisAngle(_a.set(0, 0, 1), a)); for (const { A, s, e } of this.dl) A.rotation.z = s * (0.95 + 0.30 * Math.sin(a * 2 + e)); const h1 = V3(0, 560, 0).applyQuaternion(G.quaternion).add(at), h2 = V3(0, -560, 0).applyQuaternion(G.quaternion).add(at); this.caps.push([h1, h2, 190, 'Pdoll']); }
  // she is gone, and with her what she has grown: it falls together
  drop() { for (const k of ['fist0', 'fist1', 'eng', 'doll', 'sw']) if (this.G[k].visible) this.fallen.push({ G: this.G[k], v: 0, t: 0 }); }
  form(put) { for (const [a, b, r, role] of this.caps) put(a, b, r, role); }
  // something has hit one of them: it runs from there to her heart
  struck(role, at) { const F = this.F, T = F.g.time; if (this.said > T) return; this.said = T + 0.06; F.sparks = F.sparks || []; if (F.sparks.length < 14) F.sparks.push({ a: at.clone(), b: F.mo.heart.position.clone(), t: 0 }); void role; }
  tick(dt) {
    const F = this.F; for (const k in this.G) if (!this.on[k] && !this.fallen.some((q) => q.G === this.G[k])) { this.G[k].visible = false; if (k === 'sw') this.lv.show(false); }
    for (const q of this.fallen) { q.t += dt; const u = clamp(q.t / 1.1, 0, 1); q.v += 1500 * dt; q.G.position.y -= q.v * dt; if (Math.random() < 0.6) F.burst2(q.G.position.clone().setY(F.w(0, 0, 60).y), 3, 0.2); if (u >= 1) { q.G.visible = false; if (q.G === this.G.sw) { q.G.position.set(0, 0, 0); this.lv.show(false); } } } this.fallen = this.fallen.filter((q) => q.t < 1.1); this.on = {};
  }
  rest() { this.caps = []; }
  dispose() { this.lv.off(); for (const m of [...this.mats, ...this.dm]) m.dispose(); this.root.removeFromParent(); this.root = null; }
}
