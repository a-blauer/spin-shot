// (NOTES 506) The glasshouse at the bottom of the garden. Its panes can be shot out, all of them; those of the roof come down in pieces on whatever is under them. And the
// tomatoes, as big as cannon balls, that hang on their strings: shoot one down, and it bursts over the horde.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import * as Y from './props_plot.js';
import { VINES } from './ch5_garden.js';

const { GH, TRUSS } = Y, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, _m = new THREE.Matrix4();
const VS = 'attribute vec4 aS; varying vec2 u; varying vec4 s; varying vec3 wp; varying vec3 nn; void main() { u = uv; s = aS; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); wp = w.xyz; nn = normalize(mat3(instanceMatrix) * vec3(0.0, 0.0, 1.0)); gl_Position = projectionMatrix * viewMatrix * w; }';
// s.x 0 whole, 1 gone but for what still sticks in the frame; s.y a number of its own; s.zw where it was hit. Light on it: a sheen that goes by where you stand, streaks, the green along its lower edge
const FS = `uniform float t; uniform float day; varying vec2 u; varying vec4 s; varying vec3 wp; varying vec3 nn; float h(float n) { return fract(sin(n * 91.7 + s.y * 17.3) * 43758.5453); }
  void main() { vec2 p = u - s.zw; float rim = 0.0, a = atan(p.y, p.x), k = (a + 3.14159) / 6.28318 * 11.0, i = floor(k), f = fract(k), r = length(p);
    if (s.x > 0.5) { float R = mix(0.30 + 0.52 * h(i), 0.30 + 0.52 * h(mod(i + 1.0, 11.0)), f) + 0.16 * (abs(f - 0.5) - 0.25); vec2 e = min(u, 1.0 - u); float hold = step(0.12, h(i + 40.0)); if (r < R || hold < 0.5 || min(e.x, e.y) > 0.30) discard; rim = 1.0 - smoothstep(0.0, 0.03, r - R); }
    vec3 v = normalize(cameraPosition - wp); float fr = pow(1.0 - abs(dot(v, normalize(nn))), 3.0), st = smoothstep(0.90, 1.0, sin((u.x * 1.6 + u.y) * 9.0 + s.y * 6.0)) + 0.6 * smoothstep(0.96, 1.0, sin((u.x * 1.6 + u.y) * 9.0 + s.y * 6.0 + 0.7)); vec2 q = min(u, 1.0 - u); float edge = 1.0 - smoothstep(0.0, 0.018, min(q.x, q.y));
    float gr = smoothstep(0.24, 0.0, u.y + 0.06 * sin(u.x * 23.0 + s.y * 9.0) + 0.03 * sin(u.x * 61.0)) * 0.55 + 0.10 * smoothstep(0.4, 0.9, sin(u.x * 5.0 + s.y * 3.0) * sin(u.y * 4.0 + s.y * 5.0));
    vec3 c = mix(vec3(0.74, 0.88, 0.92), vec3(1.0, 0.97, 0.88), st * (0.4 + 0.6 * day)); float al = 0.11 + 0.34 * fr + 0.17 * st * (0.5 + 0.5 * day) + 0.30 * edge; c = mix(c, vec3(0.40, 0.50, 0.30), gr * 0.9); al = max(al, gr * 0.72); c = mix(c, vec3(0.94, 1.0, 1.0), rim); al = max(al, rim * 0.85); gl_FragColor = vec4(c * (0.72 + 0.34 * day), al); }`;
const SHARD = (() => { const g = new THREE.BufferGeometry(), P = [-60, -4, -46, 70, -4, -30, -10, -4, 78, -60, 4, -46, 70, 4, -30, -10, 4, 78], I = [0, 1, 2, 3, 5, 4, 0, 3, 4, 0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 3, 2, 3, 0]; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.userData.keep = true; return g; })();
const FALL = 1.0, NS = 150, RECT = [430, 390];

export class Panes {
  constructor(Ru) {
    this.Ru = Ru; this.g = Ru.g; const c = (this.c = Ru.A.c), L = (this.L = []), { W, E, R, B, y0, y1, n, L: Lb } = GH, V = (x, y, z) => V3(c[0] + x, z, c[1] + y);
    // o: its lower corner; u: along its foot; v: up it
    const put = (kind, o, u, v, gone, i, more = {}) => { const nrm = u.clone().cross(v).normalize(), mid = o.clone().addScaledVector(u, 0.5).addScaledVector(v, 0.5); L.push({ i: L.length, kind, o, u, v, n: nrm, mid, st: gone ? 1 : 0, seed: wv(i * 7.7 + 3) * 10, hx: 0.3 + 0.4 * wv(i * 3), hy: 0.3 + 0.4 * wv(i * 5), ...more }); };
    let q = 0; const gone = () => wv(++q * 3.37 + 1.9) < 0.36;
    for (const e of [-1, 1]) for (let b = 0; b < n; b++) for (let j = 0; j < 4; j++) { const a = [e * W * (1 - j / 4), E + (R - E) * j / 4], d = [e * W * (1 - (j + 1) / 4), E + (R - E) * (j + 1) / 4], y = y0 + b * Lb; const o = V(a[0], y + 20, a[1] + 8), u = V3(0, 0, Lb - 40), v = V3(d[0] - a[0], d[1] - a[1], 0).multiplyScalar(0.985); put('roof', o, u, v, gone(), q, { e, b, j, x: (a[0] + d[0]) / 2, y: y + Lb / 2 }); }
    for (const e of [-1, 1]) for (let b = 0; b < n; b++) for (const [z0, z1] of [[B + 8, B + 618], [B + 642, E - 18]]) put('side', V(e * W, y0 + b * Lb + 26, z0), V3(0, 0, Lb - 52), V3(0, z1 - z0, 0), gone(), q);
    for (const y of [y0, y1]) for (const e of [-1, 1]) { const x0 = GH.DW + 106, xm = (W + GH.DW) / 2 + 20, X = [[x0, xm - 18], [xm + 18, W - 26]]; for (const [xa, xb] of X) for (const [z0, z1] of [[B + 8, B + 618], [B + 642, E - 18]]) put('end', V(e < 0 ? -xb : xa, y, z0), V3(xb - xa, 0, 0), V3(0, z1 - z0, 0), gone(), q); for (const [xa, xb] of [[14, 406], [434, GH.DW + 14]]) put('end', V(e < 0 ? -xb : xa, y, GH.DH + 78), V3(xb - xa, 0, 0), V3(0, 366, 0), gone(), q); }
    // what they are drawn with
    const G = new THREE.PlaneGeometry(1, 1); G.translate(0.5, 0.5, 0); this.aS = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 4), 4); this.aS.setUsage(THREE.DynamicDrawUsage); G.setAttribute('aS', this.aS); const M = (this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, day: { value: 0 } } })); Ru.own.push(M); const m = (this.m = new THREE.InstancedMesh(G, M, L.length)); m.userData.noShadow = true; m.frustumCulled = false; m.renderOrder = 5; for (const p of L) { _m.makeBasis(p.u, p.v, p.n); _m.setPosition(p.o); m.setMatrixAt(p.i, _m); this.dress(p); } Ru.root.add(m);
    { const SM = new THREE.MeshBasicMaterial({ color: 0xd4eef2, transparent: true, opacity: 0.66, side: THREE.DoubleSide, depthWrite: false }); Ru.own.push(SM); this.sm = new THREE.InstancedMesh(SHARD, SM, NS); this.sm.count = 0; this.sm.frustumCulled = false; this.sm.userData.noShadow = true; this.sm.renderOrder = 5; Ru.root.add(this.sm); this.S = []; }
    // those of the roof are things of the level's: the host says when one goes. The rest go for each by himself
    for (const p of L) if (p.kind === 'roof') { p.T = Ru.target({ x: p.x, y: p.y, z0: 0, r: 1, h: 1, hp: 1, pane: p.i }); if (p.st) { p.T.st = 1; p.T.shut = true; } else p.T.shut = true; }
    this.fallQ = [];
  }
  dispose() { this.m.geometry.dispose(); this.m.dispose(); this.sm.dispose(); }
  dress(p) { this.aS.setXYZW(p.i, p.st, p.seed, p.hx, p.hy); this.aS.needsUpdate = true; }
  // how many of the roof are still in, over a place
  over(x, y) { return this.L.find((p) => p.kind === 'roof' && !p.st && Math.abs(p.x - x) < 330 && Math.abs(p.y - y) < 410); }
  // a bullet. Gives back the pane of the roof it breaks, if it does
  shot(from, dir, max) { let best = null, bt = max + 30; for (const p of this.L) { if (p.st) continue; const d = dir.dot(p.n); if (Math.abs(d) < 1e-4) continue; const t = (p.o.x - from.x) * p.n.x + (p.o.y - from.y) * p.n.y + (p.o.z - from.z) * p.n.z, T = t / d; if (T < 10 || T > bt) continue; const x = from.x + dir.x * T - p.o.x, y = from.y + dir.y * T - p.o.y, z = from.z + dir.z * T - p.o.z, uu = p.u.lengthSq(), vv = p.v.lengthSq(), a = (x * p.u.x + y * p.u.y + z * p.u.z) / uu, b = (x * p.v.x + y * p.v.y + z * p.v.z) / vv; if (a < 0 || a > 1 || b < 0 || b > 1) continue; bt = T; best = [p, a, b]; } if (!best) return null; const [p, a, b] = best; if (p.kind === 'roof') return best; this.shatter(p, a, b, dir); return null; }
  // out of the frame: a side of the house, or (after that) one of the roof
  shatter(p, a, b, dir) { if (p.st) return; p.st = 1; p.hx = clamp(a, 0.2, 0.8); p.hy = clamp(b, 0.2, 0.8); this.dress(p); const at = p.o.clone().addScaledVector(p.u, a).addScaledVector(p.v, b); if (at.distanceTo(this.g.camera.position) < 7000) { this.Ru.loud('S_PaneBreak', at, 0.9, rnd(0.92, 1.12)); this.g.fx.sparks(at, dir.clone().negate(), [0.8, 0.95, 1], 6); this.pieces(p, 7, dir, 160); } }
  // somebody comes in by the side: the panes he comes through
  burst(x, y) { const e = Math.sign(x) || 1; for (const p of this.L) if (p.kind === 'side' && !p.st && Math.sign(p.mid.x - this.c[0]) === e && Math.abs(p.mid.z - this.c[1] - y) < 440 && p.mid.y - this.Ru.w(0, 0).y < 1300) this.shatter(p, 0.5, 0.4, V3(-e, 0, 0)); }
  pieces(p, n, dir, spd) { for (let i = 0; i < n; i++) { if (this.S.length >= NS) this.S.shift(); const at = p.o.clone().addScaledVector(p.u, rnd(0.1, 0.9)).addScaledVector(p.v, rnd(0.1, 0.9)); this.S.push({ p: at, v: V3(dir.x * spd * rnd(0.2, 1) + rnd(-40, 40), rnd(-60, 20), dir.z * spd * rnd(0.2, 1) + rnd(-40, 40)), r: new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6)), w: V3(rnd(-7, 7), rnd(-4, 4), rnd(-7, 7)), s: rnd(0.8, 2.1), t: 0, g: 0 }); } }
  // one of the roof goes, on every screen. arg: where it was hit
  drop(p, arg, live) {
    if (p.st) return; const a = clamp((Array.isArray(arg) ? +arg[0] : 0.5) || 0.5, 0, 1), b = clamp((Array.isArray(arg) ? +arg[1] : 0.5) || 0.5, 0, 1); if (!live) { p.st = 1; this.dress(p); return; } const g = this.g, z = this.Ru.gh(p.x, p.y);
    this.shatter(p, a, b, V3(0, -1, 0)); this.pieces(p, 12, V3(0, 0, 0), 0); g.fx.ground(this.Ru.w(p.x, p.y, 8), 'FX_Ring', 470, 380, [1, 0.42, 0.24, 0.95], FALL, { glow: 1.5, c1: [1, 0.3, 0.16, 0.9], fadeOut: 0.08 }); this.fallQ.push({ x: p.x, y: p.y, z, t: 0 });
  }
  land(q) { const Ru = this.Ru, g = this.g, at = Ru.w(q.x, q.y, 40); Ru.loud('S_GlassFall', at, 1.2, rnd(0.92, 1.1)); if (at.distanceTo(g.player.pos) < 5000) { for (let i = 0; i < 26; i++) { const x = rnd(-1, 1) * RECT[0], y = rnd(-1, 1) * RECT[1], s = rnd(10, 30); g.fx.chips.add({ kind: 3, pos: Ru.w(q.x + x, q.y + y, 20), vel: V3(rnd(-260, 260), rnd(160, 620), rnd(-260, 260)), gravity: 1700, size: s, life: rnd(1.2, 2.6), floor: Ru.w(q.x + x, q.y + y).y, c: [0.80, 0.94, 0.98], inner: [1, 1, 1], glow: 0.35 }); } g.shakeAt(at, 260); }
    const P = g.player, dx = Math.abs(P.pos.x - at.x), dy = Math.abs(P.pos.z - at.z); if (!P.dead && dx < RECT[0] && dy < RECT[1]) P.receiveDamage(Ru.dmg(1.1), null, false, 0, 0, false, 'Falling glass');
    if (Ru.host) for (const E of g.enemies) if (!E.dead && Math.abs(E.pos.x - at.x) < RECT[0] + E.radius && Math.abs(E.pos.z - at.z) < RECT[1] + E.radius) Ru.smash(E, E.elite || E.champion ? 1.2 : 1, V3(rnd(-0.4, 0.4), 0.5, rnd(-0.4, 0.4))); }
  tick(dt) {
    this.mat.uniforms.day.value = this.Ru.day; this.fallQ = this.fallQ.filter((q) => { if ((q.t += dt) < FALL) return true; this.land(q); return false; }); if (!this.S.length && !this.sm.count) return; const O = new THREE.Object3D(); this.S = this.S.filter((s) => { s.t += dt; if (s.g) return s.t - s.g < 0.05; s.v.y -= 5600 * dt; s.p.addScaledVector(s.v, dt); s.r.x += s.w.x * dt; s.r.y += s.w.y * dt; s.r.z += s.w.z * dt; const f = this.g.zoneZ(s.p.x, s.p.z); if (s.p.y < f + 10) { s.p.y = f + 6; s.g = s.t; } return s.t < 3; }); this.S.forEach((s, i) => { O.position.copy(s.p); O.rotation.copy(s.r); O.scale.setScalar(s.s); O.updateMatrix(); this.sm.setMatrixAt(i, O.matrix); }); this.sm.count = this.S.length; this.sm.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- the tomatoes
const RED = [0.86, 0.2, 0.12], TR = 280;
export class Toms {
  constructor(Ru) { this.Ru = Ru; this.L = []; VINES.forEach(([x, y], v) => { const a = (v % 2 ? -90 : 90) / 57.2958; TRUSS.forEach(([tx, ty, tz], j) => { if (wv(v * 3.3 + j * 7.1) < 0.24) return; const X = x + tx * Math.cos(a) - ty * Math.sin(a), Yy = y + tx * Math.sin(a) + ty * Math.cos(a), G = Ru.group(X, Yy, 0); G.position.copy(Ru.w(X, Yy, tz + 40)); Ru.piece(Y.tomato((v + j) % 3), G); const T = Ru.target({ x: X, y: Yy, z0: tz - 60, r: 96, h: 190, hp: 1, tom: this.L.length, col: RED }); this.L.push({ G, T, x: X, y: Yy, z: tz + 40, t: -1, s: 1.1 + 0.2 * wv(v + j), ph: v + j }); }); }); for (const q of this.L) q.G.scale.setScalar(q.s); }
  drop(q, live) { if (q.t >= 0) return; q.t = live ? 0 : 99; if (!live) { q.G.visible = false; return; } this.Ru.loud('S_TomSnap', q.G.position, 0.8, rnd(0.9, 1.15)); q.d = Math.sqrt(2 * (q.z - 70) / 2600); this.Ru.g.fx.ground(this.Ru.w(q.x, q.y, 8), 'FX_Ring', TR * 1.1, TR * 0.9, [1, 0.42, 0.24, 0.9], q.d, { glow: 1.4, fadeOut: 0.06 }); }
  tick(dt, time) { const Ru = this.Ru, g = Ru.g; for (const q of this.L) { if (q.t < 0) { q.G.rotation.z = 0.05 * Math.sin(time * 1.1 + q.ph); q.G.rotation.x = 0.05 * Math.cos(time * 0.9 + q.ph * 2); continue; } if (q.t > 90) continue; const was = q.t; q.t += dt; if (q.t < q.d) { const f = Ru.w(q.x, q.y).y; q.G.position.y = f + q.z - 1300 * q.t * q.t; q.G.rotation.x += dt * 3; continue; } if (was < q.d) { q.G.visible = false; const at = Ru.w(q.x, q.y, 50); Ru.loud('S_TomSplat', at, 1, rnd(0.9, 1.12)); if (at.distanceTo(g.player.pos) < 5000) { for (let i = 0; i < 24; i++) { const a = rnd(0, 6.283), v = rnd(160, 760); g.fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * v, rnd(120, 620), Math.sin(a) * v), gravity: 1500, life: rnd(0.5, 0.95), size0: rnd(18, 46), size1: 12, c0: i % 4 ? [...RED, 1] : [0.96, 0.72, 0.36, 1], c1: i % 4 ? [...RED, 0.9] : [0.96, 0.72, 0.36, 0.9], groundY: at.y - 46, tex: 'FX_Disc' }); } g.fx.ground(Ru.w(q.x, q.y, 6), 'FX_Puff', TR * 0.9, TR * 1.05, [0.66, 0.12, 0.06, 0.85], 9, { fadeOut: 3 }); g.shakeAt(at, 200); } Ru.bite(at.clone().setY(at.y - 50), TR * 0.6, Ru.dmg(0.6), 'A tomato', 300); if (Ru.host) Ru.each(at, TR, (E, d) => { const v = E.pos.clone().sub(at).setY(0).normalize(); Ru.smash(E, d < TR * 0.6 ? 1 : 0.6, v); if (!E.dead && !E.isBoss) E.applyKnock(v.multiplyScalar(420).add(V3(0, 260, 0))); }); q.t = 99; } } }
}
void ease;
