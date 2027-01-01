// Third-person player characters: chunky flat-shaded figures built from primitives in the game's palette, assembled
// from the cosmetic pieces in cosmetics.js. Origin at the feet, facing +Z, about 180 units tall.
import { lodSteps, lodPick } from './lod.js';
import { run } from './soon.js';
import * as THREE from 'three';
import { toonMaterial } from './render.js';
import { cosItem, shapeOf } from './cosmetics.js';
import { ringGeo, pendantGeo, hoopGeo, fingerPlan, necksOf } from './jewels3d.js';
import { fistParts, handMesh, handKey, ringSpots } from './hands.js';
import { paintHand, gloveBits, gloveCuff, gloveOver, cuffLen } from './gloves.js';
import { makeBoot, LOW } from './boots.js';
import { Toy } from './toys.js';
import { eyewear, EYES, STRAPPED, hatOver } from './eyewear.js';   // (NOTES 538)
import { PETS } from './pets.js';
import { TIPS } from './tips.js';
import { HATS as HH } from './helms.js';
import { OUTFITS as RO, ARMS } from './regalia.js';
import { JEWEL } from './jewels.js';
import { OUTFITS as MO, SLEEVES as MS_, HATS as MH, SHOULDERS as MSH, WAISTS as MW, BACKS as MB } from './mastery_cos.js';   // (NOTES 433)
import { HATS as CH, BACKS as CB, SHOULDERS as CSH, WAISTS as CW, NECKS as CN, bootExtra } from './challenge_cos.js';   // (NOTES 481) what challenges give
import { BACKS as PB, WAISTS as PW, NECKS as PN, OUTFITS as PO, SLEEVES as PS_, CUFFS as PC, graveFire, fireTint } from './prizes_cos.js';   // (NOTES 608) what the levels from 31 on give besides a hat
import { HATS as LH, BACKS as LB, SHOULDERS as LSH, WAISTS as LW, OUTFITS as LO, SLEEVES as LS_ } from './legend_cos.js';   // (NOTES 583) the highest of what mastery levels give
import { chisel, Locks, SEC } from './carved.js';   // (NOTES 510)
import { JointHand, castHandParts, WRIST } from './casthand.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const mats = new Map();
function mat(c, glow = 0) { const k = c + ':' + glow; if (!mats.has(k)) { const m = toonMaterial({ glow, rim: true }); m.uniforms.uColor.value.setHex(c); mats.set(k, m); } return mats.get(k); }
const G = { dome: new THREE.SphereGeometry(0.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24), cone: new THREE.ConeGeometry(0.5, 1, 20), ball: new THREE.SphereGeometry(0.5, 20, 14), tor: new THREE.TorusGeometry(0.5, 0.09, 8, 28) };
const GS = new Map([[G.ball, new THREE.SphereGeometry(0.5, 12, 8)], [G.cyl, new THREE.CylinderGeometry(0.5, 0.5, 1, 14)], [G.tor, new THREE.TorusGeometry(0.5, 0.09, 6, 18)], [G.cone, new THREE.ConeGeometry(0.5, 1, 12)]]);   // (NOTES 433) the same for rivets, beads and buttons, too small for so many sides
const GEOS = [new Map(), new Map()]; let geo = GEOS[0];   // (NOTES 434) one set of made pieces for each body
const LOBALL = new THREE.SphereGeometry(0.5, 9, 6), LOTOR = new THREE.TorusGeometry(0.39, 0.13, 5, 10);
function taper(top, bot) { const k = top + '/' + bot; if (!geo.has(k)) geo.set(k, new THREE.CylinderGeometry(top, bot, 1, 20)); return geo.get(k); }
function add(p, g, c, sx, sy, sz, x = 0, y = 0, z = 0, glow = 0) { if (sx < 4.6 && sy < 9 && sz < 4.6 && GS.has(g)) g = GS.get(g); const m = new THREE.Mesh(g, mat(c, glow)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); p.add(m); return m; }
// a box with its edges taken off: heads, hands, boots and anything else that should not look like a crate
function rbox(p, c, w, h, d, x = 0, y = 0, z = 0, r = 4, glow = 0) { w = Math.round(w * 2) / 2; h = Math.round(h * 2) / 2; d = Math.round(d * 2) / 2; r = Math.round(r * 10) / 10; const k = `r${w}/${h}/${d}/${r}`; if (!geo.has(k)) geo.set(k, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.1, h / 2 - 0.1, d / 2 - 0.1))); const m = new THREE.Mesh(geo.get(k), mat(c, glow)); m.position.set(x, y, z); p.add(m); return m; }
// A smooth body swept down a curve: an oval section at every point (a across `ref`, b the other way), closed off round
// at both ends. Noses, beards, locks and moustaches are made of these, so they read as one sculpted shape, not a pile of balls.
function sweep(p, c, pts, rads, o = {}) {
  const key = 'sw' + JSON.stringify([pts.map((q) => q.map((v) => Math.round(v * 10) / 10)), rads.map((q) => q.map((v) => Math.round(v * 10) / 10)), o.ref || 0, o.cap || 0]);
  if (!geo.has(key)) {
    const N = Math.max(30, pts.length * 5), S = 16, V = (q) => new THREE.Vector3(q[0], q[1], q[2]), curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'catmullrom', 0.5);
    const rc = new THREE.CatmullRomCurve3(rads.map((r, i) => new THREE.Vector3(r[0], r[1], i)), false, 'catmullrom', 0.5);
    const ref = V(o.ref || [1, 0, 0]), len = curve.getLength(), cap = o.cap || [1, 1];
    const c0 = Math.min(0.45, (cap[0] * Math.min(rads[0][0], rads[0][1])) / len), c1 = Math.min(0.45, (cap[1] * Math.min(rads[rads.length - 1][0], rads[rads.length - 1][1])) / len);
    const pos = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), R = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      const t = i / N; curve.getPoint(t, P); curve.getTangent(t, T); rc.getPoint(t, R);
      A.copy(ref).addScaledVector(T, -ref.dot(T)); if (A.lengthSq() < 1e-6) A.set(0, 0, 1).addScaledVector(T, -T.z); A.normalize(); B.crossVectors(T, A);
      const e = t < c0 ? Math.sqrt(Math.max(0, 1 - ((c0 - t) / c0) ** 2)) : t > 1 - c1 ? Math.sqrt(Math.max(0, 1 - ((t - 1 + c1) / c1) ** 2)) : 1, a = Math.max(0.05, R.x) * e, b = Math.max(0.05, R.y) * e;
      for (let j = 0; j < S; j++) { const th = (j / S) * Math.PI * 2, ca = Math.cos(th) * a, sb = Math.sin(th) * b; pos.push(P.x + A.x * ca + B.x * sb, P.y + A.y * ca + B.y * sb, P.z + A.z * ca + B.z * sb); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S), c2 = a + S, d = b + S; idx.push(a, b, c2, b, d, c2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); geo.set(key, g);
  }
  const m = new THREE.Mesh(geo.get(key), mat(c)); p.add(m); return m;
}
// the same toon material, shaded per vertex as well (the grooves between locks of hair)
function matV(c) { const k = 'v' + c; if (!mats.has(k)) { const m = toonMaterial({ rim: true }); m.uniforms.uColor.value.setHex(c); m.vertexColors = true; mats.set(k, m); } return mats.get(k); }
// A shell laid over the body: F(u, v) gives, for u across (-1..1) and v down (0..1), a point on the surface under it, that
// surface's outward direction, how thick the shell stands there and how light it is. The thickness is zero all round the
// edge, so the front and a shallow back meet and close into one solid piece. Beards and hair are made this way: one
// carved piece each, its locks cut into the thickness and darkened in the grooves.
// (NOTES 510) skin and lips are left round
const SMOOTH = /^(hd|ear|eai|mo|hair|beard)/, cutSheet = (g, R, S, wrap, key, o) => (SMOOTH.test(key) ? g : chisel(g, R, S, wrap, key, o));
function shell(p, c, key, nu, nv, F, back = true) {   // back: false for a patch sunk into what it lies on
  if (!geo.has(key)) {
    const pos = [], col = [], idx = [], row = nu + 1, front = [], nor = [];
    for (const side of back ? [1, -1] : [1]) {
      const off = pos.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const f = F(-1 + (2 * i) / nu, j / nv), t = side > 0 ? f[6] : -f[6] * 0.5;
        pos.push(f[0] + f[3] * t, f[1] + f[4] * t, f[2] + f[5] * t); if (c === null) { const q = new THREE.Color(f[7]); col.push(q.r, q.g, q.b); } else col.push(f[7], f[7], f[7]); if (side > 0) { front.push([f[0] + f[3] * t, f[1] + f[4] * t, f[2] + f[5] * t]); nor.push(f[3], f[4], f[5]); }
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = off + j * row + i, b = a + 1, c2 = a + row, d = c2 + 1; if (side > 0) idx.push(a, c2, b, b, c2, d); else idx.push(a, b, c2, b, d, c2); }
    }
    // wind the front so it faces out along the surface's outward direction (every square has a say: one in a crease can be back to front)
    { let vote = 0; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = (j * row + i) * 3, b = a + 3, d = a + row * 3, ax = pos[d] - pos[a], ay = pos[d + 1] - pos[a + 1], az = pos[d + 2] - pos[a + 2], bx = pos[b] - pos[a], by = pos[b + 1] - pos[a + 1], bz = pos[b + 2] - pos[a + 2];
      vote += (ay * bz - az * by) * nor[a] + (az * bx - ax * bz) * nor[a + 1] + (ax * by - ay * bx) * nor[a + 2]; }
      if (vote < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    g.userData.front = front; geo.set(key, g);
  }
  const g = geo.get(key), m = new THREE.Mesh(g, matV(c === null ? 0xffffff : c)); p.add(m); return g.userData.front;
}
// Soft cloth swept up a smooth spine: a hat's crown or a jester's horn. Round in section (a little narrower front to back),
// closed round at the tip, open at the base (the brim or the head covers it). Colour is painted per vertex, with a pair of
// rings at every colour edge so stripes and dipped tips are clean, and the cloth creases on the inside of every bend.
function clothTube(p, key, spine, radAt, colAt, edges = [], mod = null, closeTip = true) {
  if (!geo.has(key)) {
    const curve = new THREE.CatmullRomCurve3(spine.map((q) => new THREE.Vector3(q[0], q[1], q[2])), false, 'centripetal'), L = curve.getLength(), S = 30;
    const ss = []; for (let i = 0; i <= 80; i++) ss.push(i / 80); for (const e of edges) if (e > 0.01 && e < 0.99) ss.push(e - 0.0006, e + 0.0006); ss.sort((a, b) => a - b);
    const F = ss.map((s) => ({ s, P: curve.getPointAt(s), T: curve.getTangentAt(s) }));
    let N = new THREE.Vector3(1, 0, 0);
    for (const f of F) { N = N.clone().addScaledVector(f.T, -N.dot(f.T)).normalize(); f.N = N; f.B = new THREE.Vector3().crossVectors(f.T, N); }
    F.forEach((f, i) => { const a = F[Math.max(0, i - 2)], b = F[Math.min(F.length - 1, i + 2)]; f.K = new THREE.Vector3().subVectors(b.T, a.T).divideScalar(Math.max(1e-3, (b.s - a.s) * L)); });
    const tipS = closeTip ? Math.min(0.3, (radAt(1) * 1.2) / L) : 0, pos = [], col = [], idx = [], C = new THREE.Color(), d = new THREE.Vector3();
    for (const f of F) {
      const e = tipS && f.s > 1 - tipS ? Math.sqrt(Math.max(0, 1 - ((f.s - 1 + tipS) / tipS) ** 2)) : 1, r = radAt(f.s) * e, k = f.K.length(), kn = k > 1e-4 ? f.K.clone().divideScalar(k) : null;
      for (let j = 0; j < S; j++) {
        const ph = (j / S) * Math.PI * 2, c = Math.cos(ph), sn = Math.sin(ph); d.copy(f.N).multiplyScalar(c).addScaledVector(f.B, sn);
        const crease = Math.pow(kn ? Math.max(0, d.dot(kn)) : 0, 1.5) * Math.min(1, k * 22) * Math.pow(0.5 + 0.5 * Math.cos((f.s * L * Math.PI * 2) / 13 + 1), 2), rr = r * (1 - 0.09 * crease + 0.014 * Math.sin(4 * ph + f.s * 6)) * (mod ? mod(f.s, ph) : 1);   // a few soft folds where it bends
        pos.push(f.P.x + (f.N.x * c + f.B.x * sn * 0.92) * rr, f.P.y + (f.N.y * c + f.B.y * sn * 0.92) * rr, f.P.z + (f.N.z * c + f.B.z * sn * 0.92) * rr);
        C.set(colAt(f.s, ph)).multiplyScalar((1 - 0.28 * crease) * (mod ? Math.min(1, 0.5 + 0.5 * mod(f.s, ph) ** 6) : 1)); col.push(C.r, C.g, C.b);
      }
    }
    for (let i = 0; i < F.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S), c2 = a + S, dd = b + S; idx.push(a, b, c2, b, dd, c2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    // wind it to face out: check one face low on the crown against the way out from the spine
    { const m = 6 * S, A = new THREE.Vector3().fromArray(pos, m * 3), Bv = new THREE.Vector3().fromArray(pos, (m + 1) * 3), Cv = new THREE.Vector3().fromArray(pos, (m + S) * 3);
      if (new THREE.Vector3().subVectors(Bv, A).cross(new THREE.Vector3().subVectors(Cv, A)).dot(new THREE.Vector3().subVectors(A, F[6].P)) < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } g.setIndex(idx); }
    g.computeVertexNormals(); cutSheet(g, F.length, S, true, key, key.startsWith('leg') || key.startsWith('slv') ? { vary: 0.02, h: 18, w: 10, warp: 2, free: false } : { flat: 0.7, vary: 0.075, h: 17, w: 10.5, warp: 3, free: !edges.length }); g.userData.F = F; g.userData.L = L; geo.set(key, g);
  }
  const g = geo.get(key), F = g.userData.F, L = g.userData.L; p.add(new THREE.Mesh(g, matV(0xffffff)));
  // a point on the cloth at s up it, on the side facing `dir`, and the way out there: for things sewn or pinned onto it
  const surf = (s, dir) => { let f = F[0]; for (const q of F) if (Math.abs(q.s - s) < Math.abs(f.s - s)) f = q; const ph = Math.atan2(f.B.dot(dir), f.N.dot(dir)), c = Math.cos(ph), sn = Math.sin(ph), r = radAt(f.s);
    const o = f.N.clone().multiplyScalar(c).addScaledVector(f.B, sn * 0.92); const slope = (radAt(Math.min(1, f.s + 0.01)) - radAt(Math.max(0, f.s - 0.01))) / (0.02 * L);   // the crown narrows as it rises, so the cloth faces a little upward
    return { p: f.P.clone().addScaledVector(o, r), n: f.N.clone().multiplyScalar(c).addScaledVector(f.B, sn / 0.92).normalize().addScaledVector(f.T, -slope).normalize() }; };
  return { p: F[F.length - 1].P.clone(), d: F[F.length - 1].T.clone(), surf };
}
// An oval-sectioned body swept along a smooth spine (a foot: ankle to toe), its sections a across and b the other way,
// cut flat at `floor` so it stands on its sole; closed round at the toe (tip says how round). colAt(s, point) colours it.
function sweepAB(p, key, spine, abAt, colAt, floor = -1e9, tip = 1, pw = 1) {   // pw under 1 squares the section off
  if (!geo.has(key)) {
    const curve = new THREE.CatmullRomCurve3(spine.map((q) => new THREE.Vector3(q[0], q[1], q[2])), false, 'centripetal'), L = curve.getLength(), mid = abAt(0.5), small = Math.max(mid[0], mid[1]) < 6, M = Math.max(small ? 22 : 48, spine.length * 5), S = small ? 16 : 28, chk = Math.floor(M * 0.42);
    const [a1, b1] = abAt(1), tipS = Math.min(0.35, (Math.min(a1, b1) * tip) / L), pos = [], col = [], idx = [], C = new THREE.Color();
    let N = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i <= M; i++) {
      const t = i / M, P = curve.getPointAt(t), T = curve.getTangentAt(t); N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); const B = new THREE.Vector3().crossVectors(T, N);
      const e = t > 1 - tipS ? Math.sqrt(Math.max(0, 1 - ((t - 1 + tipS) / tipS) ** 2)) : 1, [a, b] = abAt(t);
      for (let j = 0; j < S; j++) { const ph = (j / S) * Math.PI * 2, cq = Math.cos(ph), sq = Math.sin(ph), q = P.clone().addScaledVector(N, (pw === 1 ? cq : Math.sign(cq) * Math.abs(cq) ** pw) * a * e).addScaledVector(B, (pw === 1 ? sq : Math.sign(sq) * Math.abs(sq) ** pw) * b * e); q.y = Math.max(q.y, floor); pos.push(q.x, q.y, q.z); C.set(colAt(t, q)); col.push(C.r, C.g, C.b); }
    }
    for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S), c2 = a + S, d = b + S; idx.push(a, b, c2, b, d, c2); }
    { const m = chk * S, A = new THREE.Vector3().fromArray(pos, m * 3), Bv = new THREE.Vector3().fromArray(pos, (m + 1) * 3), Cv = new THREE.Vector3().fromArray(pos, (m + S) * 3), mP = curve.getPointAt(chk / M);
      if (new THREE.Vector3().subVectors(Bv, A).cross(new THREE.Vector3().subVectors(Cv, A)).dot(new THREE.Vector3().subVectors(A, mP)) < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); cutSheet(g, M + 1, S, true, key); geo.set(key, g);
  }
  p.add(new THREE.Mesh(geo.get(key), matV(0xffffff)));
}
// A ring of cloth turned round the hat's axis from a profile [[r, y], ...]: brims, cuffs, a beanie. closed: the profile is a
// loop (a cuff with thickness); mod(t, ph) nudges [r, y] at each point (waves in a brim, knit ribs), colAt(t, ph) colours it.
function clothRing(p, key, P, closed, colAt, mod = () => [0, 0]) {
  if (!geo.has(key)) {
    // (NOTES 381) the rows between the given points lie on a curve through them, so a crown or a brim turns smoothly. A colour runs up to midway between two points.
    const S = 56, P0 = P, m0 = P.length, SUBN = m0 > 5 ? 3 : 2, pos = [], col = [], idx = [], C = new THREE.Color(), segs = closed ? m0 : m0 - 1, rows = [];
    for (let i = 0; i < segs; i++) for (let k = 0; k < SUBN; k++) rows.push([i, k / SUBN]); if (!closed) rows.push([m0 - 1, 0]);
    const at = (i) => (closed ? P0[(i + m0) % m0] : P0[Math.max(0, Math.min(m0 - 1, i))]);
    const cr = (i, f, d) => { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), l1 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1e-3, l0 = Math.hypot(b[0] - a[0], b[1] - a[1]) || l1, l2 = Math.hypot(e[0] - c[0], e[1] - c[1]) || l1;
      const m1 = ((c[d] - a[d]) / (l0 + l1)) * l1, m2 = ((e[d] - b[d]) / (l1 + l2)) * l1, f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * b[d] + (f3 - 2 * f2 + f) * m1 + (-2 * f3 + 3 * f2) * c[d] + (f3 - f2) * m2; };
    P = rows.map(([i, f]) => (f ? [Math.max(0, cr(i, f, 0)), cr(i, f, 1)] : P0[i])); const n = P.length, tOf = (i) => (i % m0) / (closed ? m0 : m0 - 1);
    for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const ph = (j / S) * Math.PI * 2, [i0, f] = rows[i], i1 = closed ? (i0 + 1) % m0 : Math.min(m0 - 1, i0 + 1), A = mod(tOf(i0), ph, i0), B = f ? mod(tOf(i1), ph, i1) : A, r = P[i][0] + A[0] + (B[0] - A[0]) * f, ic = f < 0.5 ? i0 : i1; pos.push(Math.sin(ph) * r, P[i][1] + A[1] + (B[1] - A[1]) * f, Math.cos(ph) * r * 0.92); C.set(colAt(tOf(ic), ph, ic)); col.push(C.r, C.g, C.b); }
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S), c2 = ((i + 1) % n) * S + j, d = ((i + 1) % n) * S + ((j + 1) % S); idx.push(a, b, c2, b, d, c2); }
    // face out: the outermost ring's faces should point away from the axis
    let im = 0; for (let i = 0; i < n; i++) if (P[i][0] > P[im][0]) im = i;
    { const ia = closed ? im : Math.min(im, n - 2), a = ia * S, A = new THREE.Vector3().fromArray(pos, a * 3), Bv = new THREE.Vector3().fromArray(pos, (a + 1) * 3), Cv = new THREE.Vector3().fromArray(pos, (((ia + 1) % n) * S) * 3);
      if (new THREE.Vector3().subVectors(Bv, A).cross(new THREE.Vector3().subVectors(Cv, A)).dot(new THREE.Vector3(A.x, 0, A.z)) < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); cutSheet(g, n, S, true, key, { w: 13, h: 70, vary: 0.02, tilt: 0.035, warp: closed ? 0 : 1.4, free: false, tiers: false }); geo.set(key, g);
  }
  p.add(new THREE.Mesh(geo.get(key), matV(0xffffff)));
}
// a profile [[t, value], ...] read at t, smoothly
function prof(P, t) { t = Math.max(P[0][0], Math.min(P[P.length - 1][0], t)); for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const f = (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1), k = f * f * (3 - 2 * f); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k; } return P[P.length - 1][1]; }
// a smooth curve through [[t, value], ...] (cubic, so a profile has no flat steps at its knots)
function cprof(P, t) {
  if (t <= P[0][0]) return P[0][1]; if (t >= P[P.length - 1][0]) return P[P.length - 1][1];
  let i = 1; while (t > P[i][0]) i++;
  const t0 = P[i - 1][0], t1 = P[i][0], h = t1 - t0, f = (t - t0) / h, m = (k) => (k <= 0 ? (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]) : k >= P.length - 1 ? (P[k][1] - P[k - 1][1]) / (P[k][0] - P[k - 1][0]) : (P[k + 1][1] - P[k - 1][1]) / (P[k + 1][0] - P[k - 1][0]));
  const f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * P[i - 1][1] + (f3 - 2 * f2 + f) * h * m(i - 1) + (-2 * f3 + 3 * f2) * P[i][1] + (f3 - f2) * h * m(i);
}
// A surface all the way round an upright axis: rows at heights ys (bottom to top), S points round each, pt(ph, y) where
// each sits (ph 0 is the front), colAt(ph, y) its colour. A pair of rows at the same height gives a clean colour edge.
function wrapSurf(p, key, ys, S, pt, colAt) {
  if (!geo.has(key)) {
    const pos = [], col = [], idx = [], C = new THREE.Color();
    for (const y of ys) for (let j = 0; j < S; j++) { const ph = (j / S) * Math.PI * 2, q = pt(ph, y); pos.push(q[0], q[1], q[2]); C.set(colAt(ph, q[1], y)); col.push(C.r, C.g, C.b); }
    for (let i = 0; i < ys.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S), c2 = a + S, d = b + S; idx.push(a, c2, b, b, c2, d); }
    { const m = Math.floor(ys.length / 2) * S + 2, A = new THREE.Vector3().fromArray(pos, m * 3), Bv = new THREE.Vector3().fromArray(pos, (m + S) * 3), Cv = new THREE.Vector3().fromArray(pos, (m + 1) * 3);
      if (new THREE.Vector3().subVectors(Bv, A).cross(new THREE.Vector3().subVectors(Cv, A)).dot(new THREE.Vector3(A.x, 0, A.z)) < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); cutSheet(g, ys.length, S, true, key, { vary: 0.02, h: 22, w: 12, warp: 3, free: false }); geo.set(key, g);
  }
  p.add(new THREE.Mesh(geo.get(key), matV(0xffffff)));
}
// rows from a to b about `step` apart, with a doubled row at each height in `edges` (for clean colour edges)
function rowsOf(a, b, step, edges = []) { const n = Math.max(2, Math.round((b - a) / step)), ys = []; for (let i = 0; i <= n; i++) ys.push(a + ((b - a) * i) / n); for (const e of edges) if (e > a && e < b) ys.push(e - 0.05, e + 0.05); return ys.sort((x, y) => x - y); }
// The torso every outfit is cut to, in the body's frame: sections between an oval and a rounded square, from the hips to the neck.
// (NOTES 381) a gnome is a pear: a round belly over the belt, drawn in to narrow shoulders that slope up into the neck
const TPROF = [[-10, 22, 17.5], [-4, 26.4, 20.4], [2, 28, 21.4], [8, 29, 22.4], [15, 30.8, 24.8], [23, 31.2, 25.6], [32, 30.2, 24.4], [41, 28.4, 21.6], [49, 26, 18.8], [55, 22.4, 16.6], [59.5, 17.4, 14.2], [63, 12.6, 12]];
// (NOTES 434) the woman's figure: a waist, wider hips, narrower shoulders, a bust. Everything worn is cut to the same functions, so it all fits both
const FPROF = [[-10, 24.4, 19.4], [-4, 29.6, 22.6], [2, 30.8, 23.4], [8, 28.8, 21.8], [15, 25.4, 19.6], [23, 23.4, 18.2], [32, 24.8, 18.8], [41, 25.4, 18.8], [49, 23.6, 17], [55, 20.2, 15], [59.5, 15.8, 13], [63, 11.6, 11.2]];
const BODIES = [TPROF, FPROF].map((P) => [P.map((q) => [q[0], q[1]]), P.map((q) => [q[0], q[2]])]), SUP = 2.2; let [TA, TBD] = BODIES[0], FEM = false;
const setFigure = (f) => { FEM = f; [TA, TBD] = BODIES[f ? 1 : 0]; geo = GEOS[f ? 1 : 0]; };
// how far the chest stands out at (x, y): two soft rounds with cloth lying across between them (rounded in the middle: a sharp crease there makes thick layers cross themselves)
const bust = (x, y) => { if (!FEM || y < 22 || y > 60) return 0; const u = (Math.sqrt(x * x + 25) - 10.8) / 8.8, v = y > 38.4 ? (y - 38.4) / 11.5 : (38.4 - y) / 7.4; return 10.8 * Math.exp(-u * u - v * v * 1.05); };
const tFront = (x, y) => { const a = cprof(TA, y), q = Math.min(1, Math.abs(x) / a); return cprof(TBD, y) * Math.pow(Math.max(0, 1 - Math.pow(q, SUP)), 1 / SUP) + bust(x, y); };   // how far out the front of the body is at (x, y)
function torsoAt(ph, y, lift = 0) {   // the point at angle ph (0 the front, rising to the wearer's left) and height y, and the way out there
  const P = (h, yy) => { const a = cprof(TA, yy), b = cprof(TBD, yy), sn = Math.sin(h), c = Math.cos(h), x = a * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / SUP); return new THREE.Vector3(x, yy, b * Math.sign(c) * Math.pow(Math.abs(c), 2 / SUP) + (c > 0 && FEM ? bust(x, yy) * Math.min(1, c * 5) : 0)); };
  const p0 = P(ph, y), n = new THREE.Vector3().subVectors(P(ph + 0.004, y), P(ph - 0.004, y)).cross(new THREE.Vector3().subVectors(P(ph, y + 0.2), P(ph, y - 0.2))).normalize();
  if (n.dot(new THREE.Vector3(p0.x, 0, p0.z)) < 0) n.negate(); return [p0.addScaledVector(n, lift), n];
}
// the angle round the torso at which it reaches x across, at height y (front half)
function torsoPh(x, y) { const a = cprof(TA, y); return Math.asin(Math.min(1, Math.pow(Math.min(1, Math.abs(x) / a), SUP / 2))) * Math.sign(x); }
// a flat board cut to an outline (a guitar's body, a headstone): out(ph) gives [x, y] round it, z0 the face you see, its edges eased
function wrapFlat(p, key, out, z0, z1, k, c) {
  if (!geo.has(key)) { const S = 72, prof2 = [[0, z0], [0.55, z0], [0.95, z0], [1, z0 + 0.9], [1, z1 - 0.9], [0.95, z1], [0, z1]], pos = [], idx = [];
    for (const [f, z] of prof2) for (let j = 0; j < S; j++) { const q = out((j / S) * Math.PI * 2); pos.push(q[0] * f * k, q[1] * f * k, z); }
    for (let i = 0; i < prof2.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S); idx.push(a, b, a + S, b, b + S, a + S); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getZ(S + 1) > 0) { for (let q = 0; q < idx.length; q += 3) { const t = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); } geo.set(key, g); }
  p.add(new THREE.Mesh(geo.get(key), mat(c)));
}
// a small patch laid on the body between heights y0 and y1 and across x0 to x1
function panel0(p, key, c, y0, y1, x0, x1, back) { const a = Math.min(x0, x1), b = Math.max(x0, x1); shell(p, c, 'p0' + [key, c].join(':'), 12, 12, (u, v) => { const y = y1 + (y0 - y1) * v, x = a + ((u + 1) / 2) * (b - a), p0 = torsoPh(x, y), [P, n] = torsoAt(back ? Math.PI - p0 : p0, y, 0.3), e = Math.min(x - a, b - x, y1 - y, y - y0); return [P.x, P.y, P.z, n.x, n.y, n.z, Math.sqrt(Math.max(0, Math.min(1, e / 0.7))), 1]; }); }
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the head under the hat: an egg 42 x 38 x 38 centred 15 up. A point on it at angle th round from the front and height y, with its outward direction.
function headPt(th, y, lift = 0) {
  const sy = Math.max(0.3, Math.sqrt(Math.max(0, 1 - ((y - 15) / 19) ** 2))), x = 21 * sy * Math.sin(th), z = 19 * sy * Math.cos(th);
  const n = new THREE.Vector3(x / 441, (y - 15) / 361, z / 361).normalize(); return [x + n.x * lift, y + n.y * lift, z + n.z * lift, n.x, n.y, n.z];
}
const shade = (c, k) => { const o = new THREE.Color(c); o.multiplyScalar(k); return o.getHex(); };
const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
// (NOTES 433) the tools, for the pieces made in mastery_cos.js
export const KIT = { toy: (p, k, f, g) => toy(p, k, f, g), matG: (g) => matG(g), G, add, rbox, sweep, shell, clothTube, sweepAB, clothRing, wrapSurf, rowsOf, wrapFlat, taper, mat, matV, cprof, prof, shade: (c, k) => shade(c, k), mix: (a, b, k) => mix(a, b, k), grp: (p, x, y, z) => grp(p, x, y, z), torsoAt: (ph, y, l) => torsoAt(ph, y, l), torsoPh: (x, y) => torsoPh(x, y), tFront: (x, y) => tFront(x, y), cache: (key, build) => { if (!geo.has(key)) geo.set(key, build()); return geo.get(key); } };
export const charMat = mat, charShade = shade, charMix = mix;
const grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

// (NOTES 414) the gnome's own fists are the hands you see round your guns: hands.js, closed round a bar that runs along z
// through (FX, FY), hanging down with the palm toward the body. The left one is the right one's mirror
const GOLDPEG = 0xd9a83a, FK = 2.1, FX = 5, FY = -6.2, FIST = {}; const fists = new Map();
function bodyFist(s, col, GL, tone) {   // -> [{ g, glow }]: the hand and what its glove adds to it in one piece, and what shines on it
  const key = [s, GL.id, col, tone].join(':'); if (fists.has(key)) return fists.get(key);
  if (!FIST.P) { FIST.P = fistParts([0, 0, 0], [0, 0, 1], 0.3, [0, -1, 0]); FIST.S = ringSpots(FIST.P.parts); FIST.G = handMesh(FIST.P.parts, 'body' + handKey(FIST.P.parts), { h: 0.38, arm: { w: FIST.P.wrist, dir: [0.1, 1, 0], reach: 0.2 } }); }
  const g0 = FIST.G, p = g0.attributes.position, n = g0.attributes.normal, A = g0.attributes.aAO, PC = GL.a === undefined ? null : paintHand(g0, GL, tone), C = new THREE.Color(col), IN = -s;
  const piece = (L) => {   // hand points (x, y, z) stand at (across, up, along) on the body; the left hand is the right one's mirror
    const N = L.reduce((q, B) => q + B.pos.length, 0), P = new Float32Array(N), Q = new Float32Array(N), K = new Float32Array(N), I = []; let o = 0;
    for (const B of L) { for (let i = 0; i < B.pos.length; i += 3) { const j = o + i; P[j] = IN * (B.pos[i] * FK + FX); P[j + 1] = B.pos[i + 1] * FK + FY; P[j + 2] = B.pos[i + 2] * FK; Q[j] = IN * B.nor[i]; Q[j + 1] = B.nor[i + 1]; Q[j + 2] = B.nor[i + 2]; K[j] = B.col[i]; K[j + 1] = B.col[i + 1]; K[j + 2] = B.col[i + 2]; }
      for (let i = 0; i < B.idx.length; i += 3) I.push(o / 3 + B.idx[i], o / 3 + B.idx[i + (IN > 0 ? 1 : 2)], o / 3 + B.idx[i + (IN > 0 ? 2 : 1)]); o += B.pos.length; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(I); return g; };
  const H = { pos: new Float32Array(p.count * 3), nor: new Float32Array(p.count * 3), col: new Float32Array(p.count * 3), idx: Array.from(g0.index.array) }; for (let i = 0; i < H.idx.length; i += 3) { const t = H.idx[i + 1]; H.idx[i + 1] = H.idx[i + 2]; H.idx[i + 2] = t; }
  for (let i = 0; i < p.count; i++) { const j = i * 3; H.pos[j] = -p.getZ(i); H.pos[j + 1] = p.getX(i); H.pos[j + 2] = p.getY(i); H.nor[j] = -n.getZ(i); H.nor[j + 1] = n.getX(i); H.nor[j + 2] = n.getY(i);   /* a sculpted mesh comes with its axes turned: (y, z, -x) */
    const a = A.getX(i), q = 1 - 0.62 * a, r = PC ? PC[j] : C.r, g = PC ? PC[j + 1] : C.g, b = PC ? PC[j + 2] : C.b; H.col[j] = r * (1 - 0.5 * a); H.col[j + 1] = g * q; H.col[j + 2] = b * (1 - 0.66 * a); }   // darker and warmer where it is shut in, between the fingers
  const B = GL.a === undefined ? [] : gloveBits(g0, GL, tone), out = [{ g: piece([H, ...B.filter((q) => q.k !== 'g')]) }], lit = B.filter((q) => q.k === 'g'); if (lit.length) out.push({ g: piece(lit), glow: 0.85, c: new THREE.Color(lit[0].col[0], lit[0].col[1], lit[0].col[2]).getHex() });
  fists.set(key, out); return out;
}
// (NOTES 510) a hand that holds nothing: the jointed hand you cast with, hanging open at the end of the arm, every finger to be seen. how: rest, half (somebody walking), knee (laid
// on something: palm down), hold (closed round a handle, the thumb to the front), show (held up on the gloves' page, its back
// to the front). s: which side; turn: how far its back looks to the front
const EASE = { rest: { A: [0.20, 0.32, 0.28, 0.42, 0.38, 0.52, 0.50, 0.58, 0.10, 0.28, 0.03, 0.16], turn: 50 }, half: { A: [0.72, 0.95, 0.82, 1.05, 0.90, 1.10, 0.98, 1.12, 0.05, 0.80, 0.08, 0.42], turn: 26 }, knee: { A: [0.16, 0.34, 0.20, 0.40, 0.26, 0.44, 0.32, 0.46, 0.11, 0.20, 0.02, 0.18], turn: 74 }, hold: { A: [1.08, 1.2, 1.12, 1.24, 1.16, 1.28, 1.2, 1.3, -0.04, 1.18, 0.02, 0.62], turn: 0 }, show: { A: [0.12, 0.22, 0.18, 0.28, 0.24, 0.34, 0.32, 0.38, 0.16, -0.05, -0.12, 0.05], turn: -40 } }, OPEN = {}, OK_ = 1.6;
function openHand(s, col, GL, tone, how, rings = null) {
  const key = ['o', how, s, GL.id, col, tone].join(':'); if (!rings && fists.has(key)) return fists.get(key); const Q = EASE[how] || EASE.rest;
  if (!OPEN.P) { OPEN.P = castHandParts(); OPEN.G = handMesh(OPEN.P, 'cast' + handKey(OPEN.P), { h: 0.41, arm: { w: WRIST, dir: [0, 0, -1], reach: 2.6 } }); }
  const g0 = OPEN.G, p = g0.attributes.position, n = g0.attributes.normal, A = g0.attributes.aAO, PC = GL.a === undefined ? null : paintHand(g0, GL, tone), C = new THREE.Color(col), B = GL.a === undefined ? [] : gloveBits(g0, GL, tone), J = new JointHand();
  const base = () => { const g = new THREE.BufferGeometry(), K = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const j = i * 3, a = A.getX(i), q = 1 - 0.62 * a; K[j] = (PC ? PC[j] : C.r) * (1 - 0.5 * a); K[j + 1] = (PC ? PC[j + 1] : C.g) * q; K[j + 2] = (PC ? PC[j + 2] : C.b) * (1 - 0.66 * a); } g.setAttribute('position', p); g.setAttribute('normal', n); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(g0.index); g.userData = OPEN.ud || (OPEN.ud = {}); return g; };   // (how the hand's points follow its joints is worked out once)
  const sewn = (q) => { const g = new THREE.BufferGeometry(), N = q.pos.length, a = new Float32Array(N), b = new Float32Array(N), e = new Float32Array(N), I = []; for (let i = 0; i < N; i += 3) { a[i] = q.pos[i + 1]; a[i + 1] = q.pos[i + 2]; a[i + 2] = -q.pos[i]; b[i] = q.nor[i + 1]; b[i + 1] = q.nor[i + 2]; b[i + 2] = -q.nor[i]; e[i] = q.on[i + 1]; e[i + 1] = q.on[i + 2]; e[i + 2] = -q.on[i]; } for (let i = 0; i < q.idx.length; i += 3) I.push(q.idx[i], q.idx[i + 2], q.idx[i + 1]); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.BufferAttribute(b, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(q.col, 3)); g.setIndex(I); g.userData.on = e; return g; };
  const jew = (rings || []).map((r) => { const m = new THREE.Mesh(r.geo); m.quaternion.copy(r.q); m.position.copy(r.p); return { m: J.skin(m) }; });   // rings bend with the finger they are on
  const L = [{ m: J.skin(new THREE.Mesh(base())) }, ...jew, ...B.map((q) => ({ m: J.skin(new THREE.Mesh(sewn(q))), glow: q.k === 'g', c: q.k === 'g' ? new THREE.Color(q.col[0], q.col[1], q.col[2]).getHex() : 0 }))]; J.pose(Q.A, new THREE.Vector3(0.10, -1, 0.06).normalize()); if (how === 'hold' && !OPEN.bar) OPEN.bar = [J.curl(0), J.curl(3)];
  // into the arm's own frame: fingers down, the thumb to the front; the right hand is the left one's mirror
  const f = Q.turn / 57.2958, co = Math.cos(f), si = Math.sin(f), IN = s, out = []; for (const lit of [false, true]) { const S = L.filter((q) => !!q.glow === lit); if (!S.length) continue; const N = S.reduce((a, q) => a + q.m.geometry.attributes.position.count, 0), P2 = new Float32Array(N * 3), N2 = new Float32Array(N * 3), C2 = new Float32Array(N * 3), I = []; let o = 0;
    for (const q of S) { const G = q.m.geometry, a = G.attributes.position.array, b = G.attributes.normal.array, c = G.attributes.color.array, X = G.index ? G.index.array : Array.from({ length: a.length / 3 }, (_, i) => i); for (let i = 0; i < a.length; i += 3) { const j = o * 3 + i, x = a[i] * OK_, y = (a[i + 1] + 9.4) * OK_, z = a[i + 2] * OK_; P2[j] = IN * (z * co - x * si); P2[j + 1] = 1.5 - y * 0.92; P2[j + 2] = x * co + z * si; N2[j] = IN * (b[i + 2] * co - b[i] * si); N2[j + 1] = -b[i + 1]; N2[j + 2] = b[i] * co + b[i + 2] * si; C2[j] = c[i]; C2[j + 1] = c[i + 1]; C2[j + 2] = c[i + 2]; } for (let i = 0; i < X.length; i += 3) I.push(o + X[i], o + X[i + (IN > 0 ? 1 : 2)], o + X[i + (IN > 0 ? 2 : 1)]); o += a.length / 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P2, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N2, 3)); g.setAttribute('color', new THREE.BufferAttribute(C2, 3)); g.setIndex(I); out.push(lit ? { g, glow: 0.85, c: S[0].c } : { g }); }
  if (!rings) fists.set(key, out); return out;
}
// the rings of one hand (side 0 the right, 1 the left), as they sit on the jointed hand
function openRings(plan, side, GL) {
  if (!OPEN.S) OPEN.S = ringSpots(castHandParts()); const S = OPEN.S, FN = ['index', 'middle', 'ring', 'pinky'], P3 = (a) => new THREE.Vector3(a[1], a[2], -a[0]), out = [];
  for (const q of plan) { if (Math.floor(q.at / 4) !== side) continue; const F = Array.from({ length: q.f }, (_, k) => S[FN[q.at % 4 + k]]).filter(Boolean); if (F.length < q.f) continue; const P = F.map((f) => P3(f.p)), O = new THREE.Vector3(), Z = new THREE.Vector3(), at = new THREE.Vector3(); F.forEach((f, i) => { O.add(P3(f.out)); Z.add(P3(f.root)); at.addScaledVector(P[i], 1 / F.length); });
    const nb = S[FN[q.at % 4 + (q.at % 4 < 3 ? 1 : -1)]], gap = q.f > 1 ? P[0].distanceTo(P[q.f - 1]) / (q.f - 1) : P[0].distanceTo(P3(nb.p)), r = Math.max(...F.map((f) => f.r)) * 1.06 + gloveOver(GL), geo = ringGeo(q.id, r, Math.max(r * 1.7, Math.min(gap, r * 2.6))); if (!geo) continue;
    Z.normalize(); let X = q.f > 1 ? P[q.f - 1].clone().sub(P[0]).normalize() : null; if (X) { if (X.dot(O.clone().cross(Z)) < 0) X.negate(); Z.addScaledVector(X, -Z.dot(X)).normalize(); O.copy(Z).cross(X); } else { O.addScaledVector(Z, -O.dot(Z)).normalize(); X = O.clone().cross(Z); }
    out.push({ geo, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, O, Z)), p: at }); } return out;
}
// a layer list from nets.js as meshes' geometry: cloth and metal in one, what shines on its own -> [{ g, glow, c }]
function layGeo(L) {
  const one = (S) => { const n = S.reduce((q, B) => q + B.pos.length, 0), P = new Float32Array(n), Q = new Float32Array(n), K = new Float32Array(n), I = []; let o = 0; for (const B of S) { P.set(B.pos, o); Q.set(B.nor, o); K.set(B.col, o); for (const i of B.idx) I.push(o / 3 + i); o += B.pos.length; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(I); return g; };
  const lit = L.filter((q) => q.k === 'g'), out = [], dull = L.filter((q) => q.k !== 'g'); if (dull.length) out.push({ g: one(dull) }); if (lit.length) out.push({ g: one(lit), glow: 0.85, c: new THREE.Color(lit[0].col[0], lit[0].col[1], lit[0].col[2]).getHex() }); return out;
}
// (NOTES 488) something modelled with toys.js, made once for each key: build(T) lays it. What it lays in layer g shines, each point in its own colour
function matG(glow) { const k = 'g' + glow; if (!mats.has(k)) { const m = toonMaterial({ glow, rim: true, vcol: true }); m.uniforms.uColor.value.setHex(0xffffff); mats.set(k, m); } return mats.get(k); }
function toy(p, key, build, glow = 0.85) { key = 'toy' + key; if (!geo.has(key)) { const T = new Toy(); build(T); const L = layGeo(T.done()); for (const q of L) q.g.userData.fine = true; geo.set(key, L); } return geo.get(key).map((q) => { const m = new THREE.Mesh(q.g, q.glow ? matG(glow) : matV(0xffffff)); p.add(m); return m; }); }
const bootGeo = (BT, key, K) => { const k = ['boot', BT.id, key, BT.id === 'sandal' ? K.tone : ''].join(':'); if (!geo.has(k)) geo.set(k, layGeo(makeBoot(BT, K))); return geo.get(k); };
export function buildCharacter(look, opts = {}) {   // opts.vm: only the arms, for first person
  // The body: a frame (how broad the shoulder, how narrow the waist) and ten sliders. Everything worn hangs on the same
  // groups the body is made of, so a piece fits whatever the body under it is: thick limbs scale what is on them, long
  // limbs stretch the sleeve or the trouser leg and carry the hand, the boot and the gun with them.
  const FM = look.body === 'f' ? 1 : 0; setFigure(!!FM); const SV = shapeOf(look), wt = SV.weight, mu = 0;
  const aK = 0.88 * (1 + 0.2 * SV.arms), lF = 0.64 * (1 + 0.18 * SV.legs), LEG = 1.2, lq = (62 * lF - 21) / 41, HIP = 41 * lq * LEG + 21;
  const WX = wt > 0 ? 1 + 0.24 * wt : 1 + 0.15 * wt, WZ = wt > 0 ? 1 + 0.38 * wt : 1 + 0.16 * wt, LIMB = wt > 0 ? 1 + 0.26 * wt : 1 + 0.16 * wt;
  const SW = FM ? 0.89 : 1, HPW = 1;
  const ARMW = LIMB * (1 + 0.2 * mu) * (1 - 0.1 * FM), LEGW = LIMB * (1 + 0.1 * mu), HS = 1.1 * (1 + 0.12 * SV.head);
  const chest = 0, rear = 0, groin = 0;
  const tone = cosItem('tone', look.tone).c, HAIR = cosItem('hair', look.hair), HCI0 = cosItem('haircol', look.haircol), HC = HCI0.c;
  const BT = cosItem('boots', look.boots), GL = cosItem('gloves', look.gloves), NK = cosItem('neck', look.neck), SH = cosItem('shoulder', look.shoulder), WS = cosItem('waist', look.waist);
  const O = cosItem('outfit', look.outfit), L = cosItem('legs', look.legs), H = cosItem('hat', look.hat), F = cosItem('face', look.face), B = cosItem('back', look.back);
  const NS = cosItem('nose', look.nose), BL = cosItem('blush', look.blush), BE = cosItem('beard', look.beard).id, ST = cosItem('stache', look.stache).id;
  const HCI = cosItem('hatcol', look.hatcol), HP = cosItem('hatpat', look.hatpat).id, TIP = cosItem('hattip', look.hattip).id;
  const root = new THREE.Group(), R = { root, hipY: HIP, aK, anim: [], moves: [] }, PLAN = opts.vm ? [] : fingerPlan(look.jw || []), NECKS = opts.vm ? [] : necksOf(look.jw || []);
  const body = R.body = grp(root, 0, HIP, 0); body.scale.set(WX, 1, WZ);
  const st = O.style;

  // ---- legs: a thigh and shin that take the leg's length, and a boot the size of a foot whatever the leg is
  const FW = Math.max(LEGW * 0.94, 1 + 0.1 * wt), tucked = !LOW.has(BT.id);
  for (const s of [-1, 1]) {
    const leg = grp(root, s * 15 * WX * Math.max(0.94, HPW), HIP, 0); R[s < 0 ? 'legL' : 'legR'] = leg; leg.scale.set(LEGW, LEG, LEGW);
    const peg = BT.style === 'peg' && s > 0;
    if (peg) { const pg = grp(leg, 0, 0, 0), W = BT.a, H2 = 0x6a4630, ring = (k, P, c, cl = false) => clothRing(pg, 'peg' + k, P, cl, typeof c === 'function' ? c : () => c); pg.scale.y = HIP / (62 * LEG);   // (NOTES 486) the trouser leg tied off into a leather cup, a turned leg under it, a brass foot
      ring('t' + L.a, [[14, 3], [14.6, -4], [14.2, -10], [13.4, -15], [12, -19]], (t, ph) => shade(L.a, 0.9 + 0.1 * Math.cos(ph * 7 + t * 5)));
      ring('c', [[13.2, -12.4], [14.8, -13], [15.4, -15.6], [14.8, -21], [13.2, -27], [10.8, -31.4], [8.4, -33]], (t, ph, i) => (i <= 1 ? shade(H2, 0.72) : H2)); ring('w' + W, [[8, -31], [8.8, -33], [8.4, -34.6], [5.8, -35.8], [5.2, -37.4], [6.8, -39.4], [7.4, -42.6], [6.4, -46.8], [5, -50.6], [4.6, -53], [5.8, -54.2], [5.6, -56]], (t, ph, i) => shade(W, i === 3 || i === 4 || i === 9 ? 0.66 : 0.92 + 0.08 * Math.cos(ph * 5 + i)));
      ring('f', [[5.4, -54.6], [6.6, -55], [6.8, -57], [6.4, -59.6], [5.6, -60.4]], GOLDPEG); ring('r', [[5.6, -59.6], [6.6, -60.4], [6.4, -61.8], [0, -62]], 0x2a2420);
      for (const y of [-17.6, -25]) { const r = y < -20 ? 13.9 : 15.3; ring('s' + y, [[r - 1.6, y - 2], [r + 0.5, y - 1.8], [r + 1, y], [r + 0.5, y + 1.8], [r - 1.6, y + 2]], shade(H2, 0.62), true); const g = grp(pg, -(r + 0.4) * 0.5, y, (r + 0.6) * 0.92 * 0.87); g.rotation.y = -0.52; for (const [w, h, x, q] of [[5.4, 1.4, 0, 2.6], [5.4, 1.4, 0, -2.6], [1.2, 6.4, -2.6, 0], [1.2, 6.4, 2.6, 0]]) rbox(g, 0xc9a43a, w, h, 1.4, x, q, 0.4, 0.5); }
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; add(pg, G.ball, 0xc9a43a, 1.7, 2.2, 1.7, Math.sin(a) * 15.2, -14.2, Math.cos(a) * 14); } continue; }
    // the foot hangs from the ankle at its own size: y 0 is the ankle, -21 the ground
    const up = grp(leg, 0, 0, 0), ft = grp(leg, 0, -41 * lq, 0); up.scale.y = lq; ft.scale.set((FW * 1.06) / LEGW, 1 / LEG, (FW * 1.1) / LEGW); ft.rotation.y = s * 0.16;   // toes turned out a little
    // the trouser leg: one piece of cloth from the hip to the hem. It narrows to the knee, folds a little there, and either
    // breaks over the boot in a turned hem or narrows to go into a tall boot. y here runs 0 (hip) to -41 (ankle).
    const lw = 26, LKY = [L.id, L.a, L.b, tucked].join(':');
    const tS = (y) => (2 - y) / 41.5, hemC = L.id === 'denim' ? mix(L.a, 0xffffff, 0.28) : shade(L.a, 0.84);
    const bands = L.id === 'teal' ? [[tS(-2), tS(-4)], [tS(-35.8), tS(-38.2)]] : [];
    const legR = (t) => (FM ? cprof([[0, 1.13], [0.25, 1.08], [0.55, 0.95], [1, 0.97]], t) : 1) * cprof(tucked ? [[0, 13.8], [0.2, 14], [0.45, 13.2], [0.6, 12.4], [0.8, 10.8], [1, 9.6]] : [[0, 13.8], [0.2, 14], [0.45, 13], [0.55, 12.6], [0.75, 12.2], [0.88, 12.3], [0.9, 13.5], [1, 13.4]], t);
    const fold = (t, ph) => 1 - 0.05 * Math.exp(-(((t - 0.55) / 0.08) ** 2)) * Math.pow(0.5 + 0.5 * Math.cos(t * 41.5 * 2.2 + Math.sin(ph)), 2) - (tucked ? 0 : 0.04 * Math.exp(-(((t - 0.82) / 0.05) ** 2)) * (0.5 + 0.5 * Math.cos(ph * 3)));
    clothTube(up, 'leg' + LKY, [[0, 2, 0], [0, -39.5, 0]], legR, (t) => (!tucked && t > 0.9 ? hemC : bands.some((q) => t > q[0] && t < q[1]) ? L.b : L.a), [...(tucked ? [] : [0.9]), ...bands.flat()], fold, false);
    // a point on the leg's cloth at angle ph (0 the wearer's left, PI/2 the front) and height y, lift off it, and the way out
    const legAt = (ph, y, lift = 0.3) => { const r = legR(tS(y)) + lift; return [new THREE.Vector3(r * Math.cos(ph), y, 0.92 * r * Math.sin(ph)), new THREE.Vector3(Math.cos(ph), 0, Math.sin(ph) / 0.92).normalize()]; };
    const OUT = s > 0 ? 0 : Math.PI, FRONT = Math.PI / 2;
    // something laid on the leg: centred on angle phC, hw radians either side, between heights y0 and y1
    const legPanel = (k, c, y0, y1, phC, hw, th = 0.8, lift = 0.3) => shell(up, c, 'lp' + LKY + k + s, 12, 26, (u, v) => {
      const y = y1 + (y0 - y1) * v, ph = phC + u * hw, [P, n] = legAt(ph, y, lift), r = legR(tS(y)), e = Math.min((1 - Math.abs(u)) * hw * r, y1 - y, y - y0);
      return [P.x, P.y, P.z, n.x, n.y, n.z, th * Math.sqrt(Math.max(0, Math.min(1, e / 0.6))), 1];
    });
    const legDisc = (c, ph, y, d, out) => { const [P, n] = legAt(ph, y, out), g = grp(up, P.x, P.y, P.z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); add(g, G.cyl, c, d, 1.2, d / lq).rotation.x = Math.PI / 2; return g; };
    if (L.chaps) { legPanel('ch', L.b, -36, -1, OUT, 1.45, 1.8);   // leather over the outside of the leg, fringed down the seam, buckled at the hip
      for (let k = 0; k < 9; k++) { const [P] = legAt(OUT + s * 0.25 * ((k % 2) - 0.5), -3 - k * 3.8, 1.6), m = add(up, taper(0.5, 0.2), shade(L.b, 0.8), 2.2, 8 / lq, 1.4, P.x + s * 1.6, P.y - 2 / lq, P.z); m.rotation.z = s * 0.3; }
      legDisc(0xc9c9d0, OUT + s * 0.6, -4, 5, 2.2); }
    if (L.stripe || L.id === 'red' || L.id === 'white') legPanel('sp', L.b, -38, -1, OUT, L.id === 'red' ? 0.11 : 0.16, 0.6);   // a stripe down the outside
    switch (L.id) {   // what each pair is known by
      case 'cord': for (let k = 0; k < 14; k++) legPanel('cd' + k, shade(L.a, 0.8), -37, -2, (k / 14) * Math.PI * 2, 0.045, 0.45); break;   // corduroy: ribs all the way round
      case 'patched': legPanel('pa', s > 0 ? L.b : 0xe0ac2a, -27, -17, FRONT + s * 0.2, 0.38, 1); legPanel('pb', s > 0 ? 0x3a8a4a : L.b, -12, -5, OUT, 0.32, 1); legPanel('sm', shade(L.a, 0.72), -36, -1, OUT, 0.045, 0.3); break;   // patches sewn on, a different one on each leg
      case 'tartan': for (const y of [-33, -24, -15, -6]) { legPanel('th' + y, L.b, y, y + 3, 0, Math.PI, 0.3); legPanel('ty' + y, 0xe0ac2a, y + 5.6, y + 6.2, 0, Math.PI, 0.35); }
        for (let k = 0; k < 6; k++) legPanel('tv' + k, L.b, -38, -1, (k / 6) * Math.PI * 2, 0.06, 0.32); break;   // a check: dark bands round and down, a thin yellow line
      case 'denim': legPanel('sm', shade(L.a, 0.72), -36, -1, OUT, 0.045, 0.3); break;   // the outer seam
      case 'dust': legPanel('kp', shade(L.a, 0.78), -27.5, -16.5, FRONT, 0.42, 1); legPanel('kps', shade(L.a, 0.6), -19.8, -19, FRONT, 0.36, 1.3); break;   // a knee patch, stitched across
      case 'black': for (let k = 0; k < 5; k++) legDisc(0xc9c9d0, OUT, -5 - k * 7.4, 2.8, 0.9); break;   // studs down the seam
      case 'white': for (const d of [-0.42, 0.42]) legPanel('cr' + d, shade(L.a, 0.8), -36, -3, FRONT + d, 0.03, 0.25); break;   // pressed creases
      default: break;
    }
    // the boot (NOTES 486, boots.js): one mesh to a pair, the left one mirrored. Its shaft is wide enough at every height to take the trouser leg inside
    const legLen = 41 * lq * LEG, needR = (yf) => (yf <= 0 ? 0 : legR(tS(Math.min(2, -41 + yf / (lq * LEG)))) * LEGW / (FW * 1.06) + 1.5), shaftR = (yf) => Math.max(11.4, needR(yf));
    const tallH = Math.min(23, 0.6 * legLen), spurH = Math.min(18, 0.52 * legLen);   // tall boots come to just below the knee, whatever the leg
    for (const q of bootGeo(BT, [lq, LEGW, FW, FM].map((v) => Math.round(v * 100)).join(':'), { R: shaftR, tallH, spurH, tone })) { const m = new THREE.Mesh(q.g, q.glow ? mat(q.c, q.glow) : matV(0xffffff)); m.scale.x = s; ft.add(m); }
    if (BT.ch) bootExtra({ ft, shaftR, tallH, s, BT, add, G, R }, BT.id);
    if (st === 'stripes' && O.id === 'convict' && s < 0) { add(ft, G.tor, 0x6a6a72, 27, 27, 24, 0, 11, -1).rotation.x = Math.PI / 2; for (let k = 0; k < 3; k++) add(ft, G.tor, 0x6a6a72, 7, 9, 5, s * (14 + k * 2.4), 7 - k * 6.4, -3).rotation.y = k % 2 ? 0 : Math.PI / 2; add(ft, G.ball, 0x3a3a40, 13, 13, 13, s * 24, -14.4, -4); }
  }
  // hips, and what the sliders put on them: all of it under the trousers (or the coat, when there are tails)
  const under = st === 'coat' ? O.a : shade(L.a, 0.85);
  if (rear > 0.02) for (const s of [-1, 1]) { const d = 16 + 9 * rear; add(body, G.ball, under, d, d, d, s * 9 * HPW, -3, -18 - 6.5 * rear + d / 2); }
  if (groin > 0.02) add(body, G.ball, st === 'coat' ? O.a : L.a, 13 + 7 * groin, 12 + 6 * groin, 10 + 8 * groin, 0, -5, 13.5 + 1.5 * groin);
  const beltR = (k, c, y0, y1, lift, bulge = 0.7) => wrapSurf(body, 'blt' + [k, c, y0, y1, lift].join(':'), [y0, y0 + 0.02, ...rowsOf(y0 + 0.5, y1 - 0.5, 1.4), y1 - 0.02, y1], 72, (ph, y) => torsoAt(ph, y, y <= y0 + 0.01 || y >= y1 - 0.01 ? -0.6 : lift + bulge * Math.sin((Math.PI * (y - y0)) / (y1 - y0)))[0].toArray(), typeof c === 'function' ? c : () => c);   // a band round the body, rounded over its thickness
  wrapSurf(body, 'seat' + L.a, rowsOf(-13, 7, 1.4), 72, (ph, y) => { const k = y < -5 ? Math.sqrt(Math.max(0, 1 - ((-5 - y) / 8.2) ** 2)) : 1, [P] = torsoAt(ph, Math.max(-5, y), 0.3); return [P.x * k, y, P.z * k]; }, () => shade(L.a, 0.88));             // the seat of the trousers
  const wg = grp(body, 0, 0, 0); wg.scale.x = Math.max(1, HPW) * 1.04;            // what hangs at the waist sits out as far as the hips do
  const BY = 5.6, zB = tFront(0, BY) + 1.9;
  beltR('b', O.c, 1.6, 9.6, 1.5);                                 // belt
  for (const y of [2.7, 8.1]) beltR('s' + y, shade(O.c, 0.72), y, y + 0.7, 2.2, 0.1);   // its stitching
  if (WS.id !== 'sash' && WS.id !== 'champ') { const g = grp(body, 0, BY, zB); for (const [w, h, x, y] of [[13, 2.8, 0, 4.2], [13, 2.8, 0, -4.2], [2.8, 11, -5.1, 0], [2.8, 11, 5.1, 0]]) rbox(g, 0xffcd5a, w, h, 3.2, x, y, 0.4, 1.2); rbox(g, 0xe0ac2a, 7.6, 1.8, 2.2, 1.2, 0, 1.4, 0.8); }   // buckle: a frame and its tongue
  for (const ph of [-2.5, -1.75, -0.62, 0.62, 1.75, 2.5]) { const [P, nn] = torsoAt(ph, BY, 2.3), g = grp(body, P.x, P.y, P.z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nn); rbox(g, shade(O.c, 0.78), 2.8, 10.4, 1.8, 0, 0, 0, 0.8); }          // belt loops
  if (st !== 'coat') { for (const s of [-1, 1]) panel0(body, 'bkp' + s, shade(L.a, 0.72), -8.6, 0.4, s * 7, s * 16, true); panel0(body, 'fly', shade(L.a, 0.7), -9, 1, 0.4, 1.9, false); }
  // a stitched leather holster at the hip, a revolver's grip standing out of it
  const holst = (s) => { const h = grp(wg, s * 30, -4, 3); h.rotation.z = s * 0.1; h.rotation.x = 0.06;
    sweepAB(h, 'hol' + WS.a, [[0, 9, 0], [0, -2, 0.8], [0, -16, 1.8]], (t) => [cprof([[0, 5], [0.6, 4.6], [1, 3.2]], t), cprof([[0, 7.6], [0.5, 6.6], [1, 4]], t)], (t) => (t < 0.12 ? shade(WS.a, 0.72) : WS.a), -1e9, 0.8);
    rbox(h, shade(WS.a, 0.72), 2, 15, 6, s * 4.6, 0, 0.6, 0.8); add(h, G.ball, 0xc9a43a, 2.6, 2.6, 2.6, s * 5.4, 4, 0.6);
    const p = grp(h, 0, 11, -1); p.rotation.x = -0.45; rbox(p, 0x7a4a2a, 4.6, 12, 5.6, 0, 4.4, -1.6, 2); rbox(p, WS.b, 5, 5, 8, 0, -0.6, 1, 1.4); add(p, G.box, shade(WS.b, 0.8), 2, 4, 2.6, 0, 3.4, 4.4); };
  switch (WS.id) {
    case 'canteen': { const g = grp(wg, -31, -5, 6); g.rotation.y = -1.25; add(g, G.cyl, WS.a, 18, 6, 18, 0, 0, 0).rotation.x = Math.PI / 2; add(g, G.cyl, shade(WS.a, 0.75), 18.6, 1.6, 18.6, 0, 0, 0).rotation.x = Math.PI / 2;   // a round flat canteen in cloth, its cap and a strap to the belt
      add(g, G.cyl, WS.b, 4, 4, 4, 0, 10.4, 0); add(g, G.cyl, WS.b, 5, 1.4, 5, 0, 12.6, 0); add(wg, G.box, WS.a, 3, 12, 2, -29, 4, 9); break; }
    case 'keys': { const g = grp(wg, 28, -2, 12); add(g, G.tor, WS.b, 9, 9, 6, 0, 0, 0);   // a ring of big iron keys at the hip
      for (let k = 0; k < 4; k++) { const kg = grp(g, 0, -3.6, 0); kg.rotation.y = k * 0.6 - 0.9; kg.rotation.z = (k - 1.5) * 0.2; add(kg, G.box, WS.b, 1.6, 12, 1.2, 0, -7, 2); add(kg, G.tor, WS.b, 4.6, 4.6, 5, 0, -0.6, 2); add(kg, G.box, WS.b, 3.4, 2.2, 1.2, 1.4, -11.4, 2); } break; }
    case 'herbs': add(wg, G.ball, WS.a, 15, 16, 11, -21, -7, 19); add(wg, G.cyl, shade(WS.a, 0.78), 7, 4, 6, -21, 1.4, 19);   // a leather pouch, its drawstring, herbs poking out of the top
      for (let k = 0; k < 4; k++) { const m = add(wg, G.cone, WS.b, 3, 9, 1.4, -23 + k * 1.6, 6.6, 19 + (k % 2) * 1.6); m.rotation.z = (k - 1.5) * 0.25; } break;
    case 'holster': holst(1); break;
    case 'twin': holst(-1); holst(1); break;
    case 'ammo': beltR('am', WS.a, 0.6, 10.6, 2.1); for (let i = 0; i < 26; i++) { const ph = (i / 26) * Math.PI * 2; if (Math.cos(ph) > 0.955) continue; const [P] = torsoAt(ph, 5.6, 4); add(body, G.cyl, WS.b, 3.6, 8.4, 3.6, P.x, P.y, P.z); add(body, G.cone, 0xb87048, 3.4, 3, 3.4, P.x, P.y + 5.6, P.z); } break;
    case 'sash': beltR('sh', (ph, y) => shade(WS.a, 0.9 + 0.1 * Math.cos(y * 2.4 + 1.4 * Math.sin(ph))), -1, 13, 2.4, 1.2); { const g = grp(body, -19, 4, tFront(-19, 4) + 4.4); g.rotation.y = -0.5; add(g, G.ball, shade(WS.a, 0.92), 11, 11, 8, 0, 1, 0);   // a silk sash wound round, knotted at the hip, two tails with gold fringe
      for (const k of [-1, 1]) { sweepAB(g, 'sht' + k + WS.a + WS.b, [[k * 1.4, 0, 0], [k * 3.4, -12, 1.4], [k * 4, -26 - k * 3, 0.6]], (t) => [3 + 3.4 * t, 1.5], (t) => (t > 0.86 ? WS.b : t > 0.74 && t < 0.8 ? WS.b : WS.a), -1e9, 0.2); } } break;
    case 'tool': for (const s of [-1, 1]) { const g = grp(wg, s * 23, -3, 14); g.rotation.y = s * 0.9; rbox(g, WS.a, 15, 15, 8, 0, 0, 0, 2.4); rbox(g, shade(WS.a, 0.78), 15.6, 5, 8.8, 0, 6, 0.2, 1.8); add(g, G.ball, 0xc9a43a, 2.6, 2.6, 1.6, 0, 4.6, 4.8);   // two leather pouches, tools standing in them
        if (s > 0) { const h = grp(g, 2, 9, -1); h.rotation.z = -0.16; add(h, G.cyl, 0x9a6a3c, 3, 15, 3, 0, 4, 0); rbox(h, WS.b, 12, 5, 4.6, 0, 12.6, 0, 1.2); } else for (const [x, c] of [[-3.4, 0xc8211b], [1, 0xe0ac2a], [5, 0x2f6a8a]]) { add(g, G.cyl, c, 3.2, 8, 3.2, x, 12, -1); add(g, G.ball, c, 3.4, 3, 3.4, x, 16, -1); } } break;
    case 'rope': { const t = add(wg, G.tor, WS.a, 30, 30, 30, 31, -5, 2); t.rotation.y = Math.PI / 2; add(wg, G.tor, WS.b, 24, 24, 34, 31, -5, 2).rotation.y = Math.PI / 2; break; }
    case 'chips': { const g = grp(wg, -22, -3, 17); g.rotation.y = -0.7; sweepAB(g, 'cpo' + WS.a, [[0, 7, 0], [0, 3.4, 0], [0, -4, 0.4], [0, -11, 0]], (t) => [cprof([[0, 7.4], [0.2, 4], [0.6, 10], [1, 6]], t), cprof([[0, 6], [0.2, 3.6], [0.6, 8], [1, 5]], t)], () => WS.a, -1e9, 1.2);   // a fat drawstring purse, coins spilling over its mouth
      add(g, G.tor, WS.b, 9, 8, 12, 0, 3.8, 0).rotation.x = Math.PI / 2; for (let k = 0; k < 5; k++) { const m = add(g, G.cyl, 0xffcd5a, 5.4, 1.4, 5.4, Math.sin(k * 2.1) * 3.4, 7.6 + (k % 2), Math.cos(k * 2.1) * 2.6); m.rotation.set(0.5 * Math.cos(k * 2), 0, 0.6 * Math.sin(k * 3)); } break; }
    case 'champ': { beltR('ch', WS.a, -1.6, 13, 2.2); const plate = (x, d) => { const p0 = torsoPh(x, 5.6), [P, nn] = torsoAt(p0, 5.6, 3.4), g = grp(body, P.x, P.y, P.z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nn); add(g, G.cyl, WS.b, d, 2.6, d, 0, 0, 0).rotation.x = Math.PI / 2; add(g, G.tor, shade(WS.b, 0.8), d * 0.94, d * 0.94, 14, 0, 0, 1.4); return g; };   // a wrestler's belt: a great gold plate with a star, two smaller ones
      const g = plate(0, 24); for (let k = 0; k < 5; k++) add(g, G.cone, 0xfff4d8, 5, 8, 2, Math.sin(k * 1.2566) * 4.6, Math.cos(k * 1.2566) * 4.6, 2).rotation.z = -k * 1.2566; add(g, G.ball, 0xc8211b, 5, 5, 3, 0, 0, 2.6); for (const x of [-19, 19]) add(plate(x, 12), G.ball, 0x2a6ad0, 4, 4, 2.6, 0, 0, 1.6); break; }
    case 'quickdraw': {   // a gunbelt slung low across the hips, cartridges in its loops, the holster tied down on the right thigh with a revolver in it
      const g = grp(wg, 0, -4, 0); g.rotation.z = -0.14;
      clothRing(g, 'qdb' + WS.a, [[31, -3.4], [32.2, -3], [32.2, 3], [31, 3.4], [30.4, 0]], true, () => WS.a);
      for (let k = 0; k < 11; k++) { const a = -1.3 + k * 0.26, m = add(g, G.cyl, 0xc9a43a, 2.6, 5, 2.6, Math.sin(a) * 32.8, 0.4, Math.cos(a) * 32.8 * 0.92); }   // cartridges
      rbox(g, 0xc9a43a, 8, 7, 2, -6, 0, 30.4, 1);
      const h = grp(wg, 29, -22, 4); h.rotation.z = 0.14;
      sweepAB(h, 'qdh' + WS.a, [[0, 10, 0], [0, -2, 0.6], [0, -16, 1.2]], (t) => [cprof([[0, 5.4], [0.6, 4.8], [1, 3]], t), cprof([[0, 3.8], [1, 2.6]], t)], () => WS.a, -1e9, 0.6);   // the holster
      { const p = grp(h, 0, 12, 0.6); p.rotation.z = -0.4; rbox(p, 0x6a4026, 3.6, 9, 4, 0, 3.6, 0, 1.2); add(p, G.cyl, WS.b, 6, 4.6, 6, 0, -1, 0).rotation.z = Math.PI / 2; add(p, G.box, WS.b, 2.2, 3.4, 2.6, 2, -2.6, 0); }   // the revolver's grip and cylinder
      clothRing(h, 'qdt' + WS.a, [[6.6, -10.6], [7, -10], [7, -8.4], [6.6, -7.8]], true, () => shade(WS.a, 0.7));   // the tie round the thigh
      break; }
    case 'skulls': for (const s of [-1, 1]) { const g = grp(wg, s * 20, -9, 17); g.rotation.y = s * 0.5; add(g, G.cyl, WS.a, 1.6, 12, 1.6, 0, 9, 0); add(g, G.ball, WS.b, 12.6, 11.4, 12, 0, 0.6, 0); rbox(g, WS.b, 7.4, 5, 6, 0, -5, 2.4, 1.8);   // little skulls: a round crown, a jaw, hollow eyes and a gap for the nose
        for (const k of [-1, 1]) add(g, G.ball, 0x140d12, 4, 4.4, 2.4, k * 2.7, 0, 5.2); add(g, G.cone, 0x140d12, 1.8, 2.4, 1.4, 0, -2.8, 5.8); for (const k of [-1.6, 0, 1.6]) add(g, G.box, 0x3a2a22, 0.5, 2.6, 0.8, k, -5.4, 5.3); } break;
    default: { const f = PW[WS.id] || MW[WS.id] || CW[WS.id] || LW[WS.id]; if (f) f({ wg, WS, body, beltR, add, G, shade, rbox, R, key: [WS.a, WS.b].join(':') }); break; }
  }

  // ---- the torso and what is worn on it. One smooth torso in the outfit's colour (or in the shirt under a coat or vest);
  // everything worn over it (a coat, a vest, a bib, braces, lapels, ribs) is a panel cut to the torso's own shape, so it
  // lies on it and its edges are clean. Stripes and seams are painted on with a doubled row at each edge.
  const OKY = [O.id, O.a, O.b, O.c].join(':');
  const BCK = Math.PI;
  // a panel on the front (or back) of the torso between heights y0 and y1, xr(y) -> [x0, x1] across it, th thick
  const panel = (key, c, y0, y1, xr, th = 1, back = false, lift = 0.15) => shell(body, c, 'pn' + OKY + key + '/' + lift, 20, 24, (u, v) => {   // lift: how far off the torso it starts (on top of a coat, the coat's thickness)
    const y = y1 + (y0 - y1) * v, [x0, x1] = xr(y), x = x0 + ((u + 1) / 2) * (x1 - x0), p0 = torsoPh(x, y), [P, nn] = torsoAt(back ? BCK - p0 : p0, y, lift), e = Math.min(x - x0, x1 - x, y1 - y, y - y0);
    return [P.x, P.y, P.z, nn.x, nn.y, nn.z, th * Math.sqrt(Math.max(0, Math.min(1, e / 0.7))), 1];
  });
  // a strip of cloth laid along a path across the front: path(t) -> [x, y] for t 0..1, w wide
  const strip = (key, c, path, w, th = 1, back = false, lift = 0.15) => shell(body, c, 'st' + OKY + key + '/' + lift, 30, 6, (u, v) => {
    const t = (u + 1) / 2, [x, y0] = path(t), [x2, y2] = path(Math.min(1, t + 0.01)), [x1, y1] = path(Math.max(0, t - 0.01)), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const off = (v - 0.5) * w, xx = x - (dy / L) * off, yy = y0 + (dx / L) * off, p0 = torsoPh(xx, yy), [P, nn] = torsoAt(back ? BCK - p0 : p0, yy, lift), e = Math.min(w / 2 - Math.abs(off), t * 40, (1 - t) * 40);
    return [P.x, P.y, P.z, nn.x, nn.y, nn.z, th * Math.sqrt(Math.max(0, Math.min(1, e / 0.6))), 1];
  });
  // a garment wrapped round the torso from one side of a front opening, round the back, to the other: xo(y) is how far the
  // opening reaches either side of the middle at each height. colFn(ph, y) can colour it (trim); th is how thick it stands.
  const wrapPanel = (key, c, y0, y1, xo, th = 1.4, colFn = null) => shell(body, colFn ? null : c, 'wp' + OKY + key, 72, 32, (u, v) => {
    const y = y1 + (y0 - y1) * v, p0 = torsoPh(Math.max(0.3, xo(y)), y), ph = p0 + ((u + 1) / 2) * (2 * Math.PI - 2 * p0), [P, nn] = torsoAt(ph, y, 0.15), a = cprof(TA, y);
    const e = Math.min((ph - p0) * a * 0.75, (2 * Math.PI - p0 - ph) * a * 0.75, y1 - y, y - y0);
    return [P.x, P.y, P.z, nn.x, nn.y, nn.z, th * Math.sqrt(Math.max(0, Math.min(1, e / 0.8))), colFn ? colFn(ph, y) : 1];
  });
  // something small pinned flat on the torso at (x, y), standing `out` off it: buttons, badges, buckles
  const pin = (m, x, y, out = 0.6, back = false) => { const p0 = torsoPh(x, y), [P, nn] = torsoAt(back ? BCK - p0 : p0, y, out); m.position.copy(P); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nn); return m; };
  const disc = (c, x, y, d = 3.6, out = 0.7, back = false) => { const g = new THREE.Group(), m = add(g, G.cyl, c, d, 1.2, d); m.rotation.x = Math.PI / 2; body.add(g); return pin(g, x, y, out, back); };   // a flat disc facing out
  const torso = (top, colAt, edges = []) => wrapSurf(body, 'torso' + OKY + top + edges.join(','), rowsOf(0, top, 1.6, edges), 96, (ph, y) => torsoAt(ph, y)[0].toArray(), colAt);
  const opening = (yv, x0, x1) => (y) => (y > yv ? x0 + ((y - yv) / (61 - yv)) * (x1 - x0) : 0.4);   // a V from yv up to the neck
  const lapels = (c, yv, xo, w0) => { for (const sg of [-1, 1]) panel('lap' + sg + c, c, yv, 59, (y) => { const a = xo(y), w = w0 * Math.min(1, (y - yv) / 12); return sg > 0 ? [a, a + w + 0.01] : [-(a + w + 0.01), -a]; }, 1.3, false, 1.5); };   // laid back on the coat
  const pocket = (x, y, c = shade(O.a, 0.84)) => { panel('pk' + x + '/' + y, c, y - 5, y + 5, () => [x - 5.5, x + 5.5], 0.8); panel('pf' + x + '/' + y, shade(O.a, 0.72), y + 3, y + 6.2, () => [x - 5.9, x + 5.9], 1.5); disc(O.c, x, y + 4.4, 2.6, 1.7); };
  const chainAt = (x, y) => { const g = new THREE.Group(); body.add(g); pin(g, x, y, 2.4); for (let k = 0; k <= 10; k++) { const a = Math.PI * (k / 10); add(g, G.ball, 0xc9a43a, 2, 2, 2, -8 * Math.cos(a), 2 - 6.4 * Math.sin(a), 0); } add(g, G.cyl, 0xffd86a, 6.4, 1.8, 6.4, 8, 2, 0).rotation.x = Math.PI / 2; };   // a watch chain across the belly
  const bow = (c, k, y = 56.4) => { const g = new THREE.Group(); body.add(g); pin(g, 0, y, 3); for (const sg of [-1, 1]) sweepAB(g, 'bow' + sg + c, [[sg * 1, 0, 0], [sg * 5, 0.4, 1], [sg * 11, 0.6, 0]], (t) => [1.8 + 3.8 * t, 1.6 + 1.2 * Math.sin(t * 3)], (t) => shade(c, 0.8 + 0.2 * t), -1e9, 0.4); add(g, G.ball, k, 5.4, 6, 5, 0, 0.2, 1.2); };   // a bow tie, tied and full
  const collar = (c) => { for (const sg of [-1, 1]) { panel('clr' + sg + c, c, 50.6, 61.4, (y) => { const t = (61.4 - y) / 10.8, a = 0.6 + 6.6 * t, b = 12.4 - 4.6 * t * t; return sg > 0 ? [a, Math.max(a + 0.4, b)] : [-Math.max(a + 0.4, b), -a]; }, 1.7, false, 1.1); } };   // two turned-down points
  const placket = (c, y0 = 10, y1 = 60, bc = O.c) => { panel('plk', c, y0, y1, () => [-2.2, 2.2], 0.7); for (const y of [22, 34, 46]) disc(bc, 0, y, 3.4, 1.4); };
  const GOLDM = 0xc9a43a;
  if (st === 'poncho') {
    torso(30, () => O.a);   // all that shows of it is below the poncho's hem
    // the poncho: hangs from the neck over the shoulders to a hem, falling into soft folds that deepen toward the hem
    const pt = (ph, y) => { const t = Math.max(0, Math.min(1, (62 - y) / 45)), k = 1 + 0.045 * Math.pow(t, 1.3) * Math.cos(9 * ph + 0.4), a = (15 + 33 * Math.pow(t, 0.85)) * k, b = (14.5 + 21 * Math.pow(t, 0.85)) * k, sn = Math.sin(ph), c = Math.cos(ph);
      return [a * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 2.2), y - (t > 0.98 ? 1.2 * Math.sin(9 * ph) : 0), b * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.2)]; };
    const band = (y) => (y > 23 && y < 29 ? O.b : y > 37.5 && y < 42.5 ? shade(O.b, 0.8) : O.a);
    wrapSurf(body, 'poncho' + OKY, rowsOf(17, 62, 1.5, [23, 29, 37.5, 42.5]), 108, pt, (ph, y, y0) => band(y0));
    const on = (ph, y, out) => { const p = new THREE.Vector3(...pt(ph, y)), q = new THREE.Vector3(...pt(ph + 0.01, y)), r = new THREE.Vector3(...pt(ph, y + 0.5)), n = new THREE.Vector3().subVectors(q, p).cross(new THREE.Vector3().subVectors(r, p)).normalize(); if (n.dot(new THREE.Vector3(p.x, 0, p.z)) < 0) n.negate(); return [p.addScaledVector(n, out), n]; };
    for (let i = 0; i < 12; i++) { const [P, n] = on(((i + 0.5) / 12) * Math.PI * 2, 33, 0.4), g = grp(body, P.x, P.y, P.z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); add(g, G.box, O.c, 4.4, 4.4, 1, 0, 0, 0).rotation.z = Math.PI / 4; }   // a row of diamonds woven in
    for (let i = 0; i < 30; i++) { const ph = (i / 30) * Math.PI * 2, [P] = on(ph, 17.4, -0.6); add(body, taper(0.5, 0.32), i % 2 ? O.b : shade(O.b, 0.8), 2.4, 7.4, 2.4, P.x, P.y - 1.2 * Math.sin(9 * ph) - 3.4, P.z); }   // the fringe
    { const m = add(body, G.tor, O.b, 35, 32, 22, 0, 61.6, 0); m.rotation.x = Math.PI / 2; }   // trim round the neck
  } else if (st === 'tabard') {   // (NOTES 310) a knight's tabard over mail: rings of mail on the body and arms, the tabard front and back with a trim and a toadstool crest
    const E = []; for (let y = 10; y < 62; y += 2.6) E.push(y, y + 1.3);
    torso(63, (ph, y, y0) => (E.some((e, k) => k % 2 === 0 && y0 > e && y0 < E[k + 1]) ? shade(O.a, 0.74) : O.a), E);
    for (const bk of [false, true]) { panel('tbt' + bk, O.c, 9.6, 60, (y) => { const w = y > 50 ? 15 - (y - 50) * 0.7 : 15; return [-w, w]; }, 1.4, bk, 0.6); panel('tb' + bk, O.b, 10.8, 59, (y) => { const w = y > 50 ? 13.4 - (y - 50) * 0.7 : 13.4; return [-w, w]; }, 1.4, bk, 2); }
    for (const bk of [false, true]) { const g = new THREE.Group(); body.add(g); pin(g, 0, bk ? 38 : FEM ? 40 : 32, FEM && !bk ? 7 : 3.6, bk);   // the crest: a toadstool
      add(g, G.dome, O.c, 22, 13, 2.4, 0, 1, 0); add(g, G.box, 0xf2e8d5, 7, 11, 1.4, 0, -4.4, 0); for (const [x, y] of [[-5.6, 4.6], [4.8, 6], [0, 9], [6.6, 2]]) add(g, G.cyl, 0xf2e8d5, 3.2, 1, 3.2, x, y, 1.2).rotation.x = Math.PI / 2; }
  } else if (st === 'patchwork') {   // (NOTES 310) a coat sewn from patches of different cloth, big mismatched buttons down the front, stitches across the seams
    const P = [O.a, O.b, O.c, shade(O.a, 0.78), mix(O.b, O.c, 0.5), shade(O.b, 0.8)], RW = [10, 19, 28, 37, 46, 55];
    const cell = (ph, y) => { const r = RW.filter((q) => y > q).length, cI = Math.floor(((ph / (Math.PI * 2)) * 7 + r * 0.5 + 7) % 7); return P[(r * 5 + cI * 3 + ((r * cI) % 4)) % P.length]; };
    torso(63, (ph, y, y0) => cell(ph, y0), RW);
    collar(shade(O.a, 0.7));
    [[0xc8211b, 50], [0xe0ac2a, 40], [0x2f6a8a, 30], [0xf2e8d5, 20]].forEach(([c, y], k) => disc(c, k % 2 ? 1.2 : -1.2, y, 5, 1.2));
    for (const bk of [false, true]) for (const y of [19, 37]) for (let k = 0; k < 7; k++) { const x = -16 + k * 5.3; strip('pst' + bk + y + k, 0xece6d6, (t) => [x - 1.2 + 2.4 * t, y - 1.6 + 3.2 * t], 0.8, 1.2, bk); }   // stitches over two seams
  } else if (st === 'bandolier') {   // (NOTES 310) a work shirt with two cartridge belts crossed over the chest and back
    torso(63, (ph, y, y0) => (y0 > 50.9 && y0 < 52.3 ? shade(O.a, 0.86) : O.a), [50.9, 52.3]);
    placket(shade(O.a, 0.88)); collar(mix(O.a, 0xffffff, 0.14));
    for (const sg of [-1, 1]) for (const bk of [false, true]) {
      const p = (t) => [sg * (-17 + 33 * t), 60 - 48 * t];
      strip('bdl' + sg + bk, O.b, p, 5.6, 1.6, bk, sg > 0 ? 0.3 : 2);   // the second belt lies over the first
      const ang = Math.atan2(-48, sg * 33);
      for (let k = 0; k < 11; k++) { const t = 0.06 + k * 0.088, [x, y] = p(t); if (Math.abs(x) < 4.2 && sg < 0) continue; const g = new THREE.Group(); body.add(g); pin(g, x, y, (sg > 0 ? 0.3 : 2) + 1.8, bk); g.rotateZ(bk ? -ang : ang); add(g, G.cyl, O.c, 2.4, 6.4, 2.4, 0, 0, 0); add(g, G.cone, shade(O.c, 0.8), 2.4, 1.8, 2.4, 0, 4.1, 0); }
    }
  } else if (st === 'brigandine') {   // (NOTES 310) a brigandine: cloth over rows of steel plates, rows of brass rivets, a stiff leather collar
    torso(63, (ph, y, y0) => O.a);
    for (const bk of [false, true]) for (let i = 0; i < 5; i++) { const y0 = 12 + i * 9.4, w = 20.5 - (i > 3 ? 2 : 0);
      panel('bgp' + bk + i, shade(O.a, 1.12), y0, y0 + 8, () => [-w, w], 1.8, bk); for (const x of [-15, -5, 5, 15]) disc(O.b, x, y0 + 5.6, 2.4, 2.1, bk); }
    panel('bgz', shade(O.a, 0.7), 10.5, 59, () => [-1.4, 1.4], 2.2);
    { const m = add(body, G.tor, O.c, 34, 34, 18, 0, 62, 0); m.rotation.x = Math.PI / 2; }   // the collar
  } else if (st === 'knit') {   // (NOTES 309) a chunky knit jumper: a roll neck, a patterned band across the chest, two cables down the front and a ribbed hem
    const E = [12.4, 14.2, 41, 42.4, 43.6, 49.4, 50.6, 52];
    torso(63, (ph, y, y0) => (y0 < 12.4 || (y0 > 14.2 && y0 < 15) ? shade(O.a, 0.84) : y0 > 43.6 && y0 < 49.4 ? O.b : (y0 > 41 && y0 < 42.4) || (y0 > 50.6 && y0 < 52) ? O.c : O.a), E);
    for (let i = 0; i < 8; i++) { const ph = (i / 8) * Math.PI * 2, g = new THREE.Group(), [P, nn] = torsoAt(ph, 46.5, 0.5); g.position.copy(P); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nn); add(g, G.box, O.a, 3.4, 3.4, 1, 0, 0, 0).rotation.z = Math.PI / 4; body.add(g); }   // diamonds knitted into the band
    for (const x of [-9, 9]) for (const bk of [false, true]) { panel('cb' + x + bk, shade(O.a, 0.86), 15.5, 40, () => [x - 2.6, x + 2.6], 0.9, bk); for (let k = 0; k < 6; k++) { const y = 17 + k * 4; strip('cw' + x + bk + k, shade(O.a, 1.08), (t) => [x - 2.2 + 4.4 * t, y + 2.6 * t], 1.5, 1.4, bk); } }   // cables
    { const m = add(body, G.tor, shade(O.a, 0.92), 35, 35, 26, 0, 61.8, 0); m.rotation.x = Math.PI / 2; }   // the roll neck
  } else if (st === 'shirt' || st === 'badge' || st === 'plaid') {
    const bands = st === 'plaid' ? [18, 22, 32, 36, 46, 50] : [50.9, 52.3];
    torso(63, (ph, y, y0) => (st === 'plaid' ? ((y0 > 18 && y0 < 22) || (y0 > 32 && y0 < 36) || (y0 > 46 && y0 < 50) ? O.b : O.a) : y0 > 50.9 && y0 < 52.3 ? shade(O.a, 0.86) : O.a), bands);
    placket(O.b); collar(st === 'plaid' ? shade(O.a, 0.85) : mix(O.a, 0xffffff, 0.16));
    if (st === 'plaid') { for (const sg of [-1, 1]) for (const bk of [false, true]) { panel('pl' + sg + bk, O.b, 8, 58, () => (sg > 0 ? [14, 18] : [-18, -14]), 0.4, bk); panel('br' + sg + bk, O.c, 9, 61, () => (sg > 0 ? [6.4, 11.6] : [-11.6, -6.4]), 1.3, bk); } for (const sg of [-1, 1]) disc(GOLDM, sg * 9, 14, 3.4, 1.8); }   // check lines, and braces over it
    if (st === 'shirt') pocket(13, 43);
    if (st === 'badge') { pocket(8.6, 42); wrapPanel('wc', O.c, 10.6, 59, () => 14, 1.6);   // a leather waistcoat open over the shirt, a star on it
      const g = disc(0xffcd5a, -19, 46, 3, 2); for (let k = 0; k < 5; k++) add(g, G.cone, 0xffcd5a, 4.4, 6, 2.2, Math.sin(k * 1.2566) * 6, Math.cos(k * 1.2566) * 6, 0.6).rotation.z = -k * 1.2566; }
  } else if (st === 'overalls') {
    torso(63, () => O.a);
    panel('bib', O.b, 14, 41, () => [-15, 15], 1.3); for (const sg of [-1, 1]) { panel('sf' + sg, O.b, 39, 61, () => (sg > 0 ? [8.6, 15.4] : [-15.4, -8.6]), 1.3); panel('sb' + sg, O.b, 14, 61, () => (sg > 0 ? [8.6, 15.4] : [-15.4, -8.6]), 1.3, true); disc(GOLDM, sg * 12, 39, 3.6, 2.2); }
    panel('bp', shade(O.b, 0.84), 25.5, 34.5, () => [-7, 7], 2.2); panel('bpf', shade(O.b, 0.7), 33.4, 36, () => [-7.3, 7.3], 2.8);   // the bib pocket
    rbox(body, 0xc8211b, 8, 13, 3, 13, -7, -21.6, 1.2).rotation.z = 0.2; rbox(body, 0x9aa0aa, 3, 15, 2, -14, -3, -22.6, 0.8); rbox(body, 0x9aa0aa, 7, 4, 2, -14, 5, -23.6, 0.8);   // a rag and a wrench in the back pockets
  } else if (st === 'coat' || st === 'suit') {
    const xo = opening(30, 1.6, 10.5), trim = O.id === 'showman' || O.id === 'gilded';
    torso(63, (ph, y) => (Math.abs(Math.sin(ph)) < 0.5 && Math.cos(ph) > 0 ? O.c : O.a));   // the shirt shows in the opening
    panel('tie', O.b, 27, 57, (y) => { const w = y > 54 ? 2.4 : 1.4 + 1.6 * ((54 - y) / 27); return [-w, w]; }, 0.9);
    wrapPanel('coat', O.a, 10.6, 61, xo, 1.4);   // down to the belt (the tails hang from under it)
    lapels(O.id === 'gilded' ? O.b : shade(O.a, 0.8), 30, xo, 9);
    for (const sg of [-1, 1]) { for (const y of [24, 16]) disc(O.id === 'undertaker' ? 0x9aa0aa : st === 'suit' ? shade(O.a, 0.6) : O.b, sg * (st === 'suit' ? 3.4 : 10.5), y, 3.6, 2); panel('flap' + sg, shade(O.a, 0.74), 19, 21.6, () => (sg > 0 ? [12, 24] : [-24, -12]), 1, false, 1.5); }
    if (st === 'coat') { for (const sg of [-1, 1]) { const m = rbox(body, shade(O.a, 0.86), 4.4, 10, 17, sg * 14, 62, -3, 2); m.rotation.z = -sg * 0.24; }   // the collar turned up
      // the tails: from the waist to below the hips, flaring and falling into folds, split up the back
      const tail = (p0, p1, sk) => shell(body, null, 'tl' + OKY + sk, 40, 26, (u, v) => {
        const y = 9 - v * 31, t = v, ph = p0 + ((u + 1) / 2) * (p1 - p0), k = 1 + 0.035 * t * Math.cos(7 * ph), a = (30.2 + 6.4 * t) * k, b = (23.8 + 6 * t) * k, sn = Math.sin(ph), c = Math.cos(ph);
        const x = a * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 2.3), z = b * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.3), n = new THREE.Vector3(x / (a * a), 0.12, z / (b * b)).normalize(), hy = y - (v > 0.97 ? 1.2 * Math.sin(7 * ph) : 0);
        const e = Math.min((ph - p0) * a * 0.8, (p1 - ph) * a * 0.8, (1 - v) * 31, v * 31 + 2);
        return [x, hy, z, n.x, n.y, n.z, 1.4 * Math.sqrt(Math.max(0, Math.min(1, e / 0.8))), trim && y < -16.2 && y > -19 ? O.b : O.a];
      });
      tail(0.42, Math.PI - 0.05, 'r'); tail(Math.PI + 0.05, 2 * Math.PI - 0.42, 'l'); }
    if (O.id === 'undertaker') { chainAt(9.5, 21); disc(O.c, 0, 57, 5, 1.4); }
    if (O.id === 'showman') for (let i = 0; i < 3; i++) { const y = 51 - i * 8.6, w = 15.5 - i * 2; panel('frog' + i, O.b, y - 1.3, y + 1.3, () => [-w, w], 1.1, false, 1.6); for (const sg of [-1, 1]) disc(O.b, sg * w, y, 4.4, 2.6); }   // frogging across the chest
    if (O.id === 'gilded') disc(O.b, -17, 38, 7, 2.4);
    if (st === 'suit') { for (const x of [-21, -13, 13, 21]) for (const bk of [false, true]) panel('ps' + x + bk, O.b, 11.2, bk ? 58 : 55, () => [x - 0.6, x + 0.6], 0.25, bk, 1.5);   // pinstripes
      panel('hk', O.c, 45.8, 50.2, () => [-18.7, -12.3], 1, false, 1.5);   // a handkerchief in the breast pocket
      if (O.id === 'highroller') { disc(0xc8211b, 14.5, 51, 6.4, 2.2); chainAt(10, 20); } }
  } else if (st === 'vest') {
    const xo = opening(24, 1, 13);
    torso(63, () => 0xece6d6);
    wrapPanel('vest', O.a, 10.6, 59, xo, 1.6);
    for (let i = 0; i < 3; i++) { const y = 40 - i * 9; disc(O.b, xo(y) + 2.2, y, 3.2, 2); }
    chainAt(12, 22);
    bow(O.b, shade(O.b, 0.75));   // a bow tie
  } else if (st === 'stripes') {
    const E = []; for (let i = 0; i < 5; i++) E.push(11.5 + i * 10, 16.5 + i * 10);
    torso(63, (ph, y, y0) => (E.some((e, k) => k % 2 === 0 && y0 > e && y0 < E[k + 1]) ? O.b : O.a), E);
    panel('num', 0xf2e8d5, 43.3, 50.7, () => [-20, -7], 0.7); for (const x of [-17, -15, -12.5, -10]) panel('d' + x, 0x140d12, 44.7, 49.3, () => [x - 0.6, x + 0.6], 1.1);
  } else if (st === 'hazmat') {
    torso(63, (ph, y, y0) => (y0 > 17 && y0 < 23 ? O.b : O.a), [17, 23]);
    panel('zip', O.b, 9, 60, () => [-3, 3], 0.8);
    { const g = disc(0x140d12, 14, 44, 16, 0.5); for (let k = 0; k < 3; k++) add(g, G.cyl, O.a, 5.6, 1.4, 5.6, Math.sin(k * 2.094) * 4.6, Math.cos(k * 2.094) * 4.6, 0.9).rotation.x = Math.PI / 2; }
    add(body, G.tor, shade(O.a, 0.84), 36, 36, 44, 0, 62.4, 0).rotation.x = Math.PI / 2;
    { const g = disc(0x140d12, 0, 38, 19, 0.5, true); for (let k = 0; k < 3; k++) add(g, G.cyl, O.a, 6.6, 1.4, 6.6, Math.sin(k * 2.094) * 5, Math.cos(k * 2.094) * 5, 0.9).rotation.x = Math.PI / 2; }
    panel('dos', 0x3a3a40, 22, 30, () => [-19, -7], 1); panel('dosw', 0x9fd6e0, 24, 28, () => [-17.5, -8.5], 1.6);   // a dosimeter on the chest
  } else if (st === 'bones') {
    torso(63, () => O.a);
    panel('st', O.b, 16, 56, () => [-2.4, 2.4], 1.4);   // breastbone and ribs, curving down round the chest
    for (let i = 0; i < 4; i++) { const Y = 50 - i * 9, W = 18 - i * 2; strip('rib' + i, O.b, (t) => { const x = -W + 2 * W * t; return [x, Y - 0.014 * x * x]; }, 4, 1.4); }
    for (let i = 0; i < 6; i++) panel('vt' + i, O.b, 10.6 + i * 8, 15.4 + i * 8, () => [-3.2, 3.2], 1.4, true);   // the spine down the back
    
  } else if (st === 'wanderer') {   // the drifter: a linen shirt with the sleeves rolled, a laced leather vest, a satchel strap, and a short hooded wool mantle
    const LEA = O.c, LEAd = shade(O.c, 0.72), WOOL = O.b;
    torso(63, (ph, y, y0) => (y0 > 50.9 && y0 < 52.3 ? shade(O.a, 0.88) : O.a), [50.9, 52.3]);
    collar(mix(O.a, 0xffffff, 0.12)); placket(shade(O.a, 0.92), 30, 60, 0x6a4a2a);
    // the vest: open down the front, its edges bound in darker leather, two pockets with flaps, lacing at the opening
    const xo = (y) => (y > 44 ? 6 + (y - 44) * 0.35 : 6);
    wrapPanel('wv', LEA, 10.6, 57, xo, 1.6, (ph, y) => { const a = torsoPh(Math.max(0.3, xo(y)), y); return ph - a < 0.16 || 2 * Math.PI - a - ph < 0.16 || y < 12.4 ? LEAd : LEA; });
    for (const sg of [-1, 1]) { panel('wpk' + sg, shade(LEA, 0.86), 16, 24, () => (sg > 0 ? [10, 19] : [-19, -10]), 2.0); panel('wpf' + sg, LEAd, 23, 26, () => (sg > 0 ? [9.6, 19.4] : [-19.4, -9.6]), 2.4); }
    for (const y of [18, 26, 34, 42]) for (const sg of [-1, 1]) disc(0x2a1a10, sg * (xo(y) + 1.6), y, 1.8, 2.2);
    for (let k = 0; k < 3; k++) strip('lace' + k, 0x2a1a10, (t) => [(-1 + 2 * t) * (xo(20 + k * 8) + 1.6), 20 + k * 8 + (t - 0.5) * 8 * (k % 2 ? 1 : -1)], 0.8, 0.5, false, 2.2);
    for (const bk of [false, true]) panel('wsd' + bk, shade(LEA, 0.9), 10.6, 52, () => [-1.2, 1.2], 0.6, true);   // the back seam
    // the satchel strap, right shoulder to left hip, front and back, with a buckle
    strip('sf', 0x4a3220, (t) => [11 - 30 * t, 60 - 46 * t], 4.2, 1.2, false, 2.4); strip('sb', 0x4a3220, (t) => [-11 + 30 * t, 60 - 46 * t], 4.2, 1.2, true, 2.4);
    { const g = disc(0xc9a43a, -1.5, 40.5, 4.2, 3.8); add(g, G.box, 0x4a3220, 2.6, 1.2, 1.6, 0, 0, 0.5); }
    // the mantle: a short circle of wool over the shoulders, its hem cut in soft points, a woven band above it, and the
    // hood fallen back behind the neck in bunched folds
    const cp = (ph, y) => { const t = Math.max(0, Math.min(1, (66 - y) / 24)), q = 1 - Math.pow(1 - Math.min(1, t * 1.9), 2.2), k = 1 + 0.07 * t * t * Math.cos(8 * ph + 0.5), a = (17 + 27 * q + 2 * t) * k, b = (15.5 + 16 * q + 1.5 * t) * k, sn = Math.sin(ph), c = Math.cos(ph);   // it rounds over the shoulders and falls
      return [a * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 2.1), y - (t > 0.96 ? 2.4 * Math.max(0, Math.cos(8 * ph)) : 0), b * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.1)]; };
    // anything worn at the neck would vanish under the mantle, so the mantle comes off for it
    if (NK.id === 'none' && !['long', 'mullet', 'curls', 'bun', 'shaggy', 'pony'].includes(HAIR.id)) {   // (NOTES 310) and for long hair, which lies where the hood would
    // (NOTES 138) the wool mantle is gone: wrapped round the shoulders it came through every beard and the sleeves.
    // What is left of it is the hood, fallen back behind the neck in bunched folds, clear of the beard and the arms.
    for (const [x, y, z, sx, sy, sz] of [[0, 63, -19, 24, 11, 11], [0, 57, -24, 18, 10, 7]]) add(body, G.ball, shade(WOOL, 0.95 - (66 - y) * 0.01), sx, sy, sz, x, y, z);
    { const m = add(body, G.tor, shade(WOOL, 0.86), 21, 19, 8, 0, 62, -19); m.rotation.x = Math.PI / 2 - 0.55; }   // the hood's rim
    }
  } else if (st === 'duster') {   // a long riding duster: open down the front over a shirt, a short cape across the shoulders, skirts to the boots
    const xo = opening(26, 2, 12);
    torso(63, (ph, y) => (Math.abs(Math.sin(ph)) < 0.5 && Math.cos(ph) > 0 ? O.c : O.a));
    wrapPanel('dus', O.a, 10.6, 61, xo, 1.5);
    lapels(shade(O.a, 0.82), 26, xo, 8);
    for (const sg of [-1, 1]) for (const y of [40, 30, 20]) disc(O.b, sg * (xo(y) + 2.6), y, 3, 1.9);
    // the cape: a short circle of the same cloth from the collar over the shoulders, hanging in a few soft folds
    const cp = (ph, y) => { const t = Math.max(0, Math.min(1, (64 - y) / 18)), k = 1 + 0.05 * t * Math.cos(7 * ph), a = (16 + 17 * Math.pow(t, 0.8)) * k, b = (15 + 11 * Math.pow(t, 0.8)) * k, sn = Math.sin(ph), c = Math.cos(ph);
      return [a * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 2.3), y - (t > 0.97 ? Math.sin(7 * ph) : 0), b * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.3)]; };
    wrapSurf(body, 'dcape' + OKY, rowsOf(46, 64, 1.5, [47.6]), 96, (ph, y) => { const P = cp(ph, y); if (Math.cos(ph) > 0.86) { P[2] -= 0; } return P; }, (ph, y, y0) => (y0 < 47.6 ? O.b : O.a));
    { for (const sg of [-1, 1]) rbox(body, shade(O.a, 0.86), 4.4, 10, 17, sg * 14, 63, -3, 2).rotation.z = -sg * 0.24; }   // the collar, up
    const skirt = (p0, p1, sk) => shell(body, null, 'dsk' + OKY + sk, 44, 40, (u, v) => {   // the skirts, split up the back, swinging out to the shin
      const y = 9 - v * 50, t = v, ph = p0 + ((u + 1) / 2) * (p1 - p0), k = 1 + 0.05 * t * Math.cos(6 * ph), a = (30.6 + 10 * t) * k, b = (24.2 + 9 * t) * k, sn = Math.sin(ph), c = Math.cos(ph);
      const x = a * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 2.3), z = b * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.3), n = new THREE.Vector3(x / (a * a), 0.14, z / (b * b)).normalize(), hy = y - (v > 0.97 ? 1.4 * Math.sin(6 * ph) : 0);
      const e = Math.min((ph - p0) * a * 0.8, (p1 - ph) * a * 0.8, (1 - v) * 50, v * 50 + 2);
      return [x, hy, z, n.x, n.y, n.z, 1.5 * Math.sqrt(Math.max(0, Math.min(1, e / 0.8))), v > 0.95 ? shade(O.a, 0.8) : O.a];
    });
    skirt(0.32, Math.PI - 0.06, 'r'); skirt(Math.PI + 0.06, 2 * Math.PI - 0.32, 'l');
  } else if (st === 'singlet') {   // a strongman's singlet: bold hoops, deep arm holes and a star on the chest; the arms are bare
    const E = [18, 23, 31, 36, 44, 49];
    torso(63, (ph, y, y0) => ((y0 > 18 && y0 < 23) || (y0 > 31 && y0 < 36) || (y0 > 44 && y0 < 49) ? O.b : O.a), E);
    for (const sg of [-1, 1]) for (const bk of [false, true]) panel('ss' + sg + bk, shade(O.a, 0.86), 49, 62.5, () => (sg > 0 ? [8, 14] : [-14, -8]), 1.1, bk);   // the straps
    { const g = disc(O.b, 0, 41, 2.6, 1.6); for (let k = 0; k < 5; k++) add(g, G.cone, O.b, 5.4, 8, 1.8, Math.sin(k * 1.2566) * 6.6, Math.cos(k * 1.2566) * 6.6, 0.4).rotation.z = -k * 1.2566; }
  } else if (st === 'apron') {   // a smith's leather apron over a work shirt: a bib on a neck strap, pockets with tools, a skirt to the knee
    torso(63, (ph, y, y0) => (y0 > 50.9 && y0 < 52.3 ? shade(O.c, 0.86) : O.c), [50.9, 52.3]);
    collar(mix(O.c, 0xffffff, 0.12)); placket(shade(O.c, 0.9), 10, 60, 0xd8d2c4);
    panel('apb', O.a, 9, 47, (y) => { const w = y > 40 ? 12 : 12 + (40 - y) * 0.2; return [-w, w]; }, 1.6, false, 0.9);   // the bib
    for (const sg of [-1, 1]) { strip('aps' + sg, shade(O.a, 0.8), (t) => [sg * (11 - 4 * t), 46.5 + t * 15], 3.2, 1.2, false, 1); strip('apt' + sg, shade(O.a, 0.8), (t) => [sg * (14 + 6 * t), 12 + t * 2], 3, 1, false, 1.2); }   // neck strap and waist ties
    panel('app', shade(O.a, 0.84), 20, 30, () => [-9.5, 9.5], 1, false, 2.4); panel('appl', shade(O.a, 0.66), 24.6, 25.6, () => [-0.5, 0.5], 1.2, false, 3);   // a split pocket across the front
    { const g = grp(body, 0, 32, tFront(5, 32) + 4); g.rotation.x = -0.2; const w = rbox(g, 0x9aa0aa, 2.4, 14, 1.6, -5, -1, 0, 0.7); w.rotation.z = 0.12; add(g, G.tor, 0x9aa0aa, 6, 6, 12, -5.6, 6.6, 0); const h = rbox(g, 0x9a6a3c, 2.4, 12, 2.4, 5.4, 0, 0, 1); h.rotation.z = -0.1; rbox(g, 0x5a5a64, 9, 4, 4, 5.8, 6.6, 0, 1.2); }   // a wrench and a hammer in it
    shell(body, null, 'apsk' + OKY, 30, 26, (u, v) => {   // the skirt of the apron, hanging stiff to the knee
      const y = 9 - v * 34, a = u * 0.72, R = 29 + 3 * v, x = Math.sin(a) * R, z = Math.cos(a) * (24.4 + 3 * v) + 0.9, e = Math.min(1 - Math.abs(u), (1 - v) * 4, v * 30 + 1);
      return [x, y - (v > 0.97 ? 0.6 * Math.sin(u * 8) : 0), z, Math.sin(a), 0.04, Math.cos(a), 1.7 * Math.sqrt(Math.max(0, Math.min(1, e * 3))), v > 0.94 ? shade(O.a, 0.78) : O.a];
    });
    for (const x of [-10, 10]) disc(O.b, x, 45.6, 3.2, 2.6);   // rivets at the strap
  } else if (st === 'quilted') {   // a blast jacket: thick quilted panels, a padded collar, straps buckled across the chest
    const E = []; for (let i = 0; i < 6; i++) E.push(12 + i * 8.4, 13.2 + i * 8.4);
    torso(63, (ph, y, y0) => (E.some((e, k) => k % 2 === 0 && y0 > e && y0 < E[k + 1]) ? shade(O.a, 0.7) : shade(O.a, 0.94 + 0.06 * Math.cos(ph * 14))), E);   // rows of padding, stitched between
    panel('qz', shade(O.a, 0.8), 9, 61, () => [-2.6, 2.6], 1.2);
    for (const y of [24, 38]) { strip('qs' + y, O.b, (t) => [-18 + 36 * t, y], 4, 1.4, false, 0.8); for (const sg of [-1, 1]) { const g = disc(0x9aa0aa, sg * 8, y, 4.6, 1.9); add(g, G.box, 0x6a6a72, 3.2, 1, 1, 0, 0, 0.8); } }   // straps and their buckles
    panel('qp', shade(O.a, 0.84), 42, 51, () => [8, 18], 1.6); panel('qpt', 0xe0ac2a, 46, 49, () => [10, 16], 2.6);   // a pocket with a tag
    { const m = add(body, G.tor, shade(O.a, 0.9), 38, 38, 50, 0, 61.6, 0); m.rotation.x = Math.PI / 2; }   // the padded collar
  } else if (RO[O.id] || MO[O.id] || LO[O.id] || PO[O.id]) (RO[O.id] || MO[O.id] || LO[O.id] || PO[O.id])({ O, body, torso, panel, strip, wrapPanel, collar, placket, disc, pin, opening, lapels, beltR, shade, mix, add, G, rbox, R, key: OKY, bearded: !!look.beard && look.beard !== 'none' });
  else torso(63, () => O.a);
  add(body, taper(0.46, 0.52), O.c, 27, 6, 25.4, 0, 61.4, 0);   // the collar band round the neck
  // ---- round the neck: bands follow the slope of the shoulders, and what hangs from them is laid on the chest
  {
    const NKY = [NK.id, NK.a, NK.b, O.id].join(':');
    const neckBand = (c, y0, y1, lift, k = '') => wrapSurf(body, 'nb' + NKY + k, rowsOf(y0, y1, 0.8), 72, (ph, y) => torsoAt(ph, y, lift + 0.5 * (y - y0) / (y1 - y0))[0].toArray(), () => c);
    const onShirt = O.id === 'dragonmail' ? 3.4 : st === 'coat' || st === 'suit' || st === 'vest' || st === 'badge' || st === 'wanderer' ? 1.7 : 1.1;   // over a coat's front it has to clear the coat
    const hang = (k, c, path, w, th = 1.2) => strip('nk' + NKY + k, c, path, w, th, false, onShirt);
    switch (NK.id) {
      case 'ruff': { const g = grp(body, 0, 59.5, 0); clothRing(g, 'ruff' + NKY, [[11.5, 3], [13, -1], [21, -2], [25, 1.5], [24, 4.4], [20, 6], [12.5, 5]], true,   // a starched collar in tight pleats
          (t, ph, i) => shade(NK.a, 0.84 + 0.16 * Math.cos(ph * 26)), (t, ph, i) => [i >= 2 && i <= 5 ? 1.7 * Math.cos(ph * 26) : 0, i >= 2 && i <= 5 ? 1.1 * Math.sin(ph * 26) : 0]); break; }
      case 'cowbell': { neckBand(NK.a, 58.4, 61.6, 0.9); const g = disc(NK.a, 0, 54.5, 3, onShirt + 1.6); add(g, taper(0.34, 0.5), NK.b, 12, 12, 9, 0, -6.5, 4.6); add(g, G.cyl, shade(NK.b, 0.7), 12, 1.6, 9, 0, -12.4, 4.6); add(g, G.ball, 0x3a3a40, 3, 3, 3, 0, -13, 4.6); break; }   // a leather strap, a brass bell
      case 'pearls': for (let i = 0; i <= 18; i++) { const x = -13.4 + 26.8 * (i / 18), y = 60.4 - 15 * (1 - Math.pow(Math.abs(x) / 13.4, 1.6)), g = disc(NK.a, x, y, 0.5, onShirt + 1.4); add(g, G.ball, i % 2 ? NK.a : NK.b, 3.4, 3.4, 3.4, 0, 0, 1.6); } break;   // a string of pearls
      case 'locket': hang('lk', NK.a, (t) => { const x = -12 + 24 * t; return [x, 60 - (FEM ? 19 : 22) * (1 - Math.pow(Math.abs(x) / 12, 1.6))]; }, 1.4, 1); { const g = disc(NK.a, 0, FEM ? 39.5 : 36.5, 1, onShirt + 1); add(g, G.ball, NK.a, 7.4, 8.6, 3, 0, -1, 1.8); add(g, G.ball, NK.b, 3, 3, 1.4, 0, -1, 3.4); } break;   // a fine chain, a gold locket with a stone
      case 'kerchief': neckBand(NK.a, 58.6, 62.6, 0.8); panel('kf' + NKY, NK.a, 44, 59, (y) => { const w = 12 * (y - 44) / 15 + 0.01; return [-w, w]; }, 1.2, false, onShirt); disc(NK.b, 0, 57.6, 4.4, onShirt + 1.4); break;
      case 'bolo': for (const x of [-2.6, 2.6]) hang('b' + x, NK.a, (t) => [x, 60 - t * 26], 1.3, 0.8); { const g = disc(NK.b, 0, 55, 8, onShirt + 0.6); add(g, G.cyl, shade(NK.b, 0.7), 5, 1.6, 5, 0, 0, 0.8).rotation.x = Math.PI / 2; } break;
      case 'scarf': neckBand(NK.a, 57.8, 62.8, 1.4); panel('sf' + NKY, NK.a, 16, 58, () => [6.4, 17.6], 1.6, false, onShirt);
        for (const y of [18, 28]) panel('sfs' + y + NKY, NK.b, y, y + 5, () => [6.3, 17.7], 0.6, false, onShirt + 1.5); break;
      case 'bowtie': bow(NK.a, NK.b); break;
      case 'chain': hang('c', NK.a, (t) => { const x = -13 + 26 * t; return [x, 60 - (FEM ? 20 : 26) * (1 - Math.pow(Math.abs(x) / 13, 1.6))]; }, 2, 1.2); { const g = disc(NK.b, 0, FEM ? 38.6 : 32, 1, onShirt + (FEM ? 2 : 1)); add(g, G.box, NK.b, 8, 8, 2.4, 0, 0, 1, 0.5).rotation.z = Math.PI / 4; } break;
      case 'bandolier': { const P = (t) => [-25 + 47 * t, 12 + 49 * t];   // over one shoulder and across the chest, shells along it
        hang('bf', NK.a, P, 9, 1.6); strip('nkbb' + NKY, NK.a, P, 9, 1.6, true, st === 'coat' || st === 'suit' || st === 'vest' || st === 'badge' ? 1.7 : 0.15);
        for (let i = 1; i < 8; i++) { const [x, y] = P(i / 8), g = disc(NK.a, x, y, 0.5, onShirt + 1.4); const sh = add(g, G.cyl, NK.b, 3.6, 7.4, 3.6, 0, 0, 1.6); sh.rotation.z = -0.8; } break; }
      case 'teeth': hang('t', NK.a, (t) => { const x = -13 + 26 * t; return [x, 60 - 20 * (1 - Math.pow(Math.abs(x) / 13, 1.6))]; }, 2.4, 1.2);
        for (let i = -2; i <= 2; i++) { const x = i * 5.4, y = 60 - 20 * (1 - Math.pow(Math.abs(x) / 13, 1.6)) - 1.6, g = disc(NK.a, x, y, 0.5, onShirt + 1.2); add(g, G.cone, NK.b, 4, 8, 3, 0, -3.6, 0.6).rotation.z = Math.PI; } break;
      case 'lei': for (let i = 0; i < 22; i++) { const ph = (i / 22) * Math.PI * 2, y = 56 - 8 * Math.pow(Math.max(0, Math.cos(ph)), 1.5), [P] = torsoAt(ph, y, onShirt + 1.8); add(body, G.ball, i % 2 ? NK.a : NK.b, 7.6, 7, 7.6, P.x, P.y, P.z); } break;   // a garland of flowers close round the shoulders
      case 'noose': neckBand(NK.a, 59.4, 61.8, 0.9); hang('r', NK.a, (t) => [0, 59 - 13 * t], 3.4, 2); { const g = disc(NK.b, 0, 43.4, 0.5, onShirt + 1.6); add(g, G.ball, NK.a, 9, 9, 7.4, 0, 0, 2.6); for (const q of [-0.6, 0.6]) add(g, G.tor, NK.b, 9.4, 9.4, 9, 0, 0, 2.6).rotation.set(0.5, q, q); } break;   // a sailor's knot on a cord
      case 'medal': { const up = FEM ? 7 : 0; panel('md' + NKY, NK.a, 39 + up, 51 + up * 0.6, () => [-18 + up * 0.4, -10 + up * 0.4], 0.8, false, onShirt); disc(NK.b, -14 + up * 0.4, 35 + up, 11, onShirt + 0.6); } break;
      default: if (CN[NK.id] || PN[NK.id]) (CN[NK.id] || PN[NK.id])({ NK, body, hang, disc, neckBand, panel, strip, on: onShirt, FEM, add, G, R, beard: look.beard || 'none' }); break;
    }
  }
  // ---- arms: shoulder pivots; the sleeve takes the arm's length and carries the hand (and the gun) out with it
  for (const s of [-1, 1]) {
    const arm = grp(body, s * 30.5 * SW, 49.5, 0); R[s < 0 ? 'armL' : 'armR'] = arm; arm.scale.set(ARMW / WX, 1, ARMW / WZ);
    const sl = grp(arm, 0, 0, 0), wr = grp(arm, 0, -43 * (aK - 1), 0); sl.scale.y = aK; R[s < 0 ? 'wristL' : 'wristR'] = wr; R[s < 0 ? 'sleeveL' : 'sleeveR'] = sl;
    // shoulder, upper arm, an elbow, a forearm into the cuff, and a hand with a thumb and fingers
    const SLC = st === 'singlet' ? tone : O.a;   // a singlet leaves the arms bare
    const vm = opts.vm; if (vm) add(arm, G.ball, SLC, 25, 23, 25, 0, 0, 0);   /* the arm drawn on its own in first person */
    { // the sleeve: one piece of cloth from the shoulder to the cuff, easing in at the elbow where it folds a little;
      // stripes, garters and a rolled-back sleeve are part of it
      const Y1 = vm ? 2 : 12.4, yS = (y) => (Y1 - y) / (Y1 + 39), B = [];   // a height on the arm as a fraction down the sleeve
      const band = (y0, y1, c, bump = 0) => B.push([yS(y1), yS(y0), c, cuffLen(GL) === 2 && y0 < -24 ? Math.min(bump, 0) : bump]);
      if (st === 'stripes') for (let i = 0; i < 3; i++) band(-12 - i * 10, -8 - i * 10, O.b);
      if (st === 'plaid') band(-24, -20, O.b);
      if (st === 'shirt' || st === 'plaid' || st === 'badge') band(-37.6, -33.2, shade(O.a, 0.84), 0.09);
      if (st === 'vest') band(-16.3, -13.7, O.b, 0.06);
      if (st === 'hazmat') band(-37.5, -34.5, O.b, 0.03);
      if (st === 'apron') band(-20, -14, shade(O.c, 0.86), 0.1);
      if (st === 'quilted') for (let i = 0; i < 4; i++) band(-8 - i * 8.4, -7 - i * 8.4, shade(O.a, 0.7), -0.02);
      if (st === 'duster') band(-37.6, -33.4, shade(O.a, 0.8), 0.05);
      if (st === 'tabard') for (let i = 0; i < 9; i++) band(-3 - i * 4.2, -1.6 - i * 4.2, shade(O.a, 0.74));
      if (st === 'patchwork') { band(-24, -15, O.b, 0.05); band(-37.6, -33.4, O.c, 0.05); }   // elbow patches
      if (st === 'bandolier') band(-37.6, -33.2, shade(O.a, 0.84), 0.09);
      if (st === 'brigandine') band(-39, -27, O.c, 0.12);   // leather bracers
      if (st === 'knit') { band(-39, -32.6, shade(O.a, 0.84), 0.1); band(-14, -9.6, O.b, 0.02); }
      if (st === 'wanderer') { band(-21, -15.6, shade(O.a, 0.86), 0.12); band(-39, -21, tone, -0.1); }   // sleeves rolled to the elbow, bare forearms below
      for (const M of [MS_, LS_, PS_]) if (M[O.id]) for (const q of M[O.id](O)) band(...q);
      const inB = (t) => B.find((q) => t > q[0] && t < q[1]);
      const PR = vm ? [[-39, 9.4], [-31, 10.4], [-22, 10.2], [-17, 10.4], [-8, 11.2], [2, 11.8]] : [[-39, 9.2], [-35, 10.6], [-29, 11], [-22, 10.3], [-15, 11], [-6, 12.7], [1, 12.8], [6, 11.2], [9.6, 8.2], [11.6, 4.6], [12.4, 0.4]];
      const radAt = (t) => cprof(PR, Y1 - t * (Y1 + 39)) * (1 + ((inB(t) || [])[3] || 0));
      const fold = (t, ph) => { const y = Y1 - t * (Y1 + 39); return 1 - 0.075 * Math.exp(-(((y + 21) / 4.6) ** 2)) * Math.pow(0.5 + 0.5 * Math.cos(y * 1.9 + Math.cos(ph) * 0.9), 2) - 0.035 * Math.exp(-(((y + 33) / 3) ** 2)) * (0.5 + 0.5 * Math.cos(ph * 5 + y)); };
      clothTube(sl, 'slv' + (vm ? 'v' : '') + (cuffLen(GL) === 2 ? 'g' : '') + OKY + (st === 'singlet' || st === 'wanderer' ? tone : ''), [[0, Y1, 0], [0, -18, 0.5], [0, -39, 0]], radAt, (t) => { const q = inB(t); return q ? q[2] : SLC; }, B.flatMap((q) => [q[0], q[1]]), fold, false);
      if (ARMS[O.id]) ARMS[O.id]({ sl, s, O, r: (y) => cprof(PR, y), top: Y1, cuff: cuffLen(GL), key: OKY });   // (NOTES 488) scales or fur on the sleeve
      if (st === 'coat' || st === 'suit') for (let k = 0; k < 2; k++) add(sl, G.ball, O.id === 'undertaker' ? 0x9aa0aa : O.b, 2.6, 2.6 / aK, 2.6, 0, -33.6 - k * 3.4, -9.4);     // cuff buttons
    }
    { const w = GL.id === 'bare' ? 19.4 : 15; add(sl, G.cyl, st === 'singlet' ? tone : O.c, w, 6, w, 0, -40, 0); }                              // cuff (inside the glove's, if there is one)
    const bare = GL.id === 'bare', hc = bare ? (st === 'hazmat' || st === 'bones' ? O.b : tone) : GL.a, hk = Math.pow(ARMW, -0.5) * (1 - 0.06 * FM);
    const hand = grp(wr, 0, -50, 0), hb = vm ? 1 : 1.16, IN = -s; hand.scale.set(hk * hb, hb, hk * hb);     // a thick arm does not mean a hand to match
    R[s < 0 ? 'handL' : 'handR'] = hand;
    // the hand: it hangs down (y), palm facing in toward the body (-s across x), width front to back (z): a fist, which also
    // holds a gun. (NOTES 414) the same sculpted hand you see in first person; its glove is sewn onto it and has a cuff (gloves.js)
    const ease = !vm && opts.hands && opts.hands[s < 0 ? 0 : 1];   // (NOTES 510) [its right, its left]: how a hand with nothing in it hangs
    if (!vm) for (const q of ease ? openHand(s, hc, GL, tone, ease, PLAN.length ? openRings(PLAN, s < 0 ? 0 : 1, GL) : null) : bodyFist(s, hc, GL, tone)) hand.add(new THREE.Mesh(q.g, q.glow ? mat(q.c, q.glow) : matV(0xffffff)));
    if (PC[O.id]) PC[O.id]({ sl, wr, s, covered: cuffLen(GL) === 2 });
    if (!bare) { const w = grp(sl, 0, 43 / aK - 43, 0); w.scale.y = 1 / aK; gloveCuff({ sl, wr: w, s, GL, KIT }, tone); }   // (w: the end of the sleeve, not stretched with the arm)
    // (NOTES 410) rings, over the glove if there is one. The gnome's right hand is on -x. A finger's root is up (+y), its back faces out (s)
    if (!vm && !ease) for (const q of PLAN) { if (Math.floor(q.at / 4) !== (s < 0 ? 0 : 1)) continue;
      const FN = ['index', 'middle', 'ring', 'pinky'], F = Array.from({ length: q.f }, (_, k) => FIST.S[FN[q.at % 4 + k]]).filter(Boolean), nb = FIST.S[FN[q.at % 4 + (q.at % 4 < 3 ? 1 : -1)]]; if (F.length < q.f) continue;
      const v3 = (p) => new THREE.Vector3(IN * p[0], p[1], p[2]), at = new THREE.Vector3(), O_ = new THREE.Vector3(), Z = new THREE.Vector3(); for (const f of F) { at.addScaledVector(v3(f.p), 1 / F.length); O_.add(v3(f.out)); Z.add(v3(f.root)); }
      const gap = (q.f > 1 ? v3(F[0].p).distanceTo(v3(F[q.f - 1].p)) / (q.f - 1) : v3(F[0].p).distanceTo(v3(nb.p))) * FK, r = (Math.max(...F.map((f) => f.r)) * 1.05 + gloveOver(GL)) * FK, g0 = ringGeo(q.id, r, gap); if (!g0) continue;
      Z.normalize(); O_.addScaledVector(Z, -O_.dot(Z)).normalize(); let X = O_.clone().cross(Z); if (F.length > 1) { const d = v3(F[F.length - 1].p).sub(v3(F[0].p)).normalize(); if (d.dot(X) < 0) d.negate(); d.addScaledVector(Z, -d.dot(Z)).normalize(); X = d; O_.copy(Z).cross(X); }
      const m = new THREE.Mesh(g0, matV(0xffffff)); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, O_, Z)); m.position.set(at.x * FK + IN * FX, at.y * FK + FY, at.z * FK); hand.add(m); }
    // shoulder piece (left shoulder for single items)
    // shoulder pieces are moulded over the round of the shoulder (a ball 25 x 23 x 25), tilted out to cover its outside
    const shG = grp(body, arm.position.x, arm.position.y, 0); shG.scale.copy(arm.scale);   /* pads stay on the shoulder when the arm is raised */ const capG = () => { const g = grp(shG, s * 1.2, 0.4, 0); g.rotation.z = -s * 0.5; g.updateMatrix(); return g; };
    const RX = (lift) => (12.6 + lift) / 0.92, RY = (lift) => 11.6 + lift;
    const capP = (lift, e0) => { const P = []; for (let k = 0; k <= 12; k++) { const e = e0 + (k / 12) * (Math.PI / 2 - e0); P.push([k === 12 ? 0 : RX(lift) * Math.cos(e), RY(lift) * Math.sin(e)]); } return P; };
    const capAt = (lift, e, ph) => { const p = new THREE.Vector3(RX(lift) * Math.cos(e) * Math.sin(ph), RY(lift) * Math.sin(e), RX(lift) * 0.92 * Math.cos(e) * Math.cos(ph)); return [p, new THREE.Vector3(p.x / RX(lift) ** 2, p.y / RY(lift) ** 2, p.z / (RX(lift) * 0.92) ** 2).normalize()]; };
    const perch = () => { R.side = true; const g = grp(body, s * 40, 56.6 + (O.id === 'oldking' ? 2.2 : O.id === 'dragonmail' ? 1 : 0), 3);   /* on top of the fur or the scales */ g.scale.set(0.92 / WX, 0.92, 0.92 / WZ); return g; };   // the top of the shoulder, outside the ear
    const rim = (g, c, lift, e0, th = 3) => { const m = add(g, G.tor, c, RX(lift) * Math.cos(e0) * 2, RX(lift) * Math.cos(e0) * 2 * 0.92, th / 0.09 * 0.5, 0, RY(lift) * Math.sin(e0), 0); m.rotation.x = Math.PI / 2; return m; };
    switch (SH.id) {
      case 'patch': { const g = capG(); clothRing(g, 'shp' + SH.a, capP(1, -0.35), false, (t, ph) => shade(SH.a, 1 - 0.05 * Math.cos(ph * 7))); rim(g, SH.b, 1, -0.35, 1.6); break; }   // a moulded leather pad, stitched round its edge
      case 'epaulette': { const g = capG();   // a stiff board lying on the shoulder, gold fringe hanging from its outer edge
        clothRing(g, 'epa' + SH.a, [[0, 14.6], [12.6, 14.2], [15.6, 13], [16, 11.6], [14.4, 10.8], [0, 11.2]], true, () => SH.a);
        add(g, G.cyl, SH.b, 7, 2, 7, 0, 15, 0); add(g, G.ball, shade(SH.b, 0.8), 3.6, 3.6, 3.6, 0, 16.2, 0);
        for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI, p = new THREE.Vector3(s * Math.cos(a) * 15.4, 11.2, Math.sin(a) * 14.6).applyMatrix4(g.matrix);
          add(shG, taper(0.5, 0.4), SH.a, 2, 8.4, 2, p.x, p.y - 4.4, p.z); add(shG, G.ball, SH.a, 2.6, 2.6, 2.6, p.x, p.y - 8.8, p.z); }
        break; }
      case 'pauldron': if (s < 0) { const g = capG();   // a steel plate over the shoulder and down its outside: a ridge over the top, a rolled edge, rivets
        clothRing(g, 'pd' + SH.a, capP(2.6, -0.6), false, () => SH.a); rim(g, shade(SH.a, 0.85), 2.6, -0.6, 2.6);
        { const r = add(g, G.tor, shade(SH.a, 0.9), RX(2.8) * 2, RY(2.8) * 2, 22, 0, 0, 0); r.rotation.y = Math.PI / 2; }
        for (let k = 0; k < 8; k++) { const [p] = capAt(2.7, -0.42, (k / 8) * Math.PI * 2); add(g, G.ball, SH.b, 2.4, 2.4, 2.4, p.x, p.y, p.z); }
        add(g, G.ball, SH.b, 4.4, 4.4, 4.4, 0, RY(2.6) + 0.6, 0); } break;
      case 'spikes': { const g = capG(); clothRing(g, 'shs' + SH.a, capP(1.2, -0.3), false, () => SH.a); rim(g, shade(SH.a, 0.75), 1.2, -0.3, 1.8);   // a leather pad, spikes set in collars along its crown
        for (const ph of [-0.7, 0, 0.7]) { const [p, n] = capAt(1.2, 0.95, Math.PI / 2 + ph * 1.4 - Math.PI / 2), h = grp(g, p.x, p.y, p.z); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); add(h, G.cone, SH.b, 6, 12, 6, 0, 5.6, 0); add(h, G.cyl, shade(SH.a, 0.65), 7.6, 1.6, 7.6, 0, 0, 0); }
        break; }
      case 'fur': { const g = capG();   // a shaggy mantle over the shoulder, tufted round the hem, a pale ruff along its edge
        clothRing(g, 'fur' + SH.a, capP(3.2, -0.45), false, (t, ph) => shade(SH.a, 0.9 + 0.1 * Math.cos(ph * 13 + t * 9)), (t, ph, i) => [(i < 4 ? 1.3 : 0.6) * Math.cos(ph * 13 + i), i === 0 ? -1.8 * (0.5 + 0.5 * Math.cos(ph * 13)) : 0]);
        const E = -0.45, r = RX(3.4) * Math.cos(E), y = RY(3.4) * Math.sin(E);
        clothRing(g, 'furr' + SH.b, [[r - 1.6, y + 1], [r + 1, y], [r + 2.2, y + 2.4], [r + 0.6, y + 4], [r - 1.4, y + 3]], true, (t, ph) => shade(SH.b, 0.88 + 0.12 * Math.cos(ph * 17)), (t, ph) => [0.9 * Math.cos(ph * 17), 0.6 * Math.sin(ph * 11)]); break; }
      case 'roll': if (s < 0) { const g = perch(); g.position.y += 5; add(g, G.cyl, SH.a, 17, 46, 17, 0, 0, -4).rotation.x = Math.PI / 2;   // a blanket rolled tight, the spiral showing at each end, two straps
        for (const z of [-27, 19]) { const sp = []; for (let k = 0; k <= 12; k++) { const a = k * 0.95, r = 7.2 - k * 0.56; sp.push([Math.cos(a) * r, Math.sin(a) * r, z]); } sweep(g, shade(SH.a, 0.7), sp, sp.map(() => [0.7, 0.7]), { ref: [0, 0, 1] }); }
        for (const z of [-17, 9]) { const m = add(g, G.tor, SH.b, 17.4, 17.4, 26, 0, 0, z); void m; rbox(g, 0xc9a43a, 4, 4, 3.4, -8.8, 0, z, 1); } } break;
      case 'lantern': if (s < 0) { const g = perch();   // a lantern on a short post: base, frame, glowing glass, a cap and a bail
        add(g, G.cyl, SH.a, 10, 2, 10, 0, 1, 0); add(g, G.cyl, SH.a, 2.4, 6, 2.4, 0, 5, 0); add(g, G.cyl, SH.a, 11, 2, 11, 0, 9, 0);
        add(g, G.cyl, SH.b, 8, 9, 8, 0, 14.4, 0, 1.6); for (let k = 0; k < 4; k++) { const a = (k + 0.5) * Math.PI / 2; add(g, G.box, SH.a, 1.2, 10, 1.2, Math.sin(a) * 4.6, 14.4, Math.cos(a) * 4.6); }
        add(g, taper(0.22, 0.5), SH.a, 11.6, 4.4, 11.6, 0, 21.2, 0); add(g, G.cyl, SH.a, 3, 1.6, 3, 0, 24, 0); { const m = add(g, G.tor, SH.a, 12, 12, 10, 0, 25.4, 0); void m; } } break;
      default: { const f = PETS[SH.id] || MSH[SH.id] || CSH[SH.id] || LSH[SH.id]; if (f) f({ SH, body, perch, capG, capAt, rim, add, G, shade, mix, R, key: [SH.a, SH.b].join(':'), capRing: (g, k, l, e, c) => clothRing(g, k, capP(l, e), false, c) }, s); break; }
    }
  }
  // ---- gun in the right hand
  const gun = R.gun = grp(R.wristR, 0, -52, 8); gun.scale.set(1 / ARMW, 1, 1 / ARMW); gun.visible = false;   /* (NOTES 387) a stand-in for where a gun goes: never shown, real ones come from fitHeld */   // the gun is the same gun in any hand
  add(gun, G.box, 0x2a2a32, 7, 10, 44, 0, 4, 18); add(gun, G.box, 0x4E3324, 7, 16, 9, 0, -4, 2); add(gun, G.cyl, 0x46464e, 5, 16, 5, 0, 6, 42).rotation.x = Math.PI / 2;

  // ---- the head. A gnome has no face: the hat comes down to the nose, the nose sits on the beard, and those three
  // (with the build and the clothes) are the character. The skin that shows is cheeks, ears and nose.
  const head = R.head = grp(body, 0, 60, 0); head.scale.set(HS / WX, HS, HS / WZ);
  const PI = Math.PI, HF = (18 * WZ + 2) / HS, BC = HC, BD = shade(HC, 0.86), dark = 0x140d12;
  add(head, G.cyl, tone, 20, 8, 20, 0, 0, 0);                                                // neck
  // (NOTES 381) the head: a soft egg with two full cheeks standing out of it either side of the nose
  const cheekK = 1 + 0.18 * wt, headC = mix(tone, 0xe0604e, 0.2);
  const cheeks = (th, y) => { const q = (a) => Math.exp(-((((((th - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI) - PI) / 0.42) ** 2) - ((y - 9.4) / 6.2) ** 2); return 3.4 * cheekK * (q(0.72) + q(-0.72)); };
  const faceAt = (th, y) => { const H = headPt(th, y, 0), b = cheeks(th, y); return [H[0] + H[3] * b, y, H[2] + H[5] * b]; };   // the skin itself, cheeks and all
  wrapSurf(head, 'hd' + [tone, Math.round(cheekK * 20)].join(':'), rowsOf(-4, 32, 1.6), 72, faceAt,
    (th, y) => { const d = Math.min(Math.abs(th - 0.76), Math.abs(th - (2 * PI - 0.76))), k = Math.exp(-((d / 0.3) ** 2) - ((y - 10) / 5) ** 2); return BL.id === 'plain' ? tone : mix(tone, 0xe0505a, k * (BL.id === 'red' ? 0.62 : BL.id === 'rosy' ? 0.5 : 0.3)); });
  for (const s of [-1, 1]) {   // ears: a broad leaf swept back to a soft point, hollow in front, a lobe below
    sweepAB(head, 'ear' + s + tone, [[s * 18.4, 8, -1], [s * 22.8, 9.8, -1.8], [s * 28, 12.4, -4.6], [s * 33, 15, -8.6]], (t) => [cprof([[0, 3.2], [0.35, 5.6], [0.7, 3.8], [1, 1]], t), cprof([[0, 3], [0.35, 2.8], [1, 1]], t)], () => tone, -1e9, 0.8);
    sweepAB(head, 'eai' + s + tone, [[s * 20.6, 9, 1], [s * 24.4, 10.8, 0.6], [s * 29, 13.2, -2.8]], (t) => [cprof([[0, 1.4], [0.4, 3], [1, 0.8]], t), 1.1], () => headC, -1e9, 0.8);
  }
  const bareF = BE === 'none' && ST === 'none'; let mouthY = 7.4; const lipY = (x) => mouthY + (FM ? 1.5 * (x / 4.9) ** 2 - 0.2 : 2.2 * (x / 6.4) ** 2 - 0.6);   /* the line between the lips at x */
  { // the nose: one sculpted shape from under the brim to the tip
    const NC = BL.id === 'red' ? mix(tone, 0xd8463a, 0.6) : BL.id === 'rosy' ? mix(tone, 0xe0705e, 0.48) : mix(tone, 0xd8705a, 0.34), bf = bareF, nose = grp(head, 0, (bf ? 16 : 14) - 2 * Math.max(0, SV.nose), 17.5); nose.scale.setScalar((bf ? 1.12 : 1.42) * (1 + 0.4 * SV.nose));   // smaller on a bare face, so the mouth shows   // a bigger nose sits a little lower, clear of the brim
    // [spine from the bridge to the tip], [section at each point], how round the tip is
    const N = {
      round: [[[0, 2, -2], [0, 0.5, 2], [0, -1.8, 5], [0, -2.6, 6.6]], [[3.2, 3], [5, 4.6], [6.4, 6.2], [5.8, 5.4]], 1],
      potato: [[[0, 2, -2], [0, 0, 2.6], [0, -2.4, 6], [0, -3.6, 7]], [[4, 3.4], [6.6, 5], [8.6, 6.6], [7.4, 5.8]], 1],
      long: [[[0, 2, -2], [0, 1.2, 4], [0, -0.6, 10], [0, -3, 15.5], [0, -4.4, 17.4]], [[3.4, 3], [3.4, 3.2], [3.8, 3.6], [4.6, 4.4], [4.4, 4]], 1],
      button: [[[0, 0.6, -2], [0, -0.4, 1.6], [0, -1, 4.4], [0, -0.8, 6.4]], [[3, 2.8], [3.8, 3.4], [4.2, 3.8], [3.8, 3.4]], 1],
      pointed: [[[0, 2, -2], [0, 0.8, 4], [0, -1.4, 10], [0, -2.6, 15.6]], [[3.6, 3.2], [4.6, 4.2], [3.4, 3.2], [1.1, 1]], 0.6],
      bulb: [[[0, 2, -2], [0, 1, 2.6], [0, -2, 6.4], [0, -5.4, 8.8]], [[3, 2.8], [4, 3.8], [6.4, 6], [7.2, 6.6]], 1],
      hook: [[[0, 1.2, -2], [0, 1.8, 3.6], [0, 0.4, 8.8], [0, -2.6, 11.8], [0, -5.6, 12.2]], [[3.2, 3], [3.4, 3.2], [3.8, 3.6], [3.8, 3.6], [2.8, 2.6]], 1],
    }, D = N[NS.id] || N.round;
    sweep(nose, NC, D[0], D[1], { cap: [1, D[2]] }); R.noseG = nose; R.noseD = D; R.noseTip = D[0][D[0].length - 1];
    { let low = 0; D[0].forEach((q, i) => { low = Math.min(low, q[1] - Math.min(...D[1][i])); }); if (bareF && low < -8.4) nose.scale.multiplyScalar(Math.max(0.82, 1 + (low + 8.4) * 0.05)); low *= nose.scale.y; if (bareF) nose.position.y += Math.max(0, Math.min(1.2, 9.4 - (nose.position.y + low))); mouthY = Math.max(4.8, Math.min(7.2, nose.position.y + low - 2.6)); }   // the mouth sits under the nose, whatever its size; a big nose is a little smaller on a bare face, to leave it room
  }
  // (NOTES 435) the mouth of a face with no beard or moustache: each part is a patch of the skin itself, raised a little in its
  // middle and sunk into the face all round its edge, so it can never stand off it. top and bot give its height at u (-1..1).
  if (bareF) {
    const patch = (k, c, W, top, bot, th) => shell(head, c, 'mo' + [k, Math.round(cheekK * 20), Math.round(mouthY * 10)].join(':'), 24, 6, (u, v) => {
      const x = u * W, y = mouthY + top(u) + (bot(u) - top(u)) * v, a = x / 19, P = faceAt(a, y), A = faceAt(a + 0.02, y), B = faceAt(a - 0.02, y), C = faceAt(a, y + 0.3), D = faceAt(a, y - 0.3), V3 = (q, w) => new THREE.Vector3(q[0] - w[0], q[1] - w[1], q[2] - w[2]);
      const n = V3(A, B).cross(V3(C, D)).normalize(), t = th * Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)) * Math.pow(Math.max(0, 1 - u * u), 0.4); return [P[0] - n.x * 0.12, P[1] - n.y * 0.12, P[2] - n.z * 0.12, n.x, n.y, n.z, t + 0.02, 1]; }, false);
    const end = (u, k) => Math.pow(Math.max(0, 1 - u * u), k), ink = mix(tone, 0x3a1410, 0.72);
    if (FM) { const LC = mix(tone, 0xa8263c, 0.66), seam = (u) => 1.5 * u * u - 0.2;   // two lips, the upper one bowed, a line between them
      patch('fu', LC, 4.9, (u) => seam(u) + 1.35 * end(u, 0.8) * (1 - 0.3 * Math.exp(-((u / 0.17) ** 2))), (u) => seam(u), 0.75);
      patch('fl', mix(LC, 0xffffff, 0.08), 4.5, (u) => seam(u * 0.92) - 0.1, (u) => seam(u * 0.92) - 0.1 - 1.75 * end(u, 0.7), 1.05);
      patch('fs', ink, 5.5, (u) => seam(u * 1.12) + 0.26 * end(u, 0.5), (u) => seam(u * 1.12) - 0.26 * end(u, 0.5), 0.3);
    } else { const seam = (u) => 2.2 * u * u - 0.6;   // a small smile and a lower lip
      patch('ms', ink, 6.4, (u) => seam(u) + 0.62 * end(u, 0.4), (u) => seam(u) - 0.62 * end(u, 0.4), 0.45);
      patch('ml', mix(tone, 0xd8604e, 0.2), 3.2, (u) => -1.7 + 0.5 * u * u + 0.2 * end(u, 0.5), (u) => -1.7 + 0.5 * u * u - 1.4 * end(u, 0.6), 0.55); }
  }
  const red = 0xc8211b;
  // the front of the body (belly and all) at (x, y) of the head's own frame; below the belly's widest it is taken to hang straight
  const bellyZ = (x, y) => { const by = 60 + y * HS, bx = (x * HS) / WX; return by > 62 ? -1e3 : ((tFront(bx, Math.max(by, 23)) - Math.max(0, 23 - by) * 0.3) * WZ) / HS; };
  const smax = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k * 0.25; };
  // a plait down a path: lobes leaning alternately left and right, a red tie, then the loose end
  // (NOTES 510) hair is cut, not kneaded: carved.js Locks. hairPiece: what `make` lays into one mesh, in the colours of this head
  const tipC = HCI0.tip === undefined ? null : new THREE.Color(HCI0.tip), CC = (c) => new THREE.Color(c);
  const hairPiece = (par, key, make) => { const k = 'lk' + [key, HC, HCI0.id, Math.round(WX * 20), Math.round(WZ * 20), Math.round(HS * 40)].join(':'); if (!geo.has(k)) { const B = new Locks(tipC ? (c, t) => c.lerp(tipC, Math.min(1, t) ** 1.4) : null); B.pale = sstep(0.45, 0.85, new THREE.Color(HC).getHSL({}).l); make(B); geo.set(k, B.geo()); }
    let mt = matV(0xffffff); if (tipC) { const q = 'vg' + HCI0.glow; if (!mats.has(q)) { const m = toonMaterial({ rim: true, glow: HCI0.glow }); m.uniforms.uColor.value.setHex(0xffffff); m.vertexColors = true; mats.set(q, m); } mt = mats.get(q); } const m = new THREE.Mesh(geo.get(k), mt); par.add(m); return m; };
  // rows of locks down a sheet `at(u, v)`: n rows, each lock w half wide and T high; hem: how far the last ones run out past the edge
  const layLocks = (B, at, len, col, { w = 4.6, T = 3, rows = 0, hem = 0.07, u0 = -0.97, u1 = 0.97, wave = 0.05, sec = SEC.lock, lift = 1.4, seed = 1, top = 0.0, over = 0.9 } = {}) => {
    const rnd = (q) => { const x = Math.sin((q + seed) * 91.7) * 43758.5; return x - Math.floor(x); }, R = rows || Math.max(2, Math.round(len / 15)), pitch = (1 + hem - top) / (R + over * 0.6); let id = 0;
    for (let r = R - 1; r >= 0; r--) { const va = top + r * pitch, vb = Math.min(1 + hem, va + pitch * (1.62 + over * 0.2)), vm = (va + vb) / 2; let L = 0, q = at(u0, Math.min(1, vm)).p; for (let k = 1; k <= 14; k++) { const z = at(u0 + (u1 - u0) * k / 14, Math.min(1, vm)).p; L += z.distanceTo(q); q = z; } const n = Math.max(1, Math.round(L / (w * 1.5))), hw = Math.min(w * 1.25, L / n * 0.66), du = (u1 - u0) / n;
      for (let k = 0; k < n; k++) { const j = id++, uc = u0 + du * (k + 0.5 + (r % 2 ? 0.28 : -0.12) + 0.22 * (rnd(j) - 0.5)), e = Math.max(u0, Math.min(u1, uc)), sg = (e < 0 ? -1 : 1) * (rnd(j + 21) < 0.28 ? -0.7 : 1), wv = wave * sg * (0.4 + 1.1 * rnd(j + 7)), d0 = 0.05 * (rnd(j + 3) - 0.5), v0 = Math.max(0, va + d0), v1 = Math.min(1 + hem, vb + 0.07 * (rnd(j + 5) - 0.3)); B.on(at, [[e, v0], [e + wv, v0 + (v1 - v0) * 0.38], [e - wv * 0.7, v0 + (v1 - v0) * 0.74], [e + wv * 0.5, v1]], hw * (0.9 + 0.24 * rnd(j + 9)), T * (0.85 + 0.3 * rnd(j + 11)), sec, col, { lift: lift * (0.7 + 0.7 * rnd(j + 13)), v: [v0, v1] }); } } };
  const sheetOf = (F, k = 0.86) => (u, v) => { const f = F(u, v), t = f[6] * k; return { p: new THREE.Vector3(f[0] + f[3] * t, f[1] + f[4] * t, f[2] + f[5] * t), n: new THREE.Vector3(f[3], f[4], f[5]) }; };
  // (NOTES 513) a sheet that hangs free at its sides, measured round: s -1..1 goes evenly over all of it, over its front, down its thick sides (which are a hand deep on a big
  // beard and had next to nothing on them) and a little way round behind, r wide. len(v): how far that is
  const roundSheet = (at, r) => {
    const N = 24, tab = new Map(), of = (v) => { const k = Math.round(Math.max(0, Math.min(1, v)) * 80); let T = tab.get(k); if (T) return T; const vv = k / 80, U = [0], L = [0]; let q = at(0, vv).p, l = 0; for (let i = 1; i <= N; i++) { const u = 1 - (1 - i / N) ** 2.4, z = at(u, vv).p; l += z.distanceTo(q); q = z; U.push(u); L.push(l); } const w = r * 1.5 * sstep(0.06, 0.50, vv); tab.set(k, (T = { U, L, l, w, all: l + w })); return T; };
    const f = (s, v) => { const T = of(v), e = s < 0 ? -1 : 1, a = Math.min(1, Math.abs(s)) * T.all; if (a <= T.l || T.w < 0.05) { let i = 1; while (i < N && T.L[i] < a) i++; const d = T.L[i] - T.L[i - 1] || 1, u = T.U[i - 1] + (T.U[i] - T.U[i - 1]) * Math.min(1, (a - T.L[i - 1]) / d), q = at(e * u, v), h = sstep(0.80, 1, u) * T.w / (r * 1.5); if (h > 0 && u < 1) { const x = at(e * Math.min(1, u + 0.012), v).p, y = at(e * (u - 0.012), v).p, dx = x.x - y.x, dz = x.z - y.z, m = Math.hypot(dx, dz) || 1; q.n.lerp(new THREE.Vector3(-dz / m * e, 0, dx / m * e), h).normalize(); } return q; }
      const q = at(e, v), th = (a - T.l) / T.w * 1.5; q.p.x += e * r * (Math.cos(th) - 1); q.p.z -= r * Math.sin(th); q.n.set(e * Math.cos(th), 0, -Math.sin(th)); return q; };
    f.len = (v) => 2 * of(v).all; return f; };
  const plait = (par, pts0, n, ca, cb) => {
    const pts = pts0.map(([x, y, z]) => [x, y, y < -6 && z > 0 ? Math.max(z, bellyZ(x, y) + 5) : z]), key = JSON.stringify([pts.map((q) => q.map((v) => Math.round(v * 10))), n, ca, cb]);   /* over the belly, not into it */
    const cv = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2])), false, 'catmullrom', 0.5), out = new THREE.Vector3(pts[0][0] * 0.02, 0.1, pts[pts.length - 1][2] > 0 ? 1 : -1).normalize(), cut = 1 - 1.35 / (n + 1), P = cv.getPoint(cut), E = cv.getPoint(1), T = cv.getTangent(cut), W = (t) => 7.6 - 2.2 * t;
    hairPiece(par, 'plait' + key, (B) => { B.plait(Array.from({ length: 12 }, (_, i) => cv.getPoint(i / 11 * cut)), Math.round(n * 1.9), W, out, CC(ca), CC(cb)); for (const [dx, l, r] of [[0, 1.12, 3], [-1, 0.9, 2.3], [1, 0.96, 2.3]]) { const e = E.clone().sub(P).multiplyScalar(l).add(P); B.rope([[P.x + dx * 1.2, P.y + 1, P.z], [(P.x + e.x) / 2 + dx * 2.6, (P.y + e.y) / 2, (P.z + e.z) / 2 + 0.6], [e.x + dx * 1.6, e.y - 2, e.z]], [[r * 0.7, r * 0.6], [r, r * 0.8], [0.3, 0.3]], new THREE.Vector3(1, 0, 0), 4, 0.2, CC(dx ? cb : ca), { M: 8, v0: 0.9, v1: 1 }); } });
    const tie = add(par, taper(0.5, 0.44), 0x8e2a20, 8.4, 3.6, 8.4, P.x, P.y, P.z); tie.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), T);
  };
  // (NOTES 433) hair that runs to another colour at its ends and gives a light of its own (cosmetics.js haircol: tip, glow)
  const hairShell = (par, c, key, nu, nv, F) => { if (HCI0.tip === undefined) return shell(par, c, key, nu, nv, F);
    const fr = shell(par, null, key + ':' + HCI0.id, nu, nv, (u, v) => { const f = F(u, v); f[7] = shade(mix(c, HCI0.tip, Math.pow(v, 1.4)), f[7]); return f; }), m = par.children[par.children.length - 1], k = 'vg' + HCI0.glow;
    if (!mats.has(k)) { const q = toonMaterial({ rim: true, glow: HCI0.glow }); q.uniforms.uColor.value.setHex(0xffffff); q.vertexColors = true; mats.set(k, q); } m.material = mats.get(k); return fr; };
  // ---- beard: one carved piece. It grows from the cheeks just under the brim and from under the nose, wraps the face from
  // ear to ear, then hangs down the chest; its locks are cut into it, darker in the grooves, and end in a scalloped hem.
  {
    // over a poncho it is tipped out to clear it, and hangs straight again below the poncho's hem
    const bl = 1 + 0.4 * SV.beardL, bw = 1 + 0.3 * SV.beardW, z0 = HF - 2.5, bgP = grp(head, 0, 6, 8), bg = grp(bgP, 0, -6, -8); bgP.rotation.x = st === 'poncho' ? -0.3 : -0.05;   // tipped out over a poncho
    const lum = new THREE.Color(HC).getHSL({}).l, pale = lum > 0.62, BCm = pale ? shade(HC, 0.96) : mix(HC, 0xffffff, 0.05), BDm = pale ? shade(HC, 0.86) : BD, mc = pale ? HC : new THREE.Color(HC).offsetHSL(0, 0.03, 0.13).getHex();
    const bz = (y) => (st === 'poncho' && y < -40 ? (y + 40) * 0.31 : 0);
    const room = (HIP + 60) / HS - 22, cap = (L, k) => Math.min(L, room / k);
    // style: length, half width down it, thickness down it, locks across, hem shape, how deep the grooves are, how much the hem scallops
    const ST0 = {
      long: { L: cap(66 * bl, 1), W: [[0, 21], [0.18, 25.5], [0.45, 25], [0.75, 17], [1, 5]], T: [[0, 10], [0.25, 12.5], [0.7, 10], [1, 6]], N: 7, hem: (u) => 1 - 0.36 * u * u, A: 0.3, S: 0.17 },
      round: { L: 46 * bl, W: [[0, 22], [0.28, 30], [0.62, 29.5], [0.9, 22], [1, 15]], T: [[0, 11], [0.3, 16], [0.8, 14], [1, 10]], N: 9, hem: (u) => 1 - 0.16 * u * u, A: 0.26, S: 0.1 },
      forked: { L: cap(62 * bl, 1), W: [[0, 21], [0.25, 24.5], [0.6, 22.5], [1, 17]], T: [[0, 10], [0.3, 12.5], [1, 8]], N: 8, hem: (u) => 0.55 + 0.45 * Math.exp(-(((Math.abs(u) - 0.5) / 0.26) ** 2)), A: 0.3, S: 0.08 },
      short: { L: 27 * bl, W: [[0, 21.5], [0.45, 24], [1, 17]], T: [[0, 8], [0.5, 10], [1, 8]], N: 7, hem: (u) => 1 - 0.24 * u * u, A: 0.26, S: 0.2 },
      wizard: { L: cap(88 * bl, 1), W: [[0, 20.5], [0.2, 23], [0.5, 16], [0.8, 8], [1, 2.4]], T: [[0, 10], [0.3, 11.5], [0.7, 8], [1, 3]], N: 5, hem: (u) => 1 - 0.14 * u * u, A: 0.3, S: 0.07 },
      curly: { L: 46 * bl, W: [[0, 22], [0.3, 28.5], [0.7, 26], [1, 16]], T: [[0, 11], [0.3, 15], [1, 12]], N: 9, hem: (u) => 1 - 0.16 * u * u, A: 0.56, S: 0.14, curly: true },
      grave: { L: cap(58 * bl, 1), W: [[0, 21], [0.2, 25], [0.5, 23], [0.8, 14.5], [1, 5]], T: [[0, 9], [0.3, 11], [0.8, 8], [1, 4]], N: 7, hem: (u) => 1 - 0.36 * u * u, A: 0.3, S: 0.17, fire: true },
      braid: { L: 22 * bl, W: [[0, 21], [0.5, 23.5], [1, 15]], T: [[0, 9], [1, 8]], N: 7, hem: (u) => 1 - 0.22 * u * u, A: 0.28, S: 0.16 },
      twin: { L: 20 * bl, W: [[0, 21], [0.5, 23.5], [1, 16]], T: [[0, 9], [1, 8]], N: 7, hem: (u) => 1 - 0.2 * u * u, A: 0.28, S: 0.16 },
    }[BE];
    let front = null;
    if (ST0) {
      const P = ST0, Y0 = 6, top = (u) => Y0 + 13 * Math.abs(u) ** 1.6;   // the top edge: under the nose in the middle, up to the brim beside the ears
      const bottom = (u) => Y0 - P.L * P.hem(u);
      const F = (u, v) => {
        const yt = top(u), yb = bottom(u), y = yt + (yb - yt) * v, t = Math.max(0, (Y0 - y) / P.L);
        // on the face it lies on the head; from the jaw down it hangs as a curtain in front of the neck and chest, wrapping back at the sides
        const H = headPt(u * 1.5, y, 0.2), hw = prof(P.W, t) * bw, w = sstep(12, -2, y);
        const cx = hw * Math.sin((u * Math.PI) / 2), cz = smax(HF - 1.5 - 17 * u * u, bellyZ(cx, y) + 0.8, 5) + bz(y);
        const x = H[0] + (cx - H[0]) * w, z = H[2] + (cz - H[2]) * w;
        const n = new THREE.Vector3(H[3] * (1 - w) + Math.sin(u * 1.4) * w, H[4] * (1 - w), H[5] * (1 - w) + Math.cos(u * 1.4) * w).normalize();
        // thick in the middle, rounded off at the sides, the hem and the top; the middle comes in gently under the moustache
        const len = yt - yb, fromTop = yt - y, fromHem = y - yb, ramp = 2.5 + 12 * (1 - Math.abs(u)) ** 2, Rm = Math.min(9, len * 0.36);
        const T = prof(P.T, Math.min(1, t)) * Math.pow(Math.max(0, 1 - u * u), 0.25) * sstep(0, ramp, fromTop) * Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - fromHem / Rm) ** 2));
        return [x, y, z, n.x, n.y, n.z, T * 0.82, 0.62 + 0.12 * sstep(0.7, 0, v)];
      };
      const key = 'beard' + JSON.stringify([BE, Math.round(bl * 20), Math.round(bw * 20), Math.round(HF * 4), Math.round(WX * 20), Math.round(WZ * 20), Math.round(HS * 40), st === 'poncho' ? 1 : 0, Math.round(room)]);
      if (P.fire) { shell(bg, 0x1fb556, key, 44, 18, F); bg.children[bg.children.length - 1].material = mat(0x1fb556, 0.55); } else hairShell(bg, BCm, key, 44, 18, F); const at = sheetOf(F, 0.92), all = roundSheet(at, 2.4 + 2.2 * Math.max(0, SV.beardW));   // what is under them
      if (P.fire) { const k = 'lkfire' + key; if (!geo.has(k)) { const B = new Locks(fireTint); graveFire(B, all, P.L); geo.set(k, B.geo()); } bg.add(new THREE.Mesh(geo.get(k), matG(0.62))); } else hairPiece(bg, key, (B) => { const c1 = CC(BCm);
        if (P.curly) {   // curls: each a hook, one row turned the other way from the next
const len = P.L * 0.94, R = Math.max(3, Math.round(len / 8.4)); let id = 0; for (let r = R - 1; r >= 0; r--) { const v = 0.04 + (r + 0.1) / R * 0.94, arc = all.len(v), n = Math.max(4, Math.round(arc / 10.4)), q = 9.2 / (arc / 2), dv = 11.5 / len; for (let k = 0; k < n; k++) { const j = id++, u = -0.98 + 1.96 * (k + 0.5 + (r % 2 ? 0.25 : -0.25)) / n, sg = (k + r) % 2 ? 1 : -1, z = 0.92 + 0.26 * Math.abs(Math.sin(j * 4.7)); const p = (a, b) => [Math.max(-1, Math.min(1, u + a * q * sg * z)), Math.max(0, Math.min(1.08, v + b * dv * z))]; B.on(all, [p(0.18, -0.55), p(-0.34, -0.30), p(-0.50, 0.26), p(-0.10, 0.66), p(0.40, 0.44), p(0.42, 0.02), p(0.08, -0.12), p(-0.10, 0.14), p(0.10, 0.28)], 3.3 * z, 3.4 * z, SEC.thin, c1, { M: 20, lift: 2.4, root: 0.8, v: [v, v + dv] }); } }
          return; }
        layLocks(B, all, P.L, c1, { round: { w: 5, T: 3.6 }, short: { w: 4.4, T: 2.8, rows: 3, hem: 0.12 }, braid: { w: 4.4, T: 2.8, rows: 2, hem: 0.16 }, twin: { w: 4.4, T: 2.8, rows: 2, hem: 0.16 }, wizard: { w: 5.2, T: 3.3, hem: 0.03, wave: 0.045 }, forked: { w: 5.4, T: 3.4, hem: 0.06, wave: 0.04 }, long: { w: 5.8, T: 3.6, hem: 0.05, wave: 0.04, lift: 1.9 } }[BE] || {}); });
      { const L = []; for (let j = 0; j <= 20; j++) for (let i = 0; i <= 28; i++) { const q = at(-1 + i / 14, j / 20); L.push(q.p.addScaledVector(q.n, 2.4 * sstep(0, 0.12, j / 20)).toArray()); } front = L; }
      if (BE === 'braid') plait(bg, [[0, -10, z0 + 4], [0, -26, z0 + 4.4 + bz(-26)], [0, -44 * bl, z0 + 4 + bz(-44 * bl)], [0.6, -54 * bl, z0 + 3.4 + bz(-54 * bl)]], 6, BCm, BDm);
      if (BE === 'twin') for (const s of [-1, 1]) plait(bg, [[s * 8, -8, z0 + 3.4], [s * 9, -22, z0 + 4 + bz(-22)], [s * 9.6, -38 * bl, z0 + 3.6 + bz(-38 * bl)], [s * 10, -48 * bl, z0 + 3 + bz(-48 * bl)]], 5, BCm, BDm);
    }
    // the front of the beard at (x, y), so the moustache can lie on it rather than sink into it
    const frontZ = (x, y) => { if (!front) return -1e9; let best = 1e9, z = -1e9; for (const p of front) { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < best) { best = d; z = p[2]; } } return best < 16 ? z : -1e9; };
    const MS = {
      droop: [[[0.4, 6.2, 22.6], [6, 5.2, 22], [11, 1.8, 20.2], [14, -3.6, 18.4], [15.2, -8.6, 17]], [[4, 3.6], [4.8, 4], [4, 3.4], [2.6, 2.3], [0.8, 0.8]], 0.8],
      handlebar: [[[0.4, 6, 22.6], [6.6, 5.6, 21.8], [12.4, 5, 19.8], [16.4, 6.8, 17.6], [17.6, 10.2, 16.6], [15.8, 12, 16.4]], [[3.6, 3.2], [4.4, 3.8], [3.2, 2.8], [2.1, 1.9], [1.4, 1.3], [1, 1]], 1],
      walrus: [[[0.4, 4.6, 23.4], [5.4, 3.4, 23], [9.8, -0.8, 21.8], [11.6, -6, 20.4]], [[5.2, 4.4], [6.6, 5], [6, 4.6], [4.2, 3.4]], 1.4],
      curl: [[[0.4, 6, 22.6], [6.6, 5.2, 21.8], [12.2, 2.4, 20], [14.8, -2.2, 18.6], [13.4, -5.6, 18.4], [10.6, -5, 19], [11, -2.4, 19.4]], [[3.6, 3.2], [4.2, 3.6], [3.2, 2.8], [2.3, 2.1], [1.7, 1.6], [1.2, 1.2], [1, 1]], 1],
    }[ST];
    // (NOTES 311) with no beard under it the moustache lies on the face itself: each point is set on the head at its height
    const faceZ = (x, y) => { const sy = Math.max(0.3, Math.sqrt(Math.max(0, 1 - ((y - 15) / 19) ** 2))), sn = Math.min(0.97, Math.abs(x) / (21 * sy)); return 19 * sy * Math.sqrt(1 - sn * sn); };
    if (MS) { const pts = MS[0].map((q, i) => { const fz = frontZ(q[0], q[1]); return [q[0], q[1], fz > -1e8 ? Math.max(q[2], fz + MS[1][i][1] * 0.55) : faceZ(q[0], q[1]) + MS[1][i][1] * 0.6]; });
      hairPiece(front ? bg : head, 'ms' + JSON.stringify([ST, mc, pts.map((q) => q.map((v) => Math.round(v * 5)))]), (B) => { for (const s of [-1, 1]) { const n = pts.length - 1, side = (o, k) => pts.map((q, i) => [s * q[0], q[1] + o * MS[1][i][0] * (1 - 0.55 * i / n), q[2] + k]), wid = (f) => MS[1].map((q, i) => (i === n ? [0.25, 0.25] : i === 0 ? [q[0] * f * 0.7, q[1] * f * 0.8] : [q[0] * f, q[1] * f]));   // three strands to a side, the middle one the longest
        B.rope(side(0.52, -0.5), wid(0.62), new THREE.Vector3(0, 1, 0), 4, 0.2, CC(mc).multiplyScalar(0.9), { M: 14 }); B.rope(side(-0.42, -0.2), wid(0.66), new THREE.Vector3(0, 1, 0), 4, 0.2, CC(mc).multiplyScalar(0.82), { M: 14 }); B.rope(side(0.04, 0.9), wid(0.74), new THREE.Vector3(0, 1, 0), 5, 0.18, CC(mc), { M: 16 }); } }); }   // (NOTES 311) on the face, not the beard's tilted group, when there is no beard
  }
  // ---- hair: it comes out from under the brim all round the back and sides, so the hat looks pulled down over it
  {
    const hc = HC, hd = shade(HC, 0.82), back = -(18 * WZ + 1.5) / HS;
    // a skirt of hair under the brim, from behind one ear round the back to behind the other. L(u): how far down it comes;
    // short hair stays on the head down to the nape, long hair (hang) carries on down the back
    const nape = (side, mid) => (u) => side + (mid - side) * Math.pow(Math.cos((u * Math.PI) / 2), 1.2);
    const skirt = (key, L, Tk, N, S, flare = 0, hang = false, wav = 0.18, plk = 0.3) => {
      const F = (u, v) => {
        const th = Math.PI + u * (Math.PI - 1.72), yt = 20.6, yb = yt - L(u), y = yt + (yb - yt) * v, H = headPt(th, hang ? Math.max(y, 13) : y, 0.3); if (hang) H[1] = y;   // (NOTES 311) hanging hair falls straight from the widest part of the head, not in round the jaw
        // below the back of the head it hangs down the back
        // (NOTES 310) below the head it lies over the back at `hang` off the torso (and so off the clothes), not down the neck
        const w = hang ? sstep(8, -4, y) : 0, [TP, TN] = hang ? torsoAt(Math.PI + u * 0.82, 60 + y * HS, hang * (0.6 + 0.4 * sstep(4, -14, y))) : [null, null];
        const cx = hang ? TP.x * WX / HS : 0, cz = hang ? TP.z * WZ / HS : 0;
        const x = H[0] + (cx - H[0]) * w, z = H[2] + (cz - H[2]) * w, n = hang ? new THREE.Vector3(H[3] * (1 - w) + TN.x * w, H[4] * (1 - w), H[5] * (1 - w) + TN.z * w).normalize() : new THREE.Vector3(H[3], H[4], H[5]);
        const len = yt - yb, fromHem = y - yb, R = Math.min(5, len * 0.35);
        return [x, y, z, n.x, n.y, n.z, Tk(Math.min(1, v)) * (hang ? 1.2 : 0.8) * Math.pow(Math.max(0, 1 - u ** 8), 0.5) * Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - fromHem / R) ** 2)), 0.62];
      }, k = 'hair' + key + Math.round(back * 4), len = L(0);
      hairShell(head, hc, k, 36, 12, F); void wav; void plk;
      hairPiece(head, k, (B) => layLocks(B, sheetOf(F, 0.9), len, CC(hc), { w: Math.max(3.4, 74 / N * 0.62), T: 2 + 1.2 * S + flare * 0.12, rows: len > 34 ? 3 : 2, hem: 0.05 + S * 0.22, u0: -0.96, u1: 0.96, wave: hang ? 0.03 : 0.05, lift: 0.9 + flare * 0.9, seed: N + key.length, sec: SEC.lock }));
    };
    // (NOTES 310) locks of hair that fall from under the hat and lie over the back, clear of the collar and the clothes:
    // each lock is laid along the outside of the torso at `lift` off it and spread round the back at angle ph (PI the middle)
    const toHead = (P) => [P.x * WX / HS, (P.y - 60) / HS, P.z * WZ / HS];
    const lockPath = (ph, yEnd, lift, wave = 0) => {
      const H = headPt(ph, 13, 0.4), pts = [[H[0], H[1], H[2]]], N = 5;
      for (let i = 0; i <= N; i++) { const by = 57 - ((57 - yEnd) * i) / N, l = lift * Math.min(1, 0.55 + i * 0.25) + (i === 0 ? 1.5 : 0), [P] = torsoAt(ph + wave * Math.sin(i * 1.7 + ph * 3) * 0.05, by, l); pts.push(toHead(P)); }
      return pts;
    };
    switch (HAIR.id) {
      case 'tufts': skirt('tufts', nape(9, 24), (v) => 2.4 + 2 * v, 11, 0.45, 3); break;   // short and tufted, the ends flicking out
      case 'braids': { skirt('braids', nape(7, 24), (v) => 2.6, 9, 0.3);
        const zf = HF + (st === 'poncho' ? 7.5 : 3.4); for (const s of [-1, 1]) plait(head, [[s * 17, 18, -12], [s * 21.4, 9, -11], [s * 24.6, -1, -4], [s * 23.6, -10, zf - 3], [s * 22.4, -24, zf + 0.4], [s * 21.6, -36, zf + 1.4]], 11, hc, hd); break; }   // from behind the ears, forward over the shoulders
      case 'pigtails': skirt('pig', nape(7, 24), (v) => 2.6, 9, 0.3);
        for (const s of [-1, 1]) { add(head, G.cyl, red, 7.4, 3.4, 7.4, s * 19, 15, -12.2).rotation.z = s * PI / 2;   // a bunch tied behind each ear
          hairPiece(head, 'pigt' + s, (B) => { for (const [dy, dz, l, r, d] of [[0, 0, 1, 1, 0], [-1.6, 2.4, 0.9, 0.62, 1], [-1.2, -2.6, 0.86, 0.62, 1]]) B.rope([[s * 17, 15, -11.6], [s * (17 + 6 * l), 15 + dy, -13.6 + dz], [s * (17 + 12 * l), 12 + dy * 1.6, -15.4 + dz * 1.3], [s * (17 + 16.4 * l), 6 + dy * 2, -16 + dz * 1.5], [s * (17 + 18 * l), -1.4 + dy * 2.4, -15 + dz * 1.7]], [[3.4 * r, 3.2 * r], [6 * r, 5.2 * r], [6.4 * r, 5.4 * r], [4.2 * r, 3.6 * r], [0.3, 0.3]], new THREE.Vector3(0, 0, 1), 5, 0.2, CC(d ? hd : hc), { M: 14, v0: 0.4 }); }); } break;
      case 'long': skirt('long', (u) => 14 + 36 * (1 - Math.abs(u) ** 1.8), (v) => 3.2 - 1.8 * v * v, 17, 0.32, 0, 4.4, 0.05, 0.14); break;   // (NOTES 310) separate locks over the collar and down the back to the shoulder blades
      case 'mullet': skirt('mullet', nape(7, 16), (v) => 2.6, 9, 0.2); skirt('mul2', (u) => 12 + 24 * (1 - Math.abs(u) ** 1.6), (v) => 3.2 - 1.4 * v * v, 13, 0.3, 0, 4, 0.06, 0.16); break;   // short at the sides, down over the collar at the back
      case 'shaggy': skirt('shag', nape(13, 26), (v) => 3 + 2.4 * v, 14, 0.62, 4.5); break;   // thick and ragged all round
      case 'bun': { skirt('bun', nape(7, 18), (v) => 2.4, 9, 0.2); const H = headPt(Math.PI, 5, 0);   // a low bun at the nape, tied
        hairPiece(head, 'bun', (B) => { for (const [f0, r0, d] of [[0, 1, 0], [Math.PI, 1, 1]]) B.rope(Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = f0 + t * 9.6, r = 5.9 * r0 * (1 - 0.86 * t); return [Math.cos(a) * r * 1.08, H[1] + Math.sin(a) * r, H[2] - 3.4 - 5.4 * t]; }), [[2.9, 2.9], [3.1, 3], [2.9, 2.8], [2.2, 2.2], [0.8, 0.8]], new THREE.Vector3(0, 0, 1), 4, 0.2, CC(d ? hd : hc), { M: 44, v0: 0.3 }); });
        add(head, G.tor, red, 10, 10, 6, 0, H[1] + 5.6, H[2] - 2.2).rotation.x = PI / 2 - 0.6; break; }
      case 'curls': { skirt('curl', nape(9, 18), (v) => 3.2, 10, 0.3, 1.5);   // ringlets hanging round the back of the neck
        for (let k = 0; k < 9; k++) { const f = k / 8 * 2 - 1, ph = Math.PI + f * 1.05, B = lockPath(ph, 42 + 5 * f * f + (k % 2) * 3, 3.8), pts = [];
          for (let i = 0; i <= 14; i++) { const t = i / 14, q = Math.min(B.length - 1.001, t * (B.length - 1)), j = Math.floor(q), r = q - j, c = B[j].map((v, d) => v + (B[j + 1][d] - v) * r), a = t * 7 * PI + k, rr = 3.2 * Math.min(1, t * 3);
            pts.push([c[0] + Math.cos(a) * rr * Math.cos(ph), c[1], c[2] + Math.sin(a) * rr - Math.cos(a) * rr * Math.sin(ph) * 0]); }
          hairPiece(head, 'ringlet' + k, (B) => B.rope(pts, pts.map((q, i) => { const r = i === 14 ? 0.3 : 2.9 - 1.2 * i / 14; return [r, r * 0.8]; }), new THREE.Vector3(0, 0, 1), 3, 0.24, CC(k % 2 ? hd : hc), { M: 34 })); } break; }
      case 'sidebraid': { skirt('sbr', nape(7, 24), (v) => 2.6, 9, 0.3);   // one thick braid over the left shoulder
        const zf = HF + 3.4; plait(head, [[-17, 18, -12], [-21.4, 9, -11], [-24.6, -1, -4], [-23.6, -10, zf - 3], [-22.4, -24, zf + 0.4], [-21.6, -38, zf + 1.4]], 13, hc, hd);
        add(head, G.tor, red, 7, 7, 4, -21.8, -31, zf + 1).rotation.x = PI / 2; break; }
      case 'pony': { skirt('pony', nape(8, 22), (v) => 2.4, 9, 0.2);   // gathered at the back of the head and hanging down the back
        const zt = Math.min(-21, back - 2.6);
        add(head, G.cyl, red, 9, 4, 9, 0, 10, -20.4).rotation.x = PI / 2 - 0.5;
        const tb = (hy, l) => { const [P] = torsoAt(Math.PI, 60 + hy * HS, l); return [0, hy, P.z * WZ / HS]; };   // (NOTES 311) over the back at a clear distance, not in at the neck
        hairPiece(head, 'pony' + Math.round(zt * 4), (B) => { B.rope([[0, 10, -19.4], [0, 4, Math.min(zt - 3, tb(4, 5)[2])], tb(-10, 5.4), tb(-24, 4.8), tb(-36, 4)], [[4, 3.8], [6.4, 5.4], [6, 4.8], [4.2, 3.4], [0.3, 0.3]], new THREE.Vector3(1, 0, 0), 5, 0.2, CC(hc), { M: 16, v0: 0.2 });
          for (const k of [-1, 1]) B.rope([[k * 2, 9, -20], [k * 5, 3, Math.min(zt - 3, tb(4, 6)[2])], [k * 5.6, -10, tb(-10, 6.4)[2]], [k * 3.4, -22, tb(-24, 6)[2]], [k * 5.4, -31, tb(-34, 5)[2]]], [[2.4, 2.4], [3.8, 3.6], [3.6, 3.2], [2.6, 2.2], [0.3, 0.3]], new THREE.Vector3(1, 0, 0), 4, 0.2, CC(hd), { M: 14, v0: 0.2 }); }); break; }
      default: break;
    }
  }
  // ---- (NOTES 412) earrings: a small ring with a little charm on it. The first goes in one ear, the second in the other. Each
  // goes through the flesh: the top of it is inside the rim of the ear, one side of it in front and the other behind
  NECKS.forEach((id, i) => { if (!id) return;
    const s = i ? 1 : -1, rad = 1.5, H = grp(head, s * 26.4, 7.1, -3.2); H.rotation.set(0, s * 0.92, 0); const b = new THREE.Mesh(hoopGeo(id), matV(0xffffff)); b.scale.setScalar(rad); b.userData.keep = true; H.add(b);   // (kept out of the baking: so close to the skin its shading comes out black)
    const g = pendantGeo(id, 1); if (g) { if (!g.boundingBox) g.computeBoundingBox(); const q = g.boundingBox, z = Math.min(3.1 / (q.max.y - q.min.y), 3.4 / (q.max.x - q.min.x)), m = new THREE.Mesh(g, matV(0xffffff)), C = grp(H, 0, -rad * 0.92, 0); C.rotation.y = -s * 0.62; m.scale.setScalar(z); m.position.set(0, -z * q.max.y + 0.3, 0.2); m.userData.keep = true; C.add(m); }
  });
  // ---- what sits on the nose or sticks out of the beard
  // (NOTES 538) what is worn over the eyes: eyewear.js seats it on the skin and the nose there is, and the hat makes room for it
  const eyeW = !!EYES[F.id], skinAt = (x, y, lift = 0) => { const sy = Math.max(0.3, Math.sqrt(Math.max(0, 1 - ((y - 15) / 19) ** 2))), th = Math.asin(Math.max(-0.97, Math.min(0.97, x / (21 * sy)))), P = faceAt(th, y), H = headPt(th, y); return [[P[0] + H[3] * lift, P[1] + H[4] * lift, P[2] + H[5] * lift], [H[3], H[4], H[5]]]; };
  const noseAt = (z) => { const [S, W] = R.noseD, g = R.noseG, q = (z - g.position.z) / g.scale.z; let i = 1; while (i < S.length - 1 && S[i][2] < q) i++; const f = Math.max(0, Math.min(1, (q - S[i - 1][2]) / (S[i][2] - S[i - 1][2] || 1))), k = (a, b) => a + (b - a) * f; return { y: g.position.y + k(S[i - 1][1], S[i][1]) * g.scale.y, rx: k(W[i - 1][0], W[i][0]) * g.scale.x, ry: k(W[i - 1][1], W[i][1]) * g.scale.y }; };
  // (NOTES 436) something held in the mouth: a group on the line between the lips, x across from the middle, facing straight out of the face there; in a beard, where it comes out of it
  const inLips = (x, bearded) => { const bare = BE === 'none', P = bare ? faceAt(x / 19, lipY(x)) : bearded, g = grp(head, P[0], P[1], P[2]); g.rotation.order = 'YXZ'; g.rotation.y = bare ? x / 14 : 0; return g; };
  const strapR = (c) => wrapSurf(head, 'estr' + c, rowsOf(17, 21.4, 0.8), 64, (th, y) => { const H = headPt(th, y, 0.4 + 0.9 * Math.sin(((y - 17) / 4.4) * Math.PI)); return [H[0], y, H[2]]; }, () => c);
  // (NOTES 609) the ribbon of a mask: round the head, under the skin where the mask is, and tied in a bow behind
  const ribbonR = (c) => {
    wrapSurf(head, 'eribb' + c, rowsOf(16.7, 18.8, 0.7), 64, (th, y) => { const H = headPt(th, y, 0.45), I = H[2] > 12.5 ? headPt(th, y, -1.6) : H; return [I[0], y, I[2]]; }, () => c); let z = 0; for (let i = 0; i < 64; i++) z = Math.min(z, headPt(i / 64 * Math.PI * 2, 17.7, 0.5)[2]);
    KIT.toy(head, 'mbow' + c + z.toFixed(1), (T) => { const d = new THREE.Color(c).multiplyScalar(0.82).getHex(); for (const s of [-1, 1]) { T.loft('c', [[s * 0.4, 17.7, z - 0.2], [s * 3.2, 19.5, z - 1.5], [s * 6.4, 19.4, z - 1.3], [s * 7.0, 17.6, z - 0.9], [s * 4.0, 16.7, z - 1.0], [s * 0.4, 17.4, z - 0.5]], () => [1.1, 0.3], c, { pw: 0.55, step: 0.7 }); T.loft('c', [[s * 0.3, 17.3, z - 0.5], [s * 2.0, 14.0, z - 1.3], [s * 3.9, 10.4, z - 0.6]], () => [1.05, 0.26], d, { pw: 0.55, step: 0.8 }); } T.dome('c', [0, 17.55, z - 0.5], [0, 0, -1], 1.5, 1.2, d); });
  };
  switch (F.id) {
    case 'clown': if (R.noseG) { const T = R.noseTip; add(R.noseG, G.ball, F.a, 16.4, 16, 15, T[0], T[1] + 1, T[2] - 2.4, 0.2); } break;   // a red ball over the end of the nose, whatever nose
    case 'straw': { const h = inLips(-2.8, [-8, 4, 24]), g = grp(h, 0, 0, -1.6); g.rotation.x = PI / 2 - 0.2; g.rotation.z = 0.35; add(g, G.cyl, F.a, 1.3, 27, 1.3, 0, 13.5, 0);   // a stalk of wheat in the corner of the mouth
      add(g, G.ball, shade(F.a, 1.05), 3, 9, 3, 0, 29, 0); for (let k = 0; k < 6; k++) { const m = add(g, G.ball, shade(F.a, 0.92), 2, 3.4, 1.6, (k % 2 ? 1.6 : -1.6), 25.5 + Math.floor(k / 2) * 3, 0.4); m.rotation.z = k % 2 ? -0.5 : 0.5; } break; }
    case 'cigar': { const nb = BE === 'none', g = inLips(2.8, [8, 3.2, 17]), w = nb ? 3.8 : 5; g.rotation.x = -0.1; sweepAB(g, 'cig' + nb + F.a, nb ? [[0, 0, -2], [0, 0, 6], [0, 0, 15]] : [[0, 0, -6], [0, 0, 6], [0, 0, 18]], (t) => { const k = w * 0.5 * cprof([[0, 0.66], [0.16, 0.92], [0.5, 1.04], [1, 0.94]], t); return [k, k]; }, () => F.a, -1e9, 0.5);   // drawn in a little where the lips have it
      const e = nb ? 15 : 18; add(g, G.cyl, 0xb8b0a4, w * 0.9, 1.6, w * 0.9, 0, 0, e + 0.4).rotation.x = PI / 2; add(g, G.ball, F.b, w * 0.8, w * 0.8, 2.2, 0, 0, e + 1, 1.6); break; }
    case 'pipe': { const nb = BE === 'none', g = inLips(2.4, [6, 4.6, 19]), z0 = nb ? 0 : 2;   // a bent pipe: a flat bit between the lips, the stem dropping to the bowl, so the mouth shows over it
      sweepAB(g, 'pps' + nb + F.a, [[0, 0, nb ? -2 : -8], [0, 0.1, 3 + z0], [0, -1.4, 8 + z0], [0, -4.6, 12 + z0], [0, -6.4, 14.6 + z0]], (t) => [cprof([[0, 1.5], [0.25, 1.25], [0.6, 1.2], [1, 1.7]], t), cprof([[0, 0.75], [0.25, 0.9], [0.6, 1.15], [1, 1.7]], t)], () => shade(F.a, 0.72), -1e9, 0.6);
      const b = grp(g, 0, -4, 17.4 + z0); b.rotation.x = -0.12; clothRing(b, 'ppb' + F.a, [[0, -4.8], [2.4, -4.5], [3.6, -2.8], [4, 0], [3.8, 2.6], [3.5, 3.8], [2.8, 3.9], [2.7, 2.9], [0, 2.9]], false, (t, ph, i) => (i >= 6 ? 0x1c1a20 : i === 5 ? shade(F.a, 1.25) : F.a)); add(b, G.ball, F.b, 4.4, 1.8, 4.4, 0, 3.1, 0, 1.4); break; }
    default: if (eyeW && H.id !== 'blasthood') {   /* (a hood with a window in it covers all of that) */ const g = R.noseG; R.eyeM = KIT.toy(head, ['ew', F.id, F.a, F.b, NS.id, g.position.y.toFixed(1), g.scale.x.toFixed(2), cheekK.toFixed(2), F.id === 'monocle' ? HC : ''].join(':'), (T) => eyewear(T, { id: F.id, a: F.a, b: F.b, skin: skinAt, nose: noseAt, hair: HC, fem: !!FM })); if (STRAPPED.includes(F.id)) strapR(F.id === 'spyglass' ? F.b : F.a); if (F.id === 'mothmask') ribbonR(0xb84a5a); } break;
  }
  // ---- the hat. It sits at the top of the nose and hides everything above it.
  const HA = HCI.c !== undefined ? HCI.c : H.a, HB = H.b, HO = H.id === 'blasthood' ? null : hatOver(F.id, H.id), hat = R.hat = grp(head, 0, HO ? HO.y : 21, HO ? HO.z : 0); if (HO) hat.rotation.set(-HO.back, 0, HO.side);
  const hh = 1 + 0.4 * SV.hatH, flop = 1 + SV.hatF, brimW = 6 + 7 * (SV.brim + 1);
  const colOf = (i, n) => (HP === 'stripes' ? (i % 2 ? HB : HA) : HP === 'dip' && i >= n - 2 ? HB : HA);
  // A soft crown swept up a spine that leans as it rises: p0 is where it stands, bend(i) how much each of n lengths of it
  // tips. One smooth piece of cloth (clothTube), coloured per length so stripes and dipped tips keep their old layout.
  const banded = HP === 'band' && ['gnome', 'straight', 'curl', 'stocking', 'wizard', 'halo'].includes(H.id);
  const cone = (h, n, r0, r1, bend, p0 = [0, 0, 0], col = colOf, band = banded, soft = true) => {
    const p = new THREE.Vector3(p0[0], p0[1], p0[2]), q = new THREE.Quaternion(), up = new THREE.Vector3(), L = h / n, pts = [p.toArray()];
    for (let i = 0; i < n; i++) { const b = bend(i); q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(b[0], 0, b[1]))); up.set(0, 1, 0).applyQuaternion(q); p.addScaledVector(up, L); pts.push(p.toArray()); }
    const bs = [4.5 / h, 11.5 / h], inBand = (s) => band && s > bs[0] && s < bs[1];
    const radAt = (s) => (r0 + (r1 - r0) * s) * (inBand(s) ? 1.035 : 1), colAt = (s) => (inBand(s) ? HB : col(Math.min(n - 1, Math.floor(s * n)), n));
    const edges = []; for (let i = 1; i < n; i++) edges.push(i / n); if (band) edges.push(...bs);
    const key = 'hat' + JSON.stringify([pts.map((v) => v.map((x) => Math.round(x * 10))), r0, r1, n, Array.from({ length: n }, (_, i) => col(i, n)), band && HB]);
    // the felt sags: it spreads a little where it stands on the brim, bellies over it, and rucks up in uneven folds; a seam runs up the back
    const mod = (s, ph) => 1 + 0.055 * Math.exp(-((s / 0.05) ** 2)) + 0.04 * Math.exp(-(((s - 0.2) / 0.12) ** 2)) + 0.026 * Math.sin(2 * ph + s * 9) * Math.min(1, s * 5) + 0.03 * Math.sin(s * 34 + 1.6 * Math.sin(ph * 2 + 1)) * sstep(0.1, 0.3, s) * (1 - sstep(0.75, 0.95, s)) * (0.5 + 0.5 * Math.sin(ph * 1 + 2.2)) - 0.03 * Math.exp(-(((ph - PI * 1.5) / 0.07) ** 2)) * (1 - sstep(0.7, 0.9, s));
    const T = clothTube(hat, key, pts, radAt, colAt, edges, soft ? mod : null);
    if (band) { const B = T.surf(8 / h, new THREE.Vector3(0, 0, 1)), m = add(hat, G.box, 0xc9a43a, 8, 6, 2, B.p.x, B.p.y, B.p.z); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), B.n); }   // the buckle on the band
    return T;
  };
  // a felt brim turned round the base, its edge rolled and gently waved
  const brim = (r0, e = brimW) => { const R = r0, E = e;
    clothRing(hat, 'brim' + [R, E, HA].join('/'), [[R - 3, 5], [R - 3, -1.8], [R + 0.6, -3.4], [R + E * 0.55, -3.8], [R + E - 1, -3], [R + E + 1.8, -0.4], [R + E + 1.6, 2.6], [R + E - 0.8, 4], [R + E - 3.2, 2.6], [R + E * 0.45, 1.2], [R + 1.2, 2.2], [R + 0.4, 4.4]], true,
      (t, ph, i) => shade(HA, i >= 1 && i <= 3 ? 0.74 : i >= 4 && i <= 7 ? 0.95 : i === 8 || i === 9 ? 0.88 : 1), (t, ph, i) => { const k = i >= 3 && i <= 9 ? 1 : i === 2 || i === 10 ? 0.4 : 0; return [k * 0.9 * Math.sin(3 * ph + 2), k * (1.5 * Math.sin(3 * ph + 0.6) + 0.7 * Math.sin(5 * ph + 1) - 1.6 * Math.max(0, -Math.cos(ph)))]; }); };   // a soft roll of felt round the edge, lower at the back
  // spots, stars and patches sewn onto the lower crown, each laid flat on the cloth where it sits
  const scatter = (T, sMax) => {
    if (!['spots', 'stars', 'patches'].includes(HP) || !T.surf) return;
    for (let k = 0; k < 11; k++) { const a = k * 2.4 + 0.4, S = T.surf(0.1 + (((k * 7) % 5) / 4) * (sMax - 0.1), new THREE.Vector3(Math.sin(a), 0, Math.cos(a))), g = grp(hat, S.p.x, S.p.y, S.p.z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), S.n);   // laid flat on the cloth
      if (HP === 'spots') add(g, G.cyl, HB, 7.4, 0.8, 7.4, 0, 0, 0).rotation.x = PI / 2;   // a flat disc (a squashed ball would shade like a bead)
      else if (HP === 'stars') for (let j = 0; j < 5; j++) add(g, G.cone, 0xffcd5a, 2.6, 4.4, 1.2, Math.sin(j * 1.2566) * 2.4, Math.cos(j * 1.2566) * 2.4, 0.5).rotation.z = -j * 1.2566;
      else { const m = rbox(g, k % 2 ? HB : shade(HA, 0.72), 7.4, 6.6, 1.4, 0, 0, -0.1, 0.6); m.rotation.z = (k % 3 - 1) * 0.3; } }
  };
  // a stiff curved bill out over the nose: how far it runs, how wide round the brow
  const bill = (c, len, wide) => shell(hat, null, 'bill' + [c, len, wide].join(':'), 32, 10, (u, v) => { const a = u * wide, r = R0 - 0.8 + v * len * (1 - 0.42 * u * u), e = Math.min((1 - Math.abs(u)) * 1.4, v * 4 + 0.2, (1 - v) * 2.4); return [Math.sin(a) * r, 1.2 - v * v * 2.4 - 3.4 * u * u * v, Math.cos(a) * r * 0.92, 0, 1, 0.06, 1.7 * Math.sqrt(Math.max(0, Math.min(1, e * 4))), v > 0.86 ? shade(c, 0.8) : c]; });
  let tipAt = null;
  const R0 = 25.5;
  switch (H.id) {
    // ---- the wardrobe update's hats
    case 'beret': { const g = grp(hat, -2.5, 0.6, 0); g.rotation.z = 0.2; g.rotation.x = -0.06;   // a soft flat beret pulled to one side, a little stalk on top
      clothRing(g, 'beret' + HA, [[R0 - 0.6, -1.2], [R0 + 1.6, 2], [R0 + 7, 5.2], [R0 + 11, 8.2], [R0 + 10.4, 11], [R0 + 4.6, 13.2], [R0 - 6, 14.4], [0, 14.8]], false,
        (t, ph, i) => shade(HA, i === 0 ? 0.78 : 0.94 + 0.06 * Math.cos(ph * 2)), (t, ph, i) => [i >= 3 && i <= 5 ? 1.2 * Math.sin(3 * ph + 0.5) : 0, i >= 4 ? 0.7 * Math.sin(2 * ph) : 0]);
      add(g, G.cyl, shade(HA, 0.7), 2.6, 6, 2.6, 0, 17, 0); break; }
    case 'tricorn': {   // a felt crown; the brim turned up into three walls pinned to it, the corners pushed out to points (one at the front) and lower than the walls, gold lace along the top
      add(hat, G.dome, HA, 50, 40 * hh, 46, 0, 1, 0);
      clothRing(hat, 'tric2' + [HA, HB, Math.round(hh * 20)].join(':'), [[R0 - 1, 1.6], [R0 + 4, 0.4], [R0 + 9, 1.4], [R0 + 11, 8], [R0 + 12, 18], [R0 + 12.4, 22], [R0 + 11.8, 23.4], [R0 + 10.6, 18], [R0 + 10, 8], [R0 + 7, 3.6], [R0 + 3, 2.6]], true,
        (t, ph, i) => (i >= 5 && i <= 6 ? HB : shade(HA, i <= 2 ? 0.84 : 0.95)),
        (t, ph, i) => { const c = Math.cos(3 * ph), out = Math.max(0, c) ** 2, k = i >= 2 ? (i === 2 || i === 10 ? 0.5 : 1) : 0; return [k * 8 * out, i >= 4 && i <= 7 ? -6 * c : 0]; });
      break; }
    case 'bucket': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 21 * hh;   // a soft round crown, a stitched band, a brim that slopes down all round
      clothRing(hat, 'bkc' + K, [[R0 + 0.6, -0.4], [R0 + 1.6, 8], [R0 + 0.6, top * 0.8], [R0 - 4, top], [R0 - 12, top + 1], [0, top + 1.4]], false, (t, ph, i) => shade(HA, i === 1 ? 0.92 : 1));
      clothRing(hat, 'bkb' + K, [[R0 + 1.2, 3], [R0 + 1.2, 0], [R0 + 7, -2.6], [R0 + 13, -5.4], [R0 + 13.6, -4.4], [R0 + 8, -1.4], [R0 + 2.2, 2.8]], true, (t, ph, i) => shade(HA, i >= 3 && i <= 4 ? 0.8 : 0.94), (t, ph, i) => [0, i >= 3 && i <= 4 ? 0.8 * Math.sin(4 * ph) : 0]);
      clothRing(hat, 'bkn' + K, [[R0 + 1.6, 1.2], [R0 + 2, 5.6], [R0 + 1.4, 5.8], [R0 + 1, 1]], true, () => HB);
      break; }
    case 'kettle': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 28 * hh;   // a steel kettle helm: a round bowl, a wide brim sloping down, rivets round the join
      clothRing(hat, 'ktc' + K, [[R0 + 1, -0.5], [R0 + 1.4, top * 0.45], [R0 - 2, top * 0.8], [R0 - 9, top * 0.97], [0, top]], false, (t, ph) => shade(HA, 0.88 + 0.12 * Math.cos(ph - 0.6)));
      clothRing(hat, 'ktb' + K, [[R0 + 0.6, 2.4], [R0 + 0.6, 0], [R0 + 8, -3], [R0 + 15, -5.2], [R0 + 15.6, -4], [R0 + 8, -1.4], [R0 + 1.6, 2.6]], true, (t, ph, i) => shade(HA, i >= 3 && i <= 4 ? 0.68 : 0.84));
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; add(hat, G.ball, HB, 3, 3, 3, Math.sin(a) * (R0 + 1.6), 3.4, Math.cos(a) * (R0 + 1.6) * 0.92); }
      add(hat, G.ball, shade(HA, 1.1), 6, 4, 6, 0, top - 0.6, 0); break; }
    case 'pith': { const g = grp(hat, 0, 0, 0); g.scale.set(1, 1, 1.12); const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 31 * hh;   // a pith helmet: a tall rounded crown in six panels, a narrow brim, a band, a vent on top
      clothRing(g, 'phc' + K, [[R0 + 1, -0.5], [R0 + 1.2, 6], [R0 - 0.5, top * 0.55], [R0 - 7, top * 0.85], [R0 - 16, top * 0.98], [0, top]], false, (t, ph, i) => shade(HA, Math.abs(Math.sin(ph * 3)) < 0.045 && i >= 2 ? 0.84 : 1));
      clothRing(g, 'phb' + K, [[R0 + 0.5, 2.6], [R0 + 0.5, 0], [R0 + 6, -2.2], [R0 + 11, -3.6], [R0 + 11.4, -2.6], [R0 + 6, -0.8], [R0 + 1.5, 2.8]], true, (t, ph, i) => shade(HA, i >= 3 && i <= 4 ? 0.84 : 0.95));
      clothRing(g, 'phn' + K, [[R0 + 1.5, 2], [R0 + 1.7, 7.4], [R0 + 1.2, 7.6], [R0 + 1, 2]], true, () => HB);
      add(g, G.cyl, shade(HA, 0.9), 7, 3, 7, 0, top + 0.6, 0); break; }
    case 'chef': { const K = [HA, HB, Math.round(hh * 20)].join(':'), H2 = 38 * hh;   // a chef's toque: a starched band, a tall pleated crown, a puffed top
      clothRing(hat, 'chb' + K, [[R0 + 1, -0.6], [R0 + 1.4, 9], [R0 + 0.6, 9.4], [R0 + 0.4, -0.4]], true, () => HB);
      clothRing(hat, 'chc' + K, [[R0, 8], [R0 + 2, H2 * 0.5], [R0 + 5, H2 * 0.88], [R0 + 9, H2 + 5], [R0 + 8, H2 + 11], [R0, H2 + 14], [R0 - 12, H2 + 15.4], [0, H2 + 14.6]], false,
        (t, ph, i) => shade(HA, 0.9 + 0.1 * Math.cos(ph * 14)), (t, ph, i) => [i >= 1 && i <= 2 ? 0.8 * Math.cos(ph * 14) : i >= 3 && i <= 5 ? 2.2 * Math.cos(ph * 7) : 0, i >= 4 ? 1.4 * Math.sin(ph * 5) : 0]);
      break; }
    case 'propeller': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 25 * hh;   // a cap in six panels of two colours, a little propeller on top
      clothRing(hat, 'ppc' + K, [[R0 + 0.8, -0.6], [R0 + 1.2, 6], [R0 - 0.5, top * 0.6], [R0 - 7, top * 0.88], [R0 - 15, top * 0.98], [0, top]], false, (t, ph) => (Math.floor(((ph + 0.26) / (Math.PI * 2)) * 6) % 2 ? HB : HA));
      bill(shade(HA, 0.8), 13, 0.9);   // a short bill
      const p = R.prop = grp(hat, 0, top - 0.5, 0); add(p, G.cyl, 0xc9a43a, 3.6, 7, 3.6, 0, 3, 0); add(p, G.ball, 0xc9a43a, 5, 5, 5, 0, 7.4, 0);
      for (const sg of [-1, 1]) { const b = add(p, G.box, sg > 0 ? 0xc8211b : 0x2a6ad0, 24, 1.2, 6, sg * 13, 7.2, 0); b.rotation.x = sg * 0.35; }
      break; }
    case 'crooked': { const W = R0 + 15 + brimW;   // a wide brim and a tall crown that kinks one way, then back, then droops
      clothRing(hat, 'crb' + [W, HA].join('/'), [[R0 - 4, 4], [R0 - 4, 0], [R0 + 2, -0.6], [W * 0.75, -0.8], [W - 0.6, -1.2], [W + 0.6, 0], [W - 0.2, 1.2], [W * 0.75, 0.8], [R0 + 2, 2.2]], true,
        (t, ph, i) => shade(HA, i >= 4 && i <= 6 ? 0.86 : 1), (t, ph, i) => [0, (i >= 3 && i <= 7 ? 1 : 0) * 1.4 * Math.sin(2 * ph + 0.4)]);
      tipAt = cone(98 * hh, 8, R0 - 2, 2, (i) => (i === 3 ? [-0.32, 0.22] : i === 5 ? [0.42, -0.34] : i >= 6 ? [0.22 * flop, -0.08] : [0, 0]), [0, 0, 0], colOf, true); scatter(tipAt, 0.3); break; }
    case 'deerstalker': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 23 * hh;   // a check cap, a bill front and back, the ear flaps tied up over the crown
      clothRing(hat, 'dsc' + K, [[R0 + 0.8, -0.6], [R0 + 1.2, 6], [R0 - 0.5, top * 0.62], [R0 - 7, top * 0.88], [R0 - 15, top * 0.98], [0, top]], false,
        (t, ph) => ((Math.floor(ph * 3.82) + Math.floor(t * 5)) % 2 ? HA : shade(HA, 0.78)));
      for (const fz of [1, -1]) shell(hat, null, 'dsb' + K + fz, 20, 6, (u, v) => { const a = u * 0.85 + (fz < 0 ? Math.PI : 0), r = R0 + 1 + v * 9.5, e = Math.min(1 - Math.abs(u), (1 - v) * 3);
        return [Math.sin(a) * r, 0.6 - v * 2.6, Math.cos(a) * r * 0.92, 0, 1, 0, 1.3 * Math.sqrt(Math.max(0, Math.min(1, e * 4))), shade(HA, 0.84)]; });
      for (const sg of [-1, 1]) { const f = add(hat, G.box, shade(HA, 0.92), 2.2, 13, 15, sg * (R0 - 2.6), top * 0.58, 0); f.rotation.z = sg * 0.5; }
      for (const sg of [-1, 1]) add(hat, G.ball, HB, 6, 2.6, 4, sg * 3.4, top + 0.4, 0); add(hat, G.ball, HB, 3, 3, 3, 0, top + 0.6, 0);
      break; }
    case 'trapper': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 23 * hh;   // a leather crown, a shaggy fur rim, fur ear flaps hanging down
      clothRing(hat, 'tpc' + K, [[R0 + 0.8, 4], [R0 + 1.2, 9], [R0 - 1, top * 0.72], [R0 - 8, top * 0.93], [R0 - 15, top], [0, top + 0.6]], false, (t, ph) => shade(HA, 0.92 + 0.08 * Math.cos(ph * 4)));
      clothRing(hat, 'tpf' + K, [[R0 - 0.5, 9.5], [R0 - 0.5, -1.5], [R0 + 3.5, -2.5], [R0 + 5.5, 1.5], [R0 + 5.8, 6], [R0 + 4.6, 9.8], [R0 + 1.5, 11]], true,
        (t, ph, i) => shade(HB, 0.84 + 0.16 * Math.cos(ph * 23 + i)), (t, ph, i) => [i >= 2 && i <= 5 ? 0.7 * Math.cos(ph * 23 + i * 1.7) : 0, 0]);
      for (const sg of [-1, 1]) { const g = grp(hat, sg * (R0 + 3.4), -2, -2); g.rotation.z = sg * 0.2; sweepAB(g, 'tpe' + sg + HB, [[0, 5, 0], [sg * 2, -6, 0], [sg * 1, -20, 1]], (t) => [cprof([[0, 3], [0.5, 4.6], [1, 3]], t), cprof([[0, 8], [0.6, 9.4], [1, 6]], t)], (t, q) => shade(HB, 0.86 + 0.14 * Math.cos(q.z * 2.4 + q.y * 1.1)), -1e9, 0.8); sweep(g, HA, [[sg * 1, -21, 1], [sg * 1.6, -26, 1.4], [sg * 1, -31, 1]], [[0.9, 0.9], [0.9, 0.9], [1.4, 1.4]]); }
      break; }
    case 'nest': {   // a nest of twigs on the head, three eggs in it, and a little bird perched on its rim
      add(hat, G.dome, shade(HA, 0.6), 52, 9, 48, 0, -1, 0);
      clothRing(hat, 'nst' + HA, [[R0 - 2, 1], [R0 + 3, -1], [R0 + 9, 3], [R0 + 10, 9], [R0 + 6, 12], [R0 + 1, 10], [R0 - 1, 6]], true,
        (t, ph, i) => shade(HA, 0.72 + 0.28 * Math.abs(Math.sin(ph * 19 + i * 2))), (t, ph, i) => [1.3 * Math.sin(ph * 13 + i * 1.3), 0.9 * Math.cos(ph * 11 + i)]);
      for (let k = 0; k < 14; k++) { const a = k * 0.449 * Math.PI, r = R0 + 4 + (k % 3) * 2.4, st2 = add(hat, G.box, shade(HA, 0.8 + (k % 4) * 0.07), 1.4, 1.4, 16, Math.sin(a) * r, 6 + (k % 4) * 1.6, Math.cos(a) * r * 0.92); st2.rotation.y = a + 1.2; st2.rotation.x = k % 2 ? 0.3 : -0.25; }
      for (let k = 0; k < 3; k++) add(hat, G.ball, 0xcfe4ec, 7, 9, 7, -9 + k * 7, 5.5, -5 + (k % 2) * 5);
      { const b = grp(hat, 12, 10, 17); b.rotation.y = -0.6; add(b, G.ball, HB, 13, 11, 15, 0, 5, 0); add(b, G.ball, HB, 9, 9, 9, 0, 12, 6); add(b, G.ball, 0xf2e8d5, 9, 7, 6, 0, 3.5, 4.5);
        add(b, G.cone, 0xe8a83a, 3, 5, 3, 0, 12, 11.5).rotation.x = Math.PI / 2; add(b, G.box, shade(HB, 0.7), 5, 1.4, 9, 0, 7, -9).rotation.x = -0.4;
        for (const sg of [-1, 1]) add(b, G.ball, 0x140d12, 1.6, 1.6, 1.6, sg * 3.4, 13.4, 9.4); }
      break; }
    case 'flowers': {   // a crown of woven green with flowers round it, over their own hair
      add(hat, G.dome, shade(HC, 0.92), 53, 28 * hh, 49, 0, 0, 0);
      clothRing(hat, 'flw' + HA, [[R0 + 0.5, 1], [R0 + 3, -0.5], [R0 + 5.5, 1.5], [R0 + 5.5, 5], [R0 + 3, 7], [R0 + 0.5, 6]], true, (t, ph, i) => shade(HA, 0.8 + 0.2 * Math.cos(ph * 17 + i)), (t, ph, i) => [0.8 * Math.sin(ph * 17 + i), 0]);
      const FC = [0xf6f0e0, 0xf6d04a, HB, 0xa070d0, 0x6ab0d8];
      for (let k = 0; k < 11; k++) { const a = (k / 11) * Math.PI * 2, r = R0 + 5, g = grp(hat, Math.sin(a) * r, 4.5 + (k % 2) * 1.5, Math.cos(a) * r * 0.92); g.rotation.y = a; g.rotation.x = -0.45;
        for (let j = 0; j < 5; j++) add(g, G.ball, FC[k % 5], 4.4, 4.4, 1.6, Math.sin(j * 1.2566) * 2.6, Math.cos(j * 1.2566) * 2.6, 0);
        add(g, G.ball, 0xe8b83a, 2.6, 2.6, 2, 0, 0, 0.8); }
      break; }
    case 'gnome': brim(R0); tipAt = cone(78 * hh, 7, R0, 2.4, (i) => [-0.03 * flop * i, 0.085 * flop * i]); scatter(tipAt, 0.42); break;
    case 'halo': brim(R0); tipAt = cone(70 * hh, 6, R0, 2.4, (i) => [-0.03 * flop * i, 0.06 * flop * i]); scatter(tipAt, 0.42); { const m = add(hat, G.tor, HB, 46, 46, 18, tipAt.p.x * 0.4, tipAt.p.y + 24, tipAt.p.z * 0.4, 1.6); m.rotation.x = PI / 2; R.halo = m; } break;   // (NOTES 310) floating clear above the tip
    case 'straight': brim(R0, brimW * 0.6); tipAt = cone(84 * hh, 4, R0, 1.6, () => [0, 0]); scatter(tipAt, 0.38); break;
    case 'curl': brim(R0, brimW * 0.7); tipAt = cone(74 * hh, 8, R0, 2.6, (i) => (i < 3 ? [0, 0] : [0.52 * flop, 0])); scatter(tipAt, 0.25); break;
    case 'stocking': tipAt = cone(112 * hh, 9, R0, 3, (i) => (i < 1 ? [0, 0] : [-0.04, 0.34 * Math.min(flop, 1.25 - 0.15 * SV.hatH)]), [0, 0, 0], colOf, false);   /* however floppy, the tip hangs beside the head, never down over the face */ scatter(tipAt, 0.28);   // a ribbed knit cuff turned up round it
      clothRing(hat, 'cuff' + HB, [[R0 - 2, 9], [R0 - 2, -1.4], [R0 + 1.6, -1.8], [R0 + 3.2, 0.6], [R0 + 3.6, 4], [R0 + 3.2, 7.6], [R0 + 1.4, 9.4]], true, (t, ph) => shade(HB, 0.84 + 0.16 * Math.cos(30 * ph)), (t, ph, i) => [i >= 2 && i <= 5 ? 0.45 * Math.cos(30 * ph) : 0, 0]); break;
    case 'wizard': { const W = R0 + 14 + brimW;   // a wide soft brim that droops and waves toward its edge
      clothRing(hat, 'wbrim' + [W, HA].join('/'), [[R0 - 4, 4], [R0 - 4, 0], [R0 + 2, -0.6], [W * 0.75, -1.2], [W - 0.6, -1.6], [W + 0.6, -0.4], [W - 0.2, 0.9], [W * 0.75, 0.6], [R0 + 2, 2.2]], true, (t, ph, i) => shade(HA, i >= 4 && i <= 6 ? 0.9 : 1),
        (t, ph, i) => { const k = i >= 3 && i <= 7 ? (i === 3 || i === 7 ? 0.55 : 1) : 0; return [0, -k * (2.6 + 1.8 * Math.sin(3 * ph + 0.6))]; });
      tipAt = cone(76 * hh, 6, R0 - 1.5, 2.2, (i) => (i === 3 ? [-0.5 * flop, 0.2] : i > 3 ? [-0.12 * flop, 0.05] : [0, 0])); scatter(tipAt, 0.4); break; }
    case 'jester': add(hat, G.dome, HB, 53, 30, 49, 0, 0, 0); add(hat, G.cyl, HA, 54, 6, 50, 0, 3, 0); for (const s of [-1, 1]) { const t = cone(54 * hh, 6, 14, 2, (i) => [0, -s * (i === 0 ? 0.6 : 0.24 * flop)], [s * 8, 6, 0], () => (s > 0 ? HA : HB), false); add(hat, G.ball, 0xffcd5a, 8, 8, 8, t.p.x, t.p.y, t.p.z); add(hat, G.ball, 0x3a2a22, 2.4, 2.4, 2.4, t.p.x, t.p.y - 3.4, t.p.z + 1.4); } break;
    case 'mushroom': { const Hh = 25 * hh, P = []; for (let k = 0; k <= 12; k++) { const e = (k / 12) * (Math.PI / 2); P.push([k === 12 ? 0 : 42 * Math.cos(e), 1 + Hh * Math.sin(e)]); }   // a smooth turned cap
      clothRing(hat, 'mush' + [HA, Math.round(hh * 20)].join(':'), P, false, () => HA);
      add(hat, G.cyl, 0xf2e8d5, 82, 3.4, 76, 0, 1, 0); add(hat, G.tor, HA, 84, 78, 12, 0, 2, 0).rotation.x = PI / 2;
      for (let k = 0; k < 9; k++) { const a = k * 2.4, e = 0.35 + (k % 3) * 0.26, p = new THREE.Vector3(42 * Math.cos(e) * Math.sin(a), 1 + Hh * Math.sin(e), 38.64 * Math.cos(e) * Math.cos(a)), n = new THREE.Vector3(p.x / 1764, (p.y - 1) / (Hh * Hh), p.z / 1493).normalize(), d = 13 - (k % 3) * 2;
        const g = grp(hat, p.x, p.y, p.z); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); add(g, G.cyl, HB, d, 1, d, 0, 0, 0.2).rotation.x = PI / 2; }   // spots lying flat on it
      break; }
    case 'acorn': add(hat, G.dome, HA, 58, 44 * hh, 54, 0, 0, 0); add(hat, G.cyl, shade(HA, 0.8), 60, 5, 56, 0, 2.5, 0); for (let k = 1; k < 4; k++) { const e = k * 0.36, m = add(hat, G.tor, HB, 58 * Math.cos(e), 54 * Math.cos(e), 16, 0, 22 * hh * Math.sin(e), 0); m.rotation.x = PI / 2; } { const st = add(hat, G.cyl, HB, 5, 10, 5, 2, 22 * hh + 3, 0); st.rotation.z = -0.3; add(hat, G.ball, 0x4f8a3a, 14, 2.4, 8, 9, 22 * hh + 6, 0).rotation.z = 0.3; } break;
    case 'pot': { const top = 34 * hh, K = [HA, HB, Math.round(hh * 20)].join(':');   // an upturned cooking pot: a rolled lip, straight sides with a dent, a flat bottom, riveted handles
      clothRing(hat, 'pot' + K, [[R0 + 0.4, -1.4], [R0 + 3.4, -1.6], [R0 + 4.2, 0.4], [R0 + 3, 2], [R0 + 1.4, 2.6], [R0 + 1.6, 8], [R0 + 1.4, top * 0.6], [R0 + 0.6, top - 5], [R0 - 1.6, top - 1], [R0 - 5, top], [0, top]], false, (t, ph, i) => shade(HA, i <= 3 ? 0.8 : i >= 8 ? 1.08 : 1), (t, ph, i) => [i >= 5 && i <= 7 ? -3 * Math.exp(-(((ph - 0.9) / 0.35) ** 2)) * (i === 6 ? 1 : 0.4) : 0, 0]);
      for (const s of [-1, 1]) { const g = grp(hat, s * (R0 + 1.4), top * 0.62, 0); sweep(g, HB, [[0, 4, -7], [s * 6, 4.6, -6], [s * 8.4, 5, 0], [s * 6, 4.6, 6], [0, 4, 7]], [[1.8, 1.8], [2, 2], [2, 2], [2, 2], [1.8, 1.8]], { ref: [0, 1, 0] }); for (const z of [-7, 7]) add(g, G.ball, shade(HB, 1.3), 4, 4, 4, 0, 4, z); }
      break; }
    case 'horns': add(hat, G.dome, HA, 47, 44 * hh, 43.4, 0, -1.4, 0); add(hat, G.cyl, 0xc9a43a, 48.6, 5, 45, 0, 0.6, 0); add(hat, G.dome, 0xc9a43a, 5, 44 * hh + 1.6, 45, 0, -1.4, 0);   // (NOTES 312) a snug steel cap down to the brow, a brass rim and a ridge over the top
      for (const s of [-1, 1]) { const h = add(hat, G.cone, HB, 11, 28, 11, s * 28.4, 13, 0); h.rotation.z = -s * 0.8; add(hat, G.cyl, 0xc9a43a, 12, 4, 12, s * 22.4, 8, 0).rotation.z = -s * 0.8; } break;
    case 'visor': { const K = [HA, HB, Math.round(hh * 20)].join(':');   // bare hair, an elastic band and a green eyeshade
      add(hat, G.dome, shade(HC, 0.92), 52, 26 * hh, 48, 0, 2, 0); clothRing(hat, 'vsb' + K, [[R0 + 0.6, -1], [R0 + 2.2, 0], [R0 + 2.2, 6], [R0 + 0.6, 7]], true, () => HB); bill(HA, 15, 0.98); break; }
    case 'cowboy': case 'whitehat': {
      // (NOTES 312) drawn a size down and a little lower so it sits on the head, with a dark sweatband closing the gap under the brim
      const cg = grp(hat, 0, -2.4, 0); cg.scale.set(0.86, 1, 0.86);
      clothRing(cg, 'cwsb' + HA, [[21.4, 0.4], [24, 0.6], [27.8, 1.0]], false, () => shade(HA, 0.55));
      // one felt surface, the way a hat is blocked: under the brim, round its bound edge, over the top of it, up the crown and
      // across the top. The brim curls up at the sides and dips front and back; the crown has its crease down the middle and
      // two pinches at the front; a band sits round the bottom of the crown.
      const P = [[27.6, 1.2], [36, 1.0], [43, 1.5], [45, 2.6], [43.6, 3.7], [36, 3.5], [29.2, 4], [28.8, 5.2], [28.6, 9.4], [28.6, 10.6], [28.2, 17], [27.4, 22.5], [25.6, 26.4], [22, 28.6], [16, 29.8], [9, 30.2], [0, 30.2]];
      const isBand = (i) => i === 7 || i === 8, edge = (i) => i >= 2 && i <= 4;
      clothRing(cg, 'cowboy2' + H.id + HA + HB, P, false, (t, ph, i) => (isBand(i) ? HB : edge(i) ? shade(HA, 0.72) : i <= 1 ? shade(HA, 0.78) : shade(HA, 0.95 + 0.05 * Math.cos(ph))), (t, ph, i) => {
        const x = Math.sin(ph), z = Math.cos(ph), r = P[i][0], y = P[i][1];
        if (i <= 6) { const u = Math.max(0, Math.min(1, (r - 28) / 17)); return [0, (x * x * 11 - z * z * 2.5) * u * u * 1.1]; }   // the brim's curl
        const top = Math.max(0, Math.min(1, (y - 17) / 13)), dx = x * r;
        const crease = -7.5 * Math.exp(-(dx * dx) / 40) * top * Math.max(0.35, 1 - Math.abs(z) * 0.4);
        const pinch = (Math.exp(-Math.pow(ph - 0.62, 2) / 0.05) + Math.exp(-Math.pow(ph - (Math.PI * 2 - 0.62), 2) / 0.05)) * top * -5.5;
        return [pinch, crease + (z > 0 ? -1.2 * top : 0)];
      });
      for (const s of [-1, 1]) add(cg, G.ball, HB, 3.6, 2.6, 2, s * 3.2, 7.8, 28.8);   // the band's knot
      if (H.id === 'whitehat') { for (let k = 0; k < 5; k++) add(cg, G.cone, HB, 3.4, 5, 1.6, 9 + Math.sin(k * 1.2566) * 3.2, 9 + Math.cos(k * 1.2566) * 3.2, 27.4).rotation.z = -k * 1.2566; }   // a little star on the band
      else { const b = add(cg, G.box, 0xc9a43a, 5, 4, 1.4, 10, 9, 27.2); b.rotation.y = 0.36; const q = add(cg, G.cone, 0xf2e8d5, 4.4, 18, 1.6, -27.6, 15, 6); q.rotation.z = 0.28; add(cg, G.cone, 0xc8211b, 2.2, 7, 1.8, -28.8, 21.5, 6).rotation.z = 0.28; }   // a buckle, and a feather tucked in the band
      break; }
    case 'cap': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 23 * hh;   // a trucker cap: a tall foam front with a patch, mesh behind, a curved bill
      clothRing(hat, 'tkc' + K, [[R0 + 1, -1.2], [R0 + 1.4, 5], [R0 + 0.2, top * 0.6], [R0 - 6, top * 0.9], [R0 - 14, top], [0, top + 0.6]], false, (t, ph, i) => { const f = Math.cos(ph) > 0.32; return f ? HB : shade(HA, (Math.floor(ph * 11) + i) % 2 ? 0.86 : 1); }, (t, ph, i) => [i >= 2 && i <= 3 ? 1.6 * Math.max(0, Math.cos(ph)) : 0, i >= 2 ? 2 * Math.max(0, Math.cos(ph)) : 0]);
      bill(HA, 16, 0.95); { const g = grp(hat, 0, top * 0.48, (R0 + 1.6) * 0.92); g.rotation.x = -0.2; rbox(g, HA, 15, 9, 1.6, 0, 0, 0.4, 0.8); add(g, G.dome, HB, 7, 4.4, 1, 0, -0.4, 1.4); add(g, G.box, HB, 2.6, 3, 0.8, 0, -1.8, 1.4); }   // a toadstool on the patch
      add(hat, G.ball, HA, 5.4, 3, 5.4, 0, top + 1, 0); break; }
    case 'bowler': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 27 * hh;   // a hard round crown and a narrow brim curled up at the sides
      clothRing(hat, 'bwc' + K, [[R0 + 0.6, 0], [R0 + 1.2, 6], [R0 + 1, top * 0.5], [R0 - 3, top * 0.8], [R0 - 11, top * 0.97], [0, top]], false, () => HA);
      clothRing(hat, 'bwb' + K, [[R0 - 2, 3], [R0 - 2, -1], [R0 + 5, -1.6], [R0 + 9.6, -0.2], [R0 + 11.4, 2.4], [R0 + 10.6, 4.2], [R0 + 8.4, 2.6], [R0 + 4, 1], [R0 + 0.6, 2.6]], true, (t, ph, i) => shade(HA, i >= 4 && i <= 5 ? 1.5 : 1), (t, ph, i) => [0, (i >= 3 && i <= 6 ? 1 : 0) * 3 * Math.sin(ph) ** 2]);
      clothRing(hat, 'bwn' + K, [[R0 + 1.2, 1.6], [R0 + 2, 2.4], [R0 + 2, 7.6], [R0 + 1.2, 8.4]], true, () => HB); { const g = grp(hat, R0 + 2, 5, 0); for (const k of [-1, 1]) sweepAB(g, 'bwk' + k + HB, [[0.6, 0, 0], [0.8, 0.4, k * 3], [0.4, 0.4, k * 6]], (t) => [1, 1.4 + 1.8 * t], () => HB, -1e9, 0.4); } break; }
    case 'beanie':   // knitted: a soft crown ribbed all the way up, and a deeper-ribbed cuff folded up round the bottom
      clothRing(hat, 'beanie' + HA, [[26.8, -1], [27.6, 10], [27.4, 14], [26.4, 19], [23.6, 24], [18.6, 28], [11.4, 30.6], [4, 31.6], [0, 31.8]], false, (t, ph, i) => shade(HA, 0.86 + 0.14 * Math.cos(36 * ph)), (t, ph, i) => [i < 7 ? 0.3 * Math.cos(36 * ph) : 0, 0]);
      clothRing(hat, 'bcuff' + HA, [[26.4, 11], [26.4, -1.6], [28.4, -2], [29.4, 1], [29.6, 5], [29.2, 9], [28, 11.4]], true, (t, ph) => shade(HA, 0.72 + 0.2 * Math.cos(28 * ph)), (t, ph, i) => [i >= 2 && i <= 5 ? 0.55 * Math.cos(28 * ph) : 0, 0]);
      add(hat, G.ball, HB, 14, 13, 14, 0, 34.6, 0); break;
    case 'tophat': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 50 * hh;   // a silk topper: drawn in at the waist, flared at the top, its brim curled at the sides
      clothRing(hat, 'thc' + K, [[R0 - 1.4, 0], [R0 - 1.4, 8], [R0 - 2.4, top * 0.45], [R0 - 0.6, top * 0.8], [R0 + 1.6, top - 1.6], [R0 + 0.6, top], [R0 - 5, top - 0.4], [0, top - 0.8]], false, (t, ph, i) => shade(HA, 1 + 0.35 * Math.max(0, Math.cos(ph * 2 - 1)) ** 6));
      clothRing(hat, 'thb' + K, [[R0 - 4, 3], [R0 - 4, -1], [R0 + 4, -1.6], [R0 + 10, -0.4], [R0 + 12, 2], [R0 + 11, 3.6], [R0 + 8, 1.8], [R0 + 3, 0.8], [R0 - 1.4, 2.4]], true, (t, ph, i) => shade(HA, i >= 4 && i <= 5 ? 1.4 : 1), (t, ph, i) => [0, (i >= 3 && i <= 6 ? 1 : 0) * (4 * Math.sin(ph) ** 2 - 0.8)]);
      clothRing(hat, 'thn' + K, [[R0 - 1.2, 1.4], [R0 - 0.2, 2.4], [R0 - 0.4, 10], [R0 - 1.6, 11]], true, () => HB); rbox(hat, 0xffcd5a, 9, 9, 2, 0, 6.4, (R0 + 0.2) * 0.92, 1); rbox(hat, HB, 5, 5, 2.4, 0, 6.4, (R0 + 0.2) * 0.92, 0.6); break; }
    case 'sombrero': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 42 * hh;   // a tall dented crown and a great brim turned up all round, braid and little tassels on its edge
      clothRing(hat, 'soc' + K, [[R0 - 0.6, 1], [R0 - 1, 7], [R0 - 5, top * 0.5], [R0 - 11, top * 0.84], [R0 - 17, top], [R0 - 22, top + 0.6], [0, top]], false, (t, ph, i) => (i === 3 ? HB : shade(HA, 0.95 + 0.05 * Math.cos(ph * 12))), (t, ph, i) => [i >= 2 && i <= 4 ? -2 * Math.max(0, Math.cos(2 * ph)) ** 3 : 0, 0]);
      clothRing(hat, 'sob' + K, [[R0 - 3, 3], [R0 - 3, -1.4], [R0 + 10, -3], [R0 + 24, -0.6], [R0 + 32, 5], [R0 + 34.6, 11], [R0 + 33, 13], [R0 + 29.4, 7.4], [R0 + 22, 2.2], [R0 + 10, 0], [R0, 2.4]], true, (t, ph, i) => (i >= 5 && i <= 7 ? HB : i === 9 ? (Math.floor((ph / (PI * 2)) * 24) % 2 ? HB : HA) : i >= 1 && i <= 4 ? shade(HA, 0.76) : HA), (t, ph, i) => [0, (i >= 3 && i <= 8 ? 1 : 0) * 1.6 * Math.sin(2 * ph + 1.4)]);
      clothRing(hat, 'son' + K, [[R0 - 0.8, 1.6], [R0 + 1, 2.6], [R0 + 0.6, 8], [R0 - 1.4, 9]], true, () => HB);
      for (let k = 0; k < 16; k++) { const a = ((k + 0.5) / 16) * PI * 2; add(hat, G.ball, 0xffcd5a, 4, 4, 4, Math.sin(a) * (R0 + 35), 9.4 + 1.6 * Math.sin(2 * a + 1.4), Math.cos(a) * (R0 + 35) * 0.92); } break; }
    case 'miner': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 25 * hh;   // a hard hat: three ridges over the crown, a short brim, a carbide lamp in its bracket
      clothRing(hat, 'mnc' + K, [[R0 + 1.6, -0.6], [R0 + 2, 6], [R0 + 0.4, top * 0.6], [R0 - 6, top * 0.88], [R0 - 14, top * 0.98], [0, top]], false, (t, ph, i) => HA);
      clothRing(hat, 'mnb' + K, [[R0 + 0.6, 2.8], [R0 + 0.6, -0.8], [R0 + 5, -1.8], [R0 + 8, -1.6], [R0 + 9, 0], [R0 + 7.6, 1.2], [R0 + 2, 2.8]], true, (t, ph, i) => shade(HA, i >= 3 && i <= 5 ? 0.8 : 0.94), (t, ph, i) => [i >= 2 && i <= 5 ? 3 * Math.max(0, Math.cos(ph)) : 0, 0]);
      for (const x of [-8, 0, 8]) sweep(hat, shade(HA, 0.92), [-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((k) => { const e = k * 1.25, c = Math.sqrt(Math.max(0, 1 - (x / (R0 + 1)) ** 2)); return [x, 1 + (top - 0.6) * Math.cos(e) * c, (R0 + 1) * 0.92 * Math.sin(e) * c]; }), Array(7).fill([1.8, 1.8]));
      { const g = grp(hat, 0, 11, (R0 + 0.4) * 0.92); rbox(g, 0x5a5a62, 12, 5, 5, 0, -5, 0, 1.4); const c2 = grp(g, 0, 1, 1); c2.rotation.x = PI / 2; clothRing(c2, 'mnl' + HB, [[5, 0], [6.6, 1], [8, 5], [9.2, 8.4], [8.4, 9], [7, 7], [0, 5.6]], false, (t, ph, i) => (i >= 5 ? 0xfff4d8 : 0xc9a43a)); add(g, G.ball, HB, 9, 9, 5, 0, 1, 8, 1.8); } break; }
    case 'fez': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 32 * hh;   // a felt fez: straight sides tapering to a flat top, a cord from the middle to a tassel at the side
      add(hat, G.dome, shade(HC, 0.92), 52, 12, 48, 0, -1, 0); clothRing(hat, 'fez' + K, [[R0 - 4, 0], [R0 - 3.6, 2.4], [R0 - 4.4, 4], [R0 - 8, top - 2], [R0 - 9.4, top], [R0 - 12, top + 0.4], [0, top]], false, (t, ph, i) => shade(HA, i <= 1 ? 0.84 : 1));
      add(hat, G.ball, HB, 4, 3, 4, 0, top + 1, 0); sweep(hat, HB, [[0, top + 1, 0], [8, top + 1.6, 5], [15.6, top - 0.6, 9.6], [19, top - 9, 11.6]], [[0.9, 0.9], [0.9, 0.9], [0.9, 0.9], [0.9, 0.9]]); add(hat, G.ball, HB, 5, 5, 5, 19, top - 10, 11.6); sweepAB(hat, 'fzt' + K, [[19, top - 10, 11.6], [19.6, top - 16, 12], [19.8, top - 23, 12.2]], (t) => [1.8 + 1.8 * t, 1.8 + 1.8 * t], (t) => shade(HB, 0.86 + 0.14 * t), -1e9, 0.2); break; }
    case 'cone': { const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 64 * hh;   // a rubber traffic cone: a square foot with rounded corners, two reflective bands, scuffed
      rbox(hat, shade(HA, 0.86), 60, 6, 56, 0, 0.6, 0, 3); clothRing(hat, 'tcn' + K, [[R0 + 1, 3], [R0 - 1, 5], [R0 - 5, top * 0.24], [R0 - 9, top * 0.4], [R0 - 12.4, top * 0.55], [R0 - 16, top * 0.7], [R0 - 21, top * 0.94], [2.6, top], [0, top]], false, (t, ph, i) => (i === 3 || i === 5 ? HB : HA)); break; }
    case 'crown': { const K = [HA, HB, Math.round(hh * 20)].join(':'), pk = (ph) => Math.pow(Math.abs(Math.cos(ph * 3)), 1.6), H3 = 13 * hh;   // one band of gold cut into six points, a velvet cap puffed inside it, a jewel under every point and a pearl on it
      clothRing(hat, 'crv' + K, [[R0 - 1, 3], [R0 - 0.4, 10], [R0 - 4, 17 * hh], [R0 - 13, 20 * hh], [0, 19 * hh]], false, (t, ph) => shade(HB, 0.86 + 0.14 * Math.cos(ph * 6)), (t, ph, i) => [i >= 1 && i <= 2 ? 0.9 * Math.cos(ph * 6) : 0, 0]);
      clothRing(hat, 'crg' + K, [[R0 - 0.4, -1], [R0 + 2.6, -1.4], [R0 + 3, 1.2], [R0 + 1.6, 2.4], [R0 + 1.8, 9.4], [R0 + 2.8, 10.4], [R0 + 1.8, 11.4], [R0 + 3.4, 14], [R0 + 1.4, 14], [R0 - 0.2, 8]], true, (t, ph, i) => (i === 2 || i === 5 ? shade(HA, 1.12) : i >= 8 ? shade(HA, 0.8) : HA), (t, ph, i) => (i === 7 || i === 8 ? [2 * pk(ph), H3 * pk(ph)] : [0, 0]));
      for (let k = 0; k < 6; k++) { const a = (k / 6) * PI * 2; add(hat, G.ball, 0xf6f0e6, 5, 5, 5, Math.sin(a) * (R0 + 4.8), 15.4 + H3, Math.cos(a) * (R0 + 4.8) * 0.92); add(hat, G.ball, [0xc8211b, 0x2a6ad0, 0x2aa05a][k % 3], 6, 6, 4.4, Math.sin(a) * (R0 + 1.8), 6, Math.cos(a) * (R0 + 1.8) * 0.92, 0.5).rotation.y = a; const b = a + PI / 6; add(hat, G.ball, 0xf6f0e6, 3, 3, 3, Math.sin(b) * (R0 + 2), 6, Math.cos(b) * (R0 + 2) * 0.92); }
      break; }
    case 'gambler': {   // a gambler's hat: a flat-topped crown, a wide flat brim that turns up at its edge, a band with a card in it
      const ch = 22 * hh, W = R0 + 15 + brimW * 0.6, K = [HA, HB, Math.round(hh * 20), Math.round(W)].join(':');
      clothRing(hat, 'gbc' + K, [[R0 + 0.6, 0], [R0 + 1.2, 6], [R0 + 0.4, ch * 0.7], [R0 - 1, ch - 2], [R0 - 3.4, ch], [R0 - 9, ch + 0.6], [0, ch + 0.9]], false,
        (t, ph, i) => shade(HA, i >= 4 ? 0.94 : 1), (t, ph, i) => [i >= 2 && i <= 4 ? 0.35 * Math.cos(2 * ph) : 0, i >= 4 ? -0.8 * Math.max(0, Math.cos(ph)) : 0]);   // a slight pinch at the front
      clothRing(hat, 'gbb' + K, [[R0 - 2, 3.4], [R0 - 2, -0.4], [R0 + 6, -1.2], [W - 2, -0.6], [W, 1.2], [W + 0.8, 2.8], [W - 0.6, 2.4], [W - 3, 0.6], [R0 + 6, 0.4], [R0 + 0.4, 3.6]], true,
        (t, ph, i) => shade(HA, i >= 3 && i <= 6 ? 0.88 : 1), (t, ph, i) => [0, (i >= 3 && i <= 7 ? 1 : 0) * 1.6 * Math.pow(Math.abs(Math.sin(ph)), 2)]);   // the brim lifts at the sides
      clothRing(hat, 'gbn' + K, [[R0 + 1.4, 1.2], [R0 + 1.6, 7.4], [R0 + 1, 7.6], [R0 + 0.8, 1]], true, (t, ph) => shade(HB, Math.abs(Math.sin(ph * 0.5)) < 0.06 ? 0.7 : 1));
      { const g = grp(hat, (R0 + 1.4) * Math.sin(-0.7), 9.5, (R0 + 1.4) * 0.92 * Math.cos(-0.7)); g.rotation.y = -0.7; g.rotation.z = 0.25;   // a playing card tucked in the band
        rbox(g, 0xf2e8d5, 7.4, 10.4, 0.7, 0, 0, 0.6, 0.8); add(g, G.ball, 0xc8211b, 2.6, 3, 0.8, 0, 0.4, 1.1); add(g, G.cone, 0xc8211b, 2.4, 2.6, 0.8, 0, -1.6, 1.1).rotation.z = Math.PI; }
      break; }
    case 'flatcap': {   // a flat cap: a soft crown cut in panels that slopes forward over a short stiff bill, a button on top
      const g = grp(hat, 0, -1.2, 1.6); g.rotation.x = 0.06; g.scale.set(1.04, 1, 1.12); const K = [HA, HB, Math.round(hh * 20)].join(':');
      clothRing(g, 'fcc' + K, [[R0 + 0.4, -0.6], [R0 + 2, 5], [R0 + 4.4, 10 * hh], [R0 + 3.4, 13 * hh], [R0 - 3, 15.4 * hh], [R0 - 12, 16.4 * hh], [0, 16.8 * hh]], false,
        (t, ph, i) => shade(HA, Math.abs(Math.sin(ph * 4)) < 0.05 && i >= 2 ? 0.74 : 0.96 + 0.04 * Math.cos(ph * 8)),   // eight panels and their seams
        (t, ph, i) => [i >= 2 && i <= 4 ? 2.2 * Math.max(0, Math.cos(ph)) : 0, i >= 3 ? -1.6 * Math.max(0, Math.cos(ph)) : 0]);   // fuller and lower over the brow
      shell(g, null, 'fcb' + K, 30, 8, (u, v) => {   // the bill: a stiff curved half-moon out over the nose
        const a = u * 1.15, r = R0 - 0.6 + v * (11.5 - 4 * u * u), y = 0.6 - v * v * 2.6, x = Math.sin(a) * r, z = Math.cos(a) * r * 0.92, e = Math.min(1 - Math.abs(u), v * 4 + 0.2, (1 - v) * 3);
        return [x, y, z, 0, 1, 0.08, 1.4 * Math.sqrt(Math.max(0, Math.min(1, e * 4))), v > 0.9 ? shade(HA, 0.82) : HA];
      });
      add(g, G.ball, HB, 5.6, 2.6, 5.6, 0, 16.8 * hh + 0.6, 0);
      break; }
    case 'welder': {   // a welder's cap: a close cloth cap in panels, its short bill flipped up, goggles pushed up over the front
      const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 23 * hh;
      clothRing(hat, 'wcc' + K, [[R0 + 0.8, -0.8], [R0 + 1.4, 8], [R0 + 0.6, top * 0.62], [R0 - 3, top * 0.86], [R0 - 11, top - 0.6], [0, top]], false,
        (t, ph, i) => shade(HA, Math.abs(Math.sin(ph * 3)) < 0.06 && i >= 1 ? 0.7 : (Math.floor((ph / (Math.PI * 2)) * 6) % 2 ? 0.92 : 1)));   // six panels, two shades
      shell(hat, HA, 'wcb' + K, 20, 6, (u, v) => { const a = u * 0.9, r = R0 + 1.4, y = 1 + v * 9, x = Math.sin(a) * (r + v * 1.2), z = Math.cos(a) * (r + v * 1.2) * 0.92, e = Math.min(1 - Math.abs(u), (1 - v) * 3); return [x, y, z, Math.sin(a), 0.1, Math.cos(a), 1.3 * Math.sqrt(Math.max(0, Math.min(1, e * 4))), 0.86]; });   // the bill, turned up
      clothRing(hat, 'wcs' + K, [[R0 + 1.6, 10], [R0 + 2, 14.4], [R0 + 1.4, 14.6], [R0 + 1, 9.8]], true, () => HB);   // the goggle strap
      for (const sx of [-1, 1]) { const g = grp(hat, sx * 8.6, 13.6, (R0 + 2.2) * 0.92 * Math.cos(sx * 0.34)); g.rotation.y = sx * 0.34; g.rotation.x = -0.35;   // the goggles: brass cups, dark glass
        const cup = grp(g, 0, 0, 0); cup.rotation.x = Math.PI / 2; clothRing(cup, 'wgc' + HB, [[6.2, 0], [6.6, 3.4], [5.4, 5], [4.4, 5.2], [4.6, 0]], true, (t, ph, i) => (i === 2 || i === 3 ? 0xc9a43a : 0x3a3a40));
        add(g, G.cyl, 0x2a4a5a, 9, 0.6, 9, 0, 0, 5.2, 0.6).rotation.x = Math.PI / 2; }
      add(hat, G.box, HB, 6, 2.6, 2, 0, 13.6, (R0 + 3) * 0.92);   // the bridge between them
      break; }
    case 'boonie': {   // a boonie hat: a soft round crown with a loop band stuffed with leaves, a floppy brim that droops all round
      const ch = 19 * hh, W = R0 + 9 + brimW * 0.55, K = [HA, HB, Math.round(hh * 20), Math.round(W)].join(':');
      clothRing(hat, 'bnc' + K, [[R0 + 0.4, 0], [R0 + 1, 5], [R0 + 0.2, ch * 0.75], [R0 - 3.4, ch], [R0 - 10, ch + 1.6], [0, ch + 2]], false,
        (t, ph, i) => shade(HA, i >= 2 ? 0.95 + 0.05 * Math.cos(ph * 5) : 1), (t, ph, i) => [i === 2 ? 0.6 * Math.cos(ph * 5) : 0, 0]);
      clothRing(hat, 'bnb' + K, [[R0 - 2.6, 3], [R0 - 2.6, -0.4], [R0 + 3, -1.4], [W - 1, -4], [W + 0.4, -5.4], [W - 0.6, -4.2], [R0 + 3, 0.6], [R0 + 0.4, 3.2]], true,
        (t, ph, i) => shade(HA, i >= 3 && i <= 5 ? 0.86 : 0.97), (t, ph, i) => [0, (i >= 2 && i <= 6 ? 1 : 0) * (-1.2 - 1.4 * Math.sin(4 * ph + 0.7))]);   // stitched rows, a soft droop that waves
      clothRing(hat, 'bnl' + K, [[R0 + 1.2, 2.4], [R0 + 1.6, 7.2], [R0 + 1, 7.4], [R0 + 0.6, 2.2]], true, () => HB);   // the loop band
      for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2 + 0.2, g = grp(hat, Math.sin(a) * (R0 + 2.2), 5, Math.cos(a) * (R0 + 2.2) * 0.92); g.rotation.y = a; g.rotation.x = -0.35 - (k % 3) * 0.2; g.rotation.z = (k % 2 ? 0.3 : -0.3);   // leaves and grass tucked in it
        add(g, G.cone, [0x5a7a2e, 0x7a8a3a, 0x3a5a22, 0x8a7a3a][k % 4], 3.2, 11 + (k % 3) * 3, 0.9, 0, 5.4 + (k % 3), 0.8); }
      break; }
    case 'blasthood': {   // a bomb-suit hood: thick quilted padding over the head and down the neck, a slab of amber glass at the front
      const K = [HA, HB, Math.round(hh * 20)].join(':'), top = 26 * hh;
      clothRing(hat, 'bhd' + K, [[R0 + 5, -18], [R0 + 7, -10], [R0 + 7, 0], [R0 + 6.4, 9], [R0 + 3.4, top * 0.72], [R0 - 4, top * 0.94], [R0 - 13, top], [0, top + 0.6]], false,
        (t, ph, i) => shade(HA, 0.9 + 0.1 * Math.cos(ph * 12)), (t, ph, i) => [i >= 1 && i <= 5 ? 0.9 * Math.cos(ph * 12) : 0, 0]);   // padded in vertical ribs
      for (const y of [-12, -3, 6]) clothRing(hat, 'bhq' + y + K, [[R0 + 7.4, y - 1], [R0 + 7.8, y], [R0 + 7.4, y + 1], [R0 + 6.6, y]], true, () => shade(HA, 0.72));   // quilting seams round it
      shell(hat, null, 'bhv' + K, 24, 12, (u, v) => {   // the visor: a curved slab of glass in a rubber frame
        const a = u * 0.72, y = -9 + v * 16, r = R0 + 8.6, x = Math.sin(a) * r, z = Math.cos(a) * r * 0.92, e = Math.min(1 - Math.abs(u), v, 1 - v), frame = 1 - Math.abs(u) < 0.12 || v < 0.1 || v > 0.9;
        return [x, y, z, Math.sin(a), 0, Math.cos(a), 1.6 * Math.sqrt(Math.max(0, Math.min(1, e * 6))), frame ? 0x24202a : HB];
      });
      break; }
    default: break;
  }

  { const f = HH[H.id] || MH[H.id] || CH[H.id] || LH[H.id]; if (f) tipAt = f({ hat, R0, hh, flop, brimW, cone, brim, HA, HB, HC, shade, mix, add, G, R, tip: TIP, key: [H.id, HA, HB, Math.round(hh * 20)].join(':') }); }
  // something on the tip, for the hats that come to one
  if (tipAt) { hat.updateMatrix(); head.updateMatrix(); body.updateMatrix(); R.tip = (tipAt.cam || tipAt.p).clone().applyMatrix4(hat.matrix).applyMatrix4(head.matrix).applyMatrix4(body.matrix); }   // where the hat ends, for the wardrobe's camera
  if (tipAt && tipAt.p && TIP !== 'none') {   /* (a hat may give a height for the camera alone: cam) */
    const t = grp(hat, tipAt.p.x, tipAt.p.y, tipAt.p.z);
    if (TIPS[TIP]) TIPS[TIP]({ R, HA, HB }, t, tipAt.d);   // (NOTES 488) tips.js
  }
  // ---- back
  const back = grp(body, 0, 36, -25);
  switch (B.id) {
    case 'quiver': { const g = grp(back, 6, 8, -17); g.rotation.z = -0.35; g.rotation.x = -0.12; add(g, G.cyl, B.a, 15, 48, 15, 0, 0, 0); add(g, G.cyl, shade(B.a, 0.72), 16.4, 3.4, 16.4, 0, 22, 0); add(g, G.cyl, shade(B.a, 0.72), 16.4, 3.4, 16.4, 0, -10, 0);   // a leather quiver slung across, arrows fletched in red
      for (let k = 0; k < 5; k++) { const x = Math.sin(k * 1.3) * 3.4, z = Math.cos(k * 1.3) * 3.4; add(g, G.cyl, 0xd8c6a0, 1.2, 14, 1.2, x, 29, z); for (const r of [0, 1.57]) { const f = add(g, G.box, B.b, 0.6, 7, 3.6, x, 33, z); f.rotation.y = r; } }
      add(back, G.box, B.a, 4, 60, 2, 0, 8, 1).rotation.z = 0.5; break; }
    case 'rod': { const g = grp(back, 2, 6, -10); g.rotation.z = 0.5;   // a fishing rod slung across: a cork grip, a reel, the rod and its line down to a float
      add(g, taper(0.28, 0.6), B.a, 4, 118, 4, 0, 36, 0); add(g, G.cyl, 0xc9a46a, 5.4, 18, 5.4, 0, -18, 0); add(g, G.cyl, B.b, 9, 4, 9, 4, -14, 0).rotation.z = Math.PI / 2; add(g, G.cyl, 0x3a3a40, 4, 6, 4, 4, -14, 0).rotation.z = Math.PI / 2;
      add(g, G.box, 0xf2e8d5, 0.5, 40, 0.5, 9, 74, 0).rotation.z = 0.5; add(g, G.ball, 0xc8211b, 4, 5, 4, 19, 56, 0); add(g, G.ball, 0xf2e8d5, 4, 2.6, 4, 19, 58.4, 0); break; }
    case 'basket': add(back, G.cyl, B.a, 40, 34, 26, 0, 2, -14); for (const y of [-10, -3, 4, 11]) add(back, G.cyl, shade(B.a, 0.78), 41, 2, 27, 0, y, -14);   // a wicker basket full of mushrooms
      add(back, G.cyl, shade(B.a, 0.7), 42, 3, 28, 0, 19, -14); for (const x of [-12, 12]) add(back, G.box, 0x6a4a32, 4, 40, 2, x, 6, 0);
      for (let k = 0; k < 5; k++) { const x = -12 + k * 6, z = -14 + (k % 2 ? 5 : -4), c = k % 3 ? B.b : 0xb08a52; add(back, G.cyl, 0xf2e8d5, 4, 8, 4, x, 21, z); add(back, G.dome, c, 13, 8, 13, x, 24, z); if (c === B.b) add(back, G.ball, 0xf2e8d5, 2.8, 1.2, 2.8, x + 2, 27.7, z); } break;
    case 'parasol': { const g = grp(back, 0, 10, -14); g.rotation.x = -0.62;   // a parasol strapped to the back, open and tilted behind the head
      add(g, G.cyl, 0x6a4a32, 2.4, 92, 2.4, 0, 30, 0); add(g, G.tor, 0x6a4a32, 8, 8, 6, 0, -16, 3);
      clothRing(g, 'paras' + [B.a, B.b].join(':'), [[3, 77], [26, 72], [44, 64], [52, 59.6], [52, 58.4]], false, (t, ph) => (Math.floor((ph / (Math.PI * 2)) * 8) % 2 ? B.b : B.a), (t, ph, i) => [i >= 3 ? 2.6 * Math.cos(ph * 8) : 0, i >= 3 ? -2.4 * Math.abs(Math.sin(ph * 4)) : 0]);
      add(g, G.ball, 0xc9a43a, 4, 4, 4, 0, 79, 0); break; }
    case 'pack': { const K = [B.a, B.b].join(':'), g = grp(back, 0, 8, -10); const c2 = grp(g, 0, 0, 0); c2.rotation.z = PI / 2;   // a bedroll: soft ends with the roll's spiral, two straps with buckles, cords over the shoulders
      clothRing(c2, 'bdr' + K, [[0, -30], [8, -30.4], [12, -29], [13, -25], [12.6, -14], [13.2, 0], [12.6, 14], [13, 25], [12, 29], [8, 30.4], [0, 30]], false, (t, ph, i) => shade(B.a, i <= 2 || i >= 8 ? 0.8 : 0.94 + 0.06 * Math.cos(ph * 9)), (t, ph, i) => [i > 1 && i < 9 ? 0.4 * Math.cos(ph * 5 + i) : 0, 0]);
      for (const e of [-1, 1]) { const sp = []; for (let k = 0; k <= 14; k++) { const a = k * 0.9, r = 10.4 - k * 0.7; sp.push([e * 30.4, Math.cos(a) * r, Math.sin(a) * r]); } sweep(g, shade(B.a, 0.62), sp, sp.map(() => [0.8, 0.8]), { ref: [1, 0, 0] }); }
      for (const x of [-16, 16]) { const r2 = grp(g, x, 0, 0); r2.rotation.z = PI / 2; clothRing(r2, 'bds' + K, [[12.4, -2.4], [14, -2], [14, 2], [12.4, 2.4]], true, () => B.b); rbox(g, 0xc9a43a, 6, 6, 2, x, 2, -13.6, 0.8); rbox(g, B.b, 3, 3.4, 2.4, x, 2, -13.6, 0.6); } break; }
    case 'shotgun': { const K = [B.a, B.b].join(':'), g = grp(back, 0, 8, -4); g.rotation.z = 0.7;   // a double-barrelled shotgun on a sling: a shaped stock, a fore-end, two barrels side by side, hammers
      sweepAB(g, 'sgs' + K, [[-1, -50, 0], [0, -36, 0], [1.6, -22, 0], [0, -10, 0]], (t) => [cprof([[0, 7.4], [0.5, 5], [0.8, 3.2], [1, 4]], t), cprof([[0, 3.4], [1, 3.2]], t)], (t) => (t < 0.08 ? 0x2a2024 : B.a), -1e9, 0.4);
      rbox(g, 0x8e9098, 8, 14, 7.4, 0, -4, 0, 2); for (const x of [-2.2, 2.2]) { add(g, G.cyl, B.b, 5, 58, 5, x, 30, 0); add(g, G.tor, shade(B.b, 1.3), 5, 5, 8, x, 58.6, 0).rotation.x = PI / 2; add(g, G.ball, 0x5a5a62, 2.4, 4, 2.4, x, 0, -4.4); }
      rbox(g, B.a, 9, 24, 7, 0, 16, 0.4, 3); add(g, G.tor, 0x5a5a62, 7, 8, 8, -5, -9, 0); strip('sgl' + K, 0x4a3220, (t) => [17 - 34 * t, 14 + 44 * t], 3.4, 1.2, false, 1.8); break; }
    case 'guitar': { const K = [B.a, B.b].join(':'), g = grp(back, 0, -2, -5); g.rotation.z = -0.6;   // a parlour guitar: a waisted body with a bound edge, a round rosette, bridge, six strings, frets and pegs
      const rr = (ph) => { const c = Math.cos(ph), sn = Math.sin(ph); return [sn * (c > 0 ? 15 + 0.5 * c : 19.5) * (1 - 0.24 * Math.exp(-(((c - 0.12) / 0.3) ** 2))), c * (c > 0 ? 23 : 21)]; };
      for (const [k, z0, z1, gr, c] of [['b', -5, 5, 1, shade(B.a, 0.72)], ['f', -6.2, -4.6, 1.03, 0xf2e2c0], ['t', -6.8, -5.4, 0.98, B.a]]) wrapFlat(g, 'gtr' + k + K, rr, z0, z1, gr, c);
      add(g, G.cyl, 0x140d12, 10, 1, 10, 0, 6, -6.8).rotation.x = PI / 2; add(g, G.tor, 0xf2e2c0, 12, 12, 8, 0, 6, -6.8); rbox(g, B.b, 13, 3, 2, 0, -10, -7, 0.8);
      rbox(g, B.b, 6, 56, 4, 0, 44, -5, 1.6); for (let k = 0; k < 9; k++) add(g, G.box, 0xd8d0b8, 5.6, 0.7, 0.8, 0, 26 + k * 5, -7.2); rbox(g, B.b, 9, 15, 3.4, 0, 78, -4.4, 1.6); for (const x of [-1, 1]) for (let k = 0; k < 3; k++) add(g, G.ball, 0xf2e2c0, 3, 3, 3, x * 6, 73 + k * 5, -4.4);
      for (let k = 0; k < 4; k++) add(g, G.box, 0xe8e4d8, 0.4, 84, 0.4, -1.8 + k * 1.2, 31, -7.8); break; }
    case 'cape': { const c = R.cape = grp(back, 0, 23, 0), K = [B.a, B.b].join(':');   // a heavy cloak gathered at the neck: it lies over both shoulders and falls in deep folds that open toward the hem, lined in the second colour
      shell(c, null, 'cape2' + K, 72, 40, (u, v) => {
        const ph = u * (1.62 - 0.12 * v), f = Math.cos(u * PI * 5.5), sh = Math.sqrt(Math.min(1, v * 5)), hw = 14 + 19 * sh + 9 * v, d = 10 + 5 * sh + 8 * v, k = 1 + 0.085 * v * f;
        const x = Math.sin(ph) * hw * k, z = 16 - Math.cos(ph) * (d + 14) * k, y = 3 - 5 * sh * Math.abs(Math.sin(ph)) - 84 * v - (v > 0.96 ? 1.4 * f : 0);
        const n = new THREE.Vector3(Math.sin(ph) + 0.4 * v * Math.sin(u * PI * 5.5) * Math.cos(ph), 0.12, -Math.cos(ph) + 0.4 * v * Math.sin(u * PI * 5.5) * Math.sin(ph)).normalize(), e = Math.min((1 - Math.abs(u)) * hw, (1 - v) * 84, v * 84 + 1.5);
        return [x, y, z, n.x, n.y, n.z, 1.5 * Math.sqrt(Math.max(0, Math.min(1, e / 0.8))), v > 0.93 || Math.abs(u) > 0.96 ? B.b : shade(B.a, 0.86 + 0.14 * (0.5 + 0.5 * f) * Math.min(1, v * 2) + 0.14 * (1 - Math.min(1, v * 2)))];
      });
      { const g = grp(body, 0, 60, 0); clothRing(g, 'capc' + K, [[14, -3.4], [17.4, -2.4], [19, 0.6], [17.4, 3.6], [14, 3.4]], true, () => B.b, (t, ph, i) => [i >= 1 && i <= 3 ? 0.5 * Math.cos(ph * 9) : 0, 0]); const m = add(g, G.ball, 0xc9a43a, 7, 7, 4, 0, 0, 18); void m; } break; }
    case 'sack': { const K = [B.a, B.b].join(':'), g = grp(back, 0, 2, -12);   // a fat money sack tied at the neck, its mouth ruffled, coins showing, slung on a rope
      clothRing(g, 'sck' + K, [[0, -24], [12, -23.4], [20, -18], [22.6, -8], [21, 4], [14, 15], [6.4, 21], [5.2, 23.4], [7, 27], [10, 31], [7.6, 30.4], [0, 27]], false, (t, ph, i) => shade(B.a, i >= 5 ? 0.9 + 0.1 * Math.cos(ph * 9) : 1), (t, ph, i) => [(i >= 5 ? 0.7 : 0.5) * Math.cos(ph * (i >= 5 ? 9 : 3) + i * 0.4), i >= 9 && i <= 10 ? 1.2 * Math.cos(ph * 5) : 0]);
      { const t = add(g, G.tor, 0xb08a4a, 13, 12, 22, 0, 22.4, 0); t.rotation.x = PI / 2; } for (let k = 0; k < 4; k++) { const m = add(g, G.cyl, 0xffcd5a, 7, 1.6, 7, Math.sin(k * 1.7) * 3.6, 30.4 + (k % 2) * 1.6, Math.cos(k * 1.7) * 3.4); m.rotation.set(0.5, k, 0.4); }
      { const m = grp(g, 0, -6, -21.4); m.rotation.x = 0.06; add(m, G.cyl, B.b, 20, 1.6, 20, 0, 0, 0).rotation.x = PI / 2; add(m, G.cyl, B.a, 16, 2, 16, 0, 0, -0.2).rotation.x = PI / 2; for (const [x, y, w, h] of [[0, 0, 2.6, 13], [0, 4, 7.4, 2.4], [0, 0, 7.4, 2.4], [0, -4, 7.4, 2.4], [-2.8, 2, 2.4, 5], [2.8, -2, 2.4, 5]]) rbox(m, B.b, w, h, 2, x, y, -1, 0.8); } break; }
    case 'shovel': { const K = [B.a, B.b].join(':'), g = grp(back, 0, 8, -4); g.rotation.z = -0.5;   // a gravedigger's spade: a dished blade with a point and foot treads, a socket, a turned shaft and a D grip
      add(g, taper(0.46, 0.54), B.b, 5, 86, 5, 0, -2, 0); add(g, taper(0.44, 0.56), shade(B.a, 0.8), 8, 13, 8, 0, 42, 0);
      shell(g, B.a, 'shv' + K, 24, 24, (u, v) => { const w = v < 0.24 ? 14.4 : 14.4 * Math.pow(Math.max(0, 1 - ((v - 0.24) / 0.76) ** 2.4), 0.6), x = u * Math.max(0.2, w), y = 47 + v * 36, e = Math.min((1 - Math.abs(u)) * w, v * 36, (1 - v) * 36); return [x, y, 3 * u * u - 1, u * -0.4, 0, -1, 1.8 * Math.sqrt(Math.max(0, Math.min(1, e / 1.2))), v > 0.86 ? 1.3 : 1 - 0.14 * Math.exp(-((u / 0.16) ** 2))]; });
      rbox(g, shade(B.a, 0.8), 30, 3, 5, 0, 47.4, 0.6, 1.4); sweep(g, B.b, [[0, -42, 0], [-7, -48, 0], [-8, -56, 0], [0, -58, 0], [8, -56, 0], [7, -48, 0], [0, -42, 0]], Array(7).fill([1.9, 1.9]), { ref: [0, 0, 1] }); break; }
    case 'tank': { const K = [B.a, B.b].join(':');   // twin air tanks: domed ends, painted bands, valves joined by a pipe with a gauge, held by a strapped plate
      rbox(back, 0x3a3a40, 30, 40, 4, 0, 8, -1, 1.6); for (const x of [-10.6, 10.6]) { const g = grp(back, x, 8, -12); g.scale.z = 1 / 0.92; clothRing(g, 'tnk' + K, [[0, -27], [6, -26.4], [9.6, -23], [10, -18], [10, 0], [10, 17], [9.4, 22], [6, 26], [3, 27.6], [0, 28]], false, (t, ph, i) => (i === 5 ? B.b : B.a)); for (const y of [-12, 8]) clothRing(g, 'tnb' + y + K, [[9.6, y - 2], [10.8, y - 1.6], [10.8, y + 1.6], [9.6, y + 2]], true, () => B.b);
        add(back, G.cyl, 0xc9a43a, 5, 7, 5, x, 38, -12); add(back, G.cyl, 0xc8211b, 9, 2.4, 9, x, 43, -12); }
      sweep(back, 0xc9a43a, [[-10.6, 37, -12], [-5, 40, -12.6], [0, 40.6, -13], [5, 40, -12.6], [10.6, 37, -12]], Array(5).fill([1.4, 1.4]), { ref: [0, 0, 1] }); { const m = add(back, G.cyl, 0xc9a43a, 9, 3, 9, 0, 40, -15); m.rotation.x = PI / 2; add(back, G.cyl, 0xf2e8d5, 7, 1, 7, 0, 40, -16.4).rotation.x = PI / 2; add(back, G.box, 0xc8211b, 0.8, 3, 0.6, 0.6, 40.6, -17).rotation.z = -0.6; } break; }
    case 'tomb': { const K = [B.a, B.b].join(':'), g = grp(back, 0, 2, -6);   // a headstone, chipped and mossy, on two straps
      const rr = (ph) => { const c = Math.cos(ph), sn = Math.sin(ph), x = Math.max(-21, Math.min(21, 30 * sn)); return [x, c > 0 ? 10 + 20 * Math.sqrt(Math.max(0, 1 - (x / 21.5) ** 2)) + 3 * Math.max(0, 1 - Math.abs(sn)) - 14 * Math.max(0, Math.abs(sn) - 0.7) / 0.3 : -26 + Math.max(0, Math.abs(sn) - 0.7) / 0.3 * 26]; };
      wrapFlat(g, 'tmb' + K, rr, -6, 6, 1, B.a); wrapFlat(g, 'tmi' + K, rr, -6.8, -5, 0.84, shade(B.a, 1.1)); rbox(g, B.b, 5, 22, 2.4, 0, 10, -7, 0.8); rbox(g, B.b, 15, 5, 2.4, 0, 14, -7, 0.8); for (const [w, y] of [[22, -8], [16, -13]]) rbox(g, B.b, w, 1.8, 1.6, 0, y, -7, 0.5);
      for (const [x, y, r] of [[-19, -20, 11], [-13, -24, 9], [17, -24, 10], [20, 4, 7], [-16, 22, 7]]) add(g, G.ball, 0x5a8a3a, r, r * 0.6, 14, x, y, 0); break; }
    case 'toolpack': {   // a canvas pack with a leather lid, a pressure gauge on its side, pipe and a wrench strapped to it
      const K = [B.a, B.b].join(':');
      sweepAB(back, 'tpk' + K, [[0, -16, -10], [0, 0, -12.5], [0, 20, -11]], (t) => [cprof([[0, 16], [0.5, 17.5], [1, 15]], t), cprof([[0, 8.4], [0.5, 10], [1, 8]], t)], (t) => (t > 0.78 ? B.a : 0x8a7a5e), -1e9, 0.7);
      shell(back, B.a, 'tpl' + K, 16, 10, (u, v) => { const x = u * 16.5, y = 21 - v * 13, z = -11 - 10.6 * Math.cos(u * 0.9) * (0.8 + 0.2 * v) - 0.4, e = Math.min(1 - Math.abs(u), (1 - v) * 2, v * 8 + 0.1); return [x, y, z, 0, 0.3, -1, 1.4 * Math.sqrt(Math.max(0, Math.min(1, e * 5))), 0.9]; });   // the flap over the top
      for (const x of [-9, 9]) { rbox(back, shade(B.a, 0.7), 3.4, 22, 1.4, x, 6, -23.2, 0.6); rbox(back, 0xc9a43a, 4.4, 3.4, 1.6, x, 4, -24, 0.6); }   // flap straps and buckles
      for (const x of [-1, 1]) { const m = add(back, G.cyl, 0x9aa0aa, 3.6, 34, 3.6, x * 5, 26, -12); m.rotation.z = Math.PI / 2; m.rotation.y = x * 0.05; } add(back, G.cyl, 0xc9a43a, 5, 4, 5, 17.6, 26, -12).rotation.z = Math.PI / 2;   // two lengths of pipe across the top
      { const g = grp(back, -17.4, 2, -12); g.rotation.y = -Math.PI / 2; add(g, G.cyl, 0xc9a43a, 10, 3, 10, 0, 0, 0).rotation.x = Math.PI / 2; add(g, G.cyl, 0xf2e8d5, 8, 1, 8, 0, 0, 1.4).rotation.x = Math.PI / 2; add(g, G.box, 0xc8211b, 0.8, 3.6, 0.6, 0.8, 0.8, 2.1).rotation.z = -0.7; }   // the gauge
      { const g = grp(back, 17.6, 0, -13); g.rotation.z = 0.2; add(g, G.box, 0x9aa0aa, 2.6, 26, 1.8, 0, 0, 0); add(g, G.box, 0x9aa0aa, 7, 4, 1.8, 0, 13, 0); add(g, G.box, 0x9aa0aa, 2.2, 4, 1.8, -2.4, 15.4, 0); add(g, G.box, 0x9aa0aa, 2.2, 4, 1.8, 2.4, 15.4, 0); }   // a wrench in a loop
      for (const x of [-11, 11]) rbox(back, shade(B.a, 0.6), 3.4, 30, 2, x, 14, 1.6, 0.8);   // the shoulder straps
      break; }
    case 'keg': {   // a powder keg: oak staves bound in iron, a fuse coiled on the lid and a spark at the end of it
      const K = [B.a, B.b].join(':'), g = grp(back, 0, 4, -16);
      clothRing(g, 'keg' + K, [[13, -18], [15.2, -12], [16.4, -2], [16.4, 4], [15.2, 13], [13, 19], [0, 19.4]], false, (t, ph, i) => shade(B.a, Math.abs(Math.sin(ph * 7)) < 0.08 ? 0.7 : (Math.floor(ph / (Math.PI / 7)) % 2 ? 0.92 : 1)), (t, ph, i) => [i >= 1 && i <= 4 ? 0.3 * Math.cos(ph * 14) : 0, 0]);
      clothRing(g, 'kegb' + K, [[0, -18.4], [13, -18.4], [13, -17]], false, () => shade(B.a, 0.8));
      for (const y of [-13, 0.8, 14]) { const r = y === 0.8 ? 16.4 : 15.1; clothRing(g, 'kegh' + y + K, [[r + 0.2, y - 1.4], [r + 0.9, y - 1.2], [r + 0.9, y + 1.2], [r + 0.2, y + 1.4]], true, () => B.b); }   // the iron hoops
      const fz = [[0, 19.8, 2], [4, 21, 4], [7, 22.6, 0], [5, 25, -4], [1, 27.4, -2]]; sweepAB(g, 'kegf' + K, fz, () => [0.8, 0.8], () => 0x2a2420);
      add(g, G.ball, 0xffb040, 3.4, 3.4, 3.4, 1, 28.4, -2, 2.4); add(g, G.ball, 0xfff0b0, 1.6, 1.6, 1.6, 1, 28.6, -2, 3);   // the spark
      rbox(g, 0xf2e8d5, 9, 6, 1, 0, 3, 16.6, 0.4); add(g, G.box, 0x140d12, 6, 1.4, 1.2, 0, 3, 17.2);   // a label on the front
      for (const x of [-11, 11]) rbox(back, 0x5a3a24, 3.4, 30, 2, x, 14, 1.6, 0.8);
      break; }
    case 'wings': for (const s of [-1, 1]) { const w = R[s < 0 ? 'wingL' : 'wingR'] = grp(back, s * 9, 18, -3), K = [B.a, B.b, s].join(':');   // feathered wings: a strong leading edge, long flight feathers fanned below it, a row of short ones over them
        sweep(w, B.a, [[0, 0, 0], [s * 12, 13, -3], [s * 28, 17, -6], [s * 42, 9, -8], [s * 47, 0, -8]], [[4.4, 4], [5.4, 4.4], [4.6, 3.8], [3.4, 3], [2, 2]], { ref: [0, 1, 0] });
        const f = (k, n, x, y, L, a, wd, c, z) => sweepAB(w, 'fth' + [k, n, K].join(':'), [[s * x, y, z], [s * (x + Math.sin(a) * L * 0.5 + 1), y - Math.cos(a) * L * 0.5, z - 1.4], [s * (x + Math.sin(a * 1.2) * L), y - Math.cos(a * 1.2) * L, z - 0.6]], (t) => [wd * cprof([[0, 0.6], [0.5, 1], [0.85, 0.86], [1, 0.4]], t), 1], (t) => (t > 0.76 ? B.b : c), -1e9, 0.9);
        for (let k = 0; k < 7; k++) { const t = k / 6; f('l', k, 4 + 41 * t, 10 - 8 * Math.abs(t - 0.45), 34 + 16 * Math.sin(t * 2.4), 0.05 + 0.6 * t, 5, B.a, -5.6 - 0.5 * k); }
        for (let k = 0; k < 7; k++) { const t = k / 6; f('s', k, 3 + 40 * t, 12 - 8 * Math.abs(t - 0.45), 17, 0.05 + 0.5 * t, 4.4, shade(B.a, 0.94), -8.6 - 0.5 * k); } } break;
    default: { const f = PB[B.id] || MB[B.id] || CB[B.id] || LB[B.id]; if (f) f({ back, body, B, O, add, G, shade, mix, rbox, strip, R, key: [B.a, B.b].join(':') }); break; }
  }
  root.userData.rig = R; R.topY = new THREE.Box3().setFromObject(root).max.y; R.headY = HIP + 60 + 16 * HS;
  return root;
}

// walk / idle / aim pose. `speed` in world units per second.
export function animateCharacter(root, t, speed, opts = {}) {
  // NOTES 161: the stride's place is kept as a running count. It used to be t x cadence, so with t in the hundreds (a
  // teammate's clock runs from when they joined) every small change in their speed threw the legs to a new point in the
  // stride each frame and the feet flickered. Cadence is a normal stride (up to about 3.3 steps a second); faster
  // movement makes longer steps, not quicker ones.
  const R = root.userData.rig, k = Math.min(1, speed / 500), rate = Math.PI * 2 * (0.9 + 0.75 * k);
  if (R && R.halo) { if (R.haloY === undefined) R.haloY = R.halo.position.y; R.halo.position.y = R.haloY + 2.5 * Math.sin(t * 2.2); }   // (NOTES 310) the halo bobs
  { const lt = R.lt, d = lt === undefined || t < lt || t - lt > 0.5 ? 0 : t - lt; R.ph = lt === undefined ? t * rate : (R.ph || 0) + d * rate; R.lt = t; }
  const w = R.ph, s = Math.sin(w), amp = 0.55 + 0.35 * k;
  // (NOTES 369) a gnome's walk: a waddle. The weight rolls over the standing foot, the other is picked up, the shoulders turn
  // against the hips and the head stays level. Standing, it breathes, eases its weight from foot to foot and looks about.
  const c = Math.cos(w), sd = R.seed === undefined ? (R.seed = Math.random() * 40) : R.seed, i = 1 - k, ts = t + sd;
  if (R.legY === undefined) { R.legY = R.legL.position.y; R.legYR = R.legR.position.y; }
  R.legL.rotation.x = s * amp * k; R.legR.rotation.x = -s * amp * k; R.legL.position.y = R.legY + Math.max(0, -c) * 7 * k; R.legR.position.y = R.legYR + Math.max(0, c) * 7 * k;
  R.body.position.y = (R.hipY || 62) + Math.abs(s) * -3.5 * k + 3.5 * k + Math.sin(ts * 2.1) * 1.1 * i;
  R.body.rotation.z = c * 0.1 * k + Math.sin(ts * 0.52) * 0.022 * i; R.body.rotation.x = 0.1 * k + Math.sin(ts * 2.1 - 0.6) * 0.012 * i; R.body.rotation.y = -s * 0.13 * k + Math.sin(ts * 0.37) * 0.04 * i;
  R.armL.rotation.x = opts.preview ? -0.15 + Math.sin(t * 1.6) * 0.06 - s * 0.6 * k : -0.9 + s * 0.12 * k; R.armL.rotation.z = opts.preview ? -0.3 : 0.35;
  R.armR.rotation.x = -1.25 + Math.sin(t * 2.2) * 0.03 + s * 0.08 * k; R.armR.rotation.z = -0.1;
  R.gun.rotation.x = 1.25;
  // at rest (the village's people): both arms hang easy at the sides, swinging a little, and nobody holds a gun
  if (opts.rest) { R.armL.rotation.x = 0.05 + Math.sin(t * 1.6) * 0.05 - s * 0.45 * k; R.armL.rotation.z = -0.3; R.armR.rotation.x = 0.05 + Math.sin(t * 1.6 + 1.3) * 0.05 + s * 0.45 * k; R.armR.rotation.z = 0.3; }
  if (R.gun && opts.rest) R.gun.visible = false;
  { const look = Math.tanh(3.2 * Math.sin(ts * 0.41) * Math.sin(ts * 0.173 + 1.1)) * 0.36 * i; R.head.rotation.y = (opts.preview ? look : look * 0.25) + s * 0.1 * k; R.head.rotation.z = Math.sin(ts * 1.3) * 0.025 * i - c * 0.075 * k; R.head.rotation.x = Math.sin(ts * 2.1 - 1.2) * 0.014 * i + (opts.preview ? Math.max(0, Math.sin(ts * 0.29)) ** 6 * 0.12 : 0); }
  if (R.cape) R.cape.rotation.x = 0.06 + k * (0.3 + 0.05 * Math.sin(t * 7)) + Math.sin(t * 3) * 0.03;
  if (R.bird) R.bird.rotation.z = Math.sin(t * 3.1) * 0.08;
  if (R.anim && !opts.still) for (const f of R.anim) f(t, k);   // (NOTES 433) what turns, puffs, flaps or waves on a mastery piece
  if (R.prop) R.prop.rotation.y = t * 11;   // the propeller cap's propeller turns
  if (R.wingL) { const f = Math.sin(t * 3) * 0.2; R.wingL.rotation.y = -0.3 - f; R.wingR.rotation.y = 0.3 + f; }
}

// ---- a gun held in both hands, seen by others (NOTES 171, redone in 389). A gnome stands side on to what it aims at, as anyone
// with a rifle does: the left shoulder comes round to the front and the face stays on the mark. That puts the stock at the
// right shoulder, beside the beard instead of through it, and brings the left hand near enough to the fore-end. Each arm bends
// at a real elbow, kept out to the side so it goes round the beard; each fist is turned to what it holds (the right one upright
// on the grip, the left one palm up under the barrel, or closed over the right one on a pistol).
// hold: { grip, support } in the model's own space (ViewModel.displayModel puts them on userData.hold).
const _V = () => new THREE.Vector3(), _HY = new THREE.Vector3(0, -1, 0), _UPY = new THREE.Vector3(0, 1, 0), _ONE = new THREE.Vector3(1, 1, 1);
export function fitHeld(root, model, k = 1.3) {
  const R = root.userData.rig; if (!R) return null;
  if (R.held) { R.held.holder.removeFromParent(); R.held = null; }
  if (R.gun) R.gun.visible = false; if (!model) return null;
  const H = model.userData.hold || { grip: new THREE.Vector3(0, -3, 2), support: new THREE.Vector3(0, -2, -20) };
  const holder = new THREE.Group(); holder.matrixAutoUpdate = false; holder.add(model); R.body.add(holder);
  model.position.set(0, 0, 0); model.rotation.set(0, Math.PI, 0); model.scale.setScalar(k);   // the model points down its -z: turned to point down the body's +z
  const conv = (p) => new THREE.Vector3(-p.x * k, p.y * k, -p.z * k);   // the model's turn and size
  const grip = conv(H.grip), support = conv(H.support), box = new THREE.Box3().setFromObject(model);
  holder.updateMatrix(); model.updateMatrix(); { const inv = new THREE.Matrix4(); box.makeEmpty(); const b2 = new THREE.Box3(); model.updateMatrixWorld(true); inv.copy(model.matrixWorld).invert().premultiply(model.matrix); model.traverse((o) => { if (o.isMesh && o.visible) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b2.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv); box.union(b2); } }); }
  R.held = { holder, model, grip, support, twin: !!(model.userData.hold && model.userData.hold.twin), back: Math.max(0, grip.z - box.min.z), low: Math.max(0, grip.y - box.min.y), pistol: model.userData.hold ? !!model.userData.hold.pistol : support.z - grip.z < 11, key: '' };
  return R.held;
}
// a fist's turn, from the way its knuckles point and the way its thumb side faces
const fistQ = (kx, ky, kz, tx, ty, tz) => { const y = _V().set(-kx, -ky, -kz).normalize(), z = _V().set(tx, ty, tz); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(_V().crossVectors(y, z), y, z)); };
// the sleeve's own cloth, kept straight as it was cut so that each pose bends it afresh
function sleeveRest(R, s) {
  const sl = R['sleeve' + s]; if (sl.userData.rest) return sl.userData.rest;
  const arm = R['arm' + s], L = [], D = new THREE.Matrix4().makeScale(arm.scale.x * R.body.scale.x, 1, arm.scale.z * R.body.scale.z); sl.updateMatrix(); D.multiply(sl.matrix);
  sl.traverse((m) => {
    if (!m.isMesh) return; const M = D.clone(); { const up = []; for (let q = m; q !== sl; q = q.parent) { if (q.matrixAutoUpdate) q.updateMatrix(); up.unshift(q.matrix); } for (const q of up) M.multiply(q); }
    const g0 = m.geometry, g = new THREE.BufferGeometry(), nm = new THREE.Matrix3().getNormalMatrix(M), P = g0.attributes.position, N = g0.attributes.normal, p = new Float32Array(P.count * 3), n = new Float32Array(P.count * 3), v = _V();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); p[i * 3] = v.x; p[i * 3 + 1] = v.y; p[i * 3 + 2] = v.z; v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); n[i * 3] = v.x; n[i * 3 + 1] = v.y; n[i * 3 + 2] = v.z; }
    for (const k in g0.attributes) if (k !== 'position' && k !== 'normal') g.setAttribute(k, g0.attributes[k]);
    g.setAttribute('position', new THREE.BufferAttribute(p.slice(), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(n.slice(), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(g0.index); g.userData = g0.userData; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 40, 0), 140);
    L.push({ m, g0, g, p, n, flip: M.determinant() < 0 });
  });
  return (sl.userData.rest = L);
}
// one arm: from the shoulder at S, round an elbow on the side of `pole`, to a wrist at W. The cloth follows a line that is
// straight above and below the elbow and rounded over it. Everything is in the frame the gnome faces in, true to size.
function bendArm(R, s, S, W, pole, fist, at, frame = R.held.frame) {
  const arm = R['arm' + s], sl = R['sleeve' + s], wr = R['wrist' + s], hand = R['hand' + s], aK = R.aK || 1, L = 41 * aK, D = W.distanceTo(S), k = Math.max(0.94, Math.min(1.62, (D * 1.05) / L)), U = 20 * aK * k, V = L * k - U;
  const d = W.clone().sub(S).normalize(), a = Math.max(-U, Math.min(U, (U * U - V * V + D * D) / (2 * D))), h = Math.sqrt(Math.max(0, U * U - a * a)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  const E = S.clone().addScaledVector(d, a).addScaledVector(p, h), u = E.clone().sub(S).normalize(), v = W.clone().sub(E).normalize(), ax = _V().crossVectors(u, v), full = Math.atan2(ax.length(), u.dot(v)); if (ax.lengthSq() < 1e-8) ax.set(1, 0, 0); ax.normalize();
  const q0 = new THREE.Quaternion().setFromUnitVectors(_HY, u), r = Math.min(8, U * 0.45, V * 0.45), N = 10, ring = [];
  for (let i = 0; i <= N; i++) { const t = i / N, c = _V().copy(E).addScaledVector(u, -r * (1 - t) * (1 - t)).addScaledVector(v, r * t * t); ring.push({ c, m: new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromAxisAngle(ax, full * t).multiply(q0)).elements }); }
  const M0 = ring[0], M1 = ring[N], c = _V();
  for (const Q of sleeveRest(R, s)) {
    if (Q.m.geometry !== Q.g) Q.m.geometry = Q.g; const P = Q.g.attributes.position.array, G = Q.g.attributes.normal.array, p0 = Q.p, n0 = Q.n;
    for (let i = 0; i < p0.length; i += 3) {
      const dd = -p0[i + 1] * k, x = p0[i], z = p0[i + 2]; let e;
      if (dd <= U - r) { e = M0.m; c.copy(S).addScaledVector(u, dd); } else if (dd >= U + r) { e = M1.m; c.copy(E).addScaledVector(v, dd - U); }
      else { const f = ((dd - U + r) / (2 * r)) * N, j = Math.min(N - 1, f | 0), w = f - j; e = ring[w > 0.5 ? j + 1 : j].m; c.lerpVectors(ring[j].c, ring[j + 1].c, w); }
      P[i] = c.x + e[0] * x + e[8] * z; P[i + 1] = c.y + e[1] * x + e[9] * z; P[i + 2] = c.z + e[2] * x + e[10] * z;
      const a0 = n0[i], a1 = n0[i + 1], a2 = n0[i + 2]; G[i] = e[0] * a0 + e[4] * a1 + e[8] * a2; G[i + 1] = e[1] * a0 + e[5] * a1 + e[9] * a2; G[i + 2] = e[2] * a0 + e[6] * a1 + e[10] * a2;
    }
    Q.g.attributes.position.needsUpdate = Q.g.attributes.normal.needsUpdate = true; Q.m.matrixAutoUpdate = false; Q.m.matrix.identity();
    for (let q = Q.m.parent; q !== sl; q = q.parent) { q.matrixAutoUpdate = false; q.matrix.identity(); }
  }
  // the arm's groups: the arm itself takes the frame, the sleeve is already in it, the wrist (and what is wrapped round it) and the fist are placed
  sl.matrixAutoUpdate = wr.matrixAutoUpdate = hand.matrixAutoUpdate = arm.matrixAutoUpdate = false; sl.matrix.identity();
  const sx = arm.scale.x * R.body.scale.x, sz = arm.scale.z * R.body.scale.z, fq = new THREE.Quaternion().setFromAxisAngle(ax, full).multiply(q0);
  wr.matrix.compose(W, fq, _ONE).multiply(new THREE.Matrix4().makeTranslation(0, 44, 0)).multiply(new THREE.Matrix4().makeScale(sx, 1, sz));
  hand.matrix.copy(wr.matrix).invert().multiply(new THREE.Matrix4().compose(at, fist, _V().set(hand.scale.x * sx, hand.scale.y, hand.scale.z * sz)));
  arm.matrix.copy(frame);
  arm.matrixWorldNeedsUpdate = true;
}
function straight(R, s) { const sl = R['sleeve' + s], L = sl.userData.rest; if (!L) return; for (const o of [R['arm' + s], sl, R['wrist' + s], R['hand' + s]]) o.matrixAutoUpdate = true; for (const Q of L) { Q.m.geometry = Q.g0; for (let q = Q.m; q !== sl; q = q.parent) q.matrixAutoUpdate = true; } }
// (NOTES 478) how a gnome stands to show one piece off in the wardrobe, after animateCharacter: k from 0 (as it was) to 1. hands:
// both held up before the chest, backs out, turned over now and then (turn: 0 the backs, 1 the palms). toe: one boot put forward
export function poseShow(root, kind, k, t = 0, turn = 0) {
  const R = root.userData.rig; if (!R || R.held) return;
  if (kind === 'toe') { const L = R.legR, e = k * (1 + 0.06 * Math.sin(t * 1.7)); L.rotation.x -= 0.42 * e; L.rotation.y = 0.2 * e; L.position.y += 1.5 * e; return; }
  if (kind !== 'hands' || k < 0.004) { if (R.shown) { straight(R, 'L'); straight(R, 'R'); R.shown = false; } return; }
  R.shown = true; const B = R.body, frame = new THREE.Matrix4().makeScale(1 / B.scale.x, 1, 1 / B.scale.z), aK = R.aK || 1, L = 42 * aK, e = k * k * (3 - 2 * k);
  for (const s of ['L', 'R']) {
    const p = R['arm' + s].position, sx = p.x < 0 ? -1 : 1, S = _V().set(p.x * B.scale.x, p.y, p.z * B.scale.z), wide = Math.max(0, B.scale.z - 1), hs = R['hand' + s].scale.y, bob = Math.sin(t * 1.5 + (sx > 0 ? 0.9 : 0)) * 1.2;
    const W0 = S.clone().add(_V().set(sx * 0.295 * L, -0.955 * L, 0.05 * L)), W1 = _V().set(sx * 36, p.y + 1 + bob, 26 + 14 * wide), W = W0.clone().lerp(W1, e); W.z += Math.sin(Math.PI * e) * 8; W.x += sx * Math.sin(Math.PI * e) * 7;
    const th = 0.64 + (Math.PI - 0.9) * turn + 0.1 * Math.sin(t * 0.9), q = fistQ(sx * 0.295, -0.955, 0.05, 0, 0, 1).slerp(fistQ(-sx * 0.1, 1, 0.62, sx * Math.cos(th), 0, -Math.sin(th)), e), at = W.clone().add(_V().set(0, -5.5 * hs, 0).applyQuaternion(q));
    bendArm(R, s, S, W, _V().set(sx * 0.45, -1, -0.2), q, at, frame);
  }
}
// (NOTES 510) sitting: the hands on the knees; or a mug held in front of the chest (hold: which hand); or both hands up, telling a tale. The arms of
// hold and tale can swing from the shoulder afterwards (rotation of the arm's group)
export function poseSit(root, { hold, tale } = {}) {
  const R = root.userData.rig, B = R.body, wide = Math.max(0, B.scale.z - 1), frame = new THREE.Matrix4().makeScale(1 / B.scale.x, 1, 1 / B.scale.z);
  for (const s of ['L', 'R']) {
    const p = R['arm' + s].position, sx = p.x < 0 ? -1 : 1, S = _V().set(p.x * B.scale.x, p.y, p.z * B.scale.z), hs = R['hand' + s].scale.y, up = s === hold, a = up ? [21, -16, 27, -0.5, 0.1, 0.85, 0, 1, 0.1] : tale ? [35, -23, 24, -0.12, 0.26, 0.92, 1, -0.1, 0.1] : [33, -33, 13, -0.2, -0.72, 0.66, 0.85, 0.35, 0.38];
    const W = _V().set(sx * a[0], p.y + a[1], a[2] + 14 * wide), q = fistQ(sx * a[3], a[4], a[5], sx * a[6], a[7], a[8]); bendArm(R, s, S, W, _V().set(sx, -0.55, up || tale ? -0.4 : -0.75), q, W.clone().add(_V().set(0, -5.5 * hs, 0).applyQuaternion(q)), frame);
    if (up || tale) { const arm = R['arm' + s], T = new THREE.Matrix4().makeTranslation(-S.x, -S.y, -S.z); arm.matrixAutoUpdate = true; arm.rotation.set(0, 0, 0); arm.scale.set(1 / B.scale.x, 1, 1 / B.scale.z); for (const c of arm.children) c.matrix.premultiply(T); }
  }
}
// one arm where it is wanted. a: the wrist from the shoulder (out, up, forward), the way the knuckles point, the way the thumb side faces; pole: where the elbow goes
export function poseArm(root, s, a, pole = [1, -0.7, -0.5]) {
  const R = root.userData.rig, B = R.body, frame = new THREE.Matrix4().makeScale(1 / B.scale.x, 1, 1 / B.scale.z), p = R['arm' + s].position, sx = p.x < 0 ? -1 : 1, S = _V().set(p.x * B.scale.x, p.y, p.z * B.scale.z), hs = R['hand' + s].scale.y;
  const W = _V().set(S.x + sx * a[0], p.y + a[1], a[2]), q = fistQ(sx * a[3], a[4], a[5], sx * a[6], a[7], a[8]); bendArm(R, s, S, W, _V().set(sx * pole[0], pole[1], pole[2]), q, W.clone().add(_V().set(0, -5.5 * hs, 0).applyQuaternion(q)), frame);
}
// where a handle lies in a hand closed round one ('hold'), in that hand's own frame: its middle, and up along it. s: the side, -1 or 1
export function holdBar(s) { const [a, b] = OPEN.bar.map((p) => new THREE.Vector3(s * p.z * OK_, 1.5 - (p.y + 9.4) * OK_ * 0.92, p.x * OK_)); return { p: a.clone().add(b).multiplyScalar(0.5), up: a.sub(b).normalize() }; }
// after animateCharacter each frame: kick (0..1) pushes the gun back and up; pitch tips it to aim up or down. carry: at ease,
// facing front with the gun slanted down across the belly (the wardrobe and the lobby, where it is the clothes you look at)
export function poseHeld(root, kick = 0, pitch = 0, carry = false) {
  const R = root.userData.rig, H = R && R.held; if (!H) return;
  const turn = H.turn = carry ? (H.twin ? 0 : -0.24) : H.pistol ? -0.5 : -0.74, B = R.body; B.rotation.y += turn; R.head.rotation.y -= turn; if (!H.pistol && !carry) R.head.rotation.z -= 0.05;
  kick = Math.round(kick * 24) / 24; pitch = Math.round(pitch * 40) / 40; const key = kick + '|' + pitch + '|' + carry; if (H.key === key) return; H.key = key;
  // the frame: where the gnome faces, at the body's middle, true to size whatever its girth
  H.frame = new THREE.Matrix4().makeScale(1 / B.scale.x, 1, 1 / B.scale.z).multiply(new THREE.Matrix4().makeRotationY(-turn));
  const rs = R.armL.position.x < 0 ? 'L' : 'R', ls = rs === 'L' ? 'R' : 'L', sh = (s) => { const p = R['arm' + s].position; return new THREE.Vector3(p.x * B.scale.x, p.y, p.z * B.scale.z).applyAxisAngle(_UPY, turn); };
  const SR = sh(rs), SL = sh(ls), wide = B.scale.z - 1, tip = new THREE.Quaternion().setFromEuler(new THREE.Euler(carry ? 0.42 : -pitch - kick * 0.12, carry ? (H.twin ? 0 : H.pistol ? 0.5 : 0.95) : 0, 0, 'YXZ')), T = (p) => p.clone().applyQuaternion(tip);
  // the grip: a pistol out in front of the beard, a long gun beside it with its stock at the shoulder
  const grip = carry ? (H.pistol ? new THREE.Vector3(H.twin ? -10 : -21, SR.y - (H.twin ? 16 : 23), (H.twin ? 45 : 33) + 12 * wide) : new THREE.Vector3(SR.x * 0.6, SR.y - 22, 30 + 14 * wide)) : H.pistol ? new THREE.Vector3(-19, SR.y - 9, 38 + 12 * wide) : new THREE.Vector3(SR.x - 2, SR.y - 14, 29 + 14 * wide);
  grip.y += Math.sin(pitch) * 14; grip.z -= kick * 5 + Math.abs(Math.sin(pitch)) * 4;
  H.holder.matrix.copy(H.frame).multiply(new THREE.Matrix4().compose(grip.clone().sub(T(H.grip)), tip, _ONE)); H.holder.matrixWorldNeedsUpdate = true;
  // the middle of a fist from where the hand begins, and how far back from that the wrist is
  const fistAt = (s, q, to) => { const h = R['hand' + s].scale, sx = R['arm' + s].scale.x * B.scale.x, sg = R['arm' + s].position.x < 0 ? 1 : -1; return to.clone().sub(new THREE.Vector3(sg * FX * h.x * sx, FY * h.y, 0).applyQuaternion(q)); };
  const wristAt = (s, q, at) => at.clone().add(new THREE.Vector3(0, 5.5 * R['hand' + s].scale.y, 0).applyQuaternion(q));
  { const q = tip.clone().multiply(fistQ(0.18, -0.12, 1, 0, 1, 0.2)), at = fistAt(rs, q, grip); bendArm(R, rs, SR, wristAt(rs, q, at), new THREE.Vector3(-1, -0.75, -0.25), q, at); }
  if (carry && H.pistol && !H.twin) return straight(R, ls);   // a pistol at ease is held in one hand
  const q = tip.clone().multiply(H.twin ? fistQ(-0.18, -0.12, 1, 0, 1, 0.2) : H.pistol ? fistQ(-0.5, 0.06, 0.9, 0, 1, 0.2) : fistQ(-0.78, 0.42, 0.46, 0.2, 0, 1)); let to;
  if (H.twin) to = grip.clone().add(T(H.support.clone().sub(H.grip)));
  else if (H.pistol) to = grip.clone().add(T(new THREE.Vector3(5, -2.5, 3)));
  else {   // as far along the fore-end as the arm goes
    const g0 = grip.clone().add(T(new THREE.Vector3(0, H.support.y - H.grip.y, 14))), g1 = grip.clone().add(T(H.support.clone().sub(H.grip))), lim = 41 * (R.aK || 1) * 1.55; let best = 1e9;
    for (let i = 0; i <= 14; i++) { const p = g1.clone().lerp(g0, i / 14), d = wristAt(ls, q, fistAt(ls, q, p)).distanceTo(SL); if (d < best) { best = d; to = p; } if (d <= lim) break; }
  }
  const at = fistAt(ls, q, to); bendArm(R, ls, SL, wristAt(ls, q, at), new THREE.Vector3(0.55, -0.45, 1), q, at);
}
// (NOTES 391) where the held gun's barrel ends, in the world: flashes and tracers start there. n: the shot's count, for twin pistols
export function heldMuzzle(root, n = 0) {
  const R = root && root.userData.rig, H = R && R.held; if (!H || !H.holder.visible) return null;
  const h = H.model.userData.hold, m = h && h.muzzle; if (!m) return null;
  H.model.updateWorldMatrix(true, false); const p = m.clone(); if (H.twin && n % 2) p.x += h.support.x - h.grip.x; return H.model.localToWorld(p);
}
// empty hands again (the village): the sleeves as they were cut, the arms swinging from the shoulder
export function unposeHeld(root) {
  const R = root.userData.rig; if (!R) return; if (R.held) { R.held.holder.visible = false; if (!R.held.key) return; R.held.key = ''; }
  straight(R, 'L'); straight(R, 'R');
}

// (NOTES 210) A gnome is some ninety small meshes in three dozen colours, each its own draw call: thirteen villagers were
// 1,250 of the village's 1,500 calls a frame. Nothing moves a gnome but its groups (legs, arms, head, body, cape...), so
// within each group the plain pieces are baked into one mesh: each piece's place and its colour go into the vertices.
// Glowing, see-through and textured pieces, and anything the rig names directly, are left as they are.
const GNOME_LOD = [[150, 0.3], [280, 0.55], [540, 1.1], [1050, 2.2], [2100, 4.5]];   // units apart at which corners merge: about a dot on the screen
const FINE_LOD = [[260, 0.3], [480, 0.55], [850, 1.1], [1500, 2.2], [2900, 4.5]];   // (NOTES 488) for what is modelled finely (scales, feathers, runes): their rims are under a unit wide and broke up at the first distances
const cmats = new Map();
function cmat(side) { if (!cmats.has(side)) { const m = toonMaterial({ rim: true, vcol: true, cloth: true }); m.side = side; cmats.set(side, m); } return cmats.get(side); }
// (NOTES 369) light that does not reach: the gnome as it stands is marked into a grid of cells, blurred near and wide, and each
// corner looks out along its own face: under the hat, behind the beard, between the arm and the coat it is darker and warmer
function* shadeSteps(root) {      /* (NOTES 591) in steps, as all that makes a figure: soon.js */
  root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(), L = [], all = [], R = root.userData.rig || {}, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const go = (o) => { if (!o.visible || o === R.gun || (R.held && o === R.held.holder)) return; if (o.isMesh && o.geometry.attributes.position && !o.material.transparent) { all.push(o); if (o.userData.compact) L.push(o); } for (const c of o.children) go(c); }; go(root); if (!L.length) return;
  const P = []; for (const m of all) { yield; const p = m.geometry.attributes.position, a = new Float32Array(p.count * 3); M.multiplyMatrices(inv, m.matrixWorld); const e = M.elements; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = i * 3; for (let k = 0; k < 3; k++) { const q = (a[j + k] = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k]); if (q < lo[k]) lo[k] = q; if (q > hi[k]) hi[k] = q; } } P.push(a); }
  const C = 3.2, pad = 4, n = [0, 1, 2].map((k) => Math.min(110, Math.ceil((hi[k] - lo[k]) / C) + pad * 2 + 1)), [nx, ny, nz] = n, o = lo.map((q) => q - pad * C), g = new Float32Array(nx * ny * nz), ic = 1 / C;
  for (let q = 0; q < P.length; q++) { yield; const a = P[q], G = all[q].geometry, I = G.index ? G.index.array : null, F = G.userData.lod ? G.userData.lod[0][2] : I ? I.length : a.length / 3; const put = (x, y, z) => { const i = ((x - o[0]) * ic) | 0, j = ((y - o[1]) * ic) | 0, k = ((z - o[2]) * ic) | 0; if (i < nx && j < ny && k < nz && i >= 0 && j >= 0 && k >= 0) g[i + nx * (j + ny * k)] = 1; };
    for (let i = 0; i < a.length; i += 3) put(a[i], a[i + 1], a[i + 2]);
    for (let i = 0; i + 2 < F; i += 3) { if (i % 12288 === 0 && i) yield; const A = (I ? I[i] : i) * 3, B = (I ? I[i + 1] : i + 1) * 3, D = (I ? I[i + 2] : i + 2) * 3, l = Math.max(Math.abs(a[A] - a[B]) + Math.abs(a[A + 1] - a[B + 1]) + Math.abs(a[A + 2] - a[B + 2]), Math.abs(a[A] - a[D]) + Math.abs(a[A + 1] - a[D + 1]) + Math.abs(a[A + 2] - a[D + 2])); if (l < C * 1.2) continue; const m = Math.min(40, Math.ceil(l * ic)); for (let s = 0; s <= m; s++) for (let t = 0; s + t <= m; t++) { const e = s / m, f = t / m; put(a[A] + (a[B] - a[A]) * e + (a[D] - a[A]) * f, a[A + 1] + (a[B + 1] - a[A + 1]) * e + (a[D + 1] - a[A + 1]) * f, a[A + 2] + (a[B + 2] - a[A + 2]) * e + (a[D + 2] - a[A + 2]) * f); } } }
  const line = new Float32Array(120), blur = (src, r) => { const b = src.slice(), w = 1 / (2 * r + 1); for (const [c, st, n1, s1, n2, s2] of [[nx, 1, ny, nx, nz, nx * ny], [ny, nx, nx, 1, nz, nx * ny], [nz, nx * ny, nx, 1, ny, nx]]) for (let y = 0; y < n2; y++) for (let x = 0; x < n1; x++) { const o0 = x * s1 + y * s2; for (let i = 0; i < c; i++) line[i] = b[o0 + i * st]; let sum = 0; for (let i = 0; i <= r && i < c; i++) sum += line[i]; for (let i = 0; i < c; i++) { b[o0 + i * st] = sum * w; if (i + r + 1 < c) sum += line[i + r + 1]; if (i - r >= 0) sum -= line[i - r]; } } return b; };
  yield; const n1 = blur(g, 1); yield; const near = blur(n1, 1); yield; const w1 = blur(near, 2); yield; const wide = blur(w1, 2); yield; const at = (f, x, y, z) => { x = (x - o[0]) * ic - 0.5; y = (y - o[1]) * ic - 0.5; z = (z - o[2]) * ic - 0.5; const i = x | 0, j = y | 0, k = z | 0; if (i < 0 || j < 0 || k < 0 || i + 1 >= nx || j + 1 >= ny || k + 1 >= nz) return 0; const u = x - i, w = y - j, t = z - k, b = i + nx * (j + ny * k), c = nx * ny; return (f[b] * (1 - u) + f[b + 1] * u) * (1 - w) * (1 - t) + (f[b + nx] * (1 - u) + f[b + nx + 1] * u) * w * (1 - t) + (f[b + c] * (1 - u) + f[b + c + 1] * u) * (1 - w) * t + (f[b + c + nx] * (1 - u) + f[b + c + nx + 1] * u) * w * t; };
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (const m of L) { const a = P[all.indexOf(m)], N = m.geometry.attributes.normal, K = m.geometry.attributes.color.array; M.multiplyMatrices(inv, m.matrixWorld); const e = M.elements;
    for (let i = 0; i < N.count; i++) { if (!(i & 2047)) yield; const j = i * 3, x = N.getX(i), y = N.getY(i), z = N.getZ(i), qx = e[0] * x + e[4] * y + e[8] * z, qy = e[1] * x + e[5] * y + e[9] * z, qz = e[2] * x + e[6] * y + e[10] * z, l = 1 / (Math.hypot(qx, qy, qz) || 1), d1 = C * 1.9 * l, d2 = C * 5 * l;
      const s = (1 - 0.58 * ss(0.12, 0.5, at(near, a[j] + qx * d1, a[j + 1] + qy * d1, a[j + 2] + qz * d1))) * (1 - 0.45 * ss(0.05, 0.3, at(wide, a[j] + qx * d2, a[j + 1] + qy * d2, a[j + 2] + qz * d2)));
      K[j] *= 0.5 + 0.5 * s; K[j + 1] *= 0.42 + 0.58 * s; K[j + 2] *= 0.44 + 0.56 * s; } m.geometry.attributes.color.needsUpdate = true; }
}
export function* compactSteps(root, plain = false) {   // plain: no coarser copies made (what comes next makes its own, NOTES 415)
  const T0 = performance.now();
  const R = root.userData.rig || {}, keep = new Set(Object.values(R).flatMap((o) => (Array.isArray(o) ? o : [o])).filter((o) => o && o.isMesh)), groups = [];
  root.traverse((o) => { if (!o.isMesh && o.children.some((c) => c.isMesh)) groups.push(o); });
  // (NOTES 364) a group nothing names or moves is only a way of placing pieces: its pieces go up into the first one above that is
  { const named = new Set([root]); for (const o of Object.values(R)) { if (o && o.isObject3D) named.add(o); else if (Array.isArray(o)) for (const q of o) if (q && q.isObject3D) named.add(q); }
    for (let i = groups.length - 1; i >= 0; i--) { const g = groups[i]; if (named.has(g) || g.userData.keep || g.name || !g.visible || Object.keys(g.userData).length) continue; let up = g.parent; const M = new THREE.Matrix4(); g.updateMatrix(); M.copy(g.matrix); while (up && !named.has(up) && !up.name) { up.updateMatrix(); M.premultiply(up.matrix); up = up.parent; } if (!up) continue;
      let ok = true; for (let q = g.parent; q && q !== up; q = q.parent) if (!q.visible) ok = false; if (!ok) continue;
      for (const m of g.children.slice()) { if (!m.isMesh || keep.has(m) || m.children.length || m.userData.keep) continue; m.updateMatrix(); m.matrix.premultiply(M); m.userData.baked = m.matrix.clone(); m.matrixAutoUpdate = false; up.add(m); }
      if (!groups.includes(up)) groups.push(up); } }
  const v = new THREE.Vector3(), nm = new THREE.Matrix3(); let before = 0, after = 0;
  for (const g of groups) {
    yield;
    const buckets = new Map(), glows = new Map();
    for (const m of g.children) {
      if (!m.isMesh) continue; before++;
      if (m.isInstancedMesh || m.isSkinnedMesh || keep.has(m) || !m.visible || m.children.length || m.userData.keep) continue;
      const M = m.material, u = M && M.uniforms, A = m.geometry.attributes;
      if (u && u.uColor && !u.map && u.uGlow && u.uGlow.value > 0 && !M.transparent && !M.vertexColors && A.position && A.normal) { if (!glows.has(M)) glows.set(M, []); glows.get(M).push(m); continue; }
      if (!u || !u.uColor || u.map || (u.uGlow && u.uGlow.value > 0) || M.transparent || !(M.defines && M.defines.LX_RIM) || !A.position || !A.normal) continue;
      if (!buckets.has(M.side)) buckets.set(M.side, []); buckets.get(M.side).push(m);
    }
    for (const [M, L] of glows) {   // (NOTES 433) lights of one colour in one group are one mesh too
      if (L.length < 2) continue; const pos = [], nor = [], idx = [];
      for (const m of L) { if (!m.userData.baked) m.updateMatrix(); const G0 = m.geometry, P = G0.attributes.position, N = G0.attributes.normal, vo = pos.length / 3, flip = m.matrix.determinant() < 0, n = G0.index ? G0.index.count : P.count; nm.getNormalMatrix(m.matrix);
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); }
        for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map((k) => vo + (G0.index ? G0.index.getX(i + k) : i + k)); idx.push(q[0], flip ? q[2] : q[1], flip ? q[1] : q[2]); } }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g2.setIndex(idx);
      const mesh = new THREE.Mesh(g2, M); mesh.userData.ownGeo = true; mesh.renderOrder = L[0].renderOrder; mesh.frustumCulled = L[0].frustumCulled; for (const m of L) g.remove(m); g.add(mesh);
    }
    for (const [side, L] of buckets) {
      let nv = 0, ni = 0; for (const m of L) { const G0 = m.geometry; nv += G0.attributes.position.count; ni += G0.index ? G0.index.count : G0.attributes.position.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0;
      for (const m of L) {
        yield; if (!m.userData.baked) m.updateMatrix(); const G0 = m.geometry, P = G0.attributes.position, N = G0.attributes.normal, K = M3col(m), CA = m.material.vertexColors ? G0.attributes.color : null, flip = m.matrix.determinant() < 0;
        nm.getNormalMatrix(m.matrix);
        for (let i = 0; i < P.count; i++) {
          if (!(i & 4095) && i) yield; v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); pos[(vo + i) * 3] = v.x; pos[(vo + i) * 3 + 1] = v.y; pos[(vo + i) * 3 + 2] = v.z;
          v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[(vo + i) * 3] = v.x; nor[(vo + i) * 3 + 1] = v.y; nor[(vo + i) * 3 + 2] = v.z;
          col[(vo + i) * 3] = K.r * (CA ? CA.getX(i) : 1); col[(vo + i) * 3 + 1] = K.g * (CA ? CA.getY(i) : 1); col[(vo + i) * 3 + 2] = K.b * (CA ? CA.getZ(i) : 1);
        }
        const n = G0.index ? G0.index.count : P.count;
        for (let i = 0; i < n; i += 3) { const a = G0.index ? G0.index.getX(i) : i, b = G0.index ? G0.index.getX(i + 1) : i + 1, c = G0.index ? G0.index.getX(i + 2) : i + 2; idx[io++] = vo + a; idx[io++] = vo + (flip ? c : b); idx[io++] = vo + (flip ? b : c); }
        vo += P.count;
      }
      const geo2 = new THREE.BufferGeometry(); geo2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo2.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo2.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo2.setIndex(new THREE.BufferAttribute(idx, 1));
      const mesh = new THREE.Mesh(geo2, cmat(side)); mesh.userData.compact = true; if (ni > 1500 && !plain) { yield* lodSteps(geo2, L.some((m) => m.geometry.userData.fine) ? FINE_LOD : GNOME_LOD); mesh.onBeforeRender = lodPick; } mesh.renderOrder = L[0].renderOrder; mesh.frustumCulled = L[0].frustumCulled;
      for (const m of L) g.remove(m); g.add(mesh);
    }
  }
  root.traverse((o) => { if (!o.isMesh || o.userData.compact) return; const M = o.material, u = M && M.uniforms; if (!u || !u.uColor || u.map || (u.uGlow && u.uGlow.value > 0) || M.transparent || !(M.defines && M.defines.LX_RIM) || M.defines.LX_CLOTH) return;   // what stays on its own (the rig moves it) still gets the cloth
    const k = 'k' + u.uColor.value.getHexString() + M.side + (M.vertexColors ? 'v' : ''); if (!cmats.has(k)) { const m = toonMaterial({ rim: true, vcol: !!M.vertexColors, cloth: true }); m.side = M.side; m.uniforms.uColor.value.copy(u.uColor.value); cmats.set(k, m); } o.material = cmats.get(k); });
  const T1 = performance.now(); try { yield* shadeSteps(root); } catch (e) { /* as it was */ }
  root.traverse((o) => { if (o.isMesh) after++; });
  root.userData.compact = [before, after]; if (typeof window !== 'undefined') { window.__compactMs = (window.__compactMs || 0) + performance.now() - T0; window.__shadeMs = (window.__shadeMs || 0) + performance.now() - T1; }
  return root;
}
export function compactCharacter(root, plain = false) { return run(compactSteps(root, plain)); }
function M3col(m) { return m.material.uniforms.uColor.value; }
// a figure that is not needed any more gives back what the graphics card keeps for it (NOTES 537: the wardrobe left one behind with every click)
export function dropCharacter(root) { if (!root) return; root.removeFromParent(); root.traverse((o) => { if (o.isMesh && (o.userData.compact || o.userData.ownGeo)) o.geometry.dispose(); }); }
