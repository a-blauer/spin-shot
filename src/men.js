// (NOTES 501) The men of the King's Table. Each of them stands on a square of his own, as high as a house, and goes when he is hit hard enough: a guard slides
// off along his row, away from the shot, over whatever is in the way, until another man or the edge of the board stops him; a hare leaps on the thickest of
// the horde there is. A little later the floor lets a guard down and puts him up again on his own square; a hare leaps home. The red men are the Blight's:
// they go at you of themselves, along the row you stand in, and the row shows it first.
//
// The host says who goes where; everyone moves him by the same clock, and the host counts what he runs over.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { stone, stoneMat } from './stone.js';
import { Mark } from './beh.js';
import * as K from './props_kings.js';

const { SQ } = K, HW = 236, V = 2600, ACC = 7600, TA = V / ACC, DA = 0.5 * ACC * TA * TA, REST = 4.4, LAND = 310, COOL = 4, DOWN = 1.0, UP = 0.95, CROUCH = 0.24, AIM = 1.2, PALE = [[0.86, 0.8, 0.66], [0.74, 0.68, 0.54], [0.93, 0.88, 0.76]], REDC = [[0.66, 0.32, 0.27], [0.5, 0.22, 0.19], [0.76, 0.42, 0.34]], DUST = [0.6, 0.52, 0.42];
export const RED = 0xc8685c, REDM = 0xb05a50;
// how far he has gone after t, and how long he takes over d
const gone = (t, d) => Math.min(d, t < TA ? 0.5 * ACC * t * t : DA + (t - TA) * V), took = (d) => (d < DA ? Math.sqrt(2 * d / ACC) : TA + (d - DA) / V);
// the way he would go, laid over the floor: arrows running along it, and a ring where he would stop. Pale lines with a dark rim, so that they can be read on a pale
// square and on a green one
const wayMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { a: { value: 0 }, t: { value: 0 }, l: { value: 800 } }, vertexShader: 'uniform float l; varying vec2 q; void main() { q = vec2(position.x * 236.0, (position.y + 0.5) * l); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float a; uniform float t; uniform float l; varying vec2 q; float band(float v, float lo, float hi, float f) { return smoothstep(lo - f, lo + f, v) * (1.0 - smoothstep(hi - f, hi + f, v)); } void main() { float x = abs(q.x), end = l - 472.0, r = length(vec2(q.x, q.y - (l - 236.0))), on = 1.0 - smoothstep(end - 30.0, end, q.y), s = fract((q.y + x * 0.75) / 400.0 - t * 0.9) * 400.0, in_ = 1.0 - smoothstep(146.0, 152.0, x); float L = max(band(s, 70.0, 180.0, 4.0) * in_ * on, max(band(x, 188.0, 222.0, 3.0) * on, band(r, 172.0, 216.0, 4.0))), D = max(band(s, 50.0, 200.0, 5.0) * (1.0 - smoothstep(160.0, 166.0, x)) * on, max(band(x, 176.0, 234.0, 3.0) * on, band(r, 156.0, 230.0, 4.0))); D = max(0.0, D - L); float A = (0.07 + 0.80 * L + 0.34 * D) * smoothstep(0.0, 90.0, q.y) * a * max(on, 1.0 - smoothstep(228.0, 232.0, r)); gl_FragColor = vec4(mix(vec3(0.07, 0.10, 0.07), vec3(1.0, 0.95, 0.76), clamp(L / (L + D + 0.001) + (1.0 - step(0.01, D)), 0.0, 1.0)), A); }' });
// and he himself, as thin as air, on the square where he would stop: first only his depth, then what is seen of him, brighter at his edges
const ghostMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 n; varying vec3 v; varying float h; void main() { h = position.y; vec4 w = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * normal); v = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float a; uniform float t; varying vec3 n; varying vec3 v; varying float h; void main() { float f = 1.0 - max(0.0, dot(normalize(n), normalize(v))); gl_FragColor = vec4(mix(vec3(1.0, 0.80, 0.42), vec3(1.0, 0.96, 0.82), f), a * (0.36 + 0.58 * f * f + 0.05 * sin(h * 0.03 - t * 4.0))); }' });
const WAY = (() => { const g = new THREE.PlaneGeometry(2, 1); g.userData.keep = true; return g; })();

export class Men {
  // boards: { a: { fx, fy, y, z }, ... }; list: { b: 'a', i, j, kind, red, yaw, s } or, off a board, { x, y, kind, yaw }
  constructor(Ru, boards, list) {
    this.R = Ru; this.B = boards; this.M = []; this.redT = 3; this.on = () => true; this.way = new THREE.Mesh(WAY, wayMat()); this.way.rotation.order = 'YXZ'; this.way.rotation.x = -Math.PI / 2; this.way.visible = false; this.way.renderOrder = 2.6; this.way.userData.noShadow = true; this.way.frustumCulled = false; Ru.root.add(this.way); this.wa = 0; this.look = -1; this.gmat = ghostMat(); stone('man').then((Q) => { if (!Q || Ru.gone) return; this.ghost = new THREE.Group(); const d = new THREE.Mesh(Q.all, new THREE.MeshBasicMaterial({ colorWrite: false })), m = new THREE.Mesh(Q.all, this.gmat); d.material.transparent = true; d.renderOrder = 2.7; m.renderOrder = 2.8; for (const q of [d, m]) { q.userData.noShadow = true; this.ghost.add(q); } this.ghost.visible = false; this.dmat = d.material; Ru.root.add(this.ghost); });
    list.forEach((o, n) => {
      const [x, y] = o.b ? this.sq(o.b, o.i, o.j) : [o.x, o.y], z = Ru.gh(x, y), m = { n, kind: o.kind || 'man', red: !!o.red, b: o.b || '', i: o.i, j: o.j, hi: o.i, hj: o.j, x, y, z, hx: x, hy: y, hz: z, yaw: o.yaw || 0, hyaw: o.yaw || 0, s: o.s || 1, st: 'home', t: 9, dx: 0, dy: 0, hit: null, jolt: 0, part: o.part || 0 };
      m.H = new THREE.Group(); m.H.position.copy(Ru.abs(x, y, z)); m.H.rotation.y = this.face(m.yaw); m.H.scale.setScalar(m.s); Ru.root.add(m.H); m.mat = stoneMat(m.red ? REDM : 0xffffff); m.rmat = m.red || o.bound ? stoneMat() : null; Ru.own.push(m.mat); if (m.rmat) Ru.own.push(m.rmat);
      stone(m.kind === 'man' ? 'man' : m.kind).then((Q) => { if (!Q || Ru.gone) return; m.body = new THREE.Mesh(Q.all, m.mat); m.H.add(m.body); }); if (m.rmat) stone('manroots').then((Q) => { if (!Q || Ru.gone) return; m.roots = new THREE.Mesh(Q.all, m.rmat); m.H.add(m.roots); if (m.free) m.roots.visible = false; });
      if (m.red) { m.eyes = Ru.mat(1); m.eyes.uniforms.uColor.value.setHex(0xb848f0); for (const e of [-1, 1]) { const q = new THREE.Mesh(EYE, m.eyes); q.position.set(e * 36.5, 485.5, 121); q.scale.set(8.5, 8.5, 5); q.userData.noShadow = true; m.H.add(q); } }
      const hw = HW * m.s; m.D = Ru.solid(x, y, hw * 0.92, hw * 0.92, 620 * m.s, -40); m.D.soft = true; m.D2 = Ru.solid(x, y, hw * 0.64, hw * 0.64, 700 * m.s, -40); m.D2.soft = true; m.open = Ru.shut(x, y, hw * 0.94, hw * 0.94); if (m.kind !== 'king' && !o.bound) { m.T = Ru.target({ x, y, r: 226 * m.s, h: 600 * m.s, hp: m.kind === 'hare' ? 3 : 2.2, bulk: true, col: [1, 0.92, 0.74] }); m.T.man = n; }
      m.hole = Ru.piece(K.trap(), Ru.root); m.hole.position.copy(m.H.position); m.hole.scale.setScalar(0.001); m.hole.visible = false; this.M.push(m); });
  }
  off() { this.way.material.dispose(); this.gmat.dispose(); if (this.dmat) this.dmat.dispose(); for (const m of this.M) if (m.mk) m.mk.free(); }
  face(yaw) { return -yaw / 57.2958; }   // yaw in the level's frame: 0 looks to +y, 90 to -x; the carved men look along +z of their own, which is the same
  sq(b, i, j) { const B = this.B[b]; return [(i - (B.fx - 1) / 2) * SQ, B.y + (j - (B.fy - 1) / 2) * SQ]; }
  at(b, i, j) { return this.M.find((m) => m.b === b && m.i === i && m.j === j && m.st !== 'gone'); }
  free(b, i, j) { const B = this.B[b]; return i >= 0 && j >= 0 && i < B.fx && j < B.fy && !this.at(b, i, j); }
  run1(m, di, dj) { let n = 0; while (this.free(m.b, m.i + di * (n + 1), m.j + dj * (n + 1))) n++; return n; }
  // which way a blow along (dx, dy) sends him, and how far: away from it, or if he cannot, along the other line
  send(m, dx, dy) { const a = Math.abs(dx) >= Math.abs(dy), W = a ? [[Math.sign(dx) || 1, 0], [0, Math.sign(dy) || 1]] : [[0, Math.sign(dy) || 1], [Math.sign(dx) || 1, 0]]; for (const [i, j] of W) { const n = this.run1(m, i, j); if (n) return [i, j, n]; } return null; }
  mov(m, x, y, z) { m.x = x; m.y = y; m.z = z; const p = this.R.abs(x, y, z); m.H.position.copy(p); const hw = HW * m.s; for (const [D, k, h] of [[m.D, 0.92, 620], [m.D2, 0.64, 700]]) { D.box.min.set(p.x - hw * k, p.y - 40, p.z - hw * k); D.box.max.set(p.x + hw * k, p.y + h * m.s, p.z + hw * k); } if (m.T) m.T.pos.set(p.x, p.y + 300 * m.s, p.z); }
  settle(m) { if (m.open) m.open(); m.open = this.R.shut(m.x, m.y, HW * m.s * 0.94, HW * m.s * 0.94); }

  // ================================================================ what everyone is told
  told([what, n, a, b, c, d]) {
    const m = this.M[n | 0], Ru = this.R, g = Ru.g; if (!m) return; m.t = 0;
    if (what === 'go') { m.st = 'go'; m.dx = a; m.dy = b; m.d = c * SQ; m.fx = m.x; m.fy = m.y; m.i += a * c; m.j += b * c; m.s0 = 0; m.hit = new Set(); m.bit = false; m.mean = !!d; if (m.open) { m.open(); m.open = null; } if (m.mk) { m.mk.free(); m.mk = null; } Ru.loud('S_ManGo', m.H.position, 1.1, m.s > 1.2 ? 0.8 : rnd(0.94, 1.06)); m.jolt = 0; }
    else if (what === 'aim') { m.st = 'aim'; m.dx = a; m.dy = b; m.life = d || AIM; const L = c * SQ + 2 * HW, [x0, y0] = [m.x - a * HW, m.y - b * HW], p0 = Ru.abs(x0, y0, 0), p1 = Ru.abs(x0 + a * L, y0 + b * L, 0); if (m.mk) m.mk.free(); m.mk = new Mark(Ru.root, 1, (p0.x + p1.x) / 2, (p0.z + p1.z) / 2, { r: L / 2, w: HW + 14, yaw: Math.atan2(p1.z - p0.z, p1.x - p0.x), life: m.life, tail: 0.3, lift: m.z }); Ru.loud('S_ManAim', m.H.position, 1.2, 1); }
    else if (what === 'leap') { m.st = 'leap'; m.fx = m.x; m.fy = m.y; m.fz = m.z; m.tx = a; m.ty = b; m.tz = Ru.gh(a, b); m.back = !!c; const l = Math.hypot(a - m.x, b - m.y); m.T1 = 0.6 + l / 5200; m.arc = 480 + l * 0.2; m.yaw1 = l > 60 ? Math.atan2(-(a - m.x), b - m.y) * 57.2958 : m.yaw; if (c) m.yaw1 = m.yaw1; m.yaw0 = m.yaw; if (m.b) { m.i = d >> 4; m.j = d & 15; } if (m.open) { m.open(); m.open = null; } if (m.mk) m.mk.free(); { const p = Ru.abs(a, b, 0); m.mk = c ? null : new Mark(Ru.root, 0, p.x, p.z, { r: LAND, life: CROUCH + m.T1, tail: 0.2, lift: m.tz, col: [1, 0.8, 0.36], flat: true, friend: true }); } Ru.loud('S_HareGo', m.H.position, 1, rnd(0.95, 1.06)); }
    else if (what === 'sink') { m.st = 'sink'; Ru.loud('S_ManLift', m.H.position, 0.9, 1); }
    else if (what === 'crumble') this.crumble(m); void g;
  }
  // he is dust: the red men, when their king is beaten
  crumble(m) { if (m.st === 'gone') return; m.st = 'gone'; if (m.open) { m.open(); m.open = null; } m.D.enabled = m.D2.enabled = false; m.H.visible = false; m.hole.visible = false; if (m.mk) { m.mk.free(); m.mk = null; } if (m.T) m.T.shut = true; const Ru = this.R, p = m.H.position; Ru.loud('S_Crumble', p, 0.9, rnd(0.85, 1.15)); for (let i = 0; i < 5; i++) { const q = p.clone().add(V3(rnd(-150, 150), 80 + i * 110, rnd(-150, 150))); Ru.chips(q, 6, m.red ? REDC : PALE, 520, 40); Ru.g.fx.dust(q, m.red ? [0.6, 0.36, 0.32] : DUST, 260); } }

  // ================================================================ hits
  hit(T, at, dmg) { const m = this.M[T.man], Ru = this.R; m.jolt = 1; Ru.g.fx.dust(at, m.red ? [0.6, 0.36, 0.32] : DUST, 34); if (dmg > 0 && Math.random() < 0.6) Ru.chips(at, 2, m.red ? REDC : PALE, 260, 12); if (Ru.t - (m.ks || 0) > 0.09) { m.ks = Ru.t; Ru.loud('S_ManHit', at, 0.45, rnd(0.9, 1.15)); } }
  // the host: he has had enough
  broke(T, dir) {
    const m = this.M[T.man], Ru = this.R; Ru.set(T, 0); if (m.st === 'go' || m.st === 'leap' || m.st === 'sink' || m.st === 'rise' || m.st === 'gone') return;
    if (m.kind === 'hare') { const q = this.landing(m); if (q) Ru.cue('man', ['leap', m.n, Math.round(q[0]), Math.round(q[1]), 0, q[2] || 0]); return; }
    const w = this.send(m, dir.x, dir.z); if (w) Ru.cue('man', ['go', m.n, w[0], w[1], w[2], 0]); else { m.jolt = 1.6; Ru.loud('S_ManStop', m.H.position, 0.6, 1.2); }
  }
  // where a hare comes down: on the most of them within reach, where there is room for him
  landing(m) {
    const Ru = this.R, g = Ru.g, L = g.enemies.filter((E) => !E.dead && !E.isBoss && E.ai !== 'Flyer' && !(E.emerge > 0)); let best = null, bs = -1; const ok = (x, y) => { const p = Ru.abs(x, y, 0); return Ru.D.openAt(p.x, p.z) && !this.M.some((q) => q !== m && q.st !== 'gone' && Math.hypot(q.x - x, q.y - y) < 520) && Ru.roomy(x, y); };
    for (let k = 0; k < 26; k++) { let x, y, code = 0; if (L.length && k < 20) { const [u, v] = Ru.loc(L[Math.floor(Math.random() * L.length)].pos); x = u; y = v; } else { const a = rnd(0, 6.283), d = rnd(700, 1500); x = m.x + Math.cos(a) * d; y = m.y + Math.sin(a) * d; } if (m.b) { const B = this.B[m.b], i = Math.round(x / SQ + (B.fx - 1) / 2), j = Math.round((y - B.y) / SQ + (B.fy - 1) / 2); if (!this.free(m.b, i, j)) continue; [x, y] = this.sq(m.b, i, j); code = i * 16 + j; } const d = Math.hypot(x - m.x, y - m.y); if (d < 500 || d > 3300 || !ok(x, y)) continue; let n = 0; const p = Ru.abs(x, y, 0); for (const E of L) if (Math.hypot(E.pos.x - p.x, E.pos.z - p.z) < LAND) n++; const s = n - d / 9000 + (k >= 20 ? -2 : 0); if (s > bs || !best) { bs = s; best = [x, y, code]; } }
    return best;
  }
  // everything he runs over between two moments, or comes down on
  over(m, s0, s1) { const Ru = this.R, dir = V3(m.dx, 0.35, m.dy), hw = HW * m.s, a = Ru.abs(m.fx, m.fy, 0); for (const E of Ru.g.enemies) { if (E.dead || E.isBoss || m.hit.has(E) || (E.ai === 'Flyer' && E.pos.y > m.H.position.y + 640 * m.s)) continue; const u = (E.pos.x - a.x) * m.dx + (E.pos.z - a.z) * m.dy, v = Math.abs((E.pos.x - a.x) * m.dy - (E.pos.z - a.z) * m.dx); if (u < s0 - hw || u > s1 + hw + E.radius * 0.7 || v > hw + E.radius * 0.6 + 100) continue; m.hit.add(E); this.crush(E, (v > hw + E.radius * 0.6 ? 0.45 : m.s > 1.2 ? 3 : 1.4) * (m.mean ? 0.55 : 1), dir, m); } }
  crush(E, k, dir, m) { const Ru = this.R; Ru.smash(E, k, dir.clone().normalize()); if (!E.dead && !E.anchored && E.launch) { const v = V3(dir.x, 0, dir.z).multiplyScalar(700); if (m) { const side = Math.sign((E.pos.x - m.H.position.x) * m.dy - (E.pos.z - m.H.position.z) * m.dx) || 1; v.add(V3(m.dy * side, 0, -m.dx * side).multiplyScalar(620)); } v.y = 380; E.launch(v); } if (Ru.t - (this.sq_ || 0) > 0.07) { this.sq_ = Ru.t; Ru.loud('S_ManCrush', E.pos, 0.7, rnd(0.85, 1.15)); } }
  // nobody is left standing inside him
  clear(m) { const p = m.H.position, hw = HW * m.s; for (const E of this.R.g.enemies) { if (E.dead || E.isBoss) continue; const dx = E.pos.x - p.x, dz = E.pos.z - p.z, r = hw + E.radius * 0.7; if (Math.abs(dx) >= r || Math.abs(dz) >= r) continue; if (Math.abs(dx) > Math.abs(dz)) E.pos.x = p.x + Math.sign(dx || 1) * r; else E.pos.z = p.z + Math.sign(dz || 1) * r; } }

  // ================================================================ the host
  // red: may the red men play now, and how long between two of their moves
  run(dt, red) {
    const Ru = this.R, Ps = Ru.players();
    for (const m of this.M) {
      if (m.st === 'rest' && !m.red && m.t > (m.kind === 'hare' ? 2.1 : REST)) {
        if (m.kind === 'hare') { if (!this.M.some((q) => q !== m && q.st !== 'gone' && Math.hypot(q.x - m.hx, q.y - m.hy) < 420) && !Ps.some((p) => { const [x, y] = Ru.loc(p); return Math.hypot(x - m.hx, y - m.hy) < 420; })) Ru.cue('man', ['leap', m.n, Math.round(m.hx), Math.round(m.hy), 1, m.b ? m.hi * 16 + m.hj : 0]); else m.t -= 0.5; }
        else if ((m.i === m.hi && m.j === m.hj) || (!this.at(m.b, m.hi, m.hj) && !Ps.some((p) => { const [x, y] = Ru.loc(p); return Math.hypot(x - m.hx, y - m.hy) < 430; }))) { if (m.i === m.hi && m.j === m.hj) m.st = 'home'; else Ru.cue('man', ['sink', m.n]); } else m.t -= 0.5;
      }
      if (m.st === 'aim' && m.t >= m.life) { const n = this.run1(m, m.dx, m.dy); if (n) Ru.cue('man', ['go', m.n, m.dx, m.dy, n, 1]); else { m.st = 'rest'; m.t = 1; } }
    }
    if (!red || (this.redT -= dt) > 0) return; const L = []; for (const m of this.M) { if (!m.red || (m.st !== 'home' && m.st !== 'rest') || m.t < 1.4) continue; for (const p of Ps) { const [px, py] = Ru.loc(p), B = this.B[m.b], pi = px / SQ + (B.fx - 1) / 2, pj = (py - B.y) / SQ + (B.fy - 1) / 2; if (Math.abs(pi - m.i) < 0.72 && Math.abs(pj - m.j) > 0.7) L.push([m, 0, Math.sign(pj - m.j), Math.abs(pj - m.j)]); else if (Math.abs(pj - m.j) < 0.72 && Math.abs(pi - m.i) > 0.7) L.push([m, Math.sign(pi - m.i), 0, Math.abs(pi - m.i)]); } }
    const ok = L.map((q) => [...q, this.run1(q[0], q[1], q[2])]).filter((q) => q[4] >= Math.max(1, q[3] - 0.8)); let c = null; if (ok.length) c = ok[Math.floor(Math.random() * ok.length)]; else { /* none has you in his row: one of them goes across, to where he may */ const M = this.M.filter((m) => m.red && (m.st === 'home' || m.st === 'rest') && m.t > 2.5); for (let k = 0; k < 8 && !c && M.length; k++) { const m = M[Math.floor(Math.random() * M.length)], [i, j] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)], n = this.run1(m, i, j); if (n > 1) c = [m, i, j, n, n]; } }
    if (!c) { this.redT = 0.8; return; } this.redT = red * rnd(0.85, 1.2); Ru.cue('man', ['aim', c[0].n, c[1], c[2], c[4], AIM]); Ru.cue('king', [0, Math.round(c[0].x), Math.round(c[0].y)]);
  }

  // ================================================================ everyone
  frame(dt, near) {
    const Ru = this.R, g = Ru.g, P = g.player;
    for (const m of this.M) {
      m.t += dt; if (m.st === 'gone') continue; m.H.visible = near(m); m.jolt = Math.max(0, m.jolt - dt * 4); let tilt = 0, sx = 1, sy = 1, y = 0; const busy = m.st === 'go' || m.st === 'leap' || m.st === 'sink' || m.st === 'rise' || (m.kind === 'hare' && (m.st === 'home' ? m.t < COOL : m.st === 'rest')); if (m.T) m.T.shut = busy || !this.on(m);
      if (m.st === 'go') {
        const s = gone(m.t, m.d), was = m.s0; this.mov(m, m.fx + m.dx * s, m.fy + m.dy * s, Ru.gh(m.fx + m.dx * s, m.fy + m.dy * s)); if (Ru.host) this.over(m, was, s); m.s0 = s; tilt = 0.05 * Math.min(1, m.t / 0.14); const p = m.H.position;
        if (Math.random() < dt * 26) for (const e of [-1, 1]) g.fx.dust(p.clone().add(V3(-m.dx * 210 * m.s + m.dy * e * 190 * m.s, 26, -m.dy * 210 * m.s + m.dx * e * 190 * m.s)), DUST, 90 * m.s); if (Math.random() < dt * 40) g.fx.sparks(p.clone().add(V3(m.dy * rnd(-200, 200), 12, m.dx * rnd(-200, 200))), V3(-m.dx, 0.5, -m.dy), [1, 0.8, 0.45], 3);
        // it carries you along if you are in its way; one of the red men hurts as well
        if (m.mean && !m.bit && !P.dead) { const u = (P.pos.x - p.x) * m.dx + (P.pos.z - p.z) * m.dy, v = Math.abs((P.pos.x - p.x) * m.dy - (P.pos.z - p.z) * m.dx); if (u > -HW - 40 && u < HW + 130 && v < HW + 50 && P.pos.y - 90 < p.y + 560) { m.bit = true; P.receiveDamage(Ru.dmg(2.5), null, false, 0, 0, false, 'A red stone guard'); const side = Math.sign((P.pos.x - p.x) * m.dy - (P.pos.z - p.z) * m.dx) || 1; P.applyKnockback(V3(m.dy * side * 900 + m.dx * 500, 420, -m.dx * side * 900 + m.dy * 500)); } }
        if (s >= m.d - 0.5) { m.st = 'rest'; m.t = 0; m.mean = false; this.settle(m); if (Ru.host) this.clear(m); Ru.loud('S_ManStop', p, 1, m.s > 1.2 ? 0.75 : rnd(0.92, 1.08)); g.shakeAt(p, 500 * m.s); m.knock = 1; const o = m.b && this.at(m.b, m.i + m.dx, m.j + m.dy); if (o) o.jolt = 1.4; for (let i = 0; i < 6; i++) g.fx.dust(p.clone().add(V3(m.dx * 200 + m.dy * rnd(-200, 200), 20, m.dy * 200 + m.dx * rnd(-200, 200))), DUST, 190); }
      } else if (m.st === 'aim') { m.jolt = Math.max(m.jolt, 0.35 + 0.5 * m.t / m.life); }
      else if (m.st === 'leap') {
        const t = m.t - CROUCH; if (t < 0) { const k = Math.sin(Math.min(1, m.t / CROUCH) * Math.PI / 2); sy = 1 - 0.14 * k; sx = 1 + 0.07 * k; tilt = -0.1 * k; m.yaw = m.yaw0 + turn(m.yaw0, m.yaw1) * k; } else { const k = clamp(t / m.T1, 0, 1), z = m.fz + (m.tz - m.fz) * k + 4 * m.arc * k * (1 - k); m.yaw = m.yaw1; this.mov(m, m.fx + (m.tx - m.fx) * k, m.fy + (m.ty - m.fy) * k, z); tilt = -0.42 * Math.cos(k * Math.PI); sy = 1.05; sx = 0.98; m.D.enabled = m.D2.enabled = k > 0.93 || k < 0.05;
          if (k >= 1) { m.st = m.back ? 'home' : 'rest'; m.t = 0; if (m.back) m.yaw1 = m.hyaw; m.D.enabled = m.D2.enabled = true; this.mov(m, m.tx, m.ty, m.tz); this.settle(m); m.knock = 1.6; const p = m.H.position; Ru.loud('S_HareLand', p, 1.2, rnd(0.94, 1.06)); g.shakeAt(p, 1000); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fx.dust(p.clone().add(V3(Math.cos(a) * 270, 20, Math.sin(a) * 270)), DUST, 240); } if (Ru.landed) Ru.landed(m); if (Ru.host) { Ru.each(p, LAND, (E) => { if (!E.isBoss) this.crush(E, 1.35, V3(E.pos.x - p.x, 0.8, E.pos.z - p.z).normalize()); }); this.clear(m); } } } }
      else if (m.st === 'sink') { const k = ease(clamp(m.t / DOWN, 0, 1)); y = -720 * m.s * k; if (k > 0.5) m.D.enabled = m.D2.enabled = false; if (m.t >= DOWN) { m.st = 'rise'; m.t = 0; m.i = m.hi; m.j = m.hj; m.yaw = m.hyaw; m.D.enabled = m.D2.enabled = false; this.mov(m, m.hx, m.hy, m.hz); y = -720 * m.s; if (Ru.host) Ru.each(m.H.position, HW * m.s, (E) => { if (!E.isBoss) { Ru.smash(E, 0.5, V3(0, 1, 0)); if (!E.dead && E.launch && !E.anchored) E.launch(V3(rnd(-500, 500), 720, rnd(-500, 500))); } }); Ru.loud('S_ManLift', m.H.position, 0.8, 1.12); } }
      else if (m.st === 'rise') { const k = ease(clamp(m.t / UP, 0, 1)); y = -720 * m.s * (1 - k); if (m.t >= UP) { m.st = 'home'; m.t = 0; m.D.enabled = m.D2.enabled = true; this.settle(m); if (Ru.host) this.clear(m); m.knock = 0.6; Ru.loud('S_ManStop', m.H.position, 0.6, 1.2); } }
      if (m.kind === 'hare' && (m.st === 'home' || m.st === 'rest') && m.st === 'home') m.yaw += turn(m.yaw, m.hyaw) * Math.min(1, dt * 5);
      // the hole that lets him down, and the one he comes up by: open while he goes through it
      { const o = m.st === 'sink' ? Math.min(1, m.t / 0.16) : m.st === 'rise' ? Math.min(1, (UP - m.t) / 0.16, m.t / 0.1) : 0; m.hole.visible = o > 0.01; if (o > 0.01) { m.hole.position.copy(m.H.position); m.hole.position.y = Ru.abs(0, 0, m.st === 'rise' ? m.hz : m.z).y + 7; m.hole.scale.set(o * m.s, 1, o * m.s); } }
      m.knock = Math.max(0, (m.knock || 0) - dt * 3.2); if (m.knock > 0) { const k = m.knock; tilt += 0.05 * Math.sin((1 - Math.min(1, k)) * 22) * k * (m.dx || m.dy ? 1 : 0); sy *= 1 - 0.05 * k * Math.cos((1 - Math.min(1, k)) * 18); }
      const H = m.H; H.position.y = Ru.abs(0, 0, m.z).y + y; H.position.x = Ru.abs(m.x, 0, 0).x + (m.jolt > 0 ? m.jolt * 5 * Math.sin(Ru.t * 83 + m.n) : 0); H.scale.set(m.s * sx, m.s * sy, m.s * sx); H.rotation.set(0, this.face(m.yaw), 0); if (tilt) { if (m.st === 'leap') { _q.setFromAxisAngle(_v.set(1, 0, 0), tilt); H.quaternion.multiply(_q); } else { _q.setFromAxisAngle(_v.set(m.dy, 0, -m.dx).normalize(), tilt * (m.st === 'go' ? 1 : -1)); H.quaternion.premultiply(_q); } }
      if (m.eyes) m.eyes.uniforms.uGlow.value = m.st === 'aim' || m.mean ? 1.7 + Math.sin(Ru.t * 30) * 0.4 : 0.85; if (m.mk && !m.mk.tick(dt, Ru.t)) { m.mk.free(); m.mk = null; }
    }
    this.show(dt);
  }
  // the way the man at your sight would go
  show(dt) {
    const Ru = this.R, g = Ru.g, P = g.player, cam = g.camera; let best = null, bt = 4200; if (cam && !P.dead) { cam.getWorldDirection(_d); for (const m of this.M) { if (m.kind !== 'man' || !m.T || !Ru.ready(m.T) || (m.st !== 'home' && m.st !== 'rest' && m.st !== 'aim') || !m.H.visible) continue; const t = g.rayCyl(cam.position, _d, bt, m.T.pos.x, m.T.pos.z, m.T.r + 20, m.T.pos.y - m.T.h / 2, m.T.pos.y + m.T.h / 2 + 30); if (t !== null && t < bt) { bt = t; best = m; } } }
    let w = null; if (best) w = this.send(best, _d.x, _d.z); const id = w ? best.n * 100 + w[0] * 10 + w[1] * 3 + w[2] * 1000 : -1, W = this.way; if (id !== this.look) { if (this.wa > 0.05 && id >= 0) this.wa = Math.min(this.wa, 0.3); if (id >= 0) { this.look = id; const [i, j, n] = w, L = n * SQ, x = best.x + i * (HW + L / 2), y = best.y + j * (HW + L / 2); W.position.copy(Ru.abs(x, y, best.z + 14)); W.rotation.y = Math.atan2(-i, -j); W.scale.set(HW, L, 1); W.material.uniforms.l.value = L; const Gh = this.ghost; if (Gh) { Gh.position.copy(Ru.abs(best.x + i * L, best.y + j * L, best.z)); Gh.rotation.y = this.face(best.yaw); Gh.scale.setScalar(best.s); } } }
    this.wa += ((id >= 0 ? 1 : 0) - this.wa) * Math.min(1, dt * (id >= 0 ? 9 : 5)); if (id < 0 && this.wa < 0.03) this.look = -1; W.visible = this.wa > 0.03; W.material.uniforms.a.value = this.wa * (best && best.T ? 0.75 + 0.6 * (1 - clamp(best.T.hp / best.T.hp0, 0, 1)) : 0.75); W.material.uniforms.t.value = Ru.t; if (this.ghost) { this.ghost.visible = W.visible; this.gmat.uniforms.a.value = this.wa; this.gmat.uniforms.t.value = Ru.t; }
  }
  state() { return this.M.map((m) => [m.st === 'gone' ? 1 : 0, m.i ?? 0, m.j ?? 0, Math.round(m.x), Math.round(m.y)].join(':')).join(','); }
  put(s) { String(s).split(',').forEach((q, n) => { const m = this.M[n], [g, i, j, x, y] = q.split(':').map(Number); if (!m) return; if (g) { m.st = 'gone'; m.H.visible = false; m.D.enabled = m.D2.enabled = false; if (m.open) { m.open(); m.open = null; } if (m.T) m.T.shut = true; return; } if (Math.hypot(x - m.x, y - m.y) > 5) { m.i = i; m.j = j; m.st = 'rest'; m.t = 0; this.mov(m, x, y, this.R.gh(x, y)); this.settle(m); } }); }
}
const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _d = new THREE.Vector3(), turn = (a, b) => ((b - a + 540) % 360 + 360) % 360 - 180, EYE = (() => { const g = new THREE.IcosahedronGeometry(1, 1); g.userData.keep = true; return g; })();
