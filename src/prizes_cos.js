// (NOTES 608) What the levels from 31 on give besides a hat (user 2027-01-01: "you're making too many cosmetics hats. i want more variety"): an anchor for the belt, a clam round the neck, a cuckoo clock on the
// back, a scarecrow's coat; a gull for the shoulder is in pets.js, the flippers in boots.js, the crab's gauntlets in gloves.js. Made with the clay and the nets of toys.js: whole shapes, no boxes stuck together.
import * as THREE from 'three';
import { KIT } from './character.js';
import { MK } from './mastery_cos.js';
import { Clay, knots, hash } from './toys.js';
import { add, sub, mul, nrm, cross, cl, sh, mx } from './nets.js';
import { worn } from './worn.js';
import * as BC from './props_birdclock.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), S2 = [-1, 1], BRASS = 0xc9963e, LEATHER = 0x5a3a24;
const spin = (K, g, f) => MK.spin(K, g, f), ease = (x) => { const q = Math.min(1, Math.max(0, x)); return q * q * (3 - 2 * q); };

// (NOTES 612) a beard of green fire, off the giant under the hill (level 40): tongues that run down the beard and lick out and up at their ends, pale where they start and dark at the tips. B: carved.js Locks with a tint of its own (fireTint);
// at(u, v) the sheet it lies on, L how long the beard is
export const fireTint = (c, t) => { const S = [[0, 0xd4ff9a], [0.16, 0x8cf06e], [0.40, 0x38d862], [0.70, 0x12a44a], [1, 0x066a34]], a = new THREE.Color(), b = new THREE.Color(); let i = 0; while (i < S.length - 2 && S[i + 1][0] < t) i++; a.setHex(S[i][1]); b.setHex(S[i + 1][1]); c.copy(a.lerp(b, Math.min(1, Math.max(0, (t - S[i][0]) / (S[i + 1][0] - S[i][0]))))); };
export function graveFire(B, at, L) {
  const white = new THREE.Color(1, 1, 1), q = Math.min(1.25, L / 60); let id = 0;
  for (const [v, n, k] of [[0.84, 8, 1.15], [0.63, 10, 1.0], [0.43, 11, 0.94], [0.24, 12, 0.84], [0.07, 13, 0.62]]) for (let j = 0; j < n; j++) {
    const i = id++, h = (x) => hash(i * 7.3 + x), u = -0.94 + 1.88 * (j + 0.5) / n + 0.10 * (h(1) - 0.5), A = at(u, v), C = at(u, Math.min(1, v + 0.12)), D = C.p.clone().sub(A.p).normalize(), N = A.n.clone(), X = new THREE.Vector3().crossVectors(N, D).normalize(), e = h(2) < 0.5 ? -1 : 1, l = (17 + 9 * h(3)) * k * q * (1 - 0.25 * Math.abs(u)), w = (3.9 + 1.2 * h(4)) * (0.72 + 0.28 * k), near = 1 - 0.72 * ease((Math.abs(u) - 0.42) / 0.34) * ease((v - 0.10) / 0.2) /* beside the arms the tips stay in */, P = (d, o, s, y = 0) => A.p.clone().addScaledVector(D, d * l).addScaledVector(N, o).addScaledVector(X, e * s * w).add(new THREE.Vector3(0, y, 0));
    B.rope([P(-0.30, -2.2, 0), P(0.16, 1.4, 0.34), P(0.52, 2.0, -0.42), P(0.84, (3.6 + 1.6 * h(5)) * (0.5 + 0.5 * near), 0.30), P(1.02, (6.6 + 3 * h(6)) * near, 0.9, 1.5 * near), P(1.02 - 0.12 * near, (9.0 + 4 * h(6)) * near, 1.1, 5.0 * k * near)], [[w * 0.5, w * 0.4], [w, w * 0.78], [w * 0.92, w * 0.72], [w * 0.62, w * 0.5], [w * 0.30, w * 0.25], [0.12, 0.12]], N, 4, 0.12, white, { M: 13, la: () => 1 });
  }
}

export const WAISTS = {
  // off one of Eightfinger's boats, chain and all: it swings when you walk
  anchor(K) {
    const { wg, body, WS } = K, IR = WS.a, RU = 0x9a5630, RO = WS.b, rust = (p, c) => mx(c, RU, 0.62 * cl((Math.sin(p[0] * 1.3 + p[1] * 0.9) + Math.sin(p[1] * 1.7 - p[2] * 2.1 + 1) - 0.35) * 0.9));
    const g = KIT.grp(wg, 29.5, -1, 13.5); g.rotation.y = 0.62; const a = KIT.grp(g, 0, 0, 3.4); a.rotation.z = 0.06;
    KIT.toy(a, 'pzanch' + K.key, (T) => {
      const C = new Clay(); C.bone([0, -4, 0], [0, -25, 0], 1.45, 2.1, { id: 1 }); C.slab([0, -8.4, 0], [5, 3, 3.6], 0.7, { k: 0.8, id: 1 });
      for (const s of S2) { C.tube([[0, -25.5, 0], [s * 5, -24.6, 0], [s * 9.4, -20.4, 0], [s * 11.6, -14.6, 0]], (t) => 2.2 - 0.9 * t, { k: 1.1, id: 1 }); C.slab([s * 10.3, -15.8, 0], [5.4, 6.2, 1.9], 0.6, { k: 0.7, id: 2, ax: [nrm([s * 0.90, 0.42, 0]), nrm([-s * 0.42, 0.90, 0]), [0, 0, 1]] }); } C.bone([0, -25, 0], [0, -28.6, 0], 2.1, 0.5, { k: 1, id: 1 });
      T.clay(C.mesh(0.62, (p, n, sd, id) => sh(rust(p, IR), (id === 2 ? 1.06 : 0.96) + 0.14 * n[1]), []), 'm');
      T.hoop('m', [0, -2.2, 0], [0, 0, 1], 3, 0.8, sh(IR, 1.1), 20, 7);      // the ring
      T.hoop('m', [0, 2.3, 0], [1, 0, 0], [1.55, 2.5], 0.56, sh(IR, 1.05), 12, 6, [[0, 0, 1], [0, 1, 0]]); T.hoop('m', [0, 5.6, -0.4], [0, 0, 1], [1.55, 2.5], 0.56, sh(IR, 1.12), 12, 6, [[1, 0, 0], [0, 1, 0]]);      // the last two links of the chain it hangs on
      T.loft('c', [[-8.6, -8.4, 0], [-4, -8.1, 0], [4, -8.1, 0], [8.6, -8.4, 0]], (t) => 1.5 + 0.5 * Math.sin(PI * t), (t) => sh(0x7a5232, 0.9 + 0.14 * Math.sin(t * 40)), { sides: 10 }); for (const s of S2) T.hoop('m', [s * 6.6, -8.3, 0], [1, 0, 0], 1.95, 0.5, sh(IR, 0.9), 14, 6);      // the wooden stock and its bands
      for (let i = 0; i < 4; i++) T.hoop('c', [0, -13.2 - i * 1.5, 0], nrm([0.10, 1, 0.06]), 2.35, 0.82, sh(RO, 0.92 + 0.1 * (i % 2)), 18, 7); T.cord('c', [[1.8, -13, 1.6], [3.4, -15.6, 2.6], [3.1, -19, 2.7], [3.9, -22, 2.5]], 0.72, sh(RO, 0.9), 7); T.cord('c', [[3.9, -22, 2.5], [4.5, -23.6, 2.6], [3.9, -24.8, 2.4]], 0.4, sh(RO, 1.05), 5);      // rope wound round it, an end left over
      for (const [x, y, r] of [[-1.5, -20.8, 1.25], [0.6, -22.4, 1.0], [-2.4, -23.2, 0.85]]) T.turn('c', [x, y, 1.7], nrm([x * 0.16, 0.1, 1]), [[r * 1.1, -0.3], [r * 0.95, 0.5], [r * 0.55, 1.2], [r * 0.36, 1.2], [r * 0.2, 0.6]], (t) => (t > 0.7 ? 0x4a4038 : 0xe8dfca), { seg: 10 });      // barnacles
    });
    // the chain, from the buckle round to the hip, hanging in a bow, and the last of it straight down to the ring
    KIT.toy(body, 'pzchain' + K.key, (T) => { const P = [], N = 17; for (let i = 0; i < N; i++) { const t = i / (N - 1), ph = 0.16 + 0.98 * t, [p, n] = KIT.torsoAt(ph, 5.2 - 9.4 * Math.sin(PI * t) * 0.9, 6.2 + 1.2 * Math.sin(PI * t)); P.push([[p.x, p.y, p.z], [n.x, n.y, n.z]]); }
      for (let i = 0; i < N; i++) { const [p, n] = P[i], d = nrm(sub(P[Math.min(N - 1, i + 1)][0], P[Math.max(0, i - 1)][0])), side = nrm(cross(d, n)), ax = i % 2 ? [mul(d, 1), side] : [mul(d, 1), n]; T.hoop('m', p, cross(ax[0], ax[1]), [2.5, 1.55], 0.56, sh(rust(mul(p, 1.4), IR), 1.1), 12, 6, ax); } });
    KIT.toy(body, 'pzwheel' + K.key, (T) => { const [q, n] = KIT.torsoAt(0, 5.4, 5.6); T.at([q.x, q.y, q.z], [1, 0, 0], nrm([0, 1, 0]), [0, 0, 1], () => { T.turn('m', [0, 0, 0], [0, 0, 1], [[7, -1], [7, 0.4], [0, 0.8]], sh(LEATHER, 0.9), { seg: 22 }); T.hoop('m', [0, 0, 1.3], [0, 0, 1], 5, 0.95, BRASS, 26, 7); for (let i = 0; i < 8; i++) { const a = i * PI / 4; T.cord('m', [[Math.cos(a) * 1.2, Math.sin(a) * 1.2, 1.4], [Math.cos(a) * 7.6, Math.sin(a) * 7.6, 1.5]], 0.52, sh(BRASS, i % 2 ? 1.1 : 0.94), 6); T.dome('m', [Math.cos(a) * 7.7, Math.sin(a) * 7.7, 1.2], [0, 0, 1], 0.95, 0.9, sh(BRASS, 1.14), 9, 3); } T.dome('m', [0, 0, 1.1], [0, 0, 1], 1.9, 1.4, sh(BRASS, 1.2), 14, 3); }); void n; });
    spin(K, g, (t, k) => { a.rotation.z = 0.06 + 0.03 * Math.sin(t * 1.4) + 0.22 * (k || 0) * Math.sin(t * 8.4); a.rotation.x = 0.03 * Math.sin(t * 1.1 + 1) + 0.16 * (k || 0) * Math.sin(t * 8.4 + 0.8); });
  },
};

export const NECKS = {
  // it opens a little when somebody sings
  clam(K) {
    const { NK, hang, disc, on, FEM } = K, y0 = FEM ? 43 : 40, CO = NK.a, PE = NK.b, line = (t) => { const x = -13 + 26 * t; return [x, 60 - (60 - y0 - 3) * (1 - Math.pow(Math.abs(x) / 13, 1.5))]; }; hang('pzcl', 0x6a4a34, line, 1.3, 1.1);
    for (let i = 1; i < 12; i++) { const [x, y] = line(i / 12); if (Math.abs(x) < 3) continue; const d = disc(PE, x, y, 0.5, on + 1.2); KIT.toy(d, 'pzpl' + (i % 3) + K.key, (T) => { T.dome('m', [0, 0, 0], [0, 0, 1], 1.5 - 0.18 * (i % 3), 2.2, sh(PE, 1 - 0.05 * (i % 2)), 12, 4); }); }
    const fl = K.beard && K.beard !== 'none' ? 0.3 : 1;      // (under a beard it lies flat)
    const g = disc(CO, 0, y0 - 2, 0.7, on + 1.6), FO = 19.6, half = (T) => {      // one half of it. About the hinge at y 0; the ribs run out from it
      const A = 1.42, at = (a, v, lift) => { const f = Math.cos(a * FO), r = (2.0 + 8.6 * v) * (1 + 0.05 * f * v), d = 2.3 * Math.sin(PI * 0.5 * Math.min(1, v * 1.5)) * (1 - 0.72 * v * v); return [Math.sin(a) * r * 1.06, -Math.cos(a) * r + 0.6, -(d + 0.42 * f * v) + lift]; };
      T.net('c', 96, 9, (u, v) => { const a = (u * 2 - 1) * A, p = at(a, v, 0), f = Math.cos(a * FO); return [p, sh(mx(mx(CO, 0xfff0e0, 0.55 - 0.45 * f), 0xffffff, 0.25 * (1 - v)), (Math.floor(v * 9) % 2 ? 0.95 : 1.04)), nrm([Math.sin(a) * 0.4, -Math.cos(a) * 0.4, -1])]; });
      T.net('c', 96, 9, (u, v) => { const a = (u * 2 - 1) * A, p = at(a, v, 0.9 - 0.5 * v), f = Math.cos(a * FO); return [p, mx(mx(mx(0xfdeee6, 0xd4ecee, 0.5 + 0.5 * Math.sin(a * 3 + v * 5)), 0xe9c9be, 0.5 * (0.5 - 0.5 * f)), CO, 0.92 * cl((v - 0.70) / 0.24)), nrm([Math.sin(a * FO) * 0.6 * v, 0, 1])]; });
      T.net('c', 96, 1, (u, v) => { const a = (u * 2 - 1) * A, p = at(a, 1, v ? 0.4 : 0); return [p, mx(CO, 0xfff0dc, 0.5), nrm([Math.sin(a), -Math.cos(a), 0.3])]; }); };
    const lo = KIT.grp(g, 0, 0, 2.4), up = KIT.grp(g, 0, 0.6, 2.4); up.rotation.z = PI; KIT.toy(lo, 'pzclo' + K.key, half); KIT.toy(up, 'pzclo' + K.key, half);
    const p = KIT.grp(lo, 0, -4.7, 1.0); p.scale.setScalar(fl < 1 ? 0.7 : 1); KIT.add(p, KIT.G.ball, PE, 5, 5, 5, 0, 0, 0.6, 0.12); KIT.add(p, KIT.G.ball, 0xffffff, 1.3, 1.3, 0.8, -1.0, 1.2, 2.6, 0.9); KIT.toy(g, 'pzclh' + K.key, (T) => { T.cord('m', [[-2.6, 0.5, 2.0], [0, 0.6, 1.7], [2.6, 0.5, 2.0]], 0.62, BRASS, 7); });
    spin(K, lo, (t) => { const u = t % 6.5, o = ease((u - 3.4) / 0.5) * (1 - ease((u - 5.4) / 0.35)); lo.rotation.x = (-0.62 - 0.24 * o) * fl; up.rotation.x = 0.16 + 0.30 * (1 - o) * fl; });
  },
};

// two leather straps, over the shoulders and back under the arms: what is carried hangs on something, from the front as well.
// l: how far off the torso they lie (a coat is thicker than a shirt)
const STRAP = [[2.72, 22], [2.3, 20.4], [1.8, 22.2], [1.3, 26.6], [0.94, 33.4], [0.75, 41.5], [0.70, 49.5], [0.84, 56], [1.2, 60], [1.72, 60.9], [2.2, 58.4], [2.5, 53.6], [2.68, 47]], LIFT = { coat: 2.0, suit: 2.0, vest: 2.0, badge: 2.0, wanderer: 2.2, quilted: 2.6, master: 2.4 };
function straps(K, c) {
  const { body, O } = K, l = O.id === 'dragonmail' ? 3.7 : LIFT[O.style] || 0.45, V = (e, t) => { const n = STRAP.length - 1, k = Math.min(n - 1, Math.floor(t * n)), f = t * n - k, P = (i) => STRAP[Math.max(0, Math.min(n, i))], C = (j) => { const [a, b, d, g] = [P(k - 1)[j], P(k)[j], P(k + 1)[j], P(k + 2)[j]]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - g) * f * f + (3 * b - a - 3 * d + g) * f * f * f); }; return KIT.torsoAt(e * C(0), C(1), l); };
  for (const e of S2) { KIT.shell(body, c, 'pzstr' + e + '/' + l, 60, 5, (u, v) => { const t = (u + 1) / 2, [p, n] = V(e, t), q = V(e, Math.min(1, t + 0.008))[0].sub(V(e, Math.max(0, t - 0.008))[0]).cross(n).normalize(), o = (v - 0.5) * 4.6; return [p.x + q.x * o, p.y + q.y * o, p.z + q.z * o, n.x, n.y, n.z, 1.25 * Math.sqrt(Math.max(0, Math.min(1, (2.3 - Math.abs(o)) / 0.6))), 1]; });
    const [p, n] = V(e, 0.405), d = V(e, 0.43)[0].sub(p), g = KIT.grp(body, p.x + n.x * 1.3, p.y + n.y * 1.3, p.z + n.z * 1.3); d.addScaledVector(n, -d.dot(n)).normalize(); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d.clone().cross(n), d, n)); for (const k of S2) { KIT.rbox(g, BRASS, 6.6, 1.3, 1.2, 0, k * 2.2, 0, 0.5); KIT.rbox(g, BRASS, 1.3, 5.6, 1.2, k * 2.7, 0, 0, 0.5); } } }      // a buckle on each
export const BACKS = {
  // it has been thirteen o'clock for a while. Now it goes again, and somebody comes out to say so
  birdclock(K) {
    const { back, B } = K, s = 0.60, g = KIT.grp(back, 0, -20, -5); g.rotation.y = PI; g.rotation.x = -0.05; const A = KIT.grp(g, 0, 0, 21); A.scale.z = 0.70;
    const P = ([x, y, z]) => [-x * s, z * s, -y * s], O = (p, q = A) => KIT.grp(q, ...P(p)); worn(A, BC.house(B.a), s, { glow: 0.10 }); worn(A, BC.roof(0x35595c, B.b, B.a), s, { glow: 0.10 });
    KIT.rbox(A, KIT.shade(B.a, 0.72), 45, 3.4, 45, 0, (BC.LOW + 5) * s, 0, 1.2);      // the floor of it
    const H = [0, 1].map((k) => { const q = O(BC.FACE); q.position.z += 1.6 * s; worn(q, BC.hand(k), s); return q; }), D = BC.DOOR, F = [1, -1].map((e) => { const q = O([-e * 11.5, D[1] + 2.6, D[2]]); worn(q, BC.flap(e), s); return { q, e }; }), bd = O([0, D[1] + 22, D[2] - 4]); worn(bd, BC.bird(), s, { glow: 0.12 });
    const bk = [1, -1].map((e) => { const q = KIT.grp(bd, 0, 6.8 * s, 12.6 * s); worn(q, BC.beak(e), s); return q; }), co = [1, -1].map((e) => { const q = O([e * 25, -12, BC.LOW + 2]); worn(q, BC.cone(), s); return q; }), pe = O([0, -20, BC.LOW + 3]); worn(pe, BC.pend(B.b), s);
    KIT.rbox(back, KIT.shade(LEATHER, 0.9), 34, 44, 4, 0, 4, -2, 1.6); for (const e of S2) { KIT.rbox(back, KIT.shade(LEATHER, 0.72), 4.6, 46, 2.6, e * 12, 9, 1.4, 1); KIT.rbox(back, BRASS, 6.4, 5, 3.2, e * 12, 16, 1.0, 0.9); }      // the board it is strapped to, and the straps
    straps(K, KIT.shade(LEATHER, 0.80));
    spin(K, g, (t, k) => { t += 2.2; const T = 9.5, u = t % T, pop = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2), open = pop((u - 3.0) / 0.22) * (1 - ease((u - 6.1) / 0.16)), out = pop((u - 3.08) / 0.34) * (1 - ease((u - 5.86) / 0.22)), call = [3.7, 4.4, 5.1].reduce((a, c) => a + Math.max(0, 1 - Math.abs(u - c - 0.16) / 0.2), 0);
      const tick = Math.floor(t * 2) + ease((t * 2 % 1) / 0.12); H[1].rotation.z = -tick * PI / 30; H[0].rotation.z = -tick * PI / 360 - 0.6; for (const f of F) f.q.rotation.y = f.e * 2.0 * open; bd.visible = out > 0.02; bd.position.z = (-(D[1] + 22) + 27 * out) * s; bd.rotation.x = 0.34 * call; bk[0].rotation.x = -0.5 * call; bk[1].rotation.x = 0.6 * call;
      pe.rotation.z = 0.30 * Math.sin(t * PI); co.forEach((q, i) => { q.rotation.z = 0.05 * Math.sin(t * 2.1 + i) + 0.16 * (k || 0) * Math.sin(t * 9 + i * 2); q.rotation.x = 0.06 * Math.sin(t * 1.7 + i * 2) + 0.14 * (k || 0) * Math.sin(t * 9); }); });
  },
};
// ---- what its sleeves show: straw at the wrist, a cord round it, a patch on the elbow
export const SLEEVES = { scarecrow: (O) => [[-40, -36.2, KIT.shade(O.a, 0.70), 0.17], [-34.6, -33.2, 0xb58d52, 0.19], [-33.0, -31.6, 0xc79e60, 0.19]] };      // a worn hem, and a cord that ties it
// and what sticks out of them: C: { sl the sleeve (43 long, its end below), s the side, far: how far down the sleeve is seen }
export const CUFFS = { scarecrow: (C) => { if (C.covered) return; KIT.toy(C.sl, 'pzcuf', (T) => { for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI + 0.3 * hash(i), r = 9.6 + 1.2 * hash(i + 9), s = Math.sin(a), c = Math.cos(a), q = hash(i * 3.3); T.feather([s * r, -37.4, c * r * 0.94], nrm([s * (0.28 + 0.4 * q), -1, c * (0.28 + 0.4 * hash(i * 1.9))]), nrm([s, 0.3, c]), 8.5 + 4.5 * hash(i * 2.1), 1.9, { col: sh([0xf0cc68, 0xe2b955, 0xcf9f3e, 0xf7dc8a][i % 4], 0.92 + 0.2 * q), shape: 'long', curl: 0.05, th: 0.4, dome: 0.06, nb: 3, both: true }); } }); } };
export const OUTFITS = {
  // it stood in the same field for years, and then it had had enough of crows
  scarecrow(K) {
    const { O, body, torso, wrapPanel, panel, disc, shade, mix } = K, SH = O.b, G2 = O.c, ST = [0xf0cc68, 0xe2b955, 0xcf9f3e, 0xf7dc8a], TH = 0xe8d9b0, at = (ph, y, l) => { const [p, n] = KIT.torsoAt(ph, y, l); return [[p.x, p.y, p.z], [n.x, n.y, n.z]]; };
    const EY = Array.from({ length: 12 }, (_, i) => 3 + i * 5.2); torso(63, (ph, y, y0) => { const a = Math.floor(ph / (2 * PI) * 18 + 18) % 2, b = EY.filter((q) => y0 >= q).length % 2; return a && b ? shade(SH, 0.60) : a || b ? shade(SH, 0.86) : mix(SH, 0xf2dca6, 0.42); }, EY);      // the shirt, in big checks
    const xo = (y) => 5.5 + 0.10 * Math.max(0, y - 10) + 0.8 * Math.sin(y * 0.55); wrapPanel('sc', O.a, 8.6, 61.4, xo, 1.8, (ph, y) => { const a = KIT.torsoPh(Math.max(0.3, xo(y)), y), e = Math.min(ph - a, 2 * PI - a - ph); return e < 0.09 ? shade(O.a, 0.66) : shade(O.a, 0.94 + 0.07 * Math.sin(ph * 31) * Math.sin(y * 2.2)); });
    // its skirts hang in rags, each as long as it likes
    const RG = [[0.24, 0.98, 31], [0.95, 1.62, 26], [1.58, 2.32, 35], [2.28, 2.96, 29], [2.92, 3.66, 37], [3.62, 4.30, 28], [4.26, 4.98, 34], [4.94, 5.52, 25], [5.48, 6.04, 32]];
    RG.forEach(([a, b, len], i) => MK.tails(K, 'rg' + i, a, b, { len, flare: [7 + (i % 2) * 1.6, 6.6 + (i % 2) * 1.6], folds: 9, wave: 0.03, th: 1.3, y0: 9.4, col: (t, ph, e) => { const tooth = Math.abs(((ph * 9.5) % 1) - 0.5) * 2; return e < 1 || t > 0.9 - 0.07 * tooth ? shade(O.a, 0.62) : shade(i % 3 === 1 ? mix(O.a, G2, 0.45) : O.a, 0.84 + 0.08 * Math.sin(ph * 14)); } }));
    // patches, sewn on by somebody in a hurry
    const PT = [[1.02, 23, 9.6, 11.5, G2, 0.10], [-0.86, 41, 10, 9.4, SH, -0.12], [PI - 0.42, 36, 13, 12, SH, 0.08], [PI + 0.62, 19, 11, 10, G2, -0.10]];
    KIT.toy(body, 'pzpat' + K.key, (T) => PT.forEach(([ph, y, w, h, c, tl], k) => {
      const Q = (u, v, l) => { const x = u * w / 2, z = v * h / 2, yy = y + z * Math.cos(tl) + x * Math.sin(tl); return at(ph + (x * Math.cos(tl) - z * Math.sin(tl)) / 27, yy, l); }, r = (q) => 1 - 0.07 * Math.abs(Math.sin(q * 5 + k)); T.net('c', 12, 12, (a, b) => { const u = a * 2 - 1, v = b * 2 - 1, e = Math.max(Math.abs(u), Math.abs(v)), [p, n] = Q(u * r(v), v * r(u), e > 0.99 ? 1.4 : 2.45); return [p, e > 0.8 ? sh(c, 0.84) : (Math.floor(a * 6) + Math.floor(b * 6)) % 2 && k % 2 ? sh(c, 1.14) : c, n]; });
      for (let i = 0; i < 20; i++) { const t = (i % 5 + 0.5) / 5 * 2 - 1, e = Math.floor(i / 5), [u, v, du, dv] = e === 0 ? [t, 0.97, 0, 1] : e === 1 ? [t, -0.97, 0, 1] : e === 2 ? [0.97, t, 1, 0] : [-0.97, t, 1, 0], [p, n] = Q(u, v, 2.5), [q0] = Q(u - du * 0.1, v - dv * 0.1, 2.5), [q1] = Q(u + du * 0.1, v + dv * 0.1, 2.5); T.dash(p, nrm(sub(q1, q0)), n, 0.62, 2.9, 0.5, TH); } }));
    // straw, wherever there is a way out: a ruff of it round the neck, out of the front, from under the rags
    KIT.toy(body, 'pzstr' + K.key, (T) => { let k = 0; const blade = (p, d, n, l, w, up) => { k++; const h = hash(k * 1.7), q = hash(k * 3.1 + 2); T.feather(p, nrm(add(d, [0.5 * (h - 0.5), 0.5 * (q - 0.5), 0.5 * (hash(k * 5.3) - 0.5)])), n, l * (0.72 + 0.56 * h), w * (0.8 + 0.4 * q), { col: sh(ST[k % 4], 0.9 + 0.2 * q), shape: 'long', curl: up, th: 0.34, dome: 0.06, nb: 3, both: true }); };
      for (let i = 0; i < 108; i++) { const a = i / 108 * 2 * PI * 3, r = i % 3, s = Math.sin(a), c = Math.cos(a); blade([s * (15.4 - r * 0.9), 61.6 + r * 0.9, c * (13.8 - r * 0.9) - 0.6], [s, [-0.40, -0.16, 0.20][r], c * 0.94], [-s * 0.2, 1, -c * 0.2], [17, 14.5, 11][r], 2.7, [-0.12, -0.08, 0.02][r]); }
      for (const s of S2) for (const [y, m] of [[14, 6], [27, 7], [40, 6], [52, 5]]) for (let i = 0; i < m; i++) { const yy = y + (i - m / 2) * 1.5, [p, n] = at(s * KIT.torsoPh(Math.max(0.3, xo(yy) + 0.6), yy), yy, 0.7); blade(p, add(mul(n, 0.55), [-s * 0.9, -0.5 + 0.22 * i, 0]), n, 7.4, 1.25, 0.05); }
      for (let i = 0; i < 40; i++) { const a = 0.35 + i / 40 * (2 * PI - 0.7), s = Math.sin(a), c = Math.cos(a), y = -13 - 5 * hash(i * 2.3); blade([s * 32.5, y, c * 26.5], [s * 0.34, -1, c * 0.34], [s, 0.2, c], 12.5, 1.5, 0.04); } });
    for (const [y, c] of [[20, 0xb8c0c8], [33, 0x8a3a2a], [46, 0xd8b04a]]) { const g = disc(c, xo(y) + 3.4, y, 4.2, 2.1); KIT.toy(g, 'pzbut' + y, (T) => { T.turn('c', [0, 0, 0], [0, 0, 1], [[2.5, 0], [2.5, 0.8], [2.1, 1.3], [1.7, 0.95], [0, 0.95]], c, { seg: 18 }); for (const q of [[0.7, 0.7], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7]]) T.oval('c', [q[0], q[1], 0.95], [0, 0, 1], [0, 1, 0], 0.34, 0.34, 0.06, 0x3a2a20, 7, 1); }); }
    void panel; },
};
void knots; void V;
