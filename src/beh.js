// What the Behemoth fights share (NOTES 379). All four read the same way, so what you learn in one holds in the next:
//   red on the floor   get out of it before it fills
//   yellow             jump it
//   gold, swelling     shoot it
// A fight is a string of moves. The host picks one and tells everyone; every machine then plays the same move by the same clock,
// moves the body by it, draws what it is about to do on the floor, and sees to its own player when it lands. Nothing is
// immune: the body always takes a share, and breaking the gold parts brings the thing down, open, for a few seconds of all of it.
import * as THREE from 'three';
import { shapeId } from './world.js';
import { lin } from './data.js';
import { toonMaterial } from './render.js';
import { TERR, TU } from './fxmat.js';
import { LIVE } from './danger.js';
import { SORTS } from './sorts.js';

const RAIN = 1.15;   // how long before it lands each stone of a shower has its mark on the floor

export const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + (b - a) * Math.random();
export const ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
export const eout = (t, p = 3) => 1 - Math.pow(1 - clamp(t, 0, 1), p), ein = (t, p = 3) => Math.pow(clamp(t, 0, 1), p);
export const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
export const RED = [1, 0.16, 0.06], YEL = [1, 0.82, 0.12], GOLD = [1, 0.74, 0.16];

// ---------------------------------------------------------------- what it is about to do, on the floor
const PLANE = new THREE.PlaneGeometry(2, 2, 24, 24); PLANE.rotateX(-Math.PI / 2); PLANE.userData.keep = true;
const floorMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide,
  uniforms: { ...TU, kind: { value: 0 }, sz: { value: new THREE.Vector4(1, 1, 0, 0) }, k: { value: 0 }, a: { value: 1 }, col: { value: new THREE.Color() }, t: { value: 0 } },
  vertexShader: TERR + 'uniform vec4 sz; varying vec2 p; void main() { p = vec2(position.x, -position.z) * sz.xy * 1.03; vec4 w = modelMatrix * vec4(position.x * sz.x * 1.03, 0.0, position.z * sz.y * 1.03, 1.0); w.y += lay(w.xz); gl_Position = projectionMatrix * viewMatrix * w; }',
  // kind 0 a disc (sz.z the hole in it), 1 a lane (sz.x half long, sz.y half wide), 2 a piece of a disc facing +x (sz.w half its angle)
  fragmentShader: `uniform int kind; uniform vec4 sz; uniform float k; uniform float a; uniform vec3 col; uniform float t; varying vec2 p;
    void main() { float d, f; // d: how far inside the edge; f: how far along the fill
      if (kind == 1) { d = min(sz.x - abs(p.x), sz.y - abs(p.y)); f = (p.x + sz.x) / (2.0 * sz.x); }
      else { float r = length(p); d = min(sz.x - r, sz.z > 0.0 ? r - sz.z : 1e5); f = sz.z > 0.0 ? (r - sz.z) / (sz.x - sz.z) : r / sz.x; if (kind == 2) { float an = abs(atan(p.y, p.x)); d = min(d, (sz.w - an) * r); } }
      if (d < 0.0) discard;
      float e = 1.0 - smoothstep(10.0, 26.0, d), in1 = step(f, k), front = (1.0 - smoothstep(0.0, 0.05, k - f)) * in1, st = smoothstep(0.42, 0.5, abs(fract((p.x + p.y) / 190.0 - t * 0.7) - 0.5));
      float al = 0.16 + 0.05 * st + 0.34 * in1 + 0.35 * front; vec3 c = mix(col, vec3(1.0, 0.95, 0.8), front * 0.5 + e * 0.35); gl_FragColor = vec4(c, max(al, e * 0.95) * a); }` });
const fenceMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...TU, a: { value: 1 }, col: { value: new THREE.Color() } },
  vertexShader: TERR + 'varying float h; void main() { h = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); w.y += lay(w.xz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform float a; uniform vec3 col; varying float h; void main() { gl_FragColor = vec4(col * pow(1.0 - h, 2.0) * 0.55 * a, 1.0); }' });
const FENCE = new THREE.CylinderGeometry(1, 1, 1, 56, 1, true); FENCE.translate(0, 0.5, 0);
export class Mark {
  constructor(root, kind, x, z, o) {
    this.life = o.life; this.age = 0; this.G = new THREE.Group(); this.G.position.set(x, 11 + (o.lift || 0), z); this.G.rotation.y = -(o.yaw || 0); root.add(this.G);
    this.m = new THREE.Mesh(PLANE, floorMat()); this.m.renderOrder = 3; this.m.frustumCulled = false; this.m.userData.noShadow = true; const u = this.m.material.uniforms; u.kind.value = kind; u.sz.value.set(o.r, kind === 1 ? o.w : o.r, o.r0 || 0, o.half || 0); u.col.value.setRGB(...(o.col || RED)); this.G.add(this.m); this.u = u; if (o.low) { this.m.material.polygonOffsetFactor = -0.4; this.m.material.polygonOffsetUnits = -1; }
    if (kind === 0 && !o.r0 && !o.flat) { this.f = new THREE.Mesh(FENCE, fenceMat()); this.f.scale.set(o.r, 90, o.r); this.f.material.uniforms.col.value.setRGB(...(o.col || RED)); this.f.userData.noShadow = true; this.G.add(this.f); }
    this.tail = o.tail ?? 0.25; this.kind = kind; this.r = o.r; this.w = o.w || 0; this.r0 = o.r0 || 0; this.half = o.half || 0; this.yaw = o.yaw || 0; this.jump = o.col === YEL; if (!o.friend) LIVE.add(this);   /* danger.js asks these who is standing in them */
  }
  tick(dt, time) { this.age += dt; const k = clamp(this.age / this.life, 0, 1), o = (this.age - this.life) / this.tail, a = o < 0 ? Math.min(1, this.age / 0.12) : this.tail > 0.7 ? Math.min(1, (1 - o) / 0.2) : 1 - o;   /* one that goes on hurting after its time is up stays to be seen until it stops (NOTES 496) */ this.u.k.value = k; this.u.t.value = time; this.u.a.value = Math.max(0, a); if (this.f) this.f.material.uniforms.a.value = Math.max(0, a) * (0.5 + 0.5 * k); if (this.age < this.life + this.tail) return true; this.free(); return false; }
  turn(yaw) { this.yaw = yaw; this.G.rotation.y = -yaw; }   // (NOTES 612) one that goes round ahead of something
  free() { LIVE.delete(this); if (this.G.parent) this.G.parent.remove(this.G); this.m.material.dispose(); if (this.f) this.f.material.dispose(); }
}

// ---------------------------------------------------------------- a gold part: a sac of light in a torn skin, that swells when it is worth shooting
const SACG = new THREE.SphereGeometry(1, 20, 14), HULL = (() => { const g = new THREE.SphereGeometry(1.04, 20, 14, 0, TAU, 1.15, Math.PI - 1.15), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), top = clamp((y - 0.1) / 0.3, 0, 1); p.setXYZ(i, x * (1 + top * 0.1), y + top * 0.2 * Math.sin(a * 6), z * (1 + top * 0.1)); } g.computeVertexNormals(); return g; })();
const sacMat = () => new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, hit: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec3 n; varying vec3 v; varying vec3 o; void main() { o = position; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); v = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform float k; uniform float hit; uniform float t; varying vec3 n; varying vec3 v; varying vec3 o;
    void main() { float f = max(0.0, dot(normalize(n), normalize(v))); float sw = sin(o.x * 5.0 + t * 1.7) * sin(o.y * 6.0 - t * 2.3) * sin(o.z * 5.0 + t); vec3 dull = mix(vec3(0.42, 0.2, 0.06), vec3(0.72, 0.4, 0.1), f), lit = mix(vec3(1.0, 0.52, 0.05), vec3(1.0, 0.93, 0.5), pow(f, 1.6)) + vec3(0.25, 0.2, 0.05) * sw;
      vec3 c = mix(dull, lit, k); c = mix(c, vec3(1.0), hit * 0.8); gl_FragColor = vec4(c, 1.0); }` });
// a ball of light with no edge to it
export const softGlow = (c) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 }, col: { value: new THREE.Color(...c) } }, vertexShader: 'varying float f; void main() { vec4 w = modelMatrix * vec4(position, 1.0); f = dot(normalize(mat3(modelMatrix) * normal), normalize(cameraPosition - w.xyz)); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform float a; uniform vec3 col; varying float f; void main() { gl_FragColor = vec4(col * a * pow(max(0.0, f), 3.0), 1.0); }' });
export class Sac {
  constructor(F, i, o) { this.F = F; this.i = i; this.at = o.at; this.r = o.r; this.hp = o.hp; this.up = o.up; this.E = null; this.id = 0; this.alive = false; this.open = false; this.k = 0; this.s = 0; this.G = new THREE.Group(); F.root.add(this.G); this.m = new THREE.Mesh(SACG, sacMat()); this.G.add(this.m);
    this.h = new THREE.Mesh(HULL, F.hullMat || (F.hullMat = (() => { const m = toonMaterial({ double: true, rim: true }); m.uniforms.uColor.value.setHex(o.skin || 0x6a2a3a); return m; })())); this.G.add(this.h); this.halo = new THREE.Mesh(SACG, softGlow(GOLD)); this.halo.scale.setScalar(2.1); this.G.add(this.halo); this.G.visible = false; }
  // the host: grow it (something to shoot, hidden: the fight draws it)
  grow() { const g = this.F.g, more = this.F.more(); if (this.alive) return; const E = g.spawnEnemy(0, this.at(), false, -1, 1, this.hp * (1 + 0.7 * more), 0, false); if (!E) return; E.raidHeart = () => { E.pos.copy(this.at()); E.vel.set(0, 0, 0); if (E.emerge > 0) E.emerge = 0; };
    E.sac = this.i; E.emerge = 0; E.hitR = this.r * 1.15; E.hitH = this.r * 2.3; E.feetOffset = this.r * 1.15; E.radius = this.r; E.half = this.r; E.attackDamage = 0; E.noDrops = E.noPay = true; E.money = 0; E.armorK = 0.35; this.E = E; this.id = E.id; this.alive = true; }
  drop() { const E = this.E; if (E && !E.dead) { E.dead = E.remove = true; } this.E = null; this.id = 0; this.alive = false; }
  tick(dt, time) { const F = this.F, E = this.E || (this.id ? (this.E = F.g.enemies.find((Z) => Z.id === this.id) || null) : null);
    if (E) { if (E.puppet) E.puppet.visible = false; E.armorK = this.open ? 1 : 0.35; if (E.health < (this.last ?? E.health)) this.hitT = 1; this.last = E.health; } this.hitT = Math.max(0, (this.hitT || 0) - dt * 7);
    this.k += ((this.open ? 1 : 0) - this.k) * Math.min(1, dt * 7); const want = this.alive ? 1 : 0; this.s += (want - this.s) * Math.min(1, dt * (want ? 2.5 : 16)); this.G.visible = this.s > 0.03; if (!this.G.visible) return;
    const p = this.at(), b = 1 + Math.sin(time * (4 + 6 * this.k) + this.i) * (0.03 + 0.06 * this.k); this.G.position.copy(p); if (this.up) this.G.quaternion.setFromUnitVectors(V3(0, 1, 0), this.up().normalize()); this.G.scale.setScalar(this.r * this.s * b * (0.8 + 0.35 * this.k)); const u = this.m.material.uniforms; u.k.value = this.k; u.hit.value = this.hitT; u.t.value = time + this.i; this.halo.material.uniforms.a.value = 0.12 + 0.4 * this.k; }
  // on every machine, as it goes
  burst() { const g = this.F.g, p = this.at(), r = this.r; g.fx.explosion(p, r * 2.4, [1, 0.72, 0.15], false, false); g.fx.flash(p, [1, 0.8, 0.3], r * 5, 0.35, true); for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, s = rnd(200, 900); g.fx.add({ pos: p.clone(), vel: V3(Math.cos(a) * s, rnd(100, 900), Math.sin(a) * s), gravity: 1300, life: rnd(0.6, 1.2), size0: rnd(24, 60), size1: 10, c0: [1, rnd(0.6, 0.85), 0.15, 1], fadeOut: 0.3, tex: 'FX_Disc', glow: 1 }); } g.audio.playAt('S_Explosion', p, 1, 0.75); g.audio.playAt('S_Phase', p, 0.7, 1.3); g.shakeAt(p, 700); }
}

// a long limb of flesh that bends: a tube down a curve of four points, thick at the root, knotted, a pale spiked club at its end
export class Feeler {
  constructor(root, o) { this.n = 26; this.s = 9; this.r0 = o.r0; this.r1 = o.r1; const N = this.n, S = this.s, ix = [], col = []; const c = new THREE.Color();
    for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) { const u = i / N; c.setHex(u > 0.9 ? o.tip : (i % 4 === 0 ? o.dark : j < S / 2 ? o.belly : o.skin)); col.push(c.r, c.g, c.b); } for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(new Float32Array((N + 1) * (S + 1) * 3), 3); this.p.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.p); g.setAttribute('normal', (this.nn = new THREE.BufferAttribute(new Float32Array((N + 1) * (S + 1) * 3), 3))); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix);
    this.m = new THREE.Mesh(g, toonMaterial({ vcol: true, rim: true, double: true })); this.m.frustumCulled = false; root.add(this.m); this.club = new THREE.Group(); const cm = toonMaterial({ rim: true }); cm.uniforms.uColor.value.setHex(o.tip); this.club.add(new THREE.Mesh(new THREE.IcosahedronGeometry(o.club, 2), cm)); for (let k = 0; k < 12; k++) { const y = 1 - (k + 0.5) / 6, a = k * 2.4, r = Math.sqrt(1 - y * y), d = V3(Math.cos(a) * r, y, Math.sin(a) * r), sp = new THREE.Mesh(new THREE.ConeGeometry(o.club * 0.22, o.club * 0.8, 6), cm); sp.position.copy(d).multiplyScalar(o.club * 1.15); sp.quaternion.setFromUnitVectors(V3(0, 1, 0), d); this.club.add(sp); } root.add(this.club); this.show(false); }
  show(v) { this.m.visible = this.club.visible = v; }
  set(a, b, c, d) { const N = this.n, S = this.s, P = this.p.array, Q = this.nn.array, T = V3(), p = V3(), X = V3(1, 0, 0), Y = V3(), up = V3(0, 1, 0); X.crossVectors(up, d.clone().sub(a)); if (X.lengthSq() < 1) X.set(1, 0, 0); X.normalize();
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; p.set(0, 0, 0).addScaledVector(a, u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t); T.set(0, 0, 0).addScaledVector(b.clone().sub(a), u * u).addScaledVector(c.clone().sub(b), 2 * u * t).addScaledVector(d.clone().sub(c), t * t).normalize(); X.addScaledVector(T, -X.dot(T)).normalize(); Y.crossVectors(T, X);
      const r = lerp(this.r0, this.r1, Math.pow(t, 0.8)) * (1 + 0.16 * Math.cos(t * 41)); for (let j = 0; j <= S; j++) { const an = (j / S) * TAU, cs = Math.cos(an), sn = Math.sin(an), o = (i * (S + 1) + j) * 3; const nx = X.x * cs + Y.x * sn, ny = X.y * cs + Y.y * sn, nz = X.z * cs + Y.z * sn; P[o] = p.x + nx * r; P[o + 1] = Math.max(3, p.y + ny * r); P[o + 2] = p.z + nz * r; Q[o] = nx; Q[o + 1] = ny; Q[o + 2] = nz; } }
    this.p.needsUpdate = this.nn.needsUpdate = true; this.club.position.copy(d); this.club.position.y = Math.max(this.r1, d.y); }
}

// where a ray meets a capsule from a to b, r thick: how far along it, or null
const _ab = V3(), _ao = V3(), _q = V3();
export function rayCap(o, d, a, b, r, max) {
  _ab.copy(b).sub(a); _ao.copy(o).sub(a); const ab2 = _ab.dot(_ab) || 1, abd = _ab.dot(d), aod = _ao.dot(d), abo = _ab.dot(_ao), A = ab2 * d.dot(d) - abd * abd, B = ab2 * aod - abo * abd, Cc = ab2 * _ao.dot(_ao) - abo * abo - r * r * ab2; let best = null;
  if (A > 1e-6) { const h = B * B - A * Cc; if (h >= 0) { const t = (-B - Math.sqrt(h)) / A, y = abo + t * abd; if (y >= 0 && y <= ab2 && t >= 0 && t <= max) best = t; } }
  for (const c of [a, b]) { _q.copy(o).sub(c); const dd = d.dot(d), b1 = _q.dot(d), h = b1 * b1 - dd * (_q.dot(_q) - r * r); if (h < 0) continue; const t = (-b1 - Math.sqrt(h)) / dd; if (t >= 0 && t <= max && (best === null || t < best)) best = t; }
  if (best === null) { const k = clamp(abo / ab2, 0, 1); if (_q.copy(_ao).addScaledVector(_ab, -k).length() < r) return 0; } return best;
}

// (NOTES 508) how far a place is from the nearest limb of a body made of capsules, 0 inside one: each(f) calls f(a, b, r) for every one of them; out: the place on its skin nearest to it.
// Blasts, storms and everything else that reaches out for what is near goes by this: they used to measure to the middle of a Behemoth, which is higher up than any of them reaches
export const nearCaps = (each, p, out = null) => {
  let m = 1e9; const ab = V3(), ap = V3(), c = V3(); each((a, b, r) => { ab.copy(b).sub(a); const u = clamp(ap.copy(p).sub(a).dot(ab) / (ab.lengthSq() || 1), 0, 1); c.copy(a).addScaledVector(ab, u); const d = c.distanceTo(p); if (d - r >= m) return; m = d - r; if (out) { if (d > r) out.copy(p).sub(c).multiplyScalar(r / d).add(c); else out.copy(p); } }); return Math.max(0, m);
};

export class Fight {
  constructor(g, D) { this.g = g; this.D = D; const A = D.A(); this.A = A; this.c = A.c; this.root = new THREE.Group(); g.scene.add(this.root); this.t = 0; this.ph = 0; this.act = 1; this.mv = []; this.mid = 0; this.marks = []; this.sacs = []; this.bits = []; this.q = []; this.said = {}; this.say0 = ''; this.sayT = 0; this.cd = 2; this.n = 0; this.hp = 1; this.openLeft = 0; this.spr = {}; this.shoutT = 0; }
  // the arena's own frame (x across, y along it, z up) and the world's
  w(x, y, z = 0) { return V3(this.c[0] + x, z, this.c[1] + y); }
  loc(p) { return [p.x - this.c[0], p.z - this.c[1]]; }
  get host() { return this.g.net.role !== 'client'; }
  me() { return this.g.net.me || 'me'; }
  more() { return this.g.net.role === 'host' ? this.g.net.ghosts.size : 0; }
  players() { const g = this.g, L = [{ id: this.me(), pos: g.player.pos, vel: g.player.vel, dead: g.player.dead }]; for (const [k, G] of g.net.ghosts) if (G && G.pos) L.push({ id: k, pos: G.pos, vel: G.vel, dead: !!G.dead }); return L; }
  up() { return this.players().filter((p) => !p.dead); }
  // (NOTES 553) what the fight will need later on is made behind the loading screen (main.js loadLevel), not at the moment it is needed: madeAhead(…): shapes; soon(f): anything else
  soon(f) { (this.soonQ = this.soonQ || []).push(f); }
  spares(f) { this.soon(() => { const G = new THREE.Group(), L = f(G); (this.spare = this.spare || []).push(G, ...(Array.isArray(L) ? L.filter((o) => o && o.isObject3D && o.parent !== G) : [])); }); }   // what is drawn with a surface of its own that nothing else here has: drawn once with the rest (warm.js)
  madeAhead(...L) { for (const p of L) for (const q of Array.isArray(p[0]) ? p : [p]) this.soon(() => shapeId(q[0], q[1])); }
  dispose() { if (!this.root) return; for (const m of this.marks) m.free(); this.g.scene.remove(this.root); this.root.traverse((o) => { if (o.geometry && !o.geometry.userData.keep && o.geometry !== FENCE && o.geometry !== SACG && o.geometry !== HULL) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); this.root = null; }
  // a number that follows another with weight: it starts late, overshoots a little and settles
  sp(k, want, hz, dt, damp = 0.72) { const S = this.spr[k] || (this.spr[k] = { x: want, v: 0 }), w = hz * TAU; let n = Math.max(1, Math.min(4, Math.ceil(dt / 0.012))); const h = dt / n; while (n--) { S.v += (w * w * (want - S.x) - 2 * damp * w * S.v) * h; S.x += S.v * h; } return S.x; }

  // ---- marks on the floor
  mark(kind, x, y, o) { const v = this.vn || 1, m = new Mark(this.root, kind, this.c[0] + x, this.c[1] + y, v === 1 ? o : { ...o, life: o.life / v }); this.marks.push(m); return m; }
  disc(x, y, r, life, o = {}) { return this.mark(0, x, y, { r, life, ...o }); }
  lane(x0, y0, x1, y1, w, life, o = {}) { return this.mark(1, (x0 + x1) / 2, (y0 + y1) / 2, { r: Math.hypot(x1 - x0, y1 - y0) / 2, w, yaw: Math.atan2(y1 - y0, x1 - x0), life, ...o }); }
  cone(x, y, yaw, half, r, life, o = {}) { return this.mark(2, x, y, { r, half, yaw, life, ...o }); }

  // ---- what reaches this machine's own player
  my() { const P = this.g.player, [x, y] = this.loc(P.pos); return { P, x, y, feet: P.pos.y - 90 }; }
  hurt(k, name, fx, fy, push = 700) { const P = this.g.player; if (P.dead) return false; const at = this.w(fx, fy, 60); P.receiveDamage(this.dmg * k, { pos: at, label: name, isHaz: true }, false, 0, 0, false, name); if (push) { const dx = P.pos.x - at.x, dz = P.pos.z - at.z, d = Math.hypot(dx, dz) || 1; P.applyKnockback(V3(dx / d * push, push * 0.55, dz / d * push)); } return true; }
  hitDisc(x, y, r, k, name, push, top = 420) { const M = this.my(); return Math.hypot(M.x - x, M.y - y) < r + 25 && M.feet < top && this.hurt(k, name, x, y, push); }
  hitLane(x0, y0, x1, y1, w, k, name, push, top = 420) { const M = this.my(), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy, u = clamp(((M.x - x0) * dx + (M.y - y0) * dy) / L2, 0, 1), px = x0 + dx * u, py = y0 + dy * u; return Math.hypot(M.x - px, M.y - py) < w + 25 && M.feet < top && this.hurt(k, name, px, py, push); }
  // (NOTES 441) the Behemoths throw no shockwaves any more: no rings to jump, and no ring drawn round a blow either
  pool(x, y, k, r, life, name, col = lin(1, 0.35, 0.05)) { if (!this.host) return; const H = this.g.hazards.fire(this.w(x, y, 0), this.dmg * k, r, life, col); if (H) H.label = name; }

  // (NOTES 461) nobody stands inside it: this machine's own player is moved out of whatever part of it they are in. L: [from, to, how thick] in
  // the world; B: a block on the floor [x, y, which way it faces, half its width, back, front, how high]. Sideways only, and walls still hold
  shove(dt, L, B = []) {
    const P = this.g.player, lo = P.pos.y - 50, hi = P.pos.y + 72; let bx = 0, bz = 0, far = 0; const take = (x, z, k) => { if (k > far) { far = k; bx = x; bz = z; } };
    for (const [a, b, r] of L) { const R = r + 46; if (Math.min(a.y, b.y) - R > hi || Math.max(a.y, b.y) + R < lo) continue; if (Math.min(Math.hypot(P.pos.x - a.x, P.pos.z - a.z), Math.hypot(P.pos.x - b.x, P.pos.z - b.z)) > R + a.distanceTo(b)) continue;
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L2 = dx * dx + dy * dy + dz * dz || 1; let y = clamp((a.y + b.y) / 2, lo, hi), u = 0; for (let i = 0; i < 4; i++) { u = clamp(((P.pos.x - a.x) * dx + (y - a.y) * dy + (P.pos.z - a.z) * dz) / L2, 0, 1); y = clamp(a.y + dy * u, lo, hi); }
      let hx = P.pos.x - (a.x + dx * u), hz = P.pos.z - (a.z + dz * u); const v = y - (a.y + dy * u), h = Math.hypot(hx, hz), at = R * R - v * v; if (at <= h * h) continue; const need = Math.sqrt(at) - h; if (h < 1) { hx = P.pos.x - this.c[0] || 1; hz = P.pos.z - this.c[1]; const n = Math.hypot(hx, hz) || 1; take(-hx / n, -hz / n, need); } else take(hx / h, hz / h, need); }
    for (const [x, y, a, w, z0, z1, top] of B) { if (lo - 40 > top) continue; const c = Math.cos(a), s = Math.sin(a), ex = P.pos.x - this.c[0] - x, ez = P.pos.z - this.c[1] - y, u = c * ex - s * ez, v = s * ex + c * ez, m = 46; if (Math.abs(u) > w + m || v < z0 - m || v > z1 + m) continue; const o = [[w + m - u, 1, 0], [u + w + m, -1, 0], [z1 + m - v, 0, 1], [v - z0 + m, 0, -1]].sort((p, q) => p[0] - q[0])[0]; take(c * o[1] + s * o[2], -s * o[1] + c * o[2], o[0]); }
    if (far < 0.5) return; const k = Math.min(far, 3400 * dt) / Math.max(dt, 1e-3), v = V3(bx * k, 0, bz * k); this.g.phys.moveCapsule(P.pos, v, dt, 38, 90, {}); const into = P.vel.x * bx + P.vel.z * bz; if (into < 0) { P.vel.x -= bx * into; P.vel.z -= bz * into; }
  }

  // ---- how it feels
  thud(x, y, r, col = [0.5, 0.42, 0.36], big = 1) { const g = this.g, at = this.w(x, y, 0); g.shakeAt(at, r * 2.4 * big); g.fx.quake(at, r, undefined, false); g.fx.dust(at, lin(...col), r * 0.45); this.chips(this.w(x, y, 30), Math.round(8 + 6 * big), [col, col.map((c) => c * 0.7), col.map((c) => c * 1.25)], 700 * big, 34 * big); for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, q = r * rnd(0.15, 0.8), s = rnd(0.7, 1.25); g.fx.add({ pos: this.w(x + Math.cos(a) * q, y + Math.sin(a) * q, 30), vel: V3(Math.cos(a) * r * rnd(0.1, 0.5), rnd(180, 620), Math.sin(a) * r * rnd(0.1, 0.5)), drag: 2.4, life: rnd(0.7, 1.3), size0: r * 0.18 * s, size1: r * 0.48 * s, rot: Math.random() * 360, c0: [col[0] * 1.2, col[1] * 1.2, col[2] * 1.2, 0.55], c1: [col[0], col[1], col[2], 0], fadeOut: 0.6, tex: 'FX_Smoke' }); } g.audio.playAt('S_Slam', at, 1.2, 0.55, 0.05); g.audio.playAt('S_Explosion', at, 0.7, 0.55, 0.05); if (this.my().P.pos.distanceTo(at) < 2600) g.hitstop = Math.max(g.hitstop || 0, 0.045 * big); }
  // a scream you can see: spit and spore torn out of its mouth at you
  bellow(from, col, n = 30, sz = 1) { const d = this.g.player.pos.clone().sub(from).normalize(); for (let i = 0; i < n; i++) { const v = d.clone().multiplyScalar(rnd(1400, 4200)).add(V3(rnd(-900, 900) * sz, rnd(-500, 700) * sz, rnd(-900, 900) * sz)), big = i % 3 === 0; this.g.fx.add({ pos: from.clone().addScaledVector(d, rnd(0, 300) * sz), vel: v, drag: 1.5, gravity: big ? 0 : 500, life: rnd(0.6, 1.3), size0: (big ? 160 : rnd(24, 60)) * sz, size1: (big ? 620 : 14) * sz, rot: Math.random() * 360, c0: [col[0], col[1], col[2], big ? 0.45 : 1], c1: [col[0] * 0.7, col[1] * 0.7, col[2] * 0.7, 0], fadeOut: 0.6, tex: big ? 'FX_Smoke' : 'FX_Disc' }); } }
  // while it lies open: a few balls thrown up over you now and then, on their marks (NOTES 441; it used to send out rings)
  spit(dt, n, every, ok) { this.spitT = (this.spitT ?? every * 0.6) - dt; if (this.spitT > 0) return; this.spitT = every; const p = this.rainAt(n, ok); if (p.length) this.cast('m_rain', p); }
  chips(at, n, cols, spd = 420, sz = 22, kinds = null) { const fx = this.g.fx; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, c = cols[i % cols.length], s = sz * rnd(0.5, 1.4); fx.add({ ...(kinds ? { chip: kinds[i % kinds.length] } : {}), pos: at.clone().add(V3(rnd(-60, 60), 0, rnd(-60, 60))), vel: V3(Math.cos(a) * spd * rnd(0.3, 1), spd * rnd(0.6, 1.5), Math.sin(a) * spd * rnd(0.3, 1)), gravity: 1500, life: rnd(0.9, 1.6), size0: s, size1: s * 0.8, rot: Math.random() * 360, rotVel: rnd(-600, 600), groundY: 6, bounce: 0.3, c0: [c[0], c[1], c[2], 1], fadeOut: 0.3, tex: 'FX_Disc' }); } }
  roar(vol = 1, pitch = 0.6) { this.g.audio.play('S_BossRoar', vol, pitch); }
  loud(name, x, y, vol = 1, pitch = 1) { this.g.audio.playAt(name, this.w(x, y, 200), vol, pitch, 0.05); }

  // ---- moves
  cast(k, p = [], id = ++this.mid) { this.begin1(k, id, p); if (this.host && this.g.net.active) this.g.net.emit('rl', { b: ['m', k, id, p] }); }
  begin1(k, id, p) { const M = { k, id, p, t: 0, was: -1e-6, d: {}, v: this.tempo ? this.tempo(k) : 1 }; this.mv.push(M); const S = this[k + '0']; if (S) { this.vn = M.v; S.call(this, M); this.vn = 1; } }   // (NOTES 455) v: how fast it is played, by the act it is in
  on(M, at) { return M.was < at && M.t >= at; }   // true once, on the frame the move's clock passes it
  // (NOTES 554) Where hit j of a move goes is settled when its own warning comes up, not when the move begins: who has run from one is followed by the next. at: when, on the move's clock; f: the
  // numbers (the host works them out and tells the others). null until then
  live(M, j, at, f) { const L = M.L || (M.L = []); if (L[j] || !this.host || M.t < at) return L[j] || null; const p = f(); if (!p) return null; L[j] = p.map((x) => Math.round(x * 1000) / 1000); if (this.g.net.active) this.g.net.emit('rl', { b: ['a', M.id, j, L[j]] }); return L[j]; }
  // whom it keeps its eyes on: the one nearest to (x, y); it does not change its mind for a small difference
  watch(x, y, stick = 350, key = 'eyeId') { let b = 1e9, P = null; for (const p of this.up()) { const [u, v] = this.loc(p.pos), q = Math.hypot(u - x, v - y) - (p.id === this[key] ? stick : 0); if (q < b) { b = q; P = p; } } if (P) this[key] = P.id; return P; }
  // (NOTES 555) the place its head turns to (look) goes back to whoever it is after, as soon as the blow lets go of its eyes. k: how much of it is his just now, 0 to 1; (x, y): where it stands
  // which: whose head, where there is more than one
  eyesOn(look, dt, k = 1, x = 0, y = 0, which = 'a') { const P = this.watch(x, y, 350, 'eye_' + which); if (!P) return; const A = this.eyes3 || (this.eyes3 = {}), E = A[which] || (A[which] = P.pos.clone()); E.lerp(P.pos, Math.min(1, dt * 9)); if (k > 0) look.lerp(E, k); }
  // an angle to somebody behind it: it goes on looking over the shoulder it looked over, and does not whip its head round as he crosses behind it
  shoulder(key, a) { const S = this.sh1 || (this.sh1 = {}); if (Math.abs(a) > 2.4 && S[key] && Math.sign(a) !== S[key]) return S[key] * Math.PI; S[key] = Math.sign(a) || 1; return a; }
  later(t, fn) { this.q.push({ t, fn }); }
  has(k) { return this.mv.some((M) => M.k === k); }
  stop(...ks) { this.mv = this.mv.filter((M) => { if (ks.length && !ks.includes(M.k)) return true; if (M.d.mk) for (const m of [].concat(M.d.mk)) m.age = Math.max(m.age, m.life); return false; }); }
  // a thing all should see at once: a phase, a part breaking
  tell(k, a = 0) { this.told(k, a); if (this.host && this.g.net.active) this.g.net.emit('rl', { b: ['c', k, a] }); }
  net(b) { if (this.host || !Array.isArray(b)) return; if (b[0] === 'm' && typeof this[b[1]] === 'function' && /^m_[a-z]+$/.test(b[1]) && Array.isArray(b[3])) this.begin1(b[1], b[2] | 0, b[3].slice(0, 24).map((x) => +x || 0)); else if (b[0] === 'a' && Array.isArray(b[3])) { const M = this.mv.find((q) => q.id === (b[1] | 0)); if (M) (M.L || (M.L = []))[b[2] & 63] = b[3].slice(0, 16).map((x) => +x || 0); } else if (b[0] === 'c') { if (b[1] === 'ph') this.begun = true; this.told(String(b[1]), b[2]); } }

  // balls of something thrown up over you, each on its own mark. p: x, y, x, y...   (from: this.rainFrom(); what: this.rainAs)
  // (NOTES 555) how many there are is settled at the start; where each of them comes down only when its own mark appears (rainOn), so that a shower goes after whoever runs from it
  m_rain0(M) { const p = M.p; M.d.b = []; for (let i = 0; i < p.length; i += 2) M.d.b.push([p[i], p[i + 1], RAIN + i * 0.11]); this.roar(0.5, 1.3); }
  m_rain(M) {
    const t = M.t, A = this.rainAs || { name: 'A puffball', col: [0.75, 0.9, 0.3], hex: 0xd8c8a0 };
    M.d.b.forEach((b, i) => {
      if (!b[3] && t > b[2] - RAIN) {
        const at = i ? this.live(M, i, b[2] - RAIN, () => this.rainOn(i, this.rainOk) || [b[0], b[1]]) : b; if (!at && t < b[2] - RAIN + 0.3) return; if (at) { b[0] = at[0]; b[1] = at[1]; }
        const T = Math.max(0.3, b[2] - t); b[3] = 1; this.disc(b[0], b[1], 340, T); const o = this.ball(A.hex), s = this.rainFrom(), e = this.w(b[0], b[1], 60); this.bit(T / (M.v || 1), o, (q) => { const u = q.t * (M.v || 1) / T; o.position.copy(s).lerp(e, u); o.position.y += Math.sin(u * Math.PI) * 1500; o.rotation.set(q.t * 5, q.t * 3, 0); }); }
      if (b[3] && !b[4] && t >= b[2]) { b[4] = 1; this.g.fx.explosion(this.w(b[0], b[1], 60), 340, A.col, false, false); this.loud('S_Explosion', b[0], b[1], 0.7, 1.1); this.hitDisc(b[0], b[1], 340, 0.7, A.name, 600); this.g.shakeAt(this.w(b[0], b[1]), 340); if (A.pool) this.pool(b[0], b[1], 0.3, 260, 4.5, A.name, A.pool); } });
    if (t > M.d.b[M.d.b.length - 1][2] + 0.1) M.done = true;
  }
  ball(hex) { const G = new THREE.Group(), m = new THREE.Mesh(this.ballG || (this.ballG = (() => { const g = new THREE.IcosahedronGeometry(170, 2); g.userData.keep = true; return g; })()), toonMaterial({ rim: true })); m.material.uniforms.uColor.value.setHex(hex); G.add(m); return G; }
  // where they come down, i the how-manieth: where you will be by then if you go on, half way to that, and round about. ok: whether there is floor
  rainOn(i, ok) { const Q = this.pick(); if (!Q) return null; for (let n = 0; n < 5; n++) { const [x, y] = this.lead(Q, RAIN * (i % 2 ? 0.4 : 0.8), this.rainK ?? this.leadK), a = Math.random() * TAU, r = i % 3 ? rnd(200, 1100) : n * 120, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r; if (!ok || ok(u, v)) return [Math.round(u), Math.round(v)]; } return null; }
  rainAt(n, ok) { this.rainOk = ok; const p = []; for (let i = 0; i < n; i++) p.push(...(this.rainOn(i, ok) || [])); return p; }

  // ---- words: one short line on the bar, the first times it matters
  hint(k, text, secs = 5, times = 2) { const n = this.said[k] || 0; if (n >= times) return; this.said[k] = n + 1; this.say0 = text; this.sayT = secs; }
  shout(text, col = [1, 0.8, 0.35], d = 2.4) { this.g.banner(text, col, d); }

  // ---- every frame
  tick(dt) {
    const g = this.g, time = g.time || 0; if (this.begun || this.ph) this.t += dt; /* (NOTES 438) the clock of the entrance waits for begin(): it used to run from the moment the level loaded, and then again */ this.sayT = Math.max(0, this.sayT - dt);
    const E = this.bossE(); this.dmg = E ? E.attackDamage : this.dmg || 40;
    if (this.host) { const S = this.paces || (this.paces = {}), k = 1 - Math.exp(-dt / 0.3); for (const p of this.players()) { const v = p.vel || V3(), o = S[p.id] || (S[p.id] = { x: v.x || 0, z: v.z || 0 }); o.x += ((v.x || 0) - o.x) * k; o.z += ((v.z || 0) - o.z) * k; } }
    if (this.host) { const Q = this.q; this.q = []; for (const o of Q) { o.t -= dt; if (o.t <= 0) o.fn(); else this.q.push(o); } this.run(dt); }
    this.bar = 9;   // how soon the next thing to jump reaches this player (the test bot's eyes)
    if (E && E.maxHealth > 0 && !g.range) { const q = Math.floor(40 * (1 - Math.max(0, E.health) / E.maxHealth)); if (this.paid === undefined) this.paid = q; if (q > this.paid) { const P = g.player, u = V3(E.pos.x - P.pos.x, 0, E.pos.z - P.pos.z), d = u.length() || 1; g.player.behPay(7 * (q - this.paid), P.pos.clone().addScaledVector(u, Math.min(420, d * 0.5) / d), q); this.paid = q; } }   // (NOTES 485) no horde comes any more: what it was worth comes off the Behemoth itself
    for (const M of this.mv) { M.was = M.t; M.t += dt * M.v; this.vn = M.v; this[M.k](M, dt * M.v); if (M.was < 0) M.was = 0; } this.vn = 1; this.mv = this.mv.filter((M) => !M.done);
    this.marks = this.marks.filter((m) => m.tick(dt, time)); this.animate(dt, time); for (const S of this.sacs) S.tick(dt, time);
    this.bits = this.bits.filter((b) => { b.t += dt; b.f(b, dt); if (b.t < b.life) return true; if (b.o && b.o.parent) b.o.parent.remove(b.o); if (b.o) b.o.traverse((o) => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material && !o.material.userData.keep) o.material.dispose(); }); return false; });
    if (E && !E.near) E.near = (p, o = V3()) => { const dx = p.x - E.pos.x, dz = p.z - E.pos.z, d = Math.hypot(dx, dz), r = E.hitR || E.radius, y0 = E.pos.y - (E.feetOffset || 0), k = d > r ? r / d : 1; o.set(E.pos.x + dx * k, clamp(p.y, y0, y0 + (E.hitH || 2 * E.half)), E.pos.z + dz * k); return o.distanceTo(p); };   // (NOTES 508) a body with no limbs of its own to measure by
    if (E) { E.armorK = this.open() ? 1.5 : 0.3; E.raidOpen = this.open(); E.raidSay = this.sayT > 0 ? this.say0 : ''; E.raidClock = this.open() && this.openLeft > 0 ? this.openLeft : null; E.raidClockCol = '#ffd24d'; if (E.puppet) E.puppet.visible = false; }
  }
  open() { return false; }
  told() {}
  // a thing that lives a while: f(b, dt) each frame, o taken away with it
  bit(life, o, f) { if (o) this.root.add(o); this.bits.push({ t: 0, life, o, f }); }
  // the boss's own body to shoot: a hidden enemy that goes where the fight says
  bossOf(name, at, hp, o) { const g = this.g; const bi = this.bossIdx(name); if (bi < 0) return null; const E = g.spawnEnemy(0, at(), false, bi, 1, hp * (1 + this.more()), 0, false); E.raidHeart = (dt) => { E.pos.copy(at()); E.vel.set(0, 0, 0); if (E.emerge > 0) E.emerge -= dt; }; E.finalInv = 0; E.emerge = o.emerge || 4; E.hitR = o.r; E.hitH = o.h; E.feetOffset = o.h / 2; E.radius = o.r; E.half = o.h / 2; g.boss = E; g.bossSpawned = true; return E; }
  // the sacs gone since last looked at: tells everyone, once each
  watchSacs() { for (const S of this.sacs) if (S.alive && (!S.E || S.E.dead)) { S.alive = false; S.E = null; S.id = 0; this.tell('pop', S.i); } }
  // (NOTES 485) nobody else is in it: only those a move brings itself (the Hive Mind's row). What is left of them goes when it does
  clearAdds() { for (const Z of this.g.enemies) if (!Z.dead && !Z.isBoss && !Z.raidHeart) { Z.lastHitExplosive = true; Z.takeHit(1e9, Z.pos, V3(0, 1, 0), false); } }
  pick(L = this.up()) { return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
  // (NOTES 438) open floor to put someone back on: from (x, y) inward to (cx, cy) and a little to each side, the first place with a good metre clear all round and flat floor under it
  footing(x, y, cx, cy, ok = () => true) {
    const ph = this.g.phys, d = Math.hypot(x - cx, y - cy), a0 = Math.atan2(y - cy, x - cx);
    for (let r = d; r > 200; r -= 150) for (const da of [0, 0.09, -0.09, 0.18, -0.18, 0.3, -0.3]) { const u = cx + Math.cos(a0 + da) * r, v = cy + Math.sin(a0 + da) * r; if (!ok(u, v)) continue; const p = this.w(u, v, 126); if (ph.overlapsCapsule(p, 100, 90)) continue; const h = ph.raycastDown(this.w(u, v, 300), 700); if (h && h.point.y < 40) return this.w(u, v, 140); }
    return this.w(cx, cy, 140);
  }
  // (NOTES 571) where he will be s seconds on, if he goes on as he does. By the pace he has kept up for a third of a second, not by the step he has only just taken; and it trusts that only a part of
  // the way (leadK), and never more than four and a half metres. ("attacks ... that predict your movement are now a bit too difficult to dodge", 2026-12-29)
  get leadK() { return 0.7; }
  paceOf(P) { const S = this.paces, v = S && S[P.id !== undefined ? P.id : P.peer]; return v || P.vel || null; }
  lead(P, s, k = this.leadK) { const [x, y] = this.loc(P.pos), v = this.paceOf(P); if (!v) return [x, y]; const l = Math.hypot(v.x || 0, v.z || 0) * s * k, q = s * k * (l > 450 ? 450 / l : 1); return [x + (v.x || 0) * q, y + (v.z || 0) * q]; }
  // a latecomer, or a guest that missed something
  state() { return [this.ph, Math.round(this.t * 10) / 10, this.act, this.sacs.map((S) => S.id), Math.round(this.openLeft * 10) / 10, this.extra ? this.extra() : 0]; }
  sync(d) { if (!Array.isArray(d) || this.host) return; if (!this.begun && (+d[1] || d[0])) { this.begun = true; this.t = +d[1] || 0; if (d[0] | 0) { this.ph = d[0] | 0; this.phase && this.phase(this.ph); } } else if ((d[0] | 0) !== this.ph && this.t > 1.2) { this.ph = d[0] | 0; this.t = +d[1] || 0; this.phase && this.phase(this.ph); } this.act = clamp(d[2] | 0, 1, 3); const L = Array.isArray(d[3]) ? d[3] : []; this.sacs.forEach((S, i) => { const id = L[i] || 0; if (id !== S.id) { S.id = id; S.E = null; S.alive = !!id; S.last = undefined; } }); this.openLeft = +d[4] || 0; if (this.extraSync) this.extraSync(d[5]); }
  go(ph) { this.begun = true; this.ph = ph; this.t = 0; this.sayT = 0; this.phase && this.phase(ph); if (this.host && this.g.net.active) this.g.net.emit('rl', { b: ['c', 'ph', ph] }); }
}
SORTS.push(() => [new THREE.Mesh(PLANE, floorMat()), new THREE.Mesh(FENCE, fenceMat()), new THREE.Mesh(SACG, sacMat()), new THREE.Mesh(SACG, softGlow(GOLD))]);
