// (NOTES 473) Gas along the floor. A line is drawn; little blue pilots run along it; a moment later it catches from one end to the other and burns
// as high as your knee, for a while. Jump it. A line may also turn about one of its ends. Everyone is told the same lines and draws them; each
// machine minds its own player.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { PRIM, shapeId } from './world.js';
import { flame } from './props_lamp.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CAP = 420, GAP = 64, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3(), _e = new THREE.Euler();
export class Gas {
  constructor(Ru) { this.R = Ru; this.L = []; this.t = 0; this.M = [0, 1].map((k) => { const p = flame(k), m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(p[0], p[1])], toonMaterial({ vcol: true, double: true, instanced: true, glow: k ? 1.3 : 1.5 }), CAP); m.count = 0; m.frustumCulled = false; m.userData.noShadow = true; m.geometry.userData.keep = true; Ru.root.add(m); return m; }); }
  off() { for (const m of this.M) { m.removeFromParent(); m.material.dispose(); m.dispose(); } }
  // from a point c, at angle a (0 is +z, the way it is drawn), r0 to r1 from it. draw: how long the pilots take to run along it; hold: then how long until it catches; w: how fast it turns; dmg
  add(o) { this.L.push({ t: 0, w: 0, draw: 0.35, hold: 0.45, burn: 2.2, hitT: -9, ph: Math.random() * 9, ...o }); }
  clear() { for (const q of this.L) if (q.t < q.draw + q.hold + q.burn) q.t = q.draw + q.hold + q.burn; }
  tick(dt) {
    this.t += dt; const Ru = this.R, g = Ru.g, P = g.player, n = [0, 0], T = this.t; for (const q of this.L) {
      q.t += dt; const a0 = q.draw + q.hold, on = q.t > a0, over = q.t - a0 - q.burn; if (on && !q.lit) { q.lit = true; const c = V3(q.c.x + Math.sin(q.a) * (q.r0 + q.r1) / 2, q.c.y, q.c.z + Math.cos(q.a) * (q.r0 + q.r1) / 2); Ru.loud('S_Gas', c, 1.1, 0.94 + 0.12 * Math.random()); g.fx.glowAt(c.setY(c.y + 60), [1, 0.6, 0.2], 520, 0.3); } if (q.w && on) q.a += q.w * dt * clamp((q.t - a0) / 0.5, 0, 1);
      const s = Math.sin(q.a), c = Math.cos(q.a), N = Math.max(2, Math.round((q.r1 - q.r0) / GAP)), k = on ? 0 : 1; for (let i = 0; i <= N; i++) {
        const u = i / N, r = q.r0 + (q.r1 - q.r0) * u, run = q.t / q.draw - u; if (run < 0 || n[k] >= CAP) continue; const fl = Math.sin(T * 17 + i * 2.3 + q.ph) * 0.5 + Math.sin(T * 29 + i * 1.1) * 0.5; let h; if (!on) h = 0.42 * clamp(run * 4, 0, 1) * (0.9 + 0.2 * fl) * (q.t > a0 - 0.16 ? 1.6 : 1); else { const v = clamp((q.t - a0) / 0.13 - u * 0.6, 0, 1); h = 2.5 * (v + 0.35 * Math.sin(Math.min(1, v) * Math.PI)) * (1 + 0.16 * fl); if (over > -0.25) h *= clamp(-over / 0.25, 0, 1); } if (h < 0.02) continue;
        const x = q.c.x + s * r, z = q.c.z + c * r; _p.set(x, q.c.y, z); _q.setFromEuler(_e.set(0.1 * fl, T * 2 + i, 0.1 * Math.sin(T * 11 + i))); const wd = on ? 0.62 * h + 0.5 : h; _s.set(wd, h, wd); _m.compose(_p, _q, _s); this.M[k].setMatrixAt(n[k]++, _m); }
      if (on && over < -0.1 && !P.dead && q.t - q.hitT > 0.75) { const dx = P.pos.x - q.c.x, dz = P.pos.z - q.c.z, u = clamp(dx * s + dz * c, q.r0, q.r1), px = dx - s * u, pz = dz - c * u, d = Math.hypot(px, pz), fy = P.pos.y - 90 - q.c.y; if (d < 52 && fy < 78 && fy > -140) { q.hitT = q.t; P.receiveDamage(q.dmg, q.by || null, false, 0, 0, false, 'Gas flame'); const e = d > 1 ? 1 / d : 0; P.applyKnockback(V3(px * e * 260, 330, pz * e * 260)); } }
      if (on && (q.fx = (q.fx || 0) - dt) <= 0) { q.fx = 0.16; const u = q.r0 + Math.random() * (q.r1 - q.r0); g.fx.glowAt(V3(q.c.x + s * u, q.c.y + 70, q.c.z + c * u), [1, 0.55, 0.2], 260, 0.25); }
    }
    this.L = this.L.filter((q) => q.t < q.draw + q.hold + q.burn + 0.05); for (const k of [0, 1]) { this.M[k].count = n[k]; this.M[k].visible = n[k] > 0; if (n[k]) this.M[k].instanceMatrix.needsUpdate = true; }
  }
}
