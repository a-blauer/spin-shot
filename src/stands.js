// (NOTES 578) Everybody who has a seat. Nine hundred goblins on the boards round the ring: the game's own, posed and made small (tools/look/crowd.py), each with a place, a temper and a rhythm of
// his own. Nothing thinks here: how loud they are is one number (e), a wave goes round when they are pleased, and when the troll gets loose they leave by the back.
// Only who is in the picture is moved and drawn; the ones far off are drawn with a third of the faces. All of it is twenty calls.
import * as THREE from 'three';
import { toonMaterial } from './render.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2, wrap = (a) => a - TAU * Math.floor((a + Math.PI) / TAU);
const un = (T, s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
// a face at a time: flat, a colour to a face
const geoOf = (q) => { const P = un(Int16Array, q.p), I = un(Uint16Array, q.i), C = un(Uint8Array, q.c), n = q.t, p = new Float32Array(n * 9), m = new Float32Array(n * 9), c = new Float32Array(n * 9), a = V3(), b = V3(), d = V3(); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { p[i * 9 + j * 3 + k] = P[I[i * 3 + j] * 3 + k] / 32; c[i * 9 + j * 3 + k] = C[i * 3 + k] / 255; } a.fromArray(p, i * 9); b.fromArray(p, i * 9 + 3).sub(a); d.fromArray(p, i * 9 + 6).sub(a); b.cross(d).normalize(); for (let j = 0; j < 3; j++) b.toArray(m, i * 9 + j * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
let LOAD = null, FIG = null; export const loadCrowd = () => LOAD || (LOAD = fetch('crowd_gob.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then((j) => (FIG = j.fig.map((f) => f.l.map(geoOf)))).catch((e) => { console.warn('crowd', e); LOAD = null; return null; }));
const UPRIGHT = 5;   // the first of them have their arms in the air; from this one on they sit or stand about
export class Crowd {
  // seats: [x, y, z (a world height), row]; the middle of the ring is what they look at
  constructor(Ru, seats, cx, cz) {
    this.R = Ru; this.n = seats.length; this.t = 0; this.e = 0.2; this.base = 0.2; this.W = []; this.out = -1; this.gone = false; this.M = null; const n = this.n, F = () => new Float32Array(n); this.x = F(); this.y = F(); this.z = F(); this.w = F(); this.a = F(); this.s = F(); this.ph = F(); this.f = F(); this.k = F(); this.fg = new Uint8Array(n); this.ro = F(); let sd = 9; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    seats.forEach(([x, y, z, row], i) => { this.x[i] = cx + x; this.y[i] = z; this.z[i] = cz + y; this.a[i] = Math.atan2(y, x); this.w[i] = Math.atan2(-x, -y) + (r() - 0.5) * 0.7; this.s[i] = 0.94 + 0.2 * r(); this.ph[i] = r() * TAU; this.f[i] = 5.4 + 2.6 * r(); this.k[i] = r(); this.ro[i] = row; const q = r(); this.fg[i] = q < 0.52 ? Math.floor(r() * UPRIGHT) : UPRIGHT + Math.floor(r() * 5); }); loadCrowd().then((L) => { if (L && !this.off_) this.make(L); });
  }
  make(L) { const mat = (this.mat = toonMaterial({ vcol: true, instanced: true })); const N = new Array(L.length).fill(0); for (const q of this.fg) N[q]++; this.M = L.map((l, f) => l.map((g) => { const m = new THREE.InstancedMesh(g, mat, Math.max(1, N[f])); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.userData.noShadow = m.userData.keep = true; this.R.root.add(m); return m; })); }
  off() { this.off_ = true; if (this.M) for (const l of this.M) for (const m of l) { m.removeFromParent(); m.dispose(); } if (this.mat) this.mat.dispose(); this.M = null; }
  // they like it: k how much. A wave: once round, from an angle on
  cheer(k = 0.6) { this.e = Math.min(1.25, this.e + k); }
  wave(a = 0, dir = 1) { this.W.push({ a, dir, t: 0 }); }
  flee(live = true) { if (this.out >= 0) return; this.out = live ? 0 : 99; if (!live) this.gone = true; }
  frame(dt) {
    this.t += dt; this.e += (this.base - this.e) * Math.min(1, dt * 0.42); for (const w of this.W) w.t += dt; if (this.W.length) this.W = this.W.filter((w) => w.t < 3.4); if (this.out >= 0) { this.out += dt; if (this.out > 9) this.gone = true; } const M = this.M; if (!M) return; if (this.gone) { for (const l of M) for (const m of l) { m.count = 0; m.visible = false; } return; }
    const c = this.R.g.camera, p = c.position, e = c.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10], cs = Math.cos(Math.min(1.5, Math.atan(Math.tan((c.fov || 75) / 2 / 57.3) * (c.aspect || 1.8)) + 0.14)), T = this.t, E = clamp(this.e, 0, 1.25), n = this.n, C = this.c_ || (this.c_ = M.map(() => [0, 0])); for (const q of C) q[0] = q[1] = 0;
    for (let i = 0; i < n; i++) {
      const X = this.x[i], Z = this.z[i], dx = X - p.x, dy = this.y[i] + 60 - p.y, dz = Z - p.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; if (d > 500 && (dx * fx + dy * fy + dz * fz) / d < cs) continue; const f = this.fg[i], k = this.k[i], ph = this.ph[i], up = f < UPRIGHT;
      // how much he is out of his seat: those with their arms up all the time a little, the others only when it is loud enough for them
      let hop = up ? 10 + 54 * E : 46 * clamp(E * 1.5 - k, 0, 1), ro = 0.05 * Math.sin(T * 1.3 + ph) + (up ? 0.10 : 0.05) * Math.sin(T * this.f[i] * 0.5 + ph), s = this.s[i], wv = 0; for (const w of this.W) { const q = wrap(this.a[i] - w.a - w.dir * w.t * 2.2) / 0.30; wv += Math.exp(-q * q) * Math.min(1, w.t * 2); } hop += 96 * wv; const b = Math.max(0, Math.sin(T * this.f[i] + ph)); let y = this.y[i] + hop * b * b, x = X, z = Z, yaw = this.w[i];
      if (this.out >= 0) { const o = this.out - k * 1.7; if (o > 0) { const r = 60 * o + 210 * o * o, a = this.a[i], left = (5 - this.ro[i]) * 300 + 420, u = Math.min(1, r / left); x += Math.cos(a) * r; z += Math.sin(a) * r; y += Math.min(r, (5 - this.ro[i]) * 300) * 0.55 + 70 * Math.abs(Math.sin(o * 9 + ph)); yaw += Math.PI * Math.min(1, o * 4); if (u >= 1) continue; ro *= 3; } }
      const l = d > 1900 ? 1 : 0, A = M[f][l].instanceMatrix.array, o = C[f][l]++ * 16, cy = Math.cos(yaw) * s, sy = Math.sin(yaw) * s, cr = Math.cos(ro), sr = Math.sin(ro);
      A[o] = cy * cr; A[o + 1] = sr * s; A[o + 2] = -sy * cr; A[o + 3] = 0; A[o + 4] = -cy * sr; A[o + 5] = cr * s; A[o + 6] = sy * sr; A[o + 7] = 0; A[o + 8] = sy; A[o + 9] = 0; A[o + 10] = cy; A[o + 11] = 0; A[o + 12] = x; A[o + 13] = y; A[o + 14] = z; A[o + 15] = 1;
    }
    for (let f = 0; f < M.length; f++) for (let l = 0; l < 2; l++) { const m = M[f][l], q = C[f][l]; m.count = q; m.visible = q > 0; if (q) { const a = m.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(0, q * 16); a.needsUpdate = true; } }
  }
}
