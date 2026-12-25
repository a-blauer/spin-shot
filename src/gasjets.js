// (NOTES 473) Gas along the floor. A line is drawn; little blue pilots run along it; a moment later it catches from one end to the other and burns
// as high as your knee, for a while (NOTES 478: as a low wall of tongues, one drawing for the whole of a line, where it used to be a row of drops). Jump it. A line may also turn about one of its ends. Everyone is told the same lines and draws them; each
// machine minds its own player.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { flame } from './props_lamp.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CAP = 860, GAP = 68, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3(), _e = new THREE.Euler();
// the wall of flame along a line: two leaves of it that lean a little apart, so that it is there from above as well. len: how long; run: how far along it has caught; k: how high
const WALL = (() => { const g = new THREE.BufferGeometry(), p = [], u = [], n = []; for (const s of [-1, 1]) { const b = p.length / 3; for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { p.push(x, y, s * y * 0.3); u.push(x, y); n.push(s); } void b; } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('leaf', new THREE.Float32BufferAttribute(n, 1)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); g.userData.keep = true; return g; })();
const HIGH = 158, wallMat = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { len: { value: 1 }, t: { value: 0 }, run: { value: 0 }, k: { value: 1 }, seed: { value: 0 } },
  vertexShader: `uniform float len; attribute float leaf; varying vec2 v; varying float s; void main() { v = uv; s = leaf; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * len, position.y * ${HIGH.toFixed(1)}, position.z * ${HIGH.toFixed(1)}, 1.0); }`,
  fragmentShader: `uniform float len; uniform float t; uniform float run; uniform float k; uniform float seed; varying vec2 v; varying float s;
    void main() { float u = v.x * len; if (u > run) discard; float a = u / 58.0 + 0.25 * s + seed, c = floor(a), id = c * 1.7 + seed * 3.0 + s * 4.1;
      float lick = 0.74 + 0.16 * sin(t * (7.0 + 2.0 * sin(id * 3.1)) + id * 2.4) + 0.1 * sin(t * 15.0 + id * 5.0), young = clamp((run - u) / 180.0, 0.0, 1.0), h = k * lick * (0.35 + 0.65 * young) * (1.0 + 0.5 * young * (1.0 - young));
      float y = v.y / max(h, 0.001); if (y > 1.0) discard; float f = fract(a) - 0.5 + 0.2 * y * sin(t * 6.0 + id * 2.0 + y * 3.0), w = 0.66 * (1.0 - y * y) * (1.0 - 0.18 * y), d = abs(f) / max(w, 0.001); if (d > 1.0) discard;
      float m = max(d * 0.8, 0.0) * 0.5 + y * 0.72; vec3 col = mix(vec3(1.0, 0.95, 0.62), vec3(1.0, 0.74, 0.2), smoothstep(0.2, 0.3, m)); col = mix(col, vec3(1.0, 0.45, 0.1), smoothstep(0.5, 0.58, m)); col = mix(col, vec3(0.86, 0.2, 0.07), smoothstep(0.82, 0.88, m)); gl_FragColor = vec4(col, 1.0); }` });
export class Gas {
  constructor(Ru) { this.R = Ru; this.L = []; this.W = []; this.t = 0; this.M = [1].map((k) => { const p = flame(k), m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(p[0], p[1])], toonMaterial({ vcol: true, double: true, instanced: true, glow: k ? 1.3 : 1.5 }), CAP); m.count = 0; m.frustumCulled = false; m.userData.noShadow = true; m.geometry.userData.keep = true; Ru.root.add(m); return m; }); }
  off() { for (const w of this.W) { w.removeFromParent(); w.material.dispose(); } this.W.length = 0; for (const m of this.M) { m.removeFromParent(); m.material.dispose(); m.dispose(); } }
  // from a point c, at angle a (0 is +z, the way it is drawn), r0 to r1 from it. draw: how long the pilots take to run along it; hold: then how long until it catches; w: how fast it turns; dmg
  // a wall to draw a line with: one that is free, or another
  leaf() { let w = this.W.find((q) => !q.visible && !q.busy); if (!w) { w = new THREE.Mesh(WALL, wallMat()); w.frustumCulled = false; w.userData.noShadow = true; this.R.root.add(w); this.W.push(w); } w.busy = true; w.material.uniforms.seed.value = Math.random() * 9; return w; }
  add(o) { this.L.push({ t: 0, w: 0, draw: 0.35, hold: 0.45, burn: 2.2, hitT: -9, ph: Math.random() * 9, ...o }); }
  cut(f) { for (const q of this.L) if (f(q) && q.t < q.draw + q.hold + q.burn - 0.2) { if (q.t < q.draw + q.hold) { q.lit = true; q.t = 1e9; } else q.burn = q.t - q.draw - q.hold + 0.2; } }   // those of them that f says, out: at once if they had not caught yet
  clear() { for (const q of this.L) if (q.t < q.draw + q.hold + q.burn) { q.lit = true; q.t = q.draw + q.hold + q.burn; } }
  tick(dt) {
    this.t += dt; const Ru = this.R, g = Ru.g, P = g.player, n = [0], T = this.t; for (const q of this.L) {
      q.t += dt; const a0 = q.draw + q.hold, on = q.t > a0, over = q.t - a0 - q.burn; if (on && !q.lit) { q.lit = true; const c = V3(q.c.x + Math.sin(q.a) * (q.r0 + q.r1) / 2, q.c.y, q.c.z + Math.cos(q.a) * (q.r0 + q.r1) / 2); Ru.loud('S_Gas', c, 1.1, 0.94 + 0.12 * Math.random()); g.fx.glowAt(c.setY(c.y + 60), [1, 0.6, 0.2], 520, 0.3); } if (q.w && on) q.a += q.w * dt * clamp((q.t - a0) / 0.5, 0, 1);
      const s = Math.sin(q.a), c = Math.cos(q.a); if (on) { const w = q.wall || (q.wall = this.leaf()), U = w.material.uniforms, l = q.r1 - q.r0; w.visible = true; w.position.set(q.c.x + s * q.r0, q.c.y - 2, q.c.z + c * q.r0); w.rotation.y = q.a - Math.PI / 2; U.len.value = l; U.t.value = T; U.run.value = (l + 200) * clamp((q.t - a0) / 0.16, 0, 1); U.k.value = clamp(-over / 0.25, 0, 1); }
      else { const N = Math.max(2, Math.round((q.r1 - q.r0) / GAP)); for (let i = 0; i <= N; i++) { const u = i / N, r = q.r0 + (q.r1 - q.r0) * u, run = q.t / q.draw - u; if (run < 0 || n[0] >= CAP) continue; const fl = Math.sin(T * 17 + i * 2.3 + q.ph) * 0.5 + Math.sin(T * 29 + i * 1.1) * 0.5, h = 0.55 * clamp(run * 4, 0, 1) * (0.9 + 0.2 * fl) * (q.t > a0 - 0.16 ? 1.6 : 1); if (h < 0.02) continue; _p.set(q.c.x + s * r, q.c.y, q.c.z + c * r); _q.setFromEuler(_e.set(0.1 * fl, T * 2 + i, 0.1 * Math.sin(T * 11 + i))); _s.set(h, h, h); _m.compose(_p, _q, _s); this.M[0].setMatrixAt(n[0]++, _m); } }
      if (on && over < -0.1 && !P.dead && q.t - q.hitT > 0.75) { const dx = P.pos.x - q.c.x, dz = P.pos.z - q.c.z, u = clamp(dx * s + dz * c, q.r0, q.r1), px = dx - s * u, pz = dz - c * u, d = Math.hypot(px, pz), fy = P.pos.y - 90 - q.c.y; if (d < 52 && fy < 78 && fy > -140) { q.hitT = q.t; P.receiveDamage(q.dmg, q.by || null, false, 0, 0, false, 'Gas flame'); const e = d > 1 ? 1 / d : 0; P.applyKnockback(V3(px * e * 260, 330, pz * e * 260)); } }
      if (on && (q.fx = (q.fx || 0) - dt) <= 0) { q.fx = 0.16; const u = q.r0 + Math.random() * (q.r1 - q.r0); g.fx.glowAt(V3(q.c.x + s * u, q.c.y + 70, q.c.z + c * u), [1, 0.55, 0.2], 260, 0.25); }
    }
    this.L = this.L.filter((q) => { if (q.t < q.draw + q.hold + q.burn + 0.05) return true; if (q.wall) { q.wall.visible = q.wall.busy = false; q.wall = null; } return false; }); this.M[0].count = n[0]; this.M[0].visible = n[0] > 0; if (n[0]) this.M[0].instanceMatrix.needsUpdate = true;
  }
}
