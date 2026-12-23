// (NOTES 439) The ground splits. A rift is a jagged crack that runs along a straight strip of floor: the strip is marked red and fills
// (as every danger on the floor does), the crack creeps along it, and when it is full the ground bursts: slabs of earth are
// heaved up along both lips, whoever stands on it is thrown, and the slabs sink back. Off the ground when it bursts, you are clear.
// The host says where; every machine draws its own and sees to its own player.
import * as THREE from 'three';
import { V3, TAU, ease } from './rules.js';
import { Mark } from './beh.js';
import { shapeB as shape, wob } from './propkit.js';

const rnd = (a, b) => a + Math.random() * (b - a);
export const RIFT_W = 105;                      // half the width of the strip that hurts
const STEP = 230, UP = 0.13, HOLD = 0.75, SINK = 0.9, SCAR = 5;
// a stretch of broken ground, STEP long: slabs of earth and stone tipped up away from the crack, turf still on some
const slabs = (v) => ['rlslab' + v, shape((G) => { const EARTH = [0x5a4230, 0x6a4e38, 0x4c3828], ROCK = [0x7a7268, 0x8a8074];
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, x = -STEP / 2 + (i + 0.5) * STEP / 9, h = 62 + 46 * Math.abs(wob(i * 2.1 + v * 3.7)), w = 30 + 14 * Math.abs(wob(i * 1.3 + v)), b = G.n, rock = (i + v) % 4 === 0, col = rock ? ROCK[i % 2] : EARTH[(i + v) % 3];
    G.lathe([[w * 1.15, -46], [w, h * 0.45], [w * 0.72, h * 0.86], [w * 0.5, h]], (k) => (k === 0 ? 0x33261b : col), 5, [0, 0, 0], [1, 0.62]); G.fan(0, 0, h, Array.from({ length: 5 }, (_, q) => [Math.cos(q / 5 * TAU) * w * 0.5, Math.sin(q / 5 * TAU) * w * 0.31, h]), rock ? 0xa09688 : 0x5f7d33);
    G.place(b, { x: x + 8 * wob(i * 3 + v), y: s * (34 + 12 * Math.abs(wob(i + v * 2))), z: 0, yaw: 24 * wob(i * 5 + v), roll: -s * (26 + 14 * Math.abs(wob(i * 2 + v * 5))) }); } })];
const crackMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, side: THREE.DoubleSide, uniforms: { head: { value: 0 }, open: { value: 0 }, hot: { value: 1 }, a: { value: 1 } },
  vertexShader: 'attribute vec4 rim; uniform float open; uniform float head; varying float s; varying float u; void main() { s = rim.z; u = rim.w; float w = smoothstep(0.0, 0.12, head - u); vec3 p = position + vec3(rim.x, 0.0, rim.y) * open * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
  fragmentShader: 'uniform float head; uniform float hot; uniform float a; varying float s; varying float u; void main() { if (u > head) discard; float d = abs(s); vec3 deep = mix(vec3(0.05, 0.03, 0.02), vec3(1.0, 0.42, 0.08), hot * (1.0 - smoothstep(0.0, 0.5, d))); vec3 c = mix(deep, vec3(0.30, 0.21, 0.14), smoothstep(0.55, 0.66, d)); gl_FragColor = vec4(c, a * (1.0 - smoothstep(0.86, 1.0, d))); }' });

export class Rifts {
  constructor(Ru) { this.Ru = Ru; this.L = []; this.pool = [[], [], []]; }
  // the floor at a place: the ground itself, not a log or a rock on it
  floor(x, z) { const g = this.Ru.g, z0 = g.zoneZ(x, z), y = g.fx.groundY(V3(x, z0 + 90, z), 260); return y > z0 - 90 && y < z0 + 60 ? y : z0; }
  // one rift from (x0, z0) to (x1, z1), t seconds from now
  open(x0, z0, x1, z1, seed, t) {
    const Ru = this.Ru, dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, n = Math.max(6, Math.round(L / 62)), pos = [], rim = [], idx = [], P = []; let s = (Math.abs(seed) % 9973) + 7; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i <= n; i++) { const u = i / n, e = Math.min(1, Math.min(u, 1 - u) * 7), off = (i % 2 ? 1 : -1) * (14 + 34 * R()) * e, x = x0 + dx * u - uz * off, z = z0 + dz * u + ux * off; P.push([x, z, this.floor(x, z)]); }
    P.forEach(([x, z, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, u = i / n, w = (9 + 13 * R()) * Math.min(1, Math.min(u, 1 - u) * 6 + 0.12); for (const q of [-1, 0, 1]) { pos.push(x, y + 13, z); rim.push(-tz / l * w * q, tx / l * w * q, q, u); } });
    for (let i = 0; i < n; i++) for (const q of [0, 1]) { const a = i * 3 + q; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    // side cracks, short ones, off the main one
    for (let k = 1; k < n - 1; k++) { if (R() > 0.42) continue; const [x, z, y] = P[k], sd = R() < 0.5 ? -1 : 1, an = Math.atan2(uz, ux) + sd * (0.7 + 0.7 * R()), l = 40 + 70 * R(), b0 = pos.length / 3, nx = -Math.sin(an), nz = Math.cos(an), u = k / n; for (const [d, w] of [[0, 9], [l, 1]]) for (const q of [-1, 0, 1]) { pos.push(x + Math.cos(an) * d, y + 12.5, z + Math.sin(an) * d); rim.push(nx * w * q, nz * w * q, q, u + 0.05 * (d > 0 ? 1 : 0)); } for (const q of [0, 1]) idx.push(b0 + q, b0 + q + 3, b0 + q + 1, b0 + q + 1, b0 + q + 3, b0 + q + 4); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 4)); geo.setIndex(idx); const m = new THREE.Mesh(geo, crackMat()); m.frustumCulled = false; m.renderOrder = 4; m.userData.noShadow = true; Ru.root.add(m);
    const my = P[n >> 1][2], mk = new Mark(Ru.root, 1, (x0 + x1) / 2, (z0 + z1) / 2, { r: L / 2, w: RIFT_W, yaw: Math.atan2(dz, dx), life: t, tail: 0.2, lift: my });
    this.L.push({ x0, z0, x1, z1, L, ux, uz, P, n, m, mk, t, age: 0, burst: false, S: [], seed });
    Ru.loud('S_Stomp', V3((x0 + x1) / 2, my, (z0 + z1) / 2), 0.7, 0.4);
  }
  // how far someone is from the strip: [along, across]
  at(F, x, z) { const px = x - F.x0, pz = z - F.z0; return [px * F.ux + pz * F.uz, Math.abs(-px * F.uz + pz * F.ux)]; }
  heave(F) {
    const Ru = this.Ru, g = Ru.g, P = g.player, k0 = Math.max(1, Math.round(F.L / STEP)), yaw = Math.atan2(F.uz, F.ux); F.burst = true;
    for (let k = 0; k < k0; k++) { const u = (k + 0.5) / k0, i = Math.min(F.n, Math.round(u * F.n)), [x, z, y] = F.P[i], v = (F.seed + k) % 3, pool = this.pool[v]; if (!Ru.D.openAt(x, z)) continue; const m = pool.pop() || Ru.put(slabs(v), 0, 0); m.visible = true; m.position.set(x, y - 150, z); m.rotation.set(0, -yaw + ((F.seed + k) % 2 ? Math.PI : 0), 0); F.S.push({ m, y, v, d: Math.abs(u - 0.5) * 0.12, k: 0.85 + 0.3 * ((F.seed * 7 + k * 5) % 10) / 10 });
      const at = V3(x, y + 12, z); g.fx.dust(at, [0.46, 0.38, 0.28], 130); if (k % 2 === 0) Ru.chips(at.clone().setY(y + 40), 5, [[0.36, 0.27, 0.19], [0.5, 0.45, 0.4], [0.34, 0.45, 0.2]], 460, 24); }
    // heard and felt from the part of it nearest you
    const [al, ac] = this.at(F, P.pos.x, P.pos.z), q = Math.max(0, Math.min(F.L, al)), near = V3(F.x0 + F.ux * q, F.P[0][2], F.z0 + F.uz * q); g.shakeAt(near, 620); Ru.loud('S_Explosion', near, 1, 0.5); Ru.loud('S_HitWall', near, 0.9, 0.5);
    const feet = P.pos.y - 90 - this.floor(P.pos.x, P.pos.z);
    if (!P.dead && al > -40 && al < F.L + 40 && ac < RIFT_W && feet > -60 && feet < 90) { const sd = -(P.pos.x - F.x0) * F.uz + (P.pos.z - F.z0) * F.ux > 0 ? 1 : -1; P.receiveDamage(Ru.dmg(1.5), null, false, 0, 0, false, 'The earthquake'); P.applyKnockback(V3(-F.uz * sd * 380, 560, F.ux * sd * 380)); }
    if (Ru.host) for (const E of g.enemies) { if (E.dead || E.ai === 'Flyer' || E.pos.y - E.half > 120) continue; const [a, c] = this.at(F, E.pos.x, E.pos.z); if (a < -30 || a > F.L + 30 || c > RIFT_W + E.radius * 0.5) continue; const dir = V3(-F.uz, 0, F.ux); Ru.smash(E, 0.8, dir); if (!E.dead && !E.isBoss) E.applyKnock(V3(rnd(-120, 120), 620, rnd(-120, 120))); }
  }
  tick(dt) {
    const time = this.Ru.g.time || 0;
    for (const F of this.L) { F.age += dt; const u = F.m.material.uniforms, q = F.age / F.t; if (F.mk && !F.mk.tick(dt, time)) F.mk = null;
      if (!F.burst) { u.head.value = Math.min(1.1, 0.12 + q * 1.35); u.open.value = 0.55 + 0.35 * q + 0.08 * Math.sin(F.age * 46); u.hot.value = 0.35 + 0.65 * q; if (Math.random() < dt * 30) { const [x, z, y] = F.P[Math.floor(Math.random() * F.P.length * Math.min(1, u.head.value)) % F.P.length]; this.Ru.g.fx.add({ pos: V3(x + rnd(-50, 50), y + 8, z + rnd(-50, 50)), vel: V3(rnd(-40, 40), rnd(120, 300), rnd(-40, 40)), gravity: 900, life: rnd(0.3, 0.5), size0: rnd(6, 13), size1: 5, c0: [0.42, 0.32, 0.22, 1], fadeOut: 0.3, tex: 'FX_Disc' }); } if (q >= 1) this.heave(F); }
      else { const b = F.age - F.t; u.head.value = 1.1; u.open.value = 1 + 1.5 * ease(Math.min(1, b / 0.12)) - 0.9 * ease((b - HOLD) / SINK); u.hot.value = Math.max(0, 1 - b * 1.6); u.a.value = 1 - ease((b - SCAR + 1.5) / 1.5);
        for (const S of F.S) { const h = b - S.d, k = h < UP ? 1 - (1 - Math.max(0, h) / UP) ** 2 : h < HOLD ? 1 - 0.06 * Math.sin((h - UP) * 9) * (1 - (h - UP) / (HOLD - UP)) : 1 - ease((h - HOLD) / SINK); S.m.position.y = S.y - 150 * (1 - k); S.m.scale.setScalar(S.k); if (k <= 0 && h > HOLD) { S.m.visible = false; S.done = true; this.pool[S.v].push(S.m); } } F.S = F.S.filter((S) => !S.done);
        if (b > SCAR) { F.gone = true; this.drop(F); } } }
    this.L = this.L.filter((F) => !F.gone);
  }
  drop(F) { if (F.mk) F.mk.free(); F.mk = null; for (const S of F.S) { S.m.visible = false; this.pool[S.v].push(S.m); } F.S = []; if (F.m.parent) F.m.parent.remove(F.m); F.m.geometry.dispose(); F.m.material.dispose(); }
  clear() { for (const F of this.L) this.drop(F); this.L = []; }
}
// where the ground opens this time: lists of [x0, z0, x1, z1]. c the middle, a the way it runs, v the pattern
export const QUAKES = {
  line: (c, a) => { const x = Math.cos(a), z = Math.sin(a); return [[c.x - x * 900, c.z - z * 900, c.x + x * 900, c.z + z * 900]]; },
  cross: (c, a) => [...QUAKES.line(c, a), ...QUAKES.line(c, a + Math.PI / 2 + 0.25)],
  comb: (c, a) => [-1, 0, 1, 2].flatMap((k) => QUAKES.line({ x: c.x - Math.sin(a) * (k - 0.5) * 500 + Math.sin(a) * 250, z: c.z + Math.cos(a) * (k - 0.5) * 500 - Math.cos(a) * 250 }, a)),
  star: (c, a) => [0, 1, 2, 3, 4].map((k) => { const b = a + k * TAU / 5, x = Math.cos(b), z = Math.sin(b); return [c.x + x * 60, c.z + z * 60, c.x + x * 1250, c.z + z * 1250]; }),
};
