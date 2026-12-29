// (NOTES 550) The Mother Mold's body: one carved, boned model (tools/blender/beh_mother.py -> public/beh_mother.json). A red toadstool on a body of pale stalk, the dragon's ribs round
// its last fire, two long arms with claws, eight roots for legs. Nothing here knows of the fight (mothermold.js): that puts numbers in T, where she is to be, how she holds herself and what
// each hand is to do, and she goes there with weight. What hangs on her (cap, threads, ribs, trailing roots) comes after by itself. World frame; she looks along (sin yaw, cos yaw), her
// left is (cos yaw, -sin yaw). Hands and arms: 0 her left (+1), 1 her right (-1).
import * as THREE from 'three';
import { loadRig, Rigged } from './rigged.js';
import { SORTS } from './sorts.js';
import { toonMaterial } from './render.js';

const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const K = 0.92;             // how big she is drawn: the model stands 1,780 high in its own measure
// her joints in the model's own measure (beh_mother.py has the same, "points")
const SP = [[0, 330, 0], [0, 470, -5], [0, 640, -10], [0, 872, 12], [0, 996, 44]], CAP = [0, 1228, 32], JAW = [0, 1052, 44], HEART = [0, 652, 100], RIB = [120, 700, -150], SH = [262, 815, -10], EL = [597, 590, -40], WR = [927, 375, 40], HAIR = [[96, 1196, 9], [-96, 1196, 9], [0, 1196, -91]], EYE = [60, 1115, 154], MAW = [0, 978, 101];
const v3 = (a) => V3(a[0], a[1], a[2]), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), A1 = dist(SH, EL) * K, A2 = dist(EL, WR) * K;
export const REACH = A1 + A2, HIP0 = SP[0][1] * K, NLEG = 8;
const LEG = Array.from({ length: NLEG }, (_, i) => { const a = (i + 0.5) / NLEG * TAU, c = Math.cos(a), s = Math.sin(a); return { a, c, s, J: [[c * 128, 262, s * 128], [c * 372, 344, s * 372], [c * 610, 146, s * 610], [c * 806, 8, s * 806]] }; }), LL = [0, 1, 2].map((k) => dist(LEG[0].J[k], LEG[0].J[k + 1]) * K);
export const FOOT = 806 * K;
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _x = V3(), _y = V3(), _z = V3(), _u = V3(), _w = V3(), _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(), KS = V3(K, K, K);

// numbers and places that go where they are wanted with weight
export class Sp { constructor(x = 0) { this.x = x; this.v = 0; } to(w, hz, dt, z = 0.75) { const o = hz * TAU; let n = Math.max(1, Math.min(6, Math.ceil(dt / 0.009))); const h = dt / n; while (n--) { this.v += (o * o * (w - this.x) - 2 * z * o * this.v) * h; this.x += this.v * h; } return this.x; } set(x) { this.x = x; this.v = 0; return x; } }
export class Sv { constructor(x = 0, y = 0, z = 0) { this.p = V3(x, y, z); this.v = V3(); } to(w, hz, dt, z = 0.75) { const o = hz * TAU; let n = Math.max(1, Math.min(6, Math.ceil(dt / 0.009))); const h = dt / n, p = this.p, v = this.v; while (n--) { v.x += (o * o * (w.x - p.x) - 2 * z * o * v.x) * h; v.y += (o * o * (w.y - p.y) - 2 * z * o * v.y) * h; v.z += (o * o * (w.z - p.z) - 2 * z * o * v.z) * h; p.addScaledVector(v, h); } return p; } set(w) { this.p.copy(w); this.v.set(0, 0, 0); } }

// a frame that stands at p, its y along y, its z as near to z as it goes
const frame = (M, p, y, z) => { _y.copy(y).normalize(); _x.crossVectors(_y, z); if (_x.lengthSq() < 1e-8) _x.set(1, 0, 0); _x.normalize(); _z.crossVectors(_x, _y); return M.makeBasis(_x, _y, _z).setPosition(p); };

const FIREV = 'varying vec3 o; varying float f; void main() { o = position; vec4 w = modelMatrix * vec4(position, 1.0); f = max(0.0, dot(normalize(mat3(modelMatrix) * normal), normalize(cameraPosition - w.xyz))); gl_Position = projectionMatrix * viewMatrix * w; }';
const heartMat = () => new THREE.ShaderMaterial({ uniforms: { k: { value: 1 }, t: { value: 0 }, hit: { value: 0 } }, vertexShader: FIREV, fragmentShader: `uniform float k; uniform float t; uniform float hit; varying vec3 o; varying float f;
  void main() { vec3 q = o * 3.4; float a = sin(q.x * 1.7 + t * 1.3 + sin(q.y * 2.1 - t)) * sin(q.y * 1.9 - t * 0.9 + sin(q.z * 1.6 + t * 0.7)), v = 1.0 - smoothstep(0.02, 0.20, abs(a)), h = clamp(k, 0.0, 1.6);
    vec3 c = mix(vec3(0.56, 0.05, 0.02), vec3(1.0, 0.34, 0.05), smoothstep(0.0, 0.9, h * (0.45 + 0.55 * f))); c = mix(c, vec3(1.0, 0.82, 0.36), v * 0.75 * min(1.0, h)); c = mix(c, vec3(1.0, 0.95, 0.70), pow(f, 3.0) * 0.55 * min(1.0, h)); gl_FragColor = vec4(mix(c, vec3(1.0, 0.98, 0.9), hit * 0.7), 1.0); }` });
const glowMat = (r, g, b, p = 2.4) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0.3 } }, vertexShader: FIREV, fragmentShader: `uniform float a; varying vec3 o; varying float f; void main() { gl_FragColor = vec4(vec3(${r.toFixed(2)}, ${g.toFixed(2)}, ${b.toFixed(2)}) * a * pow(max(0.0, f), ${p.toFixed(1)}), 1.0); }` });
// an eye: a coal in a dark hole. at: where its bright middle is; w: how far open
const eyeMat = () => new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, hot: { value: 0.5 }, at: { value: new THREE.Vector2(0, 0) } }, vertexShader: FIREV, fragmentShader: `uniform float t; uniform float hot; uniform vec2 at; varying vec3 o; varying float f;
  void main() { float r = length((o.xy - at) * vec2(1.0, 1.0)), s = 1.0 - smoothstep(0.10, 0.17, abs(o.x - at.x) + 0.10 * abs(o.y)); vec3 c = mix(vec3(1.0, 0.94, 0.62), vec3(1.0, 0.52, 0.08), smoothstep(0.10, 0.62, r)); c = mix(c, vec3(0.80, 0.14, 0.03), smoothstep(0.62, 1.0, r)); c = mix(c, c * vec3(1.15, 1.05, 0.9) + 0.12, hot * (0.8 + 0.2 * sin(t * 7.0))); gl_FragColor = vec4(mix(c, vec3(0.10, 0.02, 0.02), s * 0.92), 1.0); }` });

// she falls to ash: uGone.x how far that has got (from her roots up; 0 none, 1.3 all), uGone.y how grey she is. Her cap stays whole
const ashMat = (m) => {
  const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('mother: the toon shader has changed: ' + a.slice(0, 40)); return s.replace(a, b); }; m.uniforms.uGone = { value: new THREE.Vector4(0, 0, 0, 0) }; m.uniforms.uFire = { value: new THREE.Vector4(0, 0, 0, 0) };   // uFire: where her heart is in the world, and how bright; it lights all that is round it
 
  m.vertexShader = swap(m.vertexShader, 'void main() {', 'attribute vec3 aRest; attribute float aCap; varying vec3 vRst; varying float vCap; void main() { vRst = aRest; vCap = aCap;'); m.fragmentShader = swap(m.fragmentShader, 'void main() {\n        vec3 col = uColor * vCol;', `varying vec3 vRst; varying float vCap; uniform vec4 uGone; uniform vec4 uFire; float gh3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); } float gn3(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec2 o = vec2(1.0, 0.0); return mix(mix(mix(gh3(i), gh3(i + o.xyy), f.x), mix(gh3(i + o.yxy), gh3(i + o.xxy), f.x), f.y), mix(mix(gh3(i + o.yyx), gh3(i + o.xyx), f.x), mix(gh3(i + o.yxx), gh3(i + o.xxx), f.x), f.y), f.z); }
      void main() {
        vec3 col = uColor * vCol; float gE = 0.0; if (uGone.x + uGone.y > 0.0) { float cap = step(0.5, vCap), q = 0.10 + clamp(vRst.y / 1250.0, 0.0, 1.0) * 0.80 + 0.30 * (gn3(vRst * 0.021) * 0.65 + gn3(vRst * 0.063) * 0.35); if (cap < 0.5 && uGone.x > 0.0) { if (q < uGone.x) discard; gE = 1.0 - smoothstep(0.0, 0.07, q - uGone.x); } col = mix(col, vec3(dot(col, vec3(0.30, 0.55, 0.15))) * vec3(0.66, 0.62, 0.64) + 0.03, uGone.y * (1.0 - 0.75 * cap)); col = mix(col, vec3(0.07, 0.04, 0.05), 0.8 * smoothstep(0.0, 0.5, gE)); }`);
  m.fragmentShader = swap(m.fragmentShader, 'c += col * uGlow + blightGlow + litTint.rgb * gloss * band;', 'c += col * uGlow + blightGlow + litTint.rgb * gloss * band; { vec3 fL = uFire.xyz - vW; float fd = length(fL), fa = max(0.0, 1.0 - fd / 820.0); fL /= max(fd, 1.0); c += col * vec3(1.0, 0.52, 0.18) * (uFire.w * fa * fa * (0.25 + 1.05 * max(0.0, dot(n, fL)))); } c = mix(c, mix(vec3(0.9, 0.22, 0.04), vec3(1.0, 0.80, 0.40), gE), smoothstep(0.45, 0.95, gE));'); return m;
};
// the fire of her heart by itself, once it has left her: lay(where, how big, turned, time, how bright)
export class HeartBall {
  constructor(root, geo) { this.G = new THREE.Group(); root.add(this.G); this.m = new THREE.Mesh(geo, heartMat()); this.g = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), glowMat(1, 0.46, 0.12)); this.m.userData.noShadow = this.g.userData.noShadow = true; this.g.scale.setScalar(2.6); this.g.material.uniforms.a.value = 0.5; this.G.add(this.m); this.G.add(this.g); this.G.visible = false; }
  lay(p, r, q, time, k = 1) { this.G.visible = r > 2; this.G.position.copy(p); this.G.scale.setScalar(Math.max(0.01, r)); this.m.quaternion.copy(q); this.m.material.uniforms.t.value = time; this.m.material.uniforms.k.value = k; }
  hide() { this.G.visible = false; }
}

export class Mother {
  constructor(root) {
    this.G = new THREE.Group(); this.G.visible = false; root.add(this.G); this.shown = true; this.ready = false; this.T = {}; this.t = 0; this.fast = true; this.F = V3(0, 0, 1); this.L = V3(1, 0, 0); this.SF = V3(0, 0, 1); this.SL = V3(1, 0, 0);
    this.hip = new Sv(0, HIP0, 0); this.yaw = new Sp(0); this.lean = new Sp(0); this.side = new Sp(0); this.hunch = new Sp(0); this.tw = new Sp(0); this.hy = new Sp(0); this.hp = new Sp(0); this.hr = new Sp(0); this.jaw = new Sp(0); this.ribs = new Sp(0); this.kn = new Sp(1); this.lid = new Sp(1); this.neck = new Sp(0); this.capX = new Sp(0); this.capZ = new Sp(0); this.capY = new Sv(); this.hairS = new Sv();
    this.spine = [0, 1, 2, 3, 4].map(() => V3()); this.B = [0, 1, 2, 3, 4].map(() => new THREE.Matrix4()); this.head = new THREE.Group(); this.G.add(this.head);
    this.h = [1, -1].map((e, i) => ({ i, e, sh: V3(), elbow: V3(), p: new Sv(), f: new Sv(0, -1, 0), b: new Sv(e, 0, 0), pole: new Sv(e, -0.4, -0.6), c: new Sp(0.3), s: new Sp(0.4), th: new Sp(0.3), M: new THREE.Matrix4(), Mu: new THREE.Matrix4(), Ml: new THREE.Matrix4() }));
    this.leg = LEG.map((q, i) => ({ i, q, p: V3(), from: V3(), to: V3(), u: 1, T: 0.26, lift: 130, s: new Sv(), A: V3(), B: V3(), C: V3(), D: V3() })); this.feetSet = false;
    this.heart = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), heartMat()); this.heart.userData.noShadow = true; { const p = this.heart.geometry.attributes.position, v = V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.10 * Math.sin(v.x * 4 + v.y * 3) * Math.cos(v.z * 4 - v.y * 2) + 0.05 * Math.sin(v.y * 9 + v.x * 5); v.multiplyScalar(n); v.x *= 0.94; v.y *= 1.12 - 0.16 * v.y; p.setXYZ(i, v.x, v.y, v.z); } this.heart.geometry.computeVertexNormals(); } this.G.add(this.heart);
    this.glowM = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), glowMat(1, 0.46, 0.12)); this.glowM.userData.noShadow = true; this.G.add(this.glowM);
    this.eyes = [1, -1].map((e) => { const g = new THREE.Group(), y = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), eyeMat()), l = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), glowMat(1, 0.55, 0.14, 2.0)); y.userData.noShadow = l.userData.noShadow = true; g.position.set(e * EYE[0], EYE[1], EYE[2]).sub(v3(SP[4])).multiplyScalar(K); g.rotation.set(-0.06, e * 0.20, e * 0.16); g.add(y); g.add(l); l.scale.setScalar(78 * K); this.head.add(g); return { e, g, y, l }; });
    this.maw = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), glowMat(1, 0.36, 0.08, 1.2)); this.maw.userData.noShadow = true; this.maw.position.copy(v3(MAW)).sub(v3(SP[4])).multiplyScalar(K); this.head.add(this.maw);
    this.rest(); this.T.hip.set(0, HIP0, 0); this.T.yaw = 0;
    loadRig('mother').then((D) => { if (!D || !this.G) return; this.setup(D); });
  }
  // the bones as the model stands, and how each hangs on the last
  setup(D) {
    this.rig = new Rigged(D); ashMat(this.rig.mesh.material); this.names = D.bones; const N = (this.ix = {}); D.bones.forEach((b, i) => (N[b] = i)); const cp = new Uint8Array(D.n); for (let i = 0; i < D.n; i++) cp[i] = D.bi[i * 4] === N.cap ? 1 : 0; this.rig.mesh.geometry.setAttribute('aCap', new THREE.BufferAttribute(cp, 1)); const R = (this.rm = D.bones.map(() => new THREE.Matrix4())), P = D.points, at = (n, p) => R[N[n]].makeTranslation(p[0], p[1], p[2]); this.mats = D.bones.map(() => new THREE.Matrix4());
    ['pelvis', 'spine', 'chest', 'neck', 'head'].forEach((n, i) => at(n, SP[i])); at('cap', CAP); at('jaw', JAW); at('rib0', RIB); at('rib1', [-RIB[0], RIB[1], RIB[2]]); HAIR.forEach((p, i) => at('hair' + i, p)); this.fin = [];
    for (const [i, e] of [[0, 1], [1, -1]]) {
      const S = V3(SH[0] * e, SH[1], SH[2]), E = V3(EL[0] * e, EL[1], EL[2]), W = V3(WR[0] * e, WR[1], WR[2]), pole = _a.copy(E).sub(_b.copy(S).add(W).multiplyScalar(0.5)).clone(); frame(R[N['up' + i]], S, _b.copy(E).sub(S), pole); frame(R[N['lo' + i]], E, _b.copy(W).sub(E), pole); const H = P.hand[i], X = v3(H[0]), Y = v3(H[1]), Z = v3(H[2]); R[N['hand' + i]].makeBasis(_a.crossVectors(Y, Z).clone(), Y, Z).setPosition(W); void X;
      const hi = R[N['hand' + i]].clone().invert(), F = P.fin[i].map(([o, m, t, z], q) => { const O = v3(o), Mi = v3(m), Ti = v3(t), z1 = v3(z), A = R[N[`f${i}${q}a`]], B = R[N[`f${i}${q}b`]]; frame(A, O, _b.copy(Mi).sub(O), z1); frame(B, Mi, _b.copy(Ti).sub(Mi), z1); return { a: hi.clone().multiply(A), b: A.clone().invert().multiply(B), l: Ti.distanceTo(Mi) }; }); this.fin.push(F);
    }
    LEG.forEach((q, i) => { const J = q.J.map(v3), side = V3(-q.s, 0, q.c); for (let k = 0; k < 3; k++) this.seg(R[N['g' + i + 'abc'[k]]], J[k], J[k + 1], side); });
    this.rig.bind(R); this.rig.mesh.userData.keep = true; this.G.add(this.rig.mesh); this.ready = true; this.fast = true;
  }
  seg(M, a, b, side) { _y.copy(b).sub(a).normalize(); _x.copy(side).addScaledVector(_y, -side.dot(_y)).normalize(); _z.crossVectors(_x, _y); return M.makeBasis(_x, _y, _z).setPosition(a); }

  // ---------------------------------------------------------------- what she is asked to do. rest(): what holds when nothing else is said this frame
  //   hip, yaw; lean ahead, side, hunch (shoulders and neck ahead), tw (shoulders turned on the hips); look a place, nod, tilt, turnH; jaw 0..1; ribs open 0..1; lid 0 shut .. 1 wide
  //   feet: 'root' they stay where they stand, 'walk' they step after her, 'air' they trail, 'hang' they dangle
  rest() {
    const T = this.T; Object.assign(T, { hz: 1.5, bz: 0.8, yhz: 1.1, yz: 0.9, lean: 0.10, side: 0, hunch: 0.25, tw: 0, sz: 0.72, shz: 1.9, look: null, nod: 0, tilt: 0, turnH: 0, hhz: 2.4, jaw: 0, jhz: 5, ribs: 0, lid: 0.8, breath: 1, feet: 'root', ring: FOOT * 0.97, step: 170, stepT: 0.26, neck: 0 }); T.hip ??= V3(0, HIP0, 0); T.yaw ??= 0; T.heat ??= 0;
    T.h ??= [0, 1].map(() => ({ p: V3(), f: V3(0, -1, 0), b: V3(0, 0, 1), pole: V3() })); for (const h of T.h) { h.own = false; h.hz = 2.6; h.z = 0.72; h.c = 0.35; h.s = 0.45; h.th = 0.35; h.po = false; h.shrug = 0; }
  }
  // a hand: its wrist at p, fingers along f, its back to b; c how far shut (0 flat, 1 a fist), s how far spread, th the thumb; po: which way the elbow goes
  hand(i, p, f, b, c = 0.3, o = {}) { const h = this.T.h[i]; h.p.copy(p); h.f.copy(f).normalize(); h.b.copy(b).normalize(); h.c = c; h.th = c; h.own = true; if (o.pole) { h.pole.copy(o.pole); h.po = true; } for (const k in o) if (k !== 'pole') h[k] = o[k]; return h; }
  // a place in her own frame (to her left, up, ahead), from the middle of her shoulders; and a direction
  own(x, y, z, out = V3()) { return out.copy(this.spine[3]).addScaledVector(this.L, x).addScaledVector(UP, y).addScaledVector(this.F, z); }
  dir(x, y, z, out = V3()) { return out.set(0, 0, 0).addScaledVector(this.L, x).addScaledVector(UP, y).addScaledVector(this.F, z); }
  // the tip of finger q (0 to 3) of hand i; the middle of its palm
  tip(i, q, out = V3()) { if (!this.ready) return out.copy(this.h[i].p.p); const F = this.fin[i][q]; return out.set(0, F.l + 60, 0).applyMatrix4(this.mats[this.ix[`f${i}${q}b`]]); }
  palm(i, out = V3()) { return out.set(0, 90, -40).applyMatrix4(this.h[i].M); }
  snap() { this.fast = true; }
  // all her roots come down at once in a ring r wide
  stamp(r) { for (const l of this.leg) { l.from.copy(l.p); this.home(l.q, r, l.to); l.to.y = this.ground ? this.ground(l.to.x, l.to.z) : 0; l.u = 0; l.T = 0.07; l.lift = 0; } this.turnOf = 0; }
  // root i is torn out of the ground and set down again
  pluck(i, lift = 260, T = 0.5) { const l = this.leg[i]; l.from.copy(l.p); this.home(l.q, this.T.ring, l.to); l.to.y = this.ground ? this.ground(l.to.x, l.to.z) : 0; l.u = 0; l.T = T; l.lift = lift; }
  // her cap takes a blow: up (or down), forward, to her left
  nudge(up, f = 0, l = 0) { this.capY.v.y -= up; this.capX.v += f; this.capZ.v += l; }

  // ---------------------------------------------------------------- every frame
  tick(dt, time) {
    this.t = time; const T = this.T, fast = this.fast, sp = (S, w, hz, z) => (fast ? S.set(w) : S.to(w, hz, dt, z)), sv = (S, w, hz, z) => { if (fast) S.set(w); else S.to(w, hz, dt, z); return S.p; };
    const br = Math.sin(time * 1.5) * T.breath, hy0 = this.hip.v.y; sv(this.hip, T.hip, T.hz, T.bz); { const y = this.yaw; if (fast) y.set(T.yaw); else { y.x = T.yaw - wrap(T.yaw - y.x); y.to(T.yaw, T.yhz, dt, T.yz); } } const Y = this.yaw.x; this.F.set(Math.sin(Y), 0, Math.cos(Y)); this.L.set(Math.cos(Y), 0, -Math.sin(Y)); const F = this.F, L = this.L;
    const le = sp(this.lean, T.lean + 0.012 * br, T.shz, T.sz), si = sp(this.side, T.side, T.shz * 0.95, T.sz), hu = sp(this.hunch, T.hunch + 0.02 * br, T.shz, T.sz), tw = sp(this.tw, T.tw, T.shz * 1.1, T.sz);
    // hips, waist, breast, neck, head: each stands on the one below
    const S = this.spine, B = this.B, up = (l, s, o) => o.copy(UP).multiplyScalar(Math.cos(l) * Math.cos(s)).addScaledVector(F, Math.sin(l) * Math.cos(s)).addScaledVector(L, Math.sin(s)), fw = (a, o) => o.copy(F).multiplyScalar(Math.cos(a)).addScaledVector(L, Math.sin(a));
    // her head: at whom she looks
    { let ya = tw * 0.5 + T.turnH, pi = 0.06 + T.nod; if (T.look) { const d = _u.copy(T.look).sub(S[4]); d.y -= 110; const u = d.dot(L), w = d.dot(F); ya = clamp(Math.atan2(u, w), -1.15, 1.15) + T.turnH; pi = clamp(-Math.atan2(d.y, Math.hypot(u, w)), -0.6, 0.7) + T.nod; } sp(this.hy, ya, T.hhz, 0.8); sp(this.hp, pi, T.hhz, 0.8); sp(this.hr, T.tilt + si * 0.4, T.hhz * 0.8, 0.7); }
    const nk = sp(this.neck, T.neck + 0.8 * clamp(T.jaw, 0, 1), 3, 0.7); const AN = [[le * 0.45, si * 0.5, 0], [le, si, tw * 0.4], [le + hu * 0.55, si * 1.15, tw], [le + hu * 1.15, si * 1.1, tw * 0.8 + this.hy.x * 0.25]]; S[0].copy(this.hip.p);
    for (let i = 0; i < 4; i++) { frame(B[i], S[i], up(AN[i][0], AN[i][1], _a), fw(AN[i][2], _b)); _c.set(SP[i + 1][0] - SP[i][0], SP[i + 1][1] - SP[i][1] + (i === 2 ? 4 * br : i === 3 ? 46 * nk : 0), SP[i + 1][2] - SP[i][2] + (i === 3 ? 52 * nk : 0)).multiplyScalar(K); S[i + 1].copy(_c.applyMatrix4(B[i])); }
    this.SL.setFromMatrixColumn(B[2], 0); this.SF.setFromMatrixColumn(B[2], 2); this.head.position.copy(S[4]); this.head.rotation.set(this.hp.x, Y + this.hy.x, -this.hr.x, 'YXZ'); this.head.updateMatrix(); B[4].copy(this.head.matrix);
    const ja = sp(this.jaw, T.jaw, T.jhz, 0.7), ri = sp(this.ribs, T.ribs, 3.2, 0.55), li = sp(this.lid, T.lid, 6); this.bl = (this.bl ?? 2) - dt; if (this.bl < -0.12) this.bl = 1.8 + Math.random() * 3.6;
    for (const h of this.h) this.arm(h, T.h[h.i], dt, time, sv, sp);
    this.legs(dt, time, fast); this.fast = false; if (!this.shown || !this.ready) return;
    // the fire
    { const k = this.kn.x, bt = 0.5 + 0.5 * Math.sin(time * 5.2); this.heart.position.set(HEART[0] - SP[2][0], HEART[1] - SP[2][1], HEART[2] - SP[2][2]).multiplyScalar(K).applyMatrix4(B[2]); this.heart.quaternion.setFromRotationMatrix(B[2]); this.heart.scale.setScalar(86 * K * (1 + 0.05 * bt * k + 0.10 * ri)); const u = this.heart.material.uniforms; u.t.value = time; u.k.value = k * (0.86 + 0.14 * bt); u.hit.value = Math.max(0, k - 1.05); this.rig.mesh.material.uniforms.uFire.value.set(this.heart.position.x, this.heart.position.y, this.heart.position.z, k * (1.05 + 0.25 * bt + 0.5 * ri)); this.glowM.position.copy(this.heart.position); this.glowM.scale.setScalar(330 * K * (1 + 0.15 * ri)); this.glowM.material.uniforms.a.value = 0.34 * k + 0.08 * bt + 0.25 * ri; }
    { const bk = this.bl < 0 ? 0.06 : 1; for (const q of this.eyes) { const w = clamp(li, 0, 1.15) * bk; q.y.scale.set(35 * K, Math.max(1.5, 26 * w) * K, 13 * K); q.y.material.uniforms.t.value = time; q.y.material.uniforms.hot.value = T.heat; q.l.material.uniforms.a.value = (0.40 + 0.30 * T.heat) * clamp(w, 0, 1); if (T.look) { q.y.getWorldPosition(_a); this.head.getWorldQuaternion(_q).invert(); _b.copy(T.look).sub(_a).applyQuaternion(_q).normalize(); const u = q.y.material.uniforms.at.value, d = Math.min(1, dt * 12); u.x += (clamp(_b.x * 0.9 - q.e * 0.06, -0.5, 0.5) - u.x) * d; u.y += (clamp(_b.y * 0.6, -0.4, 0.4) - u.y) * d; } } }
    { const o = clamp(ja, 0, 1); this.maw.scale.set((56 + 14 * o) * K, (34 + 62 * o) * K, 40 * K); this.maw.position.y = (MAW[1] - SP[4][1] - 26 * o) * K; this.maw.material.uniforms.a.value = (0.25 + 0.85 * o) * (0.55 + 0.45 * T.heat + 0.12 * Math.sin(time * 19) * o); }
    this.bones(dt, time, ja, ri, hy0, fast); this.G.visible = true;   /* (NOTES 550) not to be seen before every part of her is where it belongs */
  }
  arm(h, t, dt, time, sv, sp) {
    const { e, i } = h, B = this.B[2], SL = this.SL, SF = this.SF; h.sh.set((SH[0] - SP[2][0]) * e, SH[1] - SP[2][1], SH[2] - SP[2][2]).multiplyScalar(K).applyMatrix4(B);
    if (!t.own) { t.p.copy(h.sh).addScaledVector(SL, e * 210).addScaledVector(UP, -560 + 9 * Math.sin(time * 1.3 + i * 1.7)).addScaledVector(SF, 210); t.f.copy(SF).multiplyScalar(0.55).addScaledVector(UP, -0.80).addScaledVector(SL, -e * 0.12); t.b.copy(SL).multiplyScalar(e * 0.8).addScaledVector(SF, 0.55).addScaledVector(UP, 0.2); }
    if (!t.po) t.pole.copy(SL).multiplyScalar(e * 0.9).addScaledVector(UP, 0.10).addScaledVector(SF, -0.75);
    sv(h.p, t.p, t.hz, t.z); sv(h.f, t.f, t.hz * 1.2, 0.8); sv(h.b, t.b, t.hz * 1.2, 0.8); sv(h.pole, t.pole, Math.max(2, t.hz * 0.8), 0.9); sp(h.c, t.c, t.hz * 1.6, 0.85); sp(h.s, t.s, t.hz * 1.3, 0.85); sp(h.th, t.th, t.hz * 1.6, 0.85);
    // the shoulder gives a little toward what she reaches for
    const W = h.p.p, d = _a.copy(W).sub(h.sh); let D = d.length() || 1; d.divideScalar(D); h.sh.addScaledVector(d, 70 * K * ss((D - REACH * 0.72) / (REACH * 0.4))).addScaledVector(UP, 46 * t.shrug); d.copy(W).sub(h.sh); D = d.length() || 1; d.divideScalar(D); const far = REACH * 0.995; if (D > far) { W.copy(h.sh).addScaledVector(d, far); D = far; } const near = 150; if (D < near) { W.copy(h.sh).addScaledVector(d, near); D = near; }
    const al = clamp((A1 * A1 - A2 * A2 + D * D) / (2 * D), -A1, A1), hh = Math.sqrt(Math.max(0, A1 * A1 - al * al)), po = _b.copy(h.pole.p).addScaledVector(d, -h.pole.p.dot(d)); if (po.lengthSq() < 1e-4) po.copy(UP).addScaledVector(d, -d.y); po.normalize(); h.elbow.copy(h.sh).addScaledVector(d, al).addScaledVector(po, hh);
    frame(h.Mu, h.sh, _c.copy(h.elbow).sub(h.sh), po);
    // the hand
    const f = _u.copy(h.f.p); if (f.lengthSq() < 1e-6) f.set(0, -1, 0); f.normalize(); const b = _w.copy(h.b.p).addScaledVector(f, -h.b.p.dot(f)); if (b.lengthSq() < 1e-5) b.copy(UP).addScaledVector(f, -f.y); b.normalize(); frame(h.M, W, f, b); h.M.scale(KS);
    // the forearm turns half with the hand
    frame(h.Ml, h.elbow, _c.copy(W).sub(h.elbow), _d.copy(po).multiplyScalar(0.75).add(_b.copy(b).multiplyScalar(0.55))); h.Mu.scale(KS); h.Ml.scale(KS);
  }
  // eight roots. Each has a place of its own round her; walking, they go there by turns, every other one at a time
  home(q, r, o) { const c = q.c * r, s = q.s * r; return o.set(this.hip.p.x + this.L.x * c + this.F.x * s, 0, this.hip.p.z + this.L.z * c + this.F.z * s); }
  legs(dt, time, fast) {
    const T = this.T, H = this.hip.p, md = T.feet, g = this.ground || ((x, z) => 0), v = this.hv || (this.hv = V3()); v.set(this.hip.v.x, 0, this.hip.v.z); if (fast) v.set(0, 0, 0);
    if (fast || !this.feetSet) { this.feetSet = true; for (const l of this.leg) { this.home(l.q, T.ring, l.p); l.p.y = g(l.p.x, l.p.z); l.u = 1; l.s.set(l.p); } this.turnOf = 0; }
    if (md === 'walk') {
      let busy = 0; for (const l of this.leg) if (l.u < 1) busy |= 1 << (l.i % 2); const sp = Math.min(1100, v.length());
      if (!busy) { let far = [0, 0]; for (const l of this.leg) { this.home(l.q, T.ring, _a).addScaledVector(v, 0.16); far[l.i % 2] = Math.max(far[l.i % 2], Math.hypot(_a.x - l.p.x, _a.z - l.p.z)); } const k = far[0] > far[1] * 1.15 ? 0 : far[1] > far[0] * 1.15 ? 1 : 1 - this.turnOf; if (Math.max(...far) > T.step) { this.turnOf = k; const tm = T.stepT * lerp(1, 0.62, sp / 1100); for (const l of this.leg) if (l.i % 2 === k) { l.from.copy(l.p); this.home(l.q, T.ring, l.to).addScaledVector(v, tm * 0.55 + 0.16); l.to.y = g(l.to.x, l.to.z); l.u = 0; l.T = tm * (0.92 + 0.16 * ((l.i * 0.37) % 1)); l.lift = 110 + 90 * sp / 1100; } } }
      for (const l of this.leg) if (l.u < 1) { l.u = Math.min(1, l.u + dt / l.T); const u = ss(l.u); l.p.lerpVectors(l.from, l.to, u); l.p.y += l.lift * Math.sin(Math.PI * l.u); if (l.u >= 1 && this.onStep) this.onStep(l.p.x, l.p.z, sp); }
      for (const l of this.leg) l.s.set(l.p);
    } else if (md === 'root') { for (const l of this.leg) { if (l.u < 1) { l.u = Math.min(1, l.u + dt / l.T); l.p.lerpVectors(l.from, l.to, ss(l.u)); l.p.y += l.lift * Math.sin(Math.PI * l.u); } else l.p.y += (g(l.p.x, l.p.z) - l.p.y) * Math.min(1, dt * 14); l.s.set(l.p); } }
    else { const air = md === 'air'; for (const l of this.leg) { const w = 0.5 * Math.sin(time * (air ? 9 : 1.6) + l.i * 1.9); this.home(l.q, (air ? 430 : 300) + 40 * w, _a); _a.y = H.y - (air ? 330 : 560) + (air ? 60 : 34) * w; _a.addScaledVector(v, air ? -0.10 : -0.05); if (fast) l.s.set(_a); else l.s.to(_a, air ? 2.6 : 1.1, dt, air ? 0.5 : 0.35); l.p.copy(l.s.p); const gy = g(l.p.x, l.p.z); if (l.p.y < gy) l.p.y = gy; l.u = 1; } }
    // from the hip to the ground: up and out over the knee, down to the tip
    const B0 = this.B[0]; for (const l of this.leg) {
      const { q, A, B, C, D } = l; A.set(q.J[0][0], q.J[0][1] - SP[0][1], q.J[0][2]).multiplyScalar(K).applyMatrix4(B0); D.copy(l.p).setY(l.p.y + 6); const out = _a.set(D.x - A.x, 0, D.z - A.z), h = out.length(); if (h < 40) this.home(q, 100, out).sub(H).setY(0); out.normalize(); const tot = LL[0] + LL[1] + LL[2], d = _b.copy(D).sub(A), dl = d.length(); if (dl > tot * 0.985) D.copy(A).addScaledVector(d.divideScalar(dl), tot * 0.985);
      const lift = clamp(1.05 - dl / tot, 0.10, 0.9) * 1.25; B.copy(A).addScaledVector(out, LL[0] * Math.cos(lift + 0.18)).addScaledVector(UP, LL[0] * Math.sin(lift + 0.18)); C.copy(B).lerp(D, LL[1] / (LL[1] + LL[2])).addScaledVector(UP, 46 * lift + 14).addScaledVector(out, 60 * lift);
      for (let k = 0; k < 4; k++) { pull(C, D, LL[2]); pull(B, C, LL[1]); pull(B, A, LL[0]); pull(C, B, LL[1]); } D.sub(C).setLength(LL[2]).add(C); l.side = (l.side || V3()).crossVectors(UP, out).multiplyScalar(-1);
    }
  }
  bones(dt, time, ja, ri, vy, fast) {
    const M = this.mats, N = this.ix, B = this.B, put = (n, m) => { M[N[n]].copy(m).scale(KS); return M[N[n]]; }, hang = (n, par, at, from, rx, ry, rz) => { _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')); _m.compose(_a.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]).multiplyScalar(K), _q, _s.set(1, 1, 1)); _n.multiplyMatrices(par, _m); return put(n, _n); };
    ['pelvis', 'spine', 'chest', 'neck', 'head'].forEach((n, i) => put(n, B[i])); hang('jaw', B[4], [JAW[0], JAW[1] - 10 * ja, JAW[2] + 22 * ja], SP[4], 0.60 * clamp(ja, -0.1, 1.15), 0, 0.03 * Math.sin(time * 23) * clamp(ja, 0, 1)); hang('rib0', B[2], RIB, SP[2], 0, 0.62 * ri + 0.02 * Math.sin(time * 1.5), 0); hang('rib1', B[2], [-RIB[0], RIB[1], RIB[2]], SP[2], 0, -0.62 * ri - 0.02 * Math.sin(time * 1.5), 0);
    // the cap comes after her head, and rocks when she lands
    { const X = this.capX, Z = this.capZ, y = this.capY, dvy = clamp((vy - this.hip.v.y) * 0.0016, -0.4, 0.4); if (fast) { X.set(this.hp.x); Z.set(this.hr.x); y.set(this.spine[4]); this.hairS.set(this.spine[4]); } X.to(this.hp.x, 1.7, dt, 0.32); Z.to(this.hr.x, 1.6, dt, 0.32); y.to(this.spine[4], 5.5, dt, 0.42); const lag = _b.copy(y.p).sub(this.spine[4]), lf = clamp(lag.dot(this.F) / 220, -0.35, 0.35), ll = clamp(lag.dot(this.L) / 220, -0.35, 0.35), lu = clamp(lag.y / 9, -14, 20);
      const c = hang('cap', B[4], [CAP[0], CAP[1] + lu, CAP[2]], SP[4], 0.65 * (X.x - this.hp.x) + lf * 0.7 + dvy, 0, -0.65 * (Z.x - this.hr.x) - ll * 0.7); if (this.capAt) { M[N.cap].copy(this.capAt); } (this.capM || (this.capM = new THREE.Matrix4())).copy(M[N.cap]); void c; }
    { const h = this.hairS; h.to(this.spine[4], 1.5, dt, 0.38); const lag = _b.copy(h.p).sub(this.spine[4]), lf = clamp(lag.dot(this.F) / 260, -0.8, 0.6), ll = clamp(lag.dot(this.L) / 260, -0.7, 0.7), p = this.hp.x, y = Math.sin(time * 1.1) * 0.03; for (let i = 0; i < 3; i++) hang('hair' + i, B[4], HAIR[i], SP[4], clamp(-p * 0.8 - lf * 0.9 + y, i === 2 ? -0.25 : -0.8, 1.1), 0, ll * 0.9 + (i === 0 ? 0.02 : i === 1 ? -0.02 : 0)); }
    for (const h of this.h) { const i = h.i; M[N['up' + i]].copy(h.Mu); M[N['lo' + i]].copy(h.Ml); M[N['hand' + i]].copy(h.M); const c = clamp(h.c.x, -0.25, 1.1), s = clamp(h.s.x, 0, 1.2), th = clamp(h.th.x, -0.2, 1.1);
      this.fin[i].forEach((F, q) => { const w = 0.05 * Math.sin(time * 1.6 + q * 0.9 + i * 2) * (1 - Math.abs(c)); let a, b, z; if (q < 4) { a = -(0.10 + 1.25 * c + w); b = -(0.10 + 1.45 * c + w); z = -h.e * (q - 1.5) * 0.20 * (s - 0.35) * (1 - 0.7 * Math.max(0, c)); } else { a = -(0.05 + 0.85 * th); b = -(0.05 + 1.05 * th); z = h.e * (0.25 - 0.5 * th); }
        _q.setFromEuler(_e.set(a, 0, z, 'ZXY')); _m.copy(F.a).multiply(_n.makeRotationFromQuaternion(_q)); const A = M[N[`f${i}${q}a`]].multiplyMatrices(h.M, _m); _m.copy(F.b).multiply(_n.makeRotationX(b)); M[N[`f${i}${q}b`]].multiplyMatrices(A, _m); }); }
    for (const l of this.leg) { const P = [l.A, l.B, l.C, l.D]; for (let k = 0; k < 3; k++) this.seg(M[N['g' + l.i + 'abc'[k]]], P[k], P[k + 1], l.side).scale(KS); }
    this.rig.pose(M);
  }
  // where all of it is, for shots and for people who stand in the way. f(a, b, r, role)
  form(f) {
    const S = this.spine, B = this.B; f(_a.copy(S[0]).addScaledVector(UP, -20), S[2], 150, 'Body'); f(_a.copy(S[2]).addScaledVector(this.SL, 90), _b.copy(S[2]).addScaledVector(this.SL, -90), 175, 'Body'); f(S[2], S[3], 170, 'Body'); _c.set(0, 90, 30).multiplyScalar(K).applyMatrix4(B[4]); f(S[4], _c, 105, 'Head');
    const C = this.capM; if (C) { const p = V3(0, 60, 0).applyMatrix4(C); f(p, _b.set(0, 150, 0).applyMatrix4(C), 190, 'Hat'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = (i + 1) / 6 * TAU; f(_a.set(Math.sin(a) * 310, 10, Math.cos(a) * 310).applyMatrix4(C), _b.set(Math.sin(b) * 310, 10, Math.cos(b) * 310).applyMatrix4(C), 125, 'Hat'); } } else f(_a.copy(S[4]).setY(S[4].y + 260), _b.copy(S[4]).setY(S[4].y + 300), 300, 'Hat');
    if (this.kn.x > 0.05) f(_a.copy(this.heart.position).addScaledVector(this.SF, 26), _a, 104, 'Knot');
    for (const h of this.h) { f(h.sh, h.elbow, 92, 'Arm'); f(h.elbow, h.p.p, 82, 'Arm'); _y.setFromMatrixColumn(h.M, 1).normalize(); f(h.p.p, _a.copy(h.p.p).addScaledVector(_y, 220), 78, 'Hand'); }
    for (const l of this.leg) { f(l.A, l.B, 78, 'Root'); f(l.B, l.C, 62, 'Root'); f(l.C, l.D, 40, 'Tip'); }
  }
  show(v) { this.shown = v; this.G.visible = v && this.ready; }
  // how far she has gone to ash, how grey she is
  ash(gone, grey) { if (this.rig) this.rig.mesh.material.uniforms.uGone.value.set(gone, grey, 0, 0); }
  dispose() { if (this.rig) this.rig.dispose(); if (this.G) this.G.removeFromParent(); this.G = null; }
}
const _e = new THREE.Euler();
// a is brought to be l from b
function pull(a, b, l) { a.sub(b); const d = a.length() || 1; a.multiplyScalar(l / d).add(b); }
SORTS.push(() => { const g = new THREE.PlaneGeometry(1, 1); return [new THREE.Mesh(g, ashMat(toonMaterial({ vcol: true, carve: true }))), new THREE.Mesh(g, heartMat()), new THREE.Mesh(g, glowMat(1, 0.46, 0.12)), new THREE.Mesh(g, eyeMat())]; });
