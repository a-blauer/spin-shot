// (NOTES 507) What you ride in the dragon's hoard: giants' pearls and cut stones, as big as you are, each in a cage of gold. You do not shoot them: you jump on one and run
// on top of it, and it rolls the way you walk, faster than you could go and over whatever is in the way, while you shoot as ever. Jump again and you are off it, and it
// rolls on without you. Through a ring it chimes and goes harder for a while. After a time it throws you off, and lies there until the circle round it has closed again.
// They knock each other away. And in the last fight he uses them too (boss_gilt_ai.js).
//
// Whoever rides one moves it on his own machine and tells the others ten times a second; the ones nobody rides roll on the host's. What is crushed is the host's to say.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import * as L from './props_hoard.js';
import { spray } from './hoardworks.js';

export const BR = L.BALL, LAST = 12, REST = 9;
const HALF = 90, TOP = 1240, TOPH = 1560, ACC = 2500, BOUNCE = 0.62, UP = V3(0, 1, 0), _q = new THREE.Quaternion(), _a = V3(), _n = V3(), COL = [[0.36, 0.60, 1.0], [1.0, 0.36, 0.34], [0.74, 0.78, 0.92], [1.0, 0.72, 0.26]];
const RING = { vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 c; uniform float k; uniform float t; uniform float a; varying vec2 p; void main() { float r = length(p), w = smoothstep(0.80, 0.83, r) * smoothstep(1.0, 0.97, r); float g = atan(p.x, -p.y) / 6.2831853 + 0.5; float on = step(g, k); float s = k >= 1.0 ? 0.62 + 0.26 * sin(t * 3.2) : 0.72; float d = k >= 1.0 ? smoothstep(0.5, 1.0, r) * 0.18 : 0.0; gl_FragColor = vec4(mix(c, vec3(1.0), 0.25), a * max(w * mix(0.16, s, on), d)); if (gl_FragColor.a < 0.02) discard; }' };

export class Balls {
  // o: { list: [[x, y, colour, part]], hoops: () => [{ x, y, a, on }], bumps: [{ x, y, r } | { x, y, w, d, c, s }], walls: () => [[y, x0, x1, half thick]], y0, y1, hx, pond }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.mine = null; this.kick = 0; const g = Ru.g, geo = (this.geo = new THREE.RingGeometry(0.4, 1, 40, 1).rotateX(-Math.PI / 2));
    this.L = o.list.map(([x, y, k, part], i) => { const B = { i, k, part, p: Ru.w(x, y, BR), v: V3(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 2, i * 3)), by: 0, t: 0, rest: -9, hot: 0, n: 0, foe: 0, hit: new Map(), home: [x, y], show: true, far: 0 }; B.m = Ru.piece(L.orb(k), Ru.root); B.m.quaternion.copy(B.q); B.m.position.copy(B.p); B.ring = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...RING, uniforms: { c: { value: new THREE.Color(...COL[k]) }, k: { value: 1 }, t: { value: 0 }, a: { value: 1 } }, transparent: true, depthWrite: false, fog: false })); B.ring.scale.setScalar(168); B.ring.renderOrder = 1; B.ring.userData.noShadow = true; Ru.root.add(B.ring); return B; });
    g.carry = (Q, dt) => this.hold(Q, dt); g.letGo = (Q) => this.drop(Q);
  }
  off() { const g = this.R.g; g.carry = null; g.letGo = null; this.geo.dispose(); for (const B of this.L) B.ring.material.dispose(); if (this.hum) this.hum(); }
  z(x, y) { const o = this.o, P = o.pond, h = this.R.gh(x, y); return P && Math.hypot(x - P.x, y - P.y) < P.r + 60 ? Math.max(h, P.z - BR * 0.75) : h; }
  wet(x, y) { const P = this.o.pond; return !!P && Math.hypot(x - P.x, y - P.y) < P.r - 80; }
  // the ball this machine moves: the one it rides; the host every one that nobody else does
  own(B) { return B === this.mine || (this.R.host && (!B.by || B.by === 'me')); }

  // ================================================================ how one rolls: [x, y] of the level's own frame
  move(B, dt, drive = null) {
    const c = this.R.A.c, o = this.o; let x = B.p.x - c[0], y = B.p.z - c[1]; const v = B.v, wet = this.wet(x, y);
    // down the slope, and slower by and by
    { const e = 60, gx = (this.z(x + e, y) - this.z(x - e, y)) / (2 * e), gy = (this.z(x, y + e) - this.z(x, y - e)) / (2 * e); if (!wet && Math.hypot(gx, gy) > 0.012) { v.x -= gx * 900 * dt; v.z -= gy * 900 * dt; } }
    const s = Math.hypot(v.x, v.z); if (!drive) { const k = Math.max(0, s - (70 + s * (wet ? 1.1 : 0.34)) * dt) / (s || 1); v.x *= k; v.z *= k; if (s < 26) { v.x = v.z = 0; } } else if (wet) { const k = Math.exp(-dt * 0.5); v.x *= k; v.z *= k; }
    const l = Math.hypot(v.x, v.z) * dt, n = Math.max(1, Math.ceil(l / 36)), h = dt / n;
    for (let i = 0; i < n; i++) { const x0 = x, y0 = y; x += v.x * h; y += v.z * h; [x, y] = this.stop(B, x, y); this.hoop(B, x0, y0, x, y); }
    // the others
    for (const A of this.L) { if (A === B || !A.show) continue; const dx = A.p.x - c[0] - x, dy = A.p.z - c[1] - y, d = Math.hypot(dx, dy); if (d > 2 * BR || d < 1) continue; const nx = dx / d, ny = dy / d, rel = (v.x - A.v.x) * nx + (v.z - A.v.z) * ny; x -= nx * (2 * BR - d) * 0.6; y -= ny * (2 * BR - d) * 0.6; if (rel <= 0) continue; const m = drive ? 0.45 : 0.96; v.x -= nx * rel * m; v.z -= ny * rel * m; const w = rel * (drive ? 1.35 : 0.96); if (this.own(A) || !this.R.host) { A.v.x += nx * w; A.v.z += ny * w; } this.clack(B, rel); if (this.R.host) { A.foe = Math.max(A.foe, B.foe); this.tell(A, true); } else this.R.ask(['knock', A.i, Math.round(nx * w), Math.round(ny * w)]); }
    const z = this.z(x, y) + BR; B.p.set(c[0] + x, z, c[1] + y); const s1 = Math.hypot(v.x, v.z); if (s1 > 1) { _a.set(v.z / s1, 0, -v.x / s1); B.q.premultiply(_q.setFromAxisAngle(_a, s1 * dt / BR)); }
  }
  // what stops it: the edge of the lawn, a net or a sheet while it is up, whatever stands about
  stop(B, x, y) {
    const o = this.o, v = B.v, r = BR, hit = (nx, ny, d) => { x += nx * d; y += ny * d; const q = v.x * nx + v.z * ny; if (q < 0) { v.x -= (1 + BOUNCE) * q * nx; v.z -= (1 + BOUNCE) * q * ny; if (q < -130) this.clack(B, -q); if (B.foe && q < -100) B.foe = B.foe > 1 ? B.foe - 1 : 0; } };
    if (x > o.hx - r) hit(-1, 0, x - o.hx + r); else if (x < -o.hx + r) hit(1, 0, -o.hx + r - x); if (y < o.y0 + r) hit(0, 1, o.y0 + r - y); else if (y > o.y1 - r) hit(0, -1, y - o.y1 + r);
    for (const [wy, a, b, h] of o.walls(B)) if (x > a - r * 0.6 && x < b + r * 0.6 && Math.abs(y - wy) < h + r) { const e = y < wy ? -1 : 1, d = h + r - Math.abs(y - wy); if (d < 160) hit(0, e, d); else { const f = x - a < b - x ? -1 : 1; hit(f, 0, f < 0 ? x - a + r * 0.6 : b - x + r * 0.6); } }
    for (const Q of this.near(x, y)) { const dx = x - Q.x, dy = y - Q.y; if (Q.r) { const d = Math.hypot(dx, dy); if (d < Q.r + r && d > 0.1) hit(dx / d, dy / d, Q.r + r - d); } else { const u = dx * Q.c + dy * Q.s, w = -dx * Q.s + dy * Q.c, cu = clamp(u, -Q.w, Q.w), cw = clamp(w, -Q.d, Q.d); let eu = u - cu, ew = w - cw, d = Math.hypot(eu, ew); if (d >= r) continue; let k; if (d < 0.1) { if (Q.w - Math.abs(u) < Q.d - Math.abs(w)) { eu = u < 0 ? -1 : 1; ew = 0; k = Q.w - Math.abs(u) + r; } else { ew = w < 0 ? -1 : 1; eu = 0; k = Q.d - Math.abs(w) + r; } } else { eu /= d; ew /= d; k = r - d; } hit(eu * Q.c - ew * Q.s, eu * Q.s + ew * Q.c, k); } }
    if (o.posts) for (const [a, b, q] of o.posts()) { const d = Math.hypot(x - a, y - b); if (d < q + r && d > 0.1) hit((x - a) / d, (y - b) / d, q + r - d); }
    for (const H of o.hoops()) if (H.on) for (const e of [-1, 1]) { const px = H.x + Math.cos(H.a) * e * 210, py = H.y + Math.sin(H.a) * e * 210, d = Math.hypot(x - px, y - py); if (d < 20 + r && d > 0.1) hit((x - px) / d, (y - py) / d, 20 + r - d); }
    return [x, y];
  }
  // what stands about, by squares of 600
  near(x, y) { if (!this.grid) { this.grid = new Map(); for (const Q of this.o.bumps) { const e = Q.r || Math.hypot(Q.w, Q.d); for (let j = Math.floor((Q.y - e - 120) / 600); j <= Math.floor((Q.y + e + 120) / 600); j++) for (let i = Math.floor((Q.x - e - 120) / 600); i <= Math.floor((Q.x + e + 120) / 600); i++) { const k = i * 1000 + j; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(Q); } } } return this.grid.get(Math.floor(x / 600) * 1000 + Math.floor(y / 600)) || []; }
  hoop(B, x0, y0, x1, y1) {
    if (B !== this.mine) return; for (const H of this.o.hoops()) { if (!H.on) continue; const c = Math.cos(H.a), s = Math.sin(H.a), a = -(x0 - H.x) * s + (y0 - H.y) * c, b = -(x1 - H.x) * s + (y1 - H.y) * c; if (a * b > 0 || a === b) continue; const u = (x1 - H.x) * c + (y1 - H.y) * s; if (Math.abs(u) > 200 || H.last === B.i && this.t - H.lt < 1.2) continue; H.last = B.i; H.lt = this.t; B.n++; this.ping(B, H); const m = [B.i, B.n, Math.round(H.x), Math.round(H.y)]; if (this.R.host) this.R.cue('hoop', m); else this.R.ask(['hoop', ...m]); }
  }
  ping(B, H) { B.hot = 4; B.t = Math.min(LAST, B.t + 3); const R = this.R, at = R.w(H.x, H.y, 480); R.loud('S_Hoop', at, 1.1, 2 ** (Math.min(12, [0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, B.n - 1)]) / 12)); for (const e of [-1, 1]) spray(R.g, R.w(H.x + e * 230 * Math.cos(H.a || 0), H.y + e * 230 * Math.sin(H.a || 0), 90), 12, 360, { spread: 40, up: 1.3, s: 13 }); R.g.fx.sparks(at, UP, [1, 0.9, 0.6], 10); }
  clack(B, q) { if (this.t - (B.ct || -9) < 0.12) return; B.ct = this.t; this.R.loud('S_Clack', B.p, clamp(q / 700, 0.25, 1.1), rnd(0.94, 1.08)); }

  // ================================================================ on top of it
  ready(B) { return B.show && !B.by && B !== this.mine && this.t > B.rest && B.foe < 1; }
  // may he get on? He has to come down on it, or nearly
  mount(Q) {
    const R = this.R; if (this.mine || Q.dead || Q.downed || Q.grappling || Q.wallRunning || this.lift) return; const f = Q.pos.y - HALF; for (const B of this.L) { if (!B.show) continue; const dx = Q.pos.x - B.p.x, dz = Q.pos.z - B.p.z, d = Math.hypot(dx, dz), top = B.p.y + BR; if (d > 260) continue;
      if (this.ready(B) && Q.vel.y < 90 && d < 118 && f > top - 84 && f < top + 60) { this.mine = B; B.by = 'me'; B.t = LAST; B.n = 0; B.hot = 0; B.v.x += (Q.vel.x - B.v.x) * 0.6; B.v.z += (Q.vel.z - B.v.z) * 0.6; this.t0 = this.t; this.sent = 0; R.g.audio.play('S_BallUp', 0.7, 1); const me = String(R.g.net.me || 'me'); if (R.host) R.cue('on', [B.i, me]); else R.ask(['on', B.i, me]); return; }
      // walk into one and it rolls away from you; you do not walk through it
      if (d < BR + 34 && f < top - 40 && B.by !== 'me' && !(this.L.some((q) => q === this.mine))) { const nx = dx / (d || 1), nz = dz / (d || 1), m = BR + 34 - d; Q.pos.x += nx * m * 0.7; Q.pos.z += nz * m * 0.7; const q = -(Q.vel.x * nx + Q.vel.z * nz); if (q > 60 && !B.by && !B.foe) { const w = Math.min(520, q * 0.62), vx = -nx * w, vz = -nz * w; if (R.host) { if (Math.hypot(B.v.x, B.v.z) < w) { B.v.x = vx; B.v.z = vz; } } else if (this.t > this.kick) { this.kick = this.t + 0.25; R.ask(['kick', B.i, Math.round(vx), Math.round(vz)]); } } } }
  }
  hold(Q, dt) {
    const B = this.mine; if (!B) return false; const R = this.R; if (Q.dead || Q.downed || Q.grappling || !B.show) { this.leave(Q, 0); return false; }
    const d = Q.inputDir(), top = B.hot > 0 ? TOPH : TOP, a = ACC * (B.hot > 0 ? 1.3 : 1), v = B.v; if (Q.dashT > 0) { const f = d.lengthSq() > 0.01 ? d.clone() : Q.forward(), s = Math.max(1500, Math.hypot(v.x, v.z)); v.x = f.x * s; v.z = f.z * s; Q.dashT = 0; }
    // it goes the way you walk: it turns with you sooner than it speeds up
    const s = Math.hypot(v.x, v.z), w = d.lengthSq(); if (w > 0.01) { const k = Math.min(1, dt * 2.6); v.x += (d.x * s - v.x) * k + d.x * a * dt; v.z += (d.z * s - v.z) * k + d.z * a * dt; } else { const k = Math.exp(-dt * 1.1); v.x *= k; v.z *= k; } const s1 = Math.hypot(v.x, v.z); if (s1 > top) { const k = Math.max(top / s1, Math.exp(-dt * 5)); v.x *= k; v.z *= k; }
    this.move(B, dt, d); B.t -= dt; B.hot = Math.max(0, B.hot - dt); const sp = Math.hypot(v.x, v.z), u = clamp((this.t - this.t0) / 0.16, 0, 1), y = B.p.y + BR + HALF + 5 * Math.sin(this.t * (6 + sp * 0.012)) * clamp(sp / 500, 0, 1), W = B.t < 2.5 ? 16 * Math.sin(this.t * 26) * (1 - B.t / 2.5) : 0;
    Q.pos.set(B.p.x + W, Q.pos.y + (y - Q.pos.y) * Math.min(1, 0.35 + u), B.p.z); Q.vel.set(v.x, 0, v.z); Q.grounded = true; Q.timeSinceJump = 0.3; Q.sliding = false; Q.wallRunning = false; Q.airJumps = 0; Q.fovKick = Math.max(Q.fovKick || 0, sp / 260); if (B.t < 2.5 && (this.tk = (this.tk || 0) - dt) <= 0) { this.tk = 0.3; R.g.audio.play('S_Clack', 0.35, 1.5); }
    if (B.t <= 0) { this.leave(Q, 460); return true; } if ((this.sent -= dt) <= 0) { this.sent = 0.1; const m = [B.i, Math.round(B.p.x - R.A.c[0]), Math.round(B.p.z - R.A.c[1]), Math.round(v.x), Math.round(v.z), B.hot > 0 ? 1 : 0]; if (R.host) R.cue('ball', m); else R.ask(['ball', ...m]); } return true;
  }
  drop(Q) { if (!this.mine) return false; this.leave(Q, 620); return true; }
  leave(Q, up) { const B = this.mine; if (!B) return; this.mine = null; B.by = 0; B.rest = this.t + REST; B.hot = 0; if (up) { Q.vel.set(B.v.x * 0.7, up, B.v.z * 0.7); Q.grounded = false; Q.launchedT = 0.08; Q.airJumps = 0; Q.timeSinceJump = 0; } const R = this.R, m = [B.i, Math.round(B.p.x - R.A.c[0]), Math.round(B.p.z - R.A.c[1]), Math.round(B.v.x), Math.round(B.v.z)]; if (R.host) R.cue('off', m); else R.ask(['off', ...m]); }

  // ================================================================ the wire. What a guest says of his ball, the host says to everyone
  tell(B, now = false) { if (!now && this.t < (B.tt || 0)) return; B.tt = this.t + 0.14; const c = this.R.A.c; this.R.cue('ball', [B.i, Math.round(B.p.x - c[0]), Math.round(B.p.z - c[1]), Math.round(B.v.x), Math.round(B.v.z), B.foe ? 2 : 0]); }
  asked(a) { const B = this.L[a[1] | 0]; if (!B) return false; if (a[0] === 'on') { if (!B.by) { B.by = String(a[2] || 'x').slice(0, 60); B.t = LAST; B.at = this.t; } this.R.cue('on', [B.i, B.by]); return true; } if (a[0] === 'ball') { if (B.by !== 'me') { this.put(B, a.slice(1)); this.R.cue('ball', a.slice(1)); } return true; } if (a[0] === 'off') { B.by = 0; this.put(B, a.slice(1)); this.R.cue('off', a.slice(1)); return true; } if (a[0] === 'kick' || a[0] === 'knock') { if (!B.by) { B.v.x = clamp(+a[2] || 0, -2400, 2400); B.v.z = clamp(+a[3] || 0, -2400, 2400); this.tell(B, true); } return true; } if (a[0] === 'hoop') { this.R.cue('hoop', a.slice(1)); return true; } return false; }
  put(B, a) { const c = this.R.A.c, x = +a[1] || 0, y = +a[2] || 0; B.to = V3(c[0] + x, 0, c[1] + y); B.v.set(+a[3] || 0, 0, +a[4] || 0); B.hot = a[5] === 1 ? 0.4 : 0; if (a[5] === 2) B.foe = Math.max(1, B.foe); B.heard = this.t; }
  cued(kind, a) {
    if (!Array.isArray(a)) return false; const B = this.L[a[0] | 0]; if (kind === 'on') { if (B && B !== this.mine) { B.by = String(a[1]); B.at = this.t; B.t = LAST; } else if (B && B === this.mine && !this.R.host && String(a[1]) !== String(this.R.g.net.me || 'me')) { this.mine = null; B.by = String(a[1]); } return true; }
    if (kind === 'ball') { if (B && B !== this.mine && !this.R.host) this.put(B, a); return true; } if (kind === 'off') { if (B && B !== this.mine) { B.by = 0; B.rest = this.t + REST; if (!this.R.host) this.put(B, a); } return true; }
    if (kind === 'hoop') { if (B && B !== this.mine) { const at = { x: +a[2] || 0, y: +a[3] || 0 }; B.n = a[1] | 0; const t = B.t; this.ping(B, at); B.t = t; } return true; } return false;
  }

  // ================================================================ every frame
  // the host: what it rolls over
  crush(B) {
    const R = this.R, s = Math.hypot(B.v.x, B.v.z); if (s < 420) return; const hot = B.hot > 0 ? 1.5 : 1, dx = B.v.x / s, dz = B.v.z / s; for (const E of R.g.enemies) { if (E.dead || E.remote || E.isBoss || E.burrowed) continue; const ex = E.pos.x - B.p.x, ez = E.pos.z - B.p.z, d = Math.hypot(ex, ez); if (d > BR + 26 + E.radius || E.pos.y - E.half > B.p.y + BR + 30 || (B.hit.get(E.id) || 0) > this.t) continue; if (ex * dx + ez * dz < -60) continue; B.hit.set(E.id, this.t + 0.45); const n = V3(ex / (d || 1), 0.75, ez / (d || 1)); E._flat = this.t; R.smash(E, clamp(s / 950, 0.35, 1.35) * hot, n, B.by && B.by !== 'me' ? B.by : null); if (!E.dead) E.applyKnock(V3(dx * s * 0.55 + n.x * 260, 360, dz * s * 0.55 + n.z * 260)); this.R.balled = (this.R.balled || 0) + (E.dead ? 1 : 0); if ((B.st || 0) < this.t) { B.st = this.t + 0.09; R.cue('squash', [Math.round(E.pos.x - R.A.c[0]), Math.round(E.pos.z - R.A.c[1])]); } }
  }
  frame(dt) {
    this.t += dt; const R = this.R, g = R.g, Q = g.player, cam = g.camera.position; if (!this.mine) this.mount(Q); let loud = 0, lp = null;
    for (const B of this.L) {
      if (!B.show) { B.m.visible = B.ring.visible = false; continue; } B.hit.size > 60 && B.hit.clear(); const s = Math.hypot(B.v.x, B.v.z);
      if (B === this.mine) { if (R.host) this.crush(B); } else if (R.host && !B.by) { if (s > 0 || B.foe) { this.move(B, dt); B.hot = 0; if (Math.hypot(B.v.x, B.v.z) < 330) B.foe = 0; this.crush(B); if (Math.hypot(B.v.x, B.v.z) > 30) { this.tell(B); B.said = false; } else if (!B.said) { B.said = true; this.tell(B, true); } } }
      else { // somebody else's: it rolls on as it was last heard of, and goes over to where it is said to be
        if (B.by && this.t - (B.heard || B.at || 0) > 3 && R.host) { B.by = 0; B.rest = this.t + REST; } B.hot = Math.max(0, B.hot - dt); B.t = Math.max(0, B.t - dt); if (s > 0) this.move(B, dt, B.by ? UP : null); if (B.to) { B.to.x += B.v.x * dt; B.to.z += B.v.z * dt; const k = Math.min(1, dt * 7), far = Math.hypot(B.to.x - B.p.x, B.to.z - B.p.z) > 900; B.p.x += (B.to.x - B.p.x) * (far ? 1 : k); B.p.z += (B.to.z - B.p.z) * (far ? 1 : k); const [x, y] = R.loc(B.p); B.p.y = this.z(x, y) + BR; if (s < 1 && Math.hypot(B.to.x - B.p.x, B.to.z - B.p.z) < 1) B.to = null; } if (R.host) this.crush(B); }
      // how it looks
      const [x, y] = R.loc(B.p), wet = this.wet(x, y); B.m.visible = true; B.m.position.copy(B.p); if (wet) B.m.position.y += 7 * Math.sin(this.t * 2.2 + B.i); B.m.quaternion.copy(B.q); const U = B.ring.material.uniforms, on = this.t > B.rest, held = !!B.by || s > 420 || B.foe > 0; U.k.value = on ? 1 : clamp(1 - (B.rest - this.t) / REST, 0, 1); U.t.value = this.t + B.i; U.a.value += ((held ? 0 : 1) - U.a.value) * Math.min(1, dt * 6); B.ring.visible = U.a.value > 0.03; if (B.ring.visible) { const T = R.A.terrain; B.ring.position.set(B.p.x, (wet ? B.p.y - BR * 0.25 : R.A.terrain.H(B.p.x, B.p.z)) + 5, B.p.z); if (T && !wet) { _n.copy(T.normal(x, y)); B.ring.quaternion.setFromUnitVectors(UP, _n); } else B.ring.quaternion.identity(); }
      const d = cam.distanceTo(B.p); if (s > 60 && d < 5000) { const k = s / 1300 * clamp(1.2 - d / 5000, 0, 1); if (k > loud) { loud = k; lp = B.p; }
        // coins from under it; a streak of its colour when it goes hard
        if (Math.random() < dt * s * 0.034) { const c = [[1, 0.78, 0.30], [0.92, 0.64, 0.20], [1, 0.88, 0.5]][Math.floor(Math.random() * 3)]; g.fx.add({ pos: B.p.clone().add(V3(rnd(-60, 60), -BR + 10, rnd(-60, 60))), vel: V3(-B.v.x * 0.16 + rnd(-140, 140), rnd(180, 420), -B.v.z * 0.16 + rnd(-140, 140)), gravity: 1300, life: rnd(0.45, 0.8), size0: rnd(16, 26), size1: 14, c0: [...c, 1], c1: [...c, 1], fadeOut: 0.1, tex: 'FX_Disc', kind: 'fx', glow: 0.2 }); }
        if (B.hot > 0 || B.foe) { const c = B.foe ? [1, 0.42, 0.2] : COL[B.k]; if ((B.tr = (B.tr || 0) - dt) <= 0) { B.tr = 0.03; for (const e of [-1, 0, 1]) g.fx.add({ pos: B.p.clone().add(V3(e * B.v.z / s * 62, rnd(-30, 50), -e * B.v.x / s * 62)), vel: V3(0, 0, 0), life: 0.32, size0: 64, size1: 14, c0: [...c, 0.5], c1: [...c, 0], tex: 'FX_Glow', glow: 1, kind: 'fx' }); } } }
    }
    // how it sounds: one hum for the loudest of them
    if (loud > 0.04 && lp) { if (!this.snd) this.snd = 0; if ((this.snd -= dt) <= 0) { this.snd = 0.22; g.audio.playAt('S_BallRoll', lp, clamp(loud, 0.1, 1) * 0.7, 0.7 + 0.5 * loud + rnd(-0.03, 0.03)); } }
  }
  squash(a) { const R = this.R, at = R.w(+a[0] || 0, +a[1] || 0, 20); R.loud('S_BallSquash', at, 0.6, rnd(0.85, 1.15)); for (let i = 0; i < 7; i++) R.g.fx.add({ pos: at.clone().add(V3(rnd(-40, 40), rnd(0, 60), rnd(-40, 40))), vel: V3(rnd(-360, 360), rnd(120, 420), rnd(-360, 360)), gravity: 1100, life: rnd(0.35, 0.6), size0: rnd(10, 20), size1: 4, c0: [0.5, 0.62, 0.72, 1], c1: [0.35, 0.45, 0.55, 0], tex: 'FX_Disc', kind: 'fx' }); }
}
