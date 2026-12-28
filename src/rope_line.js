// (NOTES 541) A rope between two places in the world: the Whaler's line. One tube of flat-sided stretches, laid in two tones like a twisted rope, hanging by as much as it is slack.
import * as THREE from 'three';
import { toonMaterial } from './render.js';
let MAT = null;
const N = 22, S = 5;
export class RopeLine {
  constructor(scene, r = 3) {
    this.scene = scene; this.r = r; this.t = 0;
    const g = this.g = new THREE.BufferGeometry(), n = N * S * 6; this.p = new Float32Array(n * 3); this.n = new Float32Array(n * 3); const c = new Float32Array(n * 3), A = [0.80, 0.66, 0.42], B = [0.58, 0.44, 0.26];
    for (let i = 0, k = 0; i < N; i++) for (let j = 0; j < S; j++) for (let q = 0; q < 6; q++, k += 3) { const C = (i * 2 + j) % S < 2 ? B : A; c[k] = C[0]; c[k + 1] = C[1]; c[k + 2] = C[2]; }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.m = new THREE.Mesh(g, MAT || (MAT = toonMaterial({ vcol: true, double: true }))); this.m.frustumCulled = false; scene.add(this.m);
  }
  // from a to b; sag: how far its middle hangs; wave: a shiver that runs down it
  set(a, b, sag = 0, wave = 0) {
    const d = b.clone().sub(a), L = d.length() || 1; d.divideScalar(L); const u = new THREE.Vector3(0, 1, 0).addScaledVector(d, -d.y); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const v = d.clone().cross(u), P = this.p, M = this.n, R = [], w = Math.min(1, L / 500); this.t += 0.3;
    for (let i = 0; i <= N; i++) { const t = i / N, h = -4 * sag * t * (1 - t) + wave * w * Math.sin(t * 19 - this.t * 3) * Math.sin(Math.PI * t), s = wave * w * 0.6 * Math.cos(t * 15 - this.t * 2.6) * Math.sin(Math.PI * t), cx = a.x + d.x * L * t + u.x * h + v.x * s, cy = a.y + d.y * L * t + u.y * h + v.y * s, cz = a.z + d.z * L * t + u.z * h + v.z * s, row = []; const r = this.r * (0.35 + 0.65 * Math.min(1, t * L / 260));   /* (thin where it leaves the gun: it is close to the eye there) */
      for (let j = 0; j < S; j++) { const g = j / S * 6.28319 + i * 0.7, c = Math.cos(g), q = Math.sin(g); row.push([cx + (u.x * c + v.x * q) * r, cy + (u.y * c + v.y * q) * r, cz + (u.z * c + v.z * q) * r, u.x * c + v.x * q, u.y * c + v.y * q, u.z * c + v.z * q]); } R.push(row); }
    let k = 0; const put = (q) => { P[k] = q[0]; P[k + 1] = q[1]; P[k + 2] = q[2]; M[k] = q[3]; M[k + 1] = q[4]; M[k + 2] = q[5]; k += 3; };
    for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const j2 = (j + 1) % S, A = R[i][j], B = R[i][j2], C = R[i + 1][j2], D = R[i + 1][j]; put(A); put(B); put(C); put(A); put(C); put(D); }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.normal.needsUpdate = true;
  }
  dispose() { this.scene.remove(this.m); this.g.dispose(); }
}
